/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la15_twin_wagon_caravan_camp.js
 * Session 4 LA15 Batch B - Twin-Wagon Caravan Camp (`c9_blp_twin_wagon_caravan_camp`).
 *
 * V3 Mastercraft world-event caravan camp complex (`category: 'complex'`, `VS = 5/64m`, `GRADE = 14`, `minY = -1.09375m`):
 * - Grounded Compacted-Earth & Gravel Camp Plinth, Wagon Wheel Chock Piers, Trading Pavilion Column Bases,
 *   Hitching Posts & Cargo Platforms: 100% solid down to gy = 0.
 * - Twin Heavy Covered Merchant Wagons: flanking west and east sides of the courtyard with spoked timber wheels,
 *   iron rims, forward draft shafts, walk-in timber coach interiors, rear boarding ramps, arched ribbed canvas
 *   canopies, side glazed windows, and wrought-iron wagon lanterns (`emissive_lamp`).
 * - Central Timber Trading Pavilion & Caravan Courtyard: double-tiered timber pavilion on the north side with
 *   glazed wind-screens (`glassPanes = 15`), spice sacks, cargo crates, merchant ledger counter, front timber
 *   camp archway, 14 caravan flags & sun canopies (`clothParts = 14`), and a clean empty stone campfire hearth
 *   pit with iron tripod (zero static fire or smoke voxels).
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
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_blp_twin_wagon_caravan_camp';

const VS = 5 / 64; // 0.078125m (complex settlement layout lattice)
const GRADE = 14; // -1.09375m slope-ready foundation depth
const PLATE = 72; // Main pavilion eaves & wagon canopy crest (58 cells = 4.53125m)

// Main caravan camp compound envelope
const A = 20;
const B = 140;
const C = 22;
const D = 134;
const MID = Math.floor((A + B) / 2); // 80
const MID_Z = Math.floor((C + D) / 2); // 78

const GRID_W = 160;
const GRID_H = 116;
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

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(6); // 4.53125m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(36 * VS).toFixed(5),
    height: +(42 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 36,
    heightCells: 42,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(5),
    +((D - C - 8) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'caravan_trading_pavilion_court',
      name: '商队中央交易木亭与双篷车集市庭院',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'caravan_market_court',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'twin_wagon_caravan_camp',
  category: 'complex',
  stories: 1,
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

function makeEarth(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.9);
  return (x, y, z) => {
    const h = (((x * 17 + z * 31 + y * 7) % 11) + 11) % 11;
    return h === 0 ? dark : base(x, y, z);
  };
}

function makeTimber(hex) {
  const base = paint('timber', hex);
  return (x, y, z) => base(x, y, z);
}

function makeCanvas(hex) {
  const base = paint('plaster', hex);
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

function addCampLantern(g, x, y, z, iron, lamp) {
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

function addSpokedWheel(g, x0, x1, cy, cz, radius, oakFn, ironFn, plinthFn) {
  // Grounded stone & timber chock block under the wheel down to gy = 0
  g.box(x0 - 1, 0, cz - 4, x1 + 1, GRADE + 2, cz + 4, plinthFn);
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      const dist = Math.sqrt(dy * dy + dz * dz);
      if (dist <= radius + 0.3 && dist >= radius - 1.3) {
        g.box(x0, cy + dy, cz + dz, x1, cy + dy, cz + dz, ironFn, 'forged_metal');
      } else if (dist < radius - 1.3 && dist >= radius - 2.6) {
        g.box(x0, cy + dy, cz + dz, x1, cy + dy, cz + dz, oakFn);
      } else if (dist <= 2.2) {
        g.box(x0 - 1, cy + dy, cz + dz, x1 + 1, cy + dy, cz + dz, ironFn, 'forged_metal');
      } else if (dist < radius - 2.5 && (Math.abs(dy) <= 0.6 || Math.abs(dz) <= 0.6 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 0.8)) {
        g.box(x0, cy + dy, cz + dz, x1, cy + dy, cz + dz, oakFn);
      }
    }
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
    const zIn = wallOuter + inwardSign * 4;
    const z0 = Math.min(wallOuter, zIn);
    const z1 = Math.max(wallOuter, zIn);
    g.box(u0 - 1, y0 - 1, wallOuter - inwardSign, u1 + 1, y0 - 1, wallOuter + inwardSign, frameFn);
    g.box(u0 - 1, y1 + 1, wallOuter - inwardSign, u1 + 1, y1 + 2, wallOuter + inwardSign, frameFn);
    g.box(u0 - 1, y0, wallOuter - inwardSign, u0 - 1, y1, wallOuter + inwardSign, frameFn);
    g.box(u1 + 1, y0, wallOuter - inwardSign, u1 + 1, y1, wallOuter + inwardSign, frameFn);
    g.clearBox(u0, y0, z0, u1, y1, z1);
    const zPane = wallOuter + inwardSign;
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
    const xIn = wallOuter + inwardSign * 4;
    const x0 = Math.min(wallOuter, xIn);
    const x1 = Math.max(wallOuter, xIn);
    g.box(wallOuter - inwardSign, y0 - 1, u0 - 1, wallOuter + inwardSign, y0 - 1, u1 + 1, frameFn);
    g.box(wallOuter - inwardSign, y1 + 1, u0 - 1, wallOuter + inwardSign, y1 + 2, u1 + 1, frameFn);
    g.box(wallOuter - inwardSign, y0, u0 - 1, wallOuter + inwardSign, y1, u0 - 1, frameFn);
    g.box(wallOuter - inwardSign, y0, u1 + 1, wallOuter + inwardSign, y1, u1 + 1, frameFn);
    g.clearBox(x0, y0, u0, x1, y1, u1);
    const xPane = wallOuter + inwardSign;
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

function addMerchantWagon(g, glassSpecs, opts, pal) {
  const {
    x0,
    x1,
    z0,
    z1,
    inwardSign, // +1 for West wagon (faces +X court), -1 for East wagon (faces -X court)
  } = opts;
  const { darkOak, warmCedar, canvasCream, canvasStripe, wroughtIron, brass, plinth, spiceSack, lamp } = pal;

  const wCx = Math.floor((x0 + x1) / 2);
  const deckY = GRADE + 13;
  const railY = deckY + 22;
  const wheelCy = GRADE + 10;
  const wheelR = 8;

  // Heavy twin axles & 4 spoked timber wheels (grounded via chock piers to gy = 0)
  for (const wz of [z0 + 14, z1 - 14]) {
    g.box(x0 - 4, wheelCy - 1, wz - 1, x1 + 4, wheelCy + 1, wz + 1, wroughtIron, 'forged_metal');
    addSpokedWheel(g, x0 - 4, x0 - 2, wheelCy, wz, wheelR, darkOak, wroughtIron, plinth);
    addSpokedWheel(g, x1 + 2, x1 + 4, wheelCy, wz, wheelR, darkOak, wroughtIron, plinth);
  }
  // Solid grounded central timber cribbing / support piers under chassis (gy = 0..deckY)
  g.box(wCx - 4, 0, z0 + 18, wCx + 4, deckY, z0 + 24, plinth);
  g.box(wCx - 4, 0, z1 - 24, wCx + 4, deckY, z1 - 18, plinth);

  // Forward draft shafts / wagon tongues projecting south (z1..z1+16) with grounded prop stand
  g.box(wCx - 7, deckY - 2, z1, wCx - 5, deckY, z1 + 16, darkOak);
  g.box(wCx + 5, deckY - 2, z1, wCx + 7, deckY, z1 + 16, darkOak);
  g.box(wCx - 8, deckY - 2, z1 + 12, wCx + 8, deckY, z1 + 14, darkOak);
  g.box(wCx - 7, 0, z1 + 11, wCx - 5, deckY - 2, z1 + 13, darkOak);
  g.box(wCx + 5, 0, z1 + 11, wCx + 7, deckY - 2, z1 + 13, darkOak);

  // Rear boarding ramp stairs (z0-10..z0) grounded to gy = 0 so players can walk into the wagon
  for (let s = 0; s < 5; s += 1) {
    const sy = GRADE + 2 + s * 2;
    const sz = z0 - 10 + s * 2;
    g.box(wCx - 7, 0, sz, wCx + 7, sy, sz + 1, warmCedar);
  }

  // Hollow walk-in merchant wagon timber coach body (gy = deckY..railY)
  g.box(x0, deckY, z0, x1, deckY + 2, z1, darkOak);
  g.box(x0, deckY + 2, z0, x0 + 2, railY, z1, warmCedar);
  g.box(x1 - 2, deckY + 2, z0, x1, railY, z1, warmCedar);
  g.box(x0, deckY + 2, z1 - 2, x1, railY, z1, warmCedar);
  // Open rear entrance frame into wagon interior
  g.box(x0, deckY + 2, z0, wCx - 6, railY, z0 + 2, warmCedar);
  g.box(wCx + 6, deckY + 2, z0, x1, railY, z0 + 2, warmCedar);

  // Exterior timber vertical ribs & iron corner straps along coach sides
  for (let rz = z0; rz <= z1; rz += 12) {
    g.box(x0 - 1, deckY, rz - 1, x0, railY, rz + 1, darkOak);
    g.box(x1, deckY, rz - 1, x1 + 1, railY, rz + 1, darkOak);
  }
  g.box(x0 - 1, deckY + 10, z0, x0, deckY + 12, z1, wroughtIron, 'forged_metal');
  g.box(x1, deckY + 10, z0, x1 + 1, deckY + 12, z1, wroughtIron, 'forged_metal');

  // Interior wagon cargo shelves & spice sacks along the outward wall
  const shelfX0 = inwardSign > 0 ? x0 + 3 : x1 - 8;
  const shelfX1 = inwardSign > 0 ? x0 + 8 : x1 - 3;
  g.box(shelfX0, deckY + 3, z0 + 8, shelfX1, deckY + 11, z1 - 8, darkOak);
  g.box(shelfX0 + 1, deckY + 12, z0 + 12, shelfX1 - 1, deckY + 16, z0 + 24, spiceSack);
  g.box(shelfX0 + 1, deckY + 12, z1 - 24, shelfX1 - 1, deckY + 16, z1 - 12, spiceSack);

  // Side Glazed Wagon Windows: 2 outward + 2 inward (+4 glassPanes per wagon -> 8 total)
  const wMidZ = Math.floor((z0 + z1) / 2);
  for (const sz of [wMidZ - 14, wMidZ + 14]) {
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: x0,
      inwardSign: 1,
      centerU: sz,
      y0: deckY + 7,
      halfU: 4,
      height: 11,
      frameFn: darkOak,
      mullionFn: brass,
    });
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: x1,
      inwardSign: -1,
      centerU: sz,
      y0: deckY + 7,
      halfU: 4,
      height: 11,
      frameFn: darkOak,
      mullionFn: brass,
    });
  }

  // Arched Ribbed Canvas Canopy Roof (弧形篷布架, gy = railY..railY+20)
  const halfW = Math.floor((x1 - x0) / 2) + 2;
  const archH = 20;
  for (let i = 0; i <= archH; i += 2) {
    const t = i / archH;
    const span = Math.max(2, Math.round(halfW * Math.cos(t * Math.PI * 0.46)));
    const yLo = railY + i;
    const yHi = Math.min(railY + archH, yLo + 1);
    const colFn = (i % 4 === 0) ? canvasStripe : canvasCream;
    // Hollow arched canvas shell (2-cell wall thickness)
    g.box(wCx - span, yLo, z0 - 2, wCx - Math.max(0, span - 2), yHi, z1 + 2, colFn);
    g.box(wCx + Math.max(0, span - 2), yLo, z0 - 2, wCx + span, yHi, z1 + 2, colFn);
    if (i >= archH - 3) {
      g.box(wCx - span, yLo, z0 - 2, wCx + span, yHi, z1 + 2, colFn);
    }
    // Raised external wooden canopy hoops every 14 cells
    for (let hz = z0; hz <= z1; hz += 14) {
      g.box(wCx - span - 1, yLo, hz, wCx - span, yHi, hz + 1, darkOak);
      g.box(wCx + span, yLo, hz, wCx + span + 1, yHi, hz + 1, darkOak);
    }
  }
  // Wagon front & rear hanging wrought-iron lanterns (`emissive_lamp`)
  addCampLantern(g, wCx - 9, railY - 4, z1 + 3, wroughtIron, lamp);
  addCampLantern(g, wCx + 9, railY - 4, z1 + 3, wroughtIron, lamp);
  addCampLantern(g, wCx + inwardSign * (halfW + 1), railY - 4, wMidZ, wroughtIron, lamp);
}

function buildCaravanCamp(g, pal, glassSpecs) {
  const {
    earthBase,
    plinth,
    quoin,
    darkOak,
    warmCedar,
    canvasCream,
    canvasStripe,
    tealCanvas,
    wroughtIron,
    brass,
    spiceSack,
    crateTimber,
    lamp,
  } = pal;

  // 1. Solid Grounded Compacted-Earth & Cobble-Curbed Camp Plinth (100% solid gy = 0..GRADE+1)
  g.box(A - 4, 0, C - 4, B + 4, GRADE + 1, D + 4, earthBase);
  // Cobblestone perimeter curb framing the caravan compound (grounded to gy = 0)
  g.box(A - 5, 0, C - 5, B + 5, GRADE + 2, C - 3, plinth);
  g.box(A - 5, 0, D + 3, B + 5, GRADE + 2, D + 5, plinth);
  g.box(A - 5, 0, C - 5, A - 3, GRADE + 2, D + 5, plinth);
  g.box(B + 3, 0, C - 5, B + 5, GRADE + 2, D + 5, plinth);
  // Clear front wagon-track entrance through south curb
  g.clearBox(MID - 22, GRADE + 1, D + 2, MID + 22, GRADE + 3, D + 6);

  // 2. Twin Heavy Covered Merchant Wagons flanking West & East sides of the compound
  // West Wagon (x = A+2 .. A+30, z = C+28 .. D-18)
  addMerchantWagon(
    g,
    glassSpecs,
    { x0: A + 2, x1: A + 30, z0: C + 28, z1: D - 18, inwardSign: 1 },
    pal
  );
  // East Wagon (x = B-30 .. B-2, z = C+28 .. D-18)
  addMerchantWagon(
    g,
    glassSpecs,
    { x0: B - 30, x1: B - 2, z0: C + 28, z1: D - 18, inwardSign: -1 },
    pal
  );

  // 3. Central Timber Trading Pavilion / Main Tent-Hall on North Side (x = A+18..B-18, z = C..C+36)
  const pX0 = A + 18; // 38
  const pX1 = B - 18; // 122
  const pZ0 = C; // 22
  const pZ1 = C + 36; // 58
  // Raised stone pavilion deck grounded 100% to gy = 0
  g.box(pX0 - 2, 0, pZ0 - 2, pX1 + 2, GRADE + 3, pZ1 + 2, plinth);
  g.box(pX0 - 1, GRADE + 2, pZ0 - 1, pX1 + 1, GRADE + 4, pZ1 + 1, quoin);

  // Pavilion rear stone-and-timber windbreak wall (z = pZ0..pZ0+4) + side glazed screen walls
  g.box(pX0, GRADE + 4, pZ0, pX1, PLATE, pZ0 + 4, warmCedar);
  g.box(pX0, GRADE + 4, pZ0, pX0 + 4, PLATE, pZ0 + 20, warmCedar);
  g.box(pX1 - 4, GRADE + 4, pZ0, pX1, PLATE, pZ0 + 20, warmCedar);

  // Rear stepped stone buttresses on north pavilion wall (boosts rear relief!)
  const wfRear = wallFrame(g, 'rear', pZ0);
  for (const bx of [pX0 + 12, MID - 16, MID + 16, pX1 - 12]) {
    steppedPier(wfRear, { center: bx, base: 0, spring: PLATE - 8, half: 3, stone: quoin, trim: plinth });
  }

  // Pavilion Grounded Timber Columns & Diagonal Braces
  for (const px of [pX0 + 2, MID - 18, MID + 18, pX1 - 2]) {
    g.box(px - 3, 0, pZ1 - 2, px + 3, GRADE + 8, pZ1 + 2, plinth);
    g.box(px - 2, GRADE + 8, pZ1 - 1, px + 2, PLATE, pZ1 + 1, darkOak);
    addKneeBrace(g, px, PLATE - 14, pZ1, 0, 12, -10, 6, darkOak);
    addKneeBrace(g, px, PLATE - 14, pZ1, px < MID ? 10 : -10, 12, 0, 6, darkOak);
  }
  // Pavilion header tie-beam
  g.box(pX0 - 2, PLATE - 4, pZ0 - 2, pX1 + 2, PLATE, pZ1 + 2, darkOak);
  g.clearBox(pX0 + 4, PLATE - 4, pZ0 + 4, pX1 - 4, PLATE, pZ1 - 2);

  // 7 Pavilion Wind-Screen Transparent Glass Windows (+7 glassPanes -> 15 total!)
  // 3 on North rear wall
  for (const su of [pX0 + 22, MID, pX1 - 22]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: pZ0,
      inwardSign: 1,
      centerU: su,
      y0: GRADE + 16,
      halfU: 6,
      height: 22,
      frameFn: darkOak,
      mullionFn: brass,
    });
  }
  // 2 on West & East pavilion side walls
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: pX0,
    inwardSign: 1,
    centerU: pZ0 + 11,
    y0: GRADE + 16,
    halfU: 5,
    height: 22,
    frameFn: darkOak,
    mullionFn: brass,
  });
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: pX1,
    inwardSign: -1,
    centerU: pZ0 + 11,
    y0: GRADE + 16,
    halfU: 5,
    height: 22,
    frameFn: darkOak,
    mullionFn: brass,
  });
  // 2 on South pavilion flanking merchant counter screens
  for (const [cx0, cx1, su] of [[pX0, MID - 20, pX0 + 11], [MID + 20, pX1, pX1 - 11]]) {
    g.box(cx0, GRADE + 4, pZ1 - 2, cx1, PLATE - 4, pZ1, warmCedar);
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: pZ1,
      inwardSign: -1,
      centerU: su,
      y0: GRADE + 18,
      halfU: 5,
      height: 18,
      frameFn: darkOak,
      mullionFn: brass,
    });
  }

  // Double-Tiered Striped Caravan Pavilion Tent-Roof (gy = PLATE..106)
  const roofRise = 30;
  for (let i = 0; i <= roofRise; i += 2) {
    const ry = PLATE + i;
    const t = i / roofRise;
    const halfX = Math.max(8, Math.round(46 * (1 - t * 0.82)));
    const halfZ = Math.max(4, Math.round(22 * (1 - t * 0.82)));
    const colFn = (i % 4 === 0) ? tealCanvas : (i % 8 === 2 ? canvasStripe : canvasCream);
    const pCz = Math.floor((pZ0 + pZ1) / 2);
    g.box(MID - halfX, ry, pCz - halfZ, MID + halfX, ry + 1, pCz + halfZ, colFn);
    if (halfX > 10 && halfZ > 6) {
      g.clearBox(MID - halfX + 3, ry, pCz - halfZ + 3, MID + halfX - 3, ry + 1, pCz + halfZ - 3);
    }
  }
  // Pavilion brass ridge pole & twin caravan finial spears
  g.box(MID - 12, PLATE + roofRise + 1, Math.floor((pZ0 + pZ1) / 2) - 1, MID + 12, PLATE + roofRise + 3, Math.floor((pZ0 + pZ1) / 2) + 1, brass, 'forged_metal');
  g.box(MID - 10, PLATE + roofRise + 3, Math.floor((pZ0 + pZ1) / 2), MID - 9, PLATE + roofRise + 11, Math.floor((pZ0 + pZ1) / 2), brass, 'forged_metal');
  g.box(MID + 9, PLATE + roofRise + 3, Math.floor((pZ0 + pZ1) / 2), MID + 10, PLATE + roofRise + 11, Math.floor((pZ0 + pZ1) / 2), brass, 'forged_metal');

  // Inside Pavilion: Long Merchant Trading Counter, Stacked Cargo Crates & Spice Sacks
  g.box(MID - 18, GRADE + 4, pZ0 + 14, MID + 18, GRADE + 14, pZ0 + 22, darkOak);
  g.box(MID - 14, GRADE + 15, pZ0 + 16, MID - 4, GRADE + 18, pZ0 + 20, spiceSack);
  g.box(MID + 4, GRADE + 15, pZ0 + 16, MID + 14, GRADE + 19, pZ0 + 20, crateTimber);
  addCampLantern(g, MID - 18, PLATE - 10, pZ1 + 3, wroughtIron, lamp);
  addCampLantern(g, MID + 18, PLATE - 10, pZ1 + 3, wroughtIron, lamp);

  // 4. Front Caravan Camp Entrance Timber Banner Archway (South, z = D-4..D+2)
  for (const ax of [MID - 22, MID + 22]) {
    g.box(ax - 3, 0, D - 3, ax + 3, GRADE + 8, D + 3, plinth);
    g.box(ax - 2, GRADE + 8, D - 2, ax + 2, PLATE - 6, D + 2, darkOak);
    addKneeBrace(g, ax, PLATE - 20, D, ax < MID ? 12 : -12, 12, 0, 6, darkOak);
    addCampLantern(g, ax, GRADE + 32, D + 4, wroughtIron, lamp);
  }
  // Archway double crossbeams & peaked timber sign gable
  g.box(MID - 26, PLATE - 10, D - 2, MID + 26, PLATE - 6, D + 2, darkOak);
  g.box(MID - 24, PLATE - 16, D - 1, MID + 24, PLATE - 14, D + 1, warmCedar);
  for (let k = 0; k < 8; k += 1) {
    const hw = 18 - k * 2;
    g.box(MID - hw, PLATE - 6 + k, D - 3, MID + hw, PLATE - 5 + k, D + 3, tealCanvas);
  }
  // Grounded Perimeter Hitching Posts & Stacked Merchant Crates along front flanks
  for (const hx of [A + 34, B - 34]) {
    g.box(hx - 1, 0, D - 2, hx + 1, GRADE + 16, D, darkOak);
  }
  g.box(A + 34, GRADE + 12, D - 2, MID - 25, GRADE + 14, D, warmCedar);
  g.box(MID + 25, GRADE + 12, D - 2, B - 34, GRADE + 14, D, warmCedar);
  // Grounded cargo crate stacks in courtyard corners (solid down to gy = 0)
  for (const [cx, cz] of [[A + 38, C + 44], [B - 46, C + 44], [A + 38, D - 24], [B - 46, D - 24]]) {
    g.box(cx, 0, cz, cx + 8, GRADE + 8, cz + 8, crateTimber);
    g.box(cx + 1, GRADE + 9, cz + 1, cx + 7, GRADE + 14, cz + 7, spiceSack);
  }

  // 5. Clean Empty Stone Campfire Hearth Pit with Iron Tripod in Central Courtyard (ZERO fire or smoke!)
  const pitZ = MID_Z + 12;
  g.box(MID - 9, 0, pitZ - 9, MID + 9, GRADE + 4, pitZ + 9, quoin);
  g.clearBox(MID - 6, GRADE - 1, pitZ - 6, MID + 6, GRADE + 6, pitZ + 6);
  // Wrought-iron tripod cooking frame spanning over the clean empty stone hearth
  addKneeBrace(g, MID - 8, GRADE + 4, pitZ - 6, 8, 16, 6, 8, wroughtIron);
  addKneeBrace(g, MID + 8, GRADE + 4, pitZ - 6, -8, 16, 6, 8, wroughtIron);
  addKneeBrace(g, MID, GRADE + 4, pitZ + 8, 0, 16, -8, 8, wroughtIron);
  // Hanging empty iron cauldron hook
  g.box(MID - 2, GRADE + 11, pitZ - 2, MID + 2, GRADE + 15, pitZ + 2, wroughtIron, 'forged_metal');
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = mapper.toX(MID + 0.5);
  const roomCz = mapper.toZ(MID_Z + 0.5);
  const roomHx = +((B - A - 12) * VS * 0.5).toFixed(4);
  const roomHz = +((D - C - 12) * VS * 0.5).toFixed(4);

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
    culture: 'caravan_guild',
    wealthTier: 3,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'caravan_market_court',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: roomCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.8)).toFixed(4),
            hx: +(18 * VS).toFixed(4),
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    earthBase: makeEarth(0x7c6a52, 0x9c886c),
    plinth: makeAshlar(0x5b5852, 0x77736b),
    quoin: makeAshlar(0x9a9386, 0xbab2a4),
    darkOak: makeTimber(0x46301f),
    warmCedar: makeTimber(0x7d5330),
    crateTimber: makeTimber(0x8e633b),
    canvasCream: makeCanvas(0xe5d7ba),
    canvasStripe: makeCanvas(0xc98b3c),
    tealCanvas: makeCanvas(0x2d6e6e),
    wroughtIron: makeMetal(0x3a3f46),
    brass: makeMetal(0xd4a442),
    spiceSack: () => 0xb68b54,
    lamp: () => 0xffd584,
  };

  const glassSpecs = [];
  buildCaravanCamp(g, pal, glassSpecs);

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

  // 14 Caravan Pennants, Sun Canopies & Hanging Curtains across archway, wagons & trading pavilion
  const clothParts = Object.freeze([
    // Front entrance archway banners & drapes (4)
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 22), mapper.toY(PLATE - 24), mapper.toZ(D + 3)]),
      size: Object.freeze([0.85, 2.2]),
      tint: 0xd89e2c,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 22), mapper.toY(PLATE - 24), mapper.toZ(D + 3)]),
      size: Object.freeze([0.85, 2.2]),
      tint: 0xb0342e,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 10), mapper.toY(PLATE - 18), mapper.toZ(D + 2)]),
      size: Object.freeze([1.0, 1.2]),
      tint: 0x267474,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 10), mapper.toY(PLATE - 18), mapper.toZ(D + 2)]),
      size: Object.freeze([1.0, 1.2]),
      tint: 0x267474,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.5,
    }),
    // West Wagon side sun awnings & pennants (4)
    Object.freeze({
      position: Object.freeze([mapper.toX(A), mapper.toY(GRADE + 32), mapper.toZ(C + 44)]),
      size: Object.freeze([1.1, 1.4]),
      tint: 0xb0342e,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A), mapper.toY(GRADE + 32), mapper.toZ(D - 34)]),
      size: Object.freeze([1.1, 1.4]),
      tint: 0xd89e2c,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.3,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 32), mapper.toY(GRADE + 32), mapper.toZ(C + 44)]),
      size: Object.freeze([1.1, 1.4]),
      tint: 0x26487e,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 32), mapper.toY(GRADE + 32), mapper.toZ(D - 34)]),
      size: Object.freeze([1.1, 1.4]),
      tint: 0x267474,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.9,
    }),
    // East Wagon side sun awnings & pennants (4)
    Object.freeze({
      position: Object.freeze([mapper.toX(B), mapper.toY(GRADE + 32), mapper.toZ(C + 44)]),
      size: Object.freeze([1.1, 1.4]),
      tint: 0xd89e2c,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B), mapper.toY(GRADE + 32), mapper.toZ(D - 34)]),
      size: Object.freeze([1.1, 1.4]),
      tint: 0xb0342e,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 32), mapper.toY(GRADE + 32), mapper.toZ(C + 44)]),
      size: Object.freeze([1.1, 1.4]),
      tint: 0x267474,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 32), mapper.toY(GRADE + 32), mapper.toZ(D - 34)]),
      size: Object.freeze([1.1, 1.4]),
      tint: 0x26487e,
      pin: 'top',
      amplitude: 0.13,
      phase: 2.2,
    }),
    // Central Trading Pavilion front curtains (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 16), mapper.toY(PLATE - 20), mapper.toZ(C + 38)]),
      size: Object.freeze([0.95, 2.3]),
      tint: 0xb0342e,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 16), mapper.toY(PLATE - 20), mapper.toZ(C + 38)]),
      size: Object.freeze([0.95, 2.3]),
      tint: 0xd89e2c,
      pin: 'top',
      amplitude: 0.12,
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
  handle.kineticParts = kineticParts;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  return handle;
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'caravan_camp_south_archway',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.8 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'twin_wagon_caravan_camp',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'caravan_camp_station',
      kind: 'station',
      domain: 'camp',
      socket: 'caravan_camp_south_archway',
      at: Object.freeze([0, 0, 3.9]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.24,7.82,9.61],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"caravan_trading_pavilion_court","floorId":0,"floorY":0,"ceiling":3.4,"kind":"camp_courtyard","x":0,"z":0,"hx":3.8,"hz":3.4}],"connectors":[],"targets":[{"id":"target_caravan_camp","kind":"camp","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"caravan_trading_pavilion_court"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"caravan_trading_pavilion_court","floorId":0,"floorY":0,"ceiling":3.4,"kind":"camp_courtyard","x":-1.7345,"z":0,"hx":2.0655,"hz":3.4},{"roomId":"caravan_trading_pavilion_court_alcove","floorId":0,"floorY":0,"ceiling":3.4,"kind":"alcove","x":2.1905,"z":0,"hx":1.6095,"hz":3.4}],"connectors":[{"id":"door_alt_caravan_trading_pavilion_court_alcove","kind":"doorway","from":"caravan_trading_pavilion_court","to":"caravan_trading_pavilion_court_alcove","points":[[-0.4952,0,0],[1.2248,0,0]]}],"targets":[{"id":"target_caravan_camp","kind":"camp","at":[-1.7345,0,0]},{"id":"caravan_trading_pavilion_court_alcove_target","kind":"room","at":[2.1905,0,0]}],"parts":[{"id":"finish_trim","roomId":"caravan_trading_pavilion_court"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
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
