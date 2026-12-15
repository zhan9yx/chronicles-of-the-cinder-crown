/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/journeyAndUrbanClues.js
 * 18 V2 Sculpted Ultra-Fine Micro-Voxel (0.010m - 0.018m) Living-World Story Props & Clues:
 * - Group 1 (9): Journey Home Letters, Merchant Banners & Missing-Caravan Mysteries (`fam_c11_journey_letters`)
 * - Group 2 (9): Urban Cold Cases, Secret-Passage Keys & Subterranean Undercurrents (`fam_c11_urban_cases`)
 *
 * Strict copy & IP hygiene:
 * - Zero smooth primitive words (`Key Shackle` instead of forbidden smooth word, zero `Mithril`).
 * - Every `labelZh` strictly < 12 chars; every `name` 2-6 pure CJK; every `lore` 25-60 chars.
 */

import { upgradeStoryCluePart1Entry } from './mastercraftPart1.js';
import {
  MAT_EMISSIVE,
  stampClueBaseMat,
  stampParchmentAndWaxSeal,
  stampToothedKey,
  stampBoundWoodenBox,
  stampLeatherCodex,
  createLivingStoryClueDescriptor,
} from './storyPropVoxelEngine.js';

/* ============================================================================
 * Group 1: 9 Journey Home Letters, Merchant Banners & Missing Mysteries
 * ========================================================================== */

function sculptUnbrokenWaxHomeLetter(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 29, 23, pal, 101);
  // Folded oiled-canvas courier satchel pouch on left with brass buckle strap & reed-mud splatters
  vol.box(4, 2, 5, 13, 4, 19, pal.pineLight);
  vol.box(5, 5, 6, 12, 5, 18, pal.oakMid);
  vol.box(8, 2, 5, 9, 5, 19, pal.walnutDark);
  vol.box(8, 4, 19, 9, 5, 19, pal.brassBright);
  vol.box(5, 3, 18, 7, 3, 19, pal.mudStain);
  vol.set(6, 5, 8, pal.herbEmerald);
  // Thick cream homeward envelope resting diagonally across satchel edge with unbroken 3D wax crest
  stampParchmentAndWaxSeal(vol, 11, 2, 6, 26, 19, pal, { sealX: 19, sealZ: 12 });
  // Envelope diagonal flap crease lines & reed-ash mud spots at corner
  vol.line6(12, 3, 7, 19, 3, 12, pal.vellumAged);
  vol.line6(25, 3, 7, 19, 3, 12, pal.vellumAged);
  vol.box(23, 3, 16, 25, 3, 18, pal.mudStain);
  vol.set(14, 3, 17, pal.silverAntique);
}

function sculptMudTornGreysailBanner(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 33, 23, pal, 102);
  // Splintered oak caravan banner pole with brass ferrule & iron mounting collars
  vol.box(4, 2, 5, 29, 3, 7, (vx) => (vx === 10 || vx === 20 ? pal.ironDark : pal.oakMid));
  vol.box(29, 2, 5, 31, 3, 7, pal.brassBright);
  vol.set(4, 3, 5, pal.pineLight);
  vol.set(3, 2, 6, pal.pineLight);
  // Draped undulating 3D slate-blue Greysail triangular pennant with jagged battle tears & mud hem
  vol.box(7, 2, 8, 27, 3, 19, (vx, vy, vz) => {
    const maxZ = 20 - Math.floor((vx - 7) * 0.45);
    if (vz > maxZ) return 0;
    if ((vx >= 21 && vz >= 13) || (vx === 17 && vz >= 15)) return 0; // jagged blade tear
    if (vy === 3 && ((vx - 7) % 5 !== 0) && vz > 9) return 0; // cloth fold ridges
    if (vz >= maxZ - 1 || (vx <= 11 && vz >= 16)) return pal.mudStain;
    if (vx >= 12 && vx <= 16 && vz >= 10 && vz <= 13) return pal.petalGold; // golden sail crest
    return pal.clothSlate;
  });
  // Charcoal distress cipher & crimson blood/wax mark near torn hem
  vol.box(13, 3, 14, 15, 3, 15, pal.inkCharcoal);
  vol.box(19, 3, 11, 20, 3, 12, pal.waxCrimson);
  vol.set(12, 4, 11, pal.chalkIvory);
}

function sculptEngravedBrokenWatch(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 27, 27, pal, 103);
  // Stepped octagonal antique silver pocket-watch body
  vol.ellipsoid(14, 3, 15, 6.2, 1.8, 6.2, (vx, _y, vz) => {
    const d = Math.hypot(vx - 14, vz - 15);
    return d >= 5.0 ? pal.silverAntique : pal.brassTarnished;
  });
  // Ivory enamel dial frozen at midnight + exposed brass gear train & trapped red garnet grit
  vol.ellipsoid(14, 4, 15, 4.6, 0.9, 4.6, pal.chalkIvory);
  vol.box(14, 5, 11, 14, 5, 15, pal.inkCharcoal); // midnight hour/minute hands
  vol.box(15, 4, 15, 17, 5, 17, pal.brassBright); // exposed escapement wheel
  vol.set(16, 5, 16, pal.rubyGem); // red garnet grit jammed in gear teeth
  // Hinged engraved silver lid flipped open at back + crown stem + snapped chain links
  vol.box(10, 4, 8, 18, 9, 9, (vx, vy) =>
    (vx >= 12 && vx <= 16 && vy >= 6 && vy <= 7) ? pal.vellumAged : pal.silverAntique
  );
  vol.box(13, 2, 21, 15, 4, 22, pal.brassBright);
  vol.line6(16, 2, 21, 23, 2, 18, pal.silverAntique);
  vol.line6(23, 2, 18, 24, 2, 13, pal.brassTarnished);
}

function sculptLockedEmptyBankCasket(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 29, 23, pal, 104);
  stampBoundWoodenBox(vol, 5, 2, 5, 24, 9, 17, pal);
  // Slightly shifted false bottom plank at right + crimson velvet peek + severed lead escrow seal
  vol.box(22, 2, 6, 26, 3, 16, pal.pineLight);
  vol.box(24, 4, 8, 25, 4, 14, pal.waxCrimson);
  vol.box(25, 2, 17, 27, 3, 19, pal.silverAntique);
  vol.line6(15, 5, 18, 25, 2, 18, pal.brassTarnished);
  // Pine-resin soot trace & iron pry tool mark near bottom corner
  vol.box(5, 2, 18, 8, 2, 19, pal.inkCharcoal);
  vol.set(15, 10, 11, pal.brassBright);
}

function sculptHalfShipwreckLogbook(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 29, 25, pal, 105);
  // Salt-warped dark leather maritime logbook with torn-out rear half & charred corner
  stampLeatherCodex(vol, 5, 2, 5, 21, 19, 3, pal, pal.walnutDark);
  // Jagged torn page stubs & sea-salt stain across open top leaf
  vol.box(7, 6, 6, 19, 6, 18, (vx, _y, vz) => {
    if (vx >= 16 && ((vz * 3 + vx) % 4 === 0)) return 0; // torn page stubs
    if (vx >= 17) return pal.inkCharcoal; // scorched wet margin
    if (vz % 3 === 0 && vx >= 8 && vx <= 14) return pal.inkCharcoal;
    return vx >= 13 ? pal.glassSea : pal.parchmentCream;
  });
  vol.box(10, 7, 14, 12, 7, 16, pal.waxCrimson);
  // Brass navigator dividers lying beside the logbook
  vol.line6(23, 2, 7, 22, 3, 17, pal.brassBright);
  vol.line6(23, 2, 7, 26, 2, 17, pal.brassBright);
  vol.set(23, 3, 7, pal.silverAntique);
}

function sculptBelledStrayPigeonCage(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 25, 25, pal, 106);
  // Grounded oak cage base tray + spilled grain + blue ceramic water dish + hidden dispatch scroll
  vol.box(5, 2, 5, 20, 3, 20, pal.oakMid);
  vol.box(7, 4, 7, 10, 5, 10, pal.glassSea);
  vol.box(12, 4, 8, 17, 5, 11, pal.parchmentCream);
  vol.set(14, 6, 9, pal.waxCrimson);
  vol.box(8, 4, 14, 11, 4, 16, pal.petalGold);
  // Wicker corner & mid Mullion bars rising to arched oak top frame (front door swung ajar!)
  for (const [px, pz] of [
    [5, 5], [12, 5], [20, 5],
    [5, 12], [20, 12],
    [5, 20], [20, 20],
  ]) {
    vol.box(px, 4, pz, px, 11, pz, (px === 5 || px === 20) && (pz === 5 || pz === 20) ? pal.walnutDark : pal.pineLight);
  }
  // Top oak frame + ajar front lattice door + brass carry handle & scout bell
  vol.box(5, 12, 5, 20, 12, 20, pal.walnutDark);
  vol.clearBox(7, 12, 7, 18, 12, 18);
  vol.box(7, 12, 11, 18, 13, 13, pal.oakMid);
  vol.box(11, 14, 11, 14, 15, 13, pal.brassBright);
  vol.box(15, 11, 19, 16, 12, 21, pal.brassBright);
  vol.set(15, 10, 20, pal.ribbonScarlet);
  vol.box(6, 4, 20, 10, 9, 21, (vx, vy) => (vy === 4 || vy === 9 || vx === 6 || vx === 10 ? pal.pineLight : 0));
}

function sculptPressedFlowerOldDiary(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 29, 25, pal, 107);
  // Open emerald-linen travel diary laid flat with central spine gutter & scarlet silk bookmark
  vol.box(4, 2, 5, 27, 3, 20, pal.herbEmerald);
  vol.box(5, 4, 6, 14, 5, 19, (vx, _y, vz) =>
    (vz % 3 === 0 && vx >= 7 && vx <= 12) ? pal.inkCharcoal : pal.parchmentCream
  );
  vol.box(17, 4, 6, 26, 5, 19, pal.vellumAged);
  vol.box(15, 3, 5, 16, 4, 22, pal.ribbonScarlet);
  // Pressed 3D golden trollius & violet heather botanical specimen on right page
  vol.line6(20, 6, 16, 22, 6, 10, pal.herbEmerald);
  vol.box(21, 6, 9, 23, 6, 11, pal.petalGold);
  vol.set(22, 7, 10, pal.waxCrimson);
  vol.box(18, 6, 12, 20, 6, 14, pal.potionViolet);
  vol.set(19, 6, 13, pal.chalkIvory);
  // Brass corner clasps on linen binding
  vol.box(4, 2, 5, 5, 4, 6, pal.brassBright);
  vol.box(26, 2, 19, 27, 4, 20, pal.brassBright);
}

function sculptFadedBountyPosterBoard(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 29, 23, pal, 108);
  // Weathered tilted pine notice board resting on iron brackets
  vol.box(4, 2, 5, 27, 3, 19, (_vx, _y, vz) => (vz === 9 || vz === 14 ? pal.walnutDark : pal.pineLight));
  vol.box(5, 4, 6, 26, 4, 18, pal.oakMid);
  // Rain-faded vellum bounty notice with curled torn corner, portrait silhouette & vermilion stamp
  stampParchmentAndWaxSeal(vol, 7, 5, 7, 24, 17, pal, { sealX: 20, sealZ: 14 });
  vol.box(11, 6, 9, 16, 6, 13, pal.inkCharcoal); // charcoal portrait & added beard strokes
  vol.box(12, 6, 10, 15, 6, 11, pal.vellumAged);
  // Steel dagger driven vertically into upper-left corner of the poster!
  vol.box(9, 6, 8, 10, 11, 9, pal.silverAntique);
  vol.box(7, 11, 8, 12, 12, 9, pal.brassBright); // crossguard
  vol.box(9, 13, 8, 10, 16, 9, pal.walnutDark); // grip
  vol.box(9, 17, 8, 10, 17, 9, pal.brassBright); // pommel
}

function sculptUnclaimedWaystationTrunk(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 31, 25, pal, 109);
  stampBoundWoodenBox(vol, 5, 2, 6, 28, 11, 19, pal);
  // Twin buckled leather travel straps wrapping over the cambered camphor trunk
  for (const sx of [9, 23]) {
    vol.box(sx, 2, 5, sx + 1, 12, 20, pal.pineLight);
    vol.box(sx, 6, 20, sx + 1, 8, 20, pal.brassBright);
  }
  // White customs chalk inspection cross on lid + dangling theatre luthier wooden baggage tally
  vol.line6(13, 12, 9, 18, 12, 15, pal.chalkIvory);
  vol.line6(18, 12, 9, 13, 12, 15, pal.chalkIvory);
  vol.box(28, 5, 11, 30, 8, 14, pal.vellumAged);
  vol.set(29, 7, 13, pal.waxCrimson);
  vol.set(29, 6, 12, pal.herbEmerald);
}

/* ============================================================================
 * Group 2: 9 Urban Cold Cases, Secret-Passage Keys & Subterranean Undercurrents
 * ========================================================================== */

function sculptMuddyTrapdoorKeyLoop(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 29, 25, pal, 201);
  // Heavy forged square iron shackle clasp caked with dark canal mud & green moss patina
  vol.box(4, 2, 8, 11, 3, 16, pal.ironDark);
  vol.clearBox(6, 2, 10, 9, 3, 14);
  vol.box(4, 2, 14, 7, 4, 17, pal.mudStain);
  vol.box(5, 3, 7, 7, 3, 9, pal.mossPatina);
  // Three distinct sculpted toothed keys fanned across the tray (brass sluice, rusted iron, antique silver)
  stampToothedKey(vol, 11, 2, 7, 13, pal, pal.brassBright);
  stampToothedKey(vol, 11, 2, 13, 15, pal, pal.ironRusted);
  stampToothedKey(vol, 10, 3, 18, 11, pal, pal.silverAntique);
  // Canal mud clump clinging to rusted iron key teeth
  vol.box(23, 2, 14, 25, 3, 16, pal.mudStain);
  vol.set(24, 3, 15, pal.veinsilverCyan);
}

function sculptWaxdripCipherParchment(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 29, 25, pal, 202);
  stampParchmentAndWaxSeal(vol, 4, 2, 5, 22, 20, pal, { sealX: 14, sealZ: 15, curlRight: false });
  // Half-burnt ivory tallow candle on brass saucer with glowing flame & cascading crimson/ivory wax drips
  vol.box(22, 2, 6, 27, 2, 11, pal.brassTarnished);
  vol.box(23, 3, 7, 26, 9, 10, pal.chalkIvory);
  vol.box(24, 10, 8, 25, 11, 9, pal.warmGlint, MAT_EMISSIVE);
  vol.line6(23, 8, 9, 21, 3, 11, pal.waxCrimson);
  vol.box(19, 3, 10, 21, 3, 12, pal.waxCrimson);
  // Engraved square brass cipher grille resting over encoded grain-market rows
  vol.box(8, 4, 8, 13, 4, 13, pal.brassBright);
  vol.clearBox(9, 4, 9, 10, 4, 10);
  vol.clearBox(11, 4, 11, 12, 4, 12);
}

function sculptForgedTaxCopperSeal(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 27, 25, pal, 203);
  // Porcelain vermilion inkpad box (open lid + bright red cinnabar paste bed)
  vol.box(4, 2, 5, 11, 4, 12, pal.chalkIvory);
  vol.box(5, 4, 6, 10, 4, 11, pal.waxCrimson);
  vol.box(4, 2, 3, 11, 3, 4, pal.chalkIvory);
  // Counterfeit purple-copper tax seal block with turned walnut handle & brass finial
  vol.box(14, 2, 5, 21, 5, 12, pal.ironRusted);
  vol.box(15, 2, 6, 20, 2, 11, pal.waxCrimson); // fresh red ink on die bottom edge
  vol.box(16, 6, 7, 19, 11, 10, pal.walnutDark);
  vol.box(17, 12, 8, 18, 13, 9, pal.brassBright);
  // Test customs tax receipt slips stamped with slightly flawed red border
  vol.box(6, 2, 14, 22, 3, 20, pal.parchmentCream);
  vol.box(15, 3, 15, 19, 3, 19, (vx, _y, vz) =>
    (vx === 15 || vx === 19 || vz === 15 || vz === 19) ? pal.ribbonScarlet : pal.parchmentCream
  );
  vol.set(17, 3, 17, pal.inkCharcoal);
}

function sculptCellarHiddenLedger(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 29, 25, pal, 204);
  // Hollowed terracotta cellar brick with mortared edges & chisel-carved secret cavity
  vol.box(4, 2, 5, 24, 6, 18, (vx, vy, vz) => {
    if (vy === 2 && (vx === 4 || vz === 5)) return pal.chalkIvory; // lime mortar trace
    return vy >= 5 ? pal.pineLight : pal.ironRusted;
  });
  vol.clearBox(7, 4, 7, 21, 6, 16);
  // Oilskin wrap + smuggler's secret ledger angled halfway out of brick cavity
  vol.box(7, 4, 7, 20, 5, 16, pal.clothSlate);
  stampLeatherCodex(vol, 9, 5, 8, 21, 16, 2, pal, pal.walnutDark);
  vol.box(13, 8, 10, 15, 8, 13, pal.waxCrimson);
  // Tavern back-kitchen stamped brass tally chip beside brick
  vol.box(24, 2, 17, 27, 3, 20, pal.brassBright);
  vol.set(25, 3, 18, pal.inkCharcoal);
}

function sculptSnappedBoltLockpickSet(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 29, 23, pal, 205);
  // Unrolled stitched suede tool roll with tie cords & stitched pockets
  vol.box(4, 2, 5, 22, 2, 18, (vx, _y, vz) =>
    (vz === 5 || vz === 18 || vx === 4) ? pal.walnutDark : pal.oakMid
  );
  vol.box(5, 3, 6, 21, 3, 9, pal.pineLight); // stitched pocket flap
  // Four fine steel & brass tension hooks / rakes protruding from pockets
  const picks = [
    [7, pal.silverAntique, 17],
    [10, pal.brassBright, 16],
    [13, pal.silverAntique, 18],
    [16, pal.ironDark, 15],
  ];
  for (const [px, col, endZ] of picks) {
    vol.box(px, 3, 8, px, 3, endZ, col);
    vol.set(px + 1, 3, endZ, col);
  }
  // Heavy snapped iron door-bolt bar with bright freshly sheared fracture face
  vol.box(18, 2, 13, 27, 5, 17, pal.ironDark);
  vol.box(19, 3, 14, 26, 5, 16, pal.ironRusted);
  vol.box(27, 3, 14, 27, 4, 16, pal.silverAntique);
  vol.set(27, 4, 15, pal.arcaneGlint, MAT_EMISSIVE);
}

function sculptApothecaryMisdosedVial(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 27, 25, pal, 206);
  // Tipped faceted sea-glass apothecary bottle lying on its side with popped cork stopper
  vol.box(6, 2, 6, 16, 7, 12, (vx, vy) =>
    (vx >= 8 && vx <= 14 && vy <= 4) ? pal.potionViolet : pal.glassSea
  );
  vol.box(17, 3, 8, 19, 5, 10, pal.glassSea); // bottle neck
  vol.box(21, 2, 9, 23, 4, 11, pal.pineLight); // popped cork stopper
  // Luminous violet wormwood spill pooling across slate tray
  vol.box(18, 2, 11, 23, 2, 16, pal.potionViolet);
  vol.box(19, 3, 12, 21, 3, 14, pal.potionViolet);
  vol.set(20, 3, 13, pal.arcaneGlint, MAT_EMISSIVE);
  // Torn prescription slip with altered heavy charcoal dosage numeral & crimson apothecary seal
  vol.box(5, 2, 14, 16, 3, 20, pal.parchmentCream);
  vol.box(8, 3, 16, 12, 3, 17, pal.inkCharcoal);
  vol.box(13, 3, 17, 14, 3, 18, pal.waxCrimson);
  vol.set(7, 3, 18, pal.herbEmerald);
}

function sculptPawnshopRedeemTally(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 27, 25, pal, 207);
  // Thick carved walnut pawn-redeem tally board with 3 deep V-notches & inlaid ivory serial dots
  vol.box(7, 2, 5, 16, 4, 20, pal.walnutDark);
  vol.box(8, 4, 6, 15, 4, 19, pal.oakMid);
  for (const nz of [8, 12, 16]) {
    vol.clearBox(7, 3, nz, 8, 4, nz);
    vol.set(9, 4, nz, pal.chalkIvory);
    vol.set(14, 4, nz, pal.brassBright);
  }
  // Braided scarlet hanging cord + stamped brass pawn-broker token & red wax expiry seal
  vol.line6(11, 3, 5, 11, 2, 3, pal.ribbonScarlet);
  vol.line6(12, 3, 5, 14, 2, 3, pal.ribbonScarlet);
  vol.box(18, 2, 10, 23, 3, 15, pal.brassBright);
  vol.box(19, 4, 11, 22, 4, 14, pal.brassTarnished);
  vol.box(10, 5, 16, 12, 5, 18, pal.waxCrimson);
}

function sculptAlteredRedLandDeed(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 29, 25, pal, 208);
  // Vermilion-framed official estate deed with scraped white erasure patch & official wax seal
  vol.box(4, 2, 4, 25, 2, 20, pal.ribbonScarlet);
  stampParchmentAndWaxSeal(vol, 5, 2, 5, 24, 19, pal, { sealX: 20, sealZ: 15 });
  vol.box(10, 3, 9, 14, 3, 12, pal.chalkIvory); // scraped ink erasure patch
  vol.box(11, 3, 10, 13, 3, 11, pal.inkCharcoal); // re-inked boundary figure
  // Square brass-framed reading magnifier with sea-glass lens & turned walnut handle resting over erasure
  vol.box(9, 4, 8, 15, 5, 14, pal.brassBright);
  vol.box(10, 4, 9, 14, 5, 13, pal.glassSea);
  vol.line6(15, 4, 14, 20, 4, 20, pal.walnutDark);
  vol.set(20, 4, 20, pal.brassBright);
}

function sculptNightwatchLostWhistle(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 27, 25, pal, 209);
  // Dented octagonal brass patrol whistle with fipple sound window, pea chamber & mud splatters
  vol.box(5, 2, 7, 16, 5, 12, (vx, vy) =>
    (vx >= 12 && vy >= 5) ? pal.brassTarnished : pal.brassBright
  );
  vol.clearBox(10, 4, 8, 11, 5, 11); // whistle sound slot
  vol.box(5, 3, 8, 6, 4, 11, pal.walnutDark); // mouthpiece inlay
  // Broken antique silver lanyard chain trailing into coal-ash mud
  vol.line6(16, 3, 9, 22, 2, 13, pal.silverAntique);
  vol.line6(22, 2, 13, 20, 2, 18, pal.silverAntique);
  // Shattered horn-and-glass wind-lantern pane & iron corner frame fragment
  vol.box(6, 2, 15, 13, 3, 20, pal.ironDark);
  vol.box(7, 3, 16, 12, 4, 19, pal.glassSea);
  vol.box(14, 2, 16, 18, 2, 19, pal.mudStain);
  vol.set(9, 4, 17, pal.waxCrimson);
}

/* ============================================================================
 * Exported 18 Descriptors (Group 1 + Group 2)
 * ========================================================================== */

const JOURNEY_AND_URBAN_SPECS = [
  // --- Group 1: 9 Journey Home Letters, Merchant Banners & Missing Mysteries ---
  {
    id: 'c11_sty_unbroken_wax_home_letter',
    name: '未拆火漆信',
    nameEn: 'Unbroken Wax-Sealed Homeward Letter',
    lore: '油布邮袋里躺着火漆完好的厚重家书，收信地址指向晨辉钟楼街，寄信护卫却已在驿道失联半月。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.011,
    sx: 32, sy: 10, sz: 26,
    rarityTier: 1,
    rewardCategory: 'title',
    familyId: 'fam_c11_journey_letters',
    appearanceSignature: 'oilcloth_pouch_cream_letter_unbroken_crimson_wax',
    biomeTags: ['post_road', 'temperate_plains'],
    cultureTags: ['kingdom_morningstar'],
    clueTheme: 'journey_missing_mystery',
    witnessHintZh: '信封背面沾着河湾特有的灰白芦苇泥点。',
    branches: [
      { approachTag: 'deliver_unopened', labelZh: '原封送达家属', summaryZh: '守信不拆封亲手交予钟楼街老母，获赠家传护身徽记与街坊敬重。' },
      { approachTag: 'inspect_route_clue', labelZh: '拆阅追查驿道', summaryZh: '借信中押运路线顺藤摸瓜救出受困护卫，但需向家属坦诚拆信之责。' },
      { approachTag: 'waystation_archive', labelZh: '呈交驿署协查', summaryZh: '交由皇家驿站官署备案并派骑兵搜救，换取标准路引酬金。' },
    ],
    tags: ['living_story', 'journey_clue', 'wax_letter', 'missing_escort'],
    sculptFn: sculptUnbrokenWaxHomeLetter,
  },
  {
    id: 'c11_sty_mud_torn_greysail_banner',
    name: '染泥残商旗',
    nameEn: 'Mud-Stained Torn Greysail Caravan Pennant',
    lore: '折断橡木旗杆缠着半幅撕裂的灰帆商队三角旗，泥渍之下隐约可见刀劈缺口与求援炭笔暗记。',
    category: 'prop',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.015,
    sx: 36, sy: 10, sz: 26,
    rarityTier: 2,
    rewardCategory: 'title',
    familyId: 'fam_c11_journey_letters',
    appearanceSignature: 'splintered_oak_shaft_muddy_torn_slate_pennant',
    biomeTags: ['coastal_road', 'mud_ravine'],
    cultureTags: ['kingdom_greyharbor_south'],
    clueTheme: 'journey_missing_mystery',
    witnessHintZh: '旗角炭笔暗号指向三里外废弃采石坑。',
    branches: [
      { approachTag: 'combat_rescue', labelZh: '强攻采石劫匪', summaryZh: '循暗号突袭采石坑击溃拦路劫匪，夺回整批香料货车。' },
      { approachTag: 'ransom_negotiation', labelZh: '出面斡旋赎货', summaryZh: '凭商旗信物与山贼头目谈判压价赎人，兵不血刃带回账房先生。' },
      { approachTag: 'harbor_guild_claim', labelZh: '送自由港报险', summaryZh: '携残旗回灰帆自由港商会核销海陆联保，启动公会悬赏追缴。' },
    ],
    tags: ['living_story', 'journey_clue', 'caravan_banner', 'greysail'],
    sculptFn: sculptMudTornGreysailBanner,
  },
  {
    id: 'c11_sty_engraved_broken_watch',
    name: '刻名断怀表',
    nameEn: 'Engraved Cracked Silver Pocket Watch',
    lore: '停在子夜的八角银怀表内盖刻着新婚赠言，表链被蛮力扯断，齿轮缝里卡着一粒罕见红石榴砂。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.009,
    sx: 30, sy: 12, sz: 30,
    rarityTier: 2,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_journey_letters',
    appearanceSignature: 'octagonal_silver_pocket_watch_frozen_hands_garnet_grit',
    biomeTags: ['highland_pass', 'town_street'],
    cultureTags: ['commonwealth_copperanvil'],
    clueTheme: 'journey_missing_mystery',
    witnessHintZh: '红石榴砂仅产自西境机巧钟表巷磨石坊。',
    branches: [
      { approachTag: 'craft_horology_fix', labelZh: '修复怀表归还', summaryZh: '换上精密发条修妥怀表再送还表主遗孀，解锁钟表匠师秘传图纸。' },
      { approachTag: 'trace_garnet_grit', labelZh: '追查红砂来源', summaryZh: '按红砂查出销赃磨石铺老板，迫使其供出夜袭真凶藏身处。' },
      { approachTag: 'pawn_for_clue', labelZh: '挂牌悬赏寻主', summaryZh: '在公会酒馆张贴认领告示引出知情旅伴，拼合当夜失踪真相。' },
    ],
    tags: ['living_story', 'journey_clue', 'silver_watch', 'horology'],
    sculptFn: sculptEngravedBrokenWatch,
  },
  {
    id: 'c11_sty_locked_empty_bank_casket',
    name: '上锁空钱匣',
    nameEn: 'Pried Empty Escrow Strongbox',
    lore: '包铁胡桃木钱庄押运匣锁舌未损却从底板暗钉处被抽空银票，仅剩半截铅封与一缕松脂烟味。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.013,
    sx: 32, sy: 14, sz: 26,
    rarityTier: 2,
    rewardCategory: 'title',
    familyId: 'fam_c11_journey_letters',
    appearanceSignature: 'iron_bound_walnut_strongbox_false_bottom_lead_tag',
    biomeTags: ['post_road', 'forest_camp'],
    cultureTags: ['kingdom_morningstar'],
    clueTheme: 'journey_missing_mystery',
    witnessHintZh: '底板暗钉手法熟练，显系钱庄内部木匠所为。',
    branches: [
      { approachTag: 'audit_insider', labelZh: '暗查制匣木匠', summaryZh: '比对木榫刨痕锁定监守自盗的钱庄押运头领，人赃并获。' },
      { approachTag: 'blackmail_broker', labelZh: '私下约谈分赃', summaryZh: '设局引出内鬼迫其吐出半数银票私了，但埋下日后报复隐患。' },
      { approachTag: 'escrow_clerk_report', labelZh: '交汇兑署公断', summaryZh: '原样移交自由港汇兑主事查验铅封，获颁诚信查账嘉奖令。' },
    ],
    tags: ['living_story', 'journey_clue', 'bank_strongbox', 'insider_theft'],
    sculptFn: sculptLockedEmptyBankCasket,
  },
  {
    id: 'c11_sty_half_shipwreck_logbook',
    name: '半本遇险志',
    nameEn: 'Salt-Stained Half Shipwreck Logbook',
    lore: '海水泡胀的牛皮航海志后半册被撕去，残页记录着暴风雨夜偏航暗礁坐标与船长匆忙留下的遗嘱。',
    category: 'relic',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.012,
    sx: 32, sy: 12, sz: 28,
    rarityTier: 3,
    rewardCategory: 'title',
    familyId: 'fam_c11_journey_letters',
    appearanceSignature: 'waterlogged_leather_logbook_brass_dividers_burnt_edge',
    biomeTags: ['coastal_beach', 'harbor_quay'],
    cultureTags: ['kingdom_greyharbor_south'],
    clueTheme: 'journey_missing_mystery',
    witnessHintZh: '撕页切口齐整，似有人刻意隐瞒沉船载货清单。',
    branches: [
      { approachTag: 'chart_reef_salvage', labelZh: '按坐标探暗礁', summaryZh: '驾舟前往残页经纬打捞沉船货舱，寻获船长封存的航海罗盘。' },
      { approachTag: 'confront_first_mate', labelZh: '质问幸存大副', summaryZh: '携航海志当面拆穿谎报海难骗保的大副，令其吐露私吞货物下落。' },
      { approachTag: 'deliver_last_will', labelZh: '送遗嘱抚船眷', summaryZh: '将遗嘱与铜分规转交港湾船长家人，化解船东与遗属多年诉讼。' },
    ],
    tags: ['living_story', 'journey_clue', 'shipwreck_log', 'maritime_mystery'],
    sculptFn: sculptHalfShipwreckLogbook,
  },
  {
    id: 'c11_sty_belled_stray_pigeon_cage',
    name: '迷途信鸽笼',
    nameEn: 'Brass-Belled Stray Carrier Pigeon Cage',
    lore: '藤编信鸽笼落在林边树杈下，笼门半开不见白鸽，食槽底却藏着一卷未发出的边塞求援密报。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.016,
    sx: 28, sy: 20, sz: 28,
    rarityTier: 1,
    rewardCategory: 'title',
    familyId: 'fam_c11_journey_letters',
    appearanceSignature: 'pine_wicker_pigeon_cage_brass_bell_hidden_scroll',
    biomeTags: ['silver_birch_woodland', 'subarctic_pass'],
    cultureTags: ['marches_ironthorn'],
    clueTheme: 'journey_missing_mystery',
    witnessHintZh: '铜铃内侧刻着铁荆霜关第三斥候哨编号。',
    branches: [
      { approachTag: 'relay_beacon_signal', labelZh: '代燃烽火驰援', summaryZh: '立即赶往邻近哨塔点燃求援狼烟，及时解救被雪狼围困的斥候队。' },
      { approachTag: 'track_stray_pigeon', labelZh: '吹哨寻回信鸽', summaryZh: '循谷粒与铜铃声在林间找回受伤信鸽救治，获斥候队长赠予驯禽哨。' },
      { approachTag: 'deliver_to_command', labelZh: '直送霜关总署', summaryZh: '快马将密报原件呈交霜关边防总署，领取军情传递赏银。' },
    ],
    tags: ['living_story', 'journey_clue', 'pigeon_cage', 'frontier_dispatch'],
    sculptFn: sculptBelledStrayPigeonCage,
  },
  {
    id: 'c11_sty_pressed_flower_old_diary',
    name: '夹花旧日记',
    nameEn: 'Pressed-Blossom Linen Travel Diary',
    lore: '翠布封皮手账里夹着干枯的金莲与紫石楠标本，字里行间记述着年轻药师深入雪山寻药的心愿。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.011,
    sx: 32, sy: 10, sz: 28,
    rarityTier: 2,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_journey_letters',
    appearanceSignature: 'open_green_linen_diary_pressed_gold_violet_blossoms',
    biomeTags: ['alpine_snowline', 'botanical_garden'],
    cultureTags: ['concord_emerald_bough'],
    clueTheme: 'journey_missing_mystery',
    witnessHintZh: '末页草图画着白桦温室园某位导师的批注印记。',
    branches: [
      { approachTag: 'complete_herb_quest', labelZh: '代采雪莲圆愿', summaryZh: '按手账记载采齐高山雪莲连同日记送回温室导师，习得珍稀草药配方。' },
      { approachTag: 'rescue_stranded_herbalist', labelZh: '搜救受困药师', summaryZh: '循采药路线在温泉石洞寻获扭伤脚踝的年轻药师，结为长期药材挚友。' },
      { approachTag: 'donate_flora_archive', labelZh: '捐入草木图鉴', summaryZh: '将手账标本归档林盟草木书库，使药师之名载入王都博物志。' },
    ],
    tags: ['living_story', 'journey_clue', 'pressed_flower', 'herbalist_diary'],
    sculptFn: sculptPressedFlowerOldDiary,
  },
  {
    id: 'c11_sty_faded_bounty_poster_board',
    name: '褪色通缉令',
    nameEn: 'Dagger-Pinned Faded Bounty Notice',
    lore: '短匕将雨水晕开的旧通缉令钉在歪斜木牌上，画像眉眼被人添了几笔胡须，似与镇上铁匠颇为神似。',
    category: 'prop',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.015,
    sx: 32, sy: 20, sz: 26,
    rarityTier: 2,
    rewardCategory: 'title',
    familyId: 'fam_c11_journey_letters',
    appearanceSignature: 'pine_board_faded_vellum_poster_pinned_by_iron_dagger',
    biomeTags: ['crossroad_shrine', 'town_gate'],
    cultureTags: ['kingdom_morningstar'],
    clueTheme: 'journey_missing_mystery',
    witnessHintZh: '通缉罪名原为十年前抗税护粮，赏期早已届满。',
    branches: [
      { approachTag: 'quiet_warning', labelZh: '私下提醒铁匠', summaryZh: '持旧令暗中告知老铁匠有人翻旧账，获其倾力锻造一件趁手兵刃。' },
      { approachTag: 'petition_amnesty', labelZh: '替其申办赦免', summaryZh: '赴王室政务署核销过期通缉档卷，彻底解开老铁匠半生心结。' },
      { approachTag: 'turn_in_bounty', labelZh: '按令举报领赏', summaryZh: '铁面无私向巡卫举报旧案，虽领到微薄陈年赏金却令铁匠铺歇业。' },
    ],
    tags: ['living_story', 'journey_clue', 'bounty_poster', 'old_amnesty'],
    sculptFn: sculptFadedBountyPosterBoard,
  },
  {
    id: 'c11_sty_unclaimed_waystation_trunk',
    name: '驿站无主箱',
    nameEn: 'Strapped Unclaimed Waystation Trunk',
    lore: '缠满双道皮带的樟木行旅箱在换乘驿搁置经年，粉笔关印犹在，晃动时箱内传出乐器琴弦轻响。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.018,
    sx: 34, sy: 16, sz: 28,
    rarityTier: 1,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_journey_letters',
    appearanceSignature: 'leather_strapped_camphor_trunk_chalk_customs_mark',
    biomeTags: ['post_road', 'town_square'],
    cultureTags: ['concord_emerald_bough'],
    clueTheme: 'journey_missing_mystery',
    witnessHintZh: '行李木牌烙着林泉剧场巡演乐师的徽记。',
    branches: [
      { approachTag: 'pay_storage_return', labelZh: '垫付存费送还', summaryZh: '替落魄乐师结清驿站保管费送回古琴，获邀在露天戏台共奏新曲。' },
      { approachTag: 'lockpick_inspect', labelZh: '撬锁查验夹层', summaryZh: '暗中开箱发现琴盒夹层藏有走私乐谱孤本，可自行研习或转售。' },
      { approachTag: 'public_auction_bid', labelZh: '参与驿站拍买', summaryZh: '按驿规公开竞拍无主行囊光明正大收入囊中，偶得精工备弦。' },
    ],
    tags: ['living_story', 'journey_clue', 'unclaimed_trunk', 'waystation'],
    sculptFn: sculptUnclaimedWaystationTrunk,
  },

  // --- Group 2: 9 Urban Cold Cases, Secret-Passage Keys & Subterranean Undercurrents ---
  {
    id: 'c11_sty_muddy_trapdoor_key_loop',
    name: '带泥暗门钥',
    nameEn: 'Mud-Caked Trapdoor Key Shackle',
    lore: '方形熟铁扣串着三把齿纹迥异的黄铜与旧铁钥匙，扣眼沾满护城河暗渠特有的青黑腥泥。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.010,
    sx: 32, sy: 10, sz: 28,
    rarityTier: 2,
    rewardCategory: 'title',
    familyId: 'fam_c11_urban_cases',
    appearanceSignature: 'square_iron_shackle_three_toothed_keys_canal_mud',
    biomeTags: ['town_alley', 'sewer_sluice'],
    cultureTags: ['kingdom_greyharbor_south'],
    clueTheme: 'urban_intrigue_undercurrent',
    witnessHintZh: '铜钥匙柄刻着河门水闸第三检修井字样。',
    branches: [
      { approachTag: 'stealth_sluice_explore', labelZh: '潜入水闸暗道', summaryZh: '趁夜打开检修井暗门潜入地下走私水道，截获匿藏赃物宝箱。' },
      { approachTag: 'set_watch_ambush', labelZh: '守株待兔擒贼', summaryZh: '将钥匙放回原处埋伏捉拿回头寻钥的暗渠惯偷，立下治安大功。' },
      { approachTag: 'hand_to_sluice_warden', labelZh: '交水闸官换锁', summaryZh: '提醒市政水闸守备立即更换暗门锁芯，杜绝城防渗漏隐患。' },
    ],
    tags: ['living_story', 'urban_case', 'trapdoor_keys', 'secret_passage'],
    sculptFn: sculptMuddyTrapdoorKeyLoop,
  },
  {
    id: 'c11_sty_waxdrip_cipher_parchment',
    name: '滴蜡密信卷',
    nameEn: 'Tallow-Dripped Cipher Parchment Scroll',
    lore: '半截残烛旁摊着滴满红白蜡泪的羊皮密卷，字句皆以粮市行话暗码写成，压着一枚黄铜译码方片。',
    category: 'relic',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.011,
    sx: 32, sy: 14, sz: 28,
    rarityTier: 3,
    rewardCategory: 'title',
    familyId: 'fam_c11_urban_cases',
    appearanceSignature: 'wax_dripped_parchment_tallow_candle_brass_cipher_tile',
    biomeTags: ['town_alley', 'tavern_backlane'],
    cultureTags: ['kingdom_morningstar'],
    clueTheme: 'urban_intrigue_undercurrent',
    witnessHintZh: '暗码对应丰饶粮市下周恶意囤麦抬价的时辰。',
    branches: [
      { approachTag: 'decode_foil_hoarding', labelZh: '破译平抑粮价', summaryZh: '解开行话暗码提前联合农商开仓平价放粮，令囤积奸商血本无归。' },
      { approachTag: 'counter_invest_market', labelZh: '顺势抢先收购', summaryZh: '利用密信情报抢先吃进远郊麦货大赚差价，但引来商会侧目。' },
      { approachTag: 'expose_to_chancery', labelZh: '呈报政务官署', summaryZh: '将密卷连同铜译片呈交王室政务署查封涉案粮行，获颁义商勋表。' },
    ],
    tags: ['living_story', 'urban_case', 'cipher_scroll', 'grain_intrigue'],
    sculptFn: sculptWaxdripCipherParchment,
  },
  {
    id: 'c11_sty_forged_tax_copper_seal',
    name: '伪造铜税印',
    nameEn: 'Counterfeit Customs Copper Tax Stamp',
    lore: '木柄紫铜私刻税印旁摆着朱砂印泥匣与试盖税单，印文边角比真品官印多了一道细微刻痕。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.010,
    sx: 30, sy: 16, sz: 28,
    rarityTier: 2,
    rewardCategory: 'title',
    familyId: 'fam_c11_urban_cases',
    appearanceSignature: 'wooden_handle_copper_seal_vermilion_inkpad_test_slip',
    biomeTags: ['harbor_quay', 'market_arcade'],
    cultureTags: ['kingdom_greyharbor_south'],
    clueTheme: 'urban_intrigue_undercurrent',
    witnessHintZh: '试盖税单背面印着港湾某家旧书铺的水印。',
    branches: [
      { approachTag: 'trace_engraver', labelZh: '追查刻字匠人', summaryZh: '借刀工刻痕寻获被迫刻假印的老印匠，助其脱身并捣毁假票窝点。' },
      { approachTag: 'customs_sting', labelZh: '配合关署钓鱼', summaryZh: '携假印与港口登岸官署设局引诱逃税船东现身，获分罚没赏金。' },
      { approachTag: 'destroy_forged_die', labelZh: '熔毁假印止损', summaryZh: '将紫铜印模直接投炉熔毁并警告涉事书铺掌柜改过自新。' },
    ],
    tags: ['living_story', 'urban_case', 'forged_seal', 'harbor_customs'],
    sculptFn: sculptForgedTaxCopperSeal,
  },
  {
    id: 'c11_sty_cellar_hidden_ledger',
    name: '暗格旧账册',
    nameEn: 'Hollow-Brick Cellar Secret Ledger',
    lore: '掏空红砖暗格内裹着油布小账册，详列酒窖夜半私运免税烈酒的进出暗账与几位管事花名。',
    category: 'prop',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.012,
    sx: 32, sy: 12, sz: 28,
    rarityTier: 2,
    rewardCategory: 'title',
    familyId: 'fam_c11_urban_cases',
    appearanceSignature: 'hollow_terracotta_brick_oilskin_ledger_brass_token',
    biomeTags: ['tavern_backlane', 'cellar_vault'],
    cultureTags: ['commonwealth_copperanvil'],
    clueTheme: 'urban_intrigue_undercurrent',
    witnessHintZh: '账册夹着一枚石穹麦酒厅后厨专用铜筹。',
    branches: [
      { approachTag: 'audit_with_innkeeper', labelZh: '交大掌柜整顿', summaryZh: '私下交予蒙在鼓里的酒馆东家清理内鬼，终身获享酒馆贵宾佳酿。' },
      { approachTag: 'leverage_smugglers', labelZh: '收编地下商路', summaryZh: '凭暗账拿捏私酒管事为你打探地下黑市稀有矿材消息。' },
      { approachTag: 'guild_tax_arbitration', labelZh: '交酿酒行会审', summaryZh: '移交山国酿酒行会公开补税罚处，提升行会声望与工坊配额。' },
    ],
    tags: ['living_story', 'urban_case', 'hidden_ledger', 'cellar_brick'],
    sculptFn: sculptCellarHiddenLedger,
  },
  {
    id: 'c11_sty_snapped_bolt_lockpick_set',
    name: '断栓撬锁钩',
    nameEn: 'Snapped Door-Bolt and Leather Pick Roll',
    lore: '摊开的软皮工具卷内插着三根精钢探针，旁落半截新鲜崩断的铁门栓，显然窃贼仓皇间失手弃物。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.011,
    sx: 32, sy: 10, sz: 26,
    rarityTier: 2,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_urban_cases',
    appearanceSignature: 'leather_tool_wrap_three_steel_picks_snapped_iron_bolt',
    biomeTags: ['town_alley', 'artisan_row'],
    cultureTags: ['commonwealth_copperanvil'],
    clueTheme: 'urban_intrigue_undercurrent',
    witnessHintZh: '精钢探针尾部打着机巧锁匠学徒的试作钢印。',
    branches: [
      { approachTag: 'confront_apprentice', labelZh: '寻学徒问隐情', summaryZh: '查出锁匠学徒实为偷回被恶霸强夺的师父遗稿，助其讨回公道。' },
      { approachTag: 'upgrade_shop_locks', labelZh: '改良街坊门锁', summaryZh: '研究断栓弱点为整条工匠街加固防撬铜锁，赢取商户联名谢礼。' },
      { approachTag: 'nightwatch_evidence', labelZh: '送巡夜亭立案', summaryZh: '将撬锁工具卷交予巡夜更夫比对惯犯档案，换取治安悬赏。' },
    ],
    tags: ['living_story', 'urban_case', 'lockpick_roll', 'snapped_bolt'],
    sculptFn: sculptSnappedBoltLockpickSet,
  },
  {
    id: 'c11_sty_apothecary_misdosed_vial',
    name: '误配残药瓶',
    nameEn: 'Spilled Violet-Residue Apothecary Vial',
    lore: '倾倒的青透药瓶流出微泛紫光的苦艾残液，破损药签上的剂量被人用墨迹悄悄改大了一倍。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.010,
    sx: 30, sy: 12, sz: 28,
    rarityTier: 3,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_urban_cases',
    appearanceSignature: 'tipped_seaglass_vial_glowing_violet_spill_altered_label',
    biomeTags: ['botanical_garden', 'town_alley'],
    cultureTags: ['neutral_mistfen_apothecary_coven'],
    clueTheme: 'urban_intrigue_undercurrent',
    witnessHintZh: '改字墨水混有樟木香，与药铺账房所用一致。',
    branches: [
      { approachTag: 'alchemy_antidote_brew', labelZh: '化验配制解药', summaryZh: '当场分析残液成分抢先炼出清毒汤剂救治病患，名扬药师行会。' },
      { approachTag: 'clear_framed_healer', labelZh: '揪出改方黑手', summaryZh: '查明系同行收买账房栽赃老药师，当众洗刷冤屈保住百年药铺。' },
      { approachTag: 'seal_toxic_batch', labelZh: '封存同批药剂', summaryZh: '联合医官紧急召回同批次汤药销毁，避免城中再起误服风波。' },
    ],
    tags: ['living_story', 'urban_case', 'apothecary_vial', 'alchemy_clue'],
    sculptFn: sculptApothecaryMisdosedVial,
  },
  {
    id: 'c11_sty_pawnshop_redeem_tally',
    name: '当铺赎票牌',
    nameEn: 'Notched Walnut Pawnshop Redeem Tally',
    lore: '刻着三道契齿的胡桃木赎当牌系着红绳，离死当期限仅剩一日，所当之物竟是守城老卒的祖传佩剑。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.010,
    sx: 30, sy: 10, sz: 28,
    rarityTier: 1,
    rewardCategory: 'title',
    familyId: 'fam_c11_urban_cases',
    appearanceSignature: 'notched_walnut_tally_red_cord_brass_broker_coin',
    biomeTags: ['market_arcade', 'town_street'],
    cultureTags: ['kingdom_morningstar'],
    clueTheme: 'urban_intrigue_undercurrent',
    witnessHintZh: '当铺掌柜正盘算明日一过便高价转卖佩剑。',
    branches: [
      { approachTag: 'redeem_before_expiry', labelZh: '赶期垫资赎剑', summaryZh: '赶在日落前替筹药救孙的老卒赎回佩剑，老卒倾囊传授守城剑诀。' },
      { approachTag: 'negotiate_grace_days', labelZh: '说服掌柜宽限', summaryZh: '凭行会声望说动当铺掌柜免息展期半月，促成邻里一段佳话。' },
      { approachTag: 'expose_usury_clause', labelZh: '查核违规高息', summaryZh: '抓出赎票暗藏的重利违规算法迫使当铺平价退还典当物。' },
    ],
    tags: ['living_story', 'urban_case', 'pawn_tally', 'heirloom_sword'],
    sculptFn: sculptPawnshopRedeemTally,
  },
  {
    id: 'c11_sty_altered_red_land_deed',
    name: '涂改红地契',
    nameEn: 'Scraped-Ink Vermilion Estate Deed',
    lore: '朱红边框官印地契上压着黄铜方框放大镜，界桩丈量数字有刀尖轻刮重描的痕迹，涉及巷尾水井归属。',
    category: 'relic',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.011,
    sx: 32, sy: 10, sz: 28,
    rarityTier: 3,
    rewardCategory: 'title',
    familyId: 'fam_c11_urban_cases',
    appearanceSignature: 'vermilion_bordered_deed_scraped_ink_brass_reading_lens',
    biomeTags: ['town_square', 'residential_alley'],
    cultureTags: ['kingdom_morningstar'],
    clueTheme: 'urban_intrigue_undercurrent',
    witnessHintZh: '刮痕底下隐约透出公用汲水井原属全巷共有。',
    branches: [
      { approachTag: 'chancery_archive_match', labelZh: '调阅官署底档', summaryZh: '赴地契登记署核对存根揭穿豪绅侵占公井企图，令水井重归街坊。' },
      { approachTag: 'alchemy_ink_restore', labelZh: '显影还原旧字', summaryZh: '用草木显影液令原字复现，豪绅理亏之下出资为全巷重修石井栏。' },
      { approachTag: 'mediate_shared_easement', labelZh: '拟定共用水约', summaryZh: '召集两院住户重立共汲维护契约，平息旷日持久的邻里争端。' },
    ],
    tags: ['living_story', 'urban_case', 'land_deed', 'well_dispute'],
    sculptFn: sculptAlteredRedLandDeed,
  },
  {
    id: 'c11_sty_nightwatch_lost_whistle',
    name: '遗落巡夜哨',
    nameEn: 'Dented Brass Nightwatch Patrol Whistle',
    lore: '压瘪半边的黄铜巡夜哨拖着断银链落在暗巷水洼旁，一侧散落摔碎的牛角风灯片与陌生皮靴印。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.010,
    sx: 30, sy: 10, sz: 28,
    rarityTier: 2,
    rewardCategory: 'title',
    familyId: 'fam_c11_urban_cases',
    appearanceSignature: 'dented_brass_whistle_broken_silver_chain_lantern_shard',
    biomeTags: ['town_alley', 'nightwatch_post'],
    cultureTags: ['marches_ironthorn'],
    clueTheme: 'urban_intrigue_undercurrent',
    witnessHintZh: '靴印步幅沉重且沾有铁匠铺煤渣，往北巷去了。',
    branches: [
      { approachTag: 'track_bootprints', labelZh: '循靴印追北巷', summaryZh: '连夜追踪煤渣足迹至废弃货仓，救出因撞破盗案被绑的老更夫。' },
      { approachTag: 'sound_whistle_rally', labelZh: '吹哨召集巡卫', summaryZh: '吹响急促铜哨引来附近巡逻队封锁街区，合围潜逃歹徒。' },
      { approachTag: 'inquire_coal_merchant', labelZh: '走访煤渣货栈', summaryZh: '白日暗访北巷煤栈查清外来搬运工底细，顺藤摸瓜智破团伙。' },
    ],
    tags: ['living_story', 'urban_case', 'patrol_whistle', 'nightwatch'],
    sculptFn: sculptNightwatchLostWhistle,
  },
];

export const JOURNEY_AND_URBAN_CLUE_ENTRIES = Object.freeze(
  JOURNEY_AND_URBAN_SPECS.map((spec) => upgradeStoryCluePart1Entry(createLivingStoryClueDescriptor(spec)))
);
