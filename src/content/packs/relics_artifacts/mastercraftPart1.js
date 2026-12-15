/**
 * @file src/content/packs/relics_artifacts/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 05 (Carbon-05):
 * Full-pack V3 Mastercraft completion for the 20 non-exemplar entries of
 * `pack_c2_relics_artifacts_curios` (`0.006m` micro-voxel pitch, matching the
 * official exemplar `wheatScepter.js` which remains 100% untouched).
 */

import {
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const RELIC_V3_VOXEL_M = 0.006;

export const PART1_RELIC_IDS = Object.freeze([
  'c2_relic_f_calcified_slime_magic_core',
  'c2_relic_e_wayfarer_canvas_fold_pouch',
  'c2_relic_d_golden_belfry_sundial_compass',
  'c2_relic_c_living_armor_colony_amber_core',
  'c2_relic_c_greyharbor_black_pearl_astrolabe',
  'c2_relic_b_otherworld_leather_rucksack',
  'c2_relic_b_cursed_bloodthorn_chalice',
  'c2_relic_b_copperanvil_slag_fire_heartstone',
  'c2_relic_a_emeraldbough_moonwell_dew_vial',
  'c2_relic_a_otherworld_pocket_chronometer',
  'c2_relic_a_cursed_weeping_obsidian_mirror',
  'c2_relic_s_starfall_mithril_orrery_cube',
  'c2_relic_s_archmage_dimensional_trunk',
  'c2_relic_ss_crimson_chimera_dragoncrystal',
  'c2_relic_sss_cinder_crown_orichalcum_reliquary',
  'c5_rel_royal_wax_cipher_scroll_case',
  'c5_rel_cracked_mithril_appraiser_loupe',
  'c5_rel_smuggler_false_bottom_ledger_box',
  'c5_rel_ancient_survey_brass_plumb_reliquary',
  'c5_rel_petrified_heartwood_amber_core',
]);

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function setCell(g, x, y, z, mat, key = 1) {
  g.set(x, y, z, typeof mat === 'function' ? mat(x, y, z) : mat, key);
}

function paintFacetCrystal(hex) {
  const deep = shiftHex(hex, -28);
  const shade = shiftHex(hex, -12);
  const bright = shiftHex(hex, 22);
  const glint = shiftHex(hex, 40);
  return (x, y, z) => {
    const f = (Math.floor(x / 4) * 3 + Math.floor(z / 4) * 5 + Math.floor(y / 5) * 2) % 6;
    if (f === 0) return deep;
    if (f === 1) return shade;
    if (f === 4) return bright;
    if (f === 5) return glint;
    return hex;
  };
}

function stampOctLayer(g, cx, cz, rows) {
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

function stampGuildPedestal(g, x0, z0, x1, z1, woodMat, velvetMat, brassMat) {
  // 4 stepped corner feet + molded plinth + velvet pad + front embossed guild rank plaque (y = 0..10)
  for (const fx of [x0, x1 - 4]) {
    for (const fz of [z0, z1 - 4]) {
      g.box(fx, 0, fz, fx + 4, 4, fz + 4, woodMat);
      g.box(fx, 0, fz, fx + 1, 3, fz + 1, brassMat);
    }
  }
  g.box(x0 + 2, 2, z0 + 2, x1 - 2, 5, z1 - 2, woodMat);
  g.box(x0 + 1, 5, z0 + 1, x1 - 1, 8, z1 - 1, woodMat);
  g.box(x0 + 3, 8, z0 + 3, x1 - 3, 10, z1 - 3, velvetMat);
  const mx = Math.round((x0 + x1) / 2);
  g.box(mx - 8, 3, z1 - 1, mx + 8, 7, z1, brassMat);
  relief(g, mx - 9, 2, z1 - 1, 18, 6, brassMat);
}

function buildHexSpire(g, x0, y0, z0, x1, y1, z1, rBase, rTip, mat, key = 1) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0)));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    const cz = Math.round(z0 + (z1 - z0) * t);
    const r = Math.max(1, Math.round(rBase + (rTip - rBase) * t));
    const cut = Math.round(r * 1.45);
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) + Math.abs(dz) <= cut) {
          setCell(g, cx + dx, cy, cz + dz, mat, key);
        }
      }
    }
  }
}

/* ============================================================================
 * 20 BESPOKE V3 MASTERCRAFT RELIC & GUILD EXHIBIT SCULPTORS (0.006m)
 * ========================================================================== */

// 1 (#2). F-Rank Calcified Slime Magic Core on Coarse Stoneware Saucer with Salt Buds & Brass Tweezers
function buildCalcifiedSlimeMagicCore(id, ctx) {
  const g = grid(64, 56, 58, RELIC_V3_VOXEL_M);
  const cx = 31;
  const cz = 28;
  const stoneware = paint('ashlar', 0x70655a);
  const clayRim = paint('plaster', 0x918272);
  const velvet = paint('silk', 0x782030);
  const brass = paint('metal', 0xc99a44);
  const coralShell = paint('plaster', 0xe8e4d8);
  const coralBand = paint('ashlar', 0xc4cbbe);
  const aquaCore = paintFacetCrystal(0x4fd1c5);
  const cyanGlow = paintFacetCrystal(0xb2f5ea);
  const saltBud = paintFacetCrystal(0xf0fdfa);

  // Coarse stoneware appraisal saucer dish on 4 low kiln feet (y = 0..13)
  for (const [fx, fz] of [[cx - 14, cz - 14], [cx + 11, cz - 14], [cx - 14, cz + 11], [cx + 11, cz + 11]]) {
    g.box(fx, 0, fz, fx + 3, 3, fz + 3, stoneware);
  }
  stampOctLayer(g, cx, cz, [
    [2, 5, 19, 0, stoneware],
    [6, 8, 23, 0, stoneware],
    [9, 12, 26, 21, clayRim],
    [8, 10, 18, 0, velvet],
  ]);
  g.box(cx - 6, 6, cz + 22, cx + 6, 10, cz + 24, brass);

  // Semi-crystallized coral-textured slime magic core sphere (center (31, 28, 28), r = 16)
  // Sliced open on the upper +Z/+X quadrant to expose stratified milky-white to aqua-cyan gel layers!
  for (let dy = -16; dy <= 16; dy++) {
    for (let dx = -16; dx <= 16; dx++) {
      for (let dz = -16; dz <= 16; dz++) {
        const d = Math.hypot(dx, dy * 0.96, dz);
        if (d > 16.2) continue;
        const inCutaway = dx > 1 && dy > -2 && dz > 1 && d > 11.2;
        if (inCutaway) continue;
        let mat = coralShell;
        let key = 1;
        if (d <= 8.5) {
          mat = cyanGlow;
          key = 'emissive_lamp';
        } else if (d <= 12.8) {
          mat = aquaCore;
          key = 'emissive_lamp';
        } else if ((Math.floor((dy + 16) / 4) + Math.floor((dx + dz) / 6)) % 2 === 0) {
          mat = coralBand;
        }
        setCell(g, cx + dx, 26 + dy, cz + dz, mat, key);
      }
    }
  }

  // Sprouting translucent salt-crystal buds (`细小盐晶芽`) emerging from core surface pores
  const buds = [
    [-11, 8, 4, -18, 15, 6],
    [9, 12, -6, 15, 21, -10],
    [-4, 14, -8, -7, 24, -13],
    [-13, -2, -6, -20, 2, -10],
    [2, 15, 3, 4, 25, 6],
  ];
  for (const [x0, y0, z0, x1, y1, z1] of buds) {
    buildHexSpire(g, cx + x0, 26 + y0, cz + z0, cx + x1, 26 + y1, cz + z1, 2.5, 1, saltBud, 'emissive_lamp');
  }

  // Brass appraisal tweezers resting across +X saucer rim clamping a crystal grain (`铜镊夹`)
  strand(g, [[55, 16, 42], [43, 13, 33]], brass, 1.0);
  strand(g, [[55, 16, 42], [43, 13, 37]], brass, 1.0);
  g.ellipsoid(42, 13, 35, 2.2, 2.0, 2.2, cyanGlow, 'emissive_lamp');

  return finish(id, g, ctx);
}

// 2 (#3). E-Rank Wayfarer Waxed-Canvas Multi-Fold Waist Pouch with Twin Brass Buckles & Compass Roll
function buildWayfarerCanvasFoldPouch(id, ctx) {
  const g = grid(78, 58, 58, RELIC_V3_VOXEL_M);
  const walnut = paint('timber', 0x4a3221);
  const velvet = paint('silk', 0x6e2032);
  const brass = paint('metal', 0xd1a045);
  const waxedCanvas = paint('silk', 0x9e825e);
  const canvasFold = paint('thatch', 0x856b49);
  const trimLeather = paint('timber', 0x593a22);
  const parchment = paint('plaster', 0xeadcc2);
  const waxRed = paint('glaze', 0xbd2426);
  const compassDial = paintFacetCrystal(0xe0f2fe);

  // Molded wood display stand (y = 0..10)
  stampGuildPedestal(g, 8, 10, 70, 48, walnut, velvet, brass);

  // Multi-fold waxed canvas waist pouch body (x=15..58, z=16..41, y=10..44)
  g.box(16, 10, 17, 57, 42, 40, waxedCanvas);
  // Accordion-folded side gussets & worn dark-leather edge piping (`磨损皮滚边`)
  for (const gz of [21, 27, 33]) {
    g.box(14, 12, gz, 16, 39, gz + 2, canvasFold);
    g.box(57, 12, gz, 59, 39, gz + 2, canvasFold);
  }
  for (const px of [15, 58]) {
    g.box(px, 10, 16, px, 43, 18, trimLeather);
    g.box(px, 10, 39, px, 43, 41, trimLeather);
  }
  g.box(15, 10, 39, 58, 12, 41, trimLeather);

  // Triple-pleated overhanging canvas top flap (`y = 26..46, z = 16..43`) + top belt loop arch (`y = 44..54`)
  g.box(15, 39, 16, 58, 46, 42, waxedCanvas);
  g.box(16, 26, 40, 57, 42, 43, canvasFold);
  g.box(15, 25, 41, 58, 27, 44, trimLeather);
  strand(g, [[28, 45, 26], [31, 53, 26], [42, 53, 26], [45, 45, 26]], trimLeather, 1.8);

  // Twin vertical saddle-leather buckle straps & rectangular brass pin-buckles (`双铜扣搭攀`)
  for (const bx of [25, 48]) {
    g.box(bx - 2, 13, 41, bx + 2, 44, 44, trimLeather);
    g.box(bx - 3, 21, 43, bx + 3, 28, 45, brass);
    g.clearBox(bx - 1, 23, 44, bx + 1, 26, 45);
    g.box(bx, 22, 44, bx, 24, 45, brass);
  }

  // Side leather holster loop holding rolled route-parchment & pocket compass (`侧插小指南针卷`)
  g.box(58, 18, 23, 66, 30, 35, trimLeather);
  lathe(g, 63, 29, [[12, 4.2], [39, 4.2]], parchment);
  g.ellipsoid(64, 24, 34, 2.4, 2.4, 1.6, waxRed);
  lathe(g, 63, 40, [[10, 5.2], [14, 5.2]], brass);
  lathe(g, 63, 40, [[14, 3.8], [15, 3.8]], compassDial, 'emissive_lamp');

  return finish(id, g, ctx);
}

// 3 (#4). D-Rank Golden Belfry Folding Octagonal Brass Sundial-Compass on Walnut Plinth
function buildGoldenBelfrySundialCompass(id, ctx) {
  const g = grid(68, 66, 62, RELIC_V3_VOXEL_M);
  const cx = 34;
  const cz = 33;
  const walnut = paint('timber', 0x4d3626);
  const velvet = paint('silk', 0x7d1e2e);
  const brass = paint('metal', 0xc89b42);
  const gilt = paint('metal', 0xf0c75e);
  const bronzeDark = paint('metal', 0x6e532b);
  const silverDial = paint('plaster', 0xebe6d8);
  const blueSteel = paint('metal', 0x1d4b8f);

  // Molded walnut base pad (y = 0..10)
  stampGuildPedestal(g, 8, 10, 60, 54, walnut, velvet, brass);

  // Octagonal chased-brass portable sundial-compass housing (y = 10..23, r = 19)
  stampOctLayer(g, cx, cz, [
    [10, 13, 18, 0, bronzeDark],
    [14, 19, 20, 14, brass],
    [20, 22, 20, 15, gilt],
  ]);
  // Recessed silvered compass rose bowl & blued-steel magnetic needle (`蓝钢磁针`, y = 14..18)
  stampOctLayer(g, cx, cz, [[14, 15, 14, 0, silverDial]]);
  g.box(cx - 12, 16, cz, cx + 12, 16, cz, bronzeDark);
  g.box(cx, 16, cz - 12, cx, 16, cz + 12, bronzeDark);
  strand(g, [[cx - 9, 17, cz - 5], [cx, 17, cz], [cx + 9, 17, cz + 5]], blueSteel, 1.1);
  g.ellipsoid(cx, 18, cz, 2.2, 1.6, 2.2, 0xdc2626, 'emissive_lamp');

  // Meridian brass mounting bar across compass bowl supporting the folding gnomon
  g.box(cx - 2, 16, cz - 16, cx + 1, 21, cz + 16, bronzeDark);

  // Standing openwork folded triangular brass gnomon fin (`立起折角三角晷针`, y = 21..46, x = cx)
  for (let h = 0; h <= 24; h++) {
    const zStart = cz - 13 + Math.floor(h * 0.55);
    const zEnd = cz + 11 - Math.floor(h * 0.2);
    if (zStart <= zEnd) {
      for (let z = zStart; z <= zEnd; z++) {
        const inCutout = h >= 4 && h <= 14 && z >= zStart + 4 && z <= zEnd - 4;
        if (!inCutout) {
          g.box(cx - 1, 21 + h, z, cx, 21 + h, z, h > 18 ? gilt : brass);
        }
      }
    }
  }

  // Hinged octagonal brass lid propped open at ~78 deg at rear (z = 11..16, y = 22..62) + stay strut
  g.box(cx - 10, 20, 13, cx + 10, 24, 17, bronzeDark);
  for (let dy = 0; dy <= 38; dy++) {
    const lz = 15 - Math.floor(dy * 0.12);
    const halfW = dy < 8 ? 11 + dy : dy > 30 ? 19 - (dy - 30) : 19;
    g.box(cx - halfW, 23 + dy, lz - 1, cx + halfW, 23 + dy, lz + 1, brass);
    if (dy >= 6 && dy <= 32 && halfW > 5) {
      g.box(cx - halfW + 4, 23 + dy, lz + 1, cx + halfW - 4, 23 + dy, lz + 1, bronzeDark);
    }
  }
  // Golden belfry sun-emblem engraved inside open lid + brass side stay arm
  lathe(g, cx, 14, [[39, 6], [43, 6]], gilt);
  strand(g, [[cx + 18, 22, cz - 4], [cx + 18, 42, 14]], gilt, 1.0);

  return finish(id, g, ctx);
}

// 4 (#5). C-Rank Living-Armor Colony Amber Mother Core on Iron-Banded Stone Cradle
function buildLivingArmorColonyAmberCore(id, ctx) {
  const g = grid(68, 76, 62, RELIC_V3_VOXEL_M);
  const cx = 34;
  const cz = 31;
  const basalt = paint('ashlar', 0x434954);
  const darkIron = paint('metal', 0x2a2f38);
  const brass = paint('metal', 0xc99642);
  const amberDeep = paintFacetCrystal(0xc9721c);
  const amberHoney = paintFacetCrystal(0xeba034);
  const fissureGold = paintFacetCrystal(0xfef08a);
  const beetleArmor = paint('metal', 0x3b495e);
  const beetleBronze = paint('metal', 0x9e7438);

  // Iron-hooped carved basalt cradle base (`铁箍石托`, y = 0..15)
  stampOctLayer(g, cx, cz, [
    [0, 4, 23, 0, basalt],
    [5, 7, 21, 0, darkIron],
    [8, 12, 19, 0, basalt],
    [13, 14, 20, 14, darkIron],
  ]);
  g.box(cx - 8, 4, cz + 19, cx + 8, 9, cz + 21, brass);

  // 4 forged black-iron talon claws gripping the amber boulder (`y = 12..40`)
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2 + Math.PI / 4;
    strand(
      g,
      [
        [cx + Math.cos(a) * 16, 12, cz + Math.sin(a) * 16],
        [cx + Math.cos(a) * 21, 26, cz + Math.sin(a) * 20],
        [cx + Math.cos(a) * 17, 39, cz + Math.sin(a) * 16],
      ],
      darkIron,
      2.0
    );
  }

  // Massive faceted translucent honey-gold ancient amber mass (`y = 14..71`) with glowing golden fissure veins
  for (let y = 14; y <= 71; y++) {
    const t = (y - 14) / 57;
    const rx = Math.round(19 * Math.sin(t * 2.55 + 0.38) + 3);
    const rz = Math.round(16 * Math.sin(t * 2.55 + 0.38) + 3);
    const ox = Math.round(Math.sin(t * 3.1) * 2);
    for (let dx = -rx; dx <= rx; dx++) {
      for (let dz = -rz; dz <= rz; dz++) {
        const oct = (Math.abs(dx) / Math.max(1, rx) + Math.abs(dz) / Math.max(1, rz));
        const ell = Math.hypot(dx / Math.max(1, rx), dz / Math.max(1, rz));
        if (ell <= 1.0 && oct <= 1.34) {
          const isFissure = Math.abs(dx + dz - Math.round((y - 38) * 0.45)) <= 1.2 && ell > 0.65;
          const m = isFissure ? fissureGold : ell < 0.55 ? amberDeep : amberHoney;
          setCell(g, cx + ox + dx, y, cz + dz, m, 'emissive_lamp');
        }
      }
    }
  }

  // Array of 5 miniature metallic-armored scarab beetles (`内封微型金属甲虫群聚阵列`) embossed on/in amber facets!
  const beetles = [
    [cx - 5, 36, cz + 14],
    [cx + 6, 44, cz + 13],
    [cx, 54, cz + 10],
    [cx - 7, 46, cz - 12],
    [cx + 8, 33, cz - 13],
  ];
  for (const [bx, by, bz] of beetles) {
    g.ellipsoid(bx, by, bz, 3.2, 4.2, 2.4, beetleArmor);
    g.ellipsoid(bx, by + 4, bz, 2.2, 1.8, 2.0, beetleBronze);
    g.box(bx, by - 3, bz - 2, bx, by + 3, bz + 2, brass);
  }

  return finish(id, g, ctx);
}

// 5 (#6). C-Rank Greyharbor Black-Pearl Nautical Astrolabe on Wave-Carved Teak Stand
function buildGreyharborBlackPearlAstrolabe(id, ctx) {
  const g = grid(72, 86, 54, RELIC_V3_VOXEL_M);
  const cx = 36;
  const cy = 47;
  const cz = 27;
  const teak = paint('timber', 0x543824);
  const indigoVelvet = paint('silk', 0x243466);
  const seaBronze = paint('tile', 0x4d7368);
  const brass = paint('metal', 0xcf9f46);
  const gilt = paint('metal', 0xf2c864);
  const pearlCore = paint('glaze', 0x271f45);
  const pearlIridescent = paintFacetCrystal(0x7c6ee6);

  // Wave-carved teakwood display cradle stand (`浪纹柚木立架`, y = 0..23)
  stampGuildPedestal(g, 8, 10, 64, 44, teak, indigoVelvet, brass);
  for (const sx of [20, 52]) {
    strand(g, [[sx, 10, cz], [sx + (sx < cx ? 3 : -3), 24, cz]], teak, 2.6);
  }
  g.box(22, 18, cz - 3, 50, 23, cz + 3, teak);

  // Openwork chased sea-bronze nautical astrolabe wheel (r = 24, y = 23..71)
  for (let dy = -24; dy <= 24; dy++) {
    for (let dx = -24; dx <= 24; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 24.3) continue;
      const inOuterRim = d >= 19.2;
      const inReteRing = d >= 11.2 && d <= 13.6;
      const onSpoke = Math.abs(dx) <= 1.6 || Math.abs(dy) <= 1.6;
      const isBallast = dy <= -15 && Math.abs(dx) <= 11;
      if (inOuterRim || inReteRing || onSpoke || isBallast) {
        const ang = Math.atan2(dy, dx);
        const isTick = d >= 21.8 && Math.abs(Math.sin(ang * 12)) > 0.88;
        const m = isTick ? gilt : inReteRing ? brass : seaBronze;
        g.box(cx + dx, cy + dy, cz - 2, cx + dx, cy + dy, cz + 2, m);
      }
    }
  }

  // Rotating gilt-brass sighting alidade rule (`窥衡尺`) with pinhole sight vanes at diagonal 38 deg
  strand(g, [[cx - 18, cy - 14, cz + 3], [cx + 18, cy + 14, cz + 3]], gilt, 1.4);
  g.box(cx - 17, cy - 14, cz + 3, cx - 15, cy - 11, cz + 6, gilt);
  g.box(cx + 15, cy + 11, cz + 3, cx + 17, cy + 14, cz + 6, gilt);

  // Central iridescent violet-black South-Sea pearl (`幽紫晕彩大黑珍珠`) in 4-claw gold setting
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        const d = Math.hypot(dx, dy, dz * 1.15);
        if (d <= 6.2) {
          const halo = dx + dy > 3 && dz > 1;
          setCell(g, cx + dx, cy + dy, cz + dz, halo ? pearlIridescent : pearlCore, halo ? 'emissive_lamp' : 1);
        }
      }
    }
  }
  for (const [qx, qy] of [[-6, 0], [6, 0], [0, -6], [0, 6]]) {
    g.box(cx + qx - 1, cy + qy - 1, cz - 4, cx + qx + 1, cy + qy + 1, cz + 5, gilt);
  }

  // Carved trilobed bronze suspension throne & shackle ring at top (`y = 71..84`)
  g.box(cx - 6, 70, cz - 2, cx + 6, 75, cz + 2, brass);
  const loopPts = [];
  for (let deg = 0; deg <= 360; deg += 30) {
    const th = (deg * Math.PI) / 180;
    loopPts.push([cx + Math.cos(th) * 4.5, 79 + Math.sin(th) * 4.5, cz]);
  }
  strand(g, loopPts, gilt, 1.1);

  return finish(id, g, ctx);
}

// 6 (#7). B-Rank Otherworld Traveler Multi-Pocket Cowhide Rucksack with Canteen Holsters & Blanket Roll
function buildOtherworldLeatherRucksack(id, ctx) {
  const g = grid(84, 78, 66, RELIC_V3_VOXEL_M);
  const oak = paint('timber', 0x3d2a1d);
  const velvet = paint('silk', 0x781e2d);
  const cowhide = paint('timber', 0x78482a);
  const darkHide = paint('timber', 0x4a2b18);
  const woolBlanket = paint('thatch', 0x3f5e4d);
  const woolStripe = paint('silk', 0xa63a2e);
  const brass = paint('metal', 0xd4a64a);
  const steel = paint('metal', 0x9aa5b4);

  // Stepped oak display stand (y = 0..10)
  stampGuildPedestal(g, 8, 10, 76, 56, oak, velvet, brass);

  // Plump full-grain russet cowhide expedition rucksack body (x=20..64, z=18..46, y=10..58)
  g.box(20, 10, 18, 64, 56, 46, cowhide);
  g.box(22, 10, 16, 62, 15, 48, darkHide);
  // Bulging front utility pocket (`z = 46..52, y = 13..34`) + rear padded shoulder straps (`z = 13..18`)
  g.box(26, 13, 46, 58, 33, 52, cowhide);
  g.box(26, 29, 46, 58, 35, 53, darkHide);
  g.box(40, 24, 52, 44, 29, 54, brass);
  for (const sx of [29, 55]) {
    strand(g, [[sx, 53, 18], [sx, 34, 13], [sx, 13, 17]], darkHide, 2.2);
  }

  // Twin side leather canteen & gear holsters (`双侧水壶皮套`, x=11..20 & x=64..73)
  g.box(11, 12, 23, 20, 32, 41, darkHide);
  lathe(g, 15, 32, [[28, 5.5], [38, 5.5], [41, 2.5]], steel);
  g.box(14, 41, 31, 16, 44, 33, cowhide);

  g.box(64, 12, 23, 73, 34, 41, darkHide);
  lathe(g, 69, 32, [[30, 4.8], [44, 4.8]], cowhide);
  g.box(67, 36, 36, 71, 40, 38, brass);

  // Domed top leather storm-flap (`y = 42..61`) & twin vertical straps with square brass buckles (`黄铜方扣`)
  for (let h = 0; h <= 7; h++) {
    g.box(20 + Math.floor(h * 0.4), 54 + h, 19 + Math.floor(h * 0.4), 64 - Math.floor(h * 0.4), 54 + h, 47 - Math.floor(h * 0.3), darkHide);
  }
  g.box(21, 41, 46, 63, 55, 49, darkHide);
  for (const bx of [30, 54]) {
    g.box(bx - 2, 14, 48, bx + 2, 57, 50, darkHide);
    g.box(bx - 3, 37, 49, bx + 3, 43, 51, brass);
    g.clearBox(bx - 1, 39, 50, bx + 1, 41, 51);
  }

  // Top-lashed rolled wool blanket cylinder (`顶绑毛毯卷`, x = 18..66, y = 60..74, z = 25..39)
  for (let x = 18; x <= 66; x++) {
    const isStrap = Math.abs(x - 30) <= 2 || Math.abs(x - 54) <= 2;
    const isStripe = Math.abs(x - 23) <= 2 || Math.abs(x - 61) <= 2;
    const m = isStrap ? darkHide : isStripe ? woolStripe : woolBlanket;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dz = -7; dz <= 7; dz++) {
        if (Math.hypot(dy, dz) <= 7.0) {
          setCell(g, x, 67 + dy, 32 + dz, m);
        }
      }
    }
  }
  g.box(28, 66, 38, 32, 70, 40, brass);
  g.box(52, 66, 38, 56, 70, 40, brass);

  return finish(id, g, ctx);
}

// 7 (#8). B-Rank Cursed Bloodthorn Black-Silver Chalice on Obsidian Ritual Plinth
function buildCursedBloodthornChalice(id, ctx) {
  const g = grid(62, 86, 62, RELIC_V3_VOXEL_M);
  const cx = 31;
  const cz = 31;
  const obsidian = paint('ashlar', 0x26222e);
  const darkVelvet = paint('silk', 0x4c1b3b);
  const blackSilver = paint('metal', 0x5a5566);
  const silverEdge = paint('metal', 0x9ca3b5);
  const bronze = paint('metal', 0x9c7b54);
  const thornVine = paint('timber', 0x3b1522);
  const bloodCrystal = paintFacetCrystal(0xb91c3c);
  const shadowIchor = paintFacetCrystal(0x7f1d2d);

  // Obsidian ritual base (`黑石祭托`, y = 0..11)
  stampGuildPedestal(g, 8, 8, 54, 54, obsidian, darkVelvet, bronze);

  // Lobed dark-silver high-stem chalice profile (`y = 10..81`)
  lathe(
    g,
    cx,
    cz,
    [
      [10, 15],
      [14, 13],
      [18, 7],
      [24, 4],
      [32, 7.5],
      [36, 4],
      [46, 5],
      [52, 11],
    ],
    blackSilver
  );
  lathe(g, cx, cz, [[31, 8.2], [34, 8.2]], bloodCrystal, 'emissive_lamp');

  // Deep hollowed black-silver chalice cup filled with dark-crimson shadow liquid (`y = 50..81`)
  for (let y = 50; y <= 81; y++) {
    const t = (y - 50) / 31;
    const ro = Math.round(10 + 7 * Math.sin(t * 1.45));
    const ri = y >= 55 ? ro - 3 : 0;
    for (let dx = -ro; dx <= ro; dx++) {
      for (let dz = -ro; dz <= ro; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > ro) continue;
        if (ri > 0 && d < ri) {
          if (y <= 73) {
            const m = y === 73 && d > ri - 3 ? bloodCrystal : shadowIchor;
            setCell(g, cx + dx, y, cz + dz, m, 'emissive_lamp');
          }
          continue;
        }
        setCell(g, cx + dx, y, cz + dz, y >= 79 ? silverEdge : blackSilver);
      }
    }
  }

  // 4 barbed crystallized crimson-and-iron bloodthorn vines spiralling up foot, stem & bowl!
  for (let v = 0; v < 4; v++) {
    const pts = [];
    for (let s = 0; s <= 14; s++) {
      const u = s / 14;
      const y = 12 + u * 66;
      const baseR = y < 19 ? 13 - (y - 12) : y < 48 ? 5.5 : 10 + 7 * Math.sin(((y - 50) / 31) * 1.45) + 0.8;
      const ang = (v * Math.PI) / 2 + u * 3.4;
      const px = cx + Math.cos(ang) * baseR;
      const pz = cz + Math.sin(ang) * baseR;
      pts.push([px, y, pz]);
      if (s >= 2 && s <= 13 && s % 3 === 0) {
        // Sharp outward crystallized crimson thorn spurs (`带刺暗红晶化荆棘藤`)
        strand(
          g,
          [
            [px, y, pz],
            [px + Math.cos(ang) * 4.2, y + 3, pz + Math.sin(ang) * 4.2],
          ],
          bloodCrystal,
          0.9,
          'emissive_lamp'
        );
      }
    }
    strand(g, pts, v % 2 === 0 ? thornVine : bloodCrystal, 1.3);
  }
  // Weeping crimson droplet beading over front chalice rim
  strand(g, [[cx + 3, 81, cz + 15], [cx + 3, 72, cz + 17]], bloodCrystal, 1.2, 'emissive_lamp');

  return finish(id, g, ctx);
}

// 8 (#9). B-Rank Copperanvil Slag Fire-Heartstone in Refractory Iron Claw Stand
function buildCopperanvilSlagFireHeartstone(id, ctx) {
  const g = grid(70, 78, 66, RELIC_V3_VOXEL_M);
  const cx = 35;
  const cz = 33;
  const forgedIron = paint('metal', 0x30343d);
  const basaltSlag = paint('ashlar', 0x383230);
  const charSlag = paint('ashlar', 0x241f1e);
  const copper = paint('metal', 0xb86838);
  const brass = paint('metal', 0xd19c42);
  const magmaRed = paintFacetCrystal(0xdc2626);
  const magmaOrange = paintFacetCrystal(0xf97316);
  const coreGold = paintFacetCrystal(0xfef08a);

  // Refractory dwarven forged-iron anvil claw pedestal (`耐火铁爪座`, y = 0..15)
  stampOctLayer(g, cx, cz, [
    [0, 4, 24, 0, forgedIron],
    [5, 8, 20, 0, copper],
    [9, 13, 22, 0, forgedIron],
  ]);
  g.box(cx - 9, 4, cz + 20, cx + 9, 9, cz + 22, brass);
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2 + Math.PI / 4;
    strand(
      g,
      [
        [cx + Math.cos(a) * 18, 12, cz + Math.sin(a) * 18],
        [cx + Math.cos(a) * 23, 25, cz + Math.sin(a) * 22],
        [cx + Math.cos(a) * 19, 36, cz + Math.sin(a) * 18],
      ],
      forgedIron,
      2.2
    );
  }

  // Porous charred-black basaltic slag outer shell (`多孔焦黑玄武矿渣外壳`, y = 14..54), cracked open down front & top!
  for (let y = 14; y <= 54; y++) {
    const t = (y - 14) / 40;
    const r = Math.round(20 * Math.sin(t * 2.5 + 0.45) + 4);
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        // Wide molten breach opening on +Z front and upper crown!
        const inBreach = (dz > 2 && Math.abs(dx) <= 7 + Math.floor((y - 18) * 0.25)) || (y > 42 && d < r - 3);
        if (inBreach && d > 8) continue;
        // Porous slag vesicles & glowing lava cracks
        const pore = y % 4 === 0 && dx % 4 === 0 && dz % 4 === 0;
        if (pore && d >= r - 0.9) continue;
        const isLavaSeam = Math.abs(dx - dz + Math.round((y - 30) * 0.5)) <= 1.1;
        setCell(
          g,
          cx + dx,
          y,
          cz + dz,
          isLavaSeam ? magmaOrange : (dx + y) % 5 === 0 ? charSlag : basaltSlag,
          isLavaSeam ? 'emissive_lamp' : 1
        );
      }
    }
  }

  // Blazing cluster of 5 hexagonal molten orange-gold fire-heartstone crystal spires (`炽橙金黄脉动火核晶簇`)
  const spires = [
    [cx, 18, cz, cx, 74, cz + 1, 7, 2, coreGold],
    [cx - 4, 18, cz + 2, cx - 12, 62, cz + 7, 5, 2, magmaOrange],
    [cx + 4, 18, cz + 2, cx + 13, 64, cz + 6, 5, 2, magmaOrange],
    [cx - 3, 18, cz - 2, cx - 9, 58, cz - 8, 5, 2, magmaRed],
    [cx + 3, 18, cz + 4, cx + 6, 52, cz + 14, 4, 1, coreGold],
  ];
  for (const [x0, y0, z0, x1, y1, z1, rb, rt, col] of spires) {
    buildHexSpire(g, x0, y0, z0, x1, y1, z1, rb, rt, col, 'emissive_lamp');
  }

  return finish(id, g, ctx);
}

// 9 (#10). A-Rank Emeraldbough Moonwell Dew Crystal Vial in Crescent Pure-Silver Leaf Sheath
function buildEmeraldboughMoonwellDewVial(id, ctx) {
  const g = grid(64, 88, 58, RELIC_V3_VOXEL_M);
  const cx = 33;
  const cz = 29;
  const whiteWood = paint('timber', 0xb8ab96);
  const vineBark = paint('timber', 0x6e7d5e);
  const mossVelvet = paint('silk', 0x1e5c47);
  const pureSilver = paint('metal', 0xdde6f0);
  const silverShade = paint('metal', 0x9aa8b8);
  const goldTrim = paint('metal', 0xdec068);
  const iceCrystal = paintFacetCrystal(0xcffafe);
  const moonDew = paintFacetCrystal(0x34d399);
  const leafGlow = paintFacetCrystal(0xa7f3d0);
  const waxRed = paint('glaze', 0xb82935);

  // Carved pale silver-birch & vine pedestal (`白木藤雕底座`, y = 0..12)
  stampGuildPedestal(g, 8, 8, 56, 50, whiteWood, mossVelvet, goldTrim);
  strand(g, [[12, 6, 12], [32, 9, 9], [52, 6, 12]], vineBark, 1.5);

  // Crescent-arc pure-silver leaf-vein protective cradle (`新月弯弧纯银叶脉护套`, y = 10..74)
  const crescentPts = [];
  for (let s = 0; s <= 18; s++) {
    const th = -Math.PI * 0.55 + (s / 18) * Math.PI * 1.12;
    crescentPts.push([cx - 4 - Math.cos(th) * 15, 43 + Math.sin(th) * 31, cz]);
  }
  strand(g, crescentPts, pureSilver, 2.5);
  // Delicate silver leaf-ribs wrapping around the crystal phial belly
  for (const [ry, rad] of [[24, 11], [36, 13], [48, 11]]) {
    strand(
      g,
      [
        [cx - 17, ry - 2, cz],
        [cx - 4, ry, cz + rad],
        [cx + 9, ry + 2, cz + 4],
      ],
      silverShade,
      1.2
    );
    strand(
      g,
      [
        [cx - 17, ry - 2, cz],
        [cx - 4, ry, cz - rad],
        [cx + 9, ry + 2, cz - 4],
      ],
      silverShade,
      1.2
    );
  }

  // Faceted ice-cyan crystal dew phial (`澄澈冰青月露水晶瓶`, center (cx, cz), y = 16..71)
  for (let y = 16; y <= 71; y++) {
    const ro =
      y < 22 ? 6 + Math.round((y - 16) * 0.8) : y < 44 ? 12 : y < 58 ? 12 - Math.round((y - 43) * 0.5) : 6;
    const ri = ro - 2;
    const cutO = Math.round(ro * 1.42);
    const cutI = Math.round(ri * 1.42);
    for (let dx = -ro; dx <= ro; dx++) {
      for (let dz = -ro; dz <= ro; dz++) {
        const sum = Math.abs(dx) + Math.abs(dz);
        if (sum > cutO) continue;
        const isWall = Math.abs(dx) > ri || Math.abs(dz) > ri || sum > cutI;
        if (isWall) {
          const isCollar = y >= 62 && y <= 65;
          setCell(g, cx + dx, y, cz + dz, isCollar ? pureSilver : iceCrystal, isCollar ? 1 : 'emissive_lamp');
        } else if (y <= 48) {
          setCell(g, cx + dx, y, cz + dz, y > 40 ? leafGlow : moonDew, 'emissive_lamp');
        }
      }
    }
  }
  // Elven crimson wax oath tag hanging from phial throat
  strand(g, [[cx + 6, 63, cz + 2], [cx + 12, 55, cz + 6]], goldTrim, 1.0);
  g.ellipsoid(cx + 13, 53, cz + 7, 2.5, 3.0, 1.8, waxRed);

  // Glowing sculpted emerald-silver leaf stopper (`发光叶塞`, y = 70..85)
  buildHexSpire(g, cx, 70, cz, cx + 4, 85, cz, 5, 1, leafGlow, 'emissive_lamp');
  strand(g, [[cx, 71, cz], [cx + 4, 84, cz]], pureSilver, 1.0);

  return finish(id, g, ctx);
}

// 10 (#11). A-Rank Otherworld Twin-Dial Astronomical Pocket Chronometer on Velvet Easel
function buildOtherworldPocketChronometer(id, ctx) {
  const g = grid(66, 74, 56, RELIC_V3_VOXEL_M);
  const cx = 33;
  const walnut = paint('timber', 0x452e20);
  const velvet = paint('silk', 0x7a1c2e);
  const roseGold = paint('metal', 0xdba06b);
  const gold = paint('metal', 0xebb94c);
  const brassGear = paint('metal', 0xc2923c);
  const ivoryDial = paint('plaster', 0xf2ead8);
  const starLapis = paint('glaze', 0x1b2e6b);
  const blueSteel = paint('metal', 0x1e4282);

  // Inclined walnut & crimson-velvet watch easel stand (`丝绒斜表座`, y = 0..48)
  stampGuildPedestal(g, 7, 8, 59, 48, walnut, velvet, gold);
  g.box(18, 10, 14, 48, 46, 20, walnut);
  g.box(20, 10, 20, 46, 43, 23, velvet);
  g.box(20, 10, 23, 46, 14, 29, walnut);

  // Heavy rose-gold pocket chronometer case (`center (33, 33, 27), r = 17`, tilted 10 deg)
  for (let dy = -17; dy <= 17; dy++) {
    const pz = 27 - Math.round(dy * 0.16);
    for (let dx = -17; dx <= 17; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 17.2) continue;
      g.box(cx + dx, 33 + dy, pz - 4, cx + dx, 33 + dy, pz, d > 14.5 ? roseGold : gold);
      if (d <= 14.5) {
        setCell(g, cx + dx, 33 + dy, pz + 1, d >= 11.2 ? ivoryDial : walnut);
      }
    }
  }

  // Exposed twin mainspring gear barrels (`双发条盒`) + lapis astronomical ephemeris sub-dial (`星历小表盘`)
  g.ellipsoid(cx - 5, 30, 29, 4.5, 4.5, 1.5, brassGear);
  g.ellipsoid(cx + 5, 30, 29, 4.5, 4.5, 1.5, roseGold);
  g.ellipsoid(cx, 39, 27, 4.8, 4.8, 1.5, starLapis);
  setCell(g, cx + 1, 40, 28, 0xfef08a, 'emissive_lamp');
  setCell(g, cx - 2, 38, 28, 0x93c5fd, 'emissive_lamp');

  // Blued-steel hands stopped at 11:59 + ruby pivot
  strand(g, [[cx, 33, 30], [cx - 2, 43, 28]], blueSteel, 0.9);
  strand(g, [[cx, 33, 30], [cx - 1, 40, 29]], blueSteel, 1.0);
  setCell(g, cx, 33, 30, 0xe11d48, 'emissive_lamp');

  // Rose-gold winding crown, pendant stem & bow loop (`y = 50..70`)
  g.box(cx - 3, 50, 22, cx + 3, 57, 26, roseGold);
  const bow = [];
  for (let deg = 0; deg <= 360; deg += 24) {
    const th = (deg * Math.PI) / 180;
    bow.push([cx + Math.cos(th) * 6, 63 + Math.sin(th) * 6, 24]);
  }
  strand(g, bow, gold, 1.2);

  // Coiled golden pocket-watch chain draped onto front velvet cushion (`金怀表链`)
  strand(
    g,
    [
      [cx + 5, 59, 24],
      [50, 38, 27],
      [52, 12, 33],
      [42, 11, 42],
      [22, 11, 42],
      [16, 11, 35],
    ],
    gold,
    1.4
  );

  return finish(id, g, ctx);
}

// 11 (#12). A-Rank Cursed Weeping Obsidian Hand Mirror in Serpent-Entwined Dark-Bronze Frame
function buildCursedWeepingObsidianMirror(id, ctx) {
  const g = grid(68, 96, 52, RELIC_V3_VOXEL_M);
  const cx = 34;
  const cz = 26;
  const darkStone = paint('ashlar', 0x262230);
  const velvet = paint('silk', 0x591b36);
  const darkBronze = paint('metal', 0x52463d);
  const agedBrass = paint('metal', 0xa68756);
  const serpentBronze = paint('tile', 0x454f48);
  const obsidianGlass = paint('glaze', 0x161224);
  const violetTear = paintFacetCrystal(0xa855f7);
  const crimsonTear = paintFacetCrystal(0xe11d48);
  const waxSeal = paint('glaze', 0xb91c2c);
  const talisman = paint('plaster', 0xe8d8b8);

  // Dark bronze & stone display stand cradling the hand-mirror grip (`暗铜立镜架`, y = 0..26)
  stampGuildPedestal(g, 8, 9, 60, 43, darkStone, velvet, agedBrass);
  for (const sx of [25, 43]) {
    strand(g, [[sx, 10, cz], [sx + (sx < cx ? 5 : -5), 25, cz]], darkBronze, 2.2);
  }
  g.box(28, 20, cz - 4, 40, 26, cz + 4, agedBrass);

  // Fluted dark-bronze hand-mirror grip (`y = 12..36`)
  lathe(g, cx, cz, [[12, 4.5], [16, 3.2], [28, 3.8], [35, 6.5]], darkBronze);

  // Oval dark-bronze mirror back & glossy midnight-obsidian mirror plate (`center (34, 62, 26), rx=19, ry=25`)
  for (let dy = -25; dy <= 25; dy++) {
    for (let dx = -20; dx <= 20; dx++) {
      const d = Math.hypot(dx / 19.5, dy / 24.5);
      if (d > 1.04) continue;
      const isBezel = d >= 0.82;
      g.box(cx + dx, 61 + dy, cz - 2, cx + dx, 61 + dy, cz, isBezel ? darkBronze : darkStone);
      if (!isBezel) {
        setCell(g, cx + dx, 61 + dy, cz + 1, obsidianGlass);
      } else {
        setCell(g, cx + dx, 61 + dy, cz + 2, d > 0.94 ? darkBronze : agedBrass);
      }
    }
  }

  // Twin coiling bronze serpents wrapping the bezel & meeting at a fanged top crest (`y = 35..93`)
  for (const s of [-1, 1]) {
    const snakePts = [];
    for (let k = 0; k <= 12; k++) {
      const th = -Math.PI * 0.45 + (k / 12) * Math.PI * 0.92;
      const wobble = Math.sin(k * 1.4) * 1.6;
      snakePts.push([
        cx + s * (Math.cos(th) * 19 + 1),
        61 + Math.sin(th) * 25,
        cz + 1 + wobble,
      ]);
    }
    snakePts.push([cx + s * 3, 91, cz + 2]);
    strand(g, snakePts, serpentBronze, 1.8);
    setCell(g, cx + s * 3, 91, cz + 4, crimsonTear, 'emissive_lamp');
  }

  // Eerie glowing violet-and-crimson weeping tear streaks running down the obsidian mirror face!
  strand(g, [[cx - 6, 74, cz + 2], [cx - 7, 58, cz + 2], [cx - 5, 45, cz + 2]], violetTear, 1.1, 'emissive_lamp');
  strand(g, [[cx + 5, 71, cz + 2], [cx + 4, 54, cz + 2]], crimsonTear, 1.0, 'emissive_lamp');
  g.ellipsoid(cx - 5, 44, cz + 2, 1.8, 2.4, 1.2, violetTear, 'emissive_lamp');

  // Red wax & parchment ward talisman affixed across right mirror bezel
  g.box(cx + 14, 62, cz + 2, cx + 19, 73, cz + 3, talisman);
  g.box(cx + 15, 68, cz + 3, cx + 18, 72, cz + 4, waxSeal);

  return finish(id, g, ctx);
}

// 12 (#13). S-Rank Starfall Veinsilver Self-Turning Orrery Cube with Nested Orthogonal Armillary Rings
function buildStarfallVeinsilverOrreryCube(id, ctx) {
  const g = grid(72, 82, 72, RELIC_V3_VOXEL_M);
  const cx = 36;
  const cy = 42;
  const cz = 36;
  const starStone = paint('ashlar', 0x2c2840);
  const starVelvet = paint('silk', 0x282b6e);
  const veinsilver = paint('metal', 0xc9d4e8);
  const silverDark = paint('metal', 0x7a88a1);
  const brass = paint('metal', 0xdcb256);
  const starBlue = paintFacetCrystal(0x38bdf8);
  const starCore = paintFacetCrystal(0xe0f2fe);

  // Star-engraved dark stone pedestal (`星纹黑石底座`, y = 0..14)
  stampGuildPedestal(g, 8, 8, 64, 64, starStone, starVelvet, brass);
  g.box(cx - 18, 10, cz, cx + 18, 10, cz, brass);
  g.box(cx, 10, cz - 18, cx, 10, cz + 18, brass);

  // Openwork 4-corner silver-white metal outer cubic cage (`x = 13..59, z = 13..59, y = 14..68`)
  const c0 = 13;
  const c1 = 59;
  const y0 = 10;
  const y1 = 68;
  for (const px of [c0, c1 - 3]) {
    for (const pz of [c0, c1 - 3]) {
      g.box(px, y0, pz, px + 3, y1, pz + 3, veinsilver);
      g.box(px - 1, y0, pz - 1, px + 4, y0 + 5, pz + 4, brass);
      g.box(px - 1, y1 - 4, pz - 1, px + 4, y1 + 1, pz + 4, brass);
    }
  }
  // Bottom & top silver cubic frame beams + corner filigree brackets
  for (const by of [y0, y1 - 3]) {
    g.box(c0, by, c0, c1, by + 3, c0 + 3, veinsilver);
    g.box(c0, by, c1 - 3, c1, by + 3, c1, veinsilver);
    g.box(c0, by, c0, c0 + 3, by + 3, c1, veinsilver);
    g.box(c1 - 3, by, c0, c1, by + 3, c1, veinsilver);
  }
  g.box(c0, y1 - 2, cz - 1, c1, y1, cz + 1, veinsilver);
  g.box(cx - 1, y1 - 2, c0, cx + 1, y1, c1, veinsilver);
  // Central celestial polar spindle (`y = 11..78`) anchoring all internal rings to the pedestal & top beam
  g.box(cx - 1, 11, cz - 1, cx + 1, 72, cz + 1, silverDark);
  buildHexSpire(g, cx, 69, cz, cx, 79, cz, 4, 1, brass);
  // Horizontal cross-axles linking outer frame midpoints to outer ring
  g.box(c0 + 2, cy - 1, cz - 1, cx - 18, cy + 1, cz + 1, silverDark);
  g.box(cx + 18, cy - 1, cz - 1, c1 - 2, cy + 1, cz + 1, silverDark);

  // Three nested orthogonal rotating brass orbital rings (`三层正交旋转黄铜星轨环`)
  const ring1 = [];
  const ring2 = [];
  const ring3 = [];
  for (let deg = 0; deg <= 360; deg += 15) {
    const th = (deg * Math.PI) / 180;
    // Outer XY meridian ring (r = 19)
    ring1.push([cx + Math.cos(th) * 19, cy + Math.sin(th) * 19, cz]);
    // Mid XZ equatorial ring (r = 15, tilted 18 deg)
    ring2.push([cx + Math.cos(th) * 15, cy + Math.sin(th) * 4.5, cz + Math.sin(th) * 14.5]);
    // Inner YZ orbital ring (r = 11, tilted -22 deg)
    ring3.push([cx + Math.cos(th) * 4.2, cy + Math.cos(th) * 10.5, cz + Math.sin(th) * 11]);
  }
  strand(g, ring1, brass, 1.4);
  strand(g, ring2, veinsilver, 1.2);
  strand(g, ring3, brass, 1.1);
  // Axle pins joining outer ring -> mid ring -> inner ring -> polar spindle
  strand(g, [[cx, cy + 4, cz + 14], [cx, cy + 11, cz]], brass, 1.0);
  strand(g, [[cx + 15, cy, cz], [cx + 19, cy, cz]], brass, 1.0);
  // Miniature golden planet beads orbiting on the rings
  g.ellipsoid(cx + 15, cy, cz, 2.5, 2.5, 2.5, brass);
  g.ellipsoid(cx + 4, cy + 10, cz, 2.2, 2.2, 2.2, starCore, 'emissive_lamp');

  // Faceted glowing meteorite sapphire-blue astral core (`陨星蓝核`, r = 6.5)
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      for (let dz = -7; dz <= 7; dz++) {
        const d = Math.hypot(dx, dy, dz);
        const oct = Math.abs(dx) + Math.abs(dy) + Math.abs(dz);
        if (d <= 6.8 && oct <= 10) {
          setCell(g, cx + dx, cy + dy, cz + dz, d < 3.8 ? starCore : starBlue, 'emissive_lamp');
        }
      }
    }
  }

  return finish(id, g, ctx);
}

// 13 (#14). S-Rank Archmage Folded-Dimension Purple-Sandalwood Trunk with Star Brackets, Arcane Eye & Nebula Seam
function buildArchmageDimensionalTrunk(id, ctx) {
  const g = grid(88, 66, 68, RELIC_V3_VOXEL_M);
  const astralSlate = paint('ashlar', 0x2a2538);
  const purpleWood = paint('timber', 0x542c4d);
  const darkWood = paint('timber', 0x361a32);
  const starSilver = paint('metal', 0xd2ddf0);
  const gilt = paint('metal', 0xebc25b);
  const nebulaBlue = paintFacetCrystal(0x38bdf8);
  const nebulaViolet = paintFacetCrystal(0xa855f7);
  const eyeGold = paintFacetCrystal(0xfef08a);

  // Rune-carved stepped stone plinth (`符文石阶垫`, y = 0..10)
  g.box(6, 0, 8, 82, 5, 60, astralSlate);
  g.box(10, 5, 11, 78, 9, 57, astralSlate);
  g.box(14, 5, 57, 74, 6, 58, nebulaBlue, 'emissive_lamp');

  // Heavy purple-sandalwood chest body (`紫檀重宝箱`, x=12..76, z=14..54, y=9..39)
  for (const fx of [12, 71]) {
    for (const fz of [14, 49]) {
      g.box(fx, 9, fz, fx + 5, 14, fz + 5, starSilver);
    }
  }
  g.box(13, 12, 15, 75, 39, 53, purpleWood);
  // Recessed dark-wood side panels & forged silver carry handles
  for (const sx of [13, 75]) {
    g.box(sx, 18, 22, sx, 33, 46, darkWood);
    const dir = sx < 44 ? -1 : 1;
    strand(g, [[sx, 28, 29], [sx + dir * 4, 23, 34], [sx, 28, 39]], starSilver, 1.4);
  }

  // Three raised silver-white star-engraved strapping bands (`秘银星辰包角`)
  for (const bx of [22, 44, 66]) {
    g.box(bx - 2, 12, 14, bx + 2, 39, 16, starSilver);
    g.box(bx - 2, 12, 52, bx + 2, 39, 54, starSilver);
  }
  for (const cx of [12, 73]) {
    for (const cz of [14, 51]) {
      g.box(cx, 12, cz, cx + 3, 39, cz + 3, starSilver);
    }
  }

  // Glowing azure-violet dimensional nebula light spilling out of the slightly ajar trunk seam (`y = 39..43`)!
  g.box(16, 38, 18, 72, 43, 52, nebulaViolet, 'emissive_lamp');
  for (let x = 16; x <= 72; x += 4) {
    g.box(x, 40, 51, x + 2, 43, 54, nebulaBlue, 'emissive_lamp');
  }

  // Propped-ajar vaulted chest lid (`y = 42..61`, tilted slightly back) with silver bands & corner stars
  for (let h = 0; h <= 17; h++) {
    const inset = h < 5 ? 0 : Math.floor((h - 4) * 0.65);
    const y = 43 + h;
    g.box(12 + inset, y, 14 + Math.floor(inset * 0.7), 76 - inset, y, 54 - Math.floor(inset * 0.7), purpleWood);
    for (const bx of [22, 44, 66]) {
      g.box(bx - 2, y, 14 + Math.floor(inset * 0.7), bx + 2, y, 54 - Math.floor(inset * 0.7), starSilver);
    }
  }
  g.box(13, 38, 14, 75, 44, 18, darkWood);

  // High-relief golden Arcane Eye escutcheon clasp (`浮雕魔眼`, center (44, 41, 55))
  g.ellipsoid(44, 41, 54, 9, 5.5, 2.5, gilt);
  g.ellipsoid(44, 41, 56, 4.5, 3.5, 2.0, nebulaBlue, 'emissive_lamp');
  g.box(44, 39, 57, 44, 43, 58, eyeGold, 'emissive_lamp');

  return finish(id, g, ctx);
}

// 14 (#15). SS-Rank Crimson Chimera Twin Dragoncrystal Cluster in Forged-Gold Dragon-Claw Dais
function buildCrimsonChimeraDragoncrystal(id, ctx) {
  const g = grid(76, 98, 72, RELIC_V3_VOXEL_M);
  const cx = 38;
  const cz = 36;
  const obsidian = paint('ashlar', 0x241e24);
  const brocade = paint('silk', 0x851b24);
  const forgedGold = paint('metal', 0xe3ad42);
  const darkIron = paint('metal', 0x363038);
  const crimsonCrystal = paintFacetCrystal(0xdc2626);
  const rubyApex = paintFacetCrystal(0xfb7185);
  const violetGoldCrystal = paintFacetCrystal(0x9333ea);
  const goldApex = paintFacetCrystal(0xfacc15);

  // Grand forged-gold dragon-claw dais (`锻金龙爪大托台`, y = 0..18)
  stampOctLayer(g, cx, cz, [
    [0, 5, 28, 0, obsidian],
    [6, 9, 25, 0, forgedGold],
    [10, 14, 23, 0, obsidian],
    [15, 17, 19, 0, brocade],
  ]);
  g.box(cx - 10, 5, cz + 24, cx + 10, 11, cz + 26, forgedGold);
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2 + Math.PI / 4;
    strand(
      g,
      [
        [cx + Math.cos(a) * 20, 10, cz + Math.sin(a) * 20],
        [cx + Math.cos(a) * 25, 24, cz + Math.sin(a) * 24],
        [cx + Math.cos(a) * 18, 36, cz + Math.sin(a) * 18],
      ],
      forgedGold,
      2.3
    );
  }
  g.ellipsoid(cx, 20, cz, 16, 6, 15, darkIron);

  // Intersecting twin colossal hexagonal dragoncrystal main spires (`深红与紫金双色巨型六棱龙晶主簇`)
  // Spire A: Deep Crimson-Ruby main crystal rising to y = 94 toward -X
  buildHexSpire(g, cx - 3, 18, cz, cx - 12, 74, cz + 2, 10, 6, crimsonCrystal, 'emissive_lamp');
  buildHexSpire(g, cx - 12, 74, cz + 2, cx - 15, 94, cz + 3, 6, 1, rubyApex, 'emissive_lamp');

  // Spire B: Royal Violet-Gold twin main crystal rising to y = 86 toward +X
  buildHexSpire(g, cx + 3, 18, cz - 1, cx + 13, 68, cz - 2, 9, 5, violetGoldCrystal, 'emissive_lamp');
  buildHexSpire(g, cx + 13, 68, cz - 2, cx + 16, 86, cz - 3, 5, 1, goldApex, 'emissive_lamp');

  // 4 erupting secondary dragoncrystal shards around the base matrix
  buildHexSpire(g, cx - 6, 19, cz + 5, cx - 18, 54, cz + 14, 5, 1, crimsonCrystal, 'emissive_lamp');
  buildHexSpire(g, cx + 6, 19, cz + 5, cx + 17, 52, cz + 13, 5, 1, goldApex, 'emissive_lamp');
  buildHexSpire(g, cx - 4, 19, cz - 6, cx - 13, 50, cz - 16, 5, 1, violetGoldCrystal, 'emissive_lamp');
  buildHexSpire(g, cx + 5, 19, cz - 5, cx + 15, 48, cz - 14, 5, 1, crimsonCrystal, 'emissive_lamp');

  // Tilted forged-gold mana-conduction halo band encircling & anchored to both main spires (`环绕导魔金环`)
  const haloPts = [];
  for (let deg = 0; deg <= 360; deg += 15) {
    const th = (deg * Math.PI) / 180;
    haloPts.push([
      cx + Math.cos(th) * 23,
      54 + Math.sin(th) * 7,
      cz + Math.sin(th) * 19,
    ]);
  }
  strand(g, haloPts, forgedGold, 1.7);
  // Gold mana-bridge clasps anchoring the halo securely into both main crystal shafts
  strand(g, [[cx - 22, 54, cz], [cx - 9, 54, cz + 1]], forgedGold, 1.6);
  strand(g, [[cx + 22, 54, cz], [cx + 10, 54, cz - 1]], forgedGold, 1.6);

  return finish(id, g, ctx);
}

// 15 (#16). SSS-Rank Cinder-Crown Orichalcum Gothic Four-Pillar Reliquary Shrine on Sumeru Throne
function buildCinderCrownOrichalcumReliquary(id, ctx) {
  const g = grid(82, 108, 74, RELIC_V3_VOXEL_M);
  const cx = 41;
  const cz = 37;
  const basalt = paint('ashlar', 0x26232b);
  const velvet = paint('silk', 0x871b28);
  const orichalcum = paint('metal', 0xd18438);
  const orichalcumDark = paint('metal', 0x824d1e);
  const gilt = paint('metal', 0xf2bf49);
  const crystalPane = paintFacetCrystal(0xe0f2fe);
  const emberGold = paintFacetCrystal(0xf59e0b);
  const emberFlame = paintFacetCrystal(0xfef08a);

  // Multi-tiered basalt-and-gilt Sumeru pedestal (`多级玄武鎏金须弥基座`, y = 0..24)
  g.box(8, 0, 8, 74, 5, 66, basalt);
  for (const fx of [8, 69]) {
    for (const fz of [8, 61]) {
      g.box(fx, 0, fz, fx + 5, 6, fz + 5, gilt);
    }
  }
  g.box(13, 5, 13, 69, 10, 61, orichalcumDark);
  g.box(16, 10, 16, 66, 15, 58, basalt);
  g.box(12, 15, 12, 70, 20, 62, orichalcum);
  g.box(15, 20, 15, 67, 23, 59, velvet);
  g.box(cx - 11, 15, 61, cx + 11, 20, 63, gilt);

  // Cast-orichalcum Gothic 4-pillar pointed-arch shrine (`山铜精铸哥特尖拱四柱圣物宝龛`, y = 23..84)
  const x0 = 16;
  const x1 = 66;
  const z0 = 16;
  const z1 = 58;
  for (const px of [x0, x1 - 4]) {
    for (const pz of [z0, z1 - 4]) {
      g.box(px, 23, pz, px + 4, 82, pz + 4, orichalcum);
      g.box(px - 1, 52, pz - 1, px + 5, 55, pz + 5, gilt);
      // Corner Gothic pinnacle spires (`y = 82..94`)
      buildHexSpire(g, px + 2, 82, pz + 2, px + 2, 94, pz + 2, 3, 1, gilt);
    }
  }

  // Pointed Gothic arches on all 4 facades (`y = 64..82`) + translucent crystal panes (`y = 24..66`)
  for (let x = x0 + 5; x <= x1 - 5; x++) {
    const u = Math.abs(x - cx) / 20;
    const archLow = 65 + Math.round((1 - u) * 14);
    for (const fz of [z0 + 1, z1 - 1]) {
      g.box(x, archLow, fz - 1, x, 82, fz + 1, archLow - 65 > 10 ? gilt : orichalcum);
      // Semi-open crystal glass shroud strips leaving clear central sightline into the Ember Crown!
      if ((x + fz) % 4 === 0 && Math.abs(x - cx) > 6) {
        g.box(x, 24, fz, x, archLow - 1, fz, crystalPane, 'emissive_lamp');
      }
    }
  }
  for (let z = z0 + 5; z <= z1 - 5; z++) {
    const v = Math.abs(z - cz) / 16;
    const archLow = 65 + Math.round((1 - v) * 14);
    for (const fx of [x0 + 1, x1 - 1]) {
      g.box(fx - 1, archLow, z, fx + 1, 82, z, orichalcum);
      if (z % 4 === 0) {
        g.box(fx, 24, z, fx, archLow - 1, z, crystalPane, 'emissive_lamp');
      }
    }
  }

  // Enshrined velvet altar pillar & shattered radiant Ember-Gold Cinder Crown fragment (`赤金余烬王冠残片`, y = 24..64)!
  lathe(g, cx, cz, [[24, 9], [34, 7], [38, 11]], velvet);
  // Broken 240-deg golden crown circlet + 5 jagged blazing cinder-crown peaks
  for (let deg = -30; deg <= 210; deg += 8) {
    const th = (deg * Math.PI) / 180;
    const rx = Math.round(cx + Math.cos(th) * 11);
    const rz = Math.round(cz + Math.sin(th) * 10);
    g.box(rx - 1, 39, rz - 1, rx + 1, 45, rz + 1, gilt);
  }
  for (const [deg, peakH] of [[-15, 53], [35, 58], [90, 64], [145, 57], [195, 51]]) {
    const th = (deg * Math.PI) / 180;
    const px = Math.round(cx + Math.cos(th) * 11);
    const pz = Math.round(cz + Math.sin(th) * 10);
    buildHexSpire(g, px, 45, pz, px, peakH, pz, 2.5, 1, peakH > 60 ? emberFlame : emberGold, 'emissive_lamp');
  }

  // Stepped Gothic orichalcum tabernacle roof & central Cinder-Flame finial spire (`y = 82..106`)
  for (let h = 0; h <= 11; h++) {
    const pad = Math.floor(h * 1.4);
    g.box(x0 + pad, 82 + h, z0 + Math.floor(pad * 0.8), x1 - pad, 82 + h, z1 - Math.floor(pad * 0.8), h % 3 === 0 ? gilt : orichalcumDark);
  }
  buildHexSpire(g, cx, 93, cz, cx, 106, cz, 5, 1, gilt);
  g.ellipsoid(cx, 101, cz, 3.0, 3.5, 3.0, emberFlame, 'emissive_lamp');

  return finish(id, g, ctx);
}

// 16 (#17). C5 Royal Crimson-Wax Twin-Griffin Gilded Cipher Scroll Case on Velvet Saddle Stand
function buildRoyalWaxCipherScrollCase(id, ctx) {
  const g = grid(88, 56, 64, RELIC_V3_VOXEL_M);
  const walnut = paint('timber', 0x4a3220);
  const velvet = paint('silk', 0x801c2c);
  const gildedBronze = paint('metal', 0xc99c42);
  const brightGold = paint('metal', 0xf2c963);
  const cipherDark = paint('metal', 0x5e4622);
  const parchment = paint('plaster', 0xf0e4c8);
  const scriptInk = paint('timber', 0x4f3b2b);
  const royalWax = paint('glaze', 0xc41e24);

  // Carved walnut & crimson-velvet twin saddle cradle (`绯绒木鞍架`, y = 0..22)
  stampGuildPedestal(g, 8, 10, 80, 50, walnut, velvet, gildedBronze);
  for (const sx of [24, 64]) {
    g.box(sx - 4, 10, 20, sx + 4, 23, 38, walnut);
    g.box(sx - 4, 21, 23, sx + 4, 24, 35, velvet);
  }

  // Horizontal octagonal gilded-bronze cipher scroll cylinder (`x = 10..78, center (y=31, z=29), r = 10`)
  for (let x = 10; x <= 78; x++) {
    const isEndCap = x <= 15 || x >= 73;
    const isCipherRing = (x >= 28 && x <= 32) || (x >= 56 && x <= 60);
    const r = isEndCap ? 11 : isCipherRing ? 11 : 10;
    const cut = Math.round(r * 1.42);
    const mat = isEndCap ? brightGold : isCipherRing ? cipherDark : gildedBronze;
    for (let dy = -r; dy <= r; dy++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dy) + Math.abs(dz) <= cut) {
          setCell(g, x, 31 + dy, 29 + dz, mat);
        }
      }
    }
  }
  // Turned royal crown finials on both cylinder ends (`x = 6..10` & `x = 78..82`)
  g.box(6, 28, 26, 10, 34, 32, brightGold);
  g.box(78, 28, 26, 82, 34, 32, brightGold);

  // Embossed twin-griffin royal crest medallion atop the cylinder (`浮雕双狮纹章`, x = 37..51, y = 41..44)
  g.box(37, 40, 24, 51, 43, 34, brightGold);
  relief(g, 38, 41, 34, 12, 3, brightGold);
  g.ellipsoid(41, 44, 29, 2.5, 2.0, 2.5, brightGold);
  g.ellipsoid(47, 44, 29, 2.5, 2.0, 2.5, brightGold);

  // Partially drawn parchment decree (`半抽羊皮卷`, x = 32..56, cascading from cylinder slit down onto front apron)
  for (let s = 0; s <= 24; s++) {
    const t = s / 24;
    const py = Math.round(29 - t * 20);
    const pz = Math.round(39 + Math.sin(t * 2.2) * 14);
    for (let x = 33; x <= 55; x++) {
      const isInk = s % 4 === 2 && x >= 36 && x <= 52 && x % 3 !== 0;
      g.box(x, py, pz - 1, x, py + 1, pz, isInk ? scriptInk : parchment);
    }
  }
  // Rolled bottom parchment scroll bar at front (`z = 52..57, y = 7..12`)
  for (let x = 31; x <= 57; x++) {
    g.ellipsoid(x, 10, 54, 1.2, 2.6, 2.6, x === 31 || x === 57 ? brightGold : parchment);
  }

  // Two hanging royal vermilion-red twin-griffin great wax seals on golden silk cords (`垂挂双枚皇家朱红大蜡印`)
  for (const [wx, wy, wz] of [[37, 17, 49], [51, 14, 52]]) {
    strand(g, [[wx, 28, 40], [wx, wy + 3, wz]], brightGold, 1.0);
    g.ellipsoid(wx, wy, wz, 4.2, 4.2, 1.8, royalWax);
    setCell(g, wx, wy, wz + 2, brightGold);
  }

  return finish(id, g, ctx);
}

// 17 (#18). C5 Cracked Silver-Frame Triple-Folding Appraiser Loupe on Velvet Gem Inspection Tray
function buildCrackedVeinsilverAppraiserLoupe(id, ctx) {
  const g = grid(76, 68, 64, RELIC_V3_VOXEL_M);
  const walnut = paint('timber', 0x452f21);
  const indigoVelvet = paint('silk', 0x322463);
  const carvedSilver = paint('metal', 0xc7d3e6);
  const darkSilver = paint('metal', 0x707d94);
  const brass = paint('metal', 0xd6a64a);
  const lensCrystal = paintFacetCrystal(0x7dd3fc);
  const crackGlint = paintFacetCrystal(0xffffff);
  const rubyGem = paintFacetCrystal(0xe11d48);
  const emeraldGem = paintFacetCrystal(0x10b981);
  const goldGem = paintFacetCrystal(0xf59e0b);

  // Appraiser's recessed velvet-lined wooden gem tray (`鉴定绒布木盘`, y = 0..10)
  stampGuildPedestal(g, 8, 8, 68, 56, walnut, indigoVelvet, brass);

  // Unappraised loose gemstone specimens resting on the velvet pad under the loupe (`待鉴宝石粒`)
  g.ellipsoid(42, 12, 34, 3.8, 2.8, 3.5, rubyGem, 'emissive_lamp');
  g.ellipsoid(51, 12, 39, 3.2, 2.5, 3.2, emeraldGem, 'emissive_lamp');
  g.ellipsoid(47, 11, 26, 2.8, 2.2, 2.8, goldGem, 'emissive_lamp');

  // Brass inspection stand post & teardrop chased-silver folding loupe cover housing (`x=14..32, y=10..34`)
  lathe(g, 23, 30, [[10, 7], [14, 5], [24, 3.5]], brass);
  for (let y = 16; y <= 32; y++) {
    for (let x = 14; x <= 32; x++) {
      if (Math.hypot((x - 23) / 9, (y - 24) / 8) <= 1.0) {
        g.box(x, y, 26, x, y, 34, y % 4 === 0 ? brass : carvedSilver);
      }
    }
  }
  // Vertical brass pivot axle (`x = 25, z = 30, y = 14..48`) around which the 3 lenses fan out!
  g.box(24, 14, 29, 26, 48, 31, brass);

  // Helper to sculpt a fanned-out silver-bezel magnifier lens arm + crystal optic
  function stampLoupeLens(armEndX, armEndY, armEndZ, lensR, hasCrack) {
    strand(g, [[25, armEndY - 6, 30], [armEndX, armEndY, armEndZ]], darkSilver, 1.8);
    for (let dy = -lensR; dy <= lensR; dy++) {
      for (let dx = -lensR; dx <= lensR; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > lensR + 0.3) continue;
        const isBezel = d >= lensR - 2.4;
        if (isBezel) {
          g.box(armEndX + dx, armEndY + dy, armEndZ - 1, armEndX + dx, armEndY + dy, armEndZ + 1, carvedSilver);
        } else {
          const onCrack = hasCrack && Math.abs(dx * 0.75 + dy - 1) <= 0.85;
          setCell(
            g,
            armEndX + dx,
            armEndY + dy,
            armEndZ,
            onCrack ? crackGlint : lensCrystal,
            'emissive_lamp'
          );
        }
      }
    }
  }

  // Three fanned-out graduated crystal lenses (`可旋出三档不同倍率水晶镜片`):
  //   1) Primary 1x wide crystal lens (`r = 14`, `y = 35..63`) with diagonal hairline fracture (`细微裂纹镜片`)
  stampLoupeLens(43, 49, 31, 14, true);
  //   2) Mid 3x doublet lens swung forward-right (`r = 10`)
  stampLoupeLens(46, 34, 41, 10, false);
  //   3) High-power 6x precision micro-lens swung rear-right (`r = 7`)
  stampLoupeLens(37, 26, 20, 7, false);

  return finish(id, g, ctx);
}

// 18 (#19). C5 Smuggler Syndicate False-Bottom Double-Layer Ledger Box (Copper/Spice Top + Secret Gold/Ledger)
function buildSmugglerFalseBottomLedgerBox(id, ctx) {
  const g = grid(86, 62, 72, RELIC_V3_VOXEL_M);
  const oakStand = paint('timber', 0x302015);
  const ironwood = paint('timber', 0x69452c);
  const darkWood = paint('timber', 0x422a1a);
  const brass = paint('metal', 0xd4a448);
  const copperCoin = paint('metal', 0xb86236);
  const goldCoin = paintFacetCrystal(0xfacc15);
  const spiceCinnamon = paint('timber', 0x8f4726);
  const invoicePaper = paint('plaster', 0xe8dec6);
  const blackLedger = paint('silk', 0x1e2029);
  const waxRed = paint('glaze', 0xc22327);

  // Oak inspection base (`橡木检视座`, y = 0..8)
  g.box(8, 0, 10, 72, 4, 62, oakStand);
  g.box(11, 4, 13, 69, 8, 59, oakStand);

  // Main ironwood merchant box (`x = 12..62, z = 16..56, y = 8..36`)
  g.box(12, 8, 16, 62, 36, 56, ironwood);
  for (const cx of [12, 59]) {
    for (const cz of [16, 53]) {
      g.box(cx, 8, cz, cx + 3, 36, cz + 3, brass);
    }
  }
  // Front embossed sea-anchor brass lockplate (`z = 56..57`)
  g.box(34, 24, 56, 40, 35, 57, brass);

  // Upper mundane merchant tray (`y = 28..36`): ordinary copper coins, cinnamon spice bundles & plain invoice
  g.clearBox(16, 29, 20, 58, 37, 52);
  g.box(16, 28, 20, 58, 29, 52, darkWood);
  // Plain salt-fish paper bill on left (`x = 18..34, z = 23..48`)
  g.box(18, 30, 23, 34, 32, 48, invoicePaper);
  // Bundled brown spice sticks in middle (`x = 36..45, z = 24..46`)
  for (const sz of [26, 33, 40]) {
    strand(g, [[37, 31, sz], [45, 32, sz + 3]], spiceCinnamon, 1.8);
  }
  // Scattered dull copper coins on right (`x = 47..56, z = 24..48`)
  for (const [cx, cz] of [[50, 28], [54, 35], [49, 42], [53, 46]]) {
    lathe(g, cx, cz, [[30, 3.2], [33, 3.2]], copperCoin);
  }

  // Side-sliding secret false-bottom drawer pulled halfway out toward +X (`侧方抽出暗底夹层`, x = 52..79, y = 10..22, z = 20..52)!
  g.clearBox(50, 10, 20, 63, 23, 52);
  g.box(50, 10, 20, 79, 21, 52, darkWood);
  g.clearBox(52, 13, 23, 76, 22, 49);
  g.box(77, 10, 20, 79, 22, 52, ironwood);
  g.box(79, 14, 33, 80, 18, 39, brass);
  // Secret drawer contents: gleaming gold sovereign stacks (`露金币`) & black-market wax-sealed cipher ledger (`黑市密册`)!
  g.box(54, 13, 25, 67, 18, 46, blackLedger);
  g.ellipsoid(61, 19, 36, 3.0, 1.5, 3.0, waxRed);
  for (const [gx, gz, gh] of [[71, 28, 19], [72, 36, 21], [70, 44, 18]]) {
    lathe(g, gx, gz, [[13, 3.2], [gh, 3.2]], goldCoin, 'emissive_lamp');
  }

  // Hinged ironwood box lid propped open at rear (`z = 12..19, y = 35..59`)
  for (let dy = 0; dy <= 23; dy++) {
    const lz = 16 - Math.floor(dy * 0.15);
    g.box(12, 36 + dy, lz - 1, 62, 36 + dy, lz + 1, dy === 0 || dy === 23 ? darkWood : ironwood);
  }
  strand(g, [[58, 35, 34], [58, 50, 16]], brass, 1.0);

  return finish(id, g, ctx);
}

// 19 (#20). C5 Ancient Surveyor Brass Plumb-Bob & Spirit-Bubble Level in Open Mahogany Case
function buildAncientSurveyBrassPlumbReliquary(id, ctx) {
  const g = grid(76, 86, 64, RELIC_V3_VOXEL_M);
  const cx = 36;
  const cz = 34;
  const mahogany = paint('timber', 0x5c3622);
  const darkWood = paint('timber', 0x3b2215);
  const greenFelt = paint('silk', 0x21543f);
  const brass = paint('metal', 0xd6a646);
  const gilt = paint('metal', 0xf2c862);
  const bronze = paint('metal', 0x87632d);
  const silverCord = paint('metal', 0xdde5f0);
  const bubbleGlass = paintFacetCrystal(0x6ee7b7);
  const tapeLeather = paint('timber', 0x7d4b2d);

  // Open mahogany surveyor's instrument case (`掀盖测绘木箱`, y = 0..16) + propped rear lid (`y = 16..58`)
  g.box(8, 0, 12, 68, 16, 56, mahogany);
  for (const kx of [8, 65]) {
    for (const kz of [12, 53]) {
      g.box(kx, 0, kz, kx + 3, 16, kz + 3, brass);
    }
  }
  g.clearBox(12, 6, 16, 64, 17, 52);
  g.box(12, 6, 16, 64, 8, 52, greenFelt);
  for (let dy = 0; dy <= 40; dy++) {
    const lz = 13 - Math.floor(dy * 0.1);
    g.box(8, 16 + dy, lz - 1, 68, 16 + dy, lz + 1, mahogany);
    if (dy >= 4 && dy <= 36) {
      g.box(12, 16 + dy, lz + 1, 64, 16 + dy, lz + 1, greenFelt);
    }
  }

  // Engraved golden datum bullseye plate on case floor directly beneath plumb tip (`(cx, 8..10, cz)`)
  lathe(g, cx, cz, [[8, 8], [10, 6]], gilt);
  setCell(g, cx, 11, cz, bronze);

  // Tall brass A-frame arch surveyor's level (`拱架水准仪`, x = 15..57, y = 8..82, z = cz)
  for (const s of [-1, 1]) {
    g.box(cx + s * 18 - 3, 8, cz - 4, cx + s * 18 + 3, 13, cz + 4, bronze);
    strand(
      g,
      [
        [cx + s * 18, 12, cz],
        [cx + s * 11, 48, cz],
        [cx + s * 3, 78, cz],
      ],
      brass,
      2.1
    );
  }
  g.box(cx - 5, 76, cz - 3, cx + 5, 83, cz + 3, gilt);

  // Horizontal graduated spirit-level crossbar (`y = 45..50`) with glowing green glass bubble tube (`气泡琉璃管`)
  g.box(cx - 14, 45, cz - 3, cx + 14, 49, cz + 3, bronze);
  g.box(cx - 8, 48, cz - 2, cx + 8, 51, cz + 2, bubbleGlass, 'emissive_lamp');
  g.box(cx - 1, 50, cz - 2, cx + 1, 51, cz + 2, 0xffffff, 'emissive_lamp');

  // Suspended openwork biconical brass plumb-bob (`悬挂锥形镂空黄铜铅垂线`, y = 17..42) on taut silver line (`y = 38..76`)
  g.box(cx, 38, cz, cx, 77, cz, silverCord);
  for (let y = 17; y <= 41; y++) {
    const r = y >= 33 ? Math.max(1, 7 - (y - 33)) : Math.max(1, Math.round(((y - 17) / 16) * 7));
    const ri = y >= 27 && y <= 34 ? Math.max(0, r - 2) : 0;
    stampOctLayer(g, cx, cz, [[y, y, r, ri, y % 5 === 0 ? gilt : brass]]);
  }
  // Fine brass alignment bridge keeping plumb tip 100% 6-connected via silver cord above (already connected at y=38..41!)

  // Coiled leather-and-brass surveyor's measuring tape reel (`卷尺`) in right case compartment (`x=53..63, z=39..49`)
  lathe(g, 57, 43, [[8, 6.2], [14, 6.2]], tapeLeather);
  lathe(g, 57, 43, [[14, 2.8], [16, 2.8]], gilt);
  strand(g, [[51, 9, 44], [45, 9, 47]], brass, 1.0);

  return finish(id, g, ctx);
}

// 20 (#21). C5 Petrified Ancient Heartwood Concentric-Agate Growth-Ring Section with Honey Amber Core
function buildPetrifiedHeartwoodAmberCore(id, ctx) {
  const g = grid(74, 74, 66, RELIC_V3_VOXEL_M);
  const cx = 37;
  const cz = 33;
  const rootWood = paint('timber', 0x3d2a1b);
  const moss = paint('thatch', 0x2e6b40);
  const mossBright = paint('thatch', 0x578f49);
  const brass = paint('metal', 0xd6aa4b);
  const stoneBark = paint('ashlar', 0x54483e);
  const agateIvory = paint('plaster', 0xebe3d0);
  const agateJade = paintFacetCrystal(0x5ea894);
  const agateCarnelian = paint('glaze', 0xb85239);
  const agateSmoky = paint('ashlar', 0x73685c);
  const honeyAmber = paintFacetCrystal(0xf59e0b);
  const amberGold = paintFacetCrystal(0xfef08a);

  // Moss-covered gnarled ancient root cradle stand (`苍苔树根托座`, y = 0..19)
  stampOctLayer(g, cx, cz, [
    [0, 5, 25, 0, rootWood],
    [6, 10, 22, 0, rootWood],
    [11, 14, 18, 0, moss],
  ]);
  for (let k = 0; k < 5; k++) {
    const a = (k * 2 * Math.PI) / 5 + 0.3;
    strand(
      g,
      [
        [cx + Math.cos(a) * 24, 3, cz + Math.sin(a) * 23],
        [cx + Math.cos(a) * 18, 12, cz + Math.sin(a) * 18],
        [cx + Math.cos(a) * 16, 21, cz + Math.sin(a) * 16],
      ],
      k % 2 === 0 ? rootWood : mossBright,
      2.4
    );
  }
  g.box(cx - 8, 4, cz + 21, cx + 8, 9, cz + 23, brass);

  // Obliquely sliced petrified ancient trunk section (`y = 14..70`), displaying polychrome agate concentric growth rings!
  const ringMats = [agateSmoky, agateIvory, agateJade, agateCarnelian, agateIvory];
  for (let y = 14; y <= 70; y++) {
    // Oblique cut plane slopes down toward +Z (`zCut = 48 - (y - 22) * 0.58`) so the entire growth-ring face faces +Z/+Y!
    const zCut = 50 - (y - 20) * 0.62;
    const ox = Math.round(Math.sin(y * 0.08) * 1.5);
    for (let dx = -21; dx <= 21; dx++) {
      for (let dz = -20; dz <= 20; dz++) {
        if (dz > zCut - cz) continue;
        const lobe = 1 + 0.08 * Math.sin(Math.atan2(dz, dx) * 5);
        const rNorm = Math.hypot(dx, dz) / (20 * lobe);
        if (rNorm > 1.0) continue;
        // Hollow central pith cavity (`rNorm < 0.44` near cut face) holding the glowing honey-amber sphere!
        if (rNorm < 0.42 && y >= 31 && y <= 53) continue;
        let mat = stoneBark;
        if (rNorm < 0.88) {
          const ringIdx = Math.floor(rNorm * 14) % ringMats.length;
          mat = ringMats[ringIdx];
        }
        setCell(g, cx + ox + dx, y, cz + dz, mat);
      }
    }
  }

  // Radiant golden-honey resin amber sphere nestled in the heartwood center (`中心包裹流光蜜珀树脂球`, center (37, 42, 34), r = 10)
  for (let dy = -10; dy <= 10; dy++) {
    for (let dx = -10; dx <= 10; dx++) {
      for (let dz = -10; dz <= 10; dz++) {
        const d = Math.hypot(dx, dy, dz);
        if (d <= 10.2) {
          // Ancient crystal beetle silhouette suspended at the heart of the amber orb!
          const inBeetle = Math.hypot(dx * 1.3, dy * 0.9, dz * 1.3) <= 4.2;
          const m = inBeetle ? rootWood : d < 6.5 ? amberGold : honeyAmber;
          setCell(g, cx + dx, 42 + dy, cz + 2 + dz, m, inBeetle ? 1 : 'emissive_lamp');
        }
      }
    }
  }

  return finish(id, g, ctx);
}

/* ============================================================================
 * DISPATCH TABLE, MEASURED SPANS & ENTRY UPGRADER
 * ========================================================================== */

const PART1_RELIC_BUILDERS = Object.freeze({
  c2_relic_f_calcified_slime_magic_core: buildCalcifiedSlimeMagicCore,
  c2_relic_e_wayfarer_canvas_fold_pouch: buildWayfarerCanvasFoldPouch,
  c2_relic_d_golden_belfry_sundial_compass: buildGoldenBelfrySundialCompass,
  c2_relic_c_living_armor_colony_amber_core: buildLivingArmorColonyAmberCore,
  c2_relic_c_greyharbor_black_pearl_astrolabe: buildGreyharborBlackPearlAstrolabe,
  c2_relic_b_otherworld_leather_rucksack: buildOtherworldLeatherRucksack,
  c2_relic_b_cursed_bloodthorn_chalice: buildCursedBloodthornChalice,
  c2_relic_b_copperanvil_slag_fire_heartstone: buildCopperanvilSlagFireHeartstone,
  c2_relic_a_emeraldbough_moonwell_dew_vial: buildEmeraldboughMoonwellDewVial,
  c2_relic_a_otherworld_pocket_chronometer: buildOtherworldPocketChronometer,
  c2_relic_a_cursed_weeping_obsidian_mirror: buildCursedWeepingObsidianMirror,
  c2_relic_s_starfall_mithril_orrery_cube: buildStarfallVeinsilverOrreryCube,
  c2_relic_s_archmage_dimensional_trunk: buildArchmageDimensionalTrunk,
  c2_relic_ss_crimson_chimera_dragoncrystal: buildCrimsonChimeraDragoncrystal,
  c2_relic_sss_cinder_crown_orichalcum_reliquary: buildCinderCrownOrichalcumReliquary,
  c5_rel_royal_wax_cipher_scroll_case: buildRoyalWaxCipherScrollCase,
  c5_rel_cracked_mithril_appraiser_loupe: buildCrackedVeinsilverAppraiserLoupe,
  c5_rel_smuggler_false_bottom_ledger_box: buildSmugglerFalseBottomLedgerBox,
  c5_rel_ancient_survey_brass_plumb_reliquary: buildAncientSurveyBrassPlumbReliquary,
  c5_rel_petrified_heartwood_amber_core: buildPetrifiedHeartwoodAmberCore,
});

export const PART1_RELIC_MEASURED_SPANS = Object.freeze({
  c2_relic_f_calcified_slime_magic_core: [53, 52, 53],
  c2_relic_e_wayfarer_canvas_fold_pouch: [63, 55, 39],
  c2_relic_d_golden_belfry_sundial_compass: [53, 62, 47],
  c2_relic_c_living_armor_colony_amber_core: [48, 72, 47],
  c2_relic_c_greyharbor_black_pearl_astrolabe: [57, 86, 35],
  c2_relic_b_otherworld_leather_rucksack: [69, 75, 47],
  c2_relic_b_cursed_bloodthorn_chalice: [47, 83, 47],
  c2_relic_b_copperanvil_slag_fire_heartstone: [49, 75, 49],
  c2_relic_a_emeraldbough_moonwell_dew_vial: [49, 86, 43],
  c2_relic_a_otherworld_pocket_chronometer: [53, 71, 41],
  c2_relic_a_cursed_weeping_obsidian_mirror: [53, 93, 35],
  c2_relic_s_starfall_mithril_orrery_cube: [57, 80, 57],
  c2_relic_s_archmage_dimensional_trunk: [77, 61, 53],
  c2_relic_ss_crimson_chimera_dragoncrystal: [57, 95, 57],
  c2_relic_sss_cinder_crown_orichalcum_reliquary: [67, 107, 59],
  c5_rel_royal_wax_cipher_scroll_case: [77, 47, 47],
  c5_rel_cracked_mithril_appraiser_loupe: [61, 64, 49],
  c5_rel_smuggler_false_bottom_ledger_box: [73, 60, 53],
  c5_rel_ancient_survey_brass_plumb_reliquary: [61, 84, 49],
  c5_rel_petrified_heartwood_amber_core: [51, 71, 51],
});

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function makeSocketTransform(socketId, position, yawRad = 0) {
  const halfYaw = yawRad * 0.5;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({
      x: Math.round(position.x * 10000) / 10000,
      y: Math.round(position.y * 10000) / 10000,
      z: Math.round(position.z * 10000) / 10000,
    }),
    rotation:
      Math.abs(yawRad) < 1e-6
        ? IDENTITY_QUAT
        : Object.freeze({
            x: 0,
            y: Math.round(Math.sin(halfYaw) * 10000) / 10000,
            z: 0,
            w: Math.round(Math.cos(halfYaw) * 10000) / 10000,
          }),
    scale: UNIT_SCALE,
    inheritScale: false,
  });
}

function buildUpgradedRelicSockets(id, bounds) {
  const frontZ = bounds.max.z;
  const centerY = Math.round(bounds.max.y * 0.5 * 10000) / 10000;

  return Object.freeze([
    Object.freeze({
      id: `${id}_sock_appraisal_pedestal`,
      socketRole: 'relic_appraisal_pedestal',
      entityId: id,
      floorId: 0,
      actionId: 'appraise_relic_on_pedestal',
      approachLocal: makeSocketTransform(
        'relic_appraisal_pedestal_approach',
        { x: 0, y: 0, z: frontZ + 0.65 },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        'relic_appraisal_pedestal',
        { x: 0, y: centerY, z: frontZ + 0.05 },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        'relic_appraisal_pedestal_exit',
        { x: 0, y: 0, z: frontZ + 0.85 },
        0
      ),
      actorAnchor: 'root',
      approachRadius: 0.9,
      facingTolerance: 0.5,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${id}_sock_inspect_pickup`,
      socketRole: 'relic_inspect_or_equip',
      entityId: id,
      floorId: 0,
      actionId: 'inspect_or_equip_guild_relic',
      approachLocal: makeSocketTransform(
        'relic_inspect_pickup_approach',
        { x: 0, y: 0, z: frontZ + 0.55 },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        'relic_inspect_or_equip',
        { x: 0, y: centerY, z: 0 },
        0
      ),
      exitLocal: makeSocketTransform(
        'relic_inspect_pickup_exit',
        { x: 0.35, y: 0, z: frontZ + 0.65 },
        0
      ),
      actorAnchor: 'hand.R',
      approachRadius: 0.85,
      facingTolerance: 0.6,
      alignDuration: 0.18,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);
}

let _relicV3ScopeSeq = 0;

export function buildRelicPart1V3(id, ctx = {}) {
  const fn = PART1_RELIC_BUILDERS[id];
  if (!fn) {
    throw new Error(`Unknown Relic V3 asset id: ${id}`);
  }
  return fn(id, ctx);
}

export function upgradeRelicPart1Entry(entry) {
  if (!PART1_RELIC_BUILDERS[entry.id]) {
    return entry;
  }

  const span = PART1_RELIC_MEASURED_SPANS[entry.id] || [60, 70, 50];
  const [w, h, d] = span.map((n) => +(n * RELIC_V3_VOXEL_M).toFixed(5));
  const bounds = Object.freeze({
    min: Object.freeze({ x: -w / 2, y: 0, z: -d / 2 }),
    max: Object.freeze({ x: w / 2, y: h, z: d / 2 }),
  });

  return upgrade(entry, buildRelicPart1V3, RELIC_V3_VOXEL_M, span, {
    interactionSockets: buildUpgradedRelicSockets(entry.id, bounds),
    buildVisual(ctx = {}) {
      if (ctx.contractBudget) return entry.buildVisual(ctx);
      const handle = buildRelicPart1V3(entry.id, ctx);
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
        _relicV3ScopeSeq += 1;
        const handleId = `v3_${entry.id}_${_relicV3ScopeSeq}`;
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
