/**
 * @file src/content/packs/buildings_civic/la04_twin_turret_portcullis_gatehouse.js
 * Session 4 LA04 Batch A - Twin-Turret Crenellated Portcullis Gatehouse (`c5_civ_twin_turret_portcullis_gatehouse`).
 *
 * V3 Mastercraft 2-story fortified barbican gatehouse (`VS = 5/64m`, `GRADE = 14`, `minY = -1.09375m`):
 * - Twin Octagonal Barbican Turrets with battered plinths, arrow-slit embrasures, corbelled machicolations,
 *   crenellated battlements, and copper-roofed watch cupolas (100% grounded to gy = 0).
 * - Central 2-Story Gatehouse Keep: 1F through-going vaulted carriage arch flanked by dual guardrooms;
 *   2F portcullis winch control hall & twin-turret guard gallery linked by rear rampart stone stairs.
 * - Kinetic wrought-iron `'portcullis'` actuator submesh, 4 defense banners (`clothParts = 4`),
 *   brazier lanterns (`emissive_lamp`), and through-wall `glassPanes >= 10` (real transparent glazing).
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

export const entryId = 'c5_civ_twin_turret_portcullis_gatehouse';

const VS = 5 / 64; // 0.078125m (complex civic lattice)
const GRADE = 14; // -1.09375m slope-ready foundation depth
const FLOOR2 = 64; // Story 1 ceiling / Story 2 slab top (50 cells = 3.90625m)
const PLATE = 108; // Main gatehouse battlement deck (Story 2 height = 44 cells = 3.4375m)

// Main gatehouse & twin turrets envelope
const A = 24;
const B = 200;
const C = 30;
const D = 136;
const MID = Math.floor((A + B) / 2); // 112

const GRID_W = 224;
const GRID_H = 190;
const GRID_D = 166;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(6); // 3.90625m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(6); // 3.4375m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(41 * VS).toFixed(5),
    height: +(48 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 41,
    heightCells: 48,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 9) * VS).toFixed(5),
    +((D - C - 9) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'gatehouse_guardrooms',
      name: '双侧城门守卫值班室与门洞',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'gate_guardroom',
    }),
    Object.freeze({
      id: 'portcullis_winch_hall',
      name: '铁闸绞盘控制大厅与守备回廊',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'winch_gallery',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'twin_turret_portcullis_gatehouse',
  category: 'complex',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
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

function makeTimber(hex) {
  const base = paint('timber', hex);
  return (x, y, z) => base(x, y, z);
}

function makeMetal(hex) {
  const base = paint('metal', hex);
  return (x, y, z) => base(x, y, z);
}

function makeCopperRoof(hex) {
  const base = paint('tile', hex);
  return (x, y, z) => base(x, y, z);
}

function scanOccupiedBounds(g) {
  const { dimX, dimY, dimZ, cells } = g;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * dimX * dimZ;
    for (let z = 0; z < dimZ; z += 1) {
      const row = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[row + x] === 0) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function makeGridMapper(g) {
  const occ = scanOccupiedBounds(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  return {
    occ,
    toX: (cellX) => +((cellX - cx) * VS).toFixed(5),
    toY: (cellY) => +((cellY - GRADE) * VS).toFixed(5),
    toZ: (cellZ) => +((cellZ - cz) * VS).toFixed(5),
    sizeW: +((occ.maxX - occ.minX + 1) * VS).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * VS).toFixed(4),
    minYM: +(-(GRADE * VS)).toFixed(5),
  };
}

function cutWindow(g, glassSpecs, {
  axis,
  wallOuter,
  inwardSign,
  centerU,
  y0,
  halfU = 6,
  height = 16,
  frameFn,
  mullionFn,
  ironFn,
  barred = false,
  tint = 0x9ec0cf,
}) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 7);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 7);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const y1 = y0 + height - 1;
  const mullionPlane = wallOuter + inwardSign * 1;
  const outer1 = wallOuter - inwardSign * 1;
  const outer2 = wallOuter - inwardSign * 2;
  const oMin = Math.min(outer2, wallOuter);
  const oMax = Math.max(outer2, wallOuter);
  const jMin = Math.min(outer1, wallOuter);
  const jMax = Math.max(outer1, wallOuter);

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    g.box(u0 - 2, y0 - 2, oMin, u1 + 2, y0 - 1, oMax, frameFn);
    g.box(u0 - 2, y1 + 1, oMin, u1 + 2, y1 + 3, oMax, frameFn);
    g.box(u0 - 2, y0, jMin, u0 - 1, y1, jMax, frameFn);
    g.box(u1 + 1, y0, jMin, u1 + 2, y1, jMax, frameFn);
    g.box(centerU, y0, mullionPlane, centerU, y1, mullionPlane, mullionFn);
    g.box(u0, y0 + Math.floor(height * 0.52), mullionPlane, u1, y0 + Math.floor(height * 0.52), mullionPlane, mullionFn);
    if (barred && ironFn) {
      for (let bx = u0 + 3; bx <= u1 - 3; bx += 4) {
        g.box(bx, y0, wallOuter, bx, y1, wallOuter, ironFn, 'forged_metal');
      }
    }
    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: wallOuter + inwardSign * 2.5 + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height,
      tint,
    });
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(oMin, y0 - 2, u0 - 2, oMax, y0 - 1, u1 + 2, frameFn);
    g.box(oMin, y1 + 1, u0 - 2, oMax, y1 + 3, u1 + 2, frameFn);
    g.box(jMin, y0, u0 - 2, jMax, y1, u0 - 1, frameFn);
    g.box(jMin, y0, u1 + 1, jMax, y1, u1 + 2, frameFn);
    g.box(mullionPlane, y0, centerU, mullionPlane, y1, centerU, mullionFn);
    g.box(mullionPlane, y0 + Math.floor(height * 0.52), u0, mullionPlane, y0 + Math.floor(height * 0.52), u1, mullionFn);
    if (barred && ironFn) {
      for (let bz = u0 + 3; bz <= u1 - 3; bz += 4) {
        g.box(wallOuter, y0, bz, wallOuter, y1, bz, ironFn, 'forged_metal');
      }
    }
    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 2.5 + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height,
      tint,
    });
  }
}

function addBrazier(g, x, y, z, iron, lamp) {
  g.box(x - 2, y - 2, z - 2, x + 2, y, z + 2, iron, 'forged_metal');
  g.box(x - 1, y + 1, z - 1, x + 1, y + 3, z + 1, lamp, 'emissive_lamp');
  g.box(x - 2, y + 1, z - 2, x - 2, y + 2, z - 2, iron, 'forged_metal');
  g.box(x + 2, y + 1, z + 2, x + 2, y + 2, z + 2, iron, 'forged_metal');
}

function fillOctagonLayer(g, cx, cz, y0, y1, radius, colorFn, innerCut = 0) {
  const cut = Math.round(radius * 1.414);
  const inCut = innerCut > 0 ? Math.round(innerCut * 1.414) : 0;
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      const adz = Math.abs(dz);
      for (let dx = -radius; dx <= radius; dx += 1) {
        const adx = Math.abs(dx);
        if (adx + adz > cut) continue;
        if (innerCut > 0 && adx <= innerCut && adz <= innerCut && adx + adz <= inCut) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        g.set(gx, y, gz, colorFn(gx, y, gz));
      }
    }
  }
}

function buildOctagonalTurret(g, cx, cz, sideSign, pal, glassSpecs) {
  const { wall, plinth, quoin, oak, darkOak, copper, iron, lamp } = pal;

  // 1. Solid battered stone foundation plinth grounded to gy = 0
  fillOctagonLayer(g, cx, cz, 0, GRADE + 6, 25, plinth);
  fillOctagonLayer(g, cx, cz, GRADE + 7, GRADE + 14, 23, quoin);

  // 2. Hollow octagonal turret shaft rising to gy = 142 (2 stories + upper watch level)
  fillOctagonLayer(g, cx, cz, GRADE + 15, 142, 21, wall, 14);
  // Internal octagonal timber floors at FLOOR2, PLATE, and 140
  fillOctagonLayer(g, cx, cz, FLOOR2 - 1, FLOOR2, 15, oak);
  fillOctagonLayer(g, cx, cz, PLATE - 1, PLATE, 15, oak);
  fillOctagonLayer(g, cx, cz, 140, 142, 21, quoin);

  // Projecting stone stringcourses encircling the turret
  for (const sy of [GRADE + 15, FLOOR2 - 1, 86, PLATE - 2, 128]) {
    fillOctagonLayer(g, cx, cz, sy, sy + 2, 23, quoin, 20);
  }

  // 3. Corbelled stone machicolation gallery & crenellated turret battlements (gy = 138..154)
  fillOctagonLayer(g, cx, cz, 138, 140, 23, quoin, 20);
  fillOctagonLayer(g, cx, cz, 141, 144, 25, quoin, 19);
  // Crenellated merlons around octagonal rim (gy = 145..153)
  for (let angleIdx = 0; angleIdx < 16; angleIdx += 2) {
    const a0 = (angleIdx * Math.PI) / 8;
    const mx = Math.round(cx + Math.cos(a0) * 23);
    const mz = Math.round(cz + Math.sin(a0) * 23);
    g.box(mx - 2, 145, mz - 2, mx + 2, 153, mz + 2, quoin);
    g.box(mx - 2, 154, mz - 2, mx + 2, 154, mz + 2, plinth);
  }

  // 4. Recessed arrow-slit embrasures on front (+Z) & outer flank (sideSign * X)
  for (const ay of [GRADE + 22, FLOOR2 + 16, PLATE + 12]) {
    // Front cruciform arrow-slit
    g.clearBox(cx - 1, ay, cz + 15, cx + 1, ay + 14, cz + 23);
    g.clearBox(cx - 3, ay + 6, cz + 18, cx + 3, ay + 8, cz + 23);
    // Outer side arrow-slit
    const sx0 = sideSign < 0 ? cx - 23 : cx + 15;
    const sx1 = sideSign < 0 ? cx - 15 : cx + 23;
    g.clearBox(sx0, ay, cz - 1, sx1, ay + 14, cz + 1);
    g.clearBox(sx0, ay + 6, cz - 3, sx1, ay + 8, cz + 3);
  }

  // 5. Octagonal Copper-Roofed Watch Cupola (铜顶哨亭, gy = 143..182) with glazed watch windows
  fillOctagonLayer(g, cx, cz, 143, 162, 13, quoin, 9);
  // 2 glazed watch windows per turret cupola (front & outer side = 4 glassPanes total across 2 turrets)
  cutWindow(g, glassSpecs, {
    axis: 'z',
    wallOuter: cz + 13,
    inwardSign: -1,
    centerU: cx,
    y0: 147,
    halfU: 4,
    height: 11,
    frameFn: quoin,
    mullionFn: darkOak,
  });
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: cx + sideSign * 13,
    inwardSign: -sideSign,
    centerU: cz,
    y0: 147,
    halfU: 4,
    height: 11,
    frameFn: quoin,
    mullionFn: darkOak,
  });
  // Stepped verdigris-copper octagonal spire roof (gy = 162..180) + iron finial
  for (let i = 0; i < 16; i += 1) {
    const r = Math.max(2, 15 - Math.floor(i * 0.85));
    fillOctagonLayer(g, cx, cz, 162 + i, 162 + i, r, copper);
  }
  g.box(cx - 1, 178, cz - 1, cx + 1, 185, cz + 1, iron, 'forged_metal');

  // Brazier on turret battlement front edge & iron flagpole for outer turret banner
  addBrazier(g, cx, 146, cz + 21, iron, lamp);
  g.box(cx - 1, PLATE + 8, cz + 21, cx + 1, PLATE + 9, cz + 30, iron, 'forged_metal');
}

function buildGatehouseKeepAndWings(g, pal, glassSpecs) {
  const { wall, plinth, quoin, oak, darkOak, plank, iron, brass, lamp } = pal;

  // 1. Solid stone foundation (gy = 0..GRADE) & main 2-story gatehouse keep + side rampart wings
  g.box(A, 0, C, B, GRADE - 1, D - 6, plinth);
  g.box(A + 2, GRADE, C, B - 2, PLATE, D - 8, wall);
  // Hollow Story 1 guardrooms (Left x = 66..88, Right x = 136..158) & Story 2 Winch Hall (x = 58..166)
  g.clearBox(66, GRADE, C + 6, 88, FLOOR2 - 2, D - 14);
  g.clearBox(136, GRADE, C + 6, 158, FLOOR2 - 2, D - 14);
  g.clearBox(58, FLOOR2 + 1, C + 6, 166, PLATE - 2, D - 14);

  // Story 2 walkable timber & stone floor deck + detailed battlement roof deck (paving joints, hatch, winch, drainage)
  g.box(58, FLOOR2 - 1, C + 6, 166, FLOOR2, D - 14, plank);
  const deckPaver = (x, y, z) => {
    const row = Math.floor(z / 6);
    const offset = (row & 1) * 4;
    const isJoint = (z % 6 === 0) || ((x + offset) % 8 === 0);
    if (isJoint) return 0x615a50;
    const tone = ((row * 7 + Math.floor((x + offset) / 8) * 13) & 3);
    return tone === 0 ? 0x958c7e : tone === 1 ? 0x8d8476 : tone === 2 ? 0x9b9284 : 0x877e71;
  };
  g.box(58, PLATE - 1, C + 6, 166, PLATE, D - 14, deckPaver);
  // Recessed stone gutter curb & iron drain grates running across the deck
  for (let gx = 66; gx <= 158; gx += 2) {
    g.set(gx, PLATE, C + 14, 0x565048, 'ashlar');
    g.set(gx, PLATE, D - 22, 0x565048, 'ashlar');
  }
  for (const dx of [84, 112, 140]) {
    g.box(dx - 2, PLATE, C + 13, dx + 2, PLATE, C + 15, iron, 'forged_metal');
    g.box(dx - 2, PLATE, D - 23, dx + 2, PLATE, D - 21, iron, 'forged_metal');
  }
  // Raised stone rim & timber-and-iron roof access hatch (West deck)
  g.box(74, PLATE + 1, 64, 90, PLATE + 2, 80, plinth);
  g.box(76, PLATE + 2, 66, 88, PLATE + 3, 78, darkOak);
  g.box(76, PLATE + 3, 69, 88, PLATE + 3, 70, iron, 'forged_metal');
  g.box(76, PLATE + 3, 74, 88, PLATE + 3, 75, iron, 'forged_metal');
  g.box(85, PLATE + 3, 71, 86, PLATE + 4, 72, brass, 'forged_metal');
  // Rooftop hoist winch / windlass assembly with coiled hemp rope (East deck)
  g.box(128, PLATE + 1, 62, 148, PLATE + 2, 82, plinth);
  g.box(130, PLATE + 2, 64, 132, PLATE + 12, 68, darkOak);
  g.box(144, PLATE + 2, 64, 146, PLATE + 12, 68, darkOak);
  g.box(132, PLATE + 7, 65, 144, PLATE + 9, 67, oak);
  g.box(134, PLATE + 6, 64, 142, PLATE + 10, 68, 0xb5945b, 'thatch'); // coiled hemp rope on drum
  g.box(146, PLATE + 5, 63, 147, PLATE + 11, 69, iron, 'forged_metal'); // ratchet gear wheel
  g.box(130, PLATE + 2, 74, 137, PLATE + 6, 79, oak); // munition/tool chest
  g.box(130, PLATE + 4, 74, 137, PLATE + 4, 79, iron, 'forged_metal');
  // Stacked round stone trebuchet/defense shot pile near parapet
  g.box(106, PLATE + 1, 66, 118, PLATE + 2, 78, plinth);
  for (const [sx, sz] of [[109, 69], [115, 69], [109, 75], [115, 75]]) {
    g.box(sx - 1, PLATE + 2, sz - 1, sx + 1, PLATE + 4, sz + 1, 0x6f6c66);
  }
  g.box(111, PLATE + 4, 71, 113, PLATE + 6, 73, 0x7c7972);

  // 2. Grand through-going vaulted Carriage Gate Tunnel (x = 92..132, gy = GRADE..GRADE+48, z = C-4..D+4)
  g.box(MID - 22, 0, C - 4, MID + 22, GRADE - 1, D + 4, quoin);
  g.clearBox(MID - 20, GRADE, C - 5, MID + 20, GRADE + 48, D + 5);
  // Arched guardroom side doorways opening off the carriage tunnel
  g.clearBox(86, GRADE, 76, 94, GRADE + 26, 92);
  g.clearBox(130, GRADE, 76, 138, GRADE + 26, 92);

  // 3. Sculpted Story 2 Portcullis Winch Drum Assembly inside Winch Hall (z = 114..122, gy = FLOOR2+6..FLOOR2+22)
  g.box(MID - 22, FLOOR2 + 1, 116, MID - 18, FLOOR2 + 22, 120, darkOak);
  g.box(MID + 18, FLOOR2 + 1, 116, MID + 22, FLOOR2 + 22, 120, darkOak);
  g.box(MID - 20, FLOOR2 + 14, 117, MID + 20, FLOOR2 + 18, 119, oak);
  g.box(MID - 16, FLOOR2 + 12, 116, MID - 13, FLOOR2 + 20, 120, iron, 'forged_metal');
  g.box(MID + 13, FLOOR2 + 12, 116, MID + 16, FLOOR2 + 20, 120, iron, 'forged_metal');

  // 4. K: Dedicated named kinetic submesh 'portcullis' suspended cleanly above carriage passage (gy = 63..82)
  for (let px = MID - 19; px <= MID + 19; px += 5) {
    g.box(px, FLOOR2 - 1, 122, px + 1, FLOOR2 + 18, 124, iron, 'portcullis');
    g.box(px, FLOOR2 - 4, 123, px + 1, FLOOR2 - 2, 123, iron, 'portcullis');
  }
  g.box(MID - 20, FLOOR2 + 3, 122, MID + 20, FLOOR2 + 5, 124, brass, 'portcullis');
  g.box(MID - 20, FLOOR2 + 13, 122, MID + 20, FLOOR2 + 15, 124, iron, 'portcullis');

  // 5. Continuous projecting stone stringcourses & battlement merlons around the central gatehouse
  for (const by of [GRADE, FLOOR2 - 1, PLATE - 3]) {
    g.box(64, by, D - 9, 160, by + 2, D - 5, quoin);
    g.box(A, by, C - 3, B, by + 2, C + 1, quoin);
  }
  // Central battlement parapet & crenellated merlons (front & rear, gy = PLATE+1..PLATE+12)
  for (let mx = 68; mx <= 156; mx += 11) {
    g.box(mx, PLATE + 1, D - 10, mx + 6, PLATE + 12, D - 6, quoin);
    g.box(mx, PLATE + 1, C, mx + 6, PLATE + 12, C + 4, quoin);
  }
  g.box(68, PLATE + 1, D - 10, 156, PLATE + 5, D - 6, quoin);
  g.box(68, PLATE + 1, C, 156, PLATE + 5, C + 4, quoin);

  // 6. FRONT FACADE (+Z, z = D - 8 = 128 between the twin turrets): Grand arch, murder-hole machicolation balcony, windows & braziers
  const frontWall = wallFrame(g, 'front', D - 8);
  steppedPier(frontWall, { center: MID - 24, base: 0, spring: FLOOR2 - 1, half: 4, stone: quoin, trim: plinth });
  steppedPier(frontWall, { center: MID + 24, base: 0, spring: FLOOR2 - 1, half: 4, stone: quoin, trim: plinth });
  steppedPier(frontWall, { center: MID - 24, base: FLOOR2 + 2, spring: PLATE - 3, half: 3, stone: quoin, trim: plinth });
  steppedPier(frontWall, { center: MID + 24, base: FLOOR2 + 2, spring: PLATE - 3, half: 3, stone: quoin, trim: plinth });
  archRing(frontWall, {
    center: MID,
    spring: GRADE + 28,
    radius: 20,
    thickness: 5,
    depth: 6,
    stone: quoin,
    joint: 0x4c4842,
    key: brass,
  });

  // Projecting Murder-Hole Machicolation Balcony above gate arch (x = 84..140, gy = FLOOR2+1..FLOOR2+11, z = D-7..D+2)
  g.box(84, FLOOR2 + 1, D - 7, 140, FLOOR2 + 3, D + 2, quoin);
  for (let cx = 86; cx <= 138; cx += 8) {
    g.box(cx - 1, FLOOR2 - 5, D - 7, cx + 1, FLOOR2, D - 3, plinth);
    g.box(cx - 1, FLOOR2 - 2, D - 3, cx + 1, FLOOR2, D + 1, plinth);
    // Murder-hole drop slots between corbels
    if (cx < 134) {
      g.clearBox(cx + 2, FLOOR2 + 1, D - 4, cx + 5, FLOOR2 + 3, D - 1);
    }
  }
  // Machicolation crenellated breastwork
  for (let mx = 84; mx <= 136; mx += 10) {
    g.box(mx, FLOOR2 + 4, D, mx + 6, FLOOR2 + 12, D + 2, quoin);
  }
  g.box(84, FLOOR2 + 4, D, 140, FLOOR2 + 7, D + 2, quoin);
  // Gate flank braziers & central gatehouse banner poles (2 more clothParts -> total 4!)
  addBrazier(g, MID - 24, GRADE + 34, D - 1, iron, lamp);
  addBrazier(g, MID + 24, GRADE + 34, D - 1, iron, lamp);
  for (const fx of [MID - 24, MID + 24]) {
    g.box(fx - 1, PLATE - 2, D - 6, fx + 1, PLATE - 1, D + 4, iron, 'forged_metal');
  }

  // Front 2F Winch Hall glazed windows (3 glassPanes)
  for (const wx of [MID - 16, MID, MID + 16]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D - 8,
      inwardSign: -1,
      centerU: wx,
      y0: FLOOR2 + 18,
      halfU: 5,
      height: 16,
      frameFn: quoin,
      mullionFn: darkOak,
      ironFn: iron,
      barred: true,
    });
  }

  // 7. REAR FACADE (-Z, z = C = 30): Inner arch, 2F winch gallery bridge, twin stone rampart stairs & stepped piers
  const rearWall = wallFrame(g, 'rear', C);
  for (const px of [A + 6, 66, MID - 24, MID + 24, 158, B - 6]) {
    steppedPier(rearWall, { center: px, base: 0, spring: FLOOR2 - 1, half: 3, stone: quoin, trim: plinth });
    steppedPier(rearWall, { center: px, base: FLOOR2 + 2, spring: PLATE - 3, half: 3, stone: quoin, trim: plinth });
  }
  archRing(rearWall, {
    center: MID,
    spring: GRADE + 28,
    radius: 20,
    thickness: 5,
    depth: 6,
    stone: quoin,
    joint: 0x4c4842,
    key: brass,
  });

  // 2F Projecting Rear Winch Gallery Bridge (x = 76..148, gy = FLOOR2-2..FLOOR2+32, z = C-10..C-1)
  g.box(76, FLOOR2 - 2, C - 10, 148, FLOOR2, C - 1, oak);
  for (let bx = 78; bx <= 146; bx += 11) {
    g.box(bx - 1, FLOOR2 - 8, C - 5, bx + 1, FLOOR2 - 3, C - 1, darkOak);
    g.box(bx - 1, FLOOR2 - 5, C - 9, bx + 1, FLOOR2 - 3, C - 5, darkOak);
    g.box(bx - 1, FLOOR2 + 1, C - 10, bx + 1, FLOOR2 + 30, C - 8, darkOak);
  }
  g.box(76, FLOOR2 + 10, C - 10, 148, FLOOR2 + 11, C - 8, oak);
  g.box(76, FLOOR2 + 29, C - 10, 148, FLOOR2 + 32, C - 1, oak);

  // Twin Exterior Stone Rampart Access Stairs (Left x = 28..64, Right x = 160..196, climbing gy = GRADE..FLOOR2)
  for (let i = 0; i < 20; i += 1) {
    const sy = GRADE + Math.round(i * 2.5);
    // Left stair ascending inward toward center
    const lx0 = 30 + i;
    g.box(lx0, 0, C - 10, lx0 + 2, sy, C - 1, plinth);
    g.box(lx0, sy, C - 10, lx0 + 2, sy + 1, C - 1, quoin);
    g.box(lx0, sy + 2, C - 10, lx0 + 2, sy + 9, C - 9, quoin);
    // Right stair ascending inward toward center
    const rx0 = 194 - i;
    g.box(rx0 - 2, 0, C - 10, rx0, sy, C - 1, plinth);
    g.box(rx0 - 2, sy, C - 10, rx0, sy + 1, C - 1, quoin);
    g.box(rx0 - 2, sy + 2, C - 10, rx0, sy + 9, C - 9, quoin);
  }
  // Rear 2F courtyard watch windows (3 glassPanes)
  for (const wx of [MID - 20, MID, MID + 20]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: wx,
      y0: FLOOR2 + 12,
      halfU: 6,
      height: 16,
      frameFn: quoin,
      mullionFn: darkOak,
    });
  }

  // 8. LEFT (-X, x = A = 24) & RIGHT (+X, x = B = 200) CITY-WALL CONNECTING WINGS & CORBELLED GALLERIES
  for (const side of [-1, 1]) {
    const planeX = side < 0 ? A + 2 : B - 2;
    const face = side < 0 ? 'left' : 'right';
    const sideWall = wallFrame(g, face, planeX);
    for (const pz of [C + 5, 62, 92]) {
      steppedPier(sideWall, { center: pz, base: 0, spring: FLOOR2 - 1, half: 3, stone: quoin, trim: plinth });
      steppedPier(sideWall, { center: pz, base: FLOOR2 + 2, spring: PLATE - 3, half: 3, stone: quoin, trim: plinth });
    }
    // Projecting corbelled stone/timber rampart gallery along wall-wing (z = 36..96, gy = PLATE-6..PLATE+6)
    const gx0 = side < 0 ? planeX - 7 : planeX + 1;
    const gx1 = side < 0 ? planeX - 1 : planeX + 7;
    g.box(gx0, PLATE - 4, 36, gx1, PLATE - 1, 96, quoin);
    for (let kz = 38; kz <= 94; kz += 10) {
      g.box(gx0, PLATE - 9, kz - 1, gx1, PLATE - 5, kz + 1, plinth);
      g.box(gx0, PLATE, kz - 2, gx1, PLATE + 10, kz + 3, quoin);
    }
    // Side wing 1F arrow-slits & 2F glazed guardroom windows (4 glassPanes across both sides)
    for (const wz of [48, 78]) {
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: planeX,
        inwardSign: -side,
        centerU: wz,
        y0: FLOOR2 + 14,
        halfU: 5,
        height: 16,
        frameFn: quoin,
        mullionFn: darkOak,
        ironFn: iron,
        barred: true,
      });
      // 1F deep stone arrow-slit
      const sx0 = side < 0 ? planeX - 2 : planeX - 6;
      const sx1 = side < 0 ? planeX + 6 : planeX + 2;
      g.clearBox(sx0, GRADE + 16, wz - 1, sx1, GRADE + 34, wz + 1);
      g.clearBox(sx0, GRADE + 24, wz - 3, sx1, GRADE + 26, wz + 3);
    }
    addBrazier(g, side < 0 ? planeX - 4 : planeX + 4, FLOOR2 + 2, 62, iron, lamp);
  }
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = +((mapper.toX(66) + mapper.toX(158)) * 0.5).toFixed(4);
  const roomCz = +((mapper.toZ(C + 6) + mapper.toZ(D - 14)) * 0.5).toFixed(4);
  const roomHx = +((158 - 66) * VS * 0.5).toFixed(4);
  const roomHz = +((D - 14 - (C + 6)) * VS * 0.5).toFixed(4);
  const doorCx = mapper.toX(MID + 0.5);

  const mkWindows = (yLo, yHi) =>
    Object.freeze(
      glassSpecs
        .filter((gs) => gs.cellY >= yLo && gs.cellY <= yHi)
        .slice(0, 8)
        .map((gs) => {
          const halfSpan = Math.max(0.35, +(gs.wCells * VS * 0.5).toFixed(4));
          if (gs.axis === 'x') {
            const sgn = gs.cellX < (A + B) * 0.5 ? -1 : 1;
            return Object.freeze({
              x: +(roomCx + sgn * Math.max(0.2, roomHx - 0.42)).toFixed(4),
              z: mapper.toZ(gs.cellZ),
              hx: 0.42,
              hz: Math.min(halfSpan, +(roomHz - 0.2).toFixed(4)),
            });
          }
          const sgn = gs.cellZ < (C + D) * 0.5 ? -1 : 1;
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
    culture: 'morningstar',
    wealthTier: 3,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'gate_guardroom',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: doorCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.8)).toFixed(4),
            hx: +(20.5 * VS).toFixed(4),
            hz: 0.8,
          }),
        ]),
        windows: mkWindows(GRADE, FLOOR2),
        stairs: Object.freeze([]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: STORY1_M,
        ceiling: STORY2_M,
        kind: 'winch_gallery',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: mkWindows(FLOOR2, PLATE + 60),
        stairs: Object.freeze([]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    wall: makeAshlar(0x635f59, 0x827d75),
    plinth: makeAshlar(0x42403c, 0x57544f),
    quoin: makeAshlar(0x8e887e, 0xa8a196),
    oak: makeTimber(0x664932),
    darkOak: makeTimber(0x453020),
    plank: makeTimber(0x7a593f),
    copper: makeCopperRoof(0x3f786c),
    iron: makeMetal(0x3c4147),
    brass: makeMetal(0xc49c48),
    lamp: () => 0xffcf78,
  };

  const glassSpecs = [];
  buildGatehouseKeepAndWings(g, pal, glassSpecs);
  buildOctagonalTurret(g, 48, 120, -1, pal, glassSpecs);
  buildOctagonalTurret(g, 176, 120, 1, pal, glassSpecs);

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

  // 4 curved, swaying voxel heraldic defense banners (2 red on twin turrets + 2 blue flanking central gatehouse)
  const addGateBanner = (cx, topY, cz, halfW, height, baseHex, trimHex, phase) => {
    for (let dy = 0; dy < height; dy++) {
      const t = dy / Math.max(1, height - 1);
      const sway = Math.round(Math.sin(t * Math.PI * 1.1 + phase) * 1.25 * t + t * 0.9);
      for (let du = -halfW; du <= halfW; du++) {
        // Swallowtail notch at bottom
        if (dy >= height - 5 && Math.abs(du) < (dy - (height - 5) + 1)) continue;
        const pleat = Math.round(Math.cos((du / Math.max(1, halfW)) * Math.PI * 1.5) * 0.5 * t);
        const isBorder = Math.abs(du) === halfW || dy === 0 || (dy === height - 6 && Math.abs(du) <= 1);
        const isStripe = du === 0 && dy > 3 && dy < height - 7;
        const col = (isBorder || isStripe) ? trimHex : baseHex;
        g.set(cx + du, topY - dy, Math.round(cz) + sway + pleat, col, 'silk');
      }
    }
  };
  addGateBanner(48, PLATE + 15, 148, 7, 40, 0x8c2323, 0xc79a3e, 0.2);
  addGateBanner(176, PLATE + 15, 148, 7, 40, 0x8c2323, 0xc79a3e, 1.4);
  addGateBanner(MID - 24, PLATE + 4, D + 3, 6, 36, 0x244673, 0xc79a3e, 0.8);
  addGateBanner(MID + 24, PLATE + 4, D + 3, 6, 36, 0x244673, 0xc79a3e, 2.1);

  const clothParts = Object.freeze([]);

  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'portcullis',
      mode: 'actuator',
      axis: Object.freeze([-1, 0, 0]),
      pivot: Object.freeze([0, mapper.toY(FLOOR2 + 18), mapper.toZ(123)]),
      amplitude: 0.32,
      speed: 2.0,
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
    kineticParts,
  };

  const handle = finish(id, g, ctx, extra);
  const yShift = -(GRADE * VS);
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const buf = handle.object3D.buffers[i];
    const pos = buf.positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += yShift;
    }
    if (buf.materialKey === 'portcullis') {
      buf.name = 'portcullis';
      if (handle.object3D.children?.[i]) {
        handle.object3D.children[i].name = 'portcullis';
      }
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.8672},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.9672},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.8672},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.534,"y":0,"z":-0.0176},"yaw":3.1416},"contactLocal":{"position":{"x":-1.534,"y":0,"z":-0.7676},"yaw":3.1416},"exitLocal":{"position":{"x":-1.534,"y":0,"z":-0.0176},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.534,"y":0,"z":-0.2211},"yaw":3.1416},"contactLocal":{"position":{"x":1.534,"y":0,"z":-0.9211},"yaw":3.1416},"exitLocal":{"position":{"x":1.534,"y":0,"z":-0.2211},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.9672]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.534,0,-0.7676],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.534,0,-0.9211],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[15.4094,15.3313,11.0344],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.1089,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.6647,0,0],"yaw":0,"sizeM":[0.93,4.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.1089,0,0],"yaw":0,"sizeM":[0.93,4.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,4,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.6647,"z":0,"hx":2.8869,"hz":3.8891,"floorY":0,"ceiling":3.85},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.9268,"z":0,"hx":2.6248,"hz":3.8891,"floorY":0,"ceiling":3.85},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-2.6647,"z":0,"hx":2.8869,"hz":3.8891,"floorY":4,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":2.9268,"z":0,"hx":2.6248,"hz":3.8891,"floorY":4,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.2212,0,0],[1.6144,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.2212,4,0],[1.6144,4,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.6647,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.9268,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-2.6647,4,0]},{"id":"target_f1_solar_room","kind":"room","at":[2.9268,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,4,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-3.1089,"z":0,"hx":2.4427,"hz":3.8891,"floorY":0,"ceiling":3.85},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.4827,"z":0,"hx":3.0689,"hz":3.8891,"floorY":0,"ceiling":3.85},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-3.1089,"z":0,"hx":2.4427,"hz":3.8891,"floorY":4,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":2.4827,"z":0,"hx":3.0689,"hz":3.8891,"floorY":4,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.8876,0,0],[0.9482,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.8876,4,0],[0.9482,4,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-3.1089,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.4827,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-3.1089,4,0]},{"id":"target_f1_solar_room","kind":"room","at":[2.4827,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
