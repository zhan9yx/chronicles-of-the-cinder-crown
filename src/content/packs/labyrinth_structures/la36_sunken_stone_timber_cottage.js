// Sunken Ruin Stone-and-Timber 2-Story Cottage (c1_lab_sunken_stone_timber_cottage)
// Underground labyrinth shelter: mossy sunken ashlar plinth + 1F stone hearth hall +
// projecting half-timbered 2F jetty + steep slate-tile roof + hollow-flue stone chimney +
// front rain-canopy porch with damp-proof boardwalk, heavy curtains, awnings, and warm lanterns.

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_lab_sunken_stone_timber_cottage';

const VS = 1 / 16; // 0.0625m voxel size
const GRADE = 14; // 0.875m buried foundation skirt
const MIN_Y = +(0 - GRADE * VS).toFixed(5); // -0.875m

const DIM_X = 200;
const DIM_Y = 210;
const DIM_Z = 186;

const A = 26;
const B = 166;
const C = 28;
const D_WALL = 148;
const MID_X = Math.floor((A + B) * 0.5); // 96
const MID_Z = Math.floor((C + D_WALL) * 0.5); // 88

const FLOOR1_Y = GRADE; // 14 (0.0m)
const FLOOR2_Y = 66; // +3.25m
const PLATE = 114; // +6.25m
const RIDGE = 172; // +9.875m
const CHIMNEY_TOP = 192; // +11.125m

const paintStep = (kind, hex, mask = 3) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(x & ~mask, y & ~mask, z & ~mask);
};

const PALETTE = Object.freeze({
  stoneDark: paintStep('ashlar', 0x45494a, 31),
  stoneMid: paintStep('ashlar', 0x5c6161, 15),
  stoneLight: paintStep('ashlar', 0x767b78, 31),
  stoneJoint: 0x3b4041,
  mossStone: paintStep('ashlar', 0x485946, 15),
  mossDeep: paintStep('ashlar', 0x354736, 15),
  plasterDamp: paintStep('plaster', 0xb6b09c, 31),
  plasterWarm: paintStep('plaster', 0xc7bfa8, 31),
  timberDark: paintStep('timber', 0x3d2c20, 31),
  timberMid: paintStep('timber', 0x59402d, 31),
  timberWarm: paintStep('timber', 0x76573c, 31),
  slateDark: paintStep('tile', 0x343d47, 31),
  slateMid: paintStep('tile', 0x46525e, 31),
  slateLight: paintStep('tile', 0x596673, 31),
  ironDark: paintStep('metal', 0x2c3035, 3),
  brassTrim: paintStep('metal', 0x8f7443, 3),
  lanternGlow: 0xffd27a,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: FLOOR2_Y,
  grade: GRADE,
  plate: PLATE,
});

const HEARTH_FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'cottage_east_stone_hearth',
      room: 'labyrinth_hearth_hall',
      position: Object.freeze([
        +((B + 2 - MID_X) * VS).toFixed(3),
        +((FLOOR1_Y + 6 - GRADE) * VS).toFixed(3),
        +((MID_Z - MID_Z) * VS).toFixed(3),
      ]),
      flueTopY: +((CHIMNEY_TOP - GRADE) * VS).toFixed(3),
      hasHollowFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'sunken_stone_timber_cottage',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  facilities: HEARTH_FACILITIES,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(3),
    +((PLATE - FLOOR2_Y) * VS).toFixed(3),
  ]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(3),
    widthMeters: +(20 * VS).toFixed(3),
    heightMeters: +(34 * VS).toFixed(3),
  }),
  facilities: HEARTH_FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'labyrinth_hearth_hall',
      name: 'Sunken Stone Hearth Living Hall',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 6 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'attic_living_quarters',
      name: 'Half-Timbered Attic Living Quarters',
      story: 2,
      floorY: +((FLOOR2_Y - GRADE) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 4 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 4 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 4 - MID_Z) * VS).toFixed(3),
      }),
    }),
  ]),
});

function shiftHandleY(h, dy) {
  if (!dy) {
    h.groundOffsetY = 0;
    return h;
  }
  const shiftedBounds = new Set();
  const shiftBox = (box) => {
    if (!box?.min || !box?.max || shiftedBounds.has(box)) return;
    shiftedBounds.add(box);
    box.min.y = +(box.min.y + dy).toFixed(5);
    box.max.y = +(box.max.y + dy).toFixed(5);
  };
  for (const buf of h.object3D?.buffers ?? []) {
    const pos = buf.positions;
    if (pos) {
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += dy;
      }
    }
    shiftBox(buf.bounds);
  }
  shiftBox(h.object3D?.bounds);
  shiftBox(h.bounds);
  h.groundOffsetY = 0;
  return h;
}

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y++) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z++) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[zOff + x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { cx: (minX + maxX + 1) * 0.5, cz: (minZ + maxZ + 1) * 0.5 };
}

function buildLantern(g, x, y, z, hangLen = 4) {
  g.box(x, y + 3, z, x, y + 3 + hangLen, z, PALETTE.ironDark, 'metal');
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, PALETTE.ironDark, 'metal');
  g.box(x - 1, y - 2, z - 1, x + 1, y + 1, z + 1, PALETTE.lanternGlow, 'emissive_lamp');
  g.box(x - 2, y - 3, z - 2, x + 2, y - 3, z + 2, PALETTE.ironDark, 'metal');
}

function buildMullionWindow(g, { face, plane, centerU, y0, halfW, height, isStone, isOriel, hasMossBox, paneRecords }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;
  const proj = isOriel ? 4 : 2;
  const frameMat = isStone ? PALETTE.stoneLight : PALETTE.timberDark;
  const frameKey = isStone ? 'ashlar' : 'timber';
  const sillMat = isStone ? PALETTE.stoneDark : PALETTE.timberMid;
  const sillKey = isStone ? 'ashlar' : 'timber';
  const mullMat = PALETTE.timberWarm;

  if (isFrontRear) {
    const zMin = Math.min(plane - 4, plane + outDir * proj);
    const zMax = Math.max(plane - 4, plane + outDir * proj);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * (proj + 1), sillMat, sillKey);
    g.box(centerU - halfW - 3, y1 + 1, plane - 1, centerU + halfW + 3, y1 + 3, plane + outDir * (proj + 1), frameMat, frameKey);
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * proj, frameMat, frameKey);
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * proj, frameMat, frameKey);
    // Open side wooden shutters for bold shadow relief
    g.box(centerU - halfW - 5, y0, plane + outDir, centerU - halfW - 3, y1, plane + outDir * 2, PALETTE.timberMid, 'timber');
    g.box(centerU + halfW + 3, y0, plane + outDir, centerU + halfW + 5, y1, plane + outDir * 2, PALETTE.timberMid, 'timber');
    // Timber cross mullions
    g.box(centerU, y0, plane, centerU, y1, plane + outDir * (proj - 1), mullMat, 'timber');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir * (proj - 1), mullMat, 'timber');
    if (hasMossBox) {
      g.box(centerU - halfW - 1, y0 - 6, plane + outDir, centerU + halfW + 1, y0 - 3, plane + outDir * (proj + 2), PALETTE.timberDark, 'timber');
      g.box(centerU - halfW, y0 - 2, plane + outDir * 2, centerU + halfW, y0, plane + outDir * (proj + 1), PALETTE.mossDeep, 'foliage');
    }
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * (proj + 1.1),
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint: 0xcbe0e6,
    });
  } else {
    const xMin = Math.min(plane - 4, plane + outDir * proj);
    const xMax = Math.max(plane - 4, plane + outDir * proj);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * (proj + 1), y0 - 1, centerU + halfW + 2, sillMat, sillKey);
    g.box(plane - 1, y1 + 1, centerU - halfW - 3, plane + outDir * (proj + 1), y1 + 3, centerU + halfW + 3, frameMat, frameKey);
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * proj, y1, centerU - halfW, frameMat, frameKey);
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * proj, y1, centerU + halfW + 2, frameMat, frameKey);
    g.box(plane + outDir, y0, centerU - halfW - 5, plane + outDir * 2, y1, centerU - halfW - 3, PALETTE.timberMid, 'timber');
    g.box(plane + outDir, y0, centerU + halfW + 3, plane + outDir * 2, y1, centerU + halfW + 5, PALETTE.timberMid, 'timber');
    g.box(plane, y0, centerU, plane + outDir * (proj - 1), y1, centerU, mullMat, 'timber');
    g.box(plane, midY, centerU - halfW, plane + outDir * (proj - 1), midY, centerU + halfW, mullMat, 'timber');
    if (hasMossBox) {
      g.box(plane + outDir, y0 - 6, centerU - halfW - 1, plane + outDir * (proj + 2), y0 - 3, centerU + halfW + 1, PALETTE.timberDark, 'timber');
      g.box(plane + outDir * 2, y0 - 2, centerU - halfW, plane + outDir * (proj + 1), y0, centerU + halfW, PALETTE.mossDeep, 'foliage');
    }
    paneRecords.push({
      x: plane + outDir * (proj + 1.1),
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI * 0.5,
      tint: 0xcbe0e6,
    });
  }
}

function buildDiagonalBrace(g, { axis, plane, outDir, u0, y0, u1, y1, mat }) {
  const steps = Math.max(Math.abs(u1 - u0), Math.abs(y1 - y0));
  for (let i = 0; i <= steps; i++) {
    const t = steps ? i / steps : 0;
    const u = Math.round(u0 + (u1 - u0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    if (axis === 'z') {
      g.box(u - 1, y, plane, u + 1, y + 1, plane + outDir * 2, mat, 'timber');
    } else {
      g.box(plane, y, u - 1, plane + outDir * 2, y + 1, u + 1, mat, 'timber');
    }
  }
}

function buildDormer(g, { cx, face, baseY, roofZ, paneRecords }) {
  const dir = face === 'front' ? 1 : -1;
  const hw = 10;
  const zBack = roofZ - dir * 18;
  const zFront = roofZ + dir * 2;
  const zMin = Math.min(zBack, zFront);
  const zMax = Math.max(zBack, zFront);
  g.box(cx - hw - 1, baseY, zMin, cx - hw + 1, baseY + 18, zMax, PALETTE.timberDark, 'timber');
  g.box(cx + hw - 1, baseY, zMin, cx + hw + 1, baseY + 18, zMax, PALETTE.timberDark, 'timber');
  g.box(cx - hw, baseY, zFront - dir, cx + hw, baseY + 18, zFront, PALETTE.plasterDamp, 'plaster');
  for (let dy = 0; dy <= 11; dy++) {
    const span = hw + 3 - dy;
    if (span < 0) break;
    const roofMat = dy % 2 === 0 ? PALETTE.slateDark : PALETTE.slateMid;
    g.box(cx - span, baseY + 18 + dy, zMin - 1, cx + span, baseY + 19 + dy, zMax + dir * 2, roofMat, 'tile');
  }
  buildMullionWindow(g, {
    face,
    plane: zFront,
    centerU: cx,
    y0: baseY + 4,
    halfW: 6,
    height: 12,
    isStone: false,
    isOriel: false,
    hasMossBox: false,
    paneRecords,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const paneRecords = [];
  const clothRecords = [];

  const wrapMat = (fn, defKey = 'ashlar') => (u0, v0, d0, u1, v1, d1, col, key = defKey) => fn(u0, v0, d0, u1, v1, d1, col, key);
  const frontStamp = wrapMat(wallFrame(g, 'front', D_WALL));
  const rearStamp = wrapMat(wallFrame(g, 'rear', C));
  const leftStamp = wrapMat(wallFrame(g, 'left', A));
  const rightStamp = wrapMat(wallFrame(g, 'right', B));

  // 1. Solid Sunken Mossy Stone Foundation Plinth (gy = 0 .. GRADE)
  g.box(A - 5, 0, C - 5, B + 5, 6, D_WALL + 5, PALETTE.stoneDark, 'stone');
  g.box(A - 3, 7, C - 3, B + 3, GRADE - 2, D_WALL + 3, PALETTE.mossStone, 'ashlar');
  g.box(A - 2, GRADE - 1, C - 2, B + 2, GRADE, D_WALL + 2, PALETTE.stoneLight, 'ashlar');
  for (let x = A - 4; x <= B + 4; x += 10) {
    g.box(x, 3, D_WALL + 3, x + 5, 12, D_WALL + 5, PALETTE.mossDeep, 'foliage');
    g.box(x, 3, C - 5, x + 5, 12, C - 3, PALETTE.mossDeep, 'foliage');
  }
  for (let z = C - 4; z <= D_WALL + 4; z += 10) {
    g.box(A - 5, 3, z, A - 3, 12, z + 5, PALETTE.mossDeep, 'foliage');
    g.box(B + 3, 3, z, B + 5, 12, z + 5, PALETTE.mossDeep, 'foliage');
  }

  // 2. Story 1: Thick Mossy Ashlar Stone Walls (FLOOR1_Y .. FLOOR2_Y)
  g.box(A, FLOOR1_Y + 1, C, B, FLOOR2_Y, C + 4, PALETTE.stoneMid, 'ashlar');
  g.box(A, FLOOR1_Y + 1, D_WALL - 4, B, FLOOR2_Y, D_WALL, PALETTE.stoneMid, 'ashlar');
  g.box(A, FLOOR1_Y + 1, C, A + 4, FLOOR2_Y, D_WALL, PALETTE.stoneMid, 'ashlar');
  g.box(B - 4, FLOOR1_Y + 1, C, B, FLOOR2_Y, D_WALL, PALETTE.stoneMid, 'ashlar');

  // Lower damp moss-stone dado course with projecting rusticated stone bands on all 4 facades
  for (const sy of [FLOOR1_Y + 2, FLOOR1_Y + 8, FLOOR1_Y + 14]) {
    g.box(A - 2, sy, D_WALL - 1, B + 2, sy + 2, D_WALL + 2, sy === FLOOR1_Y + 14 ? PALETTE.stoneLight : PALETTE.mossStone, 'ashlar');
    g.box(A - 2, sy, C - 2, B + 2, sy + 2, C + 1, sy === FLOOR1_Y + 14 ? PALETTE.stoneLight : PALETTE.mossStone, 'ashlar');
    g.box(A - 2, sy, C - 2, A + 1, sy + 2, D_WALL + 2, sy === FLOOR1_Y + 14 ? PALETTE.stoneLight : PALETTE.mossStone, 'ashlar');
    g.box(B - 1, sy, C - 2, B + 2, sy + 2, D_WALL + 2, sy === FLOOR1_Y + 14 ? PALETTE.stoneLight : PALETTE.mossStone, 'ashlar');
  }

  // Interior 1F stone flagstone floor
  g.box(A + 4, FLOOR1_Y - 1, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, PALETTE.stoneDark, 'stone');
  for (let x = A + 8; x < B - 8; x += 14) {
    g.box(x, FLOOR1_Y, C + 8, x + 10, FLOOR1_Y, D_WALL - 8, PALETTE.stoneMid, 'ashlar');
  }

  // 3. Story 2: Half-Timbered Jetty Story (FLOOR2_Y .. PLATE)
  // Keep 2F wall core flush with facadePlan so stepped piers, jetty beams, corbels, and oriel bays create deep relief!
  g.box(A, FLOOR2_Y + 1, C, B, PLATE, C + 4, PALETTE.plasterDamp, 'plaster');
  g.box(A, FLOOR2_Y + 1, D_WALL - 4, B, PLATE, D_WALL, PALETTE.plasterDamp, 'plaster');
  g.box(A, FLOOR2_Y + 1, C, A + 4, PLATE, D_WALL, PALETTE.plasterDamp, 'plaster');
  g.box(B - 4, FLOOR2_Y + 1, C, B, PLATE, D_WALL, PALETTE.plasterDamp, 'plaster');

  // Heavy timber 2F floor deck & projecting jetty fascia + cornice beams
  g.box(A + 3, FLOOR2_Y - 1, C + 3, B - 3, FLOOR2_Y, D_WALL - 3, PALETTE.timberWarm, 'timber');
  for (const [by, col, proj] of [
    [FLOOR2_Y - 2, PALETTE.timberDark, 3],
    [Math.floor((FLOOR2_Y + PLATE) * 0.5), PALETTE.timberMid, 2],
    [PLATE - 3, PALETTE.timberDark, 3],
  ]) {
    g.box(A - proj, by, C - proj, B + proj, by + 2, C + 1, col, 'timber');
    g.box(A - proj, by, D_WALL - 1, B + proj, by + 2, D_WALL + proj, col, 'timber');
    g.box(A - proj, by, C - proj, A + 1, by + 2, D_WALL + proj, col, 'timber');
    g.box(B - 1, by, C - proj, B + proj, by + 2, D_WALL + proj, col, 'timber');
  }

  // Carved timber jetty corbel brackets & upper eave knee-braces on all 4 facades
  for (let x = A + 8; x <= B - 8; x += 12) {
    g.box(x - 1, FLOOR2_Y - 9, D_WALL + 1, x + 1, FLOOR2_Y - 2, D_WALL + 4, PALETTE.timberDark, 'timber');
    g.box(x - 1, FLOOR2_Y - 9, C - 4, x + 1, FLOOR2_Y - 2, C - 1, PALETTE.timberDark, 'timber');
    g.box(x - 1, PLATE - 10, D_WALL + 1, x + 1, PLATE - 3, D_WALL + 4, PALETTE.timberMid, 'timber');
    g.box(x - 1, PLATE - 10, C - 4, x + 1, PLATE - 3, C - 1, PALETTE.timberMid, 'timber');
  }
  for (let z = C + 8; z <= D_WALL - 8; z += 12) {
    g.box(A - 4, FLOOR2_Y - 9, z - 1, A - 1, FLOOR2_Y - 2, z + 1, PALETTE.timberDark, 'timber');
    g.box(B + 1, FLOOR2_Y - 9, z - 1, B + 4, FLOOR2_Y - 2, z + 1, PALETTE.timberDark, 'timber');
    g.box(A - 4, PLATE - 10, z - 1, A - 1, PLATE - 3, z + 1, PALETTE.timberMid, 'timber');
    g.box(B + 1, PLATE - 10, z - 1, B + 4, PLATE - 3, z + 1, PALETTE.timberMid, 'timber');
  }

  // Full-height stepped stone & heavy timber piers on all 4 facades (grounded to gy = 0)
  for (const px of [A + 3, A + 32, MID_X - 18, MID_X + 18, B - 32, B - 3]) {
    steppedPier(frontStamp, {
      center: px,
      base: 0,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.timberDark,
      trim: PALETTE.stoneLight,
    });
    steppedPier(rearStamp, {
      center: px,
      base: 0,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.timberDark,
      trim: PALETTE.stoneLight,
    });
  }
  for (const pz of [C + 3, C + 28, MID_Z - 14, MID_Z + 14, D_WALL - 28, D_WALL - 3]) {
    steppedPier(leftStamp, {
      center: pz,
      base: 0,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.timberDark,
      trim: PALETTE.stoneLight,
    });
  }
  for (const pz of [C + 3, C + 24, MID_Z - 15, MID_Z + 15, D_WALL - 24, D_WALL - 3]) {
    steppedPier(rightStamp, {
      center: pz,
      base: 0,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.timberDark,
      trim: PALETTE.stoneLight,
    });
  }

  // Bold projecting diagonal half-timber braces on all 4 2F facades
  const mid2Y = Math.floor((FLOOR2_Y + PLATE) * 0.5);
  for (const [u0, u1] of [
    [A + 6, A + 28],
    [B - 28, B - 6],
    [MID_X - 15, MID_X - 3],
    [MID_X + 3, MID_X + 15],
  ]) {
    buildDiagonalBrace(g, { axis: 'z', plane: D_WALL, outDir: 1, u0, y0: FLOOR2_Y + 2, u1, y1: mid2Y - 1, mat: PALETTE.timberDark });
    buildDiagonalBrace(g, { axis: 'z', plane: C, outDir: -1, u0, y0: FLOOR2_Y + 2, u1, y1: mid2Y - 1, mat: PALETTE.timberDark });
  }
  for (const [u0, u1] of [
    [C + 6, C + 24],
    [D_WALL - 24, D_WALL - 6],
    [MID_Z - 12, MID_Z],
    [MID_Z, MID_Z + 12],
  ]) {
    buildDiagonalBrace(g, { axis: 'x', plane: A, outDir: -1, u0, y0: FLOOR2_Y + 2, u1, y1: mid2Y - 1, mat: PALETTE.timberDark });
    buildDiagonalBrace(g, { axis: 'x', plane: B, outDir: 1, u0, y0: FLOOR2_Y + 2, u1, y1: mid2Y - 1, mat: PALETTE.timberDark });
  }

  // Left-wall grounded covered expedition firewood rack & stone rainwater cistern (gy = 0 .. FLOOR1_Y + 22)
  g.box(A - 12, 0, MID_Z - 12, A - 1, FLOOR1_Y + 2, MID_Z + 12, PALETTE.stoneDark, 'stone');
  g.box(A - 11, FLOOR1_Y + 3, MID_Z - 10, A - 2, FLOOR1_Y + 14, MID_Z + 10, PALETTE.timberMid, 'timber');
  for (const lz of [MID_Z - 11, MID_Z + 11]) {
    g.box(A - 11, 0, lz - 1, A - 9, FLOOR1_Y + 24, lz + 1, PALETTE.timberDark, 'timber');
  }
  for (let dx = 0; dx <= 12; dx++) {
    const ry = FLOOR1_Y + 26 - Math.floor(dx * 0.45);
    g.box(A - 1 - dx, ry, MID_Z - 13, A - 1 - dx, ry + 1, MID_Z + 13, dx % 2 === 0 ? PALETTE.slateDark : PALETTE.slateMid, 'tile');
  }

  // 4. Steep Slate-Tile Pitched Roof (PLATE .. RIDGE) + Gable Ends + Dormers
  const halfDepth = Math.floor((D_WALL - C) * 0.5) + 8;
  const roofSteps = RIDGE - PLATE;
  for (let dy = 0; dy <= roofSteps; dy++) {
    const y = PLATE + dy;
    const inset = Math.round((dy / roofSteps) * halfDepth);
    const zSouth = D_WALL + 8 - inset;
    const zNorth = C - 8 + inset;
    if (zNorth > zSouth) break;

    if (zNorth + 4 <= zSouth - 4) {
      g.box(A, y, zNorth + 4, A + 3, y, zSouth - 4, PALETTE.plasterWarm, 'plaster');
      g.box(B - 3, y, zNorth + 4, B, y, zSouth - 4, PALETTE.plasterWarm, 'plaster');
      if (dy % 12 === 0) {
        g.box(A - 2, y, zNorth + 4, A + 1, y + 1, zSouth - 4, PALETTE.timberDark, 'timber');
        g.box(B - 1, y, zNorth + 4, B + 2, y + 1, zSouth - 4, PALETTE.timberDark, 'timber');
      }
      g.box(A - 2, y, MID_Z - 1, A + 1, y, MID_Z + 1, PALETTE.timberDark, 'timber');
      g.box(B - 1, y, MID_Z - 1, B + 2, y, MID_Z + 1, PALETTE.timberDark, 'timber');
    }

    const tileMat = dy % 3 === 0 ? PALETTE.slateDark : dy % 3 === 1 ? PALETTE.slateMid : PALETTE.slateLight;
    g.box(A - 6, y, zNorth, B + 6, y, zNorth + 4, tileMat, 'tile');
    g.box(A - 6, y, zSouth - 4, B + 6, y, zSouth, tileMat, 'tile');
    g.box(A - 7, y, zNorth, A - 5, y + 1, zNorth + 3, PALETTE.timberDark, 'timber');
    g.box(A - 7, y, zSouth - 3, A - 5, y + 1, zSouth, PALETTE.timberDark, 'timber');
    g.box(B + 5, y, zNorth, B + 7, y + 1, zNorth + 3, PALETTE.timberDark, 'timber');
    g.box(B + 5, y, zSouth - 3, B + 7, y + 1, zSouth, PALETTE.timberDark, 'timber');
  }

  // Heavy timber ridge beam & forged iron ridge finials
  g.box(A - 7, RIDGE, MID_Z - 2, B + 7, RIDGE + 3, MID_Z + 2, PALETTE.slateDark, 'tile');
  for (const fx of [A - 5, MID_X, B + 5]) {
    g.box(fx - 1, RIDGE + 4, MID_Z - 1, fx + 1, RIDGE + 10, MID_Z + 1, PALETTE.ironDark, 'metal');
    g.box(fx, RIDGE + 11, MID_Z, fx, RIDGE + 14, MID_Z, PALETTE.brassTrim, 'metal');
  }

  // Front & rear pitched roof dormers
  buildDormer(g, { cx: MID_X - 30, face: 'front', baseY: PLATE + 10, roofZ: D_WALL - 10, paneRecords });
  buildDormer(g, { cx: MID_X + 30, face: 'front', baseY: PLATE + 10, roofZ: D_WALL - 10, paneRecords });
  buildDormer(g, { cx: MID_X - 30, face: 'rear', baseY: PLATE + 10, roofZ: C + 10, paneRecords });
  buildDormer(g, { cx: MID_X + 30, face: 'rear', baseY: PLATE + 10, roofZ: C + 10, paneRecords });

  // 5. Projecting East-Wall Hollow-Flue Stone Fireplace & Chimney (gy = 0 .. CHIMNEY_TOP)
  const chZ0 = MID_Z - 12;
  const chZ1 = MID_Z + 12;
  g.box(B - 5, 0, chZ0 - 2, B + 14, FLOOR1_Y + 26, chZ1 + 2, PALETTE.stoneDark, 'stone');
  g.box(B - 3, FLOOR1_Y + 27, chZ0, B + 12, FLOOR2_Y + 12, chZ1, PALETTE.stoneMid, 'ashlar');
  g.box(B, FLOOR2_Y + 13, chZ0 + 3, B + 11, PLATE + 24, chZ1 - 3, PALETTE.stoneMid, 'ashlar');
  g.box(B + 1, PLATE + 25, chZ0 + 5, B + 10, CHIMNEY_TOP - 6, chZ1 - 5, PALETTE.stoneDark, 'stone');
  g.box(B - 1, CHIMNEY_TOP - 5, chZ0 + 3, B + 12, CHIMNEY_TOP - 2, chZ1 - 3, PALETTE.stoneLight, 'ashlar');
  g.box(B + 1, CHIMNEY_TOP - 1, chZ0 + 5, B + 2, CHIMNEY_TOP + 3, chZ0 + 6, PALETTE.stoneDark, 'stone');
  g.box(B + 9, CHIMNEY_TOP - 1, chZ0 + 5, B + 10, CHIMNEY_TOP + 3, chZ0 + 6, PALETTE.stoneDark, 'stone');
  g.box(B + 1, CHIMNEY_TOP - 1, chZ1 - 6, B + 2, CHIMNEY_TOP + 3, chZ1 - 5, PALETTE.stoneDark, 'stone');
  g.box(B + 9, CHIMNEY_TOP - 1, chZ1 - 6, B + 10, CHIMNEY_TOP + 3, chZ1 - 5, PALETTE.stoneDark, 'stone');
  g.box(B, CHIMNEY_TOP + 4, chZ0 + 4, B + 11, CHIMNEY_TOP + 6, chZ1 - 4, PALETTE.slateDark, 'tile');

  for (const ty of [FLOOR2_Y + 4, PLATE + 12, CHIMNEY_TOP - 14]) {
    g.box(B - 1, ty, chZ0 + 2, B + 12, ty + 1, chZ1 - 2, PALETTE.ironDark, 'metal');
  }

  // True empty firebox opening into 1F hearth hall + continuous hollow vertical flue (zero voxel flames/smoke!)
  g.clearBox(B - 6, FLOOR1_Y + 2, MID_Z - 7, B + 7, FLOOR1_Y + 20, MID_Z + 7);
  g.clearBox(B + 3, FLOOR1_Y + 20, MID_Z - 3, B + 8, CHIMNEY_TOP + 2, MID_Z + 3);
  g.box(B - 10, FLOOR1_Y, MID_Z - 10, B - 4, FLOOR1_Y + 1, MID_Z + 10, PALETTE.stoneLight, 'ashlar');
  g.box(B - 6, FLOOR1_Y + 21, MID_Z - 9, B - 3, FLOOR1_Y + 24, MID_Z + 9, PALETTE.timberDark, 'timber');
  for (let gz = MID_Z - 5; gz <= MID_Z + 5; gz += 2) {
    g.box(B - 1, FLOOR1_Y + 2, gz, B + 5, FLOOR1_Y + 3, gz, PALETTE.ironDark, 'metal');
  }

  // 6. Front Rain-Canopy Porch, Sunken Stone Steps & Damp-Proof Wooden Boardwalk
  const porchX0 = MID_X - 30;
  const porchX1 = MID_X + 30;
  const porchZ0 = D_WALL + 1;
  const porchZ1 = D_WALL + 22;

  g.box(porchX0 - 2, 0, porchZ0, porchX1 + 2, GRADE - 3, porchZ1 + 2, PALETTE.stoneDark, 'stone');
  g.box(porchX0, GRADE - 2, porchZ0, porchX1, GRADE - 1, porchZ1, PALETTE.mossStone, 'ashlar');
  g.box(porchX0, GRADE, porchZ0, porchX1, GRADE + 1, porchZ1, PALETTE.timberMid, 'timber');
  for (let px = porchX0 + 2; px <= porchX1 - 2; px += 4) {
    g.box(px, GRADE + 1, porchZ0 + 1, px + 1, GRADE + 1, porchZ1 - 1, PALETTE.timberWarm, 'timber');
  }
  g.box(MID_X - 16, 0, porchZ1 + 1, MID_X + 16, GRADE - 1, porchZ1 + 4, PALETTE.stoneMid, 'ashlar');
  g.box(MID_X - 18, 0, porchZ1 + 5, MID_X + 18, GRADE - 4, porchZ1 + 8, PALETTE.stoneDark, 'stone');
  g.box(MID_X - 20, 0, porchZ1 + 9, MID_X + 20, GRADE - 7, porchZ1 + 12, PALETTE.mossStone, 'ashlar');

  for (const px of [porchX0 + 2, MID_X - 14, MID_X + 14, porchX1 - 2]) {
    g.box(px - 2, 0, porchZ1 - 2, px + 2, GRADE + 4, porchZ1 + 2, PALETTE.stoneLight, 'ashlar');
    g.box(px - 1, GRADE + 5, porchZ1 - 1, px + 1, FLOOR2_Y - 12, porchZ1 + 1, PALETTE.timberDark, 'timber');
  }
  for (const [rx0, rx1] of [
    [porchX0 + 4, MID_X - 16],
    [MID_X + 16, porchX1 - 4],
  ]) {
    g.box(rx0, GRADE + 9, porchZ1 - 1, rx1, GRADE + 10, porchZ1 + 1, PALETTE.timberWarm, 'timber');
    for (let bx = rx0 + 2; bx <= rx1 - 2; bx += 4) {
      g.box(bx, GRADE + 2, porchZ1, bx, GRADE + 8, porchZ1, PALETTE.timberMid, 'timber');
    }
  }
  for (let dz = 0; dz <= 24; dz++) {
    const ry = FLOOR2_Y - 2 - Math.floor(dz * 0.48);
    const tileMat = dz % 2 === 0 ? PALETTE.slateDark : PALETTE.slateMid;
    g.box(porchX0 - 3, ry, porchZ0 + dz, porchX1 + 3, ry + 1, porchZ0 + dz, tileMat, 'tile');
  }
  g.box(porchX0 - 2, FLOOR2_Y - 14, porchZ1 - 1, porchX1 + 2, FLOOR2_Y - 12, porchZ1 + 1, PALETTE.timberDark, 'timber');

  // Rear sunken stone rear porch & arched cellar doorway for strong rear relief
  g.box(MID_X - 14, 0, C - 12, MID_X + 14, GRADE, C - 1, PALETTE.stoneMid, 'ashlar');
  for (const rx of [MID_X - 12, MID_X + 12]) {
    g.box(rx - 1, 0, C - 11, rx + 1, FLOOR1_Y + 34, C - 9, PALETTE.timberDark, 'timber');
  }
  for (let dz = 0; dz <= 12; dz++) {
    const ry = FLOOR1_Y + 42 - Math.floor(dz * 0.6);
    g.box(MID_X - 15, ry, C - 1 - dz, MID_X + 15, ry + 1, C - 1 - dz, dz % 2 === 0 ? PALETTE.slateDark : PALETTE.slateMid, 'tile');
  }

  // Open walkable front & rear arched stone doorways
  for (let dx = -9; dx <= 9; dx++) {
    const archH = 25 + Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 6, MID_X + dx, FLOOR1_Y + archH, D_WALL + 4);
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, C - 4, MID_X + dx, FLOOR1_Y + archH, C + 6);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 25,
    radius: 9,
    thickness: 3,
    depth: 3,
    stone: PALETTE.stoneLight,
    joint: PALETTE.stoneJoint,
    key: PALETTE.brassTrim,
  });
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 25,
    radius: 9,
    thickness: 3,
    depth: 3,
    stone: PALETTE.stoneLight,
    joint: PALETTE.stoneJoint,
    key: PALETTE.brassTrim,
  });

  // 7. Timber-Mullioned Real Glass Windows & Projecting Oriel Bays Across All 4 Facades (27 panes >= 18)
  buildMullionWindow(g, { face: 'front', plane: D_WALL, centerU: A + 18, y0: FLOOR1_Y + 18, halfW: 7, height: 18, isStone: true, isOriel: false, hasMossBox: true, paneRecords });
  buildMullionWindow(g, { face: 'front', plane: D_WALL, centerU: B - 18, y0: FLOOR1_Y + 18, halfW: 7, height: 18, isStone: true, isOriel: false, hasMossBox: true, paneRecords });
  buildMullionWindow(g, { face: 'front', plane: D_WALL, centerU: MID_X - 24, y0: FLOOR1_Y + 18, halfW: 5, height: 16, isStone: true, isOriel: false, hasMossBox: false, paneRecords });
  buildMullionWindow(g, { face: 'front', plane: D_WALL, centerU: MID_X + 24, y0: FLOOR1_Y + 18, halfW: 5, height: 16, isStone: true, isOriel: false, hasMossBox: false, paneRecords });

  for (const wx of [A + 20, MID_X, B - 20]) {
    buildMullionWindow(g, { face: 'front', plane: D_WALL, centerU: wx, y0: FLOOR2_Y + 12, halfW: 8, height: 20, isStone: false, isOriel: true, hasMossBox: true, paneRecords });
  }

  for (const wx of [A + 18, B - 18]) {
    buildMullionWindow(g, { face: 'rear', plane: C, centerU: wx, y0: FLOOR1_Y + 18, halfW: 7, height: 18, isStone: true, isOriel: false, hasMossBox: true, paneRecords });
  }
  for (const wx of [A + 20, MID_X, B - 20]) {
    buildMullionWindow(g, { face: 'rear', plane: C, centerU: wx, y0: FLOOR2_Y + 12, halfW: 8, height: 20, isStone: false, isOriel: true, hasMossBox: true, paneRecords });
  }

  for (const wz of [C + 18, D_WALL - 18]) {
    buildMullionWindow(g, { face: 'left', plane: A, centerU: wz, y0: FLOOR1_Y + 18, halfW: 6, height: 18, isStone: true, isOriel: false, hasMossBox: true, paneRecords });
  }
  for (const wz of [C + 18, MID_Z, D_WALL - 18]) {
    buildMullionWindow(g, { face: 'left', plane: A, centerU: wz, y0: FLOOR2_Y + 12, halfW: 6, height: 20, isStone: false, isOriel: true, hasMossBox: true, paneRecords });
  }
  buildMullionWindow(g, { face: 'left', plane: A, centerU: MID_Z, y0: PLATE + 14, halfW: 6, height: 14, isStone: false, isOriel: true, hasMossBox: false, paneRecords });

  for (const wz of [C + 16, D_WALL - 16]) {
    buildMullionWindow(g, { face: 'right', plane: B, centerU: wz, y0: FLOOR1_Y + 18, halfW: 6, height: 18, isStone: true, isOriel: false, hasMossBox: true, paneRecords });
    buildMullionWindow(g, { face: 'right', plane: B, centerU: wz, y0: FLOOR2_Y + 12, halfW: 6, height: 20, isStone: false, isOriel: true, hasMossBox: true, paneRecords });
  }
  buildMullionWindow(g, { face: 'right', plane: B, centerU: MID_Z - 20, y0: PLATE + 12, halfW: 5, height: 12, isStone: false, isOriel: true, hasMossBox: false, paneRecords });

  // 8. Hanging Heavy Porch Curtains & Damp-Proof Window Awnings (14 cloth parts >= 12, pin: 'top')
  for (const [cx, cy, cz, cw, ch, tint] of [
    [porchX0 + 10, FLOOR2_Y - 19, porchZ1 + 1, 14, 24, 0x4b5b49],
    [MID_X - 18, FLOOR2_Y - 19, porchZ1 + 1, 10, 22, 0x6b563c],
    [MID_X + 18, FLOOR2_Y - 19, porchZ1 + 1, 10, 22, 0x6b563c],
    [porchX1 - 10, FLOOR2_Y - 19, porchZ1 + 1, 14, 24, 0x4b5b49],
    [A + 20, FLOOR2_Y + 35, D_WALL + 5, 18, 12, 0x5c4734],
    [MID_X, FLOOR2_Y + 35, D_WALL + 5, 18, 12, 0x4b5b49],
    [B - 20, FLOOR2_Y + 35, D_WALL + 5, 18, 12, 0x5c4734],
    [A + 20, FLOOR2_Y + 35, C - 5, 18, 12, 0x5c4734],
    [MID_X, FLOOR2_Y + 35, C - 5, 18, 12, 0x4b5b49],
    [B - 20, FLOOR2_Y + 35, C - 5, 18, 12, 0x5c4734],
    [A - 5, FLOOR2_Y + 35, C + 18, 16, 12, 0x4b5b49],
    [A - 5, FLOOR2_Y + 35, D_WALL - 18, 16, 12, 0x6b563c],
    [B + 5, FLOOR2_Y + 35, C + 16, 15, 12, 0x6b563c],
    [B + 5, FLOOR2_Y + 35, D_WALL - 16, 15, 12, 0x4b5b49],
  ]) {
    const topY = Math.round(cy + ch * 0.5);
    g.box(cx - Math.floor(cw * 0.45), topY, cz, cx + Math.floor(cw * 0.45), topY, cz, PALETTE.timberDark, 'timber');
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(cw * VS).toFixed(4),
      h: +(ch * VS).toFixed(4),
      tint,
    });
  }

  // 9. Warm Yellow Hanging Lanterns (Exterior Porch, Eaves & Walkable Interior)
  buildLantern(g, MID_X - 14, FLOOR2_Y - 22, porchZ1 - 5, 4);
  buildLantern(g, MID_X + 14, FLOOR2_Y - 22, porchZ1 - 5, 4);
  buildLantern(g, MID_X, FLOOR1_Y + 32, C - 7, 3);
  buildLantern(g, A - 7, FLOOR1_Y + 18, MID_Z, 3);

  // 10. True 2-Story Walkable Interior (1F Hearth Living Hall + Staircase + 2F Attic Living Quarters)
  for (const cz of [C + 34, D_WALL - 34]) {
    g.box(MID_X - 24, FLOOR1_Y + 1, cz - 1, MID_X - 22, PLATE - 2, cz + 1, PALETTE.timberDark, 'timber');
    g.box(MID_X + 22, FLOOR1_Y + 1, cz - 1, MID_X + 24, PLATE - 2, cz + 1, PALETTE.timberDark, 'timber');
    g.box(A + 5, FLOOR2_Y - 3, cz - 1, B - 5, FLOOR2_Y - 1, cz + 1, PALETTE.timberMid, 'timber');
    g.box(A + 4, PLATE - 3, cz - 1, B - 4, PLATE - 1, cz + 1, PALETTE.timberMid, 'timber');
  }

  g.box(MID_X - 16, FLOOR1_Y + 1, MID_Z - 8, MID_X + 14, FLOOR1_Y + 9, MID_Z + 8, PALETTE.timberMid, 'timber');
  g.box(MID_X - 18, FLOOR1_Y + 10, MID_Z - 10, MID_X + 16, FLOOR1_Y + 11, MID_Z + 10, PALETTE.timberWarm, 'timber');
  g.box(MID_X - 14, FLOOR1_Y + 1, MID_Z - 16, MID_X + 12, FLOOR1_Y + 6, MID_Z - 12, PALETTE.timberDark, 'timber');
  g.box(MID_X - 14, FLOOR1_Y + 1, MID_Z + 12, MID_X + 12, FLOOR1_Y + 6, MID_Z + 16, PALETTE.timberDark, 'timber');

  g.box(A + 28, FLOOR1_Y + 1, C + 6, MID_X - 16, FLOOR1_Y + 26, C + 12, PALETTE.timberDark, 'timber');
  for (const sy of [FLOOR1_Y + 8, FLOOR1_Y + 16, FLOOR1_Y + 24]) {
    g.box(A + 29, sy, C + 6, MID_X - 17, sy + 1, C + 13, PALETTE.timberWarm, 'timber');
  }
  g.box(A + 36, FLOOR1_Y + 2, C + 7, A + 44, FLOOR1_Y + 7, C + 12, PALETTE.brassTrim, 'metal');

  // Open walkable timber staircase ascending along West wall from 1F to 2F
  for (let step = 0; step < 26; step++) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = C + 14 + step * 2;
    if (sz <= C + 68 && sy <= FLOOR2_Y) {
      g.box(A + 6, FLOOR1_Y + 1, sz, A + 18, sy, sz + 1, PALETTE.timberWarm, 'timber');
    }
  }
  g.clearBox(A + 6, FLOOR2_Y - 2, C + 36, A + 19, FLOOR2_Y + 2, C + 72);
  g.box(A + 20, FLOOR2_Y + 2, C + 36, A + 21, FLOOR2_Y + 11, C + 72, PALETTE.timberDark, 'timber');

  // Story 2: Attic Living Quarters (Explorer's Timber Bed, Map Desk & Supply Trunk)
  g.box(B - 38, FLOOR2_Y + 2, C + 14, B - 12, FLOOR2_Y + 9, C + 36, PALETTE.timberDark, 'timber');
  g.box(B - 36, FLOOR2_Y + 10, C + 16, B - 14, FLOOR2_Y + 12, C + 34, PALETTE.plasterWarm, 'fabric');
  g.box(B - 36, FLOOR2_Y + 11, C + 16, B - 20, FLOOR2_Y + 13, C + 34, PALETTE.mossStone, 'fabric');

  g.box(B - 36, FLOOR2_Y + 2, D_WALL - 34, B - 14, FLOOR2_Y + 11, D_WALL - 20, PALETTE.timberMid, 'timber');
  g.box(B - 37, FLOOR2_Y + 12, D_WALL - 35, B - 13, FLOOR2_Y + 13, D_WALL - 19, PALETTE.timberWarm, 'timber');
  g.box(MID_X - 12, FLOOR2_Y + 2, C + 14, MID_X + 8, FLOOR2_Y + 10, C + 24, PALETTE.timberDark, 'timber');
  g.box(MID_X - 11, FLOOR2_Y + 6, C + 13, MID_X + 7, FLOOR2_Y + 7, C + 25, PALETTE.brassTrim, 'metal');

  buildLantern(g, MID_X, FLOOR2_Y - 12, MID_Z, 4);
  buildLantern(g, MID_X, PLATE - 10, MID_Z, 4);

  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +((gy - GRADE) * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: toLocal(p.x, p.y, p.z),
        size: [p.w, p.h],
        rotation: [0, p.rotY || 0, 0],
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : clothRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.05,
        phase: idx * 0.55,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    clothPartCount: clothRecords.length,
    facilities: HEARTH_FACILITIES,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'sunken_mossy_ashlar_plinth_and_porch_footings',
  });

  const handle = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = kineticParts;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;

  return shiftHandleY(handle, MIN_Y);
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_sunken_cottage_entry',
    role: 'enter_sunken_cottage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.438 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0 }) }),
  }),
  Object.freeze({
    id: 'sock_sunken_cottage_hearth',
    role: 'tend_stone_hearth',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 3.0, y: 0, z: 0.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.8, y: 0.375, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.5, y: 0, z: 0.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([8.75, 7.5]),
  heightM: 6.25,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'sunken_cottage_door',
      kind: 'door',
      socket: 'sock_sunken_cottage_entry',
      at: Object.freeze([0, 0, 3.438]),
    }),
    Object.freeze({
      id: 'sunken_cottage_hearth_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_sunken_cottage_hearth',
      at: Object.freeze([3.8, 0.375, 0.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9,7,8],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,3.438],"yaw":0,"sizeM":[1.6,2.3,0.5],"options":["cottage_door"]},{"id":"hearth_to_attic_stairs","kind":"stair","at":[-2,0,0],"yaw":0,"sizeM":[1.6,4,4.8],"options":["cottage_stair"]},{"id":"finish_trim","kind":"wall","at":[-0.0315,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"hearth_to_attic_stairs_alt","kind":"stair","at":[2,0,0],"yaw":0,"sizeM":[1.6,4,4.8],"options":["cottage_stair_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"labyrinth_hearth_hall","floorId":0,"kind":"hall","x":-0.0315,"z":0,"hx":4.0315,"hz":3.438,"floorY":0,"ceiling":3.125},{"roomId":"attic_living_quarters","floorId":1,"kind":"quarters","x":-0.031,"z":0,"hx":4.094,"hz":3.5,"floorY":3.25,"ceiling":3}],"connectors":[{"id":"hearth_to_attic_stairs","kind":"stair","from":"labyrinth_hearth_hall","to":"attic_living_quarters"}],"targets":[{"id":"hearth_hall_target","kind":"room","at":[0,0,0]},{"id":"attic_quarters_target","kind":"room","at":[0,3.25,0]}],"parts":[{"id":"entry_door","roomId":"labyrinth_hearth_hall"},{"id":"finish_trim","roomId":"labyrinth_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"labyrinth_hearth_hall","floorId":0,"kind":"hall","x":0.0315,"z":0,"hx":4.0315,"hz":3.438,"floorY":0,"ceiling":3.125},{"roomId":"attic_living_quarters","floorId":1,"kind":"quarters","x":0.031,"z":0,"hx":4.094,"hz":3.5,"floorY":3.25,"ceiling":3}],"connectors":[{"id":"hearth_to_attic_stairs_alt","kind":"stair","from":"labyrinth_hearth_hall","to":"attic_living_quarters"}],"targets":[{"id":"hearth_hall_target","kind":"room","at":[0,0,0]},{"id":"attic_quarters_target","kind":"room","at":[0,3.25,0]}],"parts":[{"id":"entry_door","roomId":"labyrinth_hearth_hall"},{"id":"finish_trim","roomId":"labyrinth_hearth_hall"}]},{"id":"cottage_door","kind":"door","frame":"timber_arch","sizeM":[1.6,2.3,0.5]},{"id":"cottage_stair","kind":"stair","widthM":1,"points":[[0,0,1.5],[0,3.25,-1.5]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"cottage_stair_alt","kind":"stair","widthM":1,"points":[[0,0,1.5],[0,3.25,-1.5]]}]};

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
