/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la06_silk_dye_tailor_house.js
 * Session 4 LA06 Batch B - Freeport Twin-Dye Silk & Tailor House (`c9_fpt_silk_dye_tailor_house`).
 *
 * V3 Mastercraft 2-story coastal silk dye workshop & tailor atelier (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Grounded Stone Plinth, Twin Dye-Vat Terrace & Timber Drying Frames: 100% solid down to gy = 0.
 * - Recessed Twin Stone Dye Basins (`spec.waterBasin`): cleanly carved empty stone cavities on the west terrace
 *   for indigo and crimson dye baths (zero water voxels or fake water materials).
 * - Rich 4-Facade Relief: front open display portico with showcase windows & awning, projecting 2nd-floor timber
 *   bay-window balcony with diagonal knee braces, east external silk-drying verandah, west dye terrace drying rack,
 *   gable dormers, warm harbor wall lanterns (`emissive_lamp`), 12 hanging dyed silk drapes (`clothParts`), and
 *   25 transparent recessed glass windows (`glassPanes`).
 * - True 2-Story Walkable Interior: 1F silk showroom & reception hall with display counters and interior timber
 *   staircase ascending to the 2F pattern-cutting workshop and garment fitting alcove.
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

export const entryId = 'c9_fpt_silk_dye_tailor_house';

const VS = 1 / 16; // 0.0625m (civic building lattice)
const GRADE = 14; // -0.875m slope-ready foundation depth
const FLOOR2 = 68; // 2nd-floor deck level (54 cells = 3.375m)
const PLATE = 122; // Eaves cornice plate (54 cells = 3.375m)

// Main 2-story building envelope
const A = 28;
const B = 132;
const C = 32;
const D = 128;
const MID = Math.floor((A + B) / 2); // 80
const MID_Z = Math.floor((C + D) / 2); // 80

const GRID_W = 160;
const GRID_H = 172;
const GRID_D = 156;

// West terrace twin recessed stone dye basins (cell coordinates)
const VAT_X0 = 12;
const VAT_X1 = 24;
const VAT_Y0 = GRADE - 4; // 10 (recessed 6 cells below rim)
const VAT_Y1 = GRADE + 2; // 16 (stone coping rim)
const VAT_N_Z0 = 52;
const VAT_N_Z1 = 74;
const VAT_S_Z0 = 86;
const VAT_S_Z1 = 108;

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
      id: 'silk_showroom_hall',
      name: '一层丝绸展柜与染坊接待大厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'tailor_showroom',
    }),
    Object.freeze({
      id: 'tailor_cutting_atelier',
      name: '二层剪裁打版工坊与成衣试衣阁',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'tailor_atelier',
    }),
  ]),
});

// Precomputed centered world-meter coordinates for the recessed twin dye basins
const CENTER_X = GRID_W * 0.5;
const CENTER_Z = GRID_D * 0.5;
const toWorldX = (cx) => +((cx - CENTER_X) * VS).toFixed(4);
const toWorldY = (cy) => +((cy - GRADE) * VS).toFixed(4);
const toWorldZ = (cz) => +((cz - CENTER_Z) * VS).toFixed(4);

const waterBasin = Object.freeze({
  surfaceY: toWorldY(VAT_Y1 - 1),
  bottomY: toWorldY(VAT_Y0),
  min: Object.freeze({
    x: toWorldX(VAT_X0),
    y: toWorldY(VAT_Y0),
    z: toWorldZ(VAT_N_Z0),
  }),
  max: Object.freeze({
    x: toWorldX(VAT_X1 + 1),
    y: toWorldY(VAT_Y1),
    z: toWorldZ(VAT_S_Z1 + 1),
  }),
  vats: Object.freeze([
    Object.freeze({
      id: 'indigo_dye_vat',
      min: Object.freeze([toWorldX(VAT_X0), toWorldY(VAT_Y0), toWorldZ(VAT_N_Z0)]),
      max: Object.freeze([toWorldX(VAT_X1 + 1), toWorldY(VAT_Y1), toWorldZ(VAT_N_Z1 + 1)]),
    }),
    Object.freeze({
      id: 'crimson_dye_vat',
      min: Object.freeze([toWorldX(VAT_X0), toWorldY(VAT_Y0), toWorldZ(VAT_S_Z0)]),
      max: Object.freeze([toWorldX(VAT_X1 + 1), toWorldY(VAT_Y1), toWorldZ(VAT_S_Z1 + 1)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'silk_dye_tailor_house',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
  waterBasin,
});

function makeAshlar(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.9);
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

function addHarborLantern(g, x, y, z, brass, lamp) {
  g.box(x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, brass, 'forged_metal');
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, lamp, 'emissive_lamp');
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, brass, 'forged_metal');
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
    tint = 0x8cc9e0,
  } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;

  if (axis === 'z') {
    const zIn = wallOuter + inwardSign * 5;
    const z0 = Math.min(wallOuter, zIn);
    const z1 = Math.max(wallOuter, zIn);
    // Outer stone sill and lintel hood
    g.box(u0 - 2, y0 - 2, wallOuter - inwardSign * 2, u1 + 2, y0 - 1, wallOuter + inwardSign, frameFn);
    g.box(u0 - 2, y1 + 1, wallOuter - inwardSign * 2, u1 + 2, y1 + 3, wallOuter + inwardSign, frameFn);
    // Side jambs
    g.box(u0 - 2, y0 - 1, wallOuter - inwardSign, u0 - 1, y1 + 1, wallOuter + inwardSign, frameFn);
    g.box(u1 + 1, y0 - 1, wallOuter - inwardSign, u1 + 2, y1 + 1, wallOuter + inwardSign, frameFn);
    // Clear penetrating window aperture
    g.clearBox(u0, y0, z0, u1, y1, z1);
    // Timber cross mullions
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

function addKneeBrace(g, x0, y0, z0, dx, dy, dz, steps, timberFn) {
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bx = Math.round(x0 + dx * t);
    const by = Math.round(y0 + dy * t);
    const bz = Math.round(z0 + dz * t);
    g.box(bx - 1, by - 1, bz - 1, bx + 1, by + 1, bz + 1, timberFn);
  }
}

function buildSilkDyeTailorHouse(g, pal, glassSpecs) {
  const {
    stoneWall,
    plinth,
    quoin,
    plaster,
    darkOak,
    warmCedar,
    floorTimber,
    roofTile,
    tealCopper,
    brass,
    indigoSilk,
    crimsonSilk,
    goldSilk,
    lamp,
  } = pal;

  // 1. Solid Grounded Foundation Plinth (100% solid gy = 0..GRADE+1 under main house & front portico)
  g.box(A - 2, 0, C - 2, B + 2, GRADE + 1, D + 2, plinth);
  g.box(A - 1, GRADE + 1, C - 1, B + 1, GRADE + 2, D + 1, quoin);

  // Front portico stone deck grounded to gy = 0
  g.box(A - 2, 0, D + 2, B + 2, GRADE + 1, D + 15, plinth);
  // Front approach steps grounded to gy = 0
  g.box(MID - 18, 0, D + 16, MID + 18, GRADE, D + 18, quoin);
  g.box(MID - 18, 0, D + 19, MID + 18, GRADE - 2, D + 21, quoin);

  // 2. Main 2-Story Structural Shell (hollow walkable interior)
  const WT = 4; // Wall thickness = 4 cells (0.25m)
  // Ground floor stone masonry walls (gy = GRADE+2 .. FLOOR2)
  g.box(A, GRADE + 2, C, B, FLOOR2, C + WT, stoneWall);
  g.box(A, GRADE + 2, D - WT, B, FLOOR2, D, stoneWall);
  g.box(A, GRADE + 2, C, A + WT, FLOOR2, D, stoneWall);
  g.box(B - WT, GRADE + 2, C, B, FLOOR2, D, stoneWall);

  // 2nd floor coastal cream plaster walls (gy = FLOOR2+1 .. PLATE)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WT, plaster);
  g.box(A, FLOOR2 + 1, D - WT, B, PLATE, D, plaster);
  g.box(A, FLOOR2 + 1, C, A + WT, PLATE, D, plaster);
  g.box(B - WT, FLOOR2 + 1, C, B, PLATE, D, plaster);

  // Belt courses & corner stone quoins / half-timber framing on all 4 walls
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D + 2, darkOak);
  g.clearBox(A + WT + 1, FLOOR2 - 2, C + WT + 1, B - WT - 1, FLOOR2 + 1, D - WT - 1);
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, D + 2, darkOak);
  g.clearBox(A + WT + 1, PLATE - 2, C + WT + 1, B - WT - 1, PLATE + 1, D - WT - 1);

  // Stepped corner stone pilasters on 4 corners (grounded to gy = 0)
  for (const cx of [A, B]) {
    for (const cz of [C, D]) {
      const sx = cx === A ? -1 : 1;
      const sz = cz === C ? -1 : 1;
      g.box(cx - 2, 0, cz - 2, cx + 2, FLOOR2, cz + 2, quoin);
      g.box(cx - 1 + sx, FLOOR2 + 1, cz - 1 + sz, cx + 1 + sx, PLATE, cz + 1 + sz, darkOak);
    }
  }

  // Half-timber vertical studs and horizontal tie-beams on 2nd floor (all 4 facades)
  for (let tx = A + 16; tx <= B - 16; tx += 16) {
    g.box(tx - 1, FLOOR2 + 1, D - 1, tx + 1, PLATE, D + 1, darkOak);
    g.box(tx - 1, FLOOR2 + 1, C - 1, tx + 1, PLATE, C + 1, darkOak);
  }
  for (let tz = C + 16; tz <= D - 16; tz += 16) {
    g.box(A - 1, FLOOR2 + 1, tz - 1, A + 1, PLATE, tz + 1, darkOak);
    g.box(B - 1, FLOOR2 + 1, tz - 1, B + 1, PLATE, tz + 1, darkOak);
  }
  // Mid-story timber rail on 2nd floor
  g.box(A - 1, FLOOR2 + 26, C - 1, B + 1, FLOOR2 + 28, D + 1, darkOak);
  g.clearBox(A + 1, FLOOR2 + 26, C + 1, B - 1, FLOOR2 + 28, D - 1);

  // 3. True 2-Story Walkable Interior (Floors, Staircase, Columns, Silk Counters & Cutting Table)
  // Floor 1 paved stone interior floor (already solid at gy = GRADE+1..GRADE+2)
  // Floor 2 timber deck slab (gy = FLOOR2-2 .. FLOOR2)
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D - WT, floorTimber);

  // Clear stairwell opening along rear-east wall (x = 104..124, z = 40..88)
  g.clearBox(104, FLOOR2 - 2, 40, 124, FLOOR2 + 2, 88);

  // Build walkable timber staircase from 1F (gy = 16, z = 88) up to 2F (gy = 68, z = 46)
  const stairSteps = 26;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = GRADE + 2 + s * 2;
    const sz = 88 - Math.floor((s * 42) / stairSteps);
    g.box(106, GRADE + 2, sz - 2, 122, sy, sz, warmCedar);
  }
  // Staircase inner stringer & 2F stairwell safety handrail
  g.box(104, FLOOR2 + 1, 40, 106, FLOOR2 + 14, 88, darkOak);
  g.box(104, FLOOR2 + 1, 86, 124, FLOOR2 + 14, 88, darkOak);

  // 4 Interior timber columns supporting 2nd floor joists (clear central walkway)
  for (const px of [A + 28, B - 34]) {
    for (const pz of [C + 28, D - 28]) {
      g.box(px - 2, GRADE + 2, pz - 2, px + 2, FLOOR2 - 2, pz + 2, darkOak);
    }
  }

  // 1F Showroom Furnishings: West & East Silk Display Counters + Folded Silk Bolts
  g.box(A + 6, GRADE + 2, C + 16, A + 16, GRADE + 15, D - 18, warmCedar);
  // Colorful silk rolls stacked on west display counter
  g.box(A + 8, GRADE + 16, C + 20, A + 14, GRADE + 19, C + 32, indigoSilk);
  g.box(A + 8, GRADE + 16, C + 38, A + 14, GRADE + 19, C + 50, crimsonSilk);
  g.box(A + 8, GRADE + 16, C + 56, A + 14, GRADE + 19, C + 68, goldSilk);
  // Reception desk on north-center wall
  g.box(MID - 18, GRADE + 2, C + 8, MID + 14, GRADE + 16, C + 18, darkOak);

  // 2F Tailor Atelier Furnishings: Long Pattern-Cutting Table & Garment Fitting Alcove
  g.box(A + 14, FLOOR2 + 1, MID_Z - 16, A + 42, FLOOR2 + 14, MID_Z + 16, warmCedar);
  g.box(A + 18, FLOOR2 + 15, MID_Z - 10, A + 38, FLOOR2 + 16, MID_Z + 10, crimsonSilk);
  // Fitting alcove wooden partition screen in north-west corner
  g.box(A + 6, FLOOR2 + 1, C + 24, A + 26, FLOOR2 + 30, C + 26, darkOak);
  g.box(A + 24, FLOOR2 + 1, C + 6, A + 26, FLOOR2 + 30, C + 26, darkOak);

  // 4. Front Facade (South, z = D = 128): Open Portico, Arched Entry, Showcase Windows, 2F Bay Balcony
  const wfFront = wallFrame(g, 'front', D);

  // Main arched entrance doorway (width = 24, height = 40)
  g.clearBox(MID - 12, GRADE + 2, D - 6, MID + 12, GRADE + 42, D + 4);
  archRing(wfFront, {
    center: MID,
    spring: GRADE + 30,
    radius: 12,
    thickness: 4,
    depth: 6,
    stone: quoin,
    joint: 0x5d5852,
    key: brass,
  });
  // Door jamb pilasters
  steppedPier(wfFront, { center: MID - 14, base: GRADE + 2, spring: GRADE + 30, half: 2, stone: quoin, trim: plinth });
  steppedPier(wfFront, { center: MID + 14, base: GRADE + 2, spring: GRADE + 30, half: 2, stone: quoin, trim: plinth });

  // 2 Wide Ground-Floor Silk Showcase Windows (+2 glassPanes -> 2)
  for (const su of [A + 20, B - 20]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: su,
      y0: GRADE + 14,
      halfU: 10,
      height: 28,
      frameFn: quoin,
      mullionFn: darkOak,
    });
  }

  // Front Open Portico Columns (grounded to gy = 0) & Sloped Awning Eave
  for (const px of [A + 2, A + 32, B - 32, B - 2]) {
    g.box(px - 3, 0, D + 11, px + 3, GRADE + 8, D + 15, plinth);
    g.box(px - 2, GRADE + 8, D + 12, px + 2, FLOOR2 - 4, D + 14, darkOak);
    // Diagonal timber brackets at portico capital
    addKneeBrace(g, px, FLOOR2 - 14, D + 13, 0, 10, -10, 6, darkOak);
  }
  // Portico header beam & sloped copper-teal shopfront awning roof
  g.box(A - 2, FLOOR2 - 6, D + 11, B + 2, FLOOR2 - 2, D + 15, darkOak);
  for (let i = 0; i < 16; i += 1) {
    const ay = FLOOR2 + 4 - Math.floor(i * 0.55);
    g.box(A - 3, ay, D + 1 + i, B + 3, ay + 1, D + 2 + i, tealCopper);
  }
  // Front silk-display crossbar projecting from portico eaves
  g.box(A + 4, FLOOR2 - 8, D + 16, A + 30, FLOOR2 - 6, D + 18, warmCedar);
  g.box(B - 30, FLOOR2 - 8, D + 16, B - 4, FLOOR2 - 6, D + 18, warmCedar);

  // 2nd-Floor Projecting Timber Bay-Window Balcony (z = D..D+10) with Diagonal Knee Braces
  g.box(MID - 28, FLOOR2 + 2, D + 1, MID + 28, FLOOR2 + 5, D + 10, darkOak);
  // Diagonal timber knee braces under cantilevered bay balcony
  for (const bx of [MID - 24, MID - 8, MID + 8, MID + 24]) {
    addKneeBrace(g, bx, FLOOR2 - 8, D + 1, 0, 10, 8, 6, darkOak);
  }
  // Bay balcony carved timber balustrade
  g.box(MID - 28, FLOOR2 + 6, D + 9, MID + 28, FLOOR2 + 16, D + 10, warmCedar);
  g.box(MID - 28, FLOOR2 + 16, D + 8, MID + 28, FLOOR2 + 18, D + 11, darkOak);
  for (let bx = MID - 26; bx <= MID + 26; bx += 6) {
    g.clearBox(bx, FLOOR2 + 7, D + 9, bx + 2, FLOOR2 + 14, D + 10);
  }
  // Bay balcony corner timber posts & pent hood
  for (const bx of [MID - 27, MID + 27]) {
    g.box(bx - 1, FLOOR2 + 6, D + 8, bx + 1, PLATE - 4, D + 10, darkOak);
  }
  for (let i = 0; i < 11; i += 1) {
    const hy = PLATE + 2 - Math.floor(i * 0.5);
    g.box(MID - 30, hy, D + 1 + i, MID + 30, hy + 1, D + 2 + i, tealCopper);
  }

  // 3 Tall 2F Front Atelier Windows (+3 glassPanes -> 5)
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
      mullionFn: warmCedar,
    });
  }
  // Front harbor warm lanterns
  addHarborLantern(g, MID - 16, GRADE + 34, D + 4, brass, lamp);
  addHarborLantern(g, MID + 16, GRADE + 34, D + 4, brass, lamp);
  addHarborLantern(g, MID - 27, FLOOR2 + 32, D + 12, brass, lamp);
  addHarborLantern(g, MID + 27, FLOOR2 + 32, D + 12, brass, lamp);

  // 5. Rear Facade (North, z = C = 32): Stone Buttresses, 6 Windows, Silk Loading Canopy & Drying Rail
  const wfRear = wallFrame(g, 'rear', C);
  for (const bx of [A + 34, B - 34]) {
    steppedPier(wfRear, { center: bx, base: GRADE + 2, spring: FLOOR2, half: 3, stone: quoin, trim: plinth });
  }
  // 3 Ground-Floor Rear Windows (+3 glassPanes -> 8)
  for (const su of [A + 18, MID, B - 18]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: su,
      y0: GRADE + 16,
      halfU: 7,
      height: 24,
      frameFn: quoin,
      mullionFn: darkOak,
    });
  }
  // 3 Second-Floor Rear Windows (+3 glassPanes -> 11)
  for (const su of [A + 18, MID, B - 18]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: su,
      y0: FLOOR2 + 14,
      halfU: 7,
      height: 24,
      frameFn: darkOak,
      mullionFn: warmCedar,
    });
  }
  // Rear cantilevered drying rail & timber brackets
  for (const rx of [A + 12, MID - 12, MID + 12, B - 12]) {
    g.box(rx - 1, PLATE - 10, C - 10, rx + 1, PLATE - 8, C - 1, darkOak);
    addKneeBrace(g, rx, PLATE - 18, C - 1, 0, 8, -8, 5, darkOak);
  }
  g.box(A + 10, PLATE - 9, C - 10, B - 10, PLATE - 7, C - 8, warmCedar);
  // Rear lower stone-timber awning & warm lanterns
  for (let i = 0; i < 8; i += 1) {
    const ay = FLOOR2 + 1 - Math.floor(i * 0.5);
    g.box(MID - 24, ay, C - 1 - i, MID + 24, ay + 1, C - i, tealCopper);
  }
  addHarborLantern(g, MID - 22, GRADE + 36, C - 4, brass, lamp);
  addHarborLantern(g, MID + 22, GRADE + 36, C - 4, brass, lamp);

  // 6. West Wing (Left, x = 8..A): Twin Recessed Stone Dye Basins Terrace & Grounded Silk Drying Frame
  // Solid stone dye terrace grounded 100% to gy = 0
  g.box(8, 0, 46, A, VAT_Y1, 114, plinth);
  g.box(9, VAT_Y1 - 1, 47, A - 1, VAT_Y1, 113, quoin);

  // Carve TWO cleanly recessed empty stone dye basins (NO water voxels, NO fake water!)
  g.clearBox(VAT_X0, VAT_Y0, VAT_N_Z0, VAT_X1, VAT_Y1 + 2, VAT_N_Z1);
  g.clearBox(VAT_X0, VAT_Y0, VAT_S_Z0, VAT_X1, VAT_Y1 + 2, VAT_S_Z1);
  // Raised carved stone coping rims around each dye vat
  g.box(VAT_X0 - 2, VAT_Y1, VAT_N_Z0 - 2, VAT_X1 + 2, VAT_Y1 + 2, VAT_N_Z1 + 2, quoin);
  g.clearBox(VAT_X0, VAT_Y0, VAT_N_Z0, VAT_X1, VAT_Y1 + 3, VAT_N_Z1);
  g.box(VAT_X0 - 2, VAT_Y1, VAT_S_Z0 - 2, VAT_X1 + 2, VAT_Y1 + 2, VAT_S_Z1 + 2, quoin);
  g.clearBox(VAT_X0, VAT_Y0, VAT_S_Z0, VAT_X1, VAT_Y1 + 3, VAT_S_Z1);
  // Small bronze dye-dipping winches on the terrace divider between the two basins
  g.box(16, VAT_Y1 + 1, 78, 20, VAT_Y1 + 8, 82, brass, 'forged_metal');

  // Grounded timber drying rack frame rising above the dye terrace (bases solid to gy = 0)
  for (const rz of [48, 80, 112]) {
    g.box(8, 0, rz - 2, 12, GRADE + 6, rz + 2, plinth);
    g.box(9, GRADE + 6, rz - 1, 11, FLOOR2 + 24, rz + 1, darkOak);
    // Horizontal cross-ties connecting rack posts into main west wall
    g.box(10, FLOOR2 - 4, rz - 1, A, FLOOR2 - 2, rz + 1, darkOak);
    g.box(10, FLOOR2 + 22, rz - 1, A, FLOOR2 + 24, rz + 1, darkOak);
    addKneeBrace(g, A - 1, FLOOR2 + 12, rz, -10, 10, 0, 6, darkOak);
  }
  // Longitudinal silk-hanging timber poles along west rack
  g.box(9, FLOOR2 - 4, 48, 11, FLOOR2 - 2, 112, warmCedar);
  g.box(9, FLOOR2 + 22, 48, 11, FLOOR2 + 24, 112, warmCedar);
  // Upper cantilevered west eaves silk pole
  g.box(16, PLATE - 8, 48, 18, PLATE - 6, 112, warmCedar);
  for (const rz of [50, 80, 110]) {
    g.box(16, PLATE - 8, rz - 1, A, PLATE - 6, rz + 1, darkOak);
  }

  // West Facade Windows: 2 on 1F + 2 on 2F (+4 glassPanes -> 15)
  for (const sz of [C + 26, D - 26]) {
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: sz,
      y0: GRADE + 18,
      halfU: 7,
      height: 22,
      frameFn: quoin,
      mullionFn: darkOak,
    });
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: sz,
      y0: FLOOR2 + 14,
      halfU: 7,
      height: 24,
      frameFn: darkOak,
      mullionFn: warmCedar,
    });
  }
  addHarborLantern(g, A - 4, GRADE + 38, MID_Z, brass, lamp);

  // 7. East Wing (Right, x = B..152): External Silk-Drying Verandah & Upper Gallery Balcony
  // Grounded stone verandah deck (gy = 0..GRADE+1)
  g.box(B, 0, 46, 152, GRADE + 1, 114, plinth);
  g.box(B + 1, GRADE + 1, 47, 151, GRADE + 2, 113, quoin);

  // Grounded verandah columns & upper silk-drying gallery deck
  for (const ez of [48, 70, 90, 112]) {
    g.box(147, 0, ez - 2, 151, GRADE + 6, ez + 2, plinth);
    g.box(148, GRADE + 6, ez - 1, 150, PLATE - 4, ez + 1, darkOak);
    addKneeBrace(g, 149, FLOOR2 - 12, ez, -10, 10, 0, 6, darkOak);
    addKneeBrace(g, 149, PLATE - 14, ez, -10, 10, 0, 6, darkOak);
  }
  // 2F external drying verandah deck & balustrade
  g.box(B + 1, FLOOR2 - 2, 47, 151, FLOOR2 + 1, 113, floorTimber);
  g.box(149, FLOOR2 + 2, 48, 151, FLOOR2 + 13, 112, warmCedar);
  for (let bz = 52; bz <= 108; bz += 6) {
    g.clearBox(149, FLOOR2 + 3, bz, 151, FLOOR2 + 11, bz + 2);
  }
  // Verandah pitched copper-teal shed roof & overhead silk-drying poles
  for (let i = 0; i < 22; i += 1) {
    const ry = PLATE + 2 - Math.floor(i * 0.45);
    g.box(B + 1 + i, ry, 45, B + 2 + i, ry + 1, 115, tealCopper);
  }
  g.box(148, FLOOR2 + 28, 48, 150, FLOOR2 + 30, 112, warmCedar);
  g.box(148, GRADE + 42, 48, 150, GRADE + 44, 112, warmCedar);

  // East Facade Windows: 2 on 1F + 2 on 2F (+4 glassPanes -> 19)
  for (const sz of [C + 26, D - 26]) {
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: sz,
      y0: GRADE + 16,
      halfU: 7,
      height: 24,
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
      mullionFn: warmCedar,
    });
  }
  addHarborLantern(g, 152, GRADE + 34, MID_Z, brass, lamp);
  addHarborLantern(g, 152, FLOOR2 + 26, MID_Z, brass, lamp);

  // 8. Pitched Coastal Terracotta Gable Roof, End Gables & 4 Gable Dormers (gy = PLATE..166)
  // Ridge runs East-West along z = MID_Z = 80; slopes descend toward South (D) and North (C)
  const roofOverX = 4;
  const roofOverZ = 5;
  const maxHalfSpan = Math.floor((D - C) / 2) + roofOverZ; // 53
  const roofRise = 40; // ridge at gy = PLATE + 40 = 162

  for (let i = 0; i <= roofRise; i += 1) {
    const ry = PLATE + i;
    const span = Math.max(0, Math.round(maxHalfSpan * (1 - i / roofRise)));
    const zMin = MID_Z - span;
    const zMax = MID_Z + span;

    // Gable end walls (West x = A..A+WT, East x = B-WT..B) inside roof slope
    if (span >= 3) {
      g.box(A, ry, Math.max(C, zMin + 2), A + WT, ry, Math.min(D, zMax - 2), plaster);
      g.box(B - WT, ry, Math.max(C, zMin + 2), B, ry, Math.min(D, zMax - 2), plaster);
      // Timber gable framing struts
      if (i % 10 === 0) {
        g.box(A - 1, ry, Math.max(C, zMin + 2), A, ry + 1, Math.min(D, zMax - 2), darkOak);
        g.box(B, ry, Math.max(C, zMin + 2), B + 1, ry + 1, Math.min(D, zMax - 2), darkOak);
      }
    }

    // Sloped roof planes (thickness 3 cells)
    g.box(A - roofOverX, ry, zMin, B + roofOverX, ry, zMin + 3, roofTile);
    g.box(A - roofOverX, ry, zMax - 3, B + roofOverX, ry, zMax, roofTile);

    // Timber vergeboards on east & west roof gable edges
    g.box(A - roofOverX, ry, zMin, A - roofOverX + 1, ry + 1, zMin + 2, darkOak);
    g.box(A - roofOverX, ry, zMax - 2, A - roofOverX + 1, ry + 1, zMax, darkOak);
    g.box(B + roofOverX - 1, ry, zMin, B + roofOverX, ry + 1, zMin + 2, darkOak);
    g.box(B + roofOverX - 1, ry, zMax - 2, B + roofOverX, ry + 1, zMax, darkOak);
  }

  // Ornamental bronze-teal ridge crest & twin rooftop finials
  g.box(A - roofOverX, PLATE + roofRise, MID_Z - 2, B + roofOverX, PLATE + roofRise + 3, MID_Z + 2, tealCopper);
  for (const fx of [A + 6, B - 6]) {
    g.box(fx - 1, PLATE + roofRise + 3, MID_Z - 1, fx + 1, PLATE + roofRise + 9, MID_Z + 1, brass, 'forged_metal');
  }

  // 2 West & East Gable Attic Windows (+2 glassPanes -> 21)
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: A,
    inwardSign: 1,
    centerU: MID_Z,
    y0: PLATE + 10,
    halfU: 6,
    height: 14,
    frameFn: darkOak,
    mullionFn: warmCedar,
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
    mullionFn: warmCedar,
  });

  // 4 Roof Gable Dormers (2 South + 2 North, +4 glassPanes -> 25 total!)
  const dormerCenters = [A + 26, B - 26];
  for (const dx of dormerCenters) {
    // South dormer facing +Z
    const zS = D - 10;
    g.box(dx - 9, PLATE + 4, zS - 14, dx + 9, PLATE + 20, zS, plaster);
    g.clearBox(dx - 6, PLATE + 6, zS - 12, dx + 6, PLATE + 18, zS - 2);
    for (let k = 0; k <= 8; k += 1) {
      const hw = 10 - k;
      g.box(dx - hw, PLATE + 20 + k, zS - 16, dx + hw, PLATE + 21 + k, zS + 2, tealCopper);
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
      mullionFn: warmCedar,
    });

    // North dormer facing -Z
    const zN = C + 10;
    g.box(dx - 9, PLATE + 4, zN, dx + 9, PLATE + 20, zN + 14, plaster);
    g.clearBox(dx - 6, PLATE + 6, zN + 2, dx + 6, PLATE + 18, zN + 12);
    for (let k = 0; k <= 8; k += 1) {
      const hw = 10 - k;
      g.box(dx - hw, PLATE + 20 + k, zN - 2, dx + hw, PLATE + 21 + k, zN + 16, tealCopper);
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
      mullionFn: warmCedar,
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
    culture: 'freeport',
    wealthTier: 4,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'tailor_showroom',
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
        kind: 'tailor_atelier',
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
    stoneWall: makeAshlar(0x88837b, 0xb2aba0),
    plinth: makeAshlar(0x52565c, 0x6c727a),
    quoin: makeAshlar(0xb0a99d, 0xd0c9bc),
    plaster: makePlaster(0xe2d8c5),
    darkOak: makeTimber(0x4c3422),
    warmCedar: makeTimber(0x7c5534),
    floorTimber: makeTimber(0x6e4d31),
    roofTile: makeTile(0x9a4636),
    tealCopper: makeTile(0x2d747e),
    brass: makeMetal(0xd4a648),
    indigoSilk: () => 0x224c8c,
    crimsonSilk: () => 0xb02838,
    goldSilk: () => 0xd9a838,
    lamp: () => 0xffdfa0,
  };

  const glassSpecs = [];
  buildSilkDyeTailorHouse(g, pal, glassSpecs);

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

  // 12 Richly Dyed Hanging Silk Drapes (indigo, crimson, imperial gold, sea teal, plum)
  const clothParts = Object.freeze([
    // Front portico left & right display silk drapes (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 17), mapper.toY(FLOOR2 - 20), mapper.toZ(D + 17)]),
      size: Object.freeze([0.85, 2.2]),
      tint: 0x1f4b8f,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 17), mapper.toY(FLOOR2 - 20), mapper.toZ(D + 17)]),
      size: Object.freeze([0.85, 2.2]),
      tint: 0xb02838,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.9,
    }),
    // West dye-terrace timber drying frame (4: 2 upper + 2 lower indigo & crimson silk bolts)
    Object.freeze({
      position: Object.freeze([mapper.toX(10), mapper.toY(FLOOR2 + 8), mapper.toZ(62)]),
      size: Object.freeze([0.95, 2.4]),
      tint: 0x245aa6,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(10), mapper.toY(FLOOR2 + 8), mapper.toZ(96)]),
      size: Object.freeze([0.95, 2.4]),
      tint: 0xc23242,
      pin: 'top',
      amplitude: 0.14,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(17), mapper.toY(PLATE - 22), mapper.toZ(66)]),
      size: Object.freeze([0.85, 2.2]),
      tint: 0xd8a638,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(17), mapper.toY(PLATE - 22), mapper.toZ(94)]),
      size: Object.freeze([0.85, 2.2]),
      tint: 0x287c7c,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.1,
    }),
    // East external silk-drying verandah (4: upper & lower multi-color silk drapes)
    Object.freeze({
      position: Object.freeze([mapper.toX(149), mapper.toY(FLOOR2 + 16), mapper.toZ(60)]),
      size: Object.freeze([0.9, 2.2]),
      tint: 0xb82c3c,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(149), mapper.toY(FLOOR2 + 16), mapper.toZ(80)]),
      size: Object.freeze([0.9, 2.2]),
      tint: 0xdca83c,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.2,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(149), mapper.toY(FLOOR2 + 16), mapper.toZ(100)]),
      size: Object.freeze([0.9, 2.2]),
      tint: 0x1e4e92,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.9,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(149), mapper.toY(GRADE + 28), mapper.toZ(80)]),
      size: Object.freeze([0.85, 2.0]),
      tint: 0x6f2d6e,
      pin: 'top',
      amplitude: 0.11,
      phase: 2.5,
    }),
    // Rear cantilevered drying rail (2 silk drapes)
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 22), mapper.toY(PLATE - 24), mapper.toZ(C - 9)]),
      size: Object.freeze([0.9, 2.3]),
      tint: 0x1f4b8f,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 22), mapper.toY(PLATE - 24), mapper.toZ(C - 9)]),
      size: Object.freeze([0.9, 2.3]),
      tint: 0xd8a638,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.7,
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
    waterBasin,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.75},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.85},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.75},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.9712,"y":0,"z":0.15},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9712,"y":0,"z":-0.6},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9712,"y":0,"z":0.15},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":0.9713,"y":0,"z":1.11},"yaw":3.1416},"contactLocal":{"position":{"x":0.9713,"y":0,"z":0.36},"yaw":3.1416},"exitLocal":{"position":{"x":0.9713,"y":0,"z":1.11},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.9713,"y":0,"z":-0.02},"yaw":3.1416},"contactLocal":{"position":{"x":0.9713,"y":0,"z":-0.72},"yaw":3.1416},"exitLocal":{"position":{"x":0.9713,"y":0,"z":-0.02},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":3.65},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":2.8},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":3.65},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.85]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.9712,0,-0.6],"domain":"alchemy"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[0.9713,0,0.36]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.9713,0,-0.72],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,2.8]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.05,11.55,8.8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.9684,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.6872,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.9684,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_lab_hall","floorId":0,"kind":"hall","x":-1.6872,"z":0,"hx":1.8278,"hz":3.04,"floorY":0,"ceiling":3.35},{"roomId":"f0_reagent_vault","floorId":0,"kind":"storage","x":1.8678,"z":0,"hx":1.6472,"hz":3.04,"floorY":0,"ceiling":3.35},{"roomId":"f1_observatory_loft","floorId":1,"kind":"storage","x":-1.6872,"z":0,"hx":1.8278,"hz":3.04,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_study_chamber","floorId":1,"kind":"bedroom","x":1.8678,"z":0,"hx":1.6472,"hz":3.04,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_lab_hall","to":"f0_reagent_vault","points":[[-0.7733,0,0],[1.0442,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_observatory_loft","to":"f1_study_chamber","points":[[-0.7733,3.5,0],[1.0442,3.5,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_lab_hall","to":"f1_observatory_loft"}],"targets":[{"id":"target_f0_lab_hall","kind":"room","at":[-1.6872,0,0]},{"id":"target_f0_reagent_vault","kind":"room","at":[1.8678,0,0]},{"id":"target_f1_observatory_loft","kind":"room","at":[-1.6872,3.5,0]},{"id":"target_f1_study_chamber","kind":"room","at":[1.8678,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_lab_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_lab_hall","floorId":0,"kind":"hall","x":-1.9684,"z":0,"hx":1.5466,"hz":3.04,"floorY":0,"ceiling":3.35},{"roomId":"f0_reagent_vault","floorId":0,"kind":"storage","x":1.5866,"z":0,"hx":1.9284,"hz":3.04,"floorY":0,"ceiling":3.35},{"roomId":"f1_observatory_loft","floorId":1,"kind":"storage","x":-1.9684,"z":0,"hx":1.5466,"hz":3.04,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_study_chamber","floorId":1,"kind":"bedroom","x":1.5866,"z":0,"hx":1.9284,"hz":3.04,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_lab_hall","to":"f0_reagent_vault","points":[[-1.1951,0,0],[0.6224,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_observatory_loft","to":"f1_study_chamber","points":[[-1.1951,3.5,0],[0.6224,3.5,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_lab_hall","to":"f1_observatory_loft"}],"targets":[{"id":"target_f0_lab_hall","kind":"room","at":[-1.9684,0,0]},{"id":"target_f0_reagent_vault","kind":"room","at":[1.5866,0,0]},{"id":"target_f1_observatory_loft","kind":"room","at":[-1.9684,3.5,0]},{"id":"target_f1_study_chamber","kind":"room","at":[1.5866,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_lab_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c9_fpt_silk_dye_tailor_house_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c9_fpt_silk_dye_tailor_house_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
