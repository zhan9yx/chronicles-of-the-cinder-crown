/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 03 (Carbon-08):
 * Part 1/2 upgrade for `pack_c7_tavern_feasts_brewing_crafts` (16 items at 0.006m pitch:
 * 10 regional tavern signature hot dishes + 6 four-season artisanal brew tasting sets).
 */

import {
  drape,
  finish,
  grid,
  lathe,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const TAVERN_V3_VS = 0.006;

/**
 * Stamps a hollow oval or circular dish/bowl/pot/cup with raised wall thickness `wallT` and solid floor.
 */
function stampOvalVessel(g, cx, cz, y0, yRim, rx0, rz0, rxRim, rzRim, floorThick, wallT, outerMat, rimMat, matKey = 1) {
  const h = Math.max(1, yRim - y0);
  for (let y = y0; y <= yRim; y += 1) {
    const t = (y - y0) / h;
    const rx = rx0 + (rxRim - rx0) * t;
    const rz = rz0 + (rzRim - rz0) * t;
    const m = y >= yRim - 1 ? rimMat : outerMat;
    g.ellipsoid(cx, y, cz, rx, 0.55, rz, m, matKey);
    if (y >= y0 + floorThick) {
      const irx = Math.max(1, rx - wallT);
      const irz = Math.max(1, rz - wallT);
      for (let dz = -Math.ceil(irz); dz <= Math.ceil(irz); dz += 1) {
        for (let dx = -Math.ceil(irx); dx <= Math.ceil(irx); dx += 1) {
          if ((dx * dx) / (irx * irx) + (dz * dz) / (irz * irz) <= 1) {
            g.clear(Math.round(cx + dx), y, Math.round(cz + dz));
          }
        }
      }
    }
  }
}

/**
 * Fills an oval food/liquid bed inside a hollow vessel from `y0` to `y1`.
 */
function stampOvalBed(g, cx, cz, y0, y1, rx, rz, mat, matKey = 1) {
  for (let y = y0; y <= y1; y += 1) {
    const taper = 1 - Math.max(0, y - y0 - 1) * 0.025;
    g.ellipsoid(cx, y, cz, rx * taper, 0.55, rz * taper, mat, matKey);
  }
}

/**
 * Sweeps a continuous organic volume along control points `[x, y, z, rx, ry, rz]`.
 */
function sweepVolume(g, samples, mat, matKey = 1) {
  for (let i = 0; i < samples.length - 1; i += 1) {
    const a = samples[i];
    const b = samples[i + 1];
    const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.5));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        a[3] + (b[3] - a[3]) * t,
        a[4] + (b[4] - a[4]) * t,
        a[5] + (b[5] - a[5]) * t,
        mat,
        matKey
      );
    }
  }
}

/**
 * Supercovered standing citrus wedge grounded cleanly onto `yBase`.
 */
function stampCitrusWedge(g, cx, yBase, cz, angle, rindMat, pithMat, pulpMat) {
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  for (let dy = 0; dy <= 4; dy += 1) {
    const halfLen = Math.max(1, 4 - Math.floor(dy * 0.7));
    const col = dy === 0 ? rindMat : dy === 1 ? pithMat : pulpMat;
    strand(
      g,
      [
        [cx - ca * halfLen, yBase + dy, cz - sa * halfLen],
        [cx + ca * halfLen, yBase + dy, cz + sa * halfLen],
      ],
      col,
      dy <= 1 ? 1.2 : 0.8
    );
  }
}

// ============================================================================
// 1. c7_tav_red_wine_braised_brisket (红酒炖牛腩)
// ============================================================================
export function buildRedWineBraisedBrisket(id, ctx = {}) {
  const g = grid(70, 32, 56, TAVERN_V3_VS);
  const walnut = paint('timber', 0x4d311e);
  const enamelRed = paint('glaze', 0x8a1f28);
  const castIron = paint('metal', 0x2a2d34);
  const brass = paint('metal', 0xdba844);
  const wineJus = paint('glaze', 0x5c1420);
  const wineGloss = paint('glaze', 0x7d1d2d);
  const brisketDark = paint('glaze', 0x5e2b18);
  const brisketLean = paint('glaze', 0x994926);
  const brisketFat = paint('glaze', 0xf0dfc5);
  const carrot = paint('glaze', 0xe36b24);
  const pearlOnion = paint('glaze', 0xf2ead7);
  const ryeCrust = paint('timber', 0x663e23);
  const ryeCrumb = paint('thatch', 0x9c6e46);
  const thyme = paint('silk', 0x46853e);

  // Slatted walnut pot trivet
  g.box(12, 0, 13, 57, 2, 43, walnut);

  // Oval enameled crimson cast-iron Dutch oven with matte black iron rim & twin loop handles
  stampOvalVessel(g, 35, 29, 2, 16, 19, 14, 23, 17, 3, 2.4, enamelRed, castIron, 'enamel_iron');
  for (const s of [-1, 1]) {
    const X = (d) => 35 + s * d;
    strand(
      g,
      [[X(22), 13, 25], [X(28), 15, 25], [X(29), 15, 29], [X(28), 15, 33], [X(22), 13, 33]],
      castIron,
      1.1,
      'enamel_iron'
    );
  }
  // Tilted enameled iron lid resting against rear rim with turned brass knob (y -> 29)
  for (let i = 0; i <= 12; i += 1) {
    const ly = 15 + i;
    const lz = 13 - Math.floor(i * 0.45);
    const hw = Math.max(4, Math.round(16 * Math.sqrt(Math.max(0.08, 1 - (i / 13) * (i / 13)))));
    g.box(35 - hw, ly, lz, 35 + hw, ly + 1, lz + 2, i === 0 ? castIron : enamelRed, 'enamel_iron');
  }
  lathe(g, 35, 8, [[24, 1.5], [27, 2.8], [28, 2.0]], brass, 'enamel_iron');

  // Velvety burgundy red-wine reduction
  stampOvalBed(g, 35, 29, 5, 13, 20, 14, wineJus);
  g.ellipsoid(35, 13, 29, 16, 0.8, 11, wineGloss);

  // Four thick layered beef brisket blocks showing lean-fat-lean marbling + rye bread dipping slice
  const cuts = [[25, 26], [35, 24], [43, 28], [31, 34]];
  for (const [bx, bz] of cuts) {
    g.box(bx - 4, 12, bz - 3, bx + 4, 15, bz + 3, brisketDark);
    g.box(bx - 4, 16, bz - 3, bx + 4, 17, bz + 3, brisketFat);
    g.box(bx - 3, 18, bz - 3, bx + 3, 20, bz + 2, brisketLean);
  }
  // Glazed carrots, pearl onions, thyme sprigs & dark rye bread slice leaning on front-right rim
  for (const [cx, cz] of [[21, 31], [45, 23], [39, 36]]) {
    g.ellipsoid(cx, 15, cz, 2.5, 2.0, 2.2, carrot);
  }
  for (const [ox, oz] of [[27, 36], [40, 32], [29, 21]]) {
    g.ellipsoid(ox, 15, oz, 2.2, 2.2, 2.2, pearlOnion);
  }
  sweepVolume(g, [[44, 14, 34, 3.5, 1.6, 2.8], [50, 19, 39, 3.8, 1.6, 3.0]], ryeCrumb);
  strand(g, [[47, 20, 36], [53, 20, 41]], ryeCrust, 1.0);
  strand(g, [[28, 20, 25], [36, 21, 27], [42, 20, 29]], thyme, 0.9);

  return finish(id, g, ctx);
}

// ============================================================================
// 2. c7_tav_crispy_roast_suckling_pig (脆皮烤乳猪)
// ============================================================================
export function buildCrispyRoastSucklingPig(id, ctx = {}) {
  const g = grid(78, 28, 54, TAVERN_V3_VS);
  const oakBoard = paint('timber', 0x8c5e38);
  const walnutRim = paint('timber', 0x54361e);
  const brass = paint('metal', 0xd6a342);
  const pineHerb = paint('silk', 0x387538);
  const cracklingRed = paint('glaze', 0xa83b19);
  const cracklingGold = paint('glaze', 0xdf8226);
  const roastPork = paint('glaze', 0xe0a894);
  const porkBone = paint('endgrain', 0xf5eedc);
  const redApple = paint('glaze', 0xd42424);
  const clayCup = paint('ashlar', 0x7a422b);
  const maltSauce = paint('glaze', 0x632512);

  // Footed carved oak banquet trencher with recessed juice groove & brass end handles
  g.box(14, 0, 12, 22, 2, 42, walnutRim);
  g.box(56, 0, 12, 64, 2, 42, walnutRim);
  stampOvalVessel(g, 39, 27, 2, 6, 33, 19, 35, 21, 2, 2.6, oakBoard, walnutRim);
  for (const s of [-1, 1]) {
    g.box(39 + s * 35 - 1, 4, 22, 39 + s * 35 + 1, 7, 32, brass, 'brass_trim');
  }
  stampOvalBed(g, 39, 27, 4, 6, 30, 16, pineHerb);

  // Whole crispy suckling pig: head (left), plump scored torso, haunches & curled tail (right)
  sweepVolume(
    g,
    [
      [19, 10, 26, 4.5, 4.2, 4.5],
      [28, 13, 26, 7.5, 6.8, 7.2],
      [40, 14, 26, 8.2, 7.2, 7.6],
      [51, 13, 26, 7.2, 6.5, 7.0],
    ],
    cracklingRed
  );
  // Blistered golden-amber crackling spine ridge & diamond score lines
  sweepVolume(
    g,
    [
      [27, 18, 26, 5.2, 2.8, 4.8],
      [39, 19, 26, 6.5, 3.0, 5.2],
      [49, 18, 26, 5.0, 2.6, 4.6],
    ],
    cracklingGold
  );
  // Sculpted snout, bright red orchard apple in mouth, upright crispy ears & curled tail (y -> 25)
  g.ellipsoid(14, 9, 26, 3.0, 2.6, 2.8, cracklingGold);
  g.ellipsoid(11, 8, 26, 2.8, 2.8, 2.8, redApple);
  for (const s of [-1, 1]) {
    strand(g, [[20, 14, 26 + s * 3], [18, 20, 26 + s * 5]], cracklingRed, 1.4);
    // Tucked roasted trotters front & rear
    strand(g, [[25, 8, 26 + s * 6], [20, 6, 26 + s * 8]], cracklingGold, 1.6);
    strand(g, [[51, 8, 26 + s * 6], [56, 6, 26 + s * 8]], cracklingGold, 1.6);
  }
  strand(g, [[57, 14, 26], [61, 19, 25], [59, 23, 27]], cracklingRed, 1.2);

  // Carved saddle cutaway revealing rosy pork loin & ivory rib tips
  g.box(34, 10, 31, 44, 17, 34, roastPork);
  for (let r = 0; r < 3; r += 1) {
    g.box(36 + r * 3, 9, 33, 37 + r * 3, 13, 35, porkBone);
  }

  // Citrus wedges, baby red apples & malt-glaze dipping bowl on front-right platter corner
  stampCitrusWedge(g, 24, 6, 36, 0.3, 0xf2c935, 0xfff7d6, 0xffe04a);
  g.ellipsoid(49, 8, 16, 2.8, 2.8, 2.8, redApple);
  stampOvalVessel(g, 60, 35, 5, 11, 4.2, 4.2, 5.0, 5.0, 2, 1.3, clayCup, clayCup);
  g.ellipsoid(60, 9, 35, 3.6, 1.0, 3.6, maltSauce);

  return finish(id, g, ctx);
}

// ============================================================================
// 3. c7_tav_cream_braised_clams (奶油烩蛤蜊)
// ============================================================================
export function buildCreamBraisedClams(id, ctx = {}) {
  const g = grid(68, 28, 56, TAVERN_V3_VS);
  const slatePad = paint('tile', 0x3b414a);
  const redCopper = paint('metal', 0xc25b2e);
  const brass = paint('metal', 0xe0ad46);
  const creamBroth = paint('glaze', 0xf5ebd2);
  const butterDrop = paint('glaze', 0xfce068);
  const shellCream = paint('scale', 0xe8dfd0);
  const shellViolet = paint('scale', 0x8b7d8f);
  const clamMeat = paint('glaze', 0xeb7842);
  const crustGold = paint('timber', 0xc7832c);
  const crumbSoft = paint('thatch', 0xf5e7c4);
  const parsley = paint('silk', 0x458f42);

  // Beveled dark slate heat pad + hammered copper shallow clam rondeau with brass loop handles
  stampOvalBed(g, 33, 28, 0, 2, 23, 20, slatePad);
  stampOvalVessel(g, 33, 28, 2, 12, 19, 17, 24, 21, 2, 2.2, redCopper, brass, 'copper_pan');
  for (const s of [-1, 1]) {
    const X = (d) => 33 + s * d;
    strand(
      g,
      [[X(23), 10, 23], [X(29), 14, 23], [X(30), 14, 28], [X(29), 14, 33], [X(23), 10, 33]],
      brass,
      1.1,
      'copper_pan'
    );
  }

  // White-wine garlic cream broth with melted herb-butter pools
  stampOvalBed(g, 33, 28, 4, 9, 21, 18, creamBroth);
  for (const [bx, bz] of [[26, 25], [37, 32], [32, 22]]) {
    g.ellipsoid(bx, 9, bz, 3.5, 0.8, 3.0, butterDrop);
  }

  // Eight open hinged bivalve clams with variegated ribbed shells & plump coral clam meat
  const clams = [
    [22, 22, 0.2], [32, 20, -0.4], [41, 22, 0.6], [20, 30, -0.3],
    [30, 29, 0.5], [39, 30, -0.2], [25, 36, 0.4], [35, 37, -0.5],
  ];
  for (const [idx, [cx, cz, ang]] of clams.entries()) {
    const shellMat = idx % 2 === 0 ? shellCream : shellViolet;
    const dx = Math.cos(ang) * 2.5;
    const dz = Math.sin(ang) * 2.5;
    // Lower shell seated in cream + angled upper valve opening to y=17..19
    g.ellipsoid(cx, 10, cz, 4.0, 1.5, 3.2, shellMat);
    for (let h = 0; h <= 6; h += 1) {
      g.ellipsoid(cx - dx * (h * 0.22), 10 + h, cz - dz * (h * 0.22), 3.6 - h * 0.25, 1.0, 2.8 - h * 0.18, shellMat);
    }
    g.ellipsoid(cx + dx * 0.3, 11.5, cz + dz * 0.3, 2.2, 1.8, 1.8, clamMeat);
  }

  // Two thick bias-cut toasted sourdough baguette slices dipping into broth & leaning over right rim (y -> 24)
  for (let b = 0; b < 2; b += 1) {
    const zOff = 24 + b * 7;
    sweepVolume(
      g,
      [
        [42, 10, zOff, 3.5, 1.8, 2.8],
        [48, 16, zOff, 3.8, 1.8, 3.0],
        [54, 22 - b * 2, zOff, 3.4, 1.6, 2.6],
      ],
      crumbSoft
    );
    strand(g, [[42, 11, zOff - 3], [54, 23 - b * 2, zOff - 3]], crustGold, 0.9);
  }

  // Chopped flat-leaf parsley & lemon wedge
  for (const [px, pz] of [[28, 26], [34, 27], [31, 33], [38, 26]]) {
    g.ellipsoid(px, 10, pz, 1.3, 1.0, 1.3, parsley);
  }
  stampCitrusWedge(g, 24, 9, 28, 0.1, 0xf2cb30, 0xfff8d9, 0xffe14a);

  return finish(id, g, ctx);
}

// ============================================================================
// 4. c7_tav_chargrilled_lamb_leg_chop (炭烤羊腿排)
// ============================================================================
export function buildChargrilledLambLegChop(id, ctx = {}) {
  const g = grid(70, 26, 50, TAVERN_V3_VS);
  const beechWood = paint('timber', 0x996b3f);
  const blackSlate = paint('ashlar', 0x2c313a);
  const charCrust = paint('timber', 0x452012);
  const lambBark = paint('glaze', 0x8c3c1e);
  const lambRosy = paint('glaze', 0xd95f62);
  const fatTrim = paint('glaze', 0xf2e4cf);
  const shankBone = paint('endgrain', 0xf5efe0);
  const herbButter = paint('glaze', 0xf7dc63);
  const rosemary = paint('silk', 0x3e823b);
  const mintSauce = paint('glaze', 0x4da653);
  const porcelain = paint('glaze', 0xf0f2f5);
  const tomato = paint('glaze', 0xd62d24);

  // Beechwood underliner + beveled black-slate grill slab
  g.box(8, 0, 8, 61, 2, 41, beechWood);
  g.box(10, 2, 10, 59, 5, 39, blackSlate);
  g.clearBox(13, 4, 13, 56, 6, 36);

  // Thick bone-in chargrilled lamb leg steak with rosy carved cross-section & frenched shank bone (y -> 22)
  sweepVolume(
    g,
    [
      [25, 8, 24, 8.5, 4.2, 8.5],
      [35, 9, 24, 9.5, 4.6, 9.0],
      [43, 8, 25, 7.0, 4.0, 7.2],
    ],
    lambBark
  );
  // Crisp creamy fat cap along rear curve & juicy rosy medium-rare front face
  sweepVolume(g, [[25, 8, 17, 7.5, 3.2, 2.2], [37, 8, 17, 8.0, 3.4, 2.2]], fatTrim);
  g.ellipsoid(34, 9, 26, 7.8, 3.8, 6.8, lambRosy);
  // Diamond charcoal sear bars across top
  for (let k = -2; k <= 2; k += 1) {
    strand(g, [[26 + k * 3, 13, 19], [38 + k * 3, 13, 30]], charCrust, 0.7);
    strand(g, [[26 + k * 3, 13, 30], [38 + k * 3, 13, 19]], charCrust, 0.7);
  }
  // Protruding frenched ivory leg shank bone angling left-upward (y -> 22)
  strand(g, [[23, 10, 24], [11, 19, 23]], shankBone, 2.1);
  g.ellipsoid(10, 20, 21, 2.4, 2.4, 2.2, shankBone);
  g.ellipsoid(10, 20, 25, 2.4, 2.4, 2.2, shankBone);

  // Melting herb-butter coin, charred rosemary branch, halved roasted garlic & mint-sauce dish
  lathe(g, 34, 24, [[13, 3.6], [15, 3.2]], herbButter);
  strand(g, [[27, 15, 23], [36, 16, 25], [44, 14, 27]], rosemary, 0.9);
  g.ellipsoid(48, 7, 18, 3.8, 3.2, 3.8, fatTrim);
  g.ellipsoid(20, 7, 32, 2.8, 2.8, 2.8, tomato);
  stampOvalVessel(g, 50, 30, 4, 10, 4.2, 4.2, 5.2, 5.2, 1, 1.3, porcelain, porcelain);
  g.ellipsoid(50, 8, 30, 3.8, 1.0, 3.8, mintSauce);

  return finish(id, g, ctx);
}

// ============================================================================
// 5. c7_tav_herb_seared_fish_fillet (香草煎鱼柳)
// ============================================================================
export function buildHerbSearedFishFillet(id, ctx = {}) {
  const g = grid(70, 26, 48, TAVERN_V3_VS);
  const celadonGlaze = paint('glaze', 0x9abdb0);
  const celadonRim = paint('glaze', 0x678f80);
  const beurreBlanc = paint('glaze', 0xf5ebd0);
  const herbOil = paint('glaze', 0x73b856);
  const fishFlake = paint('glaze', 0xfaf7f0);
  const fishShade = paint('glaze', 0xe3ddd1);
  const crispSkin = paint('glaze', 0xde8f28);
  const skinScore = paint('timber', 0x8c4a19);
  const asparagus = paint('silk', 0x458c3b);
  const tomato = paint('glaze', 0xd93026);
  const dill = paint('silk', 0x3b7d40);

  // Footed celadon crackle-glaze oval porcelain platter
  stampOvalVessel(g, 35, 24, 0, 6, 26, 16, 32, 20, 2, 2.6, celadonGlaze, celadonRim);
  stampOvalBed(g, 35, 24, 2, 4, 27, 16, beurreBlanc);
  for (const [ox, oz] of [[20, 26], [49, 21], [38, 33]]) {
    g.ellipsoid(ox, 4.5, oz, 2.2, 0.6, 2.2, herbOil);
  }

  // Green asparagus raft underlying the stacked whitefish fillets
  for (let k = 0; k < 4; k += 1) {
    strand(g, [[19, 5, 19 + k * 3], [51, 6, 22 + k * 3]], asparagus, 1.1);
  }

  // Lower seared whitefish fillet + upper cross-stacked fillet (rising to y = 21) with crispy golden skin
  sweepVolume(g, [[22, 8, 26, 5.0, 2.8, 5.5], [38, 9, 22, 5.2, 3.0, 5.8]], fishFlake);
  sweepVolume(g, [[22, 11, 26, 4.6, 1.2, 5.0], [38, 12, 22, 4.8, 1.2, 5.2]], crispSkin);

  sweepVolume(g, [[29, 13, 20, 4.8, 2.8, 5.2], [44, 16, 28, 5.0, 3.0, 5.5]], fishShade);
  sweepVolume(g, [[29, 15, 20, 4.6, 2.4, 5.0], [44, 18, 28, 4.8, 2.4, 5.2]], fishFlake);
  sweepVolume(g, [[29, 18, 20, 4.3, 1.2, 4.6], [44, 20, 28, 4.5, 1.2, 4.8]], crispSkin);
  for (let s = 0; s < 3; s += 1) {
    strand(g, [[32 + s * 4, 19 + Math.floor(s * 0.5), 20 + s * 2], [34 + s * 4, 20 + Math.floor(s * 0.5), 27 + s * 2]], skinScore, 0.6);
  }

  // Standing lemon wedge, blistered cherry tomatoes & dill crest (y -> 23)
  stampCitrusWedge(g, 21, 5, 31, -0.3, 0xf2c930, 0xfff8d9, 0xffe14a);
  g.ellipsoid(49, 7, 18, 2.8, 2.8, 2.8, tomato);
  g.ellipsoid(53, 7, 23, 2.5, 2.5, 2.5, tomato);
  strand(g, [[35, 20, 24], [39, 23, 25], [43, 22, 27]], dill, 0.9);

  return finish(id, g, ctx);
}

// ============================================================================
// 6. c7_tav_claypot_braised_wild_hare (砂锅焖野兔)
// ============================================================================
export function buildClaypotBraisedWildHare(id, ctx = {}) {
  const g = grid(64, 34, 56, TAVERN_V3_VS);
  const strawRing = paint('thatch', 0xc79e5c);
  const clayBody = paint('ashlar', 0x783d27);
  const clayGlaze = paint('glaze', 0x9e5033);
  const darkIron = paint('metal', 0x2d3038);
  const hareGravy = paint('glaze', 0x5e2814);
  const hareMeat = paint('glaze', 0xa34d24);
  const hareBone = paint('endgrain', 0xf5eedc);
  const porciniCap = paint('glaze', 0x6b452b);
  const porciniStem = paint('endgrain', 0xebe0c8);
  const chestnut = paint('glaze', 0x854921);
  const redChili = paint('glaze', 0xd6281e);
  const scallion = paint('silk', 0x469142);
  const porcelain = paint('glaze', 0xf2f0eb);

  // Braided straw insulating ring coaster
  stampOvalVessel(g, 32, 29, 0, 4, 18, 18, 20, 20, 2, 3.5, strawRing, strawRing);

  // Bulbous hunter's coarse-glazed claypot with constricted neck, twin lugs & tilted rear clay lid (y -> 32)
  lathe(g, 32, 29, [[2, 15], [8, 20], [14, 20.5], [17, 18], [19, 19.5]], clayBody);
  for (let y = 5; y <= 19; y += 1) {
    const ir = y >= 17 ? 15.8 : 17.5;
    for (let dz = -18; dz <= 18; dz += 1) {
      for (let dx = -18; dx <= 18; dx += 1) {
        if (dx * dx + dz * dz <= ir * ir) g.clear(32 + dx, y, 29 + dz);
      }
    }
  }
  lathe(g, 32, 29, [[18, 19.5], [19, 19.8]], clayGlaze);
  for (const s of [-1, 1]) {
    const X = (d) => 32 + s * d;
    strand(g, [[X(19), 13, 25], [X(24), 16, 25], [X(24), 16, 33], [X(19), 13, 33]], darkIron, 1.2, 'iron_lug');
  }
  // Propped earthen lid leaning at rear (-Z)
  for (let i = 0; i <= 12; i += 1) {
    const hw = Math.max(3, Math.round(14 * Math.sqrt(Math.max(0.08, 1 - (i / 13) * (i / 13)))));
    g.box(32 - hw, 18 + i, 12 - Math.floor(i * 0.35), 32 + hw, 19 + i, 14 - Math.floor(i * 0.35), clayGlaze);
  }
  g.ellipsoid(32, 27, 8, 2.5, 2.5, 2.5, porcelain);

  // Rich yellow-wine game gravy + braised hare hindquarter chunks, forest porcini mushrooms & chestnuts
  stampOvalBed(g, 32, 29, 5, 16, 17, 17, hareGravy);
  sweepVolume(g, [[23, 17, 27, 4.2, 3.2, 3.8], [30, 19, 25, 4.8, 3.6, 4.2]], hareMeat);
  strand(g, [[22, 18, 27], [17, 21, 26]], hareBone, 1.4);
  g.ellipsoid(39, 18, 31, 4.6, 3.2, 4.0, hareMeat);

  // Two sculpted forest porcini mushrooms (stems + rounded brown caps) & sweet chestnuts
  for (const [mx, mz] of [[27, 34], [36, 23]]) {
    lathe(g, mx, mz, [[16, 2.0], [19, 1.8]], porciniStem);
    g.ellipsoid(mx, 20.5, mz, 3.6, 2.0, 3.6, porciniCap);
  }
  for (const [cx, cz] of [[41, 26], [33, 36], [24, 22]]) {
    g.ellipsoid(cx, 17.5, cz, 2.5, 2.2, 2.4, chestnut);
  }
  strand(g, [[29, 19, 29], [35, 21, 31], [39, 20, 29]], redChili, 1.0);
  g.ellipsoid(32, 20, 28, 1.5, 1.0, 1.5, scallion);

  // Ceramic soup spoon dipping into front-right of claypot
  g.ellipsoid(38, 17, 35, 3.2, 1.5, 3.2, porcelain);
  strand(g, [[40, 18, 37], [48, 24, 45]], porcelain, 1.1);

  return finish(id, g, ctx);
}

// ============================================================================
// 7. c7_tav_peppered_fried_river_shrimp (椒盐炸河虾)
// ============================================================================
export function buildPepperedFriedRiverShrimp(id, ctx = {}) {
  const g = grid(66, 28, 56, TAVERN_V3_VS);
  const greenBamboo = paint('thatch', 0x6d8c49);
  const tanBamboo = paint('thatch', 0xc7a05e);
  const bambooRim = paint('timber', 0x8f6b36);
  const parchment = paint('silk', 0xf2ead7);
  const shrimpGold = paint('glaze', 0xeb8434);
  const shrimpCoral = paint('glaze', 0xd94826);
  const garlicCrisp = paint('thatch', 0xf2d279);
  const chiliRed = paint('glaze', 0xde2620);
  const scallion = paint('silk', 0x459442);
  const porcelain = paint('glaze', 0xedf0f2);
  const pepperSalt = paint('ashlar', 0xb8afa2);

  // Woven round bamboo winnowing basket (簸箕) + crisp folded oil-absorbing parchment corner rising at rear (y -> 25)
  stampOvalVessel(g, 31, 28, 0, 8, 21, 20, 25, 23, 2, 2.2, tanBamboo, bambooRim);
  lathe(g, 31, 28, [[4, 23.2], [5, 23.6]], greenBamboo);
  stampOvalBed(g, 31, 28, 2, 5, 21, 19, parchment);
  drape(g, 16, 14, (u, v) => [21 + u, 5 + Math.floor(v * 1.3), 14 - Math.floor(v * 0.45)], parchment);

  // Heap of 10 individually sculpted C-curled crispy golden-coral river shrimp!
  const placements = [
    [22, 7, 25, 0.2], [31, 7, 22, 1.4], [39, 7, 26, 2.5], [24, 7, 33, -0.8], [35, 7, 34, 0.9],
    [26, 11, 28, 1.9], [35, 11, 28, -1.2], [30, 11, 33, 0.4],
    [29, 15, 27, 0.7], [33, 16, 30, -0.5],
  ];
  for (const [idx, [sx, sy, sz, rot]] of placements.entries()) {
    const col = idx % 2 === 0 ? shrimpCoral : shrimpGold;
    const pts = [];
    for (let j = 0; j <= 5; j += 1) {
      const a = rot + j * 0.42;
      const r = 3.8 - j * 0.25;
      const rad = 2.4 - j * 0.24;
      pts.push([sx + Math.cos(a) * r, sy + Math.sin(j * 0.5) * 1.5, sz + Math.sin(a) * r, rad, rad * 0.9, rad]);
    }
    sweepVolume(g, pts, col);
  }

  // Tossed red/green chili rings, golden crispy garlic & side porcelain pepper-salt saucer grounded on bamboo tray extension
  for (const [gx, gy, gz, m] of [
    [25, 13, 24, chiliRed], [36, 13, 31, scallion], [31, 18, 28, chiliRed],
    [28, 12, 33, garlicCrisp], [34, 11, 25, garlicCrisp], [32, 17, 30, scallion],
  ]) {
    g.ellipsoid(gx, gy, gz, 1.5, 1.1, 1.5, m);
  }
  g.box(51, 0, 22, 62, 2, 34, bambooRim);
  stampOvalVessel(g, 56, 28, 2, 6, 4.5, 4.5, 5.5, 5.5, 1, 1.3, porcelain, porcelain);
  g.ellipsoid(56, 4.5, 28, 3.8, 1.0, 3.8, pepperSalt);

  return finish(id, g, ctx);
}

// ============================================================================
// 8. c7_tav_sauerkraut_smoked_sausage_pot (酸菜炖熏肠)
// ============================================================================
export function buildSauerkrautSmokedSausagePot(id, ctx = {}) {
  const g = grid(70, 32, 56, TAVERN_V3_VS);
  const oakBoard = paint('timber', 0x7d5330);
  const castIron = paint('metal', 0x292d35);
  const krautGold = paint('thatch', 0xe6cf87);
  const sausageRed = paint('glaze', 0x962e24);
  const porkSkin = paint('glaze', 0xa84f22);
  const porkRosy = paint('glaze', 0xd96c6c);
  const hockBone = paint('endgrain', 0xf5efe0);
  const potato = paint('glaze', 0xebb84b);
  const crockClay = paint('glaze', 0xd6ccb8);
  const dijonMustard = paint('glaze', 0xe6b82e);
  const juniper = paint('silk', 0x3b6e3c);

  // Extended oak tavern board holding both the cast-iron stew pot & Dijon mustard crock
  g.box(10, 0, 12, 62, 2, 44, oakBoard);
  stampOvalVessel(g, 31, 28, 2, 14, 18, 17, 21, 20, 2, 2.2, castIron, castIron, 'cast_iron');
  for (const s of [-1, 1]) {
    const X = (d) => 31 + s * d;
    strand(g, [[X(20), 11, 24], [X(25), 14, 24], [X(25), 14, 32], [X(20), 11, 32]], castIron, 1.1, 'cast_iron');
  }

  // Shredded golden cellar sauerkraut bed
  stampOvalBed(g, 31, 28, 4, 12, 18.5, 17.5, krautGold);

  // Coiled spiral of smoked country pork sausage (front-left)
  const coilPts = [];
  for (let i = 0; i <= 16; i += 1) {
    const a = i * 0.52;
    const r = 2.0 + i * 0.52;
    coilPts.push([26 + Math.cos(a) * r, 14, 30 + Math.sin(a) * r * 0.85, 2.3, 2.1, 2.3]);
  }
  sweepVolume(g, coilPts, sausageRed);

  // Hearty scored roasted pork knuckle / hock (咸猪肘) on rear-right with upright ivory hock bone (y -> 29)!
  g.ellipsoid(37, 16, 23, 6.8, 5.2, 5.8, porkSkin);
  g.ellipsoid(35, 16, 26, 4.8, 4.0, 3.5, porkRosy);
  strand(g, [[38, 19, 22], [40, 28, 20]], hockBone, 2.0);
  g.ellipsoid(40, 29, 19, 2.4, 2.0, 2.4, hockBone);

  // Boiled baby potatoes, juniper herbs & side stoneware Dijon mustard pot with wooden paddle
  g.ellipsoid(21, 14, 22, 3.2, 2.5, 2.8, potato);
  g.ellipsoid(42, 14, 33, 3.0, 2.4, 2.8, potato);
  g.ellipsoid(31, 16, 28, 1.6, 1.0, 1.6, juniper);

  stampOvalVessel(g, 56, 33, 2, 10, 4.5, 4.5, 5.2, 5.2, 2, 1.3, crockClay, crockClay);
  g.ellipsoid(56, 9, 33, 3.8, 1.2, 3.8, dijonMustard);
  strand(g, [[56, 9, 33], [60, 16, 36]], oakBoard, 0.9);

  return finish(id, g, ctx);
}

// ============================================================================
// 9. c7_tav_mushroom_stuffed_chicken_wings (蘑菇酿鸡翅)
// ============================================================================
export function buildMushroomStuffedChickenWings(id, ctx = {}) {
  const g = grid(74, 24, 48, TAVERN_V3_VS);
  const walnutTray = paint('timber', 0x593922);
  const oakInlay = paint('timber', 0x8a5d38);
  const brass = paint('metal', 0xdba948);
  const parchment = paint('silk', 0xf2ead8);
  const wingGlaze = paint('glaze', 0xb85921);
  const wingHoney = paint('glaze', 0xe68b2e);
  const wingTip = paint('glaze', 0x783115);
  const mushroomFill = paint('thatch', 0x6b4932);
  const wingBone = paint('endgrain', 0xf5efe0);
  const arugula = paint('silk', 0x43873b);
  const sesame = paint('glaze', 0xf7e7be);
  const clayCup = paint('ashlar', 0x85442b);
  const sweetSoy = paint('glaze', 0x3d1c0e);

  // Long carved walnut serving tray with brass end grips & parchment sheet
  g.box(6, 0, 8, 67, 4, 39, walnutTray);
  g.clearBox(9, 2, 11, 64, 5, 36);
  g.box(9, 2, 11, 64, 2, 36, oakInlay);
  for (const x of [4, 68]) {
    g.box(x, 2, 19, x + 1, 6, 28, brass, 'brass_trim');
  }
  g.box(12, 3, 14, 50, 3, 33, parchment);

  // Wild arugula herb bed + 4 plump bulging deboned stuffed chicken wings (3rd wing sliced open revealing mushroom duxelles!)
  drape(g, 32, 12, (u, v) => [14 + u, 4, 17 + v], arugula);
  for (let w = 0; w < 4; w += 1) {
    const wx = 17 + w * 9;
    if (w === 2) {
      // Halved on the bias to showcase the rich matsutake/boletus stuffing!
      g.ellipsoid(wx, 8, 21, 3.8, 3.6, 5.2, wingGlaze);
      g.box(wx - 3, 6, 23, wx + 3, 11, 26, mushroomFill);
      g.ellipsoid(wx + 1, 7, 29, 3.4, 3.0, 3.8, wingHoney);
    } else {
      sweepVolume(
        g,
        [
          [wx - 1, 7, 18, 3.2, 3.0, 3.2],
          [wx, 9, 24, 4.2, 4.0, 5.0],
          [wx + 1, 8, 30, 2.6, 2.4, 3.2],
        ],
        w % 2 === 0 ? wingGlaze : wingHoney
      );
      // Tapered crispy wing-tip pointing up at the front (y -> 16)
      strand(g, [[wx + 1, 8, 31], [wx + 3, 15, 34]], wingTip, 1.3);
    }
    strand(g, [[wx - 1, 7, 16], [wx - 2, 9, 13]], wingBone, 1.0);
    g.set(wx, 12, 23, sesame(wx, 12, 23));
  }

  // Glazed terracotta sweet-soy dipping bowl with wooden pick & standing citrus wedge (y -> 21)
  stampOvalVessel(g, 57, 21, 3, 10, 4.5, 4.5, 5.5, 5.5, 2, 1.3, clayCup, clayCup);
  g.ellipsoid(57, 8, 21, 3.8, 1.0, 3.8, sweetSoy);
  strand(g, [[57, 8, 21], [62, 20, 17]], oakInlay, 0.8);
  stampCitrusWedge(g, 56, 3, 32, 0.4, 0xf2c930, 0xfff8d9, 0xffe14a);

  return finish(id, g, ctx);
}

// ============================================================================
// 10. c7_tav_sizzling_ironplate_venison (铁板炙鹿排)
// ============================================================================
export function buildSizzlingIronplateVenison(id, ctx = {}) {
  const g = grid(72, 26, 50, TAVERN_V3_VS);
  const oakCradle = paint('timber', 0x784d2c);
  const castIron = paint('metal', 0x272b33);
  const steel = paint('metal', 0xc8d3de);
  const onionBed = paint('glaze', 0xeddcb8);
  const venisonCrust = paint('timber', 0x4a2015);
  const venisonRuby = paint('glaze', 0xb8252d);
  const berrySauce = paint('glaze', 0x4b153b);
  const blackberry = paint('glaze', 0x291733);
  const carrot = paint('glaze', 0xe36d24);
  const parsnip = paint('glaze', 0xf0e2b6);
  const thyme = paint('silk', 0x45873e);

  // Sculpted bull-horn / oval oak insulating cradle + recessed sizzling cast-iron steak plate
  stampOvalBed(g, 36, 25, 0, 3, 31, 19, oakCradle);
  stampOvalVessel(g, 36, 25, 3, 9, 25, 15, 27, 17, 2, 2.2, castIron, castIron, 'cast_iron');
  for (const s of [-1, 1]) {
    g.box(36 + s * 27 - 1, 7, 22, 36 + s * 27 + 1, 10, 28, castIron, 'cast_iron');
  }
  stampOvalBed(g, 36, 25, 5, 7, 23, 14, onionBed);

  // Four thick shingled frontier venison loin medallions (peppercorn crust + ruby-rare center)
  for (let k = 0; k < 4; k += 1) {
    const vx = 23 + k * 7;
    const vy = 10 + (k === 1 || k === 2 ? 1 : 0);
    g.ellipsoid(vx, vy, 24, 4.6, 3.2, 6.2, venisonCrust);
    g.ellipsoid(vx + 0.8, vy + 0.6, 24, 3.6, 2.7, 5.2, venisonRuby);
  }

  // Glossy blackberry-red-wine reduction ribbon across venison crest + whole blackberries & roasted root batons
  sweepVolume(g, [[22, 13, 24, 2.0, 1.0, 2.2], [32, 14, 25, 2.4, 1.2, 2.5], [42, 13, 24, 2.0, 1.0, 2.2]], berrySauce);
  for (const [bx, by, bz] of [[27, 14, 24], [35, 15, 25], [20, 8, 30], [49, 8, 31]]) {
    g.ellipsoid(bx, by, bz, 1.8, 1.8, 1.8, blackberry);
  }
  strand(g, [[46, 8, 18], [55, 10, 21]], carrot, 1.4);
  strand(g, [[45, 8, 22], [54, 10, 25]], parsnip, 1.4);
  strand(g, [[25, 14, 22], [33, 15, 23]], thyme, 0.8);

  // Two-prong steak carving fork angled upward from right venison medallion (y -> 24)
  strand(g, [[44, 12, 23], [50, 16, 23]], steel, 0.7, 'cast_iron');
  strand(g, [[44, 12, 26], [50, 16, 26]], steel, 0.7, 'cast_iron');
  strand(g, [[50, 16, 23], [50, 16, 26]], steel, 0.8, 'cast_iron');
  strand(g, [[50, 16, 24], [61, 24, 24]], oakCradle, 1.4);

  return finish(id, g, ctx);
}

// ============================================================================
// 11. c7_tav_vernal_elderflower_brew (春酿接骨木酒)
// ============================================================================
export function buildVernalElderflowerBrew(id, ctx = {}) {
  const g = grid(60, 56, 46, TAVERN_V3_VS);
  const walnutTray = paint('timber', 0x5c3c24);
  const brass = paint('metal', 0xdba948);
  const emeraldGlass = paint('glaze', 0x56a37c);
  const clearCrystal = paint('glaze', 0xd9f2f7);
  const vernalGold = paint('glaze', 0xebf0a8);
  const corkWood = paint('thatch', 0xb88d56);
  const blossomWhite = paint('silk', 0xfaf8f0);
  const blossomStem = paint('silk', 0x468a43);
  const limeGreen = paint('glaze', 0x73c944);

  // Oval walnut presentation tray with brass rim band
  stampOvalVessel(g, 30, 23, 0, 5, 24, 16, 26, 18, 2, 2.2, walnutTray, brass);

  // Slender translucent emerald-glass bottle filled with sparkling pale-gold elderflower brew (left, y -> 53)
  lathe(
    g,
    21,
    22,
    [
      [2, 7.5], [10, 8.8], [24, 8.5], [31, 5.0], [36, 2.8], [47, 2.6], [49, 3.4],
    ],
    emeraldGlass
  );
  lathe(g, 21, 22, [[5, 7.2], [26, 7.0]], vernalGold);
  lathe(g, 21, 22, [[30, 5.4], [32, 4.6]], brass, 'brass_trim');
  lathe(g, 21, 22, [[49, 2.3], [53, 2.1]], corkWood);

  // Tall stemmed crystal champagne/brew flute filled with bubbly pale-gold elderflower liquor (right, y -> 38)
  lathe(g, 40, 23, [[2, 5.5], [5, 3.0], [9, 1.5], [17, 1.5], [20, 3.5]], clearCrystal);
  stampOvalVessel(g, 40, 23, 20, 36, 3.5, 3.5, 6.2, 6.2, 2, 1.3, clearCrystal, clearCrystal);
  lathe(g, 40, 23, [[22, 3.2], [33, 4.8]], vernalGold);
  lathe(g, 40, 23, [[33, 4.8], [34, 4.9]], blossomWhite);
  // Fresh green lime wheel perched on flute rim
  g.ellipsoid(45, 36, 23, 1.2, 3.0, 3.0, limeGreen);

  // Fresh white elderflower umbel blossom clusters & green stems on tray front
  strand(g, [[24, 2, 30], [31, 5, 31], [36, 3, 29]], blossomStem, 1.2);
  for (const [fx, fy, fz] of [[28, 5, 31], [31, 6, 32], [34, 5, 30], [30, 5, 29]]) {
    g.ellipsoid(fx, fy, fz, 2.2, 1.6, 2.2, blossomWhite);
    g.set(fx, fy + 1, fz, 0xffe359);
  }

  return finish(id, g, ctx);
}

// ============================================================================
// 12. c7_tav_iced_mint_summer_ale (夏冰薄荷麦酒)
// ============================================================================
export function buildIcedMintSummerAle(id, ctx = {}) {
  const g = grid(64, 50, 48, TAVERN_V3_VS);
  const chillSlate = paint('tile', 0x3b434d);
  const clearGlass = paint('glaze', 0xd4eef7);
  const pewter = paint('metal', 0xa6b3c2);
  const hammeredCopper = paint('metal', 0xc76b38);
  const summerAle = paint('glaze', 0xdea02c);
  const snowFoam = paint('silk', 0xfaf7ef);
  const mintLeaf = paint('silk', 0x3da653);
  const iceCube = paint('glaze', 0xe6f8ff);

  // Frosted dark-slate serving coaster with scattered cellar ice cubes
  stampOvalBed(g, 32, 24, 0, 3, 26, 18, chillSlate);
  for (const [ix, iz] of [[18, 32], [32, 34], [46, 16]]) {
    g.box(ix - 2, 3, iz - 2, ix + 2, 7, iz + 2, iceCube);
  }

  // Tall frosted glass beer pitcher (left, y -> 46) with pewter handle, amber ale & billowing white foam head
  stampOvalVessel(g, 22, 23, 3, 40, 8.5, 8.5, 10.5, 10.5, 3, 1.8, clearGlass, pewter);
  lathe(g, 22, 23, [[6, 7.2], [35, 8.6]], summerAle);
  strand(g, [[13, 14, 23], [8, 17, 23], [8, 33, 23], [13, 36, 23]], pewter, 1.4, 'metal_trim');
  g.ellipsoid(22, 41, 23, 9.8, 4.2, 9.8, snowFoam);
  g.ellipsoid(20, 44, 24, 5.5, 3.0, 5.5, snowFoam);

  // Hammered red-copper tavern mug (right, y -> 31) with brass loop handle, thick foam & peppermint sprigs
  stampOvalVessel(g, 44, 25, 3, 25, 6.8, 6.8, 7.8, 7.8, 2, 1.6, hammeredCopper, hammeredCopper, 'metal_trim');
  lathe(g, 44, 25, [[5, 5.6], [22, 6.2]], summerAle);
  strand(g, [[51, 9, 25], [56, 12, 25], [56, 21, 25], [51, 23, 25]], hammeredCopper, 1.2, 'metal_trim');
  g.ellipsoid(44, 26, 25, 7.4, 3.4, 7.4, snowFoam);

  // Fresh vibrant peppermint sprigs emerging from both foam crowns
  strand(g, [[24, 43, 23], [29, 48, 21]], mintLeaf, 1.4);
  strand(g, [[24, 43, 23], [27, 47, 27]], mintLeaf, 1.2);
  strand(g, [[45, 28, 25], [49, 33, 27]], mintLeaf, 1.3);

  return finish(id, g, ctx);
}

// ============================================================================
// 13. c7_tav_autumn_apple_golden_cider (秋熟苹果金酒)
// ============================================================================
export function buildAutumnAppleGoldenCider(id, ctx = {}) {
  const g = grid(68, 46, 50, TAVERN_V3_VS);
  const darkOak = paint('timber', 0x573820);
  const honeyOak = paint('timber', 0x9c6a38);
  const copperHoop = paint('metal', 0xc46432);
  const brass = paint('metal', 0xdea945);
  const clearGlass = paint('glaze', 0xd9eef5);
  const ciderAmber = paint('glaze', 0xe69c24);
  const appleRed = paint('glaze', 0xcf2923);
  const appleFlesh = paint('endgrain', 0xfaf0d2);
  const cinnamon = paint('timber', 0x733b1e);
  const wheatGold = paint('thatch', 0xe3ba54);

  // Oak presentation base & notched barrel-cradle trestle
  g.box(8, 0, 10, 60, 3, 40, darkOak);
  for (const z of [14, 28]) {
    g.box(14, 3, z, 36, 13, z + 3, darkOak);
  }

  // Horizontal coopered honey-oak tasting cask (x = 12..38, center y=23, z=22) bound with copper hoops & brass spigot
  for (let x = 12; x <= 38; x += 1) {
    const u = (x - 25) / 14;
    const r = 11.5 - u * u * 2.4;
    const isHoop = x === 15 || x === 21 || x === 29 || x === 35;
    g.ellipsoid(x, 23, 22, 0.7, r, r, isHoop ? copperHoop : honeyOak, isHoop ? 'copper_hoop' : 1);
  }
  lathe(g, 25, 22, [[34, 2.2], [38, 1.8]], darkOak);
  // Brass spigot projecting from front cask head (+X/+Z)
  strand(g, [[38, 20, 22], [43, 20, 22], [43, 17, 22]], brass, 1.2, 'copper_hoop');
  g.box(42, 21, 21, 44, 24, 23, brass, 'copper_hoop');

  // Bulbous crystal cider snifter glass beneath/beside spigot filled with glowing golden apple cider (y -> 27)
  lathe(g, 49, 24, [[3, 5.5], [5, 2.5], [9, 1.6], [11, 4.5]], clearGlass);
  stampOvalVessel(g, 49, 24, 11, 25, 4.5, 4.5, 7.5, 7.5, 2, 1.4, clearGlass, clearGlass);
  lathe(g, 49, 24, [[13, 4.8], [22, 6.2]], ciderAmber);

  // Whole red-gold orchard apple, fanned crisp apple slices, cinnamon sticks & autumn barley sheaf
  g.ellipsoid(20, 7, 34, 4.5, 4.2, 4.5, appleRed);
  strand(g, [[20, 11, 34], [21, 13, 35]], darkOak, 0.7);
  for (let s = 0; s < 3; s += 1) {
    g.ellipsoid(31 + s * 3, 5 + s * 0.5, 34, 2.8, 1.2, 3.5, appleFlesh);
    strand(g, [[31 + s * 3, 6, 37], [33 + s * 3, 6, 37]], appleRed, 0.7);
  }
  strand(g, [[41, 4, 33], [51, 5, 36]], cinnamon, 1.1);
  strand(g, [[13, 4, 12], [25, 42, 14]], wheatGold, 1.1);

  return finish(id, g, ctx);
}

// ============================================================================
// 14. c7_tav_winter_spiced_mulled_brew (冬暖香料热酒)
// ============================================================================
export function buildWinterSpicedMulledBrew(id, ctx = {}) {
  const g = grid(66, 46, 50, TAVERN_V3_VS);
  const darkSlate = paint('tile', 0x363b42);
  const redCopper = paint('metal', 0xc25b2d);
  const brass = paint('metal', 0xe3b146);
  const rubyGlass = paint('glaze', 0xb82e3e);
  const mulledWine = paint('glaze', 0x7d1424);
  const orangePeel = paint('glaze', 0xf28722);
  const orangePulp = paint('glaze', 0xffb838);
  const cinnamon = paint('timber', 0x6e371b);
  const starAnise = paint('timber', 0x3d1c0f);

  // Slate hearth tray
  stampOvalBed(g, 33, 25, 0, 3, 27, 19, darkSlate);

  // Pierced red-copper tabletop charcoal brazier warmer (left, y = 3..17) with glowing embers inside
  stampOvalVessel(g, 24, 24, 3, 16, 10, 10, 13, 13, 2, 2.0, redCopper, brass, 'copper_warmer');
  stampOvalBed(g, 24, 24, 5, 9, 9.5, 9.5, 0xff6e1a);
  for (let k = 0; k < 6; k += 1) {
    const a = (k * Math.PI) / 3;
    g.clearBox(
      Math.round(24 + Math.cos(a) * 11) - 1,
      10,
      Math.round(24 + Math.sin(a) * 11) - 1,
      Math.round(24 + Math.cos(a) * 11) + 1,
      13,
      Math.round(24 + Math.sin(a) * 11) + 1
    );
  }

  // Twin-handled mulled-wine copper-and-glass pot resting atop brazier (y = 15..38) + brass ladle (y -> 44)
  stampOvalVessel(g, 24, 24, 15, 35, 11, 11, 14.5, 14.5, 2, 2.0, rubyGlass, brass);
  for (const s of [-1, 1]) {
    const X = (d) => 24 + s * d;
    strand(g, [[X(14), 25, 24], [X(19), 29, 24], [X(19), 33, 24], [X(14), 34, 24]], brass, 1.1, 'copper_warmer');
  }
  stampOvalBed(g, 24, 24, 18, 32, 12.2, 12.2, mulledWine);

  // Floating sweet-orange wheels, star anise & cinnamon stick + brass ladle rising to y=43
  g.ellipsoid(21, 33, 23, 3.8, 0.9, 3.8, orangePeel);
  g.ellipsoid(21, 33.5, 23, 2.8, 0.8, 2.8, orangePulp);
  g.ellipsoid(27, 33, 27, 2.4, 0.9, 2.4, starAnise);
  strand(g, [[25, 31, 21], [29, 39, 18]], cinnamon, 1.2);
  strand(g, [[26, 31, 25], [34, 43, 31]], brass, 1.0, 'copper_warmer');

  // Companion handled mulled-wine cup on right side of slate tray (y = 3..21)
  stampOvalVessel(g, 48, 26, 3, 19, 5.8, 5.8, 7.0, 7.0, 2, 1.5, rubyGlass, brass);
  stampOvalBed(g, 48, 26, 5, 16, 5.2, 5.2, mulledWine);
  strand(g, [[54, 8, 26], [58, 11, 26], [58, 16, 26], [54, 17, 26]], brass, 1.0, 'copper_warmer');
  g.ellipsoid(48, 17, 26, 2.8, 0.8, 2.8, orangePulp);

  return finish(id, g, ctx);
}

// ============================================================================
// 15. c7_tav_oak_aged_dark_stout (橡木陈酿黑啤)
// ============================================================================
export function buildOakAgedDarkStout(id, ctx = {}) {
  const g = grid(64, 52, 48, TAVERN_V3_VS);
  const charredOak = paint('timber', 0x452c1b);
  const staveOak = paint('timber', 0x784e2f);
  const darkIron = paint('metal', 0x2a2e36);
  const brass = paint('metal', 0xd6a442);
  const stoutBlack = paint('glaze', 0x211510);
  const nitroFoam = paint('silk', 0xf5ecd8);
  const foamCream = paint('glaze', 0xe6d6b5);
  const roastMalt = paint('thatch', 0x5c3920);
  const hopGreen = paint('silk', 0x5c9642);
  const porcelain = paint('glaze', 0xebe8e1);

  // Thick dark-oak tavern coaster board
  g.box(8, 0, 9, 56, 3, 39, charredOak);

  // Tall coopered iron-hooped oak-stave stout stein (left, y = 3..42) with overflowing creamy nitro foam dome (y -> 50)
  stampOvalVessel(g, 24, 24, 3, 41, 10.5, 10.5, 12.2, 12.2, 3, 2.2, staveOak, staveOak);
  for (const hy of [8, 21, 35]) {
    lathe(g, 24, 24, [[hy, 12.0], [hy + 2, 12.3]], darkIron, 'iron_hoop');
  }
  // Forged iron & oak strap handle on left side (-X)
  strand(g, [[13, 12, 24], [7, 15, 24], [7, 32, 24], [13, 35, 24]], darkIron, 1.5, 'iron_hoop');
  lathe(g, 24, 24, [[6, 8.8], [36, 9.8]], stoutBlack);
  // Billowing creamy stout foam head + foam drip over front lip
  g.ellipsoid(24, 42, 24, 11.4, 4.8, 11.4, nitroFoam);
  g.ellipsoid(23, 46, 24, 7.5, 3.8, 7.5, foamCream);
  strand(g, [[26, 42, 35], [27, 36, 36]], nitroFoam, 1.3);

  // Ceramic saucer of roasted dark barley malt grains, green hop cones & branded oak cask bung plug with brass ring
  stampOvalVessel(g, 46, 22, 3, 8, 7.0, 7.0, 8.2, 8.2, 2, 1.5, porcelain, porcelain);
  stampOvalBed(g, 46, 22, 5, 8, 6.2, 6.2, roastMalt);
  g.ellipsoid(44, 9, 20, 2.4, 2.0, 2.4, hopGreen);
  g.ellipsoid(48, 9, 23, 2.2, 1.8, 2.2, hopGreen);

  lathe(g, 44, 34, [[3, 4.0], [8, 4.6]], charredOak);
  strand(g, [[44, 8, 34], [44, 13, 34]], brass, 1.2, 'iron_hoop');

  return finish(id, g, ctx);
}

// ============================================================================
// 16. c7_tav_brook_honey_sweet_mead (山泉蜂蜜甜酒)
// ============================================================================
export function buildBrookHoneySweetMead(id, ctx = {}) {
  const g = grid(68, 52, 50, TAVERN_V3_VS);
  const oakTray = paint('timber', 0x6b4528);
  const stoneware = paint('ashlar', 0x99795c);
  const honeyGlaze = paint('glaze', 0xeb9e1e);
  const amberMead = paint('glaze', 0xf7b934);
  const sealingWax = paint('glaze', 0xb02229);
  const oxHorn = paint('endgrain', 0xe8dec5);
  const hornTip = paint('timber', 0x453529);
  const chasedCopper = paint('metal', 0xc98536);
  const darkIron = paint('metal', 0x2d3138);
  const honeycomb = paint('thatch', 0xf2b529);
  const porcelain = paint('glaze', 0xf2f0ea);

  // Carved oak serving board
  stampOvalBed(g, 34, 25, 0, 3, 28, 19, oakTray);

  // Plump stoneware mead jug (left, y = 3..49) with dripping golden honey-glaze shoulder, rope ears & crimson wax seal
  lathe(
    g,
    21,
    23,
    [
      [3, 8.5], [12, 11.8], [24, 11.5], [32, 7.5], [38, 3.8], [44, 4.4],
    ],
    stoneware
  );
  lathe(g, 21, 23, [[25, 11.6], [33, 7.8]], honeyGlaze);
  for (let k = 0; k < 7; k += 1) {
    const a = k * 0.9;
    strand(
      g,
      [[21 + Math.cos(a) * 11.5, 25, 23 + Math.sin(a) * 11.5], [21 + Math.cos(a) * 11.8, 19 - (k % 3) * 2, 23 + Math.sin(a) * 11.8]],
      amberMead,
      1.0
    );
  }
  lathe(g, 21, 23, [[44, 4.2], [49, 3.4]], sealingWax);
  for (const s of [-1, 1]) {
    strand(g, [[21 + s * 6, 34, 23], [21 + s * 10, 38, 23], [21 + s * 4, 42, 23]], oakTray, 1.0);
  }

  // Curved ox-horn drinking cup mounted on wrought-iron cradle stand (right-rear, y -> 36) & filled with golden mead
  g.box(41, 3, 17, 44, 17, 20, darkIron, 'copper_mount');
  g.box(50, 3, 21, 53, 12, 24, darkIron, 'copper_mount');
  sweepVolume(
    g,
    [
      [55, 11, 23, 2.0, 2.0, 2.0],
      [49, 13, 22, 3.4, 3.4, 3.4],
      [43, 19, 20, 4.8, 4.8, 4.8],
      [41, 28, 19, 6.0, 5.0, 6.0],
    ],
    oxHorn
  );
  g.ellipsoid(56, 11, 23, 1.8, 1.8, 1.8, hornTip);
  stampOvalVessel(g, 41, 19, 27, 35, 5.5, 5.5, 6.8, 6.8, 2, 1.4, oxHorn, chasedCopper, 'copper_mount');
  stampOvalBed(g, 41, 19, 29, 33, 5.2, 5.2, amberMead);

  // Porcelain dish with thick golden hexagonal honeycomb slab & grooved wooden honey dipper (front-right)
  stampOvalVessel(g, 46, 33, 3, 8, 6.5, 5.5, 7.5, 6.5, 2, 1.4, porcelain, porcelain);
  g.box(43, 6, 30, 49, 12, 35, honeycomb);
  g.ellipsoid(46, 7, 33, 5.0, 1.0, 4.2, amberMead);
  strand(g, [[48, 10, 34], [56, 17, 38]], oakTray, 1.0);

  return finish(id, g, ctx);
}

// ============================================================================
// Exact Measured LOD0 Tight Spans for Part 1/2 (16 Newly Upgraded V3 Entries)
// ============================================================================

export const PART1_TAVERN_V3_CONFIGS = Object.freeze({
  c7_tav_red_wine_braised_brisket: {
    build: buildRedWineBraisedBrisket,
    span: [61, 29, 41],
  },
  c7_tav_crispy_roast_suckling_pig: {
    build: buildCrispyRoastSucklingPig,
    span: [73, 25, 43],
  },
  c7_tav_cream_braised_clams: {
    build: buildCreamBraisedClams,
    span: [63, 24, 43],
  },
  c7_tav_chargrilled_lamb_leg_chop: {
    build: buildChargrilledLambLegChop,
    span: [54, 23, 34],
  },
  c7_tav_herb_seared_fish_fillet: {
    build: buildHerbSearedFishFillet,
    span: [65, 24, 41],
  },
  c7_tav_claypot_braised_wild_hare: {
    build: buildClaypotBraisedWildHare,
    span: [51, 32, 44],
  },
  c7_tav_peppered_fried_river_shrimp: {
    build: buildPepperedFriedRiverShrimp,
    span: [57, 24, 47],
  },
  c7_tav_sauerkraut_smoked_sausage_pot: {
    build: buildSauerkrautSmokedSausagePot,
    span: [58, 32, 41],
  },
  c7_tav_mushroom_stuffed_chicken_wings: {
    build: buildMushroomStuffedChickenWings,
    span: [66, 21, 32],
  },
  c7_tav_sizzling_ironplate_venison: {
    build: buildSizzlingIronplateVenison,
    span: [63, 26, 39],
  },
  c7_tav_vernal_elderflower_brew: {
    build: buildVernalElderflowerBrew,
    span: [53, 54, 37],
  },
  c7_tav_iced_mint_summer_ale: {
    build: buildIcedMintSummerAle,
    span: [53, 50, 37],
  },
  c7_tav_autumn_apple_golden_cider: {
    build: buildAutumnAppleGoldenCider,
    span: [53, 44, 31],
  },
  c7_tav_winter_spiced_mulled_brew: {
    build: buildWinterSpicedMulledBrew,
    span: [57, 45, 39],
  },
  c7_tav_oak_aged_dark_stout: {
    build: buildOakAgedDarkStout,
    span: [51, 50, 31],
  },
  c7_tav_brook_honey_sweet_mead: {
    build: buildBrookHoneySweetMead,
    span: [57, 50, 39],
  },
});

export function upgradePart1TavernEntry(entry) {
  const cfg = PART1_TAVERN_V3_CONFIGS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, TAVERN_V3_VS, cfg.span);
}
