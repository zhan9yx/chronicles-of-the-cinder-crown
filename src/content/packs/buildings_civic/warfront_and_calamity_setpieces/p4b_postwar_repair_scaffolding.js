/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/p4b_postwar_repair_scaffolding.js
 * Phase 4 Wave P4A01 (neon04): `c8_war_postwar_repair_scaffolding` (战后脚手架).
 * Walkable 2-story civic ashlar building under postwar restoration (`VS = 1/16`, `GRADE = 14`,
 * `groundOffsetY = 0`), wrapped on all 4 sides by grounded double-tier cross-braced heavy timber
 * scaffolding with plank decks, safety guardrails, continuous exterior access stair, rooftop
 * cantilevered stone-hoisting pulley jib arm, 18 transparent glass windows, 10 dust tarps and
 * safety warning banners, warm nighttime worksite lanterns, and an even-aligned continuous
 * interior timber staircase connecting Story 1 and Story 2 with >= 2.25m clear headroom.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_war_postwar_repair_scaffolding';
export const id = entryId;

const VS = 1 / 16; // 0.0625m
const W = 224;
const H = 188;
const D = 184;

const A = 36;
const B = 188;
const C = 36;
const D_WALL = 144;
const MID = 112;
const MIDZ = 90;

const GRADE = 14;
const FLOOR2 = 66; // Story 1 clear height 14..64 (50 cells = 3.125m)
const PLATE = 116; // Story 2 clear height 66..114 (48 cells = 3.0m)

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

// Axis-aligned calm shaders returning integer hex colors for greedy-mesh efficiency.
function coursedStone(lowHex, highHex) {
  const midHex = shadeColorHex(highHex, 0.94);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    return (row & 1) ? (col ? highHex : midHex) : (col ? midHex : lowHex);
  };
}

function solidTone(baseHex) {
  const lo = shadeColorHex(baseHex, 0.93);
  return (x, y) => ((y >> 3) & 1 ? baseHex : lo);
}

function roofSlate(baseHex) {
  const lo = shadeColorHex(baseHex, 0.89);
  return (x, y) => ((y >> 2) & 1 ? baseHex : lo);
}

function floorPlank(baseHex) {
  const lo = shadeColorHex(baseHex, 0.91);
  return (x) => ((x >> 3) & 1 ? baseHex : lo);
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

function makeMapper(g) {
  const occ = measureOccupied(g);
  const vs = g.voxelSizeMeters;
  const midX = (occ.minX + occ.maxX + 1) * 0.5;
  const midZ = (occ.minZ + occ.maxZ + 1) * 0.5;
  return {
    occ,
    vs,
    toX: (c) => +((c - midX) * vs).toFixed(4),
    toY: (c) => +((c - occ.minY) * vs).toFixed(4),
    toZ: (c) => +((c - midZ) * vs).toFixed(4),
    sizeW: +((occ.maxX - occ.minX + 1) * vs).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * vs).toFixed(4),
  };
}

function stampDiagBrace(g, x0, y0, z0, x1, y1, z1, fn) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, fn);
  }
}

function stampWorksiteLantern(g, cx, topY, cz, ironFn, brassFn) {
  // Hanger extends 2 cells up into overhead beam/deck so it is never detached.
  g.box(cx, topY - 3, cz, cx + 1, topY + 2, cz + 1, ironFn);
  g.box(cx - 2, topY - 5, cz - 2, cx + 2, topY - 4, cz + 2, brassFn);
  g.box(cx - 1, topY - 9, cz - 1, cx + 1, topY - 6, cz + 1, 0xffd06e, 'emissive_lamp');
  g.box(cx - 2, topY - 11, cz - 2, cx + 2, topY - 10, cz + 2, ironFn);
}

function cutCivicWindow(
  g,
  glassSpecs,
  { axis, wallOuter, inwardSign, centerU, y0, halfU = 8, height = 24, frameFn, mullionFn, sillFn, tint = 0xc8d9e2 }
) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 5);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 5);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const mullionPlane = wallOuter + inwardSign * 1;
  const trimOut = wallOuter - inwardSign * 2;
  const sillOut = wallOuter - inwardSign * 3;
  const transomY = y0 + Math.floor(height * 0.5);

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y0 + height, d1);
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillFn);
    g.box(u0 - 2, y0 + height + 1, Math.min(sillOut, wallOuter), u1 + 2, y0 + height + 3, Math.max(sillOut, wallOuter), frameFn);
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, y0 + height, Math.max(trimOut, wallOuter), frameFn);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, y0 + height, Math.max(trimOut, wallOuter), frameFn);
    g.box(centerU, y0, mullionPlane, centerU, y0 + height, mullionPlane, mullionFn);
    g.box(u0, transomY, mullionPlane, u1, transomY, mullionPlane, mullionFn);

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
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height, centerU, mullionFn);
    g.box(mullionPlane, transomY, u0, mullionPlane, transomY, u1, mullionFn);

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
  const story2H = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.125m
  const floor1Y = mapper.toY(GRADE);
  const floor2Y = mapper.toY(FLOOR2);

  const roomCx = mapper.toX(MID);
  const roomCz = mapper.toZ(MIDZ);
  const roomHx = +(((B - A - 10) * 0.5) * VS).toFixed(4);
  const roomHz = +(((D_WALL - C - 10) * 0.5) * VS).toFixed(4);

  return Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([story1H, story2H]),
    door: Object.freeze({
      x: mapper.toX(MID),
      y: floor1Y,
      z: mapper.toZ(D_WALL),
      widthMeters: +(24 * VS).toFixed(4),
      widthM: +(24 * VS).toFixed(4),
      heightM: +(32 * VS).toFixed(4),
      axis: 'z',
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '一层修缮材料堆放与灰浆搅拌厅',
        story: 1,
        floorY: floor1Y,
        heightM: story1H,
        center: Object.freeze({ x: roomCx, y: floor1Y, z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: +(story1H * 0.5).toFixed(4), z: roomHz }),
        features: Object.freeze(['石灰砂浆搅拌槽', '补砌方石与木梁堆垛', '石砌承重柱列', '西翼贯通工地木阶梯']),
      }),
      Object.freeze({
        roomId: 2,
        name: '二层脚手架连通复建阁楼',
        story: 2,
        floorY: floor2Y,
        heightM: story2H,
        center: Object.freeze({ x: roomCx, y: floor2Y, z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: +(story2H * 0.5).toFixed(4), z: roomHz }),
        features: Object.freeze(['直通外脚手架工作平台', '木工锯马与待装窗框', '修缮换新屋架木桁', '顶部起吊滑轮作业口']),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (c) => +((c - MID) * VS).toFixed(4),
  toY: (c) => +(c * VS).toFixed(4),
  toZ: (c) => +((c - MIDZ) * VS).toFixed(4),
});

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(W, H, D, VS);
  const glassSpecs = [];

  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
  // 1-voxel (0.0625m) paint() sampling in LOD0; smooth tonal fallback in LOD1
  const isLod0 = lod === 0;
  const plinthStone = isLod0 ? paint('ashlar', 0x7e7d76) : coursedStone(0x73726c, 0x8a8880); // stone_plinth_civic
  const agedAshlar = isLod0 ? paint('ashlar', 0xa6a092) : coursedStone(0x9b9588, 0xb2ab9d); // stone_ashlar_weathered
  const freshAshlar = isLod0 ? paint('ashlar', 0xd2ccbc) : coursedStone(0xc9c2b2, 0xdcd6c6); // stone_ashlar_restored
  const trimStone = isLod0 ? paint('ashlar', 0xdad4c6) : solidTone(0xdad4c6); // stone_limestone_trim
  const jointStone = isLod0 ? paint('ashlar', 0x837e73) : solidTone(0x837e73); // stone_mortar_joint
  const scaffoldPole = isLod0 ? paint('timber', 0x6d4f33) : solidTone(0x6d4f33); // timber_scaffold_pole
  const freshPlank = isLod0 ? paint('timber', 0xa88255) : floorPlank(0xa88255); // timber_pine_plank
  const darkTimber = isLod0 ? paint('timber', 0x4e3724) : solidTone(0x4e3724); // timber_beam_oak
  const forgedIron = isLod0 ? paint('metal', 0x2f3439) : solidTone(0x2f3439); // metal_forged_iron
  const brassPulley = isLod0 ? paint('metal', 0xb38a3d) : solidTone(0xb38a3d); // metal_pulley_brass
  const slateRoof = isLod0 ? paint('tile', 0x4a5259) : roofSlate(0x4a5259); // roof_slate_civic
  const mortarGrey = isLod0 ? paint('plaster', 0xbdbcb4) : solidTone(0xbdbcb4); // plaster_lime_mortar
  const flagStone = isLod0 ? paint('ashlar', 0x8e8a80) : floorPlank(0x8e8a80); // stone_flagstone_floor

  // 1. Deep Grounded Plinth (y = 0..GRADE, 100% solid to gy = 0)
  g.box(A - 14, 0, C - 14, B + 14, GRADE, D_WALL + 14, plinthStone);
  // Front material & mortar work apron + gradual entry steps grounded to gy = 0
  g.box(MID - 32, 0, D_WALL + 14, MID + 32, GRADE, D_WALL + 24, plinthStone);
  g.box(MID - 28, 0, D_WALL + 24, MID + 28, GRADE - 4, D_WALL + 28, plinthStone);
  g.box(MID - 24, 0, D_WALL + 28, MID + 24, GRADE - 8, D_WALL + 32, plinthStone);
  g.box(MID - 20, 0, D_WALL + 32, MID + 20, GRADE - 11, D_WALL + 36, plinthStone);
  // Rear stone-supply apron grounded to gy = 0
  g.box(MID - 20, 0, C - 22, MID + 20, GRADE, C - 14, plinthStone);

  // 2. Main 2-Story Civic Ashlar Building Under Restoration (5-cell walls)
  g.box(A, GRADE, C, B, FLOOR2, D_WALL, agedAshlar);
  g.box(A, FLOOR2 + 1, C, B, PLATE, D_WALL, agedAshlar);
  // Contrasting fresh replacement ashlar masonry patches on Story 2 corners & bays
  g.box(A, FLOOR2 + 12, D_WALL - 5, A + 32, PLATE - 6, D_WALL, freshAshlar);
  g.box(B - 32, FLOOR2 + 8, C, B, PLATE - 4, C + 5, freshAshlar);
  g.box(A, FLOOR2 + 10, MIDZ - 16, A + 5, PLATE - 8, MIDZ + 16, freshAshlar);
  g.box(B - 5, FLOOR2 + 10, MIDZ - 16, B, PLATE - 8, MIDZ + 16, freshAshlar);

  // Carve authentic walkable 2-story interior
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, FLOOR2 - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2 + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  g.box(A + 5, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, flagStone);
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D_WALL - 5, freshPlank);

  // 3. Four-Sided Wall Frames, Stone Cornices & Graded Stepped Pilasters
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const fbPiers = [A + 4, A + 46, B - 46, B - 4];
  const sidePiers = [C + 4, MIDZ, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, trimStone);
    stamp(A, FLOOR2 - 2, 0, B, FLOOR2, 3, trimStone);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, trimStone);
    for (const u of fbPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: FLOOR2 - 2, half: 4, stone: agedAshlar, trim: trimStone });
      steppedPier(stamp, { center: u, base: FLOOR2, spring: PLATE - 3, half: 3, stone: freshAshlar, trim: trimStone });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, trimStone);
    stamp(C, FLOOR2 - 2, 0, D_WALL, FLOOR2, 3, trimStone);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, trimStone);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: FLOOR2 - 2, half: 4, stone: agedAshlar, trim: trimStone });
      steppedPier(stamp, { center: u, base: FLOOR2, spring: PLATE - 3, half: 3, stone: freshAshlar, trim: trimStone });
    }
  }

  // 4. Front & Rear Stone-Arched Civic Portals (completely clear passage, zero glass in passage)
  g.clearBox(MID - 12, GRADE + 1, D_WALL - 6, MID + 12, GRADE + 28, D_WALL + 8);
  for (let x = MID - 12; x <= MID + 12; x += 1) {
    const dx = (x - MID) / 12;
    const archTop = GRADE + 27 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 10);
    g.clearBox(x, GRADE + 27, D_WALL - 6, x, archTop, D_WALL + 8);
  }
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 26,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: trimStone,
    joint: jointStone,
    key: freshAshlar,
  });

  g.clearBox(MID - 10, GRADE + 1, C - 8, MID + 10, GRADE + 26, C + 6);
  for (let x = MID - 10; x <= MID + 10; x += 1) {
    const dx = (x - MID) / 10;
    const archTop = GRADE + 25 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 8);
    g.clearBox(x, GRADE + 25, C - 8, x, archTop, C + 6);
  }
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 24,
    radius: 10,
    thickness: 4,
    depth: 4,
    stone: trimStone,
    joint: jointStone,
    key: freshAshlar,
  });

  // 5. Recessed Civic Glass Windows (18 transparent glassPanes across all 4 faces)
  for (const ux of [A + 25, B - 25]) {
    cutCivicWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: ux,
      y0: GRADE + 14,
      halfU: 8,
      height: 24,
      frameFn: trimStone,
      mullionFn: darkTimber,
      sillFn: trimStone,
    });
    cutCivicWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: ux,
      y0: GRADE + 14,
      halfU: 8,
      height: 24,
      frameFn: trimStone,
      mullionFn: darkTimber,
      sillFn: trimStone,
    });
  }
  for (const ux of [A + 25, MID, B - 25]) {
    cutCivicWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: ux,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 22,
      frameFn: trimStone,
      mullionFn: darkTimber,
      sillFn: trimStone,
    });
    cutCivicWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: ux,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 22,
      frameFn: trimStone,
      mullionFn: darkTimber,
      sillFn: trimStone,
    });
  }
  for (const uz of [C + 28, D_WALL - 28]) {
    cutCivicWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: uz,
      y0: GRADE + 14,
      halfU: 8,
      height: 24,
      frameFn: trimStone,
      mullionFn: darkTimber,
      sillFn: trimStone,
    });
    cutCivicWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: uz,
      y0: GRADE + 14,
      halfU: 8,
      height: 24,
      frameFn: trimStone,
      mullionFn: darkTimber,
      sillFn: trimStone,
    });
    cutCivicWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: uz,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 22,
      frameFn: trimStone,
      mullionFn: darkTimber,
      sillFn: trimStone,
    });
    cutCivicWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: uz,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 22,
      frameFn: trimStone,
      mullionFn: darkTimber,
      sillFn: trimStone,
    });
  }

  // 6. Four-Sided Double-Tier Cross-Braced Heavy Timber Scaffolding
  const scafY1 = FLOOR2 - 2; // Tier 1 working deck at y = 64
  const scafY2 = PLATE - 6; // Tier 2 working deck at y = 110
  const scafTop = PLATE + 14;
  const scafXCols = [A - 10, A + 14, A + 46, MID - 24, MID + 24, B - 46, B - 14, B + 10];
  const scafZCols = [C - 10, C + 22, MIDZ, D_WALL - 22, D_WALL + 10];

  for (const [sz, wallZ] of [
    [D_WALL + 10, D_WALL],
    [C - 10, C],
  ]) {
    const zMin = Math.min(sz, wallZ);
    const zMax = Math.max(sz, wallZ);
    for (const sx of scafXCols) {
      g.box(sx - 2, GRADE, sz - 2, sx + 2, GRADE + 3, sz + 2, trimStone);
      g.box(sx - 1, GRADE + 4, sz - 1, sx + 1, scafTop, sz + 1, scaffoldPole);
      g.box(sx - 1, scafY1 - 2, zMin, sx + 1, scafY1 - 1, zMax, darkTimber);
      g.box(sx - 1, scafY2 - 2, zMin, sx + 1, scafY2 - 1, zMax, darkTimber);
    }
    for (const dy of [scafY1, scafY2]) {
      g.box(A - 11, dy, zMin + 1, B + 11, dy + 1, zMax - 1, freshPlank);
      g.box(A - 11, dy + 11, sz - 1, B + 11, dy + 12, sz + 1, scaffoldPole);
      g.box(A - 11, dy + 6, sz - 1, B + 11, dy + 7, sz + 1, scaffoldPole);
    }
    const bracePairs = [
      [A - 10, A + 14],
      [A + 14, A + 46],
      [B - 46, B - 14],
      [B - 14, B + 10],
    ];
    for (const [x0, x1] of bracePairs) {
      stampDiagBrace(g, x0, GRADE + 6, sz, x1, scafY1 - 2, sz, scaffoldPole);
      stampDiagBrace(g, x1, GRADE + 6, sz, x0, scafY1 - 2, sz, scaffoldPole);
      stampDiagBrace(g, x0, scafY1 + 2, sz, x1, scafY2 - 2, sz, scaffoldPole);
      stampDiagBrace(g, x1, scafY1 + 2, sz, x0, scafY2 - 2, sz, scaffoldPole);
    }
  }

  for (const [sx, wallX] of [
    [A - 10, A],
    [B + 10, B],
  ]) {
    const xMin = Math.min(sx, wallX);
    const xMax = Math.max(sx, wallX);
    for (const sz of scafZCols) {
      g.box(sx - 2, GRADE, sz - 2, sx + 2, GRADE + 3, sz + 2, trimStone);
      g.box(sx - 1, GRADE + 4, sz - 1, sx + 1, scafTop, sz + 1, scaffoldPole);
      g.box(xMin, scafY1 - 2, sz - 1, xMax, scafY1 - 1, sz + 1, darkTimber);
      g.box(xMin, scafY2 - 2, sz - 1, xMax, scafY2 - 1, sz + 1, darkTimber);
    }
    for (const dy of [scafY1, scafY2]) {
      g.box(xMin + 1, dy, C - 11, xMax - 1, dy + 1, D_WALL + 11, freshPlank);
      g.box(sx - 1, dy + 11, C - 11, sx + 1, dy + 12, D_WALL + 11, scaffoldPole);
      g.box(sx - 1, dy + 6, C - 11, sx + 1, dy + 7, D_WALL + 11, scaffoldPole);
    }
    for (let i = 0; i < scafZCols.length - 1; i += 1) {
      const z0 = scafZCols[i];
      const z1 = scafZCols[i + 1];
      stampDiagBrace(g, sx, GRADE + 6, z0, sx, scafY1 - 2, z1, scaffoldPole);
      stampDiagBrace(g, sx, scafY1 + 2, z1, sx, scafY2 - 2, z0, scaffoldPole);
    }
  }

  // Continuous Exterior Scaffold Access Stairs (solid diagonal timber stringers + zero detached steps)
  g.box(A + 16, 0, D_WALL + 12, A + 24, GRADE, D_WALL + 20, plinthStone);
  stampDiagBrace(g, A + 18, GRADE, D_WALL + 12, A + 46, scafY1, D_WALL + 12, darkTimber);
  stampDiagBrace(g, A + 18, GRADE, D_WALL + 19, A + 46, scafY1, D_WALL + 19, darkTimber);
  for (let s = 0; s <= 48; s += 2) {
    const sy = GRADE + 2 + s;
    const sx = A + 18 + Math.round((s / 48) * 26);
    g.box(sx, sy - 1, D_WALL + 12, sx + 3, sy, D_WALL + 19, freshPlank);
  }
  // Tie top of exterior stair cleanly into Tier 1 deck
  g.box(A + 44, scafY1, D_WALL + 10, A + 48, scafY1 + 1, D_WALL + 19, freshPlank);

  // 7. Rooftop Cantilevered Stone-Hoisting Pulley Jib Arm (continuous hoist rope, zero detached cells)
  const jibX = B - 32;
  const jibY = PLATE + 26;
  g.box(jibX - 2, PLATE - 2, D_WALL - 8, jibX + 2, jibY + 4, D_WALL - 4, darkTimber);
  g.box(jibX - 2, jibY, D_WALL - 8, jibX + 2, jibY + 3, D_WALL + 22, darkTimber);
  stampDiagBrace(g, jibX, PLATE + 6, D_WALL - 4, jibX, jibY, D_WALL + 16, scaffoldPole);
  g.box(jibX - 3, jibY - 3, D_WALL + 17, jibX + 3, jibY + 2, D_WALL + 21, brassPulley);
  // Continuous 2x2 iron hoist cable from jib pulley directly into the suspended ashlar stone block
  g.box(jibX, FLOOR2 + 20, D_WALL + 18, jibX + 1, jibY, D_WALL + 19, forgedIron);
  g.box(jibX - 5, FLOOR2 + 12, D_WALL + 15, jibX + 5, FLOOR2 + 22, D_WALL + 23, freshAshlar);
  g.box(jibX - 6, FLOOR2 + 16, D_WALL + 14, jibX + 6, FLOOR2 + 18, D_WALL + 24, forgedIron);

  // 8. Authentic 2-Story Walkable Interior (Mortar Trough, Ashlar Stacks, Sawhorses, Continuous Staircase)
  for (const px of [A + 44, B - 44]) {
    for (const pz of [C + 32, D_WALL - 32]) {
      g.box(px - 2, GRADE + 1, pz - 2, px + 2, PLATE - 1, pz + 2, agedAshlar);
      g.box(px - 3, GRADE + 1, pz - 3, px + 3, GRADE + 4, pz + 3, trimStone);
    }
  }
  // Story 1 Mortar Mixing Trough & Replacement Ashlar Stacks
  g.box(MID - 14, GRADE + 1, MIDZ - 10, MID + 14, GRADE + 8, MIDZ + 10, darkTimber);
  g.box(MID - 11, GRADE + 6, MIDZ - 7, MID + 11, GRADE + 8, MIDZ + 7, mortarGrey);
  g.box(B - 36, GRADE + 1, C + 12, B - 12, GRADE + 14, C + 28, freshAshlar);
  g.box(B - 32, GRADE + 15, C + 15, B - 16, GRADE + 22, C + 25, freshAshlar);

  // Story 2 Restoration Loft Sawhorses & Timber Beams (well clear of west stairwell landing)
  for (const sx of [MID - 24, MID + 24]) {
    g.box(sx - 10, FLOOR2 + 1, MIDZ - 6, sx + 10, FLOOR2 + 9, MIDZ + 6, freshPlank);
    g.box(sx - 12, FLOOR2 + 10, MIDZ - 3, sx + 12, FLOOR2 + 13, MIDZ + 3, scaffoldPole);
  }

  // Interior Construction Staircase: Story 1 (y=14) -> Story 2 (y=66) along West interior wall.
  // Even-aligned rise=2, run=3 (slope 33.7 deg < 42 deg maxSlope, capsule radius 4.8 cells clear),
  // width=14 cells (x=42..55) for unbroken LOD0 & LOD1 traversal.
  const stX0 = A + 6;  // 42 (even)
  const stX1 = A + 19; // 55 (width = 14)
  const stZStart = 52; // even, leaves 11-cell bottom entry landing (z=41..51)
  const stepCount = (FLOOR2 - GRADE) / 2; // 26 rise-2 steps (14 -> 66)
  const stRun = 3;
  const stZEnd = stZStart + (stepCount - 1) * stRun; // 127 (top step meets solid Story 2 floor at z=127..139)

  // Clear stairwell opening cleanly through Story 2 floor & full Story 2 headroom (>= 48 cells = 3.0m clear)
  g.clearBox(stX0 - 1, GRADE + 1, stZStart - 2, stX1 + 1, PLATE - 2, stZEnd - 1);
  // Guarantee unobstructed Story 2 top landing headroom above z = stZEnd..D_WALL-5
  g.clearBox(stX0 - 1, FLOOR2 + 1, stZEnd, stX1 + 2, PLATE - 2, D_WALL - 5);

  // Build 25 solid timber steps (k=0..24: yTop = 16, 18, ..., 64) stepping smoothly onto FLOOR2 (66) at z = 127
  for (let k = 0; k < stepCount - 1; k += 1) {
    const yTop = GRADE + 2 * (k + 1); // 16..64 (even)
    const z0 = stZStart + k * stRun;  // 52..124
    const z1 = Math.min(stZEnd + 1, z0 + stRun);
    // Solid timber carriage beneath the outer cheeks + solid riser block so zero floating cells exist
    g.box(stX0, GRADE + 1, z0, stX0 + 1, yTop, z1, darkTimber);
    g.box(stX1 - 1, GRADE + 1, z0, stX1, yTop, z1, darkTimber);
    g.box(stX0, yTop - 3, z0, stX1, yTop, z1, freshPlank);
  }
  // Ensure Story 2 top landing slab at z = stZEnd..D_WALL-5 is 100% solid at FLOOR2 - 1..FLOOR2
  g.box(stX0 - 1, FLOOR2 - 1, stZEnd, stX1 + 1, FLOOR2, D_WALL - 5, freshPlank);

  // Story 2 stairwell safety railing strictly along the open East side of the well (never blocking top exit!)
  g.box(stX1 + 2, FLOOR2 + 1, stZStart - 2, stX1 + 3, FLOOR2 + 12, stZStart, scaffoldPole);
  g.box(stX1 + 2, FLOOR2 + 1, stZEnd - 3, stX1 + 3, FLOOR2 + 12, stZEnd - 1, scaffoldPole);
  g.box(stX1 + 2, FLOOR2 + 11, stZStart - 2, stX1 + 3, FLOOR2 + 12, stZEnd - 1, scaffoldPole);
  g.box(stX1 + 2, FLOOR2 + 6, stZStart - 2, stX1 + 3, FLOOR2 + 7, stZEnd - 1, scaffoldPole);
  // North short-edge stairwell railing (bottom of stair is on Story 1, so Story 2 north rim is guarded)
  g.box(stX0, FLOOR2 + 11, stZStart - 3, stX1 + 3, FLOOR2 + 12, stZStart - 2, scaffoldPole);
  g.box(stX0, FLOOR2 + 6, stZStart - 3, stX1 + 3, FLOOR2 + 7, stZStart - 2, scaffoldPole);

  // 9. Pitched Slate Roof with Exposed Repair Timber Trusses on East Bay
  lockRoof(g, {
    a: A,
    b: B,
    c: C,
    d: D_WALL,
    plate: PLATE,
    rise: 34,
    hip: false,
    kick: 0,
    sag: 0,
    cover: slateRoof,
    wall: agedAshlar,
    over: 4,
  });
  for (let rx = B - 44; rx <= B - 14; rx += 8) {
    stampDiagBrace(g, rx, PLATE + 2, D_WALL + 2, rx, PLATE + 34, MIDZ, freshPlank);
  }

  // 10. Nighttime Restoration Worksite Hanging Lanterns + 10 Tarps & Safety Flags (clothParts)
  stampWorksiteLantern(g, MID - 24, scafY1 - 1, D_WALL + 10, forgedIron, brassPulley);
  stampWorksiteLantern(g, MID + 24, scafY1 - 1, D_WALL + 10, forgedIron, brassPulley);
  stampWorksiteLantern(g, MID - 24, scafY2 - 1, D_WALL + 10, forgedIron, brassPulley);
  stampWorksiteLantern(g, MID + 24, scafY2 - 1, D_WALL + 10, forgedIron, brassPulley);
  stampWorksiteLantern(g, MID, scafY1 - 1, C - 10, forgedIron, brassPulley);
  stampWorksiteLantern(g, A - 10, scafY1 - 1, MIDZ, forgedIron, brassPulley);
  stampWorksiteLantern(g, B + 10, scafY1 - 1, MIDZ, forgedIron, brassPulley);
  stampWorksiteLantern(g, jibX, jibY - 1, D_WALL + 12, forgedIron, brassPulley);

  const bannerAnchors = [
    { x: A + 30, y: scafY2 + 10, z: D_WALL + 11, axis: 'z', tint: 0xc9bfa8, w: 1.8, h: 2.6, phase: 0.2 },
    { x: B - 30, y: scafY2 + 10, z: C - 11, axis: 'z', tint: 0xc9bfa8, w: 1.8, h: 2.6, phase: 0.9 },
    { x: A - 11, y: scafY2 + 10, z: MIDZ + 18, axis: 'x', tint: 0xbeb39b, w: 1.7, h: 2.5, phase: 1.6 },
    { x: B + 11, y: scafY2 + 10, z: MIDZ - 18, axis: 'x', tint: 0xbeb39b, w: 1.7, h: 2.5, phase: 2.3 },
    { x: A - 10, y: scafTop, z: D_WALL + 11, axis: 'z', tint: 0xd48b28, w: 0.85, h: 1.9, phase: 2.9 },
    { x: B + 10, y: scafTop, z: D_WALL + 11, axis: 'z', tint: 0xd48b28, w: 0.85, h: 1.9, phase: 3.5 },
    { x: A - 10, y: scafTop, z: C - 11, axis: 'z', tint: 0xb23a2c, w: 0.85, h: 1.9, phase: 4.1 },
    { x: B + 10, y: scafTop, z: C - 11, axis: 'z', tint: 0xb23a2c, w: 0.85, h: 1.9, phase: 4.7 },
    { x: MID - 24, y: scafTop, z: D_WALL + 11, axis: 'z', tint: 0xb23a2c, w: 0.9, h: 2.1, phase: 5.3 },
    { x: MID + 24, y: scafTop, z: D_WALL + 11, axis: 'z', tint: 0xd48b28, w: 0.9, h: 2.1, phase: 5.9 },
  ];

  // 11. Materialize exact coordinates aligned to occupied bounding box midpoint & groundOffsetY = 0
  const mapper = makeMapper(g);

  const glassPanes = Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(s.cellX), mapper.toY(s.cellY), mapper.toZ(s.cellZ)]),
        size: Object.freeze([+(s.wCells * VS).toFixed(4), +(s.hCells * VS).toFixed(4)]),
        rotation: Object.freeze([0, s.axis === 'x' ? +(Math.PI * 0.5).toFixed(6) : 0, 0]),
        tint: s.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(b.axis === 'x' ? b.x + (b.x < MID ? -0.5 : 0.5) : b.x),
          +(mapper.toY(b.y) - b.h * 0.5).toFixed(4),
          mapper.toZ(b.axis === 'z' ? b.z + (b.z > MIDZ ? 0.5 : -0.5) : b.z),
        ]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, b.axis === 'x' ? +(Math.PI * 0.5).toFixed(6) : 0, 0]),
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
    plinthDepthM: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: 0, z: -hd }),
      Object.freeze({ x: hw, y: 0, z: -hd }),
      Object.freeze({ x: -hw, y: 0, z: hd }),
      Object.freeze({ x: hw, y: 0, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'warfront',
    wealthTier: 2,
    rooms: resolvedInteriorMeta.rooms,
  });

  ctx.inspectGrid?.(g, 'root');

  const h = finish(
    assetId,
    g,
    {
      ...ctx,
      lodLevel: lod,
      lodStep: lod >= 1 ? 2 : 1,
    },
    {
      groundOffsetY: 0,
      interiorMode: 'procedural',
      interiorMeta: resolvedInteriorMeta,
      facadePlan,
      shellSpec,
      foundationMeta,
      glassPanes,
      clothParts,
    }
  );
  h.groundOffsetY = 0;
  h.spec = spec;
  return h;
}

export const spec = Object.freeze({
  id: entryId,
  shortName: 'postwar_repair_scaffolding',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  groundOffsetY: 0,
  facadePlan,
  interiorMeta,
  build,
});

export default spec;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.375,9.5,10.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.55,"hz":4.2,"floorY":0,"ceiling":8.075}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.875,"z":5.9688},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.875,"z":5.0688},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.875,"z":5.9688},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.0181,"y":1.775,"z":0.0737},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0181,"y":1.775,"z":-0.6263},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0181,"y":1.775,"z":0.0737},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1878,"y":0.875,"z":-0.2394},"yaw":3.1416},"contactLocal":{"position":{"x":1.1878,"y":0.875,"z":-0.9394},"yaw":3.1416},"exitLocal":{"position":{"x":1.1878,"y":0.875,"z":-0.2394},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.275,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.275,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.275,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.875,5.0688]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.0181,1.775,-0.6263]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1878,0.875,-0.9394],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2.275,0]}]});
export const kineticParts = Object.freeze([]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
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
