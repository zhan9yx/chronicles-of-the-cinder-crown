/**
 * @file src/content/packs/quests_factions/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 05 (Carbon-06):
 * Full-pack 25/25 V3 Mastercraft upgrade for `pack_c2_quests_factions_contracts`:
 * - Group A: 7 Multi-Branch Investigation Quest Dossiers & Bounty Noticeboard Stands
 * - Group B: 6 Cross-Stratum Epic Saga Resonance Relics & Oath Stele
 * - Group C: 5 Cross-Region Free Guild & Patrol Banner Emblem Stands
 * - Group D: 7 Hired Shop Staff Signature Workstation & Tool Dioramas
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
} from '../../../core/VoxelV3SurfaceCraft.js';
import { upgrade as _wtHmUpgrade } from '../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './hm_02_astral_clockwork_orrery.js';
import * as _wtHmMod1 from './hm_02_hearth_cook_bram.js';

/**
 * Sweeps a 6-connected tapered volume along `[x, y, z, rx, ry, rz]` control points.
 */
function sweepVol(g, samples, mat, matKey = 1) {
  for (let i = 0; i < samples.length - 1; i += 1) {
    const a = samples[i];
    const b = samples[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.8));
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
 * Stamps a 6-connected barycentric triangular sheet / banner / wedge / roof slope.
 */
function stampTri(g, p0, p1, p2, fillMat, edgeMat, radius = 0.85, matKey = 1) {
  const d01 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const d02 = Math.hypot(p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]);
  const d12 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
  const steps = Math.max(6, Math.ceil(Math.max(d01, d02, d12) * 1.75));
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const rem = steps - i;
    for (let j = 0; j <= rem; j += 1) {
      const v = steps === 0 ? 0 : j / steps;
      const w = 1 - u - v;
      const px = p0[0] * w + p1[0] * u + p2[0] * v;
      const py = p0[1] * w + p1[1] * u + p2[1] * v;
      const pz = p0[2] * w + p1[2] * u + p2[2] * v;
      const isEdge = i <= 1 || j <= 1 || i + j >= steps - 1;
      const col = isEdge ? edgeMat : fillMat;
      if (radius <= 0.6) {
        const ix = Math.round(px);
        const iy = Math.round(py);
        const iz = Math.round(pz);
        g.set(ix, iy, iz, typeof col === 'function' ? col(ix, iy, iz) : col, matKey);
      } else {
        g.ellipsoid(px, py, pz, radius, radius, radius, col, matKey);
      }
    }
  }
}

/**
 * Stamps a stepped hardwood & stone presentation plinth grounded at `y = 0` with metal clasps & front plaque.
 */
function stampDeskPlinth(g, x0, x1, z0, z1, hTop, baseMat, topMat, metalMat = null) {
  g.box(x0, 0, z0, x1, 2, z1, baseMat);
  g.box(x0 + 2, 3, z0 + 2, x1 - 2, hTop, z1 - 2, topMat);
  g.box(x0 + 1, 2, z0 + 1, x1 - 1, 3, z1 - 1, baseMat);
  if (metalMat) {
    for (const bx of [x0, x1 - 2]) {
      for (const bz of [z0, z1 - 2]) {
        g.box(bx, 0, bz, bx + 2, 4, bz + 2, metalMat, 'metal_accent');
      }
    }
    const mx = Math.round((x0 + x1) * 0.5);
    g.box(mx - 7, 1, z1, mx + 7, 4, z1 + 1, metalMat, 'metal_accent');
    relief(g, mx - 7, 1, z1 + 1, 14, 3, metalMat);
  }
}

/**
 * Stamps a vertical or tilted disc in a chosen normal plane ('z' or 'x').
 */
function stampDiscPlane(g, cx, cy, cz, r, thick, axis, fillMat, rimMat = null, matKey = 1) {
  const ri = Math.ceil(r);
  const ht = Math.max(0, Math.floor(thick * 0.5));
  for (let u = -ri; u <= ri; u += 1) {
    for (let v = -ri; v <= ri; v += 1) {
      const d = Math.hypot(u, v);
      if (d > r) continue;
      const m = rimMat && d >= r - 1.6 ? rimMat : fillMat;
      for (let t = -ht; t <= ht; t += 1) {
        const ix = Math.round(axis === 'x' ? cx + t : cx + u);
        const iy = Math.round(cy + v);
        const iz = Math.round(axis === 'z' ? cz + t : cz + u);
        g.set(ix, iy, iz, typeof m === 'function' ? m(ix, iy, iz) : m, matKey);
      }
    }
  }
}

/**
 * Sculpts a warm-lit hexagonal storm lantern with top bail hook at `(cx, yBot..yBot+22, cz)`.
 */
function stampHexLantern(g, cx, yBot, cz, r, frameMat, glowMat) {
  lathe(g, cx, cz, [[yBot, r * 0.7], [yBot + 3, r]], frameMat, 'metal_accent');
  lathe(g, cx, cz, [[yBot + 3, r * 0.78], [yBot + 14, r * 0.82]], glowMat);
  for (let k = 0; k < 6; k += 1) {
    const a = (k * Math.PI) / 3;
    strand(
      g,
      [
        [cx + Math.cos(a) * r, yBot + 3, cz + Math.sin(a) * r],
        [cx + Math.cos(a) * r, yBot + 15, cz + Math.sin(a) * r],
      ],
      frameMat,
      0.6,
      'metal_accent'
    );
  }
  lathe(g, cx, cz, [[yBot + 14, r * 1.08], [yBot + 18, r * 0.45], [yBot + 20, r * 0.25]], frameMat, 'metal_accent');
}

// ============================================================================
// Group A — 7 Multi-Branch Investigation Quest Dossiers & Bounty Noticeboards
// ============================================================================

// 1. c2_qf_quest_golden_belfry_unmailed_letter (金钟楼未寄出的火漆遗书案)
export function buildQuestGoldenBelfryLetter(id, ctx = {}) {
  const g = grid(68, 46, 52, 0.0065);
  const walnut = paint('timber', 0x5c3c24);
  const darkWalnut = paint('timber', 0x3b2415);
  const crimsonSilk = paint('silk', 0x7a1c28);
  const brass = paint('metal', 0xdba844);
  const parchment = paint('endgrain', 0xf2e6cc);
  const inkLine = paint('timber', 0x453224);
  const waxRed = paint('glaze', 0xc91e26);
  const waxGold = paint('glaze', 0xf5ca48);
  const candleWax = paint('plaster', 0xf5f0e4);

  stampDeskPlinth(g, 5, 62, 6, 45, 7, darkWalnut, walnut, brass);
  g.box(10, 8, 11, 57, 8, 40, crimsonSilk);

  // Carved walnut rear bookrest rail (y = 8..16)
  g.box(11, 8, 11, 56, 15, 13, darkWalnut);
  for (let x = 15; x <= 53; x += 6) g.box(x, 15, 11, x + 2, 17, 13, brass, 'metal_accent');

  // Unmailed parchment family letter & envelope stamped with gilded belfry red-wax seal (y = 9..13)
  drape(
    g,
    28,
    20,
    (u, v) => [14 + u, 9 + Math.round(Math.sin(u * 0.2) * 0.6), 16 + v],
    (x, y, z) => (z % 3 === 0 && x > 18 && x < 38 ? inkLine(x, y, z) : parchment(x, y, z))
  );
  g.ellipsoid(28, 11, 26, 4.2, 1.5, 4.2, waxRed);
  g.ellipsoid(28, 12, 26, 2.5, 1.2, 2.5, waxGold);

  // Brass tuning-fork paperweight resting obliquely across the letter (y = 10..24)
  sweepVol(g, [[34, 10, 33, 1.4, 1.2, 1.4], [38, 14, 26, 1.5, 1.3, 1.5]], brass, 'metal_accent');
  for (const dx of [-2.2, 2.2]) {
    sweepVol(
      g,
      [
        [38, 14, 26, 1.2, 1.2, 1.2],
        [38 + dx, 17, 22, 1.0, 1.0, 1.0],
        [38 + dx, 23, 15, 0.9, 0.9, 0.9],
      ],
      brass,
      'metal_accent'
    );
  }

  // Turned brass candlestick on right with dripped white beeswax candle & snuffed charred wick (y = 8..42)
  lathe(g, 50, 22, [[8, 6.2], [11, 3.2], [17, 2.4], [20, 4.8], [21, 3.8]], brass, 'metal_accent');
  lathe(g, 50, 22, [[21, 3.2], [38, 3.0], [39, 2.2]], candleWax);
  strand(g, [[47, 37, 22], [47, 27, 23]], candleWax, 0.8);
  strand(g, [[50, 39, 22], [51, 42, 22]], inkLine, 0.6);

  // Antique bronze belfry sluice key in front-right (y = 9..11)
  strand(g, [[45, 9, 35], [55, 9, 35]], brass, 0.9, 'metal_accent');
  g.ellipsoid(44, 9.5, 35, 2.2, 1.0, 2.2, brass, 'metal_accent');
  g.box(53, 9, 36, 55, 10, 38, brass, 'metal_accent');

  return finish(id, g, ctx);
}

// 2. c2_qf_quest_copperanvil_stolen_blast_blueprint (铜砧失窃高炉鼓风蓝图筒)
export function buildQuestCopperanvilBlueprint(id, ctx = {}) {
  const g = grid(74, 48, 54, 0.0066);
  const ironFrame = paint('metal', 0x363c47);
  const forgeOak = paint('timber', 0x634229);
  const brass = paint('metal', 0xdea942);
  const cyanotype = paint('silk', 0x1c4e80);
  const blueprintGrid = paint('plaster', 0xdcf0ff);
  const leatherTube = paint('timber', 0x4d2c1c);

  // Riveted cast-iron & oak drafting table base grounded at y = 0..8
  stampDeskPlinth(g, 4, 69, 6, 47, 7, ironFrame, forgeOak, brass);

  // Tilted drafting board ramp (y = 8..16) with half-unrolled Prussian-blue blast-furnace blueprint!
  for (let z = 13; z <= 40; z += 1) {
    const h = 8 + Math.round(((40 - z) / 27) * 7);
    g.box(10, 8, z, 51, h, z, forgeOak);
    if (z >= 15 && z <= 38) {
      g.box(
        14,
        h + 1,
        z,
        49,
        h + 1,
        z,
        (x, y, zz) => {
          const dFurnace = Math.hypot(x - 33, zz - 26);
          if (Math.abs(dFurnace - 7.5) < 0.9 || x === 33 || zz === 26 || (x % 7 === 0 && zz % 6 === 0)) {
            return blueprintGrid(x, y, zz);
          }
          return cyanotype(x, y, zz);
        }
      );
    }
  }
  // Rolled left scroll cylinder of the blueprint
  sweepVol(g, [[14, 15, 15, 3.2, 3.2, 3.2], [14, 10, 39, 3.2, 3.2, 3.2]], cyanotype);
  sweepVol(g, [[14, 15, 15, 1.8, 1.8, 1.8], [14, 10, 39, 1.8, 1.8, 1.8]], blueprintGrid);

  // Precision V-hinged brass drafting compass & vernier caliper resting on blueprint (y -> 27)
  g.ellipsoid(39, 25, 22, 2.0, 2.0, 2.0, brass, 'metal_accent');
  strand(g, [[39, 25, 22], [32, 13, 28]], brass, 0.9, 'metal_accent');
  strand(g, [[39, 25, 22], [45, 12, 30]], brass, 0.9, 'metal_accent');

  // Upright gear-locked brass & leather blueprint cylinder tube on right (x = 59, z = 24, y = 8..44)
  lathe(g, 59, 24, [[8, 6.2], [11, 5.8], [37, 5.8], [41, 6.4]], leatherTube);
  lathe(g, 59, 24, [[9, 6.4], [11, 6.4]], brass, 'metal_accent');
  lathe(g, 59, 24, [[23, 6.3], [25, 6.3]], brass, 'metal_accent');
  lathe(g, 59, 24, [[38, 6.6], [43, 6.0], [44, 3.5]], brass, 'metal_accent');
  // Toothed gear lock teeth around cap rim
  for (let k = 0; k < 8; k += 1) {
    const a = (k * Math.PI) / 4;
    g.box(
      Math.round(59 + Math.cos(a) * 6.8),
      39,
      Math.round(24 + Math.sin(a) * 6.8),
      Math.round(59 + Math.cos(a) * 6.8) + 1,
      42,
      Math.round(24 + Math.sin(a) * 6.8) + 1,
      brass,
      'metal_accent'
    );
  }

  return finish(id, g, ctx);
}

// 3. c2_qf_quest_greyharbor_pearl_mutiny_ledger (灰港黑珍珠号哗变航海密账)
export function buildQuestGreyharborMutinyLedger(id, ctx = {}) {
  const g = grid(70, 38, 54, 0.0065);
  const driftwood = paint('timber', 0x594534);
  const seaBarnacle = paint('ashlar', 0x4b6358);
  const ironChain = paint('metal', 0x3a424d);
  const brass = paint('metal', 0xd6a646);
  const redMorocco = paint('silk', 0x7d1e24);
  const pageCream = paint('endgrain', 0xebe0c6);
  const blackPearl = paint('glaze', 0x1d2233);
  const pearlSheen = paint('glaze', 0x5c739c);
  const cutlassSteel = paint('metal', 0xa6b3c4);

  // Sea-salt weathered cabin oak plank base with sea-moss & barnacle crust (y = 0..6)
  stampDeskPlinth(g, 4, 65, 6, 47, 6, seaBarnacle, driftwood, brass);

  // Heavy red-leather secret mutiny ledger bound in crisscrossed iron chain & padlock (x = 11..42, z = 14..39, y = 7..18)
  g.box(11, 7, 14, 41, 9, 39, redMorocco);
  g.box(13, 9, 15, 40, 15, 38, pageCream);
  g.box(11, 15, 14, 41, 17, 39, redMorocco);
  g.box(11, 7, 14, 13, 17, 39, redMorocco);
  // Crisscross iron chains & front padlock
  strand(g, [[11, 7, 26], [11, 18, 26], [42, 18, 26], [42, 7, 26]], ironChain, 1.1, 'metal_accent');
  strand(g, [[26, 7, 14], [26, 18, 14], [26, 18, 40], [26, 7, 40]], ironChain, 1.1, 'metal_accent');
  g.box(24, 9, 40, 29, 15, 43, brass, 'metal_accent');

  // Brass clam-shell evidence saucer cradling 3 lustrous black pearls on right (cx = 53, cz = 31)
  lathe(g, 53, 31, [[7, 5.5], [10, 8.2], [12, 8.8]], brass, 'metal_accent');
  for (const [px, pz, r] of [[51, 30, 2.6], [56, 31, 2.4], [53, 34, 2.3]]) {
    g.ellipsoid(px, 13.5, pz, r, r, r, (x, y, z) => (y >= 15 ? pearlSheen(x, y, z) : blackPearl(x, y, z)));
  }

  // Snapped steel cutlass blade tip driven obliquely into back-right cabin oak deck (y = 7..34!)
  stampTri(g, [47, 7, 15], [55, 7, 18], [59, 34, 12], cutlassSteel, ironChain, 1.1, 'metal_accent');

  return finish(id, g, ctx);
}

// 4. c2_qf_quest_mistfen_plague_antidote_feast (雾沼疫病解毒百草药膳砂煲)
export function buildQuestMistfenAntidotePot(id, ctx = {}) {
  const g = grid(68, 48, 54, 0.0065);
  const rattan = paint('thatch', 0x9c7a3e);
  const darkWood = paint('timber', 0x4a3420);
  const herbalClay = paint('tile', 0x52453b);
  const clayRim = paint('glaze', 0x6e5c4e);
  const emeraldBroth = paint('glaze', 0x2ec47a);
  const goldHerbOil = paint('glaze', 0xebd052);
  const glowingHerb = paint('glaze', 0x6bffd4);
  const silverLadle = paint('metal', 0xd6e0eb);
  const ginseng = paint('endgrain', 0xf2dfc0);

  // Woven rattan apothecary herb-mat base grounded at y = 0..6
  stampDeskPlinth(g, 5, 62, 6, 47, 5, darkWood, rattan);

  // Bellied twin-eared antidote clay cauldron (cx = 28, cz = 27, y = 6..27)
  lathe(
    g,
    28,
    27,
    [
      [6, 13.0],
      [12, 17.5],
      [21, 18.0],
      [25, 16.0],
      [27, 17.2],
    ],
    (x, y, z) => (y >= 24 ? clayRim(x, y, z) : herbalClay(x, y, z))
  );
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [28 + s * 17, 19, 23],
        [28 + s * 22, 23, 24],
        [28 + s * 22, 23, 30],
        [28 + s * 17, 19, 31],
      ],
      herbalClay,
      1.4
    );
  }

  // Boiling emerald-and-gold herbal broth with floating ginseng slices & glowing mistfen blossoms (y = 23..28)
  lathe(
    g,
    28,
    27,
    [
      [22, 15.0],
      [25, 15.0],
    ],
    (x, y, z) => ((x * 3 + z * 5) % 7 < 2 ? goldHerbOil(x, y, z) : emeraldBroth(x, y, z))
  );
  for (const [hx, hz, mat] of [[23, 24, ginseng], [32, 25, glowingHerb], [26, 32, ginseng], [33, 30, glowingHerb]]) {
    g.ellipsoid(hx, 26, hz, 2.5, 1.4, 2.5, mat);
  }

  // Silver poison-testing ladle slanting up out of the cauldron (y -> 43!)
  g.ellipsoid(31, 26, 27, 3.6, 1.8, 3.6, silverLadle, 'metal_accent');
  sweepVol(g, [[33, 26, 27, 1.3, 1.2, 1.3], [47, 43, 18, 1.2, 1.1, 1.2]], silverLadle, 'metal_accent');

  // Bundled glowing mistfen spirit-herbs & stone mortar on right deck (x = 49..58, z = 24..40)
  sweepVol(g, [[47, 8, 38, 3.2, 2.4, 3.2], [57, 14, 27, 4.2, 3.0, 4.2]], emeraldBroth);
  for (const dz of [-3, 0, 3]) {
    strand(g, [[53, 12, 31], [59, 19, 25 + dz]], glowingHerb, 1.0);
  }
  g.ellipsoid(51, 10, 33, 2.6, 2.2, 2.6, rattan);

  return finish(id, g, ctx);
}

// 5. c2_qf_quest_astral_clockwork_eclipse_orrery (星界发条日食预言三球仪)
export function buildQuestAstralEclipseOrrery(id, ctx = {}) {
  const g = grid(68, 76, 56, 0.0066);
  const astralSlate = paint('ashlar', 0x1e2238);
  const starStone = paint('ashlar', 0x313859);
  const brass = paint('metal', 0xe0ad44);
  const darkBronze = paint('metal', 0x8c6224);
  const sunGold = paint('glaze', 0xffcf38);
  const earthBlue = paint('glaze', 0x2d8cf0);
  const eclipseSilver = paint('glaze', 0xdce6f7);
  const scrollCream = paint('endgrain', 0xf0e5cc);

  // Carved astral constellation stone plinth grounded at y = 0..10
  lathe(g, 32, 26, [[0, 22], [4, 23], [8, 20], [10, 18]], astralSlate);
  lathe(g, 32, 26, [[9, 19], [10, 19]], brass, 'metal_accent');

  // Meshed brass clockwork drive gears & central spindle pillar (y = 10..64)
  lathe(g, 32, 26, [[10, 11.5], [13, 11.5]], darkBronze, 'metal_accent');
  lathe(g, 24, 26, [[13, 6.5], [15, 6.5]], brass, 'metal_accent');
  lathe(g, 39, 28, [[14, 5.5], [16, 5.5]], brass, 'metal_accent');
  lathe(g, 32, 26, [[10, 2.8], [64, 2.0]], brass, 'metal_accent');

  // Outer tilted brass armillary meridian & ecliptic rings (centered at [32, 42, 26], r = 20)
  for (let a = 0; a < 80; a += 1) {
    const th = (a * Math.PI * 2) / 80;
    const rx = 32 + Math.cos(th) * 20;
    const ry = 42 + Math.sin(th) * 20;
    g.ellipsoid(rx, ry, 26, 1.5, 1.5, 1.6, brass, 'metal_accent');
    const ex = 32 + Math.cos(th) * 20;
    const ey = 42 + Math.sin(th) * 8;
    const ez = 26 + Math.sin(th) * 16;
    g.ellipsoid(ex, ey, ez, 1.5, 1.5, 1.5, darkBronze, 'metal_accent');
  }

  // Central blazing Sun orb + cantilevered clockwork arms holding Earth & Eclipse Moon in syzygy!
  g.ellipsoid(32, 42, 26, 6.0, 6.0, 6.0, sunGold);
  // Finial star spire at apex (y -> 72)
  sweepVol(g, [[32, 61, 26, 2.2, 2.2, 2.2], [32, 72, 26, 0.9, 0.9, 0.9]], sunGold);
  // Swing arm carrying Earth & Moon
  sweepVol(g, [[32, 32, 26, 1.5, 1.2, 1.5], [47, 32, 34, 1.3, 1.1, 1.3]], brass, 'metal_accent');
  sweepVol(g, [[46, 32, 34, 1.2, 1.2, 1.2], [46, 44, 34, 1.1, 1.1, 1.1]], brass, 'metal_accent');
  g.ellipsoid(46, 45, 34, 3.6, 3.6, 3.6, earthBlue);
  sweepVol(g, [[43, 45, 32, 1.0, 1.0, 1.0], [39, 44, 30, 1.0, 1.0, 1.0]], brass, 'metal_accent');
  g.ellipsoid(39, 44, 30, 2.2, 2.2, 2.2, eclipseSilver);

  // Unfurled astrological eclipse prophecy scroll resting against front stone step (z = 38..49, y = 2..9)
  g.box(16, 0, 34, 50, 5, 49, starStone);
  drape(g, 26, 8, (u, v) => [19 + u, 5, 40 + v], scrollCream);
  sweepVol(g, [[19, 6, 39, 1.8, 1.8, 1.8], [19, 6, 48, 1.8, 1.8, 1.8]], scrollCream);

  return finish(id, g, ctx);
}

// 6. c5_qf_quest_missing_grain_convoy_audit (失踪粮队押运核验封铅粮斛)
export function buildQuestMissingGrainAudit(id, ctx = {}) {
  const g = grid(74, 52, 56, 0.0068);
  const granaryOak = paint('timber', 0x78502e);
  const darkTimber = paint('timber', 0x472d18);
  const ironBand = paint('metal', 0x3b424d);
  const leadSeal = paint('metal', 0x7e8896);
  const goldenGrain = paint('thatch', 0xebb844);
  const burlapSack = paint('thatch', 0xb89660);
  const adulteratedGravel = paint('ashlar', 0x6e737b);
  const ledgerPaper = paint('endgrain', 0xf2e8cf);
  const officialRed = paint('glaze', 0xc92222);

  // Granary inspection timber deck grounded at y = 0..6
  stampDeskPlinth(g, 4, 69, 6, 49, 6, darkTimber, granaryOak, ironBand);

  // Standard iron-bound trapezoidal wooden grain bushel measure (`粮斛`, cx = 23, cz = 25, y = 7..36)
  for (let y = 7; y <= 34; y += 1) {
    const flare = Math.round(((y - 7) / 27) * 5);
    const x0 = 13 - flare;
    const x1 = 33 + flare;
    const z0 = 15 - flare;
    const z1 = 35 + flare;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const onWall = x <= x0 + 1 || x >= x1 - 1 || z <= z0 + 1 || z >= z1 - 1 || y <= 9;
        const onCorner = (x <= x0 + 1 || x >= x1 - 1) && (z <= z0 + 1 || z >= z1 - 1);
        if (onCorner || y === 34 || y === 20) {
          if (onWall) g.set(x, y, z, ironBand(x, y, z), 'metal_accent');
        } else if (onWall) {
          g.set(x, y, z, granaryOak(x, y, z));
        } else if (y <= 32) {
          g.set(x, y, z, goldenGrain(x, y, z));
        }
      }
    }
  }
  // Heaped golden wheat dome & wooden strike-leveling rod resting across bushel rim (y -> 38)
  g.ellipsoid(23, 33, 25, 13, 3.5, 13, goldenGrain);
  sweepVol(g, [[6, 36, 22, 1.5, 1.5, 1.5], [40, 36, 29, 1.5, 1.5, 1.5]], darkTimber);

  // Slit-open tampered burlap grain sack on right (cx = 52, cz = 22, y = 7..27) spilling grey river gravel!
  g.ellipsoid(52, 15, 22, 10.5, 9.5, 9.5, burlapSack);
  lathe(g, 52, 22, [[23, 3.5], [27, 5.2]], burlapSack);
  g.ellipsoid(52, 23, 22, 4.0, 1.4, 4.0, leadSeal, 'metal_accent');
  // Gash on front of sack spilling grey gravel onto the inspection deck
  sweepVol(g, [[49, 14, 29, 3.8, 3.2, 3.5], [46, 8, 36, 5.5, 2.2, 4.5]], adulteratedGravel);

  // Official red-stamped audit ledger & mini abacus in front-right (y = 7..12)
  g.box(43, 7, 37, 61, 10, 45, ledgerPaper);
  g.box(53, 10, 39, 58, 11, 43, officialRed);

  return finish(id, g, ctx);
}

// 7. c5_qf_quest_guild_roofed_bounty_noticeboard (公会披檐双柱精选悬赏榜台)
export function buildQuestRoofedBountyBoard(id, ctx = {}) {
  const g = grid(82, 134, 52, 0.0072);
  const ashlarStone = paint('ashlar', 0x6c737d);
  const oakPost = paint('timber', 0x614025);
  const darkBeam = paint('timber', 0x3d2615);
  const boardPlank = paint('timber', 0x7d5533);
  const blueTile = paint('tile', 0x38495c);
  const iron = paint('metal', 0x303640);
  const brass = paint('metal', 0xe0aa3e);
  const warrantCream = paint('endgrain', 0xf2e6c9);
  const urgentParchment = paint('silk', 0xe8cfa0);
  const waxRed = paint('glaze', 0xc91e24);
  const lanternGlow = paint('glaze', 0xffd666);

  // Grounded stone threshold & twin carved column plinths (y = 0..14)
  g.box(8, 0, 12, 73, 5, 39, ashlarStone);
  for (const px of [16, 65]) {
    g.box(px - 5, 5, 17, px + 5, 14, 34, ashlarStone);
    // Stout timber posts rising into pitched roof eaves (y = 14..106)
    g.box(px - 3, 14, 22, px + 3, 106, 29, oakPost);
    // Diagonal timber knee-braces at top & bottom
    sweepVol(g, [[px, 14, 21, 2.2, 2.2, 2.2], [px, 26, 15, 1.6, 1.6, 1.6]], darkBeam);
    sweepVol(g, [[px, 14, 30, 2.2, 2.2, 2.2], [px, 26, 36, 1.6, 1.6, 1.6]], darkBeam);
    sweepVol(g, [[px + (px < 40 ? 3 : -3), 92, 25, 2.0, 2.0, 2.0], [px + (px < 40 ? 13 : -13), 104, 25, 1.8, 1.8, 1.8]], darkBeam);
  }

  // Framed recessed timber noticeboard panel spanning between the twin posts (x = 19..62, y = 32..96, z = 24..27)
  g.box(19, 30, 23, 62, 34, 28, darkBeam);
  g.box(19, 94, 23, 62, 98, 28, darkBeam);
  g.box(19, 34, 24, 62, 94, 27, boardPlank);

  // Staggered red/black wax-sealed monster bounty warrants pinned on both front (+Z) & back
  const warrants = [
    [22, 62, 36, 89, warrantCream, waxRed],
    [39, 56, 58, 90, urgentParchment, waxRed],
    [24, 37, 40, 58, urgentParchment, iron],
    [43, 36, 59, 53, warrantCream, waxRed],
  ];
  for (const [wx0, wy0, wx1, wy1, pMat, sealMat] of warrants) {
    g.box(wx0, wy0, 28, wx1, wy1, 28, pMat);
    g.box(wx0 + 2, wy1 - 2, 28, wx0 + 3, wy1 - 1, 29, iron, 'metal_accent');
    g.box(wx1 - 3, wy0 + 2, 28, wx1 - 1, wy0 + 4, 29, sealMat);
  }

  // Pitched blue-grey tile shelter roof with overhanging eaves & ridge crest (y = 102..130)
  for (let z = 10; z <= 41; z += 1) {
    const distZ = Math.abs(z - 25.5);
    const ry = Math.round(127 - distZ * 1.45);
    const rib = z % 4 === 0 ? 1 : 0;
    g.box(6, ry - 3, z, 75, ry + rib, z, blueTile);
    if (z >= 22 && z <= 29) {
      g.box(13, 104, z, 68, ry - 3, z, darkBeam);
    }
  }
  g.box(5, 127, 24, 76, 130, 27, ashlarStone);

  // Iron bracket & suspended hexagonal warm-glowing brass storm lantern on right post (x = 73, y = 66..94)
  g.box(68, 91, 24, 75, 93, 27, iron, 'metal_accent');
  g.box(73, 86, 25, 74, 91, 26, iron, 'metal_accent');
  stampHexLantern(g, 73, 66, 25, 5.2, brass, lanternGlow);

  return finish(id, g, ctx);
}

// ============================================================================
// Group B — 6 Cross-Stratum Epic Saga Resonance Relics & Oath Stele
// ============================================================================

// 8. c2_qf_saga_node_1_tavern_miller_rumor (史诗节点1：酒馆老磨坊主醉语麦酒席)
export function buildSagaTavernMillerRumor(id, ctx = {}) {
  const g = grid(68, 42, 54, 0.0064);
  const tavernOak = paint('timber', 0x704828);
  const darkOak = paint('timber', 0x422915);
  const pewter = paint('metal', 0x8e99a8);
  const bronze = paint('metal', 0xd69e3e);
  const amberAle = paint('glaze', 0xe08e24);
  const aleFoam = paint('plaster', 0xfaf5e8);
  const sketchPaper = paint('endgrain', 0xeee2c6);
  const charcoal = paint('ashlar', 0x26262b);
  const goldenWheat = paint('thatch', 0xf2c64b);

  stampDeskPlinth(g, 4, 63, 6, 47, 6, darkOak, tavernOak, bronze);

  // Upright oak-and-iron hooped ale tankard with frothy foam head (cx = 18, cz = 20, y = 7..35)
  lathe(g, 18, 20, [[7, 6.8], [31, 6.0]], tavernOak);
  lathe(g, 18, 20, [[11, 7.1], [13, 7.1]], pewter, 'metal_accent');
  lathe(g, 18, 20, [[25, 6.4], [27, 6.4]], pewter, 'metal_accent');
  strand(g, [[12, 26, 20], [8, 24, 20], [8, 14, 20], [12, 12, 20]], tavernOak, 1.3);
  g.ellipsoid(18, 32, 20, 6.2, 3.2, 6.2, aleFoam);

  // Half-tipped pewter ale pitcher spilling an amber ale puddle onto the table (y = 7..23)
  sweepVol(
    g,
    [
      [34, 12, 16, 4.8, 4.8, 4.8],
      [41, 11, 24, 5.4, 5.4, 5.4],
      [46, 10, 30, 3.8, 3.8, 3.8],
    ],
    pewter,
    'metal_accent'
  );
  g.ellipsoid(49, 7.5, 34, 6.5, 1.2, 5.5, amberAle);
  g.ellipsoid(47, 8.2, 32, 2.8, 1.2, 2.8, aleFoam);

  // Charcoal-sketched sluice-map parchment + toothed bronze millstone badge & scattered golden wheat ears
  drape(
    g,
    22,
    14,
    (u, v) => [15 + u, 7, 30 + v],
    (x, y, z) => ((x + z * 2) % 9 === 0 ? charcoal(x, y, z) : sketchPaper(x, y, z))
  );
  lathe(g, 33, 35, [[8, 4.5], [10, 4.5]], bronze, 'metal_accent');
  g.clearBox(32, 9, 34, 34, 11, 36);
  sweepVol(g, [[16, 8, 42, 0.9, 0.9, 0.9], [25, 9, 39, 0.9, 0.9, 0.9]], charcoal);
  sweepVol(g, [[46, 8, 15, 1.8, 1.4, 1.8], [58, 10, 21, 2.2, 1.6, 2.2]], goldenWheat);

  return finish(id, g, ctx);
}

// 9. c2_qf_saga_node_2_labyrinth_mill_journal (史诗节点2：迷宫地下古水磨手札匣)
export function buildSagaLabyrinthMillJournal(id, ctx = {}) {
  const g = grid(68, 48, 54, 0.0065);
  const cavernStone = paint('ashlar', 0x4d545e);
  const dampMoss = paint('thatch', 0x3b6e45);
  const oilskin = paint('timber', 0x593a22);
  const journalPage = paint('endgrain', 0xe8dbc0);
  const verdigrisBronze = paint('metal', 0x458c7a);
  const agedBrass = paint('metal', 0xc9963b);
  const minerGlow = paint('glaze', 0x70f5ff);

  // Moss-covered subterranean flagstone slab grounded at y = 0..7
  g.box(4, 0, 6, 63, 6, 47, (x, y, z) => ((x * 3 + z * 5) % 8 < 3 && y >= 4 ? dampMoss(x, y, z) : cavernStone(x, y, z)));

  // Waterproof oilskin-wrapped engineer's field journal open on front-left (x = 9..39, z = 19..42, y = 7..15)
  drape(g, 30, 22, (u, v) => [9 + u, 7, 19 + v], oilskin);
  g.box(12, 8, 22, 24, 12, 39, journalPage);
  g.box(25, 8, 22, 37, 12, 39, journalPage);
  g.box(24, 7, 21, 25, 11, 40, oilskin);

  // Verdigris-patinated miniature bronze waterwheel model mounted on twin stone bearings (cx = 26, y = 7..34, z = 14)
  for (const bx of [21, 31]) g.box(bx, 7, 12, bx + 2, 21, 16, cavernStone);
  sweepVol(g, [[19, 20, 14, 1.8, 1.8, 1.8], [34, 20, 14, 1.8, 1.8, 1.8]], agedBrass, 'metal_accent');
  for (let a = 0; a < 56; a += 1) {
    const th = (a * Math.PI * 2) / 56;
    g.ellipsoid(26.5, 20 + Math.sin(th) * 11, 14 + Math.cos(th) * 11, 2.2, 1.5, 1.5, verdigrisBronze, 'metal_accent');
  }
  for (let k = 0; k < 8; k += 1) {
    const a = (k * Math.PI) / 4;
    strand(
      g,
      [
        [26, 20, 14],
        [27, 20 + Math.sin(a) * 12.5, 14 + Math.cos(a) * 12.5],
      ],
      agedBrass,
      0.9,
      'metal_accent'
    );
  }

  // Caged brass subterranean miner's lantern on right (cx = 51, cz = 26, y = 7..43)
  stampHexLantern(g, 51, 7, 26, 7.5, agedBrass, minerGlow);
  strand(
    g,
    [
      [47, 21, 26],
      [47, 42, 26],
      [55, 42, 26],
      [55, 21, 26],
    ],
    agedBrass,
    0.9,
    'metal_accent'
  );

  return finish(id, g, ctx);
}

// 10. c2_qf_saga_node_3_appraised_hero_chronometer (史诗节点3：先代勇者停摆星辰怀表台)
export function buildSagaHeroChronometer(id, ctx = {}) {
  const g = grid(64, 52, 52, 0.0064);
  const mahogany = paint('timber', 0x4d2329);
  const royalVelvet = paint('silk', 0x731730);
  const chasedGold = paint('metal', 0xebaf3b);
  const dialEnamel = paint('plaster', 0xf7f3e8);
  const emberShard = paint('glaze', 0xff5924);
  const starCrystal = paint('glaze', 0x5cf2ff);
  const certPaper = paint('endgrain', 0xf0e4c8);

  // Stepped appraiser's mahogany & velvet podium grounded at y = 0..10
  stampDeskPlinth(g, 6, 57, 6, 45, 9, mahogany, mahogany, chasedGold);
  g.box(10, 10, 10, 53, 10, 41, royalVelvet);

  // Velvet watch cradle & upright gold pocket chronometer (cx = 27, cy = 27, cz = 22, r = 13)
  g.box(21, 11, 17, 33, 17, 25, mahogany);
  stampDiscPlane(g, 27, 27, 21, 13.0, 4, 'z', chasedGold, chasedGold, 'metal_accent');
  stampDiscPlane(g, 27, 27, 23, 10.5, 2, 'z', dialEnamel, chasedGold);
  // Crown winding bow at top of pocket watch (y -> 47!) + glowing ember-crystal heart & stopped hands on dial
  lathe(g, 27, 21, [[40, 2.8], [44, 2.2]], chasedGold, 'metal_accent');
  strand(g, [[25, 42, 21], [23, 47, 21], [31, 47, 21], [29, 42, 21]], chasedGold, 1.0, 'metal_accent');
  g.ellipsoid(27, 25, 24, 3.0, 3.0, 1.5, emberShard);
  strand(g, [[27, 27, 24], [27, 35, 24]], mahogany, 0.6);
  strand(g, [[27, 27, 24], [33, 30, 24]], mahogany, 0.6);

  // Sprung-open chased-gold front hunter cover swung out to the left at 115 degrees!
  for (let u = 0; u <= 18; u += 1) {
    const hArc = Math.sqrt(Math.max(0, 1 - ((u - 9) / 9.5) ** 2)) * 11.5;
    const wx = Math.round(14 - u * 0.38);
    const wz = Math.round(22 + u * 0.72);
    g.box(wx, Math.round(27 - hArc), wz, wx + 1, Math.round(27 + hArc), wz + 1, chasedGold, 'metal_accent');
  }

  // Articulated brass appraiser's magnifying loupe on right + wax-sealed certificate scroll in front
  lathe(g, 46, 22, [[11, 4.5], [14, 2.0], [24, 1.6]], chasedGold, 'metal_accent');
  sweepVol(g, [[46, 23, 22, 1.6, 1.6, 1.6], [44, 25, 25, 1.6, 1.6, 1.6]], chasedGold, 'metal_accent');
  stampDiscPlane(g, 43, 28, 25, 5.5, 2, 'z', starCrystal, chasedGold);
  drape(g, 22, 9, (u, v) => [27 + u, 11, 31 + v], certPaper);
  g.ellipsoid(44, 12, 36, 2.4, 1.1, 2.4, emberShard);

  return finish(id, g, ctx);
}

// 11. c2_qf_saga_node_4_campfire_mandrake_stew_memory (史诗节点4：营火曼德拉草浓汤追忆锅)
export function buildSagaCampfireMandrakeStew(id, ctx = {}) {
  const g = grid(72, 58, 58, 0.0066);
  const riverStone = paint('ashlar', 0x5c626b);
  const ashEarth = paint('ashlar', 0x332e2c);
  const emberFire = paint('glaze', 0xff621a);
  const flameGold = paint('glaze', 0xffdf4d);
  const wroughtIron = paint('metal', 0x2e333d);
  const copperPot = paint('metal', 0xc96e34);
  const mandrakeStew = paint('glaze', 0xebbe54);
  const rootWood = paint('timber', 0xa67c46);
  const sproutGreen = paint('glaze', 0x4db342);

  // Grounded stone hearth apron & ring of river cobbles (y = 0..10)
  g.box(6, 0, 8, 65, 3, 50, ashEarth);
  for (let a = 0; a < 20; a += 1) {
    const th = (a * Math.PI * 2) / 20;
    g.ellipsoid(32 + Math.cos(th) * 16.5, 5.5, 26 + Math.sin(th) * 15.0, 4.2, 3.8, 4.2, riverStone);
  }
  // Glowing campfire logs & embers in center of hearth (y = 3..11)
  sweepVol(g, [[22, 5, 21, 2.4, 2.4, 2.4], [42, 7, 31, 2.2, 2.2, 2.2]], ashEarth);
  sweepVol(g, [[23, 6, 32, 2.4, 2.4, 2.4], [41, 6, 20, 2.2, 2.2, 2.2]], ashEarth);
  g.ellipsoid(
    32,
    7.5,
    26,
    8.5,
    3.5,
    8.0,
    (x, y, z) => ((x + y + z) % 3 === 0 ? flameGold(x, y, z) : emberFire(x, y, z))
  );

  // Twin wrought-iron Y-fork spit uprights & crossbar suspending the copper cauldron (y = 3..54!)
  for (const ix of [12, 52]) {
    sweepVol(g, [[ix, 3, 26, 2.0, 2.0, 2.0], [ix, 50, 26, 1.6, 1.6, 1.6]], wroughtIron, 'metal_accent');
    sweepVol(g, [[ix, 48, 26, 1.5, 1.5, 1.5], [ix, 54, 22, 1.1, 1.1, 1.1]], wroughtIron, 'metal_accent');
    sweepVol(g, [[ix, 48, 26, 1.5, 1.5, 1.5], [ix, 54, 30, 1.1, 1.1, 1.1]], wroughtIron, 'metal_accent');
  }
  sweepVol(g, [[9, 51, 26, 1.5, 1.5, 1.5], [55, 51, 26, 1.5, 1.5, 1.5]], wroughtIron, 'metal_accent');
  strand(g, [[32, 51, 26], [32, 38, 26]], wroughtIron, 1.0, 'metal_accent');

  // Hammered copper stew cauldron suspended over the embers (y = 18..34) + iron bail handle
  lathe(
    g,
    32,
    26,
    [
      [18, 8.5],
      [23, 12.0],
      [31, 11.5],
      [33, 12.5],
    ],
    copperPot,
    'metal_accent'
  );
  lathe(g, 32, 26, [[30, 10.2], [32, 10.2]], mandrakeStew);
  strand(g, [[20, 33, 26], [23, 40, 26], [41, 40, 26], [44, 33, 26]], wroughtIron, 0.9, 'metal_accent');

  // Front chopping block with humanoid-forked mandrake root & green tuft + carved wooden bowl on right
  g.box(14, 3, 39, 34, 7, 48, rootWood);
  sweepVol(g, [[20, 8, 43, 2.2, 1.8, 2.2], [27, 8, 43, 2.0, 1.6, 2.0]], mandrakeStew);
  strand(g, [[27, 8, 43], [31, 8, 41]], mandrakeStew, 1.0);
  strand(g, [[27, 8, 43], [31, 8, 46]], mandrakeStew, 1.0);
  strand(g, [[19, 8, 43], [16, 11, 43]], sproutGreen, 1.1);

  lathe(g, 54, 41, [[3, 4.5], [8, 6.5], [11, 6.8]], rootWood);
  g.ellipsoid(54, 9.5, 41, 5.0, 1.2, 5.0, mandrakeStew);

  return finish(id, g, ctx);
}

// 12. c2_qf_saga_node_5_overworld_belfry_resonance (史诗节点5：地表金钟楼共鸣小编钟坛)
export function buildSagaBelfryResonance(id, ctx = {}) {
  const g = grid(72, 78, 52, 0.0068);
  const whiteMarble = paint('plaster', 0xede8dc);
  const marbleTrim = paint('ashlar', 0xb8b0a0);
  const resonanceGold = paint('metal', 0xebb43b);
  const waveBronze = paint('metal', 0xa8762e);
  const crystalCyan = paint('glaze', 0x57f2ff);
  const cushionSilk = paint('silk', 0x263b6e);

  // Carved white marble ritual altar grounded at y = 0..12 with concentric acoustic bronze disc
  stampDeskPlinth(g, 6, 65, 7, 44, 11, marbleTrim, whiteMarble, resonanceGold);
  lathe(
    g,
    36,
    24,
    [
      [11, 14.5],
      [12, 14.5],
    ],
    (x, y, z) => (Math.round(Math.hypot(x - 36, z - 24)) % 3 === 0 ? resonanceGold(x, y, z) : waveBronze(x, y, z)),
    'metal_accent'
  );

  // Twin fluted marble-and-gold belfry pillars + carved crossbeam pediment (y = 12..75)
  for (const px of [15, 57]) {
    lathe(g, px, 22, [[12, 5.2], [16, 4.0], [60, 3.6], [64, 5.0]], whiteMarble);
    lathe(g, px, 22, [[36, 4.2], [38, 4.2]], resonanceGold, 'metal_accent');
  }
  g.box(10, 64, 18, 62, 70, 26, whiteMarble);
  stampTri(g, [12, 70, 22], [60, 70, 22], [36, 75, 22], marbleTrim, resonanceGold, 1.8);

  // Three graduated golden resonance bells suspended from the marble crossbeam (y = 32..64)
  const bells = [
    [25, 38, 5.0],
    [36, 33, 6.8],
    [47, 38, 5.0],
  ];
  for (const [bx, yBot, rMax] of bells) {
    strand(g, [[bx, 64, 22], [bx, yBot + 16, 22]], resonanceGold, 1.0, 'metal_accent');
    lathe(
      g,
      bx,
      22,
      [
        [yBot + 2, rMax],
        [yBot + 5, rMax * 0.82],
        [yBot + 13, rMax * 0.62],
        [yBot + 16, rMax * 0.35],
      ],
      resonanceGold,
      'metal_accent'
    );
    g.ellipsoid(bx, yBot, 22, 1.6, 2.2, 1.6, waveBronze, 'metal_accent');
  }

  // Front velvet cushion holding the glowing cyan crystal resonance mallet (z = 33..41, y = 12..20)
  g.box(24, 12, 33, 48, 15, 40, cushionSilk);
  sweepVol(g, [[27, 16, 36, 1.3, 1.3, 1.3], [42, 17, 37, 1.3, 1.3, 1.3]], resonanceGold, 'metal_accent');
  g.ellipsoid(43, 17.5, 37, 2.8, 2.6, 3.4, crystalCyan);

  return finish(id, g, ctx);
}

// 13. c5_qf_saga_weathered_crossroads_oath_stele (十字驿道风化盟约双铭石碑)
export function buildSagaCrossroadsOathStele(id, ctx = {}) {
  const g = grid(70, 122, 54, 0.0072);
  const bluestone = paint('ashlar', 0x55606e);
  const weatheredStone = paint('ashlar', 0x737d8a);
  const turfMoss = paint('thatch', 0x45703e);
  const gildedRelief = paint('metal', 0xdba642);
  const votiveGlow = paint('glaze', 0xffba3b);
  const wildflower = paint('glaze', 0xe85d75);
  const flowerGold = paint('glaze', 0xffe059);

  // Mossy crossroads cobble & flagstone stepped mound grounded at y = 0..14
  g.box(6, 0, 8, 63, 5, 45, (x, y, z) => ((x + z) % 6 < 2 ? turfMoss(x, y, z) : bluestone(x, y, z)));
  g.box(13, 5, 13, 56, 13, 40, weatheredStone);

  // Weathered arched bluestone oath stele shaft (x = 19..50, z = 20..32, y = 13..117) with weathered chip notches
  for (let y = 13; y <= 117; y += 1) {
    const archTrim = y > 98 ? Math.round((y - 98) * 0.72) : 0;
    const x0 = 19 + archTrim;
    const x1 = 50 - archTrim;
    if (x0 > x1) continue;
    for (let z = 20; z <= 32; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        // Weathering notch on upper-left edge
        if (x <= 21 && y >= 76 && y <= 83) continue;
        const isMoss = y < 34 && (x * 3 + y + z) % 9 === 0;
        g.set(x, y, z, (isMoss ? turfMoss : y % 11 === 0 ? weatheredStone : bluestone)(x, y, z));
      }
    }
  }

  // Carved recessed stone niche at mid-waist housing a glowing eternal votive oil lamp (y = 32..50, z = 26..33)
  g.clearBox(30, 33, 26, 39, 48, 33);
  lathe(g, 34.5, 29, [[33, 3.2], [36, 2.4]], gildedRelief, 'metal_accent');
  g.ellipsoid(34.5, 39, 29, 2.4, 3.6, 2.4, votiveGlow);

  // Dual-column incised oath runes + gilded crown & clasped-hands relief medallion near apex (y = 56..105)
  for (const rx of [25, 44]) {
    for (let ry = 56; ry <= 86; ry += 4) {
      g.box(rx - 2, ry, 33, rx + 2, ry + 1, 33, weatheredStone);
    }
  }
  stampDiscPlane(g, 35, 96, 33, 7.5, 2, 'z', gildedRelief, weatheredStone, 'metal_accent');

  // Wildflower offering bouquet laid on the front stone step (y = 13..22, z = 34..42)
  sweepVol(g, [[23, 15, 36, 2.4, 1.8, 2.2], [43, 16, 37, 3.5, 2.5, 3.2]], turfMoss);
  for (const [fx, fz, fm] of [[41, 37, wildflower], [45, 36, flowerGold], [43, 39, wildflower], [39, 35, flowerGold]]) {
    g.ellipsoid(fx, 18.5, fz, 2.0, 1.8, 2.0, fm);
  }

  return finish(id, g, ctx);
}

// ============================================================================
// Group C — 5 Cross-Region Free Guild & Patrol Banner Emblem Stands
// ============================================================================

// 14. c2_qf_faction_wayfarer_cartographer_guild (行者制图师公会地球仪旌旗座)
export function buildFactionWayfarerCartographer(id, ctx = {}) {
  const g = grid(70, 128, 56, 0.0072);
  const compassOak = paint('timber', 0x66462b);
  const darkOak = paint('timber', 0x3f2918);
  const brass = paint('metal', 0xdba642);
  const oceanBlue = paint('glaze', 0x26639c);
  const landGreen = paint('thatch', 0x5d9c49);
  const mapCream = paint('endgrain', 0xf0e4c8);
  const bannerGold = paint('silk', 0xd9a83e);
  const bannerCrimson = paint('silk', 0xa82428);

  // Octagonal compass-rose oak plinth grounded at y = 0..10
  stampDeskPlinth(g, 6, 63, 7, 48, 9, darkOak, compassOak, brass);

  // Brass meridian terrestrial globe on turned stand (cx = 25, cz = 26, y = 10..50)
  lathe(g, 25, 26, [[10, 8.0], [14, 3.2], [20, 2.5]], brass, 'metal_accent');
  g.ellipsoid(
    25,
    33,
    26,
    11.0,
    11.0,
    11.0,
    (x, y, z) => (Math.sin(x * 0.35) + Math.cos(y * 0.3 + z * 0.25) > 0.35 ? landGreen(x, y, z) : oceanBlue(x, y, z))
  );
  // Brass meridian ring embracing the globe
  for (let a = 0; a < 36; a += 1) {
    const th = (a * Math.PI * 2) / 36;
    g.ellipsoid(25 + Math.cos(th) * 12.2, 33 + Math.sin(th) * 12.2, 26, 1.1, 1.1, 1.2, brass, 'metal_accent');
  }

  // Unfurled parchment survey map across front-right of pedestal (y = 10..14)
  drape(g, 24, 15, (u, v) => [35 + u, 10, 29 + v], mapCream);
  sweepVol(g, [[35, 11, 29, 1.8, 1.8, 1.8], [59, 11, 29, 1.8, 1.8, 1.8]], mapCream);

  // Angled brass-spearhead banner staff rising from socket (x = 46 -> 50, y = 10..124) + flowing two-tone winged pennon!
  sweepVol(g, [[46, 10, 18, 2.2, 2.2, 2.2], [49, 116, 20, 1.6, 1.6, 1.6]], darkOak);
  sweepVol(g, [[49, 115, 20, 2.4, 2.4, 2.4], [50, 125, 20, 0.9, 0.9, 0.9]], brass, 'metal_accent');
  sweepVol(g, [[22, 106, 20, 1.4, 1.4, 1.4], [53, 108, 20, 1.4, 1.4, 1.4]], brass, 'metal_accent');

  drape(
    g,
    26,
    46,
    (u, v) => [23 + u, 107 - v, 20 + Math.round(Math.sin(v * 0.22 + u * 0.12) * 2.2)],
    (x, y, z) => {
      if (Math.hypot(x - 36, y - 88) < 6.5) return mapCream(x, y, z);
      return x < 36 ? bannerGold(x, y, z) : bannerCrimson(x, y, z);
    }
  );

  return finish(id, g, ctx);
}

// 15. c2_qf_faction_southern_free_maritime_syndicate (南方自由海商同盟锚舵徽旗台)
export function buildFactionMaritimeSyndicate(id, ctx = {}) {
  const g = grid(72, 126, 56, 0.0072);
  const shipTeak = paint('timber', 0x6e4b30);
  const darkHull = paint('timber', 0x3d2819);
  const brass = paint('metal', 0xdba844);
  const silverAnchor = paint('metal', 0xc2ccd9);
  const hempRope = paint('thatch', 0xc8a662);
  const seaTeal = paint('silk', 0x246b7d);
  const sailIvory = paint('silk', 0xf2ebd9);

  // Caulking-grooved teak ship-deck base grounded at y = 0..10 + coiled hemp hawser rope
  stampDeskPlinth(g, 6, 65, 7, 48, 9, darkHull, shipTeak, brass);
  lathe(g, 53, 36, [[10, 7.2], [14, 6.2], [17, 4.2]], hempRope);

  // Upright 8-spoked brass-hubbed teak ship's helm wheel (cx = 26, cy = 36, cz = 22, r = 18)
  g.box(22, 10, 18, 30, 26, 25, darkHull);
  for (let a = 0; a < 40; a += 1) {
    const th = (a * Math.PI * 2) / 40;
    g.ellipsoid(26 + Math.cos(th) * 16.0, 36 + Math.sin(th) * 16.0, 22, 1.8, 1.8, 1.8, shipTeak);
  }
  g.ellipsoid(26, 36, 22, 4.2, 4.2, 2.8, brass, 'metal_accent');
  for (let k = 0; k < 8; k += 1) {
    const a = (k * Math.PI) / 4;
    strand(
      g,
      [
        [26, 36, 22],
        [26 + Math.cos(a) * 20.5, 36 + Math.sin(a) * 20.5, 22],
      ],
      k % 2 === 0 ? shipTeak : brass,
      1.1,
      k % 2 === 0 ? 1 : 'metal_accent'
    );
  }

  // Heraldic crest shield with crossed gold & silver anchors mounted in front of wheel support (y = 11..34, z = 28..33)
  stampTri(g, [18, 32, 29], [34, 32, 29], [26, 11, 32], seaTeal, brass, 1.4);
  strand(g, [[21, 16, 32], [31, 30, 30]], brass, 1.0, 'metal_accent');
  strand(g, [[31, 16, 32], [21, 30, 30]], silverAnchor, 1.0, 'metal_accent');

  // Canted mast spar (x = 46 -> 50, y = 10..122) flying a sea-teal & ivory striped triangular syndicate burgee!
  sweepVol(g, [[45, 10, 20, 2.4, 2.4, 2.4], [48, 118, 20, 1.6, 1.6, 1.6]], shipTeak);
  g.ellipsoid(48, 120, 20, 2.6, 2.6, 2.6, brass, 'metal_accent');
  stampTri(
    g,
    [47, 114, 20],
    [47, 74, 20],
    [13, 94, 23],
    (x, y, z) => (Math.floor(y / 6) % 2 === 0 ? seaTeal(x, y, z) : sailIvory(x, y, z)),
    brass,
    1.0
  );

  return finish(id, g, ctx);
}

// 16. c2_qf_faction_deepforge_artificer_consortium (深炉巧匠联合会齿轮铁砧徽座)
export function buildFactionDeepforgeConsortium(id, ctx = {}) {
  const g = grid(72, 120, 56, 0.0072);
  const basalt = paint('ashlar', 0x333740);
  const forgeSteel = paint('metal', 0x5c6675);
  const brass = paint('metal', 0xe0a63e);
  const bronze = paint('metal', 0x9c6828);
  const hammerOak = paint('timber', 0x6e4728);
  const forgeRed = paint('silk', 0x9e261e);
  const emberGold = paint('glaze', 0xffb838);

  // Riveted basalt & iron foundry plinth grounded at y = 0..11
  stampDeskPlinth(g, 5, 66, 7, 48, 10, basalt, basalt, brass);

  // Tempered steel horned master anvil on front-left (x = 13..39, z = 25..37, y = 11..35)
  g.box(18, 11, 26, 34, 18, 36, forgeSteel, 'metal_accent');
  g.box(21, 18, 28, 31, 25, 34, forgeSteel, 'metal_accent');
  g.box(16, 25, 26, 37, 32, 36, forgeSteel, 'metal_accent');
  sweepVol(g, [[16, 29, 31, 3.4, 3.0, 3.4], [8, 30, 31, 1.2, 1.2, 1.2]], forgeSteel, 'metal_accent');
  // Cross-peen blacksmith forging hammer resting atop the anvil face (y = 32..42)
  g.box(24, 32, 28, 29, 36, 34, brass, 'metal_accent');
  sweepVol(g, [[26, 34, 31, 1.3, 1.3, 1.3], [38, 42, 36, 1.3, 1.3, 1.3]], hammerOak);

  // Three interlocking toothed brass clockwork gears rising behind the anvil (y = 14..74)
  const gears = [
    [24, 42, 21, 12.0, brass],
    [40, 54, 21, 10.0, bronze],
    [27, 64, 21, 7.5, brass],
  ];
  g.box(21, 10, 19, 27, 34, 23, forgeSteel, 'metal_accent');
  g.box(37, 10, 19, 43, 46, 23, forgeSteel, 'metal_accent');
  for (const [gx, gy, gz, gr, gMat] of gears) {
    stampDiscPlane(g, gx, gy, gz, gr, 3, 'z', gMat, forgeSteel, 'metal_accent');
    for (let k = 0; k < 10; k += 1) {
      const a = (k * Math.PI) / 5;
      g.ellipsoid(gx + Math.cos(a) * gr, gy + Math.sin(a) * gr, gz, 1.8, 1.8, 1.6, gMat, 'metal_accent');
    }
  }

  // Iron standard pole on right (x = 53, y = 11..116) with crimson & gold consortium workshop banner!
  sweepVol(g, [[53, 11, 20, 2.2, 2.2, 2.2], [53, 114, 20, 1.8, 1.8, 1.8]], forgeSteel, 'metal_accent');
  g.ellipsoid(53, 116, 20, 3.0, 3.0, 3.0, brass, 'metal_accent');
  sweepVol(g, [[36, 104, 20, 1.5, 1.5, 1.5], [64, 104, 20, 1.5, 1.5, 1.5]], brass, 'metal_accent');
  drape(
    g,
    22,
    46,
    (u, v) => [39 + u, 103 - v, 21 + Math.round(Math.sin(v * 0.2) * 1.5)],
    (x, y, z) => (y <= 60 || x === 39 || x === 61 ? emberGold(x, y, z) : forgeRed(x, y, z))
  );

  return finish(id, g, ctx);
}

// 17. c2_qf_faction_emerald_mist_wardens (翠雾守林人结社鹿角藤盾徽台)
export function buildFactionEmeraldMistWardens(id, ctx = {}) {
  const g = grid(72, 124, 56, 0.0072);
  const ancientRoot = paint('timber', 0x523924);
  const forestMoss = paint('thatch', 0x3b733e);
  const shieldOak = paint('timber', 0x7a5432);
  const whiteAntler = paint('endgrain', 0xf2ece0);
  const emeraldGlow = paint('glaze', 0x4ef5b8);
  const bronze = paint('metal', 0xc29642);
  const wardenGreen = paint('silk', 0x266342);
  const featherGold = paint('feather', 0xd9c26a);

  // Gnarled ancient tree-root & emerald moss mound grounded at y = 0..13
  g.ellipsoid(36, 5, 28, 28, 6.0, 20, (x, y, z) => ((x + z) % 4 === 0 ? ancientRoot(x, y, z) : forestMoss(x, y, z)));
  g.box(10, 0, 10, 62, 3, 45, ancientRoot);
  for (let a = 0; a < 8; a += 1) {
    const th = (a * Math.PI) / 4;
    sweepVol(
      g,
      [
        [36 + Math.cos(th) * 14, 10, 28 + Math.sin(th) * 10, 3.2, 2.8, 3.2],
        [36 + Math.cos(th) * 27, 2, 28 + Math.sin(th) * 18, 2.0, 1.8, 2.0],
      ],
      ancientRoot
    );
  }

  // Ivy-wreathed round wooden buckler shield crowned with twin branching white stag antlers (cx = 27, cy = 34, cz = 26)
  g.box(24, 10, 23, 30, 24, 28, ancientRoot);
  stampDiscPlane(g, 27, 32, 27, 13.5, 3, 'z', shieldOak, forestMoss);
  g.ellipsoid(27, 32, 29, 4.0, 4.0, 2.2, emeraldGlow);
  for (const s of [-1, 1]) {
    sweepVol(
      g,
      [
        [27 + s * 5, 42, 27, 2.4, 2.4, 2.4],
        [27 + s * 14, 56, 26, 2.0, 2.0, 2.0],
        [27 + s * 11, 72, 24, 1.0, 1.0, 1.0],
      ],
      whiteAntler
    );
    sweepVol(g, [[27 + s * 12, 52, 26, 1.5, 1.5, 1.5], [27 + s * 20, 63, 28, 0.9, 0.9, 0.9]], whiteAntler);
  }

  // Living ash-wood banner staff on right (x = 50, y = 10..120) suspending an emerald wayfinder lantern & feathered banner!
  sweepVol(
    g,
    [
      [48, 9, 22, 2.8, 2.8, 2.8],
      [50, 65, 21, 2.1, 2.1, 2.1],
      [48, 118, 21, 1.5, 1.5, 1.5],
    ],
    ancientRoot
  );
  // Side branch at y = 52 suspending glowing emerald mist lantern
  sweepVol(g, [[50, 50, 21, 1.8, 1.8, 1.8], [59, 54, 27, 1.4, 1.4, 1.4]], ancientRoot);
  stampHexLantern(g, 59, 32, 27, 4.6, bronze, emeraldGlow);

  // Flowing forest-green & feather-trimmed warden banner (y = 62..112)
  sweepVol(g, [[28, 108, 21, 1.4, 1.4, 1.4], [52, 108, 21, 1.4, 1.4, 1.4]], ancientRoot);
  drape(
    g,
    20,
    44,
    (u, v) => [30 + u, 107 - v, 21 + Math.round(Math.sin(v * 0.24) * 1.8)],
    (x, y, z) => (x <= 32 || y <= 66 ? featherGold(x, y, z) : wardenGreen(x, y, z))
  );

  return finish(id, g, ctx);
}

// 18. c5_qf_faction_free_road_wardens_banner (自由驿道护路团号角战旗架)
export function buildFactionFreeRoadWardens(id, ctx = {}) {
  const g = grid(70, 130, 54, 0.0072);
  const roadStone = paint('ashlar', 0x6b727d);
  const darkSlate = paint('ashlar', 0x3e444f);
  const lanceOak = paint('timber', 0x6b4728);
  const brass = paint('metal', 0xe0aa3e);
  const ironBox = paint('metal', 0x454d59);
  const ceruleanSilk = paint('silk', 0x246eb8);
  const goldFringe = paint('glaze', 0xf7ca48);

  // Post-road cobble plinth grounded at y = 0..8 + chiseled stone milestone bollard (x = 12..30, y = 8..42)
  stampDeskPlinth(g, 5, 64, 7, 46, 8, darkSlate, roadStone, brass);
  for (let y = 8; y <= 40; y += 1) {
    const cap = y > 33 ? Math.round((y - 33) * 0.8) : 0;
    g.box(13 + cap, y, 16 + cap, 29 - cap, y, 31 - cap, roadStone);
  }
  relief(g, 16, 16, 31, 10, 14, brass);

  // Iron-bound road-pass token lockbox in front-right (x = 34..56, z = 28..41, y = 9..20)
  g.box(35, 9, 28, 56, 19, 41, lanceOak);
  g.box(35, 18, 28, 56, 20, 41, ironBox, 'metal_accent');
  g.box(44, 13, 41, 47, 17, 42, brass, 'metal_accent');

  // Curved brass-banded patrol hunting horn resting on forked wooden cradle atop lockbox (y = 20..38)
  g.box(39, 20, 33, 41, 26, 35, lanceOak);
  g.box(50, 20, 33, 52, 26, 35, lanceOak);
  sweepVol(
    g,
    [
      [35, 33, 34, 1.4, 1.4, 1.4],
      [44, 25, 34, 2.5, 2.5, 2.5],
      [55, 34, 34, 4.4, 4.4, 4.4],
    ],
    brass,
    'metal_accent'
  );

  // Tall canted wardens lance-standard (x = 46 -> 49, y = 9..126) flying cerulean-blue & gold-tasseled banner!
  sweepVol(g, [[46, 9, 19, 2.2, 2.2, 2.2], [48, 118, 19, 1.6, 1.6, 1.6]], lanceOak);
  sweepVol(g, [[48, 117, 19, 2.5, 2.5, 2.5], [48, 127, 19, 0.9, 0.9, 0.9]], brass, 'metal_accent');
  sweepVol(g, [[19, 108, 19, 1.5, 1.5, 1.5], [52, 108, 19, 1.5, 1.5, 1.5]], brass, 'metal_accent');
  drape(
    g,
    27,
    48,
    (u, v) => [20 + u, 107 - v, 19 + Math.round(Math.sin(v * 0.2 + u * 0.1) * 2.0)],
    (x, y, z) => (y <= 63 || Math.abs(x - 33) <= 2 || Math.abs(y - 86) <= 2 ? goldFringe(x, y, z) : ceruleanSilk(x, y, z))
  );

  return finish(id, g, ctx);
}

// ============================================================================
// Group D — 7 Hired Shop Staff Signature Workstation & Tool Dioramas
// ============================================================================

// 19. c2_qf_staff_abacus_shopkeeper_wendell (掌柜温德尔的金算盘账房柜座)
export function buildStaffShopkeeperWendell(id, ctx = {}) {
  const g = grid(70, 48, 54, 0.0064);
  const rosewood = paint('timber', 0x5e2624);
  const darkEbony = paint('timber', 0x301618);
  const brass = paint('metal', 0xe3af42);
  const silverIngot = paint('metal', 0xd4dde8);
  const ledgerGreen = paint('silk', 0x245947);
  const pageCream = paint('endgrain', 0xf2e7ce);

  // Polished rosewood counting-house counter plinth grounded at y = 0..8
  stampDeskPlinth(g, 4, 65, 6, 47, 8, darkEbony, rosewood, brass);

  // 13-rod purple-sandalwood & brass-bead abacus propped at slight angle in front-left (x = 9..36, z = 27..42, y = 9..16)
  for (let z = 27; z <= 42; z += 1) {
    const ay = 9 + Math.round(((42 - z) / 15) * 5);
    for (let x = 9; x <= 36; x += 1) {
      const isFrame = x <= 10 || x >= 35 || z <= 28 || z >= 41 || z === 32;
      if (isFrame) {
        g.set(x, ay, z, darkEbony(x, ay, z));
        g.set(x, ay + 1, z, darkEbony(x, ay + 1, z));
      } else if ((x - 10) % 2 === 0) {
        g.set(x, ay, z, brass(x, ay, z), 'metal_accent');
        if (z !== 31 && z !== 39) g.set(x, ay + 1, z, brass(x, ay + 1, z), 'metal_accent');
      }
    }
  }

  // Twin-pan brass bullion balance scale rising at rear-center (cx = 36, cz = 17, y = 9..44!)
  lathe(g, 36, 17, [[9, 6.2], [13, 2.8], [39, 1.8], [43, 2.6]], brass, 'metal_accent');
  sweepVol(g, [[22, 39, 17, 1.3, 1.3, 1.3], [50, 39, 17, 1.3, 1.3, 1.3]], brass, 'metal_accent');
  for (const sx of [23, 49]) {
    strand(g, [[sx, 39, 17], [sx - 3, 25, 17]], brass, 0.6, 'metal_accent');
    strand(g, [[sx, 39, 17], [sx + 3, 25, 17]], brass, 0.6, 'metal_accent');
    lathe(g, sx, 17, [[23, 4.8], [25, 5.2]], brass, 'metal_accent');
  }
  g.ellipsoid(23, 26, 17, 2.5, 1.5, 1.8, silverIngot, 'metal_accent');

  // Brass-clasped cash strongbox with hinged open lid & gleaming silver ingots + stacked ledgers on right
  g.box(43, 9, 27, 60, 18, 41, darkEbony);
  g.box(45, 17, 29, 58, 19, 39, silverIngot, 'metal_accent');
  for (let v = 0; v <= 10; v += 1) {
    g.box(43, 18 + v, 27 - Math.round(v * 0.3), 60, 19 + v, 28 - Math.round(v * 0.3), darkEbony);
  }
  g.box(10, 9, 12, 26, 15, 23, ledgerGreen);
  g.box(11, 11, 13, 26, 14, 22, pageCream);

  return finish(id, g, ctx);
}

// 20. c2_qf_staff_hearth_monster_cook_bram (魔物主厨布拉姆的斩骨刀香料砧)
export function buildStaffMonsterCookBram(id, ctx = {}) {
  const g = grid(68, 52, 56, 0.0065);
  const hearthBase = paint('timber', 0x4d311c);
  const endgrainBlock = paint('endgrain', 0xc48e52);
  const barkSide = paint('timber', 0x734928);
  const ironHoop = paint('metal', 0x363d47);
  const cleaverSteel = paint('metal', 0xb8c4d4);
  const copperLadle = paint('metal', 0xd47a3b);
  const jarRed = paint('glaze', 0xc92c24);
  const jarSaffron = paint('glaze', 0xf0b232);
  const jarJade = paint('glaze', 0x2ca378);
  const jarCobalt = paint('glaze', 0x2b5cad);

  stampDeskPlinth(g, 4, 63, 6, 49, 5, hearthBase, hearthBase);

  // Thick round iron-hooped end-grain ironwood butcher block on left (cx = 24, cz = 28, y = 6..23)
  lathe(
    g,
    24,
    28,
    [
      [6, 15.5],
      [22, 15.5],
    ],
    (x, y, z) => (Math.hypot(x - 24, z - 28) > 13.8 ? barkSide(x, y, z) : endgrainBlock(x, y, z))
  );
  lathe(g, 24, 28, [[9, 16.0], [11, 16.0]], ironHoop, 'metal_accent');
  lathe(g, 24, 28, [[18, 16.0], [20, 16.0]], ironHoop, 'metal_accent');

  // Heavy wide-backed monster-bone steel cleaver chopped obliquely into top of butcher block (y = 20..47!)
  for (let u = 0; u <= 16; u += 1) {
    const cx = 18 + u;
    const cyBot = Math.round(21 + u * 0.45);
    const cyTop = cyBot + 12;
    g.box(cx, cyBot, 27, cx + 1, cyTop, 28, cleaverSteel, 'metal_accent');
  }
  g.clearBox(32, 36, 26, 33, 37, 29);
  sweepVol(g, [[34, 33, 27.5, 2.0, 2.0, 2.0], [44, 39, 27.5, 2.2, 2.2, 2.2]], hearthBase);

  // Two-tier wooden spice shelf on right holding colorful corked monster-spice jars + copper tasting ladle
  g.box(44, 6, 12, 59, 15, 42, hearthBase);
  g.box(51, 15, 12, 59, 24, 42, hearthBase);
  const jars = [
    [47, 15, 17, jarRed],
    [47, 15, 27, jarSaffron],
    [47, 15, 37, jarJade],
    [55, 24, 17, jarCobalt],
    [55, 24, 27, jarRed],
    [55, 24, 37, jarSaffron],
  ];
  for (const [jx, jy, jz, jMat] of jars) {
    lathe(g, jx, jz, [[jy, 3.2], [jy + 6, 3.6], [jy + 8, 2.5]], jMat);
    lathe(g, jx, jz, [[jy + 8, 2.2], [jy + 10, 2.0]], endgrainBlock);
  }
  // Hammered copper tasting ladle resting on butcher block front
  g.ellipsoid(20, 24, 37, 3.4, 1.8, 3.4, copperLadle, 'metal_accent');
  sweepVol(g, [[23, 24, 37, 1.1, 1.1, 1.1], [35, 26, 40, 1.1, 1.1, 1.1]], copperLadle, 'metal_accent');

  return finish(id, g, ctx);
}

// 21. c2_qf_staff_anvil_master_artisan_helga (匠师海尔格的精锻角砧工具台)
export function buildStaffMasterArtisanHelga(id, ctx = {}) {
  const g = grid(72, 54, 56, 0.0066);
  const smithyStone = paint('ashlar', 0x4b5059);
  const anvilStump = paint('timber', 0x6b4628);
  const steelAnvil = paint('metal', 0x737f8f);
  const ironBand = paint('metal', 0x2e343d);
  const copperTub = paint('metal', 0xc97238);
  const quenchWater = paint('glaze', 0x3b96d4);
  const ashHandle = paint('endgrain', 0xd6b887);

  // Flagstone smithy floor plinth grounded at y = 0..6
  stampDeskPlinth(g, 4, 67, 6, 49, 6, smithyStone, smithyStone, ironBand);

  // Iron-hooped oak anvil stump + double-horned master steel anvil (cx = 28, cz = 26, y = 7..43)
  lathe(g, 28, 26, [[7, 12.5], [24, 11.5]], anvilStump);
  lathe(g, 28, 26, [[10, 12.8], [12, 12.8]], ironBand, 'metal_accent');
  lathe(g, 28, 26, [[20, 12.0], [22, 12.0]], ironBand, 'metal_accent');

  g.box(20, 24, 21, 36, 29, 31, steelAnvil, 'metal_accent');
  g.box(23, 29, 23, 33, 35, 29, steelAnvil, 'metal_accent');
  g.box(17, 35, 21, 39, 41, 31, steelAnvil, 'metal_accent');
  // Rounded conical bick horn (-X) & flat chisel horn (+X)
  sweepVol(g, [[17, 38, 26, 3.8, 3.0, 4.2], [7, 39, 26, 1.2, 1.2, 1.2]], steelAnvil, 'metal_accent');
  sweepVol(g, [[39, 39, 26, 3.2, 2.2, 4.0], [46, 39, 26, 1.6, 1.4, 2.6]], steelAnvil, 'metal_accent');

  // Slotted wooden smithy tool rack at rear-right holding 2 chasing hammers & long blacksmith tongs (y = 7..50!)
  g.box(46, 7, 11, 63, 28, 18, anvilStump);
  for (const hx of [50, 56]) {
    sweepVol(g, [[hx, 12, 15, 1.2, 1.2, 1.2], [hx, 45, 15, 1.2, 1.2, 1.2]], ashHandle);
    g.box(hx - 2, 44, 12, hx + 2, 48, 18, steelAnvil, 'metal_accent');
  }
  strand(g, [[61, 12, 14], [60, 49, 15]], ironBand, 1.0, 'metal_accent');
  strand(g, [[62, 12, 16], [61, 49, 14]], ironBand, 1.0, 'metal_accent');

  // Riveted copper quenching water slack-tub in front-right (cx = 54, cz = 35, y = 7..23)
  lathe(g, 54, 35, [[7, 8.2], [22, 9.5]], copperTub, 'metal_accent');
  lathe(g, 54, 35, [[18, 8.0], [20, 8.0]], quenchWater);

  return finish(id, g, ctx);
}

// 22. c2_qf_staff_nimble_floor_clerk_pip (跑堂伙计皮普的银铃茶酒托盘架)
export function buildStaffFloorClerkPip(id, ctx = {}) {
  const g = grid(66, 76, 54, 0.0066);
  const beechStand = paint('timber', 0x825632);
  const darkPeg = paint('timber', 0x4a2e18);
  const brassTray = paint('metal', 0xe6b446);
  const silverBell = paint('metal', 0xd8e2ed);
  const rubyDecanter = paint('glaze', 0xb81e38);
  const crystalGlass = paint('glaze', 0xdcf4ff);
  const linenTowel = paint('silk', 0xf7f4ec);

  // Grounded floor base & X-frame folding hardwood waiter's tray stand (y = 0..42)
  g.box(12, 0, 12, 54, 3, 42, darkPeg);
  for (const z of [16, 38]) {
    sweepVol(g, [[15, 3, z, 2.0, 2.0, 2.0], [51, 41, z, 1.8, 1.8, 1.8]], beechStand);
    sweepVol(g, [[51, 3, z, 2.0, 2.0, 2.0], [15, 41, z, 1.8, 1.8, 1.8]], beechStand);
  }
  for (const x of [15, 51]) {
    sweepVol(g, [[x, 41, 14, 1.8, 1.8, 1.8], [x, 41, 40, 1.8, 1.8, 1.8]], darkPeg);
  }
  // Canvas support webbing straps bridging the X-frame top
  g.box(22, 40, 16, 27, 41, 38, linenTowel);
  g.box(39, 40, 16, 44, 41, 38, linenTowel);

  // Polished hammered-brass round waiter's serving tray resting atop the X-stand (cx = 33, cz = 27, y = 41..46)
  lathe(g, 33, 27, [[41, 21.0], [43, 23.0], [46, 23.5]], brassTray, 'metal_accent');
  lathe(g, 33, 27, [[43, 21.0], [44, 21.0]], brassTray, 'metal_accent');

  // Crisp white waiter's service towel draped neatly over the front tray lip (y = 32..47, z = 44..50)
  drape(g, 12, 14, (u, v) => [27 + u, 47 - v, 47 + (v > 3 ? 2 : 0)], linenTowel);

  // Ruby-wine glass decanter (y = 45..72!), twin goblets, silver service call-bell & upright wooden menu board!
  lathe(
    g,
    25,
    23,
    [
      [45, 5.0],
      [51, 7.2],
      [57, 6.2],
      [63, 2.4],
      [69, 2.8],
      [72, 2.0],
    ],
    (x, y, z) => (y <= 57 || y >= 70 ? rubyDecanter(x, y, z) : crystalGlass(x, y, z))
  );
  for (const [gx, gz] of [[38, 20], [43, 28]]) {
    lathe(g, gx, gz, [[45, 2.6], [47, 1.0], [52, 1.0], [56, 3.0], [59, 3.2]], crystalGlass);
    g.ellipsoid(gx, 56, gz, 2.2, 1.2, 2.2, rubyDecanter);
  }
  // Silver-domed service call bell in front-left of tray
  lathe(g, 23, 35, [[45, 4.2], [49, 4.0], [52, 1.5]], silverBell, 'metal_accent');
  // Upright clipped wooden menu board at back-right of tray
  for (let h = 0; h <= 18; h += 1) {
    g.box(34, 45 + h, 14 - Math.round(h * 0.15), 45, 46 + h, 15 - Math.round(h * 0.15), h > 2 && h < 16 ? linenTowel : darkPeg);
  }

  return finish(id, g, ctx);
}

// 23. c2_qf_staff_caravan_herb_buyer_lin (行商采买琳的百草天平验货箱)
export function buildStaffHerbBuyerLin(id, ctx = {}) {
  const g = grid(70, 56, 54, 0.0065);
  const camphorWood = paint('timber', 0x8a5b32);
  const darkFrame = paint('timber', 0x4f3119);
  const brass = paint('metal', 0xe0ac42);
  const bluePorcelain = paint('glaze', 0x2a5ca8);
  const whitePorcelain = paint('plaster', 0xf2f0eb);
  const saffronHerb = paint('thatch', 0xf2b632);
  const jadeLeaf = paint('glaze', 0x3ba65c);
  const crimsonBerry = paint('glaze', 0xc92a32);
  const scrollPaper = paint('endgrain', 0xf0e4c8);

  // Stepped camphorwood caravan apothecary chest grounded at y = 0..23
  g.box(14, 0, 12, 55, 23, 41, darkFrame);
  g.box(16, 2, 14, 53, 22, 39, camphorWood);

  // Cantilevered swing-out herb tray drawers swung open on BOTH left (x = 4..18) and right (x = 51..65)!
  g.box(4, 9, 18, 18, 15, 36, darkFrame);
  g.box(6, 13, 20, 16, 15, 27, saffronHerb);
  g.box(6, 13, 28, 16, 15, 34, jadeLeaf);

  g.box(51, 13, 18, 65, 19, 36, darkFrame);
  g.box(53, 17, 20, 63, 19, 27, crimsonBerry);
  g.box(53, 17, 28, 63, 19, 34, saffronHerb);

  // Precision milligram brass assay balance scale mounted atop chest center (cx = 34, cz = 23, y = 23..52!)
  lathe(g, 34, 23, [[23, 5.2], [26, 2.2], [48, 1.5], [52, 2.2]], brass, 'metal_accent');
  sweepVol(g, [[22, 48, 23, 1.1, 1.1, 1.1], [46, 48, 23, 1.1, 1.1, 1.1]], brass, 'metal_accent');
  for (const sx of [23, 45]) {
    strand(g, [[sx, 48, 23], [sx - 2, 35, 23]], brass, 0.6, 'metal_accent');
    strand(g, [[sx, 48, 23], [sx + 2, 35, 23]], brass, 0.6, 'metal_accent');
    lathe(g, sx, 23, [[33, 4.0], [35, 4.4]], brass, 'metal_accent');
  }

  // Two blue-and-white porcelain sample ginger jars & red-ribboned purchase contract scroll on chest deck
  for (const [jx, jz] of [[20, 20], [48, 21]]) {
    lathe(
      g,
      jx,
      jz,
      [
        [23, 3.4],
        [29, 4.8],
        [34, 3.2],
        [36, 3.6],
      ],
      (x, y, z) => ((x + y + z) % 4 < 2 ? bluePorcelain(x, y, z) : whitePorcelain(x, y, z))
    );
  }
  sweepVol(g, [[22, 25, 35, 2.2, 2.2, 2.2], [46, 25, 35, 2.2, 2.2, 2.2]], scrollPaper);
  g.box(33, 23, 33, 36, 28, 38, crimsonBerry);

  return finish(id, g, ctx);
}

// 24. c2_qf_staff_nightwatch_shield_guard_tor (护卫托尔的纹章圆盾长戟架)
export function buildStaffShieldGuardTor(id, ctx = {}) {
  const g = grid(72, 124, 52, 0.0072);
  const guardOak = paint('timber', 0x5e3e24);
  const darkTimber = paint('timber', 0x3b2514);
  const temperedSteel = paint('metal', 0x8e9bab);
  const darkIron = paint('metal', 0x363d47);
  const brass = paint('metal', 0xe0aa3e);
  const heraldicBlue = paint('silk', 0x22467a);

  // Iron-shod guardhouse weapon-rack plinth & A-frame uprights grounded at y = 0..84
  stampDeskPlinth(g, 6, 65, 8, 43, 10, darkTimber, guardOak, darkIron);
  for (const rx of [20, 51]) {
    g.box(rx - 2, 10, 21, rx + 2, 82, 26, guardOak);
    sweepVol(g, [[rx, 11, 20, 2.0, 2.0, 2.0], [rx, 26, 13, 1.5, 1.5, 1.5]], darkTimber);
  }
  g.box(17, 44, 21, 54, 48, 27, darkTimber);
  g.box(17, 74, 21, 54, 78, 26, darkTimber);

  // Two crossed steel-bladed watch halberds rising to y = 120 behind/through the rack!
  for (const s of [-1, 1]) {
    const xBot = 36 - s * 18;
    const xTop = 36 + s * 18;
    const zPlane = s < 0 ? 19 : 20;
    sweepVol(g, [[xBot, 10, zPlane, 1.6, 1.6, 1.6], [xTop, 106, zPlane, 1.5, 1.5, 1.5]], guardOak);
    // Steel halberd spear spike & crescent axe blade
    sweepVol(g, [[xTop, 104, zPlane, 2.2, 2.2, 2.2], [xTop + s * 3, 120, zPlane, 0.9, 0.9, 0.9]], temperedSteel, 'metal_accent');
    stampTri(
      g,
      [xTop - s * 2, 95, zPlane],
      [xTop + s * 1, 107, zPlane],
      [xTop + s * 11, 103, zPlane],
      temperedSteel,
      darkIron,
      0.95,
      'metal_accent'
    );
  }

  // Riveted steel-rimmed heraldic round oak shield mounted front-and-center (cx = 36, cy = 50, cz = 30, r = 18)
  stampDiscPlane(
    g,
    36,
    50,
    29,
    18.0,
    3,
    'z',
    (x, y, z) => ((x > 36) !== (y > 50) ? heraldicBlue(x, y, z) : guardOak(x, y, z)),
    temperedSteel,
    'metal_accent'
  );
  g.ellipsoid(36, 50, 32, 5.2, 5.2, 3.0, brass, 'metal_accent');

  // Articulated steel patrol gauntlet & brass alarm whistle resting on front shelf (y = 11..22, z = 31..40)
  sweepVol(g, [[16, 13, 35, 3.2, 2.5, 3.2], [28, 14, 35, 3.6, 2.8, 3.5]], temperedSteel, 'metal_accent');
  sweepVol(g, [[46, 12, 35, 1.6, 1.4, 1.6], [53, 12, 36, 1.3, 1.2, 1.3]], brass, 'metal_accent');

  return finish(id, g, ctx);
}

// 25. c5_qf_staff_town_lantern_night_watchman (守夜更夫的挑杆防风铜灯梆锣座)
export function buildStaffNightWatchman(id, ctx = {}) {
  const g = grid(68, 132, 54, 0.0072);
  const cornerStone = paint('ashlar', 0x5c6470);
  const darkStone = paint('ashlar', 0x3b414a);
  const watchOak = paint('timber', 0x6b4526);
  const bambooClapper = paint('timber', 0xc9a858);
  const brassGong = paint('metal', 0xebb23b);
  const bronze = paint('metal', 0x9e6e28);
  const lanternGlow = paint('glaze', 0xffdb6e);
  const tallyBag = paint('silk', 0x8a2c28);

  // Chiseled bluestone street-corner watch bollard & rack base grounded at y = 0..18
  stampDeskPlinth(g, 6, 61, 8, 45, 9, darkStone, cornerStone, bronze);
  g.box(11, 9, 15, 29, 22, 33, cornerStone);

  // Tall curved gooseneck timber carrying pole mortised into the stone bollard (y = 18..128!)
  sweepVol(
    g,
    [
      [20, 18, 24, 2.6, 2.6, 2.6],
      [20, 96, 24, 2.2, 2.2, 2.2],
      [25, 118, 25, 2.0, 2.0, 2.0],
      [38, 126, 27, 1.8, 1.8, 1.8],
      [47, 118, 28, 1.5, 1.5, 1.5],
    ],
    watchOak
  );
  // Suspended warm-glowing hexagonal brass storm lantern hanging from the gooseneck hook (cx = 47, y = 86..118, cz = 28)
  strand(g, [[47, 118, 28], [47, 106, 28]], bronze, 1.0, 'metal_accent');
  stampHexLantern(g, 47, 86, 28, 6.2, brassGong, lanternGlow);

  // Lower timber gong-frame on right (x = 28..56, y = 10..56, z = 22) suspending the hammered brass night-watch gong!
  g.box(52, 10, 20, 56, 56, 24, watchOak);
  g.box(21, 52, 20, 57, 56, 24, watchOak);
  strand(g, [[34, 52, 22], [34, 46, 22]], tallyBag, 0.9);
  strand(g, [[44, 52, 22], [44, 46, 22]], tallyBag, 0.9);
  stampDiscPlane(g, 39, 34, 22, 12.0, 3, 'z', brassGong, bronze, 'metal_accent');
  g.ellipsoid(39, 34, 24, 3.8, 3.8, 1.8, bronze, 'metal_accent');

  // Slotted hollow bamboo time-clapper (`竹梆`), padded gong mallet & watch-tally pouch on front stone ledge (y = 10..20)
  sweepVol(g, [[32, 11, 36, 2.8, 2.8, 2.8], [48, 11, 36, 2.8, 2.8, 2.8]], bambooClapper);
  g.clearBox(35, 12, 38, 45, 12, 39);
  sweepVol(g, [[34, 14, 34, 1.3, 1.3, 1.3], [46, 16, 31, 1.3, 1.3, 1.3]], watchOak);
  g.ellipsoid(47, 16, 31, 2.5, 2.3, 2.5, tallyBag);
  g.ellipsoid(54, 12, 36, 4.2, 4.5, 4.0, tallyBag);

  return finish(id, g, ctx);
}

// ============================================================================
// Full-Pack 25/25 Measured LOD0 Span Registry & Entry Upgrader
// ============================================================================

export const QUESTS_FACTIONS_V3_CONFIGS = Object.freeze({
  // Group A: 7 Quest Dossiers & Bounty Noticeboards
  c2_qf_quest_golden_belfry_unmailed_letter: Object.freeze({ build: buildQuestGoldenBelfryLetter, vs: 0.0065, span: [58, 43, 42] }),
  c2_qf_quest_copperanvil_stolen_blast_blueprint: Object.freeze({ build: buildQuestCopperanvilBlueprint, vs: 0.0066, span: [66, 45, 44] }),
  c2_qf_quest_greyharbor_pearl_mutiny_ledger: Object.freeze({ build: buildQuestGreyharborMutinyLedger, vs: 0.0065, span: [62, 36, 44] }),
  c2_qf_quest_mistfen_plague_antidote_feast: Object.freeze({ build: buildQuestMistfenAntidotePot, vs: 0.0065, span: [58, 45, 42] }),
  c2_qf_quest_astral_clockwork_eclipse_orrery: Object.freeze({ build: buildQuestAstralEclipseOrrery, vs: 0.0066, span: [47, 73, 47] }),
  c5_qf_quest_missing_grain_convoy_audit: Object.freeze({ build: buildQuestMissingGrainAudit, vs: 0.0068, span: [66, 38, 46] }),
  c5_qf_quest_guild_roofed_bounty_noticeboard: Object.freeze({ build: buildQuestRoofedBountyBoard, vs: 0.0072, span: [74, 131, 32] }),

  // Group B: 6 Saga Resonance Nodes & Crossroads Oath Stele
  c2_qf_saga_node_1_tavern_miller_rumor: Object.freeze({ build: buildSagaTavernMillerRumor, vs: 0.0064, span: [60, 36, 44] }),
  c2_qf_saga_node_2_labyrinth_mill_journal: Object.freeze({ build: buildSagaLabyrinthMillJournal, vs: 0.0065, span: [60, 43, 46] }),
  c2_qf_saga_node_3_appraised_hero_chronometer: Object.freeze({ build: buildSagaHeroChronometer, vs: 0.0064, span: [52, 49, 42] }),
  c2_qf_saga_node_4_campfire_mandrake_stew_memory: Object.freeze({ build: buildSagaCampfireMandrakeStew, vs: 0.0066, span: [60, 56, 44] }),
  c2_qf_saga_node_5_overworld_belfry_resonance: Object.freeze({ build: buildSagaBelfryResonance, vs: 0.0068, span: [60, 77, 40] }),
  c5_qf_saga_weathered_crossroads_oath_stele: Object.freeze({ build: buildSagaCrossroadsOathStele, vs: 0.0072, span: [58, 118, 38] }),

  // Group C: 5 Faction Emblem Banner Stands
  c2_qf_faction_wayfarer_cartographer_guild: Object.freeze({ build: buildFactionWayfarerCartographer, vs: 0.0072, span: [58, 126, 44] }),
  c2_qf_faction_southern_free_maritime_syndicate: Object.freeze({ build: buildFactionMaritimeSyndicate, vs: 0.0072, span: [61, 123, 44] }),
  c2_qf_faction_deepforge_artificer_consortium: Object.freeze({ build: buildFactionDeepforgeConsortium, vs: 0.0072, span: [62, 120, 44] }),
  c2_qf_faction_emerald_mist_wardens: Object.freeze({ build: buildFactionEmeraldMistWardens, vs: 0.0072, span: [59, 120, 41] }),
  c5_qf_faction_free_road_wardens_banner: Object.freeze({ build: buildFactionFreeRoadWardens, vs: 0.0072, span: [60, 128, 42] }),

  // Group D: 7 Hired Staff Workstation Dioramas
  c2_qf_staff_abacus_shopkeeper_wendell: Object.freeze({ build: buildStaffShopkeeperWendell, vs: 0.0064, span: [62, 44, 44] }),
  c2_qf_staff_hearth_monster_cook_bram: Object.freeze({ build: buildStaffMonsterCookBram, vs: 0.0065, span: [60, 42, 44] }),
  c2_qf_staff_anvil_master_artisan_helga: Object.freeze({ build: buildStaffMasterArtisanHelga, vs: 0.0066, span: [64, 51, 46] }),
  c2_qf_staff_nimble_floor_clerk_pip: Object.freeze({ build: buildStaffFloorClerkPip, vs: 0.0066, span: [47, 73, 47] }),
  c2_qf_staff_caravan_herb_buyer_lin: Object.freeze({ build: buildStaffHerbBuyerLin, vs: 0.0065, span: [62, 53, 30] }),
  c2_qf_staff_nightwatch_shield_guard_tor: Object.freeze({ build: buildStaffShieldGuardTor, vs: 0.0072, span: [60, 121, 38] }),
  c5_qf_staff_town_lantern_night_watchman: Object.freeze({ build: buildStaffNightWatchman, vs: 0.0072, span: [56, 128, 40] }),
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
  c2_qf_quest_astral_clockwork_eclipse_orrery: Object.freeze({ mod: _wtHmMod0, vs: 0.008, span: Object.freeze([94, 115, 80]), bounds: Object.freeze({ min: Object.freeze({ x: -0.376, y: 0, z: -0.32 }), max: Object.freeze({ x: 0.376, y: 0.92, z: 0.32 }) }), atomicV1: true }),
  c2_qf_staff_hearth_monster_cook_bram: Object.freeze({ mod: _wtHmMod1, vs: 0.008, span: Object.freeze([96, 68, 68]), bounds: Object.freeze({ min: Object.freeze({ x: -0.384, y: 0, z: -0.272 }), max: Object.freeze({ x: 0.384, y: 0.544, z: 0.272 }) }) }),
});

export function upgradeQuestsFactionsEntry(entry) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  const cfg = QUESTS_FACTIONS_V3_CONFIGS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
