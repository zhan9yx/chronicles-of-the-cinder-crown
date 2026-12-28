import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_orc_hide_yurt_lodge';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = 0; // grounded at y = 0

const W = 196;
const H = 152;
const D = 196;

const A = 34;
const B = 162;
const C = 34;
const D_WALL = 162;
const MID_X = 98;
const MID_Z = 98;

const FLOOR_Y = 16;
const MID_Y = 48;
const PLATE = 82;

const MAT_FUR = 'fur';
const MAT_STONE = 'stone';
const MAT_SOIL = 'soil';
const MAT_TIMBER = 'timber';
const MAT_FABRIC = 'fabric';
const MAT_SCALE = 'scale';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_rune';

const MATERIAL_KEYS = Object.freeze([
  MAT_FUR,
  MAT_STONE,
  MAT_SOIL,
  MAT_TIMBER,
  MAT_FABRIC,
  MAT_SCALE,
  MAT_IRON,
  MAT_BRASS,
  MAT_LAMP,
]);

const PALETTE = Object.freeze({
  earthDark: 0x57483b,
  rubbleDark: 0x5c5a55,
  rubbleMid: 0x7a766d,
  rubbleLight: 0x999386,
  timberDark: 0x4a311e,
  timberMid: 0x6e4a2d,
  timberWarm: 0x8f623c,
  hideLight: 0xc9a373,
  hideMid: 0xa87d4f,
  hideDark: 0x7d5735,
  hideRed: 0x8f4330,
  furPale: 0xd9cbb6,
  furBrown: 0x6b4b32,
  boneIvory: 0xe6decb,
  boneShade: 0xc7bba3,
  warPaintRed: 0xa8362a,
  warPaintOchre: 0xd1983b,
  ironDark: 0x33363b,
  ironSteel: 0x6a7078,
  lamp: 0xffc663,
});

// Block-quantized orthogonal painters keeping curved yurt dome cleanly <= 320k LOD0 verts
const rawEarthXZ = paint('plaster', PALETTE.earthDark, { plane: 'xz', variance: 0.04 });
const rawRubbleXY = paint('ashlar', PALETTE.rubbleMid, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.045, mortar: false });
const rawTimberDark = paint('timber', PALETTE.timberDark, { plane: 'xy', plankW: 6, plankLen: 20, variance: 0.04, mortar: false });
const rawTimberMid = paint('timber', PALETTE.timberMid, { plane: 'xy', plankW: 6, plankLen: 20, variance: 0.045, mortar: false });
const rawHideLight = paint('plaster', PALETTE.hideLight, { variance: 0.045 });
const rawHideMid = paint('plaster', PALETTE.hideMid, { variance: 0.045 });
const rawHideDark = paint('plaster', PALETTE.hideDark, { variance: 0.04 });
const rawFurPale = paint('fur', PALETTE.furPale, { variance: 0.04 });
const rawFurBrown = paint('fur', PALETTE.furBrown, { variance: 0.04 });

const paintEarth = (x, y, z) => rawEarthXZ(x & ~3, y & ~3, z & ~3);
const paintRubble = (x, y, z) => rawRubbleXY(x & ~3, y & ~3, z & ~3);
const paintTimberDark = (x, y, z) => rawTimberDark(x & ~3, y & ~3, z & ~3);
const paintTimberMid = (x, y, z) => rawTimberMid(x & ~3, y & ~3, z & ~3);
const paintHideLight = (x, y, z) => rawHideLight(x & ~7, y & ~7, z & ~7);
const paintHideMid = (x, y, z) => rawHideMid(x & ~7, y & ~7, z & ~7);
const paintHideDark = (x, y, z) => rawHideDark(x & ~7, y & ~7, z & ~7);
const paintFurPale = (x, y, z) => rawFurPale(x & ~3, y & ~3, z & ~3);
const paintFurBrown = (x, y, z) => rawFurBrown(x & ~3, y & ~3, z & ~3);

function semanticWallFrame(g, face, plane, defaultMat = MAT_TIMBER) {
  const base = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => base(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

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
  shortName: 'orc_hide_yurt_lodge',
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
    y: +((FLOOR_Y - GRADE) * VS).toFixed(4),
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(20 * VS).toFixed(4),
    heightMeters: +(36 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_hearth_yurt_living_hall',
      name: '兽皮毡庐中央火塘起居大厅',
      story: 1,
      floorY: +((FLOOR_Y - GRADE) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 8 - MID_X) * VS).toFixed(3),
        maxX: +((B - 8 - MID_X) * VS).toFixed(3),
        minZ: +((C + 8 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 8 - MID_Z) * VS).toFixed(3),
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
      for (let k = 0; k < pos.length; k += 3) pos[k + 1] += dy;
    }
    shiftBox(buf.bounds);
  }
  shiftBox(h.object3D?.bounds);
  shiftBox(h.bounds);
  h.groundOffsetY = 0;
  return h;
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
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
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildHornFramedWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;

  if (isFrontRear) {
    const zMin = Math.min(plane - outDir * 5, plane + outDir * 2);
    const zMax = Math.max(plane - outDir * 5, plane + outDir * 2);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    const zBack = plane - outDir * 5;
    const sillZ0 = Math.min(zBack, plane + outDir * 3);
    const sillZ1 = Math.max(zBack, plane + outDir * 3);
    g.box(centerU - halfW - 2, y0 - 2, sillZ0, centerU + halfW + 2, y0 - 1, sillZ1, paintTimberDark, MAT_TIMBER);
    g.box(centerU - halfW - 3, y1 + 1, Math.min(plane - outDir * 1, plane + outDir * 3), centerU + halfW + 3, y1 + 3, Math.max(plane - outDir * 1, plane + outDir * 3), paintTimberMid, MAT_TIMBER);
    g.box(centerU - halfW - 3, y1 + 2, plane + outDir * 3, centerU - halfW - 1, y1 + 4, plane + outDir * 4, PALETTE.boneIvory, MAT_SCALE);
    g.box(centerU + halfW + 1, y1 + 2, plane + outDir * 3, centerU + halfW + 3, y1 + 4, plane + outDir * 4, PALETTE.boneIvory, MAT_SCALE);
    g.box(centerU - halfW - 2, y0, Math.min(plane - outDir, plane + outDir * 2), centerU - halfW, y1, Math.max(plane - outDir, plane + outDir * 2), paintTimberDark, MAT_TIMBER);
    g.box(centerU + halfW, y0, Math.min(plane - outDir, plane + outDir * 2), centerU + halfW + 2, y1, Math.max(plane - outDir, plane + outDir * 2), paintTimberDark, MAT_TIMBER);
    g.box(centerU - halfW + 1, y0, zBack, centerU + halfW - 1, y1 - 1, zBack, PALETTE.lamp, MAT_LAMP);
    g.box(centerU, y0, plane, centerU, y1, plane + outDir, PALETTE.boneShade, MAT_SCALE);
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, PALETTE.boneShade, MAT_SCALE);
    paneRecords.push({
      x: centerU + 0.5,
      y: (y0 + y1 + 1) * 0.5,
      z: plane + 0.5 - outDir * 2.5,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: outDir > 0 ? 0 : Math.PI,
      tint: 0xffdca0,
    });
  } else {
    const xMin = Math.min(plane - outDir * 5, plane + outDir * 2);
    const xMax = Math.max(plane - outDir * 5, plane + outDir * 2);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    const xBack = plane - outDir * 5;
    const sillX0 = Math.min(xBack, plane + outDir * 3);
    const sillX1 = Math.max(xBack, plane + outDir * 3);
    g.box(sillX0, y0 - 2, centerU - halfW - 2, sillX1, y0 - 1, centerU + halfW + 2, paintTimberDark, MAT_TIMBER);
    g.box(Math.min(plane - outDir * 1, plane + outDir * 3), y1 + 1, centerU - halfW - 3, Math.max(plane - outDir * 1, plane + outDir * 3), y1 + 3, centerU + halfW + 3, paintTimberMid, MAT_TIMBER);
    g.box(plane + outDir * 3, y1 + 2, centerU - halfW - 3, plane + outDir * 4, y1 + 4, centerU - halfW - 1, PALETTE.boneIvory, MAT_SCALE);
    g.box(plane + outDir * 3, y1 + 2, centerU + halfW + 1, plane + outDir * 4, y1 + 4, centerU + halfW + 3, PALETTE.boneIvory, MAT_SCALE);
    g.box(Math.min(plane - outDir, plane + outDir * 2), y0, centerU - halfW - 2, Math.max(plane - outDir, plane + outDir * 2), y1, centerU - halfW, paintTimberDark, MAT_TIMBER);
    g.box(Math.min(plane - outDir, plane + outDir * 2), y0, centerU + halfW, Math.max(plane - outDir, plane + outDir * 2), y1, centerU + halfW + 2, paintTimberDark, MAT_TIMBER);
    g.box(xBack, y0, centerU - halfW + 1, xBack, y1 - 1, centerU + halfW - 1, PALETTE.lamp, MAT_LAMP);
    g.box(plane, y0, centerU, plane + outDir, y1, centerU, PALETTE.boneShade, MAT_SCALE);
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, PALETTE.boneShade, MAT_SCALE);
    paneRecords.push({
      x: plane + 0.5 - outDir * 2.5,
      y: (y0 + y1 + 1) * 0.5,
      z: centerU + 0.5,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
      tint: 0xffdca0,
    });
  }
}

function buildBoneBrazierLamp(g, cx, cy, cz) {
  g.box(cx, cy + 4, cz, cx, cy + 8, cz, PALETTE.ironDark, MAT_IRON);
  g.box(cx - 2, cy + 3, cz - 2, cx + 2, cy + 3, cz + 2, PALETTE.boneIvory, MAT_SCALE);
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, PALETTE.lamp, MAT_LAMP);
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, PALETTE.ironDark, MAT_IRON);
}

function buildTotemGuardPost(g, cx, cz, topY) {
  g.box(cx - 4, 0, cz - 4, cx + 4, FLOOR_Y + 3, cz + 4, paintRubble, MAT_STONE);
  g.box(cx - 2, 0, cz - 2, cx + 2, topY, cz + 2, paintTimberDark, MAT_TIMBER);
  for (let ty = FLOOR_Y + 10; ty < topY - 8; ty += 12) {
    g.box(cx - 3, ty, cz - 3, cx + 3, ty + 3, cz + 3, ty % 24 === 10 ? PALETTE.warPaintRed : PALETTE.warPaintOchre, MAT_TIMBER);
  }
  for (let i = 0; i < 6; i++) {
    g.box(cx - 3 - i, topY - 2 + i, cz - 1, cx - 2 - i, topY + i, cz + 1, PALETTE.boneIvory, MAT_SCALE);
    g.box(cx + 2 + i, topY - 2 + i, cz - 1, cx + 3 + i, topY + i, cz + 1, PALETTE.boneIvory, MAT_SCALE);
  }
}

export function build(id, ctx = {}) {
  const isLod1 = (ctx.lodLevel ?? ctx.lod ?? 0) >= 1;
  const g = new VoxelCraftGrid(W, H, D, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });
  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = semanticWallFrame(g, 'front', D_WALL, MAT_TIMBER);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_TIMBER);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_TIMBER);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_TIMBER);

  // 1. Grounded Rammed-Earth & Rubble-Stone Polygonal Yurt Terrace Base
  const octLimitBase = 112;
  const octLimitWall = 104;
  for (let gz = C - 5; gz <= D_WALL + 5; gz++) {
    for (let gx = A - 5; gx <= B + 5; gx++) {
      const manhattan = Math.abs(gx - MID_X) + Math.abs(gz - MID_Z);
      if (manhattan <= octLimitBase) {
        const isEdge = manhattan >= octLimitBase - 4 || gx <= A - 2 || gx >= B + 2 || gz <= C - 2 || gz >= D_WALL + 2;
        if (isEdge) {
          g.box(gx, 0, gz, gx, FLOOR_Y, gz, paintRubble(gx, FLOOR_Y, gz), MAT_STONE);
          g.box(gx, FLOOR_Y + 1, gz, gx, FLOOR_Y + 4, gz, Math.floor((gx + gz) / 16) % 2 === 0 ? PALETTE.rubbleLight : PALETTE.rubbleDark, MAT_STONE);
        } else {
          g.box(gx, 0, gz, gx, FLOOR_Y, gz, paintEarth(gx, FLOOR_Y, gz), MAT_SOIL);
        }
      }
    }
  }
  // Front stone threshold steps grounded solidly to gy = 0
  for (let s = 0; s < 5; s++) {
    const sy = FLOOR_Y - 4 + s;
    const sz = D_WALL + 4 + (4 - s) * 2;
    g.box(MID_X - 15, 0, sz, MID_X + 15, sy, sz + 1, s % 2 === 0 ? PALETTE.rubbleLight : paintRubble, MAT_STONE);
  }

  // 2. Polygonal Heavy Timber-Ribbed Stretched-Hide Yurt Walls
  for (let gz = C; gz <= D_WALL; gz++) {
    for (let gx = A; gx <= B; gx++) {
      const dx = Math.abs(gx - MID_X);
      const dz = Math.abs(gz - MID_Z);
      const manhattan = dx + dz;
      const inOuter = manhattan <= octLimitWall;
      const inInner = dx <= 59 && dz <= 59 && manhattan <= octLimitWall - 6;
      if (inOuter && !inInner) {
        const col = (Math.floor(gx / 8) + Math.floor(gz / 8)) % 2 === 0 ? paintHideMid(gx, MID_Y, gz) : paintHideLight(gx, MID_Y, gz);
        g.box(gx, FLOOR_Y + 5, gz, gx, PLATE, gz, col, MAT_FUR);
      }
    }
  }
  // Stitched dark rawhide waistbands, crimson tribal paint stripes & heavy timber eave ring
  for (const [by, bh, col, mat] of [
    [FLOOR_Y + 5, 4, PALETTE.hideDark, MAT_FUR],
    [FLOOR_Y + 20, 3, PALETTE.hideRed, MAT_FABRIC],
    [MID_Y - 2, 4, PALETTE.timberDark, MAT_TIMBER],
    [MID_Y + 2, 2, PALETTE.warPaintOchre, MAT_FABRIC],
    [PLATE - 5, 5, PALETTE.timberDark, MAT_TIMBER],
  ]) {
    for (let gz = C - 2; gz <= D_WALL + 2; gz++) {
      for (let gx = A - 2; gx <= B + 2; gx++) {
        const dx = Math.abs(gx - MID_X);
        const dz = Math.abs(gz - MID_Z);
        const manhattan = dx + dz;
        const inOuter = manhattan <= octLimitWall + 3;
        const inInner = dx <= 61 && dz <= 61 && manhattan <= octLimitWall - 2;
        if (inOuter && !inInner) {
          g.box(gx, by, gz, gx, by + bh - 1, gz, col, mat);
        }
      }
    }
  }

  // 3. Heavy Timber-Bone Exterior Ribs, Horned Stake Piers & Tribal Totem Guard-Posts
  for (const px of [58, 76, MID_X - 13, MID_X + 13, 120, 138]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: PLATE - 4, half: 2, stone: PALETTE.timberDark, trim: PALETTE.boneIvory });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: PLATE - 4, half: 2, stone: PALETTE.timberDark, trim: PALETTE.boneIvory });
    g.box(px - 1, PLATE - 7, D_WALL + 1, px + 1, PLATE - 2, D_WALL + 4, PALETTE.timberWarm, MAT_TIMBER);
    g.box(px - 1, PLATE - 7, C - 4, px + 1, PLATE - 2, C - 1, PALETTE.timberWarm, MAT_TIMBER);
  }
  for (const pz of [58, 76, MID_Z, 120, 138]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: PLATE - 4, half: 2, stone: PALETTE.timberDark, trim: PALETTE.boneIvory });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: PLATE - 4, half: 2, stone: PALETTE.timberDark, trim: PALETTE.boneIvory });
    g.box(A - 4, PLATE - 7, pz - 1, A - 1, PLATE - 2, pz + 1, PALETTE.timberWarm, MAT_TIMBER);
    g.box(B + 1, PLATE - 7, pz - 1, B + 4, PLATE - 2, pz + 1, PALETTE.timberWarm, MAT_TIMBER);
  }

  buildTotemGuardPost(g, A + 6, C + 6, PLATE + 8);
  buildTotemGuardPost(g, B - 6, C + 6, PLATE + 8);
  buildTotemGuardPost(g, A + 6, D_WALL - 6, PLATE + 8);
  buildTotemGuardPost(g, B - 6, D_WALL - 6, PLATE + 8);
  buildTotemGuardPost(g, MID_X - 18, D_WALL + 10, PLATE - 4);
  buildTotemGuardPost(g, MID_X + 18, D_WALL + 10, PLATE - 4);

  for (let u = 62; u <= 134; u += 18) {
    for (let d = 0; d < 10; d++) {
      g.box(u + d, FLOOR_Y + 8 + d, D_WALL + 1, u + d + 1, FLOOR_Y + 9 + d, D_WALL + 2, PALETTE.timberMid, MAT_TIMBER);
      g.box(u + d, FLOOR_Y + 8 + d, C - 2, u + d + 1, FLOOR_Y + 9 + d, C - 1, PALETTE.timberMid, MAT_TIMBER);
      g.box(A - 2, FLOOR_Y + 8 + d, u + d, A - 1, FLOOR_Y + 9 + d, u + d + 1, PALETTE.timberMid, MAT_TIMBER);
      g.box(B + 1, FLOOR_Y + 8 + d, u + d, B + 2, FLOOR_Y + 9 + d, u + d + 1, PALETTE.timberMid, MAT_TIMBER);
    }
  }

  // 4. Horned-Arch Front Entrance Portal
  for (let dx = -10; dx <= 10; dx++) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, D_WALL - 6, MID_X + dx, FLOOR_Y + archH, D_WALL + 5);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR_Y + 26,
    radius: 10,
    thickness: 3,
    depth: 3,
    stone: PALETTE.timberMid,
    joint: PALETTE.timberDark,
    key: PALETTE.boneIvory,
  });
  for (let i = 0; i < 12; i++) {
    const hy = FLOOR_Y + 38 + Math.floor((i * i) / 14);
    g.box(MID_X - 4 - i, hy, D_WALL + 2, MID_X - 2 - i, hy + 2, D_WALL + 5, PALETTE.boneIvory, MAT_SCALE);
    g.box(MID_X + 2 + i, hy, D_WALL + 2, MID_X + 4 + i, hy + 2, D_WALL + 5, PALETTE.boneIvory, MAT_SCALE);
  }
  g.box(MID_X - 4, FLOOR_Y + 39, D_WALL + 2, MID_X + 4, FLOOR_Y + 46, D_WALL + 5, PALETTE.warPaintRed, MAT_TIMBER);
  g.box(MID_X - 2, FLOOR_Y + 41, D_WALL + 5, MID_X + 2, FLOOR_Y + 44, D_WALL + 6, PALETTE.boneIvory, MAT_SCALE);

  // 5. Thick Timber-Framed Horn/Smoked Real Glass Windows (16 glassPanes)
  for (const wx of [68, 128]) {
    buildHornFramedWindow(g, { face: 'front', plane: D_WALL, centerU: wx, y0: FLOOR_Y + 12, halfW: 5, height: 16, paneRecords });
    buildHornFramedWindow(g, { face: 'front', plane: D_WALL, centerU: wx, y0: MID_Y + 8, halfW: 5, height: 15, paneRecords });
  }
  for (const wx of [70, 126]) {
    buildHornFramedWindow(g, { face: 'rear', plane: C, centerU: wx, y0: FLOOR_Y + 12, halfW: 6, height: 16, paneRecords });
    buildHornFramedWindow(g, { face: 'rear', plane: C, centerU: wx, y0: MID_Y + 8, halfW: 6, height: 15, paneRecords });
  }
  for (const wz of [70, 126]) {
    buildHornFramedWindow(g, { face: 'left', plane: A, centerU: wz, y0: FLOOR_Y + 12, halfW: 6, height: 16, paneRecords });
    buildHornFramedWindow(g, { face: 'left', plane: A, centerU: wz, y0: MID_Y + 8, halfW: 6, height: 15, paneRecords });
  }
  for (const wz of [70, 126]) {
    buildHornFramedWindow(g, { face: 'right', plane: B, centerU: wz, y0: FLOOR_Y + 12, halfW: 6, height: 16, paneRecords });
    buildHornFramedWindow(g, { face: 'right', plane: B, centerU: wz, y0: MID_Y + 8, halfW: 6, height: 15, paneRecords });
  }

  // 6. Domed Multi-Tiered Timber-Ribbed Hide Yurt Roof + TRUE OPEN SMOKE-VENT OCULUS
  const roofBaseY = PLATE + 1;
  const domeH = 44;
  const oculusR = 11;
  for (let dy = 0; dy <= domeH; dy++) {
    const gy = roofBaseY + dy;
    const t = dy / domeH;
    const outerR = Math.round(69 * Math.sqrt(Math.max(0.06, 1 - t * t * 0.92)));
    const innerR = Math.max(oculusR, outerR - 5);
    const isTopRing = dy >= domeH - 3;
    const isRedBand = !isTopRing && dy % 12 === 0;
    const isDarkBand = !isTopRing && !isRedBand && dy % 6 === 0;
    for (let dz = -outerR; dz <= outerR; dz++) {
      for (let dx = -outerR; dx <= outerR; dx++) {
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist <= outerR && dist >= innerR) {
          const isRadialRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
          const gx = MID_X + dx;
          const gz = MID_Z + dz;
          if (isRadialRib || isTopRing) {
            g.set(gx, gy, gz, PALETTE.timberDark, MAT_TIMBER);
          } else if (isRedBand) {
            g.set(gx, gy, gz, PALETTE.warPaintRed, MAT_FABRIC);
          } else if (isDarkBand) {
            g.set(gx, gy, gz, paintHideDark(gx, gy, gz), MAT_FUR);
          } else {
            g.set(gx, gy, gz, paintHideLight(gx, gy, gz), MAT_FUR);
          }
        }
      }
    }
  }
  const crownY = roofBaseY + domeH + 1;
  for (let dz = -15; dz <= 15; dz++) {
    for (let dx = -15; dx <= 15; dx++) {
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist <= 15 && dist >= oculusR) {
        const isBone = dist > 13.5;
        g.box(MID_X + dx, crownY, MID_Z + dz, MID_X + dx, crownY + 5, MID_Z + dz, isBone ? PALETTE.boneIvory : PALETTE.timberDark, isBone ? MAT_SCALE : MAT_TIMBER);
      }
    }
  }
  for (let dz = -oculusR + 1; dz <= oculusR - 1; dz++) {
    for (let dx = -oculusR + 1; dx <= oculusR - 1; dx++) {
      if (dx * dx + dz * dz < oculusR * oculusR) {
        g.clearBox(MID_X + dx, FLOOR_Y + 2, MID_Z + dz, MID_X + dx, H - 1, MID_Z + dz);
      }
    }
  }

  // 7. Ring-Eave Hanging Hide Drapes & Clan War-Banners anchored on solid ribs with brass pin rings
  const addDrape = (face, plane, cu, rodY, wVox, hVox, tint, kind = 'banner') => {
    const halfU = Math.floor(wVox * 0.5);
    const isSide = face === 'left' || face === 'right';
    const dir = face === 'front' || face === 'right' ? 1 : -1;
    const barOut = plane + dir * 4;
    const b0 = Math.min(plane + dir * 1, barOut);
    const b1 = Math.max(plane + dir * 1, barOut);
    if (isSide) {
      g.box(b0, rodY, cu - halfU, b1, rodY + 1, cu + halfU, PALETTE.timberDark, MAT_TIMBER);
      for (const t of [-0.4, 0, 0.4]) g.set(barOut, rodY, Math.round(cu + t * wVox), PALETTE.warPaintOchre, MAT_BRASS);
      clothRecords.push({
        x: barOut + (dir > 0 ? 1.05 : 0.05),
        y: rodY - hVox * 0.5,
        z: cu + 0.5,
        w: +(wVox * VS).toFixed(4),
        h: +(hVox * VS).toFixed(4),
        rotY: dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        tint,
        kind,
      });
    } else {
      g.box(cu - halfU, rodY, b0, cu + halfU, rodY + 1, b1, PALETTE.timberDark, MAT_TIMBER);
      for (const t of [-0.4, 0, 0.4]) g.set(Math.round(cu + t * wVox), rodY, barOut, PALETTE.warPaintOchre, MAT_BRASS);
      clothRecords.push({
        x: cu + 0.5,
        y: rodY - hVox * 0.5,
        z: barOut + (dir > 0 ? 1.05 : 0.05),
        w: +(wVox * VS).toFixed(4),
        h: +(hVox * VS).toFixed(4),
        rotY: dir > 0 ? 0 : Math.PI,
        tint,
        kind,
      });
    }
  };
  addDrape('front', D_WALL, 58, PLATE - 3, 6, 14, 0x9e3b2c);
  addDrape('front', D_WALL, 138, PLATE - 3, 6, 14, 0x9e3b2c);
  addDrape('front', D_WALL, MID_X - 13, PLATE - 3, 6, 16, 0xd49c42);
  addDrape('front', D_WALL, MID_X + 13, PLATE - 3, 6, 16, 0xd49c42);
  addDrape('rear', C, 58, PLATE - 3, 6, 14, 0xb88c5a);
  addDrape('rear', C, 138, PLATE - 3, 6, 14, 0xb88c5a);
  addDrape('rear', C, MID_X - 13, PLATE - 3, 6, 16, 0x9e3b2c);
  addDrape('rear', C, MID_X + 13, PLATE - 3, 6, 16, 0xd49c42);
  addDrape('left', A, 58, PLATE - 3, 6, 14, 0x9e3b2c);
  addDrape('left', A, 138, PLATE - 3, 6, 14, 0xb88c5a);
  addDrape('left', A, MID_Z - 12, PLATE - 3, 6, 16, 0xd49c42);
  addDrape('left', A, MID_Z + 12, PLATE - 3, 6, 16, 0x9e3b2c);
  addDrape('right', B, 58, PLATE - 3, 6, 14, 0xb88c5a);
  addDrape('right', B, 138, PLATE - 3, 6, 14, 0x9e3b2c);
  addDrape('right', B, MID_Z - 12, PLATE - 3, 6, 16, 0x9e3b2c);
  addDrape('right', B, MID_Z + 12, PLATE - 3, 6, 16, 0xd49c42);

  // 8. Walkable Yurt Interior: Empty Central Stone Fire-Pit Ring, Fur Rugs, Battleaxe Rack & Barrels
  const hearthZ = MID_Z - 16;
  for (let dz = -10; dz <= 10; dz++) {
    for (let dx = -10; dx <= 10; dx++) {
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist <= 10 && dist >= 6.5) {
        const stoneCol = Math.floor((dx + dz) / 8) % 2 === 0 ? PALETTE.rubbleLight : PALETTE.rubbleDark;
        g.box(MID_X + dx, FLOOR_Y + 1, hearthZ + dz, MID_X + dx, FLOOR_Y + 4, hearthZ + dz, stoneCol, MAT_STONE);
      }
    }
  }
  g.box(MID_X - 28, FLOOR_Y + 1, MID_Z - 10, MID_X - 16, FLOOR_Y + 2, MID_Z + 10, paintFurPale, MAT_FUR);
  g.box(MID_X + 16, FLOOR_Y + 1, MID_Z - 10, MID_X + 28, FLOOR_Y + 2, MID_Z + 10, paintFurBrown, MAT_FUR);
  g.box(MID_X - 12, FLOOR_Y + 1, MID_Z - 28, MID_X + 12, FLOOR_Y + 2, MID_Z - 16, paintFurPale, MAT_FUR);

  g.box(A + 10, FLOOR_Y + 1, 74, A + 16, FLOOR_Y + 24, 122, paintTimberDark, MAT_TIMBER);
  g.clearBox(A + 11, FLOOR_Y + 4, 78, A + 17, FLOOR_Y + 21, 118);
  for (const wz of [84, 98, 112]) {
    g.box(A + 13, FLOOR_Y + 2, wz, A + 13, FLOOR_Y + 28, wz, PALETTE.timberWarm, MAT_TIMBER);
    g.box(A + 12, FLOOR_Y + 24, wz - 3, A + 14, FLOOR_Y + 29, wz + 3, PALETTE.ironSteel, MAT_IRON);
  }

  for (const bz of [78, 96, 114]) {
    g.box(B - 18, FLOOR_Y + 1, bz - 5, B - 10, FLOOR_Y + 15, bz + 5, paintTimberMid, MAT_TIMBER);
    g.box(B - 19, FLOOR_Y + 5, bz - 5, B - 9, FLOOR_Y + 6, bz + 5, PALETTE.ironDark, MAT_IRON);
    g.box(B - 19, FLOOR_Y + 11, bz - 5, B - 9, FLOOR_Y + 12, bz + 5, PALETTE.ironDark, MAT_IRON);
  }

  for (const [lx, lz] of [
    [MID_X - 24, MID_Z - 24],
    [MID_X + 24, MID_Z - 24],
    [MID_X - 24, MID_Z + 24],
    [MID_X + 24, MID_Z + 24],
  ]) {
    buildBoneBrazierLamp(g, lx, PLATE - 14, lz);
  }
  buildBoneBrazierLamp(g, MID_X - 14, FLOOR_Y + 34, D_WALL + 6);
  buildBoneBrazierLamp(g, MID_X + 14, FLOOR_Y + 34, D_WALL + 6);

  const occ = measureOccupied(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occ.cx) * VS).toFixed(4),
    +((gy - occ.minY) * VS + MIN_Y).toFixed(4),
    +((gz - occ.cz) * VS).toFixed(4),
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
        rotation: [0, b.rotY || 0, 0],
        tint: b.tint,
        kind: b.kind || 'banner',
        pin: 'top',
        amplitude: 0.06,
        phase: +(idx * 0.5).toFixed(2),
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
    skirtStyle: 'rammed_earth_rubble_ring_and_totem_stakes',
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
