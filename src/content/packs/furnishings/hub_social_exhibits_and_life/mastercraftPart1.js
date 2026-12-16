/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 07 (Carbon-03):
 * Part 1/2 (first 16 `furnishings_and_interiors` entries) of `pack_c9_hub_social_exhibits_and_life`:
 *   1. `c9_exh_provenance_weapon_vitrine`
 *   2. `c9_exh_carved_twinblade_rack`
 *   3. `c9_exh_draped_cloak_mannequin`
 *   4. `c9_exh_attire_turntable_dais`
 *   5. `c9_exh_velvet_relic_pedestal`
 *   6. `c9_exh_behemoth_skull_plinth`
 *   7. `c9_exh_rare_companion_paddock`
 *   8. `c9_exh_miniature_estate_table`
 *   9. `c9_exh_deepwell_record_stele`
 *  10. `c9_exh_artisan_crest_casket`
 *  11. `c9_exh_grand_guild_bounty_board`
 *  12. `c9_exh_party_recruit_board`
 *  13. `c9_exh_wrought_shop_signpost`
 *  14. `c9_exh_tavern_tankard_signrack`
 *  15. `c9_exh_auction_gavel_rostrum`
 *  16. `c9_exh_four_realms_rate_board`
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
import * as _atFwMod0 from './at2_05_exh_artisan_crest_casket.js';
import * as _atFwMod1 from './at2_05_exh_attire_turntable_dais.js';
import * as _atFwMod2 from './at2_05_exh_auction_gavel_rostrum.js';
import * as _atFwMod3 from './at2_05_exh_carved_twinblade_rack.js';
import * as _atFwMod4 from './at2_06_exh_draped_cloak_mannequin.js';
import * as _atFwMod5 from './at2_06_exh_four_realms_rate_board.js';
import * as _atFwMod6 from './at2_06_exh_grand_guild_bounty_board.js';
import * as _atFwMod7 from './at2_06_exh_miniature_estate_table.js';
import * as _atFwMod8 from './at2_06_exh_party_recruit_board.js';
import * as _atFwMod9 from './at2_06_exh_provenance_weapon_vitrine.js';
import * as _atFwMod10 from './at2_06_exh_velvet_relic_pedestal.js';

export const PART1_HUB_EXHIBIT_IDS = Object.freeze([
  'c9_exh_provenance_weapon_vitrine',
  'c9_exh_carved_twinblade_rack',
  'c9_exh_draped_cloak_mannequin',
  'c9_exh_attire_turntable_dais',
  'c9_exh_velvet_relic_pedestal',
  'c9_exh_behemoth_skull_plinth',
  'c9_exh_rare_companion_paddock',
  'c9_exh_miniature_estate_table',
  'c9_exh_deepwell_record_stele',
  'c9_exh_artisan_crest_casket',
  'c9_exh_grand_guild_bounty_board',
  'c9_exh_party_recruit_board',
  'c9_exh_wrought_shop_signpost',
  'c9_exh_tavern_tankard_signrack',
  'c9_exh_auction_gavel_rostrum',
  'c9_exh_four_realms_rate_board',
]);

export const PART1_HUB_EXHIBIT_VOXEL_M = Object.freeze({
  c9_exh_provenance_weapon_vitrine: 0.016,
  c9_exh_carved_twinblade_rack: 0.016,
  c9_exh_draped_cloak_mannequin: 0.016,
  c9_exh_attire_turntable_dais: 0.018,
  c9_exh_velvet_relic_pedestal: 0.015,
  c9_exh_behemoth_skull_plinth: 0.019,
  c9_exh_rare_companion_paddock: 0.02,
  c9_exh_miniature_estate_table: 0.018,
  c9_exh_deepwell_record_stele: 0.018,
  c9_exh_artisan_crest_casket: 0.015,
  c9_exh_grand_guild_bounty_board: 0.019,
  c9_exh_party_recruit_board: 0.017,
  c9_exh_wrought_shop_signpost: 0.017,
  c9_exh_tavern_tankard_signrack: 0.017,
  c9_exh_auction_gavel_rostrum: 0.017,
  c9_exh_four_realms_rate_board: 0.017,
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function setCell(g, x, y, z, mat, key = 1) {
  g.set(x, y, z, typeof mat === 'function' ? mat(x, y, z) : mat, key);
}

function paintFacetGlass(hex) {
  const deep = shiftHex(hex, -24);
  const mid = shiftHex(hex, -8);
  const bright = shiftHex(hex, 20);
  const glint = shiftHex(hex, 36);
  return (x, y, z) => {
    const f = (Math.floor(x / 5) * 3 + Math.floor(y / 6) * 5 + Math.floor(z / 5) * 2) % 6;
    if (f === 0) return deep;
    if (f === 1) return mid;
    if (f === 4) return bright;
    if (f === 5) return glint;
    return hex;
  };
}

function stampOctSlab(g, cx, cz, y0, y1, rx, rz, fillMat, rimMat = null, key = 1) {
  const cut = Math.round(Math.min(rx, rz) * 0.42);
  const limit = rx + rz - cut;
  for (let y = y0; y <= y1; y++) {
    for (let dz = -rz; dz <= rz; dz++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax + az > limit) continue;
        const onRim = ax === rx || az === rz || ax + az >= limit - 1;
        setCell(g, cx + dx, y, cz + dz, rimMat && onRim ? rimMat : fillMat, key);
      }
    }
  }
}

function stampGableHood(g, x0, x1, z0, z1, yBase, rise, tileMat, gableMat, trimMat) {
  const cz = (z0 + z1) * 0.5;
  const halfZ = Math.max(1, (z1 - z0) * 0.5);
  for (let z = z0; z <= z1; z++) {
    const t = Math.abs(z - cz) / halfZ;
    const h = yBase + Math.round((1 - t) * rise);
    for (let x = x0; x <= x1; x++) {
      const isEdge = x <= x0 + 1 || x >= x1 - 1 || z === z0 || z === z1;
      const low = Math.max(yBase - 2, h - 3);
      if (x >= x0 + 2 && x <= x1 - 2 && z >= z0 + 2 && z <= z1 - 2 && (x === x0 + 3 || x === x1 - 3)) {
        g.box(x, yBase - 1, z, x, h - 1, z, gableMat);
      }
      g.box(x, low, z, x, h, z, isEdge ? trimMat : tileMat);
    }
  }
  g.box(x0, yBase + rise, Math.floor(cz) - 1, x1, yBase + rise + 1, Math.ceil(cz) + 1, trimMat);
}

function stampGableHoodCompact(g, x0, x1, z0, z1, yBase, rise, tileMat, gableMat, trimMat) {
  const cz = (z0 + z1) * 0.5;
  const halfZ = Math.max(1, (z1 - z0) * 0.5);
  for (let z = z0; z <= z1; z++) {
    const t = Math.abs(z - cz) / halfZ;
    const h = yBase + Math.round((1 - t) * rise);
    const low = Math.max(yBase - 2, h - 3);
    if (z >= z0 + 2 && z <= z1 - 2) {
      g.box(x0 + 3, yBase - 1, z, x0 + 3, h - 1, z, gableMat);
      g.box(x1 - 3, yBase - 1, z, x1 - 3, h - 1, z, gableMat);
    }
    if (z === z0 || z === z1) {
      g.box(x0, low, z, x1, h, z, trimMat);
    } else {
      g.box(x0, low, z, x0 + 1, h, z, trimMat);
      if (x0 + 2 <= x1 - 2) {
        g.box(x0 + 2, low, z, x1 - 2, h, z, tileMat);
      }
      g.box(x1 - 1, low, z, x1, h, z, trimMat);
    }
  }
  g.box(x0, yBase + rise, Math.floor(cz) - 1, x1, yBase + rise + 1, Math.ceil(cz) + 1, trimMat);
}

function stampHangingLantern(g, cx, topY, cz, ironMat, brassMat, glowMat) {
  g.box(cx, topY - 4, cz, cx, topY, cz, ironMat);
  g.box(cx - 2, topY - 6, cz - 2, cx + 2, topY - 5, cz + 2, brassMat);
  g.box(cx - 2, topY - 11, cz - 2, cx + 2, topY - 7, cz + 2, glowMat, 'emissive_lamp');
  g.box(cx - 2, topY - 13, cz - 2, cx + 2, topY - 12, cz + 2, brassMat);
  setCell(g, cx, topY - 14, cz, ironMat);
}

/* ============================================================================
 * 1. Provenance Heirloom Weapon Vitrine (传世兵器柜, 0.016m)
 * ========================================================================== */
function buildProvenanceWeaponVitrine(id, ctx) {
  const vw = PART1_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(110, 128, 62, vw);
  const ashlarDark = paint('ashlar', 0x434854);
  const ashlarLight = paint('ashlar', 0x6e7482);
  const walnutDark = paint('timber', 0x3d2517);
  const walnut = paint('timber', 0x694228);
  const oakPanel = paint('timber', 0x966642);
  const brass = paint('metal', 0xdca944);
  const gilt = paint('metal', 0xf4cc62);
  const velvetDeep = paint('silk', 0x821d2b);
  const velvetBright = paint('silk', 0xab2c3d);
  const bladeSteel = paint('metal', 0xd6e0ed);
  const fullerSteel = paint('metal', 0x6b778a);
  const rubyGem = paintFacetGlass(0xe11d48);
  const vitrineGlass = paintFacetGlass(0xbfe8f2);
  const vellum = paint('plaster', 0xf2e6cc);

  // Stepped stone plinth & bronze corner shoes (x=4..105, z=5..56, y=0..8)
  g.box(4, 0, 5, 105, 4, 56, ashlarDark);
  g.box(6, 4, 7, 103, 8, 54, ashlarLight);
  for (const kx of [5, 100]) {
    for (const kz of [6, 51]) {
      g.box(kx, 1, kz, kx + 4, 8, kz + 4, brass);
    }
  }

  // Carved walnut storage cabinet base (y=8..46) with twin coffered doors & slanted provenance brass plaque
  g.box(8, 8, 9, 101, 44, 52, walnutDark);
  g.box(6, 43, 7, 103, 47, 54, walnut);
  for (const [dx0, dx1] of [[14, 51], [58, 95]]) {
    g.box(dx0, 13, 52, dx1, 39, 53, walnut);
    relief(g, dx0 + 2, 15, 53, dx1 - dx0 - 4, 22, oakPanel);
  }
  g.box(48, 24, 54, 50, 29, 55, gilt);
  g.box(59, 24, 54, 61, 29, 55, gilt);
  // Slanted engraved provenance brass nameplate on front molding (z=53..57, y=42..49)
  g.box(38, 41, 53, 71, 48, 56, brass);
  g.box(41, 43, 56, 68, 46, 57, gilt);

  // Crimson silk-velvet display bed & upholstered backplane inside vitrine (y=47..113)
  g.box(11, 47, 11, 98, 51, 50, velvetDeep);
  g.box(13, 51, 13, 96, 112, 17, velvetBright);
  relief(g, 16, 54, 17, 77, 55, brass);

  // Brass-bound crystal glass vitrine enclosure (4 corner brass posts + 2-cell glass panes + crown cornice)
  for (const [px, pz] of [[9, 10], [97, 10], [9, 48], [97, 48]]) {
    g.box(px, 47, pz, px + 3, 115, pz + 3, brass);
  }
  // Translucent front & side crystal glass panes (2 cells thick, continuous 6-connected)
  g.box(12, 48, 49, 97, 114, 50, vitrineGlass, 'emissive_glass');
  g.box(10, 48, 13, 11, 114, 48, vitrineGlass, 'emissive_glass');
  g.box(98, 48, 13, 99, 114, 48, vitrineGlass, 'emissive_glass');
  // Brass muntin bars & stepped walnut/gilt vitrine crown (y=114..123)
  g.box(12, 81, 50, 97, 82, 51, brass);
  g.box(7, 114, 8, 102, 118, 53, walnutDark);
  g.box(10, 118, 11, 99, 121, 50, brass);
  g.box(46, 121, 26, 63, 124, 35, gilt);

  // Twin carved walnut & velvet cradles + oblique jewel-hilted heirloom broadsword inside vitrine
  g.box(28, 51, 24, 34, 68, 34, walnut);
  g.box(28, 67, 25, 34, 70, 33, velvetBright);
  g.box(70, 51, 24, 76, 84, 34, walnut);
  g.box(70, 83, 25, 76, 86, 33, velvetBright);

  // Diagonal fullered steel greatsword blade (from tip (20, 63, 29) up to guard (78, 89, 29))
  strand(g, [[20, 63, 29], [50, 76, 29], [77, 88, 29]], bladeSteel, 2.2);
  strand(g, [[26, 66, 30], [74, 87, 30]], fullerSteel, 1.0);
  // Swept golden crossguard, ruby center cabochon, crimson leather grip & wheel pommel
  strand(g, [[74, 96, 29], [78, 89, 29], [82, 81, 29]], gilt, 1.8);
  g.ellipsoid(78, 89, 31, 2.2, 2.2, 2.0, rubyGem, 'emissive_lamp');
  strand(g, [[78, 89, 29], [88, 94, 29]], velvetDeep, 1.7);
  g.ellipsoid(90, 95, 29, 2.8, 2.8, 2.4, gilt);

  // Wax-sealed provenance pedigree scroll & ceremonial medal resting on lower velvet deck
  g.box(44, 51, 34, 64, 54, 41, vellum);
  g.ellipsoid(54, 54, 38, 2.4, 1.6, 2.4, rubyGem, 'emissive_lamp');

  return finish(id, g, ctx);
}

/* ============================================================================
 * 2. Carved Twin-Blade Standing Rack (双剑雕花架, 0.016m)
 * ========================================================================== */
function buildCarvedTwinbladeRack(id, ctx) {
  const vw = PART1_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(98, 102, 54, vw);
  const stoneBase = paint('ashlar', 0x4b505c);
  const stoneTrim = paint('ashlar', 0x747a87);
  const ironwoodDark = paint('timber', 0x3e2517);
  const ironwood = paint('timber', 0x6e452b);
  const carvedMaple = paint('timber', 0xa37048);
  const brass = paint('metal', 0xdba943);
  const steelBright = paint('metal', 0xdce5f2);
  const steelDark = paint('metal', 0x525d70);
  const navyFelt = paint('silk', 0x264b78);
  const tasselCrimson = paint('silk', 0xb82838);
  const oilFlask = paintFacetGlass(0xf59e0b);

  // Heavy stepped platform base (x=4..93, z=4..49, y=0..13)
  g.box(4, 0, 4, 93, 5, 49, stoneBase);
  g.box(7, 5, 7, 90, 9, 46, stoneTrim);
  g.box(10, 9, 10, 87, 13, 43, ironwoodDark);
  g.box(38, 5, 46, 59, 11, 49, brass);

  // Maintenance whetstone box & amber blade-oil flask resting on front deck (z=31..42, y=13..22)
  g.box(20, 13, 31, 42, 19, 41, ironwood);
  g.box(23, 18, 33, 39, 21, 39, stoneTrim);
  lathe(g, 71, 36, [[13, 3.8], [18, 4.2], [22, 2.0], [25, 2.4]], oilFlask, 'emissive_lamp');
  g.box(70, 25, 35, 72, 27, 37, brass);

  // Symmetric carved dragon-cloud & antler upright pillars (x=24 & x=73, z=21..27, y=13..96)
  for (const [px, dir] of [[24, -1], [73, 1]]) {
    g.box(px - 3, 13, 18, px + 3, 20, 32, ironwoodDark);
    g.box(px - 2, 20, 21, px + 2, 91, 27, ironwood);
    lathe(g, px, 24, [[90, 3.8], [95, 2.4], [98, 3.6]], brass);
    // Lower & upper cloud-antler cantilevered weapon cradle brackets (y=38 & y=66)
    for (const cy of [38, 66]) {
      strand(
        g,
        [
          [px, cy - 5, 25],
          [px + dir * 6, cy, 31],
          [px + dir * 3, cy + 5, 34],
        ],
        carvedMaple,
        2.2
      );
      g.box(px - 3, cy - 1, 25, px + 3, cy + 3, 34, carvedMaple);
      g.box(px - 2, cy + 3, 29, px + 2, cy + 4, 33, navyFelt);
    }
  }
  // Openwork carved cloud-scroll lattice stretcher beam joining the uprights (y=24..30 & y=82..88)
  g.box(24, 24, 22, 73, 29, 26, ironwoodDark);
  g.box(24, 82, 22, 73, 87, 26, carvedMaple);
  g.ellipsoid(48, 86, 24, 8.0, 5.0, 3.0, brass);

  // Lower Tier (y=42..48, z=31): Straight-spined chivalric knight longsword + hanging crimson tassels
  strand(g, [[12, 44, 31], [48, 44, 31], [75, 44, 31]], steelBright, 2.2);
  strand(g, [[18, 44, 32], [71, 44, 32]], steelDark, 1.0);
  g.box(75, 36, 29, 78, 52, 33, brass);
  g.box(78, 42, 30, 88, 46, 32, navyFelt);
  g.ellipsoid(90, 44, 31, 2.6, 2.6, 2.4, brass);
  // Crimson silk tassel looping down from hilt to touch lower cradle & crossbeam
  strand(g, [[77, 37, 31], [75, 28, 30], [73, 22, 29]], tasselCrimson, 1.3);

  // Upper Tier (y=70..78, z=31): Curved single-edged frontier hunting sabre
  const sabrePts = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const sx = 22 + t * 62;
    const sy = 71 + Math.sin(t * Math.PI) * 3.5 + (1 - t) * 2.5;
    sabrePts.push([sx, sy, 31]);
  }
  strand(g, sabrePts.slice(1), steelBright, 2.3);
  g.box(19, 66, 29, 22, 78, 33, brass);
  strand(g, [[20, 67, 31], [13, 68, 31], [10, 74, 31]], brass, 1.3);
  strand(g, [[19, 73, 31], [10, 75, 31]], carvedMaple, 1.9);
  strand(g, [[20, 67, 31], [23, 54, 28], [24, 42, 29]], tasselCrimson, 1.2);

  return finish(id, g, ctx);
}

/* ============================================================================
 * 3. Draped Cloak Tailors Mannequin (披风假人台, 0.016m, continuous `drape()`)
 * ========================================================================== */
function buildDrapedCloakMannequin(id, ctx) {
  const vw = PART1_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(76, 126, 66, vw);
  const cx = 38;
  const cz = 33;
  const walnutDark = paint('timber', 0x3e2618);
  const walnut = paint('timber', 0x6e462c);
  const linenTorso = paint('plaster', 0xdfd3bc);
  const leatherBelt = paint('timber', 0x542c1c);
  const brass = paint('metal', 0xdfb148);
  const silverClasp = paint('metal', 0xdbe4f0);
  const cloakNavy = paint('silk', 0x1e3a6e);
  const cloakLining = paint('silk', 0x7d233a);
  const goldTrim = paint('silk', 0xe8b948);
  const cyanGem = paintFacetGlass(0x38bdf8);

  // Octagonal brass-trimmed walnut tailor exhibition pedestal (y=0..18, r=28)
  stampOctSlab(g, cx, cz, 0, 5, 29, 25, walnutDark, brass);
  stampOctSlab(g, cx, cz, 6, 11, 25, 21, walnut, walnutDark);
  stampOctSlab(g, cx, cz, 12, 16, 20, 17, walnutDark, brass);
  // Front engraved dye-workshop brass plate & tailor chalk/spool tray on dais step
  g.box(cx - 10, 6, cz + 20, cx + 10, 11, cz + 23, brass);
  lathe(g, cx - 18, cz + 12, [[12, 2.6], [17, 2.2]], goldTrim);
  lathe(g, cx + 18, cz + 12, [[12, 2.6], [18, 2.2]], cloakLining);

  // Turned walnut central baluster pole (y=16..121)
  lathe(
    g,
    cx,
    cz,
    [
      [16, 6.5],
      [21, 3.8],
      [30, 5.2],
      [38, 3.2],
      [52, 3.4],
      [104, 3.2],
      [112, 4.6],
      [118, 2.0],
      [121, 3.4],
    ],
    walnut
  );
  lathe(g, cx, cz, [[29, 5.6], [31, 5.6]], brass);

  // Tailored linen mannequin torso (y=50..98) + leather waist cinch + broad carved walnut shoulders
  for (let y = 50; y <= 96; y++) {
    const t = (y - 50) / 46;
    const rx = Math.round(9.5 + Math.sin(t * Math.PI * 0.85) * 4.5 + (t > 0.65 ? (t - 0.65) * 14 : 0));
    const rz = Math.round(6.5 + Math.sin(t * Math.PI) * 2.5);
    const mat = y >= 63 && y <= 67 ? leatherBelt : linenTorso;
    g.ellipsoid(cx, y, cz + 1, rx, 1.2, rz, mat);
  }
  g.box(cx - 3, 63, cz + 7, cx + 3, 67, cz + 9, brass);
  g.box(cx - 19, 92, cz - 5, cx + 19, 97, cz + 6, walnut);

  // Continuous parametric `drape()` expedition cloak sweeping from shoulders (y=96) down to y=24!
  // Zero clearBox after drape guarantees strict 0 DRAPE_GAP!
  drape(
    g,
    38,
    72,
    (u, v) => {
      const nu = (u - 19) / 19; // -1..1 across shoulders
      const nv = v / 72; // 0 (top shoulders) -> 1 (lower hem)
      const flare = 18 + nv * 11;
      const pleat = Math.sin(nu * Math.PI * 3.5) * (1.2 + nv * 3.0);
      const px = cx + nu * flare;
      const py = 96 - v;
      const pz = cz - 5 - nv * 13 + Math.abs(nu) * 7 + pleat;
      return [px, py, pz];
    },
    cloakNavy
  );

  // Crimson inner cape lining & golden embroidered border along front shoulder lapels
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 17, 96, cz + 5],
        [cx + s * 21, 72, cz + 4],
        [cx + s * 24, 46, cz - 1],
        [cx + s * 27, 25, cz - 8],
      ],
      goldTrim,
      1.6
    );
    strand(
      g,
      [
        [cx + s * 14, 95, cz + 6],
        [cx + s * 17, 74, cz + 6],
        [cx + s * 18, 54, cz + 3],
      ],
      cloakLining,
      1.5
    );
  }

  // Heraldic silver collar medallions, linked silver chain & sapphire chest brooch
  g.ellipsoid(cx - 11, 93, cz + 7, 2.8, 2.8, 1.8, silverClasp);
  g.ellipsoid(cx + 11, 93, cz + 7, 2.8, 2.8, 1.8, silverClasp);
  strand(g, [[cx - 11, 92, cz + 8], [cx, 86, cz + 9], [cx + 11, 92, cz + 8]], silverClasp, 1.1);
  g.ellipsoid(cx, 86, cz + 10, 2.5, 3.0, 1.8, cyanGem, 'emissive_lamp');

  return finish(id, g, ctx);
}

/* ============================================================================
 * 4. Ceremonial Attire Turntable Dais (礼服试衣座, 0.018m)
 * ========================================================================== */
function buildAttireTurntableDais(id, ctx) {
  const vw = PART1_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(104, 106, 98, vw);
  const cx = 50;
  const cz = 49;
  const walnutDark = paint('timber', 0x402719);
  const walnut = paint('timber', 0x704930);
  const mapleFrame = paint('timber', 0xb88958);
  const brass = paint('metal', 0xe3b448);
  const bronze = paint('metal', 0x9c6e32);
  const carpetCrimson = paint('silk', 0x8f2233);
  const royalCoat = paint('silk', 0x244678);
  const creamSilk = paint('silk', 0xf2e7cf);
  const mirrorGlass = paintFacetGlass(0xc8eef7);
  const lampGlow = paintFacetGlass(0xffe082);

  // Two-tier circular/octagonal brass-rimmed turntable dais carpeted in crimson velvet (y=0..18)
  stampOctSlab(g, cx, cz, 0, 7, 43, 41, walnutDark, brass);
  stampOctSlab(g, cx, cz, 8, 9, 41, 39, carpetCrimson, brass);
  // Visible brass roller ring & side meshing brass pinion gear + brake foot-pedal (x=86..98, y=0..15)!
  stampOctSlab(g, cx, cz, 10, 11, 35, 33, bronze, brass);
  stampOctSlab(g, cx, cz, 12, 17, 36, 34, walnut, brass);
  stampOctSlab(g, cx, cz, 18, 19, 33, 31, carpetCrimson, brass);

  // Side meshing brass pinion gear & foot brake pedal on +X rim
  g.box(85, 0, cz - 7, 97, 5, cz + 7, walnutDark);
  lathe(g, 91, cz, [[5, 6.2], [11, 6.2]], brass);
  for (let a = 0; a < 8; a++) {
    const th = (a * Math.PI) / 4;
    const gx = Math.round(91 + Math.cos(th) * 6.5);
    const gz = Math.round(cz + Math.sin(th) * 6.5);
    g.box(gx - 1, 6, gz - 1, gx + 1, 11, gz + 1, bronze);
  }
  g.box(88, 11, cz + 5, 97, 14, cz + 12, brass);

  // Center-left ceremonial coat/gown form on gilded stand (center (41, 46), y=19..100)
  const mx = 41;
  const mz = 46;
  lathe(g, mx, mz, [[19, 6.0], [24, 3.2], [58, 3.0], [95, 2.8], [100, 3.8]], walnut);
  for (let y = 58; y <= 92; y++) {
    const t = (y - 58) / 34;
    const rx = Math.round(8.5 + Math.sin(t * Math.PI) * 3.5 + (t > 0.6 ? (t - 0.6) * 12 : 0));
    const rz = Math.round(6.0 + Math.sin(t * Math.PI) * 2.0);
    g.ellipsoid(mx, y, mz, rx, 1.2, rz, royalCoat);
  }
  // Cream silk jabot waistcoat front & gilded ceremonial sash belt
  g.box(mx - 4, 64, mz + 5, mx + 4, 90, mz + 7, creamSilk);
  g.box(mx - 10, 62, mz - 7, mx + 10, 66, mz + 8, brass);

  // Flared ceremonial skirt coat-tails sculpted with continuous `drape()` around lower form (y=26..63)
  drape(
    g,
    30,
    36,
    (u, v) => {
      const ang = -Math.PI * 0.8 + (u / 30) * Math.PI * 1.6; // open front coat split!
      const nv = v / 36;
      const rad = 9.5 + nv * 8.5 + Math.sin(u * 1.3) * 1.4;
      return [mx + Math.sin(ang) * rad, 63 - v, mz - Math.cos(ang) * rad * 0.85];
    },
    royalCoat
  );

  // Right-rear angled brass-framed cheval dressing mirror + warm fitting sconce (x=58..78, z=24..46, y=19..92)
  strand(g, [[60, 19, 43], [60, 86, 37]], walnutDark, 2.2);
  strand(g, [[76, 19, 27], [76, 86, 21]], walnutDark, 2.2);
  g.box(58, 19, 39, 63, 24, 47, walnutDark);
  g.box(73, 19, 23, 78, 24, 31, walnutDark);
  for (let y = 26; y <= 88; y++) {
    const tilt = Math.round(((y - 26) / 62) * 5);
    const isFrame = y <= 28 || y >= 86;
    for (let s = 0; s <= 16; s++) {
      const px = 60 + s;
      const pz = 42 - s - Math.floor(tilt * 0.4);
      const onRim = isFrame || s <= 1 || s >= 15;
      g.box(px, y, pz, px, y, pz + 1, onRim ? brass : mirrorGlass, onRim ? 1 : 'emissive_glass');
    }
  }
  // Brass top crest & candle fitting lamp on mirror frame
  g.ellipsoid(68, 90, 31, 4.5, 3.0, 3.0, brass);
  g.box(56, 70, 41, 60, 72, 44, brass);
  g.ellipsoid(57, 75, 43, 2.2, 3.0, 2.2, lampGlow, 'emissive_lamp');

  return finish(id, g, ctx);
}

/* ============================================================================
 * 5. Velvet Cushion Relic Pedestal (天鹅绒展柱, 0.015m)
 * ========================================================================== */
function buildVelvetRelicPedestal(id, ctx) {
  const vw = PART1_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(70, 108, 70, vw);
  const cx = 35;
  const cz = 35;
  const marbleBase = paint('ashlar', 0x6b707d);
  const marbleLight = paint('plaster', 0xdadce3);
  const marbleFlute = paint('ashlar', 0x9aa0ad);
  const bronze = paint('metal', 0x9c6e34);
  const brass = paint('metal', 0xe6b84c);
  const gilt = paint('metal', 0xfae07a);
  const velvetCrimson = paint('silk', 0x8c1d3b);
  const domeGlass = paintFacetGlass(0xc4eef7);
  const starGlow = paintFacetGlass(0xffe885);

  // Stepped square marble column base with bronze acanthus corner guards (x=7..63, z=7..63, y=0..56)
  g.box(7, 0, 7, 63, 6, 63, marbleBase);
  g.box(10, 6, 10, 60, 12, 60, marbleLight);
  for (const kx of [7, 58]) {
    for (const kz of [7, 58]) {
      g.box(kx, 1, kz, kx + 5, 11, kz + 5, bronze);
    }
  }
  // Waisted fluted marble shaft (y=12..48) with relief medallions on all 4 faces
  g.box(15, 12, 15, 55, 48, 55, marbleLight);
  for (const f of [20, 27, 35, 43, 50]) {
    g.box(f, 15, 14, f + 1, 45, 15, marbleFlute);
    g.box(f, 15, 55, f + 1, 45, 56, marbleFlute);
    g.box(14, 15, f, 15, 45, f + 1, marbleFlute);
    g.box(55, 15, f, 56, 45, f + 1, marbleFlute);
  }
  g.ellipsoid(cx, 30, 56, 6.0, 7.0, 1.8, brass);
  g.box(11, 48, 11, 59, 53, 59, marbleFlute);
  g.box(9, 53, 9, 61, 57, 61, marbleLight);

  // Plump crimson velvet cushion & 4 golden corner tassels (y=57..64)
  g.ellipsoid(cx, 60, cz, 21, 4.5, 21, velvetCrimson);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      strand(
        g,
        [
          [cx + sx * 17, 60, cz + sz * 17],
          [cx + sx * 22, 55, cz + sz * 22],
          [cx + sx * 23, 47, cz + sz * 23],
        ],
        gilt,
        1.5
      );
    }
  }

  // Enshrined astral starburst golden chalice at center (y=63..88) + articulated appraisal lens arm
  lathe(
    g,
    cx,
    cz,
    [
      [63, 6.5],
      [66, 2.5],
      [72, 3.6],
      [75, 2.2],
      [81, 7.2],
      [85, 7.8],
    ],
    gilt
  );
  g.ellipsoid(cx, 84, cz, 5.5, 2.5, 5.5, starGlow, 'emissive_lamp');
  g.ellipsoid(cx, 90, cz, 3.2, 3.2, 3.2, starGlow, 'emissive_lamp');
  // Articulated brass magnifying loupe stand inside vitrine corner
  strand(g, [[46, 62, 44], [48, 73, 42], [43, 80, 39]], brass, 1.2);
  g.ellipsoid(42, 81, 39, 3.5, 3.5, 1.4, domeGlass, 'emissive_glass');

  // Brass-ribbed arched bell-dome glass vitrine hood (x=12..58, z=12..58, y=57..104)
  g.box(12, 57, 12, 58, 60, 58, brass);
  g.clearBox(15, 58, 15, 55, 61, 55);
  g.ellipsoid(cx, 60, cz, 20, 4.2, 20, velvetCrimson);
  // 2-cell thick translucent glass walls (y=60..86) + 4 brass corner mullions + arched brass dome ribs
  g.box(13, 60, 56, 57, 86, 57, domeGlass, 'emissive_glass');
  g.box(13, 60, 13, 57, 86, 14, domeGlass, 'emissive_glass');
  g.box(13, 60, 15, 14, 86, 55, domeGlass, 'emissive_glass');
  g.box(56, 60, 15, 57, 86, 55, domeGlass, 'emissive_glass');
  for (const [px, pz] of [[12, 12], [56, 12], [12, 56], [56, 56]]) {
    g.box(px, 57, pz, px + 2, 87, pz + 2, brass);
    strand(g, [[px + 1, 87, pz + 1], [cx + (px < cx ? -10 : 10), 96, cz + (pz < cz ? -10 : 10)], [cx, 101, cz]], brass, 1.6);
  }
  g.box(13, 86, 13, 57, 88, 57, brass);
  g.clearBox(16, 86, 16, 54, 89, 54);
  g.box(cx - 1, 84, cz - 1, cx + 1, 90, cz + 1, gilt);
  lathe(g, cx, cz, [[99, 4.2], [102, 2.0], [105, 3.0]], gilt);

  return finish(id, g, ctx);
}

/* ============================================================================
 * 6. Behemoth Skull Trophy Plinth (兽骨铭牌座, 0.019m)
 * ========================================================================== */
function buildBehemothSkullPlinth(id, ctx) {
  const vw = PART1_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(118, 106, 88, vw);
  const cx = 59;
  const cz = 44;
  const basaltDark = paint('ashlar', 0x2c3038);
  const granite = paint('ashlar', 0x4f5563);
  const forgedIron = paint('metal', 0x353b47);
  const brass = paint('metal', 0xdca943);
  const bronze = paint('metal', 0x94652e);
  const crimsonCloth = paint('silk', 0x852029);
  const bonePale = paint('plaster', 0xe6decb);
  const boneWeathered = paint('plaster', 0xc2b69d);
  const hornDark = paint('timber', 0x6e5b47);
  const emberGlow = paintFacetGlass(0xffb74d);

  // Heavy iron-riveted obsidian-granite stepped monument plinth (x=6..112, z=6..82, y=0..30)
  g.box(6, 0, 6, 112, 8, 82, basaltDark);
  g.box(12, 8, 12, 106, 18, 76, granite);
  g.box(18, 18, 18, 100, 29, 70, basaltDark);
  // Iron corner straps & rivets + front brass subjugation medal plaque (z=75..80)
  for (const [ix, iz] of [[12, 12], [101, 12], [12, 71], [101, 71]]) {
    g.box(ix, 8, iz, ix + 5, 29, iz + 5, forgedIron);
    setCell(g, ix + 2, 14, iz + (iz > 40 ? 5 : 0), brass);
    setCell(g, ix + 2, 23, iz + (iz > 40 ? 5 : 0), brass);
  }
  g.box(cx - 18, 10, 75, cx + 18, 22, 78, brass);
  relief(g, cx - 16, 12, 78, 32, 8, bronze);
  g.ellipsoid(cx, 16, 79, 3.8, 3.8, 1.6, emberGlow, 'emissive_lamp');

  // 4 corner iron bollard posts & draped guard chains around lower step
  const posts = [[10, 10], [108, 10], [10, 78], [108, 78]];
  for (const [px, pz] of posts) {
    g.box(px - 2, 8, pz - 2, px + 2, 26, pz + 2, forgedIron);
    g.ellipsoid(px, 27, pz, 2.8, 2.4, 2.8, brass);
  }
  strand(g, [[10, 22, 10], [10, 16, 44], [10, 22, 78]], forgedIron, 1.1);
  strand(g, [[108, 22, 10], [108, 16, 44], [108, 22, 78]], forgedIron, 1.1);
  strand(g, [[10, 22, 10], [59, 16, 10], [108, 22, 10]], forgedIron, 1.1);

  // Crimson trophy banner runner & heavy wrought-iron skull cradle (y=29..48)
  g.box(cx - 16, 28, 22, cx + 16, 31, 72, crimsonCloth);
  g.box(cx - 16, 16, 70, cx + 16, 29, 72, crimsonCloth);
  strand(g, [[cx - 10, 30, 34], [cx - 6, 48, 40]], forgedIron, 2.8);
  strand(g, [[cx + 10, 30, 34], [cx + 6, 48, 40]], forgedIron, 2.8);
  strand(g, [[cx, 30, 52], [cx, 44, 54]], forgedIron, 2.6);

  // Sculpted ancient wasteland behemoth fossil skull (y=40..78, angled forward toward +Z)
  // Cranium vault, brow ridge, zygomatic cheekbones, elongated snout & serrated fangs
  g.ellipsoid(cx, 58, 38, 17, 13, 15, bonePale);
  g.ellipsoid(cx, 52, 54, 12, 9, 14, bonePale);
  g.ellipsoid(cx, 47, 67, 8, 6, 9, boneWeathered);
  for (const s of [-1, 1]) {
    // Cheekbone arches & deep dark eye sockets
    g.ellipsoid(cx + s * 15, 54, 48, 5, 5, 8, boneWeathered);
    g.clearBox(cx + s * 13 - 3, 53, 47, cx + s * 13 + 3, 60, 56);
    // Nasal cavity & heavy fangs
    for (const [fz, fh] of [[56, 6], [62, 7], [68, 9]]) {
      strand(g, [[cx + s * 6, 45, fz], [cx + s * 5, 45 - fh, fz + 1]], bonePale, 1.5);
    }
  }
  g.clearBox(cx - 3, 47, 71, cx + 3, 51, 77);

  // Sweeping coiled colossal behemoth horns curving outward, backward, and soaring upward (y=62..101)!
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 13, 63, 36],
        [cx + s * 29, 68, 28],
        [cx + s * 42, 79, 32],
        [cx + s * 46, 92, 44],
      ],
      boneWeathered,
      4.5
    );
    strand(
      g,
      [
        [cx + s * 44, 88, 40],
        [cx + s * 41, 97, 53],
        [cx + s * 34, 101, 61],
      ],
      hornDark,
      2.6
    );
  }

  return finish(id, g, ctx);
}

/* ============================================================================
 * 7. Rare Companion Rest Paddock (伙伴栖息栏, 0.020m, ~2.64m x 1.36m x 2.16m <= 4.0m)
 * ========================================================================== */
function buildRareCompanionPaddock(id, ctx) {
  const vw = PART1_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(138, 72, 114, vw);
  const kerbStone = paint('ashlar', 0x767870);
  const cobble = paint('ashlar', 0x595c55);
  const turfGrass = paint('thatch', 0x4d8c46);
  const birchFence = paint('timber', 0xd6c3a5);
  const cedarRoof = paint('tile', 0x8c4a2e);
  const timberPost = paint('timber', 0x6e472b);
  const fleeceWarm = paint('silk', 0xebd9bd);
  const cushionCoral = paint('silk', 0xc95b48);
  const brass = paint('metal', 0xdba948);
  const springWater = paintFacetGlass(0x38bdf8);
  const toyBlue = paint('silk', 0x2563eb);
  const toyGold = paint('silk', 0xeab308);

  // Stone-kerbed lawn & cobble paddock base (x=4..133, z=4..109, y=0..8 -> 2.60m x 2.12m)
  g.box(4, 0, 4, 133, 5, 109, cobble);
  g.box(6, 5, 6, 131, 8, 107, kerbStone);
  g.box(11, 6, 11, 126, 9, 102, turfGrass);
  // Stepping flagstone path from front gate to cushion
  for (const [sx, sz] of [[68, 92], [64, 78], [56, 65], [46, 54]]) {
    g.ellipsoid(sx, 9, sz, 7, 1.5, 5, kerbStone);
  }

  // White-birch carved ball-finial low picket fence & front gate (y=8..30)
  const fencePosts = [
    [9, 9], [40, 9], [70, 9], [100, 9], [128, 9],
    [9, 40], [9, 72], [9, 104],
    [128, 40], [128, 72], [128, 104],
    [42, 104], [56, 104], [82, 104], [98, 104],
  ];
  for (const [px, pz] of fencePosts) {
    g.box(px - 2, 8, pz - 2, px + 2, 26, pz + 2, birchFence);
    g.ellipsoid(px, 28, pz, 3.0, 2.8, 3.0, brass);
  }
  // Horizontal birch rails & pickets around perimeter (leaving front gate opening x=58..80 slightly ajar)
  for (const ry of [13, 22]) {
    g.box(9, ry, 8, 128, ry + 2, 10, birchFence);
    g.box(8, ry, 9, 10, ry + 2, 104, birchFence);
    g.box(127, ry, 9, 129, ry + 2, 104, birchFence);
    g.box(9, ry, 103, 56, ry + 2, 105, birchFence);
    g.box(82, ry, 103, 128, ry + 2, 105, birchFence);
  }
  for (let x = 15; x <= 122; x += 7) {
    g.box(x, 9, 8, x + 1, 24, 10, birchFence);
    if (x < 52 || x > 86) g.box(x, 9, 103, x + 1, 24, 105, birchFence);
  }
  for (let z = 16; z <= 98; z += 7) {
    g.box(8, 9, z, 10, 24, z + 1, birchFence);
    g.box(127, 9, z, 129, 24, z + 1, birchFence);
  }
  // Swung-open carved birch wicket gate leaf (from hinge (56, 104) to (74, 109))
  strand(g, [[56, 13, 104], [74, 13, 109]], birchFence, 1.5);
  strand(g, [[56, 22, 104], [74, 22, 109]], birchFence, 1.5);
  g.box(73, 9, 108, 75, 25, 110, birchFence);

  // Rear-left pitched timber sun-canopy pavilion (x=14..68, z=14..60, y=9..67) + plush warm fleece nest bed
  for (const [cx, cz] of [[16, 16], [64, 16], [16, 56], [64, 56]]) {
    g.box(cx - 2, 9, cz - 2, cx + 2, 52, cz + 2, timberPost);
  }
  stampGableHood(g, 12, 68, 12, 60, 52, 14, cedarRoof, timberPost, birchFence);
  // Plush oval fleece bolster bed inside canopy (center (40, 36), y=9..20)
  g.ellipsoid(40, 13, 36, 19, 4.5, 15, cushionCoral);
  g.ellipsoid(40, 15, 36, 14, 3.5, 11, fleeceWarm);

  // Front-right carved stone spring-water drinking trough with brass lion-spout (x=88..118, z=62..86, y=9..26)
  g.box(88, 9, 62, 118, 19, 86, kerbStone);
  g.clearBox(92, 14, 66, 114, 20, 82);
  g.box(92, 14, 66, 114, 17, 82, springWater, 'emissive_glass');
  g.box(113, 17, 72, 118, 26, 76, kerbStone);
  g.box(110, 22, 73, 114, 24, 75, brass);
  g.box(110, 17, 73, 111, 22, 75, springWater, 'emissive_glass');

  // Companion climbing perch & colorful yarn-ball toy rack (x=88..118, z=20..48, y=9..42)
  g.box(92, 9, 24, 114, 12, 42, timberPost);
  g.box(95, 12, 31, 98, 38, 34, timberPost);
  g.box(108, 12, 31, 111, 30, 34, timberPost);
  g.box(91, 37, 27, 104, 40, 38, birchFence);
  g.box(103, 29, 28, 116, 32, 37, birchFence);
  g.ellipsoid(90, 13, 46, 4.2, 4.0, 4.2, toyBlue);
  g.ellipsoid(99, 12, 48, 3.6, 3.5, 3.6, toyGold);

  return finish(id, g, ctx);
}

/* ============================================================================
 * 8. Miniature Estate Blueprint Table (庄园沙盘桌, 0.018m)
 * ========================================================================== */
function buildMiniatureEstateTable(id, ctx) {
  const vw = PART1_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(124, 68, 88, vw);
  const darkOak = paint('timber', 0x3f291a);
  const carvedOak = paint('timber', 0x6e492f);
  const rimOak = paint('timber', 0x9c6e4b);
  const brass = paint('metal', 0xe0b248);
  const meadow = paint('thatch', 0x4e9146);
  const hillMoss = paint('thatch', 0x3b7339);
  const streamBlue = paintFacetGlass(0x38bdf8);
  const manorWall = paint('plaster', 0xebe2cc);
  const redRoof = paint('tile', 0xa8322c);
  const bridgeStone = paint('ashlar', 0x848a96);
  const parchment = paint('plaster', 0xf4ead2);

  // Four carved oak legs, lower blueprint scroll-rack stretcher & wide table apron (x=5..118, z=5..82, y=0..42)
  for (const [lx, lz] of [[9, 9], [108, 9], [9, 72], [108, 72]]) {
    lathe(
      g,
      lx + 2,
      lz + 2,
      [
        [0, 4.2],
        [5, 3.0],
        [14, 4.4],
        [24, 3.0],
        [35, 4.2],
      ],
      darkOak
    );
    lathe(g, lx + 2, lz + 2, [[13, 4.6], [15, 4.6]], brass);
  }
  // Lower scroll-storage shelf (y=10..13) with rolled estate blueprint scrolls
  g.box(11, 10, 11, 112, 12, 74, carvedOak);
  for (const sx of [28, 42, 56]) {
    g.box(sx, 13, 24, sx + 8, 16, 62, parchment);
    g.box(sx + 2, 13, 42, sx + 6, 17, 44, redRoof);
  }

  // Wide carved oak sandtable frame & recessed diorama basin (y=34..43)
  g.box(5, 34, 5, 118, 40, 82, darkOak);
  g.box(4, 40, 4, 119, 44, 83, rimOak);
  for (const [kx, kz] of [[4, 4], [115, 4], [4, 79], [115, 79]]) {
    g.box(kx, 40, kz, kx + 4, 45, kz + 4, brass);
  }
  g.clearBox(11, 41, 11, 112, 46, 76);

  // 3D miniature estate landscape: green meadow floor, terraced hills & winding sapphire stream
  g.box(11, 40, 11, 112, 42, 76, meadow);
  g.ellipsoid(30, 44, 25, 16, 5.5, 12, hillMoss);
  g.ellipsoid(90, 44, 24, 15, 6.5, 11, hillMoss);
  // Winding stream running diagonally from (16, 20) through center bridge (60, 46) to (108, 66)
  for (let x = 14; x <= 110; x++) {
    const sz = Math.round(45 + Math.sin((x - 14) * 0.065) * 14);
    g.box(x, 41, sz - 3, x, 43, sz + 3, streamBlue, 'emissive_glass');
  }

  // Miniature arched stone & timber bridge spanning the stream at x=56..68
  for (let z = 34; z <= 56; z++) {
    const arch = Math.round(Math.sin(((z - 34) / 22) * Math.PI) * 4);
    g.box(58, 43 + arch, z, 65, 45 + arch, z, bridgeStone);
  }

  // Miniature red-roofed manor house (x=22..46, z=44..64, y=43..59)
  g.box(24, 43, 46, 44, 52, 62, manorWall);
  stampGableHood(g, 22, 46, 44, 64, 52, 7, redRoof, manorWall, darkOak);
  g.box(32, 43, 62, 36, 48, 63, darkOak);

  // Miniature timber windmill tower with 4 sails on the northeast hill (center (90, 24), y=47..65)
  lathe(g, 90, 24, [[47, 5.2], [58, 3.6], [61, 4.0]], manorWall);
  lathe(g, 90, 24, [[61, 4.4], [64, 1.2]], redRoof);
  strand(g, [[83, 52, 30], [97, 64, 30]], parchment, 1.1);
  strand(g, [[83, 64, 30], [97, 52, 30]], parchment, 1.1);
  g.box(89, 57, 28, 91, 59, 31, darkOak);

  // Miniature orchard trees, estate flag pins & brass command scale-ruler on front oak rim
  for (const [tx, tz] of [[22, 24], [38, 22], [74, 24], [98, 52]]) {
    g.box(tx, 43, tz, tx + 1, 48, tz + 1, darkOak);
    g.ellipsoid(tx, 50, tz, 3.6, 3.2, 3.6, meadow);
  }
  for (const [fx, fz, col] of [[48, 56, redRoof], [76, 44, brass]]) {
    g.box(fx, 43, fz, fx, 53, fz, brass);
    g.box(fx + 1, 50, fz, fx + 4, 53, fz, col);
  }
  // Brass command scale-ruler & compass resting on front rim (z=78..81)
  g.box(34, 44, 78, 76, 45, 81, brass);

  return finish(id, g, ctx);
}

/* ============================================================================
 * 9. Deepwell Stratum Record Stele (百层攻略碑, 0.018m)
 * ========================================================================== */
function buildDeepwellRecordStele(id, ctx) {
  const vw = PART1_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(88, 130, 60, vw);
  const cx = 44;
  const cz = 30;
  const bluestoneDark = paint('ashlar', 0x3b424f);
  const bluestone = paint('ashlar', 0x656e80);
  const obsidianStele = paint('ashlar', 0x20242e);
  const basaltBand = paint('ashlar', 0x323846);
  const brass = paint('metal', 0xe3b549);
  const silverPlaque = paint('metal', 0xd6e0ed);
  const bronze = paint('metal', 0x9c6e32);
  const navyBanner = paint('silk', 0x274c78);
  const crystalCyan = paintFacetGlass(0x38bdf8);
  const starGold = paintFacetGlass(0xfacc15);

  // Three-tier bluestone stepped platform with corner balustrade posts (x=4..84, z=4..56, y=0..22)
  g.box(4, 0, 4, 84, 6, 56, bluestoneDark);
  g.box(10, 6, 9, 78, 13, 51, bluestone);
  g.box(16, 13, 14, 72, 20, 46, bluestoneDark);
  // Low stone corner posts & bronze guard bars around middle step
  for (const [px, pz] of [[12, 11], [76, 11], [12, 49], [76, 49]]) {
    g.box(px - 2, 13, pz - 2, px + 2, 26, pz + 2, bluestone);
    g.box(px - 1, 26, pz - 1, px + 1, 28, pz + 1, brass);
  }
  g.box(12, 21, 10, 76, 23, 12, bronze);
  g.box(10, 21, 11, 12, 23, 49, bronze);
  g.box(76, 21, 11, 78, 23, 49, bronze);

  // Towering jet-black basalt commemorative square obelisk stele (y=20..112)
  for (let y = 20; y <= 110; y++) {
    const t = (y - 20) / 90;
    const rx = Math.round(16 - t * 4.5);
    const rz = Math.round(10 - t * 2.5);
    const isBand = y === 38 || y === 58 || y === 78 || y === 98;
    g.box(cx - rx, y, cz - rz, cx + rx, y, cz + rz, isBand ? bronze : obsidianStele);
  }

  // Tiered inlaid gold & silver expedition roster plaques for strata 25 / 50 / 75 / 100 + glowing rune spine
  for (const [py, rx, mat] of [
    [27, 11, silverPlaque],
    [46, 10, silverPlaque],
    [66, 9, brass],
    [86, 8, brass],
  ]) {
    g.box(cx - rx, py, cz + 8, cx + rx, py + 7, cz + 10, mat);
    g.box(cx - rx, py, cz - 10, cx + rx, py + 7, cz - 8, basaltBand);
  }
  g.box(cx - 1, 25, cz + 9, cx + 1, 96, cz + 11, crystalCyan, 'emissive_lamp');

  // Twin eternal blue-crystal wall sconces flanking the stele waist (x=22 & x=66, y=42..60)
  for (const s of [-1, 1]) {
    const lx = cx + s * 20;
    g.box(cx + s * 14, 46, cz - 2, lx, 49, cz + 2, bronze);
    lathe(g, lx, cz, [[43, 2.2], [49, 4.0], [52, 3.2]], brass);
    g.ellipsoid(lx, 56, cz, 3.0, 4.5, 3.0, crystalCyan, 'emissive_lamp');
  }
  // Honor banners flanking base of stele
  g.box(cx - 19, 20, cz + 8, cx - 14, 36, cz + 10, navyBanner);
  g.box(cx + 14, 20, cz + 8, cx + 19, 36, cz + 10, navyBanner);

  // Brass astral starburst crown atop the obelisk (y=110..126)
  g.box(cx - 13, 109, cz - 9, cx + 13, 113, cz + 9, brass);
  g.ellipsoid(cx, 118, cz, 6.5, 6.5, 4.5, brass);
  g.ellipsoid(cx, 118, cz, 3.5, 3.5, 5.2, starGold, 'emissive_lamp');
  strand(g, [[cx - 11, 118, cz], [cx + 11, 118, cz]], brass, 1.4);
  strand(g, [[cx, 111, cz], [cx, 126, cz]], brass, 1.5);

  return finish(id, g, ctx);
}

/* ============================================================================
 * 10. Master Artisan Crest Casket (匠师徽章匣, 0.015m)
 * ========================================================================== */
function buildArtisanCrestCasket(id, ctx) {
  const vw = PART1_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(86, 88, 64, vw);
  const walnutDark = paint('timber', 0x3e2418);
  const rosewood = paint('timber', 0x6b2820);
  const tableOak = paint('timber', 0x7d5133);
  const brocadeCrimson = paint('silk', 0x8c2030);
  const goldTrim = paint('silk', 0xe6b84a);
  const emeraldVelvet = paint('silk', 0x1b5e43);
  const brass = paint('metal', 0xe6ba4c);
  const silverMedal = paint('metal', 0xd8e2ef);
  const bronzeMedal = paint('metal', 0xb37436);
  const vellum = paint('plaster', 0xf4ead2);
  const lidCrystal = paintFacetGlass(0xc8eef7);

  // Cabriole-legged carved walnut display table (x=6..80, z=6..58, y=0..46)
  for (const [lx0, lx1, lz0, lz1] of [
    [9, 13, 9, 13],
    [77, 73, 9, 13],
    [9, 13, 55, 51],
    [77, 73, 55, 51],
  ]) {
    g.box(lx0 - 2, 0, lz0 - 2, lx0 + 2, 4, lz0 + 2, brass);
    strand(
      g,
      [
        [lx0, 3, lz0],
        [lx0 + (lx0 < 43 ? -2 : 2), 22, lz0 + (lz0 < 32 ? -2 : 2)],
        [lx1, 41, lz1],
      ],
      walnutDark,
      2.4
    );
  }
  // Lower carved stretcher shelf (y=14..17) + tabletop with gold-fringed crimson brocade runner (y=40..46)
  g.box(8, 14, 8, 78, 16, 56, walnutDark);
  g.box(6, 40, 6, 80, 45, 58, tableOak);
  g.box(22, 41, 5, 64, 46, 59, brocadeCrimson);
  g.box(22, 34, 58, 64, 45, 59, brocadeCrimson);
  g.box(22, 32, 58, 64, 34, 59, goldTrim);

  // Gold-cornered purple-sandalwood presentation casket on tabletop (x=15..68, z=16..48, y=46..58)
  g.box(15, 46, 16, 68, 57, 48, rosewood);
  for (const kx of [15, 65]) {
    for (const kz of [16, 45]) {
      g.box(kx, 46, kz, kx + 3, 57, kz + 3, brass);
    }
  }
  g.clearBox(19, 51, 20, 64, 58, 44);
  g.box(19, 51, 20, 64, 53, 44, emeraldVelvet);
  // Compartment dividers separating 4 Grandmaster Craft Crests & certificate slot
  g.box(41, 53, 20, 42, 56, 36, rosewood);
  g.box(19, 53, 35, 64, 56, 36, rosewood);

  // 4 sculpted Grandmaster craft crests: Blacksmith Hammer, Luthier Harp, Alchemist Cauldron, Tailor Crest
  g.ellipsoid(27, 55, 27, 4.8, 1.6, 4.2, brass);
  g.ellipsoid(35, 55, 27, 4.2, 1.6, 4.2, silverMedal);
  g.ellipsoid(49, 55, 27, 4.8, 1.6, 4.2, bronzeMedal);
  g.ellipsoid(58, 55, 27, 4.2, 1.6, 4.2, brass);
  // Rolled wax-sealed guild master certificate scroll along front velvet slot (z=38..43)
  g.box(23, 53, 38, 60, 56, 42, vellum);
  g.ellipsoid(42, 56, 41, 2.4, 1.6, 2.2, brocadeCrimson);

  // Propped-open crystal-paneled sandalwood casket lid (z=11..18, y=57..84) + brass stay-rods
  for (let dy = 0; dy <= 26; dy++) {
    const lz = 17 - Math.floor(dy * 0.18);
    for (let x = 15; x <= 68; x++) {
      const inPane = x >= 21 && x <= 62 && dy >= 4 && dy <= 22;
      if (!inPane) {
        g.box(x, 57 + dy, lz - 1, x, 57 + dy, lz + 1, dy >= 24 ? brass : rosewood);
      } else {
        g.box(x, 57 + dy, lz, x, 57 + dy, lz + 1, lidCrystal, 'emissive_glass');
      }
    }
  }
  strand(g, [[18, 56, 30], [18, 71, 15]], brass, 1.0);
  strand(g, [[65, 56, 30], [65, 71, 15]], brass, 1.0);

  return finish(id, g, ctx);
}

/* ============================================================================
 * 11. Grand Guild Roofed Bounty Board (公会大悬赏榜, 0.019m, spanZ >= 48)
 * ========================================================================== */
function buildGrandGuildBountyBoard(id, ctx) {
  const vw = PART1_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(154, 128, 56, vw);
  const bluestone = paint('ashlar', 0x525763);
  const kerbDark = paint('ashlar', 0x383c45);
  const darkOak = paint('timber', 0x3f291a);
  const oakBoard = paint('timber', 0x6e4a2f);
  const lightOak = paint('timber', 0x9c6e49);
  const glazedCyanTile = paint('tile', 0x2c6e63);
  const brass = paint('metal', 0xe0b046);
  const wroughtIron = paint('metal', 0x2a2e36);
  const parchment = paint('plaster', 0xf3e7cc);
  const agedPaper = paint('plaster', 0xdfd0b0);
  const redUrgent = paint('glaze', 0xb8252b);
  const blueNotice = paint('silk', 0x285582);
  const lampGlow = paintFacetGlass(0xffd166);

  // Full-width bluestone standing platform & pier plinths (x=4..149, z=4..51, y=0..10 -> spanZ = 48!)
  g.box(4, 0, 4, 149, 5, 51, kerbDark);
  g.box(7, 5, 7, 146, 9, 48, bluestone);

  // Heavy mortise-and-tenon twin oak main columns (x=14..22 & x=131..139, y=9..102) + knee braces
  for (const px of [18, 135]) {
    g.box(px - 6, 9, 14, px + 6, 17, 40, kerbDark);
    g.box(px - 4, 17, 23, px + 4, 119, 31, darkOak);
    // Front & rear diagonal timber eave braces widening Z silhouette
    strand(g, [[px, 72, 27], [px, 103, 10]], darkOak, 2.2);
    strand(g, [[px, 72, 27], [px, 103, 44]], darkOak, 2.2);
  }

  // Broad framed oak bulletin board (x=22..131, y=34..96, z=25..29) + lower registration drop-box shelf
  g.box(16, 30, 22, 137, 35, 38, lightOak);
  g.box(22, 35, 25, 131, 96, 29, oakBoard);
  g.box(22, 92, 24, 131, 96, 31, darkOak);
  // Bounty claim registration wooden coffer & ledger on lower shelf (x=108..126, y=35..44, z=30..38)
  g.box(108, 35, 29, 126, 44, 38, darkOak);
  g.box(112, 44, 32, 122, 45, 35, brass);

  // Double-pitched glazed cyan-tile overhanging roof (x=3..150, z=3..51, y=96..124 -> full 49-cell Z span!)
  stampGableHoodCompact(g, 3, 150, 3, 51, 97, 24, glazedCyanTile, lightOak, darkOak);
  g.ellipsoid(76, 123, 27, 5.0, 3.0, 3.5, brass);

  // Two stormproof brass lanterns suspended beneath the front eave (x=34 & x=119, z=43)
  stampHangingLantern(g, 34, 105, 43, wroughtIron, brass, lampGlow);
  stampHangingLantern(g, 119, 105, 43, wroughtIron, brass, lampGlow);

  // Staggered wax-sealed parchment bounty notices & red-lacquer urgent wooden tallies across the board
  const posters = [
    [27, 40, 14, 18, parchment, redUrgent],
    [44, 43, 16, 20, agedPaper, brass],
    [63, 39, 18, 22, parchment, redUrgent],
    [84, 42, 15, 19, agedPaper, blueNotice],
    [29, 64, 17, 22, agedPaper, redUrgent],
    [49, 67, 15, 19, parchment, blueNotice],
    [68, 65, 19, 23, parchment, brass],
    [90, 66, 16, 20, agedPaper, redUrgent],
    [109, 63, 16, 22, parchment, brass],
  ];
  for (const [bx, by, bw, bh, paperMat, sealMat] of posters) {
    g.box(bx, by, 30, bx + bw, by + bh, 31, paperMat);
    g.box(bx + bw - 4, by + 2, 31, bx + bw - 1, by + 5, 32, sealMat);
    setCell(g, bx + Math.floor(bw / 2), by + bh - 1, 32, brass);
  }
  // Hanging red-lacquer urgent dispatch wooden tags along left rail
  for (const tx of [96, 102]) {
    g.box(tx, 46, 30, tx + 4, 59, 32, redUrgent);
    setCell(g, tx + 2, 58, 33, brass);
  }

  return finish(id, g, ctx);
}

/* ============================================================================
 * 12. Co-Op Party Recruitment Board (小队招募板, 0.017m, spanZ >= 47)
 * ========================================================================== */
function buildPartyRecruitBoard(id, ctx) {
  const vw = PART1_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(118, 124, 56, vw);
  const stonePlinth = paint('ashlar', 0x5c616e);
  const stoneDark = paint('ashlar', 0x3e424c);
  const pineDark = paint('timber', 0x4a311f);
  const pineWood = paint('timber', 0x7d5536);
  const pineLight = paint('timber', 0xab7a52);
  const roofShingle = paint('tile', 0x5c3a24);
  const brass = paint('metal', 0xe3b448);
  const roleShieldRed = paint('glaze', 0xb82e2e);
  const roleRangerGreen = paint('thatch', 0x3f824e);
  const roleHealerBlue = paint('silk', 0x2b6394);
  const roleArtisanGold = paint('silk', 0xd99b26);
  const vellum = paint('plaster', 0xf4ead2);
  const plumeWhite = paint('feather', 0xf8fafc);

  // Stone footing & standing flagstone apron (x=5..112, z=5..51, y=0..9 -> spanZ = 47!)
  g.box(5, 0, 5, 112, 4, 51, stoneDark);
  g.box(8, 4, 8, 109, 8, 48, stonePlinth);

  // Pinewood twin-bay upright recruitment frame (x=14..103, y=8..102, z=21..28)
  for (const px of [16, 58, 100]) {
    g.box(px - 3, 8, 18, px + 3, 16, 32, stoneDark);
    g.box(px - 2, 16, 22, px + 2, 111, 27, pineDark);
  }
  g.box(16, 30, 23, 100, 96, 26, pineWood);
  // Shingled pitched rain hood (x=8..109, z=7..43, y=97..113)
  stampGableHood(g, 8, 109, 7, 43, 98, 14, roofShingle, pineLight, pineDark);

  // Top carved wooden party rally crest: crossed sword, shield & brass hunting horn (y=105..121, z=32..38)
  g.ellipsoid(58, 112, 34, 9.0, 8.5, 2.5, roleShieldRed);
  g.ellipsoid(58, 112, 35, 6.0, 5.5, 2.5, brass);
  strand(g, [[46, 105, 33], [70, 120, 33]], silverColor(), 1.5);
  strand(g, [[70, 105, 33], [46, 120, 33]], brass, 1.5);

  // 4 role columns (Shield Vanguard, Ranger, Apothecary, Artisan) with colored wooden flip-plaques
  const cols = [
    [23, roleShieldRed],
    [39, roleRangerGreen],
    [66, roleHealerBlue],
    [82, roleArtisanGold],
  ];
  for (const [cx, roleMat] of cols) {
    // Role emblem header plaque
    g.box(cx, 84, 27, cx + 11, 92, 29, roleMat);
    g.box(cx + 4, 87, 29, cx + 7, 90, 30, brass);
    // 3 rows of hanging flip-cards on brass pegs
    for (const ry of [38, 53, 68]) {
      g.box(cx + 5, ry + 10, 27, cx + 6, ry + 11, 30, brass);
      g.box(cx + 1, ry, 27, cx + 10, ry + 10, 29, ry === 53 ? pineLight : vellum);
      g.box(cx + 2, ry + 7, 29, cx + 9, ry + 9, 30, roleMat);
    }
  }

  // Front sign-in writing lectern shelf (x=76..102, z=27..47, y=8..44) with open roster, white quill & rally bell!
  g.box(86, 8, 38, 92, 38, 44, pineDark);
  g.box(76, 38, 27, 102, 42, 47, pineLight);
  g.box(80, 42, 31, 96, 44, 43, vellum);
  // Goose-quill in brass inkpot + hanging brass party rally bell on right post
  g.box(97, 42, 33, 100, 46, 36, brass);
  strand(g, [[98, 45, 34], [102, 56, 31]], plumeWhite, 1.3);
  g.box(102, 74, 24, 109, 76, 26, pineDark);
  lathe(g, 108, 25, [[66, 4.2], [70, 2.8], [74, 1.6]], brass);

  return finish(id, g, ctx);
}

function silverColor() {
  return paint('metal', 0xd6e0ed);
}

/* ============================================================================
 * 13. Wrought-Iron Custom Shop Signpost (铁艺商铺牌, 0.017m, planter X/Z >= 48)
 * ========================================================================== */
function buildWroughtShopSignpost(id, ctx) {
  const vw = PART1_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(84, 142, 60, vw);
  const cx = 42;
  const cz = 30;
  const graniteDark = paint('ashlar', 0x454954);
  const graniteLight = paint('ashlar', 0x737987);
  const richSoil = paint('timber', 0x3b281c);
  const hedgeLeaf = paint('thatch', 0x3f8044);
  const flowerRose = paint('silk', 0xd9385a);
  const flowerGold = paint('silk', 0xf5b82e);
  const castIron = paint('metal', 0x262a33);
  const brass = paint('metal', 0xe3b448);
  const walnutSign = paint('timber', 0x73492d);
  const potionCyan = paintFacetGlass(0x38bdf8);
  const bootLeather = paint('timber', 0x9c4a2d);
  const lampGlow = paintFacetGlass(0xffd466);

  // Octagonal ballasted granite curb-planter base (r=25 -> 51x51 cells in X/Z, y=0..18 -> X & Z both >= 51!)
  stampOctSlab(g, cx, cz, 0, 5, 26, 25, graniteDark, graniteLight);
  stampOctSlab(g, cx, cz, 6, 16, 24, 23, graniteLight, graniteDark);
  stampOctSlab(g, cx, cz, 14, 17, 20, 19, richSoil);
  // Lush flowering shrub ring crowning the granite planter (y=17..25)
  for (let a = 0; a < 8; a++) {
    const th = (a * Math.PI) / 4;
    const fx = Math.round(cx + Math.cos(th) * 14);
    const fz = Math.round(cz + Math.sin(th) * 13);
    g.ellipsoid(fx, 20, fz, 6.2, 4.5, 6.2, hedgeLeaf);
    g.ellipsoid(fx, 24, fz, 2.4, 2.0, 2.4, a % 2 === 0 ? flowerRose : flowerGold);
  }

  // Fluted cast-iron central lamppost column (y=16..139) with brass collars & spire finial
  lathe(
    g,
    cx,
    cz,
    [
      [16, 7.5],
      [24, 5.2],
      [34, 6.0],
      [40, 3.8],
      [118, 3.4],
      [126, 5.0],
      [133, 2.4],
      [139, 1.2],
    ],
    castIron
  );
  lathe(g, cx, cz, [[33, 6.4], [35, 6.4]], brass);
  lathe(g, cx, cz, [[125, 5.4], [127, 5.4]], brass);

  // Bilateral S-scroll wrought-iron cantilever arms (x=5..79, y=98..126)
  g.box(6, 118, cz - 1, 78, 121, cz + 1, castIron);
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 3, 98, cz],
        [cx + s * 14, 108, cz],
        [cx + s * 22, 118, cz],
      ],
      castIron,
      1.7
    );
    // Decorative S-volute curl above & below each arm
    strand(
      g,
      [
        [cx + s * 12, 121, cz],
        [cx + s * 20, 129, cz],
        [cx + s * 28, 125, cz],
        [cx + s * 25, 121, cz],
      ],
      brass,
      1.3
    );
  }

  // Left cantilever (x=9..33): Solid iron rings suspending polychrome apothecary potion-flask signboard
  g.box(14, 112, cz - 1, 15, 118, cz + 1, castIron);
  g.box(28, 112, cz - 1, 29, 118, cz + 1, castIron);
  g.box(9, 84, cz - 2, 33, 112, cz + 2, walnutSign);
  relief(g, 11, 86, cz + 2, 20, 24, brass);
  // Relief glowing blue potion flask emblem on both faces of left sign
  g.ellipsoid(21, 95, cz, 5.5, 5.5, 3.4, potionCyan, 'emissive_lamp');
  g.box(19, 100, cz - 2, 23, 105, cz + 2, brass);

  // Right cantilever (x=49..77): Cobbler's 3D carved leather boot trade emblem + hanging corner streetlamp!
  g.box(55, 112, cz - 1, 56, 118, cz + 1, castIron);
  g.box(51, 92, cz - 3, 59, 112, cz + 3, bootLeather);
  g.box(50, 90, cz - 3, 66, 97, cz + 3, bootLeather);
  g.box(50, 88, cz - 3, 66, 90, cz + 3, brass);
  stampHangingLantern(g, 74, 118, cz, castIron, brass, lampGlow);

  return finish(id, g, ctx);
}

/* ============================================================================
 * 14. Swivel Tavern Tankard Signpost (酒馆木幌架, 0.017m, spanZ >= 48)
 * ========================================================================== */
function buildTavernTankardSignrack(id, ctx) {
  const vw = PART1_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(90, 130, 58, vw);
  const flagstone = paint('ashlar', 0x5d5852);
  const charredOak = paint('timber', 0x3b2416);
  const barrelOak = paint('timber', 0x7d4e2d);
  const mugOak = paint('timber', 0xa86e3e);
  const ironHoop = paint('metal', 0x2c2e36);
  const brass = paint('metal', 0xe6b849);
  const aleFoam = paint('plaster', 0xf7f2e4);
  const wheatGold = paint('thatch', 0xdba638);
  const herbGreen = paint('thatch', 0x4b8a44);
  const slateBoard = paint('ashlar', 0x2a2f36);
  const lampGlow = paintFacetGlass(0xffc957);

  // Flagstone base combining a hooped oak ale barrel & rosemary flowerbox (x=6..84, z=5..53, y=0..34 -> spanZ = 49!)
  g.box(6, 0, 5, 84, 5, 53, flagstone);
  // Hooped oak ale keg resting upright beside left gallows post (center (22, 34), y=5..33)
  lathe(
    g,
    22,
    34,
    [
      [5, 9.5],
      [12, 11.5],
      [19, 12.2],
      [26, 11.5],
      [32, 9.5],
    ],
    barrelOak
  );
  lathe(g, 22, 34, [[10, 11.8], [12, 11.8]], ironHoop);
  lathe(g, 22, 34, [[25, 11.8], [27, 11.8]], ironHoop);
  g.box(20, 17, 45, 24, 20, 49, brass);

  // Timber herb planter box along rear/right base (x=36..80, z=10..26, y=5..19)
  g.box(36, 5, 10, 80, 17, 26, charredOak);
  for (const hx of [44, 58, 72]) {
    g.ellipsoid(hx, 20, 18, 7.0, 5.0, 6.0, herbGreen);
    g.ellipsoid(hx, 24, 18, 2.5, 2.0, 2.5, wheatGold);
  }

  // Charred-oak portal sign-gallows frame (posts at x=16 & x=74, z=27, y=5..122) + carved golden wheat brackets
  for (const [px, dir] of [[16, 1], [74, -1]]) {
    g.box(px - 3, 5, 23, px + 3, 120, 31, charredOak);
    strand(g, [[px, 94, 27], [px + dir * 14, 112, 27]], wheatGold, 2.2);
  }
  g.box(10, 112, 23, 80, 119, 31, charredOak);
  stampGableHood(g, 8, 82, 19, 35, 119, 8, barrelOak, mugOak, charredOak);

  // Suspended 3D sculpted foaming wooden ale-tankard sign (center (45, 27), y=64..108)
  g.box(37, 104, 26, 38, 112, 28, ironHoop);
  g.box(53, 104, 26, 54, 112, 28, ironHoop);
  lathe(
    g,
    45,
    27,
    [
      [64, 11.5],
      [74, 12.2],
      [92, 11.2],
      [99, 11.8],
    ],
    mugOak
  );
  lathe(g, 45, 27, [[69, 12.4], [71, 12.4]], brass);
  lathe(g, 45, 27, [[90, 11.8], [92, 11.8]], brass);
  // Sturdy D-shaped tankard handle + billowing white beer foam spilling down front!
  strand(g, [[56, 91, 27], [64, 88, 27], [64, 73, 27], [56, 70, 27]], mugOak, 2.2);
  g.ellipsoid(45, 102, 27, 12.5, 4.5, 12.5, aleFoam);
  g.ellipsoid(41, 98, 37, 4.0, 5.5, 3.0, aleFoam);

  // "Today's Special Brew" A-frame chalkboard sign below (x=42..68, z=32..49, y=5..38) + brass welcome bell
  for (let dy = 0; dy <= 31; dy++) {
    const off = Math.floor(dy * 0.22);
    g.box(42, 5 + dy, 48 - off, 68, 5 + dy, 49 - off, dy < 3 || dy > 28 ? barrelOak : slateBoard);
    g.box(42, 5 + dy, 33 + off, 68, 5 + dy, 34 + off, barrelOak);
  }
  g.box(46, 22, 45, 64, 24, 46, aleFoam);
  g.box(46, 16, 46, 60, 18, 47, wheatGold);
  // Welcome brass bell & warm lantern hanging beside right post
  lathe(g, 67, 32, [[98, 4.0], [102, 2.5], [106, 1.4]], brass);
  g.box(67, 106, 27, 68, 112, 33, ironHoop);
  g.box(23, 112, 29, 25, 115, 34, ironHoop);
  stampHangingLantern(g, 24, 112, 33, ironHoop, brass, lampGlow);

  return finish(id, g, ctx);
}

/* ============================================================================
 * 15. Auctioneers Brass-Gavel Rostrum (拍卖铜槌台, 0.017m)
 * ========================================================================== */
function buildAuctionGavelRostrum(id, ctx) {
  const vw = PART1_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(100, 96, 86, vw);
  const cx = 50;
  const stonePlinth = paint('ashlar', 0x484c57);
  const walnutDark = paint('timber', 0x3b2416);
  const walnut = paint('timber', 0x6b432a);
  const walnutPanel = paint('timber', 0x996643);
  const crimsonCarpet = paint('silk', 0x8f2231);
  const goldBraid = paint('silk', 0xebc04d);
  const brass = paint('metal', 0xe6ba4a);
  const bronze = paint('metal', 0x9e7034);
  const vellum = paint('plaster', 0xf4ead2);
  const lampGlow = paintFacetGlass(0xffe07d);

  // Stepped rear auctioneer stairs & semi-octagonal rostrum deck (x=8..92, z=6..80, y=0..22)
  g.box(14, 0, 6, 86, 7, 34, stonePlinth);
  g.box(24, 7, 6, 76, 9, 34, crimsonCarpet);
  g.box(12, 7, 18, 88, 15, 44, walnutDark);
  g.box(24, 15, 18, 76, 17, 44, crimsonCarpet);
  stampOctSlab(g, cx, 54, 0, 21, 41, 25, walnutDark, stonePlinth);
  stampOctSlab(g, cx, 54, 22, 23, 38, 22, crimsonCarpet, brass);

  // Semi-octagonal carved walnut podium wall rising at front & sides (z=36..78, y=22..68)
  for (let y = 22; y <= 68; y++) {
    for (let z = 36; z <= 77; z++) {
      for (let x = 11; x <= 89; x++) {
        const dx = Math.abs(x - cx);
        const dz = Math.max(0, z - 52);
        if (dx + dz > 55 || dx > 39 || z > 77) continue;
        const inner = dx + dz < 48 && dx < 32 && z < 71;
        if (inner && y > 24) continue; // open rear standing bay for auctioneer!
        const isTrim = y <= 25 || y >= 65;
        setCell(g, x, y, z, isTrim ? walnutDark : walnut);
      }
    }
  }
  // Wide overhanging walnut desktop counter around podium rim (y=66..70)
  for (let z = 35; z <= 79; z++) {
    for (let x = 9; x <= 91; x++) {
      const dx = Math.abs(x - cx);
      const dz = Math.max(0, z - 52);
      if (dx + dz > 58 || dx > 41 || z > 79) continue;
      if (dx + dz < 44 && dx < 28 && z < 68) continue;
      g.box(x, 66, z, x, 70, z, walnutPanel);
    }
  }

  // Front gold-bordered crimson heraldic banner (`drape`) + inlaid brass balance-scale Chamber crest
  drape(
    g,
    26,
    36,
    (u, v) => [cx - 13 + u, 65 - v, 78 + Math.sin(u * 0.7) * 0.6],
    crimsonCarpet
  );
  relief(g, cx - 12, 30, 78, 24, 34, goldBraid);
  // Brass Chamber of Commerce balance-scales emblem on front banner
  g.box(cx - 1, 40, 79, cx + 1, 56, 80, brass);
  g.box(cx - 8, 53, 79, cx + 8, 55, 80, brass);
  g.ellipsoid(cx - 7, 46, 79, 3.0, 2.0, 1.5, brass);
  g.ellipsoid(cx + 7, 46, 79, 3.0, 2.0, 1.5, brass);

  // Rostrum counter accessories (y=70..92):
  // 1) Slanted lot-catalog lectern & open parchment ledger (center-left x=30..50)
  for (let z = 64; z <= 75; z++) {
    const ly = 71 + Math.round(((75 - z) / 11) * 7);
    g.box(30, 70, z, 50, ly, z, walnutDark);
    g.box(32, ly, z, 48, ly + 1, z, vellum);
  }
  // 2) Turned hardwood sounding block & brass-banded auctioneer's gavel (right x=56..74)
  lathe(g, 61, 70, [[70, 5.5], [74, 5.0]], walnutDark);
  lathe(g, 61, 70, [[72, 5.7], [73, 5.7]], bronze);
  // Gavel head resting atop sounding block + angled walnut handle
  g.box(58, 75, 67, 64, 80, 73, walnutPanel);
  g.box(58, 75, 67, 59, 80, 73, brass);
  g.box(63, 75, 67, 64, 80, 73, brass);
  strand(g, [[61, 78, 70], [72, 83, 62]], walnutDark, 1.5);
  // 3) Brass auction bell & corner desk candle lamp (left x=20..26)
  lathe(g, 23, 66, [[70, 3.8], [78, 2.0], [82, 3.5]], brass);
  g.ellipsoid(23, 86, 66, 2.8, 3.8, 2.8, lampGlow, 'emissive_lamp');

  return finish(id, g, ctx);
}

/* ============================================================================
 * 16. Four-Realms Exchange Slat Board (汇率翻牌架, 0.017m, spanZ >= 47)
 * ========================================================================== */
function buildFourRealmsRateBoard(id, ctx) {
  const vw = PART1_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(130, 124, 56, vw);
  const stonePlinth = paint('ashlar', 0x454a54);
  const mahoganyDark = paint('timber', 0x3b2219);
  const mahogany = paint('timber', 0x6b3a28);
  const slatWood = paint('timber', 0xa6744e);
  const ironCorner = paint('metal', 0x262a33);
  const brass = paint('metal', 0xe6b847);
  const silverCoin = paint('metal', 0xd8e2ef);
  const morningstarGold = paint('silk', 0xdba32c);
  const emeraldGreen = paint('thatch', 0x2e7d52);
  const copperBronze = paint('glaze', 0xb8592e);
  const ironthornBlue = paint('silk', 0x26547d);
  const vellum = paint('plaster', 0xf2e6cc);
  const tileHood = paint('tile', 0x33475b);

  // Stepped stone foundation & front standing flagstone (x=4..125, z=4..51, y=0..9 -> spanZ = 48!)
  g.box(4, 0, 4, 125, 5, 51, stonePlinth);
  g.box(8, 5, 8, 121, 9, 47, mahoganyDark);

  // Iron-cornered mahogany standing exchange screen frame (x=10..119, y=9..106, z=20..28)
  for (const px of [12, 84, 117]) {
    g.box(px - 2, 9, 15, px + 2, 17, 36, ironCorner);
    g.box(px - 2, 17, 21, px + 2, 105, 27, mahoganyDark);
  }
  g.box(12, 17, 22, 117, 104, 26, mahogany);
  // Projecting front coin-assay counter ledge with knee brackets (x=10..119, z=27..47, y=38..43)
  g.box(10, 39, 27, 119, 43, 47, mahoganyDark);
  for (const bx of [16, 50, 84, 114]) {
    strand(g, [[bx, 24, 27], [bx, 39, 44]], mahoganyDark, 2.0);
  }
  // Tiled crest hood over the screen (x=6..123, z=9..42, y=104..120)
  stampGableHoodCompact(g, 6, 123, 9, 42, 105, 14, tileHood, slatWood, mahoganyDark);

  // Left 4 Columns (x=17..80): Four-Realms heraldic brass/enamel crest headers + sliding exchange-rate digit slats!
  const realms = [
    [18, morningstarGold],
    [34, emeraldGreen],
    [50, copperBronze],
    [66, ironthornBlue],
  ];
  for (const [rx, crestMat] of realms) {
    // Realm heraldic crest plaque
    g.box(rx, 90, 27, rx + 12, 99, 29, crestMat);
    relief(g, rx + 1, 91, 29, 10, 7, brass);
    // 5 rows of sliding rate digit slats on brass rails
    for (let row = 0; row < 5; row++) {
      const ry = 47 + row * 8;
      g.box(rx, ry, 27, rx + 12, ry + 1, 28, brass);
      g.box(rx + 1, ry + 1, 27, rx + 11, ry + 6, 29, row % 2 === 0 ? vellum : slatWood);
      g.box(rx + 3, ry + 3, 29, rx + 9, ry + 4, 30, crestMat);
    }
  }

  // Right Bay Upper (x=88..113, y=72..99): Recessed large wooden & brass counting abacus!
  g.clearBox(89, 73, 23, 112, 98, 27);
  g.box(88, 72, 22, 113, 99, 23, mahoganyDark);
  g.box(88, 91, 23, 113, 92, 27, mahoganyDark);
  for (let rod = 91; rod <= 110; rod += 3) {
    g.box(rod, 73, 25, rod, 98, 25, brass);
    // Upper heaven bead + lower earth beads
    g.ellipsoid(rod, 95, 25, 1.4, 1.3, 1.4, slatWood);
    const shift = rod % 2 === 0 ? 3 : 0;
    g.ellipsoid(rod, 77 + shift, 25, 1.4, 1.3, 1.4, brass);
    g.ellipsoid(rod, 82 + shift, 25, 1.4, 1.3, 1.4, brass);
  }

  // Right Bay Lower (x=88..113, y=43..68): Teller assay window & precision gold/silver coin balance scale on counter!
  g.clearBox(90, 44, 22, 111, 67, 27);
  for (const gx of [94, 100, 106]) {
    g.box(gx, 44, 24, gx, 67, 25, ironCorner);
  }
  // Assay balance scale & coin stacks on front counter ledge (z=34..42, y=43..61)
  lathe(g, 100, 36, [[43, 3.6], [58, 1.3]], brass);
  g.box(92, 57, 35, 108, 58, 37, brass);
  strand(g, [[93, 57, 36], [93, 50, 36]], brass, 0.9);
  strand(g, [[107, 57, 36], [107, 50, 36]], brass, 0.9);
  g.ellipsoid(93, 49, 36, 3.0, 1.3, 3.0, brass);
  g.ellipsoid(107, 49, 36, 3.0, 1.3, 3.0, silverCoin);
  // Coin stacks & ledger on left side of front counter
  lathe(g, 28, 38, [[43, 2.4], [48, 2.4]], brass);
  lathe(g, 34, 39, [[43, 2.4], [46, 2.4]], silverCoin);
  g.box(44, 43, 33, 62, 45, 43, vellum);

  return finish(id, g, ctx);
}

/* ============================================================================
 * DISPATCH TABLE, MEASURED SPANS & PART-1 ENTRY UPGRADER
 * ========================================================================== */

const PART1_HUB_EXHIBIT_BUILDERS = Object.freeze({
  c9_exh_provenance_weapon_vitrine: buildProvenanceWeaponVitrine,
  c9_exh_carved_twinblade_rack: buildCarvedTwinbladeRack,
  c9_exh_draped_cloak_mannequin: buildDrapedCloakMannequin,
  c9_exh_attire_turntable_dais: buildAttireTurntableDais,
  c9_exh_velvet_relic_pedestal: buildVelvetRelicPedestal,
  c9_exh_behemoth_skull_plinth: buildBehemothSkullPlinth,
  c9_exh_rare_companion_paddock: buildRareCompanionPaddock,
  c9_exh_miniature_estate_table: buildMiniatureEstateTable,
  c9_exh_deepwell_record_stele: buildDeepwellRecordStele,
  c9_exh_artisan_crest_casket: buildArtisanCrestCasket,
  c9_exh_grand_guild_bounty_board: buildGrandGuildBountyBoard,
  c9_exh_party_recruit_board: buildPartyRecruitBoard,
  c9_exh_wrought_shop_signpost: buildWroughtShopSignpost,
  c9_exh_tavern_tankard_signrack: buildTavernTankardSignrack,
  c9_exh_auction_gavel_rostrum: buildAuctionGavelRostrum,
  c9_exh_four_realms_rate_board: buildFourRealmsRateBoard,
});

export const PART1_HUB_EXHIBIT_MEASURED_SPANS = Object.freeze({
  c9_exh_provenance_weapon_vitrine: [102, 125, 53],
  c9_exh_carved_twinblade_rack: [90, 99, 46],
  c9_exh_draped_cloak_mannequin: [59, 122, 51],
  c9_exh_attire_turntable_dais: [93, 101, 83],
  c9_exh_velvet_relic_pedestal: [57, 106, 57],
  c9_exh_behemoth_skull_plinth: [107, 104, 77],
  c9_exh_rare_companion_paddock: [130, 68, 107],
  c9_exh_miniature_estate_table: [116, 66, 80],
  c9_exh_deepwell_record_stele: [81, 128, 53],
  c9_exh_artisan_crest_casket: [77, 84, 55],
  c9_exh_grand_guild_bounty_board: [148, 127, 49],
  c9_exh_party_recruit_board: [108, 122, 47],
  c9_exh_wrought_shop_signpost: [73, 140, 51],
  c9_exh_tavern_tankard_signrack: [79, 129, 49],
  c9_exh_auction_gavel_rostrum: [83, 90, 75],
  c9_exh_four_realms_rate_board: [122, 121, 48],
});

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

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

function rebuildUpgradedExhibitSockets(entry, bounds) {
  const slotType = entry.furnishingMeta.functionalSlotType;
  const actionId = entry.interactionSockets?.[0]?.actionId || 'inspect_hub_exhibit';
  const frontZ = round4(bounds.max.z + 0.42);
  const rearZ = round4(bounds.min.z - 0.42);
  const isSeated = slotType === 'dining_table' || slotType === 'bed_rest';

  const list = [
    Object.freeze({
      id: `sock_${entry.id}_primary`,
      socketRole: `${slotType}_primary`,
      entityId: entry.id,
      floorId: 0,
      actionId,
      approachLocal: makeSocketTransform(
        `sock_${entry.id}_primary_approach`,
        { x: 0, y: 0, z: round4(frontZ + 0.32) },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        `sock_${entry.id}_primary_contact`,
        { x: 0, y: isSeated ? 0.45 : 0, z: frontZ },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        `sock_${entry.id}_primary_exit`,
        { x: 0, y: 0, z: round4(frontZ + 0.42) },
        Math.PI
      ),
      actorAnchor: isSeated ? 'pelvis' : 'feet',
      approachRadius: 0.68,
      facingTolerance: 0.35,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ];

  if (slotType === 'counter' || slotType === 'dining_table') {
    const frontDual = entry.id === 'c9_exh_auction_gavel_rostrum';
    const secX = frontDual ? round4(Math.min(bounds.max.x * 0.45, 0.36)) : 0;
    const secAppZ = frontDual ? round4(frontZ + 0.32) : round4(rearZ - 0.3);
    const secConZ = frontDual ? frontZ : rearZ;
    const secExtZ = frontDual ? round4(frontZ + 0.42) : round4(rearZ - 0.4);
    const secYaw = frontDual ? Math.PI : 0;
    list.push(
      Object.freeze({
        id: `sock_${entry.id}_secondary`,
        socketRole: `${slotType}_secondary`,
        entityId: entry.id,
        floorId: 0,
        actionId: `${actionId}_host`,
        approachLocal: makeSocketTransform(
          `sock_${entry.id}_secondary_approach`,
          { x: secX, y: 0, z: secAppZ },
          secYaw
        ),
        contactLocal: makeSocketTransform(
          `sock_${entry.id}_secondary_contact`,
          { x: secX, y: isSeated ? 0.45 : 0, z: secConZ },
          secYaw
        ),
        exitLocal: makeSocketTransform(
          `sock_${entry.id}_secondary_exit`,
          { x: secX, y: 0, z: secExtZ },
          secYaw
        ),
        actorAnchor: isSeated ? 'pelvis' : 'feet',
        approachRadius: 0.68,
        facingTolerance: 0.35,
        alignDuration: 0.22,
        occupancy: 'free',
        occupantId: null,
        revision: 1,
      })
    );
  }

  return Object.freeze(list);
}

let _hubExhibitPart1ScopeSeq = 0;


const _AT_FW_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function _parseAtFwTint(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const raw = val.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(raw)) return Number.parseInt(raw.slice(1), 16);
    if (/^0x[0-9a-fA-F]{6}$/.test(raw)) return Number.parseInt(raw.slice(2), 16);
    if (/^[0-9a-fA-F]{6}$/.test(raw)) return Number.parseInt(raw, 16);
  }
  return fallback;
}

function _collectAtFwChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectAtFwChildNames(child, out);
  }
  return out;
}

function _normalizeAtFwGlassPane(p) {
  if (!p || typeof p !== 'object') return p;
  const needsTint =
    typeof p.tint === 'string' ||
    (p.tint === undefined && (p.tintHex !== undefined || p.colorHex !== undefined || p.color !== undefined));
  if (Array.isArray(p.position) && Array.isArray(p.size) && p.rot === undefined && !needsTint) {
    return p;
  }
  const position = Array.isArray(p.position)
    ? p.position
    : Array.isArray(p.pos)
      ? p.pos
      : Number.isFinite(p.cx)
        ? [p.cx, p.cy, p.cz]
        : null;
  const size = Array.isArray(p.size)
    ? p.size
    : Number.isFinite(p.w) && Number.isFinite(p.h)
      ? [p.w, p.h]
      : Number.isFinite(p.widthM) && Number.isFinite(p.heightM)
        ? [p.widthM, p.heightM]
        : null;
  if (!position || !size) return p;
  const rotation = Array.isArray(p.rotation)
    ? p.rotation
    : Array.isArray(p.rot)
      ? p.rot
      : [p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0];
  return Object.freeze({
    position: Object.freeze([...position]),
    size: Object.freeze([...size]),
    rotation: Object.freeze([...rotation]),
    tint: _parseAtFwTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
    ...(Number.isFinite(p.opacity) ? { opacity: p.opacity } : {}),
  });
}

function _normalizeAtFwClothPart(p, idx) {
  if (!p || typeof p !== 'object') return p;
  const pin = p.pin === 'left' ? 'left' : 'top';
  const hasBadPin = p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left';
  const needsTint =
    typeof p.tint === 'string' ||
    (p.tint === undefined && (p.color !== undefined || p.colorHex !== undefined || p.tintHex !== undefined));
  if (
    Array.isArray(p.position) &&
    Array.isArray(p.size) &&
    Array.isArray(p.rotation) &&
    !hasBadPin &&
    !needsTint &&
    Number.isFinite(p.amplitude) &&
    Number.isFinite(p.phase)
  ) {
    return p;
  }
  const size = Array.isArray(p.size)
    ? p.size
    : Number.isFinite(p.w) && Number.isFinite(p.h)
      ? [p.w, p.h]
      : Number.isFinite(p.widthM) && Number.isFinite(p.heightM)
        ? [p.widthM, p.heightM]
        : null;
  let position = null;
  if (Array.isArray(p.position)) {
    position = p.position;
  } else if (Array.isArray(p.pos)) {
    position = p.pos;
  } else if (Array.isArray(p.anchor) && size) {
    const centerY = pin === 'top' ? +(p.anchor[1] - size[1] * 0.5).toFixed(5) : p.anchor[1];
    position = [p.anchor[0], centerY, p.anchor[2]];
  } else if (Number.isFinite(p.cx)) {
    position = [p.cx, p.cy, p.cz];
  }
  if (!position || !size) return p;
  const idStr = typeof p.id === 'string' ? p.id : '';
  const defaultRot =
    Array.isArray(p.anchor) && /_left$/i.test(idStr)
      ? [0, -Math.PI * 0.5, 0]
      : Array.isArray(p.anchor) && /_right$/i.test(idStr)
        ? [0, Math.PI * 0.5, 0]
        : [p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0];
  const rotation = Array.isArray(p.rotation) ? p.rotation : Array.isArray(p.rot) ? p.rot : defaultRot;
  return Object.freeze({
    position: Object.freeze([...position]),
    size: Object.freeze([...size]),
    rotation: Object.freeze([...rotation]),
    tint: _parseAtFwTint(p.tint ?? p.colorHex ?? p.tintHex ?? p.color, 0x962626),
    pin,
    amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
    phase: Number.isFinite(p.phase) ? p.phase : idx * 0.71,
  });
}

function _finalizeAtFwHandle(handle, mod, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seen = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (!pos || seen.has(pos)) continue;
          seen.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(5);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + deltaY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + deltaY).toFixed(5);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seen.has(arr)) {
            seen.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max) {
            bb.min.y = +(bb.min.y + deltaY).toFixed(5);
            bb.max.y = +(bb.max.y + deltaY).toFixed(5);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectAtFwChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _AT_FW_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.length > 0) {
    let changed = false;
    const next = handle.glassPanes.map((p) => {
      const np = _normalizeAtFwGlassPane(p);
      if (np !== p) changed = true;
      return np;
    });
    if (changed) handle.glassPanes = Object.freeze(next);
  }
  if (Array.isArray(handle.clothParts) && handle.clothParts.length > 0) {
    let changed = false;
    const next = handle.clothParts.map((p, idx) => {
      const np = _normalizeAtFwClothPart(p, idx);
      if (np !== p) changed = true;
      return np;
    });
    if (changed) handle.clothParts = Object.freeze(next);
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? 0.02,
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
  if (!handle.atomicSpec && mod?.atomicSpec) handle.atomicSpec = mod.atomicSpec;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildAtFwDelegate(id, ctx, cfg) {
  const opts = typeof id === 'object' && id !== null ? id : (ctx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  const targetId = typeof id === 'string' ? id : (cfg.mod.entryId || '');
  const raw = cfg.oneArg ? cfg.mod.build(mergedCtx) : cfg.mod.build(targetId, mergedCtx);
  return _finalizeAtFwHandle(raw, cfg.mod, cfg.waterLayout || null);
}

function _upgradeAtFwEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = upgrade(base, (idOrCtx, maybeCtx) => _buildAtFwDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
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
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : {}),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
    };
    if (cfg.mod.atomicSpec && !fmMod.storageProfile) delete nextFm.storageProfile;
    if (nextFm.storageProfile && !nextFm.storageProfile.kind) nextFm.storageProfile = Object.freeze({ ...nextFm.storageProfile, kind: fmBase.storageProfile?.kind || 'storage_container' });
    mergedFm = Object.freeze(nextFm);
  }
  const out = {
    ...up,
    bounds: cfg.bounds,
    ...(cfg.mod.spec ? { spec: cfg.mod.spec } : {}),
    ...(cfg.mod.spec?.waterBasin ? { waterBasin: cfg.mod.spec.waterBasin } : {}),
    ...(cfg.mod.atomicSpec ? { atomicSpec: cfg.mod.atomicSpec } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout) delete out.waterFeatures;
  const _rawArts = out.furnishingMeta?.articulations;
  if (Array.isArray(_rawArts) && _rawArts.length > 0 && _rawArts.some((a) => !a || !['slide', 'hinge', 'pivot'].includes(a.type) || !Number.isFinite(a.type === 'slide' ? a.distance : a.angle))) {
    const _dropNodes = new Set(_rawArts.map((a) => a?.node).filter(Boolean));
    const _fmCopy = { ...out.furnishingMeta };
    delete _fmCopy.articulations;
    if (Array.isArray(_fmCopy.interactionSockets)) {
      _fmCopy.interactionSockets = Object.freeze(_fmCopy.interactionSockets.map((s) => { if (!s || !('part' in s)) return s; const { part: _p, ...rs } = s; return Object.freeze(rs); }));
      out.interactionSockets = _fmCopy.interactionSockets;
    }
    out.furnishingMeta = Object.freeze(_fmCopy);
    out.articulationMetadata = _rawArts;
    if (out.atomicSpec && Array.isArray(out.atomicSpec.ports) && _dropNodes.size > 0) {
      out.atomicSpec = Object.freeze({ ...out.atomicSpec, ports: Object.freeze(out.atomicSpec.ports.map((pt) => { if (!pt || !('node' in pt) || !_dropNodes.has(pt.node)) return pt; const { node: _n, ...rp } = pt; return Object.freeze(rp); })) });
    }
  }
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c9_exh_artisan_crest_casket: Object.freeze({ mod: _atFwMod0, vs: 0.015, span: Object.freeze([72, 87, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.54, y: 0, z: -0.375 }), max: Object.freeze({ x: 0.54, y: 1.305, z: 0.375 }) }), oneArg: false }),
  c9_exh_attire_turntable_dais: Object.freeze({ mod: _atFwMod1, vs: 0.018, span: Object.freeze([89, 56, 89]), bounds: Object.freeze({ min: Object.freeze({ x: -0.801, y: 0, z: -0.801 }), max: Object.freeze({ x: 0.801, y: 1.008, z: 0.801 }) }), oneArg: false }),
  c9_exh_auction_gavel_rostrum: Object.freeze({ mod: _atFwMod2, vs: 0.016, span: Object.freeze([84, 78, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -0.672, y: 0, z: -0.576 }), max: Object.freeze({ x: 0.672, y: 1.248, z: 0.576 }) }), oneArg: false }),
  c9_exh_carved_twinblade_rack: Object.freeze({ mod: _atFwMod3, vs: 0.016, span: Object.freeze([84, 96, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.672, y: 0, z: -0.304 }), max: Object.freeze({ x: 0.672, y: 1.536, z: 0.304 }) }), oneArg: false }),
  c9_exh_draped_cloak_mannequin: Object.freeze({ mod: _atFwMod4, vs: 0.015, span: Object.freeze([49, 118, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3675, y: 0, z: -0.36 }), max: Object.freeze({ x: 0.3675, y: 1.77, z: 0.36 }) }), oneArg: false }),
  c9_exh_four_realms_rate_board: Object.freeze({ mod: _atFwMod5, vs: 0.017, span: Object.freeze([120, 125, 39]), bounds: Object.freeze({ min: Object.freeze({ x: -1.02, y: 0, z: -0.3315 }), max: Object.freeze({ x: 1.02, y: 2.125, z: 0.3315 }) }), oneArg: false }),
  c9_exh_grand_guild_bounty_board: Object.freeze({ mod: _atFwMod6, vs: 0.019, span: Object.freeze([140, 128, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -1.33, y: 0, z: -0.399 }), max: Object.freeze({ x: 1.33, y: 2.432, z: 0.399 }) }), oneArg: false }),
  c9_exh_miniature_estate_table: Object.freeze({ mod: _atFwMod7, vs: 0.018, span: Object.freeze([118, 78, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -1.062, y: 0, z: -0.684 }), max: Object.freeze({ x: 1.062, y: 1.404, z: 0.684 }) }), oneArg: false }),
  c9_exh_party_recruit_board: Object.freeze({ mod: _atFwMod8, vs: 0.017, span: Object.freeze([101, 120, 41]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8585, y: 0, z: -0.3485 }), max: Object.freeze({ x: 0.8585, y: 2.04, z: 0.3485 }) }), oneArg: false }),
  c9_exh_provenance_weapon_vitrine: Object.freeze({ mod: _atFwMod9, vs: 0.016, span: Object.freeze([92, 124, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.736, y: 0, z: -0.352 }), max: Object.freeze({ x: 0.736, y: 1.984, z: 0.352 }) }), oneArg: false }),
  c9_exh_velvet_relic_pedestal: Object.freeze({ mod: _atFwMod10, vs: 0.015, span: Object.freeze([49, 109, 49]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3675, y: 0, z: -0.3675 }), max: Object.freeze({ x: 0.3675, y: 1.635, z: 0.3675 }) }), oneArg: false }),
});

export function buildHubExhibitsPart1V3(id, ctx = {}) {
  if (Object.hasOwn(_AT_FW_DELEGATES, id)) {
    return _buildAtFwDelegate(id, ctx, _AT_FW_DELEGATES[id]);
  }
  const fn = PART1_HUB_EXHIBIT_BUILDERS[id];
  if (!fn) {
    throw new Error(`Unknown Hub Exhibits Part 1 V3 asset id: ${id}`);
  }
  return fn(id, ctx);
}

const PART1_W12_SUPPORT_SURFACES = Object.freeze({
  c9_exh_miniature_estate_table: Object.freeze({
    surfaceTopY: 0.774,
    supportRects: Object.freeze([Object.freeze({ x: 0.016, z: 0.46, hx: 0.86, hz: 0.04 })]),
  }),
  c9_exh_party_recruit_board: Object.freeze({
    surfaceTopY: 0.153,
    supportRects: Object.freeze([Object.freeze({ x: -0.478, z: 0.3005, hx: 0.32, hz: 0.04 })]),
  }),
  c9_exh_provenance_weapon_vitrine: Object.freeze({
    surfaceTopY: 1.952,
    supportRects: Object.freeze([Object.freeze({ x: 0.444, z: -0.004, hx: 0.26, hz: 0.3 })]),
  }),
  c9_exh_velvet_relic_pedestal: Object.freeze({
    surfaceTopY: 0.195,
    supportRects: Object.freeze([Object.freeze({ x: 0.35, z: 0.35, hx: 0.03, hz: 0.03 }), Object.freeze({ x: -0.35, z: -0.35, hx: 0.03, hz: 0.03 })]),
  }),
  c9_exh_artisan_crest_casket: Object.freeze({
    surfaceTopY: 0.69,
    supportRects: Object.freeze([Object.freeze({ x: 0.4725, z: 0, hx: 0.088, hz: 0.3955 })]),
  }),
  c9_exh_attire_turntable_dais: Object.freeze({
    surfaceTopY: 0.36,
    supportRects: Object.freeze([Object.freeze({ x: -0.054, z: 0.378, hx: 0.367, hz: 0.187 })]),
  }),
  c9_exh_auction_gavel_rostrum: Object.freeze({
    surfaceTopY: 0.425,
    supportRects: Object.freeze([Object.freeze({ x: 0, z: 0.153, hx: 0.5335, hz: 0.2785 })]),
  }),
  c9_exh_carved_twinblade_rack: Object.freeze({
    surfaceTopY: 0.48,
    supportRects: Object.freeze([Object.freeze({ x: 0, z: -0.04, hx: 0.334, hz: 0.038 })]),
  }),
  c9_exh_draped_cloak_mannequin: Object.freeze({
    surfaceTopY: 0.272,
    supportRects: Object.freeze([Object.freeze({ x: 0, z: 0.184, hx: 0.214, hz: 0.094 })]),
  }),
  c9_exh_four_realms_rate_board: Object.freeze({
    surfaceTopY: 0.748,
    supportRects: Object.freeze([Object.freeze({ x: 0.1955, z: 0.1955, hx: 0.2275, hz: 0.1425 })]),
  }),
  c9_exh_grand_guild_bounty_board: Object.freeze({
    surfaceTopY: 0.684,
    supportRects: Object.freeze([Object.freeze({ x: -0.285, z: 0.1615, hx: 0.872, hz: 0.055 })]),
  }),
});

export function upgradeHubExhibitsPart1Entry(entry) {
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  if (!PART1_HUB_EXHIBIT_BUILDERS[entry.id]) {
    return entry;
  }

  const vs = PART1_HUB_EXHIBIT_VOXEL_M[entry.id];
  const span = PART1_HUB_EXHIBIT_MEASURED_SPANS[entry.id] || [64, 80, 48];
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  const bounds = Object.freeze({
    min: Object.freeze({ x: -w / 2, y: 0, z: -d / 2 }),
    max: Object.freeze({ x: w / 2, y: h, z: d / 2 }),
  });

  const baseUpgraded = upgrade(entry, buildHubExhibitsPart1V3, vs, span);
  const interactionSockets = rebuildUpgradedExhibitSockets(entry, bounds);
  const supportMeta = PART1_W12_SUPPORT_SURFACES[entry.id] || null;
  const furnishingMeta = Object.freeze({
    ...baseUpgraded.furnishingMeta,
    heightM: h,
    interactionSockets,
    ...(supportMeta
      ? {
          supportsClutter: true,
          surfaceTopY: supportMeta.surfaceTopY,
          supportRects: supportMeta.supportRects,
        }
      : {}),
  });

  return Object.freeze({
    ...baseUpgraded,
    interactionSockets,
    furnishingMeta,
    buildVisual(ctx = {}) {
      if (ctx.contractBudget) return entry.buildVisual(ctx);
      const handle = buildHubExhibitsPart1V3(entry.id, ctx);
      const obj = handle.object3D;
      obj.isGroup = true;
      obj.category = entry.category;
      obj.domain = entry.domain;
      obj.userData = {
        ...obj.userData,
        assetId: entry.id,
        hasBakedAO: true,
        domain: entry.domain,
        category: entry.category,
        functionalSlotType: entry.furnishingMeta.functionalSlotType,
        hubAnchorTag: entry.discoveryMeta?.hubAnchorTag,
      };

      if (ctx.scope) {
        _hubExhibitPart1ScopeSeq += 1;
        const handleId = `v3_c9_exh_p1_${entry.id}_${_hubExhibitPart1ScopeSeq}`;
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
