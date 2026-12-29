/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/la24_giantkin_cedar_longhall.js
 * Session 4 LA24 Batch B #7: `c7_homeb_giantkin_cedar_longhall` (雪松原木堂).
 * Authentic giantkin heavy cedar log longhall (`VS = 1/16`, `GRADE = 14`, `minY = -0.875m`)
 * with megalithic stone foundation plinth, interlocking notched red-brown cedar log walls
 * with protruding corner log tails, steep cedar-shingle gable roof with crossed cedar-log
 * and antler ridge finials, a real hollow central stone hearth and open ridge smoke-vent
 * flue (zero static fire or smoke voxels), walkable banquet hall with massive cedar tables
 * and log benches, 20 transparent glass windows, 12 heavy tribal felt banners, and iron-chain
 * suspended warm brazier lamps.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, timber, tile, iron (1-voxel paint())
import { finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';
const _lockRoofWithMat = (targetGrid, opts) => {
  const _roofG = new Proxy(targetGrid, {
    get(t, p) {
      if (p === 'box') return (x0, y0, z0, x1, y1, z1, c, k = 'tile') => t.box(x0, y0, z0, x1, y1, z1, c, k);
      const v = t[p];
      return typeof v === 'function' ? v.bind(t) : v;
    },
  });
  return lockRoof(_roofG, opts);
};

export const entryId = 'c7_homeb_giantkin_cedar_longhall';

const VS = 1 / 16; // 0.0625m
const W = 240;
const H = 200;
const D = 176;

const A = 28;
const B = 212;
const C = 32;
const D_WALL = 136;
const MID = 120;
const MIDZ = 84;

const GRADE = 14;
const PLATE = 90; // Towering giantkin hall interior 14..88 (74 cells = 4.625m)
const RIDGE_RISE = 54; // Steep gable roof peak at y = 144

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'giantkin_cedar_longhall',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

// Axis-aligned calm shaders for crisp greedy-mesh efficiency.
function megalithStone(lowHex, highHex) {
  const midHex = shadeColorHex(highHex, 0.93);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    return (row & 1) ? (col ? highHex : midHex) : (col ? midHex : lowHex);
  };
}

function cedarLogTone(baseHex) {
  const darkHex = shadeColorHex(baseHex, 0.85);
  return (x, y) => ((y >> 2) & 1 ? baseHex : darkHex);
}

function shingleRoof(baseHex) {
  const lo = shadeColorHex(baseHex, 0.88);
  return (x, y) => ((y >> 2) & 1 ? baseHex : lo);
}

function plankFloor(baseHex) {
  const lo = shadeColorHex(baseHex, 0.91);
  return (x) => ((x >> 3) & 1 ? baseHex : lo);
}

function solidTone(baseHex) {
  const lo = shadeColorHex(baseHex, 0.92);
  return (x, y) => ((y >> 3) & 1 ? baseHex : lo);
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function createGridMapper(occ) {
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const yShift = -(GRADE * VS);
  return {
    toX: (x) => +((x - cx) * VS).toFixed(4),
    toY: (y) => +((y - occ.minY) * VS + yShift).toFixed(4),
    toZ: (z) => +((z - cz) * VS).toFixed(4),
    sizeW: +((occ.maxX - occ.minX + 1) * VS).toFixed(4),
    sizeH: +((occ.maxY - occ.minY + 1) * VS).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * VS).toFixed(4),
    minYM: +yShift.toFixed(4),
  };
}

function buildInteriorMeta(mapper) {
  const xMin = mapper.toX(A + 6);
  const xMax = mapper.toX(B - 6);
  const zMin = mapper.toZ(C + 6);
  const zMax = mapper.toZ(D_WALL - 6);
  const f0Y = mapper.toY(GRADE);
  const clearH = +((PLATE - GRADE - 2) * VS).toFixed(4);

  return Object.freeze({
    storyHeightsMeters: Object.freeze([clearH]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'cedar_banquet_longhall',
        name: '雪松原木宴饮长厅',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f0Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: +(f0Y + clearH).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'giant_cedar_banquet_tables',
          'hollow_central_stone_hearth',
          'open_ridge_smoke_flue',
          'heavy_cedar_tie_beams',
          'iron_chain_brazier_lamps',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_longhall_portal',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: +(30 * VS).toFixed(4),
        heightM: +(44 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'rear_supply_portal',
        face: 'rear',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(C) }),
        widthM: +(20 * VS).toFixed(4),
        heightM: +(32 * VS).toFixed(4),
      }),
    ]),
    stairs: Object.freeze([]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (x) => +((x - MID) * VS).toFixed(4),
  toY: (y) => +((y - GRADE) * VS).toFixed(4),
  toZ: (z) => +((z - MIDZ) * VS).toFixed(4),
});

function addTimberWindow(g, face, plane, uCenter, vBase, halfW, winH, logDark, trimWood, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 5, plane + dir * 2);
    const zOut = Math.max(plane - dir * 5, plane + dir * 2);
    // Cut opening through full log wall
    g.clearBox(u0 + 2, vBase + 2, zIn, u1 - 2, vTop - 2, zOut);
    // Heavy notched cedar lintel, sill, and side jambs
    g.box(u0 - 2, vBase - 1, plane + dir * 2, u1 + 2, vBase + 2, plane + dir * 4, trimWood, 'timber');
    g.box(u0 - 3, vTop - 1, plane + dir * 2, u1 + 3, vTop + 3, plane + dir * 4, logDark, 'timber');
    g.box(u0 - 1, vBase, plane + dir * 1, u0 + 2, vTop, plane + dir * 3, logDark, 'timber');
    g.box(u1 - 2, vBase, plane + dir * 1, u1 + 1, vTop, plane + dir * 3, logDark, 'timber');
    // Central heavy cedar mullion & transom bar
    g.box(uCenter - 1, vBase + 2, plane, uCenter + 1, vTop - 2, plane + dir * 1, trimWood, 'timber');
    const vMid = Math.floor((vBase + vTop) * 0.5);
    g.box(u0 + 2, vMid - 1, plane, u1 - 2, vMid + 1, plane + dir * 1, trimWood, 'timber');
    glassRecords.push({
      face,
      axis: 'z',
      x: uCenter,
      y: (vBase + vTop) * 0.5,
      z: plane,
      w: +((halfW * 2 - 4) * VS).toFixed(4),
      h: +((winH - 4) * VS).toFixed(4),
    });
  } else {
    const dir = face === 'right' ? 1 : -1;
    const xIn = Math.min(plane - dir * 5, plane + dir * 2);
    const xOut = Math.max(plane - dir * 5, plane + dir * 2);
    g.clearBox(xIn, vBase + 2, u0 + 2, xOut, vTop - 2, u1 - 2);
    g.box(plane + dir * 2, vBase - 1, u0 - 2, plane + dir * 4, vBase + 2, u1 + 2, trimWood, 'timber');
    g.box(plane + dir * 2, vTop - 1, u0 - 3, plane + dir * 4, vTop + 3, u1 + 3, logDark, 'timber');
    g.box(plane + dir * 1, vBase, u0 - 1, plane + dir * 3, vTop, u0 + 2, logDark, 'timber');
    g.box(plane + dir * 1, vBase, u1 - 2, plane + dir * 3, vTop, u1 + 1, logDark, 'timber');
    g.box(plane, vBase + 2, uCenter - 1, plane + dir * 1, vTop - 2, uCenter + 1, trimWood, 'timber');
    const vMid = Math.floor((vBase + vTop) * 0.5);
    g.box(plane, vMid - 1, u0 + 2, plane + dir * 1, vMid + 1, u1 - 2, trimWood, 'timber');
    glassRecords.push({
      face,
      axis: 'x',
      x: plane,
      y: (vBase + vTop) * 0.5,
      z: uCenter,
      w: +((halfW * 2 - 4) * VS).toFixed(4),
      h: +((winH - 4) * VS).toFixed(4),
    });
  }
}

function addHangingBrazier(g, x, yTop, z, dropCells, ironColor) {
  // Iron chain dropping from beam or bracket
  g.box(x, yTop - dropCells, z, x, yTop, z, ironColor, 'iron');
  // Forged iron brazier bowl
  g.box(x - 3, yTop - dropCells - 3, z - 3, x + 3, yTop - dropCells - 1, z + 3, ironColor, 'iron');
  g.box(x - 2, yTop - dropCells - 4, z - 2, x + 2, yTop - dropCells - 3, z + 2, ironColor, 'iron');
  // Warm brazier glow core (`emissive_lamp`)
  g.box(x - 1, yTop - dropCells - 1, z - 1, x + 1, yTop - dropCells, z + 1, 0xf0a246, 'emissive_rune');
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Palette: Giantkin megalithic basalt-granite + rich reddish-brown cedar logs + weathered cedar shingles + forged iron
  const plinthStone = paint('ashlar', 0x4c5052);
  const dadoStone = paint('ashlar', 0x595d60);
  const trimStone = solidTone(0x84888b);
  const jointStone = solidTone(0x3d4042);
  const hearthStone = megalithStone(0x45484a, 0x5d6164);

  const cedarMain = paint('timber', 0x7f4126);
  const cedarDark = solidTone(0x532816);
  const cedarTrim = solidTone(0x9c5633);
  const cedarBark = solidTone(0x422012);
  const plankWalk = plankFloor(0x6e3b22);
  const roofCedar = paint('tile', 0x4d2e1e);
  const antlerBone = solidTone(0xc9beab);
  const forgedIron = solidTone(0x2c2f33);

  // 1. Megalithic Foundation Plinth Grounded Solid to gy = 0
  g.box(A - 6, 0, C - 6, B + 6, GRADE, D_WALL + 6, plinthStone, 'stone');
  // Front monumental entry terrace & broad stone steps grounded to gy = 0
  g.box(MID - 34, 0, D_WALL + 4, MID + 34, GRADE, D_WALL + 20, plinthStone, 'stone');
  g.box(MID - 24, 0, D_WALL + 20, MID + 24, GRADE - 5, D_WALL + 26, plinthStone, 'stone');
  g.box(MID - 18, 0, D_WALL + 26, MID + 18, GRADE - 9, D_WALL + 30, plinthStone, 'stone');
  // Rear stone loading & firewood terrace grounded to gy = 0
  g.box(MID - 26, 0, C - 16, MID + 26, GRADE, C - 4, plinthStone, 'stone');
  // Left & right stone log-stack plinth pads grounded to gy = 0
  g.box(A - 12, 0, MIDZ - 26, A - 6, GRADE - 2, MIDZ + 26, plinthStone, 'stone');
  g.box(B + 6, 0, MIDZ - 26, B + 12, GRADE - 2, MIDZ + 26, plinthStone, 'stone');

  // 2. Main Longhall Shell: Lower Megalithic Dado + Upper Interlocking Cedar Log Wall (6-cell thick)
  g.box(A, GRADE, C, B, GRADE + 18, D_WALL, dadoStone, 'ashlar');
  g.box(A, GRADE + 19, C, B, PLATE, D_WALL, cedarMain, 'timber');

  // Carve spacious walkable giantkin banquet interior
  g.clearBox(A + 6, GRADE + 1, C + 6, B - 6, PLATE - 2, D_WALL - 6);
  // Heavy cedar plank floor across the entire banquet hall
  g.box(A + 6, GRADE, C + 6, B - 6, GRADE, D_WALL - 6, plankWalk, 'timber');

  // 3. Interlocking Notched Cedar Log Courses & Protruding Corner Log Tails (`交叉挑出木榫头`)
  for (let ly = GRADE + 20; ly <= PLATE - 4; ly += 8) {
    // Horizontal rounded log ribs standing proud on front/rear/left/right faces
    g.box(A - 9, ly, D_WALL - 1, B + 9, ly + 4, D_WALL + 2, cedarMain, 'timber');
    g.box(A - 9, ly, C - 2, B + 9, ly + 4, C + 1, cedarMain, 'timber');
    g.box(A - 2, ly + 4, C - 9, A + 1, ly + 7, D_WALL + 9, cedarDark, 'timber');
    g.box(B - 1, ly + 4, C - 9, B + 2, ly + 7, D_WALL + 9, cedarDark, 'timber');
    // Cut-end lighter cedar heartwood caps on protruding log tails
    for (const endX of [A - 9, B + 9]) {
      g.box(endX, ly + 1, D_WALL, endX, ly + 3, D_WALL + 1, cedarTrim, 'timber');
      g.box(endX, ly + 1, C - 1, endX, ly + 3, C, cedarTrim, 'timber');
    }
    for (const endZ of [C - 9, D_WALL + 9]) {
      g.box(A - 1, ly + 5, endZ, A, ly + 6, endZ, cedarTrim, 'timber');
      g.box(B, ly + 5, endZ, B + 1, ly + 6, endZ, cedarTrim, 'timber');
    }
  }

  // 4. Four-Sided Wall Frames, Stepped Megalithic Buttresses & Heavy Cedar Corner Posts (grounded to gy = 0)
  const _frontStampRaw = wallFrame(g, 'front', D_WALL);
  const frontStamp = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _frontStampRaw(u0, v0, d0, u1, v1, d1, c, k);
  const _rearStampRaw = wallFrame(g, 'rear', C);
  const rearStamp = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _rearStampRaw(u0, v0, d0, u1, v1, d1, c, k);
  const _leftStampRaw = wallFrame(g, 'left', A);
  const leftStamp = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _leftStampRaw(u0, v0, d0, u1, v1, d1, c, k);
  const _rightStampRaw = wallFrame(g, 'right', B);
  const rightStamp = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _rightStampRaw(u0, v0, d0, u1, v1, d1, c, k);

  const longPiers = [A + 4, A + 38, A + 68, B - 68, B - 38, B - 4];
  const sidePiers = [C + 4, MIDZ - 20, MIDZ + 20, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, trimStone, 'ashlar');
    stamp(A, GRADE + 17, 0, B, GRADE + 19, 3, trimStone, 'ashlar');
    stamp(A, PLATE - 3, 0, B, PLATE, 4, cedarBark, 'timber');
    for (const u of longPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 18, half: 4, stone: dadoStone, trim: trimStone });
      steppedPier(stamp, { center: u, base: GRADE + 19, spring: PLATE - 3, half: 3, stone: cedarDark, trim: cedarTrim });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, trimStone, 'ashlar');
    stamp(C, GRADE + 17, 0, D_WALL, GRADE + 19, 3, trimStone, 'ashlar');
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, cedarBark, 'timber');
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 18, half: 4, stone: dadoStone, trim: trimStone });
      steppedPier(stamp, { center: u, base: GRADE + 19, spring: PLATE - 3, half: 3, stone: cedarDark, trim: cedarTrim });
    }
  }

  // 5. Front Monumental Arched Portal & Giantkin Entry Porch (columns grounded to gy = 0)
  g.clearBox(MID - 15, GRADE + 1, D_WALL - 7, MID + 15, GRADE + 44, D_WALL + 7);
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 32,
    radius: 15,
    thickness: 4,
    depth: 5,
    stone: cedarBark,
    joint: forgedIron,
    key: antlerBone,
  });
  // Double-leaf heavy cedar doors swung inward with iron strap hinges
  g.box(MID - 16, GRADE + 1, D_WALL - 14, MID - 14, GRADE + 38, D_WALL - 2, cedarDark, 'timber');
  g.box(MID + 14, GRADE + 1, D_WALL - 14, MID + 16, GRADE + 38, D_WALL - 2, cedarDark, 'timber');
  for (const hy of [GRADE + 10, GRADE + 28]) {
    g.box(MID - 17, hy, D_WALL - 12, MID - 13, hy + 2, D_WALL - 3, forgedIron, 'forged_metal');
    g.box(MID + 13, hy, D_WALL - 12, MID + 17, hy + 2, D_WALL - 3, forgedIron, 'forged_metal');
  }
  // Four massive giantkin porch log columns grounded solid to gy = 0
  for (const px of [MID - 30, MID - 18, MID + 18, MID + 30]) {
    g.box(px - 3, 0, D_WALL + 14, px + 3, GRADE + 6, D_WALL + 20, dadoStone, 'ashlar');
    g.box(px - 2, GRADE + 6, D_WALL + 15, px + 2, PLATE - 10, D_WALL + 19, cedarDark, 'timber');
  }
  // Porch timber header & pitched porch gable roof canopy
  g.box(MID - 33, PLATE - 12, D_WALL + 13, MID + 33, PLATE - 8, D_WALL + 21, cedarBark, 'timber');
  for (let i = 0; i <= 14; i += 1) {
    const ry = PLATE - 8 + i;
    const hw = 34 - i * 2;
    if (hw >= 4) {
      g.box(MID - hw, ry, D_WALL + 1, MID + hw, ry + 1, D_WALL + 22, roofCedar, 'tile');
    }
  }
  // Carved giantkin crossed antler crest above front porch gable
  for (let i = 0; i <= 10; i += 1) {
    g.box(MID - i, PLATE + 5 + i, D_WALL + 20, MID - i + 1, PLATE + 6 + i, D_WALL + 22, antlerBone, 'ashlar');
    g.box(MID + i - 1, PLATE + 5 + i, D_WALL + 20, MID + i, PLATE + 6 + i, D_WALL + 22, antlerBone, 'ashlar');
  }

  // Rear supply doorway (`archRing`)
  g.clearBox(MID - 10, GRADE + 1, C - 7, MID + 10, GRADE + 32, C + 7);
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 22,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: cedarBark,
    joint: jointStone,
    key: trimStone,
  });

  // 6. Recessed Timber-Framed Transparent Glass Windows (20 glass panes, zero emissive glass)
  const glassRecords = [];
  // Front facade: 4 main hall windows
  for (const wx of [A + 21, A + 53, B - 53, B - 21]) {
    addTimberWindow(g, 'front', D_WALL, wx, GRADE + 30, 8, 28, cedarDark, cedarTrim, glassRecords);
  }
  // Rear facade: 6 windows (4 main + 2 flanking rear portal)
  for (const wx of [A + 21, A + 53, MID - 26, MID + 26, B - 53, B - 21]) {
    addTimberWindow(g, 'rear', C, wx, GRADE + 30, 8, 28, cedarDark, cedarTrim, glassRecords);
  }
  // Left & Right facades: 3 lower hall windows + 2 upper gable-clerestory windows per side = 10 windows
  for (const [face, plane] of [['left', A], ['right', B]]) {
    for (const wz of [C + 18, MIDZ, D_WALL - 18]) {
      addTimberWindow(g, face, plane, wz, GRADE + 30, 8, 28, cedarDark, cedarTrim, glassRecords);
    }
    for (const wz of [MIDZ - 14, MIDZ + 14]) {
      addTimberWindow(g, face, plane, wz, PLATE + 4, 6, 18, cedarDark, cedarTrim, glassRecords);
    }
  }

  // 7. Steep Cedar-Shingle Gable Roof (`lockRoof`) + Protruding Purlins & Crossed Cedar-Log/Antler Finials
  _lockRoofWithMat(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D_WALL,
    plate: PLATE,
    rise: RIDGE_RISE,
    hip: false,
    kick: 3,
    sag: 2,
    cover: roofCedar,
    wall: cedarMain,
    over: 10,
  });
  // Re-cut upper gable windows cleanly through gable fill
  for (const [face, plane] of [['left', A], ['right', B]]) {
    const dir = face === 'right' ? 1 : -1;
    for (const wz of [MIDZ - 14, MIDZ + 14]) {
      g.clearBox(Math.min(plane - dir * 5, plane + dir * 1), PLATE + 6, wz - 4, Math.max(plane - dir * 5, plane + dir * 1), PLATE + 20, wz + 4);
    }
  }
  // Heavy cedar ridge beam + protruding gable purlin log ends on left & right gables
  const ridgeY = PLATE + RIDGE_RISE;
  g.box(A - 16, ridgeY - 3, MIDZ - 3, B + 16, ridgeY + 2, MIDZ + 3, cedarBark, 'timber');
  for (let step = 1; step <= 3; step += 1) {
    const py = PLATE + step * 12;
    const zOff = Math.round(((D_WALL - C) * 0.5) * (1 - (step * 12) / RIDGE_RISE));
    g.box(A - 14, py, MIDZ - zOff - 2, A + 2, py + 3, MIDZ - zOff + 2, cedarDark, 'timber');
    g.box(A - 14, py, MIDZ + zOff - 2, A + 2, py + 3, MIDZ + zOff + 2, cedarDark, 'timber');
    g.box(B - 2, py, MIDZ - zOff - 2, B + 14, py + 3, MIDZ - zOff + 2, cedarDark, 'timber');
    g.box(B - 2, py, MIDZ + zOff - 2, B + 14, py + 3, MIDZ + zOff + 2, cedarDark, 'timber');
  }
  // Crossed cedar-log & carved antler ridge finials at both gable ends (`鹿角/原木交叉脊饰`)
  for (const gx of [A - 11, B + 11]) {
    for (let i = 0; i <= 18; i += 1) {
      g.box(gx - 2, ridgeY - 4 + i, MIDZ - 8 + i, gx + 2, ridgeY - 2 + i, MIDZ - 6 + i, cedarDark, 'timber');
      g.box(gx - 2, ridgeY - 4 + i, MIDZ + 6 - i, gx + 2, ridgeY - 2 + i, MIDZ + 8 - i, cedarDark, 'timber');
    }
    // Antler crown prongs at peak tips
    g.box(gx - 1, ridgeY + 12, MIDZ - 11, gx + 1, ridgeY + 19, MIDZ - 9, antlerBone, 'ashlar');
    g.box(gx - 1, ridgeY + 12, MIDZ + 9, gx + 1, ridgeY + 19, MIDZ + 11, antlerBone, 'ashlar');
    g.box(gx - 1, ridgeY + 15, MIDZ - 14, gx + 1, ridgeY + 18, MIDZ - 11, antlerBone, 'ashlar');
    g.box(gx - 1, ridgeY + 15, MIDZ + 11, gx + 1, ridgeY + 18, MIDZ + 14, antlerBone, 'ashlar');
  }

  // 8. TRUE HOLLOW CENTRAL STONE HEARTH & CONTINUOUS OPEN RIDGE SMOKE-VENT FLUE (ZERO FIRE/SMOKE VOXELS!)
  // Hearth floor solid down to gy = 0
  g.box(MID - 22, 0, MIDZ - 12, MID + 22, GRADE + 2, MIDZ + 12, hearthStone, 'stone');
  // Raised megalithic stone hearth curb (`y = GRADE + 2 .. GRADE + 10`)
  g.box(MID - 22, GRADE + 2, MIDZ - 12, MID + 22, GRADE + 10, MIDZ + 12, hearthStone, 'stone');
  g.box(MID - 23, GRADE + 9, MIDZ - 13, MID + 23, GRADE + 11, MIDZ + 13, trimStone, 'ashlar');
  // Four heavy stone-and-cedar chimney pier posts grounded solid to gy = 0 at hearth corners
  for (const [cx, cz] of [
    [MID - 16, MIDZ - 11],
    [MID + 16, MIDZ - 11],
    [MID - 16, MIDZ + 11],
    [MID + 16, MIDZ + 11],
  ]) {
    g.box(cx - 2, 0, cz - 2, cx + 2, GRADE + 14, cz + 2, hearthStone, 'stone');
    g.box(cx - 2, GRADE + 14, cz - 2, cx + 2, PLATE - 16, cz + 2, cedarBark, 'timber');
  }
  // Suspended timber-and-stone smoke-collector hood (`y = PLATE - 18 .. PLATE + 6`)
  for (let i = 0; i <= 22; i += 2) {
    const t = i / 22;
    const hwX = Math.round(18 - t * 6);
    const hwZ = Math.round(13 - t * 3);
    g.box(MID - hwX, PLATE - 18 + i, MIDZ - hwZ, MID + hwX, PLATE - 17 + i, MIDZ + hwZ, i < 8 ? cedarBark : hearthStone, i < 8 ? 'timber' : 'stone');
  }
  // Ridge stone-and-timber smoke-vent chimney stack rising cleanly above roof peak (`y = PLATE + 4 .. ridgeY + 24`)
  const stackTop = ridgeY + 24;
  g.box(MID - 12, PLATE + 4, MIDZ - 10, MID + 12, stackTop - 8, MIDZ + 10, hearthStone, 'stone');
  // Timber collar bands framing chimney stack
  for (const cy of [ridgeY + 4, ridgeY + 12]) {
    g.box(MID - 13, cy, MIDZ - 11, MID + 13, cy + 2, MIDZ + 11, cedarBark, 'timber');
  }
  // Corner piers supporting open louvered rain cap (`y = stackTop - 8 .. stackTop`)
  for (const [px, pz] of [
    [MID - 11, MIDZ - 9],
    [MID + 9, MIDZ - 9],
    [MID - 11, MIDZ + 7],
    [MID + 9, MIDZ + 7],
  ]) {
    g.box(px, stackTop - 8, pz, px + 2, stackTop - 1, pz + 2, cedarBark, 'timber');
  }
  // Pitched cedar rain cap over chimney vents
  g.box(MID - 15, stackTop - 1, MIDZ - 13, MID + 15, stackTop + 1, MIDZ + 13, roofCedar, 'tile');
  g.box(MID - 12, stackTop + 2, MIDZ - 10, MID + 12, stackTop + 3, MIDZ + 10, roofCedar, 'tile');

  // CARVE CLEAN EMPTY HEARTH CAVITY + CONTINUOUS HOLLOW FLUE ALL THE WAY THROUGH TO TOP VENTS
  g.clearBox(MID - 16, GRADE + 2, MIDZ - 7, MID + 16, GRADE + 18, MIDZ + 7);
  g.clearBox(MID - 7, GRADE + 2, MIDZ - 5, MID + 7, stackTop - 2, MIDZ + 5);
  // Open side smoke-vent louver openings under the rain cap
  g.clearBox(MID - 13, stackTop - 7, MIDZ - 6, MID + 13, stackTop - 2, MIDZ + 6);
  g.clearBox(MID - 8, stackTop - 7, MIDZ - 11, MID + 8, stackTop - 2, MIDZ + 11);

  // 9. Walkable Interior: Heavy Cedar Tie Beams, Giant Banquet Tables, Log Benches & Hanging Brazier Lamps
  // Heavy overhead cedar tie beams spanning Z across the banquet hall
  for (const bx of [A + 38, A + 68, B - 68, B - 38]) {
    g.box(bx - 2, PLATE - 8, C + 5, bx + 2, PLATE - 3, D_WALL - 5, cedarBark, 'timber');
    // Knee braces anchoring tie beams to side walls
    for (let k = 0; k < 10; k += 1) {
      g.box(bx - 2, PLATE - 18 + k, C + 6 + k, bx + 2, PLATE - 16 + k, C + 8 + k, cedarDark, 'timber');
      g.box(bx - 2, PLATE - 18 + k, D_WALL - 8 - k, bx + 2, PLATE - 16 + k, D_WALL - 6 - k, cedarDark, 'timber');
    }
    // Iron-chain suspended warm brazier lamps inside the hall
    addHangingBrazier(g, bx, PLATE - 8, MIDZ, 18, forgedIron, 'forged_metal');
  }
  // Two massive giantkin cedar banquet long tables & parallel log benches (west & east wings)
  for (const [tx0, tx1] of [[A + 16, MID - 30], [MID + 30, B - 16]]) {
    // Table trestle legs
    g.box(tx0 + 4, GRADE + 1, MIDZ - 9, tx0 + 9, GRADE + 13, MIDZ + 9, cedarBark, 'timber');
    g.box(tx1 - 9, GRADE + 1, MIDZ - 9, tx1 - 4, GRADE + 13, MIDZ + 9, cedarBark, 'timber');
    // Thick slab cedar tabletop
    g.box(tx0, GRADE + 13, MIDZ - 12, tx1, GRADE + 16, MIDZ + 12, cedarTrim, 'timber');
    // Long split-log benches flanking north and south of each banquet table
    for (const bz of [MIDZ - 21, MIDZ + 17]) {
      g.box(tx0 + 3, GRADE + 1, bz, tx0 + 7, GRADE + 7, bz + 4, cedarBark, 'timber');
      g.box(tx1 - 7, GRADE + 1, bz, tx1 - 3, GRADE + 7, bz + 4, cedarBark, 'timber');
      g.box(tx0 + 1, GRADE + 7, bz - 1, tx1 - 1, GRADE + 9, bz + 5, cedarMain, 'timber');
    }
  }

  // 10. Exterior Iron-Chain Brazier Lanterns & Stacked Cedar Firewood Racks
  // Porch entry iron-chain braziers
  addHangingBrazier(g, MID - 24, PLATE - 12, D_WALL + 17, 16, forgedIron, 'forged_metal');
  addHangingBrazier(g, MID + 24, PLATE - 12, D_WALL + 17, 16, forgedIron, 'forged_metal');
  // Gable exterior brackets & hanging braziers
  for (const [gx, dir] of [[A - 4, -1], [B + 4, 1]]) {
    g.box(gx - 2, GRADE + 48, MIDZ - 2, gx + 2, GRADE + 50, MIDZ + 2, forgedIron, 'forged_metal');
    addHangingBrazier(g, gx + dir * 2, GRADE + 48, MIDZ, 10, forgedIron, 'forged_metal');
  }
  // Stacked split cedar firewood racks resting on left & right stone pads
  for (const sx of [A - 10, B + 7]) {
    g.box(sx, GRADE - 1, MIDZ - 20, sx + 3, GRADE + 14, MIDZ + 20, cedarDark, 'timber');
    g.box(sx, GRADE + 14, MIDZ - 22, sx + 4, GRADE + 16, MIDZ + 22, roofCedar, 'tile');
  }

  // 11. 12 Heavy Tribal Wool-Felt & Fur-Trimmed Hanging Banners (`clothParts: 12 >= 10`)
  const bannerAnchors = [
    // Front facade (4 banners)
    { axis: 'z', x: A + 21, y: GRADE + 64, z: D_WALL + 4, w: 0.70, h: 1.55, tint: 0x7a2b22, phase: 0.2 },
    { axis: 'z', x: A + 53, y: GRADE + 64, z: D_WALL + 4, w: 0.70, h: 1.55, tint: 0x3b4f3a, phase: 0.9 },
    { axis: 'z', x: B - 53, y: GRADE + 64, z: D_WALL + 4, w: 0.70, h: 1.55, tint: 0x3b4f3a, phase: 1.6 },
    { axis: 'z', x: B - 21, y: GRADE + 64, z: D_WALL + 4, w: 0.70, h: 1.55, tint: 0x7a2b22, phase: 2.3 },
    // Rear facade (4 banners)
    { axis: 'z', x: A + 21, y: GRADE + 64, z: C - 4, w: 0.70, h: 1.48, tint: 0x6e3d24, phase: 3.0 },
    { axis: 'z', x: A + 53, y: GRADE + 64, z: C - 4, w: 0.70, h: 1.48, tint: 0x7a2b22, phase: 3.7 },
    { axis: 'z', x: B - 53, y: GRADE + 64, z: C - 4, w: 0.70, h: 1.48, tint: 0x7a2b22, phase: 4.4 },
    { axis: 'z', x: B - 21, y: GRADE + 64, z: C - 4, w: 0.70, h: 1.48, tint: 0x6e3d24, phase: 5.1 },
    // Left & Right gable facades (2 per side)
    { axis: 'x', x: A - 4, y: GRADE + 64, z: MIDZ - 20, w: 0.68, h: 1.45, tint: 0x843426, phase: 0.6 },
    { axis: 'x', x: A - 4, y: GRADE + 64, z: MIDZ + 20, w: 0.68, h: 1.45, tint: 0x3b4f3a, phase: 1.9 },
    { axis: 'x', x: B + 4, y: GRADE + 64, z: MIDZ - 20, w: 0.68, h: 1.45, tint: 0x3b4f3a, phase: 2.8 },
    { axis: 'x', x: B + 4, y: GRADE + 64, z: MIDZ + 20, w: 0.68, h: 1.45, tint: 0x843426, phase: 4.1 },
  ];

  // Physical forged-iron & cedar crossbars mounting every banner to the log wall
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      g.box(b.x - 6, b.y, b.z - 1, b.x + 6, b.y + 1, b.z + 1, forgedIron, 'forged_metal');
    } else {
      g.box(b.x - 1, b.y, b.z - 6, b.x + 1, b.y + 1, b.z + 6, forgedIron, 'forged_metal');
    }
  }

  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);

  const glassPanes = Object.freeze(
    glassRecords.map((w) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(w.x), mapper.toY(w.y), mapper.toZ(w.z)]),
        size: Object.freeze([w.w, w.h]),
        ...(w.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: 0xc9d7d4,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(b.axis === 'x' ? b.x + (b.x < MID ? -0.5 : 0.5) : b.x),
          mapper.toY(b.y) - b.h * 0.5,
          mapper.toZ(b.axis === 'z' ? b.z + (b.z > MIDZ ? 0.5 : -0.5) : b.z),
        ]),
        size: Object.freeze([b.w, b.h]),
        ...(b.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.09,
        phase: b.phase,
      })
    )
  );

  const resolvedInteriorMeta = buildInteriorMeta(mapper);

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

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'giantkin',
    wealthTier: 2,
    rooms: resolvedInteriorMeta.rooms,
  });

  const yShift = -(GRADE * VS);
  const h = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
  });

  // Strict Ground Offset Y shift: translate every buffer's positions[k+1] & buf.bounds, sync handle/object3D bounds, set groundOffsetY = 0
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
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
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yShift).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + yShift).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.groundOffsetY = 0;

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.4688},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.5688},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.4688},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.4241,"y":0,"z":0.0422},"yaw":3.1416},"contactLocal":{"position":{"x":-1.4241,"y":0,"z":-0.7078},"yaw":3.1416},"exitLocal":{"position":{"x":-1.4241,"y":0,"z":0.0422},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.4241,"y":0,"z":1.1747},"yaw":3.1416},"contactLocal":{"position":{"x":1.4241,"y":0,"z":0.4247},"yaw":3.1416},"exitLocal":{"position":{"x":1.4241,"y":0,"z":1.1747},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.4241,"y":0,"z":-0.1494},"yaw":3.1416},"contactLocal":{"position":{"x":1.4241,"y":0,"z":-0.8494},"yaw":3.1416},"exitLocal":{"position":{"x":1.4241,"y":0,"z":-0.1494},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.5688]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.4241,0,-0.7078],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.4241,0,0.4247]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.4241,0,-0.8494],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.3626,11.55,10.2376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.8862,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.4738,"z":0,"hx":2.68,"hz":3.5863,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.72,"z":0,"hx":2.4338,"hz":3.5863,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.1338,0,0],[1.5031,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.4738,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.72,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.8862,"z":0,"hx":2.2677,"hz":3.5863,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.3077,"z":0,"hx":2.8462,"hz":3.5863,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.7523,0,0],[0.8846,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.8862,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.3077,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
