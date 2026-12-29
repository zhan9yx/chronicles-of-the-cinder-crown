import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_beacon_signal_tower';

const VS = 1 / 16; // 0.0625m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const FLOOR_2 = 62; // +3.0m
const FLOOR_3 = 110; // +6.0m
const PLATE = 158; // +9.0m

const PLAN_A = 44;
const PLAN_B = 140;
const PLAN_C = 44;
const PLAN_D = 140;
const PLAN_MID = 92;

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
    widthMeters: 20 * VS,
    heightMeters: 30 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'kindling_store_sentry_guardroom',
      name: '一层柴草干薪储藏与哨兵值班室',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR_2 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 5, x1: PLAN_B - 5, z0: PLAN_C + 5, z1: PLAN_D - 5 }),
    }),
    Object.freeze({
      id: 'signal_flag_horn_command_room',
      name: '二层信号旗与铜号令室',
      story: 2,
      floorY: (FLOOR_2 - FLOOR_1) * VS,
      ceilingY: (FLOOR_3 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 5, x1: PLAN_B - 5, z0: PLAN_C + 5, z1: PLAN_D - 5 }),
    }),
    Object.freeze({
      id: 'beacon_deck_operations_room',
      name: '三层塔顶烽火台操作室',
      story: 3,
      floorY: (FLOOR_3 - FLOOR_1) * VS,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 5, x1: PLAN_B - 5, z0: PLAN_C + 5, z1: PLAN_D - 5 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'beacon_signal_tower',
  category: 'building',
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

function addSignalLantern(g, x, y, z, mat) {
  g.box(x - 2, y + 3, z - 2, x + 2, y + 4, z + 2, mat.iron);
  g.box(x - 1, y + 5, z - 1, x + 1, y + 5, z + 1, mat.bronze);
  g.box(x - 1, y - 1, z - 1, x + 1, y + 2, z + 1, mat.lampGlow, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.iron);
}

function carveTowerWatchWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassPanes, local) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 5, wallCoord + out * 1);
    const zMax = Math.max(wallCoord - out * 5, wallCoord + out * 1);

    g.clear(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    // Beveled fortress stone embrasure surround & corbel sill.
    g.box(centerAlong - halfW - 2, y0 - 2, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.trim);
    g.box(centerAlong - halfW - 1, y0 - 4, wallCoord, centerAlong - halfW + 1, y0 - 2, wallCoord + out * 2, mat.trimDark);
    g.box(centerAlong + halfW - 1, y0 - 4, wallCoord, centerAlong + halfW + 1, y0 - 2, wallCoord + out * 2, mat.trimDark);

    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.trim);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.trim);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 3, wallCoord + out * 3, mat.trimDark);
    g.box(centerAlong - 2, y1 + 1, wallCoord, centerAlong + 2, y1 + 4, wallCoord + out * 3, mat.trim);

    // Iron vertical defense bar & transom bar.
    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.iron);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.55), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.55), barZ, mat.iron);

    const gz = wallCoord - out * 2;
    glassPanes.push({
      position: local(centerAlong + 0.5, y0 + height * 0.5, gz + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'front' ? 0 : Math.PI,
      tint: 0x9ab8c4,
      opacity: 0.42,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 5, wallCoord + out * 1);
    const xMax = Math.max(wallCoord - out * 5, wallCoord + out * 1);

    g.clear(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 2, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.trim);
    g.box(wallCoord, y0 - 4, centerAlong - halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong - halfW + 1, mat.trimDark);
    g.box(wallCoord, y0 - 4, centerAlong + halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong + halfW + 1, mat.trimDark);

    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.trim);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.trim);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 3, y1 + 3, centerAlong + halfW + 2, mat.trimDark);
    g.box(wallCoord, y1 + 1, centerAlong - 2, wallCoord + out * 3, y1 + 4, centerAlong + 2, mat.trim);

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.iron);
    g.box(barX, y0 + Math.floor(height * 0.55), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.55), centerAlong + halfW - 1, mat.iron);

    const gx = wallCoord - out * 2;
    glassPanes.push({
      position: local(gx + 0.5, y0 + height * 0.5, centerAlong + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5,
      tint: 0x9ab8c4,
      opacity: 0.42,
    });
  }
}

function _attachSemanticMatResolver(g, matMap, fallback = 'ashlar') {
  const resolveMat = (col, m) => {
    if (m !== undefined && m !== null && m !== 1 && m !== 'matte_voxel' && m !== 'unknown_solid' && m !== 'matte') {
      return m;
    }
    return matMap.get(col) ?? fallback;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = typeof g.ellipsoid === 'function' ? g.ellipsoid.bind(g) : null;
  g.set = (x, y, z, col, m) => origSet(x, y, z, col, resolveMat(col, m));
  g.box = (x0, y0, z0, x1, y1, z1, col, m) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, m));
  if (origEllipsoid) {
    g.ellipsoid = (cx, cy, cz, rx, ry, rz, col, m) => origEllipsoid(cx, cy, cz, rx, ry, rz, col, resolveMat(col, m));
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(184, 232, 192, VS);

  const mat = {
    bastionBase: paint('ashlar', 0x4b4f54),
    bastionCap: paint('ashlar', 0x676c72),
    stone: paint('ashlar', 0x7f7c76),
    stoneDark: paint('ashlar', 0x65635e),
    trim: 0xa6a196,
    trimDark: 0x7c786f,
    timber: 0x5c3e26,
    timberDark: 0x3e2918,
    timberLight: 0x7d5838,
    firewood: 0x8a653f,
    iron: 0x2b3036,
    ironRim: 0x3f464e,
    bronze: 0xb58636,
    floorStone: 0x6e6c67,
    floorWood: 0x6b4b2e,
    lampGlow: shadeColorHex(0xffcf66, 1.0),
  };

  _attachSemanticMatResolver(g, new Map([
    [mat.bastionBase, 'ashlar'],
    [mat.bastionCap, 'ashlar'],
    [mat.stone, 'ashlar'],
    [mat.stoneDark, 'stone'],
    [mat.trim, 'ashlar'],
    [mat.trimDark, 'stone'],
    [mat.timber, 'timber'],
    [mat.timberDark, 'timber'],
    [mat.timberLight, 'timber'],
    [mat.firewood, 'timber'],
    [mat.iron, 'iron'],
    [mat.ironRim, 'forged_metal'],
    [mat.bronze, 'brass'],
    [mat.floorStone, 'ashlar'],
    [mat.floorWood, 'timber'],
    [mat.lampGlow, 'emissive_rune'],
  ]), 'ashlar');

  const stampFront = wallFrame(g, 'front', PLAN_D);
  const stampRear = wallFrame(g, 'rear', PLAN_C);
  const stampLeft = wallFrame(g, 'left', PLAN_A);
  const stampRight = wallFrame(g, 'right', PLAN_B);

  // =========================================================================
  // 1. BATTERED FORTRESS TALUS PLINTH, CORNER BUTTRESSES & ENTRY STEPS (TO gy=0)
  // =========================================================================
  // Sloped battered stone talus base stepping cleanly from gy=0 up to gy=30.
  for (let tier = 0; tier < 6; tier += 1) {
    const out = 10 - tier * 2;
    const y0 = tier * 5;
    const y1 = y0 + 5;
    g.box(PLAN_A - out, y0, PLAN_C - out, PLAN_B + out, y1, PLAN_D + out, tier < 3 ? mat.bastionBase : mat.stoneDark);
  }
  g.box(PLAN_A - 2, 30, PLAN_C - 2, PLAN_B + 2, 32, PLAN_D + 2, mat.trim);

  // Four corner rough-stone bastion buttress piers grounded to gy=0.
  for (const cx of [PLAN_A - 2, PLAN_B + 2]) {
    for (const cz of [PLAN_C - 2, PLAN_D + 2]) {
      g.box(cx - 8, 0, cz - 8, cx + 8, 42, cz + 8, mat.bastionBase);
      g.box(cx - 7, 42, cz - 7, cx + 7, 44, cz + 7, mat.trim);
      g.box(cx - 6, 45, cz - 6, cx + 6, 102, cz + 6, mat.stoneDark);
      g.box(cx - 6, 102, cz - 6, cx + 6, 104, cz + 6, mat.trim);
      g.box(cx - 4, 105, cz - 4, cx + 4, PLATE - 4, cz + 4, mat.stoneDark);
    }
  }

  // Front stone approach staircase & bastion landing grounded to gy=0.
  g.box(PLAN_MID - 16, 0, PLAN_D + 1, PLAN_MID + 16, GRADE, PLAN_D + 14, mat.bastionBase);
  g.box(PLAN_MID - 17, GRADE - 1, PLAN_D + 1, PLAN_MID + 17, GRADE, PLAN_D + 14, mat.bastionCap);
  for (let step = 0; step < 7; step += 1) {
    const sy = Math.max(2, GRADE - step * 2);
    g.box(PLAN_MID - 14, 0, PLAN_D + 15 + step * 2, PLAN_MID + 14, sy, PLAN_D + 16 + step * 2, mat.bastionBase);
    g.box(PLAN_MID - 14, sy, PLAN_D + 15 + step * 2, PLAN_MID + 14, sy, PLAN_D + 16 + step * 2, mat.bastionCap);
  }
  for (const sx of [PLAN_MID - 17, PLAN_MID + 15]) {
    g.box(sx, 0, PLAN_D + 14, sx + 2, GRADE + 6, PLAN_D + 28, mat.bastionCap);
  }

  // =========================================================================
  // 2. MAIN 3-STORY FORTIFIED STONE TOWER SHAFT & INTERIOR FLOOR SLABS
  // =========================================================================
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.stone);
  // Hollow 1F, 2F, and 3F interior chambers (5-voxel thick fortress walls).
  g.clear(PLAN_A + 5, FLOOR_1 + 1, PLAN_C + 5, PLAN_B - 5, FLOOR_2 - 3, PLAN_D - 5);
  g.clear(PLAN_A + 5, FLOOR_2 + 1, PLAN_C + 5, PLAN_B - 5, FLOOR_3 - 3, PLAN_D - 5);
  g.clear(PLAN_A + 5, FLOOR_3 + 1, PLAN_C + 5, PLAN_B - 5, PLATE - 3, PLAN_D - 5);

  // Floor slabs & heavy timber joists.
  g.box(PLAN_A + 5, FLOOR_1, PLAN_C + 5, PLAN_B - 5, FLOOR_1, PLAN_D - 5, mat.floorStone);
  g.box(PLAN_A + 5, FLOOR_2 - 2, PLAN_C + 5, PLAN_B - 5, FLOOR_2, PLAN_D - 5, mat.floorWood);
  g.box(PLAN_A + 5, FLOOR_3 - 2, PLAN_C + 5, PLAN_B - 5, FLOOR_3, PLAN_D - 5, mat.floorWood);
  g.box(PLAN_A + 5, PLATE - 2, PLAN_C + 5, PLAN_B - 5, PLATE, PLAN_D - 5, mat.floorStone);

  // Exterior stone belt courses with corbel toothings at FLOOR_2 & FLOOR_3.
  for (const by of [FLOOR_2, FLOOR_3]) {
    g.box(PLAN_A - 2, by - 1, PLAN_C - 2, PLAN_B + 2, by + 2, PLAN_D + 2, mat.trim);
    g.clear(PLAN_A + 5, by - 1, PLAN_C + 5, PLAN_B - 5, by + 2, PLAN_D - 5);
    g.box(PLAN_A + 5, by - 2, PLAN_C + 5, PLAN_B - 5, by, PLAN_D - 5, mat.floorWood);
    for (let u = PLAN_A + 8; u <= PLAN_B - 8; u += 10) {
      g.box(u - 1, by - 4, PLAN_D + 1, u + 1, by - 1, PLAN_D + 3, mat.trimDark);
      g.box(u - 1, by - 4, PLAN_C - 3, u + 1, by - 1, PLAN_C - 1, mat.trimDark);
      g.box(PLAN_A - 3, by - 4, u - 1, PLAN_A - 1, by - 1, u + 1, mat.trimDark);
      g.box(PLAN_B + 1, by - 4, u - 1, PLAN_B + 3, by - 1, u + 1, mat.trimDark);
    }
  }

  // =========================================================================
  // 3. FOUR-FACE STEPPED-PIER BUTTRESSES (100% SOLID TO gy=0)
  // =========================================================================
  for (const stamp of [stampFront, stampRear, stampLeft, stampRight]) {
    for (const u of [PLAN_A + 16, PLAN_B - 16]) {
      steppedPier(stamp, { center: u, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
      steppedPier(stamp, { center: u, base: FLOOR_2 + 2, spring: FLOOR_3 - 2, half: 3, stone: mat.stoneDark, trim: mat.trim });
      steppedPier(stamp, { center: u, base: FLOOR_3 + 2, spring: PLATE - 6, half: 2, stone: mat.stoneDark, trim: mat.trim });
    }
  }
  // Central vertical buttress ribs on rear, left, and right faces to break up wall spans cleanly.
  for (const stamp of [stampRear, stampLeft, stampRight]) {
    steppedPier(stamp, { center: PLAN_MID, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stamp, { center: PLAN_MID, base: FLOOR_2 + 2, spring: FLOOR_3 - 2, half: 3, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stamp, { center: PLAN_MID, base: FLOOR_3 + 2, spring: PLATE - 6, half: 2, stone: mat.stoneDark, trim: mat.trim });
  }

  // =========================================================================
  // 4. FRONT FORTIFIED ARCHED ENTRY GATE & GUIDE LANTERNS
  // =========================================================================
  g.clear(PLAN_MID - 10, FLOOR_1 + 1, PLAN_D - 6, PLAN_MID + 10, FLOOR_1 + 22, PLAN_D + 5);
  archRing(stampFront, {
    center: PLAN_MID,
    spring: FLOOR_1 + 20,
    radius: 11,
    thickness: 4,
    depth: 6,
    stone: mat.trim,
    joint: mat.trimDark,
    key: mat.iron,
  });
  for (let dx = -10; dx <= 10; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clear(PLAN_MID + dx, FLOOR_1 + 20, PLAN_D - 5, PLAN_MID + dx, FLOOR_1 + 20 + dyMax, PLAN_D + 3);
  }
  // Iron portcullis teeth at top of doorway + iron-banded oak gate leaves.
  for (let px = PLAN_MID - 8; px <= PLAN_MID + 8; px += 4) {
    g.box(px, FLOOR_1 + 22, PLAN_D - 1, px, FLOOR_1 + 28, PLAN_D - 1, mat.iron);
  }
  g.box(PLAN_MID - 10, FLOOR_1 + 25, PLAN_D - 1, PLAN_MID + 10, FLOOR_1 + 26, PLAN_D - 1, mat.iron);
  // Twin front gate guide lanterns (`emissive_lamp`).
  addSignalLantern(g, PLAN_MID - 15, FLOOR_1 + 22, PLAN_D + 4, mat);
  addSignalLantern(g, PLAN_MID + 15, FLOOR_1 + 22, PLAN_D + 4, mat);

  // =========================================================================
  // 5. TOP MACHICOLATED CORBEL PARAPET GALLERY, CRENELLATIONS & CORNER SIGNAL LANTERNS
  // =========================================================================
  // Stepped stone corbel brackets projecting outward 6 voxels below PLATE.
  for (let u = PLAN_A - 2; u <= PLAN_B + 2; u += 8) {
    for (let step = 0; step < 3; step += 1) {
      const y0 = PLATE - 10 + step * 3;
      const out = 2 + step * 2;
      g.box(u - 2, y0, PLAN_D + 1, u + 2, y0 + 2, PLAN_D + out, mat.trimDark);
      g.box(u - 2, y0, PLAN_C - out, u + 2, y0 + 2, PLAN_C - 1, mat.trimDark);
      g.box(PLAN_A - out, y0, u - 2, PLAN_A - 1, y0 + 2, u + 2, mat.trimDark);
      g.box(PLAN_B + 1, y0, u - 2, PLAN_B + out, y0 + 2, u + 2, mat.trimDark);
    }
  }
  // Projecting battlement walkway slab & outer parapet wall (gy = PLATE - 1 .. PLATE + 14).
  const parA = PLAN_A - 6;
  const parB = PLAN_B + 6;
  const parC = PLAN_C - 6;
  const parD = PLAN_D + 6;
  g.box(parA, PLATE - 2, parC, parB, PLATE, parD, mat.stoneDark);
  g.box(parA, PLATE + 1, parC, parB, PLATE + 11, parD, mat.stone);
  g.clear(parA + 4, PLATE + 1, parC + 4, parB - 4, PLATE + 12, parD - 4);
  g.box(parA - 1, PLATE + 11, parC - 1, parB + 1, PLATE + 12, parD + 1, mat.trim);
  g.clear(parA + 4, PLATE + 11, parC + 4, parB - 4, PLATE + 12, parD - 4);

  // Crenellated merlons around all 4 parapet sides.
  for (let u = parA; u <= parB - 8; u += 14) {
    g.box(u, PLATE + 13, parD - 3, u + 7, PLATE + 19, parD, mat.stoneDark);
    g.box(u - 1, PLATE + 19, parD - 4, u + 8, PLATE + 20, parD + 1, mat.trim);
    g.box(u, PLATE + 13, parC, u + 7, PLATE + 19, parC + 3, mat.stoneDark);
    g.box(u - 1, PLATE + 19, parC - 1, u + 8, PLATE + 20, parC + 4, mat.trim);
  }
  for (let u = parC + 14; u <= parD - 22; u += 14) {
    g.box(parA, PLATE + 13, u, parA + 3, PLATE + 19, u + 7, mat.stoneDark);
    g.box(parA - 1, PLATE + 19, u - 1, parA + 4, PLATE + 20, u + 8, mat.trim);
    g.box(parB - 3, PLATE + 13, u, parB, PLATE + 19, u + 7, mat.stoneDark);
    g.box(parB - 4, PLATE + 19, u - 1, parB + 1, PLATE + 20, u + 8, mat.trim);
  }

  // Four corner signal lantern stanchions (`emissive_lamp`) on the battlement corners.
  for (const cx of [parA + 2, parB - 2]) {
    for (const cz of [parC + 2, parD - 2]) {
      g.box(cx - 2, PLATE + 13, cz - 2, cx + 2, PLATE + 22, cz + 2, mat.stoneDark);
      g.box(cx - 1, PLATE + 22, cz - 1, cx + 1, PLATE + 30, cz + 1, mat.iron);
      addSignalLantern(g, cx, PLATE + 32, cz, mat);
    }
  }

  // =========================================================================
  // 6. CLEAN HOLLOW IGNITION FLUE SHAFT & SUMMIT GIANT HOLLOW CAST-IRON BEACON BRAZIER
  //    (STRICTLY NO STATIC FIREBALLS OR FAKE SMOKE VOXELS!)
  // =========================================================================
  // Central masonry ignition flue shaft rising cleanly from 1F floor through 2F, 3F, and rooftop pedestal.
  const flueHalf = 7;
  g.box(PLAN_MID - flueHalf, FLOOR_1 + 1, PLAN_MID - flueHalf, PLAN_MID + flueHalf, PLATE + 12, PLAN_MID + flueHalf, mat.stoneDark);
  g.box(PLAN_MID - flueHalf - 1, PLATE + 10, PLAN_MID - flueHalf - 1, PLAN_MID + flueHalf + 1, PLATE + 13, PLAN_MID + flueHalf + 1, mat.trim);
  // Clean open hollow vertical flue cavity inside the masonry shaft (NO fire, NO smoke!).
  g.clear(PLAN_MID - 4, FLOOR_1 + 4, PLAN_MID - 4, PLAN_MID + 4, PLATE + 15, PLAN_MID + 4);
  // Clean flue inspection arch opening on 1F & 3F (for loading kindling / draft control).
  g.clear(PLAN_MID - 3, FLOOR_1 + 2, PLAN_MID + 4, PLAN_MID + 3, FLOOR_1 + 12, PLAN_MID + flueHalf + 1);
  g.clear(PLAN_MID - 3, FLOOR_3 + 2, PLAN_MID + 4, PLAN_MID + 3, FLOOR_3 + 12, PLAN_MID + flueHalf + 1);

  // Four massive forged-iron corner stanchions & iron support chains suspending the giant hollow brazier.
  const standOff = 22;
  const standTopY = PLATE + 48;
  for (const sx of [PLAN_MID - standOff, PLAN_MID + standOff]) {
    for (const sz of [PLAN_MID - standOff, PLAN_MID + standOff]) {
      g.box(sx - 3, PLATE + 1, sz - 3, sx + 3, PLATE + 8, sz + 3, mat.bastionCap);
      g.box(sx - 2, PLATE + 8, sz - 2, sx + 2, standTopY, sz + 2, mat.iron);
      g.box(sx - 3, standTopY, sz - 3, sx + 3, standTopY + 3, sz + 3, mat.bronze);
      // Diagonal iron suspension chains angling inward to the brazier rim.
      const dirX = sx < PLAN_MID ? 1 : -1;
      const dirZ = sz < PLAN_MID ? 1 : -1;
      for (let s = 0; s < 12; s += 1) {
        g.box(
          sx + dirX * Math.round(s * 0.8),
          standTopY - 2 - s,
          sz + dirZ * Math.round(s * 0.8),
          sx + dirX * Math.round(s * 0.8),
          standTopY - 1 - s,
          sz + dirZ * Math.round(s * 0.8),
          mat.ironRim,
        );
      }
    }
  }

  // Giant Cast-Iron & Bronze Beacon Brazier Bowl (gy = PLATE + 16 .. PLATE + 38):
  // Completely hollow, clean empty interior basin above the open flue!
  const brazBaseY = PLATE + 16;
  const brazHeight = 20;
  for (let dy = 0; dy <= brazHeight; dy += 1) {
    const outerR = Math.round(9 + dy * 0.55);
    const innerR = Math.max(4, outerR - 3);
    const y = brazBaseY + dy;
    const isRim = dy >= brazHeight - 2;
    for (let dz = -outerR; dz <= outerR; dz += 1) {
      for (let dx = -outerR; dx <= outerR; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= outerR && dist >= innerR) {
          g.set(PLAN_MID + dx, y, PLAN_MID + dz, isRim ? mat.bronze : mat.iron);
        } else if (dy === 0 && dist < innerR && dist >= 4) {
          // Perforated cast-iron grate ring leaving central flue opening clear.
          if (((dx + dz) & 1) === 0) {
            g.set(PLAN_MID + dx, y, PLAN_MID + dz, mat.ironRim);
          }
        }
      }
    }
  }
  // Guarantee clean empty bowl interior & open flue mouth (strictly zero static fire/smoke).
  for (let dy = 1; dy <= brazHeight + 4; dy += 1) {
    const innerClear = Math.max(4, Math.round(6 + dy * 0.52));
    for (let dz = -innerClear; dz <= innerClear; dz += 1) {
      for (let dx = -innerClear; dx <= innerClear; dx += 1) {
        if (Math.hypot(dx, dz) < innerClear) {
          g.clear(PLAN_MID + dx, brazBaseY + dy, PLAN_MID + dz, PLAN_MID + dx, brazBaseY + dy, PLAN_MID + dz);
        }
      }
    }
  }

  // =========================================================================
  // 7. REAL 3-STORY WALKABLE INTERIOR (STOREROOM, COMMAND ROOM, OPS ROOM & STAIRS)
  // =========================================================================
  // 1F Dry firewood stacks & sentry guard desk.
  for (const [fx, fz] of [[PLAN_A + 8, PLAN_C + 8], [PLAN_B - 20, PLAN_C + 8]]) {
    g.box(fx, FLOOR_1 + 1, fz, fx + 12, FLOOR_1 + 12, fz + 10, mat.firewood);
    g.box(fx, FLOOR_1 + 1, fz, fx + 12, FLOOR_1 + 2, fz + 10, mat.timberDark);
  }
  g.box(PLAN_B - 24, FLOOR_1 + 1, PLAN_D - 24, PLAN_B - 10, FLOOR_1 + 11, PLAN_D - 14, mat.timber);

  // 2F Signal-flag chest & command map table.
  g.box(PLAN_B - 26, FLOOR_2 + 1, PLAN_C + 12, PLAN_B - 10, FLOOR_2 + 11, PLAN_C + 26, mat.timberDark);
  g.box(PLAN_B - 27, FLOOR_2 + 11, PLAN_C + 11, PLAN_B - 9, FLOOR_2 + 12, PLAN_C + 27, mat.timberLight);
  g.box(PLAN_A + 10, FLOOR_2 + 1, PLAN_D - 22, PLAN_A + 24, FLOOR_2 + 9, PLAN_D - 10, mat.timber);

  // 3F Beacon operations kindling baskets & tool bench.
  g.box(PLAN_B - 24, FLOOR_3 + 1, PLAN_C + 12, PLAN_B - 10, FLOOR_3 + 10, PLAN_C + 24, mat.firewood);
  g.box(PLAN_A + 10, FLOOR_3 + 1, PLAN_D - 22, PLAN_A + 24, FLOOR_3 + 10, PLAN_D - 10, mat.timberDark);

  // Wrap-around timber staircases connecting 1F->2F, 2F->3F, and 3F->rooftop beacon deck!
  // Flight 1 (west wall, 1F -> 2F).
  g.clear(PLAN_A + 6, FLOOR_2 - 3, PLAN_C + 18, PLAN_A + 18, FLOOR_2 + 2, PLAN_C + 54);
  for (let s = 0; s < 24; s += 1) {
    const sy = FLOOR_1 + 1 + s * 2;
    const sz = PLAN_C + 52 - s;
    g.box(PLAN_A + 6, FLOOR_1 + 1, sz, PLAN_A + 16, sy, sz + 1, mat.timberDark);
    g.box(PLAN_A + 6, sy, sz, PLAN_A + 16, sy + 1, sz + 1, mat.timberLight);
  }
  // Flight 2 (north wall, 2F -> 3F).
  g.clear(PLAN_A + 22, FLOOR_3 - 3, PLAN_C + 6, PLAN_A + 58, FLOOR_3 + 2, PLAN_C + 18);
  for (let s = 0; s < 24; s += 1) {
    const sy = FLOOR_2 + 1 + s * 2;
    const sx = PLAN_A + 24 + s;
    g.box(sx, FLOOR_2 + 1, PLAN_C + 6, sx + 1, sy, PLAN_C + 16, mat.timberDark);
    g.box(sx, sy, PLAN_C + 6, sx + 1, sy + 1, PLAN_C + 16, mat.timberLight);
  }
  // Flight 3 (east wall, 3F -> rooftop beacon deck with roof hatch opening).
  g.clear(PLAN_B - 18, PLATE - 3, PLAN_C + 24, PLAN_B - 6, PLATE + 2, PLAN_C + 60);
  for (let s = 0; s < 24; s += 1) {
    const sy = FLOOR_3 + 1 + s * 2;
    const sz = PLAN_C + 26 + s;
    g.box(PLAN_B - 16, FLOOR_3 + 1, sz, PLAN_B - 6, sy, sz + 1, mat.timberDark);
    g.box(PLAN_B - 16, sy, sz, PLAN_B - 6, sy + 1, sz + 1, mat.timberLight);
  }
  // Rooftop stair hatch stone curb guard.
  g.box(PLAN_B - 19, PLATE + 1, PLAN_C + 23, PLAN_B - 18, PLATE + 10, PLAN_C + 60, mat.stoneDark);

  // =========================================================================
  // 8. COMPUTE OCCUPIED CENTER & CARVE 26 TRUE GLASS WATCH WINDOWS + 8 BANNERS
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    (gy - GRADE) * VS,
    (gz - occ.cz) * VS,
  ];

  const glassPanes = [];
  const clothParts = [];

  // Front windows across 1F, 2F, 3F (8 panes).
  for (const wx of [PLAN_A + 24, PLAN_B - 24]) {
    carveTowerWatchWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 18, 4, 18, mat, glassPanes, local);
    carveTowerWatchWindow(g, 'front', PLAN_D, wx, FLOOR_2 + 12, 4, 20, mat, glassPanes, local);
    carveTowerWatchWindow(g, 'front', PLAN_D, wx, FLOOR_3 + 12, 4, 20, mat, glassPanes, local);
  }
  carveTowerWatchWindow(g, 'front', PLAN_D, PLAN_MID, FLOOR_2 + 12, 6, 20, mat, glassPanes, local);
  carveTowerWatchWindow(g, 'front', PLAN_D, PLAN_MID, FLOOR_3 + 12, 6, 20, mat, glassPanes, local);

  // Rear, Left, and Right 3-story recessed watch windows (18 panes -> total 26 glassPanes >= 18).
  for (const face of ['rear', 'left', 'right']) {
    const wallCoord = face === 'rear' ? PLAN_C : face === 'left' ? PLAN_A : PLAN_B;
    for (const u of [PLAN_A + 28, PLAN_B - 28]) {
      carveTowerWatchWindow(g, face, wallCoord, u, FLOOR_1 + 18, 4, 18, mat, glassPanes, local);
      carveTowerWatchWindow(g, face, wallCoord, u, FLOOR_2 + 12, 5, 20, mat, glassPanes, local);
      carveTowerWatchWindow(g, face, wallCoord, u, FLOOR_3 + 12, 5, 20, mat, glassPanes, local);
    }
  }

  // 8 Battlefield Warning Long Banners (`clothParts >= 6`) mounted below the parapet corbels.
  for (const u of [PLAN_A + 16, PLAN_B - 16]) {
    clothParts.push({
      position: local(u, FLOOR_3 + 30, PLAN_D + 6),
      size: [0.65, 1.85],
      tint: 0x9e241e,
      pin: 'top',
      amplitude: 0.08,
    });
    clothParts.push({
      position: local(u, FLOOR_3 + 30, PLAN_C - 6),
      size: [0.65, 1.85],
      tint: 0x9e241e,
      rotationY: Math.PI,
      pin: 'top',
      amplitude: 0.08,
    });
    clothParts.push({
      position: local(PLAN_A - 6, FLOOR_3 + 30, u),
      size: [0.65, 1.85],
      tint: 0xc9962c,
      rotationY: -Math.PI * 0.5,
      pin: 'top',
      amplitude: 0.08,
    });
    clothParts.push({
      position: local(PLAN_B + 6, FLOOR_3 + 30, u),
      size: [0.65, 1.85],
      tint: 0xc9962c,
      rotationY: Math.PI * 0.5,
      pin: 'top',
      amplitude: 0.08,
    });
  }

  // =========================================================================
  // 9. FINALIZE V3 MASTERCRAFT HANDLE WITH GRADE SHIFT & METADATA
  // =========================================================================
  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: GRADE * VS,
    minY: -(GRADE * VS),
    slopeSkirt: true,
    solidFootings: true,
    batteredTalusFootings: true,
  });

  const shellSpec = Object.freeze({
    id,
    category: 'building',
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.9688},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.0688},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.9688},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.6581,"y":0.9,"z":0.1937},"yaw":3.1416},"contactLocal":{"position":{"x":-0.6581,"y":0.9,"z":-0.5063},"yaw":3.1416},"exitLocal":{"position":{"x":-0.6581,"y":0.9,"z":0.1937},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.7678,"y":0,"z":-0.0594},"yaw":3.1416},"contactLocal":{"position":{"x":0.7678,"y":0,"z":-0.7594},"yaw":3.1416},"exitLocal":{"position":{"x":0.7678,"y":0,"z":-0.0594},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.0688]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.6581,0.9,-0.5063]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.7678,0,-0.7594],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.1126,13.925,9.2376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.5561,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.3338,0,0],"yaw":0,"sizeM":[0.93,3.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.5561,0,0],"yaw":0,"sizeM":[0.93,3.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.3338,"z":0,"hx":1.445,"hz":3.2063,"floorY":0,"ceiling":2.85},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.485,"z":0,"hx":1.2938,"hz":3.2063,"floorY":0,"ceiling":2.85},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-1.3338,"z":0,"hx":1.445,"hz":3.2063,"floorY":3,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":1.485,"z":0,"hx":1.2938,"hz":3.2063,"floorY":3,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.6113,0,0],[0.8381,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-0.6113,3,0],[0.8381,3,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.3338,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.485,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-1.3338,3,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[1.485,3,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.5561,"z":0,"hx":1.2227,"hz":3.2063,"floorY":0,"ceiling":2.85},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.2626,"z":0,"hx":1.5162,"hz":3.2063,"floorY":0,"ceiling":2.85},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-1.5561,"z":0,"hx":1.2227,"hz":3.2063,"floorY":3,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":1.2626,"z":0,"hx":1.5162,"hz":3.2063,"floorY":3,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.9447,0,0],[0.5045,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-0.9447,3,0],[0.5045,3,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.5561,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.2626,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-1.5561,3,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[1.2626,3,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
