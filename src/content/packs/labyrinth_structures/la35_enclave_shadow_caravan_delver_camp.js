import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_lab_enclave_shadow_caravan_delver_camp';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 200;
const H = 160;
const D = 180;

const A = 34;
const B = 166;
const C = 30;
const D_WALL = 150;
const MID_X = 100;
const MID_Z = 90;

const FLOOR_Y = GRADE; // 14
const MID_Y = 52;
const PLATE = 90;

const PALETTE = Object.freeze({
  stoneDeep: paint('ashlar', 0x3b3f47),
  stoneMid: paint('ashlar', 0x555b66),
  stoneLight: paint('ashlar', 0x737a87),
  stoneJoint: paint('ashlar', 0x2e3138),
  timberDark: paint('timber', 0x453224),
  timberMid: paint('timber', 0x694c35),
  timberWarm: paint('timber', 0x876445),
  slateRoof: paint('tile', 0x363d4a),
  canvasIndigo: paint('silk', 0x2c3c63),
  canvasAmber: paint('silk', 0xb87f35),
  indigoTrim: paint('silk', 0x3e548a),
  amberGold: paint('metal', 0xd99a38),
  ironDark: paint('metal', 0x2b2e33),
  ironSteel: paint('metal', 0x606773),
  ropeTan: paint('timber', 0xb89c6e),
  crateWood: paint('timber', 0x8c6844),
  parchment: paint('plaster', 0xe3d7bc),
  lampAmber: 0xffc45c,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_Y,
  grade: GRADE,
  plate: PLATE,
});

const HEARTH_FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'delver_camp_warming_stove',
      room: 'supply_ledger_and_hearth_alcove',
      position: Object.freeze([
        +((B - 10 - MID_X) * VS).toFixed(4),
        +((FLOOR_Y + 6 - GRADE) * VS).toFixed(4),
        +((MID_Z - MID_Z) * VS).toFixed(4),
      ]),
      flueTopY: +((150 - GRADE) * VS).toFixed(4),
      hasHollowFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'enclave_shadow_caravan_delver_camp',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  facilities: HEARTH_FACILITIES,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR_Y) * VS).toFixed(4)]),
  door: Object.freeze({
    x: 0,
    y: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(22 * VS).toFixed(4),
    heightMeters: +(36 * VS).toFixed(4),
  }),
  facilities: HEARTH_FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'delver_gear_and_briefing_hall',
      name: '暗影商队探险装备架与勘探简报厅',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((108 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'supply_ledger_and_hearth_alcove',
      name: '黑市补给账房与空炉膛暖炉区',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((108 - MID_X) * VS).toFixed(3),
        maxX: +((B - 14 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
  ]),
});

function shiftHandleY(h, dy) {
  if (!dy) {
    h.groundOffsetY = 0;
    return h;
  }
  const shiftedBounds = new Set();
  const shiftBox = (box) => {
    if (!box?.min || !box?.max || shiftedBounds.has(box)) return;
    shiftedBounds.add(box);
    box.min.y = +(box.min.y + dy).toFixed(5);
    box.max.y = +(box.max.y + dy).toFixed(5);
  };
  for (const buf of h.object3D?.buffers ?? []) {
    const pos = buf.positions;
    if (pos) {
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += dy;
      }
    }
    shiftBox(buf.bounds);
  }
  shiftBox(h.object3D?.bounds);
  shiftBox(h.bounds);
  h.groundOffsetY = 0;
  return h;
}

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y++) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z++) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[zOff + x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { cx: (minX + maxX + 1) * 0.5, cz: (minZ + maxZ + 1) * 0.5 };
}

function buildIronBarredWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;

  if (isFrontRear) {
    const zMin = Math.min(plane - 4, plane + outDir * 2);
    const zMax = Math.max(plane - 4, plane + outDir * 2);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 3, PALETTE.stoneLight);
    g.box(centerU - halfW - 3, y1 + 1, plane - 1, centerU + halfW + 3, y1 + 3, plane + outDir * 3, PALETTE.timberDark);
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * 2, PALETTE.timberMid);
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * 2, PALETTE.timberMid);
    // Iron security grille bars
    for (const bx of [centerU - 3, centerU, centerU + 3]) {
      g.box(bx, y0, plane, bx, y1, plane + outDir, PALETTE.ironDark, 'metal');
    }
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, PALETTE.ironDark, 'metal');
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * 0.2,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint: 0xcbd9e6,
    });
  } else {
    const xMin = Math.min(plane - 4, plane + outDir * 2);
    const xMax = Math.max(plane - 4, plane + outDir * 2);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * 3, y0 - 1, centerU + halfW + 2, PALETTE.stoneLight);
    g.box(plane - 1, y1 + 1, centerU - halfW - 3, plane + outDir * 3, y1 + 3, centerU + halfW + 3, PALETTE.timberDark);
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * 2, y1, centerU - halfW, PALETTE.timberMid);
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * 2, y1, centerU + halfW + 2, PALETTE.timberMid);
    for (const bz of [centerU - 3, centerU, centerU + 3]) {
      g.box(plane, y0, bz, plane + outDir, y1, bz, PALETTE.ironDark, 'metal');
    }
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, PALETTE.ironDark, 'metal');
    paneRecords.push({
      x: plane + outDir * 0.2,
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI / 2,
      tint: 0xcbd9e6,
    });
  }
}

function buildAmberLantern(g, cx, cy, cz) {
  g.box(cx, cy + 4, cz, cx, cy + 8, cz, PALETTE.ironDark, 'metal');
  g.box(cx - 2, cy + 3, cz - 2, cx + 2, cy + 3, cz + 2, PALETTE.ironDark, 'metal');
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, PALETTE.lampAmber, 'emissive_lamp');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, PALETTE.amberGold, 'metal');
}

function _buildRoomKitBase(id, ctx = {}) {
  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Grounded Dark-Gray Cut-Stone Camp Terrace Plinth, Entry Steps & Sentry Base (100% solid to gy = 0)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR_Y + 6, D_WALL + 4, PALETTE.stoneDeep);
  for (let sy = 3; sy <= FLOOR_Y + 4; sy += 4) {
    g.box(A - 5, sy, C - 5, B + 5, sy + 1, D_WALL + 5, sy % 8 === 3 ? PALETTE.stoneMid : PALETTE.stoneLight);
  }
  // Front broad cut-stone entry steps grounded to gy = 0
  for (let s = 0; s < 5; s++) {
    const sy = FLOOR_Y - 4 + s;
    const sz = D_WALL + 5 + (4 - s) * 2;
    g.box(MID_X - 18, 0, sz, MID_X + 18, sy, sz + 1, s % 2 === 0 ? PALETTE.stoneLight : PALETTE.stoneMid);
  }
  // Front-left grounded stone sentry & check-in post base (gy = 0..FLOOR_Y + 18)
  g.box(MID_X - 30, 0, D_WALL + 4, MID_X - 20, FLOOR_Y + 16, D_WALL + 13, PALETTE.stoneMid);
  g.box(MID_X - 31, FLOOR_Y + 16, D_WALL + 3, MID_X - 19, FLOOR_Y + 18, D_WALL + 14, PALETTE.timberDark);

  // 2. Main 1-Story Low Stone Wall + Heavy Timber-Framed Underground Delver Camp Shell
  // Lower heavy cut-stone masonry wall (FLOOR_Y + 7..MID_Y - 2)
  g.box(A, FLOOR_Y + 7, C, B, MID_Y - 2, C + 5, PALETTE.stoneMid);
  g.box(A, FLOOR_Y + 7, D_WALL - 5, B, MID_Y - 2, D_WALL, PALETTE.stoneMid);
  g.box(A, FLOOR_Y + 7, C, A + 5, MID_Y - 2, D_WALL, PALETTE.stoneMid);
  g.box(B - 5, FLOOR_Y + 7, C, B, MID_Y - 2, D_WALL, PALETTE.stoneMid);
  // Upper dark heavy timber plank & indigo-panel camp walls (MID_Y - 1..PLATE)
  g.box(A, MID_Y - 1, C, B, PLATE, C + 4, PALETTE.timberMid);
  g.box(A, MID_Y - 1, D_WALL - 4, B, PLATE, D_WALL, PALETTE.timberMid);
  g.box(A, MID_Y - 1, C, A + 4, PLATE, D_WALL, PALETTE.timberMid);
  g.box(B - 4, MID_Y - 1, C, B, PLATE, D_WALL, PALETTE.timberMid);

  // Carve walkable interior hall & lay heavy dressed flagstone floor
  g.clearBox(A + 6, FLOOR_Y + 1, C + 6, B - 6, PLATE - 1, D_WALL - 6);
  g.box(A + 5, FLOOR_Y, C + 5, B - 5, FLOOR_Y, D_WALL - 5, PALETTE.stoneDeep);

  // Projecting iron-banded timber stringcourses & eave cornices on all 4 facades
  for (const [by, col, mat] of [
    [FLOOR_Y + 10, PALETTE.stoneLight, undefined],
    [MID_Y - 2, PALETTE.timberDark, undefined],
    [MID_Y + 1, PALETTE.amberGold, 'metal'],
    [PLATE - 4, PALETTE.timberDark, undefined],
    [PLATE - 1, PALETTE.ironDark, 'metal'],
  ]) {
    g.box(A - 2, by, C - 2, B + 2, by + 1, C + 1, col, mat);
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 1, D_WALL + 2, col, mat);
    g.box(A - 2, by, C - 2, A + 1, by + 1, D_WALL + 2, col, mat);
    g.box(B - 1, by, C - 2, B + 2, by + 1, D_WALL + 2, col, mat);
  }

  // Heavy Stepped Stone & Timber Camp Buttress Piers + Eave Brackets on all 4 facades
  for (const px of [A + 4, 66, MID_X - 15, MID_X + 15, 134, B - 4]) {
    steppedPier(frontStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.timberDark,
      trim: PALETTE.amberGold,
    });
    steppedPier(rearStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.timberDark,
      trim: PALETTE.amberGold,
    });
    g.box(px - 1, PLATE - 9, D_WALL + 1, px + 1, PLATE - 2, D_WALL + 4, PALETTE.timberWarm);
    g.box(px - 1, PLATE - 9, C - 4, px + 1, PLATE - 2, C - 1, PALETTE.timberWarm);
  }
  for (const pz of [C + 4, 60, MID_Z, 120, D_WALL - 4]) {
    steppedPier(leftStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.timberDark,
      trim: PALETTE.amberGold,
    });
    steppedPier(rightStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.timberDark,
      trim: PALETTE.amberGold,
    });
    g.box(A - 4, PLATE - 9, pz - 1, A - 1, PLATE - 2, pz + 1, PALETTE.timberWarm);
    g.box(B + 1, PLATE - 9, pz - 1, B + 4, PLATE - 2, pz + 1, PALETTE.timberWarm);
  }

  // Exterior vertical iron-strapped timber ribs on all 4 facades (boosting relief)
  for (let rx = A + 14; rx <= B - 14; rx += 12) {
    g.box(rx, FLOOR_Y + 12, C - 2, rx + 1, MID_Y - 3, C, PALETTE.stoneLight);
    g.box(rx, FLOOR_Y + 12, D_WALL, rx + 1, MID_Y - 3, D_WALL + 2, PALETTE.stoneLight);
  }
  for (let rz = C + 14; rz <= D_WALL - 14; rz += 12) {
    g.box(A - 2, FLOOR_Y + 12, rz, A, MID_Y - 3, rz + 1, PALETTE.stoneLight);
    g.box(B, FLOOR_Y + 12, rz, B + 2, MID_Y - 3, rz + 1, PALETTE.stoneLight);
  }

  // 3. Open Walkable Front Caravan Arch Portal + Rear Tunnel Service Arch
  for (let dx = -11; dx <= 11; dx++) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 121 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, D_WALL - 6, MID_X + dx, FLOOR_Y + archH, D_WALL + 5);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR_Y + 26,
    radius: 11,
    thickness: 3,
    depth: 3,
    stone: PALETTE.stoneLight,
    joint: PALETTE.stoneJoint,
    key: PALETTE.amberGold,
  });

  for (let dx = -9; dx <= 9; dx++) {
    const archH = 24 + Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, C - 5, MID_X + dx, FLOOR_Y + archH, C + 6);
  }
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR_Y + 24,
    radius: 9,
    thickness: 2,
    depth: 3,
    stone: PALETTE.stoneLight,
    joint: PALETTE.stoneJoint,
    key: PALETTE.amberGold,
  });

  // 4. Left-Wing Grounded Expedition Freight-Crate Deck & Static Rope-Pulley Crane Jib (gy = 0)
  const dockX0 = A - 18;
  const dockX1 = A - 1;
  const dockZ0 = 64;
  const dockZ1 = 116;
  // Grounded stone piers & heavy plank freight deck
  g.box(dockX0, 0, dockZ0, dockX1, FLOOR_Y + 4, dockZ1, PALETTE.stoneDeep);
  g.box(dockX0, FLOOR_Y + 4, dockZ0, dockX1, FLOOR_Y + 5, dockZ1, PALETTE.timberMid);
  // Stacked iron-bound expedition supply crates & rope barrels on dock
  g.box(dockX0 + 3, FLOOR_Y + 6, 70, dockX1 - 3, FLOOR_Y + 16, 84, PALETTE.crateWood);
  g.box(dockX0 + 4, FLOOR_Y + 17, 72, dockX1 - 4, FLOOR_Y + 24, 82, PALETTE.timberWarm);
  g.box(dockX0 + 4, FLOOR_Y + 6, 94, dockX1 - 3, FLOOR_Y + 15, 108, PALETTE.crateWood);
  g.box(dockX0 + 3, FLOOR_Y + 10, 94, dockX1 - 2, FLOOR_Y + 11, 108, PALETTE.ironDark, 'metal');
  // Static timber-and-iron rope pulley crane jib cantilevered from upper Left eave over freight deck
  g.box(A - 16, PLATE - 6, MID_Z - 1, A + 2, PLATE - 3, MID_Z + 1, PALETTE.timberDark);
  for (let d = 0; d < 12; d++) {
    g.box(A - 12 + d, PLATE - 18 + d, MID_Z - 1, A - 10 + d, PLATE - 16 + d, MID_Z + 1, PALETTE.timberDark);
  }
  // Static iron pulley wheel & taut hanging hoist rope
  g.box(A - 15, PLATE - 10, MID_Z - 2, A - 13, PLATE - 6, MID_Z + 2, PALETTE.ironSteel, 'metal');
  g.box(A - 14, FLOOR_Y + 22, MID_Z, A - 14, PLATE - 10, MID_Z, PALETTE.ropeTan);
  g.box(A - 15, FLOOR_Y + 19, MID_Z - 1, A - 13, FLOOR_Y + 22, MID_Z + 1, PALETTE.ironDark, 'metal');

  // 5. East-Wall Delver Stone Warming Stove & Continuous Hollow Flue Chimney (gy = 0..150, NO flames/smoke!)
  g.box(B - 14, 0, MID_Z - 11, B + 7, FLOOR_Y + 28, MID_Z + 11, PALETTE.stoneDeep);
  g.box(B - 12, FLOOR_Y + 29, MID_Z - 9, B + 6, FLOOR_Y + 42, MID_Z + 9, PALETTE.stoneMid);
  g.box(B - 7, FLOOR_Y + 43, MID_Z - 7, B + 6, 148, MID_Z + 7, PALETTE.stoneMid);
  for (const bandY of [PLATE + 12, PLATE + 26, 144, 148]) {
    g.box(B - 8, bandY, MID_Z - 8, B + 7, bandY + 2, MID_Z + 8, PALETTE.ironDark, 'metal');
  }
  // Clean EMPTY warming firebox opening westward + CONTINUOUS HOLLOW FLUE straight to open sky (y = 152)
  g.clearBox(B - 16, FLOOR_Y + 4, MID_Z - 6, B + 1, FLOOR_Y + 18, MID_Z + 6);
  g.clearBox(B - 3, FLOOR_Y + 18, MID_Z - 3, B + 2, 152, MID_Z + 3);
  g.box(B - 16, FLOOR_Y + 19, MID_Z - 8, B - 13, FLOOR_Y + 21, MID_Z + 8, PALETTE.timberDark);

  // 6. Iron-Barred Heavy Timber-Framed Pass-Through Real Glass Windows (16 glassPanes >= 16)
  // Front: 2 lower + 2 upper (4 glassPanes)
  for (const wx of [52, 148]) {
    buildIronBarredWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR_Y + 16,
      halfW: 6,
      height: 18,
      paneRecords,
    });
    buildIronBarredWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: MID_Y + 8,
      halfW: 6,
      height: 16,
      paneRecords,
    });
  }
  // Rear: 2 lower + 2 upper (4 glassPanes)
  for (const wx of [52, 148]) {
    buildIronBarredWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR_Y + 16,
      halfW: 6,
      height: 18,
      paneRecords,
    });
    buildIronBarredWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: MID_Y + 8,
      halfW: 6,
      height: 16,
      paneRecords,
    });
  }
  // Left: 2 lower (flanking freight dock) + 2 upper (4 glassPanes)
  for (const wz of [48, 132]) {
    buildIronBarredWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR_Y + 16,
      halfW: 6,
      height: 18,
      paneRecords,
    });
    buildIronBarredWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: MID_Y + 8,
      halfW: 6,
      height: 16,
      paneRecords,
    });
  }
  // Right (flanking warming stove chimney): 2 lower + 2 upper (4 glassPanes)
  for (const wz of [50, 130]) {
    buildIronBarredWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR_Y + 16,
      halfW: 6,
      height: 18,
      paneRecords,
    });
    buildIronBarredWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: MID_Y + 8,
      halfW: 6,
      height: 16,
      paneRecords,
    });
  }

  // 7. Damp-Proof Pitched Slate & Taut Indigo-Canvas Hybrid Roof
  const roofStartY = PLATE + 1;
  const roofPeakH = 42;
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const halfD = Math.max(4, Math.floor((D_WALL - C) * 0.5) + 7 - Math.round(dy * 1.4));
    const gy = roofStartY + dy;
    const isTimberRib = dy % 6 === 0 || dy >= roofPeakH - 2;
    const isCanvasBand = dy >= 10 && dy <= 28 && dy % 6 !== 0;
    const col = isTimberRib
      ? PALETTE.timberDark
      : (isCanvasBand ? (dy % 4 === 0 ? PALETTE.canvasAmber : PALETTE.canvasIndigo) : PALETTE.slateRoof);
    g.box(A - 6, gy, MID_Z - halfD, B + 6, gy, MID_Z + halfD, col);
    if (halfD > 6 && dy < roofPeakH - 3) {
      g.clearBox(A + 4, gy, MID_Z - halfD + 4, B - 4, gy, MID_Z + halfD - 4);
    }
    const gableHalf = Math.max(0, halfD - 5);
    if (gableHalf > 0) {
      g.box(A, gy, MID_Z - gableHalf, A + 4, gy, MID_Z + gableHalf, PALETTE.timberMid);
      g.box(B - 4, gy, MID_Z - gableHalf, B, gy, MID_Z + gableHalf, PALETTE.timberMid);
      g.box(A - 2, gy, MID_Z - gableHalf - 2, A, gy, MID_Z - gableHalf, PALETTE.ironDark, 'metal');
      g.box(A - 2, gy, MID_Z + gableHalf, A, gy, MID_Z + gableHalf + 2, PALETTE.ironDark, 'metal');
      g.box(B, gy, MID_Z - gableHalf - 2, B + 2, gy, MID_Z - gableHalf, PALETTE.ironDark, 'metal');
      g.box(B, gy, MID_Z + gableHalf, B + 2, gy, MID_Z + gableHalf + 2, PALETTE.ironDark, 'metal');
    }
  }
  // Re-clear stove chimney hollow flue cleanly through roof slope to open sky!
  g.clearBox(B - 3, FLOOR_Y + 18, MID_Z - 3, B + 2, 152, MID_Z + 3);

  // 8. Deep-Indigo & Amber Shadow-Caravan Curtains, Awnings & Camp Pennants (16 clothParts >= 14, pin='top')
  for (const [cx, cy, cz, cw, ch, tint] of [
    // 6 Front indigo/amber awnings & expedition camp banners
    [52, PLATE - 10, D_WALL + 4, 18, 16, 0x2c3c63],
    [148, PLATE - 10, D_WALL + 4, 18, 16, 0x2c3c63],
    [MID_X - 15, PLATE - 16, D_WALL + 5, 10, 24, 0xd99a38],
    [MID_X + 15, PLATE - 16, D_WALL + 5, 10, 24, 0xd99a38],
    [66, PLATE - 14, D_WALL + 4, 9, 20, 0x3e548a],
    [134, PLATE - 14, D_WALL + 4, 9, 20, 0x3e548a],
    // 4 Rear indigo & amber weather drapes
    [52, PLATE - 12, C - 4, 16, 18, 0x2c3c63],
    [82, PLATE - 14, C - 5, 10, 22, 0xd99a38],
    [118, PLATE - 14, C - 5, 10, 22, 0xd99a38],
    [148, PLATE - 12, C - 4, 16, 18, 0x2c3c63],
    // 3 Left freight-dock awnings & pennants
    [A - 4, PLATE - 10, 48, 16, 16, 0x2c3c63],
    [A - 4, PLATE - 12, MID_Z, 12, 20, 0xd99a38],
    [A - 4, PLATE - 10, 132, 16, 16, 0x3e548a],
    // 3 Right eave banners flanking stove chimney
    [B + 4, PLATE - 12, 50, 14, 20, 0x2c3c63],
    [B + 4, PLATE - 12, 130, 14, 20, 0x2c3c63],
    [B + 5, PLATE - 14, 68, 9, 22, 0xd99a38],
  ]) {
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(cw * VS).toFixed(4),
      h: +(ch * VS).toFixed(4),
      tint,
    });
  }

  // 9. Walkable Interior: Supply Ledger Counter, Expedition Gear Racks & Map Table
  // East Supply Ledger Counter near warming stove
  g.box(114, FLOOR_Y + 1, 104, 148, FLOOR_Y + 11, 118, PALETTE.timberDark);
  g.box(113, FLOOR_Y + 12, 103, 149, FLOOR_Y + 13, 119, PALETTE.timberWarm);
  g.box(122, FLOOR_Y + 14, 108, 134, FLOOR_Y + 15, 114, PALETTE.parchment);
  // West Expedition Gear Rack (pickaxes, climbing ropes & lanterns)
  g.box(A + 8, FLOOR_Y + 1, 56, A + 16, FLOOR_Y + 22, 104, PALETTE.timberDark);
  for (const gz of [64, 78, 92]) {
    g.box(A + 12, FLOOR_Y + 4, gz, A + 12, FLOOR_Y + 28, gz, PALETTE.timberWarm);
    g.box(A + 10, FLOOR_Y + 26, gz - 3, A + 14, FLOOR_Y + 28, gz + 3, PALETTE.ironSteel, 'metal');
  }
  // Central-West Delver Map & Briefing Table
  g.box(64, FLOOR_Y + 1, 78, 92, FLOOR_Y + 10, 98, PALETTE.timberMid);
  g.box(67, FLOOR_Y + 11, 81, 89, FLOOR_Y + 12, 95, PALETTE.parchment);

  // Amber Delver Lanterns (emissive_lamp) inside hall, at portal & under pulley jib
  for (const [lx, lz] of [
    [66, 66],
    [130, 66],
    [66, 116],
    [130, 116],
  ]) {
    buildAmberLantern(g, lx, PLATE - 15, lz);
  }
  buildAmberLantern(g, MID_X - 14, FLOOR_Y + 32, D_WALL + 4);
  buildAmberLantern(g, MID_X + 14, FLOOR_Y + 32, D_WALL + 4);
  buildAmberLantern(g, dockX0 + 3, FLOOR_Y + 28, dockZ1 - 6);

  // Align glass panes & cloth parts to exact occupied mesh center
  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +((gy - GRADE) * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: toLocal(p.x, p.y, p.z),
        size: [p.w, p.h],
        rotation: [0, p.rotY || 0, 0],
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : clothRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.055,
        phase: idx * 0.55,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 1,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    clothPartCount: clothRecords.length,
    facilities: HEARTH_FACILITIES,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'dark_stone_delver_camp_plinth_and_freight_dock',
  });

  const handle = finish(id, g, ctx, {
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
  handle.kineticParts = kineticParts;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;

  return shiftHandleY(handle, MIN_Y);
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_delver_camp_entry',
    role: 'enter_delver_camp',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 0, z: 3.438 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 0, z: 5.0 }) }),
  }),
  Object.freeze({
    id: 'sock_delver_camp_stove',
    role: 'tend_warming_stove',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.2, y: 0, z: 0.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.0, y: 0.375, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.8, y: 0, z: 0.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([8.25, 7.5]),
  heightM: 4.75,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'delver_camp_main_door',
      kind: 'door',
      socket: 'sock_delver_camp_entry',
      at: Object.freeze([-1.6, 0, 3.438]),
    }),
    Object.freeze({
      id: 'delver_camp_hearth_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_delver_camp_stove',
      at: Object.freeze([3.0, 0.375, 0.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.5,5,8],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[-1.6,0,3.438],"yaw":0,"sizeM":[1.6,2.3,0.5],"options":["camp_door"]},{"id":"finish_trim","kind":"wall","at":[-1.6565,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"entry_door_alt","kind":"door","at":[1.6,0,3.438],"yaw":0,"sizeM":[1.6,2.3,0.5],"options":["camp_door_alt"]},{"id":"finish_trim_alt","kind":"wall","at":[1.6565,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"delver_gear_and_briefing_hall","floorId":0,"kind":"hall","x":-1.6565,"z":0,"hx":2.1565,"hz":3.438,"floorY":0,"ceiling":4},{"roomId":"supply_ledger_and_hearth_alcove","floorId":0,"kind":"alcove","x":1.875,"z":0,"hx":1.375,"hz":3.438,"floorY":0,"ceiling":4}],"connectors":[{"id":"hall_to_supply_alcove","kind":"door","from":"delver_gear_and_briefing_hall","to":"supply_ledger_and_hearth_alcove","points":[[0.2,0,0],[0.9,0,0]]}],"targets":[{"id":"briefing_target","kind":"room","at":[-1.6565,0,0]},{"id":"supply_target","kind":"room","at":[1.875,0,0]}],"parts":[{"id":"entry_door","roomId":"delver_gear_and_briefing_hall"},{"id":"finish_trim","roomId":"delver_gear_and_briefing_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"delver_gear_and_briefing_hall","floorId":0,"kind":"hall","x":1.6565,"z":0,"hx":2.1565,"hz":3.438,"floorY":0,"ceiling":4},{"roomId":"supply_ledger_and_hearth_alcove","floorId":0,"kind":"alcove","x":-1.875,"z":0,"hx":1.375,"hz":3.438,"floorY":0,"ceiling":4}],"connectors":[{"id":"hall_to_supply_alcove_alt","kind":"door","from":"delver_gear_and_briefing_hall","to":"supply_ledger_and_hearth_alcove","points":[[-0.2,0,0],[-0.9,0,0]]}],"targets":[{"id":"briefing_target","kind":"room","at":[1.6565,0,0]},{"id":"supply_target","kind":"room","at":[-1.875,0,0]}],"parts":[{"id":"entry_door_alt","roomId":"delver_gear_and_briefing_hall"},{"id":"finish_trim_alt","roomId":"delver_gear_and_briefing_hall"}]},{"id":"camp_door","kind":"door","frame":"timber_arch","sizeM":[1.6,2.3,0.5]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"camp_door_alt","kind":"door","frame":"timber_arch","sizeM":[1.6,2.3,0.5]}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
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
