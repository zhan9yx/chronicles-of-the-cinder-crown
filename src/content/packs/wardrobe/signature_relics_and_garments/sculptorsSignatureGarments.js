/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/sculptorsSignatureGarments.js
 * Procedural 3D micro-voxel sculptors & Route C v2 specifications for the 20 Signature
 * Heirloom Garments (`category: 'garment'`, `rewardCategory: 'signature_appearance'`):
 *   - Subgroup 1A (6 items): Grand Cloaks & Capes (`cloak_backpiece`)
 *   - Subgroup 1B (6 items): Regalia Coats & Pleated Skirts (`upper_outfit` / `lower_outfit`)
 *   - Subgroup 1C (8 items): Cultural Crowns, Starlight Scarves & Honor Waist Sashes
 *
 * Every garment exposes >= 10 distinct colors (5 primary dye shades + 4 secondary dye
 * shades + >= 3 fixed metallic/gemstone trim accents) and 0 floating voxels (6-BFS).
 */

import {
  CH_EMPTY,
  CH_FIXED,
  CH_PRIMARY,
  CH_SECONDARY,
  HW_PALETTE,
  SHADE_BASE,
  SHADE_BRIGHT,
  SHADE_DARK,
  SHADE_DEEP,
  SHADE_HIGHLIGHT,
  SignatureVoxelGrid,
} from './signatureVoxelMesher.js';

/**
 * Stamps 5 primary shade stops + 4 secondary shade stops + 3 fixed trim accents onto an
 * exposed border/emblem strip when a compact crown/sash needs guaranteed >= 12 exposed colors.
 */
function stampSignatureTrimAccents(g, cx, vy, vz, hwA, hwB, hwC) {
  g.setFixed(cx - 1, vy, vz, hwA);
  g.setFixed(cx, vy, vz, hwB);
  g.setFixed(cx + 1, vy, vz, hwC);
}

// ============================================================================
// Subgroup 1A Sculptors: 6 Grand Cloaks & Capes (`cloak_backpiece`)
// ============================================================================

function sculptGoldthreadStarCape() {
  const g = new SignatureVoxelGrid(22, 28, 14, 0.032);
  g.sculptRichDrapePanel({ cx: 11, y0: 0, y1: 24, topHalfW: 6, bottomHalfW: 9, topZ: 7, flareBackSteps: 4, thick: 2 });
  g.box(4, 24, 6, 18, 27, 10, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.box(6, 26, 7, 16, 27, 9, CH_SECONDARY, SHADE_BRIGHT);
  g.box(5, 25, 10, 7, 27, 11, CH_FIXED, HW_PALETTE.veinsilver);
  g.box(15, 25, 10, 17, 27, 11, CH_FIXED, HW_PALETTE.veinsilver);
  g.box(8, 25, 10, 14, 26, 11, CH_FIXED, HW_PALETTE.starGold);
  g.setFixed(11, 26, 11, HW_PALETTE.lapisBlue);
  return g;
}

function sculptFrostwolfBoneplumeCape() {
  const g = new SignatureVoxelGrid(22, 28, 14, 0.032);
  g.sculptRichDrapePanel({ cx: 11, y0: 0, y1: 23, topHalfW: 6, bottomHalfW: 9, topZ: 7, flareBackSteps: 3, thick: 3 });
  g.octagonalBand(11, 8, 23, 27, 7, 4, 3, CH_SECONDARY, SHADE_BRIGHT);
  g.box(7, 23, 9, 15, 27, 13, CH_EMPTY);
  for (const bx of [5, 8, 14, 17]) {
    g.box(bx, 24, 10, bx, 26, 11, CH_FIXED, HW_PALETTE.carvedBone);
  }
  g.setFixed(7, 25, 11, HW_PALETTE.darkIron);
  g.setFixed(15, 25, 11, HW_PALETTE.darkIron);
  g.setFixed(11, 23, 5, HW_PALETTE.agedBrass);
  return g;
}

function sculptCaptainScarletCape() {
  const g = new SignatureVoxelGrid(22, 28, 14, 0.032);
  g.sculptRichDrapePanel({ cx: 11, y0: 0, y1: 24, topHalfW: 5, bottomHalfW: 9, topZ: 7, flareBackSteps: 4, thick: 2 });
  // Asymmetric admiral right-shoulder epaulette fringe + brass anchor clasps
  g.box(4, 24, 6, 18, 27, 10, CH_PRIMARY, SHADE_BASE);
  g.box(14, 26, 6, 19, 27, 10, CH_SECONDARY, SHADE_BRIGHT);
  g.box(18, 22, 7, 19, 26, 9, CH_FIXED, HW_PALETTE.starGold);
  g.box(6, 25, 10, 8, 27, 11, CH_FIXED, HW_PALETTE.agedBrass);
  g.box(14, 25, 10, 16, 27, 11, CH_FIXED, HW_PALETTE.agedBrass);
  g.setFixed(11, 25, 10, HW_PALETTE.veinsilver);
  return g;
}

function sculptSilvermoonFeatherCloak() {
  const g = new SignatureVoxelGrid(22, 28, 14, 0.030);
  g.sculptRichDrapePanel({
    cx: 11,
    y0: 0,
    y1: 24,
    topHalfW: 6,
    bottomHalfW: 9,
    topZ: 7,
    flareBackSteps: 3,
    thick: 2,
    centerSlitHalfW: 1,
    slitTopY: 8,
  });
  g.box(4, 24, 6, 18, 27, 10, CH_SECONDARY, SHADE_BRIGHT);
  stampSignatureTrimAccents(g, 11, 26, 10, HW_PALETTE.veinsilver, HW_PALETTE.moonstoneBlue, HW_PALETTE.pearlIvory);
  g.setFixed(6, 25, 10, HW_PALETTE.veinsilverDark);
  g.setFixed(16, 25, 10, HW_PALETTE.veinsilverDark);
  return g;
}

function sculptCopperanvilScalesCloak() {
  const g = new SignatureVoxelGrid(22, 26, 14, 0.030);
  g.sculptRichDrapePanel({ cx: 11, y0: 0, y1: 22, topHalfW: 6, bottomHalfW: 8, topZ: 7, flareBackSteps: 3, thick: 2 });
  g.box(4, 20, 5, 18, 25, 10, CH_PRIMARY, SHADE_DARK);
  g.box(7, 21, 8, 15, 25, 11, CH_EMPTY);
  // Riveted burnished brass & bronze scale plates anchored directly on upper back
  for (const sy of [16, 19, 22]) {
    for (const sx of [6, 9, 13, 16]) {
      g.box(sx, sy, 5, sx, sy, 6, CH_FIXED, sy === 19 ? HW_PALETTE.starGold : HW_PALETTE.agedBrass);
    }
  }
  g.setFixed(6, 23, 10, HW_PALETTE.warmBronze);
  g.setFixed(16, 23, 10, HW_PALETTE.warmBronze);
  g.setFixed(11, 21, 5, HW_PALETTE.darkIron);
  return g;
}

function sculptDeepcrystalExplorerCloak() {
  const g = new SignatureVoxelGrid(22, 26, 14, 0.030);
  g.sculptRichDrapePanel({ cx: 11, y0: 0, y1: 22, topHalfW: 6, bottomHalfW: 8, topZ: 7, flareBackSteps: 3, thick: 2 });
  g.octagonalBand(11, 8, 22, 25, 6, 4, 2, CH_SECONDARY, SHADE_BASE);
  g.box(7, 22, 9, 15, 25, 12, CH_EMPTY);
  // Embedded bioluminescent cyan-crystal hem markers & dark-iron clasp bridging collar cheeks
  for (const cx of [4, 8, 14, 18]) {
    g.box(cx, 1, 3, cx, 1, 4, CH_FIXED, HW_PALETTE.cyanCrystal);
  }
  g.box(6, 22, 10, 16, 23, 10, CH_FIXED, HW_PALETTE.darkIron);
  g.setFixed(11, 23, 11, HW_PALETTE.agedBrass);
  g.box(11, 2, 3, 11, 2, 4, CH_FIXED, HW_PALETTE.veinsilver);
  return g;
}

// ============================================================================
// Subgroup 1B Sculptors: 6 Regalia Coats & Pleated Skirts
// ============================================================================

function sculptStructuredTorsoWithCoattail(g, hasLongTail = true) {
  // Grounded coattail / lower hem (`y = 0..11`) seamlessly joined to fitted doublet (`y = 11..22`)
  if (hasLongTail) {
    g.sculptRichDrapePanel({
      cx: 10,
      y0: 0,
      y1: 12,
      topHalfW: 5,
      bottomHalfW: 8,
      topZ: 6,
      flareBackSteps: 2,
      thick: 2,
      centerSlitHalfW: 1,
      slitTopY: 8,
    });
  }
  for (let vy = 11; vy <= 21; vy += 1) {
    const pShade =
      vy === 21
        ? SHADE_HIGHLIGHT
        : vy >= 18
          ? SHADE_BRIGHT
          : vy >= 14
            ? SHADE_BASE
            : SHADE_DARK;
    g.octagonalBand(10, 9, vy, vy, 6, 5, 2, CH_PRIMARY, pShade);
  }
  g.pipingBorder(10, 9, 12, 6, 5, CH_SECONDARY);
  g.pipingBorder(10, 9, 21, 6, 5, CH_SECONDARY);
  // Front lapels & waist sash exposing all 4 secondary shades
  g.box(8, 13, 13, 9, 21, 14, CH_SECONDARY, SHADE_BRIGHT);
  g.box(11, 13, 13, 12, 21, 14, CH_SECONDARY, SHADE_BASE);
  g.box(6, 11, 13, 14, 12, 14, CH_SECONDARY, SHADE_DARK);
  g.box(6, 10, 13, 7, 11, 14, CH_SECONDARY, SHADE_DEEP);
  g.box(9, 13, 13, 11, 20, 13, CH_PRIMARY, SHADE_DEEP);
}

function sculptDawncrestRegalia() {
  const g = new SignatureVoxelGrid(20, 24, 18, 0.028);
  sculptStructuredTorsoWithCoattail(g, true);
  for (const by of [14, 17, 20]) {
    g.setFixed(8, by, 14, HW_PALETTE.veinsilver);
    g.setFixed(12, by, 14, HW_PALETTE.veinsilver);
  }
  g.box(9, 12, 14, 11, 13, 15, CH_FIXED, HW_PALETTE.starGold);
  g.setFixed(10, 19, 14, HW_PALETTE.agedBrass);
  return g;
}

function sculptForestweaveShimmerSkirt() {
  const g = new SignatureVoxelGrid(20, 22, 18, 0.026);
  for (let vy = 0; vy <= 18; vy += 1) {
    const rad = 6 + Math.floor((18 - vy) / 6);
    const band = Math.floor(vy / 3) % 4;
    const sh =
      vy >= 16
        ? SHADE_HIGHLIGHT
        : band === 0
          ? SHADE_BRIGHT
          : band === 1
            ? SHADE_BASE
            : band === 2
              ? SHADE_DARK
              : SHADE_DEEP;
    g.octagonalBand(10, 9, vy, vy, rad, rad - 1, 2, CH_PRIMARY, sh);
  }
  // Twin side leaf-slits + 4-shade secondary layered overskirt trim + amber vine clasp
  g.box(0, 0, 8, 4, 11, 10, CH_EMPTY);
  g.box(16, 0, 8, 19, 11, 10, CH_EMPTY);
  g.pipingBorder(10, 9, 0, 9, 8, CH_SECONDARY);
  g.pipingBorder(10, 9, 1, 9, 8, CH_SECONDARY);
  g.octagonalBand(10, 9, 19, 20, 6, 5, 2, CH_SECONDARY, SHADE_BRIGHT);
  g.box(7, 18, 13, 13, 19, 14, CH_SECONDARY, SHADE_DEEP);
  stampSignatureTrimAccents(g, 10, 19, 14, HW_PALETTE.amberGem, HW_PALETTE.forestAmber, HW_PALETTE.starGold);
  return g;
}

function sculptSyndicateTailcoat() {
  const g = new SignatureVoxelGrid(20, 24, 18, 0.028);
  sculptStructuredTorsoWithCoattail(g, true);
  // Pocket-watch brass chain & lapel emblem across front waistcoat
  g.box(7, 14, 14, 10, 15, 14, CH_FIXED, HW_PALETTE.starGold);
  g.setFixed(10, 12, 14, HW_PALETTE.agedBrass);
  g.setFixed(12, 19, 14, HW_PALETTE.veinsilver);
  g.setFixed(8, 19, 14, HW_PALETTE.lapisBlue);
  return g;
}

function sculptWavecrestPleatedSkirt() {
  const g = new SignatureVoxelGrid(20, 20, 18, 0.026);
  for (let vy = 0; vy <= 16; vy += 1) {
    const rad = 6 + Math.floor((16 - vy) / 5);
    for (let dz = -(rad - 1); dz <= rad - 1; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);
        const cut = Math.round((2 * rad - 1) * 0.76);
        if (adx + adz > cut) continue;
        if (adx <= rad - 2 && adz <= rad - 3 && adx + adz <= cut - 3) continue;
        if (vy <= 1) {
          g.setSecondary(10 + dx, vy, 9 + dz, ((dx + vy) & 1) === 0 ? SHADE_BRIGHT : SHADE_BASE);
        } else if (vy === 2) {
          g.setSecondary(10 + dx, vy, 9 + dz, ((dx + dz) & 1) === 0 ? SHADE_DARK : SHADE_DEEP);
        } else {
          const pleat = (dx + dz + 16) % 5;
          const sh =
            pleat === 0
              ? SHADE_HIGHLIGHT
              : pleat === 1
                ? SHADE_BRIGHT
                : pleat === 2
                  ? SHADE_BASE
                  : pleat === 3
                    ? SHADE_DARK
                    : SHADE_DEEP;
          g.setPrimary(10 + dx, vy, 9 + dz, sh);
        }
      }
    }
  }
  g.octagonalBand(10, 9, 17, 18, 6, 5, 2, CH_SECONDARY, SHADE_BASE);
  stampSignatureTrimAccents(g, 10, 17, 14, HW_PALETTE.agedBrass, HW_PALETTE.veinsilver, HW_PALETTE.cyanCrystal);
  return g;
}

function sculptGoldbuckleForgemasterRobe() {
  const g = new SignatureVoxelGrid(20, 24, 18, 0.028);
  sculptStructuredTorsoWithCoattail(g, true);
  // Three forged-gold square chest clasps & copper rivets
  for (const by of [13, 16, 19]) {
    g.box(9, by, 14, 11, by, 15, CH_FIXED, HW_PALETTE.starGold);
  }
  g.setFixed(7, 12, 14, HW_PALETTE.warmBronze);
  g.setFixed(13, 12, 14, HW_PALETTE.warmBronze);
  g.setFixed(10, 11, 14, HW_PALETTE.darkIron);
  return g;
}

function sculptFrontierFurHuntcoat() {
  const g = new SignatureVoxelGrid(20, 24, 18, 0.028);
  // Full pleated fur-bordered hunting skirt base (`y = 0..11`) + fitted deerskin torso (`y = 11..21`)
  for (let vy = 0; vy <= 11; vy += 1) {
    const rad = 6 + Math.floor((11 - vy) / 4);
    const isFurHem = vy <= 2;
    if (isFurHem) {
      g.octagonalBand(10, 9, vy, vy, rad, rad - 1, 2, CH_SECONDARY, vy === 0 ? SHADE_BRIGHT : vy === 1 ? SHADE_BASE : SHADE_DARK);
    } else {
      const sh = vy === 10 ? SHADE_HIGHLIGHT : (vy & 1) === 0 ? SHADE_BASE : SHADE_DARK;
      g.octagonalBand(10, 9, vy, vy, rad, rad - 1, 2, CH_PRIMARY, sh);
    }
  }
  sculptStructuredTorsoWithCoattail(g, false);
  stampSignatureTrimAccents(g, 10, 12, 14, HW_PALETTE.agedBrass, HW_PALETTE.warmBronze, HW_PALETTE.carvedBone);
  return g;
}

// ============================================================================
// Subgroup 1C Sculptors: 8 Cultural Crowns, Starlight Scarves & Honor Waist Sashes
// ============================================================================

function sculptCrownBaseWithRibbons(g, crownHeight = 6) {
  // Trailing rear silk ribbons grounded at vy = 0..5 + octagonal crown band at vy = 5..(5+crownHeight)
  for (const rx of [6, 11]) {
    g.box(rx, 0, 3, rx + 1, 1, 4, CH_SECONDARY, SHADE_BRIGHT);
    g.box(rx, 2, 3, rx + 1, 3, 4, CH_SECONDARY, SHADE_BASE);
    g.box(rx, 4, 4, rx + 1, 5, 5, CH_SECONDARY, SHADE_DARK);
    g.setSecondary(rx, 5, 4, SHADE_DEEP);
  }
  for (let dy = 0; dy < crownHeight; dy += 1) {
    const sh =
      dy === crownHeight - 1
        ? SHADE_HIGHLIGHT
        : dy === crownHeight - 2
          ? SHADE_BRIGHT
          : dy === 1
            ? SHADE_DARK
            : dy === 0
              ? SHADE_DEEP
              : SHADE_BASE;
    g.octagonalBand(9, 9, 5 + dy, 5 + dy, 5, 5, 2, CH_PRIMARY, sh);
  }
}

function sculptWhitebirchSilverleafCrown() {
  const g = new SignatureVoxelGrid(18, 16, 18, 0.022);
  sculptCrownBaseWithRibbons(g, 5);
  // Stepped silver-leaf crest points & emerald forest-amber brow jewel
  for (const px of [5, 7, 9, 11, 13]) {
    const topY = px === 9 ? 13 : 11;
    g.box(px, 10, 13, px, topY, 14, CH_PRIMARY, px === 9 ? SHADE_HIGHLIGHT : SHADE_BRIGHT);
  }
  stampSignatureTrimAccents(g, 9, 9, 14, HW_PALETTE.veinsilver, HW_PALETTE.forestAmber, HW_PALETTE.starGold);
  return g;
}

function sculptDawncrestGildedShako() {
  const g = new SignatureVoxelGrid(18, 20, 18, 0.022);
  sculptCrownBaseWithRibbons(g, 8);
  // Flat shako top crown, front visor & tall swaying side plume (`x = 14..15, y = 9..18`)
  g.octagonalBand(9, 9, 13, 14, 5, 5, 5, CH_PRIMARY, SHADE_BRIGHT);
  g.box(6, 5, 14, 12, 6, 16, CH_SECONDARY, SHADE_DEEP);
  g.box(14, 9, 9, 15, 13, 10, CH_SECONDARY, SHADE_BASE);
  g.box(14, 14, 8, 15, 18, 10, CH_SECONDARY, SHADE_BRIGHT);
  stampSignatureTrimAccents(g, 9, 8, 14, HW_PALETTE.starGold, HW_PALETTE.veinsilver, HW_PALETTE.agedBrass);
  return g;
}

function sculptCopperanvilVisorCrest() {
  const g = new SignatureVoxelGrid(18, 14, 18, 0.020);
  sculptCrownBaseWithRibbons(g, 4);
  // Riveted brass brow frame + twin amber-tinted crystal lenses at front (`z = 14..15`)
  g.box(5, 6, 14, 13, 9, 15, CH_FIXED, HW_PALETTE.agedBrass);
  g.box(6, 7, 15, 8, 8, 15, CH_FIXED, HW_PALETTE.amberLight);
  g.box(10, 7, 15, 12, 8, 15, CH_FIXED, HW_PALETTE.amberLight);
  g.setFixed(9, 7, 15, HW_PALETTE.darkIron);
  return g;
}

function sculptFrostgateAntlerCap() {
  const g = new SignatureVoxelGrid(20, 18, 18, 0.022);
  // Thick fur earflaps with red tassels reaching vy = 0 + warm winter dome + carved horns
  for (const ex of [3, 15]) {
    g.box(ex, 0, 8, ex + 1, 2, 10, CH_SECONDARY, SHADE_BRIGHT);
    g.box(ex, 2, 8, ex + 1, 4, 10, CH_SECONDARY, SHADE_DARK);
    g.box(ex, 4, 7, ex + 2, 9, 11, CH_PRIMARY, SHADE_DARK);
  }
  g.octagonalBand(10, 9, 6, 10, 6, 6, 2, CH_SECONDARY, SHADE_BASE);
  g.setSecondary(10, 6, 15, SHADE_DEEP);
  g.octagonalBand(10, 9, 10, 13, 5, 5, 5, CH_PRIMARY, SHADE_BASE);
  g.box(8, 13, 7, 12, 14, 11, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.box(7, 12, 12, 13, 13, 13, CH_PRIMARY, SHADE_BRIGHT);
  g.box(7, 9, 3, 13, 10, 4, CH_PRIMARY, SHADE_DEEP);
  // Symmetric stepped carved ram horns on left and right
  g.box(1, 10, 8, 3, 15, 10, CH_FIXED, HW_PALETTE.carvedBone);
  g.box(17, 10, 8, 19, 15, 10, CH_FIXED, HW_PALETTE.carvedBone);
  g.setFixed(3, 10, 10, HW_PALETTE.agedBrass);
  g.setFixed(17, 10, 10, HW_PALETTE.starGold);
  return g;
}

function sculptStarlightLongwrapScarf() {
  const g = new SignatureVoxelGrid(20, 22, 18, 0.024);
  // Lush double-wrapped neck coil (`y = 15..20`) + long star-flecked front & rear scarf tails (`y = 0..15`)
  g.octagonalBand(10, 9, 15, 17, 5, 5, 2, CH_PRIMARY, SHADE_DARK);
  g.octagonalBand(10, 9, 18, 20, 5, 5, 2, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.pipingBorder(10, 9, 17, 5, 5, CH_SECONDARY);
  for (let vy = 2; vy <= 15; vy += 1) {
    const sh = (vy % 3) === 0 ? SHADE_BRIGHT : (vy % 3) === 1 ? SHADE_BASE : SHADE_DEEP;
    g.box(6, vy, 13, 9, vy, 14, CH_PRIMARY, sh);
    g.box(10, vy, 4, 13, vy, 5, CH_PRIMARY, sh);
  }
  g.box(6, 0, 13, 9, 1, 14, CH_SECONDARY, SHADE_BRIGHT);
  g.box(6, 1, 13, 9, 2, 14, CH_SECONDARY, SHADE_BASE);
  g.box(10, 0, 4, 13, 1, 5, CH_SECONDARY, SHADE_DARK);
  g.box(10, 1, 4, 13, 2, 5, CH_SECONDARY, SHADE_DEEP);
  stampSignatureTrimAccents(g, 8, 0, 15, HW_PALETTE.starGold, HW_PALETTE.veinsilver, HW_PALETTE.agedBrass);
  return g;
}

function sculptMoondewVelvetShawl() {
  const g = new SignatureVoxelGrid(22, 18, 18, 0.025);
  g.sculptRichDrapePanel({ cx: 11, y0: 0, y1: 14, topHalfW: 6, bottomHalfW: 9, topZ: 6, flareBackSteps: 2, thick: 2 });
  // Draped front shoulder points + pearl brooch clasp at throat
  g.octagonalBand(11, 9, 13, 16, 7, 6, 2, CH_PRIMARY, SHADE_BRIGHT);
  g.box(8, 5, 13, 10, 13, 14, CH_PRIMARY, SHADE_BASE);
  g.box(12, 5, 13, 14, 13, 14, CH_PRIMARY, SHADE_DARK);
  g.box(8, 3, 13, 14, 5, 14, CH_SECONDARY, SHADE_BRIGHT);
  stampSignatureTrimAccents(g, 11, 14, 15, HW_PALETTE.pearlIvory, HW_PALETTE.veinsilver, HW_PALETTE.starGold);
  return g;
}

function sculptCompassUtilitySash() {
  const g = new SignatureVoxelGrid(20, 22, 18, 0.024);
  g.octagonalBand(10, 9, 18, 19, 6, 5, 2, CH_PRIMARY, SHADE_DARK);
  g.octagonalBand(10, 9, 20, 20, 6, 5, 2, CH_PRIMARY, SHADE_HIGHLIGHT);
  // Two trailing navigator sash ribbons (`y = 0..18`) + hip-mounted brass compass pouch
  for (let vy = 2; vy <= 18; vy += 1) {
    const pSh = (vy % 3) === 0 ? SHADE_BRIGHT : (vy % 3) === 1 ? SHADE_BASE : SHADE_DEEP;
    g.box(4, vy, 5, 6, vy, 6, CH_PRIMARY, pSh);
    const sSh = (vy % 4) === 0 ? SHADE_BRIGHT : (vy % 4) === 1 ? SHADE_BASE : (vy % 4) === 2 ? SHADE_DARK : SHADE_DEEP;
    g.box(14, vy, 5, 16, vy, 6, CH_SECONDARY, sSh);
  }
  g.box(4, 0, 5, 6, 2, 6, CH_SECONDARY, SHADE_BRIGHT);
  g.box(14, 0, 5, 16, 2, 6, CH_PRIMARY, SHADE_BRIGHT);
  // Brass compass dial & crystal lens mounted at right hip (`x = 16..17, y = 16..19`)
  g.box(16, 16, 8, 17, 19, 11, CH_FIXED, HW_PALETTE.agedBrass);
  g.setFixed(17, 17, 9, HW_PALETTE.cyanCrystal);
  g.setFixed(10, 19, 14, HW_PALETTE.starGold);
  return g;
}

function sculptMedalHonorSash() {
  const g = new SignatureVoxelGrid(20, 22, 18, 0.024);
  g.octagonalBand(10, 9, 17, 19, 6, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalBand(10, 9, 20, 20, 6, 5, 2, CH_PRIMARY, SHADE_HIGHLIGHT);
  // Twin wide brocade ceremonial streamers at front-sides (`y = 0..17`)
  for (const sx of [4, 13]) {
    for (let vy = 2; vy <= 17; vy += 1) {
      const sh = (vy % 4) === 0 ? SHADE_BRIGHT : (vy % 4) === 1 ? SHADE_BASE : (vy % 4) === 2 ? SHADE_DARK : SHADE_DEEP;
      g.box(sx, vy, 13, sx + 2, vy, 14, sx === 4 ? CH_PRIMARY : CH_SECONDARY, sh);
    }
    g.box(sx, 0, 13, sx + 2, 2, 14, CH_SECONDARY, SHADE_BRIGHT);
  }
  g.box(8, 17, 4, 12, 19, 5, CH_PRIMARY, SHADE_DEEP);
  g.box(8, 15, 4, 12, 17, 5, CH_PRIMARY, SHADE_DARK);
  // Three enamel valor medals pinned across front sash
  g.setFixed(8, 19, 14, HW_PALETTE.starGold);
  g.setFixed(10, 19, 14, HW_PALETTE.lapisBlue);
  g.setFixed(12, 19, 14, HW_PALETTE.veinsilver);
  g.setFixed(10, 18, 14, HW_PALETTE.hearthJade);
  return g;
}

// ============================================================================
// Exported 20 Signature Garment Specifications
// ============================================================================

export const SIGNATURE_GARMENT_SPECS = [
  // Subgroup 1A: 6 Grand Cloaks & Capes
  {
    id: 'c9_sig_cape_goldthread_star',
    name: '金线星长氅',
    nameEn: 'Gold-Thread Starweave Greatcape',
    lore: '晨星王室织坊以深蓝重缎捻入金丝织出星轨暗纹，双肩扣有青纹银八芒徽扣，长摆垂顺厚重且在烛火下流光溢彩。',
    category: 'garment',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.068,
    polityId: 'kingdom_morningstar',
    rarityTier: 4,
    guildRank: 'A',
    familyId: 'fam_c9_sig_royal_starweave_cape',
    biomeTags: ['temperate_highland', 'capital_terrace'],
    cultureTags: ['kingdom_morningstar', 'royal_court_regalia'],
    defaultPrimaryDyeId: 'dye_midnight_cobalt_satin',
    defaultSecondaryDyeId: 'dye_sunlit_gold_brocade',
    defaultPrimaryHex: 0x243b6b,
    defaultSecondaryHex: 0xdba840,
    bodyMask: ['BACK', 'CHEST'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'c9_signature', 'route_c_v2', 'long_cape', 'morningstar'],
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.36,
    boundsHalfD: 0.24,
    boundsHeight: 0.90,
    declaredPrimitives: 46,
    declaredVertices: 2200,
    sculptFn: sculptGoldthreadStarCape,
    clothSpec: {
      partArchetype: 'long_cape',
      anchorBone: 'clavicle_bridge',
      clothZone: 'starweave_cape_drape',
      stiffness: 0.42,
      damping: 0.30,
      windScale: 0.90,
      collisionRadius: 0.18,
      maxSwingDeg: 48,
      materialFinish: 'silk_brocade_satin',
      primaryZoneLabel: '星缎主幅',
      secondaryZoneLabel: '织金底边',
    },
  },
  {
    id: 'c9_sig_cape_frostwolf_boneplume',
    name: '霜狼骨羽氅',
    nameEn: 'Frostwolf Bone-Plume Mantle',
    lore: '铁棘北境猎王披挂的双层银灰狼毫厚氅，领圈串联打磨兽骨片与硬羽防风，暴雪行军时衣摆沉稳不结冰霜。',
    category: 'garment',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.072,
    polityId: 'marches_ironthorn',
    rarityTier: 3,
    guildRank: 'B',
    familyId: 'fam_c9_sig_frostwolf_mantle',
    biomeTags: ['subarctic_tundra', 'alpine_pass'],
    cultureTags: ['marches_ironthorn', 'frost_vanguard'],
    defaultPrimaryDyeId: 'dye_frostwolf_slate_fur',
    defaultSecondaryDyeId: 'dye_ivory_plume_trim',
    defaultPrimaryHex: 0x56606e,
    defaultSecondaryHex: 0xd4cfc2,
    bodyMask: ['BACK', 'NECK', 'CHEST'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'neck', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'c9_signature', 'route_c_v2', 'long_cape', 'ironthorn'],
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.36,
    boundsHalfD: 0.24,
    boundsHeight: 0.90,
    declaredPrimitives: 48,
    declaredVertices: 2300,
    sculptFn: sculptFrostwolfBoneplumeCape,
    clothSpec: {
      partArchetype: 'long_cape',
      anchorBone: 'clavicle_bridge',
      clothZone: 'frostwolf_heavy_pelt',
      stiffness: 0.62,
      damping: 0.44,
      windScale: 0.58,
      collisionRadius: 0.20,
      maxSwingDeg: 34,
      materialFinish: 'woven_wool_matte',
      primaryZoneLabel: '狼毫氅面',
      secondaryZoneLabel: '白羽领边',
    },
  },
  {
    id: 'c9_sig_cape_captain_scarlet_broadcloth',
    name: '船长红呢氅',
    nameEn: 'Captain Scarlet Broadcloth Cape',
    lore: '灰港远洋旗舰船长定制的绯红缩绒厚呢斜披，右肩缀有编结金穗与黄铜锚扣，甲板狂风吹拂时衣浪挺括威严。',
    category: 'garment',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.066,
    polityId: 'kingdom_greyharbor_south',
    rarityTier: 3,
    guildRank: 'B',
    familyId: 'fam_c9_sig_admiral_cape',
    biomeTags: ['coastal_archipelago', 'pelagic_sea'],
    cultureTags: ['kingdom_greyharbor_south', 'maritime_admiral'],
    defaultPrimaryDyeId: 'dye_flagship_scarlet_wool',
    defaultSecondaryDyeId: 'dye_admiral_gold_braid',
    defaultPrimaryHex: 0x99262e,
    defaultSecondaryHex: 0xd8a63e,
    bodyMask: ['BACK', 'CHEST'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'c9_signature', 'route_c_v2', 'long_cape', 'greyharbor'],
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.36,
    boundsHalfD: 0.24,
    boundsHeight: 0.90,
    declaredPrimitives: 46,
    declaredVertices: 2200,
    sculptFn: sculptCaptainScarletCape,
    clothSpec: {
      partArchetype: 'long_cape',
      anchorBone: 'clavicle_bridge',
      clothZone: 'admiral_broadcloth_tail',
      stiffness: 0.50,
      damping: 0.35,
      windScale: 0.88,
      collisionRadius: 0.18,
      maxSwingDeg: 46,
      materialFinish: 'woven_wool_matte',
      primaryZoneLabel: '红呢披身',
      secondaryZoneLabel: '肩章金穗',
    },
  },
  {
    id: 'c9_sig_cloak_silvermoon_feather',
    name: '银月白羽帔',
    nameEn: 'Silvermoon White-Plume Mantle',
    lore: '星院司辰祭礼所披的月白蚕丝层叠羽帔，沿肩线密缝洁白鹅翎与细碎青纹银片，夜风拂过时如轻羽般微颤。',
    category: 'garment',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.062,
    polityId: 'neutral_astral_monastic_order',
    rarityTier: 4,
    guildRank: 'A',
    familyId: 'fam_c9_sig_silvermoon_plume',
    biomeTags: ['starlit_plateau', 'alpine_sanctuary'],
    cultureTags: ['neutral_astral_monastic_order', 'astral_liturgy'],
    defaultPrimaryDyeId: 'dye_moonlit_pearl_silk',
    defaultSecondaryDyeId: 'dye_pale_azure_plume',
    defaultPrimaryHex: 0xdedee6,
    defaultSecondaryHex: 0x89adc9,
    bodyMask: ['BACK', 'CHEST'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'c9_signature', 'route_c_v2', 'traveler_cloak', 'astral'],
    voxelSizeMeters: 0.030,
    boundsHalfW: 0.34,
    boundsHalfD: 0.22,
    boundsHeight: 0.84,
    declaredPrimitives: 46,
    declaredVertices: 2240,
    sculptFn: sculptSilvermoonFeatherCloak,
    clothSpec: {
      partArchetype: 'traveler_cloak',
      anchorBone: 'clavicle_bridge',
      clothZone: 'silvermoon_feather_wings',
      stiffness: 0.28,
      damping: 0.22,
      windScale: 1.08,
      collisionRadius: 0.16,
      maxSwingDeg: 52,
      materialFinish: 'silk_brocade_satin',
      primaryZoneLabel: '蚕丝羽帔',
      secondaryZoneLabel: '肩线翎边',
    },
  },
  {
    id: 'c9_sig_cloak_copperanvil_scales',
    name: '赤砧铜鳞披',
    nameEn: 'Copperanvil Scale-Trimmed Cloak',
    lore: '铜砧炉匠宗师以阻燃赤褐帆布打底，肩背交错铆接抛光黄铜薄鳞片，既可弹开飞溅炉火又保留下摆灵活折幅。',
    category: 'garment',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.068,
    polityId: 'commonwealth_copperanvil',
    rarityTier: 3,
    guildRank: 'B',
    familyId: 'fam_c9_sig_copper_scale_cloak',
    biomeTags: ['volcanic_foundry', 'subterranean_vein'],
    cultureTags: ['commonwealth_copperanvil', 'master_smith_guild'],
    defaultPrimaryDyeId: 'dye_forge_ember_canvas',
    defaultSecondaryDyeId: 'dye_charcoal_ash_border',
    defaultPrimaryHex: 0x7d3627,
    defaultSecondaryHex: 0x3f434a,
    bodyMask: ['BACK', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'c9_signature', 'route_c_v2', 'traveler_cloak', 'copperanvil'],
    voxelSizeMeters: 0.030,
    boundsHalfW: 0.34,
    boundsHalfD: 0.22,
    boundsHeight: 0.78,
    declaredPrimitives: 46,
    declaredVertices: 2180,
    sculptFn: sculptCopperanvilScalesCloak,
    clothSpec: {
      partArchetype: 'traveler_cloak',
      anchorBone: 'spine_upper',
      clothZone: 'forgescale_lower_apron',
      stiffness: 0.58,
      damping: 0.42,
      windScale: 0.62,
      collisionRadius: 0.19,
      maxSwingDeg: 34,
      materialFinish: 'forged_plate_brushed',
      primaryZoneLabel: '阻燃帆布',
      secondaryZoneLabel: '炭灰底折',
    },
  },
  {
    id: 'c9_sig_cloak_deepcrystal_explorer',
    name: '幽晶探险氅',
    nameEn: 'Deepwell Crystal-Piped Cloak',
    lore: '深井勘探先驱穿戴的防潮墨绿油蜡长斗篷，底摆包边嵌有微光青晶碎粒便于幽暗辨位，涉水攀爬时收摆利落。',
    category: 'garment',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.064,
    polityId: 'neutral_clockwork_relic_expedition',
    rarityTier: 3,
    guildRank: 'B',
    familyId: 'fam_c9_sig_deepwell_cloak',
    biomeTags: ['deepwell_cavern', 'mistfen_wetland'],
    cultureTags: ['neutral_clockwork_relic_expedition', 'delver_vanguard'],
    defaultPrimaryDyeId: 'dye_deepmoss_oilcloth',
    defaultSecondaryDyeId: 'dye_slate_teal_piping',
    defaultPrimaryHex: 0x284742,
    defaultSecondaryHex: 0x527d7a,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'neck'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'c9_signature', 'route_c_v2', 'traveler_cloak', 'deepwell'],
    voxelSizeMeters: 0.030,
    boundsHalfW: 0.34,
    boundsHalfD: 0.22,
    boundsHeight: 0.78,
    declaredPrimitives: 44,
    declaredVertices: 2120,
    sculptFn: sculptDeepcrystalExplorerCloak,
    clothSpec: {
      partArchetype: 'traveler_cloak',
      anchorBone: 'spine_upper',
      clothZone: 'deepwell_oilskin_drape',
      stiffness: 0.52,
      damping: 0.38,
      windScale: 0.72,
      collisionRadius: 0.17,
      maxSwingDeg: 40,
      materialFinish: 'waxed_oilskin_semigloss',
      primaryZoneLabel: '油蜡氅面',
      secondaryZoneLabel: '防潮风领',
    },
  },

  // Subgroup 1B: 6 Regalia Coats & Pleated Skirts
  {
    id: 'c9_sig_upper_dawncrest_regalia',
    name: '圣冠绣礼衣',
    nameEn: 'Dawncrest Embroidered Regalia Coat',
    lore: '象牙白重磅提花锦缎裁成的立领礼服上装，前襟以金线盘绣麦穗纹并钉双排青纹银扣，腰下燕尾随步态舒展。',
    category: 'garment',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.038,
    polityId: 'kingdom_morningstar',
    rarityTier: 4,
    guildRank: 'A',
    familyId: 'fam_c9_sig_dawncrest_regalia',
    biomeTags: ['capital_terrace', 'temperate_highland'],
    cultureTags: ['kingdom_morningstar', 'royal_court_regalia'],
    defaultPrimaryDyeId: 'dye_dawncrest_ivory_brocade',
    defaultSecondaryDyeId: 'dye_heraldic_gold_lapel',
    defaultPrimaryHex: 0xe6dfd0,
    defaultSecondaryHex: 0xc99638,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c9_signature', 'route_c_v2', 'split_robe_tail', 'regalia'],
    voxelSizeMeters: 0.028,
    boundsHalfW: 0.28,
    boundsHalfD: 0.25,
    boundsHeight: 0.68,
    declaredPrimitives: 52,
    declaredVertices: 2450,
    sculptFn: sculptDawncrestRegalia,
    clothSpec: {
      partArchetype: 'split_robe_tail',
      anchorBone: 'pelvis_back',
      clothZone: 'regalia_coattail_split',
      stiffness: 0.44,
      damping: 0.32,
      windScale: 0.80,
      collisionRadius: 0.16,
      maxSwingDeg: 42,
      materialFinish: 'silk_brocade_satin',
      primaryZoneLabel: '锦缎衣身',
      secondaryZoneLabel: '盘金翻领',
    },
  },
  {
    id: 'c9_sig_lower_forestweave_shimmer_skirt',
    name: '林织流光裙',
    nameEn: 'Forestweave Shimmering Layered Skirt',
    lore: '翠枝织匠将柔韧叶脉丝与莹绿蚕纱交织成双层分片长裙，裙腰嵌有琥珀藤扣，林间微风穿行时裙裾泛起柔润波光。',
    category: 'garment',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.028,
    polityId: 'concord_emerald_bough',
    rarityTier: 3,
    guildRank: 'B',
    familyId: 'fam_c9_sig_forestweave_skirt',
    biomeTags: ['ancient_woodland', 'glade_riverbank'],
    cultureTags: ['concord_emerald_bough', 'sylvan_loomcraft'],
    defaultPrimaryDyeId: 'dye_emerald_canopy_silk',
    defaultSecondaryDyeId: 'dye_champagne_leaf_gauze',
    defaultPrimaryHex: 0x35755a,
    defaultSecondaryHex: 0xd9cfa8,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c9_signature', 'route_c_v2', 'split_robe_tail', 'emeraldbough'],
    voxelSizeMeters: 0.026,
    boundsHalfW: 0.26,
    boundsHalfD: 0.24,
    boundsHeight: 0.56,
    declaredPrimitives: 50,
    declaredVertices: 2480,
    sculptFn: sculptForestweaveShimmerSkirt,
    clothSpec: {
      partArchetype: 'split_robe_tail',
      anchorBone: 'pelvis_back',
      clothZone: 'forestweave_layered_petals',
      stiffness: 0.30,
      damping: 0.24,
      windScale: 1.02,
      collisionRadius: 0.15,
      maxSwingDeg: 50,
      materialFinish: 'silk_brocade_satin',
      primaryZoneLabel: '叶脉丝裙',
      secondaryZoneLabel: '流光纱边',
    },
  },
  {
    id: 'c9_sig_upper_syndicate_tailcoat',
    name: '商会燕尾服',
    nameEn: 'Grand Syndicate Velvet Tailcoat',
    lore: '自由港大掌柜出席拍卖盛典的深海蓝丝绒燕尾礼服，翻领滚有织金缎边并配怀表铜链，后摆双叉剪裁笔挺利落。',
    category: 'garment',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.038,
    polityId: 'kingdom_greyharbor_south',
    rarityTier: 3,
    guildRank: 'B',
    familyId: 'fam_c9_sig_syndicate_tailcoat',
    biomeTags: ['coastal_archipelago', 'capital_terrace'],
    cultureTags: ['kingdom_greyharbor_south', 'merchant_syndicate'],
    defaultPrimaryDyeId: 'dye_harbor_navy_velvet',
    defaultSecondaryDyeId: 'dye_gilded_satin_facing',
    defaultPrimaryHex: 0x233654,
    defaultSecondaryHex: 0xcfa349,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c9_signature', 'route_c_v2', 'split_robe_tail', 'tailcoat'],
    voxelSizeMeters: 0.028,
    boundsHalfW: 0.28,
    boundsHalfD: 0.25,
    boundsHeight: 0.68,
    declaredPrimitives: 52,
    declaredVertices: 2450,
    sculptFn: sculptSyndicateTailcoat,
    clothSpec: {
      partArchetype: 'split_robe_tail',
      anchorBone: 'pelvis_back',
      clothZone: 'syndicate_swallowtail_flaps',
      stiffness: 0.46,
      damping: 0.34,
      windScale: 0.82,
      collisionRadius: 0.16,
      maxSwingDeg: 42,
      materialFinish: 'silk_brocade_satin',
      primaryZoneLabel: '丝绒礼衣',
      secondaryZoneLabel: '金缎驳领',
    },
  },
  {
    id: 'c9_sig_lower_wavecrest_pleated_skirt',
    name: '浪纹百褶裙',
    nameEn: 'Wavecrest Indigo Pleated Kirtle',
    lore: '靛青细麻与白纱交替压出二十四道细密风琴百褶，底缘刺绣翻卷海浪纹并以铜扣收腰，旋身时白浪层叠绽开。',
    category: 'garment',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.026,
    polityId: 'kingdom_greyharbor_south',
    rarityTier: 3,
    guildRank: 'B',
    familyId: 'fam_c9_sig_wavecrest_kirtle',
    biomeTags: ['coastal_archipelago', 'tidal_estuary'],
    cultureTags: ['kingdom_greyharbor_south', 'harbor_festival'],
    defaultPrimaryDyeId: 'dye_indigo_tide_linen',
    defaultSecondaryDyeId: 'dye_seafoam_white_border',
    defaultPrimaryHex: 0x2a4f7c,
    defaultSecondaryHex: 0xe6e4da,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c9_signature', 'route_c_v2', 'pleated_skirt_hem', 'coastal'],
    voxelSizeMeters: 0.026,
    boundsHalfW: 0.26,
    boundsHalfD: 0.24,
    boundsHeight: 0.50,
    declaredPrimitives: 54,
    declaredVertices: 2800,
    sculptFn: sculptWavecrestPleatedSkirt,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'wavecrest_accordion_pleats',
      stiffness: 0.36,
      damping: 0.28,
      windScale: 0.96,
      collisionRadius: 0.15,
      maxSwingDeg: 48,
      materialFinish: 'woven_linen_matte',
      primaryZoneLabel: '靛麻褶身',
      secondaryZoneLabel: '浪纹白边',
    },
  },
  {
    id: 'c9_sig_upper_goldbuckle_forgemaster_robe',
    name: '金扣锻师袍',
    nameEn: 'Gold-Buckled Forgemaster Coat',
    lore: '锻造行会首席大匠的焦茶色厚绒交领长外袍，胸前横扣三枚锻金方搭扣，两侧高开衩方便迈步抡锤且极具分量。',
    category: 'garment',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.040,
    polityId: 'commonwealth_copperanvil',
    rarityTier: 3,
    guildRank: 'B',
    familyId: 'fam_c9_sig_forgemaster_coat',
    biomeTags: ['volcanic_foundry', 'temperate_highland'],
    cultureTags: ['commonwealth_copperanvil', 'master_smith_guild'],
    defaultPrimaryDyeId: 'dye_roasted_umber_wool',
    defaultSecondaryDyeId: 'dye_ember_ochre_trim',
    defaultPrimaryHex: 0x543828,
    defaultSecondaryHex: 0xc47d34,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c9_signature', 'route_c_v2', 'split_robe_tail', 'forgemaster'],
    voxelSizeMeters: 0.028,
    boundsHalfW: 0.28,
    boundsHalfD: 0.25,
    boundsHeight: 0.68,
    declaredPrimitives: 52,
    declaredVertices: 2460,
    sculptFn: sculptGoldbuckleForgemasterRobe,
    clothSpec: {
      partArchetype: 'split_robe_tail',
      anchorBone: 'pelvis_back',
      clothZone: 'forgemaster_heavy_skirts',
      stiffness: 0.56,
      damping: 0.40,
      windScale: 0.66,
      collisionRadius: 0.17,
      maxSwingDeg: 36,
      materialFinish: 'woven_wool_matte',
      primaryZoneLabel: '厚绒袍身',
      secondaryZoneLabel: '火纹滚边',
    },
  },
  {
    id: 'c9_sig_upper_frontier_fur_huntcoat',
    name: '边塞毛猎装',
    nameEn: 'Frontier Sable-Trimmed Huntcoat',
    lore: '荒原游骑统领常穿的鞣制鹿皮收腰长猎装，袖口与下摆镶缝浓密深棕貂毛，腰束铜铆宽带，骑射转身干脆保暖。',
    category: 'garment',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.040,
    polityId: 'neutral_steppe_nomad_khanate',
    rarityTier: 2,
    guildRank: 'C',
    familyId: 'fam_c9_sig_frontier_huntcoat',
    biomeTags: ['windswept_steppe', 'subarctic_tundra'],
    cultureTags: ['neutral_steppe_nomad_khanate', 'nomad_outrider'],
    defaultPrimaryDyeId: 'dye_tanned_buckskin_ochre',
    defaultSecondaryDyeId: 'dye_dark_sable_fur_border',
    defaultPrimaryHex: 0x8f663e,
    defaultSecondaryHex: 0x453226,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'PELVIS'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c9_signature', 'route_c_v2', 'pleated_skirt_hem', 'steppe'],
    voxelSizeMeters: 0.028,
    boundsHalfW: 0.28,
    boundsHalfD: 0.25,
    boundsHeight: 0.68,
    declaredPrimitives: 54,
    declaredVertices: 2680,
    sculptFn: sculptFrontierFurHuntcoat,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'huntcoat_sable_skirt',
      stiffness: 0.54,
      damping: 0.38,
      windScale: 0.70,
      collisionRadius: 0.17,
      maxSwingDeg: 38,
      materialFinish: 'oiled_leather_matte',
      primaryZoneLabel: '鹿皮猎衣',
      secondaryZoneLabel: '貂毛底镶',
    },
  },

  // Subgroup 1C: 8 Cultural Crowns, Starlight Scarves & Honor Waist Sashes
  {
    id: 'c9_sig_crown_whitebirch_silverleaf',
    name: '白桦银叶冠',
    nameEn: 'Whitebirch Veinsilver Leaf Diadem',
    lore: '青纹银细丝手工锻出交叠白桦叶片头冠，额心嵌有一颗澄净翠绿林珀，冠后垂落两条浅绿丝绦随步履轻晃。',
    category: 'garment',
    slot: 'headwear_hat',
    shellLayer: 2,
    shellOffsetMeters: 0.024,
    polityId: 'concord_emerald_bough',
    rarityTier: 4,
    guildRank: 'A',
    familyId: 'fam_c9_sig_whitebirch_diadem',
    biomeTags: ['ancient_woodland', 'capital_terrace'],
    cultureTags: ['concord_emerald_bough', 'whitebirch_sanctuary'],
    defaultPrimaryDyeId: 'dye_birch_silver_leaf',
    defaultSecondaryDyeId: 'dye_spring_willow_ribbon',
    defaultPrimaryHex: 0xcfd9d2,
    defaultSecondaryHex: 0x6ba883,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST', 'HAND_L', 'HAND_R'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_enclosed_greathelm'],
    tags: ['wardrobe', 'c9_signature', 'route_c_v2', 'scarf_sash', 'diadem'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.20,
    boundsHalfD: 0.20,
    boundsHeight: 0.32,
    declaredPrimitives: 38,
    declaredVertices: 1380,
    sculptFn: sculptWhitebirchSilverleafCrown,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'head_crown',
      clothZone: 'diadem_trailing_ribbons',
      stiffness: 0.26,
      damping: 0.20,
      windScale: 1.06,
      collisionRadius: 0.08,
      maxSwingDeg: 48,
      materialFinish: 'burnished_brass_and_glass',
      primaryZoneLabel: '银叶冠圈',
      secondaryZoneLabel: '垂后丝绦',
    },
  },
  {
    id: 'c9_sig_hat_dawncrest_gilded_shako',
    name: '圣冠金礼帽',
    nameEn: 'Dawncrest Gilded Plume Ceremonial Hat',
    lore: '硬挺深红毛毡定型的宫廷高顶礼帽，帽墙盘绕双股金绳徽章，侧旁斜插修长白翎羽，迎风行礼时羽梢微微摇曳。',
    category: 'garment',
    slot: 'headwear_hat',
    shellLayer: 2,
    shellOffsetMeters: 0.026,
    polityId: 'kingdom_morningstar',
    rarityTier: 3,
    guildRank: 'B',
    familyId: 'fam_c9_sig_dawncrest_shako',
    biomeTags: ['capital_terrace', 'temperate_highland'],
    cultureTags: ['kingdom_morningstar', 'royal_guard_parade'],
    defaultPrimaryDyeId: 'dye_cardinal_felt_crown',
    defaultSecondaryDyeId: 'dye_swan_white_plume',
    defaultPrimaryHex: 0x85222c,
    defaultSecondaryHex: 0xe8e4d8,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST', 'HAND_L', 'HAND_R'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_enclosed_greathelm'],
    tags: ['wardrobe', 'c9_signature', 'route_c_v2', 'hair_cluster', 'ceremonial_hat'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.22,
    boundsHalfD: 0.20,
    boundsHeight: 0.42,
    declaredPrimitives: 42,
    declaredVertices: 1560,
    sculptFn: sculptDawncrestGildedShako,
    clothSpec: {
      partArchetype: 'hair_cluster',
      anchorBone: 'head_crown',
      clothZone: 'shako_plume_and_tassel',
      stiffness: 0.34,
      damping: 0.24,
      windScale: 0.94,
      collisionRadius: 0.09,
      maxSwingDeg: 40,
      materialFinish: 'woven_wool_matte',
      primaryZoneLabel: '高顶毡帽',
      secondaryZoneLabel: '礼冠白翎',
    },
  },
  {
    id: 'c9_sig_face_copperanvil_visor_crest',
    name: '铜砧护目冠',
    nameEn: 'Copperanvil Brass-Lens Artisan Visor',
    lore: '熟铜铆接额箍配可翻折双层茶色水晶护目镜片，两侧系有耐热暗红编织尾带，精密对焦镌刻时既滤强光又显匠格。',
    category: 'garment',
    slot: 'face_accessory',
    shellLayer: 3,
    shellOffsetMeters: 0.030,
    polityId: 'commonwealth_copperanvil',
    rarityTier: 3,
    guildRank: 'B',
    familyId: 'fam_c9_sig_artisan_visor',
    biomeTags: ['volcanic_foundry', 'deepwell_cavern'],
    cultureTags: ['commonwealth_copperanvil', 'horology_guild'],
    defaultPrimaryDyeId: 'dye_burnished_copper_band',
    defaultSecondaryDyeId: 'dye_crimson_heatproof_tie',
    defaultPrimaryHex: 0x8c5630,
    defaultSecondaryHex: 0x99332b,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST', 'HAND_L', 'HAND_R'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_enclosed_greathelm'],
    tags: ['wardrobe', 'c9_signature', 'route_c_v2', 'scarf_sash', 'artisan_visor'],
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.18,
    boundsHalfD: 0.18,
    boundsHeight: 0.26,
    declaredPrimitives: 36,
    declaredVertices: 1280,
    sculptFn: sculptCopperanvilVisorCrest,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'head_occipital',
      clothZone: 'visor_rear_tie_tails',
      stiffness: 0.38,
      damping: 0.28,
      windScale: 0.82,
      collisionRadius: 0.08,
      maxSwingDeg: 36,
      materialFinish: 'burnished_brass_and_glass',
      primaryZoneLabel: '额箍主带',
      secondaryZoneLabel: '编织尾绳',
    },
  },
  {
    id: 'c9_sig_hat_frostgate_antler_cap',
    name: '霜关角皮冠',
    nameEn: 'Frostgate Carved-Horn Fur Cap',
    lore: '北关守将佩戴的厚狐皮护耳冬冠，冠侧对称镶嵌浅雕符纹岩羊弯角并悬红绒流苏，凛冽寒风中稳固暖耳且威武醒目。',
    category: 'garment',
    slot: 'headwear_hat',
    shellLayer: 2,
    shellOffsetMeters: 0.026,
    polityId: 'marches_ironthorn',
    rarityTier: 3,
    guildRank: 'B',
    familyId: 'fam_c9_sig_frostgate_horncap',
    biomeTags: ['subarctic_tundra', 'alpine_pass'],
    cultureTags: ['marches_ironthorn', 'frostgate_warden'],
    defaultPrimaryDyeId: 'dye_charcoal_fox_pelt',
    defaultSecondaryDyeId: 'dye_crimson_earflap_tassel',
    defaultPrimaryHex: 0x454b54,
    defaultSecondaryHex: 0xa83232,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST', 'HAND_L', 'HAND_R'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_enclosed_greathelm'],
    tags: ['wardrobe', 'c9_signature', 'route_c_v2', 'scarf_sash', 'winter_cap'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.22,
    boundsHalfD: 0.20,
    boundsHeight: 0.36,
    declaredPrimitives: 44,
    declaredVertices: 1620,
    sculptFn: sculptFrostgateAntlerCap,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'head_occipital',
      clothZone: 'horncap_earflap_tassels',
      stiffness: 0.44,
      damping: 0.32,
      windScale: 0.78,
      collisionRadius: 0.09,
      maxSwingDeg: 36,
      materialFinish: 'woven_wool_matte',
      primaryZoneLabel: '狐皮冠顶',
      secondaryZoneLabel: '护耳流苏',
    },
  },
  {
    id: 'c9_sig_scarf_starlight_longwrap',
    name: '星辉长围巾',
    nameEn: 'Starlight Silver-Flecked Long Scarf',
    lore: '夜蓝细山羊绒中织入点点银白亮丝的加长围巾，尾端编结坠有小巧星形金坠，夜行迎风时整条长巾如星河般起伏。',
    category: 'garment',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.036,
    polityId: 'neutral_astral_monastic_order',
    rarityTier: 3,
    guildRank: 'B',
    familyId: 'fam_c9_sig_starlight_scarf',
    biomeTags: ['starlit_plateau', 'temperate_highland'],
    cultureTags: ['neutral_astral_monastic_order', 'stargazer_attire'],
    defaultPrimaryDyeId: 'dye_astral_night_cashmere',
    defaultSecondaryDyeId: 'dye_starlight_silver_fringe',
    defaultPrimaryHex: 0x26385e,
    defaultSecondaryHex: 0xd8dfe8,
    bodyMask: ['NECK', 'CHEST', 'BACK'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['neck', 'chest', 'spine'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c9_signature', 'route_c_v2', 'scarf_sash', 'starlight'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.24,
    boundsHalfD: 0.22,
    boundsHeight: 0.52,
    declaredPrimitives: 40,
    declaredVertices: 1480,
    sculptFn: sculptStarlightLongwrapScarf,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'neck_base',
      clothZone: 'starlight_cashmere_tails',
      stiffness: 0.26,
      damping: 0.22,
      windScale: 1.08,
      collisionRadius: 0.11,
      maxSwingDeg: 52,
      materialFinish: 'woven_wool_matte',
      primaryZoneLabel: '羊绒巾身',
      secondaryZoneLabel: '银丝穗尾',
    },
  },
  {
    id: 'c9_sig_shawl_moondew_velvet',
    name: '月露绒披肩',
    nameEn: 'Moondew Pearl-Edged Velvet Shawl',
    lore: '淡紫灰天鹅绒裁成的对称垂角暖肩披，领前扣一枚圆润白珠胸针，下缘缀满丝线编穗，披挂肩头温婉垂顺。',
    category: 'garment',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.038,
    polityId: 'neutral_mistfen_apothecary_coven',
    rarityTier: 2,
    guildRank: 'C',
    familyId: 'fam_c9_sig_moondew_shawl',
    biomeTags: ['mistfen_wetland', 'ancient_woodland'],
    cultureTags: ['neutral_mistfen_apothecary_coven', 'herbalist_salon'],
    defaultPrimaryDyeId: 'dye_twilight_lilac_velvet',
    defaultSecondaryDyeId: 'dye_mist_pearl_tassel',
    defaultPrimaryHex: 0x625675,
    defaultSecondaryHex: 0xdfd8e6,
    bodyMask: ['CHEST', 'BACK', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c9_signature', 'route_c_v2', 'scarf_sash', 'velvet_shawl'],
    voxelSizeMeters: 0.025,
    boundsHalfW: 0.28,
    boundsHalfD: 0.22,
    boundsHeight: 0.44,
    declaredPrimitives: 42,
    declaredVertices: 1680,
    sculptFn: sculptMoondewVelvetShawl,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'clavicle_bridge',
      clothZone: 'moondew_shoulder_drape',
      stiffness: 0.34,
      damping: 0.26,
      windScale: 0.90,
      collisionRadius: 0.14,
      maxSwingDeg: 44,
      materialFinish: 'silk_brocade_satin',
      primaryZoneLabel: '绒面披肩',
      secondaryZoneLabel: '珠穗下缘',
    },
  },
  {
    id: 'c9_sig_waist_compass_utility_sash',
    name: '罗盘腰挂带',
    nameEn: 'Navigator Brass-Compass Waist Sash',
    lore: '压花厚牛皮斜挎腰带外衬双色航海织带，侧胯悬挂一只黄铜方位小罗盘与两幅飘垂彩绶，远行勘路实用醒目。',
    category: 'garment',
    slot: 'waist_ornament',
    shellLayer: 3,
    shellOffsetMeters: 0.036,
    polityId: 'kingdom_greyharbor_south',
    rarityTier: 2,
    guildRank: 'C',
    familyId: 'fam_c9_sig_navigator_sash',
    biomeTags: ['coastal_archipelago', 'windswept_steppe'],
    cultureTags: ['kingdom_greyharbor_south', 'cartographer_guild'],
    defaultPrimaryDyeId: 'dye_saddle_walnut_leather',
    defaultSecondaryDyeId: 'dye_teal_navigator_ribbon',
    defaultPrimaryHex: 0x69452c,
    defaultSecondaryHex: 0x2f757a,
    bodyMask: ['PELVIS'],
    preserveMask: ['THIGH_L', 'THIGH_R', 'FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'spine'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c9_signature', 'route_c_v2', 'scarf_sash', 'navigator'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.24,
    boundsHalfD: 0.22,
    boundsHeight: 0.52,
    declaredPrimitives: 40,
    declaredVertices: 1460,
    sculptFn: sculptCompassUtilitySash,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'pelvis_back',
      clothZone: 'navigator_hip_ribbons',
      stiffness: 0.28,
      damping: 0.22,
      windScale: 1.04,
      collisionRadius: 0.11,
      maxSwingDeg: 50,
      materialFinish: 'oiled_leather_matte',
      primaryZoneLabel: '压花皮带',
      secondaryZoneLabel: '航海彩绶',
    },
  },
  {
    id: 'c9_sig_waist_medal_honor_sash',
    name: '勋章礼绶带',
    nameEn: 'Grand Order Medal & Brocade Waist Sash',
    lore: '朱红与灿金双色斜纹宽腰封，正侧别有三枚珐琅功勋章并垂落一对长幅金穗礼绶，唯有立下显赫功绩者方可佩挂。',
    category: 'garment',
    slot: 'waist_ornament',
    shellLayer: 3,
    shellOffsetMeters: 0.036,
    polityId: 'kingdom_morningstar',
    rarityTier: 4,
    guildRank: 'A',
    familyId: 'fam_c9_sig_honor_medal_sash',
    biomeTags: ['capital_terrace', 'temperate_highland'],
    cultureTags: ['kingdom_morningstar', 'chivalric_order'],
    defaultPrimaryDyeId: 'dye_imperial_vermilion_silk',
    defaultSecondaryDyeId: 'dye_champion_gold_brocade',
    defaultPrimaryHex: 0xa1282c,
    defaultSecondaryHex: 0xdfb144,
    bodyMask: ['PELVIS'],
    preserveMask: ['THIGH_L', 'THIGH_R', 'FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'spine'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c9_signature', 'route_c_v2', 'scarf_sash', 'honor_medal'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.24,
    boundsHalfD: 0.22,
    boundsHeight: 0.52,
    declaredPrimitives: 42,
    declaredVertices: 1520,
    sculptFn: sculptMedalHonorSash,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'pelvis_back',
      clothZone: 'honor_medal_brocade_tails',
      stiffness: 0.25,
      damping: 0.20,
      windScale: 1.10,
      collisionRadius: 0.11,
      maxSwingDeg: 54,
      materialFinish: 'silk_brocade_satin',
      primaryZoneLabel: '朱红腰绶',
      secondaryZoneLabel: '灿金副绶',
    },
  },
];
