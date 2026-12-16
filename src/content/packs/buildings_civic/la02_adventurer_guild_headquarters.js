import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_adventurer_guild_grand_headquarters';

const VS = 5 / 64; // 0.078125m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const FLOOR_2 = 60; // +3.59375m
const FLOOR_3 = 104; // +7.03125m
const PLATE = 148; // +10.46875m

const PLAN_A = 38;
const PLAN_B = 202;
const PLAN_C = 34;
const PLAN_D = 136;
const PLAN_MID = 120;

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    (FLOOR_2 - FLOOR_1) * VS,
    (FLOOR_3 - FLOOR_2) * VS,
    (PLATE - FLOOR_3) * VS,
  ]),
  door: Object.freeze({
    face: 'front',
    x: PLAN_MID,
    y: GRADE,
    z: PLAN_D,
    widthMeters: 22 * VS,
    heightMeters: 34 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'guild_bounty_hall',
      name: '一层悬赏大厅与柜台挑空区',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR_2 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'guild_archive_strategy_floor',
      name: '二层公会档案与战术议事层',
      story: 2,
      floorY: (FLOOR_2 - FLOOR_1) * VS,
      ceilingY: (FLOOR_3 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'guildmaster_attic_gallery',
      name: '三层阁楼会督室与观景回廊',
      story: 3,
      floorY: (FLOOR_3 - FLOOR_1) * VS,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'adventurer_guild_headquarters',
  category: 'complex',
  stories: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: -(GRADE * VS),
});

function measureOccupiedCenter(g) {
  const { dimX, dimY, dimZ, cells } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    minX,
    maxX,
    minZ,
    maxZ,
  };
}

function shiftHandleByGrade(handle, gradeMeters) {
  if (!handle) return;
  if (handle.bounds) {
    handle.bounds.min.y -= gradeMeters;
    handle.bounds.max.y -= gradeMeters;
  }
  if (Array.isArray(handle.buffers)) {
    for (const buf of handle.buffers) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] -= gradeMeters;
      }
    }
  }
  if (handle.object3D) {
    handle.object3D.traverse?.((obj) => {
      const posAttr = obj?.geometry?.attributes?.position;
      if (!posAttr) return;
      const arr = posAttr.array;
      for (let i = 1; i < arr.length; i += 3) {
        arr[i] -= gradeMeters;
      }
      posAttr.needsUpdate = true;
      obj.geometry.computeBoundingBox?.();
      obj.geometry.computeBoundingSphere?.();
    });
  }
}

function carveTrueWindow(g, face, plane, uCenter, yBase, halfW, height, mat, glassList, localFn) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = wallFrame(g, face, plane);

  // Clear deep through-wall opening (true cut-through opening).
  const pt = (u, v, d) => (side ? [plane + sign * d, v, u] : [u, v, plane + sign * d]);
  const p0 = pt(uCenter - halfW, yBase, -6);
  const p1 = pt(uCenter + halfW, yBase + height, 3);
  g.clearBox(
    Math.min(p0[0], p1[0]),
    Math.min(p0[1], p1[1]),
    Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]),
    Math.max(p0[1], p1[1]),
    Math.max(p0[2], p1[2]),
  );

  // Stone sill with drip overhang + lintel hood molding.
  stamp(uCenter - halfW - 2, yBase - 2, -2, uCenter + halfW + 2, yBase - 1, 3, mat.trim);
  stamp(uCenter - halfW - 1, yBase - 3, 0, uCenter + halfW + 1, yBase - 3, 2, mat.stoneDark);
  stamp(uCenter - halfW - 2, yBase + height + 1, -2, uCenter + halfW + 2, yBase + height + 2, 3, mat.trim);

  // Deep recessed jambs & timber mullions/transoms.
  stamp(uCenter - halfW - 1, yBase, -3, uCenter - halfW - 1, yBase + height, 2, mat.timberDark);
  stamp(uCenter + halfW + 1, yBase, -3, uCenter + halfW + 1, yBase + height, 2, mat.timberDark);
  stamp(uCenter, yBase, -1, uCenter, yBase + height, 0, mat.timber);
  const midY = yBase + Math.floor(height * 0.52);
  stamp(uCenter - halfW, midY, -1, uCenter + halfW, midY, 0, mat.timber);

  // Record thin transparent glass pane at window center.
  const gp = pt(uCenter, yBase + height * 0.5, -1);
  glassList.push({
    position: localFn(gp[0], gp[1], gp[2]),
    size: [(halfW * 2 + 1) * VS, (height + 1) * VS],
    rotationY: side ? Math.PI * 0.5 : 0,
    tint: 0x9fc2cc,
  });
}

function addLantern(g, face, plane, u, y, mat) {
  const stamp = wallFrame(g, face, plane);
  stamp(u, y + 3, 1, u, y + 4, 4, mat.iron, 'forged_metal');
  stamp(u - 1, y, 3, u + 1, y + 2, 5, mat.lampGlow, 'emissive_lamp');
  stamp(u - 1, y + 3, 3, u + 1, y + 3, 5, mat.iron, 'forged_metal');
  stamp(u - 1, y - 1, 3, u + 1, y - 1, 5, mat.iron, 'forged_metal');
}

function buildInteriorStaircase(g, x0, x1, zStart, zEnd, yFrom, yTo, mat) {
  const steps = Math.max(8, Math.floor((yTo - yFrom) / 2));
  const dir = zEnd >= zStart ? 1 : -1;
  const spanZ = Math.abs(zEnd - zStart);
  for (let i = 0; i < steps; i += 1) {
    const t0 = i / steps;
    const t1 = (i + 1) / steps;
    const za = Math.round(zStart + dir * spanZ * t0);
    const zb = Math.round(zStart + dir * spanZ * t1);
    const yTop = yFrom + Math.round((yTo - yFrom) * t1);
    const yBot = Math.max(yFrom, yTop - 3);
    g.box(x0, yBot, Math.min(za, zb), x1, yTop, Math.max(za, zb), mat.timber);
  }
  // Timber stringer & handrail posts.
  g.box(x1, yFrom, Math.min(zStart, zEnd), x1, yFrom + 12, Math.min(zStart, zEnd), mat.timberDark);
  g.box(x1, yTo - 2, Math.max(zStart, zEnd), x1, yTo + 10, Math.max(zStart, zEnd), mat.timberDark);
}

function addDormer(g, cx, zFront, yBase, mat, glassList, localFn, facingSign) {
  const zBack = zFront - facingSign * 14;
  const zMin = Math.min(zFront, zBack);
  const zMax = Math.max(zFront, zBack);
  // Dormer side cheeks and front gable frame.
  g.box(cx - 8, yBase, zMin, cx - 7, yBase + 18, zMax, mat.plaster);
  g.box(cx + 7, yBase, zMin, cx + 8, yBase + 18, zMax, mat.plaster);
  g.box(cx - 8, yBase, zFront, cx + 8, yBase + 18, zFront + facingSign, mat.timberDark);
  g.clearBox(cx - 5, yBase + 3, zFront - facingSign * 2, cx + 5, yBase + 15, zFront + facingSign * 2);
  g.box(cx, yBase + 3, zFront, cx, yBase + 15, zFront, mat.timber);
  g.box(cx - 5, yBase + 9, zFront, cx + 5, yBase + 9, zFront, mat.timber);
  // Steep dormer pitched roof.
  for (let dx = -10; dx <= 10; dx += 1) {
    const ry = yBase + 18 + Math.max(0, 10 - Math.abs(dx));
    g.box(cx + dx, ry, zMin - 1, cx + dx, ry + 1, zMax + 2, mat.roofSlate);
  }
  glassList.push({
    position: localFn(cx, yBase + 9, zFront),
    size: [11 * VS, 13 * VS],
    rotationY: 0,
    tint: 0x9fc2cc,
  });
}

export function build(id = entryId, ctx = {}) {
  const g = grid(248, 236, 188, VS);

  const mat = {
    plinth: paint('ashlar', 0x6f6860),
    stone: paint('ashlar', 0xb6a48a),
    stoneDark: paint('ashlar', 0x877b6c),
    trim: paint('ashlar', 0xd8c6a6),
    plaster: paint('plaster', 0xe5d8be),
    plasterWarm: paint('plaster', 0xd9c7a7),
    timber: paint('timber', 0x6b4730),
    timberDark: paint('timber', 0x452c1d),
    floorWood: paint('timber', 0x855d3d),
    floorStone: paint('tile', 0x9a8f7e),
    roofSlate: paint('tile', 0x354b5c),
    roofRidge: paint('metal', 0x4d6b7a),
    iron: paint('metal', 0x35393e),
    bronze: paint('metal', 0xb88b3b),
    shieldRed: paint('silk', 0x8f2924),
    parchment: paint('plaster', 0xefe3c6),
    lampGlow: shadeColorHex(0xffcb78, 1.0),
  };

  // =========================================================================
  // 1. DEEP SOLID FOUNDATION PLINTH (gy = 0..14) WITH SLOPED SKIRT
  // =========================================================================
  // Main hall solid plinth down to gy = 0.
  g.box(PLAN_A - 2, 0, PLAN_C - 2, PLAN_B + 2, GRADE, PLAN_D + 2, mat.plinth);
  // Sloped ground skirt around main footprint for zero terrain gap.
  g.box(PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 7, PLAN_D + 5, mat.stoneDark);
  // Front portico solid footing down to gy = 0.
  g.box(84, 0, PLAN_D, 156, GRADE, 178, mat.plinth);
  g.box(81, 0, PLAN_D, 159, 6, 180, mat.stoneDark);
  // Left corner tower + bounty veranda solid footing down to gy = 0.
  g.box(14, 0, 112, PLAN_A + 2, GRADE, 146, mat.plinth);
  g.box(11, 0, 109, PLAN_A + 2, 6, 149, mat.stoneDark);
  g.box(18, 0, 44, PLAN_A, GRADE, 112, mat.plinth);
  // Right unloading bay solid footing down to gy = 0.
  g.box(PLAN_B, 0, 40, 232, GRADE, 120, mat.plinth);
  g.box(PLAN_B, 0, 37, 235, 6, 123, mat.stoneDark);
  // Rear chimney hearth stack & buttress footings down to gy = 0.
  g.box(104, 0, 20, 136, GRADE, PLAN_C, mat.plinth);
  g.box(50, 0, 24, 98, GRADE, PLAN_C, mat.plinth);

  // =========================================================================
  // 2. MAIN 3-STORY STRUCTURAL SHELL & REAL WALKABLE INTERIOR FLOORS
  // =========================================================================
  // Story 1 ashlar stone walls (gy = 14..60).
  g.box(PLAN_A, FLOOR_1, PLAN_C, PLAN_B, FLOOR_2, PLAN_D, mat.stone);
  // Story 2 warm plaster + half-timber walls (gy = 60..104).
  g.box(PLAN_A, FLOOR_2 + 1, PLAN_C, PLAN_B, FLOOR_3, PLAN_D, mat.plaster);
  // Story 3 upper hall plaster walls (gy = 104..148).
  g.box(PLAN_A, FLOOR_3 + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.plasterWarm);

  // Hollow out all 3 walkable stories (wall thickness = 4 voxels).
  g.clearBox(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_2 - 3, PLAN_D - 4);
  g.clearBox(PLAN_A + 4, FLOOR_2 + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_3 - 3, PLAN_D - 4);
  g.clearBox(PLAN_A + 4, FLOOR_3 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 2, PLAN_D - 4);

  // Story 1 flagstone floor & Story 2/3 timber plank floor slabs.
  g.box(PLAN_A + 4, FLOOR_1, PLAN_C + 4, PLAN_B - 4, FLOOR_1, PLAN_D - 4, mat.floorStone);
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood);
  g.box(PLAN_A + 4, FLOOR_3 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_3, PLAN_D - 4, mat.floorWood);

  // Interior structural stone columns (Story 1) & timber posts (Story 2 & 3).
  for (const cx of [80, 160]) {
    for (const cz of [64, 106]) {
      g.box(cx - 2, FLOOR_1 + 1, cz - 2, cx + 2, FLOOR_2 - 3, cz + 2, mat.stoneDark);
      g.box(cx - 1, FLOOR_2 + 1, cz - 1, cx + 1, FLOOR_3 - 3, cz + 1, mat.timberDark);
      g.box(cx - 1, FLOOR_3 + 1, cz - 1, cx + 1, PLATE - 2, cz + 1, mat.timberDark);
    }
  }
  // Exposed interior floor joists on Story 2 & 3 ceilings.
  for (let bx = PLAN_A + 16; bx <= PLAN_B - 16; bx += 22) {
    g.box(bx - 1, FLOOR_2 - 3, PLAN_C + 4, bx + 1, FLOOR_2 - 2, PLAN_D - 4, mat.timberDark);
    g.box(bx - 1, FLOOR_3 - 3, PLAN_C + 4, bx + 1, FLOOR_3 - 2, PLAN_D - 4, mat.timberDark);
  }

  // Open stairwells & walkable switchback staircases connecting Story 1 -> 2 -> 3.
  g.clearBox(46, FLOOR_2 - 2, 50, 62, FLOOR_2, 92);
  buildInteriorStaircase(g, 47, 60, 88, 52, FLOOR_1 + 1, FLOOR_2, mat);
  g.clearBox(46, FLOOR_3 - 2, 50, 62, FLOOR_3, 92);
  buildInteriorStaircase(g, 47, 60, 52, 88, FLOOR_2 + 1, FLOOR_3, mat);

  // =========================================================================
  // 3. CONTINUOUS HORIZONTAL BELT COURSES, CORNICES & HALF-TIMBER BANDS
  // =========================================================================
  const frontW = wallFrame(g, 'front', PLAN_D);
  const rearW = wallFrame(g, 'rear', PLAN_C);
  const leftW = wallFrame(g, 'left', PLAN_A);
  const rightW = wallFrame(g, 'right', PLAN_B);

  const bandSpecs = [
    [frontW, PLAN_A, PLAN_B],
    [rearW, PLAN_A, PLAN_B],
    [leftW, PLAN_C, PLAN_D],
    [rightW, PLAN_C, PLAN_D],
  ];
  for (const [w, u0, u1] of bandSpecs) {
    // Base water-table plinth cap.
    w(u0 - 1, GRADE, 0, u1 + 1, GRADE + 3, 3, mat.trim);
    w(u0, GRADE + 4, 0, u1, GRADE + 5, 2, mat.stoneDark);
    // Mid-Story 1 rusticated stone stringcourse.
    w(u0, 36, 0, u1, 38, 2, mat.trim);
    // Story 2 stone belt course + corbel frieze.
    w(u0 - 1, FLOOR_2 - 2, 0, u1 + 1, FLOOR_2 + 1, 3, mat.trim);
    for (let u = u0 + 4; u <= u1 - 4; u += 10) {
      w(u - 1, FLOOR_2 - 5, 1, u + 1, FLOOR_2 - 3, 3, mat.timberDark);
    }
    // Story 2 timber waist rail & Story 3 overhanging timber floor plate.
    w(u0, 80, 0, u1, 82, 2, mat.timberDark);
    w(u0 - 1, FLOOR_3 - 2, 0, u1 + 1, FLOOR_3 + 1, 3, mat.timberDark);
    for (let u = u0 + 4; u <= u1 - 4; u += 10) {
      w(u - 1, FLOOR_3 - 6, 1, u + 1, FLOOR_3 - 3, 4, mat.timber);
    }
    // Story 3 waist rail & deep bracketed eaves cornice.
    w(u0, 124, 0, u1, 126, 2, mat.timberDark);
    w(u0 - 1, PLATE - 4, 0, u1 + 1, PLATE, 4, mat.timberDark);
    for (let u = u0 + 4; u <= u1 - 4; u += 9) {
      w(u - 1, PLATE - 8, 1, u + 1, PLATE - 5, 4, mat.timber);
    }
  }

  // Corner stone quoins at all 4 vertical corners of the main hall.
  for (let y = GRADE + 6; y < PLATE - 4; y += 6) {
    const longX = ((y / 6) & 1) === 0 ? 5 : 3;
    const longZ = ((y / 6) & 1) === 0 ? 3 : 5;
    for (const [cx, sx] of [[PLAN_A, -1], [PLAN_B, 1]]) {
      for (const [cz, sz] of [[PLAN_C, -1], [PLAN_D, 1]]) {
        g.box(
          Math.min(cx + sx * 2, cx - sx * longX),
          y,
          Math.min(cz + sz * 2, cz - sz * longZ),
          Math.max(cx + sx * 2, cx - sx * longX),
          y + 4,
          Math.max(cz + sz * 2, cz - sz * longZ),
          mat.trim,
        );
      }
    }
  }

  // =========================================================================
  // 4. FRONT FACADE: PORTICO, STEPS, ARCHED PORTAL, GUILD CREST & GALLERIES
  // =========================================================================
  // Front stepped stone piers & vertical half-timber posts across all bays.
  for (const x of [56, 86, 154, 184]) {
    steppedPier(frontW, { center: x, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stone, trim: mat.trim });
    frontW(x - 2, FLOOR_2 + 2, 0, x + 2, FLOOR_3 - 3, 2, mat.timberDark);
    frontW(x - 2, FLOOR_3 + 2, 0, x + 2, PLATE - 5, 2, mat.timberDark);
  }
  for (const x of [71, 102, 138, 169]) {
    frontW(x - 1, FLOOR_2 + 2, 0, x + 1, FLOOR_3 - 3, 2, mat.timber);
    frontW(x - 1, FLOOR_3 + 2, 0, x + 1, PLATE - 5, 2, mat.timber);
  }

  // Grand Front Stone Portico (z = 136..166, x = 86..154) with 4 columns + 3 archRings.
  const porticoW = wallFrame(g, 'front', 164);
  for (const x of [90, 110, 130, 150]) {
    steppedPier(porticoW, { center: x, base: GRADE, spring: 44, half: 3, stone: mat.stone, trim: mat.trim });
    g.box(x - 2, 44, PLAN_D, x + 2, 58, 166, mat.stone);
  }
  archRing(porticoW, { center: 100, spring: 44, radius: 7, thickness: 3, depth: 5, stone: mat.stone, joint: mat.stoneDark, key: mat.trim });
  archRing(porticoW, { center: 120, spring: 44, radius: 7, thickness: 3, depth: 5, stone: mat.stone, joint: mat.stoneDark, key: mat.trim });
  archRing(porticoW, { center: 140, spring: 44, radius: 7, thickness: 3, depth: 5, stone: mat.stone, joint: mat.stoneDark, key: mat.trim });
  // Portico deck slab & 2F observation balustrade.
  g.box(86, 56, PLAN_D, 154, 60, 168, mat.trim);
  g.box(86, 61, 165, 154, 62, 167, mat.timberDark);
  g.box(86, 70, 165, 154, 72, 168, mat.trim);
  for (let bx = 88; bx <= 152; bx += 6) {
    g.box(bx, 62, 165, bx + 1, 70, 167, mat.stoneDark);
  }
  // Entry stone steps leading cleanly into portico.
  for (let s = 0; s < 4; s += 1) {
    g.box(102 - s * 2, GRADE, 166 + s * 3, 138 + s * 2, GRADE + 3 - s, 168 + s * 3, mat.trim);
  }
  // Open arched double entrance portal through front wall (unobstructed).
  g.clearBox(PLAN_MID - 10, FLOOR_1 + 1, PLAN_D - 5, PLAN_MID + 10, FLOOR_1 + 33, PLAN_D + 5);
  archRing(frontW, { center: PLAN_MID, spring: FLOOR_1 + 23, radius: 10, thickness: 3, depth: 5, stone: mat.stone, joint: mat.stoneDark, key: mat.trim });

  // Giant Guild Crest Shield Plaque mounted above central 2F gallery.
  g.box(107, 68, PLAN_D + 1, 133, 96, PLAN_D + 4, mat.trim);
  g.box(110, 71, PLAN_D + 2, 130, 93, PLAN_D + 5, mat.shieldRed);
  // Relief crossed bronze sword & compass emblem on shield.
  g.box(119, 73, PLAN_D + 5, 121, 91, PLAN_D + 6, mat.bronze, 'forged_metal');
  g.box(113, 82, PLAN_D + 5, 127, 84, PLAN_D + 6, mat.bronze, 'forged_metal');
  g.box(117, 79, PLAN_D + 6, 123, 86, PLAN_D + 6, mat.bronze, 'forged_metal');

  // 3F Projecting Front Timber Gallery & Corbelled Canopy.
  g.box(86, FLOOR_3 - 2, PLAN_D + 1, 154, FLOOR_3 + 1, PLAN_D + 12, mat.timberDark);
  for (const bx of [90, 105, 120, 135, 150]) {
    for (let k = 0; k < 6; k += 1) {
      g.box(bx - 1, FLOOR_3 - 8 + k, PLAN_D + 1, bx + 1, FLOOR_3 - 7 + k, PLAN_D + 3 + k, mat.timber);
    }
    g.box(bx - 1, FLOOR_3 + 2, PLAN_D + 10, bx + 1, PLATE - 2, PLAN_D + 12, mat.timberDark);
  }
  g.box(86, FLOOR_3 + 10, PLAN_D + 10, 154, FLOOR_3 + 12, PLAN_D + 12, mat.timber);

  // Front banner iron crossbars (clothParts attached below).
  for (const bx of [90, 110, 130, 150]) {
    g.box(bx - 5, 132, PLAN_D + 12, bx + 5, 133, PLAN_D + 15, mat.iron, 'forged_metal');
  }

  // Front lanterns.
  addLantern(g, 'front', 164, 108, 36, mat);
  addLantern(g, 'front', 164, 132, 36, mat);
  addLantern(g, 'front', PLAN_D, 71, 46, mat);
  addLantern(g, 'front', PLAN_D, 169, 46, mat);

  // =========================================================================
  // 5. REAR FACADE: CARGO ARCH, GREAT STONE HEARTH WITH TRUE HOLLOW FLUE,
  //    STEPPED BUTTRESSES & CANTILEVERED MAINTENANCE BALCONY
  // =========================================================================
  for (const x of [52, 86, 150, 186]) {
    steppedPier(rearW, { center: x, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stone, trim: mat.trim });
    rearW(x - 2, FLOOR_2 + 2, 0, x + 2, FLOOR_3 - 3, 2, mat.timberDark);
    rearW(x - 2, FLOOR_3 + 2, 0, x + 2, PLATE - 5, 2, mat.timberDark);
  }
  for (const x of [69, 100, 140, 168]) {
    rearW(x - 1, FLOOR_2 + 2, 0, x + 1, FLOOR_3 - 3, 2, mat.timber);
    rearW(x - 1, FLOOR_3 + 2, 0, x + 1, PLATE - 5, 2, mat.timber);
  }

  // Rear Logistics Cargo Archway (x = 156..180, open pass-through).
  g.clearBox(158, FLOOR_1 + 1, PLAN_C - 4, 178, FLOOR_1 + 31, PLAN_C + 5);
  archRing(rearW, { center: 168, spring: FLOOR_1 + 21, radius: 10, thickness: 3, depth: 5, stone: mat.stone, joint: mat.stoneDark, key: mat.trim });
  // Stone wheel-guard bollards flanking rear cargo arch.
  g.box(154, GRADE, PLAN_C - 6, 157, GRADE + 10, PLAN_C - 3, mat.stoneDark);
  g.box(179, GRADE, PLAN_C - 6, 182, GRADE + 10, PLAN_C - 3, mat.stoneDark);

  // Great Projecting Stone Hearth & Stepped Chimney Stack (gy = 0..220) with TRUE HOLLOW FLUE.
  g.box(106, GRADE, 22, 134, FLOOR_2 + 6, PLAN_C + 2, mat.stone);
  g.box(109, FLOOR_2 + 7, 23, 131, FLOOR_3 + 12, PLAN_C + 1, mat.stone);
  g.box(112, FLOOR_3 + 13, 24, 128, 218, PLAN_C, mat.stoneDark);
  // Chimney stone cap bands & crenellated crown.
  g.box(110, 214, 22, 130, 216, PLAN_C + 2, mat.trim);
  g.box(111, 217, 23, 129, 220, PLAN_C + 1, mat.stone);
  // Interior fireplace firebox opening on Story 1 + continuous hollow flue out the top (zero fake fire).
  g.clearBox(112, FLOOR_1 + 2, 26, 128, FLOOR_1 + 22, PLAN_C + 5);
  g.clearBox(116, FLOOR_1 + 18, 27, 124, 222, 33);

  // Rear Cantilevered Timber Maintenance Balcony on Story 2 (x = 52..96, z = 22..34).
  g.box(52, FLOOR_2 - 2, 22, 96, FLOOR_2 + 1, PLAN_C, mat.timberDark);
  for (const bx of [54, 68, 82, 94]) {
    for (let k = 0; k < 7; k += 1) {
      g.box(bx - 1, FLOOR_2 - 9 + k, PLAN_C - 2 - k, bx + 1, FLOOR_2 - 8 + k, PLAN_C - 1, mat.timber);
    }
    g.box(bx - 1, FLOOR_2 + 2, 22, bx + 1, FLOOR_2 + 12, 24, mat.timberDark);
  }
  g.box(52, FLOOR_2 + 11, 22, 96, FLOOR_2 + 13, 24, mat.timber);
  addLantern(g, 'rear', PLAN_C, 152, 42, mat);
  addLantern(g, 'rear', PLAN_C, 184, 42, mat);

  // =========================================================================
  // 6. LEFT FACADE: STEPPED CORNER TOWER & BOUNTY NOTICE VERANDA
  // =========================================================================
  // Vertical pilasters & half-timber bays on left wall.
  for (const z of [46, 74, 102, 128]) {
    steppedPier(leftW, { center: z, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stone, trim: mat.trim });
    leftW(z - 2, FLOOR_2 + 2, 0, z + 2, FLOOR_3 - 3, 2, mat.timberDark);
    leftW(z - 2, FLOOR_3 + 2, 0, z + 2, PLATE - 5, 2, mat.timberDark);
  }
  for (const z of [60, 88, 115]) {
    leftW(z - 1, FLOOR_2 + 2, 0, z + 1, FLOOR_3 - 3, 2, mat.timber);
    leftW(z - 1, FLOOR_3 + 2, 0, z + 1, PLATE - 5, 2, mat.timber);
  }

  // Front-Left Stepped Corner Watch & Stair Tower (x = 16..42, z = 114..144, gy = 14..224).
  g.box(16, GRADE, 114, PLAN_A + 4, 178, 144, mat.stone);
  g.clearBox(20, GRADE + 1, 118, PLAN_A, 174, 140);
  // Tower belt courses & corbeled belfry lookout deck.
  for (const ty of [FLOOR_2, FLOOR_3, PLATE, 174]) {
    g.box(14, ty - 2, 112, PLAN_A + 4, ty + 1, 146, mat.trim);
  }
  // Tower pyramidal slate roof (gy = 179..222) + bronze finial.
  for (let dy = 0; dy <= 38; dy += 1) {
    const shrink = Math.floor(dy * 0.44);
    const x0 = 13 + shrink;
    const x1 = 45 - shrink;
    const z0 = 111 + shrink;
    const z1 = 147 - shrink;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, 179 + dy, z0, x1, 179 + dy, z1, mat.roofSlate);
    }
  }
  g.box(28, 217, 128, 30, 224, 130, mat.bronze, 'forged_metal');

  // Left Bounty Notice Veranda & Carved Stone Quest Board (x = 20..38, z = 48..108).
  for (const vz of [50, 70, 90, 108]) {
    g.box(20, GRADE, vz - 2, 24, GRADE + 6, vz + 2, mat.trim);
    g.box(21, GRADE + 7, vz - 1, 23, 46, vz + 1, mat.timberDark);
  }
  // Sloped veranda canopy roof.
  for (let dx = 0; dx <= 18; dx += 1) {
    const ry = 46 + Math.floor(dx * 0.55);
    g.box(19 + dx, ry, 46, 19 + dx, ry + 2, 110, mat.roofSlate);
  }
  // Carved Stone Bounty Notice Board with parchment slips under veranda.
  g.box(34, GRADE + 8, 56, 37, GRADE + 28, 98, mat.timberDark);
  g.box(33, GRADE + 10, 58, 35, GRADE + 26, 96, mat.stoneDark);
  for (let nz = 60; nz <= 90; nz += 8) {
    g.box(32, GRADE + 19, nz, 33, GRADE + 24, nz + 5, mat.parchment);
    g.box(32, GRADE + 12, nz + 1, 33, GRADE + 17, nz + 5, mat.parchment);
  }
  addLantern(g, 'left', PLAN_A, 60, 38, mat);
  addLantern(g, 'left', PLAN_A, 96, 38, mat);

  // =========================================================================
  // 7. RIGHT FACADE: STABLE/EQUIPMENT UNLOADING CANOPY & DOUBLE-HEIGHT WINDOWS
  // =========================================================================
  for (const z of [46, 74, 102, 128]) {
    steppedPier(rightW, { center: z, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stone, trim: mat.trim });
    rightW(z - 2, FLOOR_2 + 2, 0, z + 2, FLOOR_3 - 3, 2, mat.timberDark);
    rightW(z - 2, FLOOR_3 + 2, 0, z + 2, PLATE - 5, 2, mat.timberDark);
  }
  for (const z of [60, 88, 115]) {
    rightW(z - 1, FLOOR_2 + 2, 0, z + 1, FLOOR_3 - 3, 2, mat.timber);
    rightW(z - 1, FLOOR_3 + 2, 0, z + 1, PLATE - 5, 2, mat.timber);
  }

  // Right Equipment & Stable Unloading Canopy (x = 202..228, z = 44..116).
  for (const uz of [46, 68, 90, 114]) {
    g.box(224, GRADE, uz - 2, 228, GRADE + 7, uz + 2, mat.trim);
    g.box(225, GRADE + 8, uz - 1, 227, 48, uz + 1, mat.timberDark);
    // Diagonal timber brace under eaves beam.
    for (let k = 0; k < 6; k += 1) {
      g.box(224 - k, 42 + k, uz - 1, 225 - k, 43 + k, uz + 1, mat.timber);
    }
  }
  g.box(225, 46, 44, 227, 49, 116, mat.timberDark);
  for (let dx = 0; dx <= 26; dx += 1) {
    const ry = 58 - Math.floor(dx * 0.42);
    g.box(PLAN_B + dx, ry, 42, PLAN_B + dx, ry + 2, 118, mat.roofSlate);
  }
  // Timber hitching rail & stone loading curb.
  g.box(228, GRADE + 1, 52, 230, GRADE + 10, 54, mat.timberDark);
  g.box(228, GRADE + 1, 82, 230, GRADE + 10, 84, mat.timberDark);
  g.box(228, GRADE + 8, 52, 230, GRADE + 10, 84, mat.timber);
  addLantern(g, 'right', PLAN_B, 58, 42, mat);
  addLantern(g, 'right', PLAN_B, 102, 42, mat);

  // =========================================================================
  // 8. MAIN PITCHED SLATE ROOF, RIDGE CRESTING & GABLE TRIMS
  // =========================================================================
  lockRoof(g, {
    x0: PLAN_A,
    x1: PLAN_B,
    z0: PLAN_C,
    z1: PLAN_D,
    plate: PLATE,
    rise: 58,
    hip: false,
    kick: 4,
    sag: 2,
    cover: mat.roofSlate,
    wall: mat.plasterWarm,
    over: 8,
  });
  // Ornate metal ridge beam & guild roof crest finials.
  g.box(PLAN_A - 8, PLATE + 59, 84, PLAN_B + 8, PLATE + 62, 86, mat.roofRidge, 'forged_metal');
  for (const fx of [PLAN_A - 4, PLAN_MID, PLAN_B + 4]) {
    g.box(fx - 1, PLATE + 62, 84, fx + 1, PLATE + 70, 86, mat.bronze, 'forged_metal');
  }
  // Re-clear chimney flue through roof slope so the vertical shaft remains 100% open.
  g.clearBox(116, FLOOR_1 + 18, 27, 124, 224, 33);

  // =========================================================================
  // 9. COMPUTE OCCUPIED CENTER & CARVE ALL TRUE GLASS WINDOWS + DORMERS + BANNERS
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    (gy - GRADE) * VS,
    (gz - occ.cz) * VS,
  ];

  const glassPanes = [];
  const clothParts = [];

  // Front windows (Story 1 flanks, Story 2 flanks, Story 3 across gallery).
  for (const wx of [68, 172]) {
    carveTrueWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 12, 6, 22, mat, glassPanes, local);
    carveTrueWindow(g, 'front', PLAN_D, wx, FLOOR_2 + 10, 6, 22, mat, glassPanes, local);
    carveTrueWindow(g, 'front', PLAN_D, wx, FLOOR_3 + 10, 6, 20, mat, glassPanes, local);
  }
  for (const wx of [100, 120, 140]) {
    carveTrueWindow(g, 'front', PLAN_D, wx, FLOOR_3 + 10, 6, 20, mat, glassPanes, local);
  }

  // Rear windows (Story 1 left bay, Story 2 & 3 across rear).
  carveTrueWindow(g, 'rear', PLAN_C, 69, FLOOR_1 + 12, 6, 22, mat, glassPanes, local);
  for (const wx of [69, 168]) {
    carveTrueWindow(g, 'rear', PLAN_C, wx, FLOOR_2 + 10, 6, 22, mat, glassPanes, local);
    carveTrueWindow(g, 'rear', PLAN_C, wx, FLOOR_3 + 10, 6, 20, mat, glassPanes, local);
  }

  // Left wall windows (Story 2 & 3 above bounty veranda + tower windows).
  for (const wz of [60, 88]) {
    carveTrueWindow(g, 'left', PLAN_A, wz, FLOOR_2 + 10, 6, 22, mat, glassPanes, local);
    carveTrueWindow(g, 'left', PLAN_A, wz, FLOOR_3 + 10, 6, 20, mat, glassPanes, local);
  }

  // Right wall double-height tall arched windows (Story 2 & 3) + Story 1 bay window.
  for (const wz of [60, 88, 114]) {
    carveTrueWindow(g, 'right', PLAN_B, wz, FLOOR_2 + 8, 6, 26, mat, glassPanes, local);
    carveTrueWindow(g, 'right', PLAN_B, wz, FLOOR_3 + 8, 6, 22, mat, glassPanes, local);
    archRing(rightW, { center: wz, spring: FLOOR_3 + 28, radius: 7, thickness: 2, depth: 3, stone: mat.stone, joint: mat.stoneDark, key: mat.trim });
  }

  // Front & rear roof dormers with true glass panes.
  addDormer(g, 72, PLAN_D - 8, PLATE + 8, mat, glassPanes, local, 1);
  addDormer(g, 168, PLAN_D - 8, PLATE + 8, mat, glassPanes, local, 1);
  addDormer(g, 72, PLAN_C + 8, PLATE + 8, mat, glassPanes, local, -1);
  addDormer(g, 168, PLAN_C + 8, PLATE + 8, mat, glassPanes, local, -1);

  // Wind-driven Adventurer Guild Heraldic Banners (6 clothParts).
  for (const bx of [90, 110, 130, 150]) {
    clothParts.push({
      position: local(bx, 118, PLAN_D + 14),
      size: [0.85, 2.2],
      tint: bx === 110 || bx === 130 ? 0x9b2722 : 0x2a4f6d,
      pin: 'top',
      amplitude: 0.06,
    });
  }
  clothParts.push({
    position: local(29, 154, 147),
    size: [0.8, 2.0],
    tint: 0xb88b3b,
    pin: 'top',
    amplitude: 0.07,
  });
  clothParts.push({
    position: local(PLAN_B + 4, 126, 88),
    size: [0.75, 1.9],
    tint: 0x9b2722,
    rotationY: Math.PI * 0.5,
    pin: 'top',
    amplitude: 0.06,
  });

  // =========================================================================
  // 10. FINALIZE V3 MASTERCRAFT HANDLE WITH GRADE SHIFT & METADATA
  // =========================================================================
  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: GRADE * VS,
    minY: -(GRADE * VS),
    slopeSkirt: true,
    solidFootings: true,
  });

  const shellSpec = Object.freeze({
    id,
    category: 'complex',
    stories: 3,
    voxelSizeMeters: VS,
    plan: facadePlan,
    rooms: interiorMeta.rooms,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
  });

  const handle = finish(id, g, ctx, {
    craftTier: MASTER,
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: -(GRADE * VS),
  });

  shiftHandleByGrade(handle, GRADE * VS);
  return handle;
}
