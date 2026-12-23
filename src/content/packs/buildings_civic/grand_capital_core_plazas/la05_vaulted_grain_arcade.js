/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la05_vaulted_grain_arcade.js
 * Session 4 LA05 Batch A - Dawn Crown Vaulted Grain Arcade (`c9_cap_dc_vaulted_grain_arcade`).
 *
 * V3 Mastercraft 2-story capital market hall (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Front Plaza Arcade: triple vaulted stone trading arches with gilded wheat-sheaf keystones,
 *   striped market awnings, 2F cantilevered grain-weighing timber gallery, 6 merchant banners (`clothParts = 6`),
 *   and warm hanging arcade lanterns (`emissive_lamp`).
 * - Rear Service Yard: tall grain-wagon loading archway with grounded apron, 2F projecting sack-hoist pulley beam,
 *   stepped buttresses, iron-barred ventilation windows, and rain downspouts.
 * - Walkable 2 Stories: 1F open grain trading arcade hall & 2F dry-grain storage and ledger gallery with stairs,
 *   flanked by arched/louvered side windows, terracotta roof skylight dormers, and real glazing (`glassPanes >= 16`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  strand,
  lockRoof,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_dc_vaulted_grain_arcade';

const VS = 1 / 16; // 0.0625m (building civic lattice)
const GRADE = 14; // -0.875m slope-ready foundation depth
const FLOOR2 = 62; // Story 1 ceiling / Story 2 slab top (48 cells = 3.00m)
const PLATE = 108; // Eave wall plate (Story 2 height = 46 cells = 2.875m)

// Main 2-story grain arcade wall envelope
const A = 24;
const B = 182;
const C = 24;
const D = 126;
const MID = Math.floor((A + B) / 2); // 103

const GRID_W = 206;
const GRID_H = 160;
const GRID_D = 152;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(6); // 3.0m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(6); // 2.875m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(30 * VS).toFixed(5),
    height: +(36 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 30,
    heightCells: 36,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 9) * VS).toFixed(5),
    +((D - C - 9) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'grain_trading_arcade',
      name: '开放式谷物交易拱廊厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'market_arcade',
    }),
    Object.freeze({
      id: 'dry_grain_loft_gallery',
      name: '通风干粮储存与账房回廊',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'grain_loft',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'vaulted_grain_arcade',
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

function makeTerracotta(hex) {
  const base = paint('tile', hex);
  return (x, y, z) => base(x, y, z);
}

function makeMetal(hex) {
  const base = paint('metal', hex);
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
  halfU = 7,
  height = 18,
  frameFn,
  mullionFn,
  ironFn,
  barred = false,
  louvered = false,
  arched = false,
  tint = 0x9fc2d0,
}) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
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
    if (arched) {
      g.box(u0 - 1, y1 + 3, oMin, u1 + 1, y1 + 4, oMax, frameFn);
      g.box(centerU - 1, y1 + 2, oMin, centerU + 1, y1 + 5, oMax, frameFn);
    }
    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: wallOuter + inwardSign * 2.4 + 0.5,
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
    if (louvered) {
      // Decorative timber vent slats along upper third for dry-grain ventilation
      for (let ly = y1 - 5; ly <= y1 - 1; ly += 2) {
        g.box(wallOuter, ly, u0, wallOuter, ly, u1, mullionFn);
      }
    }
    if (arched) {
      g.box(oMin, y1 + 3, u0 - 1, oMax, y1 + 4, u1 + 1, frameFn);
      g.box(oMin, y1 + 2, centerU - 1, oMax, y1 + 5, centerU + 1, frameFn);
    }
    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 2.4 + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height,
      tint,
    });
  }
}

function addLantern(g, x, y, z, iron, lamp) {
  g.box(x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, iron, 'forged_metal');
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, lamp, 'emissive_lamp');
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, iron, 'forged_metal');
}

function buildStripedAwning(g, x0, x1, zWall, outSign, yTop, pal) {
  const { awningGold, awningCream, iron } = pal;
  const depth = 10;
  for (let d = 1; d <= depth; d += 1) {
    const z = zWall + outSign * d;
    const y = yTop - Math.floor(d * 0.55);
    for (let x = x0; x <= x1; x += 1) {
      const stripe = Math.floor((x - x0) / 4) % 2 === 0 ? awningGold : awningCream;
      g.set(x, y, z, stripe);
      g.set(x, y + 1, z, stripe);
      if (d === depth && ((x - x0) % 4 === 1 || (x - x0) % 4 === 2)) {
        g.set(x, y - 1, z, stripe);
      }
    }
  }
  for (const sx of [x0 + 2, x1 - 2]) {
    strand(
      g,
      [
        [sx, yTop - 9, zWall + outSign],
        [sx, yTop - 5, zWall + outSign * (depth - 1)],
      ],
      iron,
      0.8,
      'forged_metal'
    );
  }
}

function buildGrainArcadeHall(g, pal, glassSpecs) {
  const { wall, plinth, quoin, oak, darkOak, plank, roof, iron, brass, lamp } = pal;

  // 1. Deep slope-ready stone foundation (gy = 0..GRADE) & 2-story masonry shell
  g.box(A - 2, 0, C - 2, B + 2, GRADE - 1, D + 2, plinth);
  g.box(A, GRADE, C, B, PLATE, D, wall);
  g.clearBox(A + 6, GRADE, C + 6, B - 6, PLATE, D - 6);

  // 2. Real 2-story walkable interior slabs, interior stone/timber piers & staircase
  g.box(A + 6, GRADE - 2, C + 6, B - 6, GRADE - 1, D - 6, plinth);
  g.box(A + 6, FLOOR2 - 2, C + 6, B - 6, FLOOR2, D - 6, plank);

  for (const cx of [76, 130]) {
    for (const cz of [54, 96]) {
      g.box(cx - 2, GRADE, cz - 2, cx + 2, PLATE, cz + 2, quoin);
    }
    g.box(cx - 2, FLOOR2 - 4, C + 6, cx + 2, FLOOR2 - 3, D - 6, darkOak);
  }

  // Interior timber staircase (Story 1 -> Story 2 along East wall x = 162..174, z = 44..92)
  g.clearBox(161, FLOOR2 - 3, 42, 175, FLOOR2 + 2, 94);
  for (let i = 0; i < 24; i += 1) {
    const sy = GRADE + i * 2;
    const sz = 46 + i * 2;
    g.box(162, sy, sz, 174, sy + 1, sz + 2, oak);
  }

  // 3. Continuous projecting stone stringcourses & corbelled eave cornices around all 4 facades
  for (const by of [GRADE, FLOOR2 - 2, PLATE - 4]) {
    const proj = by === PLATE - 4 ? 3 : 2;
    g.box(A - proj, by, C - proj, B + proj, by + 2, C + 1, quoin);
    g.box(A - proj, by, D - 1, B + proj, by + 2, D + proj, quoin);
    g.box(A - proj, by, C - proj, A + 1, by + 2, D + proj, quoin);
    g.box(B - 1, by, C - proj, B + proj, by + 2, D + proj, quoin);
  }

  // 4. FRONT FACADE (+Z, z = D = 126): Triple vaulted trading arches, wheat-sheaf keystones, striped awnings & 2F weighing gallery
  const frontWall = wallFrame(g, 'front', D);
  for (const px of [A + 4, 76, 130, B - 4]) {
    steppedPier(frontWall, { center: px, base: 0, spring: FLOOR2 - 2, half: 4, stone: quoin, trim: plinth });
    steppedPier(frontWall, { center: px, base: FLOOR2 + 2, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });
  }
  // Triple open vaulted stone trading arches (centers x = 52, 103, 154)
  for (const ax of [52, MID, 154]) {
    const halfW = ax === MID ? 15 : 13;
    g.box(ax - halfW - 2, 0, D - 6, ax + halfW + 2, GRADE - 1, D + 5, quoin);
    g.clearBox(ax - halfW, GRADE, D - 7, ax + halfW, GRADE + 36, D + 6);
    archRing(frontWall, {
      center: ax,
      spring: GRADE + 22,
      radius: halfW,
      thickness: 4,
      depth: 6,
      stone: quoin,
      joint: 0x6b6154,
      key: brass,
    });
    // Gilded wheat-sheaf relief medallion crowning each arch keystone
    g.box(ax - 2, GRADE + 38, D + 2, ax + 2, GRADE + 44, D + 4, brass, 'forged_metal');
  }
  // Striped market awnings over the left & right arcade bays
  buildStripedAwning(g, 34, 70, D, 1, FLOOR2 - 4, pal);
  buildStripedAwning(g, 136, 172, D, 1, FLOOR2 - 4, pal);

  // 2F Cantilevered Grain-Weighing Timber Gallery (x = 72..134, gy = FLOOR2..FLOOR2+34, z = D+1..D+10)
  g.box(72, FLOOR2 - 1, D + 1, 134, FLOOR2 + 1, D + 10, oak);
  for (let bx = 76; bx <= 130; bx += 18) {
    g.box(bx - 1, FLOOR2 - 6, D + 1, bx + 1, FLOOR2 - 2, D + 5, darkOak);
    g.box(bx - 1, FLOOR2 - 3, D + 5, bx + 1, FLOOR2 - 2, D + 9, darkOak);
    g.box(bx - 1, FLOOR2 + 2, D + 8, bx + 1, FLOOR2 + 34, D + 10, darkOak);
  }
  g.box(72, FLOOR2 + 11, D + 8, 134, FLOOR2 + 12, D + 10, oak);
  for (let rx = 74; rx <= 132; rx += 4) {
    g.box(rx, FLOOR2 + 2, D + 9, rx, FLOOR2 + 10, D + 9, darkOak);
  }
  g.box(72, FLOOR2 + 33, D + 1, 134, FLOOR2 + 35, D + 10, oak);
  // Central projecting grain-weighing scale beam & hanging brass pan
  g.box(MID - 1, FLOOR2 + 30, D + 10, MID + 1, FLOOR2 + 32, D + 16, darkOak);
  g.box(MID - 5, FLOOR2 + 26, D + 14, MID + 5, FLOOR2 + 27, D + 15, brass, 'forged_metal');

  // Front lanterns & 6 iron banner poles (4 on front piers + 2 on rear piers for clothParts = 6)
  addLantern(g, 76, GRADE + 30, D + 6, iron, lamp);
  addLantern(g, 130, GRADE + 30, D + 6, iron, lamp);
  for (const fx of [A + 4, 76, 130, B - 4]) {
    g.box(fx - 1, PLATE - 10, D + 2, fx + 1, PLATE - 9, D + 11, iron, 'forged_metal');
  }
  // Front 2F windows (3 glassPanes)
  for (const wx of [52, MID, 154]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: wx,
      y0: FLOOR2 + 10,
      halfU: 8,
      height: 18,
      frameFn: quoin,
      mullionFn: darkOak,
      arched: true,
    });
  }

  // 5. REAR FACADE (-Z, z = C = 24): Grain-wagon loading arch, 2F sack-hoist pulley beam, stepped piers & barred vent windows
  const rearWall = wallFrame(g, 'rear', C);
  for (const px of [A + 4, 74, 132, B - 4]) {
    steppedPier(rearWall, { center: px, base: 0, spring: FLOOR2 - 2, half: 4, stone: quoin, trim: plinth });
    steppedPier(rearWall, { center: px, base: FLOOR2 + 2, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });
  }
  // Grain-wagon loading archway + grounded stone unloading apron
  g.box(MID - 17, 0, C - 10, MID + 17, GRADE - 1, C + 4, quoin);
  g.clearBox(MID - 14, GRADE, C - 5, MID + 14, GRADE + 36, C + 7);
  archRing(rearWall, {
    center: MID,
    spring: GRADE + 22,
    radius: 14,
    thickness: 4,
    depth: 6,
    stone: quoin,
    joint: 0x6b6154,
    key: brass,
  });
  // 2F Projecting Sack-Hoist Pulley Beam & Iron Chain (MID, gy = PLATE - 8, projecting to z = C - 13)
  g.box(MID - 2, PLATE - 8, C - 13, MID + 2, PLATE - 4, C + 3, darkOak);
  strand(g, [[MID, PLATE - 18, C - 1], [MID, PLATE - 8, C - 10]], darkOak, 1.5);
  g.box(MID - 2, PLATE - 15, C - 12, MID + 2, PLATE - 9, C - 9, iron, 'forged_metal');
  g.box(MID, FLOOR2 + 14, C - 10, MID, PLATE - 15, C - 10, iron, 'forged_metal');

  // Rear iron downspouts & 2 rear banner poles (completing clothParts = 6)
  for (const dx of [A + 11, B - 11]) {
    g.box(dx - 1, GRADE, C - 3, dx + 1, PLATE - 3, C - 1, iron, 'forged_metal');
    g.box(dx - 2, PLATE - 6, C - 4, dx + 2, PLATE - 2, C - 1, iron, 'forged_metal');
  }
  for (const fx of [74, 132]) {
    g.box(fx - 1, PLATE - 10, C - 11, fx + 1, PLATE - 9, C - 2, iron, 'forged_metal');
  }
  // Rear 1F & 2F iron-barred ventilation windows (5 glassPanes)
  for (const wx of [50, 156]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: wx,
      y0: GRADE + 18,
      halfU: 7,
      height: 18,
      frameFn: quoin,
      mullionFn: darkOak,
      ironFn: iron,
      barred: true,
    });
  }
  for (const wx of [50, MID, 156]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: wx,
      y0: FLOOR2 + 12,
      halfU: 7,
      height: 18,
      frameFn: quoin,
      mullionFn: darkOak,
      ironFn: iron,
      barred: true,
    });
  }

  // 6. LEFT (-X, x = A = 24) & RIGHT (+X, x = B = 182) FACADES: Stepped piers, corbels, arched 1F & louvered 2F windows
  for (const side of [-1, 1]) {
    const planeX = side < 0 ? A : B;
    const face = side < 0 ? 'left' : 'right';
    const inSign = -side;
    const wf = wallFrame(g, face, planeX);
    for (const pz of [C + 4, 58, 92, D - 4]) {
      steppedPier(wf, { center: pz, base: 0, spring: FLOOR2 - 2, half: 3, stone: quoin, trim: plinth });
      steppedPier(wf, { center: pz, base: FLOOR2 + 2, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });
    }
    // Rhythmic stone corbel brackets under the eave cornice
    const cx0 = side < 0 ? planeX - 4 : planeX + 1;
    const cx1 = side < 0 ? planeX - 1 : planeX + 4;
    for (let kz = C + 12; kz <= D - 12; kz += 12) {
      g.box(cx0, PLATE - 8, kz - 1, cx1, PLATE - 5, kz + 1, plinth);
    }
    // Deep arched 1F windows & timber-louvered 2F windows (6 per side = 12 glassPanes)
    for (const wz of [41, 75, 109]) {
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: planeX,
        inwardSign: inSign,
        centerU: wz,
        y0: GRADE + 14,
        halfU: 7,
        height: 20,
        frameFn: quoin,
        mullionFn: darkOak,
        arched: true,
      });
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: planeX,
        inwardSign: inSign,
        centerU: wz,
        y0: FLOOR2 + 12,
        halfU: 7,
        height: 18,
        frameFn: quoin,
        mullionFn: darkOak,
        louvered: true,
      });
    }
    addLantern(g, planeX + side * 5, GRADE + 32, 58, iron, lamp);
    addLantern(g, planeX + side * 5, GRADE + 32, 92, iron, lamp);
  }

  // 7. Dual-Slope Warm Terracotta Tiled Roof with 4 Skylight Dormers (2 Front + 2 Rear = +4 glassPanes -> 24 total!)
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D,
    plate: PLATE,
    rise: 34,
    hip: false,
    kick: 2,
    sag: 0,
    cover: roof,
    wall,
    over: 6,
  });
  // Terracotta & brass ridge crest
  const midZ = Math.floor((C + D) / 2);
  g.box(A - 4, PLATE + 35, midZ - 1, B + 4, PLATE + 38, midZ + 1, brass, 'forged_metal');

  for (const dz of [D, C]) {
    const outDir = dz === D ? 1 : -1;
    for (const dx of [64, 142]) {
      const z0 = outDir > 0 ? dz - 12 : dz - 1;
      const z1 = outDir > 0 ? dz + 1 : dz + 12;
      g.box(dx - 8, PLATE + 5, z0, dx + 8, PLATE + 21, z1, oak);
      g.clearBox(dx - 5, PLATE + 8, z0 - outDir, dx + 5, PLATE + 18, z1 + outDir);
      const faceZ = outDir > 0 ? dz : dz;
      g.box(dx, PLATE + 8, faceZ, dx, PLATE + 18, faceZ, darkOak);
      g.box(dx - 5, PLATE + 13, faceZ, dx + 5, PLATE + 13, faceZ, darkOak);
      for (let dy = 0; dy <= 7; dy += 1) {
        g.box(dx - 9 + dy, PLATE + 21 + dy, z0 - 1, dx + 9 - dy, PLATE + 22 + dy, z1 + 1, roof);
      }
      glassSpecs.push({
        axis: 'z',
        cellX: dx + 0.5,
        cellY: PLATE + 13,
        cellZ: faceZ - outDir * 1.2 + 0.5,
        wCells: 11,
        hCells: 11,
        tint: 0x9fc2d0,
      });
    }
  }
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = +((mapper.toX(A + 6) + mapper.toX(B - 6)) * 0.5).toFixed(4);
  const roomCz = +((mapper.toZ(C + 6) + mapper.toZ(D - 6)) * 0.5).toFixed(4);
  const roomHx = +((B - A - 12) * VS * 0.5).toFixed(4);
  const roomHz = +((D - C - 12) * VS * 0.5).toFixed(4);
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
    culture: 'dawn_crown',
    wealthTier: 3,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'market_arcade',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: doorCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.8)).toFixed(4),
            hx: +(15 * VS).toFixed(4),
            hz: 0.8,
          }),
        ]),
        windows: mkWindows(GRADE, FLOOR2),
        stairs: Object.freeze([
          Object.freeze({
            x: mapper.toX(168),
            z: mapper.toZ(69),
            hx: +(6.5 * VS).toFixed(4),
            hz: +(24 * VS).toFixed(4),
            landing: 'south',
          }),
        ]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: STORY1_M,
        ceiling: STORY2_M,
        kind: 'grain_loft',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: mkWindows(FLOOR2, PLATE + 26),
        stairs: Object.freeze([
          Object.freeze({
            x: mapper.toX(168),
            z: mapper.toZ(69),
            hx: +(6.5 * VS).toFixed(4),
            hz: +(24 * VS).toFixed(4),
            landing: 'north',
          }),
        ]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    wall: makeAshlar(0x8c7d68, 0xb8a68c),
    plinth: makeAshlar(0x574e42, 0x736859),
    quoin: makeAshlar(0xb5a48a, 0xd4c3a7),
    oak: makeTimber(0x755134),
    darkOak: makeTimber(0x4d331f),
    plank: makeTimber(0x8c6645),
    roof: makeTerracotta(0xa34b34),
    iron: makeMetal(0x3a3f45),
    brass: makeMetal(0xcfa54a),
    awningGold: 0xc98a2e,
    awningCream: 0xefe3c8,
    lamp: () => 0xffd785,
  };

  const glassSpecs = [];
  buildGrainArcadeHall(g, pal, glassSpecs);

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
        opacity: 0.35,
      })
    )
  );

  // 6 harvest & merchant guild banners (4 front piers + 2 rear piers)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 4), mapper.toY(PLATE - 24), mapper.toZ(D + 9.5)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0xc2872b,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(76), mapper.toY(PLATE - 24), mapper.toZ(D + 9.5)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0x993028,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(130), mapper.toY(PLATE - 24), mapper.toZ(D + 9.5)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0x993028,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.7,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 4), mapper.toY(PLATE - 24), mapper.toZ(D + 9.5)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0xc2872b,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(74), mapper.toY(PLATE - 24), mapper.toZ(C - 9.5)]),
      size: Object.freeze([0.85, 2.2]),
      tint: 0xc2872b,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(132), mapper.toY(PLATE - 24), mapper.toZ(C - 9.5)]),
      size: Object.freeze([0.85, 2.2]),
      tint: 0xc2872b,
      pin: 'top',
      amplitude: 0.11,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.975},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.875},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.9619,"y":0.9,"z":0.205},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9619,"y":0.9,"z":-0.495},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9619,"y":0.9,"z":0.205},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1222,"y":0,"z":-0.0425},"yaw":3.1416},"contactLocal":{"position":{"x":1.1222,"y":0,"z":-0.7425},"yaw":3.1416},"exitLocal":{"position":{"x":1.1222,"y":0,"z":-0.0425},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.975]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.9619,0.9,-0.495]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1222,0,-0.7425],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.4876,9.9875,9.05],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2743,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.9494,0,0],"yaw":0,"sizeM":[0.93,3.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.2743,0,0],"yaw":0,"sizeM":[0.93,3.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.9494,"z":0,"hx":2.1119,"hz":3.135,"floorY":0,"ceiling":2.85},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.1519,"z":0,"hx":1.9094,"hz":3.135,"floorY":0,"ceiling":2.85},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-1.9494,"z":0,"hx":2.1119,"hz":3.135,"floorY":3,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.1519,"z":0,"hx":1.9094,"hz":3.135,"floorY":3,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.8934,0,0],[1.1972,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-0.8934,3,0],[1.1972,3,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.9494,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.1519,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-1.9494,3,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.1519,3,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.2743,"z":0,"hx":1.787,"hz":3.135,"floorY":0,"ceiling":2.85},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.827,"z":0,"hx":2.2344,"hz":3.135,"floorY":0,"ceiling":2.85},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.2743,"z":0,"hx":1.787,"hz":3.135,"floorY":3,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":1.827,"z":0,"hx":2.2344,"hz":3.135,"floorY":3,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.3808,0,0],[0.7098,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.3808,3,0],[0.7098,3,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.2743,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.827,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.2743,3,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[1.827,3,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
  }
  return handle;
}
export const buildVisual = build;
