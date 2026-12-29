import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
const _lockRoofWithMat = (targetGrid, opts) => {
  const _roofG = new Proxy(targetGrid, {
    get(t, p) {
      if (p === 'box') return (x0, y0, z0, x1, y1, z1, c, k = 'tile') => t.box(x0, y0, z0, x1, y1, z1, c, k);
      const v = t[p];
      return typeof v === 'function' ? v.bind(t) : v;
    },
  });
  return lockRoof(_roofG, opts);
};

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
  minY: 0,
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
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.iron, 'iron');
  g.box(x - 1, y + 4, z - 1, x + 1, y + 4, z + 1, mat.iron, 'iron');
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.lampGlow, 'emissive_rune');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.brass, 'brass');
}

function carveTimberGridWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassPanes, local) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const zMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clearBox(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    g.box(centerAlong - halfW - 2, y0 - 2, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.timberDark, 'timber');
    g.box(centerAlong - halfW - 1, y0 - 4, wallCoord, centerAlong - halfW + 1, y0 - 2, wallCoord + out * 2, mat.timber, 'timber');
    g.box(centerAlong + halfW - 1, y0 - 4, wallCoord, centerAlong + halfW + 1, y0 - 2, wallCoord + out * 2, mat.timber, 'timber');

    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.timber, 'timber');
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.timber, 'timber');
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 3, wallCoord + out * 3, mat.timberDark, 'timber');

    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.timberDark, 'timber');
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.5), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.5), barZ, mat.timberDark, 'timber');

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

    g.clearBox(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 2, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.timberDark, 'timber');
    g.box(wallCoord, y0 - 4, centerAlong - halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong - halfW + 1, mat.timber, 'timber');
    g.box(wallCoord, y0 - 4, centerAlong + halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong + halfW + 1, mat.timber, 'timber');

    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.timber, 'timber');
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.timber, 'timber');
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 3, y1 + 3, centerAlong + halfW + 2, mat.timberDark, 'timber');

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.timberDark, 'timber');
    g.box(barX, y0 + Math.floor(height * 0.5), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.5), centerAlong + halfW - 1, mat.timberDark, 'timber');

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

  g.box(cx - halfW, baseY, z0, cx + halfW, baseY + h, z1, mat.plaster, 'plaster');
  g.clearBox(cx - halfW + 2, baseY + 2, z0 + 1, cx + halfW - 2, baseY + h - 2, z1 - 1);
  g.clearBox(cx - halfW + 2, baseY + 2, zFace - outSign * 2, cx + halfW - 2, baseY + h - 2, zFace + outSign);

  g.box(cx - halfW - 1, baseY, zFace, cx + halfW + 1, baseY + 1, zFace + outSign * 2, mat.timberDark, 'timber');
  g.box(cx, baseY + 2, zFace, cx, baseY + h - 2, zFace, mat.timberDark, 'timber');
  for (let step = 0; step <= halfW + 2; step += 1) {
    const ry = baseY + h + step;
    const span = halfW + 2 - step;
    g.box(cx - span, ry, z0 - 1, cx + span, ry, z1 + 1, mat.roofShingle, 'tile');
    g.box(cx - span, ry, zFace + outSign, cx + span, ry, zFace + outSign * 2, mat.timberDark, 'timber');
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
      g.box(ul - 1, y, wallCoord + out, ul + 1, y, wallCoord + out * 2, mat.timber, 'timber');
      g.box(ur - 1, y, wallCoord + out, ur + 1, y, wallCoord + out * 2, mat.timber, 'timber');
    } else {
      g.box(wallCoord + out, y, ul - 1, wallCoord + out * 2, y, ul + 1, mat.timber, 'timber');
      g.box(wallCoord + out, y, ur - 1, wallCoord + out * 2, y, ur + 1, mat.timber, 'timber');
    }
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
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

  const _stampFrontRaw = wallFrame(g, 'front', PLAN_D);
  const stampFront = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _stampFrontRaw(u0, v0, d0, u1, v1, d1, c, k);
  const _stampRearRaw = wallFrame(g, 'rear', PLAN_C);
  const stampRear = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _stampRearRaw(u0, v0, d0, u1, v1, d1, c, k);
  const _stampLeftRaw = wallFrame(g, 'left', PLAN_A);
  const stampLeft = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _stampLeftRaw(u0, v0, d0, u1, v1, d1, c, k);
  const _stampRightRaw = wallFrame(g, 'right', PLAN_B);
  const stampRight = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _stampRightRaw(u0, v0, d0, u1, v1, d1, c, k);

  // =========================================================================
  // 1. HEAVY TIMBER-AND-STONE SAWMILL PLINTH, PORCH FOOTINGS & LOADING RAMP (TO gy=0)
  // =========================================================================
  g.box(PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.plinth, 'ashlar');
  g.box(PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 6, PLAN_D + 5, mat.plinth, 'ashlar');
  g.box(PLAN_A - 4, GRADE - 2, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.plinthCap, 'ashlar');

  // Front open sawmill porch deck & solid stone column footings grounded to gy=0.
  const porchX0 = PLAN_A + 10;
  const porchX1 = PLAN_B - 10;
  const porchZ1 = PLAN_D + 20;
  g.box(porchX0, 0, PLAN_D + 1, porchX1, GRADE - 2, porchZ1, mat.plinth, 'ashlar');
  g.box(porchX0, GRADE - 1, PLAN_D + 1, porchX1, GRADE, porchZ1, mat.floorWood, 'timber');
  g.box(porchX0 - 1, GRADE - 2, porchZ1 - 1, porchX1 + 1, GRADE, porchZ1 + 1, mat.timberDark, 'timber');

  // Wide front timber-and-stone loading ramp grounded to gy=0.
  for (let step = 0; step < 12; step += 1) {
    const h = Math.max(2, GRADE - step);
    g.box(PLAN_MID - 22, 0, porchZ1 + 1 + step, PLAN_MID + 22, h, porchZ1 + 1 + step, mat.plinth, 'ashlar');
    g.box(PLAN_MID - 22, h, porchZ1 + 1 + step, PLAN_MID + 22, h, porchZ1 + 1 + step, mat.timberLight, 'timber');
  }
  for (const rx of [PLAN_MID - 24, PLAN_MID + 22]) {
    g.box(rx, 0, porchZ1 + 1, rx + 2, GRADE + 3, porchZ1 + 12, mat.plinthCap, 'ashlar');
  }

  // Rear lumber delivery apron grounded to gy=0.
  g.box(PLAN_MID - 20, 0, PLAN_C - 14, PLAN_MID + 20, GRADE, PLAN_C - 1, mat.plinth, 'ashlar');
  g.box(PLAN_MID - 21, GRADE - 1, PLAN_C - 14, PLAN_MID + 21, GRADE, PLAN_C - 1, mat.plinthCap, 'ashlar');

  // =========================================================================
  // 2. MAIN 2-STORY SHELL (STONE 1F + HALF-TIMBERED PLASTER 2F) & FLOOR SLABS
  // =========================================================================
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_B, FLOOR_2, PLAN_D, mat.stone, 'ashlar');
  g.box(PLAN_A, FLOOR_2 + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.plaster, 'plaster');

  g.clearBox(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_2 - 3, PLAN_D - 4);
  g.clearBox(PLAN_A + 4, FLOOR_2 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 2, PLAN_D - 4);

  g.box(PLAN_A + 4, FLOOR_1, PLAN_C + 4, PLAN_B - 4, FLOOR_1, PLAN_D - 4, mat.floorStone, 'stone');
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood, 'timber');
  for (let bx = PLAN_A + 12; bx <= PLAN_B - 12; bx += 16) {
    g.box(bx - 1, FLOOR_2 - 4, PLAN_C + 4, bx + 1, FLOOR_2 - 3, PLAN_D - 4, mat.timberDark, 'timber');
    g.box(bx - 1, PLATE - 3, PLAN_C + 4, bx + 1, PLATE - 1, PLAN_D - 4, mat.timberDark, 'timber');
  }

  // Timber belt course & eaves cornice with projecting joist corbels.
  for (const by of [FLOOR_2, PLATE]) {
    g.box(PLAN_A - 2, by - 2, PLAN_C - 2, PLAN_B + 2, by + 1, PLAN_D + 2, mat.timberDark, 'timber');
    g.clearBox(PLAN_A + 4, by - 2, PLAN_C + 4, PLAN_B - 4, by + 1, PLAN_D - 4);
  }
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood, 'timber');

  for (let jx = PLAN_A + 6; jx <= PLAN_B - 6; jx += 10) {
    g.box(jx - 1, FLOOR_2 - 5, PLAN_D + 1, jx + 1, FLOOR_2 - 2, PLAN_D + 4, mat.timber, 'timber');
    g.box(jx - 1, FLOOR_2 - 5, PLAN_C - 4, jx + 1, FLOOR_2 - 2, PLAN_C - 1, mat.timber, 'timber');
    g.box(jx - 1, PLATE - 5, PLAN_D + 1, jx + 1, PLATE - 2, PLAN_D + 5, mat.timberDark, 'timber');
    g.box(jx - 1, PLATE - 5, PLAN_C - 5, jx + 1, PLATE - 2, PLAN_C - 1, mat.timberDark, 'timber');
  }
  for (let jz = PLAN_C + 6; jz <= PLAN_D - 6; jz += 10) {
    g.box(PLAN_A - 4, FLOOR_2 - 5, jz - 1, PLAN_A - 1, FLOOR_2 - 2, jz + 1, mat.timber, 'timber');
    g.box(PLAN_B + 1, FLOOR_2 - 5, jz - 1, PLAN_B + 4, FLOOR_2 - 2, jz + 1, mat.timber, 'timber');
    g.box(PLAN_A - 5, PLATE - 5, jz - 1, PLAN_A - 1, PLATE - 2, jz + 1, mat.timberDark, 'timber');
    g.box(PLAN_B + 1, PLATE - 5, jz - 1, PLAN_B + 5, PLATE - 2, jz + 1, mat.timberDark, 'timber');
  }

  // 2F Vertical timber posts & chevron diagonal bracing trusses (木构人字斜撑桁架).
  for (let tx = PLAN_A; tx <= PLAN_B; tx += 24) {
    g.box(tx - 1, FLOOR_2 + 1, PLAN_D - 1, tx + 1, PLATE - 2, PLAN_D + 2, mat.timberDark, 'timber');
    g.box(tx - 1, FLOOR_2 + 1, PLAN_C - 2, tx + 1, PLATE - 2, PLAN_C + 1, mat.timberDark, 'timber');
  }
  for (let tz = PLAN_C; tz <= PLAN_D; tz += 26) {
    g.box(PLAN_A - 2, FLOOR_2 + 1, tz - 1, PLAN_A + 1, PLATE - 2, tz + 1, mat.timberDark, 'timber');
    g.box(PLAN_B - 1, FLOOR_2 + 1, tz - 1, PLAN_B + 2, PLATE - 2, tz + 1, mat.timberDark, 'timber');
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
  g.clearBox(PLAN_MID - 13, FLOOR_1 + 1, PLAN_D - 5, PLAN_MID + 13, FLOOR_1 + 26, PLAN_D + 5);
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
    g.clearBox(PLAN_MID + dx, FLOOR_1 + 24, PLAN_D - 4, PLAN_MID + dx, FLOOR_1 + 24 + dyMax, PLAN_D + 2);
  }

  // Heavy oak porch columns on stone plinths + transverse truss beams + sloped shingle roof.
  const porchPosts = [porchX0 + 3, PLAN_MID - 32, PLAN_MID - 16, PLAN_MID + 16, PLAN_MID + 32, porchX1 - 3];
  for (const px of porchPosts) {
    g.box(px - 3, GRADE + 1, porchZ1 - 5, px + 3, GRADE + 7, porchZ1, mat.plinthCap, 'ashlar');
    g.box(px - 2, GRADE + 7, porchZ1 - 4, px + 2, 54, porchZ1 - 1, mat.timberDark, 'timber');
    g.box(px - 1, 52, PLAN_D + 1, px + 1, 55, porchZ1, mat.timber, 'timber');
    // Diagonal knee braces on porch posts.
    for (let s = 0; s < 8; s += 1) {
      g.box(px - 1, 44 + s, porchZ1 - 4 - s, px + 1, 45 + s, porchZ1 - 3 - s, mat.timberLight, 'timber');
    }
  }
  // Porch header beam & sloped wood-shingle porch roof.
  g.box(porchX0, 52, porchZ1 - 4, porchX1, 55, porchZ1, mat.timberDark, 'timber');
  for (let dz = 1; dz <= 21; dz += 1) {
    const ry = 65 - Math.floor(dz * 0.48);
    g.box(porchX0 - 2, ry, PLAN_D + dz, porchX1 + 2, ry + 1, PLAN_D + dz, mat.roofShingle, 'tile');
  }

  // Detailed Gear & Circular Saw Frame (精雕齿轮锯架) mounted on the front-left porch bay.
  const sawX = PLAN_MID - 44;
  const sawZ = PLAN_D + 10;
  g.box(sawX - 8, FLOOR_1 + 1, sawZ - 4, sawX + 8, FLOOR_1 + 11, sawZ + 4, mat.timberDark, 'timber');
  g.clearBox(sawX - 5, FLOOR_1 + 1, sawZ - 3, sawX + 5, FLOOR_1 + 8, sawZ + 3);
  g.box(sawX - 9, FLOOR_1 + 11, sawZ - 5, sawX + 9, FLOOR_1 + 12, sawZ + 5, mat.timberLight, 'timber');
  // Circular steel saw blade & iron drive gear.
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const r2 = dx * dx + dy * dy;
      if (r2 <= 27 && r2 >= 4) {
        g.box(sawX + dx, FLOOR_1 + 14 + dy, sawZ, sawX + dx, FLOOR_1 + 14 + dy, sawZ, mat.steel, 'forged_metal');
      }
    }
  }
  g.box(sawX - 1, FLOOR_1 + 13, sawZ - 2, sawX + 1, FLOOR_1 + 15, sawZ + 5, mat.iron, 'iron');
  // Timber log resting on the saw carriage.
  g.box(sawX - 10, FLOOR_1 + 13, sawZ - 3, sawX - 2, FLOOR_1 + 16, sawZ - 1, mat.logBark, 'timber');
  g.box(sawX - 10, FLOOR_1 + 13, sawZ - 3, sawX - 10, FLOOR_1 + 16, sawZ - 1, mat.logEnd, 'endgrain');

  // Projecting 2F Timber Pulley Hoist Jib (悬挑木梁滑轮吊臂) above central porch.
  g.box(PLAN_MID - 2, PLATE - 8, PLAN_D - 4, PLAN_MID + 2, PLATE - 4, PLAN_D + 22, mat.timberDark, 'timber');
  for (let s = 0; s < 14; s += 1) {
    g.box(PLAN_MID - 1, PLATE - 21 + s, PLAN_D + 2 + s, PLAN_MID + 1, PLATE - 19 + s, PLAN_D + 3 + s, mat.timber, 'timber');
  }
  // Small gable hood over hoist beam.
  for (let s = 0; s <= 9; s += 1) {
    const span = 9 - s;
    g.box(PLAN_MID - span, PLATE - 3 + s, PLAN_D - 2, PLAN_MID + span, PLATE - 3 + s, PLAN_D + 23, mat.roofShingle, 'tile');
  }
  // Forged iron pulley wheel & hanging hoist rope with timber sling hook.
  g.box(PLAN_MID - 2, PLATE - 13, PLAN_D + 16, PLAN_MID + 2, PLATE - 9, PLAN_D + 20, mat.iron, 'iron');
  g.box(PLAN_MID, FLOOR_2 + 12, PLAN_D + 18, PLAN_MID, PLATE - 13, PLAN_D + 18, mat.rope, 'fabric');
  g.box(PLAN_MID - 2, FLOOR_2 + 8, PLAN_D + 17, PLAN_MID + 2, FLOOR_2 + 12, PLAN_D + 19, mat.iron, 'iron');

  // Carpenter's Square & Guild Signboard (木工规矩招牌) on front-right porch post.
  const signX = porchX1 - 3;
  const signY = 46;
  g.box(signX, signY + 4, porchZ1, signX, signY + 5, porchZ1 + 14, mat.iron, 'iron');
  g.box(signX, signY + 1, porchZ1 + 4, signX, signY + 4, porchZ1 + 4, mat.iron, 'iron');
  g.box(signX, signY + 1, porchZ1 + 12, signX, signY + 4, porchZ1 + 12, mat.iron, 'iron');
  g.box(signX - 1, signY - 11, porchZ1 + 2, signX + 1, signY + 1, porchZ1 + 14, mat.timberDark, 'timber');
  // Brass L-shaped carpenter's square relief on signboard.
  g.box(signX - 2, signY - 9, porchZ1 + 5, signX + 2, signY - 2, porchZ1 + 6, mat.brass, 'brass');
  g.box(signX - 2, signY - 9, porchZ1 + 5, signX + 2, signY - 8, porchZ1 + 11, mat.brass, 'brass');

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
    g.box(shedX0, 0, sz - 3, PLAN_A - 1, GRADE, sz + 3, mat.plinth, 'ashlar');
    g.box(shedX0, GRADE - 1, sz - 3, PLAN_A - 1, GRADE, sz + 3, mat.plinthCap, 'ashlar');
    // Shed timber posts.
    g.box(shedX0 + 1, GRADE + 1, sz - 1, shedX0 + 3, 48, sz + 1, mat.timberDark, 'timber');
  }
  // Stacked timber logs on wooden rack cradle.
  g.box(shedX0 + 2, GRADE + 1, shedZ0 + 6, PLAN_A - 2, GRADE + 4, shedZ1 - 6, mat.timberDark, 'timber');
  const logRows = [
    { y: GRADE + 5, xList: [shedX0 + 4, shedX0 + 10, PLAN_A - 5] },
    { y: GRADE + 10, xList: [shedX0 + 7, PLAN_A - 8] },
    { y: GRADE + 15, xList: [shedX0 + 10] },
  ];
  for (const row of logRows) {
    for (const lx of row.xList) {
      g.box(lx - 2, row.y, shedZ0 + 8, lx + 2, row.y + 4, shedZ1 - 8, mat.logBark, 'timber');
      g.box(lx - 1, row.y + 1, shedZ0 + 8, lx + 1, row.y + 3, shedZ0 + 8, mat.logEnd, 'endgrain');
      g.box(lx - 1, row.y + 1, shedZ1 - 8, lx + 1, row.y + 3, shedZ1 - 8, mat.logEnd, 'endgrain');
    }
  }
  // Sloped wood-shingle lean-to shed roof over log rack.
  for (let dx = 1; dx <= 20; dx += 1) {
    const ry = 60 - Math.floor(dx * 0.55);
    g.box(PLAN_A - dx, ry, shedZ0 - 2, PLAN_A - dx, ry + 1, shedZ1 + 2, mat.roofShingle, 'tile');
  }

  // =========================================================================
  // 6. REAR LUMBER DELIVERY ARCH & DOWNSPOUTS
  // =========================================================================
  g.clearBox(PLAN_MID - 11, FLOOR_1 + 1, PLAN_C - 5, PLAN_MID + 11, FLOOR_1 + 24, PLAN_C + 5);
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
    g.clearBox(PLAN_MID + dx, FLOOR_1 + 22, PLAN_C - 3, PLAN_MID + dx, FLOOR_1 + 22 + dyMax, PLAN_C + 4);
  }
  addWorkshopLantern(g, PLAN_MID - 16, FLOOR_1 + 24, PLAN_C - 3, mat);
  addWorkshopLantern(g, PLAN_MID + 16, FLOOR_1 + 24, PLAN_C - 3, mat);

  // =========================================================================
  // 7. REAL 2-STORY WALKABLE INTERIOR (SAWMILL BENCH, JOINERY LOFT & STAIRS)
  // =========================================================================
  for (const px of [78, 142]) {
    for (const pz of [68, 104]) {
      g.box(px - 2, FLOOR_1 + 1, pz - 2, px + 2, FLOOR_2 - 3, pz + 2, mat.timberDark, 'timber');
      g.box(px - 2, FLOOR_2 + 1, pz - 2, px + 2, PLATE - 2, pz + 2, mat.timber, 'timber');
    }
  }

  // 1F Central Heavy Sawmill Table & Planing Workbench.
  g.box(92, FLOOR_1 + 1, 76, 128, FLOOR_1 + 12, 92, mat.timberDark, 'timber');
  g.clearBox(96, FLOOR_1 + 1, 78, 124, FLOOR_1 + 9, 90);
  g.box(91, FLOOR_1 + 12, 75, 129, FLOOR_1 + 13, 93, mat.timberLight, 'timber');
  g.box(109, FLOOR_1 + 13, 80, 111, FLOOR_1 + 20, 88, mat.steel, 'forged_metal');
  // Planing bench & neatly stacked cut lumber planks along east wall.
  g.box(PLAN_B - 20, FLOOR_1 + 1, 66, PLAN_B - 8, FLOOR_1 + 12, 108, mat.timber, 'timber');
  g.box(PLAN_B - 19, FLOOR_1 + 13, 70, PLAN_B - 9, FLOOR_1 + 15, 104, mat.lumberCut, 'endgrain');

  // Interior timber staircase (1F -> 2F) in northwest bay with stairwell opening.
  g.clearBox(46, FLOOR_2 - 3, 46, 62, FLOOR_2 + 2, 84);
  for (let step = 0; step < 26; step += 1) {
    const sy = FLOOR_1 + 1 + step * 2;
    const sz = 82 - step;
    g.box(46, FLOOR_1 + 1, sz, 60, sy, sz + 1, mat.timberDark, 'timber');
    g.box(46, sy, sz, 60, sy + 1, sz + 1, mat.timberLight, 'timber');
  }
  g.box(61, FLOOR_2 + 1, 46, 62, FLOOR_2 + 13, 84, mat.timber, 'timber');
  g.clearBox(61, FLOOR_2 + 2, 48, 62, FLOOR_2 + 10, 82);

  // 2F Fine Mortise-and-Tenon Joinery Bench & Cured-Lumber Storage Racks.
  g.box(90, FLOOR_2 + 1, 76, 130, FLOOR_2 + 12, 96, mat.timberDark, 'timber');
  g.clearBox(94, FLOOR_2 + 1, 78, 126, FLOOR_2 + 9, 94);
  g.box(89, FLOOR_2 + 12, 75, 131, FLOOR_2 + 13, 97, mat.lumberCut, 'endgrain');
  // Cured-lumber horizontal storage racks along east wall.
  for (const ry of [FLOOR_2 + 6, FLOOR_2 + 16, FLOOR_2 + 26]) {
    g.box(PLAN_B - 18, ry, 54, PLAN_B - 6, ry + 2, 114, mat.lumberCut, 'endgrain');
  }

  // =========================================================================
  // 8. STEEP PITCHED WOOD-SHINGLE ROOF & RIDGE BEAM
  // =========================================================================
  _lockRoofWithMat(g, {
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
  g.box(PLAN_A + 38, PLATE + 42, 85, PLAN_B - 38, PLATE + 44, 87, mat.roofRidge, 'tile');

  // =========================================================================
  // 9. COMPUTE OCCUPIED CENTER & CARVE 25 TRUE GLASS WINDOWS + 4 DORMERS + 6 BANNERS
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    gy * VS,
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
    minY: 0,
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
    groundOffsetY: 0,
  });

  // Rebased to minY = 0.0m (no negative grade shift)
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.5313},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.6313},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.5313},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1222,"y":0,"z":0.0328},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1222,"y":0,"z":-0.7172},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1222,"y":0,"z":0.0328},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1222,"y":0,"z":1.1803},"yaw":3.1416},"contactLocal":{"position":{"x":1.1222,"y":0,"z":0.4303},"yaw":3.1416},"exitLocal":{"position":{"x":1.1222,"y":0,"z":1.1803},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1222,"y":0,"z":-0.1606},"yaw":3.1416},"contactLocal":{"position":{"x":1.1222,"y":0,"z":-0.8606},"yaw":3.1416},"exitLocal":{"position":{"x":1.1222,"y":0,"z":-0.1606},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.6313]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1222,0,-0.7172],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.1222,0,0.4303]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1222,0,-0.8606],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.4876,10.925,10.3626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2743,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.9494,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.2743,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-1.9494,"z":0,"hx":2.1119,"hz":3.6338,"floorY":0,"ceiling":3.1},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.1519,"z":0,"hx":1.9094,"hz":3.6338,"floorY":0,"ceiling":3.1},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-1.9494,"z":0,"hx":2.1119,"hz":3.6338,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":2.1519,"z":0,"hx":1.9094,"hz":3.6338,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-0.8934,0,0],[1.1972,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-0.8934,3.25,0],[1.1972,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-1.9494,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.1519,0,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-1.9494,3.25,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[2.1519,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.2743,"z":0,"hx":1.787,"hz":3.6338,"floorY":0,"ceiling":3.1},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":1.827,"z":0,"hx":2.2344,"hz":3.6338,"floorY":0,"ceiling":3.1},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-2.2743,"z":0,"hx":1.787,"hz":3.6338,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":1.827,"z":0,"hx":2.2344,"hz":3.6338,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.3808,0,0],[0.7098,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-1.3808,3.25,0],[0.7098,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.2743,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[1.827,0,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-2.2743,3.25,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[1.827,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
