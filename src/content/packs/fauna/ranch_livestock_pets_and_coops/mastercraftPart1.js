/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 08 Carbon-08: Part 1/2 V3 Mastercraft builders (18 entries:
 * 8 ranch facility props/coops at <= 0.008m & <= 1.20m + 10 articulated ranch livestock & poultry)
 * for `pack_c8_ranch_livestock_pets_and_coops`.
 */

import {
  grid,
  paint,
  strand,
  lathe,
  relief,
  finish,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { upgrade as _wtHmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './wt_03_long_timber_water_trough.js';

function finalizeProp(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

// ============================================================================
// PART A: 8 RANCH FACILITY PROPS & COOPS (rule.index === 1: vs <= 0.008m, max <= 1.20m, <= 3 DC)
// ============================================================================

// 1. Long Timber Water Trough with Brass Float Valve & Ladle (vs = 0.0076m, ~1.08m x 0.49m x 0.54m)
function buildLongTimberWaterTrough(id, ctx) {
  const vs = 0.0076;
  const g = grid(144, 66, 72, vs);
  const oak = paint('timber', 0x8b5e38);
  const darkOak = paint('timber', 0x563720);
  const endOak = paint('endgrain', 0xa27348);
  const bluestone = paint('ashlar', 0x5d656e);
  const iron = paint('metal', 0x3d434d);
  const brass = paint('metal', 0xd8a846);
  const copper = paint('metal', 0xc9703d);
  const waterDeep = paint('glaze', 0x3c8eb5);
  const waterRipple = paint('glaze', 0x7fd0eb);

  // Anti-mud bluestone sleeper blocks & notched oak cross-cradle skids (y = 0..16)
  for (const sx of [18, 114]) {
    g.box(sx, 0, 10, sx + 12, 6, 61, bluestone);
    g.box(sx + 2, 6, 12, sx + 10, 18, 59, darkOak);
  }
  g.box(18, 8, 32, 126, 12, 39, darkOak);

  // Heavy chamfered oak dug-out water trough body (x = 8..135, y = 15..46, z = 14..57)
  for (let y = 15; y <= 46; y += 1) {
    const flare = Math.floor((y - 15) / 8);
    g.box(8, y, 17 - flare, 135, y, 54 + flare, oak);
  }
  g.box(8, 15, 14, 11, 47, 57, endOak);
  g.box(132, 15, 14, 135, 47, 57, endOak);
  // Hollow trough basin & fill with rippled clear well-water
  g.clearBox(12, 22, 18, 131, 47, 53);
  for (let z = 18; z <= 53; z += 1) {
    for (let x = 12; x <= 110; x += 1) {
      const dist = Math.hypot((x - 54) * 0.6, z - 35);
      const waveTop = 41 + (Math.round(dist) % 5 === 0 ? 1 : 0);
      g.box(x, 22, z, x, waveTop, z, Math.round(dist) % 5 === 0 ? waterRipple : waterDeep);
    }
  }

  // Four riveted wrought-iron binding straps & front brass drainage bung plug
  for (const ix of [14, 50, 88, 127]) {
    g.box(ix, 14, 12, ix + 3, 47, 59, iron);
    g.clearBox(ix, 22, 18, ix + 3, 47, 53);
    g.set(ix + 1, 32, 59, 0xd8a846);
    g.set(ix + 1, 32, 12, 0xd8a846);
  }
  lathe(g, 34, 58, [[20, 3], [22, 2]], brass);
  g.box(32, 19, 55, 36, 23, 59, brass);

  // Right-end slotted oak baffle, copper ball-float valve & brass goose-neck supply spigot (x = 108..134)
  g.box(108, 22, 17, 111, 46, 54, darkOak);
  g.box(111, 22, 18, 131, 40, 53, waterDeep);
  g.ellipsoid(119, 41, 35, 6, 5, 6, copper);
  strand(g, [[119, 43, 35], [128, 48, 35], [133, 52, 35]], brass, 1);
  g.box(131, 47, 32, 136, 58, 39, brass);
  strand(g, [[134, 58, 35], [134, 63, 35], [126, 63, 35], [124, 57, 35]], brass, 1);

  // Side wooden peg & hanging turned oak drinking dipper ladle on front-left corner
  g.box(4, 38, 34, 8, 41, 37, brass);
  strand(g, [[5, 39, 35], [5, 25, 35]], darkOak, 1);
  lathe(g, 5, 35, [[18, 3], [24, 5]], oak);

  return finalizeProp(id, g, ctx);
}

// 2. Warm Straw Egg Incubator with Terracotta Heater & Tilted Glass Lid (vs = 0.0072m, ~0.82m x 0.65m x 0.62m)
function buildWarmStrawEggIncubator(id, ctx) {
  const vs = 0.0072;
  const g = grid(116, 92, 88, vs);
  const camphor = paint('timber', 0x92643a);
  const darkWood = paint('timber', 0x5c3b20);
  const terracotta = paint('tile', 0xb85a36);
  const straw = paint('thatch', 0xdfb952);
  const deepStraw = paint('thatch', 0xb58f34);
  const brass = paint('metal', 0xd8a846);
  const copper = paint('metal', 0xc86e3c);
  const glass = paint('glaze', 0x9ad8eb);
  const eggCream = paint('plaster', 0xf5efe0);
  const eggBrown = paint('glaze', 0xd49e72);
  const eggDuck = paint('glaze', 0xcfe3d0);

  // Insulated footed camphorwood brood cabinet (x = 10..98, z = 10..78, y = 0..56)
  for (const fx of [12, 90]) {
    for (const fz of [12, 70]) {
      g.box(fx, 0, fz, fx + 6, 8, fz + 6, darkWood);
    }
  }
  g.box(10, 8, 10, 98, 56, 78, camphor);
  for (const cx of [10, 95]) {
    for (const cz of [10, 75]) {
      g.box(cx, 8, cz, cx + 3, 56, cz + 3, brass);
    }
  }

  // Lower terracotta warm-water chamber front plate, brass handles & right-side copper fill funnel
  g.box(18, 13, 78, 90, 27, 80, terracotta);
  relief(g, 20, 14, 80, 68, 11, darkWood);
  for (const hx of [34, 72]) {
    g.box(hx, 19, 81, hx + 4, 21, 83, brass);
  }
  // Right-side copper hot-water fill pipe, funnel & brass thermometer gauge (x = 98..111)
  g.box(98, 18, 40, 108, 23, 46, copper);
  g.box(105, 23, 41, 109, 44, 45, copper);
  lathe(g, 107, 43, [[44, 2], [51, 6]], brass);
  g.box(98, 30, 56, 100, 52, 64, brass);
  g.box(100, 33, 59, 101, 49, 61, terracotta);

  // Hollow upper brooding chamber & sculpt thick woven golden straw nest + 12 poultry eggs
  g.clearBox(15, 32, 15, 93, 57, 73);
  for (let z = 15; z <= 73; z += 1) {
    for (let x = 15; x <= 93; x += 1) {
      const rim = Math.min(x - 15, 93 - x, z - 15, 73 - z);
      const tx = Math.floor(x / 4), tz = Math.floor(z / 4);
      const sh = rim < 6 ? 42 - Math.floor(rim / 2) : 38 + ((tx + tz) % 3 === 0 ? 1 : 0);
      g.box(x, 32, z, x, sh, z, (tx + tz) % 4 === 0 ? deepStraw : straw);
    }
  }
  const eggTones = [eggCream, eggBrown, eggDuck];
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const ex = 27 + col * 18;
      const ez = 26 + row * 18;
      const tone = eggTones[(row + col) % 3];
      g.ellipsoid(ex, 42, ez, 4, 6, 4, tone);
    }
  }

  // Hinged tilted wood-framed glass observation lid propped open at ~28 degrees + brass stay prop
  for (let s = 0; s <= 62; s += 1) {
    const z = 12 + Math.round(s * 0.94);
    const y = 56 + Math.round(s * 0.52);
    const isFrame = s < 5 || s > 57;
    for (let x = 10; x <= 98; x += 1) {
      const mullion = x < 16 || x > 92 || Math.abs(x - 54) <= 2;
      g.box(x, y, z, x, y + 2, z + 1, (isFrame || mullion) ? darkWood : glass);
    }
  }
  // Brass lid prop stay connecting right rim to open lid frame
  strand(g, [[95, 55, 62], [95, 83, 64]], brass, 1);

  return finalizeProp(id, g, ctx);
}

// 3. Swivel Fleece Shearing Stand with Leather Neck Cradle & Wool Basket (vs = 0.0076m, ~0.88m x 1.03m x 0.77m)
function buildSwivelFleeceShearingStand(id, ctx) {
  const vs = 0.0076;
  const g = grid(118, 138, 104, vs);
  const oak = paint('timber', 0xa27446);
  const darkOak = paint('timber', 0x624124);
  const iron = paint('metal', 0x454c56);
  const steel = paint('metal', 0xb6c2cf);
  const brass = paint('metal', 0xd8a846);
  const leather = paint('silk', 0x7c3e24);
  const wicker = paint('thatch', 0x9c7b45);
  const fleece = paint('plaster', 0xf4eee0);

  // Heavy cruciform oak stabilizer base & iron floor anchor shoes (center x = 50, z = 52, y = 0..12)
  g.box(10, 0, 46, 90, 8, 58, darkOak);
  g.box(44, 0, 12, 56, 8, 92, darkOak);
  for (const [bx, bz] of [[10, 46], [84, 46], [44, 12], [44, 86]]) {
    g.box(bx, 0, bz, bx + 6, 9, bz + 6, iron);
  }
  for (const s of [-1, 1]) {
    strand(g, [[50 + s * 26, 7, 52], [50 + s * 14, 18, 52]], darkOak, 2);
    strand(g, [[50, 7, 52 + s * 26], [50, 18, 52 + s * 14]], darkOak, 2);
  }

  // Central pedestal hub, visible brass ball-bearing swivel ring & grooved circular oak turntable
  lathe(g, 50, 52, [[8, 14], [18, 11], [23, 18]], iron);
  for (let deg = 0; deg < 360; deg += 20) {
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(50 + Math.round(17 * Math.cos(rad)), 24, 52 + Math.round(17 * Math.sin(rad)), 2, 2, 2, brass);
  }
  lathe(g, 50, 52, [[25, 36], [31, 37]], oak);
  // Anti-slipplank grooves & brass locking pin on turntable deck
  for (let x = 20; x <= 80; x += 8) {
    g.box(x, 31, 24, x + 1, 32, 80, darkOak);
  }
  g.box(12, 22, 50, 16, 29, 54, brass);

  // Upright oak & iron positioning stanchion rising to padded oxhide neck-yoke cradle (y = 31..135)
  g.box(46, 31, 17, 54, 120, 23, darkOak);
  g.box(45, 68, 16, 55, 73, 24, iron);
  g.box(46, 116, 22, 54, 121, 44, darkOak);
  // U-curved soft oxhide leather neck rest & brass buckle tether
  for (let deg = -110; deg <= 110; deg += 8) {
    const rad = (deg * Math.PI) / 180;
    const nx = 50 + Math.round(12 * Math.sin(rad));
    const nz = 48 - Math.round(10 * Math.cos(rad));
    g.ellipsoid(nx, 124, nz, 3, 4, 3, leather);
  }
  strand(g, [[38, 125, 52], [44, 134, 54], [56, 134, 54], [62, 125, 52]], leather, 1);
  g.box(49, 133, 53, 52, 136, 56, brass);

  // Side tool holster rail with forged steel bow-spring wool shears & wooden brush (x = 55..74)
  g.box(54, 86, 17, 74, 90, 22, darkOak);
  g.ellipsoid(66, 92, 20, 3, 3, 2, iron);
  strand(g, [[64, 89, 20], [62, 70, 20]], steel, 1);
  strand(g, [[68, 89, 20], [70, 70, 20]], steel, 1);

  // Connected right-side bamboo fleece basket overflowing with sheared cream wool tufts (x = 80..112)
  g.box(74, 2, 46, 96, 5, 58, darkOak);
  lathe(g, 96, 52, [[5, 11], [20, 14], [32, 15]], wicker);
  for (const [wx, wy, wz, wr] of [[93, 34, 50, 7], [100, 35, 54, 6], [95, 38, 55, 5], [90, 33, 56, 6]]) {
    g.ellipsoid(wx, wy, wz, wr, 5, wr, fleece);
  }

  return finalizeProp(id, g, ctx);
}

// 4. Double-Tier Four-Cubby Shingled Nesting Coop & Boarding Ramp (vs = 0.0076m, ~1.02m x 1.09m x 0.71m)
function buildDoubleTierNestingCoop(id, ctx) {
  const vs = 0.0076;
  const g = grid(136, 146, 96, vs);
  const pine = paint('timber', 0xa87c4c);
  const darkPine = paint('timber', 0x6b4728);
  const shingle = paint('tile', 0x8f432e);
  const straw = paint('thatch', 0xe2c155);
  const birch = paint('timber', 0xcbb082);
  const eggWhite = paint('plaster', 0xf6f1e4);
  const eggBrown = paint('glaze', 0xd6a172);
  const brass = paint('metal', 0xd6a444);

  // Four raised damp-proof pine corner posts (x = 12..106, z = 12..62, y = 0..118)
  for (const px of [12, 100]) {
    for (const pz of [12, 56]) {
      g.box(px, 0, pz, px + 6, 118, pz + 6, darkPine);
    }
  }

  // Two-tier x two-bay pine nesting box carcass (Tier 1 y = 18..64, Tier 2 y = 66..114)
  g.box(12, 18, 12, 106, 114, 62, pine);
  g.box(12, 18, 12, 106, 114, 16, darkPine);
  g.box(57, 20, 16, 61, 113, 61, darkPine);
  g.box(12, 64, 12, 106, 68, 66, darkPine);
  g.box(12, 16, 12, 106, 20, 66, darkPine);

  // Carve 4 arched nesting cubby doorways & populate with golden straw nests, fresh eggs & front roll trays
  for (const baseY of [20, 68]) {
    // Front rolled-egg collection trough & cantilevered birch landing perch bar
    g.box(12, baseY - 2, 62, 106, baseY + 5, 72, darkPine);
    g.clearBox(15, baseY + 1, 63, 103, baseY + 6, 70);
    for (const px of [24, 92]) {
      g.box(px, baseY - 1, 70, px + 3, baseY + 2, 82, darkPine);
    }
    g.box(14, baseY + 1, 80, 104, baseY + 3, 83, birch);

    for (const bayX of [18, 63]) {
      const cx = bayX + 18;
      g.clearBox(bayX + 2, baseY + 2, 18, bayX + 34, baseY + 34, 63);
      // Arched top trim on doorway
      for (let dx = -16; dx <= 16; dx += 1) {
        const arch = Math.round(7 * Math.sqrt(Math.max(0, 1 - (dx / 16) * (dx / 16))));
        g.box(cx + dx, baseY + 30 + arch, 58, cx + dx, baseY + 42, 62, pine);
      }
      // Woven golden straw lining inside cubby + 3 eggs + 1 rolled egg in front tray
      g.box(bayX + 2, baseY + 1, 18, bayX + 34, baseY + 7, 60, straw);
      g.ellipsoid(cx - 6, baseY + 10, 38, 4, 5, 4, eggWhite);
      g.ellipsoid(cx + 5, baseY + 10, 42, 4, 5, 4, eggBrown);
      g.ellipsoid(cx, baseY + 10, 30, 4, 5, 4, eggBrown);
      g.ellipsoid(cx + 4, baseY + 3, 66, 3, 4, 3, eggWhite);
    }
  }

  // Cleated diagonal chicken boarding ramp ascending from ground (x = 128, y = 0) up to Tier 2 perch (x = 102, y = 69)
  for (let s = 0; s <= 36; s += 1) {
    const t = s / 36;
    const rx = Math.round(128 - t * 26);
    const ry = Math.round(t * 69);
    g.box(rx - 2, ry, 72, rx + 2, ry + 2, 88, pine);
    if (s % 5 === 0) {
      g.box(rx - 1, ry + 3, 73, rx + 1, ry + 4, 87, birch);
    }
  }
  g.box(124, 0, 72, 130, 3, 88, darkPine);

  // Overhanging red-shingle pitched gable roof & brass ventilation louver (y = 114..143)
  for (let z = 6; z <= 68; z += 1) {
    const rise = Math.round(25 * (1 - Math.abs(z - 37) / 32));
    if (z >= 12 && z <= 62) {
      g.box(12, 114, z, 106, 114 + rise, z, pine);
    }
    g.box(6, 114 + rise, z, 112, 117 + rise, z, shingle);
  }
  g.box(105, 124, 34, 107, 131, 40, brass);

  return finalizeProp(id, g, ctx);
}

// 5. Roofed Mineral Pink Rock-Salt Lick Standing Rack (vs = 0.0074m, ~0.67m x 0.99m x 0.61m)
function buildMineralSaltLickRack(id, ctx) {
  const vs = 0.0074;
  const g = grid(92, 136, 84, vs);
  const postWood = paint('timber', 0x7d5434);
  const darkRoof = paint('tile', 0x563720);
  const granite = paint('ashlar', 0x767470);
  const iron = paint('metal', 0x474e57);
  const brass = paint('metal', 0xd6a444);
  const saltRose = paint('glaze', 0xe8969e);
  const saltCore = paint('glaze', 0xc96b75);
  const hay = paint('thatch', 0xd6b44a);

  // Stepped dressed granite foundation plinth & iron post collar (x = 18..73, z = 18..65, y = 0..14)
  g.box(18, 0, 18, 73, 7, 65, granite);
  g.box(26, 7, 26, 65, 13, 57, granite);
  g.box(37, 13, 35, 54, 18, 48, iron);

  // Stout peeled-pine upright column & diagonal rain-hood knee braces (y = 14..116)
  g.box(40, 14, 37, 51, 116, 46, postWood);
  for (const s of [-1, 1]) {
    strand(g, [[45, 92, 41], [45 + s * 22, 110, 41]], postWood, 2);
    strand(g, [[45, 92, 41], [45, 110, 41 + s * 18]], postWood, 2);
  }

  // Mid-height mortised oak cradle tray (y = 48..55) & translucent rose-pink rock-salt block (y = 55..84)
  g.box(22, 48, 22, 69, 55, 61, postWood);
  g.box(21, 51, 21, 70, 54, 62, iron);
  // Sculpt mineral salt block with smooth tongue-licked concave hollow on +Z/+X faces & iron center spindle
  for (let y = 55; y <= 84; y += 1) {
    for (let z = 27; z <= 56; z += 1) {
      for (let x = 27; x <= 64; x += 1) {
        const lickHollow = Math.hypot((x - 46) * 0.7, y - 70, (z - 57) * 1.15);
        if (lickHollow < 11) continue;
        const inner = lickHollow < 14;
        g.set(x, y, z, inner ? saltCore(x, y, z) : saltRose(x, y, z));
      }
    }
  }
  g.box(44, 55, 40, 47, 88, 43, iron);
  g.ellipsoid(45, 88, 41, 4, 2, 4, brass);

  // Side lower sweet-clover hay pocket basket attached to post (x = 52..76, y = 20..38)
  g.box(51, 22, 32, 74, 34, 52, postWood);
  g.ellipsoid(63, 35, 42, 9, 4, 8, hay);

  // Double-pitched dark-cedar shingle weather hood & brass ridge cap (y = 108..134)
  for (let z = 12; z <= 71; z += 1) {
    const rise = Math.round(21 * (1 - Math.abs(z - 41.5) / 30.5));
    if (z >= 22 && z <= 61) {
      g.box(16, 109, z, 75, 109 + rise, z, postWood);
    }
    g.box(10, 109 + rise, z, 81, 112 + rise, z, darkRoof);
  }
  g.box(10, 131, 40, 81, 134, 43, brass);

  return finalizeProp(id, g, ctx);
}

// 6. V-Slatted Double-Sided Beechwood Hay Manger & Oat Box (vs = 0.0078m, ~0.86m x 0.72m x 0.48m)
function buildSlattedWoodHayManger(id, ctx) {
  const vs = 0.0078;
  const g = grid(114, 96, 66, vs);
  const beech = paint('timber', 0x94663c);
  const darkWood = paint('timber', 0x5c3c22);
  const iron = paint('metal', 0x454c55);
  const brass = paint('metal', 0xd6a444);
  const hayBale = paint('timber', 0xd8b448);
  const alfalfa = paint('timber', 0x76943c);
  const hayTuft = paint('thatch', 0xe2c152);

  // Sturdy mortised beechwood A-frame end trestles & spilled-chaff catch trough (x = 6..96, z = 8..57, y = 0..90)
  for (const ex of [8, 88]) {
    for (let step = 0; step < 9; step += 1) {
      const y0 = step * 4;
      g.box(ex, y0, 10 + step, ex + 4, y0 + 4, 15 + step, darkWood);
      g.box(ex, y0, 50 - step, ex + 4, y0 + 4, 55 - step, darkWood);
    }
    g.box(ex - 1, 32, 18, ex + 5, 36, 47, iron);
    for (let step = 0; step < 13; step += 1) {
      const y0 = 36 + step * 4;
      g.box(ex, y0, 23 - step, ex + 4, y0 + 4, 27 - step, darkWood);
      g.box(ex, y0, 38 + step, ex + 4, y0 + 4, 42 + step, darkWood);
    }
    g.box(ex, 86, 10, ex + 4, 90, 55, darkWood);
  }

  // Lower chaff & fallen clover catch tray (y = 28..35)
  g.box(6, 28, 16, 94, 35, 49, beech);
  g.clearBox(13, 31, 20, 87, 36, 45);
  g.box(13, 31, 20, 87, 33, 45, hayTuft);

  // Top front/back rails & 8 stepped mortised V-slat beechwood fodder bars per side
  g.box(6, 86, 9, 94, 91, 14, darkWood);
  g.box(6, 86, 51, 94, 91, 56, darkWood);
  for (let i = 0; i < 8; i += 1) {
    const sx = 16 + i * 9;
    for (let step = 0; step < 13; step += 1) {
      const y0 = 35 + step * 4;
      g.box(sx, y0, 23 - step, sx + 2, y0 + 4, 25 - step, beech);
      g.box(sx, y0, 40 + step, sx + 2, y0 + 4, 42 + step, beech);
    }
  }

  // Layered golden meadow hay & green alfalfa fodder packed inside V-crib
  for (let step = 0; step < 8; step += 1) {
    const y0 = 36 + step * 6;
    const hs = 6 + Math.floor(step * 1.8);
    g.box(13, y0, 32 - hs, 87, y0 + 5, 33 + hs, step % 3 === 1 ? alfalfa : hayBale);
  }
  for (const [cx, cz, tone] of [[26, 28, hayTuft], [48, 37, alfalfa], [70, 29, hayTuft]]) {
    g.ellipsoid(cx, 84, cz, 10, 4, 6, tone);
  }

  // Right-end bolted oak oat-grain hopper & brass scoop cup (x = 93..108, y = 34..56)
  g.box(93, 34, 20, 108, 52, 45, darkWood);
  g.clearBox(96, 40, 23, 105, 53, 42);
  g.box(96, 40, 23, 105, 48, 42, hayBale);
  lathe(g, 100, 33, [[48, 3], [54, 4]], brass);

  return finalizeProp(id, g, ctx);
}

// 7. Two-Story Octagonal Dovecote Homing Perch & Brass Weathervane (vs = 0.0075m, ~0.70m x 1.11m x 0.70m)
function buildDovecoteHomingPerch(id, ctx) {
  const vs = 0.0075;
  const g = grid(96, 150, 96, vs);
  const pine = paint('timber', 0x845836);
  const darkWood = paint('timber', 0x52341e);
  const creamWall = paint('plaster', 0xede4d0);
  const slate = paint('tile', 0x48586b);
  const bluestone = paint('ashlar', 0x626972);
  const birch = paint('timber', 0xcbb082);
  const brass = paint('metal', 0xdca944);
  const terracotta = paint('glaze', 0xb25c36);

  // Square-stepped bluestone pedestal plinth & diagonal knee-braced pine column (y = 0..56)
  g.box(24, 0, 24, 72, 6, 72, bluestone);
  g.box(30, 6, 30, 66, 12, 66, bluestone);
  g.box(43, 12, 43, 53, 58, 53, pine);
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    strand(g, [[48 + dx * 15, 11, 48 + dz * 15], [48 + dx * 5, 28, 48 + dz * 5]], darkWood, 2);
    strand(g, [[48 + dx * 4, 42, 48 + dz * 4], [48 + dx * 20, 57, 48 + dz * 20]], darkWood, 2);
  }

  // Cantilevered gallery deck with grain feeder cup & hanging brass arrival bell (y = 56..61)
  g.box(18, 56, 18, 78, 60, 78, darkWood);
  lathe(g, 48, 73, [[61, 4], [65, 5]], terracotta);
  g.ellipsoid(48, 65, 73, 3, 1, 3, brass);
  g.box(72, 51, 47, 74, 57, 49, darkWood);
  lathe(g, 73, 48, [[44, 5], [48, 3], [51, 2]], brass);

  // Two-story cream-plastered dovecote house with corner timber quoins (Tier 1 y = 61..86, Tier 2 y = 89..114)
  g.box(26, 61, 26, 70, 86, 70, creamWall);
  g.box(23, 86, 23, 73, 89, 73, darkWood);
  g.box(27, 89, 27, 69, 114, 69, creamWall);

  // Carve arched homing recesses on 4 cardinal faces & project cantilevered birch landing perches
  for (const [tierY, dirList] of [[63, [[0, 1], [0, -1], [1, 0], [-1, 0]]], [91, [[0, 1], [0, -1]]]]) {
    for (const [dx, dz] of dirList) {
      const px = 48 + dx * 20;
      const pz = 48 + dz * 20;
      g.clearBox(px - 4, tierY, pz - 4, px + 4, tierY + 13, pz + 4);
      g.box(px - 4, tierY, pz - 4, px + 4, tierY + 2, pz + 4, birch);
      strand(g, [[48 + dx * 18, tierY + 1, 48 + dz * 18], [48 + dx * 35, tierY + 1, 48 + dz * 35]], birch, 1);
      if (dx !== 0) {
        g.box(48 + dx * 33, tierY, 42, 48 + dx * 35, tierY + 2, 54, birch);
      } else {
        g.box(42, tierY, 48 + dz * 33, 54, tierY + 2, 48 + dz * 35, birch);
      }
    }
  }

  // Steep hipped slate spire roof & rooftop brass homing-dove weathervane (y = 114..148)
  for (let step = 0; step <= 24; step += 1) {
    const r = Math.max(2, 26 - step);
    g.box(48 - r, 114 + step, 48 - r, 48 + r, 115 + step, 48 + r, slate);
  }
  g.box(47, 138, 47, 49, 147, 49, brass);
  g.box(38, 143, 48, 58, 144, 48, brass);
  g.ellipsoid(48, 146, 48, 3, 2, 6, brass);
  strand(g, [[48, 147, 47], [42, 148, 45]], brass, 1);
  strand(g, [[48, 147, 47], [54, 148, 45]], brass, 1);

  return finalizeProp(id, g, ctx);
}

// 8. Three-Super Stacked Cedar Apiary with Exposed Honeycomb & Smoker (vs = 0.0074m, LOD0 <= 24k, LOD1 <= 8.5k, draws = 1)
function shiftRgb(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function paintApiaryBlock(hex, sx = 8, sy = 6, sz = 8, distant = false) {
  if (distant) return () => hex;
  const tones = [shiftRgb(hex, -18), hex, shiftRgb(hex, 14), shiftRgb(hex, 24)];
  return (x, y, z) => {
    const bx = Math.floor(x / sx);
    const by = Math.floor(y / sy);
    const bz = Math.floor(z / sz);
    return tones[(((bx + by * 2 + bz * 3) % 4) + 4) % 4];
  };
}

function buildMultiBoxCedarApiary(id, ctx) {
  const vs = 0.0074;
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(118, 138, 98, vs);
  const cedar = paintApiaryBlock(0xb87a42, 10, 6, 10, isDistant);
  const darkCedar = paintApiaryBlock(0x6b4322, 10, 6, 10, isDistant);
  const skyPaint = paintApiaryBlock(0xcfe0e8, 10, 6, 10, isDistant);
  const tinRoof = paintApiaryBlock(0x7e8a96, 12, 4, 8, isDistant);
  const brass = paintApiaryBlock(0xd8a846, 8, 6, 8, isDistant);
  const copper = paintApiaryBlock(0xc66d3b, 6, 6, 6, isDistant);
  const honeyGold = paintApiaryBlock(0xf0af24, 6, 6, 8, isDistant);
  const cloverMeadow = paintApiaryBlock(0x4b823c, 12, 4, 12, isDistant);
  const leather = paintApiaryBlock(0x5c3622, 6, 6, 6, isDistant);

  // Damp-proof clover-bordered apiary base & 4 mortised dark-cedar stand legs (exact minY = 0)
  g.box(8, 0, 12, 108, 3, 84, cloverMeadow);
  for (const lx of [14, 74]) {
    for (const lz of [18, 70]) {
      g.box(lx, 4, lz, lx + 7, 21, lz + 7, darkCedar);
    }
  }
  g.box(12, 20, 16, 84, 24, 82, darkCedar);
  // Even-stepped front bee alighting board (z = 76..86)
  for (let s = 0; s < 5; s += 1) {
    g.box(20, 23 - s, 76 + s * 2, 76, 24 - s, 77 + s * 2, cedar);
  }

  // Three stacked Langstroth cedar hive supers with overhanging weather rims & side grip cleats
  const supers = [
    [25, 51, cedar],
    [53, 79, skyPaint],
    [81, 107, cedar],
  ];
  for (const [y0, y1, boxPaint] of supers) {
    g.box(16, y0, 20, 80, y1, 76, boxPaint);
    g.box(14, y1, 18, 82, y1 + 1, 78, darkCedar);
    g.box(14, y0 + 10, 38, 15, y0 + 15, 58, darkCedar);
    g.box(81, y0 + 10, 38, 82, y0 + 15, 58, darkCedar);
  }
  // Recessed dark hive entrance slot & golden propolis/honey drip on alighting board
  g.clearBox(30, 25, 74, 66, 28, 77);
  g.box(30, 25, 73, 66, 28, 73, 0x261d16);
  g.box(44, 24, 76, 54, 25, 81, honeyGold);

  // Top super honeycomb frames (at LOD0: 4 crisp removable frames with 1 lifted; at LOD1: consolidated block)
  if (isDistant) {
    g.box(22, 92, 26, 74, 108, 70, honeyGold);
    g.box(58, 100, 25, 65, 113, 71, honeyGold);
  } else {
    g.clearBox(20, 88, 24, 76, 108, 72);
    for (let f = 0; f < 4; f += 1) {
      const fx = 23 + f * 13;
      const lift = f === 3 ? 6 : 0;
      g.box(fx, 89 + lift, 26, fx + 8, 105 + lift, 70, honeyGold);
      g.box(fx, 106 + lift, 24, fx + 8, 107 + lift, 72, cedar);
    }
  }

  // Clean 2-cell terraced galvanized-tin gabled hive cover & brass ridge cap (y = 108..134)
  for (let z = 16; z <= 78; z += 2) {
    const rise = 2 * Math.round((16 * (1 - Math.abs(z - 47) / 33)) / 2);
    if (z >= 20 && z <= 74) {
      g.box(14, 108, z, 68, 112 + rise, Math.min(78, z + 1), darkCedar);
    }
    g.box(11, 112 + rise, z, 72, 115 + rise, Math.min(78, z + 1), tinRoof);
  }
  g.box(11, 129, 45, 72, 133, 49, brass);

  // Right-side beekeeper shelf holding copper-and-leather bellows bee-smoker (x = 80..106)
  g.box(80, 20, 32, 106, 24, 64, darkCedar);
  g.box(91, 25, 43, 101, 45, 53, copper);
  g.box(93, 45, 45, 99, 52, 51, copper);
  g.box(95, 52, 47, 97, 56, 49, brass);
  g.box(84, 27, 43, 90, 43, 53, leather);
  g.box(83, 27, 42, 85, 43, 54, darkCedar);

  return finalizeProp(id, g, ctx);
}

// ============================================================================
// PART B: 10 ARTICULATED RANCH LIVESTOCK & POULTRY (rule.index === 3: quadruped & avian)
// ============================================================================

function buildRanchQuadruped(id, ctx, cfg) {
  const {
    vs,
    hipY,
    hipZ,
    pelvisR,
    torsoR,
    torsoLen,
    legX,
    upperLen,
    lowerLen,
    upperR,
    lowerR,
    hoofR,
    bend = 4,
    neckDY,
    neckDZ,
    neckR,
    headR,
    headLen,
    snoutR,
    jawDrop,
    earX,
    earY,
    earZ,
    tailSegs,
    coatFn,
    hoofPaint,
    tailFn,
    sculptPelvisExtra,
    sculptTorsoExtra,
    sculptNeckExtra,
    sculptHeadExtra,
    sculptJaw,
    sculptEar,
    solve,
  } = cfg;

  const model = rig(id, vs, 'quadruped', ctx, solve ? { solve } : {});
  const { bone, complete } = model;

  bone('root', null, [0, 0, 0]);

  // 1. Pelvis
  const [rxP, ryP, rzP] = pelvisR;
  bone(
    'pelvis',
    'root',
    [0, hipY, -hipZ],
    [rxP * 2 + 12, ryP * 2 + 18, rzP * 2 + 12],
    [rxP + 6, ryP + 9, rzP + 6],
    (g, x, y, z) => {
      g.ellipsoid(x, y, z, rxP, ryP, rzP, coatFn);
      sculptPelvisExtra?.(g, x, y, z);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  // 2. Torso (origin placed 3 cells inside front of pelvis!)
  const [rxT, ryT, rzT] = torsoR;
  const torsoOriginZ = -hipZ + rzP - 3;
  const chestZ = torsoOriginZ + torsoLen;
  bone(
    'torso',
    'pelvis',
    [0, hipY, torsoOriginZ],
    [rxT * 2 + 16, ryT * 2 + 22, torsoLen + rzT * 2 + 14],
    [rxT + 8, ryT + 8, 6],
    (g, x, y, z) => {
      strand(g, [[x, y, z], [x, y, z + torsoLen]], coatFn, Math.min(rxT, ryT) - 1);
      g.ellipsoid(x, y, z + Math.round(torsoLen * 0.55), rxT, ryT, rzT, coatFn);
      sculptTorsoExtra?.(g, x, y, z, torsoLen);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  // 3. Neck (`neck_0`, origin inside front chest of torso)
  const neckOriginY = hipY + Math.round(ryT * 0.25);
  const neckOriginZ = torsoOriginZ + Math.round(torsoLen * 0.55) + rzT - 3;
  bone(
    'neck_0',
    'torso',
    [0, neckOriginY, neckOriginZ],
    [neckR * 2 + 18, Math.abs(neckDY) + neckR * 2 + 20, Math.abs(neckDZ) + neckR * 2 + 18],
    [neckR + 9, neckR + 8, neckR + 5],
    (g, x, y, z) => {
      strand(g, [[x, y, z], [x, y + neckDY, z + neckDZ]], coatFn, neckR);
      sculptNeckExtra?.(g, x, y, z, neckDY, neckDZ);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  // 4. Head (origin at exact endpoint of neck_0!)
  const headOriginY = neckOriginY + neckDY;
  const headOriginZ = neckOriginZ + neckDZ;
  bone(
    'head',
    'neck_0',
    [0, headOriginY, headOriginZ],
    [headR * 2 + 34, headR * 2 + 36, headLen + snoutR * 2 + 26],
    [headR + 17, headR + 12, 10],
    (g, x, y, z) => {
      g.ellipsoid(x, y, z + Math.round(headLen * 0.35), headR, headR, Math.round(headLen * 0.55), coatFn);
      strand(g, [[x, y, z], [x, y - 1, z + headLen]], coatFn, snoutR);
      sculptHeadExtra?.(g, x, y, z, headLen);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  // 5. Jaw (origin inside lower head)
  bone(
    'jaw',
    'head',
    [0, headOriginY - jawDrop, headOriginZ + 3],
    [snoutR * 2 + 12, 22, headLen + 16],
    [snoutR + 6, 12, 4],
    (g, x, y, z) => {
      sculptJaw(g, x, y, z, headLen);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  // 6. Ears (`ear_L`, `ear_R`) & 4 Articulated Legs + Hooves
  const frontHipZ = torsoOriginZ + Math.round(torsoLen * 0.72);
  const backHipZ = -hipZ - Math.round(rzP * 0.2);

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    bone(
      `ear_${side}`,
      'head',
      [s * earX, headOriginY + earY, headOriginZ + earZ],
      [26, 28, 24],
      [13, 6, 12],
      (g, x, y, z) => {
        sculptEar(g, x, y, z, s, side);
        g.pruneFloatingVoxels({ policy: 'largest_component' });
      }
    );

    for (const front of [true, false]) {
      const legKey = `leg_${front ? 'F' : 'B'}${side}`;
      const hz = front ? frontHipZ : backHipZ;
      const hx = s * legX;
      const kneeDZ = front ? -bend : bend;
      const legTopY = hipY - 2;

      bone(
        `${legKey}_upper`,
        front ? 'torso' : 'pelvis',
        [hx, legTopY, hz],
        [upperR * 2 + 10, upperLen + upperR * 2 + 10, Math.abs(kneeDZ) * 2 + upperR * 2 + 10],
        [upperR + 5, upperLen + upperR + 4, Math.abs(kneeDZ) + upperR + 5],
        (g, x, y, z) => {
          strand(g, [[x, y, z], [x, y - upperLen, z + kneeDZ]], coatFn, upperR);
          g.ellipsoid(x, y - 2, z, upperR + 1, upperR + 2, upperR + 1, coatFn);
          g.pruneFloatingVoxels({ policy: 'largest_component' });
        }
      );

      const kneeY = legTopY - upperLen;
      const kneeZ = hz + kneeDZ;
      bone(
        `${legKey}_lower`,
        `${legKey}_upper`,
        [hx, kneeY, kneeZ],
        [lowerR * 2 + 10, lowerLen + lowerR * 2 + 10, Math.abs(kneeDZ) * 2 + lowerR * 2 + 10],
        [lowerR + 5, lowerLen + lowerR + 4, Math.abs(kneeDZ) + lowerR + 5],
        (g, x, y, z) => {
          strand(g, [[x, y, z], [x, y - lowerLen, z - kneeDZ]], coatFn, lowerR);
          g.pruneFloatingVoxels({ policy: 'largest_component' });
        }
      );

      const ankleY = kneeY - lowerLen;
      bone(
        `hoof_${front ? 'F' : 'B'}${side}`,
        `${legKey}_lower`,
        [hx, ankleY, hz],
        [hoofR * 2 + 10, ankleY + hoofR + 8, hoofR * 2 + 12],
        [hoofR + 5, ankleY + 2, hoofR + 4],
        (g, x, y, z) => {
          strand(g, [[x, y, z], [x, 2, z + 1]], hoofPaint, hoofR);
          g.ellipsoid(x, 2, z + 2, hoofR + 1, 2, hoofR + 2, hoofPaint);
          g.pruneFloatingVoxels({ policy: 'largest_component' });
        }
      );
    }
  }

  // 7. Three-Segment Articulated Tail (`tail_0`, `tail_1`, `tail_2`)
  let tx = 0;
  let ty = hipY + Math.round(ryP * 0.25);
  let tz = -hipZ - rzP + 2;
  for (let j = 0; j < 3; j += 1) {
    const [dx, dy, dz, tr, segPaint] = tailSegs[j];
    bone(
      `tail_${j}`,
      j === 0 ? 'pelvis' : `tail_${j - 1}`,
      [tx, ty, tz],
      [Math.abs(dx) * 2 + tr * 2 + 10, Math.abs(dy) * 2 + tr * 2 + 10, Math.abs(dz) * 2 + tr * 2 + 10],
      [Math.abs(dx) + tr + 5, Math.abs(dy) + tr + 5, Math.abs(dz) + tr + 5],
      (g, x, y, z) => {
        strand(g, [[x, y, z], [x + dx, y + dy, z + dz]], segPaint || tailFn || coatFn, tr);
        g.pruneFloatingVoxels({ policy: 'largest_component' });
      }
    );
    tx += dx;
    ty += dy;
    tz += dz;
  }

  return complete();
}

// 9. Holstein Dairy Cow (`黑白花奶牛`, quadruped, vs = 0.019m)
function buildHolsteinDairyCow(id, ctx) {
  const whiteFur = paint('fur', 0xf3f0e6);
  const blackPatch = paint('fur', 0x25262b);
  const pink = paint('glaze', 0xe59d97);
  const horn = paint('timber', 0xdccaa8);
  const hoof = paint('ashlar', 0x352f2b);
  const collarRed = paint('silk', 0xa62c2b);
  const brass = paint('metal', 0xdba944);

  const piedCoat = (x, y, z) => {
    const patch = Math.sin(x * 0.19 + z * 0.14) + Math.cos(y * 0.17 - z * 0.21);
    return patch > 0.35 ? blackPatch(x, y, z) : whiteFur(x, y, z);
  };

  return buildRanchQuadruped(id, ctx, {
    vs: 0.019,
    hipY: 42,
    hipZ: 22,
    pelvisR: [13, 14, 17],
    torsoR: [14, 15, 22],
    torsoLen: 26,
    legX: 9,
    upperLen: 18,
    lowerLen: 16,
    upperR: 4,
    lowerR: 2,
    hoofR: 2,
    bend: 4,
    neckDY: 12,
    neckDZ: 12,
    neckR: 7,
    headR: 8,
    headLen: 15,
    snoutR: 5,
    jawDrop: 5,
    earX: 7,
    earY: 4,
    earZ: 3,
    tailSegs: [
      [0, -7, -5, 2, whiteFur],
      [0, -9, -3, 2, whiteFur],
      [0, -7, -2, 3, blackPatch],
    ],
    coatFn: piedCoat,
    hoofPaint: hoof,
    sculptPelvisExtra(g, x, y, z) {
      // Full dairy udder & 4 teats beneath pelvis
      g.ellipsoid(x, y - 12, z + 2, 6, 5, 7, pink);
      for (const sx of [-2, 2]) {
        for (const sz of [-1, 4]) {
          g.box(x + sx, y - 18, z + sz, x + sx + 1, y - 15, z + sz + 1, pink);
        }
      }
    },
    sculptNeckExtra(g, x, y, z, dy, dz) {
      // Red leather collar & gleaming brass cowbell at mid-neck
      const mx = x;
      const my = y + Math.round(dy * 0.45);
      const mz = z + Math.round(dz * 0.45);
      g.ellipsoid(mx, my, mz, 8, 8, 3, collarRed);
      lathe(g, mx, mz + 1, [[my - 12, 4], [my - 8, 3], [my - 6, 2]], brass);
    },
    sculptHeadExtra(g, x, y, z, headLen) {
      g.ellipsoid(x, y - 2, z + headLen + 2, 6, 4, 4, pink);
      for (const s of [-1, 1]) {
        g.set(x + s * 3, y - 1, z + headLen + 5, 0x6e3b38);
        g.ellipsoid(x + s * 7, y + 2, z + 7, 2, 2, 2, 0x1b1716);
        g.set(x + s * 8, y + 3, z + 8, 0xffffff);
        strand(g, [[x + s * 5, y + 6, z + 3], [x + s * 10, y + 11, z + 4], [x + s * 9, y + 15, z + 8]], horn, 2);
      }
    },
    sculptJaw(g, x, y, z, headLen) {
      strand(g, [[x, y, z], [x, y - 1, z + headLen - 3]], pink, 4);
    },
    sculptEar(g, x, y, z, s, side) {
      strand(g, [[x, y, z], [x + s * 8, y + 2, z - 2]], blackPatch, 2);
      if (side === 'R') g.box(x + s * 5, y - 2, z, x + s * 7, y, z + 1, brass);
    },
  });
}

// 10. Thick-Fleece Meadow Sheep (`厚毛绵绒羊`, quadruped, vs = 0.014m)
function buildThickFleeceSheep(id, ctx) {
  const woolCream = paint('fur', 0xf4eee0);
  const woolWarm = paint('fur', 0xdcd0b8);
  const darkFace = paint('fur', 0x453b34);
  const hoof = paint('ashlar', 0x29231f);
  const earPink = paint('glaze', 0xc99288);
  const amberEye = paint('glaze', 0xdba638);

  const fleeceFn = (x, y, z) => (((Math.floor(x / 5) + Math.floor(y / 5) + Math.floor(z / 5)) % 2 === 0)
    ? woolCream(x, y, z)
    : woolWarm(x, y, z));

  return buildRanchQuadruped(id, ctx, {
    vs: 0.014,
    hipY: 36,
    hipZ: 18,
    pelvisR: [15, 15, 16],
    torsoR: [16, 16, 19],
    torsoLen: 20,
    legX: 8,
    upperLen: 15,
    lowerLen: 14,
    upperR: 4,
    lowerR: 2,
    hoofR: 2,
    bend: 3,
    neckDY: 10,
    neckDZ: 9,
    neckR: 7,
    headR: 7,
    headLen: 12,
    snoutR: 4,
    jawDrop: 4,
    earX: 6,
    earY: 2,
    earZ: 3,
    tailSegs: [
      [0, -3, -4, 4, woolCream],
      [0, -4, -3, 3, woolWarm],
      [0, -4, -2, 3, woolCream],
    ],
    coatFn: fleeceFn,
    hoofPaint: hoof,
    sculptPelvisExtra(g, x, y, z) {
      // Cloud-like sculpted wool puffs ringing rear fleece
      for (const s of [-1, 1]) {
        for (const oz of [-8, 0, 8]) {
          g.ellipsoid(x + s * 12, y + 3, z + oz, 5, 5, 5, woolCream);
        }
      }
    },
    sculptTorsoExtra(g, x, y, z, len) {
      for (const s of [-1, 1]) {
        for (const oz of [4, 12, 20]) {
          g.ellipsoid(x + s * 13, y + 2, z + oz, 5, 6, 5, woolCream);
          g.ellipsoid(x + s * 8, y + 12, z + oz, 6, 5, 6, woolWarm);
        }
      }
    },
    sculptHeadExtra(g, x, y, z, headLen) {
      // Fluffy wool topknot & dark charcoal-brown sheep face
      g.ellipsoid(x, y + 5, z + 3, 7, 5, 6, woolCream);
      g.ellipsoid(x, y - 1, z + 8, 5, 5, 7, darkFace);
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * 5, y + 1, z + 7, 2, 2, 2, amberEye);
        g.set(x + s * 6, y + 1, z + 7, 0x171412);
      }
    },
    sculptJaw(g, x, y, z, headLen) {
      strand(g, [[x, y, z], [x, y, z + headLen - 3]], darkFace, 3);
    },
    sculptEar(g, x, y, z, s) {
      strand(g, [[x, y, z], [x + s * 8, y - 3, z - 1]], darkFace, 2);
      g.set(x + s * 5, y - 2, z + 1, earPink(x, y, z));
    },
  });
}

// 11. Curved-Horn Black Mountain Dairy Goat (`弯角黑山羊`, quadruped, vs = 0.014m)
function buildCurvedHornGoat(id, ctx) {
  const blackCoat = paint('fur', 0x2f2d32);
  const espresso = paint('fur', 0x453d3a);
  const beard = paint('fur', 0xd6d2ca);
  const horn = paint('timber', 0xa69478);
  const hoof = paint('ashlar', 0x3b332c);
  const udder = paint('glaze', 0xd6968e);
  const amber = paint('glaze', 0xe2ae3b);

  const goatCoat = (x, y, z) => (y > 42 ? blackCoat(x, y, z) : espresso(x, y, z));

  return buildRanchQuadruped(id, ctx, {
    vs: 0.014,
    hipY: 38,
    hipZ: 18,
    pelvisR: [10, 11, 14],
    torsoR: [11, 12, 17],
    torsoLen: 20,
    legX: 7,
    upperLen: 17,
    lowerLen: 15,
    upperR: 3,
    lowerR: 2,
    hoofR: 2,
    bend: 4,
    neckDY: 14,
    neckDZ: 9,
    neckR: 5,
    headR: 6,
    headLen: 13,
    snoutR: 3,
    jawDrop: 4,
    earX: 5,
    earY: 3,
    earZ: 2,
    // Upturned perky goat tail!
    tailSegs: [
      [0, 5, -4, 2, blackCoat],
      [0, 5, -2, 2, blackCoat],
      [0, 4, -1, 2, beard],
    ],
    coatFn: goatCoat,
    hoofPaint: hoof,
    sculptPelvisExtra(g, x, y, z) {
      g.ellipsoid(x, y - 9, z + 1, 4, 4, 5, udder);
    },
    sculptHeadExtra(g, x, y, z) {
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * 5, y + 2, z + 6, 2, 2, 2, amber);
        // Dramatic backward-swept ridged scimitar horns
        strand(
          g,
          [
            [x + s * 3, y + 5, z + 3],
            [x + s * 6, y + 15, z],
            [x + s * 9, y + 21, z - 9],
            [x + s * 10, y + 18, z - 16],
          ],
          horn,
          2
        );
      }
    },
    sculptJaw(g, x, y, z, headLen) {
      strand(g, [[x, y, z], [x, y, z + headLen - 3]], blackCoat, 2);
      // Signature hanging silver-white goatee beard under chin
      strand(g, [[x, y - 1, z + 6], [x, y - 9, z + 5]], beard, 2);
    },
    sculptEar(g, x, y, z, s) {
      strand(g, [[x, y, z], [x + s * 8, y + 4, z - 2]], espresso, 2);
    },
  });
}

// 12. Hardy Grey Pack Mule with Woven Pannier Baskets (`耐力灰驮骡`, quadruped, vs = 0.018m)
function buildHardyGreyPackMule(id, ctx) {
  const ironGrey = paint('fur', 0x827d77);
  const slateDapple = paint('fur', 0x5c5853);
  const creamMuzzle = paint('plaster', 0xd6cec0);
  const maneDark = paint('fur', 0x2c2826);
  const leather = paint('silk', 0x7c4828);
  const saddleCloth = paint('silk', 0x962e2c);
  const wicker = paint('thatch', 0xa27d46);
  const brass = paint('metal', 0xd8a644);

  const muleCoat = (x, y, z) => (y < 36 ? slateDapple(x, y, z) : ironGrey(x, y, z));

  return buildRanchQuadruped(id, ctx, {
    vs: 0.018,
    hipY: 44,
    hipZ: 21,
    pelvisR: [11, 12, 16],
    torsoR: [12, 13, 20],
    torsoLen: 24,
    legX: 8,
    upperLen: 20,
    lowerLen: 18,
    upperR: 4,
    lowerR: 2,
    hoofR: 2,
    bend: 4,
    neckDY: 16,
    neckDZ: 11,
    neckR: 6,
    headR: 7,
    headLen: 16,
    snoutR: 4,
    jawDrop: 5,
    earX: 5,
    earY: 5,
    earZ: 2,
    tailSegs: [
      [0, -7, -4, 2, ironGrey],
      [0, -9, -3, 2, maneDark],
      [0, -8, -2, 3, maneDark],
    ],
    coatFn: muleCoat,
    hoofPaint: maneDark,
    sculptTorsoExtra(g, x, y, z, len) {
      const midZ = z + Math.round(len * 0.5);
      // Crimson wool saddle blanket, leather girth strap & twin woven willow pannier baskets
      g.box(x - 13, y + 3, midZ - 11, x + 13, y + 14, midZ + 11, saddleCloth);
      g.box(x - 13, y - 12, midZ - 2, x + 13, y + 15, midZ + 2, leather);
      for (const s of [-1, 1]) {
        lathe(g, x + s * 16, midZ, [[y - 4, 6], [y + 8, 7]], wicker);
        g.ellipsoid(x + s * 16, y + 9, midZ, 5, 3, 5, creamMuzzle);
      }
    },
    sculptNeckExtra(g, x, y, z, dy, dz) {
      // Upright clipped black equine mane ridge
      strand(g, [[x, y + 5, z - 1], [x, y + dy + 5, z + dz - 2]], maneDark, 2);
    },
    sculptHeadExtra(g, x, y, z, headLen) {
      g.ellipsoid(x, y - 1, z + headLen + 1, 5, 4, 4, creamMuzzle);
      // Leather headstall halter & brass cheek rings
      g.box(x - 6, y - 3, z + 10, x + 6, y + 4, z + 12, leather);
      for (const s of [-1, 1]) {
        g.set(x + s * 6, y - 1, z + 11, brass(x, y, z));
        g.ellipsoid(x + s * 6, y + 2, z + 6, 2, 2, 2, 0x181513);
      }
    },
    sculptJaw(g, x, y, z, headLen) {
      strand(g, [[x, y, z], [x, y, z + headLen - 3]], creamMuzzle, 3);
    },
    sculptEar(g, x, y, z, s) {
      // Signature tall upright mule ears!
      strand(g, [[x, y, z], [x + s * 5, y + 15, z - 2]], ironGrey, 2);
      strand(g, [[x, y + 2, z + 1], [x + s * 4, y + 13, z]], creamMuzzle, 1);
    },
  });
}

// 15. Pink-Snout Spotted Farm Pig (`粉鼻黑花猪`, quadruped, vs = 0.014m)
function buildPinkSnoutSpottedPig(id, ctx) {
  const rosySkin = paint('fur', 0xe8aea6);
  const brightSnout = paint('glaze', 0xf2958d);
  const blackSpot = paint('fur', 0x2e2b2d);
  const hoof = paint('ashlar', 0x453731);

  const spottedSkin = (x, y, z) => {
    const s = Math.sin(x * 0.21 - z * 0.17) + Math.cos(y * 0.22 + z * 0.16);
    return s > 0.52 ? blackSpot(x, y, z) : rosySkin(x, y, z);
  };

  return buildRanchQuadruped(id, ctx, {
    vs: 0.014,
    hipY: 26,
    hipZ: 18,
    pelvisR: [14, 13, 16],
    torsoR: [15, 14, 20],
    torsoLen: 20,
    legX: 8,
    upperLen: 11,
    lowerLen: 10,
    upperR: 4,
    lowerR: 2,
    hoofR: 2,
    bend: 2,
    neckDY: 4,
    neckDZ: 8,
    neckR: 9,
    headR: 9,
    headLen: 13,
    snoutR: 5,
    jawDrop: 4,
    earX: 6,
    earY: 5,
    earZ: 3,
    // Curled corkscrew pig tail!
    tailSegs: [
      [2, 4, -4, 2, rosySkin],
      [-3, 4, -2, 2, rosySkin],
      [2, -2, -2, 2, brightSnout],
    ],
    coatFn: spottedSkin,
    hoofPaint: hoof,
    sculptHeadExtra(g, x, y, z, headLen) {
      // Iconic flat round upturned pink rooting snout disc with twin nostrils
      g.ellipsoid(x, y, z + headLen + 2, 6, 5, 2, brightSnout);
      g.set(x - 2, y, z + headLen + 4, 0x7c3836);
      g.set(x + 2, y, z + headLen + 4, 0x7c3836);
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * 6, y + 3, z + 7, 2, 2, 2, 0x1a1514);
      }
    },
    sculptJaw(g, x, y, z, headLen) {
      strand(g, [[x, y, z], [x, y, z + headLen - 4]], rosySkin, 4);
    },
    sculptEar(g, x, y, z, s) {
      // Wide floppy forward-tilted pig ears
      strand(g, [[x, y, z], [x + s * 7, y + 3, z + 6]], rosySkin, 3);
    },
  });
}

// 17. Gentle Plow Draft Ox with Wooden Yoke & Brass Nose Ring (`温顺耕田牛`, quadruped, vs = 0.020m)
function buildGentlePlowDraftOx(id, ctx) {
  const russet = paint('fur', 0x7f5335);
  const darkChestnut = paint('fur', 0x54351f);
  const tanMuzzle = paint('plaster', 0xc29c7a);
  const horn = paint('timber', 0xded0b2);
  const elmYoke = paint('timber', 0xa2713c);
  const iron = paint('metal', 0x3b424c);
  const brass = paint('metal', 0xdca944);
  const hoof = paint('ashlar', 0x2c241e);

  const oxCoat = (x, y, z) => (y > 46 ? darkChestnut(x, y, z) : russet(x, y, z));

  return buildRanchQuadruped(id, ctx, {
    vs: 0.02,
    hipY: 42,
    hipZ: 23,
    pelvisR: [14, 14, 17],
    torsoR: [16, 16, 22],
    torsoLen: 26,
    legX: 10,
    upperLen: 18,
    lowerLen: 16,
    upperR: 5,
    lowerR: 3,
    hoofR: 3,
    bend: 4,
    neckDY: 9,
    neckDZ: 12,
    neckR: 8,
    headR: 9,
    headLen: 15,
    snoutR: 6,
    jawDrop: 5,
    earX: 8,
    earY: 3,
    earZ: 3,
    tailSegs: [
      [0, -7, -5, 2, russet],
      [0, -9, -3, 2, darkChestnut],
      [0, -7, -2, 3, darkChestnut],
    ],
    coatFn: oxCoat,
    hoofPaint: hoof,
    sculptTorsoExtra(g, x, y, z, len) {
      // Muscular draft-ox shoulder hump & carved elm plow yoke with iron draught rings
      const shoulderZ = z + len - 2;
      g.ellipsoid(x, y + 13, shoulderZ - 4, 10, 7, 9, darkChestnut);
      g.box(x - 18, y + 14, shoulderZ + 1, x + 18, y + 19, shoulderZ + 6, elmYoke);
      for (const s of [-1, 1]) {
        strand(g, [[x + s * 11, y + 14, shoulderZ + 3], [x + s * 11, y - 4, shoulderZ + 3]], iron, 1);
        g.ellipsoid(x + s * 16, y + 13, shoulderZ + 3, 2, 3, 2, brass);
      }
      strand(g, [[x - 11, y - 4, shoulderZ + 3], [x + 11, y - 4, shoulderZ + 3]], iron, 1);
    },
    sculptNeckExtra(g, x, y, z, dy, dz) {
      // Heavy throat dewlap fold beneath neck
      strand(g, [[x, y - 6, z + 2], [x, y + dy - 8, z + dz - 2]], darkChestnut, 4);
    },
    sculptHeadExtra(g, x, y, z, headLen) {
      g.ellipsoid(x, y - 2, z + headLen + 2, 6, 5, 4, tanMuzzle);
      // Gleaming brass nose ring below nostrils
      strand(
        g,
        [
          [x - 2, y - 3, z + headLen + 5],
          [x - 3, y - 6, z + headLen + 6],
          [x + 3, y - 6, z + headLen + 6],
          [x + 2, y - 3, z + headLen + 5],
        ],
        brass,
        1
      );
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * 8, y + 2, z + 7, 2, 2, 2, 0x181412);
        // Wide outward-and-upward sweeping draft-ox horns
        strand(
          g,
          [
            [x + s * 6, y + 6, z + 3],
            [x + s * 16, y + 8, z + 3],
            [x + s * 20, y + 16, z + 7],
          ],
          horn,
          2
        );
      }
    },
    sculptJaw(g, x, y, z, headLen) {
      strand(g, [[x, y, z], [x, y - 1, z + headLen - 3]], tanMuzzle, 4);
    },
    sculptEar(g, x, y, z, s) {
      strand(g, [[x, y, z], [x + s * 8, y - 1, z - 1]], russet, 2);
    },
  });
}

// 18. Short-Ear Meadow Rabbit (`短耳草饲兔`, quadruped @ vs = 0.0080m, Y span >= 50)
function buildShortEarMeadowRabbit(id, ctx) {
  const fawnFur = paint('fur', 0xcbb394);
  const sesame = paint('fur', 0x997f62);
  const snowBelly = paint('fur', 0xf4eee2);
  const nosePink = paint('glaze', 0xe58682);

  const rabbitCoat = (x, y, z) => {
    if (y < 15) return snowBelly(x, y, z);
    return (x + z) % 7 === 0 ? sesame(x, y, z) : fawnFur(x, y, z);
  };

  return buildRanchQuadruped(id, ctx, {
    vs: 0.008,
    hipY: 18,
    hipZ: 10,
    pelvisR: [11, 11, 12],
    torsoR: [10, 10, 12],
    torsoLen: 12,
    legX: 7,
    upperLen: 8,
    lowerLen: 6,
    upperR: 3,
    lowerR: 2,
    hoofR: 2,
    bend: 3,
    neckDY: 6,
    neckDZ: 5,
    neckR: 6,
    headR: 7,
    headLen: 9,
    snoutR: 4,
    jawDrop: 3,
    earX: 4,
    earY: 5,
    earZ: 2,
    // Fluffy round snowy cotton-puff tail!
    tailSegs: [
      [0, 2, -3, 4, snowBelly],
      [0, 2, -2, 4, snowBelly],
      [0, 1, -2, 3, snowBelly],
    ],
    coatFn: rabbitCoat,
    hoofPaint: snowBelly,
    sculptTorsoExtra(g, x, y, z, len) {
      // Fluffy snowy ruff under chest
      g.ellipsoid(x, y - 3, z + len, 7, 6, 5, snowBelly);
    },
    sculptHeadExtra(g, x, y, z, headLen) {
      // Chubby cheeks & twitching pink Y-nose
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * 5, y - 1, z + 6, 3, 3, 4, snowBelly);
        g.ellipsoid(x + s * 6, y + 2, z + 5, 2, 2, 2, 0x201715);
        g.set(x + s * 7, y + 3, z + 6, 0xffffff);
      }
      g.ellipsoid(x, y, z + headLen + 1, 2, 2, 2, nosePink);
    },
    sculptJaw(g, x, y, z, headLen) {
      strand(g, [[x, y, z], [x, y, z + headLen - 3]], snowBelly, 3);
    },
    sculptEar(g, x, y, z, s) {
      // Upright short rounded meadow-rabbit ears with pink inner lining -> total Y ~ 50 cells!
      strand(g, [[x, y, z], [x + s * 2, y + 14, z - 1]], fawnFur, 3);
      strand(g, [[x, y + 2, z + 2], [x + s * 2, y + 12, z + 1]], nosePink, 1);
    },
  });
}

// Shared 19-bone Four-Fold Wing Avian rig builder for Barred Hen, Grey Goose & Mallard Duck
function buildRanchAvian(id, ctx, cfg) {
  const {
    vs,
    bodyY,
    bodyR,
    frontLen,
    neckDY,
    neckDZ,
    neckR,
    headR,
    billLen,
    billR,
    flatBill = false,
    legX,
    thighLen,
    webbed,
    wingSpanX,
    wingBackZ,
    tailDY,
    tailDZ,
    bodyPaint,
    breastPaint,
    neckPaint,
    headPaint,
    billPaint,
    legPaint,
    wingInnerPaint,
    wingOuterPaint,
    tailPaint,
    motionProfile,
    availableActions,
    sculptHeadExtra,
    sculptJawExtra,
    sculptWingExtra,
  } = cfg;

  const palatePink = paint('glaze', 0xd9787c);
  const tonguePink = paint('glaze', 0xe88c8e);
  const pharynxWall = 0x591f26;

  const { bone, complete } = rig(id, vs, 'avian', ctx, {
    motionProfile,
    availableActions,
  });
  bone('root', null, [0, 0, 0]);

  const [rxB, ryB, rzB] = bodyR;

  // 1. Pelvis (rear feathered body)
  bone(
    'pelvis',
    'root',
    [0, bodyY, -4],
    [rxB * 2 + 12, ryB * 2 + 12, rzB * 2 + 12],
    [rxB + 6, ryB + 6, rzB + 6],
    (g, x, y, z) => {
      g.ellipsoid(x, y, z, rxB, ryB, rzB, bodyPaint);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  // 2. Torso (ball-and-socket lumbar overlap into pelvis)
  const torsoZ = -4 + rzB - 4;
  bone(
    'torso',
    'pelvis',
    [0, bodyY + 1, torsoZ],
    [rxB * 2 + 12, ryB * 2 + 14, frontLen + rzB * 2 + 10],
    [rxB + 6, ryB + 6, 6],
    (g, x, y, z) => {
      g.ellipsoid(x, y, z - 1, Math.max(3, rxB - 2), Math.max(3, ryB - 2), 4, breastPaint || bodyPaint);
      strand(g, [[x, y, z], [x, y + 1, z + frontLen]], breastPaint || bodyPaint, Math.min(rxB, ryB) - 1);
      g.ellipsoid(x, y, z + Math.round(frontLen * 0.6), rxB, ryB, Math.round(rzB * 0.85), breastPaint || bodyPaint);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  // 3. Neck (`neck_0`, spherical ball-socket overlap at chest & cranial base)
  const neckZ = torsoZ + frontLen;
  const neckY = bodyY + 4;
  bone(
    'neck_0',
    'torso',
    [0, neckY, neckZ],
    [neckR * 2 + 14, neckDY + neckR * 2 + 14, Math.abs(neckDZ) + neckR * 2 + 14],
    [neckR + 7, neckR + 5, neckR + 5],
    (g, x, y, z) => {
      g.ellipsoid(x, y - 1, z - 1, neckR + 1, neckR + 1, neckR + 1, neckPaint);
      strand(g, [[x, y, z], [x, y + neckDY, z + neckDZ]], neckPaint, neckR);
      g.ellipsoid(x, y + neckDY, z + neckDZ, neckR, neckR, neckR, neckPaint);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  // 4. Head + upper bill/beak with hollow palatal roof & closed dark-crimson pharynx wall
  const headY = neckY + neckDY;
  const headZ = neckZ + neckDZ;
  bone(
    'head',
    'neck_0',
    [0, headY, headZ],
    [headR * 2 + 16, headR * 2 + 24, headR * 2 + billLen + 18],
    [headR + 8, headR + 8, headR + 5],
    (g, x, y, z) => {
      g.ellipsoid(x, y - 2, z, Math.max(2, headR - 1), Math.max(2, headR - 1), Math.max(2, headR - 1), headPaint);
      g.ellipsoid(x, y, z + 1, headR, headR, headR + 1, headPaint);
      if (flatBill) {
        // Broad spatulate waterfowl upper bill with lateral filter lamellae, palatal groove & closed pharynx wall
        g.box(x - 3, y - 1, z + headR - 1, x + 3, y, z + headR + billLen - 2, billPaint);
        g.box(x - 2, y - 1, z + headR + billLen - 1, x + 2, y, z + headR + billLen, billPaint);
        g.set(x, y, z + headR + billLen, 0x2b231e);
        g.set(x - 1, y + 1, z + headR + 2, 0x3b2d24);
        g.set(x + 1, y + 1, z + headR + 2, 0x3b2d24);
        g.clearBox(x - 2, y - 1, z + headR + 1, x + 2, y - 1, z + headR + billLen - 2);
        g.box(x - 2, y, z + headR + 1, x + 2, y, z + headR + billLen - 2, palatePink);
        g.box(x - 2, y - 2, z + headR - 1, x + 2, y, z + headR, pharynxWall);
      } else {
        // Tapered poultry upper culmen with recessed palatal mucosa & closed pharynx back wall
        g.box(x - 2, y - 1, z + headR - 1, x + 2, y + 1, z + headR + 2, billPaint);
        strand(g, [[x, y, z + headR + 1], [x, y - 1, z + headR + billLen]], billPaint, 1);
        g.clearBox(x - 1, y - 1, z + headR + 1, x + 1, y - 1, z + headR + Math.max(2, billLen - 2));
        g.box(x - 1, y, z + headR + 1, x + 1, y, z + headR + Math.max(2, billLen - 2), palatePink);
        g.box(x - 1, y - 2, z + headR - 1, x + 1, y, z + headR, pharynxWall);
      }
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * (headR - 1), y + 1, z + 2, 1, 2, 2, 0x161413);
        g.set(x + s * headR, y + 2, z + 3, 0xffffff);
      }
      sculptHeadExtra?.(g, x, y, z, headR, billLen);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  // 5. Jaw (lower mandible trough, sculpted fleshy tongue & closed pharyngeal floor)
  bone(
    'jaw',
    'head',
    [0, headY - 2, headZ + headR - 1],
    [billR * 2 + 14, 18, billLen + 14],
    [billR + 7, 10, 4],
    (g, x, y, z) => {
      if (flatBill) {
        g.box(x - 3, y - 1, z, x + 3, y, z + billLen - 2, billPaint);
        g.box(x - 2, y - 1, z + billLen - 1, x + 2, y - 1, z + billLen - 1, billPaint);
        g.clearBox(x - 2, y, z + 1, x + 2, y, z + billLen - 3);
        g.box(x - 1, y, z + 2, x + 1, y, z + Math.max(3, billLen - 3), tonguePink);
        g.box(x - 2, y, z, x + 2, y + 1, z + 1, pharynxWall);
      } else {
        g.box(x - 2, y - 1, z, x + 2, y, z + Math.max(2, billLen - 2), billPaint);
        g.set(x, y - 1, z + billLen - 1, billPaint(x, y, z));
        g.clearBox(x - 1, y, z + 1, x + 1, y, z + Math.max(2, billLen - 2));
        g.box(x, y, z + 1, x, y, z + Math.max(2, billLen - 2), tonguePink);
        g.box(x - 1, y, z, x + 1, y + 1, z, pharynxWall);
      }
      sculptJawExtra?.(g, x, y, z);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  // 6. Four-Fold Articulated Wings (`wing_L/R_shoulder -> inner -> wrist -> tip`, wings=[4,4]) & Grounded Legs
  const sdx = 2;
  const sdz = 3;
  const idx = Math.max(2, wingSpanX - 1);
  const idz = Math.max(4, Math.round(wingBackZ * 0.42));
  const wdx = 2;
  const wdz = Math.max(3, Math.round(wingBackZ * 0.32));
  const tdz = Math.max(4, Math.round(wingBackZ * 0.36));

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const wx = s * (rxB - 2);
    const wy = bodyY + 3;
    const wz = torsoZ + Math.round(frontLen * 0.55);

    bone(
      `wing_${side}_shoulder`,
      'torso',
      [wx, wy, wz],
      [20, 20, 22],
      [10, 10, 14],
      (g, x, y, z) => {
        g.ellipsoid(x, y, z, 2, 2, 3, wingInnerPaint);
        strand(g, [[x, y, z], [x + s * sdx, y, z - sdz]], wingInnerPaint, 2);
        g.box(Math.min(x, x + s * sdx), y - 2, z - sdz, Math.max(x, x + s * sdx), y + 1, z + 1, wingInnerPaint);
        g.pruneFloatingVoxels({ policy: 'largest_component' });
      }
    );

    const inX = wx + s * sdx;
    const inY = wy;
    const inZ = wz - sdz;
    bone(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [inX, inY, inZ],
      [idx * 2 + 16, 22, idz + 18],
      [idx + 8, 11, idz + 7],
      (g, x, y, z) => {
        g.ellipsoid(x, y, z, 2, 2, 2, wingInnerPaint);
        strand(g, [[x, y, z], [x + s * idx, y - 1, z - idz]], wingInnerPaint, 2);
        for (let k = 0; k <= idz; k += 2) {
          strand(g, [[x, y - 1, z - k], [x + s * idx, y - 3, z - k]], wingInnerPaint, 2);
        }
        sculptWingExtra?.(g, x, y, z, s, idx, idz);
        g.pruneFloatingVoxels({ policy: 'largest_component' });
      }
    );

    const wrX = inX + s * idx;
    const wrY = inY - 1;
    const wrZ = inZ - idz;
    bone(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [wrX, wrY, wrZ],
      [wdx * 2 + 16, 20, wdz + 18],
      [wdx + 8, 10, wdz + 7],
      (g, x, y, z) => {
        g.ellipsoid(x, y, z, 2, 2, 2, wingInnerPaint);
        strand(g, [[x, y + 1, z + 1], [x + s * (wdx + 1), y + 1, z - 2]], wingOuterPaint, 1);
        for (let k = 0; k <= wdz; k += 2) {
          strand(g, [[x, y - 1, z - k], [x + s * wdx, y - 2, z - k]], wingOuterPaint, 2);
        }
        g.pruneFloatingVoxels({ policy: 'largest_component' });
      }
    );

    const tpX = wrX + s * wdx;
    const tpY = wrY - 1;
    const tpZ = wrZ - wdz;
    bone(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [tpX, tpY, tpZ],
      [18, 20, tdz + 18],
      [9, 11, tdz + 6],
      (g, x, y, z) => {
        g.ellipsoid(x, y, z, 2, 2, 2, wingOuterPaint);
        for (let f = 0; f < 3; f += 1) {
          strand(
            g,
            [[x, y - f, z], [x + s * 2, y - 1 - f, z - tdz + f * 2]],
            wingOuterPaint,
            1
          );
        }
        g.pruneFloatingVoxels({ policy: 'largest_component' });
      }
    );

    // Feathered drumstick (`leg_L/R_upper`) & scaly shank + grounded foot (`leg_L/R_lower`, footGap = 0)
    const lx = s * legX;
    const hipLegY = bodyY - ryB + 4;
    bone(
      `leg_${side}_upper`,
      'pelvis',
      [lx, hipLegY, -2],
      [16, thighLen + 12, 16],
      [8, thighLen + 5, 8],
      (g, x, y, z) => {
        g.ellipsoid(x, y, z, 3, 3, 3, bodyPaint);
        strand(g, [[x, y, z], [x, y - thighLen, z - 2]], bodyPaint, 3);
        g.pruneFloatingVoxels({ policy: 'largest_component' });
      }
    );

    const kneeY = hipLegY - thighLen;
    bone(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, kneeY, -4],
      [18, kneeY + 8, 24],
      [9, kneeY + 2, 8],
      (g, x, y, z) => {
        g.ellipsoid(x, y, z, 2, 2, 2, legPaint);
        strand(g, [[x, y, z], [x, 2, z + 2]], legPaint, 2);
        if (webbed) {
          g.box(x - 4, 0, z + 1, x + 4, 2, z + 10, legPaint);
        } else {
          for (const td of [-3, 0, 3]) {
            strand(g, [[x, 1, z + 2], [x + td, 1, z + 10]], legPaint, 1);
          }
          strand(g, [[x, 1, z + 2], [x, 1, z - 3]], legPaint, 1);
        }
        g.pruneFloatingVoxels({ policy: 'largest_component' });
      }
    );
  }

  // 7. Tail (`tail_0`)
  bone(
    'tail_0',
    'pelvis',
    [0, bodyY + 2, -4 - rzB + 3],
    [22, Math.abs(tailDY) + 20, Math.abs(tailDZ) + 20],
    [11, 8, Math.abs(tailDZ) + 12],
    (g, x, y, z) => {
      g.ellipsoid(x, y, z + 1, 3, 3, 3, tailPaint);
      for (const sx of [-2, 0, 2]) {
        strand(g, [[x, y, z], [x + sx, y + tailDY, z - tailDZ]], tailPaint, 2);
      }
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  return complete();
}

const HEN_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'forage',
  strideHz: 2.25,
  sway: 0.045,
  lateral: 0.012,
  counter: 0.04,
  wingAsymmetry: 0.09,
  glideRatio: 0.22,
  tailLag: 0.56,
  crestLag: 0.3,
  breathHz: 0.35,
  breath: 0.006,
  curiosity: 0.19,
  windup: 0.35,
  strike: 0.17,
  recovery: 0.45,
  wingLag: 0.52,
});
const HEN_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'attack', 'special',
  'takeoff', 'fly_flap', 'fly_glide', 'land', 'backstep', 'graze',
  'attack_bite', 'attack_wing_gust', 'attack_pounce', 'attack_tail_sweep',
  'hit_flinch', 'stagger', 'sleep', 'death',
]);

const GOOSE_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'guard',
  strideHz: 1.85,
  sway: 0.045,
  lateral: 0.012,
  counter: 0.04,
  wingAsymmetry: 0.06,
  glideRatio: 0.48,
  tailLag: 0.64,
  crestLag: 0.3,
  breathHz: 0.35,
  breath: 0.006,
  curiosity: 0.15,
  windup: 0.42,
  strike: 0.2,
  recovery: 0.5,
  wingLag: 0.62,
});
const GOOSE_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'attack', 'special',
  'takeoff', 'fly_flap', 'fly_glide', 'land', 'swim', 'backstep', 'graze', 'roar',
  'attack_bite', 'attack_wing_gust', 'attack_charge', 'attack_tail_sweep',
  'hit_flinch', 'stagger', 'sleep', 'death',
]);

const DUCK_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'preen',
  strideHz: 2.1,
  sway: 0.045,
  lateral: 0.012,
  counter: 0.04,
  wingAsymmetry: 0.07,
  glideRatio: 0.42,
  tailLag: 0.6,
  crestLag: 0.3,
  breathHz: 0.35,
  breath: 0.006,
  curiosity: 0.17,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.45,
  wingLag: 0.55,
});
const DUCK_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'attack', 'special',
  'takeoff', 'fly_flap', 'fly_glide', 'land', 'swim', 'dive', 'surface', 'backstep', 'graze',
  'attack_bite', 'attack_wing_gust', 'attack_tail_sweep',
  'hit_flinch', 'stagger', 'sleep', 'death',
]);

// 13. Red-Comb Barred Plymouth Hen (`红冠芦花鸡`, 4-fold wing avian, vs = 0.0085m)
function buildRedCombBarredHen(id, ctx) {
  const darkBar = paint('feather', 0x3b3a3f);
  const silverBar = paint('feather', 0xdcd9d0);
  const combRed = paint('glaze', 0xd12826);
  const beakGold = paint('glaze', 0xe6ac38);
  const legYellow = paint('timber', 0xd19834);

  const barredPlumage = (x, y, z) => (((Math.floor((y + z) / 2)) % 2 === 0) ? darkBar(x, y, z) : silverBar(x, y, z));

  return buildRanchAvian(id, ctx, {
    vs: 0.0085,
    bodyY: 23,
    bodyR: [10, 10, 12],
    frontLen: 10,
    neckDY: 10,
    neckDZ: 5,
    neckR: 5,
    headR: 5,
    billLen: 5,
    billR: 2,
    flatBill: false,
    legX: 5,
    thighLen: 8,
    webbed: false,
    wingSpanX: 4,
    wingBackZ: 12,
    tailDY: 12,
    tailDZ: 10,
    bodyPaint: barredPlumage,
    breastPaint: barredPlumage,
    neckPaint: barredPlumage,
    headPaint: barredPlumage,
    billPaint: beakGold,
    legPaint: legYellow,
    wingInnerPaint: barredPlumage,
    wingOuterPaint: darkBar,
    tailPaint: barredPlumage,
    motionProfile: HEN_MOTION_PROFILE,
    availableActions: HEN_ACTIONS.slice(5),
    sculptHeadExtra(g, x, y, z) {
      for (let k = -2; k <= 4; k += 2) {
        strand(g, [[x, y + 4, z + k], [x, y + 10 - Math.abs(k - 1), z + k]], combRed, 1);
      }
      g.box(x - 1, y + 4, z - 2, x + 1, y + 7, z + 5, combRed);
    },
    sculptJawExtra(g, x, y, z) {
      g.ellipsoid(x, y - 3, z + 1, 2, 3, 2, combRed);
    },
  });
}

// 14. White-Plumed Grey Farm Goose (`白羽大灰鹅`, 4-fold wing avian, vs = 0.011m)
function buildWhitePlumeGreyGoose(id, ctx) {
  const snowPlume = paint('feather', 0xf4f2eb);
  const ashWing = paint('feather', 0x8d8981);
  const darkPrimary = paint('feather', 0x5c5953);
  const orangeBill = paint('glaze', 0xe67c24);
  const orangeFoot = paint('timber', 0xd66b22);

  const gooseBody = (x, y, z) => (y > 24 ? ashWing(x, y, z) : snowPlume(x, y, z));

  return buildRanchAvian(id, ctx, {
    vs: 0.011,
    bodyY: 23,
    bodyR: [11, 10, 14],
    frontLen: 12,
    neckDY: 22,
    neckDZ: 7,
    neckR: 4,
    headR: 5,
    billLen: 8,
    billR: 3,
    flatBill: true,
    legX: 5,
    thighLen: 8,
    webbed: true,
    wingSpanX: 5,
    wingBackZ: 16,
    tailDY: 5,
    tailDZ: 10,
    bodyPaint: gooseBody,
    breastPaint: snowPlume,
    neckPaint: snowPlume,
    headPaint: snowPlume,
    billPaint: orangeBill,
    legPaint: orangeFoot,
    wingInnerPaint: ashWing,
    wingOuterPaint: darkPrimary,
    tailPaint: snowPlume,
    motionProfile: GOOSE_MOTION_PROFILE,
    availableActions: GOOSE_ACTIONS.slice(5),
    sculptHeadExtra(g, x, y, z, headR) {
      g.ellipsoid(x, y + 2, z + headR + 1, 3, 3, 3, orangeBill);
    },
  });
}

// 16. Iridescent Green-Headed Mallard Puddle Duck (`绿头水麻鸭`, 4-fold wing avian, vs = 0.0095m)
function buildMallardPuddleDuck(id, ctx) {
  const mallardGreen = paint('glaze', 0x1e6e4c);
  const whiteRing = paint('plaster', 0xf3f1ea);
  const chestnutBreast = paint('feather', 0x733b2a);
  const mottledBody = paint('feather', 0xcac5bc);
  const brownWing = paint('feather', 0x6b5642);
  const speculumBlue = paint('glaze', 0x2456ad);
  const yellowBill = paint('glaze', 0xe2b12c);
  const orangeWeb = paint('timber', 0xd66d24);

  const neckCollarFn = (x, y, z) => {
    if (y < 28) return whiteRing(x, y, z);
    return mallardGreen(x, y, z);
  };

  return buildRanchAvian(id, ctx, {
    vs: 0.0095,
    bodyY: 19,
    bodyR: [10, 9, 13],
    frontLen: 11,
    neckDY: 12,
    neckDZ: 6,
    neckR: 4,
    headR: 5,
    billLen: 8,
    billR: 3,
    flatBill: true,
    legX: 5,
    thighLen: 6,
    webbed: true,
    wingSpanX: 4,
    wingBackZ: 14,
    tailDY: 6,
    tailDZ: 9,
    bodyPaint: mottledBody,
    breastPaint: chestnutBreast,
    neckPaint: neckCollarFn,
    headPaint: mallardGreen,
    billPaint: yellowBill,
    legPaint: orangeWeb,
    wingInnerPaint: brownWing,
    wingOuterPaint: brownWing,
    tailPaint: mottledBody,
    motionProfile: DUCK_MOTION_PROFILE,
    availableActions: DUCK_ACTIONS.slice(5),
    sculptWingExtra(g, x, y, z, s, idx, idz) {
      g.box(
        Math.min(x + s, x + s * idx),
        y - 3,
        z - idz + 1,
        Math.max(x + s, x + s * idx),
        y - 1,
        z - 1,
        speculumBlue
      );
      g.box(
        Math.min(x + s, x + s * idx),
        y - 3,
        z - idz,
        Math.max(x + s, x + s * idx),
        y - 1,
        z - idz,
        whiteRing
      );
    },
  });
}

export const PART1_RANCH_SPECS = Object.freeze({
  c8_rnch_long_timber_water_trough: {
    vs: 0.0076,
    span: [137, 65, 52],
    build: buildLongTimberWaterTrough,
  },
  c8_rnch_warm_straw_egg_incubator: {
    vs: 0.0072,
    span: [104, 91, 74],
    build: buildWarmStrawEggIncubator,
  },
  c8_rnch_swivel_fleece_shearing_stand: {
    vs: 0.0076,
    span: [102, 137, 81],
    build: buildSwivelFleeceShearingStand,
  },
  c8_rnch_double_tier_nesting_coop: {
    vs: 0.0076,
    span: [125, 143, 83],
    build: buildDoubleTierNestingCoop,
  },
  c8_rnch_mineral_salt_lick_rack: {
    vs: 0.0074,
    span: [72, 135, 60],
    build: buildMineralSaltLickRack,
  },
  c8_rnch_slatted_wood_hay_manger: {
    vs: 0.0078,
    span: [103, 92, 48],
    build: buildSlattedWoodHayManger,
  },
  c8_rnch_dovecote_homing_perch: {
    vs: 0.0075,
    span: [73, 150, 73],
    build: buildDovecoteHomingPerch,
  },
  c8_rnch_multi_box_cedar_apiary: {
    vs: 0.0074,
    span: [101, 134, 74],
    build: buildMultiBoxCedarApiary,
  },
  c8_rnch_holstein_dairy_cow: {
    vs: 0.019,
    span: [35, 78, 109],
    build: buildHolsteinDairyCow,
  },
  c8_rnch_thick_fleece_sheep: {
    vs: 0.014,
    span: [37, 63, 92],
    build: buildThickFleeceSheep,
  },
  c8_rnch_curved_horn_goat: {
    vs: 0.014,
    span: [31, 81, 83],
    build: buildCurvedHornGoat,
  },
  c8_rnch_hardy_grey_pack_mule: {
    vs: 0.018,
    span: [40, 88, 102],
    build: buildHardyGreyPackMule,
  },
  c8_rnch_red_comb_barred_hen: {
    vs: 0.0085,
    span: [37, 50, 56],
    build: buildRedCombBarredHen,
    motionProfile: HEN_MOTION_PROFILE,
    availableActions: HEN_ACTIONS,
  },
  c8_rnch_white_plume_grey_goose: {
    vs: 0.011,
    span: [41, 57, 66],
    build: buildWhitePlumeGreyGoose,
    motionProfile: GOOSE_MOTION_PROFILE,
    availableActions: GOOSE_ACTIONS,
  },
  c8_rnch_mallard_puddle_duck: {
    vs: 0.0095,
    span: [37, 43, 61],
    build: buildMallardPuddleDuck,
    motionProfile: DUCK_MOTION_PROFILE,
    availableActions: DUCK_ACTIONS,
  },
  c8_rnch_pink_snout_spotted_pig: {
    vs: 0.014,
    span: [33, 48, 92],
    build: buildPinkSnoutSpottedPig,
  },
  c8_rnch_gentle_plow_draft_ox: {
    vs: 0.02,
    span: [45, 76, 110],
    build: buildGentlePlowDraftOx,
  },
  c8_rnch_short_ear_meadow_rabbit: {
    vs: 0.008,
    span: [23, 52, 64],
    build: buildShortEarMeadowRabbit,
  },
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
  c8_rnch_long_timber_water_trough: Object.freeze({ mod: _wtHmMod0, vs: 0.008, span: Object.freeze([140, 62, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.56, y: 0, z: -0.232 }), max: Object.freeze({ x: 0.56, y: 0.496, z: 0.232 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "timber_water_trough_pool", outlineXZ: Object.freeze([Object.freeze([-0.416, -0.104]), Object.freeze([0.432, -0.104]), Object.freeze([0.432, 0.104]), Object.freeze([-0.416, 0.104])]), bottomY: 0.152, levelY: 0.304, rimY: 0.352, waveM: 0.0018 })]), flows: Object.freeze([Object.freeze({ id: "inlet_gooseneck_pour", kind: "pour", source: Object.freeze([-0.41, 0.408, 0]), receiver: "timber_water_trough_pool", landingXZ: Object.freeze([-0.38, 0]), widthM: 0.024 })]) }) }),
});

export function upgradeRanchPart1Entry(entry) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  const spec = PART1_RANCH_SPECS[entry.id];
  if (!spec) return entry;
  const overrides = spec.motionProfile
    ? { motionProfile: spec.motionProfile, availableActions: spec.availableActions }
    : {};
  return upgrade(entry, spec.build, spec.vs, spec.span, overrides);
}
