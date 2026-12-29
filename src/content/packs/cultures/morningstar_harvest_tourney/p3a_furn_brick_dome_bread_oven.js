/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/p3a_furn_brick_dome_bread_oven.js
 * Phase 3 Wave P3A07 Mastercraft rework module:
 * `c4_ms_furn_brick_dome_bread_oven` (红砖拱顶柴火麦香烤面包炉 / Red-Brick Stepped-Vault Woodfired Bread Oven).
 *
 * Morningstar Harvest Tourney wood-fired artisan bakery oven grounded at y = 0:
 * - Fixes `missing_glow`: dense incandescent charcoal bed, glowing embers, and multi-tongued
 *   warm orange-gold woodfire inside the arched oven mouth and domed baking chamber
 *   (`emissive_lamp`, >= 2x2x2 thick at both LOD0 and LOD1 for vivid night illumination).
 * - Whitewashed masonry plinth with red-brick corner quoins, arched firewood niche stacked
 *   with split logs, projecting limestone baking shelf, stepped beehive red-brick dome,
 *   propped wrought-iron oven door, oak bread board with scored wheat loaves, baker's peel,
 *   and linen flour sack.
 * - Front-throat square red-brick chimney stack housing a true hollow unobstructed vertical
 *   flue (`interiorMeta.flueChannels`, `facilities.hearths` with `flueTopPos`).
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c4_ms_furn_brick_dome_bread_oven';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02;
const DIM_X = 116; // occupied x = 4..111 -> 108 voxels = 2.16m (cx = 58)
const DIM_Y = 132; // occupied y = 0..127 -> 128 voxels = 2.56m (minY = 0)
const DIM_Z = 96; // occupied z = 4..91 -> 88 voxels = 1.76m (cz = 48)

const CX = 58;
const CZ = 48;

const OCX = 48;
const OCZ = 42;
const FLUE_X0 = 44;
const FLUE_X1 = 52;
const FLUE_Z0 = 64;
const FLUE_Z1 = 70;
const FLUE_BOTTOM_V = 42;
const FLUE_TOP_V = 131;

export const facadePlan = Object.freeze({
  a: 4,
  b: 111,
  c: 4,
  d: 91,
  grade: 0,
  plate: 82,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const MAIN_FLUE_CHANNEL = Object.freeze({
  id: 'bread_oven_throat_chimney_flue',
  kind: 'front_throat_chimney_flue',
  x: r4(((FLUE_X0 + FLUE_X1) * 0.5 - CX) * VOXEL_SIZE),
  z: r4(((FLUE_Z0 + FLUE_Z1) * 0.5 - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(127 * VOXEL_SIZE),
  radius: r4(4.0 * VOXEL_SIZE),
  hearthBoundsVoxels: Object.freeze({ x0: 28, y0: 41, z0: 22, x1: 68, y1: 72, z1: 62 }),
  boundsVoxels: Object.freeze({
    x0: FLUE_X0,
    y0: FLUE_BOTTOM_V,
    z0: FLUE_Z0,
    x1: FLUE_X1,
    y1: FLUE_TOP_V,
    z1: FLUE_Z1,
  }),
  min: localPos(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0),
  max: localPos(FLUE_X1 + 1, 128, FLUE_Z1 + 1),
  hollow: true,
  openTop: true,
  unobstructed: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3(40 * VOXEL_SIZE),
    r3((128 - 40) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  flueChannels: Object.freeze([MAIN_FLUE_CHANNEL]),
  hasHollowChimneyFlue: true,
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'harvest_tourney_woodfired_bread_oven',
      kind: 'woodfired_bread_oven',
      bakingChamberCenter: localPos(OCX, 46, OCZ),
      hearthPos: localPos(OCX, 45, 56),
      ovenMouth: localPos(OCX, 48, 72),
      bakingShelf: localPos(OCX, 40, 74),
      flueChannelId: MAIN_FLUE_CHANNEL.id,
      flueTopPos: localPos(48, 127, 67),
      topOutlet: localPos(48, 127, 67),
      supportsBaking: true,
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'brick_dome_bread_oven_station',
      kind: 'station',
      domain: 'baking',
      socket: 'c4_ms_furn_brick_dome_bread_oven_sock_baker_peel_front',
      at: localPos(OCX, 40, 74),
    }),
    Object.freeze({
      id: 'brick_dome_bread_oven_light',
      kind: 'light',
      socket: 'c4_ms_furn_brick_dome_bread_oven_sock_baker_peel_front',
      at: localPos(OCX, 45, 56),
    }),
  ]),
});

export const ovenSpec = Object.freeze({
  id: ITEM_ID,
  kind: 'woodfired_bread_oven',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  flueCount: 1,
  hearthCount: 1,
  materials: Object.freeze([
    'whitewashed_masonry',
    'stepped_red_brick_vault',
    'limestone_baking_slab',
    'wrought_iron_and_oak',
    'emissive_lamp',
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '红砖拱顶柴火麦香烤面包炉',
  nameZh: '红砖拱顶柴火麦香烤面包炉',
  nameEn: 'Red-Brick Stepped-Vault Woodfired Bread Oven',
  lore: '晨星丰收庆典的白灰石基红砖阶梯穹顶柴火烤面包炉，拱形窑口内木炭余烬与暖橙火舌正旺，炉喉上方立真中空方砖烟囱，旁配麦香圆面包木案与面粉麻袋。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  polityId: 'kingdom_morningstar',
  grade: 0,
  footprintW: r3(108 * VOXEL_SIZE),
  footprintD: r3(88 * VOXEL_SIZE),
  totalHeightM: r3(128 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['morningstar', 'harvest_tourney', 'bakery', 'bread_oven', 'hearth', 'furnishing']),
});

function createScaledOps(g, step) {
  const s = (v, max) => Math.max(0, Math.min(max, Math.floor(v / step)));
  return {
    box(x0, y0, z0, x1, y1, z1, color, mat = 1) {
      g.box(
        s(Math.min(x0, x1), g.dimX - 1),
        s(Math.min(y0, y1), g.dimY - 1),
        s(Math.min(z0, z1), g.dimZ - 1),
        s(Math.max(x0, x1), g.dimX - 1),
        s(Math.max(y0, y1), g.dimY - 1),
        s(Math.max(z0, z1), g.dimZ - 1),
        color,
        mat,
      );
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      g.clearBox(
        s(Math.min(x0, x1), g.dimX - 1),
        s(Math.min(y0, y1), g.dimY - 1),
        s(Math.min(z0, z1), g.dimZ - 1),
        s(Math.max(x0, x1), g.dimX - 1),
        s(Math.max(y0, y1), g.dimY - 1),
        s(Math.max(z0, z1), g.dimZ - 1),
      );
    },
    set(x, y, z, color, mat = 1) {
      g.set(s(x, g.dimX - 1), s(y, g.dimY - 1), s(z, g.dimZ - 1), color, mat);
    },
  };
}

function coarsePaint(kind, base, block = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / block) * block, Math.floor(y / block) * block, Math.floor(z / block) * block);
}

function addCylinderRing(op, step, cx, cz, y0, y1, rOut, rIn, color, mat = 1) {
  const x0 = Math.max(0, Math.floor(cx - rOut));
  const x1 = Math.min(DIM_X - 1, Math.ceil(cx + rOut));
  const z0 = Math.max(0, Math.floor(cz - rOut));
  const z1 = Math.min(DIM_Z - 1, Math.ceil(cz + rOut));
  for (let y = y0; y <= y1; y += step) {
    for (let z = z0; z <= z1; z += step) {
      for (let x = x0; x <= x1; x += step) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= rOut && d >= rIn) {
          const col = typeof color === 'function' ? color(x, y, z) : color;
          op.box(x, y, z, x + step - 1, Math.min(y1, y + step - 1), z + step - 1, col, mat);
        }
      }
    }
  }
}

function addBreadLoaf(op, step, cx, baseY, cz, rx, ry, rz, P) {
  for (let y = 0; y <= ry; y += step) {
    const ny = y / Math.max(1, ry);
    const scale = Math.sqrt(Math.max(0, 1 - ny * ny * 0.92));
    for (let dz = -rz; dz <= rz; dz += step) {
      for (let dx = -rx; dx <= rx; dx += step) {
        const d = Math.hypot(dx / Math.max(1, rx), dz / Math.max(1, rz));
        if (d <= scale) {
          const isSlash = y >= ry - 1 && Math.abs(dx - dz) <= 1 && Math.abs(dx) <= rx - 2;
          const col = isSlash
            ? P.flourDust
            : y >= ry - 1
              ? P.crustDark
              : y >= 2
                ? P.crustGolden
                : P.crustBase;
          op.box(cx + dx, baseY + y, cz + dz, cx + dx + step - 1, baseY + y + step - 1, cz + dz + step - 1, col, isSlash ? 'sand' : 'thatch');
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const voxelSize = VOXEL_SIZE * step;
  const g = grid(Math.ceil(DIM_X / step), Math.ceil(DIM_Y / step), Math.ceil(DIM_Z / step), voxelSize);
  const op = createScaledOps(g, step);

  const bStep = step === 1 ? 4 : 2;
  const P = {
    yardDark: coarsePaint('ashlar', 0x52565c, step === 1 ? 6 : 3),
    yardPaver: coarsePaint('ashlar', 0x7a7e84, step === 1 ? 6 : 3),
    yardCap: 0x969a9f,
    plasterWarm: coarsePaint('plaster', 0xdfd6c5, step === 1 ? 6 : 3),
    plasterShade: 0xc8beaa,
    limestoneSlab: coarsePaint('ashlar', 0xbab4a6, bStep),
    limestoneEdge: 0x9c9689,
    brickDark: coarsePaint('tile', 0x763226, bStep),
    brickBody: coarsePaint('tile', 0x9c4534, bStep),
    brickBright: 0xb65640,
    fireclay: 0xcab592,
    sootDark: 0x26282c,
    ashPale: 0xa6a39b,
    charcoal: 0x1d1f23,
    ironDark: 0x252930,
    ironMid: 0x3d434d,
    brass: 0xc89a44,
    oakDark: coarsePaint('timber', 0x523620, bStep),
    oakMid: coarsePaint('timber', 0x7a5230, bStep),
    oakLight: 0xa3754a,
    peelWood: 0xc29864,
    logBark: 0x4f3522,
    logSplit: 0xb98d59,
    logEndgrain: 0xd4ae7c,
    crustBase: 0xa86b2d,
    crustGolden: 0xd6963e,
    crustDark: 0x8f4f1d,
    flourSackLight: 0xdfd8c8,
    flourSackMid: 0xc4baa6,
    flourDust: 0xf0ece2,
    hempRope: 0xb89660,
    emberDeep: 0xff440a,
    emberBright: 0xff7018,
    flameGold: 0xffb030,
  };

  // =========================================================================
  // 1. GROUNDED LIMESTONE YARD PLINTH (y = 0..4)
  // =========================================================================
  op.box(4, 0, 4, 111, 2, 91, P.yardDark, 'ashlar');
  op.box(6, 3, 6, 109, 4, 89, P.yardPaver, 'ashlar');
  op.box(4, 3, 4, 111, 3, 6, P.yardCap, 'ashlar');
  op.box(4, 3, 89, 111, 3, 91, P.yardCap, 'ashlar');

  // =========================================================================
  // 2. WHITEWASHED MASONRY PLINTH & ARCHED FIREWOOD NICHE (y = 5..36)
  // =========================================================================
  op.box(17, 5, 13, 79, 9, 71, P.yardDark, 'ashlar');
  op.box(18, 10, 14, 78, 36, 70, P.plasterWarm, 'plaster');
  for (const qx of [18, 74]) {
    for (const qz of [14, 66]) {
      for (let qy = 10; qy <= 34; qy += 6) {
        const w = qy % 12 === 10 ? 5 : 4;
        op.box(
          qx === 18 ? 17 : 79 - w,
          qy,
          qz === 14 ? 13 : 71 - w,
          qx === 18 ? 17 + w : 79,
          qy + 3,
          qz === 14 ? 13 + w : 71,
          P.brickBody,
          'tile',
        );
      }
    }
  }
  op.box(16, 34, 12, 80, 35, 73, P.brickDark, 'tile');
  op.box(15, 36, 12, 81, 36, 75, P.brickBody, 'tile');

  for (let x = 29; x <= 67; x += step) {
    const dx = x - OCX;
    const archTop = 20 + Math.round(Math.sqrt(Math.max(0, 361 - dx * dx)) * 0.52);
    op.clearBox(x, 6, 26, x + step - 1, archTop, 72);
    op.box(x, archTop + 1, 68, x + step - 1, archTop + 3, 72, Math.abs(dx) % 2 === 0 ? P.brickBright : P.brickDark, 'tile');
  }
  op.box(29, 6, 25, 67, 29, 26, P.plasterShade, 'plaster');

  for (let row = 0; row < 3; row += 1) {
    const ly = 6 + row * 5;
    const xStart = 32 + row * 2;
    const xEnd = 64 - row * 2;
    for (let lx = xStart; lx <= xEnd - 4; lx += 5) {
      op.box(lx, ly, 30, lx + 4, ly + 4, 65, P.logBark, 'timber');
      op.box(lx + 1, ly + 4, 31, lx + 3, ly + 4, 64, P.logSplit, 'timber');
      op.box(lx + 1, ly + 1, 65, lx + 3, ly + 3, 65, P.logEndgrain, 'endgrain');
    }
  }

  // =========================================================================
  // 3. DEEP STONE-SLAB BAKING SHELF & HEARTH DECK (y = 37..40)
  // =========================================================================
  op.box(14, 37, 12, 82, 39, 78, P.limestoneSlab, 'ashlar');
  op.box(14, 40, 12, 82, 40, 78, P.limestoneEdge, 'ashlar');
  op.box(16, 40, 14, 80, 40, 76, P.limestoneSlab, 'ashlar');

  // =========================================================================
  // 4. STEPPED BEEHIVE RED-BRICK DOME & HOLLOW BAKING CHAMBER (y = 41..84)
  // =========================================================================
  const tiers = [
    { y0: 41, y1: 44, rOut: 27.5, rIn: 21.0 },
    { y0: 45, y1: 48, rOut: 27.0, rIn: 20.6 },
    { y0: 49, y1: 52, rOut: 26.2, rIn: 19.8 },
    { y0: 53, y1: 56, rOut: 25.0, rIn: 18.6 },
    { y0: 57, y1: 60, rOut: 23.4, rIn: 17.0 },
    { y0: 61, y1: 64, rOut: 21.2, rIn: 14.8 },
    { y0: 65, y1: 68, rOut: 18.6, rIn: 12.2 },
    { y0: 69, y1: 72, rOut: 15.6, rIn: 9.2 },
    { y0: 73, y1: 76, rOut: 12.2, rIn: 5.8 },
    { y0: 77, y1: 80, rOut: 8.6, rIn: 0 },
    { y0: 81, y1: 84, rOut: 4.8, rIn: 0 },
  ];
  for (let i = 0; i < tiers.length; i += 1) {
    const t = tiers[i];
    const col = i % 3 === 0 ? P.brickDark : i % 3 === 1 ? P.brickBody : P.brickBright;
    addCylinderRing(op, step, OCX, OCZ, t.y0, t.y1, t.rOut, t.rIn, col, 'tile');
    if (lod === 0 && i % 2 === 0 && i < tiers.length - 1) {
      addCylinderRing(op, step, OCX, OCZ, t.y1, t.y1, t.rOut, t.rOut - 1.4, P.fireclay, 'stone');
    }
  }
  addCylinderRing(op, step, OCX, OCZ, 44, 45, 28.2, 27.0, P.ironDark, 'forged_metal');

  // Dressed firebrick baking hearth floor (y = 41)
  addCylinderRing(op, step, OCX, OCZ, 41, 41, 21.2, 0, P.fireclay, 'stone');
  addCylinderRing(op, step, OCX, OCZ - 10, 41, 41, 7.5, 0, P.ashPale, 'soil');

  // =========================================================================
  // 5. FRONT OVEN THROAT, GLOWING WOODFIRE HEARTH, IRON DOOR & CHIMNEY STACK
  // =========================================================================
  op.box(35, 41, 58, 61, 63, 74, P.brickBody, 'tile');
  op.box(34, 63, 57, 62, 65, 75, P.fireclay, 'stone');

  for (let x = 40; x <= 56; x += step) {
    const dx = x - OCX;
    const archTop = 49 + Math.round(Math.sqrt(Math.max(0, 64 - dx * dx)) * 0.9);
    op.clearBox(x, 41, 52, x + step - 1, archTop, 76);
    op.box(x, archTop + 1, 73, x + step - 1, archTop + 3, 75, Math.abs(dx) % 2 === 0 ? P.fireclay : P.brickBright, Math.abs(dx) % 2 === 0 ? 'stone' : 'tile');
  }
  op.box(40, 57, 62, 56, 61, 72, P.sootDark, 'soil');

  // =========================================================================
  // 5B. GLOWING CHARCOAL BED, EMBERS & WARM ORANGE FLAMES (`emissive_lamp`, >= 2x2x2 at LOD1)
  //     Sits inside baking chamber (z = 44..63) + front mouth threshold (z = 71..74),
  //     keeping the vertical flue shaft (z = 64..70) 100% unobstructed!
  // =========================================================================
  // Broad glowing charcoal & ember bed visible right through the arched oven mouth
  op.box(36, 41, 44, 60, 44, 63, P.emberDeep, 'emissive_lamp');
  op.box(39, 43, 47, 57, 46, 62, P.emberBright, 'emissive_lamp');
  op.box(43, 44, 50, 53, 48, 61, P.flameGold, 'emissive_lamp');

  // Charred firewood sticks resting across the ember bed
  op.box(37, 44, 52, 43, 46, 57, P.charcoal, 'soil');
  op.box(53, 44, 52, 59, 46, 57, P.charcoal, 'soil');

  // Central tall woodfire flame tongue (6x9x7 at LOD0 -> 3x5x4 at LOD1)
  op.box(45, 46, 52, 51, 52, 60, P.emberBright, 'emissive_lamp');
  op.box(46, 48, 54, 50, 54, 58, P.flameGold, 'emissive_lamp');

  // West & East flanking flame tongues inside dome mouth
  op.box(40, 45, 53, 44, 50, 60, P.emberDeep, 'emissive_lamp');
  op.box(41, 47, 55, 43, 51, 58, P.emberBright, 'emissive_lamp');
  op.box(52, 45, 53, 56, 50, 60, P.emberDeep, 'emissive_lamp');
  op.box(53, 47, 55, 55, 51, 58, P.emberBright, 'emissive_lamp');

  // Warm glowing ember strip on front mouth threshold (z = 71..74, forward of flue z = 64..70)
  op.box(42, 41, 71, 54, 42, 74, P.emberDeep, 'emissive_lamp');
  op.box(44, 41, 71, 52, 43, 73, P.emberBright, 'emissive_lamp');

  // Propped Wrought-Iron Oven Door resting on west shelf
  for (let dx = -6; dx <= 6; dx += step) {
    const topY = 50 + Math.round(Math.sqrt(Math.max(0, 36 - dx * dx)) * 0.85);
    op.box(27 + dx, 41, 71, 27 + dx + step - 1, topY, 72, P.ironDark, 'forged_metal');
  }
  op.box(22, 44, 72, 32, 45, 73, P.ironMid, 'forged_metal');
  op.box(22, 50, 72, 32, 51, 73, P.ironMid, 'forged_metal');
  op.box(25, 46, 73, 29, 48, 74, P.brass, 'forged_metal');
  op.box(24, 47, 74, 30, 48, 76, P.oakLight, 'timber');

  // Front-Throat Square Red-Brick Chimney Stack (y = 64..127)
  op.box(40, 64, 60, 56, 119, 74, P.brickBody, 'tile');
  for (let cy = 68; cy <= 116; cy += 8) {
    op.box(39, cy, 59, 57, cy + 1, 75, P.brickDark, 'tile');
  }
  op.box(39, 92, 59, 57, 94, 75, P.ironDark, 'forged_metal');
  op.box(38, 120, 58, 58, 122, 76, P.brickBright, 'tile');
  op.box(39, 123, 59, 57, 125, 75, P.fireclay, 'stone');
  op.box(41, 126, 61, 55, 127, 73, P.brickDark, 'tile');

  // =========================================================================
  // 6. SIDE BREAD BOARD, GOLDEN WHEAT LOAVES, BAKER'S PEEL & FLOUR SACK
  // =========================================================================
  for (const lx of [85, 105]) {
    for (const lz of [46, 77]) {
      op.box(lx, 5, lz, lx + 2, 35, lz + 2, P.oakDark, 'timber');
    }
  }
  op.box(85, 14, 46, 107, 15, 79, P.oakMid, 'timber');
  op.box(82, 36, 43, 109, 38, 81, P.oakLight, 'timber');
  op.box(86, 38, 48, 104, 38, 74, P.flourDust, 'sand');

  addBreadLoaf(op, step, 92, 39, 53, 6, 5, 6, P);
  addBreadLoaf(op, step, 101, 39, 64, 5, 5, 7, P);
  addBreadLoaf(op, step, 90, 39, 71, 6, 5, 5, P);

  const scalePt = ([x, y, z]) => [Math.floor(x / step), Math.floor(y / step), Math.floor(z / step)];
  op.box(82, 5, 82, 89, 20, 84, P.peelWood, 'timber');
  op.box(83, 5, 81, 88, 18, 84, P.oakLight, 'timber');
  strand(g, [[85, 20, 83], [80, 52, 79], [77, 85, 75]].map(scalePt), P.peelWood, Math.max(0.6, 1.1 / step), 'timber');

  addCylinderRing(op, step, 95, 27, 4, 4, 12.0, 0, P.flourDust, 'sand');
  for (let y = 5; y <= 27; y += step) {
    const t = (y - 5) / 22;
    const rad = 8.4 * Math.sin(t * Math.PI * 0.78 + 0.35) + 1.8;
    addCylinderRing(op, step, 95, 27, y, Math.min(27, y + step - 1), rad, 0, y % 5 === 0 ? P.flourSackMid : P.flourSackLight, 'fabric');
  }
  addCylinderRing(op, step, 95, 27, 25, 26, 5.4, 0, P.hempRope, 'fabric');
  addCylinderRing(op, step, 95, 27, 27, 29, 6.4, 4.2, P.flourSackLight, 'fabric');
  addCylinderRing(op, step, 95, 27, 27, 29, 4.0, 0, P.flourDust, 'sand');
  strand(g, [[95, 28, 27], [100, 34, 24]].map(scalePt), P.oakLight, Math.max(0.5, 0.9 / step), 'timber');

  // =========================================================================
  // 7. FINAL SAFETY PASS: CARVE TRUE HOLLOW UNOBSTRUCTED VERTICAL CHIMNEY FLUE
  // =========================================================================
  op.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V, FLUE_Z1);

  return finish(ITEM_ID, g, { ...ctx, lodLevel: 0, lod: 0, lodStep: 1 }, {
    spec,
    ovenSpec,
    facadePlan,
    interiorMeta,
    facilities,
    kineticParts,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  ITEM_ID,
  entryId,
  facadePlan,
  interiorMeta,
  facilities,
  kineticParts,
  ovenSpec,
  spec,
  build,
});
