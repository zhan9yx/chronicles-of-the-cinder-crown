/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la13_herb_kiln_drying_house.js
 * Session 4 LA13 Batch A #5: `c6_guild_herb_kiln_drying_house` (药草烘房).
 * Authentic 2-story walkable frontier herb-drying kiln house (`VS = 1/16`, `GRADE = 14`,
 * `minY = -0.875m`) with a towering stepped brick-and-stone kiln chimney containing a true
 * continuous hollow flue and empty arched firebox (zero static fire or fake smoke), copper
 * rain ventilation cowl, front herb-receiving porch, cantilevered side herb-drying racks,
 * tiered louvered eaves, 20 transparent timber-lattice glass panes, warm lanterns, and
 * 6 herb guild banners.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_herb_kiln_drying_house';

const VS = 1 / 16; // 0.0625m
const W = 224;
const H = 228;
const D = 180;

const A = 32;
const B = 192;
const C = 40;
const D_WALL = 146;
const MID = 112;
const MIDZ = 93;

const GRADE = 14;
const FLOOR2 = 66; // Story 1 clear height 14..64 (50 cells = 3.125m)
const PLATE = 114; // Story 2 clear height 66..114 (48 cells = 3.0m)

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
  shortName: 'herb_kiln_drying_house',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
});

// Semantic material surface craft (VoxelV3SurfaceCraft.paint, 1-voxel native sampling):
// stone_masonry: coursedStone, solidTone; brick_masonry: kilnBrick; roof_tile: roofTile; timber_frame: floorPlank
function coursedStone(lowHex, highHex) {
  return paint('ashlar', highHex);
}

function kilnBrick(lowHex, highHex) {
  return paint('ashlar', highHex);
}

function solidTone(baseHex) {
  return paint('plaster', baseHex);
}

function roofTile(baseHex) {
  return paint('tile', baseHex);
}

function floorPlank(baseHex) {
  return paint('timber', baseHex);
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

function makeMapper(g, gradeCells) {
  const occ = measureOccupied(g);
  const vs = g.voxelSizeMeters;
  const midX = (occ.minX + occ.maxX + 1) * 0.5;
  const midZ = (occ.minZ + occ.maxZ + 1) * 0.5;
  return {
    occ,
    vs,
    toX: (c) => +((c - midX) * vs).toFixed(4),
    toY: (c) => +((c - gradeCells) * vs).toFixed(4),
    toZ: (c) => +((c - midZ) * vs).toFixed(4),
    sizeW: +((occ.maxX - occ.minX + 1) * vs).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * vs).toFixed(4),
    minYM: +(-(gradeCells * vs)).toFixed(5),
  };
}

function stampBracket(g, x0, y0, z0, x1, y1, z1, fn) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, fn);
  }
}

function stampDoorLantern(g, cx, topY, cz, ironFn, copperFn) {
  g.box(cx, topY - 3, cz, cx, topY, cz, ironFn);
  g.box(cx - 2, topY - 5, cz - 2, cx + 2, topY - 4, cz + 2, copperFn);
  g.box(cx - 1, topY - 9, cz - 1, cx + 1, topY - 6, cz + 1, 0xffcc66, 'emissive_lamp');
  g.box(cx - 2, topY - 11, cz - 2, cx + 2, topY - 10, cz + 2, ironFn);
}

function cutTimberLatticeWindow(
  g,
  glassSpecs,
  { axis, wallOuter, inwardSign, centerU, y0, halfU = 8, height = 24, frameFn, latticeFn, sillFn, tint = 0xd6e2dc }
) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 5);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 5);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const mullionPlane = wallOuter + inwardSign * 1;
  const trimOut = wallOuter - inwardSign * 2;
  const sillOut = wallOuter - inwardSign * 3;
  const transomY = y0 + Math.floor(height * 0.52);

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y0 + height, d1);
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillFn);
    g.box(u0 - 2, y0 + height + 1, Math.min(sillOut, wallOuter), u1 + 2, y0 + height + 3, Math.max(sillOut, wallOuter), frameFn);
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, y0 + height, Math.max(trimOut, wallOuter), frameFn);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, y0 + height, Math.max(trimOut, wallOuter), frameFn);
    g.box(centerU, y0, mullionPlane, centerU, y0 + height, mullionPlane, latticeFn);
    g.box(u0, transomY, mullionPlane, u1, transomY, mullionPlane, latticeFn);

    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: wallOuter + inwardSign * 2.2 + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height + 1,
      tint,
    });
  } else {
    g.clearBox(d0, y0, u0, d1, y0 + height, u1);
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillFn);
    g.box(Math.min(sillOut, wallOuter), y0 + height + 1, u0 - 2, Math.max(sillOut, wallOuter), y0 + height + 3, u1 + 2, frameFn);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), y0 + height, u0 - 1, frameFn);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), y0 + height, u1 + 2, frameFn);
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height, centerU, latticeFn);
    g.box(mullionPlane, transomY, u0, mullionPlane, transomY, u1, latticeFn);

    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 2.2 + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height + 1,
      tint,
    });
  }
}

function buildInteriorMeta(mapper) {
  const story1H = +((FLOOR2 - 2 - GRADE) * VS).toFixed(4); // 3.125m
  const story2H = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.0m

  const roomCx = mapper.toX(MID);
  const roomCz = mapper.toZ(MIDZ);
  const roomHx = +(((B - A - 10) * 0.5) * VS).toFixed(4);
  const roomHz = +(((D_WALL - C - 10) * 0.5) * VS).toFixed(4);

  return Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([story1H, story2H]),
    door: Object.freeze({
      x: mapper.toX(MID),
      y: 0,
      z: mapper.toZ(D_WALL),
      widthM: +(22 * VS).toFixed(4),
      heightM: +(32 * VS).toFixed(4),
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '一层砖拱热风烘窑室与药草分拣台',
        story: 1,
        floorY: 0,
        heightM: story1H,
        center: Object.freeze({ x: roomCx, y: 0, z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: +(story1H * 0.5).toFixed(4), z: roomHz }),
        features: Object.freeze(['砖拱空腔热风烘窑膛', '贯通净烟道', '重木药草分拣台', '西翼登阁木阶梯']),
      }),
      Object.freeze({
        roomId: 2,
        name: '二层透风木格烘干阁楼与药包陈列架',
        story: 2,
        floorY: +((FLOOR2 - GRADE) * VS).toFixed(4),
        heightM: story2H,
        center: Object.freeze({ x: roomCx, y: +((FLOOR2 - GRADE) * VS).toFixed(4), z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: +(story2H * 0.5).toFixed(4), z: roomHz }),
        features: Object.freeze(['透风木格烘干楼板', '双列药包陈列烘干架', '高窗通风百叶檐', '山墙采光木桁架']),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (c) => +((c - MID) * VS).toFixed(4),
  toY: (c) => +(c * VS).toFixed(4),
  toZ: (c) => +((c - MIDZ) * VS).toFixed(4),
});

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const glassSpecs = [];

  // Palette: frontier weathered masonry + terracotta kiln brick + warm timber + verdigris copper cowl + dried herbs
  const plinthStone = coursedStone(0x747068, 0x8d887e);
  const wallStone = coursedStone(0xa99e8e, 0xc2b7a6);
  const upperPlaster = coursedStone(0xcfc5b2, 0xe0d7c5);
  const trimStone = solidTone(0xd8d0c1);
  const jointStone = solidTone(0x888175);
  const redBrick = kilnBrick(0x8c4738, 0xa85845);
  const darkTimber = solidTone(0x553b27);
  const oakTimber = solidTone(0x7d5839);
  const floorOak = floorPlank(0x9a7550);
  const flagStone = floorPlank(0x8c877c);
  const slateTile = roofTile(0x4a5259);
  const forgedIron = solidTone(0x2e3236);
  const verdigrisCopper = roofTile(0x4b8072);
  const brightCopper = solidTone(0xb06b3b);
  const driedHerbGreen = solidTone(0x4e6e48);
  const driedHerbGold = solidTone(0xa88b47);

  // 1. Deep Grounded Plinth (y = 0..GRADE, 100% solid to gy = 0)
  // Main building foundation, front herb-receiving porch stone terrace, and rear kiln base
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, plinthStone);
  // Front porch stone platform & approach steps grounded to gy = 0
  g.box(MID - 28, 0, D_WALL + 4, MID + 28, GRADE, D_WALL + 20, plinthStone);
  g.box(MID - 24, 0, D_WALL + 20, MID + 24, GRADE - 4, D_WALL + 25, plinthStone);
  g.box(MID - 22, 0, D_WALL + 25, MID + 22, GRADE - 8, D_WALL + 29, plinthStone);
  // Rear service step & kiln chimney deep masonry plinth grounded to gy = 0
  g.box(A + 44, 0, C - 14, A + 80, GRADE, C - 4, plinthStone);
  g.box(144, 0, 14, 176, GRADE + 6, C + 6, plinthStone);

  // 2. Main 2-Story Structural Shell (5-cell thick walls)
  g.box(A, GRADE, C, B, FLOOR2, D_WALL, wallStone);
  g.box(A, FLOOR2 + 1, C, B, PLATE, D_WALL, upperPlaster);

  // Carve authentic walkable interiors for Story 1 & Story 2
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, FLOOR2 - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2 + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);

  // Floors: Story 1 flagstone, Story 2 slatted oak drying floor with warm-air vents
  g.box(A + 5, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, flagStone);
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D_WALL - 5, floorOak);
  // Warm-air drying floor grille slots over the kiln zone on Story 2
  for (let gx = B - 48; gx <= B - 16; gx += 6) {
    g.clearBox(gx, FLOOR2 - 1, C + 12, gx + 1, FLOOR2, C + 44);
  }

  // 3. Four-Sided Wall Frames, Timber Framing & Graded Stepped Stone Buttresses
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const frontPiers = [A + 4, A + 42, MID - 26, MID + 26, B - 42, B - 4];
  const rearPiers = [A + 4, A + 40, A + 78, A + 108, B - 4];
  const sidePiers = [C + 4, MIDZ - 22, MIDZ + 22, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, trimStone);
    stamp(A, FLOOR2 - 2, 0, B, FLOOR2 + 1, 3, darkTimber);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, darkTimber);
  }
  for (const u of frontPiers) {
    steppedPier(frontStamp, { center: u, base: 0, spring: FLOOR2 - 2, half: 4, stone: wallStone, trim: trimStone });
    steppedPier(frontStamp, { center: u, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: darkTimber, trim: oakTimber });
  }
  for (const u of rearPiers) {
    steppedPier(rearStamp, { center: u, base: 0, spring: FLOOR2 - 2, half: 4, stone: wallStone, trim: trimStone });
    steppedPier(rearStamp, { center: u, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: darkTimber, trim: oakTimber });
  }

  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, trimStone);
    stamp(C, FLOOR2 - 2, 0, D_WALL, FLOOR2 + 1, 3, darkTimber);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, darkTimber);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: FLOOR2 - 2, half: 4, stone: wallStone, trim: trimStone });
      steppedPier(stamp, { center: u, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: darkTimber, trim: oakTimber });
    }
  }

  // 4. Front Herb-Receiving Porch (`采药收货门廊`) & Main Arched Portal
  g.clearBox(MID - 11, GRADE + 1, D_WALL - 6, MID + 11, GRADE + 26, D_WALL + 6);
  for (let x = MID - 11; x <= MID + 11; x += 1) {
    const dx = (x - MID) / 11;
    const archTop = GRADE + 25 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 9);
    g.clearBox(x, GRADE + 25, D_WALL - 6, x, archTop, D_WALL + 6);
  }
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 24,
    radius: 11,
    thickness: 4,
    depth: 4,
    stone: trimStone,
    joint: jointStone,
    key: oakTimber,
  });

  // Front porch timber posts grounded on stone plinths + sloped rain-shedding porch roof
  for (const px of [MID - 24, MID - 10, MID + 10, MID + 24]) {
    g.box(px - 2, GRADE + 1, D_WALL + 15, px + 2, GRADE + 6, D_WALL + 19, trimStone);
    g.box(px - 1, GRADE + 7, D_WALL + 16, px + 1, FLOOR2 - 6, D_WALL + 18, darkTimber);
    stampBracket(g, px, FLOOR2 - 14, D_WALL + 16, px, FLOOR2 - 6, D_WALL + 5, oakTimber);
  }
  g.box(MID - 26, FLOOR2 - 8, D_WALL + 15, MID + 26, FLOOR2 - 5, D_WALL + 19, darkTimber);
  for (let step = 0; step <= 16; step += 2) {
    const pz = D_WALL + 20 - step;
    const py = FLOOR2 - 8 + Math.floor(step * 0.65);
    g.box(MID - 28, py, pz - 1, MID + 28, py + 1, pz, slateTile);
  }

  // Rear firewood/herb service arched doorway (west of kiln chimney)
  const rearDoorX = A + 60;
  g.clearBox(rearDoorX - 7, GRADE + 1, C - 6, rearDoorX + 7, GRADE + 24, C + 6);
  archRing(rearStamp, {
    center: rearDoorX,
    spring: GRADE + 21,
    radius: 7,
    thickness: 3,
    depth: 4,
    stone: trimStone,
    joint: jointStone,
    key: redBrick,
  });

  // 5. Towering Stepped Brick-and-Stone Kiln Chimney with True Continuous Hollow Flue & Empty Hearth
  // Centered at (cx = 160, cz = 30), grounded solidly to gy = 0
  const kilX = 160;
  const kilZ = 30;
  // Lower heavy brick kiln chamber & stepped base (y = GRADE..FLOOR2+8)
  g.box(kilX - 14, GRADE, kilZ - 14, kilX + 14, FLOOR2 + 6, C + 4, redBrick);
  g.box(kilX - 15, GRADE + 14, kilZ - 15, kilX + 15, GRADE + 16, C + 2, trimStone);
  g.box(kilX - 15, FLOOR2 + 5, kilZ - 15, kilX + 15, FLOOR2 + 7, C + 2, trimStone);
  // Mid stepped kiln shaft (y = FLOOR2+7..PLATE+24)
  g.box(kilX - 11, FLOOR2 + 7, kilZ - 11, kilX + 11, PLATE + 4, kilZ + 11, redBrick);
  g.box(kilX - 12, PLATE + 3, kilZ - 12, kilX + 12, PLATE + 5, kilZ + 12, trimStone);
  g.box(kilX - 9, PLATE + 5, kilZ - 9, kilX + 9, PLATE + 34, kilZ + 9, redBrick);
  g.box(kilX - 10, PLATE + 33, kilZ - 10, kilX + 10, PLATE + 35, kilZ + 10, trimStone);
  // Upper towering flue stack (y = PLATE+35..PLATE+82 = 196)
  g.box(kilX - 7, PLATE + 35, kilZ - 7, kilX + 7, PLATE + 82, kilZ + 7, redBrick);
  // Brick corbelled crown collar + forged iron flue straps
  g.box(kilX - 9, PLATE + 80, kilZ - 9, kilX + 9, PLATE + 83, kilZ + 9, trimStone);
  g.box(kilX - 8, PLATE + 56, kilZ - 8, kilX + 8, PLATE + 57, kilZ + 8, forgedIron);
  // Open-sided Copper Rain & Ventilation Cowl (`顶部铜质防雨通风帽`, y = 197..216)
  for (const [dx, dz] of [
    [-6, -6],
    [6, -6],
    [-6, 6],
    [6, 6],
  ]) {
    g.box(kilX + dx - 1, PLATE + 84, kilZ + dz - 1, kilX + dx + 1, PLATE + 94, kilZ + dz + 1, forgedIron);
  }
  for (let dy = 0; dy <= 12; dy += 2) {
    const r = Math.max(1, 10 - Math.floor(dy * 0.75));
    g.box(kilX - r, PLATE + 94 + dy, kilZ - r, kilX + r, PLATE + 95 + dy, kilZ + r, dy % 4 === 0 ? brightCopper : verdigrisCopper);
  }
  g.box(kilX, PLATE + 106, kilZ, kilX, PLATE + 112, kilZ, brightCopper);

  // 6. Tiered Louvered Ventilation Eaves (`阶梯通风百叶檐`) & Cantilevered Side Herb-Drying Racks (`侧墙悬挑晾草木架`)
  // Louvered ventilation eaves along Front & Rear at FLOOR2 and PLATE
  for (const [eaveY, proj] of [
    [FLOOR2 + 2, 7],
    [PLATE + 1, 8],
  ]) {
    for (let s = 2; s <= proj; s += 2) {
      const yc = eaveY - Math.floor(s * 0.45);
      // Front louvers
      g.box(A + 2, yc, D_WALL + s, B - 2, yc + 1, D_WALL + s + 1, s % 4 === 0 ? darkTimber : oakTimber);
      // Rear louvers (stopping west of kiln shaft)
      g.box(A + 2, yc, C - s - 1, kilX - 15, yc + 1, C - s, s % 4 === 0 ? darkTimber : oakTimber);
    }
    for (const px of frontPiers) {
      stampBracket(g, px, eaveY - 8, D_WALL + 1, px, eaveY - 2, D_WALL + proj - 1, darkTimber);
    }
    for (const px of [A + 4, A + 40, A + 78, A + 108]) {
      stampBracket(g, px, eaveY - 8, C - 1, px, eaveY - 2, C - proj + 1, darkTimber);
    }
  }

  // Cantilevered Side Herb-Drying Racks (`侧墙悬挑晾草木架`) with hanging dried herb bundles on Left & Right
  for (const [sx, sDir] of [
    [A, -1],
    [B, 1],
  ]) {
    for (const rackY of [FLOOR2 - 2, PLATE - 2]) {
      const rxOut = sx + sDir * 9;
      // Timber brackets & horizontal drying rails
      for (const rz of sidePiers) {
        stampBracket(g, sx + sDir, rackY - 10, rz, rxOut, rackY - 1, rz, darkTimber);
      }
      g.box(Math.min(sx + sDir * 2, rxOut), rackY, C + 6, Math.max(sx + sDir * 2, rxOut), rackY + 1, D_WALL - 6, oakTimber);
      // Sloped rain-cover eave over the drying rack
      for (let s = 2; s <= 10; s += 2) {
        const ex = sx + sDir * s;
        const ey = rackY + 8 - Math.floor(s * 0.5);
        g.box(ex, ey, C + 4, ex + sDir, ey + 1, D_WALL - 4, slateTile);
      }
      // Hanging dried herb bundles suspended beneath the drying rail
      for (let hz = C + 16; hz <= D_WALL - 16; hz += 14) {
        const hx = sx + sDir * 6;
        g.box(hx - 1, rackY - 7, hz - 2, hx + 1, rackY - 1, hz + 2, (hz / 14) % 2 === 0 ? driedHerbGreen : driedHerbGold);
      }
    }
  }

  // 7. Deeply Recessed Timber-Lattice Windows (20 real transparent glassPanes across all 4 faces)
  // Front Story 1 (2 flanking porch) + Front Story 2 (3) = 5 panes
  for (const ux of [A + 23, B - 23]) {
    cutTimberLatticeWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: ux,
      y0: GRADE + 16,
      halfU: 8,
      height: 24,
      frameFn: darkTimber,
      latticeFn: oakTimber,
      sillFn: trimStone,
    });
  }
  for (const ux of [A + 23, MID, B - 23]) {
    cutTimberLatticeWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: ux,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 22,
      frameFn: darkTimber,
      latticeFn: oakTimber,
      sillFn: trimStone,
    });
  }

  // Rear Story 1 (2 west of kiln) + Rear Story 2 (3) = 5 panes
  for (const ux of [A + 22, A + 93]) {
    cutTimberLatticeWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: ux,
      y0: GRADE + 16,
      halfU: 8,
      height: 24,
      frameFn: darkTimber,
      latticeFn: oakTimber,
      sillFn: trimStone,
    });
  }
  for (const ux of [A + 22, A + 60, A + 93]) {
    cutTimberLatticeWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: ux,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 22,
      frameFn: darkTimber,
      latticeFn: oakTimber,
      sillFn: trimStone,
    });
  }

  // Left & Right Story 1 (2 each) + Story 2 (3 each) = 10 panes -> Grand total = 20 glassPanes (>= 18)
  for (const uz of [C + 26, D_WALL - 26]) {
    cutTimberLatticeWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: uz,
      y0: GRADE + 16,
      halfU: 8,
      height: 24,
      frameFn: darkTimber,
      latticeFn: oakTimber,
      sillFn: trimStone,
    });
    cutTimberLatticeWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: uz,
      y0: GRADE + 16,
      halfU: 8,
      height: 24,
      frameFn: darkTimber,
      latticeFn: oakTimber,
      sillFn: trimStone,
    });
  }
  for (const uz of [C + 24, MIDZ, D_WALL - 24]) {
    cutTimberLatticeWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: uz,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 22,
      frameFn: darkTimber,
      latticeFn: oakTimber,
      sillFn: trimStone,
    });
    cutTimberLatticeWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: uz,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 22,
      frameFn: darkTimber,
      latticeFn: oakTimber,
      sillFn: trimStone,
    });
  }

  // 8. Authentic 2-Story Walkable Interior (Brick-Arched Kiln Hearth, Herb Sorting Tables, Drying Racks, Staircase)
  // Interior timber nave posts supporting Story 2 loft
  for (const px of [A + 34, MID, B - 34]) {
    for (const pz of [C + 32, D_WALL - 32]) {
      g.box(px - 2, GRADE + 1, pz - 2, px + 2, PLATE - 1, pz + 2, darkTimber);
      g.box(px - 3, GRADE + 1, pz - 3, px + 3, GRADE + 4, pz + 3, trimStone);
    }
  }

  // Story 1 Brick-Arched Kiln Firebox Hood projecting into interior (EMPTY inside, zero fire/smoke!)
  g.box(kilX - 14, GRADE + 1, C + 5, kilX + 14, GRADE + 30, C + 16, redBrick);
  g.box(kilX - 15, GRADE + 28, C + 4, kilX + 15, GRADE + 31, C + 17, trimStone);

  // Story 1 Herb Sorting Tables (`药草分拣台`)
  for (const tx of [A + 48, MID - 8]) {
    g.box(tx - 12, GRADE + 1, MIDZ - 8, tx + 12, GRADE + 9, MIDZ + 8, oakTimber);
    g.box(tx - 9, GRADE + 10, MIDZ - 5, tx + 9, GRADE + 13, MIDZ + 5, driedHerbGreen);
  }

  // Story 2 Herb-Bundle Display & Drying Racks (`药包陈列架`)
  for (const rx of [A + 48, MID, B - 48]) {
    g.box(rx - 10, FLOOR2 + 1, MIDZ - 14, rx + 10, FLOOR2 + 24, MIDZ - 10, oakTimber);
    g.box(rx - 8, FLOOR2 + 8, MIDZ - 13, rx + 8, FLOOR2 + 12, MIDZ - 11, driedHerbGold);
    g.box(rx - 8, FLOOR2 + 17, MIDZ - 13, rx + 8, FLOOR2 + 21, MIDZ - 11, driedHerbGreen);
  }

  // Interior Timber Staircase: Story 1 -> Story 2 along West wall with stairwell cutout
  g.clearBox(A + 7, FLOOR2 - 1, C + 24, A + 20, FLOOR2 + 2, D_WALL - 24);
  for (let s = 0; s < 50; s += 2) {
    const sy = GRADE + 1 + s;
    const sz = C + 26 + s;
    g.box(A + 7, sy, sz, A + 18, sy + 1, sz + 2, oakTimber);
  }
  g.box(A + 18, FLOOR2 + 1, C + 24, A + 20, FLOOR2 + 10, D_WALL - 24, darkTimber);

  // 9. Pitched Frontier Slate Roof (`lockRoof`) + Ridge Ventilation Louver Cupola
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D_WALL,
    plate: PLATE,
    rise: 36,
    hip: false,
    kick: 0,
    sag: 0,
    cover: slateTile,
    wall: upperPlaster,
    over: 4,
  });
  // Ridge ventilation louver cupola (`屋脊通风气楼`)
  g.box(A + 28, PLATE + 34, MIDZ - 8, B - 38, PLATE + 46, MIDZ + 8, darkTimber);
  g.clearBox(A + 32, PLATE + 36, MIDZ - 9, B - 42, PLATE + 43, MIDZ + 9);
  for (let lx = A + 36; lx <= B - 46; lx += 8) {
    g.box(lx, PLATE + 36, MIDZ - 7, lx + 1, PLATE + 43, MIDZ + 7, oakTimber);
  }
  g.box(A + 25, PLATE + 46, MIDZ - 10, B - 35, PLATE + 49, MIDZ + 10, verdigrisCopper);

  // 10. FINAL MANDATORY CLEAR: True Continuous Hollow Flue & Empty Arched Firebox (zero fire/smoke!)
  // Clear vertical flue from hearth floor (GRADE+1) straight up to under the copper rain cowl (PLATE+93)
  g.clearBox(kilX - 4, GRADE + 1, kilZ - 4, kilX + 4, PLATE + 93, kilZ + 4);
  // Clear empty arched kiln firebox opening into Story 1 interior (z = kilZ-4 .. C+17)
  for (let fx = kilX - 8; fx <= kilX + 8; fx += 1) {
    const dx = (fx - kilX) / 8;
    const archTop = GRADE + 18 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 6);
    g.clearBox(fx, GRADE + 1, kilZ - 4, fx, archTop, C + 17);
  }

  // 11. Warm Frontier Door Lanterns (`emissive_lamp`) + 6 Herb Guild Banners (`clothParts`)
  stampDoorLantern(g, MID - 22, FLOOR2 - 8, D_WALL + 17, forgedIron, brightCopper);
  stampDoorLantern(g, MID + 22, FLOOR2 - 8, D_WALL + 17, forgedIron, brightCopper);
  stampDoorLantern(g, rearDoorX - 10, GRADE + 34, C - 5, forgedIron, brightCopper);
  stampDoorLantern(g, rearDoorX + 10, GRADE + 34, C - 5, forgedIron, brightCopper);
  stampDoorLantern(g, A - 8, FLOOR2 - 2, MIDZ, forgedIron, brightCopper);
  stampDoorLantern(g, B + 8, FLOOR2 - 2, MIDZ, forgedIron, brightCopper);

  const bannerAnchors = [
    { x: A + 42, y: PLATE - 6, z: D_WALL + 7, axis: 'z', tint: 0x3b6e47, w: 0.95, h: 2.5, phase: 0.2 },
    { x: B - 42, y: PLATE - 6, z: D_WALL + 7, axis: 'z', tint: 0x3b6e47, w: 0.95, h: 2.5, phase: 0.9 },
    { x: MID - 26, y: PLATE - 6, z: D_WALL + 7, axis: 'z', tint: 0xb88635, w: 0.9, h: 2.4, phase: 1.6 },
    { x: MID + 26, y: PLATE - 6, z: D_WALL + 7, axis: 'z', tint: 0xb88635, w: 0.9, h: 2.4, phase: 2.3 },
    { x: A - 8, y: PLATE - 6, z: MIDZ - 22, axis: 'x', tint: 0x7c362c, w: 0.9, h: 2.3, phase: 3.1 },
    { x: B + 8, y: PLATE - 6, z: MIDZ - 22, axis: 'x', tint: 0x7c362c, w: 0.9, h: 2.3, phase: 3.9 },
  ];
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      g.box(b.x - 6, b.y, b.z - 2, b.x + 6, b.y + 1, b.z + 1, forgedIron);
    } else {
      g.box(b.x - 2, b.y, b.z - 6, b.x + 1, b.y + 1, b.z + 6, forgedIron);
    }
  }

  // 12. Materialize exact coordinates for glassPanes, clothParts, interiorMeta, shellSpec & foundationMeta
  const mapper = makeMapper(g, 0);

  const glassPanes = Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(s.cellX), mapper.toY(s.cellY), mapper.toZ(s.cellZ)]),
        size: Object.freeze([+(s.wCells * VS).toFixed(4), +(s.hCells * VS).toFixed(4)]),
        ...(s.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: s.tint,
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
        amplitude: 0.11,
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
    culture: 'frontier',
    wealthTier: 3,
    rooms: resolvedInteriorMeta.rooms,
  });

  const yShift = 0;
  const h = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
  });

  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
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

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.8125},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.9125},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.8125},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2009,"y":0,"z":-0.0094},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2009,"y":0,"z":-0.7594},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2009,"y":0,"z":-0.0094},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2009,"y":0,"z":-0.2113},"yaw":3.1416},"contactLocal":{"position":{"x":1.2009,"y":0,"z":-0.9112},"yaw":3.1416},"exitLocal":{"position":{"x":1.2009,"y":0,"z":-0.2113},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.9125]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2009,0,-0.7594],"domain":"smithing"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2009,0,-0.9112],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.2376,14.9875,10.925],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.434,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.0862,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.434,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.0862,"z":0,"hx":2.2601,"hz":3.8475,"floorY":0,"ceiling":3.1},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":2.3001,"z":0,"hx":2.0462,"hz":3.8475,"floorY":0,"ceiling":3.1},{"roomId":"f1_pattern_loft","floorId":1,"kind":"storage","x":-2.0862,"z":0,"hx":2.2601,"hz":3.8475,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_smith_quarters","floorId":1,"kind":"bedroom","x":2.3001,"z":0,"hx":2.0462,"hz":3.8475,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-0.9561,0,0],[1.277,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_pattern_loft","to":"f1_smith_quarters","points":[[-0.9561,3.25,0],[1.277,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_forge_hall","to":"f1_pattern_loft"}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.0862,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[2.3001,0,0]},{"id":"target_f1_pattern_loft","kind":"room","at":[-2.0862,3.25,0]},{"id":"target_f1_smith_quarters","kind":"room","at":[2.3001,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.434,"z":0,"hx":1.9124,"hz":3.8475,"floorY":0,"ceiling":3.1},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":1.9524,"z":0,"hx":2.3939,"hz":3.8475,"floorY":0,"ceiling":3.1},{"roomId":"f1_pattern_loft","floorId":1,"kind":"storage","x":-2.434,"z":0,"hx":1.9124,"hz":3.8475,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_smith_quarters","floorId":1,"kind":"bedroom","x":1.9524,"z":0,"hx":2.3939,"hz":3.8475,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-1.4778,0,0],[0.7555,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_pattern_loft","to":"f1_smith_quarters","points":[[-1.4778,3.25,0],[0.7555,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_forge_hall","to":"f1_pattern_loft"}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.434,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[1.9524,0,0]},{"id":"target_f1_pattern_loft","kind":"room","at":[-2.434,3.25,0]},{"id":"target_f1_smith_quarters","kind":"room","at":[1.9524,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
