import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_harbor_hawser_waystation';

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
    widthMeters: 22 * VS,
    heightMeters: 32 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'harbor_cargo_registry_hall',
      name: '一层船货登记大厅与缆绳储藏区',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR_2 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 5, x1: PLAN_B - 5, z0: PLAN_C + 5, z1: PLAN_D - 5 }),
    }),
    Object.freeze({
      id: 'harbor_dispatch_gallery_room',
      name: '二层港口调度值班室与船木观港长廊',
      story: 2,
      floorY: (FLOOR_2 - FLOOR_1) * VS,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 5, x1: PLAN_B - 5, z0: PLAN_C + 5, z1: PLAN_D - 5 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'harbor_hawser_waystation',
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

function addBrassNauticalLantern(g, x, y, z, mat) {
  g.box(x, y + 3, z, x, y + 6, z, mat.brass);
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.brass);
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.nauticalGlow, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.brass);
}

function addHawserCoil(g, cx, y0, cz, mat) {
  g.box(cx - 4, y0, cz - 4, cx + 4, y0 + 5, cz + 4, mat.hempRope);
  g.box(cx - 3, y0 + 5, cz - 3, cx + 3, y0 + 8, cz + 3, mat.ropeDark);
  g.clear(cx - 1, y0 + 4, cz - 1, cx + 1, y0 + 8, cz + 1);
}

function carveLatticeWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassPanes, local) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 5, wallCoord + out * 1);
    const zMax = Math.max(wallCoord - out * 5, wallCoord + out * 1);

    g.clear(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    g.box(centerAlong - halfW - 2, y0 - 1, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.quayCap);
    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.tarOak);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.tarOak);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 2, wallCoord + out * 3, mat.shipTimber);

    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.tarOak);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.5), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.5), barZ, mat.tarOak);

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

    g.box(wallCoord - out, y0 - 1, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.quayCap);
    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.tarOak);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.tarOak);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 3, y1 + 2, centerAlong + halfW + 2, mat.shipTimber);

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.tarOak);
    g.box(barX, y0 + Math.floor(height * 0.5), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.5), centerAlong + halfW - 1, mat.tarOak);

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

function carvePortholeWindow(g, face, wallCoord, centerAlong, centerY, radius, mat, glassPanes, local) {
  const out = face === 'right' ? 1 : -1;
  const xMin = Math.min(wallCoord - out * 5, wallCoord + out * 2);
  const xMax = Math.max(wallCoord - out * 5, wallCoord + out * 2);

  for (let dz = -radius - 2; dz <= radius + 2; dz += 1) {
    for (let dy = -radius - 2; dy <= radius + 2; dy += 1) {
      const distSq = dz * dz + dy * dy;
      if (distSq <= (radius - 1) * (radius - 1)) {
        g.clear(xMin, centerY + dy, centerAlong + dz, xMax, centerY + dy, centerAlong + dz);
      } else if (distSq <= (radius + 2) * (radius + 2)) {
        g.box(wallCoord, centerY + dy, centerAlong + dz, wallCoord + out * 2, centerY + dy, centerAlong + dz, mat.brass);
      }
    }
  }
  const barX = wallCoord - out;
  g.box(barX, centerY - radius + 1, centerAlong, barX, centerY + radius - 1, centerAlong, mat.brass);
  g.box(barX, centerY, centerAlong - radius + 1, barX, centerY, centerAlong + radius - 1, mat.brass);

  const gx = wallCoord - out * 2;
  glassPanes.push({
    position: local(gx + 0.5, centerY + 0.5, centerAlong + 0.5),
    size: [(radius * 2 - 2) * VS, (radius * 2 - 2) * VS],
    rotationY: face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5,
    tint: 0xc2dce8,
    opacity: 0.46,
  });
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(232, 208, 192, VS);

  const mat = {
    quayDark: paint('ashlar', 0x454c52),
    quayStone: paint('ashlar', 0x5c6369),
    quayCap: paint('ashlar', 0x7d858c),
    plaster: paint('plaster', 0xdcd6c8),
    shipTimber: paint('timber', 0x6b4c35),
    tarOak: paint('timber', 0x3e2d22),
    deckPlank: paint('timber', 0x8a6949),
    slateShingle: paint('tile', 0x4a5966),
    shingleDark: paint('tile', 0x35404a),
    hempRope: 0xb89963,
    ropeDark: 0x8f7344,
    iron: 0x262b30,
    brass: paint('metal', 0xc29842),
    nauticalGlow: shadeColorHex(0xffd275, 1.0),
  };
  const PAL_MAT = new Map([
    [mat.quayDark, 'ashlar'],
    [mat.quayStone, 'ashlar'],
    [mat.quayCap, 'ashlar'],
    [mat.plaster, 'plaster'],
    [mat.shipTimber, 'timber'],
    [mat.tarOak, 'timber'],
    [mat.deckPlank, 'timber'],
    [mat.slateShingle, 'tile'],
    [mat.shingleDark, 'tile'],
    [mat.hempRope, 'fabric'],
    [mat.ropeDark, 'fabric'],
    [mat.iron, 'forged_metal'],
    [mat.brass, 'brass'],
    [mat.nauticalGlow, 'emissive_lamp'],
  ]);
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, color, key) =>
    _origBox(x0, y0, z0, x1, y1, z1, color, key ?? PAL_MAT.get(color) ?? 'timber');
  const _origSet = g.set.bind(g);
  g.set = (x, y, z, color, key) =>
    _origSet(x, y, z, color, key ?? PAL_MAT.get(color) ?? 'timber');

  const stampFront = wallFrame(g, 'front', PLAN_D);
  const stampRear = wallFrame(g, 'rear', PLAN_C);
  const stampLeft = wallFrame(g, 'left', PLAN_A);
  const stampRight = wallFrame(g, 'right', PLAN_B);

  // =========================================================================
  // 1. DAMP-PROOF QUAY ASHLAR PLINTH, MOORING BOLLARD PIERS & STEPS (TO gy=0)
  // =========================================================================
  for (let tier = 0; tier < 3; tier += 1) {
    const out = 8 - tier * 2;
    const y0 = tier * 5;
    g.box(PLAN_A - out, y0, PLAN_C - out, PLAN_B + out, Math.min(GRADE, y0 + 5), PLAN_D + out, mat.quayDark);
  }
  g.box(PLAN_A - 4, GRADE - 1, PLAN_C - 4, PLAN_B + 4, GRADE + 1, PLAN_D + 4, mat.quayCap);

  // Corner quay stone plinths grounded 100% to gy=0.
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
        mat.quayStone,
      );
      g.box(
        Math.min(cx, cx + sx * 4),
        FLOOR_2,
        Math.min(cz, cz + sz * 4),
        Math.max(cx, cx + sx * 4),
        PLATE,
        Math.max(cz, cz + sz * 4),
        mat.tarOak,
      );
    }
  }

  // Front quay apron platform, entry steps & twin cast-iron mooring bollard stone piers (100% solid to gy=0).
  const porchZ1 = PLAN_D + 16;
  g.box(PLAN_A - 2, 0, PLAN_D + 1, PLAN_B + 2, GRADE, porchZ1, mat.quayDark);
  g.box(PLAN_A - 3, GRADE - 1, PLAN_D + 1, PLAN_B + 3, GRADE, porchZ1, mat.quayCap);
  for (let step = 0; step < 5; step += 1) {
    const sy = Math.max(2, GRADE - step * 2 - 2);
    g.box(PLAN_MID - 18, 0, porchZ1 + 1 + step * 2, PLAN_MID + 18, sy, porchZ1 + 2 + step * 2, mat.quayDark);
    g.box(PLAN_MID - 18, sy, porchZ1 + 1 + step * 2, PLAN_MID + 18, sy, porchZ1 + 2 + step * 2, mat.quayCap);
  }
  // Twin Mooring Bollard Stone Piers (`系缆铁柱石墩`, grounded to gy=0) with cast-iron bollards & wrapped hawser rope.
  for (const bx of [PLAN_A + 12, PLAN_B - 12]) {
    const bz = porchZ1 + 5;
    g.box(bx - 5, 0, bz - 5, bx + 5, GRADE + 6, bz + 5, mat.quayStone);
    g.box(bx - 6, GRADE + 6, bz - 6, bx + 6, GRADE + 8, bz + 6, mat.quayCap);
    g.box(bx - 2, GRADE + 8, bz - 2, bx + 2, GRADE + 16, bz + 2, mat.iron);
    g.box(bx - 3, GRADE + 15, bz - 3, bx + 3, GRADE + 17, bz + 3, mat.iron);
    g.box(bx - 3, GRADE + 9, bz - 3, bx + 3, GRADE + 13, bz + 3, mat.hempRope);
  }
  // Front-left Capstan Winch & Heavy Coiled Hawser Reel (`绞盘粗缆卷轴`) on front quay deck.
  const winX = PLAN_A + 34;
  const winZ = PLAN_D + 9;
  g.box(winX - 5, GRADE + 1, winZ - 4, winX - 3, GRADE + 12, winZ + 4, mat.tarOak);
  g.box(winX + 3, GRADE + 1, winZ - 4, winX + 5, GRADE + 12, winZ + 4, mat.tarOak);
  g.box(winX - 4, GRADE + 5, winZ - 3, winX + 4, GRADE + 11, winZ + 3, mat.hempRope);
  g.box(winX - 6, GRADE + 7, winZ - 1, winX + 6, GRADE + 9, winZ + 1, mat.iron);
  // Front-right stacked hemp hawser coils & shipping crates.
  addHawserCoil(g, PLAN_B - 34, GRADE + 1, PLAN_D + 9, mat);

  // =========================================================================
  // 2. REAL 2-STORY STONE-AND-SHIP-TIMBER SHELL & FLOOR SLABS
  // =========================================================================
  // Story 1 damp-proof stone ashlar walls (FLOOR_1 + 1 .. FLOOR_2).
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_B, FLOOR_2, PLAN_D, mat.quayStone);
  // Story 2 salt-washed plaster & half-timber upper story (FLOOR_2 + 1 .. PLATE).
  g.box(PLAN_A, FLOOR_2 + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.plaster);
  // Hollow Story 1 & Story 2 interiors.
  g.clear(PLAN_A + 5, FLOOR_1 + 1, PLAN_C + 5, PLAN_B - 5, FLOOR_2 - 3, PLAN_D - 5);
  g.clear(PLAN_A + 5, FLOOR_2 + 1, PLAN_C + 5, PLAN_B - 5, PLATE - 3, PLAN_D - 5);
  g.box(PLAN_A + 5, FLOOR_1, PLAN_C + 5, PLAN_B - 5, FLOOR_1, PLAN_D - 5, mat.quayCap);
  g.box(PLAN_A + 5, FLOOR_2 - 2, PLAN_C + 5, PLAN_B - 5, FLOOR_2, PLAN_D - 5, mat.deckPlank);

  // Heavy ship-timber belt course at FLOOR_2 & eaves cornice at PLATE.
  g.box(PLAN_A - 3, FLOOR_2 - 3, PLAN_C - 3, PLAN_B + 3, FLOOR_2 + 1, PLAN_D + 3, mat.tarOak);
  g.clear(PLAN_A + 5, FLOOR_2 - 3, PLAN_C + 5, PLAN_B - 5, FLOOR_2 + 1, PLAN_D - 5);
  g.box(PLAN_A - 3, PLATE - 4, PLAN_C - 3, PLAN_B + 3, PLATE, PLAN_D + 3, mat.tarOak);
  g.clear(PLAN_A + 5, PLATE - 4, PLAN_C + 5, PLAN_B - 5, PLATE, PLAN_D - 5);
  // Eaves rafter-tail brackets around all 4 sides.
  for (let cx = PLAN_A + 8; cx <= PLAN_B - 8; cx += 10) {
    g.box(cx - 1, PLATE - 8, PLAN_D + 1, cx + 1, PLATE - 4, PLAN_D + 6, mat.shipTimber);
    g.box(cx - 1, PLATE - 8, PLAN_C - 6, cx + 1, PLATE - 4, PLAN_C - 1, mat.shipTimber);
  }
  for (let cz = PLAN_C + 8; cz <= PLAN_D - 8; cz += 10) {
    g.box(PLAN_A - 6, PLATE - 8, cz - 1, PLAN_A - 1, PLATE - 4, cz + 1, mat.shipTimber);
    g.box(PLAN_B + 1, PLATE - 8, cz - 1, PLAN_B + 6, PLATE - 4, cz + 1, mat.shipTimber);
  }

  // =========================================================================
  // 3. QUAY STONE STEPPED PIERS & UPPER HALF-TIMBER FRAMING (TO gy=0)
  // =========================================================================
  for (const bx of [PLAN_A + 16, PLAN_A + 48, PLAN_B - 48, PLAN_B - 16]) {
    steppedPier(stampFront, { center: bx, base: 0, spring: FLOOR_2 - 3, half: 4, stone: mat.quayDark, trim: mat.quayCap });
    g.box(bx - 2, FLOOR_2 + 1, PLAN_D, bx + 2, PLATE, PLAN_D + 3, mat.tarOak);
    steppedPier(stampRear, { center: bx, base: 0, spring: FLOOR_2 - 3, half: 4, stone: mat.quayDark, trim: mat.quayCap });
    g.box(bx - 2, FLOOR_2 + 1, PLAN_C - 3, bx + 2, PLATE, PLAN_C, mat.tarOak);
  }
  steppedPier(stampRear, { center: PLAN_MID, base: 0, spring: FLOOR_2 - 3, half: 4, stone: mat.quayDark, trim: mat.quayCap });
  g.box(PLAN_MID - 2, FLOOR_2 + 1, PLAN_C - 3, PLAN_MID + 2, PLATE, PLAN_C, mat.tarOak);
  for (const bz of [PLAN_C + 14, 90, PLAN_D - 14]) {
    steppedPier(stampLeft, { center: bz, base: 0, spring: FLOOR_2 - 3, half: 4, stone: mat.quayDark, trim: mat.quayCap });
    g.box(PLAN_A - 3, FLOOR_2 + 1, bz - 2, PLAN_A, PLATE, bz + 2, mat.tarOak);
    steppedPier(stampRight, { center: bz, base: 0, spring: FLOOR_2 - 3, half: 4, stone: mat.quayDark, trim: mat.quayCap });
    g.box(PLAN_B, FLOOR_2 + 1, bz - 2, PLAN_B + 3, PLATE, bz + 2, mat.tarOak);
  }

  // =========================================================================
  // 4. FRONT STONE ARCHED ENTRY, 2ND-FLOOR SHIP-TIMBER HARBOR GALLERY & CARGO HOIST
  // =========================================================================
  // Story 1 wide unobstructed arched cargo doorway.
  g.clear(PLAN_MID - 11, FLOOR_1 + 1, PLAN_D - 6, PLAN_MID + 11, FLOOR_1 + 24, PLAN_D + 4);
  archRing(stampFront, {
    center: PLAN_MID,
    spring: FLOOR_1 + 22,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: mat.quayCap,
    joint: mat.quayDark,
    key: mat.brass,
  });
  for (let dx = -11; dx <= 11; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 121 - dx * dx)));
    g.clear(PLAN_MID + dx, FLOOR_1 + 22, PLAN_D - 6, PLAN_MID + dx, FLOOR_1 + 22 + dyMax, PLAN_D + 5);
  }

  // Story 2 Cantilevered Ship-Timber Harbor-Viewing Gallery (`二层挑出船木观港长廊`) spanning the front facade!
  const galX0 = PLAN_A + 10;
  const galX1 = PLAN_B - 10;
  const galZ1 = PLAN_D + 14;
  // Heavy ship-timber support columns along the quay apron (grounded to gy=0 via plinth).
  for (const px of [galX0 + 4, PLAN_MID - 22, PLAN_MID + 22, galX1 - 4]) {
    g.box(px - 3, 0, galZ1 - 4, px + 3, GRADE + 8, galZ1 + 1, mat.quayStone);
    g.box(px - 2, GRADE + 8, galZ1 - 3, px + 2, PLATE - 4, galZ1, mat.tarOak);
    // Diagonal ship-timber knee-brace under gallery deck.
    g.box(px - 2, FLOOR_2 - 8, galZ1 - 5, px + 2, FLOOR_2 - 2, galZ1 - 1, mat.shipTimber);
  }
  // Walkable ship-plank gallery deck & turned timber balustrade.
  g.box(galX0, FLOOR_2 - 2, PLAN_D + 1, galX1, FLOOR_2, galZ1 + 1, mat.deckPlank);
  g.box(galX0, FLOOR_2 + 12, galZ1 - 1, galX1, FLOOR_2 + 14, galZ1 + 1, mat.tarOak);
  g.box(galX0, FLOOR_2 + 1, galZ1 - 1, galX1, FLOOR_2 + 3, galZ1 + 1, mat.shipTimber);
  for (let bx = galX0 + 4; bx <= galX1 - 4; bx += 6) {
    g.box(bx, FLOOR_2 + 3, galZ1 - 1, bx + 1, FLOOR_2 + 12, galZ1, mat.shipTimber);
  }
  // Side gallery end railings.
  for (const gx of [galX0, galX1 - 1]) {
    g.box(gx, FLOOR_2 + 12, PLAN_D + 1, gx + 1, FLOOR_2 + 14, galZ1, mat.tarOak);
    for (let bz = PLAN_D + 3; bz <= galZ1 - 3; bz += 5) {
      g.box(gx, FLOOR_2 + 1, bz, gx + 1, FLOOR_2 + 12, bz + 1, mat.shipTimber);
    }
  }
  // Gallery upper timber eaves & projecting Cargo Hoist Beam (`货物装卸檐`) at central front eaves.
  g.box(galX0 - 2, PLATE - 6, galZ1 - 2, galX1 + 2, PLATE - 2, galZ1 + 2, mat.tarOak);
  g.box(PLAN_MID - 2, PLATE - 4, PLAN_D + 1, PLAN_MID + 2, PLATE, galZ1 + 10, mat.tarOak);
  g.box(PLAN_MID - 1, PLATE - 18, galZ1 + 7, PLAN_MID + 1, PLATE - 4, galZ1 + 8, mat.hempRope);
  g.box(PLAN_MID - 2, PLATE - 21, galZ1 + 6, PLAN_MID + 2, PLATE - 18, galZ1 + 9, mat.iron);

  // Story 2 wide arched doorway onto the harbor-viewing gallery.
  g.clear(PLAN_MID - 9, FLOOR_2 + 1, PLAN_D - 6, PLAN_MID + 9, FLOOR_2 + 26, PLAN_D + 4);
  archRing(stampFront, {
    center: PLAN_MID,
    spring: FLOOR_2 + 22,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: mat.shipTimber,
    joint: mat.tarOak,
    key: mat.brass,
  });

  // Brass-Cased Nautical Lanterns (`铜壳航海提灯`, `emissive_lamp`).
  addBrassNauticalLantern(g, PLAN_MID - 22, FLOOR_1 + 32, galZ1 + 3, mat);
  addBrassNauticalLantern(g, PLAN_MID + 22, FLOOR_1 + 32, galZ1 + 3, mat);
  addBrassNauticalLantern(g, galX0 + 4, FLOOR_2 + 28, galZ1 + 3, mat);
  addBrassNauticalLantern(g, galX1 - 4, FLOOR_2 + 28, galZ1 + 3, mat);
  addBrassNauticalLantern(g, PLAN_A + 32, FLOOR_1 + 32, PLAN_C - 4, mat);
  addBrassNauticalLantern(g, PLAN_B - 32, FLOOR_1 + 32, PLAN_C - 4, mat);
  addBrassNauticalLantern(g, PLAN_A - 4, FLOOR_1 + 32, 90, mat);
  addBrassNauticalLantern(g, PLAN_B + 4, FLOOR_1 + 32, 90, mat);

  // =========================================================================
  // 5. REAL 2-STORY WALKABLE INTERIOR: CARGO REGISTRY DESK, HAWSERS & STAIRCASE
  // =========================================================================
  // Story 1 cargo registration counter & stacked hawser coils.
  g.box(PLAN_B - 42, FLOOR_1 + 1, PLAN_C + 26, PLAN_B - 12, FLOOR_1 + 12, PLAN_C + 36, mat.tarOak);
  g.box(PLAN_B - 43, FLOOR_1 + 12, PLAN_C + 25, PLAN_B - 11, FLOOR_1 + 13, PLAN_C + 37, mat.deckPlank);
  addHawserCoil(g, PLAN_A + 18, FLOOR_1 + 1, PLAN_D - 18, mat);
  addHawserCoil(g, PLAN_A + 32, FLOOR_1 + 1, PLAN_D - 18, mat);

  // Real Ship-Timber Staircase along northwest wall ascending FLOOR_1 -> FLOOR_2.
  const stairZ0 = PLAN_C + 7;
  const stairZ1 = PLAN_C + 19;
  const stairSteps = 13;
  g.clear(PLAN_A + 10, FLOOR_2 - 3, stairZ0, PLAN_A + 64, FLOOR_2 + 2, stairZ1 + 2);
  for (let s = 0; s < stairSteps; s += 1) {
    const sx0 = PLAN_A + 12 + s * 4;
    const sy1 = FLOOR_1 + 4 + s * 4;
    g.box(sx0, FLOOR_1 + 1, stairZ0, sx0 + 3, Math.min(FLOOR_2, sy1), stairZ1, mat.tarOak);
    g.box(sx0, Math.min(FLOOR_2, sy1), stairZ0, sx0 + 3, Math.min(FLOOR_2, sy1), stairZ1, mat.deckPlank);
  }
  // Story 2 stairwell railing & harbor dispatch chart table.
  g.box(PLAN_A + 10, FLOOR_2 + 1, stairZ1 + 1, PLAN_A + 64, FLOOR_2 + 10, stairZ1 + 2, mat.shipTimber);
  g.box(PLAN_B - 38, FLOOR_2 + 1, 80, PLAN_B - 12, FLOOR_2 + 11, 98, mat.tarOak);
  g.box(PLAN_B - 39, FLOOR_2 + 11, 79, PLAN_B - 11, FLOOR_2 + 12, 99, mat.deckPlank);

  // =========================================================================
  // 6. BLUE-GREY WOOD-SHINGLE PITCHED ROOF & HARBOR CLOCK-BELL CUPOLA MONITOR
  // =========================================================================
  lockRoof(g, {
    x0: PLAN_A,
    x1: PLAN_B,
    z0: PLAN_C,
    z1: PLAN_D,
    plate: PLATE,
    rise: 32,
    hip: false,
    kick: 1,
    sag: 0,
    cover: mat.slateShingle,
    wall: mat.plaster,
    over: 7,
  });
  // Sloped timber-shingle lean-to roof over front 2nd-floor harbor gallery.
  for (let dz = 1; dz <= 16; dz += 1) {
    const ry = PLATE + 4 - Math.floor(dz * 0.45);
    g.box(galX0 - 3, ry, PLAN_D + dz, galX1 + 3, ry + 1, PLAN_D + dz, mat.shingleDark);
  }
  // Half-timbered gable trusses on Left & Right gables.
  for (const gx of [PLAN_A - 1, PLAN_B + 1]) {
    g.box(gx, PLATE, 89, gx, PLATE + 32, 91, mat.tarOak);
    g.box(gx, PLATE + 11, 68, gx, PLATE + 13, 112, mat.tarOak);
    g.box(gx, PLATE + 22, 78, gx, PLATE + 24, 102, mat.tarOak);
  }

  // Harbor Clock-and-Bell Cupola Monitor (`气楼钟塔`) straddling the central ridge.
  const cupX0 = PLAN_MID - 18;
  const cupX1 = PLAN_MID + 18;
  const cupZ0 = 78;
  const cupZ1 = 102;
  const cupBase = PLATE + 22;
  const cupPlate = PLATE + 52;
  g.box(cupX0, cupBase, cupZ0, cupX1, cupPlate, cupZ1, mat.plaster);
  g.clear(cupX0 + 3, cupBase + 2, cupZ0 + 3, cupX1 - 3, cupPlate - 2, cupZ1 - 3);
  for (const cx of [cupX0, PLAN_MID, cupX1]) {
    g.box(cx - 1, cupBase, cupZ0 - 1, cx + 1, cupPlate, cupZ0 + 1, mat.tarOak);
    g.box(cx - 1, cupBase, cupZ1 - 1, cx + 1, cupPlate, cupZ1 + 1, mat.tarOak);
  }
  // Brass harbor clock dial on front cupola face & hanging brass harbor bell inside open belfry.
  g.box(PLAN_MID - 4, cupPlate - 11, cupZ1, PLAN_MID + 4, cupPlate - 3, cupZ1 + 2, mat.brass);
  g.box(PLAN_MID - 2, cupPlate - 9, cupZ1 + 2, PLAN_MID + 2, cupPlate - 5, cupZ1 + 2, mat.plaster);
  g.box(PLAN_MID, cupPlate - 7, cupZ1 + 2, PLAN_MID, cupPlate - 5, cupZ1 + 3, mat.iron);
  // Pyramidal slate-shingle cupola roof & brass compass weathervane.
  for (let step = 0; step <= 14; step += 1) {
    const spanX = Math.max(1, 20 - Math.floor(step * 1.3));
    const spanZ = Math.max(1, 14 - step);
    g.box(PLAN_MID - spanX, cupPlate + step, 90 - spanZ, PLAN_MID + spanX, cupPlate + step, 90 + spanZ, (step % 2 === 0) ? mat.slateShingle : mat.shingleDark);
  }
  g.box(PLAN_MID - 1, cupPlate + 15, 89, PLAN_MID + 1, cupPlate + 27, 91, mat.brass);
  g.box(PLAN_MID - 5, cupPlate + 22, 90, PLAN_MID + 5, cupPlate + 23, 90, mat.brass);

  // =========================================================================
  // 7. COMPUTE OCCUPIED CENTER & CARVE 28 WINDOWS (LATTICE + PORTHOLES) + 12 CLOTH FLAGS
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    (gy - GRADE) * VS,
    (gz - occ.cz) * VS,
  ];

  const glassPanes = [];
  const clothParts = [];

  // Front wood-lattice windows: 4 on Story 1 + 4 on Story 2 (8 panes).
  for (const wx of [PLAN_A + 32, PLAN_A + 58, PLAN_B - 58, PLAN_B - 32]) {
    carveLatticeWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 16, 5, 17, mat, glassPanes, local);
    carveLatticeWindow(g, 'front', PLAN_D, wx, FLOOR_2 + 12, 5, 16, mat, glassPanes, local);
  }

  // Rear wood-lattice windows: 4 on Story 1 + 4 on Story 2 (8 panes).
  for (const wx of [PLAN_A + 32, PLAN_A + 58, PLAN_B - 58, PLAN_B - 32]) {
    carveLatticeWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 16, 5, 17, mat, glassPanes, local);
    carveLatticeWindow(g, 'rear', PLAN_C, wx, FLOOR_2 + 12, 5, 16, mat, glassPanes, local);
  }

  // Left & Right flank windows: 2 Story 1 lattice + 2 Story 2 brass-rimmed ship portholes per side (8 panes).
  for (const wz of [PLAN_C + 28, PLAN_D - 28]) {
    carveLatticeWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 16, 5, 17, mat, glassPanes, local);
    carvePortholeWindow(g, 'left', PLAN_A, wz, FLOOR_2 + 22, 6, mat, glassPanes, local);
    carveLatticeWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 16, 5, 17, mat, glassPanes, local);
    carvePortholeWindow(g, 'right', PLAN_B, wz, FLOOR_2 + 22, 6, mat, glassPanes, local);
  }

  // Harbor clock-bell cupola clerestory windows (4 panes -> total 28 glassPanes >= 18).
  for (const wx of [PLAN_MID - 9, PLAN_MID + 9]) {
    carveLatticeWindow(g, 'front', cupZ1, wx, cupBase + 8, 4, 11, mat, glassPanes, local);
    carveLatticeWindow(g, 'rear', cupZ0, wx, cupBase + 8, 4, 11, mat, glassPanes, local);
  }

  // 12 Cloth Parts (`clothParts >= 10`): Sea-Blue & White Canvas Signal Flags & Weather Awnings.
  // 4 Front sea-blue & white striped canvas weather awnings along the gallery eaves.
  for (const [ax, tint] of [
    [PLAN_A + 28, 0x2f5f8a],
    [PLAN_A + 52, 0xeae6dc],
    [PLAN_B - 52, 0x2f5f8a],
    [PLAN_B - 28, 0xeae6dc],
  ]) {
    clothParts.push({
      position: local(ax, PLATE - 6, galZ1 + 3),
      size: [0.70, 0.95],
      tint,
      pin: 'top',
      amplitude: 0.07,
    });
  }
  // 4 Front nautical signal flags hanging along the gallery balustrade.
  for (const [fx, tint] of [
    [galX0 + 4, 0x254e73],
    [PLAN_MID - 22, 0xc75138],
    [PLAN_MID + 22, 0xc75138],
    [galX1 - 4, 0x254e73],
  ]) {
    clothParts.push({
      position: local(fx, FLOOR_2 + 12, galZ1 + 2),
      size: [0.62, 1.85],
      tint,
      pin: 'top',
      amplitude: 0.1,
    });
  }
  // 2 Rear harbor guild banners.
  for (const bx of [PLAN_A + 48, PLAN_B - 48]) {
    clothParts.push({
      position: local(bx, FLOOR_2 + 34, PLAN_C - 5),
      size: [0.66, 1.85],
      tint: 0x2f5f8a,
      rotationY: Math.PI,
      pin: 'top',
      amplitude: 0.09,
    });
  }
  // 2 Side nautical pennants.
  clothParts.push({
    position: local(PLAN_A - 5, FLOOR_2 + 34, 90),
    size: [0.66, 1.85],
    tint: 0xeae6dc,
    rotationY: -Math.PI * 0.5,
    pin: 'top',
    amplitude: 0.09,
  });
  clothParts.push({
    position: local(PLAN_B + 5, FLOOR_2 + 34, 90),
    size: [0.66, 1.85],
    tint: 0x2f5f8a,
    rotationY: Math.PI * 0.5,
    pin: 'top',
    amplitude: 0.09,
  });

  // =========================================================================
  // 8. FINALIZE V3 MASTERCRAFT HANDLE WITH EXACT BUFFER-LEVEL GRADE SHIFT
  // =========================================================================
  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: GRADE * VS,
    minY: -(GRADE * VS),
    slopeSkirt: true,
    solidFootings: true,
    bollardPierFootings: true,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.625},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.725},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.625},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0566,"y":0,"z":0.1688},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0566,"y":0,"z":-0.5812},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0566,"y":0,"z":0.1688},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0566,"y":0,"z":0.0025},"yaw":3.1416},"contactLocal":{"position":{"x":1.0566,"y":0,"z":-0.6975},"yaw":3.1416},"exitLocal":{"position":{"x":1.0566,"y":0,"z":0.0025},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.725]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0566,0,-0.5812],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0566,0,-0.6975],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.8626,12.925,8.55],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1413,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.8354,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.1413,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.8354,"z":0,"hx":1.9884,"hz":2.945,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.0284,"z":0,"hx":1.7954,"hz":2.945,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-1.8354,"z":0,"hx":1.9884,"hz":2.945,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":2.0284,"z":0,"hx":1.7954,"hz":2.945,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.8412,0,0],[1.1307,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-0.8412,3.25,0],[1.1307,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.8354,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.0284,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-1.8354,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[2.0284,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.1413,"z":0,"hx":1.6825,"hz":2.945,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.7224,"z":0,"hx":2.1014,"hz":2.945,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-2.1413,"z":0,"hx":1.6825,"hz":2.945,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.7224,"z":0,"hx":2.1014,"hz":2.945,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.3001,0,0],[0.6717,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.3001,3.25,0],[0.6717,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.1413,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.7224,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-2.1413,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.7224,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
