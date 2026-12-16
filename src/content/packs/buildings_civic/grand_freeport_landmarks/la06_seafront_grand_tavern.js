import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_fpt_seafront_grand_tavern';

const VS = 5 / 64; // 0.078125m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const FLOOR_2 = 54; // +3.125m
const FLOOR_3 = 94; // +6.25m
const PLATE = 134; // +9.375m

const PLAN_A = 40;
const PLAN_B = 192;
const PLAN_C = 36;
const PLAN_D = 136;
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
    (FLOOR_2 - FLOOR_1) * VS,
    (FLOOR_3 - FLOOR_2) * VS,
    (PLATE - FLOOR_3) * VS,
  ]),
  door: Object.freeze({
    face: 'front',
    x: PLAN_MID - 20,
    y: GRADE,
    z: PLAN_D,
    widthMeters: 18 * VS,
    heightMeters: 28 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'harbor_bustling_bar_hall',
      name: '一层海港喧闹吧台与大堂',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR_2 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'seafront_booth_dining_gallery',
      name: '二层海景包厢与卡座雅厅',
      story: 2,
      floorY: (FLOOR_2 - FLOOR_1) * VS,
      ceilingY: (FLOOR_3 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'captains_sea_view_terrace_loft',
      name: '三层船长观海露台阁',
      story: 3,
      floorY: (FLOOR_3 - FLOOR_1) * VS,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'seafront_grand_tavern',
  category: 'complex',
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

function addHarborLantern(g, x, y, z, mat) {
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.iron);
  g.box(x - 1, y + 4, z - 1, x + 1, y + 4, z + 1, mat.iron);
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.lampGlow, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.brass);
}

function carveMullionedWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassPanes, local) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const zMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clear(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    // Timber-and-stone recessed surround, sill corbels and lintel hood.
    g.box(centerAlong - halfW - 2, y0 - 2, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.trim);
    g.box(centerAlong - halfW - 1, y0 - 3, wallCoord, centerAlong - halfW + 1, y0 - 2, wallCoord + out * 2, mat.timberDark);
    g.box(centerAlong + halfW - 1, y0 - 3, wallCoord, centerAlong + halfW + 1, y0 - 2, wallCoord + out * 2, mat.timberDark);

    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.timber);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.timber);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 2, wallCoord + out * 3, mat.timberDark);

    // Mullion & transom crossbars.
    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.timberDark);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.52), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.52), barZ, mat.timberDark);

    const gz = wallCoord - out * 2;
    glassPanes.push({
      position: local(centerAlong + 0.5, y0 + height * 0.5, gz + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'front' ? 0 : Math.PI,
      tint: 0xa6cad6,
      opacity: 0.42,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const xMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clear(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 2, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.trim);
    g.box(wallCoord, y0 - 3, centerAlong - halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong - halfW + 1, mat.timberDark);
    g.box(wallCoord, y0 - 3, centerAlong + halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong + halfW + 1, mat.timberDark);

    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.timber);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.timber);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 3, y1 + 2, centerAlong + halfW + 2, mat.timberDark);

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.timberDark);
    g.box(barX, y0 + Math.floor(height * 0.52), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.52), centerAlong + halfW - 1, mat.timberDark);

    const gx = wallCoord - out * 2;
    glassPanes.push({
      position: local(gx + 0.5, y0 + height * 0.5, centerAlong + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5,
      tint: 0xa6cad6,
      opacity: 0.42,
    });
  }
}

function addTiledDormer(g, cx, zFace, baseY, outSign, mat, glassPanes, local) {
  const halfW = 6;
  const h = 13;
  const depth = 11;
  const zBack = zFace - outSign * depth;
  const z0 = Math.min(zFace, zBack);
  const z1 = Math.max(zFace, zBack);

  g.box(cx - halfW, baseY, z0, cx + halfW, baseY + h, z1, mat.plaster);
  g.clear(cx - halfW + 2, baseY + 2, z0 + 1, cx + halfW - 2, baseY + h - 2, z1 - 1);
  g.clear(cx - halfW + 2, baseY + 2, zFace - outSign * 2, cx + halfW - 2, baseY + h - 2, zFace + outSign);

  g.box(cx - halfW - 1, baseY, zFace, cx + halfW + 1, baseY + 1, zFace + outSign * 2, mat.timberDark);
  g.box(cx, baseY + 2, zFace, cx, baseY + h - 2, zFace, mat.timberDark);
  for (let step = 0; step <= halfW + 2; step += 1) {
    const ry = baseY + h + step;
    const span = halfW + 2 - step;
    g.box(cx - span, ry, z0 - 1, cx + span, ry, z1 + 1, mat.roofTile);
    g.box(cx - span, ry, zFace + outSign, cx + span, ry, zFace + outSign * 2, mat.timberDark);
  }

  glassPanes.push({
    position: local(cx + 0.5, baseY + h * 0.5, zFace - outSign + 0.5),
    size: [(halfW * 2 - 4) * VS, (h - 4) * VS],
    rotationY: outSign > 0 ? 0 : Math.PI,
    tint: 0xa6cad6,
    opacity: 0.42,
  });
}

function addDownspout(g, x, z, y0, y1, outSign, mat) {
  const pz = z + outSign * 2;
  g.box(x - 1, y0, pz, x, y1, pz + outSign, mat.copper);
  g.box(x - 2, y1 - 2, z + outSign, x + 1, y1 + 1, pz + outSign * 2, mat.copper);
  for (let by = y0 + 16; by < y1 - 6; by += 24) {
    g.box(x - 2, by, z + outSign, x + 1, by + 1, pz + outSign, mat.iron);
  }
  g.box(x - 1, y0, pz, x, y0 + 3, pz + outSign * 3, mat.copper);
}

export function build(id = entryId, ctx = {}) {
  const g = grid(232, 200, 186, VS);

  const mat = {
    reefPlinth: paint('ashlar', 0x525a60),
    reefCap: paint('ashlar', 0x70787e),
    stone: paint('ashlar', 0x9c9282),
    stoneDark: paint('ashlar', 0x7e7668),
    plaster: paint('plaster', 0xd6c8b0),
    trim: 0xc2b6a0,
    trimDark: 0x948976,
    brick: 0x874536,
    brickDark: 0x6b3326,
    timber: 0x614128,
    timberDark: 0x452d1a,
    timberLight: 0x7d5838,
    iron: 0x2c3138,
    copper: 0x486d68,
    brass: 0xd4a438,
    roofTile: 0x8f432e,
    roofRidge: 0x662e1e,
    floorStone: 0x7a756c,
    floorWood: 0x735032,
    tableWood: 0x875f3b,
    barrelWood: 0x664023,
    lampGlow: shadeColorHex(0xffd270, 1.0),
  };

  const stampFront = wallFrame(g, 'front', PLAN_D);
  const stampRear = wallFrame(g, 'rear', PLAN_C);
  const stampLeft = wallFrame(g, 'left', PLAN_A);
  const stampRight = wallFrame(g, 'right', PLAN_B);

  // =========================================================================
  // 1. MOISTURE-PROOF REEF-STONE CAISSON PLINTH & HARBOR TERRACE (SOLID TO gy=0)
  // =========================================================================
  g.box(PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.reefPlinth);
  g.box(PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 6, PLAN_D + 5, mat.reefPlinth);
  g.box(PLAN_A - 4, GRADE - 2, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.reefCap);

  // Seafront timber-planked terrace supported by solid reef-stone piers down to gy=0.
  const terrZ1 = PLAN_D + 22;
  g.box(PLAN_A - 2, GRADE - 2, PLAN_D + 1, PLAN_B + 2, GRADE, terrZ1, mat.floorWood);
  g.box(PLAN_A - 3, GRADE - 3, terrZ1 - 1, PLAN_B + 3, GRADE, terrZ1 + 1, mat.timberDark);
  // Solid harbor terrace stone piers grounded to gy=0.
  for (const px of [PLAN_A + 2, PLAN_A + 34, PLAN_MID - 24, PLAN_MID, PLAN_MID + 24, PLAN_B - 34, PLAN_B - 2]) {
    g.box(px - 4, 0, PLAN_D + 2, px + 4, GRADE - 2, terrZ1, mat.reefPlinth);
    g.box(px - 5, 0, terrZ1 - 6, px + 5, 6, terrZ1 + 1, mat.reefPlinth);
    g.box(px - 4, GRADE - 3, terrZ1 - 5, px + 4, GRADE - 2, terrZ1 + 1, mat.reefCap);
  }
  // Front harbor entry stone steps grounded to gy=0.
  for (let step = 0; step < 8; step += 1) {
    const sy = Math.max(2, GRADE - step * 2);
    g.box(PLAN_MID - 24, 0, terrZ1 + 1 + step, PLAN_MID + 24, sy, terrZ1 + 1 + step, mat.reefPlinth);
    g.box(PLAN_MID - 24, sy, terrZ1 + 1 + step, PLAN_MID + 24, sy, terrZ1 + 1 + step, mat.reefCap);
  }
  // Seafront terrace perimeter balustrade (leaving central harbor entry open).
  for (const [rx0, rx1] of [[PLAN_A - 2, PLAN_MID - 26], [PLAN_MID + 26, PLAN_B + 2]]) {
    g.box(rx0, GRADE + 1, terrZ1 - 1, rx1, GRADE + 2, terrZ1, mat.timberDark);
    g.box(rx0, GRADE + 11, terrZ1 - 1, rx1, GRADE + 12, terrZ1, mat.timber);
    for (let bx = rx0 + 2; bx <= rx1 - 2; bx += 5) {
      g.box(bx, GRADE + 2, terrZ1 - 1, bx + 1, GRADE + 11, terrZ1, mat.timberDark);
    }
  }

  // Rear kitchen supply stone landing grounded to gy=0.
  g.box(PLAN_MID - 18, 0, PLAN_C - 14, PLAN_MID + 18, GRADE, PLAN_C - 1, mat.reefPlinth);
  g.box(PLAN_MID - 19, GRADE - 1, PLAN_C - 14, PLAN_MID + 19, GRADE, PLAN_C - 1, mat.reefCap);

  // =========================================================================
  // 2. MAIN 3-STORY SHELL (STONE 1F + HALF-TIMBERED PLASTER 2F/3F) & FLOOR SLABS
  // =========================================================================
  // 1F cut-stone walls (gy = 15..54).
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_B, FLOOR_2, PLAN_D, mat.stone);
  // 2F & 3F warm maritime plaster walls (gy = 55..134).
  g.box(PLAN_A, FLOOR_2 + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.plaster);

  // Hollow 1F, 2F, and 3F interiors.
  g.clear(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_2 - 3, PLAN_D - 4);
  g.clear(PLAN_A + 4, FLOOR_2 + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_3 - 3, PLAN_D - 4);
  g.clear(PLAN_A + 4, FLOOR_3 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 2, PLAN_D - 4);

  // Interior floors & exposed ceiling joists.
  g.box(PLAN_A + 4, FLOOR_1, PLAN_C + 4, PLAN_B - 4, FLOOR_1, PLAN_D - 4, mat.floorStone);
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood);
  g.box(PLAN_A + 4, FLOOR_3 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_3, PLAN_D - 4, mat.floorWood);
  for (let bx = PLAN_A + 14; bx <= PLAN_B - 14; bx += 18) {
    g.box(bx - 1, FLOOR_2 - 4, PLAN_C + 4, bx + 1, FLOOR_2 - 3, PLAN_D - 4, mat.timberDark);
    g.box(bx - 1, FLOOR_3 - 4, PLAN_C + 4, bx + 1, FLOOR_3 - 3, PLAN_D - 4, mat.timberDark);
    g.box(bx - 1, PLATE - 3, PLAN_C + 4, bx + 1, PLATE - 1, PLAN_D - 4, mat.timberDark);
  }

  // Belt courses & half-timber framing bands around all 4 facades.
  for (const by of [FLOOR_2, FLOOR_3, PLATE]) {
    g.box(PLAN_A - 2, by - 2, PLAN_C - 2, PLAN_B + 2, by + 1, PLAN_D + 2, mat.timberDark);
    g.clear(PLAN_A + 4, by - 2, PLAN_C + 4, PLAN_B - 4, by + 1, PLAN_D - 4);
  }
  // Restore interior floors inside belt-course clear.
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood);
  g.box(PLAN_A + 4, FLOOR_3 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_3, PLAN_D - 4, mat.floorWood);

  // Vertical half-timber studs & corner posts on 2F & 3F for strong facade relief.
  for (let tx = PLAN_A; tx <= PLAN_B; tx += 19) {
    g.box(tx - 1, FLOOR_2 + 1, PLAN_D - 1, tx + 1, PLATE - 2, PLAN_D + 2, mat.timber);
    g.box(tx - 1, FLOOR_2 + 1, PLAN_C - 2, tx + 1, PLATE - 2, PLAN_C + 1, mat.timber);
  }
  for (let tz = PLAN_C; tz <= PLAN_D; tz += 20) {
    g.box(PLAN_A - 2, FLOOR_2 + 1, tz - 1, PLAN_A + 1, PLATE - 2, tz + 1, mat.timber);
    g.box(PLAN_B - 1, FLOOR_2 + 1, tz - 1, PLAN_B + 2, PLATE - 2, tz + 1, mat.timber);
  }
  // Eaves timber corbels under roof plate.
  for (let cx = PLAN_A + 6; cx <= PLAN_B - 6; cx += 10) {
    g.box(cx - 1, PLATE - 5, PLAN_D + 1, cx + 1, PLATE - 2, PLAN_D + 4, mat.timberDark);
    g.box(cx - 1, PLATE - 5, PLAN_C - 4, cx + 1, PLATE - 2, PLAN_C - 1, mat.timberDark);
  }
  for (let cz = PLAN_C + 6; cz <= PLAN_D - 6; cz += 10) {
    g.box(PLAN_A - 4, PLATE - 5, cz - 1, PLAN_A - 1, PLATE - 2, cz + 1, mat.timberDark);
    g.box(PLAN_B + 1, PLATE - 5, cz - 1, PLAN_B + 4, PLATE - 2, cz + 1, mat.timberDark);
  }

  // =========================================================================
  // 3. GRADUATED STEPPED-PIER BUTTRESSES (100% SOLID TO gy=0)
  // =========================================================================
  for (const bx of [PLAN_A + 10, PLAN_A + 48, PLAN_B - 48, PLAN_B - 10]) {
    steppedPier(stampRear, { center: bx, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRear, { center: bx, base: FLOOR_2 + 1, spring: FLOOR_3 - 2, half: 3, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRear, { center: bx, base: FLOOR_3 + 1, spring: PLATE - 3, half: 2, stone: mat.stoneDark, trim: mat.trim });
  }
  for (const bz of [PLAN_C + 10, PLAN_C + 36, PLAN_D - 36, PLAN_D - 10]) {
    steppedPier(stampLeft, { center: bz, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampLeft, { center: bz, base: FLOOR_2 + 1, spring: FLOOR_3 - 2, half: 3, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampLeft, { center: bz, base: FLOOR_3 + 1, spring: PLATE - 3, half: 2, stone: mat.stoneDark, trim: mat.trim });
  }
  for (const bz of [PLAN_C + 10, PLAN_D - 10]) {
    steppedPier(stampRight, { center: bz, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRight, { center: bz, base: FLOOR_2 + 1, spring: FLOOR_3 - 2, half: 3, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRight, { center: bz, base: FLOOR_3 + 1, spring: PLATE - 3, half: 2, stone: mat.stoneDark, trim: mat.trim });
  }

  // =========================================================================
  // 4. FRONT WIDE TWIN-ARCH PORTICO, 2F/3F SEAFRONT GALLERIES & GOBLET SIGN
  // =========================================================================
  // Twin grand arched tavern entrances on 1F.
  for (const ax of [PLAN_MID - 20, PLAN_MID + 20]) {
    g.clear(ax - 9, FLOOR_1 + 1, PLAN_D - 5, ax + 9, FLOOR_1 + 22, PLAN_D + 5);
    archRing(stampFront, {
      center: ax,
      spring: FLOOR_1 + 20,
      radius: 10,
      thickness: 3,
      depth: 5,
      stone: mat.trim,
      joint: mat.trimDark,
      key: mat.brass,
    });
    for (let dx = -9; dx <= 9; dx += 1) {
      const dyMax = Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)));
      g.clear(ax + dx, FLOOR_1 + 20, PLAN_D - 4, ax + dx, FLOOR_1 + 20 + dyMax, PLAN_D + 2);
    }
  }
  // Central stone pier between the twin arches grounded to gy=0.
  steppedPier(stampFront, { center: PLAN_MID, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });

  // 2F & 3F cantilevered harbor-facing wooden galleries with timber posts & lattice balustrades.
  const galX0 = PLAN_A + 10;
  const galX1 = PLAN_B - 10;
  const galZ1 = PLAN_D + 16;

  // 1F terrace timber columns supporting the 2F & 3F galleries.
  const galPosts = [galX0 + 2, PLAN_MID - 36, PLAN_MID - 12, PLAN_MID + 12, PLAN_MID + 36, galX1 - 2];
  for (const gx of galPosts) {
    // 1F column on stone plinth.
    g.box(gx - 2, FLOOR_1 + 1, galZ1 - 3, gx + 2, FLOOR_1 + 5, galZ1, mat.reefCap);
    g.box(gx - 1, FLOOR_1 + 5, galZ1 - 2, gx + 1, FLOOR_2 - 2, galZ1 - 1, mat.timberDark);
    // 2F gallery column & diagonal knee braces.
    g.box(gx - 1, FLOOR_2 + 1, galZ1 - 2, gx + 1, FLOOR_3 - 2, galZ1 - 1, mat.timber);
    // 3F gallery column up to gallery roof eave.
    g.box(gx - 1, FLOOR_3 + 1, galZ1 - 2, gx + 1, PLATE - 2, galZ1 - 1, mat.timber);
    // Transverse tie beams & knee braces back to main facade.
    for (const fy of [FLOOR_2, FLOOR_3, PLATE]) {
      g.box(gx - 1, fy - 3, PLAN_D + 1, gx + 1, fy - 1, galZ1, mat.timberDark);
      for (let s = 0; s < 7; s += 1) {
        g.box(gx - 1, fy - 10 + s, PLAN_D + 1 + s, gx + 1, fy - 9 + s, PLAN_D + 2 + s, mat.timber);
      }
    }
  }

  // 2F & 3F gallery decks, lattice balustrades & hanging harbor lanterns.
  for (const fy of [FLOOR_2, FLOOR_3]) {
    g.box(galX0, fy - 2, PLAN_D + 1, galX1, fy, galZ1, mat.floorWood);
    g.box(galX0 - 1, fy - 2, galZ1 - 1, galX1 + 1, fy, galZ1 + 1, mat.timberDark);
    // Decorative lattice railing (花格栏杆).
    g.box(galX0, fy + 1, galZ1 - 1, galX1, fy + 2, galZ1, mat.timberDark);
    g.box(galX0, fy + 11, galZ1 - 1, galX1, fy + 12, galZ1, mat.timberLight);
    for (let rx = galX0 + 4; rx <= galX1 - 4; rx += 5) {
      g.box(rx, fy + 2, galZ1 - 1, rx, fy + 11, galZ1, mat.timber);
      // Cross-lattice diamond bars between balusters.
      if (rx + 4 <= galX1 - 4) {
        g.box(rx + 2, fy + 6, galZ1 - 1, rx + 3, fy + 7, galZ1, mat.timberLight);
      }
    }
    // Side returns of gallery railing.
    for (const sx of [galX0, galX1]) {
      g.box(sx, fy + 1, PLAN_D + 1, sx + 1, fy + 2, galZ1, mat.timberDark);
      g.box(sx, fy + 11, PLAN_D + 1, sx + 1, fy + 12, galZ1, mat.timberLight);
      for (let rz = PLAN_D + 4; rz <= galZ1 - 3; rz += 4) {
        g.box(sx, fy + 2, rz, sx + 1, fy + 11, rz, mat.timber);
      }
    }
  }

  // Sloped tiled gallery roof hood above 3F balcony.
  for (let dz = 1; dz <= 17; dz += 1) {
    const ry = PLATE + 4 - Math.floor(dz * 0.42);
    g.box(galX0 - 2, ry, PLAN_D + dz, galX1 + 2, ry + 1, PLAN_D + dz, mat.roofTile);
  }
  g.box(galX0 - 2, PLATE - 4, galZ1 + 1, galX1 + 2, PLATE - 2, galZ1 + 2, mat.timberDark);

  // Warm harbor lanterns (`emissive_lamp`) on 1F portico & 2F/3F galleries.
  for (const lx of [PLAN_MID - 36, PLAN_MID, PLAN_MID + 36]) {
    addHarborLantern(g, lx, FLOOR_2 - 7, galZ1 - 1, mat);
    addHarborLantern(g, lx, FLOOR_3 - 7, galZ1 - 1, mat);
    addHarborLantern(g, lx, PLATE - 8, galZ1 - 1, mat);
  }

  // Projecting Wrought-Iron Tavern Goblet Sign Bracket (悬挑酒杯招牌铁艺吊架).
  const signX = PLAN_B - 14;
  const signY = FLOOR_2 + 24;
  g.box(signX - 1, signY - 4, PLAN_D + 1, signX + 1, signY + 8, PLAN_D + 3, mat.iron);
  g.box(signX, signY + 6, PLAN_D + 2, signX, signY + 7, PLAN_D + 24, mat.iron);
  for (let s = 0; s < 10; s += 1) {
    g.box(signX, signY - 3 + s, PLAN_D + 3 + s, signX, signY - 2 + s, PLAN_D + 3 + s, mat.iron);
  }
  // Hanging chains + oak signboard + brass goblet emblem.
  g.box(signX, signY + 2, PLAN_D + 12, signX, signY + 6, PLAN_D + 12, mat.iron);
  g.box(signX, signY + 2, PLAN_D + 22, signX, signY + 6, PLAN_D + 22, mat.iron);
  g.box(signX - 1, signY - 12, PLAN_D + 10, signX + 1, signY + 2, PLAN_D + 24, mat.timberDark);
  g.box(signX - 1, signY - 10, PLAN_D + 12, signX + 1, signY, PLAN_D + 22, mat.timberLight);
  // Brass goblet silhouette on both faces of signboard.
  g.box(signX - 2, signY - 4, PLAN_D + 15, signX + 2, signY - 1, PLAN_D + 19, mat.brass);
  g.box(signX - 2, signY - 8, PLAN_D + 17, signX + 2, signY - 4, PLAN_D + 17, mat.brass);
  g.box(signX - 2, signY - 9, PLAN_D + 15, signX + 2, signY - 8, PLAN_D + 19, mat.brass);

  // =========================================================================
  // 5. REAR KITCHEN SUPPLY ARCH, DOWNSPOUTS & RIGHT-FLANK HOLLOW BRICK CHIMNEY
  // =========================================================================
  g.clear(PLAN_MID - 9, FLOOR_1 + 1, PLAN_C - 5, PLAN_MID + 9, FLOOR_1 + 22, PLAN_C + 5);
  archRing(stampRear, {
    center: PLAN_MID,
    spring: FLOOR_1 + 20,
    radius: 10,
    thickness: 3,
    depth: 5,
    stone: mat.trim,
    joint: mat.trimDark,
    key: mat.iron,
  });
  for (let dx = -9; dx <= 9; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)));
    g.clear(PLAN_MID + dx, FLOOR_1 + 20, PLAN_C - 3, PLAN_MID + dx, FLOOR_1 + 20 + dyMax, PLAN_C + 4);
  }
  addHarborLantern(g, PLAN_MID - 14, FLOOR_1 + 20, PLAN_C - 3, mat);
  addHarborLantern(g, PLAN_MID + 14, FLOOR_1 + 20, PLAN_C - 3, mat);

  // Rear copper downspouts.
  addDownspout(g, PLAN_A + 22, PLAN_C, GRADE + 1, PLATE - 2, -1, mat);
  addDownspout(g, PLAN_B - 22, PLAN_C, GRADE + 1, PLATE - 2, -1, mat);

  // Large Right-Flank Brick Fireplace Chimney with TRUE HOLLOW FLUE (NO fireball / NO fake smoke!).
  const chimZ0 = 78;
  const chimZ1 = 94;
  g.box(PLAN_B - 6, 0, chimZ0, PLAN_B + 5, 182, chimZ1, mat.brick);
  g.box(PLAN_B + 5, 0, chimZ0 + 1, PLAN_B + 8, 56, chimZ1 - 1, mat.reefPlinth);
  g.box(PLAN_B + 5, 56, chimZ0 + 1, PLAN_B + 8, 58, chimZ1 - 1, mat.trim);
  g.box(PLAN_B + 4, 59, chimZ0 + 2, PLAN_B + 6, 134, chimZ1 - 2, mat.brickDark);
  g.box(PLAN_B - 7, 178, chimZ0 - 1, PLAN_B + 6, 182, chimZ1 + 1, mat.trim);
  // Continuous open hollow flue shaft cleanly through all 3 stories & roof to top.
  g.clear(PLAN_B - 3, FLOOR_1 + 12, chimZ0 + 4, PLAN_B + 1, 185, chimZ1 - 4);
  // 1F clean masonry fireplace hearth firebox (empty & authentic, zero static fire/smoke).
  g.clear(PLAN_B - 7, FLOOR_1 + 1, chimZ0 + 3, PLAN_B - 1, FLOOR_1 + 14, chimZ1 - 3);
  g.box(PLAN_B - 7, FLOOR_1 + 15, chimZ0 + 1, PLAN_B - 5, FLOOR_1 + 18, chimZ1 - 1, mat.trim);
  // Iron chimney rain hood on 4 corner posts.
  for (const px of [PLAN_B - 4, PLAN_B + 2]) {
    for (const pz of [chimZ0 + 3, chimZ1 - 3]) {
      g.box(px, 183, pz, px, 186, pz, mat.iron);
    }
  }
  g.box(PLAN_B - 5, 186, chimZ0 + 2, PLAN_B + 3, 187, chimZ1 - 2, mat.iron);

  // =========================================================================
  // 6. REAL 3-STORY WALKABLE INTERIOR (BAR, BOOTHS, CAPTAIN'S LOFT & STAIRS)
  // =========================================================================
  // Heavy timber support columns across all 3 stories.
  for (const px of [82, 150]) {
    for (const pz of [68, 104]) {
      g.box(px - 2, FLOOR_1 + 1, pz - 2, px + 2, FLOOR_2 - 3, pz + 2, mat.timberDark);
      g.box(px - 2, FLOOR_2 + 1, pz - 2, px + 2, FLOOR_3 - 3, pz + 2, mat.timber);
      g.box(px - 2, FLOOR_3 + 1, pz - 2, px + 2, PLATE - 2, pz + 2, mat.timber);
    }
  }

  // 1F Bustling Harbor Bar Counter, Ale Kegs & Dining Tables.
  g.box(88, FLOOR_1 + 1, 74, 144, FLOOR_1 + 12, 80, mat.timberDark);
  g.box(87, FLOOR_1 + 12, 73, 145, FLOOR_1 + 13, 81, mat.tableWood);
  // Ale barrels stacked behind bar.
  for (const bx of [96, 108, 120, 132]) {
    g.box(bx, FLOOR_1 + 1, 60, bx + 6, FLOOR_1 + 10, 66, mat.barrelWood);
    g.box(bx, FLOOR_1 + 3, 60, bx + 6, FLOOR_1 + 4, 66, mat.iron);
    g.box(bx, FLOOR_1 + 8, 60, bx + 6, FLOOR_1 + 9, 66, mat.iron);
  }
  // 1F Tavern Tables.
  for (const [tx, tz] of [[92, 108], [130, 108]]) {
    g.box(tx, FLOOR_1 + 1, tz, tx + 14, FLOOR_1 + 9, tz + 8, mat.timberDark);
    g.clear(tx + 2, FLOOR_1 + 1, tz + 1, tx + 12, FLOOR_1 + 7, tz + 7);
    g.box(tx - 1, FLOOR_1 + 9, tz - 1, tx + 15, FLOOR_1 + 10, tz + 9, mat.tableWood);
  }

  // 2F Seafront Private Booths & Dining Tables.
  for (const bz of [56, 86]) {
    g.box(PLAN_A + 5, FLOOR_2 + 1, bz, PLAN_A + 28, FLOOR_2 + 14, bz + 2, mat.timber);
    g.box(PLAN_B - 28, FLOOR_2 + 1, bz, PLAN_B - 5, FLOOR_2 + 14, bz + 2, mat.timber);
  }
  for (const tx of [96, 124]) {
    g.box(tx, FLOOR_2 + 1, 96, tx + 14, FLOOR_2 + 9, 106, mat.tableWood);
    g.clear(tx + 2, FLOOR_2 + 1, 97, tx + 12, FLOOR_2 + 7, 105);
  }

  // 3F Captain's Sea-View Banquet Table & Chart Stand.
  g.box(94, FLOOR_3 + 1, 78, 138, FLOOR_3 + 10, 94, mat.timberDark);
  g.clear(98, FLOOR_3 + 1, 80, 134, FLOOR_3 + 8, 92);
  g.box(93, FLOOR_3 + 10, 77, 139, FLOOR_3 + 11, 95, mat.tableWood);

  // Continuous Timber Staircases (1F->2F and 2F->3F) in northwest bay with clean stairwell cutouts.
  g.clear(48, FLOOR_2 - 3, 46, 62, FLOOR_2 + 2, 76);
  g.clear(48, FLOOR_3 - 3, 46, 62, FLOOR_3 + 2, 76);
  for (let step = 0; step < 20; step += 1) {
    const sy1 = FLOOR_1 + 1 + step * 2;
    const sy2 = FLOOR_2 + 1 + step * 2;
    const sz = 74 - step;
    g.box(48, FLOOR_1 + 1, sz, 60, sy1, sz + 1, mat.timberDark);
    g.box(48, sy1, sz, 60, sy1 + 1, sz + 1, mat.timberLight);
    g.box(48, FLOOR_2 + 1, sz, 60, sy2, sz + 1, mat.timberDark);
    g.box(48, sy2, sz, 60, sy2 + 1, sz + 1, mat.timberLight);
  }
  // Stairwell guardrails on 2F and 3F.
  for (const fy of [FLOOR_2, FLOOR_3]) {
    g.box(61, fy + 1, 46, 62, fy + 11, 76, mat.timber);
    g.clear(61, fy + 2, 48, 62, fy + 9, 74);
  }

  // =========================================================================
  // 7. STEEP PITCHED TERRACOTTA TILED ROOF & RIDGE CRESTING
  // =========================================================================
  lockRoof(g, {
    x0: PLAN_A,
    x1: PLAN_B,
    z0: PLAN_C,
    z1: PLAN_D,
    plate: PLATE,
    rise: 40,
    hip: true,
    kick: 0,
    sag: 0,
    cover: mat.roofTile,
    wall: mat.plaster,
    over: 5,
  });
  // Re-assert brick chimney breast & open hollow flue cleanly through roof slope.
  g.box(PLAN_B - 6, PLATE, chimZ0, PLAN_B + 5, 182, chimZ1, mat.brick);
  g.box(PLAN_B - 7, 178, chimZ0 - 1, PLAN_B + 6, 182, chimZ1 + 1, mat.trim);
  g.clear(PLAN_B - 3, FLOOR_1 + 12, chimZ0 + 4, PLAN_B + 1, 185, chimZ1 - 4);
  g.box(PLAN_A + 38, PLATE + 40, 85, PLAN_B - 38, PLATE + 42, 87, mat.roofRidge);

  // =========================================================================
  // 8. COMPUTE OCCUPIED CENTER & CARVE 36 TRUE GLASS WINDOWS + 6 DORMERS + 8 BANNERS
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    (gy - GRADE) * VS,
    (gz - occ.cz) * VS,
  ];

  const glassPanes = [];
  const clothParts = [];

  // Front windows across 1F, 2F, 3F (10 panes).
  for (const wx of [PLAN_A + 22, PLAN_B - 22]) {
    carveMullionedWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 10, 6, 18, mat, glassPanes, local);
  }
  for (const wx of [PLAN_A + 22, PLAN_MID - 22, PLAN_MID + 22, PLAN_B - 22]) {
    carveMullionedWindow(g, 'front', PLAN_D, wx, FLOOR_2 + 8, 6, 18, mat, glassPanes, local);
    carveMullionedWindow(g, 'front', PLAN_D, wx, FLOOR_3 + 8, 6, 18, mat, glassPanes, local);
  }

  // Rear windows across 1F, 2F, 3F (8 panes).
  for (const wx of [PLAN_A + 28, PLAN_B - 28]) {
    carveMullionedWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 10, 6, 18, mat, glassPanes, local);
  }
  for (const wx of [PLAN_A + 28, PLAN_MID, PLAN_B - 28]) {
    carveMullionedWindow(g, 'rear', PLAN_C, wx, FLOOR_2 + 8, 6, 18, mat, glassPanes, local);
    carveMullionedWindow(g, 'rear', PLAN_C, wx, FLOOR_3 + 8, 6, 18, mat, glassPanes, local);
  }

  // Left flank 3-story mullioned windows (6 panes).
  for (const wz of [PLAN_C + 24, PLAN_D - 24]) {
    carveMullionedWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 10, 6, 18, mat, glassPanes, local);
    carveMullionedWindow(g, 'left', PLAN_A, wz, FLOOR_2 + 8, 6, 18, mat, glassPanes, local);
    carveMullionedWindow(g, 'left', PLAN_A, wz, FLOOR_3 + 8, 6, 18, mat, glassPanes, local);
  }

  // Right flank 3-story mullioned windows flanking the brick chimney (6 panes).
  for (const wz of [PLAN_C + 24, PLAN_D - 24]) {
    carveMullionedWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 10, 6, 18, mat, glassPanes, local);
    carveMullionedWindow(g, 'right', PLAN_B, wz, FLOOR_2 + 8, 6, 18, mat, glassPanes, local);
    carveMullionedWindow(g, 'right', PLAN_B, wz, FLOOR_3 + 8, 6, 18, mat, glassPanes, local);
  }

  // 6 Steep Tiled Roof Dormers (3 front + 3 rear -> total 36 glassPanes >= 28).
  for (const dx of [PLAN_A + 34, PLAN_MID, PLAN_B - 34]) {
    addTiledDormer(g, dx, PLAN_D - 9, PLATE + 8, 1, mat, glassPanes, local);
    addTiledDormer(g, dx, PLAN_C + 9, PLATE + 8, -1, mat, glassPanes, local);
  }

  // 8 Sea-Breeze Pennants & Tavern Banners (`clothParts >= 6`).
  for (const [bx, tint] of [
    [galX0 + 2, 0x265c6e],
    [PLAN_MID - 36, 0xa83628],
    [PLAN_MID - 12, 0xd4a438],
    [PLAN_MID + 12, 0xd4a438],
    [PLAN_MID + 36, 0xa83628],
    [galX1 - 2, 0x265c6e],
  ]) {
    clothParts.push({
      position: local(bx, FLOOR_3 + 22, galZ1 + 1),
      size: [0.68, 2.05],
      tint,
      pin: 'top',
      amplitude: 0.08,
    });
  }
  clothParts.push({
    position: local(PLAN_A - 4, FLOOR_3 + 20, 86),
    size: [0.65, 1.9],
    tint: 0x265c6e,
    rotationY: Math.PI * 0.5,
    pin: 'top',
    amplitude: 0.08,
  });
  clothParts.push({
    position: local(PLAN_MID, FLOOR_3 + 20, PLAN_C - 4),
    size: [0.68, 1.9],
    tint: 0xa83628,
    rotationY: Math.PI,
    pin: 'top',
    amplitude: 0.08,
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
    terracePierFootings: true,
  });

  const shellSpec = Object.freeze({
    id,
    category: 'complex',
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
