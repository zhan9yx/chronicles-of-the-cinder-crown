/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4b_glass_alchemy_orangery.js
 * Phase 4 Part A rebuilt standalone architecture module:
 * `c9_fpt_glass_alchemy_orangery` (琉璃炼金花房).
 * Authentic 2-story walkable freeport conservatory (`VS = 1/16`, `GRADE = 14`, `minY = -0.875m`)
 * with dressed-stone dwarf walls, recessed ventilation grilles, exterior herb planter curbs,
 * cast-iron and bronze arched curtain-wall frames, 34 transparent glass panes, cantilevered
 * copper sunshade louvers, exterior alchemy distillation copper pipes, roof ventilation lantern
 * crown, anchored harbor hanging lanterns, 6 alchemy guild banners, and a continuous
 * even-aligned 29-tread solid staircase (rise=2, run=3, width=16) connecting 1F and 2F in
 * both LOD0 and LOD1.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_fpt_glass_alchemy_orangery';
export const id = entryId;

const VS = 1 / 16; // 0.0625m
const W = 240;
const H = 204; // Unclipped height for roof ventilation lantern crown & copper finial (lanY1 + 22 = 196)
const D = 176;

const A = 24;
const B = 216;
const C = 28;
const D_WALL = 148;
const MID = 120;
const MIDZ = 88;

const GRADE = 14;
const TREADS = 29;
const STAIR_RISE = 2;
const STAIR_RUN = 3;
const STAIR_WIDTH = 16;
const FLOOR2 = GRADE + TREADS * STAIR_RISE; // 72 (58 cells = 3.625m)
const PLATE = 124; // Story 2 clear height 72..124 (52 cells = 3.25m)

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
  shortName: 'glass_alchemy_orangery',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

// 1-voxel paint() materials initialized inside build() with semantic material annotations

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

function stampHarborLantern(g, cx, topY, cz, ironFn, copperFn, wallAnchor = null) {
  if (wallAnchor) {
    g.box(
      Math.min(cx, wallAnchor.x),
      topY - 1,
      Math.min(cz, wallAnchor.z),
      Math.max(cx, wallAnchor.x),
      topY,
      Math.max(cz, wallAnchor.z),
      ironFn
    );
  }
  g.box(cx, topY - 4, cz, cx, topY, cz, ironFn);
  g.box(cx - 2, topY - 6, cz - 2, cx + 2, topY - 5, cz + 2, copperFn);
  g.box(cx - 1, topY - 10, cz - 1, cx + 1, topY - 7, cz + 1, 0xffcd6e, 'emissive_lamp');
  g.box(cx - 2, topY - 12, cz - 2, cx + 2, topY - 11, cz + 2, ironFn);
}

function cutConservatoryBay(
  g,
  glassSpecs,
  { axis, wallOuter, inwardSign, centerU, y0, halfU = 11, height = 34, ironFn, bronzeFn, sillFn, tint = 0xc5e6e0, isLod1 = false }
) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 5);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 5);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const archSpan = Math.floor(halfU * 0.85);
  const archY = y0 + height - archSpan;
  const mullionPlane = wallOuter + inwardSign * 1;
  const trimOut = wallOuter - inwardSign * 2;
  const sillOut = wallOuter - inwardSign * 3;
  const transom1 = y0 + Math.floor(height * 0.36);
  const transom2 = y0 + Math.floor(height * 0.68);

  if (axis === 'z') {
    for (let u = u0; u <= u1; u += 1) {
      const du = (u - centerU) / halfU;
      const top = archY + Math.round(Math.sqrt(Math.max(0, 1 - du * du)) * archSpan);
      g.clearBox(u, y0, d0, u, top, d1);
      g.box(u, top + 1, Math.min(trimOut, wallOuter), u, top + 2, Math.max(trimOut, wallOuter), bronzeFn);
    }
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillFn);
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, archY + 1, Math.max(trimOut, wallOuter), ironFn);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, archY + 1, Math.max(trimOut, wallOuter), ironFn);
    if (!isLod1) {
      g.box(centerU, y0, mullionPlane, centerU, y0 + height - 2, mullionPlane, ironFn);
      g.box(u0, transom1, mullionPlane, u1, transom1, mullionPlane, ironFn);
      g.box(u0, transom2, mullionPlane, u1, transom2, mullionPlane, ironFn);
    }

    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.46,
      cellZ: wallOuter + inwardSign * 2.2 + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height - 3,
      tint,
    });
  } else {
    for (let u = u0; u <= u1; u += 1) {
      const du = (u - centerU) / halfU;
      const top = archY + Math.round(Math.sqrt(Math.max(0, 1 - du * du)) * archSpan);
      g.clearBox(d0, y0, u, d1, top, u);
      g.box(Math.min(trimOut, wallOuter), top + 1, u, Math.max(trimOut, wallOuter), top + 2, u, bronzeFn);
    }
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillFn);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), archY + 1, u0 - 1, ironFn);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), archY + 1, u1 + 2, ironFn);
    if (!isLod1) {
      g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height - 2, centerU, ironFn);
      g.box(mullionPlane, transom1, u0, mullionPlane, transom1, u1, ironFn);
      g.box(mullionPlane, transom2, u0, mullionPlane, transom2, u1, ironFn);
    }

    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 2.2 + 0.5,
      cellY: y0 + height * 0.46,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height - 3,
      tint,
    });
  }
}

function cutVentGrille(g, { axis, wallOuter, inwardSign, centerU, y0, halfU = 7, height = 8, ironFn, trimFn, isLod1 = false }) {
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const recIn = wallOuter + inwardSign * 2;
  const trimOut = wallOuter - inwardSign * 1;
  if (axis === 'z') {
    g.clearBox(u0, y0, Math.min(wallOuter, recIn), u1, y0 + height, Math.max(wallOuter, recIn));
    g.box(u0 - 1, y0 - 1, Math.min(trimOut, wallOuter), u1 + 1, y0 - 1, Math.max(trimOut, wallOuter), trimFn);
    g.box(u0 - 1, y0 + height + 1, Math.min(trimOut, wallOuter), u1 + 1, y0 + height + 1, Math.max(trimOut, wallOuter), trimFn);
    if (!isLod1) {
      for (let u = u0 + 1; u <= u1 - 1; u += 4) {
        g.box(u, y0, wallOuter + inwardSign, u, y0 + height, wallOuter + inwardSign, ironFn);
      }
    }
  } else {
    g.clearBox(Math.min(wallOuter, recIn), y0, u0, Math.max(wallOuter, recIn), y0 + height, u1);
    g.box(Math.min(trimOut, wallOuter), y0 - 1, u0 - 1, Math.max(trimOut, wallOuter), y0 - 1, u1 + 1, trimFn);
    g.box(Math.min(trimOut, wallOuter), y0 + height + 1, u0 - 1, Math.max(trimOut, wallOuter), y0 + height + 1, u1 + 1, trimFn);
    if (!isLod1) {
      for (let u = u0 + 1; u <= u1 - 1; u += 4) {
        g.box(wallOuter + inwardSign, y0, u, wallOuter + inwardSign, y0 + height, u, ironFn);
      }
    }
  }
}

function buildInteriorMeta(mapper) {
  const story1H = +((FLOOR2 - GRADE) * VS).toFixed(4); // 3.625m
  const story2H = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.25m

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
      widthM: +(24 * VS).toFixed(4),
      heightM: +(36 * VS).toFixed(4),
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '一层草药花圃与蒸馏药台大厅',
        story: 1,
        floorY: 0,
        heightM: story1H,
        center: Object.freeze({ x: roomCx, y: 0, z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: +(story1H * 0.5).toFixed(4), z: roomHz }),
        features: Object.freeze(['砌石草药花圃中庭', '青铜蒸馏药台', '铸铁拱廊承重柱列', '西翼锻铁登廊阶梯']),
      }),
      Object.freeze({
        roomId: 2,
        name: '二层悬空锻铁植物观景回廊',
        story: 2,
        floorY: +((FLOOR2 - GRADE) * VS).toFixed(4),
        heightM: story2H,
        center: Object.freeze({ x: roomCx, y: +((FLOOR2 - GRADE) * VS).toFixed(4), z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: +(story2H * 0.5).toFixed(4), z: roomHz }),
        features: Object.freeze(['四向悬空观景铁廊', '珍稀药草培养架', '中庭通高采光井', '拱顶琉璃天窗骨架']),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (c) => +((c - MID) * VS).toFixed(4),
  toY: (c) => +((c - GRADE) * VS).toFixed(4),
  toZ: (c) => +((c - MIDZ) * VS).toFixed(4),
});

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const isObj = idOrCtx && typeof idOrCtx === 'object';
  const resolvedId = isObj ? (idOrCtx.id || entryId) : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : (maybeCtx || {});
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(W, H, D, VS);
  const glassSpecs = [];

  const plinthStone = paint('ashlar', 0x88847a); // rough_stone
  const dwarfStone = paint('ashlar', 0xc4bba9); // dressed_stone
  const trimStone = paint('ashlar', 0xdfd8c8); // dressed_stone
  const jointStone = paint('ashlar', 0x8c867a); // rough_stone
  const castIron = paint('metal', 0x2e3438); // forged_metal
  const bronzeFrame = paint('metal', 0x8c6738); // brass
  const brightCopper = paint('metal', 0xb87342); // forged_metal
  const verdigrisCopper = paint('metal', 0x4b8779); // forged_metal
  const deepCopper = paint('metal', 0x36665b); // forged_metal
  const timberDeck = paint('timber', 0x8f6b47); // timber_plank
  const hallTile = paint('ashlar', 0xa9a292); // flagstone
  const richSoil = paint('ashlar', 0x4b3828); // rough_stone (planter soil)
  const herbLeaf = paint('thatch', 0x397546); // thatch (botanical herb foliage)
  const rareBloom = paint('thatch', 0x6fa85c); // thatch (botanical rare bloom)

  // 1. Deep Grounded Plinth (y = 0..GRADE, 100% solid to gy = 0)
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, plinthStone);

  g.box(MID - 22, 0, D_WALL + 4, MID + 22, GRADE, D_WALL + 15, plinthStone);
  g.box(MID - 19, 0, D_WALL + 15, MID + 19, GRADE - 4, D_WALL + 20, plinthStone);
  g.box(MID - 17, 0, D_WALL + 20, MID + 17, GRADE - 8, D_WALL + 24, plinthStone);
  g.box(MID - 18, 0, C - 14, MID + 18, GRADE, C - 4, plinthStone);
  g.box(MID - 15, 0, C - 19, MID + 15, GRADE - 5, C - 14, plinthStone);

  for (const [x0, x1] of [
    [A + 4, MID - 26],
    [MID + 26, B - 4],
  ]) {
    g.box(x0, 0, D_WALL + 4, x1, GRADE + 7, D_WALL + 12, dwarfStone);
    g.box(x0 + 2, GRADE + 5, D_WALL + 5, x1 - 2, GRADE + 7, D_WALL + 10, richSoil);
    g.box(x0 + 4, GRADE + 8, D_WALL + 6, x1 - 4, GRADE + 12, D_WALL + 9, herbLeaf);
    g.box(x0, 0, C - 12, x1, GRADE + 7, C - 4, dwarfStone);
    g.box(x0 + 2, GRADE + 5, C - 10, x1 - 2, GRADE + 7, C - 5, richSoil);
    g.box(x0 + 4, GRADE + 8, C - 9, x1 - 4, GRADE + 12, C - 6, herbLeaf);
  }
  for (const [z0, z1] of [
    [C + 6, MIDZ - 14],
    [MIDZ + 14, D_WALL - 6],
  ]) {
    g.box(A - 12, 0, z0, A - 4, GRADE + 7, z1, dwarfStone);
    g.box(A - 10, GRADE + 5, z0 + 2, A - 5, GRADE + 7, z1 - 2, richSoil);
    g.box(A - 9, GRADE + 8, z0 + 4, A - 6, GRADE + 12, z1 - 4, herbLeaf);
    g.box(B + 4, 0, z0, B + 12, GRADE + 7, z1, dwarfStone);
    g.box(B + 5, GRADE + 5, z0 + 2, B + 10, GRADE + 7, z1 - 2, richSoil);
    g.box(B + 6, GRADE + 8, z0 + 4, B + 9, GRADE + 12, z1 - 4, herbLeaf);
  }

  // 2. Main 2-Story Structural Shell
  g.box(A, GRADE, C, B, GRADE + 22, D_WALL, dwarfStone);
  g.box(A, GRADE + 23, C, B, PLATE, D_WALL, castIron);

  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);
  g.box(A + 5, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, hallTile);

  // Story 2 suspended wrought-iron botanical viewing mezzanine
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D_WALL - 5, timberDeck);
  g.clearBox(A + 27, FLOOR2 - 1, C + 27, B - 27, FLOOR2 + 1, D_WALL - 27);

  g.box(A + 26, FLOOR2 + 1, C + 26, B - 26, FLOOR2 + 2, D_WALL - 26, castIron);
  g.clearBox(A + 28, FLOOR2 + 1, C + 28, B - 28, FLOOR2 + 2, D_WALL - 28);
  g.box(A + 26, FLOOR2 + 11, C + 26, B - 26, FLOOR2 + 12, D_WALL - 26, bronzeFrame);
  g.clearBox(A + 28, FLOOR2 + 11, C + 28, B - 28, FLOOR2 + 12, D_WALL - 28);
  for (let rx = A + 27; rx <= B - 27; rx += 12) {
    g.box(rx, FLOOR2 + 2, C + 26, rx + 1, FLOOR2 + 11, C + 27, castIron);
    g.box(rx, FLOOR2 + 2, D_WALL - 27, rx + 1, FLOOR2 + 11, D_WALL - 26, castIron);
  }
  for (let rz = C + 27; rz <= D_WALL - 27; rz += 12) {
    g.box(A + 26, FLOOR2 + 2, rz, A + 27, FLOOR2 + 11, rz + 1, castIron);
    g.box(B - 27, FLOOR2 + 2, rz, B - 26, FLOOR2 + 11, rz + 1, castIron);
  }

  // 3. Four-Sided Wall Frames, Dressed-Stone Pilasters & Cast-Iron/Bronze Structural Ribs
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const frontPiers = [A + 4, A + 38, A + 72, B - 72, B - 38, B - 4];
  const sidePiers = [C + 4, C + 40, D_WALL - 40, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, trimStone);
    stamp(A, GRADE + 21, 0, B, GRADE + 23, 3, trimStone);
    stamp(A, FLOOR2 - 2, 0, B, FLOOR2 + 1, 4, bronzeFrame);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, bronzeFrame);
    for (const u of frontPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 22, half: 4, stone: dwarfStone, trim: trimStone });
      steppedPier(stamp, { center: u, base: GRADE + 23, spring: FLOOR2 - 2, half: 3, stone: castIron, trim: bronzeFrame });
      steppedPier(stamp, { center: u, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: castIron, trim: bronzeFrame });
    }
  }

  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, trimStone);
    stamp(C, GRADE + 21, 0, D_WALL, GRADE + 23, 3, trimStone);
    stamp(C, FLOOR2 - 2, 0, D_WALL, FLOOR2 + 1, 4, bronzeFrame);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, bronzeFrame);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 22, half: 4, stone: dwarfStone, trim: trimStone });
      steppedPier(stamp, { center: u, base: GRADE + 23, spring: FLOOR2 - 2, half: 3, stone: castIron, trim: bronzeFrame });
      steppedPier(stamp, { center: u, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: castIron, trim: bronzeFrame });
    }
  }

  // 4. Recessed Cast-Iron Ventilation Grilles in Lower Dressed-Stone Dwarf Wall
  const frontWindowBays = [A + 21, A + 55, B - 55, B - 21];
  const sideWindowBays = [C + 22, MIDZ, D_WALL - 22];

  for (const u of frontWindowBays) {
    cutVentGrille(g, { axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: u, y0: GRADE + 7, halfU: 8, height: 8, ironFn: castIron, trimFn: trimStone, isLod1 });
    cutVentGrille(g, { axis: 'z', wallOuter: C, inwardSign: 1, centerU: u, y0: GRADE + 7, halfU: 8, height: 8, ironFn: castIron, trimFn: trimStone, isLod1 });
  }
  for (const u of sideWindowBays) {
    cutVentGrille(g, { axis: 'x', wallOuter: A, inwardSign: 1, centerU: u, y0: GRADE + 7, halfU: 8, height: 8, ironFn: castIron, trimFn: trimStone, isLod1 });
    cutVentGrille(g, { axis: 'x', wallOuter: B, inwardSign: -1, centerU: u, y0: GRADE + 7, halfU: 8, height: 8, ironFn: castIron, trimFn: trimStone, isLod1 });
  }

  // 5. Grand Front Conservatory Portal & Rear Alchemy Garden Portal with archRing Surrounds
  g.clearBox(MID - 12, GRADE + 1, D_WALL - 6, MID + 12, GRADE + 30, D_WALL + 6);
  for (let x = MID - 12; x <= MID + 12; x += 1) {
    const dx = (x - MID) / 12;
    const archTop = GRADE + 29 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 11);
    g.clearBox(x, GRADE + 29, D_WALL - 6, x, archTop, D_WALL + 6);
  }
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 28,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: trimStone,
    joint: jointStone,
    key: bronzeFrame,
  });

  g.box(MID - 18, GRADE + 42, D_WALL + 2, MID + 18, GRADE + 44, D_WALL + 14, verdigrisCopper);
  g.box(MID - 19, GRADE + 44, D_WALL + 2, MID + 19, GRADE + 45, D_WALL + 15, bronzeFrame);
  g.box(MID - 17, GRADE + 1, D_WALL + 12, MID - 15, GRADE + 42, D_WALL + 14, castIron);
  g.box(MID + 15, GRADE + 1, D_WALL + 12, MID + 17, GRADE + 42, D_WALL + 14, castIron);
  if (!isLod1) {
    stampBracket(g, MID - 16, GRADE + 30, D_WALL + 2, MID - 16, GRADE + 42, D_WALL + 13, bronzeFrame);
    stampBracket(g, MID + 16, GRADE + 30, D_WALL + 2, MID + 16, GRADE + 42, D_WALL + 13, bronzeFrame);
  }

  g.clearBox(MID - 10, GRADE + 1, C - 6, MID + 10, GRADE + 28, C + 6);
  for (let x = MID - 10; x <= MID + 10; x += 1) {
    const dx = (x - MID) / 10;
    const archTop = GRADE + 27 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 9);
    g.clearBox(x, GRADE + 27, C - 6, x, archTop, C + 6);
  }
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 26,
    radius: 10,
    thickness: 4,
    depth: 4,
    stone: trimStone,
    joint: jointStone,
    key: bronzeFrame,
  });

  // 6. Large Transparent Conservatory Arched Curtain-Wall Glass Panes (34 real glassPanes)
  for (const u of frontWindowBays) {
    cutConservatoryBay(g, glassSpecs, {
      axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: u,
      y0: GRADE + 25, halfU: 11, height: 36, ironFn: castIron, bronzeFn: bronzeFrame, sillFn: trimStone, isLod1,
    });
    cutConservatoryBay(g, glassSpecs, {
      axis: 'z', wallOuter: C, inwardSign: 1, centerU: u,
      y0: GRADE + 25, halfU: 11, height: 36, ironFn: castIron, bronzeFn: bronzeFrame, sillFn: trimStone, isLod1,
    });
  }

  for (const u of sideWindowBays) {
    cutConservatoryBay(g, glassSpecs, {
      axis: 'x', wallOuter: A, inwardSign: 1, centerU: u,
      y0: GRADE + 25, halfU: 11, height: 36, ironFn: castIron, bronzeFn: bronzeFrame, sillFn: trimStone, isLod1,
    });
    cutConservatoryBay(g, glassSpecs, {
      axis: 'x', wallOuter: B, inwardSign: -1, centerU: u,
      y0: GRADE + 25, halfU: 11, height: 36, ironFn: castIron, bronzeFn: bronzeFrame, sillFn: trimStone, isLod1,
    });
  }

  for (const u of [...frontWindowBays, MID]) {
    cutConservatoryBay(g, glassSpecs, {
      axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: u,
      y0: FLOOR2 + 8, halfU: u === MID ? 14 : 11, height: 34, ironFn: castIron, bronzeFn: bronzeFrame, sillFn: bronzeFrame, tint: 0xd0eee8, isLod1,
    });
    cutConservatoryBay(g, glassSpecs, {
      axis: 'z', wallOuter: C, inwardSign: 1, centerU: u,
      y0: FLOOR2 + 8, halfU: u === MID ? 14 : 11, height: 34, ironFn: castIron, bronzeFn: bronzeFrame, sillFn: bronzeFrame, tint: 0xd0eee8, isLod1,
    });
  }

  for (const u of sideWindowBays) {
    cutConservatoryBay(g, glassSpecs, {
      axis: 'x', wallOuter: A, inwardSign: 1, centerU: u,
      y0: FLOOR2 + 8, halfU: 11, height: 34, ironFn: castIron, bronzeFn: bronzeFrame, sillFn: bronzeFrame, tint: 0xd0eee8, isLod1,
    });
    cutConservatoryBay(g, glassSpecs, {
      axis: 'x', wallOuter: B, inwardSign: -1, centerU: u,
      y0: FLOOR2 + 8, halfU: 11, height: 34, ironFn: castIron, bronzeFn: bronzeFrame, sillFn: bronzeFrame, tint: 0xd0eee8, isLod1,
    });
  }

  // 7. Cantilevered Copper Sunshade Louvers along all 4 faces at FLOOR2 & PLATE
  for (const [shadeY, proj] of [
    [FLOOR2 + 1, 8],
    [PLATE + 1, 9],
  ]) {
    for (const [zBase, zDir] of [
      [D_WALL, 1],
      [C, -1],
    ]) {
      for (let s = 2; s <= proj; s += 2) {
        const zc = zBase + zDir * s;
        const yc = shadeY - Math.floor(s * 0.45);
        g.box(A + 2, yc, zc, B - 2, yc + 1, zc + zDir, s % 4 === 0 ? bronzeFrame : verdigrisCopper);
      }
      if (!isLod1) {
        for (const px of frontPiers) {
          stampBracket(g, px, shadeY - 9, zBase + zDir, px, shadeY - 2, zBase + zDir * (proj - 1), castIron);
        }
      }
    }
    for (const [xBase, xDir] of [
      [A, -1],
      [B, 1],
    ]) {
      for (let s = 2; s <= proj; s += 2) {
        const xc = xBase + xDir * s;
        const yc = shadeY - Math.floor(s * 0.45);
        g.box(xc, yc, C + 2, xc + xDir, yc + 1, D_WALL - 2, s % 4 === 0 ? bronzeFrame : verdigrisCopper);
      }
      if (!isLod1) {
        for (const pz of sidePiers) {
          stampBracket(g, xBase + xDir, shadeY - 9, pz, xBase + xDir * (proj - 1), shadeY - 2, pz, castIron);
        }
      }
    }
  }

  // 8. Exterior Alchemy Distillation Copper Pipes & Condenser Coils
  for (const pipeX of [A + 72, B - 72]) {
    g.box(pipeX - 4, 0, C - 10, pipeX + 4, GRADE + 18, C - 4, brightCopper);
    g.box(pipeX - 5, GRADE + 6, C - 11, pipeX + 5, GRADE + 8, C - 3, bronzeFrame);
    g.box(pipeX - 5, GRADE + 14, C - 11, pipeX + 5, GRADE + 16, C - 3, bronzeFrame);
    g.box(pipeX - 2, GRADE + 18, C - 8, pipeX + 2, PLATE + 8, C - 5, brightCopper);
    for (let py = GRADE + 28; py <= PLATE; py += 18) {
      g.box(pipeX - 3, py, C - 9, pipeX + 3, py + 2, C - 4, bronzeFrame);
    }
    g.box(pipeX - 2, PLATE + 4, C - 8, pipeX + 2, PLATE + 8, C + 2, brightCopper);
  }
  for (const [sx, sDir] of [
    [A, -1],
    [B, 1],
  ]) {
    const px = sx + sDir * 6;
    g.box(px - 2, 0, MIDZ - 3, px + 2, GRADE + 14, MIDZ + 3, brightCopper);
    g.box(px - 1, GRADE + 14, MIDZ - 1, px + 1, PLATE + 4, MIDZ + 1, brightCopper);
    for (let py = GRADE + 24; py <= PLATE; py += 20) {
      g.box(px - 2, py, MIDZ - 2, px + 2, py + 2, MIDZ + 2, bronzeFrame);
    }
  }

  // 9. Authentic 2-Story Walkable Interior (Herb Beds, Distillation Bench, Rare-Herb Racks & Solid Staircase)
  for (const cx of [A + 28, A + 74, B - 74, B - 28]) {
    for (const cz of [C + 28, D_WALL - 28]) {
      g.box(cx - 2, GRADE + 1, cz - 2, cx + 2, PLATE - 1, cz + 2, castIron);
      g.box(cx - 3, GRADE + 1, cz - 3, cx + 3, GRADE + 4, cz + 3, trimStone);
      g.box(cx - 3, FLOOR2 - 4, cz - 3, cx + 3, FLOOR2 - 1, cz + 3, bronzeFrame);
    }
  }

  for (const hx of [MID - 34, MID + 34]) {
    g.box(hx - 14, GRADE + 1, MIDZ - 16, hx + 14, GRADE + 8, MIDZ + 16, dwarfStone);
    g.box(hx - 11, GRADE + 7, MIDZ - 13, hx + 11, GRADE + 8, MIDZ + 13, richSoil);
    g.box(hx - 9, GRADE + 9, MIDZ - 11, hx + 9, GRADE + 16, MIDZ + 11, herbLeaf);
    if (!isLod1) {
      g.box(hx - 4, GRADE + 16, MIDZ - 5, hx + 4, GRADE + 21, MIDZ + 5, rareBloom);
    }
  }
  g.box(MID - 10, GRADE + 1, MIDZ - 12, MID + 10, GRADE + 10, MIDZ + 12, timberDeck);
  g.box(MID - 6, GRADE + 11, MIDZ - 6, MID + 6, GRADE + 18, MIDZ + 6, brightCopper);
  g.box(MID - 2, GRADE + 19, MIDZ - 2, MID + 2, GRADE + 23, MIDZ + 2, 0xffcd6e, 'emissive_lamp');

  // Grounded empty dry-shell stone-and-bronze alchemy distillation cooling basin (zero static fake water voxels)
  g.box(MID - 10, GRADE + 1, C + 12, MID + 10, GRADE + 7, C + 24, dwarfStone);
  g.box(MID - 10, GRADE + 8, C + 12, MID + 10, GRADE + 8, C + 24, bronzeFrame, 'forged_metal');
  g.clearBox(MID - 8, GRADE + 3, C + 14, MID + 8, GRADE + 8, C + 22);

  if (!isLod1) {
    for (const rx of [MID - 44, MID, MID + 44]) {
      g.box(rx - 10, FLOOR2 + 1, C + 9, rx + 10, FLOOR2 + 18, C + 15, castIron);
      g.box(rx - 8, FLOOR2 + 7, C + 10, rx + 8, FLOOR2 + 11, C + 14, rareBloom);
      g.box(rx - 8, FLOOR2 + 15, C + 10, rx + 8, FLOOR2 + 19, C + 14, herbLeaf);
    }
  }

  // Continuous even-aligned 29-tread solid staircase along West gallery (rise=2, run=3, width=16)
  // Ascends South from z = 44 (1F top = 14) to z = 130 (2F top = 72), exiting flush onto 2F South gallery (z = 131..143)
  const stairX = A + 6; // 30
  const stairX1 = stairX + STAIR_WIDTH - 1; // 45
  const stairStartZ = 44;
  const stairEndZ = stairStartZ + TREADS * STAIR_RUN - 1; // 130

  g.clearBox(stairX, FLOOR2 - 2, stairStartZ, stairX1, PLATE - 4, stairEndZ);
  for (let step = 0; step < TREADS; step += 1) {
    const ty = GRADE + (step + 1) * STAIR_RISE;
    const tz0 = stairStartZ + step * STAIR_RUN;
    const tz1 = tz0 + STAIR_RUN - 1;
    g.box(stairX, GRADE + 1, tz0, stairX1, ty, tz1, timberDeck);
    if (!isLod1) {
      g.box(stairX, ty, tz0, stairX1, ty, tz0, bronzeFrame);
    }
    g.clearBox(stairX, ty + 1, tz0, stairX1, PLATE - 4, tz1);
  }
  // Clear 1F north approach (z = 33..43) and 2F south exit landing (z = 131..142) in BOTH LOD0 and LOD1
  g.clearBox(stairX, GRADE + 1, C + 5, stairX1, FLOOR2 - 3, stairStartZ - 1);
  g.clearBox(stairX, FLOOR2 + 1, stairEndZ + 1, stairX1, PLATE - 4, D_WALL - 6);

  // 10. Vaulted Cast-Iron & Verdigris-Copper Conservatory Roof + Ventilation Lantern Crown
  const vaultRise = 32;
  for (let dy = 0; dy <= vaultRise; dy += 2) {
    const t = dy / vaultRise;
    const zInset = Math.round((1 - Math.sqrt(Math.max(0, 1 - t * t))) * 34);
    const xInset = Math.round(t * 22);
    const y = PLATE + 1 + dy;
    const x0 = A + xInset;
    const x1 = B - xInset;
    const z0 = C + zInset;
    const z1 = D_WALL - zInset;
    const fn = dy % 6 === 0 ? bronzeFrame : verdigrisCopper;
    g.box(x0, y, z0, x1, y + 1, z0 + 3, fn);
    g.box(x0, y, z1 - 3, x1, y + 1, z1, fn);
    g.box(x0, y, z0, x0 + 3, y + 1, z1, fn);
    g.box(x1 - 3, y, z0, x1, y + 1, z1, fn);
  }

  const lanX0 = A + 32;
  const lanX1 = B - 32;
  const lanZ0 = MIDZ - 20;
  const lanZ1 = MIDZ + 20;
  const lanY0 = PLATE + 32;
  const lanY1 = PLATE + 50;
  // Seat roof lantern solidly onto vaulted roof rim (x=46..194, z=62..114) via skylight curb deck so pruneFloatingVoxels keeps the lantern crown & finial.
  g.box(A + 22, lanY0 - 1, C + 34, B - 22, lanY0 + 1, D_WALL - 34, verdigrisCopper);
  g.clearBox(lanX0 + 3, lanY0 - 1, lanZ0 + 3, lanX1 - 3, lanY0 + 1, lanZ1 - 3);
  g.box(lanX0, lanY0, lanZ0, lanX1, lanY1, lanZ1, castIron);
  g.clearBox(lanX0 + 3, lanY0 + 1, lanZ0 + 3, lanX1 - 3, lanY1 - 1, lanZ1 - 3);

  for (const lx of [MID - 32, MID + 32]) {
    g.clearBox(lx - 14, lanY0 + 3, lanZ1 - 4, lx + 14, lanY1 - 3, lanZ1 + 2);
    g.clearBox(lx - 14, lanY0 + 3, lanZ0 - 2, lx + 14, lanY1 - 3, lanZ0 + 4);
    glassSpecs.push({
      axis: 'z', cellX: lx + 0.5, cellY: lanY0 + 9, cellZ: lanZ1 - 0.5, wCells: 29, hCells: 12, tint: 0xd9f2ee,
    });
    glassSpecs.push({
      axis: 'z', cellX: lx + 0.5, cellY: lanY0 + 9, cellZ: lanZ0 + 0.5, wCells: 29, hCells: 12, tint: 0xd9f2ee,
    });
  }
  for (let dy = 0; dy <= 10; dy += 2) {
    const r = dy * 2;
    g.box(lanX0 - 2 + r, lanY1 + dy, lanZ0 - 2 + r, lanX1 + 2 - r, lanY1 + dy + 1, lanZ1 + 2 - r, dy % 4 === 0 ? deepCopper : verdigrisCopper);
  }
  g.box(MID - 2, lanY1 + 12, MIDZ - 2, MID + 2, lanY1 + 22, MIDZ + 2, brightCopper);
  g.box(MID - 4, lanY1 + 16, MIDZ - 4, MID + 4, lanY1 + 18, MIDZ + 4, bronzeFrame);

  // 11. Warm Harbor Hanging Lanterns (wall-anchored) + 6 Alchemy Guild Banners (wall-anchored)
  stampHarborLantern(g, MID - 16, GRADE + 42, D_WALL + 13, castIron, brightCopper);
  stampHarborLantern(g, MID + 16, GRADE + 42, D_WALL + 13, castIron, brightCopper);
  stampHarborLantern(g, MID - 14, GRADE + 38, C - 6, castIron, brightCopper, { x: MID - 14, z: C });
  stampHarborLantern(g, MID + 14, GRADE + 38, C - 6, castIron, brightCopper, { x: MID + 14, z: C });
  stampHarborLantern(g, A - 6, FLOOR2 - 1, MIDZ - 20, castIron, brightCopper, { x: A, z: MIDZ - 20 });
  stampHarborLantern(g, A - 6, FLOOR2 - 1, MIDZ + 20, castIron, brightCopper, { x: A, z: MIDZ + 20 });
  stampHarborLantern(g, B + 6, FLOOR2 - 1, MIDZ - 20, castIron, brightCopper, { x: B, z: MIDZ - 20 });
  stampHarborLantern(g, B + 6, FLOOR2 - 1, MIDZ + 20, castIron, brightCopper, { x: B, z: MIDZ + 20 });

  const bannerAnchors = [
    { x: A + 38, y: PLATE - 6, z: D_WALL + 8, axis: 'z', tint: 0x1e6b6b, w: 0.95, h: 2.5, phase: 0.2 },
    { x: B - 38, y: PLATE - 6, z: D_WALL + 8, axis: 'z', tint: 0x1e6b6b, w: 0.95, h: 2.5, phase: 0.9 },
    { x: A + 72, y: PLATE - 6, z: D_WALL + 8, axis: 'z', tint: 0xc28a32, w: 0.9, h: 2.4, phase: 1.6 },
    { x: B - 72, y: PLATE - 6, z: D_WALL + 8, axis: 'z', tint: 0xc28a32, w: 0.9, h: 2.4, phase: 2.3 },
    { x: A - 8, y: PLATE - 6, z: MIDZ, axis: 'x', tint: 0x8d352a, w: 0.95, h: 2.4, phase: 3.1 },
    { x: B + 8, y: PLATE - 6, z: MIDZ, axis: 'x', tint: 0x8d352a, w: 0.95, h: 2.4, phase: 3.9 },
  ];
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      g.box(b.x - 1, b.y, D_WALL, b.x + 1, b.y + 1, b.z + 1, castIron);
      g.box(b.x - 6, b.y, b.z - 1, b.x + 6, b.y + 1, b.z + 1, bronzeFrame);
    } else {
      const wallX = b.x < MID ? A : B;
      g.box(Math.min(wallX, b.x - 1), b.y, b.z - 1, Math.max(wallX, b.x + 1), b.y + 1, b.z + 1, castIron);
      g.box(b.x - 1, b.y, b.z - 6, b.x + 1, b.y + 1, b.z + 6, bronzeFrame);
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  // 12. Materialize exact coordinates for glassPanes, clothParts, interiorMeta, shellSpec & foundationMeta
  const mapper = makeMapper(g, GRADE);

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
          mapper.toY(b.y) - b.h * 0.5,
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
    culture: 'freeport',
    wealthTier: 4,
    rooms: resolvedInteriorMeta.rooms,
  });

  const fluidContainer = Object.freeze({
    id: 'orangery_alchemy_cooling_basin',
    kind: 'conservatory_distillation_basin',
    dryShell: true,
    liquidKind: 'distilled_spring_water',
    capacityLiters: 320,
    fillLevel: 0,
    boundsVoxels: Object.freeze({
      x0: MID - 8,
      x1: MID + 8,
      y0: GRADE + 3,
      y1: GRADE + 8,
      z0: C + 14,
      z1: C + 22,
    }),
    positionLocal: Object.freeze([mapper.toX(MID), mapper.toY(GRADE + 3), mapper.toZ(C + 18)]),
  });

  const yShift = -(GRADE * VS);
  const h = finish(resolvedId, g, { ...ctx, lodLevel, lodStep: isLod1 ? 2 : 1 }, {
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    fluidContainer,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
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
  h.groundOffsetY = 0;

  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.625,10,10.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.209,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.752,0,0],"yaw":0,"sizeM":[0.99,4.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.209,0,0],"yaw":0,"sizeM":[0.99,4.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_work_floor","floorId":0,"kind":"workshop","x":-2.752,"z":0,"hx":2.9605,"hz":4.0875,"floorY":0,"ceiling":3.82},{"roomId":"f0_supply_vault","floorId":0,"kind":"storage","x":2.9805,"z":-1.8903,"hx":2.732,"hz":2.1973,"floorY":0,"ceiling":3.82},{"roomId":"f0_intake_counter","floorId":0,"kind":"counter","x":2.9805,"z":2.2173,"hx":2.732,"hz":1.8703,"floorY":0,"ceiling":3.82},{"roomId":"f1_master_loft","floorId":1,"kind":"office","x":-2.752,"z":0,"hx":2.9605,"hz":4.0875,"floorY":4,"ceiling":3.82},{"roomId":"f1_drafting_bay","floorId":1,"kind":"workshop","x":2.9805,"z":0,"hx":2.732,"hz":4.0875,"floorY":4,"ceiling":3.82}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_work_floor","to":"f0_supply_vault","points":[[-0.9757,0,-1.8903],[1.3413,0,-1.8903]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_supply_vault","to":"f0_intake_counter","points":[[2.9805,0,-0.5719],[2.9805,0,1.0951]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_master_loft","to":"f1_drafting_bay","points":[[-0.9757,4,0],[1.3413,4,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_work_floor","to":"f1_master_loft"}],"targets":[{"id":"target_f0_work_floor","kind":"room","at":[-2.752,0,0]},{"id":"target_f0_supply_vault","kind":"room","at":[2.9805,0,-1.8903]},{"id":"target_f0_intake_counter","kind":"room","at":[2.9805,0,2.2173]},{"id":"target_f1_master_loft","kind":"room","at":[-2.752,4,0]},{"id":"target_f1_drafting_bay","kind":"room","at":[2.9805,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_work_floor"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_work_floor","floorId":0,"kind":"workshop","x":-3.209,"z":0,"hx":2.5035,"hz":4.0875,"floorY":0,"ceiling":3.82},{"roomId":"f0_supply_vault","floorId":0,"kind":"storage","x":2.5235,"z":-2.2173,"hx":3.189,"hz":1.8703,"floorY":0,"ceiling":3.82},{"roomId":"f0_intake_counter","floorId":0,"kind":"counter","x":2.5235,"z":1.8903,"hx":3.189,"hz":2.1973,"floorY":0,"ceiling":3.82},{"roomId":"f1_master_loft","floorId":1,"kind":"office","x":-3.209,"z":0,"hx":2.5035,"hz":4.0875,"floorY":4,"ceiling":3.82},{"roomId":"f1_drafting_bay","floorId":1,"kind":"workshop","x":2.5235,"z":0,"hx":3.189,"hz":4.0875,"floorY":4,"ceiling":3.82}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_work_floor","to":"f0_supply_vault","points":[[-1.7069,0,-2.2173],[0.6101,0,-2.2173]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_supply_vault","to":"f0_intake_counter","points":[[2.5235,0,-1.0951],[2.5235,0,0.5719]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_master_loft","to":"f1_drafting_bay","points":[[-1.7069,4,0],[0.6101,4,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_work_floor","to":"f1_master_loft"}],"targets":[{"id":"target_f0_work_floor","kind":"room","at":[-3.209,0,0]},{"id":"target_f0_supply_vault","kind":"room","at":[2.5235,0,-2.2173]},{"id":"target_f0_intake_counter","kind":"room","at":[2.5235,0,1.8903]},{"id":"target_f1_master_loft","kind":"room","at":[-3.209,4,0]},{"id":"target_f1_drafting_bay","kind":"room","at":[2.5235,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_work_floor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.975},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.875},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.4241,"y":0,"z":-0.0187},"yaw":3.1416},"contactLocal":{"position":{"x":-1.4241,"y":0,"z":-0.7687},"yaw":3.1416},"exitLocal":{"position":{"x":-1.4241,"y":0,"z":-0.0187},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.4241,"y":0,"z":1.2113},"yaw":3.1416},"contactLocal":{"position":{"x":1.4241,"y":0,"z":0.4612},"yaw":3.1416},"exitLocal":{"position":{"x":1.4241,"y":0,"z":1.2113},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.4241,"y":0,"z":-0.2225},"yaw":3.1416},"contactLocal":{"position":{"x":1.4241,"y":0,"z":-0.9225},"yaw":3.1416},"exitLocal":{"position":{"x":1.4241,"y":0,"z":-0.2225},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.975]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.4241,0,-0.7687],"domain":"alchemy"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.4241,0,0.4612]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.4241,0,-0.9225],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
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
