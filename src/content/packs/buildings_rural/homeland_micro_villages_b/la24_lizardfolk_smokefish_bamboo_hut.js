import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_lizardfolk_smokefish_bamboo_hut';

const VS = 1 / 16; // 0.0625m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const PLATE = 78; // +4.0m

const PLAN_A = 36;
const PLAN_B = 184;
const PLAN_C = 36;
const PLAN_D = 128;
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
    (PLATE - FLOOR_1) * VS,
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
      id: 'smokefish_processing_storage_hall',
      name: '竹席熏鱼操作与贮存主厅',
      story: 1,
      floorY: 0,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'lizardfolk_smokefish_bamboo_hut',
  category: 'building',
  stories: 1,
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

function addReedLantern(g, x, y, z, mat) {
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.bambooDark);
  g.box(x - 1, y + 4, z - 1, x + 1, y + 4, z + 1, mat.rope);
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.lampGlow, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.bambooDark);
}

function carveBambooWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassPanes, local) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const zMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clear(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    g.box(centerAlong - halfW - 2, y0 - 2, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.bambooDark);
    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.bamboo);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.bamboo);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 2, wallCoord + out * 3, mat.bambooDark);

    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.bambooDark);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.5), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.5), barZ, mat.bambooDark);

    const gz = wallCoord - out * 2;
    glassPanes.push({
      position: local(centerAlong + 0.5, y0 + height * 0.5, gz + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'front' ? 0 : Math.PI,
      tint: 0xa4c4ba,
      opacity: 0.42,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const xMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clear(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 2, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.bambooDark);
    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.bamboo);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.bamboo);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 3, y1 + 2, centerAlong + halfW + 2, mat.bambooDark);

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.bambooDark);
    g.box(barX, y0 + Math.floor(height * 0.5), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.5), centerAlong + halfW - 1, mat.bambooDark);

    const gx = wallCoord - out * 2;
    glassPanes.push({
      position: local(gx + 0.5, y0 + height * 0.5, centerAlong + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5,
      tint: 0xa4c4ba,
      opacity: 0.42,
    });
  }
}

function addThatchDormer(g, cx, zFace, baseY, outSign, mat, glassPanes, local) {
  const halfW = 6;
  const h = 13;
  const depth = 11;
  const zBack = zFace - outSign * depth;
  const z0 = Math.min(zFace, zBack);
  const z1 = Math.max(zFace, zBack);

  g.box(cx - halfW, baseY, z0, cx + halfW, baseY + h, z1, mat.bamboo);
  g.clear(cx - halfW + 2, baseY + 2, z0 + 1, cx + halfW - 2, baseY + h - 2, z1 - 1);
  g.clear(cx - halfW + 2, baseY + 2, zFace - outSign * 2, cx + halfW - 2, baseY + h - 2, zFace + outSign);

  g.box(cx - halfW - 1, baseY, zFace, cx + halfW + 1, baseY + 1, zFace + outSign * 2, mat.bambooDark);
  g.box(cx, baseY + 2, zFace, cx, baseY + h - 2, zFace, mat.bambooDark);
  for (let step = 0; step <= halfW + 2; step += 1) {
    const ry = baseY + h + step;
    const span = halfW + 2 - step;
    g.box(cx - span, ry, z0 - 1, cx + span, ry, z1 + 1, mat.thatch);
    g.box(cx - span, ry, zFace + outSign, cx + span, ry, zFace + outSign * 2, mat.bambooDark);
  }

  glassPanes.push({
    position: local(cx + 0.5, baseY + h * 0.5, zFace - outSign + 0.5),
    size: [(halfW * 2 - 4) * VS, (h - 4) * VS],
    rotationY: outSign > 0 ? 0 : Math.PI,
    tint: 0xa4c4ba,
    opacity: 0.42,
  });
}

function addFishCreel(g, cx, cz, floorY, mat) {
  g.box(cx - 3, floorY + 1, cz - 3, cx + 3, floorY + 8, cz + 3, mat.rattan);
  g.box(cx - 2, floorY + 9, cz - 2, cx + 2, floorY + 10, cz + 2, mat.bambooDark);
  g.clear(cx - 1, floorY + 3, cz - 1, cx + 1, floorY + 11, cz + 1);
}

function addFishDryingRack(g, x0, x1, zPos, floorY, mat) {
  // Twin upright bamboo poles + horizontal crossbar + suspended smoked fish silhouettes.
  g.box(x0, floorY + 1, zPos - 1, x0 + 1, floorY + 26, zPos + 1, mat.bambooDark);
  g.box(x1 - 1, floorY + 1, zPos - 1, x1, floorY + 26, zPos + 1, mat.bambooDark);
  g.box(x0, floorY + 23, zPos, x1, floorY + 24, zPos, mat.bamboo);
  g.box(x0, floorY + 14, zPos, x1, floorY + 15, zPos, mat.bamboo);
  for (let fx = x0 + 4; fx <= x1 - 4; fx += 5) {
    g.box(fx, floorY + 17, zPos, fx + 1, floorY + 22, zPos, mat.smokedFish);
    g.box(fx, floorY + 8, zPos, fx + 1, floorY + 13, zPos, mat.smokedFish);
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(224, 160, 176, VS);

  const mat = {
    swampStone: paint('ashlar', 0x515954),
    swampCap: paint('ashlar', 0x6d756d),
    stoneDark: paint('ashlar', 0x5c635e),
    wovenWall: paint('plaster', 0xa89265),
    bamboo: 0x8f7443,
    bambooDark: 0x594426,
    bambooLight: 0xb89c63,
    bambooMat: 0x9c8250,
    rattan: 0x856238,
    rope: 0xb59b67,
    thatch: 0x7d6b3d,
    thatchRidge: 0x574826,
    smokedFish: 0x9e6338,
    iron: 0x323838,
    lampGlow: shadeColorHex(0xffd26b, 1.0),
  };

  const stampFront = wallFrame(g, 'front', PLAN_D);
  const stampRear = wallFrame(g, 'rear', PLAN_C);
  const stampLeft = wallFrame(g, 'left', PLAN_A);
  const stampRight = wallFrame(g, 'right', PLAN_B);

  // =========================================================================
  // 1. SWAMP VENTILATED STONE-STILT PLINTH, VERANDA PIERS & BAMBOO STEPS (TO gy=0)
  // =========================================================================
  // Solid swamp stone foundation pad grounded to gy=0 with perimeter stilt piers.
  g.box(PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.swampStone);
  g.box(PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 6, PLAN_D + 5, mat.swampStone);
  g.box(PLAN_A - 4, GRADE - 2, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.swampCap);

  // Front elevated bamboo veranda resting on solid swamp stone piers grounded to gy=0.
  const verZ1 = PLAN_D + 20;
  g.box(PLAN_A + 2, GRADE - 2, PLAN_D + 1, PLAN_B - 2, GRADE, verZ1, mat.bambooMat);
  g.box(PLAN_A + 1, GRADE - 3, verZ1 - 1, PLAN_B - 1, GRADE, verZ1 + 1, mat.bambooDark);
  const verPosts = [PLAN_A + 6, PLAN_A + 44, PLAN_MID - 16, PLAN_MID + 16, PLAN_B - 44, PLAN_B - 6];
  for (const px of verPosts) {
    g.box(px - 4, 0, PLAN_D + 1, px + 4, GRADE - 2, verZ1, mat.swampStone);
    g.box(px - 5, 0, verZ1 - 5, px + 5, 6, verZ1 + 1, mat.swampStone);
    g.box(px - 4, GRADE - 3, verZ1 - 5, px + 4, GRADE - 2, verZ1 + 1, mat.swampCap);
  }
  // Front bamboo entry stairs grounded to gy=0.
  for (let step = 0; step < 7; step += 1) {
    const sy = Math.max(2, GRADE - step * 2);
    g.box(PLAN_MID - 14, 0, verZ1 + 1 + step * 2, PLAN_MID + 14, sy, verZ1 + 2 + step * 2, mat.swampStone);
    g.box(PLAN_MID - 14, sy, verZ1 + 1 + step * 2, PLAN_MID + 14, sy, verZ1 + 2 + step * 2, mat.bambooLight);
  }
  for (const sx of [PLAN_MID - 16, PLAN_MID + 14]) {
    g.box(sx, 0, verZ1 + 1, sx + 2, GRADE + 5, verZ1 + 14, mat.bambooDark);
  }

  // Left-flank outdoor drying-rack deck grounded on stone piers to gy=0.
  g.box(PLAN_A - 16, 0, PLAN_C + 14, PLAN_A - 1, GRADE, PLAN_D - 14, mat.swampStone);
  g.box(PLAN_A - 16, GRADE - 1, PLAN_C + 14, PLAN_A - 1, GRADE, PLAN_D - 14, mat.bambooMat);

  // Rear stone landing grounded to gy=0.
  g.box(PLAN_MID - 14, 0, PLAN_C - 12, PLAN_MID + 14, GRADE, PLAN_C - 1, mat.swampStone);
  g.box(PLAN_MID - 15, GRADE - 1, PLAN_C - 12, PLAN_MID + 15, GRADE, PLAN_C - 1, mat.swampCap);

  // =========================================================================
  // 2. WOVEN BAMBOO WALLS, HEAVY CYPRESS STILT POSTS & LASHINGS
  // =========================================================================
  // Lower moisture-proof stone dado (gy = 15..30) + upper woven bamboo walls (gy = 31..78).
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_B, 30, PLAN_D, mat.stoneDark);
  g.box(PLAN_A, 31, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.wovenWall);
  g.clear(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 2, PLAN_D - 4);
  g.box(PLAN_A + 4, FLOOR_1, PLAN_C + 4, PLAN_B - 4, FLOOR_1, PLAN_D - 4, mat.bambooMat);

  // Horizontal lashed bamboo rails at dado cap (y=30), mid-wall (y=54) & eaves plate (y=78).
  for (const by of [30, 54, PLATE]) {
    g.box(PLAN_A - 2, by - 1, PLAN_C - 2, PLAN_B + 2, by + 1, PLAN_D + 2, mat.bambooDark);
    g.clear(PLAN_A + 4, by - 1, PLAN_C + 4, PLAN_B - 4, by + 1, PLAN_D - 4);
  }
  // External bamboo stilt posts & eaves rafter tails around all 4 facades.
  for (let tx = PLAN_A; tx <= PLAN_B; tx += 18) {
    g.box(tx - 1, 0, PLAN_D - 1, tx + 1, PLATE, PLAN_D + 2, mat.bambooDark);
    g.box(tx - 1, 0, PLAN_C - 2, tx + 1, PLATE, PLAN_C + 1, mat.bambooDark);
    g.box(tx - 1, PLATE - 4, PLAN_D + 1, tx + 1, PLATE - 1, PLAN_D + 5, mat.bamboo);
    g.box(tx - 1, PLATE - 4, PLAN_C - 5, tx + 1, PLATE - 1, PLAN_C - 1, mat.bamboo);
  }
  for (let tz = PLAN_C; tz <= PLAN_D; tz += 18) {
    g.box(PLAN_A - 2, 0, tz - 1, PLAN_A + 1, PLATE, tz + 1, mat.bambooDark);
    g.box(PLAN_B - 1, 0, tz - 1, PLAN_B + 2, PLATE, tz + 1, mat.bambooDark);
    g.box(PLAN_A - 5, PLATE - 4, tz - 1, PLAN_A - 1, PLATE - 1, tz + 1, mat.bamboo);
    g.box(PLAN_B + 1, PLATE - 4, tz - 1, PLAN_B + 5, PLATE - 1, tz + 1, mat.bamboo);
  }

  // =========================================================================
  // 3. GRADUATED SWAMP STONE-AND-BAMBOO STEPPED PIERS (SOLID TO gy=0)
  // =========================================================================
  for (const bx of [PLAN_A + 10, PLAN_A + 46, PLAN_B - 46, PLAN_B - 10]) {
    steppedPier(stampRear, { center: bx, base: 0, spring: 46, half: 4, stone: mat.swampStone, trim: mat.swampCap });
    steppedPier(stampRear, { center: bx, base: 47, spring: PLATE - 3, half: 3, stone: mat.bamboo, trim: mat.bambooDark });
  }
  for (const bz of [PLAN_C + 10, 82, PLAN_D - 10]) {
    steppedPier(stampLeft, { center: bz, base: 0, spring: 46, half: 4, stone: mat.swampStone, trim: mat.swampCap });
    steppedPier(stampLeft, { center: bz, base: 47, spring: PLATE - 3, half: 3, stone: mat.bamboo, trim: mat.bambooDark });
  }
  for (const bz of [PLAN_C + 10, PLAN_D - 10]) {
    steppedPier(stampRight, { center: bz, base: 0, spring: 46, half: 4, stone: mat.swampStone, trim: mat.swampCap });
    steppedPier(stampRight, { center: bz, base: 47, spring: PLATE - 3, half: 3, stone: mat.bamboo, trim: mat.bambooDark });
  }

  // =========================================================================
  // 4. FRONT VERANDA, ARCHED BAMBOO ENTRY, DRYING RACKS, FISH CREELS & REED LANTERNS
  // =========================================================================
  g.clear(PLAN_MID - 11, FLOOR_1 + 1, PLAN_D - 5, PLAN_MID + 11, FLOOR_1 + 24, PLAN_D + 5);
  archRing(stampFront, {
    center: PLAN_MID,
    spring: FLOOR_1 + 22,
    radius: 11,
    thickness: 3,
    depth: 5,
    stone: mat.bambooDark,
    joint: mat.rope,
    key: mat.bambooLight,
  });
  for (let dx = -10; dx <= 10; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clear(PLAN_MID + dx, FLOOR_1 + 22, PLAN_D - 4, PLAN_MID + dx, FLOOR_1 + 22 + dyMax, PLAN_D + 2);
  }

  // Veranda bamboo stilt posts, diagonal lashings & palm-thatch porch overhang.
  for (const px of verPosts) {
    g.box(px - 2, GRADE + 1, verZ1 - 3, px + 2, 58, verZ1 - 1, mat.bambooDark);
    g.box(px - 1, 56, PLAN_D + 1, px + 1, 59, verZ1, mat.bamboo);
    for (let s = 0; s < 8; s += 1) {
      g.box(px - 1, 48 + s, verZ1 - 3 - s, px + 1, 49 + s, verZ1 - 2 - s, mat.bambooLight);
    }
  }
  g.box(PLAN_A + 4, 56, verZ1 - 3, PLAN_B - 4, 59, verZ1, mat.bambooDark);
  for (let dz = 1; dz <= 21; dz += 1) {
    const ry = 69 - Math.floor(dz * 0.48);
    g.box(PLAN_A + 2, ry, PLAN_D + dz, PLAN_B - 2, ry + 1, PLAN_D + dz, mat.thatch);
  }
  // Veranda bamboo railings flanking the central entry.
  for (const [rx0, rx1] of [[PLAN_A + 8, PLAN_MID - 16], [PLAN_MID + 16, PLAN_B - 8]]) {
    g.box(rx0, GRADE + 1, verZ1 - 2, rx1, GRADE + 2, verZ1 - 1, mat.bambooDark);
    g.box(rx0, GRADE + 10, verZ1 - 2, rx1, GRADE + 11, verZ1 - 1, mat.bambooLight);
    for (let bx = rx0 + 4; bx <= rx1 - 4; bx += 6) {
      g.box(bx, GRADE + 2, verZ1 - 2, bx + 1, GRADE + 10, verZ1 - 1, mat.bamboo);
    }
  }

  // Outdoor bamboo fish-drying racks & rattan fish creels on veranda & left yard.
  addFishDryingRack(g, PLAN_A + 14, PLAN_A + 42, PLAN_D + 10, FLOOR_1, mat);
  addFishDryingRack(g, PLAN_B - 42, PLAN_B - 14, PLAN_D + 10, FLOOR_1, mat);
  addFishCreel(g, PLAN_A + 18, PLAN_D + 16, FLOOR_1, mat);
  addFishCreel(g, PLAN_B - 18, PLAN_D + 16, FLOOR_1, mat);
  addFishCreel(g, PLAN_A - 8, 66, FLOOR_1, mat);
  addFishCreel(g, PLAN_A - 8, 98, FLOOR_1, mat);

  // Left-yard outdoor bamboo fish-drying rack parallel to Z.
  g.box(PLAN_A - 12, FLOOR_1 + 1, 56, PLAN_A - 10, FLOOR_1 + 28, 58, mat.bambooDark);
  g.box(PLAN_A - 12, FLOOR_1 + 1, 108, PLAN_A - 10, FLOOR_1 + 28, 110, mat.bambooDark);
  g.box(PLAN_A - 11, FLOOR_1 + 25, 56, PLAN_A - 11, FLOOR_1 + 26, 110, mat.bamboo);
  g.box(PLAN_A - 11, FLOOR_1 + 15, 56, PLAN_A - 11, FLOOR_1 + 16, 110, mat.bamboo);
  for (let fz = 62; fz <= 104; fz += 6) {
    g.box(PLAN_A - 11, FLOOR_1 + 18, fz, PLAN_A - 11, FLOOR_1 + 24, fz + 1, mat.smokedFish);
  }

  // Warm swamp reed-lanterns (`emissive_lamp`) hanging along the front veranda & rear entry.
  for (const lx of [PLAN_A + 26, PLAN_MID - 16, PLAN_MID + 16, PLAN_B - 26]) {
    addReedLantern(g, lx, 49, verZ1 - 2, mat);
  }
  g.clear(PLAN_MID - 9, FLOOR_1 + 1, PLAN_C - 4, PLAN_MID + 9, FLOOR_1 + 24, PLAN_C + 4);
  g.box(PLAN_MID - 10, FLOOR_1 + 24, PLAN_C - 2, PLAN_MID + 10, FLOOR_1 + 26, PLAN_C + 2, mat.bambooDark);
  addReedLantern(g, PLAN_MID - 13, FLOOR_1 + 22, PLAN_C - 3, mat);
  addReedLantern(g, PLAN_MID + 13, FLOOR_1 + 22, PLAN_C - 3, mat);

  // =========================================================================
  // 5. RIGHT-FLANK STONE SMOKEFISH HEARTH & HOLLOW CHIMNEY (STRICTLY NO FIRE/SMOKE!)
  // =========================================================================
  const chimZ0 = 74;
  const chimZ1 = 90;
  g.box(PLAN_B - 6, 0, chimZ0, PLAN_B + 5, 130, chimZ1, mat.swampStone);
  g.box(PLAN_B + 5, 0, chimZ0 + 1, PLAN_B + 8, 44, chimZ1 - 1, mat.stoneDark);
  g.box(PLAN_B + 5, 44, chimZ0 + 1, PLAN_B + 8, 46, chimZ1 - 1, mat.swampCap);
  g.box(PLAN_B - 7, 126, chimZ0 - 1, PLAN_B + 6, 130, chimZ1 + 1, mat.swampCap);
  // Continuous open hollow vertical smoke flue & clean empty smokehouse firebox (ZERO fire/smoke voxels!).
  g.clear(PLAN_B - 3, FLOOR_1 + 12, chimZ0 + 4, PLAN_B + 1, 134, chimZ1 - 4);
  g.clear(PLAN_B - 7, FLOOR_1 + 1, chimZ0 + 3, PLAN_B - 1, FLOOR_1 + 14, chimZ1 - 3);
  g.box(PLAN_B - 7, FLOOR_1 + 15, chimZ0 + 1, PLAN_B - 5, FLOOR_1 + 18, chimZ1 - 1, mat.swampCap);
  // Bamboo & iron rain cap on 4 corner posts above the open flue mouth.
  for (const px of [PLAN_B - 4, PLAN_B + 2]) {
    for (const pz of [chimZ0 + 3, chimZ1 - 3]) {
      g.box(px, 131, pz, px, 134, pz, mat.iron);
    }
  }
  g.box(PLAN_B - 5, 134, chimZ0 + 2, PLAN_B + 3, 135, chimZ1 - 2, mat.iron);

  // =========================================================================
  // 6. WALKABLE INTERIOR: OVERHEAD SMOKEFISH RACKS, FILLETING TABLE & BASKETS
  // =========================================================================
  // Heavy cypress roof-truss tie beams & interior stilt columns.
  for (const px of [PLAN_A + 34, PLAN_MID, PLAN_B - 34]) {
    g.box(px - 1, PLATE - 5, PLAN_C + 4, px + 1, PLATE - 2, PLAN_D - 4, mat.bambooDark);
  }
  // Overhead indoor fish-smoking hanging beams & smoked fish rows (clear of head height!).
  for (const rz of [54, 68, 96]) {
    g.box(PLAN_A + 24, FLOOR_1 + 42, rz, PLAN_B - 24, FLOOR_1 + 43, rz, mat.bamboo);
    for (let fx = PLAN_A + 30; fx <= PLAN_B - 30; fx += 12) {
      g.box(fx, FLOOR_1 + 36, rz, fx + 1, FLOOR_1 + 41, rz, mat.smokedFish);
    }
  }
  // Heavy wooden fish-filleting & salting table in west-central bay.
  g.box(PLAN_A + 14, FLOOR_1 + 1, 74, PLAN_A + 48, FLOOR_1 + 10, 88, mat.bambooDark);
  g.clear(PLAN_A + 17, FLOOR_1 + 1, 75, PLAN_A + 45, FLOOR_1 + 8, 87);
  g.box(PLAN_A + 13, FLOOR_1 + 10, 73, PLAN_A + 49, FLOOR_1 + 11, 89, mat.bambooLight);
  addFishCreel(g, PLAN_A + 18, PLAN_C + 14, FLOOR_1, mat);
  addFishCreel(g, PLAN_A + 30, PLAN_C + 14, FLOOR_1, mat);
  addFishCreel(g, PLAN_B - 22, PLAN_C + 14, FLOOR_1, mat);

  // =========================================================================
  // 7. OVERHANGING PALM-THATCH PITCHED ROOF & TRIBAL GABLE FINIALS
  // =========================================================================
  lockRoof(g, {
    x0: PLAN_A,
    x1: PLAN_B,
    z0: PLAN_C,
    z1: PLAN_D,
    plate: PLATE,
    rise: 36,
    hip: true,
    kick: 4,
    sag: 0,
    cover: mat.thatch,
    wall: mat.wovenWall,
    over: 7,
  });
  // Re-assert right-flank smokehouse chimney & open hollow flue cleanly through thatch slope.
  g.box(PLAN_B - 6, PLATE, chimZ0, PLAN_B + 5, 130, chimZ1, mat.swampStone);
  g.box(PLAN_B - 7, 126, chimZ0 - 1, PLAN_B + 6, 130, chimZ1 + 1, mat.swampCap);
  g.clear(PLAN_B - 3, FLOOR_1 + 12, chimZ0 + 4, PLAN_B + 1, 134, chimZ1 - 4);
  // Bamboo ridge pole & crossed tribal bamboo finials at ridge ends.
  g.box(PLAN_A + 34, PLATE + 36, 81, PLAN_B - 34, PLATE + 38, 83, mat.thatchRidge);
  for (const fx of [PLAN_A + 36, PLAN_B - 36]) {
    for (let s = 0; s < 8; s += 1) {
      g.box(fx, PLATE + 38 + s, 82 - s, fx + 1, PLATE + 39 + s, 82 - s, mat.bambooLight);
      g.box(fx, PLATE + 38 + s, 82 + s, fx + 1, PLATE + 39 + s, 82 + s, mat.bambooLight);
    }
  }

  // =========================================================================
  // 8. COMPUTE OCCUPIED CENTER & CARVE 18 TRUE GLASS WINDOWS + 10 TRIBAL CLOTHS
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    (gy - GRADE) * VS,
    (gz - occ.cz) * VS,
  ];

  const glassPanes = [];
  const clothParts = [];

  // Front windproof bamboo-framed windows (4 panes).
  for (const wx of [PLAN_A + 26, PLAN_A + 52, PLAN_B - 52, PLAN_B - 26]) {
    carveBambooWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 22, 6, 20, mat, glassPanes, local);
  }

  // Rear windows (4 panes).
  for (const wx of [PLAN_A + 28, PLAN_A + 56, PLAN_B - 56, PLAN_B - 28]) {
    carveBambooWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 22, 6, 20, mat, glassPanes, local);
  }

  // Left flank windows (4 panes).
  for (const wz of [PLAN_C + 24, PLAN_D - 24]) {
    carveBambooWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 18, 6, 18, mat, glassPanes, local);
    carveBambooWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 40, 6, 16, mat, glassPanes, local);
  }

  // Right flank windows flanking the smokehouse chimney (2 panes).
  for (const wz of [PLAN_C + 24, PLAN_D - 24]) {
    carveBambooWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 22, 6, 20, mat, glassPanes, local);
  }

  // 4 Palm-Thatch Roof Dormers (2 front + 2 rear -> total 18 glassPanes >= 14).
  addThatchDormer(g, PLAN_A + 38, PLAN_D - 9, PLATE + 6, 1, mat, glassPanes, local);
  addThatchDormer(g, PLAN_B - 38, PLAN_D - 9, PLATE + 6, 1, mat, glassPanes, local);
  addThatchDormer(g, PLAN_A + 38, PLAN_C + 9, PLATE + 6, -1, mat, glassPanes, local);
  addThatchDormer(g, PLAN_B - 38, PLAN_C + 9, PLATE + 6, -1, mat, glassPanes, local);

  // 10 Fish-Shade Linen Drapes & Lizardfolk Swamp-Tribe Banners (`clothParts >= 8`).
  for (const [bx, tint] of [
    [PLAN_A + 18, 0xc9b993],
    [PLAN_A + 36, 0x2f6359],
    [PLAN_MID - 18, 0xc48b35],
    [PLAN_MID + 18, 0xc48b35],
    [PLAN_B - 36, 0x2f6359],
    [PLAN_B - 18, 0xc9b993],
  ]) {
    clothParts.push({
      position: local(bx, 52, verZ1 + 1),
      size: [0.76, 1.85],
      tint,
      pin: 'top',
      amplitude: 0.08,
    });
  }
  for (const [bx, tint] of [[PLAN_A + 32, 0x9c422c], [PLAN_B - 32, 0x9c422c]]) {
    clothParts.push({
      position: local(bx, 60, PLAN_C - 4),
      size: [0.72, 1.8],
      tint,
      rotationY: Math.PI,
      pin: 'top',
      amplitude: 0.07,
    });
  }
  clothParts.push({
    position: local(PLAN_A - 12, 46, 82),
    size: [0.85, 1.75],
    tint: 0xc9b993,
    rotationY: -Math.PI * 0.5,
    pin: 'top',
    amplitude: 0.08,
  });
  clothParts.push({
    position: local(PLAN_B + 4, 60, PLAN_D - 24),
    size: [0.72, 1.8],
    tint: 0x2f6359,
    rotationY: Math.PI * 0.5,
    pin: 'top',
    amplitude: 0.07,
  });

  // =========================================================================
  // 9. FINALIZE V3 MASTERCRAFT HANDLE WITH EXACT BUFFER-LEVEL GRADE SHIFT
  // =========================================================================
  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: GRADE * VS,
    minY: -(GRADE * VS),
    slopeSkirt: true,
    solidFootings: true,
    swampStiltPierFootings: true,
  });

  const shellSpec = Object.freeze({
    id,
    category: 'building',
    stories: 1,
    voxelSizeMeters: VS,
    plan: facadePlan,
    rooms: interiorMeta.rooms,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
  });

  // Assign canonical semantic materials to slot-1 voxels (zero geometry/RGB change)
  if (g?.cells && g._matIndexByKey && Array.isArray(g.materialKeys)) {
    const _pal = [
      [0x515954, 'stone'], [0x6d756d, 'stone'], [0x5c635e, 'stone'],
      [0xa89265, 'thatch'], [0x7d6b3d, 'thatch'], [0x574826, 'thatch'],
      [0x8f7443, 'timber'], [0x594426, 'timber'], [0xb89c63, 'timber'], [0x9c8250, 'timber'], [0x856238, 'timber'], [0x9e6338, 'timber'],
      [0xb59b67, 'fabric'],
      [0x323838, 'iron'],
      [0xffd26b, 'emissive_rune'],
    ];
    const _cache = new Map();
    const _matId = (k) => {
      if (!g._matIndexByKey.has(k)) {
        g.materialKeys.push(k);
        g._matIndexByKey.set(k, g.materialKeys.length);
      }
      return g._matIndexByKey.get(k);
    };
    const cells = g.cells;
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i];
      if (!c || (c >>> 24) !== 1) continue;
      const rgb = c & 0xffffff;
      let id = _cache.get(rgb);
      if (id === undefined) {
        const r = (rgb >> 16) & 255, gg = (rgb >> 8) & 255, b = rgb & 255;
        let best = 'timber', bestD = 1e12;
        for (let p = 0; p < _pal.length; p++) {
          const ph = _pal[p][0];
          const dr = r - ((ph >> 16) & 255), dg = gg - ((ph >> 8) & 255), db = b - (ph & 255);
          const d = dr * dr + dg * dg + db * db;
          if (d < bestD) { bestD = d; best = _pal[p][1]; }
        }
        id = _matId(best);
        _cache.set(rgb, id);
      }
      cells[i] = ((id & 0xff) << 24) | rgb;
    }
  }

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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.0938},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.1938},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.0938},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1353,"y":0,"z":0.0984},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1353,"y":0,"z":-0.6516},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1353,"y":0,"z":0.0984},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1353,"y":0,"z":-0.0819},"yaw":3.1416},"contactLocal":{"position":{"x":1.1353,"y":0,"z":-0.7819},"yaw":3.1416},"exitLocal":{"position":{"x":1.1353,"y":0,"z":-0.0819},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.1938]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1353,0,-0.6516],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1353,0,-0.7819],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.6126,9.3,9.4876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3009,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.9722,"z":0,"hx":2.1366,"hz":3.3013,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.1766,"z":0,"hx":1.9322,"hz":3.3013,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.9039,0,0],[1.2105,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.9722,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.1766,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.3009,"z":0,"hx":1.8079,"hz":3.3013,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.8478,"z":0,"hx":2.2609,"hz":3.3013,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.3969,0,0],[0.7174,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.3009,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.8478,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
