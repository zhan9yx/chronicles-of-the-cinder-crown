import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_fpt_expedition_supply_vault';

const VS = 1 / 16; // 0.0625m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const FLOOR_2 = 66; // +3.25m
const PLATE = 116; // +6.375m

const PLAN_A = 36;
const PLAN_B = 180;
const PLAN_C = 34;
const PLAN_D = 138;
const PLAN_MID = 108;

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
    heightMeters: 36 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'expedition_issue_ration_hall',
      name: '一层远征装备领用与干粮储备大厅',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR_2 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'chart_drafting_rope_loft',
      name: '二层航海图测绘与深井绳索器械阁',
      story: 2,
      floorY: (FLOOR_2 - FLOOR_1) * VS,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'expedition_supply_vault',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: 0,
  groundOffsetY: 0,
  dryShell: true,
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

function addLanternBracket(g, x, y, z, outAxis, outSign, mat) {
  if (outAxis === 'z') {
    g.box(x - 1, y - 2, z, x + 1, y + 4, z + outSign, mat.iron);
    g.box(x - 1, y + 2, z + outSign, x + 1, y + 3, z + outSign * 4, mat.iron);
    g.box(x - 2, y - 3, z + outSign * 3, x + 2, y + 2, z + outSign * 5, mat.iron);
    g.box(x - 1, y - 2, z + outSign * 3, x + 1, y + 1, z + outSign * 5, mat.lamp, 'emissive_lamp');
    g.box(x - 2, y + 2, z + outSign * 2, x + 2, y + 3, z + outSign * 6, mat.brass);
  } else {
    g.box(x, y - 2, z - 1, x + outSign, y + 4, z + 1, mat.iron);
    g.box(x + outSign, y + 2, z - 1, x + outSign * 4, y + 3, z + 1, mat.iron);
    g.box(x + outSign * 3, y - 3, z - 2, x + outSign * 5, y + 2, z + 2, mat.iron);
    g.box(x + outSign * 3, y - 2, z - 1, x + outSign * 5, y + 1, z + 1, mat.lamp, 'emissive_lamp');
    g.box(x + outSign * 2, y + 2, z - 2, x + outSign * 6, y + 3, z + 2, mat.brass);
  }
}

function carveVaultGratedWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassPanes, local) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const zMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clearBox(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    g.box(centerAlong - halfW - 2, y0 - 2, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.trim);
    g.box(centerAlong - halfW - 1, y0 - 4, wallCoord, centerAlong - halfW + 1, y0 - 2, wallCoord + out * 2, mat.trimDark);
    g.box(centerAlong + halfW - 1, y0 - 4, wallCoord, centerAlong + halfW + 1, y0 - 2, wallCoord + out * 2, mat.trimDark);

    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.trim);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.trim);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 3, wallCoord + out * 3, mat.trimDark);
    g.box(centerAlong - 2, y1 + 1, wallCoord, centerAlong + 2, y1 + 4, wallCoord + out * 3, mat.trim);

    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.iron);
    g.box(centerAlong - Math.floor(halfW * 0.5), y0 + 1, barZ, centerAlong - Math.floor(halfW * 0.5), y1 - 1, barZ, mat.iron);
    g.box(centerAlong + Math.floor(halfW * 0.5), y0 + 1, barZ, centerAlong + Math.floor(halfW * 0.5), y1 - 1, barZ, mat.iron);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.5), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.5), barZ, mat.iron);

    const gz = wallCoord - out * 2;
    glassPanes.push({
      position: local(centerAlong + 0.5, y0 + height * 0.5, gz + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'front' ? 0 : Math.PI,
      tint: 0x9ec0cc,
      opacity: 0.42,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const xMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clearBox(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 2, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.trim);
    g.box(wallCoord, y0 - 4, centerAlong - halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong - halfW + 1, mat.trimDark);
    g.box(wallCoord, y0 - 4, centerAlong + halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong + halfW + 1, mat.trimDark);

    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.trim);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.trim);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 3, y1 + 3, centerAlong + halfW + 2, mat.trimDark);
    g.box(wallCoord, y1 + 1, centerAlong - 2, wallCoord + out * 3, y1 + 4, centerAlong + 2, mat.trim);

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.iron);
    g.box(barX, y0 + 1, centerAlong - Math.floor(halfW * 0.5), barX, y1 - 1, centerAlong - Math.floor(halfW * 0.5), mat.iron);
    g.box(barX, y0 + 1, centerAlong + Math.floor(halfW * 0.5), barX, y1 - 1, centerAlong + Math.floor(halfW * 0.5), mat.iron);
    g.box(barX, y0 + Math.floor(height * 0.5), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.5), centerAlong + halfW - 1, mat.iron);

    const gx = wallCoord - out * 2;
    glassPanes.push({
      position: local(gx + 0.5, y0 + height * 0.5, centerAlong + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5,
      tint: 0x9ec0cc,
      opacity: 0.42,
    });
  }
}

function addRoofDormer(g, cx, zFace, baseY, outSign, mat, glassPanes, local) {
  const halfW = 7;
  const h = 15;
  const depth = 12;
  const zBack = zFace - outSign * depth;
  const z0 = Math.min(zFace, zBack);
  const z1 = Math.max(zFace, zBack);

  g.box(cx - halfW, baseY, z0, cx + halfW, baseY + h, z1, mat.timber);
  g.clearBox(cx - halfW + 2, baseY + 2, z0 + 1, cx + halfW - 2, baseY + h - 2, z1 - 1);
  g.clearBox(cx - halfW + 2, baseY + 2, zFace - outSign * 2, cx + halfW - 2, baseY + h - 2, zFace + outSign);

  g.box(cx - halfW - 1, baseY, zFace, cx + halfW + 1, baseY + 1, zFace + outSign * 2, mat.trim);
  g.box(cx, baseY + 2, zFace, cx, baseY + h - 2, zFace, mat.timberDark);
  for (let step = 0; step <= halfW + 2; step += 1) {
    const ry = baseY + h + step;
    const span = halfW + 2 - step;
    g.box(cx - span, ry, z0 - 1, cx + span, ry, z1 + 1, mat.roofSlate);
    g.box(cx - span, ry, zFace + outSign, cx + span, ry, zFace + outSign * 2, mat.timberDark);
  }

  glassPanes.push({
    position: local(cx + 0.5, baseY + h * 0.5, zFace - outSign + 0.5),
    size: [(halfW * 2 - 4) * VS, (h - 4) * VS],
    rotationY: outSign > 0 ? 0 : Math.PI,
    tint: 0x9ec0cc,
    opacity: 0.42,
  });
}

function addDownspout(g, x, z, y0, y1, outAxis, outSign, mat) {
  if (outAxis === 'z') {
    const pz = z + outSign * 2;
    g.box(x - 1, y0, pz, x, y1, pz + outSign, mat.copper);
    g.box(x - 2, y1 - 2, z + outSign, x + 1, y1 + 1, pz + outSign * 2, mat.copper);
    for (let by = y0 + 12; by < y1 - 6; by += 20) {
      g.box(x - 2, by, z + outSign, x + 1, by + 1, pz + outSign, mat.iron);
    }
    g.box(x - 1, y0, pz, x, y0 + 3, pz + outSign * 3, mat.copper);
  } else {
    const px = x + outSign * 2;
    g.box(px, y0, z - 1, px + outSign, y1, z, mat.copper);
    g.box(x + outSign, y1 - 2, z - 2, px + outSign * 2, y1 + 1, z + 1, mat.copper);
    for (let by = y0 + 12; by < y1 - 6; by += 20) {
      g.box(x + outSign, by, z - 2, px + outSign, by + 1, z + 1, mat.iron);
    }
    g.box(px, y0, z - 1, px + outSign * 3, y0 + 3, z, mat.copper);
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(216, 190, 180, VS);

  const mat = {
    plinth: paint('ashlar', 0x4f5459),
    plinthCap: paint('ashlar', 0x676b70),
    stone: paint('ashlar', 0x999081),
    stoneDark: paint('ashlar', 0x7e7669),
    trim: 0xb7ad9a,
    trimDark: 0x8f8675,
    timber: 0x5c4028,
    timberDark: 0x422d1b,
    timberLight: 0x765436,
    iron: 0x2f343a,
    copper: 0x4a6b68,
    brass: 0xc99a3a,
    rope: 0xb3915a,
    roofSlate: 0x354f58,
    roofRidge: 0x263b42,
    floorStone: 0x78736a,
    floorWood: 0x6c4c30,
    crateWood: 0x85603c,
    barrelWood: 0x634125,
    chartParchment: 0xd9c8a3,
    lamp: shadeColorHex(0xffc966, 1.0),
  };

  const stampFront = wallFrame(g, 'front', PLAN_D);
  const stampRear = wallFrame(g, 'rear', PLAN_C);
  const stampLeft = wallFrame(g, 'left', PLAN_A);
  const stampRight = wallFrame(g, 'right', PLAN_B);

  // =========================================================================
  // 1. HEAVY CUT-STONE FOUNDATION PLINTH & LOADING RAMPS (100% SOLID TO gy=0)
  // =========================================================================
  g.box(PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.plinth);
  g.box(PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 6, PLAN_D + 5, mat.plinth);
  g.box(PLAN_A - 4, GRADE - 2, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.plinthCap);

  // Front loading platform & gentle sloped ramp grounded to gy=0.
  g.box(PLAN_MID - 24, 0, PLAN_D + 1, PLAN_MID + 24, GRADE, PLAN_D + 12, mat.plinth);
  g.box(PLAN_MID - 25, GRADE - 1, PLAN_D + 1, PLAN_MID + 25, GRADE, PLAN_D + 12, mat.trimDark);
  for (let step = 0; step < 12; step += 1) {
    const h = Math.max(2, GRADE - step);
    g.box(PLAN_MID - 20, 0, PLAN_D + 13 + step, PLAN_MID + 20, h, PLAN_D + 13 + step, mat.plinth);
    g.box(PLAN_MID - 20, h, PLAN_D + 13 + step, PLAN_MID + 20, h, PLAN_D + 13 + step, mat.plinthCap);
  }
  for (const sx of [PLAN_MID - 23, PLAN_MID + 21]) {
    g.box(sx, 0, PLAN_D + 12, sx + 2, GRADE + 4, PLAN_D + 24, mat.plinthCap);
    g.box(sx, GRADE + 5, PLAN_D + 21, sx + 2, GRADE + 10, PLAN_D + 23, mat.timberDark);
    g.box(sx, GRADE + 9, PLAN_D + 21, sx + 2, GRADE + 10, PLAN_D + 23, mat.iron);
  }

  // Rear wagon-loading stone dock apron grounded to gy=0.
  g.box(PLAN_MID - 22, 0, PLAN_C - 16, PLAN_MID + 22, GRADE, PLAN_C - 1, mat.plinth);
  g.box(PLAN_MID - 23, GRADE - 1, PLAN_C - 16, PLAN_MID + 23, GRADE, PLAN_C - 1, mat.trimDark);
  for (const sx of [PLAN_MID - 21, PLAN_MID + 19]) {
    g.box(sx, 0, PLAN_C - 17, sx + 2, GRADE + 6, PLAN_C - 14, mat.plinthCap);
  }

  // =========================================================================
  // 2. MAIN 2-STORY MASONRY SHELL, FLOOR SLABS & QUOINS
  // =========================================================================
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.stone);
  g.clearBox(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_2 - 3, PLAN_D - 4);
  g.clearBox(PLAN_A + 4, FLOOR_2 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 2, PLAN_D - 4);

  g.box(PLAN_A + 4, FLOOR_1, PLAN_C + 4, PLAN_B - 4, FLOOR_1, PLAN_D - 4, mat.floorStone);
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood);
  for (let bx = PLAN_A + 12; bx <= PLAN_B - 12; bx += 16) {
    g.box(bx - 1, FLOOR_2 - 4, PLAN_C + 4, bx + 1, FLOOR_2 - 3, PLAN_D - 4, mat.timberDark);
    g.box(bx - 1, PLATE - 3, PLAN_C + 4, bx + 1, PLATE - 1, PLAN_D - 4, mat.timberDark);
  }

  // Rusticated base dado band (gy = 15..26).
  g.box(PLAN_A - 1, GRADE + 1, PLAN_C - 1, PLAN_B + 1, GRADE + 12, PLAN_D + 1, mat.stoneDark);
  g.clearBox(PLAN_A + 4, GRADE + 1, PLAN_C + 4, PLAN_B - 4, GRADE + 12, PLAN_D - 4);
  g.box(PLAN_A - 2, GRADE + 12, PLAN_C - 2, PLAN_B + 2, GRADE + 14, PLAN_D + 2, mat.trim);
  g.clearBox(PLAN_A + 4, GRADE + 12, PLAN_C + 4, PLAN_B - 4, GRADE + 14, PLAN_D - 4);

  // Corner quoins framing all 4 corners.
  for (const cx of [PLAN_A, PLAN_B]) {
    for (const cz of [PLAN_C, PLAN_D]) {
      const sx = cx === PLAN_A ? -1 : 1;
      const sz = cz === PLAN_C ? -1 : 1;
      for (let qy = GRADE + 15; qy < PLATE - 4; qy += 8) {
        const longX = ((qy - GRADE) % 16) < 8;
        const dx = longX ? 6 : 4;
        const dz = longX ? 4 : 6;
        g.box(
          Math.min(cx + sx * 2, cx - sx * dx),
          qy,
          Math.min(cz + sz * 2, cz - sz * dz),
          Math.max(cx + sx * 2, cx - sx * dx),
          qy + 5,
          Math.max(cz + sz * 2, cz - sz * dz),
          mat.trim,
        );
      }
    }
  }

  // Timber-corbelled 2F belt course around all 4 facades.
  g.box(PLAN_A - 2, FLOOR_2 - 2, PLAN_C - 2, PLAN_B + 2, FLOOR_2 + 1, PLAN_D + 2, mat.timberDark);
  g.box(PLAN_A - 3, FLOOR_2 + 1, PLAN_C - 3, PLAN_B + 3, FLOOR_2 + 2, PLAN_D + 3, mat.trim);
  g.clearBox(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2 + 2, PLAN_D - 4);
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood);

  // Projecting timber joist corbels under belt course & eaves cornice.
  for (let jx = PLAN_A + 8; jx <= PLAN_B - 8; jx += 10) {
    g.box(jx - 1, FLOOR_2 - 5, PLAN_D + 1, jx + 1, FLOOR_2 - 2, PLAN_D + 4, mat.timber);
    g.box(jx - 1, FLOOR_2 - 5, PLAN_C - 4, jx + 1, FLOOR_2 - 2, PLAN_C - 1, mat.timber);
    g.box(jx - 1, PLATE - 5, PLAN_D + 1, jx + 1, PLATE - 1, PLAN_D + 5, mat.timberDark);
    g.box(jx - 1, PLATE - 5, PLAN_C - 5, jx + 1, PLATE - 1, PLAN_C - 1, mat.timberDark);
  }
  for (let jz = PLAN_C + 8; jz <= PLAN_D - 8; jz += 10) {
    g.box(PLAN_A - 4, FLOOR_2 - 5, jz - 1, PLAN_A - 1, FLOOR_2 - 2, jz + 1, mat.timber);
    g.box(PLAN_B + 1, FLOOR_2 - 5, jz - 1, PLAN_B + 4, FLOOR_2 - 2, jz + 1, mat.timber);
    g.box(PLAN_A - 5, PLATE - 5, jz - 1, PLAN_A - 1, PLATE - 1, jz + 1, mat.timberDark);
    g.box(PLAN_B + 1, PLATE - 5, jz - 1, PLAN_B + 5, PLATE - 1, jz + 1, mat.timberDark);
  }

  g.box(PLAN_A - 3, PLATE - 2, PLAN_C - 3, PLAN_B + 3, PLATE, PLAN_D + 3, mat.trimDark);
  g.clearBox(PLAN_A + 4, PLATE - 2, PLAN_C + 4, PLAN_B - 4, PLATE, PLAN_D - 4);

  // =========================================================================
  // 3. STEPPED MOISTURE-PROOF BUTTRESSES (100% SOLID TO gy=0)
  // =========================================================================
  // Rear graduated steppedPier buttresses (2-tier stacked from gy=0).
  for (const bx of [PLAN_A + 10, PLAN_A + 44, PLAN_B - 44, PLAN_B - 10]) {
    steppedPier(stampRear, {
      center: bx,
      base: 0,
      spring: FLOOR_2 - 2,
      half: 4,
      stone: mat.stoneDark,
      trim: mat.trim,
    });
    steppedPier(stampRear, {
      center: bx,
      base: FLOOR_2 + 1,
      spring: PLATE - 3,
      half: 3,
      stone: mat.stoneDark,
      trim: mat.trim,
    });
  }

  // Left & right moisture-proof stepped buttresses grounded to gy=0.
  for (const bz of [PLAN_C + 10, PLAN_C + 36, PLAN_D - 36, PLAN_D - 10]) {
    steppedPier(stampLeft, {
      center: bz,
      base: 0,
      spring: FLOOR_2 - 2,
      half: 4,
      stone: mat.stoneDark,
      trim: mat.trim,
    });
    steppedPier(stampLeft, {
      center: bz,
      base: FLOOR_2 + 1,
      spring: PLATE - 3,
      half: 3,
      stone: mat.stoneDark,
      trim: mat.trim,
    });
  }
  for (const bz of [PLAN_C + 10, PLAN_C + 34, PLAN_D - 34, PLAN_D - 10]) {
    steppedPier(stampRight, {
      center: bz,
      base: 0,
      spring: FLOOR_2 - 2,
      half: 4,
      stone: mat.stoneDark,
      trim: mat.trim,
    });
    steppedPier(stampRight, {
      center: bz,
      base: FLOOR_2 + 1,
      spring: PLATE - 3,
      half: 3,
      stone: mat.stoneDark,
      trim: mat.trim,
    });
  }

  // Front framing piers flanking the main gate & canopy bays.
  for (const bx of [PLAN_A + 12, PLAN_MID - 24, PLAN_MID + 24, PLAN_B - 12]) {
    steppedPier(stampFront, {
      center: bx,
      base: 0,
      spring: FLOOR_2 - 2,
      half: 4,
      stone: mat.stoneDark,
      trim: mat.trim,
    });
    steppedPier(stampFront, {
      center: bx,
      base: FLOOR_2 + 1,
      spring: PLATE - 3,
      half: 3,
      stone: mat.stoneDark,
      trim: mat.trim,
    });
  }

  // =========================================================================
  // 4. FRONT IRON-STRAPPED ARCHED MAIN GATE, CANTILEVERED CANOPY & COMPASS PEDIMENT
  // =========================================================================
  g.clearBox(PLAN_MID - 12, FLOOR_1 + 1, PLAN_D - 5, PLAN_MID + 12, FLOOR_1 + 28, PLAN_D + 5);
  archRing(stampFront, {
    center: PLAN_MID,
    spring: FLOOR_1 + 26,
    radius: 13,
    thickness: 4,
    depth: 5,
    stone: mat.trim,
    joint: mat.trimDark,
    key: mat.brass,
  });
  for (let dx = -12; dx <= 12; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 144 - dx * dx)));
    g.clearBox(PLAN_MID + dx, FLOOR_1 + 26, PLAN_D - 4, PLAN_MID + dx, FLOOR_1 + 26 + dyMax, PLAN_D + 2);
  }
  // Iron-strapped oak gate leaves in doorway reveal.
  g.box(PLAN_MID - 12, FLOOR_1 + 1, PLAN_D - 6, PLAN_MID - 10, FLOOR_1 + 26, PLAN_D - 1, mat.timberDark);
  g.box(PLAN_MID + 10, FLOOR_1 + 1, PLAN_D - 6, PLAN_MID + 12, FLOOR_1 + 26, PLAN_D - 1, mat.timberDark);
  for (const hy of [FLOOR_1 + 6, FLOOR_1 + 14, FLOOR_1 + 22]) {
    g.box(PLAN_MID - 12, hy, PLAN_D - 6, PLAN_MID - 9, hy + 1, PLAN_D, mat.iron);
    g.box(PLAN_MID + 9, hy, PLAN_D - 6, PLAN_MID + 12, hy + 1, PLAN_D, mat.iron);
  }
  for (let gx = PLAN_MID - 10; gx <= PLAN_MID + 10; gx += 4) {
    g.box(gx, FLOOR_1 + 27, PLAN_D - 1, gx, FLOOR_1 + 35, PLAN_D - 1, mat.iron);
  }
  g.box(PLAN_MID - 12, FLOOR_1 + 27, PLAN_D - 1, PLAN_MID + 12, FLOOR_1 + 28, PLAN_D - 1, mat.iron);

  // Cantilevered rain-proof timber loading canopy over the front dock.
  const canX0 = PLAN_MID - 24;
  const canX1 = PLAN_MID + 24;
  for (let dz = 1; dz <= 18; dz += 1) {
    const cy = 64 - Math.floor(dz * 0.45);
    g.box(canX0, cy, PLAN_D + dz, canX1, cy + 1, PLAN_D + dz, mat.roofSlate);
    if (dz === 18) {
      g.box(canX0 - 1, cy - 1, PLAN_D + dz, canX1 + 1, cy + 1, PLAN_D + dz + 1, mat.timberDark);
    }
  }
  for (const bx of [PLAN_MID - 22, PLAN_MID - 11, PLAN_MID + 11, PLAN_MID + 22]) {
    g.box(bx - 1, 56, PLAN_D + 1, bx + 1, 57, PLAN_D + 17, mat.timber);
    for (let step = 0; step < 12; step += 1) {
      g.box(bx - 1, 45 + step, PLAN_D + 1 + step, bx + 1, 46 + step, PLAN_D + 2 + step, mat.timberDark);
    }
    for (let step = 0; step < 14; step += 1) {
      g.box(bx, 74 - Math.floor(step * 0.95), PLAN_D + 2 + step, bx, 74 - Math.floor(step * 0.95), PLAN_D + 2 + step, mat.iron);
    }
  }
  addLanternBracket(g, PLAN_MID - 18, FLOOR_1 + 24, PLAN_D + 1, 'z', 1, mat);
  addLanternBracket(g, PLAN_MID + 18, FLOOR_1 + 24, PLAN_D + 1, 'z', 1, mat);

  // Front central Compass & Coiled Rope Relief Pediment.
  const pedBaseY = PLATE - 2;
  for (let row = 0; row <= 30; row += 1) {
    const span = 30 - row;
    g.box(PLAN_MID - span, pedBaseY + row, PLAN_D - 3, PLAN_MID + span, pedBaseY + row, PLAN_D + 2, mat.stone);
    const borderMat = (row % 3 === 0) ? mat.rope : mat.trim;
    g.box(PLAN_MID - span - 2, pedBaseY + row, PLAN_D - 1, PLAN_MID - span, pedBaseY + row + 1, PLAN_D + 4, borderMat);
    g.box(PLAN_MID + span, pedBaseY + row, PLAN_D - 1, PLAN_MID + span + 2, pedBaseY + row + 1, PLAN_D + 4, borderMat);
  }
  g.box(PLAN_MID - 2, pedBaseY + 31, PLAN_D, PLAN_MID + 2, pedBaseY + 38, PLAN_D + 3, mat.brass);
  const compY = pedBaseY + 13;
  for (let dy = -9; dy <= 9; dy += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const r2 = dx * dx + dy * dy;
      if (r2 <= 81 && r2 >= 56) {
        const isRopeTwist = ((dx + dy) & 1) === 0;
        g.box(PLAN_MID + dx, compY + dy, PLAN_D + 3, PLAN_MID + dx, compY + dy, PLAN_D + 4, isRopeTwist ? mat.rope : mat.trimDark);
      } else if (r2 < 56) {
        g.box(PLAN_MID + dx, compY + dy, PLAN_D + 2, PLAN_MID + dx, compY + dy, PLAN_D + 2, mat.stoneDark);
      }
    }
  }
  g.box(PLAN_MID - 1, compY - 8, PLAN_D + 3, PLAN_MID + 1, compY + 8, PLAN_D + 4, mat.brass);
  g.box(PLAN_MID - 8, compY - 1, PLAN_D + 3, PLAN_MID + 8, compY + 1, PLAN_D + 4, mat.brass);
  for (let d = -5; d <= 5; d += 1) {
    g.box(PLAN_MID + d, compY + d, PLAN_D + 3, PLAN_MID + d, compY + d, PLAN_D + 4, mat.brass);
    g.box(PLAN_MID + d, compY - d, PLAN_D + 3, PLAN_MID + d, compY - d, PLAN_D + 4, mat.brass);
  }
  g.box(PLAN_MID - 2, compY - 2, PLAN_D + 4, PLAN_MID + 2, compY + 2, PLAN_D + 5, mat.iron);

  // =========================================================================
  // 5. REAR HIGH CARGO ARCH, 2F HOIST PULLEY BEAM & DOWNSPOUTS
  // =========================================================================
  g.clearBox(PLAN_MID - 11, FLOOR_1 + 1, PLAN_C - 5, PLAN_MID + 11, FLOOR_1 + 26, PLAN_C + 5);
  archRing(stampRear, {
    center: PLAN_MID,
    spring: FLOOR_1 + 24,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: mat.trim,
    joint: mat.trimDark,
    key: mat.iron,
  });
  for (let dx = -11; dx <= 11; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 121 - dx * dx)));
    g.clearBox(PLAN_MID + dx, FLOOR_1 + 24, PLAN_C - 3, PLAN_MID + dx, FLOOR_1 + 24 + dyMax, PLAN_C + 4);
  }
  addLanternBracket(g, PLAN_MID - 16, FLOOR_1 + 24, PLAN_C - 1, 'z', -1, mat);
  addLanternBracket(g, PLAN_MID + 16, FLOOR_1 + 24, PLAN_C - 1, 'z', -1, mat);

  // Rear 2F cargo hoist double hatch & projecting pulley beam.
  g.box(PLAN_MID - 11, FLOOR_2 + 2, PLAN_C - 2, PLAN_MID + 11, FLOOR_2 + 32, PLAN_C + 2, mat.trim);
  g.clearBox(PLAN_MID - 8, FLOOR_2 + 4, PLAN_C - 3, PLAN_MID + 8, FLOOR_2 + 29, PLAN_C + 4);
  g.box(PLAN_MID - 9, FLOOR_2 + 4, PLAN_C - 5, PLAN_MID - 7, FLOOR_2 + 24, PLAN_C - 1, mat.timber);
  g.box(PLAN_MID + 7, FLOOR_2 + 4, PLAN_C - 5, PLAN_MID + 9, FLOOR_2 + 24, PLAN_C - 1, mat.timber);
  g.box(PLAN_MID - 9, FLOOR_2 + 2, PLAN_C - 4, PLAN_MID + 9, FLOOR_2 + 4, PLAN_C, mat.timberDark);

  g.box(PLAN_MID - 2, PLATE - 9, PLAN_C - 18, PLAN_MID + 2, PLATE - 5, PLAN_C + 6, mat.timberDark);
  for (let step = 0; step < 12; step += 1) {
    g.box(PLAN_MID - 1, PLATE - 20 + step, PLAN_C - 2 - step, PLAN_MID + 1, PLATE - 18 + step, PLAN_C - 1 - step, mat.timber);
  }
  for (let step = 0; step <= 8; step += 1) {
    const span = 8 - step;
    g.box(PLAN_MID - span, PLATE - 4 + step, PLAN_C - 19, PLAN_MID + span, PLATE - 4 + step, PLAN_C + 1, mat.roofSlate);
  }
  g.box(PLAN_MID - 2, PLATE - 14, PLAN_C - 16, PLAN_MID + 2, PLATE - 10, PLAN_C - 12, mat.iron);
  g.box(PLAN_MID, FLOOR_2 + 12, PLAN_C - 14, PLAN_MID, PLATE - 14, PLAN_C - 14, mat.rope);
  g.box(PLAN_MID - 2, FLOOR_2 + 8, PLAN_C - 15, PLAN_MID + 2, FLOOR_2 + 12, PLAN_C - 13, mat.iron);

  // Rear copper downspouts flanking the bays.
  addDownspout(g, PLAN_A + 22, PLAN_C, GRADE + 1, PLATE - 2, 'z', -1, mat);
  addDownspout(g, PLAN_B - 22, PLAN_C, GRADE + 1, PLATE - 2, 'z', -1, mat);

  // =========================================================================
  // 6. RIGHT-FLANK THROUGH-FLUE HEATING CHIMNEY
  // =========================================================================
  const chimZ0 = 78;
  const chimZ1 = 94;
  g.box(PLAN_B - 6, 0, chimZ0, PLAN_B + 5, 162, chimZ1, mat.stoneDark);
  g.box(PLAN_B + 5, 0, chimZ0 + 1, PLAN_B + 8, 56, chimZ1 - 1, mat.plinth);
  g.box(PLAN_B + 5, 56, chimZ0 + 1, PLAN_B + 8, 58, chimZ1 - 1, mat.trim);
  g.box(PLAN_B + 4, 59, chimZ0 + 2, PLAN_B + 6, 114, chimZ1 - 2, mat.stone);
  g.box(PLAN_B - 7, 158, chimZ0 - 1, PLAN_B + 6, 162, chimZ1 + 1, mat.trim);
  g.clearBox(PLAN_B - 3, FLOOR_1 + 12, chimZ0 + 4, PLAN_B + 1, 165, chimZ1 - 4);
  g.clearBox(PLAN_B - 7, FLOOR_1 + 1, chimZ0 + 3, PLAN_B - 1, FLOOR_1 + 14, chimZ1 - 3);
  g.box(PLAN_B - 7, FLOOR_1 + 15, chimZ0 + 1, PLAN_B - 5, FLOOR_1 + 18, chimZ1 - 1, mat.trim);
  g.box(PLAN_B - 4, FLOOR_1 + 2, chimZ0 + 6, PLAN_B - 2, FLOOR_1 + 4, chimZ1 - 6, mat.lamp, 'emissive_lamp');
  for (const px of [PLAN_B - 4, PLAN_B + 2]) {
    for (const pz of [chimZ0 + 3, chimZ1 - 3]) {
      g.box(px, 163, pz, px, 167, pz, mat.iron);
    }
  }
  g.box(PLAN_B - 5, 167, chimZ0 + 2, PLAN_B + 3, 168, chimZ1 - 2, mat.iron);

  // =========================================================================
  // 7. REAL 2-STORY WALKABLE INTERIOR (COLUMNS, STAIRS, RACKS, DRAFTING TABLE)
  // =========================================================================
  for (const px of [76, 140]) {
    for (const pz of [68, 104]) {
      g.box(px - 2, FLOOR_1 + 1, pz - 2, px + 2, FLOOR_2 - 3, pz + 2, mat.timberDark);
      g.box(px - 3, FLOOR_1 + 1, pz - 3, px + 3, FLOOR_1 + 4, pz + 3, mat.plinthCap);
      g.box(px - 2, FLOOR_2 + 1, pz - 2, px + 2, PLATE - 2, pz + 2, mat.timber);
    }
  }

  g.box(88, FLOOR_1 + 1, 96, 128, FLOOR_1 + 14, 102, mat.timber);
  g.box(87, FLOOR_1 + 14, 95, 129, FLOOR_1 + 15, 103, mat.timberLight);
  for (const [cx, cz, ch] of [
    [PLAN_A + 8, 92, 12],
    [PLAN_A + 8, 108, 16],
    [PLAN_A + 20, 114, 10],
    [PLAN_B - 18, 52, 14],
    [PLAN_B - 18, 110, 12],
  ]) {
    g.box(cx, FLOOR_1 + 1, cz, cx + 10, FLOOR_1 + ch, cz + 10, mat.crateWood);
    g.box(cx, FLOOR_1 + 1, cz, cx + 10, FLOOR_1 + 2, cz + 10, mat.timberDark);
    g.box(cx, FLOOR_1 + ch - 1, cz, cx + 10, FLOOR_1 + ch, cz + 10, mat.timberDark);
  }
  for (const bx of [136, 148, 160]) {
    g.box(bx, FLOOR_1 + 1, PLAN_C + 10, bx + 7, FLOOR_1 + 13, PLAN_C + 17, mat.barrelWood);
    g.box(bx, FLOOR_1 + 4, PLAN_C + 10, bx + 7, FLOOR_1 + 5, PLAN_C + 17, mat.iron);
    g.box(bx, FLOOR_1 + 10, PLAN_C + 10, bx + 7, FLOOR_1 + 11, PLAN_C + 17, mat.iron);
  }

  // Interior timber staircase (1F -> 2F) with stairwell cutout.
  g.clearBox(46, FLOOR_2 - 3, 46, 62, FLOOR_2 + 2, 86);
  for (let step = 0; step < 26; step += 1) {
    const sy = FLOOR_1 + 1 + step * 2;
    const sz = 84 - step;
    g.box(46, FLOOR_1 + 1, sz, 60, sy, sz + 1, mat.timberDark);
    g.box(46, sy, sz, 60, sy + 1, sz + 1, mat.timberLight);
  }
  g.box(61, FLOOR_2 + 1, 46, 62, FLOOR_2 + 13, 86, mat.timber);
  g.clearBox(61, FLOOR_2 + 2, 48, 62, FLOOR_2 + 10, 84);
  for (let rz = 50; rz <= 82; rz += 8) {
    g.box(61, FLOOR_2 + 1, rz, 62, FLOOR_2 + 12, rz + 1, mat.timberDark);
  }

  // 2F Nautical Chart Drafting Table & Deep-Shaft Rope Winch Drums.
  g.box(88, FLOOR_2 + 1, 76, 128, FLOOR_2 + 13, 98, mat.timberDark);
  g.clearBox(92, FLOOR_2 + 1, 78, 124, FLOOR_2 + 11, 96);
  g.box(87, FLOOR_2 + 13, 75, 129, FLOOR_2 + 14, 99, mat.timberLight);
  g.box(92, FLOOR_2 + 15, 79, 124, FLOOR_2 + 15, 95, mat.chartParchment);
  for (const wx of [86, 124]) {
    g.box(wx, FLOOR_2 + 1, PLAN_C + 16, wx + 8, FLOOR_2 + 12, PLAN_C + 24, mat.iron);
    g.box(wx + 1, FLOOR_2 + 3, PLAN_C + 17, wx + 7, FLOOR_2 + 10, PLAN_C + 23, mat.rope);
  }

  // =========================================================================
  // 8. TRUE RECTANGULAR HIP SLATE ROOF WITH SEATED RIDGE BEAM & FINIALS
  // =========================================================================
  {
    const rx0 = PLAN_A;
    const rx1 = PLAN_B;
    const rz0 = PLAN_C;
    const rz1 = PLAN_D;
    const over = 5;
    const rise = 38;
    const cx = (rx0 + rx1) * 0.5;
    const cz = (rz0 + rz1) * 0.5;
    const halfW = (rx1 - rx0) * 0.5;
    const halfD = (rz1 - rz0) * 0.5;
    const ridgeHalf = Math.max(0, halfW - halfD);
    const roofAt = (x, z) => {
      const dx = Math.max(0, Math.abs(x - cx) - ridgeHalf);
      const dz = Math.abs(z - cz);
      const t = Math.max(dx, dz) / halfD;
      return PLATE + 2 + Math.round(rise * Math.max(0, 1 - t));
    };
    for (let z = rz0 - over; z <= rz1 + over; z += 1) {
      for (let x = rx0 - over; x <= rx1 + over; x += 1) {
        const h = roofAt(x, z);
        const low = Math.min(h - 2, roofAt(x - 1, z), roofAt(x, z - 1));
        const edge = x >= rx0 && x <= rx1 && z >= rz0 && z <= rz1 && Math.min(x - rx0, rx1 - x, z - rz0, rz1 - z) < 5;
        if (edge) {
          g.box(x, Math.min(PLATE, low), z, x, Math.max(PLATE, low), z, mat.stone);
        }
        g.box(x, low, z, x, h + (Math.floor(Math.abs(z - cz)) % 5 === 0 ? 1 : 0), z, mat.roofSlate);
      }
    }
    const ridgeY = PLATE + 2 + rise;
    const ridgeX0 = Math.round(cx - ridgeHalf);
    const ridgeX1 = Math.round(cx + ridgeHalf);
    // Seat ridge cap flush into the hip roof peak with zero gap
    g.box(ridgeX0 - 1, ridgeY - 1, Math.round(cz) - 1, ridgeX1 + 1, ridgeY + 2, Math.round(cz) + 1, mat.roofRidge);
    for (const fx of [ridgeX0, ridgeX1]) {
      g.box(fx - 1, ridgeY + 2, Math.round(cz) - 1, fx + 1, ridgeY + 5, Math.round(cz) + 1, mat.brass);
      g.box(fx, ridgeY + 5, Math.round(cz), fx, ridgeY + 7, Math.round(cz), mat.brass);
    }
  }
  // Re-assert chimney breast and clear flue shaft through roof slope.
  g.box(PLAN_B - 6, PLATE, chimZ0, PLAN_B + 5, 162, chimZ1, mat.stoneDark);
  g.box(PLAN_B - 7, 158, chimZ0 - 1, PLAN_B + 6, 162, chimZ1 + 1, mat.trim);
  g.clearBox(PLAN_B - 3, FLOOR_1 + 12, chimZ0 + 4, PLAN_B + 1, 165, chimZ1 - 4);

  // =========================================================================
  // 9. COMPUTE OCCUPIED CENTER & CARVE ALL TRUE GLASS WINDOWS + DORMERS + BANNERS
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    gy * VS,
    (gz - occ.cz) * VS,
  ];

  const glassPanes = [];
  const clothParts = [];

  for (const wx of [PLAN_A + 28, PLAN_B - 28]) {
    carveVaultGratedWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 16, 7, 22, mat, glassPanes, local);
    carveVaultGratedWindow(g, 'front', PLAN_D, wx, FLOOR_2 + 10, 7, 22, mat, glassPanes, local);
  }
  carveVaultGratedWindow(g, 'front', PLAN_D, PLAN_MID, FLOOR_2 + 10, 8, 22, mat, glassPanes, local);

  for (const wx of [PLAN_A + 28, PLAN_B - 28]) {
    carveVaultGratedWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 16, 7, 22, mat, glassPanes, local);
    carveVaultGratedWindow(g, 'rear', PLAN_C, wx, FLOOR_2 + 10, 7, 22, mat, glassPanes, local);
  }
  glassPanes.push({
    position: local(PLAN_MID + 0.5, FLOOR_2 + 27, PLAN_C + 0.5),
    size: [14 * VS, 5 * VS],
    rotationY: Math.PI,
    tint: 0x9ec0cc,
    opacity: 0.44,
  });

  for (const wz of [PLAN_C + 22, 86, PLAN_D - 22]) {
    carveVaultGratedWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 16, 7, 22, mat, glassPanes, local);
    carveVaultGratedWindow(g, 'left', PLAN_A, wz, FLOOR_2 + 10, 7, 22, mat, glassPanes, local);
  }

  for (const wz of [PLAN_C + 22, PLAN_D - 22]) {
    carveVaultGratedWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 16, 7, 22, mat, glassPanes, local);
    carveVaultGratedWindow(g, 'right', PLAN_B, wz, FLOOR_2 + 10, 7, 22, mat, glassPanes, local);
  }

  addRoofDormer(g, PLAN_A + 30, PLAN_D - 10, PLATE + 8, 1, mat, glassPanes, local);
  addRoofDormer(g, PLAN_B - 30, PLAN_D - 10, PLATE + 8, 1, mat, glassPanes, local);
  addRoofDormer(g, PLAN_A + 30, PLAN_C + 10, PLATE + 8, -1, mat, glassPanes, local);
  addRoofDormer(g, PLAN_B - 30, PLAN_C + 10, PLATE + 8, -1, mat, glassPanes, local);

  for (const [bx, tint] of [
    [PLAN_A + 12, 0x9e3424],
    [PLAN_MID - 24, 0x2d5a6b],
    [PLAN_MID + 24, 0x2d5a6b],
    [PLAN_B - 12, 0x9e3424],
  ]) {
    const cy = FLOOR_2 + 24;
    const h = 1.45;
    const w = 0.48;
    const bz = PLAN_D + 3;
    const topY = Math.round(cy + (h * 0.5) / VS);
    const halfW = Math.ceil((w * 0.5) / VS);
    g.box(bx - halfW, topY - 1, PLAN_D, bx + halfW, topY, bz, mat.iron);
    g.box(bx - 1, topY - 2, PLAN_D, bx + 1, topY + 1, bz, mat.timberDark);
    g.box(bx, topY, bz, bx, topY, bz, mat.brass);
    clothParts.push({
      position: local(bx, cy, bz),
      size: [w, h],
      tint,
      pin: 'top',
      amplitude: 0.06,
    });
  }
  for (const bx of [PLAN_MID - 20, PLAN_MID + 20]) {
    const cy = FLOOR_2 + 22;
    const h = 1.38;
    const w = 0.46;
    const bz = PLAN_C - 1;
    const topY = Math.round(cy + (h * 0.5) / VS);
    const halfW = Math.ceil((w * 0.5) / VS);
    g.box(bx - halfW, topY - 1, bz - 1, bx + halfW, topY, PLAN_C + 1, mat.iron);
    g.box(bx - 1, topY - 2, bz, bx + 1, topY + 1, PLAN_C, mat.timberDark);
    g.box(bx, topY, bz, bx, topY, bz, mat.brass);
    clothParts.push({
      position: local(bx, cy, bz),
      size: [w, h],
      tint: 0xc9962c,
      rotationY: Math.PI,
      pin: 'top',
      amplitude: 0.06,
    });
  }

  // =========================================================================
  // 10. PRUNE FLOATING VOXELS & FINALIZE V3 MASTERCRAFT HANDLE AT Y = 0
  // =========================================================================
  g.pruneFloatingVoxels({ policy: 'ground' });

  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: 0,
    minY: 0,
    slopeSkirt: true,
    solidFootings: true,
    loadingRampFootings: true,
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
    dryShell: true,
  });

  const handle = finish(id, g, ctx, {
    craftTier: MASTER,
    dryShell: true,
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.375},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.475},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.375},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.8944,"y":0.9,"z":0.145},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8944,"y":0.9,"z":-0.555},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8944,"y":0.9,"z":0.145},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0434,"y":0,"z":-0.1325},"yaw":3.1416},"contactLocal":{"position":{"x":1.0434,"y":0,"z":-0.8325},"yaw":3.1416},"exitLocal":{"position":{"x":1.0434,"y":0,"z":-0.1325},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.475]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.8944,0.9,-0.555]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0434,0,-0.8325],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.7376,11.3625,10.05],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1147,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.8126,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.1147,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.8126,"z":0,"hx":1.9637,"hz":3.515,"floorY":0,"ceiling":3.1},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.0037,"z":0,"hx":1.7726,"hz":3.515,"floorY":0,"ceiling":3.1},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-1.8126,"z":0,"hx":1.9637,"hz":3.515,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.0037,"z":0,"hx":1.7726,"hz":3.515,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.8307,0,0],[1.1174,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-0.8307,3.25,0],[1.1174,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.8126,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.0037,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-1.8126,3.25,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.0037,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.1147,"z":0,"hx":1.6616,"hz":3.515,"floorY":0,"ceiling":3.1},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.7016,"z":0,"hx":2.0748,"hz":3.515,"floorY":0,"ceiling":3.1},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.1147,"z":0,"hx":1.6616,"hz":3.515,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":1.7016,"z":0,"hx":2.0748,"hz":3.515,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.2839,0,0],[0.6642,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.2839,3.25,0],[0.6642,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.1147,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.7016,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.1147,3.25,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[1.7016,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
  }
  return handle;
}
export const buildVisual = build;
