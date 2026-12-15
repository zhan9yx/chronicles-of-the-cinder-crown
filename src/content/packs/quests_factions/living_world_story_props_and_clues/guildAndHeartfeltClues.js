/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/guildAndHeartfeltClues.js
 * 18 V2 Sculpted Ultra-Fine Micro-Voxel (0.009m - 0.018m) Living-World Story Props & Clues:
 * - Group 3 (9): Workshop Secret Formulas, Guild Bidding & Master Artisan Heritage (`fam_c11_guild_secrets`)
 * - Group 4 (9): Human Warmth, Betrothal Keepsakes & Split Ancient Maps (`fam_c11_heartfelt_bonds`)
 *
 * Strict copy & IP hygiene:
 * - Zero `Mithril` (strictly uses `Veinsilver` / `青纹银`), zero smooth primitive tokens
 *   (`Betrothal Band` instead of forbidden smooth word).
 * - Every `labelZh` strictly < 12 chars; every `name` 2-6 pure CJK; every `lore` 25-60 chars.
 */

import {
  MAT_EMISSIVE,
  stampClueBaseMat,
  stampParchmentAndWaxSeal,
  stampBoundWoodenBox,
  stampLeatherCodex,
  createLivingStoryClueDescriptor,
} from './storyPropVoxelEngine.js';
import { upgradeStoryCluePart2Entry } from './mastercraftPart2.js';

/* ============================================================================
 * Group 3: 9 Workshop Secret Formulas, Guild Bidding & Artisan Heritage
 * ========================================================================== */

function sculptTornDualDyeFormula(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 29, 25, pal, 301);
  // Two jagged torn halves of a herbal dye formula sheet separated by a stepped tear gap
  vol.box(4, 2, 5, 14, 3, 19, (vx, vy, vz) => {
    if (vx === 14 && ((vz % 3) === 0)) return 0;
    if (vy === 3 && vz % 3 === 0 && vx >= 6 && vx <= 12) return pal.inkCharcoal;
    return pal.parchmentCream;
  });
  vol.box(16, 2, 6, 26, 3, 20, (vx, vy, vz) => {
    if (vx === 16 && ((vz % 3) === 1)) return 0;
    if (vy === 3 && vz % 3 === 1 && vx >= 18 && vx <= 24) return pal.inkCharcoal;
    return pal.vellumAged;
  });
  // Folded emerald & violet silk swatches pinned with brass tailor pins + porcelain alum dish
  vol.box(6, 4, 8, 11, 5, 13, pal.herbEmerald);
  vol.set(8, 6, 10, pal.brassBright);
  vol.box(19, 4, 9, 24, 5, 14, pal.potionViolet);
  vol.set(21, 6, 11, pal.silverAntique);
  vol.box(12, 2, 18, 17, 4, 22, pal.chalkIvory);
  vol.box(13, 4, 19, 16, 4, 21, pal.petalGold);
  vol.set(24, 4, 17, pal.waxCrimson);
}

function sculptVeinsilverQuenchNotes(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 29, 25, pal, 302);
  // Singed leather-bound master smith notebook with ribbed spine, brass clasps & fanned vellum leaves
  stampLeatherCodex(vol, 4, 2, 5, 19, 19, 3, pal, pal.walnutDark);
  vol.box(17, 6, 6, 18, 6, 18, pal.inkCharcoal); // singed fore-edge char
  vol.box(9, 6, 9, 14, 6, 14, (vx, _y, vz) =>
    (vx === 11 || vz === 11) ? pal.veinsilverCyan : pal.parchmentCream
  );
  vol.box(13, 6, 15, 15, 7, 17, pal.waxCrimson);
  // Faceted glowing cyan Veinsilver test ingot + forged dark-iron smith tongs beside notebook
  vol.box(21, 2, 11, 27, 5, 18, pal.veinsilverCyan);
  vol.box(22, 6, 12, 26, 6, 17, pal.arcaneGlint, MAT_EMISSIVE);
  vol.line6(6, 2, 21, 20, 2, 21, pal.ironDark);
  vol.line6(6, 2, 22, 20, 3, 20, pal.ironRusted);
  vol.set(14, 3, 21, pal.brassBright);
}

function sculptLuthierTuningWoodFork(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 29, 23, pal, 303);
  // Tufted crimson velvet rest cushion with golden cord piping
  vol.box(4, 2, 5, 26, 3, 18, (vx, _y, vz) =>
    (vx === 4 || vx === 26 || vz === 5 || vz === 18) ? pal.petalGold : pal.waxCrimson
  );
  // Rosewood turned handle + brass collar + U-shaped twin acoustic prongs
  vol.box(5, 4, 10, 11, 5, 13, pal.walnutDark);
  vol.box(12, 4, 8, 13, 6, 15, pal.brassBright);
  vol.box(14, 4, 8, 24, 6, 9, pal.brassBright);
  vol.box(14, 4, 14, 24, 6, 15, pal.brassBright);
  vol.set(24, 6, 9, pal.arcaneGlint, MAT_EMISSIVE);
  // Coiled gut lute string & ivory bridge saddle beside tuning fork
  vol.box(7, 4, 15, 11, 4, 17, pal.parchmentCream);
  vol.box(8, 4, 6, 11, 5, 7, pal.chalkIvory);
  vol.set(9, 5, 6, pal.silverAntique);
}

function sculptLostAleYeastCrock(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 27, 27, pal, 304);
  // Plump stoneware heritage yeast crock wrapped in braided hemp cord & dripping crimson sealing wax
  vol.ellipsoid(13, 6, 13, 5.4, 4.8, 5.4, (_vx, vy) => {
    if (vy === 6 || vy === 7) return pal.vellumAged; // braided hemp waist cord
    return vy >= 8 ? pal.oakMid : pal.ironRusted;
  });
  vol.box(10, 10, 10, 16, 12, 16, pal.waxCrimson);
  vol.box(9, 9, 12, 9, 11, 14, pal.waxCrimson); // thick wax drip down shoulder
  vol.box(12, 13, 12, 14, 13, 14, pal.brassBright); // stamped brewer crest on wax cap
  // Golden two-row barley ears & wooden tasting paddle resting against crock base
  vol.line6(19, 2, 8, 22, 3, 19, pal.petalGold);
  vol.box(20, 3, 11, 22, 4, 16, pal.petalGold);
  vol.box(6, 2, 18, 9, 3, 21, pal.pineLight);
}

function sculptHorologistGearDraft(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 33, 25, pal, 305);
  // Rolled-corner cyanotype blueprint sheet with crisp white orthographic gear lines & corner weights
  vol.box(4, 2, 4, 29, 2, 21, pal.glassSea);
  vol.box(5, 3, 5, 28, 3, 20, (vx, _y, vz) => {
    if (vx === 6 || vx === 27 || vz === 6 || vz === 19) return pal.chalkIvory;
    const d = Math.hypot(vx - 15, vz - 12);
    if (Math.abs(d - 4.8) < 0.65 || vx === 15 || vz === 12) return pal.chalkIvory;
    return pal.glassSea;
  });
  vol.box(4, 3, 4, 5, 5, 21, pal.chalkIvory); // rolled blueprint left margin
  // Precision toothed 3D brass escapement wheel prototype + antique silver vernier caliper
  vol.ellipsoid(15, 4, 12, 3.8, 1.2, 3.8, (vx, _y, vz) =>
    ((Math.abs(vx - 15) + Math.abs(vz - 12)) % 2 === 0) ? pal.brassBright : pal.brassTarnished
  );
  vol.box(14, 5, 11, 16, 6, 13, pal.silverAntique);
  vol.box(23, 4, 7, 25, 4, 18, pal.silverAntique);
  vol.box(21, 4, 8, 25, 4, 9, pal.silverAntique);
  vol.box(21, 4, 13, 25, 4, 14, pal.silverAntique);
  vol.box(26, 4, 18, 27, 4, 19, pal.waxCrimson);
}

function sculptRoyalBakerySecretFolio(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 29, 25, pal, 306);
  // Flour-dusted royal pastry vellum folio + carved wooden crown pastry stamp + glazed honey pot
  stampParchmentAndWaxSeal(vol, 4, 2, 5, 20, 19, pal, { sealX: 12, sealZ: 15, curlRight: false });
  vol.box(6, 4, 7, 10, 4, 10, pal.chalkIvory); // sifted white flour dusting
  // Glazed stoneware linden-honey jar with golden honey drip & pine lid
  vol.ellipsoid(23, 5, 15, 3.0, 3.4, 3.0, (_vx, vy) => (vy >= 7 ? pal.petalGold : pal.oakMid));
  vol.box(22, 8, 14, 24, 9, 16, pal.pineLight);
  // Carved walnut pastry stamp on back-right
  vol.box(21, 2, 6, 25, 4, 10, pal.walnutDark);
  vol.box(22, 5, 7, 24, 7, 9, pal.pineLight);
  vol.set(23, 8, 8, pal.brassBright);
}

function sculptOrchardGraftingSlate(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 29, 25, pal, 307);
  // Cedar-framed dark slate tablet chalked with cleft-grafting angle diagram
  vol.box(4, 2, 4, 23, 3, 17, (vx, _y, vz) =>
    (vx <= 5 || vx >= 22 || vz <= 5 || vz >= 16) ? pal.pineLight : pal.inkCharcoal
  );
  vol.line6(8, 4, 11, 15, 4, 11, pal.chalkIvory);
  vol.line6(15, 4, 11, 19, 4, 8, pal.chalkIvory);
  vol.line6(15, 4, 11, 19, 4, 14, pal.chalkIvory);
  // Living emerald apple scion shoot bound in scarlet bast cord + curved silver grafting knife
  vol.box(5, 2, 19, 20, 3, 20, pal.oakMid);
  vol.box(13, 3, 19, 21, 4, 21, pal.herbEmerald);
  vol.box(11, 2, 19, 13, 4, 20, pal.ribbonScarlet);
  vol.box(25, 2, 6, 26, 3, 13, pal.walnutDark);
  vol.box(25, 2, 14, 26, 3, 20, pal.silverAntique);
  vol.set(25, 4, 13, pal.brassBright);
}

function sculptShipwrightKeelScale(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 33, 23, pal, 308);
  // Graduated teak shipwright proportion rule inlaid with fine brass vernier ticks
  vol.box(4, 2, 5, 30, 3, 8, pal.walnutDark);
  for (let vx = 5; vx <= 29; vx += 2) {
    vol.set(vx, 4, 6, vx % 6 === 1 ? pal.silverAntique : pal.brassBright);
  }
  // Miniature carved half-hull keel & 5 curved oak rib frames mounted on cradle blocks
  vol.box(6, 2, 13, 28, 4, 15, pal.oakMid);
  vol.box(27, 4, 13, 29, 8, 15, pal.oakMid); // rising prow stempost
  for (const rx of [9, 13, 17, 21, 25]) {
    vol.box(rx, 2, 11, rx, 6, 17, (_vx, vy, vz) =>
      (vy >= 5 && vz >= 12 && vz <= 16) ? 0 : pal.pineLight
    );
  }
  vol.box(15, 2, 19, 18, 2, 20, pal.waxCrimson);
  vol.set(29, 8, 14, pal.glassSea);
}

function sculptAlchemyHazardPlaque(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 29, 25, pal, 309);
  // Scorched riveted iron frame + yellow-gold enamel hazard tablet with crimson flame-skull triangle
  vol.box(4, 2, 5, 24, 3, 18, pal.ironDark);
  vol.box(6, 4, 7, 22, 4, 16, (vx, _y, vz) => {
    if (vx >= 18 && vz >= 13) return pal.inkCharcoal; // blast scorch mark
    if (vx >= 11 && vx <= 16 && vz >= 9 && vz <= 14) return pal.waxCrimson;
    return pal.petalGold;
  });
  vol.set(13, 5, 11, pal.inkCharcoal);
  vol.set(14, 5, 12, pal.chalkIvory);
  // Shattered emerald reagent glass shards & glowing sulfur residue beside plaque
  vol.box(19, 2, 19, 25, 4, 22, pal.herbEmerald);
  vol.set(22, 4, 20, pal.glassSea);
  vol.set(23, 5, 21, pal.arcaneGlint, MAT_EMISSIVE);
  vol.box(8, 2, 19, 12, 2, 21, pal.petalGold);
}

/* ============================================================================
 * Group 4: 9 Human Warmth, Betrothal Keepsakes & Split Ancient Maps
 * ========================================================================== */

function sculptTwinFishSplitMap(vol, pal) {
  // CRITICAL: `c11_sty_twin_fish_split_map` hits `fish` craft bucket (voxelSize <= 0.018m, longest dim <= 0.85m)
  stampClueBaseMat(vol, 2, 2, 31, 25, pal, 401);
  // Left & right halves of ancient vellum valley map separated by a jagged 1-voxel tear seam at x = 16
  vol.box(4, 2, 5, 16, 3, 21, (vx, vy, vz) => {
    const seamX = 15 + ((vz >> 1) & 1);
    if (vx >= seamX) return 0;
    if (vy === 3 && Math.abs(vz - (8 + Math.floor((vx - 4) * 0.6))) <= 1) return pal.glassSea; // river
    if (vy === 3 && vx <= 8 && vz >= 14 && ((vx + vz) % 3 === 0)) return pal.oakMid; // mountain ridge
    return vx === 4 ? pal.vellumAged : pal.parchmentCream;
  });
  vol.box(16, 2, 5, 29, 3, 21, (vx, vy, vz) => {
    const seamX = 16 + ((vz >> 1) & 1);
    if (vx <= seamX) return 0;
    if (vy === 3 && Math.abs(vz - (14 + Math.floor((vx - 16) * 0.35))) <= 1) return pal.glassSea;
    if (vy === 3 && vx >= 24 && vz >= 16 && vx <= 26 && vz <= 18) return pal.waxCrimson; // vault mark
    return vx === 29 ? pal.parchmentCream : pal.vellumAged;
  });
  // Four brass corner map-weights
  for (const [wx, wz] of [[5, 6], [5, 20], [28, 6], [28, 20]]) {
    vol.box(wx, 4, wz, wx + 1, 4, wz + 1, pal.brassBright);
  }
  // Sculpted 3D interlocking Celadon-Jade Twin-Fish Tally bridging the center seam!
  // Upper fish (facing right) + lower fish (facing left) + ruby eyes + silver hinge pin
  vol.box(12, 4, 10, 19, 5, 12, pal.jadeCeladon);
  vol.box(10, 4, 9, 11, 5, 13, pal.herbEmerald); // forked tail fin left
  vol.set(18, 6, 11, pal.rubyGem); // upper fish ruby eye
  vol.box(14, 4, 14, 21, 5, 16, pal.jadeCeladon);
  vol.box(22, 4, 13, 23, 5, 17, pal.herbEmerald); // forked tail fin right
  vol.set(15, 6, 15, pal.rubyGem); // lower fish ruby eye
  vol.box(16, 4, 12, 17, 6, 14, pal.silverAntique); // central interlocking silver clasp
  vol.line6(16, 4, 17, 16, 2, 22, pal.ribbonScarlet);
}

function sculptCarvedBoxBetrothalBand(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 25, 25, pal, 402);
  // Floral-relief carved walnut jewelry box with brass corner feet & tufted crimson velvet cushion
  vol.box(6, 2, 9, 21, 7, 20, (vx, vy, vz) => {
    if ((vx === 6 || vx === 21) && (vz === 9 || vz === 20) && vy <= 3) return pal.brassBright;
    if ((vz === 20 || vx === 6 || vx === 21) && vy === 5 && ((vx + vz) % 3 === 0)) return pal.pineLight;
    return pal.walnutDark;
  });
  vol.box(8, 6, 11, 19, 8, 18, pal.waxCrimson); // plush velvet interior cushion
  vol.box(12, 6, 21, 15, 7, 21, pal.brassBright); // front clasp
  // Open hinged carved walnut lid lined with sailor's cream vow note & brass hinges
  vol.box(6, 7, 6, 21, 15, 8, (vx, vy, vz) => {
    if (vz === 8 && vx >= 9 && vx <= 18 && vy >= 9 && vy <= 13) {
      return vy === 11 ? pal.inkCharcoal : pal.parchmentCream;
    }
    if (vy === 15 && (vx >= 11 && vx <= 16)) return pal.petalGold;
    return pal.oakMid;
  });
  vol.box(8, 7, 8, 9, 8, 9, pal.brassBright);
  vol.box(18, 7, 8, 19, 8, 9, pal.brassBright);
  // Upright golden octagonal betrothal band set in velvet slot, crowned with faceted ruby & warm glint!
  vol.box(12, 8, 14, 15, 11, 15, pal.petalGold);
  vol.clearBox(13, 9, 14, 14, 10, 15);
  vol.box(13, 12, 14, 14, 13, 15, pal.rubyGem);
  vol.set(13, 13, 14, pal.warmGlint, MAT_EMISSIVE);
}

function sculptOrphanageCharityCoffer(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 29, 25, pal, 403);
  stampBoundWoodenBox(vol, 6, 2, 6, 23, 11, 18, pal);
  // Dark coin slot on cambered top + gold coin caught halfway in slot + scattered silver donation coins
  vol.box(12, 12, 11, 17, 12, 12, pal.inkCharcoal);
  vol.box(14, 12, 11, 15, 14, 12, pal.petalGold);
  vol.box(24, 2, 14, 26, 2, 16, pal.silverAntique);
  vol.box(25, 2, 18, 26, 2, 19, pal.brassBright);
  // Hand-painted scarlet heart & golden rising-sun emblem on front panel + tucked cobbler pledge slip
  vol.box(11, 5, 19, 18, 9, 19, pal.ribbonScarlet);
  vol.box(13, 6, 19, 16, 8, 19, pal.petalGold);
  vol.box(4, 2, 15, 6, 2, 20, pal.parchmentCream);
}

function sculptVeteranIronMedalCase(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 29, 25, pal, 404);
  // Beveled oak display shadow-box lined with faded slate-blue frontier wool uniform cloth
  vol.box(4, 2, 5, 25, 4, 20, (vx, _y, vz) =>
    (vx === 4 || vx === 25 || vz === 5 || vz === 20) ? pal.oakMid : pal.clothSlate
  );
  // Washed scarlet-and-ivory striped ribbon bar + scarred black-iron Maltese cross-star medal
  vol.box(12, 5, 7, 17, 5, 11, (vx) => (vx === 14 || vx === 15 ? pal.chalkIvory : pal.ribbonScarlet));
  vol.box(13, 5, 11, 16, 5, 12, pal.brassBright); // suspension bar
  vol.box(11, 5, 12, 18, 6, 18, (vx, _y, vz) => {
    const dx = Math.abs(vx - 14.5);
    const dz = Math.abs(vz - 15);
    if (dx > 1.6 && dz > 1.6) return 0; // stepped cross arms
    if (vx === 18 && vz === 17) return 0; // battle-chipped corner!
    return pal.ironDark;
  });
  vol.box(14, 7, 14, 15, 7, 16, pal.silverAntique); // central honor star boss
  vol.box(6, 5, 8, 9, 5, 17, pal.parchmentCream); // comrade roll slip
}

function sculptChildCrayonTreasureMap(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 29, 25, pal, 405);
  // Thick kraft drawing sheet weighted down by a sea-glass marble, golden acorn & violet river pebble
  vol.box(4, 2, 4, 25, 3, 20, pal.parchmentCream);
  // Playful thick wax-crayon locust-tree trunk, green canopy, winding blue brook & bold red X treasure mark
  vol.box(7, 3, 12, 9, 3, 17, pal.oakMid);
  vol.box(6, 3, 8, 11, 3, 12, pal.herbEmerald);
  vol.line6(11, 3, 15, 18, 3, 10, pal.glassSea);
  vol.line6(19, 3, 13, 22, 3, 16, pal.ribbonScarlet);
  vol.line6(22, 3, 13, 19, 3, 16, pal.ribbonScarlet);
  // Sea-glass marble weight (upper-left), golden acorn with oak cap (upper-right), violet pebble (lower-left)
  vol.box(5, 4, 5, 7, 6, 7, pal.glassSea);
  vol.set(6, 6, 6, pal.arcaneGlint, MAT_EMISSIVE);
  vol.box(22, 4, 5, 24, 5, 7, pal.petalGold);
  vol.box(22, 6, 5, 24, 6, 7, pal.walnutDark);
  vol.box(5, 4, 17, 7, 5, 19, pal.potionViolet);
}

function sculptSistersSplitJadePendant(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 27, 25, pal, 406);
  // Embroidered violet silk drawstring pouch on left with gold thread border
  vol.box(4, 2, 6, 13, 4, 18, (vx, _y, vz) =>
    (vx === 4 || vz === 6 || vz === 18) ? pal.petalGold : pal.potionViolet
  );
  // Sculpted half-crescent celadon jade pendant with stepped jagged fracture edge & silver filigree hinge
  vol.ellipsoid(17, 4, 12, 4.4, 1.5, 4.8, (vx, _y, vz) => {
    if (vx >= 18) return 0; // split half-jade fracture plane
    const d = Math.hypot(vx - 17, vz - 12);
    if (d < 1.6) return 0; // carved inner window
    return pal.jadeCeladon;
  });
  vol.box(17, 4, 8, 18, 5, 9, pal.silverAntique); // upper silver hinge leaf
  vol.box(17, 4, 15, 18, 5, 16, pal.silverAntique); // lower silver hinge leaf
  vol.set(15, 5, 12, pal.arcaneGlint, MAT_EMISSIVE);
  // Twin-sister knotted scarlet silk tassel trailing toward front
  vol.line6(16, 3, 17, 19, 2, 21, pal.ribbonScarlet);
  vol.line6(17, 3, 17, 21, 2, 20, pal.ribbonScarlet);
}

function sculptNeighborTruceWineFlagon(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 29, 25, pal, 407);
  // Graceful celadon-glazed truce wine ewer with belly, waist scarlet ribbon, curved spout & ear handle
  vol.ellipsoid(14, 6, 12, 4.2, 4.4, 4.2, (_vx, vy) =>
    vy === 7 ? pal.ribbonScarlet : pal.jadeCeladon
  );
  vol.box(13, 10, 11, 15, 13, 13, pal.jadeCeladon); // slender neck
  vol.box(12, 14, 10, 16, 14, 14, pal.chalkIvory); // porcelain lip & stopper
  vol.line6(17, 7, 12, 20, 12, 12, pal.jadeCeladon); // pouring spout
  vol.line6(11, 12, 12, 9, 9, 12, pal.jadeCeladon); // handle upper arch
  vol.line6(9, 9, 12, 11, 6, 12, pal.jadeCeladon); // handle lower return
  vol.line6(15, 7, 16, 17, 3, 19, pal.ribbonScarlet); // trailing red ribbon knot
  // Two filled white-porcelain osmanthus wine toast cups flanking the flagon
  for (const cx of [5, 22]) {
    vol.box(cx, 2, 13, cx + 3, 5, 16, pal.chalkIvory);
    vol.box(cx + 1, 5, 14, cx + 2, 5, 15, pal.petalGold);
  }
}

function sculptOceanSafeVoyagePlaque(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 27, 25, pal, 408);
  // Salt-bleached driftwood talisman plaque with beveled wave-carved relief & inlaid glowing sea-glass orb
  vol.box(7, 2, 6, 20, 4, 20, (vx, vy, vz) => {
    if ((vx === 7 || vx === 20) && (vz === 6 || vz === 20)) return 0; // chamfered corners
    if (vy === 4 && ((vz === 16 || vz === 18) && vx >= 9 && vx <= 18)) return pal.chalkIvory; // wave crest
    return vy >= 4 ? pal.vellumAged : pal.pineLight;
  });
  vol.ellipsoid(13.5, 5, 11.5, 2.4, 1.4, 2.4, pal.glassSea);
  vol.set(13, 6, 11, pal.arcaneGlint, MAT_EMISSIVE);
  // Frayed snapped scarlet-and-hemp lanyard cords at top eyelet
  vol.clearBox(13, 2, 7, 14, 4, 8);
  vol.line6(13, 3, 6, 10, 2, 3, pal.ribbonScarlet);
  vol.line6(14, 3, 6, 17, 2, 4, pal.ribbonScarlet);
  vol.box(21, 2, 15, 23, 3, 18, pal.chalkIvory); // tiny sea-shell beside plaque
}

function sculptCenturyShopHeirloomSign(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 33, 23, pal, 409);
  // Molded gilded frame + lacquered black-walnut signboard split down the middle & mended with dovetail clamps
  vol.box(4, 2, 5, 30, 5, 17, (vx, vy, vz) => {
    const onBorder = vx === 4 || vx === 30 || vz === 5 || vz === 17;
    if (onBorder) return vy >= 5 ? pal.petalGold : pal.oakMid;
    if (vx === 17 && (vz % 2 === 0)) return pal.inkCharcoal; // mended central split seam
    return pal.walnutDark;
  });
  // Four raised 3D gilded calligraphy character plaques across the signboard face
  for (const gx of [7, 12, 19, 24]) {
    vol.box(gx, 6, 9, gx + 3, 6, 13, (vx, _y, vz) =>
      ((vx === gx + 1 && vz === 11)) ? pal.walnutDark : pal.brassBright
    );
  }
  // Twin silver-and-copper butterfly dovetail mending cleats bridging `x = 16..18`
  vol.box(15, 6, 7, 19, 6, 8, pal.silverAntique);
  vol.box(15, 6, 14, 19, 6, 15, pal.ironRusted);
  // Red festive silk corner rosette & tung-oil brush dish beside sign
  vol.box(28, 5, 16, 30, 7, 18, pal.ribbonScarlet);
  vol.box(5, 2, 18, 8, 3, 20, pal.chalkIvory);
  vol.set(6, 3, 19, pal.petalGold);
}

/* ============================================================================
 * Exported 18 Descriptors (Group 3 + Group 4)
 * ========================================================================== */

const GUILD_AND_HEARTFELT_SPECS = [
  // --- Group 3: 9 Workshop Secret Formulas, Guild Bidding & Artisan Heritage ---
  {
    id: 'c11_sty_torn_dual_dye_formula',
    name: '双染残配方',
    nameEn: 'Torn Dual-Mordant Dye Formula Sheet',
    lore: '裂作两半的草木染谱旁附着翠绿与紫罗兰布样，媒染剂分量恰在撕口处缺失，牵动两家染坊宿怨。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.011,
    sx: 32, sy: 10, sz: 28,
    rarityTier: 2,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_guild_secrets',
    appearanceSignature: 'torn_two_half_recipe_emerald_violet_silk_swatches',
    biomeTags: ['artisan_row', 'silver_birch_woodland'],
    cultureTags: ['concord_emerald_bough'],
    clueTheme: 'artisan_guild_heritage',
    witnessHintZh: '两半纸张纤维吻合，原是师兄弟分家时所撕。',
    branches: [
      { approachTag: 'reunite_dye_houses', labelZh: '撮合两坊合璧', summaryZh: '劝说师兄弟拼合残谱共创双染新锦，永久解锁工坊高阶双色染缸。' },
      { approachTag: 'experiment_mordant', labelZh: '自行试配补全', summaryZh: '用明矾与矿盐反复试染推算出缺失配比，独立掌握双染秘技。' },
      { approachTag: 'guild_patent_deposit', labelZh: '交织造会公证', summaryZh: '将残谱交裁缝行会公证存档，平息恶性竞价并获行会礼服犒赏。' },
    ],
    tags: ['living_story', 'guild_secret', 'dual_dye', 'tailor_craft'],
    sculptFn: sculptTornDualDyeFormula,
  },
  {
    id: 'c11_sty_veinsilver_quench_notes',
    name: '青纹银手札',
    nameEn: 'Veinsilver Quench Field Notes',
    lore: '焦边皮面锻造手札压着一块泛青光的青纹银试锻锭，页边详载雪泉急冷避免脆裂的火候口诀。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.011,
    sx: 32, sy: 12, sz: 28,
    rarityTier: 4,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_guild_secrets',
    appearanceSignature: 'singed_smith_notebook_glowing_veinsilver_test_ingot',
    biomeTags: ['basalt_highlands', 'artisan_row'],
    cultureTags: ['commonwealth_copperanvil'],
    clueTheme: 'artisan_guild_heritage',
    witnessHintZh: '扉页签着十年前隐退山野的老大匠师名讳。',
    branches: [
      { approachTag: 'forge_trial_blade', labelZh: '依诀试锻验证', summaryZh: '引高山融雪水在赤砧炉复现淬火技法，成功锻出韧性极佳的青纹银坯。' },
      { approachTag: 'return_to_apprentice', labelZh: '传予关门弟子', summaryZh: '寻访守着冷炉的匠师爱徒送上师父手札，助其在百炼兵甲院重振师门。' },
      { approachTag: 'assay_vault_donate', labelZh: '献入验矿宝库', summaryZh: '将手札献予铁脉青纹银验矿库共享全城匠师，获授名誉铸造顾问头衔。' },
    ],
    tags: ['living_story', 'guild_secret', 'veinsilver_quench', 'master_smithy'],
    sculptFn: sculptVeinsilverQuenchNotes,
  },
  {
    id: 'c11_sty_luthier_tuning_wood_fork',
    name: '校音老木叉',
    nameEn: 'Master Luthier Brass-Inlaid Tuning Fork',
    lore: '紫檀柄嵌黄铜双股校音叉卧在红绒垫上，轻叩即发出清越悠长的林泉基准音，叉柄刻有剧院席号。',
    category: 'relic',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.010,
    sx: 32, sy: 10, sz: 26,
    rarityTier: 2,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_guild_secrets',
    appearanceSignature: 'rosewood_brass_tuning_fork_on_crimson_velvet_pad',
    biomeTags: ['lyric_amphitheater', 'artisan_row'],
    cultureTags: ['concord_emerald_bough'],
    clueTheme: 'artisan_guild_heritage',
    witnessHintZh: '基准音频恰能与林泉石渠某块空心回音石共振。',
    branches: [
      { approachTag: 'unlock_acoustic_stone', labelZh: '叩石开启暗龛', summaryZh: '在清泉吟唱台敲响音叉震开回音石暗格，取出老琴师珍藏的古琴曲谱。' },
      { approachTag: 'gift_blind_luthier', labelZh: '赠予盲眼制琴师', summaryZh: '将音叉交予苦寻标准音的制琴坊传人，获赠一把音色澄澈的旅途鲁特琴。' },
      { approachTag: 'bard_contest_judge', labelZh: '借予剧场校音', summaryZh: '在自由港吟游剧场盛会献出基准音叉校律，赢取全场乐师喝彩与打赏。' },
    ],
    tags: ['living_story', 'guild_secret', 'tuning_fork', 'luthier'],
    sculptFn: sculptLuthierTuningWoodFork,
  },
  {
    id: 'c11_sty_lost_ale_yeast_crock',
    name: '失传酵母罐',
    nameEn: 'Wax-Capped Heritage Ale Yeast Crock',
    lore: '麻绳紧扎的粗陶小罐以厚红蜡封口，罐底沉睡着旧灾前山谷老酒坊培育的琥珀麦酒活酵母母株。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.012,
    sx: 30, sy: 16, sz: 30,
    rarityTier: 3,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_guild_secrets',
    appearanceSignature: 'hemp_wrapped_stoneware_crock_crimson_wax_barley_ear',
    biomeTags: ['tavern_terrace', 'basalt_highlands'],
    cultureTags: ['commonwealth_copperanvil'],
    clueTheme: 'artisan_guild_heritage',
    witnessHintZh: '两家大酒馆皆宣称自家才是老酒坊正统传人。',
    branches: [
      { approachTag: 'split_yeast_culture', labelZh: '扩培平分两家', summaryZh: '先以麦芽温水扩培活化母株再平分两馆，促成双方合办丰收麦酒节。' },
      { approachTag: 'brew_own_vintage', labelZh: '自酿传世麦酒', summaryZh: '在自家领地酒坊启用古法母株酿出醇厚金麦酒，成为商队争购名产。' },
      { approachTag: 'blind_taste_arbitrate', labelZh: '盲品定夺归属', summaryZh: '请城中老酒客盲品两馆试酿手艺，将母株判予真正守住古法的小酒馆。' },
    ],
    tags: ['living_story', 'guild_secret', 'yeast_crock', 'mountain_brewery'],
    sculptFn: sculptLostAleYeastCrock,
  },
  {
    id: 'c11_sty_horologist_gear_draft',
    name: '钟表手绘图',
    nameEn: 'Horologist Escapement Blueprint Sheet',
    lore: '靛蓝晒图纸上铺着精雕黄铜擒纵轮样品与银卡尺，图角注有潮汐报时塔防海雾锈蚀的独门油封法。',
    category: 'prop',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.012,
    sx: 36, sy: 10, sz: 28,
    rarityTier: 3,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_guild_secrets',
    appearanceSignature: 'blue_draft_sheet_brass_escapement_gear_silver_caliper',
    biomeTags: ['harbor_quay', 'clockwork_arcade'],
    cultureTags: ['neutral_clockwork_relic_expedition'],
    clueTheme: 'artisan_guild_heritage',
    witnessHintZh: '自由港灯塔潮汐钟近来正因海雾频频慢点。',
    branches: [
      { approachTag: 'repair_tide_clock', labelZh: '检修港湾潮钟', summaryZh: '按图纸油封法登塔修妥自由港潮汐钟，获船长公会颁发领航通行证。' },
      { approachTag: 'bid_guild_contract', labelZh: '助工坊竞标胜', summaryZh: '将图纸交予寒门年轻钟表匠参与行会竞标，助其拿下市政钟楼修缮约。' },
      { approachTag: 'exchange_clockwork_core', labelZh: '与考察团换件', summaryZh: '向发条遗迹考察团交换精密弹簧组件，用于升级领地自动化水车。' },
    ],
    tags: ['living_story', 'guild_secret', 'gear_blueprint', 'tide_clock'],
    sculptFn: sculptHorologistGearDraft,
  },
  {
    id: 'c11_sty_royal_bakery_secret_folio',
    name: '御厨烘焙谱',
    nameEn: 'Flour-Dusted Royal Bakery Secret Folio',
    lore: '沾着细白面粉的羊皮食谱旁搁着小罐金黄椴树蜜与木雕面印，记载着圣冠节庆千层酥起酥水温。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.011,
    sx: 32, sy: 12, sz: 28,
    rarityTier: 2,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_guild_secrets',
    appearanceSignature: 'flour_dusted_recipe_folio_honey_pot_pastry_stamp',
    biomeTags: ['market_arcade', 'town_street'],
    cultureTags: ['kingdom_morningstar'],
    clueTheme: 'artisan_guild_heritage',
    witnessHintZh: '木面印底部刻着退休御厨外孙女的小铺名。',
    branches: [
      { approachTag: 'bake_festival_pastry', labelZh: '按谱试烤酥点', summaryZh: '在炉火酒馆亲手烤出金黄松脆的节庆千层酥，习得持久恢复饱食料理。' },
      { approachTag: 'restore_granddaughter_shop', labelZh: '送还小铺传人', summaryZh: '将秘谱与面印归还濒临关张的街角烘焙铺，令小店重现排队长龙。' },
      { approachTag: 'publish_folk_cookbook', labelZh: '刊印便民食单', summaryZh: '征得同意后简化配方刊印成市井食单，让寻常百姓也能尝到御厨风味。' },
    ],
    tags: ['living_story', 'guild_secret', 'bakery_folio', 'culinary_craft'],
    sculptFn: sculptRoyalBakerySecretFolio,
  },
  {
    id: 'c11_sty_orchard_grafting_slate',
    name: '果园嫁接板',
    nameEn: 'Chalk-Marked Orchard Grafting Slate',
    lore: '雪松框黑石板上以白垩画满耐寒苹果嫁接切口图，板侧绑着一截鲜活翠绿接穗与磨亮的银嫁接刀。',
    category: 'prop',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.011,
    sx: 32, sy: 10, sz: 28,
    rarityTier: 2,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_guild_secrets',
    appearanceSignature: 'cedar_framed_chalk_slate_fresh_scion_shoot_silver_knife',
    biomeTags: ['orchard_terrace', 'subarctic_pass'],
    cultureTags: ['concord_emerald_bough'],
    clueTheme: 'artisan_guild_heritage',
    witnessHintZh: '接穗必须在三日内嫁接至高山野海棠砧木方能成活。',
    branches: [
      { approachTag: 'graft_frost_orchard', labelZh: '赴北境抢时嫁接', summaryZh: '携接穗赶赴霜关向阳坡嫁接成功，为边塞培育出首片耐寒甜苹果林。' },
      { approachTag: 'conservatory_preserve', labelZh: '送温室园保种', summaryZh: '交白桦草木温室园妥善育苗扩繁，换取四季果树种苗礼包。' },
      { approachTag: 'homeland_plot_plant', labelZh: '移栽自家领地', summaryZh: '按石板刀法将耐寒果木嫁接于自家领地果园，秋收稳定产出稀有鲜果。' },
    ],
    tags: ['living_story', 'guild_secret', 'grafting_slate', 'orchard_craft'],
    sculptFn: sculptOrchardGraftingSlate,
  },
  {
    id: 'c11_sty_shipwright_keel_scale',
    name: '船匠比例尺',
    nameEn: 'Brass-Graduated Shipwright Keel Scale',
    lore: '镶满精密黄铜刻度的柚木比例尺旁立着半尺长的快船肋骨木模，标出了破浪浅吃水龙骨弧度。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.013,
    sx: 36, sy: 12, sz: 26,
    rarityTier: 3,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_guild_secrets',
    appearanceSignature: 'brass_inlaid_teak_scale_miniature_ship_rib_frame',
    biomeTags: ['harbor_quay', 'shipyard_drydock'],
    cultureTags: ['kingdom_greyharbor_south'],
    clueTheme: 'artisan_guild_heritage',
    witnessHintZh: '木模龙骨暗刻着灰湾老船坞失传的逆风快船比例。',
    branches: [
      { approachTag: 'upgrade_player_skiff', labelZh: '改装远洋轻舟', summaryZh: '请船坞老匠按比例尺调校船底龙骨，显著提升近海航速与抗浪性能。' },
      { approachTag: 'settle_shipyard_dispute', labelZh: '佐证老船匠功劳', summaryZh: '在造船公会听证会出示原尺木模，为被剽窃设计的老船匠夺回署名。' },
      { approachTag: 'freeport_blueprint_exhibit', labelZh: '陈列蓝图码头', summaryZh: '置于自由港领地蓝图码头供航海匠人观摩，获跨海渡船长期折扣。' },
    ],
    tags: ['living_story', 'guild_secret', 'keel_scale', 'shipwright'],
    sculptFn: sculptShipwrightKeelScale,
  },
  {
    id: 'c11_sty_alchemy_hazard_plaque',
    name: '炼金禁配牌',
    nameEn: 'Scorched Enamel Alchemy Hazard Plaque',
    lore: '熏黑铁框黄釉警示牌旁散着炸裂的翠绿试剂瓶碴，背面用炭笔急促记下了两种矿粉混炼爆燃的临界温度。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.011,
    sx: 32, sy: 10, sz: 28,
    rarityTier: 2,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_guild_secrets',
    appearanceSignature: 'scorched_yellow_enamel_warning_plaque_emerald_glass_shard',
    biomeTags: ['artisan_row', 'basalt_highlands'],
    cultureTags: ['neutral_mistfen_apothecary_coven'],
    clueTheme: 'artisan_guild_heritage',
    witnessHintZh: '炭笔数据反推即可制成安全可控的开山破岩火药。',
    branches: [
      { approachTag: 'post_guild_safety_rule', labelZh: '颁布工坊禁令', summaryZh: '将警示牌悬挂于各大炼金花房醒目处，杜绝学徒炸炉事故并获行会嘉奖。' },
      { approachTag: 'refine_mining_charge', labelZh: '改良开矿火药', summaryZh: '利用临界温度改良安全采石药包交予采石站，大幅提高矿石产出效率。' },
      { approachTag: 'aid_injured_alchemist', labelZh: '资助炸炉学徒', summaryZh: '寻访因实验受损负债的年轻炼金师代赔炉具，收获一位忠实药剂助手。' },
    ],
    tags: ['living_story', 'guild_secret', 'alchemy_plaque', 'workshop_safety'],
    sculptFn: sculptAlchemyHazardPlaque,
  },

  // --- Group 4: 9 Human Warmth, Betrothal Keepsakes & Split Ancient Maps ---
  {
    id: 'c11_sty_twin_fish_split_map',
    name: '双鱼拼合图',
    nameEn: 'Jade Twin-Fish Interlocking Split Map',
    lore: '两张锯齿吻合的古羊皮残图以青玉双鱼扣居中拼合，河道尽头标着先辈避乱时封存族谱的山谷石室。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.011,
    sx: 34, sy: 10, sz: 28,
    rarityTier: 4,
    rewardCategory: 'title',
    familyId: 'fam_c11_heartfelt_bonds',
    appearanceSignature: 'split_vellum_map_halves_joined_by_celadon_twin_fish',
    biomeTags: ['river_valley', 'ancient_ruins'],
    cultureTags: ['kingdom_morningstar'],
    clueTheme: 'human_bonds_and_heirlooms',
    witnessHintZh: '南北两支远亲各执半图多年，皆不知对方尚在人世。',
    branches: [
      { approachTag: 'reunite_two_clans', labelZh: '促成南北认亲', summaryZh: '邀南北两支后人同赴山谷开启石室重续族谱，获赠双鱼传世玉佩。' },
      { approachTag: 'solo_vault_expedition', labelZh: '先行探访石室', summaryZh: '独自按图索骥清理石室魔物取出古籍妥善保管，再择机归还族人。' },
      { approachTag: 'cartographer_verify', labelZh: '请舆图师校勘', summaryZh: '交行者舆图公会核对今昔改道水系，标出三处隐藏河谷采集秘境。' },
    ],
    tags: ['living_story', 'heartfelt_bond', 'split_map', 'jade_tally'],
    sculptFn: sculptTwinFishSplitMap,
  },
  {
    id: 'c11_sty_carved_box_betrothal_band',
    name: '木盒求婚戒',
    nameEn: 'Carved Walnut Box Betrothal Band',
    lore: '雕花胡桃木小盒红绒内衬托着一枚镶红宝金指环，盒盖内侧写着远航水手羞于启齿的求婚誓言。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.009,
    sx: 28, sy: 18, sz: 28,
    rarityTier: 3,
    rewardCategory: 'title',
    familyId: 'fam_c11_heartfelt_bonds',
    appearanceSignature: 'open_walnut_jewel_box_crimson_velvet_ruby_gold_band',
    biomeTags: ['harbor_quay', 'harbor_garden'],
    cultureTags: ['kingdom_greyharbor_south'],
    clueTheme: 'human_bonds_and_heirlooms',
    witnessHintZh: '水手登船前匆忙把木盒落在了海景花园石凳下。',
    branches: [
      { approachTag: 'catch_departing_ship', labelZh: '追船送回水手', summaryZh: '赶在商船起锚前奔至栈桥掷还木盒，助水手鼓起勇气当场向岸上恋人求婚。' },
      { approachTag: 'deliver_to_sweetheart', labelZh: '代送心上姑娘', summaryZh: '按盒内名字寻访织帆坊姑娘转交信物并说明原委，成就海港佳偶。' },
      { approachTag: 'safekeep_at_tavern', labelZh: '存临海酒馆待归', summaryZh: '交由声望素著的临海酒馆老板娘妥善封存，待船队返航完璧归赵。' },
    ],
    tags: ['living_story', 'heartfelt_bond', 'betrothal_band', 'harbor_romance'],
    sculptFn: sculptCarvedBoxBetrothalBand,
  },
  {
    id: 'c11_sty_orphanage_charity_coffer',
    name: '慈幼募捐箱',
    nameEn: 'Sun-Heart Orphanage Charity Coffer',
    lore: '绘着红心朝阳的橡木募捐箱投币口卡着一枚金币，箱底压着匿名老铁匠每月按时修补童鞋的便条。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.013,
    sx: 32, sy: 16, sz: 28,
    rarityTier: 1,
    rewardCategory: 'title',
    familyId: 'fam_c11_heartfelt_bonds',
    appearanceSignature: 'oak_charity_box_red_heart_plaque_slotted_gold_coin',
    biomeTags: ['town_square', 'residential_alley'],
    cultureTags: ['kingdom_morningstar'],
    clueTheme: 'human_bonds_and_heirlooms',
    witnessHintZh: '募捐箱因雨天路滑被粗心义工遗落在钟楼台阶旁。',
    branches: [
      { approachTag: 'top_up_and_return', labelZh: '添金送回慈幼院', summaryZh: '悄悄添入数枚金币连箱送回院长手中，孩童们合唱歌谣相赠幸运布偶。' },
      { approachTag: 'organize_repair_day', labelZh: '号召工匠义修', summaryZh: '联动匿名老铁匠与木匠同赴慈幼院修缮漏雨屋檐，提升全镇民心。' },
      { approachTag: 'guard_festival_collection', labelZh: '护送集市募捐', summaryZh: '在早市替义工看护募捐摊位防范扒手，筹得过冬棉衣善款。' },
    ],
    tags: ['living_story', 'heartfelt_bond', 'charity_coffer', 'town_kindness'],
    sculptFn: sculptOrphanageCharityCoffer,
  },
  {
    id: 'c11_sty_veteran_iron_medal_case',
    name: '老兵铁勋章',
    nameEn: 'Scarred Frontier Iron Medal Display Case',
    lore: '褪色军呢衬底木盒内躺着一枚崩角黑铁十字星勋章，绶带虽已洗得发白，背面阵亡同袍刻名依旧清晰。',
    category: 'relic',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.011,
    sx: 32, sy: 10, sz: 28,
    rarityTier: 3,
    rewardCategory: 'title',
    familyId: 'fam_c11_heartfelt_bonds',
    appearanceSignature: 'oak_case_slate_wool_scarred_iron_medal_crimson_ribbon',
    biomeTags: ['subarctic_pass', 'frontier_tavern'],
    cultureTags: ['marches_ironthorn'],
    clueTheme: 'human_bonds_and_heirlooms',
    witnessHintZh: '勋章是老兵为给战友遗孤凑束脩不得已留在旅馆抵账的。',
    branches: [
      { approachTag: 'settle_tab_return_medal', labelZh: '结清酒账奉还', summaryZh: '替老兵付清暖炉旅馆欠账双手奉还铁勋章，获授北境防风战技心得。' },
      { approachTag: 'frostgate_honor_roll', labelZh: '申报霜关抚恤', summaryZh: '持勋章背刻名单赴霜关总署补办遗孤抚恤金，彻底解决生计之忧。' },
      { approachTag: 'memorial_plaque_engrave', labelZh: '铭刻猎兽碑廊', summaryZh: '协助老兵将同袍英名补刻于北境纪念碑侧廊，了却数十年夙愿。' },
    ],
    tags: ['living_story', 'heartfelt_bond', 'veteran_medal', 'frostgate_honor'],
    sculptFn: sculptVeteranIronMedalCase,
  },
  {
    id: 'c11_sty_child_crayon_treasure_map',
    name: '孩童藏宝图',
    nameEn: 'Marble-Weighted Child Wax-Drawn Map',
    lore: '歪歪扭扭的彩蜡画纸四角压着玻璃弹珠与金橡果，红叉标在老槐树第三块松动树根下，写着秘密宝藏。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.011,
    sx: 32, sy: 10, sz: 28,
    rarityTier: 1,
    rewardCategory: 'title',
    familyId: 'fam_c11_heartfelt_bonds',
    appearanceSignature: 'colorful_wax_drawn_paper_weighted_by_seaglass_marble',
    biomeTags: ['town_square', 'courtyard_lane'],
    cultureTags: ['kingdom_morningstar'],
    clueTheme: 'human_bonds_and_heirlooms',
    witnessHintZh: '老槐纳凉坪下棋的老爷爷正笑着看几个孩子到处找图。',
    branches: [
      { approachTag: 'add_sweet_treasure', labelZh: '悄悄添糖埋宝', summaryZh: '先去老槐树根铁盒里塞入麦芽糖与小木剑再归还地图，收获满巷欢笑。' },
      { approachTag: 'play_along_hunt', labelZh: '陪孩童寻宝去', summaryZh: '装作探险队长陪孩子们按图索骥挖出铁盒，意外发现盒底真有一枚古银币。' },
      { approachTag: 'return_to_kids', labelZh: '原物交还孩童', summaryZh: '把地图与玻璃弹珠还给急哭的小主人，获赠一枚亮晶晶的河滩奇石。' },
    ],
    tags: ['living_story', 'heartfelt_bond', 'child_treasure_map', 'locust_court'],
    sculptFn: sculptChildCrayonTreasureMap,
  },
  {
    id: 'c11_sty_sisters_split_jade_pendant',
    name: '姐妹半块玉',
    nameEn: 'Sisters Split Celadon Jade Pendant',
    lore: '紫绸小袋衬着温润青白半月玉佩，断口镶有银丝合页，红穗系结手法独属南湾渔家双生姐妹。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.009,
    sx: 30, sy: 10, sz: 28,
    rarityTier: 3,
    rewardCategory: 'title',
    familyId: 'fam_c11_heartfelt_bonds',
    appearanceSignature: 'violet_silk_pouch_half_celadon_jade_silver_hinge_tassel',
    biomeTags: ['harbor_quay', 'market_arcade'],
    cultureTags: ['kingdom_greyharbor_south'],
    clueTheme: 'human_bonds_and_heirlooms',
    witnessHintZh: '自由港裁缝沙龙有位女匠人颈间正戴着另半块青玉。',
    branches: [
      { approachTag: 'reunite_twin_sisters', labelZh: '牵线姐妹重逢', summaryZh: '携玉佩引远嫁北城与留守港湾的双生姐妹相聚，获赠精工双绣披风扣。' },
      { approachTag: 'exchange_letters', labelZh: '代传平安家信', summaryZh: '尊重妹妹暂不惊动姐姐创业之心意，替两人建立定期书信往来。' },
      { approachTag: 'jeweler_silver_mend', labelZh: '请银匠修合页', summaryZh: '先请名匠加固松脱银丝合页再促成团圆，使合璧玉佩完美无瑕。' },
    ],
    tags: ['living_story', 'heartfelt_bond', 'split_jade', 'sister_reunion'],
    sculptFn: sculptSistersSplitJadePendant,
  },
  {
    id: 'c11_sty_neighbor_truce_wine_flagon',
    name: '和解敬酒壶',
    nameEn: 'Red-Ribboned Celadon Truce Wine Flagon',
    lore: '系着红绸的青瓷执壶旁摆着两只斟满桂花清酒的白瓷小盏，搁在两家院墙矮阶上却谁也没好意思先开口。',
    category: 'prop',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.011,
    sx: 32, sy: 18, sz: 28,
    rarityTier: 1,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_heartfelt_bonds',
    appearanceSignature: 'red_ribbon_celadon_wine_flagon_two_filled_porcelain_cups',
    biomeTags: ['residential_alley', 'courtyard_lane'],
    cultureTags: ['concord_emerald_bough'],
    clueTheme: 'human_bonds_and_heirlooms',
    witnessHintZh: '两家原本只因屋檐滴水溅湿花盆拌了两句嘴。',
    branches: [
      { approachTag: 'toast_moderator', labelZh: '借讨酒作和事佬', summaryZh: '主动上前讨一杯桂花酒引两家主人同时出门举杯一笑泯小怨。' },
      { approachTag: 'fix_eave_gutter', labelZh: '顺手修妥雨水槽', summaryZh: '帮两院墙头接好木桶导雨槽根除滴水争端，获两家轮流馈赠家常菜肴。' },
      { approachTag: 'add_roast_side_dish', labelZh: '添盘下酒菜助兴', summaryZh: '从早市买来热烤饼摆在酒壶旁，促成两家当晚围坐院中畅饮言欢。' },
    ],
    tags: ['living_story', 'heartfelt_bond', 'truce_wine', 'neighbor_peace'],
    sculptFn: sculptNeighborTruceWineFlagon,
  },
  {
    id: 'c11_sty_ocean_safe_voyage_plaque',
    name: '远洋祈福牌',
    nameEn: 'Driftwood Sea-Glass Safe-Voyage Talisman',
    lore: '海盐漂白的浮木牌镶着一枚透亮海蓝琉璃珠，刻满全家祈愿平安返航的小字，红绳因风浪磨损断裂。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.010,
    sx: 30, sy: 10, sz: 28,
    rarityTier: 2,
    rewardCategory: 'title',
    familyId: 'fam_c11_heartfelt_bonds',
    appearanceSignature: 'bleached_driftwood_plaque_inlaid_seaglass_orb_red_cord',
    biomeTags: ['coastal_beach', 'harbor_quay'],
    cultureTags: ['kingdom_greyharbor_south'],
    clueTheme: 'human_bonds_and_heirlooms',
    witnessHintZh: '木牌背面刻着远洋商船海燕号水手长的名字。',
    branches: [
      { approachTag: 'rebraid_and_hang_shrine', labelZh: '重编红绳挂海龛', summaryZh: '换上结实麻红绳挂回海岸祈航贝壳龛，恰逢海燕号平安入港相谢。' },
      { approachTag: 'return_to_bosun_family', labelZh: '送还水手长家眷', summaryZh: '将拾获木牌送至港湾水手家中报平安，获赠深海珍珠与海钓秘点。' },
      { approachTag: 'bless_at_lighthouse', labelZh: '请灯塔守夜祝祷', summaryZh: '携木牌登自由港灯塔请老守塔人点亮引航灯，解锁顺风航行增益。' },
    ],
    tags: ['living_story', 'heartfelt_bond', 'voyage_plaque', 'sea_blessing'],
    sculptFn: sculptOceanSafeVoyagePlaque,
  },
  {
    id: 'c11_sty_century_shop_heirloom_sign',
    name: '老店传世匾',
    nameEn: 'Mended Gilded Walnut Century-Shop Signboard',
    lore: '黑胡桃木鎏金老字号牌匾居中曾有一道裂痕，现以银铜燕尾榫细心拼合，见证兄弟分家后重归于好。',
    category: 'prop',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.016,
    sx: 36, sy: 10, sz: 26,
    rarityTier: 3,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_heartfelt_bonds',
    appearanceSignature: 'lacquered_walnut_gilded_signboard_silver_dovetail_clamp',
    biomeTags: ['market_arcade', 'town_square'],
    cultureTags: ['commonwealth_copperanvil'],
    clueTheme: 'human_bonds_and_heirlooms',
    witnessHintZh: '牌匾尚缺最后一道桐油金漆便可择吉日重挂门楣。',
    branches: [
      { approachTag: 'gild_and_raise_sign', labelZh: '补刷金漆助挂匾', summaryZh: '调配金粉桐油补齐牌匾光泽并主持重张仪式，永享老字号八折优待。' },
      { approachTag: 'witness_partnership_deed', labelZh: '担任合股见证人', summaryZh: '受邀在商会公证兄弟二人新立合股章程，获赠老店限量纪念徽章。' },
      { approachTag: 'exhibit_provenance_story', labelZh: '收录传世故事集', summaryZh: '将燕尾榫合匾佳话载入自由港市井编年志，鼓舞四方商旅重信守义。' },
    ],
    tags: ['living_story', 'heartfelt_bond', 'heirloom_signboard', 'century_shop'],
    sculptFn: sculptCenturyShopHeirloomSign,
  },
];

export const GUILD_AND_HEARTFELT_CLUE_ENTRIES = Object.freeze(
  GUILD_AND_HEARTFELT_SPECS.map((spec) => upgradeStoryCluePart2Entry(createLivingStoryClueDescriptor(spec)))
);
