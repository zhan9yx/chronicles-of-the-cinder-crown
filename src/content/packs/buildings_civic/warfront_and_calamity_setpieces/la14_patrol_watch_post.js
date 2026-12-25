import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_patrol_watch_post';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 160;
const H = 192;
const D = 176;

const A = 28;
const B = 132;
const C = 32;
const D_WALL = 136;
const MID_X = 80;
const MID_Z = 84;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 68;
const PLATE = 118;

const MAT_ASHLAR = 'ashlar';
const MAT_STONE = 'stone';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_LAMP = 'emissive_rune';

const MATERIAL_KEYS = Object.freeze([
  MAT_ASHLAR,
  MAT_STONE,
  MAT_TIMBER,
  MAT_TILE,
  MAT_IRON,
  MAT_BRASS,
  MAT_FABRIC,
  MAT_LAMP,
]);

const PALETTE = Object.freeze({
  foundation: 0x4d4c49,
  stone: 0x8f8a80,
  stoneAlt: 0x7c776e,
  trim: 0xb5afa3,
  darkStone: 0x5c5953,
  joint: 0x67635c,
  woodOak: 0x7a5130,
  woodDark: 0x4a2f1a,
  iron: 0x2c3036,
  ironTile: 0x3b424c,
  ironTileDark: 0x292f36,
  crimson: 0x8f2629,
  gold: 0xc99c3c,
  lamp: 0xffc864,
});

// Orthogonal face-tangent procedural painters
const paintFoundXY = paint('ashlar', PALETTE.foundation, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.05 });
const paintDarkStoneXY = paint('ashlar', PALETTE.darkStone, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.05 });
const paintStoneXY = paint('ashlar', PALETTE.stone, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.06 });
const paintStoneZY = paint('ashlar', PALETTE.stone, { plane: 'zy', courseH: 6, blockW: 14, variance: 0.06 });
const paintTrimXY = paint('ashlar', PALETTE.trim, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.045, mortar: false });
const paintTrimXZ = paint('ashlar', PALETTE.trim, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.045 });
const paintOakXY = paint('timber', PALETTE.woodOak, { plane: 'xy', plankW: 5, plankLen: 20, variance: 0.06 });
const paintOakZY = paint('timber', PALETTE.woodOak, { plane: 'zy', plankW: 5, plankLen: 20, variance: 0.06 });
const paintOakXZ = paint('timber', PALETTE.woodOak, { plane: 'xz', plankW: 5, plankLen: 20, variance: 0.055 });
const paintDarkWoodXY = paint('timber', PALETTE.woodDark, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.05 });
const paintDarkWoodXZ = paint('timber', PALETTE.woodDark, { plane: 'xz', plankW: 5, plankLen: 18, variance: 0.05 });
const paintIronTile = paint('tile', PALETTE.ironTile, { plane: 'xz', courseH: 5, blockW: 10, variance: 0.055 });
const paintIronTileDark = paint('tile', PALETTE.ironTileDark, { plane: 'xz', courseH: 5, blockW: 10, variance: 0.05 });
const paintIronMetal = paint('metal', PALETTE.iron, { variance: 0.045 });
const paintGoldMetal = paint('metal', PALETTE.gold, { variance: 0.045 });
const paintCrimsonCloth = paint('silk', PALETTE.crimson, { variance: 0.045 });

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const base = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => base(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: FLOOR2_Y,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'patrol_watch_post',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(4),
    +((PLATE - FLOOR2_Y) * VS).toFixed(4),
  ]),
  door: Object.freeze({
    x: 0,
    y: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(18 * VS).toFixed(4),
    heightMeters: +(34 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_guard_relief_and_armory',
      name: '一层巡逻兵换岗值班与武器补给室',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'upper_panoramic_watch_and_horn_deck',
      name: '二层四向视野巡防观察室与号角架',
      story: 2,
      floorY: +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A - 3 - MID_X) * VS).toFixed(3),
        maxX: +((B + 3 - MID_X) * VS).toFixed(3),
        minZ: +((C - 3 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL + 3 - MID_Z) * VS).toFixed(3),
      }),
    }),
  ]),
});

function shiftHandleY(h, dy) {
  if (!dy) return h;
  for (const buf of h.object3D.buffers ?? []) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) pos[i] += dy;
  }
  h.bounds.min.y = +(h.bounds.min.y + dy).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y + dy).toFixed(5);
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
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildEmbrasureWindow(g, opts) {
  const { face, plane, centerU, y0, halfW, height, isArmored, paneRecords, tint } = opts;
  const isSide = face === 'left' || face === 'right';
  const outDir = face === 'left' || face === 'rear' ? -1 : 1;
  const frameMat = isArmored ? MAT_TIMBER : MAT_ASHLAR;
  const stamp = semanticWallFrame(g, face, plane, frameMat);
  const y1 = y0 + height;

  // Deeply recessed window opening (d = -5 .. +1)
  if (isSide) {
    g.clearBox(plane - outDir * 5, y0, centerU - halfW, plane + outDir, y1, centerU + halfW);
  } else {
    g.clearBox(centerU - halfW, y0, plane - outDir * 5, centerU + halfW, y1, plane + outDir);
  }

  // Heavy beveled stone or armored timber sill & lintel
  const frameCol = isArmored ? paintDarkWoodXY : paintTrimXY;
  stamp(centerU - halfW - 2, y0 - 2, -2, centerU + halfW + 2, y0 - 1, 2, frameCol, frameMat);
  stamp(centerU - halfW - 2, y1 + 1, -2, centerU + halfW + 2, y1 + 2, 2, frameCol, frameMat);
  stamp(centerU - halfW - 1, y0, -2, centerU - halfW - 1, y1, 1, frameCol, frameMat);
  stamp(centerU + halfW + 1, y0, -2, centerU + halfW + 1, y1, 1, frameCol, frameMat);

  // Wrought-iron security bars / muntin cross flush at outer reveal (d = 0)
  const midY = Math.floor((y0 + y1) * 0.5);
  stamp(centerU, y0, 0, centerU, y1, 0, PALETTE.iron, MAT_IRON);
  stamp(centerU - halfW + 1, midY, 0, centerU + halfW - 1, midY, 0, PALETTE.iron, MAT_IRON);

  if (paneRecords) {
    const paneY = (y0 + y1 + 1) * 0.5;
    const paneP = plane + 0.5 - outDir * 2.5;
    paneRecords.push({
      x: isSide ? paneP : centerU + 0.5,
      y: paneY,
      z: isSide ? centerU + 0.5 : paneP,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: isSide ? (outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5) : (outDir > 0 ? 0 : Math.PI),
      tint: tint || 0xa7c6d8,
    });
  }
}

function buildShieldAndWeaponRack(g, xWall, outDir, zCenter, yBase) {
  const xOut = xWall + outDir * 2;
  g.box(Math.min(xWall, xOut), yBase, zCenter - 10, Math.max(xWall, xOut), yBase + 2, zCenter + 10, paintDarkWoodXY, MAT_TIMBER);
  g.box(Math.min(xWall, xOut), yBase + 14, zCenter - 10, Math.max(xWall, xOut), yBase + 16, zCenter + 10, paintDarkWoodXY, MAT_TIMBER);
  for (const dz of [-8, 8]) {
    g.box(xOut, yBase - 4, zCenter + dz, xOut, yBase + 24, zCenter + dz, paintOakZY, MAT_TIMBER);
    g.box(xOut, yBase + 22, zCenter + dz - 1, xOut, yBase + 28, zCenter + dz + 1, paintIronMetal, MAT_IRON);
  }
  g.box(xOut + outDir, yBase + 4, zCenter - 5, xOut + outDir, yBase + 15, zCenter + 5, paintCrimsonCloth, MAT_FABRIC);
  g.box(xOut + outDir, yBase + 3, zCenter - 4, xOut + outDir, yBase + 3, zCenter + 4, paintGoldMetal, MAT_BRASS);
  g.box(xOut + outDir, yBase + 15, zCenter - 5, xOut + outDir, yBase + 16, zCenter + 5, paintGoldMetal, MAT_BRASS);
  g.box(xOut + outDir, yBase + 7, zCenter - 1, xOut + outDir, yBase + 12, zCenter + 1, paintGoldMetal, MAT_BRASS);
}

export function build(id, ctx = {}) {
  const isLod1 = (ctx && (ctx.lodLevel ?? ctx.lod ?? 0) >= 1) || false;
  const g = new VoxelCraftGrid(W, H, D, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });
  const paneRecords = [];
  const bannerRecords = [];

  const frontStamp = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  // 1. Solid Grounded Fortified Stone Foundation, Forward Barricade Piers & Steps (gy = 0..14)
  g.box(A - 5, 0, C - 5, B + 5, FLOOR1_Y, D_WALL + 5, paintFoundXY, MAT_STONE);
  g.box(A - 4, FLOOR1_Y + 1, C - 4, B + 4, FLOOR1_Y + 6, D_WALL + 4, paintDarkStoneXY, MAT_STONE);
  g.box(A - 3, FLOOR1_Y + 7, C - 3, B + 3, FLOOR1_Y + 11, D_WALL + 3, paintTrimXY, MAT_ASHLAR);

  // Front stone entry steps (grounded solidly to gy = 0)
  for (let s = 0; s < 5; s++) {
    const sy = FLOOR1_Y - 4 + s;
    const z0 = D_WALL + 5 + (4 - s) * 2;
    g.box(MID_X - 16, 0, z0, MID_X + 16, sy, z0 + 1, paintTrimXZ, MAT_ASHLAR);
  }

  // Forward Outpost Shield-Wall Stone Piers, Cheval-de-Frise Stakes & Cantilevered Road Barrier Arm
  for (const [px0, px1] of [[24, 48], [112, 136]]) {
    const bz = D_WALL + 20;
    g.box(px0, 0, bz - 4, px1, FLOOR1_Y + 12, bz + 4, paintFoundXY, MAT_STONE);
    g.box(px0 - 1, FLOOR1_Y + 13, bz - 5, px1 + 1, FLOOR1_Y + 15, bz + 5, paintTrimXY, MAT_ASHLAR);
    for (let sx = px0 + 3; sx <= px1 - 3; sx += 6) {
      for (let i = 0; i < 6; i++) {
        g.box(sx, FLOOR1_Y + 6 + i, bz + 4 + i, sx + 1, FLOOR1_Y + 7 + i, bz + 5 + i, PALETTE.woodDark, MAT_TIMBER);
      }
    }
  }
  // Pivoted striped timber road-barrier gate arm + counterweight between front piers
  g.box(42, FLOOR1_Y + 15, D_WALL + 19, 46, FLOOR1_Y + 26, D_WALL + 21, paintIronMetal, MAT_IRON);
  for (let i = 0; i <= 26; i++) {
    const bx = 44 + Math.floor(i * 0.35);
    const by = FLOOR1_Y + 24 + i;
    const col = Math.floor(i / 5) % 2 === 0 ? PALETTE.crimson : PALETTE.trim;
    g.box(bx, by, D_WALL + 19, bx + 1, by + 1, D_WALL + 21, col, MAT_TIMBER);
  }
  // Outpost warning beacon lamps on front shield piers
  for (const lx of [36, 124]) {
    g.box(lx - 1, FLOOR1_Y + 16, D_WALL + 19, lx + 1, FLOOR1_Y + 24, D_WALL + 21, paintIronMetal, MAT_IRON);
    g.box(lx - 2, FLOOR1_Y + 25, D_WALL + 18, lx + 2, FLOOR1_Y + 29, D_WALL + 22, PALETTE.lamp, MAT_LAMP);
    g.box(lx - 3, FLOOR1_Y + 30, D_WALL + 17, lx + 3, FLOOR1_Y + 31, D_WALL + 23, paintIronMetal, MAT_IRON);
  }

  // 2. Story 1 Fortified Thick Dressed-Stone Guardhouse Shaft (gy = 14..FLOOR2_Y)
  g.box(A, FLOOR1_Y + 1, C, B, FLOOR2_Y, C + 5, paintStoneXY, MAT_ASHLAR);
  g.box(A, FLOOR1_Y + 1, D_WALL - 5, B, FLOOR2_Y, D_WALL, paintStoneXY, MAT_ASHLAR);
  g.box(A, FLOOR1_Y + 1, C, A + 5, FLOOR2_Y, D_WALL, paintStoneZY, MAT_ASHLAR);
  g.box(B - 5, FLOOR1_Y + 1, C, B, FLOOR2_Y, D_WALL, paintStoneZY, MAT_ASHLAR);

  // Carve Story 1 walkable interior & lay dressed stone floor
  g.clearBox(A + 6, FLOOR1_Y + 1, C + 6, B - 6, FLOOR2_Y - 2, D_WALL - 6);
  g.box(A + 5, FLOOR1_Y, C + 5, B - 5, FLOOR1_Y, D_WALL - 5, paintTrimXZ, MAT_ASHLAR);

  // Story 1 Graduated Stepped Buttresses on all 4 facades (grounded to gy = 0)
  for (const px of [34, 62, 98, 126]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: FLOOR2_Y - 4, half: 3, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
    steppedPier(rearStamp, { center: px, base: 0, spring: FLOOR2_Y - 4, half: 3, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
  }
  for (const bz of [38, 66, 102, 130]) {
    steppedPier(leftStamp, { center: bz, base: 0, spring: FLOOR2_Y - 4, half: 3, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
    steppedPier(rightStamp, { center: bz, base: 0, spring: FLOOR2_Y - 4, half: 3, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
  }

  // Story 1 Front Iron-Banded Arched Guardhouse Entrance Portal
  for (let dx = -9; dx <= 9; dx++) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 6, MID_X + dx, FLOOR1_Y + archH, D_WALL + 2);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 26,
    radius: 9,
    thickness: 3,
    depth: 2,
    stone: PALETTE.trim,
    joint: PALETTE.joint,
    key: PALETTE.gold,
  });
  g.box(MID_X - 9, FLOOR1_Y + 1, D_WALL - 2, MID_X - 8, FLOOR1_Y + 25, D_WALL - 1, paintDarkWoodXY, MAT_TIMBER);
  g.box(MID_X + 8, FLOOR1_Y + 1, D_WALL - 2, MID_X + 9, FLOOR1_Y + 25, D_WALL - 1, paintDarkWoodXY, MAT_TIMBER);
  for (const hy of [FLOOR1_Y + 6, FLOOR1_Y + 18]) {
    g.box(MID_X - 10, hy, D_WALL, MID_X - 7, hy + 1, D_WALL + 1, paintIronMetal, MAT_IRON);
    g.box(MID_X + 7, hy, D_WALL, MID_X + 10, hy + 1, D_WALL + 1, paintIronMetal, MAT_IRON);
  }

  // Story 1 Recessed Embrasure Watch Windows on all 4 facades
  for (const wx of [48, 112]) {
    buildEmbrasureWindow(g, { face: 'front', plane: D_WALL, centerU: wx, y0: FLOOR1_Y + 18, halfW: 4, height: 18, isArmored: false, paneRecords });
    buildEmbrasureWindow(g, { face: 'rear', plane: C, centerU: wx, y0: FLOOR1_Y + 18, halfW: 4, height: 18, isArmored: false, paneRecords });
  }
  for (const wz of [52, 116]) {
    buildEmbrasureWindow(g, { face: 'left', plane: A, centerU: wz, y0: FLOOR1_Y + 18, halfW: 4, height: 18, isArmored: false, paneRecords });
    buildEmbrasureWindow(g, { face: 'right', plane: B, centerU: wz, y0: FLOOR1_Y + 18, halfW: 4, height: 18, isArmored: false, paneRecords });
  }
  buildShieldAndWeaponRack(g, A, -1, MID_Z, FLOOR1_Y + 14);
  buildShieldAndWeaponRack(g, B, 1, MID_Z, FLOOR1_Y + 14);
  buildEmbrasureWindow(g, { face: 'rear', plane: C, centerU: MID_X, y0: FLOOR1_Y + 18, halfW: 5, height: 18, isArmored: false, paneRecords });

  // 3. Story 2 Four-Sided Cantilevered Armored Timber Watch Deck & Knee-Brace Brackets
  const A2 = A - 2;
  const B2 = B + 2;
  const C2 = C - 2;
  const D2 = D_WALL + 2;

  for (const bx of [34, 48, 64, 80, 96, 112, 126]) {
    for (let i = 0; i <= 5; i++) {
      g.box(bx - 1, FLOOR2_Y - 9 + i, D_WALL + Math.min(i, 3), bx + 1, FLOOR2_Y - 7 + i, D_WALL + Math.min(i + 1, 4), PALETTE.woodDark, MAT_TIMBER);
      g.box(bx - 1, FLOOR2_Y - 9 + i, C - Math.min(i + 1, 4), bx + 1, FLOOR2_Y - 7 + i, C - Math.min(i, 3), PALETTE.woodDark, MAT_TIMBER);
    }
  }
  for (const bz of [38, 52, 68, 84, 100, 116, 130]) {
    for (let i = 0; i <= 5; i++) {
      g.box(A - Math.min(i + 1, 4), FLOOR2_Y - 9 + i, bz - 1, A - Math.min(i, 3), FLOOR2_Y - 7 + i, bz + 1, PALETTE.woodDark, MAT_TIMBER);
      g.box(B + Math.min(i, 3), FLOOR2_Y - 9 + i, bz - 1, B + Math.min(i + 1, 4), FLOOR2_Y - 7 + i, bz + 1, PALETTE.woodDark, MAT_TIMBER);
    }
  }

  g.box(A2, FLOOR2_Y - 2, C2, B2, FLOOR2_Y, D2, paintDarkWoodXZ, MAT_TIMBER);
  g.box(A2 + 2, FLOOR2_Y, C2 + 2, B2 - 2, FLOOR2_Y, D2 - 2, paintOakXZ, MAT_TIMBER);

  // Story 2 armored oak outer walls with horizontal iron armor bands
  g.box(A2, FLOOR2_Y + 1, C2, B2, PLATE, C2 + 3, paintOakXY, MAT_TIMBER);
  g.box(A2, FLOOR2_Y + 1, D2 - 3, B2, PLATE, D2, paintOakXY, MAT_TIMBER);
  g.box(A2, FLOOR2_Y + 1, C2, A2 + 3, PLATE, D2, paintOakZY, MAT_TIMBER);
  g.box(B2 - 3, FLOOR2_Y + 1, C2, B2, PLATE, D2, paintOakZY, MAT_TIMBER);
  for (const gy of [FLOOR2_Y + 4, FLOOR2_Y + 14, PLATE - 6, PLATE - 1]) {
    g.box(A2, gy, C2, B2, gy, C2 + 3, paintIronMetal, MAT_IRON);
    g.box(A2, gy, D2 - 3, B2, gy, D2, paintIronMetal, MAT_IRON);
    g.box(A2, gy, C2, A2 + 3, gy, D2, paintIronMetal, MAT_IRON);
    g.box(B2 - 3, gy, C2, B2, gy, D2, paintIronMetal, MAT_IRON);
  }

  g.clearBox(A2 + 4, FLOOR2_Y + 1, C2 + 4, B2 - 4, PLATE - 1, D2 - 4);

  // Corner iron-plated timber watch posts
  for (const cx of [A2 - 1, B2 + 1]) {
    for (const cz of [C2 - 1, D2 + 1]) {
      g.box(cx - 1, FLOOR2_Y - 2, cz - 1, cx + 1, PLATE + 1, cz + 1, paintDarkWoodXY, MAT_TIMBER);
      g.box(cx - 1, FLOOR2_Y + 12, cz - 1, cx + 1, FLOOR2_Y + 15, cz + 1, paintIronMetal, MAT_IRON);
      g.box(cx - 1, PLATE - 5, cz - 1, cx + 1, PLATE - 2, cz + 1, paintIronMetal, MAT_IRON);
    }
  }

  // Projecting vertical armored timber pilasters & iron bolt plates between Story 2 bays
  for (const px of [34, 64, 96, 126]) {
    g.box(px - 2, FLOOR2_Y - 1, D2 + 1, px + 2, PLATE, D2 + 2, paintDarkWoodXY, MAT_TIMBER);
    g.box(px - 2, FLOOR2_Y - 1, C2 - 2, px + 2, PLATE, C2 - 1, paintDarkWoodXY, MAT_TIMBER);
    g.box(px - 2, FLOOR2_Y + 12, D2 + 2, px + 2, FLOOR2_Y + 14, D2 + 2, paintIronMetal, MAT_IRON);
    g.box(px - 2, FLOOR2_Y + 12, C2 - 2, px + 2, FLOOR2_Y + 14, C2 - 2, paintIronMetal, MAT_IRON);
  }
  for (const pz of [38, 68, 100, 130]) {
    g.box(A2 - 2, FLOOR2_Y - 1, pz - 2, A2 - 1, PLATE, pz + 2, paintDarkWoodXY, MAT_TIMBER);
    g.box(B2 + 1, FLOOR2_Y - 1, pz - 2, B2 + 2, PLATE, pz + 2, paintDarkWoodXY, MAT_TIMBER);
    g.box(A2 - 2, FLOOR2_Y + 12, pz - 2, A2 - 2, FLOOR2_Y + 14, pz + 2, paintIronMetal, MAT_IRON);
    g.box(B2 + 2, FLOOR2_Y + 12, pz - 2, B2 + 2, FLOOR2_Y + 14, pz + 2, paintIronMetal, MAT_IRON);
  }
  // Projecting iron-trimmed cornice band & eaves corbels at PLATE
  g.box(A2 - 2, PLATE - 2, C2 - 2, B2 + 2, PLATE, C2 + 1, paintIronMetal, MAT_IRON);
  g.box(A2 - 2, PLATE - 2, D2 - 1, B2 + 2, PLATE, D2 + 2, paintIronMetal, MAT_IRON);
  g.box(A2 - 2, PLATE - 2, C2 - 2, A2 + 1, PLATE, D2 + 2, paintIronMetal, MAT_IRON);
  g.box(B2 - 1, PLATE - 2, C2 - 2, B2 + 2, PLATE, D2 + 2, paintIronMetal, MAT_IRON);

  // Story 2 Panoramic Recessed Armored Watch Windows
  for (const wx of [48, 80, 112]) {
    buildEmbrasureWindow(g, { face: 'front', plane: D2, centerU: wx, y0: FLOOR2_Y + 16, halfW: 7, height: 18, isArmored: true, paneRecords, tint: 0xb2d4e6 });
    buildEmbrasureWindow(g, { face: 'rear', plane: C2, centerU: wx, y0: FLOOR2_Y + 16, halfW: 7, height: 18, isArmored: true, paneRecords, tint: 0xb2d4e6 });
  }
  for (const wz of [52, 84, 116]) {
    buildEmbrasureWindow(g, { face: 'left', plane: A2, centerU: wz, y0: FLOOR2_Y + 16, halfW: 7, height: 18, isArmored: true, paneRecords, tint: 0xb2d4e6 });
    buildEmbrasureWindow(g, { face: 'right', plane: B2, centerU: wz, y0: FLOOR2_Y + 16, halfW: 7, height: 18, isArmored: true, paneRecords, tint: 0xb2d4e6 });
  }

  // Story 2 Patrol Legion War Banners mounted cleanly on solid Story 2 pilasters (clear of windows)
  const addPierBanner = (face, plane, cu, rodY, wVox, hVox, tint) => {
    const halfU = Math.floor(wVox * 0.5);
    const isSide = face === 'left' || face === 'right';
    const dir = face === 'front' || face === 'right' ? 1 : -1;
    const barOut = plane + dir * 4;
    const b0 = Math.min(plane + dir * 1, barOut);
    const b1 = Math.max(plane + dir * 1, barOut);
    if (isSide) {
      g.box(b0, rodY, cu - halfU, b1, rodY + 1, cu + halfU, PALETTE.iron, MAT_IRON);
      for (const t of [-0.4, 0, 0.4]) g.set(barOut, rodY, Math.round(cu + t * wVox), PALETTE.gold, MAT_BRASS);
      bannerRecords.push({
        x: barOut + (dir > 0 ? 1.05 : 0.05),
        y: rodY - hVox * 0.5,
        z: cu + 0.5,
        w: +(wVox * VS).toFixed(4),
        h: +(hVox * VS).toFixed(4),
        rotY: dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        tint,
      });
    } else {
      g.box(cu - halfU, rodY, b0, cu + halfU, rodY + 1, b1, PALETTE.iron, MAT_IRON);
      for (const t of [-0.4, 0, 0.4]) g.set(Math.round(cu + t * wVox), rodY, barOut, PALETTE.gold, MAT_BRASS);
      bannerRecords.push({
        x: cu + 0.5,
        y: rodY - hVox * 0.5,
        z: barOut + (dir > 0 ? 1.05 : 0.05),
        w: +(wVox * VS).toFixed(4),
        h: +(hVox * VS).toFixed(4),
        rotY: dir > 0 ? 0 : Math.PI,
        tint,
      });
    }
  };
  addPierBanner('front', D2, 64, PLATE - 6, 6, 20, PALETTE.crimson);
  addPierBanner('front', D2, 96, PLATE - 6, 6, 20, PALETTE.crimson);
  addPierBanner('rear', C2, 64, PLATE - 6, 6, 20, PALETTE.crimson);
  addPierBanner('rear', C2, 96, PLATE - 6, 6, 20, PALETTE.crimson);
  addPierBanner('left', A2, 68, PLATE - 6, 6, 20, PALETTE.gold);
  addPierBanner('left', A2, 100, PLATE - 6, 6, 20, PALETTE.gold);
  addPierBanner('right', B2, 68, PLATE - 6, 6, 20, PALETTE.gold);
  addPierBanner('right', B2, 100, PLATE - 6, 6, 20, PALETTE.gold);

  for (const [lx, lz] of [[A2 - 3, D2 + 3], [B2 + 3, D2 + 3], [A2 - 3, C2 - 3], [B2 + 3, C2 - 3]]) {
    g.box(lx - 1, FLOOR2_Y + 9, lz - 1, lx + 1, FLOOR2_Y + 9, lz + 1, PALETTE.iron, MAT_IRON);
    g.box(lx - 1, FLOOR2_Y + 10, lz - 1, lx + 1, FLOOR2_Y + 13, lz + 1, PALETTE.lamp, MAT_LAMP);
    g.box(lx - 1, FLOOR2_Y + 14, lz - 1, lx + 1, FLOOR2_Y + 15, lz + 1, PALETTE.iron, MAT_IRON);
  }

  // 4. Double-Eaved Steep Pyramidal Iron-Tile Watch Roof
  for (let dy = 0; dy <= 14; dy++) {
    const inset = Math.round(dy * 1.15);
    const gy = PLATE + dy;
    const col = dy % 4 === 0 ? paintIronTileDark : paintIronTile;
    g.box(A2 - 6 + inset, gy, C2 - 6 + inset, B2 + 6 - inset, gy, D2 + 6 - inset, col, MAT_TILE);
    if (dy > 1 && dy < 14) {
      const ix0 = A2 - 6 + inset + 4;
      const ix1 = B2 + 6 - inset - 4;
      const iz0 = C2 - 6 + inset + 4;
      const iz1 = D2 + 6 - inset - 4;
      if (ix0 <= ix1 && iz0 <= iz1) g.clearBox(ix0, gy, iz0, ix1, gy, iz1);
    }
  }
  const cupR = 32;
  g.box(MID_X - cupR, PLATE + 14, MID_Z - cupR, MID_X + cupR, PLATE + 26, MID_Z + cupR, paintDarkWoodXY, MAT_TIMBER);
  g.clearBox(MID_X - cupR + 4, PLATE + 15, MID_Z - cupR + 4, MID_X + cupR - 4, PLATE + 25, MID_Z + cupR - 4);
  for (const u of [-16, 0, 16]) {
    g.clearBox(MID_X + u - 4, PLATE + 17, MID_Z + cupR - 4, MID_X + u + 4, PLATE + 23, MID_Z + cupR + 1);
    g.clearBox(MID_X + u - 4, PLATE + 17, MID_Z - cupR - 1, MID_X + u + 4, PLATE + 23, MID_Z - cupR + 4);
    g.clearBox(MID_X - cupR - 1, PLATE + 17, MID_Z + u - 4, MID_X - cupR + 4, PLATE + 23, MID_Z + u + 4);
    g.clearBox(MID_X + cupR - 4, PLATE + 17, MID_Z + u - 4, MID_X + cupR + 1, PLATE + 23, MID_Z + u + 4);
  }
  const spireBase = PLATE + 27;
  const spireH = 38;
  for (let dy = 0; dy <= spireH; dy++) {
    const t = dy / spireH;
    const rx = Math.max(1, Math.round((cupR + 6) * (1 - t * 0.94)));
    const gy = spireBase + dy;
    const isBand = dy % 6 === 0;
    const col = isBand ? paintGoldMetal : (dy % 3 === 0 ? paintIronTileDark : paintIronTile);
    g.box(MID_X - rx, gy, MID_Z - rx, MID_X + rx, gy, MID_Z + rx, col, isBand ? MAT_BRASS : MAT_TILE);
    if (rx > 4) g.clearBox(MID_X - rx + 2, gy, MID_Z - rx + 2, MID_X + rx - 2, gy, MID_Z + rx - 2);
  }
  g.box(MID_X - 1, spireBase + spireH, MID_Z - 1, MID_X + 1, spireBase + spireH + 10, MID_Z + 1, paintGoldMetal, MAT_BRASS);
  g.box(MID_X - 6, spireBase + spireH + 5, MID_Z, MID_X + 6, spireBase + spireH + 6, MID_Z, paintIronMetal, MAT_IRON);

  // 5. True 2-Story Walkable Interior
  for (const cx of [A + 8, B - 8]) {
    for (const cz of [C + 8, D_WALL - 8]) {
      g.box(cx - 1, FLOOR1_Y + 1, cz - 1, cx + 1, PLATE - 2, cz + 1, paintDarkWoodXY, MAT_TIMBER);
    }
  }
  g.box(B - 18, FLOOR1_Y + 1, 74, B - 8, FLOOR1_Y + 8, 96, paintOakXZ, MAT_TIMBER);
  g.box(B - 16, FLOOR1_Y + 1, 44, B - 8, FLOOR1_Y + 18, 60, paintDarkWoodXY, MAT_TIMBER);
  g.box(46, FLOOR1_Y + 1, C + 8, 68, FLOOR1_Y + 8, C + 16, paintOakXZ, MAT_TIMBER);

  for (let step = 0; step < 27; step++) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = 42 + step * 2;
    if (sz <= 98 && sy <= FLOOR2_Y) {
      g.box(A + 8, FLOOR1_Y + 1, sz, A + 18, sy, sz + 1, paintOakXZ, MAT_TIMBER);
    }
  }
  g.clearBox(A + 8, FLOOR2_Y - 1, 72, A + 19, FLOOR2_Y + 1, 102);
  g.box(A + 20, FLOOR2_Y + 1, 72, A + 21, FLOOR2_Y + 10, 102, paintDarkWoodXY, MAT_TIMBER);

  g.box(MID_X - 8, FLOOR2_Y + 1, MID_Z - 8, MID_X + 8, FLOOR2_Y + 8, MID_Z + 8, paintDarkWoodXZ, MAT_TIMBER);
  g.box(MID_X - 6, FLOOR2_Y + 9, MID_Z - 6, MID_X + 6, FLOOR2_Y + 9, MID_Z + 6, paintTrimXZ, MAT_ASHLAR);
  g.box(B2 - 14, FLOOR2_Y + 1, MID_Z - 10, B2 - 8, FLOOR2_Y + 14, MID_Z + 10, paintDarkWoodXY, MAT_TIMBER);
  g.box(B2 - 13, FLOOR2_Y + 8, MID_Z - 6, B2 - 9, FLOOR2_Y + 12, MID_Z + 6, paintGoldMetal, MAT_BRASS);

  // Interior warm ceiling lamps on both stories
  g.box(MID_X, FLOOR2_Y - 10, MID_Z, MID_X, FLOOR2_Y - 2, MID_Z, PALETTE.iron, MAT_IRON);
  g.box(MID_X - 2, FLOOR2_Y - 12, MID_Z - 2, MID_X + 2, FLOOR2_Y - 10, MID_Z + 2, PALETTE.lamp, MAT_LAMP);
  g.box(MID_X, PLATE - 10, MID_Z, MID_X, PLATE - 2, MID_Z, PALETTE.iron, MAT_IRON);
  g.box(MID_X - 2, PLATE - 12, MID_Z - 2, MID_X + 2, PLATE - 10, MID_Z + 2, PALETTE.lamp, MAT_LAMP);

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
    : bannerRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        rotation: [0, b.rotY || 0, 0],
        tint: b.tint,
        kind: 'banner',
        pin: 'top',
        amplitude: 0.06,
        phase: +(idx * 0.65).toFixed(2),
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    bannerCount: bannerRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'fortified_watchtower_plinth_and_barricade_piers',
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
