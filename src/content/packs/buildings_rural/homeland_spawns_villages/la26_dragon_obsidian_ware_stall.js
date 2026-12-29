/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la26_dragon_obsidian_ware_stall.js
 * Session 4 LA26 Batch A #3: `c6_homeland_dragon_obsidian_ware_stall` (黑曜器摊).
 * Authentic dragonborn starter-village obsidian ware and forged-craft market stall (`VS = 1/16`,
 * `GRADE = 14`, `minY = -0.875m`) with grounded basalt plinth, faceted obsidian corner piers
 * with gold-bronze framing, serrated obsidian ridge-crested pitched roof, stepped front display
 * counters holding obsidian vessels, daggers, and amulets, wrought-iron hanging blade sign,
 * walkable front display bay and rear stock and ledger room, 16 stone-framed transparent glass
 * windows, 12 crimson and black-gold awnings and dragon-crest banners, and angular ember lamps.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_homeland_dragon_obsidian_ware_stall';

const VS = 1 / 16; // 0.0625m
const W = 208;
const H = 180;
const D = 176;

const A = 28;
const B = 180;
const C = 32;
const D_WALL = 128;
const MID = 104;
const MIDZ = 80;

const GRADE = 14;
const PLATE = 82; // Clear market stall interior 14..80 (66 cells = 4.125m)
const RIDGE_RISE = 40; // Roof peak at y = 122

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
  shortName: 'dragon_obsidian_ware_stall',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

// Axis-aligned calm shaders for volcanic basalt, obsidian facets, and bronze-edged tiles.
function basaltMasonry(lowHex, highHex) {
  const midHex = shadeColorHex(highHex, 0.93);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    return (row & 1) ? (col ? highHex : midHex) : (col ? midHex : lowHex);
  };
}

function obsidianTile(baseHex) {
  const hi = shadeColorHex(baseHex, 1.15);
  return (x, y) => ((y >> 2) & 1 ? baseHex : hi);
}

function solidTone(baseHex) {
  const lo = shadeColorHex(baseHex, 0.91);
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
  const xMin = mapper.toX(A + 5);
  const xMax = mapper.toX(B - 5);
  const zMin = mapper.toZ(C + 5);
  const zSplit = mapper.toZ(MIDZ - 6);
  const zMax = mapper.toZ(D_WALL - 5);
  const f0Y = mapper.toY(GRADE);
  const clearH = +((PLATE - GRADE - 2) * VS).toFixed(4);

  return Object.freeze({
    storyHeightsMeters: Object.freeze([clearH]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'front_obsidian_display_bay',
        name: '前敞器物展卖棚区',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f0Y, z: zSplit }),
          max: Object.freeze({ x: xMax, y: +(f0Y + clearH).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'stepped_obsidian_display_counters',
          'volcanic_dagger_and_amulet_stands',
          'bronze_weapon_rack',
          'ember_hanging_lanterns',
        ]),
      }),
      Object.freeze({
        id: 'rear_stock_and_ledger_room',
        name: '后侧储货记账间',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f0Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: +(f0Y + clearH).toFixed(4), z: zSplit }),
        }),
        features: Object.freeze([
          'obsidian_ingot_crates',
          'velvet_lined_ware_shelves',
          'merchant_ledger_desk',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_market_arch',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: +(30 * VS).toFixed(4),
        heightM: +(38 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'rear_stock_door',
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

function addBasaltBronzeWindow(g, face, plane, uCenter, vBase, halfW, winH, obsidianDark, bronzeGold, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 5, plane + dir * 2);
    const zOut = Math.max(plane - dir * 5, plane + dir * 2);
    g.clearBox(u0 + 2, vBase + 2, zIn, u1 - 2, vTop - 2, zOut);
    // Sharp angular obsidian-and-bronze window frame
    g.box(u0 - 2, vBase - 1, plane + dir * 1, u1 + 2, vBase + 2, plane + dir * 4, obsidianDark);
    g.box(u0 - 3, vTop - 1, plane + dir * 1, u1 + 3, vTop + 3, plane + dir * 4, obsidianDark);
    g.box(u0 - 1, vBase, plane + dir * 1, u0 + 2, vTop, plane + dir * 3, obsidianDark);
    g.box(u1 - 2, vBase, plane + dir * 1, u1 + 1, vTop, plane + dir * 3, obsidianDark);
    // Gold-bronze chamfered crown accent & mullion
    g.box(u0 - 2, vTop + 2, plane + dir * 3, u1 + 2, vTop + 3, plane + dir * 4, bronzeGold);
    g.box(uCenter, vBase + 2, plane, uCenter, vTop - 2, plane + dir * 1, bronzeGold);
    const vMid = Math.floor((vBase + vTop) * 0.5);
    g.box(u0 + 2, vMid, plane, u1 - 2, vMid, plane + dir * 1, bronzeGold);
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
    g.box(plane + dir * 1, vBase - 1, u0 - 2, plane + dir * 4, vBase + 2, u1 + 2, obsidianDark);
    g.box(plane + dir * 1, vTop - 1, u0 - 3, plane + dir * 4, vTop + 3, u1 + 3, obsidianDark);
    g.box(plane + dir * 1, vBase, u0 - 1, plane + dir * 3, vTop, u0 + 2, obsidianDark);
    g.box(plane + dir * 1, vBase, u1 - 2, plane + dir * 3, vTop, u1 + 1, obsidianDark);
    g.box(plane + dir * 3, vTop + 2, u0 - 2, plane + dir * 4, vTop + 3, u1 + 2, bronzeGold);
    g.box(plane, vBase + 2, uCenter, plane + dir * 1, vTop - 2, uCenter, bronzeGold);
    const vMid = Math.floor((vBase + vTop) * 0.5);
    g.box(plane, vMid, u0 + 2, plane + dir * 1, vMid, u1 - 2, bronzeGold);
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

function addEmberLamp(g, x, yTop, z, dropCells, bronzeColor, obsidianColor) {
  g.box(x, yTop - dropCells, z, x, yTop, z, obsidianColor);
  g.box(x - 2, yTop - dropCells - 1, z - 2, x + 2, yTop - dropCells, z + 2, bronzeColor);
  g.box(x - 2, yTop - dropCells - 5, z - 2, x + 2, yTop - dropCells - 4, z + 2, bronzeColor);
  // Warm ember core (`emissive_lamp`)
  g.box(x - 1, yTop - dropCells - 3, z - 1, x + 1, yTop - dropCells - 2, z + 1, 0xf57e33, 'emissive_lamp');
}

const LA26_HEX_MAT = new Map([
  [0x1f1d24, 'ashlar'],
  [0x27282c, 'forged_metal'],
  [0x282530, 'tile'],
  [0x2a242c, 'ashlar'],
  [0x302b3a, 'ashlar'],
  [0x403e44, 'ashlar'],
  [0x514e57, 'ashlar'],
  [0x74707a, 'ashlar'],
  [0x7a592b, 'brass'],
  [0x882420, 'fabric'],
  [0x8b3a2e, 'tile'],
  [0x8d2320, 'fabric'],
  [0x8ea4a8, 'glass'],
  [0x9b2a22, 'fabric'],
  [0xb68942, 'brass'],
  [0xc8c0d4, 'glass'],
  [0xd96b27, 'emissive_rune'],
  [0xf57e33, 'emissive_rune'],
]);

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const matFnMap = new WeakMap();
  const tagMat = (val, key) => {
    if (typeof val === 'function') matFnMap.set(val, key);
    return val;
  };
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, color, mat) => {
    const resolved =
      mat === 'emissive_lamp'
        ? 'emissive_rune'
        : mat
          ? mat
          : typeof color === 'function'
            ? matFnMap.get(color) || 'ashlar'
            : LA26_HEX_MAT.get(color) || 'ashlar';
    return _origBox(x0, y0, z0, x1, y1, z1, color, resolved);
  };

  // Palette: 1-voxel paint() semantic materials (ashlar, brass, forged_metal, tile, fabric)
  const basaltPlinth = tagMat(paint('ashlar', 0x403e44), 'ashlar');
  const basaltWall = tagMat(paint('ashlar', 0x514e57), 'ashlar');
  const ashTrim = tagMat(paint('ashlar', 0x74707a), 'ashlar');
  const obsidianCore = tagMat(paint('ashlar', 0x1f1d24), 'ashlar');
  const obsidianGloss = tagMat(paint('ashlar', 0x302b3a), 'ashlar');
  const bronzeGold = tagMat(paint('metal', 0xb68942), 'brass');
  const darkBronze = tagMat(paint('metal', 0x7a592b), 'brass');
  const forgedIron = tagMat(solidTone(0x27282c), 'forged_metal');
  const roofObsidian = tagMat(paint('tile', 0x282530), 'tile');
  const crimsonCloth = tagMat(paint('silk', 0x882420), 'fabric');
  const emberGem = tagMat(paint('metal', 0xd96b27), 'emissive_rune');

  // 1. Grounded Basalt Plinth, Obsidian Corner Bases, Counter Pedestals & Steps (100% solid to gy = 0)
  g.box(A - 6, 0, C - 6, B + 6, GRADE, D_WALL + 6, basaltPlinth);
  // Front market display apron & basalt steps grounded to gy = 0
  g.box(A + 2, 0, D_WALL + 4, B - 2, GRADE, D_WALL + 22, basaltPlinth);
  g.box(MID - 24, 0, D_WALL + 22, MID + 24, GRADE - 5, D_WALL + 27, basaltPlinth);
  g.box(MID - 18, 0, D_WALL + 27, MID + 18, GRADE - 9, D_WALL + 31, basaltPlinth);
  // Rear warehouse stone landing grounded to gy = 0
  g.box(MID - 20, 0, C - 14, MID + 20, GRADE, C - 4, basaltPlinth);
  // Left & right obsidian corner pedestals flaring out to gy = 0 (`黑曜石角墩`)
  for (const [qx, qz, sx, sz] of [
    [A, C, -1, -1],
    [B, C, 1, -1],
    [A, D_WALL, -1, 1],
    [B, D_WALL, 1, 1],
  ]) {
    g.box(qx + sx * 7, 0, qz + sz * 7, qx - sx * 2, GRADE + 16, qz - sz * 2, obsidianCore);
    g.box(qx + sx * 5, GRADE + 16, qz + sz * 5, qx - sx * 1, PLATE, qz - sz * 1, obsidianGloss);
    // Bronze collar bands locking obsidian corner piers
    for (const by of [GRADE + 6, GRADE + 24, GRADE + 48, PLATE - 3]) {
      g.box(qx + sx * 6, by, qz + sz * 6, qx - sx * 1, by + 2, qz - sz * 1, bronzeGold);
    }
  }

  // 2. Main 1-Story Angular Basalt Stall Shell (5-cell walls)
  g.box(A, GRADE, C, B, GRADE + 18, D_WALL, basaltPlinth);
  g.box(A, GRADE + 19, C, B, PLATE, D_WALL, basaltWall);

  // Carve spacious walkable interior (front ware-display pavilion + rear stock & ledger room)
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  // Dressed basalt floor slabs
  g.box(A + 5, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, basaltPlinth);

  // 3. Four-Sided Wall Frames, Faceted Piers & Bronze-Trimmed Horizontal Courses
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const longPiers = [A + 4, A + 36, A + 66, B - 66, B - 36, B - 4];
  const sidePiers = [C + 4, MIDZ - 18, MIDZ + 18, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, ashTrim);
    stamp(A, GRADE + 17, 0, B, GRADE + 19, 4, bronzeGold);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, obsidianCore);
    stamp(A, PLATE - 1, 0, B, PLATE, 5, bronzeGold);
    for (const u of longPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 18, half: 3, stone: obsidianCore, trim: bronzeGold });
      steppedPier(stamp, { center: u, base: GRADE + 19, spring: PLATE - 3, half: 2, stone: basaltPlinth, trim: bronzeGold });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, ashTrim);
    stamp(C, GRADE + 17, 0, D_WALL, GRADE + 19, 4, bronzeGold);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, obsidianCore);
    stamp(C, PLATE - 1, 0, D_WALL, PLATE, 5, bronzeGold);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 18, half: 3, stone: obsidianCore, trim: bronzeGold });
      steppedPier(stamp, { center: u, base: GRADE + 19, spring: PLATE - 3, half: 2, stone: basaltPlinth, trim: bronzeGold });
    }
  }

  // 4. Front Wide Market Portal, Stepped Obsidian Display Counters, Wrought-Iron Hanging Sign & Awning Canopy
  g.clearBox(MID - 15, GRADE + 1, D_WALL - 6, MID + 15, GRADE + 38, D_WALL + 6);
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 25,
    radius: 15,
    thickness: 4,
    depth: 4,
    stone: obsidianCore,
    joint: bronzeGold,
    key: emberGem,
  });
  // Rear warehouse doorway
  g.clearBox(MID - 10, GRADE + 1, C - 6, MID + 10, GRADE + 32, C + 6);
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 22,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: obsidianCore,
    joint: bronzeGold,
    key: ashTrim,
  });

  // Front Stepped Obsidian Ware / Dagger / Amulet Display Counters (`正面黑曜器皿/匕首/护符阶梯展柜`, grounded to gy = 0)
  for (const [cx0, cx1] of [[A + 12, MID - 20], [MID + 20, B - 12]]) {
    // Grounded stone counter pedestal to gy = 0
    g.box(cx0, 0, D_WALL + 6, cx1, GRADE + 11, D_WALL + 16, basaltPlinth);
    // Lower front display tier (crimson cloth draped)
    g.box(cx0, GRADE + 11, D_WALL + 11, cx1, GRADE + 13, D_WALL + 16, crimsonCloth);
    // Upper rear stepped display tier
    g.box(cx0, GRADE + 11, D_WALL + 6, cx1, GRADE + 17, D_WALL + 11, obsidianCore);
    g.box(cx0, GRADE + 17, D_WALL + 6, cx1, GRADE + 18, D_WALL + 11, bronzeGold);
    // Display items: carved obsidian vessels, volcanic daggers & bronze-ember amulets
    for (let ix = cx0 + 5; ix <= cx1 - 6; ix += 10) {
      // Obsidian vessel on upper tier
      g.box(ix - 1, GRADE + 18, D_WALL + 7, ix + 1, GRADE + 22, D_WALL + 9, obsidianGloss);
      g.box(ix - 1, GRADE + 22, D_WALL + 7, ix + 1, GRADE + 22, D_WALL + 9, bronzeGold);
      // Obsidian dagger & amber amulet on lower tier
      g.box(ix - 2, GRADE + 14, D_WALL + 12, ix + 2, GRADE + 15, D_WALL + 14, obsidianCore);
      g.box(ix + 2, GRADE + 14, D_WALL + 13, ix + 3, GRADE + 15, D_WALL + 14, emberGem);
    }
  }

  // Front angular basalt-and-bronze canopy columns grounded solid to gy = 0
  for (const px of [A + 8, MID - 20, MID + 20, B - 8]) {
    g.box(px - 3, 0, D_WALL + 18, px + 3, GRADE + 7, D_WALL + 23, obsidianCore);
    g.box(px - 2, GRADE + 7, D_WALL + 19, px + 2, PLATE - 12, D_WALL + 22, basaltPlinth);
    g.box(px - 3, PLATE - 15, D_WALL + 18, px + 3, PLATE - 12, D_WALL + 23, bronzeGold);
  }
  // Sharp sloped bronze-edged front market canopy
  g.box(A + 5, PLATE - 13, D_WALL + 18, B - 5, PLATE - 10, D_WALL + 23, obsidianCore);
  for (let i = 0; i < 9; i += 1) {
    g.box(A + 3, PLATE - 10 + i, D_WALL + 1, B - 3, PLATE - 9 + i, D_WALL + 24 - i * 2, roofObsidian);
  }
  g.box(A + 2, PLATE - 10, D_WALL + 23, B - 2, PLATE - 9, D_WALL + 25, bronzeGold);

  // Projecting Wrought-Iron Hanging Shop Sign (`锻铁悬招`) with obsidian dagger emblem on front-right corner
  g.box(B - 8, PLATE - 12, D_WALL + 23, B - 6, PLATE - 10, D_WALL + 34, forgedIron);
  g.box(B - 7, PLATE - 26, D_WALL + 26, B - 7, PLATE - 12, D_WALL + 32, obsidianCore);
  g.box(B - 8, PLATE - 25, D_WALL + 27, B - 6, PLATE - 24, D_WALL + 31, bronzeGold);
  g.box(B - 8, PLATE - 15, D_WALL + 27, B - 6, PLATE - 14, D_WALL + 31, bronzeGold);
  g.box(B - 8, PLATE - 22, D_WALL + 28, B - 6, PLATE - 17, D_WALL + 30, emberGem);

  // 5. Stone-Framed Transparent Glass Windows (`glassPanes = 16 >= 14`, zero emissive glass)
  const glassRecords = [];
  // Front facade: 4 windows
  for (const wx of [A + 20, A + 50, B - 50, B - 20]) {
    addBasaltBronzeWindow(g, 'front', D_WALL, wx, GRADE + 22, 7, 24, obsidianCore, bronzeGold, glassRecords);
  }
  // Rear facade: 4 windows
  for (const wx of [A + 20, A + 50, B - 50, B - 20]) {
    addBasaltBronzeWindow(g, 'rear', C, wx, GRADE + 22, 7, 24, obsidianCore, bronzeGold, glassRecords);
  }
  // Left & Right gable facades: 3 lower windows + 1 upper gable window per side = 8 -> total 16 glassPanes
  for (const [face, plane] of [['left', A], ['right', B]]) {
    for (const wz of [C + 18, MIDZ, D_WALL - 18]) {
      addBasaltBronzeWindow(g, face, plane, wz, GRADE + 22, 7, 24, obsidianCore, bronzeGold, glassRecords);
    }
    addBasaltBronzeWindow(g, face, plane, MIDZ, PLATE + 6, 7, 18, obsidianCore, bronzeGold, glassRecords);
  }

  // 6. Sharp Obsidian-Crested Pitched Roof (`lockRoof`) + Serrated Dragon-Scale Ridge Spine & Horn Finials
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D_WALL,
    plate: PLATE,
    rise: RIDGE_RISE,
    hip: false,
    kick: 4,
    sag: 0,
    cover: roofObsidian,
    wall: basaltWall,
    over: 10,
  });
  // Re-cut upper gable windows cleanly through gable fill
  g.clearBox(A - 4, PLATE + 8, MIDZ - 5, A + 5, PLATE + 22, MIDZ + 5);
  g.clearBox(B - 5, PLATE + 8, MIDZ - 5, B + 4, PLATE + 22, MIDZ + 5);

  const ridgeY = PLATE + RIDGE_RISE;
  // Bronze ridge spine & serrated obsidian dragon-scale ridge crest (`黑曜脊饰`)
  g.box(A - 12, ridgeY - 1, MIDZ - 2, B + 12, ridgeY + 2, MIDZ + 2, bronzeGold);
  for (let rx = A - 4; rx <= B + 4; rx += 12) {
    g.box(rx - 2, ridgeY + 2, MIDZ - 1, rx + 2, ridgeY + 7, MIDZ + 1, obsidianCore);
    g.box(rx - 1, ridgeY + 7, MIDZ - 1, rx + 1, ridgeY + 10, MIDZ + 1, bronzeGold);
  }
  // Upturned dragon-horn gable finials at left and right peaks
  for (const [gx, dir] of [[A - 12, -1], [B + 12, 1]]) {
    for (let i = 0; i < 10; i += 1) {
      g.box(gx + dir * i, ridgeY + 1 + i, MIDZ - 1, gx + dir * (i + 1), ridgeY + 3 + i, MIDZ + 1, obsidianCore);
    }
    g.box(gx + dir * 9, ridgeY + 11, MIDZ - 1, gx + dir * 11, ridgeY + 14, MIDZ + 1, bronzeGold);
  }

  // 7. Walkable Interior: Front Open Display Pavilion & Rear Stock/Ledger Room
  for (const bx of [A + 36, A + 66, B - 66, B - 36]) {
    g.box(bx - 2, PLATE - 7, C + 5, bx + 2, PLATE - 3, D_WALL - 5, obsidianCore);
  }
  // Low bronze-capped divider between front display bay & rear stockroom (wide central walk-through)
  g.box(A + 6, GRADE + 1, MIDZ - 8, MID - 16, GRADE + 16, MIDZ - 5, basaltPlinth);
  g.box(A + 6, GRADE + 16, MIDZ - 8, MID - 16, GRADE + 17, MIDZ - 5, bronzeGold);
  g.box(MID + 16, GRADE + 1, MIDZ - 8, B - 6, GRADE + 16, MIDZ - 5, basaltPlinth);
  g.box(MID + 16, GRADE + 16, MIDZ - 8, B - 6, GRADE + 17, MIDZ - 5, bronzeGold);

  // Front display bay: obsidian plinth showcases & forged weapon rack
  g.box(A + 16, GRADE + 1, D_WALL - 24, A + 34, GRADE + 14, D_WALL - 14, obsidianCore);
  g.box(A + 15, GRADE + 14, D_WALL - 25, A + 35, GRADE + 15, D_WALL - 13, crimsonCloth);
  g.box(B - 34, GRADE + 1, D_WALL - 24, B - 16, GRADE + 14, D_WALL - 14, obsidianCore);
  g.box(B - 35, GRADE + 14, D_WALL - 25, B - 15, GRADE + 15, D_WALL - 13, bronzeGold);

  // Rear stock & ledger room: obsidian ingot crates, ware shelves & merchant ledger desk
  g.box(A + 12, GRADE + 1, C + 8, A + 42, GRADE + 26, C + 14, darkBronze);
  g.clearBox(A + 14, GRADE + 4, C + 10, A + 40, GRADE + 24, C + 15);
  for (const sy of [GRADE + 10, GRADE + 18]) {
    g.box(A + 13, sy, C + 9, A + 41, sy + 1, C + 14, bronzeGold);
    g.box(A + 16, sy + 2, C + 10, A + 22, sy + 5, C + 13, obsidianGloss);
    g.box(A + 28, sy + 2, C + 10, A + 34, sy + 5, C + 13, obsidianCore);
  }
  // Merchant ledger desk in north-east corner
  g.box(B - 38, GRADE + 1, C + 10, B - 14, GRADE + 13, C + 22, obsidianCore);
  g.box(B - 39, GRADE + 13, C + 9, B - 13, GRADE + 15, C + 23, bronzeGold);

  // 8. Angular Ember Hanging Lanterns (`余烬挂灯`, emissive_lamp)
  for (const lx of [A + 22, MID - 20, MID + 20, B - 22]) {
    addEmberLamp(g, lx, PLATE - 13, D_WALL + 20, 9, bronzeGold, obsidianCore);
  }
  addEmberLamp(g, MID, GRADE + 36, C - 5, 6, bronzeGold, obsidianCore);
  addEmberLamp(g, A + 42, PLATE - 7, MIDZ + 12, 14, bronzeGold, obsidianCore);
  addEmberLamp(g, B - 42, PLATE - 7, MIDZ + 12, 14, bronzeGold, obsidianCore);

  // 9. 12 Crimson & Black-Gold Sun Awnings and Dragon-Crest Banners (`clothParts: 12 >= 10`)
  const bannerAnchors = [
    // Front crimson & black-gold sun awning drapes (4)
    { axis: 'z', x: A + 22, y: PLATE - 13, z: D_WALL + 22, w: 0.9, h: 1.42, tint: 0x8d2320, phase: 0.2 },
    { axis: 'z', x: A + 50, y: PLATE - 13, z: D_WALL + 22, w: 0.9, h: 1.42, tint: 0x2a242c, phase: 0.8 },
    { axis: 'z', x: B - 50, y: PLATE - 13, z: D_WALL + 22, w: 0.9, h: 1.42, tint: 0x2a242c, phase: 1.4 },
    { axis: 'z', x: B - 22, y: PLATE - 13, z: D_WALL + 22, w: 0.9, h: 1.42, tint: 0x8d2320, phase: 2.0 },
    // Front main facade dragon-crest banners (2)
    { axis: 'z', x: MID - 24, y: PLATE - 6, z: D_WALL + 4, w: 0.58, h: 1.45, tint: 0x9b2a22, phase: 2.6 },
    { axis: 'z', x: MID + 24, y: PLATE - 6, z: D_WALL + 4, w: 0.58, h: 1.45, tint: 0x9b2a22, phase: 3.2 },
    // Rear facade dragon banners (2)
    { axis: 'z', x: A + 36, y: PLATE - 6, z: C - 4, w: 0.62, h: 1.45, tint: 0x8d2320, phase: 3.8 },
    { axis: 'z', x: B - 36, y: PLATE - 6, z: C - 4, w: 0.62, h: 1.45, tint: 0x8d2320, phase: 4.4 },
    // Left & Right gable banners (2 per side)
    { axis: 'x', x: A - 4, y: PLATE - 6, z: MIDZ - 18, w: 0.6, h: 1.42, tint: 0x8d2320, phase: 0.5 },
    { axis: 'x', x: A - 4, y: PLATE - 6, z: MIDZ + 18, w: 0.6, h: 1.42, tint: 0x2a242c, phase: 1.9 },
    { axis: 'x', x: B + 4, y: PLATE - 6, z: MIDZ - 18, w: 0.6, h: 1.42, tint: 0x2a242c, phase: 3.1 },
    { axis: 'x', x: B + 4, y: PLATE - 6, z: MIDZ + 18, w: 0.6, h: 1.42, tint: 0x8d2320, phase: 4.7 },
  ];

  // Physical bronze crossbars mounting every banner
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      g.box(b.x - 5, b.y, b.z - 1, b.x + 5, b.y + 1, b.z + 1, bronzeGold);
    } else {
      g.box(b.x - 1, b.y, b.z - 5, b.x + 1, b.y + 1, b.z + 5, bronzeGold);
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
        tint: 0xc8c0d4,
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
    culture: 'dragonborn',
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.2813},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.3813},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.2813},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.3059,"y":0,"z":0.0703},"yaw":3.1416},"contactLocal":{"position":{"x":-1.3059,"y":0,"z":-0.6797},"yaw":3.1416},"exitLocal":{"position":{"x":-1.3059,"y":0,"z":0.0703},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.3059,"y":0,"z":-0.1156},"yaw":3.1416},"contactLocal":{"position":{"x":1.3059,"y":0,"z":-0.8156},"yaw":3.1416},"exitLocal":{"position":{"x":1.3059,"y":0,"z":-0.1156},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.3813]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.3059,0,-0.6797],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.3059,0,-0.8156],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.2376,9.3625,9.8626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.6468,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.2686,"z":0,"hx":2.4577,"hz":3.4438,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.4977,"z":0,"hx":2.2286,"hz":3.4438,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.0398,0,0],[1.3834,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.2686,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.4977,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.6468,"z":0,"hx":2.0795,"hz":3.4438,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.1196,"z":0,"hx":2.6068,"hz":3.4438,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.607,0,0],[0.8162,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.6468,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.1196,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
