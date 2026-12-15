/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 05 Carbon-09 (Full Pack 12/12 Closure):
 * `pack_c4_culture_morningstar_harvest_tourney`
 *
 * Implements 12 bespoke V3 Mastercraft assets across 4 V3 categories:
 *   A. 2 Buildings (`0.0625m`):
 *      1. `c4_ms_bld_royal_jousting_grandstand_pavilion` (Civic `plaza_pavilion_stall` tiered royal grandstand)
 *      2. `c4_ms_prem_sunwheat_bakery_teahouse` (2-story walkable `house()` leasable bakery & teahouse)
 *   B. 2 Furnishings (`0.017m`):
 *      3. `c4_ms_furn_brick_dome_bread_oven`
 *      4. `c4_ms_furn_heraldic_lance_armor_rack`
 *   C. 4 Wardrobe, Lance & Herald Trumpet (`0.0085m - 0.0095m`):
 *      5. `c4_ms_garment_tourney_champion_plate_cuirass`
 *      6. `c4_ms_garment_harvest_wheat_ribbon_breeches`
 *      7. `c4_ms_wep_blunted_coronet_tourney_lance`
 *      8. `c4_ms_inst_royal_herald_banner_trumpet`
 *   D. 4 Harvest Feast Dishes, S-Rank Chalice & Cinder Lists Oath Stele (`0.006m - 0.0075m`):
 *      9. `c4_ms_dish_braided_honey_brioche_basket`
 *     10. `c4_ms_dish_cinnamon_baked_apple_cider_mug`
 *     11. `c4_ms_relic_golden_sheaf_champion_chalice`
 *     12. `c4_ms_saga_oath_of_the_cinder_lists`
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero middle-dot characters, zero raw numeric affinity strings, zero smooth primitives.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  drape,
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  relief,
  strand,
  upgrade,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const MAT_MATTE = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_warm';
const MAT_GLASS = 'emissive_glass';

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function finalizeGrounded(id, g, ctx, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx, extra);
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
 * GROUP A: 2 BUILDINGS & LEASABLE PREMISES (`0.0625m` = 1/16m)
 * ========================================================================== */

/**
 * 1. 晨星金穗皇家比武观礼彩棚阁 (`c4_ms_bld_royal_jousting_grandstand_pavilion`)
 * Civic `plaza_pavilion_stall` tiered white-limestone royal viewing grandstand with unobstructed
 * front noble promenade, 4 stepped tiers of oak & crimson-velvet seats, royal box & referee bell,
 * heraldic shield balustrade, jousting lists turf & tilt rail, and striped pointed silk marquee canopy.
 */
function buildRoyalJoustingGrandstand(id, ctx) {
  const vs = 1 / 16;
  const g = grid(196, 152, 160, vs);

  const whiteStone = paint('ashlar', 0xe2d9c8);
  const warmStone = paint('ashlar', 0xc9beaa);
  const darkQuoin = paint('ashlar', 0x8a8173);
  const stonePaver = paint('tile', 0xbab09d);
  const turf = paint('thatch', 0x567836);
  const darkOak = paint('timber', 0x4f321e);
  const honeyOak = paint('timber', 0x8f6239);
  const royalBlueSilk = paint('silk', 0x1e3f8f);
  const ivorySilk = paint('silk', 0xf0e7d2);
  const goldSilk = paint('silk', 0xdfb038);
  const crimsonSilk = paint('silk', 0x991f29);
  const gildedMetal = paint('metal', 0xe0ad3e);
  const ironMetal = paint('metal', 0x3f4652);

  // 1. White-stone foundation podium (y = 0..7; grade = 4 -> podium deck y = 7 is +0.1875m <= 0.75m)
  g.box(14, 0, 14, 182, 1, 130, stonePaver);
  g.box(14, 1, 14, 182, 4, 130, darkQuoin);
  g.box(16, 4, 16, 180, 7, 128, stonePaver);
  for (const z of [16, 127]) g.box(15, 4, z, 181, 8, z + 1, whiteStone);
  for (const x of [15, 180]) g.box(x, 4, 16, x + 1, 8, 128, whiteStone);

  // Broad front ceremonial stone staircase (x = 76..120, z = 129..137) + front jousting lists turf apron
  for (let s = 0; s < 3; s += 1) {
    g.box(76, 0, 129 + s * 3, 120, 6 - s * 2, 131 + s * 3, whiteStone);
  }
  g.box(14, 0, 131, 75, 3, 150, turf);
  g.box(121, 0, 131, 182, 3, 150, turf);
  g.box(76, 0, 138, 120, 2, 150, stonePaver);

  // Front jousting tilt-barrier rail on left & right turf wings (leaving central stair avenue wide open!)
  for (const [x0, x1] of [
    [20, 70],
    [126, 176],
  ]) {
    g.box(x0, 4, 144, x1, 13, 145, darkOak);
    g.box(x0, 14, 144, x1, 15, 145, goldSilk);
    for (let px = x0; px <= x1; px += 16) {
      g.box(px, 3, 143, px + 2, 17, 146, honeyOak);
    }
  }

  // 2. Front heraldic shield balustrade along z = 125..127 (leaving central entrance x = 76..120 open!)
  for (const [x0, x1] of [
    [18, 74],
    [122, 178],
  ]) {
    g.box(x0, 8, 125, x1, 10, 127, whiteStone);
    g.box(x0, 19, 125, x1, 21, 127, darkOak);
    for (let bx = x0 + 2; bx <= x1 - 2; bx += 6) {
      g.box(bx, 10, 126, bx + 1, 19, 126, whiteStone);
    }
    // Heraldic heater shields mounted on exterior balustrade face (+Z = 128)
    for (let sx = x0 + 10; sx <= x1 - 10; sx += 18) {
      for (let dy = -5; dy <= 5; dy += 1) {
        const hw = dy >= 0 ? 4 : Math.max(1, 4 + dy);
        g.box(
          sx - hw,
          15 + dy,
          128,
          sx + hw,
          15 + dy,
          129,
          (sx + dy) % 2 === 0 ? royalBlueSilk : goldSilk
        );
      }
      g.box(sx - 1, 14, 129, sx + 1, 17, 130, gildedMetal, MAT_METAL);
    }
  }

  // 3. Rear 4-tier stepped noble spectator seating & elevated central Royal Loggia (z = 20..70)
  // Leaves front promenade z = 74..124 x = 26..170 completely clear for spectator walking!
  g.box(18, 8, 18, 178, 38, 22, warmStone);
  for (let qx = 18; qx <= 176; qx += 26) {
    g.box(qx, 8, 17, qx + 3, 40, 23, darkQuoin);
  }
  for (let tier = 0; tier < 4; tier += 1) {
    const z0 = 23 + tier * 11;
    const z1 = z0 + 9;
    const topY = 28 - tier * 5;
    g.box(22, 8, z0, 174, topY - 2, z1, warmStone);
    // Split central aisle (x = 92..104) with crimson carpet steps
    g.box(24, topY - 1, z0 + 1, 90, topY, z1 - 1, honeyOak);
    g.box(106, topY - 1, z0 + 1, 172, topY, z1 - 1, honeyOak);
    g.box(24, topY + 1, z0 + 1, 90, topY + 1, z0 + 5, crimsonSilk);
    g.box(106, topY + 1, z0 + 1, 172, topY + 1, z0 + 5, crimsonSilk);
    g.box(92, 8, z0, 104, topY - 2, z1, crimsonSilk);
  }

  // Central Royal Sovereign Throne Dais at upper rear (x = 80..116, z = 22..44, y = 28..48)
  g.box(80, 28, 22, 116, 33, 44, stonePaver);
  g.box(82, 33, 23, 114, 34, 42, paint('tile', 0x991f29));
  // Twin royal high-backed chairs
  for (const tx of [91, 105]) {
    g.box(tx - 4, 34, 25, tx + 4, 39, 32, darkOak);
    g.box(tx - 4, 39, 25, tx + 4, 50, 27, crimsonSilk);
    g.box(tx - 5, 49, 25, tx + 5, 52, 27, gildedMetal, MAT_METAL);
  }

  // East Referee Judge's Desk & Suspended Bronze Tourney Start Bell (x = 142..166, z = 78..92)
  // Note: clearPassage will use x = 66..130, z = 75..123 so judge's desk sits cleanly to its east!
  g.box(144, 8, 80, 166, 20, 92, darkOak);
  g.box(142, 20, 78, 168, 22, 94, honeyOak);
  g.box(147, 22, 95, 149, 44, 97, darkOak);
  g.box(161, 22, 95, 163, 44, 97, darkOak);
  g.box(145, 43, 94, 165, 46, 98, darkOak);
  lathe(g, 155, 96, [[31, 6.0], [34, 4.5], [39, 3.5], [42, 1.5]], gildedMetal, MAT_METAL);
  g.ellipsoid(155, 30, 96, 1.5, 2.0, 1.5, ironMetal, MAT_METAL);

  // 4. 8 Fluted White-Stone & Gilded Colonnade Pillars (y = 8..84) supporting the Grand Marquee
  const pillarXs = [22, 68, 128, 174];
  const pillarZs = [20, 122];
  for (const px of pillarXs) {
    for (const pz of pillarZs) {
      g.box(px - 3, 8, pz - 3, px + 3, 15, pz + 3, darkQuoin);
      lathe(g, px, pz, [[15, 2.8], [76, 2.5], [80, 3.6]], whiteStone);
      g.box(px - 4, 80, pz - 4, px + 4, 83, pz + 4, gildedMetal, MAT_METAL);
      // Warm festival lantern hung inward on front pillars
      if (pz === 122) {
        g.box(px - 1, 58, pz + 3, px + 1, 60, pz + 7, ironMetal, MAT_METAL);
        g.box(px - 2, 52, pz + 6, px + 2, 58, pz + 9, 0xffcf66, MAT_GLOW);
      }
    }
  }
  // Carved timber & gold cornice ring-beam uniting all 8 pillars at y = 83..86
  g.box(18, 83, 17, 178, 86, 23, darkOak);
  g.box(18, 83, 119, 178, 86, 125, darkOak);
  g.box(19, 83, 17, 25, 86, 125, darkOak);
  g.box(171, 83, 17, 177, 86, 125, darkOak);

  // Scalloped royal-blue & sun-gold fabriclambrequin valances hanging around canopy eaves (y = 75..83)
  for (let x = 16; x <= 180; x += 1) {
    const scallop = 76 + Math.round(3.5 * Math.abs(Math.sin((x - 16) * 0.19)));
    const stripe = Math.floor((x - 16) / 7) % 3;
    const col = stripe === 0 ? royalBlueSilk : stripe === 1 ? ivorySilk : goldSilk;
    for (const vz of [16, 126]) {
      g.box(x, scallop, vz, x, 84, vz + 1, col);
    }
  }
  for (let z = 16; z <= 126; z += 1) {
    const scallop = 76 + Math.round(3.5 * Math.abs(Math.sin((z - 16) * 0.19)));
    const stripe = Math.floor((z - 16) / 7) % 3;
    const col = stripe === 0 ? royalBlueSilk : stripe === 1 ? ivorySilk : goldSilk;
    for (const vx of [16, 179]) {
      g.box(vx, scallop, z, vx + 1, 84, z, col);
    }
  }

  // 5. Grand Striped Morningstar Blue-Ivory-Gold Pointed Pavilion Canopy Roof (y = 85..126) + 3 Pennant Spires
  const cx = 98;
  const cz = 71;
  for (let z = 14; z <= 128; z += 1) {
    for (let x = 14; x <= 182; x += 1) {
      // Twin-peaked royal marquee ridge (peaks at x = 62 and x = 134, high central imperial crown at x = 98)
      const uRidge = Math.min(
        Math.hypot((x - 56) / 48, (z - cz) / 60),
        Math.hypot((x - 140) / 48, (z - cz) / 60),
        Math.hypot((x - cx) / 56, (z - cz) / 62) * 0.88
      );
      if (uRidge > 1.04) continue;
      const t = Math.min(1, uRidge);
      // Catenary tent-cloth swoop
      const hTent = Math.round(38 * Math.pow(1 - t, 1.35));
      const yTop = 85 + hTent;
      const yBot = Math.max(84, yTop - 3);
      const band = Math.floor((x + Math.round((z - cz) * 0.35)) / 8);
      const mCol =
        band % 4 === 0
          ? goldSilk
          : band % 2 === 0
            ? royalBlueSilk
            : ivorySilk;
      g.box(x, yBot, z, x, yTop, z, mCol);
    }
  }

  // Three gilded spire masts & fluttering crimson-gold tourney pennants atop marquee peaks
  for (const [sx, basePeakY] of [
    [56, 121],
    [98, 124],
    [140, 121],
  ]) {
    g.box(sx - 1, basePeakY - 3, cz - 1, sx + 1, basePeakY + 20, cz + 1, gildedMetal, MAT_METAL);
    g.ellipsoid(sx, basePeakY + 21, cz, 2.2, 2.2, 2.2, gildedMetal, MAT_METAL);
    for (let f = 0; f <= 16; f += 1) {
      const waveZ = cz + Math.round(Math.sin(f * 0.45) * 2);
      const halfH = Math.max(1, 5 - Math.floor(f * 0.28));
      g.box(
        sx + 2 + f,
        basePeakY + 12 - halfH,
        waveZ,
        sx + 2 + f,
        basePeakY + 12 + halfH,
        waveZ,
        f % 4 === 0 ? goldSilk : crimsonSilk
      );
    }
  }

  // Ensure clearPassage box is 100% unobstructed (x: 68..128, y: 8..48, z: 75..122)
  g.clearBox(68, 8, 75, 128, 48, 122);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'Morningstar royal jousting tiered viewing grandstand, heraldic promenade, and marquee canopy',
    deck: { x0: 20, x1: 176, z0: 20, z1: 126, y: 7 },
    clearPassage: { x0: 68, x1: 128, y0: 8, y1: 48, z0: 75, z1: 122 },
    canopyY: 85,
  };

  const h = finalizeGrounded(id, g, ctx, { civicStructureMeta, groundOffsetY: 0 });
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= 0.25;
    }
  }
  h.bounds.min.y = -0.25;
  h.bounds.max.y -= 0.25;
  return h;
}

/**
 * 2. 王都暖阳麦香烘焙茶坊可租商铺 (`c4_ms_prem_sunwheat_bakery_teahouse`)
 * Walkable 2-story `house()` (`hall` footprint >= 10x8m): warm ashlar & red kiln-brick ground-floor
 * bakery with built-in brick bread oven, pastry showcase counters, wheat-wreath signboard & blue-gold
 * awning, half-timbered upper tea-parlor loft with round tea tables, and steep slate roof.
 */
function buildSunwheatBakeryTeahouse(id, ctx) {
  const vs = 1 / 16;
  const a = 18;
  const b = 192; // (192 - 18 - 9) * 0.0625 = 10.3125m >= 10.0m hall requirement
  const c = 18;
  const d = 158; // (158 - 18 - 9) * 0.0625 = 8.1875m >= 8.0m hall requirement
  const mid = Math.floor((a + b) / 2); // 105
  const grade = 4;
  const plate = 98;

  const g = grid(214, 168, 186, vs);

  const warmStone = paint('ashlar', 0xd6c8b2);
  const redBrick = paint('ashlar', 0x9e4329);
  const creamPlaster = paint('plaster', 0xeadec6);
  const darkOak = paint('timber', 0x54341e);
  const honeyPlank = paint('timber', 0xa87444);
  const quarryTile = paint('tile', 0x9c6244);
  const slateRoof = paint('tile', 0x465463);
  const royalBlueSilk = paint('silk', 0x22438f);
  const goldSilk = paint('silk', 0xe0ae3a);
  const brass = paint('metal', 0xdca83e);
  const darkIron = paint('metal', 0x383e48);
  const briocheGlaze = paint('glaze', 0xd4842c);

  const stairs = { x: a + 10, z: d - 16, width: 18, treads: 16, run: 5, rise: 3 };
  const { x: sx, z: sz } = stairs;

  // 1. Ground-floor quarry-tile slab (y = 0..3) & 2nd-floor timber slab (y = 49..51) + joists
  g.box(a, 0, c, b, 3, d, quarryTile);
  g.box(a, 49, c, b, 51, d, honeyPlank);
  for (let z = c + 8; z < d - 4; z += 14) {
    g.box(a + 4, 46, z, b - 4, 48, z + 2, darkOak);
  }

  // Stairwell opening & 16 walkable treads (rise=3, run=5 -> 16*3 = 48 = 51 - 4 + 1)
  g.clearBox(sx - 2, 45, sz - 79, sx + 20, 52, sz);
  for (let i = 0; i < 16; i += 1) {
    const ty = 6 + i * 3;
    const tz = sz - i * 5;
    g.box(sx, ty - 5, tz - 4, sx + 17, ty, tz, honeyPlank);
    g.box(sx + 17, ty, tz - 2, sx + 18, ty + 14, tz - 1, darkOak);
    strand(g, [[sx + 18, ty + 13, tz], [sx + 18, ty + 16, tz - 5]], darkOak, 1);
  }
  for (const bx of [sx - 2, sx + 20]) {
    g.box(bx, 64, sz - 79, bx + 1, 65, sz + 1, darkOak);
    for (let z = sz - 79; z <= sz + 1; z += 6) {
      g.box(bx, 51, z, bx + 1, 64, z + 1, darkOak);
    }
  }

  // 2. Perimeter Walls: Warm Stone & Red-Brick Ground Floor (y = 4..50) + Cream Half-Timber Upper Loft (y = 51..98)
  for (const z of [c, d - 4]) {
    g.box(a, 4, z, b, 18, z + 4, warmStone);
    g.box(a, 19, z, b, 49, z + 4, redBrick);
    g.box(a, 50, z, b, plate, z + 4, creamPlaster);
  }
  for (const x of [a, b - 4]) {
    g.box(x, 4, c, x + 4, 18, d, warmStone);
    g.box(x, 19, c, x + 4, 49, d, redBrick);
    g.box(x, 50, c, x + 4, plate, d, creamPlaster);
  }

  // Stone quoins, belt courses & dark-oak half-timbered upper framing + diagonal braces
  for (const y of [4, 16, 48, 95]) {
    const m = y < 20 ? warmStone : darkOak;
    for (const z of [c - 1, d - 3]) g.box(a - 1, y, z, b + 1, y + 3, z + 4, m);
    for (const x of [a - 1, b - 3]) g.box(x, y, c, x + 4, y + 3, d, m);
  }
  for (const x of [a, b]) {
    for (const z of [c, d]) {
      g.box(x - 2, 3, z - 2, x + 2, plate, z + 2, darkOak);
      for (let y = 4; y < 48; y += 9) {
        g.box(x - 3, y, z - 3, x + 3, y + 4, z + 3, warmStone);
      }
    }
  }
  for (const z of [c, d]) {
    for (const x of [a + 28, mid - 24, mid + 24, b - 28]) {
      g.box(x - 1, 50, z, x + 1, 96, z + (z === d ? 1 : -1), darkOak);
    }
    strand(g, [[a + 6, 52, z], [a + 26, 94, z]], darkOak, 1);
    strand(g, [[b - 6, 52, z], [b - 26, 94, z]], darkOak, 1);
  }

  // 3. Mullioned Bakery & Teahouse Windows (`windowBay`) + Front Golden-Wheat Flowerboxes
  for (const z of [c, d]) {
    const s = z === d ? 1 : -1;
    for (const x of [a + 38, b - 38]) {
      for (const y of [20, 66]) {
        windowBay(g, x, y, z, darkOak, 0x22438f, s);
        if (s > 0) {
          g.box(x - 10, y - 5, d + 1, x + 10, y - 3, d + 5, darkOak);
          for (let wx = -8; wx <= 8; wx += 3) {
            g.box(x + wx, y - 2, d + 3, x + wx, y + 2, d + 3, goldSilk);
          }
        }
      }
    }
  }
  // East & West flank mullion windows
  for (const x of [a, b]) {
    for (const z of [c + 34, d - 34]) {
      for (const y of [22, 67]) {
        g.clearBox(x - 5, y, z - 8, x + 5, y + 15, z + 8);
        g.box(x, y, z - 8, x, y + 15, z + 8, 0xffd27a, MAT_GLASS);
        for (const j of [-8, -4, 0, 4, 8]) g.box(x - 1, y, z + j, x + 1, y + 15, z + j, darkOak);
        for (const h of [-2, 8, 16]) g.box(x - 2, y + h, z - 10, x + 2, y + h + 1, z + 10, darkOak);
      }
    }
  }

  // 4. Steep Slate Pitched Roof via `lockRoof` + Exposed Eave Rafters & Red-Brick Bakery Chimney
  for (let x = a; x <= b; x += 12) {
    g.box(x, 94, c - 7, x + 2, 97, d + 7, darkOak);
  }
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 42,
    hip: false,
    kick: 6,
    sag: 0,
    cover: slateRoof,
    wall: creamPlaster,
    over: 8,
  });

  // 5. Ground-Floor Built-In Red-Brick Bread Oven & Tall Chimney (x = mid - 18, z = c + 5)
  const ox = mid - 14;
  const oz = c + 5;
  g.box(ox - 16, 4, oz, ox + 16, 46, oz + 15, redBrick);
  for (let i = -9; i <= 9; i += 1) {
    const archY = 18 + Math.round(Math.sqrt(81 - i * i));
    g.clearBox(ox + i, 8, oz + 4, ox + i, archY, oz + 16);
  }
  g.box(ox - 17, 32, oz + 14, ox + 17, 35, oz + 18, darkOak);
  g.box(ox - 8, 8, oz + 6, ox + 8, 10, oz + 13, 0xff7b24, MAT_GLOW);
  g.ellipsoid(ox - 3, 11, oz + 10, 3, 2, 3, briocheGlaze);
  g.ellipsoid(ox + 4, 11, oz + 10, 3, 2, 3, briocheGlaze);
  // Chimney shaft piercing 2nd floor & roof cleanly
  g.box(ox - 7, 46, oz, ox + 7, 154, oz + 12, redBrick);
  g.box(ox - 9, 150, oz - 2, ox + 9, 154, oz + 14, warmStone);
  g.clearBox(ox - 4, 151, oz + 3, ox + 4, 156, oz + 9);

  // Ground-Floor Bakery Pastry Counter (east side x = mid + 24..b - 10, z = c + 28..c + 42)
  g.box(mid + 22, 4, c + 28, b - 12, 18, c + 40, darkOak);
  g.box(mid + 20, 18, c + 26, b - 10, 20, c + 42, honeyPlank);
  for (let lx = mid + 26; lx <= b - 16; lx += 10) {
    g.ellipsoid(lx, 22, c + 34, 3.5, 2.2, 2.5, briocheGlaze);
  }
  lathe(g, b - 18, c + 34, [[21, 3], [25, 1.5], [27, 4]], brass, MAT_METAL);
  // Ground-Floor Tea Table & Stools (east-front x = b - 34, z = d - 38)
  lathe(g, b - 34, d - 38, [[4, 5], [6, 2], [16, 2], [18, 10]], honeyPlank);
  for (const sxOff of [-13, 13]) {
    g.box(b - 34 + sxOff - 3, 4, d - 38 - 3, b - 34 + sxOff + 3, 11, d - 38 + 3, darkOak);
  }

  // 2nd-Floor Teahouse Salon: 2 Round Tea Tables, Cushioned Chairs & Tea Cabinet (east half)
  g.box(b - 14, 52, c + 12, b - 6, 88, c + 44, darkOak);
  for (const tz of [c + 38, d - 38]) {
    const tx = mid + 32;
    lathe(g, tx, tz, [[52, 5], [54, 2], [64, 2], [66, 11]], honeyPlank);
    lathe(g, tx, tz, [[67, 2.5], [71, 3.0], [73, 1.2]], brass, MAT_METAL);
    for (const dir of [-15, 15]) {
      g.box(tx + dir - 3, 52, tz - 4, tx + dir + 3, 60, tz + 4, darkOak);
      g.box(tx + dir - 3, 60, tz - 4, tx + dir + 3, 62, tz + 4, royalBlueSilk);
    }
  }

  // 6. Front Shopfront Threshold, Striped Blue-Gold Street Awning & Golden-Wheat Wreath Signboard
  // Step platform at y = 0..3 outside doorway (`d - 6 .. d + 14`)
  g.box(mid - 24, 0, d - 6, mid + 24, 3, d + 14, warmStone);
  // Carve unobstructed 29 x 38 doorway (`x = mid - 14 .. mid + 14`, `y = 4 .. 41`, `z = d - 6 .. d + 5`)
  g.clearBox(mid - 14, 4, d - 6, mid + 14, 41, d + 5);
  for (const s of [-1, 1]) {
    g.box(mid + s * 16 - 2, 4, d - 3, mid + s * 16 + 2, 43, d + 2, darkOak);
  }
  g.box(mid - 18, 42, d - 2, mid + 18, 45, d + 2, darkOak);

  // Sloped Morningstar blue-and-gold striped bakery awning above doorway (y = 46..54, z = d + 1..d + 16)
  for (let dz = 1; dz <= 16; dz += 1) {
    const ay = 53 - Math.floor(dz * 0.38);
    for (let x = mid - 34; x <= mid + 34; x += 1) {
      const stripe = Math.floor((x - (mid - 34)) / 6) % 2 === 0;
      g.box(x, ay, d + dz, x, ay + 1, d + dz, stripe ? royalBlueSilk : goldSilk);
    }
  }
  // Wrought-iron bracket & hanging golden-wheat wreath signboard at front-right (`x = mid + 24`)
  g.box(mid + 24, 38, d + 1, mid + 25, 40, d + 15, darkIron, MAT_METAL);
  for (let deg = 0; deg < 360; deg += 12) {
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(
      mid + 24,
      Math.round(30 + Math.sin(rad) * 5.5),
      Math.round(d + 10 + Math.cos(rad) * 5.5),
      1.2,
      1.5,
      1.5,
      brass,
      MAT_METAL
    );
  }

  // Final safety sweep keeping doorway (`mid-14..mid+14, y=4..41, z=d-6..d+4`) 100% clear
  g.clearBox(mid - 14, 4, d - 6, mid + 14, 41, d + 4);

  const interiorMeta = {
    floors: [0, 3],
    rooms: ['麦香烘焙坊与茶点柜台', '二楼暖阳雅座茶室'],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: b - 34, z: d - 38 },
      { floor: 1, x: mid + 32, z: c + 38 },
    ],
    doorClearanceMeters: { width: 29 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [3, 3],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };

  const h = finalizeGrounded(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= 0.25;
    }
  }
  h.bounds.min.y = -0.25;
  h.bounds.max.y -= 0.25;
  return h;
}

/* ==========================================================================
 * GROUP B: 2 FURNISHINGS & INTERIORS (`0.017m`)
 * ========================================================================== */

/**
 * 3. 红砖拱顶柴火麦香烤面包炉 (`c4_ms_furn_brick_dome_bread_oven`)
 * ~1.96m tall vaulted red-brick woodfired bakery oven on stone firewood-storage base packed with
 * split firewood, glowing orange hearth fire, brass flue damper, long wooden peel & fresh boules.
 */
function buildBrickDomeBreadOven(id, ctx) {
  const g = grid(88, 120, 78, 0.017);
  const ashlar = paint('ashlar', 0xc8bca8);
  const darkStone = paint('ashlar', 0x7c7468);
  const kilnBrick = paint('ashlar', 0xa64024);
  const darkBrick = paint('ashlar', 0x782c18);
  const hearthTile = paint('tile', 0x8f5638);
  const darkOak = paint('timber', 0x4f321e);
  const peelWood = paint('timber', 0xb8864b);
  const logEnd = paint('endgrain', 0xc99658);
  const brass = paint('metal', 0xdca942);
  const iron = paint('metal', 0x3a404a);
  const breadCrust = paint('glaze', 0xd4832a);

  const cx = 44;
  const cz = 37;

  // 1. Dressed stone base (y = 0..42) with arched front firewood storage bay packed with split logs
  stampChamferPlinth(g, 10, 0, 10, 78, 5, 66, 3, darkStone);
  g.box(12, 5, 12, 76, 40, 62, ashlar);
  for (const qx of [12, 73]) {
    for (const qz of [12, 59]) {
      g.box(qx, 5, qz, qx + 3, 40, qz + 3, darkStone);
    }
  }
  // Arched lower firewood bay opening (+Z = 30..63)
  for (let dx = -18; dx <= 18; dx += 1) {
    const archTop = 24 + Math.round(Math.sqrt(Math.max(0, 324 - dx * dx)) * 0.55);
    g.clearBox(cx + dx, 5, 28, cx + dx, archTop, 63);
  }
  // Stacked split-oak firewood logs inside the lower arch
  for (let row = 0; row < 3; row += 1) {
    const ly = 8 + row * 6;
    for (let lx = cx - 13; lx <= cx + 13; lx += 7) {
      if (Math.abs(lx - cx) > 15 - row * 2) continue;
      for (let z = 30; z <= 58; z += 1) {
        g.ellipsoid(lx + (row % 2) * 2, ly, z, 2.8, 2.6, 1.0, z >= 57 ? logEnd : darkOak);
      }
    }
  }

  // 2. Overhanging dark-oak & quarry-tile baker's hearth counter slab (y = 40..45)
  g.box(8, 40, 8, 80, 43, 68, darkOak);
  g.box(10, 43, 10, 78, 45, 66, hearthTile);

  // 3. True hemispherical/vaulted red-brick bread dome (y = 45..84) + arched brick portal hood
  for (let y = 45; y <= 84; y += 1) {
    const ny = (y - 45) / 39;
    const rFactor = Math.sqrt(Math.max(0, 1 - ny * ny));
    const rx = 31 * rFactor;
    const rz = 25 * rFactor;
    for (let z = 11; z <= 60; z += 1) {
      for (let x = 12; x <= 76; x += 1) {
        const d2 = Math.pow((x - cx) / Math.max(1, rx), 2) + Math.pow((z - (cz - 3)) / Math.max(1, rz), 2);
        if (d2 <= 1.0) {
          g.set(x, y, z, (y + x) % 11 === 0 ? darkBrick(x, y, z) : kilnBrick(x, y, z));
        }
      }
    }
  }
  // Projecting brick tunnel mouth at +Z (z = 46..61, y = 45..70)
  for (let dx = -16; dx <= 16; dx += 1) {
    const outerTop = 58 + Math.round(Math.sqrt(Math.max(0, 256 - dx * dx)) * 0.65);
    g.box(cx + dx, 45, 46, cx + dx, outerTop, 60, Math.abs(dx) >= 13 ? darkBrick : kilnBrick);
  }
  // Carve glowing baking chamber interior & arched hearth opening
  for (let dx = -11; dx <= 11; dx += 1) {
    const innerTop = 55 + Math.round(Math.sqrt(Math.max(0, 121 - dx * dx)) * 0.65);
    g.clearBox(cx + dx, 46, 24, cx + dx, innerTop, 62);
  }
  // Cast-iron threshold plate, glowing woodfire coal bed & baking loaves inside chamber
  g.box(cx - 12, 45, 58, cx + 12, 46, 62, iron, MAT_METAL);
  g.box(cx - 10, 46, 26, cx + 10, 48, 42, 0xff6e1a, MAT_GLOW);
  for (const fx of [-6, 0, 6]) {
    g.ellipsoid(cx + fx, 50, 33, 2.6, 3.4, 2.6, 0xffba38, MAT_GLOW);
  }
  g.ellipsoid(cx - 5, 48, 48, 3.8, 2.6, 3.8, breadCrust);
  g.ellipsoid(cx + 5, 48, 49, 3.8, 2.6, 3.8, breadCrust);

  // 4. Tall red-brick chimney stack (y = 74..115) with brass flue collar & damper handle
  g.box(cx - 9, 72, cz - 11, cx + 9, 111, cz + 5, kilnBrick);
  g.box(cx - 11, 111, cz - 13, cx + 11, 115, cz + 7, darkBrick);
  g.clearBox(cx - 5, 108, cz - 7, cx + 5, 116, cz + 1);
  g.box(cx - 10, 90, cz - 12, cx + 10, 93, cz + 6, brass, MAT_METAL);
  strand(g, [[cx + 9, 86, cz + 4], [cx + 16, 86, cz + 8]], brass, 1.3, MAT_METAL);
  g.ellipsoid(cx + 17, 86, cz + 9, 2.2, 2.2, 1.4, brass, MAT_METAL);

  // 5. Fresh golden scored country boules on front ledge + long-handled wooden baker's peel leaning at right
  g.ellipsoid(21, 48, 60, 4.5, 3.0, 4.2, breadCrust);
  g.set(21, 51, 60, 0xf7e6c4);
  // Long wooden peel paddle leaning from floor (x=79, y=0, z=58) up against oven shoulder (x=72, y=82, z=44)
  for (let py = 0; py <= 18; py += 1) {
    const halfW = py < 3 ? 4 : py < 15 ? 6 : 3;
    g.box(78 - halfW, 2 + py, 59, 78 + halfW, 2 + py, 60, peelWood);
  }
  strand(g, [[78, 20, 59], [75, 54, 52], [72, 86, 46]], peelWood, 1.4, MAT_MATTE);

  return finalizeGrounded(id, g, ctx);
}

/**
 * 4. 狮鹫纹章骑枪板甲陈列架 (`c4_ms_furn_heraldic_lance_armor_rack`)
 * ~2.14m tall heavy carved-oak vertical armament display stand with twin spiral blue-white
 * jousting lances on left & right, central gilded shoulder/breastplate & visored helm, and griffin heater shield.
 */
function buildHeraldicLanceArmorRack(id, ctx) {
  const g = grid(92, 128, 48, 0.017);
  const darkOak = paint('timber', 0x452b1a);
  const carvedOak = paint('timber', 0x754c2e);
  const royalBlue = paint('silk', 0x1e3f8f);
  const ivoryPaint = paint('plaster', 0xf0e8d5);
  const crimsonVelvet = paint('silk', 0x8a1c26);
  const polishedSteel = paint('metal', 0xc9d4e0);
  const darkSteel = paint('metal', 0x5c6878);
  const gildedBrass = paint('metal', 0xe0ad3e);

  const cx = 46;
  const cz = 24;

  // 1. Heavy carved-oak trestle plinth & twin front brass-handled storage drawers (y = 0..18, z = 6..42 -> spanZ = 37 >= 32!)
  stampChamferPlinth(g, 8, 0, 6, 84, 5, 42, 3, darkOak);
  g.box(12, 5, 10, 80, 16, 38, carvedOak);
  g.box(10, 16, 8, 82, 18, 40, darkOak);
  for (const dx of [24, 60]) {
    relief(g, dx - 9, 7, 38, 18, 7, darkOak);
    g.box(dx - 2, 10, 39, dx + 2, 11, 40, gildedBrass, MAT_METAL);
  }

  // Twin turned oak side columns, diagonal foot buttresses & carved Gothic arch crest header (y = 18..104)
  for (const sx of [-1, 1]) {
    const px = cx + sx * 26;
    g.box(px - 2, 18, cz - 3, px + 2, 98, cz + 3, darkOak);
    strand(g, [[px, 18, cz + 13], [px, 34, cz + 3]], darkOak, 1.8, MAT_MATTE);
    strand(g, [[px, 18, cz - 13], [px, 34, cz - 3]], darkOak, 1.8, MAT_MATTE);
  }
  // Royal-azure & carved-oak heraldic backboard (x = 22..70, y = 18..102, z = cz - 4..cz - 2)
  for (let y = 18; y <= 102; y += 1) {
    const archTrim = y > 90 ? Math.round((y - 90) * 1.3) : 0;
    for (let x = 22 + archTrim; x <= 70 - archTrim; x += 1) {
      const frame = x <= 25 + archTrim || x >= 67 - archTrim || y >= 99;
      g.box(x, y, cz - 4, x, y, cz - 2, frame ? darkOak : royalBlue);
    }
  }
  g.ellipsoid(cx, 104, cz - 3, 4.5, 4.5, 2.2, gildedBrass, MAT_METAL);

  // 2. Central Armor Dummy: Griffin Heater Shield (y = 24..48), Gilded Cuirass & Pauldrons (y = 52..80), Visored Helm (y = 83..98)
  g.box(cx - 3, 18, cz - 1, cx + 3, 86, cz + 2, carvedOak);
  // Triangular Griffin Heraldic Heater Shield hung at lower center (+Z = cz + 3..cz + 6)
  for (let dy = -13; dy <= 12; dy += 1) {
    const y = 36 + dy;
    const hw = dy >= 0 ? 11 : Math.max(1, Math.round(11 * (1 + dy / 14)));
    for (let dx = -hw; dx <= hw; dx += 1) {
      const border = Math.abs(dx) >= hw - 1 || dy >= 11;
      const griffinCrest =
        (Math.abs(dx) <= 2 && Math.abs(dy) <= 6) ||
        (dy >= 1 && dy <= 6 && Math.abs(Math.abs(dx) - (dy + 1)) <= 1.5);
      g.box(
        cx + dx,
        y,
        cz + 3,
        cx + dx,
        y,
        cz + 5,
        border || griffinCrest ? gildedBrass : royalBlue,
        border || griffinCrest ? MAT_METAL : MAT_MATTE
      );
    }
  }

  // Polished steel & gilded-border tourney breastplate + layered gilded pauldrons (y = 54..79)
  for (let y = 54; y <= 78; y += 1) {
    const t = (y - 54) / 24;
    const rx = 8.5 + Math.sin(t * Math.PI) * 3.5;
    const rz = 5.8 + Math.sin(t * Math.PI) * 2.0;
    for (let dz = -4; dz <= Math.ceil(rz); dz += 1) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
        const d2 = Math.pow(dx / rx, 2) + Math.pow(dz / rz, 2);
        if (d2 > 1.0 || d2 < 0.55) continue;
        const trim = y <= 55 || y >= 77 || (Math.abs(dx) <= 2 && dz > 3);
        g.set(
          cx + dx,
          y,
          cz + 2 + dz,
          trim ? gildedBrass(cx + dx, y, cz + dz) : polishedSteel(cx + dx, y, cz + dz),
          MAT_METAL
        );
      }
    }
  }
  for (const sx of [-1, 1]) {
    for (let lame = 0; lame < 3; lame += 1) {
      g.ellipsoid(
        cx + sx * (13 + lame),
        76 - lame * 3,
        cz + 2,
        4.2,
        2.5,
        5.5,
        lame === 0 ? gildedBrass : polishedSteel,
        MAT_METAL
      );
    }
  }

  // Frog-mouth / visored tourney helm with royal-blue & crimson crest plume (y = 82..100)
  lathe(g, cx, cz + 2, [[82, 5.2], [87, 6.2], [92, 5.8], [96, 3.2]], polishedSteel, MAT_METAL);
  g.box(cx - 5, 88, cz + 6, cx + 5, 91, cz + 10, gildedBrass, MAT_METAL);
  g.clearBox(cx - 4, 90, cz + 8, cx + 4, 90, cz + 10); // visor sight slit
  strand(g, [[cx, 96, cz + 2], [cx, 102, cz - 1], [cx, 97, cz - 5]], crimsonVelvet, 2.2, MAT_MATTE);

  // 3. Twin tall spiral blue-and-ivory painted jousting lances mounted vertically on outer brackets (y = 18..125)
  for (const sx of [-1, 1]) {
    const lx = cx + sx * 33;
    // Oak bracket arms linking lance socket to main rack post
    g.box(Math.min(lx - 3, cx + sx * 26), 18, cz - 3, Math.max(lx + 3, cx + sx * 26), 21, cz + 3, darkOak);
    g.box(Math.min(lx - 2, cx + sx * 26), 62, cz - 2, Math.max(lx + 2, cx + sx * 26), 64, cz + 2, darkOak);

    // Lance butt, grip, conical steel vamplate (y = 38..45) & helical blue-ivory shaft (y = 21..120)
    lathe(g, lx, cz, [[21, 2.6], [30, 2.2], [36, 1.5]], carvedOak);
    lathe(g, lx, cz, [[37, 5.6], [41, 3.8], [44, 2.4]], polishedSteel, MAT_METAL);
    for (let y = 45; y <= 119; y += 1) {
      const r = Math.max(1.1, 2.3 - ((y - 45) / 74) * 1.1);
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dz) > r) continue;
          const ang = Math.atan2(dz, dx);
          const spiral = ((Math.round((ang / (Math.PI * 2)) * 8) + Math.floor(y / 3)) % 4 + 4) % 4;
          const col = spiral < 2 ? royalBlue : ivoryPaint;
          g.set(lx + dx, y, cz + dz, col(lx + dx, y, cz + dz));
        }
      }
    }
    // Blunted golden coronet crown tip (y = 120..125) & fluttering pennant (`drape`)
    lathe(g, lx, cz, [[120, 2.2], [123, 2.8]], gildedBrass, MAT_METAL);
    for (const [px, pz] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
      g.box(lx + px, 123, cz + pz, lx + px, 125, cz + pz, darkSteel, MAT_METAL);
    }
    drape(
      g,
      10,
      14,
      (iu, iv) => [
        clampInt(lx + sx * (1 + iu * 0.7), 3, g.dimX - 4),
        clampInt(117 - iv - Math.round(iu * 0.4), 20, g.dimY - 4),
        clampInt(cz + Math.round(Math.sin(iu * 0.6) * 2), 3, g.dimZ - 4),
      ],
      (x, y, z) => (y % 5 === 0 ? crimsonVelvet(x, y, z) : royalBlue(x, y, z)),
      MAT_MATTE
    );
  }

  return finalizeGrounded(id, g, ctx);
}

/* ==========================================================================
 * GROUP C: 4 CHAMPION ARMOR, HARVEST BREECHES, LANCE & HERALD TRUMPET
 * ========================================================================== */

/**
 * 5. 皇家比武金线刻花胸甲礼衣 (`c4_ms_garment_tourney_champion_plate_cuirass`)
 * Wooden armorer stand, waist-cinched polished steel breast/backplate with gilded sun-wheat
 * relief crest, articulated winged pauldrons & tassets, and royal-blue velvet lining collar & skirt.
 */
function buildTourneyChampionCuirass(id, ctx) {
  const g = grid(72, 122, 46, 0.009);
  const darkOak = paint('timber', 0x452b1a);
  const warmOak = paint('timber', 0x784e2f);
  const royalVelvet = paint('silk', 0x1e3f8f);
  const crimsonLining = paint('silk', 0x851c26);
  const leatherStrap = paint('timber', 0x593620);
  const polishedSteel = paint('metal', 0xcfd9e6);
  const flutedSteel = paint('metal', 0x8e9cad);
  const gildedGold = paint('metal', 0xe3af3e);

  const cx = 36;
  const cz = 23;

  // 1. Turned dark-oak armorer display stand (y = 0..116)
  lathe(g, cx, cz, [[0, 14], [4, 13], [8, 7], [13, 3.5], [108, 2.8], [115, 4.0]], darkOak);
  g.box(cx - 19, 92, cz - 3, cx + 19, 96, cz + 3, warmOak);

  // 2. Royal-azure quilted velvet under-doublet skirt (`drape` pleated valance y = 32..56) & padded collar
  for (const sideZ of [-1, 1]) {
    drape(
      g,
      32,
      24,
      (iu, iv) => {
        const u = (iu / 32) * 2 - 1;
        const v = iv / 24;
        const rx = 13 + v * 4.5;
        const rz = 8.5 + v * 2.5 + Math.cos(u * Math.PI * 4) * 1.4;
        return [
          clampInt(cx + u * rx, 4, g.dimX - 5),
          clampInt(56 - iv, 20, g.dimY - 5),
          clampInt(cz + sideZ * rz * (1 - 0.25 * u * u), 4, g.dimZ - 5),
        ];
      },
      (x, y, z) => (y <= 34 ? crimsonLining(x, y, z) : royalVelvet(x, y, z)),
      MAT_MATTE
    );
  }
  // Connect under-doublet solidly to central stand post & upper velvet gorget collar (y = 95..104)
  g.box(cx - 12, 52, cz - 8, cx + 12, 58, cz + 8, royalVelvet);
  lathe(g, cx, cz, [[95, 9.0], [100, 7.5], [104, 7.8]], royalVelvet);
  lathe(g, cx, cz, [[103, 8.0], [104, 8.0]], crimsonLining);

  // 3. Waist-cinched anatomical peascod steel cuirass (breastplate + backplate, y = 55..97, MAT_METAL)
  for (let y = 55; y <= 97; y += 1) {
    const t = (y - 55) / 42; // 0 at waist, ~0.68 at broad chest, 1 at collarbone
    const waistCinch =
      t < 0.22
        ? 0.80 + (0.22 - t) * 0.55
        : 0.80 + Math.sin(((t - 0.22) / 0.78) * Math.PI * 0.78) * 0.36;
    const rx = 15.5 * waistCinch;
    const rz = 10.5 * waistCinch;

    for (let deg = 0; deg < 360; deg += 3) {
      // Armhole cutouts near upper flanks (t > 0.56 around 0 deg and 180 deg)
      if (t > 0.58 && (Math.abs(deg) < 28 || Math.abs(deg - 180) < 28 || deg > 332)) continue;
      // Neck cutout at top
      if (t > 0.90 && ((deg > 55 && deg < 125) || (deg > 245 && deg < 295))) continue;

      const rad = (deg * Math.PI) / 180;
      const peascod = deg > 20 && deg < 160 ? Math.sin(rad) * (1 - Math.abs(t - 0.42)) * 2.2 : 0;
      const px = Math.round(cx + Math.cos(rad) * rx);
      const pz = Math.round(cz + Math.sin(rad) * rz + peascod);

      const isGoldBorder =
        y <= 57 ||
        y >= 95 ||
        (t > 0.56 && (Math.abs(deg - 30) <= 4 || Math.abs(deg - 150) <= 4));
      const isCenterRidge = Math.abs(deg - 90) <= 4;
      const col = isGoldBorder ? gildedGold : isCenterRidge ? polishedSteel : deg % 18 === 0 ? flutedSteel : polishedSteel;
      g.ellipsoid(px, y, pz, 1.3, 1.1, 1.3, col, MAT_METAL);
    }
  }
  // Leather side-buckle straps uniting breastplate and backplate
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 13, 66, cz - 3, cx + sx * 15, 69, cz + 3, leatherStrap);
  }

  // Raised gilded sun-and-wheat-sheaf relief emblem across chest front (+Z)
  g.ellipsoid(cx, 79, cz + 13, 4.8, 5.5, 1.6, gildedGold, MAT_METAL);
  for (let k = 0; k < 8; k += 1) {
    const a = (k * Math.PI) / 4;
    strand(
      g,
      [
        [cx, 79, cz + 13],
        [Math.round(cx + Math.cos(a) * 7), Math.round(79 + Math.sin(a) * 7), cz + 12],
      ],
      gildedGold,
      0.8,
      MAT_METAL
    );
  }

  // 4. Articulated 4-lame gilded-edge steel pauldrons + besagew rondels + 3-lame waist tassets
  for (const sx of [-1, 1]) {
    for (let lame = 0; lame < 4; lame += 1) {
      const py = 95 - lame * 4;
      const px = cx + sx * (17 + lame * 1.5);
      for (let deg = -20; deg <= 200; deg += 10) {
        const rad = (deg * Math.PI) / 180;
        const lx = Math.round(px + sx * Math.cos(rad * 0.5) * 4.5);
        const lz = Math.round(cz + Math.cos(rad) * 8.5);
        const isEdge = lame === 0 || deg <= -10 || deg >= 190;
        g.ellipsoid(lx, py, lz, 1.5, 1.8, 1.5, isEdge ? gildedGold : polishedSteel, MAT_METAL);
      }
    }
    // Besagew sun-rondel shielding armpit
    g.ellipsoid(cx + sx * 13, 86, cz + 10, 3.2, 3.2, 1.4, gildedGold, MAT_METAL);

    // Articulated 3-lame front thigh tassets hanging from fauld (y = 42..55)
    for (let tl = 0; tl < 3; tl += 1) {
      const ty = 53 - tl * 4;
      g.box(
        cx + sx * 3,
        ty - 2,
        cz + 10 + tl,
        cx + sx * 12,
        ty,
        cz + 11 + tl,
        tl === 2 ? gildedGold : polishedSteel,
        MAT_METAL
      );
    }
  }

  return finalizeGrounded(id, g, ctx);
}

/**
 * 6. 金穗秋收丝带马裤 (`c4_ms_garment_harvest_wheat_ribbon_breeches`)
 * Upright wooden attire display stand, golden-brown & royal-azure paned lantern-cut cavalier
 * riding breeches, wide crimson-leather cummerbund with gold buckle, draped wheat-ribbon sashes & knee leathers.
 */
function buildHarvestRibbonBreeches(id, ctx) {
  const g = grid(66, 116, 42, 0.009);
  const walnutStand = paint('timber', 0x452b1a);
  const buckskinKnee = paint('fur', 0x8f6239);
  const crimsonBelt = paint('silk', 0x8f1d28);
  const royalBlueCloth = paint('silk', 0x1f408c);
  const harvestGoldSatin = paint('silk', 0xd69b32);
  const goldBuckle = paint('metal', 0xe3b142);

  const cx = 33;
  const cz = 21;

  // 1. Turned walnut display plinth, twin boot-tree leg posts & upper hip form (y = 0..108)
  stampChamferPlinth(g, 14, 0, 10, 52, 5, 32, 3, walnutStand);
  for (const sx of [-1, 1]) {
    lathe(g, cx + sx * 9, cz, [[5, 3.6], [14, 2.8], [76, 3.2]], walnutStand);
  }
  g.box(cx - 12, 74, cz - 4, cx + 12, 82, cz + 4, walnutStand);
  lathe(g, cx, cz, [[82, 4.0], [102, 2.5], [108, 4.2]], walnutStand);

  // 2. Sculpted cavalier riding breeches: buttoned calf cuffs (y = 16..38), buckskin knee guards (y = 38..48),
  //    and lantern-paned royal-blue & harvest-gold puffed upper thighs (y = 48..78)
  for (const sx of [-1, 1]) {
    const lx = cx + sx * 9;
    // Fitted lower calf riding breeches & gold side-buttons
    for (let y = 16; y <= 38; y += 1) {
      const r = 4.6 + ((y - 16) / 22) * 1.4;
      g.ellipsoid(lx, y, cz, r, 1.0, r + 0.5, y <= 19 ? harvestGoldSatin : royalBlueCloth);
      if (y % 4 === 0) {
        g.set(Math.round(lx + sx * (r + 1)), y, cz + 1, goldBuckle(lx, y, cz), MAT_METAL);
      }
    }
    // Contoured buckskin saddle-patch knee guards (y = 38..48)
    for (let y = 38; y <= 48; y += 1) {
      g.ellipsoid(lx, y, cz, 6.2, 1.0, 6.6, buckskinKnee);
      g.box(lx - sx * 6, y, cz - 3, lx - sx * 5, y, cz + 3, buckskinKnee);
    }
    // Lantern-paned puffed trunk-hose thighs (y = 48..78): 8 raised royal-blue panes over puffed golden satin!
    for (let y = 48; y <= 78; y += 1) {
      const t = (y - 48) / 30;
      const puff = Math.sin(t * Math.PI) * 4.2;
      const rInner = 6.5 + puff * 0.78;
      const rPane = 7.2 + puff;
      g.ellipsoid(lx, y, cz, rInner, 1.0, rInner + 0.6, harvestGoldSatin);
      for (let p = 0; p < 8; p += 1) {
        const ang = (p * Math.PI) / 4;
        const px = Math.round(lx + Math.cos(ang) * rPane);
        const pz = Math.round(cz + Math.sin(ang) * (rPane + 0.6));
        g.ellipsoid(px, y, pz, 1.6, 1.1, 1.6, royalBlueCloth);
      }
    }
  }

  // 3. Tailored pelvis yoke & wide sculpted crimson-leather waist cummerbund + chased gold buckle (y = 75..95)
  for (let y = 75; y <= 85; y += 1) {
    g.ellipsoid(cx, y, cz, 16.5, 1.1, 10.2, royalBlueCloth);
  }
  for (let y = 84; y <= 95; y += 1) {
    const cinch = 15.8 - Math.abs(y - 89.5) * 0.18;
    g.ellipsoid(cx, y, cz, cinch, 1.0, 9.8, y === 84 || y === 95 ? harvestGoldSatin : crimsonBelt);
  }
  // Ornate chased gold wheat-sheaf front belt buckle (MAT_METAL strictly on hardware!)
  g.box(cx - 5, 86, cz + 9, cx + 5, 93, cz + 11, goldBuckle, MAT_METAL);
  g.clearBox(cx - 2, 88, cz + 10, cx + 2, 91, cz + 11);
  g.box(cx - 1, 89, cz + 10, cx + 1, 90, cz + 12, goldBuckle, MAT_METAL);

  // 4. Fluttering harvest-wheat & crimson tourney ribbon sashes (`drape`) cascading down both hips (y = 42..86)
  for (const sx of [-1, 1]) {
    drape(
      g,
      10,
      40,
      (iu, iv) => {
        const u = iu / 10; // front-to-back ribbon width
        const v = iv / 40; // top waist -> bottom tassel
        const flareX = cx + sx * (16 + Math.sin(v * Math.PI * 1.4) * 4.5 + v * 3.0);
        const waveZ = cz - 4 + u * 9 + Math.sin(v * Math.PI * 2.2) * 2.0;
        return [
          clampInt(flareX, 3, g.dimX - 4),
          clampInt(86 - iv, 12, g.dimY - 4),
          clampInt(waveZ, 3, g.dimZ - 4),
        ];
      },
      (x, y, z) =>
        y <= 50
          ? harvestGoldSatin(x, y, z)
          : (z + y) % 7 <= 2
            ? harvestGoldSatin(x, y, z)
            : crimsonBelt(x, y, z),
      MAT_MATTE
    );
    // Gold aglet tips on the lower ribbon fringe
    g.set(cx + sx * 19, 45, cz, goldBuckle(cx, 45, cz), MAT_METAL);
  }

  return finalizeGrounded(id, g, ctx);
}

/**
 * 7. 王冠护手比武彩带骑枪 (`c4_ms_wep_blunted_coronet_tourney_lance`)
 * Forged black-iron & oak list-stand, flared conical steel Vamplate hand-shield, royal-azure &
 * sun-gold helical painted white-ash lance shaft, 3-prong blunted coronet steel head & draped ribbon.
 */
function buildCoronetTourneyLance(id, ctx) {
  const g = grid(44, 228, 38, 0.0095);
  const forgedIron = paint('metal', 0x3b424d);
  const brightSteel = paint('metal', 0xcfd9e6);
  const gildedBrass = paint('metal', 0xe3af3e);
  const ashWood = paint('timber', 0xe8dec6);
  const gripLeather = paint('fur', 0x4d301d);
  const royalBlue = paint('silk', 0x1e3f8f);
  const goldPaint = paint('silk', 0xdfa836);
  const crimsonRibbon = paint('silk', 0x9c202b);

  const cx = 20;
  const cz = 19;

  // 1. Forged black-iron & oak tourney lance display stand (y = 0..26)
  stampChamferPlinth(g, 6, 0, 6, 34, 4, 32, 3, gripLeather);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      strand(
        g,
        [
          [cx + sx * 11, 4, cz + sz * 10],
          [cx + sx * 5, 16, cz + sz * 5],
          [cx + sx * 4, 25, cz + sz * 4],
        ],
        forgedIron,
        1.4,
        MAT_METAL
      );
    }
  }
  lathe(g, cx, cz, [[4, 5.5], [10, 4.2], [25, 4.8]], forgedIron, MAT_METAL);

  // 2. Heavy counterweighted butt-cone (y = 8..42), recessed leather handgrip (y = 43..58),
  //    and conical trumpet-flared steel Vamplate hand-guard (y = 59..78)
  lathe(g, cx, cz, [[8, 2.5], [18, 5.2], [32, 5.5], [42, 3.2]], ashWood);
  lathe(g, cx, cz, [[42, 3.0], [58, 2.8]], gripLeather);
  // Flared conical polished-steel Vamplate with brass rivet rim (MAT_METAL)
  lathe(
    g,
    cx,
    cz,
    [
      [59, 11.5],
      [62, 10.5],
      [68, 7.6],
      [74, 5.2],
      [78, 4.2],
    ],
    (x, y, z) => (y <= 61 || y >= 77 ? gildedBrass(x, y, z) : brightSteel(x, y, z)),
    MAT_METAL
  );

  // 3. Long tapered helical blue-ivory-gold painted white-ash lance shaft (y = 79..210)
  for (let y = 79; y <= 210; y += 1) {
    const t = (y - 79) / 131;
    const r = 4.2 - t * 2.2;
    const rCeil = Math.ceil(r);
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        const ang = Math.atan2(dz, dx);
        const band = ((Math.round((ang / (Math.PI * 2)) * 12) + Math.floor(y / 3)) % 6 + 6) % 6;
        const col = band <= 1 ? royalBlue : band === 2 || band === 5 ? goldPaint : ashWood;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz));
      }
    }
  }

  // 4. Regulation 3-pronged blunted coronet crown steel head (y = 211..223, MAT_METAL)
  lathe(g, cx, cz, [[211, 2.4], [215, 3.6], [218, 4.2]], gildedBrass, MAT_METAL);
  for (let p = 0; p < 3; p += 1) {
    const a = (p * Math.PI * 2) / 3;
    const px = Math.round(cx + Math.cos(a) * 3.2);
    const pz = Math.round(cz + Math.sin(a) * 3.2);
    strand(g, [[cx, 217, cz], [px, 222, pz]], brightSteel, 1.3, MAT_METAL);
    g.ellipsoid(px, 223, pz, 1.5, 1.3, 1.5, gildedBrass, MAT_METAL);
  }

  // 5. Fluttering tourney favour pennant (`drape`) tied below the coronet collar (y = 172..210)
  drape(
    g,
    16,
    34,
    (iu, iv) => {
      const u = iu / 16; // 0 at shaft -> 1 out along +X
      const v = iv / 34;
      const spanX = 18 * (1 - 0.55 * v);
      const waveZ = cz + Math.sin(u * Math.PI * 1.8 + v * 2.0) * 3.5;
      return [
        clampInt(cx + 2 + u * spanX, 3, g.dimX - 4),
        clampInt(209 - iv - u * 5, 40, g.dimY - 4),
        clampInt(waveZ, 3, g.dimZ - 4),
      ];
    },
    (x, y, z) =>
      x >= cx + 15 ? goldPaint(x, y, z) : y % 7 <= 1 ? goldPaint(x, y, z) : crimsonRibbon(x, y, z),
    MAT_MATTE
  );

  return finalizeGrounded(id, g, ctx);
}

/**
 * 8. 垂旗金铜礼仪长号 (`c4_ms_inst_royal_herald_banner_trumpet`)
 * Carved walnut & brass-banded herald stand (y = 0..56), long gleaming straight brass ceremonial
 * fanfare trumpet (x = 8..126), and `drape` suspended royal-azure & golden-griffin square banner with fringe.
 */
function buildHeraldBannerTrumpet(id, ctx) {
  const g = grid(134, 80, 36, 0.0085);
  const walnut = paint('timber', 0x4a2d1b);
  const carvedOak = paint('timber', 0x7a5132);
  const brightBrass = paint('metal', 0xe6b545);
  const deepBronze = paint('metal', 0xb07e28);
  const silverTrim = paint('metal', 0xd6e0eb);
  const royalBlueSilk = paint('silk', 0x1d3e8c);
  const goldBrocade = paint('silk', 0xe5b53a);
  const crimsonCord = paint('silk', 0x991f2b);

  const cz = 18;

  // 1. Carved walnut & brass-collared ceremonial trumpet stand (y = 0..56 -> total height ~69 cells >= 48!)
  stampChamferPlinth(g, 20, 0, 8, 108, 5, 28, 3, walnut);
  // Connecting central floor runner & twin turned walnut cradle columns at x = 32 and x = 96
  g.box(28, 5, 14, 100, 7, 22, carvedOak);
  for (const px of [32, 96]) {
    lathe(
      g,
      px,
      cz,
      [
        [7, 5.0],
        [12, 3.2],
        [30, 2.5],
        [34, 3.6],
        [52, 2.4],
      ],
      walnut
    );
    lathe(g, px, cz, [[32, 3.8], [35, 3.8]], brightBrass, MAT_METAL);
    // U-shaped velvet-lined brass cradle fork at y = 52..58
    for (const dz of [-3, 3]) {
      strand(g, [[px, 51, cz], [px, 58, cz + dz]], brightBrass, 1.3, MAT_METAL);
    }
  }

  // 2. Gleaming straight brass ceremonial fanfare trumpet resting horizontally across cradles at y = 58
  //    Mouthpiece at x = 8..16, cylindrical bore x = 16..98, embossed nodes, conical flaring bell x = 98..126
  for (let x = 8; x <= 126; x += 1) {
    let rOuter = 2.1;
    if (x <= 12) rOuter = 3.2 - (x - 8) * 0.3; // cup mouthpiece
    else if (x >= 98) {
      const t = (x - 98) / 28;
      rOuter = 2.2 + Math.pow(t, 2.1) * 10.5;
    }
    const isBoss = (x >= 38 && x <= 42) || (x >= 64 && x <= 68) || (x >= 90 && x <= 94);
    if (isBoss) rOuter += 1.2;

    const rCeil = Math.ceil(rOuter);
    for (let dy = -rCeil; dy <= rCeil; dy += 1) {
      for (let dz = -rCeil; dz <= rCeil; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > rOuter) continue;
        // Hollow interior inside flared bell (x >= 112) & mouthpiece cup (x === 8)
        if (x >= 112 && d < rOuter - 1.5) continue;
        if (x === 8 && d < 1.5) continue;
        const col = isBoss ? silverTrim : x >= 123 ? deepBronze : brightBrass;
        g.set(x, 58 + dy, cz + dz, col(x, 58 + dy, cz + dz), MAT_METAL);
      }
    }
  }
  // Braided crimson-and-gold cord wrapped around middle tube + 5 suspension tie loops
  for (const lx of [42, 53, 64, 75, 86]) {
    g.box(lx - 1, 53, cz - 2, lx + 1, 61, cz + 2, crimsonCord);
  }

  // 3. Square Morningstar royal-azure & golden-griffin heraldic tabard banner (`drape`) hanging at y = 14..54
  drape(
    g,
    46,
    40,
    (iu, iv) => {
      const u = iu / 46; // x = 41 .. 87
      const v = iv / 40; // y = 54 (tube loops) .. 14 (fringe hem)
      const px = clampInt(41 + u * 46, 4, g.dimX - 5);
      const py = clampInt(54 - iv, 8, g.dimY - 5);
      const foldZ =
        cz +
        Math.sin(u * Math.PI * 3.0) * (0.8 + 1.8 * v) +
        Math.sin(v * Math.PI) * 1.2;
      return [px, py, clampInt(foldZ, 4, g.dimZ - 5)];
    },
    (x, y, z) => {
      // Golden tassel fringe at bottom (y <= 18) & gold brocade border frame
      if (y <= 17) return (x % 3 === 0 ? crimsonCord : goldBrocade)(x, y, z);
      if (y <= 20 || y >= 52 || x <= 43 || x >= 85) return goldBrocade(x, y, z);
      // Rampant golden griffin & sun-wheat silhouette embroidered in center of banner (cx=64, cy=36)
      const dx = x - 64;
      const dy = y - 36;
      const inBody = Math.hypot(dx / 4.2, (dy + 2) / 6.5) <= 1.0;
      const inHead = Math.hypot((dx + 3) / 3.0, (dy - 6) / 3.0) <= 1.0;
      const inWing =
        dx >= -1 &&
        dx <= 11 &&
        dy >= -1 &&
        dy <= 10 &&
        Math.abs(dy - (dx * 0.85)) <= 3.2;
      const inTail = dx >= 4 && dx <= 10 && dy >= -8 && dy <= -3 && Math.abs(dx + dy - 1) <= 2.0;
      if (inBody || inHead || inWing || inTail) return goldBrocade(x, y, z);
      return royalBlueSilk(x, y, z);
    },
    MAT_MATTE
  );

  return finalizeGrounded(id, g, ctx);
}

/* ==========================================================================
 * GROUP D: 4 HARVEST FEAST DISHES, S-RANK CHALICE & OATH STELE
 * ========================================================================== */

/**
 * 9. 柳编布篮金穗蜂蜜辫子面包 (`c4_ms_dish_braided_honey_brioche_basket`)
 * Fine oval golden-wicker bread basket (`<= 0.90m`) lined with blue-and-white gingham linen cloth,
 * two plump glossy 3-strand braided honey brioche loaves, stoneware honey-butter pot & wheat stalks.
 */
function buildBraidedHoneyBriocheBasket(id, ctx) {
  const g = grid(74, 34, 58, 0.006);
  const wicker = paint('thatch', 0xb88038);
  const darkWicker = paint('timber', 0x7d5122);
  const linenWhite = paint('silk', 0xf2ece0);
  const ginghamBlue = paint('silk', 0x355c9e);
  const briocheGold = paint('glaze', 0xd68529);
  const briocheDeep = paint('glaze', 0x9e5316);
  const crumbCrease = paint('plaster', 0xf2cf85);
  const crockClay = paint('glaze', 0xd9cfc0);
  const honeyButter = paint('glaze', 0xf5be36);

  const cx = 37;
  const cz = 29;

  // 1. Oval woven willow basket bowl (y = 0..15) with braided rim & twin ear handles
  for (let y = 0; y <= 15; y += 1) {
    const t = y / 15;
    const rx = 23 + t * 7;
    const rz = 16 + t * 6;
    for (let z = 4; z <= 54; z += 1) {
      for (let x = 4; x <= 70; x += 1) {
        const d2 = Math.pow((x - cx) / rx, 2) + Math.pow((z - cz) / rz, 2);
        if (d2 > 1.0) continue;
        if (y >= 3 && d2 < 0.78) continue;
        const weave = (Math.floor(x / 2) + y) % 3 === 0 ? darkWicker : wicker;
        g.set(x, y, z, weave(x, y, z));
      }
    }
  }
  // Twin twisted willow ear handles at X = 6 and X = 68
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 29, 13, cz - 6],
        [cx + sx * 33, 19, cz],
        [cx + sx * 29, 13, cz + 6],
      ],
      darkWicker,
      1.6,
      MAT_MATTE
    );
  }

  // 2. Blue-and-white gingham check linen napkin lining basket & draping over front/back rim!
  for (let z = 7; z <= 51; z += 1) {
    for (let x = 11; x <= 63; x += 1) {
      const nx = (x - cx) / 28;
      const nz = (z - cz) / 21;
      const r2 = nx * nx + nz * nz;
      const overhangCorner = Math.abs(x - cx) <= 13 && (z <= 9 || z >= 49);
      if (r2 > 0.88 && !overhangCorner) continue;

      const checkX = Math.floor(x / 4) % 2 === 0;
      const checkZ = Math.floor(z / 4) % 2 === 0;
      const gingham =
        checkX && checkZ
          ? ginghamBlue
          : checkX || checkZ
            ? (px, py, pz) => shadeColorHex(ginghamBlue(px, py, pz), 1.32)
            : linenWhite;

      if (overhangCorner) {
        g.box(x, 9, z, x, 16, z, gingham);
      } else {
        const bedY = 3 + Math.round(r2 * 10);
        g.box(x, 3, z, x, Math.max(6, bedY), z, gingham);
      }
    }
  }

  // 3. Two plump glossy 3-strand braided honey-glazed brioche loaves nestled side-by-side!
  for (const zLoaf of [cz - 7, cz + 6]) {
    const xStart = zLoaf < cz ? 16 : 15;
    const xEnd = zLoaf < cz ? 55 : 46; // leave front-right corner for honey-butter ramekin!
    for (let x = xStart; x <= xEnd; x += 1) {
      const u = (x - xStart) / (xEnd - xStart);
      const env = Math.sin(Math.pow(u, 0.85) * Math.PI);
      const loafW = 1.5 + 5.8 * env;
      const loafH = 2.0 + 9.5 * env;
      // 3 interlocking sinusoidal braid lobes across Z
      for (let b = 0; b < 3; b += 1) {
        const phase = u * Math.PI * 4.5 + (b * Math.PI * 2) / 3;
        const bz = zLoaf + Math.sin(phase) * (loafW * 0.55);
        const by = 10 + loafH * (0.68 + 0.32 * Math.cos(phase));
        const rLobe = Math.max(1.5, loafW * 0.52);
        g.ellipsoid(
          x,
          Math.round(by),
          Math.round(bz),
          2.2,
          rLobe + 1.2,
          rLobe,
          (px, py, pz) => {
            if (py >= by + rLobe - 0.5 && (px + pz) % 5 === 0) return 0xfaf3e3; // pearl sugar / sesame
            if (py >= by) return briocheGold(px, py, pz);
            if (Math.abs(pz - zLoaf) <= 1.2) return crumbCrease(px, py, pz);
            return briocheDeep(px, py, pz);
          }
        );
      }
    }
  }

  // 4. Small glazed stoneware honey-butter ramekin pot & wooden spreader tucked into front-right corner
  lathe(g, 53, cz + 7, [[7, 4.8], [13, 5.4], [16, 4.8]], crockClay);
  lathe(g, 53, cz + 7, [[14, 3.8], [17, 3.5]], honeyButter);
  strand(g, [[53, 16, cz + 7], [60, 22, cz + 10]], darkWicker, 0.9, MAT_MATTE);

  // Decorative dried golden wheat-ear stalk laid across back napkin rim
  strand(g, [[20, 17, cz - 14], [38, 18, cz - 15], [52, 17, cz - 13]], honeyButter, 0.9, MAT_MATTE);

  return finalizeGrounded(id, g, ctx);
}

/**
 * 10. 白釉陶杯肉桂烤苹果热甜酒 (`c4_ms_dish_cinnamon_baked_apple_cider_mug`)
 * Chamfered oak serving tray (`<= 0.90m`), wheat-embossed warm glazed stoneware tankard with hinged
 * pewter lid brimming with amber hot cider, whole cinnamon quill & star anise, plus walnut-syrup baked red apple on saucer.
 */
function buildBakedAppleCiderMug(id, ctx) {
  const g = grid(72, 52, 56, 0.006);
  const darkOak = paint('timber', 0x472d1c);
  const honeyOak = paint('timber', 0x7a5132);
  const creamGlaze = paint('glaze', 0xebe2cf);
  const warmBrownGlaze = paint('glaze', 0x9e5c2e);
  const amberCider = paint('glaze', 0xd97518);
  const crimsonApple = paint('glaze', 0xb82229);
  const caramelSyrup = paint('glaze', 0xe69c28);
  const cinnamonBark = paint('timber', 0x61321b);
  const pewterLid = paint('metal', 0xbac4d0);

  // 1. Carved oak serving tray with raised handles (y = 0..7)
  stampChamferPlinth(g, 6, 0, 8, 66, 4, 48, 3, darkOak);
  g.box(9, 4, 11, 63, 5, 45, honeyOak);
  g.box(7, 4, 9, 65, 7, 11, darkOak);
  g.box(7, 4, 45, 65, 7, 47, darkOak);
  g.box(7, 4, 9, 9, 9, 47, darkOak);
  g.box(63, 4, 9, 65, 9, 47, darkOak);

  // 2. Thick-walled embossed stoneware cider tankard on left half (cx = 26, cz = 28, y = 5..36)
  const mcx = 26;
  const mcz = 28;
  for (let y = 5; y <= 35; y += 1) {
    const t = (y - 5) / 30;
    const rOuter = 10.5 + Math.sin(t * Math.PI) * 1.4 - t * 0.6;
    const rInner = y >= 8 ? rOuter - 2.3 : 0;
    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOuter || d < rInner) continue;
        // Raised golden-brown wheat-ear relief band around belly (y = 14..24)
        const ang = Math.atan2(dz, dx);
        const wheatEar =
          y >= 14 &&
          y <= 24 &&
          d >= rOuter - 1.1 &&
          Math.cos(ang * 8 + (y - 14) * 0.35) > 0.35;
        const rimGlaze = y >= 32 || y <= 8;
        const col = wheatEar || rimGlaze ? warmBrownGlaze : creamGlaze;
        g.set(mcx + dx, y, mcz + dz, col(mcx + dx, y, mcz + dz));
      }
    }
  }
  // Sturdy C-scroll stoneware mug handle + pewter thumb-lever hinge & flipped-open pewter lid at -X!
  strand(
    g,
    [
      [mcx - 10, 29, mcz],
      [mcx - 17, 27, mcz],
      [mcx - 18, 19, mcz],
      [mcx - 16, 12, mcz],
      [mcx - 10, 11, mcz],
    ],
    warmBrownGlaze,
    1.8,
    MAT_MATTE
  );
  g.box(mcx - 13, 33, mcz - 2, mcx - 10, 38, mcz + 2, pewterLid, MAT_METAL);
  // Open pewter lid standing tilted back at (-X = mcx - 14)
  for (let dy = 0; dy <= 16; dy += 1) {
    const lx = mcx - 12 - Math.round(dy * 0.32);
    const hw = Math.round(Math.sqrt(Math.max(0, 64 - Math.pow(dy - 8, 2))));
    if (hw > 0) {
      g.box(lx, 34 + dy, mcz - hw, lx + 1, 34 + dy, mcz + hw, pewterLid, MAT_METAL);
    }
  }

  // Hot amber apple cider filling the tankard (y = 8..33) + rolled cinnamon stick & star anise floating on top!
  lathe(g, mcx, mcz, [[8, 8.2], [33, 8.0]], amberCider);
  // Rolled cinnamon quill protruding diagonally above mug rim (y = 28..45)
  strand(g, [[mcx + 1, 29, mcz - 1], [mcx + 6, 44, mcz - 4]], cinnamonBark, 1.5, MAT_MATTE);
  // Floating star anise rosette on cider surface
  for (let k = 0; k < 6; k += 1) {
    const a = (k * Math.PI) / 3;
    strand(
      g,
      [
        [mcx - 2, 34, mcz + 2],
        [Math.round(mcx - 2 + Math.cos(a) * 3), 34, Math.round(mcz + 2 + Math.sin(a) * 3)],
      ],
      cinnamonBark,
      0,
      MAT_MATTE
    );
  }

  // 3. Glazed ceramic saucer & whole crimson baked apple stuffed with walnut-caramel syrup on right (cx = 49, cz = 29)
  const acx = 49;
  const acz = 29;
  lathe(g, acx, acz, [[5, 8.5], [7, 11.2], [9, 11.5]], creamGlaze);
  lathe(g, acx, acz, [[8, 8.5], [9, 7.5]], caramelSyrup);
  // Plump lobed baked crimson apple (y = 9..24)
  for (let y = 9; y <= 24; y += 1) {
    const t = (y - 9) / 15;
    const appleProf = Math.sin(Math.pow(t, 0.82) * Math.PI);
    const rBase = 2.5 + 6.8 * appleProf;
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const lobe = 1 + 0.08 * Math.cos(ang * 5);
        const d = Math.hypot(dx, dz);
        if (d > rBase * lobe) continue;
        // Hollowed caramel-walnut core crater at top (y >= 19, d < 3.4)
        const inCore = y >= 19 && d <= 3.4;
        const syrupDrip = y >= 16 && d >= rBase * lobe - 1.2 && Math.cos(ang * 4) > 0.55;
        const col = inCore || syrupDrip ? caramelSyrup : crimsonApple;
        g.set(acx + dx, y, acz + dz, col(acx + dx, y, acz + dz));
      }
    }
  }
  // Walnut crumbs & short cinnamon quill crowning the baked apple
  g.ellipsoid(acx - 1, 24, acz + 1, 2.0, 1.2, 2.0, honeyOak);
  strand(g, [[acx + 1, 21, acz], [acx + 3, 29, acz - 2]], cinnamonBark, 1.1, MAT_MATTE);

  return finalizeGrounded(id, g, ctx);
}

/**
 * 11. 首届秋收比武金穗圣爵 (`c4_ms_relic_golden_sheaf_champion_chalice`)
 * Inscribed octagonal obsidian & royal-sapphire champion trophy plinth, twisted wheat-sheaf stem
 * pure-gold two-handled grand chalice, spread-winged griffin reliefs, and ruby/sapphire gem bezels.
 */
function buildGoldenSheafChalice(id, ctx) {
  const g = grid(66, 98, 66, 0.0065);
  const obsidian = paint('ashlar', 0x222630);
  const royalVelvet = paint('silk', 0x1a367a);
  const pureGold = paint('metal', 0xe8b538);
  const antiqueGold = paint('metal', 0xb88422);
  const amberNectar = paint('glaze', 0xe68a1e);

  const cx = 33;
  const cz = 33;

  // 1. Octagonal dark-obsidian & sapphire-inlaid champion plinth with gold nameplates (y = 0..20)
  for (let y = 0; y <= 18; y += 1) {
    const stepR = y < 5 ? 24 : y < 16 ? 20 : 17;
    for (let dz = -25; dz <= 25; dz += 1) {
      for (let dx = -25; dx <= 25; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.707);
        if (oct > stepR) continue;
        const isGoldTrim = y === 4 || y === 16;
        g.set(
          cx + dx,
          y,
          cz + dz,
          isGoldTrim ? antiqueGold(cx + dx, y, cz + dz) : obsidian(cx + dx, y, cz + dz),
          isGoldTrim ? MAT_METAL : MAT_MATTE
        );
      }
    }
  }
  // Four engraved gold champion roster plaques around the octagonal plinth + sapphire corner pips
  g.box(cx - 8, 7, cz + 19, cx + 8, 13, cz + 21, pureGold, MAT_METAL);
  g.box(cx - 8, 7, cz - 21, cx + 8, 13, cz - 19, pureGold, MAT_METAL);
  g.box(cx + 19, 7, cz - 8, cx + 21, 13, cz + 8, pureGold, MAT_METAL);
  g.box(cx - 21, 7, cz - 8, cx - 19, 13, cz + 8, pureGold, MAT_METAL);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.ellipsoid(cx + sx * 14, 10, cz + sz * 14, 1.6, 2.0, 1.6, 0x3b9eff, MAT_GLOW);
    }
  }
  // Royal-azure velvet cushion pad crowning the plinth (y = 19..21)
  lathe(g, cx, cz, [[19, 15.5], [21, 14.5]], royalVelvet);

  // 2. Scalloped repousse gold chalice foot (y = 21..30) & bundled twisted wheat-stalk stem (y = 30..54)
  lathe(
    g,
    cx,
    cz,
    [
      [21, 13.5],
      [24, 12.2],
      [27, 8.5],
      [30, 5.2],
    ],
    pureGold,
    MAT_METAL
  );
  // Twisted 6-strand wheat-sheaf golden stem + central sapphire-knopped node at y = 42
  for (let y = 30; y <= 54; y += 1) {
    lathe(g, cx, cz, [[y, 2.8], [y + 1, 2.8]], antiqueGold, MAT_METAL);
    for (let s = 0; s < 6; s += 1) {
      const a = (s * Math.PI) / 3 + y * 0.16;
      g.ellipsoid(
        Math.round(cx + Math.cos(a) * 3.8),
        y,
        Math.round(cz + Math.sin(a) * 3.8),
        1.3,
        1.1,
        1.3,
        pureGold,
        MAT_METAL
      );
    }
  }
  lathe(g, cx, cz, [[40, 5.8], [43, 6.8], [46, 5.4]], pureGold, MAT_METAL);
  for (let k = 0; k < 4; k += 1) {
    const a = (k * Math.PI) / 2;
    g.ellipsoid(
      Math.round(cx + Math.cos(a) * 6.8),
      43,
      Math.round(cz + Math.sin(a) * 6.8),
      1.8,
      2.0,
      1.8,
      0x3598ff,
      MAT_GLOW
    );
  }

  // 3. Grand pure-gold goblet cup (y = 54..90) with wheat calyx, embossed griffins & ruby/sapphire rim
  for (let y = 54; y <= 90; y += 1) {
    const t = (y - 54) / 36;
    const rOuter = 5.0 + Math.pow(t, 0.58) * 12.5 + (y >= 88 ? 1.2 : 0);
    const rInner = y >= 62 ? rOuter - 2.4 : 0;
    const rCeil = Math.ceil(rOuter + 1);
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        // Raised wheat-sheaf calyx petals cradling lower cup (y = 54..66) and griffin wing relief (y = 69..81)
        const calyx = y <= 66 && Math.cos(ang * 10) > 0.3 ? 1.0 : 0;
        const griffinRelief =
          y >= 69 &&
          y <= 81 &&
          (Math.abs(dz) >= rOuter * 0.72) &&
          Math.abs(Math.abs(dx) - ((y - 68) * 0.75)) <= 2.2
            ? 1.1
            : 0;
        if (d > rOuter + calyx + griffinRelief || d < rInner) continue;
        const col = calyx > 0 || griffinRelief > 0 || y >= 88 ? pureGold : antiqueGold;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_METAL);
      }
    }
  }
  // Alternating ruby & sapphire jewels set into upper golden rim band (y = 84) + warm golden nectar inside
  for (let j = 0; j < 8; j += 1) {
    const a = (j * Math.PI) / 4;
    const jx = Math.round(cx + Math.cos(a) * 16.5);
    const jz = Math.round(cz + Math.sin(a) * 16.5);
    g.ellipsoid(jx, 84, jz, 1.6, 1.8, 1.6, j % 2 === 0 ? 0xff2e55 : 0x3598ff, MAT_GLOW);
  }
  lathe(g, cx, cz, [[63, 10.5], [84, 14.5]], amberNectar);

  // 4. Twin sweeping wheat-sheaf S-scroll golden handles (X = cx - 25 .. cx + 25, y = 58..92)
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 13, 60, cz],
        [cx + sx * 22, 66, cz],
        [cx + sx * 25, 78, cz],
        [cx + sx * 23, 91, cz],
        [cx + sx * 17, 88, cz],
      ],
      pureGold,
      2.1,
      MAT_METAL
    );
  }

  return finalizeGrounded(id, g, ctx);
}

/**
 * 12. 金穗比武场的灰烬誓约纹章石台 (`c4_ms_saga_oath_of_the_cinder_lists`)
 * Compact monumental chivalric oath stele dais (`0.0075m`, longest side ~1.04m <= 1.12m <= 1.20m):
 * stepped white-stone dais strewn with autumn golden leaves, arched oath stele crowned with broken-sword
 * & wheat-wreath relief, twin miniature blue-gold tourney banners, and undying cinder ember braziers.
 */
function buildCinderListsOathStele(id, ctx) {
  const g = grid(132, 142, 92, 0.0075);
  const whiteLimestone = paint('ashlar', 0xe0d7c5);
  const weatheredStone = paint('ashlar', 0xb8ae9c);
  const darkBaseStone = paint('ashlar', 0x7d7569);
  const stoneTile = paint('tile', 0xc9bfb0);
  const autumnGoldLeaf = paint('thatch', 0xe0a229);
  const autumnRussetLeaf = paint('thatch', 0xb85224);
  const royalBlueSilk = paint('silk', 0x1e3f8f);
  const goldSilk = paint('silk', 0xe3b13b);
  const bronze = paint('metal', 0xb88635);
  const forgedSteel = paint('metal', 0x9aa7b8);

  const cx = 66;
  const cz = 46;

  // 1. Three-stepped chamfered white-stone chivalric dais (y = 0..18) strewn with golden autumn leaves
  stampChamferPlinth(g, 8, 0, 10, 124, 6, 82, 4, darkBaseStone);
  stampChamferPlinth(g, 16, 6, 16, 116, 12, 76, 3, weatheredStone);
  stampChamferPlinth(g, 24, 12, 22, 108, 18, 70, 3, stoneTile);
  // Front ceremonial steps
  g.box(48, 0, 80, 84, 5, 86, weatheredStone);
  g.box(50, 6, 75, 82, 11, 81, whiteLimestone);

  // Scattered autumn golden & russet fallen leaves across dais steps
  const leafClusters = [
    [20, 12, 68],
    [28, 18, 63],
    [104, 18, 64],
    [110, 12, 69],
    [36, 18, 28],
    [95, 18, 29],
    [45, 6, 78],
    [87, 6, 78],
  ];
  for (const [idx, [lx, ly, lz]] of leafClusters.entries()) {
    g.ellipsoid(
      lx,
      ly + 1,
      lz,
      5.5,
      1.0,
      4.2,
      idx % 3 === 0 ? autumnRussetLeaf : autumnGoldLeaf
    );
  }

  // 2. Central solemn arched white-stone Chivalric Oath Stele (x = 42..90, y = 18..126, z = 36..54)
  g.box(38, 18, 33, 94, 26, 57, weatheredStone);
  for (let y = 26; y <= 126; y += 1) {
    const archH = y > 98 ? (y - 98) / 28 : 0;
    const halfW = Math.round(23 * Math.sqrt(Math.max(0, 1 - archH * archH)));
    if (halfW < 2) continue;
    for (let z = 37; z <= 53; z += 1) {
      for (let x = cx - halfW; x <= cx + halfW; x += 1) {
        const onBevel = Math.abs(x - cx) >= halfW - 2 && (z === 37 || z === 53);
        if (onBevel) continue;
        // Recessed oath tablet panel on front (+Z = 52..53) & back (-Z = 37..38)
        const inFrontPanel = z >= 51 && Math.abs(x - cx) <= halfW - 5 && y >= 32 && y <= 112;
        if (inFrontPanel && z >= 52) continue;
        const isVerseLine =
          inFrontPanel && z === 51 && y >= 36 && y <= 80 && y % 5 === 0 && Math.abs(x - cx) <= 13;
        g.set(
          x,
          y,
          z,
          isVerseLine
            ? royalBlueSilk(x, y, z)
            : Math.abs(x - cx) >= halfW - 3
              ? weatheredStone(x, y, z)
              : whiteLimestone(x, y, z)
        );
      }
    }
  }
  // Stone finial crest crowning the stele apex (y = 125..135)
  lathe(g, cx, 45, [[125, 6.0], [129, 4.0], [133, 5.2], [136, 1.8]], bronze, MAT_METAL);

  // High-relief Broken Chivalric Greatsword surrounded by a Golden Wheat Wreath on upper stele face (+Z = 52..54)
  for (let deg = 0; deg < 360; deg += 10) {
    if (deg > 65 && deg < 115) continue; // open top wreath crown
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(
      Math.round(cx + Math.cos(rad) * 11),
      Math.round(97 + Math.sin(rad) * 11),
      52,
      1.6,
      1.6,
      1.4,
      bronze,
      MAT_METAL
    );
  }
  // Broken greatsword hilt, crossguard & fractured lower blade + offset broken tip shard!
  g.box(cx - 1, 106, 52, cx + 1, 114, 54, bronze, MAT_METAL);
  g.box(cx - 7, 104, 52, cx + 7, 106, 54, bronze, MAT_METAL);
  g.box(cx - 2, 92, 52, cx + 2, 104, 54, forgedSteel, MAT_METAL);
  strand(g, [[cx + 2, 89, 53], [cx + 5, 83, 53]], forgedSteel, 1.5, MAT_METAL);

  // 3. Twin Fluted Stone & Bronze Cinder-Fire Braziers on Front Left/Right Pedestals (x = 31 & 101)
  for (const bx of [31, 101]) {
    lathe(g, bx, 56, [[18, 6.5], [22, 4.5], [44, 3.8], [48, 6.0]], weatheredStone);
    lathe(g, bx, 56, [[48, 7.2], [53, 9.2], [56, 8.6]], bronze, MAT_METAL);
    // Undying glowing cinder embers & dancing flames
    g.ellipsoid(bx, 57, 56, 6.5, 2.2, 6.5, 0xff6a1a, MAT_GLOW);
    lathe(g, bx, 56, [[58, 4.5], [64, 3.2], [70, 1.2]], 0xffc43d, MAT_GLOW);
  }

  // 4. Twin Miniature Royal-Azure & Sun-Gold Jousting Standards flanking Rear Dais Corners (x = 29 & 103, z = 29)
  for (const sx of [-1, 1]) {
    const px = cx + sx * 37;
    g.box(px - 3, 18, 26, px + 3, 24, 32, darkBaseStone);
    g.box(px - 1, 24, 28, px + 1, 118, 30, bronze, MAT_METAL);
    g.ellipsoid(px, 120, 29, 2.2, 2.6, 2.2, bronze, MAT_METAL);
    drape(
      g,
      12,
      36,
      (iu, iv) => {
        const u = iu / 12;
        const v = iv / 36;
        return [
          clampInt(px + sx * (1 + u * 11 * (1 - 0.35 * v)), 4, g.dimX - 5),
          clampInt(114 - iv, 24, g.dimY - 5),
          clampInt(29 + Math.sin(u * Math.PI * 1.5 + v * 2.0) * 2.5, 4, g.dimZ - 5),
        ];
      },
      (x, y, z) => (y % 8 <= 1 || y <= 81 ? goldSilk(x, y, z) : royalBlueSilk(x, y, z)),
      MAT_MATTE
    );
  }

  return finalizeGrounded(id, g, ctx);
}

/* ==========================================================================
 * FULL-PACK 12/12 V3 REGISTRY & DESCRIPTOR UPGRADE ENTRYPOINT
 * ========================================================================== */

export const MORNINGSTAR_TOURNEY_V3_SPECS = Object.freeze({
  c4_ms_bld_royal_jousting_grandstand_pavilion: {
    build: buildRoyalJoustingGrandstand,
    vs: 0.0625,
    span: [169, 148, 137],
    submergedMinY: -0.25,
  },
  c4_ms_prem_sunwheat_bakery_teahouse: {
    build: buildSunwheatBakeryTeahouse,
    vs: 0.0625,
    span: [191, 155, 165],
    submergedMinY: -0.25,
  },
  c4_ms_furn_brick_dome_bread_oven: {
    build: buildBrickDomeBreadOven,
    vs: 0.017,
    span: [77, 116, 61],
  },
  c4_ms_furn_heraldic_lance_armor_rack: {
    build: buildHeraldicLanceArmorRack,
    vs: 0.017,
    span: [83, 126, 37],
  },
  c4_ms_garment_tourney_champion_plate_cuirass: {
    build: buildTourneyChampionCuirass,
    vs: 0.009,
    span: [49, 116, 30],
  },
  c4_ms_garment_harvest_wheat_ribbon_breeches: {
    build: buildHarvestRibbonBreeches,
    vs: 0.009,
    span: [45, 109, 27],
  },
  c4_ms_wep_blunted_coronet_tourney_lance: {
    build: buildCoronetTourneyLance,
    vs: 0.0095,
    span: [35, 225, 27],
  },
  c4_ms_inst_royal_herald_banner_trumpet: {
    build: buildHeraldBannerTrumpet,
    vs: 0.0085,
    span: [119, 71, 25],
  },
  c4_ms_dish_braided_honey_brioche_basket: {
    build: buildBraidedHoneyBriocheBasket,
    vs: 0.006,
    span: [69, 26, 45],
  },
  c4_ms_dish_cinnamon_baked_apple_cider_mug: {
    build: buildBakedAppleCiderMug,
    vs: 0.006,
    span: [61, 50, 41],
  },
  c4_ms_relic_golden_sheaf_champion_chalice: {
    build: buildGoldenSheafChalice,
    vs: 0.0065,
    span: [55, 94, 49],
  },
  c4_ms_saga_oath_of_the_cinder_lists: {
    build: buildCinderListsOathStele,
    vs: 0.0075,
    span: [117, 137, 77],
  },
});

export function upgradeMorningstarTourneyEntry(entry) {
  const cfg = MORNINGSTAR_TOURNEY_V3_SPECS[entry.id];
  if (!cfg) return entry;

  const overrides = {};
  if (entry.category === 'building') {
    const isBakery = entry.id === 'c4_ms_prem_sunwheat_bakery_teahouse';
    const baseBm = entry.buildingMeta;
    const f0 = baseBm.floors[0];
    const floors = Object.freeze([
      Object.freeze({ ...f0, bottomY: -0.25, topY: 0.0 }),
      Object.freeze({
        ...f0,
        id: f0.id + 1,
        floorId: 1,
        bottomY: isBakery ? 2.8125 : 1.5,
        topY: isBakery ? 3.0 : 1.75,
      }),
    ]);
    overrides.allowSubmergedBelowZero = true;
    overrides.buildingMeta = Object.freeze({
      ...baseBm,
      stories: 2,
      doorClearWidthM: isBakery ? 29 / 16 : 3.75,
      doorClearHeightM: isBakery ? 38 / 16 : 2.5,
      floors,
      zeroFloatingVoxelsVerified: true,
    });
  }

  const upgraded = upgrade(entry, cfg.build, cfg.vs, cfg.span, overrides);

  if (typeof cfg.submergedMinY === 'number') {
    const [w, h, d] = cfg.span.map((n) => +(n * cfg.vs).toFixed(5));
    const shiftedBounds = Object.freeze({
      min: Object.freeze({ x: -w / 2, y: cfg.submergedMinY, z: -d / 2 }),
      max: Object.freeze({
        x: w / 2,
        y: +(h + cfg.submergedMinY).toFixed(5),
        z: d / 2,
      }),
    });
    return Object.freeze({
      ...upgraded,
      bounds: shiftedBounds,
    });
  }

  return upgraded;
}
