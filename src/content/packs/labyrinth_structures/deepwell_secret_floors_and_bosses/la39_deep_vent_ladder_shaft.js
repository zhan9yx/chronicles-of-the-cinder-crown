// Deepwell Ventilation Ladder Shaft House (c9_dws_str_deep_vent_ladder_shaft)
// 1-story dressed-stone ventilation tower & shaft-collar maintenance house: grounded cofferdam
// plinth & stepped stone buttresses, central through-going ventilation shaft with wrought-iron
// climbing ladder, safety cage & multi-level timber inspection landings, iron-grated intake
// louvers, 4-corner copper wind-scoop cowls & static upper turbine/pulley (kineticMetadata),
// 24 iron-mullioned pass-through glass windows, 16 red/white wind-test streamers & dust curtains,
// signal copper lamps, and interior damper-wheel console & climbing-rope rack.

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_deep_vent_ladder_shaft';

const VS = 1 / 16; // 0.0625m voxel size
const GRADE = 14; // 0.875m buried foundation skirt
const MIN_Y = +(0 - GRADE * VS).toFixed(5); // -0.875m

const DIM_X = 168;
const DIM_Y = 210;
const DIM_Z = 168;

const A = 26;
const B = 142;
const C = 26;
const D_WALL = 142;
const MID_X = Math.floor((A + B) * 0.5); // 84
const MID_Z = Math.floor((C + D_WALL) * 0.5); // 84

const FLOOR1_Y = GRADE; // 14 (0.0m)
const MID_Y = 54; // +2.50m collar-house intake belt & cornice
const PLATE = 94; // +5.00m collar-house roof plate & upper tower base
const TOWER_MID = 132; // +7.375m mid-tower inspection gallery belt
const TOWER_TOP = 168; // +9.625m tower parapet & copper cowl deck
const ROOF_PEAK = 198; // +11.50m central copper vent hood peak

const qPaint = (kind, hex, step = 2) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(x - (x % step), y - (y % step), z - (z % step));
};

const PALETTE = Object.freeze({
  stoneDark: qPaint('ashlar', 0x34393f, 8),
  stoneMid: qPaint('ashlar', 0x4d545c, 8),
  stoneLight: qPaint('ashlar', 0x6e7680, 8),
  stoneTrim: qPaint('ashlar', 0x858d96, 8),
  ironDark: qPaint('metal', 0x262a30, 8),
  ironMid: qPaint('metal', 0x3b414a, 8),
  copperPipe: qPaint('metal', 0xb3643b, 4),
  copperBright: qPaint('metal', 0xd48455, 4),
  copperPatina: qPaint('metal', 0x4d7d72, 4),
  brassWheel: paint('metal', 0xc99c42),
  timberDark: qPaint('timber', 0x4c3728, 4),
  timberMid: qPaint('timber', 0x6e5139, 4),
  ropeHemp: paint('silk', 0xb89d6c),
  signalAmber: 0xffb347,
  signalGreen: 0x72e0a8,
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

export const spec = Object.freeze({
  id: entryId,
  shortName: 'deep_vent_ladder_shaft',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR1_Y) * VS).toFixed(3)]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(3),
    widthMeters: +(22 * VS).toFixed(3),
    heightMeters: +(36 * VS).toFixed(3),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'vent_shaft_collar_hall',
      name: 'Deepwell Ventilation Shaft Collar & Maintenance Hall',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
  ]),
});

const STATIC_KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'upper_copper_vent_turbine',
    kind: 'static_voxel_rotor',
    axis: 'y',
    center: Object.freeze([0, +((TOWER_TOP - 8 - GRADE) * VS).toFixed(3), 0]),
    radiusMeters: +(14 * VS).toFixed(3),
  }),
  Object.freeze({
    id: 'shaft_maintenance_pulley_hoist',
    kind: 'static_voxel_pulley',
    axis: 'x',
    center: Object.freeze([0, +((TOWER_MID - 6 - GRADE) * VS).toFixed(3), +((-14) * VS).toFixed(3)]),
    radiusMeters: +(4 * VS).toFixed(3),
  }),
]);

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
        if (cells[zOff + x] !== 0) {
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

function buildIronInspectionWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords, tint = 0xd2e4e8 }) {
  const y1 = y0 + height;
  const midBar = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;
  const proj = 3;

  if (isFrontRear) {
    const zMin = Math.min(plane - 5, plane + outDir * proj);
    const zMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 2, centerU + halfW + 2, y0 - 1, plane + outDir * (proj + 1), PALETTE.stoneTrim, 'ashlar');
    g.box(centerU - halfW - 2, y1 + 1, plane - 2, centerU + halfW + 2, y1 + 3, plane + outDir * (proj + 1), PALETTE.stoneLight, 'ashlar');
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * proj, PALETTE.ironDark, 'metal');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * proj, PALETTE.ironDark, 'metal');
    g.box(centerU, y0, plane, centerU, y1, plane + outDir * (proj - 1), PALETTE.ironMid, 'metal');
    g.box(centerU - halfW, midBar, plane, centerU + halfW, midBar, plane + outDir * (proj - 1), PALETTE.ironMid, 'metal');
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * (proj + 1),
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint,
    });
  } else {
    const xMin = Math.min(plane - 5, plane + outDir * proj);
    const xMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 2, y0 - 2, centerU - halfW - 2, plane + outDir * (proj + 1), y0 - 1, centerU + halfW + 2, PALETTE.stoneTrim, 'ashlar');
    g.box(plane - 2, y1 + 1, centerU - halfW - 2, plane + outDir * (proj + 1), y1 + 3, centerU + halfW + 2, PALETTE.stoneLight, 'ashlar');
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * proj, y1, centerU - halfW, PALETTE.ironDark, 'metal');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * proj, y1, centerU + halfW + 2, PALETTE.ironDark, 'metal');
    g.box(plane, y0, centerU, plane + outDir * (proj - 1), y1, centerU, PALETTE.ironMid, 'metal');
    g.box(plane, midBar, centerU - halfW, plane + outDir * (proj - 1), midBar, centerU + halfW, PALETTE.ironMid, 'metal');
    paneRecords.push({
      x: plane + outDir * (proj + 1),
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI * 0.5,
      tint,
    });
  }
}

function buildIronIntakeLouver(g, face, plane, centerU, y0, halfW, height) {
  const y1 = y0 + height;
  const out = face === 'front' || face === 'right' ? 1 : -1;
  if (face === 'front' || face === 'rear') {
    g.box(centerU - halfW - 2, y0 - 1, plane, centerU + halfW + 2, y1 + 1, plane + out * 3, PALETTE.stoneTrim, 'ashlar');
    g.clearBox(centerU - halfW, y0, Math.min(plane - 1, plane + out * 3), centerU + halfW, y1, Math.max(plane - 1, plane + out * 3));
    for (let ly = y0 + 1; ly <= y1 - 1; ly += 3) {
      g.box(centerU - halfW, ly, plane + out, centerU + halfW, ly + 1, plane + out * 2, PALETTE.ironDark, 'metal');
    }
    g.box(centerU, y0, plane + out, centerU, y1, plane + out * 2, PALETTE.ironMid, 'metal');
  } else {
    g.box(plane, y0 - 1, centerU - halfW - 2, plane + out * 3, y1 + 1, centerU + halfW + 2, PALETTE.stoneTrim, 'ashlar');
    g.clearBox(Math.min(plane - 1, plane + out * 3), y0, centerU - halfW, Math.max(plane - 1, plane + out * 3), y1, centerU + halfW);
    for (let ly = y0 + 1; ly <= y1 - 1; ly += 3) {
      g.box(plane + out, ly, centerU - halfW, plane + out * 2, ly + 1, centerU + halfW, PALETTE.ironDark, 'metal');
    }
    g.box(plane + out, y0, centerU, plane + out * 2, y1, centerU, PALETTE.ironMid, 'metal');
  }
}

function buildCopperSignalLamp(g, x, y, z, hangLen = 4, isGreen = false) {
  if (hangLen > 0) {
    g.box(x, y + 3, z, x, y + 3 + hangLen, z, PALETTE.ironDark, 'metal');
  }
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, PALETTE.copperPipe, 'metal');
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, isGreen ? PALETTE.signalGreen : PALETTE.signalAmber, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 1, z + 2, PALETTE.copperPipe, 'metal');
}

function buildCornerCopperCowl(g, cx, cz, yBase) {
  // Sculpted 4-corner copper wind-scoop vent cowl atop the tower parapet
  g.box(cx - 5, yBase, cz - 5, cx + 5, yBase + 3, cz + 5, PALETTE.stoneTrim, 'ashlar');
  g.box(cx - 4, yBase + 4, cz - 4, cx + 4, yBase + 11, cz + 4, PALETTE.copperPipe, 'metal');
  g.clearBox(cx - 2, yBase + 4, cz - 2, cx + 2, yBase + 13, cz + 2);
  g.box(cx - 6, yBase + 12, cz - 6, cx + 6, yBase + 16, cz + 6, PALETTE.copperPatina, 'metal');
  g.box(cx - 4, yBase + 17, cz - 4, cx + 4, yBase + 19, cz + 4, PALETTE.copperBright, 'metal');
  g.box(cx - 1, yBase + 20, cz - 1, cx + 1, yBase + 24, cz + 1, PALETTE.brassWheel, 'metal');
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const paneRecords = [];
  const clothRecords = [];

  const typedStamp = (s, def) => (u0, v0, d0, u1, v1, d1, col, key) => s(u0, v0, d0, u1, v1, d1, col, key ?? def);
  const frontStamp = typedStamp(wallFrame(g, 'front', D_WALL), 'ashlar');
  const rearStamp = typedStamp(wallFrame(g, 'rear', C), 'ashlar');
  const leftStamp = typedStamp(wallFrame(g, 'left', A), 'ashlar');
  const rightStamp = typedStamp(wallFrame(g, 'right', B), 'ashlar');

  // 1. Heavy Dressed-Stone Cofferdam Plinth & 4-Way Steps (100% grounded to gy = 0)
  g.box(A - 8, 0, C - 8, B + 8, 6, D_WALL + 8, PALETTE.stoneDark, 'ashlar');
  g.box(A - 6, 7, C - 6, B + 6, FLOOR1_Y - 2, D_WALL + 6, PALETTE.stoneMid, 'ashlar');
  g.box(A - 4, FLOOR1_Y - 1, C - 4, B + 4, FLOOR1_Y, D_WALL + 4, PALETTE.stoneLight, 'ashlar');
  g.box(A + 5, FLOOR1_Y, C + 5, B - 5, FLOOR1_Y, D_WALL - 5, PALETTE.stoneMid, 'ashlar');

  // Front & Rear stone maintenance entrance steps grounded to gy = 0
  for (let s = 0; s < 3; s++) {
    const sy = FLOOR1_Y - 1 - s * 3;
    const hw = 16 + s * 2;
    const d0 = 6 + s * 3;
    const d1 = d0 + 2;
    g.box(MID_X - hw, 0, D_WALL + d0, MID_X + hw, sy, D_WALL + d1, s % 2 === 0 ? PALETTE.stoneLight : PALETTE.stoneMid, 'ashlar');
    g.box(MID_X - hw, 0, C - d1, MID_X + hw, sy, C - d0, s % 2 === 0 ? PALETTE.stoneLight : PALETTE.stoneMid, 'ashlar');
  }

  // 2. Lower 1-Story Stone Shaft-Collar Maintenance House Walls (FLOOR1_Y .. PLATE)
  g.box(A, FLOOR1_Y + 1, D_WALL - 4, B, PLATE, D_WALL, PALETTE.stoneMid, 'ashlar');
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 4, PALETTE.stoneMid, 'ashlar');
  g.box(A, FLOOR1_Y + 1, C, A + 4, PLATE, D_WALL, PALETTE.stoneMid, 'ashlar');
  g.box(B - 4, FLOOR1_Y + 1, C, B, PLATE, D_WALL, PALETTE.stoneMid, 'ashlar');

  // Heavy horizontal rusticated stone belt courses & collar parapet cornice
  for (const [by, col, proj] of [
    [FLOOR1_Y + 12, PALETTE.stoneLight, 2],
    [MID_Y - 1, PALETTE.stoneTrim, 4],
    [MID_Y + 2, PALETTE.stoneDark, 2],
    [PLATE - 3, PALETTE.stoneTrim, 5],
    [PLATE, PALETTE.stoneLight, 3],
  ]) {
    g.box(A - proj, by, D_WALL - 1, B + proj, by + 1, D_WALL + proj, col, 'ashlar');
    g.box(A - proj, by, C - proj, B + proj, by + 1, C + 1, col, 'ashlar');
    g.box(A - proj, by, C - proj, A + 1, by + 1, D_WALL + proj, col, 'ashlar');
    g.box(B - 1, by, C - proj, B + proj, by + 1, D_WALL + proj, col, 'ashlar');
  }

  // Full-height stepped stone corner & bay buttresses (grounded to gy = 0)
  for (const px of [A + 4, A + 32, MID_X - 18, MID_X + 18, B - 32, B - 4]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.stoneDark, trim: PALETTE.stoneTrim });
    steppedPier(rearStamp, { center: px, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.stoneDark, trim: PALETTE.stoneTrim });
  }
  for (const pz of [C + 4, C + 32, MID_Z - 18, MID_Z + 18, D_WALL - 32, D_WALL - 4]) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.stoneDark, trim: PALETTE.stoneTrim });
    steppedPier(rightStamp, { center: pz, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.stoneDark, trim: PALETTE.stoneTrim });
  }

  // Front & Rear Arched Maintenance Doorways (walkable pass-through)
  for (let dx = -11; dx <= 11; dx++) {
    const archH = 25 + Math.floor(Math.sqrt(Math.max(0, 121 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 6, MID_X + dx, FLOOR1_Y + archH, D_WALL + 6);
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, C - 6, MID_X + dx, FLOOR1_Y + archH, C + 6);
  }
  for (const stamp of [frontStamp, rearStamp]) {
    archRing(stamp, {
      center: MID_X,
      spring: FLOOR1_Y + 25,
      radius: 11,
      thickness: 3,
      depth: 3,
      stone: PALETTE.stoneTrim,
      joint: PALETTE.stoneDark,
      key: PALETTE.copperPipe,
    });
  }

  // Collar-house flat stone roof deck with central open ventilation shaft throat
  g.box(A, PLATE - 1, C, B, PLATE + 1, D_WALL, PALETTE.stoneDark, 'ashlar');
  // Battlement parapet coping around collar-house roof edge
  for (let u = A; u <= B; u += 12) {
    g.box(u, PLATE + 2, D_WALL - 3, Math.min(u + 6, B), PLATE + 6, D_WALL, PALETTE.stoneLight, 'ashlar');
    g.box(u, PLATE + 2, C, Math.min(u + 6, B), PLATE + 6, C + 3, PALETTE.stoneLight, 'ashlar');
  }
  for (let v = C; v <= D_WALL; v += 12) {
    g.box(A, PLATE + 2, v, A + 3, PLATE + 6, Math.min(v + 6, D_WALL), PALETTE.stoneLight, 'ashlar');
    g.box(B - 3, PLATE + 2, v, B, PLATE + 6, Math.min(v + 6, D_WALL), PALETTE.stoneLight, 'ashlar');
  }

  // Exterior iron-grated intake louvers on Left & Right collar walls
  buildIronIntakeLouver(g, 'left', A, MID_Z, FLOOR1_Y + 14, 12, 24);
  buildIronIntakeLouver(g, 'right', B, MID_Z, FLOOR1_Y + 14, 12, 24);
  buildIronIntakeLouver(g, 'left', A, MID_Z, MID_Y + 8, 10, 22);
  buildIronIntakeLouver(g, 'right', B, MID_Z, MID_Y + 8, 10, 22);

  // 3. Upper Tall Square Stone Ventilation Tower (PLATE .. TOWER_TOP)
  const tA = A + 20; // 46
  const tB = B - 20; // 122
  const tC = C + 20; // 46
  const tD = D_WALL - 20; // 122
  g.box(tA, PLATE + 1, tD - 4, tB, TOWER_TOP, tD, PALETTE.stoneMid, 'ashlar');
  g.box(tA, PLATE + 1, tC, tB, TOWER_TOP, tC + 4, PALETTE.stoneMid, 'ashlar');
  g.box(tA, PLATE + 1, tC, tA + 4, TOWER_TOP, tD, PALETTE.stoneMid, 'ashlar');
  g.box(tB - 4, PLATE + 1, tC, tB, TOWER_TOP, tD, PALETTE.stoneMid, 'ashlar');

  // Tower corner pilasters & projecting mid/top cornices
  for (const [cx, cz] of [
    [tA, tC],
    [tB, tC],
    [tA, tD],
    [tB, tD],
  ]) {
    g.box(cx - 3, PLATE + 1, cz - 3, cx + 3, TOWER_TOP + 2, cz + 3, PALETTE.stoneDark, 'ashlar');
    g.box(cx - 4, TOWER_MID - 2, cz - 4, cx + 4, TOWER_MID + 1, cz + 4, PALETTE.stoneTrim, 'ashlar');
  }
  for (const [ty, proj] of [
    [TOWER_MID, 3],
    [TOWER_TOP - 2, 4],
  ]) {
    g.box(tA - proj, ty, tD - 1, tB + proj, ty + 2, tD + proj, PALETTE.stoneTrim, 'ashlar');
    g.box(tA - proj, ty, tC - proj, tB + proj, ty + 2, tC + 1, PALETTE.stoneTrim, 'ashlar');
    g.box(tA - proj, ty, tC - proj, tA + 1, ty + 2, tD + proj, PALETTE.stoneTrim, 'ashlar');
    g.box(tB - 1, ty, tC - proj, tB + proj, ty + 2, tD + proj, PALETTE.stoneTrim, 'ashlar');
  }

  // Iron-grated ventilation louvers on upper tower lower band (PLATE + 8 .. TOWER_MID - 6)
  buildIronIntakeLouver(g, 'front', tD, MID_X, PLATE + 10, 14, 18);
  buildIronIntakeLouver(g, 'rear', tC, MID_X, PLATE + 10, 14, 18);
  buildIronIntakeLouver(g, 'left', tA, MID_Z, PLATE + 10, 14, 18);
  buildIronIntakeLouver(g, 'right', tB, MID_Z, PLATE + 10, 14, 18);

  // 4-Corner Copper Wind-Scoop Cowls + Central Pitched Patinated-Copper Vent Pavilion Hood
  buildCornerCopperCowl(g, tA + 1, tC + 1, TOWER_TOP);
  buildCornerCopperCowl(g, tB - 1, tC + 1, TOWER_TOP);
  buildCornerCopperCowl(g, tA + 1, tD - 1, TOWER_TOP);
  buildCornerCopperCowl(g, tB - 1, tD - 1, TOWER_TOP);

  // Open corner columns carrying central copper vent hood above shaft throat
  for (const [px, pz] of [
    [MID_X - 20, MID_Z - 20],
    [MID_X + 20, MID_Z - 20],
    [MID_X - 20, MID_Z + 20],
    [MID_X + 20, MID_Z + 20],
  ]) {
    g.box(px - 2, TOWER_TOP, pz - 2, px + 2, TOWER_TOP + 14, pz + 2, PALETTE.ironDark, 'metal');
  }
  const hoodBase = TOWER_TOP + 12; // 180
  const hoodRise = ROOF_PEAK - hoodBase; // 18
  for (let dy = 0; dy <= hoodRise; dy++) {
    const y = hoodBase + dy;
    const half = Math.max(3, Math.round(28 * (1 - dy / (hoodRise + 2))));
    const col = dy % 3 === 0 ? PALETTE.copperPipe : PALETTE.copperPatina;
    g.box(MID_X - half, y, MID_Z - half, MID_X + half, y, MID_Z - half + 2, col, 'metal');
    g.box(MID_X - half, y, MID_Z + half - 2, MID_X + half, y, MID_Z + half, col, 'metal');
    g.box(MID_X - half, y, MID_Z - half, MID_X - half + 2, y, MID_Z + half, col, 'metal');
    g.box(MID_X + half - 2, y, MID_Z - half, MID_X + half, y, MID_Z + half, col, 'metal');
  }
  // Copper weather-vane finial spire
  g.box(MID_X - 1, ROOF_PEAK, MID_Z - 1, MID_X + 1, ROOF_PEAK + 8, MID_Z + 1, PALETTE.brassWheel, 'metal');
  g.box(MID_X - 7, ROOF_PEAK + 5, MID_Z, MID_X + 7, ROOF_PEAK + 6, MID_Z, PALETTE.copperBright, 'metal');

  // 4. Central Through-Going Ventilation Shaft, Wrought-Iron Climbing Ladder, Safety Cage & Landings
  const sHalf = 18;
  g.clearBox(MID_X - sHalf, FLOOR1_Y - 8, MID_Z - sHalf, MID_X + sHalf, TOWER_TOP + 11, MID_Z + sHalf);
  // Shaft pit bottom lining (stays above gy = 0 so foundation stays solidly grounded)
  g.box(MID_X - sHalf - 2, 0, MID_Z - sHalf - 2, MID_X + sHalf + 2, FLOOR1_Y - 9, MID_Z + sHalf + 2, PALETTE.stoneDark, 'ashlar');
  // Shaft floor collar stone curb & iron safety guardrails (open at south ladder access)
  g.box(MID_X - sHalf - 2, FLOOR1_Y + 1, MID_Z - sHalf - 2, MID_X + sHalf + 2, FLOOR1_Y + 4, MID_Z - sHalf, PALETTE.stoneTrim, 'ashlar');
  g.box(MID_X - sHalf - 2, FLOOR1_Y + 1, MID_Z - sHalf - 2, MID_X - sHalf, FLOOR1_Y + 4, MID_Z + sHalf + 2, PALETTE.stoneTrim, 'ashlar');
  g.box(MID_X + sHalf, FLOOR1_Y + 1, MID_Z - sHalf - 2, MID_X + sHalf + 2, FLOOR1_Y + 4, MID_Z + sHalf + 2, PALETTE.stoneTrim, 'ashlar');
  // Iron handrail posts around shaft rim
  for (const [rx, rz] of [
    [MID_X - sHalf - 1, MID_Z - sHalf - 1],
    [MID_X + sHalf + 1, MID_Z - sHalf - 1],
    [MID_X - sHalf - 1, MID_Z + sHalf + 1],
    [MID_X + sHalf + 1, MID_Z + sHalf + 1],
  ]) {
    g.box(rx, FLOOR1_Y + 5, rz, rx, FLOOR1_Y + 16, rz, PALETTE.ironDark, 'metal');
  }
  g.box(MID_X - sHalf - 1, FLOOR1_Y + 15, MID_Z - sHalf - 1, MID_X + sHalf + 1, FLOOR1_Y + 16, MID_Z - sHalf - 1, PALETTE.ironMid, 'metal');
  g.box(MID_X - sHalf - 1, FLOOR1_Y + 15, MID_Z - sHalf - 1, MID_X - sHalf - 1, FLOOR1_Y + 16, MID_Z + sHalf + 1, PALETTE.ironMid, 'metal');
  g.box(MID_X + sHalf + 1, FLOOR1_Y + 15, MID_Z - sHalf - 1, MID_X + sHalf + 1, FLOOR1_Y + 16, MID_Z + sHalf + 1, PALETTE.ironMid, 'metal');

  // Continuous wrought-iron climbing ladder & safety cage hoops on North shaft wall
  const ladZ = MID_Z - sHalf + 2;
  g.box(MID_X - 4, FLOOR1_Y - 7, ladZ, MID_X - 3, TOWER_TOP - 2, ladZ + 1, PALETTE.ironDark, 'metal');
  g.box(MID_X + 3, FLOOR1_Y - 7, ladZ, MID_X + 4, TOWER_TOP - 2, ladZ + 1, PALETTE.ironDark, 'metal');
  for (let ry = FLOOR1_Y - 5; ry <= TOWER_TOP - 4; ry += 4) {
    g.box(MID_X - 3, ry, ladZ, MID_X + 3, ry, ladZ + 1, PALETTE.ironMid, 'metal');
  }
  // Safety cage iron hoops every 12 cells
  for (let hy = FLOOR1_Y + 18; hy <= TOWER_TOP - 8; hy += 12) {
    g.box(MID_X - 6, hy, ladZ + 1, MID_X - 6, hy, ladZ + 8, PALETTE.ironDark, 'metal');
    g.box(MID_X + 6, hy, ladZ + 1, MID_X + 6, hy, ladZ + 8, PALETTE.ironDark, 'metal');
    g.box(MID_X - 6, hy, ladZ + 8, MID_X + 6, hy, ladZ + 8, PALETTE.ironDark, 'metal');
  }

  // Multi-level interior timber inspection platforms inside shaft
  for (const py of [FLOOR1_Y + 34, PLATE - 4, TOWER_MID - 4]) {
    g.box(MID_X - sHalf + 1, py, MID_Z + 4, MID_X + sHalf - 1, py + 1, MID_Z + sHalf - 1, PALETTE.timberMid, 'timber');
    g.box(MID_X - sHalf + 1, py + 2, MID_Z + 4, MID_X + sHalf - 1, py + 2, MID_Z + 4, PALETTE.ironDark, 'metal');
  }

  // Static copper ventilation turbine blades in upper shaft throat (kineticParts: [], metadata recorded)
  const turbY = TOWER_TOP - 8;
  g.box(MID_X - 2, turbY - 3, MID_Z - 2, MID_X + 2, turbY + 3, MID_Z + 2, PALETTE.brassWheel, 'metal');
  g.box(MID_X - 15, turbY, MID_Z - 2, MID_X + 15, turbY + 1, MID_Z + 2, PALETTE.copperBright, 'metal');
  g.box(MID_X - 2, turbY, MID_Z - 15, MID_X + 2, turbY + 1, MID_Z + 15, PALETTE.copperBright, 'metal');

  // 5. Iron-Mullioned Pass-Through Real Glass Inspection Windows (24 panes >= 18)
  for (const [face, plane] of [
    ['front', D_WALL],
    ['rear', C],
  ]) {
    for (const wx of [A + 18, B - 18]) {
      buildIronInspectionWindow(g, { face, plane, centerU: wx, y0: FLOOR1_Y + 14, halfW: 6, height: 22, paneRecords });
      buildIronInspectionWindow(g, { face, plane, centerU: wx, y0: MID_Y + 8, halfW: 6, height: 22, paneRecords });
    }
  }
  for (const [face, plane] of [
    ['left', A],
    ['right', B],
  ]) {
    for (const wz of [C + 18, D_WALL - 18]) {
      buildIronInspectionWindow(g, { face, plane, centerU: wz, y0: FLOOR1_Y + 14, halfW: 6, height: 22, paneRecords });
      buildIronInspectionWindow(g, { face, plane, centerU: wz, y0: MID_Y + 8, halfW: 6, height: 22, paneRecords });
    }
  }
  // 8 Upper Vent-Tower Inspection Gallery Windows (2 per face at TOWER_MID + 5)
  for (const [face, plane] of [
    ['front', tD],
    ['rear', tC],
  ]) {
    for (const tx of [MID_X - 16, MID_X + 16]) {
      buildIronInspectionWindow(g, { face, plane, centerU: tx, y0: TOWER_MID + 5, halfW: 6, height: 18, paneRecords, tint: 0xe0f0f2 });
    }
  }
  for (const [face, plane] of [
    ['left', tA],
    ['right', tB],
  ]) {
    for (const tz of [MID_Z - 16, MID_Z + 16]) {
      buildIronInspectionWindow(g, { face, plane, centerU: tz, y0: TOWER_MID + 5, halfW: 6, height: 18, paneRecords, tint: 0xe0f0f2 });
    }
  }

  // 6. Hanging Wind-Test Red/White Streamers & Dust Curtains (16 clothParts >= 12, all pin: 'top')
  for (const [cx, cy, cz, clothW, clothH, tint] of [
    // 8 Red & White airflow-test streamers under upper tower cornice & copper cowls
    [tA + 12, TOWER_TOP - 4, tD + 5, 8, 28, 0xb83b32],
    [tB - 12, TOWER_TOP - 4, tD + 5, 8, 28, 0xebe6dc],
    [tA + 12, TOWER_TOP - 4, tC - 5, 8, 28, 0xebe6dc],
    [tB - 12, TOWER_TOP - 4, tC - 5, 8, 28, 0xb83b32],
    [tA - 5, TOWER_TOP - 4, tC + 12, 8, 28, 0xb83b32],
    [tA - 5, TOWER_TOP - 4, tD - 12, 8, 28, 0xebe6dc],
    [tB + 5, TOWER_TOP - 4, tC + 12, 8, 28, 0xebe6dc],
    [tB + 5, TOWER_TOP - 4, tD - 12, 8, 28, 0xb83b32],
    // 4 Heavy dust-screen curtains flanking Front & Rear maintenance doorways
    [MID_X - 12, FLOOR1_Y + 34, D_WALL + 4, 8, 28, 0x8f8474],
    [MID_X + 12, FLOOR1_Y + 34, D_WALL + 4, 8, 28, 0x8f8474],
    [MID_X - 12, FLOOR1_Y + 34, C - 4, 8, 28, 0x8f8474],
    [MID_X + 12, FLOOR1_Y + 34, C - 4, 8, 28, 0x8f8474],
    // 4 Interior shaft-collar draft-indicator pennants
    [MID_X - 24, PLATE - 10, MID_Z - 14, 8, 24, 0xb83b32],
    [MID_X + 24, PLATE - 10, MID_Z - 14, 8, 24, 0xebe6dc],
    [MID_X - 24, PLATE - 10, MID_Z + 14, 8, 24, 0xebe6dc],
    [MID_X + 24, PLATE - 10, MID_Z + 14, 8, 24, 0xb83b32],
  ]) {
    const topY = Math.round(cy + clothH * 0.5);
    g.box(cx - 4, topY, cz, cx + 4, topY, cz, PALETTE.ironDark, 'metal');
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(clothW * VS).toFixed(4),
      h: +(clothH * VS).toFixed(4),
      tint,
    });
  }

  // 7. Walkable Interior Maintenance Collar Hall: Damper Hand-Wheel Console & Climbing-Rope Rack
  // West-side ventilation damper valve hand-wheel console
  g.box(A + 10, FLOOR1_Y + 1, MID_Z - 14, A + 22, FLOOR1_Y + 11, MID_Z + 14, PALETTE.stoneDark, 'ashlar');
  g.box(A + 9, FLOOR1_Y + 12, MID_Z - 15, A + 23, FLOOR1_Y + 13, MID_Z + 15, PALETTE.timberMid, 'timber');
  // Sculpted brass damper hand-wheels on console
  for (const wz of [MID_Z - 7, MID_Z + 7]) {
    g.box(A + 15, FLOOR1_Y + 14, wz - 1, A + 17, FLOOR1_Y + 20, wz + 1, PALETTE.ironDark, 'metal');
    g.box(A + 14, FLOOR1_Y + 19, wz - 4, A + 18, FLOOR1_Y + 21, wz + 4, PALETTE.brassWheel, 'metal');
  }

  // East-side climbing rope & harness timber rack
  g.box(B - 18, FLOOR1_Y + 1, MID_Z - 16, B - 10, FLOOR1_Y + 32, MID_Z - 14, PALETTE.timberDark, 'timber');
  g.box(B - 18, FLOOR1_Y + 1, MID_Z + 14, B - 10, FLOOR1_Y + 32, MID_Z + 16, PALETTE.timberDark, 'timber');
  for (const ry of [FLOOR1_Y + 10, FLOOR1_Y + 20, FLOOR1_Y + 30]) {
    g.box(B - 16, ry, MID_Z - 15, B - 12, ry + 1, MID_Z + 15, PALETTE.timberMid, 'timber');
  }
  // Coiled hemp ropes hanging on rack pegs
  for (const rz of [MID_Z - 8, MID_Z, MID_Z + 8]) {
    g.box(B - 17, FLOOR1_Y + 12, rz - 2, B - 11, FLOOR1_Y + 19, rz + 2, PALETTE.ropeHemp, 'silk');
    g.box(B - 17, FLOOR1_Y + 22, rz - 2, B - 11, FLOOR1_Y + 28, rz + 2, PALETTE.ropeHemp, 'silk');
  }

  // 8. Upper & Lower Shaft Signal Copper Lamps (emissive_lamp)
  buildCopperSignalLamp(g, MID_X - 15, FLOOR1_Y + 34, D_WALL + 5, 4, false);
  buildCopperSignalLamp(g, MID_X + 15, FLOOR1_Y + 34, D_WALL + 5, 4, true);
  buildCopperSignalLamp(g, MID_X - 15, FLOOR1_Y + 34, C - 5, 4, false);
  buildCopperSignalLamp(g, MID_X + 15, FLOOR1_Y + 34, C - 5, 4, true);
  buildCopperSignalLamp(g, MID_X, TOWER_TOP - 6, tD + 5, 4, true);
  buildCopperSignalLamp(g, MID_X, TOWER_TOP - 6, tC - 5, 4, false);
  buildCopperSignalLamp(g, MID_X - 14, FLOOR1_Y + 30, MID_Z - 14, 5, false);
  buildCopperSignalLamp(g, MID_X + 14, PLATE - 10, MID_Z + 14, 5, true);
  buildCopperSignalLamp(g, MID_X, TOWER_MID + 10, MID_Z - 12, 4, false);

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
        phase: idx * 0.43,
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
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'dressed_stone_shaft_cofferdam_and_stepped_buttresses',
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
  handle.kineticMetadata = STATIC_KINETIC_METADATA;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;

  return shiftHandleY(handle, MIN_Y);
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_vent_ladder_collar',
    role: 'descend_vent_shaft',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.25 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([9.0, 9.0]),
  heightM: 9.0,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'vent_shaft_station',
      kind: 'station',
      domain: 'gathering',
      socket: 'sock_vent_ladder_collar',
      at: Object.freeze([0, 0, 0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9,9,9],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,3.313],"yaw":0,"sizeM":[1.75,2.25,0.5],"options":["vent_door"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"vent_shaft_collar_hall","floorId":0,"kind":"shaft_hall","x":0,"z":0,"hx":3.313,"hz":3.313,"floorY":0,"ceiling":4.5}],"connectors":[],"targets":[{"id":"vent_target","kind":"room","at":[0,0,0]}],"parts":[{"id":"entry_door","roomId":"vent_shaft_collar_hall"},{"id":"finish_trim","roomId":"vent_shaft_collar_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"vent_shaft_collar_hall","floorId":0,"kind":"shaft_hall","x":0,"z":0,"hx":3.188,"hz":3.313,"floorY":0,"ceiling":4.5}],"connectors":[],"targets":[{"id":"vent_target","kind":"room","at":[0.25,0,0]}],"parts":[{"id":"entry_door","roomId":"vent_shaft_collar_hall"},{"id":"finish_trim","roomId":"vent_shaft_collar_hall"}]},{"id":"vent_door","kind":"door","frame":"iron_hatch","sizeM":[1.75,2.25,0.5]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
