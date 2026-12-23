/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la05_knights_concord_keep.js
 * Session 4 LA05 Batch A #3: `c9_cap_dc_knights_concord_keep` (骑士演武楼).
 * Authentic 3-story walkable fortress keep (`VS = 5/64`, `GRADE = 14`, `minY = -1.09375m`)
 * with twin octagonal corner turrets, pointed-arch knightly portal, heraldic shield-and-sword
 * gable pediment, review balcony, rear supply gate, hollow-flue hearth chimney, 34 real glass
 * panes, 6 legion banners (`clothParts`), and sacred-flame pillar lamps.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_dc_knights_concord_keep';

const OLD_VS = 5 / 64;
const VS = 0.0625; // 16 voxels/m
const SCALE = OLD_VS / VS;

function createScaledGrid(fg, s, dimX, dimY, dimZ, ox = 0) {
  const s0 = (v) => Math.round(v * s) + ox;
  const s1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1 + ox);
  const sy0 = (v) => Math.round(v * s);
  const sy1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1);
  const sz0 = (v) => Math.round(v * s);
  const sz1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1);
  return {
    dimX,
    dimY,
    dimZ,
    w: dimX,
    h: dimY,
    d: dimZ,
    width: dimX,
    height: dimY,
    depth: dimZ,
    voxelSizeMeters: fg.voxelSizeMeters,
    box(x0, y0, z0, x1, y1, z1, colorOrPaint, materialKey) {
      const fx0 = s0(x0), fy0 = sy0(y0), fz0 = sz0(z0);
      const fx1 = s1(x1, fx0), fy1 = sy1(y1, fy0), fz1 = sz1(z1, fz0);
      if (materialKey !== undefined) {
        fg.box(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint, materialKey);
      } else {
        fg.box(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint);
      }
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const fx0 = s0(x0), fy0 = sy0(y0), fz0 = sz0(z0);
      const fx1 = s1(x1, fx0), fy1 = sy1(y1, fy0), fz1 = sz1(z1, fz0);
      fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
    },
    set(x, y, z, colorOrPaint, materialKey) {
      const fx0 = s0(x), fy0 = sy0(y), fz0 = sz0(z);
      const fx1 = s1(x, fx0), fy1 = sy1(y, fy0), fz1 = sz1(z, fz0);
      if (materialKey !== undefined) {
        fg.box(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint, materialKey);
      } else {
        fg.box(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint);
      }
    },
    clear(x, y, z) {
      const fx0 = s0(x), fy0 = sy0(y), fz0 = sz0(z);
      const fx1 = s1(x, fx0), fy1 = sy1(y, fy0), fz1 = sz1(z, fz0);
      fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
    },
    get(x, y, z) {
      return fg.get(s0(x), sy0(y), sz0(z));
    },
  };
}

const W = 224;
const H = 196;
const D = 180;

const A = 32;
const B = 192;
const C = 32;
const D_WALL = 146;
const MID = 112;

const GRADE = 14;
const FLOOR2 = 58; // Story 1 slab top at 58, clear height 14..55 (42 cells = 3.2813m)
const FLOOR3 = 102; // Story 2 slab top at 102, clear height 58..99 (42 cells = 3.2813m)
const PLATE = 142; // Story 3 wall plate at 142, clear height 102..142 (40 cells = 3.125m)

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
  shortName: 'knights_concord_keep',
  category: 'complex',
  stories: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

// Semantic material surface craft (paint()-backed; course-aligned on mega-keep expanses for <=335k LOD0 budget):
// stone_masonry: coursedStone, flagstone; roof_tile: slateRoof; forged_metal/heraldic: solidTone; timber_frame: plankFloor
function coursedStone(lowHex, highHex) {
  const pLo = paint('ashlar', lowHex);
  const pHi = paint('ashlar', highHex);
  return (x, y, z) => {
    const qy = (y >> 4) << 4;
    const band = (qy >> 4) & 1;
    return band ? pHi(0, qy, 0) : pLo(0, qy, 0);
  };
}

function flagstone(baseHex) {
  const p = paint('ashlar', baseHex);
  return (x, y, z) => p((x >> 4) << 4, (y >> 4) << 4, (z >> 4) << 4);
}

function slateRoof(baseHex) {
  const p = paint('tile', baseHex);
  return (x, y, z) => p(0, (y >> 3) << 3, 0);
}

function solidTone(baseHex) {
  const p = paint('metal', baseHex);
  return (x, y, z) => p(0, (y >> 3) << 3, 0);
}

function plankFloor(baseHex) {
  const p = paint('timber', baseHex);
  return (x, y, z) => p((x >> 4) << 4, 0, 0);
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
    toX: (c) => +((((c + 0.5) * SCALE - 12) - midX) * vs).toFixed(4),
    toY: (c) => +((((c + 0.5) * SCALE) - gradeCells) * vs).toFixed(4),
    toZ: (c) => +((((c + 0.5) * SCALE) - midZ) * vs).toFixed(4),
    sizeW: +((occ.maxX - occ.minX + 1) * vs).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * vs).toFixed(4),
    minYM: +(-(gradeCells * vs)).toFixed(5),
  };
}

function stampOctagonalTurret(g, cx, cz, y0, y1, radius, wallThick, fn) {
  const cut = Math.floor(radius * 1.44);
  const innerR = wallThick > 0 ? radius - wallThick : -1;
  const innerCut = innerR > 0 ? Math.floor(innerR * 1.44) : -1;
  for (let dz = -radius; dz <= radius; dz += 1) {
    const az = Math.abs(dz);
    for (let dx = -radius; dx <= radius; dx += 1) {
      const ax = Math.abs(dx);
      const man = ax + az;
      if (man > cut) continue;
      if (innerR > 0 && ax <= innerR && az <= innerR && man <= innerCut) continue;
      g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, fn);
    }
  }
}

function cutPointedLancet(
  g,
  glassSpecs,
  { axis, wallOuter, inwardSign, centerU, y0, halfU = 7, height = 22, frameFn, ironFn, sillFn, tint = 0xc2d8e6 }
) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const archSpan = Math.floor(halfU * 1.15);
  const archY = y0 + height - archSpan;
  const mullionPlane = wallOuter + inwardSign * 1;
  const trimOut = wallOuter - inwardSign * 2;
  const sillOut = wallOuter - inwardSign * 3;

  if (axis === 'z') {
    for (let u = u0; u <= u1; u += 1) {
      const du = Math.abs(u - centerU) / halfU;
      const top = archY + Math.round((1 - du * du * 0.85) * archSpan);
      g.clearBox(u, y0, d0, u, top, d1);
      g.box(u, top + 1, Math.min(trimOut, wallOuter), u, top + 2, Math.max(trimOut, wallOuter), frameFn);
    }
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillFn);
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, archY + 1, Math.max(trimOut, wallOuter), frameFn);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, archY + 1, Math.max(trimOut, wallOuter), frameFn);
    g.box(centerU, y0, mullionPlane, centerU, y0 + height - 2, mullionPlane, ironFn);
    g.box(u0, y0 + Math.floor(height * 0.45), mullionPlane, u1, y0 + Math.floor(height * 0.45), mullionPlane, ironFn);

    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.45,
      cellZ: wallOuter + inwardSign * 2.2 + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height - 3,
      tint,
    });
  } else {
    for (let u = u0; u <= u1; u += 1) {
      const du = Math.abs(u - centerU) / halfU;
      const top = archY + Math.round((1 - du * du * 0.85) * archSpan);
      g.clearBox(d0, y0, u, d1, top, u);
      g.box(Math.min(trimOut, wallOuter), top + 1, u, Math.max(trimOut, wallOuter), top + 2, u, frameFn);
    }
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillFn);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), archY + 1, u0 - 1, frameFn);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), archY + 1, u1 + 2, frameFn);
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height - 2, centerU, ironFn);
    g.box(mullionPlane, y0 + Math.floor(height * 0.45), u0, mullionPlane, y0 + Math.floor(height * 0.45), u1, ironFn);

    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 2.2 + 0.5,
      cellY: y0 + height * 0.45,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height - 3,
      tint,
    });
  }
}

function stampBrazierLamp(g, cx, baseY, cz, stoneFn, ironFn) {
  g.box(cx - 2, baseY, cz - 2, cx + 2, baseY + 6, cz + 2, stoneFn);
  g.box(cx - 3, baseY + 7, cz - 3, cx + 3, baseY + 8, cz + 3, ironFn);
  g.box(cx - 1, baseY + 9, cz - 1, cx + 1, baseY + 12, cz + 1, 0xffc65a, 'emissive_lamp');
}

function stampCorbel(g, x0, y0, z0, x1, y1, z1, stoneFn) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, stoneFn);
  }
}

function buildInteriorMeta(mapper) {
  const story1H = +((FLOOR2 - 2 - GRADE) * VS).toFixed(4); // 3.2813m
  const story2H = +((FLOOR3 - 2 - FLOOR2) * VS).toFixed(4); // 3.2813m
  const story3H = +((PLATE - FLOOR3) * VS).toFixed(4); // 3.125m

  const roomCx = mapper.toX(MID);
  const roomCz = mapper.toZ((C + D_WALL) * 0.5);
  const roomHx = +(((B - A - 10) * 0.5) * VS).toFixed(4);
  const roomHz = +(((D_WALL - C - 10) * 0.5) * VS).toFixed(4);

  return Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([story1H, story2H, story3H]),
    door: Object.freeze({
      x: mapper.toX(MID),
      y: 0,
      z: mapper.toZ(D_WALL),
      widthM: +(30 * VS).toFixed(4),
      heightM: +(36 * VS).toFixed(4),
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '一层骑士誓师演武大厅',
        floorId: 0,
        floorY: 0,
        ceiling: story1H,
        kind: 'martial_hall',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
      }),
      Object.freeze({
        roomId: 2,
        name: '二层甲胄兵械陈列环廊',
        floorId: 1,
        floorY: +((FLOOR2 - GRADE) * VS).toFixed(4),
        ceiling: story2H,
        kind: 'armory_gallery',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
      }),
      Object.freeze({
        roomId: 3,
        name: '三层团长作战议事阁',
        floorId: 2,
        floorY: +((FLOOR3 - GRADE) * VS).toFixed(4),
        ceiling: story3H,
        kind: 'war_council',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
      }),
    ]),
  });
}

const NOMINAL_MAPPER = {
  toX: (c) => +((c - W * 0.5) * VS).toFixed(4),
  toY: (c) => +((c - GRADE) * VS).toFixed(4),
  toZ: (c) => +((c - D * 0.5) * VS).toFixed(4),
};

export const interiorMeta = buildInteriorMeta(NOMINAL_MAPPER);

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const fg = grid(Math.round(W * SCALE), Math.round(H * SCALE), Math.round(D * SCALE), VS);
  const g = createScaledGrid(fg, SCALE, W, H, D, -12);
  const glassSpecs = [];

  // Knights' Concord Keep palette (2 voxel drawCalls: matte stone/metal/roof + emissive_lamp).
  const plinthStone = coursedStone(0x4a4d52, 0x5c6066);
  const keepAshlar = coursedStone(0x888b90, 0x9fa2a7);
  const upperAshlar = coursedStone(0x9a9da2, 0xafb2b7);
  const trimStone = flagstone(0xc7c3b8);
  const darkSlate = slateRoof(0x2d3a4b);
  const forgedIron = solidTone(0x2d3238);
  const heraldicGold = solidTone(0xd09e3e);
  const heraldicBlue = solidTone(0x284775);
  const oakDeck = plankFloor(0x5e432d);
  const chimneyStone = coursedStone(0x6e6a66, 0x827d77);

  // 1. Deep grounded fortress plinth & parade terrace (y = 0..GRADE-1, 100% solid to gy = 0).
  g.box(10, 0, 12, W - 11, GRADE - 3, D - 11, plinthStone);
  g.box(14, GRADE - 2, 16, W - 15, GRADE - 1, D - 15, trimStone);
  g.box(A - 4, 0, C - 4, B + 4, GRADE - 1, D_WALL + 4, keepAshlar);
  g.box(A + 4, GRADE - 2, C + 4, B - 4, GRADE - 1, D_WALL - 4, trimStone);

  // 2. Main 3-story fortress keep load-bearing walls (5 cells thick: y = GRADE .. PLATE)
  g.box(A, GRADE, C, B, FLOOR2 - 1, D_WALL, keepAshlar);
  g.box(A, FLOOR2, C, B, FLOOR3 - 1, D_WALL, upperAshlar);
  g.box(A, FLOOR3, C, B, PLATE, D_WALL, upperAshlar);
  g.clearBox(A + 5, GRADE, C + 5, B - 5, PLATE, D_WALL - 5);

  // 3. Real 3-story walkable interior slabs, stone nave pillars & two connected staircases
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2 - 1, D_WALL - 5, oakDeck);
  g.box(A + 5, FLOOR3 - 2, C + 5, B - 5, FLOOR3 - 1, D_WALL - 5, oakDeck);
  for (const cx of [A + 38, B - 38]) {
    for (const cz of [C + 28, D_WALL - 28]) {
      g.box(cx - 2, GRADE, cz - 2, cx + 2, PLATE - 2, cz + 2, trimStone);
      g.box(cx - 3, GRADE, cz - 3, cx + 3, GRADE + 4, cz + 3, plinthStone);
    }
  }
  // Staircase Story 1 -> Story 2 (west interior)
  g.clearBox(A + 6, FLOOR2 - 2, C + 18, A + 22, FLOOR2 + 1, C + 68);
  for (let i = 0; i < 22; i += 1) {
    const sy = GRADE + i * 2;
    const sz = C + 64 - i * 2;
    g.box(A + 6, sy, sz - 1, A + 20, sy + 1, sz, oakDeck);
  }
  // Staircase Story 2 -> Story 3 (east interior)
  g.clearBox(B - 22, FLOOR3 - 2, C + 18, B - 6, FLOOR3 + 1, C + 68);
  for (let i = 0; i < 22; i += 1) {
    const sy = FLOOR2 + i * 2;
    const sz = C + 64 - i * 2;
    g.box(B - 20, sy, sz - 1, B - 6, sy + 1, sz, oakDeck);
  }

  // 4. Twin flanking octagonal corner turrets at front-west & front-east (grounded solid to y = 0!)
  const turretCenters = [
    [A + 2, D_WALL - 2],
    [B - 2, D_WALL - 2],
  ];
  for (const [tx, tz] of turretCenters) {
    stampOctagonalTurret(g, tx, tz, 0, GRADE - 1, 20, 0, plinthStone);
    stampOctagonalTurret(g, tx, tz, GRADE, PLATE + 14, 17, 4, keepAshlar);
    // Horizontal stone stringcourses & corbeled crenellated turret crown
    stampOctagonalTurret(g, tx, tz, FLOOR2 - 2, FLOOR2, 19, 5, trimStone);
    stampOctagonalTurret(g, tx, tz, FLOOR3 - 2, FLOOR3, 19, 5, trimStone);
    stampOctagonalTurret(g, tx, tz, PLATE + 12, PLATE + 15, 20, 5, trimStone);
    stampOctagonalTurret(g, tx, tz, PLATE + 16, PLATE + 21, 20, 3, keepAshlar);
    // Carve crenellation embrasures around turret crown
    for (const ox of [-10, 0, 10]) {
      g.clearBox(tx + ox - 2, PLATE + 18, tz - 22, tx + ox + 2, PLATE + 22, tz + 22);
      g.clearBox(tx - 22, PLATE + 18, tz + ox - 2, tx + 22, PLATE + 22, tz + ox + 2);
    }
    // Conical octagonal slate turret roof + gilded lance finial (y = PLATE + 18 .. 190)
    for (let dy = 0; dy <= 28; dy += 1) {
      const r = Math.max(2, Math.round(18 * (1 - dy / 28)));
      stampOctagonalTurret(g, tx, tz, PLATE + 18 + dy, PLATE + 18 + dy, r, 3, darkSlate);
    }
    g.box(tx - 1, PLATE + 46, tz - 1, tx + 1, PLATE + 52, tz + 1, heraldicGold);
  }

  // 5. Four-sided ArchitecturalRelief (`steppedPier` buttresses & horizontal corbel stringcourses)
  const frontWall = wallFrame(g, 'front', D_WALL);
  const rearWall = wallFrame(g, 'rear', C);
  const leftWall = wallFrame(g, 'left', A);
  const rightWall = wallFrame(g, 'right', B);

  for (const px of [MID - 52, MID - 24, MID + 24, MID + 52]) {
    steppedPier(frontWall, { center: px, base: GRADE, spring: FLOOR2 - 3, half: 3, stone: keepAshlar, trim: trimStone });
    steppedPier(frontWall, { center: px, base: FLOOR2, spring: FLOOR3 - 3, half: 3, stone: upperAshlar, trim: trimStone });
  }
  for (const px of [A + 6, A + 38, A + 74, B - 74, B - 38, B - 6]) {
    steppedPier(rearWall, { center: px, base: GRADE, spring: FLOOR2 - 3, half: 3, stone: keepAshlar, trim: trimStone });
    steppedPier(rearWall, { center: px, base: FLOOR2, spring: FLOOR3 - 3, half: 3, stone: upperAshlar, trim: trimStone });
    steppedPier(rearWall, { center: px, base: FLOOR3, spring: PLATE - 3, half: 3, stone: upperAshlar, trim: trimStone });
  }
  for (const pz of [C + 8, C + 40, C + 74, D_WALL - 24]) {
    steppedPier(leftWall, { center: pz, base: GRADE, spring: FLOOR2 - 3, half: 3, stone: keepAshlar, trim: trimStone });
    steppedPier(leftWall, { center: pz, base: FLOOR2, spring: FLOOR3 - 3, half: 3, stone: upperAshlar, trim: trimStone });
    steppedPier(rightWall, { center: pz, base: GRADE, spring: FLOOR2 - 3, half: 3, stone: keepAshlar, trim: trimStone });
    steppedPier(rightWall, { center: pz, base: FLOOR2, spring: FLOOR3 - 3, half: 3, stone: upperAshlar, trim: trimStone });
  }

  // Horizontal stone belt moldings + upper machicolation corbels & crenellated battlements on all 4 sides
  for (const by of [FLOOR2 - 2, FLOOR3 - 2, PLATE - 2]) {
    g.box(A - 3, by, C - 3, B + 3, by + 2, D_WALL + 3, trimStone);
    g.clearBox(A + 4, by, C + 4, B - 4, by + 2, D_WALL - 4);
  }
  // Crenellated stone battlements & machicolation brackets around top of keep (y = PLATE .. PLATE + 9)
  g.box(A - 4, PLATE - 5, C - 4, B + 4, PLATE - 1, D_WALL + 4, trimStone);
  g.clearBox(A + 4, PLATE - 5, C + 4, B - 4, PLATE - 1, D_WALL - 4);
  g.box(A - 4, PLATE, C - 4, B + 4, PLATE + 8, D_WALL + 4, upperAshlar);
  g.clearBox(A + 3, PLATE, C + 3, B - 3, PLATE + 9, D_WALL - 3);
  // Carve battlements merlons/embrasures along all 4 walls
  for (let x = A + 2; x <= B - 2; x += 10) {
    g.clearBox(x, PLATE + 4, C - 5, x + 4, PLATE + 9, C + 2);
    g.clearBox(x, PLATE + 4, D_WALL - 2, x + 4, PLATE + 9, D_WALL + 5);
    // Machicolation stone corbel teeth below cornice
    g.box(x + 5, PLATE - 9, C - 4, x + 7, PLATE - 5, C, trimStone);
    g.box(x + 5, PLATE - 9, D_WALL, x + 7, PLATE - 5, D_WALL + 4, trimStone);
  }
  for (let z = C + 2; z <= D_WALL - 2; z += 10) {
    g.clearBox(A - 5, PLATE + 4, z, A + 2, PLATE + 9, z + 4);
    g.clearBox(B - 2, PLATE + 4, z, B + 5, PLATE + 9, z + 4);
    g.box(A - 4, PLATE - 9, z + 5, A, PLATE - 5, z + 7, trimStone);
    g.box(B, PLATE - 9, z + 5, B + 4, PLATE - 5, z + 7, trimStone);
  }

  // 6. Front facade: pointed-arch knightly portal, review balcony, heraldic shield-and-sword pediment
  g.clearBox(MID - 15, GRADE, D_WALL - 6, MID + 15, GRADE + 36, D_WALL + 4);
  archRing(frontWall, {
    center: MID,
    spring: GRADE + 22,
    radius: 14,
    thickness: 4,
    depth: 5,
    stone: trimStone,
    joint: forgedIron,
    key: heraldicGold,
  });
  // Ceremonial parade steps grounded to y = 0
  for (let s = 0; s < 6; s += 1) {
    g.box(MID - 24 - s, 0, D_WALL + 1, MID + 24 + s, GRADE - 1 - s * 2, D_WALL + 4 + s * 2, s === 0 ? trimStone : plinthStone);
  }

  // Story 2 cantilevered ceremonial review balcony (`二层演武观礼露台`)
  g.box(MID - 32, FLOOR2 - 3, D_WALL + 1, MID + 32, FLOOR2, D_WALL + 13, trimStone);
  g.box(MID - 32, FLOOR2 + 1, D_WALL + 11, MID + 32, FLOOR2 + 9, D_WALL + 13, upperAshlar);
  g.box(MID - 32, FLOOR2 + 1, D_WALL + 1, MID - 30, FLOOR2 + 9, D_WALL + 13, upperAshlar);
  g.box(MID + 30, FLOOR2 + 1, D_WALL + 1, MID + 32, FLOOR2 + 9, D_WALL + 13, upperAshlar);
  for (let x = MID - 26; x <= MID + 26; x += 8) {
    g.clearBox(x, FLOOR2 + 5, D_WALL + 10, x + 3, FLOOR2 + 10, D_WALL + 14);
    stampCorbel(g, x + 1, FLOOR2 - 11, D_WALL + 1, x + 1, FLOOR2 - 3, D_WALL + 11, trimStone);
  }

  // Story 3 central sculpted heraldic shield-and-sword stone gable pediment (`盾剑纹章山花`)
  for (let dy = 0; dy <= 22; dy += 1) {
    const hw = Math.max(4, Math.round(28 * (1 - dy / 24)));
    g.box(MID - hw, PLATE + 2 + dy, D_WALL - 1, MID + hw, PLATE + 2 + dy, D_WALL + 4, dy >= 20 ? trimStone : upperAshlar);
    g.box(MID - hw - 1, PLATE + 2 + dy, D_WALL + 3, MID - hw + 1, PLATE + 3 + dy, D_WALL + 5, trimStone);
    g.box(MID + hw - 1, PLATE + 2 + dy, D_WALL + 3, MID + hw + 1, PLATE + 3 + dy, D_WALL + 5, trimStone);
  }
  // Sculpted heraldic crest shield & crossed sword emblem in relief on pediment
  g.box(MID - 8, PLATE + 6, D_WALL + 4, MID + 8, PLATE + 17, D_WALL + 5, heraldicBlue);
  g.box(MID - 9, PLATE + 15, D_WALL + 4, MID + 9, PLATE + 18, D_WALL + 6, heraldicGold);
  g.box(MID - 1, PLATE + 4, D_WALL + 5, MID + 1, PLATE + 21, D_WALL + 6, heraldicGold);
  g.box(MID - 6, PLATE + 13, D_WALL + 5, MID + 6, PLATE + 14, D_WALL + 6, heraldicGold);

  // 7. Side training cloister eaves (`侧向练武廊檐`) on Left & Right ground floor
  for (const [sideX, sign] of [
    [A, -1],
    [B, 1],
  ]) {
    const outX = sideX + sign * 11;
    const xLo = Math.min(sideX, outX);
    const xHi = Math.max(sideX, outX);
    for (const pz of [C + 22, C + 56, C + 90]) {
      g.box(outX - 1, 0, pz - 1, outX + 1, FLOOR2 - 12, pz + 1, trimStone);
      stampCorbel(g, sideX + sign, FLOOR2 - 18, pz, outX, FLOOR2 - 11, pz, oakDeck);
    }
    for (let step = 0; step <= 11; step += 1) {
      const sy = FLOOR2 - 12 + Math.round((step / 11) * 7);
      const sx = outX - sign * step;
      g.box(sx, sy, C + 12, sx, sy + 1, D_WALL - 24, darkSlate);
    }
    // Cloister stone curb grounded to y = 0
    g.box(xLo, 0, C + 12, xHi, GRADE - 1, D_WALL - 24, plinthStone);
  }

  // 8. Rear facade: armory supply arched gate, hollow-flue hearth chimney, arrow slits & downspouts
  g.clearBox(58, GRADE, C - 4, 78, GRADE + 28, C + 7);
  archRing(rearWall, {
    center: 68,
    spring: GRADE + 18,
    radius: 10,
    thickness: 4,
    depth: 5,
    stone: trimStone,
    joint: forgedIron,
    key: heraldicGold,
  });
  for (let s = 0; s < 5; s += 1) {
    g.box(56, 0, C - 3 - s * 2, 80, GRADE - 1 - s * 2, C - 1 - s * 2, s === 0 ? trimStone : plinthStone);
  }

  // Heavy stepped hearth chimney stack with REAL CONTINUOUS HOLLOW FLUE (zero fake fire/smoke!)
  g.box(134, 0, 17, 160, FLOOR2 - 2, C + 3, plinthStone);
  g.box(137, FLOOR2 - 1, 19, 157, FLOOR3 - 2, C + 2, chimneyStone);
  g.box(139, FLOOR3 - 1, 20, 155, PLATE + 28, C + 1, chimneyStone);
  g.box(137, PLATE + 26, 18, 157, PLATE + 30, C + 2, trimStone);
  for (const bandY of [FLOOR2 - 2, FLOOR3 - 2, PLATE - 2]) {
    g.box(136, bandY, 18, 158, bandY + 1, C + 2, trimStone);
  }
  // Real hollow flue open from hearth all the way through the chimney top!
  g.clearBox(144, GRADE + 4, 23, 150, PLATE + 34, 27);
  g.clearBox(141, GRADE, 25, 153, GRADE + 16, C + 6);

  // Rear iron rainwater downspouts & recessed iron-barred arrow slits
  for (const dx of [A + 22, B - 22]) {
    g.box(dx - 1, GRADE, C - 3, dx + 1, PLATE - 2, C - 1, forgedIron);
  }
  for (const ay of [GRADE + 18, FLOOR2 + 18]) {
    g.clearBox(111, ay, C - 2, 113, ay + 12, C + 6);
    g.box(112, ay, C, 112, ay + 12, C, forgedIron);
  }

  // 9. Cut 34 pointed-arch lancet glass windows (front: 8, rear: 8, left: 9, right: 9)
  // Front Story 1 (2), Story 2 (3), Story 3 (3)
  for (const wx of [MID - 38, MID + 38]) {
    cutPointedLancet(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: wx,
      y0: GRADE + 12,
      halfU: 7,
      height: 24,
      frameFn: trimStone,
      ironFn: forgedIron,
      sillFn: plinthStone,
    });
  }
  for (const storyY of [FLOOR2 + 12, FLOOR3 + 10]) {
    for (const wx of [MID - 38, MID, MID + 38]) {
      cutPointedLancet(g, glassSpecs, {
        axis: 'z',
        wallOuter: D_WALL,
        inwardSign: -1,
        centerU: wx,
        y0: storyY,
        halfU: wx === MID ? 10 : 7,
        height: 22,
        frameFn: trimStone,
        ironFn: forgedIron,
        sillFn: plinthStone,
      });
    }
  }

  // Rear Story 1 (2), Story 2 (3), Story 3 (3)
  for (const wx of [A + 20, B - 18]) {
    cutPointedLancet(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: wx,
      y0: GRADE + 14,
      halfU: 6,
      height: 22,
      frameFn: trimStone,
      ironFn: forgedIron,
      sillFn: plinthStone,
    });
  }
  for (const storyY of [FLOOR2 + 12, FLOOR3 + 10]) {
    for (const wx of [A + 22, A + 56, B - 20]) {
      cutPointedLancet(g, glassSpecs, {
        axis: 'z',
        wallOuter: C,
        inwardSign: 1,
        centerU: wx,
        y0: storyY,
        halfU: 7,
        height: 22,
        frameFn: trimStone,
        ironFn: forgedIron,
        sillFn: plinthStone,
      });
    }
  }

  // Left & Right Story 1, 2, 3 (3 per floor x 3 floors x 2 sides = 18 windows)
  for (const storyY of [GRADE + 12, FLOOR2 + 12, FLOOR3 + 10]) {
    for (const wz of [C + 24, C + 57, C + 90]) {
      cutPointedLancet(g, glassSpecs, {
        axis: 'x',
        wallOuter: A,
        inwardSign: 1,
        centerU: wz,
        y0: storyY,
        halfU: 7,
        height: 22,
        frameFn: trimStone,
        ironFn: forgedIron,
        sillFn: plinthStone,
      });
      cutPointedLancet(g, glassSpecs, {
        axis: 'x',
        wallOuter: B,
        inwardSign: -1,
        centerU: wz,
        y0: storyY,
        halfU: 7,
        height: 22,
        frameFn: trimStone,
        ironFn: forgedIron,
        sillFn: plinthStone,
      });
    }
  }

  // 10. Steep slate keep roof + crest ridge + pitched roof dormers (`坡顶老虎窗`)
  lockRoof(g, {
    x0: A + 2,
    x1: B - 2,
    z0: C + 2,
    z1: D_WALL - 2,
    plate: PLATE + 2,
    rise: 36,
    hip: true,
    kick: 0,
    sag: 0,
    cover: darkSlate,
    wall: upperAshlar,
    over: 4,
  });
  // Sculpted slate-and-gold ridge cresting profile (replaces boxy yellow bar)
  const ridgeZ = Math.floor((C + D_WALL) * 0.5);
  g.box(A + 38, PLATE + 31, ridgeZ - 2, B - 38, PLATE + 33, ridgeZ + 2, darkSlate);
  g.box(A + 40, PLATE + 34, ridgeZ - 1, B - 40, PLATE + 35, ridgeZ + 1, heraldicGold);
  for (let rx = A + 48; rx <= B - 48; rx += 8) {
    g.box(rx - 1, PLATE + 36, ridgeZ, rx + 1, PLATE + 37, ridgeZ, heraldicGold);
  }
  for (const fx of [A + 44, MID, B - 44]) {
    g.box(fx - 2, PLATE + 29, ridgeZ - 2, fx + 2, PLATE + 35, ridgeZ + 2, darkSlate);
    g.box(fx - 1, PLATE + 35, ridgeZ - 1, fx + 1, PLATE + 40, ridgeZ + 1, heraldicGold);
    g.set(fx, PLATE + 41, ridgeZ, heraldicGold(fx, PLATE + 41, ridgeZ));
  }

  // Side pitched roof dormers
  for (const dz of [C + 40, C + 76]) {
    for (const side of [-1, 1]) {
      const dx = side < 0 ? A + 8 : B - 8;
      g.box(dx - 5, PLATE + 8, dz - 7, dx + 5, PLATE + 20, dz + 7, upperAshlar);
      g.clearBox(dx - 6, PLATE + 10, dz - 4, dx + 6, PLATE + 17, dz + 4);
      g.box(dx - 7, PLATE + 19, dz - 9, dx + 7, PLATE + 22, dz + 9, darkSlate);
    }
  }
  // Keep chimney flue 100% open above roof slope
  g.clearBox(144, GRADE + 4, 23, 150, PLATE + 34, 27);

  // 11. Sacred-flame brazier pillar lamps + 6 Legion banners mounted on solid piers clear of window trim
  stampBrazierLamp(g, MID - 24, GRADE, D_WALL + 14, trimStone, forgedIron);
  stampBrazierLamp(g, MID + 24, GRADE, D_WALL + 14, trimStone, forgedIron);
  stampBrazierLamp(g, MID - 30, FLOOR2 + 8, D_WALL + 11, trimStone, forgedIron);
  stampBrazierLamp(g, MID + 30, FLOOR2 + 8, D_WALL + 11, trimStone, forgedIron);
  stampBrazierLamp(g, A - 8, GRADE, C + 56, trimStone, forgedIron);
  stampBrazierLamp(g, B + 8, GRADE, C + 56, trimStone, forgedIron);

  // Repositioned onto solid stone piers between bays so banners never overlap window reveals
  const bannerAnchors = [
    { x: A + 2, y: FLOOR3 + 22, z: D_WALL + 17, wallZ: D_WALL + 12, tint: 0x244675, w: 1.0, h: 2.8, phase: 0.2 },
    { x: B - 2, y: FLOOR3 + 22, z: D_WALL + 17, wallZ: D_WALL + 12, tint: 0x244675, w: 1.0, h: 2.8, phase: 0.9 },
    { x: MID - 16, y: PLATE - 6, z: D_WALL + 7, wallZ: D_WALL, tint: 0x9b2727, w: 0.88, h: 2.5, phase: 1.6 },
    { x: MID + 16, y: PLATE - 6, z: D_WALL + 7, wallZ: D_WALL, tint: 0x9b2727, w: 0.88, h: 2.5, phase: 2.3 },
    { x: MID - 44, y: FLOOR3 - 4, z: D_WALL + 7, wallZ: D_WALL, tint: 0xc99432, w: 0.88, h: 2.4, phase: 3.0 },
    { x: MID + 44, y: FLOOR3 - 4, z: D_WALL + 7, wallZ: D_WALL, tint: 0xc99432, w: 0.88, h: 2.4, phase: 3.7 },
  ];
  for (const b of bannerAnchors) {
    // Forged-iron horizontal crossbar with decorative brass end-caps
    g.box(b.x - 7, b.y, b.z - 1, b.x + 7, b.y + 1, b.z + 1, forgedIron);
    g.box(b.x - 8, b.y, b.z - 1, b.x - 8, b.y + 1, b.z + 1, heraldicGold);
    g.box(b.x + 8, b.y, b.z - 1, b.x + 8, b.y + 1, b.z + 1, heraldicGold);
    // Twin forged-iron wall mounting brackets anchoring crossbar solidly into the masonry facade
    g.box(b.x - 5, b.y, b.wallZ, b.x - 4, b.y + 1, b.z, forgedIron);
    g.box(b.x + 4, b.y, b.wallZ, b.x + 5, b.y + 1, b.z, forgedIron);
    g.box(b.x - 5, b.y - 3, b.wallZ, b.x - 4, b.y + 2, b.wallZ + 1, forgedIron);
    g.box(b.x + 4, b.y - 3, b.wallZ, b.x + 5, b.y + 2, b.wallZ + 1, forgedIron);
  }

  // 12. Materialize exact coordinates for glassPanes, clothParts, interiorMeta, shellSpec & foundationMeta
  const FINE_GRADE = Math.round(GRADE * SCALE);
  const mapper = makeMapper(fg, FINE_GRADE);

  const glassPanes = Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(s.cellX), mapper.toY(s.cellY), mapper.toZ(s.cellZ)]),
        size: Object.freeze([+(s.wCells * SCALE * VS).toFixed(4), +(s.hCells * SCALE * VS).toFixed(4)]),
        ...(s.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: s.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(b.x), mapper.toY(b.y) - b.h * 0.5, mapper.toZ(b.z + 0.5)]),
        size: Object.freeze([b.w, b.h]),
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
    culture: 'morningstar',
    wealthTier: 4,
    rooms: resolvedInteriorMeta.rooms,
  });

  const yShift = -(FINE_GRADE * VS);
  const h = finish(id, fg, ctx, {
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.9375},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":6.0375},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.9375},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.4376,"y":0.9,"z":-0.1219},"yaw":3.1416},"contactLocal":{"position":{"x":-1.4376,"y":0.9,"z":-0.8219},"yaw":3.1416},"exitLocal":{"position":{"x":-1.4376,"y":0.9,"z":-0.1219},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.6093,"y":0,"z":-0.4469},"yaw":3.1416},"contactLocal":{"position":{"x":1.6093,"y":0,"z":-1.1469},"yaw":3.1416},"exitLocal":{"position":{"x":1.6093,"y":0,"z":-0.4469},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":-0.0313,"y":1.4,"z":0.4781},"yaw":0},"contactLocal":{"position":{"x":-0.0313,"y":1.4,"z":-0.1719},"yaw":0},"exitLocal":{"position":{"x":-0.0313,"y":1.4,"z":0.4781},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,6.0375]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.4376,0.9,-0.8219]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.6093,0,-1.1469],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[-0.0313,1.4,-0.1719]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16.7376,16.05,13.175],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.3915,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.907,0,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.3915,0,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.907,"z":0,"hx":3.1493,"hz":4.7025,"floorY":0,"ceiling":2.6},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":3.1893,"z":0,"hx":2.867,"hz":4.7025,"floorY":0,"ceiling":2.6},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.907,"z":0,"hx":3.1493,"hz":4.7025,"floorY":2.75,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":3.1893,"z":0,"hx":2.867,"hz":4.7025,"floorY":2.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.3323,0,0],[1.7558,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.3323,2.75,0],[1.7558,2.75,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.907,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[3.1893,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.907,2.75,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[3.1893,2.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-3.3915,"z":0,"hx":2.6648,"hz":4.7025,"floorY":0,"ceiling":2.6},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.7048,"z":0,"hx":3.3516,"hz":4.7025,"floorY":0,"ceiling":2.6},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-3.3915,"z":0,"hx":2.6648,"hz":4.7025,"floorY":2.75,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.7048,"z":0,"hx":3.3516,"hz":4.7025,"floorY":2.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-2.0591,0,0],[1.029,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-2.0591,2.75,0],[1.029,2.75,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-3.3915,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.7048,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-3.3915,2.75,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.7048,2.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
function __w24cOrigKeepBuild(...args) {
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

function __w24cRemapKeep(res) {
  if (!res || typeof res !== 'object') return res;
  const key = 'stone_ashlar';
  const matSet = new Set();
  const bufs = res.object3D?.buffers || res.buffers || [];
  let minY = Infinity;
  for (const buf of bufs) {
    if (buf && (buf.materialKey === 'matte_voxel' || !buf.materialKey)) buf.materialKey = key;
    if (buf?.materialKey) matSet.add(buf.materialKey);
    const pos = buf?.positions;
    if (pos) { for (let i = 1; i < pos.length; i += 3) if (pos[i] < minY) minY = pos[i]; }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-4) {
    for (const buf of bufs) {
      const pos = buf?.positions;
      if (pos) { for (let i = 1; i < pos.length; i += 3) pos[i] -= minY; }
    }
    if (Array.isArray(res.clothParts)) {
      res.clothParts = res.clothParts.map((cp) => {
        if (!cp || !Array.isArray(cp.position)) return cp;
        return { ...cp, position: [cp.position[0], +(cp.position[1] - minY).toFixed(4), cp.position[2]] };
      });
    }
    if (Array.isArray(res.glassPanes)) {
      res.glassPanes = res.glassPanes.map((gp) => {
        if (!gp || !Array.isArray(gp.position)) return gp;
        return { ...gp, position: [gp.position[0], +(gp.position[1] - minY).toFixed(4), gp.position[2]] };
      });
    }
    const _seenB = new Set(); for (const _b of [res.bounds, res.object3D?.bounds]) { if (_b && !_seenB.has(_b)) { _seenB.add(_b); if (_b.min) _b.min.y = +(_b.min.y - minY).toFixed(4); if (_b.max) _b.max.y = +(_b.max.y - minY).toFixed(4); } }
  }
  // Explicit voxelSizeM and semantic materialKeys (slate, heraldic fabric, iron/brass, ashlar)
  res.voxelSizeM = 0.0625;
  res.voxelSizeMeters = 0.0625;
  const prevKeys = Array.isArray(res.materialKeys) ? res.materialKeys.map((k) => (k === 'matte_voxel' || !k ? key : k)) : [];
  for (const k of prevKeys) matSet.add(k);
  for (const semanticKey of ['stone_ashlar', 'slate', 'roof_slate', 'heraldic_fabric', 'iron', 'brass']) {
    if (semanticKey === 'roof_slate' && matSet.has('slate')) continue;
    if (semanticKey === 'slate' && matSet.has('roof_slate')) continue;
    if (!matSet.has(semanticKey) && (semanticKey === 'slate' || semanticKey === 'heraldic_fabric' || semanticKey === 'iron' || semanticKey === 'brass')) {
      matSet.add(semanticKey);
    }
  }
  res.materialKeys = Array.from(matSet);
  return res;
}
export function build(...args) { return __w24cRemapKeep(__w24cOrigKeepBuild(...args)); }
