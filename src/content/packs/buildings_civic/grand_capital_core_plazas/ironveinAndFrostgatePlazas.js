/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/ironveinAndFrostgatePlazas.js
 * 12 Grand Capital Core Plaza architectural kits for:
 * 3. Ironvein Royal Hold (`capital_copperanvil_ironvein`, `polity_copperanvil`, 6 kits)
 * 4. Frostgate Citadel (`capital_ironthorn_frostgate`, `polity_ironthorn`, 6 kits)
 *
 * Strict IP & copy hygiene:
 * - Zero `Mithril` (strictly uses `Veinsilver` / `青纹银`).
 * - Zero smooth primitive tokens, zero Unicode emoji, zero middle-dot characters.
 */

import {
  MAT_METAL,
  MAT_EMISSIVE,
  stampCapitalFoundationSkirt,
  stampCapitalHallShell,
  carveGrandCapitalPortal,
  stampCapitalWindowBankZ,
  stampCapitalWindowBankX,
  stampCapitalRoof,
  stampSteppedOctagonalDrum,
  stampSteppedCrownDome,
  stampPlazaPromenadeAccents,
  createCapitalLandmarkDescriptor,
} from './capitalVoxelEngine.js';

/* ============================================================================
 * 3. Ironvein Royal Hold (`capital_copperanvil_ironvein`) — 6 Sculptors
 * ========================================================================== */

function sculptIvWaterwheelFurnaceArch(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 5, 6, 56, 46, pal);

  // Monumental basalt triumphal furnace arch + upper bellows gallery
  stampCapitalHallShell(vol, 13, bVy, 12, 48, bVy + 27, 39, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 15],
  });
  stampCapitalRoof(vol, 13, 12, 48, 39, bVy + 28, pal, { style: 'ironvein', overhang: 2 });

  // Twin stepped brass-blade waterwheels mounted on West & East flanks (stepped box blades)
  for (const wx of [8, 52]) {
    vol.box(wx, bVy, 18, wx + 2, bVy + 14, 34, pal.plinthDark);
    vol.box(wx - 1, bVy + 4, 21, wx + 3, bVy + 18, 31, pal.metalPrimary, MAT_METAL);
    vol.box(wx - 1, bVy + 9, 17, wx + 3, bVy + 13, 35, pal.metalSecondary, MAT_METAL);
    vol.box(wx, bVy + 10, 25, wx + 2, bVy + 12, 27, pal.metalDark, MAT_METAL);
  }

  // Rooftop roaring copper fire-cauldrons & molten slag channels in apron
  for (const bx of [17, 43]) {
    vol.box(bx, bVy + 30, 36, bx + 2, bVy + 33, 38, pal.metalSecondary, MAT_METAL);
    vol.set(bx + 1, bVy + 34, 37, pal.brazierGlow, MAT_EMISSIVE);
  }
  vol.box(16, bVy, 41, 21, bVy, 42, pal.brazierGlow, MAT_EMISSIVE);
  vol.box(40, bVy, 41, 45, bVy, 42, pal.brazierGlow, MAT_EMISSIVE);

  carveGrandCapitalPortal(vol, '+z', 39, 2, 30, bVy, 6, 14, pal);
  carveGrandCapitalPortal(vol, '-z', 12, 2, 30, bVy, 6, 14, pal);
  stampCapitalWindowBankZ(vol, 39, [19, 42], bVy + 18, bVy + 23, 1, pal);
  stampCapitalWindowBankZ(vol, 12, [19, 42], bVy + 18, bVy + 23, -1, pal);
  stampCapitalWindowBankX(vol, 13, [17, 34], bVy + 18, bVy + 23, -1, pal);
  stampCapitalWindowBankX(vol, 48, [17, 34], bVy + 18, bVy + 23, 1, pal);
  stampPlazaPromenadeAccents(vol, 8, 12, 53, 41, pal);
}

function sculptIvBrassGearClocktower(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 5, 6, 50, 44, pal);

  // 2-story clockwork assembly hall wing (east, x=21..47)
  stampCapitalHallShell(vol, 21, bVy, 10, 47, bVy + 20, 39, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 10],
  });
  stampCapitalRoof(vol, 21, 10, 47, 39, bVy + 21, pal, { style: 'ironvein', ridgeAlongZ: false, overhang: 2 });

  // Tall basalt steam-gear tower (west, x=7..21) + stepped interlocking brass gears & copper steam risers
  stampCapitalHallShell(vol, 7, bVy, 11, 21, bVy + 35, 39, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 12, bVy + 24],
  });
  // Stepped square-toothed brass gear reliefs on South face (z=40)
  vol.box(11, bVy + 23, 40, 17, bVy + 29, 40, pal.metalPrimary, MAT_METAL);
  for (const [gx, gy] of [[14, bVy + 30], [14, bVy + 22], [10, bVy + 26], [18, bVy + 26]]) {
    vol.set(gx, gy, 40, pal.domeGoldA, MAT_METAL);
  }
  vol.set(14, bVy + 26, 40, pal.windowGlow, MAT_EMISSIVE);
  // Copper steam riser conduits along corner
  vol.box(7, bVy + 2, 40, 8, bVy + 32, 40, pal.metalSecondary, MAT_METAL);
  stampSteppedCrownDome(vol, 14, 25, bVy + 36, 7, 8, pal, { metallic: true });

  // Counterweight freight hoist platform on East flank
  vol.box(46, bVy + 14, 40, 48, bVy + 15, 43, pal.metalDark, MAT_METAL);
  vol.box(45, bVy, 40, 48, bVy + 2, 43, pal.timberDark);

  carveGrandCapitalPortal(vol, '+z', 39, 2, 33, bVy, 6, 14, pal);
  stampCapitalWindowBankZ(vol, 39, [25, 42], bVy + 13, bVy + 18, 1, pal);
  stampCapitalWindowBankZ(vol, 10, [26, 35, 43], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankX(vol, 7, [18, 31], bVy + 5, bVy + 10, -1, pal);
  stampCapitalWindowBankX(vol, 7, [18, 31], bVy + 17, bVy + 22, -1, pal);
  stampCapitalWindowBankX(vol, 47, [17, 25, 33], bVy + 4, bVy + 9, 1, pal);
  stampPlazaPromenadeAccents(vol, 7, 10, 48, 41, pal);
}

function sculptIvRedanvilPrimeForge(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 5, 6, 58, 50, pal);

  // Grand 3-story red-copper roofed prime forge cathedral
  stampCapitalHallShell(vol, 13, bVy, 10, 50, bVy + 26, 41, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 12, bVy + 20],
  });
  stampCapitalRoof(vol, 13, 10, 50, 41, bVy + 27, pal, { style: 'ironvein', overhang: 2 });

  // Twin towering blast-furnace chimney stacks flanking main hall
  for (const [cx0, cx1] of [[7, 13], [50, 56]]) {
    stampCapitalHallShell(vol, cx0, bVy, 16, cx1, bVy + 38, 32, pal, { wallThick: 2 });
    vol.box(cx0 - 1, bVy + 38, 15, cx1 + 1, bVy + 39, 33, pal.metalDark, MAT_METAL);
    vol.box(cx0 + 1, bVy + 39, 18, cx1 - 1, bVy + 40, 30, pal.brazierGlow, MAT_EMISSIVE);
  }

  // Monumental runed red-copper anvil plinth in forecourt + glowing molten-bronze channels
  vol.box(28, bVy, 44, 35, bVy + 2, 48, pal.plinthTrim);
  vol.box(29, bVy + 3, 45, 34, bVy + 5, 47, pal.metalSecondary, MAT_METAL);
  vol.box(27, bVy + 6, 45, 36, bVy + 7, 47, pal.domeGoldA, MAT_METAL);
  vol.set(31, bVy + 6, 47, pal.featureA); // Veinsilver rune inlay
  vol.box(16, bVy, 43, 26, bVy, 44, pal.brazierGlow, MAT_EMISSIVE);
  vol.box(37, bVy, 43, 47, bVy, 44, pal.brazierGlow, MAT_EMISSIVE);

  carveGrandCapitalPortal(vol, '+z', 41, 2, 31, bVy, 6, 14, pal);
  stampCapitalWindowBankZ(vol, 41, [19, 44], bVy + 4, bVy + 9, 1, pal);
  stampCapitalWindowBankZ(vol, 41, [19, 44], bVy + 15, bVy + 20, 1, pal);
  stampCapitalWindowBankZ(vol, 10, [19, 27, 36, 44], bVy + 5, bVy + 10, -1, pal);
  stampCapitalWindowBankX(vol, 7, [20, 28], bVy + 6, bVy + 12, -1, pal);
  stampCapitalWindowBankX(vol, 56, [20, 28], bVy + 6, bVy + 12, 1, pal);
  stampPlazaPromenadeAccents(vol, 7, 10, 56, 48, pal);
}

function sculptIvVeinsilverAssayVault(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 5, 6, 50, 46, pal);

  // Heavy stepped basalt treasury & Veinsilver assay exchange hall
  stampCapitalHallShell(vol, 8, bVy, 9, 47, bVy + 25, 41, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 12],
  });
  stampCapitalRoof(vol, 8, 9, 47, 41, bVy + 26, pal, { style: 'ironvein', overhang: 2, pitch: 0.5 });

  // Verdigris bronze crown vault + luminous Veinsilver cyan-silver ore vein inlays on pilasters
  stampSteppedOctagonalDrum(vol, 27, 25, bVy + 28, bVy + 34, 8, pal);
  stampSteppedCrownDome(vol, 27, 25, bVy + 35, 9, 7, pal, {
    metallic: true,
    primaryHex: pal.domeGoldB,
    secondaryHex: pal.roofRidge,
  });
  for (const vx of [14, 20, 35, 41]) {
    vol.box(vx, bVy + 3, 42, vx, bVy + 22, 42, pal.featureA);
    vol.set(vx, bVy + 12, 42, pal.featureB);
  }
  // Rear mine-cart rail gate spurs
  vol.box(24, bVy, 6, 24, bVy, 9, pal.metalDark, MAT_METAL);
  vol.box(30, bVy, 6, 30, bVy, 9, pal.metalDark, MAT_METAL);

  carveGrandCapitalPortal(vol, '+z', 41, 2, 27, bVy, 6, 14, pal);
  stampCapitalWindowBankZ(vol, 41, [16, 39], bVy + 15, bVy + 20, 1, pal);
  stampCapitalWindowBankZ(vol, 9, [15, 23, 32, 40], bVy + 5, bVy + 10, -1, pal);
  stampCapitalWindowBankZ(vol, 9, [17, 38], bVy + 15, bVy + 20, -1, pal);
  stampCapitalWindowBankX(vol, 8, [16, 25, 34], bVy + 5, bVy + 10, -1, pal);
  stampCapitalWindowBankX(vol, 47, [16, 25, 34], bVy + 5, bVy + 10, 1, pal);
  stampPlazaPromenadeAccents(vol, 8, 9, 47, 42, pal);
}

function sculptIvGraniteTwinCauseway(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 5, 6, 56, 46, pal);

  // Twin copper-riveted granite bastion towers flanking the mountain causeway gate
  for (const [tx0, tx1] of [[7, 21], [40, 54]]) {
    stampCapitalHallShell(vol, tx0, bVy, 10, tx1, bVy + 31, 41, pal, {
      wallThick: 2,
      floorSlabVys: [bVy + 11, bVy + 22],
    });
    stampCapitalRoof(vol, tx0, 10, tx1, 41, bVy + 32, pal, { style: 'ironvein', ridgeAlongZ: true, overhang: 1 });
    const midX = (tx0 + tx1) >> 1;
    vol.box(midX - 1, bVy + 36, 24, midX + 1, bVy + 38, 26, pal.metalDark, MAT_METAL);
    vol.set(midX, bVy + 39, 25, pal.brazierGlow, MAT_EMISSIVE);
  }

  // Heavy spanned granite bridge gallery over the central caravan thoroughfare
  stampCapitalHallShell(vol, 21, bVy, 13, 40, bVy + 24, 38, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 15],
  });
  stampCapitalRoof(vol, 21, 13, 40, 38, bVy + 25, pal, { style: 'ironvein', overhang: 1, dormer: false });

  carveGrandCapitalPortal(vol, '+z', 38, 2, 30, bVy, 6, 14, pal);
  carveGrandCapitalPortal(vol, '-z', 13, 2, 30, bVy, 6, 14, pal);
  // Iron portcullis teeth under lintel (above clear doorway height)
  for (let px = 26; px <= 34; px += 2) {
    vol.set(px, bVy + 14, 39, pal.metalDark, MAT_METAL);
  }

  stampCapitalWindowBankZ(vol, 41, [14, 47], bVy + 6, bVy + 11, 1, pal);
  stampCapitalWindowBankZ(vol, 38, [26, 35], bVy + 17, bVy + 22, 1, pal);
  stampCapitalWindowBankZ(vol, 10, [14, 47], bVy + 6, bVy + 11, -1, pal);
  stampCapitalWindowBankX(vol, 7, [17, 25, 33], bVy + 6, bVy + 11, -1, pal);
  stampCapitalWindowBankX(vol, 54, [17, 25, 33], bVy + 6, bVy + 11, 1, pal);
  stampPlazaPromenadeAccents(vol, 7, 10, 54, 41, pal);
}

function sculptIvStoneVaultAlehall(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 5, 6, 50, 46, pal);

  // Main 2-story ribbed granite barrel-vaulted brewery hall + L-wing hearth roast gallery
  stampCapitalHallShell(vol, 8, bVy, 9, 44, bVy + 20, 35, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 11],
  });
  stampCapitalRoof(vol, 8, 9, 44, 35, bVy + 21, pal, { style: 'ironvein', overhang: 2 });

  // Projecting East L-wing outdoor roast hearth & oak ale-cask gallery
  stampCapitalHallShell(vol, 34, bVy, 34, 47, bVy + 14, 43, pal, { wallThick: 2 });
  stampCapitalRoof(vol, 34, 34, 47, 43, bVy + 15, pal, { style: 'ironvein', ridgeAlongZ: true, overhang: 1 });

  // Visible copper brew-kettle stack & stacked oak ale barrels on West terrace
  vol.box(10, bVy, 37, 14, bVy + 5, 41, pal.metalSecondary, MAT_METAL);
  vol.box(11, bVy + 6, 38, 13, bVy + 9, 40, pal.metalPrimary, MAT_METAL);
  vol.box(16, bVy, 38, 19, bVy + 2, 41, pal.timberLight);

  carveGrandCapitalPortal(vol, '+z', 35, 2, 23, bVy, 6, 14, pal);
  stampCapitalWindowBankZ(vol, 35, [13], bVy + 4, bVy + 9, 1, pal);
  stampCapitalWindowBankZ(vol, 35, [14, 30], bVy + 13, bVy + 18, 1, pal);
  stampCapitalWindowBankZ(vol, 9, [14, 22, 30, 38], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankX(vol, 8, [15, 22, 29], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankX(vol, 47, [37], bVy + 4, bVy + 9, 1, pal);
  stampCapitalWindowBankX(vol, 44, [15, 24], bVy + 4, bVy + 9, 1, pal);
  stampPlazaPromenadeAccents(vol, 8, 9, 47, 43, pal);
}

/* ============================================================================
 * 4. Frostgate Citadel (`capital_ironthorn_frostgate`) — 6 Sculptors
 * ========================================================================== */

function sculptFgBasaltMusterPlatform(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 5, 6, 50, 46, pal);

  // Rear 2-story froststone frontier command hall
  stampCapitalHallShell(vol, 8, bVy, 8, 47, bVy + 19, 28, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 10],
  });
  stampCapitalRoof(vol, 8, 8, 47, 28, bVy + 20, pal, { style: 'frostgate', overhang: 2 });

  // Elevated iron-studded basalt review dais + 4 roaring corner iron fire-braziers & crimson standards
  vol.box(9, bVy, 29, 46, bVy + 3, 43, pal.plinthMid);
  vol.box(10, bVy + 3, 30, 45, bVy + 3, 42, pal.plinthTrim);
  for (const [bx, bz] of [[11, 31], [43, 31], [11, 41], [43, 41]]) {
    vol.box(bx, bVy + 4, bz, bx + 1, bVy + 6, bz + 1, pal.metalDark, MAT_METAL);
    vol.box(bx, bVy + 7, bz, bx + 1, bVy + 7, bz + 1, pal.brazierGlow, MAT_EMISSIVE);
    vol.box(bx, bVy + 4, bz - 1, bx, bVy + 12, bz - 1, pal.timberDark);
    vol.box(bx + 1, bVy + 9, bz - 1, bx + 1, bVy + 12, bz - 1, pal.bannerPrimary);
  }

  carveGrandCapitalPortal(vol, '+z', 28, 2, 27, bVy + 3, 6, 14, pal);
  stampCapitalWindowBankZ(vol, 28, [15, 40], bVy + 5, bVy + 10, 1, pal);
  stampCapitalWindowBankZ(vol, 8, [14, 23, 32, 41], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankZ(vol, 8, [16, 39], bVy + 12, bVy + 16, -1, pal);
  stampCapitalWindowBankX(vol, 8, [14, 22], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankX(vol, 47, [14, 22], bVy + 4, bVy + 9, 1, pal);
  stampPlazaPromenadeAccents(vol, 8, 8, 47, 43, pal);
}

function sculptFgBeastHuntMonument(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 6, 6, 47, 46, pal);

  // Rear 2-story snow-laden slate expedition archive & memorial cloister
  stampCapitalHallShell(vol, 8, bVy, 8, 45, bVy + 18, 26, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 10],
  });
  stampCapitalRoof(vol, 8, 8, 45, 26, bVy + 19, pal, { style: 'frostgate', overhang: 2 });

  // Central dark-iron expedition stele plinth + stepped ivory beast-horn trophy crown
  vol.box(19, bVy, 30, 34, bVy + 3, 42, pal.plinthDark);
  vol.box(21, bVy + 3, 32, 32, bVy + 5, 40, pal.domeGoldA); // snowdrift ledge
  vol.box(24, bVy + 5, 34, 29, bVy + 22, 38, pal.metalDark, MAT_METAL);
  // Stepped ivory beast-horn arches flanking the stele summit
  for (let step = 0; step < 6; step += 1) {
    vol.box(23 - step, bVy + 18 + step, 35, 23 - step, bVy + 19 + step, 37, pal.featureA);
    vol.box(30 + step, bVy + 18 + step, 35, 30 + step, bVy + 19 + step, 37, pal.featureA);
  }
  vol.box(25, bVy + 23, 35, 28, bVy + 25, 37, pal.brazierGlow, MAT_EMISSIVE);

  carveGrandCapitalPortal(vol, '+z', 26, 2, 26, bVy, 6, 14, pal);
  stampCapitalWindowBankZ(vol, 26, [14, 39], bVy + 4, bVy + 9, 1, pal);
  stampCapitalWindowBankZ(vol, 8, [14, 22, 31, 39], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankX(vol, 8, [14, 20], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankX(vol, 45, [14, 20], bVy + 4, bVy + 9, 1, pal);
  stampPlazaPromenadeAccents(vol, 8, 8, 45, 43, pal);
}

function sculptFgThreeTierBeaconKeep(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 6, 6, 55, 52, pal);

  // Tier 1 battered frost-slate fortress base + corner snow-capped bartizans
  stampCapitalHallShell(vol, 9, bVy, 10, 52, bVy + 15, 46, pal, { wallThick: 2 });
  stampCapitalRoof(vol, 9, 10, 52, 46, bVy + 16, pal, { style: 'frostgate', overhang: 1, pitch: 0.32, dormer: false });

  // Tier 2 garrison watchkeep
  stampCapitalHallShell(vol, 14, bVy + 17, 14, 47, bVy + 29, 42, pal, { wallThick: 2 });
  stampCapitalRoof(vol, 14, 14, 47, 42, bVy + 30, pal, { style: 'frostgate', overhang: 1, pitch: 0.35, dormer: false });

  // Tier 3 crenellated signal deck + colossal iron-caged northpass beacon bonfire
  stampCapitalHallShell(vol, 20, bVy + 31, 20, 41, bVy + 40, 36, pal, { wallThick: 2 });
  vol.box(19, bVy + 41, 19, 42, bVy + 41, 37, pal.domeGoldA); // snow-capped parapet
  for (let vx = 19; vx <= 42; vx += 3) {
    vol.set(vx, bVy + 42, 19, pal.wallQuoin);
    vol.set(vx, bVy + 42, 37, pal.wallQuoin);
  }
  vol.box(27, bVy + 41, 25, 34, bVy + 45, 31, pal.metalDark, MAT_METAL);
  vol.box(28, bVy + 44, 26, 33, bVy + 48, 30, pal.brazierGlow, MAT_EMISSIVE);

  carveGrandCapitalPortal(vol, '+z', 46, 2, 30, bVy, 6, 14, pal);
  stampCapitalWindowBankZ(vol, 46, [16, 45], bVy + 4, bVy + 10, 1, pal);
  stampCapitalWindowBankZ(vol, 42, [21, 30, 39], bVy + 20, bVy + 25, 1, pal);
  stampCapitalWindowBankZ(vol, 10, [16, 25, 36, 45], bVy + 4, bVy + 10, -1, pal);
  stampCapitalWindowBankX(vol, 9, [18, 28, 38], bVy + 4, bVy + 10, -1, pal);
  stampCapitalWindowBankX(vol, 52, [18, 28, 38], bVy + 4, bVy + 10, 1, pal);
  stampPlazaPromenadeAccents(vol, 9, 10, 52, 47, pal);
}

function sculptFgHeavyTimberHuntersHall(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 5, 6, 56, 48, pal);

  // Massive larch-log & frost-slate great trophy lodge + East tannery curing wing
  stampCapitalHallShell(vol, 8, bVy, 10, 44, bVy + 19, 42, pal, {
    wallThick: 2,
    timberFrame: true,
    floorSlabVys: [bVy + 11],
  });
  stampCapitalRoof(vol, 8, 10, 44, 42, bVy + 20, pal, {
    style: 'frostgate',
    ridgeAlongZ: true,
    overhang: 2,
    pitch: 0.85,
  });

  // East monster-hide tannery & tracking map room wing
  stampCapitalHallShell(vol, 43, bVy, 15, 54, bVy + 13, 39, pal, { wallThick: 2, timberFrame: true });
  stampCapitalRoof(vol, 43, 15, 54, 39, bVy + 14, pal, { style: 'frostgate', overhang: 1 });

  // Trophy beast-rib gable crest above grand entrance + stretched hide drying frame
  for (const dx of [-4, -2, 2, 4]) {
    vol.box(26 + dx, bVy + 22, 43, 26 + dx, bVy + 26, 44, pal.featureA);
  }
  vol.box(46, bVy, 41, 52, bVy + 5, 41, pal.timberDark);
  vol.box(47, bVy + 1, 41, 51, bVy + 4, 41, pal.featureB);

  carveGrandCapitalPortal(vol, '+z', 42, 2, 26, bVy, 6, 14, pal);
  stampCapitalWindowBankZ(vol, 42, [14, 38], bVy + 4, bVy + 9, 1, pal);
  stampCapitalWindowBankZ(vol, 10, [14, 22, 30, 38], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankX(vol, 8, [17, 26, 35], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankX(vol, 54, [21, 32], bVy + 4, bVy + 9, 1, pal);
  stampPlazaPromenadeAccents(vol, 8, 10, 54, 43, pal);
}

function sculptFgHeatedStoneStables(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 5, 6, 52, 46, pal);

  // Thick-walled geothermal-heated stone stables + hayloft
  stampCapitalHallShell(vol, 8, bVy, 9, 36, bVy + 18, 38, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 10],
  });
  stampCapitalRoof(vol, 8, 9, 36, 38, bVy + 19, pal, { style: 'frostgate', overhang: 2 });

  // Master saddlery shed & fenced snow-cleared mount training paddock on East courtyard
  stampCapitalHallShell(vol, 36, bVy, 9, 49, bVy + 12, 23, pal, { wallThick: 2, timberFrame: true });
  stampCapitalRoof(vol, 36, 9, 49, 23, bVy + 13, pal, { style: 'frostgate', overhang: 1, dormer: false });

  vol.box(37, bVy, 24, 48, bVy, 40, pal.awningCream); // cleared sand paddock
  vol.box(37, bVy + 1, 40, 48, bVy + 2, 40, pal.timberDark);
  vol.box(48, bVy + 1, 24, 48, bVy + 2, 40, pal.timberDark);
  vol.box(38, bVy + 1, 25, 43, bVy + 2, 26, pal.featureB); // heated feed trough

  carveGrandCapitalPortal(vol, '+z', 38, 2, 22, bVy, 6, 14, pal);
  stampCapitalWindowBankZ(vol, 38, [12, 32], bVy + 4, bVy + 9, 1, pal);
  stampCapitalWindowBankZ(vol, 9, [13, 22, 31, 42], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankX(vol, 8, [15, 24, 32], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankX(vol, 49, [15], bVy + 4, bVy + 8, 1, pal);
  stampPlazaPromenadeAccents(vol, 8, 9, 49, 41, pal);
}

function sculptFgThickwallSupplyArmory(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 5, 6, 50, 46, pal);

  // Iron-strapped thick-wall lower supply vault + jettied timber-and-slate upper outfitter loft
  stampCapitalHallShell(vol, 9, bVy, 10, 46, bVy + 11, 39, pal, { wallThick: 2 });
  vol.box(8, bVy + 11, 9, 47, bVy + 12, 40, pal.timberDark);
  stampCapitalHallShell(vol, 8, bVy + 12, 9, 47, bVy + 22, 40, pal, {
    wallThick: 2,
    timberFrame: true,
  });
  stampCapitalRoof(vol, 8, 9, 47, 40, bVy + 23, pal, { style: 'frostgate', overhang: 2 });

  // Projecting upper-story pulley hoist beam + outdoor siege field-smithy hearth on West apron
  vol.box(26, bVy + 21, 41, 28, bVy + 22, 44, pal.timberDark);
  vol.box(27, bVy + 17, 44, 27, bVy + 20, 44, pal.metalDark, MAT_METAL);
  vol.box(10, bVy, 41, 14, bVy + 3, 43, pal.plinthDark);
  vol.set(12, bVy + 4, 42, pal.brazierGlow, MAT_EMISSIVE);

  carveGrandCapitalPortal(vol, '+z', 39, 2, 27, bVy, 6, 14, pal);
  stampCapitalWindowBankZ(vol, 40, [15, 39], bVy + 15, bVy + 19, 1, pal);
  stampCapitalWindowBankZ(vol, 9, [15, 23, 32, 40], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankZ(vol, 9, [16, 39], bVy + 15, bVy + 19, -1, pal);
  stampCapitalWindowBankX(vol, 8, [16, 25, 33], bVy + 15, bVy + 19, -1, pal);
  stampCapitalWindowBankX(vol, 47, [16, 25, 33], bVy + 15, bVy + 19, 1, pal);
  stampPlazaPromenadeAccents(vol, 8, 9, 47, 43, pal);
}

/* ============================================================================
 * Exported 12 Descriptors (6 Ironvein + 6 Frostgate)
 * ========================================================================== */

const IRONVEIN_AND_FROSTGATE_SPECS = [
  // --- 3. Ironvein Royal Hold (6) ---
  {
    ownerNum: 913,
    capitalKey: 'ironvein',
    id: 'c9_cap_iv_waterwheel_furnace_arch',
    name: '水力熔炉门',
    nameEn: 'Waterwheel Bellows Furnace Arch',
    lore: '玄武巨石砌成凯旋炉拱，双侧嵌合黄铜叶片水轮联动鼓风连杆，拱顶赤铜火盆昼夜喷薄火光。',
    category: 'complex',
    baseClass: 'ArchitecturalComplexBase',
    throughPassage: true,
    stories: 3,
    sx: 62, sy: 50, sz: 52,
    doorClearWidthM: 3.0,
    doorClearHeightM: 3.5,
    declaredPrimitives: 390,
    declaredVertices: 27000,
    rarityTier: 4,
    buildingRole: 'furnace_archway',
    interactionPurpose: 'great_furnace_bellows_gate',
    tags: ['grand_capital', 'ironvein', 'polity_copperanvil', 'waterwheel_arch', 'furnace_plaza'],
    sculptFn: sculptIvWaterwheelFurnaceArch,
  },
  {
    ownerNum: 914,
    capitalKey: 'ironvein',
    id: 'c9_cap_iv_brass_gear_clocktower',
    name: '蒸汽齿轮楼',
    nameEn: 'Brass Gearworks Steam Clocktower',
    lore: '重铆花岗岩方塔外挂多层咬合黄铜巨齿轮与紫铜导汽管，侧翼设有配重铁链升降货台。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'turret_gable',
    anchorLabelZh: '机巧行会工台',
    stories: 3,
    sx: 56, sy: 56, sz: 50,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 270,
    declaredVertices: 21500,
    rarityTier: 3,
    buildingRole: 'clockwork_arcade',
    interactionPurpose: 'clockwork_artisan_blueprints',
    tags: ['grand_capital', 'ironvein', 'polity_copperanvil', 'gear_clocktower', 'steam_hoist'],
    sculptFn: sculptIvBrassGearClocktower,
  },
  {
    ownerNum: 915,
    capitalKey: 'ironvein',
    id: 'c9_cap_iv_redanvil_prime_forge',
    name: '赤砧主锻殿',
    nameEn: 'Red-Anvil Twin-Stack Prime Forge',
    lore: '双座高炉烟囱拱卫挑高赤铜锻造主殿，殿前矗立铭文巨砧，地面嵌有暗红熔铜导流暖渠。',
    category: 'complex',
    baseClass: 'ArchitecturalComplexBase',
    stories: 3,
    sx: 64, sy: 54, sz: 56,
    doorClearWidthM: 3.0,
    doorClearHeightM: 3.5,
    declaredPrimitives: 420,
    declaredVertices: 28500,
    rarityTier: 4,
    buildingRole: 'master_forge',
    interactionPurpose: 'prime_anvil_master_forging',
    tags: ['grand_capital', 'ironvein', 'polity_copperanvil', 'prime_forge', 'runed_anvil'],
    sculptFn: sculptIvRedanvilPrimeForge,
  },
  {
    ownerNum: 916,
    capitalKey: 'ironvein',
    id: 'c9_cap_iv_veinsilver_assay_vault',
    name: '青纹银验库',
    nameEn: 'Veinsilver Basalt Assay Vault',
    lore: '高阶玄武岩殿堂外覆青绿铜脊，门楣镶嵌发光青纹银矿脉浮雕，后通深井矿车铁轨闸口。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    stories: 3,
    sx: 56, sy: 54, sz: 52,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 270,
    declaredVertices: 21500,
    rarityTier: 4,
    buildingRole: 'veinsilver_vault',
    interactionPurpose: 'veinsilver_ore_assay_exchange',
    tags: ['grand_capital', 'ironvein', 'polity_copperanvil', 'veinsilver_vault', 'ore_assay'],
    sculptFn: sculptIvVeinsilverAssayVault,
  },
  {
    ownerNum: 917,
    capitalKey: 'ironvein',
    id: 'c9_cap_iv_granite_twin_causeway',
    name: '双塔关栈桥',
    nameEn: 'Twin-Bastion Granite Causeway Gate',
    lore: '双座包铜花岗岩堡塔夹持跨谷重型石拱关桥，塔顶高立山国矿脉烽火盆与铁索吊闸。',
    category: 'complex',
    baseClass: 'ArchitecturalComplexBase',
    throughPassage: true,
    stories: 3,
    sx: 62, sy: 52, sz: 52,
    doorClearWidthM: 3.0,
    doorClearHeightM: 3.5,
    declaredPrimitives: 400,
    declaredVertices: 27500,
    rarityTier: 4,
    buildingRole: 'causeway_gate',
    interactionPurpose: 'mountain_caravan_toll_gate',
    tags: ['grand_capital', 'ironvein', 'polity_copperanvil', 'causeway_gate', 'twin_bastion'],
    sculptFn: sculptIvGraniteTwinCauseway,
  },
  {
    ownerNum: 918,
    capitalKey: 'ironvein',
    id: 'c9_cap_iv_stone_vault_alehall',
    name: '石穹麦酒厅',
    nameEn: 'Vaulted Granite Mountain Alehall',
    lore: '双层肋拱花岗岩石穹酒馆内列紫铜酿酒巨釜，阶梯长廊飘散山地黑麦酒与炭火烤肉浓香。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'L_wing',
    anchorLabelZh: '石穹酿酒吧台',
    stories: 2,
    sx: 56, sy: 44, sz: 52,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 250,
    declaredVertices: 20500,
    rarityTier: 3,
    buildingRole: 'mountain_alehall',
    interactionPurpose: 'mountain_brewery_hearth_feast',
    tags: ['grand_capital', 'ironvein', 'polity_copperanvil', 'alehall', 'copper_brewery'],
    sculptFn: sculptIvStoneVaultAlehall,
  },

  // --- 4. Frostgate Citadel (6) ---
  {
    ownerNum: 919,
    capitalKey: 'frostgate',
    id: 'c9_cap_fg_basalt_muster_platform',
    name: '霜关检阅台',
    nameEn: 'Frostgate Basalt Muster Platform',
    lore: '铆铁加固的青黑玄武岩高阶检阅台直面北风，四角矗立常燃巨盆烽火与铁荆猩红战旗。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    stories: 2,
    sx: 56, sy: 44, sz: 52,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 250,
    declaredVertices: 20500,
    rarityTier: 3,
    buildingRole: 'frontier_command',
    interactionPurpose: 'frontier_expedition_muster',
    tags: ['grand_capital', 'frostgate', 'polity_ironthorn', 'muster_platform', 'parade_brazier'],
    sculptFn: sculptFgBasaltMusterPlatform,
  },
  {
    ownerNum: 920,
    capitalKey: 'frostgate',
    id: 'c9_cap_fg_beast_hunt_monument',
    name: '猎兽纪念碑',
    nameEn: 'Northpass Apex Hunt Stele Cloister',
    lore: '覆雪板岩圣坛围廊环抱玄铁远征方碑，碑顶高悬极北巨兽白骨角冠以铭记历代守关猎手。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    stories: 2,
    sx: 54, sy: 42, sz: 52,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 240,
    declaredVertices: 19500,
    rarityTier: 3,
    buildingRole: 'memorial_monument',
    interactionPurpose: 'apex_hunt_commemoration',
    tags: ['grand_capital', 'frostgate', 'polity_ironthorn', 'hunt_monument', 'bone_crest'],
    sculptFn: sculptFgBeastHuntMonument,
  },
  {
    ownerNum: 921,
    capitalKey: 'frostgate',
    id: 'c9_cap_fg_three_tier_beacon_keep',
    name: '烽火瞭望堡',
    nameEn: 'Three-Tier Northpass Beacon Keep',
    lore: '三层收分厚壁防风石堡层层叠设垛口，顶层巨型铁笼狼烟火坛俯瞰苍茫极北雪原山口。',
    category: 'complex',
    baseClass: 'ArchitecturalComplexBase',
    stories: 3,
    sx: 62, sy: 60, sz: 58,
    doorClearWidthM: 3.0,
    doorClearHeightM: 3.5,
    declaredPrimitives: 420,
    declaredVertices: 29500,
    rarityTier: 4,
    buildingRole: 'beacon_watchkeep',
    interactionPurpose: 'northpass_watchtower_command',
    tags: ['grand_capital', 'frostgate', 'polity_ironthorn', 'beacon_keep', 'watchtower'],
    sculptFn: sculptFgThreeTierBeaconKeep,
  },
  {
    ownerNum: 922,
    capitalKey: 'frostgate',
    id: 'c9_cap_fg_heavy_timber_hunters_hall',
    name: '巨兽猎人厅',
    nameEn: 'Heavy-Timber Apex Hunters Lodge',
    lore: '粗大落叶松原木与陡坡覆雪板岩筑成猎人长厅，挑高门楣悬列巨兽骨角并附设鞣革工场。',
    category: 'complex',
    baseClass: 'ArchitecturalComplexBase',
    stories: 2,
    sx: 62, sy: 48, sz: 54,
    doorClearWidthM: 3.0,
    doorClearHeightM: 3.5,
    declaredPrimitives: 380,
    declaredVertices: 26500,
    rarityTier: 4,
    buildingRole: 'hunters_lodge',
    interactionPurpose: 'apex_hunt_board_and_tannery',
    tags: ['grand_capital', 'frostgate', 'polity_ironthorn', 'hunters_hall', 'trophy_lodge'],
    sculptFn: sculptFgHeavyTimberHuntersHall,
  },
  {
    ownerNum: 923,
    capitalKey: 'frostgate',
    id: 'c9_cap_fg_heated_stone_stables',
    name: '暖壁驯马院',
    nameEn: 'Heated-Wall Frostmane Stables Yard',
    lore: '内嵌地热烟道的厚石壁防寒马厩连接半围合驯兽沙圈，侧设皮匠鞍具棚专供雪原良驹。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'courtyard_compound',
    anchorLabelZh: '北境驯马兽栏',
    stories: 2,
    sx: 58, sy: 42, sz: 52,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 250,
    declaredVertices: 20500,
    rarityTier: 3,
    buildingRole: 'mount_stables',
    interactionPurpose: 'frostmane_mount_breeding_saddlery',
    tags: ['grand_capital', 'frostgate', 'polity_ironthorn', 'heated_stables', 'mount_paddock'],
    sculptFn: sculptFgHeatedStoneStables,
  },
  {
    ownerNum: 924,
    capitalKey: 'frostgate',
    id: 'c9_cap_fg_thickwall_supply_armory',
    name: '远征军需库',
    nameEn: 'Thick-Wall Expedition Supply Armory',
    lore: '双层包铁厚石壁防冻军需仓高悬重型滑轮吊货梁，内储防寒毛皮披风与破甲攻城重械。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'jettied_upper',
    anchorLabelZh: '远征军需仓库',
    stories: 2,
    sx: 56, sy: 46, sz: 52,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 260,
    declaredVertices: 21500,
    rarityTier: 3,
    buildingRole: 'expedition_armory',
    interactionPurpose: 'winter_quartermaster_outfitting',
    tags: ['grand_capital', 'frostgate', 'polity_ironthorn', 'supply_armory', 'winter_vault'],
    sculptFn: sculptFgThickwallSupplyArmory,
  },
];

export const IRONVEIN_AND_FROSTGATE_ENTRIES = Object.freeze(
  IRONVEIN_AND_FROSTGATE_SPECS.map((spec) => createCapitalLandmarkDescriptor(spec))
);
