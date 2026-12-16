/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/hm_03_hearthside_bookcase.js
 * Skill 15 Mastercraft Hearth & Metallurgy module (HM-03 Seat 3):
 * `c6_home_hearthside_bookcase` (壁炉书架 / Cozy Brick Fireplace and Flanking Oak Bookcase Wall).
 *
 * Cozy homestead hearthside library wall unit:
 * - Grounded slate hearth apron and oak base plinth at y = 0.
 * - Central warm-brick fireplace with cambered fireclay arch, wrought-iron log grate with
 *   unlit split oak logs (zero baked fire or smoke voxels), honey-oak corbelled mantel,
 *   framed miniature pastoral landscape painting, and a tapered brick chimney breast housing
 *   a TRUE hollow unobstructed vertical chimney flue (`interiorMeta.flueChannels`).
 * - Symmetrical built-in floor-to-ceiling honey-oak bookcases with panelled lower cupboards,
 *   molded crown cornice, packed leather-bound books in varied spines, brass bookends,
 *   delicate porcelain teacups, and potted trailing ivy.
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c6_home_hearthside_bookcase';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // <= 0.02m furnishings_and_interiors standard
const DIM_X = 160; // 3.20m wide built-in wall
const DIM_Y = 128; // 2.56m floor-to-ceiling height
const DIM_Z = 56; // 1.12m depth including slate hearth apron

const CX = 80;
const CZ = 28;

// Central brick chimney breast unobstructed vertical flue coordinates
const FLUE_X0 = 75;
const FLUE_X1 = 85;
const FLUE_Z0 = 15;
const FLUE_Z1 = 23;
const FLUE_BOTTOM_V = 28;
const FLUE_TOP_V = 127;

export const facadePlan = Object.freeze({
  a: 4,
  b: 155,
  c: 4,
  d: 51,
  grade: 0,
  plate: 114,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Footprint spans x = 4..155 (cx = 80), z = 4..51 (cz = 28), y = 0..123 (minY = 0)
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const MAIN_FLUE_CHANNEL = Object.freeze({
  id: 'hearthside_fireplace_chimney_flue',
  kind: 'chimney_flue',
  x: r4(((FLUE_X0 + FLUE_X1) * 0.5 - CX) * VOXEL_SIZE),
  z: r4(((FLUE_Z0 + FLUE_Z1) * 0.5 - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(123 * VOXEL_SIZE),
  radius: r4(4.5 * VOXEL_SIZE),
  hearthBoundsVoxels: Object.freeze({ x0: 66, y0: 5, z0: 14, x1: 94, y1: 39, z1: 35 }),
  boundsVoxels: Object.freeze({
    x0: FLUE_X0,
    y0: FLUE_BOTTOM_V,
    z0: FLUE_Z0,
    x1: FLUE_X1,
    y1: FLUE_TOP_V,
    z1: FLUE_Z1,
  }),
  min: localPos(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0),
  max: localPos(FLUE_X1 + 1, 124, FLUE_Z1 + 1),
  hollow: true,
  openTop: true,
  unobstructed: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(124 * VOXEL_SIZE)]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  flueChannels: Object.freeze([MAIN_FLUE_CHANNEL]),
  hasHollowChimneyFlue: true,
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'homestead_library_brick_fireplace',
      kind: 'interior_brick_fireplace',
      fireboxCenter: localPos(CX, 14, 24),
      grateCenter: localPos(CX, 9, 25),
      mantelCenter: localPos(CX, 57, 36),
      flueChannelId: MAIN_FLUE_CHANNEL.id,
      topOutlet: localPos(CX, 123, 19),
      liveShaderFire: true,
      liveShaderSmoke: true,
      bakedFireVoxels: false,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  seat: 'HM-03-S3',
  kind: 'fireplace_bookcase_wall',
  nameZh: '壁炉书架',
  nameEn: 'Cozy Brick Fireplace and Flanking Oak Bookcase Wall',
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
    'warm_hearth_brick',
    'honey_oak_cabinetry',
    'slate_hearth_apron',
    'wrought_iron_and_brass',
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '壁炉书架',
  nameZh: '壁炉书架',
  nameEn: 'Cozy Brick Fireplace and Flanking Oak Bookcase Wall',
  lore: '温馨农庄起居室的中央暖红砖壁炉与两侧对称通顶蜂蜜橡木书架墙，书格满排各色精装皮面藏书、黄铜书立、白瓷茶杯与垂蔓常春藤，厚橡木壁炉架上悬镶框微缩风景画，下铺青板炉坪与锻铁柴架，中空砖烟道直通炉顶。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  polityId: 'isekai_homestead',
  grade: 0,
  footprintW: r3(152 * VOXEL_SIZE),
  footprintD: r3(48 * VOXEL_SIZE),
  totalHeightM: r3(124 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['homestead', 'fireplace', 'bookcase', 'library', 'hearth', 'furnishing']),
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

function addBookRow(g, xStart, xEnd, shelfY, zBack, zFront, P, seed, leaveRightGap = 0) {
  const spines = [
    P.bookBurgundy,
    P.bookForest,
    P.bookNavy,
    P.bookOchre,
    P.bookPlum,
    P.bookParchment,
    P.bookRusset,
    P.bookTeal,
  ];
  let x = xStart;
  let idx = seed;
  const limit = xEnd - leaveRightGap;
  while (x + 2 <= limit) {
    const thick = (idx % 3 === 0) ? 3 : 2;
    if (x + thick - 1 > limit) break;
    const h = 11 + ((idx * 5) % 6);
    const depthOffset = (idx % 2 === 0) ? 0 : 1;
    const col = spines[idx % spines.length];
    // Book cover & spine facing front (+Z)
    clampBox(g, x, shelfY, zBack + 2, x + thick - 1, shelfY + h - 1, zFront - depthOffset, col);
    // Cream page block inset on top edge
    if (thick >= 3) {
      clampBox(g, x + 1, shelfY + h - 1, zBack + 3, x + 1, shelfY + h - 1, zFront - depthOffset - 1, P.pageCream);
    }
    // Gilded gold spine band accents
    if (idx % 2 === 0) {
      clampBox(g, x, shelfY + h - 3, zFront - depthOffset, x + thick - 1, shelfY + h - 3, zFront - depthOffset, P.brass, 'forged_metal');
      clampBox(g, x, shelfY + 2, zFront - depthOffset, x + thick - 1, shelfY + 2, zFront - depthOffset, P.brass, 'forged_metal');
    }
    x += thick;
    idx += 1;
  }
  // Sculpted brass bookend holding the row if a gap was left
  if (leaveRightGap >= 4 && x + 1 <= xEnd) {
    clampBox(g, x, shelfY, zBack + 5, x + 1, shelfY + 9, zFront - 1, P.brass, 'forged_metal');
    clampBox(g, x, shelfY, zBack + 5, x + 3, shelfY + 1, zFront - 1, P.brass, 'forged_metal');
  }
}

function addPorcelainTeacup(g, cx, baseY, cz, P) {
  // Saucer
  clampBox(g, cx - 3, baseY, cz - 3, cx + 3, baseY, cz + 3, P.porcelainWhite);
  // Cup body with cobalt-blue rim band
  clampBox(g, cx - 2, baseY + 1, cz - 2, cx + 2, baseY + 4, cz + 2, P.porcelainWhite);
  clampBox(g, cx - 2, baseY + 3, cz - 2, cx + 2, baseY + 3, cz + 2, P.porcelainBlue);
  // Delicate side ear handle
  clampBox(g, cx + 3, baseY + 2, cz, cx + 3, baseY + 3, cz, P.porcelainWhite);
}

function addPottedIvy(g, cx, baseY, cz, drapeDirX, P) {
  // Terracotta planter pot
  clampBox(g, cx - 3, baseY, cz - 3, cx + 3, baseY + 4, cz + 3, P.terracotta);
  clampBox(g, cx - 4, baseY + 5, cz - 4, cx + 4, baseY + 6, cz + 4, P.terracottaRim);
  clampBox(g, cx - 2, baseY + 6, cz - 2, cx + 2, baseY + 6, cz + 2, P.sootDark);
  // Bushy emerald & sage ivy crown
  clampBox(g, cx - 4, baseY + 7, cz - 4, cx + 4, baseY + 10, cz + 4, P.ivyDark);
  clampBox(g, cx - 3, baseY + 10, cz - 3, cx + 3, baseY + 12, cz + 3, P.ivyBright);
  // Trailing ivy vines cascading over the front/side edge
  strand(g, [
    [cx + drapeDirX * 3, baseY + 8, cz + 3],
    [cx + drapeDirX * 5, baseY + 3, cz + 5],
    [cx + drapeDirX * 6, baseY - 3, cz + 5],
    [cx + drapeDirX * 5, baseY - 8, cz + 5],
  ], P.ivyDark, 1.0);
  strand(g, [
    [cx + drapeDirX * 1, baseY + 8, cz + 4],
    [cx + drapeDirX * 2, baseY + 2, cz + 6],
    [cx + drapeDirX * 3, baseY - 5, cz + 6],
  ], P.ivyBright, 0.9);
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    slateDark: coarsePaint('ashlar', 0x3b4048, 6),
    slateBody: coarsePaint('ashlar', 0x525963, 6),
    slateTrim: 0x737b85,
    brickDark: coarsePaint('ashlar', 0x7a392c, 4),
    brickMid: coarsePaint('ashlar', 0x9f4e3a, 4),
    brickWarm: 0xb86248,
    fireclay: 0xcfb995,
    sootDark: 0x24262b,
    ashPale: 0xa4a199,
    oakDark: coarsePaint('timber', 0x6b4322, 6),
    oakHoney: coarsePaint('timber', 0x9c6836, 6),
    oakTrim: 0xb98249,
    oakBack: coarsePaint('timber', 0x7d5029, 6),
    walnutFrame: 0x452b1a,
    ironDark: 0x252930,
    ironMid: 0x3c424c,
    brass: 0xd4a648,
    logBark: 0x523622,
    logSplit: 0xc29560,
    bookBurgundy: 0x7d262b,
    bookForest: 0x2d5439,
    bookNavy: 0x263f66,
    bookOchre: 0xb8843c,
    bookPlum: 0x5e3459,
    bookParchment: 0xd8ccb4,
    bookRusset: 0x7a4228,
    bookTeal: 0x2d6468,
    pageCream: 0xede4d1,
    porcelainWhite: 0xeeeae2,
    porcelainBlue: 0x3b6599,
    terracotta: 0xb35d3b,
    terracottaRim: 0xc9734d,
    ivyDark: 0x346134,
    ivyBright: 0x538748,
    paintSky: 0x8db9d4,
    paintMountain: 0x727c94,
    paintMeadow: 0x588a48,
    paintWheat: 0xd6ad4b,
    paintRoof: 0xb04535,
  };

  // =========================================================================
  // 1. GROUNDED SLATE HEARTH APRON & BASE PLINTH (y = 0..4)
  // =========================================================================
  // Full grounded base slab at y = 0..2 so LOD0 and LOD1 ground cleanly at y = 0
  clampBox(g, 4, 0, 4, 155, 2, 34, P.oakDark);
  // Projecting dark slate hearth apron in front of the central fireplace (x = 48..112, z = 4..51)
  clampBox(g, 48, 0, 4, 112, 3, 51, P.slateDark);
  clampBox(g, 50, 4, 6, 110, 4, 49, P.slateBody);
  clampBox(g, 48, 4, 50, 112, 4, 51, P.slateTrim);
  clampBox(g, 48, 4, 34, 49, 4, 51, P.slateTrim);
  clampBox(g, 111, 4, 34, 112, 4, 51, P.slateTrim);

  // =========================================================================
  // 2. CENTRAL WARM-BRICK FIREPLACE, GRATE, MANTEL & CHIMNEY BREAST (y = 5..123)
  // =========================================================================
  // Lower fireplace brick surround (x = 56..104, z = 6..36, y = 5..52)
  clampBox(g, 56, 5, 6, 104, 52, 36, P.brickMid);
  // Projecting corner brick pilasters flanking the firebox opening
  clampBox(g, 56, 5, 35, 63, 52, 38, P.brickDark);
  clampBox(g, 97, 5, 35, 104, 52, 38, P.brickDark);

  // Carve hollow cambered-arch firebox opening (x = 66..94, y = 5..39, z = 14..39)
  for (let x = 66; x <= 94; x += 1) {
    const dx = x - CX;
    const archTop = 34 + Math.round(Math.sqrt(Math.max(0, 225 - dx * dx)) * 0.35);
    g.clearBox(x, 5, 14, x, archTop, 39);
    // Pale fireclay voussoir arch course across the firebox lintel
    clampBox(g, x, archTop + 1, 35, x, archTop + 3, 38, Math.abs(dx) % 3 === 0 ? P.fireclay : P.brickWarm);
  }
  // Keystone accent at arch crown
  clampBox(g, CX - 2, 39, 35, CX + 2, 43, 39, P.fireclay);
  // Soot-darkened firebrick interior lining & clean unlit ash floor (ZERO fire/smoke voxels!)
  clampBox(g, 66, 5, 12, 94, 38, 13, P.sootDark);
  clampBox(g, 65, 5, 14, 65, 36, 33, P.sootDark);
  clampBox(g, 95, 5, 14, 95, 36, 33, P.sootDark);
  clampBox(g, 68, 5, 15, 92, 5, 32, P.ashPale);

  // Wrought-Iron Log Grate, Scrolled Andirons & Unlit Split Oak Logs (y = 5..16)
  for (const ax of [71, 89]) {
    clampBox(g, ax - 1, 5, 19, ax + 1, 7, 32, P.ironDark, 'forged_metal');
    clampBox(g, ax - 1, 8, 30, ax + 1, 15, 32, P.ironMid, 'forged_metal');
    clampBox(g, ax - 1, 16, 30, ax + 1, 17, 32, P.brass, 'forged_metal');
  }
  // Forged iron grate bars spanning between andirons
  for (let gx = 72; gx <= 88; gx += 3) {
    clampBox(g, gx, 8, 20, gx + 1, 9, 29, P.ironDark, 'forged_metal');
  }
  // Two unlit seasoned split oak logs resting neatly on the wrought-iron grate
  clampBox(g, 71, 10, 22, 89, 13, 25, P.logBark);
  clampBox(g, 72, 13, 23, 88, 13, 24, P.logSplit);
  clampBox(g, 73, 10, 26, 87, 12, 28, P.logBark);

  // Forged-iron fireplace tool stand on east slate apron (x = 104, z = 42, y = 5..30)
  clampBox(g, 102, 5, 40, 106, 6, 44, P.ironDark, 'forged_metal');
  clampBox(g, 104, 7, 42, 104, 28, 42, P.ironMid, 'forged_metal');
  clampBox(g, 103, 29, 41, 105, 30, 43, P.brass, 'forged_metal');
  clampBox(g, 102, 10, 42, 102, 26, 42, P.ironDark, 'forged_metal');

  // Heavy Carved Honey-Oak Timber Mantel Shelf & Corbel Brackets (y = 46..57)
  for (const bx of [58, 63, 97, 102]) {
    clampBox(g, bx - 1, 46, 36, bx + 1, 52, 40, P.oakDark);
    clampBox(g, bx - 1, 49, 38, bx + 1, 52, 41, P.oakHoney);
  }
  clampBox(g, 52, 53, 30, 108, 56, 42, P.oakHoney);
  clampBox(g, 51, 56, 29, 109, 57, 43, P.oakTrim);

  // Upper Tapered Central Brick Chimney Breast (y = 58..123)
  clampBox(g, 58, 58, 6, 102, 88, 34, P.brickMid);
  clampBox(g, 60, 89, 6, 100, 117, 32, P.brickMid);
  // Subtle horizontal brick trim courses & corbelled chimney breast crown (y = 118..123)
  clampBox(g, 59, 89, 6, 101, 90, 33, P.brickDark);
  clampBox(g, 58, 118, 5, 102, 120, 34, P.brickDark);
  clampBox(g, 57, 121, 5, 103, 123, 35, P.brickWarm);

  // Framed Miniature Pastoral Landscape Painting Over the Timber Mantel (x = 67..93, y = 64..86, z = 34..37)
  clampBox(g, 67, 64, 34, 93, 86, 36, P.walnutFrame);
  clampBox(g, 68, 65, 36, 92, 85, 36, P.brass, 'forged_metal');
  // Miniature painted canvas (x = 70..90, y = 67..83, z = 36)
  clampBox(g, 70, 76, 36, 90, 83, 36, P.paintSky);
  // Distant mountain peaks
  for (let x = 70; x <= 90; x += 1) {
    const ridgeY = 74 + Math.round(Math.sin((x - 70) * 0.35) * 3 + Math.cos((x - 70) * 0.18) * 2);
    clampBox(g, x, 73, 36, x, ridgeY, 36, P.paintMountain);
  }
  // Rolling meadow & golden harvest wheat field
  clampBox(g, 70, 67, 36, 90, 72, 36, P.paintMeadow);
  clampBox(g, 70, 67, 36, 82, 70, 36, P.paintWheat);
  // Tiny red-roofed homestead cottage in the painting
  clampBox(g, 83, 70, 36, 87, 72, 36, P.porcelainWhite);
  clampBox(g, 82, 73, 36, 88, 74, 36, P.paintRoof);

  // Cozy Mantel Decor: Brass Candlesticks, Porcelain Teacup & Potted Trailing Ivy
  for (const cx of [56, 104]) {
    clampBox(g, cx - 1, 58, 36, cx + 1, 59, 38, P.brass, 'forged_metal');
    clampBox(g, cx, 60, 37, cx, 64, 37, P.brass, 'forged_metal');
    clampBox(g, cx, 65, 37, cx, 68, 37, P.porcelainWhite);
  }
  addPorcelainTeacup(g, 64, 58, 37, P);
  addPottedIvy(g, 95, 58, 37, 1, P);

  // =========================================================================
  // 3. SYMMETRICAL FLANKING HONEY-OAK FLOOR-TO-CEILING BOOKCASES (y = 3..114)
  // =========================================================================
  const wings = [
    { x0: 6, xMid: 30, x1: 55, isWest: true },
    { x0: 105, xMid: 129, x1: 154, isWest: false },
  ];

  for (const w of wings) {
    // Solid panelled oak backboard (z = 6..8)
    clampBox(g, w.x0, 3, 6, w.x1, 112, 8, P.oakBack);
    // Base kickboard & lower cupboard enclosure (y = 3..30, z = 6..31)
    clampBox(g, w.x0, 3, 6, w.x1, 30, 30, P.oakHoney);
    // Vertical cabinet stiles & central divider mullion (y = 3..112)
    clampBox(g, w.x0, 3, 6, w.x0 + 2, 112, 31, P.oakHoney);
    clampBox(g, w.xMid - 1, 3, 6, w.xMid + 1, 112, 31, P.oakHoney);
    clampBox(g, w.x1 - 2, 3, 6, w.x1, 112, 31, P.oakHoney);

    // Panelled lower cupboard doors with recessed inset & brass ring-pull knobs (y = 7..27)
    for (const [dx0, dx1] of [
      [w.x0 + 4, w.xMid - 3],
      [w.xMid + 3, w.x1 - 4],
    ]) {
      clampBox(g, dx0, 7, 30, dx1, 27, 31, P.oakTrim);
      clampBox(g, dx0 + 2, 9, 31, dx1 - 2, 25, 31, P.oakDark);
      const knobX = Math.round((dx0 + dx1) * 0.5);
      clampBox(g, knobX, 20, 32, knobX + 1, 21, 32, P.brass, 'forged_metal');
    }

    // Overhanging counter ledge at y = 30..31 & 4 horizontal oak shelves
    clampBox(g, w.x0 - 1, 30, 6, w.x1 + 1, 31, 32, P.oakTrim);
    for (const sy of [50, 70, 90]) {
      clampBox(g, w.x0 + 2, sy, 8, w.x1 - 2, sy + 1, 30, P.oakHoney);
      clampBox(g, w.x0 + 2, sy + 1, 30, w.x1 - 2, sy + 1, 31, P.oakTrim);
    }

    // Deeply molded overhanging oak crown cornice (y = 109..114)
    clampBox(g, w.x0 - 1, 109, 6, w.x1 + 1, 111, 32, P.oakDark);
    clampBox(g, w.x0 - 2, 112, 5, w.x1 + 2, 114, 34, P.oakTrim);

    // Populate shelves with leather-bound books, brass bookends, porcelain teacups & potted ivy
    const bayA = [w.x0 + 3, w.xMid - 2];
    const bayB = [w.xMid + 2, w.x1 - 3];

    // Shelf 1 (y = 32): Full packed leather-bound books across both bays
    addBookRow(g, bayA[0], bayA[1], 32, 9, 28, P, w.isWest ? 1 : 5, 0);
    addBookRow(g, bayB[0], bayB[1], 32, 9, 28, P, w.isWest ? 3 : 7, 4);

    // Shelf 2 (y = 52): Books with brass bookends + porcelain teacup set in inner bay
    addBookRow(g, bayA[0], bayA[1], 52, 9, 28, P, w.isWest ? 2 : 6, 4);
    if (w.isWest) {
      addBookRow(g, bayB[0], bayB[1] - 10, 52, 9, 28, P, 4, 3);
      addPorcelainTeacup(g, bayB[1] - 4, 52, 23, P);
    } else {
      addPorcelainTeacup(g, bayB[0] + 4, 52, 23, P);
      addBookRow(g, bayB[0] + 10, bayB[1], 52, 9, 28, P, 8, 0);
    }

    // Shelf 3 (y = 72): Varied leather-bound volumes & brass bookends
    addBookRow(g, bayA[0], bayA[1], 72, 9, 28, P, w.isWest ? 6 : 2, 5);
    addBookRow(g, bayB[0], bayB[1], 72, 9, 28, P, w.isWest ? 1 : 4, 0);

    // Shelf 4 (y = 92): Top shelf with potted trailing ivy on outer bay + books
    if (w.isWest) {
      addPottedIvy(g, bayA[0] + 6, 92, 22, -1, P);
      addBookRow(g, bayA[0] + 12, bayA[1], 92, 9, 28, P, 3, 0);
      addBookRow(g, bayB[0], bayB[1], 92, 9, 28, P, 5, 4);
    } else {
      addBookRow(g, bayA[0], bayA[1], 92, 9, 28, P, 7, 4);
      addBookRow(g, bayB[0], bayB[1] - 12, 92, 9, 28, P, 2, 0);
      addPottedIvy(g, bayB[1] - 6, 92, 22, 1, P);
    }
  }

  // =========================================================================
  // 4. FINAL SAFETY PASS: CARVE TRUE HOLLOW UNOBSTRUCTED VERTICAL CHIMNEY FLUE
  // =========================================================================
  // Unobstructed hollow flue rising straight from the firebox throat (y = 28) through crown (y = 127)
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

export default build;
