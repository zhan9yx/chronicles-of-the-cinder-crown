/**
 * @file src/content/packs/buildings_civic/la04_wrought_iron_merchant_sign_archway.js
 * Session 4 LA04 Batch B - Wrought-Iron Merchant Sign Archway & Showcase Arcade (`c5_civ_wrought_iron_merchant_sign_archway`).
 *
 * V3 Mastercraft 1-story commercial street archway (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Central Open Avenue Archway: unobstructed wide thoroughfare spanned by a 3D wrought-iron scrollwork truss,
 *   double-tiered gilded merchant signboard plaques, and central heraldic clock crest crown.
 * - Flanking East & West Showcase Arcade Pavilions: 100% grounded to gy = 0 with arched stone vitrine bays,
 *   striped market awnings, verdigris copper-tiled eaves, corbelled brackets, warm hanging lanterns (`emissive_lamp`),
 *   merchant guild banners (`clothParts = 4`), and real through-wall showcase glazing (`glassPanes = 14`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  strand,
  lockRoof,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_civ_wrought_iron_merchant_sign_archway';

const VS = 1 / 16; // 0.0625m (building civic lattice)
const GRADE = 14; // -0.875m slope-ready foundation depth
const PLATE = 84; // Flanking pavilion eave plate (70 cells = 4.375m)

// Overall archway + flanking pavilions envelope
const A = 20;
const B = 204;
const C = 22;
const D = 102;
const MID = Math.floor((A + B) / 2); // 112

const GRID_W = 224;
const GRID_H = 158;
const GRID_D = 124;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(6); // 4.375m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(72 * VS).toFixed(5),
    height: +(62 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 72,
    heightCells: 62,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 9) * VS).toFixed(5),
    +((D - C - 9) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'merchant_archway_arcade',
      name: '商业大道主拱连廊与双侧橱窗展亭',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'merchant_arcade',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'wrought_iron_merchant_sign_archway',
  category: 'building',
  stories: 1,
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

function makeCopperTile(hex) {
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

function cutShowcaseWindow(g, glassSpecs, {
  axis,
  wallOuter,
  inwardSign,
  centerU,
  y0,
  halfU = 9,
  height = 28,
  frameFn,
  mullionFn,
  tint = 0x9ec8dc,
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
    g.box(u0 - 2, y0 - 3, oMin, u1 + 2, y0 - 1, oMax, frameFn);
    g.box(u0 - 2, y1 + 1, oMin, u1 + 2, y1 + 3, oMax, frameFn);
    g.box(u0 - 2, y0, jMin, u0 - 1, y1, jMax, frameFn);
    g.box(u1 + 1, y0, jMin, u1 + 2, y1, jMax, frameFn);
    // Double vertical mullions & upper transom bar for merchant vitrine
    g.box(centerU - Math.floor(halfU * 0.45), y0, mullionPlane, centerU - Math.floor(halfU * 0.45), y1, mullionPlane, mullionFn);
    g.box(centerU + Math.floor(halfU * 0.45), y0, mullionPlane, centerU + Math.floor(halfU * 0.45), y1, mullionPlane, mullionFn);
    g.box(u0, y0 + Math.floor(height * 0.68), mullionPlane, u1, y0 + Math.floor(height * 0.68), mullionPlane, mullionFn);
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
    g.box(oMin, y0 - 3, u0 - 2, oMax, y0 - 1, u1 + 2, frameFn);
    g.box(oMin, y1 + 1, u0 - 2, oMax, y1 + 3, u1 + 2, frameFn);
    g.box(jMin, y0, u0 - 2, jMax, y1, u0 - 1, frameFn);
    g.box(jMin, y0, u1 + 1, jMax, y1, u1 + 2, frameFn);
    g.box(mullionPlane, y0, centerU - Math.floor(halfU * 0.45), mullionPlane, y1, centerU - Math.floor(halfU * 0.45), mullionFn);
    g.box(mullionPlane, y0, centerU + Math.floor(halfU * 0.45), mullionPlane, y1, centerU + Math.floor(halfU * 0.45), mullionFn);
    g.box(mullionPlane, y0 + Math.floor(height * 0.68), u0, mullionPlane, y0 + Math.floor(height * 0.68), u1, mullionFn);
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

function addHangingLantern(g, x, y, z, iron, lamp) {
  g.box(x, y + 4, z, x, y + 8, z, iron, 'forged_metal');
  g.box(x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, iron, 'forged_metal');
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, lamp, 'emissive_lamp');
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, iron, 'forged_metal');
}

function buildStripedAwning(g, x0, x1, zWall, outSign, yTop, pal) {
  const { awningRed, awningCream, iron } = pal;
  const depth = 10;
  for (let d = 1; d <= depth; d += 1) {
    const z = zWall + outSign * d;
    const y = yTop - Math.floor(d * 0.55);
    for (let x = x0; x <= x1; x += 1) {
      const stripe = Math.floor((x - x0) / 4) % 2 === 0 ? awningRed : awningCream;
      g.set(x, y, z, stripe);
      g.set(x, y + 1, z, stripe);
      if (d === depth && ((x - x0) % 4 === 1 || (x - x0) % 4 === 2)) {
        g.set(x, y - 1, z, stripe);
      }
    }
  }
  // Forged-iron diagonal awning support struts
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

function buildWroughtIronTrussAndSignboard(g, pal) {
  const { iron, brass, gold, darkOak, lamp } = pal;

  // 1. Twin 3D Arched Wrought-Iron Lattice Truss Ribs spanning central avenue (x = 74..150, z = 44 & z = 80)
  const archR = 38;
  const archSpring = 64;
  for (const tz of [44, 80]) {
    for (let dx = -archR; dx <= archR; dx += 1) {
      const yInner = archSpring + Math.round(Math.sqrt(Math.max(0, archR * archR - dx * dx)) * 0.55);
      const yOuter = yInner + 14;
      const gx = MID + dx;
      // Lower & upper forged-iron arch chords
      g.box(gx, yInner, tz - 1, gx, yInner + 2, tz + 1, iron, 'forged_metal');
      g.box(gx, yOuter, tz - 1, gx, yOuter + 2, tz + 1, iron, 'forged_metal');
      // Vertical & diagonal lattice scrollwork web
      if (Math.abs(dx) % 6 === 0) {
        g.box(gx, yInner + 2, tz, gx, yOuter, tz, iron, 'forged_metal');
      }
      if (Math.abs(dx) % 12 === 3) {
        g.box(gx, yInner + 6, tz, gx, yInner + 8, tz, brass, 'forged_metal');
      }
    }
    // Horizontal upper wrought-iron truss chord & scrolled spandrels (gy = 104..116)
    g.box(72, 106, tz - 2, 152, 108, tz + 2, iron, 'forged_metal');
    g.box(74, 114, tz - 1, 150, 116, tz + 1, brass, 'forged_metal');
    for (let sx = 76; sx <= 148; sx += 8) {
      g.box(sx, 108, tz, sx + 1, 114, tz, iron, 'forged_metal');
    }
  }

  // Transverse iron purlins & X-braces uniting the front & rear truss ribs into a rigid 3D canopy
  for (const px of [82, 96, 112, 128, 142]) {
    g.box(px - 1, 106, 44, px + 1, 108, 80, iron, 'forged_metal');
    g.box(px, 114, 44, px, 116, 80, iron, 'forged_metal');
  }
  strand(g, [[82, 107, 45], [112, 107, 79]], iron, 0.8, 'forged_metal');
  strand(g, [[112, 107, 45], [82, 107, 79]], iron, 0.8, 'forged_metal');
  strand(g, [[112, 107, 45], [142, 107, 79]], iron, 0.8, 'forged_metal');
  strand(g, [[142, 107, 45], [112, 107, 79]], iron, 0.8, 'forged_metal');

  // 2. Double-Tiered Gilded Merchant Signboard Plaques (双层镀金商号牌匾) on Front (z = 82..86) & Rear (z = 38..42)
  for (const sz of [39, 85]) {
    const outDir = sz > 62 ? 1 : -1;
    // Lower primary merchant plaque (x = 84..140, gy = 92..106)
    g.box(84, 92, sz - 1, 140, 106, sz + 1, darkOak);
    g.box(83, 91, sz - 1, 141, 92, sz + 1, gold, 'forged_metal');
    g.box(83, 106, sz - 1, 141, 107, sz + 1, gold, 'forged_metal');
    g.box(83, 92, sz - 1, 84, 106, sz + 1, gold, 'forged_metal');
    g.box(140, 92, sz - 1, 141, 106, sz + 1, gold, 'forged_metal');
    // Embossed gilded merchant glyph bars across signboard face
    for (let gx = 90; gx <= 134; gx += 6) {
      g.box(gx, 96, sz + outDir, gx + 3, 102, sz + outDir * 2, gold, 'forged_metal');
    }
    // Upper secondary gilt banner frieze (x = 92..132, gy = 110..120)
    g.box(92, 110, sz - 1, 132, 120, sz + 1, darkOak);
    g.box(91, 109, sz - 1, 133, 110, sz + 1, brass, 'forged_metal');
    g.box(91, 120, sz - 1, 133, 121, sz + 1, brass, 'forged_metal');
    for (let gx = 98; gx <= 126; gx += 7) {
      g.box(gx, 113, sz + outDir, gx + 3, 117, sz + outDir * 2, gold, 'forged_metal');
    }
  }

  // 3. Central Heraldic Clock & Crest Crown (中央钟饰纹章顶冠, x = 100..124, gy = 122..150, z = 54..70)
  const cy = 132;
  for (let dx = -11; dx <= 11; dx += 1) {
    for (let dy = -11; dy <= 11; dy += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= 11.2) {
        for (let z = 56; z <= 68; z += 1) {
          if (r >= 9.0) {
            g.set(MID + dx, cy + dy, z, gold(MID + dx, cy + dy, z), 'forged_metal');
          } else if (z === 56 || z === 68) {
            // Cream dial face with gilded hands
            g.set(MID + dx, cy + dy, z, 0xf0e7d0);
          } else {
            g.set(MID + dx, cy + dy, z, darkOak(MID + dx, cy + dy, z));
          }
        }
      }
    }
  }
  // Clock hands on both front & rear faces
  for (const cz of [55, 69]) {
    g.box(MID, cy, cz, MID, cy + 7, cz, iron, 'forged_metal');
    g.box(MID, cy, cz, MID + 5, cy, cz, iron, 'forged_metal');
  }
  // Ornate wrought-iron crest spire finial crowning the clock
  g.box(MID - 2, 143, 60, MID + 2, 147, 64, gold, 'forged_metal');
  g.box(MID - 1, 148, 61, MID + 1, 155, 63, iron, 'forged_metal');

  // Hanging warm street lanterns suspended beneath the central archway
  addHangingLantern(g, MID - 24, 72, 62, iron, lamp);
  addHangingLantern(g, MID + 24, 72, 62, iron, lamp);
}

function buildFlankingShowcasePavilions(g, pal, glassSpecs) {
  const { wall, plinth, quoin, oak, darkOak, plank, copperRoof, iron, brass, lamp } = pal;

  // Paved central avenue bed grounded to gy = 0 (open sky-clear walkthrough from gy = GRADE upward)
  g.box(72, 0, C - 4, 152, GRADE - 1, D + 4, plinth);
  g.box(74, GRADE - 1, C - 4, 150, GRADE - 1, D + 4, quoin);

  // Build symmetric West (x = 20..74) and East (x = 150..204) Merchant Showcase Arcade Pavilions
  const pavilions = [
    { x0: A, x1: 74, outerSide: -1, midX: 47 },
    { x0: 150, x1: B, outerSide: 1, midX: 177 },
  ];

  for (const pav of pavilions) {
    const { x0, x1, outerSide, midX } = pav;

    // 1. Solid stone foundation grounded to gy = 0 & 1-story showcase pavilion shell
    g.box(x0 - 2, 0, C - 2, x1 + 2, GRADE - 1, D + 2, plinth);
    g.box(x0, GRADE, C, x1, PLATE, D, wall);
    g.clearBox(x0 + 6, GRADE, C + 6, x1 - 6, PLATE - 2, D - 6);
    g.box(x0 + 6, GRADE - 2, C + 6, x1 - 6, GRADE - 1, D - 6, plank);

    // Projecting stone stringcourses & corbelled copper-eave cornice
    for (const by of [GRADE, GRADE + 16, PLATE - 5]) {
      const proj = by === PLATE - 5 ? 3 : 2;
      g.box(x0 - proj, by, C - proj, x1 + proj, by + 2, C + 1, quoin);
      g.box(x0 - proj, by, D - 1, x1 + proj, by + 2, D + proj, quoin);
      g.box(x0 - proj, by, C - proj, x0 + 1, by + 2, D + proj, quoin);
      g.box(x1 - 1, by, C - proj, x1 + proj, by + 2, D + proj, quoin);
    }

    // 2. Front (+Z, z = D) & Rear (-Z, z = C) arched showcase bays, stepped piers & striped awnings
    for (const face of ['front', 'rear']) {
      const zPlane = face === 'front' ? D : C;
      const inSign = face === 'front' ? -1 : 1;
      const outSign = -inSign;
      const wf = wallFrame(g, face, zPlane);
      steppedPier(wf, { center: x0 + 4, base: 0, spring: PLATE - 5, half: 4, stone: quoin, trim: plinth });
      steppedPier(wf, { center: x1 - 4, base: 0, spring: PLATE - 5, half: 4, stone: quoin, trim: plinth });

      // Wide arched stone vitrine window (4 glassPanes across 2 pavilions x 2 faces)
      cutShowcaseWindow(g, glassSpecs, {
        axis: 'z',
        wallOuter: zPlane,
        inwardSign: inSign,
        centerU: midX,
        y0: GRADE + 18,
        halfU: 13,
        height: 30,
        frameFn: quoin,
        mullionFn: darkOak,
      });
      archRing(wf, {
        center: midX,
        spring: GRADE + 42,
        radius: 13,
        thickness: 4,
        depth: 5,
        stone: quoin,
        joint: 0x5c5750,
        key: brass,
      });

      // Striped market awning canopy projecting above showcase vitrine
      buildStripedAwning(g, x0 + 8, x1 - 8, zPlane, outSign, GRADE + 58, pal);
      // Hanging warm lantern & guild banner bracket on avenue-facing pier
      const innerPierX = outerSide < 0 ? x1 - 4 : x0 + 4;
      addHangingLantern(g, innerPierX, GRADE + 48, zPlane + outSign * 6, iron, lamp);
      g.box(innerPierX - 1, PLATE - 10, zPlane + outSign * 1, innerPierX + 1, PLATE - 9, zPlane + outSign * 10, iron, 'forged_metal');
    }

    // 3. Outer Flank (Left x = A or Right x = B): arcade piers, twin deep showcase windows, corbels & lanterns
    const outerX = outerSide < 0 ? x0 : x1;
    const outerFace = outerSide < 0 ? 'left' : 'right';
    const owf = wallFrame(g, outerFace, outerX);
    for (const pz of [C + 5, 62, D - 5]) {
      steppedPier(owf, { center: pz, base: 0, spring: PLATE - 5, half: 4, stone: quoin, trim: plinth });
    }
    // Twin deeply recessed display vitrine windows per flank (4 glassPanes across left & right)
    for (const wz of [44, 80]) {
      cutShowcaseWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: outerX,
        inwardSign: -outerSide,
        centerU: wz,
        y0: GRADE + 18,
        halfU: 10,
        height: 32,
        frameFn: quoin,
        mullionFn: darkOak,
      });
      // Sculpted stone corbels beneath copper eave cornice
      const cx0 = outerSide < 0 ? outerX - 5 : outerX + 1;
      const cx1 = outerSide < 0 ? outerX - 1 : outerX + 5;
      g.box(cx0, PLATE - 10, wz - 10, cx1, PLATE - 6, wz - 8, plinth);
      g.box(cx0, PLATE - 10, wz + 8, cx1, PLATE - 6, wz + 10, plinth);
    }
    addHangingLantern(g, outerX + outerSide * 6, GRADE + 48, 62, iron, lamp);

    // 4. Avenue-facing Inner Arcade Wall: open pedestrian archway into pavilion + glazed display transoms (6 glassPanes)
    const innerX = outerSide < 0 ? x1 : x0;
    const innerInSign = outerSide;
    // Open walkable pedestrian arch into the showcase pavilion (z = 52..72, gy = GRADE..GRADE+36)
    g.clearBox(innerX - 6, GRADE, 52, innerX + 6, GRADE + 36, 72);
    g.box(innerX - 2, GRADE + 37, 50, innerX + 2, GRADE + 40, 74, darkOak);
    // Flanking vitrine windows & upper clerestory transom facing the avenue (3 per pavilion = 6 glassPanes)
    for (const wz of [36, 88]) {
      cutShowcaseWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: innerX,
        inwardSign: innerInSign,
        centerU: wz,
        y0: GRADE + 18,
        halfU: 7,
        height: 28,
        frameFn: quoin,
        mullionFn: darkOak,
      });
    }
    cutShowcaseWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: innerX,
      inwardSign: innerInSign,
      centerU: 62,
      y0: GRADE + 44,
      halfU: 9,
      height: 16,
      frameFn: quoin,
      mullionFn: darkOak,
    });

    // 5. Hipped Verdigris Copper-Tiled Pavilion Roof with Brass Finial Crest
    lockRoof(g, {
      x0,
      x1,
      z0: C,
      z1: D,
      plate: PLATE,
      rise: 26,
      hip: true,
      kick: 2,
      sag: 0,
      cover: copperRoof,
      wall,
      over: 6,
    });
    g.box(midX - 2, PLATE + 27, 60, midX + 2, PLATE + 34, 64, brass, 'forged_metal');
    g.box(midX - 1, PLATE + 35, 61, midX + 1, PLATE + 40, 63, iron, 'forged_metal');
  }
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = mapper.toX(MID + 0.5);
  const roomCz = mapper.toZ((C + D) * 0.5);
  const roomHx = +((B - A - 12) * VS * 0.5).toFixed(4);
  const roomHz = +((D - C - 12) * VS * 0.5).toFixed(4);

  const windows = Object.freeze(
    glassSpecs.slice(0, 8).map((gs) => {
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
        kind: 'merchant_arcade',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: roomCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.8)).toFixed(4),
            hx: +(36 * VS).toFixed(4),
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
    wall: makeAshlar(0x7c7265, 0xa19686),
    plinth: makeAshlar(0x4b4640, 0x645e56),
    quoin: makeAshlar(0xa89d8c, 0xc4b8a5),
    oak: makeTimber(0x6e4c32),
    darkOak: makeTimber(0x472f1e),
    plank: makeTimber(0x825f43),
    copperRoof: makeCopperTile(0x3a7a6e),
    iron: makeMetal(0x31363d),
    brass: makeMetal(0xc29842),
    gold: makeMetal(0xd9b14e),
    awningRed: 0x992e2e,
    awningCream: 0xe8ddc2,
    lamp: () => 0xffd785,
  };

  const glassSpecs = [];
  buildFlankingShowcasePavilions(g, pal, glassSpecs);
  buildWroughtIronTrussAndSignboard(g, pal);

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
        opacity: 0.34,
      })
    )
  );

  // 4 hanging merchant guild silk banners (2 front + 2 rear on inner avenue piers)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mapper.toX(70), mapper.toY(PLATE - 24), mapper.toZ(D + 8.5)]),
      size: Object.freeze([0.85, 2.2]),
      tint: 0x9c2828,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(154), mapper.toY(PLATE - 24), mapper.toZ(D + 8.5)]),
      size: Object.freeze([0.85, 2.2]),
      tint: 0x9c2828,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(70), mapper.toY(PLATE - 24), mapper.toZ(C - 8.5)]),
      size: Object.freeze([0.85, 2.2]),
      tint: 0x24527a,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(154), mapper.toY(PLATE - 24), mapper.toZ(C - 8.5)]),
      size: Object.freeze([0.85, 2.2]),
      tint: 0x24527a,
      pin: 'top',
      amplitude: 0.12,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":3.9063},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.0063},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":3.9063},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.1194,"y":0.9,"z":0.3212},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1194,"y":0.9,"z":-0.3788},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1194,"y":0.9,"z":0.3212},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.3059,"y":0,"z":0.1319},"yaw":3.1416},"contactLocal":{"position":{"x":1.3059,"y":0,"z":-0.5681},"yaw":3.1416},"exitLocal":{"position":{"x":1.3059,"y":0,"z":0.1319},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.0063]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.1194,0.9,-0.3788]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.3059,0,-0.5681],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.2376,10.55,7.1126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.6468,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.2686,"z":0,"hx":2.4577,"hz":2.3988,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.4977,"z":0,"hx":2.2286,"hz":2.3988,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.0398,0,0],[1.3834,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.2686,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.4977,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.6468,"z":0,"hx":2.0795,"hz":2.3988,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.1196,"z":0,"hx":2.6068,"hz":2.3988,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.607,0,0],[0.8162,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.6468,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.1196,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
