import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_human_wheat_market_pavilion';

const VS = 1 / 16; // 0.0625m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const PLATE = 80; // +4.125m airy market eaves

const PLAN_A = 36;
const PLAN_B = 188;
const PLAN_C = 40;
const PLAN_D = 128;
const PLAN_MID = 112;
const PARTITION_Z = 76; // Separates rear grain ledger room from front open market arcade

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
    widthMeters: 28 * VS,
    heightMeters: 38 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'wheat_market_arcade_aisle',
      name: '麦穗集摊挑檐货摊通道',
      story: 1,
      floorY: 0,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PARTITION_Z + 2, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'grain_ledger_storage_office',
      name: '后侧收粮记账储粮间',
      story: 1,
      floorY: 0,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PARTITION_Z - 2 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'human_wheat_market_pavilion',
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

function addMarketLantern(g, x, y, z, mat) {
  g.box(x, y + 3, z, x, y + 6, z, mat.iron);
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.iron);
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.lampGlow, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.iron);
}

function addGrainSack(g, cx, y0, cz, mat) {
  g.box(cx - 3, y0, cz - 3, cx + 3, y0 + 7, cz + 3, mat.burlap);
  g.box(cx - 2, y0 + 7, cz - 2, cx + 2, y0 + 9, cz + 2, mat.burlapDark);
  g.box(cx - 1, y0 + 9, cz - 1, cx + 1, y0 + 10, cz + 1, mat.wheatGold);
}

function addProduceCrate(g, cx, y0, cz, produceColor, mat) {
  g.box(cx - 4, y0, cz - 3, cx + 4, y0 + 4, cz + 3, mat.birch);
  g.box(cx - 3, y0 + 4, cz - 2, cx + 3, y0 + 6, cz + 2, produceColor);
}

function carveTimberWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassPanes, local) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const zMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clear(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    g.box(centerAlong - halfW - 2, y0 - 1, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 2, mat.stoneCap);
    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.oakDark);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.oakDark);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 2, wallCoord + out * 2, mat.oak);

    const barZ = wallCoord + out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.oakDark);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.5), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.5), barZ, mat.oakDark);

    const gz = wallCoord - out;
    glassPanes.push({
      position: local(centerAlong + 0.5, y0 + height * 0.5, gz + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'front' ? 0 : Math.PI,
      tint: 0xd9edf7,
      opacity: 0.42,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const xMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clear(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 1, centerAlong - halfW - 2, wallCoord + out * 2, y0, centerAlong + halfW + 2, mat.stoneCap);
    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.oakDark);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.oakDark);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 2, y1 + 2, centerAlong + halfW + 2, mat.oak);

    const barX = wallCoord + out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.oakDark);
    g.box(barX, y0 + Math.floor(height * 0.5), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.5), centerAlong + halfW - 1, mat.oakDark);

    const gx = wallCoord - out;
    glassPanes.push({
      position: local(gx + 0.5, y0 + height * 0.5, centerAlong + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5,
      tint: 0xd9edf7,
      opacity: 0.42,
    });
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(228, 176, 176, VS);

  const mat = {
    stoneBase: paint('ashlar', 0x6e6c67),
    stoneCap: paint('ashlar', 0x918e86),
    cobble: paint('ashlar', 0x7d7a72),
    plaster: paint('plaster', 0xe8ddc6),
    birch: paint('timber', 0xcfb284),
    oak: paint('timber', 0x875a31),
    oakDark: paint('timber', 0x54361b),
    roofThatch: paint('thatch', 0xc29848),
    roofShingle: paint('tile', 0x8c5630),
    burlap: 0xb89660,
    burlapDark: 0x947341,
    wheatGold: 0xe3b842,
    produceGreen: 0x5c8c3a,
    produceRed: 0xb8402e,
    produceOrange: 0xd47d2a,
    brass: 0xc99c38,
    iron: 0x2f3338,
    lampGlow: shadeColorHex(0xffd269, 1.0),
  };

  const stampFront = wallFrame(g, 'front', PLAN_D);
  const stampRear = wallFrame(g, 'rear', PLAN_C);
  const stampLeft = wallFrame(g, 'left', PLAN_A);
  const stampRight = wallFrame(g, 'right', PLAN_B);

  // =========================================================================
  // 1. SOLID ASHLAR MARKET PLINTH, STAIR APPROACH & WEIGHING PEDESTAL (TO gy=0)
  // =========================================================================
  g.box(PLAN_A - 6, 0, PLAN_C - 6, PLAN_B + 6, 6, PLAN_D + 6, mat.stoneBase);
  g.box(PLAN_A - 4, 6, PLAN_C - 4, PLAN_B + 4, GRADE - 1, PLAN_D + 4, mat.stoneBase);
  g.box(PLAN_A - 5, GRADE - 1, PLAN_C - 5, PLAN_B + 5, GRADE, PLAN_D + 5, mat.stoneCap);
  g.box(PLAN_A + 2, FLOOR_1, PLAN_C + 2, PLAN_B - 2, FLOOR_1, PLAN_D - 2, mat.cobble);

  // Wide front market entry steps grounded to gy=0.
  for (let step = 0; step < 5; step += 1) {
    const sy = Math.max(2, GRADE - step * 2 - 2);
    g.box(PLAN_MID - 24, 0, PLAN_D + 5 + step * 2, PLAN_MID + 24, sy, PLAN_D + 6 + step * 2, mat.stoneBase);
    g.box(PLAN_MID - 24, sy, PLAN_D + 5 + step * 2, PLAN_MID + 24, sy, PLAN_D + 6 + step * 2, mat.stoneCap);
  }
  // Flanking low stone cheek-walls at entry steps.
  for (const sx of [PLAN_MID - 27, PLAN_MID + 25]) {
    g.box(sx, 0, PLAN_D + 5, sx + 2, GRADE + 4, PLAN_D + 14, mat.stoneCap);
  }

  // Heavy Stone Grain-Weighing Pedestal (`秤粮石台`, grounded 100% to gy=0) at front-right corner of entry.
  const scaleX = PLAN_MID + 32;
  const scaleZ = PLAN_D + 10;
  g.box(scaleX - 6, 0, scaleZ - 5, scaleX + 6, GRADE + 10, scaleZ + 5, mat.stoneBase);
  g.box(scaleX - 7, GRADE + 10, scaleZ - 6, scaleX + 7, GRADE + 12, scaleZ + 6, mat.stoneCap);
  // Brass balance scale post & beam on stone pedestal.
  g.box(scaleX - 1, GRADE + 12, scaleZ - 1, scaleX + 1, GRADE + 26, scaleZ + 1, mat.oakDark);
  g.box(scaleX - 6, GRADE + 24, scaleZ, scaleX + 6, GRADE + 25, scaleZ, mat.brass);
  g.box(scaleX - 6, GRADE + 19, scaleZ, scaleX - 6, GRADE + 23, scaleZ, mat.iron);
  g.box(scaleX + 6, GRADE + 19, scaleZ, scaleX + 6, GRADE + 23, scaleZ, mat.iron);
  g.box(scaleX - 8, GRADE + 18, scaleZ - 2, scaleX - 4, GRADE + 18, scaleZ + 2, mat.brass);
  g.box(scaleX + 4, GRADE + 18, scaleZ - 2, scaleX + 8, GRADE + 18, scaleZ + 2, mat.brass);

  // =========================================================================
  // 2. REAR ENCLOSED GRAIN LEDGER & STORAGE ROOM (z = PLAN_C .. PARTITION_Z)
  // =========================================================================
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_B, PLATE, PARTITION_Z, mat.plaster);
  g.clear(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 3, PARTITION_Z - 4);
  // Wide interior doorway connecting ledger room to front covered market arcade.
  g.clear(PLAN_MID - 10, FLOOR_1 + 1, PARTITION_Z - 5, PLAN_MID + 10, FLOOR_1 + 32, PARTITION_Z + 2);
  g.box(PLAN_MID - 12, FLOOR_1 + 1, PARTITION_Z - 2, PLAN_MID - 10, FLOOR_1 + 33, PARTITION_Z + 1, mat.oakDark);
  g.box(PLAN_MID + 10, FLOOR_1 + 1, PARTITION_Z - 2, PLAN_MID + 12, FLOOR_1 + 33, PARTITION_Z + 1, mat.oakDark);
  g.box(PLAN_MID - 13, FLOOR_1 + 32, PARTITION_Z - 2, PLAN_MID + 13, FLOOR_1 + 35, PARTITION_Z + 1, mat.oak);

  // Stone dado wainscoting & timber framing bands around the rear ledger office.
  g.box(PLAN_A - 2, FLOOR_1 + 1, PLAN_C - 2, PLAN_B + 2, FLOOR_1 + 14, PARTITION_Z + 1, mat.stoneBase);
  g.clear(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_1 + 14, PARTITION_Z - 4);
  g.clear(PLAN_MID - 10, FLOOR_1 + 1, PARTITION_Z - 5, PLAN_MID + 10, FLOOR_1 + 15, PARTITION_Z + 3);
  g.box(PLAN_A - 2, FLOOR_1 + 14, PLAN_C - 2, PLAN_B + 2, FLOOR_1 + 16, PARTITION_Z + 1, mat.stoneCap);
  g.clear(PLAN_A + 4, FLOOR_1 + 14, PLAN_C + 4, PLAN_B - 4, FLOOR_1 + 16, PARTITION_Z - 4);
  g.clear(PLAN_MID - 10, FLOOR_1 + 14, PARTITION_Z - 5, PLAN_MID + 10, FLOOR_1 + 17, PARTITION_Z + 3);

  // Mid-wall oak stringcourse & half-timbered diagonal braces on rear facade.
  g.box(PLAN_A - 2, 48, PLAN_C - 2, PLAN_B + 2, 50, PARTITION_Z + 1, mat.oakDark);
  g.clear(PLAN_A + 4, 48, PLAN_C + 4, PLAN_B - 4, 50, PARTITION_Z - 4);
  for (const bx of [PLAN_A + 16, PLAN_A + 48, PLAN_MID - 16, PLAN_MID + 16, PLAN_B - 48, PLAN_B - 16]) {
    steppedPier(stampRear, { center: bx, base: 0, spring: 46, half: 3, stone: mat.stoneBase, trim: mat.stoneCap });
    g.box(bx - 2, 47, PLAN_C - 3, bx + 2, PLATE, PLAN_C, mat.oakDark);
  }

  // =========================================================================
  // 3. OPEN BIRCH & OAK TIMBER PAVILION ARCADE, OCTAGONAL PLINTHS & GRAIN STALL COUNTERS
  // =========================================================================
  const frontPostsX = [PLAN_A + 2, PLAN_A + 28, PLAN_A + 52, PLAN_MID - 20, PLAN_MID + 20, PLAN_B - 52, PLAN_B - 28, PLAN_B - 2];
  for (const px of frontPostsX) {
    // Octagonal/square stone column plinth grounded 100% to gy=0.
    g.box(px - 4, 0, PLAN_D - 4, px + 4, GRADE + 10, PLAN_D + 4, mat.stoneBase);
    g.box(px - 5, GRADE + 10, PLAN_D - 5, px + 5, GRADE + 12, PLAN_D + 5, mat.stoneCap);
    // Birch & oak composite pavilion post up to PLATE with carved mid-collar & knee-brace corbel.
    g.box(px - 2, GRADE + 12, PLAN_D - 2, px + 2, PLATE, PLAN_D + 2, mat.birch);
    g.box(px - 3, GRADE + 26, PLAN_D - 3, px + 3, GRADE + 28, PLAN_D + 3, mat.oakDark);
    g.box(px - 3, PLATE - 18, PLAN_D - 3, px + 3, PLATE - 15, PLAN_D + 4, mat.oak);
    g.box(px - 3, PLATE - 8, PLAN_D - 3, px + 3, PLATE, PLAN_D + 3, mat.oakDark);
  }

  // Side arcade intermediate posts at z = 102 on both left & right flanks (grounded to gy=0).
  for (const sx of [PLAN_A + 2, PLAN_B - 2]) {
    for (const sz of [PARTITION_Z, 102]) {
      g.box(sx - 4, 0, sz - 4, sx + 4, GRADE + 10, sz + 4, mat.stoneBase);
      g.box(sx - 5, GRADE + 10, sz - 5, sx + 5, GRADE + 12, sz + 5, mat.stoneCap);
      g.box(sx - 2, GRADE + 12, sz - 2, sx + 2, PLATE, sz + 2, mat.birch);
      g.box(sx - 3, GRADE + 26, sz - 3, sx + 3, GRADE + 28, sz + 3, mat.oakDark);
      g.box(sx - 3, PLATE - 8, sz - 3, sx + 3, PLATE, sz + 3, mat.oakDark);
    }
  }
  // Rear-flank stepped piers on left & right walls.
  for (const bz of [PLAN_C + 10, PLAN_C + 26]) {
    steppedPier(stampLeft, { center: bz, base: 0, spring: 46, half: 3, stone: mat.stoneBase, trim: mat.stoneCap });
    steppedPier(stampRight, { center: bz, base: 0, spring: 46, half: 3, stone: mat.stoneBase, trim: mat.stoneCap });
  }

  // Heavy oak top ring-beam & carved timber arch frieze around all 4 eaves.
  g.box(PLAN_A - 3, PLATE - 6, PLAN_C - 3, PLAN_B + 3, PLATE, PLAN_D + 3, mat.oakDark);
  g.clear(PLAN_A + 3, PLATE - 6, PLAN_C + 3, PLAN_B - 3, PLATE, PLAN_D - 3);
  // Projecting oak rafter-tail brackets under eaves on all 4 facades.
  for (let cx = PLAN_A + 6; cx <= PLAN_B - 6; cx += 10) {
    g.box(cx - 1, PLATE - 9, PLAN_D + 1, cx + 1, PLATE - 6, PLAN_D + 5, mat.oak);
    g.box(cx - 1, PLATE - 9, PLAN_C - 5, cx + 1, PLATE - 6, PLAN_C - 1, mat.oak);
  }
  for (let cz = PLAN_C + 6; cz <= PLAN_D - 6; cz += 10) {
    g.box(PLAN_A - 5, PLATE - 9, cz - 1, PLAN_A - 1, PLATE - 6, cz + 1, mat.oak);
    g.box(PLAN_B + 1, PLATE - 9, cz - 1, PLAN_B + 5, PLATE - 6, cz + 1, mat.oak);
  }

  // Decorative carved timber arcade arches & upper transom lattice frieze on front, left, and right bays.
  for (const [cx, rad] of [[PLAN_A + 15, 11], [PLAN_A + 40, 10], [PLAN_MID, 16], [PLAN_B - 40, 10], [PLAN_B - 15, 11]]) {
    archRing(stampFront, {
      center: cx,
      spring: PLATE - 18,
      radius: rad,
      thickness: 3,
      depth: 4,
      stone: mat.oak,
      joint: mat.oakDark,
      key: mat.wheatGold,
    });
  }
  // Carved timber stall transom beam & hanging wheat-sheaf valance over the left & right front market stalls.
  for (const [x0, x1] of [[PLAN_A + 4, PLAN_MID - 22], [PLAN_MID + 22, PLAN_B - 4]]) {
    g.box(x0, PLATE - 22, PLAN_D - 1, x1, PLATE - 19, PLAN_D + 3, mat.oakDark);
    g.box(x0, PLATE - 19, PLAN_D, x1, PLATE - 17, PLAN_D + 2, mat.birch);
    for (let sx = x0 + 6; sx <= x1 - 6; sx += 10) {
      g.box(sx - 1, PLATE - 26, PLAN_D + 1, sx + 1, PLATE - 22, PLAN_D + 3, mat.wheatGold);
      g.box(sx - 1, PLATE - 17, PLAN_D - 1, sx + 1, PLATE - 7, PLAN_D + 1, mat.oak);
    }
  }
  for (const cz of [89, 115]) {
    archRing(stampLeft, {
      center: cz,
      spring: PLATE - 16,
      radius: 10,
      thickness: 3,
      depth: 4,
      stone: mat.oak,
      joint: mat.oakDark,
      key: mat.wheatGold,
    });
    archRing(stampRight, {
      center: cz,
      spring: PLATE - 16,
      radius: 10,
      thickness: 3,
      depth: 4,
      stone: mat.oak,
      joint: mat.oakDark,
      key: mat.wheatGold,
    });
  }
  // Side stall transom rails & hanging wheat bundles.
  for (const [sideX, outSign] of [[PLAN_A, -1], [PLAN_B, 1]]) {
    const x0 = Math.min(sideX - outSign, sideX + outSign * 3);
    const x1 = Math.max(sideX - outSign, sideX + outSign * 3);
    g.box(x0, PLATE - 22, PARTITION_Z + 4, x1, PLATE - 19, PLAN_D - 4, mat.oakDark);
    for (let sz = PARTITION_Z + 10; sz <= PLAN_D - 10; sz += 10) {
      g.box(sideX + outSign, PLATE - 26, sz - 1, sideX + outSign * 2, PLATE - 22, sz + 1, mat.wheatGold);
    }
  }

  // Front & Dual-Side Grain Sack & Produce Display Long Counters (100% solid stone bases down to gy=0!).
  // Left-front counter (PLAN_A + 6 .. PLAN_MID - 24) & Right-front counter (PLAN_MID + 24 .. PLAN_B - 6).
  for (const [x0, x1] of [[PLAN_A + 6, PLAN_MID - 24], [PLAN_MID + 24, PLAN_B - 6]]) {
    g.box(x0, 0, PLAN_D - 6, x1, GRADE + 12, PLAN_D + 4, mat.stoneBase);
    g.box(x0 - 1, GRADE + 12, PLAN_D - 7, x1 + 1, GRADE + 14, PLAN_D + 5, mat.birch);
    // Stone relief pilasters along front counter base.
    for (let rx = x0 + 6; rx <= x1 - 6; rx += 12) {
      g.box(rx - 2, 0, PLAN_D + 4, rx + 2, GRADE + 12, PLAN_D + 6, mat.stoneCap);
    }
    // Tiered produce display shelf & wheat sacks / crates on top.
    g.box(x0 + 2, GRADE + 14, PLAN_D - 5, x1 - 2, GRADE + 18, PLAN_D - 2, mat.oak);
    addGrainSack(g, x0 + 8, GRADE + 15, PLAN_D + 1, mat);
    addProduceCrate(g, Math.floor((x0 + x1) * 0.5), GRADE + 15, PLAN_D + 1, mat.produceOrange, mat);
    addProduceCrate(g, Math.floor((x0 + x1) * 0.5) - 10, GRADE + 19, PLAN_D - 3, mat.produceRed, mat);
    addProduceCrate(g, Math.floor((x0 + x1) * 0.5) + 10, GRADE + 19, PLAN_D - 3, mat.produceGreen, mat);
    addGrainSack(g, x1 - 8, GRADE + 15, PLAN_D + 1, mat);
    // Tall bundled wheat sheaves flanking display.
    g.box(x0 + 16, GRADE + 15, PLAN_D - 2, x0 + 20, GRADE + 26, PLAN_D + 2, mat.wheatGold);
    g.box(x1 - 20, GRADE + 15, PLAN_D - 2, x1 - 16, GRADE + 26, PLAN_D + 2, mat.wheatGold);
  }
  // Left-side & Right-side long grain/produce stall counters (z = PARTITION_Z + 6 .. PLAN_D - 8, solid to gy=0).
  for (const [sideX, outSign] of [[PLAN_A, -1], [PLAN_B, 1]]) {
    const x0 = Math.min(sideX - outSign * 6, sideX + outSign * 4);
    const x1 = Math.max(sideX - outSign * 6, sideX + outSign * 4);
    g.box(x0, 0, PARTITION_Z + 6, x1, GRADE + 12, PLAN_D - 8, mat.stoneBase);
    g.box(x0 - 1, GRADE + 12, PARTITION_Z + 5, x1 + 1, GRADE + 14, PLAN_D - 7, mat.birch);
    addGrainSack(g, sideX, GRADE + 15, PARTITION_Z + 14, mat);
    addProduceCrate(g, sideX, GRADE + 15, 102, outSign < 0 ? mat.produceGreen : mat.produceRed, mat);
    addGrainSack(g, sideX, GRADE + 15, PLAN_D - 16, mat);
  }

  // Front Carved Wooden Wheat-Sheaf Hanging Signboard (`木雕麦穗悬招`) over central archway.
  g.box(PLAN_MID - 1, PLATE - 5, PLAN_D + 2, PLAN_MID + 1, PLATE - 3, PLAN_D + 13, mat.oakDark);
  g.box(PLAN_MID - 9, PLATE - 18, PLAN_D + 7, PLAN_MID + 9, PLATE - 7, PLAN_D + 10, mat.oak);
  g.box(PLAN_MID - 7, PLATE - 16, PLAN_D + 6, PLAN_MID + 7, PLATE - 9, PLAN_D + 11, mat.birch);
  // Carved golden wheat-ear relief on both sides of the signboard.
  g.box(PLAN_MID - 1, PLATE - 15, PLAN_D + 6, PLAN_MID + 1, PLATE - 10, PLAN_D + 11, mat.wheatGold);
  g.box(PLAN_MID - 4, PLATE - 14, PLAN_D + 6, PLAN_MID + 4, PLATE - 12, PLAN_D + 11, mat.wheatGold);

  // =========================================================================
  // 4. WALKABLE INTERIOR: LEDGER DESK, GRAIN BARRELS, SACKS & MARKET LANTERNS
  // =========================================================================
  // Rear grain ledger room interior: oak accounting desk, grain bin, stacked flour sacks.
  g.box(PLAN_A + 10, FLOOR_1 + 1, PLAN_C + 8, PLAN_A + 36, FLOOR_1 + 12, PLAN_C + 18, mat.oakDark);
  g.box(PLAN_A + 9, FLOOR_1 + 12, PLAN_C + 7, PLAN_A + 37, FLOOR_1 + 13, PLAN_C + 19, mat.birch);
  g.box(PLAN_B - 36, FLOOR_1 + 1, PLAN_C + 8, PLAN_B - 10, FLOOR_1 + 14, PLAN_C + 20, mat.oak);
  g.box(PLAN_B - 34, FLOOR_1 + 14, PLAN_C + 10, PLAN_B - 12, FLOOR_1 + 16, PLAN_C + 18, mat.wheatGold);
  addGrainSack(g, PLAN_MID - 24, FLOOR_1 + 1, PLAN_C + 12, mat);
  addGrainSack(g, PLAN_MID + 24, FLOOR_1 + 1, PLAN_C + 12, mat);
  // Exposed birch/oak roof tie-beams over the market arcade.
  for (const bx of [PLAN_A + 38, PLAN_MID - 20, PLAN_MID + 20, PLAN_B - 38]) {
    g.box(bx - 2, PLATE - 5, PLAN_C + 4, bx + 2, PLATE - 2, PLAN_D - 2, mat.oak);
  }

  // Warm Market Hanging Lanterns (`emissive_lamp`).
  addMarketLantern(g, PLAN_MID - 20, PLATE - 15, PLAN_D + 4, mat);
  addMarketLantern(g, PLAN_MID + 20, PLATE - 15, PLAN_D + 4, mat);
  addMarketLantern(g, PLAN_A + 20, PLATE - 15, PLAN_D + 4, mat);
  addMarketLantern(g, PLAN_B - 20, PLATE - 15, PLAN_D + 4, mat);
  addMarketLantern(g, PLAN_A - 4, PLATE - 15, 102, mat);
  addMarketLantern(g, PLAN_B + 4, PLATE - 15, 102, mat);
  addMarketLantern(g, PLAN_A + 32, PLATE - 15, PLAN_C - 4, mat);
  addMarketLantern(g, PLAN_B - 32, PLATE - 15, PLAN_C - 4, mat);

  // =========================================================================
  // 5. WHEAT-THATCH & WOOD-SHINGLE PITCHED ROOF + TALL VENTILATED RIDGE CUPOLA
  // =========================================================================
  lockRoof(g, {
    x0: PLAN_A,
    x1: PLAN_B,
    z0: PLAN_C,
    z1: PLAN_D,
    plate: PLATE,
    rise: 34,
    hip: false,
    kick: 2,
    sag: 0,
    cover: mat.roofThatch,
    wall: mat.plaster,
    over: 7,
  });
  // Decorative wood-shingle accent courses along lower eaves & ridge crest.
  g.box(PLAN_A - 7, PLATE + 1, PLAN_D + 3, PLAN_B + 7, PLATE + 3, PLAN_D + 7, mat.roofShingle);
  g.box(PLAN_A - 7, PLATE + 1, PLAN_C - 7, PLAN_B + 7, PLATE + 3, PLAN_C - 3, mat.roofShingle);
  g.box(PLAN_A - 7, PLATE + 33, 83, PLAN_B + 7, PLATE + 37, 85, mat.oakDark);

  // Decorative half-timbered gable trusses & golden wheat-sheaf finials on Left & Right gables.
  for (const gx of [PLAN_A - 1, PLAN_B + 1]) {
    g.box(gx, PLATE, 83, gx, PLATE + 33, 85, mat.oakDark);
    g.box(gx, PLATE + 12, 62, gx, PLATE + 14, 106, mat.oakDark);
    g.box(gx, PLATE + 24, 72, gx, PLATE + 26, 96, mat.oakDark);
    // Wheat-sheaf gable finial.
    g.box(gx - 1, PLATE + 36, 83, gx + 1, PLATE + 44, 85, mat.wheatGold);
  }

  // Tall Ventilated Ridge Cupola Monitor (`高耸通风气楼`) straddling the central ridge.
  const cupX0 = PLAN_MID - 30;
  const cupX1 = PLAN_MID + 30;
  const cupZ0 = 74;
  const cupZ1 = 94;
  const cupBase = PLATE + 24;
  const cupPlate = PLATE + 46;
  g.box(cupX0, cupBase, cupZ0, cupX1, cupPlate, cupZ1, mat.birch);
  g.clear(cupX0 + 3, cupBase + 2, cupZ0 + 3, cupX1 - 3, cupPlate - 2, cupZ1 - 3);
  // Corner timber posts & horizontal vent sill on cupola.
  for (const cx of [cupX0, PLAN_MID - 10, PLAN_MID + 10, cupX1]) {
    g.box(cx - 1, cupBase, cupZ0 - 1, cx + 1, cupPlate, cupZ0 + 1, mat.oakDark);
    g.box(cx - 1, cupBase, cupZ1 - 1, cx + 1, cupPlate, cupZ1 + 1, mat.oakDark);
  }
  lockRoof(g, {
    x0: cupX0,
    x1: cupX1,
    z0: cupZ0,
    z1: cupZ1,
    plate: cupPlate,
    rise: 12,
    hip: false,
    kick: 0,
    sag: 0,
    cover: mat.roofShingle,
    wall: mat.birch,
    over: 4,
  });
  // Golden wheat ridge finial on cupola peak.
  g.box(PLAN_MID - 1, cupPlate + 12, 83, PLAN_MID + 1, cupPlate + 22, 85, mat.brass);
  g.box(PLAN_MID - 4, cupPlate + 18, 84, PLAN_MID + 4, cupPlate + 19, 84, mat.wheatGold);

  // =========================================================================
  // 6. COMPUTE OCCUPIED CENTER & CARVE 18 TRUE GLASS PANES + 12 CLOTH AWNINGS/BANNERS
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    (gy - GRADE) * VS,
    (gz - occ.cz) * VS,
  ];

  const glassPanes = [];
  const clothParts = [];

  // Rear grain ledger room windows (6 panes across rear wall).
  for (const wx of [PLAN_A + 32, PLAN_A + 64, PLAN_B - 64, PLAN_B - 32]) {
    carveTimberWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 20, 6, 18, mat, glassPanes, local);
  }
  carveTimberWindow(g, 'rear', PLAN_C, PLAN_MID, FLOOR_1 + 20, 6, 18, mat, glassPanes, local);
  carveTimberWindow(g, 'rear', PLAN_C, PLAN_MID, FLOOR_1 + 42, 6, 12, mat, glassPanes, local);

  // Left & Right flank rear-office windows (4 panes: 2 per side).
  carveTimberWindow(g, 'left', PLAN_A, PLAN_C + 18, FLOOR_1 + 20, 5, 18, mat, glassPanes, local);
  carveTimberWindow(g, 'left', PLAN_A, PLAN_C + 18, FLOOR_1 + 44, 5, 12, mat, glassPanes, local);
  carveTimberWindow(g, 'right', PLAN_B, PLAN_C + 18, FLOOR_1 + 20, 5, 18, mat, glassPanes, local);
  carveTimberWindow(g, 'right', PLAN_B, PLAN_C + 18, FLOOR_1 + 44, 5, 12, mat, glassPanes, local);

  // Front interior ledger office partition windows looking into the market arcade (2 panes).
  carveTimberWindow(g, 'front', PARTITION_Z, PLAN_A + 34, FLOOR_1 + 20, 7, 16, mat, glassPanes, local);
  carveTimberWindow(g, 'front', PARTITION_Z, PLAN_B - 34, FLOOR_1 + 20, 7, 16, mat, glassPanes, local);

  // Ventilated Ridge Cupola clerestory glass windows (6 panes: 3 front + 3 rear -> total 18 glassPanes >= 14).
  for (const wx of [PLAN_MID - 20, PLAN_MID, PLAN_MID + 20]) {
    carveTimberWindow(g, 'front', cupZ1, wx, cupBase + 6, 5, 11, mat, glassPanes, local);
    carveTimberWindow(g, 'rear', cupZ0, wx, cupBase + 6, 5, 11, mat, glassPanes, local);
  }

  // 12 Cloth Parts (`clothParts >= 10`): Golden-Yellow & Cream-White Striped Stall Awnings + Farmers' Guild Banners.
  // 6 Front alternating gold & cream striped awning canopies.
  const frontAwningSpecs = [
    [PLAN_A + 14, 0xdba235],
    [PLAN_A + 28, 0xf2e8cf],
    [PLAN_A + 48, 0xdba235],
    [PLAN_B - 48, 0xf2e8cf],
    [PLAN_B - 28, 0xdba235],
    [PLAN_B - 14, 0xf2e8cf],
  ];
  for (const [ax, tint] of frontAwningSpecs) {
    clothParts.push({
      position: local(ax, PLATE - 10, PLAN_D + 4),
      size: [0.70, 1.05],
      tint,
      pin: 'top',
      amplitude: 0.06,
    });
    const halfW = Math.round(0.35 / VS);
    const barY = Math.round(PLATE - 10 + (1.05 * 0.5) / VS);
    g.box(ax - halfW, barY, PLAN_D + 3, ax + halfW, barY + 1, PLAN_D + 5, mat.beamDark ?? mat.timberDark ?? mat.timber);
  }
  // 4 Side alternating gold & cream striped stall awnings (2 left + 2 right).
  for (const [az, tint] of [[89, 0xdba235], [115, 0xf2e8cf]]) {
    const halfW = Math.round(0.35 / VS);
    const barY = Math.round(PLATE - 10 + (1.00 * 0.5) / VS);
    clothParts.push({
      position: local(PLAN_A - 4, PLATE - 10, az),
      size: [0.70, 1.00],
      tint,
      rotationY: -Math.PI * 0.5,
      pin: 'top',
      amplitude: 0.06,
    });
    g.box(PLAN_A - 5, barY, az - halfW, PLAN_A - 3, barY + 1, az + halfW, mat.beamDark ?? mat.timberDark ?? mat.timber);
    clothParts.push({
      position: local(PLAN_B + 4, PLATE - 10, az),
      size: [0.70, 1.00],
      tint,
      rotationY: Math.PI * 0.5,
      pin: 'top',
      amplitude: 0.06,
    });
    g.box(PLAN_B + 3, barY, az - halfW, PLAN_B + 5, barY + 1, az + halfW, mat.beamDark ?? mat.timberDark ?? mat.timber);
  }
  // 2 Farmers' Guild harvest banners flanking the front entry archway.
  const bHalfW = Math.round(0.29 / VS);
  const bBarY = Math.round(PLATE - 18 + (1.75 * 0.5) / VS);
  clothParts.push({
    position: local(PLAN_MID - 20, PLATE - 18, PLAN_D + 3),
    size: [0.58, 1.75],
    tint: 0xc97f24,
    pin: 'top',
    amplitude: 0.09,
  });
  g.box(PLAN_MID - 20 - bHalfW, bBarY, PLAN_D + 1, PLAN_MID - 20 + bHalfW, bBarY + 1, PLAN_D + 4, mat.beamDark ?? mat.timberDark ?? mat.timber);
  clothParts.push({
    position: local(PLAN_MID + 20, PLATE - 18, PLAN_D + 3),
    size: [0.58, 1.75],
    tint: 0xc97f24,
    pin: 'top',
    amplitude: 0.09,
  });
  g.box(PLAN_MID + 20 - bHalfW, bBarY, PLAN_D + 1, PLAN_MID + 20 + bHalfW, bBarY + 1, PLAN_D + 4, mat.beamDark ?? mat.timberDark ?? mat.timber);

  // =========================================================================
  // 7. FINALIZE V3 MASTERCRAFT HANDLE WITH EXACT BUFFER-LEVEL GRADE SHIFT
  // =========================================================================
  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: GRADE * VS,
    minY: -(GRADE * VS),
    slopeSkirt: true,
    solidFootings: true,
    scalePedestalFootings: true,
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
    groundOffsetY: 0,
  });

  shiftHandleByGrade(handle, GRADE * VS);
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.25},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.35},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.25},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0959,"y":0,"z":0.225},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0959,"y":0,"z":-0.525},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0959,"y":0,"z":0.225},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.0959,"y":0,"z":1.065},"yaw":3.1416},"contactLocal":{"position":{"x":1.0959,"y":0,"z":0.315},"yaw":3.1416},"exitLocal":{"position":{"x":1.0959,"y":0,"z":1.065},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.7828,"y":0.85,"z":0.175},"yaw":3.1416},"contactLocal":{"position":{"x":0.7828,"y":0.85,"z":-0.525},"yaw":3.1416},"exitLocal":{"position":{"x":0.7828,"y":0.85,"z":0.175},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.35]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0959,0,-0.525],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.0959,0,0.315]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.7828,0.85,-0.525]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.2376,10.1125,7.8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2211,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.9038,"z":0,"hx":2.0625,"hz":2.66,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":2.1025,"z":0,"hx":1.8638,"hz":2.66,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-0.8725,0,0],[1.1706,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.9038,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[2.1025,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.2211,"z":0,"hx":1.7452,"hz":2.66,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.7851,"z":0,"hx":2.1812,"hz":2.66,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.3485,0,0],[0.6945,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.2211,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.7851,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
