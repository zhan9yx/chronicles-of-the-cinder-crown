/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 04 (Carbon-01):
 * Part 1/2 (16 entries) of `pack_c8_artisan_crafts_music_and_alchemy`:
 *  - 8 Fine Ceramics, Brocade, Horology & Cloisonne Masterworks (`c8_art_*`, Group 1)
 *  - 8 Secret Alchemical Elixirs, Enchanted Lanterns & Censer Vessels (`c8_art_*`, Group 3)
 * Authored at ultra-fine 0.0055m micro-voxel pitch (`<= 0.008m`, longest edge `<= 0.65m <= 0.90m`).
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

export const ARTISAN_V3_VOXEL_M = 0.0055;

export const PART1_ARTISAN_IDS = Object.freeze([
  'c8_art_celadon_twin_lug_vase',
  'c8_art_goldthread_brocade_rug',
  'c8_art_brass_chime_music_box',
  'c8_art_openwork_pocket_watch',
  'c8_art_stained_glaze_goblet',
  'c8_art_carved_wood_vanity_box',
  'c8_art_filigree_enamel_platter',
  'c8_art_muttonfat_porcelain_pot',
  'c8_art_aurora_mending_elixir',
  'c8_art_clarity_mana_draught',
  'c8_art_nightvision_cateye_tonic',
  'c8_art_frostward_warming_cordial',
  'c8_art_enchanted_storm_lantern',
  'c8_art_firefly_wicker_lantern',
  'c8_art_purifying_crystal_pitcher',
  'c8_art_pestward_incense_casket',
]);

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function setPainted(g, x, y, z, mat, key = 1) {
  g.set(x, y, z, typeof mat === 'function' ? mat(x, y, z) : mat, key);
}

function paintCeramicGlaze(hex, crackle = false) {
  const deep = shiftHex(hex, -26);
  const dark = shiftHex(hex, -12);
  const bright = shiftHex(hex, 18);
  const spec = shiftHex(hex, 34);
  return (x, y, z) => {
    if (crackle && ((x * 3 + y * 5 + z * 2) % 19 === 0 || (x * 5 - y * 3 + z * 4) % 23 === 0)) {
      return deep;
    }
    const band = Math.floor(y / 6);
    const sheen = (Math.floor((x - z) / 5) + band) % 5;
    if (sheen === 0) return dark;
    if (sheen === 4) return y % 4 === 0 ? spec : bright;
    return hex;
  };
}

function paintCrystalLiquid(hex) {
  const shade = shiftHex(hex, -22);
  const glow = shiftHex(hex, 26);
  return (x, y, z) => {
    const f = (Math.floor(x / 5) + Math.floor(z / 5) + Math.floor(y / 6)) % 4;
    return f === 0 ? shade : f === 3 ? glow : hex;
  };
}

function stampOctVessel(g, cx, cz, rows) {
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
          setPainted(g, cx + dx, y, cz + dz, mat, key);
        }
      }
    }
  }
}

function stampCarvedStand(g, x0, z0, x1, z1, woodMat, velvetMat, trimMat) {
  // 4 corner cabriole scroll feet (y = 0..4) + molded waist apron & velvet pad (y = 4..8)
  for (const fx of [x0, x1 - 3]) {
    for (const fz of [z0, z1 - 3]) {
      g.box(fx, 0, fz, fx + 3, 4, fz + 3, woodMat);
    }
  }
  g.box(x0 + 1, 3, z0 + 1, x1 - 1, 5, z1 - 1, woodMat);
  g.box(x0, 5, z0, x1, 7, z1, woodMat);
  g.box(x0 + 2, 7, z0 + 2, x1 - 2, 8, z1 - 2, velvetMat);
  for (const cx of [x0, x1]) {
    for (const cz of [z0, z1]) {
      g.box(cx, 5, cz, cx, 7, cz, trimMat);
    }
  }
  const mx = Math.floor((x0 + x1) / 2);
  g.box(mx - 4, 4, z1, mx + 4, 6, z1, trimMat);
}

/* ============================================================================
 * GROUP 1: 8 FINE CERAMICS, BROCADE, HOROLOGY & CLOISONNE MASTERWORKS
 * ========================================================================== */

// 1. Celadon Crackle-Glaze Twin-Lug Vase with Plum & Magnolia Branch
function buildCeladonTwinLugVase(id, ctx) {
  const g = grid(60, 96, 58, ARTISAN_V3_VOXEL_M);
  const cx = 30;
  const cz = 29;
  const rosewood = paint('timber', 0x54281e);
  const silk = paint('silk', 0x7c1f28);
  const brass = paint('metal', 0xc99b42);
  const gilt = paint('metal', 0xf0c862);
  const celadon = paintCeramicGlaze(0x7eb3a4, true);
  const celadonDeep = paintCeramicGlaze(0x56877a, true);
  const celadonRim = paintCeramicGlaze(0xddebe5, false);
  const twig = paint('timber', 0x452c1e);
  const petalWhite = paint('feather', 0xfaf5e8);
  const plumPink = paint('feather', 0xe05a7a);

  // Carved circular rosewood stand with 5 scroll legs & open waist ring (y = 0..10)
  stampOctVessel(g, cx, cz, [
    [0, 1, 18, 12, rosewood],
    [5, 8, 19, 0, rosewood],
    [9, 10, 16, 0, silk],
  ]);
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2 + Math.PI / 4;
    const lx = Math.round(cx + Math.cos(a) * 15);
    const lz = Math.round(cz + Math.sin(a) * 15);
    g.box(lx - 2, 0, lz - 2, lx + 2, 6, lz + 2, rosewood);
    g.box(lx - 1, 6, lz - 1, lx + 1, 7, lz + 1, brass);
  }

  // Pear-bellied Song celadon crackle vase with hollowed mouth (y = 11..68)
  stampOctVessel(g, cx, cz, [
    [11, 14, 12, 0, celadonDeep],
    [15, 18, 11, 0, celadon],
    [19, 25, 16, 0, celadon],
    [26, 35, 19, 0, celadon],
    [36, 42, 16, 0, celadon],
    [43, 48, 11, 0, celadonDeep],
    [49, 57, 8, 4, celadon],
    [58, 63, 9, 5, celadon],
    [64, 67, 12, 7, celadonRim],
  ]);

  // Symmetric tubular celadon twin lug ears (`双贯耳`) & hanging gold rings on X flanks
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 8, 61, cz],
        [cx + s * 15, 59, cz],
        [cx + s * 15, 49, cz],
        [cx + s * 10, 46, cz],
      ],
      celadonDeep,
      1.8
    );
    g.box(cx + s * 14, 52, cz - 3, cx + s * 16, 58, cz + 3, celadonRim);
    strand(
      g,
      [
        [cx + s * 15, 48, cz - 2],
        [cx + s * 18, 43, cz],
        [cx + s * 15, 48, cz + 2],
      ],
      gilt,
      1.1
    );
  }

  // Sculpted plum & ivory magnolia branch rising from inside vase throat (y = 50..92)
  strand(g, [[cx, 48, cz], [cx + 2, 68, cz + 1], [cx + 11, 80, cz + 4], [cx + 19, 90, cz + 6]], twig, 1.5);
  strand(g, [[cx + 4, 71, cz + 1], [cx - 8, 82, cz - 4], [cx - 14, 88, cz - 6]], twig, 1.2);
  strand(g, [[cx + 2, 69, cz + 1], [cx + 3, 75, cz - 4]], twig, 1.1);
  for (const [bx, by, bz, col, r] of [
    [cx + 12, 82, cz + 5, petalWhite, 3.4],
    [cx + 19, 91, cz + 6, plumPink, 2.8],
    [cx - 9, 83, cz - 4, plumPink, 3.2],
    [cx - 14, 89, cz - 6, petalWhite, 2.6],
    [cx + 3, 75, cz - 4, plumPink, 2.5],
  ]) {
    g.ellipsoid(bx, by, bz, r, r, r, col);
    g.set(bx, by + 1, bz, 0xfacc15, 'emissive_lamp');
  }

  return finish(id, g, ctx);
}

// 2. Gold-Thread Star-Medallion Brocade Display Rug on Low Wood Trestle
function buildGoldthreadBrocadeRug(id, ctx) {
  const g = grid(110, 46, 82, ARTISAN_V3_VOXEL_M);
  const walnut = paint('timber', 0x4d311e);
  const mahogany = paint('timber', 0x6e3222);
  const crimson = paint('silk', 0x99232c);
  const indigo = paint('silk', 0x203c6e);
  const emerald = paint('silk', 0x286e58);
  const ivory = paint('silk', 0xe8dec8);
  const gold = paint('metal', 0xe6b94c);
  const brass = paint('metal', 0xb88a36);

  // Low carved walnut display trestle cradle under rolled head & mid-span (y = 0..12)
  for (const tz of [14, 66]) {
    g.box(10, 0, tz, 92, 4, tz + 4, walnut);
    g.box(14, 4, tz, 34, 11, tz + 4, mahogany);
  }
  g.box(14, 2, 14, 90, 5, 68, walnut);

  // Rolled thick brocade scroll cylinder at West end (x = 12..34, y = 10..40, z = 10..72)
  const rcx = 23;
  const rcy = 25;
  for (let z = 10; z <= 72; z++) {
    for (let dx = -12; dx <= 12; dx++) {
      for (let dy = -12; dy <= 12; dy++) {
        const dist = Math.hypot(dx, dy);
        if (dist <= 12) {
          // Spiral brocade end-grain layers visible on scroll ends!
          const ang = Math.atan2(dy, dx);
          const spiral = Math.floor((dist + (ang + Math.PI) * 1.4) * 0.9) % 3;
          const m = z === 10 || z === 72
            ? (spiral === 0 ? crimson : spiral === 1 ? gold : indigo)
            : (Math.abs(z - 41) > 25 ? indigo : Math.abs(z - 41) > 22 ? gold : crimson);
          setPainted(g, rcx + dx, rcy + dy, z, m);
        }
      }
    }
  }
  // Turned mahogany & gilt scroll-rod finials projecting at z = 5..9 & z = 73..77
  for (const [z0, z1] of [[5, 9], [73, 77]]) {
    g.box(rcx - 3, rcy - 3, z0, rcx + 3, rcy + 3, z1, gold);
  }

  // Unfurled sloping thick brocade carpet drape flowing from scroll bottom (x=24..98, z=10..72)
  for (let x = 24; x <= 98; x++) {
    const t = (x - 24) / 74;
    const yBase = Math.round(14 * (1 - t) * (1 - t) + 5);
    for (let z = 10; z <= 72; z++) {
      const bx = x - 62;
      const bz = z - 41;
      const edgeD = Math.min(x - 24, 98 - x, z - 10, 72 - z);
      const starD = Math.max(Math.abs(bx), Math.abs(bz));
      const diagD = (Math.abs(bx) + Math.abs(bz)) * 0.7;
      const octStar = Math.min(starD, diagD);
      let mat = crimson;
      if (edgeD <= 3) mat = indigo;
      else if (edgeD <= 6) mat = (x + z) % 4 < 2 ? gold : indigo;
      else if (octStar <= 5) mat = gold;
      else if (octStar <= 11) mat = indigo;
      else if (octStar <= 15) mat = emerald;
      else if (Math.abs(octStar - 19) <= 1.8) mat = ivory;
      g.box(x, Math.max(5, yBase - 2), z, x, yBase, z, mat);
    }
  }
  // Support plinth blocks under front carpet edge + twisted golden silk fringe tassels (x=99..105)
  g.box(88, 0, 14, 98, 5, 68, walnut);
  for (let z = 12; z <= 70; z += 4) {
    strand(g, [[98, 5, z], [103, 2, z], [105, 1, z]], z % 8 === 0 ? brass : gold, 0.9);
  }

  return finish(id, g, ctx);
}

// 3. Brass-Comb Mechanical Chime Music Box with Spinning Dancer
function buildBrassChimeMusicBox(id, ctx) {
  const g = grid(72, 64, 62, ARTISAN_V3_VOXEL_M);
  const walnut = paint('timber', 0x52331f);
  const burl = paint('timber', 0x875634);
  const velvet = paint('silk', 0x821d29);
  const cobalt = paint('silk', 0x1f3d6e);
  const brass = paint('metal', 0xc4953d);
  const gilt = paint('metal', 0xf2c85c);
  const steel = paint('metal', 0xcbd5e1);
  const copper = paint('metal', 0xb36239);
  const porcelain = paintCeramicGlaze(0xf5efe6, false);

  // Lion-paw corner feet & walnut-burl music casket body (x=8..58, z=14..52, y=0..25)
  stampCarvedStand(g, 8, 14, 58, 52, walnut, velvet, brass);
  g.box(9, 8, 15, 57, 25, 51, burl);
  for (const [qx, qz] of [[8, 14], [57, 14], [8, 51], [57, 51]]) {
    g.box(qx, 7, qz, qx + 1, 26, qz + 1, gilt);
  }
  g.clearBox(13, 13, 19, 53, 26, 47);
  g.box(13, 12, 19, 53, 13, 47, velvet);

  // Tuned steel music comb (14 graduated tines along z=35..45) & pinned rotating brass chime cylinder (z=24..31)
  g.box(16, 14, 38, 39, 17, 45, steel);
  for (let tx = 17; tx <= 38; tx += 2) {
    const tineLen = 5 + Math.floor((tx - 17) / 5);
    g.box(tx, 16, 38 - tineLen, tx, 17, 38, steel);
  }
  // Horizontal brass chime drum with helical plucking pins
  for (let x = 16; x <= 39; x++) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dz = -4; dz <= 4; dz++) {
        if (dy * dy + dz * dz <= 16) {
          const isPin = (x * 5 + dy * 7 + dz * 3) % 13 === 0 && dy > 0;
          setPainted(g, x, 18 + dy, 26 + dz, isPin ? gilt : brass);
        }
      }
    }
  }
  g.box(14, 15, 24, 16, 21, 28, copper);
  g.box(39, 15, 24, 41, 21, 28, copper);

  // Miniature spinning porcelain-and-gilt ballerina figurine on right velvet stage (x=46, z=33, y=14..36)
  lathe(g, 46, 33, [[14, 5], [16, 5], [18, 2], [23, 1.5], [26, 5], [28, 2], [33, 1.5], [36, 2.2]], porcelain);
  lathe(g, 46, 33, [[25, 5.5], [27, 4]], cobalt);
  strand(g, [[46, 31, 33], [43, 35, 30]], porcelain, 0.9);
  strand(g, [[46, 31, 33], [49, 35, 36]], porcelain, 0.9);

  // Exterior brass butterfly winding key on +X flank (x=58..67, y=13..22, z=32)
  g.box(58, 16, 31, 64, 18, 33, brass);
  g.box(64, 12, 31, 67, 22, 33, gilt);
  g.clearBox(65, 14, 31, 66, 15, 33);
  g.clearBox(65, 19, 31, 66, 20, 33);

  // Hinged walnut lid propped open at ~75 deg (z=8..17, y=25..60) with brass stay rod & gold lyre inlay
  for (let h = 0; h <= 34; h++) {
    const lz = 15 - Math.floor(h * 0.2);
    g.box(9, 25 + h, lz - 2, 57, 25 + h, lz, burl);
    if (h >= 4 && h <= 30) {
      g.box(13, 25 + h, lz + 1, 53, 25 + h, lz + 1, velvet);
    }
  }
  lathe(g, 33, 13, [[38, 6], [43, 7], [48, 5]], gilt);
  strand(g, [[54, 24, 32], [54, 42, 14]], brass, 1.0);

  return finish(id, g, ctx);
}

// 4. Openwork Skeletonized Astral Pocket Watch on Rosewood Velvet Easel
function buildOpenworkPocketWatch(id, ctx) {
  const g = grid(58, 64, 50, ARTISAN_V3_VOXEL_M);
  const cx = 31;
  const ebony = paint('timber', 0x292224);
  const rosewood = paint('timber', 0x5e2c22);
  const velvet = paint('silk', 0x7d1c28);
  const gold = paint('metal', 0xebb949);
  const brass = paint('metal', 0xbd8d38);
  const copper = paint('metal', 0xb8663a);
  const silver = paint('metal', 0xd5dfe8);
  const blueSteel = paint('metal', 0x1e3f7a);
  const dialIvory = paintCeramicGlaze(0xf5efe2, false);
  const nightLapis = paint('glaze', 0x172554);

  // Rosewood & crimson-velvet horology display stand (y = 0..42)
  stampCarvedStand(g, 6, 6, 51, 43, ebony, velvet, brass);
  g.box(18, 8, 12, 43, 42, 18, rosewood);
  g.box(20, 8, 18, 41, 38, 21, velvet);
  g.box(20, 8, 21, 41, 12, 27, rosewood);

  // Tilted double-hunter gold pocket watch body (center (31, 28, 24), r = 14 -> realistic ~15cm display piece)
  for (let dy = -14; dy <= 14; dy++) {
    const zOff = Math.round(-dy * 0.18);
    for (let dx = -14; dx <= 14; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 14.2) {
        const pz = 24 + zOff;
        // Chased gold outer case back & bezel
        g.box(cx + dx, 28 + dy, pz - 3, cx + dx, 28 + dy, pz, gold);
        if (d <= 12.2) {
          // Ivory chapter ring (9.5..12.2) vs skeletonized dark moonphase & gear cavity (<9.5)
          const faceMat = d >= 9.2 ? dialIvory : dy > 2 ? nightLapis : ebony;
          setPainted(g, cx + dx, 28 + dy, pz + 1, faceMat);
        }
      }
    }
  }
  // Open hinged front gold cover swung to the left (x = 8..18, y = 18..38, z = 23..31)
  g.box(16, 25, 22, 18, 31, 25, brass);
  for (let dy = -10; dy <= 10; dy++) {
    for (let s = 0; s <= 9; s++) {
      if (Math.hypot(s - 4.5, dy * 0.5) <= 5.2) {
        const lidZ = 24 + Math.round(s * 0.7);
        const lidMat = s % 3 === 0 ? brass : gold;
        g.box(17 - s, 28 + dy, lidZ - 1, 17 - s, 28 + dy, lidZ, lidMat);
      }
    }
  }

  // Exposed meshing brass escapement gears, ruby jewel pivot, golden moonphase & blued-steel hands
  g.ellipsoid(cx - 3, 25, 26, 4.2, 4.2, 1.2, brass);
  g.ellipsoid(cx + 4, 27, 26, 3.6, 3.6, 1.2, copper);
  g.ellipsoid(cx, 33, 25, 2.5, 2.5, 1.2, 0xfef08a, 'emissive_lamp');
  g.set(cx, 28, 27, 0xe11d48, 'emissive_lamp');
  strand(g, [[cx, 28, 27], [cx - 5, 34, 26]], blueSteel, 0.8);
  strand(g, [[cx, 28, 27], [cx + 7, 31, 26]], blueSteel, 0.8);

  // Top knurled winding crown, pendant neck & circular bow ring (y = 42..58)
  g.box(cx - 2, 42, 20, cx + 2, 48, 23, gold);
  const bowPts = [];
  for (let deg = 0; deg <= 360; deg += 24) {
    const th = (deg * Math.PI) / 180;
    bowPts.push([cx + 5 * Math.cos(th), 52 + 5 * Math.sin(th), 21]);
  }
  strand(g, bowPts, gold, 1.0);

  // Coiled golden curb watch-chain & silver T-bar fob draped onto front velvet cushion (z = 26..39)
  strand(
    g,
    [
      [cx + 4, 49, 22],
      [44, 32, 24],
      [45, 10, 28],
      [38, 9, 36],
      [22, 9, 37],
      [14, 9, 31],
    ],
    gold,
    1.2
  );
  g.box(11, 9, 29, 17, 10, 31, silver);

  return finish(id, g, ctx);
}

// 5. Stained-Glaze Silver-Filigree High-Stem Ceremonial Goblet on Silver Salver
function buildStainedGlazeGoblet(id, ctx) {
  const g = grid(58, 68, 58, ARTISAN_V3_VOXEL_M);
  const cx = 29;
  const cz = 29;
  const silver = paint('metal', 0xd4dde8);
  const silverDark = paint('metal', 0x8a96a6);
  const gilt = paint('metal', 0xebc25b);
  const cobalt = paintCrystalLiquid(0x1d4ed8);
  const emerald = paintCrystalLiquid(0x059669);
  const ruby = paintCrystalLiquid(0xbe123c);
  const topaz = paintCrystalLiquid(0xd97706);
  const amberWine = paintCrystalLiquid(0xf59e0b);

  // Chased octofoil silver presentation salver tray (y = 0..6, r = 25)
  stampOctVessel(g, cx, cz, [
    [0, 1, 20, 0, silverDark],
    [2, 3, 24, 0, silver],
    [4, 5, 26, 22, gilt],
  ]);
  // Small cluster of purple ceremonial grapes & silver tasting spoon on the salver rim
  for (const [gx, gz] of [[15, 36], [17, 38], [14, 39], [16, 36]]) {
    g.ellipsoid(gx, 5, gz, 2, 1.8, 2, ruby);
  }
  strand(g, [[38, 4, 17], [44, 5, 37]], silver, 0.9);

  // Flared silver-filigree goblet foot & twisted silver-and-gold rope stem (y = 4..34)
  lathe(g, cx, cz, [[4, 12], [7, 10], [10, 5], [14, 3], [21, 5.5], [24, 3], [32, 3.5], [35, 7]], silver);
  lathe(g, cx, cz, [[20, 6], [22, 6]], topaz, 'emissive_lamp');
  for (let y = 10; y <= 33; y++) {
    const th = y * 0.55;
    setPainted(g, Math.round(cx + 3.2 * Math.cos(th)), y, Math.round(cz + 3.2 * Math.sin(th)), gilt);
  }

  // 8-panel jewel stained-glaze chalice bowl with raised silver cloisonne ribs & hollowed wine interior (y = 35..64)
  const glazePanels = [cobalt, emerald, ruby, topaz];
  for (let y = 35; y <= 64; y++) {
    const t = (y - 35) / 29;
    const ro = Math.round(8 + 7 * Math.sin(t * 1.35));
    const ri = y >= 42 ? ro - 2 : 0;
    for (let dx = -ro; dx <= ro; dx++) {
      for (let dz = -ro; dz <= ro; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > ro) continue;
        if (ri > 0 && d < ri) {
          if (y <= 53) {
            setPainted(g, cx + dx, y, cz + dz, y === 53 && d > ri - 2 ? 0xfef08a : amberWine, 'emissive_lamp');
          }
          continue;
        }
        const octIdx = Math.floor(((Math.atan2(dz, dx) + Math.PI) / (2 * Math.PI)) * 8 + 8) % 8;
        const angMod = Math.abs((((Math.atan2(dz, dx) + Math.PI) / (Math.PI / 4)) % 1) - 0.5);
        const isRib = y >= 62 || y <= 37 || angMod > 0.41;
        setPainted(
          g,
          cx + dx,
          y,
          cz + dz,
          isRib ? (y >= 63 ? gilt : silver) : glazePanels[octIdx % 4],
          isRib ? 1 : 'emissive_lamp'
        );
      }
    }
  }

  return finish(id, g, ctx);
}

// 6. Carved Rosewood Folding-Mirror Vanity Box with Jade Hairpin, Pearl Strand & Rouge Pot
function buildCarvedWoodVanityBox(id, ctx) {
  const g = grid(70, 68, 66, ARTISAN_V3_VOXEL_M);
  const huanghuali = paint('timber', 0x6e3b23);
  const darkWood = paint('timber', 0x472316);
  const silk = paint('silk', 0x8f222f);
  const brass = paint('metal', 0xc7983e);
  const bronzeMirror = paint('metal', 0xe2c47d);
  const mirrorSheen = paintCeramicGlaze(0xf8f3dc, false);
  const jade = paintCeramicGlaze(0x34d399, false);
  const pearl = paintCeramicGlaze(0xfaf6ee, false);
  const porcelain = paintCeramicGlaze(0xf0ece1, false);

  // Carved rosewood vanity chest body (x=10..58, z=10..44, y=0..30)
  stampCarvedStand(g, 10, 10, 58, 44, darkWood, silk, brass);
  g.box(11, 8, 11, 57, 30, 43, huanghuali);
  for (const [qx, qz] of [[10, 10], [57, 10], [10, 43], [57, 43]]) {
    g.box(qx, 7, qz, qx + 1, 31, qz + 1, brass);
  }
  relief(g, 16, 12, 10, 36, 14, brass);

  // Two staggered ajar front drawers (lower drawer z=40..56, upper drawer z=40..50)
  g.box(15, 9, 38, 53, 17, 56, darkWood);
  g.box(17, 12, 40, 51, 16, 54, silk);
  g.box(32, 12, 56, 36, 14, 58, brass);

  g.box(15, 19, 38, 53, 27, 50, darkWood);
  g.box(17, 22, 40, 51, 26, 48, silk);
  g.box(32, 22, 50, 36, 24, 52, brass);

  // Pearl necklace cascading out of lower ajar drawer onto ground apron (x=22..30, z=46..61)
  strand(
    g,
    [
      [24, 17, 46],
      [22, 16, 55],
      [23, 8, 59],
      [28, 3, 61],
      [34, 3, 59],
    ],
    pearl,
    1.4
  );

  // Top recessed vanity deck with jade hairpin & open vermilion rouge porcelain box
  g.box(14, 30, 18, 54, 31, 40, silk);
  strand(g, [[19, 32, 28], [37, 32, 34]], jade, 1.1);
  g.ellipsoid(18, 33, 28, 2.2, 2.2, 2.2, jade);
  lathe(g, 46, 32, [[31, 4.5], [34, 5], [36, 4.5]], porcelain);
  g.ellipsoid(46, 36, 32, 3.2, 1.0, 3.2, silk);

  // Upright carved floral mirror stand & polished circular bronze mirror (y = 30..65, z = 14..18)
  g.box(18, 30, 13, 22, 50, 17, darkWood);
  g.box(46, 30, 13, 50, 50, 17, darkWood);
  for (let dy = -15; dy <= 15; dy++) {
    for (let dx = -15; dx <= 15; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 15.2) {
        const isFrame = d >= 12.2;
        const isGlint = Math.abs(dx + dy - 2) <= 2.5;
        setPainted(g, 34 + dx, 49 + dy, 15, isFrame ? huanghuali : brass);
        setPainted(g, 34 + dx, 49 + dy, 16, isFrame ? brass : isGlint ? mirrorSheen : bronzeMirror);
      }
    }
  }

  return finish(id, g, ctx);
}

// 7. Cloisonne Filigree Peacock-and-Lotus Enamel Charger Platter on Carved Stand
function buildFiligreeEnamelPlatter(id, ctx) {
  const g = grid(82, 84, 48, ARTISAN_V3_VOXEL_M);
  const cx = 41;
  const cy = 44;
  const rosewood = paint('timber', 0x4f261b);
  const darkWood = paint('timber', 0x331811);
  const copperBack = paint('metal', 0xa65832);
  const goldWire = paint('metal', 0xf0c456);
  const lapis = paintCeramicGlaze(0x1d4487, false);
  const turquoise = paintCeramicGlaze(0x14b8a6, false);
  const emerald = paintCeramicGlaze(0x15803d, false);
  const lotusPink = paintCeramicGlaze(0xdb2777, false);
  const ivory = paintCeramicGlaze(0xf8fafc, false);

  // Carved dark-rosewood collector easel stand with twin front scroll claws & rear A-frame strut (y = 0..54)
  g.box(16, 0, 10, 66, 5, 38, darkWood);
  for (const sx of [24, 56]) {
    g.box(sx - 2, 5, 29, sx + 2, 14, 37, rosewood);
    g.box(sx - 2, 12, 34, sx + 2, 16, 38, goldWire);
    strand(g, [[sx, 5, 13], [sx, 50, 22]], rosewood, 2.2);
  }
  g.box(24, 34, 17, 58, 38, 21, rosewood);

  // Inclined circular copper-body cloisonne enamel charger platter (r = 35, tilted 14 deg along Z)
  for (let dy = -35; dy <= 35; dy++) {
    const zCenter = 27 - Math.round(dy * 0.22);
    for (let dx = -35; dx <= 35; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 35.2) continue;
      const dish = d < 28 ? 0 : 1;
      const pz = zCenter + dish;
      // Hammered red-copper reverse
      g.box(cx + dx, cy + dy, pz - 2, cx + dx, cy + dy, pz - 1, copperBack);

      // Cloisonne gold-filigree & polychrome peacock-lotus face
      const ang = Math.atan2(dy, dx) + Math.PI;
      const petals8 = Math.abs(Math.sin(ang * 4));
      const feathers12 = Math.abs(Math.sin(ang * 6));
      let face = lapis;
      if (d >= 33.2 || Math.abs(d - 27.5) <= 0.9 || Math.abs(d - 11) <= 0.9) {
        face = goldWire;
      } else if (d > 27.5) {
        // Outer lotus-scroll border
        face = Math.abs(d - (29 + petals8 * 3.2)) <= 0.9 ? goldWire : petals8 > 0.55 ? lotusPink : ivory;
      } else if (d > 11) {
        // Radial peacock tail-feather eyes
        const eyeDist = Math.hypot(d - 20, (feathers12 - 0.85) * 9);
        if (eyeDist <= 2.2) face = goldWire;
        else if (eyeDist <= 4.2) face = emerald;
        else if (eyeDist <= 5.6) face = turquoise;
        else if (feathers12 > 0.92) face = goldWire;
      } else {
        // Central sacred lotus rosette
        face = d <= 3.5 ? goldWire : petals8 > 0.5 ? lotusPink : turquoise;
      }
      setPainted(g, cx + dx, cy + dy, pz, face);
    }
  }

  return finish(id, g, ctx);
}

// 8. Mutton-Fat White Jade-Porcelain Bail-Handle Teapot Set on Purple-Bamboo Tray
function buildMuttonfatPorcelainPot(id, ctx) {
  const g = grid(78, 58, 64, ARTISAN_V3_VOXEL_M);
  const purpleBamboo = paint('timber', 0x4a2e42);
  const bambooSlat = paint('timber', 0x6e485e);
  const darkTray = paint('ashlar', 0x262028);
  const porcelain = paintCeramicGlaze(0xf4f0e6, false);
  const porcelainWarm = paintCeramicGlaze(0xe6dfd0, false);
  const bronze = paint('metal', 0xa87c38);
  const gilt = paint('metal', 0xebc25e);
  const rattan = paint('thatch', 0xb58548);
  const teaLiquor = paintCrystalLiquid(0xd99b26);

  // Purple-bamboo slatted drainage tea tray (x=6..71, z=8..55, y=0..8)
  g.box(6, 0, 8, 71, 4, 55, darkTray);
  g.box(6, 4, 8, 71, 8, 11, purpleBamboo);
  g.box(6, 4, 52, 71, 8, 55, purpleBamboo);
  g.box(6, 4, 8, 9, 8, 55, purpleBamboo);
  g.box(68, 4, 8, 71, 8, 55, purpleBamboo);
  for (let z = 13; z <= 50; z += 4) {
    g.box(10, 6, z, 67, 7, z + 2, bambooSlat);
  }
  for (const cx of [7, 70]) {
    for (const cz of [9, 54]) {
      g.box(cx, 5, cz, cx, 8, cz, gilt);
    }
  }

  // Plump mutton-fat white porcelain teapot at (29, 31), y = 8..35
  const px = 29;
  const pz = 31;
  stampOctVessel(g, px, pz, [
    [8, 10, 10, 0, porcelainWarm],
    [11, 16, 14, 0, porcelain],
    [17, 25, 16, 0, porcelain],
    [26, 30, 13, 0, porcelain],
    [31, 32, 9, 0, gilt],
    [33, 35, 10, 0, porcelain],
  ]);
  // Sculpted auspicious golden qilin/beast lid finial (y = 36..41)
  g.box(px - 2, 36, pz - 3, px + 2, 39, pz + 3, gilt);
  g.box(px - 1, 39, pz + 1, px + 1, 41, pz + 3, gilt);

  // Graceful S-curved porcelain pouring spout toward +X (x = 43..52)
  strand(
    g,
    [
      [px + 14, 20, pz],
      [px + 19, 24, pz],
      [px + 22, 31, pz],
    ],
    porcelain,
    2.2
  );

  // Rattan-wrapped overarching bronze bail handle (`缠藤铜提梁`, y = 30..53)
  for (const s of [-1, 1]) {
    g.box(px - 1, 30, pz + s * 11 - 1, px + 1, 35, pz + s * 11 + 1, bronze);
  }
  for (let i = 0; i <= 24; i++) {
    const t = (i / 24) * Math.PI;
    const hz = Math.round(pz - 11 * Math.cos(t));
    const hy = Math.round(34 + 19 * Math.sin(t));
    g.ellipsoid(px, hy, hz, 1.8, 1.8, 1.8, i % 3 === 0 ? bronze : rattan);
  }

  // Paired hollowed mutton-fat tasting teacups with warm amber oolong tea liquor
  for (const [tx, tz] of [[56, 21], [55, 42]]) {
    stampOctVessel(g, tx, tz, [
      [8, 10, 4, 0, porcelainWarm],
      [11, 13, 6, 0, porcelain],
      [14, 18, 7, 5, porcelain],
    ]);
    stampOctVessel(g, tx, tz, [[14, 16, 5, 0, teaLiquor, 'emissive_lamp']]);
  }

  return finish(id, g, ctx);
}

/* ============================================================================
 * GROUP 3: 8 SECRET ALCHEMICAL ELIXIRS, ENCHANTED LANTERNS & VESSELS
 * ========================================================================== */

// 9. Aurora Mending Elixir Crystal Flask Set with Dosing Cup & Wax Ribbon
function buildAuroraMendingElixir(id, ctx) {
  const g = grid(66, 78, 56, ARTISAN_V3_VOXEL_M);
  const slate = paint('ashlar', 0x2c3242);
  const copper = paint('metal', 0xb5693a);
  const brass = paint('metal', 0xd19f45);
  const glassRim = paintCeramicGlaze(0xe0f2fe, false);
  const auroraTeal = paintCrystalLiquid(0x0d9488);
  const auroraMint = paintCrystalLiquid(0x2dd4bf);
  const auroraViolet = paintCrystalLiquid(0xc084fc);
  const auroraRose = paintCrystalLiquid(0xf472b6);
  const waxRed = paint('silk', 0xb91c1c);
  const parchment = paint('silk', 0xeadcc3);

  // Alchemical bronze-and-slate display coaster base (x=8..58, z=10..46, y=0..8)
  stampCarvedStand(g, 8, 10, 58, 46, slate, slate, copper);

  // Multi-faceted spherical-belly aurora crystal flask at (26, 28), y = 9..75
  const fx = 26;
  const fz = 28;
  stampOctVessel(g, fx, fz, [
    [9, 12, 11, 0, brass],
    [13, 19, 15, 0, auroraTeal, 'emissive_lamp'],
    [20, 26, 17, 0, auroraMint, 'emissive_lamp'],
    [27, 33, 17, 0, auroraViolet, 'emissive_lamp'],
    [34, 39, 14, 0, auroraRose, 'emissive_lamp'],
    [40, 44, 10, 0, glassRim],
    [45, 56, 5, 0, glassRim],
    [57, 60, 7, 0, brass],
    [61, 63, 6, 3, glassRim],
  ]);
  // Faceted diamond aurora crystal stopper seated into neck throat (y = 60..75)
  stampOctVessel(g, fx, fz, [[60, 63, 4, 0, auroraRose, 'emissive_lamp']]);
  for (let dy = 0; dy <= 12; dy++) {
    const r = Math.max(1, 5 - Math.abs(dy - 5));
    stampOctVessel(g, fx, fz, [[63 + dy, 63 + dy, r, 0, dy > 5 ? glassRim : auroraRose, 'emissive_lamp']]);
  }
  // Brass tripod cradle claws gripping the flask belly + crimson wax seal & fluttering parchment ribbon
  for (let k = 0; k < 3; k++) {
    const a = (k * 2 * Math.PI) / 3 + 0.5;
    strand(
      g,
      [
        [fx + Math.cos(a) * 14, 9, fz + Math.sin(a) * 14],
        [fx + Math.cos(a) * 18, 25, fz + Math.sin(a) * 18],
      ],
      brass,
      1.3
    );
  }
  g.ellipsoid(fx + 5, 50, fz + 4, 3, 3, 2, waxRed);
  strand(g, [[fx + 5, 49, fz + 5], [fx + 10, 38, fz + 11], [fx + 12, 26, fz + 13]], parchment, 1.2);

  // Companion brass-rimmed crystal dosing measure cup at (48, 28), y = 9..24
  stampOctVessel(g, 48, 28, [
    [9, 11, 5, 0, brass],
    [12, 16, 6, 0, auroraMint, 'emissive_lamp'],
    [17, 22, 7, 5, glassRim],
    [23, 23, 7, 5, brass],
  ]);

  return finish(id, g, ctx);
}

// 10. Clarity Mana Draught 8-Pointed Star-Ribbed Flask on Rune Stone Coaster
function buildClarityManaDraught(id, ctx) {
  const g = grid(58, 80, 58, ARTISAN_V3_VOXEL_M);
  const cx = 29;
  const cz = 29;
  const basalt = paint('ashlar', 0x242938);
  const silver = paint('metal', 0xd6e1ed);
  const silverDark = paint('metal', 0x8b98a8);
  const cobaltDeep = paintCrystalLiquid(0x1e3a8a);
  const cobaltMid = paintCrystalLiquid(0x2563eb);
  const azureBright = paintCrystalLiquid(0x38bdf8);
  const frostQuartz = paintCeramicGlaze(0xe0f2fe, false);

  // Octagonal rune-engraved basalt coaster pad (y = 0..9, r = 23)
  stampOctVessel(g, cx, cz, [
    [0, 4, 23, 0, basalt],
    [5, 6, 21, 0, silverDark],
    [7, 9, 19, 0, basalt],
  ]);
  g.box(cx - 1, 9, cz - 17, cx + 1, 9, cz + 17, 0x38bdf8, 'emissive_lamp');
  g.box(cx - 17, 9, cz - 1, cx + 17, 9, cz + 1, 0x38bdf8, 'emissive_lamp');

  // 8-pointed star-ribbed crystal decanter body (y = 10..62) with stratified luminous mana layers
  for (let y = 10; y <= 62; y++) {
    const baseR =
      y < 14 ? 12 : y < 38 ? 16 - Math.abs(y - 25) * 0.22 : y < 46 ? 11 - (y - 38) * 0.6 : 6;
    const mat =
      y < 13 ? silver : y < 22 ? cobaltDeep : y < 31 ? cobaltMid : y < 40 ? azureBright : frostQuartz;
    const key = y >= 13 && y < 40 ? 'emissive_lamp' : 1;
    for (let dx = -20; dx <= 20; dx++) {
      for (let dz = -20; dz <= 20; dz++) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const starFin = y >= 14 && y <= 40 ? 2.4 * Math.pow(Math.abs(Math.cos(ang * 4)), 2) : 0;
        if (d <= baseR + starFin) {
          const isSilverRib = starFin > 1.7 && d > baseR + 0.5;
          setPainted(g, cx + dx, y, cz + dz, isSilverRib ? silver : mat, isSilverRib ? 1 : key);
        }
      }
    }
  }
  // Spiral silver filigree wire around slender neck (y = 46..60)
  for (let y = 46; y <= 60; y++) {
    const th = y * 0.7;
    g.ellipsoid(Math.round(cx + 6.5 * Math.cos(th)), y, Math.round(cz + 6.5 * Math.sin(th)), 1.3, 1.0, 1.3, silver);
  }
  // Octahedral cut crystal stopper spire (y = 63..77)
  for (let dy = 0; dy <= 14; dy++) {
    const r = Math.max(1, 7 - Math.abs(dy - 6));
    stampOctVessel(g, cx, cz, [[63 + dy, 63 + dy, r, 0, dy < 3 ? silver : azureBright, dy < 3 ? 1 : 'emissive_lamp']]);
  }

  return finish(id, g, ctx);
}

// 11. Night-Vision Cat-Eye Amber Pilgrim Flask with Leather Harness, Herb Sprig & Dropper
function buildNightvisionCateyeTonic(id, ctx) {
  const g = grid(66, 72, 52, ARTISAN_V3_VOXEL_M);
  const leatherDark = paint('timber', 0x4f301c);
  const leather = paint('timber', 0x7d4e2d);
  const brass = paint('metal', 0xcca043);
  const smokedGlass = paint('ashlar', 0x272329);
  const amberGlow = paintCrystalLiquid(0xf59e0b);
  const catGold = paintCrystalLiquid(0xfef08a);
  const herb = paint('thatch', 0x4d7c46);
  const glass = paintCeramicGlaze(0xdbeafe, false);

  // Stitched oxhide leather harness base tray (x=8..58, z=10..42, y=0..8)
  g.box(8, 0, 10, 58, 5, 42, leatherDark);
  g.box(10, 5, 12, 56, 8, 40, leather);
  for (let x = 12; x <= 54; x += 4) {
    g.set(x, 8, 13, brass);
    g.set(x, 8, 39, brass);
  }

  // Lenticular flattened amber flask at (27, 26), y = 9..68 (rx = 16, rz = 9)
  const fx = 27;
  const fz = 26;
  for (let y = 9; y <= 52; y++) {
    const v = (y - 30) / 22;
    if (Math.abs(v) > 1) continue;
    const rx = Math.round(16 * Math.sqrt(Math.max(0.15, 1 - v * v * 0.82)));
    const rz = Math.round(9 * Math.sqrt(Math.max(0.2, 1 - v * v * 0.75)));
    for (let dx = -rx; dx <= rx; dx++) {
      for (let dz = -rz; dz <= rz; dz++) {
        if ((dx * dx) / Math.max(1, rx * rx) + (dz * dz) / Math.max(1, rz * rz) <= 1) {
          // Cat-eye vertical slit-pupil glowing golden window on front & back faces!
          const inEye = Math.abs(dz) >= rz - 2 && Math.hypot(dx * 0.85, (y - 30) * 0.75) <= 9.5;
          const inSlit = Math.abs(dx) <= 1.5 && Math.abs(y - 30) <= 8;
          const isStrap = Math.abs(y - 30) <= 2 || Math.abs(dx) >= rx - 2;
          let m = smokedGlass;
          let key = 1;
          if (inEye) {
            if (inSlit) {
              m = smokedGlass;
            } else {
              m = Math.hypot(dx, y - 30) <= 5.5 ? catGold : amberGlow;
              key = 'emissive_lamp';
            }
          } else if (isStrap) {
            m = leatherDark;
          }
          setPainted(g, fx + dx, y, fz + dz, m, key);
        }
      }
    }
  }
  // Flask neck, twin brass shoulder loops & emerald-wax cork stopper (y = 52..69)
  lathe(g, fx, fz, [[52, 6], [59, 5], [62, 6]], smokedGlass);
  lathe(g, fx, fz, [[62, 4.5], [68, 3.8]], herb);
  for (const s of [-1, 1]) {
    strand(g, [[fx + s * 6, 55, fz], [fx + s * 13, 52, fz], [fx + s * 14, 44, fz]], brass, 1.3);
  }

  // Dried herb sprig tucked on front apron + glass dropper pipette in brass holder ring (x=49, z=26)
  strand(g, [[14, 9, 36], [26, 9, 38], [38, 10, 36]], herb, 1.3);
  g.box(43, 8, 24, 51, 24, 28, brass);
  lathe(g, 49, 26, [[9, 1.5], [38, 2.2], [42, 3.5], [50, 3.8], [54, 2]], glass);
  lathe(g, 49, 26, [[42, 3.8], [52, 4.0]], leather);

  return finish(id, g, ctx);
}

// 12. Frostward Warming Spiced Cordial in Openwork Copper Jacket with Beast Lugs & Dram Cup
function buildFrostwardWarmingCordial(id, ctx) {
  const g = grid(70, 76, 54, ARTISAN_V3_VOXEL_M);
  const iron = paint('metal', 0x2f3540);
  const copper = paint('metal', 0xb86236);
  const copperDark = paint('metal', 0x7d3f20);
  const brass = paint('metal', 0xd6a547);
  const rubyWine = paintCrystalLiquid(0xb91c1c);
  const amberWine = paintCrystalLiquid(0xf59e0b);
  const waxRed = paint('silk', 0x991b1b);

  // Beaten dark-iron & copper warming tray (x=8..62, z=10..44, y=0..8)
  g.box(8, 0, 10, 62, 5, 44, iron);
  g.box(10, 5, 12, 60, 8, 42, copperDark);
  g.box(8, 5, 10, 62, 7, 12, brass);
  g.box(8, 5, 42, 62, 7, 44, brass);

  // Heavy cordial bottle encased in openwork hammered-copper thermal sleeve at (26, 27), y = 8..73
  const bx = 26;
  const bz = 27;
  for (let y = 8; y <= 54; y++) {
    const r = y < 12 ? 13 : y < 42 ? 15 : 15 - Math.round((y - 41) * 0.65);
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        // Openwork diamond lattice windows revealing glowing ruby-amber cordial!
        const ang = Math.atan2(dz, dx);
        const inWindow = y >= 15 && y <= 40 && Math.abs(Math.sin(ang * 3)) > 0.48 && (y % 12 >= 3 && y % 12 <= 9);
        if (inWindow && d >= r - 2) continue;
        const isWine = d < r - 1.6;
        const m = isWine ? (y > 28 ? amberWine : rubyWine) : (y % 12 < 2 ? brass : copper);
        setPainted(g, bx + dx, y, bz + dz, m, isWine ? 'emissive_lamp' : 1);
      }
    }
  }
  // Sculpted bronze beast-head shoulder lugs (`兽首瓶肩`) on -X and +X shoulders (y = 42..52)
  for (const s of [-1, 1]) {
    g.box(bx + s * 11, 42, bz - 4, bx + s * 17, 51, bz + 4, brass);
    g.box(bx + s * 16, 40, bz - 2, bx + s * 18, 45, bz + 2, copper);
  }
  // Bottle neck & stamped red sealing-wax cap with wax drips (y = 54..73)
  lathe(g, bx, bz, [[54, 6], [64, 5.5], [67, 7]], copper);
  lathe(g, bx, bz, [[67, 6.5], [73, 6]], waxRed);
  strand(g, [[bx + 6, 68, bz + 2], [bx + 6, 58, bz + 4]], waxRed, 1.2);

  // Matching hammered-copper tasting dram cup at (50, 27), y = 8..23
  stampOctVessel(g, 50, 27, [
    [8, 10, 5, 0, brass],
    [11, 16, 7, 0, amberWine, 'emissive_lamp'],
    [17, 22, 8, 6, copper],
  ]);

  return finish(id, g, ctx);
}

// 13. Enchanted Hexagonal Brass Storm Navigation Lantern with Lightning Arc Core
function buildEnchantedStormLantern(id, ctx) {
  const g = grid(56, 86, 56, ARTISAN_V3_VOXEL_M);
  const cx = 28;
  const cz = 28;
  const obsidian = paint('ashlar', 0x222733);
  const brass = paint('metal', 0xc7983e);
  const gilt = paint('metal', 0xf0c659);
  const copper = paint('metal', 0xa85b34);
  const seaGlass = paintCrystalLiquid(0x38bdf8);

  // Hexagonal runic brass & obsidian base with side dimmer valve handwheel (y = 0..16)
  stampOctVessel(g, cx, cz, [
    [0, 4, 20, 0, brass],
    [5, 11, 18, 0, obsidian],
    [12, 15, 19, 0, brass],
  ]);
  // Knurled dimmer valve wheel projecting on +X base (x = 46..51, y = 8)
  g.box(45, 7, cz - 1, 50, 9, cz + 1, copper);
  g.box(50, 4, cz - 4, 51, 12, cz + 4, gilt);

  // Thick chamfered sea-glass storm globe (y = 16..56, r = 14) with 6 brass corner crash struts & mid-ring
  stampOctVessel(g, cx, cz, [[16, 56, 13, 10, seaGlass, 'emissive_lamp']]);
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3;
    const px = Math.round(cx + Math.cos(a) * 18);
    const pz = Math.round(cz + Math.sin(a) * 18);
    strand(g, [[px, 14, pz], [px, 58, pz]], gilt, 1.3);
  }
  const midRing = [];
  for (let k = 0; k <= 6; k++) {
    const a = (k * Math.PI) / 3;
    midRing.push([cx + Math.cos(a) * 18, 36, cz + Math.sin(a) * 18]);
  }
  strand(g, midRing, brass, 1.1);

  // Upper & lower internal brass electrodes + leaping jagged cyan-white plasma lightning arc core!
  g.box(cx - 3, 16, cz - 3, cx + 3, 21, cz + 3, copper);
  g.box(cx - 3, 52, cz - 3, cx + 3, 57, cz + 3, copper);
  strand(
    g,
    [
      [cx, 20, cz],
      [cx + 4, 28, cz - 3],
      [cx - 5, 36, cz + 3],
      [cx + 3, 45, cz + 2],
      [cx, 53, cz],
    ],
    0xf0f9ff,
    2.2,
    'emissive_lamp'
  );

  // Tiered vented copper-and-brass storm chimney hood (y = 57..71) & top forged suspension ring (y = 71..84)
  stampOctVessel(g, cx, cz, [
    [57, 60, 21, 0, brass],
    [61, 66, 15, 0, copper],
    [67, 71, 9, 0, gilt],
  ]);
  const bailPts = [];
  for (let deg = 0; deg <= 360; deg += 24) {
    const th = (deg * Math.PI) / 180;
    bailPts.push([cx + 7 * Math.cos(th), 77 + 6 * Math.sin(th), cz]);
  }
  strand(g, bailPts, gilt, 1.2);

  return finish(id, g, ctx);
}

// 14. Firefly Woven-Wicker Night Travel Lantern with Moss Terrarium & Bentwood Handle
function buildFireflyWickerLantern(id, ctx) {
  const g = grid(56, 82, 64, ARTISAN_V3_VOXEL_M);
  const cx = 28;
  const cz = 27;
  const walnut = paint('timber', 0x4a2f1d);
  const bentwood = paint('timber', 0x875c38);
  const rattan = paint('thatch', 0xc29553);
  const greenBamboo = paint('thatch', 0x4f7849);
  const moss = paint('thatch', 0x38663a);
  const tasselRed = paint('silk', 0xb92b32);
  const brass = paint('metal', 0xc99c42);

  // Turned walnut ring foot & lush internal moss terrarium bed (y = 0..16)
  stampOctVessel(g, cx, cz, [
    [0, 4, 16, 0, walnut],
    [5, 8, 18, 0, greenBamboo],
    [9, 14, 15, 0, moss],
  ]);

  // Openwork woven rattan-and-bamboo lantern belly cage (y = 9..54, r swelling to 21!)
  for (const hy of [9, 18, 27, 36, 45, 54]) {
    const ht = (hy - 9) / 45;
    const hr = 14 + 7 * Math.sin(ht * Math.PI);
    const hoop = [];
    for (let deg = 0; deg <= 360; deg += 20) {
      const th = (deg * Math.PI) / 180;
      hoop.push([cx + hr * Math.cos(th), hy, cz + hr * Math.sin(th)]);
    }
    strand(g, hoop, hy % 18 === 0 ? greenBamboo : rattan, 1.05);
  }
  for (let k = 0; k < 8; k++) {
    const ptsA = [];
    const ptsB = [];
    for (let s = 0; s <= 9; s++) {
      const t = s / 9;
      const y = 9 + t * 45;
      const r = 14 + 7 * Math.sin(t * Math.PI);
      const a1 = (k * Math.PI) / 4 + t * 1.05;
      const a2 = (k * Math.PI) / 4 - t * 1.05;
      ptsA.push([cx + r * Math.cos(a1), y, cz + r * Math.sin(a1)]);
      if (k % 2 === 0) {
        ptsB.push([cx + r * Math.cos(a2), y, cz + r * Math.sin(a2)]);
      }
    }
    strand(g, ptsA, rattan, 0.95);
    if (ptsB.length) strand(g, ptsB, greenBamboo, 0.95);
  }

  // Branching mossy twig inside cage supporting 5 glowing chartreuse-amber firefly light clusters!
  strand(g, [[cx, 13, cz], [cx, 54, cz]], walnut, 1.3);
  strand(g, [[cx, 13, cz], [cx + 3, 28, cz + 2], [cx - 3, 42, cz - 2], [cx, 54, cz]], walnut, 1.2);
  for (const [fx, fy, fz, col] of [
    [cx + 6, 24, cz + 4, 0xbef264],
    [cx - 6, 30, cz + 3, 0xfef08a],
    [cx + 5, 36, cz - 4, 0xa3e635],
    [cx - 4, 43, cz - 3, 0xfde047],
    [cx + 2, 20, cz - 5, 0xbef264],
  ]) {
    strand(g, [[cx, fy, cz], [fx, fy, fz]], moss, 1.0);
    g.ellipsoid(fx, fy, fz, 2.8, 2.4, 2.8, col, 'emissive_lamp');
  }

  // Wooden pagoda cap (y = 54..60) & overarching steam-bent carry pole + crimson luck tassel (z up to 57)
  stampOctVessel(g, cx, cz, [
    [54, 57, 17, 0, walnut],
    [58, 60, 11, 0, brass],
  ]);
  strand(
    g,
    [
      [cx, 58, cz - 10],
      [cx, 74, cz - 4],
      [cx, 79, cz + 14],
      [cx, 73, cz + 30],
    ],
    bentwood,
    1.8
  );
  strand(g, [[cx, 72, cz + 30], [cx, 56, cz + 30]], tasselRed, 1.4);
  g.ellipsoid(cx, 66, cz + 30, 2.2, 2.2, 2.2, brass);

  return finish(id, g, ctx);
}

// 15. Purifying White-Crystal Filter Ewer Pitcher with Silver Mounts
function buildPurifyingCrystalPitcher(id, ctx) {
  const g = grid(68, 80, 52, ARTISAN_V3_VOXEL_M);
  const cx = 32;
  const cz = 26;
  const silver = paint('metal', 0xd6e0eb);
  const silverDark = paint('metal', 0x8896a6);
  const gilt = paint('metal', 0xebc35e);
  const clearCrystal = paintCeramicGlaze(0xe0f2fe, false);
  const pureWater = paintCrystalLiquid(0x38bdf8);
  const amethyst = paintCrystalLiquid(0x9333ea);
  const whiteQuartz = paintCrystalLiquid(0xf8fafc);

  // Chased silver pedestal foot (y = 0..11)
  stampOctVessel(g, cx, cz, [
    [0, 3, 16, 0, silverDark],
    [4, 7, 13, 0, silver],
    [8, 11, 11, 0, gilt],
  ]);

  // Faceted translucent pitcher belly with visible internal amethyst-white-quartz filter cluster & water waves (y = 12..68)
  for (let y = 12; y <= 68; y++) {
    const ro =
      y < 18 ? 13 : y < 38 ? 17 : y < 50 ? 17 - Math.round((y - 37) * 0.45) : 11 + Math.round((y - 50) * 0.15);
    const ri = ro - 2;
    const cutO = Math.round(ro * 1.42);
    const cutI = Math.round(ri * 1.42);
    for (let dx = -ro; dx <= ro; dx++) {
      for (let dz = -ro; dz <= ro; dz++) {
        const sum = Math.abs(dx) + Math.abs(dz);
        if (sum > cutO) continue;
        const isWall = Math.abs(dx) > ri || Math.abs(dz) > ri || sum > cutI;
        if (isWall) {
          // Leave clear cut-crystal sight windows on +Z/-Z while framing facets in silver & ice-crystal
          const isSilverBand = y === 12 || y === 38 || y >= 66 || (Math.abs(dx) <= 1 && Math.abs(dz) === ro);
          setPainted(g, cx + dx, y, cz + dz, isSilverBand ? silver : clearCrystal);
        } else if (y <= 52) {
          // Internal dual-color amethyst & white-quartz crystal filter cluster immersed in clear water!
          const d = Math.hypot(dx, dz);
          const inCore = y <= 44 && d <= 7.5 - (y - 12) * 0.12;
          const m = inCore ? ((dx + y) % 5 < 2 ? whiteQuartz : amethyst) : pureWater;
          setPainted(g, cx + dx, y, cz + dz, m, 'emissive_lamp');
        }
      }
    }
  }

  // Hinged silver strainer dome lid & finial (y = 68..78)
  stampOctVessel(g, cx, cz, [
    [68, 70, 12, 0, silver],
    [71, 74, 8, 0, silverDark],
    [75, 78, 3, 0, gilt],
  ]);

  // Graceful S-curved silver-mounted pouring spout on -X (x = 8..20, y = 32..70)
  strand(
    g,
    [
      [cx - 15, 32, cz],
      [cx - 21, 46, cz],
      [cx - 22, 62, cz],
      [cx - 24, 69, cz],
    ],
    silver,
    2.2
  );

  // High-arched scrolling silver ewer handle on +X (x = 43..61, y = 20..68)
  strand(
    g,
    [
      [cx + 12, 65, cz],
      [cx + 24, 68, cz],
      [cx + 28, 52, cz],
      [cx + 25, 32, cz],
      [cx + 15, 22, cz],
    ],
    silver,
    2.2
  );
  g.ellipsoid(cx + 24, 69, cz, 2.5, 2.5, 2.5, gilt);

  return finish(id, g, ctx);
}

// 16. Pest-Warding Auspicious-Beast Openwork Bronze Fang-Ding Incense Casket
function buildPestwardIncenseCasket(id, ctx) {
  const g = grid(68, 66, 56, ARTISAN_V3_VOXEL_M);
  const cx = 34;
  const cz = 28;
  const bronze = paint('metal', 0x8f6b39);
  const verdigris = paint('tile', 0x458072);
  const gilt = paint('metal', 0xe6ba52);
  const copper = paint('metal', 0xa85832);
  const ashWhite = paint('plaster', 0xdcd7cc);
  const smoke = paintCeramicGlaze(0xcffafe, false);

  // 4 stout animal-mask bronze cabriole legs resting on y = 0 (y = 0..16)
  for (const [lx, lz] of [[16, 14], [50, 14], [16, 40], [50, 40]]) {
    g.box(lx - 3, 0, lz - 3, lx + 3, 4, lz + 3, gilt);
    g.box(lx - 2, 4, lz - 2, lx + 2, 16, lz + 2, bronze);
    g.box(lx - 3, 11, lz - 3, lx + 3, 15, lz + 3, verdigris);
  }

  // Rounded-rectangular fang-ding bronze cauldron casket (x=13..55, z=12..44, y=14..35)
  g.box(13, 14, 12, 55, 35, 44, bronze);
  g.box(11, 33, 10, 57, 36, 46, gilt);
  // Cloud-thunder fretwork (`云雷纹`) & verdigris patina bands on all 4 walls
  relief(g, 17, 18, 44, 34, 12, gilt);
  relief(g, 17, 18, 11, 34, 12, gilt);
  g.box(13, 23, 11, 55, 26, 45, verdigris);
  // Hollow interior censer chamber holding white ash, glowing mugwort-amber ember & rising incense smoke!
  g.clearBox(17, 20, 16, 51, 36, 40);
  g.box(17, 20, 16, 51, 24, 40, ashWhite);
  g.box(25, 24, 22, 43, 28, 34, copper);
  g.box(29, 28, 25, 39, 31, 31, 0xf59e0b, 'emissive_lamp');

  // Twin upright bronze loop side-ears (`侧耳`) on -X and +X rims (x=7..12 & x=56..61, y=26..43)
  for (const [ex0, ex1] of [[7, 12], [56, 61]]) {
    g.box(ex0, 26, 22, ex1, 43, 34, gilt);
    g.clearBox(ex0 + 1, 30, 25, ex1 - 1, 40, 31);
  }

  // Tiered openwork cloud-lattice bronze lid (y = 36..49) with smoke wisps curling through vents
  for (let h = 0; h <= 12; h++) {
    const pad = Math.floor(h * 0.75);
    const x0 = 14 + pad;
    const x1 = 54 - pad;
    const z0 = 13 + pad;
    const z1 = 43 - pad;
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        const onShell = x <= x0 + 2 || x >= x1 - 2 || z <= z0 + 2 || z >= z1 - 2 || h >= 11;
        if (!onShell) continue;
        // Openwork cloud-vent slots
        const isVent = h >= 3 && h <= 9 && ((x + h) % 6 < 2) && z > z0 + 3 && z < z1 - 3;
        if (isVent) continue;
        setPainted(g, x, 36 + h, z, h % 4 === 0 ? gilt : bronze);
      }
    }
  }
  // Translucent cyan-white aromatic smoke wisp rising from ember bed through lid vents
  strand(g, [[cx, 31, cz], [cx - 4, 42, cz + 3], [cx - 8, 52, cz + 6]], smoke, 1.4, 'emissive_lamp');

  // Crouching auspicious bixie guardian beast finial atop lid (`盘踞辟邪兽钮`, y = 48..64)
  g.ellipsoid(cx, 53, cz - 1, 7, 4.5, 9, gilt);
  g.ellipsoid(cx, 58, cz + 6, 4.5, 4.5, 5, gilt);
  for (const s of [-1, 1]) {
    g.box(cx + s * 4, 48, cz + 4, cx + s * 6, 53, cz + 7, bronze);
    g.box(cx + s * 4, 48, cz - 7, cx + s * 6, 53, cz - 4, bronze);
    strand(g, [[cx + s * 2, 60, cz + 5], [cx + s * 4, 64, cz + 1]], verdigris, 1.0);
    g.set(cx + s * 2, 59, cz + 10, 0x34d399, 'emissive_lamp');
  }
  strand(g, [[cx, 53, cz - 9], [cx, 59, cz - 13], [cx + 2, 62, cz - 11]], gilt, 1.4);

  return finish(id, g, ctx);
}

/* ============================================================================
 * DISPATCH TABLE, MEASURED SPANS & PART-1 ENTRY UPGRADER
 * ========================================================================== */

const PART1_ARTISAN_BUILDERS = Object.freeze({
  c8_art_celadon_twin_lug_vase: buildCeladonTwinLugVase,
  c8_art_goldthread_brocade_rug: buildGoldthreadBrocadeRug,
  c8_art_brass_chime_music_box: buildBrassChimeMusicBox,
  c8_art_openwork_pocket_watch: buildOpenworkPocketWatch,
  c8_art_stained_glaze_goblet: buildStainedGlazeGoblet,
  c8_art_carved_wood_vanity_box: buildCarvedWoodVanityBox,
  c8_art_filigree_enamel_platter: buildFiligreeEnamelPlatter,
  c8_art_muttonfat_porcelain_pot: buildMuttonfatPorcelainPot,
  c8_art_aurora_mending_elixir: buildAuroraMendingElixir,
  c8_art_clarity_mana_draught: buildClarityManaDraught,
  c8_art_nightvision_cateye_tonic: buildNightvisionCateyeTonic,
  c8_art_frostward_warming_cordial: buildFrostwardWarmingCordial,
  c8_art_enchanted_storm_lantern: buildEnchantedStormLantern,
  c8_art_firefly_wicker_lantern: buildFireflyWickerLantern,
  c8_art_purifying_crystal_pitcher: buildPurifyingCrystalPitcher,
  c8_art_pestward_incense_casket: buildPestwardIncenseCasket,
});

export const PART1_ARTISAN_MEASURED_SPANS = Object.freeze({
  c8_art_celadon_twin_lug_vase: [41, 94, 39],
  c8_art_goldthread_brocade_rug: [96, 38, 73],
  c8_art_brass_chime_music_box: [60, 60, 47],
  c8_art_openwork_pocket_watch: [46, 59, 38],
  c8_art_stained_glaze_goblet: [53, 65, 53],
  c8_art_carved_wood_vanity_box: [49, 65, 53],
  c8_art_filigree_enamel_platter: [71, 80, 29],
  c8_art_muttonfat_porcelain_pot: [66, 55, 48],
  c8_art_aurora_mending_elixir: [51, 76, 38],
  c8_art_clarity_mana_draught: [47, 78, 47],
  c8_art_nightvision_cateye_tonic: [51, 69, 33],
  c8_art_frostward_warming_cordial: [55, 74, 35],
  c8_art_enchanted_storm_lantern: [45, 85, 43],
  c8_art_firefly_wicker_lantern: [45, 81, 54],
  c8_art_purifying_crystal_pitcher: [57, 79, 35],
  c8_art_pestward_incense_casket: [55, 66, 37],
});

let _artisanV3ScopeSeq = 0;

export function buildArtisanPart1V3(id, ctx = {}) {
  const fn = PART1_ARTISAN_BUILDERS[id];
  if (!fn) {
    throw new Error(`Unknown Artisan Part 1 V3 asset id: ${id}`);
  }
  return fn(id, ctx);
}

export function upgradeArtisanPart1Entry(entry) {
  if (!PART1_ARTISAN_BUILDERS[entry.id]) {
    return entry;
  }

  const span = PART1_ARTISAN_MEASURED_SPANS[entry.id] || [60, 70, 50];
  return upgrade(entry, buildArtisanPart1V3, ARTISAN_V3_VOXEL_M, span, {
    buildVisual(ctx = {}) {
      if (ctx.contractBudget) return entry.buildVisual(ctx);
      const handle = buildArtisanPart1V3(entry.id, ctx);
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
        _artisanV3ScopeSeq += 1;
        const handleId = `v3_${entry.id}_${_artisanV3ScopeSeq}`;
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
