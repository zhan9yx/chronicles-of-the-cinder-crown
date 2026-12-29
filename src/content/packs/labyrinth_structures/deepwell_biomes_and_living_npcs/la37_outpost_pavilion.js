// Deepwell Expedition Outpost Lookout Pavilion (c7_dw_camp_outpost_pavilion)
// 1-story fortified watch pavilion: dressed-stone plinth & 4-directional steps, thick stone
// half-parapet with heavy timber posts & diagonal eave struts, double-eave pyramidal timber-shingle
// roof crowned by a tall bronze-bell lookout beacon cupola, corner weapon/shield racks & crates,
// 16 outpost flags/canvas curtains, 24 real glass windows, signal lanterns, and walkable interior
// with a sculpted terrain sand-table, duty benches, and hanging map boards.

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_camp_outpost_pavilion';

const VS = 1 / 16; // 0.0625m voxel size
const GRADE = 14; // 0.875m buried foundation skirt
const MIN_Y = +(0 - GRADE * VS).toFixed(5); // -0.875m

const DIM_X = 180;
const DIM_Y = 186;
const DIM_Z = 180;

const A = 26;
const B = 154;
const C = 26;
const D_WALL = 154;
const MID_X = Math.floor((A + B) * 0.5); // 90
const MID_Z = Math.floor((C + D_WALL) * 0.5); // 90

const FLOOR1_Y = GRADE; // 14 (0.0m)
const MID_Y = 46; // +2.0m top of stone half-parapet wall
const PLATE = 88; // +4.625m main pavilion eave plate
const TIER2_Y = 112; // +6.125m lower roof ridge / upper tier base
const CUPOLA_Y = 128; // +7.125m lookout bell cupola floor
const CUPOLA_TOP = 158; // +9.0m lookout bell cupola eaves
const SPIRE_TOP = 178; // +10.25m beacon spire finial

const PALETTE = Object.freeze({
  stoneDark: 0x42474c,
  stoneMid: 0x5c6268,
  stoneLight: 0x7c8287,
  stoneJoint: 0x34383d,
  mossStone: 0x495b48,
  timberDark: 0x3d2b1f,
  timberMid: 0x5b412d,
  timberWarm: 0x7c5a3e,
  shingleDark: 0x44352a,
  shingleMid: 0x5d4837,
  shingleLight: 0x745a44,
  sandTable: 0xc2ab82,
  parchment: 0xd6caa8,
  crateSand: 0x9b7c54,
  shieldRed: 0x8d3b32,
  ironDark: 0x2b2f35,
  bronzeDark: 0x6b532e,
  bronzeBright: 0xb8944c,
  copperCap: 0x4e7a6d,
  lanternGlow: 0xffd47e,
});

// Semantic surface material shaders (1-voxel paint):
// ashlar: dressed stone plinth/steps/half-parapet | timber: outpost posts/walls/benches/crates
// tile: double-eave pyramidal shingle roof | metal: iron/bronze bell/verdigris copper spire
// plaster: sand-table terrain and parchment map boards
const MAT = Object.freeze({
  stoneDark: paint('ashlar', PALETTE.stoneDark),
  stoneMid: paint('ashlar', PALETTE.stoneMid),
  stoneLight: paint('ashlar', PALETTE.stoneLight),
  mossStone: paint('ashlar', PALETTE.mossStone),
  timberDark: paint('timber', PALETTE.timberDark),
  timberMid: paint('timber', PALETTE.timberMid),
  timberWarm: paint('timber', PALETTE.timberWarm),
  shingleDark: paint('tile', PALETTE.shingleDark),
  shingleMid: paint('tile', PALETTE.shingleMid),
  shingleLight: paint('tile', PALETTE.shingleLight),
  sandTable: paint('plaster', PALETTE.sandTable),
  parchment: paint('plaster', PALETTE.parchment),
  crateSand: paint('timber', PALETTE.crateSand),
  shieldRed: paint('timber', PALETTE.shieldRed),
  ironDark: paint('metal', PALETTE.ironDark),
  bronzeDark: paint('metal', PALETTE.bronzeDark),
  bronzeBright: paint('metal', PALETTE.bronzeBright),
  copperCap: paint('metal', PALETTE.copperCap),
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
  shortName: 'outpost_pavilion',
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
    widthMeters: +(24 * VS).toFixed(3),
    heightMeters: +(38 * VS).toFixed(3),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'outpost_command_pavilion',
      name: 'Deepwell Outpost Lookout Command Pavilion',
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

function buildSignalLantern(g, x, y, z, hangLen = 4) {
  g.box(x, y + 3, z, x, y + 3 + hangLen, z, MAT.ironDark, 'metal');
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, MAT.bronzeDark, 'metal');
  g.box(x - 1, y - 2, z - 1, x + 1, y + 1, z + 1, PALETTE.lanternGlow, 'emissive_lamp');
  g.box(x - 2, y - 3, z - 2, x + 2, y - 3, z + 2, MAT.bronzeDark, 'metal');
}

function buildPavilionWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;
  const proj = 3;

  if (isFrontRear) {
    const zMin = Math.min(plane - 5, plane + outDir * proj);
    const zMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 2, centerU + halfW + 2, y0 - 1, plane + outDir * (proj + 1), MAT.timberMid, 'timber');
    g.box(centerU - halfW - 3, y1 + 1, plane - 2, centerU + halfW + 3, y1 + 3, plane + outDir * (proj + 1), MAT.timberDark, 'timber');
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * proj, MAT.timberDark, 'timber');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * proj, MAT.timberDark, 'timber');
    g.box(centerU, y0, plane, centerU, y1, plane + outDir * 1, MAT.timberWarm, 'timber');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir * 1, MAT.timberWarm, 'timber');
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * (proj + 0.2),
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint: 0xd0e4ea,
    });
  } else {
    const xMin = Math.min(plane - 5, plane + outDir * proj);
    const xMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 2, y0 - 2, centerU - halfW - 2, plane + outDir * (proj + 1), y0 - 1, centerU + halfW + 2, MAT.timberMid, 'timber');
    g.box(plane - 2, y1 + 1, centerU - halfW - 3, plane + outDir * (proj + 1), y1 + 3, centerU + halfW + 3, MAT.timberDark, 'timber');
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * proj, y1, centerU - halfW, MAT.timberDark, 'timber');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * proj, y1, centerU + halfW + 2, MAT.timberDark, 'timber');
    g.box(plane, y0, centerU, plane + outDir * 1, y1, centerU, MAT.timberWarm, 'timber');
    g.box(plane, midY, centerU - halfW, plane + outDir * 1, midY, centerU + halfW, MAT.timberWarm, 'timber');
    paneRecords.push({
      x: plane + outDir * (proj + 0.2),
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI * 0.5,
      tint: 0xd0e4ea,
    });
  }
}

function buildCornerWeaponRackAndCrate(g, cx, cz) {
  // Grounded stone corner bastion pad (gy = 0)
  g.box(cx - 5, 0, cz - 5, cx + 5, GRADE, cz + 5, MAT.stoneDark, 'ashlar');
  // Supply crate
  g.box(cx - 4, GRADE + 1, cz - 4, cx + 2, GRADE + 9, cz + 2, MAT.crateSand, 'timber');
  g.box(cx - 3, GRADE + 5, cz - 4, cx + 1, GRADE + 6, cz + 3, MAT.ironDark, 'metal');
  // Timber weapon & shield rack with iron-bossed red expedition shield & spears
  g.box(cx + 2, GRADE + 1, cz - 3, cx + 4, GRADE + 20, cz - 1, MAT.timberDark, 'timber');
  g.box(cx - 2, GRADE + 10, cz + 1, cx + 4, GRADE + 18, cz + 4, MAT.shieldRed, 'timber');
  g.box(cx, GRADE + 13, cz + 3, cx + 2, GRADE + 15, cz + 5, MAT.bronzeBright, 'metal');
  g.box(cx + 3, GRADE + 2, cz + 2, cx + 3, GRADE + 26, cz + 2, MAT.timberWarm, 'timber');
  g.box(cx + 3, GRADE + 27, cz + 2, cx + 3, GRADE + 30, cz + 2, MAT.ironDark, 'metal');
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  const pierStamp = (s) => (u0, v0, d0, u1, v1, d1, c, k) =>
    s(u0, v0, d0, u1, v1, d1, c, k || (c === PALETTE.stoneLight ? 'ashlar' : 'timber'));
  const archStamp = (s) => (u0, v0, d0, u1, v1, d1, c, k) =>
    s(u0, v0, d0, u1, v1, d1, c, k || (c === PALETTE.bronzeBright ? 'brass' : 'ashlar'));

  // 1. Dressed-Stone Outpost Plinth & 4-Directional Stone Approach Steps (100% solid to gy = 0)
  g.box(A - 10, 0, C - 10, B + 10, 6, D_WALL + 10, MAT.stoneDark, 'ashlar');
  g.box(A - 8, 7, C - 8, B + 8, GRADE - 2, D_WALL + 8, MAT.mossStone, 'stone');
  g.box(A - 6, GRADE - 1, C - 6, B + 6, GRADE, D_WALL + 6, MAT.stoneLight, 'ashlar');

  // 4-directional stone approach steps grounded to gy = 0
  for (let s = 0; s < 3; s++) {
    const sy = GRADE - 1 - s * 3;
    const hw = 18 + s * 2;
    const d0 = 7 + s * 3;
    const d1 = d0 + 2;
    g.box(MID_X - hw, 0, D_WALL + d0, MID_X + hw, sy, D_WALL + d1, s % 2 === 0 ? MAT.stoneLight : MAT.stoneMid, 'ashlar');
    g.box(MID_X - hw, 0, C - d1, MID_X + hw, sy, C - d0, s % 2 === 0 ? MAT.stoneLight : MAT.stoneMid, 'ashlar');
    g.box(A - d1, 0, MID_Z - hw, A - d0, sy, MID_Z + hw, s % 2 === 0 ? MAT.stoneLight : MAT.stoneMid, 'ashlar');
    g.box(B + d0, 0, MID_Z - hw, B + d1, sy, MID_Z + hw, s % 2 === 0 ? MAT.stoneLight : MAT.stoneMid, 'ashlar');
  }

  // 2. Thick Stone Half-Parapet Walls (FLOOR1_Y .. MID_Y) + Timber-Framed Upper Pavilion Walls (MID_Y .. PLATE)
  g.box(A, FLOOR1_Y + 1, C, B, MID_Y, C + 5, MAT.stoneMid, 'ashlar');
  g.box(A, FLOOR1_Y + 1, D_WALL - 5, B, MID_Y, D_WALL, MAT.stoneMid, 'ashlar');
  g.box(A, FLOOR1_Y + 1, C, A + 5, MID_Y, D_WALL, MAT.stoneMid, 'ashlar');
  g.box(B - 5, FLOOR1_Y + 1, C, B, MID_Y, D_WALL, MAT.stoneMid, 'ashlar');

  g.box(A, MID_Y + 1, C, B, PLATE, C + 4, MAT.timberMid, 'timber');
  g.box(A, MID_Y + 1, D_WALL - 4, B, PLATE, D_WALL, MAT.timberMid, 'timber');
  g.box(A, MID_Y + 1, C, A + 4, PLATE, D_WALL, MAT.timberMid, 'timber');
  g.box(B - 4, MID_Y + 1, C, B, PLATE, D_WALL, MAT.timberMid, 'timber');

  // Dressed stone & timber interior floor
  g.box(A + 5, FLOOR1_Y - 1, C + 5, B - 5, FLOOR1_Y, D_WALL - 5, MAT.stoneDark, 'ashlar');
  g.box(A + 10, FLOOR1_Y, C + 10, B - 10, FLOOR1_Y, D_WALL - 10, MAT.timberMid, 'timber');

  // Bold horizontal coping ledges & timber cornice bands on all 4 facades
  for (const [by, col, proj, matKey] of [
    [FLOOR1_Y + 6, MAT.stoneLight, 3, 'ashlar'],
    [MID_Y - 2, MAT.stoneLight, 4, 'ashlar'],
    [PLATE - 4, MAT.timberDark, 5, 'timber'],
  ]) {
    g.box(A - proj, by, C - proj, B + proj, by + 2, C + 1, col, matKey);
    g.box(A - proj, by, D_WALL - 1, B + proj, by + 2, D_WALL + proj, col, matKey);
    g.box(A - proj, by, C - proj, A + 1, by + 2, D_WALL + proj, col, matKey);
    g.box(B - 1, by, C - proj, B + proj, by + 2, D_WALL + proj, col, matKey);
  }

  // Heavy stepped stone-base & timber corner/bay piers + diagonal eave knee-braces on all 4 facades (gy = 0)
  for (const px of [A + 3, A + 32, MID_X - 18, MID_X + 18, B - 32, B - 3]) {
    steppedPier(pierStamp(frontStamp), { center: px, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.timberDark, trim: PALETTE.stoneLight });
    steppedPier(pierStamp(rearStamp), { center: px, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.timberDark, trim: PALETTE.stoneLight });
    // Projecting diagonal eave support struts
    g.box(px - 1, PLATE - 12, D_WALL + 1, px + 1, PLATE - 5, D_WALL + 6, MAT.timberWarm, 'timber');
    g.box(px - 1, PLATE - 12, C - 6, px + 1, PLATE - 5, C - 1, MAT.timberWarm, 'timber');
  }
  for (const pz of [C + 3, C + 32, MID_Z - 18, MID_Z + 18, D_WALL - 32, D_WALL - 3]) {
    steppedPier(pierStamp(leftStamp), { center: pz, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.timberDark, trim: PALETTE.stoneLight });
    steppedPier(pierStamp(rightStamp), { center: pz, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.timberDark, trim: PALETTE.stoneLight });
    g.box(A - 6, PLATE - 12, pz - 1, A - 1, PLATE - 5, pz + 1, MAT.timberWarm, 'timber');
    g.box(B + 1, PLATE - 12, pz - 1, B + 6, PLATE - 5, pz + 1, MAT.timberWarm, 'timber');
  }

  // Corner exterior heavy sentinel timber posts + weapon/shield racks & crates grounded to gy = 0
  for (const [cx, cz] of [
    [A - 6, D_WALL + 6],
    [B + 6, D_WALL + 6],
    [A - 6, C - 6],
    [B + 6, C - 6],
  ]) {
    buildCornerWeaponRackAndCrate(g, cx, cz);
    // Corner outpost flagpole rising above the lower eave
    g.box(cx, GRADE + 1, cz, cx, PLATE + 20, cz, MAT.ironDark, 'metal');
  }

  // 3. Open Walkable 4-Directional Arched Outpost Entrances (Front & Rear full open; Left & Right recessed arch frames)
  for (let dx = -11; dx <= 11; dx++) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 121 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 6, MID_X + dx, FLOOR1_Y + archH, D_WALL + 5);
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, C - 5, MID_X + dx, FLOOR1_Y + archH, C + 6);
  }
  for (const [stamp, center] of [
    [frontStamp, MID_X],
    [rearStamp, MID_X],
    [leftStamp, MID_Z],
    [rightStamp, MID_Z],
  ]) {
    archRing(archStamp(stamp), {
      center,
      spring: FLOOR1_Y + 26,
      radius: 11,
      thickness: 3,
      depth: 3,
      stone: PALETTE.stoneLight,
      joint: PALETTE.stoneJoint,
      key: PALETTE.bronzeBright,
    });
  }
  // Carve recessed exterior relief panels under Left & Right side arches
  g.clearBox(A - 1, FLOOR1_Y + 10, MID_Z - 9, A + 1, FLOOR1_Y + 32, MID_Z + 9);
  g.clearBox(B - 1, FLOOR1_Y + 10, MID_Z - 9, B + 1, FLOOR1_Y + 32, MID_Z + 9);

  // 4. Double-Eave Pyramidal Timber-Shingle Roof (PLATE .. TIER2_Y .. CUPOLA_Y)
  const lowerSpan = Math.floor((B - A) * 0.5) + 12; // 76
  const lowerSteps = TIER2_Y - PLATE; // 24
  for (let dy = 0; dy <= lowerSteps; dy++) {
    const y = PLATE + dy;
    const inset = Math.round((dy / lowerSteps) * (lowerSpan - 34));
    const x0 = A - 12 + inset;
    const x1 = B + 12 - inset;
    const z0 = C - 12 + inset;
    const z1 = D_WALL + 12 - inset;
    const mat = dy % 3 === 0 ? MAT.shingleDark : dy % 3 === 1 ? MAT.shingleMid : MAT.shingleLight;
    g.box(x0, y, z0, x1, y, z0 + 4, mat, 'tile');
    g.box(x0, y, z1 - 4, x1, y, z1, mat, 'tile');
    g.box(x0, y, z0, x0 + 4, y, z1, mat, 'tile');
    g.box(x1 - 4, y, z0, x1, y, z1, mat, 'tile');
  }

  // Upper eave clerestory collar & second hipped timber-shingle roof tier (TIER2_Y .. CUPOLA_Y)
  g.box(MID_X - 36, TIER2_Y, MID_Z - 36, MID_X + 36, TIER2_Y + 4, MID_Z + 36, MAT.timberDark, 'timber');
  const upperSteps = CUPOLA_Y - (TIER2_Y + 4); // 12
  for (let dy = 0; dy <= upperSteps; dy++) {
    const y = TIER2_Y + 4 + dy;
    const half = 40 - Math.round((dy / upperSteps) * 20);
    const mat = dy % 2 === 0 ? MAT.shingleDark : MAT.shingleMid;
    g.box(MID_X - half, y, MID_Z - half, MID_X + half, y, MID_Z + half, mat, 'tile');
  }

  // 5. Tall Bronze-Bell Lookout Beacon Cupola & Copper Spire (CUPOLA_Y .. SPIRE_TOP)
  const cw = 18;
  g.box(MID_X - cw, CUPOLA_Y, MID_Z - cw, MID_X + cw, CUPOLA_TOP, MID_Z - cw + 3, MAT.timberDark, 'timber');
  g.box(MID_X - cw, CUPOLA_Y, MID_Z + cw - 3, MID_X + cw, CUPOLA_TOP, MID_Z + cw, MAT.timberDark, 'timber');
  g.box(MID_X - cw, CUPOLA_Y, MID_Z - cw, MID_X - cw + 3, CUPOLA_TOP, MID_Z + cw, MAT.timberDark, 'timber');
  g.box(MID_X + cw - 3, CUPOLA_Y, MID_Z - cw, MID_X + cw, CUPOLA_TOP, MID_Z + cw, MAT.timberDark, 'timber');
  g.box(MID_X - cw - 2, CUPOLA_Y, MID_Z - cw - 2, MID_X + cw + 2, CUPOLA_Y + 2, MID_Z + cw + 2, MAT.stoneLight, 'ashlar');
  g.box(MID_X - cw - 2, CUPOLA_TOP - 2, MID_Z - cw - 2, MID_X + cw + 2, CUPOLA_TOP, MID_Z + cw + 2, MAT.timberDark, 'timber');

  // Suspended cast-bronze watch bell inside the cupola
  g.box(MID_X, CUPOLA_TOP - 8, MID_Z, MID_X, CUPOLA_TOP - 2, MID_Z, MAT.ironDark, 'metal');
  g.box(MID_X - 4, CUPOLA_TOP - 15, MID_Z - 4, MID_X + 4, CUPOLA_TOP - 9, MID_Z + 4, MAT.bronzeBright, 'metal');
  g.box(MID_X - 5, CUPOLA_TOP - 17, MID_Z - 5, MID_X + 5, CUPOLA_TOP - 15, MID_Z + 5, MAT.bronzeDark, 'metal');
  // Central lookout beacon lantern just below the bell
  buildSignalLantern(g, MID_X, CUPOLA_Y + 8, MID_Z, 2);

  // Pointed verdigris copper-capped cupola spire
  const spireSteps = SPIRE_TOP - CUPOLA_TOP; // 20
  for (let dy = 0; dy <= spireSteps; dy++) {
    const y = CUPOLA_TOP + dy;
    const half = Math.max(1, 22 - Math.round((dy / spireSteps) * 21));
    const mat = dy % 2 === 0 ? MAT.copperCap : MAT.bronzeDark;
    g.box(MID_X - half, y, MID_Z - half, MID_X + half, y, MID_Z + half, mat, 'metal');
  }
  g.box(MID_X, SPIRE_TOP + 1, MID_Z, MID_X, SPIRE_TOP + 6, MID_Z, MAT.bronzeBright, 'metal');

  // 6. Pass-Through Real Glass Windows: 16 Pavilion Windows + 8 Cupola Beacon Windows (24 panes >= 18)
  for (const [face, plane] of [
    ['front', D_WALL],
    ['rear', C],
  ]) {
    for (const wx of [A + 18, B - 18]) {
      buildPavilionWindow(g, { face, plane, centerU: wx, y0: FLOOR1_Y + 14, halfW: 6, height: 14, paneRecords });
    }
    for (const wx of [A + 18, MID_X, B - 18]) {
      if (wx === MID_X) continue;
      buildPavilionWindow(g, { face, plane, centerU: wx, y0: MID_Y + 6, halfW: 7, height: 22, paneRecords });
    }
  }
  for (const [face, plane] of [
    ['left', A],
    ['right', B],
  ]) {
    for (const wz of [C + 18, D_WALL - 18]) {
      buildPavilionWindow(g, { face, plane, centerU: wz, y0: FLOOR1_Y + 14, halfW: 6, height: 14, paneRecords });
      buildPavilionWindow(g, { face, plane, centerU: wz, y0: MID_Y + 6, halfW: 7, height: 22, paneRecords });
    }
  }
  // 8 Lookout Beacon Cupola Windows (2 per face)
  for (const [face, plane] of [
    ['front', MID_Z + cw],
    ['rear', MID_Z - cw],
  ]) {
    for (const cx of [MID_X - 7, MID_X + 7]) {
      buildPavilionWindow(g, { face, plane, centerU: cx, y0: CUPOLA_Y + 6, halfW: 4, height: 16, paneRecords });
    }
  }
  for (const [face, plane] of [
    ['left', MID_X - cw],
    ['right', MID_X + cw],
  ]) {
    for (const cz of [MID_Z - 7, MID_Z + 7]) {
      buildPavilionWindow(g, { face, plane, centerU: cz, y0: CUPOLA_Y + 6, halfW: 4, height: 16, paneRecords });
    }
  }

  // 7. Outpost Expedition Squad Flags & Windbreak/Sunshade Canvas Curtains (16 clothParts >= 12, pin: 'top')
  for (const [cx, cy, cz, clothW, clothH, tint] of [
    // 8 Windbreak/sunshade heavy canvas curtains under the 4 broad pavilion eaves
    [A + 20, PLATE - 14, D_WALL + 5, 16, 20, 0x8f7d5b],
    [B - 20, PLATE - 14, D_WALL + 5, 16, 20, 0x8f7d5b],
    [A + 20, PLATE - 14, C - 5, 16, 20, 0x8f7d5b],
    [B - 20, PLATE - 14, C - 5, 16, 20, 0x8f7d5b],
    [A - 8, PLATE - 14, C + 20, 16, 20, 0x4b5f4a],
    [A - 8, PLATE - 14, D_WALL - 20, 16, 20, 0x4b5f4a],
    [B + 8, PLATE - 14, C + 20, 16, 20, 0x4b5f4a],
    [B + 8, PLATE - 14, D_WALL - 20, 16, 20, 0x4b5f4a],
    // 4 Corner outpost squad banners flying from the 4 corner flagpoles
    [A - 6, PLATE + 12, D_WALL + 7, 10, 18, 0xa84534],
    [B + 6, PLATE + 12, D_WALL + 7, 10, 18, 0xa84534],
    [A - 6, PLATE + 12, C - 7, 10, 18, 0xa84534],
    [B + 6, PLATE + 12, C - 7, 10, 18, 0xa84534],
    // 4 Upper lookout cupola signal pennants
    [MID_X, CUPOLA_TOP - 8, MID_Z + cw + 4, 8, 16, 0xb8944c],
    [MID_X, CUPOLA_TOP - 8, MID_Z - cw - 4, 8, 16, 0xb8944c],
    [MID_X - cw - 4, CUPOLA_TOP - 8, MID_Z, 8, 16, 0xb8944c],
    [MID_X + cw + 4, CUPOLA_TOP - 8, MID_Z, 8, 16, 0xb8944c],
  ]) {
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(clothW * VS).toFixed(4),
      h: +(clothH * VS).toFixed(4),
      tint,
    });
  }

  // 8. Walkable 1-Story Outpost Interior: Terrain Sand-Table, Duty Benches & Hanging Map Boards
  // Central sculpted terrain sand-table
  g.box(MID_X - 18, FLOOR1_Y + 1, MID_Z - 14, MID_X + 18, FLOOR1_Y + 10, MID_Z + 14, MAT.timberDark, 'timber');
  g.box(MID_X - 19, FLOOR1_Y + 11, MID_Z - 15, MID_X + 19, FLOOR1_Y + 12, MID_Z + 15, MAT.timberWarm, 'timber');
  g.box(MID_X - 16, FLOOR1_Y + 12, MID_Z - 12, MID_X + 16, FLOOR1_Y + 13, MID_Z + 12, MAT.sandTable, 'sand');
  // Sculpted miniature Deepwell cliff ridges & expedition pins on the sand-table
  g.box(MID_X - 10, FLOOR1_Y + 14, MID_Z - 8, MID_X - 2, FLOOR1_Y + 17, MID_Z - 1, MAT.stoneLight, 'ashlar');
  g.box(MID_X + 3, FLOOR1_Y + 14, MID_Z + 1, MID_X + 12, FLOOR1_Y + 18, MID_Z + 8, MAT.mossStone, 'stone');
  g.box(MID_X - 4, FLOOR1_Y + 14, MID_Z + 3, MID_X + 1, FLOOR1_Y + 16, MID_Z + 7, MAT.bronzeBright, 'metal');

  // Heavy timber duty benches flanking the sand-table
  g.box(MID_X - 14, FLOOR1_Y + 1, MID_Z - 24, MID_X + 14, FLOOR1_Y + 7, MID_Z - 19, MAT.timberMid, 'timber');
  g.box(MID_X - 14, FLOOR1_Y + 1, MID_Z + 19, MID_X + 14, FLOOR1_Y + 7, MID_Z + 24, MAT.timberMid, 'timber');

  // Two hanging terrain map boards along West & East interior walls
  for (const [mx, boardX] of [
    [A + 10, A + 11],
    [B - 12, B - 11],
  ]) {
    g.box(mx, FLOOR1_Y + 1, MID_Z - 16, mx + 2, FLOOR1_Y + 34, MID_Z - 14, MAT.timberDark, 'timber');
    g.box(mx, FLOOR1_Y + 1, MID_Z + 14, mx + 2, FLOOR1_Y + 34, MID_Z + 16, MAT.timberDark, 'timber');
    g.box(boardX, FLOOR1_Y + 12, MID_Z - 14, boardX, FLOOR1_Y + 32, MID_Z + 14, MAT.parchment, 'plaster');
    g.box(boardX, FLOOR1_Y + 18, MID_Z - 6, boardX, FLOOR1_Y + 24, MID_Z + 6, MAT.shieldRed, 'timber');
  }

  // 9. Expedition Signal Lanterns (4 Exterior Eaves + 4 Interior Command Hall)
  buildSignalLantern(g, MID_X, PLATE - 18, D_WALL + 8, 5);
  buildSignalLantern(g, MID_X, PLATE - 18, C - 8, 5);
  buildSignalLantern(g, A - 8, PLATE - 18, MID_Z, 5);
  buildSignalLantern(g, B + 8, PLATE - 18, MID_Z, 5);
  buildSignalLantern(g, MID_X - 24, PLATE - 14, MID_Z - 24, 6);
  buildSignalLantern(g, MID_X + 24, PLATE - 14, MID_Z - 24, 6);
  buildSignalLantern(g, MID_X - 24, PLATE - 14, MID_Z + 24, 6);
  buildSignalLantern(g, MID_X + 24, PLATE - 14, MID_Z + 24, 6);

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
        phase: idx * 0.5,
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
    skirtStyle: 'dressed_stone_outpost_plinth_and_four_way_steps',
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
    id: 'sock_outpost_command_table',
    role: 'inspect_orders',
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
  heightM: 8.0,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'outpost_command_station',
      kind: 'station',
      domain: 'gathering',
      socket: 'sock_outpost_command_table',
      at: Object.freeze([0, 0, 0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9,8,9],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,3.688],"yaw":0,"sizeM":[1.75,2.25,0.5],"options":["pavilion_portal"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"outpost_command_pavilion","floorId":0,"kind":"pavilion","x":0,"z":0,"hx":3.688,"hz":3.688,"floorY":0,"ceiling":4.25}],"connectors":[],"targets":[{"id":"pavilion_target","kind":"room","at":[0,0,0]}],"parts":[{"id":"entry_door","roomId":"outpost_command_pavilion"},{"id":"finish_trim","roomId":"outpost_command_pavilion"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"outpost_command_pavilion","floorId":0,"kind":"pavilion","x":0,"z":0,"hx":3.563,"hz":3.688,"floorY":0,"ceiling":4.25}],"connectors":[],"targets":[{"id":"pavilion_target","kind":"room","at":[0.25,0,0]}],"parts":[{"id":"entry_door","roomId":"outpost_command_pavilion"},{"id":"finish_trim","roomId":"outpost_command_pavilion"}]},{"id":"pavilion_portal","kind":"door","frame":"timber_arch","sizeM":[1.75,2.25,0.5]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
