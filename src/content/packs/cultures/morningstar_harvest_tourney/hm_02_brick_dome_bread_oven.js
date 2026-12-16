/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/hm_02_brick_dome_bread_oven.js
 * Skill 15 Mastercraft Hearth & Metallurgy module (HM-02 Seat 8):
 * `c4_ms_furn_brick_dome_bread_oven` (红砖拱顶柴火麦香烤面包炉 / Red-Brick Stepped-Vault Woodfired Bread Oven).
 *
 * Morningstar Harvest Tourney wood-fired artisan bakery oven:
 * - Grounded limestone yard plinth at y = 0 supporting a whitewashed masonry base with
 *   red-brick corner quoins and an arched under-hearth firewood storage niche stacked with split logs.
 * - Deep projecting stone-slab baking shelf beneath a stepped beehive red-brick vault dome
 *   with a hollow baking chamber (clean ash sweep, zero baked fire or smoke voxels) and a
 *   propped wrought-iron oven door with turned wooden handle.
 * - Front-throat square red-brick chimney stack housing a TRUE hollow unobstructed vertical
 *   chimney flue from the oven throat through the open crown (`interiorMeta.flueChannels`).
 * - Flanking oak bread board topped with crusty golden scored wheat loaves, long wooden
 *   baker's peel leaning beside the board, and a flour-dusted linen flour sack.
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c4_ms_furn_brick_dome_bread_oven';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // <= 0.02m furnishings_and_interiors standard
const DIM_X = 116; // 2.32m
const DIM_Y = 132; // 2.64m
const DIM_Z = 96; // 1.92m

const CX = 58;
const CZ = 48;

// Beehive dome center and front-throat square brick chimney flue coordinates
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

// Footprint spans x = 4..111 (cx = 58), z = 4..91 (cz = 48), y = 0..127 (minY = 0)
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
      ovenMouth: localPos(OCX, 48, 72),
      bakingShelf: localPos(OCX, 40, 74),
      flueChannelId: MAIN_FLUE_CHANNEL.id,
      topOutlet: localPos(48, 127, 67),
      supportsBaking: true,
      liveShaderFire: true,
      liveShaderSmoke: true,
      bakedFireVoxels: false,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  seat: 'HM-02-S8',
  kind: 'woodfired_bread_oven',
  nameZh: '红砖拱顶柴火麦香烤面包炉',
  nameEn: 'Red-Brick Stepped-Vault Woodfired Bread Oven',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  flueCount: 1,
  hearthCount: 1,
  bakedFireOrSmoke: false,
  materials: Object.freeze([
    'whitewashed_masonry',
    'stepped_red_brick_vault',
    'limestone_baking_slab',
    'wrought_iron_and_oak',
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '红砖拱顶柴火麦香烤面包炉',
  nameZh: '红砖拱顶柴火麦香烤面包炉',
  nameEn: 'Red-Brick Stepped-Vault Woodfired Bread Oven',
  lore: '晨星丰收庆典的白灰石基红砖阶梯穹顶柴火烤面包炉，底设拱形储柴洞，上承厚青石烤台、蜂巢阶梯红砖炉穹与带木柄锻铁炉门，炉喉上方立真中空方砖烟囱，旁配金黄麦香圆面包木案、长柄木烤铲与面粉麻袋。',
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addCylinderRing(g, cx, cz, y0, y1, rOut, rIn, color, mat = 1) {
  const x0 = Math.max(0, Math.floor(cx - rOut));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rOut));
  const z0 = Math.max(0, Math.floor(cz - rOut));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rOut));
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= rOut && d >= rIn) {
          g.set(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);
        }
      }
    }
  }
}

function addBreadLoaf(g, cx, baseY, cz, rx, ry, rz, P) {
  for (let y = 0; y <= ry; y += 1) {
    const ny = y / Math.max(1, ry);
    const scale = Math.sqrt(Math.max(0, 1 - ny * ny * 0.92));
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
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
          g.set(Math.round(cx + dx), baseY + y, Math.round(cz + dz), col, 1);
        }
      }
    }
  }
}

export function buildHm02BrickDomeBreadOven(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    yardDark: coarsePaint('ashlar', 0x52565c, 6),
    yardPaver: coarsePaint('ashlar', 0x7a7e84, 6),
    yardTrim: 0x969a9f,
    plasterWarm: coarsePaint('plaster', 0xdfd6c5, 6),
    plasterShade: 0xc8beaa,
    limestoneSlab: coarsePaint('ashlar', 0xbab4a6, 4),
    limestoneEdge: 0x9c9689,
    brickDark: coarsePaint('ashlar', 0x763226, 4),
    brickBody: coarsePaint('ashlar', 0x9c4534, 4),
    brickBright: 0xb65640,
    fireclay: 0xcab592,
    sootDark: 0x26282c,
    ashPale: 0xa6a39b,
    charcoal: 0x1d1f23,
    ironDark: 0x252930,
    ironMid: 0x3d434d,
    brass: 0xc89a44,
    oakDark: coarsePaint('timber', 0x523620, 4),
    oakMid: coarsePaint('timber', 0x7a5230, 4),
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
  };

  // =========================================================================
  // 1. GROUNDED LIMESTONE YARD PLINTH (y = 0..4)
  // =========================================================================
  clampBox(g, 4, 0, 4, 111, 2, 91, P.yardDark);
  clampBox(g, 6, 3, 6, 109, 4, 89, P.yardPaver);
  clampBox(g, 4, 3, 4, 111, 3, 6, P.yardTrim);
  clampBox(g, 4, 3, 89, 111, 3, 91, P.yardTrim);

  // =========================================================================
  // 2. WHITEWASHED MASONRY PLINTH & ARCHED FIREWOOD NICHE (y = 5..36)
  // =========================================================================
  // Lower stone splash course (y = 5..9)
  clampBox(g, 17, 5, 13, 79, 9, 71, P.yardDark);
  // Whitewashed masonry plinth body (x = 18..78, z = 14..70, y = 10..36)
  clampBox(g, 18, 10, 14, 78, 36, 70, P.plasterWarm);
  // Rustic red-brick corner quoins on all four corners
  for (const qx of [18, 74]) {
    for (const qz of [14, 66]) {
      for (let qy = 10; qy <= 34; qy += 6) {
        const w = (qy % 12 === 10) ? 5 : 4;
        clampBox(g, qx === 18 ? 17 : 79 - w, qy, qz === 14 ? 13 : 71 - w, qx === 18 ? 17 + w : 79, qy + 3, qz === 14 ? 13 + w : 71, P.brickBody);
      }
    }
  }
  // Brick corbel courses supporting the projecting stone baking slab (y = 34..36)
  clampBox(g, 16, 34, 12, 80, 35, 73, P.brickDark);
  clampBox(g, 15, 36, 12, 81, 36, 75, P.brickBody);

  // Arched Under-Hearth Firewood Storage Niche (South face, x = 28..68, y = 6..30, z = 24..72)
  for (let x = 29; x <= 67; x += 1) {
    const dx = x - OCX;
    const archTop = 20 + Math.round(Math.sqrt(Math.max(0, 361 - dx * dx)) * 0.52);
    g.clearBox(x, 6, 26, x, archTop, 72);
    // Projecting red-brick arch voussoirs along the south face
    clampBox(g, x, archTop + 1, 68, x, archTop + 3, 72, Math.abs(dx) % 2 === 0 ? P.brickBright : P.brickDark);
  }
  // Dark shadowed masonry back wall inside wood niche
  clampBox(g, 29, 6, 25, 67, 29, 26, P.plasterShade);

  // Stacked seasoned firewood logs neatly filling the lower arched storage niche (y = 6..20)
  for (let row = 0; row < 3; row += 1) {
    const ly = 6 + row * 5;
    const xStart = 32 + row * 2;
    const xEnd = 64 - row * 2;
    for (let lx = xStart; lx <= xEnd - 4; lx += 5) {
      clampBox(g, lx, ly, 30, lx + 4, ly + 4, 65, P.logBark);
      clampBox(g, lx + 1, ly + 4, 31, lx + 3, ly + 4, 64, P.logSplit);
      clampBox(g, lx + 1, ly + 1, 65, lx + 3, ly + 3, 65, P.logEndgrain);
    }
  }

  // =========================================================================
  // 3. DEEP STONE-SLAB BAKING SHELF & HEARTH DECK (y = 37..40)
  // =========================================================================
  clampBox(g, 14, 37, 12, 82, 39, 78, P.limestoneSlab);
  clampBox(g, 14, 40, 12, 82, 40, 78, P.limestoneEdge);
  clampBox(g, 16, 40, 14, 80, 40, 76, P.limestoneSlab);

  // =========================================================================
  // 4. STEPPED BEEHIVE RED-BRICK DOME & HOLLOW BAKING CHAMBER (y = 41..84)
  // =========================================================================
  // Stepped beehive dome: 11 distinct stepped brick tiers (each 4 voxels high)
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
    addCylinderRing(g, OCX, OCZ, t.y0, t.y1, t.rOut, t.rIn, col);
    // Subtle fireclay mortar step trim at top edge of alternating courses
    if (i % 2 === 0 && i < tiers.length - 1) {
      addCylinderRing(g, OCX, OCZ, t.y1, t.y1, t.rOut, t.rOut - 1.4, P.fireclay);
    }
  }
  // Wrought-iron compression tension band around dome springline (y = 44..45)
  addCylinderRing(g, OCX, OCZ, 44, 45, 28.2, 27.0, P.ironDark, 'forged_metal');

  // Dressed firebrick baking hearth floor (y = 41) with unlit pale ash sweep & rear charcoal (ZERO fire/smoke!)
  addCylinderRing(g, OCX, OCZ, 41, 41, 21.2, 0, P.fireclay);
  addCylinderRing(g, OCX, OCZ - 10, 41, 41, 7.5, 0, P.ashPale);
  clampBox(g, OCX - 4, 42, OCZ - 15, OCX + 4, 42, OCZ - 11, P.charcoal);

  // =========================================================================
  // 5. FRONT OVEN THROAT, WROUGHT-IRON OVEN DOOR & SQUARE BRICK CHIMNEY STACK
  // =========================================================================
  // Projecting vaulted red-brick front throat housing (x = 35..61, z = 58..74, y = 41..64)
  clampBox(g, 35, 41, 58, 61, 63, 74, P.brickBody);
  clampBox(g, 34, 63, 57, 62, 65, 75, P.fireclay);

  // Hollow semicircular arched oven mouth opening into baking dome (x = 40..56, y = 41..56, z = 52..75)
  for (let x = 40; x <= 56; x += 1) {
    const dx = x - OCX;
    const archTop = 49 + Math.round(Math.sqrt(Math.max(0, 64 - dx * dx)) * 0.9);
    g.clearBox(x, 41, 52, x, archTop, 76);
    // Double-course fireclay & red-brick voussoir arch ring on front mouth face
    clampBox(g, x, archTop + 1, 73, x, archTop + 3, 75, Math.abs(dx) % 2 === 0 ? P.fireclay : P.brickBright);
  }
  // Soot-darkened inner throat soffit above the mouth
  clampBox(g, 40, 57, 62, 56, 61, 72, P.sootDark);

  // Propped Wrought-Iron Oven Door with Turned Wooden Handle resting on west shelf (x = 20..34, y = 41..56, z = 69..73)
  for (let dx = -6; dx <= 6; dx += 1) {
    const topY = 50 + Math.round(Math.sqrt(Math.max(0, 36 - dx * dx)) * 0.85);
    clampBox(g, 27 + dx, 41, 71, 27 + dx, topY, 72, P.ironDark, 'forged_metal');
  }
  // Riveted iron cross-straps, draft damper & turned wooden handle on door face
  clampBox(g, 22, 44, 72, 32, 45, 73, P.ironMid, 'forged_metal');
  clampBox(g, 22, 50, 72, 32, 51, 73, P.ironMid, 'forged_metal');
  clampBox(g, 25, 46, 73, 29, 48, 74, P.brass, 'forged_metal');
  clampBox(g, 24, 47, 74, 30, 48, 76, P.oakLight);

  // Front-Throat Square Red-Brick Chimney Stack rising from y = 64 to y = 127 (x = 40..56, z = 60..74)
  clampBox(g, 40, 64, 60, 56, 119, 74, P.brickBody);
  // Subtle brick quoined vertical ribs & iron chimney brace collar at y = 92..94
  for (let cy = 68; cy <= 116; cy += 8) {
    clampBox(g, 39, cy, 59, 57, cy + 1, 75, P.brickDark);
  }
  clampBox(g, 39, 92, 59, 57, 94, 75, P.ironDark, 'forged_metal');
  // Corbelled brick chimney crown & open terracotta flue collar (y = 120..127)
  clampBox(g, 38, 120, 58, 58, 122, 76, P.brickBright);
  clampBox(g, 39, 123, 59, 57, 125, 75, P.fireclay);
  clampBox(g, 41, 126, 61, 55, 127, 73, P.brickDark);

  // =========================================================================
  // 6. SIDE BREAD BOARD, GOLDEN WHEAT LOAVES, BAKER'S PEEL & FLOUR SACK
  // =========================================================================
  // Oak Side Bread Board Table (x = 83..108, z = 44..80, y = 5..38)
  for (const lx of [85, 105]) {
    for (const lz of [46, 77]) {
      clampBox(g, lx, 5, lz, lx + 2, 35, lz + 2, P.oakDark);
    }
  }
  // Lower wooden utility shelf & cross stretchers
  clampBox(g, 85, 14, 46, 107, 15, 79, P.oakMid);
  // Thick oak bread cooling & scoring board top (y = 36..38) with light flour dusting
  clampBox(g, 82, 36, 43, 109, 38, 81, P.oakLight);
  clampBox(g, 86, 38, 48, 104, 38, 74, P.flourDust);

  // Three Crusty Golden Scored Harvest Wheat Loaves on the Side Board (y = 39..45)
  addBreadLoaf(g, 92, 39, 53, 6, 5, 6, P); // Round country boule
  addBreadLoaf(g, 101, 39, 64, 5, 5, 7, P); // Oval harvest batard
  addBreadLoaf(g, 90, 39, 71, 6, 5, 5, P); // Round crusty wheat loaf

  // Long Wooden Baker's Peel leaning beside the bread board & hearth shelf (x = 81..90, z = 79..87, y = 5..86)
  // Broad flat wooden paddle blade at base (y = 5..21)
  clampBox(g, 82, 5, 82, 89, 20, 84, P.peelWood);
  clampBox(g, 83, 5, 81, 88, 18, 84, P.oakLight);
  // Long slender turned wooden peel handle rising from blade up to y = 85
  strand(g, [[85, 20, 83], [80, 52, 79], [77, 85, 75]], P.peelWood, 1.1);

  // Plump Linen Flour Sack on North-East Plinth (x = 84..106, z = 16..38, y = 5..30)
  // Spilled white wheat flour dusting around the base
  addCylinderRing(g, 95, 27, 4, 4, 12.0, 0, P.flourDust);
  for (let y = 5; y <= 27; y += 1) {
    const t = (y - 5) / 22;
    const rad = 8.4 * Math.sin(t * Math.PI * 0.78 + 0.35) + 1.8;
    addCylinderRing(g, 95, 27, y, y, rad, 0, y % 5 === 0 ? P.flourSackMid : P.flourSackLight);
  }
  // Hemp tie-cord, rolled open flour mouth & white flour mound
  addCylinderRing(g, 95, 27, 25, 26, 5.4, 0, P.hempRope);
  addCylinderRing(g, 95, 27, 27, 29, 6.4, 4.2, P.flourSackLight);
  addCylinderRing(g, 95, 27, 27, 29, 4.0, 0, P.flourDust);
  // Small wooden flour scoop handle protruding from the open flour sack
  strand(g, [[95, 28, 27], [100, 34, 24]], P.oakLight, 0.9);

  // =========================================================================
  // 7. FINAL SAFETY PASS: CARVE TRUE HOLLOW UNOBSTRUCTED VERTICAL CHIMNEY FLUE
  // =========================================================================
  // Unobstructed hollow flue rising straight from the open oven throat (y = 42) through stack crown (y = 131)
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V, FLUE_Z1);

  return finish(ITEM_ID, g, options, {
    spec,
    atomicSpec,
    facadePlan,
    interiorMeta,
    facilities,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default buildHm02BrickDomeBreadOven;

export const build = buildHm02BrickDomeBreadOven;
