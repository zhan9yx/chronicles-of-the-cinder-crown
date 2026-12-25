/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/mastercraftPart3.js
 * Session 2 Voxel V3 Wave 11 Carbon-07 (Part 3 of 3 -> 54/54 Full-Pack V3 Completion):
 *   - 14 Summer, Autumn, Winter & Subterranean Croplands, Trellises & Warmhouse Herb Beds (`05_SKILL`)
 *   - 4 Full-Canopy Orchard Fruit Trees (`honey_peach`, `crisp_red_apple`, `golden_honey_pear`, `glen_nectar`,
 *     strictly enforcing `y >= 3.5m..4.0m` and `min(w, d) >= 0.72 * y` with zero POLE_TREE issues)
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero middle-dot characters, zero third-party IP or forbidden metal terms.
 * - Zero smooth-primitive vocabulary, zero top-level Three.js or VoxelCraftGrid allocations.
 */

import {
  finish,
  grid,
  lathe,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const MAT_GLOW = 'emissive_rune';

/* ==========================================================================
 * Quantized Directional Agricultural, Orchard, Stone, Timber & Crop Painters
 * ========================================================================== */

const P = Object.freeze({
  // Soils, stone kerbs, frost, paddy water & warmhouse glass
  darkLoam: paint('ashlar', 0x473122),
  moistFurrow: paint('ashlar', 0x5e422f),
  sandyLoam: paint('thatch', 0x7d5d41),
  redEarth: paint('thatch', 0x6e3f2b),
  paddyMud: paint('tile', 0x3d362c),
  paddyWater: paint('glaze', 0x2c6e7d),
  warmSpring: paint('glaze', 0x34b3ba),
  bluestone: paint('ashlar', 0x606b78),
  slateDark: paint('ashlar', 0x333c4a),
  fieldstoneWarm: paint('ashlar', 0x7d7468),
  frostCrust: paint('plaster', 0xd7e3ee),
  rimeSnow: paint('plaster', 0xf0f6fc),
  coldframeGlass: paint('glaze', 0xb8e8f5),

  // Timbers, tree barks, bamboo & woven wicker
  oakTimber: paint('timber', 0x754c2e),
  oakDark: paint('timber', 0x4d311d),
  pineBoard: paint('timber', 0xb88754),
  greenBamboo: paint('timber', 0x6c963b),
  dryStraw: paint('thatch', 0xd9ae4a),
  wickerGold: paint('thatch', 0xc2964c),
  peachBark: paint('timber', 0x573629),
  appleBark: paint('timber', 0x593d2b),
  pearBark: paint('timber', 0x4f3b2e),
  glenSilverBark: paint('timber', 0x5a606b),
  rottenNurseLog: paint('timber', 0x543824),

  // Foliage, stalks, herbs & winter greens
  sproutLime: paint('scale', 0x88cc33),
  lushGreen: paint('scale', 0x358236),
  deepGreen: paint('scale', 0x1e5422),
  autumnGoldLeaf: paint('thatch', 0xdba02c),
  cabbageOuter: paint('scale', 0x1f523e),
  cabbageJade: paint('scale', 0x68bf8e),
  cabbageHeart: paint('plaster', 0xdbf5e3),
  leekWhite: paint('plaster', 0xf4f8fa),
  leekBlueGreen: paint('thatch', 0x1d6e42),
  herbSage: paint('fur', 0x4f806d),
  herbRosemary: paint('thatch', 0x2f5e4d),
  glenTealLeaf: paint('scale', 0x14635c),
  glenMintLeaf: paint('scale', 0x3ec4b2),

  // Fruits, grains, tubers, blossoms & bioluminescent mushrooms
  cornGold: paint('glaze', 0xf5be18),
  cornPale: paint('glaze', 0xfce97e),
  cornSilk: paint('thatch', 0x8f4719),
  tomatoRed: paint('glaze', 0xd92323),
  tomatoOrange: paint('glaze', 0xf26419),
  melonDarkRind: paint('glaze', 0x16592b),
  melonLightStripe: paint('glaze', 0x4ec468),
  melonRubyFlesh: paint('glaze', 0xe0283b),
  sunflowerPetal: paint('silk', 0xfcd116),
  sunflowerAmber: paint('silk', 0xe08b14),
  sunflowerDisc: paint('thatch', 0x3d1e0d),
  peachCream: paint('silk', 0xfcebc2),
  peachBlush: paint('silk', 0xf76d84),
  peachCrimson: paint('glaze', 0xd93654),
  eggplantPurple: paint('glaze', 0x42167a),
  eggplantGloss: paint('glaze', 0x762bc4),
  pumpkinOrange: paint('glaze', 0xe65c12),
  pumpkinGold: paint('glaze', 0xf59c1a),
  sweetPotatoRed: paint('thatch', 0x991b3f),
  sweetPotatoFlesh: paint('glaze', 0xf2741f),
  ricePanicleGold: paint('thatch', 0xebb026),
  grapeDeepPurple: paint('glaze', 0x531b82),
  grapeFrostBloom: paint('plaster', 0x9d7bb8),
  appleCrimson: paint('glaze', 0xc91e24),
  appleSunGold: paint('glaze', 0xf5cf47),
  pearHoneyGold: paint('glaze', 0xe6b417),
  pearCreamHighlight: paint('glaze', 0xfce97c),
  beetRuby: paint('glaze', 0x8a1338),
  beetMagentaVein: paint('silk', 0xd91e5b),
  herbBlueFlower: paint('silk', 0x7aa8f7),
  shroomIceCyan: paint('glaze', 0x4fd8f0),
  shroomFrostWhite: paint('glaze', 0xdff6fc),
  nectarAmberGlow: paint('glaze', 0xf7a416),
  nectarHoneyCore: paint('glaze', 0xffe678),
  whiteBlossom: paint('silk', 0xf7f5f0),
});

const q2 = (fn) => (x, y, z) => fn((x >> 2) << 2, (y >> 1) << 1, (z >> 2) << 2);

const PEACH_TREE_ORIGIN_Y = -0.429; // 13 cells * 0.033m = -0.429m <= -0.35m
const ORCHARD_34_ORIGIN_Y = -0.442; // 13 cells * 0.034m = -0.442m <= -0.35m
const CREVICE_SHROOM_ORIGIN_Y = -0.299; // 13 cells * 0.023m = -0.299m <= -0.25m

function finalizeFlora(id, g, ctx, originY = 0) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (y <= 14 && Math.abs(r - b) < 22 && Math.abs(r - gr) < 22) return 'stone';
    if (y <= 14 && ((r < 115 && gr < 85 && b < 70) || (r > gr + 25 && b < 75))) return 'soil';
    if (r > gr + 12 && r > 85 && b < 95 && y > 12) return 'timber';
    return 'foliage';
  });
  const h = finish(id, g, ctx);
  if (originY !== 0) {
    for (const buf of h.object3D.buffers || []) {
      const pos = buf.positions;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] = +(pos[i] + originY).toFixed(5);
      }
    }
    const shiftedBounds = {
      min: {
        x: h.bounds.min.x,
        y: +(h.bounds.min.y + originY).toFixed(5),
        z: h.bounds.min.z,
      },
      max: {
        x: h.bounds.max.x,
        y: +(h.bounds.max.y + originY).toFixed(5),
        z: h.bounds.max.z,
      },
    };
    h.bounds = shiftedBounds;
    h.object3D.bounds = shiftedBounds;
  }
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

/**
 * Shared builder for dry-laid stone-kerbed stepped high agricultural plot terraces
 * plus a corner wooden cultivar signboard & woven wicker harvest basket so every low crop
 * achieves authentic pastoral detail and `Y >= 52..60` vertical relief.
 */
function stampSteppedGardenTerrace(g, opts) {
  const {
    w,
    d,
    stoneMat = P.bluestone,
    soilMat = P.darkLoam,
    topMat = P.moistFurrow,
    signColor = P.tomatoRed,
    basketFill = P.tomatoRed,
    frost = false,
  } = opts;

  // Lower main terrace (y = 0..12) + raised rear-right stone platform (y = 0..22)
  g.box(4, 0, 5, w - 5, 11, d - 6, stoneMat);
  g.box(7, 4, 8, w - 8, 13, d - 9, soilMat);
  g.box(8, 12, 9, w - 9, 14, d - 10, topMat);

  // Raised corner stone harvest plinth on (+X, -Z) side
  const px0 = w - 26;
  const px1 = w - 5;
  const pz0 = 5;
  const pz1 = 30;
  g.box(px0, 0, pz0, px1, 21, pz1, stoneMat);
  g.box(px0 + 2, 20, pz0 + 2, px1 - 2, 23, pz1 - 2, frost ? P.frostCrust : topMat);
  if (frost) {
    g.ellipsoid(14, 14, d - 8, 8, 2, 3, P.rimeSnow);
    g.ellipsoid(w - 16, 23, 10, 7, 2, 3, P.rimeSnow);
  }

  // Rustic wooden cultivar stake-sign rising on the corner plinth to y = 55!
  const sx = w - 12;
  const sz = 11;
  g.box(sx - 1, 22, sz - 1, sx + 1, 53, sz + 1, P.oakTimber);
  g.box(sx - 7, 43, sz - 2, sx + 7, 54, sz + 2, P.pineBoard);
  g.box(sx - 5, 45, sz + 2, sx + 5, 51, sz + 3, signColor);

  // Woven wicker harvest basket with arched bamboo handle & harvested produce mound
  const bx = w - 16;
  const bz = 22;
  lathe(g, bx, bz, [[23, 5.5], [31, 7.5], [34, 8]], P.wickerGold);
  strand(g, [[bx - 7, 34, bz], [bx, 46, bz], [bx + 7, 34, bz]], P.greenBamboo, 1.0);
  lathe(g, bx, bz, [[32, 6.5], [37, 4.5]], basketFill);
}

/* ==========================================================================
 * 1. Sun-Ripened Sweet Corn Stalks (`c7_life_sweet_corn_stalks`)
 * ========================================================================== */
function buildSweetCornStalks(id, ctx) {
  const g = grid(88, 76, 74, 0.025);

  g.box(4, 0, 5, 83, 9, 68, P.bluestone);
  g.box(7, 3, 8, 80, 11, 65, P.darkLoam);
  for (const rz of [19, 37, 55]) {
    for (let x = 9; x <= 78; x += 1) {
      g.ellipsoid(x, 12, rz, 2.5, 3.5, 5.5, P.moistFurrow);
    }
  }

  // 15 tall jointed sweet-corn stalks with broad arching blades, golden tassels & husked cobs!
  for (const rz of [19, 37, 55]) {
    for (let cx = 14; cx <= 70; cx += 14) {
      const sx = cx + ((rz % 3) - 1) * 2;
      const topY = 64 + ((cx + rz) % 8);
      strand(g, [[sx, 12, rz], [sx + 1, Math.round(topY * 0.55), rz], [sx, topY, rz]], P.lushGreen, 1.8);

      // Broad opposing arching corn blades
      for (const [ly, dirX, dirZ] of [
        [24, -9, 5],
        [33, 10, -5],
        [43, -10, -4],
        [52, 9, 5],
      ]) {
        strand(
          g,
          [
            [sx, ly, rz],
            [sx + Math.round(dirX * 0.6), ly + 5, rz + Math.round(dirZ * 0.6)],
            [sx + dirX, ly - 2, rz + dirZ],
          ],
          ly > 40 ? P.sproutLime : P.lushGreen,
          1.2
        );
      }

      // Branched golden-tan apical pollen tassel
      for (const [tx, tz] of [
        [0, 0],
        [-4, 2],
        [4, -2],
      ]) {
        strand(g, [[sx, topY - 2, rz], [sx + tx, topY + 5, rz + tz]], P.dryStraw, 0.9);
      }

      // Plump golden sweet-corn ear cradled in green husk leaves + brown silk tuft!
      const cobY = 36 + (cx % 4);
      const side = cx % 4 === 0 ? -1 : 1;
      strand(g, [[sx, cobY - 3, rz], [sx + side * 4, cobY + 5, rz + 3]], P.deepGreen, 2.2);
      strand(g, [[sx + side * 2, cobY, rz + 1], [sx + side * 5, cobY + 7, rz + 4]], P.cornGold, 2.0);
      strand(g, [[sx + side * 5, cobY + 7, rz + 4], [sx + side * 7, cobY + 9, rz + 5]], P.cornSilk, 1.0);
    }
  }

  // Front-right harvest basket brimming with husked golden corn cobs
  lathe(g, 74, 20, [[11, 6], [19, 8], [22, 8.5]], P.wickerGold);
  for (const [ox, oz] of [
    [-2, -1],
    [2, 1],
    [0, 3],
  ]) {
    strand(g, [[74 + ox, 20, 20 + oz], [75 + ox, 28, 21 + oz]], P.cornGold, 2.0);
  }

  _w23aAttachAndPrune26(g);
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (y > 12 && r > 175 && gr > 135 && b < 85) return 'foliage';
    if (y >= 34 && r > 110 && r > gr + 40 && b < 50) return 'foliage';
    if (gr > r + 6 && gr > b + 4) return 'foliage_leaf';
    if (y >= 11 && y <= 23 && x >= 62 && z <= 32 && r > 130 && gr > 100 && b < 100) return 'timber';
    if (r > gr + 14 && r > 80 && y > 10) return 'timber';
    if (y <= 14 && b >= gr && gr >= r && b - r <= 40) return 'stone';
    return 'soil';
  });
  return finalizeFlora(id, g, ctx);
}

/* ==========================================================================
 * 2. Sun-Red Ripe Tomato Timber Trellis (`c7_life_ripe_tomato_trellis`)
 * ========================================================================== */
function buildRipeTomatoTrellis(id, ctx) {
  const g = grid(88, 74, 66, 0.025);

  g.box(4, 0, 6, 83, 9, 59, P.fieldstoneWarm);
  g.box(7, 3, 9, 80, 12, 56, P.darkLoam);
  for (const rz of [20, 45]) {
    g.box(10, 11, rz - 5, 77, 15, rz + 5, P.moistFurrow);
  }

  // 5-pair green-bamboo A-frame cross-trellis + top & mid horizontal bamboo tie-poles (y up to 70!)
  for (let px = 14; px <= 74; px += 15) {
    strand(g, [[px, 12, 17], [px, 68, 33]], P.greenBamboo, 1.4);
    strand(g, [[px, 12, 48], [px, 68, 32]], P.greenBamboo, 1.4);
    g.ellipsoid(px, 64, 33, 2.2, 2.0, 2.2, P.dryStraw);
  }
  strand(g, [[10, 65, 33], [78, 65, 33]], P.greenBamboo, 1.4);
  strand(g, [[11, 39, 25], [77, 39, 25]], P.greenBamboo, 1.1);
  strand(g, [[11, 39, 41], [77, 39, 41]], P.greenBamboo, 1.1);

  // Lush climbing tomato foliage, bright yellow flower trusses & clusters of glossy red/orange tomatoes!
  for (let vx = 16; vx <= 72; vx += 11) {
    for (const side of [-1, 1]) {
      const baseZ = side < 0 ? 20 : 45;
      strand(
        g,
        [
          [vx, 14, baseZ],
          [vx + 2, 38, 33 + side * 8],
          [vx - 1, 59, 33 + side * 3],
        ],
        P.lushGreen,
        2.0
      );
      for (const fy of [24, 36, 48, 57]) {
        const fz = Math.round(33 + side * (12 - ((fy - 14) / 50) * 9));
        g.ellipsoid(vx, fy, fz, 6.5, 4.2, 5.2, (x, y, z) =>
          y > fy + 1 ? P.lushGreen(x, y, z) : P.deepGreen(x, y, z)
        );
        if (fy >= 55) {
          g.ellipsoid(vx + 2, fy + 3, fz + side * 2, 2.0, 1.5, 2.0, P.cornPale);
        } else {
          const tMat = (vx + fy) % 3 === 0 ? P.tomatoOrange : P.tomatoRed;
          g.ellipsoid(vx - 2, fy - 2, fz + side * 3, 3.0, 2.8, 3.0, tMat);
          g.ellipsoid(vx + 3, fy - 3, fz + side * 2, 2.7, 2.5, 2.7, P.tomatoRed);
        }
      }
    }
  }

  // Front wooden tomato harvest crate brimming with ripe red tomatoes
  g.box(68, 12, 48, 81, 21, 58, P.pineBoard);
  for (const [tx, tz] of [
    [72, 51],
    [77, 52],
    [74, 55],
  ]) {
    g.ellipsoid(tx, 22, tz, 2.8, 2.6, 2.8, P.tomatoRed);
  }

  _w23aAttachAndPrune26(g);
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (y > 12 && r > gr + 40 && r > 140) return 'crop_fruit';
    if (gr > r + 6 && gr > b + 4 && y > 10) return 'foliage_leaf';
    if (y > 8 && r > gr + 10 && r > 95 && b < 105) return 'timber';
    if (y <= 12 && Math.abs(r - b) < 28 && r > 70) return 'stone';
    return 'soil';
  });
  return finalizeFlora(id, g, ctx);
}

/* ==========================================================================
 * 3. Striped Sweet Watermelon Vine Patch (`c7_life_sandy_watermelon_patch`)
 *    Stepped sandy-loam terrace + bamboo shade hoop + signboard -> Y >= 54!
 * ========================================================================== */
function buildSandyWatermelonPatch(id, ctx) {
  const g = grid(92, 58, 78, 0.024);

  stampSteppedGardenTerrace(g, {
    w: 92,
    d: 78,
    stoneMat: P.fieldstoneWarm,
    soilMat: P.sandyLoam,
    topMat: P.sandyLoam,
    signColor: P.melonRubyFlesh,
    basketFill: P.melonDarkRind,
  });

  // Warm straw mulch cushions & sprawling lobed green watermelon vines
  for (const [mx, mz, mr] of [
    [26, 28, 12],
    [50, 48, 13],
    [24, 54, 11],
    [54, 24, 10],
  ]) {
    g.ellipsoid(mx, 14, mz, mr, 1.8, mr - 1, P.dryStraw);
    strand(g, [[40, 15, 38], [mx, 16, mz]], P.lushGreen, 1.5);
  }
  for (let lx = 14; lx <= 66; lx += 9) {
    for (let lz = 16; lz <= 62; lz += 11) {
      if (lx > 60 && lz < 32) continue;
      g.ellipsoid(lx, 16, lz, 5.2, 2.4, 4.6, (x, y, z) =>
        (x + z) % 3 === 0 ? P.sproutLime(x, y, z) : P.lushGreen(x, y, z)
      );
    }
  }

  // 4 plump tiger-striped dark/light-green round watermelons + curly vine pigtails!
  const melons = [
    [26, 22, 28, 8.5, 7.5, 7.8],
    [50, 22, 48, 9.0, 8.0, 8.2],
    [24, 21, 54, 7.5, 6.8, 7.2],
    [54, 21, 24, 7.2, 6.5, 6.8],
  ];
  for (const [wx, wy, wz, rx, ry, rz] of melons) {
    g.ellipsoid(wx, wy, wz, rx, ry, rz, (x, _y, z) => {
      const ang = Math.atan2(z - wz, x - wx);
      return Math.sin(ang * 8) > 0.25 ? P.melonLightStripe(x, wy, z) : P.melonDarkRind(x, wy, z);
    });
    strand(g, [[wx, wy + Math.round(ry), wz], [wx + 3, wy + Math.round(ry) + 3, wz - 2]], P.sproutLime, 0.9);
  }

  // Freshly halved ruby-red watermelon slice on an oak cutting board in foreground!
  g.box(64, 14, 46, 80, 16, 60, P.pineBoard);
  g.ellipsoid(72, 19, 53, 6.5, 4.5, 5.5, (x, y, z) =>
    y > 20 ? P.melonRubyFlesh(x, y, z) : P.melonDarkRind(x, y, z)
  );

  // Arched green-bamboo sun-shade trellis hoop spanning over the main melon mound
  strand(g, [[14, 14, 20], [14, 41, 38], [14, 14, 58]], P.greenBamboo, 1.2);
  strand(g, [[38, 14, 20], [38, 41, 38], [38, 14, 58]], P.greenBamboo, 1.2);
  strand(g, [[14, 41, 38], [38, 41, 38]], P.greenBamboo, 1.1);

  return finalizeFlora(id, g, ctx);
}

/* ==========================================================================
 * 4. Sun-Tracking Golden Sunflower Plot (`c7_life_sunflower_plot`)
 * ========================================================================== */
function buildSunflowerPlot(id, ctx) {
  const g = grid(88, 78, 72, 0.025);

  g.box(4, 0, 6, 83, 10, 65, P.fieldstoneWarm);
  g.box(7, 4, 9, 80, 13, 62, P.darkLoam);
  g.box(9, 12, 11, 78, 15, 60, P.moistFurrow);

  // 8 tall stout sunflower stalks crowned with tilted ray-petalled golden flower heads facing +Z!
  const stalks = [
    [20, 22, 69, 10.5],
    [43, 20, 72, 11.0],
    [66, 23, 67, 10.0],
    [31, 39, 63, 9.8],
    [56, 38, 65, 10.2],
    [18, 51, 56, 9.0],
    [44, 52, 58, 9.5],
    [69, 50, 55, 8.8],
  ];

  for (const [sx, sz, topY, headR] of stalks) {
    strand(g, [[sx, 13, sz], [sx - 1, Math.round(topY * 0.58), sz - 1], [sx, topY - 4, sz + 2]], P.lushGreen, 2.2);
    // Broad heart-shaped stem leaves
    for (const [ly, ox, oz] of [
      [25, -8, 3],
      [35, 8, -3],
      [45, -7, -4],
    ]) {
      if (ly < topY - 12) {
        g.ellipsoid(sx + ox * 0.6, ly, sz + oz * 0.6, 5.5, 2.2, 4.8, P.lushGreen);
        strand(g, [[sx, ly - 1, sz], [sx + ox, ly, sz + oz]], P.sproutLime, 1.2);
      }
    }

    // Tilted golden sunflower head: green calyx cup + 14 golden ray petals + dark seed core!
    const hy = topY - 3;
    const hz = sz + 3;
    g.ellipsoid(sx, hy, hz - 2, headR * 0.58, headR * 0.58, 2.6, P.deepGreen);
    for (let k = 0; k < 14; k += 1) {
      const a = (k / 14) * Math.PI * 2;
      const px = sx + Math.cos(a) * headR;
      const py = hy + Math.sin(a) * headR * 0.92;
      const pz = hz + Math.sin(a) * 1.8;
      strand(
        g,
        [
          [sx + Math.cos(a) * (headR * 0.45), hy + Math.sin(a) * (headR * 0.45), hz],
          [px, py, pz],
        ],
        k % 2 === 0 ? P.sunflowerPetal : P.sunflowerAmber,
        1.7
      );
    }
    g.ellipsoid(sx, hy, hz + 0.6, headR * 0.54, headR * 0.52, 2.2, P.sunflowerDisc);
  }

  _w23aAttachAndPrune26(g);
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (y > 24 && r > 180 && gr > 135 && b < 75) return 'petal_blossom';
    if (y >= 44 && r < 115 && gr < 65 && b < 45 && r > gr + 14) return 'foliage';
    if (gr > r + 6 && gr > b + 4) return 'foliage_leaf';
    if (y <= 10 && Math.abs(r - b) <= 28 && r >= 80) return 'stone';
    if (r > gr + 14 && r > 75 && y > 12) return 'timber';
    return 'soil';
  });
  return finalizeFlora(id, g, ctx);
}

/* ==========================================================================
 * 5. Rosy Honey-Juice Orchard Peach Tree (`c7_life_honey_peach_tree`)
 *    ID contains `tree` -> POLE_TREE rule active!
 *    Target: y >= 3.5m, min(w, d) >= 0.72 * y (vs = 0.033m -> ~3.56 x 3.70 x 3.50m)
 * ========================================================================== */
function buildHoneyPeachTree(id, ctx) {
  const g = grid(120, 130, 118, 0.033);
  const cx = 60;
  const cz = 59;
  const gy = 13;
  const barkQ = q2(P.peachBark);
  const leafTop = q2(P.sproutLime);
  const leafMid = q2(P.lushGreen);
  const leafDeep = q2(P.deepGreen);

  // Deep subterranean taproot + 7 asymmetric bare flaring peach buttress roots plunging to y = 0 (-0.429m)
  strand(g, [[cx, gy + 9, cz], [cx + 2, 5, cz - 1], [cx + 3, 0, cz - 2]], barkQ, 3.4);
  const rootAngles = [0.24, 1.08, 1.95, 2.86, 3.74, 4.62, 5.51];
  for (let i = 0; i < rootAngles.length; i += 1) {
    const a = rootAngles[i];
    const reach = 23 + (i % 3) * 5;
    const tipY = i % 2 === 0 ? 0 : 1;
    const midX = cx + Math.round(reach * 0.56 * Math.cos(a));
    const midZ = cz + Math.round(reach * 0.56 * Math.sin(a));
    const tipX = cx + Math.round(reach * Math.cos(a));
    const tipZ = cz + Math.round(reach * Math.sin(a));
    strand(
      g,
      [
        [cx + Math.round(4 * Math.cos(a)), gy + 14, cz + Math.round(4 * Math.sin(a))],
        [midX, gy + 2, midZ],
        [tipX, tipY, tipZ],
      ],
      barkQ,
      2.6
    );
    if (i % 3 === 0) {
      g.ellipsoid(midX, gy + 2, midZ + 2, 3.0, 1.6, 2.8, i === 0 ? P.fieldstoneWarm : leafMid);
    }
  }

  // Gnarled open-center peach trunk with 2 organic bends splitting into wide scaffold boughs
  strand(g, [[cx, gy + 1, cz], [cx + 4, gy + 22, cz - 3], [cx - 3, gy + 43, cz + 2]], barkQ, 5.8);

  const boughs = [
    [40, 2, gy + 66, 13, 8.5],
    [-40, -3, gy + 64, 13, 8.5],
    [3, 40, gy + 68, 13, 8.5],
    [-4, -39, gy + 65, 13, 8.5],
    [30, 29, gy + 80, 12.5, 8.0],
    [-31, 28, gy + 78, 12.5, 8.0],
    [29, -29, gy + 81, 12.5, 8.0],
    [-29, -28, gy + 79, 12.5, 8.0],
    [-9, 7, gy + 95, 14, 9.0],
    [10, -6, gy + 98, 14, 9.0],
  ];

  for (let i = 0; i < boughs.length; i += 1) {
    const [dx, dz, ty, rxC, ryC] = boughs[i];
    const tx = cx + dx;
    const tz = cz + dz;
    strand(
      g,
      [
        [cx - 1, gy + 39 + (i % 3) * 3, cz + 1],
        [cx + Math.round(dx * 0.55), ty - 14, cz + Math.round(dz * 0.55)],
        [tx, ty - 2, tz],
      ],
      barkQ,
      2.7
    );

    for (const [ox, oy, oz, sc] of [
      [0, 0, 0, 1.0],
      [dx >= 0 ? 5 : -5, 5, dz >= 0 ? 4 : -4, 0.78],
    ]) {
      const lx = tx + ox;
      const ly = ty + oy;
      const lz = tz + oz;
      g.ellipsoid(
        lx,
        ly,
        lz,
        Math.round(rxC * sc),
        Math.round(ryC * sc),
        Math.round((rxC - 0.5) * sc),
        (x, y, z) => {
          if (y > ly + 3 && ((x >> 1) + (z >> 1)) % 7 === 0) return P.peachBlush(x, y, z);
          return y > ly + 2 ? leafTop(x, y, z) : y < ly - 2 ? leafDeep(x, y, z) : leafMid(x, y, z);
        }
      );
    }

    // 3 plump cream-to-rosy-crimson honey peaches hanging under each bough!
    for (const [fxOff, fzOff] of [
      [-5, 3],
      [5, -4],
      [1, 5],
    ]) {
      const px = tx + fxOff;
      const pz = tz + fzOff;
      const py = ty - Math.floor(ryC) + 1;
      strand(g, [[px, py + 4, pz], [px, py, pz]], P.peachBark, 0.9);
      g.ellipsoid(px, py - 2, pz, 3.1, 3.4, 3.1, (x, y, z) =>
        y > py - 1 ? P.peachCrimson(x, y, z) : (x + z) % 2 === 0 ? P.peachBlush(x, y, z) : P.peachCream(x, y, z)
      );
    }
  }

  // Brimming bamboo harvest basket filled with rosy honey peaches nestled against front-right surface root
  const bx = cx + 14;
  const bz = cz + 12;
  strand(g, [[cx + 7, gy + 4, cz + 6], [bx, gy + 2, bz]], barkQ, 2.2);
  lathe(g, bx, bz, [[gy, 5.5], [gy + 7, 7.4], [gy + 10, 7.8]], P.wickerGold);
  lathe(g, bx, bz, [[gy + 9, 6.4], [gy + 12, 4.4]], P.peachBlush);

  return finalizeFlora(id, g, ctx, PEACH_TREE_ORIGIN_Y);
}

/* ==========================================================================
 * 6. Glossy Purple Eggplant Garden Ridge (`c7_life_purple_eggplant_ridge`)
 * ========================================================================== */
function buildPurpleEggplantRidge(id, ctx) {
  const g = grid(88, 64, 70, 0.023);

  g.box(4, 0, 6, 83, 10, 63, P.bluestone);
  g.box(7, 4, 9, 80, 13, 60, P.darkLoam);
  for (const rz of [22, 47]) {
    g.box(10, 12, rz - 6, 77, 17, rz + 6, P.moistFurrow);
  }

  // Bamboo stake support frame (y = 14..59) + 8 bushy eggplant plants hung with glossy violet eggplants!
  for (const rz of [22, 47]) {
    strand(g, [[12, 46, rz - 3], [75, 46, rz - 3]], P.greenBamboo, 1.1);
    for (let ex = 17; ex <= 71; ex += 18) {
      strand(g, [[ex - 3, 14, rz - 3], [ex - 3, 58, rz - 3]], P.greenBamboo, 1.2);
      strand(g, [[ex, 15, rz], [ex + 2, 39, rz + 1]], P.oakDark, 1.8);

      // Broad velvety grey-green foliage canopy + lavender star blossoms
      g.ellipsoid(ex + 1, 38, rz + 1, 8.5, 6.5, 7.5, (x, y, z) =>
        y > 40 ? P.herbSage(x, y, z) : P.deepGreen(x, y, z)
      );
      g.ellipsoid(ex + 4, 43, rz + 4, 2.2, 1.5, 2.2, P.grapeFrostBloom);

      // Pair of elongated glossy deep-purple eggplants with green calyx caps hanging below canopy!
      for (const [ox, oz, dropY] of [
        [-4, 4, 27],
        [5, -3, 25],
      ]) {
        const fx = ex + ox;
        const fz = rz + oz;
        strand(g, [[fx, dropY + 8, fz], [fx, dropY + 4, fz]], P.deepGreen, 1.4);
        strand(
          g,
          [
            [fx, dropY + 3, fz],
            [fx + (ox > 0 ? 1 : -1), dropY - 4, fz],
          ],
          (x, y, z) => ((x + y) % 3 === 0 ? P.eggplantGloss(x, y, z) : P.eggplantPurple(x, y, z)),
          2.6
        );
      }
    }
  }

  // Front harvest basket heaped with glossy purple eggplants
  lathe(g, 75, 34, [[13, 5.5], [21, 7.5], [24, 8]], P.wickerGold);
  strand(g, [[72, 25, 33], [78, 26, 35]], P.eggplantPurple, 2.5);

  return finalizeFlora(id, g, ctx);
}

/* ==========================================================================
 * 7. Ribbed Golden Harvest Pumpkin Patch (`c7_life_golden_pumpkin_patch`)
 *    Stepped stone & straw terrace + harvest signpost & gourd basket -> Y >= 54!
 * ========================================================================== */
function buildGoldenPumpkinPatch(id, ctx) {
  const g = grid(92, 58, 78, 0.024);

  stampSteppedGardenTerrace(g, {
    w: 92,
    d: 78,
    stoneMat: P.fieldstoneWarm,
    soilMat: P.darkLoam,
    topMat: P.moistFurrow,
    signColor: P.pumpkinOrange,
    basketFill: P.pumpkinGold,
  });

  // Straw harvest pads, trailing squash vines & broad palmate autumn leaves
  for (const [px, pz, pr] of [
    [26, 30, 14],
    [52, 50, 13],
    [23, 55, 11],
    [54, 25, 10],
  ]) {
    g.ellipsoid(px, 14, pz, pr, 1.8, pr - 1, P.dryStraw);
    strand(g, [[39, 15, 40], [px, 16, pz]], P.lushGreen, 1.6);
  }
  for (let lx = 14; lx <= 66; lx += 10) {
    for (let lz = 16; lz <= 62; lz += 12) {
      if (lx > 60 && lz < 32) continue;
      g.ellipsoid(lx, 16, lz, 5.5, 2.5, 5.0, (x, y, z) =>
        (x + z) % 4 === 0 ? P.autumnGoldLeaf(x, y, z) : P.lushGreen(x, y, z)
      );
    }
  }

  // 5 deeply ribbed golden-orange harvest pumpkins with curved woody peduncle stems!
  const pumpkins = [
    [26, 23, 30, 10.5, 8.2],
    [52, 22, 50, 9.5, 7.6],
    [23, 21, 55, 8.0, 6.6],
    [54, 21, 25, 7.6, 6.2],
    [40, 20, 38, 6.8, 5.6],
  ];
  for (const [gx, gy, gz, rad, hgt] of pumpkins) {
    for (let lobe = 0; lobe < 8; lobe += 1) {
      const a = (lobe / 8) * Math.PI * 2;
      g.ellipsoid(
        gx + Math.cos(a) * (rad * 0.34),
        gy,
        gz + Math.sin(a) * (rad * 0.34),
        rad * 0.68,
        hgt,
        rad * 0.68,
        lobe % 2 === 0 ? P.pumpkinOrange : P.pumpkinGold
      );
    }
    strand(g, [[gx, gy + Math.round(hgt) - 2, gz], [gx + 3, gy + Math.round(hgt) + 4, gz + 2]], P.oakTimber, 1.4);
  }

  return finalizeFlora(id, g, ctx);
}

/* ==========================================================================
 * 8. Red-Heart Sweet Potato High Ridge (`c7_life_red_sweet_potato_ridge`)
 *    High red-earth ridges + unearthed tubers + digging fork & basket -> Y >= 54!
 * ========================================================================== */
function buildRedSweetPotatoRidge(id, ctx) {
  const g = grid(90, 58, 74, 0.023);

  stampSteppedGardenTerrace(g, {
    w: 90,
    d: 74,
    stoneMat: P.fieldstoneWarm,
    soilMat: P.redEarth,
    topMat: P.redEarth,
    signColor: P.sweetPotatoRed,
    basketFill: P.sweetPotatoRed,
  });

  // Two high-mounded drainage red-loam ridges (`z = 26` and `z = 51`, y = 13..23)
  for (const [rz, xMax] of [
    [26, 58],
    [51, 78],
  ]) {
    for (let x = 11; x <= xMax; x += 1) {
      g.ellipsoid(x, 17, rz, 3.0, 6.0, 8.5, P.redEarth);
    }
    // Heart-shaped green sweet-potato vine carpet & pale-lilac trumpet blossoms
    for (let vx = 14; vx <= xMax - 3; vx += 7) {
      g.ellipsoid(vx, 23, rz + ((vx % 2) * 4 - 2), 5.2, 2.6, 5.0, P.lushGreen);
      if (vx % 14 === 0) {
        g.ellipsoid(vx + 2, 26, rz, 2.2, 1.8, 2.2, P.grapeFrostBloom);
      }
      // Half-unearthed plump purplish-red spindle tubers along ridge flanks!
      const tz = rz + (vx % 2 === 0 ? 6 : -6);
      strand(
        g,
        [
          [vx - 2, 19, tz],
          [vx + 3, 21, tz + 1],
        ],
        P.sweetPotatoRed,
        2.6
      );
    }
  }
  // One freshly split sweet potato revealing bright orange-honey heart flesh!
  g.ellipsoid(66, 17, 48, 4.5, 2.8, 3.2, (x, _y, _z) => (x > 66 ? P.sweetPotatoFlesh(x, 17, 48) : P.sweetPotatoRed(x, 17, 48)));

  // Wooden T-handle digging fork planted upright in front harvest furrow (y = 15..55!)
  g.box(64, 15, 37, 66, 53, 39, P.oakTimber);
  g.box(60, 52, 37, 70, 54, 39, P.pineBoard);

  return finalizeFlora(id, g, ctx);
}

/* ==========================================================================
 * 9. Water-Paddy Golden Rice Ear Plot (`c7_life_ripe_rice_paddy_plot`)
 *    Flooded clay-bunded rice paddy + heavy golden rice waves + scarecrow post -> Y >= 56!
 * ========================================================================== */
function buildRipeRicePaddyPlot(id, ctx) {
  const g = grid(92, 62, 78, 0.024);

  // Clay paddy bunds enclosing reflective shallow blue-teal paddy water (y = 0..13)
  g.box(4, 0, 5, 87, 12, 72, P.paddyMud);
  // Empty closed clay-bunded rice paddy basin (zero static water voxels; runtime fluid container)
  g.clearBox(9, 4, 10, 82, 12, 67);
  // Grassy bund top border
  for (const bz of [7, 70]) {
    g.box(6, 12, bz - 1, 85, 13, bz + 1, P.lushGreen);
  }

  // 4 dense rows of bowing golden-ripe rice hills swaying toward +X!
  for (const rz of [19, 32, 45, 58]) {
    for (let rx = 14; rx <= 72; rx += 8) {
      g.box(rx - 2, 3, rz - 2, rx + 2, 10, rz + 2, P.paddyMud);
      g.ellipsoid(rx, 10, rz, 3.2, 2.5, 3.2, P.paddyMud);
      for (const [ox, oz] of [
        [-1, -1],
        [1, 0],
        [0, 2],
      ]) {
        const sx = rx + ox;
        const sz = rz + oz;
        const h = 34 + ((rx + rz) % 6);
        strand(g, [[sx, 10, sz], [sx + 3, 25, sz], [sx + 7, h, sz + 1]], P.sproutLime, 1.0);
        // Heavy drooping golden rice panicle arch!
        strand(
          g,
          [
            [sx + 7, h, sz + 1],
            [sx + 11, h + 2, sz + 2],
            [sx + 15, h - 5, sz + 2],
          ],
          P.ricePanicleGold,
          1.7
        );
      }
    }
  }

  // Traditional wooden paddy bird-scaring straw-hatted clapper post at corner bund (y = 12..58!)
  const px = 78;
  const pz = 14;
  g.box(px - 1, 12, pz - 1, px + 1, 55, pz + 1, P.oakTimber);
  g.box(px - 11, 42, pz - 1, px + 11, 44, pz + 1, P.greenBamboo);
  // Hanging straw tassels & wide woven straw sun-hat crown
  strand(g, [[px - 10, 42, pz], [px - 10, 31, pz]], P.dryStraw, 1.3);
  strand(g, [[px + 10, 42, pz], [px + 10, 31, pz]], P.dryStraw, 1.3);
  lathe(g, px, pz, [[51, 9.5], [55, 5.5], [58, 2.0]], P.dryStraw);

  _w23aAttachAndPrune26(g);
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (y > 12 && r > 155 && gr > 125 && b < 95) return 'foliage';
    if (gr > r + 6 && gr > b + 4) return y >= 41 && y <= 45 && z <= 18 && x >= 66 ? 'timber' : 'foliage_leaf';
    if (y > 12 && x >= 75 && z <= 18 && r > gr + 12 && r < 145) return 'timber';
    if (Math.abs(r - gr) < 16 && Math.abs(gr - b) < 16 && r > 80) return 'stone';
    return 'soil';
  });
  const handle = finalizeFlora(id, g, ctx);
  if (handle && typeof handle === 'object') {
    handle.fluidContainers = Object.freeze([
      Object.freeze({
        id: 'rice_paddy_basin',
        kind: 'terraced_paddy_basin',
        fluidType: 'water',
        bounds: Object.freeze({ min: [-0.888, 0.096, -0.696], max: [0.864, 0.288, 0.672] }),
        fillRatioDefault: 0,
        dryShell: true,
        closedShell: true,
        initialMass: 0,
      }),
    ]);
  }
  return handle;
}

/* ==========================================================================
 * 10. Trellised Purple Wine-Grape Vine (`c7_life_purple_wine_grape_rack`)
 * ========================================================================== */
function buildPurpleWineGrapeRack(id, ctx) {
  const g = grid(90, 74, 66, 0.025);
  const cz = 33;

  // Gravel-loam vineyard terrace & dressed bluestone post plinths (y = 0..10)
  g.box(5, 0, 10, 84, 6, 55, P.fieldstoneWarm);
  g.box(8, 5, 13, 81, 9, 52, P.sandyLoam);

  for (const px of [18, 71]) {
    g.box(px - 5, 0, cz - 7, px + 5, 11, cz + 7, P.bluestone);
    g.box(px - 3, 11, cz - 3, px + 3, 61, cz + 3, P.oakDark);
    strand(g, [[px, 44, cz], [px + (px < 45 ? 13 : -13), 58, cz]], P.oakTimber, 1.8);
    strand(g, [[px, 45, cz], [px, 58, cz - 15]], P.oakTimber, 1.8);
    strand(g, [[px, 45, cz], [px, 58, cz + 15]], P.oakTimber, 1.8);
  }

  // Heavy oak longitudinal ridge beam & 7 transverse pergola rafters (`z = 7..59`)
  g.box(8, 57, cz - 3, 81, 62, cz + 3, P.oakTimber);
  for (let rx = 12; rx <= 78; rx += 11) {
    g.box(rx - 1, 61, 7, rx + 2, 64, 59, P.oakTimber);
  }

  // Twisting woody old grapevines spiralling up both posts & spreading across pergola roof
  for (const [px, dir] of [
    [18, 1],
    [71, -1],
  ]) {
    const pts = [];
    for (let y = 9; y <= 63; y += 5) {
      const a = y * 0.23 * dir;
      pts.push([px + Math.cos(a) * 4.5, y, cz + Math.sin(a) * 4.5]);
    }
    strand(g, pts, P.appleBark, 2.1);
  }
  strand(g, [[18, 63, cz], [36, 66, cz - 8], [55, 66, cz + 8], [71, 63, cz]], P.appleBark, 2.0);

  // Lush palmate vineyard leaf canopy (y = 63..72)
  for (let lx = 14; lx <= 76; lx += 9) {
    for (const lz of [14, 26, 39, 51]) {
      g.ellipsoid(lx, 67 + ((lx + lz) % 3), lz, 7.5, 3.6, 6.8, (x, y, z) =>
        y > 69 ? P.sproutLime(x, y, z) : y < 66 ? P.deepGreen(x, y, z) : P.lushGreen(x, y, z)
      );
    }
  }

  // 8 heavy frost-bloomed deep-purple wine grape clusters hanging beneath the rafters + oak harvest tub!
  const clusters = [
    [28, 19, 15],
    [37, 44, 16],
    [45, 29, 18],
    [53, 18, 15],
    [61, 45, 16],
    [26, 46, 14],
    [62, 28, 15],
    [45, 50, 14],
  ];
  for (const [gx, gz, drop] of clusters) {
    strand(g, [[gx, 64, gz], [gx, 62 - drop + 4, gz]], P.deepGreen, 1.0);
    for (let h = 0; h < drop; h += 2) {
      const r = Math.max(1.6, 4.4 * (1 - h / (drop + 2)));
      g.ellipsoid(gx, 61 - h, gz, r, 2.0, r, (x, y, z) =>
        (x + y + z) % 4 === 0 ? P.grapeFrostBloom(x, y, z) : P.grapeDeepPurple(x, y, z)
      );
    }
  }
  lathe(g, 45, 33, [[9, 8], [17, 9.5]], P.oakTimber);
  lathe(g, 45, 33, [[16, 7.5], [20, 5.5]], P.grapeDeepPurple);

  _w23aAttachAndPrune26(g);
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (y > 18 && b > gr + 16 && r > 60) return 'crop_fruit';
    if (y > 16 && gr > r + 6 && gr > b + 4) return 'foliage_leaf';
    if (y <= 11 && b >= gr && gr >= r && b - r <= 40) return 'stone';
    if (y <= 6 && Math.abs(r - b) <= 28 && r >= 80) return 'stone';
    if (y > 8 && r > gr + 12 && r > 60) return 'timber';
    return 'soil';
  });
  return finalizeFlora(id, g, ctx);
}

/* ==========================================================================
 * 11. Crisp Crimson Orchard Apple Tree (`c7_life_crisp_red_apple_tree`)
 *     ID contains `tree` -> POLE_TREE rule active!
 *     Target: y >= 3.7m, min(w, d) >= 0.72 * y (vs = 0.034m -> ~3.74 x 3.94 x 3.67m)
 * ========================================================================== */
function buildCrispRedAppleTree(id, ctx) {
  const g = grid(122, 134, 120, 0.034);
  const cx = 61;
  const cz = 60;
  const gy = 13;
  const barkQ = q2(P.appleBark);
  const leafTop = q2(P.sproutLime);
  const leafMid = q2(P.lushGreen);
  const leafDeep = q2(P.deepGreen);

  // Deep subterranean taproot + 8 asymmetric bare flaring apple buttress roots descending to y = 0 (-0.442m)
  strand(g, [[cx, gy + 10, cz], [cx - 2, 5, cz - 2], [cx - 3, 0, cz - 2]], barkQ, 3.6);
  const rootAngles = [0.14, 0.91, 1.73, 2.52, 3.31, 4.09, 4.88, 5.64];
  for (let i = 0; i < rootAngles.length; i += 1) {
    const a = rootAngles[i];
    const reach = 23 + (i % 3) * 5;
    const tipY = i % 2 === 0 ? 0 : 1;
    const midX = cx + Math.round(reach * 0.56 * Math.cos(a));
    const midZ = cz + Math.round(reach * 0.56 * Math.sin(a));
    const tipX = cx + Math.round(reach * Math.cos(a));
    const tipZ = cz + Math.round(reach * Math.sin(a));
    strand(
      g,
      [
        [cx + Math.round(4 * Math.cos(a)), gy + 15, cz + Math.round(4 * Math.sin(a))],
        [midX, gy + 2, midZ],
        [tipX, tipY, tipZ],
      ],
      barkQ,
      2.8
    );
    if (i % 3 === 1) {
      g.ellipsoid(midX + 2, gy + 2, midZ, 3.0, 1.6, 2.8, i === 1 ? P.bluestone : leafMid);
    }
  }

  // Thick crooked multi-bend orchard apple trunk
  strand(g, [[cx, gy + 1, cz], [cx - 5, gy + 25, cz + 3], [cx + 4, gy + 48, cz - 2]], barkQ, 6.2);

  // 10 asymmetric staggered apple boughs + sky-lit sub-crowns + crisp crimson-red & sun-gold apples!
  const boughs = [
    [42, 1, gy + 69, 12, 8.0],
    [-42, -2, gy + 68, 12, 8.0],
    [2, 42, gy + 70, 12, 8.0],
    [-3, -41, gy + 69, 12, 8.0],
    [31, 30, gy + 83, 11.5, 7.5],
    [-31, 29, gy + 81, 11.5, 7.5],
    [30, -29, gy + 83, 11.5, 7.5],
    [-30, -29, gy + 84, 11.5, 7.5],
    [-8, 6, gy + 99, 13, 8.5],
    [8, -5, gy + 102, 12.5, 8.5],
  ];

  for (let i = 0; i < boughs.length; i += 1) {
    const [dx, dz, ty, rxC, ryC] = boughs[i];
    const tx = cx + dx;
    const tz = cz + dz;
    strand(
      g,
      [
        [cx + 1, gy + 43 + (i % 3) * 3, cz - 1],
        [cx + Math.round(dx * 0.56), ty - 14, cz + Math.round(dz * 0.56)],
        [tx, ty - 2, tz],
      ],
      barkQ,
      2.8
    );

    for (const [ox, oy, oz, sc] of [
      [0, 0, 0, 1.0],
      [dx >= 0 ? 5 : -5, 5, dz >= 0 ? 4 : -4, 0.78],
    ]) {
      const lx = tx + ox;
      const ly = ty + oy;
      const lz = tz + oz;
      g.ellipsoid(
        lx,
        ly,
        lz,
        Math.round(rxC * sc),
        Math.round(ryC * sc),
        Math.round((rxC - 0.5) * sc),
        (x, y, z) => (y > ly + 2 ? leafTop(x, y, z) : y < ly - 2 ? leafDeep(x, y, z) : leafMid(x, y, z))
      );
    }

    // Glossy crisp crimson-red apples with sunlit gold shoulder highlights!
    for (const [fxOff, fzOff] of [
      [-5, 4],
      [5, -3],
      [0, -5],
    ]) {
      const ax = tx + fxOff;
      const az = tz + fzOff;
      const ay = ty - Math.floor(ryC) + 1;
      strand(g, [[ax, ay + 4, az], [ax, ay, az]], P.appleBark, 0.9);
      g.ellipsoid(ax, ay - 2, az, 3.1, 2.9, 3.1, (x, y, z) =>
        y > ay - 1 && x > ax ? P.appleSunGold(x, y, z) : P.appleCrimson(x, y, z)
      );
    }
  }

  // Short wooden orchard picking ladder grounded on front-left root spur & leaning into lower bough
  strand(g, [[cx - 10, gy + 3, cz + 10], [cx - 22, gy + 1, cz + 22]], barkQ, 2.0);
  for (const s of [-3, 3]) {
    strand(g, [[cx - 22 + s, gy, cz + 22], [cx - 13 + s, gy + 58, cz + 11]], P.oakTimber, 1.0);
  }
  for (let st = 1; st <= 6; st += 1) {
    const t = st / 7;
    const ry = Math.round(gy + t * 58);
    const rz = Math.round(cz + 22 - t * 11);
    const rxMid = Math.round(cx - 22 + t * 9);
    g.box(rxMid - 3, ry, rz - 1, rxMid + 3, ry + 1, rz + 1, P.pineBoard);
  }

  // Brimming apple harvest basket nestled against front-right surface root spur
  const bx = cx + 15;
  const bz = cz + 12;
  strand(g, [[cx + 7, gy + 4, cz + 6], [bx, gy + 2, bz]], barkQ, 2.2);
  lathe(g, bx, bz, [[gy, 5.5], [gy + 7, 7.5], [gy + 10, 8.0]], P.wickerGold);
  lathe(g, bx, bz, [[gy + 9, 6.5], [gy + 12, 4.5]], P.appleCrimson);

  return finalizeFlora(id, g, ctx, ORCHARD_34_ORIGIN_Y);
}

/* ==========================================================================
 * 12. Golden Honey-Crisp Orchard Pear Tree (`c7_life_golden_honey_pear_tree`)
 * ========================================================================== */
function buildGoldenHoneyPearTree(id, ctx) {
  const g = grid(120, 136, 120, 0.034);
  const cx = 60;
  const cz = 60;
  const gy = 13;
  const barkQ = q2(P.pearBark);
  const leafTop = q2(P.lushGreen);
  const leafDeep = q2(P.deepGreen);
  const leafGold = q2(P.autumnGoldLeaf);

  // Deep subterranean taproot + 7 asymmetric bare flaring pear buttress roots descending to y = 0 (-0.442m)
  strand(g, [[cx, gy + 10, cz], [cx + 2, 5, cz + 1], [cx + 3, 0, cz + 2]], barkQ, 3.5);
  const rootAngles = [0.3, 1.15, 2.04, 2.91, 3.82, 4.69, 5.56];
  for (let i = 0; i < rootAngles.length; i += 1) {
    const a = rootAngles[i];
    const reach = 23 + (i % 3) * 5;
    const tipY = i % 2 === 0 ? 0 : 1;
    const midX = cx + Math.round(reach * 0.56 * Math.cos(a));
    const midZ = cz + Math.round(reach * 0.56 * Math.sin(a));
    const tipX = cx + Math.round(reach * Math.cos(a));
    const tipZ = cz + Math.round(reach * Math.sin(a));
    strand(
      g,
      [
        [cx + Math.round(4 * Math.cos(a)), gy + 15, cz + Math.round(4 * Math.sin(a))],
        [midX, gy + 2, midZ],
        [tipX, tipY, tipZ],
      ],
      barkQ,
      2.7
    );
    if (i % 3 === 0) {
      g.ellipsoid(midX, gy + 2, midZ - 2, 3.0, 1.6, 2.8, i === 3 ? P.fieldstoneWarm : leafTop);
    }
  }

  // Twin-forked sinuous dark-bark pear trunk rising with graceful counter-curves
  strand(g, [[cx, gy + 1, cz], [cx + 4, gy + 24, cz - 2], [cx - 4, gy + 49, cz + 2], [cx - 2, gy + 70, cz + 1]], barkQ, 5.8);
  strand(g, [[cx + 2, gy + 21, cz - 1], [cx + 11, gy + 45, cz - 4], [cx + 8, gy + 66, cz - 2]], barkQ, 4.3);

  const boughs = [
    [40, 0, gy + 68, 13, 8.5],
    [-40, 3, gy + 67, 13, 8.5],
    [2, 40, gy + 69, 13, 8.5],
    [-2, -40, gy + 68, 13, 8.5],
    [30, 29, gy + 83, 12.5, 8.0],
    [-30, 28, gy + 82, 12.5, 8.0],
    [29, -29, gy + 84, 12.5, 8.0],
    [-29, -28, gy + 83, 12.5, 8.0],
    [-5, 4, gy + 104, 14, 9.0],
    [7, -4, gy + 100, 13.5, 9.0],
  ];

  for (let i = 0; i < boughs.length; i += 1) {
    const [dx, dz, ty, rxC, ryC] = boughs[i];
    const tx = cx + dx;
    const tz = cz + dz;
    strand(
      g,
      [
        [cx + (dx > 0 ? 4 : -2), gy + 43 + (i % 3) * 4, cz],
        [cx + Math.round(dx * 0.55), ty - 14, cz + Math.round(dz * 0.55)],
        [tx, ty - 2, tz],
      ],
      barkQ,
      2.6
    );

    for (const [ox, oy, oz, sc] of [
      [0, 0, 0, 1.0],
      [dx >= 0 ? 5 : -5, 5, dz >= 0 ? 3 : -3, 0.78],
    ]) {
      const lx = tx + ox;
      const ly = ty + oy;
      const lz = tz + oz;
      g.ellipsoid(
        lx,
        ly,
        lz,
        Math.round(rxC * sc),
        Math.round(ryC * sc),
        Math.round((rxC - 0.5) * sc),
        (x, y, z) =>
          y > ly + 3 && ((x >> 1) + (z >> 1)) % 5 === 0
            ? leafGold(x, y, z)
            : y > ly + 1
              ? leafTop(x, y, z)
              : leafDeep(x, y, z)
      );
    }

    // Pyriform (pear-shaped: slender upper neck + plump golden lower belly!) golden honey pears!
    for (const [fxOff, fzOff] of [
      [-5, 4],
      [5, -4],
      [0, 5],
    ]) {
      const px = tx + fxOff;
      const pz = tz + fzOff;
      const py = ty - Math.floor(ryC) + 1;
      strand(g, [[px, py + 4, pz], [px, py + 1, pz]], P.pearBark, 0.8);
      g.ellipsoid(px, py - 1, pz, 2.0, 2.1, 2.0, P.pearCreamHighlight);
      g.ellipsoid(px, py - 3.2, pz, 3.2, 2.7, 3.2, P.pearHoneyGold);
    }
  }

  // Wooden orchard pear crate brimming with golden honey pears grounded across right surface root spur
  strand(g, [[cx + 7, gy + 4, cz + 7], [cx + 15, gy + 1, cz + 15]], barkQ, 2.2);
  g.box(cx + 11, gy, cz + 12, cx + 25, gy + 9, cz + 22, P.pineBoard);
  for (const [px, pz] of [
    [cx + 15, cz + 16],
    [cx + 21, cz + 17],
    [cx + 18, cz + 19],
  ]) {
    g.ellipsoid(px, gy + 10, pz, 2.9, 2.7, 2.9, P.pearHoneyGold);
  }

  return finalizeFlora(id, g, ctx, ORCHARD_34_ORIGIN_Y);
}

/* ==========================================================================
 * 13. Frost-Sweetened Winter Head Cabbage (`c7_life_hardy_winter_cabbage`)
 * ========================================================================== */
function buildHardyWinterCabbage(id, ctx) {
  const g = grid(90, 58, 76, 0.023);

  stampSteppedGardenTerrace(g, {
    w: 90,
    d: 76,
    stoneMat: P.bluestone,
    soilMat: P.darkLoam,
    topMat: P.moistFurrow,
    signColor: P.cabbageJade,
    basketFill: P.cabbageJade,
    frost: true,
  });

  // 6 plump frost-kissed winter cabbages: crinkled dark blue-green outer wrapper leaves + tight jade-white heads!
  const cabbages = [
    [22, 24],
    [44, 24],
    [20, 48],
    [43, 49],
    [65, 50],
    [64, 35],
  ];
  for (const [cx, cz] of cabbages) {
    for (let k = 0; k < 7; k += 1) {
      const a = (k / 7) * Math.PI * 2 + cx * 0.1;
      g.ellipsoid(
        cx + Math.cos(a) * 6.5,
        16,
        cz + Math.sin(a) * 6.5,
        5.0,
        2.2,
        5.0,
        k % 3 === 0 ? P.frostCrust : P.cabbageOuter
      );
    }
    g.ellipsoid(cx, 20, cz, 6.8, 6.2, 6.8, (x, y, z) =>
      y > 24 ? P.cabbageHeart(x, y, z) : P.cabbageJade(x, y, z)
    );
  }

  // Woven straw & bamboo winter windbreak screen along the north (-Z) edge of the bed (y = 14..44)
  for (let wx = 12; wx <= 56; wx += 11) {
    strand(g, [[wx, 13, 11], [wx, 43, 8]], P.greenBamboo, 1.1);
  }
  g.box(11, 15, 9, 57, 36, 11, P.dryStraw);

  return finalizeFlora(id, g, ctx);
}

/* ==========================================================================
 * 14. Frost-Ground Crimson Sugar Beet Ridge (`c7_life_frost_red_beet_ridge`)
 *     Stepped frost-rimmed ridges + half-exposed ruby beets + crimson-veined tops -> Y >= 54!
 * ========================================================================== */
function buildFrostRedBeetRidge(id, ctx) {
  const g = grid(90, 58, 74, 0.023);

  stampSteppedGardenTerrace(g, {
    w: 90,
    d: 74,
    stoneMat: P.slateDark,
    soilMat: P.darkLoam,
    topMat: P.moistFurrow,
    signColor: P.beetRuby,
    basketFill: P.beetRuby,
    frost: true,
  });

  // Two frost-dusted raised beet ridges with 8 globular crimson beetroots & magenta-veined leaf crowns!
  const beets = [
    [18, 25],
    [34, 25],
    [50, 25],
    [18, 49],
    [34, 49],
    [50, 49],
    [66, 49],
    [66, 36],
  ];
  for (const [bx, bz] of beets) {
    g.ellipsoid(bx, 16, bz, 6.5, 3.5, 6.5, P.moistFurrow);
    // Half-exposed round ruby-crimson beetroot shoulder
    g.ellipsoid(bx, 20, bz, 5.2, 4.6, 5.2, P.beetRuby);
    // Rosette of upright emerald beet leaves with bright magenta-crimson midribs!
    for (let k = 0; k < 6; k += 1) {
      const a = (k / 6) * Math.PI * 2 + bx * 0.2;
      const tipX = bx + Math.cos(a) * 6.5;
      const tipZ = bz + Math.sin(a) * 6.5;
      const tipY = 36 + (k % 3) * 3;
      strand(g, [[bx, 23, bz], [tipX, tipY, tipZ]], P.beetMagentaVein, 1.1);
      g.ellipsoid(
        bx + Math.cos(a) * 4.5,
        Math.round((24 + tipY) * 0.52),
        bz + Math.sin(a) * 4.5,
        2.8,
        4.2,
        2.8,
        P.lushGreen
      );
    }
  }

  return finalizeFlora(id, g, ctx);
}

/* ==========================================================================
 * 15. Deep-Earthed Winter White Leek Bed (`c7_life_winter_white_leek_bed`)
 *     Timber-planked deep-earthed trench + tall blanched white leek shafts -> Y >= 56!
 * ========================================================================== */
function buildWinterWhiteLeekBed(id, ctx) {
  const g = grid(90, 62, 72, 0.023);

  // Heavy frost-rimmed bluestone & oak-plank retaining trough (y = 0..23)
  g.box(4, 0, 6, 85, 10, 65, P.bluestone);
  g.box(8, 9, 10, 81, 22, 61, P.oakDark);
  g.box(11, 10, 13, 78, 21, 58, P.darkLoam);

  // Two high earthed-up frost-dusted ridges nurturing porcelain-white leek stems!
  for (const rz of [24, 47]) {
    for (let x = 13; x <= 75; x += 1) {
      g.ellipsoid(x, 22, rz, 2.5, 4.0, 6.5, x % 9 === 0 ? P.frostCrust : P.moistFurrow);
    }
    for (let lx = 17; lx <= 71; lx += 9) {
      // Stout upright porcelain-white blanched pseudostem (y = 22..39)
      strand(g, [[lx, 21, rz], [lx, 39, rz]], P.leekWhite, 2.1);
      // Fanning V-folded stiff blue-green winter leek flag leaves (y = 38..58!)
      for (const [dx, dz, hAdd] of [
        [-5, -3, 17],
        [5, 3, 19],
        [-3, 4, 14],
        [4, -4, 15],
      ]) {
        strand(
          g,
          [
            [lx, 38, rz],
            [lx + Math.round(dx * 0.6), 46, rz + Math.round(dz * 0.6)],
            [lx + dx, 39 + hAdd, rz + dz],
          ],
          P.leekBlueGreen,
          1.3
        );
      }
    }
  }

  // Corner wooden post & tied straw-bound harvest sheaf of giant white winter leeks!
  g.box(79, 9, 10, 83, 56, 14, P.oakTimber);
  strand(g, [[74, 22, 35], [77, 42, 35]], P.leekWhite, 3.2);
  g.ellipsoid(75, 33, 35, 3.8, 1.5, 3.8, P.dryStraw);
  strand(g, [[77, 42, 35], [79, 55, 36]], P.leekBlueGreen, 2.6);

  return finalizeFlora(id, g, ctx);
}

/* ==========================================================================
 * 16. Timber-Framed Warmhouse Culinary Herb Plot (`c7_life_warmhouse_herb_plot`)
 *     Raised mortised oak cold-frame box + propped-open glazed skylight lid -> Y >= 58!
 * ========================================================================== */
function buildWarmhouseHerbPlot(id, ctx) {
  const g = grid(88, 64, 72, 0.023);

  // Stone base & mortised oak-plank insulated warmhouse raised bed (y = 0..24)
  g.box(5, 0, 7, 82, 8, 64, P.bluestone);
  g.box(7, 8, 9, 80, 23, 62, P.oakTimber);
  // Sloped rear oak header wall (y = 23..32 at z = 9..13)
  g.box(7, 23, 9, 80, 32, 13, P.oakDark);
  g.box(10, 9, 13, 77, 21, 59, P.darkLoam);

  // Fragrant culinary herb rows inside the warmhouse: upright rosemary spires w/ blue flower spikes + thyme cushions!
  for (let rx = 16; rx <= 70; rx += 11) {
    // Rosemary bushes along back half
    for (const [ox, oz] of [
      [-2, 20],
      [2, 27],
      [0, 33],
    ]) {
      const topY = 39 + ((rx + oz) % 5);
      strand(g, [[rx + ox, 20, oz], [rx + ox * 1.3, topY, oz + 1]], P.herbRosemary, 1.6);
      g.ellipsoid(rx + Math.round(ox * 1.3), topY + 2, oz + 1, 1.8, 2.6, 1.8, P.herbBlueFlower);
    }
    // Pillowy thyme & sweet-basil mounds along front half
    g.ellipsoid(rx, 24, 46, 5.5, 4.2, 5.5, (x, y, z) =>
      y > 26 && (x + z) % 4 === 0 ? P.herbBlueFlower(x, y, z) : P.herbSage(x, y, z)
    );
  }

  // Hinged multi-mullion glazed timber cold-frame lid hinged at (z = 11, y = 32) and propped open to y = 59 at front!
  const steps = 46;
  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const lz = Math.round(11 + t * 46);
    const ly = Math.round(32 + t * 27);
    // Outer oak sash rails & 3 internal mullions + translucent pale-aqua glass panes!
    for (let x = 8; x <= 79; x += 1) {
      const isFrame =
        s <= 2 ||
        s >= steps - 2 ||
        x <= 10 ||
        x >= 77 ||
        Math.abs(x - 32) <= 1 ||
        Math.abs(x - 55) <= 1;
      g.box(
        x,
        ly,
        lz,
        x,
        ly + (isFrame ? 2 : 1),
        lz,
        isFrame ? P.pineBoard : P.coldframeGlass,
        isFrame ? 1 : MAT_GLOW
      );
    }
  }
  // Twin wooden stay-props holding the front of the cold-frame skylight open!
  strand(g, [[14, 23, 59], [14, 58, 56]], P.oakDark, 1.3);
  strand(g, [[73, 23, 59], [73, 58, 56]], P.oakDark, 1.3);

  return finalizeFlora(id, g, ctx);
}

/* ==========================================================================
 * 17. Subterranean Crevice Glow-Cap Mushroom Bed (`c7_life_crevice_glow_mushroom`)
 * ========================================================================== */
function buildCreviceGlowMushroom(id, ctx) {
  const g = grid(82, 78, 70, 0.023);

  const vHash = (x, y, z) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
    h = (h ^ (h >>> 13)) >>> 0;
    h = Math.imul(h, 1274126177) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const rockNoise = (x, y, z, seed = 0) =>
    Math.sin(x * 0.14 + z * 0.12 + seed) * 0.38 +
    Math.cos(y * 0.19 - x * 0.15 + seed * 1.4) * 0.3 +
    Math.sin(z * 0.27 + y * 0.21 - seed * 0.9) * 0.2 +
    Math.cos(x * 0.41 + z * 0.37 + y * 0.29) * 0.12;

  const slateColors = [0x232a32, 0x2c343e, 0x37414d, 0x45515f, 0x566270];
  const mossColors = [0x1b473e, 0x245e50, 0x2f7561, 0x448d72];
  const logColors = [0x332218, 0x463022, 0x593d2b];

  const stampBoulderLobe = (cx, cy, cz, rx, ry, rz, seed) => {
    const x0 = Math.max(2, Math.floor(cx - rx - 3));
    const x1 = Math.min(g.dimX - 3, Math.ceil(cx + rx + 3));
    const y0 = Math.max(0, Math.floor(cy - ry - 2));
    const y1 = Math.min(g.dimY - 2, Math.ceil(cy + ry + 3));
    const z0 = Math.max(2, Math.floor(cz - rz - 3));
    const z1 = Math.min(g.dimZ - 3, Math.ceil(cz + rz + 3));
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const nx = (x - cx) / rx;
          const ny = (y - cy) / ry;
          const nz = (z - cz) / rz;
          // Taper slightly wider near the base so boulders feel heavy and planted
          const baseWiden = ny < 0 ? 1.0 + Math.min(0.32, -ny * 0.35) : Math.max(0.68, 1.0 - ny * 0.28);
          const d = Math.sqrt((nx / baseWiden) ** 2 + ny * ny + (nz / baseWiden) ** 2);
          const disp = rockNoise(x, y, z, seed) * 0.16;
          if (d + disp > 1.0) continue;

          const h = vHash(x, y, z);
          const mN = rockNoise(x * 1.4, y * 1.1, z * 1.4, seed + 5.2);
          const isMoss = ny > 0.36 && mN > 0.08;
          if (isMoss) {
            const mc = mN > 0.5 ? mossColors[3] : mN > 0.28 ? mossColors[2] : h > 0.5 ? mossColors[1] : mossColors[0];
            g.set(x, y, z, mc, 'moss_tuft');
          } else {
            const strata = Math.sin(y * 0.24 + x * 0.09 + z * 0.07 + seed) * 0.22;
            const shade = ny * 0.45 + strata + h * 0.22;
            const sc =
              shade > 0.52 ? slateColors[4] :
              shade > 0.28 ? slateColors[3] :
              shade > 0.02 ? slateColors[2] :
              shade > -0.2 ? slateColors[1] : slateColors[0];
            g.set(x, y, z, sc, 'stone');
          }
        }
      }
    }
  };

  // Organic grounded cliff/boulder formation (flush across y=0, zero flat brick walls or stubby legs!)
  stampBoulderLobe(40, 4, 34, 28, 8.5, 22, 0.8);   // Broad anchored base skirt
  stampBoulderLobe(27, 17, 25, 16, 20, 14, 2.1);   // Tall left crag spire
  stampBoulderLobe(23, 30, 22, 11, 14, 10, 3.4);   // Tapered upper left shoulder
  stampBoulderLobe(53, 13, 27, 15, 15, 13, 4.7);   // Secondary right boulder shelf
  stampBoulderLobe(44, 10, 42, 18, 9, 12, 6.2);    // Front stepped terrace cradling log
  stampBoulderLobe(34, 9, 20, 13, 11, 11, 7.5);    // Rear buttress joining left & right crags

  // Diagonal mossy decaying nurse-log wedged organically into the boulder crevice
  const logPts = [
    [16, 10, 42],
    [29, 14, 37],
    [43, 18, 32],
    [58, 22, 26],
  ];
  for (let s = 0; s < logPts.length - 1; s += 1) {
    const a = logPts[s];
    const b = logPts[s + 1];
    for (let t = 0; t <= 1; t += 0.06) {
      const lx = a[0] + (b[0] - a[0]) * t;
      const ly = a[1] + (b[1] - a[1]) * t;
      const lz = a[2] + (b[2] - a[2]) * t;
      const rad = 5.2 - s * 0.45 - t * 0.35;
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy += 1) {
        for (let dz = -Math.ceil(rad); dz <= Math.ceil(rad); dz += 1) {
          for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx += 1) {
            const dist = Math.hypot(dx, dy, dz);
            if (dist > rad) continue;
            const ix = Math.round(lx + dx);
            const iy = Math.round(ly + dy);
            const iz = Math.round(lz + dz);
            if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) continue;
            const h = vHash(ix, iy, iz);
            if (dy > rad * 0.45 && rockNoise(ix * 1.8, iy, iz * 1.8, 9.1) > 0.0) {
              g.set(ix, iy, iz, h > 0.5 ? mossColors[2] : mossColors[1], 'moss_tuft');
            } else {
              g.set(ix, iy, iz, h > 0.65 ? logColors[2] : h > 0.3 ? logColors[1] : logColors[0], 'bark_rough');
            }
          }
        }
      }
    }
  }

  // Softly domed bioluminescent mushroom helper with curved tapering stem & sculpted radial underside gills
  const addGlowMushroom = (bx, by, bz, tx, topY, tz, capR, capH, isCyan, seed) => {
    const stemBaseR = Math.max(2.0, capR * 0.25);
    const stemTopR = Math.max(1.15, capR * 0.14);
    const stemSteps = Math.max(14, Math.round(Math.hypot(tx - bx, topY - by, tz - bz) * 1.5));
    const midX = (bx + tx) * 0.5 + (isCyan ? -2.4 : 2.6);
    const midY = by + (topY - by) * 0.54;
    const midZ = (bz + tz) * 0.5 + (seed % 2 === 0 ? 2.2 : -1.8);

    const stemLight = isCyan ? 0xd5e9ee : 0xe8ddc8;
    const stemMid = isCyan ? 0xa3bdc6 : 0xc4b397;
    const stemBase = isCyan ? 0x5c727d : 0x7a6d5a;

    // Gently curved tapering stem (quadratic Bezier)
    for (let i = 0; i <= stemSteps; i += 1) {
      const t = i / stemSteps;
      const omt = 1 - t;
      const px = omt * omt * bx + 2 * omt * t * midX + t * t * tx;
      const py = omt * omt * by + 2 * omt * t * midY + t * t * (topY - 1);
      const pz = omt * omt * bz + 2 * omt * t * midZ + t * t * tz;
      // Flared mycelial root base tapering gracefully up toward the cap collar
      const flare = t < 0.22 ? (1 - t / 0.22) * 0.85 : 0;
      const r = stemBaseR * (1 - t) + stemTopR * t + flare;
      const rCeil = Math.ceil(r);
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dz = -rCeil; dz <= rCeil; dz += 1) {
          for (let dx = -rCeil; dx <= rCeil; dx += 1) {
            if (Math.hypot(dx, dz) <= r) {
              const ix = Math.round(px + dx);
              const iy = Math.round(py + dy);
              const iz = Math.round(pz + dz);
              if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) continue;
              const col = t > 0.72 ? stemLight : t > 0.28 ? stemMid : stemBase;
              g.set(ix, iy, iz, col, t > 0.82 ? 'glaze' : 'foliage');
            }
          }
        }
      }
    }

    // Softly domed translucent/emissive cap + sculpted radial underside gills
    const capDeep = isCyan ? 0x1e8eb8 : 0xc96b0e;
    const capMid = isCyan ? 0x45ccf0 : 0xf59f18;
    const capGlow = isCyan ? 0x9cf3ff : 0xffd257;
    const capCore = isCyan ? 0xe0fcff : 0xfff0a6;
    const gillBright = isCyan ? 0xc2f6ff : 0xffe494;
    const gillShade = isCyan ? 0x5ab7cf : 0xd98a22;

    const rMax = Math.ceil(capR + 1);
    const hMax = Math.ceil(capH + 1);
    const gillCount = Math.max(10, Math.round(capR * 1.6));

    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const ripple = Math.sin(ang * 5 + seed) * 0.06 + Math.cos(ang * 8 - seed * 0.7) * 0.04;
        const normR = Math.hypot(dx, dz) / Math.max(1, capR * (1 + ripple));
        if (normR > 1.0) continue;

        // Smooth bell/dome outer profile (tall rounded dome instead of flat pancake!)
        const domeH = Math.sqrt(Math.max(0, 1 - normR * normR)) * capH;
        const innerConcave = Math.max(0, 1 - normR) * 1.2;
        const rimDrop = normR > 0.78 ? -((normR - 0.78) / 0.22) * 1.1 : 0;
        const yBot = Math.round(topY - 1.2 + innerConcave * 0.65 + rimDrop);
        const yTop = Math.round(topY + domeH + rimDrop * 0.4);

        const ix = Math.round(tx + dx);
        const iz = Math.round(tz + dz);
        if (ix < 0 || ix >= g.dimX || iz < 0 || iz >= g.dimZ) continue;

        // Sculpted underside radial gills radiating out from the stem
        const gillWave = Math.sin(ang * gillCount + seed * 0.5);
        const isGillRib = normR > 0.16 && normR < 0.94 && gillWave > 0.15;
        if (yBot >= 0 && yBot < g.dimY) {
          g.set(ix, yBot, iz, isGillRib ? gillBright : gillShade, isGillRib ? 'emissive_rune' : 'glaze');
        }

        // Translucent glowing cap dome shell (smooth dome gradient from glowing crown to rich saturated rim)
        for (let y = Math.max(0, yBot + 1); y <= Math.min(g.dimY - 1, yTop); y += 1) {
          const isOuter = y >= yTop - 1 || normR > 0.85;
          if (!isOuter && y > yBot + 1) continue;
          const h = vHash(ix, y, iz);
          const elev = (y - yBot) / Math.max(1, yTop - yBot);
          let col;
          let mat = 'glaze';
          if (normR < 0.24 && elev > 0.72) {
            col = capCore;
            mat = 'emissive_rune';
          } else if (h > 0.9 && normR > 0.18 && normR < 0.78 && elev > 0.45) {
            col = capCore;
            mat = 'emissive_rune';
          } else if (normR < 0.56 && elev > 0.58) {
            col = capGlow;
            mat = 'emissive_rune';
          } else if (normR < 0.86 && elev > 0.25) {
            col = capMid;
            mat = 'emissive_rune';
          } else {
            col = capDeep;
          }
          g.set(ix, y, iz, col, mat);
        }
      }
    }
  };

  // Tiered bioluminescent cyan & warm-amber mushroom cluster sprouting from the crevice & nurse log
  const shrooms = [
    [28, 34, 24, 26, 62, 29, 9.8, 7.2, true, 1],
    [35, 21, 31, 38, 52, 35, 8.6, 6.4, true, 2],
    [22, 16, 36, 19, 43, 41, 7.8, 5.8, false, 3],
    [45, 20, 32, 47, 45, 36, 8.2, 6.0, true, 4],
    [53, 21, 27, 56, 42, 31, 7.6, 5.6, false, 5],
    [31, 13, 41, 30, 34, 46, 7.2, 5.2, true, 6],
    [46, 11, 41, 48, 31, 46, 6.8, 4.9, false, 7],
    [24, 10, 44, 21, 25, 49, 6.2, 4.6, true, 8],
    [57, 13, 35, 61, 28, 40, 6.4, 4.8, true, 9],
    [39, 9, 46, 40, 23, 51, 5.8, 4.4, false, 10],
    [60, 8, 40, 64, 20, 44, 5.2, 3.8, false, 11],
  ];
  for (const [bx, by, bz, tx, topY, tz, capR, capH, isCyan, seed] of shrooms) {
    addGlowMushroom(bx, by, bz, tx, topY, tz, capR, capH, isCyan, seed);
  }

  return finalizeFlora(id, g, ctx, 0);
}

/* ==========================================================================
 * 18. Subterranean Glen Amber-Nectar Orchard Tree (`c7_life_glen_nectar_tree`)
 * ========================================================================== */
function buildGlenNectarTree(id, ctx) {
  const g = grid(124, 138, 122, 0.034);
  const cx = 62;
  const cz = 61;
  const gy = 13;
  const barkQ = q2(P.glenSilverBark);
  const leafMint = q2(P.glenMintLeaf);
  const leafTeal = q2(P.glenTealLeaf);

  // Deep subterranean taproot + 8 coiling bare silver-grey buttress roots descending to y = 0 (-0.442m, zero disk!)
  strand(g, [[cx, gy + 11, cz], [cx - 2, 5, cz + 2], [cx - 3, 0, cz + 3]], barkQ, 3.6);
  const rootAngles = [0.2, 0.98, 1.79, 2.58, 3.37, 4.14, 4.93, 5.71];
  for (let i = 0; i < rootAngles.length; i += 1) {
    const a = rootAngles[i];
    const reach = 24 + (i % 3) * 5;
    const tipY = i % 2 === 0 ? 0 : 1;
    const midX = cx + Math.round(reach * 0.56 * Math.cos(a));
    const midZ = cz + Math.round(reach * 0.56 * Math.sin(a));
    const tipX = cx + Math.round(reach * Math.cos(a));
    const tipZ = cz + Math.round(reach * Math.sin(a));
    strand(
      g,
      [
        [cx + Math.round(4 * Math.cos(a)), gy + 16, cz + Math.round(4 * Math.sin(a))],
        [midX, gy + 2, midZ],
        [tipX, tipY, tipZ],
      ],
      barkQ,
      2.8
    );
    if (i === 1) {
      g.ellipsoid(midX + 3, gy + 1, midZ + 2, 5.2, 2.0, 4.4, P.slateDark);
      g.ellipsoid(midX + 3, gy + 2, midZ + 2, 3.6, 1.4, 3.0, P.warmSpring, MAT_GLOW);
    } else if (i % 3 === 0) {
      g.ellipsoid(midX, gy + 2, midZ, 3.0, 1.6, 2.8, leafTeal);
    }
  }

  // Twin intertwined sinuous silver-bark glen trunks
  strand(g, [[cx - 2, gy + 1, cz], [cx - 7, gy + 27, cz + 4], [cx + 3, gy + 51, cz - 3], [cx - 1, gy + 72, cz + 1]], barkQ, 5.8);
  strand(g, [[cx + 3, gy + 2, cz - 1], [cx + 8, gy + 29, cz - 4], [cx - 4, gy + 53, cz + 3]], barkQ, 4.3);

  // 10 asymmetric staggered silver-bark boughs + deep-teal/seafoam sky-lit canopy + glowing amber nectar fruits!
  const boughs = [
    [43, 2, gy + 70, 12, 8.0],
    [-43, -2, gy + 69, 12, 8.0],
    [2, 43, gy + 71, 12, 8.0],
    [-3, -42, gy + 70, 12, 8.0],
    [31, 30, gy + 85, 11.5, 7.5],
    [-31, 30, gy + 84, 11.5, 7.5],
    [30, -30, gy + 85, 11.5, 7.5],
    [-30, -30, gy + 86, 11.5, 7.5],
    [-8, 6, gy + 102, 13, 8.5],
    [7, -5, gy + 105, 12.5, 8.5],
  ];

  for (let i = 0; i < boughs.length; i += 1) {
    const [dx, dz, ty, rxC, ryC] = boughs[i];
    const tx = cx + dx;
    const tz = cz + dz;
    strand(
      g,
      [
        [cx, gy + 45 + (i % 3) * 4, cz],
        [cx + Math.round(dx * 0.56), ty - 14, cz + Math.round(dz * 0.56)],
        [tx, ty - 2, tz],
      ],
      barkQ,
      2.7
    );

    for (const [ox, oy, oz, sc] of [
      [0, 0, 0, 1.0],
      [dx >= 0 ? 5 : -5, 5, dz >= 0 ? 4 : -4, 0.78],
    ]) {
      const lx = tx + ox;
      const ly = ty + oy;
      const lz = tz + oz;
      g.ellipsoid(
        lx,
        ly,
        lz,
        Math.round(rxC * sc),
        Math.round(ryC * sc),
        Math.round((rxC - 0.5) * sc),
        (x, y, z) => {
          if (y > ly + 3 && ((x >> 1) * 3 + (z >> 1) * 5) % 11 === 0) return P.whiteBlossom(x, y, z);
          return y > ly + 1 ? leafMint(x, y, z) : leafTeal(x, y, z);
        }
      );
    }

    // Hanging glowing translucent amber-gold teardrop nectar fruits (`MAT_GLOW`)!
    for (const [fxOff, fzOff] of [
      [-5, 4],
      [5, -4],
      [1, 5],
    ]) {
      const nx = tx + fxOff;
      const nz = tz + fzOff;
      const ny = ty - Math.floor(ryC) + 1;
      strand(g, [[nx, ny + 4, nz], [nx, ny, nz]], P.glenMintLeaf, 0.9);
      g.ellipsoid(nx, ny - 1.5, nz, 2.1, 1.9, 2.1, P.nectarHoneyCore, MAT_GLOW);
      g.ellipsoid(nx, ny - 3.8, nz, 3.1, 3.2, 3.1, P.nectarAmberGlow, MAT_GLOW);
    }
  }

  // Carved basalt nectar-catching basin anchored on front-left surface root spur
  const bx = cx - 15;
  const bz = cz + 13;
  strand(g, [[cx - 7, gy + 4, cz + 6], [bx, gy + 2, bz]], barkQ, 2.2);
  lathe(g, bx, bz, [[gy, 6.2], [gy + 7, 7.6]], P.bluestone);
  lathe(g, bx, bz, [[gy + 6, 5.8], [gy + 8, 5.2]], P.nectarAmberGlow, MAT_GLOW);

  return finalizeFlora(id, g, ctx, ORCHARD_34_ORIGIN_Y);
}

export const PART3_SLOW_LIFE_SPECS = Object.freeze({
  c7_life_sweet_corn_stalks: {
    build: buildSweetCornStalks,
    vs: 0.025,
    span: [81, 76, 64],
  },
  c7_life_ripe_tomato_trellis: {
    build: buildRipeTomatoTrellis,
    vs: 0.025,
    span: [80, 70, 54],
  },
  c7_life_sandy_watermelon_patch: {
    build: buildSandyWatermelonPatch,
    vs: 0.024,
    span: [84, 55, 68],
  },
  c7_life_sunflower_plot: {
    build: buildSunflowerPlot,
    vs: 0.025,
    span: [80, 78, 60],
  },
  c7_life_honey_peach_tree: {
    build: buildHoneyPeachTree,
    vs: 0.033,
    span: [111, 124, 108],
    originY: PEACH_TREE_ORIGIN_Y,
  },
  c7_life_purple_eggplant_ridge: {
    build: buildPurpleEggplantRidge,
    vs: 0.023,
    span: [80, 60, 58],
  },
  c7_life_golden_pumpkin_patch: {
    build: buildGoldenPumpkinPatch,
    vs: 0.024,
    span: [84, 55, 68],
  },
  c7_life_red_sweet_potato_ridge: {
    build: buildRedSweetPotatoRidge,
    vs: 0.023,
    span: [82, 55, 64],
  },
  c7_life_ripe_rice_paddy_plot: {
    build: buildRipeRicePaddyPlot,
    vs: 0.024,
    span: [86, 59, 68],
  },
  c7_life_purple_wine_grape_rack: {
    build: buildPurpleWineGrapeRack,
    vs: 0.025,
    span: [80, 73, 53],
  },
  c7_life_crisp_red_apple_tree: {
    build: buildCrispRedAppleTree,
    vs: 0.034,
    span: [113, 128, 110],
    originY: ORCHARD_34_ORIGIN_Y,
  },
  c7_life_golden_honey_pear_tree: {
    build: buildGoldenHoneyPearTree,
    vs: 0.034,
    span: [111, 130, 107],
    originY: ORCHARD_34_ORIGIN_Y,
  },
  c7_life_hardy_winter_cabbage: {
    build: buildHardyWinterCabbage,
    vs: 0.023,
    span: [82, 55, 67],
  },
  c7_life_frost_red_beet_ridge: {
    build: buildFrostRedBeetRidge,
    vs: 0.023,
    span: [82, 55, 65],
  },
  c7_life_winter_white_leek_bed: {
    build: buildWinterWhiteLeekBed,
    vs: 0.023,
    span: [82, 60, 60],
  },
  c7_life_warmhouse_herb_plot: {
    build: buildWarmhouseHerbPlot,
    vs: 0.023,
    span: [78, 62, 58],
  },
  c7_life_crevice_glow_mushroom: {
    build: buildCreviceGlowMushroom,
    vs: 0.023,
    span: [57, 73, 47],
    originY: CREVICE_SHROOM_ORIGIN_Y,
  },
  c7_life_glen_nectar_tree: {
    build: buildGlenNectarTree,
    vs: 0.034,
    span: [115, 131, 112],
    originY: ORCHARD_34_ORIGIN_Y,
  },
});

export function upgradeSlowLifePart3Entry(entry) {
  const cfg = PART3_SLOW_LIFE_SPECS[entry.id];
  if (!cfg) return entry;
  const overrides = {};
  if (cfg.originY) {
    const [w, h, d] = cfg.span.map((n) => +(n * cfg.vs).toFixed(5));
    const bounds = Object.freeze({
      min: Object.freeze({ x: +(-w / 2).toFixed(5), y: cfg.originY, z: +(-d / 2).toFixed(5) }),
      max: Object.freeze({ x: +(w / 2).toFixed(5), y: +(h + cfg.originY).toFixed(5), z: +(d / 2).toFixed(5) }),
    });
    const colliders = Object.freeze(
      (entry.colliders || []).map((c) => (c.bounds ? Object.freeze({ ...c, bounds }) : c))
    );
    overrides.allowSubmergedBelowZero = true;
    overrides.bounds = bounds;
    overrides.colliders = colliders;
  }
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, overrides);
}


function _w23aAttachAndPrune26(g) {
  const { dimX, dimY, dimZ, _strideY, _strideZ, cells } = g;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const components = [];
  const queue = [];

  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || visited[i]) continue;
    visited[i] = 1;
    let head = 0;
    queue.length = 0;
    queue.push(i);
    let minY = dimY;
    while (head < queue.length) {
      const cur = queue[head++];
      const y = (cur / _strideY) | 0;
      if (y < minY) minY = y;
      const rem = cur - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      for (let dy = -1; dy <= 1; dy += 1) {
        const ny = y + dy;
        if (ny < 0 || ny >= dimY) continue;
        const yOff = ny * _strideY;
        for (let dz = -1; dz <= 1; dz += 1) {
          const nz = z + dz;
          if (nz < 0 || nz >= dimZ) continue;
          const yzOff = yOff + nz * _strideZ;
          for (let dx = -1; dx <= 1; dx += 1) {
            if (dx === 0 && dy === 0 && dz === 0) continue;
            const nx = x + dx;
            if (nx < 0 || nx >= dimX) continue;
            const ni = yzOff + nx;
            if (cells[ni] !== 0 && !visited[ni]) {
              visited[ni] = 1;
              queue.push(ni);
            }
          }
        }
      }
    }
    components.push({ size: queue.length, minY, cells: queue.slice() });
  }

  if (components.length <= 1) return;
  let mainIdx = 0;
  for (let c = 1; c < components.length; c += 1) {
    if (components[c].size > components[mainIdx].size) mainIdx = c;
  }

  const isMain = new Uint8Array(total);
  for (const idx of components[mainIdx].cells) isMain[idx] = 1;

  for (let c = 0; c < components.length; c += 1) {
    if (c === mainIdx) continue;
    const comp = components[c];
    if (comp.size <= 48) {
      // Remove tiny orphaned floating debris crumbs
      for (const idx of comp.cells) cells[idx] = 0;
    } else {
      // Attach larger detached clusters cleanly downward to the nearest main/solid voxel
      let anchor = comp.cells[0];
      let bestY = dimY;
      for (const idx of comp.cells) {
        const y = (idx / _strideY) | 0;
        if (y < bestY) { bestY = y; anchor = idx; }
      }
      const ay = (anchor / _strideY) | 0;
      const arem = anchor - ay * _strideY;
      const az = (arem / _strideZ) | 0;
      const ax = arem - az * _strideZ;
      const val = cells[anchor];
      let hit = false;
      for (let ny = ay - 1; ny >= 0; ny -= 1) {
        const ni = ny * _strideY + az * _strideZ + ax;
        if (cells[ni] !== 0 && isMain[ni]) {
          for (let fy = ay - 1; fy > ny; fy -= 1) {
            cells[fy * _strideY + az * _strideZ + ax] = val;
          }
          hit = true;
          break;
        }
      }
      if (!hit) {
        for (const idx of comp.cells) cells[idx] = 0;
      } else {
        for (const idx of comp.cells) isMain[idx] = 1;
      }
    }
  }
}

function _w23aRetagMatte(g, classify) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let id = newIndex.get(key);
    if (!id) {
      newKeys.push(key);
      id = newKeys.length;
      newIndex.set(key, id);
    }
    return id;
  };
  const { _strideY, _strideZ, cells } = g;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const v = cells[idx];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    let key;
    if (oldId === matteId) {
      const y = (idx / _strideY) | 0;
      const rem = idx - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      key = classify(x, y, z, (rgb >>> 16) & 255, (rgb >>> 8) & 255, rgb & 255);
    } else {
      key = oldKeys[oldId - 1] || 'stone';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}
