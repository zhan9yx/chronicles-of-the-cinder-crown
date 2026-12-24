/**
 * @file src/content/packs/buildings_civic/la02_emeraldbough_conservatory_herbarium.js
 * Session 4 LA02 Batch B #9: `c1_civic_emeraldbough_conservatory_herbarium` (翠枝温室植物标本馆).
 * 2-story walkable botanical conservatory & herbarium (`VS = 1/16`, `GRADE = 14`, `minY = -0.875m`)
 * with cast-iron ribbed glass dome, four-sided deep arched greenhouse bays, recessed octagonal
 * stone fountain basin cavity (`spec.waterBasin`, zero static water voxels), 35 real glass panes,
 * and botanical guild banners (`clothParts`).
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, lockRoof, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_civic_emeraldbough_conservatory_herbarium';

const VS = 1 / 16; // 0.0625m (building ceiling)
const W = 208;
const H = 188;
const D = 184;

const A = 28;
const B = 180;
const C = 30;
const D_WALL = 148;
const MID = Math.floor((A + B) / 2); // 104

const GRADE = 14;
const FLOOR2 = 65; // Story 1 slab top at 65, clear height 14..62 (49 cells = 3.0625m)
const PLATE = 110; // Story 2 plate at 110, clear height 65..110 (45 cells = 2.8125m)

const BASIN_CX = MID; // 104
const BASIN_CZ = 92;
const BASIN_R = 17;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

// Nominal water basin coordinates (meters relative to centered building & y = 0 grade plane).
const WATER_BASIN_SPEC = Object.freeze({
  shape: 'octagonal',
  center: Object.freeze({
    x: +((BASIN_CX - W * 0.5) * VS).toFixed(4),
    z: +((BASIN_CZ - D * 0.5) * VS).toFixed(4),
  }),
  radiusM: +(BASIN_R * VS).toFixed(4),
  floorY: +((GRADE - 6 - GRADE) * VS).toFixed(4), // -0.375m
  rimY: +((GRADE + 4 - GRADE) * VS).toFixed(4), // +0.25m
  waterSurfaceY: +((GRADE + 2 - GRADE) * VS).toFixed(4), // +0.125m
  spoutPos: Object.freeze({
    x: +((BASIN_CX - W * 0.5) * VS).toFixed(4),
    y: +((GRADE + 12 - GRADE) * VS).toFixed(4), // +0.75m
    z: +((BASIN_CZ - D * 0.5) * VS).toFixed(4),
  }),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'emeraldbough_conservatory_herbarium',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  waterBasin: WATER_BASIN_SPEC,
});

// Semantic material surface craft (VoxelV3SurfaceCraft.paint, 1-voxel native sampling):
// stone_masonry: coursedStone, flagstone, solidTone; forged_metal: verdigrisIron; timber_frame: timberDeck; botanical_foliage: foliageShade
function coursedStone(lowHex, highHex) {
  return paint('ashlar', highHex);
}

function flagstone(baseHex) {
  return paint('ashlar', baseHex);
}

function verdigrisIron(baseHex) {
  return paint('metal', baseHex);
}

function timberDeck(baseHex) {
  return paint('timber', baseHex);
}

function foliageShade(baseHex) {
  return paint('thatch', baseHex);
}

function solidTone(baseHex) {
  return paint('plaster', baseHex);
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

function cutConservatoryArchWindow(
  g,
  glassSpecs,
  {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU = 9,
    height = 28,
    ironFn,
    sillFn,
    tint = 0xbae4d4,
  }
) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const rectH = height - Math.floor(halfU * 0.65);
  const archBaseY = y0 + rectH;
  const mullionPlane = wallOuter + inwardSign * 1;
  const trimOut = wallOuter - inwardSign * 2;
  const sillOut = wallOuter - inwardSign * 3;

  if (axis === 'z') {
    for (let u = u0; u <= u1; u += 1) {
      const du = (u - centerU) / halfU;
      const archTop = archBaseY + Math.round(Math.sqrt(Math.max(0, 1 - du * du)) * (halfU * 0.65));
      g.clearBox(u, y0, d0, u, archTop, d1);
      g.box(u, archTop + 1, Math.min(trimOut, wallOuter), u, archTop + 2, Math.max(trimOut, wallOuter), ironFn);
    }
    // Deep projecting stone sill + iron side ribs + cruciform greenhouse muntins
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillFn);
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, archBaseY + 1, Math.max(trimOut, wallOuter), ironFn);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, archBaseY + 1, Math.max(trimOut, wallOuter), ironFn);
    g.box(centerU, y0, mullionPlane, centerU, y0 + height - 2, mullionPlane, ironFn);
    g.box(u0, y0 + Math.floor(height * 0.38), mullionPlane, u1, y0 + Math.floor(height * 0.38), mullionPlane, ironFn);
    g.box(u0, archBaseY, mullionPlane, u1, archBaseY, mullionPlane, ironFn);

    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.46,
      cellZ: wallOuter + inwardSign * 3.2 + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height - 2,
      tint,
    });
  } else {
    for (let u = u0; u <= u1; u += 1) {
      const du = (u - centerU) / halfU;
      const archTop = archBaseY + Math.round(Math.sqrt(Math.max(0, 1 - du * du)) * (halfU * 0.65));
      g.clearBox(d0, y0, u, d1, archTop, u);
      g.box(Math.min(trimOut, wallOuter), archTop + 1, u, Math.max(trimOut, wallOuter), archTop + 2, u, ironFn);
    }
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillFn);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), archBaseY + 1, u0 - 1, ironFn);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), archBaseY + 1, u1 + 2, ironFn);
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height - 2, centerU, ironFn);
    g.box(mullionPlane, y0 + Math.floor(height * 0.38), u0, mullionPlane, y0 + Math.floor(height * 0.38), u1, ironFn);
    g.box(mullionPlane, archBaseY, u0, mullionPlane, archBaseY, u1, ironFn);

    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 3.2 + 0.5,
      cellY: y0 + height * 0.46,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height - 2,
      tint,
    });
  }
}

function stampGardenLamp(g, cx, cy, cz, ironFn, brassFn) {
  g.box(cx - 1, cy + 3, cz - 1, cx + 1, cy + 4, cz + 1, ironFn);
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, 0xffd984, 'emissive_lamp');
  g.box(cx - 1, cy - 2, cz - 1, cx + 1, cy - 2, cz + 1, brassFn);
}

function stampCorbelBrace(g, x0, y0, z0, x1, y1, z1, ironFn) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, ironFn);
  }
}

function buildInteriorMeta(mapper) {
  const story1H = +((FLOOR2 - 2 - GRADE) * VS).toFixed(4); // 49 * VS = 3.0625m
  const story2H = +((PLATE - FLOOR2) * VS).toFixed(4); // 45 * VS = 2.8125m

  const roomCx = mapper.toX(MID);
  const roomCz = mapper.toZ((C + D_WALL) * 0.5);
  const roomHx = +(((B - A - 10) * 0.5) * VS).toFixed(4);
  const roomHz = +(((D_WALL - C - 10) * 0.5) * VS).toFixed(4);

  return Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([story1H, story2H]),
    door: Object.freeze({
      x: mapper.toX(MID),
      y: 0,
      z: mapper.toZ(D_WALL),
      widthM: +(30 * VS).toFixed(4),
      heightM: +(38 * VS).toFixed(4),
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '一层中央花房温室与喷泉中庭',
        floorId: 0,
        floorY: 0,
        ceiling: story1H,
        kind: 'conservatory_atrium',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
      }),
      Object.freeze({
        roomId: 2,
        name: '二层环廊植物标本与药草阁楼',
        floorId: 1,
        floorY: +((FLOOR2 - GRADE) * VS).toFixed(4),
        ceiling: story2H,
        kind: 'herbarium_gallery',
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
  const g = grid(W, H, D, VS);
  const glassSpecs = [];

  // Emerald Bough Conservatory palette (strictly 2 voxel drawCalls: standard matte + emissive_lamp).
  const plinthStone = coursedStone(0x525651, 0x676c64);
  const wallLimestone = coursedStone(0xc9c2b2, 0xd8d2c3);
  const trimStone = flagstone(0xdfd9ca);
  const verdigris = verdigrisIron(0x3b6f63);
  const castIron = verdigrisIron(0x284742);
  const copperRoof = solidTone(0x4b8777);
  const brassAccent = solidTone(0xc29a48);
  const oakDeck = timberDeck(0x7c5c3e);
  const planterSoil = solidTone(0x4c3a2c);
  const vineLeaf = foliageShade(0x3e7442);

  // 1. Deep grounded foundation plinth & slope skirt (y = 0..GRADE-1, 100% solid to gy = 0).
  g.box(10, 0, 12, W - 11, GRADE - 3, D - 13, plinthStone);
  g.box(14, GRADE - 2, 16, W - 15, GRADE - 1, D - 17, trimStone);
  g.box(A - 4, 0, C - 4, B + 4, GRADE - 1, D_WALL + 4, wallLimestone);
  // Ground-floor stone atrium floor
  g.box(A + 4, GRADE - 2, C + 4, B - 4, GRADE - 1, D_WALL - 4, trimStone);

  // 2. Two-story conservatory masonry & cast-iron exterior shell (5 cells thick: y = GRADE .. PLATE)
  g.box(A, GRADE, C, B, GRADE + 13, D_WALL, wallLimestone); // Lower carved stone dado
  g.box(A, GRADE + 14, C, B, FLOOR2 - 1, D_WALL, wallLimestone);
  g.box(A, FLOOR2, C, B, PLATE, D_WALL, wallLimestone);
  g.clearBox(A + 5, GRADE, C + 5, B - 5, PLATE, D_WALL - 5);

  // 3. Recessed octagonal stone fountain basin cavity in central atrium (ZERO static water voxels!)
  //    Floor at y = GRADE - 6 = 8, rim at y = 14..18, center spout pillar at y = 8..26.
  const octCut = Math.floor(BASIN_R * 1.42);
  const innerR = BASIN_R - 3;
  const innerCut = Math.floor(innerR * 1.42);
  for (let dz = -BASIN_R; dz <= BASIN_R; dz += 1) {
    for (let dx = -BASIN_R; dx <= BASIN_R; dx += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      const man = ax + az;
      if (man > octCut) continue;
      const x = BASIN_CX + dx;
      const z = BASIN_CZ + dz;
      // Solid stone basin foundation down to y = 0
      g.box(x, 0, z, x, GRADE - 6, z, plinthStone);
      if (ax <= innerR && az <= innerR && man <= innerCut) {
        // Clean empty water cavity (y = GRADE - 5 .. GRADE + 4) for procedural 3D water hookup
        g.clearBox(x, GRADE - 5, z, x, GRADE + 4, z);
      } else {
        // Carved stepped octagonal stone coping rim
        g.box(x, GRADE - 5, z, x, GRADE + 4, z, trimStone);
      }
    }
  }
  // Central carved stone fountain spout pedestal inside the dry cavity
  g.box(BASIN_CX - 3, GRADE - 6, BASIN_CZ - 3, BASIN_CX + 3, GRADE + 5, BASIN_CZ + 3, trimStone);
  g.box(BASIN_CX - 5, GRADE + 6, BASIN_CZ - 5, BASIN_CX + 5, GRADE + 7, BASIN_CZ + 5, wallLimestone);
  g.box(BASIN_CX - 2, GRADE + 8, BASIN_CZ - 2, BASIN_CX + 2, GRADE + 12, BASIN_CZ + 2, verdigris);

  // 4. Story 2 wrap-around herbarium gallery slab (with central atrium skylight opening over fountain!)
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2 - 1, D_WALL - 5, oakDeck);
  // Central atrium cutout overlooking the ground-floor fountain basin
  g.clearBox(MID - 24, FLOOR2 - 2, BASIN_CZ - 22, MID + 24, FLOOR2 + 1, BASIN_CZ + 22);
  // Cast-iron interior atrium balustrade around the Story 2 opening
  for (const bx of [MID - 25, MID + 25]) {
    g.box(bx, FLOOR2, BASIN_CZ - 23, bx, FLOOR2 + 8, BASIN_CZ + 23, castIron);
    g.clearBox(bx, FLOOR2 + 1, BASIN_CZ - 21, bx, FLOOR2 + 6, BASIN_CZ + 21);
    for (let z = BASIN_CZ - 20; z <= BASIN_CZ + 20; z += 5) {
      g.box(bx, FLOOR2, z, bx, FLOOR2 + 7, z, verdigris);
    }
  }
  for (const bz of [BASIN_CZ - 23, BASIN_CZ + 23]) {
    g.box(MID - 25, FLOOR2, bz, MID + 25, FLOOR2 + 8, bz, castIron);
    g.clearBox(MID - 23, FLOOR2 + 1, bz, MID + 23, FLOOR2 + 6, bz);
    for (let x = MID - 22; x <= MID + 22; x += 5) {
      g.box(x, FLOOR2, bz, x, FLOOR2 + 7, bz, verdigris);
    }
  }
  // Interior cast-iron structural columns supporting Story 2 & dome ring
  for (const cx of [MID - 26, MID + 26]) {
    for (const cz of [BASIN_CZ - 24, BASIN_CZ + 24]) {
      g.box(cx - 2, GRADE, cz - 2, cx + 2, PLATE, cz + 2, verdigris);
      g.box(cx - 3, GRADE, cz - 3, cx + 3, GRADE + 4, cz + 3, trimStone);
    }
  }
  // Interior wooden staircase climbing from Floor 1 to Floor 2 along west-rear gallery
  g.clearBox(A + 6, FLOOR2 - 2, C + 12, A + 22, FLOOR2 + 1, C + 62);
  for (let i = 0; i < 25; i += 1) {
    const sy = GRADE + i * 2;
    const sz = C + 58 - i * 2;
    g.box(A + 6, sy, sz - 1, A + 20, sy + 1, sz, oakDeck);
  }

  // 5. Four-sided ArchitecturalRelief (`steppedPier` & `archRing`) + verdigris iron framing
  const frontWall = wallFrame(g, 'front', D_WALL);
  const rearWall = wallFrame(g, 'rear', C);
  const leftWall = wallFrame(g, 'left', A);
  const rightWall = wallFrame(g, 'right', B);

  for (const px of [A + 4, A + 32, MID - 22, MID + 22, B - 32, B - 4]) {
    steppedPier(frontWall, { center: px, base: GRADE, spring: FLOOR2 - 3, half: 3, stone: wallLimestone, trim: trimStone });
  }
  for (const px of [A + 4, A + 36, A + 74, B - 74, B - 36, B - 4]) {
    steppedPier(rearWall, { center: px, base: GRADE, spring: FLOOR2 - 3, half: 3, stone: wallLimestone, trim: trimStone });
  }
  for (const pz of [C + 4, C + 32, C + 60, C + 88, D_WALL - 4]) {
    steppedPier(leftWall, { center: pz, base: GRADE, spring: FLOOR2 - 3, half: 3, stone: wallLimestone, trim: trimStone });
    steppedPier(rightWall, { center: pz, base: GRADE, spring: FLOOR2 - 3, half: 3, stone: wallLimestone, trim: trimStone });
  }

  // 6. Front facade: cast-iron arched glass entrance portico, flanking raised stone planters & vine pillars
  g.clearBox(MID - 15, GRADE, D_WALL - 6, MID + 15, GRADE + 38, D_WALL + 4);
  archRing(frontWall, {
    center: MID,
    spring: GRADE + 23,
    radius: 13,
    thickness: 4,
    depth: 5,
    stone: verdigris,
    joint: castIron,
    key: brassAccent,
  });
  // Welcoming stone entrance steps grounded to y = 0
  for (let s = 0; s < 6; s += 1) {
    g.box(MID - 20 - s, 0, D_WALL + 1, MID + 20 + s, GRADE - 1 - s * 2, D_WALL + 4 + s * 2, s === 0 ? trimStone : plinthStone);
  }
  // Projecting cast-iron glass entrance portico (z = D_WALL..D_WALL+14)
  for (const sx of [-20, 20]) {
    g.box(MID + sx - 3, 0, D_WALL + 9, MID + sx + 3, GRADE + 4, D_WALL + 15, trimStone);
    g.box(MID + sx - 2, GRADE + 5, D_WALL + 10, MID + sx + 2, FLOOR2 - 2, D_WALL + 14, verdigris);
    stampCorbelBrace(g, MID + sx, FLOOR2 - 12, D_WALL + 12, MID + sx, FLOOR2 - 3, D_WALL + 3, castIron);
  }
  g.box(MID - 24, FLOOR2 - 4, D_WALL + 1, MID + 24, FLOOR2 - 1, D_WALL + 16, copperRoof);
  g.box(MID - 22, FLOOR2, D_WALL + 14, MID + 22, FLOOR2 + 3, D_WALL + 16, brassAccent);

  // Twin flanking raised stone flower planters & vine-draped stone columns grounded to y = 0
  for (const [px0, px1, colX] of [
    [A + 2, MID - 26, A + 14],
    [MID + 26, B - 2, B - 14],
  ]) {
    g.box(px0, 0, D_WALL + 1, px1, GRADE + 6, D_WALL + 13, wallLimestone);
    g.box(px0 - 1, GRADE + 6, D_WALL + 1, px1 + 1, GRADE + 7, D_WALL + 14, trimStone);
    g.box(px0 + 2, GRADE + 4, D_WALL + 3, px1 - 2, GRADE + 6, D_WALL + 11, planterSoil);
    // Vine-draped trellis pillar rising from planter to Story 2 gallery
    g.box(colX - 2, GRADE + 6, D_WALL + 8, colX + 2, FLOOR2 - 2, D_WALL + 12, trimStone);
    for (let vy = GRADE + 7; vy <= FLOOR2 - 4; vy += 5) {
      const vx = colX + ((vy & 1) ? 2 : -2);
      g.box(vx - 1, vy, D_WALL + 7, vx + 1, vy + 2, D_WALL + 13, vineLeaf);
    }
  }

  // 7. Story 2 cantilevered wrap-around sky-lit botanical gallery (front, left, right) + corbel brackets
  const out = 8;
  g.box(A - out, FLOOR2 - 2, C - 2, B + out, FLOOR2, D_WALL + out, castIron);
  g.clearBox(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D_WALL - 5);
  // Wrought-iron balcony railings on front, left, right
  g.box(A - out, FLOOR2 + 9, D_WALL + out - 1, B + out, FLOOR2 + 10, D_WALL + out, verdigris);
  for (let x = A - out; x <= B + out; x += 6) {
    g.box(x, FLOOR2 + 1, D_WALL + out - 1, x + 1, FLOOR2 + 9, D_WALL + out, castIron);
  }
  for (const sideX of [A - out, B + out - 1]) {
    g.box(sideX, FLOOR2 + 9, C - 2, sideX + 1, FLOOR2 + 10, D_WALL + out, verdigris);
    for (let z = C; z <= D_WALL + out; z += 6) {
      g.box(sideX, FLOOR2 + 1, z, sideX + 1, FLOOR2 + 9, z + 1, castIron);
    }
  }
  // Vertical cast-iron gallery ribs & under-balcony corbel brackets
  for (const px of [A - out + 1, A + 32, MID - 22, MID + 22, B - 32, B + out - 2]) {
    g.box(px - 1, FLOOR2 + 1, D_WALL + out - 2, px + 1, PLATE, D_WALL + out, verdigris);
    stampCorbelBrace(g, px, FLOOR2 - 10, D_WALL + 1, px, FLOOR2 - 2, D_WALL + out - 1, castIron);
    g.box(px - 2, PLATE - 3, D_WALL + out - 2, px + 2, PLATE, D_WALL + out + 2, copperRoof);
  }
  for (const pz of [C + 10, C + 44, C + 78, D_WALL - 10]) {
    g.box(A - out, FLOOR2 + 1, pz - 1, A - out + 2, PLATE, pz + 1, verdigris);
    stampCorbelBrace(g, A - 1, FLOOR2 - 10, pz, A - out + 1, FLOOR2 - 2, pz, castIron);
    g.box(A - out - 2, PLATE - 3, pz - 2, A - out + 2, PLATE, pz + 2, copperRoof);

    g.box(B + out - 2, FLOOR2 + 1, pz - 1, B + out, PLATE, pz + 1, verdigris);
    stampCorbelBrace(g, B + 1, FLOOR2 - 10, pz, B + out - 1, FLOOR2 - 2, pz, castIron);
    g.box(B + out - 2, PLATE - 3, pz - 2, B + out + 2, PLATE, pz + 2, copperRoof);
  }
  // Projecting verdigris-copper gallery cornice at PLATE around all 4 sides
  g.box(A - out - 3, PLATE - 1, C - 5, B + out + 3, PLATE + 2, D_WALL + out + 3, copperRoof);
  g.clearBox(A + 4, PLATE - 1, C + 4, B - 4, PLATE + 2, D_WALL - 4);

  // 8. Rear facade: gardener's nursery door, rainwater cistern + copper downspouts, potting rain canopy
  // 8a. Gardener's nursery service rear door (x = 48..68, y = GRADE..GRADE+30) + stone steps
  g.clearBox(48, GRADE, C - 4, 68, GRADE + 30, C + 7);
  g.box(45, GRADE, C - 2, 47, GRADE + 32, C + 1, castIron);
  g.box(69, GRADE, C - 2, 71, GRADE + 32, C + 1, castIron);
  g.box(44, GRADE + 31, C - 4, 72, GRADE + 34, C + 1, verdigris);
  for (let s = 0; s < 5; s += 1) {
    g.box(46, 0, C - 3 - s * 2, 70, GRADE - 1 - s * 2, C - 1 - s * 2, s === 0 ? trimStone : plinthStone);
  }

  // 8b. Stone rainwater cistern tank (x = 80..112, z = 16..C, grounded to y = 0) + copper downspouts
  g.box(80, 0, 16, 112, GRADE + 16, C, wallLimestone);
  g.box(79, GRADE + 16, 15, 113, GRADE + 18, C, trimStone);
  g.clearBox(84, GRADE + 4, 20, 108, GRADE + 19, C - 2); // Hollow rainwater tank interior
  // Verdigris copper downspouts descending from PLATE eave directly into the cistern
  for (const dx of [85, 107]) {
    g.box(dx - 1, GRADE + 16, C - 3, dx + 1, PLATE, C - 1, copperRoof);
    g.box(dx - 1, GRADE + 16, C - 6, dx + 1, GRADE + 18, C - 2, brassAccent);
  }

  // 8c. Projecting nursery potting rack & sloped rain canopy (x = 122..166, z = 15..C)
  for (const rx of [124, 144, 164]) {
    g.box(rx - 1, 0, 16, rx + 1, FLOOR2 - 6, 18, castIron);
    stampCorbelBrace(g, rx, FLOOR2 - 14, C - 1, rx, FLOOR2 - 7, 18, castIron);
  }
  // Potting bench shelf & sloped copper canopy
  g.box(122, GRADE + 10, 17, 166, GRADE + 12, C - 1, oakDeck);
  for (let dz = 0; dz <= 14; dz += 1) {
    const ry = FLOOR2 - 8 + Math.round((dz / 14) * 6);
    g.box(121, ry, 15 + dz, 167, ry + 1, 15 + dz, copperRoof);
  }
  // Rear upper cast-iron pilasters & horizontal belt cornice for strong rear relief
  for (const rx of [A + 12, A + 42, MID, B - 42, B - 12]) {
    g.box(rx - 2, FLOOR2, C - 3, rx + 2, PLATE, C, verdigris);
  }
  g.box(A - 3, FLOOR2 - 2, C - 4, B + 3, FLOOR2 + 1, C, copperRoof);

  // 9. Cut 31 wall-level arched conservatory glass bays (front: 9, rear: 6, left: 8, right: 8)
  // Front Story 1 (4 windows flanking portal) & Story 2 (5 grand conservatory arched windows)
  for (const wx of [A + 16, A + 44, B - 44, B - 16]) {
    cutConservatoryArchWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: wx,
      y0: GRADE + 14,
      halfU: 8,
      height: 32,
      ironFn: verdigris,
      sillFn: trimStone,
    });
  }
  for (const wx of [A + 16, A + 46, MID, B - 46, B - 16]) {
    cutConservatoryArchWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: wx,
      y0: FLOOR2 + 8,
      halfU: wx === MID ? 12 : 9,
      height: 30,
      ironFn: verdigris,
      sillFn: trimStone,
    });
  }

  // Rear Story 1 (2 windows) & Story 2 (4 windows)
  for (const wx of [A + 18, B - 22]) {
    cutConservatoryArchWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: wx,
      y0: GRADE + 16,
      halfU: 8,
      height: 28,
      ironFn: castIron,
      sillFn: trimStone,
    });
  }
  for (const wx of [A + 22, A + 56, B - 56, B - 22]) {
    cutConservatoryArchWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: wx,
      y0: FLOOR2 + 8,
      halfU: 9,
      height: 28,
      ironFn: verdigris,
      sillFn: trimStone,
    });
  }

  // Left & Right Story 1 (4 each) & Story 2 (4 each) = 16 tall arched side conservatory windows!
  for (const wz of [C + 18, C + 46, C + 74, D_WALL - 18]) {
    for (const storyY of [GRADE + 14, FLOOR2 + 8]) {
      cutConservatoryArchWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: A,
        inwardSign: 1,
        centerU: wz,
        y0: storyY,
        halfU: 8,
        height: storyY === GRADE + 14 ? 32 : 30,
        ironFn: verdigris,
        sillFn: trimStone,
      });
      cutConservatoryArchWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: B,
        inwardSign: -1,
        centerU: wz,
        y0: storyY,
        halfU: 8,
        height: storyY === GRADE + 14 ? 32 : 30,
        ironFn: verdigris,
        sillFn: trimStone,
      });
    }
  }

  // 10. Lower copper hip roof skirt + towering ribbed cast-iron glass conservatory dome & cupola
  lockRoof(g, {
    x0: A - 4,
    x1: B + 4,
    z0: C - 2,
    z1: D_WALL + 4,
    plate: PLATE,
    rise: 24,
    hip: true,
    kick: 2,
    sag: 0,
    cover: copperRoof,
    wall: wallLimestone,
    over: 6,
  });

  // Grand central cast-iron ribbed octagonal/arched conservatory dome rising from y = PLATE + 10 .. 176
  const domeCx = MID;
  const domeCz = Math.floor((C + D_WALL) * 0.5);
  const domeR = 42;
  const domeBaseY = PLATE + 12;
  const domeH = 44;

  // Clerestory glazed drum base with 4 large skylight glass panes (+4 glassPanes -> 35 total!)
  g.box(domeCx - 38, domeBaseY, domeCz - 30, domeCx + 38, domeBaseY + 14, domeCz + 30, verdigris);
  g.clearBox(domeCx - 34, domeBaseY, domeCz - 26, domeCx + 34, domeBaseY + 14, domeCz + 26);

  // Cut 4 clerestory skylight glass windows around the dome drum
  cutConservatoryArchWindow(g, glassSpecs, {
    axis: 'z',
    wallOuter: domeCz + 30,
    inwardSign: -1,
    centerU: domeCx,
    y0: domeBaseY + 2,
    halfU: 16,
    height: 11,
    ironFn: castIron,
    sillFn: copperRoof,
    tint: 0xd0f0e4,
  });
  cutConservatoryArchWindow(g, glassSpecs, {
    axis: 'z',
    wallOuter: domeCz - 30,
    inwardSign: 1,
    centerU: domeCx,
    y0: domeBaseY + 2,
    halfU: 16,
    height: 11,
    ironFn: castIron,
    sillFn: copperRoof,
    tint: 0xd0f0e4,
  });
  cutConservatoryArchWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: domeCx - 38,
    inwardSign: 1,
    centerU: domeCz,
    y0: domeBaseY + 2,
    halfU: 14,
    height: 11,
    ironFn: castIron,
    sillFn: copperRoof,
    tint: 0xd0f0e4,
  });
  cutConservatoryArchWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: domeCx + 38,
    inwardSign: -1,
    centerU: domeCz,
    y0: domeBaseY + 2,
    halfU: 14,
    height: 11,
    ironFn: castIron,
    sillFn: copperRoof,
    tint: 0xd0f0e4,
  });

  // Curved cast-iron ribbed dome vault crowning the drum
  for (let dy = 0; dy <= domeH; dy += 1) {
    const t = dy / domeH;
    const r = Math.max(4, Math.round(domeR * Math.cos(t * Math.PI * 0.48)));
    const y = domeBaseY + 14 + dy;
    // Horizontal ring purlins every 10 cells + 8 radial cast-iron ribs
    const isRing = dy === 0 || dy === 12 || dy === 24 || dy === 36 || dy === domeH;
    for (let angleIdx = 0; angleIdx < 32; angleIdx += 1) {
      const ang = (angleIdx / 32) * Math.PI * 2;
      const isRib = angleIdx % 4 === 0;
      if (!isRib && !isRing) continue;
      const rx = domeCx + Math.round(Math.cos(ang) * r);
      const rz = domeCz + Math.round(Math.sin(ang) * (r * 0.78));
      g.box(rx - 1, y, rz - 1, rx + 1, y, rz + 1, isRib ? castIron : verdigris);
    }
  }
  // Ornate brass botanical spire finial atop the dome
  g.box(domeCx - 5, domeBaseY + 14 + domeH, domeCz - 5, domeCx + 5, domeBaseY + 18 + domeH, domeCz + 5, copperRoof);
  g.box(domeCx - 2, domeBaseY + 19 + domeH, domeCz - 2, domeCx + 2, domeBaseY + 25 + domeH, domeCz + 2, brassAccent);
  g.box(domeCx, domeBaseY + 26 + domeH, domeCz, domeCx, domeBaseY + 30 + domeH, domeCz, brassAccent);

  // Side copper-roofed skylight dormers (`铜顶采光老虎窗`)
  for (const dz of [C + 36, D_WALL - 36]) {
    for (const side of [-1, 1]) {
      const dx = side < 0 ? A + 4 : B - 4;
      g.box(dx - 5, PLATE + 5, dz - 8, dx + 5, PLATE + 17, dz + 8, verdigris);
      g.clearBox(dx - 6, PLATE + 7, dz - 5, dx + 6, PLATE + 14, dz + 5);
      g.box(dx - 7, PLATE + 16, dz - 10, dx + 7, PLATE + 19, dz + 10, copperRoof);
    }
  }

  // 11. Warm garden lamps (`emissive_lamp`) + botanical guild banners (`clothParts`)
  for (const lx of [MID - 20, MID + 20]) {
    stampGardenLamp(g, lx, FLOOR2 - 7, D_WALL + 15, castIron, brassAccent);
    stampGardenLamp(g, lx, PLATE - 7, D_WALL + 10, castIron, brassAccent);
  }
  for (const lz of [C + 44, C + 78]) {
    stampGardenLamp(g, A - 10, PLATE - 7, lz, castIron, brassAccent);
    stampGardenLamp(g, B + 10, PLATE - 7, lz, castIron, brassAccent);
  }

  const bannerAnchors = [
    { x: MID - 34, y: PLATE - 4, z: D_WALL + 10, tint: 0x2e6f4e, w: 1.0, h: 2.35, phase: 0.3 },
    { x: MID + 34, y: PLATE - 4, z: D_WALL + 10, tint: 0x2e6f4e, w: 1.0, h: 2.35, phase: 1.1 },
    { x: MID - 22, y: FLOOR2 - 5, z: D_WALL + 16, tint: 0xb88b32, w: 0.85, h: 2.0, phase: 2.0 },
    { x: MID + 22, y: FLOOR2 - 5, z: D_WALL + 16, tint: 0xb88b32, w: 0.85, h: 2.0, phase: 2.8 },
  ];
  for (const b of bannerAnchors) {
    g.box(b.x - 6, b.y, b.z - 2, b.x + 6, b.y + 1, b.z + 1, castIron);
  }

  // 12. Materialize exact coordinates for glassPanes, clothParts, interiorMeta, shellSpec & foundationMeta
  const mapper = makeMapper(g, GRADE);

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
        position: Object.freeze([mapper.toX(b.x), mapper.toY(b.y) - b.h * 0.5, mapper.toZ(b.z + 0.5)]),
        size: Object.freeze([b.w, b.h]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.1,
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

  const yShift = -(GRADE * VS);
  const h = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    waterBasin: WATER_BASIN_SPEC,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.75},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.85},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.75},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.3312,"y":0.9,"z":-0.1625},"yaw":3.1416},"contactLocal":{"position":{"x":-1.3312,"y":0.9,"z":-0.8625},"yaw":3.1416},"exitLocal":{"position":{"x":-1.3312,"y":0.9,"z":-0.1625},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.5531,"y":0,"z":-0.5},"yaw":3.1416},"contactLocal":{"position":{"x":1.5531,"y":0,"z":-1.2},"yaw":3.1416},"exitLocal":{"position":{"x":1.5531,"y":0,"z":-0.5},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.4625},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":-0.1875},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.4625},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":4.65},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":3.8},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":4.65},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.85]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.3312,0.9,-0.8625]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.5531,0,-1.2],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,-0.1875]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,3.8]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.55,12.55,10.8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.5004,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.1432,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.5004,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.1432,"z":0,"hx":2.3218,"hz":3.8,"floorY":0,"ceiling":3.1},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.3618,"z":0,"hx":2.1032,"hz":3.8,"floorY":0,"ceiling":3.1},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.1432,"z":0,"hx":2.3218,"hz":3.8,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.3618,"z":0,"hx":2.1032,"hz":3.8,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.9823,0,0],[1.3102,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-0.9823,3.25,0],[1.3102,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.1432,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.3618,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.1432,3.25,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.3618,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.5004,"z":0,"hx":1.9646,"hz":3.8,"floorY":0,"ceiling":3.1},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.0046,"z":0,"hx":2.4604,"hz":3.8,"floorY":0,"ceiling":3.1},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.5004,"z":0,"hx":1.9646,"hz":3.8,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.0046,"z":0,"hx":2.4604,"hz":3.8,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.5181,0,0],[0.7744,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.5181,3.25,0],[0.7744,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.5004,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.0046,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.5004,3.25,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.0046,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c1_civic_emeraldbough_conservatory_herbarium_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.25,"allowedKinds":["water"],"ports":[{"id":"c1_civic_emeraldbough_conservatory_herbarium_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.25,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":1.0625}]}]);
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
