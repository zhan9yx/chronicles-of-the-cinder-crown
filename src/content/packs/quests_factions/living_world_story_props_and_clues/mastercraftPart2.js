/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 06 Carbon-10 (Part 2 of 2 -> Full-Pack 36/36 V3 Closure):
 *   18 V3 Mastercraft multi-branch guild artisan formulas, workshop instruments & heartfelt heirloom clues
 *   (`pack_c11_living_world_story_props_and_clues`, Group A 9 guild secrets + Group B 9 heartfelt bonds).
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero middle-dot characters, zero external IP or forbidden metal terms.
 * - Zero smooth Three.js primitives, <= 3 draw calls, >= 16 surface tones, 6-connected zero floating.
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

const MAT_MATTE = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glint';

// Coherent 17-step directional material painters
const darkWalnut = paint('timber', 0x452b1d);
const rosewood = paint('timber', 0x5c2722);
const ebonyWood = paint('timber', 0x292324);
const warmOak = paint('timber', 0x7b5132);
const cherryWood = paint('timber', 0x8a492e);
const teakWood = paint('timber', 0x91633b);
const cedarPlank = paint('timber', 0xa8774b);
const spruceWood = paint('timber', 0xc99c67);
const driftwood = paint('timber', 0x9b9283);
const bambooTone = paint('timber', 0x9f9558);
const stumpEndgrain = paint('endgrain', 0xc4925a);

const creamVellum = paint('plaster', 0xeadcc0);
const agedParchment = paint('plaster', 0xd3be94);
const flourWhite = paint('plaster', 0xf0ece3);
const cyanotypeBlue = paint('plaster', 0x244d78);
const sunYellow = paint('plaster', 0xe6b429);
const coralPaper = paint('plaster', 0xe3765b);

const basaltSlate = paint('ashlar', 0x3e424a);
const blueSlate = paint('ashlar', 0x566472);
const cellarStone = paint('ashlar', 0x6b6760);
const courtyardBrick = paint('ashlar', 0x757d84);
const roughCrock = paint('ashlar', 0x7c573f);

const strawBraid = paint('thatch', 0xc9a356);
const hempTwine = paint('thatch', 0x9c8054);
const mossTuft = paint('thatch', 0x4f783e);

const forgedIron = paint('metal', 0x343a45);
const pewterMetal = paint('metal', 0x7e8894);
const veinSilver = paint('metal', 0x8fc0d4);
const chasedBrass = paint('metal', 0xd6a13e);
const antiqueGold = paint('metal', 0xe5b243);
const redCopper = paint('metal', 0xb85e36);
const agedBronze = paint('metal', 0x8c6d39);

const indigoSilk = paint('silk', 0x2d4678);
const madderSilk = paint('silk', 0x9c2833);
const emeraldSilk = paint('silk', 0x2e7552);
const violetBrocade = paint('silk', 0x673d82);
const crimsonVelvet = paint('silk', 0x871d2c);
const navyVelvet = paint('silk', 0x283754);
const scarletRibbon = paint('silk', 0xb8292b);
const wornLeather = paint('fur', 0x5b3925);

const celadonJade = paint('glaze', 0x84bfa6);
const paleJade = paint('glaze', 0xc2dfd0);
const pearlShell = paint('glaze', 0xe6e0d5);
const seaGlass = paint('glaze', 0x3c95b8);
const honeyAmber = paint('glaze', 0xe39e2b);
const crimsonWax = paint('glaze', 0xb3242b);
const emeraldGlass = paint('glaze', 0x2d8c5a);

function finalizeClue(id, g, ctx) {
  if (!g.drapes || g.drapes.length === 0) {
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  }
  const h = finish(id, g, ctx);
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

function stampChamferPlinth(g, x0, y0, z0, x1, y1, z1, bevel, colorFn, mat = MAT_MATTE) {
  for (let y = y0; y <= y1; y += 1) {
    const dyTop = y1 - y;
    const inset = dyTop < bevel ? bevel - dyTop : 0;
    for (let z = z0 + inset; z <= z1 - inset; z += 1) {
      for (let x = x0 + inset; x <= x1 - inset; x += 1) {
        const corner =
          Math.min(x - (x0 + inset), x1 - inset - x) +
          Math.min(z - (z0 + inset), z1 - inset - z);
        if (corner < bevel) continue;
        g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
      }
    }
  }
}

/* ==========================================================================
 * GROUP A: 9 WORKSHOP SECRET FORMULAS & MASTER ARTISAN HERITAGE CLUES
 * ========================================================================== */

/**
 * 1. 双染残配方 (c11_sty_torn_dual_dye_formula)
 * Dye-stained wooden workboard, torn two-half hemp-paper mordant recipe booklet,
 * emerald & violet dyed silk swatches, twin mineral pigment dishes & glass stirring rod.
 */
function buildTornDualDyeFormula(id, ctx) {
  const g = grid(76, 30, 56, 0.006);

  // Dye-stained oak workboard with indigo & madder splash stains
  stampChamferPlinth(g, 6, 0, 6, 70, 4, 50, 2, (x, y, z) => {
    if (Math.hypot(x - 18, z - 38) < 8) return indigoSilk(x, y, z);
    if (Math.hypot(x - 56, z - 16) < 7) return madderSilk(x, y, z);
    return warmOak(x, y, z);
  });

  // Left & right jagged torn halves of ancient hemp-paper dye formula booklet
  for (let z = 11; z <= 39; z += 1) {
    const tearX = 35 + Math.round(Math.sin(z * 0.55) * 2);
    for (let x = 11; x <= tearX - 1; x += 1) {
      const curlY = x < 14 ? 6 : 5;
      g.box(x, 5, z, x, curlY, z, creamVellum);
      if (z % 4 === 0 && x >= 15 && x <= tearX - 4) {
        g.set(x, curlY + 1, z, basaltSlate);
      }
    }
    for (let x = tearX + 2; x <= 61; x += 1) {
      const curlY = x > 58 ? 6 : 5;
      g.box(x, 5, z, x, curlY, z, agedParchment);
      if (z % 4 === 2 && x >= tearX + 5 && x <= 56) {
        g.set(x, curlY + 1, z, basaltSlate);
      }
    }
  }
  // Hand-painted botanical dye leaf motif on left sheet & madder mordant chart on right sheet
  g.box(17, 6, 17, 23, 6, 23, emeraldSilk);
  g.box(44, 6, 18, 50, 6, 24, madderSilk);

  // Pleated emerald & violet silk swatches pinned with brass tailor pins
  drape(g, 12, 10, (u, v) => [13 + u, 6 + Math.round(Math.sin(u * 0.7)), 30 + v], emeraldSilk);
  g.box(18, 6, 35, 19, 10, 36, chasedBrass, MAT_METAL);
  drape(g, 12, 10, (u, v) => [45 + u, 6 + Math.round(Math.cos(u * 0.7)), 29 + v], violetBrocade);
  g.box(51, 6, 34, 52, 10, 35, veinSilver, MAT_METAL);

  // Two small porcelain pigment dishes (madder crimson & indigo-alum powder) + glass stirring rod
  lathe(g, 28, 43, [[5, 4], [7, 6], [9, 6.5]], flourWhite);
  lathe(g, 28, 43, [[7, 4.5], [10, 3], [11, 1.5]], madderSilk);

  lathe(g, 45, 43, [[5, 4], [7, 6], [9, 6.5]], flourWhite);
  lathe(g, 45, 43, [[7, 4.5], [10, 3], [11, 1.5]], indigoSilk);

  // Angled clear sea-glass stirring rod resting across indigo dish onto the board
  strand(g, [[41, 9, 43], [58, 15, 46]], seaGlass, 1);
  g.set(58, 15, 46, 0x9bf0ff, MAT_GLOW);
  strand(g, [[50, 5, 44], [58, 14, 46]], flourWhite, 0);

  return finalizeClue(id, g, ctx);
}

/**
 * 2. 青纹银手札 (c11_sty_veinsilver_quench_notes)
 * Scorched smith's wood-and-iron clipboard, copper-clamped singed cowhide quench-temp notes,
 * broken trial blade fragment with glowing silver-blue veinsilver temper & test stone bar.
 */
function buildVeinsilverQuenchNotes(id, ctx) {
  const g = grid(78, 34, 58, 0.0062);

  // Scorched blacksmith walnut clipboard with iron corner shoes
  stampChamferPlinth(g, 6, 0, 6, 72, 5, 52, 2, (x, y, z) =>
    x > 46 && z > 34 ? basaltSlate(x, y, z) : darkWalnut(x, y, z)
  );
  for (const [cx, cz] of [[8, 8], [68, 8], [8, 48], [68, 48]]) {
    g.box(cx, 1, cz, cx + 2, 6, cz + 2, forgedIron, MAT_METAL);
  }

  // Singed cowhide & vellum quench-temperature sheets clamped under heavy red-copper spring clip
  g.box(11, 5, 11, 45, 8, 46, wornLeather);
  for (let z = 13; z <= 44; z += 1) {
    for (let x = 13; x <= 43; x += 1) {
      const singed = x >= 41 || (z >= 42 && x > 33);
      g.box(x, 8, z, x, 10, z, singed ? basaltSlate : creamVellum);
    }
  }
  // Red-copper spring clamp at top (-Z) edge of clipboard
  g.box(21, 8, 9, 35, 13, 15, redCopper, MAT_METAL);
  g.box(25, 13, 10, 31, 16, 13, chasedBrass, MAT_METAL);

  // Drawn quench curve in veinsilver cyan & crimson wax smith seal on sheet
  strand(g, [[16, 11, 36], [24, 11, 22], [32, 11, 29], [39, 11, 19]], veinSilver, 0, MAT_METAL);
  lathe(g, 35, 37, [[10, 3], [12, 3]], crimsonWax);

  // Broken trial sword-blade fragment with silver-blue veinsilver temper fuller
  for (let s = 0; s <= 26; s += 1) {
    const bz = 14 + s;
    const bx = 54 + Math.floor(s * 0.15);
    const halfW = s < 19 ? 4 : Math.max(1, 4 - Math.floor((s - 18) * 0.5));
    g.box(bx - halfW, 5, bz, bx + halfW, 7, bz, veinSilver, MAT_METAL);
    if (s >= 2 && s <= 20) {
      g.set(bx, 8, bz, s % 3 === 0 ? 0x7ef2ff : 0x48c8e8, MAT_GLOW);
    }
  }
  // Tang & brass cross-guard stub at broken hilt end
  g.box(50, 5, 11, 58, 9, 14, chasedBrass, MAT_METAL);

  // Dark basalt quench-temperature test bar & smith tongs jaws along front
  g.box(61, 5, 16, 67, 10, 42, basaltSlate);
  for (const tz of [20, 26, 32, 38]) {
    g.box(62, 10, tz, 66, 11, tz, flourWhite);
  }
  strand(g, [[14, 6, 48], [38, 7, 48], [44, 9, 46]], forgedIron, 1, MAT_METAL);
  strand(g, [[14, 6, 50], [38, 7, 50], [44, 9, 49]], forgedIron, 1, MAT_METAL);

  return finalizeClue(id, g, ctx);
}

/**
 * 3. 校音老木叉 (c11_sty_luthier_tuning_wood_fork)
 * Walnut bench base with curled spruce shavings, hollow rosewood resonance box with upright
 * brass-and-rosewood twin-prong tuning fork, violin soundpost gauge & amber pine-rosin box.
 */
function buildLuthierTuningWoodFork(id, ctx) {
  const g = grid(74, 68, 54, 0.0058);

  // Luthier walnut bench base with crimson velvet inlay pad
  stampChamferPlinth(g, 6, 0, 6, 68, 5, 48, 2, darkWalnut);
  g.box(12, 5, 12, 62, 6, 42, crimsonVelvet);

  // Hollowed rosewood acoustic resonance soundbox plinth with carved f-hole slots
  g.box(18, 6, 16, 46, 18, 36, rosewood);
  g.clearBox(21, 9, 19, 43, 15, 33);
  g.box(19, 17, 17, 45, 18, 35, spruceWood);
  // Twin f-hole acoustic openings pierced through spruce soundboard
  g.clearBox(23, 17, 20, 24, 18, 31);
  g.clearBox(40, 17, 20, 41, 18, 31);

  // Turned rosewood stem & chased-brass collar socketed upright atop resonance soundbox
  lathe(g, 32, 26, [[18, 4.5], [22, 3], [28, 3.5], [31, 4.5]], rosewood);
  lathe(g, 32, 26, [[31, 5], [34, 4]], chasedBrass, MAT_METAL);

  // U-shaped twin acoustic brass prongs rising cleanly to y=64
  strand(g, [[32, 34, 26], [24, 39, 26], [23, 63, 26]], chasedBrass, 1, MAT_METAL);
  strand(g, [[32, 34, 26], [40, 39, 26], [41, 63, 26]], chasedBrass, 1, MAT_METAL);
  g.box(22, 62, 25, 24, 64, 27, 0x9cf4ff, MAT_GLOW);
  g.box(40, 62, 25, 42, 64, 27, 0x9cf4ff, MAT_GLOW);

  // Brass violin soundpost gauge rule & turned amber pine-rosin box on right
  g.box(50, 6, 14, 55, 8, 40, chasedBrass, MAT_METAL);
  for (let z = 16; z <= 38; z += 4) {
    g.set(52, 9, z, forgedIron, MAT_METAL);
  }
  lathe(g, 56, 28, [[6, 5], [10, 5.5]], cedarPlank);
  lathe(g, 56, 28, [[10, 4.2], [13, 3.8]], honeyAmber);

  // Curled spruce wood shavings scattered on front-left corner
  strand(g, [[12, 6, 36], [15, 8, 39], [17, 6, 37]], spruceWood, 0);
  strand(g, [[14, 6, 22], [16, 8, 25], [13, 6, 27]], spruceWood, 0);

  return finalizeClue(id, g, ctx);
}

/**
 * 4. 失传酵母罐 (c11_sty_lost_ale_yeast_crock)
 * Braided straw loop cushion, cellar-frosted plump twin-ear stoneware mother-yeast crock,
 * crimson cloth & hemp-cord wax seal, bamboo yeast ladle & vintage oak year tag.
 */
function buildLostAleYeastCrock(id, ctx) {
  const g = grid(68, 64, 64, 0.0064);
  const cx = 33;
  const cz = 32;

  // Cellar flagstone pad & braided straw loop cushion base
  stampChamferPlinth(g, 8, 0, 8, 60, 4, 56, 2, cellarStone);
  for (let i = 0; i < 24; i += 1) {
    const a0 = (i / 24) * Math.PI * 2;
    const a1 = ((i + 1) / 24) * Math.PI * 2;
    strand(
      g,
      [
        [cx + Math.round(15 * Math.cos(a0)), 6, cz + Math.round(15 * Math.sin(a0))],
        [cx + Math.round(15 * Math.cos(a1)), 6, cz + Math.round(15 * Math.sin(a1))],
      ],
      strawBraid,
      2
    );
  }

  // Plump stoneware mother-yeast crock dusted with cellar white frost on lower belly
  lathe(
    g,
    cx,
    cz,
    [
      [4, 11],
      [12, 16],
      [24, 18],
      [36, 16],
      [44, 11],
      [48, 12],
    ],
    (x, y, z) => (y >= 11 && y <= 17 && (x + z) % 5 === 0 ? flourWhite(x, y, z) : roughCrock(x, y, z))
  );

  // Twin stoneware loop lug-ears on left & right shoulders + braided hemp waist cord
  strand(g, [[cx - 16, 38, cz], [cx - 21, 33, cz], [cx - 17, 27, cz]], roughCrock, 1);
  strand(g, [[cx + 16, 38, cz], [cx + 21, 33, cz], [cx + 17, 27, cz]], roughCrock, 1);
  lathe(g, cx, cz, [[29, 18.4], [31, 18.4]], hempTwine);

  // Pleated red cloth cover & dripping crimson wax seal stamped with brass brewer crest
  drape(
    g,
    24,
    24,
    (u, v) => {
      const dx = u - 12;
      const dz = v - 12;
      const r = Math.hypot(dx, dz);
      const drop = r <= 11 ? 0 : Math.min(8, Math.round((r - 11) * 1.3));
      return [cx + dx, 50 - drop, cz + dz];
    },
    scarletRibbon
  );
  lathe(g, cx, cz, [[46, 12.6], [48, 12.6]], hempTwine);
  lathe(g, cx, cz, [[50, 7], [53, 6], [54, 4]], crimsonWax);
  lathe(g, cx, cz, [[54, 3], [55, 2.5]], chasedBrass, MAT_METAL);

  // Vintage oak year-tag hanging on front hemp cord & bamboo skimming ladle + golden barley ear
  strand(g, [[cx, 47, cz + 12], [cx + 4, 35, cz + 18]], hempTwine, 0);
  g.box(cx + 1, 24, cz + 17, cx + 8, 35, cz + 19, warmOak);
  g.box(cx + 3, 27, cz + 19, cx + 6, 33, cz + 20, creamVellum);

  // Bamboo yeast-skimming ladle resting against right side of crock
  lathe(g, 52, 42, [[4, 4], [8, 4.5]], bambooTone);
  strand(g, [[51, 8, 41], [46, 38, 22]], bambooTone, 1);
  strand(g, [[12, 5, 44], [24, 8, 49]], strawBraid, 1);

  return finalizeClue(id, g, ctx);
}

/**
 * 5. 钟表手绘图 (c11_sty_horologist_gear_draft)
 * Brass-bound sloped drafting board, deep cyanotype escapement blueprint,
 * brass divider caliper & velvet compartment tray holding miniature toothed brass gears.
 */
function buildHorologistGearDraft(id, ctx) {
  const g = grid(84, 34, 60, 0.0062);

  // Brass-edged walnut sloped drafting board (rises gently toward -Z rear)
  for (let z = 6; z <= 53; z += 1) {
    const topY = 4 + Math.floor((53 - z) / 8);
    g.box(6, 0, z, 78, topY, z, darkWalnut);
    g.box(6, topY - 1, z, 7, topY + 1, z, chasedBrass, MAT_METAL);
    g.box(77, topY - 1, z, 78, topY + 1, z, chasedBrass, MAT_METAL);
  }
  g.box(6, 3, 52, 78, 5, 53, chasedBrass, MAT_METAL);
  g.box(6, 9, 6, 78, 11, 7, chasedBrass, MAT_METAL);

  // Deep cyanotype blueprint sheet pinned on left two-thirds of sloped board (x = 10..53)
  for (let z = 10; z <= 49; z += 1) {
    const surfY = 5 + Math.floor((53 - z) / 8);
    for (let x = 10; x <= 53; x += 1) {
      const border = x === 12 || x === 51 || z === 12 || z === 47;
      const d1 = Math.hypot(x - 31, z - 29);
      const gearLine =
        Math.abs(d1 - 11) < 0.8 ||
        Math.abs(d1 - 6) < 0.7 ||
        ((x === 31 || z === 29) && d1 <= 13);
      g.set(x, surfY, z, border || gearLine ? flourWhite : cyanotypeBlue);
    }
  }
  // Rolled blueprint scroll edge along x = 10..12
  for (let z = 10; z <= 49; z += 1) {
    const surfY = 5 + Math.floor((53 - z) / 8);
    g.box(9, surfY, z, 11, surfY + 3, z, flourWhite);
  }

  // Velvet-lined horologist gear tray inset on right (x = 56..74) with 3 miniature toothed brass gears
  for (let z = 11; z <= 48; z += 1) {
    const surfY = 5 + Math.floor((53 - z) / 8);
    g.box(56, surfY, z, 74, surfY + 2, z, darkWalnut);
    if (z >= 13 && z <= 46) {
      g.box(58, surfY + 1, z, 72, surfY + 2, z, navyVelvet);
    }
  }
  for (const [gx, gz, gr] of [[65, 20, 5], [64, 33, 4], [67, 42, 3]]) {
    const gy = 8 + Math.floor((53 - gz) / 8);
    lathe(g, gx, gz, [[gy, gr], [gy + 1, gr]], chasedBrass, MAT_METAL);
    for (let t = 0; t < 8; t += 1) {
      const a = (t * Math.PI) / 4;
      g.set(gx + Math.round((gr + 1) * Math.cos(a)), gy + 1, gz + Math.round((gr + 1) * Math.sin(a)), antiqueGold, MAT_METAL);
    }
    g.set(gx, gy + 2, gz, veinSilver, MAT_METAL);
  }

  // Hinged brass-and-steel divider compass caliper resting across the blueprint
  strand(g, [[28, 12, 16], [19, 8, 39]], chasedBrass, 1, MAT_METAL);
  strand(g, [[28, 12, 16], [38, 8, 40]], chasedBrass, 1, MAT_METAL);
  lathe(g, 28, 16, [[11, 2.5], [14, 2]], veinSilver, MAT_METAL);

  return finalizeClue(id, g, ctx);
}

/**
 * 6. 御厨烘焙谱 (c11_sty_royal_bakery_secret_folio)
 * Flour-dusted cherrywood recipe stand, open gold-tooled leather pastry folio,
 * glazed linden-honey pot, nested copper measuring spoons & glass vanilla-pod tube.
 */
function buildRoyalBakerySecretFolio(id, ctx) {
  const g = grid(76, 52, 56, 0.006);

  // Flour-dusted cherrywood pastry board base
  stampChamferPlinth(g, 6, 0, 6, 70, 5, 50, 2, (x, y, z) =>
    Math.hypot(x - 20, z - 41) < 9 ? flourWhite(x, y, z) : cherryWood(x, y, z)
  );

  // Angled cherrywood lectern cradle supporting open gold-tooled leather bakery folio (x = 10..50)
  for (let z = 12; z <= 36; z += 1) {
    const yBook = 6 + Math.floor((36 - z) * 0.72);
    // Support rib behind lectern
    if (z <= 24) {
      g.box(24, 5, z, 36, yBook, z, cherryWood);
    }
    // Gold-tooled crimson-brown leather cover & open cream vellum illustrated pages
    g.box(10, yBook, z, 50, yBook + 1, z, wornLeather);
    g.set(10, yBook + 1, z, antiqueGold, MAT_METAL);
    g.set(50, yBook + 1, z, antiqueGold, MAT_METAL);
    for (let x = 12; x <= 48; x += 1) {
      const spineDip = Math.abs(x - 30) <= 1 ? 0 : 1;
      const pageCol =
        Math.abs(x - 30) === 0
          ? scarletRibbon
          : x >= 17 && x <= 25 && z >= 18 && z <= 26
          ? sunYellow
          : (z % 4 === 0 && Math.abs(x - 30) > 3 ? darkWalnut : creamVellum);
      g.box(x, yBook + 1, z, x, yBook + 2 + spineDip, z, pageCol);
    }
  }
  // Lectern lower lip ledge
  g.box(9, 6, 36, 51, 10, 38, cherryWood);

  // Glazed stoneware linden-honey pot with golden honey drip & carved crown pastry stamp on right
  lathe(g, 60, 20, [[5, 5], [10, 7], [16, 6], [19, 4.5]], warmOak);
  lathe(g, 60, 20, [[17, 5.2], [20, 5]], honeyAmber);
  lathe(g, 60, 20, [[20, 4.5], [23, 2]], spruceWood);

  // Linked red-copper measuring spoons on front-left & corked glass vanilla-pod vial on front-right
  for (const [sx, sr] of [[18, 3.5], [27, 2.8], [34, 2.2]]) {
    lathe(g, sx, 43, [[5, sr], [7, sr]], redCopper, MAT_METAL);
    strand(g, [[sx, 7, 43], [41, 7, 43]], redCopper, 0, MAT_METAL);
  }
  // Glass tube with dark vanilla pod inside
  for (let x = 48; x <= 65; x += 1) {
    const isCork = x >= 63;
    g.box(x, 5, 40, x, 9, 44, isCork ? cedarPlank : seaGlass);
    if (!isCork && x >= 50 && x <= 61) {
      g.set(x, 7, 42, ebonyWood);
    }
  }
  g.set(55, 10, 42, 0xfff0b8, MAT_GLOW);

  return finalizeClue(id, g, ctx);
}

/**
 * 7. 果园嫁接板 (c11_sty_orchard_grafting_slate)
 * Rustic cedar rack, tilted bluestone slate incised with cleft-grafting angles,
 * copper-ferruled curved grafting knife, beeswax sealing pot, fresh green scion & hemp spool.
 */
function buildOrchardGraftingSlate(id, ctx) {
  const g = grid(78, 48, 56, 0.0062);

  // Rustic cedar garden tray base
  stampChamferPlinth(g, 6, 0, 6, 72, 5, 50, 2, cedarPlank);

  // Tilted cedar-framed bluestone slate tablet incised with white branch-grafting diagrams
  for (let z = 12; z <= 34; z += 1) {
    const ySlate = 6 + Math.floor((34 - z) * 1.25);
    if (z === 16 || z === 28) {
      g.box(16, 5, z, 20, ySlate, z, warmOak);
      g.box(44, 5, z, 48, ySlate, z, warmOak);
    }
    for (let x = 11; x <= 53; x += 1) {
      const isFrame = x <= 13 || x >= 51 || z === 12 || z === 34;
      g.box(x, ySlate, z, x, ySlate + 2, z, isFrame ? warmOak : basaltSlate);
    }
  }
  // Chalk-incised Y-branch cleft-grafting diagram on tilted slate face
  strand(g, [[22, 12, 30], [32, 22, 22]], flourWhite, 0);
  strand(g, [[32, 22, 22], [26, 31, 15]], flourWhite, 0);
  strand(g, [[32, 22, 22], [41, 31, 15]], flourWhite, 0);
  strand(g, [[35, 14, 29], [45, 22, 22]], flourWhite, 0);

  // Fresh emerald-budded apple scion shoot bound in scarlet bast cord along front
  strand(g, [[12, 6, 41], [30, 7, 42], [44, 9, 41]], warmOak, 1);
  strand(g, [[28, 7, 42], [38, 12, 44]], mossTuft, 1);
  g.box(25, 6, 40, 29, 9, 44, scarletRibbon);
  g.box(38, 11, 43, 41, 14, 46, emeraldSilk);

  // Curved silver-steel grafting knife with copper ferrule & walnut handle
  g.box(48, 5, 39, 59, 8, 43, darkWalnut);
  g.box(59, 5, 39, 61, 8, 43, redCopper, MAT_METAL);
  strand(g, [[61, 7, 41], [67, 7, 42], [70, 7, 45]], veinSilver, 1, MAT_METAL);

  // Stoneware beeswax sealing pot & wound spool of hemp binding twine on right
  lathe(g, 62, 18, [[5, 5], [11, 6.5], [15, 5.5]], roughCrock);
  lathe(g, 62, 18, [[15, 4.5], [17, 4]], honeyAmber);
  lathe(g, 62, 31, [[5, 4.5], [13, 4.5]], hempTwine);
  lathe(g, 62, 31, [[5, 5], [6, 5]], spruceWood);
  lathe(g, 62, 31, [[13, 5], [14, 5]], spruceWood);

  return finalizeClue(id, g, ctx);
}

/**
 * 8. 船匠比例尺 (c11_sty_shipwright_keel_scale)
 * Drydock teak long plinth with brass vernier scale, segmented oak half-hull keel & rib model,
 * brass curvature template & carpenter's ink-pot snap-line with plumb-bob.
 */
function buildShipwrightKeelScale(id, ctx) {
  const g = grid(92, 48, 54, 0.0068);

  // Long drydock teak plinth with inlaid brass proportion scale along front edge
  stampChamferPlinth(g, 5, 0, 7, 87, 5, 47, 2, teakWood);
  g.box(9, 5, 39, 83, 7, 44, darkWalnut);
  for (let x = 11; x <= 81; x += 2) {
    g.box(x, 7, 40, x, 8, x % 6 === 1 ? 43 : 42, x % 6 === 1 ? veinSilver : chasedBrass, MAT_METAL);
  }

  // Keel cradle blocks, segmented oak keel spine, rising prow stempost & sternpost (x = 12..72, z = 23)
  for (const kx of [20, 38, 56]) {
    g.box(kx - 2, 5, 20, kx + 2, 10, 26, darkWalnut);
  }
  for (let x = 14; x <= 68; x += 1) {
    const sheer = Math.round(Math.pow((x - 38) / 28, 2) * 3);
    g.box(x, 10 + sheer, 22, x, 14 + sheer, 24, warmOak);
  }
  // Rising curved oak prow stempost (+X) & sternpost (-X)
  strand(g, [[67, 13, 23], [73, 24, 23], [76, 38, 23]], warmOak, 2);
  strand(g, [[15, 13, 23], [11, 26, 23]], warmOak, 2);
  g.set(76, 40, 23, chasedBrass, MAT_METAL);

  // Seven symmetrically curved oak hull rib frames & upper sheer strake battens
  const ribXs = [20, 27, 34, 41, 48, 55, 62];
  for (const rx of ribXs) {
    const distMid = Math.abs(rx - 41) / 24;
    const beam = Math.round(11 - distMid * 4);
    const gunwaleY = 26 + Math.round(distMid * 3);
    strand(
      g,
      [
        [rx, gunwaleY, 23 - beam],
        [rx, 15, 23 - Math.round(beam * 0.85)],
        [rx, 12, 23],
        [rx, 15, 23 + Math.round(beam * 0.85)],
        [rx, gunwaleY, 23 + beam],
      ],
      spruceWood,
      1
    );
  }
  // Longitudinal sheer battens uniting all ribs solidly
  strand(
    g,
    [[11, 26, 23], [27, 26, 13], [48, 26, 13], [74, 34, 23]],
    cedarPlank,
    1
  );
  strand(
    g,
    [[11, 26, 23], [27, 26, 33], [48, 26, 33], [74, 34, 23]],
    cedarPlank,
    1
  );

  // Cut-out chased-brass hull curvature French-curve gauge & carpenter's ink snap-line + plumb-bob
  strand(g, [[14, 6, 12], [24, 6, 10], [34, 6, 14], [26, 6, 16], [14, 6, 12]], chasedBrass, 1, MAT_METAL);
  g.box(74, 5, 12, 83, 13, 22, ebonyWood);
  lathe(g, 78, 17, [[13, 3], [15, 2.5]], agedBronze, MAT_METAL);
  lathe(g, 78, 30, [[5, 3], [10, 4], [14, 1.5]], pewterMetal, MAT_METAL);
  strand(g, [[78, 13, 22], [78, 14, 30]], hempTwine, 0);

  return finalizeClue(id, g, ctx);
}

/**
 * 9. 炼金禁配牌 (c11_sty_alchemy_hazard_plaque)
 * Acid-scorched stone plinth, black-and-yellow striped frame riveted with red-copper warning plaque,
 * relief distillation flask & flame emblem, plus brass charcoal anti-vapor filter canister.
 */
function buildAlchemyHazardPlaque(id, ctx) {
  const g = grid(76, 54, 54, 0.0064);

  // Acid-corroded & scorched basalt stone base
  stampChamferPlinth(g, 6, 0, 8, 70, 6, 46, 2, (x, y, z) =>
    Math.hypot(x - 60, z - 34) < 8 ? mossTuft(x, y, z) : basaltSlate(x, y, z)
  );

  // Upright tilted hazard signboard with black-and-yellow diagonal chevron border (x = 10..50)
  for (let y = 6; y <= 46; y += 1) {
    const zPlaque = 26 - Math.floor((y - 6) * 0.18);
    if (y <= 18) {
      g.box(16, 6, zPlaque - 5, 20, y, zPlaque, forgedIron, MAT_METAL);
      g.box(40, 6, zPlaque - 5, 44, y, zPlaque, forgedIron, MAT_METAL);
    }
    for (let x = 10; x <= 50; x += 1) {
      const onBorder = x <= 13 || x >= 47 || y <= 9 || y >= 43;
      if (onBorder) {
        const stripe = Math.floor((x + y) / 4) % 2 === 0 ? sunYellow : basaltSlate;
        g.box(x, y, zPlaque - 2, x, y, zPlaque + 1, stripe);
      } else {
        g.box(x, y, zPlaque - 2, x, y, zPlaque, redCopper, MAT_METAL);
      }
    }
  }
  // Corner iron rivets on hazard plaque
  for (const [rx, ry, rz] of [[12, 8, 27], [48, 8, 27], [12, 44, 20], [48, 44, 20]]) {
    g.box(rx - 1, ry - 1, rz, rx + 1, ry + 1, rz + 1, forgedIron, MAT_METAL);
  }

  // Raised relief distillation retort flask & volatile crimson-gold flame emblem on copper face
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      if (dx * dx + dy * dy <= 34) {
        const y = 21 + dy;
        const z = 27 - Math.floor((y - 6) * 0.18);
        g.box(29 + dx, y, z, 29 + dx, y, z + 2, dy < 0 ? 0xff6b2b : sunYellow, dy < 0 ? MAT_GLOW : MAT_MATTE);
      }
    }
  }
  // Curved retort neck & crimson warning flame tongue above flask
  strand(g, [[29, 27, 23], [33, 34, 22], [40, 30, 23]], chasedBrass, 1, MAT_METAL);
  strand(g, [[26, 28, 24], [29, 37, 22], [31, 31, 23]], scarletRibbon, 1);

  // Brass-and-charcoal anti-vapor filter canister + shattered emerald reagent glass shards on right
  lathe(g, 60, 22, [[6, 7], [10, 7.5], [22, 7.5], [25, 6]], agedBronze, MAT_METAL);
  lathe(g, 60, 22, [[13, 7.8], [18, 7.8]], basaltSlate);
  lathe(g, 60, 22, [[25, 6.5], [28, 5], [30, 2.5]], chasedBrass, MAT_METAL);

  // Broken emerald glass shard & glowing volatile sulfur crystal on front-right
  strand(g, [[54, 6, 35], [61, 11, 37], [65, 6, 39]], emeraldGlass, 1);
  g.box(58, 6, 38, 61, 9, 41, 0xb8ff47, MAT_GLOW);

  return finalizeClue(id, g, ctx);
}

/* ==========================================================================
 * GROUP B: 9 HEARTFELT BONDS, CHILDHOOD TREASURE & CENTURY-SHOP HEIRLOOMS
 * ========================================================================== */

/**
 * 10. 双鱼拼合图 (c11_sty_twin_fish_split_map)
 * Wave-carved camphorwood flat map box, jagged-tooth half parchment nautical/valley chart,
 * celadon-and-bronze interlocking half Twin-Fish paperweight & pocket mariner's compass.
 */
function buildTwinFishSplitMap(id, ctx) {
  const g = grid(80, 28, 60, 0.006);

  // Wave-carved camphorwood flat map casket with brass corners & raised rim
  stampChamferPlinth(g, 6, 0, 6, 74, 5, 54, 2, teakWood);
  for (let x = 8; x <= 72; x += 1) {
    const waveCol = Math.floor(x / 5) % 2 === 0 ? warmOak : cedarPlank;
    g.box(x, 5, 7, x, 8, 9, waveCol);
    g.box(x, 5, 51, x, 8, 53, waveCol);
  }
  g.box(7, 5, 7, 9, 8, 53, warmOak);
  g.box(71, 5, 7, 73, 8, 53, warmOak);
  for (const [bx, bz] of [[7, 7], [71, 7], [7, 51], [71, 51]]) {
    g.box(bx, 5, bz, bx + 2, 9, bz + 2, chasedBrass, MAT_METAL);
  }

  // Jagged sawtooth-edge ancient yellowed parchment map half (+ matching right fragment edge)
  for (let z = 12; z <= 48; z += 1) {
    const sawX = 46 + ((z >> 2) % 2 === 0 ? (z % 4) : 4 - (z % 4));
    for (let x = 12; x <= sawX; x += 1) {
      const seaLine = Math.abs(z - (18 + Math.round(Math.sin(x * 0.16) * 5))) <= 1;
      const island = Math.hypot(x - 24, z - 35) < 5;
      g.box(x, 5, z, x, 6, z, seaLine ? seaGlass : island ? cedarPlank : creamVellum);
    }
  }
  // Crimson mountain-vault seal mark on chart
  g.box(22, 7, 33, 26, 7, 37, crimsonWax);

  // Half-interlocking celadon-jade & bronze Twin-Fish paperweight resting over the jagged seam
  g.ellipsoid(42, 9, 26, 8, 3, 4, celadonJade);
  strand(g, [[33, 9, 26], [29, 10, 22]], emeraldSilk, 1);
  strand(g, [[33, 9, 26], [29, 10, 30]], emeraldSilk, 1);
  g.set(47, 11, 25, 0xff3d5a, MAT_GLOW);

  g.ellipsoid(45, 9, 33, 7, 3, 3.5, agedBronze, MAT_METAL);
  strand(g, [[52, 9, 33], [55, 10, 30]], agedBronze, 1, MAT_METAL);
  strand(g, [[52, 9, 33], [55, 10, 36]], agedBronze, 1, MAT_METAL);
  g.box(43, 8, 28, 46, 12, 31, veinSilver, MAT_METAL);
  strand(g, [[44, 8, 35], [48, 6, 46]], scarletRibbon, 1);

  // Brass pocket mariner's compass in right casket recess
  lathe(g, 60, 24, [[5, 7], [9, 7.5], [11, 7]], chasedBrass, MAT_METAL);
  lathe(g, 60, 24, [[10, 5.5], [11, 5.5]], flourWhite);
  strand(g, [[57, 12, 24], [63, 12, 24]], scarletRibbon, 0);
  g.set(60, 12, 24, 0x8ef4ff, MAT_GLOW);

  return finalizeClue(id, g, ctx);
}

/**
 * 11. 木盒求婚戒 (c11_sty_carved_box_betrothal_band)
 * Open floral-carved walnut jewelry box, plush crimson velvet cushion with angled
 * silver-filigree & sapphire/ruby betrothal bands, and pressed dried-flower vow note.
 */
function buildCarvedBoxBetrothalBand(id, ctx) {
  const g = grid(64, 56, 58, 0.0056);

  // Carved walnut display base & pressed dried-flower love slip on front-right apron
  stampChamferPlinth(g, 6, 0, 8, 58, 4, 52, 2, rosewood);
  g.box(38, 4, 38, 54, 5, 49, creamVellum);
  strand(g, [[42, 6, 46], [48, 6, 41]], mossTuft, 0);
  g.box(47, 6, 40, 50, 7, 43, scarletRibbon);

  // Walnut floral-relief square jewelry casket body (x = 12..44, z = 18..42)
  for (const [fx, fz] of [[13, 19], [41, 19], [13, 39], [41, 39]]) {
    g.box(fx, 4, fz, fx + 2, 7, fz + 2, chasedBrass, MAT_METAL);
  }
  g.box(12, 6, 18, 44, 19, 42, darkWalnut);
  relief(g, 15, 8, 42, 26, 9, spruceWood);
  g.box(26, 15, 42, 30, 19, 44, chasedBrass, MAT_METAL);

  // Plush tufted crimson velvet interior cushion
  g.box(15, 16, 21, 41, 21, 39, crimsonVelvet);

  // Upright silver-filigree & gold betrothal pair bands angled on velvet cushion with gems
  for (let i = 0; i < 20; i += 1) {
    const a = (i / 20) * Math.PI * 2;
    const ry = 23 + Math.round(5 * Math.sin(a));
    const rz = 29 + Math.round(2 * Math.sin(a));
    const rx1 = 24 + Math.round(5 * Math.cos(a));
    const rx2 = 32 + Math.round(4.5 * Math.cos(a));
    if (ry >= 20) {
      g.box(rx1, ry, rz, rx1 + 1, ry + 1, rz + 1, veinSilver, MAT_METAL);
      g.box(rx2, ry, rz + 2, rx2 + 1, ry + 1, rz + 3, antiqueGold, MAT_METAL);
    }
  }
  // Crowned sapphire-blue & ruby-red gemstones at apex of the two bands
  g.box(23, 28, 30, 26, 31, 32, 0x45b6ff, MAT_GLOW);
  g.box(31, 27, 32, 34, 30, 34, 0xff3b5c, MAT_GLOW);

  // Open hinged carved walnut lid tilted back at rear (z = 11..19, y = 19..50) with vow note inside
  for (const hx of [17, 38]) {
    g.box(hx, 18, 17, hx + 2, 22, 20, chasedBrass, MAT_METAL);
  }
  for (let dy = 0; dy <= 28; dy += 1) {
    const y = 20 + dy;
    const z = 18 - Math.floor(dy * 0.25);
    g.box(12, y, z - 3, 44, y, z, darkWalnut);
    if (dy >= 5 && dy <= 22) {
      g.box(17, y, z, 39, y, z + 1, dy % 4 === 0 ? basaltSlate : creamVellum);
    }
  }
  relief(g, 16, 24, 15, 24, 18, antiqueGold);

  return finalizeClue(id, g, ctx);
}

/**
 * 12. 慈幼募捐箱 (c11_sty_orphanage_charity_coffer)
 * Warm oak low stand, sloped-top wooden donation box hand-painted with bright yellow sunflower,
 * brass coin slot with scattered silver/copper coins & child's thank-you origami paper crane.
 */
function buildOrphanageCharityCoffer(id, ctx) {
  const g = grid(74, 62, 56, 0.0066);

  // Warm chamfered oak low step-stand with anonymous smith's pledge slip tucked under left side
  stampChamferPlinth(g, 6, 0, 8, 68, 6, 48, 2, warmOak);
  g.box(8, 6, 36, 17, 7, 45, creamVellum);

  // Oak charity coffer body with forged-iron corner straps & front brass padlock (x = 16..52, z = 14..38)
  g.box(16, 6, 14, 52, 40, 38, cedarPlank);
  for (const sx of [16, 50]) {
    g.box(sx, 6, 14, sx + 2, 40, 38, warmOak);
    g.box(sx - 1, 12, 13, sx + 3, 15, 39, forgedIron, MAT_METAL);
    g.box(sx - 1, 32, 13, sx + 3, 35, 39, forgedIron, MAT_METAL);
  }

  // Sloped shed-roof coin-box lid (rises from front y=40 at z=39 up to rear y=52 at z=13)
  for (let z = 13; z <= 39; z += 1) {
    const lidY = 40 + Math.round(((39 - z) / 26) * 12);
    g.box(14, 39, z, 54, lidY, z, warmOak);
  }
  // Chased-brass coin slot bezel on sloped roof & gleaming gold coin caught halfway in slot
  g.box(27, 45, 24, 41, 48, 29, chasedBrass, MAT_METAL);
  g.box(29, 47, 26, 39, 48, 27, ebonyWood);
  lathe(g, 34, 26, [[47, 4], [54, 4], [56, 2.5]], antiqueGold, MAT_METAL);
  g.set(34, 56, 26, 0xfff099, MAT_GLOW);

  // Hand-painted golden sunflower petals & warm brown seed center on front coffer panel (z = 38..40)
  for (let py = -9; py <= 9; py += 1) {
    for (let px = -9; px <= 9; px += 1) {
      const r = Math.hypot(px, py);
      if (r <= 4.2) {
        g.box(34 + px, 23 + py, 38, 34 + px, 23 + py, 40, darkWalnut);
      } else if (r <= 9.2) {
        const ang = Math.atan2(py, px);
        if (Math.cos(ang * 10) > -0.25) {
          g.box(34 + px, 23 + py, 38, 34 + px, 23 + py, 39, sunYellow);
        }
      }
    }
  }
  strand(g, [[34, 14, 39], [34, 8, 39]], mossTuft, 1);

  // Scattered silver & copper donation coins + child's folded coral-and-white origami crane on right
  lathe(g, 58, 38, [[6, 3], [7, 3]], veinSilver, MAT_METAL);
  lathe(g, 62, 32, [[6, 2.5], [7, 2.5]], redCopper, MAT_METAL);
  lathe(g, 55, 43, [[6, 2.5], [7, 2.5]], chasedBrass, MAT_METAL);

  // Child's thank-you origami paper crane perched at (59, 6..18, 21)
  g.box(57, 6, 19, 61, 11, 23, coralPaper);
  strand(g, [[59, 10, 21], [54, 16, 17]], flourWhite, 1);
  strand(g, [[59, 10, 21], [65, 16, 17]], flourWhite, 1);
  strand(g, [[59, 10, 22], [59, 17, 26], [59, 16, 28]], coralPaper, 0);
  strand(g, [[59, 10, 19], [59, 16, 15]], coralPaper, 0);

  return finalizeClue(id, g, ctx);
}

/**
 * 13. 老兵铁勋章 (c11_sty_veteran_iron_medal_case)
 * Worn dark-brown leather flat medal case open on navy velvet, battle-scarred black-iron
 * oak-leaf Maltese cross medal with faded red-white ribbon, and brass pocket-watch photo locket.
 */
function buildVeteranIronMedalCase(id, ctx) {
  const g = grid(74, 46, 58, 0.0058);

  // Worn dark-brown leather presentation case base lined in deep navy uniform velvet
  stampChamferPlinth(g, 6, 0, 12, 68, 7, 52, 2, wornLeather);
  g.box(10, 6, 16, 64, 9, 48, navyVelvet);
  g.box(33, 4, 52, 41, 8, 54, chasedBrass, MAT_METAL);

  // Hinged open leather lid angled up at rear (z = 6..14, y = 7..40) lined in cream silk & comrade slip
  for (const hx of [16, 56]) {
    g.box(hx, 6, 12, hx + 3, 10, 15, agedBronze, MAT_METAL);
  }
  for (let dy = 0; dy <= 30; dy += 1) {
    const y = 8 + dy;
    const z = 13 - Math.floor(dy * 0.22);
    g.box(6, y, z - 2, 68, y, z, wornLeather);
    if (dy >= 4 && dy <= 26) {
      g.box(11, y, z, 63, y, z + 1, navyVelvet);
    }
  }
  // Folded comrade honor-roll parchment tucked under silk band inside open lid
  g.box(16, 15, 10, 36, 30, 12, creamVellum);
  g.box(15, 21, 11, 37, 23, 13, scarletRibbon);

  // Faded red-and-white striped woven suspension ribbon & brass pin bar (left-center velvet bed)
  for (let z = 18; z <= 27; z += 1) {
    for (let x = 20; x <= 34; x += 1) {
      const col = Math.abs(x - 27) <= 2 ? flourWhite : scarletRibbon;
      g.box(x, 9, z, x, 10, z, col);
    }
  }
  g.box(19, 9, 27, 35, 11, 29, chasedBrass, MAT_METAL);

  // Battle-scarred blackened-iron Maltese cross medal with bronze oak-leaf relief & silver star
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      const inArm = (ax <= 3 + Math.floor(az * 0.35) && az <= 8) || (az <= 3 + Math.floor(ax * 0.35) && ax <= 8);
      const battleChip = dx >= 5 && dz >= 5;
      if (inArm && !battleChip) {
        g.box(27 + dx, 9, 37 + dz, 27 + dx, 12, 37 + dz, forgedIron, MAT_METAL);
      }
    }
  }
  lathe(g, 27, 37, [[12, 3.5], [13, 3]], agedBronze, MAT_METAL);
  g.box(26, 13, 36, 28, 14, 38, veinSilver, MAT_METAL);

  // Antique brass pocket-watch old-photo locket frame resting on right velvet compartment
  lathe(g, 52, 33, [[9, 8], [12, 8.5], [13, 8]], chasedBrass, MAT_METAL);
  lathe(g, 52, 33, [[12, 6], [13, 6]], agedParchment);
  g.box(50, 13, 31, 54, 14, 35, darkWalnut);
  g.box(51, 9, 23, 53, 13, 25, chasedBrass, MAT_METAL);

  return finalizeClue(id, g, ctx);
}

/**
 * 14. 孩童藏宝图 (c11_sty_child_crayon_treasure_map)
 * Mossy log-slice wooden stump base, crinkled white wax-crayon map with big green tree & red X,
 * snapped red & blue crayons, colorful glass marbles & vintage tin biscuit treasure box.
 */
function buildChildCrayonTreasureMap(id, ctx) {
  const g = grid(78, 38, 60, 0.0062);

  // Moss-edged backyard log-slice stump base with endgrain growth bands & bark skirt
  lathe(g, 39, 30, [[0, 27], [6, 27], [7, 26]], darkWalnut);
  lathe(g, 39, 30, [[6, 24.5], [7, 24.5]], stumpEndgrain);
  g.box(12, 2, 46, 22, 8, 52, mossTuft);
  g.box(56, 2, 10, 64, 8, 17, mossTuft);

  // Crinkled white drawing paper spread across log stump with playful wax-crayon tree, brook & red X
  for (let z = 14; z <= 45; z += 1) {
    for (let x = 16; x <= 54; x += 1) {
      const crinkle = Math.round(Math.sin(x * 0.28) * 0.6 + Math.cos(z * 0.32) * 0.6);
      const py = 8 + Math.max(0, crinkle);
      g.box(x, 7, z, x, py, z, flourWhite);
    }
  }
  // Crayon green locust tree, brown trunk, blue winding brook & bold red X treasure mark
  g.box(22, 9, 28, 25, 10, 38, warmOak);
  g.ellipsoid(24, 10, 24, 6, 1, 5, mossTuft);
  strand(g, [[28, 9, 39], [35, 9, 31], [42, 9, 20]], seaGlass, 1);
  strand(g, [[41, 10, 31], [49, 10, 39]], scarletRibbon, 1);
  strand(g, [[49, 10, 31], [41, 10, 39]], scarletRibbon, 1);

  // Snapped chunky red & blue wax crayons resting near front edge of map
  g.box(20, 8, 43, 31, 11, 46, scarletRibbon);
  g.box(23, 8, 43, 28, 11, 46, coralPaper);
  g.box(34, 8, 44, 43, 11, 47, cyanotypeBlue);

  // Colorful sea-glass & amber marbles weighting map corners
  g.ellipsoid(19, 11, 17, 3, 3, 3, seaGlass);
  g.set(19, 14, 17, 0x9cf8ff, MAT_GLOW);
  g.ellipsoid(51, 11, 17, 3, 3, 3, honeyAmber);
  g.set(51, 14, 17, 0xffe999, MAT_GLOW);
  g.ellipsoid(18, 10, 40, 2.5, 2.5, 2.5, violetBrocade);

  // Painted tin biscuit box peeking open on right edge of stump with golden acorn inside
  g.box(53, 7, 25, 65, 16, 41, pewterMetal, MAT_METAL);
  g.box(53, 10, 25, 65, 14, 41, sunYellow);
  g.box(52, 16, 23, 66, 19, 39, scarletRibbon);
  lathe(g, 59, 33, [[16, 2.5], [21, 2]], antiqueGold, MAT_METAL);

  return finalizeClue(id, g, ctx);
}

/**
 * 15. 姐妹半块玉 (c11_sty_sisters_split_jade_pendant)
 * Carved rosewood & violet brocade tray, luminous celadon-white half-crescent jade pendant
 * with stepped match-teeth & silver filigree hinge, vermilion knot long tassel & bamboo slip.
 */
function buildSistersSplitJadePendant(id, ctx) {
  const g = grid(72, 26, 56, 0.0056);

  // Carved dark rosewood presentation tray inlaid with purple-violet brocade silk
  stampChamferPlinth(g, 6, 0, 8, 66, 5, 48, 2, rosewood);
  g.box(10, 5, 12, 62, 7, 44, violetBrocade);
  for (const [cx, cz] of [[8, 10], [62, 10], [8, 44], [62, 44]]) {
    g.box(cx, 5, cz, cx + 2, 8, cz + 2, chasedBrass, MAT_METAL);
  }

  // Luminous celadon-white half-crescent jade pendant with interlocking stepped fracture teeth
  const jx = 34;
  const jz = 26;
  for (let dz = -12; dz <= 12; dz += 1) {
    for (let dx = -14; dx <= 4; dx += 1) {
      const r = Math.hypot(dx, dz);
      const toothMax = ((dz + 12) >> 1) % 2 === 0 ? 1 : 3;
      if (r >= 5.5 && r <= 12.5 && dx <= toothMax) {
        const col = r > 9.5 ? paleJade : celadonJade;
        g.box(jx + dx, 7, jz + dz, jx + dx, 11, jz + dz, col);
      }
    }
  }
  // Silver-filigree hinge leaves & subtle jade luster glint
  g.box(jx + 1, 8, jz - 10, jx + 4, 12, jz - 7, veinSilver, MAT_METAL);
  g.box(jx + 1, 8, jz + 7, jx + 4, 12, jz + 10, veinSilver, MAT_METAL);
  g.set(jx - 8, 12, jz, 0xc8fff0, MAT_GLOW);

  // Braided vermilion double-happiness knot & long twin flowing silk tassels
  g.box(jx - 3, 7, jz + 12, jx + 2, 11, jz + 16, scarletRibbon);
  g.set(jx - 1, 12, jz + 14, antiqueGold, MAT_METAL);
  strand(g, [[jx - 2, 8, jz + 16], [46, 7, 41], [56, 6, 43]], scarletRibbon, 1);
  strand(g, [[jx + 1, 8, jz + 16], [49, 7, 37], [59, 6, 39]], scarletRibbon, 1);

  // Inscribed farewell bamboo tally slip resting along the right side of the brocade tray
  g.box(46, 7, 14, 56, 9, 33, bambooTone);
  for (let z = 17; z <= 29; z += 3) {
    g.box(50, 9, z, 52, 10, z + 1, basaltSlate);
  }
  strand(g, [[51, 8, 13], [54, 7, 11]], scarletRibbon, 0);

  return finalizeClue(id, g, ctx);
}

/**
 * 16. 和解敬酒壶 (c11_sty_neighbor_truce_wine_flagon)
 * Courtyard bluestone-brick tray, hammered pewter & celadon flat truce wine flagon tied with
 * red silk ribbon & wooden peace-tag, twin filled stoneware wine cups & roasted peanut saucer.
 */
function buildNeighborTruceWineFlagon(id, ctx) {
  const g = grid(74, 62, 56, 0.0062);

  // Courtyard grey-blue brick wall-coping tray
  stampChamferPlinth(g, 6, 0, 8, 68, 6, 48, 2, courtyardBrick);

  // Hammered pewter & celadon-trimmed flat oval truce wine flagon (centered at x=28, z=25)
  for (let y = 6; y <= 44; y += 1) {
    const t = (y - 6) / 38;
    const rx = y < 36 ? Math.round(11 - Math.pow((t - 0.42) * 1.6, 2) * 4) : 4;
    const rz = y < 36 ? Math.round(7 - Math.pow((t - 0.42) * 1.6, 2) * 2.5) : 4;
    const isRibbon = y >= 23 && y <= 26;
    g.ellipsoid(
      28,
      y,
      25,
      Math.max(3, rx),
      1,
      Math.max(3, rz),
      isRibbon ? scarletRibbon : y > 38 ? celadonJade : pewterMetal,
      isRibbon || y > 38 ? MAT_MATTE : MAT_METAL
    );
  }
  // Flared flagon lip, corked ivory stopper, curved pouring spout & arched ear handle
  lathe(g, 28, 25, [[45, 5], [47, 5.5]], chasedBrass, MAT_METAL);
  lathe(g, 28, 25, [[47, 3.5], [52, 3], [54, 1.5]], cedarPlank);
  strand(g, [[37, 26, 25], [44, 38, 25], [46, 43, 25]], pewterMetal, 1, MAT_METAL);
  strand(g, [[19, 41, 25], [13, 33, 25], [17, 21, 25]], pewterMetal, 1, MAT_METAL);

  // Trailing red silk ribbon bow & inscribed wooden peace-truce tag on front of flagon
  strand(g, [[28, 24, 32], [33, 14, 36], [36, 7, 39]], scarletRibbon, 1);
  g.box(22, 13, 32, 28, 22, 34, spruceWood);
  g.box(24, 15, 34, 26, 20, 35, basaltSlate);

  // Two side-by-side coarse stoneware toast cups filled with golden osmanthus wine
  for (const [cx, cz] of [[49, 20], [58, 29]]) {
    lathe(g, cx, cz, [[6, 4.5], [11, 5.5], [16, 5.5]], roughCrock);
    lathe(g, cx, cz, [[14, 4.2], [16, 4.2]], honeyAmber);
    g.set(cx, 16, cz, 0xffe885, MAT_GLOW);
  }

  // Glazed porcelain side saucer heaped with golden roasted peanuts on front-right
  lathe(g, 48, 39, [[6, 5], [8, 7.5], [9, 8]], celadonJade);
  for (const [px, pz] of [[46, 38], [50, 39], [48, 41], [47, 36], [51, 37]]) {
    g.ellipsoid(px, 10, pz, 2, 1.5, 1.5, cedarPlank);
  }

  return finalizeClue(id, g, ctx);
}

/**
 * 17. 远洋祈福牌 (c11_sty_ocean_safe_voyage_plaque)
 * Salt-bleached driftwood ship-timber base, camphorwood blessing plaque inlaid with pearl-shell
 * storm-petrel & lighthouse relief, braided anchor-knot hemp rope & spiral sea-conch wind chime.
 */
function buildOceanSafeVoyagePlaque(id, ctx) {
  const g = grid(74, 60, 48, 0.0062);

  // Salt-bleached driftwood ship-timber stand base with carved wave crest
  stampChamferPlinth(g, 8, 0, 10, 66, 6, 38, 2, driftwood);
  g.box(16, 6, 18, 52, 11, 30, warmOak);

  // Upright camphorwood blessing plaque (x = 18..50, y = 10..50, z = 22..26) with beveled crest
  for (let y = 10; y <= 50; y += 1) {
    const taper = y > 40 ? Math.floor((y - 40) * 0.8) : 0;
    g.box(18 + taper, y, 22, 50 - taper, y, 26, teakWood);
  }
  relief(g, 20, 12, 26, 28, 28, cedarPlank);

  // Mother-of-pearl inlaid lighthouse tower, glowing sea-glass beacon, ocean waves & soaring petrel
  for (let x = 21; x <= 47; x += 1) {
    const waveY = 15 + Math.round(Math.sin(x * 0.45) * 1.5);
    g.box(x, 13, 26, x, waveY, 27, seaGlass);
  }
  // Pearl-shell lighthouse on left & glowing sea-blue beacon jewel
  g.box(24, 16, 26, 28, 32, 28, pearlShell);
  g.box(25, 32, 26, 27, 36, 29, 0x6bf2ff, MAT_GLOW);
  // Mother-of-pearl soaring storm-petrel wings on upper right
  strand(g, [[34, 33, 27], [39, 36, 28], [44, 34, 27]], pearlShell, 1);
  strand(g, [[39, 36, 28], [41, 31, 27]], pearlShell, 0);

  // Braided hemp-and-scarlet anchor-knot lanyard looped through top eyelet
  g.clearBox(33, 44, 21, 35, 46, 27);
  strand(g, [[34, 46, 24], [34, 55, 24], [26, 51, 21], [19, 38, 21]], hempTwine, 1);
  strand(g, [[34, 55, 24], [42, 52, 27], [48, 44, 27]], scarletRibbon, 1);

  // Side driftwood arm suspending a spiral pearl sea-conch wind chime & brass clapper
  g.box(50, 38, 23, 61, 41, 25, driftwood);
  strand(g, [[59, 38, 24], [59, 29, 24]], hempTwine, 0);
  lathe(g, 59, 24, [[18, 2], [22, 4.5], [26, 5.5], [29, 3]], pearlShell);
  strand(g, [[59, 18, 24], [59, 13, 24]], chasedBrass, 1, MAT_METAL);

  return finalizeClue(id, g, ctx);
}

/**
 * 18. 老店传世匾 (c11_sty_century_shop_heirloom_sign)
 * Carved rosewood upright table-screen trestle stand, ebony-and-brass gilded calligraphy signboard
 * mended with silver-copper butterfly dovetails, side bronze shop-bell & heirloom abacus.
 */
function buildCenturyShopHeirloomSign(id, ctx) {
  const g = grid(88, 64, 48, 0.0068);

  // Carved rosewood upright table-screen trestle stand with cloud-scroll feet
  for (const px of [16, 70]) {
    g.box(px - 4, 0, 10, px + 4, 6, 38, rosewood);
    g.box(px - 3, 6, 21, px + 3, 54, 27, rosewood);
    strand(g, [[px, 6, 13], [px, 22, 21]], rosewood, 2);
    strand(g, [[px, 6, 35], [px, 22, 27]], rosewood, 2);
  }
  // Lower carved rosewood stretcher shelf uniting both trestle uprights
  g.box(12, 4, 15, 74, 9, 33, rosewood);
  g.box(14, 16, 22, 72, 20, 26, darkWalnut);

  // Ebony-lacquered century-shop signboard with chased-brass corner brackets (x = 12..74, y = 24..54)
  g.box(12, 24, 21, 74, 54, 27, ebonyWood);
  // Gilded perimeter molding frame & brass corners
  g.box(12, 24, 20, 74, 26, 28, warmOak);
  g.box(12, 52, 20, 74, 54, 28, warmOak);
  for (const [bx, by] of [[11, 23], [72, 23], [11, 51], [72, 51]]) {
    g.box(bx, by, 19, bx + 3, by + 4, 29, chasedBrass, MAT_METAL);
  }

  // Four raised gold-leaf calligraphy character reliefs across the ebony signboard face
  for (const gx of [20, 31, 46, 57]) {
    relief(g, gx, 32, 28, 7, 13, antiqueGold);
    g.box(gx + 2, 35, 28, gx + 5, 42, 29, antiqueGold, MAT_METAL);
  }

  // Historic central split seam at x=43 mended by twin silver-and-copper butterfly dovetail clamps
  for (let y = 27; y <= 51; y += 2) {
    g.set(43, y, 28, darkWalnut);
  }
  g.box(40, 28, 28, 46, 31, 29, veinSilver, MAT_METAL);
  g.box(40, 47, 28, 46, 50, 29, redCopper, MAT_METAL);

  // Side-hung auspicious bronze shop-opening bell with scarlet silk rosette on right overhanging arm
  g.box(74, 48, 22, 83, 52, 26, rosewood);
  g.box(78, 52, 21, 83, 57, 27, scarletRibbon);
  strand(g, [[80, 48, 24], [80, 42, 24]], scarletRibbon, 0);
  lathe(g, 80, 24, [[31, 5.5], [37, 4.5], [41, 2.5]], chasedBrass, MAT_METAL);
  g.box(79, 28, 23, 81, 31, 25, antiqueGold, MAT_METAL);
  g.set(80, 28, 24, 0xffe484, MAT_GLOW);

  // Heirloom miniature wooden abacus with brass bead rods resting on front rosewood shelf
  g.box(24, 9, 28, 62, 13, 36, darkWalnut);
  for (let rx = 28; rx <= 58; rx += 4) {
    g.box(rx, 11, 29, rx, 13, 35, chasedBrass, MAT_METAL);
    g.box(rx - 1, 12, 30, rx + 1, 14, 31, spruceWood);
    g.box(rx - 1, 12, 33, rx + 1, 14, 34, spruceWood);
  }

  return finalizeClue(id, g, ctx);
}

/* ==========================================================================
 * PART 2 V3 REGISTRY & UPGRADE ENTRYPOINT (18 ASSETS -> FULL PACK 36/36)
 * ========================================================================== */

export const PART2_STORY_CLUE_SPECS = Object.freeze({
  // Group A: 9 Workshop Secret Formulas & Master Artisan Heritage Clues
  c11_sty_torn_dual_dye_formula: {
    build: buildTornDualDyeFormula,
    vs: 0.006,
    span: [65, 17, 45],
  },
  c11_sty_veinsilver_quench_notes: {
    build: buildVeinsilverQuenchNotes,
    vs: 0.0062,
    span: [67, 17, 47],
  },
  c11_sty_luthier_tuning_wood_fork: {
    build: buildLuthierTuningWoodFork,
    vs: 0.0058,
    span: [63, 65, 43],
  },
  c11_sty_lost_ale_yeast_crock: {
    build: buildLostAleYeastCrock,
    vs: 0.0064,
    span: [53, 56, 49],
  },
  c11_sty_horologist_gear_draft: {
    build: buildHorologistGearDraft,
    vs: 0.0062,
    span: [73, 15, 48],
  },
  c11_sty_royal_bakery_secret_folio: {
    build: buildRoyalBakerySecretFolio,
    vs: 0.006,
    span: [65, 27, 45],
  },
  c11_sty_orchard_grafting_slate: {
    build: buildOrchardGraftingSlate,
    vs: 0.0062,
    span: [67, 36, 45],
  },
  c11_sty_shipwright_keel_scale: {
    build: buildShipwrightKeelScale,
    vs: 0.0068,
    span: [83, 41, 41],
  },
  c11_sty_alchemy_hazard_plaque: {
    build: buildAlchemyHazardPlaque,
    vs: 0.0064,
    span: [65, 47, 39],
  },

  // Group B: 9 Heartfelt Bonds, Childhood Treasure & Century-Shop Heirlooms
  c11_sty_twin_fish_split_map: {
    build: buildTwinFishSplitMap,
    vs: 0.006,
    span: [69, 13, 49],
  },
  c11_sty_carved_box_betrothal_band: {
    build: buildCarvedBoxBetrothalBand,
    vs: 0.0056,
    span: [53, 49, 45],
  },
  c11_sty_orphanage_charity_coffer: {
    build: buildOrphanageCharityCoffer,
    vs: 0.0066,
    span: [63, 57, 41],
  },
  c11_sty_veteran_iron_medal_case: {
    build: buildVeteranIronMedalCase,
    vs: 0.0058,
    span: [63, 39, 50],
  },
  c11_sty_child_crayon_treasure_map: {
    build: buildChildCrayonTreasureMap,
    vs: 0.0062,
    span: [55, 22, 55],
  },
  c11_sty_sisters_split_jade_pendant: {
    build: buildSistersSplitJadePendant,
    vs: 0.0056,
    span: [61, 13, 41],
  },
  c11_sty_neighbor_truce_wine_flagon: {
    build: buildNeighborTruceWineFlagon,
    vs: 0.0062,
    span: [63, 55, 41],
  },
  c11_sty_ocean_safe_voyage_plaque: {
    build: buildOceanSafeVoyagePlaque,
    vs: 0.0062,
    span: [59, 57, 29],
  },
  c11_sty_century_shop_heirloom_sign: {
    build: buildCenturyShopHeirloomSign,
    vs: 0.0068,
    span: [75, 58, 29],
  },
});

export function upgradeStoryCluePart2Entry(entry) {
  const cfg = PART2_STORY_CLUE_SPECS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
