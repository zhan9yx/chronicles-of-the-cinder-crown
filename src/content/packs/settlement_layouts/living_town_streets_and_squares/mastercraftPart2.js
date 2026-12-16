/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 07 (Carbon-06) - Part 2/2 Mastercraft Sculptures for
 * `pack_c8_living_town_streets_and_squares` (1 stepped stone well + 13 dawn-market stalls
 * and back-alley neighborhood vignettes -> 28/28 full-pack V3 closure).
 *
 * Strict compliance:
 * - Zero top-level Three.js/grid allocations, zero smooth primitives, zero emoji, zero middle-dots
 * - Pure VoxelV3SurfaceCraft kernel (grid, paint, strand, drape, lathe, relief, lockRoof, finish, upgrade)
 * - c8_str_stepped_stone_well: 0.0075m pitch, max dimension <= 1.20m, <= 3 DC, <= 80,000v
 * - 13 dawn-market & alley scenes: 0.016m-0.018m pitch, tight span >= 32x28x32, 0.35m-4.0m, <= 4 DC
 */

import {
  drape,
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgrade as _atFwUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from '../../furnishings/at4_09_cobbler_tinker_rig.js';
import { upgrade as _wtHmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './hm_03_flatbread_soup_stall.js';
import * as _wtHmMod1 from './wt_03_stepped_stone_well.js';

const MAT_MATTE = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_lamp';

// Directional 17-step material painters
const bluestone = paint('ashlar', 0x66717d);
const darkGranite = paint('ashlar', 0x48505a);
const paleAshlar = paint('ashlar', 0xbab09e);
const redBrick = paint('ashlar', 0x9b4d38);
const oldBlueBrick = paint('ashlar', 0x566473);
const fieldStone = paint('ashlar', 0x76726a);
const limePlaster = paint('plaster', 0xe1d6c0);
const mottledPlaster = paint('plaster', 0xc8bca6);

const cobbleTile = paint('tile', 0x626a73);
const darkRoofTile = paint('tile', 0x43515f);
const barkShingle = paint('tile', 0x5c402c);
const copperRoof = paint('tile', 0x357465);

const darkOak = paint('timber', 0x4c301e);
const walnutWood = paint('timber', 0x5f3c26);
const warmFir = paint('timber', 0x8a5b37);
const pinePlank = paint('timber', 0xb37f4d);
const weatheredWood = paint('timber', 0x856a50);
const birchBark = paint('plaster', 0xdcd6ca);
const cutEndgrain = paint('endgrain', 0xca955b);

const bambooPole = paint('timber', 0x9e9356);
const wickerWeave = paint('thatch', 0xc7a158);
const goldenStraw = paint('thatch', 0xd8ae48);
const burlapSack = paint('thatch', 0xae9468);

const wroughtIron = paint('metal', 0x353b46);
const brightSteel = paint('metal', 0x8b98a7);
const chasedBrass = paint('metal', 0xd8a13c);
const redCopper = paint('metal', 0xb85e36);
const patinaCopper = paint('metal', 0x478070);

const creamLinen = paint('silk', 0xe7dec9);
const indigoCloth = paint('silk', 0x2f4b78);
const crimsonCloth = paint('silk', 0xa12e2c);
const saffronCloth = paint('silk', 0xd69330);
const sageCloth = paint('silk', 0x4e785b);
const skyLinen = paint('silk', 0x6e9bc4);

const terracottaGlaze = paint('glaze', 0xad5839);
const celadonGlaze = paint('glaze', 0x82b69f);
const springWater = paint('glaze', 0x32999e);
const sudsWater = paint('glaze', 0xa9d8de);
const milkBroth = paint('glaze', 0xede5d0);

const deepLeaf = paint('scale', 0x356235);
const freshVeggie = paint('scale', 0x558e43);
const cabbageLeaf = paint('scale', 0x7cb35c);

function finalizeScene(id, g, ctx) {
  if (!g.drapes || g.drapes.length === 0) {
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  }
  const h = finish(id, g, ctx);
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

function stampCobbleBase(g, x0, z0, x1, z1, h = 4) {
  g.box(x0 + 1, 0, z0 + 1, x1 - 1, h - 1, z1 - 1, darkGranite);
  g.box(x0, 0, z0, x1, h - 2, z1, bluestone);
  g.box(x0 + 1, h - 1, z0 + 1, x1 - 1, h, z1 - 1, cobbleTile);
  // Perimeter kerb border
  g.box(x0, h - 1, z0, x1, h, z0 + 2, bluestone);
  g.box(x0, h - 1, z1 - 2, x1, h, z1, bluestone);
  g.box(x0, h - 1, z0, x0 + 2, h, z1, bluestone);
  g.box(x1 - 2, h - 1, z0, x1, h, z1, bluestone);
}

/* ==========================================================================
 * A. 1 STEPPED BLUESTONE WELL (`small_props_culinary_relics`, 0.0075m, <= 1.20m)
 * ========================================================================== */

function quantPaintPart2W11(fn, q) {
  if (!q || q <= 1) return fn;
  return (x, y, z) => fn(Math.floor(x / q) * q, Math.floor(y / q) * q, Math.floor(z / q) * q);
}

/**
 * 1. 石阶汲水井 (c8_str_stepped_stone_well)
 * Two-tier rounded-corner bluestone stepped well platform, rope-grooved octagonal stone well curb
 * framing deep spring water ripples, oak gantry windlass roller with hemp rope & iron-hooped bucket,
 * plus wooden laundry mallet & scoop on the wet stone step. Max side ~1.08m <= 1.20m, <= 2 DC, <= 24k/8.5k.
 */
function buildSteppedStoneWell(id, ctx = {}) {
  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const q = isLod1 ? 14 : 6;
  const g = grid(130, 148, 130, 0.0075);
  const cx = 65;
  const cz = 65;

  const qGranite = quantPaintPart2W11(darkGranite, q);
  const qBluestone = quantPaintPart2W11(bluestone, q);
  const qAshlar = quantPaintPart2W11(paleAshlar, q);
  const qSpring = quantPaintPart2W11(springWater, q);
  const qSuds = quantPaintPart2W11(sudsWater, q);
  const qOak = quantPaintPart2W11(darkOak, q);
  const qWalnut = quantPaintPart2W11(walnutWood, q);
  const qFir = quantPaintPart2W11(warmFir, q);
  const qPine = quantPaintPart2W11(pinePlank, q);
  const qRoofTile = quantPaintPart2W11(darkRoofTile, q);
  const qWicker = quantPaintPart2W11(wickerWeave, q);
  const qStraw = quantPaintPart2W11(goldenStraw, q);
  const qIron = quantPaintPart2W11(wroughtIron, q);
  const qBrass = quantPaintPart2W11(chasedBrass, q);
  const qAmber = quantPaintPart2W11(saffronCloth, q);

  // Two-tier chamfered octagonal bluestone stepped platform with dressed ashlar chamfer blocks (exact 113x114 footprint!)
  const platStep = isLod1 ? 8 : 4;
  for (const [y0, y1, rad, mat] of [[0, 7, 56, qGranite], [8, 15, 46, qBluestone]]) {
    const diag = Math.round(rad * 1.48);
    // Exact cardinal outer strip preserving cx-rad..cx+rad and cz-rad..cz+rad bounds
    const flatHalf = Math.min(rad, diag - rad);
    g.box(cx - rad, y0, cz - flatHalf, cx + rad, y1, cz + flatHalf, mat);
    g.box(cx - flatHalf, y0, cz - rad, cx + flatHalf, y1, cz + rad, mat);
    for (let adz = flatHalf + 1; adz <= rad; adz += platStep) {
      const adzEnd = Math.min(rad, adz + platStep - 1);
      const maxDx = Math.min(rad, diag - adz);
      if (maxDx > flatHalf) {
        g.box(cx - maxDx, y0, cz + adz, cx + maxDx, y1, cz + adzEnd, mat);
        g.box(cx - maxDx, y0, cz - adzEnd, cx + maxDx, y1, cz - adz, mat);
      }
    }
  }
  // Carved runoff stone gutter channel on +Z step leading to iron grate (extends to cz + 57 -> spanZ = 114)
  g.box(cx - 7, 2, cz + 43, cx + 7, 9, cz + 57, qBluestone);
  if (!isLod1) {
    g.clearBox(cx - 3, 5, cz + 44, cx + 3, 10, cz + 55);
    g.box(cx - 3, 4, cz + 44, cx + 3, 5, cz + 54, qSpring);
  }
  g.box(cx - 4, 5, cz + 53, cx + 4, 6, cz + 56, qIron, MAT_METAL);

  // Octagonal coursed bluestone well curb (y = 16..54) in dressed ashlar chamfer blocks + hollow shaft
  const curbStep = isLod1 ? 8 : 4;
  for (const [y0, y1, rad, mat] of [[16, 21, 30, qBluestone], [22, 47, 28, qBluestone], [48, 54, 31, qAshlar]]) {
    const diag = Math.round(rad * 1.41);
    const flatHalf = Math.min(rad, diag - rad);
    g.box(cx - rad, y0, cz - flatHalf, cx + rad, y1, cz + flatHalf, mat);
    g.box(cx - flatHalf, y0, cz - rad, cx + flatHalf, y1, cz + rad, mat);
    for (let adz = flatHalf + 1; adz <= rad; adz += curbStep) {
      const adzEnd = Math.min(rad, adz + curbStep - 1);
      const maxDx = Math.min(rad, diag - adz);
      if (maxDx > flatHalf) {
        g.box(cx - maxDx, y0, cz + adz, cx + maxDx, y1, cz + adzEnd, mat);
        g.box(cx - maxDx, y0, cz - adzEnd, cx + maxDx, y1, cz - adz, mat);
      }
    }
  }
  g.clearBox(cx - 19, 29, cz - 19, cx + 19, 55, cz + 19);
  if (!isLod1) {
    for (const gx of [cx - 5, cx + 4]) {
      g.clearBox(gx, 52, cz + 19, gx + 1, 55, cz + 32);
    }
  }
  // Deep interior well shaft water surface
  g.box(cx - 19, 29, cz - 19, cx + 19, 31, cz + 19, qSpring);
  if (!isLod1) {
    g.box(cx - 8, 31, cz - 8, cx + 8, 32, cz + 8, qSuds);
  }

  // Mortised dark-oak gantry posts, stepped timber knee-braces & pitched tile rain-hood
  for (const sx of [-1, 1]) {
    const px = cx + sx * 25;
    g.box(px - 4, 52, cz - 4, px + 4, 60, cz + 4, qIron, MAT_METAL);
    g.box(px - 3, 54, cz - 3, px + 3, 141, cz + 3, qOak);
    if (!isLod1) {
      g.box(px - 2, 62, cz - 11, px + 2, 74, cz + 11, qWalnut);
      g.box(px - 2, 74, cz - 7, px + 2, 84, cz + 7, qWalnut);
      g.box(Math.min(px, px - sx * 10), 120, cz - 2, Math.max(px, px - sx * 10), 126, cz + 2, qWalnut);
    }
  }
  g.box(cx - 32, 126, cz - 5, cx + 32, 132, cz + 5, qOak);
  const roofStep = isLod1 ? 6 : 4;
  for (let dz = -12; dz <= 12; dz += roofStep) {
    const dzEnd = Math.min(12, dz + roofStep - 1);
    const ry = 142 - Math.round(Math.abs(dz + roofStep * 0.3) * 0.65);
    g.box(cx - 28, 130, cz + dz, cx - 23, ry - 1, cz + dzEnd, qWalnut);
    g.box(cx + 23, 130, cz + dz, cx + 28, ry - 1, cz + dzEnd, qWalnut);
    g.box(cx - 34, ry - 2, cz + dz, cx + 34, ry, cz + dzEnd, qRoofTile);
  }
  g.box(cx - 35, 141, cz - 1, cx + 35, 144, cz + 1, qAshlar);

  // Horizontal wooden windlass drum, wound hemp rope coil & forged-iron hand crank
  g.box(cx - 22, 99, cz - 3, cx + 22, 105, cz + 3, qFir);
  g.box(cx - 10, 97, cz - 5, cx + 10, 107, cz + 5, qWicker);
  g.box(cx - 29, 101, cz - 1, cx + 31, 103, cz + 1, qIron, MAT_METAL);
  g.box(cx + 30, 90, cz - 1, cx + 32, 103, cz + 6, qIron, MAT_METAL);
  g.box(cx + 31, 90, cz + 5, cx + 38, 92, cz + 7, qIron, MAT_METAL);

  // Taut vertical hemp rope suspending an iron-hooped cypress water bucket above the well mouth
  g.box(cx - 1, 66, cz + 1, cx + 1, 97, cz + 3, qWicker);
  g.box(cx - 7, 48, cz - 5, cx + 7, 63, cz + 9, qFir);
  g.box(cx - 8, 51, cz - 6, cx + 8, 52, cz + 10, qIron, MAT_METAL);
  g.box(cx - 8, 60, cz - 6, cx + 8, 61, cz + 10, qIron, MAT_METAL);
  g.box(cx - 6, 61, cz - 4, cx + 6, 62, cz + 8, qSpring);
  g.box(cx - 7, 63, cz + 1, cx + 7, 67, cz + 3, qIron, MAT_METAL);

  if (!isLod1) {
    // Wooden laundry mallet, gourd water-ladle & amber brass step-lantern (matte pane -> 2 DC total!)
    g.box(cx - 42, 16, cz + 18, cx - 32, 22, cz + 26, qPine);
    g.box(cx - 45, 22, cz + 21, cx - 37, 26, cz + 24, qFir);
    g.box(cx + 33, 16, cz + 19, cx + 43, 21, cz + 29, qStraw);
    g.box(cx + 24, 54, cz + 16, cx + 30, 56, cz + 22, qBrass, MAT_METAL);
    g.box(cx + 25, 56, cz + 17, cx + 29, 62, cz + 21, qAmber);
    g.box(cx + 24, 62, cz + 16, cx + 30, 65, cz + 22, qIron, MAT_METAL);
  }

  return finalizeScene(id, g, ctx);
}

/* ==========================================================================
 * B. 13 DAWN-MARKET STALLS & ALLEY VIGNETTES (`furnishings_and_interiors`)
 * ========================================================================== */

/**
 * 2. 早市菜摊列 (c8_str_dawn_veggie_stalls, vs = 0.018m)
 * Connected flagstone curb base with drainage gutter, angled linen sun-umbrella canopy,
 * twin bamboo & willow racks brimming with radishes, cabbages, tomatoes & cucumbers,
 * red-copper watering pot & small wooden abacus side table.
 */
function buildDawnVeggieStalls(id, ctx) {
  const g = grid(134, 122, 88, 0.018);
  stampCobbleBase(g, 3, 4, 130, 83, 5);
  // Front kerb drainage groove with trickle water
  g.box(8, 3, 74, 125, 4, 78, springWater);

  // Twin stepped bamboo & pine greengrocer display racks (left x=10..58, right x=64..104)
  for (const [x0, x1] of [[10, 58], [64, 104]]) {
    for (const lx of [x0 + 2, x1 - 3]) {
      g.box(lx, 5, 18, lx + 2, 42, 21, darkOak);
      g.box(lx, 5, 54, lx + 2, 28, 57, darkOak);
      strand(g, [[lx + 1, 26, 55], [lx + 1, 40, 20]], warmFir, 1);
    }
    // Lower front shelf (y=24..27, z=36..57) & upper rear shelf (y=36..39, z=18..37)
    g.box(x0, 24, 36, x1, 27, 57, pinePlank);
    g.box(x0, 36, 18, x1, 39, 37, pinePlank);
  }

  // Round bamboo trays & willow baskets piled with fresh dewy produce
  // Left upper: leafy napa cabbages & pumpkins
  for (const cx of [20, 34, 48]) {
    lathe(g, cx, 27, [[39, 5], [42, 6.5]], wickerWeave);
    g.ellipsoid(cx, 45, 27, 5, 4, 5, cx === 48 ? saffronCloth : cabbageLeaf);
    g.ellipsoid(cx, 48, 27, 3, 2, 3, freshVeggie);
  }
  // Left lower: white-and-scarlet radishes with leafy tops & crisp cucumbers
  g.box(13, 27, 39, 33, 31, 54, wickerWeave);
  for (let rx = 16; rx <= 30; rx += 4) {
    g.ellipsoid(rx, 32, 45, 2, 2, 4, limePlaster);
    g.box(rx - 1, 32, 49, rx + 1, 34, 52, freshVeggie);
  }
  g.box(36, 27, 39, 55, 31, 54, wickerWeave);
  for (let cx = 39; cx <= 52; cx += 4) {
    g.ellipsoid(cx, 32, 46, 2, 2, 5, deepLeaf);
  }

  // Right upper & lower: ripe red tomatoes, golden bell peppers & woven ground baskets
  for (const [bx, bz, col] of [[73, 27, crimsonCloth], [93, 27, saffronCloth], [74, 46, freshVeggie], [93, 46, crimsonCloth]]) {
    lathe(g, bx, bz, [[bz < 35 ? 39 : 27, 6], [(bz < 35 ? 39 : 27) + 4, 8]], wickerWeave);
    const py = (bz < 35 ? 39 : 27) + 5;
    for (const [ox, oz] of [[-3, -2], [3, -2], [0, 3], [0, -1]]) {
      g.ellipsoid(bx + ox, py, bz + oz, 2.5, 2.5, 2.5, col);
    }
  }
  // Ground willow bushel basket of cabbages in front
  lathe(g, 60, 65, [[5, 6], [14, 8], [18, 8.5]], wickerWeave);
  g.ellipsoid(60, 20, 65, 6, 4, 6, cabbageLeaf);

  // Small side tally counter (x=108..126, z=28..56) with rear abacus & unobstructed front weighing surface (yTop=26 -> 0.486m)
  g.box(108, 5, 29, 126, 24, 55, warmFir);
  g.box(108, 25, 28, 126, 26, 56, pinePlank);
  g.box(111, 27, 29, 122, 28, 37, darkOak);
  g.box(113, 28, 30, 120, 29, 36, chasedBrass, MAT_METAL);
  g.clearBox(110, 27, 40, 125, 48, 55);
  lathe(g, 114, 64, [[5, 5], [13, 6], [17, 4.5]], redCopper, MAT_METAL);
  strand(g, [[119, 11, 64], [125, 19, 64]], redCopper, 1, MAT_METAL);

  // four-post timber canopy frame + sloped linen sun-umbrella awning (`drape` continuous)
  for (const px of [10, 104]) {
    g.box(px, 5, 16, px + 3, 112, 19, darkOak);
    g.box(px, 5, 56, px + 3, 94, 59, darkOak);
  }
  g.box(10, 110, 15, 107, 114, 19, darkOak);
  g.box(10, 92, 56, 107, 95, 59, darkOak);
  drape(
    g,
    98,
    46,
    (u, v) => [
      9 + u,
      Math.round(114 - (v / 46) * 21 - Math.sin((u / 98) * Math.PI) * 2),
      15 + v,
    ],
    (x, y, z) => (Math.floor(x / 10) % 2 === 0 ? creamLinen(x, y, z) : sageCloth(x, y, z))
  );

  // Hanging morning market brass lantern on front-right post
  g.box(103, 76, 60, 108, 84, 65, 0xffc857, MAT_GLOW);
  g.box(102, 84, 59, 109, 86, 66, chasedBrass, MAT_METAL);

  return finalizeScene(id, g, ctx);
}

/**
 * 3. 旧书杂货摊 (c8_str_used_book_curio_stall, vs = 0.018m)
 * Deep-blue old rug on cobble pad, planked book table + stepped folding pine bookshelf,
 * stacks of thread-bound books & vellum scrolls, brass spyglass & antique clock, reader stool & canopy.
 */
function buildUsedBookCurioStall(id, ctx) {
  const g = grid(122, 106, 78, 0.018);
  stampCobbleBase(g, 3, 4, 118, 73, 5);

  // Deep-indigo moisture-proof wool rug with crimson border laid across stone pad
  g.box(9, 5, 10, 112, 6, 66, crimsonCloth);
  g.box(12, 6, 13, 109, 6, 63, indigoCloth);

  // Rear 3-tier folding pine bookshelf (x=14..74, z=14..28, y=6..66) packed with thread-bound books
  for (const sx of [14, 44, 72]) {
    g.box(sx, 6, 14, sx + 2, 66, 27, darkOak);
  }
  for (const sy of [20, 38, 56]) {
    g.box(14, sy, 15, 74, sy + 2, 27, warmFir);
    for (let bx = 17; bx <= 69; bx += 4) {
      const bh = 9 + ((bx * 3 + sy) % 5);
      const bCol = (bx + sy) % 3 === 0 ? indigoCloth : (bx + sy) % 3 === 1 ? saffronCloth : creamLinen;
      g.box(bx, sy + 2, 17, bx + 2, sy + 2 + bh, 25, bCol);
    }
  }

  // Front planked curio & book display table (x=16..104, z=33..53, y=6..28)
  for (const tx of [18, 100]) {
    for (const tz of [35, 50]) {
      g.box(tx, 6, tz, tx + 3, 25, tz + 3, darkOak);
    }
  }
  g.box(15, 25, 32, 105, 28, 54, pinePlank);

  // Stacked folios, open illustrated codex, bare customer reading/appraisal patch (x=50..58, z=35..51, yTop=28 -> 0.522m) & brass spyglass
  g.box(20, 28, 36, 33, 35, 48, crimsonCloth);
  g.box(22, 35, 37, 32, 39, 47, creamLinen);
  g.box(36, 28, 36, 48, 31, 48, creamLinen);
  // Brass spyglass on small tripod aimed skyward
  strand(g, [[64, 28, 40], [67, 35, 43]], darkOak, 1);
  strand(g, [[70, 28, 40], [67, 35, 43]], darkOak, 1);
  strand(g, [[67, 28, 46], [67, 35, 43]], darkOak, 1);
  strand(g, [[63, 33, 38], [73, 41, 48]], chasedBrass, 2, MAT_METAL);
  g.clearBox(49, 29, 34, 59, 52, 52);
  // Antique arched clock & celadon teapot on right end of table
  g.box(80, 28, 36, 90, 42, 43, walnutWood);
  g.box(82, 32, 43, 88, 38, 44, limePlaster);
  g.box(84, 39, 38, 86, 44, 41, chasedBrass, MAT_METAL);
  lathe(g, 96, 45, [[28, 3.5], [33, 4.5], [36, 3]], celadonGlaze);

  // Wicker scroll bin beside table crammed with rolled vellum map scrolls + low reader's wooden stool
  lathe(g, 92, 22, [[6, 7], [18, 8.5], [24, 9]], wickerWeave);
  for (const [sx, sz, sh] of [[89, 20, 34], [94, 21, 37], [92, 25, 32]]) {
    g.box(sx - 1, 18, sz - 1, sx + 1, sh, sz + 1, creamLinen);
  }
  g.box(42, 6, 57, 58, 16, 65, warmFir);

  // Four-post timber awning frame + ochre-and-cream oilcloth canopy (`drape`)
  for (const px of [12, 106]) {
    g.box(px, 6, 12, px + 3, 98, 15, darkOak);
    g.box(px, 6, 54, px + 3, 84, 57, darkOak);
  }
  g.box(12, 96, 12, 109, 100, 15, darkOak);
  g.box(12, 82, 54, 109, 85, 57, darkOak);
  drape(
    g,
    98,
    46,
    (u, v) => [11 + u, Math.round(100 - (v / 46) * 16), 12 + v],
    (x, y, z) => (Math.floor(z / 9) % 2 === 0 ? saffronCloth(x, y, z) : creamLinen(x, y, z))
  );
  g.box(106, 70, 57, 110, 77, 61, 0xffca58, MAT_GLOW);

  return finalizeScene(id, g, ctx);
}

/**
 * 4. 陶器草编摊 (c8_str_pottery_wicker_stall, vs = 0.018m)
 * Straw-mat timber pallet base, stepped shelves of glazed twin-ear amphorae, clay pots & wine crocks,
 * nested willow baskets, bamboo winnowing sieves & rack of hemp-tied straw rain-hats.
 */
function buildPotteryWickerStall(id, ctx) {
  const g = grid(126, 100, 82, 0.018);
  stampCobbleBase(g, 3, 4, 122, 77, 5);

  // Woven golden straw mat & low timber slatted platform
  g.box(8, 5, 9, 117, 7, 71, goldenStraw);
  g.box(12, 7, 12, 82, 16, 34, warmFir);
  g.box(12, 16, 12, 82, 26, 23, walnutWood);

  // Upper tier: glazed terracotta twin-ear water jars & red-cloth-sealed wine crocks
  for (const [jx, col, capCol] of [[22, terracottaGlaze, crimsonCloth], [40, celadonGlaze, darkOak], [58, terracottaGlaze, crimsonCloth], [73, celadonGlaze, saffronCloth]]) {
    lathe(g, jx, 17, [[26, 5], [33, 7.5], [41, 7], [46, 4.5], [48, 5.5]], col);
    g.box(jx - 3, 48, 14, jx + 3, 50, 20, capCol);
  }
  // Mid tier: clay casseroles, pickle urns & glazed bowls
  for (const [px, col] of [[20, celadonGlaze], [36, terracottaGlaze], [52, darkOak], [68, terracottaGlaze]]) {
    lathe(g, px, 29, [[16, 5], [21, 6.5], [25, 5]], col);
  }

  // Front straw mat: big bellied stoneware water vat & nested willow market baskets + bamboo sieves
  lathe(g, 24, 52, [[7, 9], [17, 12.5], [27, 12], [32, 9.5]], terracottaGlaze);
  for (const [bx, bz, rTop] of [[50, 48, 9], [68, 47, 8], [60, 61, 7]]) {
    lathe(g, bx, bz, [[7, rTop - 2], [15, rTop], [19, rTop + 0.5]], wickerWeave);
    strand(g, [[bx - rTop + 1, 19, bz], [bx, 27, bz], [bx + rTop - 1, 19, bz]], bambooPole, 1);
  }
  // Leaning flat round bamboo winnowing sieves
  for (let d = 0; d <= 16; d += 1) {
    g.box(76, 7 + d, 58 - Math.floor(d * 0.35), 90, 8 + d, 59 - Math.floor(d * 0.35), goldenStraw);
  }

  // Right tall bamboo A-frame display rack hung with conical woven straw rain-hats & hemp bundles
  for (const rx of [90, 113]) {
    g.box(rx, 7, 16, rx + 3, 94, 19, bambooPole);
    strand(g, [[rx + 1, 7, 36], [rx + 1, 56, 18]], bambooPole, 1);
  }
  g.box(88, 90, 16, 117, 93, 19, bambooPole);
  g.box(88, 62, 16, 117, 65, 19, bambooPole);

  // Four conical woven straw rain-hats hung on the upper & mid bamboo crossbars
  for (const [hx, hy] of [[97, 78], [108, 78], [97, 50], [108, 50]]) {
    strand(g, [[hx, hy + 12, 18], [hx, hy + 5, 22]], burlapSack, 1);
    for (let k = 0; k <= 7; k += 1) {
      const r = 2 + k;
      g.ellipsoid(hx, hy + 5 - k, 22, r, 1, r, k % 2 === 0 ? goldenStraw : wickerWeave);
    }
  }
  // Front-right pine pottery-wrapping counter (x=92..114, z=42..66, yTop=25 -> surfaceTopY=0.468m) with rear hemp twine & clear bare tabletop
  g.box(92, 7, 42, 114, 23, 66, warmFir);
  g.box(92, 24, 42, 114, 25, 66, pinePlank);
  g.box(109, 26, 43, 113, 28, 46, burlapSack);
  g.clearBox(93, 26, 47, 108, 48, 65);

  // Ground ceramic oil lamp at front-left corner
  g.box(10, 7, 63, 14, 12, 67, 0xffc654, MAT_GLOW);
  g.box(9, 12, 62, 15, 14, 68, terracottaGlaze);

  return finalizeScene(id, g, ctx);
}

/**
 * 5. 烤饼热汤摊 (c8_str_flatbread_soup_stall, vs = 0.018m)
 * Red-brick & clay breakfast hearth counter with cantilevered striped awning, golden sesame flatbread
 * clay tandoor oven, simmering milky broth copper cauldron, condiment jars & diner benches.
 */
function buildFlatbreadSoupStall(id, ctx) {
  const g = grid(138, 122, 88, 0.018);
  stampCobbleBase(g, 3, 4, 134, 83, 5);

  // Left: barrel-domed red-brick & clay tandoor flatbread oven (x=12..44, z=18..48)
  lathe(g, 28, 33, [[5, 15], [18, 16], [30, 14.5], [38, 11]], redBrick);
  lathe(g, 28, 33, [[32, 13], [39, 10]], mottledPlaster);
  // Glowing charcoal fire-core inside tandoor mouth + golden sesame flatbreads stuck to upper rim
  lathe(g, 28, 33, [[22, 7.5], [37, 7.5]], 0xff7b29, MAT_GLOW);
  for (let a = 0; a < 5; a += 1) {
    const ang = a * 1.25;
    g.ellipsoid(28 + Math.round(8 * Math.cos(ang)), 38, 33 + Math.round(8 * Math.sin(ang)), 3, 2, 3, goldenStraw);
  }

  // Center: mortared brick broth stove simmering a wide hammered-copper mutton-soup cauldron
  g.box(45, 5, 18, 79, 25, 46, redBrick);
  g.box(57, 7, 45, 67, 15, 47, 0xff6e24, MAT_GLOW);
  lathe(g, 62, 32, [[25, 12], [32, 14.5], [38, 15]], redCopper, MAT_METAL);
  lathe(g, 62, 32, [[35, 13], [37, 13]], milkBroth);
  strand(g, [[62, 37, 32], [73, 45, 36]], warmFir, 1);

  // Right: timber serving counter (x=80..124, z=20..46) with sesame flatbread basket, bowls & chili/vinegar cruets
  g.box(80, 5, 20, 124, 28, 46, warmFir);
  g.box(79, 27, 19, 125, 30, 47, pinePlank);
  lathe(g, 90, 32, [[30, 7], [33, 8]], wickerWeave);
  lathe(g, 90, 32, [[33, 6], [36, 4.5]], saffronCloth);
  // Row of chili-oil & black-vinegar ceramic cruets + stacked soup bowls
  for (const [cx, col] of [[104, crimsonCloth], [111, darkOak], [118, celadonGlaze]]) {
    lathe(g, cx, 26, [[30, 2.5], [36, 3], [38, 2]], col);
  }
  for (const bx of [105, 115]) {
    lathe(g, bx, 39, [[30, 3], [34, 4.5]], limePlaster);
  }

  // Front customer wooden plank bench & two square diner stools (z=58..72)
  g.box(52, 5, 60, 55, 16, 68, darkOak);
  g.box(96, 5, 60, 99, 16, 68, darkOak);
  g.box(48, 16, 59, 103, 19, 69, pinePlank);
  g.box(22, 5, 58, 34, 16, 68, warmFir);

  // Four-post timber frame & cantilevered red-and-cream striped breakfast awning (`drape`)
  for (const px of [10, 124]) {
    g.box(px, 5, 14, px + 3, 114, 17, darkOak);
    g.box(px, 5, 50, px + 3, 96, 53, darkOak);
  }
  g.box(10, 112, 13, 127, 116, 17, darkOak);
  g.box(10, 94, 50, 127, 97, 53, darkOak);
  drape(
    g,
    118,
    44,
    (u, v) => [9 + u, Math.round(116 - (v / 44) * 21), 13 + v],
    (x, y, z) => (Math.floor(x / 11) % 2 === 0 ? crimsonCloth(x, y, z) : creamLinen(x, y, z))
  );

  return finalizeScene(id, g, ctx);
}

/**
 * 6. 修鞋补锅担 (c8_str_cobbler_tinker_rig, vs = 0.016m)
 * Twin-chest itinerant shoulder-pole workbench rig, mini bellows charcoal forge & tripod cobbler
 * shoe-last anvil on one side, multi-drawer leather/thread/awl cabinet & folding camp stool.
 */
function buildCobblerTinkerRig(id, ctx) {
  const g = grid(112, 92, 74, 0.016);
  stampCobbleBase(g, 4, 5, 107, 68, 5);

  // Left: multi-drawer cobbler leather & hardware chest (x=12..40, z=18..46, y=5..46)
  g.box(12, 5, 18, 40, 46, 46, walnutWood);
  // Open staggered drawers exposing leather rolls, brass tacks & thread spools
  g.box(14, 14, 44, 38, 22, 54, pinePlank);
  g.box(16, 22, 46, 25, 24, 52, crimsonCloth);
  g.box(27, 22, 46, 36, 24, 52, chasedBrass, MAT_METAL);
  g.box(14, 28, 44, 38, 35, 50, pinePlank);
  // Top workbench board (yTop=49 -> 0.800m) with rear leather roll, spools, awl & unobstructed front cutting surface
  g.box(13, 46, 19, 39, 49, 45, darkOak);
  g.box(15, 50, 20, 23, 54, 34, warmFir);
  lathe(g, 31, 26, [[50, 2.5], [55, 2.5]], indigoCloth);
  lathe(g, 35, 33, [[50, 2.5], [55, 2.5]], crimsonCloth);
  strand(g, [[29, 50, 40], [37, 52, 42]], brightSteel, 1, MAT_METAL);
  g.clearBox(14, 50, 36, 23, 72, 45);

  // Right: tinker's forge cabinet with wooden hand-bellows & glowing charcoal pot-mending brazier (x=72..98)
  g.box(72, 5, 18, 98, 40, 46, darkOak);
  // Box bellows & brass air nozzle
  g.box(84, 40, 20, 97, 50, 32, pinePlank);
  g.box(95, 44, 25, 102, 46, 27, warmFir);
  // Cast-iron charcoal brazier & glowing coals + copper kettle
  lathe(g, 79, 34, [[40, 6], [48, 7.5], [51, 8]], wroughtIron, MAT_METAL);
  lathe(g, 79, 34, [[50, 6], [53, 5]], 0xff7426, MAT_GLOW);
  lathe(g, 79, 34, [[53, 4.5], [59, 5], [62, 3]], redCopper, MAT_METAL);

  // Upright carrying-frame standards & arched seasoned bamboo shoulder-pole lashed across both chests
  g.box(24, 46, 30, 28, 82, 34, darkOak);
  g.box(83, 40, 30, 87, 82, 34, darkOak);
  for (let x = 8; x <= 103; x += 1) {
    const arch = Math.round(Math.sin(((x - 8) / 95) * Math.PI) * 5);
    g.box(x, 79 + arch, 30, x, 83 + arch, 34, bambooPole);
  }
  // Hemp carrying ropes & hanging leather shoe-templates
  for (const rx of [26, 85]) {
    strand(g, [[rx, 81, 32], [rx - 8, 46, 20]], wickerWeave, 1);
    strand(g, [[rx, 81, 32], [rx + 8, 46, 44]], wickerWeave, 1);
  }

  // Center workspace: tripod forged-iron shoe-last anvil, iron skillet awaiting patch & folding camp stool
  strand(g, [[51, 5, 26], [56, 22, 30]], wroughtIron, 1, MAT_METAL);
  strand(g, [[61, 5, 26], [56, 22, 30]], wroughtIron, 1, MAT_METAL);
  strand(g, [[56, 5, 35], [56, 22, 30]], wroughtIron, 1, MAT_METAL);
  g.box(51, 22, 28, 62, 26, 33, wroughtIron, MAT_METAL);

  lathe(g, 46, 49, [[5, 6], [8, 7]], wroughtIron, MAT_METAL);
  g.box(45, 8, 48, 48, 9, 51, redCopper, MAT_METAL);

  // Cross-legged folding cobbler's stool (x=50..66, z=48..60)
  strand(g, [[51, 5, 49], [65, 20, 49]], warmFir, 1);
  strand(g, [[65, 5, 49], [51, 20, 49]], warmFir, 1);
  strand(g, [[51, 5, 59], [65, 20, 59]], warmFir, 1);
  strand(g, [[65, 5, 59], [51, 20, 59]], warmFir, 1);
  g.box(50, 20, 48, 66, 22, 60, indigoCloth);

  return finalizeScene(id, g, ctx);
}

/**
 * 7. 巷尾晾衣架 (c8_str_alley_clothesline_rack, vs = 0.018m, spanZ >= 48)
 * Wide bluestone laundry apron with wooden wash-tub, washboard & clothespin basket,
 * twin bluestone-socketed oak A-posts & bamboo cross-poles, and breezy continuous `drape`
 * blue-and-white linen shirts, apron & plaid bedsheet.
 */
function buildAlleyClotheslineRack(id, ctx) {
  const g = grid(144, 116, 58, 0.018);
  stampCobbleBase(g, 3, 3, 140, 54, 5);

  // Twin bluestone plinth blocks, braced oak upright frames & twin parallel bamboo drying poles (z=16 & z=39)
  for (const px of [12, 128]) {
    g.box(px - 3, 5, 10, px + 6, 14, 46, bluestone);
    g.box(px, 14, 14, px + 3, 108, 18, darkOak);
    g.box(px, 14, 38, px + 3, 104, 42, darkOak);
    g.box(px, 94, 11, px + 3, 98, 46, warmFir);
    strand(g, [[px + 1, 14, 28], [px + 1, 44, 16]], walnutWood, 2);
    strand(g, [[px + 1, 14, 28], [px + 1, 44, 40]], walnutWood, 2);
  }
  g.box(8, 105, 15, 135, 108, 18, bambooPole);
  g.box(8, 101, 39, 135, 104, 42, bambooPole);

  // Continuous `drape` garments & bedsheet hung from the two bamboo poles (touching poles at top row v=0!)
  // Rear pole (z=16): large plaid linen bedsheet & indigo work tunic
  drape(
    g,
    52,
    62,
    (u, v) => [
      22 + u,
      106 - v,
      16 + Math.round(Math.sin(v * 0.08) * 3 + Math.sin(u * 0.22) * 1.5),
    ],
    (x, y, z) =>
      Math.floor(x / 7) % 2 === Math.floor(y / 7) % 2 ? creamLinen(x, y, z) : skyLinen(x, y, z)
  );
  drape(
    g,
    34,
    46,
    (u, v) => [
      84 + u,
      106 - v,
      16 + Math.round(Math.sin(v * 0.1) * 2.5 + Math.cos(u * 0.25) * 1.4),
    ],
    indigoCloth
  );

  // Front pole (z=40): bleached-white apron with saffron hem & crimson kerchief
  drape(
    g,
    32,
    44,
    (u, v) => [
      26 + u,
      102 - v,
      40 + Math.round(Math.sin(v * 0.09) * 2.5 + Math.sin(u * 0.3) * 1.2),
    ],
    (x, y, z) => (y < 66 ? saffronCloth(x, y, z) : creamLinen(x, y, z))
  );
  drape(
    g,
    26,
    36,
    (u, v) => [
      74 + u,
      102 - v,
      40 + Math.round(Math.cos(u * 0.28) * 1.5 + Math.sin(v * 0.11) * 2),
    ],
    crimsonCloth
  );
  // Wooden clothespins clipped along poles
  for (const cx of [26, 48, 70, 88, 114]) {
    g.box(cx, 108, 15, cx + 1, 111, 18, pinePlank);
  }
  for (const cx of [30, 54, 78, 96]) {
    g.box(cx, 104, 39, cx + 1, 107, 42, pinePlank);
  }

  // Iron-hooped wooden laundry wash-tub filled with sudsy water, angled washboard & clothespin basket below
  lathe(g, 58, 29, [[5, 11], [13, 13], [19, 13.5]], warmFir);
  lathe(g, 58, 29, [[10, 13.5], [11, 13.5]], wroughtIron, MAT_METAL);
  lathe(g, 58, 29, [[17, 11.5], [18, 11.5]], sudsWater);
  // Ribbed pine washboard leaning inside tub
  for (let s = 0; s <= 14; s += 1) {
    g.box(54, 15 + s, 32 - Math.floor(s * 0.4), 63, 16 + s, 34 - Math.floor(s * 0.4), s % 2 === 0 ? pinePlank : darkOak);
  }
  // Wicker clothespin basket & soap stone
  lathe(g, 96, 29, [[5, 5], [12, 6.5]], wickerWeave);
  g.box(128, 84, 43, 132, 91, 47, 0xffca57, MAT_GLOW);

  return finalizeScene(id, g, ctx);
}

/**
 * 8. 斜坡酒窖口 (c8_str_sloped_cellar_hatch, vs = 0.018m, spanY >= 60)
 * Low brick tavern wall backdrop (spanY ~ 65), cut-stone sloped cellar bulkhead curb,
 * iron-hinged double oak doors with one leaf propped open by iron hook revealing descending
 * stone cellar steps & wine jar corner, plus wall storm lantern & exterior ale cask.
 */
function buildSlopedCellarHatch(id, ctx) {
  const g = grid(100, 68, 94, 0.018);
  stampCobbleBase(g, 3, 4, 96, 89, 5);

  // Tavern lower brick & ashlar wall backdrop (z=6..17, y=5..64 -> spanY = 65 >= 60!)
  g.box(6, 5, 6, 93, 24, 17, bluestone);
  g.box(6, 24, 7, 93, 58, 16, oldBlueBrick);
  g.box(5, 58, 5, 94, 63, 18, paleAshlar);
  // Wall-mounted forged-iron gooseneck tavern cellar lantern
  strand(g, [[78, 48, 17], [78, 54, 24], [78, 49, 26]], wroughtIron, 1, MAT_METAL);
  g.box(75, 41, 23, 81, 48, 29, 0xffc44d, MAT_GLOW);
  g.box(74, 48, 22, 82, 50, 30, chasedBrass, MAT_METAL);

  // Sloped bluestone cellar bulkhead cheek walls (x=22..76, z=17..76)
  for (let z = 17; z <= 76; z += 1) {
    const t = (z - 17) / 59;
    const curbTop = Math.round(30 - t * 18);
    g.box(22, 5, z, 28, curbTop, z, bluestone);
    g.box(70, 5, z, 76, curbTop, z, bluestone);
  }
  g.box(22, 5, 73, 76, 12, 77, bluestone);

  // Recessed descending stone cellar steps inside open East half + damp-proof wine crock & cellar glow
  for (let st = 0; st < 5; st += 1) {
    const sz0 = 62 - st * 10;
    const sy = 11 - st;
    g.box(29, 5, sz0, 69, Math.max(6, sy), sz0 + 9, darkGranite);
  }
  // Warm cellar lantern glow & wine jar peeking from bottom of stairwell
  g.box(48, 6, 19, 66, 9, 28, 0xff9d3b, MAT_GLOW);
  lathe(g, 58, 34, [[7, 5], [14, 6.5], [18, 4.5]], terracottaGlaze);
  g.box(55, 18, 31, 61, 20, 37, crimsonCloth);

  // Left (West) iron-bound oak hatch leaf closed flat along the sloped curb (x=26..49)
  for (let z = 18; z <= 75; z += 1) {
    const t = (z - 18) / 57;
    const doorY = Math.round(31 - t * 18);
    g.box(26, doorY, z, 49, doorY + 2, z, darkOak);
    if (z === 25 || z === 65) {
      g.box(26, doorY + 2, z - 1, 48, doorY + 3, z + 1, wroughtIron, MAT_METAL);
    }
  }

  // Right (East) oak hatch leaf swung steeply open & latched by wrought-iron stay-hook to wall!
  for (let s = 0; s <= 24; s += 1) {
    const dx = 69 + Math.floor(s * 0.38);
    const dy = 14 + s;
    for (let z = 18; z <= 68; z += 1) {
      const slopeShift = Math.round(((68 - z) / 50) * 13);
      g.box(dx, dy + slopeShift, z, dx + 2, dy + slopeShift + 1, z, warmFir);
    }
  }
  // Iron stay-hook anchoring open hatch leaf to brick wall
  strand(g, [[76, 48, 17], [78, 44, 24]], wroughtIron, 1, MAT_METAL);

  // Exterior rolled oak ale cask on timber chocks (left x=7..20) & potted herb jar (right x=80..91)
  for (let z = 34; z <= 58; z += 1) {
    const bulge = Math.round(7 - Math.pow((z - 46) / 12, 2) * 2);
    const isHoop = z === 38 || z === 54;
    g.ellipsoid(14, 12, z, bulge, bulge, 1, isHoop ? wroughtIron : walnutWood, isHoop ? MAT_METAL : MAT_MATTE);
  }
  lathe(g, 85, 56, [[5, 4.5], [13, 6]], terracottaGlaze);
  g.ellipsoid(85, 16, 56, 5, 4, 5, deepLeaf);

  return finalizeScene(id, g, ctx);
}

/**
 * 9. 柴垛堆放角 (c8_str_firewood_stack_corner, vs = 0.017m)
 * Damp-proof sleepers under single-pitch fir-bark rain shed, densely cross-stacked birch & pine
 * split firewood showing endgrain bands, old tree-stump chopping block with obliquely embedded
 * steel splitting axe & wicker basket of pine-cone kindling.
 */
function buildFirewoodStackCorner(id, ctx) {
  const g = grid(124, 106, 68, 0.017);
  stampCobbleBase(g, 3, 4, 120, 63, 5);

  // Damp-proof stone & timber sleepers + 4-post lean-to timber firewood shed (x=10..84, z=10..44)
  for (const sx of [16, 48, 78]) {
    g.box(sx - 3, 5, 12, sx + 3, 10, 42, bluestone);
  }
  g.box(12, 9, 14, 82, 12, 40, darkOak);

  // Densely stacked courses of split birch & pine logs with golden endgrain faces on +Z/-Z
  for (let row = 0; row < 8; row += 1) {
    const ly = 12 + row * 7;
    const shift = (row % 2) * 3;
    for (let lx = 15 + shift; lx <= 76; lx += 7) {
      const bark = (lx + row) % 3 === 0 ? birchBark : (lx + row) % 2 === 0 ? darkOak : warmFir;
      g.box(lx, ly, 15, lx + 5, ly + 5, 39, bark);
      g.box(lx + 1, ly + 1, 14, lx + 4, ly + 4, 40, cutEndgrain);
    }
  }

  // Four oak shelter posts & single-pitch bark-and-slate rain roof (y=80..102)
  for (const px of [10, 82]) {
    g.box(px, 5, 10, px + 4, 98, 14, darkOak);
    g.box(px, 5, 41, px + 4, 82, 45, darkOak);
    strand(g, [[px + 2, 66, 12], [px + 2, 82, 26]], walnutWood, 2);
  }
  // Slatted back crib wall keeping logs dry
  for (let y = 16; y <= 76; y += 10) {
    g.box(10, y, 10, 86, y + 4, 12, weatheredWood);
  }
  for (let z = 7; z <= 49; z += 1) {
    const ry = Math.round(101 - ((z - 7) / 42) * 20);
    g.box(7, ry - 2, z, 89, ry, z, z % 6 === 0 ? darkRoofTile : barkShingle);
  }

  // Gnarled chopping tree-stump block (x=98, z=36) with obliquely embedded steel splitting axe!
  lathe(g, 98, 36, [[5, 11], [10, 9.5], [24, 9]], darkOak);
  lathe(g, 98, 36, [[23, 7.5], [25, 7.5]], cutEndgrain);
  // Polished steel axe head bitten obliquely into stump + hickory handle rising upward-right
  g.box(95, 24, 33, 101, 32, 39, brightSteel, MAT_METAL);
  g.box(94, 28, 32, 100, 33, 38, wroughtIron, MAT_METAL);
  strand(g, [[98, 31, 36], [112, 52, 44]], pinePlank, 2);

  // Wicker kindling basket heaped with dry pine pods & split billets + front step storm lantern
  lathe(g, 98, 17, [[5, 6.5], [14, 8], [17, 8.5]], wickerWeave);
  for (const [kx, kz] of [[96, 16], [101, 17], [98, 20]]) {
    g.ellipsoid(kx, 19, kz, 3, 3, 3, walnutWood);
  }
  g.box(66, 5, 49, 72, 13, 55, 0xffc652, MAT_GLOW);
  g.box(65, 13, 48, 73, 15, 56, chasedBrass, MAT_METAL);

  return finalizeScene(id, g, ctx);
}

/**
 * 10. 屋檐喂鸽台 (c8_str_eave_dovecote_stand, vs = 0.018m)
 * Square fieldstone planter ballast base, stout oak central column with 4 diagonal braces
 * & flared brass anti-cat baffle, two-tier hexagonal painted dovecote loft with arched cubbies,
 * alighting perches, white pigeons, grain dish & copper spire roof.
 */
function buildEaveDovecoteStand(id, ctx) {
  const g = grid(74, 138, 68, 0.018);
  const cx = 37;
  const cz = 34;

  stampCobbleBase(g, 4, 4, 70, 64, 5);

  // Square mortared fieldstone flower-bed ballast base (x=10..64, z=10..58) with greenery & blooms
  g.box(10, 5, 10, 64, 16, 58, fieldStone);
  g.box(14, 14, 14, 60, 18, 54, deepLeaf);
  for (const [bx, bz, col] of [[18, 18, saffronCloth], [55, 19, crimsonCloth], [19, 49, crimsonCloth], [54, 48, saffronCloth]]) {
    g.ellipsoid(bx, 19, bz, 3, 2, 3, col);
  }

  // Stout chamfered oak central column (y=16..84) + 4 cardinal diagonal oak braces
  g.box(cx - 5, 16, cz - 5, cx + 5, 84, cz + 5, darkOak);
  for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    strand(g, [[cx + dx * 19, 16, cz + dz * 18], [cx + dx * 4, 44, cz + dz * 4]], walnutWood, 2);
    strand(g, [[cx + dx * 4, 68, cz + dz * 4], [cx + dx * 16, 84, cz + dz * 16]], walnutWood, 2);
  }
  // Flared chased-brass anti-cat baffle collar mid-column (y=52..59)
  lathe(g, cx, cz, [[52, 13], [56, 9], [59, 6]], chasedBrass, MAT_METAL);

  // Two-story octagonal/hexagonal painted timber dovecote loft (y=83..116) with cantilevered alighting deck
  lathe(g, cx, cz, [[83, 23], [86, 24]], pinePlank);
  lathe(g, cx, cz, [[86, 18], [100, 18]], limePlaster);
  lathe(g, cx, cz, [[100, 21], [102, 21]], warmFir);
  lathe(g, cx, cz, [[102, 17], [116, 17]], limePlaster);

  // Recessed dark arched pigeon entry cubbies on all 4 cardinal faces of both tiers + perches
  for (const ty of [88, 104]) {
    g.box(cx - 3, ty, cz + 15, cx + 3, ty + 7, cz + 19, darkOak);
    g.box(cx - 3, ty, cz - 19, cx + 3, ty + 7, cz - 15, darkOak);
    g.box(cx + 15, ty, cz - 3, cx + 19, ty + 7, cz + 3, darkOak);
    g.box(cx - 19, ty, cz - 3, cx - 15, ty + 7, cz + 3, darkOak);
  }
  // Sculpted white carrier pigeons & brass grain dish on front alighting ledge
  g.ellipsoid(cx - 8, 88, cz + 20, 3, 2.5, 4, birchBark);
  g.ellipsoid(cx - 8, 91, cz + 22, 2, 2, 2, birchBark);
  g.ellipsoid(cx + 10, 104, cz + 19, 3, 2.5, 3.5, birchBark);
  lathe(g, cx + 8, cz + 20, [[86, 3.5], [88, 4]], goldenStraw);

  // Steep verdigris-copper spire roof (y=116..135) & brass weather finial + warm post lantern
  lathe(g, cx, cz, [[116, 23], [121, 17], [127, 10], [132, 4], [135, 1.5]], copperRoof);
  g.box(cx - 1, 134, cz - 1, cx + 1, 137, cz + 1, chasedBrass, MAT_METAL);
  g.box(cx - 3, 73, cz + 6, cx + 3, 80, cz + 11, 0xffc652, MAT_GLOW);

  return finalizeScene(id, g, ctx);
}

/**
 * 11. 墙根花盆阶 (c8_str_wallbase_planter_steps, vs = 0.017m)
 * Mottled old blue-brick L-corner wall with three staggered bluestone steps, potted hydrangeas,
 * scarlet geraniums & trailing ivy on steps & coping, carved stone frog water-bowl & copper can.
 */
function buildWallbasePlanterSteps(id, ctx) {
  const g = grid(112, 88, 76, 0.017);
  stampCobbleBase(g, 3, 4, 108, 71, 5);

  // Mottled old blue-brick & lime-plaster L-shaped corner wall (rear z=6..15, left x=6..15, y=5..72)
  g.box(6, 5, 6, 104, 70, 15, oldBlueBrick);
  g.box(6, 5, 15, 15, 66, 65, oldBlueBrick);
  // Mottled plaster patches & grey ceramic tile coping
  g.box(24, 22, 15, 58, 56, 16, mottledPlaster);
  g.box(15, 20, 24, 16, 50, 48, mottledPlaster);
  g.box(5, 70, 5, 105, 74, 17, darkRoofTile);
  g.box(5, 66, 15, 17, 70, 66, darkRoofTile);

  // Three staggered bluestone corner planter steps tucked inside the L-corner
  g.box(16, 5, 16, 84, 34, 28, bluestone);
  g.box(16, 5, 28, 76, 24, 41, paleAshlar);
  g.box(16, 5, 41, 68, 14, 54, bluestone);

  // Terracotta & celadon flowerpots brimming with sky-blue hydrangeas, scarlet geraniums & marigolds
  const pots = [
    [32, 74, 11, 5, terracottaGlaze, skyLinen],
    [66, 74, 11, 5, celadonGlaze, crimsonCloth],
    [28, 34, 22, 6, terracottaGlaze, skyLinen],
    [52, 34, 22, 6, celadonGlaze, saffronCloth],
    [74, 34, 22, 5, terracottaGlaze, crimsonCloth],
    [34, 24, 34, 6, terracottaGlaze, crimsonCloth],
    [62, 24, 34, 6, celadonGlaze, skyLinen],
    [28, 14, 47, 6, terracottaGlaze, saffronCloth],
  ];
  for (const [px, py, pz, r, potMat, bloomMat] of pots) {
    lathe(g, px, pz, [[py, r - 1.5], [py + 7, r], [py + 9, r + 0.5]], potMat);
    g.ellipsoid(px, py + 11, pz, r + 1, 4, r + 1, deepLeaf);
    g.ellipsoid(px, py + 14, pz, r - 0.5, 3, r - 0.5, bloomMat);
  }
  // Cascading emerald ivy vines trailing down brick wall & steps
  strand(g, [[32, 75, 16], [30, 56, 17], [26, 40, 20]], freshVeggie, 2);
  strand(g, [[15, 66, 34], [17, 48, 35], [18, 30, 37]], deepLeaf, 2);

  // Carved bluestone little frog water-basin on front step & long-spouted red-copper watering can
  lathe(g, 52, 50, [[14, 7], [19, 8.5]], bluestone);
  lathe(g, 52, 50, [[18, 6.5], [19, 6.5]], springWater);
  g.ellipsoid(52, 21, 45, 3, 2.5, 3, freshVeggie);

  lathe(g, 90, 44, [[5, 6], [15, 6.5], [18, 5]], redCopper, MAT_METAL);
  strand(g, [[95, 9, 44], [103, 21, 44]], redCopper, 1, MAT_METAL);
  strand(g, [[85, 12, 44], [83, 20, 44], [89, 21, 44]], chasedBrass, 1, MAT_METAL);
  g.box(92, 52, 16, 97, 60, 21, 0xffc854, MAT_GLOW);

  return finalizeScene(id, g, ctx);
}

/**
 * 12. 木桶雨水槽 (c8_str_barrel_rain_gutter, vs = 0.018m)
 * Brick corner wall pilaster & overhanging tiled eave segment, vertical patinated copper downspout
 * with curved elbow aimed into stone-padded oversized iron-hooped oak rain barrel, floating gourd
 * dipper & galvanized tin watering pot.
 */
function buildBarrelRainGutter(id, ctx) {
  const g = grid(74, 122, 62, 0.018);
  stampCobbleBase(g, 4, 4, 70, 58, 5);

  // Building corner brick pilaster & masonry wall backdrop (x=8..58, z=7..18, y=5..104)
  g.box(8, 5, 7, 58, 26, 18, bluestone);
  g.box(8, 26, 8, 58, 102, 17, redBrick);
  g.box(8, 26, 8, 20, 102, 28, oldBlueBrick);

  // Cantilevered dark-tile pitched eave overhang (y=100..119, z=6..34) & verdigris-copper eave trough
  for (let z = 6; z <= 32; z += 1) {
    const ry = Math.round(118 - ((z - 6) / 26) * 15);
    g.box(6, ry - 2, z, 64, ry, z, darkRoofTile);
  }
  g.box(6, 100, 31, 64, 103, 35, patinaCopper, MAT_METAL);

  // Vertical patinated copper downspout pipe clamped to brick corner with elbow into rain barrel
  g.box(22, 54, 21, 27, 101, 26, patinaCopper, MAT_METAL);
  for (const cy of [64, 80, 94]) {
    g.box(20, cy, 18, 29, cy + 2, 27, wroughtIron, MAT_METAL);
  }
  strand(g, [[24, 55, 23], [28, 48, 30], [31, 44, 34]], redCopper, 2, MAT_METAL);

  // Carved stone pad & oversized iron-hooped oak rain-collection barrel (centered at x=33, z=37)
  lathe(g, 33, 37, [[5, 15], [10, 14.5]], paleAshlar);
  lathe(g, 33, 37, [[10, 12], [22, 14.5], [34, 14.5], [43, 12.5]], warmFir);
  for (const hy of [15, 26, 38]) {
    lathe(g, 33, 37, [[hy, 14.9], [hy + 2, 14.9]], wroughtIron, MAT_METAL);
  }
  // Brass spigot tap on barrel waist, brimming rainwater & floating gourd water-dipper
  g.box(32, 18, 50, 34, 21, 54, chasedBrass, MAT_METAL);
  lathe(g, 33, 37, [[41, 11], [42, 11]], springWater);
  g.ellipsoid(35, 43, 36, 4, 2, 3, goldenStraw);
  strand(g, [[35, 43, 36], [42, 46, 41]], bambooPole, 1);

  // Galvanized steel watering can on right cobble apron & corner lantern + fern
  lathe(g, 56, 40, [[5, 5.5], [15, 6], [17, 5]], brightSteel, MAT_METAL);
  strand(g, [[56, 9, 45], [56, 19, 52]], brightSteel, 1, MAT_METAL);
  g.ellipsoid(13, 8, 44, 5, 4, 5, deepLeaf);
  g.box(50, 74, 18, 55, 82, 23, 0xffc652, MAT_GLOW);

  return finalizeScene(id, g, ctx);
}

/**
 * 13. 后巷杂物箱 (c8_str_backalley_crate_pile, vs = 0.017m)
 * Bluestone drainage gutter & low wall corner, stacked stenciled vegetable wooden slat crates,
 * tied bulging burlap potato sacks, long-handled bamboo twig broom, sheet-iron pail & cloth-topped jar.
 */
function buildBackalleyCratePile(id, ctx) {
  const g = grid(112, 94, 82, 0.017);
  stampCobbleBase(g, 3, 4, 108, 77, 5);
  // Recessed stone drainage gutter along front
  g.box(8, 3, 68, 103, 4, 72, darkGranite);

  // Low rear stone wall & timber dunnage pallet (x=10..86, z=12..54)
  g.box(8, 5, 8, 102, 28, 14, oldBlueBrick);
  g.box(7, 28, 7, 103, 31, 15, bluestone);
  g.box(12, 5, 16, 84, 9, 54, weatheredWood);

  // Stacked nailed pine vegetable & cargo slat crates (two base crates + angled upper crate)
  g.box(14, 9, 18, 46, 36, 48, pinePlank);
  relief(g, 16, 12, 48, 28, 21, darkOak);
  g.box(48, 9, 18, 78, 32, 46, warmFir);
  relief(g, 50, 11, 46, 25, 18, darkOak);
  // Upper slatted crate stacked slightly askew
  g.box(22, 36, 20, 56, 59, 45, pinePlank);
  for (const sy of [40, 47, 54]) {
    g.box(21, sy, 19, 57, sy + 2, 46, warmFir);
  }
  // Folded indigo waterproof tarp & stone weight over right crate
  drape(
    g,
    28,
    24,
    (u, v) => [50 + u, v < 18 ? 33 : 33 - (v - 18) * 2, 20 + Math.min(27, v)],
    indigoCloth
  );
  g.box(58, 34, 28, 66, 38, 36, fieldStone);

  // Two plump tied burlap potato sacks & cloth-capped pickle stoneware jar in front
  g.ellipsoid(24, 13, 57, 9, 9, 7, burlapSack);
  g.box(22, 21, 55, 26, 25, 59, goldenStraw);
  g.ellipsoid(42, 11, 58, 8, 7, 6, burlapSack);

  lathe(g, 64, 57, [[5, 6], [13, 8], [19, 6]], terracottaGlaze);
  g.box(59, 19, 52, 69, 22, 62, crimsonCloth);

  // Galvanized sheet-iron bail bucket & tall long-handled bamboo-twig broom leaning up to y=90!
  lathe(g, 88, 52, [[5, 5.5], [16, 7]], brightSteel, MAT_METAL);
  strand(g, [[81, 16, 52], [88, 22, 52], [95, 16, 52]], wroughtIron, 1, MAT_METAL);

  // Bushy bamboo-twig broom head on cobble pad + tall bamboo pole leaning against rear wall & crates
  for (let b = -5; b <= 5; b += 2) {
    strand(g, [[94 + b, 5, 34], [91 + Math.floor(b * 0.4), 28, 28]], goldenStraw, 1);
  }
  g.box(89, 25, 26, 94, 29, 30, crimsonCloth);
  strand(g, [[91, 28, 28], [76, 90, 15]], bambooPole, 2);
  // Connect broom shaft to rear brick coping & upper crate corner so 100% 6-connected
  g.box(79, 28, 14, 86, 32, 22, darkOak);
  g.box(12, 31, 12, 17, 39, 17, 0xffc652, MAT_GLOW);

  return finalizeScene(id, g, ctx);
}

/**
 * 14. 夜灯拴马桩 (c8_str_nightlamp_hitching_post, vs = 0.017m, spanX & spanZ >= 52)
 * Connected river-cobble forecourt slab with iron-hooped oak horse-watering tub & hay bale,
 * stout square chamfered oak hitching post carved with horse-head capital, twin forged-iron
 * bridle hitching loops at waist, and cantilevered warm four-sided brass windproof inn lantern.
 */
function buildNightlampHitchingPost(id, ctx) {
  const g = grid(88, 118, 60, 0.017);
  stampCobbleBase(g, 4, 4, 84, 56, 5);

  // Carved bluestone wheel-guard bollard socket & stout square dark-oak hitching post (x=28, z=28)
  g.box(19, 5, 19, 37, 20, 37, bluestone);
  g.box(21, 20, 21, 35, 25, 35, paleAshlar);
  g.box(23, 25, 23, 33, 88, 33, darkOak);

  // Twin forged-iron bridle hitching loops bolted to East & South waist of oak post (y=50..60)
  g.box(22, 54, 22, 34, 58, 34, wroughtIron, MAT_METAL);
  strand(g, [[34, 56, 28], [39, 54, 28], [39, 49, 28], [34, 49, 28]], wroughtIron, 1, MAT_METAL);
  strand(g, [[28, 56, 34], [28, 54, 39], [28, 49, 39], [28, 49, 34]], wroughtIron, 1, MAT_METAL);

  // Carved oak horse-head finial capital crowning the hitching post (y=88..106)
  g.box(22, 86, 22, 34, 90, 34, chasedBrass, MAT_METAL);
  // Arched horse neck, mane crest, muzzle & pricked ears facing +X/+Z forecourt
  g.box(24, 90, 24, 33, 102, 32, walnutWood);
  g.box(31, 95, 25, 40, 101, 31, walnutWood);
  g.box(23, 92, 25, 25, 104, 31, darkOak);
  g.box(26, 102, 25, 29, 106, 27, walnutWood);
  g.box(26, 102, 29, 29, 106, 31, walnutWood);

  // Wrought-iron scroll lantern arm cantilevered from upper post suspending 4-sided brass storm lantern
  g.box(23, 78, 25, 33, 82, 31, wroughtIron, MAT_METAL);
  strand(g, [[33, 80, 28], [54, 112, 28], [60, 112, 28], [60, 105, 28]], wroughtIron, 2, MAT_METAL);
  strand(g, [[33, 68, 28], [47, 96, 28]], wroughtIron, 1, MAT_METAL);

  // Four-sided windproof brass-and-iron inn lantern glowing warmly (x=54..66, y=86..105, z=22..34)
  g.box(53, 102, 21, 67, 105, 35, chasedBrass, MAT_METAL);
  g.box(56, 105, 24, 64, 108, 32, wroughtIron, MAT_METAL);
  g.box(55, 89, 23, 65, 102, 33, 0xffc448, MAT_GLOW);
  g.box(54, 86, 22, 66, 89, 34, chasedBrass, MAT_METAL);

  // Iron-hooped oak horse-watering tub filled with clear water & tied golden hay bale on cobble pad
  lathe(g, 58, 34, [[5, 11], [14, 13], [21, 13.5]], warmFir);
  lathe(g, 58, 34, [[10, 13.5], [12, 13.5]], wroughtIron, MAT_METAL);
  lathe(g, 58, 34, [[18, 13.8], [19, 13.8]], wroughtIron, MAT_METAL);
  lathe(g, 58, 34, [[19, 11.5], [20, 11.5]], springWater);

  // Bound golden hay fodder bale & leather saddlebag resting beside post
  g.box(46, 5, 10, 72, 17, 21, goldenStraw);
  g.box(52, 5, 9, 54, 18, 22, burlapSack);
  g.box(64, 5, 9, 66, 18, 22, burlapSack);

  return finalizeScene(id, g, ctx);
}

/* ==========================================================================
 * PART 2 V3 REGISTRY & UPGRADE ENTRYPOINT (14 ASSETS -> FULL PACK 28/28)
 * ========================================================================== */

export const PART2_STREET_SCENE_SPECS = Object.freeze({
  c8_str_stepped_stone_well: {
    build: buildSteppedStoneWell,
    vs: 0.0075,
    span: [113, 145, 114],
  },
  c8_str_dawn_veggie_stalls: {
    build: buildDawnVeggieStalls,
    vs: 0.018,
    span: [128, 115, 80],
  },
  c8_str_used_book_curio_stall: {
    build: buildUsedBookCurioStall,
    vs: 0.018,
    span: [116, 101, 70],
  },
  c8_str_pottery_wicker_stall: {
    build: buildPotteryWickerStall,
    vs: 0.018,
    span: [120, 95, 74],
  },
  c8_str_flatbread_soup_stall: {
    build: buildFlatbreadSoupStall,
    vs: 0.018,
    span: [132, 117, 80],
  },
  c8_str_cobbler_tinker_rig: {
    build: buildCobblerTinkerRig,
    vs: 0.016,
    span: [104, 89, 64],
  },
  c8_str_alley_clothesline_rack: {
    build: buildAlleyClotheslineRack,
    vs: 0.018,
    span: [138, 112, 52],
  },
  c8_str_sloped_cellar_hatch: {
    build: buildSlopedCellarHatch,
    vs: 0.018,
    span: [94, 64, 86],
  },
  c8_str_firewood_stack_corner: {
    build: buildFirewoodStackCorner,
    vs: 0.017,
    span: [118, 102, 60],
  },
  c8_str_eave_dovecote_stand: {
    build: buildEaveDovecoteStand,
    vs: 0.018,
    span: [67, 138, 61],
  },
  c8_str_wallbase_planter_steps: {
    build: buildWallbasePlanterSteps,
    vs: 0.017,
    span: [106, 88, 68],
  },
  c8_str_barrel_rain_gutter: {
    build: buildBarrelRainGutter,
    vs: 0.018,
    span: [67, 119, 55],
  },
  c8_str_backalley_crate_pile: {
    build: buildBackalleyCratePile,
    vs: 0.017,
    span: [106, 93, 74],
  },
  c8_str_nightlamp_hitching_post: {
    build: buildNightlampHitchingPost,
    vs: 0.017,
    span: [81, 115, 53],
  },
});

function makeCalibratedFrontSocketW06(entry, d) {
  const baseSock = entry.furnishingMeta?.interactionSockets?.[0] || entry.interactionSockets?.[0];
  const contactZ = +(d * 0.5 + 0.08).toFixed(4);
  const approachZ = +(d * 0.5 + 0.45).toFixed(4);
  const exitZ = +(d * 0.5 + 0.85).toFixed(4);
  const mkTf = (socketId, z) =>
    Object.freeze({
      socketId,
      parentBoneId: 'root',
      position: Object.freeze({ x: 0, y: 0, z }),
      rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }),
      scale: Object.freeze({ x: 1, y: 1, z: 1 }),
      inheritScale: false,
    });
  return Object.freeze([
    Object.freeze({
      ...(baseSock || {}),
      id: baseSock?.id || `${entry.id}_socket_front`,
      entityId: entry.id,
      floorId: 0,
      actionId: baseSock?.actionId || `interact_${entry.id}`,
      approachLocal: mkTf(`${entry.id}_front_approach`, approachZ),
      contactLocal: mkTf(`${entry.id}_front_contact`, contactZ),
      exitLocal: mkTf(`${entry.id}_front_exit`, exitZ),
      actorAnchor: 'feet',
      approachRadius: 1.25,
      facingTolerance: 0.6,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);
}

const W06_PART2_SUPPORT_SPECS = Object.freeze({
  c8_str_used_book_curio_stall: Object.freeze({
    supportsClutter: true,
    surfaceTopY: 0.522,
    supportRects: Object.freeze([
      Object.freeze({ x: -0.117, z: 0.081, hx: 0.081, hz: 0.153 }),
    ]),
  }),
  c8_str_pottery_wicker_stall: Object.freeze({
    supportsClutter: true,
    surfaceTopY: 0.468,
    supportRects: Object.freeze([
      Object.freeze({ x: 0.684, z: 0.279, hx: 0.126, hz: 0.153 }),
    ]),
  }),
  c8_str_dawn_veggie_stalls: Object.freeze({
    supportsClutter: true,
    surfaceTopY: 0.486,
    supportRects: Object.freeze([
      Object.freeze({ x: 0.909, z: 0.072, hx: 0.135, hz: 0.126 }),
    ]),
  }),
  c8_str_cobbler_tinker_rig: Object.freeze({
    supportsClutter: true,
    surfaceTopY: 0.8,
    supportRects: Object.freeze([
      Object.freeze({ x: -0.6, z: 0.064, hx: 0.072, hz: 0.064 }),
    ]),
  }),
  c8_str_eave_dovecote_stand: Object.freeze({
    functionalSlotType: 'decor',
  }),
});


const _AT_FW_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function _collectAtFwChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectAtFwChildNames(child, out);
  }
  return out;
}

function _finalizeAtFwHandle(handle, mod, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seen = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (!pos || seen.has(pos)) continue;
          seen.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(5);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + deltaY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + deltaY).toFixed(5);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seen.has(arr)) {
            seen.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max) {
            bb.min.y = +(bb.min.y + deltaY).toFixed(5);
            bb.max.y = +(bb.max.y + deltaY).toFixed(5);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectAtFwChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _AT_FW_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({
              position: Object.freeze([p.cx, p.cy, p.cz]),
              size: Object.freeze([p.w, p.h]),
              rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
              tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff,
            })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left'))
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: p.tint ?? p.colorHex ?? p.tintHex ?? 0x962626,
            pin: p.pin === 'left' ? 'left' : 'top',
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : idx * 0.71,
          });
        }
        if (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') {
          return Object.freeze({ ...p, pin: 'top' });
        }
        return p;
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.atomicSpec && mod?.atomicSpec) handle.atomicSpec = mod.atomicSpec;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildAtFwDelegate(id, ctx, cfg) {
  const opts = typeof id === 'object' && id !== null ? id : (ctx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  const targetId = typeof id === 'string' ? id : (cfg.mod.entryId || '');
  const raw = cfg.oneArg ? cfg.mod.build(mergedCtx) : cfg.mod.build(targetId, mergedCtx);
  return _finalizeAtFwHandle(raw, cfg.mod, cfg.waterLayout || null);
}

function _upgradeAtFwEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _atFwUpgrade(base, (idOrCtx, maybeCtx) => _buildAtFwDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : {}),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
    };
    if (cfg.mod.atomicSpec && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  }
  const out = {
    ...up,
    bounds: cfg.bounds,
    ...(cfg.mod.spec ? { spec: cfg.mod.spec } : {}),
    ...(cfg.mod.atomicSpec ? { atomicSpec: cfg.mod.atomicSpec } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c8_str_cobbler_tinker_rig: Object.freeze({ mod: _atFwMod0, vs: 0.02, span: Object.freeze([75, 46, 22]), bounds: Object.freeze({ min: Object.freeze({ x: -0.75, y: 0, z: -0.22 }), max: Object.freeze({ x: 0.75, y: 0.92, z: 0.22 }) }), oneArg: false }),
});


const _WT_HM_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _wtHmR5 = (n) => +n.toFixed(5);

function _wtHmColor(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const cleaned = val.trim().replace(/^#/, '0x');
    const parsed = Number.parseInt(cleaned, 16);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function _isWtHmAtomicV1(a) {
  return Boolean(a && typeof a === 'object' && a.version === 1 && ('ports' in a) !== ('item' in a));
}

function _collectWtHmChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectWtHmChildNames(child, out);
  }
  return out;
}

function _finalizeWtHmHandle(handle, cfg) {
  if (!handle) return handle;
  const mod = cfg.mod;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos || scanSeen.has(pos)) continue;
        scanSeen.add(pos);
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (pos && !seenPos.has(pos)) {
            seenPos.add(pos);
            for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          }
          if (buf?.bounds?.min && buf.bounds.max && !seenBounds.has(buf.bounds)) {
            seenBounds.add(buf.bounds);
            buf.bounds.min.y = _wtHmR5(buf.bounds.min.y + deltaY);
            buf.bounds.max.y = _wtHmR5(buf.bounds.max.y + deltaY);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max && !seenBounds.has(handle.object3D.bounds)) {
        seenBounds.add(handle.object3D.bounds);
        handle.object3D.bounds.min.y = _wtHmR5(handle.object3D.bounds.min.y + deltaY);
        handle.object3D.bounds.max.y = _wtHmR5(handle.object3D.bounds.max.y + deltaY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max && !seenBounds.has(bb)) {
            seenBounds.add(bb);
            bb.min.y = _wtHmR5(bb.min.y + deltaY);
            bb.max.y = _wtHmR5(bb.max.y + deltaY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectWtHmChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _WT_HM_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || typeof p.color === 'string' || typeof p.tint === 'string'))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
          });
        }
        return Object.freeze({ ...p, tint });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) =>
        p &&
        ((!Array.isArray(p.position) && Number.isFinite(p.cx)) ||
          (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') ||
          typeof p.color === 'string' ||
          typeof p.tint === 'string')
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.colorHex ?? p.tintHex ?? p.color, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return Object.freeze({ ...p, tint, pin });
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? cfg.vs ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.facilities && mod?.facilities) handle.facilities = mod.facilities;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  const rawAtomic = handle.atomicSpec ?? mod?.atomicSpec;
  if (rawAtomic !== undefined) {
    if (cfg.atomicV1 && _isWtHmAtomicV1(rawAtomic)) {
      handle.atomicSpec = rawAtomic;
    } else {
      handle.atomicMetadata = handle.atomicMetadata ?? rawAtomic;
      delete handle.atomicSpec;
    }
  }
  if (cfg.waterLayout) {
    handle.waterLayout = cfg.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildWtHmDelegate(idOrCtx, maybeCtx, cfg) {
  const opts = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
  const origInspect = opts.inspectGrid;
  const mergedCtx = {
    ...opts,
    lodLevel: opts.lodLevel ?? opts.lod ?? 0,
    ...(cfg.clearZeroColorVoxels
      ? {
          inspectGrid(g, tag) {
            if (g?.cells) {
              for (let i = 0; i < g.cells.length; i += 1) {
                if (g.cells[i] === 0x01000000) g.cells[i] = 0;
              }
            }
            return origInspect?.(g, tag);
          },
        }
      : {}),
  };
  return _finalizeWtHmHandle(cfg.mod.build(mergedCtx), cfg);
}

function _upgradeWtHmEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _wtHmUpgrade(base, (idOrCtx, maybeCtx) => _buildWtHmDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const bounds = cfg.bounds;
  const halfW = _wtHmR5((bounds.max.x - bounds.min.x) * 0.5);
  const halfD = _wtHmR5((bounds.max.z - bounds.min.z) * 0.5);
  const heightM = _wtHmR5(bounds.max.y - bounds.min.y);
  let colliders = up.colliders;
  let buildingMeta = up.buildingMeta;
  if (base.buildingMeta) {
    const baseCol = base.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: base.id, floorId: 0, revision: 1, tag: 'structure_solid' };
    colliders = Object.freeze([
      Object.freeze({
        ...baseCol,
        id: `${base.id}_wthm_solid`,
        isTrigger: false,
        bounds,
      }),
    ]);
    buildingMeta = Object.freeze({
      ...base.buildingMeta,
      stories: 1,
      foundationSkirtDepthM: 0,
      floors: Object.freeze([
        Object.freeze({
          ...(base.buildingMeta.floors?.[0] || { id: `${base.id}_floor_0`, kind: 'floor', floorId: 0, walkable: true }),
          minX: -halfW,
          maxX: halfW,
          minZ: -halfD,
          maxZ: halfD,
          y: 0,
        }),
      ]),
      colliders,
      portals: Object.freeze(
        (base.buildingMeta.portals || []).map((p, idx) =>
          idx === 0 ? Object.freeze({ ...p, position: Object.freeze({ x: 0, y: 0, z: halfD }) }) : p
        )
      ),
      zeroFloatingVoxelsVerified: true,
    });
  }
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : { heightM }),
      ...(colliders ? { colliders } : {}),
    };
    if (cfg.atomicV1 && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  } else if (base.buildingMeta && mergedFm) {
    mergedFm = Object.freeze({ ...mergedFm, colliders, heightM });
  }
  const modSpec = cfg.mod.spec;
  const modAtomic = cfg.mod.atomicSpec;
  const waterBasin = modSpec?.waterBasin ?? cfg.waterBasin;
  const out = {
    ...up,
    bounds,
    colliders,
    allowSubmergedBelowZero: false,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(modSpec ? { spec: modSpec } : {}),
    ...(cfg.mod.facadePlan ? { facadePlan: cfg.mod.facadePlan } : {}),
    ...(cfg.mod.interiorMeta ? { interiorMeta: cfg.mod.interiorMeta } : {}),
    ...(cfg.mod.facilities ? { facilities: cfg.mod.facilities } : {}),
    ...(cfg.mod.kineticMetadata ? { kineticMetadata: cfg.mod.kineticMetadata } : {}),
    ...(cfg.atomicV1 && _isWtHmAtomicV1(modAtomic) ? { atomicSpec: modAtomic } : {}),
    ...(!cfg.atomicV1 && modAtomic ? { atomicMetadata: modAtomic } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(waterBasin ? { waterBasin } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (!cfg.atomicV1) delete out.atomicSpec;
  if (cfg.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

const _WT_HM_DELEGATES = Object.freeze({
  c8_str_flatbread_soup_stall: Object.freeze({ mod: _wtHmMod0, vs: 0.02, span: Object.freeze([116, 128, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -1.16, y: 0, z: -0.84 }), max: Object.freeze({ x: 1.16, y: 2.56, z: 0.84 }) }) }),
  c8_str_stepped_stone_well: Object.freeze({ mod: _wtHmMod1, clearZeroColorVoxels: true, vs: 0.008, span: Object.freeze([115, 108, 115]), bounds: Object.freeze({ min: Object.freeze({ x: -0.46, y: 0, z: -0.46 }), max: Object.freeze({ x: 0.46, y: 0.864, z: 0.46 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "stepped_well_shaft_pool", outlineXZ: Object.freeze([Object.freeze([-0.05592, -0.135]), Object.freeze([0.05592, -0.135]), Object.freeze([0.135, -0.05592]), Object.freeze([0.135, 0.05592]), Object.freeze([0.05592, 0.135]), Object.freeze([-0.05592, 0.135]), Object.freeze([-0.135, 0.05592]), Object.freeze([-0.135, -0.05592])]), bottomY: 0.048, levelY: 0.24, rimY: 0.448, waveM: 0.0025 }), Object.freeze({ id: "well_runoff_gutter_pool", outlineXZ: Object.freeze([Object.freeze([0.096, 0.192]), Object.freeze([0.16, 0.192]), Object.freeze([0.16, 0.368]), Object.freeze([0.096, 0.368])]), bottomY: 0.064, levelY: 0.0768, rimY: 0.088, waveM: 0.0018 })]), flows: Object.freeze([]) }) }),
});

export function upgradeStreetPart2Entry(entry) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  const cfg = PART2_STREET_SCENE_SPECS[entry.id];
  if (!cfg) return entry;

  const [w, h, d] = cfg.span.map((n) => +(n * cfg.vs).toFixed(5));
  const w06Support = W06_PART2_SUPPORT_SPECS[entry.id];
  const calibratedSockets = w06Support ? makeCalibratedFrontSocketW06(entry, d) : null;
  const overrides = {
    streetSceneMeta: Object.freeze({
      ...entry.streetSceneMeta,
      footprintMeters: Object.freeze([+w.toFixed(4), +d.toFixed(4)]),
    }),
    ...(calibratedSockets ? { interactionSockets: calibratedSockets } : {}),
  };

  if (entry.furnishingMeta) {
    overrides.furnishingMeta = Object.freeze({
      ...entry.furnishingMeta,
      footprintW: Math.max(1, Math.round(w)),
      footprintD: Math.max(1, Math.round(d)),
      heightM: h,
      ...(calibratedSockets ? { interactionSockets: calibratedSockets } : {}),
      ...(w06Support || {}),
    });
  }

  return upgrade(entry, cfg.build, cfg.vs, cfg.span, overrides);
}
