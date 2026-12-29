/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/la14_calamity_observatory_pavilion.js
 * Session 4 LA14 Batch A - Warfront Calamity Observatory Pavilion (`c8_war_calamity_observatory_pavilion`).
 *
 * V3 Mastercraft 2-story octagonal warfront calamity observatory (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Heavy Dressed-Stone Octagonal Plinth, 4-Way Arcade Pier Bases & Approach Stairs: 100% solid down to gy = 0.
 * - Four-Facade Architectural Relief: 1st-floor octagonal stone arches with stepped buttresses (`steppedPier`),
 *   2nd-floor cantilevered panoramic bronze-and-iron observation gallery, semi-open bronze-ribbed observatory
 *   cupola dome with inclined brass telescope & armillary rig, 4-way calamity warning beacons (`emissive_lamp`),
 *   8 weather-vane wind flags (`clothParts`), and 27 transparent skylight/observation windows (`glassPanes`).
 * - True 2-Story Walkable Interior: 1F calamity archive & star-chart calculation room with interior staircase
 *   ascending to the 2F panoramic observation deck and bronze weather-instrument pedestal.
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

export const entryId = 'c8_war_calamity_observatory_pavilion';

const VS = 1 / 16; // 0.0625m (civic building lattice)
const GRADE = 14; // -0.875m slope-ready foundation depth
const FLOOR2 = 66; // 2nd-floor panoramic deck level (52 cells = 3.25m)
const PLATE = 118; // Observatory dome ring plate (52 cells = 3.25m)

// Main octagonal observatory envelope
const A = 30;
const B = 130;
const C = 30;
const D = 130;
const MID = Math.floor((A + B) / 2); // 80

const GRID_W = 160;
const GRID_H = 186;
const GRID_D = 160;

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
    width: +(24 * VS).toFixed(5),
    height: +(38 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 24,
    heightCells: 38,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 10) * VS).toFixed(5),
    +((D - C - 10) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'calamity_archive_star_chart_room',
      name: '一层灾潮记录档案与星图演算室',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'observatory_archive',
    }),
    Object.freeze({
      id: 'panoramic_observatory_deck',
      name: '二层全景观测平台与青铜测候仪座',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'observatory_deck',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'calamity_observatory_pavilion',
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

function fillOctagon(g, cx, cz, y0, y1, radius, colorFn, innerRadius = 0, matKey) {
  const cut = Math.floor(radius * 1.414);
  const inCut = innerRadius > 0 ? Math.floor(innerRadius * 1.414) : -1;
  for (let dx = -radius; dx <= radius; dx += 1) {
    const adx = Math.floor(Math.abs(dx) / 4) * 4;
    const maxDz = Math.min(radius, cut - adx);
    if (maxDz < 0) continue;
    const x = cx + dx;
    if (innerRadius <= 0) {
      g.box(x, y0, cz - maxDz, x, y1, cz + maxDz, colorFn, matKey);
    } else {
      const inMaxDz = adx <= innerRadius ? Math.min(innerRadius, inCut - adx) : -1;
      if (inMaxDz < 0) {
        g.box(x, y0, cz - maxDz, x, y1, cz + maxDz, colorFn, matKey);
      } else {
        if (maxDz > inMaxDz) {
          g.box(x, y0, cz - maxDz, x, y1, cz - inMaxDz - 1, colorFn, matKey);
          g.box(x, y0, cz + inMaxDz + 1, x, y1, cz + maxDz, colorFn, matKey);
        }
      }
    }
  }
}

function addWarningBeacon(g, x, y, z, bronze, lamp) {
  g.box(x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, bronze, 'forged_metal');
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, lamp, 'emissive_rune');
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, bronze, 'forged_metal');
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
    tint = 0x92c8dc,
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

function buildObservatoryPavilion(g, pal, glassSpecs) {
  const {
    stoneWall,
    plinth,
    quoin,
    darkOak,
    floorTimber,
    castIron,
    bronzeDome,
    brass,
    chartBlue,
    lamp,
  } = pal;

  // 1. Solid Grounded Octagonal Dressed-Stone Plinth (100% solid gy = 0..GRADE+2)
  fillOctagon(g, MID, MID, 0, GRADE + 1, 56, plinth);
  fillOctagon(g, MID, MID, GRADE + 1, GRADE + 2, 52, quoin);

  // 2. Floor 1 Octagonal Stone Instrument Base & 4-Way Arcade (gy = GRADE+2 .. FLOOR2)
  fillOctagon(g, MID, MID, GRADE + 2, FLOOR2, 50, stoneWall, 45);

  // 4-Way Cardinal Stone Arches, Stepped Buttresses & Grounded Approach Stairs
  const cardinalFaces = [
    { face: 'front', axis: 'z', plane: D, outSign: 1, inSign: -1, isDoor: true },
    { face: 'rear', axis: 'z', plane: C, outSign: -1, inSign: 1, isDoor: false },
    { face: 'left', axis: 'x', plane: A, outSign: -1, inSign: 1, isDoor: false },
    { face: 'right', axis: 'x', plane: B, outSign: 1, inSign: -1, isDoor: false },
  ];

  for (const cf of cardinalFaces) {
    const wf = wallFrame(g, cf.face, cf.plane);

    // Twin stepped stone buttresses flanking each cardinal arch (grounded to gy = 0)
    steppedPier(wf, { center: MID - 17, base: 0, spring: FLOOR2 - 2, half: 3, stone: quoin, trim: plinth });
    steppedPier(wf, { center: MID + 17, base: 0, spring: FLOOR2 - 2, half: 3, stone: quoin, trim: plinth });

    // Grounded 4-way approach stone stairs (gy = 0)
    if (cf.axis === 'z') {
      for (let s = 0; s < 3; s += 1) {
        const sz = cf.plane + cf.outSign * (s * 2 + 2);
        const topY = GRADE + 1 - s;
        g.box(MID - 16, 0, Math.min(sz, sz + cf.outSign), MID + 16, topY, Math.max(sz, sz + cf.outSign), quoin);
      }
      if (cf.isDoor) {
        g.clearBox(MID - 12, GRADE + 2, cf.plane - 8, MID + 12, GRADE + 40, cf.plane + 6);
      }
      // Stone corbel brackets under 2F panoramic gallery ring
      for (let kx = MID - 24; kx <= MID + 24; kx += 12) {
        g.box(kx - 1, FLOOR2 - 8, cf.plane + cf.outSign, kx + 1, FLOOR2 - 2, cf.plane + cf.outSign * 5, plinth);
      }
    } else {
      for (let s = 0; s < 3; s += 1) {
        const sx = cf.plane + cf.outSign * (s * 2 + 2);
        const topY = GRADE + 1 - s;
        g.box(Math.min(sx, sx + cf.outSign), 0, MID - 16, Math.max(sx, sx + cf.outSign), topY, MID + 16, quoin);
      }
      for (let kz = MID - 24; kz <= MID + 24; kz += 12) {
        g.box(cf.plane + cf.outSign, FLOOR2 - 8, kz - 1, cf.plane + cf.outSign * 5, FLOOR2 - 2, kz + 1, plinth);
      }
    }

    // Cardinal stone arch ring
    archRing(wf, {
      center: MID,
      spring: GRADE + 28,
      radius: 12,
      thickness: 4,
      depth: 6,
      stone: quoin,
      joint: 0x4b5056,
      key: brass,
    });

    // Non-door cardinal arches hold large arched observation windows (+3 glassPanes -> 3)
    if (!cf.isDoor) {
      cutWindow(g, glassSpecs, {
        axis: cf.axis,
        wallOuter: cf.plane,
        inwardSign: cf.inSign,
        centerU: MID,
        y0: GRADE + 14,
        halfU: 8,
        height: 22,
        frameFn: quoin,
        mullionFn: castIron,
      });
    }

    // Twin 1F flanking instrument-bay windows per cardinal face (4 faces x 2 = +8 glassPanes -> 11)
    for (const su of [MID - 24, MID + 24]) {
      cutWindow(g, glassSpecs, {
        axis: cf.axis,
        wallOuter: cf.plane,
        inwardSign: cf.inSign,
        centerU: su,
        y0: GRADE + 16,
        halfU: 4,
        height: 20,
        frameFn: quoin,
        mullionFn: castIron,
      });
    }
  }

  // 3. True 2-Story Walkable Interior (1F Star-Chart Archive & Staircase, 2F Panoramic Deck & Brass Armillary)
  // 1F Central Star-Chart Calculation Table (leaving wide perimeter circulation)
  g.box(MID - 12, GRADE + 2, MID - 10, MID + 12, GRADE + 13, MID + 10, darkOak);
  g.box(MID - 10, GRADE + 14, MID - 8, MID + 10, GRADE + 15, MID + 8, chartBlue);
  g.box(MID - 2, GRADE + 15, MID - 2, MID + 2, GRADE + 19, MID + 2, brass, 'forged_metal');
  // 1F Archive shelves along north-west and north-east inner walls
  g.box(MID - 26, GRADE + 2, C + 10, MID - 10, GRADE + 26, C + 15, darkOak);
  g.box(MID + 10, GRADE + 2, C + 10, MID + 26, GRADE + 26, C + 15, darkOak);

  // 4 Interior support columns
  for (const px of [MID - 18, MID + 18]) {
    for (const pz of [MID - 18, MID + 18]) {
      g.box(px - 2, GRADE + 2, pz - 2, px + 2, FLOOR2 - 2, pz + 2, quoin);
    }
  }

  // 2F Complete Octagonal Floor Deck (gy = FLOOR2-2 .. FLOOR2)
  fillOctagon(g, MID, MID, FLOOR2 - 2, FLOOR2, 46, floorTimber);
  // Stairwell opening along east inner perimeter (x = 102..118, z = 54..96)
  g.clearBox(98, FLOOR2 - 2, 56, 112, FLOOR2 + 2, 94);

  // Walkable timber-and-iron staircase ascending from 1F (gy = 16, z = 96) to 2F (gy = 66, z = 56)
  const stairSteps = 25;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = GRADE + 2 + s * 2;
    const sz = 94 - Math.floor((s * 36) / stairSteps);
    g.box(100, GRADE + 2, sz - 2, 110, sy, sz, darkOak);
  }
  // 2F stairwell wrought-iron safety guardrail
  g.box(98, FLOOR2 + 1, 56, 99, FLOOR2 + 13, 94, castIron, 'forged_metal');
  g.box(98, FLOOR2 + 1, 93, 112, FLOOR2 + 13, 94, castIron, 'forged_metal');

  // 4. Floor 2 Panoramic Bronze-and-Cast-Iron Observation Gallery (gy = FLOOR2..PLATE)
  // Cantilevered octagonal observation balcony ring (radius = 60, inner = 48)
  fillOctagon(g, MID, MID, FLOOR2 - 2, FLOOR2 + 1, 55, quoin, 40);
  // Pierced cast-iron panoramic balustrade around outer rim (radius = 60)
  fillOctagon(g, MID, MID, FLOOR2 + 2, FLOOR2 + 12, 54, castIron, 52, 'forged_metal');
  for (let u = MID - 26; u <= MID + 26; u += 6) {
    g.clearBox(u, FLOOR2 + 4, D + 2, u + 2, FLOOR2 + 10, D + 6);
    g.clearBox(u, FLOOR2 + 4, C - 6, u + 2, FLOOR2 + 10, C - 2);
    g.clearBox(A - 6, FLOOR2 + 4, u, A - 2, FLOOR2 + 10, u + 2);
    g.clearBox(B + 2, FLOOR2 + 4, u, B + 6, FLOOR2 + 10, u + 2);
  }

  // Inner octagonal 2F observatory chamber wall (radius = 48, thickness = 4)
  fillOctagon(g, MID, MID, FLOOR2 + 1, PLATE, 42, stoneWall, 38);
  // 8 Perimeter Cast-Iron Gallery Columns supporting the upper bronze cornice ring
  const colPts = [
    [MID - 20, D + 3], [MID + 20, D + 3],
    [MID - 20, C - 3], [MID + 20, C - 3],
    [A - 3, MID - 20], [A - 3, MID + 20],
    [B + 3, MID - 20], [B + 3, MID + 20],
  ];
  for (const [cx, cz] of colPts) {
    g.box(cx - 2, FLOOR2 + 1, cz - 2, cx + 2, PLATE - 2, cz + 2, castIron, 'forged_metal');
    g.box(cx - 3, FLOOR2 + 1, cz - 3, cx + 3, FLOOR2 + 5, cz + 3, quoin);
    g.box(cx - 3, PLATE - 5, cz - 3, cx + 3, PLATE - 1, cz + 3, brass, 'forged_metal');
  }
  // Upper bronze-iron gallery cornice ring
  fillOctagon(g, MID, MID, PLATE - 3, PLATE, 56, castIron, 38, 'forged_metal');

  // 2F Panoramic Observation Windows on all 4 cardinal faces (4 x 3 = +12 glassPanes -> 23!)
  for (const cf of cardinalFaces) {
    const innerPlane = MID + cf.outSign * 42;
    // Central wide panoramic window
    cutWindow(g, glassSpecs, {
      axis: cf.axis,
      wallOuter: innerPlane,
      inwardSign: cf.inSign,
      centerU: MID,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 26,
      frameFn: castIron,
      mullionFn: brass,
    });
    // Twin flanking panoramic windows
    for (const su of [MID - 17, MID + 17]) {
      cutWindow(g, glassSpecs, {
        axis: cf.axis,
        wallOuter: innerPlane,
        inwardSign: cf.inSign,
        centerU: su,
        y0: FLOOR2 + 14,
        halfU: 4,
        height: 24,
        frameFn: castIron,
        mullionFn: brass,
      });
    }

    // 4-Way Calamity Warning Beacons (`emissive_lamp`) & Weather Flagstaffs on 2F gallery
    if (cf.axis === 'z') {
      addWarningBeacon(g, MID, FLOOR2 + 24, cf.plane + cf.outSign * 6, brass, lamp);
      g.box(MID - 20, PLATE - 8, cf.plane + cf.outSign * 4, MID - 19, PLATE - 6, cf.plane + cf.outSign * 12, brass, 'forged_metal');
      g.box(MID + 19, PLATE - 8, cf.plane + cf.outSign * 4, MID + 20, PLATE - 6, cf.plane + cf.outSign * 12, brass, 'forged_metal');
    } else {
      addWarningBeacon(g, cf.plane + cf.outSign * 6, FLOOR2 + 24, MID, brass, lamp);
      g.box(cf.plane + cf.outSign * 4, PLATE - 8, MID - 20, cf.plane + cf.outSign * 12, PLATE - 6, MID - 19, brass, 'forged_metal');
      g.box(cf.plane + cf.outSign * 4, PLATE - 8, MID + 19, cf.plane + cf.outSign * 12, PLATE - 6, MID + 20, brass, 'forged_metal');
    }
  }

  // 2F Centerpiece: Bronze Weather-Instrument Pedestal, Brass Armillary Rings & Inclined Observation Telescope
  g.box(MID - 8, FLOOR2 + 1, MID - 8, MID + 8, FLOOR2 + 10, MID + 8, quoin);
  g.box(MID - 5, FLOOR2 + 10, MID - 5, MID + 5, FLOOR2 + 18, MID + 5, brass, 'forged_metal');
  // Intersecting brass armillary meridian rings (radius 11 centered at y = FLOOR2 + 30)
  for (let a = 0; a < 24; a += 1) {
    const ang = (a / 24) * Math.PI * 2;
    const dx = Math.round(Math.cos(ang) * 11);
    const dy = Math.round(Math.sin(ang) * 11);
    g.box(MID + dx - 1, FLOOR2 + 30 + dy - 1, MID - 1, MID + dx + 1, FLOOR2 + 30 + dy + 1, MID + 1, brass, 'forged_metal');
    g.box(MID - 1, FLOOR2 + 30 + dy - 1, MID + dx - 1, MID + 1, FLOOR2 + 30 + dy + 1, MID + dx + 1, brass, 'forged_metal');
  }
  // Large inclined brass observation telescope barrel projecting upward & south toward the semi-open dome slit
  for (let t = 0; t <= 42; t += 1) {
    const ty = FLOOR2 + 24 + Math.round(t * 0.95);
    const tz = MID - 6 + Math.round(t * 0.85);
    const r = t > 34 ? 4 : 3;
    g.box(MID - r, ty - r, tz - 1, MID + r, ty + r, tz + 1, brass, 'forged_metal');
  }

  // 5. Semi-Open Bronze-Ribbed Observatory Cupola Dome & Glazed Crown (gy = PLATE..182)
  // Lower flared bronze eave skirt (gy = PLATE..PLATE+12)
  for (let i = 0; i < 12; i += 2) {
    const r = Math.round(56 - i * 1.15);
    fillOctagon(g, MID, MID, PLATE + i, PLATE + i + 1, r, bronzeDome, Math.max(0, r - 5));
  }

  // Glazed Octagonal Observatory Drum Collar (gy = PLATE+12 .. PLATE+24, radius = 48)
  fillOctagon(g, MID, MID, PLATE + 12, PLATE + 24, 42, castIron, 38, 'forged_metal');
  // 4 Cardinal Skylight Windows around drum collar (+4 glassPanes -> 27 total!)
  for (const cf of cardinalFaces) {
    cutWindow(g, glassSpecs, {
      axis: cf.axis,
      wallOuter: MID + cf.outSign * 42,
      inwardSign: cf.inSign,
      centerU: MID,
      y0: PLATE + 14,
      halfU: 10,
      height: 8,
      frameFn: castIron,
      mullionFn: brass,
      tint: 0xaee4f5,
    });
  }

  // Semi-Open Bronze-Ribbed Hemispherical Observatory Dome (gy = PLATE+24 .. 170)
  for (let i = 0; i < 28; i += 2) {
    const t = i / 27;
    const r = Math.max(10, Math.round(42 * Math.cos(t * Math.PI * 0.44)));
    fillOctagon(g, MID, MID, PLATE + 24 + i, PLATE + 25 + i, r, bronzeDome, Math.max(0, r - 4));
    // 8 Raised brass meridian ribs ascending the dome
    for (const dx of [-r, 0, r]) {
      for (const dz of [-r, 0, r]) {
        if (dx === 0 && dz === 0) continue;
        if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
        g.box(MID + dx, PLATE + 24 + i, MID + dz, MID + dx, PLATE + 25 + i, MID + dz, brass, 'forged_metal');
      }
    }
  }
  // Cut the authentic semi-open observation shutter slit facing South (+Z) so the brass telescope peers out!
  g.clearBox(MID - 8, PLATE + 26, MID + 6, MID + 8, 168, MID + 46);
  // Sliding brass shutter rails flanking the open dome slit
  g.box(MID - 10, PLATE + 25, MID + 12, MID - 8, 166, MID + 44, brass, 'forged_metal');
  g.box(MID + 8, PLATE + 25, MID + 12, MID + 10, 166, MID + 44, brass, 'forged_metal');

  // Rooftop Calamity Warning Beacon & Brass Weather-Vane Anemometer Finial (gy = 170..184)
  fillOctagon(g, MID, MID, 168, 173, 12, castIron, 0, 'forged_metal');
  addWarningBeacon(g, MID, 174, MID, brass, lamp);
  g.box(MID - 1, 178, MID - 1, MID + 1, 184, MID + 1, brass, 'forged_metal');
  g.box(MID - 8, 181, MID, MID + 8, 182, MID, brass, 'forged_metal');
  g.box(MID, 181, MID - 8, MID, 182, MID + 8, brass, 'forged_metal');
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = mapper.toX(MID + 0.5);
  const roomCz = mapper.toZ(MID + 0.5);
  const roomHx = +((B - A - 14) * VS * 0.5).toFixed(4);
  const roomHz = +((D - C - 14) * VS * 0.5).toFixed(4);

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
    const sgn = gs.cellZ < MID ? -1 : 1;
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
    x: mapper.toX(110),
    z: mapper.toZ(75),
    hx: +(8 * VS).toFixed(4),
    hz: +(21 * VS).toFixed(4),
  });

  return Object.freeze({
    mode: 'procedural',
    culture: 'warfront',
    wealthTier: 4,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'observatory_archive',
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
        kind: 'observatory_deck',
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
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS, materialKeys: ['ashlar'] });
  const pal = {
    stoneWall: makeAshlar(0x686e74, 0x9098a0),
    plinth: makeAshlar(0x444950, 0x5d646d),
    quoin: makeAshlar(0x969ea6, 0xb8c0c8),
    darkOak: makeTimber(0x463222),
    floorTimber: makeTimber(0x64472e),
    castIron: makeMetal(0x3a4048),
    bronzeDome: makeTile(0x346a6e),
    brass: makeMetal(0xd4a442),
    chartBlue: () => 0x264c72,
    lamp: () => 0xff9e44,
  };
  const semMatByFn = new Map([
    [pal.stoneWall, 'ashlar'],
    [pal.plinth, 'stone'],
    [pal.quoin, 'ashlar'],
    [pal.darkOak, 'timber'],
    [pal.floorTimber, 'timber'],
    [pal.castIron, 'forged_metal'],
    [pal.bronzeDome, 'tile'],
    [pal.brass, 'brass'],
    [pal.chartBlue, 'fabric'],
    [pal.lamp, 'emissive_rune'],
  ]);
  const resolveSemMat = (c, m) => (m !== undefined && m !== null && m !== 1) ? m : (semMatByFn.get(c) || 'ashlar');
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  g.set = (x, y, z, c, m) => origSet(x, y, z, c, resolveSemMat(c, m));
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => origBox(x0, y0, z0, x1, y1, z1, c, resolveSemMat(c, m));

  const glassSpecs = [];
  buildObservatoryPavilion(g, pal, glassSpecs);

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

  // 8 Weather-Vane & Calamity Signal Wind Flags across all 4 cardinal gallery sides
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 19.5), mapper.toY(PLATE - 20), mapper.toZ(D + 10.5)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0xb8322a,
      pin: 'top',
      amplitude: 0.15,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 19.5), mapper.toY(PLATE - 20), mapper.toZ(D + 10.5)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0xcf9b32,
      pin: 'top',
      amplitude: 0.15,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 19.5), mapper.toY(PLATE - 20), mapper.toZ(C - 10.5)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0xcf9b32,
      pin: 'top',
      amplitude: 0.15,
      phase: 0.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 19.5), mapper.toY(PLATE - 20), mapper.toZ(C - 10.5)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0xb8322a,
      pin: 'top',
      amplitude: 0.15,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 10.5), mapper.toY(PLATE - 20), mapper.toZ(MID - 19.5)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0x2e5c78,
      pin: 'top',
      amplitude: 0.15,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 10.5), mapper.toY(PLATE - 20), mapper.toZ(MID + 19.5)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0xb8322a,
      pin: 'top',
      amplitude: 0.15,
      phase: 1.7,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 10.5), mapper.toY(PLATE - 20), mapper.toZ(MID - 19.5)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0xb8322a,
      pin: 'top',
      amplitude: 0.15,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 10.5), mapper.toY(PLATE - 20), mapper.toZ(MID + 19.5)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0x2e5c78,
      pin: 'top',
      amplitude: 0.15,
      phase: 2.1,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.6563},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.7563},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.6563},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.8203,"y":0,"z":0.1641},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8203,"y":0,"z":-0.5859},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8203,"y":0,"z":0.1641},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":0.8203,"y":0,"z":1.1016},"yaw":3.1416},"contactLocal":{"position":{"x":0.8203,"y":0,"z":0.3516},"yaw":3.1416},"exitLocal":{"position":{"x":0.8203,"y":0,"z":1.1016},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.5859,"y":0.85,"z":0.1141},"yaw":3.1416},"contactLocal":{"position":{"x":0.5859,"y":0.85,"z":-0.5859},"yaw":3.1416},"exitLocal":{"position":{"x":0.5859,"y":0.85,"z":0.1141},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.7563]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.8203,0,-0.5859],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[0.8203,0,0.3516]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.5859,0.85,-0.5859]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.6126,12.3625,8.6126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.6625,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.425,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.6625,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.425,"z":0,"hx":1.5438,"hz":2.9688,"floorY":0,"ceiling":3.1},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.5838,"z":0,"hx":1.385,"hz":2.9688,"floorY":0,"ceiling":3.1},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-1.425,"z":0,"hx":1.5438,"hz":2.9688,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":1.5838,"z":0,"hx":1.385,"hz":2.9688,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-0.6531,0,0],[0.8913,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-0.6531,3.25,0],[0.8913,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.425,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.5838,0,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-1.425,3.25,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[1.5838,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.6625,"z":0,"hx":1.3063,"hz":2.9688,"floorY":0,"ceiling":3.1},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.3463,"z":0,"hx":1.6226,"hz":2.9688,"floorY":0,"ceiling":3.1},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-1.6625,"z":0,"hx":1.3063,"hz":2.9688,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":1.3463,"z":0,"hx":1.6226,"hz":2.9688,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.0093,0,0],[0.535,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-1.0093,3.25,0],[0.535,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.6625,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.3463,0,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-1.6625,3.25,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[1.3463,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
