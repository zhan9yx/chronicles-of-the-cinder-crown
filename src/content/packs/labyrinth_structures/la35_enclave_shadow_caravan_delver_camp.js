import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_lab_enclave_shadow_caravan_delver_camp';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = 0;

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
  stoneDeep: 0x3b3f47,
  stoneMid: 0x555b66,
  stoneLight: 0x737a87,
  stoneJoint: 0x2e3138,
  timberDark: 0x453224,
  timberMid: 0x694c35,
  timberWarm: 0x876445,
  slateRoof: 0x363d4a,
  canvasIndigo: 0x2c3c63,
  canvasAmber: 0xb87f35,
  indigoTrim: 0x3e548a,
  amberGold: 0xd99a38,
  ironDark: 0x2b2e33,
  ironSteel: 0x606773,
  ropeTan: 0xb89c6e,
  crateWood: 0x8c6844,
  parchment: 0xe3d7bc,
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

const P_STONE_DEEP_XY = paint('ashlar', PALETTE.stoneDeep, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.045, mortar: true });
const P_STONE_DEEP_ZY = paint('ashlar', PALETTE.stoneDeep, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.045, mortar: true });
const P_STONE_DEEP_XZ = paint('ashlar', PALETTE.stoneDeep, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.04, mortar: true });
const P_STONE_MID_XY = paint('ashlar', PALETTE.stoneMid, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.045, mortar: true });
const P_STONE_MID_ZY = paint('ashlar', PALETTE.stoneMid, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.045, mortar: true });
const P_STONE_MID_XZ = paint('ashlar', PALETTE.stoneMid, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.04, mortar: true });
const P_STONE_LIGHT_XY = paint('ashlar', PALETTE.stoneLight, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.04, mortar: true });
const P_STONE_LIGHT_ZY = paint('ashlar', PALETTE.stoneLight, { plane: 'zy', courseH: 6, blockD: 12, variance: 0.04, mortar: true });
const P_STONE_LIGHT_XZ = paint('ashlar', PALETTE.stoneLight, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.035, mortar: true });
const P_TIMBER_DARK_XY = paint('timber', PALETTE.timberDark, { plane: 'xy', plankW: 4, plankLen: 22, variance: 0.045, mortar: true });
const P_TIMBER_DARK_ZY = paint('timber', PALETTE.timberDark, { plane: 'zy', plankW: 4, plankLen: 22, variance: 0.045, mortar: true });
const P_TIMBER_DARK_XZ = paint('timber', PALETTE.timberDark, { plane: 'xz', plankW: 4, plankLen: 22, variance: 0.04, mortar: true });
const P_TIMBER_MID_XY = paint('timber', PALETTE.timberMid, { plane: 'xy', plankW: 4, plankLen: 22, variance: 0.045, mortar: true });
const P_TIMBER_MID_ZY = paint('timber', PALETTE.timberMid, { plane: 'zy', plankW: 4, plankLen: 22, variance: 0.045, mortar: true });
const P_TIMBER_MID_XZ = paint('timber', PALETTE.timberMid, { plane: 'xz', plankW: 4, plankLen: 22, variance: 0.04, mortar: true });
const P_TIMBER_WARM_XY = paint('timber', PALETTE.timberWarm, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.045, mortar: true });
const P_TIMBER_WARM_ZY = paint('timber', PALETTE.timberWarm, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.045, mortar: true });
const P_TIMBER_WARM_XZ = paint('timber', PALETTE.timberWarm, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.04, mortar: true });
const P_CRATE_XY = paint('timber', PALETTE.crateWood, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.045, mortar: true });
const P_CRATE_ZY = paint('timber', PALETTE.crateWood, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.045, mortar: true });
const P_CRATE_XZ = paint('timber', PALETTE.crateWood, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.04, mortar: true });
const P_SLATE_XZ = paint('tile', PALETTE.slateRoof, { plane: 'xz', courseH: 4, blockW: 8, variance: 0.045, mortar: true });
const P_SLATE_XY = paint('tile', PALETTE.slateRoof, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.045, mortar: true });
const P_CANVAS_INDIGO = paint('silk', PALETTE.canvasIndigo, { variance: 0.045 });
const P_PARCHMENT = paint('plaster', PALETTE.parchment, { variance: 0.035 });
const P_ROPE = paint('plaster', PALETTE.ropeTan, { variance: 0.04 });
const P_IRON_DARK = paint('metal', PALETTE.ironDark, { variance: 0.04 });
const P_IRON_STEEL = paint('metal', PALETTE.ironSteel, { variance: 0.04 });
const P_AMBER_GOLD = paint('metal', PALETTE.amberGold, { variance: 0.04 });

const BRUSH_STONE_DEEP = { xy: P_STONE_DEEP_XY, zy: P_STONE_DEEP_ZY, xz: P_STONE_DEEP_XZ };
const BRUSH_STONE_MID = { xy: P_STONE_MID_XY, zy: P_STONE_MID_ZY, xz: P_STONE_MID_XZ };
const BRUSH_STONE_LIGHT = { xy: P_STONE_LIGHT_XY, zy: P_STONE_LIGHT_ZY, xz: P_STONE_LIGHT_XZ };
const BRUSH_TIMBER_DARK = { xy: P_TIMBER_DARK_XY, zy: P_TIMBER_DARK_ZY, xz: P_TIMBER_DARK_XZ };
const BRUSH_TIMBER_MID = { xy: P_TIMBER_MID_XY, zy: P_TIMBER_MID_ZY, xz: P_TIMBER_MID_XZ };
const BRUSH_TIMBER_WARM = { xy: P_TIMBER_WARM_XY, zy: P_TIMBER_WARM_ZY, xz: P_TIMBER_WARM_XZ };
const BRUSH_CRATE = { xy: P_CRATE_XY, zy: P_CRATE_ZY, xz: P_CRATE_XZ };
const BRUSH_SLATE = { xy: P_SLATE_XY, zy: P_SLATE_XY, xz: P_SLATE_XZ };

function semanticWallFrame(g, face, plane, defaultMat = 'ashlar') {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function paintBox(g, x0, y0, z0, x1, y1, z1, brush, mat = 'ashlar', weatherPlinth = false) {
  const ax = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const ay = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const az = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  const resolvedMat = mat || 'ashlar';
  for (let y = ay; y <= by; y += 1) {
    const isTopBot = y === ay || y === by;
    for (let z = az; z <= bz; z += 1) {
      const isZFace = z === az || z === bz;
      for (let x = ax; x <= bx; x += 1) {
        const isXFace = x === ax || x === bx;
        const fn = (isTopBot && !isXFace && !isZFace)
          ? brush.xz
          : (isXFace && !isZFace)
            ? brush.zy
            : brush.xy;
        let col = fn(x, y, z);
        if (weatherPlinth && y <= FLOOR_Y + 8) {
          col = shadeColorHex(col, 0.86, -0.01);
        }
        g.set(x, y, z, col, resolvedMat);
      }
    }
  }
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
    g.box(centerU - halfW + 1, y0 + 1, plane - outDir * 2, centerU + halfW - 1, y1 - 1, plane - outDir * 2, PALETTE.lampAmber, 'emissive_rune');
    paintBox(g, centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 3, BRUSH_STONE_LIGHT, 'ashlar');
    paintBox(g, centerU - halfW - 3, y1 + 1, plane - 1, centerU + halfW + 3, y1 + 3, plane + outDir * 3, BRUSH_TIMBER_DARK, 'timber');
    paintBox(g, centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * 2, BRUSH_TIMBER_MID, 'timber');
    paintBox(g, centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * 2, BRUSH_TIMBER_MID, 'timber');
    // Iron security grille bars
    for (const bx of [centerU - 3, centerU, centerU + 3]) {
      g.box(bx, y0, plane, bx, y1, plane + outDir, P_IRON_DARK, 'iron');
    }
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, P_IRON_DARK, 'iron');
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
    g.box(plane - outDir * 2, y0 + 1, centerU - halfW + 1, plane - outDir * 2, y1 - 1, centerU + halfW - 1, PALETTE.lampAmber, 'emissive_rune');
    paintBox(g, plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * 3, y0 - 1, centerU + halfW + 2, BRUSH_STONE_LIGHT, 'ashlar');
    paintBox(g, plane - 1, y1 + 1, centerU - halfW - 3, plane + outDir * 3, y1 + 3, centerU + halfW + 3, BRUSH_TIMBER_DARK, 'timber');
    paintBox(g, plane - 1, y0, centerU - halfW - 2, plane + outDir * 2, y1, centerU - halfW, BRUSH_TIMBER_MID, 'timber');
    paintBox(g, plane - 1, y0, centerU + halfW, plane + outDir * 2, y1, centerU + halfW + 2, BRUSH_TIMBER_MID, 'timber');
    for (const bz of [centerU - 3, centerU, centerU + 3]) {
      g.box(plane, y0, bz, plane + outDir, y1, bz, P_IRON_DARK, 'iron');
    }
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, P_IRON_DARK, 'iron');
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
  g.box(cx, cy + 4, cz, cx, cy + 8, cz, P_IRON_DARK, 'iron');
  g.box(cx - 2, cy + 3, cz - 2, cx + 2, cy + 3, cz + 2, P_IRON_DARK, 'iron');
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, PALETTE.lampAmber, 'emissive_rune');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, P_AMBER_GOLD, 'brass');
}

export function build(id, ctx = {}) {
  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = semanticWallFrame(g, 'front', D_WALL, 'timber');
  const rearStamp = semanticWallFrame(g, 'rear', C, 'timber');
  const leftStamp = semanticWallFrame(g, 'left', A, 'timber');
  const rightStamp = semanticWallFrame(g, 'right', B, 'timber');
  const frontStoneStamp = semanticWallFrame(g, 'front', D_WALL, 'ashlar');
  const rearStoneStamp = semanticWallFrame(g, 'rear', C, 'ashlar');

  // 1. Grounded Dark-Gray Cut-Stone Camp Terrace Plinth, Entry Steps & Sentry Base (100% solid to gy = 0)
  paintBox(g, A - 4, 0, C - 4, B + 4, FLOOR_Y + 6, D_WALL + 4, BRUSH_STONE_DEEP, 'stone');
  for (let sy = 3; sy <= FLOOR_Y + 4; sy += 4) {
    paintBox(g, A - 5, sy, C - 5, B + 5, sy + 1, D_WALL + 5, sy % 8 === 3 ? BRUSH_STONE_MID : BRUSH_STONE_LIGHT, 'ashlar');
  }
  // Front broad cut-stone entry steps grounded to gy = 0
  for (let s = 0; s < 5; s++) {
    const sy = FLOOR_Y - 4 + s;
    const sz = D_WALL + 5 + (4 - s) * 2;
    paintBox(g, MID_X - 18, 0, sz, MID_X + 18, sy, sz + 1, s % 2 === 0 ? BRUSH_STONE_LIGHT : BRUSH_STONE_MID, 'ashlar');
  }
  // Front-left grounded stone sentry & check-in post base (gy = 0..FLOOR_Y + 18)
  paintBox(g, MID_X - 30, 0, D_WALL + 4, MID_X - 20, FLOOR_Y + 16, D_WALL + 13, BRUSH_STONE_MID, 'ashlar', true);
  paintBox(g, MID_X - 31, FLOOR_Y + 16, D_WALL + 3, MID_X - 19, FLOOR_Y + 18, D_WALL + 14, BRUSH_TIMBER_DARK, 'timber');

  // 2. Main 1-Story Low Stone Wall + Heavy Timber-Framed Underground Delver Camp Shell
  // Lower heavy cut-stone masonry wall (FLOOR_Y + 7..MID_Y - 2)
  paintBox(g, A, FLOOR_Y + 7, C, B, MID_Y - 2, C + 5, BRUSH_STONE_MID, 'ashlar', true);
  paintBox(g, A, FLOOR_Y + 7, D_WALL - 5, B, MID_Y - 2, D_WALL, BRUSH_STONE_MID, 'ashlar', true);
  paintBox(g, A, FLOOR_Y + 7, C, A + 5, MID_Y - 2, D_WALL, BRUSH_STONE_MID, 'ashlar', true);
  paintBox(g, B - 5, FLOOR_Y + 7, C, B, MID_Y - 2, D_WALL, BRUSH_STONE_MID, 'ashlar', true);
  // Upper dark heavy timber plank & indigo-panel camp walls (MID_Y - 1..PLATE)
  paintBox(g, A, MID_Y - 1, C, B, PLATE, C + 4, BRUSH_TIMBER_MID, 'timber');
  paintBox(g, A, MID_Y - 1, D_WALL - 4, B, PLATE, D_WALL, BRUSH_TIMBER_MID, 'timber');
  paintBox(g, A, MID_Y - 1, C, A + 4, PLATE, D_WALL, BRUSH_TIMBER_MID, 'timber');
  paintBox(g, B - 4, MID_Y - 1, C, B, PLATE, D_WALL, BRUSH_TIMBER_MID, 'timber');

  // Carve walkable interior hall & lay heavy dressed flagstone floor
  g.clearBox(A + 6, FLOOR_Y + 1, C + 6, B - 6, PLATE - 1, D_WALL - 6);
  paintBox(g, A + 5, FLOOR_Y, C + 5, B - 5, FLOOR_Y, D_WALL - 5, BRUSH_STONE_DEEP, 'ashlar');

  // Projecting iron-banded timber stringcourses & eave cornices on all 4 facades
  for (const [by, brush, fn, mat] of [
    [FLOOR_Y + 10, BRUSH_STONE_LIGHT, null, 'ashlar'],
    [MID_Y - 2, BRUSH_TIMBER_DARK, null, 'timber'],
    [MID_Y + 1, null, P_AMBER_GOLD, 'brass'],
    [PLATE - 4, BRUSH_TIMBER_DARK, null, 'timber'],
    [PLATE - 1, null, P_IRON_DARK, 'iron'],
  ]) {
    if (brush) {
      paintBox(g, A - 2, by, C - 2, B + 2, by + 1, C + 1, brush, mat);
      paintBox(g, A - 2, by, D_WALL - 1, B + 2, by + 1, D_WALL + 2, brush, mat);
      paintBox(g, A - 2, by, C - 2, A + 1, by + 1, D_WALL + 2, brush, mat);
      paintBox(g, B - 1, by, C - 2, B + 2, by + 1, D_WALL + 2, brush, mat);
    } else {
      g.box(A - 2, by, C - 2, B + 2, by + 1, C + 1, fn, mat);
      g.box(A - 2, by, D_WALL - 1, B + 2, by + 1, D_WALL + 2, fn, mat);
      g.box(A - 2, by, C - 2, A + 1, by + 1, D_WALL + 2, fn, mat);
      g.box(B - 1, by, C - 2, B + 2, by + 1, D_WALL + 2, fn, mat);
    }
  }

  // Heavy Stepped Stone & Timber Camp Buttress Piers + Eave Brackets on all 4 facades
  for (const px of [A + 4, 66, MID_X - 15, MID_X + 15, 134, B - 4]) {
    steppedPier(frontStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: P_TIMBER_DARK_XY,
      trim: P_AMBER_GOLD,
    });
    steppedPier(rearStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: P_TIMBER_DARK_XY,
      trim: P_AMBER_GOLD,
    });
    paintBox(g, px - 1, PLATE - 9, D_WALL + 1, px + 1, PLATE - 2, D_WALL + 4, BRUSH_TIMBER_WARM, 'timber');
    paintBox(g, px - 1, PLATE - 9, C - 4, px + 1, PLATE - 2, C - 1, BRUSH_TIMBER_WARM, 'timber');
  }
  for (const pz of [C + 4, 60, MID_Z, 120, D_WALL - 4]) {
    steppedPier(leftStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: P_TIMBER_DARK_ZY,
      trim: P_AMBER_GOLD,
    });
    steppedPier(rightStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: P_TIMBER_DARK_ZY,
      trim: P_AMBER_GOLD,
    });
    paintBox(g, A - 4, PLATE - 9, pz - 1, A - 1, PLATE - 2, pz + 1, BRUSH_TIMBER_WARM, 'timber');
    paintBox(g, B + 1, PLATE - 9, pz - 1, B + 4, PLATE - 2, pz + 1, BRUSH_TIMBER_WARM, 'timber');
  }

  // Exterior vertical iron-strapped timber ribs on all 4 facades (boosting relief)
  for (let rx = A + 14; rx <= B - 14; rx += 12) {
    paintBox(g, rx, FLOOR_Y + 12, C - 2, rx + 1, MID_Y - 3, C, BRUSH_STONE_LIGHT, 'ashlar');
    paintBox(g, rx, FLOOR_Y + 12, D_WALL, rx + 1, MID_Y - 3, D_WALL + 2, BRUSH_STONE_LIGHT, 'ashlar');
  }
  for (let rz = C + 14; rz <= D_WALL - 14; rz += 12) {
    paintBox(g, A - 2, FLOOR_Y + 12, rz, A, MID_Y - 3, rz + 1, BRUSH_STONE_LIGHT, 'ashlar');
    paintBox(g, B, FLOOR_Y + 12, rz, B + 2, MID_Y - 3, rz + 1, BRUSH_STONE_LIGHT, 'ashlar');
  }

  // 3. Open Walkable Front Caravan Arch Portal + Rear Tunnel Service Arch
  for (let dx = -11; dx <= 11; dx++) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 121 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, D_WALL - 6, MID_X + dx, FLOOR_Y + archH, D_WALL + 5);
  }
  archRing(frontStoneStamp, {
    center: MID_X,
    spring: FLOOR_Y + 26,
    radius: 11,
    thickness: 3,
    depth: 3,
    stone: P_STONE_LIGHT_XY,
    joint: P_STONE_DEEP_XY,
    key: P_AMBER_GOLD,
  });

  for (let dx = -9; dx <= 9; dx++) {
    const archH = 24 + Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, C - 5, MID_X + dx, FLOOR_Y + archH, C + 6);
  }
  archRing(rearStoneStamp, {
    center: MID_X,
    spring: FLOOR_Y + 24,
    radius: 9,
    thickness: 2,
    depth: 3,
    stone: P_STONE_LIGHT_XY,
    joint: P_STONE_DEEP_XY,
    key: P_AMBER_GOLD,
  });

  // 4. Left-Wing Grounded Expedition Freight-Crate Deck & Static Rope-Pulley Crane Jib (gy = 0)
  const dockX0 = A - 18;
  const dockX1 = A - 1;
  const dockZ0 = 64;
  const dockZ1 = 116;
  // Grounded stone piers & heavy plank freight deck
  paintBox(g, dockX0, 0, dockZ0, dockX1, FLOOR_Y + 4, dockZ1, BRUSH_STONE_DEEP, 'stone');
  paintBox(g, dockX0, FLOOR_Y + 4, dockZ0, dockX1, FLOOR_Y + 5, dockZ1, BRUSH_TIMBER_MID, 'timber');
  // Stacked iron-bound expedition supply crates & rope barrels on dock
  paintBox(g, dockX0 + 3, FLOOR_Y + 6, 70, dockX1 - 3, FLOOR_Y + 16, 84, BRUSH_CRATE, 'timber');
  paintBox(g, dockX0 + 4, FLOOR_Y + 17, 72, dockX1 - 4, FLOOR_Y + 24, 82, BRUSH_TIMBER_WARM, 'timber');
  paintBox(g, dockX0 + 4, FLOOR_Y + 6, 94, dockX1 - 3, FLOOR_Y + 15, 108, BRUSH_CRATE, 'timber');
  g.box(dockX0 + 3, FLOOR_Y + 10, 94, dockX1 - 2, FLOOR_Y + 11, 108, P_IRON_DARK, 'iron');
  // Static timber-and-iron rope pulley crane jib cantilevered from upper Left eave over freight deck
  paintBox(g, A - 16, PLATE - 6, MID_Z - 1, A + 2, PLATE - 3, MID_Z + 1, BRUSH_TIMBER_DARK, 'timber');
  for (let d = 0; d < 12; d++) {
    paintBox(g, A - 12 + d, PLATE - 18 + d, MID_Z - 1, A - 10 + d, PLATE - 16 + d, MID_Z + 1, BRUSH_TIMBER_DARK, 'timber');
  }
  // Static iron pulley wheel & taut hanging hoist rope
  g.box(A - 15, PLATE - 10, MID_Z - 2, A - 13, PLATE - 6, MID_Z + 2, P_IRON_STEEL, 'iron');
  g.box(A - 14, FLOOR_Y + 22, MID_Z, A - 14, PLATE - 10, MID_Z, P_ROPE, 'fabric');
  g.box(A - 15, FLOOR_Y + 19, MID_Z - 1, A - 13, FLOOR_Y + 22, MID_Z + 1, P_IRON_DARK, 'iron');

  // 5. East-Wall Delver Stone Warming Stove & Continuous Hollow Flue Chimney (gy = 0..150, NO flames/smoke!)
  paintBox(g, B - 14, 0, MID_Z - 11, B + 7, FLOOR_Y + 28, MID_Z + 11, BRUSH_STONE_DEEP, 'stone');
  paintBox(g, B - 12, FLOOR_Y + 29, MID_Z - 9, B + 6, FLOOR_Y + 42, MID_Z + 9, BRUSH_STONE_MID, 'ashlar');
  paintBox(g, B - 7, FLOOR_Y + 43, MID_Z - 7, B + 6, 148, MID_Z + 7, BRUSH_STONE_MID, 'ashlar');
  for (const bandY of [PLATE + 12, PLATE + 26, 144, 148]) {
    g.box(B - 8, bandY, MID_Z - 8, B + 7, bandY + 2, MID_Z + 8, P_IRON_DARK, 'iron');
  }
  // Clean EMPTY warming firebox opening westward + CONTINUOUS HOLLOW FLUE straight to open sky (y = 152)
  g.clearBox(B - 16, FLOOR_Y + 4, MID_Z - 6, B + 1, FLOOR_Y + 18, MID_Z + 6);
  g.clearBox(B - 3, FLOOR_Y + 18, MID_Z - 3, B + 2, 152, MID_Z + 3);
  paintBox(g, B - 16, FLOOR_Y + 19, MID_Z - 8, B - 13, FLOOR_Y + 21, MID_Z + 8, BRUSH_TIMBER_DARK, 'timber');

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
    const isTimberRib = dy === 0 || dy === 18 || dy >= roofPeakH - 2;
    const isCanvasBand = dy >= 12 && dy <= 26;
    if (isTimberRib) {
      paintBox(g, A - 6, gy, MID_Z - halfD, B + 6, gy, MID_Z + halfD, BRUSH_TIMBER_DARK, 'timber');
    } else if (isCanvasBand) {
      g.box(A - 6, gy, MID_Z - halfD, B + 6, gy, MID_Z + halfD, P_CANVAS_INDIGO, 'fabric');
    } else {
      paintBox(g, A - 6, gy, MID_Z - halfD, B + 6, gy, MID_Z + halfD, BRUSH_SLATE, 'tile');
    }
    if (halfD > 6 && dy < roofPeakH - 3) {
      g.clearBox(A + 4, gy, MID_Z - halfD + 4, B - 4, gy, MID_Z + halfD - 4);
    }
    const gableHalf = Math.max(0, halfD - 5);
    if (gableHalf > 0) {
      paintBox(g, A, gy, MID_Z - gableHalf, A + 4, gy, MID_Z + gableHalf, BRUSH_TIMBER_MID, 'timber');
      paintBox(g, B - 4, gy, MID_Z - gableHalf, B, gy, MID_Z + gableHalf, BRUSH_TIMBER_MID, 'timber');
      g.box(A - 2, gy, MID_Z - gableHalf - 2, A, gy, MID_Z - gableHalf, P_IRON_DARK, 'iron');
      g.box(A - 2, gy, MID_Z + gableHalf, A, gy, MID_Z + gableHalf + 2, P_IRON_DARK, 'iron');
      g.box(B, gy, MID_Z - gableHalf - 2, B + 2, gy, MID_Z - gableHalf, P_IRON_DARK, 'iron');
      g.box(B, gy, MID_Z + gableHalf, B + 2, gy, MID_Z + gableHalf + 2, P_IRON_DARK, 'iron');
    }
  }
  // Re-clear stove chimney hollow flue cleanly through roof slope to open sky!
  g.clearBox(B - 3, FLOOR_Y + 18, MID_Z - 3, B + 2, 152, MID_Z + 3);

  // 8. Deep-Indigo & Amber Shadow-Caravan Curtains, Awnings & Camp Pennants (pin='top')
  for (const [cx, cy, cz, cw, ch, tint] of [
    // Compact camp pennants placed on solid piers clear of windows and doorway
    [MID_X - 18, PLATE - 12, D_WALL + 4, 7, 15, 0xd99a38],
    [MID_X + 18, PLATE - 12, D_WALL + 4, 7, 15, 0xd99a38],
    [66, PLATE - 12, D_WALL + 4, 7, 14, 0x2c3c63],
    [134, PLATE - 12, D_WALL + 4, 7, 14, 0x2c3c63],
    [82, PLATE - 12, C - 4, 7, 14, 0xd99a38],
    [118, PLATE - 12, C - 4, 7, 14, 0xd99a38],
    [A - 4, PLATE - 12, MID_Z, 8, 14, 0xd99a38],
    [B + 4, PLATE - 12, 68, 7, 14, 0x2c3c63],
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
  paintBox(g, 114, FLOOR_Y + 1, 104, 148, FLOOR_Y + 11, 118, BRUSH_TIMBER_DARK, 'timber');
  paintBox(g, 113, FLOOR_Y + 12, 103, 149, FLOOR_Y + 13, 119, BRUSH_TIMBER_WARM, 'timber');
  g.box(122, FLOOR_Y + 14, 108, 134, FLOOR_Y + 15, 114, P_PARCHMENT, 'fabric');
  // West Expedition Gear Rack (pickaxes, climbing ropes & lanterns)
  paintBox(g, A + 8, FLOOR_Y + 1, 56, A + 16, FLOOR_Y + 22, 104, BRUSH_TIMBER_DARK, 'timber');
  for (const gz of [64, 78, 92]) {
    paintBox(g, A + 12, FLOOR_Y + 4, gz, A + 12, FLOOR_Y + 28, gz, BRUSH_TIMBER_WARM, 'timber');
    g.box(A + 10, FLOOR_Y + 26, gz - 3, A + 14, FLOOR_Y + 28, gz + 3, P_IRON_STEEL, 'iron');
  }
  // Central-West Delver Map & Briefing Table
  paintBox(g, 64, FLOOR_Y + 1, 78, 92, FLOOR_Y + 10, 98, BRUSH_TIMBER_MID, 'timber');
  g.box(67, FLOOR_Y + 11, 81, 89, FLOOR_Y + 12, 95, P_PARCHMENT, 'fabric');

  // Amber Delver Lanterns (emissive_rune) inside hall, at portal & under pulley jib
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
  handle.kineticParts = [];

  return shiftHandleY(handle, MIN_Y);
}
