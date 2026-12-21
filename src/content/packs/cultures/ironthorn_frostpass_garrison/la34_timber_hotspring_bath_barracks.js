import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_it_bld_timber_hotspring_bath_barracks';

const VS = 1 / 16; // 0.0625m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const FLOOR_2 = 66; // +3.25m real second floor
const PLATE = 114; // +6.25m eaves plate

const PLAN_A = 42;
const PLAN_B = 186;
const PLAN_C = 46;
const PLAN_D = 134;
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
      id: 'frostpass_hotspring_bath_hall',
      name: '一层干砌石温泉浴池厅与锅炉房',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR_2 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 5, x1: PLAN_B - 5, z0: PLAN_C + 5, z1: PLAN_D - 5 }),
    }),
    Object.freeze({
      id: 'frostpass_garrison_bunk_gallery',
      name: '二层边防兵营歇脚通铺与寒松木廊',
      story: 2,
      floorY: (FLOOR_2 - FLOOR_1) * VS,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 5, x1: PLAN_B - 5, z0: PLAN_C + 5, z1: PLAN_D - 5 }),
    }),
  ]),
});

const waterBasinMeta = Object.freeze({
  id: 'hotspring_dry_stone_basin',
  dryMasonryCavity: true,
  floorY: -5 * VS,
  rimY: 5 * VS,
  boundsVoxels: Object.freeze({ x0: PLAN_A + 20, x1: PLAN_MID + 8, z0: PLAN_C + 24, z1: PLAN_D - 20 }),
  outlets: Object.freeze([
    Object.freeze({ id: 'north_spout_west', gx: PLAN_A + 34, gy: FLOOR_1 + 8, gz: PLAN_C + 24 }),
    Object.freeze({ id: 'north_spout_east', gx: PLAN_MID - 6, gy: FLOOR_1 + 8, gz: PLAN_C + 24 }),
  ]),
});

const facilitiesMeta = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'garrison_boiler_stone_hearth',
      story: 1,
      flueOpenToTop: true,
      emptyFirebox: true,
      fireboxVoxels: Object.freeze({ x0: PLAN_B - 7, x1: PLAN_B - 1, y0: FLOOR_1 + 1, y1: FLOOR_1 + 18, z0: 81, z1: 97 }),
      flueTopVoxels: Object.freeze({ x0: PLAN_B - 3, x1: PLAN_B + 3, y: 166, z0: 82, z1: 96 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'timber_hotspring_bath_barracks',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: -(GRADE * VS),
  waterBasin: waterBasinMeta,
  facilities: facilitiesMeta,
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

function addWindproofWallLantern(g, x, y, z, mat) {
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.iron);
  g.box(x - 1, y + 4, z - 1, x + 1, y + 5, z + 1, mat.ironTrim);
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.lanternGlow, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.iron);
}

function carveTimberFrameWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassPanes, local) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 5, wallCoord + out * 1);
    const zMax = Math.max(wallCoord - out * 5, wallCoord + out * 1);

    g.clear(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    g.box(centerAlong - halfW - 2, y0 - 2, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.frostStoneCap);
    g.box(centerAlong - halfW - 2, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.pineDark);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 2, y1 + 1, wallCoord + out * 2, mat.pineDark);
    g.box(centerAlong - halfW - 3, y1, wallCoord - out, centerAlong + halfW + 3, y1 + 3, wallCoord + out * 3, mat.pineLog);

    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.pineDark);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.5), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.5), barZ, mat.pineDark);

    const gz = wallCoord - out * 2;
    glassPanes.push({
      position: local(centerAlong + 0.5, y0 + height * 0.5, gz + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'front' ? 0 : Math.PI,
      tint: 0xc2dce8,
      opacity: 0.44,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 5, wallCoord + out * 1);
    const xMax = Math.max(wallCoord - out * 5, wallCoord + out * 1);

    g.clear(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 2, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.frostStoneCap);
    g.box(wallCoord, y0, centerAlong - halfW - 2, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.pineDark);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 2, mat.pineDark);
    g.box(wallCoord - out, y1, centerAlong - halfW - 3, wallCoord + out * 3, y1 + 3, centerAlong + halfW + 3, mat.pineLog);

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.pineDark);
    g.box(barX, y0 + Math.floor(height * 0.5), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.5), centerAlong + halfW - 1, mat.pineDark);

    const gx = wallCoord - out * 2;
    glassPanes.push({
      position: local(gx + 0.5, y0 + height * 0.5, centerAlong + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5,
      tint: 0xc2dce8,
      opacity: 0.44,
    });
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(232, 208, 192, VS);

  const mat = {
    frostStoneBase: paint('ashlar', 0x43494f),
    frostStoneDark: paint('ashlar', 0x4c5259),
    frostStoneWall: paint('ashlar', 0x5c636b),
    frostStoneCap: paint('ashlar', 0x7a828a),
    basinStone: paint('ashlar', 0x676f78),
    pineDark: paint('timber', 0x452f1e),
    pineLog: paint('timber', 0x6b4b32),
    pineLight: paint('timber', 0x8f6948),
    snowSlate: paint('tile', 0x3b444f),
    snowCap: paint('plaster', 0xdce6ed),
    icicle: 0xaad4eb,
    iron: 0x23272c,
    ironTrim: paint('metal', 0x555c66),
    lanternGlow: shadeColorHex(0xffc966, 1.0),
  };

  const stampFront = wallFrame(g, 'front', PLAN_D);
  const stampRear = wallFrame(g, 'rear', PLAN_C);
  const stampLeft = wallFrame(g, 'left', PLAN_A);
  const stampRight = wallFrame(g, 'right', PLAN_B);

  // =========================================================================
  // 1. SOLID FROST-GRANITE PLINTH, CORNER LOG/STONE PIERS & STEPS (TO gy=0)
  // =========================================================================
  for (let tier = 0; tier < 3; tier += 1) {
    const out = 8 - tier * 2;
    const y0 = tier * 5;
    g.box(PLAN_A - out, y0, PLAN_C - out, PLAN_B + out, Math.min(GRADE, y0 + 5), PLAN_D + out, mat.frostStoneBase);
  }
  g.box(PLAN_A - 4, GRADE - 1, PLAN_C - 4, PLAN_B + 4, GRADE + 1, PLAN_D + 4, mat.frostStoneCap);

  // Corner stone piers (Story 1) & notched cold-pine corner log joints (Story 2).
  for (const cx of [PLAN_A - 2, PLAN_B + 2]) {
    for (const cz of [PLAN_C - 2, PLAN_D + 2]) {
      const sx = cx < PLAN_MID ? -1 : 1;
      const sz = cz < 90 ? -1 : 1;
      g.box(
        Math.min(cx, cx + sx * 6),
        0,
        Math.min(cz, cz + sz * 6),
        Math.max(cx, cx + sx * 6),
        FLOOR_2,
        Math.max(cz, cz + sz * 6),
        mat.frostStoneDark,
      );
      for (let ly = FLOOR_2 + 2; ly < PLATE - 2; ly += 6) {
        g.box(
          Math.min(cx, cx + sx * 6),
          ly,
          Math.min(cz, cz + sz * 4),
          Math.max(cx, cx + sx * 6),
          ly + 3,
          Math.max(cz, cz + sz * 4),
          mat.pineDark,
        );
        g.box(
          Math.min(cx, cx + sx * 4),
          ly + 3,
          Math.min(cz, cz + sz * 6),
          Math.max(cx, cx + sx * 4),
          ly + 5,
          Math.max(cz, cz + sz * 6),
          mat.pineLog,
        );
      }
    }
  }

  // Front garrison bath entry terrace & steps grounded solidly to gy=0.
  const porchZ1 = PLAN_D + 15;
  g.box(PLAN_A + 8, 0, PLAN_D + 1, PLAN_B - 8, GRADE, porchZ1, mat.frostStoneBase);
  g.box(PLAN_A + 7, GRADE - 1, PLAN_D + 1, PLAN_B - 7, GRADE, porchZ1, mat.frostStoneCap);
  for (let step = 0; step < 5; step += 1) {
    const sy = Math.max(2, GRADE - step * 2 - 2);
    g.box(PLAN_MID - 18, 0, porchZ1 + 1 + step * 2, PLAN_MID + 18, sy, porchZ1 + 2 + step * 2, mat.frostStoneBase);
    g.box(PLAN_MID - 18, sy, porchZ1 + 1 + step * 2, PLAN_MID + 18, sy, porchZ1 + 2 + step * 2, mat.frostStoneCap);
  }
  for (const sx of [PLAN_MID - 21, PLAN_MID + 19]) {
    g.box(sx, 0, porchZ1 + 1, sx + 2, GRADE + 6, porchZ1 + 10, mat.frostStoneCap);
  }

  // =========================================================================
  // 2. REAL 2-STORY STONE (STORY 1) & COLD-PINE LOG (STORY 2) SHELL
  // =========================================================================
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_B, FLOOR_2, PLAN_D, mat.frostStoneWall);
  g.box(PLAN_A, FLOOR_2 + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.pineLog);
  // Horizontal cold-pine log chinking ribs across Story 2 exterior for rich log-cabin relief.
  for (let ly = FLOOR_2 + 5; ly <= PLATE - 6; ly += 6) {
    g.box(PLAN_A - 1, ly, PLAN_C - 1, PLAN_B + 1, ly + 1, PLAN_D + 1, mat.pineDark);
  }
  // Hollow Story 1 bath hall & Story 2 barracks room.
  g.clear(PLAN_A + 5, FLOOR_1 + 1, PLAN_C + 5, PLAN_B - 5, FLOOR_2 - 3, PLAN_D - 5);
  g.clear(PLAN_A + 5, FLOOR_2 + 1, PLAN_C + 5, PLAN_B - 5, PLATE - 3, PLAN_D - 5);
  g.box(PLAN_A + 5, FLOOR_1, PLAN_C + 5, PLAN_B - 5, FLOOR_1, PLAN_D - 5, mat.frostStoneCap);
  g.box(PLAN_A + 5, FLOOR_2 - 2, PLAN_C + 5, PLAN_B - 5, FLOOR_2, PLAN_D - 5, mat.pineLight);

  // Heavy pine-and-iron mid-story belt course & eaves cornice.
  g.box(PLAN_A - 3, FLOOR_2 - 3, PLAN_C - 3, PLAN_B + 3, FLOOR_2 + 1, PLAN_D + 3, mat.pineDark);
  g.clear(PLAN_A + 5, FLOOR_2 - 3, PLAN_C + 5, PLAN_B - 5, FLOOR_2 + 1, PLAN_D - 5);
  g.box(PLAN_A - 3, PLATE - 4, PLAN_C - 3, PLAN_B + 3, PLATE, PLAN_D + 3, mat.pineDark);
  g.clear(PLAN_A + 5, PLATE - 4, PLAN_C + 5, PLAN_B - 5, PLATE, PLAN_D - 5);
  // Heavy cold-pine eaves corbel brackets & delicate icicle pendants beneath eaves.
  for (let cx = PLAN_A + 8; cx <= PLAN_B - 8; cx += 10) {
    g.box(cx - 1, PLATE - 8, PLAN_D + 1, cx + 1, PLATE - 4, PLAN_D + 6, mat.pineLog);
    g.box(cx - 1, PLATE - 8, PLAN_C - 6, cx + 1, PLATE - 4, PLAN_C - 1, mat.pineLog);
    g.box(cx, PLATE - 6, PLAN_D + 6, cx, PLATE - 2, PLAN_D + 6, mat.icicle);
    g.box(cx, PLATE - 6, PLAN_C - 6, cx, PLATE - 2, PLAN_C - 6, mat.icicle);
  }
  for (let cz = PLAN_C + 8; cz <= PLAN_D - 8; cz += 10) {
    g.box(PLAN_A - 6, PLATE - 8, cz - 1, PLAN_A - 1, PLATE - 4, cz + 1, mat.pineLog);
    g.box(PLAN_B + 1, PLATE - 8, cz - 1, PLAN_B + 6, PLATE - 4, cz + 1, mat.pineLog);
  }

  // =========================================================================
  // 3. STEPPED STONE BUTTRESSES & UPPER PINE PILASTERS (100% SOLID TO gy=0)
  // =========================================================================
  for (const bx of [PLAN_A + 16, PLAN_A + 48, PLAN_B - 48, PLAN_B - 16]) {
    steppedPier(stampFront, { center: bx, base: 0, spring: FLOOR_2 - 3, half: 4, stone: mat.frostStoneDark, trim: mat.frostStoneCap });
    g.box(bx - 2, FLOOR_2 + 1, PLAN_D, bx + 2, PLATE, PLAN_D + 3, mat.pineDark);
    steppedPier(stampRear, { center: bx, base: 0, spring: FLOOR_2 - 3, half: 4, stone: mat.frostStoneDark, trim: mat.frostStoneCap });
    g.box(bx - 2, FLOOR_2 + 1, PLAN_C - 3, bx + 2, PLATE, PLAN_C, mat.pineDark);
  }
  steppedPier(stampRear, { center: PLAN_MID, base: 0, spring: FLOOR_2 - 3, half: 4, stone: mat.frostStoneDark, trim: mat.ironTrim });
  g.box(PLAN_MID - 2, FLOOR_2 + 1, PLAN_C - 3, PLAN_MID + 2, PLATE, PLAN_C, mat.pineDark);
  for (const bz of [PLAN_C + 14, 90, PLAN_D - 14]) {
    steppedPier(stampLeft, { center: bz, base: 0, spring: FLOOR_2 - 3, half: 4, stone: mat.frostStoneDark, trim: mat.frostStoneCap });
    g.box(PLAN_A - 3, FLOOR_2 + 1, bz - 2, PLAN_A, PLATE, bz + 2, mat.pineDark);
  }
  for (const bz of [PLAN_C + 14, PLAN_D - 14]) {
    steppedPier(stampRight, { center: bz, base: 0, spring: FLOOR_2 - 3, half: 4, stone: mat.frostStoneDark, trim: mat.frostStoneCap });
    g.box(PLAN_B, FLOOR_2 + 1, bz - 2, PLAN_B + 3, PLATE, bz + 2, mat.pineDark);
  }

  // =========================================================================
  // 4. FRONT STONE-ARCHED ENTRY & 2ND-FLOOR CANTILEVERED COLD-PINE GALLERY
  // =========================================================================
  g.clear(PLAN_MID - 10, FLOOR_1 + 1, PLAN_D - 6, PLAN_MID + 10, FLOOR_1 + 24, PLAN_D + 4);
  archRing(stampFront, {
    center: PLAN_MID,
    spring: FLOOR_1 + 22,
    radius: 11,
    thickness: 4,
    depth: 5,
    stone: mat.frostStoneCap,
    joint: mat.frostStoneDark,
    key: mat.ironTrim,
  });
  for (let dx = -10; dx <= 10; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clear(PLAN_MID + dx, FLOOR_1 + 22, PLAN_D - 6, PLAN_MID + dx, FLOOR_1 + 22 + dyMax, PLAN_D + 5);
  }

  // Story 2 Cantilevered Cold-Pine Timber Gallery (`二层挑出寒松木廊`).
  const galX0 = PLAN_A + 12;
  const galX1 = PLAN_B - 12;
  const galZ1 = PLAN_D + 13;
  for (const px of [galX0 + 4, PLAN_MID - 22, PLAN_MID + 22, galX1 - 4]) {
    g.box(px - 3, 0, galZ1 - 4, px + 3, GRADE + 8, galZ1 + 1, mat.frostStoneDark);
    g.box(px - 2, GRADE + 8, galZ1 - 3, px + 2, PLATE - 4, galZ1, mat.pineDark);
    g.box(px - 2, FLOOR_2 - 8, galZ1 - 5, px + 2, FLOOR_2 - 2, galZ1 - 1, mat.pineLog);
  }
  g.box(galX0, FLOOR_2 - 2, PLAN_D + 1, galX1, FLOOR_2, galZ1 + 1, mat.pineLight);
  g.box(galX0, FLOOR_2 + 12, galZ1 - 1, galX1, FLOOR_2 + 14, galZ1 + 1, mat.pineDark);
  g.box(galX0, FLOOR_2 + 1, galZ1 - 1, galX1, FLOOR_2 + 3, galZ1 + 1, mat.pineLog);
  for (let bx = galX0 + 4; bx <= galX1 - 4; bx += 6) {
    g.box(bx, FLOOR_2 + 3, galZ1 - 1, bx + 1, FLOOR_2 + 12, galZ1, mat.pineLog);
  }
  g.box(galX0 - 2, PLATE - 6, galZ1 - 2, galX1 + 2, PLATE - 2, galZ1 + 2, mat.pineDark);
  // Story 2 wide arched doorway onto the cold-pine gallery.
  g.clear(PLAN_MID - 9, FLOOR_2 + 1, PLAN_D - 6, PLAN_MID + 9, FLOOR_2 + 26, PLAN_D + 4);
  archRing(stampFront, {
    center: PLAN_MID,
    spring: FLOOR_2 + 22,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: mat.pineLog,
    joint: mat.pineDark,
    key: mat.ironTrim,
  });

  // Wrought-Iron Windproof Wall Lanterns (`锻铁防风壁灯`, `emissive_lamp`).
  addWindproofWallLantern(g, PLAN_MID - 22, FLOOR_1 + 32, galZ1 + 3, mat);
  addWindproofWallLantern(g, PLAN_MID + 22, FLOOR_1 + 32, galZ1 + 3, mat);
  addWindproofWallLantern(g, galX0 + 4, FLOOR_2 + 28, galZ1 + 3, mat);
  addWindproofWallLantern(g, galX1 - 4, FLOOR_2 + 28, galZ1 + 3, mat);
  addWindproofWallLantern(g, PLAN_A + 32, FLOOR_1 + 32, PLAN_C - 4, mat);
  addWindproofWallLantern(g, PLAN_B - 32, FLOOR_1 + 32, PLAN_C - 4, mat);
  addWindproofWallLantern(g, PLAN_A - 4, FLOOR_1 + 32, 90, mat);
  addWindproofWallLantern(g, PLAN_B + 4, FLOOR_1 + 32, PLAN_C + 24, mat);

  // =========================================================================
  // 5. RIGHT-GABLE BOILER STONE FURNACE & CHIMNEY (HOLLOW FLUE, ZERO FIRE/SMOKE!)
  // =========================================================================
  const chimZ0 = 79;
  const chimZ1 = 99;
  g.box(PLAN_B - 6, 0, chimZ0, PLAN_B + 7, 166, chimZ1, mat.frostStoneDark);
  g.box(PLAN_B + 7, 0, chimZ0 + 1, PLAN_B + 11, FLOOR_2, chimZ1 - 1, mat.frostStoneBase);
  g.box(PLAN_B + 7, FLOOR_2, chimZ0 + 1, PLAN_B + 11, FLOOR_2 + 2, chimZ1 - 1, mat.frostStoneCap);
  g.box(PLAN_B + 7, FLOOR_2 + 2, chimZ0 + 3, PLAN_B + 9, PLATE, chimZ1 - 3, mat.frostStoneWall);
  g.box(PLAN_B - 7, 138, chimZ0 - 1, PLAN_B + 8, 140, chimZ1 + 1, mat.ironTrim);
  g.box(PLAN_B - 8, 162, chimZ0 - 1, PLAN_B + 8, 166, chimZ1 + 1, mat.frostStoneCap);
  // Completely open hollow vertical flue shaft all the way to the top + clean empty firebox!
  g.clear(PLAN_B - 3, FLOOR_1 + 14, chimZ0 + 4, PLAN_B + 3, 170, chimZ1 - 4);
  g.clear(PLAN_B - 7, FLOOR_1 + 1, chimZ0 + 3, PLAN_B - 1, FLOOR_1 + 18, chimZ1 - 3);
  g.box(PLAN_B - 8, FLOOR_1 + 18, chimZ0 + 1, PLAN_B - 5, FLOOR_1 + 21, chimZ1 - 1, mat.frostStoneCap);
  // Iron wind-baffle chimney cap on 4 corner posts (flue remains 100% open).
  for (const px of [PLAN_B - 4, PLAN_B + 4]) {
    for (const pz of [chimZ0 + 3, chimZ1 - 3]) {
      g.box(px, 167, pz, px, 170, pz, mat.iron);
    }
  }
  g.box(PLAN_B - 5, 170, chimZ0 + 2, PLAN_B + 5, 171, chimZ1 - 2, mat.iron);

  // =========================================================================
  // 6. REAL 2-STORY WALKABLE INTERIOR: DRY STONE HOTSPRING BASIN, BENCHES, STAIR & BUNKS
  // =========================================================================
  // Story 1 Dry-Masonry Recessed Hot-Spring Stone Cavity Basin (`干砌石腔凹池`, ZERO water voxels!).
  const bx0 = PLAN_A + 20;
  const bx1 = PLAN_MID + 8;
  const bz0 = PLAN_C + 24;
  const bz1 = PLAN_D - 20;
  // Raised dry-masonry basin curb rim (`rimY = +5 * VS`).
  g.box(bx0 - 3, FLOOR_1 + 1, bz0 - 3, bx1 + 3, FLOOR_1 + 5, bz1 + 3, mat.basinStone);
  // Carve recessed dry stone cavity down to `FLOOR_1 - 5` (`floorY = -5 * VS`), leaving solid stone floor below (`gy = 0..8`).
  g.clear(bx0, FLOOR_1 - 5, bz0, bx1, FLOOR_1 + 6, bz1);
  // Two carved stone spring spouts on north rim (registered in `spec.waterBasin.outlets`).
  for (const sx of [PLAN_A + 34, PLAN_MID - 6]) {
    g.box(sx - 2, FLOOR_1 + 5, bz0 - 4, sx + 2, FLOOR_1 + 11, bz0 - 1, mat.frostStoneDark);
    g.box(sx - 1, FLOOR_1 + 7, bz0 - 1, sx + 1, FLOOR_1 + 9, bz0 + 2, mat.frostStoneCap);
  }
  // Wooden changing benches (`更衣长凳`) along west & south bath walkways.
  g.box(PLAN_A + 8, FLOOR_1 + 1, PLAN_C + 30, PLAN_A + 14, FLOOR_1 + 6, PLAN_D - 24, mat.pineLight);
  g.box(PLAN_MID + 16, FLOOR_1 + 1, PLAN_D - 18, PLAN_B - 14, FLOOR_1 + 6, PLAN_D - 12, mat.pineLight);

  // Real Cold-Pine & Stone Staircase along northwest wall ascending FLOOR_1 -> FLOOR_2.
  const stairZ0 = PLAN_C + 7;
  const stairZ1 = PLAN_C + 19;
  const stairSteps = 13;
  g.clear(PLAN_A + 10, FLOOR_2 - 3, stairZ0, PLAN_A + 64, FLOOR_2 + 2, stairZ1 + 2);
  for (let s = 0; s < stairSteps; s += 1) {
    const sx0 = PLAN_A + 12 + s * 4;
    const sy1 = FLOOR_1 + 4 + s * 4;
    g.box(sx0, FLOOR_1 + 1, stairZ0, sx0 + 3, Math.min(FLOOR_2, sy1), stairZ1, mat.frostStoneBase);
    g.box(sx0, Math.min(FLOOR_2, sy1), stairZ0, sx0 + 3, Math.min(FLOOR_2, sy1), stairZ1, mat.pineLight);
  }
  // Story 2 stairwell safety railing & garrison rest bunk platforms (`边防兵营歇脚通铺`).
  g.box(PLAN_A + 10, FLOOR_2 + 1, stairZ1 + 1, PLAN_A + 64, FLOOR_2 + 10, stairZ1 + 2, mat.pineDark);
  g.box(PLAN_B - 48, FLOOR_2 + 1, PLAN_C + 8, PLAN_B - 10, FLOOR_2 + 7, PLAN_C + 26, mat.pineLog);
  g.box(PLAN_B - 46, FLOOR_2 + 7, PLAN_C + 10, PLAN_B - 12, FLOOR_2 + 9, PLAN_C + 24, mat.snowCap);
  g.box(PLAN_A + 12, FLOOR_2 + 1, PLAN_D - 26, PLAN_A + 44, FLOOR_2 + 7, PLAN_D - 10, mat.pineLog);
  g.box(PLAN_A + 14, FLOOR_2 + 7, PLAN_D - 24, PLAN_A + 42, FLOOR_2 + 9, PLAN_D - 12, mat.snowCap);

  // =========================================================================
  // 7. STEEP SNOW-SHEDDING SLATE & HEAVY-TIMBER PITCHED ROOF WITH SNOW GUARDS
  // =========================================================================
  lockRoof(g, {
    x0: PLAN_A,
    x1: PLAN_B,
    z0: PLAN_C,
    z1: PLAN_D,
    plate: PLATE,
    rise: 38,
    hip: false,
    kick: 1,
    sag: 0,
    cover: mat.snowSlate,
    wall: mat.pineLog,
    over: 7,
  });
  // Sloped slate lean-to roof over front 2nd-floor cold-pine gallery.
  for (let dz = 1; dz <= 15; dz += 1) {
    const ry = PLATE + 4 - Math.floor(dz * 0.45);
    g.box(galX0 - 3, ry, PLAN_D + dz, galX1 + 3, ry + 1, PLAN_D + dz, mat.snowSlate);
  }
  // Heavy timber snow-guard retention rails (`雪挡`) & light frost snow-cap along roof slopes.
  for (const [ry, rzOff] of [[PLATE + 12, 34], [PLATE + 24, 18]]) {
    g.box(PLAN_A + 8, ry, 90 + rzOff, PLAN_B - 8, ry + 2, 90 + rzOff + 2, mat.pineDark);
    g.box(PLAN_A + 8, ry, 90 - rzOff - 2, PLAN_B - 8, ry + 2, 90 - rzOff, mat.pineDark);
    g.box(PLAN_A + 12, ry + 2, 90 + rzOff, PLAN_B - 12, ry + 3, 90 + rzOff + 1, mat.snowCap);
    g.box(PLAN_A + 12, ry + 2, 90 - rzOff - 1, PLAN_B - 12, ry + 3, 90 - rzOff, mat.snowCap);
  }
  // Heavy cold-pine gable trusses on Left & Right gables.
  for (const gx of [PLAN_A - 1, PLAN_B + 1]) {
    g.box(gx, PLATE, 89, gx, PLATE + 38, 91, mat.pineDark);
    g.box(gx, PLATE + 13, 66, gx, PLATE + 15, 114, mat.pineDark);
    g.box(gx, PLATE + 26, 77, gx, PLATE + 28, 103, mat.pineDark);
  }
  g.box(PLAN_A - 7, PLATE + 37, 88, PLAN_B + 7, PLATE + 40, 92, mat.pineDark);
  // Re-assert right-gable boiler chimney & open hollow flue cleanly through roof slope.
  g.box(PLAN_B - 6, PLATE, chimZ0, PLAN_B + 7, 166, chimZ1, mat.frostStoneDark);
  g.box(PLAN_B - 7, 138, chimZ0 - 1, PLAN_B + 8, 140, chimZ1 + 1, mat.ironTrim);
  g.box(PLAN_B - 8, 162, chimZ0 - 1, PLAN_B + 8, 166, chimZ1 + 1, mat.frostStoneCap);
  g.clear(PLAN_B - 3, FLOOR_1 + 14, chimZ0 + 4, PLAN_B + 3, 170, chimZ1 - 4);

  // =========================================================================
  // 8. COMPUTE OCCUPIED CENTER & CARVE 24 TRUE GLASS WINDOWS + 12 BANNERS/BATH CURTAINS
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    (gy - GRADE) * VS,
    (gz - occ.cz) * VS,
  ];

  const glassPanes = [];
  const clothParts = [];

  // Front thick-timber-framed windows: 4 on Story 1 + 4 on Story 2 (8 panes).
  for (const wx of [PLAN_A + 32, PLAN_A + 58, PLAN_B - 58, PLAN_B - 32]) {
    carveTimberFrameWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 16, 5, 17, mat, glassPanes, local);
    carveTimberFrameWindow(g, 'front', PLAN_D, wx, FLOOR_2 + 12, 5, 16, mat, glassPanes, local);
  }

  // Rear thick-timber-framed windows: 4 on Story 1 + 4 on Story 2 (8 panes).
  for (const wx of [PLAN_A + 32, PLAN_A + 58, PLAN_B - 58, PLAN_B - 32]) {
    carveTimberFrameWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 16, 5, 17, mat, glassPanes, local);
    carveTimberFrameWindow(g, 'rear', PLAN_C, wx, FLOOR_2 + 12, 5, 16, mat, glassPanes, local);
  }

  // Left flank windows: 2 on Story 1 + 2 on Story 2 (4 panes).
  for (const wz of [PLAN_C + 28, PLAN_D - 28]) {
    carveTimberFrameWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 16, 5, 17, mat, glassPanes, local);
    carveTimberFrameWindow(g, 'left', PLAN_A, wz, FLOOR_2 + 12, 5, 16, mat, glassPanes, local);
  }

  // Right flank windows flanking the boiler chimney: 2 on Story 1 + 2 on Story 2 (4 panes -> total 24 >= 18).
  for (const wz of [PLAN_C + 22, PLAN_D - 22]) {
    carveTimberFrameWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 16, 5, 17, mat, glassPanes, local);
    carveTimberFrameWindow(g, 'right', PLAN_B, wz, FLOOR_2 + 12, 5, 16, mat, glassPanes, local);
  }

  // 12 Cloth Parts (`clothParts >= 10`, all `pin: 'top'`): Ironthorn Legion War Banners & Bath Privacy Curtains.
  // 4 Front Ironthorn Frostpass legion war banners along the 2nd-floor gallery.
  for (const [bx, tint] of [
    [galX0 + 4, 0x2f4863],
    [PLAN_MID - 22, 0x8f2d28],
    [PLAN_MID + 22, 0x8f2d28],
    [galX1 - 4, 0x2f4863],
  ]) {
    clothParts.push({
      position: local(bx, FLOOR_2 + 12, galZ1 + 2),
      size: [0.66, 2.2],
      tint,
      pin: 'top',
      amplitude: 0.09,
    });
  }
  // 2 Heavy thermal bath privacy curtains inside the front bathhouse entrance archway.
  for (const bx of [PLAN_MID - 6, PLAN_MID + 6]) {
    clothParts.push({
      position: local(bx, FLOOR_1 + 26, PLAN_D - 1),
      size: [0.64, 1.85],
      tint: 0xd6cfc2,
      pin: 'top',
      amplitude: 0.04,
    });
  }
  // 2 Rear legion war banners.
  for (const bx of [PLAN_A + 48, PLAN_B - 48]) {
    clothParts.push({
      position: local(bx, FLOOR_2 + 34, PLAN_C - 5),
      size: [0.66, 2.2],
      tint: 0x2f4863,
      rotationY: Math.PI,
      pin: 'top',
      amplitude: 0.09,
    });
  }
  // 4 Side legion banners (2 left + 2 right).
  for (const bz of [PLAN_C + 14, PLAN_D - 14]) {
    clothParts.push({
      position: local(PLAN_A - 5, FLOOR_2 + 34, bz),
      size: [0.66, 2.2],
      tint: 0x8f2d28,
      rotationY: -Math.PI * 0.5,
      pin: 'top',
      amplitude: 0.09,
    });
    clothParts.push({
      position: local(PLAN_B + 5, FLOOR_2 + 34, bz),
      size: [0.66, 2.2],
      tint: 0x2f4863,
      rotationY: Math.PI * 0.5,
      pin: 'top',
      amplitude: 0.09,
    });
  }

  // =========================================================================
  // 9. FINALIZE V3 MASTERCRAFT HANDLE WITH EXACT BUFFER-LEVEL GRADE SHIFT
  // =========================================================================
  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: GRADE * VS,
    minY: -(GRADE * VS),
    slopeSkirt: true,
    solidFootings: true,
    boilerChimneyFootings: true,
  });

  const shellSpec = Object.freeze({
    id,
    category: 'building',
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plan: facadePlan,
    rooms: interiorMeta.rooms,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
    waterBasin: waterBasinMeta,
    facilities: facilitiesMeta,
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

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.facilities = facilitiesMeta;
  handle.kineticParts = [];

  shiftHandleByGrade(handle, GRADE * VS);
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.5625},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.6625},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.5625},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0762,"y":0,"z":0.1781},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0762,"y":0,"z":-0.5719},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0762,"y":0,"z":0.1781},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.0763,"y":0,"z":1.0931},"yaw":3.1416},"contactLocal":{"position":{"x":1.0763,"y":0,"z":0.3431},"yaw":3.1416},"exitLocal":{"position":{"x":1.0763,"y":0,"z":1.0931},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0763,"y":0,"z":0.0137},"yaw":3.1416},"contactLocal":{"position":{"x":1.0763,"y":0,"z":-0.6862},"yaw":3.1416},"exitLocal":{"position":{"x":1.0763,"y":0,"z":0.0137},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":3.4625},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":2.6125},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":3.4625},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.6625]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0762,0,-0.5719],"domain":"carpentry"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.0763,0,0.3431]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0763,0,-0.6862],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,2.6125]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.05,11.55,8.425],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1812,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.8696,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.1812,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-1.8696,"z":0,"hx":2.0254,"hz":2.8975,"floorY":0,"ceiling":3.1},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":2.0654,"z":0,"hx":1.8296,"hz":2.8975,"floorY":0,"ceiling":3.1},{"roomId":"f1_rigging_loft","floorId":1,"kind":"storage","x":-1.8696,"z":0,"hx":2.0254,"hz":2.8975,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_clerk_office","floorId":1,"kind":"bedroom","x":2.0654,"z":0,"hx":1.8296,"hz":2.8975,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-0.8569,0,0],[1.1506,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_rigging_loft","to":"f1_clerk_office","points":[[-0.8569,3.25,0],[1.1506,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_loading_bay","to":"f1_rigging_loft"}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-1.8696,0,0]},{"id":"target_f0_cargo_store","kind":"room","at":[2.0654,0,0]},{"id":"target_f1_rigging_loft","kind":"room","at":[-1.8696,3.25,0]},{"id":"target_f1_clerk_office","kind":"room","at":[2.0654,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-2.1812,"z":0,"hx":1.7138,"hz":2.8975,"floorY":0,"ceiling":3.1},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":1.7538,"z":0,"hx":2.1412,"hz":2.8975,"floorY":0,"ceiling":3.1},{"roomId":"f1_rigging_loft","floorId":1,"kind":"storage","x":-2.1812,"z":0,"hx":1.7138,"hz":2.8975,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_clerk_office","floorId":1,"kind":"bedroom","x":1.7538,"z":0,"hx":2.1412,"hz":2.8975,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-1.3243,0,0],[0.6832,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_rigging_loft","to":"f1_clerk_office","points":[[-1.3243,3.25,0],[0.6832,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_loading_bay","to":"f1_rigging_loft"}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-2.1812,0,0]},{"id":"target_f0_cargo_store","kind":"room","at":[1.7538,0,0]},{"id":"target_f1_rigging_loft","kind":"room","at":[-2.1812,3.25,0]},{"id":"target_f1_clerk_office","kind":"room","at":[1.7538,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c4_it_bld_timber_hotspring_bath_barracks_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c4_it_bld_timber_hotspring_bath_barracks_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
        const pos = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : [0, 1.5, 0]);
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : 0);
        const rot = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const pos = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : [0, 2.0, 0]);
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : 0);
        const rot = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        if (cp.pin === 'top' || cp.pin === 'left') out.pin = cp.pin;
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
