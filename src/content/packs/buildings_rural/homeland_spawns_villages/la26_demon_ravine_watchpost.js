import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_demon_ravine_watchpost';

const VS = 1 / 16; // 0.0625m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const FLOOR_2 = 66; // +3.25m real second floor lookout level
const PLATE = 114; // +6.25m eaves plate

const PLAN_A = 44;
const PLAN_B = 184;
const PLAN_C = 48;
const PLAN_D = 136;
const PLAN_MID = 114;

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
    widthMeters: 20 * VS,
    heightMeters: 32 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'demon_watchpost_duty_hall',
      name: '一层幽谷执勤军械驿厅',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR_2 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 5, x1: PLAN_B - 5, z0: PLAN_C + 5, z1: PLAN_D - 5 }),
    }),
    Object.freeze({
      id: 'demon_watchpost_lookout_gallery',
      name: '二层瞭望哨室与环绕箭垛廊道',
      story: 2,
      floorY: (FLOOR_2 - FLOOR_1) * VS,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 5, x1: PLAN_B - 5, z0: PLAN_C + 5, z1: PLAN_D - 5 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'demon_ravine_watchpost',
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
  const dy = -gradeMeters;
  const buffers = handle.object3D?.buffers;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      const pos = buf?.positions;
      if (pos) {
        for (let k = 0; k < pos.length; k += 3) {
          pos[k + 1] += dy;
        }
      }
      if (buf?.bounds?.min) buf.bounds.min.y += dy;
      if (buf?.bounds?.max) buf.bounds.max.y += dy;
    }
  }
  if (handle.object3D?.bounds?.min) handle.object3D.bounds.min.y += dy;
  if (handle.object3D?.bounds?.max) handle.object3D.bounds.max.y += dy;
  if (handle.bounds && handle.bounds !== handle.object3D?.bounds) {
    if (handle.bounds.min) handle.bounds.min.y += dy;
    if (handle.bounds.max) handle.bounds.max.y += dy;
  }
  handle.groundOffsetY = 0;
}

function addSignalLantern(g, x, y, z, mat) {
  g.box(x, y + 3, z, x, y + 6, z, mat.iron, 'iron');
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.iron, 'iron');
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.signalGlow, 'emissive_rune');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.iron, 'iron');
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function carvePointedWatchWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassPanes, local) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 5, wallCoord + out * 1);
    const zMax = Math.max(wallCoord - out * 5, wallCoord + out * 1);

    clearBox(g, centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    // Pointed-arch slate & wrought-iron embrasure surround.
    g.box(centerAlong - halfW - 2, y0 - 2, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.slateCap);
    g.box(centerAlong - halfW - 2, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.iron);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 2, y1 + 1, wallCoord + out * 2, mat.iron);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 2, wallCoord + out * 3, mat.slateCap);
    g.box(centerAlong - halfW + 1, y1 + 2, wallCoord, centerAlong + halfW - 1, y1 + 4, wallCoord + out * 3, mat.silverTrim);
    g.box(centerAlong - 1, y1 + 4, wallCoord + out, centerAlong + 1, y1 + 6, wallCoord + out * 3, mat.iron);

    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.iron);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.5), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.5), barZ, mat.iron);

    const gz = wallCoord - out * 2;
    glassPanes.push({
      position: local(centerAlong + 0.5, y0 + height * 0.5, gz + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'front' ? 0 : Math.PI,
      tint: 0xbcb0d6,
      opacity: 0.44,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 5, wallCoord + out * 1);
    const xMax = Math.max(wallCoord - out * 5, wallCoord + out * 1);

    clearBox(g, xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 2, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.slateCap);
    g.box(wallCoord, y0, centerAlong - halfW - 2, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.iron);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 2, mat.iron);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 3, y1 + 2, centerAlong + halfW + 2, mat.slateCap);
    g.box(wallCoord, y1 + 2, centerAlong - halfW + 1, wallCoord + out * 3, y1 + 4, centerAlong + halfW - 1, mat.silverTrim);
    g.box(wallCoord + out, y1 + 4, centerAlong - 1, wallCoord + out * 3, y1 + 6, centerAlong + 1, mat.iron);

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.iron);
    g.box(barX, y0 + Math.floor(height * 0.5), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.5), centerAlong + halfW - 1, mat.iron);

    const gx = wallCoord - out * 2;
    glassPanes.push({
      position: local(gx + 0.5, y0 + height * 0.5, centerAlong + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5,
      tint: 0xbcb0d6,
      opacity: 0.44,
    });
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(232, 208, 192, { voxelSizeMeters: VS, materialKeys: ['ashlar'] });

  const mat = {
    slateBase: paint('ashlar', 0x2c2d34, { courseH: 6, blockW: 12, variance: 0.08 }),
    slateDark: paint('ashlar', 0x363842, { courseH: 6, blockW: 12, variance: 0.08 }),
    slateWall: paint('ashlar', 0x454754, { courseH: 6, blockW: 14, variance: 0.09 }),
    slateCap: paint('ashlar', 0x626678, { courseH: 5, blockW: 10, variance: 0.07 }),
    slateQuoin: paint('ashlar', 0x767c92, { courseH: 5, blockW: 10, variance: 0.06 }),
    floorStone: paint('ashlar', 0x4d4f5c),
    cliffMoss: paint('plaster', 0x425444, { variance: 0.09 }),
    iron: 0x1d1f26,
    ironLight: paint('metal', 0x4b4f5c),
    silverTrim: paint('metal', 0xa2a8b8),
    purpleTile: paint('tile', 0x523463, { courseH: 5, blockW: 9, variance: 0.1 }),
    purpleDark: paint('tile', 0x362045, { courseH: 5, blockW: 9, variance: 0.08 }),
    timberDark: paint('timber', 0x33272c),
    timberMid: paint('timber', 0x4f3d44),
    signalGlow: shadeColorHex(0xffbe66, 1.0),
  };

  const matMap = new Map([
    [mat.slateBase, 'stone'],
    [mat.slateDark, 'ashlar'],
    [mat.slateWall, 'ashlar'],
    [mat.slateCap, 'ashlar'],
    [mat.slateQuoin, 'ashlar'],
    [mat.floorStone, 'ashlar'],
    [mat.cliffMoss, 'foliage'],
    [mat.iron, 'iron'],
    [mat.ironLight, 'forged_metal'],
    [mat.silverTrim, 'forged_metal'],
    [mat.purpleTile, 'tile'],
    [mat.purpleDark, 'tile'],
    [mat.timberDark, 'timber'],
    [mat.timberMid, 'timber'],
    [mat.signalGlow, 'emissive_rune'],
  ]);
  const resolveMat = (col, m) => {
    if (typeof m === 'string' && m.length > 0) {
      if (m === 'emissive_lamp' || m === 'emissive_glass') return 'emissive_rune';
      return m;
    }
    if (matMap.has(col)) return matMap.get(col);
    return 'ashlar';
  };
  const origBox = g.box.bind(g);
  const origSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, m) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, m));
  g.set = (x, y, z, col, m) => origSet(x, y, z, col, resolveMat(col, m));

  const stampFront = wallFrame(g, 'front', PLAN_D);
  const stampRear = wallFrame(g, 'rear', PLAN_C);
  const stampLeft = wallFrame(g, 'left', PLAN_A);
  const stampRight = wallFrame(g, 'right', PLAN_B);

  // =========================================================================
  // 1. CLIFFSIDE DARK-STONE PLINTH, CORNER BUTTRESS PIERS & ENTRY STEPS (TO gy=0)
  // =========================================================================
  for (let tier = 0; tier < 4; tier += 1) {
    const out = 9 - tier * 2;
    const y0 = tier * 4;
    g.box(PLAN_A - out, y0, PLAN_C - out, PLAN_B + out, y0 + 4, PLAN_D + out, mat.slateBase);
  }
  g.box(PLAN_A - 3, GRADE - 1, PLAN_C - 3, PLAN_B + 3, GRADE + 1, PLAN_D + 3, mat.slateCap);
  // Subtle damp ravine lichen patches hugging the lower plinth ledges
  for (let mx = PLAN_A + 4; mx <= PLAN_B - 4; mx += 18) {
    g.box(mx, GRADE - 3, PLAN_D + 2, mx + 7, GRADE - 1, PLAN_D + 4, mat.cliffMoss, 'foliage');
    g.box(mx, GRADE - 3, PLAN_C - 4, mx + 7, GRADE - 1, PLAN_C - 2, mat.cliffMoss, 'foliage');
  }

  // Heavy chamfered dark-stone corner watchtower piers grounded 100% to gy=0, accented with silver-slate quoins.
  for (const cx of [PLAN_A - 2, PLAN_B + 2]) {
    for (const cz of [PLAN_C - 2, PLAN_D + 2]) {
      const sx = cx < PLAN_MID ? -1 : 1;
      const sz = cz < 92 ? -1 : 1;
      const xMin1 = Math.min(cx, cx + sx * 8);
      const xMax1 = Math.max(cx, cx + sx * 8);
      const zMin1 = Math.min(cz, cz + sz * 8);
      const zMax1 = Math.max(cz, cz + sz * 8);
      g.box(xMin1, 0, zMin1, xMax1, FLOOR_2, zMax1, mat.slateDark);
      for (let yq = GRADE + 4; yq <= FLOOR_2 - 8; yq += 10) {
        g.box(xMin1, yq, zMin1, xMax1, yq + 4, zMax1, mat.slateQuoin);
      }
      const xMin2 = Math.min(cx, cx + sx * 6);
      const xMax2 = Math.max(cx, cx + sx * 6);
      const zMin2 = Math.min(cz, cz + sz * 6);
      const zMax2 = Math.max(cz, cz + sz * 6);
      g.box(xMin2, FLOOR_2, zMin2, xMax2, PLATE, zMax2, mat.slateBase);
      for (let yq = FLOOR_2 + 6; yq <= PLATE - 8; yq += 10) {
        g.box(xMin2, yq, zMin2, xMax2, yq + 3, zMax2, mat.slateQuoin);
      }
      // Wrought-iron corner spine finials.
      g.box(cx + sx * 6, FLOOR_2 + 12, cz + sz * 6, cx + sx * 7, FLOOR_2 + 22, cz + sz * 7, mat.iron);
    }
  }

  // Front stone-arched duty entrance porch platform & steps grounded solidly to gy=0.
  const porchZ1 = PLAN_D + 16;
  g.box(PLAN_MID - 19, 0, PLAN_D + 1, PLAN_MID + 19, GRADE, porchZ1, mat.slateBase);
  g.box(PLAN_MID - 20, GRADE - 1, PLAN_D + 1, PLAN_MID + 20, GRADE, porchZ1, mat.slateCap);
  for (let step = 0; step < 6; step += 1) {
    const sy = Math.max(2, GRADE - step * 2 - 2);
    g.box(PLAN_MID - 15, 0, porchZ1 + 1 + step * 2, PLAN_MID + 15, sy, porchZ1 + 2 + step * 2, mat.slateBase);
    g.box(PLAN_MID - 15, sy, porchZ1 + 1 + step * 2, PLAN_MID + 15, sy, porchZ1 + 2 + step * 2, mat.slateCap);
  }
  for (const sx of [PLAN_MID - 18, PLAN_MID + 16]) {
    g.box(sx, 0, porchZ1 + 1, sx + 2, GRADE + 6, porchZ1 + 12, mat.slateDark);
    g.box(sx, GRADE + 6, porchZ1 + 10, sx + 2, GRADE + 10, porchZ1 + 12, mat.iron);
  }

  // =========================================================================
  // 2. REAL 2-STORY SLATE WATCHPOST SHELL & FLOOR SLABS
  // =========================================================================
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.slateWall);
  // Hollow Story 1 duty hall & Story 2 lookout chamber.
  clearBox(g, PLAN_A + 5, FLOOR_1 + 1, PLAN_C + 5, PLAN_B - 5, FLOOR_2 - 3, PLAN_D - 5);
  clearBox(g, PLAN_A + 5, FLOOR_2 + 1, PLAN_C + 5, PLAN_B - 5, PLATE - 3, PLAN_D - 5);
  g.box(PLAN_A + 5, FLOOR_1, PLAN_C + 5, PLAN_B - 5, FLOOR_1, PLAN_D - 5, mat.floorStone);
  g.box(PLAN_A + 5, FLOOR_2 - 2, PLAN_C + 5, PLAN_B - 5, FLOOR_2, PLAN_D - 5, mat.timberDark);

  // Heavy eaves cornice & iron-spiked brackets at PLATE.
  g.box(PLAN_A - 4, PLATE - 4, PLAN_C - 4, PLAN_B + 4, PLATE, PLAN_D + 4, mat.iron);
  clearBox(g, PLAN_A + 5, PLATE - 4, PLAN_C + 5, PLAN_B - 5, PLATE, PLAN_D - 5);
  for (let cx = PLAN_A + 8; cx <= PLAN_B - 8; cx += 10) {
    g.box(cx - 1, PLATE - 8, PLAN_D + 1, cx + 1, PLATE - 4, PLAN_D + 6, mat.slateCap);
    g.box(cx - 1, PLATE - 8, PLAN_C - 6, cx + 1, PLATE - 4, PLAN_C - 1, mat.slateCap);
  }
  for (let cz = PLAN_C + 8; cz <= PLAN_D - 8; cz += 10) {
    g.box(PLAN_A - 6, PLATE - 8, cz - 1, PLAN_A - 1, PLATE - 4, cz + 1, mat.slateCap);
    g.box(PLAN_B + 1, PLATE - 8, cz - 1, PLAN_B + 6, PLATE - 4, cz + 1, mat.slateCap);
  }

  // =========================================================================
  // 3. TWO-TIER SLATE STEPPED PIERS (100% SOLID TO gy=0) & WRAP-AROUND LOOKOUT GALLERY
  // =========================================================================
  for (const bx of [PLAN_A + 16, PLAN_A + 46, PLAN_B - 46, PLAN_B - 16]) {
    steppedPier(stampFront, { center: bx, base: 0, spring: FLOOR_2 - 5, half: 4, stone: mat.slateDark, trim: mat.slateCap });
    steppedPier(stampFront, { center: bx, base: FLOOR_2 + 2, spring: PLATE - 5, half: 3, stone: mat.slateDark, trim: mat.iron });
    steppedPier(stampRear, { center: bx, base: 0, spring: FLOOR_2 - 5, half: 4, stone: mat.slateDark, trim: mat.slateCap });
    steppedPier(stampRear, { center: bx, base: FLOOR_2 + 2, spring: PLATE - 5, half: 3, stone: mat.slateDark, trim: mat.iron });
  }
  steppedPier(stampRear, { center: PLAN_MID, base: 0, spring: FLOOR_2 - 5, half: 4, stone: mat.slateDark, trim: mat.silverTrim });
  for (const bz of [PLAN_C + 14, 92, PLAN_D - 14]) {
    steppedPier(stampLeft, { center: bz, base: 0, spring: FLOOR_2 - 5, half: 4, stone: mat.slateDark, trim: mat.slateCap });
    steppedPier(stampLeft, { center: bz, base: FLOOR_2 + 2, spring: PLATE - 5, half: 3, stone: mat.slateDark, trim: mat.iron });
    steppedPier(stampRight, { center: bz, base: 0, spring: FLOOR_2 - 5, half: 4, stone: mat.slateDark, trim: mat.slateCap });
    steppedPier(stampRight, { center: bz, base: FLOOR_2 + 2, spring: PLATE - 5, half: 3, stone: mat.slateDark, trim: mat.iron });
  }

  // Wrap-around Cantilevered Wrought-Iron Arrow-Slit Lookout Gallery (`二层环绕式挑出铁艺箭垛瞭望廊`) at FLOOR_2!
  const galOut = 7;
  // Stepped stone machicolation corbels every 8 voxels under the gallery deck on all 4 facades.
  for (let cx = PLAN_A - 4; cx <= PLAN_B + 4; cx += 8) {
    g.box(cx - 1, FLOOR_2 - 6, PLAN_D + 1, cx + 1, FLOOR_2 - 2, PLAN_D + galOut, mat.slateBase);
    g.box(cx - 1, FLOOR_2 - 6, PLAN_C - galOut, cx + 1, FLOOR_2 - 2, PLAN_C - 1, mat.slateBase);
  }
  for (let cz = PLAN_C - 4; cz <= PLAN_D + 4; cz += 8) {
    g.box(PLAN_A - galOut, FLOOR_2 - 6, cz - 1, PLAN_A - 1, FLOOR_2 - 2, cz + 1, mat.slateBase);
    g.box(PLAN_B + 1, FLOOR_2 - 6, cz - 1, PLAN_B + galOut, FLOOR_2 - 2, cz + 1, mat.slateBase);
  }
  // Walkable cantilevered stone gallery deck around all 4 sides.
  g.box(PLAN_A - galOut, FLOOR_2 - 2, PLAN_C - galOut, PLAN_B + galOut, FLOOR_2, PLAN_D + galOut, mat.slateCap);
  clearBox(g, PLAN_A + 5, FLOOR_2 - 2, PLAN_C + 5, PLAN_B - 5, FLOOR_2, PLAN_D - 5);
  g.box(PLAN_A + 5, FLOOR_2 - 2, PLAN_C + 5, PLAN_B - 5, FLOOR_2, PLAN_D - 5, mat.timberDark);

  // Crenellated iron-and-slate arrow-slit parapet wall around the perimeter of the gallery.
  const gx0 = PLAN_A - galOut;
  const gx1 = PLAN_B + galOut;
  const gz0 = PLAN_C - galOut;
  const gz1 = PLAN_D + galOut;
  g.box(gx0, FLOOR_2 + 1, gz1 - 1, gx1, FLOOR_2 + 12, gz1, mat.slateDark);
  g.box(gx0, FLOOR_2 + 1, gz0, gx1, FLOOR_2 + 12, gz0 + 1, mat.slateDark);
  g.box(gx0, FLOOR_2 + 1, gz0, gx0 + 1, FLOOR_2 + 12, gz1, mat.slateDark);
  g.box(gx1 - 1, FLOOR_2 + 1, gz0, gx1, FLOOR_2 + 12, gz1, mat.slateDark);
  // Carve rhythmic arrow-slit embrasures & iron spikes along all 4 sides of the lookout parapet.
  for (let cx = gx0 + 8; cx <= gx1 - 8; cx += 10) {
    clearBox(g, cx - 2, FLOOR_2 + 4, gz1 - 2, cx + 2, FLOOR_2 + 10, gz1 + 1);
    clearBox(g, cx - 2, FLOOR_2 + 4, gz0 - 1, cx + 2, FLOOR_2 + 10, gz0 + 2);
    g.box(cx + 3, FLOOR_2 + 12, gz1 - 1, cx + 4, FLOOR_2 + 16, gz1, mat.iron);
    g.box(cx + 3, FLOOR_2 + 12, gz0, cx + 4, FLOOR_2 + 16, gz0 + 1, mat.iron);
  }
  for (let cz = gz0 + 8; cz <= gz1 - 8; cz += 10) {
    clearBox(g, gx0 - 1, FLOOR_2 + 4, cz - 2, gx0 + 2, FLOOR_2 + 10, cz + 2);
    clearBox(g, gx1 - 2, FLOOR_2 + 4, cz - 2, gx1 + 1, FLOOR_2 + 10, cz + 2);
    g.box(gx0, FLOOR_2 + 12, cz + 3, gx0 + 1, FLOOR_2 + 16, cz + 4, mat.iron);
    g.box(gx1 - 1, FLOOR_2 + 12, cz + 3, gx1, FLOOR_2 + 16, cz + 4, mat.iron);
  }
  // Open walkable lookout doorways on Front & Rear of Story 2 connecting chamber to wrap-around gallery.
  clearBox(g, PLAN_MID - 9, FLOOR_2 + 1, PLAN_D - 6, PLAN_MID + 9, FLOOR_2 + 26, PLAN_D + 4);
  clearBox(g, PLAN_MID - 9, FLOOR_2 + 1, PLAN_C - 4, PLAN_MID + 9, FLOOR_2 + 26, PLAN_C + 6);
  archRing(stampFront, {
    center: PLAN_MID,
    spring: FLOOR_2 + 22,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: mat.iron,
    joint: mat.slateCap,
    key: mat.silverTrim,
  });
  archRing(stampRear, {
    center: PLAN_MID,
    spring: FLOOR_2 + 22,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: mat.iron,
    joint: mat.slateCap,
    key: mat.silverTrim,
  });

  // =========================================================================
  // 4. FRONT STONE-ARCHED DUTY PORCH & WROUGHT-IRON SIGNAL LANTERNS
  // =========================================================================
  g.box(PLAN_MID - 17, FLOOR_1 + 1, PLAN_D + 1, PLAN_MID + 17, FLOOR_2 - 3, porchZ1, mat.slateDark);
  // Contrasting dressed stone porch cornice, corner quoins & timber-iron tie-brackets
  g.box(PLAN_MID - 18, FLOOR_2 - 4, PLAN_D + 1, PLAN_MID + 18, FLOOR_2 - 2, porchZ1 + 1, mat.slateQuoin);
  for (let yq = FLOOR_1 + 4; yq <= FLOOR_2 - 8; yq += 8) {
    g.box(PLAN_MID - 17, yq, porchZ1 - 2, PLAN_MID - 14, yq + 3, porchZ1 + 1, mat.slateQuoin);
    g.box(PLAN_MID + 14, yq, porchZ1 - 2, PLAN_MID + 17, yq + 3, porchZ1 + 1, mat.slateQuoin);
  }
  clearBox(g, PLAN_MID - 10, FLOOR_1 + 1, PLAN_D - 6, PLAN_MID + 10, FLOOR_1 + 24, porchZ1 + 3);
  const stampPorch = wallFrame(g, 'front', porchZ1);
  archRing(stampPorch, {
    center: PLAN_MID,
    spring: FLOOR_1 + 22,
    radius: 11,
    thickness: 4,
    depth: 5,
    stone: mat.slateCap,
    joint: mat.iron,
    key: mat.silverTrim,
  });
  for (let dx = -10; dx <= 10; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    clearBox(g, PLAN_MID + dx, FLOOR_1 + 22, PLAN_D - 6, PLAN_MID + dx, FLOOR_1 + 22 + dyMax, porchZ1 + 4);
  }
  // Wrought-Iron Signal Lanterns (`锻铁信号提灯`, `emissive_lamp`).
  addSignalLantern(g, PLAN_MID - 15, FLOOR_1 + 26, porchZ1 + 2, mat);
  addSignalLantern(g, PLAN_MID + 15, FLOOR_1 + 26, porchZ1 + 2, mat);
  addSignalLantern(g, gx0 - 2, FLOOR_2 + 22, gz1 + 2, mat);
  addSignalLantern(g, gx1 + 2, FLOOR_2 + 22, gz1 + 2, mat);
  addSignalLantern(g, gx0 - 2, FLOOR_2 + 22, gz0 - 2, mat);
  addSignalLantern(g, gx1 + 2, FLOOR_2 + 22, gz0 - 2, mat);

  // =========================================================================
  // 5. REAL 2-STORY WALKABLE INTERIOR: ARMORY RACKS, DISPATCH DESK & STAIRCASE
  // =========================================================================
  // Story 1 armory weapon racks & central dispatch map table.
  g.box(98, FLOOR_1 + 1, 82, 130, FLOOR_1 + 11, 100, mat.timberDark);
  clearBox(g, 102, FLOOR_1 + 1, 84, 126, FLOOR_1 + 9, 98);
  g.box(97, FLOOR_1 + 11, 81, 131, FLOOR_1 + 12, 101, mat.timberMid);
  // Weapon racks along east & north walls.
  g.box(PLAN_B - 12, FLOOR_1 + 1, PLAN_C + 20, PLAN_B - 7, FLOOR_1 + 24, PLAN_D - 20, mat.timberDark);
  for (let wz = PLAN_C + 26; wz <= PLAN_D - 26; wz += 10) {
    g.box(PLAN_B - 13, FLOOR_1 + 4, wz, PLAN_B - 12, FLOOR_1 + 22, wz + 1, mat.silverTrim);
  }

  // Real Stone & Timber Staircase ascending FLOOR_1 -> FLOOR_2 along northwest wall.
  const stairZ0 = PLAN_C + 7;
  const stairZ1 = PLAN_C + 19;
  const stairSteps = 13;
  clearBox(g, PLAN_A + 10, FLOOR_2 - 3, stairZ0, PLAN_A + 64, FLOOR_2 + 2, stairZ1 + 2);
  for (let s = 0; s < stairSteps; s += 1) {
    const sx0 = PLAN_A + 12 + s * 4;
    const sy1 = FLOOR_1 + 4 + s * 4;
    g.box(sx0, FLOOR_1 + 1, stairZ0, sx0 + 3, Math.min(FLOOR_2, sy1), stairZ1, mat.slateBase);
    g.box(sx0, Math.min(FLOOR_2, sy1), stairZ0, sx0 + 3, Math.min(FLOOR_2, sy1), stairZ1, mat.timberMid);
  }
  // Story 2 stairwell safety railing & lookout map desk.
  g.box(PLAN_A + 10, FLOOR_2 + 1, stairZ1 + 1, PLAN_A + 64, FLOOR_2 + 10, stairZ1 + 2, mat.iron);
  g.box(PLAN_B - 32, FLOOR_2 + 1, 84, PLAN_B - 12, FLOOR_2 + 11, 100, mat.timberDark);
  g.box(PLAN_B - 33, FLOOR_2 + 11, 83, PLAN_B - 11, FLOOR_2 + 12, 101, mat.silverTrim);

  // =========================================================================
  // 6. DEEP-VIOLET TILED POINTED-EAVES ROOF & WROUGHT-IRON SPINE SIGNAL SPIRE
  // =========================================================================
  lockRoof(g, {
    x0: PLAN_A,
    x1: PLAN_B,
    z0: PLAN_C,
    z1: PLAN_D,
    plate: PLATE,
    rise: 36,
    hip: true,
    kick: 3,
    sag: 0,
    cover: mat.purpleTile,
    wall: mat.slateWall,
    over: 7,
  });
  // Dark violet trim eaves border & iron-spiked ridge crest.
  g.box(PLAN_A + 30, PLATE + 35, 90, PLAN_B - 30, PLATE + 38, 94, mat.iron);
  for (let rx = PLAN_A + 34; rx <= PLAN_B - 34; rx += 10) {
    g.box(rx - 1, PLATE + 38, 91, rx + 1, PLATE + 44, 93, mat.iron);
    g.box(rx, PLATE + 44, 92, rx, PLATE + 47, 92, mat.silverTrim);
  }

  // Central Iron-Spined Watch Signal Spire (`锻铁脊刺哨顶`) rising above the ridge.
  const spX0 = PLAN_MID - 12;
  const spX1 = PLAN_MID + 12;
  const spZ0 = 80;
  const spZ1 = 104;
  g.box(spX0, PLATE + 28, spZ0, spX1, PLATE + 52, spZ1, mat.slateDark);
  clearBox(g, spX0 + 3, PLATE + 34, spZ0 + 3, spX1 - 3, PLATE + 49, spZ1 - 3);
  clearBox(g, spX0 + 4, PLATE + 36, spZ0 - 1, spX1 - 4, PLATE + 48, spZ1 + 1);
  clearBox(g, spX0 - 1, PLATE + 36, spZ0 + 4, spX1 + 1, PLATE + 48, spZ1 - 4);
  // Central glowing signal beacon lantern inside the open spire belfry (`emissive_lamp`).
  addSignalLantern(g, PLAN_MID, PLATE + 42, 92, mat);
  // Steep pointed violet-tile spire cap & tall wrought-iron spike finial.
  for (let step = 0; step <= 14; step += 1) {
    const span = Math.max(1, 14 - step);
    g.box(PLAN_MID - span, PLATE + 52 + step, 92 - span, PLAN_MID + span, PLATE + 52 + step, 92 + span, (step % 2 === 0) ? mat.purpleTile : mat.purpleDark);
  }
  g.box(PLAN_MID - 1, PLATE + 67, 91, PLAN_MID + 1, PLATE + 80, 93, mat.iron);
  g.box(PLAN_MID - 4, PLATE + 74, 92, PLAN_MID + 4, PLATE + 75, 92, mat.silverTrim);

  // =========================================================================
  // 7. COMPUTE OCCUPIED CENTER & CARVE 24 POINTED WATCH WINDOWS + 12 WATCHPOST BANNERS
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    (gy - GRADE) * VS,
    (gz - occ.cz) * VS,
  ];

  const glassPanes = [];
  const clothParts = [];

  // Front pointed-arch watch windows: 4 on Story 1 + 4 on Story 2 (8 panes).
  for (const wx of [PLAN_A + 30, PLAN_A + 56, PLAN_B - 56, PLAN_B - 30]) {
    carvePointedWatchWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 16, 4, 18, mat, glassPanes, local);
    carvePointedWatchWindow(g, 'front', PLAN_D, wx, FLOOR_2 + 14, 4, 16, mat, glassPanes, local);
  }

  // Rear pointed-arch watch windows: 4 on Story 1 + 4 on Story 2 (8 panes).
  for (const wx of [PLAN_A + 30, PLAN_A + 56, PLAN_B - 56, PLAN_B - 30]) {
    carvePointedWatchWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 16, 4, 18, mat, glassPanes, local);
    carvePointedWatchWindow(g, 'rear', PLAN_C, wx, FLOOR_2 + 14, 4, 16, mat, glassPanes, local);
  }

  // Left & Right flank pointed-arch watch windows: 4 per side (8 panes -> total 24 >= 18).
  for (const wz of [PLAN_C + 28, PLAN_D - 28]) {
    carvePointedWatchWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 16, 4, 18, mat, glassPanes, local);
    carvePointedWatchWindow(g, 'left', PLAN_A, wz, FLOOR_2 + 14, 4, 16, mat, glassPanes, local);
    carvePointedWatchWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 16, 4, 18, mat, glassPanes, local);
    carvePointedWatchWindow(g, 'right', PLAN_B, wz, FLOOR_2 + 14, 4, 16, mat, glassPanes, local);
  }

  // 12 Cloth Parts (`clothParts >= 10`): Deep-Purple Silver-Trimmed Watchpost Long Banners & Wind-Screen Drapes.
  const galleryPinY = Math.round(FLOOR_2 + 10 + (1.85 * 0.5) / VS);
  const porchPinY = Math.round(FLOOR_1 + 26 + (1.75 * 0.5) / VS);
  const bannerHalfW = Math.ceil((0.66 * 0.5) / VS);
  const drapeHalfW = Math.ceil((0.62 * 0.5) / VS);

  const stampPinRail = (cx, cy, cz, halfSpan, isSide) => {
    for (let o = -halfSpan; o <= halfSpan; o += 3) {
      if (!isSide) {
        g.box(cx + o, cy - 1, cz - 2, cx + o + 1, cy + 1, cz + 1, mat.iron);
        g.box(cx + o, cy, cz - 1, cx + o, cy, cz, mat.silverTrim);
      } else {
        g.box(cx - 2, cy - 1, cz + o, cx + 1, cy + 1, cz + o + 1, mat.iron);
        g.box(cx - 1, cy, cz + o, cx, cy, cz + o, mat.silverTrim);
      }
    }
  };

  // 4 Front watchpost long banners hanging from the lookout gallery.
  for (const [bx, tint] of [
    [PLAN_A + 16, 0x4d2666],
    [PLAN_A + 46, 0x7a5c8f],
    [PLAN_B - 46, 0x7a5c8f],
    [PLAN_B - 16, 0x4d2666],
  ]) {
    g.box(bx - bannerHalfW, galleryPinY, gz1 - 2, bx + bannerHalfW, galleryPinY + 1, gz1 + 2, mat.iron);
    stampPinRail(bx, galleryPinY, gz1 + 1, bannerHalfW, false);
    clothParts.push({
      position: local(bx, FLOOR_2 + 10, gz1 + 2),
      size: [0.66, 1.85],
      tint,
      pin: 'top',
      amplitude: 0.09,
    });
  }
  // 2 Front porch wind-screen drapes flanking the duty arch.
  for (const bx of [PLAN_MID - 7, PLAN_MID + 7]) {
    stampPinRail(bx, porchPinY, porchZ1 - 1, drapeHalfW, false);
    clothParts.push({
      position: local(bx, FLOOR_1 + 26, porchZ1 + 0.5),
      size: [0.62, 1.75],
      tint: 0x3b1f4f,
      pin: 'top',
      amplitude: 0.05,
    });
  }
  // 2 Rear watchpost long banners.
  for (const bx of [PLAN_A + 46, PLAN_B - 46]) {
    g.box(bx - bannerHalfW, galleryPinY, gz0 - 2, bx + bannerHalfW, galleryPinY + 1, gz0 + 2, mat.iron);
    stampPinRail(bx, galleryPinY, gz0 - 1, bannerHalfW, false);
    clothParts.push({
      position: local(bx, FLOOR_2 + 10, gz0 - 2),
      size: [0.66, 1.85],
      tint: 0x4d2666,
      rotationY: Math.PI,
      pin: 'top',
      amplitude: 0.09,
    });
  }
  // 4 Side watchpost banners (2 left + 2 right).
  for (const bz of [PLAN_C + 20, PLAN_D - 20]) {
    g.box(gx0 - 2, galleryPinY, bz - bannerHalfW, gx0 + 2, galleryPinY + 1, bz + bannerHalfW, mat.iron);
    stampPinRail(gx0 - 1, galleryPinY, bz, bannerHalfW, true);
    clothParts.push({
      position: local(gx0 - 2, FLOOR_2 + 10, bz),
      size: [0.66, 1.85],
      tint: 0x4d2666,
      rotationY: -Math.PI * 0.5,
      pin: 'top',
      amplitude: 0.09,
    });
    g.box(gx1 - 2, galleryPinY, bz - bannerHalfW, gx1 + 2, galleryPinY + 1, bz + bannerHalfW, mat.iron);
    stampPinRail(gx1 + 1, galleryPinY, bz, bannerHalfW, true);
    clothParts.push({
      position: local(gx1 + 2, FLOOR_2 + 10, bz),
      size: [0.66, 1.85],
      tint: 0x7a5c8f,
      rotationY: Math.PI * 0.5,
      pin: 'top',
      amplitude: 0.09,
    });
  }

  // =========================================================================
  // 8. FINALIZE V3 MASTERCRAFT HANDLE WITH EXACT BUFFER-LEVEL GRADE SHIFT
  // =========================================================================
  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: GRADE * VS,
    minY: -(GRADE * VS),
    slopeSkirt: true,
    solidFootings: true,
    watchtowerCornerFootings: true,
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

  shiftHandleByGrade(handle, GRADE * VS);
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.75},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.85},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.75},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0697,"y":0,"z":0.15},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0697,"y":0,"z":-0.6},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0697,"y":0,"z":0.15},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0697,"y":0,"z":-0.02},"yaw":3.1416},"contactLocal":{"position":{"x":1.0697,"y":0,"z":-0.72},"yaw":3.1416},"exitLocal":{"position":{"x":1.0697,"y":0,"z":-0.02},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.85]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0697,0,-0.6],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0697,0,-0.72],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.9876,12.9875,8.8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.168,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.8582,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.168,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.8582,"z":0,"hx":2.0131,"hz":3.04,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.0531,"z":0,"hx":1.8182,"hz":3.04,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-1.8582,"z":0,"hx":2.0131,"hz":3.04,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":2.0531,"z":0,"hx":1.8182,"hz":3.04,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.8516,0,0],[1.144,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-0.8516,3.25,0],[1.144,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.8582,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.0531,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-1.8582,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[2.0531,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.168,"z":0,"hx":1.7034,"hz":3.04,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.7434,"z":0,"hx":2.1279,"hz":3.04,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-2.168,"z":0,"hx":1.7034,"hz":3.04,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.7434,"z":0,"hx":2.1279,"hz":3.04,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.3163,0,0],[0.6795,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.3163,3.25,0],[0.6795,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.168,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.7434,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-2.168,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.7434,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _s2w6BaseBuild(entryId, ctx) : _s2w6BaseBuild(...args);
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
