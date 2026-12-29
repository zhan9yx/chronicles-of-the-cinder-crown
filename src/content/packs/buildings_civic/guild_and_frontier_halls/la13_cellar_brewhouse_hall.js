/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la13_cellar_brewhouse_hall.js
 * Session 4 LA13 Batch A - Frontier Guild Cellar Brewhouse Hall (`c6_guild_cellar_brewhouse_hall`).
 *
 * V3 Mastercraft 2-story frontier brewhouse & cellar hall (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Heavy Dressed-Stone Semi-Cellar Plinth, Barrel-Rolling Stone Ramp with Anti-Slip Ridges & Portico Steps:
 *   100% solid down to gy = 0.
 * - Four-Facade Architectural Relief: front stone-arched portico with oak-barrel relief guild signboard and
 *   cantilevered 2nd-floor timber gallery, west ribbed barrel ramp leading to semi-cellar stone arch portal,
 *   rear red-copper mash-tun exhaust chimney with true open hollow flue shaft to top (zero static smoke/fire),
 *   stepped stone buttresses, steep tiled gable roof with rooftop ventilation louver hood, warm tavern lanterns
 *   (`emissive_lamp`), 8 brewers' guild banners (`clothParts`), and 24 recessed transparent windows (`glassPanes`).
 * - True 2-Story Walkable Interior: 1F copper mash-tun brewing hall & oak fermentation barrel racks connected via
 *   interior timber staircase to the 2F malt storage loft and tasting inspection hall.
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

export const entryId = 'c6_guild_cellar_brewhouse_hall';

const VS = 1 / 16; // 0.0625m (civic building lattice)
const GRADE = 14; // -0.875m slope-ready foundation depth
const FLOOR2 = 68; // 2nd-floor deck level (54 cells = 3.375m)
const PLATE = 122; // Eaves cornice plate (54 cells = 3.375m)

// Main 2-story brewhouse envelope
const A = 28;
const B = 132;
const C = 32;
const D = 128;
const MID = Math.floor((A + B) / 2); // 80
const MID_Z = Math.floor((C + D) / 2); // 80

const GRID_W = 160;
const GRID_H = 180;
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
    width: +(24 * VS).toFixed(5),
    height: +(40 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 24,
    heightCells: 40,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(5),
    +((D - C - 8) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'copper_mash_brewhouse_hall',
      name: '一层铜质糖化酿酒大厅与橡木发酵桶阵',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'brewhouse_hall',
    }),
    Object.freeze({
      id: 'malt_loft_tasting_hall',
      name: '二层麦芽仓储与品酒验收雅厅',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'tasting_loft',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'cellar_brewhouse_hall',
  category: 'building',
  stories: 2,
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

function makeAshlar(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.88);
  const fn = (x, y, z) => {
    const course = Math.floor(y / 6);
    const seam = (((x + z + course * 5) % 14) + 14) % 14;
    if (y % 6 === 0 || seam === 0) return dark;
    return base(x, y, z);
  };
  MAT_BY_FN.set(fn, 'ashlar');
  return fn;
}

function makePlaster(hex) {
  const base = paint('plaster', hex);
  const fn = (x, y, z) => base(x, y, z);
  MAT_BY_FN.set(fn, 'plaster');
  return fn;
}

function makeTimber(hex) {
  const base = paint('timber', hex);
  const fn = (x, y, z) => base(x, y, z);
  MAT_BY_FN.set(fn, 'timber');
  return fn;
}

function makeTile(hex) {
  const base = paint('tile', hex);
  const fn = (x, y, z) => base(x, y, z);
  MAT_BY_FN.set(fn, 'tile');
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

function addTavernLantern(g, x, y, z, iron, lamp) {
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

function addOakBarrel(g, cx, y0, cz, barrelOak, iron) {
  // Upright oak fermentation barrel (radius 4, height 10) with twin iron hoops
  g.box(cx - 3, y0, cz - 3, cx + 3, y0 + 9, cz + 3, barrelOak);
  g.box(cx - 4, y0 + 2, cz - 2, cx + 4, y0 + 7, cz + 2, barrelOak);
  g.box(cx - 2, y0 + 2, cz - 4, cx + 2, y0 + 7, cz + 4, barrelOak);
  g.box(cx - 4, y0 + 2, cz - 3, cx + 4, y0 + 2, cz + 3, iron, 'forged_metal');
  g.box(cx - 4, y0 + 7, cz - 3, cx + 4, y0 + 7, cz + 3, iron, 'forged_metal');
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
    const zIn = wallOuter + inwardSign * 5;
    const z0 = Math.min(wallOuter, zIn);
    const z1 = Math.max(wallOuter, zIn);
    // Deep recessed stone sill, lintel hood & side jambs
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

function buildCellarBrewhouseHall(g, pal, glassSpecs) {
  const {
    stoneWall,
    plinth,
    quoin,
    plaster,
    darkOak,
    barrelOak,
    floorTimber,
    roofSlate,
    redCopper,
    wroughtIron,
    maltGold,
    lamp,
  } = pal;

  // 1. Heavy Semi-Cellar Dressed-Stone Plinth (100% solid gy = 0..GRADE+2)
  g.box(A - 3, 0, C - 3, B + 3, GRADE + 1, D + 3, plinth);
  g.box(A - 2, GRADE + 1, C - 2, B + 2, GRADE + 3, D + 2, quoin);

  // Front stone portico platform & approach stairs (100% solid to gy = 0)
  g.box(MID - 28, 0, D + 3, MID + 28, GRADE + 1, D + 15, plinth);
  g.box(MID - 20, 0, D + 16, MID + 20, GRADE, D + 18, quoin);
  g.box(MID - 20, 0, D + 19, MID + 20, GRADE - 2, D + 21, quoin);

  // 2. Main 2-Story Structural Shell (hollow walkable interior)
  const WT = 4;
  // Ground floor heavy frontier stone walls (gy = GRADE+3 .. FLOOR2)
  g.box(A, GRADE + 3, C, B, FLOOR2, C + WT, stoneWall);
  g.box(A, GRADE + 3, D - WT, B, FLOOR2, D, stoneWall);
  g.box(A, GRADE + 3, C, A + WT, FLOOR2, D, stoneWall);
  g.box(B - WT, GRADE + 3, C, B, FLOOR2, D, stoneWall);

  // 2nd floor ochre-cream plaster with heavy dark-oak half-timbering (gy = FLOOR2+1 .. PLATE)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WT, plaster);
  g.box(A, FLOOR2 + 1, D - WT, B, PLATE, D, plaster);
  g.box(A, FLOOR2 + 1, C, A + WT, PLATE, D, plaster);
  g.box(B - WT, FLOOR2 + 1, C, B, PLATE, D, plaster);

  // Timber stringcourses at FLOOR2 and PLATE
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D + 2, darkOak);
  g.clearBox(A + WT + 1, FLOOR2 - 2, C + WT + 1, B - WT - 1, FLOOR2 + 1, D - WT - 1);
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, D + 2, darkOak);
  g.clearBox(A + WT + 1, PLATE - 2, C + WT + 1, B - WT - 1, PLATE + 1, D - WT - 1);

  // Heavy corner stone quoins & 2F corner timber posts (grounded to gy = 0)
  for (const cx of [A, B]) {
    for (const cz of [C, D]) {
      const sx = cx === A ? -1 : 1;
      const sz = cz === C ? -1 : 1;
      g.box(cx - 2, 0, cz - 2, cx + 2, FLOOR2, cz + 2, quoin);
      g.box(cx - 1 + sx, FLOOR2 + 1, cz - 1 + sz, cx + 1 + sx, PLATE, cz + 1 + sz, darkOak);
    }
  }

  // Half-timber vertical studs and mid-rail on 2nd floor
  for (let tx = A + 16; tx <= B - 16; tx += 16) {
    g.box(tx - 1, FLOOR2 + 1, D - 1, tx + 1, PLATE, D + 1, darkOak);
    g.box(tx - 1, FLOOR2 + 1, C - 1, tx + 1, PLATE, C + 1, darkOak);
  }
  for (let tz = C + 16; tz <= D - 16; tz += 16) {
    g.box(A - 1, FLOOR2 + 1, tz - 1, A + 1, PLATE, tz + 1, darkOak);
    g.box(B - 1, FLOOR2 + 1, tz - 1, B + 1, PLATE, tz + 1, darkOak);
  }
  g.box(A - 1, FLOOR2 + 25, C - 1, B + 1, FLOOR2 + 27, D + 1, darkOak);
  g.clearBox(A + 1, FLOOR2 + 25, C + 1, B - 1, FLOOR2 + 27, D - 1);

  // 3. True 2-Story Walkable Interior (Floors, Staircase, Copper Mash Tuns, Oak Barrels, Malt Loft)
  // 2F timber floor deck (gy = FLOOR2-2 .. FLOOR2)
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D - WT, floorTimber);
  // Stairwell opening along east-north wall (x = 104..124, z = 40..88)
  g.clearBox(104, FLOOR2 - 2, 40, 124, FLOOR2 + 2, 88);

  // Walkable timber staircase ascending from 1F (gy = 17, z = 88) to 2F (gy = 68, z = 46)
  const stairSteps = 26;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = GRADE + 3 + s * 2;
    const sz = 88 - Math.floor((s * 42) / stairSteps);
    g.box(106, GRADE + 3, sz - 2, 122, sy, sz, barrelOak);
  }
  // 2F stairwell safety handrail
  g.box(104, FLOOR2 + 1, 40, 106, FLOOR2 + 14, 88, darkOak);
  g.box(104, FLOOR2 + 1, 86, 124, FLOOR2 + 14, 88, darkOak);

  // 4 Interior heavy timber support columns
  for (const px of [A + 28, B - 34]) {
    for (const pz of [C + 28, D - 28]) {
      g.box(px - 2, GRADE + 3, pz - 2, px + 2, FLOOR2 - 2, pz + 2, darkOak);
    }
  }

  // 1F Brewing Hall Furnishings: Twin Red-Copper Mash-Tun Kettles on Stone Hearths (North-West)
  for (const kx of [A + 18, A + 42]) {
    // Stone hearth base
    g.box(kx - 7, GRADE + 3, C + 8, kx + 7, GRADE + 12, C + 22, plinth);
    // Gleaming red-copper cylindrical mash-tun body & domed hood
    g.box(kx - 6, GRADE + 13, C + 9, kx + 6, GRADE + 29, C + 21, redCopper, 'forged_metal');
    g.box(kx - 4, GRADE + 30, C + 11, kx + 4, GRADE + 34, C + 19, redCopper, 'forged_metal');
    // Copper vapor duct leading north into rear chimney wall
    g.box(kx - 2, GRADE + 32, C + 4, kx + 2, GRADE + 35, C + 14, redCopper, 'forged_metal');
  }
  // Oak fermentation barrel racks along west & east aisles (leaving central hall clear)
  for (const bz of [MID_Z - 14, MID_Z + 4, MID_Z + 22]) {
    addOakBarrel(g, A + 12, GRADE + 3, bz, barrelOak, wroughtIron);
  }
  for (const bz of [MID_Z + 12, MID_Z + 28]) {
    addOakBarrel(g, B - 12, GRADE + 3, bz, barrelOak, wroughtIron);
  }

  // 2F Malt Storage Loft & Tasting Inspection Hall Furnishings
  // North-West malt storage bins filled with golden malt
  g.box(A + 8, FLOOR2 + 1, C + 8, A + 34, FLOOR2 + 14, C + 22, darkOak);
  g.box(A + 10, FLOOR2 + 11, C + 10, A + 32, FLOOR2 + 15, C + 20, maltGold);
  // Central-South long oak tasting & inspection table with twin benches
  g.box(MID - 20, FLOOR2 + 1, MID_Z + 6, MID + 14, FLOOR2 + 13, MID_Z + 20, barrelOak);
  g.box(MID - 18, FLOOR2 + 1, MID_Z + 23, MID + 12, FLOOR2 + 7, MID_Z + 27, darkOak);
  g.box(MID - 18, FLOOR2 + 1, MID_Z - 1, MID + 12, FLOOR2 + 7, MID_Z + 3, darkOak);

  // 4. Front Facade (South, z = D = 128): Stone-Arched Portico, Oak-Barrel Signboard, 2F Timber Gallery
  const wfFront = wallFrame(g, 'front', D);

  // Main arched tavern-brewhouse doorway (width = 24, height = 40)
  g.clearBox(MID - 12, GRADE + 3, D - 6, MID + 12, GRADE + 43, D + 4);
  archRing(wfFront, {
    center: MID,
    spring: GRADE + 31,
    radius: 12,
    thickness: 4,
    depth: 6,
    stone: quoin,
    joint: 0x4f4b46,
    key: redCopper,
  });
  steppedPier(wfFront, { center: MID - 15, base: GRADE + 3, spring: GRADE + 31, half: 2, stone: quoin, trim: plinth });
  steppedPier(wfFront, { center: MID + 15, base: GRADE + 3, spring: GRADE + 31, half: 2, stone: quoin, trim: plinth });

  // Heavy Stone-Arched Front Portico (z = D..D+14, piers grounded to gy = 0)
  for (const px of [MID - 24, MID + 24]) {
    g.box(px - 3, 0, D + 10, px + 3, FLOOR2 - 4, D + 15, quoin);
    g.box(px - 4, 0, D + 9, px + 4, GRADE + 6, D + 16, plinth);
  }
  const wfPortico = wallFrame(g, 'front', D + 14);
  archRing(wfPortico, {
    center: MID,
    spring: GRADE + 34,
    radius: 18,
    thickness: 4,
    depth: 4,
    stone: quoin,
    joint: 0x4f4b46,
    key: redCopper,
  });
  // Portico beam & sloped copper-slate roof hood
  g.box(MID - 28, FLOOR2 - 6, D + 9, MID + 28, FLOOR2 - 2, D + 16, darkOak);
  for (let i = 0; i < 15; i += 1) {
    const py = FLOOR2 + 4 - Math.floor(i * 0.5);
    g.box(MID - 29, py, D + 1 + i, MID + 29, py + 1, D + 2 + i, roofSlate);
  }

  // Projecting Oak-Barrel Relief Guild Signboard above front portico arch (z = D+15..D+21)
  g.box(MID - 1, FLOOR2 - 3, D + 14, MID + 1, FLOOR2 - 1, D + 22, wroughtIron, 'forged_metal');
  g.box(MID - 6, FLOOR2 - 11, D + 16, MID + 6, FLOOR2 - 4, D + 21, barrelOak);
  g.box(MID - 7, FLOOR2 - 10, D + 17, MID + 7, FLOOR2 - 5, D + 20, barrelOak);
  g.box(MID - 7, FLOOR2 - 9, D + 16, MID + 7, FLOOR2 - 9, D + 21, wroughtIron, 'forged_metal');
  g.box(MID - 7, FLOOR2 - 6, D + 16, MID + 7, FLOOR2 - 6, D + 21, wroughtIron, 'forged_metal');

  // 2 Ground-Floor Front Recessed Windows (+2 glassPanes -> 2)
  for (const su of [A + 16, B - 16]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: su,
      y0: GRADE + 16,
      halfU: 7,
      height: 24,
      frameFn: quoin,
      mullionFn: darkOak,
    });
  }

  // 2nd-Floor Cantilevered Timber Gallery (二层木构挑廊, z = D..D+11) with Diagonal Braces
  g.box(A + 4, FLOOR2 + 2, D + 1, B - 4, FLOOR2 + 5, D + 11, darkOak);
  for (const bx of [A + 8, A + 32, MID, B - 32, B - 8]) {
    addKneeBrace(g, bx, FLOOR2 - 8, D + 1, 0, 10, 9, 6, darkOak);
    g.box(bx - 1, FLOOR2 + 6, D + 9, bx + 1, PLATE - 4, D + 11, darkOak);
  }
  // Carved timber gallery balustrade
  g.box(A + 4, FLOOR2 + 6, D + 10, B - 4, FLOOR2 + 16, D + 11, barrelOak);
  g.box(A + 4, FLOOR2 + 16, D + 9, B - 4, FLOOR2 + 18, D + 12, darkOak);
  for (let bx = A + 8; bx <= B - 8; bx += 6) {
    g.clearBox(bx, FLOOR2 + 7, D + 10, bx + 2, FLOOR2 + 14, D + 11);
  }
  // Gallery overhanging timber pent eave
  for (let i = 0; i < 12; i += 1) {
    const gy = PLATE + 2 - Math.floor(i * 0.45);
    g.box(A + 2, gy, D + 1 + i, B - 2, gy + 1, D + 2 + i, roofSlate);
  }

  // 3 Tall 2F Front Windows (+3 glassPanes -> 5)
  for (const su of [A + 20, MID, B - 20]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: su,
      y0: FLOOR2 + 14,
      halfU: 8,
      height: 26,
      frameFn: darkOak,
      mullionFn: barrelOak,
    });
  }
  // Warm tavern hanging lanterns on front portico & 2F gallery
  addTavernLantern(g, MID - 24, GRADE + 34, D + 17, wroughtIron, lamp);
  addTavernLantern(g, MID + 24, GRADE + 34, D + 17, wroughtIron, lamp);
  addTavernLantern(g, A + 32, FLOOR2 + 30, D + 13, wroughtIron, lamp);
  addTavernLantern(g, B - 32, FLOOR2 + 30, D + 13, wroughtIron, lamp);

  // 5. West Facade (Left, x = A = 28): Ribbed Barrel-Rolling Stone Ramp & Semi-Cellar Arch Portal
  const wfWest = wallFrame(g, 'left', A);
  steppedPier(wfWest, { center: C + 14, base: GRADE + 3, spring: FLOOR2, half: 3, stone: quoin, trim: plinth });
  steppedPier(wfWest, { center: D - 14, base: GRADE + 3, spring: FLOOR2, half: 3, stone: quoin, trim: plinth });

  // Side barrel-rolling stone ramp with anti-slip transverse ridges (100% solid to gy = 0)
  // Descends smoothly from z = 114 (gy = GRADE+2) down to z = 62 (gy = GRADE-6 = 8) at the cellar loading bay
  for (let rz = 62; rz <= 114; rz += 1) {
    const t = (rz - 62) / 52;
    const rampTop = Math.round((GRADE - 6) + t * 8);
    g.box(10, 0, rz, A - 1, rampTop, rz, plinth);
    // Anti-slip transverse stone ridges every 4 cells along the slope
    if (rz % 4 === 0) {
      g.box(12, rampTop + 1, rz, A - 2, rampTop + 1, rz, quoin);
    }
  }
  // Low stone retaining curb on outer edge of barrel ramp (grounded to gy = 0)
  g.box(8, 0, 58, 11, GRADE + 4, 116, quoin);
  // Flat semi-cellar stone loading court at bottom of ramp (z = 48..62, grounded to gy = 0)
  g.box(10, 0, 48, A - 1, GRADE - 6, 62, plinth);

  // Semi-cellar arched stone loading portal on West wall (center z = 58)
  g.clearBox(A - 2, GRADE - 5, 50, A + 2, GRADE + 20, 66);
  archRing(wfWest, {
    center: 58,
    spring: GRADE + 14,
    radius: 8,
    thickness: 3,
    depth: 5,
    stone: quoin,
    joint: 0x4f4b46,
    key: wroughtIron,
  });
  // Heavy banded oak cellar double doors recessed inside the arch
  g.box(A + 1, GRADE - 5, 51, A + 3, GRADE + 19, 65, darkOak);
  g.box(A, GRADE + 2, 51, A + 1, GRADE + 3, 65, wroughtIron, 'forged_metal');
  g.box(A, GRADE + 12, 51, A + 1, GRADE + 13, 65, wroughtIron, 'forged_metal');
  // Timber barrel-hoist beam projecting above the cellar arch
  g.box(12, FLOOR2 - 4, 57, A, FLOOR2 - 1, 59, darkOak);
  addKneeBrace(g, A - 1, FLOOR2 - 12, 58, -10, 8, 0, 5, darkOak);
  // Outdoor oak barrel resting on ramp landing
  addOakBarrel(g, 18, GRADE - 5, 52, barrelOak, wroughtIron);

  // West Facade Windows: 2 on 1F + 2 on 2F (+4 glassPanes -> 9)
  for (const sz of [MID_Z + 4, D - 24]) {
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: sz,
      y0: GRADE + 18,
      halfU: 6,
      height: 22,
      frameFn: quoin,
      mullionFn: darkOak,
    });
  }
  for (const sz of [C + 26, D - 26]) {
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: sz,
      y0: FLOOR2 + 14,
      halfU: 7,
      height: 24,
      frameFn: darkOak,
      mullionFn: barrelOak,
    });
  }
  // Sheltered timber awning over west barrel-rolling ramp & 2F cantilevered malt-hoist balcony
  for (let i = 0; i < 12; i += 1) {
    const wy = FLOOR2 + 2 - Math.floor(i * 0.45);
    g.box(A - 2 - i, wy, 48, A - 1 - i, wy + 1, 112, roofSlate);
  }
  g.box(A - 10, FLOOR2 + 2, 56, A - 1, FLOOR2 + 5, 104, darkOak);
  for (const wz of [60, 80, 100]) {
    addKneeBrace(g, A - 1, FLOOR2 - 8, wz, -9, 10, 0, 5, darkOak);
    g.box(A - 10, FLOOR2 + 6, wz - 1, A - 8, PLATE - 4, wz + 1, darkOak);
  }
  g.box(A - 10, FLOOR2 + 6, 56, A - 8, FLOOR2 + 16, 104, barrelOak);
  for (let wz = 60; wz <= 100; wz += 6) {
    g.clearBox(A - 10, FLOOR2 + 7, wz, A - 8, FLOOR2 + 14, wz + 2);
  }
  for (let i = 0; i < 10; i += 1) {
    const hy = PLATE + 1 - Math.floor(i * 0.45);
    g.box(A - 2 - i, hy, 54, A - 1 - i, hy + 1, 106, roofSlate);
  }
  // West banner brackets & warm tavern lantern
  g.box(18, PLATE - 10, C + 18, A, PLATE - 8, C + 20, wroughtIron, 'forged_metal');
  g.box(18, PLATE - 10, D - 20, A, PLATE - 8, D - 18, wroughtIron, 'forged_metal');
  addTavernLantern(g, A - 4, GRADE + 28, 58, wroughtIron, lamp);

  // 6. Rear Facade (North, z = C = 32): True Hollow Red-Copper Mash-Tun Exhaust Chimney & Buttresses
  const wfRear = wallFrame(g, 'rear', C);
  steppedPier(wfRear, { center: A + 26, base: GRADE + 3, spring: FLOOR2, half: 3, stone: quoin, trim: plinth });
  steppedPier(wfRear, { center: B - 26, base: GRADE + 3, spring: FLOOR2, half: 3, stone: quoin, trim: plinth });

  // Prominent Red-Copper Mash-Tun Exhaust Chimney centered at x = MID (z = C-13 .. C)
  // Grounded stone firebox base (gy = 0..FLOOR2+8), copper-clad upper flue (gy = FLOOR2+8..174)
  g.box(MID - 8, 0, C - 14, MID + 8, FLOOR2 + 8, C, plinth);
  g.box(MID - 9, 0, C - 15, MID + 9, GRADE + 8, C, quoin);
  g.box(MID - 6, FLOOR2 + 9, C - 12, MID + 6, 174, C - 1, redCopper, 'forged_metal');
  // Raised iron/copper reinforcement bands along chimney stack
  for (const cy of [FLOOR2 + 24, PLATE - 4, PLATE + 20, PLATE + 40]) {
    g.box(MID - 7, cy, C - 13, MID + 7, cy + 2, C, wroughtIron, 'forged_metal');
  }
  // Stepped flared copper crown collar at chimney top (gy = 172..176)
  g.box(MID - 8, 172, C - 14, MID + 8, 175, C, redCopper, 'forged_metal');
  // TRUE OPEN HOLLOW FLUE SHAFT all the way through the top (zero static smoke/fire!)
  g.clearBox(MID - 3, GRADE + 14, C - 9, MID + 3, 178, C - 4);

  // Rear Facade Windows: 2 on 1F + 2 on 2F (+4 glassPanes -> 13)
  for (const su of [A + 14, B - 14]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: su,
      y0: GRADE + 16,
      halfU: 6,
      height: 24,
      frameFn: quoin,
      mullionFn: darkOak,
    });
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: su,
      y0: FLOOR2 + 14,
      halfU: 7,
      height: 24,
      frameFn: darkOak,
      mullionFn: barrelOak,
    });
  }
  // Bracketed timber eaves & service ledges flanking the rear copper chimney
  for (const [x0, x1] of [[A + 4, MID - 12], [MID + 12, B - 4]]) {
    g.box(x0, FLOOR2 + 2, C - 7, x1, FLOOR2 + 5, C - 1, darkOak);
    addKneeBrace(g, x0 + 4, FLOOR2 - 8, C - 1, 0, 10, -6, 5, darkOak);
    addKneeBrace(g, x1 - 4, FLOOR2 - 8, C - 1, 0, 10, -6, 5, darkOak);
    for (let i = 0; i < 7; i += 1) {
      const ry = PLATE + 1 - Math.floor(i * 0.45);
      g.box(x0 - 1, ry, C - 2 - i, x1 + 1, ry + 1, C - 1 - i, roofSlate);
    }
  }
  // Rear service lanterns & banner poles
  addTavernLantern(g, MID - 14, GRADE + 36, C - 4, wroughtIron, lamp);
  addTavernLantern(g, MID + 14, GRADE + 36, C - 4, wroughtIron, lamp);
  g.box(A + 25, PLATE - 10, C - 10, A + 27, PLATE - 8, C, wroughtIron, 'forged_metal');
  g.box(B - 27, PLATE - 10, C - 10, B - 25, PLATE - 8, C, wroughtIron, 'forged_metal');

  // 7. East Facade (Right, x = B = 132): Stepped Buttresses, Grounded Barrel Shelter & 2F Loading Balcony
  const wfEast = wallFrame(g, 'right', B);
  steppedPier(wfEast, { center: C + 14, base: GRADE + 3, spring: FLOOR2, half: 3, stone: quoin, trim: plinth });
  steppedPier(wfEast, { center: D - 14, base: GRADE + 3, spring: FLOOR2, half: 3, stone: quoin, trim: plinth });

  // Grounded stone barrel-racking plinth (x = B..148, z = 54..106, solid to gy = 0)
  g.box(B, 0, 54, 148, GRADE + 1, 106, plinth);
  for (const ez of [56, 80, 104]) {
    g.box(144, 0, ez - 2, 148, GRADE + 6, ez + 2, plinth);
    g.box(145, GRADE + 6, ez - 1, 147, FLOOR2 - 4, ez + 1, darkOak);
    addKneeBrace(g, 146, FLOOR2 - 12, ez, -10, 10, 0, 5, darkOak);
  }
  // Sloped timber-slate barrel lean-to roof
  for (let i = 0; i < 17; i += 1) {
    const ly = FLOOR2 + 2 - Math.floor(i * 0.45);
    g.box(B + 1 + i, ly, 53, B + 2 + i, ly + 1, 107, roofSlate);
  }
  // Outdoor oak barrels stacked neatly under east lean-to
  for (const bz of [64, 76, 92]) {
    addOakBarrel(g, B + 8, GRADE + 2, bz, barrelOak, wroughtIron);
  }

  // East 2F Cantilevered Loading Balcony with Diagonal Braces
  g.box(B + 1, FLOOR2 + 2, 58, 144, FLOOR2 + 5, 102, darkOak);
  for (const bz of [62, 80, 98]) {
    addKneeBrace(g, B + 1, FLOOR2 - 8, bz, 10, 10, 0, 5, darkOak);
  }
  g.box(142, FLOOR2 + 6, 58, 144, FLOOR2 + 16, 102, barrelOak);
  for (let bz = 62; bz <= 98; bz += 6) {
    g.clearBox(142, FLOOR2 + 7, bz, 144, FLOOR2 + 14, bz + 2);
  }

  // East Facade Windows: 2 on 1F + 2 on 2F (+4 glassPanes -> 17)
  for (const sz of [C + 26, D - 26]) {
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: sz,
      y0: GRADE + 16,
      halfU: 6,
      height: 22,
      frameFn: quoin,
      mullionFn: darkOak,
    });
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: sz,
      y0: FLOOR2 + 14,
      halfU: 7,
      height: 24,
      frameFn: darkOak,
      mullionFn: barrelOak,
    });
  }
  // East banner poles & warm tavern lantern
  g.box(B, PLATE - 10, C + 18, B + 10, PLATE - 8, C + 20, wroughtIron, 'forged_metal');
  g.box(B, PLATE - 10, D - 20, B + 10, PLATE - 8, D - 18, wroughtIron, 'forged_metal');
  addTavernLantern(g, 149, GRADE + 34, MID_Z, wroughtIron, lamp);

  // 8. Steep Pitched Slate Gable Roof, Rooftop Louver Ventilation Hood & 4 Dormers (gy = PLATE..176)
  const roofOverX = 4;
  const roofOverZ = 5;
  const maxHalfSpan = Math.floor((D - C) / 2) + roofOverZ; // 53
  const roofRise = 42; // ridge at gy = PLATE + 42 = 164

  for (let i = 0; i <= roofRise; i += 1) {
    const ry = PLATE + i;
    const span = Math.max(0, Math.round(maxHalfSpan * (1 - i / roofRise)));
    const zMin = MID_Z - span;
    const zMax = MID_Z + span;

    if (span >= 3) {
      g.box(A, ry, Math.max(C, zMin + 2), A + WT, ry, Math.min(D, zMax - 2), plaster);
      g.box(B - WT, ry, Math.max(C, zMin + 2), B, ry, Math.min(D, zMax - 2), plaster);
      if (i % 10 === 0) {
        g.box(A - 1, ry, Math.max(C, zMin + 2), A, ry + 1, Math.min(D, zMax - 2), darkOak);
        g.box(B, ry, Math.max(C, zMin + 2), B + 1, ry + 1, Math.min(D, zMax - 2), darkOak);
      }
    }

    g.box(A - roofOverX, ry, zMin, B + roofOverX, ry, zMin + 3, roofSlate);
    g.box(A - roofOverX, ry, zMax - 3, B + roofOverX, ry, zMax, roofSlate);

    g.box(A - roofOverX, ry, zMin, A - roofOverX + 1, ry + 1, zMin + 2, darkOak);
    g.box(A - roofOverX, ry, zMax - 2, A - roofOverX + 1, ry + 1, zMax, darkOak);
    g.box(B + roofOverX - 1, ry, zMin, B + roofOverX, ry + 1, zMin + 2, darkOak);
    g.box(B + roofOverX - 1, ry, zMax - 2, B + roofOverX, ry + 1, zMax, darkOak);
  }
  // Ridge crest beam
  g.box(A - roofOverX, PLATE + roofRise, MID_Z - 2, B + roofOverX, PLATE + roofRise + 2, MID_Z + 2, redCopper, 'forged_metal');

  // Steep-roof Louver Ventilation Cupola / Hood centered on ridge (陡坡瓦顶通风帽, gy = 158..177)
  g.box(MID - 12, 158, MID_Z - 10, MID + 12, 168, MID_Z + 10, darkOak);
  g.clearBox(MID - 9, 160, MID_Z - 7, MID + 9, 167, MID_Z + 7);
  // Open ventilation louver slats on all 4 sides of the cupola
  for (let ly = 161; ly <= 166; ly += 2) {
    g.clearBox(MID - 8, ly, MID_Z - 10, MID + 8, ly, MID_Z + 10);
    g.clearBox(MID - 12, ly, MID_Z - 6, MID + 12, ly, MID_Z + 6);
  }
  // Stepped copper pyramid cap & finial over ventilation hood
  for (let k = 0; k < 8; k += 1) {
    const hx = Math.max(2, 14 - Math.round(k * 1.6));
    const hz = Math.max(2, 12 - Math.round(k * 1.35));
    g.box(MID - hx, 168 + k, MID_Z - hz, MID + hx, 168 + k, MID_Z + hz, redCopper, 'forged_metal');
  }
  g.box(MID - 1, 176, MID_Z - 1, MID + 1, 179, MID_Z + 1, wroughtIron, 'forged_metal');

  // 2 West & East Gable Attic Windows (+2 glassPanes -> 19)
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: A,
    inwardSign: 1,
    centerU: MID_Z,
    y0: PLATE + 10,
    halfU: 6,
    height: 14,
    frameFn: darkOak,
    mullionFn: barrelOak,
  });
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: B,
    inwardSign: -1,
    centerU: MID_Z,
    y0: PLATE + 10,
    halfU: 6,
    height: 14,
    frameFn: darkOak,
    mullionFn: barrelOak,
  });

  // 4 Roof Gable Dormers (2 South + 2 North, +4 glassPanes -> 23 total!)
  for (const dx of [A + 24, B - 24]) {
    // South dormer
    const zS = D - 10;
    g.box(dx - 9, PLATE + 4, zS - 14, dx + 9, PLATE + 20, zS, plaster);
    g.clearBox(dx - 6, PLATE + 6, zS - 12, dx + 6, PLATE + 18, zS - 2);
    for (let k = 0; k <= 8; k += 1) {
      const hw = 10 - k;
      g.box(dx - hw, PLATE + 20 + k, zS - 16, dx + hw, PLATE + 21 + k, zS + 2, redCopper, 'forged_metal');
    }
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zS,
      inwardSign: -1,
      centerU: dx,
      y0: PLATE + 7,
      halfU: 5,
      height: 11,
      frameFn: darkOak,
      mullionFn: barrelOak,
    });

    // North dormer
    const zN = C + 10;
    g.box(dx - 9, PLATE + 4, zN, dx + 9, PLATE + 20, zN + 14, plaster);
    g.clearBox(dx - 6, PLATE + 6, zN + 2, dx + 6, PLATE + 18, zN + 12);
    for (let k = 0; k <= 8; k += 1) {
      const hw = 10 - k;
      g.box(dx - hw, PLATE + 20 + k, zN - 2, dx + hw, PLATE + 21 + k, zN + 16, redCopper, 'forged_metal');
    }
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zN,
      inwardSign: 1,
      centerU: dx,
      y0: PLATE + 7,
      halfU: 5,
      height: 11,
      frameFn: darkOak,
      mullionFn: barrelOak,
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
    culture: 'frontier_guild',
    wealthTier: 4,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'brewhouse_hall',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: roomCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.8)).toFixed(4),
            hx: +(12 * VS).toFixed(4),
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
        kind: 'tasting_loft',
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
  const resolveMat = (c, m) => (m === null || m === undefined || m === 1)
    ? ((typeof c === 'function' ? MAT_BY_FN.get(c) : MAT_BY_COLOR.get(c)) ?? 'ashlar')
    : m;
  const rawBox = g.box.bind(g);
  const rawSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => rawBox(x0, y0, z0, x1, y1, z1, c, resolveMat(c, m));
  g.set = (x, y, z, c, m) => rawSet(x, y, z, c, resolveMat(c, m));
  const pal = {
    stoneWall: makeAshlar(0x746e66, 0x9c9488),
    plinth: makeAshlar(0x4b4844, 0x65615b),
    quoin: makeAshlar(0x9e978b, 0xbfb7aa),
    plaster: makePlaster(0xdfd1b8),
    darkOak: makeTimber(0x422d1e),
    barrelOak: makeTimber(0x7d512d),
    floorTimber: makeTimber(0x634227),
    roofSlate: makeTile(0x49535c),
    redCopper: makeMetal(0xb85e38),
    wroughtIron: makeMetal(0x3a3e44),
    maltGold: () => 0xd2a442,
    lamp: () => 0xffd584,
  };

  const glassSpecs = [];
  buildCellarBrewhouseHall(g, pal, glassSpecs);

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

  // 8 Brewers' Guild Banners (amber-gold, stout-burgundy, hop-green) across all 4 facades
  const clothParts = Object.freeze([
    // Front 2F gallery flanking banners (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 10), mapper.toY(PLATE - 22), mapper.toZ(D + 12)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0xc88a28,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 10), mapper.toY(PLATE - 22), mapper.toZ(D + 12)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0xc88a28,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.1,
    }),
    // West ramp & cellar facade banners (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(20), mapper.toY(PLATE - 22), mapper.toZ(C + 19)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0x7c262a,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(20), mapper.toY(PLATE - 22), mapper.toZ(D - 19)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0x2d5e3a,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.7,
    }),
    // East barrel-shelter facade banners (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 8), mapper.toY(PLATE - 22), mapper.toZ(C + 19)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0x2d5e3a,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 8), mapper.toY(PLATE - 22), mapper.toZ(D - 19)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0x7c262a,
      pin: 'top',
      amplitude: 0.13,
      phase: 2.1,
    }),
    // Rear chimney-flanking guild banners (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 26), mapper.toY(PLATE - 22), mapper.toZ(C - 8)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0xc88a28,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 26), mapper.toY(PLATE - 22), mapper.toZ(C - 8)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0x7c262a,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.5,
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
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.9375},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.0375},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.9375},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.9384,"y":0,"z":0.1219},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9384,"y":0,"z":-0.6281},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9384,"y":0,"z":0.1219},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":0.9384,"y":0,"z":1.1269},"yaw":3.1416},"contactLocal":{"position":{"x":0.9384,"y":0,"z":0.3769},"yaw":3.1416},"exitLocal":{"position":{"x":0.9384,"y":0,"z":1.1269},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.9384,"y":0,"z":-0.0537},"yaw":3.1416},"contactLocal":{"position":{"x":0.9384,"y":0,"z":-0.7537},"yaw":3.1416},"exitLocal":{"position":{"x":0.9384,"y":0,"z":-0.0537},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.0375]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.9384,0,-0.6281],"domain":"brewing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[0.9384,0,0.3769]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.9384,0,-0.7537],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.7376,12.05,9.175],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.9019,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.6302,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.9019,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_lab_hall","floorId":0,"kind":"hall","x":-1.6302,"z":0,"hx":1.7661,"hz":3.1825,"floorY":0,"ceiling":3.35},{"roomId":"f0_reagent_vault","floorId":0,"kind":"storage","x":1.8061,"z":0,"hx":1.5902,"hz":3.1825,"floorY":0,"ceiling":3.35},{"roomId":"f1_observatory_loft","floorId":1,"kind":"storage","x":-1.6302,"z":0,"hx":1.7661,"hz":3.1825,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_study_chamber","floorId":1,"kind":"bedroom","x":1.8061,"z":0,"hx":1.5902,"hz":3.1825,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_lab_hall","to":"f0_reagent_vault","points":[[-0.7472,0,0],[1.011,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_observatory_loft","to":"f1_study_chamber","points":[[-0.7472,3.5,0],[1.011,3.5,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_lab_hall","to":"f1_observatory_loft"}],"targets":[{"id":"target_f0_lab_hall","kind":"room","at":[-1.6302,0,0]},{"id":"target_f0_reagent_vault","kind":"room","at":[1.8061,0,0]},{"id":"target_f1_observatory_loft","kind":"room","at":[-1.6302,3.5,0]},{"id":"target_f1_study_chamber","kind":"room","at":[1.8061,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_lab_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_lab_hall","floorId":0,"kind":"hall","x":-1.9019,"z":0,"hx":1.4944,"hz":3.1825,"floorY":0,"ceiling":3.35},{"roomId":"f0_reagent_vault","floorId":0,"kind":"storage","x":1.5344,"z":0,"hx":1.862,"hz":3.1825,"floorY":0,"ceiling":3.35},{"roomId":"f1_observatory_loft","floorId":1,"kind":"storage","x":-1.9019,"z":0,"hx":1.4944,"hz":3.1825,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_study_chamber","floorId":1,"kind":"bedroom","x":1.5344,"z":0,"hx":1.862,"hz":3.1825,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_lab_hall","to":"f0_reagent_vault","points":[[-1.1547,0,0],[0.6034,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_observatory_loft","to":"f1_study_chamber","points":[[-1.1547,3.5,0],[0.6034,3.5,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_lab_hall","to":"f1_observatory_loft"}],"targets":[{"id":"target_f0_lab_hall","kind":"room","at":[-1.9019,0,0]},{"id":"target_f0_reagent_vault","kind":"room","at":[1.5344,0,0]},{"id":"target_f1_observatory_loft","kind":"room","at":[-1.9019,3.5,0]},{"id":"target_f1_study_chamber","kind":"room","at":[1.5344,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_lab_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
