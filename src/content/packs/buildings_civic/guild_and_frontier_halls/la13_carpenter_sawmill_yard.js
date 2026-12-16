import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_carpenter_sawmill_yard';

const VS = 1 / 16; // 0.0625m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const FLOOR_2 = 66; // +3.25m
const PLATE = 116; // +6.375m

const PLAN_A = 38;
const PLAN_B = 182;
const PLAN_C = 34;
const PLAN_D = 138;
const PLAN_MID = 110;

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
    widthMeters: 26 * VS,
    heightMeters: 34 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'heavy_sawmill_planing_hall',
      name: '一层重型锯木台与刨木加工大厅',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR_2 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'joinery_loft_lumber_store',
      name: '二层精细榫卯木作阁与成材贮藏库',
      story: 2,
      floorY: (FLOOR_2 - FLOOR_1) * VS,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'carpenter_sawmill_yard',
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

function addWorkshopLantern(g, x, y, z, mat) {
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.iron);
  g.box(x - 1, y + 4, z - 1, x + 1, y + 4, z + 1, mat.iron);
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.lampGlow, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.brass);
}

function carveTimberGridWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassPanes, local) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const zMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clear(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    g.box(centerAlong - halfW - 2, y0 - 2, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.timberDark);
    g.box(centerAlong - halfW - 1, y0 - 4, wallCoord, centerAlong - halfW + 1, y0 - 2, wallCoord + out * 2, mat.timber);
    g.box(centerAlong + halfW - 1, y0 - 4, wallCoord, centerAlong + halfW + 1, y0 - 2, wallCoord + out * 2, mat.timber);

    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.timber);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.timber);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 3, wallCoord + out * 3, mat.timberDark);

    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.timberDark);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.5), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.5), barZ, mat.timberDark);

    const gz = wallCoord - out * 2;
    glassPanes.push({
      position: local(centerAlong + 0.5, y0 + height * 0.5, gz + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'front' ? 0 : Math.PI,
      tint: 0xadc8d2,
      opacity: 0.42,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const xMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clear(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 2, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.timberDark);
    g.box(wallCoord, y0 - 4, centerAlong - halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong - halfW + 1, mat.timber);
    g.box(wallCoord, y0 - 4, centerAlong + halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong + halfW + 1, mat.timber);

    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.timber);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.timber);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 3, y1 + 3, centerAlong + halfW + 2, mat.timberDark);

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.timberDark);
    g.box(barX, y0 + Math.floor(height * 0.5), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.5), centerAlong + halfW - 1, mat.timberDark);

    const gx = wallCoord - out * 2;
    glassPanes.push({
      position: local(gx + 0.5, y0 + height * 0.5, centerAlong + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5,
      tint: 0xadc8d2,
      opacity: 0.42,
    });
  }
}

function addShingleDormer(g, cx, zFace, baseY, outSign, mat, glassPanes, local) {
  const halfW = 7;
  const h = 15;
  const depth = 12;
  const zBack = zFace - outSign * depth;
  const z0 = Math.min(zFace, zBack);
  const z1 = Math.max(zFace, zBack);

  g.box(cx - halfW, baseY, z0, cx + halfW, baseY + h, z1, mat.plaster);
  g.clear(cx - halfW + 2, baseY + 2, z0 + 1, cx + halfW - 2, baseY + h - 2, z1 - 1);
  g.clear(cx - halfW + 2, baseY + 2, zFace - outSign * 2, cx + halfW - 2, baseY + h - 2, zFace + outSign);

  g.box(cx - halfW - 1, baseY, zFace, cx + halfW + 1, baseY + 1, zFace + outSign * 2, mat.timberDark);
  g.box(cx, baseY + 2, zFace, cx, baseY + h - 2, zFace, mat.timberDark);
  for (let step = 0; step <= halfW + 2; step += 1) {
    const ry = baseY + h + step;
    const span = halfW + 2 - step;
    g.box(cx - span, ry, z0 - 1, cx + span, ry, z1 + 1, mat.roofShingle);
    g.box(cx - span, ry, zFace + outSign, cx + span, ry, zFace + outSign * 2, mat.timberDark);
  }

  glassPanes.push({
    position: local(cx + 0.5, baseY + h * 0.5, zFace - outSign + 0.5),
    size: [(halfW * 2 - 4) * VS, (h - 4) * VS],
    rotationY: outSign > 0 ? 0 : Math.PI,
    tint: 0xadc8d2,
    opacity: 0.42,
  });
}

function addChevronBrace(g, face, wallCoord, u0, u1, y0, y1, mat) {
  const midU = Math.floor((u0 + u1) * 0.5);
  const steps = Math.max(1, y1 - y0);
  const out = (face === 'front' || face === 'right') ? 1 : -1;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const ul = Math.round(u0 + (midU - u0) * t);
    const ur = Math.round(u1 - (u1 - midU) * t);
    const y = y0 + i;
    if (face === 'front' || face === 'rear') {
      g.box(ul - 1, y, wallCoord + out, ul + 1, y, wallCoord + out * 2, mat.timber);
      g.box(ur - 1, y, wallCoord + out, ur + 1, y, wallCoord + out * 2, mat.timber);
    } else {
      g.box(wallCoord + out, y, ul - 1, wallCoord + out * 2, y, ul + 1, mat.timber);
      g.box(wallCoord + out, y, ur - 1, wallCoord + out * 2, y, ur + 1, mat.timber);
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(224, 190, 186, VS);

  const mat = {
    plinth: paint('ashlar', 0x56595c),
    plinthCap: paint('ashlar', 0x737678),
    stone: paint('ashlar', 0x8f887b),
    stoneDark: paint('ashlar', 0x746e63),
    plaster: paint('plaster', 0xd4c6ae),
    trim: 0xbab09d,
    trimDark: 0x8e8676,
    timber: 0x69472a,
    timberDark: 0x472f1b,
    timberLight: 0x8c633e,
    lumberCut: 0xb88c58,
    logBark: 0x543822,
    logEnd: 0xc29963,
    iron: 0x30363c,
    steel: 0x7d8790,
    brass: 0xcf9f3c,
    rope: 0xb5945c,
    roofShingle: 0x634029,
    roofRidge: 0x452b1a,
    floorStone: 0x78736b,
    floorWood: 0x735133,
    lampGlow: shadeColorHex(0xffd06b, 1.0),
  };

  const stampFront = wallFrame(g, 'front', PLAN_D);
  const stampRear = wallFrame(g, 'rear', PLAN_C);
  const stampLeft = wallFrame(g, 'left', PLAN_A);
  const stampRight = wallFrame(g, 'right', PLAN_B);

  // =========================================================================
  // 1. HEAVY TIMBER-AND-STONE SAWMILL PLINTH, PORCH FOOTINGS & LOADING RAMP (TO gy=0)
  // =========================================================================
  g.box(PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.plinth);
  g.box(PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 6, PLAN_D + 5, mat.plinth);
  g.box(PLAN_A - 4, GRADE - 2, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.plinthCap);

  // Front open sawmill porch deck & solid stone column footings grounded to gy=0.
  const porchX0 = PLAN_A + 10;
  const porchX1 = PLAN_B - 10;
  const porchZ1 = PLAN_D + 20;
  g.box(porchX0, 0, PLAN_D + 1, porchX1, GRADE - 2, porchZ1, mat.plinth);
  g.box(porchX0, GRADE - 1, PLAN_D + 1, porchX1, GRADE, porchZ1, mat.floorWood);
  g.box(porchX0 - 1, GRADE - 2, porchZ1 - 1, porchX1 + 1, GRADE, porchZ1 + 1, mat.timberDark);

  // Wide front timber-and-stone loading ramp grounded to gy=0.
  for (let step = 0; step < 12; step += 1) {
    const h = Math.max(2, GRADE - step);
    g.box(PLAN_MID - 22, 0, porchZ1 + 1 + step, PLAN_MID + 22, h, porchZ1 + 1 + step, mat.plinth);
    g.box(PLAN_MID - 22, h, porchZ1 + 1 + step, PLAN_MID + 22, h, porchZ1 + 1 + step, mat.timberLight);
  }
  for (const rx of [PLAN_MID - 24, PLAN_MID + 22]) {
    g.box(rx, 0, porchZ1 + 1, rx + 2, GRADE + 3, porchZ1 + 12, mat.plinthCap);
  }

  // Rear lumber delivery apron grounded to gy=0.
  g.box(PLAN_MID - 20, 0, PLAN_C - 14, PLAN_MID + 20, GRADE, PLAN_C - 1, mat.plinth);
  g.box(PLAN_MID - 21, GRADE - 1, PLAN_C - 14, PLAN_MID + 21, GRADE, PLAN_C - 1, mat.plinthCap);

  // =========================================================================
  // 2. MAIN 2-STORY SHELL (STONE 1F + HALF-TIMBERED PLASTER 2F) & FLOOR SLABS
  // =========================================================================
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_B, FLOOR_2, PLAN_D, mat.stone);
  g.box(PLAN_A, FLOOR_2 + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.plaster);

  g.clear(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_2 - 3, PLAN_D - 4);
  g.clear(PLAN_A + 4, FLOOR_2 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 2, PLAN_D - 4);

  g.box(PLAN_A + 4, FLOOR_1, PLAN_C + 4, PLAN_B - 4, FLOOR_1, PLAN_D - 4, mat.floorStone);
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood);
  for (let bx = PLAN_A + 12; bx <= PLAN_B - 12; bx += 16) {
    g.box(bx - 1, FLOOR_2 - 4, PLAN_C + 4, bx + 1, FLOOR_2 - 3, PLAN_D - 4, mat.timberDark);
    g.box(bx - 1, PLATE - 3, PLAN_C + 4, bx + 1, PLATE - 1, PLAN_D - 4, mat.timberDark);
  }

  // Timber belt course & eaves cornice with projecting joist corbels.
  for (const by of [FLOOR_2, PLATE]) {
    g.box(PLAN_A - 2, by - 2, PLAN_C - 2, PLAN_B + 2, by + 1, PLAN_D + 2, mat.timberDark);
    g.clear(PLAN_A + 4, by - 2, PLAN_C + 4, PLAN_B - 4, by + 1, PLAN_D - 4);
  }
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood);

  for (let jx = PLAN_A + 6; jx <= PLAN_B - 6; jx += 10) {
    g.box(jx - 1, FLOOR_2 - 5, PLAN_D + 1, jx + 1, FLOOR_2 - 2, PLAN_D + 4, mat.timber);
    g.box(jx - 1, FLOOR_2 - 5, PLAN_C - 4, jx + 1, FLOOR_2 - 2, PLAN_C - 1, mat.timber);
    g.box(jx - 1, PLATE - 5, PLAN_D + 1, jx + 1, PLATE - 2, PLAN_D + 5, mat.timberDark);
    g.box(jx - 1, PLATE - 5, PLAN_C - 5, jx + 1, PLATE - 2, PLAN_C - 1, mat.timberDark);
  }
  for (let jz = PLAN_C + 6; jz <= PLAN_D - 6; jz += 10) {
    g.box(PLAN_A - 4, FLOOR_2 - 5, jz - 1, PLAN_A - 1, FLOOR_2 - 2, jz + 1, mat.timber);
    g.box(PLAN_B + 1, FLOOR_2 - 5, jz - 1, PLAN_B + 4, FLOOR_2 - 2, jz + 1, mat.timber);
    g.box(PLAN_A - 5, PLATE - 5, jz - 1, PLAN_A - 1, PLATE - 2, jz + 1, mat.timberDark);
    g.box(PLAN_B + 1, PLATE - 5, jz - 1, PLAN_B + 5, PLATE - 2, jz + 1, mat.timberDark);
  }

  // 2F Vertical timber posts & chevron diagonal bracing trusses (木构人字斜撑桁架).
  for (let tx = PLAN_A; tx <= PLAN_B; tx += 24) {
    g.box(tx - 1, FLOOR_2 + 1, PLAN_D - 1, tx + 1, PLATE - 2, PLAN_D + 2, mat.timberDark);
    g.box(tx - 1, FLOOR_2 + 1, PLAN_C - 2, tx + 1, PLATE - 2, PLAN_C + 1, mat.timberDark);
  }
  for (let tz = PLAN_C; tz <= PLAN_D; tz += 26) {
    g.box(PLAN_A - 2, FLOOR_2 + 1, tz - 1, PLAN_A + 1, PLATE - 2, tz + 1, mat.timberDark);
    g.box(PLAN_B - 1, FLOOR_2 + 1, tz - 1, PLAN_B + 2, PLATE - 2, tz + 1, mat.timberDark);
  }
  addChevronBrace(g, 'front', PLAN_D, PLAN_A + 2, PLAN_A + 22, FLOOR_2 + 2, FLOOR_2 + 14, mat);
  addChevronBrace(g, 'front', PLAN_D, PLAN_B - 22, PLAN_B - 2, FLOOR_2 + 2, FLOOR_2 + 14, mat);
  addChevronBrace(g, 'rear', PLAN_C, PLAN_A + 2, PLAN_A + 22, FLOOR_2 + 2, FLOOR_2 + 14, mat);
  addChevronBrace(g, 'rear', PLAN_C, PLAN_B - 22, PLAN_B - 2, FLOOR_2 + 2, FLOOR_2 + 14, mat);
  addChevronBrace(g, 'left', PLAN_A, PLAN_C + 2, PLAN_C + 24, FLOOR_2 + 2, FLOOR_2 + 14, mat);
  addChevronBrace(g, 'left', PLAN_A, PLAN_D - 24, PLAN_D - 2, FLOOR_2 + 2, FLOOR_2 + 14, mat);
  addChevronBrace(g, 'right', PLAN_B, PLAN_C + 2, PLAN_C + 24, FLOOR_2 + 2, FLOOR_2 + 14, mat);
  addChevronBrace(g, 'right', PLAN_B, PLAN_D - 24, PLAN_D - 2, FLOOR_2 + 2, FLOOR_2 + 14, mat);

  // =========================================================================
  // 3. GRADUATED STEPPED-PIER BUTTRESSES (100% SOLID TO gy=0)
  // =========================================================================
  for (const bx of [PLAN_A + 10, PLAN_A + 46, PLAN_B - 46, PLAN_B - 10]) {
    steppedPier(stampRear, { center: bx, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRear, { center: bx, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDark, trim: mat.trim });
  }
  for (const bz of [PLAN_C + 10, PLAN_C + 36, PLAN_D - 36, PLAN_D - 10]) {
    steppedPier(stampRight, { center: bz, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRight, { center: bz, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDark, trim: mat.trim });
  }
  for (const bz of [PLAN_C + 10, PLAN_D - 10]) {
    steppedPier(stampLeft, { center: bz, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampLeft, { center: bz, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDark, trim: mat.trim });
  }

  // =========================================================================
  // 4. FRONT OPEN TIMBER-FRAME SAWMILL PORCH, PULLEY HOIST, GEAR SAW & SIGNBOARD
  // =========================================================================
  // Wide arched carriage entrance into 1F sawing hall.
  g.clear(PLAN_MID - 13, FLOOR_1 + 1, PLAN_D - 5, PLAN_MID + 13, FLOOR_1 + 26, PLAN_D + 5);
  archRing(stampFront, {
    center: PLAN_MID,
    spring: FLOOR_1 + 24,
    radius: 13,
    thickness: 4,
    depth: 5,
    stone: mat.trim,
    joint: mat.trimDark,
    key: mat.timberDark,
  });
  for (let dx = -12; dx <= 12; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 144 - dx * dx)));
    g.clear(PLAN_MID + dx, FLOOR_1 + 24, PLAN_D - 4, PLAN_MID + dx, FLOOR_1 + 24 + dyMax, PLAN_D + 2);
  }

  // Heavy oak porch columns on stone plinths + transverse truss beams + sloped shingle roof.
  const porchPosts = [porchX0 + 3, PLAN_MID - 32, PLAN_MID - 16, PLAN_MID + 16, PLAN_MID + 32, porchX1 - 3];
  for (const px of porchPosts) {
    g.box(px - 3, GRADE + 1, porchZ1 - 5, px + 3, GRADE + 7, porchZ1, mat.plinthCap);
    g.box(px - 2, GRADE + 7, porchZ1 - 4, px + 2, 54, porchZ1 - 1, mat.timberDark);
    g.box(px - 1, 52, PLAN_D + 1, px + 1, 55, porchZ1, mat.timber);
    // Diagonal knee braces on porch posts.
    for (let s = 0; s < 8; s += 1) {
      g.box(px - 1, 44 + s, porchZ1 - 4 - s, px + 1, 45 + s, porchZ1 - 3 - s, mat.timberLight);
    }
  }
  // Porch header beam & sloped wood-shingle porch roof.
  g.box(porchX0, 52, porchZ1 - 4, porchX1, 55, porchZ1, mat.timberDark);
  for (let dz = 1; dz <= 21; dz += 1) {
    const ry = 65 - Math.floor(dz * 0.48);
    g.box(porchX0 - 2, ry, PLAN_D + dz, porchX1 + 2, ry + 1, PLAN_D + dz, mat.roofShingle);
  }

  // Detailed Gear & Circular Saw Frame (精雕齿轮锯架) mounted on the front-left porch bay.
  const sawX = PLAN_MID - 44;
  const sawZ = PLAN_D + 10;
  g.box(sawX - 8, FLOOR_1 + 1, sawZ - 4, sawX + 8, FLOOR_1 + 11, sawZ + 4, mat.timberDark);
  g.clear(sawX - 5, FLOOR_1 + 1, sawZ - 3, sawX + 5, FLOOR_1 + 8, sawZ + 3);
  g.box(sawX - 9, FLOOR_1 + 11, sawZ - 5, sawX + 9, FLOOR_1 + 12, sawZ + 5, mat.timberLight);
  // Circular steel saw blade & iron drive gear.
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const r2 = dx * dx + dy * dy;
      if (r2 <= 27 && r2 >= 4) {
        g.box(sawX + dx, FLOOR_1 + 14 + dy, sawZ, sawX + dx, FLOOR_1 + 14 + dy, sawZ, mat.steel);
      }
    }
  }
  g.box(sawX - 1, FLOOR_1 + 13, sawZ - 2, sawX + 1, FLOOR_1 + 15, sawZ + 5, mat.iron);
  // Timber log resting on the saw carriage.
  g.box(sawX - 10, FLOOR_1 + 13, sawZ - 3, sawX - 2, FLOOR_1 + 16, sawZ - 1, mat.logBark);
  g.box(sawX - 10, FLOOR_1 + 13, sawZ - 3, sawX - 10, FLOOR_1 + 16, sawZ - 1, mat.logEnd);

  // Projecting 2F Timber Pulley Hoist Jib (悬挑木梁滑轮吊臂) above central porch.
  g.box(PLAN_MID - 2, PLATE - 8, PLAN_D - 4, PLAN_MID + 2, PLATE - 4, PLAN_D + 22, mat.timberDark);
  for (let s = 0; s < 14; s += 1) {
    g.box(PLAN_MID - 1, PLATE - 21 + s, PLAN_D + 2 + s, PLAN_MID + 1, PLATE - 19 + s, PLAN_D + 3 + s, mat.timber);
  }
  // Small gable hood over hoist beam.
  for (let s = 0; s <= 9; s += 1) {
    const span = 9 - s;
    g.box(PLAN_MID - span, PLATE - 3 + s, PLAN_D - 2, PLAN_MID + span, PLATE - 3 + s, PLAN_D + 23, mat.roofShingle);
  }
  // Forged iron pulley wheel & hanging hoist rope with timber sling hook.
  g.box(PLAN_MID - 2, PLATE - 13, PLAN_D + 16, PLAN_MID + 2, PLATE - 9, PLAN_D + 20, mat.iron);
  g.box(PLAN_MID, FLOOR_2 + 12, PLAN_D + 18, PLAN_MID, PLATE - 13, PLAN_D + 18, mat.rope);
  g.box(PLAN_MID - 2, FLOOR_2 + 8, PLAN_D + 17, PLAN_MID + 2, FLOOR_2 + 12, PLAN_D + 19, mat.iron);

  // Carpenter's Square & Guild Signboard (木工规矩招牌) on front-right porch post.
  const signX = porchX1 - 3;
  const signY = 46;
  g.box(signX, signY + 4, porchZ1, signX, signY + 5, porchZ1 + 14, mat.iron);
  g.box(signX, signY + 1, porchZ1 + 4, signX, signY + 4, porchZ1 + 4, mat.iron);
  g.box(signX, signY + 1, porchZ1 + 12, signX, signY + 4, porchZ1 + 12, mat.iron);
  g.box(signX - 1, signY - 11, porchZ1 + 2, signX + 1, signY + 1, porchZ1 + 14, mat.timberDark);
  // Brass L-shaped carpenter's square relief on signboard.
  g.box(signX - 2, signY - 9, porchZ1 + 5, signX + 2, signY - 2, porchZ1 + 6, mat.brass);
  g.box(signX - 2, signY - 9, porchZ1 + 5, signX + 2, signY - 8, porchZ1 + 11, mat.brass);

  // Warm exposed-core workshop lanterns (`emissive_lamp`).
  addWorkshopLantern(g, PLAN_MID - 16, 46, porchZ1 - 2, mat);
  addWorkshopLantern(g, PLAN_MID + 16, 46, porchZ1 - 2, mat);
  addWorkshopLantern(g, PLAN_MID - 32, 46, porchZ1 - 2, mat);
  addWorkshopLantern(g, PLAN_MID + 32, 46, porchZ1 - 2, mat);

  // =========================================================================
  // 5. LEFT-FLANK COVERED LOG STORAGE RACK & YARD PIERS (SOLID TO gy=0)
  // =========================================================================
  const shedX0 = PLAN_A - 18;
  const shedZ0 = PLAN_C + 18;
  const shedZ1 = PLAN_D - 18;
  // Solid stone yard piers under the log storage shed grounded to gy=0.
  for (const sz of [shedZ0 + 2, 86, shedZ1 - 2]) {
    g.box(shedX0, 0, sz - 3, PLAN_A - 1, GRADE, sz + 3, mat.plinth);
    g.box(shedX0, GRADE - 1, sz - 3, PLAN_A - 1, GRADE, sz + 3, mat.plinthCap);
    // Shed timber posts.
    g.box(shedX0 + 1, GRADE + 1, sz - 1, shedX0 + 3, 48, sz + 1, mat.timberDark);
  }
  // Stacked timber logs on wooden rack cradle.
  g.box(shedX0 + 2, GRADE + 1, shedZ0 + 6, PLAN_A - 2, GRADE + 4, shedZ1 - 6, mat.timberDark);
  const logRows = [
    { y: GRADE + 5, xList: [shedX0 + 4, shedX0 + 10, PLAN_A - 5] },
    { y: GRADE + 10, xList: [shedX0 + 7, PLAN_A - 8] },
    { y: GRADE + 15, xList: [shedX0 + 10] },
  ];
  for (const row of logRows) {
    for (const lx of row.xList) {
      g.box(lx - 2, row.y, shedZ0 + 8, lx + 2, row.y + 4, shedZ1 - 8, mat.logBark);
      g.box(lx - 1, row.y + 1, shedZ0 + 8, lx + 1, row.y + 3, shedZ0 + 8, mat.logEnd);
      g.box(lx - 1, row.y + 1, shedZ1 - 8, lx + 1, row.y + 3, shedZ1 - 8, mat.logEnd);
    }
  }
  // Sloped wood-shingle lean-to shed roof over log rack.
  for (let dx = 1; dx <= 20; dx += 1) {
    const ry = 60 - Math.floor(dx * 0.55);
    g.box(PLAN_A - dx, ry, shedZ0 - 2, PLAN_A - dx, ry + 1, shedZ1 + 2, mat.roofShingle);
  }

  // =========================================================================
  // 6. REAR LUMBER DELIVERY ARCH & DOWNSPOUTS
  // =========================================================================
  g.clear(PLAN_MID - 11, FLOOR_1 + 1, PLAN_C - 5, PLAN_MID + 11, FLOOR_1 + 24, PLAN_C + 5);
  archRing(stampRear, {
    center: PLAN_MID,
    spring: FLOOR_1 + 22,
    radius: 11,
    thickness: 4,
    depth: 5,
    stone: mat.trim,
    joint: mat.trimDark,
    key: mat.timberDark,
  });
  for (let dx = -10; dx <= 10; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clear(PLAN_MID + dx, FLOOR_1 + 22, PLAN_C - 3, PLAN_MID + dx, FLOOR_1 + 22 + dyMax, PLAN_C + 4);
  }
  addWorkshopLantern(g, PLAN_MID - 16, FLOOR_1 + 24, PLAN_C - 3, mat);
  addWorkshopLantern(g, PLAN_MID + 16, FLOOR_1 + 24, PLAN_C - 3, mat);

  // =========================================================================
  // 7. REAL 2-STORY WALKABLE INTERIOR (SAWMILL BENCH, JOINERY LOFT & STAIRS)
  // =========================================================================
  for (const px of [78, 142]) {
    for (const pz of [68, 104]) {
      g.box(px - 2, FLOOR_1 + 1, pz - 2, px + 2, FLOOR_2 - 3, pz + 2, mat.timberDark);
      g.box(px - 2, FLOOR_2 + 1, pz - 2, px + 2, PLATE - 2, pz + 2, mat.timber);
    }
  }

  // 1F Central Heavy Sawmill Table & Planing Workbench.
  g.box(92, FLOOR_1 + 1, 76, 128, FLOOR_1 + 12, 92, mat.timberDark);
  g.clear(96, FLOOR_1 + 1, 78, 124, FLOOR_1 + 9, 90);
  g.box(91, FLOOR_1 + 12, 75, 129, FLOOR_1 + 13, 93, mat.timberLight);
  g.box(109, FLOOR_1 + 13, 80, 111, FLOOR_1 + 20, 88, mat.steel);
  // Planing bench & neatly stacked cut lumber planks along east wall.
  g.box(PLAN_B - 20, FLOOR_1 + 1, 66, PLAN_B - 8, FLOOR_1 + 12, 108, mat.timber);
  g.box(PLAN_B - 19, FLOOR_1 + 13, 70, PLAN_B - 9, FLOOR_1 + 15, 104, mat.lumberCut);

  // Interior timber staircase (1F -> 2F) in northwest bay with stairwell opening.
  g.clear(46, FLOOR_2 - 3, 46, 62, FLOOR_2 + 2, 84);
  for (let step = 0; step < 26; step += 1) {
    const sy = FLOOR_1 + 1 + step * 2;
    const sz = 82 - step;
    g.box(46, FLOOR_1 + 1, sz, 60, sy, sz + 1, mat.timberDark);
    g.box(46, sy, sz, 60, sy + 1, sz + 1, mat.timberLight);
  }
  g.box(61, FLOOR_2 + 1, 46, 62, FLOOR_2 + 13, 84, mat.timber);
  g.clear(61, FLOOR_2 + 2, 48, 62, FLOOR_2 + 10, 82);

  // 2F Fine Mortise-and-Tenon Joinery Bench & Cured-Lumber Storage Racks.
  g.box(90, FLOOR_2 + 1, 76, 130, FLOOR_2 + 12, 96, mat.timberDark);
  g.clear(94, FLOOR_2 + 1, 78, 126, FLOOR_2 + 9, 94);
  g.box(89, FLOOR_2 + 12, 75, 131, FLOOR_2 + 13, 97, mat.lumberCut);
  // Cured-lumber horizontal storage racks along east wall.
  for (const ry of [FLOOR_2 + 6, FLOOR_2 + 16, FLOOR_2 + 26]) {
    g.box(PLAN_B - 18, ry, 54, PLAN_B - 6, ry + 2, 114, mat.lumberCut);
  }

  // =========================================================================
  // 8. STEEP PITCHED WOOD-SHINGLE ROOF & RIDGE BEAM
  // =========================================================================
  lockRoof(g, {
    x0: PLAN_A,
    x1: PLAN_B,
    z0: PLAN_C,
    z1: PLAN_D,
    plate: PLATE,
    rise: 42,
    hip: true,
    kick: 0,
    sag: 0,
    cover: mat.roofShingle,
    wall: mat.plaster,
    over: 6,
  });
  g.box(PLAN_A + 38, PLATE + 42, 85, PLAN_B - 38, PLATE + 44, 87, mat.roofRidge);

  // =========================================================================
  // 9. COMPUTE OCCUPIED CENTER & CARVE 25 TRUE GLASS WINDOWS + 4 DORMERS + 6 BANNERS
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    (gy - GRADE) * VS,
    (gz - occ.cz) * VS,
  ];

  const glassPanes = [];
  const clothParts = [];

  // Front windows (5 panes).
  for (const wx of [PLAN_A + 28, PLAN_B - 28]) {
    carveTimberGridWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 14, 7, 20, mat, glassPanes, local);
    carveTimberGridWindow(g, 'front', PLAN_D, wx, FLOOR_2 + 10, 7, 20, mat, glassPanes, local);
  }
  carveTimberGridWindow(g, 'front', PLAN_D, PLAN_MID, FLOOR_2 + 10, 8, 20, mat, glassPanes, local);

  // Rear windows (5 panes).
  for (const wx of [PLAN_A + 28, PLAN_B - 28]) {
    carveTimberGridWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 14, 7, 20, mat, glassPanes, local);
    carveTimberGridWindow(g, 'rear', PLAN_C, wx, FLOOR_2 + 10, 7, 20, mat, glassPanes, local);
  }
  carveTimberGridWindow(g, 'rear', PLAN_C, PLAN_MID, FLOOR_2 + 10, 8, 20, mat, glassPanes, local);

  // Left flank windows (5 panes: 1F flanking shed ends + 2F 3 bays above shed roof).
  for (const wz of [PLAN_C + 10, PLAN_D - 10]) {
    carveTimberGridWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 14, 5, 18, mat, glassPanes, local);
  }
  for (const wz of [PLAN_C + 22, 86, PLAN_D - 22]) {
    carveTimberGridWindow(g, 'left', PLAN_A, wz, FLOOR_2 + 10, 7, 20, mat, glassPanes, local);
  }

  // Right flank 3-bay windows across 1F & 2F (6 panes).
  for (const wz of [PLAN_C + 22, 86, PLAN_D - 22]) {
    carveTimberGridWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 14, 7, 20, mat, glassPanes, local);
    carveTimberGridWindow(g, 'right', PLAN_B, wz, FLOOR_2 + 10, 7, 20, mat, glassPanes, local);
  }

  // 4 Steep Wood-Shingle Roof Dormers (2 front + 2 rear -> total 25 glassPanes >= 18).
  addShingleDormer(g, PLAN_A + 32, PLAN_D - 10, PLATE + 8, 1, mat, glassPanes, local);
  addShingleDormer(g, PLAN_B - 32, PLAN_D - 10, PLATE + 8, 1, mat, glassPanes, local);
  addShingleDormer(g, PLAN_A + 32, PLAN_C + 10, PLATE + 8, -1, mat, glassPanes, local);
  addShingleDormer(g, PLAN_B - 32, PLAN_C + 10, PLATE + 8, -1, mat, glassPanes, local);

  // 6 Carpenter Guild Banners (`clothParts >= 4`).
  for (const [bx, tint] of [
    [porchX0 + 3, 0x3b6645],
    [PLAN_MID - 16, 0xc28e2e],
    [PLAN_MID + 16, 0xc28e2e],
    [porchX1 - 3, 0x3b6645],
  ]) {
    clothParts.push({
      position: local(bx, FLOOR_2 + 22, PLAN_D + 5),
      size: [0.68, 1.95],
      tint,
      pin: 'top',
      amplitude: 0.06,
    });
  }
  for (const bx of [PLAN_MID - 20, PLAN_MID + 20]) {
    clothParts.push({
      position: local(bx, FLOOR_2 + 22, PLAN_C - 5),
      size: [0.64, 1.85],
      tint: 0x3b6645,
      rotationY: Math.PI,
      pin: 'top',
      amplitude: 0.06,
    });
  }

  // =========================================================================
  // 10. FINALIZE V3 MASTERCRAFT HANDLE WITH GRADE SHIFT & METADATA
  // =========================================================================
  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: GRADE * VS,
    minY: -(GRADE * VS),
    slopeSkirt: true,
    solidFootings: true,
    logYardPierFootings: true,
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
