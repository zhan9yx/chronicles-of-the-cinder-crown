/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 11 Carbon-08 (Part 2 of 2 -> 48/48 Full-Pack V3 Completion):
 *   - Group A: 6 People-First Living NPC Livelihood Quest Token Micro-Sculptures (`02_SKILL`, 0.0066m-0.0072m)
 *   - Group B: 18 Endless Deepwell 100-Floor Representative Biome Wonders (`05_SKILL`, 0.034m-0.038m)
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero middle-dot characters, zero smooth Three.js primitives,
 *   zero legacy metal jargon (uses Veinsilver), zero external IP terms, and zero top-level allocations.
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
import * as fw02DarkRiverFerry from './fw_02_dark_river_ferry.js';
import { upgrade as _wtHmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './wt_02_clockwork_sluice_floodgate.js';
import * as _wtHmMod1 from './wt_02_weathered_wellhead_steps.js';

const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_lamp';

function masonry(baseHex, capHex = baseHex) {
  const wallFn = paint('ashlar', baseHex);
  const capFn = paint('tile', capHex);
  return (x, y, z) => (y % 5 === 0 ? capFn(x, y, z) : wallFn(x, y, z));
}

function finishV3(id, g, ctx, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx, extra);
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

function setV(g, x, y, z, mat, chan = 1) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, typeof mat === 'function' ? mat(ix, iy, iz) : mat, chan);
}

/* ============================================================================
 * 1. Quantized Directional Material Painters (Livelihood Props & 100F Biomes)
 * ========================================================================== */

const P = Object.freeze({
  // Masonry, stone, basalt, obsidian & firebrick
  cavernRock: masonry(0x57544f, 0x474540),
  slateAshlar: masonry(0x525e6b, 0x444e59),
  mossAshlar: masonry(0x4a5e52, 0x3d4f44),
  basaltDark: masonry(0x2b3038, 0x20242b),
  obsidianBlack: masonry(0x1e1c24, 0x15131a),
  fireBrick: masonry(0x8c3f2f, 0x703124),
  limestoneWarm: masonry(0x8a8070, 0x736a5c),
  stonePaver: paint('tile', 0x69655c),
  darkFlagstone: paint('tile', 0x454952),
  mossPaver: paint('tile', 0x4f695b),

  // Timbers, bamboo, wicker, straw, cloth & flour
  darkTimber: paint('timber', 0x4a3221),
  whiteOak: paint('timber', 0x87603f),
  pinePlank: paint('timber', 0xb38354),
  bambooWood: paint('timber', 0x948c4f),
  petrifiedWood: paint('timber', 0x5c4330),
  cutEndgrain: paint('endgrain', 0xcfa26d),
  burlapCloth: paint('thatch', 0xb59563),
  goldenStraw: paint('thatch', 0xd6a746),
  wickerWeave: paint('thatch', 0xbf9149),
  linenSack: paint('silk', 0xded4be),
  crimsonSilk: paint('silk', 0x962428),
  flourSnow: paint('plaster', 0xf7f5ef),
  sesameCrust: paint('thatch', 0xd9963b),
  herbalMash: paint('thatch', 0xa8844c),
  gingerRoot: paint('plaster', 0xe3be6b),
  greenHerb: paint('thatch', 0x3f7d32),

  // Forged metals, rusted iron, bronze patina & gold
  forgedIron: paint('metal', 0x343a45),
  rustedIron: paint('metal', 0x7d422d),
  brightSteel: paint('metal', 0x9eaab8),
  chasedBrass: paint('metal', 0xd9a33b),
  bronzePatina: paint('metal', 0x497d6d),
  ancientGold: paint('metal', 0xebb938),

  // Minerals, salts, karst, ice, mycelium & glowing abyssal energies
  saltPure: paint('plaster', 0xf2f6f8),
  saltCrust: paint('plaster', 0xd4dfe3),
  calciteIvory: paint('plaster', 0xe6dec8),
  travertineGold: paint('plaster', 0xc79e5e),
  myceliumIvory: paint('fur', 0xe8e2d5),
  myceliumTaupe: paint('fur', 0xb5ab99),
  darkWater: paint('glaze', 0x1e4d5e),
  brineAqua: paint('glaze', 0x6fd4e3),
  boilingTeal: paint('glaze', 0x42c4ad),
  steamMist: paint('plaster', 0xe3f2f5),
  fluoriteEmerald: paint('glaze', 0x38d996),
  fluoriteCyan: paint('glaze', 0x52e3f2),
  fluoriteViolet: paint('glaze', 0x9e6ef7),
  maglevCobalt: paint('glaze', 0x4580ff),
  maglevArc: paint('glaze', 0x94d8ff),
  amberDeep: paint('glaze', 0xc96416),
  amberHoney: paint('glaze', 0xf7a824),
  emberRed: paint('glaze', 0xe6481c),
  moltenGold: paint('glaze', 0xffc83b),
  solarCore: paint('glaze', 0xfff099),
  rimeIceDeep: paint('glaze', 0x52a8d9),
  rimeIceFrost: paint('glaze', 0xc4f0ff),
  veinsilverGlow: paint('glaze', 0x8ef5ff),
});

function buildPropPlinth(g, cx, cz, rx, rz, h, rimMat = P.slateAshlar, topMat = P.stonePaver) {
  g.box(cx - rx, 0, cz - rz, cx + rx, h - 2, cz + rz, rimMat);
  g.box(cx - rx + 2, h - 2, cz - rz + 2, cx + rx - 2, h, cz + rz - 2, topMat);
  // Moulded corner stone feet
  for (const sx of [cx - rx, cx + rx - 3]) {
    for (const sz of [cz - rz, cz + rz - 3]) {
      g.box(sx, 0, sz, sx + 3, h, sz + 3, rimMat);
    }
  }
}

function stampHexPrism(g, x0, y0, z0, dx, dy, dz, steps, rBase, matA, matB, matTip, chan = 1, glowFrom = 1.1) {
  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const cx = x0 + dx * t;
    const cy = y0 + dy * t;
    const cz = z0 + dz * t;
    const taper = t < 0.78 ? 1 - t * 0.08 : Math.max(0.14, (1 - t) / 0.22);
    const r = rBase * taper;
    const rc = Math.ceil(r) + 1;
    const mat = t < 0.35 ? matA : t < 0.78 ? matB : matTip;
    const c = t >= glowFrom ? MAT_GLOW : chan;
    for (let oz = -rc; oz <= rc; oz += 1) {
      for (let ox = -rc; ox <= rc; ox += 1) {
        if (Math.max(Math.abs(ox), Math.abs(ox) * 0.5 + Math.abs(oz) * 0.866) <= r + 0.25) {
          setV(g, cx + ox, cy, cz + oz, mat, c);
        }
      }
    }
  }
}

/* ============================================================================
 * 2. GROUP A: 6 LIVING NPC QUEST TOKEN MICRO-SCULPTURES (`02_SKILL`)
 *    vs <= 0.008m, max(w, y, d) <= 0.95..1.15m, >= 16 tones, <= 80,000v, <= 3 DC
 * ========================================================================== */

// A1. c7_dw_npc_orphan_ore_crystal (max <= 0.95m -> ~0.50 x 0.45 x 0.42m @ 0.0066m)
function buildNpcOrphanOreCrystal(id, ctx) {
  const g = grid(84, 74, 72, 0.0066);
  buildPropPlinth(g, 42, 36, 36, 30, 7, P.cavernRock, P.darkTimber);

  // Woven willow miner's hand-basket with coarse burlap cushion & arched bamboo handle
  lathe(g, 38, 35, [[7, 17], [16, 21], [24, 22.5]], P.wickerWeave);
  lathe(g, 38, 35, [[21, 20], [26, 18]], P.burlapCloth);
  strand(g, [[17, 24, 35], [22, 56, 35], [38, 67, 35], [54, 56, 35], [59, 24, 35]], P.bambooWood, 1.8);

  // Dark slag-stone geode matrix split open to reveal bicolor emerald-cyan & violet fluorite crystals!
  g.ellipsoid(38, 28, 35, 14, 7, 13, P.basaltDark);
  const crystals = [
    [37, 26, 35, -3, 28, 2, 28, 5.2, true],
    [32, 25, 33, -10, 21, -5, 23, 4.2, false],
    [44, 25, 34, 11, 23, -3, 24, 4.4, true],
    [39, 25, 40, 4, 19, 10, 21, 4.0, false],
    [34, 25, 40, -8, 17, 9, 19, 3.8, true],
  ];
  for (const [x0, y0, z0, dx, dy, dz, st, r, isEmerald] of crystals) {
    stampHexPrism(
      g,
      x0,
      y0,
      z0,
      dx,
      dy,
      dz,
      st,
      r,
      isEmerald ? P.fluoriteEmerald : P.fluoriteViolet,
      isEmerald ? P.fluoriteCyan : P.fluoriteViolet,
      P.veinsilverGlow,
      MAT_GLOW,
      0.0
    );
  }

  // Small iron slag-chipping hammer & 3 silver guild appraisal coins on front-right tray
  strand(g, [[62, 9, 22], [68, 9, 48]], P.whiteOak, 1.6);
  g.box(64, 8, 45, 73, 12, 50, P.forgedIron, MAT_METAL);
  for (const [cx, cz] of [
    [65, 56],
    [71, 55],
    [68, 60],
  ]) {
    lathe(g, cx, cz, [[7, 2.8], [9, 2.8]], P.brightSteel, MAT_METAL);
  }

  return finishV3(id, g, ctx);
}

// A2. c7_dw_npc_bakery_fresh_flour (max <= 1.05m -> ~0.55 x 0.49 x 0.46m @ 0.007m)
function buildNpcBakeryFreshFlour(id, ctx) {
  const g = grid(88, 76, 74, 0.007);
  buildPropPlinth(g, 44, 37, 38, 31, 7, P.slateAshlar, P.pinePlank);

  // Plump tied fine-linen fresh wheat-flour sack with crimson cord & open flour-filled ruffled mouth
  lathe(
    g,
    35,
    36,
    [
      [7, 17],
      [18, 21],
      [34, 19.5],
      [48, 13],
      [53, 10.5],
      [62, 14.5],
    ],
    P.linenSack
  );
  lathe(g, 35, 36, [[51, 11.4], [54, 11.4]], P.crimsonSilk);
  // Snowy milled flour mound inside open sack + carved beechwood flour scoop!
  g.ellipsoid(35, 61, 36, 12, 4.5, 12, P.flourSnow);
  strand(g, [[37, 62, 36], [49, 70, 42]], P.whiteOak, 1.8);
  g.ellipsoid(39, 64, 37, 4.5, 3.0, 3.5, P.pinePlank);

  // Tied golden wheat-ear sheaf leaning against the flour sack
  for (let i = -2; i <= 2; i += 1) {
    strand(g, [[16 + i, 8, 48], [21 + i * 0.5, 32, 42], [23 + i * 1.4, 56, 39 + i]], P.goldenStraw, 1.3);
    g.ellipsoid(23 + Math.round(i * 1.4), 55, 39 + i, 1.8, 4.2, 1.8, P.sesameCrust);
  }
  g.box(19, 28, 41, 24, 31, 45, P.crimsonSilk);

  // Wooden baker's peel paddle & stack of 3 golden sesame flatbreads on front-right!
  g.box(55, 8, 24, 75, 10, 52, P.whiteOak);
  strand(g, [[65, 9, 52], [65, 11, 64]], P.whiteOak, 1.8);
  for (let k = 0; k < 3; k += 1) {
    lathe(g, 65 - (k % 2), 37 + k, [[10 + k * 4, 8.2], [13 + k * 4, 7.6]], P.sesameCrust);
  }

  return finishV3(id, g, ctx);
}

// A3. c7_dw_npc_orchard_frost_night (max <= 1.05m -> ~0.55 x 0.50 x 0.46m @ 0.007m)
function buildNpcOrchardFrostNight(id, ctx) {
  const g = grid(88, 78, 74, 0.007);
  buildPropPlinth(g, 44, 37, 38, 31, 7, P.slateAshlar, P.stonePaver);
  // Frost patches on stone plinth corners
  g.ellipsoid(16, 8, 16, 7, 1.5, 5, P.saltPure);
  g.ellipsoid(72, 8, 56, 6, 1.5, 5, P.saltCrust);

  // Cast-iron windproof orchard charcoal brazier basket on 3 iron legs + arched bail handle
  for (const [lx, lz] of [
    [24, 26],
    [46, 26],
    [35, 46],
  ]) {
    strand(g, [[lx, 7, lz], [35 + Math.round((lx - 35) * 0.7), 16, 35 + Math.round((lz - 35) * 0.7)]], P.forgedIron, 1.8, MAT_METAL);
  }
  lathe(g, 35, 35, [[15, 12], [20, 15]], P.forgedIron, MAT_METAL);
  // Openwork vertical iron grate bars enclosing glowing red-orange charcoal embers!
  g.ellipsoid(35, 26, 35, 12.5, 8.5, 12.5, (x, y, z) =>
    y > 29 ? P.amberHoney(x, y, z) : P.emberRed(x, y, z),
    MAT_GLOW
  );
  for (let b = 0; b < 12; b += 1) {
    const a = (b / 12) * Math.PI * 2;
    const bx = 35 + Math.round(Math.cos(a) * 14.5);
    const bz = 35 + Math.round(Math.sin(a) * 14.5);
    strand(g, [[bx, 18, bz], [bx, 38, bz]], P.forgedIron, 1.1, MAT_METAL);
  }
  lathe(g, 35, 35, [[37, 15.2], [40, 15.6]], P.forgedIron, MAT_METAL);
  // Brass wind-shield hood collar & arched iron carrying handle rising to y = 70
  strand(g, [[20, 39, 35], [24, 62, 35], [35, 70, 35], [46, 62, 35], [50, 39, 35]], P.forgedIron, 1.4, MAT_METAL);
  g.box(31, 69, 33, 39, 72, 37, P.chasedBrass, MAT_METAL);

  // Braided straw thermal frost-hood cloche & pine-kindling bundle beside the brazier!
  lathe(
    g,
    64,
    33,
    [
      [7, 12.5],
      [20, 11.5],
      [32, 7.5],
      [39, 3.0],
    ],
    P.goldenStraw
  );
  g.ellipsoid(64, 41, 33, 3.2, 2.5, 3.2, P.crimsonSilk);
  for (const oz of [51, 55, 59]) {
    strand(g, [[46, 9, oz], [72, 10, oz - 2]], P.darkTimber, 1.8);
  }
  g.box(57, 8, 49, 60, 13, 60, P.burlapCloth);

  return finishV3(id, g, ctx);
}

// A4. c7_dw_npc_posthouse_sick_steed (max <= 1.10m -> ~0.58 x 0.49 x 0.49m @ 0.0072m)
function buildNpcPosthouseSickSteed(id, ctx) {
  const g = grid(90, 76, 76, 0.0072);
  buildPropPlinth(g, 45, 38, 39, 32, 7, P.darkTimber, P.pinePlank);

  // Golden dry-straw stable bedding pad under the feed tub
  g.ellipsoid(37, 8, 37, 24, 2.0, 21, P.goldenStraw);

  // Coopered white-oak herbal bran feed bucket bound with twin forged-iron hoops + rope ears
  lathe(g, 36, 36, [[8, 15.5], [24, 17.5], [38, 19.0]], P.whiteOak);
  lathe(g, 36, 36, [[15, 16.8], [17, 16.9]], P.forgedIron, MAT_METAL);
  lathe(g, 36, 36, [[30, 18.5], [32, 18.6]], P.forgedIron, MAT_METAL);
  for (const sx of [17, 55]) {
    g.box(sx - 1, 36, 34, sx + 1, 45, 38, P.whiteOak);
  }
  strand(g, [[17, 43, 36], [24, 61, 36], [36, 68, 36], [48, 61, 36], [55, 43, 36]], P.burlapCloth, 1.5);

  // Warm ginger-vinegar herbal bran mash filling + wooden stirring paddle
  g.ellipsoid(36, 36, 36, 16.5, 3.0, 16.5, P.herbalMash);
  g.ellipsoid(33, 38, 35, 5.5, 1.8, 4.5, P.gingerRoot);
  g.ellipsoid(40, 38, 38, 4.5, 1.8, 4.0, P.greenHerb);
  strand(g, [[41, 36, 38], [52, 58, 48]], P.pinePlank, 1.6);

  // Chased-brass apothecary mortar & copper pestle + sliced ginger & courier dispatch pouch!
  lathe(g, 67, 27, [[7, 6.5], [13, 5.5], [21, 8.2]], P.chasedBrass, MAT_METAL);
  strand(g, [[67, 17, 27], [73, 32, 23]], P.chasedBrass, 1.6, MAT_METAL);
  g.box(58, 7, 46, 75, 17, 58, P.crimsonSilk);
  g.ellipsoid(66, 17, 52, 2.8, 1.5, 2.8, P.ancientGold, MAT_METAL);

  return finishV3(id, g, ctx);
}

// A5. c7_dw_npc_carpenter_seasoned_oak (max <= 1.15m -> ~0.61 x 0.44 x 0.48m @ 0.0072m)
function buildNpcCarpenterSeasonedOak(id, ctx) {
  const g = grid(94, 68, 76, 0.0072);
  buildPropPlinth(g, 47, 38, 41, 32, 7, P.slateAshlar, P.stonePaver);

  // Twin transverse timber workshop skids supporting 3 seasoned white-oak mortise-and-tenon beams!
  for (const sx of [24, 70]) {
    g.box(sx - 3, 7, 16, sx + 3, 13, 56, P.darkTimber);
  }
  const beams = [
    [14, 13, 20, 78, 25, 31],
    [14, 13, 34, 78, 25, 45],
    [16, 26, 27, 76, 38, 38],
  ];
  for (const [x0, y0, z0, x1, y1, z1] of beams) {
    g.box(x0, y0, z0, x1, y1, z1, P.whiteOak);
    // Crisp endgrain faces & protruding precision tenon tongues / mortise sockets!
    g.box(x0, y0 + 1, z0 + 1, x0 + 1, y1 - 1, z1 - 1, P.cutEndgrain);
    g.box(x1 - 1, y0 + 1, z0 + 1, x1, y1 - 1, z1 - 1, P.cutEndgrain);
    g.box(x1 + 1, y0 + 3, z0 + 3, x1 + 5, y1 - 3, z1 - 3, P.cutEndgrain);
  }
  // Forged-iron binding straps clamping the seasoned beam bundle
  for (const bx of [28, 64]) {
    g.box(bx, 12, 19, bx + 2, 26, 46, P.forgedIron, MAT_METAL);
    g.box(bx, 25, 26, bx + 2, 39, 39, P.forgedIron, MAT_METAL);
  }

  // Master carpenter's brass-fitted ink-line marker (黄铜墨斗) atop upper beam + taut black line!
  g.box(24, 39, 29, 39, 47, 36, P.darkTimber);
  lathe(g, 28, 32, [[45, 4.2], [51, 4.2]], P.chasedBrass, MAT_METAL);
  g.box(34, 41, 31, 38, 46, 34, P.basaltDark);
  strand(g, [[39, 42, 32], [74, 39, 32]], P.forgedIron, 0, MAT_METAL);

  // Traditional wooden smoothing plane (木刨刀) with angled bright-steel iron & cross handles on front apron
  g.box(46, 7, 50, 74, 16, 59, P.pinePlank);
  g.box(55, 14, 47, 65, 16, 62, P.darkTimber);
  strand(g, [[58, 11, 54], [63, 24, 54]], P.brightSteel, 1.8, MAT_METAL);
  // Curled golden wood shavings beside the plane
  strand(g, [[30, 8, 53], [35, 13, 56], [39, 9, 52]], P.cutEndgrain, 1.4);

  return finishV3(id, g, ctx);
}

// A6. c7_dw_npc_kiln_crew_night_fire (max <= 1.15m -> ~0.60 x 0.48 x 0.49m @ 0.0072m)
function buildNpcKilnCrewNightFire(id, ctx) {
  const g = grid(92, 72, 76, 0.0072);
  // Refractory firebrick hearth tray plinth
  buildPropPlinth(g, 46, 38, 40, 32, 8, P.fireBrick, P.darkFlagstone);

  // Rope-lashed bundle of split resinous pine kiln-wood logs on left half
  const logs = [
    [16, 12, 22, 54, 22],
    [16, 12, 32, 54, 32],
    [16, 12, 42, 54, 42],
    [18, 20, 27, 52, 27],
    [18, 20, 37, 52, 37],
    [20, 28, 32, 50, 32],
  ];
  for (const [x0, y, z0, x1, z1] of logs) {
    strand(g, [[x0, y, z0], [x1, y, z1]], P.darkTimber, 4.2);
    g.ellipsoid(x0, y, z0, 1.5, 3.6, 3.6, P.cutEndgrain);
    g.ellipsoid(x1, y, z1, 1.5, 3.6, 3.6, P.cutEndgrain);
  }
  for (const rx of [26, 44]) {
    g.box(rx, 9, 18, rx + 2, 33, 46, P.burlapCloth);
  }

  // Open compartmented refractory clay & timber pyrometric cone test-box (测温陶锥匣)!
  g.box(56, 8, 18, 80, 17, 46, P.whiteOak);
  g.box(58, 15, 20, 78, 18, 44, P.fireBrick);
  // 4 progressive pyrometric temperature pyramids (cool white -> warm cream -> amber -> bent glowing peak-heat!)
  const pyros = [
    [63, 25, 0, P.flourSnow, 1],
    [73, 25, 1, P.gingerRoot, 1],
    [63, 37, 3, P.amberHoney, MAT_GLOW],
    [73, 37, 6, P.emberRed, MAT_GLOW],
  ];
  for (const [px, pz, bendX, pMat, chan] of pyros) {
    strand(g, [[px, 18, pz], [px + Math.round(bendX * 0.4), 27, pz], [px + bendX, 34, pz]], pMat, 1.8, chan);
  }

  // Newly fired kiln-transmutation celadon-glazed wine flask & iron stoker hook on front tray!
  lathe(
    g,
    68,
    56,
    [
      [8, 6.0],
      [17, 9.2],
      [27, 8.5],
      [35, 3.6],
      [41, 4.5],
    ],
    P.boilingTeal
  );
  strand(g, [[18, 9, 56], [52, 10, 58], [55, 16, 54]], P.forgedIron, 1.4, MAT_METAL);

  return finishV3(id, g, ctx);
}

/* ============================================================================
 * 3. GROUP B: 18 ENDLESS DEEPWELL 100-FLOOR BIOME WONDERS (`05_SKILL`)
 *    vs <= 0.050m, X*Y*Z >= 24*22*20 (target Y >= 64), >= 12 tones, <= 400,000v, 0 DISCONNECTED
 * ========================================================================== */

// B7. c7_dw_weathered_wellhead_steps (F1-6: 风化井口阶)
function buildDwWeatheredWellheadSteps(id, ctx) {
  const g = grid(94, 86, 90, 0.036);
  const cx = 47;
  const cz = 45;

  // Lower cavern landing & mossy shaft floor (y = 0..10) + warm golden skylight patch in center
  g.ellipsoid(cx, 4, cz, 41, 5, 39, P.cavernRock);
  g.ellipsoid(cx, 7, cz, 20, 2.5, 19, P.solarCore, MAT_GLOW);

  // Semicircular weathered stone well-shaft wall along -Z and +-X flanks rising to upper wellhead rim (y = 6..62)
  for (let aDeg = -125; aDeg <= 125; aDeg += 3) {
    const rad = ((aDeg - 90) * Math.PI) / 180;
    const wx = cx + Math.round(Math.cos(rad) * 35);
    const wz = cz + Math.round(Math.sin(rad) * 33);
    g.box(wx - 3, 6, wz - 3, wx + 3, 60, wz + 3, (aDeg + 180) % 18 < 6 ? P.mossAshlar : P.limestoneWarm);
  }

  // 16 cantilevered spiral stone steps descending clockwise from upper rim (y = 58) to floor landing (y = 8)!
  for (let st = 0; st < 16; st += 1) {
    const t = st / 15;
    const ang = (-1.85 + t * 3.85);
    const sy = Math.round(58 - t * 50);
    for (let r = 21; r <= 35; r += 2) {
      const sx = cx + Math.round(Math.cos(ang) * r);
      const sz = cz + Math.round(Math.sin(ang) * r);
      g.box(sx - 3, Math.max(4, sy - 4), sz - 3, sx + 3, sy, sz + 3, P.stonePaver);
    }
    if (st % 3 === 0) {
      const fx = cx + Math.round(Math.cos(ang) * 32);
      const fz = cz + Math.round(Math.sin(ang) * 30);
      g.ellipsoid(fx, sy + 2, fz, 3.2, 2.2, 3.2, P.greenHerb);
    }
  }

  // Upper wellhead stone parapet bollards, timber windlass winch frame (y = 60..83) & thick hanging descent rope!
  g.box(cx - 20, 58, cz - 36, cx + 20, 63, cz - 26, P.limestoneWarm);
  for (const px of [cx - 15, cx + 15]) {
    g.box(px - 2, 62, cz - 33, px + 2, 82, cz - 29, P.darkTimber);
  }
  g.box(cx - 18, 79, cz - 34, cx + 18, 83, cz - 28, P.whiteOak);
  strand(g, [[cx - 13, 74, cz - 31], [cx + 13, 74, cz - 31]], P.whiteOak, 3.2);
  // Heavy hemp rope coiled on windlass drum & hanging straight down to the lit shaft floor!
  strand(g, [[cx, 74, cz - 31], [cx, 74, cz - 18], [cx, 7, cz - 14]], P.burlapCloth, 1.5);

  return finishV3(id, g, ctx);
}

// B8. c7_dw_bronze_bell_echo_gallery (F7-12: 铜钟回音廊)
function buildDwBronzeBellEchoGallery(id, ctx) {
  const g = grid(92, 86, 76, 0.035);

  // Stepped acoustic stone corridor floor inlaid with glowing jade echo-runes (y = 0..12)
  g.box(6, 0, 8, 85, 8, 67, P.slateAshlar);
  g.box(10, 8, 12, 81, 11, 63, P.darkFlagstone);
  for (const rx of [26, 46, 66]) {
    g.ellipsoid(rx, 11, 38, 5.5, 1.2, 5.5, P.fluoriteEmerald, MAT_GLOW);
  }

  // 4 heavy carved stone gallery piers & vaulted ashlar arch cornice (y = 11..82)
  for (const px of [16, 76]) {
    for (const pz of [18, 56]) {
      g.box(px - 4, 11, pz - 4, px + 4, 68, pz + 4, P.slateAshlar);
      relief(g, px - 3, 22, pz + 4, 6, 32, P.mossAshlar);
    }
    // Transverse stone vault arch uniting front & rear piers
    for (let z = 18; z <= 56; z += 1) {
      const archRise = Math.round(11 * Math.sin(((z - 18) / 38) * Math.PI));
      g.box(px - 4, 66 + archRise, z, px + 4, 72 + archRise, z, P.slateAshlar);
    }
  }

  // Heavy mortised oak longitudinal bell-beams spanning x = 12..80 at y = 71..76
  g.box(12, 71, 34, 80, 76, 41, P.darkTimber);
  g.box(12, 76, 32, 80, 79, 43, P.slateAshlar);

  // 5 graduated patinated-bronze ancient chime bells (编钟) solidly hung from the oak bell-beam!
  const bells = [
    [25, 5.5, 16],
    [35, 6.8, 19],
    [46, 8.2, 23],
    [57, 6.8, 19],
    [67, 5.5, 16],
  ];
  for (const [bx, br, bh] of bells) {
    // Forged-iron suspension shackle & bronze dragon-loop canon connecting beam to bell crown
    g.box(bx - 1, 64, 36, bx + 1, 72, 39, P.forgedIron, MAT_METAL);
    lathe(
      g,
      bx,
      37,
      [
        [64 - bh, br * 1.12],
        [64 - Math.round(bh * 0.45), br * 0.94],
        [64, br * 0.68],
      ],
      (x, y, z) => ((x + y) % 5 === 0 ? P.chasedBrass(x, y, z) : P.bronzePatina(x, y, z)),
      MAT_METAL
    );
    // Glowing golden sound-bow rim & hanging clapper
    lathe(g, bx, 37, [[64 - bh - 1, br * 1.15], [64 - bh, br * 1.14]], P.chasedBrass, MAT_METAL);
    g.box(bx, 64 - bh - 3, 37, bx, 64 - bh + 2, 37, P.ancientGold, MAT_GLOW);
  }

  // Low stone striker stand with horizontal oak striking beam on right foreground
  g.box(56, 11, 52, 70, 23, 56, P.limestoneWarm);
  strand(g, [[52, 24, 54], [74, 24, 54]], P.whiteOak, 2.2);

  return finishV3(id, g, ctx);
}

// B9. c7_dw_white_salt_crystal_slope (F13-18: 白盐结晶坡)
function buildDwWhiteSaltCrystalSlope(id, ctx) {
  const g = grid(92, 74, 86, 0.034);

  // 4 ascending terraced snow-white brine rimstone basins (y = 0..48)
  const terraces = [
    [48, 54, 0, 12, 37, 26],
    [46, 44, 11, 23, 31, 22],
    [43, 34, 22, 35, 25, 18],
    [40, 24, 34, 47, 19, 14],
  ];
  for (const [cx, cz, y0, y1, rx, rz] of terraces) {
    for (let y = y0; y <= y1; y += 1) {
      g.ellipsoid(cx, y, cz, rx, 1.5, rz, y === y1 ? P.saltPure : P.saltCrust);
    }
    g.ellipsoid(cx, y1, cz + 2, rx * 0.72, 1.2, rz * 0.65, P.brineAqua, MAT_GLOW);
  }

  // Interlocking sharp cubic halite rock-salt crystal towers rising to y = 71!
  const cubes = [
    [35, 45, 20, 11, 24],
    [47, 45, 22, 9, 19],
    [26, 33, 30, 9, 18],
    [58, 33, 31, 8, 17],
    [22, 21, 43, 8, 15],
    [66, 21, 44, 8, 16],
    [46, 11, 64, 7, 13],
  ];
  for (const [bx, by, bz, hs, hh] of cubes) {
    g.box(bx - hs, by, bz - hs, bx + hs, by + hh, bz + hs, (x, y, z) =>
      y > by + hh - 4 ? P.flourSnow(x, y, z) : (x + z) % 6 === 0 ? P.brineAqua(x, y, z) : P.saltPure(x, y, z)
    );
    // Stepped inner hopper-crystal cubic terrace on top face
    g.box(bx - hs + 3, by + hh, bz - hs + 3, bx + hs - 3, by + hh + 3, bz + hs - 3, P.brineAqua, MAT_GLOW);
  }

  // Salt-miner's timber sledge & iron pry-bar resting on lower foreground terrace
  g.box(62, 12, 56, 78, 15, 68, P.whiteOak);
  g.box(65, 15, 58, 75, 22, 66, P.saltPure);
  strand(g, [[58, 13, 62], [53, 34, 60]], P.forgedIron, 1.4, MAT_METAL);

  return finishV3(id, g, ctx);
}

// B10. c7_dw_dark_river_ferry_crossing (F19-24: 暗河摆渡口)
function buildDwDarkRiverFerryCrossing(id, ctx) {
  const g = grid(96, 74, 88, 0.035);

  // Subterranean dark-river bed & shimmering water channel (`z = 36..82`, y = 0..11)
  g.box(5, 0, 6, 90, 5, 82, P.basaltDark);
  g.box(6, 5, 34, 89, 11, 81, P.darkWater);
  g.ellipsoid(52, 11, 58, 28, 1.2, 16, P.brineAqua, MAT_GLOW);

  // Stepped bluestone ferry wharf & upper embarkation terrace (`z = 6..42`, y = 5..30)
  for (let st = 0; st < 6; st += 1) {
    g.box(8, 5, 7, 87, 11 + st * 3, 41 - st * 4, st % 2 === 0 ? P.slateAshlar : P.mossAshlar);
  }

  // Heavy oak mooring capstan bollard, coiled hawser & tall wrought-iron brass ferry beacon lamp (y up to 70!)
  lathe(g, 24, 16, [[26, 5.5], [38, 4.5], [42, 6.0]], P.darkTimber);
  lathe(g, 24, 16, [[29, 7.2], [33, 7.2]], P.burlapCloth);
  g.box(70, 26, 12, 76, 62, 18, P.forgedIron, MAT_METAL);
  strand(g, [[73, 58, 18], [73, 66, 28], [73, 61, 31]], P.forgedIron, 1.5, MAT_METAL);
  g.ellipsoid(73, 56, 31, 4.2, 5.2, 4.2, P.amberHoney, MAT_GLOW);
  lathe(g, 73, 31, [[60, 5.5], [63, 2.0]], P.chasedBrass, MAT_METAL);

  // Flat-bottomed timber ferry raft/skiff moored at the water steps (`z = 44..66`) + hawser rope!
  strand(g, [[24, 31, 18], [34, 18, 38], [40, 14, 48]], P.burlapCloth, 1.3);
  g.box(32, 9, 46, 74, 14, 65, P.darkTimber);
  g.box(35, 14, 48, 71, 16, 63, P.pinePlank);
  // Raised prow & stern gunwales + wooden sculling oar & bow lantern
  g.box(29, 11, 48, 34, 18, 63, P.whiteOak);
  g.box(72, 11, 48, 77, 18, 63, P.whiteOak);
  g.ellipsoid(31, 20, 55, 2.5, 3.0, 2.5, P.moltenGold, MAT_GLOW);
  strand(g, [[46, 17, 56], [76, 19, 72]], P.whiteOak, 1.5);

  return finishV3(id, g, ctx);
}

// B11. c7_dw_giant_root_trestle_span (F25-30: 巨根悬栈桥)
function buildDwGiantRootTrestleSpan(id, ctx) {
  const g = grid(98, 78, 80, 0.036);

  // Deep chasm floor & glowing abyssal creek uniting left & right cliff abutments (y = 0..11)
  g.box(5, 0, 8, 92, 7, 71, P.basaltDark);
  g.box(30, 6, 10, 67, 10, 69, P.darkWater);
  g.ellipsoid(49, 10, 40, 12, 1.5, 24, P.fluoriteEmerald, MAT_GLOW);

  // Left (`x = 5..27`) & Right (`x = 71..92`) sheer cavern cliff piers + upper rock brow overhang on left (`y = 74`)
  g.box(5, 7, 12, 26, 52, 67, P.cavernRock);
  g.box(72, 7, 12, 92, 50, 67, P.cavernRock);
  g.ellipsoid(16, 64, 40, 12, 11, 22, P.limestoneWarm);

  // 4 massive gnarled world-tree main roots plunging from upper rock brow & arching across the chasm!
  const roots = [
    [[14, 71, 26], [26, 48, 25], [50, 44, 26], [74, 46, 27], [86, 36, 26]],
    [[16, 69, 53], [27, 48, 54], [50, 45, 53], [74, 47, 52], [86, 35, 53]],
    [[15, 56, 38], [34, 41, 39], [56, 39, 40], [76, 43, 39]],
    [[22, 46, 32], [48, 34, 40], [74, 44, 47]],
  ];
  for (const pts of roots) {
    strand(g, pts, P.darkTimber, 4.2);
  }
  // Vertical taproot tendrils anchoring down into chasm floor
  strand(g, [[33, 41, 38], [28, 9, 36]], P.darkTimber, 2.6);
  strand(g, [[66, 42, 41], [71, 9, 43]], P.darkTimber, 2.6);

  // Cedar plank trestle walkway (`y = 48..51`), rope-and-post handrails & glowing emerald moss pods!
  for (let px = 20; px <= 78; px += 4) {
    const sag = Math.round(3 * Math.sin(((px - 20) / 58) * Math.PI));
    g.box(px, 49 - sag, 27, px + 2, 51 - sag, 52, P.pinePlank);
  }
  for (const rz of [26, 53]) {
    for (let px = 22; px <= 76; px += 18) {
      g.box(px, 48, rz, px + 2, 62, rz + 1, P.whiteOak);
      g.ellipsoid(px + 1, 63, rz, 2.2, 2.5, 2.2, P.fluoriteEmerald, MAT_GLOW);
    }
    strand(g, [[22, 60, rz], [49, 56, rz], [77, 60, rz]], P.burlapCloth, 1.1);
  }

  return finishV3(id, g, ctx);
}

// B12. c7_dw_fluorite_star_vault_cavern (F31-36: 萤石星穹窟 — 100% solid vault dome, 0 floating stars!)
function buildDwFluoriteStarVaultCavern(id, ctx) {
  const g = grid(94, 84, 84, 0.036);
  const cx = 47;
  const cz = 44;

  // Cavern floor & mirror-calm starlight reflection pool (y = 0..11)
  g.ellipsoid(cx, 5, cz, 42, 6, 37, P.basaltDark);
  g.ellipsoid(cx, 9, cz + 4, 27, 2.2, 22, P.darkWater);
  for (const [rx, rz, rMat] of [
    [36, 46, P.fluoriteCyan],
    [54, 42, P.fluoriteViolet],
    [45, 56, P.maglevCobalt],
  ]) {
    g.ellipsoid(rx, 10, rz, 4.0, 1.0, 3.5, rMat, MAT_GLOW);
  }

  // Cutaway hemispherical dark-slate cavern vault shell open toward +Z viewer (`y = 6..80`)!
  const outerR = 40;
  const innerR = 33;
  for (let y = 6; y <= 80; y += 1) {
    const dy = (y - 10) * 0.58;
    for (let z = 6; z <= 68; z += 1) {
      const dz = z - cz;
      for (let x = 5; x <= 89; x += 1) {
        const dx = x - cx;
        // Open front viewing arch on +Z side below y = 62
        if (dz > 10 && Math.abs(dx) < 26 && y < 60) continue;
        if (dz > 18) continue;
        const d3 = Math.hypot(dx, dy, dz);
        if (d3 >= innerR && d3 <= outerR) {
          setV(g, x, y, z, P.slateAshlar, 1);
        }
      }
    }
  }

  // 26 octangular/hexagonal cyan, violet & cobalt fluorite star-clusters embedded directly INTO the vault inner wall!
  for (let i = 0; i < 26; i += 1) {
    const phi = 0.25 + (i % 5) * 0.24;
    const theta = -2.65 + (i / 25) * 2.25;
    const rEmbed = innerR + 1.5;
    const sx = Math.round(cx + rEmbed * Math.sin(phi) * Math.cos(theta));
    const sy = Math.round(12 + (rEmbed * Math.cos(phi)) / 0.58);
    const sz = Math.round(cz + rEmbed * Math.sin(phi) * Math.sin(theta));
    const sMat = i % 3 === 0 ? P.fluoriteCyan : i % 3 === 1 ? P.fluoriteViolet : P.maglevCobalt;
    // Anchor stem penetrates 3 voxels into vault shell so 100% 6-connected!
    strand(
      g,
      [
        [sx, sy, sz],
        [Math.round(sx + (cx - sx) * 0.14), Math.round(sy - 3), Math.round(sz + (cz - sz) * 0.14)],
      ],
      sMat,
      2.6,
      MAT_GLOW
    );
  }

  // Twin tall floor fluorite stalagmite crystal clusters framing the pool
  stampHexPrism(g, 20, 9, 54, 3, 30, -2, 30, 5.5, P.fluoriteViolet, P.fluoriteCyan, P.veinsilverGlow, MAT_GLOW, 0);
  stampHexPrism(g, 74, 9, 52, -3, 27, -2, 28, 5.2, P.maglevCobalt, P.fluoriteCyan, P.veinsilverGlow, MAT_GLOW, 0);

  return finishV3(id, g, ctx);
}

// B13. c7_dw_rusted_armor_war_causeway (F37-42: 锈甲古战道)
function buildDwRustedArmorWarCauseway(id, ctx) {
  const g = grid(96, 78, 76, 0.035);

  // Arched stone bastion causeway spanning chasm floor (`y = 0..26`) with notched battle parapets
  g.box(5, 0, 10, 90, 8, 65, P.basaltDark);
  g.box(7, 8, 18, 88, 24, 57, P.cavernRock);
  // Subtract twin under-bridge stone arches
  for (const ax of [30, 65]) {
    for (let dx = -11; dx <= 11; dx += 1) {
      const ah = Math.round(11 * Math.sqrt(Math.max(0, 1 - (dx * dx) / 121)));
      g.clearBox(ax + dx, 8, 17, ax + dx, 8 + ah, 58);
    }
  }
  g.box(7, 24, 18, 88, 26, 57, P.stonePaver);
  // Tactical queue line inlays on causeway deck + notched stone merlons
  g.box(12, 26, 37, 83, 26, 38, P.travertineGold);
  for (const pz of [18, 54]) {
    for (let mx = 10; mx <= 82; mx += 14) {
      g.box(mx, 26, pz, mx + 8, 34, pz + 3, P.limestoneWarm);
    }
  }

  // Canted rusted halberds, notched greatswords, round iron shields & battered cuirass memorial cairn!
  const weapons = [
    [20, 26, 25, 25, 62, 27, true],
    [36, 26, 50, 32, 58, 48, false],
    [54, 26, 24, 58, 64, 26, true],
    [72, 26, 49, 68, 56, 47, false],
  ];
  for (const [x0, y0, z0, x1, y1, z1, isHalberd] of weapons) {
    strand(g, [[x0, y0, z0], [x1, y1, z1]], isHalberd ? P.darkTimber : P.rustedIron, 1.5, isHalberd ? 1 : MAT_METAL);
    if (isHalberd) {
      g.box(x1 - 1, y1 - 8, z1 - 3, x1 + 2, y1 + 3, z1 + 4, P.rustedIron, MAT_METAL);
    } else {
      g.box(x1 - 4, y1 - 10, z1 - 1, x1 + 4, y1 - 8, z1 + 1, P.chasedBrass, MAT_METAL);
    }
    // Leaning embossed iron shield at weapon base
    g.ellipsoid(x0 + 3, 30, z0 + 2, 5.5, 6.0, 2.0, P.rustedIron, MAT_METAL);
    g.ellipsoid(x0 + 3, 30, z0 + 3, 2.2, 2.2, 1.5, P.chasedBrass, MAT_METAL);
  }

  // Central stone memorial cairn bearing rusted legionary breastplate + tall tattered battle standard (y up to 75!)
  g.box(42, 26, 31, 52, 36, 43, P.slateAshlar);
  lathe(g, 47, 37, [[36, 5.5], [45, 6.2], [49, 4.5]], P.rustedIron, MAT_METAL);
  strand(g, [[48, 26, 29], [48, 74, 29]], P.forgedIron, 1.6, MAT_METAL);
  drape(
    g,
    14,
    20,
    (u, v) => [49 + u, 72 - v, 29 + Math.round(Math.sin(u * 0.4 + v * 0.25) * 2)],
    P.crimsonSilk
  );
  // Twin glowing watch-brazier bowls on bridgehead piers
  for (const bx of [13, 82]) {
    lathe(g, bx, 23, [[34, 3.5], [39, 5.2]], P.forgedIron, MAT_METAL);
    g.ellipsoid(bx, 40, 23, 3.8, 2.5, 3.8, P.amberHoney, MAT_GLOW);
  }

  return finishV3(id, g, ctx);
}

// B14. c7_dw_boiling_spring_steam_bridge (F43-48: 沸泉蒸汽桥 — connected steam columns!)
function buildDwBoilingSpringSteamBridge(id, ctx) {
  const g = grid(96, 78, 82, 0.035);

  // Sulfur-crusted geothermal basin & bubbling turquoise boiling spring (`y = 0..13`)
  g.box(5, 0, 8, 90, 7, 73, P.cavernRock);
  g.ellipsoid(48, 8, 41, 39, 3.5, 29, P.travertineGold);
  g.ellipsoid(48, 10, 41, 33, 2.5, 24, P.boilingTeal, MAT_GLOW);

  // Single-span arched basalt-and-bluestone bridge crossing the boiling spring (`x = 10..85`, `z = 29..51`)
  for (let x = 10; x <= 85; x += 1) {
    const u = (x - 47.5) / 37.5;
    const deckY = Math.round(35 - u * u * 15);
    const archBot = u * u > 0.62 ? 8 : Math.round(27 - u * u * 19);
    g.box(x, archBot, 30, x, deckY, 50, P.slateAshlar);
    g.box(x, deckY, 31, x, deckY + 1, 49, P.stonePaver);
    if (x % 8 === 0 || x === 10 || x === 85) {
      g.box(x, deckY + 1, 30, x + 1, deckY + 9, 32, P.slateAshlar);
      g.box(x, deckY + 1, 48, x + 1, deckY + 9, 50, P.slateAshlar);
    }
    g.box(x, deckY + 8, 30, x, deckY + 9, 32, P.limestoneWarm);
    g.box(x, deckY + 8, 48, x, deckY + 9, 50, P.limestoneWarm);
  }

  // Bridgehead stone alcove & geothermal iron clothes-drying rack on left abutment (`x = 12..24`)
  g.box(11, 21, 51, 24, 42, 63, P.slateAshlar);
  g.box(14, 22, 54, 21, 35, 62, P.forgedIron, MAT_METAL);
  g.box(15, 28, 62, 20, 34, 63, P.crimsonSilk);

  // 3 continuous billowing geothermal steam columns rising cleanly from the boiling spring to y = 74!
  const vents = [
    [34, 22, 73],
    [60, 58, 70],
    [47, 61, 64],
  ];
  for (const [vx, vz, topY] of vents) {
    g.ellipsoid(vx, 11, vz, 6.5, 2.5, 6.5, P.solarCore, MAT_GLOW);
    const pts = [];
    for (let y = 10; y <= topY; y += 6) {
      const f = (y - 10) / (topY - 10);
      pts.push([vx + Math.sin(f * 5.0) * 4, y, vz + Math.cos(f * 4.2) * 3]);
    }
    strand(g, pts, P.steamMist, 3.2);
    for (const f of [0.35, 0.68, 0.96]) {
      const py = Math.round(10 + (topY - 10) * f);
      const px = Math.round(vx + Math.sin(f * 5.0) * 4);
      const pz = Math.round(vz + Math.cos(f * 4.2) * 3);
      g.ellipsoid(px, py, pz, 4.5 + f * 3.5, 4.0, 4.5 + f * 3.5, P.steamMist);
    }
  }

  return finishV3(id, g, ctx);
}

// B15. c7_dw_maglev_shattered_crag_vale (F49-54: 磁浮碎岩谷 — deep -0.396m magnetite bedrock taproots + 2-DC crag chains!)
function buildDwMaglevShatteredCragVale(id, ctx) {
  const vs = 0.036;
  const rootCells = 11; // -11 * 0.036m = -0.396m <= -0.35m deep slope-ready magnetite bedrock root mass
  const g = grid(96, 97, 86, vs);

  // Jagged asymmetric subterranean magnetite bedrock taproots anchoring down to y = 0 (world minY = -0.396m, non-disk!)
  const rootLobes = [
    { x0: 28, z0: 30, x1: 36, z1: 38 },
    { x0: 66, z0: 54, x1: 58, z1: 47 },
    { x0: 45, z0: 25, x1: 48, z1: 40 },
  ];
  for (const rl of rootLobes) {
    stampHexPrism(
      g,
      rl.x0,
      0,
      rl.z0,
      rl.x1 - rl.x0,
      15,
      rl.z1 - rl.z0,
      15,
      5.5,
      P.basaltDark,
      P.obsidianBlack,
      P.maglevCobalt,
      1,
      1.65
    );
    strand(
      g,
      [
        [rl.x0, 1, rl.z0],
        [rl.x1, 14, rl.z1],
      ],
      P.maglevCobalt,
      1.6,
      MAT_GLOW
    );
  }

  // Fractured dark-magnetite rift floor laced with glowing cobalt-cyan magnetic ore seams (y = 11..25 -> world 0..+0.50m)
  g.ellipsoid(48, 16, 43, 41, 6, 36, P.basaltDark);
  strand(
    g,
    [
      [16, 21, 30],
      [48, 23, 43],
      [80, 21, 56],
    ],
    P.maglevCobalt,
    3.2,
    MAT_GLOW
  );
  strand(
    g,
    [
      [28, 21, 64],
      [48, 23, 43],
      [68, 21, 22],
    ],
    P.maglevArc,
    2.6,
    MAT_GLOW
  );

  // 3 staggered suspended shattered crag-stone islands physically supported by thick glowing magnetic crystal arcs!
  const islands = [
    { cx: 27, cy: 47, cz: 34, rx: 16, ry: 8, rz: 14 },
    { cx: 66, cy: 63, cz: 50, rx: 17, ry: 8, rz: 15 },
    { cx: 42, cy: 82, cz: 42, rx: 18, ry: 9, rz: 16 },
  ];

  for (const isl of islands) {
    stampHexPrism(
      g,
      isl.cx,
      isl.cy + 4,
      isl.cz,
      0,
      -15,
      0,
      15,
      isl.rx * 0.85,
      P.slateAshlar,
      P.basaltDark,
      P.maglevCobalt,
      1,
      0.78
    );
    g.ellipsoid(isl.cx, isl.cy + 3, isl.cz, isl.rx, 4.5, isl.rz, P.slateAshlar);
    g.ellipsoid(isl.cx, isl.cy + 6, isl.cz, isl.rx * 0.78, 2.2, isl.rz * 0.78, P.darkFlagstone);

    strand(
      g,
      [
        [isl.cx + 2, 20, isl.cz - 2],
        [isl.cx - 3, Math.round((20 + isl.cy) * 0.52), isl.cz + 3],
        [isl.cx, isl.cy, isl.cz],
      ],
      P.maglevArc,
      3.0,
      MAT_GLOW
    );
  }

  // Heavy forged-iron suspension chain-bridges merged onto matte channel 1 (2 DrawCalls total: matte + glow!)
  strand(
    g,
    [
      [16, 22, 26],
      [24, 49, 30],
    ],
    P.forgedIron,
    1.8
  );
  strand(
    g,
    [
      [38, 50, 38],
      [50, 52, 44],
      [60, 65, 47],
    ],
    P.forgedIron,
    2.0
  );
  strand(
    g,
    [
      [60, 67, 48],
      [52, 71, 45],
      [48, 85, 44],
    ],
    P.forgedIron,
    2.0
  );
  // Magnetic compass survey obelisk on the highest crag terrace (y up to 94)
  g.box(40, 87, 40, 44, 94, 44, P.veinsilverGlow, MAT_GLOW);

  const h = finishV3(id, g, ctx);
  const yShift = -(rootCells * vs);
  for (let i = 0; i < h.object3D.buffers.length; i += 1) {
    const pos = h.object3D.buffers[i].positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] = +(pos[j] + yShift).toFixed(5);
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yShift).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + yShift).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

// B16. c7_dw_amber_resin_petrified_grove (F55-60: 琥珀封脂林)
function buildDwAmberResinPetrifiedGrove(id, ctx) {
  const g = grid(92, 84, 86, 0.035);

  // Mossy petrified forest floor & pooled golden fossil-amber tears (y = 0..13)
  g.ellipsoid(46, 5, 43, 39, 6, 36, P.cavernRock);
  g.ellipsoid(46, 10, 44, 24, 2.8, 21, P.amberDeep, MAT_GLOW);

  // 5 fluted silicified ancient tree-trunk columns inlaid with glowing honey-amber resin cascades!
  const trunks = [
    [45, 42, 79, 11.5],
    [24, 32, 62, 8.8],
    [68, 34, 66, 9.2],
    [30, 60, 51, 8.0],
    [63, 59, 54, 8.2],
  ];
  for (const [tx, tz, topY, rBase] of trunks) {
    lathe(
      g,
      tx,
      tz,
      [
        [8, rBase * 1.28],
        [20, rBase],
        [Math.round(topY * 0.65), rBase * 0.88],
        [topY, rBase * 0.76],
      ],
      P.petrifiedWood
    );
    // Fractured glowing golden-amber core & dripping amber resin tear-stream down front flank!
    g.ellipsoid(tx, topY, tz, rBase * 0.62, 3.0, rBase * 0.62, P.amberHoney, MAT_GLOW);
    strand(
      g,
      [
        [tx, topY - 2, tz + Math.round(rBase * 0.72)],
        [tx + 2, Math.round(topY * 0.52), tz + Math.round(rBase * 0.86)],
        [tx + 1, 10, tz + Math.round(rBase * 1.05)],
      ],
      P.amberHoney,
      2.6,
      MAT_GLOW
    );
  }
  // Prehistoric emerald fern frond silhouette suspended inside central amber seam
  strand(g, [[45, 34, 51], [45, 52, 51]], P.greenHerb, 1.4);
  for (let fy = 38; fy <= 49; fy += 4) {
    strand(g, [[42, fy, 51], [48, fy + 2, 51]], P.greenHerb, 1.0);
  }

  return finishV3(id, g, ctx);
}

// B17. c7_dw_sunken_hull_blackwater_cove (F61-66: 沉船黑水湾)
function buildDwSunkenHullBlackwaterCove(id, ctx) {
  const g = grid(98, 80, 86, 0.036);

  // Obsidian blackwater cove basin & jagged basalt reef rocks (`y = 0..15`)
  g.box(5, 0, 8, 92, 5, 78, P.basaltDark);
  g.box(6, 5, 10, 91, 11, 77, P.darkWater);
  g.ellipsoid(22, 13, 28, 15, 8, 14, P.slateAshlar);
  g.ellipsoid(74, 12, 60, 14, 6, 13, P.cavernRock);

  // Canted ancient wooden caravel keel spine jutting diagonally out of the reef (`x = 18..80`, `y = 9..46`)!
  const keelPts = [
    [78, 9, 54],
    [56, 17, 46],
    [34, 30, 37],
    [17, 46, 29],
  ];
  strand(g, keelPts, P.darkTimber, 3.6);

  // 8 pairs of curved oak hull rib frames & broken hull strakes draped in glowing aqua water-moss!
  for (let i = 0; i < 8; i += 1) {
    const t = i / 7;
    const kx = Math.round(74 - t * 52);
    const ky = Math.round(10 + t * 31);
    const kz = Math.round(52 - t * 21);
    const ribW = Math.round(16 * Math.sin(0.35 + t * 2.4));
    const ribH = 14 + Math.round(6 * Math.sin(t * Math.PI));

    for (const s of [-1, 1]) {
      strand(
        g,
        [
          [kx, ky, kz],
          [kx + s * 3, ky + Math.round(ribH * 0.5), kz + s * ribW],
          [kx + s * 2, ky + ribH, kz + s * Math.round(ribW * 0.85)],
        ],
        P.whiteOak,
        1.8
      );
      if (i % 2 === 0) {
        g.ellipsoid(kx + s * 3, ky + 4, kz + s * Math.round(ribW * 0.7), 3.2, 2.2, 3.2, P.fluoriteEmerald, MAT_GLOW);
      }
    }
  }

  // Tilted snapped wooden foremast & cross-yard rising to y = 76 + glowing wreck lantern!
  strand(g, [[38, 26, 39], [33, 54, 36], [29, 76, 34]], P.darkTimber, 2.6);
  strand(g, [[22, 62, 24], [38, 60, 47]], P.whiteOak, 1.8);
  g.ellipsoid(38, 57, 47, 3.0, 3.5, 3.0, P.fluoriteCyan, MAT_GLOW);

  return finishV3(id, g, ctx);
}

// B18. c7_dw_stalactite_dripstone_hall (F67-72: 钟乳滴水厅)
function buildDwStalactiteDripstoneHall(id, ctx) {
  const g = grid(92, 88, 84, 0.036);

  // Scalloped travertine lotus-pool floor terraces filled with clear turquoise spring water (y = 0..16)
  g.ellipsoid(46, 5, 42, 40, 6, 36, P.limestoneWarm);
  for (const [px, pz, pr] of [
    [46, 46, 20],
    [28, 34, 13],
    [65, 36, 13],
  ]) {
    lathe(g, px, pz, [[9, pr], [14, pr + 1]], P.calciteIvory);
    g.ellipsoid(px, 14, pz, pr - 2, 1.5, pr - 2, P.brineAqua, MAT_GLOW);
  }

  // 3 massive continuous fluted karst dripstone columns uniting floor to overhanging flowstone vault (`y = 8..84`)!
  const pillars = [
    [22, 24, 10.5],
    [70, 24, 10.5],
    [46, 20, 12.0],
  ];
  for (const [cx, cz, rB] of pillars) {
    lathe(
      g,
      cx,
      cz,
      [
        [8, rB],
        [30, rB * 0.58],
        [46, rB * 0.48],
        [64, rB * 0.65],
        [78, rB * 1.15],
      ],
      P.calciteIvory
    );
  }
  // Overarching karst flowstone canopy uniting all 3 columns (`y = 74..85`, `z = 12..56`)
  g.ellipsoid(46, 78, 34, 37, 7, 23, P.travertineGold);

  // 9 hanging stalactites & matching rising floor stalagmites!
  const drips = [
    [32, 36, 24, 22],
    [46, 44, 26, 24],
    [60, 37, 23, 21],
    [26, 48, 19, 18],
    [66, 49, 19, 18],
    [38, 28, 21, 19],
    [54, 28, 21, 19],
  ];
  for (const [dx, dz, dropH, riseH] of drips) {
    lathe(g, dx, dz, [[76 - dropH, 1.3], [76, 4.8]], P.calciteIvory);
    g.set(dx, 75 - dropH, dz, P.veinsilverGlow, MAT_GLOW);
    lathe(g, dx, dz + 2, [[13, 4.8], [13 + riseH, 1.5]], P.travertineGold);
  }

  return finishV3(id, g, ctx);
}

// B19. c7_dw_basalt_hex_column_terrace (F73-78: 玄武六方柱 — inlaid with Veinsilver seams!)
function buildDwBasaltHexColumnTerrace(id, ctx) {
  const g = grid(94, 82, 88, 0.035);

  // Dark basalt bedrock base (`y = 0..12`)
  g.ellipsoid(47, 5, 44, 40, 6, 37, P.basaltDark);

  // 24 interlocking hexagonal organ-pipe basalt columns rising in stepped chessboard terraces (`y = 14..78`)!
  const hexR = 7.4;
  const stepX = 13;
  const stepZ = 11;
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const cx = 19 + col * stepX + (row % 2) * 6;
      const cz = 20 + row * stepZ;
      if (cx > 78 || cz > 70) continue;
      // Ascending height toward rear-center (-Z) organ-pipe cliff
      const distRear = 4 - row + (2 - Math.abs(col - 2));
      const topY = Math.min(78, Math.max(18, 18 + distRear * 10 + ((row * 3 + col * 5) % 7)));
      const isSilverSeam = (row + col) % 4 === 0;
      stampHexPrism(
        g,
        cx,
        6,
        cz,
        0,
        topY - 6,
        0,
        topY - 6,
        hexR,
        P.obsidianBlack,
        P.basaltDark,
        P.darkFlagstone,
        1,
        1.1
      );
      if (isSilverSeam) {
        // Glowing pale-cyan Veinsilver mineral seam running along the hexagonal cleavage edge!
        strand(g, [[cx + 6, 10, cz + 2], [cx + 6, topY, cz + 2]], P.veinsilverGlow, 1.0, MAT_GLOW);
      }
    }
  }

  return finishV3(id, g, ctx);
}

// B20. c7_dw_mycelium_hammock_canopy (F79-83: 菌丝吊床群 — connected twin-pier fungal hammock net!)
function buildDwMyceliumHammockCanopy(id, ctx) {
  const g = grid(96, 82, 84, 0.036);

  // Mossy chasm floor & glowing spore pools uniting left & right rock spires (y = 0..11)
  g.ellipsoid(48, 5, 42, 42, 6, 35, P.cavernRock);
  g.ellipsoid(48, 9, 42, 22, 2.0, 16, P.fluoriteEmerald, MAT_GLOW);

  // Twin craggy subterranean rock spires (`x = 17` and `x = 79`, rising to `y = 77`)
  lathe(g, 18, 42, [[6, 15], [32, 12], [58, 10], [76, 7.5]], P.slateAshlar);
  lathe(g, 78, 42, [[6, 15], [32, 12], [58, 10], [75, 7.5]], P.slateAshlar);

  // Upper (`y = 52..64`) & Lower (`y = 28..38`) woven snow-white & glowing mint mycelial hammock nets!
  drape(
    g,
    24,
    14,
    (u, v) => {
      const fx = u / 24;
      const fz = (v - 7) / 7;
      const sag = Math.round(9 * Math.sin(fx * Math.PI)) - Math.round(2.5 * fz * fz);
      return [18 + Math.round(fx * 60), 63 - sag, 42 + Math.round(fz * 16)];
    },
    (x, y, z) => ((x + z) % 7 === 0 ? P.fluoriteEmerald(x, y, z) : P.myceliumIvory(x, y, z))
  );
  drape(
    g,
    22,
    12,
    (u, v) => {
      const fx = u / 22;
      const fz = (v - 6) / 6;
      const sag = Math.round(7 * Math.sin(fx * Math.PI));
      return [20 + Math.round(fx * 56), 37 - sag, 40 + Math.round(fz * 13)];
    },
    P.myceliumTaupe
  );

  // Thick braided luminescent mycelial anchor cables & shelf mushrooms on both rock towers!
  for (const sz of [26, 58]) {
    strand(g, [[18, 70, 42], [48, 53, sz], [78, 69, 42]], P.myceliumIvory, 2.0);
  }
  for (const [mx, my, mz, mr, mMat] of [
    [18, 76, 42, 9.5, P.fluoriteViolet],
    [78, 75, 42, 9.5, P.fluoriteEmerald],
    [25, 46, 34, 7.0, P.fluoriteCyan],
    [71, 48, 50, 7.0, P.fluoriteViolet],
  ]) {
    g.ellipsoid(mx, my, mz, mr, 3.2, mr, mMat, MAT_GLOW);
  }

  return finishV3(id, g, ctx);
}

// B21. c7_dw_clockwork_sluice_floodgate (F84-88: 发条水闸门)
function buildDwClockworkSluiceFloodgate(id, ctx) {
  const g = grid(94, 88, 78, 0.036);

  // Hydraulic stone canal floor & roaring turquoise tailrace (`y = 0..16`)
  g.box(6, 0, 8, 87, 10, 69, P.slateAshlar);
  g.box(12, 10, 10, 81, 16, 34, P.darkWater);
  g.box(12, 10, 42, 81, 13, 67, P.boilingTeal, MAT_GLOW);

  // Twin monumental masonry sluice towers (`x = 12..27` and `x = 66..81`, `y = 10..80`) + top machinery bridge
  g.box(12, 10, 26, 27, 78, 50, P.slateAshlar);
  g.box(66, 10, 26, 81, 78, 50, P.slateAshlar);
  g.box(10, 74, 24, 83, 81, 52, P.limestoneWarm);

  // Engraved brass water-level flood-scale strip on right pier face
  g.box(67, 15, 50, 70, 66, 51, P.chasedBrass, MAT_METAL);

  // Heavy riveted dark-iron vertical floodgate (`x = 28..65`, `y = 15..56`, `z = 36..40`) + central threaded screw!
  g.box(28, 15, 36, 65, 56, 40, P.forgedIron, MAT_METAL);
  for (const ry of [22, 36, 50]) {
    g.box(28, ry, 35, 65, ry + 2, 41, P.brightSteel, MAT_METAL);
  }
  lathe(g, 47, 38, [[56, 3.2], [84, 3.2]], P.brightSteel, MAT_METAL);

  // Giant interlocking chased-brass cogwheels (`z = 51..54`) & suspended iron counterweight caisson!
  for (const [gx, gy, gr] of [
    [47, 72, 12.5],
    [31, 66, 8.5],
  ]) {
    g.ellipsoid(gx, gy, 52, gr, gr, 2.2, P.chasedBrass, MAT_METAL);
    for (let t = 0; t < 12; t += 1) {
      const a = (t / 12) * Math.PI * 2;
      g.box(
        gx + Math.round(Math.cos(a) * (gr + 1)) - 1,
        gy + Math.round(Math.sin(a) * (gr + 1)) - 1,
        51,
        gx + Math.round(Math.cos(a) * (gr + 1)) + 1,
        gy + Math.round(Math.sin(a) * (gr + 1)) + 1,
        53,
        P.ancientGold,
        MAT_METAL
      );
    }
  }
  // Suspended iron counterweight box hanging by chain alongside left tower
  strand(g, [[20, 74, 54], [20, 44, 54]], P.forgedIron, 1.4, MAT_METAL);
  g.box(15, 32, 50, 25, 44, 58, P.forgedIron, MAT_METAL);

  return finishV3(id, g, ctx);
}

// B22. c7_dw_molten_gold_shaft_platform (F89-93: 熔金竖井台)
function buildDwMoltenGoldShaftPlatform(id, ctx) {
  const g = grid(94, 88, 84, 0.036);

  // Obsidian shaft wall (`z = 8..30`, `y = 0..84`) & glowing molten gold-magma sump pool at bottom (`y = 0..13`)
  g.box(6, 0, 8, 87, 9, 75, P.obsidianBlack);
  g.ellipsoid(47, 10, 48, 34, 3.0, 22, P.emberRed, MAT_GLOW);
  g.ellipsoid(32, 11, 42, 18, 2.2, 14, P.moltenGold, MAT_GLOW);
  g.box(8, 9, 9, 85, 83, 26, P.obsidianBlack);

  // Cascading molten red-gold magma-ore waterfall pouring down left cliff fissure (`x = 22..38`, `y = 11..84`)!
  strand(g, [[29, 84, 24], [30, 56, 28], [31, 28, 33], [32, 11, 38]], P.moltenGold, 5.5, MAT_GLOW);
  strand(g, [[29, 84, 26], [30, 52, 30], [32, 12, 39]], P.solarCore, 2.8, MAT_GLOW);

  // Cantilevered refractory red-firebrick & iron-girder survey platform (`x = 40..84`, `y = 42..52`, `z = 24..68`)!
  strand(g, [[46, 20, 25], [46, 44, 62]], P.forgedIron, 2.6, MAT_METAL);
  strand(g, [[78, 20, 25], [78, 44, 62]], P.forgedIron, 2.6, MAT_METAL);
  g.box(42, 43, 24, 83, 50, 66, P.fireBrick);
  g.box(44, 50, 26, 81, 51, 64, P.darkFlagstone);

  // Forged-iron safety railings, brass pyrometer gauge & asbestos cloak rack on the platform!
  for (let x = 43; x <= 82; x += 1) {
    if (x % 9 === 0 || x === 43 || x === 82) {
      g.box(x, 51, 64, x + 1, 61, 66, P.forgedIron, MAT_METAL);
    }
    g.box(x, 60, 64, x, 61, 66, P.forgedIron, MAT_METAL);
  }
  g.box(43, 51, 26, 44, 61, 65, P.forgedIron, MAT_METAL);
  g.box(43, 56, 44, 45, 63, 50, P.chasedBrass, MAT_METAL);
  // Heat-shield cloak stand at rear right of platform
  g.box(73, 51, 32, 75, 69, 34, P.forgedIron, MAT_METAL);
  drape(g, 8, 14, (u, v) => [70 + u, 67 - v, 34 + Math.round(v * 0.2)], P.linenSack);

  return finishV3(id, g, ctx);
}

// B23. c7_dw_rime_ice_crystal_corridor (F94-98: 霜结冰晶廊)
function buildDwRimeIceCrystalCorridor(id, ctx) {
  const g = grid(94, 82, 82, 0.035);

  // Hoarfrost-covered slate corridor floor & frozen ice sheet (`y = 0..13`)
  g.box(6, 0, 8, 87, 8, 73, P.slateAshlar);
  g.box(10, 8, 12, 83, 12, 69, P.rimeIceDeep, MAT_GLOW);
  g.ellipsoid(47, 12, 41, 28, 1.5, 22, P.rimeIceFrost, MAT_GLOW);

  // Ancient expedition oak-and-brass directional signpost frozen inside a translucent ice prism on right!
  g.box(63, 12, 36, 65, 42, 38, P.darkTimber);
  g.box(56, 35, 35, 71, 40, 39, P.chasedBrass, MAT_METAL);

  // 14 jagged interlocking glacier-blue & frost-white hexagonal rime-ice crystal columns & overarching frost ribs!
  const prisms = [
    [16, 10, 20, 12, 68, 8, 68, 8.8],
    [18, 10, 58, 14, 64, -8, 64, 8.4],
    [78, 10, 22, -13, 66, 7, 66, 8.6],
    [76, 10, 60, -12, 62, -9, 62, 8.4],
    [32, 10, 16, 15, 66, 12, 66, 7.6],
    [62, 10, 16, -15, 65, 12, 65, 7.6],
    [24, 10, 40, 8, 48, 2, 48, 7.0],
    [68, 10, 38, -6, 46, 0, 46, 7.5],
    [36, 10, 62, 9, 44, -8, 44, 6.8],
    [58, 10, 62, -9, 43, -8, 43, 6.8],
  ];
  for (const [x0, y0, z0, dx, dy, dz, st, r] of prisms) {
    stampHexPrism(g, x0, y0, z0, dx, dy, dz, st, r, P.slateAshlar, P.rimeIceDeep, P.rimeIceFrost, MAT_GLOW, 0.16);
  }
  // Overarching frozen frost-bridge rib uniting left & right ice spires at y = 74
  strand(g, [[28, 74, 28], [47, 78, 28], [65, 74, 28]], P.rimeIceFrost, 4.2, MAT_GLOW);

  return finishV3(id, g, ctx);
}

// B24. c7_dw_deepwell_hundredth_threshold (F99-100: 深井百层门)
function buildDwHundredthThreshold(id, ctx) {
  const g = grid(98, 92, 88, 0.038);
  const cx = 49;

  // Stepped obsidian ceremonial grand stairway ascending from z = 78 to z = 28 (`y = 0..26`)
  g.box(6, 0, 8, 91, 8, 80, P.obsidianBlack);
  for (let st = 0; st < 8; st += 1) {
    g.box(14 + st, 8, 10, 83 - st, 10 + st * 2, 76 - st * 6, P.obsidianBlack);
    g.box(24, 10 + st * 2, 76 - st * 6, 73, 10 + st * 2, 76 - st * 6, P.ancientGold, MAT_METAL);
  }

  // Twin tally-carved explorer memorial steles & roaring golden-flame braziers flanking the forecourt!
  for (const sx of [18, 80]) {
    g.box(sx - 4, 8, 56, sx + 4, 42, 62, P.obsidianBlack);
    relief(g, sx - 3, 14, 62, 6, 22, P.ancientGold);
    lathe(g, sx, 42, [[16, 5.5], [26, 4.2], [32, 7.5]], P.forgedIron, MAT_METAL);
    g.ellipsoid(sx, 35, 42, 6.0, 5.5, 6.0, P.moltenGold, MAT_GLOW);
    g.ellipsoid(sx, 39, 42, 3.5, 5.0, 3.5, P.solarCore, MAT_GLOW);
  }

  // Monumental 100th-Floor Twin Obsidian Gate Obelisks & Gilded Lintel Architrave (`y = 24..88`, `z = 14..30`)!
  for (const px of [26, 72]) {
    g.box(px - 8, 24, 14, px + 8, 82, 30, P.obsidianBlack);
    relief(g, px - 5, 30, 30, 10, 46, P.ancientGold);
  }
  // Stepped obsidian & gilded-bronze sovereign crown lintel (`y = 76..89`)
  g.box(14, 76, 12, 84, 84, 32, P.obsidianBlack);
  g.box(20, 84, 15, 78, 89, 29, P.obsidianBlack);
  g.box(16, 79, 32, 82, 82, 33, P.ancientGold, MAT_METAL);

  // Monolithic obsidian double doors slightly ajar with a radiant sovereign-gold light seam!
  g.box(34, 24, 20, 47, 76, 25, P.basaltDark);
  g.box(51, 24, 20, 64, 76, 25, P.basaltDark);
  g.box(cx - 2, 24, 18, cx + 2, 76, 24, P.solarCore, MAT_GLOW);
  g.box(cx - 5, 24, 25, cx + 5, 25, 44, P.moltenGold, MAT_GLOW);

  return finishV3(id, g, ctx);
}


/* ============================================================================
 * 4. PART 2 V3 REGISTRY & UPGRADE ADAPTER (24 / 24 -> 48 / 48 FULL PACK V3!)
 * ========================================================================== */

const C7P2_FW_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const C7P2_r5 = (n) => +n.toFixed(5);

// Turn 14 3D waterLayout v2 measured from fw_02_dark_river_ferry DARK_RIVER_BASIN
// (channel voxels x=71..153, z=2..121 -> local x in [-0.35, 3.75], z in [-2.95, 2.95], floorY=0.2, waterY=0.575, rimY=0.9).
const FW02_DARK_RIVER_FERRY_WATER_LAYOUT = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'dark_river_channel',
      outlineXZ: Object.freeze([
        Object.freeze([-0.35, -2.95]),
        Object.freeze([3.75, -2.95]),
        Object.freeze([3.75, 2.95]),
        Object.freeze([-0.35, 2.95]),
      ]),
      bottomY: 0.2,
      levelY: 0.575,
      rimY: 0.9,
      waveM: 0.022,
    }),
  ]),
  flows: Object.freeze([]),
});

function finalizeFwC7P2Handle(handle, mod, defaultVs = 0.05, defaultGrade = 0, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBuffers = [
    ...(Array.isArray(handle.buffers) ? handle.buffers : []),
    ...(Array.isArray(handle.object3D?.buffers) ? handle.object3D.buffers : []),
  ];
  if (Number.isFinite(targetMinY) && targetMinY < -0.01 && allBuffers.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const buf of allBuffers) {
      const pos = buf?.positions;
      if (!pos || scanSeen.has(pos)) continue;
      scanSeen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    if (Number.isFinite(bufMinY) && bufMinY > -0.01) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const buf of allBuffers) {
        const pos = buf?.positions;
        if (pos && !seenPos.has(pos)) {
          seenPos.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += targetMinY;
        }
        if (buf?.bounds?.min && buf?.bounds?.max && !seenBounds.has(buf.bounds) && buf.bounds.min.y > -0.01) {
          seenBounds.add(buf.bounds);
          buf.bounds.min.y = C7P2_r5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = C7P2_r5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = C7P2_r5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = C7P2_r5(handle.object3D.bounds.max.y + targetMinY);
      }
      for (const child of handle.object3D?.children || []) {
        const arr = child?.geometry?.attributes?.position?.array;
        if (arr && !seenPos.has(arr)) {
          seenPos.add(arr);
          for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
        }
        const bb = child?.geometry?.boundingBox;
        if (bb?.min && bb?.max && !seenBounds.has(bb) && bb.min.y > -0.01) {
          seenBounds.add(bb);
          bb.min.y = C7P2_r5(bb.min.y + targetMinY);
          bb.max.y = C7P2_r5(bb.max.y + targetMinY);
        }
      }
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? modSpec.voxelSize ?? defaultVs;
  const gradeCells = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? defaultGrade;
  if (!handle.spec) handle.spec = mod?.spec ?? Object.freeze({ voxelSizeMeters: vs, grade: gradeCells });
  else if (handle.spec.voxelSizeMeters == null || handle.spec.grade == null) {
    handle.spec = Object.freeze({ ...handle.spec, voxelSizeMeters: handle.spec.voxelSizeMeters ?? vs, grade: handle.spec.grade ?? gradeCells });
  }
  if (!handle.facadePlan) handle.facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  if (!handle.interiorMeta) handle.interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  if (waterLayout) handle.waterLayout = waterLayout;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set();
    const walk = (node) => {
      if (!node) return;
      if (node !== handle.object3D && node.name) childNames.add(node.name);
      for (const child of node.children || []) walk(child);
    };
    walk(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && C7P2_FW_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({ position: Object.freeze([p.cx, p.cy, p.cz]), size: Object.freeze([p.w, p.h]), rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]), tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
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
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return p.pin && p.pin !== 'top' && p.pin !== 'left' ? Object.freeze({ ...p, pin: 'top' }) : p;
      })
    );
  }
  return handle;
}

function fwC7P2Spec(mod, span, waterLayout = null) {
  const rawSpec = mod?.spec || {};
  const vs = rawSpec.voxelSizeMeters ?? rawSpec.voxelSize ?? 0.05;
  const gradeCells = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 0;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeCells })
    : rawSpec;
  return Object.freeze({
    isFw: true,
    vs,
    gradeCells,
    span: Object.freeze(span),
    spec,
    facadePlan: mod?.facadePlan ?? Object.freeze({ grade: gradeCells }),
    interiorMeta: mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) }),
    ...(waterLayout ? { waterLayout } : {}),
    build: (idOrCtx, ctx = {}) => {
      const actualCtx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : ctx;
      return finalizeFwC7P2Handle(mod.build(actualCtx), mod, vs, gradeCells, waterLayout);
    },
  });
}

export const PART2_MASTERCRAFT_SPECS = Object.freeze({
  // Group A: 6 People-First Living NPC Quest Token Micro-Sculptures (`small_props_culinary_relics`)
  c7_dw_npc_orphan_ore_crystal: { vs: 0.0066, span: [73, 69, 61], build: buildNpcOrphanOreCrystal },
  c7_dw_npc_bakery_fresh_flour: { vs: 0.007, span: [77, 72, 63], build: buildNpcBakeryFreshFlour },
  c7_dw_npc_orchard_frost_night: { vs: 0.007, span: [77, 73, 63], build: buildNpcOrchardFrostNight },
  c7_dw_npc_posthouse_sick_steed: { vs: 0.0072, span: [79, 70, 65], build: buildNpcPosthouseSickSteed },
  c7_dw_npc_carpenter_seasoned_oak: { vs: 0.0072, span: [83, 52, 65], build: buildNpcCarpenterSeasonedOak },
  c7_dw_npc_kiln_crew_night_fire: { vs: 0.0072, span: [81, 42, 65], build: buildNpcKilnCrewNightFire },

  // Group B: 18 Endless Deepwell 100-Floor Representative Biome Wonders (`flora_and_landforms`)
  c7_dw_weathered_wellhead_steps: { vs: 0.036, span: [83, 84, 79], build: buildDwWeatheredWellheadSteps },
  c7_dw_bronze_bell_echo_gallery: { vs: 0.035, span: [80, 84, 60], build: buildDwBronzeBellEchoGallery },
  c7_dw_white_salt_crystal_slope: { vs: 0.034, span: [75, 73, 72], build: buildDwWhiteSaltCrystalSlope },
  c7_dw_dark_river_ferry_crossing: fwC7P2Spec(fw02DarkRiverFerry, [152, 102, 120], FW02_DARK_RIVER_FERRY_WATER_LAYOUT),
  c7_dw_giant_root_trestle_span: { vs: 0.036, span: [89, 76, 64], build: buildDwGiantRootTrestleSpan },
  c7_dw_fluorite_star_vault_cavern: { vs: 0.036, span: [85, 79, 76], build: buildDwFluoriteStarVaultCavern },
  c7_dw_rusted_armor_war_causeway: { vs: 0.035, span: [86, 76, 56], build: buildDwRustedArmorWarCauseway },
  c7_dw_boiling_spring_steam_bridge: { vs: 0.035, span: [86, 75, 66], build: buildDwBoilingSpringSteamBridge },
  c7_dw_maglev_shattered_crag_vale: { vs: 0.036, span: [83, 95, 73], sinkCells: 11, build: buildDwMaglevShatteredCragVale },
  c7_dw_amber_resin_petrified_grove: { vs: 0.035, span: [79, 83, 73], build: buildDwAmberResinPetrifiedGrove },
  c7_dw_sunken_hull_blackwater_cove: { vs: 0.036, span: [88, 79, 71], build: buildDwSunkenHullBlackwaterCove },
  c7_dw_stalactite_dripstone_hall: { vs: 0.036, span: [81, 86, 73], build: buildDwStalactiteDripstoneHall },
  c7_dw_basalt_hex_column_terrace: { vs: 0.035, span: [81, 79, 75], build: buildDwBasaltHexColumnTerrace },
  c7_dw_mycelium_hammock_canopy: { vs: 0.036, span: [91, 80, 71], build: buildDwMyceliumHammockCanopy },
  c7_dw_clockwork_sluice_floodgate: { vs: 0.036, span: [82, 88, 62], build: buildDwClockworkSluiceFloodgate },
  c7_dw_molten_gold_shaft_platform: { vs: 0.036, span: [82, 88, 68], build: buildDwMoltenGoldShaftPlatform },
  c7_dw_rime_ice_crystal_corridor: { vs: 0.035, span: [82, 82, 67], build: buildDwRimeIceCrystalCorridor },
  c7_dw_deepwell_hundredth_threshold: { vs: 0.038, span: [86, 90, 73], build: buildDwHundredthThreshold },
});

let _cragValeBoundsCache = null;

function resolveCragValeBounds(spec) {
  if (_cragValeBoundsCache) return _cragValeBoundsCache;
  const sample = spec.build('c7_dw_maglev_shattered_crag_vale', { lodLevel: 0 });
  const bounds = Object.freeze({
    min: Object.freeze({ ...sample.bounds.min }),
    max: Object.freeze({ ...sample.bounds.max }),
  });
  sample.dispose();
  _cragValeBoundsCache = bounds;
  return bounds;
}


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
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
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
  c7_dw_clockwork_sluice_floodgate: Object.freeze({ mod: _wtHmMod0, vs: 0.04, span: Object.freeze([128, 113, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -2.56, y: 0, z: -1.92 }), max: Object.freeze({ x: 2.56, y: 4.52, z: 1.92 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "upstream_impounded_canal", outlineXZ: Object.freeze([Object.freeze([-1.2, -1.92]), Object.freeze([1.2, -1.92]), Object.freeze([1.2, -0.12]), Object.freeze([-1.2, -0.12])]), bottomY: 0.32, levelY: 0.88, rimY: 1.04, waveM: 0.04 }), Object.freeze({ id: "downstream_tailrace_canal", outlineXZ: Object.freeze([Object.freeze([-1.2, 0.1]), Object.freeze([1.2, 0.1]), Object.freeze([1.2, 1.9]), Object.freeze([-1.2, 1.9])]), bottomY: 0.24, levelY: 0.58, rimY: 0.96, waveM: 0.045 })]), flows: Object.freeze([Object.freeze({ id: "under_gate_sluiceway_cascade", kind: "cascade", source: Object.freeze([0, 0.88, 0.04]), receiver: "downstream_tailrace_canal", landingXZ: Object.freeze([0, 0.24]), widthM: 2.24, spanXZ: Object.freeze([1, 0]) })]) }) }),
  c7_dw_weathered_wellhead_steps: Object.freeze({ mod: _wtHmMod1, vs: 0.04, span: Object.freeze([123, 72, 122]), bounds: Object.freeze({ min: Object.freeze({ x: -2.46, y: 0, z: -2.44 }), max: Object.freeze({ x: 2.46, y: 2.88, z: 2.44 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "deepwell_catchment_well_pool", outlineXZ: Object.freeze([Object.freeze([-0.35622, -0.86]), Object.freeze([0.35622, -0.86]), Object.freeze([0.86, -0.35622]), Object.freeze([0.86, 0.35622]), Object.freeze([0.35622, 0.86]), Object.freeze([-0.35622, 0.86]), Object.freeze([-0.86, 0.35622]), Object.freeze([-0.86, -0.35622])]), bottomY: 0.24, levelY: 0.64, rimY: 0.88, waveM: 0.014 })]), flows: Object.freeze([]) }) }),
});

export function upgradeDeepwellPart2Entry(entry) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  const spec = PART2_MASTERCRAFT_SPECS[entry.id];
  if (!spec) return entry;
  if (entry.id === 'c7_dw_maglev_shattered_crag_vale' && spec.sinkCells) {
    const bounds = resolveCragValeBounds(spec);
    const scaleAxis = (val, k) => {
      const oldSpan = entry.bounds.max[k] - entry.bounds.min[k];
      if (Math.abs(oldSpan) < 1e-6) return val;
      return +(
        bounds.min[k] +
        ((val - entry.bounds.min[k]) * (bounds.max[k] - bounds.min[k])) / oldSpan
      ).toFixed(5);
    };
    const colliders = entry.colliders?.map((c) =>
      c.bounds
        ? Object.freeze({
            ...c,
            bounds: Object.freeze({
              min: Object.freeze({
                x: scaleAxis(c.bounds.min.x, 'x'),
                y: scaleAxis(c.bounds.min.y, 'y'),
                z: scaleAxis(c.bounds.min.z, 'z'),
              }),
              max: Object.freeze({
                x: scaleAxis(c.bounds.max.x, 'x'),
                y: scaleAxis(c.bounds.max.y, 'y'),
                z: scaleAxis(c.bounds.max.z, 'z'),
              }),
            }),
          })
        : c
    );
    return upgrade(entry, spec.build, spec.vs, spec.span, {
      allowSubmergedBelowZero: true,
      bounds,
      ...(colliders ? { colliders: Object.freeze(colliders) } : {}),
    });
  }
  if (spec.isFw) {
    return upgrade(entry, spec.build, spec.vs, spec.span, {
      spec: spec.spec,
      facadePlan: spec.facadePlan,
      interiorMeta: spec.interiorMeta,
      ...(spec.spec?.waterBasin ? { waterBasin: spec.spec.waterBasin } : {}),
      ...(spec.waterLayout ? { waterLayout: spec.waterLayout } : {}),
    });
  }
  return upgrade(entry, spec.build, spec.vs, spec.span);
}
