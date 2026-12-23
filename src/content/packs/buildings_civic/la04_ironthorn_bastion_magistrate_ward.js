import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_ironthorn_bastion_magistrate_ward';

const VS = 1 / 16; // 0.0625m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const FLOOR_2 = 68; // +3.375m
const PLATE = 120; // +6.625m

const PLAN_A = 34;
const PLAN_B = 190;
const PLAN_C = 34;
const PLAN_D = 144;
const PLAN_MID = 112;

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
    (PLATE - FLOOR_2) * VS,
  ]),
  door: Object.freeze({
    face: 'front',
    x: PLAN_MID,
    y: GRADE,
    z: PLAN_D,
    widthMeters: 24 * VS,
    heightMeters: 34 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'magistrate_arraignment_hall',
      name: '一层审讯立案大厅与典狱值守廊',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR_2 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'magistrate_office_archives',
      name: '二层治安官署与卷宗档案厅',
      story: 2,
      floorY: (FLOOR_2 - FLOOR_1) * VS,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'ironthorn_bastion_magistrate_ward',
  category: 'building',
  stories: 2,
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

function carveBarredArchWindow(g, face, plane, uCenter, yBase, halfW, height, mat, glassList, localFn) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = wallFrame(g, face, plane);
  const pt = (u, v, d) => (side ? [plane + sign * d, v, u] : [u, v, plane + sign * d]);

  // Clear deep through-wall opening.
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
  // Semicircular arch head cutout + protruding stone hood.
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
  // Keystone cap at arch crown.
  stamp(uCenter - 1, yBase + height, 0, uCenter + 1, yBase + height + 2, 4, mat.trim);

  // Heavy sill ledge & recessed stone jambs.
  stamp(uCenter - halfW - 2, yBase - 2, -2, uCenter + halfW + 2, yBase - 1, 3, mat.trim);
  stamp(uCenter - halfW - 1, yBase, -3, uCenter - halfW - 1, yBase + rectH, 2, mat.stoneDark);
  stamp(uCenter + halfW + 1, yBase, -3, uCenter + halfW + 1, yBase + rectH, 2, mat.stoneDark);

  // Recessed warm emissive window backing behind grille (d=-2)
  stamp(uCenter - halfW + 1, yBase + 1, -2, uCenter + halfW - 1, yBase + rectH, -2, 0xffd27a, 'emissive_lamp');
  // Forged-iron security grille bars in front of glass pane.
  for (let bu = -halfW + 2; bu <= halfW - 2; bu += 3) {
    stamp(uCenter + bu, yBase, 0, uCenter + bu, yBase + rectH + Math.floor(halfW * 0.5), 0, mat.iron, 'forged_metal');
  }
  const midY = yBase + Math.floor(rectH * 0.5);
  stamp(uCenter - halfW, midY, 0, uCenter + halfW, midY, 0, mat.iron, 'forged_metal');

  const gp = pt(uCenter, yBase + height * 0.48, -2);
  glassList.push({
    position: localFn(gp[0], gp[1], gp[2]),
    size: [(halfW * 2 + 1) * VS, (height + 1) * VS],
    rotationY: side ? Math.PI * 0.5 : 0,
    tint: 0x8ea8b8,
  });
}

function addLantern(g, face, plane, u, y, mat) {
  const stamp = wallFrame(g, face, plane);
  stamp(u, y + 3, 1, u, y + 4, 4, mat.iron, 'forged_metal');
  stamp(u - 1, y, 3, u + 1, y + 2, 5, mat.lampGlow, 'emissive_lamp');
  stamp(u - 1, y + 3, 3, u + 1, y + 3, 5, mat.iron, 'forged_metal');
  stamp(u - 1, y - 1, 3, u + 1, y - 1, 5, mat.iron, 'forged_metal');
}

function buildInteriorStair(g, x0, x1, zStart, zEnd, yFrom, yTo, mat) {
  const steps = Math.max(10, Math.floor((yTo - yFrom) / 2));
  const dir = zEnd >= zStart ? 1 : -1;
  const spanZ = Math.abs(zEnd - zStart);
  for (let i = 0; i < steps; i += 1) {
    const za = Math.round(zStart + dir * spanZ * (i / steps));
    const zb = Math.round(zStart + dir * spanZ * ((i + 1) / steps));
    const yTop = yFrom + Math.round((yTo - yFrom) * ((i + 1) / steps));
    g.box(x0, Math.max(yFrom, yTop - 3), Math.min(za, zb), x1, yTop, Math.max(za, zb), mat.stone);
  }
}

function fillOctagonLayer(g, cx, cz, y0, y1, radius, color, matKey = 1) {
  const cut = Math.floor(radius * 0.42);
  for (let dz = -radius; dz <= radius; dz += 1) {
    const span = Math.min(radius, radius + cut - Math.abs(dz));
    if (span >= 0) {
      g.box(cx - span, y0, cz + dz, cx + span, y1, cz + dz, color, matKey);
    }
  }
}

function clearOctagonLayer(g, cx, cz, y0, y1, radius) {
  const cut = Math.floor(radius * 0.42);
  for (let dz = -radius; dz <= radius; dz += 1) {
    const span = Math.min(radius, radius + cut - Math.abs(dz));
    if (span >= 0) {
      g.clearBox(cx - span, y0, cz + dz, cx + span, y1, cz + dz);
    }
  }
}

function buildOctagonalBastionTurret(g, cx, cz, mat) {
  // Deep solid foundation footing down to gy = 0 + sloped skirt.
  fillOctagonLayer(g, cx, cz, 0, GRADE, 18, mat.plinth);
  fillOctagonLayer(g, cx, cz, 0, 7, 21, mat.stoneDark);

  // Main octagonal turret masonry shaft (gy = 14..136).
  fillOctagonLayer(g, cx, cz, GRADE, 136, 16, mat.stone);
  clearOctagonLayer(g, cx, cz, GRADE + 1, 132, 12);

  // Stepped masonry belt courses & machicolation corbel ring.
  for (const ty of [GRADE + 2, 42, FLOOR_2, 94, PLATE, 134]) {
    fillOctagonLayer(g, cx, cz, ty - 1, ty + 1, 17, mat.trim);
  }
  // Crenellated turret parapet merlons + ironthorn spikes (gy = 136..148).
  fillOctagonLayer(g, cx, cz, 136, 146, 17, mat.stoneDark);
  clearOctagonLayer(g, cx, cz, 136, 148, 13);
  for (let k = 0; k < 8; k += 1) {
    const ang = (k * Math.PI) / 4;
    const mx = cx + Math.round(Math.cos(ang) * 15);
    const mz = cz + Math.round(Math.sin(ang) * 15);
    g.clearBox(mx - 2, 142, mz - 2, mx + 2, 148, mz + 2);
    const sx = cx + Math.round(Math.cos(ang + Math.PI / 8) * 15);
    const sz = cz + Math.round(Math.sin(ang + Math.PI / 8) * 15);
    g.box(sx, 146, sz, sx, 151, sz, mat.iron, 'forged_metal');
  }

  // Steep Octagonal Slate Cap (gy = 144..180) + Forged-Iron Thorn Finial.
  for (let dy = 0; dy <= 34; dy += 1) {
    const r = Math.max(1, Math.round(14 - dy * 0.39));
    fillOctagonLayer(g, cx, cz, 144 + dy, 144 + dy, r, mat.roofSlate);
  }
  g.box(cx - 1, 178, cz - 1, cx + 1, 187, cz + 1, mat.iron, 'forged_metal');
  g.box(cx - 3, 182, cz, cx + 3, 182, cz, mat.bronze, 'forged_metal');
  g.box(cx, 182, cz - 3, cx, 182, cz + 3, mat.bronze, 'forged_metal');
}

function addDormer(g, cx, zFront, yBase, mat, glassList, localFn, facingSign) {
  const zBack = zFront - facingSign * 14;
  const zMin = Math.min(zFront, zBack);
  const zMax = Math.max(zFront, zBack);
  g.box(cx - 8, yBase, zMin, cx - 7, yBase + 16, zMax, mat.stone);
  g.box(cx + 7, yBase, zMin, cx + 8, yBase + 16, zMax, mat.stone);
  g.box(cx - 8, yBase, zFront, cx + 8, yBase + 16, zFront + facingSign, mat.trim);
  g.clearBox(cx - 5, yBase + 3, zFront - facingSign * 2, cx + 5, yBase + 13, zFront + facingSign * 2);
  g.box(cx, yBase + 3, zFront, cx, yBase + 13, zFront, mat.iron, 'forged_metal');
  for (let dx = -10; dx <= 10; dx += 1) {
    const ry = yBase + 16 + Math.max(0, 10 - Math.abs(dx));
    g.box(cx + dx, ry, zMin - 1, cx + dx, ry + 1, zMax + 2, mat.roofSlate);
  }
  glassList.push({
    position: localFn(cx, yBase + 8, zFront),
    size: [11 * VS, 11 * VS],
    rotationY: 0,
    tint: 0x8ea8b8,
  });
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(224, 196, 188, VS);

  const mat = {
    plinth: paint('ashlar', 0x4f5257, { courseH: 14, blockW: 32, mortar: false, variance: 0.02 }),
    stone: paint('ashlar', 0x8b8e92, { courseH: 14, blockW: 32, mortar: false, variance: 0.02 }),
    stoneDark: paint('ashlar', 0x62666c, { courseH: 14, blockW: 32, mortar: false, variance: 0.02 }),
    trim: paint('ashlar', 0xbab7ae, { courseH: 14, blockW: 32, mortar: false, variance: 0.015 }),
    floorStone: paint('tile', 0x7a7c7e, { courseH: 12, blockW: 24, mortar: false, variance: 0.015 }),
    floorWood: paint('timber', 0x6b4b32, { plankW: 12, plankLen: 48, variance: 0.015 }),
    timberDark: paint('timber', 0x3e2a1d, { plankW: 12, plankLen: 48, variance: 0.015 }),
    roofSlate: paint('tile', 0x2c3947, { courseH: 12, blockW: 26, mortar: false, variance: 0.02 }),
    iron: paint('metal', 0x2a2d33),
    bronze: paint('metal', 0xc2933c),
    lampGlow: shadeColorHex(0xffcb74, 1.0),
  };

  // =========================================================================
  // 1. DEEP SOLID GRANITE FOUNDATION (gy = 0..14) + SLOPED SKIRT
  // =========================================================================
  g.box(PLAN_A - 2, 0, PLAN_C - 2, PLAN_B + 2, GRADE, PLAN_D + 2, mat.plinth);
  g.box(PLAN_A - 6, 0, PLAN_C - 6, PLAN_B + 6, 7, PLAN_D + 6, mat.stoneDark);
  // Front judicial portico & steps solid footing to gy = 0.
  g.box(82, 0, PLAN_D, 142, GRADE, 174, mat.plinth);
  g.box(78, 0, PLAN_D, 146, 6, 177, mat.stoneDark);
  // Rear chimney & buttress solid footings to gy = 0.
  g.box(102, 0, 22, 122, GRADE, PLAN_C, mat.plinth);

  // =========================================================================
  // 2. MAIN 2-STORY FORTRESS SHELL & REAL WALKABLE INTERIOR
  // =========================================================================
  g.box(PLAN_A, FLOOR_1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.stone);
  // Hollow out Story 1 & Story 2 (wall thickness = 4 voxels).
  g.clearBox(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_2 - 3, PLAN_D - 4);
  g.clearBox(PLAN_A + 4, FLOOR_2 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 3, PLAN_D - 4);

  // Floor slabs (flagstone 1F, heavy timber 2F).
  g.box(PLAN_A + 4, FLOOR_1, PLAN_C + 4, PLAN_B - 4, FLOOR_1, PLAN_D - 4, mat.floorStone);
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood);

  // Interior structural stone columns on both stories + timber ceiling beams.
  for (const cx of [80, 144]) {
    for (const cz of [64, 114]) {
      g.box(cx - 2, FLOOR_1 + 1, cz - 2, cx + 2, FLOOR_2 - 3, cz + 2, mat.stoneDark);
      g.box(cx - 2, FLOOR_2 + 1, cz - 2, cx + 2, PLATE - 3, cz + 2, mat.stoneDark);
    }
  }
  for (let bx = PLAN_A + 16; bx <= PLAN_B - 16; bx += 22) {
    g.box(bx - 1, FLOOR_2 - 3, PLAN_C + 4, bx + 1, FLOOR_2 - 2, PLAN_D - 4, mat.timberDark);
    g.box(bx - 1, PLATE - 3, PLAN_C + 4, bx + 1, PLATE - 2, PLAN_D - 4, mat.timberDark);
  }
  // Walkable interior stone staircase connecting Story 1 -> Story 2 along west bay.
  g.clearBox(46, FLOOR_2 - 2, 54, 62, FLOOR_2, 108);
  buildInteriorStair(g, 47, 60, 104, 58, FLOOR_1 + 1, FLOOR_2, mat);

  // =========================================================================
  // 3. CONTINUOUS HORIZONTAL BELT COURSES, CORBELS & CRENELLATED PARAPET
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
    // Heavy chamfered plinth water-table.
    w(u0 - 1, GRADE, 0, u1 + 1, GRADE + 4, 3, mat.trim);
    w(u0, GRADE + 5, 0, u1, GRADE + 6, 2, mat.stoneDark);
    // Story 1 mid-stringcourse.
    w(u0, 40, 0, u1, 42, 2, mat.trim);
    // Inter-story corbeled belt course (Story 1 -> Story 2).
    w(u0 - 1, FLOOR_2 - 2, 0, u1 + 1, FLOOR_2 + 2, 4, mat.trim);
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      w(u - 1, FLOOR_2 - 6, 1, u + 1, FLOOR_2 - 3, 3, mat.stoneDark);
    }
    // Story 2 mid-stringcourse.
    w(u0, 94, 0, u1, 96, 2, mat.trim);
    // Machicolated eaves cornice + crenellated parapet battlements above plate!
    w(u0 - 1, PLATE - 4, 0, u1 + 1, PLATE + 1, 4, mat.trim);
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      w(u - 1, PLATE - 8, 1, u + 1, PLATE - 5, 4, mat.stoneDark);
    }
    // Crenellated merlons + wrought-iron thorn spikes along parapet.
    for (let u = u0 + 2; u <= u1 - 6; u += 10) {
      w(u, PLATE + 2, 0, u + 5, PLATE + 9, 3, mat.stoneDark);
      w(u + 2, PLATE + 10, 1, u + 3, PLATE + 13, 2, mat.iron, 'forged_metal');
    }
  }

  // =========================================================================
  // 4. TWIN FRONT OCTAGONAL BASTION TURRETS (LEFT & RIGHT)
  // =========================================================================
  buildOctagonalBastionTurret(g, PLAN_A, PLAN_D, mat);
  buildOctagonalBastionTurret(g, PLAN_B, PLAN_D, mat);

  // =========================================================================
  // 5. FRONT FACADE: JUDICIAL ARCHWAY PORTAL, IRONTHORN PORTCULLIS & SCALES GABLE
  // =========================================================================
  for (const x of [62, 88, 136, 162]) {
    steppedPier(frontW, { center: x, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stone, trim: mat.trim });
    frontW(x - 2, FLOOR_2 + 3, 0, x + 2, PLATE - 5, 3, mat.trim);
  }
  // Projecting heavy judicial gatehouse portico (z = 144..158, x = 86..138).
  g.box(86, GRADE, PLAN_D, 138, FLOOR_2 + 2, 158, mat.stone);
  g.clearBox(PLAN_MID - 12, FLOOR_1 + 1, PLAN_D - 5, PLAN_MID + 12, FLOOR_1 + 35, 162);
  const porticoW = wallFrame(g, 'front', 158);
  steppedPier(porticoW, { center: 94, base: GRADE, spring: FLOOR_1 + 26, half: 3, stone: mat.stone, trim: mat.trim });
  steppedPier(porticoW, { center: 130, base: GRADE, spring: FLOOR_1 + 26, half: 3, stone: mat.stone, trim: mat.trim });
  archRing(porticoW, { center: PLAN_MID, spring: FLOOR_1 + 24, radius: 12, thickness: 4, depth: 5, stone: mat.stone, joint: mat.stoneDark, key: mat.trim });
  // Raised forged-iron portcullis teeth at top of archway (leaving doorway open & walkable).
  for (let px = PLAN_MID - 9; px <= PLAN_MID + 9; px += 3) {
    g.box(px, FLOOR_1 + 30, 154, px, FLOOR_1 + 35, 155, mat.iron, 'forged_metal');
  }
  g.box(PLAN_MID - 11, FLOOR_1 + 33, 154, PLAN_MID + 11, FLOOR_1 + 34, 155, mat.iron, 'forged_metal');
  // Judicial entrance steps.
  for (let s = 0; s < 4; s += 1) {
    g.box(94 - s * 2, GRADE, 160 + s * 3, 130 + s * 2, GRADE + 3 - s, 162 + s * 3, mat.trim);
  }
  // Front Scales-of-Justice Wrought-Iron Gable Pediment (x = 94..130, y = 120..154).
  for (let dx = -18; dx <= 18; dx += 1) {
    const gh = 122 + Math.max(0, 30 - Math.round(Math.abs(dx) * 1.55));
    g.box(PLAN_MID + dx, 121, PLAN_D - 1, PLAN_MID + dx, gh, PLAN_D + 3, mat.stone);
    g.box(PLAN_MID + dx, gh, PLAN_D, PLAN_MID + dx, gh + 2, PLAN_D + 4, mat.trim);
  }
  // Wrought-iron & bronze Scales of Justice emblem centered on front gable.
  g.box(PLAN_MID - 1, 126, PLAN_D + 4, PLAN_MID + 1, 146, PLAN_D + 5, mat.iron, 'forged_metal');
  g.box(PLAN_MID - 11, 142, PLAN_D + 4, PLAN_MID + 11, 143, PLAN_D + 5, mat.bronze, 'forged_metal');
  for (const sx of [-9, 9]) {
    g.box(PLAN_MID + sx, 134, PLAN_D + 4, PLAN_MID + sx, 141, PLAN_D + 5, mat.iron, 'forged_metal');
    g.box(PLAN_MID + sx - 3, 132, PLAN_D + 4, PLAN_MID + sx + 3, 134, PLAN_D + 6, mat.bronze, 'forged_metal');
  }

  // Banner iron crossbars on front facade & bastion turrets.
  for (const bx of [62, 88, 136, 162]) {
    g.box(bx - 4, 114, PLAN_D + 4, bx + 4, 115, PLAN_D + 8, mat.iron, 'forged_metal');
  }
  addLantern(g, 'front', 158, 96, 36, mat);
  addLantern(g, 'front', 158, 128, 36, mat);
  addLantern(g, 'front', PLAN_D, 75, 42, mat);
  addLantern(g, 'front', PLAN_D, 149, 42, mat);

  // =========================================================================
  // 6. REAR FACADE: PRISONER ESCORT GATE, STEPPED BUTTRESSES, CANTILEVERED
  //    GUARD BARTIZAN, TRUE HOLLOW CHIMNEY FLUE & IRON DOWNSPOUTS
  // =========================================================================
  for (const x of [48, 86, 138, 178]) {
    steppedPier(rearW, { center: x, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stone, trim: mat.trim });
    rearW(x - 2, FLOOR_2 + 3, 0, x + 2, PLATE - 5, 3, mat.trim);
  }
  // Prisoner Escort Heavy Gate (x = 148..168, open pass-through).
  g.clearBox(149, FLOOR_1 + 1, PLAN_C - 5, 167, FLOOR_1 + 30, PLAN_C + 5);
  archRing(rearW, { center: 158, spring: FLOOR_1 + 21, radius: 9, thickness: 3, depth: 5, stone: mat.stone, joint: mat.stoneDark, key: mat.trim });
  g.box(144, GRADE, PLAN_C - 6, 147, GRADE + 11, PLAN_C - 3, mat.stoneDark);
  g.box(169, GRADE, PLAN_C - 6, 172, GRADE + 11, PLAN_C - 3, mat.stoneDark);

  // Cantilevered Guard Watch Bartizan on Story 2 Rear-West (x = 54..80, z = 18..34).
  for (let k = 0; k < 8; k += 1) {
    g.box(56 + Math.floor(k * 0.5), FLOOR_2 - 12 + k, PLAN_C - 2 - k * 2, 78 - Math.floor(k * 0.5), FLOOR_2 - 11 + k, PLAN_C, mat.trim);
  }
  g.box(54, FLOOR_2 - 4, 18, 80, PLATE + 8, PLAN_C + 1, mat.stone);
  g.clearBox(58, FLOOR_2, 22, 76, PLATE + 4, PLAN_C + 4);
  g.box(53, PLATE + 6, 17, 81, PLATE + 9, PLAN_C + 1, mat.trim);
  // Bartizan pitched slate hood.
  for (let dy = 0; dy <= 14; dy += 1) {
    const r = Math.max(0, 14 - dy);
    g.box(67 - r, PLATE + 10 + dy, 17 + Math.floor(dy * 0.6), 67 + r, PLATE + 10 + dy, PLAN_C + 1, mat.roofSlate);
  }

  // Rear Stone Hearth & Chimney Stack (gy = 0..182) with TRUE HOLLOW FLUE (zero fake fire).
  g.box(103, GRADE, 23, 121, 180, PLAN_C + 1, mat.stoneDark);
  g.box(101, 176, 21, 123, 178, PLAN_C + 2, mat.trim);
  g.box(102, 179, 22, 122, 182, PLAN_C + 1, mat.stone);
  g.clearBox(107, FLOOR_1 + 2, 26, 117, FLOOR_1 + 20, PLAN_C + 5);
  g.clearBox(109, FLOOR_1 + 16, 27, 115, 184, 31);

  // Forged-iron drainage downspouts on both rear corners down to stone splash blocks.
  for (const dx of [PLAN_A + 3, PLAN_B - 3]) {
    g.box(dx - 1, GRADE + 2, PLAN_C - 3, dx + 1, PLATE - 2, PLAN_C - 1, mat.iron, 'forged_metal');
    g.box(dx - 2, PLATE - 3, PLAN_C - 4, dx + 2, PLATE, PLAN_C - 1, mat.iron, 'forged_metal');
    g.box(dx - 2, GRADE, PLAN_C - 5, dx + 2, GRADE + 2, PLAN_C - 1, mat.trim);
  }
  addLantern(g, 'rear', PLAN_C, 144, 38, mat);
  addLantern(g, 'rear', PLAN_C, 172, 38, mat);

  // =========================================================================
  // 7. LEFT & RIGHT FACADES: STEPPED PILASTERS & BARRED ARCH WINDOWS
  // =========================================================================
  for (const bz of [48, 76, 104, 124]) {
    steppedPier(leftW, { center: bz, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stone, trim: mat.trim });
    leftW(bz - 2, FLOOR_2 + 3, 0, bz + 2, PLATE - 5, 3, mat.trim);
    steppedPier(rightW, { center: bz, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stone, trim: mat.trim });
    rightW(bz - 2, FLOOR_2 + 3, 0, bz + 2, PLATE - 5, 3, mat.trim);
  }
  addLantern(g, 'left', PLAN_A, 62, 42, mat);
  addLantern(g, 'left', PLAN_A, 114, 42, mat);
  addLantern(g, 'right', PLAN_B, 62, 42, mat);
  addLantern(g, 'right', PLAN_B, 114, 42, mat);

  // =========================================================================
  // 8. MAIN PITCHED SLATE ROOF, RIDGE IRON CRESTING & FLUE CLEARANCE
  // =========================================================================
  lockRoof(g, {
    x0: PLAN_A + 2,
    x1: PLAN_B - 2,
    z0: PLAN_C + 2,
    z1: PLAN_D - 2,
    plate: PLATE + 2,
    rise: 48,
    hip: false,
    kick: 2,
    sag: 0,
    cover: mat.roofSlate,
    wall: mat.stone,
    over: 5,
  });
  g.box(PLAN_A, PLATE + 50, 88, PLAN_B, PLATE + 54, 90, mat.iron, 'forged_metal');
  for (let fx = PLAN_A + 10; fx <= PLAN_B - 10; fx += 20) {
    g.box(fx, PLATE + 54, 89, fx, PLATE + 60, 89, mat.iron, 'forged_metal');
  }
  // Keep rear chimney flue 100% unobstructed through roof slope.
  g.clearBox(109, FLOOR_1 + 16, 27, 115, 184, 31);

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

  // Front barred arch windows (Story 1 & Story 2).
  for (const wx of [75, 149]) {
    carveBarredArchWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 12, 5, 22, mat, glassPanes, local);
    carveBarredArchWindow(g, 'front', PLAN_D, wx, FLOOR_2 + 10, 5, 24, mat, glassPanes, local);
  }
  carveBarredArchWindow(g, 'front', PLAN_D, PLAN_MID, FLOOR_2 + 10, 6, 24, mat, glassPanes, local);

  // Rear barred arch windows (Story 1 & Story 2 + bartizan window).
  carveBarredArchWindow(g, 'rear', PLAN_C, 67, FLOOR_1 + 12, 5, 22, mat, glassPanes, local);
  carveBarredArchWindow(g, 'rear', 18, 67, FLOOR_2 + 12, 5, 20, mat, glassPanes, local);
  carveBarredArchWindow(g, 'rear', PLAN_C, 158, FLOOR_2 + 10, 5, 24, mat, glassPanes, local);

  // Left & Right barred arch windows (Story 1 & Story 2 -> 8 panes).
  for (const wz of [62, 90]) {
    carveBarredArchWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 12, 5, 22, mat, glassPanes, local);
    carveBarredArchWindow(g, 'left', PLAN_A, wz, FLOOR_2 + 10, 5, 24, mat, glassPanes, local);
    carveBarredArchWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 12, 5, 22, mat, glassPanes, local);
    carveBarredArchWindow(g, 'right', PLAN_B, wz, FLOOR_2 + 10, 5, 24, mat, glassPanes, local);
  }

  // Front & rear roof dormers with true glass panes (4 panes -> total 20 glassPanes >= 16).
  addDormer(g, 74, PLAN_D - 8, PLATE + 8, mat, glassPanes, local, 1);
  addDormer(g, 150, PLAN_D - 8, PLATE + 8, mat, glassPanes, local, 1);
  addDormer(g, 74, PLAN_C + 8, PLATE + 8, mat, glassPanes, local, -1);
  addDormer(g, 150, PLAN_C + 8, PLATE + 8, mat, glassPanes, local, -1);

  // 6 Wind-Driven Ironthorn Magistrate Ward Banners (`clothParts >= 4`).
  for (const bx of [62, 88, 136, 162]) {
    clothParts.push({
      position: local(bx, 100, PLAN_D + 7),
      size: [0.65, 1.9],
      tint: bx === 88 || bx === 136 ? 0x2a3b52 : 0x7d2624,
      pin: 'top',
      amplitude: 0.06,
    });
  }
  clothParts.push({
    position: local(PLAN_A - 4, 102, 76),
    size: [0.6, 1.7],
    tint: 0x2a3b52,
    rotationY: Math.PI * 0.5,
    pin: 'top',
    amplitude: 0.06,
  });
  clothParts.push({
    position: local(PLAN_B + 4, 102, 76),
    size: [0.6, 1.7],
    tint: 0x2a3b52,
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
    bastionTurretFootings: true,
  });

  const shellSpec = Object.freeze({
    id,
    category: 'building',
    stories: 2,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.975},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.875},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.1194,"y":0.9,"z":0.085},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1194,"y":0.9,"z":-0.615},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1194,"y":0.9,"z":0.085},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.3059,"y":0,"z":-0.2225},"yaw":3.1416},"contactLocal":{"position":{"x":1.3059,"y":0,"z":-0.9225},"yaw":3.1416},"exitLocal":{"position":{"x":1.3059,"y":0,"z":-0.2225},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.975]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.1194,0.9,-0.615]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.3059,0,-0.9225],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.2376,12.55,11.05],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.6468,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.2686,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.6468,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.2686,"z":0,"hx":2.4577,"hz":3.895,"floorY":0,"ceiling":3.35},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.4977,"z":0,"hx":2.2286,"hz":3.895,"floorY":0,"ceiling":3.35},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.2686,"z":0,"hx":2.4577,"hz":3.895,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.4977,"z":0,"hx":2.2286,"hz":3.895,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.0398,0,0],[1.3834,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.0398,3.5,0],[1.3834,3.5,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.2686,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.4977,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.2686,3.5,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.4977,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.6468,"z":0,"hx":2.0795,"hz":3.895,"floorY":0,"ceiling":3.35},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.1196,"z":0,"hx":2.6068,"hz":3.895,"floorY":0,"ceiling":3.35},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.6468,"z":0,"hx":2.0795,"hz":3.895,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.1196,"z":0,"hx":2.6068,"hz":3.895,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.607,0,0],[0.8162,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.607,3.5,0],[0.8162,3.5,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.6468,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.1196,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.6468,3.5,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.1196,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
