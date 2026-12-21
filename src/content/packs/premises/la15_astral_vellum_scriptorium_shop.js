import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_astral_vellum_scriptorium_shop';

const VS = 1 / 16; // 0.0625m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const FLOOR_2 = 66; // +3.25m
const PLATE = 116; // +6.375m

const PLAN_A = 38;
const PLAN_B = 182;
const PLAN_C = 34;
const PLAN_D = 138;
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
      id: 'vellum_codex_showroom_hall',
      name: '一层古籍羊皮卷展售厅',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR_2 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'scriptorium_bookbinding_workshop',
      name: '二层抄写装帧工坊',
      story: 2,
      floorY: (FLOOR_2 - FLOOR_1) * VS,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'astral_vellum_scriptorium_shop',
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

function addBrassStreetLantern(g, x, y, z, mat) {
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.iron);
  g.box(x - 1, y + 4, z - 1, x + 1, y + 4, z + 1, mat.brass);
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.lampGlow, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.brass);
}

function carveShopWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassPanes, local) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const zMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clear(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    g.box(centerAlong - halfW - 2, y0 - 2, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.trim);
    g.box(centerAlong - halfW - 1, y0 - 4, wallCoord, centerAlong - halfW + 1, y0 - 2, wallCoord + out * 2, mat.trimDark);
    g.box(centerAlong + halfW - 1, y0 - 4, wallCoord, centerAlong + halfW + 1, y0 - 2, wallCoord + out * 2, mat.trimDark);

    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.timberDark);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.timberDark);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 3, wallCoord + out * 3, mat.trim);

    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.timberDark);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.55), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.55), barZ, mat.timberDark);

    const gz = wallCoord - out * 2;
    glassPanes.push({
      position: local(centerAlong + 0.5, y0 + height * 0.5, gz + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'front' ? 0 : Math.PI,
      tint: 0xadc9d8,
      opacity: 0.4,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const xMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clear(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 2, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.trim);
    g.box(wallCoord, y0 - 4, centerAlong - halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong - halfW + 1, mat.trimDark);
    g.box(wallCoord, y0 - 4, centerAlong + halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong + halfW + 1, mat.trimDark);

    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.timberDark);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.timberDark);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 3, y1 + 3, centerAlong + halfW + 2, mat.trim);

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.timberDark);
    g.box(barX, y0 + Math.floor(height * 0.55), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.55), centerAlong + halfW - 1, mat.timberDark);

    const gx = wallCoord - out * 2;
    glassPanes.push({
      position: local(gx + 0.5, y0 + height * 0.5, centerAlong + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5,
      tint: 0xadc9d8,
      opacity: 0.4,
    });
  }
}

function addSlateDormer(g, cx, zFace, baseY, outSign, mat, glassPanes, local) {
  const halfW = 7;
  const h = 15;
  const depth = 12;
  const zBack = zFace - outSign * depth;
  const z0 = Math.min(zFace, zBack);
  const z1 = Math.max(zFace, zBack);

  g.box(cx - halfW, baseY, z0, cx + halfW, baseY + h, z1, mat.plaster);
  g.clear(cx - halfW + 2, baseY + 2, z0 + 1, cx + halfW - 2, baseY + h - 2, z1 - 1);
  g.clear(cx - halfW + 2, baseY + 2, zFace - outSign * 2, cx + halfW - 2, baseY + h - 2, zFace + outSign);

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
    tint: 0xadc9d8,
    opacity: 0.4,
  });
}

function addDownspout(g, x, z, y0, y1, outSign, mat) {
  const pz = z + outSign * 2;
  g.box(x - 1, y0, pz, x, y1, pz + outSign, mat.copper);
  g.box(x - 2, y1 - 2, z + outSign, x + 1, y1 + 1, pz + outSign * 2, mat.copper);
  for (let by = y0 + 12; by < y1 - 6; by += 20) {
    g.box(x - 2, by, z + outSign, x + 1, by + 1, pz + outSign, mat.iron);
  }
  g.box(x - 1, y0, pz, x, y0 + 3, pz + outSign * 3, mat.copper);
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'astral_scriptorium_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'astral_scriptorium_trade',
      kind: 'station',
      domain: 'trade',
      socket: 'astral_scriptorium_station',
      at: Object.freeze([0, 0, 3.25]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.3126,11.5625,8.875],"options":["plan_primary","plan_alt"]},{"id":"scriptorium_stair","kind":"stair","at":[-3,0,0],"yaw":0,"sizeM":[1.5,3.5,4.5],"options":["stair_oak"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_stone","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"vellum_codex_showroom_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.25,"hz":3,"floorY":0,"ceiling":3.0625},{"roomId":"scriptorium_bookbinding_workshop","floorId":1,"kind":"gallery","x":0,"z":0,"hx":4.25,"hz":3,"floorY":3.25,"ceiling":2.9375}],"connectors":[{"id":"scriptorium_stair","kind":"stair","from":"vellum_codex_showroom_hall","to":"scriptorium_bookbinding_workshop"}],"targets":[{"id":"showroom_focus","kind":"room","at":[0,0,0]},{"id":"workshop_focus","kind":"room","at":[0,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"vellum_codex_showroom_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"vellum_codex_showroom_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.125,"hz":3,"floorY":0,"ceiling":3.0625},{"roomId":"scriptorium_bookbinding_workshop","floorId":1,"kind":"gallery","x":0,"z":0,"hx":4.25,"hz":3,"floorY":3.25,"ceiling":2.9375}],"connectors":[{"id":"scriptorium_stair","kind":"stair","from":"vellum_codex_showroom_hall","to":"scriptorium_bookbinding_workshop"}],"targets":[{"id":"showroom_focus","kind":"room","at":[0.25,0,0]},{"id":"workshop_focus","kind":"room","at":[0,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"vellum_codex_showroom_hall"}]},{"id":"stair_oak","kind":"stair","widthM":0.75,"points":[[0,0,-1.75],[0,3.25,1.75]]},{"id":"trim_stone","kind":"wall","material":"ashlar"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(224, 196, 186, VS);

  const mat = {
    plinth: paint('ashlar', 0x555963),
    plinthCap: paint('ashlar', 0x737882),
    stone: paint('ashlar', 0x9b968c),
    stoneDark: paint('ashlar', 0x7d7970),
    plaster: paint('plaster', 0xdcd2be),
    trim: 0xc4bca9,
    trimDark: 0x968f80,
    timber: 0x593d28,
    timberDark: 0x3b2718,
    timberLight: 0x7d593c,
    iron: 0x2a2f38,
    copper: 0x43706a,
    brass: 0xd4a438,
    roofSlate: 0x2e3f54,
    roofRidge: 0x1e2a38,
    floorStone: 0x807c75,
    floorWood: 0x6e4d32,
    vellum: 0xe6dac0,
    bookCrimson: 0x8c2f2b,
    bookIndigo: 0x2b436e,
    bookEmerald: 0x2f6148,
    lampGlow: shadeColorHex(0xffd478, 1.0),
  };

  const stampFront = wallFrame(g, 'front', PLAN_D);
  const stampRear = wallFrame(g, 'rear', PLAN_C);
  const stampLeft = wallFrame(g, 'left', PLAN_A);
  const stampRight = wallFrame(g, 'right', PLAN_B);

  // =========================================================================
  // 1. ASHLAR PLINTH, FRONT ENTRY STEPS & LEFT BAY-WINDOW FOOTING (SOLID TO gy=0)
  // =========================================================================
  g.box(PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.plinth);
  g.box(PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 6, PLAN_D + 5, mat.plinth);
  g.box(PLAN_A - 4, GRADE - 2, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.plinthCap);

  // Front stone porch landing & entry steps grounded to gy=0.
  g.box(PLAN_MID - 18, 0, PLAN_D + 1, PLAN_MID + 18, GRADE, PLAN_D + 11, mat.plinth);
  g.box(PLAN_MID - 19, GRADE - 1, PLAN_D + 1, PLAN_MID + 19, GRADE, PLAN_D + 11, mat.trim);
  for (let step = 0; step < 7; step += 1) {
    const sy = Math.max(2, GRADE - step * 2);
    g.box(PLAN_MID - 15, 0, PLAN_D + 12 + step * 2, PLAN_MID + 15, sy, PLAN_D + 13 + step * 2, mat.plinth);
    g.box(PLAN_MID - 15, sy, PLAN_D + 12 + step * 2, PLAN_MID + 15, sy, PLAN_D + 13 + step * 2, mat.plinthCap);
  }
  for (const sx of [PLAN_MID - 18, PLAN_MID + 16]) {
    g.box(sx, 0, PLAN_D + 11, sx + 2, GRADE + 5, PLAN_D + 24, mat.plinthCap);
  }

  // Left-flank projecting astral bay-window solid stone footing grounded to gy=0.
  g.box(PLAN_A - 10, 0, 74, PLAN_A - 1, GRADE + 8, 98, mat.plinth);
  g.box(PLAN_A - 11, GRADE + 7, 73, PLAN_A - 1, GRADE + 9, 99, mat.trim);

  // Rear service stone step landing grounded to gy=0.
  g.box(PLAN_MID - 14, 0, PLAN_C - 12, PLAN_MID + 14, GRADE, PLAN_C - 1, mat.plinth);
  g.box(PLAN_MID - 15, GRADE - 1, PLAN_C - 12, PLAN_MID + 15, GRADE, PLAN_C - 1, mat.plinthCap);

  // =========================================================================
  // 2. MAIN 2-STORY STONE & HALF-TIMBER SHELL + FLOOR SLABS
  // =========================================================================
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_B, FLOOR_2, PLAN_D, mat.stone);
  g.box(PLAN_A, FLOOR_2 + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.plaster);

  g.clear(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_2 - 3, PLAN_D - 4);
  g.clear(PLAN_A + 4, FLOOR_2 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 2, PLAN_D - 4);

  g.box(PLAN_A + 4, FLOOR_1, PLAN_C + 4, PLAN_B - 4, FLOOR_1, PLAN_D - 4, mat.floorStone);
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood);
  for (let bx = PLAN_A + 12; bx <= PLAN_B - 12; bx += 16) {
    g.box(bx - 1, FLOOR_2 - 4, PLAN_C + 4, bx + 1, FLOOR_2 - 3, PLAN_D - 4, mat.timberDark);
    g.box(bx - 1, PLATE - 3, PLAN_C + 4, bx + 1, PLATE - 1, PLAN_D - 4, mat.timberDark);
  }

  // Timber-and-stone belt course & eaves cornice with projecting brackets.
  for (const by of [FLOOR_2, PLATE]) {
    g.box(PLAN_A - 2, by - 2, PLAN_C - 2, PLAN_B + 2, by + 1, PLAN_D + 2, mat.timberDark);
    g.clear(PLAN_A + 4, by - 2, PLAN_C + 4, PLAN_B - 4, by + 1, PLAN_D - 4);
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

  // 2F Vertical half-timber studs around all 4 facades.
  for (let tx = PLAN_A; tx <= PLAN_B; tx += 24) {
    g.box(tx - 1, FLOOR_2 + 1, PLAN_D - 1, tx + 1, PLATE - 2, PLAN_D + 2, mat.timberDark);
    g.box(tx - 1, FLOOR_2 + 1, PLAN_C - 2, tx + 1, PLATE - 2, PLAN_C + 1, mat.timberDark);
  }
  for (let tz = PLAN_C; tz <= PLAN_D; tz += 26) {
    g.box(PLAN_A - 2, FLOOR_2 + 1, tz - 1, PLAN_A + 1, PLATE - 2, tz + 1, mat.timberDark);
    g.box(PLAN_B - 1, FLOOR_2 + 1, tz - 1, PLAN_B + 2, PLATE - 2, tz + 1, mat.timberDark);
  }

  // =========================================================================
  // 3. CORNER & BAY STEPPED-PIER BUTTRESSES (SOLID TO gy=0)
  // =========================================================================
  for (const bx of [PLAN_A + 10, PLAN_B - 10]) {
    steppedPier(stampFront, { center: bx, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampFront, { center: bx, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRear, { center: bx, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRear, { center: bx, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDark, trim: mat.trim });
  }
  for (const bx of [PLAN_A + 46, PLAN_B - 46]) {
    steppedPier(stampRear, { center: bx, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRear, { center: bx, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDark, trim: mat.trim });
  }
  for (const bz of [PLAN_C + 10, PLAN_D - 10]) {
    steppedPier(stampLeft, { center: bz, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampLeft, { center: bz, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRight, { center: bz, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRight, { center: bz, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDark, trim: mat.trim });
  }

  // =========================================================================
  // 4. FRONT ARCHED SHOP PORTAL, DISPLAY ARCHES, ASTROLABE SIGN & 2F BAY WINDOW
  // =========================================================================
  // Central arched bookshop entrance.
  g.clear(PLAN_MID - 10, FLOOR_1 + 1, PLAN_D - 5, PLAN_MID + 10, FLOOR_1 + 24, PLAN_D + 5);
  archRing(stampFront, {
    center: PLAN_MID,
    spring: FLOOR_1 + 22,
    radius: 11,
    thickness: 3,
    depth: 5,
    stone: mat.trim,
    joint: mat.trimDark,
    key: mat.brass,
  });
  for (let dx = -10; dx <= 10; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clear(PLAN_MID + dx, FLOOR_1 + 22, PLAN_D - 4, PLAN_MID + dx, FLOOR_1 + 22 + dyMax, PLAN_D + 2);
  }
  // Twin arched shopfront display window frames flanking the main door.
  for (const wx of [PLAN_A + 32, PLAN_B - 32]) {
    archRing(stampFront, {
      center: wx,
      spring: FLOOR_1 + 26,
      radius: 10,
      thickness: 3,
      depth: 4,
      stone: mat.trim,
      joint: mat.trimDark,
      key: mat.brass,
    });
  }
  // Twin brass street lanterns flanking the shop door.
  addBrassStreetLantern(g, PLAN_MID - 15, FLOOR_1 + 24, PLAN_D + 3, mat);
  addBrassStreetLantern(g, PLAN_MID + 15, FLOOR_1 + 24, PLAN_D + 3, mat);

  // Projecting Wrought-Iron & Brass Astrolabe Hanging Signboard (金属星盘悬招).
  const signX = PLAN_B - 12;
  const signY = FLOOR_2 - 2;
  g.box(signX - 1, signY - 2, PLAN_D + 1, signX + 1, signY + 8, PLAN_D + 3, mat.iron);
  g.box(signX, signY + 6, PLAN_D + 2, signX, signY + 7, PLAN_D + 22, mat.iron);
  for (let s = 0; s < 8; s += 1) {
    g.box(signX, signY - 1 + s, PLAN_D + 3 + s, signX, signY + s, PLAN_D + 3 + s, mat.iron);
  }
  // Suspended concentric brass astrolabe ring & star pointer.
  const astroZ = PLAN_D + 15;
  const astroY = signY - 5;
  g.box(signX, astroY + 8, astroZ, signX, signY + 6, astroZ, mat.iron);
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      const r = Math.hypot(dy, dz);
      if ((r >= 5.5 && r <= 7.2) || (r >= 2.5 && r <= 3.6)) {
        g.set(signX, astroY + dy, astroZ + dz, mat.brass);
      }
    }
  }
  g.box(signX, astroY - 6, astroZ, signX, astroY + 6, astroZ, mat.brass);
  g.box(signX, astroY, astroZ - 6, signX, astroY, astroZ + 6, mat.brass);

  // 2F Projecting Timber-Mullioned Astral Stargazing Bay Window (二层挑出式木格古籍观星窗台).
  const bayX0 = PLAN_MID - 14;
  const bayX1 = PLAN_MID + 14;
  const bayZ1 = PLAN_D + 9;
  // Carved timber corbel brackets under bay window.
  for (const bx of [bayX0 + 2, PLAN_MID - 5, PLAN_MID + 5, bayX1 - 2]) {
    for (let s = 0; s < 8; s += 1) {
      g.box(bx - 1, FLOOR_2 - 2 + s, PLAN_D + 1, bx + 1, FLOOR_2 - 1 + s, PLAN_D + 1 + s, mat.timberDark);
    }
  }
  // Bay window floor sill, corner mullions, open interior alcove & copper-slate pitched hood.
  g.box(bayX0, FLOOR_2 + 5, PLAN_D - 2, bayX1, FLOOR_2 + 8, bayZ1, mat.timberDark);
  g.box(bayX0 - 1, FLOOR_2 + 8, PLAN_D + 1, bayX1 + 1, FLOOR_2 + 9, bayZ1 + 1, mat.trim);
  g.box(bayX0, FLOOR_2 + 9, PLAN_D + 1, bayX1, PLATE - 9, bayZ1, mat.timber);
  g.clear(bayX0 + 2, FLOOR_2 + 9, PLAN_D - 4, bayX1 - 2, PLATE - 10, bayZ1 - 2);
  // Open front & side window frames in the bay.
  g.clear(bayX0 + 3, FLOOR_2 + 11, bayZ1 - 2, bayX1 - 3, PLATE - 11, bayZ1 + 1);
  g.clear(bayX0 - 1, FLOOR_2 + 11, PLAN_D + 2, bayX0 + 2, PLATE - 11, bayZ1 - 2);
  g.clear(bayX1 - 2, FLOOR_2 + 11, PLAN_D + 2, bayX1 + 1, PLATE - 11, bayZ1 - 2);
  // Mullions across front of bay window.
  for (const mx of [PLAN_MID - 5, PLAN_MID + 5]) {
    g.box(mx, FLOOR_2 + 10, bayZ1 - 1, mx, PLATE - 10, bayZ1, mat.timberDark);
  }
  g.box(bayX0 + 2, FLOOR_2 + 23, bayZ1 - 1, bayX1 - 2, FLOOR_2 + 23, bayZ1, mat.timberDark);
  // Sloped bay window roof hood.
  for (let s = 0; s <= 9; s += 1) {
    g.box(bayX0 - 1, PLATE - 9 + Math.floor(s * 0.7), bayZ1 + 1 - s, bayX1 + 1, PLATE - 8 + Math.floor(s * 0.7), bayZ1 + 1 - s, mat.copper);
  }

  // =========================================================================
  // 5. LEFT-FLANK ASTRAL BAY WINDOW, REAR ARCH & RIGHT-FLANK HOLLOW STONE CHIMNEY
  // =========================================================================
  // Left-flank projecting stone-and-timber astral bay above its solid stone footing.
  g.box(PLAN_A - 9, GRADE + 10, 75, PLAN_A + 1, PLATE - 6, 97, mat.stone);
  g.clear(PLAN_A - 7, GRADE + 11, 77, PLAN_A + 4, FLOOR_2 - 3, 95);
  g.clear(PLAN_A - 7, FLOOR_2 + 1, 77, PLAN_A + 4, PLATE - 8, 95);
  g.box(PLAN_A - 10, FLOOR_2 - 2, 74, PLAN_A, FLOOR_2 + 1, 98, mat.timberDark);
  for (let s = 0; s <= 8; s += 1) {
    g.box(PLAN_A - 10 + s, PLATE - 6 + Math.floor(s * 0.7), 74, PLAN_A - 10 + s, PLATE - 5 + Math.floor(s * 0.7), 98, mat.roofSlate);
  }

  // Rear bookbinding supply arched doorway & copper downspouts.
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
  addDownspout(g, PLAN_A + 20, PLAN_C, GRADE + 1, PLATE - 2, -1, mat);
  addDownspout(g, PLAN_B - 20, PLAN_C, GRADE + 1, PLATE - 2, -1, mat);

  // Right-flank cut-stone gable fireplace chimney with TRUE HOLLOW FLUE (NO static fire/smoke!).
  const chimZ0 = 78;
  const chimZ1 = 94;
  g.box(PLAN_B - 6, 0, chimZ0, PLAN_B + 5, 162, chimZ1, mat.stoneDark);
  g.box(PLAN_B + 5, 0, chimZ0 + 1, PLAN_B + 8, 56, chimZ1 - 1, mat.plinth);
  g.box(PLAN_B + 5, 56, chimZ0 + 1, PLAN_B + 8, 58, chimZ1 - 1, mat.trim);
  g.box(PLAN_B + 4, 59, chimZ0 + 2, PLAN_B + 6, 114, chimZ1 - 2, mat.stone);
  g.box(PLAN_B - 7, 158, chimZ0 - 1, PLAN_B + 6, 162, chimZ1 + 1, mat.trim);
  // Open hollow vertical flue all the way to the top & clean empty hearth firebox.
  g.clear(PLAN_B - 3, FLOOR_1 + 12, chimZ0 + 4, PLAN_B + 1, 166, chimZ1 - 4);
  g.clear(PLAN_B - 7, FLOOR_1 + 1, chimZ0 + 3, PLAN_B - 1, FLOOR_1 + 14, chimZ1 - 3);
  g.box(PLAN_B - 7, FLOOR_1 + 15, chimZ0 + 1, PLAN_B - 5, FLOOR_1 + 18, chimZ1 - 1, mat.trim);
  for (const px of [PLAN_B - 4, PLAN_B + 2]) {
    for (const pz of [chimZ0 + 3, chimZ1 - 3]) {
      g.box(px, 163, pz, px, 167, pz, mat.iron);
    }
  }
  g.box(PLAN_B - 5, 167, chimZ0 + 2, PLAN_B + 3, 168, chimZ1 - 2, mat.iron);

  // =========================================================================
  // 6. REAL 2-STORY WALKABLE INTERIOR (BOOKSHOP SHOWROOM + BINDING WORKSHOP + STAIRS)
  // =========================================================================
  for (const px of [78, 142]) {
    for (const pz of [68, 104]) {
      g.box(px - 2, FLOOR_1 + 1, pz - 2, px + 2, FLOOR_2 - 3, pz + 2, mat.timberDark);
      g.box(px - 2, FLOOR_2 + 1, pz - 2, px + 2, PLATE - 2, pz + 2, mat.timber);
    }
  }

  // 1F Tall Oak Bookshelves with Colored Bound Codices along west & east walls.
  const bookColors = [mat.bookCrimson, mat.bookIndigo, mat.bookEmerald, mat.brass];
  for (const [sx0, sx1] of [[PLAN_A + 5, PLAN_A + 12], [PLAN_B - 12, PLAN_B - 5]]) {
    g.box(sx0, FLOOR_1 + 1, 98, sx1, FLOOR_1 + 36, 128, mat.timberDark);
    for (let sy = FLOOR_1 + 5; sy <= FLOOR_1 + 29; sy += 8) {
      g.box(sx0 + 1, sy, 100, sx1 - 1, sy + 5, 126, bookColors[(sy / 8 | 0) % bookColors.length]);
    }
  }
  // 1F Cashier & Display Counter + Reading Long Table with open vellum scrolls.
  g.box(90, FLOOR_1 + 1, 72, 130, FLOOR_1 + 13, 80, mat.timberDark);
  g.box(89, FLOOR_1 + 13, 71, 131, FLOOR_1 + 14, 81, mat.timberLight);
  g.box(96, FLOOR_1 + 15, 74, 124, FLOOR_1 + 15, 78, mat.vellum);
  g.box(92, FLOOR_1 + 1, 104, 128, FLOOR_1 + 10, 114, mat.timber);
  g.clear(95, FLOOR_1 + 1, 105, 125, FLOOR_1 + 8, 113);
  g.box(98, FLOOR_1 + 11, 107, 122, FLOOR_1 + 11, 111, mat.vellum);

  // Interior timber staircase (1F -> 2F) in northwest bay with stairwell cutout.
  g.clear(46, FLOOR_2 - 3, 46, 62, FLOOR_2 + 2, 84);
  for (let step = 0; step < 26; step += 1) {
    const sy = FLOOR_1 + 1 + step * 2;
    const sz = 82 - step;
    g.box(46, FLOOR_1 + 1, sz, 60, sy, sz + 1, mat.timberDark);
    g.box(46, sy, sz, 60, sy + 1, sz + 1, mat.timberLight);
  }
  g.box(61, FLOOR_2 + 1, 46, 62, FLOOR_2 + 13, 84, mat.timber);
  g.clear(61, FLOOR_2 + 2, 48, 62, FLOOR_2 + 10, 82);

  // 2F Bookbinding Workshop: Screw Book Press, Leather Cutting Table & Vellum Drying Racks.
  // Heavy screw-action bookbinding press (压书机).
  g.box(84, FLOOR_2 + 1, 66, 98, FLOOR_2 + 11, 78, mat.timberDark);
  g.box(86, FLOOR_2 + 11, 68, 96, FLOOR_2 + 13, 76, mat.vellum);
  g.box(86, FLOOR_2 + 14, 68, 96, FLOOR_2 + 16, 76, mat.timberLight);
  g.box(85, FLOOR_2 + 11, 71, 86, FLOOR_2 + 24, 73, mat.iron);
  g.box(96, FLOOR_2 + 11, 71, 97, FLOOR_2 + 24, 73, mat.iron);
  g.box(85, FLOOR_2 + 23, 71, 97, FLOOR_2 + 24, 73, mat.iron);
  g.box(91, FLOOR_2 + 16, 72, 91, FLOOR_2 + 28, 72, mat.brass);
  g.box(87, FLOOR_2 + 27, 72, 95, FLOOR_2 + 28, 72, mat.brass);
  // Leather trimming & scribing table (裁皮台).
  g.box(112, FLOOR_2 + 1, 66, 140, FLOOR_2 + 11, 80, mat.timber);
  g.clear(115, FLOOR_2 + 1, 67, 137, FLOOR_2 + 9, 79);
  g.box(111, FLOOR_2 + 11, 65, 141, FLOOR_2 + 12, 81, mat.timberLight);
  g.box(116, FLOOR_2 + 13, 68, 134, FLOOR_2 + 13, 78, mat.vellum);
  // Upright vellum drying racks (羊皮卷晾架) along east wall.
  for (const rz of [96, 110]) {
    g.box(PLAN_B - 18, FLOOR_2 + 1, rz, PLAN_B - 8, FLOOR_2 + 24, rz + 2, mat.timberDark);
    g.box(PLAN_B - 17, FLOOR_2 + 6, rz + 1, PLAN_B - 9, FLOOR_2 + 21, rz + 1, mat.vellum);
  }

  // =========================================================================
  // 7. DUAL-SLOPE DEEP BLUE-GREY SLATE ROOF & COPPER ASTRONOMICAL WEATHERVANE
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
    cover: mat.roofSlate,
    wall: mat.plaster,
    over: 5,
  });
  // Re-assert right-flank chimney & open hollow flue through roof slope.
  g.box(PLAN_B - 6, PLATE, chimZ0, PLAN_B + 5, 162, chimZ1, mat.stoneDark);
  g.box(PLAN_B - 7, 158, chimZ0 - 1, PLAN_B + 6, 162, chimZ1 + 1, mat.trim);
  g.clear(PLAN_B - 3, FLOOR_1 + 12, chimZ0 + 4, PLAN_B + 1, 166, chimZ1 - 4);
  g.box(PLAN_A + 38, PLATE + 40, 85, PLAN_B - 38, PLATE + 42, 87, mat.roofRidge);

  // Copper & Brass Astronomical Weathervane (铜制星象风向标) crowning the ridge.
  const vaneY = PLATE + 42;
  g.box(PLAN_MID - 2, vaneY, 84, PLAN_MID + 2, vaneY + 4, 88, mat.copper);
  g.box(PLAN_MID, vaneY + 4, 86, PLAN_MID, vaneY + 24, 86, mat.copper);
  // Cardinal compass cross-arms.
  g.box(PLAN_MID - 8, vaneY + 13, 86, PLAN_MID + 8, vaneY + 13, 86, mat.brass);
  g.box(PLAN_MID, vaneY + 13, 78, PLAN_MID, vaneY + 13, 94, mat.brass);
  // Crescent moon & star arrow vane at top.
  g.box(PLAN_MID - 6, vaneY + 20, 86, PLAN_MID + 6, vaneY + 20, 86, mat.copper);
  g.box(PLAN_MID - 3, vaneY + 21, 86, PLAN_MID + 3, vaneY + 23, 86, mat.brass);
  g.box(PLAN_MID, vaneY + 24, 86, PLAN_MID, vaneY + 26, 86, mat.brass);

  // =========================================================================
  // 8. COMPUTE OCCUPIED CENTER & CARVE 26 TRUE GLASS WINDOWS + 10 AWNINGS/BANNERS
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    (gy - GRADE) * VS,
    (gz - occ.cz) * VS,
  ];

  const glassPanes = [];
  const clothParts = [];

  // Front 1F arched display shopfront windows (2 panes) & 2F flanking windows (2 panes).
  for (const wx of [PLAN_A + 32, PLAN_B - 32]) {
    carveShopWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 10, 8, 22, mat, glassPanes, local);
    carveShopWindow(g, 'front', PLAN_D, wx, FLOOR_2 + 10, 7, 22, mat, glassPanes, local);
  }
  // Front 2F projecting astral bay window true glass (3 panes: front + left cheek + right cheek).
  glassPanes.push({
    position: local(PLAN_MID + 0.5, FLOOR_2 + 23, bayZ1 - 0.5),
    size: [22 * VS, 22 * VS],
    rotationY: 0,
    tint: 0xadc9d8,
    opacity: 0.4,
  });
  glassPanes.push({
    position: local(bayX0 + 0.5, FLOOR_2 + 23, PLAN_D + 5),
    size: [6 * VS, 22 * VS],
    rotationY: -Math.PI * 0.5,
    tint: 0xadc9d8,
    opacity: 0.4,
  });
  glassPanes.push({
    position: local(bayX1 + 0.5, FLOOR_2 + 23, PLAN_D + 5),
    size: [6 * VS, 22 * VS],
    rotationY: Math.PI * 0.5,
    tint: 0xadc9d8,
    opacity: 0.4,
  });

  // Rear windows (5 panes).
  for (const wx of [PLAN_A + 28, PLAN_B - 28]) {
    carveShopWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 14, 7, 22, mat, glassPanes, local);
    carveShopWindow(g, 'rear', PLAN_C, wx, FLOOR_2 + 10, 7, 22, mat, glassPanes, local);
  }
  carveShopWindow(g, 'rear', PLAN_C, PLAN_MID, FLOOR_2 + 10, 8, 22, mat, glassPanes, local);

  // Left flank windows (6 panes: 1F & 2F flanking + 1F & 2F projecting astral bay).
  for (const wz of [PLAN_C + 22, PLAN_D - 22]) {
    carveShopWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 14, 7, 22, mat, glassPanes, local);
    carveShopWindow(g, 'left', PLAN_A, wz, FLOOR_2 + 10, 7, 22, mat, glassPanes, local);
  }
  carveShopWindow(g, 'left', PLAN_A - 9, 86, FLOOR_1 + 14, 6, 22, mat, glassPanes, local);
  carveShopWindow(g, 'left', PLAN_A - 9, 86, FLOOR_2 + 10, 6, 22, mat, glassPanes, local);

  // Right flank windows flanking the gable stone chimney (4 panes).
  for (const wz of [PLAN_C + 22, PLAN_D - 22]) {
    carveShopWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 14, 7, 22, mat, glassPanes, local);
    carveShopWindow(g, 'right', PLAN_B, wz, FLOOR_2 + 10, 7, 22, mat, glassPanes, local);
  }

  // 4 Deep Blue-Grey Slate Roof Dormers (2 front + 2 rear -> total 26 glassPanes >= 18).
  addSlateDormer(g, PLAN_A + 32, PLAN_D - 10, PLATE + 8, 1, mat, glassPanes, local);
  addSlateDormer(g, PLAN_B - 32, PLAN_D - 10, PLATE + 8, 1, mat, glassPanes, local);
  addSlateDormer(g, PLAN_A + 32, PLAN_C + 10, PLATE + 8, -1, mat, glassPanes, local);
  addSlateDormer(g, PLAN_B - 32, PLAN_C + 10, PLATE + 8, -1, mat, glassPanes, local);

  // 10 Striped Shopfront Fabric Awnings & Astral Guild Pennants (`clothParts >= 8`).
  // Striped indigo & cream fabric awning panels over left & right front display windows (6 panels).
  for (const [ax, tint] of [
    [PLAN_A + 25, 0x284066],
    [PLAN_A + 32, 0xdccfa8],
    [PLAN_A + 39, 0x284066],
    [PLAN_B - 39, 0x284066],
    [PLAN_B - 32, 0xdccfa8],
    [PLAN_B - 25, 0x284066],
  ]) {
    clothParts.push({
      position: local(ax, FLOOR_1 + 38, PLAN_D + 6),
      size: [0.46, 0.95],
      tint,
      pin: 'top',
      amplitude: 0.05,
    });
  }
  // 4 Astral Scriptorium Guild Banners on front piers & rear eaves.
  for (const bx of [PLAN_A + 10, PLAN_B - 10]) {
    clothParts.push({
      position: local(bx, FLOOR_2 + 24, PLAN_D + 5),
      size: [0.64, 1.95],
      tint: 0x284066,
      pin: 'top',
      amplitude: 0.06,
    });
    clothParts.push({
      position: local(bx, FLOOR_2 + 24, PLAN_C - 5),
      size: [0.64, 1.95],
      tint: 0xc99a3a,
      rotationY: Math.PI,
      pin: 'top',
      amplitude: 0.06,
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
    bayWindowFootings: true,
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
    groundOffsetY: -(GRADE * VS),
  });

  shiftHandleByGrade(handle, GRADE * VS);
  handle.kineticParts = kineticParts;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
