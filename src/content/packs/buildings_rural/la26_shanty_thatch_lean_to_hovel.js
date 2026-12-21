import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_rural_shanty_thatch_lean_to_hovel';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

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

// Semantic materials: ashlar, plaster, timber, thatch, tile, forged_metal, emissive_lamp
const PALETTE = Object.freeze({
  mudBase: 0x6b5d4c,
  rubbleDark: 0x5c5852,
  rubbleMid: paint('ashlar', 0x7c766c),
  rubbleLight: 0x999284,
  cobWall: paint('plaster', 0xb8a68a),
  cobCrack: 0x8f7e65,
  plankOld: paint('timber', 0x785c40),
  plankWeathered: paint('timber', 0x8c7356),
  plankDark: 0x543d29,
  plankPatch: 0xa3855d,
  thatchDry: paint('thatch', 0xb09458),
  thatchWeathered: paint('thatch', 0x8a7241),
  thatchDark: 0x63502c,
  reedMat: paint('thatch', 0xc2ab74),
  clayStove: paint('plaster', 0x946b54),
  terracotta: paint('tile', 0xa65c3f),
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
    // Rough nailed timber sill, uneven overhanging lintel & side battens
    g.box(centerU - halfW - 3, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 3, PALETTE.plankOld);
    g.box(centerU - halfW - 2, y1 + 1, plane - 1, centerU + halfW + 3, y1 + 3, plane + outDir * 3, PALETTE.plankDark);
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * 2, PALETTE.plankWeathered);
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * 2, PALETTE.plankPatch);
    // Nailed cross-slat mullions (slightly asymmetric rustic feel)
    g.box(centerU - 1, y0, plane, centerU - 1, y1, plane + outDir, PALETTE.plankDark);
    g.box(centerU - halfW, midY + 1, plane, centerU + halfW, midY + 1, plane + outDir, PALETTE.plankOld);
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
    g.box(plane - 1, y0 - 2, centerU - halfW - 3, plane + outDir * 3, y0 - 1, centerU + halfW + 2, PALETTE.plankOld);
    g.box(plane - 1, y1 + 1, centerU - halfW - 2, plane + outDir * 3, y1 + 3, centerU + halfW + 3, PALETTE.plankDark);
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * 2, y1, centerU - halfW, PALETTE.plankWeathered);
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * 2, y1, centerU + halfW + 2, PALETTE.plankPatch);
    g.box(plane, y0, centerU - 1, plane + outDir, y1, centerU - 1, PALETTE.plankDark);
    g.box(plane, midY + 1, centerU - halfW, plane + outDir, midY + 1, centerU + halfW, PALETTE.plankOld);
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
  g.box(cx, cy + 3, cz, cx, cy + 7, cz, PALETTE.rustIron, 'metal');
  g.box(cx - 2, cy + 2, cz - 2, cx + 2, cy + 2, cz + 2, PALETTE.rustIron, 'metal');
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 1, cz + 1, PALETTE.lampOil, 'emissive_lamp');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, PALETTE.rustIron, 'metal');
}

function buildCrookedPropPost(g, xBase, zBase, dxLean, dzLean, topY) {
  // Grounded stone footing block solid down to gy = 0
  g.box(xBase - 2, 0, zBase - 2, xBase + 2, FLOOR_Y + 3, zBase + 2, PALETTE.rubbleMid);
  const steps = Math.max(1, topY - FLOOR_Y);
  for (let sy = 0; sy <= steps; sy++) {
    const t = sy / steps;
    const cx = Math.round(xBase + dxLean * t);
    const cz = Math.round(zBase + dzLean * t);
    g.box(cx - 1, FLOOR_Y + sy, cz - 1, cx + 1, FLOOR_Y + sy, cz + 1, sy % 6 === 0 ? PALETTE.plankDark : PALETTE.plankOld);
  }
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

  // 1. Grounded Rubble-Stone & Rammed-Earth Low Plinth + Threshold Slabs (100% solid to gy = 0)
  g.box(A - 3, 0, C - 3, B + 3, FLOOR_Y + 4, D_WALL + 3, PALETTE.mudBase);
  for (let sy = 2; sy <= FLOOR_Y + 2; sy += 4) {
    g.box(A - 4, sy, C - 4, B + 4, sy + 1, D_WALL + 4, sy % 8 === 2 ? PALETTE.rubbleDark : PALETTE.rubbleMid);
  }
  // Uneven rustic stone threshold slabs at Front entry grounded to gy = 0
  for (let s = 0; s < 4; s++) {
    const sy = FLOOR_Y - 3 + s;
    const sz = D_WALL + 4 + (3 - s) * 2;
    g.box(MID_X - 13 + (s % 2), 0, sz, MID_X + 13 - (s % 2), sy, sz + 1, s % 2 === 0 ? PALETTE.rubbleLight : PALETTE.rubbleMid);
  }

  // 2. Patchwork Weathered Plank & Cracked Rammed-Earth Walls (Rear rises higher for lean-to roof slope!)
  const rearTopY = PLATE + 24;
  // Front wall (height = PLATE)
  g.box(A, FLOOR_Y + 5, D_WALL - 4, B, PLATE, D_WALL, PALETTE.cobWall);
  // Rear wall (rises to rearTopY = 100 for asymmetric lean-to pitch)
  g.box(A, FLOOR_Y + 5, C, B, rearTopY, C + 4, PALETTE.cobWall);
  // Left & Right sloped gable walls matching lean-to roof slope from rearTopY down to PLATE
  for (let gz = C; gz <= D_WALL; gz++) {
    const t = (gz - C) / (D_WALL - C);
    const wallTop = Math.round(rearTopY - t * (rearTopY - PLATE));
    g.box(A, FLOOR_Y + 5, gz, A + 4, wallTop, gz, gz % 7 < 2 ? PALETTE.cobCrack : PALETTE.cobWall);
    g.box(B - 4, FLOOR_Y + 5, gz, B, wallTop, gz, gz % 7 < 2 ? PALETTE.cobCrack : PALETTE.cobWall);
  }

  // Carve walkable single-room interior & lay packed-dirt + rough plank floor
  g.clearBox(A + 5, FLOOR_Y + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  g.box(A + 4, FLOOR_Y, C + 4, B - 4, FLOOR_Y, D_WALL - 4, PALETTE.mudBase);
  for (let gx = A + 10; gx <= B - 10; gx += 7) {
    g.box(gx, FLOOR_Y, C + 12, gx + 4, FLOOR_Y, D_WALL - 12, gx % 14 === 0 ? PALETTE.plankOld : PALETTE.plankWeathered);
  }

  // Patched timber wainscot boards & mismatched nailed repair planks protruding 1-2 voxels on all 4 facades
  for (let wy = FLOOR_Y + 6; wy <= FLOOR_Y + 20; wy += 4) {
    const col = wy % 8 === 6 ? PALETTE.plankOld : PALETTE.plankWeathered;
    g.box(A - 1, wy, D_WALL - 1, B + 1, wy + 2, D_WALL + 1, col);
    g.box(A - 1, wy, C - 1, B + 1, wy + 2, C + 1, col);
    g.box(A - 1, wy, C - 1, A + 1, wy + 2, D_WALL + 1, col);
    g.box(B - 1, wy, C - 1, B + 1, wy + 2, D_WALL + 1, col);
  }
  // Horizontal brace rails & crooked nailed patch boards at MID_Y and upper wall
  for (const by of [MID_Y - 1, PLATE - 4]) {
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 2, D_WALL + 2, PALETTE.plankDark);
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 1, PALETTE.plankDark);
    g.box(A - 2, by, C - 2, A + 1, by + 2, D_WALL + 2, PALETTE.plankDark);
    g.box(B - 1, by, C - 2, B + 2, by + 2, D_WALL + 2, PALETTE.plankDark);
  }
  // Vertical mismatched plank battens & rustic repair patches across all 4 walls
  for (let rx = A + 10; rx <= B - 10; rx += 10) {
    g.box(rx, FLOOR_Y + 8, D_WALL, rx + 1, PLATE - 2, D_WALL + 2, rx % 20 === 0 ? PALETTE.plankPatch : PALETTE.plankOld);
    g.box(rx, FLOOR_Y + 8, C - 2, rx + 1, PLATE - 2, C, rx % 20 === 0 ? PALETTE.plankPatch : PALETTE.plankOld);
  }
  for (let rz = C + 10; rz <= D_WALL - 10; rz += 10) {
    g.box(A - 2, FLOOR_Y + 8, rz, A, PLATE - 2, rz + 1, rz % 20 === 0 ? PALETTE.plankPatch : PALETTE.plankOld);
    g.box(B, FLOOR_Y + 8, rz, B + 2, PLATE - 2, rz + 1, rz % 20 === 0 ? PALETTE.plankPatch : PALETTE.plankOld);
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
  g.box(B - 16, 0, C + 4, B - 4, FLOOR_Y + 16, C + 18, PALETTE.clayStove);
  g.box(B - 14, FLOOR_Y + 17, C + 6, B - 6, FLOOR_Y + 26, C + 16, PALETTE.rubbleMid);
  // Stovepipe chimney rising through roof slope up to y = 122
  g.box(B - 13, FLOOR_Y + 26, C + 7, B - 7, 122, C + 13, PALETTE.rustIron, 'metal');
  // Clean EMPTY stove firebox opening westward + CONTINUOUS HOLLOW FLUE straight to open sky (y = 126)
  g.clearBox(B - 17, FLOOR_Y + 3, C + 8, B - 8, FLOOR_Y + 13, C + 14);
  g.clearBox(B - 11, FLOOR_Y + 13, C + 9, B - 9, 126, C + 11);

  // 5. Left Side Lean-To Brushwood & Clutter Shed (grounded stone piers to gy = 0)
  const shedX0 = A - 16;
  const shedX1 = A - 1;
  const shedZ0 = 56;
  const shedZ1 = 120;
  g.box(shedX0, 0, shedZ0, shedX1, FLOOR_Y, shedZ1, PALETTE.mudBase);
  for (const sz of [shedZ0 + 2, MID_Z, shedZ1 - 2]) {
    buildCrookedPropPost(g, shedX0 + 1, sz, 1, 0, FLOOR_Y + 32);
  }
  // Low sloping ragged thatch lean-to roof over side clutter shed
  for (let i = 0; i <= 16; i++) {
    const sy = FLOOR_Y + 31 + Math.floor(i * 0.7);
    const jag = (i % 3 === 0) ? 1 : 0;
    g.box(shedX0 - 2 + i, sy, shedZ0 - 2 - jag, shedX0 - 1 + i, sy + 2, shedZ1 + 2 + jag, i % 4 === 0 ? PALETTE.reedMat : PALETTE.thatchWeathered);
  }
  // Stacked rough brushwood logs & leaning broken plank crates under side lean-to
  for (let row = 0; row < 3; row++) {
    const ly = FLOOR_Y + 1 + row * 4;
    for (let lz = shedZ0 + 6; lz <= 92; lz += 4) {
      g.box(shedX0 + 4, ly, lz, shedX1 - 2, ly + 2, lz + 2, (lz + row) % 2 === 0 ? PALETTE.plankOld : PALETTE.plankDark);
    }
  }
  g.box(shedX0 + 4, FLOOR_Y + 1, 98, shedX1 - 3, FLOOR_Y + 11, 114, PALETTE.plankWeathered);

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
      const isPatchPlank = gx >= 54 && gx <= 86 && gz >= 78 && gz <= 112;
      const isReedPatch = gx >= 108 && gx <= 138 && gz >= 54 && gz <= 88;
      const col = isPatchPlank
        ? PALETTE.plankPatch
        : (isReedPatch ? PALETTE.reedMat : ((gz % 6 === 0) ? PALETTE.thatchDark : ((gx + gz) % 3 === 0 ? PALETTE.thatchWeathered : PALETTE.thatchDry)));
      g.box(gx, baseRoofY, gz, Math.min(B + 6, gx + 3), baseRoofY + 3 + wave, gz, col);
    }
    // Exposed crooked dark timber roof purlins under the thatch
    if (gz % 16 === 0) {
      g.box(A - 7, baseRoofY - 2, gz, B + 7, baseRoofY - 1, gz + 1, PALETTE.plankDark);
    }
  }
  // Re-clear stovepipe hollow flue straight through roof slope to open sky!
  g.clearBox(B - 11, FLOOR_Y + 13, C + 9, B - 9, 126, C + 11);

  // 8. Patched Burlap Doorway Curtains, Windbreak Tarps & Hanging Rag Cloths (12 clothParts >= 10)
  for (const [cx, cy, cz, cw, ch, tint] of [
    // 2 Ragged burlap doorway curtain halves
    [MID_X - 6, FLOOR_Y + 22, D_WALL + 2, 7, 18, 0xb8a07a],
    [MID_X + 6, FLOOR_Y + 22, D_WALL + 2, 7, 18, 0x9c8260],
    // 2 Front eave patched windbreak tarps
    [52, PLATE - 10, D_WALL + 4, 16, 14, 0x8a7558],
    [140, PLATE - 10, D_WALL + 4, 16, 14, 0xb8a07a],
    // 3 Left side lean-to windbreak tarps & hanging sacking
    [shedX0 - 1, FLOOR_Y + 22, 68, 12, 18, 0x8a7558],
    [shedX0 - 1, FLOOR_Y + 22, 92, 12, 18, 0x706354],
    [shedX0 - 1, FLOOR_Y + 22, 112, 10, 16, 0xb8a07a],
    // 3 Right eave tattered rain-shroud cloths
    [B + 4, PLATE - 8, 56, 14, 16, 0x9c8260],
    [B + 4, PLATE - 10, MID_Z, 12, 18, 0x706354],
    [B + 4, PLATE - 10, 124, 14, 16, 0xb8a07a],
    // 2 Rear weathered cloth window shades
    [58, PLATE - 6, C - 4, 14, 16, 0x8a7558],
    [120, PLATE - 6, C - 4, 14, 16, 0x9c8260],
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
  g.box(A + 7, FLOOR_Y + 1, 56, A + 24, FLOOR_Y + 7, 88, PALETTE.plankOld);
  g.box(A + 8, FLOOR_Y + 8, 58, A + 23, FLOOR_Y + 10, 86, PALETTE.reedMat);
  // Indoor firewood bundle near the empty mud-stone stove
  g.box(B - 28, FLOOR_Y + 1, C + 8, B - 19, FLOOR_Y + 8, C + 18, PALETTE.plankDark);
  // Cracked terracotta storage jars & rough wooden stool
  for (const [jx, jz] of [[A + 12, 114], [A + 20, 120], [B - 14, 116]]) {
    g.box(jx - 3, FLOOR_Y + 1, jz - 3, jx + 3, FLOOR_Y + 9, jz + 3, PALETTE.terracotta);
    g.clearBox(jx - 1, FLOOR_Y + 7, jz - 1, jx + 1, FLOOR_Y + 10, jz + 1);
  }
  g.box(88, FLOOR_Y + 1, 78, 106, FLOOR_Y + 9, 92, PALETTE.plankWeathered);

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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.5,6.875,8.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.8,"hz":3.3,"floorY":0,"ceiling":5.8438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.975},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.875},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.8494,"y":0.9,"z":0.205},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8494,"y":0.9,"z":-0.495},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8494,"y":0.9,"z":0.205},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.9909,"y":0,"z":-0.0425},"yaw":3.1416},"contactLocal":{"position":{"x":0.9909,"y":0,"z":-0.7425},"yaw":3.1416},"exitLocal":{"position":{"x":0.9909,"y":0,"z":-0.0425},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.975]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.8494,0.9,-0.495]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.9909,0,-0.7425],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const pos = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : [0, 1.5, 0]);
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : 0);
        const rot = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const pos = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : [0, 2.0, 0]);
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : 0);
        const rot = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        if (cp.pin === 'top' || cp.pin === 'left') out.pin = cp.pin;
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
