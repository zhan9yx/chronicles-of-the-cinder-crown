import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_river_wharf_depot';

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
    heightMeters: 34 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'wharf_weighing_cargo_hall',
      name: '一层过磅收货与大宗货箱堆场大厅',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR_2 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'valuables_store_shipping_counting_room',
      name: '二层贵重货品仓与河运账房',
      story: 2,
      floorY: (FLOOR_2 - FLOOR_1) * VS,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'river_wharf_depot',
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

function addWharfBeaconLantern(g, x, y, z, mat) {
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.iron);
  g.box(x - 1, y + 4, z - 1, x + 1, y + 4, z + 1, mat.iron);
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.lampGlow, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.brass);
}

function carveDepotGratedWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassPanes, local) {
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
  const g = grid(220, 190, 186, VS);

  const mat = {
    quayStone: paint('ashlar', 0x4e555b),
    quayCap: paint('ashlar', 0x6c7278),
    stone: paint('ashlar', 0x948d80),
    stoneDark: paint('ashlar', 0x797367),
    plaster: paint('plaster', 0xd1c5b0),
    trim: 0xb8af9d,
    trimDark: 0x8f8778,
    timber: 0x5c3f26,
    timberDark: 0x3f2a18,
    timberLight: 0x7d5838,
    iron: 0x2d3238,
    copper: 0x4a6e6a,
    brass: 0xcf9e3a,
    rope: 0xb5955d,
    roofSlate: 0x3a525e,
    roofRidge: 0x273942,
    floorStone: 0x76726a,
    floorWood: 0x6e4d30,
    crateWood: 0x8a643f,
    chestWood: 0x59371e,
    barrelWood: 0x634024,
    lampGlow: shadeColorHex(0xffd26e, 1.0),
  };

  const stampFront = wallFrame(g, 'front', PLAN_D);
  const stampRear = wallFrame(g, 'rear', PLAN_C);
  const stampLeft = wallFrame(g, 'left', PLAN_A);
  const stampRight = wallFrame(g, 'right', PLAN_B);

  // =========================================================================
  // 1. HEAVY RIVER-QUAY STONE PLINTH, WATERFRONT TIMBER WHARF & WAGON APRON (TO gy=0)
  // =========================================================================
  g.box(PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.quayStone);
  g.box(PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 6, PLAN_D + 5, mat.quayStone);
  g.box(PLAN_A - 4, GRADE - 2, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.quayCap);

  // Waterfront timber-planked unloading wharf deck (z = PLAN_D + 1 .. PLAN_D + 24) on solid stone/timber piers down to gy=0.
  const wharfZ1 = PLAN_D + 24;
  g.box(PLAN_A - 2, GRADE - 2, PLAN_D + 1, PLAN_B + 2, GRADE, wharfZ1, mat.floorWood);
  g.box(PLAN_A - 3, GRADE - 3, wharfZ1 - 1, PLAN_B + 3, GRADE, wharfZ1 + 1, mat.timberDark);
  for (const px of [PLAN_A + 2, PLAN_A + 34, PLAN_MID - 24, PLAN_MID, PLAN_MID + 24, PLAN_B - 34, PLAN_B - 2]) {
    g.box(px - 4, 0, PLAN_D + 1, px + 4, GRADE - 2, wharfZ1, mat.quayStone);
    g.box(px - 5, 0, wharfZ1 - 6, px + 5, 6, wharfZ1 + 1, mat.quayStone);
    g.box(px - 3, 0, wharfZ1 - 2, px + 3, GRADE - 2, wharfZ1 + 2, mat.timberDark);
  }
  // Stone mooring bollards with iron mooring rings & coiled hawser rope along river edge.
  for (const bx of [PLAN_A + 10, PLAN_MID - 32, PLAN_MID + 32, PLAN_B - 10]) {
    g.box(bx - 2, GRADE + 1, wharfZ1 - 4, bx + 2, GRADE + 7, wharfZ1, mat.quayCap);
    g.box(bx - 3, GRADE + 6, wharfZ1 - 5, bx + 3, GRADE + 8, wharfZ1 + 1, mat.quayCap);
    g.box(bx - 2, GRADE + 3, wharfZ1 - 4, bx + 2, GRADE + 4, wharfZ1, mat.iron);
    g.box(bx - 3, GRADE + 1, wharfZ1 - 5, bx + 3, GRADE + 2, wharfZ1 + 1, mat.rope);
  }
  // Twin waterfront beacon lantern posts at wharf corners.
  for (const lx of [PLAN_A + 2, PLAN_B - 2]) {
    g.box(lx - 1, GRADE + 1, wharfZ1 - 2, lx + 1, GRADE + 26, wharfZ1, mat.timberDark);
    g.box(lx - 1, GRADE + 24, wharfZ1 - 2, lx + 1, GRADE + 25, wharfZ1 + 4, mat.iron);
    addWharfBeaconLantern(g, lx, GRADE + 20, wharfZ1 + 3, mat);
  }

  // Rear overland wagon loading stone dock & ramp grounded to gy=0.
  g.box(PLAN_MID - 24, 0, PLAN_C - 16, PLAN_MID + 24, GRADE, PLAN_C - 1, mat.quayStone);
  g.box(PLAN_MID - 25, GRADE - 1, PLAN_C - 16, PLAN_MID + 25, GRADE, PLAN_C - 1, mat.quayCap);
  for (let step = 0; step < 10; step += 1) {
    const h = Math.max(2, GRADE - step);
    g.box(PLAN_MID - 20, 0, PLAN_C - 17 - step, PLAN_MID + 20, h, PLAN_C - 17 - step, mat.quayStone);
  }

  // =========================================================================
  // 2. MAIN 2-STORY MASONRY & HALF-TIMBER WAREHOUSE SHELL + FLOOR SLABS
  // =========================================================================
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_B, FLOOR_2, PLAN_D, mat.stone);
  g.box(PLAN_A, FLOOR_2 + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.plaster);

  g.clearBox(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_2 - 3, PLAN_D - 4);
  g.clearBox(PLAN_A + 4, FLOOR_2 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 2, PLAN_D - 4);

  g.box(PLAN_A + 4, FLOOR_1, PLAN_C + 4, PLAN_B - 4, FLOOR_1, PLAN_D - 4, mat.floorStone);
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood);
  for (let bx = PLAN_A + 12; bx <= PLAN_B - 12; bx += 16) {
    g.box(bx - 1, FLOOR_2 - 4, PLAN_C + 4, bx + 1, FLOOR_2 - 3, PLAN_D - 4, mat.timberDark);
    g.box(bx - 1, PLATE - 3, PLAN_C + 4, bx + 1, PLATE - 1, PLAN_D - 4, mat.timberDark);
  }

  // Heavy belt course & eaves cornice with timber corbels around all 4 facades.
  for (const by of [FLOOR_2, PLATE]) {
    g.box(PLAN_A - 2, by - 2, PLAN_C - 2, PLAN_B + 2, by + 1, PLAN_D + 2, mat.timberDark);
    g.clearBox(PLAN_A + 4, by - 2, PLAN_C + 4, PLAN_B - 4, by + 1, PLAN_D - 4);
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

  // 2F Vertical timber posts for half-timber rhythm.
  for (let tx = PLAN_A; tx <= PLAN_B; tx += 24) {
    g.box(tx - 1, FLOOR_2 + 1, PLAN_D - 1, tx + 1, PLATE - 2, PLAN_D + 2, mat.timberDark);
    g.box(tx - 1, FLOOR_2 + 1, PLAN_C - 2, tx + 1, PLATE - 2, PLAN_C + 1, mat.timberDark);
  }
  for (let tz = PLAN_C; tz <= PLAN_D; tz += 26) {
    g.box(PLAN_A - 2, FLOOR_2 + 1, tz - 1, PLAN_A + 1, PLATE - 2, tz + 1, mat.timberDark);
    g.box(PLAN_B - 1, FLOOR_2 + 1, tz - 1, PLAN_B + 2, PLATE - 2, tz + 1, mat.timberDark);
  }

  // =========================================================================
  // 3. GRADUATED STEPPED-PIER BUTTRESSES (100% SOLID TO gy=0) & DOWNSPOUTS
  // =========================================================================
  for (const bx of [PLAN_A + 10, PLAN_A + 44, PLAN_B - 44, PLAN_B - 10]) {
    steppedPier(stampFront, { center: bx, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampFront, { center: bx, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRear, { center: bx, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRear, { center: bx, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDark, trim: mat.trim });
  }
  for (const bz of [PLAN_C + 10, PLAN_C + 36, PLAN_D - 36, PLAN_D - 10]) {
    steppedPier(stampLeft, { center: bz, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampLeft, { center: bz, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRight, { center: bz, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRight, { center: bz, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDark, trim: mat.trim });
  }

  // Copper downspouts on rear & sides.
  addDownspout(g, PLAN_A + 20, PLAN_C, GRADE + 1, PLATE - 2, 'z', -1, mat);
  addDownspout(g, PLAN_B - 20, PLAN_C, GRADE + 1, PLATE - 2, 'z', -1, mat);
  addDownspout(g, PLAN_A, PLAN_C + 20, GRADE + 1, PLATE - 2, 'x', -1, mat);
  addDownspout(g, PLAN_B, PLAN_D - 20, GRADE + 1, PLATE - 2, 'x', 1, mat);

  // =========================================================================
  // 4. FRONT RIVERSIDE STONE ARCHED GATE, 2F HOIST BEAM & DOUBLE CARGO DOORS
  // =========================================================================
  g.clearBox(PLAN_MID - 12, FLOOR_1 + 1, PLAN_D - 5, PLAN_MID + 12, FLOOR_1 + 26, PLAN_D + 5);
  archRing(stampFront, {
    center: PLAN_MID,
    spring: FLOOR_1 + 24,
    radius: 13,
    thickness: 4,
    depth: 5,
    stone: mat.trim,
    joint: mat.trimDark,
    key: mat.brass,
  });
  for (let dx = -12; dx <= 12; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 144 - dx * dx)));
    g.clearBox(PLAN_MID + dx, FLOOR_1 + 24, PLAN_D - 4, PLAN_MID + dx, FLOOR_1 + 24 + dyMax, PLAN_D + 2);
  }
  // Twin riverside gate beacon lanterns.
  addWharfBeaconLantern(g, PLAN_MID - 17, FLOOR_1 + 24, PLAN_D + 3, mat);
  addWharfBeaconLantern(g, PLAN_MID + 17, FLOOR_1 + 24, PLAN_D + 3, mat);

  // 2F Double Cargo-Hoist Doors (双开吊货门) & Projecting Timber-Iron Pulley Hoist Beam.
  g.box(PLAN_MID - 11, FLOOR_2 + 2, PLAN_D - 2, PLAN_MID + 11, FLOOR_2 + 32, PLAN_D + 2, mat.trim);
  g.clearBox(PLAN_MID - 8, FLOOR_2 + 4, PLAN_D - 4, PLAN_MID + 8, FLOOR_2 + 29, PLAN_D + 3);
  // Half-open iron-strapped timber cargo doors.
  g.box(PLAN_MID - 9, FLOOR_2 + 4, PLAN_D + 1, PLAN_MID - 7, FLOOR_2 + 24, PLAN_D + 6, mat.timber);
  g.box(PLAN_MID + 7, FLOOR_2 + 4, PLAN_D + 1, PLAN_MID + 9, FLOOR_2 + 24, PLAN_D + 6, mat.timber);
  for (const hy of [FLOOR_2 + 9, FLOOR_2 + 19]) {
    g.box(PLAN_MID - 10, hy, PLAN_D + 1, PLAN_MID - 7, hy + 1, PLAN_D + 6, mat.iron);
    g.box(PLAN_MID + 7, hy, PLAN_D + 1, PLAN_MID + 10, hy + 1, PLAN_D + 6, mat.iron);
  }
  g.box(PLAN_MID - 9, FLOOR_2 + 2, PLAN_D, PLAN_MID + 9, FLOOR_2 + 4, PLAN_D + 4, mat.timberDark);

  // Projecting timber-and-iron crane hoist beam (二层外挑木铁起吊滑轮吊梁).
  g.box(PLAN_MID - 2, PLATE - 9, PLAN_D - 6, PLAN_MID + 2, PLATE - 5, PLAN_D + 20, mat.timberDark);
  g.box(PLAN_MID - 3, PLATE - 9, PLAN_D + 14, PLAN_MID + 3, PLATE - 5, PLAN_D + 20, mat.iron);
  for (let step = 0; step < 12; step += 1) {
    g.box(PLAN_MID - 1, PLATE - 20 + step, PLAN_D + 2 + step, PLAN_MID + 1, PLATE - 18 + step, PLAN_D + 3 + step, mat.timber);
  }
  for (let step = 0; step <= 9; step += 1) {
    const span = 9 - step;
    g.box(PLAN_MID - span, PLATE - 4 + step, PLAN_D - 2, PLAN_MID + span, PLATE - 4 + step, PLAN_D + 21, mat.roofSlate);
  }
  // Iron pulley wheel, hanging cargo rope & suspended timber crate sling.
  g.box(PLAN_MID - 2, PLATE - 14, PLAN_D + 15, PLAN_MID + 2, PLATE - 10, PLAN_D + 19, mat.iron);
  g.box(PLAN_MID, FLOOR_2 + 10, PLAN_D + 17, PLAN_MID, PLATE - 14, PLAN_D + 17, mat.rope);
  g.box(PLAN_MID - 2, FLOOR_2 + 6, PLAN_D + 16, PLAN_MID + 2, FLOOR_2 + 10, PLAN_D + 18, mat.iron);

  // =========================================================================
  // 5. REAR OVERLAND WAGON ARCH & CANTILEVERED RAIN CANOPY
  // =========================================================================
  g.clearBox(PLAN_MID - 12, FLOOR_1 + 1, PLAN_C - 5, PLAN_MID + 12, FLOOR_1 + 26, PLAN_C + 5);
  archRing(stampRear, {
    center: PLAN_MID,
    spring: FLOOR_1 + 24,
    radius: 13,
    thickness: 4,
    depth: 5,
    stone: mat.trim,
    joint: mat.trimDark,
    key: mat.iron,
  });
  for (let dx = -12; dx <= 12; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 144 - dx * dx)));
    g.clearBox(PLAN_MID + dx, FLOOR_1 + 24, PLAN_C - 3, PLAN_MID + dx, FLOOR_1 + 24 + dyMax, PLAN_C + 4);
  }
  // Cantilevered wagon loading rain canopy on rear facade.
  for (let dz = 1; dz <= 16; dz += 1) {
    const ry = 62 - Math.floor(dz * 0.45);
    g.box(PLAN_MID - 22, ry, PLAN_C - dz, PLAN_MID + 22, ry + 1, PLAN_C - dz, mat.roofSlate);
  }
  for (const bx of [PLAN_MID - 20, PLAN_MID - 10, PLAN_MID + 10, PLAN_MID + 20]) {
    g.box(bx - 1, 54, PLAN_C - 15, bx + 1, 55, PLAN_C - 1, mat.timber);
    for (let s = 0; s < 10; s += 1) {
      g.box(bx - 1, 44 + s, PLAN_C - 1 - s, bx + 1, 45 + s, PLAN_C - 2 - s, mat.timberDark);
    }
  }
  addWharfBeaconLantern(g, PLAN_MID - 16, FLOOR_1 + 24, PLAN_C - 3, mat);
  addWharfBeaconLantern(g, PLAN_MID + 16, FLOOR_1 + 24, PLAN_C - 3, mat);

  // =========================================================================
  // 6. REAL 2-STORY WALKABLE INTERIOR (WEIGHING HALL, CARGO CRATES, COUNTING ROOM)
  // =========================================================================
  for (const px of [76, 140]) {
    for (const pz of [68, 104]) {
      g.box(px - 2, FLOOR_1 + 1, pz - 2, px + 2, FLOOR_2 - 3, pz + 2, mat.timberDark);
      g.box(px - 2, FLOOR_2 + 1, pz - 2, px + 2, PLATE - 2, pz + 2, mat.timber);
    }
  }

  // 1F Cargo Weighing Scale Frame & Bulk Crate/Barrel Stacks.
  g.box(98, FLOOR_1 + 1, 106, 118, FLOOR_1 + 3, 118, mat.timberDark);
  g.box(107, FLOOR_1 + 3, 107, 109, FLOOR_1 + 20, 109, mat.iron);
  g.box(100, FLOOR_1 + 18, 107, 116, FLOOR_1 + 19, 109, mat.brass);
  for (const [cx, cz, ch] of [
    [PLAN_A + 8, 92, 12],
    [PLAN_A + 8, 108, 15],
    [PLAN_B - 18, 52, 14],
    [PLAN_B - 18, 86, 12],
    [PLAN_B - 18, 110, 16],
  ]) {
    g.box(cx, FLOOR_1 + 1, cz, cx + 10, FLOOR_1 + ch, cz + 10, mat.crateWood);
    g.box(cx, FLOOR_1 + 1, cz, cx + 10, FLOOR_1 + 2, cz + 10, mat.timberDark);
    g.box(cx, FLOOR_1 + ch - 1, cz, cx + 10, FLOOR_1 + ch, cz + 10, mat.timberDark);
  }
  for (const bx of [136, 148, 160]) {
    g.box(bx, FLOOR_1 + 1, PLAN_C + 10, bx + 7, FLOOR_1 + 12, PLAN_C + 17, mat.barrelWood);
    g.box(bx, FLOOR_1 + 4, PLAN_C + 10, bx + 7, FLOOR_1 + 5, PLAN_C + 17, mat.iron);
    g.box(bx, FLOOR_1 + 9, PLAN_C + 10, bx + 7, FLOOR_1 + 10, PLAN_C + 17, mat.iron);
  }

  // Interior timber staircase (1F -> 2F) in northwest bay with stairwell cutout.
  g.clearBox(46, FLOOR_2 - 3, 46, 62, FLOOR_2 + 2, 84);
  for (let step = 0; step < 26; step += 1) {
    const sy = FLOOR_1 + 1 + step * 2;
    const sz = 82 - step;
    g.box(46, FLOOR_1 + 1, sz, 60, sy, sz + 1, mat.timberDark);
    g.box(46, sy, sz, 60, sy + 1, sz + 1, mat.timberLight);
  }
  g.box(61, FLOOR_2 + 1, 46, 62, FLOOR_2 + 13, 84, mat.timber);
  g.clearBox(61, FLOOR_2 + 2, 48, 62, FLOOR_2 + 10, 82);

  // 2F River-Shipping Counting Desk & Iron-Banded High-Value Cargo Chests.
  g.box(92, FLOOR_2 + 1, 66, 124, FLOOR_2 + 12, 80, mat.timberDark);
  g.clearBox(96, FLOOR_2 + 1, 68, 120, FLOOR_2 + 9, 78);
  g.box(91, FLOOR_2 + 12, 65, 125, FLOOR_2 + 13, 81, mat.timberLight);
  for (const [cx, cz] of [[PLAN_B - 20, 62], [PLAN_B - 20, 82], [PLAN_B - 20, 102]]) {
    g.box(cx, FLOOR_2 + 1, cz, cx + 10, FLOOR_2 + 9, cz + 12, mat.chestWood);
    g.box(cx, FLOOR_2 + 4, cz, cx + 10, FLOOR_2 + 5, cz + 12, mat.iron);
    g.box(cx + 4, FLOOR_2 + 6, cz, cx + 6, FLOOR_2 + 8, cz, mat.brass);
  }

  // =========================================================================
  // 7. PITCHED RIVER-SLATE ROOF & RIDGE BEAM
  // =========================================================================
  lockRoof(g, {
    x0: PLAN_A,
    x1: PLAN_B,
    z0: PLAN_C,
    z1: PLAN_D,
    plate: PLATE,
    rise: 38,
    hip: true,
    kick: 0,
    sag: 0,
    cover: mat.roofSlate,
    wall: mat.plaster,
    over: 5,
  });
  g.box(PLAN_A + 36, PLATE + 38, 85, PLAN_B - 36, PLATE + 40, 87, mat.roofRidge);

  // =========================================================================
  // 8. COMPUTE OCCUPIED CENTER & CARVE 26 TRUE GLASS WINDOWS + 4 DORMERS + 6 BANNERS
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    gy * VS,
    (gz - occ.cz) * VS,
  ];

  const glassPanes = [];
  const clothParts = [];

  // Front windows (4 panes) + 2F hoist-door transom (1 pane).
  for (const wx of [PLAN_A + 28, PLAN_B - 28]) {
    carveDepotGratedWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 14, 7, 22, mat, glassPanes, local);
    carveDepotGratedWindow(g, 'front', PLAN_D, wx, FLOOR_2 + 10, 7, 22, mat, glassPanes, local);
  }
  glassPanes.push({
    position: local(PLAN_MID + 0.5, FLOOR_2 + 27, PLAN_D - 0.5),
    size: [14 * VS, 5 * VS],
    rotationY: 0,
    tint: 0x9ec0cc,
    opacity: 0.44,
  });

  // Rear windows (5 panes).
  for (const wx of [PLAN_A + 28, PLAN_B - 28]) {
    carveDepotGratedWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 14, 7, 22, mat, glassPanes, local);
    carveDepotGratedWindow(g, 'rear', PLAN_C, wx, FLOOR_2 + 10, 7, 22, mat, glassPanes, local);
  }
  carveDepotGratedWindow(g, 'rear', PLAN_C, PLAN_MID, FLOOR_2 + 10, 8, 22, mat, glassPanes, local);

  // Left & right flank 3-bay recessed iron-barred windows (12 panes).
  for (const wz of [PLAN_C + 22, 86, PLAN_D - 22]) {
    carveDepotGratedWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 14, 7, 22, mat, glassPanes, local);
    carveDepotGratedWindow(g, 'left', PLAN_A, wz, FLOOR_2 + 10, 7, 22, mat, glassPanes, local);
    carveDepotGratedWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 14, 7, 22, mat, glassPanes, local);
    carveDepotGratedWindow(g, 'right', PLAN_B, wz, FLOOR_2 + 10, 7, 22, mat, glassPanes, local);
  }

  // 4 Pitched Roof Skylight Dormers (2 front + 2 rear -> total 26 glassPanes >= 18).
  addRoofDormer(g, PLAN_A + 30, PLAN_D - 10, PLATE + 8, 1, mat, glassPanes, local);
  addRoofDormer(g, PLAN_B - 30, PLAN_D - 10, PLATE + 8, 1, mat, glassPanes, local);
  addRoofDormer(g, PLAN_A + 30, PLAN_C + 10, PLATE + 8, -1, mat, glassPanes, local);
  addRoofDormer(g, PLAN_B - 30, PLAN_C + 10, PLATE + 8, -1, mat, glassPanes, local);

  // 6 Canal & River Shipping Guild Banners (`clothParts >= 6`).
  for (const [bx, tint] of [
    [PLAN_A + 10, 0x26596e],
    [PLAN_MID - 24, 0xc9962c],
    [PLAN_MID + 24, 0xc9962c],
    [PLAN_B - 10, 0x26596e],
  ]) {
    clothParts.push({
      position: local(bx, FLOOR_2 + 24, PLAN_D + 5),
      size: [0.68, 2.0],
      tint,
      pin: 'top',
      amplitude: 0.07,
    });
  }
  for (const bx of [PLAN_MID - 20, PLAN_MID + 20]) {
    clothParts.push({
      position: local(bx, FLOOR_2 + 22, PLAN_C - 5),
      size: [0.65, 1.9],
      tint: 0x9e3424,
      rotationY: Math.PI,
      pin: 'top',
      amplitude: 0.07,
    });
  }

  // =========================================================================
  // 9. FINALIZE V3 MASTERCRAFT HANDLE WITH GRADE SHIFT & METADATA
  // =========================================================================
  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: GRADE * VS,
    minY: 0,
    slopeSkirt: true,
    solidFootings: true,
    wharfPierFootings: true,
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

  // Assign canonical semantic materials to slot-1 voxels (zero geometry/RGB change)
  if (g?.cells && g._matIndexByKey && Array.isArray(g.materialKeys)) {
    const _pal = [
      [0x4e555b, 'stone'], [0x6c7278, 'stone'], [0x948d80, 'ashlar'], [0x797367, 'ashlar'], [0x76726a, 'stone'],
      [0xd1c5b0, 'plaster'], [0xb8af9d, 'ashlar'], [0x8f8778, 'ashlar'],
      [0x5c3f26, 'timber'], [0x3f2a18, 'timber'], [0x7d5838, 'timber'], [0x6e4d30, 'timber'],
      [0x8a643f, 'timber'], [0x59371e, 'timber'], [0x634024, 'timber'],
      [0x2d3238, 'iron'], [0x4a6e6a, 'metal'], [0xcf9e3a, 'brass'],
      [0xb5955d, 'fabric'],
      [0x3a525e, 'tile'], [0x273942, 'tile'],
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
        let best = 'stone', bestD = 1e12;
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

  // Rebased to minY = 0.0m (no negative grade shift)
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.75},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.85},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.75},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0303,"y":0,"z":0},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0303,"y":0,"z":-0.75},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0303,"y":0,"z":0},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.0303,"y":0,"z":1.2},"yaw":3.1416},"contactLocal":{"position":{"x":1.0303,"y":0,"z":0.45},"yaw":3.1416},"exitLocal":{"position":{"x":1.0303,"y":0,"z":1.2},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0303,"y":0,"z":-0.2},"yaw":3.1416},"contactLocal":{"position":{"x":1.0303,"y":0,"z":-0.9},"yaw":3.1416},"exitLocal":{"position":{"x":1.0303,"y":0,"z":-0.2},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":4.65},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":3.8},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":4.65},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.85]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0303,0,-0.75],"domain":"carpentry"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.0303,0,0.45]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0303,0,-0.9],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,3.8]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.6126,10.675,10.8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.0881,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.7898,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.0881,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-1.7898,"z":0,"hx":1.939,"hz":3.8,"floorY":0,"ceiling":3.1},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":1.979,"z":0,"hx":1.7498,"hz":3.8,"floorY":0,"ceiling":3.1},{"roomId":"f1_rigging_loft","floorId":1,"kind":"storage","x":-1.7898,"z":0,"hx":1.939,"hz":3.8,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_clerk_office","floorId":1,"kind":"bedroom","x":1.979,"z":0,"hx":1.7498,"hz":3.8,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-0.8203,0,0],[1.1041,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_rigging_loft","to":"f1_clerk_office","points":[[-0.8203,3.25,0],[1.1041,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_loading_bay","to":"f1_rigging_loft"}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-1.7898,0,0]},{"id":"target_f0_cargo_store","kind":"room","at":[1.979,0,0]},{"id":"target_f1_rigging_loft","kind":"room","at":[-1.7898,3.25,0]},{"id":"target_f1_clerk_office","kind":"room","at":[1.979,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-2.0881,"z":0,"hx":1.6407,"hz":3.8,"floorY":0,"ceiling":3.1},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":1.6807,"z":0,"hx":2.0482,"hz":3.8,"floorY":0,"ceiling":3.1},{"roomId":"f1_rigging_loft","floorId":1,"kind":"storage","x":-2.0881,"z":0,"hx":1.6407,"hz":3.8,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_clerk_office","floorId":1,"kind":"bedroom","x":1.6807,"z":0,"hx":2.0482,"hz":3.8,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-1.2677,0,0],[0.6566,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_rigging_loft","to":"f1_clerk_office","points":[[-1.2677,3.25,0],[0.6566,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_loading_bay","to":"f1_rigging_loft"}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-2.0881,0,0]},{"id":"target_f0_cargo_store","kind":"room","at":[1.6807,0,0]},{"id":"target_f1_rigging_loft","kind":"room","at":[-2.0881,3.25,0]},{"id":"target_f1_clerk_office","kind":"room","at":[1.6807,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
