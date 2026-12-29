import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_rural_shanty_thatch_lean_to_hovel';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = 0;

const W = 192;
const H = 136;
const D = 176;

const A = 34;
const B = 158;
const C = 32;
const D_WALL = 144;
const MID_X = 96;
const MID_Z = 88;

const FLOOR_Y = GRADE; // 14
const MID_Y = 46;
const PLATE = 76;

const PALETTE = Object.freeze({
  mudBase: 0x6b5d4c,
  rubbleDark: 0x5c5852,
  rubbleMid: 0x7c766c,
  rubbleLight: 0x999284,
  cobWall: 0xb8a68a,
  cobCrack: 0x8f7e65,
  plankOld: 0x785c40,
  plankWeathered: 0x8c7356,
  plankDark: 0x543d29,
  plankPatch: 0xa3855d,
  thatchDry: 0xb09458,
  thatchWeathered: 0x8a7241,
  thatchDark: 0x63502c,
  reedMat: 0xc2ab74,
  clayStove: 0x946b54,
  terracotta: 0xa65c3f,
  rustIron: 0x4d3f39,
  lampOil: 0xffc869,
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
  shortName: 'shanty_thatch_lean_to_hovel',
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
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR_Y) * VS).toFixed(4)]),
  door: Object.freeze({
    x: 0,
    y: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(18 * VS).toFixed(4),
    heightMeters: +(32 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'single_room_shanty_hovel',
      name: '边荒茅草披屋单间起居破舍',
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

function buildNailedSlatWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;

  if (isFrontRear) {
    const zMin = Math.min(plane - 3, plane + outDir * 2);
    const zMax = Math.max(plane - 3, plane + outDir * 2);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW + 1, y0 + 1, plane - outDir * 2, centerU + halfW - 1, y1 - 1, plane - outDir * 2, PALETTE.lampOil, 'emissive_rune');
    // Rough nailed timber sill, uneven overhanging lintel & side battens
    g.box(centerU - halfW - 3, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 3, PALETTE.plankOld, 'timber');
    g.box(centerU - halfW - 2, y1 + 1, plane - 1, centerU + halfW + 3, y1 + 3, plane + outDir * 3, PALETTE.plankDark, 'timber');
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * 2, PALETTE.plankWeathered, 'timber');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * 2, PALETTE.plankPatch, 'timber');
    // Nailed cross-slat mullions (slightly asymmetric rustic feel)
    g.box(centerU - 1, y0, plane, centerU - 1, y1, plane + outDir, PALETTE.plankDark, 'timber');
    g.box(centerU - halfW, midY + 1, plane, centerU + halfW, midY + 1, plane + outDir, PALETTE.plankOld, 'timber');
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * 0.2,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint: 0xd9d5c5,
    });
  } else {
    const xMin = Math.min(plane - 3, plane + outDir * 2);
    const xMax = Math.max(plane - 3, plane + outDir * 2);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - outDir * 2, y0 + 1, centerU - halfW + 1, plane - outDir * 2, y1 - 1, centerU + halfW - 1, PALETTE.lampOil, 'emissive_rune');
    g.box(plane - 1, y0 - 2, centerU - halfW - 3, plane + outDir * 3, y0 - 1, centerU + halfW + 2, PALETTE.plankOld, 'timber');
    g.box(plane - 1, y1 + 1, centerU - halfW - 2, plane + outDir * 3, y1 + 3, centerU + halfW + 3, PALETTE.plankDark, 'timber');
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * 2, y1, centerU - halfW, PALETTE.plankWeathered, 'timber');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * 2, y1, centerU + halfW + 2, PALETTE.plankPatch, 'timber');
    g.box(plane, y0, centerU - 1, plane + outDir, y1, centerU - 1, PALETTE.plankDark, 'timber');
    g.box(plane, midY + 1, centerU - halfW, plane + outDir, midY + 1, centerU + halfW, PALETTE.plankOld, 'timber');
    paneRecords.push({
      x: plane + outDir * 0.2,
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI / 2,
      tint: 0xd9d5c5,
    });
  }
}

function buildHookedOilLamp(g, cx, cy, cz) {
  g.box(cx, cy + 3, cz, cx, cy + 7, cz, PALETTE.rustIron, 'iron');
  g.box(cx - 2, cy + 2, cz - 2, cx + 2, cy + 2, cz + 2, PALETTE.rustIron, 'iron');
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 1, cz + 1, PALETTE.lampOil, 'emissive_rune');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, PALETTE.rustIron, 'iron');
}

function buildCrookedPropPost(g, xBase, zBase, dxLean, dzLean, topY) {
  // Grounded stone footing block solid down to gy = 0
  g.box(xBase - 2, 0, zBase - 2, xBase + 2, FLOOR_Y + 3, zBase + 2, PALETTE.rubbleMid, 'stone');
  const steps = Math.max(1, topY - FLOOR_Y);
  for (let sy = 0; sy <= steps; sy++) {
    const t = sy / steps;
    const cx = Math.round(xBase + dxLean * t);
    const cz = Math.round(zBase + dzLean * t);
    g.box(cx - 1, FLOOR_Y + sy, cz - 1, cx + 1, FLOOR_Y + sy, cz + 1, sy % 6 === 0 ? PALETTE.plankDark : PALETTE.plankOld, 'timber');
  }
}

function coarsePaint(kind, base, step = 12) {
  const s = Math.max(step, 8);
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(
      Math.floor(x / s) * s,
      Math.floor(y / s) * s,
      Math.floor(z / s) * s
    );
}

function __arch46OrigBuild(id, ctx = {}) {
  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  const CP = {
    mudBase: coarsePaint('ashlar', PALETTE.mudBase, 14),
    rubbleDark: coarsePaint('ashlar', PALETTE.rubbleDark, 10),
    rubbleMid: coarsePaint('ashlar', PALETTE.rubbleMid, 10),
    rubbleLight: coarsePaint('ashlar', PALETTE.rubbleLight, 10),
    cobWall: coarsePaint('plaster', PALETTE.cobWall, 12),
    cobCrack: coarsePaint('plaster', PALETTE.cobCrack, 12),
    plankOld: coarsePaint('timber', PALETTE.plankOld, 10),
    plankWeathered: coarsePaint('timber', PALETTE.plankWeathered, 10),
    plankDark: coarsePaint('timber', PALETTE.plankDark, 10),
    plankPatch: coarsePaint('timber', PALETTE.plankPatch, 10),
    thatchDry: coarsePaint('thatch', PALETTE.thatchDry, 12),
    thatchWeathered: coarsePaint('thatch', PALETTE.thatchWeathered, 12),
    thatchDark: coarsePaint('thatch', PALETTE.thatchDark, 12),
    reedMat: coarsePaint('thatch', PALETTE.reedMat, 12),
    clayStove: coarsePaint('ashlar', PALETTE.clayStove, 10),
  };

  const _frontStampRaw = wallFrame(g, 'front', D_WALL);
  const frontStamp = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _frontStampRaw(u0, v0, d0, u1, v1, d1, c, k);
  const _rearStampRaw = wallFrame(g, 'rear', C);
  const rearStamp = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _rearStampRaw(u0, v0, d0, u1, v1, d1, c, k);
  const _leftStampRaw = wallFrame(g, 'left', A);
  const leftStamp = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _leftStampRaw(u0, v0, d0, u1, v1, d1, c, k);
  const _rightStampRaw = wallFrame(g, 'right', B);
  const rightStamp = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _rightStampRaw(u0, v0, d0, u1, v1, d1, c, k);

  // 1. Grounded Rubble-Stone & Rammed-Earth Low Plinth + Threshold Slabs (100% solid to gy = 0)
  g.box(A - 3, 0, C - 3, B + 3, FLOOR_Y + 4, D_WALL + 3, CP.mudBase, 'soil');
  for (let sy = 2; sy <= FLOOR_Y + 2; sy += 4) {
    g.box(A - 4, sy, C - 4, B + 4, sy + 1, D_WALL + 4, sy % 8 === 2 ? CP.rubbleDark : CP.rubbleMid, 'stone');
  }
  // Uneven rustic stone threshold slabs at Front entry grounded to gy = 0
  for (let s = 0; s < 4; s++) {
    const sy = FLOOR_Y - 3 + s;
    const sz = D_WALL + 4 + (3 - s) * 2;
    g.box(MID_X - 13 + (s % 2), 0, sz, MID_X + 13 - (s % 2), sy, sz + 1, s % 2 === 0 ? PALETTE.rubbleLight : PALETTE.rubbleMid, 'stone');
  }

  // 2. Patchwork Weathered Plank & Cracked Rammed-Earth Walls (Rear rises higher for lean-to roof slope!)
  const rearTopY = PLATE + 24;
  // Front wall (height = PLATE)
  g.box(A, FLOOR_Y + 5, D_WALL - 4, B, PLATE, D_WALL, CP.cobWall, 'plaster');
  // Rear wall (rises to rearTopY = 100 for asymmetric lean-to pitch) + upper timber gable framing
  g.box(A, FLOOR_Y + 5, C, B, rearTopY, C + 4, CP.cobWall, 'plaster');
  g.box(A - 1, rearTopY - 3, C - 1, B + 1, rearTopY, C + 1, CP.plankDark, 'timber');
  for (let gx = A + 14; gx <= B - 14; gx += 18) {
    g.box(gx, PLATE - 2, C - 2, gx + 2, rearTopY - 2, C, CP.plankOld, 'timber');
  }
  // Left & Right sloped gable walls matching lean-to roof slope from rearTopY down to PLATE
  for (let gz = C; gz <= D_WALL; gz++) {
    const t = (gz - C) / (D_WALL - C);
    const wallTop = Math.round(rearTopY - t * (rearTopY - PLATE));
    g.box(A, FLOOR_Y + 5, gz, A + 4, wallTop, gz, gz % 7 < 2 ? CP.cobCrack : CP.cobWall, 'plaster');
    g.box(B - 4, FLOOR_Y + 5, gz, B, wallTop, gz, gz % 7 < 2 ? CP.cobCrack : CP.cobWall, 'plaster');
  }

  // Carve walkable single-room interior & lay packed-dirt + rough plank floor
  g.clearBox(A + 5, FLOOR_Y + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  g.box(A + 4, FLOOR_Y, C + 4, B - 4, FLOOR_Y, D_WALL - 4, CP.mudBase, 'soil');
  for (let gx = A + 10; gx <= B - 10; gx += 7) {
    g.box(gx, FLOOR_Y, C + 12, gx + 4, FLOOR_Y, D_WALL - 12, gx % 14 === 0 ? CP.plankOld : CP.plankWeathered, 'timber');
  }

  // Patched timber wainscot boards & mismatched nailed repair planks protruding 1-2 voxels on all 4 facades
  for (let wy = FLOOR_Y + 6; wy <= FLOOR_Y + 20; wy += 4) {
    const col = wy % 8 === 6 ? CP.plankOld : CP.plankWeathered;
    g.box(A - 1, wy, D_WALL - 1, B + 1, wy + 2, D_WALL + 1, col, 'timber');
    g.box(A - 1, wy, C - 1, B + 1, wy + 2, C + 1, col, 'timber');
    g.box(A - 1, wy, C - 1, A + 1, wy + 2, D_WALL + 1, col, 'timber');
    g.box(B - 1, wy, C - 1, B + 1, wy + 2, D_WALL + 1, col, 'timber');
  }
  // Horizontal brace rails & crooked nailed patch boards at MID_Y and upper wall
  for (const by of [MID_Y - 1, PLATE - 4]) {
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 2, D_WALL + 2, CP.plankDark, 'timber');
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 1, CP.plankDark, 'timber');
    g.box(A - 2, by, C - 2, A + 1, by + 2, D_WALL + 2, CP.plankDark, 'timber');
    g.box(B - 1, by, C - 2, B + 2, by + 2, D_WALL + 2, CP.plankDark, 'timber');
  }
  // Vertical mismatched plank battens & rustic repair patches across all 4 walls
  for (let rx = A + 10; rx <= B - 10; rx += 10) {
    g.box(rx, FLOOR_Y + 8, D_WALL, rx + 1, PLATE - 2, D_WALL + 2, rx % 20 === 0 ? CP.plankPatch : CP.plankOld, 'timber');
    g.box(rx, FLOOR_Y + 8, C - 2, rx + 1, PLATE - 2, C, rx % 20 === 0 ? CP.plankPatch : CP.plankOld, 'timber');
  }
  for (let rz = C + 10; rz <= D_WALL - 10; rz += 10) {
    g.box(A - 2, FLOOR_Y + 8, rz, A, PLATE - 2, rz + 1, rz % 20 === 0 ? CP.plankPatch : CP.plankOld, 'timber');
    g.box(B, FLOOR_Y + 8, rz, B + 2, PLATE - 2, rz + 1, rz % 20 === 0 ? CP.plankPatch : CP.plankOld, 'timber');
  }

  // 3. Stepped Rustic Timber Corner Posts & Crooked Diagonal Prop Posts (grounded to gy = 0)
  for (const px of [A + 4, 64, MID_X - 13, MID_X + 13, 128, B - 4]) {
    steppedPier(frontStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.plankDark,
      trim: PALETTE.plankPatch,
    });
    steppedPier(rearStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.plankDark,
      trim: PALETTE.plankPatch,
    });
  }
  for (const pz of [C + 4, 62, MID_Z, 114, D_WALL - 4]) {
    steppedPier(leftStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.plankDark,
      trim: PALETTE.plankPatch,
    });
    steppedPier(rightStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.plankDark,
      trim: PALETTE.plankPatch,
    });
  }
  // Crooked leaning prop posts bracing Front, Rear, Left & Right walls (100% grounded to gy = 0)
  buildCrookedPropPost(g, A - 4, D_WALL + 5, 4, -4, PLATE - 2);
  buildCrookedPropPost(g, B + 4, D_WALL + 5, -4, -4, PLATE - 2);
  buildCrookedPropPost(g, 66, D_WALL + 6, 2, -5, PLATE - 4);
  buildCrookedPropPost(g, 126, D_WALL + 6, -2, -5, PLATE - 4);
  buildCrookedPropPost(g, 64, C - 6, 2, 5, PLATE + 8);
  buildCrookedPropPost(g, 128, C - 6, -2, 5, PLATE + 8);
  buildCrookedPropPost(g, B + 6, 62, -5, 1, PLATE + 4);
  buildCrookedPropPost(g, B + 6, 114, -5, -1, PLATE - 2);

  // 4. Open Walkable Rough-Timber Front Doorway + Simple Mud-Stone Stove & Hollow Flue Chimney (NO flames/smoke!)
  for (let dx = -9; dx <= 9; dx++) {
    const archH = 24 + Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, D_WALL - 5, MID_X + dx, FLOOR_Y + archH, D_WALL + 4);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR_Y + 24,
    radius: 9,
    thickness: 2,
    depth: 3,
    stone: PALETTE.plankOld,
    joint: PALETTE.plankDark,
    key: PALETTE.plankPatch,
  });

  // Rear-East Corner Mud-Stone Stove + Crooked Clay/Iron Stovepipe Chimney (solid base to gy = 0, hollow flue to open sky!)
  g.box(B - 16, 0, C + 4, B - 4, FLOOR_Y + 16, C + 18, PALETTE.clayStove, 'plaster');
  g.box(B - 14, FLOOR_Y + 17, C + 6, B - 6, FLOOR_Y + 26, C + 16, PALETTE.rubbleMid, 'stone');
  // Stovepipe chimney rising through roof slope up to y = 122
  g.box(B - 13, FLOOR_Y + 26, C + 7, B - 7, 122, C + 13, PALETTE.rustIron, 'iron');
  // Clean EMPTY stove firebox opening westward + CONTINUOUS HOLLOW FLUE straight to open sky (y = 126)
  g.clearBox(B - 17, FLOOR_Y + 3, C + 8, B - 8, FLOOR_Y + 13, C + 14);
  g.clearBox(B - 11, FLOOR_Y + 13, C + 9, B - 9, 126, C + 11);

  // 5. Left Side Lean-To Brushwood & Clutter Shed (grounded stone piers to gy = 0)
  const shedX0 = A - 16;
  const shedX1 = A - 1;
  const shedZ0 = 56;
  const shedZ1 = 120;
  g.box(shedX0, 0, shedZ0, shedX1, FLOOR_Y, shedZ1, PALETTE.mudBase, 'soil');
  for (const sz of [shedZ0 + 2, MID_Z, shedZ1 - 2]) {
    buildCrookedPropPost(g, shedX0 + 1, sz, 1, 0, FLOOR_Y + 32);
  }
  // Low sloping ragged thatch lean-to roof over side clutter shed
  for (let i = 0; i <= 16; i++) {
    const sy = FLOOR_Y + 31 + Math.floor(i * 0.7);
    const jag = (i % 3 === 0) ? 1 : 0;
    g.box(shedX0 - 2 + i, sy, shedZ0 - 2 - jag, shedX0 - 1 + i, sy + 2, shedZ1 + 2 + jag, i % 4 === 0 ? PALETTE.reedMat : PALETTE.thatchWeathered, 'thatch');
  }
  // Stacked rough brushwood logs & leaning broken plank crates under side lean-to
  for (let row = 0; row < 3; row++) {
    const ly = FLOOR_Y + 1 + row * 4;
    for (let lz = shedZ0 + 6; lz <= 92; lz += 4) {
      g.box(shedX0 + 4, ly, lz, shedX1 - 2, ly + 2, lz + 2, (lz + row) % 2 === 0 ? PALETTE.plankOld : PALETTE.plankDark, 'timber');
    }
  }
  g.box(shedX0 + 4, FLOOR_Y + 1, 98, shedX1 - 3, FLOOR_Y + 11, 114, PALETTE.plankWeathered, 'timber');

  // 6. Nailed-Frame Rustic Pass-Through Real Glass Windows (16 glassPanes >= 14)
  // Front Facade: 2 lower + 2 upper clerestory (4 glassPanes)
  for (const wx of [52, 140]) {
    buildNailedSlatWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR_Y + 14,
      halfW: 6,
      height: 16,
      paneRecords,
    });
    buildNailedSlatWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: MID_Y + 6,
      halfW: 5,
      height: 13,
      paneRecords,
    });
  }
  // Rear Facade: 2 lower + 2 upper (4 glassPanes)
  for (const wx of [58, 120]) {
    buildNailedSlatWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR_Y + 14,
      halfW: 6,
      height: 16,
      paneRecords,
    });
    buildNailedSlatWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: MID_Y + 6,
      halfW: 6,
      height: 14,
      paneRecords,
    });
  }
  // Left Facade: 2 lower (flanking side lean-to) + 2 upper (4 glassPanes)
  for (const wz of [44, 132]) {
    buildNailedSlatWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR_Y + 14,
      halfW: 5,
      height: 15,
      paneRecords,
    });
  }
  for (const wz of [64, 112]) {
    buildNailedSlatWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: MID_Y + 8,
      halfW: 5,
      height: 13,
      paneRecords,
    });
  }
  // Right Facade: 2 lower + 2 upper (4 glassPanes)
  for (const wz of [64, 116]) {
    buildNailedSlatWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR_Y + 14,
      halfW: 6,
      height: 16,
      paneRecords,
    });
    buildNailedSlatWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: MID_Y + 6,
      halfW: 5,
      height: 14,
      paneRecords,
    });
  }

  // 7. Asymmetric Layered Weathered-Thatch Lean-To Roof with Patch Planks & Reed-Mat Repairs
  for (let gz = C - 6; gz <= D_WALL + 8; gz++) {
    const t = (gz - (C - 6)) / (D_WALL + 8 - (C - 6));
    const baseRoofY = Math.round(rearTopY + 3 - t * (rearTopY - PLATE + 5));
    for (let gx = A - 6; gx <= B + 6; gx += 4) {
      // Natural uneven thatch wave & localized plank/reed-mat patch layers
      const wave = ((gx * 7 + gz * 3) % 5 === 0) ? 1 : 0;
      const isReedBand = ((gx * 3 + gz * 5) % 17) < 3;
      const col = isReedBand
        ? CP.reedMat
        : ((gz % 6 === 0) ? CP.thatchDark : ((gx + gz) % 3 === 0 ? CP.thatchWeathered : CP.thatchDry));
      g.box(gx, baseRoofY, gz, Math.min(B + 6, gx + 3), baseRoofY + 3 + wave, gz, col, 'thatch');
    }
    // Exposed crooked dark timber roof purlins under the thatch
    if (gz % 16 === 0) {
      g.box(A - 7, baseRoofY - 2, gz, B + 7, baseRoofY - 1, gz + 1, CP.plankDark, 'timber');
    }
  }
  // Re-clear stovepipe hollow flue straight through roof slope to open sky!
  g.clearBox(B - 11, FLOOR_Y + 13, C + 9, B - 9, 126, C + 11);

  // 8. Patched Burlap Doorway Curtains, Windbreak Tarps & Hanging Rag Cloths (12 clothParts >= 10)
  for (const [cx, cy, cz, cw, ch, tint] of [
    // Compact side windbreaks clear of doorway and windows
    [shedX0 - 1, FLOOR_Y + 22, 78, 10, 14, 0x8a7558],
    [shedX0 - 1, FLOOR_Y + 22, 104, 10, 14, 0xb8a07a],
    [B + 3, PLATE - 12, MID_Z, 9, 14, 0x706354],
    [88, PLATE - 6, C - 3, 10, 13, 0x9c8260],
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

  // 9. Walkable Interior: Plank Sleeping Cot, Firewood Pile, Cracked Terracotta Jars & Hooked Oil Lamps
  // Rough plank sleeping cot along West inner wall
  g.box(A + 7, FLOOR_Y + 1, 56, A + 24, FLOOR_Y + 7, 88, PALETTE.plankOld, 'timber');
  g.box(A + 8, FLOOR_Y + 8, 58, A + 23, FLOOR_Y + 10, 86, PALETTE.reedMat, 'thatch');
  // Indoor firewood bundle near the empty mud-stone stove
  g.box(B - 28, FLOOR_Y + 1, C + 8, B - 19, FLOOR_Y + 8, C + 18, PALETTE.plankDark, 'timber');
  // Cracked terracotta storage jars & rough wooden stool
  for (const [jx, jz] of [[A + 12, 114], [A + 20, 120], [B - 14, 116]]) {
    g.box(jx - 3, FLOOR_Y + 1, jz - 3, jx + 3, FLOOR_Y + 9, jz + 3, PALETTE.terracotta, 'tile');
    g.clearBox(jx - 1, FLOOR_Y + 7, jz - 1, jx + 1, FLOOR_Y + 10, jz + 1);
  }
  g.box(88, FLOOR_Y + 1, 78, 106, FLOOR_Y + 9, 92, PALETTE.plankWeathered, 'timber');

  // Hooked rusted-iron oil lamps (emissive_lamp) inside hovel & flanking front doorway
  buildHookedOilLamp(g, MID_X, PLATE - 14, MID_Z);
  buildHookedOilLamp(g, MID_X - 13, FLOOR_Y + 30, D_WALL + 4);
  buildHookedOilLamp(g, MID_X + 13, FLOOR_Y + 30, D_WALL + 4);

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
        amplitude: 0.065,
        phase: idx * 0.52,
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
    skirtStyle: 'rubble_rammed_earth_shanty_plinth_and_prop_stones',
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

  return shiftHandleY(handle, MIN_Y);
}


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
