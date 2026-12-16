/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 04 (Carbon-08):
 * Part 1/2 (16 entries) of `pack_c10_coastal_saltmarsh_and_reefs`:
 *  - Group A (11 entries, `small_props_culinary_relics`, `0.0075m` pitch, longest edge `<= 1.20m`):
 *      `c10_cst_brine_timber_flume`, `c10_cst_matted_white_saltmound`, `c10_cst_ironpan_salt_hearth`,
 *      `c10_cst_wooden_saltrake_rack`, `c10_cst_salinity_float_vat`, `c10_cst_swaying_seareed_clump`,
 *      `c10_cst_dune_marram_tuft`, `c10_cst_saltbush_scrub_ledge`, `c10_cst_hawser_wrapped_piling`,
 *      `c10_cst_bamboo_crabpot_stack`, `c10_cst_sunfish_bamboo_trestle`
 *  - Group B (5 entries, `flora_and_landforms`, `0.036m` pitch, span `>= 24x22x20`):
 *      `c10_cst_stepped_brine_saltpan`, `c10_cst_brine_lift_windwheel`, `c10_cst_saltworker_thatch_shade`,
 *      `c10_cst_brine_settling_basin`, `c10_cst_barnacle_shell_reef`
 */

import {
  BiomeAndLandformBase,
  OffshoreIslandAndSeaEncounterBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  drape,
  finish,
  grid,
  lockRoof,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgrade as _wtHmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './hm_01_brine_lift_windwheel.js';
import * as _wtHmMod1 from './wt_01_brine_settling_basin.js';
import * as _wtHmMod2 from './hm_01_ironpan_salt_hearth.js';

export const COASTAL_PROP_V3_VOXEL_M = 0.0075;
export const COASTAL_LANDFORM_V3_VOXEL_M = 0.036;

export const PART1_COASTAL_PROP_IDS = Object.freeze([
  'c10_cst_brine_timber_flume',
  'c10_cst_matted_white_saltmound',
  'c10_cst_ironpan_salt_hearth',
  'c10_cst_wooden_saltrake_rack',
  'c10_cst_salinity_float_vat',
  'c10_cst_swaying_seareed_clump',
  'c10_cst_dune_marram_tuft',
  'c10_cst_saltbush_scrub_ledge',
  'c10_cst_hawser_wrapped_piling',
  'c10_cst_bamboo_crabpot_stack',
  'c10_cst_sunfish_bamboo_trestle',
]);

export const PART1_COASTAL_LANDFORM_IDS = Object.freeze([
  'c10_cst_stepped_brine_saltpan',
  'c10_cst_brine_lift_windwheel',
  'c10_cst_saltworker_thatch_shade',
  'c10_cst_brine_settling_basin',
  'c10_cst_barnacle_shell_reef',
]);

export const PART1_COASTAL_IDS = Object.freeze([
  ...PART1_COASTAL_PROP_IDS,
  ...PART1_COASTAL_LANDFORM_IDS,
]);

const PART1_LANDFORM_SET = new Set(PART1_COASTAL_LANDFORM_IDS);

function round4(n) {
  const r = Math.round(Number(n) * 10000) / 10000;
  return r === 0 ? 0 : r;
}

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function setCell(g, x, y, z, mat, key = 1) {
  g.set(x, y, z, typeof mat === 'function' ? mat(x, y, z) : mat, key);
}

function paintSaltGrain(baseHex = 0xf4f7fb) {
  const shadow = shiftHex(baseHex, -24);
  const crust = shiftHex(baseHex, -11);
  const glint = shiftHex(baseHex, 10);
  return (x, y, z) => {
    const h = (Math.floor(x / 6) * 5 + Math.floor(z / 6) * 3 + Math.floor(y / 4) * 7) % 7;
    if (h === 0) return shadow;
    if (h <= 2) return crust;
    if (h === 6) return glint;
    return baseHex;
  };
}

function paintBrineWater(baseHex) {
  const deep = shiftHex(baseHex, -22);
  const mid = shiftHex(baseHex, -8);
  const ripple = shiftHex(baseHex, 24);
  return (x, y, z) => {
    const w = (Math.floor((x + z) / 8) + Math.floor((x - z) / 9) + Math.floor(y / 3)) % 6;
    if (w === 0) return deep;
    if (w === 1) return mid;
    if (w === 5) return ripple;
    return baseHex;
  };
}

function paintHalophyteGradient() {
  const jade = paint('thatch', 0x3b7a47);
  const olive = paint('thatch', 0x658a3c);
  const coral = paint('thatch', 0xc24953);
  const carmine = paint('thatch', 0x8f2447);
  return (x, y, z) => {
    const qx = Math.floor(x / 5);
    const qz = Math.floor(z / 5);
    const band = y + Math.round(Math.sin(qx * 0.9 + qz * 0.8) * 3);
    if (band < 33) return jade(x, y, z);
    if (band < 41) return olive(x, y, z);
    if (band < 49) return coral(x, y, z);
    return carmine(x, y, z);
  };
}

function turnStack(g, cx, cz, profile, color, key = 1) {
  for (let i = 1; i < profile.length; i++) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const span = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y++) {
      const r = r0 + ((r1 - r0) * (y - y0)) / span;
      g.ellipsoid(cx, y, cz, r, 0.6, r, color, key);
    }
  }
}

function stampOctShell(g, cx, cz, rows) {
  for (const [y0, y1, rOuter, rInner, mat, key = 1] of rows) {
    const ro = Math.round(rOuter);
    const ri = Math.round(rInner);
    const cutO = Math.round(ro * 1.42);
    const cutI = Math.round(ri * 1.42);
    for (let y = y0; y <= y1; y++) {
      for (let dx = -ro; dx <= ro; dx++) {
        for (let dz = -ro; dz <= ro; dz++) {
          const sum = Math.abs(dx) + Math.abs(dz);
          if (sum > cutO) continue;
          if (ri > 0 && Math.abs(dx) <= ri && Math.abs(dz) <= ri && sum <= cutI) continue;
          setCell(g, cx + dx, y, cz + dz, mat, key);
        }
      }
    }
  }
}

function stampMudStonePad(g, x0, z0, x1, z1, h, mudMat, stoneMat, saltMat) {
  for (let y = 0; y <= h; y++) {
    const inset = Math.floor((y * 2) / Math.max(1, h));
    for (let x = x0 + inset; x <= x1 - inset; x++) {
      for (let z = z0 + inset; z <= z1 - inset; z++) {
        const edge = Math.min(x - (x0 + inset), x1 - inset - x, z - (z0 + inset), z1 - inset - z);
        const bx = Math.floor(x / 6);
        const bz = Math.floor(z / 6);
        const isStone = (bx + bz * 2 + Math.floor(y / 3)) % 5 === 0;
        const isSalt = y >= h - 1 && edge <= 3 && (bx * 3 + bz * 5) % 4 === 0;
        setCell(g, x, y, z, isSalt ? saltMat : isStone ? stoneMat : mudMat);
      }
    }
  }
}

/* ============================================================================
 * GROUP A: 11 COASTAL SALTWORKS, MARSH FLORA & FISHING HARBOR PROPS (0.0075m)
 * ========================================================================== */

// 1. Elevated Brine Timber Flume with Iron Hoops, Sliding Sluice Board & Salt Frost
function buildBrineTimberFlume(id, ctx) {
  const g = grid(144, 84, 82, COASTAL_PROP_V3_VOXEL_M);
  const mud = paint('ashlar', 0x5c5144);
  const stone = paint('ashlar', 0x6f757d);
  const cypress = paint('timber', 0x785233);
  const darkWood = paint('timber', 0x4a311e);
  const iron = paint('metal', 0x2f353d);
  const brass = paint('metal', 0xc99b42);
  const saltWhite = paintSaltGrain(0xf4f7fb);
  const saltCrust = paintSaltGrain(0xd7e1eb);
  const brineTeal = paintBrineWater(0x2a8f9d);
  const brineAmber = paintBrineWater(0xc98842);
  const hemp = paint('thatch', 0xb3925d);

  // Gravel-and-salt-mud dike foundation pad (y = 0..7)
  stampMudStonePad(g, 8, 12, 135, 70, 7, mud, stone, saltCrust);

  // Two mortised stone-footed cypress A-frame trestle bents (x=31 & x=109)
  for (const bx of [31, 109]) {
    g.box(bx - 7, 6, 18, bx + 7, 12, 46, stone);
    strand(g, [[bx - 4, 12, 20], [bx - 2, 48, 26]], darkWood, 2.2);
    strand(g, [[bx + 4, 12, 20], [bx + 2, 48, 26]], darkWood, 2.2);
    strand(g, [[bx - 4, 12, 44], [bx - 2, 48, 38]], darkWood, 2.2);
    strand(g, [[bx + 4, 12, 44], [bx + 2, 48, 38]], darkWood, 2.2);
    g.box(bx - 5, 27, 21, bx + 5, 30, 43, cypress);
    g.box(bx - 6, 45, 22, bx + 6, 49, 42, darkWood);
  }

  // Lower stone diversion catch-sump on +Z receiving side-sluice brine stream (x=56..88, z=46..68)
  g.box(56, 6, 46, 88, 18, 68, stone);
  g.clearBox(60, 10, 50, 84, 19, 64);
  g.box(60, 10, 50, 84, 15, 64, brineAmber, 'emissive_lamp');
  g.box(57, 17, 47, 87, 18, 49, saltWhite);

  // Inclined iron-hooped thick cypress flume trough (x = 8..136, z = 23..41)
  for (let x = 8; x <= 136; x++) {
    const y0 = 50 - Math.floor(((x - 8) * 5) / 128);
    const isHoop = [22, 52, 92, 122].some((hx) => Math.abs(x - hx) <= 1);
    const wallMat = isHoop ? iron : cypress;
    g.box(x, y0, 23, x, y0 + 12, 41, wallMat);
    g.clearBox(x, y0 + 4, 27, x, y0 + 13, 37);
    const brineTop = x < 70 ? y0 + 9 : y0 + 7;
    g.box(x, y0 + 4, 27, x, brineTop, 37, brineTeal, 'emissive_lamp');
    if (Math.floor(x / 4) % 3 !== 0) {
      setCell(g, x, y0 + 13, 23, saltWhite);
      setCell(g, x, y0 + 13, 41, saltCrust);
    }
    if (x % 14 === 0) {
      g.box(x, y0 - 3, 41, x + 1, y0 + 2, 42, saltWhite);
    }
  }

  // Sliding wooden diversion sluice gate frame, pull-board, side spout & hanging stone weight
  g.box(67, 47, 21, 70, 75, 25, darkWood);
  g.box(67, 47, 39, 70, 75, 43, darkWood);
  g.box(66, 73, 20, 71, 76, 44, darkWood);
  g.box(68, 54, 25, 69, 80, 39, cypress);
  g.box(67, 78, 29, 70, 80, 35, brass);
  g.box(71, 47, 39, 80, 55, 55, cypress);
  g.clearBox(73, 50, 39, 78, 56, 54);
  g.box(73, 50, 37, 78, 52, 55, brineTeal, 'emissive_lamp');
  strand(g, [[75, 51, 54], [75, 33, 57], [73, 14, 57]], brineTeal, 1.8, 'emissive_lamp');
  strand(g, [[68, 74, 21], [62, 51, 17], [62, 24, 17]], hemp, 1.1);
  g.ellipsoid(62, 20, 17, 4.0, 4.5, 4.0, stone);

  return finish(id, g, ctx);
}

// 2. Bamboo-Matted Conical White Sea-Salt Mound with Anchor Stones & Hardwood Shovel
function buildMattedWhiteSaltmound(id, ctx) {
  const g = grid(106, 78, 94, COASTAL_PROP_V3_VOXEL_M);
  const cx = 51;
  const cz = 47;
  const stone = paint('ashlar', 0x626870);
  const darkStone = paint('ashlar', 0x3b4048);
  const bambooMat = paint('thatch', 0xb89658);
  const reedMat = paint('thatch', 0x997843);
  const saltPure = paintSaltGrain(0xf7f9fc);
  const saltFrost = paintSaltGrain(0xdde5ef);
  const wood = paint('timber', 0x754e30);
  const darkWood = paint('timber', 0x472e1c);
  const rope = paint('thatch', 0x8c693e);
  const brineBittern = paintBrineWater(0xc47e4f);

  // Raised stone drainage slab & woven bamboo floor mat (y = 0..7)
  stampMudStonePad(g, 6, 6, 97, 87, 5, darkStone, stone, saltFrost);
  for (let x = 11; x <= 92; x++) {
    for (let z = 11; z <= 82; z++) {
      const weave = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0) ? bambooMat : reedMat;
      setCell(g, x, 6, z, weave);
    }
  }
  g.box(16, 5, 83, 86, 6, 85, brineBittern, 'emissive_lamp');

  // Granular stepped-tapered white sea-salt mound (y = 7..56)
  for (let y = 7; y <= 56; y++) {
    const t = (y - 7) / 49;
    const rx = Math.round(37 * (1 - t * 0.78));
    const rz = Math.round(31 * (1 - t * 0.78));
    const isStep = y % 8 === 0;
    for (let dx = -rx; dx <= rx; dx++) {
      for (let dz = -rz; dz <= rz; dz++) {
        const d = Math.hypot(dx / Math.max(1, rx), dz / Math.max(1, rz));
        if (d <= 1.0) {
          setCell(g, cx + dx, y, cz + dz, isStep && d > 0.85 ? saltFrost : saltPure);
        }
      }
    }
  }

  // Half-draped oiled reed rain-mat saddle covering rear & crest (z = 16..53)
  for (let x = 19; x <= 83; x++) {
    for (let z = 16; z <= 53; z++) {
      const rNorm = Math.hypot((x - cx) / 37, (z - cz) / 31);
      if (rNorm > 0.95) continue;
      const surfY = Math.round(7 + (1 - rNorm) * 50);
      const mat = ((Math.floor(x / 6) + Math.floor(z / 4)) % 2 === 0) ? bambooMat : reedMat;
      g.box(x, surfY, z, x, surfY + 2, z, mat);
    }
  }

  // Crossed hemp hold-down ropes & 4 coastal basalt weight stones resting on the mat skirt
  strand(g, [[23, 18, 24], [51, 59, 39], [79, 18, 24]], rope, 1.2);
  strand(g, [[21, 16, 47], [51, 59, 44], [81, 16, 47]], rope, 1.2);
  for (const [wx, wy, wz] of [[22, 15, 24], [80, 15, 24], [20, 14, 47], [82, 14, 47]]) {
    g.ellipsoid(wx, wy, wz, 3.8, 3.0, 3.6, darkStone);
  }

  // Bamboo salt-sampling probe stick + hardwood wide-blade salt shovel embedded at +X/+Z
  strand(g, [[38, 38, 52], [30, 64, 58]], bambooMat, 1.3);
  g.box(70, 7, 58, 84, 22, 62, wood);
  g.box(72, 8, 62, 82, 16, 64, saltPure);
  strand(g, [[77, 20, 60], [88, 50, 68], [95, 73, 73]], darkWood, 1.6);
  g.box(92, 72, 70, 99, 75, 76, wood);

  return finish(id, g, ctx);
}

// 3. Coastal Stone-Hearth Broad Cast-Iron Salt Boiling Pan with Glowing Firebox & Bamboo Skimmer
function buildIronpanSaltHearth(id, ctx) {
  const g = grid(110, 90, 100, COASTAL_PROP_V3_VOXEL_M);
  const cx = 55;
  const cz = 51;
  const stone = paint('ashlar', 0x6b7078);
  const mortar = paint('plaster', 0xbab3a4);
  const sootStone = paint('ashlar', 0x35383f);
  const castIron = paint('metal', 0x2c3138);
  const ironRim = paint('metal', 0x484f59);
  const charWood = paint('timber', 0x362218);
  const bamboo = paint('thatch', 0xb89555);
  const saltPure = paintSaltGrain(0xf8fafc);
  const saltCrust = paintSaltGrain(0xdbe3ed);
  const boilingBrine = paintBrineWater(0x52b2bf);

  // Grounded coastal flagstone apron (y = 0..5)
  stampMudStonePad(g, 6, 8, 104, 93, 5, sootStone, stone, saltCrust);

  // Mortared coastal stone stove body (x=16..94, z=18..82, y=5..35)
  for (let y = 5; y <= 35; y++) {
    g.box(16, y, 18, 94, y, 82, y % 7 === 0 ? mortar : stone);
  }
  g.clearBox(24, 9, 26, 86, 36, 74);

  // Arched front stoking firebox mouth (z=72..83, x=39..71, y=5..25) with burning driftwood & glowing coals
  for (let x = 39; x <= 71; x++) {
    const archTop = 17 + Math.round(Math.sqrt(Math.max(0, 256 - (x - 55) * (x - 55))) * 0.44);
    g.clearBox(x, 5, 72, x, archTop, 83);
    g.box(x, archTop + 1, 80, x, archTop + 3, 83, sootStone);
  }
  g.box(24, 5, 26, 86, 10, 78, sootStone);
  strand(g, [[38, 12, 68], [70, 14, 46]], charWood, 2.3);
  strand(g, [[72, 12, 70], [40, 14, 44]], charWood, 2.2);
  g.ellipsoid(55, 12, 58, 14, 3.0, 11, 0xea580c, 'emissive_lamp');
  g.ellipsoid(55, 14, 62, 9, 2.4, 7, 0xfacc15, 'emissive_lamp');

  // Rear stone chimney flue stack (x=20..38, z=11..26, y=5..84) with mortar cap & steam wisp
  g.box(20, 5, 11, 38, 80, 26, stone);
  g.box(18, 77, 9, 40, 81, 28, mortar);
  g.clearBox(24, 34, 15, 34, 82, 22);
  strand(g, [[29, 76, 18], [26, 83, 16], [23, 87, 14]], saltPure, 1.5);

  // Broad shallow flared cast-iron evaporation pan (x=10..100, z=14..87, y=34..46)
  for (let h = 0; h <= 12; h++) {
    const flare = Math.floor(h * 0.42);
    const x0 = 15 - flare;
    const x1 = 95 + flare;
    const z0 = 19 - flare;
    const z1 = 82 + flare;
    g.box(x0, 34 + h, z0, x1, 34 + h, z1, h >= 10 ? ironRim : castIron);
    if (h >= 3) {
      g.clearBox(x0 + 3, 34 + h, z0 + 3, x1 - 3, 34 + h, z1 - 3);
    }
  }
  for (const [hx0, hx1] of [[5, 11], [99, 105]]) {
    g.box(hx0, 42, 44, hx1, 46, 58, ironRim);
    g.clearBox(hx0 + 2, 42, 47, hx1 - 2, 46, 55);
  }

  // Simmering brine bath & crystallized snow-white salt crust ridges inside the pan
  g.box(16, 37, 20, 94, 41, 81, boilingBrine, 'emissive_lamp');
  for (let x = 16; x <= 94; x++) {
    for (let z = 20; z <= 81; z++) {
      const edge = Math.min(x - 16, 94 - x, z - 20, 81 - z);
      const centerD = Math.hypot((x - cx) * 0.8, z - cz);
      if (edge <= 4) {
        g.box(x, 41, z, x, 43 + (edge <= 1 ? 1 : 0), z, saltCrust);
      } else if (centerD <= 15) {
        const ch = Math.round(42 + (1 - centerD / 15) * 4);
        g.box(x, 41, z, x, ch, z, saltPure);
      }
    }
  }

  // Long-handled woven-bamboo salt-skimming basket scoop resting diagonally across pan rim
  strand(g, [[69, 44, 38], [90, 49, 71], [102, 53, 89]], bamboo, 1.5);
  stampOctShell(g, 66, 35, [
    [42, 43, 6, 0, bamboo],
    [44, 46, 8, 5, bamboo],
  ]);
  g.ellipsoid(66, 45, 35, 5, 2, 5, saltPure);

  return finish(id, g, ctx);
}

// 4. Saltmakers Mortised Timber Rake Rack with Wide Push-Rakes, Draining Salt Basket & Straw Sandals
function buildWoodenSaltrakeRack(id, ctx) {
  const g = grid(126, 138, 84, COASTAL_PROP_V3_VOXEL_M);
  const stone = paint('ashlar', 0x666c75);
  const plank = paint('timber', 0x6e4b30);
  const darkWood = paint('timber', 0x452d1c);
  const ashPole = paint('timber', 0xa67c4e);
  const bamboo = paint('thatch', 0xb59152);
  const straw = paint('thatch', 0xc9a86a);
  const hemp = paint('silk', 0x8a6d4b);
  const saltPure = paintSaltGrain(0xf6f9fc);
  const saltCrust = paintSaltGrain(0xd8e1ec);

  // Slatted timber drainage deck over coastal stone sleepers (y = 0..7)
  g.box(10, 0, 12, 116, 4, 72, stone);
  for (let z = 14; z <= 68; z += 6) {
    g.box(12, 4, z, 114, 7, z + 4, plank);
  }
  g.box(22, 7, 46, 88, 8, 62, saltCrust);

  // Mortise-and-tenon A-frame timber rack (x = 18..94, z = 18..48, y = 7..110)
  for (const fx of [22, 90]) {
    g.box(fx - 4, 7, 18, fx + 4, 12, 50, darkWood);
    strand(g, [[fx, 11, 21], [fx, 106, 32]], darkWood, 2.3);
    strand(g, [[fx, 11, 47], [fx, 106, 34]], darkWood, 2.3);
    g.box(fx - 2, 52, 24, fx + 2, 56, 44, plank);
  }
  g.box(16, 54, 30, 96, 58, 36, plank);
  g.box(16, 102, 30, 96, 107, 36, darkWood);
  for (let h = 0; h <= 22; h++) {
    const sway = Math.round(Math.sin(h * 0.25) * 2);
    g.box(15 + sway, 102 - h, 31, 18 + sway, 102 - h, 37, hemp);
  }

  // Three long-handled wide-blade wooden salt push-scrapers leaning in parallel
  for (const [idx, rx] of [35, 56, 77].entries()) {
    const topY = 132 - idx * 3;
    g.box(rx - 8, 8, 50, rx + 8, 17, 54, plank);
    g.box(rx - 8, 8, 54, rx + 8, 11, 58, saltPure);
    strand(g, [[rx - 5, 14, 51], [rx, 28, 47]], darkWood, 1.1);
    strand(g, [[rx + 5, 14, 51], [rx, 28, 47]], darkWood, 1.1);
    strand(g, [[rx, 15, 51], [rx, 58, 40], [rx, 104, 30], [rx, topY, 25]], ashPole, 1.5);
    g.box(rx - 4, topY - 1, 24, rx + 4, topY + 1, 26, darkWood);
  }

  // Woven bamboo brine-draining basket heaped with coarse white crystal salt
  stampOctShell(g, 103, 45, [
    [7, 10, 9, 0, bamboo],
    [11, 21, 11, 8, bamboo],
    [22, 32, 13, 10, bamboo],
    [33, 35, 14, 10, darkWood],
  ]);
  for (let y = 11; y <= 39; y++) {
    const sr = y <= 32 ? 9 : Math.max(2, 11 - (y - 31) * 1.4);
    g.ellipsoid(103, y, 45, sr, 0.9, sr, y > 33 ? saltPure : saltCrust);
  }

  // Pair of braided straw saltworker sandals (`粗麻草鞋`) resting on front deck planks
  for (const sx of [28, 42]) {
    g.box(sx - 4, 7, 57, sx + 4, 9, 69, straw);
    strand(g, [[sx - 3, 9, 61], [sx, 12, 64], [sx + 3, 9, 61]], hemp, 0.9);
    strand(g, [[sx, 11, 64], [sx, 9, 67]], hemp, 0.8);
  }

  return finish(id, g, ctx);
}

// 5. Copper-Hooped Fir Salinity Float-Gauge Deep Vat with Concentrated Brine, Hydrometer & Wooden Ladle
function buildSalinityFloatVat(id, ctx) {
  const g = grid(104, 120, 92, COASTAL_PROP_V3_VOXEL_M);
  const cx = 46;
  const cz = 46;
  const stone = paint('ashlar', 0x626872);
  const firWood = paint('timber', 0x825736);
  const darkOak = paint('timber', 0x4d311d);
  const copper = paint('metal', 0xb56539);
  const patina = paint('tile', 0x458274);
  const bamboo = paint('thatch', 0xc49f5e);
  const markRed = paint('silk', 0xb92b2b);
  const saltPure = paintSaltGrain(0xf5f8fc);
  const saltCrust = paintSaltGrain(0xd4dfe9);
  const oldBrine = paintBrineWater(0x1f7a6e);

  // Stone-and-timber testing plinth base (y = 0..10)
  stampMudStonePad(g, 10, 12, 94, 80, 7, stone, stone, saltCrust);
  g.box(16, 7, 18, 84, 10, 74, darkOak);

  // Thick copper-hooped Chinese-fir deep testing vat (y = 10..84)
  for (let y = 10; y <= 84; y++) {
    const t = (y - 10) / 74;
    const ro = Math.round(23 + 4 * Math.sin(t * Math.PI));
    const ri = y >= 22 ? ro - 4 : 0;
    const isHoop = (y >= 20 && y <= 25) || (y >= 46 && y <= 51) || (y >= 72 && y <= 77);
    for (let dx = -ro; dx <= ro; dx++) {
      for (let dz = -ro; dz <= ro; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > ro) continue;
        if (ri > 0 && d < ri) {
          if (y <= 72) {
            const isRipple = y === 72 && Math.abs(d - 10) <= 1.2;
            setCell(g, cx + dx, y, cz + dz, isRipple ? saltPure : oldBrine, 'emissive_lamp');
          }
          continue;
        }
        const ang = Math.atan2(dz, dx) + Math.PI;
        const staveSeam = Math.floor((ang / (2 * Math.PI)) * 16 * 8) % 8 === 0;
        let mat = firWood;
        if (isHoop) {
          mat = (Math.floor(dx / 3) + Math.floor(dz / 3) + y) % 7 === 0 ? patina : copper;
        } else if (y >= 82 && (Math.floor(dx / 3) + Math.floor(dz / 3)) % 3 === 0) {
          mat = saltPure;
        } else if (staveSeam) {
          mat = darkOak;
        }
        setCell(g, cx + dx, y, cz + dz, mat);
      }
    }
  }
  for (const s of [-1, 1]) {
    g.box(cx - 5, 82, cz + s * 22 - 2, cx + 5, 94, cz + s * 22 + 2, darkOak);
    g.clearBox(cx - 2, 87, cz + s * 22 - 2, cx + 2, 91, cz + s * 22 + 2);
  }

  // Floating lotus-seed & bamboo hydrometer spindle rising from brine center (`y = 62..112`)
  turnStack(
    g,
    cx - 2,
    cz - 1,
    [
      [62, 5.2],
      [69, 5.8],
      [76, 3.0],
      [112, 2.0],
    ],
    bamboo
  );
  for (const gy of [80, 88, 96, 104]) {
    turnStack(g, cx - 2, cz - 1, [[gy, 2.4], [gy + 2, 2.4]], gy % 16 === 0 ? markRed : saltPure);
  }

  // Long-handled wooden brine-dipping ladle (`舀卤长柄木瓢`) resting on +X vat rim
  stampOctShell(g, cx + 11, cz + 5, [
    [72, 74, 6, 0, firWood],
    [75, 80, 8, 5, firWood],
  ]);
  g.box(cx + 8, 75, cz + 2, cx + 14, 77, cz + 8, oldBrine, 'emissive_lamp');
  strand(g, [[cx + 17, 79, cz + 5], [cx + 32, 88, cz + 7], [88, 108, cz + 9]], darkOak, 1.8);

  // Small salt-crust sample dish on front-right plinth corner
  stampOctShell(g, 78, 26, [
    [10, 12, 6, 0, copper],
    [13, 15, 8, 5, copper],
  ]);
  g.ellipsoid(78, 15, 26, 5, 2.2, 5, saltPure);

  return finish(id, g, ctx);
}

// 6. Swaying Tidal Saltmarsh Sea-Reed Clump with Feathery White Plumes & Fiddler-Crab Mud Burrows
function buildSwayingSeareedClump(id, ctx) {
  const g = grid(98, 130, 92, COASTAL_PROP_V3_VOXEL_M);
  const darkMud = paint('ashlar', 0x3b3129);
  const wetMud = paint('plaster', 0x57483a);
  const stone = paint('ashlar', 0x636970);
  const reedBase = paint('thatch', 0x456e3e);
  const reedMid = paint('thatch', 0x769446);
  const reedGold = paint('thatch', 0xb89e56);
  const plumeWhite = paint('feather', 0xede6d5);
  const plumeBuff = paint('feather', 0xd6c7ab);
  const shellWhite = paintSaltGrain(0xf2efe9);
  const tideWater = paintBrineWater(0x2c7885);
  const crabOrange = paint('glaze', 0xd95f2b);

  // Sculpted wet black-brown tidal mudflat hummock (y = 0..19)
  for (let y = 0; y <= 19; y++) {
    const t = y / 19;
    const rx = Math.round(40 * (1 - t * 0.48));
    const rz = Math.round(36 * (1 - t * 0.48));
    for (let dx = -rx; dx <= rx; dx++) {
      for (let dz = -rz; dz <= rz; dz++) {
        if (Math.hypot(dx / Math.max(1, rx), dz / Math.max(1, rz)) <= 1.0) {
          setCell(g, 48 + dx, y, 45 + dz, y < 6 ? darkMud : wetMud);
        }
      }
    }
  }
  g.box(20, 4, 58, 44, 7, 73, tideWater, 'emissive_lamp');
  g.ellipsoid(71, 10, 30, 5, 3.5, 4.5, stone);
  for (const [sx, sy, sz] of [[26, 9, 30], [64, 13, 62], [38, 15, 56]]) {
    g.ellipsoid(sx, sy, sz, 2.8, 1.3, 2.4, shellWhite);
  }

  // Two raised mud-turret fiddler-crab burrows (`招潮蟹洞`) with dark burrow shafts & orange crab claw
  for (const [bx, by, bz] of [[66, 13, 52], [28, 12, 49]]) {
    turnStack(g, bx, bz, [[by - 3, 5.5], [by + 4, 4.4]], darkMud);
    g.clearBox(bx - 2, by - 1, bz - 2, bx + 2, by + 5, bz + 2);
  }
  g.ellipsoid(68, 17, 54, 2.6, 1.6, 2.0, crabOrange);
  strand(g, [[69, 17, 55], [73, 19, 57]], crabOrange, 1.0);

  // 9 staggered wind-bent sea-reed stalks with green-to-gold gradient, ribbon blades & fluffy white plumes
  const stalks = [
    [46, 42, 12, 7, 124, true],
    [39, 46, 10, 8, 117, true],
    [54, 38, 13, 5, 113, true],
    [43, 35, 9, 6, 106, true],
    [57, 47, 11, 8, 102, true],
    [34, 40, 8, 7, 96, true],
    [50, 51, 10, 8, 86, false],
    [60, 40, 10, 4, 80, false],
    [37, 52, 8, 7, 74, false],
  ];
  for (const [idx, [sx, sz, lx, lz, topY, hasPlume]] of stalks.entries()) {
    const midY = Math.round((18 + topY) * 0.54);
    const p0 = [sx, 15, sz];
    const p1 = [sx + Math.round(lx * 0.35), midY, sz + Math.round(lz * 0.35)];
    const p2 = [sx + lx, topY - (hasPlume ? 14 : 0), sz + lz];
    strand(g, [p0, p1], idx % 2 === 0 ? reedBase : reedMid, 1.5);
    strand(g, [p1, p2], reedGold, 1.2);

    if (idx < 6) {
      const dir = idx % 2 === 0 ? 1 : -1;
      const leafMid = [p1[0] + dir * 8, p1[1] + 6, p1[2] + 5];
      const leafTip = [p1[0] + dir * 14, p1[1] - 4, p1[2] + 9];
      strand(g, [p1, leafMid, leafTip], idx % 3 === 0 ? reedGold : reedMid, 0.95);
    }

    if (hasPlume) {
      const tip = [sx + lx + 4, topY, sz + lz + 3];
      strand(g, [p2, tip], idx % 2 === 0 ? plumeWhite : plumeBuff, 2.4);
      g.ellipsoid(
        Math.round((p2[0] + tip[0]) * 0.5),
        Math.round((p2[1] + tip[1]) * 0.5),
        Math.round((p2[2] + tip[2]) * 0.5),
        3.2,
        4.8,
        2.8,
        idx % 2 === 0 ? plumeWhite : plumeBuff
      );
    }
  }

  return finish(id, g, ctx);
}

// 7. Wind-Rippled Coastal Sand-Dune Marram Grass Tuft with Fibrous Roots & Half-Buried Scallops
function buildDuneMarramTuft(id, ctx) {
  const g = grid(104, 80, 96, COASTAL_PROP_V3_VOXEL_M);
  const cx = 52;
  const cz = 48;
  const wetSand = paint('plaster', 0x9c8663);
  const drySand = paint('plaster', 0xd8c396);
  const sandCrest = paintSaltGrain(0xeadab3);
  const rootFiber = paint('timber', 0x6b4b2e);
  const driftwood = paint('timber', 0x8f8272);
  const marramDeep = paint('thatch', 0x4f7552);
  const marramSage = paint('thatch', 0x7d9c73);
  const marramTip = paint('thatch', 0xbab077);
  const scallopPink = paint('glaze', 0xe08d79);
  const scallopIvory = paintSaltGrain(0xf5efe4);

  // Smooth wind-rippled golden sand micro-dune (y = 0..20)
  for (let x = 8; x <= 96; x++) {
    for (let z = 8; z <= 88; z++) {
      const dx = (x - cx) / 44;
      const dz = (z - cz) / 40;
      const d = Math.hypot(dx, dz);
      if (d > 1.0) continue;
      const ripple = Math.sin(x * 0.18 + z * 0.1) * 1.1;
      const h = Math.max(1, Math.round((1 - d * d) * 18 + ripple));
      for (let y = 0; y <= h; y++) {
        const m = y < 4 ? wetSand : y === h && ripple > 0.35 ? sandCrest : drySand;
        setCell(g, x, y, z, m);
      }
    }
  }

  // Exposed tangled fibrous marram root network gripping the windward sand slope
  for (let k = -2; k <= 2; k++) {
    strand(
      g,
      [
        [cx + k * 4, 17, cz + 3],
        [cx + k * 6, 12, cz + 15],
        [cx + k * 8, 6, cz + 25],
      ],
      rootFiber,
      1.0
    );
  }
  strand(g, [[36, 11, 62], [52, 13, 60], [68, 11, 63]], rootFiber, 0.95);

  // Sun-bleached driftwood branch & two ribbed half-buried scallop shells (`半埋扇贝壳`)
  strand(g, [[20, 9, 36], [34, 12, 30], [44, 11, 25]], driftwood, 1.9);
  for (const [sx, sy, sz, col] of [[72, 11, 57, scallopPink], [30, 9, 62, scallopIvory]]) {
    g.ellipsoid(sx, sy, sz, 4.5, 2.2, 4.0, col);
    strand(g, [[sx - 2, sy + 1, sz - 2], [sx + 2, sy + 2, sz + 2]], scallopIvory, 0.8);
  }

  // 14 radiating fountain-curved grey-green marram grass blades
  for (let i = 0; i < 14; i++) {
    const ang = (i / 14) * Math.PI * 2 + (i % 3) * 0.1;
    const baseR = 3 + (i % 3) * 3;
    const reach = 20 + (i % 4) * 4;
    const peakY = 50 + (i % 4) * 7;
    const bx = cx + Math.cos(ang) * baseR;
    const bz = cz + Math.sin(ang) * baseR;
    const mx = cx + Math.cos(ang) * (reach * 0.55) + 3;
    const mz = cz + Math.sin(ang) * (reach * 0.55);
    const tx = cx + Math.cos(ang) * reach + 7;
    const tz = cz + Math.sin(ang) * reach;
    const tipY = peakY - 10 - (i % 3) * 3;
    strand(g, [[bx, 16, bz], [mx, peakY, mz]], i % 2 === 0 ? marramDeep : marramSage, 1.4);
    strand(g, [[mx, peakY, mz], [tx, tipY, tz]], i % 3 === 0 ? marramTip : marramSage, 1.0);
  }

  return finish(id, g, ctx);
}

// 8. Alkali-Frosted Coastal Limestone Ledge with Emerald-to-Carmine Succulent Saltbush Cushions
function buildSaltbushScrubLedge(id, ctx) {
  const g = grid(106, 74, 92, COASTAL_PROP_V3_VOXEL_M);
  const darkRock = paint('ashlar', 0x3b424c);
  const greyRock = paint('ashlar', 0x6c7480);
  const paleRock = paint('plaster', 0x9aa2ad);
  const alkaliSalt = paintSaltGrain(0xf3f6fa);
  const rootWood = paint('timber', 0x5c3e28);
  const silverOrache = paint('thatch', 0x93a89e);
  const suaeda = paintHalophyteGradient();

  // Two-step wave-eroded coastal grey limestone ledge covered in white alkali-salt efflorescence (y = 0..24)
  stampMudStonePad(g, 8, 10, 98, 82, 10, darkRock, greyRock, alkaliSalt);
  stampMudStonePad(g, 14, 14, 88, 70, 18, greyRock, paleRock, alkaliSalt);
  stampMudStonePad(g, 22, 18, 74, 58, 24, greyRock, greyRock, alkaliSalt);

  // White salt-alkali flower crusts lining the rock step crevices
  g.box(16, 10, 68, 86, 12, 71, alkaliSalt);
  g.box(24, 18, 56, 72, 20, 59, alkaliSalt);

  // Plump succulent emerald-to-carmine-violet suaeda/samphire (`碱蓬`) scrub cushions & woody stems
  const mounds = [
    [46, 38, 24, 16, 14, 14],
    [32, 42, 24, 13, 12, 12],
    [60, 36, 24, 14, 13, 12],
    [50, 52, 18, 13, 11, 11],
    [72, 48, 18, 12, 11, 11],
    [28, 58, 18, 11, 10, 10],
  ];
  for (const [mx, mz, baseY, rx, ry, rz] of mounds) {
    strand(g, [[mx, baseY - 2, mz], [mx, baseY + 10, mz]], rootWood, 1.9);
    g.ellipsoid(mx, baseY + ry + 2, mz, rx, ry, rz, suaeda);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + mx * 0.1;
      const sx = mx + Math.cos(a) * (rx * 0.45);
      const sz = mz + Math.sin(a) * (rz * 0.45);
      strand(
        g,
        [
          [sx, baseY + ry + 4, sz],
          [sx + Math.cos(a) * 2, baseY + ry * 2 + 4, sz + Math.sin(a) * 2],
        ],
        suaeda,
        1.5
      );
    }
  }

  for (const [ox, oz] of [[80, 30], [22, 32], [78, 62]]) {
    g.ellipsoid(ox, 17, oz, 6.5, 5.5, 6.5, silverOrache);
  }

  return finish(id, g, ctx);
}

// 9. Hawser-Wrapped Bog-Oak Dock Mooring Piling with Barnacle-Oyster Zone, Copper Cap & Iron Shackle
function buildHawserWrappedPiling(id, ctx) {
  const g = grid(96, 120, 90, COASTAL_PROP_V3_VOXEL_M);
  const cx = 48;
  const cz = 43;
  const wetStone = paint('ashlar', 0x3b434d);
  const bogOak = paint('timber', 0x38261a);
  const weatheredOak = paint('timber', 0x5e412b);
  const barnacle = paintSaltGrain(0xe3e0d6);
  const oyster = paint('ashlar', 0x7b7882);
  const algae = paint('thatch', 0x376642);
  const hawser = paint('thatch', 0xb88f52);
  const hawserDark = paint('thatch', 0x876435);
  const iron = paint('metal', 0x2c323b);
  const copperCap = paint('tile', 0x468577);
  const copperRim = paint('metal', 0xa85f38);

  // Submerged-tide stone & timber dock apron base (y = 0..12)
  stampMudStonePad(g, 8, 8, 88, 82, 9, wetStone, oyster, barnacle);
  g.box(16, 9, 16, 80, 11, 38, bogOak);

  // Triple clustered mooring dolphin pilings: tall central bollard + 2 batter-piles
  const piles = [
    [cx, cz - 2, 13, 111],
    [cx - 14, cz + 5, 9, 92],
    [cx + 14, cz + 4, 9, 88],
  ];
  for (const [px, pz, r, topY] of piles) {
    for (let y = 9; y <= topY; y++) {
      const m = y < 38 ? bogOak : weatheredOak;
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          const d = Math.hypot(dx, dz);
          if (d <= r) {
            const isAlgae = y >= 28 && y <= 38 && d >= r - 1.3 && (Math.floor(dx / 2) + y) % 3 === 0;
            setCell(g, px + dx, y, pz + dz, isAlgae ? algae : m);
          }
        }
      }
    }
    turnStack(g, px, pz, [[topY, r + 1.2], [topY + 2, r + 0.4]], copperRim);
    turnStack(g, px, pz, [[topY + 2, r], [topY + 5, 2.5]], copperCap);
  }

  // Barnacle & oyster colonies anchored directly onto each piling's lower perimeter (`y = 13..37`)
  for (const [pIdx, [px, pz, r]] of piles.entries()) {
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2 + pIdx * 0.7;
      const py = 13 + (k % 5) * 5;
      const bx = Math.round(px + Math.cos(a) * (r - 0.5));
      const bz = Math.round(pz + Math.sin(a) * (r - 0.5));
      g.ellipsoid(bx, py, bz, 3.0, 2.2, 3.0, (k + pIdx) % 3 === 0 ? oyster : barnacle);
    }
  }

  // Bolted forged-iron binding collar strapping the 3 pilings together (y = 40..44)
  for (let y = 40; y <= 44; y++) {
    strand(
      g,
      [
        [cx - 24, y, cz + 5],
        [cx, y, cz - 15],
        [cx + 24, y, cz + 4],
        [cx, y, cz + 15],
        [cx - 24, y, cz + 5],
      ],
      iron,
      1.5
    );
  }

  // 5 tight helical turns of thick braided hemp hawser rope (`y = 47..80`) + trailing dock bight coil
  const ropePts = [];
  for (let step = 0; step <= 60; step++) {
    const turns = (step / 60) * 5.0;
    const th = turns * Math.PI * 2;
    const ry = 47 + (step / 60) * 32;
    const rx = cx + Math.cos(th) * 21;
    const rz = cz + 2 + Math.sin(th) * 15;
    ropePts.push([rx, ry, rz]);
  }
  strand(g, ropePts, hawser, 2.1);
  strand(
    g,
    [
      [cx + 20, 48, cz + 5],
      [74, 24, 56],
      [70, 11, 66],
      [52, 11, 71],
      [34, 11, 66],
    ],
    hawserDark,
    2.2
  );

  // Forged-iron mooring eye-bolt & hanging tie-loop on front face
  g.box(cx - 4, 86, cz + 10, cx + 4, 93, cz + 15, iron);
  strand(
    g,
    [
      [cx - 4, 88, cz + 15],
      [cx - 6, 80, cz + 19],
      [cx, 77, cz + 21],
      [cx + 6, 80, cz + 19],
      [cx + 4, 88, cz + 15],
    ],
    iron,
    1.5
  );

  return finish(id, g, ctx);
}

// 10. Stacked Woven-Bamboo Crab-Pot Traps on Wet Timber Pallet with Red Buoy Ball & Bait Bag (W07 P1 budget-converged)
function qCrabPaint(kind, baseHex, qx = 6, qy = 4, qz = 6) {
  const fn = paint(kind, baseHex);
  return (x, y, z) =>
    fn(
      Math.floor(x / qx) * qx,
      Math.floor(y / qy) * qy,
      Math.floor(z / qz) * qz
    );
}

function measureCoastalGridBox(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const row = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[row + x] !== 0) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (z < minZ) minZ = z;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX,
    minY,
    minZ,
    maxX,
    maxY,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
  };
}

function buildBambooCrabpotStack(id, ctx) {
  const g = grid(98, 62, 80, COASTAL_PROP_V3_VOXEL_M);
  const wetPlank = qCrabPaint('timber', 0x5c3f29, 14, 4, 14);
  const darkWood = qCrabPaint('timber', 0x3b2618, 14, 4, 14);
  const bambooTan = 0xc69e5a;
  const bambooGold = 0xb58c49;
  const bambooAged = 0x997339;
  const bambooShadow = 0x78582a;
  const bambooGreen = 0x5f8247;
  const bambooOlive = 0x759453;
  const trapCore = 0x332417;
  const hempRope = 0x947041;
  const hempShade = 0x755630;
  const buoyRed = 0xc9352c;
  const buoyCrimson = 0xa3261f;
  const buoyWhite = 0xf2f0e8;
  const baitNet = 0x435b53;
  const baitFish = 0xd89a64;
  const saltGlint = 0xe4ebf2;
  const iron = 0x333942;

  // 1. Exact grounded wet harbor timber pallet base (y = 0..5 -> minY = 0.0000m!)
  for (const sx of [16, 48, 80]) {
    g.box(sx - 3, 0, 10, sx + 3, 2, 69, darkWood);
  }
  for (const pz of [12, 27, 42, 57]) {
    g.box(10, 3, pz, 87, 5, pz + 8, wetPlank);
    for (const nx of [16, 48, 80]) {
      g.box(nx - 1, 5, pz + 3, nx, 5, pz + 4, iron);
    }
  }
  g.box(12, 5, 13, 19, 5, 15, saltGlint);

  // 2. Sculpted 2-cell-aligned chamfered-arch split-bamboo crab-pot cage:
  //    Preserves woven bamboo slats, green-bamboo binding hoops, recessed conical inverted-funnel
  //    throat (倒漏斗口) & visible inner salted-fish bait pouch (诱饵咸鱼袋) with greedy-clean quads
  function stampCrabPotClean(x0, x1, y0, z0, z1, throatPlusZ = true) {
    const midX = Math.round((x0 + x1) * 0.5);
    const halfW = Math.round((x1 - x0) * 0.5); // 16
    const archH = 18;
    const mz = Math.round((z0 + z1) * 0.5);

    for (let z = z0; z <= z1; z += 1) {
      const dzRel = z - z0;
      const isHoop = z <= z0 + 1 || z >= z1 - 1 || dzRel % 15 <= 1;
      const distToMouth = throatPlusZ ? z1 - z : z - z0;
      const inFunnel = distToMouth <= 8;
      const funnelHalf = inFunnel ? 3 + Math.floor((8 - distToMouth) * 0.5) : 0;

      for (let dy = 0; dy <= archH; dy += 1) {
        const dy2 = Math.floor(dy / 2) * 2;
        const maxDx = Math.min(halfW + (isHoop ? 1 : 0), halfW + 7 - Math.max(0, dy2 - 6));
        if (maxDx < 3) continue;

        for (let dx = -maxDx; dx <= maxDx; dx += 1) {
          const x = midX + dx;
          const adx = Math.abs(dx);

          // Recessed stepped octagonal inverted-funnel throat opening at mouth end
          if (inFunnel && dy >= 5 && dy <= 14) {
            const fdy = Math.abs(dy - 9);
            const oct = Math.max(adx, fdy, Math.floor((adx + fdy) * 0.72));
            if (oct < funnelHalf - 1) continue;
            if (oct <= funnelHalf) {
              setCell(g, x, y0 + dy, z, distToMouth <= 2 ? bambooTan : bambooGreen);
              continue;
            }
          }

          const onShell = dy <= 1 || dy >= archH - 1 || adx >= maxDx - 1 || z === z0 || z === z1;
          if (!onShell) {
            setCell(g, x, y0 + dy, z, trapCore);
            continue;
          }

          if (isHoop) {
            const hCol = z <= z0 + 1 || z >= z1 - 1 ? bambooAged : dy >= 12 ? bambooOlive : bambooGreen;
            setCell(g, x, y0 + dy, z, hCol);
          } else {
            const slatIdx = Math.floor((dx + halfW) / 4) + (dy >= 10 ? 1 : 0);
            const sCol = slatIdx % 3 === 0 ? bambooTan : slatIdx % 3 === 1 ? bambooGold : bambooShadow;
            setCell(g, x, y0 + dy, z, sCol);
          }
        }
      }
    }

    // Salted-fish mesh bait pouch nestled visibly inside the recessed funnel throat
    const baitZ = throatPlusZ ? z1 - 8 : z0 + 8;
    g.box(midX - 3, y0 + 7, baitZ - 2, midX + 3, y0 + 11, baitZ + 2, baitNet);
    g.box(midX - 2, y0 + 8, baitZ - 3, midX + 2, y0 + 10, baitZ + 3, baitFish);

    // Top bamboo carry-handle loop along the pot spine
    g.box(midX - 2, y0 + archH + 1, mz - 6, midX + 2, y0 + archH + 2, mz + 6, bambooTan);
    g.box(midX - 2, y0 + archH + 1, mz - 6, midX + 2, y0 + archH + 2, mz - 5, bambooGreen);
    g.box(midX - 2, y0 + archH + 1, mz + 5, midX + 2, y0 + archH + 2, mz + 6, bambooGreen);
  }

  // Three staggered stacked crab-pot cages (2 on bottom pallet, 1 nested across their top saddle)
  stampCrabPotClean(12, 44, 6, 14, 60, true);
  stampCrabPotClean(52, 84, 6, 16, 62, false);
  stampCrabPotClean(32, 64, 25, 16, 60, true);

  // 3. Coiled waxed hemp trap-line & two octagonal red-and-white wooden buoy floats (红白浮木标牌)
  for (let y = 25; y <= 28; y += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz)) + Math.min(Math.abs(dx), Math.abs(dz)) * 0.5;
        if (oct >= 2.8 && oct <= 5.6) {
          setCell(g, 73 + dx, y, 47 + dz, y % 2 === 0 ? hempRope : hempShade);
        }
      }
    }
  }
  g.box(65, 26, 46, 69, 28, 48, hempRope);

  for (const [fx, fy, fz] of [
    [74, 30, 31],
    [20, 11, 65],
  ]) {
    for (let dy = -5; dy <= 5; dy += 1) {
      const r = Math.abs(dy) >= 4 ? 3 : 4;
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (Math.abs(dx) + Math.abs(dz) > r + 2) continue;
          const col = Math.abs(dy) <= 1 ? buoyWhite : dy > 1 ? buoyRed : buoyCrimson;
          setCell(g, fx + dx, fy + dy, fz + dz, col);
        }
      }
    }
  }
  g.box(65, 28, 30, 71, 30, 32, hempRope);
  g.box(19, 9, 60, 22, 11, 62, hempRope);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

// 11. Two-Tier Green-Bamboo Sun-Dried Fish Trestle with Woven Trays, Split Salted Fish & Bird-Scare Bells
function buildSunfishBambooTrestle(id, ctx) {
  const g = grid(106, 90, 82, COASTAL_PROP_V3_VOXEL_M);
  const stone = paint('ashlar', 0x676d75);
  const greenBamboo = paint('timber', 0x567a46);
  const agedBamboo = paint('timber', 0xb89454);
  const trayWeave = paint('thatch', 0xcfa966);
  const lashing = paint('timber', 0x5c3e26);
  const silverFish = paint('metal', 0xd6dfe8);
  const curedFlesh = paint('glaze', 0xd99b52);
  const driedSquid = paint('silk', 0x9e473b);
  const saltPure = paintSaltGrain(0xf6f9fc);
  const brassBell = paint('metal', 0xe0b24c);
  const redRibbon = paint('silk', 0xc92a2a);

  // Flagstone & bamboo ground sill base (y = 0..6)
  stampMudStonePad(g, 8, 10, 98, 72, 4, stone, stone, saltPure);
  g.box(12, 4, 14, 94, 7, 18, agedBamboo);
  g.box(12, 4, 64, 94, 7, 68, agedBamboo);

  // Cross-lashed green-bamboo A-frame legs at West, Mid & East (x = 15, 53, 91)
  for (const ax of [15, 53, 91]) {
    strand(g, [[ax, 6, 16], [ax, 82, 37]], greenBamboo, 1.8);
    strand(g, [[ax, 6, 66], [ax, 82, 35]], greenBamboo, 1.8);
    g.ellipsoid(ax, 77, 36, 2.5, 2.4, 2.8, lashing);
    strand(g, [[ax, 29, 23], [ax, 24, 60]], greenBamboo, 1.5);
    strand(g, [[ax, 56, 29], [ax, 51, 53]], greenBamboo, 1.5);
  }
  for (const [ry, rz] of [[30, 26], [25, 58], [57, 31], [52, 51]]) {
    strand(g, [[12, ry, rz], [94, ry, rz]], greenBamboo, 1.6);
  }
  strand(g, [[12, 79, 36], [94, 79, 36]], agedBamboo, 1.5);

  // Helper to sculpt an inclined woven-bamboo drying tray loaded with split salted fish
  function stampDryingTray(cx, cz, yRear, zSpan, yDrop, isSquidMix = false) {
    const rx = 15;
    const rz = Math.round(zSpan / 2);
    for (let dz = -rz; dz <= rz; dz++) {
      const ty = Math.round(yRear - ((dz + rz) / Math.max(1, 2 * rz)) * yDrop);
      for (let dx = -rx; dx <= rx; dx++) {
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.0) continue;
        const isRim = d >= 0.85;
        const m = isRim ? agedBamboo : trayWeave;
        g.box(cx + dx, ty, cz + dz, cx + dx, ty + (isRim ? 2 : 1), cz + dz, m);
      }
    }
    for (const fxOff of [-8, 0, 8]) {
      const fz0 = -rz + 4;
      const fz1 = rz - 4;
      for (let dz = fz0; dz <= fz1; dz++) {
        const ty = Math.round(yRear - ((dz + rz) / Math.max(1, 2 * rz)) * yDrop) + 2;
        const u = (dz - fz0) / Math.max(1, fz1 - fz0);
        const bodyW = u > 0.82 ? Math.round(1 + (u - 0.82) * 9) : Math.round(2.3 * Math.sin(u * Math.PI * 0.92) + 0.5);
        for (let wx = -bodyW; wx <= bodyW; wx++) {
          const fishMat = isSquidMix && fxOff > 0
            ? (Math.abs(wx) === bodyW ? saltPure : driedSquid)
            : (wx === 0 ? saltPure : wx > 0 ? silverFish : curedFlesh);
          setCell(g, cx + fxOff + wx, ty, cz + dz, fishMat);
        }
      }
    }
  }

  stampDryingTray(34, 42, 31, 30, 5, false);
  stampDryingTray(72, 42, 31, 30, 5, true);
  stampDryingTray(34, 41, 58, 20, 5, true);
  stampDryingTray(72, 41, 58, 20, 5, false);

  // Small woven salt-tub resting under the lower rack
  stampOctShell(g, 53, 42, [
    [5, 7, 6, 0, agedBamboo],
    [8, 13, 8, 5, agedBamboo],
  ]);
  g.ellipsoid(53, 12, 42, 5.5, 2.2, 5.5, saltPure);

  // Overhead hemp bird-scare cord with hanging brass bells & red cloth strips
  strand(g, [[15, 80, 36], [34, 74, 36], [53, 80, 36], [72, 74, 36], [91, 80, 36]], lashing, 0.9);
  for (const bx of [34, 72]) {
    turnStack(g, bx, 36, [[70, 2.5], [74, 1.5]], brassBell);
    strand(g, [[bx, 70, 36], [bx + 2, 65, 38]], redRibbon, 1.0);
  }

  return finish(id, g, ctx);
}

/* ============================================================================
 * GROUP B: 5 COASTAL SALTPAN, WINDWHEEL & REEF LANDFORMS (0.036m)
 * ========================================================================== */

// 12. Stepped Bluestone Crystallizing Saltpan Terraces (Blue Seawater -> Amber Bittern -> White Salt)
function buildSteppedBrineSaltpan(id, ctx) {
  const g = grid(126, 50, 106, COASTAL_LANDFORM_V3_VOXEL_M);
  const bedrock = paint('ashlar', 0x343942);
  const bluestone = paint('ashlar', 0x5f6873);
  const rammedClay = paint('plaster', 0x82735e);
  const wetSand = paint('plaster', 0x9e8c6f);
  const bamboo = paint('thatch', 0x7a944e);
  const timber = paint('timber', 0x6e4b2e);
  const saltPure = paintSaltGrain(0xf7f9fc);
  const saltCrust = paintSaltGrain(0xd8e2ec);
  const seaBlue = paintBrineWater(0x1e6b8c);
  const midBrine = paintBrineWater(0x4ba89c);
  const amberBittern = paintBrineWater(0xc98249);
  const marshGrass = paint('thatch', 0x4d7844);

  // Coastal bedrock base & tidal eroded shingle skirt (y = 0..10)
  stampMudStonePad(g, 4, 6, 121, 99, 8, bedrock, bluestone, saltCrust);
  g.box(8, 8, 10, 117, 11, 95, wetSand);

  const tiers = [
    [10, 45, 28, seaBlue, false],
    [46, 81, 22, midBrine, false],
    [82, 116, 16, amberBittern, true],
  ];
  for (const [x0, x1, dikeTop, waterMat, hasSaltHeaps] of tiers) {
    g.box(x0, 9, 12, x1, dikeTop, 93, bluestone);
    g.box(x0 + 1, dikeTop, 13, x1 - 1, dikeTop, 92, rammedClay);
    for (const [z0, z1] of [[16, 50], [55, 89]]) {
      g.clearBox(x0 + 3, dikeTop - 4, z0, x1 - 3, dikeTop + 1, z1);
      g.box(x0 + 3, dikeTop - 4, z0, x1 - 3, dikeTop - 2, z1, waterMat, 'emissive_lamp');
      g.box(x0 + 2, dikeTop, z0 - 1, x1 - 2, dikeTop, z0 - 1, saltCrust);
      g.box(x0 + 2, dikeTop, z1 + 1, x1 - 2, dikeTop, z1 + 1, saltCrust);

      if (hasSaltHeaps) {
        for (const rz of [z0 + 8, z0 + 18, z0 + 27]) {
          strand(g, [[x0 + 6, dikeTop - 1, rz], [x1 - 6, dikeTop - 1, rz]], saltPure, 2.0);
        }
        const mx = Math.round((x0 + x1) / 2);
        const mz = Math.round((z0 + z1) / 2);
        for (let h = 0; h <= 8; h++) {
          const r = Math.max(1.5, 7 - h * 0.7);
          g.ellipsoid(mx, dikeTop - 1 + h, mz, r, 0.9, r, h < 2 ? saltCrust : saltPure);
        }
      }
    }
  }

  // Stone seawater header box on upper-west corner
  g.box(10, 28, 44, 24, 38, 60, bluestone);
  g.clearBox(13, 32, 47, 21, 39, 57);
  g.box(13, 32, 47, 23, 35, 57, seaBlue, 'emissive_lamp');

  // Split-bamboo brine conduit channels & wooden sluice gates cascading between tiers
  for (const [gx, gy] of [[45, 28], [81, 22]]) {
    for (const gz of [32, 72]) {
      g.box(gx - 2, gy - 3, gz - 2, gx + 3, gy + 4, gz + 2, timber);
      strand(g, [[gx - 3, gy - 2, gz], [gx + 6, gy - 5, gz]], bamboo, 1.8);
      strand(g, [[gx + 5, gy - 5, gz], [gx + 7, gy - 9, gz]], midBrine, 1.3, 'emissive_lamp');
    }
  }

  g.box(80, 22, 51, 83, 45, 54, timber);
  strand(g, [[89, 17, 46], [82, 44, 52]], timber, 1.3);
  g.box(87, 16, 44, 92, 19, 48, saltCrust);
  for (const [fx, fy, fz] of [[12, 12, 93], [114, 12, 13], [60, 12, 93]]) {
    g.ellipsoid(fx, fy + 3, fz, 4.5, 4.0, 4.0, marshGrass);
  }

  return finish(id, g, ctx);
}

// 13. Sea-Wind Canvas-Sail Dragon-Bone Brine Lift Windwheel Tower & Stone Sump Canal (W07 K: kineticParts spin + slope foundation)
const WINDWHEEL_SUBMERGED_CELLS = 10; // 10 * 0.036m = 0.36m submerged stone plinth -> minY = -0.36m
const MAT_BRINE_WINDWHEEL_ROTOR = 'brine_windwheel_rotor';

function buildBrineLiftWindwheel(id, ctx) {
  const vs = COASTAL_LANDFORM_V3_VOXEL_M;
  const g = grid(114, 134, 104, vs);
  const bedrock = qCrabPaint('ashlar', 0x333942, 4, 3, 4);
  const seaStone = qCrabPaint('ashlar', 0x626b75, 4, 3, 4);
  const mortar = qCrabPaint('plaster', 0xb0a796, 4, 2, 4);
  const firDark = qCrabPaint('timber', 0x4a311e, 3, 4, 3);
  const firLight = qCrabPaint('timber', 0x825938, 3, 4, 3);
  const bamboo = qCrabPaint('thatch', 0x9c8a50, 3, 3, 3);
  const sailCloth = qCrabPaint('silk', 0xefe7d4, 4, 4, 3);
  const sailShade = qCrabPaint('silk', 0xd1c3a5, 4, 4, 3);
  const brineDeep = qCrabPaint('glaze', 0x1f7287, 5, 2, 5);
  const brineMid = qCrabPaint('glaze', 0x48a3b5, 5, 2, 5);
  const brineFoam = qCrabPaint('plaster', 0xe8f3f6, 3, 2, 3);
  const saltCrust = qCrabPaint('plaster', 0xd7e1eb, 3, 2, 3);
  const iron = qCrabPaint('metal', 0x303640, 3, 3, 3);
  const bronze = qCrabPaint('metal', 0xb8893d, 3, 3, 3);

  const grade = WINDWHEEL_SUBMERGED_CELLS; // y = 10 -> world y = 0.0m; y = 0..9 -> -0.36m..0.0m

  // 1. Deep submerged stone-and-mudflat foundation plinth (y = 0..grade, hollow interior core)
  g.box(8, 0, 10, 105, grade, 80, bedrock);
  g.clearBox(14, 2, 16, 99, grade - 3, 74);
  g.box(10, grade - 2, 12, 103, grade, 78, seaStone);
  for (const cx of [8, 100]) {
    for (const cz of [10, 75]) {
      g.box(cx, 0, cz, cx + 5, grade + 2, cz + 5, mortar);
    }
  }

  // 2. Lower tidal brine intake sump basin (x = 12..70, z = 16..74, y = grade..grade+11 = 21)
  g.box(12, grade + 1, 16, 70, grade + 11, 74, seaStone);
  g.box(13, grade + 11, 17, 69, grade + 11, 73, saltCrust);
  g.clearBox(17, grade + 3, 21, 66, grade + 12, 69);
  g.box(17, grade + 3, 21, 44, grade + 8, 69, brineDeep);
  g.box(45, grade + 3, 21, 66, grade + 8, 69, brineMid);
  g.box(42, grade + 8, 24, 47, grade + 8, 66, brineFoam);

  // 3. Elevated mortared bluestone brine header cistern on East (x = 71..101, z = 20..70, y <= grade+27 = 37 << 60!)
  g.box(71, grade + 1, 20, 101, grade + 27, 70, seaStone);
  g.box(70, grade + 26, 19, 102, grade + 27, 71, mortar);
  g.clearBox(75, grade + 12, 24, 97, grade + 28, 66);
  g.box(75, grade + 12, 24, 97, grade + 23, 66, brineMid);
  g.box(76, grade + 23, 38, 84, grade + 23, 52, brineFoam);
  // Bamboo brine discharge spout on +X feeding upper saltpans
  g.box(98, grade + 21, 43, 106, grade + 24, 47, bamboo);
  g.clearBox(98, grade + 23, 44, 106, grade + 25, 46);
  g.box(97, grade + 22, 44, 105, grade + 22, 46, brineFoam);

  // 4. Inclined dragon-bone chain-pump wooden trough (龙骨刮水板提卤槽, y <= 46 << 60!)
  for (let i = 0; i <= 50; i += 1) {
    const x = 25 + i;
    const y = grade + 5 + Math.round((i / 50) * 23);
    g.box(x, y, 41, x, y + 6, 49, firLight);
    g.clearBox(x, y + 2, 43, x, y + 7, 47);
    g.box(x, y + 2, 43, x, y + 4, 47, i > 40 ? brineFoam : brineMid);
    if (i % 6 === 0) {
      g.box(x, y + 3, 43, x + 1, y + 7, 47, firDark);
    }
  }
  // Lower drive-sprocket timber housing beside cistern (x = 66..76, y = grade+27..49, z = 38..52 -> top y = 49 << 60!)
  g.box(66, grade + 27, 38, 76, 49, 52, firDark);
  g.box(68, 42, 40, 74, 47, 50, bronze);

  // 5. Slender Tapered 4-Post Cross-Braced Timber Wind-Tower:
  //    Centered at wx = 52; above y = 54, tower X stays strictly within [41..63] (|x - 52| <= 11 << 0.7 * 28 = 19.6 -> projected = 0!)
  //    and tower Z stays strictly within [34..64] (18 cells = 0.648m behind rotor plane sailZ = 82 -> clearanceM >= 0.54m >= 0.30m!)
  const wx = 52;
  const wy = 96;
  const sailZ = 82;
  const sr = 28; // 28 * 0.036m = 1.008m blade radius (2.016m rotor diameter)

  const lowerLegs = [
    [38, 28, 43, 37],
    [66, 28, 61, 37],
    [38, 62, 43, 59],
    [66, 62, 61, 59],
  ];
  for (const [bx, bz, mx, mz] of lowerLegs) {
    strand(g, [[bx, grade + 8, bz], [mx, 54, mz]], firDark, 2.2);
  }
  g.box(41, 52, 35, 63, 55, 61, firLight);
  strand(g, [[40, grade + 12, 29], [60, 52, 36]], firLight, 1.3);
  strand(g, [[64, grade + 12, 29], [44, 52, 36]], firLight, 1.3);

  const upperLegs = [
    [43, 37, 45, 41],
    [61, 37, 59, 41],
    [43, 59, 45, 59],
    [61, 59, 59, 59],
  ];
  for (const [mx, mz, tx, tz] of upperLegs) {
    strand(g, [[mx, 54, mz], [tx, 96, tz]], firDark, 1.9);
  }
  g.box(43, 73, 38, 61, 75, 60, firLight);
  strand(g, [[44, 55, 59], [59, 73, 59]], firLight, 1.1);
  strand(g, [[60, 55, 59], [45, 73, 59]], firLight, 1.1);

  // Upper bearing headhouse & peaked timber weather-hood (x = 44..60, y = 91..103, z = 40..64 -> z <= 64!)
  g.box(44, 91, 40, 60, 99, 64, firDark);
  g.box(43, 99, 39, 61, 101, 65, firLight);
  g.box(46, 101, 41, 58, 103, 63, bronze);
  // Vertical king-shaft transmitting wind torque down into the brine chain-pump
  g.box(wx - 1, 32, 48, wx + 1, 93, 50, firDark);
  g.box(wx - 3, 48, 46, wx + 3, 50, 52, bronze);

  // Stationary cantilevered iron-bound wind-shaft bearing arm (x = 50..54, y = 94..98, z = 64..81 = sailZ - 1; r <= 2.83 << 15.4!)
  g.box(wx - 3, 93, 64, wx + 3, 99, 66, iron);
  g.box(wx - 2, 94, 66, wx + 2, 98, sailZ - 1, firDark);
  g.box(wx - 2, 94, sailZ - 3, wx + 2, 98, sailZ - 1, iron);

  // 6. Independent Rotating 4-Sail Windwheel Rotor Submesh ('brine_windwheel_rotor', MAT_BRINE_WINDWHEEL_ROTOR):
  //    Touches stationary shaft at z = sailZ - 1 -> single 6-connected occupancy component, separate GPU submesh!
  g.box(wx - 2, wy - 2, sailZ, wx + 2, wy + 2, sailZ + 2, bronze, MAT_BRINE_WINDWHEEL_ROTOR);
  g.box(wx - 1, wy - sr, sailZ, wx + 1, wy + sr, sailZ + 1, firDark, MAT_BRINE_WINDWHEEL_ROTOR);
  g.box(wx - sr, wy - 1, sailZ, wx + sr, wy + 1, sailZ + 1, firDark, MAT_BRINE_WINDWHEEL_ROTOR);

  const sailWaveA = (x, y, z) => ((y - wy) % 5 === 0 ? bamboo(x, y, z) : sailCloth(x, y, z));
  const sailWaveB = (x, y, z) => ((x - wx) % 5 === 0 ? bamboo(x, y, z) : sailShade(x, y, z));

  // Exactly 4 taut bamboo-battened canvas wind-sails via drape() (satisfies rotorClearance(g) with clearanceM >= 0.54m & projected === 0!)
  drape(g, 8, 19, (u, v) => [wx + 2 + u, wy + 8 + v, sailZ + (u > 4 ? 1 : 0)], sailWaveA, MAT_BRINE_WINDWHEEL_ROTOR);
  drape(g, 8, 19, (u, v) => [wx - 2 - u, wy - 8 - v, sailZ + (u > 4 ? 1 : 0)], sailWaveA, MAT_BRINE_WINDWHEEL_ROTOR);
  drape(g, 19, 8, (u, v) => [wx + 8 + u, wy - 2 - v, sailZ + (v > 4 ? 1 : 0)], sailWaveB, MAT_BRINE_WINDWHEEL_ROTOR);
  drape(g, 19, 8, (u, v) => [wx - 8 - u, wy + 2 + v, sailZ + (v > 4 ? 1 : 0)], sailWaveB, MAT_BRINE_WINDWHEEL_ROTOR);

  g.pruneFloatingVoxels();
  const occ = measureCoastalGridBox(g);
  const [spanX, , spanZ] = occ.span;
  const yShift = +( -grade * vs ).toFixed(5);
  const toX = (gx) => +((gx - occ.minX - spanX * 0.5) * vs).toFixed(4);
  const toY = (gy) => +((gy - grade) * vs).toFixed(4);
  const toZ = (gz) => +((gz - occ.minZ - spanZ * 0.5) * vs).toFixed(4);

  const hw = +((spanX * vs) * 0.5).toFixed(4);
  const hd = +((spanZ * vs) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: Math.abs(yShift),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: yShift, z: -hd }),
      Object.freeze({ x: hw, y: yShift, z: -hd }),
      Object.freeze({ x: -hw, y: yShift, z: hd }),
      Object.freeze({ x: hw, y: yShift, z: hd }),
    ]),
  });

  const kineticParts = Object.freeze([
    Object.freeze({
      node: MAT_BRINE_WINDWHEEL_ROTOR,
      mode: 'rotate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toX(wx + 0.5), toY(wy + 0.5), toZ(sailZ + 1)]),
      speed: 0.75,
    }),
  ]);

  const h = finish(id, g, ctx, {
    kineticParts,
    foundationMeta,
    groundOffsetY: 0,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
    }
    if (buf.materialKey === MAT_BRINE_WINDWHEEL_ROTOR) {
      buf.name = MAT_BRINE_WINDWHEEL_ROTOR;
      if (h.object3D.children?.[bi]) {
        h.object3D.children[bi].name = MAT_BRINE_WINDWHEEL_ROTOR;
      }
    }
  }
  const shiftedBounds = {
    min: { x: h.bounds.min.x, y: +(h.bounds.min.y + yShift).toFixed(5), z: h.bounds.min.z },
    max: { x: h.bounds.max.x, y: +(h.bounds.max.y + yShift).toFixed(5), z: h.bounds.max.z },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

// 14. Saltworker Driftwood 4-Post Golden-Reed Thatch Sun-Shade Pavilion with Tea Crock & Salt Baskets
function buildSaltworkerThatchShade(id, ctx) {
  const g = grid(110, 102, 98, COASTAL_LANDFORM_V3_VOXEL_M);
  const mud = paint('ashlar', 0x453d34);
  const cobble = paint('ashlar', 0x6b717a);
  const rammedEarth = paint('plaster', 0xa69172);
  const driftwood = paint('timber', 0x59412e);
  const timberBench = paint('timber', 0x7d5839);
  const goldenReed = paint('thatch', 0xc8a258);
  const deepReed = paint('thatch', 0x99773c);
  const terracotta = paint('glaze', 0x9c4d35);
  const saltPure = paintSaltGrain(0xf6f9fc);
  const marshGrass = paint('thatch', 0x4b7844);
  const rope = paint('thatch', 0x82633b);

  stampMudStonePad(g, 6, 8, 103, 90, 8, mud, cobble, saltPure);
  g.box(16, 8, 18, 94, 16, 80, cobble);
  g.box(19, 15, 21, 91, 17, 77, rammedEarth);
  g.box(44, 8, 80, 66, 13, 86, cobble);

  const corners = [
    [24, 25, 1, 1],
    [86, 25, -1, 1],
    [24, 73, 1, -1],
    [86, 73, -1, -1],
  ];
  for (const [px, pz, sx, sz] of corners) {
    strand(
      g,
      [
        [px, 17, pz],
        [px + sx * 2, 40, pz + sz],
        [px, 64, pz],
      ],
      driftwood,
      2.6
    );
    g.ellipsoid(px, 61, pz, 3.2, 2.4, 3.2, rope);
    strand(g, [[px, 48, pz], [px + sx * 12, 62, pz]], driftwood, 1.5);
    strand(g, [[px, 48, pz], [px, 62, pz + sz * 12]], driftwood, 1.5);
  }
  g.box(22, 61, 23, 88, 64, 27, driftwood);
  g.box(22, 61, 71, 88, 64, 75, driftwood);
  g.box(22, 61, 23, 26, 64, 75, driftwood);
  g.box(84, 61, 23, 88, 64, 75, driftwood);

  lockRoof(g, {
    x0: 22,
    x1: 88,
    z0: 23,
    z1: 75,
    plate: 63,
    rise: 26,
    hip: false,
    kick: 2,
    sag: 2,
    cover: (x, y, z) => ((x + z + y) % 7 < 2 ? deepReed(x, y, z) : goldenReed(x, y, z)),
    wall: driftwood,
    over: 8,
  });
  strand(g, [[13, 92, 49], [97, 92, 49]], goldenReed, 2.4);
  for (const rx of [26, 55, 84]) {
    g.ellipsoid(rx, 93, 49, 2.8, 2.8, 3.0, rope);
  }

  g.box(28, 23, 34, 62, 25, 44, timberBench);
  g.box(31, 17, 36, 34, 23, 42, driftwood);
  g.box(56, 17, 36, 59, 23, 42, driftwood);
  turnStack(g, 48, 39, [[25, 6.5], [27, 4.0], [29, 2.0]], goldenReed);

  stampOctShell(g, 74, 38, [
    [17, 21, 6, 0, terracotta],
    [22, 31, 8, 5, terracotta],
    [32, 34, 7, 4, terracotta],
    [35, 36, 7, 0, timberBench],
  ]);
  strand(g, [[74, 35, 38], [81, 43, 42]], goldenReed, 1.1);

  for (const [bx, bz, r] of [[34, 60, 7], [50, 63, 6]]) {
    stampOctShell(g, bx, bz, [
      [17, 27, r, r - 2, deepReed],
      [28, 29, r + 1, r - 2, goldenReed],
    ]);
    g.ellipsoid(bx, 28, bz, r - 1, 3.5, r - 1, saltPure);
  }
  g.box(85, 46, 74, 88, 52, 77, 0xfbbf24, 'emissive_lamp');
  g.box(84, 52, 73, 89, 54, 78, driftwood);

  for (const [gx, gz] of [[14, 18], [96, 80]]) {
    g.ellipsoid(gx, 12, gz, 5, 4.5, 5, marshGrass);
  }

  return finish(id, g, ctx);
}

// 15. Clay-Lined Brine Settling Basin with Boulder Revetment, Timber Catwalk, Skimmer Boom & Overflow Weir
function buildBrineSettlingBasin(id, ctx) {
  const g = grid(118, 50, 106, COASTAL_LANDFORM_V3_VOXEL_M);
  const seaBoulder = paint('ashlar', 0x454c57);
  const blueStone = paint('ashlar', 0x67707c);
  const blueClay = paint('plaster', 0x76858a);
  const gravel = paint('ashlar', 0x8c877c);
  const timber = paint('timber', 0x734f32);
  const darkWood = paint('timber', 0x472f1d);
  const bamboo = paint('thatch', 0x8a9c52);
  const rawBrine = paintBrineWater(0x3a7a6e);
  const clearBrine = paintBrineWater(0x21859e);
  const scumFoam = paintSaltGrain(0xe8ece6);
  const saltCrust = paintSaltGrain(0xdbe4ed);
  const rope = paint('thatch', 0x9c7b49);

  stampMudStonePad(g, 4, 6, 113, 99, 10, seaBoulder, blueStone, saltCrust);
  stampMudStonePad(g, 10, 12, 107, 93, 16, blueStone, blueStone, saltCrust);

  g.box(14, 12, 18, 98, 29, 88, blueClay);
  g.box(13, 28, 17, 99, 30, 89, blueStone);
  g.clearBox(20, 15, 24, 92, 31, 82);

  g.box(52, 15, 24, 57, 27, 82, gravel);
  g.box(20, 15, 24, 51, 25, 82, rawBrine, 'emissive_lamp');
  g.box(58, 15, 24, 92, 24, 82, clearBrine, 'emissive_lamp');
  g.box(34, 24, 25, 37, 27, 81, timber);
  g.box(21, 25, 26, 33, 26, 79, scumFoam);

  for (const px of [18, 46, 74, 94]) {
    g.box(px - 1, 16, 13, px + 1, 44, 15, darkWood);
    g.box(px - 1, 16, 24, px + 1, 32, 26, darkWood);
  }
  g.box(16, 30, 13, 96, 32, 26, timber);
  strand(g, [[18, 42, 14], [46, 40, 14], [74, 42, 14], [94, 42, 14]], rope, 1.2);
  strand(g, [[42, 33, 21], [68, 36, 23]], bamboo, 1.3);
  g.box(67, 33, 21, 73, 35, 26, scumFoam);

  g.clearBox(92, 23, 49, 100, 31, 57);
  g.box(92, 23, 49, 101, 25, 57, clearBrine, 'emissive_lamp');
  g.box(98, 10, 44, 111, 21, 62, blueStone);
  g.clearBox(101, 13, 47, 108, 22, 59);
  g.box(101, 13, 47, 108, 18, 59, clearBrine, 'emissive_lamp');
  strand(g, [[100, 24, 53], [103, 17, 53]], clearBrine, 1.7, 'emissive_lamp');

  return finish(id, g, ctx);
}

// 16. Intertidal Barnacle & Oyster Crusted Basalt Reef Cluster with Tidepool Anemones & Kelp
function buildBarnacleShellReef(id, ctx) {
  const g = grid(120, 66, 106, COASTAL_LANDFORM_V3_VOXEL_M);
  const wetBasalt = paint('ashlar', 0x262c36);
  const dryBasalt = paint('ashlar', 0x4b535e);
  const barnacleIvory = paintSaltGrain(0xe6e3d8);
  const oysterShell = paint('plaster', 0x9b978e);
  const musselPurple = paint('silk', 0x453b5c);
  const tidePool = paintBrineWater(0x1f7e91);
  const kelpOlive = paint('thatch', 0x3b6638);
  const lichenGold = paint('thatch', 0xc4953d);
  const anemoneCoral = paint('glaze', 0xe05246);
  const anemoneTip = paint('glaze', 0xfbbf24);

  for (let x = 6; x <= 114; x++) {
    for (let z = 8; z <= 98; z++) {
      const dx = (x - 60) / 54;
      const dz = (z - 53) / 45;
      const wob = Math.sin(x * 0.14) * 0.1 + Math.cos(z * 0.16) * 0.1;
      const d = Math.hypot(dx, dz);
      if (d > 0.98 + wob) continue;
      const h = Math.max(2, Math.round((1 - d * 0.72) * 13 + Math.sin(x * 0.22 + z * 0.2) * 2));
      g.box(x, 0, z, x, h, z, h > 10 ? dryBasalt : wetBasalt);
    }
  }
  for (const [px0, pz0, px1, pz1] of [[44, 52, 76, 80], [20, 32, 42, 54]]) {
    g.clearBox(px0, 7, pz0, px1, 16, pz1);
    g.box(px0, 7, pz0, px1, 10, pz1, tidePool, 'emissive_lamp');
  }

  const crags = [
    [42, 38, 22, 60],
    [82, 44, 19, 48],
    [72, 74, 16, 36],
  ];
  for (const [cx, cz, baseR, topY] of crags) {
    for (let y = 10; y <= topY; y++) {
      const t = (y - 10) / Math.max(1, topY - 10);
      const notch = y >= 15 && y <= 24 ? 3.2 * Math.sin(((y - 15) / 9) * Math.PI) : 0;
      const r = Math.max(3, baseR * (1 - t * 0.72) - notch);
      const sx = cx + Math.round(Math.sin(y * 0.12) * 2.5);
      const sz = cz + Math.round(Math.cos(y * 0.11) * 2.0);
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz++) {
          const dist = Math.hypot(dx, dz * 1.08) + Math.sin(dx * 0.4 + y * 0.3) * 1.1;
          if (dist <= r) {
            const onFace = dist >= r - 1.6;
            let mat = y > 36 ? dryBasalt : wetBasalt;
            if (onFace) {
              if (y >= 16 && y <= 25) {
                mat = (dx + dz + y) % 3 === 0 ? musselPurple : oysterShell;
              } else if (y >= 26 && y <= 37 && (dx * 3 + dz * 5 + y) % 4 < 3) {
                mat = barnacleIvory;
              } else if (y >= 46 && (dx + dz) % 5 === 0) {
                mat = lichenGold;
              }
            }
            setCell(g, sx + dx, y, sz + dz, mat);
          }
        }
      }
    }
  }
  strand(g, [[46, 28, 40], [63, 33, 41], [80, 27, 43]], dryBasalt, 4.2);

  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const bx = Math.round(42 + Math.cos(a) * 19);
    const bz = Math.round(38 + Math.sin(a) * 17);
    turnStack(g, bx, bz, [[13, 3.2], [17, 1.6]], i % 3 === 0 ? oysterShell : barnacleIvory);
    setCell(g, bx, 17, bz, wetBasalt);
  }

  for (const [ax, az] of [[56, 64], [66, 70], [30, 42]]) {
    g.ellipsoid(ax, 11, az, 3.5, 2.2, 3.5, anemoneCoral, 'emissive_lamp');
    for (let t = 0; t < 6; t++) {
      const ta = (t / 6) * Math.PI * 2;
      strand(
        g,
        [
          [ax, 12, az],
          [ax + Math.cos(ta) * 3.5, 14, az + Math.sin(ta) * 3.5],
        ],
        anemoneTip,
        0.9,
        'emissive_lamp'
      );
    }
  }
  for (const [kx0, kz0, kx1, kz1] of [[78, 56, 98, 72], [22, 58, 38, 78], [86, 30, 104, 24]]) {
    strand(
      g,
      [
        [kx0, 14, kz0],
        [Math.round((kx0 + kx1) / 2), 11, Math.round((kz0 + kz1) / 2) + 3],
        [kx1, 8, kz1],
      ],
      kelpOlive,
      2.0
    );
  }

  return finish(id, g, ctx);
}

/* ============================================================================
 * DISPATCH TABLE, MEASURED SPANS & PART-1 ENTRY UPGRADER
 * ========================================================================== */

const PART1_COASTAL_BUILDERS = Object.freeze({
  c10_cst_brine_timber_flume: buildBrineTimberFlume,
  c10_cst_matted_white_saltmound: buildMattedWhiteSaltmound,
  c10_cst_ironpan_salt_hearth: buildIronpanSaltHearth,
  c10_cst_wooden_saltrake_rack: buildWoodenSaltrakeRack,
  c10_cst_salinity_float_vat: buildSalinityFloatVat,
  c10_cst_swaying_seareed_clump: buildSwayingSeareedClump,
  c10_cst_dune_marram_tuft: buildDuneMarramTuft,
  c10_cst_saltbush_scrub_ledge: buildSaltbushScrubLedge,
  c10_cst_hawser_wrapped_piling: buildHawserWrappedPiling,
  c10_cst_bamboo_crabpot_stack: buildBambooCrabpotStack,
  c10_cst_sunfish_bamboo_trestle: buildSunfishBambooTrestle,
  c10_cst_stepped_brine_saltpan: buildSteppedBrineSaltpan,
  c10_cst_brine_lift_windwheel: buildBrineLiftWindwheel,
  c10_cst_saltworker_thatch_shade: buildSaltworkerThatchShade,
  c10_cst_brine_settling_basin: buildBrineSettlingBasin,
  c10_cst_barnacle_shell_reef: buildBarnacleShellReef,
});

export const PART1_COASTAL_MEASURED_SPANS = Object.freeze({
  c10_cst_brine_timber_flume: [129, 81, 59],
  c10_cst_matted_white_saltmound: [94, 76, 82],
  c10_cst_ironpan_salt_hearth: [101, 89, 86],
  c10_cst_wooden_saltrake_rack: [108, 134, 61],
  c10_cst_salinity_float_vat: [85, 113, 69],
  c10_cst_swaying_seareed_clump: [81, 127, 73],
  c10_cst_dune_marram_tuft: [89, 73, 81],
  c10_cst_saltbush_scrub_ledge: [91, 58, 73],
  c10_cst_hawser_wrapped_piling: [81, 117, 75],
  c10_cst_bamboo_crabpot_stack: [78, 46, 60],
  c10_cst_sunfish_bamboo_trestle: [91, 84, 63],
  c10_cst_stepped_brine_saltpan: [118, 46, 94],
  c10_cst_brine_lift_windwheel: [99, 125, 75],
  c10_cst_saltworker_thatch_shade: [98, 96, 83],
  c10_cst_brine_settling_basin: [110, 45, 94],
  c10_cst_barnacle_shell_reef: [109, 61, 90],
});

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function makeSocketTransform(socketId, position, yawRad = 0) {
  const halfYaw = yawRad * 0.5;
  const sinHalf = round4(Math.sin(halfYaw));
  const cosHalf = round4(Math.cos(halfYaw));
  const cosYaw = round4(Math.cos(yawRad));
  const sinYaw = round4(Math.sin(yawRad));
  const px = round4(position.x);
  const py = round4(position.y);
  const pz = round4(position.z);

  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation:
      Math.abs(yawRad) < 1e-6
        ? IDENTITY_QUAT
        : Object.freeze({ x: 0, y: sinHalf, z: 0, w: cosHalf }),
    scale: UNIT_SCALE,
    inheritScale: false,
    localMatrix: Object.freeze([
      cosYaw, 0, -sinYaw, 0,
      0, 1, 0, 0,
      sinYaw, 0, cosYaw, 0,
      px, py, pz, 1,
    ]),
  });
}

let _coastalV3ScopeSeq = 0;

export function buildCoastalPart1V3(id, ctx = {}) {
  if (Object.hasOwn(_WT_HM_DELEGATES, id)) {
    return _buildWtHmDelegate(id, ctx, _WT_HM_DELEGATES[id]);
  }
  const fn = PART1_COASTAL_BUILDERS[id];
  if (!fn) {
    throw new Error(`Unknown Coastal Part 1 V3 asset id: ${id}`);
  }
  return fn(id, ctx);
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
  c10_cst_brine_lift_windwheel: Object.freeze({ mod: _wtHmMod0, vs: 0.04, span: Object.freeze([108, 122, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -2.16, y: 0, z: -1.68 }), max: Object.freeze({ x: 2.16, y: 4.88, z: 1.68 }) }) }),
  c10_cst_brine_settling_basin: Object.freeze({ mod: _wtHmMod1, vs: 0.035, span: Object.freeze([128, 56, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -2.24, y: 0, z: -1.96 }), max: Object.freeze({ x: 2.24, y: 1.96, z: 1.96 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "brine_raw_settling_chamber", outlineXZ: Object.freeze([Object.freeze([-1.5575, -1.2775]), Object.freeze([-0.1575, -1.2775]), Object.freeze([-0.1575, 1.2775]), Object.freeze([-1.5575, 1.2775])]), bottomY: 0.385, levelY: 1.015, rimY: 1.225, waveM: 0.025 }), Object.freeze({ id: "brine_clarified_settling_chamber", outlineXZ: Object.freeze([Object.freeze([0.0875, -1.2775]), Object.freeze([1.5575, -1.2775]), Object.freeze([1.5575, 1.2775]), Object.freeze([0.0875, 1.2775])]), bottomY: 0.385, levelY: 0.98, rimY: 1.225, waveM: 0.02 })]), flows: Object.freeze([Object.freeze({ id: "west_intake_flume_cascade", kind: "cascade", source: Object.freeze([-1.56, 1.3475, 0]), receiver: "brine_raw_settling_chamber", landingXZ: Object.freeze([-1.42, 0]), widthM: 0.315, spanXZ: Object.freeze([0, 1]) })]) }) }),
  c10_cst_ironpan_salt_hearth: Object.freeze({ mod: _wtHmMod2, vs: 0.008, span: Object.freeze([137, 119, 105]), bounds: Object.freeze({ min: Object.freeze({ x: -0.548, y: 0, z: -0.42 }), max: Object.freeze({ x: 0.548, y: 0.952, z: 0.42 }) }), atomicV1: true }),
});

export function upgradeCoastalPart1Entry(entry, spec) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  if (!PART1_COASTAL_BUILDERS[entry.id]) {
    return entry;
  }

  const vs = PART1_LANDFORM_SET.has(entry.id)
    ? COASTAL_LANDFORM_V3_VOXEL_M
    : COASTAL_PROP_V3_VOXEL_M;
  const span = PART1_COASTAL_MEASURED_SPANS[entry.id] || [80, 60, 70];
  const isWindwheel = entry.id === 'c10_cst_brine_lift_windwheel';
  const yShift = isWindwheel ? +(-WINDWHEEL_SUBMERGED_CELLS * vs).toFixed(5) : 0;
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  const bounds = Object.freeze({
    min: Object.freeze({ x: -w / 2, y: yShift, z: -d / 2 }),
    max: Object.freeze({ x: w / 2, y: +(h + yShift).toFixed(5), z: d / 2 }),
  });
  const extraEntryProps = isWindwheel
    ? (() => {
        const probe = buildBrineLiftWindwheel(entry.id, { lodLevel: 1 });
        const out = {
          kineticParts: probe.kineticParts,
          foundationMeta: probe.foundationMeta,
        };
        probe.dispose?.();
        return out;
      })()
    : {};

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_main`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: spec.clusterVariant,
      bounds: Object.freeze({
        min: Object.freeze({
          x: round4(bounds.min.x),
          y: 0,
          z: round4(bounds.min.z),
        }),
        max: Object.freeze({
          x: round4(bounds.max.x),
          y: round4(bounds.max.y),
          z: round4(bounds.max.z),
        }),
      }),
    }),
  ]);

  const frontZ = round4(bounds.max.z + 0.5);
  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `sock_${spec.id}_inspect`,
      socketRole: 'coastal_feature_interact',
      entityId: spec.id,
      floorId: 0,
      actionId: `interact_${spec.clusterVariant}`,
      approachLocal: makeSocketTransform(
        `sock_${spec.id}_approach`,
        { x: 0, y: 0, z: round4(frontZ + 0.45) },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        `sock_${spec.id}_contact`,
        { x: 0, y: 0, z: frontZ },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        `sock_${spec.id}_exit`,
        { x: 0, y: 0, z: round4(frontZ + 0.6) },
        Math.PI
      ),
      actorAnchor: 'feet',
      approachRadius: 0.9,
      facingTolerance: 0.5,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);

  function createUpgradedPolymorphicInstance() {
    if (spec.baseClass === 'OffshoreIslandAndSeaEncounterBase') {
      const spanRadius = Math.max(
        12,
        Math.ceil(Math.max(bounds.max.x, bounds.max.z) + 10)
      );
      return new OffshoreIslandAndSeaEncounterBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: `icon_${spec.id}`,
        tags: [...spec.tags],
        siteKind: spec.siteKind || 'offshore_island',
        minOffshoreDistanceM: 90,
        anchorageDepthM: spec.anchorageDepthM ?? 1.8,
        islandFootprintRadiusM: spanRadius,
        salvageAndResourceIds: ['sea_salt_coarse', 'dried_kelp_bundle'],
        landingCoveLocalOffset: {
          x: 0,
          y: 0.25,
          z: frontZ,
        },
      });
    }

    return new BiomeAndLandformBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: `icon_${spec.id}`,
      tags: [...spec.tags],
      biomeKey: 'coastal_saltmarsh',
      elevationRange: [-0.8, 4.5],
      moistureRange: [0.55, 0.95],
      temperatureRange: [0.45, 0.8],
      topTurfPalette: [spec.palette.sandDry, spec.palette.saltWhite, spec.palette.foliage],
      subSoilPalette: [spec.palette.sandWet, spec.palette.timberDark],
      cliffStrataPalette: [spec.palette.baseDark, spec.palette.stoneMain, spec.palette.saltCrust],
      weatherPreference: 'maritime_breezy',
      ambientMood: 'explore',
      floraTypes: ['seareed', 'mangrove', 'marram_grass', 'saltbush'],
    });
  }

  return upgrade(entry, buildCoastalPart1V3, vs, span, {
    allowSubmergedBelowZero: isWindwheel,
    ...extraEntryProps,
    bounds,
    colliders,
    interactionSockets,
    createInstance: createUpgradedPolymorphicInstance,
    buildVisual(ctx = {}) {
      if (ctx.contractBudget) return entry.buildVisual(ctx);
      const handle = buildCoastalPart1V3(entry.id, ctx);
      const obj = handle.object3D;
      obj.isGroup = true;
      obj.category = entry.category;
      obj.domain = entry.domain;
      obj.userData = {
        ...obj.userData,
        assetId: entry.id,
        hasBakedAO: true,
      };

      if (ctx.scope) {
        _coastalV3ScopeSeq += 1;
        const handleId = `v3_${entry.id}_${_coastalV3ScopeSeq}`;
        let tracked = null;
        if (typeof ctx.scope.trackDisposable === 'function') {
          tracked = ctx.scope.trackDisposable(obj, {
            id: handleId,
            kind: 'mesh',
            category: 'mesh',
          });
        } else if (typeof ctx.scope.track === 'function') {
          tracked = ctx.scope.track(obj, {
            id: handleId,
            kind: 'mesh',
            category: 'mesh',
          });
        } else if (typeof ctx.scope.onDispose === 'function') {
          const raw = handle.dispose.bind(handle);
          const cancel = ctx.scope.onDispose(raw);
          handle.dispose = () => {
            cancel?.();
            raw();
          };
        }
        if (tracked) {
          const raw = handle.dispose.bind(handle);
          handle.dispose = () => {
            raw();
            const t = tracked;
            tracked = null;
            if (t && !t.disposed && typeof t.dispose === 'function') {
              t.dispose();
            }
          };
        }
      }

      return handle;
    },
  });
}
