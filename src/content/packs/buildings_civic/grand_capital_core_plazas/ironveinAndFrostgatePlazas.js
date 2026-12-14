/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/ironveinAndFrostgatePlazas.js
 * Wave R4 V2 Sculpted 12 Grand Capital Core Plaza architectural kits (0.125m voxel precision,
 * zero wall/roof speckle noise, 26-neighbor Baked Vertex AO, true full-height pitched gable roofs,
 * 2-voxel-deep 4-facade recessed windows, waterwheels, meshing steam gears, beast-horn monuments & battlements):
 * 3. Ironvein Royal Hold (`capital_copperanvil_ironvein`, `polity_copperanvil`, 6 kits)
 * 4. Frostgate Citadel (`capital_ironthorn_frostgate`, `polity_ironthorn`, 6 kits)
 *
 * Strict IP & copy hygiene:
 * - Zero `Mithril` (strictly uses `Veinsilver` / `青纹银`).
 * - Zero smooth Three.js primitives, zero Unicode emoji, zero middle-dot characters.
 */

import {
  MAT_MATTE,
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
  stampLivingTimberSpine,
  stampToothedGearOrWaterwheel,
  stampCrenellatedBattlements,
  stampPlazaPromenadeAccents,
  createCapitalLandmarkDescriptor,
} from './capitalVoxelEngine.js';
import { upgradeCapitalMastercraftEntry } from './mastercraftPart1.js';

/* ============================================================================
 * 3. Ironvein Royal Hold (`capital_copperanvil_ironvein`) — 6 V2 Sculptors
 * ========================================================================== */

function sculptIvWaterwheelFurnaceArch(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 10, 12, 113, 93, pal, { throughPassage: true });

  // Monumental basalt triumphal furnace arch + upper bellows gallery
  stampCapitalHallShell(vol, 26, bVy, 24, 97, bVy + 54, 78, pal, {
    wallThick: 3,
    floorSlabVys: [bVy + 30],
  });
  stampCapitalRoof(vol, 26, 24, 97, 78, bVy + 55, pal, { style: 'ironvein', overhang: 3, pitch: 0.44 });

  // Twin multi-spoked brass-blade waterwheels mounted in masonry raceways on West & East flanks
  for (const [wx, axleX] of [[15, 21], [103, 97]]) {
    vol.box(wx - 1, bVy, 34, wx + 5, bVy + 14, 68, pal.plinthDark);
    vol.box(Math.min(wx + 2, axleX), bVy + 21, 50, Math.max(wx + 2, axleX), bVy + 23, 52, pal.metalDark, MAT_METAL);
    stampToothedGearOrWaterwheel(vol, wx, bVy + 22, 51, 15, 4, 'x', pal, { waterwheel: true });
  }

  // Rooftop roaring copper fire-cauldrons & molten slag channels in apron
  for (const bx of [34, 85]) {
    vol.box(bx, bVy + 56, 70, bx + 5, bVy + 65, 75, pal.metalSecondary, MAT_METAL);
    vol.box(bx + 1, bVy + 65, 71, bx + 4, bVy + 68, 74, pal.brazierGlow, MAT_EMISSIVE);
  }
  vol.box(32, bVy, 82, 42, bVy, 85, pal.brazierGlow, MAT_EMISSIVE);
  vol.box(80, bVy, 82, 90, bVy, 85, pal.brazierGlow, MAT_EMISSIVE);

  carveGrandCapitalPortal(vol, '+z', 78, 3, 61, bVy, 12, 28, pal);
  carveGrandCapitalPortal(vol, '-z', 24, 3, 61, bVy, 12, 28, pal);
  stampCapitalWindowBankZ(vol, 78, [38, 84], bVy + 36, bVy + 46, 1, pal);
  stampCapitalWindowBankZ(vol, 24, [38, 84], bVy + 36, bVy + 46, -1, pal);
  stampCapitalWindowBankX(vol, 26, [34, 68], bVy + 36, bVy + 46, -1, pal);
  stampCapitalWindowBankX(vol, 97, [34, 68], bVy + 36, bVy + 46, 1, pal);
  stampPlazaPromenadeAccents(vol, 16, 24, 107, 82, pal);
}

function sculptIvBrassGearClocktower(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 10, 12, 101, 89, pal);

  // 2-story clockwork assembly hall wing (east, x=42..95)
  stampCapitalHallShell(vol, 42, bVy, 20, 95, bVy + 40, 78, pal, {
    wallThick: 3,
    floorSlabVys: [bVy + 20],
  });
  stampCapitalRoof(vol, 42, 20, 95, 78, bVy + 41, pal, { style: 'ironvein', ridgeAlongZ: false, overhang: 3 });

  // Tall riveted basalt steam-gear tower (west, x=14..42) + interlocking brass gears & copper steam risers
  stampCapitalHallShell(vol, 14, bVy, 22, 42, bVy + 70, 78, pal, {
    wallThick: 3,
    floorSlabVys: [bVy + 24, bVy + 48],
  });
  // Pair of interlocking toothed brass steam gears mounted on South tower facade (z=79..80)
  vol.box(23, bVy + 51, 78, 25, bVy + 53, 80, pal.metalDark, MAT_METAL);
  stampToothedGearOrWaterwheel(vol, 24, bVy + 52, 79, 9, 2, 'z', pal);
  vol.box(33, bVy + 41, 78, 35, bVy + 43, 80, pal.metalDark, MAT_METAL);
  stampToothedGearOrWaterwheel(vol, 34, bVy + 42, 79, 6, 2, 'z', pal);
  vol.box(23, bVy + 51, 81, 25, bVy + 53, 81, pal.windowGlow, MAT_EMISSIVE);

  // Copper steam riser conduits along corner + cupola dome
  vol.box(14, bVy + 4, 79, 16, bVy + 66, 80, pal.metalSecondary, MAT_METAL);
  stampSteppedCrownDome(vol, 28, 50, bVy + 71, 13, 16, pal, { metallic: true });

  // Counterweight freight hoist platform on East flank
  vol.box(92, bVy + 28, 78, 97, bVy + 30, 86, pal.metalDark, MAT_METAL);
  vol.box(94, bVy + 4, 85, 95, bVy + 28, 86, pal.metalDark, MAT_METAL);
  vol.box(90, bVy, 80, 97, bVy + 4, 86, pal.timberDark);

  carveGrandCapitalPortal(vol, '+z', 78, 3, 67, bVy, 11, 28, pal);
  stampCapitalWindowBankZ(vol, 78, [50, 84], bVy + 26, bVy + 36, 1, pal);
  stampCapitalWindowBankZ(vol, 20, [52, 70, 86], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankX(vol, 14, [36, 62], bVy + 10, bVy + 20, -1, pal);
  stampCapitalWindowBankX(vol, 14, [36, 62], bVy + 34, bVy + 44, -1, pal);
  stampCapitalWindowBankX(vol, 95, [34, 50, 66], bVy + 8, bVy + 18, 1, pal);
  stampPlazaPromenadeAccents(vol, 14, 20, 97, 82, pal);
}

function sculptIvRedanvilPrimeForge(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 10, 12, 117, 101, pal);

  // Grand 3-story red-copper roofed prime forge cathedral
  stampCapitalHallShell(vol, 26, bVy, 20, 101, bVy + 52, 82, pal, {
    wallThick: 3,
    floorSlabVys: [bVy + 24, bVy + 40],
  });
  stampCapitalRoof(vol, 26, 20, 101, 82, bVy + 53, pal, { style: 'ironvein', overhang: 3, pitch: 0.44 });

  // Twin towering blast-furnace chimney stacks flanking main hall
  for (const [cx0, cx1] of [[14, 26], [101, 113]]) {
    stampCapitalHallShell(vol, cx0, bVy, 32, cx1, bVy + 76, 64, pal, { wallThick: 3 });
    vol.box(cx0 - 1, bVy + 76, 30, cx1 + 1, bVy + 78, 66, pal.metalDark, MAT_METAL);
    vol.box(cx0 + 2, bVy + 78, 36, cx1 - 2, bVy + 81, 60, pal.brazierGlow, MAT_EMISSIVE);
  }

  // Monumental runed red-copper anvil plinth in forecourt + glowing molten-bronze channels
  vol.box(55, bVy, 88, 72, bVy + 4, 96, pal.plinthTrim);
  vol.box(58, bVy + 5, 90, 69, bVy + 10, 94, pal.metalSecondary, MAT_METAL);
  vol.box(53, bVy + 11, 89, 74, bVy + 14, 95, pal.domeGoldA, MAT_METAL);
  vol.box(62, bVy + 12, 95, 65, bVy + 13, 95, pal.featureA); // Veinsilver rune inlay
  vol.box(32, bVy, 86, 52, bVy, 88, pal.brazierGlow, MAT_EMISSIVE);
  vol.box(75, bVy, 86, 95, bVy, 88, pal.brazierGlow, MAT_EMISSIVE);

  carveGrandCapitalPortal(vol, '+z', 82, 3, 63, bVy, 12, 28, pal);
  stampCapitalWindowBankZ(vol, 82, [38, 88], bVy + 8, bVy + 18, 1, pal);
  stampCapitalWindowBankZ(vol, 82, [38, 88], bVy + 30, bVy + 40, 1, pal);
  stampCapitalWindowBankZ(vol, 20, [38, 54, 72, 88], bVy + 10, bVy + 20, -1, pal);
  stampCapitalWindowBankX(vol, 14, [40, 56], bVy + 12, bVy + 24, -1, pal);
  stampCapitalWindowBankX(vol, 113, [40, 56], bVy + 12, bVy + 24, 1, pal);
  stampPlazaPromenadeAccents(vol, 14, 20, 113, 96, pal);
}

function sculptIvVeinsilverAssayVault(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 10, 12, 101, 93, pal);

  // Heavy stepped basalt treasury & Veinsilver assay exchange hall
  stampCapitalHallShell(vol, 16, bVy, 18, 95, bVy + 50, 82, pal, {
    wallThick: 3,
    floorSlabVys: [bVy + 24],
  });
  stampCapitalRoof(vol, 16, 18, 95, 82, bVy + 51, pal, { style: 'ironvein', overhang: 3, pitch: 0.44 });

  // Verdigris bronze crown vault + luminous Veinsilver cyan-silver ore vein inlays on pilasters
  stampSteppedOctagonalDrum(vol, 55, 50, bVy + 55, bVy + 68, 16, pal);
  stampSteppedCrownDome(vol, 55, 50, bVy + 69, 17, 15, pal, {
    metallic: true,
    primaryHex: pal.domeGoldB,
    secondaryHex: pal.roofRidge,
  });
  for (const vx of [28, 40, 70, 82]) {
    vol.box(vx, bVy + 6, 83, vx + 1, bVy + 44, 83, pal.featureA);
    vol.box(vx, bVy + 22, 83, vx + 1, bVy + 26, 83, pal.featureB);
  }
  // Rear mine-cart rail gate spurs
  vol.box(48, bVy, 12, 49, bVy, 18, pal.metalDark, MAT_METAL);
  vol.box(61, bVy, 12, 62, bVy, 18, pal.metalDark, MAT_METAL);

  carveGrandCapitalPortal(vol, '+z', 82, 3, 55, bVy, 11, 28, pal);
  stampCapitalWindowBankZ(vol, 82, [32, 78], bVy + 30, bVy + 40, 1, pal);
  stampCapitalWindowBankZ(vol, 18, [30, 46, 64, 80], bVy + 10, bVy + 20, -1, pal);
  stampCapitalWindowBankZ(vol, 18, [34, 76], bVy + 30, bVy + 40, -1, pal);
  stampCapitalWindowBankX(vol, 16, [32, 50, 68], bVy + 10, bVy + 20, -1, pal);
  stampCapitalWindowBankX(vol, 95, [32, 50, 68], bVy + 10, bVy + 20, 1, pal);
  stampPlazaPromenadeAccents(vol, 16, 18, 95, 84, pal);
}

function sculptIvGraniteTwinCauseway(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 10, 12, 113, 93, pal, { throughPassage: true });

  // Twin copper-riveted granite bastion towers flanking the mountain causeway gate
  for (const [tx0, tx1] of [[14, 42], [81, 109]]) {
    stampCapitalHallShell(vol, tx0, bVy, 20, tx1, bVy + 62, 82, pal, {
      wallThick: 3,
      floorSlabVys: [bVy + 22, bVy + 44],
    });
    stampCapitalRoof(vol, tx0, 20, tx1, 82, bVy + 63, pal, { style: 'ironvein', ridgeAlongZ: true, overhang: 2 });
    const midX = (tx0 + tx1) >> 1;
    vol.box(midX - 2, bVy + 70, 48, midX + 2, bVy + 75, 53, pal.metalDark, MAT_METAL);
    vol.box(midX - 1, bVy + 75, 49, midX + 1, bVy + 78, 52, pal.brazierGlow, MAT_EMISSIVE);
  }

  // Heavy spanned granite bridge gallery over the central caravan thoroughfare
  stampCapitalHallShell(vol, 42, bVy, 26, 81, bVy + 48, 76, pal, {
    wallThick: 3,
    floorSlabVys: [bVy + 30],
  });
  stampCapitalRoof(vol, 42, 26, 81, 76, bVy + 49, pal, { style: 'ironvein', overhang: 2, dormer: false });

  carveGrandCapitalPortal(vol, '+z', 76, 3, 61, bVy, 12, 28, pal);
  carveGrandCapitalPortal(vol, '-z', 26, 3, 61, bVy, 12, 28, pal);
  // Iron portcullis teeth under lintel (strictly above clear doorway height y=3.50m!)
  for (let px = 52; px <= 70; px += 4) {
    vol.box(px, bVy + 28, 77, px + 1, bVy + 29, 78, pal.metalDark, MAT_METAL);
  }

  stampCapitalWindowBankZ(vol, 82, [28, 95], bVy + 12, bVy + 22, 1, pal);
  stampCapitalWindowBankZ(vol, 76, [52, 70], bVy + 34, bVy + 44, 1, pal);
  stampCapitalWindowBankZ(vol, 20, [28, 95], bVy + 12, bVy + 22, -1, pal);
  stampCapitalWindowBankX(vol, 14, [34, 51, 68], bVy + 12, bVy + 22, -1, pal);
  stampCapitalWindowBankX(vol, 109, [34, 51, 68], bVy + 12, bVy + 22, 1, pal);
  stampPlazaPromenadeAccents(vol, 14, 20, 109, 82, pal);
}

function sculptIvStoneVaultAlehall(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 10, 12, 101, 93, pal);

  // Main 2-story ribbed granite brewery hall + East L-wing hearth roast gallery
  stampCapitalHallShell(vol, 16, bVy, 18, 89, bVy + 40, 70, pal, {
    wallThick: 3,
    floorSlabVys: [bVy + 22],
  });
  stampCapitalRoof(vol, 16, 18, 89, 70, bVy + 41, pal, { style: 'ironvein', overhang: 3 });

  stampCapitalHallShell(vol, 68, bVy, 68, 95, bVy + 28, 86, pal, { wallThick: 3 });
  stampCapitalRoof(vol, 68, 68, 95, 86, bVy + 29, pal, { style: 'ironvein', ridgeAlongZ: true, overhang: 2 });

  // Gleaming copper brew-kettle stack & stacked oak ale barrels on West terrace
  vol.box(20, bVy, 74, 29, bVy + 10, 82, pal.metalSecondary, MAT_METAL);
  vol.box(22, bVy + 11, 76, 27, bVy + 18, 80, pal.metalPrimary, MAT_METAL);
  vol.box(32, bVy, 76, 39, bVy + 5, 82, pal.timberLight);

  carveGrandCapitalPortal(vol, '+z', 70, 3, 47, bVy, 11, 28, pal);
  stampCapitalWindowBankZ(vol, 70, [26], bVy + 8, bVy + 18, 1, pal);
  stampCapitalWindowBankZ(vol, 70, [28, 60], bVy + 26, bVy + 36, 1, pal);
  stampCapitalWindowBankZ(vol, 18, [28, 44, 60, 76], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankX(vol, 16, [30, 44, 58], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankX(vol, 95, [76], bVy + 8, bVy + 18, 1, pal);
  stampCapitalWindowBankX(vol, 89, [30, 48], bVy + 8, bVy + 18, 1, pal);
  stampPlazaPromenadeAccents(vol, 16, 18, 95, 86, pal);
}

/* ============================================================================
 * 4. Frostgate Citadel (`capital_ironthorn_frostgate`) — 6 V2 Sculptors
 * ========================================================================== */

function sculptFgBasaltMusterPlatform(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 10, 12, 101, 93, pal);

  // Rear 2-story froststone frontier command hall
  stampCapitalHallShell(vol, 16, bVy, 16, 95, bVy + 38, 56, pal, {
    wallThick: 3,
    floorSlabVys: [bVy + 20],
  });
  stampCapitalRoof(vol, 16, 16, 95, 56, bVy + 39, pal, { style: 'frostgate', overhang: 3, pitch: 0.68 });

  // Elevated iron-studded basalt review dais + crenellations + 4 roaring iron fire-braziers & crimson standards
  vol.box(18, bVy, 57, 93, bVy + 6, 86, pal.plinthMid);
  vol.box(20, bVy + 6, 59, 91, bVy + 6, 84, pal.plinthTrim);
  stampCrenellatedBattlements(vol, 18, 58, 93, 86, bVy + 6, pal);
  // Clear central muster stair gap through front battlement
  vol.clearBox(43, bVy + 6, 84, 68, bVy + 12, 87);

  for (const [bx, bz] of [[22, 62], [86, 62], [22, 80], [86, 80]]) {
    vol.box(bx, bVy + 7, bz, bx + 3, bVy + 12, bz + 3, pal.metalDark, MAT_METAL);
    vol.box(bx, bVy + 13, bz, bx + 3, bVy + 15, bz + 3, pal.brazierGlow, MAT_EMISSIVE);
    vol.box(bx, bVy + 7, bz - 2, bx + 1, bVy + 24, bz - 1, pal.timberDark);
    vol.box(bx + 2, bVy + 16, bz - 2, bx + 3, bVy + 23, bz - 2, pal.bannerPrimary);
  }

  carveGrandCapitalPortal(vol, '+z', 56, 3, 55, bVy + 6, 11, 28, pal);
  stampCapitalWindowBankZ(vol, 56, [30, 80], bVy + 10, bVy + 20, 1, pal);
  stampCapitalWindowBankZ(vol, 16, [28, 46, 64, 82], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankZ(vol, 16, [32, 78], bVy + 24, bVy + 32, -1, pal);
  stampCapitalWindowBankX(vol, 16, [28, 44], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankX(vol, 95, [28, 44], bVy + 8, bVy + 18, 1, pal);
  stampPlazaPromenadeAccents(vol, 16, 16, 95, 86, pal);
}

function sculptFgBeastHuntMonument(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 12, 12, 95, 93, pal);

  // Rear 2-story snow-laden slate expedition archive & memorial cloister
  stampCapitalHallShell(vol, 16, bVy, 16, 91, bVy + 36, 52, pal, {
    wallThick: 3,
    floorSlabVys: [bVy + 20],
  });
  stampCapitalRoof(vol, 16, 16, 91, 52, bVy + 37, pal, { style: 'frostgate', overhang: 3, pitch: 0.72 });

  // Central dark-iron expedition stele plinth + sweeping sculpted ivory megafauna horn crown
  vol.box(38, bVy, 60, 69, bVy + 6, 84, pal.plinthDark);
  vol.box(42, bVy + 6, 64, 65, bVy + 10, 80, pal.domeGoldA); // snowdrift ledge
  vol.box(48, bVy + 10, 68, 59, bVy + 44, 76, pal.metalDark, MAT_METAL);

  // Twin curved ivory beast-horn trophy arches flanking stele summit via sculptTaperedSpine
  stampLivingTimberSpine(
    vol,
    [
      { x: 48, y: bVy + 34, z: 72, rx: 2.4, rz: 2.4, color: pal.featureA },
      { x: 38, y: bVy + 42, z: 73, rx: 1.8, rz: 1.8, color: pal.featureA },
      { x: 34, y: bVy + 52, z: 75, rx: 1.0, rz: 1.0, color: pal.awningCream },
    ],
    pal
  );
  stampLivingTimberSpine(
    vol,
    [
      { x: 59, y: bVy + 34, z: 72, rx: 2.4, rz: 2.4, color: pal.featureA },
      { x: 69, y: bVy + 42, z: 73, rx: 1.8, rz: 1.8, color: pal.featureA },
      { x: 73, y: bVy + 52, z: 75, rx: 1.0, rz: 1.0, color: pal.awningCream },
    ],
    pal
  );
  vol.box(50, bVy + 45, 70, 57, bVy + 50, 74, pal.brazierGlow, MAT_EMISSIVE);

  carveGrandCapitalPortal(vol, '+z', 52, 3, 53, bVy, 11, 28, pal);
  stampCapitalWindowBankZ(vol, 52, [28, 78], bVy + 8, bVy + 18, 1, pal);
  stampCapitalWindowBankZ(vol, 16, [28, 44, 62, 78], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankX(vol, 16, [28, 40], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankX(vol, 91, [28, 40], bVy + 8, bVy + 18, 1, pal);
  stampPlazaPromenadeAccents(vol, 16, 16, 91, 86, pal);
}

function sculptFgThreeTierBeaconKeep(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 12, 12, 111, 105, pal);

  // Tier 1 battered frost-slate fortress base + snow-crested rampart walk & crenellations
  stampCapitalHallShell(vol, 18, bVy, 20, 105, bVy + 30, 92, pal, { wallThick: 3 });
  vol.box(17, bVy + 31, 19, 106, bVy + 31, 93, pal.plinthTrim);
  stampCrenellatedBattlements(vol, 17, 19, 106, 93, bVy + 32, pal);

  // Tier 2 garrison watchkeep + snow-crested rampart walk & crenellations
  stampCapitalHallShell(vol, 28, bVy + 32, 28, 95, bVy + 58, 84, pal, { wallThick: 3 });
  vol.box(27, bVy + 59, 27, 96, bVy + 59, 85, pal.plinthTrim);
  stampCrenellatedBattlements(vol, 27, 27, 96, 85, bVy + 60, pal);

  // Tier 3 crenellated signal deck + colossal iron-caged northpass beacon bonfire
  stampCapitalHallShell(vol, 40, bVy + 60, 40, 83, bVy + 80, 72, pal, { wallThick: 3 });
  vol.box(39, bVy + 80, 39, 84, bVy + 81, 73, pal.plinthTrim);
  stampCrenellatedBattlements(vol, 39, 39, 84, 73, bVy + 82, pal);
  vol.box(54, bVy + 81, 50, 69, bVy + 90, 62, pal.metalDark, MAT_METAL);
  vol.box(56, bVy + 88, 52, 67, bVy + 96, 60, pal.brazierGlow, MAT_EMISSIVE);

  carveGrandCapitalPortal(vol, '+z', 92, 3, 61, bVy, 12, 28, pal);
  stampCapitalWindowBankZ(vol, 92, [32, 90], bVy + 8, bVy + 20, 1, pal);
  stampCapitalWindowBankZ(vol, 84, [42, 61, 80], bVy + 40, bVy + 50, 1, pal);
  stampCapitalWindowBankZ(vol, 20, [32, 50, 72, 90], bVy + 8, bVy + 20, -1, pal);
  stampCapitalWindowBankX(vol, 18, [36, 56, 76], bVy + 8, bVy + 20, -1, pal);
  stampCapitalWindowBankX(vol, 105, [36, 56, 76], bVy + 8, bVy + 20, 1, pal);
  stampPlazaPromenadeAccents(vol, 18, 20, 105, 94, pal);
}

function sculptFgHeavyTimberHuntersHall(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 10, 12, 113, 97, pal);

  // Massive larch-log & steep snow-slate great trophy lodge + East tannery curing wing
  stampCapitalHallShell(vol, 16, bVy, 20, 89, bVy + 38, 84, pal, {
    wallThick: 3,
    timberFrame: true,
    floorSlabVys: [bVy + 22],
  });
  stampCapitalRoof(vol, 16, 20, 89, 84, bVy + 39, pal, {
    style: 'frostgate',
    ridgeAlongZ: true,
    overhang: 3,
    pitch: 0.78,
  });

  // East monster-hide tannery & tracking map room wing
  stampCapitalHallShell(vol, 86, bVy, 30, 109, bVy + 26, 78, pal, { wallThick: 3, timberFrame: true });
  stampCapitalRoof(vol, 86, 30, 109, 78, bVy + 27, pal, { style: 'frostgate', overhang: 2 });

  // Curved ivory megafauna beast-rib gable crest above grand entrance + stretched hide drying rack
  for (const dx of [-8, -4, 4, 8]) {
    stampLivingTimberSpine(
      vol,
      [
        { x: 52 + dx, y: bVy + 42, z: 84, rx: 1.4, rz: 1.4, color: pal.featureA },
        { x: 52 + Math.round(dx * 1.3), y: bVy + 52, z: 88, rx: 0.9, rz: 0.9, color: pal.awningCream },
      ],
      pal
    );
  }
  vol.box(92, bVy, 82, 105, bVy + 10, 83, pal.timberDark);
  vol.box(94, bVy + 2, 82, 103, bVy + 8, 83, pal.featureB);

  carveGrandCapitalPortal(vol, '+z', 84, 3, 52, bVy, 12, 28, pal);
  stampCapitalWindowBankZ(vol, 84, [28, 76], bVy + 8, bVy + 18, 1, pal);
  stampCapitalWindowBankZ(vol, 20, [28, 44, 60, 76], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankX(vol, 16, [34, 52, 70], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankX(vol, 109, [42, 64], bVy + 8, bVy + 18, 1, pal);
  stampPlazaPromenadeAccents(vol, 16, 20, 109, 86, pal);
}

function sculptFgHeatedStoneStables(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 10, 12, 105, 93, pal);

  // Thick-walled geothermal-heated stone stables + hayloft
  stampCapitalHallShell(vol, 16, bVy, 18, 72, bVy + 36, 76, pal, {
    wallThick: 3,
    floorSlabVys: [bVy + 20],
  });
  stampCapitalRoof(vol, 16, 18, 72, 76, bVy + 37, pal, { style: 'frostgate', overhang: 3 });

  // Master saddlery shed & fenced snow-cleared mount training paddock on East courtyard
  stampCapitalHallShell(vol, 72, bVy, 18, 99, bVy + 24, 46, pal, { wallThick: 3, timberFrame: true });
  stampCapitalRoof(vol, 72, 18, 99, 46, bVy + 25, pal, { style: 'frostgate', overhang: 2, dormer: false });

  vol.box(74, bVy, 48, 97, bVy, 80, pal.awningCream); // cleared sand paddock
  vol.box(74, bVy + 1, 79, 97, bVy + 4, 80, pal.timberDark);
  vol.box(96, bVy + 1, 48, 97, bVy + 4, 80, pal.timberDark);
  vol.box(76, bVy + 1, 50, 86, bVy + 4, 53, pal.featureB); // heated feed trough

  carveGrandCapitalPortal(vol, '+z', 76, 3, 44, bVy, 11, 28, pal);
  stampCapitalWindowBankZ(vol, 76, [24, 64], bVy + 8, bVy + 18, 1, pal);
  stampCapitalWindowBankZ(vol, 18, [26, 44, 62, 84], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankX(vol, 16, [30, 48, 64], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankX(vol, 99, [30], bVy + 8, bVy + 16, 1, pal);
  stampPlazaPromenadeAccents(vol, 16, 18, 99, 82, pal);
}

function sculptFgThickwallSupplyArmory(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 10, 12, 101, 93, pal);

  // Iron-strapped thick-wall lower supply vault + jettied timber-and-slate upper outfitter loft
  stampCapitalHallShell(vol, 18, bVy, 20, 93, bVy + 22, 78, pal, { wallThick: 3 });
  vol.box(16, bVy + 22, 18, 95, bVy + 24, 80, pal.timberDark);
  stampCapitalHallShell(vol, 16, bVy + 24, 18, 95, bVy + 44, 80, pal, {
    wallThick: 3,
    timberFrame: true,
  });
  stampCapitalRoof(vol, 16, 18, 95, 80, bVy + 45, pal, { style: 'frostgate', overhang: 3 });

  // Projecting upper-story pulley hoist beam (100% 6-connected!) + outdoor siege field-smithy hearth
  vol.box(52, bVy + 42, 80, 57, bVy + 44, 88, pal.timberDark);
  vol.box(54, bVy + 34, 87, 55, bVy + 42, 88, pal.metalDark, MAT_METAL);
  vol.box(20, bVy, 82, 29, bVy + 6, 87, pal.plinthDark);
  vol.box(23, bVy + 7, 84, 26, bVy + 9, 85, pal.brazierGlow, MAT_EMISSIVE);

  carveGrandCapitalPortal(vol, '+z', 78, 3, 55, bVy, 11, 28, pal);
  stampCapitalWindowBankZ(vol, 80, [30, 78], bVy + 30, bVy + 38, 1, pal);
  stampCapitalWindowBankZ(vol, 20, [30, 46, 64, 80], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankZ(vol, 18, [32, 78], bVy + 30, bVy + 38, -1, pal);
  stampCapitalWindowBankX(vol, 16, [32, 50, 66], bVy + 30, bVy + 38, -1, pal);
  stampCapitalWindowBankX(vol, 95, [32, 50, 66], bVy + 30, bVy + 38, 1, pal);
  stampPlazaPromenadeAccents(vol, 16, 18, 95, 86, pal);
}

/* ============================================================================
 * Exported 12 Descriptors (6 Ironvein + 6 Frostgate, 0.125m V2 dimensions)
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
    sx: 124, sy: 100, sz: 104,
    doorClearWidthM: 3.0,
    doorClearHeightM: 3.5,
    declaredPrimitives: 390,
    declaredVertices: 18000,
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
    sx: 112, sy: 112, sz: 100,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 270,
    declaredVertices: 18000,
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
    sx: 128, sy: 108, sz: 112,
    doorClearWidthM: 3.0,
    doorClearHeightM: 3.5,
    declaredPrimitives: 420,
    declaredVertices: 18000,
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
    sx: 112, sy: 108, sz: 104,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 270,
    declaredVertices: 18000,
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
    sx: 124, sy: 104, sz: 104,
    doorClearWidthM: 3.0,
    doorClearHeightM: 3.5,
    declaredPrimitives: 400,
    declaredVertices: 18000,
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
    sx: 112, sy: 88, sz: 104,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 250,
    declaredVertices: 18000,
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
    sx: 112, sy: 88, sz: 104,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 250,
    declaredVertices: 18000,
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
    sx: 108, sy: 84, sz: 104,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 240,
    declaredVertices: 18000,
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
    sx: 124, sy: 120, sz: 116,
    doorClearWidthM: 3.0,
    doorClearHeightM: 3.5,
    declaredPrimitives: 420,
    declaredVertices: 18000,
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
    sx: 124, sy: 96, sz: 108,
    doorClearWidthM: 3.0,
    doorClearHeightM: 3.5,
    declaredPrimitives: 380,
    declaredVertices: 18000,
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
    sx: 116, sy: 84, sz: 104,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 250,
    declaredVertices: 18000,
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
    sx: 112, sy: 92, sz: 104,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 260,
    declaredVertices: 18000,
    rarityTier: 3,
    buildingRole: 'expedition_armory',
    interactionPurpose: 'winter_quartermaster_outfitting',
    tags: ['grand_capital', 'frostgate', 'polity_ironthorn', 'supply_armory', 'winter_vault'],
    sculptFn: sculptFgThickwallSupplyArmory,
  },
];

export const IRONVEIN_AND_FROSTGATE_ENTRIES = Object.freeze(
  IRONVEIN_AND_FROSTGATE_SPECS.map((spec) => upgradeCapitalMastercraftEntry(createCapitalLandmarkDescriptor(spec)))
);
