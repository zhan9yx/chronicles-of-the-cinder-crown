import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_dragon_basalt_dwelling';

const VS = 1 / 16; // 0.0625m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const FLOOR_2 = 66; // +3.25m real second floor
const PLATE = 114; // +6.25m eaves plate

const PLAN_A = 42;
const PLAN_B = 186;
const PLAN_C = 44;
const PLAN_D = 132;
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
      id: 'dragon_basalt_living_hall',
      name: '一层玄武石柱起居大厅',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR_2 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 5, x1: PLAN_B - 5, z0: PLAN_C + 5, z1: PLAN_D - 5 }),
    }),
    Object.freeze({
      id: 'dragon_upper_chamber_balcony',
      name: '二层玄武居室与观景石阳台',
      story: 2,
      floorY: (FLOOR_2 - FLOOR_1) * VS,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 5, x1: PLAN_B - 5, z0: PLAN_C + 5, z1: PLAN_D - 5 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'dragon_basalt_dwelling',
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

function addEmberWallLantern(g, x, y, z, mat) {
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.iron);
  g.box(x - 1, y + 4, z - 1, x + 1, y + 5, z + 1, mat.copper);
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.emberGlow, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.iron);
}

function carveBasaltArchedWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassPanes, local) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 5, wallCoord + out * 1);
    const zMax = Math.max(wallCoord - out * 5, wallCoord + out * 1);

    g.clear(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    // Deep-set obsidian-edged basalt arch surround.
    g.box(centerAlong - halfW - 2, y0 - 2, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.basaltCap);
    g.box(centerAlong - halfW - 2, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.obsidian);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 2, y1 + 1, wallCoord + out * 2, mat.obsidian);
    g.box(centerAlong - halfW - 3, y1, wallCoord - out, centerAlong + halfW + 3, y1 + 2, wallCoord + out * 3, mat.basaltCap);
    g.box(centerAlong - halfW - 1, y1 + 2, wallCoord, centerAlong + halfW + 1, y1 + 4, wallCoord + out * 3, mat.copper);

    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.iron);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.5), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.5), barZ, mat.iron);

    const gz = wallCoord - out * 2;
    glassPanes.push({
      position: local(centerAlong + 0.5, y0 + height * 0.5, gz + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'front' ? 0 : Math.PI,
      tint: 0xb8cdd6,
      opacity: 0.44,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 5, wallCoord + out * 1);
    const xMax = Math.max(wallCoord - out * 5, wallCoord + out * 1);

    g.clear(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 2, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.basaltCap);
    g.box(wallCoord, y0, centerAlong - halfW - 2, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.obsidian);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 2, mat.obsidian);
    g.box(wallCoord - out, y1, centerAlong - halfW - 3, wallCoord + out * 3, y1 + 2, centerAlong + halfW + 3, mat.basaltCap);
    g.box(wallCoord, y1 + 2, centerAlong - halfW - 1, wallCoord + out * 3, y1 + 4, centerAlong + halfW + 1, mat.copper);

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.iron);
    g.box(barX, y0 + Math.floor(height * 0.5), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.5), centerAlong + halfW - 1, mat.iron);

    const gx = wallCoord - out * 2;
    glassPanes.push({
      position: local(gx + 0.5, y0 + height * 0.5, centerAlong + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5,
      tint: 0xb8cdd6,
      opacity: 0.44,
    });
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(232, 204, 184, VS);

  const mat = {
    basaltBase: paint('ashlar', 0x33363b),
    basaltDark: paint('ashlar', 0x3b3e44),
    basaltWall: paint('ashlar', 0x484c52),
    basaltCap: paint('ashlar', 0x5f646b),
    obsidian: paint('ashlar', 0x1c1e24),
    floorSlab: paint('ashlar', 0x52565c),
    copper: paint('metal', 0x8f5638),
    copperBright: paint('metal', 0xb87346),
    roofScale: paint('tile', 0x383d45),
    roofTrim: paint('tile', 0x5c3928),
    ironwood: paint('timber', 0x453024),
    ironwoodLight: paint('timber', 0x634634),
    iron: 0x24272c,
    emberGlow: shadeColorHex(0xff9a3d, 1.0),
  };

  const dwellingMatMap = new Map([
    [mat.basaltBase, 'ashlar'],
    [mat.basaltDark, 'ashlar'],
    [mat.basaltWall, 'ashlar'],
    [mat.basaltCap, 'ashlar'],
    [mat.obsidian, 'stone'],
    [mat.floorSlab, 'ashlar'],
    [mat.copper, 'brass'],
    [mat.copperBright, 'brass'],
    [mat.roofScale, 'tile'],
    [mat.roofTrim, 'tile'],
    [mat.ironwood, 'timber'],
    [mat.ironwoodLight, 'timber'],
    [mat.iron, 'iron'],
    [mat.emberGlow, 'emissive_rune'],
  ]);
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, colorOrFn, m) => {
    const resolvedMat = m === 'emissive_lamp' ? 'emissive_rune' : (m ?? dwellingMatMap.get(colorOrFn) ?? 'ashlar');
    return _origBox(x0, y0, z0, x1, y1, z1, colorOrFn, resolvedMat);
  };

  const stampFront = wallFrame(g, 'front', PLAN_D);
  const stampRear = wallFrame(g, 'rear', PLAN_C);
  const stampLeft = wallFrame(g, 'left', PLAN_A);
  const stampRight = wallFrame(g, 'right', PLAN_B);

  // =========================================================================
  // 1. STEPPED BASALT PLINTH, OBSIDIAN CORNER PIERS & ENTRY STEPS (TO gy=0)
  // =========================================================================
  for (let tier = 0; tier < 4; tier += 1) {
    const out = 8 - tier * 2;
    const y0 = tier * 4;
    g.box(PLAN_A - out, y0, PLAN_C - out, PLAN_B + out, y0 + 4, PLAN_D + out, mat.basaltBase);
  }
  g.box(PLAN_A - 3, GRADE - 1, PLAN_C - 3, PLAN_B + 3, GRADE + 1, PLAN_D + 3, mat.basaltCap);

  // Bevelled obsidian-edged corner piers anchoring all 4 corners solidly down to gy=0.
  for (const cx of [PLAN_A - 2, PLAN_B + 2]) {
    for (const cz of [PLAN_C - 2, PLAN_D + 2]) {
      const sx = cx < PLAN_MID ? -1 : 1;
      const sz = cz < 88 ? -1 : 1;
      g.box(
        Math.min(cx, cx + sx * 7),
        0,
        Math.min(cz, cz + sz * 7),
        Math.max(cx, cx + sx * 7),
        FLOOR_2,
        Math.max(cz, cz + sz * 7),
        mat.obsidian,
      );
      g.box(
        Math.min(cx, cx + sx * 5),
        FLOOR_2,
        Math.min(cz, cz + sz * 5),
        Math.max(cx, cx + sx * 5),
        PLATE,
        Math.max(cz, cz + sz * 5),
        mat.basaltDark,
      );
      g.box(
        Math.min(cx, cx + sx * 6),
        FLOOR_2 - 2,
        Math.min(cz, cz + sz * 6),
        Math.max(cx, cx + sx * 6),
        FLOOR_2 + 2,
        Math.max(cz, cz + sz * 6),
        mat.copper,
      );
    }
  }

  // Front basalt entry terrace & wide steps grounded solidly to gy=0.
  const porchZ1 = PLAN_D + 16;
  g.box(PLAN_MID - 22, 0, PLAN_D + 1, PLAN_MID + 22, GRADE, porchZ1, mat.basaltBase);
  g.box(PLAN_MID - 23, GRADE - 1, PLAN_D + 1, PLAN_MID + 23, GRADE, porchZ1, mat.basaltCap);
  for (let step = 0; step < 6; step += 1) {
    const sy = Math.max(2, GRADE - step * 2 - 2);
    g.box(PLAN_MID - 16, 0, porchZ1 + 1 + step * 2, PLAN_MID + 16, sy, porchZ1 + 2 + step * 2, mat.basaltBase);
    g.box(PLAN_MID - 16, sy, porchZ1 + 1 + step * 2, PLAN_MID + 16, sy, porchZ1 + 2 + step * 2, mat.basaltCap);
  }
  for (const sx of [PLAN_MID - 19, PLAN_MID + 17]) {
    g.box(sx, 0, porchZ1 + 1, sx + 2, GRADE + 6, porchZ1 + 12, mat.obsidian);
  }

  // =========================================================================
  // 2. REAL 2-STORY BASALT SHELL, FLOOR SLABS & COPPER-STUDDED STRINGCOURSES
  // =========================================================================
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.basaltWall);
  // Hollow Story 1 (FLOOR_1 + 1 .. FLOOR_2 - 3) & Story 2 (FLOOR_2 + 1 .. PLATE - 3).
  g.clear(PLAN_A + 5, FLOOR_1 + 1, PLAN_C + 5, PLAN_B - 5, FLOOR_2 - 3, PLAN_D - 5);
  g.clear(PLAN_A + 5, FLOOR_2 + 1, PLAN_C + 5, PLAN_B - 5, PLATE - 3, PLAN_D - 5);
  g.box(PLAN_A + 5, FLOOR_1, PLAN_C + 5, PLAN_B - 5, FLOOR_1, PLAN_D - 5, mat.floorSlab);
  g.box(PLAN_A + 5, FLOOR_2 - 2, PLAN_C + 5, PLAN_B - 5, FLOOR_2, PLAN_D - 5, mat.ironwood);

  // Heavy obsidian-and-copper mid-story belt course & stepped eaves cornice.
  g.box(PLAN_A - 3, FLOOR_2 - 3, PLAN_C - 3, PLAN_B + 3, FLOOR_2 + 1, PLAN_D + 3, mat.obsidian);
  g.clear(PLAN_A + 5, FLOOR_2 - 3, PLAN_C + 5, PLAN_B - 5, FLOOR_2 + 1, PLAN_D - 5);
  g.box(PLAN_A - 4, FLOOR_2 - 1, PLAN_C - 4, PLAN_B + 4, FLOOR_2, PLAN_D + 4, mat.copper);
  g.clear(PLAN_A + 5, FLOOR_2 - 1, PLAN_C + 5, PLAN_B - 5, FLOOR_2, PLAN_D - 5);

  g.box(PLAN_A - 3, PLATE - 4, PLAN_C - 3, PLAN_B + 3, PLATE, PLAN_D + 3, mat.obsidian);
  g.clear(PLAN_A + 5, PLATE - 4, PLAN_C + 5, PLAN_B - 5, PLATE, PLAN_D - 5);
  // Projecting basalt & copper eaves corbel brackets on all 4 facades.
  for (let cx = PLAN_A + 8; cx <= PLAN_B - 8; cx += 10) {
    g.box(cx - 1, PLATE - 8, PLAN_D + 1, cx + 1, PLATE - 4, PLAN_D + 5, mat.basaltCap);
    g.box(cx - 1, PLATE - 8, PLAN_C - 5, cx + 1, PLATE - 4, PLAN_C - 1, mat.basaltCap);
  }
  for (let cz = PLAN_C + 8; cz <= PLAN_D - 8; cz += 10) {
    g.box(PLAN_A - 5, PLATE - 8, cz - 1, PLAN_A - 1, PLATE - 4, cz + 1, mat.basaltCap);
    g.box(PLAN_B + 1, PLATE - 8, cz - 1, PLAN_B + 5, PLATE - 4, cz + 1, mat.basaltCap);
  }

  // =========================================================================
  // 3. TWO-TIER BASALT STEPPED PIERS WITH OBSIDIAN TRIM (100% SOLID TO gy=0)
  // =========================================================================
  for (const bx of [PLAN_A + 16, PLAN_A + 48, PLAN_B - 48, PLAN_B - 16]) {
    steppedPier(stampFront, { center: bx, base: 0, spring: FLOOR_2 - 3, half: 4, stone: mat.basaltDark, trim: mat.obsidian });
    steppedPier(stampFront, { center: bx, base: FLOOR_2 + 2, spring: PLATE - 5, half: 3, stone: mat.basaltDark, trim: mat.obsidian });
    steppedPier(stampRear, { center: bx, base: 0, spring: FLOOR_2 - 3, half: 4, stone: mat.basaltDark, trim: mat.obsidian });
    steppedPier(stampRear, { center: bx, base: FLOOR_2 + 2, spring: PLATE - 5, half: 3, stone: mat.basaltDark, trim: mat.obsidian });
  }
  // Rear central blind obsidian-trimmed dragon crest pier & arch.
  steppedPier(stampRear, { center: PLAN_MID, base: 0, spring: FLOOR_2 - 3, half: 4, stone: mat.obsidian, trim: mat.copper });
  steppedPier(stampRear, { center: PLAN_MID, base: FLOOR_2 + 2, spring: PLATE - 5, half: 3, stone: mat.obsidian, trim: mat.copper });

  for (const bz of [PLAN_C + 14, 88, PLAN_D - 14]) {
    steppedPier(stampLeft, { center: bz, base: 0, spring: FLOOR_2 - 3, half: 4, stone: mat.basaltDark, trim: mat.obsidian });
    steppedPier(stampLeft, { center: bz, base: FLOOR_2 + 2, spring: PLATE - 5, half: 3, stone: mat.basaltDark, trim: mat.obsidian });
  }
  for (const bz of [PLAN_C + 14, PLAN_D - 14]) {
    steppedPier(stampRight, { center: bz, base: 0, spring: FLOOR_2 - 3, half: 4, stone: mat.basaltDark, trim: mat.obsidian });
    steppedPier(stampRight, { center: bz, base: FLOOR_2 + 2, spring: PLATE - 5, half: 3, stone: mat.basaltDark, trim: mat.obsidian });
  }

  // =========================================================================
  // 4. FRONT STONE-ARCHED PORTAL & 2ND-FLOOR CANTILEVERED BASALT VIEWING BALCONY
  // =========================================================================
  // Story 1 wide arched stone doorway (unobstructed walkthrough).
  g.clear(PLAN_MID - 10, FLOOR_1 + 1, PLAN_D - 6, PLAN_MID + 10, FLOOR_1 + 24, PLAN_D + 4);
  archRing(stampFront, {
    center: PLAN_MID,
    spring: FLOOR_1 + 22,
    radius: 11,
    thickness: 4,
    depth: 5,
    stone: mat.obsidian,
    joint: mat.basaltCap,
    key: mat.copperBright,
  });
  for (let dx = -10; dx <= 10; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clear(PLAN_MID + dx, FLOOR_1 + 22, PLAN_D - 6, PLAN_MID + dx, FLOOR_1 + 22 + dyMax, PLAN_D + 5);
  }

  // Story 2 Cantilevered Basalt Viewing Balcony (`二层挑出观景石阳台`) supported on stepped stone corbels & flanking piers.
  const balX0 = PLAN_MID - 24;
  const balX1 = PLAN_MID + 24;
  const balZ1 = PLAN_D + 14;
  // Twin porch piers supporting balcony corners (grounded to gy=0).
  for (const px of [balX0 + 2, balX1 - 2]) {
    g.box(px - 3, 0, balZ1 - 5, px + 3, FLOOR_2 - 2, balZ1, mat.basaltDark);
    g.box(px - 4, GRADE, balZ1 - 6, px + 4, GRADE + 4, balZ1 + 1, mat.obsidian);
  }
  // Stepped cantilevered stone corbel slab under balcony deck.
  g.box(balX0, FLOOR_2 - 5, PLAN_D + 1, balX1, FLOOR_2 - 3, PLAN_D + 9, mat.obsidian);
  g.box(balX0 - 1, FLOOR_2 - 2, PLAN_D + 1, balX1 + 1, FLOOR_2, balZ1 + 1, mat.basaltCap);
  // Crenellated obsidian-trimmed stone balcony parapet & copper corner spikes.
  g.box(balX0 - 1, FLOOR_2 + 1, balZ1 - 1, balX1 + 1, FLOOR_2 + 13, balZ1 + 1, mat.basaltDark);
  g.box(balX0 - 1, FLOOR_2 + 1, PLAN_D + 1, balX0 + 1, FLOOR_2 + 13, balZ1 + 1, mat.basaltDark);
  g.box(balX1 - 1, FLOOR_2 + 1, PLAN_D + 1, balX1 + 1, FLOOR_2 + 13, balZ1 + 1, mat.basaltDark);
  for (let bx = balX0 + 5; bx <= balX1 - 5; bx += 8) {
    g.clear(bx - 2, FLOOR_2 + 4, balZ1 - 2, bx + 2, FLOOR_2 + 10, balZ1 + 2);
  }
  g.box(balX0 - 2, FLOOR_2 + 13, balZ1 - 2, balX1 + 2, FLOOR_2 + 14, balZ1 + 2, mat.copper);
  // Wide arched balcony doorway opening from Story 2 chamber onto the balcony.
  g.clear(PLAN_MID - 9, FLOOR_2 + 1, PLAN_D - 6, PLAN_MID + 9, FLOOR_2 + 26, PLAN_D + 4);
  archRing(stampFront, {
    center: PLAN_MID,
    spring: FLOOR_2 + 22,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: mat.obsidian,
    joint: mat.basaltCap,
    key: mat.copperBright,
  });

  // Wrought-Iron Ember Wall Lanterns (`锻铁余烬壁灯`, `emissive_lamp`) on all 4 facades.
  addEmberWallLantern(g, PLAN_MID - 16, FLOOR_1 + 28, PLAN_D + 4, mat);
  addEmberWallLantern(g, PLAN_MID + 16, FLOOR_1 + 28, PLAN_D + 4, mat);
  addEmberWallLantern(g, balX0 - 2, FLOOR_2 + 20, balZ1 + 2, mat);
  addEmberWallLantern(g, balX1 + 2, FLOOR_2 + 20, balZ1 + 2, mat);
  addEmberWallLantern(g, PLAN_A + 32, FLOOR_1 + 32, PLAN_C - 4, mat);
  addEmberWallLantern(g, PLAN_B - 32, FLOOR_1 + 32, PLAN_C - 4, mat);
  addEmberWallLantern(g, PLAN_A - 4, FLOOR_1 + 32, 88, mat);
  addEmberWallLantern(g, PLAN_B + 4, FLOOR_1 + 32, PLAN_C + 24, mat);

  // =========================================================================
  // 5. RIGHT-GABLE BASALT FIREPLACE & CHIMNEY (HOLLOW FLUE TO TOP, ZERO FIRE/SMOKE!)
  // =========================================================================
  const chimZ0 = 78;
  const chimZ1 = 98;
  g.box(PLAN_B - 6, 0, chimZ0, PLAN_B + 7, 162, chimZ1, mat.basaltDark);
  g.box(PLAN_B + 7, 0, chimZ0 + 1, PLAN_B + 11, FLOOR_2, chimZ1 - 1, mat.obsidian);
  g.box(PLAN_B + 7, FLOOR_2, chimZ0 + 1, PLAN_B + 11, FLOOR_2 + 2, chimZ1 - 1, mat.copper);
  g.box(PLAN_B + 7, FLOOR_2 + 2, chimZ0 + 3, PLAN_B + 9, PLATE, chimZ1 - 3, mat.basaltBase);
  g.box(PLAN_B - 7, 134, chimZ0 - 1, PLAN_B + 8, 136, chimZ1 + 1, mat.copper);
  g.box(PLAN_B - 8, 158, chimZ0 - 1, PLAN_B + 8, 162, chimZ1 + 1, mat.obsidian);
  // Completely open hollow vertical flue shaft all the way to the top + clean empty basalt firebox!
  g.clear(PLAN_B - 3, FLOOR_1 + 14, chimZ0 + 4, PLAN_B + 3, 166, chimZ1 - 4);
  g.clear(PLAN_B - 7, FLOOR_1 + 1, chimZ0 + 3, PLAN_B - 1, FLOOR_1 + 18, chimZ1 - 3);
  g.box(PLAN_B - 8, FLOOR_1 + 18, chimZ0 + 1, PLAN_B - 5, FLOOR_1 + 21, chimZ1 - 1, mat.obsidian);
  // Copper chimney crown cap on 4 iron corner posts (flue remains 100% open).
  for (const px of [PLAN_B - 4, PLAN_B + 4]) {
    for (const pz of [chimZ0 + 3, chimZ1 - 3]) {
      g.box(px, 163, pz, px, 166, pz, mat.iron);
    }
  }
  g.box(PLAN_B - 5, 166, chimZ0 + 2, PLAN_B + 5, 167, chimZ1 - 2, mat.copper);

  // =========================================================================
  // 6. REAL 2-STORY WALKABLE INTERIOR: PILLARS, STONE TABLE, WEAPON RACK & STAIRCASE
  // =========================================================================
  // Story 1 interior basalt pillars supporting Story 2 floor beams.
  for (const px of [PLAN_A + 34, PLAN_B - 34]) {
    for (const pz of [PLAN_C + 26, PLAN_D - 26]) {
      g.box(px - 2, FLOOR_1 + 1, pz - 2, px + 2, FLOOR_2 - 3, pz + 2, mat.basaltDark);
      g.box(px - 3, FLOOR_1 + 1, pz - 3, px + 3, FLOOR_1 + 4, pz + 3, mat.obsidian);
    }
  }
  // Heavy basalt dining table in Story 1 living hall center.
  g.box(96, FLOOR_1 + 1, 78, 132, FLOOR_1 + 11, 96, mat.basaltDark);
  g.clear(100, FLOOR_1 + 1, 80, 128, FLOOR_1 + 9, 94);
  g.box(95, FLOOR_1 + 11, 77, 133, FLOOR_1 + 12, 97, mat.basaltCap);
  // Ironwood weapon rack against north wall.
  g.box(PLAN_MID - 14, FLOOR_1 + 1, PLAN_C + 6, PLAN_MID + 14, FLOOR_1 + 24, PLAN_C + 10, mat.ironwood);
  g.box(PLAN_MID - 10, FLOOR_1 + 4, PLAN_C + 10, PLAN_MID - 9, FLOOR_1 + 22, PLAN_C + 11, mat.iron);
  g.box(PLAN_MID, FLOOR_1 + 4, PLAN_C + 10, PLAN_MID + 1, FLOOR_1 + 22, PLAN_C + 11, mat.copperBright);
  g.box(PLAN_MID + 9, FLOOR_1 + 4, PLAN_C + 10, PLAN_MID + 10, FLOOR_1 + 22, PLAN_C + 11, mat.iron);

  // Real Stone & Ironwood Staircase along northwest wall ascending FLOOR_1 -> FLOOR_2.
  const stairZ0 = PLAN_C + 7;
  const stairZ1 = PLAN_C + 19;
  const stairSteps = 13;
  // Clear stairwell opening through Story 2 floor slab.
  g.clear(PLAN_A + 10, FLOOR_2 - 3, stairZ0, PLAN_A + 64, FLOOR_2 + 2, stairZ1 + 2);
  for (let s = 0; s < stairSteps; s += 1) {
    const sx0 = PLAN_A + 12 + s * 4;
    const sy1 = FLOOR_1 + 4 + s * 4;
    g.box(sx0, FLOOR_1 + 1, stairZ0, sx0 + 3, Math.min(FLOOR_2, sy1), stairZ1, mat.basaltBase);
    g.box(sx0, Math.min(FLOOR_2, sy1), stairZ0, sx0 + 3, Math.min(FLOOR_2, sy1), stairZ1, mat.ironwoodLight);
  }
  // Story 2 stairwell safety railing & upper chamber bed + chest.
  g.box(PLAN_A + 10, FLOOR_2 + 1, stairZ1 + 1, PLAN_A + 64, FLOOR_2 + 10, stairZ1 + 2, mat.ironwood);
  g.box(PLAN_B - 38, FLOOR_2 + 1, PLAN_C + 8, PLAN_B - 10, FLOOR_2 + 9, PLAN_C + 26, mat.ironwood);
  g.box(PLAN_B - 36, FLOOR_2 + 9, PLAN_C + 10, PLAN_B - 12, FLOOR_2 + 11, PLAN_C + 24, mat.copper);
  g.box(PLAN_A + 12, FLOOR_2 + 1, PLAN_D - 20, PLAN_A + 26, FLOOR_2 + 9, PLAN_D - 10, mat.ironwoodLight);

  // =========================================================================
  // 7. COPPER-THORN DRAGON-SCALE PITCHED ROOF (`铜棘龙鳞双坡硬顶`)
  // =========================================================================
  lockRoof(g, {
    x0: PLAN_A,
    x1: PLAN_B,
    z0: PLAN_C,
    z1: PLAN_D,
    plate: PLATE,
    rise: 34,
    hip: false,
    kick: 1,
    sag: 0,
    cover: mat.roofScale,
    wall: mat.basaltWall,
    over: 6,
  });
  // Stepped obsidian-and-copper gable bargeboards on Left & Right gables.
  for (const gx of [PLAN_A - 1, PLAN_B + 1]) {
    g.box(gx, PLATE, 87, gx, PLATE + 34, 89, mat.obsidian);
    g.box(gx, PLATE + 12, 66, gx, PLATE + 14, 110, mat.copper);
    g.box(gx, PLATE + 24, 76, gx, PLATE + 26, 100, mat.copper);
  }
  // Heavy copper-thorn dragon-spine ridge crest (`铜棘龙脊`) running along the entire roof peak!
  g.box(PLAN_A - 6, PLATE + 33, 86, PLAN_B + 6, PLATE + 36, 90, mat.obsidian);
  for (let rx = PLAN_A - 2; rx <= PLAN_B + 2; rx += 10) {
    g.box(rx - 2, PLATE + 36, 87, rx + 2, PLATE + 40, 89, mat.copper);
    g.box(rx - 1, PLATE + 40, 87, rx + 1, PLATE + 44, 89, mat.copperBright);
  }
  // Re-assert right-gable basalt chimney & hollow open flue cleanly through roof slope.
  g.box(PLAN_B - 6, PLATE, chimZ0, PLAN_B + 7, 162, chimZ1, mat.basaltDark);
  g.box(PLAN_B - 7, 134, chimZ0 - 1, PLAN_B + 8, 136, chimZ1 + 1, mat.copper);
  g.box(PLAN_B - 8, 158, chimZ0 - 1, PLAN_B + 8, 162, chimZ1 + 1, mat.obsidian);
  g.clear(PLAN_B - 3, FLOOR_1 + 14, chimZ0 + 4, PLAN_B + 3, 166, chimZ1 - 4);

  // =========================================================================
  // 8. COMPUTE OCCUPIED CENTER & CARVE 24 DEEP BASALT WINDOWS + 12 CLAN BANNERS/SHADES
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    (gy - GRADE) * VS,
    (gz - occ.cz) * VS,
  ];

  const glassPanes = [];
  const clothParts = [];

  // Front deep-set basalt-arched windows: 4 on Story 1 + 4 on Story 2 (8 panes).
  for (const wx of [PLAN_A + 32, PLAN_A + 58, PLAN_B - 58, PLAN_B - 32]) {
    carveBasaltArchedWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 16, 5, 18, mat, glassPanes, local);
    carveBasaltArchedWindow(g, 'front', PLAN_D, wx, FLOOR_2 + 12, 5, 16, mat, glassPanes, local);
  }

  // Rear deep-set basalt-arched windows: 4 on Story 1 + 4 on Story 2 (8 panes).
  for (const wx of [PLAN_A + 32, PLAN_A + 58, PLAN_B - 58, PLAN_B - 32]) {
    carveBasaltArchedWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 16, 5, 18, mat, glassPanes, local);
    carveBasaltArchedWindow(g, 'rear', PLAN_C, wx, FLOOR_2 + 12, 5, 16, mat, glassPanes, local);
  }

  // Left flank deep-set basalt-arched windows: 2 on Story 1 + 2 on Story 2 (4 panes).
  for (const wz of [PLAN_C + 28, PLAN_D - 28]) {
    carveBasaltArchedWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 16, 5, 18, mat, glassPanes, local);
    carveBasaltArchedWindow(g, 'left', PLAN_A, wz, FLOOR_2 + 12, 5, 16, mat, glassPanes, local);
  }

  // Right flank deep-set windows flanking the basalt chimney: 2 on Story 1 + 2 on Story 2 (4 panes -> total 24 >= 18).
  for (const wz of [PLAN_C + 22, PLAN_D - 22]) {
    carveBasaltArchedWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 16, 5, 18, mat, glassPanes, local);
    carveBasaltArchedWindow(g, 'right', PLAN_B, wz, FLOOR_2 + 12, 5, 16, mat, glassPanes, local);
  }

  // 12 Cloth Parts (`clothParts >= 10`): Crimson & Gold-Trimmed Dragonborn Clan Banners & Balcony Shade Drapes.
  // 4 Front crimson-gold dragonborn clan banners.
  for (const [bx, tint] of [
    [PLAN_A + 16, 0x9c261f],
    [PLAN_A + 48, 0xc78f2e],
    [PLAN_B - 48, 0xc78f2e],
    [PLAN_B - 16, 0x9c261f],
  ]) {
    clothParts.push({
      position: local(bx, FLOOR_2 + 34, PLAN_D + 5),
      size: [0.68, 1.85],
      tint,
      pin: 'top',
      amplitude: 0.08,
    });
  }
  // 2 Balcony shade drapes hanging above the 2nd-floor viewing balcony.
  for (const bx of [PLAN_MID - 14, PLAN_MID + 14]) {
    clothParts.push({
      position: local(bx, PLATE - 8, PLAN_D + 9),
      size: [0.70, 1.00],
      tint: 0x85241e,
      pin: 'top',
      amplitude: 0.06,
    });
  }
  // 2 Rear dragonborn clan banners.
  for (const bx of [PLAN_A + 48, PLAN_B - 48]) {
    clothParts.push({
      position: local(bx, FLOOR_2 + 34, PLAN_C - 5),
      size: [0.68, 1.85],
      tint: 0x9c261f,
      rotationY: Math.PI,
      pin: 'top',
      amplitude: 0.08,
    });
  }
  // 4 Side clan banners (2 left + 2 right).
  for (const bz of [PLAN_C + 14, PLAN_D - 14]) {
    clothParts.push({
      position: local(PLAN_A - 5, FLOOR_2 + 34, bz),
      size: [0.68, 1.85],
      tint: 0x9c261f,
      rotationY: -Math.PI * 0.5,
      pin: 'top',
      amplitude: 0.08,
    });
    clothParts.push({
      position: local(PLAN_B + 5, FLOOR_2 + 34, bz),
      size: [0.68, 1.85],
      tint: 0xc78f2e,
      rotationY: Math.PI * 0.5,
      pin: 'top',
      amplitude: 0.08,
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
    chimneyFootings: true,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.6875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.7875},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.6875},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0828,"y":0,"z":0.1594},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0828,"y":0,"z":-0.5906},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0828,"y":0,"z":0.1594},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0828,"y":0,"z":-0.0087},"yaw":3.1416},"contactLocal":{"position":{"x":1.0828,"y":0,"z":-0.7087},"yaw":3.1416},"exitLocal":{"position":{"x":1.0828,"y":0,"z":-0.0087},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":3.5875},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":2.7375},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":3.5875},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.7875]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0828,0,-0.5906],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0828,0,-0.7087],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,2.7375]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.1126,11.3,8.675],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1945,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.881,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.1945,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.881,"z":0,"hx":2.0378,"hz":2.9925,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.0778,"z":0,"hx":1.841,"hz":2.9925,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-1.881,"z":0,"hx":2.0378,"hz":2.9925,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":2.0778,"z":0,"hx":1.841,"hz":2.9925,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.8621,0,0],[1.1573,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-0.8621,3.25,0],[1.1573,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.881,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.0778,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-1.881,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[2.0778,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.1945,"z":0,"hx":1.7243,"hz":2.9925,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.7643,"z":0,"hx":2.1546,"hz":2.9925,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-2.1945,"z":0,"hx":1.7243,"hz":2.9925,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.7643,"z":0,"hx":2.1546,"hz":2.9925,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.3324,0,0],[0.687,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.3324,3.25,0],[0.687,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.1945,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.7643,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-2.1945,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.7643,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
