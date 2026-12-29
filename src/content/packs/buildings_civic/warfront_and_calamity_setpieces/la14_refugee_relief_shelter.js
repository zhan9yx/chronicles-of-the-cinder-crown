import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_refugee_relief_shelter';

const VS = 1 / 16; // 0.0625m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const PLATE = 76; // +3.875m single-story shelter eaves

const PLAN_A = 32;
const PLAN_B = 200;
const PLAN_C = 36;
const PLAN_D = 124;
const PLAN_MID = 116;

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
    widthMeters: 24 * VS,
    heightMeters: 34 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'refugee_relief_long_hall',
      name: '灾后难民安置与救济长厅',
      story: 1,
      floorY: 0,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'refugee_relief_shelter',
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

function addShelterLantern(g, x, y, z, mat) {
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.iron);
  g.box(x - 1, y + 4, z - 1, x + 1, y + 4, z + 1, mat.iron);
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.lampGlow, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.brass);
}

function carveShelterWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassPanes, local) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const zMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clear(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    g.box(centerAlong - halfW - 2, y0 - 2, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.timberDark);
    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.timber);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.timber);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 2, wallCoord + out * 3, mat.timberDark);

    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.timberDark);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.5), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.5), barZ, mat.timberDark);

    const gz = wallCoord - out * 2;
    glassPanes.push({
      position: local(centerAlong + 0.5, y0 + height * 0.5, gz + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'front' ? 0 : Math.PI,
      tint: 0xa8c6cf,
      opacity: 0.42,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const xMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clear(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 2, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.timberDark);
    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.timber);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.timber);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 3, y1 + 2, centerAlong + halfW + 2, mat.timberDark);

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.timberDark);
    g.box(barX, y0 + Math.floor(height * 0.5), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.5), centerAlong + halfW - 1, mat.timberDark);

    const gx = wallCoord - out * 2;
    glassPanes.push({
      position: local(gx + 0.5, y0 + height * 0.5, centerAlong + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5,
      tint: 0xa8c6cf,
      opacity: 0.42,
    });
  }
}

function addShelterDormer(g, cx, zFace, baseY, outSign, mat, glassPanes, local) {
  const halfW = 7;
  const h = 13;
  const depth = 11;
  const zBack = zFace - outSign * depth;
  const z0 = Math.min(zFace, zBack);
  const z1 = Math.max(zFace, zBack);

  g.box(cx - halfW, baseY, z0, cx + halfW, baseY + h, z1, mat.timber);
  g.clear(cx - halfW + 2, baseY + 2, z0 + 1, cx + halfW - 2, baseY + h - 2, z1 - 1);
  g.clear(cx - halfW + 2, baseY + 2, zFace - outSign * 2, cx + halfW - 2, baseY + h - 2, zFace + outSign);

  g.box(cx - halfW - 1, baseY, zFace, cx + halfW + 1, baseY + 1, zFace + outSign * 2, mat.timberDark);
  g.box(cx, baseY + 2, zFace, cx, baseY + h - 2, zFace, mat.timberDark);
  for (let step = 0; step <= halfW + 2; step += 1) {
    const ry = baseY + h + step;
    const span = halfW + 2 - step;
    g.box(cx - span, ry, z0 - 1, cx + span, ry, z1 + 1, mat.tarpOlive);
    g.box(cx - span, ry, zFace + outSign, cx + span, ry, zFace + outSign * 2, mat.timberDark);
  }

  glassPanes.push({
    position: local(cx + 0.5, baseY + h * 0.5, zFace - outSign + 0.5),
    size: [(halfW * 2 - 4) * VS, (h - 4) * VS],
    rotationY: outSign > 0 ? 0 : Math.PI,
    tint: 0xa8c6cf,
    opacity: 0.42,
  });
}

function addTwoTierBunk(g, x0, z0, floorY, mat, bedColor) {
  // 4 timber corner posts (18 wide x 10 deep x 22 high).
  const x1 = x0 + 18;
  const z1 = z0 + 10;
  for (const px of [x0, x1]) {
    for (const pz of [z0, z1]) {
      g.box(px, floorY + 1, pz, px + 1, floorY + 22, pz + 1, mat.timberDark);
    }
  }
  // Lower bunk platform & rolled bedding.
  g.box(x0, floorY + 5, z0, x1 + 1, floorY + 6, z1 + 1, mat.timber);
  g.box(x0 + 2, floorY + 7, z0 + 1, x1 - 1, floorY + 8, z1, bedColor);
  g.box(x0 + 2, floorY + 9, z0 + 2, x0 + 5, floorY + 10, z1 - 1, mat.linen);
  // Upper bunk platform & folded blanket.
  g.box(x0, floorY + 15, z0, x1 + 1, floorY + 16, z1 + 1, mat.timber);
  g.box(x0 + 2, floorY + 17, z0 + 1, x1 - 1, floorY + 18, z1, bedColor);
  g.box(x0 + 2, floorY + 19, z0 + 2, x0 + 5, floorY + 20, z1 - 1, mat.linen);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(236, 156, 172, VS);

  const mat = {
    rubbleBase: paint('ashlar', 0x575856),
    rubbleCap: paint('ashlar', 0x73726c),
    stoneWall: paint('ashlar', 0x868178),
    stoneDark: paint('ashlar', 0x6e6a62),
    timberBoard: paint('plaster', 0x9c7b56),
    trim: 0xb2a998,
    trimDark: 0x878072,
    timber: 0x614328,
    timberDark: 0x422d1a,
    timberLight: 0x855f3b,
    iron: 0x2f343a,
    brass: 0xc99a3a,
    tarpOlive: 0x566146,
    tarpTan: 0x998762,
    roofShingle: 0x5c3e29,
    roofRidge: 0x3d281a,
    floorWood: 0x6e4f32,
    linen: 0xd6cab3,
    blanketRed: 0x8f3f32,
    blanketBlue: 0x3d5c6e,
    crateWood: 0x805b38,
    lampGlow: shadeColorHex(0xffd26e, 1.0),
  };
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
  const fnMat = new Map([
    [mat.rubbleBase, 'ashlar'],
    [mat.rubbleCap, 'ashlar'],
    [mat.stoneWall, 'ashlar'],
    [mat.stoneDark, 'ashlar'],
    [mat.timberBoard, 'plaster'],
  ]);
  const hexMat = new Map([
    [mat.trim, 'ashlar'],
    [mat.trimDark, 'ashlar'],
    [mat.timber, 'timber'],
    [mat.timberDark, 'timber'],
    [mat.timberLight, 'timber'],
    [mat.iron, 'iron'],
    [mat.brass, 'brass'],
    [mat.tarpOlive, 'fabric'],
    [mat.tarpTan, 'fabric'],
    [mat.roofShingle, 'tile'],
    [mat.roofRidge, 'tile'],
    [mat.floorWood, 'timber'],
    [mat.linen, 'fabric'],
    [mat.blanketRed, 'fabric'],
    [mat.blanketBlue, 'fabric'],
    [mat.crateWood, 'timber'],
    [mat.lampGlow, 'emissive_rune'],
  ]);
  const resolveMat = (col, m) => {
    if (typeof m === 'string' && m.length > 0) return m === 'emissive_lamp' ? 'emissive_rune' : m;
    if (typeof col === 'function' && fnMat.has(col)) return fnMat.get(col);
    if (typeof col === 'number' && hexMat.has(col)) return hexMat.get(col);
    return 'timber';
  };
  const origBox = g.box.bind(g);
  const origSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, m = 1) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, m));
  g.set = (x, y, z, col, m = 1) => origSet(x, y, z, col, resolveMat(col, m));

  const stampFront = wallFrame(g, 'front', PLAN_D);
  const stampRear = wallFrame(g, 'rear', PLAN_C);
  const stampLeft = wallFrame(g, 'left', PLAN_A);
  const stampRight = wallFrame(g, 'right', PLAN_B);

  // =========================================================================
  // 1. MOISTURE-PROOF RUBBLE PLINTH, ELEVATED PORCH PIERS & ENTRY STAIRS (TO gy=0)
  // =========================================================================
  g.box(PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.rubbleBase);
  g.box(PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 6, PLAN_D + 5, mat.rubbleBase);
  g.box(PLAN_A - 4, GRADE - 2, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.rubbleCap);

  // Front elevated 4-bay timber rain porch deck resting on solid stone piers down to gy=0.
  const porchZ1 = PLAN_D + 20;
  g.box(PLAN_A + 2, GRADE - 2, PLAN_D + 1, PLAN_B - 2, GRADE, porchZ1, mat.floorWood);
  g.box(PLAN_A + 1, GRADE - 3, porchZ1 - 1, PLAN_B - 1, GRADE, porchZ1 + 1, mat.timberDark);

  const porchPosts = [PLAN_A + 6, PLAN_A + 46, PLAN_MID - 18, PLAN_MID + 18, PLAN_B - 46, PLAN_B - 6];
  for (const px of porchPosts) {
    g.box(px - 4, 0, PLAN_D + 1, px + 4, GRADE - 2, porchZ1, mat.rubbleBase);
    g.box(px - 5, 0, porchZ1 - 5, px + 5, 6, porchZ1 + 1, mat.rubbleBase);
    g.box(px - 4, GRADE - 3, porchZ1 - 5, px + 4, GRADE - 2, porchZ1 + 1, mat.rubbleCap);
  }
  // Solid timber-and-stone entry steps at central bay grounded to gy=0.
  for (let step = 0; step < 7; step += 1) {
    const sy = Math.max(2, GRADE - step * 2);
    g.box(PLAN_MID - 16, 0, porchZ1 + 1 + step * 2, PLAN_MID + 16, sy, porchZ1 + 2 + step * 2, mat.rubbleBase);
    g.box(PLAN_MID - 16, sy, porchZ1 + 1 + step * 2, PLAN_MID + 16, sy, porchZ1 + 2 + step * 2, mat.timberLight);
  }
  for (const sx of [PLAN_MID - 18, PLAN_MID + 16]) {
    g.box(sx, 0, porchZ1 + 1, sx + 2, GRADE + 4, porchZ1 + 14, mat.rubbleCap);
  }

  // Rear service step landing grounded to gy=0.
  g.box(PLAN_MID - 14, 0, PLAN_C - 12, PLAN_MID + 14, GRADE, PLAN_C - 1, mat.rubbleBase);
  g.box(PLAN_MID - 15, GRADE - 1, PLAN_C - 12, PLAN_MID + 15, GRADE, PLAN_C - 1, mat.rubbleCap);

  // =========================================================================
  // 2. HALF-HEIGHT STONE WINDBREAK WALLS + UPPER TIMBER WALLS & EAVES
  // =========================================================================
  const halfWallY = 44;
  // Lower half thick stone windbreak walls (gy = 15..44).
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_B, halfWallY, PLAN_D, mat.stoneWall);
  // Upper half warm timber-plank & plaster walls (gy = 45..76).
  g.box(PLAN_A, halfWallY + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.timberBoard);
  // Hollow spacious shelter hall interior.
  g.clear(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 2, PLAN_D - 4);
  g.box(PLAN_A + 4, FLOOR_1, PLAN_C + 4, PLAN_B - 4, FLOOR_1, PLAN_D - 4, mat.floorWood);

  // Mid-wall horizontal timber windbreak sill beam & top eaves plate beam.
  for (const by of [halfWallY, PLATE]) {
    g.box(PLAN_A - 2, by - 2, PLAN_C - 2, PLAN_B + 2, by + 1, PLAN_D + 2, mat.timberDark);
    g.clear(PLAN_A + 4, by - 2, PLAN_C + 4, PLAN_B - 4, by + 1, PLAN_D - 4);
  }
  // External timber framing studs & diagonal wind braces on upper half-walls.
  for (let tx = PLAN_A; tx <= PLAN_B; tx += 21) {
    g.box(tx - 1, halfWallY + 1, PLAN_D - 1, tx + 1, PLATE - 2, PLAN_D + 2, mat.timberDark);
    g.box(tx - 1, halfWallY + 1, PLAN_C - 2, tx + 1, PLATE - 2, PLAN_C + 1, mat.timberDark);
  }
  for (let tz = PLAN_C; tz <= PLAN_D; tz += 22) {
    g.box(PLAN_A - 2, halfWallY + 1, tz - 1, PLAN_A + 1, PLATE - 2, tz + 1, mat.timberDark);
    g.box(PLAN_B - 1, halfWallY + 1, tz - 1, PLAN_B + 2, PLATE - 2, tz + 1, mat.timberDark);
  }
  // Projecting roof eave timber corbels around all 4 sides.
  for (let cx = PLAN_A + 6; cx <= PLAN_B - 6; cx += 10) {
    g.box(cx - 1, PLATE - 5, PLAN_D + 1, cx + 1, PLATE - 2, PLAN_D + 4, mat.timberDark);
    g.box(cx - 1, PLATE - 5, PLAN_C - 4, cx + 1, PLATE - 2, PLAN_C - 1, mat.timberDark);
  }
  for (let cz = PLAN_C + 6; cz <= PLAN_D - 6; cz += 10) {
    g.box(PLAN_A - 4, PLATE - 5, cz - 1, PLAN_A - 1, PLATE - 2, cz + 1, mat.timberDark);
    g.box(PLAN_B + 1, PLATE - 5, cz - 1, PLAN_B + 4, PLATE - 2, cz + 1, mat.timberDark);
  }

  // =========================================================================
  // 3. GRADUATED TIMBER-AND-STONE STEPPED-PIER BUTTRESSES (SOLID TO gy=0)
  // =========================================================================
  for (const bx of [PLAN_A + 10, PLAN_A + 48, PLAN_MID - 24, PLAN_MID + 24, PLAN_B - 48, PLAN_B - 10]) {
    steppedPier(stampRear, { center: bx, base: 0, spring: halfWallY, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRear, { center: bx, base: halfWallY + 1, spring: PLATE - 3, half: 3, stone: mat.timber, trim: mat.timberDark });
  }
  for (const bz of [PLAN_C + 10, 80, PLAN_D - 10]) {
    steppedPier(stampLeft, { center: bz, base: 0, spring: halfWallY, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampLeft, { center: bz, base: halfWallY + 1, spring: PLATE - 3, half: 3, stone: mat.timber, trim: mat.timberDark });
  }
  for (const bz of [PLAN_C + 10, PLAN_D - 10]) {
    steppedPier(stampRight, { center: bz, base: 0, spring: halfWallY, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRight, { center: bz, base: halfWallY + 1, spring: PLATE - 3, half: 3, stone: mat.timber, trim: mat.timberDark });
  }

  // =========================================================================
  // 4. FRONT 4-BAY TIMBER RAIN PORCH, REGISTRATION COUNTER & WARM LANTERNS
  // =========================================================================
  // Wide front shelter entry archway.
  g.clear(PLAN_MID - 12, FLOOR_1 + 1, PLAN_D - 5, PLAN_MID + 12, FLOOR_1 + 26, PLAN_D + 5);
  archRing(stampFront, {
    center: PLAN_MID,
    spring: FLOOR_1 + 24,
    radius: 12,
    thickness: 3,
    depth: 5,
    stone: mat.timberDark,
    joint: mat.timber,
    key: mat.trim,
  });
  for (let dx = -11; dx <= 11; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 121 - dx * dx)));
    g.clear(PLAN_MID + dx, FLOOR_1 + 24, PLAN_D - 4, PLAN_MID + dx, FLOOR_1 + 24 + dyMax, PLAN_D + 2);
  }

  // Front porch timber columns, diagonal knee braces, railing & sloped oiled-tarp/shingle canopy.
  for (const px of porchPosts) {
    g.box(px - 2, GRADE + 1, porchZ1 - 4, px + 2, GRADE + 6, porchZ1, mat.rubbleCap);
    g.box(px - 1, GRADE + 6, porchZ1 - 3, px + 1, 56, porchZ1 - 1, mat.timberDark);
    g.box(px - 1, 54, PLAN_D + 1, px + 1, 57, porchZ1, mat.timber);
    // Diagonal knee braces along Z and X.
    for (let s = 0; s < 8; s += 1) {
      g.box(px - 1, 46 + s, porchZ1 - 3 - s, px + 1, 47 + s, porchZ1 - 2 - s, mat.timberLight);
    }
    if (px < PLAN_B - 10) {
      for (let s = 0; s < 6; s += 1) {
        g.box(px + 1 + s, 48 + s, porchZ1 - 3, px + 2 + s, 49 + s, porchZ1 - 1, mat.timberLight);
      }
    }
    if (px > PLAN_A + 10) {
      for (let s = 0; s < 6; s += 1) {
        g.box(px - 2 - s, 48 + s, porchZ1 - 3, px - 1 - s, 49 + s, porchZ1 - 1, mat.timberLight);
      }
    }
  }
  g.box(PLAN_A + 4, 54, porchZ1 - 3, PLAN_B - 4, 57, porchZ1, mat.timberDark);

  // Sloped waterproof oiled-tarp & wood-shingle front porch roof.
  for (let dz = 1; dz <= 21; dz += 1) {
    const ry = 67 - Math.floor(dz * 0.48);
    const patchMat = (dz % 5 === 0) ? mat.tarpTan : mat.tarpOlive;
    g.box(PLAN_A + 2, ry, PLAN_D + dz, PLAN_B - 2, ry + 1, PLAN_D + dz, patchMat);
  }
  // Porch timber balustrades flanking central entry.
  for (const [rx0, rx1] of [[PLAN_A + 8, PLAN_MID - 18], [PLAN_MID + 18, PLAN_B - 8]]) {
    g.box(rx0, GRADE + 1, porchZ1 - 2, rx1, GRADE + 2, porchZ1 - 1, mat.timberDark);
    g.box(rx0, GRADE + 11, porchZ1 - 2, rx1, GRADE + 12, porchZ1 - 1, mat.timberLight);
    for (let bx = rx0 + 4; bx <= rx1 - 4; bx += 6) {
      g.box(bx, GRADE + 2, porchZ1 - 2, bx + 1, GRADE + 11, porchZ1 - 1, mat.timber);
    }
  }

  // Relief Registration Timber Counter (救济登记木柜台) under front-left porch bay.
  g.box(PLAN_A + 14, FLOOR_1 + 1, PLAN_D + 5, PLAN_A + 40, FLOOR_1 + 13, PLAN_D + 11, mat.timber);
  g.box(PLAN_A + 13, FLOOR_1 + 13, PLAN_D + 4, PLAN_A + 41, FLOOR_1 + 14, PLAN_D + 12, mat.timberLight);
  g.box(PLAN_A + 18, FLOOR_1 + 15, PLAN_D + 6, PLAN_A + 26, FLOOR_1 + 16, PLAN_D + 10, mat.linen);

  // Warm hanging shelter lanterns (`emissive_lamp`) across the front 4 porch bays & rear entry.
  for (const lx of [PLAN_A + 26, PLAN_A + 66, PLAN_MID, PLAN_B - 66, PLAN_B - 26]) {
    addShelterLantern(g, lx, 48, porchZ1 - 2, mat);
  }

  // Rear service doorway.
  g.clear(PLAN_MID - 9, FLOOR_1 + 1, PLAN_C - 4, PLAN_MID + 9, FLOOR_1 + 24, PLAN_C + 4);
  g.box(PLAN_MID - 10, FLOOR_1 + 24, PLAN_C - 2, PLAN_MID + 10, FLOOR_1 + 27, PLAN_C + 2, mat.timberDark);
  addShelterLantern(g, PLAN_MID - 13, FLOOR_1 + 22, PLAN_C - 3, mat);
  addShelterLantern(g, PLAN_MID + 13, FLOOR_1 + 22, PLAN_C - 3, mat);

  // =========================================================================
  // 5. RIGHT-FLANK HEATING STOVE HOLLOW CHIMNEY (STRICTLY NO STATIC FIRE/SMOKE)
  // =========================================================================
  const chimZ0 = 72;
  const chimZ1 = 88;
  g.box(PLAN_B - 6, 0, chimZ0, PLAN_B + 5, 124, chimZ1, mat.stoneDark);
  g.box(PLAN_B + 5, 0, chimZ0 + 1, PLAN_B + 8, 44, chimZ1 - 1, mat.rubbleBase);
  g.box(PLAN_B + 5, 44, chimZ0 + 1, PLAN_B + 8, 46, chimZ1 - 1, mat.trim);
  g.box(PLAN_B - 7, 120, chimZ0 - 1, PLAN_B + 6, 124, chimZ1 + 1, mat.trim);
  // Completely open hollow vertical flue & clean empty stove hearth firebox (zero fire/smoke).
  g.clear(PLAN_B - 3, FLOOR_1 + 12, chimZ0 + 4, PLAN_B + 1, 127, chimZ1 - 4);
  g.clear(PLAN_B - 7, FLOOR_1 + 1, chimZ0 + 3, PLAN_B - 1, FLOOR_1 + 14, chimZ1 - 3);
  g.box(PLAN_B - 7, FLOOR_1 + 15, chimZ0 + 1, PLAN_B - 5, FLOOR_1 + 18, chimZ1 - 1, mat.trim);
  for (const px of [PLAN_B - 4, PLAN_B + 2]) {
    for (const pz of [chimZ0 + 3, chimZ1 - 3]) {
      g.box(px, 125, pz, px, 128, pz, mat.iron);
    }
  }
  g.box(PLAN_B - 5, 128, chimZ0 + 2, PLAN_B + 3, 129, chimZ1 - 2, mat.iron);

  // =========================================================================
  // 6. WALKABLE INTERIOR: OPEN CENTRAL AISLE, BUNK BEDS, CHESTS & REGISTRATION TABLE
  // =========================================================================
  // Heavy timber roof-truss tie beams & interior aisle columns.
  for (const px of [PLAN_A + 34, PLAN_A + 68, PLAN_B - 68, PLAN_B - 34]) {
    g.box(px - 2, FLOOR_1 + 1, 64, px + 2, PLATE - 2, 68, mat.timberDark);
    g.box(px - 2, FLOOR_1 + 1, 92, px + 2, PLATE - 2, 96, mat.timberDark);
    g.box(px - 1, PLATE - 5, PLAN_C + 4, px + 1, PLATE - 2, PLAN_D - 4, mat.timber);
  }

  // Two-tier timber bunk beds along north & south bays (leaving central aisle z=68..92 & entry x=102..130 completely clear!).
  addTwoTierBunk(g, PLAN_A + 10, PLAN_C + 8, FLOOR_1, mat, mat.blanketRed);
  addTwoTierBunk(g, PLAN_A + 40, PLAN_C + 8, FLOOR_1, mat, mat.blanketBlue);
  addTwoTierBunk(g, PLAN_B - 60, PLAN_C + 8, FLOOR_1, mat, mat.blanketRed);
  addTwoTierBunk(g, PLAN_B - 30, PLAN_C + 8, FLOOR_1, mat, mat.blanketBlue);

  addTwoTierBunk(g, PLAN_A + 10, PLAN_D - 22, FLOOR_1, mat, mat.blanketBlue);
  addTwoTierBunk(g, PLAN_A + 40, PLAN_D - 22, FLOOR_1, mat, mat.blanketRed);
  addTwoTierBunk(g, PLAN_B - 60, PLAN_D - 22, FLOOR_1, mat, mat.blanketBlue);
  addTwoTierBunk(g, PLAN_B - 30, PLAN_D - 22, FLOOR_1, mat, mat.blanketRed);

  // Bedding/luggage storage chests beside bunk rows.
  for (const [cx, cz] of [
    [PLAN_A + 30, PLAN_C + 10],
    [PLAN_B - 38, PLAN_C + 10],
    [PLAN_A + 30, PLAN_D - 18],
    [PLAN_B - 38, PLAN_D - 18],
  ]) {
    g.box(cx, FLOOR_1 + 1, cz, cx + 8, FLOOR_1 + 7, cz + 7, mat.crateWood);
    g.box(cx, FLOOR_1 + 3, cz, cx + 8, FLOOR_1 + 4, cz + 7, mat.iron);
  }

  // Interior registration & meal-ration long table in west-central bay.
  g.box(PLAN_A + 12, FLOOR_1 + 1, 74, PLAN_A + 52, FLOOR_1 + 10, 86, mat.timberDark);
  g.clear(PLAN_A + 15, FLOOR_1 + 1, 75, PLAN_A + 49, FLOOR_1 + 8, 85);
  g.box(PLAN_A + 11, FLOOR_1 + 10, 73, PLAN_A + 53, FLOOR_1 + 11, 87, mat.timberLight);

  // =========================================================================
  // 7. DUAL-SLOPE WATERPROOF OILED-TARP & WOOD-SHINGLE ROOF
  // =========================================================================
  lockRoof(g, {
    x0: PLAN_A,
    x1: PLAN_B,
    z0: PLAN_C,
    z1: PLAN_D,
    plate: PLATE,
    rise: 34,
    hip: true,
    kick: 0,
    sag: 0,
    cover: (x, y, z) => (((Math.floor(x / 18) + Math.floor(z / 18)) & 1) === 0 ? mat.roofShingle : mat.tarpOlive),
    wall: mat.timberBoard,
    over: 5,
  });
  // Re-assert right-flank chimney & clean open flue through roof slope.
  g.box(PLAN_B - 6, PLATE, chimZ0, PLAN_B + 5, 124, chimZ1, mat.stoneDark);
  g.box(PLAN_B - 7, 120, chimZ0 - 1, PLAN_B + 6, 124, chimZ1 + 1, mat.trim);
  g.clear(PLAN_B - 3, FLOOR_1 + 12, chimZ0 + 4, PLAN_B + 1, 127, chimZ1 - 4);
  // Seated hip-roof ridge cap following exact lockRoof(hip: true) slope profile (zero floating rod).
  const hipHalfX = (PLAN_B - PLAN_A) * 0.5;
  for (let rx = PLAN_A + 16; rx <= PLAN_B - 16; rx += 1) {
    const u = Math.abs(rx - PLAN_MID) / hipHalfX;
    const ridgeY = PLATE + 2 + Math.round(34 * Math.max(0, 1 - u));
    g.box(rx, ridgeY, 79, rx, ridgeY + 2, 81, mat.roofRidge);
  }
  g.box(PLAN_MID - 4, PLATE + 35, 78, PLAN_MID + 4, PLATE + 38, 82, mat.roofRidge);

  // =========================================================================
  // 8. COMPUTE OCCUPIED CENTER & CARVE 20 TRUE GLASS WINDOWS + 12 WINDBREAK CLOTHS/BANNERS
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    (gy - GRADE) * VS,
    (gz - occ.cz) * VS,
  ];

  const glassPanes = [];
  const clothParts = [];

  // Front glazed windbreak windows (4 panes).
  for (const wx of [PLAN_A + 26, PLAN_A + 66, PLAN_B - 66, PLAN_B - 26]) {
    carveShelterWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 32, 7, 18, mat, glassPanes, local);
  }

  // Rear glazed windbreak windows (6 panes).
  for (const wx of [PLAN_A + 28, PLAN_A + 68, PLAN_B - 68, PLAN_B - 28]) {
    carveShelterWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 32, 7, 18, mat, glassPanes, local);
  }
  for (const wx of [PLAN_A + 28, PLAN_B - 28]) {
    carveShelterWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 10, 6, 16, mat, glassPanes, local);
  }

  // Left flank glazed windbreak windows (4 panes).
  for (const wz of [PLAN_C + 24, PLAN_D - 24]) {
    carveShelterWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 10, 6, 16, mat, glassPanes, local);
    carveShelterWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 32, 7, 18, mat, glassPanes, local);
  }

  // Right flank glazed windbreak windows flanking the stove chimney (2 panes).
  for (const wz of [PLAN_C + 22, PLAN_D - 22]) {
    carveShelterWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 32, 6, 18, mat, glassPanes, local);
  }

  // 4 Pitched Roof Skylight Dormers (2 front + 2 rear -> total 20 glassPanes >= 16).
  addShelterDormer(g, PLAN_A + 44, PLAN_D - 8, PLATE + 6, 1, mat, glassPanes, local);
  addShelterDormer(g, PLAN_B - 44, PLAN_D - 8, PLATE + 6, 1, mat, glassPanes, local);
  addShelterDormer(g, PLAN_A + 44, PLAN_C + 8, PLATE + 6, -1, mat, glassPanes, local);
  addShelterDormer(g, PLAN_B - 44, PLAN_C + 8, PLATE + 6, -1, mat, glassPanes, local);

  // 12 Multi-Colored Windbreak Canvas Drapes & Relief Emblem Banners (`clothParts >= 10`).
  // 6 Front porch windbreak curtains & relief flags.
  for (const [bx, tint, w, h] of [
    [PLAN_A + 16, 0x9c8863, 1.05, 1.85],
    [PLAN_A + 36, 0x4b6952, 1.05, 1.85],
    [PLAN_MID - 24, 0x9e3424, 0.72, 1.95],
    [PLAN_MID + 24, 0x9e3424, 0.72, 1.95],
    [PLAN_B - 36, 0x3b5c6e, 1.05, 1.85],
    [PLAN_B - 16, 0x9c8863, 1.05, 1.85],
  ]) {
    clothParts.push({
      position: local(bx, 50, porchZ1 + 1),
      size: [w, h],
      tint,
      pin: 'top',
      amplitude: 0.08,
    });
  }
  // 4 Rear windbreak tarps & relief banners.
  for (const [bx, tint] of [
    [PLAN_A + 28, 0x9c8863],
    [PLAN_MID - 22, 0xc9962c],
    [PLAN_MID + 22, 0xc9962c],
    [PLAN_B - 28, 0x4b6952],
  ]) {
    clothParts.push({
      position: local(bx, 62, PLAN_C - 4),
      size: [0.85, 1.75],
      tint,
      rotationY: Math.PI,
      pin: 'top',
      amplitude: 0.07,
    });
  }
  // 2 Side relief banners on left and right gable eaves.
  clothParts.push({
    position: local(PLAN_A - 4, 62, 80),
    size: [0.8, 1.85],
    tint: 0x9e3424,
    rotationY: -Math.PI * 0.5,
    pin: 'top',
    amplitude: 0.07,
  });
  clothParts.push({
    position: local(PLAN_B + 4, 62, PLAN_D - 22),
    size: [0.8, 1.85],
    tint: 0x3b5c6e,
    rotationY: Math.PI * 0.5,
    pin: 'top',
    amplitude: 0.07,
  });

  // =========================================================================
  // 9. FINALIZE V3 MASTERCRAFT HANDLE WITH GRADE SHIFT & METADATA
  // =========================================================================
  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: GRADE * VS,
    minY: -(GRADE * VS),
    slopeSkirt: true,
    solidFootings: true,
    porchPierFootings: true,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.9688},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.0688},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.9688},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.0294,"y":0.9,"z":0.1937},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0294,"y":0.9,"z":-0.5063},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0294,"y":0.9,"z":0.1937},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2009,"y":0,"z":-0.0594},"yaw":3.1416},"contactLocal":{"position":{"x":1.2009,"y":0,"z":-0.7594},"yaw":3.1416},"exitLocal":{"position":{"x":1.2009,"y":0,"z":-0.0594},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.0688]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.0294,0.9,-0.5063]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2009,0,-0.7594],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.2376,8.925,9.2376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.434,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.0862,"z":0,"hx":2.2601,"hz":3.2063,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.3001,"z":0,"hx":2.0462,"hz":3.2063,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.9561,0,0],[1.277,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.0862,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.3001,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.434,"z":0,"hx":1.9124,"hz":3.2063,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.9524,"z":0,"hx":2.3939,"hz":3.2063,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.4778,0,0],[0.7555,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.434,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.9524,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
