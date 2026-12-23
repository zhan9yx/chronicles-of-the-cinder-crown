import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_cap_dc_sun_crown_chancery';

const VS = 5 / 64; // 0.078125m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const FLOOR_2 = 54; // +3.125m
const FLOOR_3 = 94; // +6.25m
const PLATE = 134; // +9.375m

const PLAN_A = 42;
const PLAN_B = 198;
const PLAN_C = 38;
const PLAN_D = 140;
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
    heightMeters: 32 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'chancery_state_hall',
      name: '一层政务大厅与枢密门厅',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR_2 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'council_ring_gallery',
      name: '二层议政环廊',
      story: 2,
      floorY: (FLOOR_2 - FLOOR_1) * VS,
      ceilingY: (FLOOR_3 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'domed_royal_archives',
      name: '三层穹顶典籍档案阁',
      story: 3,
      floorY: (FLOOR_3 - FLOOR_1) * VS,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'sun_crown_chancery',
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

function carveImperialArchWindow(g, face, plane, uCenter, yBase, halfW, height, mat, glassList, localFn) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = wallFrame(g, face, plane);
  const pt = (u, v, d) => (side ? [plane + sign * d, v, u] : [u, v, plane + sign * d]);

  const rectH = height - halfW;
  const p0 = pt(uCenter - halfW, yBase, -6);
  const p1 = pt(uCenter + halfW, yBase + rectH, 3);
  g.clearBox(
    Math.min(p0[0], p1[0]),
    Math.min(p0[1], p1[1]),
    Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]),
    Math.max(p0[1], p1[1]),
    Math.max(p0[2], p1[2]),
  );
  for (let dy = 0; dy <= halfW; dy += 1) {
    const span = Math.floor(Math.sqrt(Math.max(0, halfW * halfW - dy * dy)));
    if (span > 0) {
      const q0 = pt(uCenter - span, yBase + rectH + dy, -6);
      const q1 = pt(uCenter + span, yBase + rectH + dy, 3);
      g.clearBox(
        Math.min(q0[0], q1[0]),
        Math.min(q0[1], q1[1]),
        Math.min(q0[2], q1[2]),
        Math.max(q0[0], q1[0]),
        Math.max(q0[1], q1[1]),
        Math.max(q0[2], q1[2]),
      );
    }
    stamp(uCenter - span - 2, yBase + rectH + dy, 0, uCenter - span - 1, yBase + rectH + dy, 3, mat.trim);
    stamp(uCenter + span + 1, yBase + rectH + dy, 0, uCenter + span + 2, yBase + rectH + dy, 3, mat.trim);
  }
  stamp(uCenter - 1, yBase + height, 0, uCenter + 1, yBase + height + 2, 4, mat.gold, 'forged_metal');
  stamp(uCenter - halfW - 2, yBase - 2, -2, uCenter + halfW + 2, yBase - 1, 3, mat.trim);
  stamp(uCenter - halfW - 1, yBase, -3, uCenter - halfW - 1, yBase + rectH, 2, mat.stoneDark);
  stamp(uCenter + halfW + 1, yBase, -3, uCenter + halfW + 1, yBase + rectH, 2, mat.stoneDark);
  stamp(uCenter, yBase, -1, uCenter, yBase + rectH + Math.floor(halfW * 0.5), 0, mat.trim);
  const midY = yBase + Math.floor(rectH * 0.5);
  stamp(uCenter - halfW, midY, -1, uCenter + halfW, midY, 0, mat.trim);

  const gp = pt(uCenter, yBase + height * 0.48, -1);
  glassList.push({
    position: localFn(gp[0], gp[1], gp[2]),
    size: [(halfW * 2 + 1) * VS, (height + 1) * VS],
    rotationY: side ? Math.PI * 0.5 : 0,
    tint: 0xaad0de,
  });
}

function addFlamePillar(g, cx, cz, yBase, mat) {
  g.box(cx - 2, yBase, cz - 2, cx + 2, yBase + 10, cz + 2, mat.trim);
  g.box(cx - 3, yBase + 10, cz - 3, cx + 3, yBase + 12, cz + 3, mat.gold, 'forged_metal');
  g.box(cx - 2, yBase + 13, cz - 2, cx + 2, yBase + 16, cz + 2, mat.lampGlow, 'emissive_lamp');
  g.box(cx - 1, yBase + 17, cz - 1, cx + 1, yBase + 18, cz + 1, mat.lampGlow, 'emissive_lamp');
}

function addWallLantern(g, face, plane, u, y, mat) {
  const stamp = wallFrame(g, face, plane);
  stamp(u, y + 3, 1, u, y + 4, 4, mat.gold, 'forged_metal');
  stamp(u - 1, y, 3, u + 1, y + 2, 5, mat.lampGlow, 'emissive_lamp');
  stamp(u - 1, y + 3, 3, u + 1, y + 3, 5, mat.gold, 'forged_metal');
}

function buildInteriorStair(g, x0, x1, zStart, zEnd, yFrom, yTo, mat) {
  const steps = Math.max(8, Math.floor((yTo - yFrom) / 2));
  const dir = zEnd >= zStart ? 1 : -1;
  const spanZ = Math.abs(zEnd - zStart);
  for (let i = 0; i < steps; i += 1) {
    const za = Math.round(zStart + dir * spanZ * (i / steps));
    const zb = Math.round(zStart + dir * spanZ * ((i + 1) / steps));
    const yTop = yFrom + Math.round((yTo - yFrom) * ((i + 1) / steps));
    g.box(x0, Math.max(yFrom, yTop - 3), Math.min(za, zb), x1, yTop, Math.max(za, zb), mat.trim);
  }
}

function buildRibbedGoldDome(g, cx, cz, yBase, radius, height, mat) {
  // Stepped octagonal-ribbed imperial gold dome (clean greedy meshing, crisp silhouette).
  for (let dy = 0; dy <= height; dy += 2) {
    const t = dy / height;
    const r = Math.max(2, Math.round(radius * Math.cos(t * Math.PI * 0.48)));
    const cut = Math.floor(r * 0.42);
    const col = (dy % 6) === 0 ? mat.goldTrim : mat.gold;
    for (let dz = -r; dz <= r; dz += 1) {
      const span = Math.min(r, r + cut - Math.abs(dz));
      if (span >= 0) {
        g.box(cx - span, yBase + dy, cz + dz, cx + span, yBase + dy + 1, cz + dz, col, 'forged_metal');
      }
    }
  }
  const topY = yBase + height;
  g.box(cx - 4, topY, cz - 4, cx + 4, topY + 6, cz + 4, mat.trim);
  g.box(cx - 2, topY + 2, cz - 2, cx + 2, topY + 5, cz + 2, mat.lampGlow, 'emissive_lamp');
  g.box(cx - 1, topY + 7, cz - 1, cx + 1, topY + 18, cz + 1, mat.gold, 'forged_metal');
  g.box(cx - 5, topY + 12, cz, cx + 5, topY + 13, cz, mat.gold, 'forged_metal');
  g.box(cx, topY + 12, cz - 5, cx, topY + 13, cz + 5, mat.gold, 'forged_metal');
}

function buildCornerDomeTurret(g, cx, cz, mat) {
  const half = 12;
  g.box(cx - half - 2, 0, cz - half - 2, cx + half + 2, GRADE, cz + half + 2, mat.plinth);
  g.box(cx - half - 5, 0, cz - half - 5, cx + half + 5, 7, cz + half + 5, mat.stoneDark);
  g.box(cx - half, GRADE, cz - half, cx + half, 148, cz + half, mat.stone);
  g.clearBox(cx - half + 4, GRADE + 1, cz - half + 4, cx + half - 4, 144, cz + half - 4);
  for (const ty of [GRADE + 2, FLOOR_2, FLOOR_3, PLATE, 147]) {
    g.box(cx - half - 2, ty - 1, cz - half - 2, cx + half + 2, ty + 1, cz + half + 2, mat.trim);
  }
  for (let dy = 0; dy <= 16; dy += 2) {
    const r = Math.max(1, Math.round(11 * Math.cos((dy / 16) * Math.PI * 0.48)));
    g.box(cx - r, 148 + dy, cz - r, cx + r, 149 + dy, cz + r, mat.gold, 'forged_metal');
  }
  g.box(cx - 1, 165, cz - 1, cx + 1, 174, cz + 1, mat.gold, 'forged_metal');
}

function addDormer(g, cx, zFront, yBase, mat, glassList, localFn, facingSign) {
  const zBack = zFront - facingSign * 14;
  const zMin = Math.min(zFront, zBack);
  const zMax = Math.max(zFront, zBack);
  g.box(cx - 8, yBase, zMin, cx - 7, yBase + 15, zMax, mat.stone);
  g.box(cx + 7, yBase, zMin, cx + 8, yBase + 15, zMax, mat.stone);
  g.box(cx - 8, yBase, zFront, cx + 8, yBase + 15, zFront + facingSign, mat.trim);
  g.clearBox(cx - 5, yBase + 3, zFront - facingSign * 2, cx + 5, yBase + 12, zFront + facingSign * 2);
  g.box(cx, yBase + 3, zFront, cx, yBase + 12, zFront, mat.trim);
  for (let dx = -10; dx <= 10; dx += 1) {
    const ry = yBase + 15 + Math.max(0, 10 - Math.abs(dx));
    g.box(cx + dx, ry, zMin - 1, cx + dx, ry + 1, zMax + 2, mat.roofSlate);
  }
  glassList.push({
    position: localFn(cx, yBase + 8, zFront),
    size: [11 * VS, 10 * VS],
    rotationY: 0,
    tint: 0xaad0de,
  });
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(240, 224, 196, VS);

  const mat = {
    plinth: paint('ashlar', 0x8a847a),
    stone: paint('ashlar', 0xdcd3c1),
    stoneDark: paint('ashlar', 0xb3aa99),
    trim: paint('ashlar', 0xf0e9d8),
    floorMarble: paint('tile', 0xc9c0ae),
    floorWood: paint('timber', 0x825b3a),
    roofSlate: paint('tile', 0x2f485e),
    gold: 0xdba834,
    goldTrim: 0xc28e26,
    iron: 0x3a4047,
    lampGlow: shadeColorHex(0xffd57a, 1.0),
  };

  // =========================================================================
  // 1. DEEP SOLID IMPERIAL MARBLE FOUNDATION (gy = 0..14) + SLOPED SKIRT
  // =========================================================================
  g.box(PLAN_A - 2, 0, PLAN_C - 2, PLAN_B + 2, GRADE, PLAN_D + 2, mat.plinth);
  g.box(PLAN_A - 6, 0, PLAN_C - 6, PLAN_B + 6, 7, PLAN_D + 6, mat.stoneDark);
  g.box(74, 0, PLAN_D, 166, GRADE, 180, mat.plinth);
  g.box(70, 0, PLAN_D, 170, 6, 183, mat.stoneDark);
  g.box(82, 0, 16, 158, GRADE, PLAN_C, mat.plinth);
  g.box(78, 0, 13, 162, 6, PLAN_C, mat.stoneDark);

  // =========================================================================
  // 2. MAIN 3-STORY CHANCERY SHELL & REAL WALKABLE INTERIOR FLOORS
  // =========================================================================
  g.box(PLAN_A, FLOOR_1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.stone);
  g.clearBox(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_2 - 3, PLAN_D - 4);
  g.clearBox(PLAN_A + 4, FLOOR_2 + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_3 - 3, PLAN_D - 4);
  g.clearBox(PLAN_A + 4, FLOOR_3 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 3, PLAN_D - 4);

  g.box(PLAN_A + 4, FLOOR_1, PLAN_C + 4, PLAN_B - 4, FLOOR_1, PLAN_D - 4, mat.floorMarble);
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorMarble);
  g.box(PLAN_A + 4, FLOOR_3 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_3, PLAN_D - 4, mat.floorWood);

  for (const cx of [88, 152]) {
    for (const cz of [64, 114]) {
      g.box(cx - 2, FLOOR_1 + 1, cz - 2, cx + 2, PLATE - 3, cz + 2, mat.trim);
    }
  }
  // Twin symmetrical interior staircases connecting Story 1 -> 2 -> 3.
  g.clearBox(50, FLOOR_2 - 2, 58, 64, FLOOR_2, 100);
  buildInteriorStair(g, 51, 63, 96, 62, FLOOR_1 + 1, FLOOR_2, mat);
  g.clearBox(176, FLOOR_2 - 2, 58, 190, FLOOR_2, 100);
  buildInteriorStair(g, 177, 189, 96, 62, FLOOR_1 + 1, FLOOR_2, mat);
  g.clearBox(50, FLOOR_3 - 2, 58, 64, FLOOR_3, 100);
  buildInteriorStair(g, 51, 63, 62, 96, FLOOR_2 + 1, FLOOR_3, mat);
  g.clearBox(176, FLOOR_3 - 2, 58, 190, FLOOR_3, 100);
  buildInteriorStair(g, 177, 189, 62, 96, FLOOR_2 + 1, FLOOR_3, mat);

  // =========================================================================
  // 3. CONTINUOUS IMPERIAL BELT COURSES & CORBELED CORNICES (ALL 4 FACES)
  // =========================================================================
  const frontW = wallFrame(g, 'front', PLAN_D);
  const rearW = wallFrame(g, 'rear', PLAN_C);
  const leftW = wallFrame(g, 'left', PLAN_A);
  const rightW = wallFrame(g, 'right', PLAN_B);

  const bands = [
    [frontW, PLAN_A, PLAN_B],
    [rearW, PLAN_A, PLAN_B],
    [leftW, PLAN_C, PLAN_D],
    [rightW, PLAN_C, PLAN_D],
  ];
  for (const [w, u0, u1] of bands) {
    w(u0 - 1, GRADE, 0, u1 + 1, GRADE + 4, 3, mat.trim);
    w(u0, 34, 0, u1, 36, 2, mat.trim);
    w(u0 - 1, FLOOR_2 - 2, 0, u1 + 1, FLOOR_2 + 2, 4, mat.trim);
    for (let u = u0 + 4; u <= u1 - 4; u += 10) {
      w(u - 1, FLOOR_2 - 5, 1, u + 1, FLOOR_2 - 3, 3, mat.stoneDark);
    }
    w(u0, 74, 0, u1, 76, 2, mat.trim);
    w(u0 - 1, FLOOR_3 - 2, 0, u1 + 1, FLOOR_3 + 2, 4, mat.trim);
    for (let u = u0 + 4; u <= u1 - 4; u += 10) {
      w(u - 1, FLOOR_3 - 5, 1, u + 1, FLOOR_3 - 3, 3, mat.stoneDark);
    }
    w(u0, 114, 0, u1, 116, 2, mat.trim);
    w(u0 - 1, PLATE - 4, 0, u1 + 1, PLATE + 1, 4, mat.trim);
    for (let u = u0 + 4; u <= u1 - 4; u += 10) {
      w(u - 1, PLATE - 8, 1, u + 1, PLATE - 5, 4, mat.stoneDark);
    }
  }

  // =========================================================================
  // 4. TWIN FLANKING WING MINI-DOME CORNER TURRETS
  // =========================================================================
  buildCornerDomeTurret(g, PLAN_A, PLAN_D, mat);
  buildCornerDomeTurret(g, PLAN_B, PLAN_D, mat);

  // =========================================================================
  // 5. FRONT FACADE: ROYAL COLONNADE PORTICO, SUN-CROWN PEDIMENT & VIEWING LOGGIAS
  // =========================================================================
  for (const x of [62, 86, 154, 178]) {
    steppedPier(frontW, { center: x, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stone, trim: mat.trim });
    frontW(x - 2, FLOOR_2 + 3, 0, x + 2, FLOOR_3 - 3, 3, mat.trim);
    frontW(x - 2, FLOOR_3 + 3, 0, x + 2, PLATE - 5, 3, mat.trim);
  }
  const porticoW = wallFrame(g, 'front', 164);
  const colXs = [80, 96, 112, 128, 144, 160];
  for (const cx of colXs) {
    steppedPier(porticoW, { center: cx, base: GRADE, spring: FLOOR_2 - 6, half: 3, stone: mat.trim, trim: mat.gold });
    g.box(cx - 2, FLOOR_2 + 2, 161, cx + 2, FLOOR_3 - 4, 165, mat.trim);
    g.box(cx - 2, FLOOR_3 + 2, 161, cx + 2, PLATE - 4, 165, mat.trim);
  }
  for (const ax of [88, 104, 120, 136, 152]) {
    archRing(porticoW, { center: ax, spring: FLOOR_2 - 6, radius: 5, thickness: 2, depth: 4, stone: mat.trim, joint: mat.stoneDark, key: mat.gold });
  }
  g.box(76, FLOOR_2 - 2, PLAN_D, 164, FLOOR_2 + 1, 167, mat.trim);
  g.box(76, FLOOR_3 - 2, PLAN_D, 164, FLOOR_3 + 1, 167, mat.trim);
  g.box(76, PLATE - 3, PLAN_D, 164, PLATE + 1, 167, mat.trim);
  for (const gy of [FLOOR_2 + 2, FLOOR_3 + 2]) {
    g.box(76, gy + 7, 164, 164, gy + 9, 166, mat.trim);
    for (let bx = 80; bx <= 160; bx += 8) {
      g.box(bx, gy, 164, bx + 1, gy + 7, 166, mat.stoneDark);
    }
  }
  for (let s = 0; s < 5; s += 1) {
    g.box(80 - s * 2, GRADE, 166 + s * 3, 160 + s * 2, GRADE + 4 - s, 168 + s * 3, mat.trim);
  }
  g.clearBox(PLAN_MID - 11, FLOOR_1 + 1, PLAN_D - 5, PLAN_MID + 11, FLOOR_1 + 33, PLAN_D + 5);
  archRing(frontW, { center: PLAN_MID, spring: FLOOR_1 + 22, radius: 11, thickness: 3, depth: 5, stone: mat.trim, joint: mat.stoneDark, key: mat.gold });

  // Sun-Crown Solar Wheel Pediment crowning front portico.
  for (let dx = -44; dx <= 44; dx += 1) {
    const ph = PLATE + 2 + Math.max(0, 24 - Math.round(Math.abs(dx) * 0.54));
    g.box(PLAN_MID + dx, PLATE + 2, 161, PLAN_MID + dx, ph, 165, mat.stone);
    g.box(PLAN_MID + dx, ph, 162, PLAN_MID + dx, ph + 2, 167, mat.trim);
  }
  g.box(PLAN_MID - 5, PLATE + 8, 165, PLAN_MID + 5, PLATE + 18, 167, mat.gold, 'forged_metal');
  g.box(PLAN_MID - 12, PLATE + 12, 165, PLAN_MID + 12, PLATE + 14, 167, mat.gold, 'forged_metal');
  g.box(PLAN_MID - 1, PLATE + 4, 165, PLAN_MID + 1, PLATE + 22, 167, mat.gold, 'forged_metal');

  addFlamePillar(g, 74, 176, GRADE, mat);
  addFlamePillar(g, 166, 176, GRADE, mat);

  // =========================================================================
  // 6. REAR FACADE: SEMICIRCULAR STATE APSE TERRACE, ESCORT ARCH & DOWNSPOUTS
  // =========================================================================
  for (const x of [56, 84, 156, 184]) {
    steppedPier(rearW, { center: x, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stone, trim: mat.trim });
    rearW(x - 2, FLOOR_2 + 3, 0, x + 2, FLOOR_3 - 3, 3, mat.trim);
    rearW(x - 2, FLOOR_3 + 3, 0, x + 2, PLATE - 5, 3, mat.trim);
  }
  // Faceted Polygonal State Council Apse Terrace projecting to z = 18.
  for (let z = 18; z <= PLAN_C; z += 2) {
    const t = Math.max(0, (PLAN_C - z) / 20);
    const halfW = Math.round(32 * (1 - t * 0.42));
    g.box(PLAN_MID - halfW, GRADE, z, PLAN_MID + halfW, FLOOR_3 + 2, Math.min(PLAN_C, z + 1), mat.stone);
    if (z > 22) {
      g.clearBox(PLAN_MID - halfW + 4, GRADE + 2, z, PLAN_MID + halfW - 4, FLOOR_3 - 3, Math.min(PLAN_C, z + 1));
    }
  }
  for (const [bx, bz] of [[88, 32], [102, 21], [120, 17], [138, 21], [152, 32]]) {
    g.box(bx - 3, 0, bz - 3, bx + 3, FLOOR_3 + 9, bz + 3, mat.trim);
  }
  // Royal Document Escort Stone Archway (x = 160..178, open pass-through).
  g.clearBox(161, FLOOR_1 + 1, PLAN_C - 5, 179, FLOOR_1 + 29, PLAN_C + 5);
  archRing(rearW, { center: 170, spring: FLOOR_1 + 20, radius: 9, thickness: 3, depth: 5, stone: mat.trim, joint: mat.stoneDark, key: mat.gold });
  g.box(157, GRADE, PLAN_C - 6, 160, GRADE + 10, PLAN_C - 3, mat.stoneDark);
  g.box(180, GRADE, PLAN_C - 6, 183, GRADE + 10, PLAN_C - 3, mat.stoneDark);

  for (const dx of [PLAN_A + 3, PLAN_B - 3]) {
    g.box(dx - 1, GRADE + 2, PLAN_C - 3, dx + 1, PLATE - 2, PLAN_C - 1, mat.iron, 'forged_metal');
    g.box(dx - 2, GRADE, PLAN_C - 5, dx + 2, GRADE + 2, PLAN_C - 1, mat.trim);
  }
  addWallLantern(g, 'rear', PLAN_C, 156, 36, mat);
  addWallLantern(g, 'rear', PLAN_C, 184, 36, mat);

  // =========================================================================
  // 7. LEFT & RIGHT FACADES: 3-STORY PILASTERS, ARCH WINDOWS & LANTERNS
  // =========================================================================
  for (const bz of [52, 76, 102, 124]) {
    steppedPier(leftW, { center: bz, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stone, trim: mat.trim });
    leftW(bz - 2, FLOOR_2 + 3, 0, bz + 2, FLOOR_3 - 3, 3, mat.trim);
    leftW(bz - 2, FLOOR_3 + 3, 0, bz + 2, PLATE - 5, 3, mat.trim);
    steppedPier(rightW, { center: bz, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stone, trim: mat.trim });
    rightW(bz - 2, FLOOR_2 + 3, 0, bz + 2, FLOOR_3 - 3, 3, mat.trim);
    rightW(bz - 2, FLOOR_3 + 3, 0, bz + 2, PLATE - 5, 3, mat.trim);
  }
  addWallLantern(g, 'left', PLAN_A, 64, 38, mat);
  addWallLantern(g, 'left', PLAN_A, 112, 38, mat);
  addWallLantern(g, 'right', PLAN_B, 64, 38, mat);
  addWallLantern(g, 'right', PLAN_B, 112, 38, mat);

  // =========================================================================
  // 8. MAIN HIPPED SLATE ROOF + GRAND CENTRAL GILDED SUN-CROWN DOME
  // =========================================================================
  lockRoof(g, {
    x0: PLAN_A,
    x1: PLAN_B,
    z0: PLAN_C,
    z1: PLAN_D,
    plate: PLATE,
    rise: 24,
    hip: true,
    kick: 0,
    sag: 0,
    cover: mat.roofSlate,
    wall: mat.stone,
    over: 5,
  });
  // Central Octagonal Rotunda Drum (gy = 134..164) + Grand Gilded Sun-Crown Dome (gy = 164..200)!
  const domeZ = 89;
  for (let dz = -24; dz <= 24; dz += 1) {
    const span = Math.min(24, 24 + 10 - Math.abs(dz));
    g.box(PLAN_MID - span, PLATE, domeZ + dz, PLAN_MID + span, 164, domeZ + dz, mat.stone);
    g.box(PLAN_MID - span - 1, 162, domeZ + dz, PLAN_MID + span + 1, 164, domeZ + dz, mat.trim);
  }
  buildRibbedGoldDome(g, PLAN_MID, domeZ, 165, 24, 34, mat);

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

  // Front windows across all 3 stories (8 panes).
  for (const wx of [74, 166]) {
    carveImperialArchWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 10, 5, 20, mat, glassPanes, local);
    carveImperialArchWindow(g, 'front', PLAN_D, wx, FLOOR_2 + 8, 5, 20, mat, glassPanes, local);
    carveImperialArchWindow(g, 'front', PLAN_D, wx, FLOOR_3 + 8, 5, 20, mat, glassPanes, local);
  }
  carveImperialArchWindow(g, 'front', PLAN_D, PLAN_MID, FLOOR_2 + 8, 6, 20, mat, glassPanes, local);
  carveImperialArchWindow(g, 'front', PLAN_D, PLAN_MID, FLOOR_3 + 8, 6, 20, mat, glassPanes, local);

  // Rear windows across flanks & apse (7 panes).
  carveImperialArchWindow(g, 'rear', PLAN_C, 70, FLOOR_1 + 10, 5, 20, mat, glassPanes, local);
  carveImperialArchWindow(g, 'rear', PLAN_C, 70, FLOOR_2 + 8, 5, 20, mat, glassPanes, local);
  carveImperialArchWindow(g, 'rear', PLAN_C, 70, FLOOR_3 + 8, 5, 20, mat, glassPanes, local);
  carveImperialArchWindow(g, 'rear', PLAN_C, 170, FLOOR_2 + 8, 5, 20, mat, glassPanes, local);
  carveImperialArchWindow(g, 'rear', PLAN_C, 170, FLOOR_3 + 8, 5, 20, mat, glassPanes, local);
  carveImperialArchWindow(g, 'rear', 18, PLAN_MID, FLOOR_1 + 10, 5, 20, mat, glassPanes, local);
  carveImperialArchWindow(g, 'rear', 18, PLAN_MID, FLOOR_2 + 8, 5, 20, mat, glassPanes, local);

  // Left & Right 3-story tall arched windows (12 panes).
  for (const wz of [64, 89]) {
    carveImperialArchWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 10, 5, 20, mat, glassPanes, local);
    carveImperialArchWindow(g, 'left', PLAN_A, wz, FLOOR_2 + 8, 5, 20, mat, glassPanes, local);
    carveImperialArchWindow(g, 'left', PLAN_A, wz, FLOOR_3 + 8, 5, 20, mat, glassPanes, local);
    carveImperialArchWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 10, 5, 20, mat, glassPanes, local);
    carveImperialArchWindow(g, 'right', PLAN_B, wz, FLOOR_2 + 8, 5, 20, mat, glassPanes, local);
    carveImperialArchWindow(g, 'right', PLAN_B, wz, FLOOR_3 + 8, 5, 20, mat, glassPanes, local);
  }

  // Front & rear roof dormers (4 panes -> total 31 glassPanes >= 24).
  addDormer(g, 76, PLAN_D - 8, PLATE + 5, mat, glassPanes, local, 1);
  addDormer(g, 164, PLAN_D - 8, PLATE + 5, mat, glassPanes, local, 1);
  addDormer(g, 76, PLAN_C + 8, PLATE + 5, mat, glassPanes, local, -1);
  addDormer(g, 164, PLAN_C + 8, PLATE + 5, mat, glassPanes, local, -1);

  // 8 Ceremonial Imperial Sun-Crown Banners (`clothParts >= 6`).
  for (const bx of [80, 96, 112, 128, 144, 160]) {
    clothParts.push({
      position: local(bx, 110, 167),
      size: [0.75, 2.3],
      tint: bx === 112 || bx === 128 ? 0xd4a432 : 0x992622,
      pin: 'top',
      amplitude: 0.06,
    });
  }
  clothParts.push({
    position: local(PLAN_A - 4, 116, 89),
    size: [0.75, 2.1],
    tint: 0xd4a432,
    rotationY: Math.PI * 0.5,
    pin: 'top',
    amplitude: 0.06,
  });
  clothParts.push({
    position: local(PLAN_B + 4, 116, 89),
    size: [0.75, 2.1],
    tint: 0xd4a432,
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
    colonnadeFootings: true,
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

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":7.4297},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":6.5297},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":7.4297},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.5668,"y":0,"z":-0.252},"yaw":3.1416},"contactLocal":{"position":{"x":-1.5668,"y":0,"z":-1.002},"yaw":3.1416},"exitLocal":{"position":{"x":-1.5668,"y":0,"z":-0.252},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.5668,"y":0,"z":1.3512},"yaw":3.1416},"contactLocal":{"position":{"x":1.5668,"y":0,"z":0.6012},"yaw":3.1416},"exitLocal":{"position":{"x":1.5668,"y":0,"z":1.3512},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":1.1191,"y":0.85,"z":-0.302},"yaw":3.1416},"contactLocal":{"position":{"x":1.1191,"y":0.85,"z":-1.002},"yaw":3.1416},"exitLocal":{"position":{"x":1.1191,"y":0.85,"z":-0.302},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,6.5297]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.5668,0,-1.002],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.5668,0,0.6012]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[1.1191,0.85,-1.002]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[15.7218,17.8313,14.1594],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.1754,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.7217,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.1754,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.7217,"z":0,"hx":2.9486,"hz":5.0766,"floorY":0,"ceiling":3.1},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":2.9886,"z":0,"hx":2.6818,"hz":5.0766,"floorY":0,"ceiling":3.1},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-2.7217,"z":0,"hx":2.9486,"hz":5.0766,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":2.9886,"z":0,"hx":2.6818,"hz":5.0766,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.2474,0,0],[1.6477,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-1.2474,3.25,0],[1.6477,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.7217,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[2.9886,0,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-2.7217,3.25,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[2.9886,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-3.1754,"z":0,"hx":2.4949,"hz":5.0766,"floorY":0,"ceiling":3.1},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":2.535,"z":0,"hx":3.1354,"hz":5.0766,"floorY":0,"ceiling":3.1},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-3.1754,"z":0,"hx":2.4949,"hz":5.0766,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":2.535,"z":0,"hx":3.1354,"hz":5.0766,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.9279,0,0],[0.9673,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-1.9279,3.25,0],[0.9673,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-3.1754,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[2.535,0,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-3.1754,3.25,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[2.535,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
