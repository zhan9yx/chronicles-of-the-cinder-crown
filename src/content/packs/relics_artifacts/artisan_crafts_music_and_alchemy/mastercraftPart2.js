/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Wave 06 (Carbon-03):
 * Part 2/2 (16 entries -> Full Pack 32/32 V3 Mastercraft completion) of
 * `pack_c8_artisan_crafts_music_and_alchemy`:
 *  - Group A (8 entries, `small_props_culinary_relics`, `0.0058m` pitch, longest edge `<= 1.20m`):
 *      `c8_art_astral_brass_compass`, `c8_art_botanical_herbarium_tome`,
 *      `c8_art_insect_amber_display_case`, `c8_art_nautical_brass_sextant`,
 *      `c8_art_vein_prospector_hammer`, `c8_art_quill_crystal_inkstand`,
 *      `c8_art_sealing_wax_stamp_kit`, `c8_art_ancient_coin_collector_tray`
 *  - Group B (8 entries, `weapons_tools_and_wardrobe`, `0.008m` pitch, span `>= 16x48x8`):
 *      `c8_art_bellows_reed_accordion`, `c8_art_carved_wood_frame_harp`,
 *      `c8_art_pearwood_bentneck_lute`, `c8_art_oxhide_double_headed_drum`,
 *      `c8_art_purple_bamboo_long_flute`, `c8_art_brass_coiled_hunt_horn`,
 *      `c8_art_six_chord_classical_guitar`, `c8_art_brass_bar_marimba_frame`
 */

import {
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const ARTISAN_CURIO_V3_VOXEL_M = 0.0058;
export const ARTISAN_INSTRUMENT_V3_VOXEL_M = 0.008;

export const PART2_CURIO_IDS = Object.freeze([
  'c8_art_astral_brass_compass',
  'c8_art_botanical_herbarium_tome',
  'c8_art_insect_amber_display_case',
  'c8_art_nautical_brass_sextant',
  'c8_art_vein_prospector_hammer',
  'c8_art_quill_crystal_inkstand',
  'c8_art_sealing_wax_stamp_kit',
  'c8_art_ancient_coin_collector_tray',
]);

export const PART2_INSTRUMENT_IDS = Object.freeze([
  'c8_art_bellows_reed_accordion',
  'c8_art_carved_wood_frame_harp',
  'c8_art_pearwood_bentneck_lute',
  'c8_art_oxhide_double_headed_drum',
  'c8_art_purple_bamboo_long_flute',
  'c8_art_brass_coiled_hunt_horn',
  'c8_art_six_chord_classical_guitar',
  'c8_art_brass_bar_marimba_frame',
]);

export const PART2_ARTISAN_IDS = Object.freeze([
  ...PART2_CURIO_IDS,
  ...PART2_INSTRUMENT_IDS,
]);

const PART2_INSTRUMENT_SET = new Set(PART2_INSTRUMENT_IDS);

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function setCell(g, x, y, z, mat, key = 1) {
  g.set(x, y, z, typeof mat === 'function' ? mat(x, y, z) : mat, key);
}

function paintCrystalFacet(hex) {
  const deep = shiftHex(hex, -26);
  const mid = shiftHex(hex, -10);
  const bright = shiftHex(hex, 22);
  const glint = shiftHex(hex, 38);
  return (x, y, z) => {
    const f = (Math.floor(x / 4) * 3 + Math.floor(z / 4) * 5 + Math.floor(y / 4) * 2) % 6;
    if (f === 0) return deep;
    if (f === 1) return mid;
    if (f === 4) return bright;
    if (f === 5) return glint;
    return hex;
  };
}

function stampOctStack(g, cx, cz, rows) {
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

function stampArtisanBase(g, x0, z0, x1, z1, woodMat, velvetMat, trimMat) {
  for (const fx of [x0, x1 - 3]) {
    for (const fz of [z0, z1 - 3]) {
      g.box(fx, 0, fz, fx + 3, 4, fz + 3, woodMat);
      g.box(fx, 0, fz, fx + 1, 3, fz + 1, trimMat);
    }
  }
  g.box(x0 + 1, 2, z0 + 1, x1 - 1, 5, z1 - 1, woodMat);
  g.box(x0, 5, z0, x1, 7, z1, woodMat);
  g.box(x0 + 2, 7, z0 + 2, x1 - 2, 9, z1 - 2, velvetMat);
  const mx = Math.round((x0 + x1) / 2);
  g.box(mx - 6, 4, z1, mx + 6, 6, z1, trimMat);
}

/* ============================================================================
 * GROUP A: 8 ASTROLABE, NATURALIST & CALLIGRAPHY CURIOS (0.0058m)
 * ========================================================================== */

// 1. Astral Ephemeris Hinged-Lid Brass Mariner Compass in Brass-Bound Mahogany Box
function buildAstralBrassCompass(id, ctx) {
  const g = grid(68, 66, 62, ARTISAN_CURIO_V3_VOXEL_M);
  const cx = 34;
  const cz = 34;
  const mahogany = paint('timber', 0x5e2e20);
  const darkWood = paint('timber', 0x3b1c14);
  const brass = paint('metal', 0xcca043);
  const gilt = paint('metal', 0xf2c85c);
  const roseDial = paint('plaster', 0xf3ead6);
  const lapis = paint('glaze', 0x1d3b75);
  const blueSteel = paint('metal', 0x1e478a);
  const northRed = paint('glaze', 0xdc2626);

  // Brass-cornered mahogany compass box (x=10..58, z=14..54, y=0..20)
  g.box(10, 0, 14, 58, 20, 54, mahogany);
  for (const kx of [10, 55]) {
    for (const kz of [14, 51]) {
      g.box(kx, 0, kz, kx + 3, 20, kz + 3, brass);
    }
  }
  g.box(30, 10, 54, 38, 17, 55, gilt);
  g.clearBox(14, 8, 18, 54, 21, 50);
  g.box(14, 7, 18, 54, 10, 50, darkWood);

  // Dual concentric movable declination brass gimbal rings (`双圈可动赤纬刻度黄铜环`, y = 11..19)
  stampOctStack(g, cx, cz, [
    [11, 18, 17, 15, brass],
    [12, 17, 13, 11, gilt],
    [11, 13, 11, 0, roseDial],
  ]);
  // Gimbal pivot trunnions linking box -> outer ring -> inner compass bowl
  g.box(14, 15, cz - 1, 20, 17, cz + 1, brass);
  g.box(48, 15, cz - 1, 54, 17, cz + 1, brass);
  g.box(cx - 1, 15, 18, cx + 1, 17, 24, gilt);
  g.box(cx - 1, 15, 44, cx + 1, 17, 50, gilt);

  // Wind-rose cardinal star & blued-steel magnetic needle (`蓝钢磁针`)
  g.box(cx - 9, 14, cz, cx + 9, 14, cz, lapis);
  g.box(cx, 14, cz - 9, cx, 14, cz + 9, lapis);
  strand(g, [[cx - 7, 15, cz + 5], [cx, 15, cz]], blueSteel, 1.0);
  strand(g, [[cx, 15, cz], [cx + 7, 15, cz - 5]], northRed, 1.0);
  g.ellipsoid(cx, 16, cz, 2.0, 1.5, 2.0, gilt);

  // Propped-open mahogany lid (`z = 10..16, y = 20..62`) inset with engraved wind-rose star plate (`掀盖内嵌风玫瑰字盘`)
  for (let dy = 0; dy <= 41; dy++) {
    const lz = 15 - Math.floor(dy * 0.1);
    g.box(10, 20 + dy, lz - 1, 58, 20 + dy, lz + 1, dy < 3 || dy > 38 ? brass : mahogany);
  }
  for (let dy = -12; dy <= 12; dy++) {
    for (let dx = -12; dx <= 12; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 12.2) {
        const onStar = Math.abs(dx) <= 1 || Math.abs(dy) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dy)) <= 1;
        setCell(g, cx + dx, 41 + dy, 14, d > 10 ? gilt : onStar ? lapis : roseDial);
      }
    }
  }
  strand(g, [[55, 19, 30], [55, 40, 15]], brass, 1.0);

  return finish(id, g, ctx);
}

// 2. Botanical Pressed-Flora Herbarium Folio Tome on Slanted Walnut Reading Stand
function buildBotanicalHerbariumTome(id, ctx) {
  const g = grid(86, 52, 64, ARTISAN_CURIO_V3_VOXEL_M);
  const walnut = paint('timber', 0x4a311f);
  const oakBook = paint('timber', 0x6b3e24);
  const vellum = paint('plaster', 0xf2e7ce);
  const pageEdge = paint('plaster', 0xd8c8a5);
  const brass = paint('metal', 0xd1a247);
  const stemGreen = paint('thatch', 0x3b7a44);
  const leafEmerald = paint('thatch', 0x579c4c);
  const flowerCrimson = paint('silk', 0xc92a3e);
  const inkSepia = paint('timber', 0x45352a);
  const lensGlass = paintCrystalFacet(0xbae6fd);

  // Slanted carved walnut book lectern (`斜面胡桃木读书架`, x=14..72, z=12..54, y=0..30)
  g.box(16, 0, 14, 70, 5, 50, walnut);
  for (const sx of [22, 64]) {
    strand(g, [[sx, 5, 46], [sx, 28, 16]], walnut, 2.5);
    g.box(sx - 2, 5, 18, sx + 2, 26, 22, walnut);
  }
  g.box(12, 7, 46, 74, 12, 51, walnut);

  // Open quarto leather-bound herbarium tome resting across slanted lectern (`x = 8..78, z = 14..49`)
  for (let z = 14; z <= 48; z++) {
    const t = (z - 14) / 34;
    const baseY = Math.round(30 - t * 19);
    // Heavy oxhide cover board + brass corners
    g.box(8, baseY, z, 78, baseY + 2, z, oakBook);
    for (let x = 11; x <= 75; x++) {
      // Gentle double-page arch dipping into central spine gutter at x = 43
      const distSpine = Math.abs(x - 43);
      const arch = Math.round(Math.sin(Math.min(1, distSpine / 32) * Math.PI * 0.85) * 4);
      const py = baseY + 2 + arch;
      g.box(x, baseY + 2, z, x, py, z, x === 11 || x === 75 || z === 48 ? pageEdge : vellum);
    }
  }
  // Trailing crimson silk bookmark ribbon draped over front lectern lip
  strand(g, [[43, 14, 46], [44, 9, 53], [46, 3, 55]], flowerCrimson, 1.2);

  // Left page (`x = 16..38`): hand-pressed dried emerald-leaf & red-blossom botanical specimen!
  strand(g, [[27, 17, 43], [26, 26, 31], [28, 34, 21]], stemGreen, 1.2);
  for (const [lx, ly, lz, dx] of [[22, 23, 36, -5], [31, 25, 33, 5], [21, 29, 27, -5], [32, 31, 25, 5]]) {
    g.ellipsoid(lx, ly + 1, lz, 3.8, 1.3, 2.4, leafEmerald);
    strand(g, [[27, ly, lz + 2], [lx + dx * 0.3, ly + 1, lz]], stemGreen, 0.9);
  }
  // Pressed 5-petal crimson specimen flower & white paper mounting tape strips
  g.ellipsoid(28, 35, 20, 4.8, 1.5, 4.2, flowerCrimson);
  setCell(g, 28, 36, 20, 0xfacc15, 'emissive_lamp');
  g.box(24, 20, 39, 30, 21, 40, vellum);

  // Right page (`x = 48..72`): polychrome botanical ink plate + resting brass magnifying glass (`放大铜镜`)
  strand(g, [[58, 28, 28], [60, 34, 21]], leafEmerald, 1.1);
  g.ellipsoid(60, 35, 20, 3.6, 1.3, 3.2, flowerCrimson);
  for (const lz of [31, 35, 39, 43]) {
    const ly = Math.round(35 - ((lz - 14) / 34) * 19);
    g.box(50, ly, lz, 69, ly + 1, lz, inkSepia);
  }
  // Brass-rimmed crystal hand magnifying lens resting on lower-right page (`center (63, 20, 40)`)
  for (let dx = -6; dx <= 6; dx++) {
    for (let dz = -6; dz <= 6; dz++) {
      const d = Math.hypot(dx, dz);
      if (d <= 6.2) {
        const ly = Math.round(36 - ((40 + dz - 14) / 34) * 19);
        setCell(g, 62 + dx, ly + 1, 39 + dz, d >= 4.5 ? brass : lensGlass, d >= 4.5 ? 1 : 'emissive_lamp');
      }
    }
  }
  strand(g, [[66, 19, 43], [73, 15, 49]], brass, 1.3);

  return finish(id, g, ctx);
}

// 3. Naturalist Compartmentalized Camphorwood Insect & Amber Specimen Case with Glass-Framed Lid
function buildInsectAmberDisplayCase(id, ctx) {
  const g = grid(82, 64, 62, ARTISAN_CURIO_V3_VOXEL_M);
  const camphor = paint('timber', 0x6e472b);
  const darkWood = paint('timber', 0x452b19);
  const corkBoard = paint('plaster', 0xc9a878);
  const brass = paint('metal', 0xd4a64a);
  const glassFrame = paintCrystalFacet(0xdbeafe);
  const morphoBlue = paintCrystalFacet(0x2563eb);
  const beetleCyan = paintCrystalFacet(0x38bdf8);
  const mothGold = paint('silk', 0xebb442);
  const mothCrimson = paint('silk', 0xbe123c);
  const amberHoney = paintCrystalFacet(0xd97706);
  const amberGlow = paintCrystalFacet(0xfbbf24);

  // Camphorwood specimen box with cork pinning bed & internal divider lattice (`x=8..74, z=14..54, y=0..18`)
  g.box(8, 0, 14, 74, 16, 54, camphor);
  for (const kx of [8, 71]) {
    for (const kz of [14, 51]) {
      g.box(kx, 0, kz, kx + 3, 16, kz + 3, brass);
    }
  }
  g.clearBox(12, 8, 18, 70, 17, 50);
  g.box(12, 8, 18, 70, 10, 50, corkBoard);
  // Wooden compartment dividers: upper insect gallery vs 3 lower amber cells
  g.box(12, 10, 35, 70, 15, 37, darkWood);
  g.box(40, 10, 18, 42, 15, 35, darkWood);
  g.box(31, 10, 37, 33, 15, 50, darkWood);
  g.box(50, 10, 37, 52, 15, 50, darkWood);

  // Compartment 1 (Upper-Left): Iridescent Blue Scarab Beetle (`闪蓝甲虫`) + brass label
  g.ellipsoid(26, 13, 26, 5.2, 2.8, 6.2, morphoBlue, 'emissive_lamp');
  g.ellipsoid(26, 13, 20, 3.2, 2.2, 2.6, beetleCyan, 'emissive_lamp');
  for (const s of [-1, 1]) {
    for (const lz of [22, 26, 30]) {
      strand(g, [[26 + s * 4, 12, lz], [26 + s * 8, 11, lz + 1]], darkWood, 0.8);
    }
  }
  g.box(22, 11, 33, 30, 11, 34, brass);

  // Compartment 2 (Upper-Right): Golden-Winged Emperor Moth (`金翅蛾`) + brass label
  g.ellipsoid(56, 12, 26, 2.0, 2.0, 5.5, darkWood);
  for (const s of [-1, 1]) {
    g.ellipsoid(56 + s * 6, 13, 24, 5.8, 1.3, 4.2, mothGold);
    g.ellipsoid(56 + s * 5, 12, 30, 4.2, 1.2, 3.2, mothGold);
    setCell(g, 56 + s * 7, 14, 24, mothCrimson);
  }
  g.box(52, 11, 33, 60, 11, 34, brass);

  // Lower 3 Compartments: Three translucent honey-amber blocks encapsulating ancient insects (`三枚内封古虫透亮琥珀块`)
  for (const [ax, col] of [[21, amberHoney], [41, amberGlow], [61, amberHoney]]) {
    g.ellipsoid(ax, 13, 43, 5.5, 3.5, 4.2, col, 'emissive_lamp');
    g.box(ax - 1, 13, 42, ax + 1, 14, 44, darkWood);
    g.box(ax - 3, 11, 48, ax + 3, 11, 49, brass);
  }

  // Hinged glass-framed camphorwood lid propped open at rear (`z = 10..16, y = 16..60`)
  for (let dy = 0; dy <= 43; dy++) {
    const lz = 14 - Math.floor(dy * 0.09);
    for (let x = 8; x <= 74; x++) {
      const inGlass = x >= 14 && x <= 68 && dy >= 5 && dy <= 38;
      if (!inGlass) {
        g.box(x, 16 + dy, lz - 1, x, 16 + dy, lz + 1, camphor);
      } else {
        g.box(x, 16 + dy, lz, x, 16 + dy, lz + 1, glassFrame, 'emissive_lamp');
      }
    }
  }
  strand(g, [[71, 15, 30], [71, 36, 14]], brass, 1.0);

  return finish(id, g, ctx);
}

// 4. Precision Vernier & Sun-Filter Nautical Brass Sextant on Green-Velvet Wood Plinth
function buildNauticalBrassSextant(id, ctx) {
  const g = grid(76, 76, 54, ARTISAN_CURIO_V3_VOXEL_M);
  const cx = 38;
  const cz = 27;
  const mahogany = paint('timber', 0x572c1e);
  const greenVelvet = paint('silk', 0x1d5c42);
  const brass = paint('metal', 0xcf9f44);
  const gilt = paint('metal', 0xf2c85e);
  const vernierSilver = paint('metal', 0xd8e1ed);
  const ebony = paint('timber', 0x26242b);
  const rubyFilter = paintCrystalFacet(0xdc2626);
  const amberFilter = paintCrystalFacet(0xf59e0b);
  const cobaltFilter = paintCrystalFacet(0x2563eb);
  const mirrorSilver = paintCrystalFacet(0xe0f2fe);

  // Green-velvet solid mahogany presentation base (`绿绒实木收纳底座`, y = 0..11) + twin mounting pedestals
  stampArtisanBase(g, 8, 10, 68, 44, mahogany, greenVelvet, brass);
  g.box(20, 9, cz - 3, 25, 19, cz + 3, mahogany);
  g.box(51, 9, cz - 3, 56, 19, cz + 3, mahogany);

  // Graduated 65-deg brass & silver-scale sector arc (`扇形刻度弧黄铜主架`, apex at (38, 66, 27), radius 48)
  const apexY = 66;
  const arcPts = [];
  const innerArc = [];
  for (let deg = -34; deg <= 34; deg += 4) {
    const th = (deg * Math.PI) / 180;
    arcPts.push([cx + Math.sin(th) * 49, apexY - Math.cos(th) * 49, cz]);
    innerArc.push([cx + Math.sin(th) * 44, apexY - Math.cos(th) * 44, cz]);
  }
  strand(g, arcPts, vernierSilver, 1.8);
  strand(g, innerArc, brass, 1.6);

  // Left, Right & Trefoil web struts converging to the sextant apex (`y = 18..68`)
  strand(g, [[cx - 26, 25, cz], [cx, apexY, cz]], brass, 2.0);
  strand(g, [[cx + 26, 25, cz], [cx, apexY, cz]], brass, 2.0);
  strand(g, [[cx - 17, 40, cz], [cx + 17, 40, cz]], brass, 1.6);
  strand(g, [[cx, 18, cz], [cx, 40, cz]], brass, 1.5);
  // Pivoting index arm + vernier micrometer drum at lower arc (`z = cz + 2`)
  strand(g, [[cx, apexY, cz + 2], [cx + 8, 16, cz + 2]], gilt, 1.6);
  g.box(cx + 4, 14, cz + 1, cx + 13, 20, cz + 5, gilt);
  // Rear ergonomic ebony grip handle (`z = cz - 7..cz - 1`)
  strand(g, [[cx - 6, 48, cz - 5], [cx - 6, 28, cz - 5]], ebony, 2.2);
  g.box(cx - 7, 46, cz - 5, cx - 5, 49, cz, brass);
  g.box(cx - 7, 27, cz - 5, cx - 5, 30, cz, brass);

  // Silvered index mirror at apex & half-silvered horizon mirror on left strut (`反光银镜`)
  g.box(cx - 4, 63, cz + 1, cx + 4, 71, cz + 4, brass);
  g.box(cx - 3, 64, cz + 4, cx + 3, 70, cz + 5, mirrorSilver, 'emissive_lamp');
  g.box(cx - 16, 42, cz + 1, cx - 11, 49, cz + 4, mirrorSilver, 'emissive_lamp');

  // Swung-out multi-color sun-filter shade glasses (`多色遮阳滤光玻璃片`: ruby, amber, cobalt)
  g.box(cx - 11, 52, cz + 2, cx - 6, 57, cz + 4, rubyFilter, 'emissive_lamp');
  g.box(cx - 12, 46, cz + 3, cx - 7, 51, cz + 5, amberFilter, 'emissive_lamp');
  g.box(cx - 21, 43, cz + 2, cx - 17, 48, cz + 4, cobaltFilter, 'emissive_lamp');

  // Monocular brass-and-ebony sighting telescope (`单筒观测望远镜`, horizontal across right strut `x = 45..67, y = 44`)
  for (let x = 44; x <= 67; x++) {
    const r = x < 49 ? 2.6 : x > 62 ? 3.8 : 3.2;
    const m = x >= 50 && x <= 60 ? ebony : brass;
    g.ellipsoid(x, 44, cz + 2, 0.8, r, r, m);
  }
  g.ellipsoid(67, 44, cz + 2, 1.0, 3.0, 3.0, mirrorSilver, 'emissive_lamp');

  return finish(id, g, ctx);
}

// 5. Geologist Vein-Prospector Pick-Hammer with Compass-Loupe & 3-Slot Gold/Silver/Amethyst Ore Box
function buildVeinProspectorHammer(id, ctx) {
  const g = grid(86, 60, 62, ARTISAN_CURIO_V3_VOXEL_M);
  const oak = paint('timber', 0x523622);
  const leatherPad = paint('timber', 0x7a4b2b);
  const walnutShaft = paint('timber', 0x693e23);
  const forgedSteel = paint('metal', 0x9aa6b8);
  const darkSteel = paint('metal', 0x454f5e);
  const brass = paint('metal', 0xd1a247);
  const nativeGold = paintCrystalFacet(0xfacc15);
  const nativeSilver = paintCrystalFacet(0xe2e8f0);
  const amethyst = paintCrystalFacet(0x9333ea);
  const matrixRock = paint('ashlar', 0x575c66);

  // Leather-cushioned oak field tray with 3 front mineral sample compartments (`x=8..78, z=10..54, y=0..14`)
  g.box(8, 0, 10, 78, 12, 54, oak);
  g.box(12, 10, 13, 74, 13, 31, leatherPad);
  // 3 recessed mineral sample slots along front (`z = 34..50`)
  for (const [sx0, sx1, oreMat, isGlow] of [
    [13, 30, nativeGold, true],
    [34, 51, nativeSilver, false],
    [55, 72, amethyst, true],
  ]) {
    g.clearBox(sx0, 7, 34, sx1, 14, 50);
    const mx = Math.round((sx0 + sx1) / 2);
    g.ellipsoid(mx, 10, 42, 6.5, 4.0, 5.5, matrixRock);
    g.ellipsoid(mx - 1, 13, 41, 4.2, 3.6, 3.8, oreMat, isGlow ? 'emissive_lamp' : 1);
    g.ellipsoid(mx + 3, 12, 44, 3.0, 3.2, 2.8, oreMat, isGlow ? 'emissive_lamp' : 1);
  }

  // Pocket brass clinometer-compass & folding lens resting on left leather pad (`(22, 13..17, 22)`)
  lathe(g, 22, 22, [[13, 5.5], [16, 5.5]], brass);
  lathe(g, 22, 22, [[16, 4.0], [17, 4.0]], nativeSilver);
  strand(g, [[27, 15, 22], [33, 17, 25]], brass, 1.3);

  // Twin notched oak display cradles supporting the prospector's hammer (`x = 24 & 52, z = 20..25`)
  g.box(23, 13, 20, 28, 23, 25, oak);
  g.box(50, 13, 20, 55, 34, 25, oak);

  // Walnut-handled forged-steel rock-pick geological hammer (`胡桃木柄精钢鹤嘴地质勘探锤`)
  strand(g, [[12, 19, 22], [36, 28, 22], [62, 40, 22]], walnutShaft, 2.4);
  // Ribbed oxhide grip sleeve at butt end (`x = 12..28`) + brass lanyard loop
  strand(g, [[12, 19, 22], [26, 24, 22]], leatherPad, 2.8);
  g.box(10, 17, 21, 13, 21, 23, brass);

  // One-piece tempered high-carbon steel hammer head: square striking poll (up-left) + curved sharp pick beak (down-right)!
  g.box(57, 36, 19, 65, 45, 25, darkSteel);
  strand(g, [[60, 41, 22], [55, 53, 22]], forgedSteel, 3.0);
  g.box(52, 51, 19, 58, 56, 25, forgedSteel);
  strand(
    g,
    [
      [63, 40, 22],
      [71, 35, 22],
      [77, 27, 22],
    ],
    forgedSteel,
    2.0
  );

  return finish(id, g, ctx);
}

// 6. White-Plume Gold-Nib Goose-Quill & Twin Faceted Crystal Inkstand on Chased Brass Tray
function buildQuillCrystalInkstand(id, ctx) {
  const g = grid(78, 88, 58, ARTISAN_CURIO_V3_VOXEL_M);
  const obsidian = paint('ashlar', 0x24262e);
  const chasedBrass = paint('metal', 0xcf9f42);
  const gilt = paint('metal', 0xf2c85c);
  const walnut = paint('timber', 0x573822);
  const blotterGreen = paint('silk', 0x1f6348);
  const clearCrystal = paintCrystalFacet(0xe0f2fe);
  const sapphireInk = paintCrystalFacet(0x1d4ed8);
  const crimsonInk = paintCrystalFacet(0xbe123c);
  const plumeWhite = paint('feather', 0xf8fafc);
  const plumeCream = paint('feather', 0xe7e0d0);

  // Chased brass & obsidian desk inkstand tray with pen-rest gallery (`錾花黄铜笔架托盘`, y = 0..10)
  stampArtisanBase(g, 8, 10, 70, 48, obsidian, obsidian, chasedBrass);
  g.box(10, 8, 12, 68, 11, 15, chasedBrass);
  g.box(14, 9, 43, 64, 11, 45, gilt);

  // Twin faceted cut-crystal inkwells (`双枚切面水晶墨水瓶`: left sapphire-blue ink, right crimson-red ink)
  for (const [ix, inkMat] of [[24, sapphireInk], [46, crimsonInk]]) {
    stampOctStack(g, ix, 24, [
      [9, 12, 9, 0, clearCrystal, 'emissive_lamp'],
      [13, 24, 10, 7, clearCrystal, 'emissive_lamp'],
      [13, 21, 7, 0, inkMat, 'emissive_lamp'],
      [25, 27, 9, 4, chasedBrass],
      [28, 31, 6, 0, gilt],
      [32, 34, 2, 0, gilt],
    ]);
  }

  // Curved walnut-and-brass rocker ink blotter (`吸墨滚轮`, front-left `x = 18..38, z = 35..43, y = 9..20`)
  for (let x = 18; x <= 38; x++) {
    const curve = Math.round(((x - 28) * (x - 28)) / 26);
    g.box(x, 9 + curve, 35, x, 10 + curve, 42, blotterGreen);
    g.box(x, 11 + curve, 35, x, 14 + curve, 42, walnut);
  }
  lathe(g, 28, 38, [[14, 3.0], [19, 2.2], [21, 3.2]], gilt);

  // Brass pen-holder socket & tall graceful snow-white gold-nib goose-quill (`插立修长雪白金尖鹅毛笔`, y = 9..85)
  lathe(g, 58, 32, [[9, 4.5], [16, 3.2]], chasedBrass);
  // Gold split fountain nib & shaft rising from socket (`y = 14..84`)
  strand(g, [[58, 14, 32], [60, 26, 30]], gilt, 1.4);
  strand(g, [[60, 26, 30], [64, 55, 25], [69, 84, 20]], plumeCream, 1.5);
  // Sculpted asymmetric snow-white feather vane barbs (`y = 34..83`, 2-cell Z thickness for strict 6-connectivity)
  for (let y = 34; y <= 83; y++) {
    const u = (y - 26) / 58;
    const sx = Math.round(60 + u * 9);
    const sz = Math.round(30 - u * 10);
    const t = (y - 34) / 49;
    const notch = y % 9 === 0 ? 2 : 0;
    const wLeft = Math.max(1, Math.round(7.5 * Math.sin(t * Math.PI * 0.92)) - notch);
    const wRight = Math.max(1, Math.round(4.5 * Math.sin(t * Math.PI * 0.92)));
    for (let d = -wLeft; d <= wRight; d++) {
      const bz = sz + Math.round(d * 0.18);
      const m = d < -wLeft + 2 ? plumeCream : plumeWhite;
      g.box(sx + d, y, bz - 1, sx + d, y, bz, m);
    }
  }

  return finish(id, g, ctx);
}

// 7. Noble Sealing-Wax Melting Spoon, Spirit Furnace & Signet Stamp Gift Box with Sample Envelope
function buildSealingWaxStampKit(id, ctx) {
  const g = grid(82, 58, 64, ARTISAN_CURIO_V3_VOXEL_M);
  const walnut = paint('timber', 0x4d311e);
  const rosewood = paint('timber', 0x6e3222);
  const velvet = paint('silk', 0x781c2c);
  const brass = paint('metal', 0xd6a646);
  const redCopper = paint('metal', 0xb85e35);
  const waxRed = paint('glaze', 0xc8232c);
  const waxGold = paintCrystalFacet(0xebb438);
  const waxBlue = paint('glaze', 0x1d4ed8);
  const envelope = paint('plaster', 0xf4ead5);

  // Compartmentalized velvet-lined walnut presentation box (`x=8..74, z=14..54, y=0..16`)
  g.box(8, 0, 14, 74, 15, 54, walnut);
  for (const kx of [8, 71]) {
    for (const kz of [14, 51]) {
      g.box(kx, 0, kz, kx + 3, 15, kz + 3, brass);
    }
  }
  g.clearBox(12, 7, 18, 70, 16, 50);
  g.box(12, 7, 18, 70, 9, 50, velvet);
  g.box(38, 9, 18, 40, 14, 50, walnut);
  g.box(40, 9, 35, 70, 14, 37, walnut);

  // Left slot: Miniature brass spirit-lamp wax warmer (`小酒精暖蜡炉`) + copper melting spoon (`紫铜熔蜡长柄勺`)
  stampOctStack(g, 25, 31, [
    [9, 12, 9, 0, brass],
    [13, 21, 10, 7, walnut],
    [22, 24, 10, 7, brass],
  ]);
  g.ellipsoid(25, 15, 31, 3.5, 3.0, 3.5, 0xf59e0b, 'emissive_lamp');
  // Copper melting bowl resting atop furnace + molten red wax + turned wood handle extending to x=48
  stampOctStack(g, 25, 31, [
    [24, 25, 7, 0, redCopper],
    [26, 28, 8, 5, redCopper],
  ]);
  g.box(21, 26, 27, 29, 27, 35, waxRed);
  strand(g, [[32, 27, 31], [42, 29, 34], [52, 31, 37]], rosewood, 1.6);

  // Upper-Right slot: Red, Gold & Blue octagonal sealing-wax sticks (`红金蓝三色火漆蜡条`)
  g.box(44, 9, 21, 66, 13, 24, waxRed);
  g.box(44, 9, 26, 66, 13, 29, waxGold, 'emissive_lamp');
  g.box(44, 9, 31, 66, 13, 34, waxBlue);

  // Lower-Right slot: Carved rosewood-handle brass heraldic signet stamp (`雕花木柄家徽铜章`, (56, 43), y = 9..36)
  lathe(g, 56, 43, [[9, 6.5], [13, 6.5], [16, 3.5], [27, 4.8], [32, 2.8], [36, 4.5]], rosewood);
  lathe(g, 56, 43, [[9, 6.8], [13, 6.8]], brass);

  // Hinged walnut lid propped open at rear (`z = 10..15, y = 15..55`) holding a wax-sealed test envelope (`试印信封`)!
  for (let dy = 0; dy <= 39; dy++) {
    const lz = 14 - Math.floor(dy * 0.08);
    g.box(8, 15 + dy, lz - 1, 74, 15 + dy, lz + 1, walnut);
    if (dy >= 4 && dy <= 35) {
      g.box(12, 15 + dy, lz + 1, 70, 15 + dy, lz + 1, velvet);
    }
  }
  g.box(24, 23, 14, 58, 45, 15, envelope);
  g.ellipsoid(41, 33, 16, 4.2, 4.2, 1.5, waxRed);
  setCell(g, 41, 33, 17, brass);

  return finish(id, g, ctx);
}

// 8. Two-Tier Pull-Out Rosewood Nine-Polity Ancient Coin Collector Tray with White Glove & Tongs
function buildAncientCoinCollectorTray(id, ctx) {
  const g = grid(84, 48, 70, ARTISAN_CURIO_V3_VOXEL_M);
  const purpleWood = paint('timber', 0x4f2438);
  const darkWood = paint('timber', 0x331624);
  const crimsonVelvet = paint('silk', 0x8a1c2c);
  const brass = paint('metal', 0xd6a648);
  const goldLion = paintCrystalFacet(0xfacc15);
  const silverSquare = paint('metal', 0xdbe4f0);
  const bronzePatina = paint('tile', 0x4d8272);
  const copperCoin = paint('metal', 0xb86236);
  const cowrieShell = paint('plaster', 0xf5efe2);
  const whiteGlove = paint('silk', 0xf1f5f9);

  // Inclined rosewood cabinet carcass (`x=8..76, z=12..48, y=0..38`) + brass gallery crest (`y=38..45`)
  g.box(8, 0, 12, 76, 14, 48, darkWood);
  for (let z = 12; z <= 46; z++) {
    const ty = 14 + Math.round(((46 - z) / 34) * 20);
    g.box(8, 12, z, 76, ty, z, purpleWood);
    if (z >= 15 && z <= 44) {
      g.box(12, ty, z, 72, ty + 1, z, crimsonVelvet);
    }
  }
  // Wooden velvet-grid dividers forming 3x3 numismatic cells on the inclined upper deck
  for (const dx of [31, 52]) {
    for (let z = 15; z <= 44; z++) {
      const ty = 14 + Math.round(((46 - z) / 34) * 20);
      g.box(dx, ty + 1, z, dx + 1, ty + 2, z, purpleWood);
    }
  }
  for (const dz of [24, 34]) {
    const ty = 14 + Math.round(((46 - dz) / 34) * 20);
    g.box(12, ty + 1, dz, 72, ty + 2, dz + 1, purpleWood);
  }
  g.box(24, 34, 12, 60, 44, 15, brass);

  // 9 distinct ancient coins across the 3x3 upper crimson-velvet compartments:
  //   Row 1: Golden Lion sovereigns (`金狮币`), Row 2: Dwarven square-hole silver coins (`矮人方孔银币`),
  //   Row 3: Harbor cowrie-shell & verdigris bronze trade coins (`海港贝币`)
  const rowsZ = [19, 29, 39];
  const colsX = [21, 42, 62];
  for (let r = 0; r < 3; r++) {
    const cz = rowsZ[r];
    const cy = 15 + Math.round(((46 - cz) / 34) * 20);
    for (let c = 0; c < 3; c++) {
      const cx = colsX[c];
      const mat =
        r === 0 ? goldLion : r === 1 ? silverSquare : c === 1 ? cowrieShell : c === 0 ? bronzePatina : copperCoin;
      g.ellipsoid(cx, cy + 2, cz, 5.2, 1.5, 4.2, mat, r === 0 ? 'emissive_lamp' : 1);
      if (r === 1) {
        // Dwarven square-hole mint mark!
        g.box(cx - 1, cy + 2, cz - 1, cx + 1, cy + 4, cz + 1, crimsonVelvet);
      }
    }
  }

  // Pulled-out lower numismatic velvet drawer protruding forward (`z = 44..63, y = 2..11`)!
  g.box(12, 2, 42, 72, 11, 63, purpleWood);
  g.clearBox(16, 6, 45, 68, 12, 60);
  g.box(16, 6, 45, 68, 8, 60, crimsonVelvet);
  g.box(38, 4, 63, 46, 8, 64, brass);
  // 2 additional coins + folded curator white cotton glove & brass coin-tweezers (`白手套镊子`)
  g.ellipsoid(25, 9, 52, 4.8, 1.3, 4.0, goldLion, 'emissive_lamp');
  g.ellipsoid(40, 9, 52, 4.8, 1.3, 4.0, bronzePatina);
  g.box(52, 8, 48, 65, 11, 57, whiteGlove);
  strand(g, [[48, 11, 56], [62, 12, 50]], brass, 0.9);
  strand(g, [[48, 11, 56], [62, 12, 53]], brass, 0.9);

  return finish(id, g, ctx);
}

/* ============================================================================
 * GROUP B: 8 MASTER MUSICAL INSTRUMENTS ON LUTHIER STANDS (0.008m, >= 16x48x8)
 * Strict 06_SKILL: `paint('metal')` ONLY on metallic fittings/horns/tubes/pegs!
 * ========================================================================== */

// 9. Mother-of-Pearl Keyboard & Pleated Crimson-Leather Bellows Accordion on Carved Stand
function buildBellowsReedAccordion(id, ctx) {
  const g = grid(86, 78, 56, ARTISAN_INSTRUMENT_V3_VOXEL_M);
  const walnut = paint('timber', 0x4a2f1d);
  const cherryWood = paint('timber', 0x7a3426);
  const velvet = paint('silk', 0x7a1c2a);
  const bellowsRed = paint('silk', 0x9e222e);
  const bellowsFold = paint('timber', 0x4f161e);
  const pearlKey = paint('plaster', 0xf5f2e8);
  const ebonyKey = paint('timber', 0x222026);
  const silverGrille = paint('metal', 0xd2dce8);
  const brassClip = paint('metal', 0xd6a646);

  // Carved walnut & velvet luthier display stand (`雕花琴托座`, y = 0..17)
  stampArtisanBase(g, 10, 12, 76, 44, walnut, velvet, brassClip);
  for (const sx of [18, 62]) {
    g.box(sx - 3, 9, 16, sx + 3, 18, 40, walnut);
  }

  // Left cherrywood bass housing (`x = 14..26, y = 16..68, z = 16..40`) + bass strap + 3x6 bass button array!
  g.box(14, 16, 16, 26, 68, 40, cherryWood);
  strand(g, [[14, 22, 28], [9, 34, 28], [9, 52, 28], [14, 63, 28]], ebonyKey, 1.6);
  for (const by of [24, 31, 38, 45, 52, 59]) {
    for (const bx of [16, 19, 22]) {
      setCell(g, bx, by, 41, (bx + by) % 2 === 0 ? pearlKey : ebonyKey);
      setCell(g, bx, by, 40, cherryWood);
    }
  }

  // Multi-pleated deep-crimson leather bellows (`多层深红压褶皮革风箱`, x = 27..53, y = 18..67)
  for (let x = 27; x <= 53; x++) {
    const pleat = (x - 27) % 3 === 0 ? 0 : 2;
    const archY = Math.round(Math.sin(((x - 27) / 26) * Math.PI) * 3);
    const m = pleat === 0 ? bellowsRed : bellowsFold;
    g.box(x, 18 + pleat, 17 + pleat, x, 66 - pleat + archY, 39 - pleat, m);
    if (pleat === 0) {
      // Metal bellows corner protectors (`metal` strictly on metal corner clips!)
      setCell(g, x, 18, 39, silverGrille);
      setCell(g, x, 66 + archY, 39, silverGrille);
    }
  }

  // Right cherrywood treble housing (`x = 54..67, y = 16..68, z = 16..40`) + openwork silver sound grille!
  g.box(54, 16, 16, 67, 68, 40, cherryWood);
  for (let y = 21; y <= 63; y++) {
    for (let x = 57; x <= 64; x++) {
      const lattice = (x + y) % 3 !== 0;
      setCell(g, x, y, 41, lattice ? silverGrille : ebonyKey);
    }
  }

  // Projecting canted mother-of-pearl & ebony treble keyboard (`右侧黑白象牙感珠母琴键列`, x = 67..77, y = 18..66)
  g.box(67, 17, 22, 75, 67, 36, cherryWood);
  for (let y = 19; y <= 65; y++) {
    const isGap = y % 3 === 0;
    g.box(68, y, 35, 76, y, 38, isGap ? cherryWood : pearlKey);
    if (y % 7 === 2 || y % 7 === 5) {
      g.box(68, y, 37, 73, y + 1, 39, ebonyKey);
    }
  }

  return finish(id, g, ctx);
}

// 10. Scroll-Leaf Carved Forest-Wood Concert Frame Harp with C/F Color-Coded Strings
function buildCarvedWoodFrameHarp(id, ctx) {
  const g = grid(82, 136, 52, ARTISAN_INSTRUMENT_V3_VOXEL_M);
  const cz = 26;
  const walnut = paint('timber', 0x4d311e);
  const carvedMaple = paint('timber', 0xa87c4c);
  const birchSoundbox = paint('timber', 0xd4b07b);
  const mahogany = paint('timber', 0x6e3624);
  const vineCarve = paint('thatch', 0x4e7a48);
  const brassPins = paint('metal', 0xdeb048);
  const redCString = paint('silk', 0xdc2626);
  const blueFString = paint('silk', 0x2563eb);
  const gutString = paint('plaster', 0xf2ead8);

  // Three-footed solid wood resonance pedestal (`三足稳固共鸣木底座`, x=12..68, z=12..40, y=0..16)
  g.box(16, 4, 16, 66, 15, 36, walnut);
  for (const [fx, fz] of [[14, 14], [14, 34], [62, 23]]) {
    g.box(fx, 0, fz, fx + 6, 8, fz + 5, mahogany);
  }

  // Streamlined S-curved vine-carved maple forepillar (`流线S形雕藤蔓前立柱`, x = 16..24, y = 14..126)
  const pillarPts = [];
  for (let s = 0; s <= 14; s++) {
    const t = s / 14;
    const py = 14 + t * 110;
    const px = 21 - Math.sin(t * Math.PI * 1.15) * 4;
    pillarPts.push([px, py, cz]);
  }
  strand(g, pillarPts, carvedMaple, 3.4);
  // Relief vine-scroll carving spiralling up the forepillar + scroll volute crown (`y = 118..131`)
  for (let s = 1; s <= 12; s++) {
    const t = s / 14;
    const py = Math.round(14 + t * 110);
    const px = Math.round(21 - Math.sin(t * Math.PI * 1.15) * 4);
    const vz = cz + ((s % 2 === 0) ? 3 : -3);
    g.ellipsoid(px, py, vz, 1.8, 2.2, 1.5, vineCarve);
  }
  g.ellipsoid(19, 126, cz, 5.5, 5.5, 4.5, carvedMaple);

  // Inclined tapered birchwood & mahogany soundbox (`倾斜桦木共鸣箱`, y = 14..96, x = 42 -> 68)
  for (let y = 14; y <= 96; y++) {
    const t = (y - 14) / 82;
    const sx = Math.round(44 + t * 22);
    const hw = Math.round(7 - t * 2.5);
    g.box(sx, y, cz - hw, sx + 8, y, cz + hw, mahogany);
    g.box(sx - 2, y, cz - hw + 1, sx, y, cz + hw - 1, birchSoundbox);
    // Acoustic rear soundholes
    if ((y >= 30 && y <= 40) || (y >= 56 && y <= 65)) {
      g.clearBox(sx + 5, y, cz - 2, sx + 9, y, cz + 2);
    }
  }

  // Sweeping harmonic curve neck (`弧形弦梁`, joining crown `(20, 125)` through dip `(45, 104)` to `(67, 96)`)
  strand(
    g,
    [
      [20, 125, cz],
      [33, 111, cz],
      [48, 103, cz],
      [67, 96, cz],
    ],
    walnut,
    3.2
  );

  // Dense array of 12 vertical harp strings with brass tuning pins & red-C / blue-F concert markers!
  for (let i = 0; i < 12; i++) {
    const u = i / 11;
    const sx = Math.round(26 + u * 36);
    const topY = Math.round(121 - Math.sin(u * 1.35) * 23);
    const botY = sx <= 44 ? 15 : Math.round(15 + ((sx - 44) / 22) * 78);
    if (topY > botY + 6) {
      // Brass tuning peg on harmonic neck (`metal` strictly on metal pin!)
      g.box(sx, topY - 1, cz - 4, sx, topY + 1, cz + 4, brassPins);
      const strMat = i % 7 === 0 ? redCString : i % 7 === 3 ? blueFString : gutString;
      g.box(sx, botY, cz, sx, topY - 1, cz, strMat);
    }
  }

  return finish(id, g, ctx);
}

// 11. Pearwood Two-Tone Ribbed Bent-Neck 10-String Bardic Lute on Velvet Luthier Stand
function buildPearwoodBentneckLute(id, ctx) {
  const g = grid(68, 122, 62, ARTISAN_INSTRUMENT_V3_VOXEL_M);
  const cx = 34;
  const walnut = paint('timber', 0x452c1b);
  const velvet = paint('silk', 0x7d1d2c);
  const pearLight = paint('timber', 0xc88d4e);
  const roseDark = paint('timber', 0x612b1d);
  const spruceTop = paint('timber', 0xe6c387);
  const ebony = paint('timber', 0x222026);
  const boxwoodPeg = paint('timber', 0xd6ad60);
  const brassFret = paint('metal', 0xd4a648);
  const gutString = paint('plaster', 0xf4efe4);

  // Luthier tilted velvet cradle stand (`制琴师斜立绒垫琴架`, y = 0..42)
  stampArtisanBase(g, 10, 12, 58, 50, walnut, velvet, brassFret);
  for (const sx of [21, 47]) {
    g.box(sx - 2, 9, 32, sx + 2, 22, 44, walnut);
    g.box(sx - 2, 20, 34, sx + 2, 23, 44, velvet);
    strand(g, [[sx, 9, 17], [sx, 48, 24]], walnut, 2.2);
  }
  g.box(21, 45, 22, 47, 49, 26, walnut);

  // Teardrop vaulted gourd bowl (`y = 14..66, soundboard at z = 38`) coopered from alternating dark/light staves!
  for (let y = 14; y <= 66; y++) {
    const t = (y - 14) / 52;
    const rx = Math.round(18 * Math.sin(Math.pow(t, 0.78) * Math.PI));
    const depth = Math.round(15 * Math.sin(Math.pow(t, 0.75) * Math.PI));
    if (rx < 2) continue;
    for (let dx = -rx; dx <= rx; dx++) {
      const zBack = 38 - Math.round(Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * depth);
      for (let z = zBack; z <= 38; z++) {
        if (z === 38) {
          // Flat spruce soundboard with dark rosewood edge binding
          const isEdge = Math.abs(dx) >= rx - 1;
          setCell(g, cx + dx, y, 38, isEdge ? roseDark : spruceTop);
        } else {
          // Hollowed acoustic bowl interior (`z > zBack + 2`) + alternating two-tone pearwood/rosewood ribs!
          if (z > zBack + 2 && Math.abs(dx) < rx - 2 && y > 18 && y < 62) continue;
          const ribIdx = Math.floor((Math.atan2(38 - z, dx) / Math.PI) * 9);
          setCell(g, cx + dx, y, z, ribIdx % 2 === 0 ? pearLight : roseDark);
        }
      }
    }
  }

  // Geometric openwork rosette soundhole (`精致几何镂空玫瑰音孔`, center (cx, 44, 38), r = 6)
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 6.0) {
        const keepLattice = d >= 4.8 || Math.abs(dx) === 0 || Math.abs(dy) === 0 || Math.abs(Math.abs(dx) - Math.abs(dy)) <= 1;
        if (keepLattice) {
          setCell(g, cx + dx, 44 + dy, 38, pearLight);
        } else {
          g.clear(cx + dx, 44 + dy, 38);
        }
      }
    }
  }
  // Ebony tie-bridge on lower soundboard (`y = 24..27`)
  g.box(cx - 8, 25, 39, cx + 8, 27, 40, ebony);

  // Tapered pearwood neck & ebony fingerboard (`y = 64..100`) with inlaid brass fret wires
  for (let y = 64; y <= 100; y++) {
    g.box(cx - 5, y, 34, cx + 5, y, 37, pearLight);
    g.box(cx - 5, y, 38, cx + 5, y, 39, y % 5 === 0 ? brassFret : ebony);
  }
  // 5 double-course (10-string) taut strings from bridge (`y = 27`) up to nut (`y = 100`)
  for (const sx of [cx - 4, cx - 2, cx, cx + 2, cx + 4]) {
    g.box(sx, 27, 40, sx, 100, 40, gutString);
  }

  // Signature sharp bent-back 10-peg tuning pegbox (`折角弦轴箱`, y = 99..116, sweeping back to z = 15)
  strand(g, [[cx, 100, 36], [cx, 108, 26], [cx, 115, 16]], roseDark, 3.2);
  for (let p = 0; p < 5; p++) {
    const py = 102 + p * 3;
    const pz = 33 - p * 4;
    g.box(cx - 8, py, pz, cx + 8, py + 1, pz + 1, boxwoodPeg);
  }

  return finish(id, g, ctx);
}

// 12. Brass-Studded Oxhide Red-Lacquer Double-Headed Barrel Drum on Tall Cloud-Carved Walnut Stand
function buildOxhideDoubleHeadedDrum(id, ctx) {
  const g = grid(78, 96, 72, ARTISAN_INSTRUMENT_V3_VOXEL_M);
  const cx = 39;
  const cz = 36;
  const band4 = (tones, bx = 4, by = 4, bz = 4) => (x, y, z) => {
    const k = ((Math.floor(x / bx) * 3 + Math.floor(y / by) * 5 + Math.floor(z / bz) * 7) % tones.length + tones.length) % tones.length;
    return tones[k];
  };
  const walnut = band4([0x3b2416, 0x4a2f1d, 0x573823], 5, 5, 5);
  const carvedWood = band4([0x5c3921, 0x6e4529, 0x805232], 4, 4, 4);
  const redLacquer = band4([0x8f1820, 0xa41c24, 0xb32028, 0xc72b33], 5, 5, 5);
  const darkLacquer = band4([0x2b0f13, 0x361419, 0x451a20], 4, 4, 4);
  const oxhide = band4([0xdcc9a3, 0xead9b5, 0xf2e3c4], 5, 5, 5);
  const oxhideRim = band4([0xbfa77b, 0xcfb88c, 0xdec89e], 4, 4, 4);
  const brassStud = paint('metal', 0xebb94c);
  const bronzeRing = paint('metal', 0xb88635);
  const feltWhite = band4([0xe2e8f0, 0xf1f5f9, 0xf8fafc], 3, 3, 3);

  // Tall cloud-carved crossed-leg walnut drum stand (y = 0..58)
  g.box(12, 0, 14, 20, 6, 58, walnut);
  g.box(58, 0, 14, 66, 6, 58, walnut);
  g.box(14, 3, 33, 64, 7, 39, carvedWood);
  for (const fz of [24, 48]) {
    strand(g, [[16, 6, fz], [58, 52, fz]], walnut, 2.6);
    strand(g, [[62, 6, fz], [20, 52, fz]], walnut, 2.6);
    g.ellipsoid(cx, 28, fz, 5.5, 4.5, 2.8, carvedWood);
  }
  g.box(15, 46, 21, 22, 52, 51, carvedWood);
  g.box(56, 46, 21, 63, 52, 51, carvedWood);

  // Solid-core swelled barrel-shaped vermilion-lacquer drum shell (eliminates unseen sealed internal cavity triangles)
  const cy = 62;
  for (let z = 16; z <= 56; z++) {
    const u = (z - 16) / 40;
    const r = Math.round(20 + 5 * Math.sin(u * Math.PI));
    const isEndBand = z <= 20 || z >= 52;
    const isWaist = Math.abs(z - 36) <= 2;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        let mat = redLacquer;
        if (z === 16 || z === 56) {
          mat = d > r - 2.2 ? redLacquer : d < 6 ? oxhideRim : oxhide;
        } else if (isWaist) {
          mat = darkLacquer;
        } else if (isEndBand && d >= r - 1.5) {
          const ang = Math.atan2(dy, dx);
          const isTack = (z === 18 || z === 20 || z === 52 || z === 54) && Math.abs(Math.sin(ang * 12)) > 0.85;
          mat = isTack ? brassStud : redLacquer;
        }
        setCell(g, cx + dx, cy + dy, z, mat);
      }
    }
  }

  // Top bronze carry ring mount (y = 86..92, metal)
  g.box(cx - 3, 86, cz - 3, cx + 3, 89, cz + 3, bronzeRing);
  strand(g, [[cx - 4, 89, cz], [cx, 92, cz], [cx + 4, 89, cz]], brassStud, 1.1);

  // Pair of felt-padded wooden drum mallets resting across front X-cradle (z = 50..55, y = 26..32)
  strand(g, [[23, 28, 52], [53, 30, 51]], carvedWood, 1.4);
  g.ellipsoid(55, 30, 51, 3.2, 2.8, 2.8, feltWhite);
  strand(g, [[55, 25, 53], [25, 27, 54]], carvedWood, 1.4);
  g.ellipsoid(23, 27, 54, 3.2, 2.8, 2.8, feltWhite);

  return finish(id, g, ctx);
}

// 13. Purple-Bamboo Jade-Mounted Silk-Bound Long Flute on Plum-Branch Rosewood Upright Stand
function buildPurpleBambooLongFlute(id, ctx) {
  const g = grid(68, 118, 52, ARTISAN_INSTRUMENT_V3_VOXEL_M);
  const cz = 26;
  const rosewood = paint('timber', 0x471f28);
  const plumTrunk = paint('timber', 0x3b231c);
  const purpleBamboo = paint('timber', 0x59364f);
  const bambooNode = paint('timber', 0x7a4e6b);
  const blackSilk = paint('silk', 0x1c1b22);
  const whiteJade = paint('plaster', 0xf2f5ec);
  const blossomPink = paint('silk', 0xe0567b);
  const tasselRed = paint('silk', 0xc9242b);
  const brass = paint('metal', 0xd6a848);

  // Carved purple-sandalwood root pedestal & upright plum-branch flute stand (`紫檀梅枝立式插笛架`, y = 0..78)
  stampArtisanBase(g, 10, 12, 58, 40, rosewood, rosewood, brass);
  strand(
    g,
    [
      [25, 9, cz - 3],
      [22, 34, cz - 4],
      [28, 58, cz - 3],
      [36, 76, cz - 2],
    ],
    plumTrunk,
    2.6
  );
  // Lower & upper forked plum branches cradling the oblique bamboo flute + pink plum blossoms
  strand(g, [[23, 24, cz - 4], [24, 24, cz]], plumTrunk, 2.0);
  strand(g, [[35, 74, cz - 2], [38, 74, cz]], plumTrunk, 2.0);
  strand(g, [[25, 48, cz - 3], [16, 56, cz + 2]], plumTrunk, 1.4);
  for (const [bx, by, bz] of [[15, 57, cz + 3], [29, 62, cz - 5], [38, 77, cz - 3]]) {
    g.ellipsoid(bx, by, bz, 2.6, 2.6, 2.4, blossomPink);
  }

  // Slender mottled purple-bamboo long flute (`斜竖修长斑驳紫竹笛身`, rising from (18, 12, cz) to (48, 112, cz))
  const steps = 100;
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const fx = Math.round(18 + t * 30);
    const fy = Math.round(12 + t * 100);
    const isJadeEnd = s <= 6 || s >= 94;
    const isSilkBind = (s >= 14 && s <= 18) || (s >= 44 && s <= 48) || (s >= 76 && s <= 80);
    const isNode = s === 26 || s === 58 || s === 86;
    const r = isNode ? 4.2 : 3.5;
    let mat = purpleBamboo;
    if (isJadeEnd) mat = whiteJade;
    else if (isSilkBind) mat = blackSilk;
    else if (isNode) mat = bambooNode;

    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          // Hollow bore at top jade crown & 6 front finger holes + golden-ringed membrane hole (`吹膜孔`)
          if (s >= 97 && d < 1.8) continue;
          const isHole = dz >= 2 && [22, 30, 38, 52, 62, 70, 84].includes(s) && Math.abs(dx) <= 1;
          if (isHole) {
            setCell(g, fx + dx, fy, cz + dz - 1, blackSilk);
            continue;
          }
          const isMembraneRim = dz >= 3 && Math.abs(s - 70) === 2 && Math.abs(dx) <= 1;
          setCell(g, fx + dx, fy, cz + dz, isMembraneRim ? brass : mat);
        }
      }
    }
  }

  // Hanging vermilion decorative knot & twin flowing silk tassels (`垂挂朱红流苏中国结`) from upper-mid jade loop
  const kx = 46;
  const ky = 104;
  strand(g, [[kx, ky, cz], [kx + 5, ky - 6, cz + 2]], tasselRed, 1.1);
  // Diamond Chinese luck knot + twin hanging crimson silk fringes (`y = 70..98`)
  g.box(kx + 3, ky - 12, cz + 1, kx + 8, ky - 7, cz + 3, tasselRed);
  g.ellipsoid(kx + 5, ky - 13, cz + 2, 1.8, 1.8, 1.8, whiteJade);
  strand(g, [[kx + 4, ky - 14, cz + 2], [kx + 3, ky - 34, cz + 2]], tasselRed, 1.1);
  strand(g, [[kx + 6, ky - 14, cz + 2], [kx + 7, ky - 34, cz + 2]], tasselRed, 1.1);

  return finish(id, g, ctx);
}

// 14. Triple-Coiled Hammered-Brass Hunting Horn with Russet Leather Grip on Antler-Carved Oak Stand
function buildBrassCoiledHuntHorn(id, ctx) {
  const g = grid(78, 98, 56, ARTISAN_INSTRUMENT_V3_VOXEL_M);
  const cx = 38;
  const cz = 28;
  const darkOak = paint('timber', 0x422a1a);
  const antlerWood = paint('timber', 0x734e32);
  const velvet = paint('silk', 0x1e543b);
  const hammeredBrass = paint('metal', 0xdca842);
  const brightBrass = paint('metal', 0xf4c95d);
  const silverMouth = paint('metal', 0xdde5f0);
  const leatherGrip = paint('timber', 0x853524);
  const bellShadow = paint('silk', 0x4f171e);

  // Stag-antler carved oak upright horn stand (`橡木鹿角纹立式挂号架`, y = 0..72)
  stampArtisanBase(g, 10, 12, 66, 44, darkOak, velvet, hammeredBrass);
  g.box(cx - 4, 9, cz - 6, cx + 4, 62, cz - 2, darkOak);
  // Relief stag-antler arms cradling the triple-coiled brass loops (`y = 32..70`)
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx, 32, cz - 3],
        [cx + s * 16, 46, cz - 1],
        [cx + s * 19, 60, cz + 1],
      ],
      antlerWood,
      2.2
    );
    strand(g, [[cx + s * 14, 43, cz - 1], [cx + s * 22, 48, cz - 2]], antlerWood, 1.4);
  }

  // Three full smooth-coiled loops of hammered bright brass horn tubing (`三圈圆润盘绕锤目纹亮黄铜号管`, `metal`)!
  const coilPts = [];
  const totalSteps = 108;
  for (let s = 0; s <= totalSteps; s++) {
    const turns = (s / totalSteps) * 3.0;
    const th = Math.PI * 0.72 + turns * Math.PI * 2;
    const r = 19 + (s / totalSteps) * 2.5;
    const hz = cz - 2 + (s / totalSteps) * 8;
    coilPts.push([cx + Math.cos(th) * r, 57 + Math.sin(th) * r, hz]);
  }
  // Tapered tubing: slender leadpipe (`r=1.8`) expanding smoothly into heavy conical main bore (`r=3.2`)
  strand(g, coilPts.slice(0, 56), hammeredBrass, 2.0);
  strand(g, coilPts.slice(54), brightBrass, 2.8);

  // Cross-stitched russet-red leather handgrip wrapped around top carry arc (`缠绕防滑棕红真皮握把`, NOT metal!)
  const gripPts = [];
  for (let deg = 65; deg <= 115; deg += 5) {
    const th = (deg * Math.PI) / 180;
    gripPts.push([cx + Math.cos(th) * 20, 57 + Math.sin(th) * 20, cz + 2]);
  }
  strand(g, gripPts, leatherGrip, 3.5);

  // Tapered silvered leadpipe & mouthpiece projecting at upper-left (`x = 13..24, y = 72..88`, `metal`)
  strand(g, [coilPts[0], [18, 80, cz - 2], [14, 86, cz - 2]], silverMouth, 1.6);
  g.ellipsoid(13, 87, cz - 2, 2.4, 2.4, 2.4, silverMouth);

  // Wide flared brass horn bell (`宽阔外翻喇叭贝尔口`, sweeping down-right from last coil to `(65, 36, cz + 8)`)
  const bellAxis = [
    coilPts[coilPts.length - 1],
    [56, 44, cz + 6],
    [64, 34, cz + 8],
  ];
  strand(g, bellAxis, brightBrass, 4.0);
  for (let h = 0; h <= 10; h++) {
    const bx = 57 + h;
    const by = 42 - Math.round(h * 0.9);
    const bz = cz + 6 + Math.round(h * 0.2);
    const flareR = Math.round(4 + h * 0.85);
    for (let dy = -flareR; dy <= flareR; dy++) {
      for (let dz = -flareR; dz <= flareR; dz++) {
        const d = Math.hypot(dy, dz);
        if (d <= flareR) {
          if (h >= 7 && d < flareR - 2.2) continue;
          const m = h >= 5 && d < flareR - 2 ? bellShadow : brightBrass;
          setCell(g, bx, by + dy, bz + dz, m);
        }
      }
    }
  }

  return finish(id, g, ctx);
}

// 15. Abalone-Rosette Classical Six-String Guitar on A-Frame Hardwood Luthier Stand
function buildSixChordClassicalGuitar(id, ctx) {
  const g = grid(68, 128, 54, ARTISAN_INSTRUMENT_V3_VOXEL_M);
  const cx = 34;
  const walnut = paint('timber', 0x452b1a);
  const spruceGold = paint('timber', 0xe3b874);
  const rosewoodSide = paint('timber', 0x52251a);
  const mapleBind = paint('timber', 0xf5e6c8);
  const ebony = paint('timber', 0x201e24);
  const abaloneTeal = paint('glaze', 0x14b8a6);
  const abaloneViolet = paint('glaze', 0x8b5cf6);
  const giltPeg = paint('metal', 0xebb94c);
  const brassFret = paint('metal', 0xc99c42);
  const nylonString = paint('plaster', 0xf8fafc);

  // A-frame hardwood floor guitar stand with security neck latch (`A字带锁扣实木吉他立架`, y = 0..84)
  g.box(14, 0, 12, 20, 4, 42, walnut);
  g.box(48, 0, 12, 54, 4, 42, walnut);
  strand(g, [[17, 4, 22], [cx - 3, 52, 20]], walnut, 2.2);
  strand(g, [[51, 4, 22], [cx + 3, 52, 20]], walnut, 2.2);
  g.box(18, 11, 24, 24, 15, 38, walnut);
  g.box(44, 11, 24, 50, 15, 38, walnut);
  // Tall rear neck support spine & locking yoke at `y = 82`
  g.box(cx - 2, 48, 19, cx + 2, 84, 23, walnut);
  g.box(cx - 6, 81, 21, cx + 6, 84, 31, walnut);

  // Classic figure-8 Spanish classical guitar body (`y = 13..70, z = 23..33`)
  for (let y = 13; y <= 70; y++) {
    const t = (y - 13) / 57;
    // Lower bout (`t ~ 0.25, rx = 19`), waist (`t ~ 0.56, rx = 13`), upper bout (`t ~ 0.80, rx = 16`)
    const profile =
      t < 0.55
        ? Math.sin((t / 0.55) * Math.PI * 0.82 + 0.22) * 19
        : 13 + Math.sin(((t - 0.55) / 0.45) * Math.PI) * 3.5;
    const rx = Math.max(5, Math.round(profile));
    for (let dx = -rx; dx <= rx; dx++) {
      const ell = (dx * dx) / (rx * rx);
      if (ell > 1.0) continue;
      const onRim = Math.abs(dx) >= rx - 1 || y <= 14 || y >= 69;
      for (let z = 23; z <= 33; z++) {
        if (z > 24 && z < 32 && !onRim) continue; // hollow acoustic guitar box!
        if (z === 33) {
          setCell(g, cx + dx, y, 33, onRim ? mapleBind : spruceGold);
        } else if (z === 23) {
          setCell(g, cx + dx, y, 23, dx === 0 ? mapleBind : rosewoodSide);
        } else {
          setCell(g, cx + dx, y, z, rosewoodSide);
        }
      }
    }
  }

  // Hollowed soundhole ringed by iridescent abalone mother-of-pearl mosaic (`鲍鱼贝彩镶音孔圈`, center (cx, 49, 33))
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      const d = Math.hypot(dx, dy);
      if (d < 4.5) {
        g.clear(cx + dx, 49 + dy, 33);
        setCell(g, cx + dx, 49 + dy, 24, ebony);
      } else if (d <= 7.0) {
        const m = (dx + dy) % 2 === 0 ? abaloneTeal : abaloneViolet;
        setCell(g, cx + dx, 49 + dy, 33, m);
      }
    }
  }
  // Rosewood tie-block bridge & bone saddle (`y = 26..29`)
  g.box(cx - 8, 26, 34, cx + 8, 29, 35, rosewoodSide);
  g.box(cx - 6, 28, 35, cx + 6, 28, 35, mapleBind);

  // Mahogany neck, ebony fingerboard with brass fret wires (`y = 66..106`) & 6 taut strings!
  for (let y = 66; y <= 106; y++) {
    g.box(cx - 4, y, 29, cx + 4, y, 32, rosewoodSide);
    g.box(cx - 4, y, 33, cx + 4, y, 34, y >= 70 && y % 5 === 0 ? brassFret : ebony);
  }
  for (const sx of [cx - 3, cx - 2, cx - 1, cx + 1, cx + 2, cx + 3]) {
    g.box(sx, 29, 35, sx, 107, 35, nylonString);
  }

  // Slotted classical headstock (`y = 106..124`) & 6 gilded-brass tuning rollers (`六颗鎏金弦钮`, `metal`)
  g.box(cx - 5, 106, 28, cx + 5, 124, 33, rosewoodSide);
  g.clearBox(cx - 3, 109, 28, cx - 1, 120, 33);
  g.clearBox(cx + 1, 109, 28, cx + 3, 120, 33);
  for (const py of [110, 115, 120]) {
    g.box(cx - 8, py, 29, cx - 5, py + 1, 31, giltPeg);
    g.box(cx + 5, py, 29, cx + 8, py + 1, 31, giltPeg);
  }

  return finish(id, g, ctx);
}

// 16. Padauk-Rosewood Tone-Bar & Graduated Polished-Brass Resonator-Tube Upright Marimba Frame
function buildBrassBarMarimbaFrame(id, ctx) {
  const g = grid(98, 76, 58, ARTISAN_INSTRUMENT_V3_VOXEL_M);
  const walnutFrame = paint('timber', 0x452b1a);
  const padaukBar = paint('timber', 0x8f3424);
  const accidentalBar = paint('timber', 0x6b2218);
  const birchShaft = paint('timber', 0xd9be8c);
  const brassTube = paint('metal', 0xdca842);
  const brassBright = paint('metal', 0xf4c95d);
  const cordBlack = paint('silk', 0x24222b);
  const yarnBlue = paint('silk', 0x2563eb);
  const yarnCrimson = paint('silk', 0xdc2626);

  // Upright concert hardwood marimba frame with cross-stretcher (`带横撑实木立式琴架`, x=8..90, y=0..62)
  // Left bass end (`x=10..16, z=10..48`) vs Right treble end (`x=82..88, z=17..41`)
  g.box(8, 0, 8, 17, 5, 50, walnutFrame);
  g.box(81, 0, 15, 90, 5, 43, walnutFrame);
  g.box(11, 5, 11, 15, 62, 16, walnutFrame);
  g.box(11, 5, 42, 15, 62, 47, walnutFrame);
  g.box(83, 5, 17, 87, 62, 22, walnutFrame);
  g.box(83, 5, 36, 87, 62, 41, walnutFrame);
  // Lower horizontal & diagonal hardwood stretchers
  g.box(14, 12, 26, 84, 16, 32, walnutFrame);
  strand(g, [[15, 15, 29], [83, 46, 29]], walnutFrame, 2.0);
  // Trapezoidal front & rear hardwood tone-bar support rails (`y = 57..61`)
  strand(g, [[10, 59, 13], [88, 59, 19]], walnutFrame, 2.4);
  strand(g, [[10, 59, 45], [88, 59, 39]], walnutFrame, 2.4);

  // 11 graduated rosewood/padauk tone bars (`温润红木音条列` — timber!) + suspended polished brass resonator tubes (`metal`!)
  for (let i = 0; i < 11; i++) {
    const u = i / 10;
    const bx = Math.round(18 + i * 6.2);
    const z0 = Math.round(13 + u * 6);
    const z1 = Math.round(45 - u * 6);
    // Warm padauk-rosewood tone bar (`y = 61..63`) + cord suspension pins
    g.box(bx - 2, 61, z0, bx + 2, 63, z1, padaukBar);
    setCell(g, bx, 64, z0 + 2, cordBlack);
    setCell(g, bx, 64, z1 - 2, cordBlack);

    // Upper accidental sharp tone bar & rear resonator offset on chromatic steps
    if ([1, 2, 4, 5, 6, 8, 9].includes(i)) {
      g.box(bx + 1, 64, z0 - 1, bx + 4, 66, Math.round((z0 + z1) * 0.52), accidentalBar);
    }

    // Polished cylindrical brass resonator tube hanging vertically beneath each bar (`黄铜共鸣管阵`, `paint('metal')`)!
    const tubeBot = Math.round(16 + Math.pow(u, 0.85) * 26);
    const tubeR = i < 4 ? 2.4 : 2.0;
    lathe(g, bx, 29, [[tubeBot, tubeR], [60, tubeR]], i % 2 === 0 ? brassTube : brassBright);
  }
  // Brass resonator tie-strap bar anchoring all 11 tubes rigidly into the side uprights (`y = 43..45`)
  g.box(14, 43, 27, 84, 45, 31, brassTube);

  // Pair of yarn-wrapped birch marimba mallets (`双毛线琴槌`) resting diagonally across the rosewood keyboard (`y = 64..70`)
  strand(g, [[26, 64, 38], [52, 67, 24]], birchShaft, 1.2);
  g.ellipsoid(54, 68, 23, 3.2, 2.8, 3.2, yarnBlue);
  strand(g, [[66, 64, 35], [40, 67, 23]], birchShaft, 1.2);
  g.ellipsoid(38, 68, 22, 3.2, 2.8, 3.2, yarnCrimson);

  return finish(id, g, ctx);
}

/* ============================================================================
 * DISPATCH TABLE, MEASURED SPANS & PART-2 ENTRY UPGRADER
 * ========================================================================== */

const PART2_ARTISAN_BUILDERS = Object.freeze({
  c8_art_astral_brass_compass: buildAstralBrassCompass,
  c8_art_botanical_herbarium_tome: buildBotanicalHerbariumTome,
  c8_art_insect_amber_display_case: buildInsectAmberDisplayCase,
  c8_art_nautical_brass_sextant: buildNauticalBrassSextant,
  c8_art_vein_prospector_hammer: buildVeinProspectorHammer,
  c8_art_quill_crystal_inkstand: buildQuillCrystalInkstand,
  c8_art_sealing_wax_stamp_kit: buildSealingWaxStampKit,
  c8_art_ancient_coin_collector_tray: buildAncientCoinCollectorTray,
  c8_art_bellows_reed_accordion: buildBellowsReedAccordion,
  c8_art_carved_wood_frame_harp: buildCarvedWoodFrameHarp,
  c8_art_pearwood_bentneck_lute: buildPearwoodBentneckLute,
  c8_art_oxhide_double_headed_drum: buildOxhideDoubleHeadedDrum,
  c8_art_purple_bamboo_long_flute: buildPurpleBambooLongFlute,
  c8_art_brass_coiled_hunt_horn: buildBrassCoiledHuntHorn,
  c8_art_six_chord_classical_guitar: buildSixChordClassicalGuitar,
  c8_art_brass_bar_marimba_frame: buildBrassBarMarimbaFrame,
});

export const PART2_ARTISAN_MEASURED_SPANS = Object.freeze({
  c8_art_astral_brass_compass: [49, 62, 46],
  c8_art_botanical_herbarium_tome: [71, 37, 43],
  c8_art_insect_amber_display_case: [67, 60, 45],
  c8_art_nautical_brass_sextant: [61, 72, 35],
  c8_art_vein_prospector_hammer: [72, 57, 45],
  c8_art_quill_crystal_inkstand: [64, 86, 39],
  c8_art_sealing_wax_stamp_kit: [67, 55, 45],
  c8_art_ancient_coin_collector_tray: [69, 45, 53],
  c8_art_bellows_reed_accordion: [69, 70, 33],
  c8_art_carved_wood_frame_harp: [61, 132, 26],
  c8_art_pearwood_bentneck_lute: [49, 119, 39],
  c8_art_oxhide_double_headed_drum: [55, 94, 45],
  c8_art_purple_bamboo_long_flute: [49, 113, 29],
  c8_art_brass_coiled_hunt_horn: [59, 90, 38],
  c8_art_six_chord_classical_guitar: [41, 125, 31],
  c8_art_brass_bar_marimba_frame: [83, 71, 43],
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

function buildUpgradedArtisanSockets(entry, bounds) {
  const frontZ = bounds.max.z;
  const centerY = Math.round(bounds.max.y * 0.5 * 10000) / 10000;
  const isInstrument = entry.category === 'weapon_tool';

  return Object.freeze([
    Object.freeze({
      id: `${entry.id}_sock_appraisal_pedestal`,
      socketRole: 'relic_appraisal_pedestal',
      entityId: entry.id,
      floorId: 0,
      actionId: 'appraise_artisan_masterwork',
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
      id: `${entry.id}_sock_pickup_or_perform`,
      socketRole: isInstrument ? 'instrument_grip_perform' : 'relic_inspect_or_equip',
      entityId: entry.id,
      floorId: 0,
      actionId: isInstrument ? 'perform_artisan_instrument' : 'inspect_or_trade_masterwork',
      approachLocal: makeSocketTransform(
        'artisan_pickup_approach',
        { x: 0, y: 0, z: frontZ + 0.55 },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        isInstrument ? 'instrument_grip_perform' : 'relic_inspect_or_equip',
        { x: 0, y: centerY, z: 0 },
        0
      ),
      exitLocal: makeSocketTransform(
        'artisan_pickup_exit',
        { x: 0.35, y: 0, z: frontZ + 0.65 },
        0
      ),
      actorAnchor:
        isInstrument && entry.instrumentPlayMeta
          ? entry.instrumentPlayMeta.gripSocket === 'grip.L'
            ? 'hand.L'
            : 'hand.R'
          : 'hand.R',
      approachRadius: 0.85,
      facingTolerance: 0.6,
      alignDuration: 0.18,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);
}

function makeInstrumentGripSocket(socketId, parentBoneId, px, py, pz, rxDeg = 0, ryDeg = 0, rzDeg = 0) {
  const hx = (rxDeg * Math.PI) / 360;
  const hy = (ryDeg * Math.PI) / 360;
  const hz = (rzDeg * Math.PI) / 360;
  const cx = Math.cos(hx);
  const sx = Math.sin(hx);
  const cy = Math.cos(hy);
  const sy = Math.sin(hy);
  const cz = Math.cos(hz);
  const sz = Math.sin(hz);
  let qx = sx * cy * cz - cx * sy * sz;
  let qy = cx * sy * cz + sx * cy * sz;
  let qz = cx * cy * sz - sx * sy * cz;
  let qw = cx * cy * cz + sx * sy * sz;
  const len = Math.hypot(qx, qy, qz, qw) || 1;
  qx = +(qx / len).toFixed(6);
  qy = +(qy / len).toFixed(6);
  qz = +(qz / len).toFixed(6);
  qw = +(qw / len).toFixed(6);

  const x2 = qx + qx;
  const y2 = qy + qy;
  const z2 = qz + qz;
  const xx = qx * x2;
  const xy = qx * y2;
  const xz = qx * z2;
  const yy = qy * y2;
  const yz = qy * z2;
  const zz = qz * z2;
  const wx = qw * x2;
  const wy = qw * y2;
  const wz = qw * z2;

  const position = Object.freeze({ x: +px.toFixed(4), y: +py.toFixed(4), z: +pz.toFixed(4) });
  const rotation = Object.freeze({ x: qx, y: qy, z: qz, w: qw });
  const localMatrix = Object.freeze([
    +(1 - (yy + zz)).toFixed(6),
    +(xy + wz).toFixed(6),
    +(xz - wy).toFixed(6),
    0,
    +(xy - wz).toFixed(6),
    +(1 - (xx + zz)).toFixed(6),
    +(yz + wx).toFixed(6),
    0,
    +(xz + wy).toFixed(6),
    +(yz - wx).toFixed(6),
    +(1 - (xx + yy)).toFixed(6),
    0,
    position.x,
    position.y,
    position.z,
    1,
  ]);

  return Object.freeze({
    socketId,
    parentBoneId,
    position,
    rotation,
    scale: UNIT_SCALE,
    inheritScale: false,
    localMatrix,
  });
}

// All 24 grip coordinates are verified strictly inside each instrument's physical body/tube/frame bounds
const PART2_INSTRUMENT_GRIP_SPECS = Object.freeze({
  c8_art_bellows_reed_accordion: Object.freeze([
    makeInstrumentGripSocket('grip.R', 'hand.R', 0.21, 0.32, 0.06, 0, -15, 0),
    makeInstrumentGripSocket('grip.L', 'hand.L', -0.21, 0.32, 0.02, 0, 15, 0),
    makeInstrumentGripSocket('back.high', 'spine_upper', 0.0, 0.30, -0.09, 0, 180, 0),
  ]),
  c8_art_brass_bar_marimba_frame: Object.freeze([
    makeInstrumentGripSocket('grip.R', 'hand.R', 0.14, 0.48, 0.06, -12, 0, 0),
    makeInstrumentGripSocket('grip.L', 'hand.L', -0.14, 0.48, 0.06, -12, 0, 0),
    makeInstrumentGripSocket('back.high', 'spine_upper', 0.0, 0.34, -0.10, 0, 180, 0),
  ]),
  c8_art_brass_coiled_hunt_horn: Object.freeze([
    makeInstrumentGripSocket('grip.R', 'hand.R', 0.0, 0.60, 0.02, 15, 0, 0),
    makeInstrumentGripSocket('grip.L', 'hand.L', -0.12, 0.38, 0.02, 10, 0, 0),
    makeInstrumentGripSocket('back.high', 'spine_upper', 0.02, 0.44, -0.06, 0, 180, -20),
  ]),
  c8_art_carved_wood_frame_harp: Object.freeze([
    makeInstrumentGripSocket('grip.R', 'hand.R', 0.08, 0.56, 0.03, 0, -20, 0),
    makeInstrumentGripSocket('grip.L', 'hand.L', -0.06, 0.60, -0.03, 0, 20, 0),
    makeInstrumentGripSocket('back.high', 'spine_upper', 0.10, 0.50, -0.05, 0, 90, -15),
  ]),
  c8_art_oxhide_double_headed_drum: Object.freeze([
    makeInstrumentGripSocket('grip.R', 'hand.R', 0.12, 0.48, 0.12, -20, 0, 0),
    makeInstrumentGripSocket('grip.L', 'hand.L', -0.12, 0.48, 0.12, -20, 0, 0),
    makeInstrumentGripSocket('back.high', 'spine_upper', 0.0, 0.48, -0.12, 0, 180, 0),
  ]),
  c8_art_pearwood_bentneck_lute: Object.freeze([
    makeInstrumentGripSocket('grip.L', 'hand.L', 0.0, 0.66, 0.06, 0, 0, -55),
    makeInstrumentGripSocket('grip.R', 'hand.R', 0.04, 0.34, 0.08, 0, 0, -55),
    makeInstrumentGripSocket('back.high', 'spine_upper', 0.0, 0.42, -0.08, 0, 180, -25),
  ]),
  c8_art_purple_bamboo_long_flute: Object.freeze([
    makeInstrumentGripSocket('grip.R', 'hand.R', -0.04, 0.36, 0.01, 0, 0, 72),
    makeInstrumentGripSocket('grip.L', 'hand.L', 0.05, 0.62, 0.01, 0, 0, 72),
    makeInstrumentGripSocket('back.high', 'spine_upper', 0.0, 0.48, -0.03, 0, 180, -22),
  ]),
  c8_art_six_chord_classical_guitar: Object.freeze([
    makeInstrumentGripSocket('grip.L', 'hand.L', 0.0, 0.68, 0.04, 0, 0, -58),
    makeInstrumentGripSocket('grip.R', 'hand.R', 0.03, 0.38, 0.05, 0, 0, -58),
    makeInstrumentGripSocket('back.high', 'spine_upper', 0.0, 0.42, -0.06, 0, 180, -24),
  ]),
});

function buildInstrumentAttachmentProfile(entry, bounds, gripSockets) {
  const [primaryGrip, secondaryGrip, stowGrip] = gripSockets;
  const clearanceShapes = Object.freeze([
    Object.freeze({
      id: `${entry.id}_col_display_body`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: entry.id,
      floorId: 0,
      revision: 1,
      tag: 'artisan_instrument_volume',
      bounds,
    }),
  ]);
  return Object.freeze({
    primarySocket: primaryGrip.socketId,
    primaryGrip,
    secondarySocket: secondaryGrip.socketId,
    secondaryGrip,
    stowSocket: stowGrip.socketId,
    stowGrip,
    inheritScale: false,
    clearanceShapes,
    exclusiveChannels: Object.freeze(['HAND_R', 'HAND_L', 'BACK_CENTER']),
    gripSockets,
  });
}

let _artisanPart2ScopeSeq = 0;

export function buildArtisanPart2V3(id, ctx = {}) {
  const fn = PART2_ARTISAN_BUILDERS[id];
  if (!fn) {
    throw new Error(`Unknown Artisan Part 2 V3 asset id: ${id}`);
  }
  return fn(id, ctx);
}

export function upgradeArtisanPart2Entry(entry) {
  if (!PART2_ARTISAN_BUILDERS[entry.id]) {
    return entry;
  }

  const isInstrument = PART2_INSTRUMENT_SET.has(entry.id);
  const vs = isInstrument
    ? ARTISAN_INSTRUMENT_V3_VOXEL_M
    : ARTISAN_CURIO_V3_VOXEL_M;
  const span = PART2_ARTISAN_MEASURED_SPANS[entry.id] || [60, 80, 40];
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  const bounds = Object.freeze({
    min: Object.freeze({ x: -w / 2, y: 0, z: -d / 2 }),
    max: Object.freeze({ x: w / 2, y: h, z: d / 2 }),
  });

  const gripSockets = isInstrument ? PART2_INSTRUMENT_GRIP_SPECS[entry.id] : undefined;
  const attachmentProfile =
    isInstrument && gripSockets
      ? buildInstrumentAttachmentProfile(entry, bounds, gripSockets)
      : undefined;

  return upgrade(entry, buildArtisanPart2V3, vs, span, {
    interactionSockets: buildUpgradedArtisanSockets(entry, bounds),
    ...(gripSockets ? { gripSockets } : {}),
    ...(attachmentProfile ? { attachmentProfile } : {}),
    buildVisual(ctx = {}) {
      if (ctx.contractBudget) return entry.buildVisual(ctx);
      const handle = buildArtisanPart2V3(entry.id, ctx);
      const obj = handle.object3D;
      obj.isGroup = true;
      obj.category = entry.category;
      obj.domain = entry.domain;
      obj.artisanMasterworkMeta = entry.artisanMasterworkMeta;
      obj.instrumentPlayMeta = entry.instrumentPlayMeta || null;
      obj.userData = {
        ...obj.userData,
        assetId: entry.id,
        hasBakedAO: true,
        artisanMasterworkMeta: entry.artisanMasterworkMeta,
        instrumentPlayMeta: entry.instrumentPlayMeta || null,
      };

      if (ctx.scope) {
        _artisanPart2ScopeSeq += 1;
        const handleId = `v3_p2_${entry.id}_${_artisanPart2ScopeSeq}`;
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
