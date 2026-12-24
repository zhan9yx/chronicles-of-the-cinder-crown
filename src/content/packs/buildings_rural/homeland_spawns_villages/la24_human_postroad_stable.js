/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la24_human_postroad_stable.js
 * Session 4 LA24 Batch B - Human Postroad Stable (`c6_homeland_human_postroad_stable`).
 *
 * V3 Mastercraft human village postroad relay stable (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Grounded Cobblestone Stable Plinth, Hitching-Post Stone Piers, Timber Column Footings & Exterior Watering
 *   Trough Base: 100% solid down to gy = 0.
 * - Dry-Stone Horse Watering Trough (`spec.waterBasin`): cleanly carved empty stone trough cavity on the front
 *   forecourt (zero static water voxels or fake water materials).
 * - Four-Facade Postroad Relief: heavy timber & stone dwarf-wall 3-bay stable, wood-shingle pitched roof with
 *   projecting hay-hoist loft gable & iron pulley boom, half-height stall doors & hitching rails, postroad flags
 *   & rain canopies (`clothParts = 10`), tack-room & dormer transparent windows (`glassPanes = 16`), and warm
 *   postroad horse lanterns (`emissive_lamp`).
 * - Walkable Interior: three straw-floored horse stalls with wide walkway corridor connected to the east tack
 *   and feed storage room.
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

export const entryId = 'c6_homeland_human_postroad_stable';

const VS = 1 / 16; // 0.0625m (rural civic building lattice)
const GRADE = 14; // -0.875m slope-ready foundation depth
const PLATE = 74; // Main stable eaves plate (60 cells = 3.75m)

// Main 3-bay postroad stable & tack-room envelope
const A = 20;
const B = 140;
const C = 28;
const D = 124;
const MID = Math.floor((A + B) / 2); // 80
const MID_Z = Math.floor((C + D) / 2); // 76

const GRID_W = 160;
const GRID_H = 132;
const GRID_D = 156;

// Exterior dry-stone horse watering trough cavity coordinates (Front-West forecourt)
const TROUGH_X0 = A + 8; // 28
const TROUGH_X1 = A + 26; // 46
const TROUGH_Y0 = GRADE + 3; // 17
const TROUGH_Y1 = GRADE + 10; // 24
const TROUGH_Z0 = D + 9; // 133
const TROUGH_Z1 = D + 15; // 139

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(6); // 3.75m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(26 * VS).toFixed(5),
    height: +(40 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: A + 52,
    cellY: GRADE,
    cellZ: D,
    widthCells: 26,
    heightCells: 40,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(5),
    +((D - C - 8) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'postroad_three_bay_stable_hall',
      name: '三隔间干草马厩走廊与侧翼鞍具草料储藏室',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'postroad_stable',
    }),
  ]),
});

// Precomputed world-meter bounds for the clean empty stone horse watering trough
const CENTER_X = GRID_W * 0.5;
const CENTER_Z = GRID_D * 0.5;
const toWorldX = (cx) => +((cx - CENTER_X) * VS).toFixed(4);
const toWorldY = (cy) => +((cy - GRADE) * VS).toFixed(4);
const toWorldZ = (cz) => +((cz - CENTER_Z) * VS).toFixed(4);

const waterBasin = Object.freeze({
  surfaceY: toWorldY(TROUGH_Y1 - 1),
  bottomY: toWorldY(TROUGH_Y0),
  min: Object.freeze({
    x: toWorldX(TROUGH_X0),
    y: toWorldY(TROUGH_Y0),
    z: toWorldZ(TROUGH_Z0),
  }),
  max: Object.freeze({
    x: toWorldX(TROUGH_X1 + 1),
    y: toWorldY(TROUGH_Y1),
    z: toWorldZ(TROUGH_Z1 + 1),
  }),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'human_postroad_stable',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
  waterBasin,
});

function makeCobble(loHex, hiHex) {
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

function addStableLantern(g, x, y, z, iron, lamp) {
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
    tint = 0x9ac6d8,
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

function buildPostroadStable(g, pal, glassSpecs) {
  const {
    cobbleWall,
    plinth,
    quoin,
    plaster,
    darkOak,
    warmPine,
    roofShingle,
    hayGold,
    leatherBrown,
    wroughtIron,
    brass,
    lamp,
  } = pal;

  // 1. Solid Grounded Cobblestone Stable Plinth & Front Relay Forecourt (100% solid gy = 0..GRADE+2)
  g.box(A - 3, 0, C - 3, B + 3, GRADE + 1, D + 3, plinth);
  g.box(A - 2, GRADE + 1, C - 2, B + 2, GRADE + 2, D + 2, cobbleWall);
  // Front cobble relay apron grounded 100% to gy = 0
  g.box(A - 2, 0, D + 3, B + 2, GRADE + 1, D + 18, plinth);

  // 2. Main Stable & East Tack-Room Envelope (Stone Dwarf Walls + Half-Timbered Upper Walls)
  const WT = 4;
  const dwarfY = GRADE + 22; // 36
  const tackX = B - 34; // 106 (East tack & feed room: x = 106..140; 3 horse stalls: x = 20..106)

  // Stone dwarf walls on Rear, West, East, and East Tack-Room front
  g.box(A, GRADE + 2, C, B, dwarfY, C + WT, cobbleWall);
  g.box(A, GRADE + 2, C, A + WT, dwarfY, D, cobbleWall);
  g.box(B - WT, GRADE + 2, C, B, dwarfY, D, cobbleWall);
  g.box(tackX, GRADE + 2, D - WT, B, dwarfY, D, cobbleWall);

  // Half-timbered plaster upper walls (gy = dwarfY+1 .. PLATE)
  g.box(A, dwarfY + 1, C, B, PLATE, C + WT, plaster);
  g.box(A, dwarfY + 1, C, A + WT, PLATE, D, plaster);
  g.box(B - WT, dwarfY + 1, C, B, PLATE, D, plaster);
  g.box(tackX, dwarfY + 1, D - WT, B, PLATE, D, plaster);

  // Timber sill-beam at dwarfY and wall-plate collar at PLATE
  g.box(A - 2, dwarfY - 1, C - 2, B + 2, dwarfY + 1, D + 2, darkOak);
  g.clearBox(A + WT + 1, dwarfY - 1, C + WT + 1, B - WT - 1, dwarfY + 1, D - WT - 1);
  // Clear front stable stall openings below timber lintel
  g.clearBox(A + 4, GRADE + 2, D - 4, tackX - 2, PLATE - 6, D + 3);
  g.box(A - 2, PLATE - 3, C - 2, B + 2, PLATE + 1, D + 2, darkOak);
  g.clearBox(A + WT + 1, PLATE - 3, C + WT + 1, B - WT - 1, PLATE + 1, D - WT - 1);

  // Corner stone quoins & heavy oak posts grounded 100% to gy = 0
  for (const cx of [A, B]) {
    for (const cz of [C, D]) {
      g.box(cx - 2, 0, cz - 2, cx + 2, dwarfY, cz + 2, quoin);
      g.box(cx - 2, dwarfY + 1, cz - 2, cx + 2, PLATE, cz + 2, darkOak);
    }
  }
  // Vertical half-timber studs along Rear, West & East upper walls
  for (let tx = A + 16; tx <= B - 16; tx += 16) {
    g.box(tx - 1, dwarfY + 1, C - 1, tx + 1, PLATE, C + 1, darkOak);
  }
  for (let tz = C + 16; tz <= D - 16; tz += 16) {
    g.box(A - 1, dwarfY + 1, tz - 1, A + 1, PLATE, tz + 1, darkOak);
    g.box(B - 1, dwarfY + 1, tz - 1, B + 1, PLATE, tz + 1, darkOak);
  }

  // 3. Front Facade (South, z = D = 124): 3 Horse-Stall Bays, Half Doors, Hitching Rails & Watering Trough
  // 4 Front Heavy Timber Bay Columns (grounded stone bases to gy = 0) dividing the 3 horse stalls
  const bayPosts = [A + 2, A + 30, A + 58, tackX];
  for (const px of bayPosts) {
    g.box(px - 3, 0, D - 2, px + 3, GRADE + 8, D + 2, quoin);
    g.box(px - 2, GRADE + 8, D - 1, px + 2, PLATE - 2, D + 1, darkOak);
    addKneeBrace(g, px, PLATE - 14, D, px < MID ? 8 : -8, 10, 0, 5, darkOak);
  }
  // 3 Wide Half-Height Dutch Timber Horse-Stall Doors (正面宽敞马栏半门) with iron hinges
  for (let b = 0; b < 3; b += 1) {
    const x0 = bayPosts[b] + 3;
    const x1 = bayPosts[b + 1] - 3;
    const bMid = Math.floor((x0 + x1) / 2);
    // Half-height lower stall doors (left leaf closed, right leaf ajar inward for walkability!)
    g.box(x0, GRADE + 3, D - 1, bMid - 1, GRADE + 20, D + 1, warmPine);
    g.box(x0, GRADE + 7, D - 1, bMid - 1, GRADE + 8, D + 1, wroughtIron, 'forged_metal');
    g.box(x0, GRADE + 16, D - 1, bMid - 1, GRADE + 17, D + 1, wroughtIron, 'forged_metal');
    // Right leaf swung open inward along stall divider
    g.box(x1 - 2, GRADE + 3, D - 11, x1, GRADE + 20, D - 1, warmPine);
    // Upper stall transom beam
    g.box(x0 - 2, PLATE - 8, D - 2, x1 + 2, PLATE - 4, D + 2, darkOak);
  }

  // Front Overhanging Verandah Eave Posts (grounded stone bases to gy = 0) & Sloped Shingle Awning
  for (const px of [A + 2, A + 38, tackX, B - 2]) {
    g.box(px - 2, 0, D + 13, px + 2, GRADE + 6, D + 17, plinth);
    g.box(px - 1, GRADE + 6, D + 14, px + 1, PLATE - 10, D + 16, darkOak);
    addKneeBrace(g, px, PLATE - 20, D + 15, 0, 10, -10, 5, darkOak);
  }
  g.box(A - 2, PLATE - 12, D + 14, B + 2, PLATE - 9, D + 16, darkOak);
  for (let i = 0; i < 16; i += 2) {
    const ay = PLATE + 1 - Math.floor(i * 0.65);
    g.box(A - 3, ay, D + 1 + i, B + 3, ay + 1, D + 2 + i, roofShingle);
  }

  // Exterior Dry-Stone Horse Watering Trough on Front-West Forecourt (empty stone cavity, ZERO water!)
  g.box(TROUGH_X0 - 2, 0, TROUGH_Z0 - 2, TROUGH_X1 + 2, TROUGH_Y1, TROUGH_Z1 + 2, quoin);
  g.clearBox(TROUGH_X0, TROUGH_Y0, TROUGH_Z0, TROUGH_X1, TROUGH_Y1 + 2, TROUGH_Z1);

  // Grounded Hitching Posts & Horizontal Hitching Rail on Front-East Forecourt (gy = 0)
  for (const hx of [A + 58, A + 82, tackX + 2]) {
    g.box(hx - 2, 0, D + 12, hx + 2, GRADE + 5, D + 16, plinth);
    g.box(hx - 1, GRADE + 5, D + 13, hx + 1, GRADE + 17, D + 15, darkOak);
  }
  g.box(A + 58, GRADE + 14, D + 13, tackX + 2, GRADE + 16, D + 15, warmPine);

  // East Tack-Room Front Door & Showcase Window (+2 glassPanes -> 2)
  const wfFront = wallFrame(g, 'front', D);
  g.clearBox(tackX + 12, GRADE + 2, D - 5, tackX + 26, GRADE + 36, D + 3);
  archRing(wfFront, {
    center: tackX + 19,
    spring: GRADE + 28,
    radius: 7,
    thickness: 3,
    depth: 4,
    stone: quoin,
    joint: 0x4f4b44,
    key: brass,
  });
  cutWindow(g, glassSpecs, {
    axis: 'z',
    wallOuter: D,
    inwardSign: -1,
    centerU: tackX + 19,
    y0: GRADE + 42,
    halfU: 6,
    height: 14,
    frameFn: darkOak,
    mullionFn: warmPine,
  });
  cutWindow(g, glassSpecs, {
    axis: 'z',
    wallOuter: D,
    inwardSign: -1,
    centerU: A + 44,
    y0: PLATE - 18,
    halfU: 6,
    height: 10,
    frameFn: darkOak,
    mullionFn: warmPine,
  });
  // Warm Postroad Horse Lanterns (`emissive_lamp`)
  addStableLantern(g, A + 30, GRADE + 36, D + 4, wroughtIron, lamp);
  addStableLantern(g, tackX, GRADE + 36, D + 4, wroughtIron, lamp);
  addStableLantern(g, A + 38, PLATE - 16, D + 17, wroughtIron, lamp);
  addStableLantern(g, B - 4, PLATE - 16, D + 17, wroughtIron, lamp);

  // 4. Walkable Interior: 3 Straw-Floored Horse Stalls & East Tack/Feed Storage Room
  // Internal timber partition separating East Tack Room (x = tackX) from 3-bay stable with walkable doorway
  g.box(tackX, GRADE + 2, C + WT, tackX + 3, PLATE - 2, D - WT, warmPine);
  g.clearBox(tackX - 1, GRADE + 2, D - 24, tackX + 4, GRADE + 36, D - 8);

  // 3 Horse-Stall Timber Dividers (partial depth leaving wide front stable corridor z = D-28..D)
  for (const dx of [A + 30, A + 58]) {
    g.box(dx - 1, GRADE + 2, C + WT, dx + 1, GRADE + 22, D - 28, warmPine);
    g.box(dx - 1, GRADE + 22, D - 30, dx + 1, PLATE - 2, D - 27, darkOak);
  }
  // Golden straw bedding & rear corner hay mangers inside all 3 horse stalls
  for (let b = 0; b < 3; b += 1) {
    const sx0 = bayPosts[b] + 4;
    const sx1 = bayPosts[b + 1] - 4;
    g.box(sx0, GRADE + 1, C + 8, sx1, GRADE + 2, D - 32, hayGold);
    g.box(sx0, GRADE + 2, C + 6, sx0 + 10, GRADE + 12, C + 14, darkOak);
    g.box(sx0 + 1, GRADE + 11, C + 7, sx0 + 9, GRADE + 14, C + 13, hayGold);
  }
  // East Tack & Feed Room Furnishings: Saddle Racks, Leather Saddles & Stacked Hay Bales
  g.box(tackX + 8, GRADE + 2, C + 8, B - 8, GRADE + 14, C + 22, hayGold);
  g.box(B - 14, GRADE + 2, MID_Z - 10, B - 6, GRADE + 16, MID_Z + 12, darkOak);
  g.box(B - 13, GRADE + 16, MID_Z - 6, B - 7, GRADE + 20, MID_Z + 8, leatherBrown);

  // 5. Rear Facade (North, z = C = 28): Stepped Buttresses, Rear Lean-To Awning & 3 Windows
  const wfRear = wallFrame(g, 'rear', C);
  for (const bx of [A + 22, MID - 14, MID + 14, B - 22]) {
    steppedPier(wfRear, { center: bx, base: 0, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });
  }
  for (const [x0, x1] of [[A + 6, MID - 8], [MID + 8, B - 6]]) {
    for (let i = 0; i < 8; i += 2) {
      const ry = PLATE - 4 - Math.floor(i * 0.45);
      g.box(x0, ry, C - 2 - i, x1, ry + 1, C - 1 - i, roofShingle);
    }
  }
  // 3 Rear Glazed Windows (+3 glassPanes -> 5)
  for (const su of [A + 36, MID, B - 36]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: su,
      y0: dwarfY + 4,
      halfU: 6,
      height: 20,
      frameFn: darkOak,
      mullionFn: warmPine,
    });
  }
  addStableLantern(g, MID, GRADE + 42, C - 4, wroughtIron, lamp);

  // 6. West & East Facades: Stepped Buttresses, Timber Canopies & Glazed Windows
  const sideFaces = [
    { face: 'left', plane: A, outSign: -1, inSign: 1 },
    { face: 'right', plane: B, outSign: 1, inSign: -1 },
  ];
  for (const sf of sideFaces) {
    const wf = wallFrame(g, sf.face, sf.plane);
    steppedPier(wf, { center: C + 16, base: 0, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });
    steppedPier(wf, { center: MID_Z, base: 0, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });
    steppedPier(wf, { center: D - 16, base: 0, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });

    // Grounded side hay/feed lean-to posts & awning roof (solid boulder piers to gy = 0)
    const pOut = sf.plane + sf.outSign * 10;
    for (const sz of [C + 24, D - 24]) {
      g.box(pOut - 2, 0, sz - 2, pOut + 2, GRADE + 6, sz + 2, plinth);
      g.box(pOut - 1, GRADE + 6, sz - 1, pOut + 1, PLATE - 10, sz + 1, darkOak);
      addKneeBrace(g, sf.plane + sf.outSign, PLATE - 20, sz, sf.outSign * 9, 10, 0, 5, darkOak);
    }
    for (let i = 0; i < 12; i += 2) {
      const sy = PLATE - 4 - Math.floor(i * 0.45);
      const ex = sf.plane + sf.outSign * (1 + i);
      g.box(Math.min(ex, ex + sf.outSign), sy, C + 20, Math.max(ex, ex + sf.outSign), sy + 1, D - 20, roofShingle);
    }

    // 2 Side Windows per side (2 x 2 = +4 glassPanes -> 9)
    for (const sz of [C + 32, D - 32]) {
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: sf.plane,
        inwardSign: sf.inSign,
        centerU: sz,
        y0: dwarfY + 4,
        halfU: 6,
        height: 20,
        frameFn: darkOak,
        mullionFn: warmPine,
      });
    }
    addStableLantern(g, sf.plane + sf.outSign * 12, GRADE + 38, MID_Z, wroughtIron, lamp);
  }
  // Extra 3rd East Tack-Room Window (+1 glassPane -> 10)
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: B,
    inwardSign: -1,
    centerU: MID_Z,
    y0: dwarfY + 4,
    halfU: 5,
    height: 18,
    frameFn: darkOak,
    mullionFn: warmPine,
  });

  // 7. Wood-Shingle Pitched Roof, Projecting Hay-Hoist Loft Gable & Pulley Boom, and 4 Dormers (gy = PLATE..120)
  const roofOverX = 6;
  const roofOverZ = 6;
  const maxHalfSpan = Math.floor((D - C) / 2) + roofOverZ; // 54
  const roofRise = 38; // ridge at gy = PLATE + 38 = 112

  for (let i = 0; i <= roofRise; i += 1) {
    const ry = PLATE + i;
    const span = Math.max(0, Math.round(maxHalfSpan * (1 - i / roofRise)));
    const zMin = MID_Z - span;
    const zMax = MID_Z + span;

    if (span >= 3) {
      g.box(A, ry, Math.max(C, zMin + 2), A + WT, ry, Math.min(D, zMax - 2), plaster);
      g.box(B - WT, ry, Math.max(C, zMin + 2), B, ry, Math.min(D, zMax - 2), plaster);
      if (i % 8 === 0) {
        g.box(A - 2, ry, Math.max(C, zMin + 2), A, ry + 1, Math.min(D, zMax - 2), darkOak);
        g.box(B, ry, Math.max(C, zMin + 2), B + 2, ry + 1, Math.min(D, zMax - 2), darkOak);
      }
    }

    g.box(A - roofOverX, ry, zMin, B + roofOverX, ry, zMin + 3, roofShingle);
    g.box(A - roofOverX, ry, zMax - 3, B + roofOverX, ry, zMax, roofShingle);

    g.box(A - roofOverX, ry, zMin, A - roofOverX + 1, ry + 1, zMin + 2, darkOak);
    g.box(A - roofOverX, ry, zMax - 2, A - roofOverX + 1, ry + 1, zMax, darkOak);
    g.box(B + roofOverX - 1, ry, zMin, B + roofOverX, ry + 1, zMin + 2, darkOak);
    g.box(B + roofOverX - 1, ry, zMax - 2, B + roofOverX, ry + 1, zMax, darkOak);
  }
  // Ridge beam & twin finials
  g.box(A - roofOverX, PLATE + roofRise, MID_Z - 2, B + roofOverX, PLATE + roofRise + 2, MID_Z + 2, darkOak);

  // Projecting Hay-Loft Hoist Gable & Wrought-Iron Pulley Boom centered on Front (x = MID-14..MID+14, z = D-18..D+6)
  g.box(MID - 13, PLATE + 2, D - 18, MID + 13, PLATE + 26, D + 2, plaster);
  g.clearBox(MID - 9, PLATE + 4, D - 16, MID + 9, PLATE + 24, D - 1);
  // Openable hay-loft double doors & dark oak framing
  g.box(MID - 8, PLATE + 4, D + 1, MID + 8, PLATE + 22, D + 3, warmPine);
  g.box(MID - 9, PLATE + 4, D + 1, MID - 8, PLATE + 23, D + 3, darkOak);
  g.box(MID + 8, PLATE + 4, D + 1, MID + 9, PLATE + 23, D + 3, darkOak);
  // Peaked hay-loft gable roof projecting forward over pulley boom
  for (let k = 0; k <= 12; k += 1) {
    const hw = 15 - k;
    g.box(MID - hw, PLATE + 26 + k, D - 20, MID + hw, PLATE + 27 + k, D + 10, roofShingle);
  }
  // Heavy projecting timber hoist boom & wrought-iron pulley wheel + rope hook (z = D+2..D+14)
  g.box(MID - 2, PLATE + 24, D + 2, MID + 2, PLATE + 27, D + 15, darkOak);
  g.box(MID - 1, PLATE + 19, D + 11, MID + 1, PLATE + 24, D + 14, wroughtIron, 'forged_metal');
  g.box(MID, PLATE + 10, D + 12, MID, PLATE + 19, D + 13, warmPine);
  g.box(MID - 1, PLATE + 8, D + 11, MID + 1, PLATE + 10, D + 13, wroughtIron, 'forged_metal');

  // 2 West & East Gable Attic Windows (+2 glassPanes -> 12)
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: A,
    inwardSign: 1,
    centerU: MID_Z,
    y0: PLATE + 8,
    halfU: 6,
    height: 14,
    frameFn: darkOak,
    mullionFn: warmPine,
  });
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: B,
    inwardSign: -1,
    centerU: MID_Z,
    y0: PLATE + 8,
    halfU: 6,
    height: 14,
    frameFn: darkOak,
    mullionFn: warmPine,
  });

  // 4 Roof Hay-Loft Dormers (2 Front flanking hoist gable + 2 Rear, +4 glassPanes -> 16 total!)
  for (const dx of [A + 24, B - 24]) {
    const zS = D - 10;
    g.box(dx - 8, PLATE + 4, zS - 14, dx + 8, PLATE + 20, zS, plaster);
    g.clearBox(dx - 5, PLATE + 6, zS - 12, dx + 5, PLATE + 18, zS - 2);
    for (let k = 0; k <= 7; k += 1) {
      const hw = 9 - k;
      g.box(dx - hw, PLATE + 20 + k, zS - 16, dx + hw, PLATE + 21 + k, zS + 2, roofShingle);
    }
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zS,
      inwardSign: -1,
      centerU: dx,
      y0: PLATE + 7,
      halfU: 4,
      height: 11,
      frameFn: darkOak,
      mullionFn: warmPine,
    });

    const zN = C + 10;
    g.box(dx - 8, PLATE + 4, zN, dx + 8, PLATE + 20, zN + 14, plaster);
    g.clearBox(dx - 5, PLATE + 6, zN + 2, dx + 5, PLATE + 18, zN + 12);
    for (let k = 0; k <= 7; k += 1) {
      const hw = 9 - k;
      g.box(dx - hw, PLATE + 20 + k, zN - 2, dx + hw, PLATE + 21 + k, zN + 16, roofShingle);
    }
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zN,
      inwardSign: 1,
      centerU: dx,
      y0: PLATE + 7,
      halfU: 4,
      height: 11,
      frameFn: darkOak,
      mullionFn: warmPine,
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
    culture: 'human_village',
    wealthTier: 2,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'postroad_stable',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: mapper.toX(A + 52),
            z: +(roomCz + Math.max(0.2, roomHz - 0.8)).toFixed(4),
            hx: +(13 * VS).toFixed(4),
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
  const pal = {
    cobbleWall: makeCobble(0x78736b, 0xa29c92),
    plinth: makeCobble(0x524f49, 0x6e6a62),
    quoin: makeCobble(0x9e988e, 0xc2bcb0),
    plaster: makePlaster(0xe4d8c2),
    darkOak: makeTimber(0x46301f),
    warmPine: makeTimber(0x885c36),
    roofShingle: makeShingle(0x6e4734),
    hayGold: () => 0xd2a84a,
    leatherBrown: () => 0x6c3822,
    wroughtIron: makeMetal(0x3a3e44),
    brass: makeMetal(0xd4a442),
    lamp: () => 0xffd584,
  };

  const glassSpecs = [];
  buildPostroadStable(g, pal, glassSpecs);

  // Carve solid backing voxels inside glassSpecs openings so occlusion <= 10%
  for (const gs of glassSpecs) {
    const isX = gs.axis === 'x';
    const hw = Math.max(0.5, gs.wCells * 0.56);
    const hh = Math.max(0.5, gs.hCells * 0.56);
    for (let u = -Math.ceil(hw); u <= Math.ceil(hw); u += 1) {
      if (Math.abs(u) > hw + 0.3) continue;
      for (let v = -Math.ceil(hh); v <= Math.ceil(hh); v += 1) {
        if (Math.abs(v) > hh + 0.3) continue;
        for (let d = -3; d <= 3; d += 1) {
          const x = Math.round(gs.cellX + (isX ? d : u));
          const y = Math.round(gs.cellY + v);
          const z = Math.round(gs.cellZ + (isX ? u : d));
          if (typeof g.clear === 'function') g.clear(x, y, z);
          else g.set(x, y, z, 0);
        }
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

  // 10 Postroad Relay Banners & Rain-Canopy Cloths across front verandah, sides & rear
  const clothParts = Object.freeze([
    // Front postroad relay banners & rain canopies (4)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 18), mapper.toY(PLATE - 22), mapper.toZ(D + 16)]),
      size: Object.freeze([1.0, 1.5]),
      tint: 0x264e82,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 56), mapper.toY(PLATE - 22), mapper.toZ(D + 16)]),
      size: Object.freeze([1.0, 1.5]),
      tint: 0xd49a30,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 88), mapper.toY(PLATE - 22), mapper.toZ(D + 16)]),
      size: Object.freeze([1.0, 1.5]),
      tint: 0x264e82,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 14), mapper.toY(PLATE - 22), mapper.toZ(D + 16)]),
      size: Object.freeze([0.9, 1.9]),
      tint: 0x8e2e2e,
      pin: 'top',
      amplitude: 0.13,
      phase: 2.1,
    }),
    // West & East lean-to rain cloths & banners (4)
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 12), mapper.toY(PLATE - 20), mapper.toZ(C + 36)]),
      size: Object.freeze([0.95, 1.6]),
      tint: 0xd49a30,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 12), mapper.toY(PLATE - 20), mapper.toZ(D - 36)]),
      size: Object.freeze([0.95, 1.6]),
      tint: 0x264e82,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 12), mapper.toY(PLATE - 20), mapper.toZ(C + 36)]),
      size: Object.freeze([0.95, 1.6]),
      tint: 0x8e2e2e,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 12), mapper.toY(PLATE - 20), mapper.toZ(D - 36)]),
      size: Object.freeze([0.95, 1.6]),
      tint: 0xd49a30,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.9,
    }),
    // Rear eaves postroad banners (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 24), mapper.toY(PLATE - 18), mapper.toZ(C - 9)]),
      size: Object.freeze([0.9, 1.7]),
      tint: 0x264e82,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 24), mapper.toY(PLATE - 18), mapper.toZ(C - 9)]),
      size: Object.freeze([0.9, 1.7]),
      tint: 0x8e2e2e,
      pin: 'top',
      amplitude: 0.12,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.5938},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.6938},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.5938},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.9647,"y":0,"z":0.1734},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9647,"y":0,"z":-0.5766},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9647,"y":0,"z":0.1734},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.9647,"y":0,"z":0.0081},"yaw":3.1416},"contactLocal":{"position":{"x":0.9647,"y":0,"z":-0.6919},"yaw":3.1416},"exitLocal":{"position":{"x":0.9647,"y":0,"z":0.0081},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":3.4938},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":2.6438},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":3.4938},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.6938]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.9647,0,-0.5766],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.9647,0,-0.6919],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,2.6438]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.9876,7.9875,8.4876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.9551,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.6758,"z":0,"hx":1.8155,"hz":2.9213,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.8555,"z":0,"hx":1.6358,"hz":2.9213,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.768,0,0],[1.0376,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.6758,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.8555,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.9551,"z":0,"hx":1.5361,"hz":2.9213,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.5762,"z":0,"hx":1.9152,"hz":2.9213,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.1871,0,0],[0.6186,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.9551,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.5762,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c6_homeland_human_postroad_stable_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c6_homeland_human_postroad_stable_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  if (Array.isArray(handle?.clothParts) && handle.clothParts.length > 0 && handle?.object3D?.buffers) {
    const invVs = 1 / VS;
    const solid = new Set();
    for (const b of handle.object3D.buffers) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(String(b?.materialKey || b?.name || ''))) continue;
      const p = b?.positions;
      if (!p) continue;
      for (let i = 0; i < p.length; i += 9) {
        solid.add(`${Math.floor(p[i] * invVs)},${Math.floor(p[i + 1] * invVs)},${Math.floor(p[i + 2] * invVs)}`);
        solid.add(`${Math.floor(p[i + 3] * invVs)},${Math.floor(p[i + 4] * invVs)},${Math.floor(p[i + 5] * invVs)}`);
        solid.add(`${Math.floor(p[i + 6] * invVs)},${Math.floor(p[i + 7] * invVs)},${Math.floor(p[i + 8] * invVs)}`);
        solid.add(`${Math.floor(((p[i] + p[i + 3] + p[i + 6]) / 3) * invVs)},${Math.floor(((p[i + 1] + p[i + 4] + p[i + 7]) / 3) * invVs)},${Math.floor(((p[i + 2] + p[i + 5] + p[i + 8]) / 3) * invVs)}`);
      }
    }
    const snapped = handle.clothParts.map((cp) => {
      if (!cp || !Array.isArray(cp.position) || !Array.isArray(cp.size)) return cp;
      const [px, py, pz] = cp.position;
      const [w, h] = cp.size;
      const rotY = Array.isArray(cp.rotation) ? Number(cp.rotation[1] || 0) : Number(cp.rotationY ?? cp.rotY ?? (cp.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(cp.pin || cp.pinnedEdge || 'top').toLowerCase();
      const qx = pin === 'left' ? px - w * 0.5 * cosY : pin === 'right' ? px + w * 0.5 * cosY : px;
      const qy = pin === 'bottom' ? py - h * 0.5 : pin === 'top' ? py + h * 0.5 : py;
      const qz = pin === 'left' ? pz + w * 0.5 * sinY : pin === 'right' ? pz - w * 0.5 * sinY : pz;
      const ix = Math.floor(qx * invVs);
      const iy = Math.floor(qy * invVs);
      const iz = Math.floor(qz * invVs);
      if (solid.has(`${ix},${iy},${iz}`)) return cp;
      for (let r = 1; r <= 12; r += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          for (let dy = -r; dy <= r; dy += 1) {
            for (let dz = -r; dz <= r; dz += 1) {
              if (Math.abs(dx) !== r && Math.abs(dy) !== r && Math.abs(dz) !== r) continue;
              if (solid.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
                return Object.freeze({ ...cp, position: Object.freeze([+(px + dx * VS).toFixed(4), +(py + dy * VS).toFixed(4), +(pz + dz * VS).toFixed(4)]) });
              }
            }
          }
        }
      }
      return cp;
    });
    handle.clothParts = Object.freeze(snapped);
  }
  return handle;
}
export const buildVisual = build;
