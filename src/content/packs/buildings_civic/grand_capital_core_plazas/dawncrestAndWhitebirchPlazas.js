/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/dawncrestAndWhitebirchPlazas.js
 * 12 Grand Capital Core Plaza architectural kits for:
 * 1. Dawncrest Royal Capital (`capital_morningstar_dawncrest`, `polity_morningstar`, 6 kits)
 * 2. Whitebirch Sylvan Capital (`capital_emeraldbough_whitebirch`, `polity_emeraldbough`, 6 kits)
 *
 * Every kit uses 10-layer 4-side micro-voxel relief, >= 24 exposed distinct colors,
 * -2.50m anti-floating masonry skirt, doorClearWidthM >= 2.5m, doorClearHeightM >= 3.5m,
 * and complete `i18nKey`, `hubPlazaMeta`, and `discoveryMeta`.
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
 * 1. Dawncrest Royal Capital (`capital_morningstar_dawncrest`) — 6 Sculptors
 * ========================================================================== */

function sculptDcSunCrownChancery(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 5, 6, 58, 51, pal);

  // Central 2-story royal rotunda plinth hall + flanking treaty archive wings
  stampCapitalHallShell(vol, 14, bVy, 10, 49, bVy + 25, 44, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 13],
  });
  stampCapitalHallShell(vol, 6, bVy, 15, 15, bVy + 18, 40, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 10],
  });
  stampCapitalHallShell(vol, 48, bVy, 15, 57, bVy + 18, 40, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 10],
  });

  stampCapitalRoof(vol, 6, 15, 15, 40, bVy + 19, pal, { ridgeAlongZ: true, overhang: 1 });
  stampCapitalRoof(vol, 48, 15, 57, 40, bVy + 19, pal, { ridgeAlongZ: true, overhang: 1 });
  stampCapitalRoof(vol, 14, 10, 49, 44, bVy + 26, pal, { ridgeAlongZ: false, overhang: 2, pitch: 0.36 });

  // Six-column gilded portico & front treaty fountain basin
  for (const cx of [18, 24, 29, 34, 39, 45]) {
    vol.box(cx, bVy, 49, cx + 1, bVy + 15, 50, pal.pilasterStone);
    vol.set(cx, bVy + 15, 50, pal.metalPrimary, MAT_METAL);
  }
  vol.box(17, bVy + 16, 44, 46, bVy + 18, 50, pal.plinthTrim);
  stampCapitalRoof(vol, 18, 44, 45, 50, bVy + 19, pal, { ridgeAlongZ: false, overhang: 1, dormer: false, chimney: false });

  // Stepped octagonal clerestory drum & gilded sun-crown dome
  stampSteppedOctagonalDrum(vol, 31, 27, bVy + 28, bVy + 36, 10, pal);
  stampCapitalWindowBankZ(vol, 37, [28, 31, 34], bVy + 30, bVy + 34, 1, pal, { planter: false });
  stampCapitalWindowBankZ(vol, 17, [28, 31, 34], bVy + 30, bVy + 34, -1, pal, { planter: false });
  stampSteppedCrownDome(vol, 31, 27, bVy + 37, 11, 10, pal, { metallic: true });

  carveGrandCapitalPortal(vol, '+z', 44, 2, 31, bVy, 6, 14, pal);
  stampCapitalWindowBankZ(vol, 44, [20, 43], bVy + 4, bVy + 9, 1, pal);
  stampCapitalWindowBankZ(vol, 44, [20, 43], bVy + 16, bVy + 21, 1, pal);
  stampCapitalWindowBankZ(vol, 10, [20, 27, 36, 43], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankZ(vol, 10, [20, 31, 43], bVy + 16, bVy + 21, -1, pal);
  stampCapitalWindowBankX(vol, 6, [21, 28, 35], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankX(vol, 57, [21, 28, 35], bVy + 4, bVy + 9, 1, pal);
  stampPlazaPromenadeAccents(vol, 6, 10, 57, 50, pal);
}

function sculptDcSundialObeliskFountain(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 5, 5, 46, 44, pal);

  // Rear 2-story royal proclamation colonnade hall
  stampCapitalHallShell(vol, 7, bVy, 7, 44, bVy + 18, 23, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 10],
  });
  stampCapitalRoof(vol, 7, 7, 44, 23, bVy + 19, pal, { ridgeAlongZ: false, overhang: 2 });

  // Flanking banner colonnade wings framing the sunlit fountain court
  for (const [wx0, wx1] of [[7, 12], [39, 44]]) {
    stampCapitalHallShell(vol, wx0, bVy, 23, wx1, bVy + 12, 41, pal, { wallThick: 1 });
    stampCapitalRoof(vol, wx0, 23, wx1, 41, bVy + 13, pal, { ridgeAlongZ: true, overhang: 1, dormer: false, chimney: false });
  }

  // Central octagonal stepped limestone fountain basin + towering gilded sundial obelisk
  stampSteppedOctagonalDrum(vol, 25, 33, bVy, bVy + 2, 8, pal, { hollow: false });
  vol.box(20, bVy + 2, 28, 30, bVy + 2, 38, pal.featureA);
  vol.box(23, bVy + 2, 31, 27, bVy + 6, 35, pal.plinthTrim);
  vol.box(24, bVy + 7, 32, 26, bVy + 22, 34, pal.pilasterStone);
  vol.box(24, bVy + 23, 32, 26, bVy + 26, 34, pal.domeGoldA, MAT_METAL);
  vol.box(25, bVy + 27, 33, 25, bVy + 30, 33, pal.metalPrimary, MAT_METAL);
  vol.set(25, bVy + 30, 33, pal.brazierGlow, MAT_EMISSIVE);

  carveGrandCapitalPortal(vol, '+z', 23, 2, 25, bVy, 6, 14, pal);
  stampCapitalWindowBankZ(vol, 23, [14, 37], bVy + 4, bVy + 9, 1, pal);
  stampCapitalWindowBankZ(vol, 7, [14, 22, 29, 37], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankZ(vol, 7, [16, 35], bVy + 12, bVy + 16, -1, pal);
  stampCapitalWindowBankX(vol, 7, [14, 30, 37], bVy + 4, bVy + 8, -1, pal);
  stampCapitalWindowBankX(vol, 44, [14, 30, 37], bVy + 4, bVy + 8, 1, pal);
  stampPlazaPromenadeAccents(vol, 7, 7, 44, 41, pal);
}

function sculptDcKnightsConcordKeep(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 5, 6, 56, 50, pal);

  // Main 3-story sandstone chapterhouse keep
  stampCapitalHallShell(vol, 12, bVy, 9, 49, bVy + 28, 38, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 10, bVy + 20],
  });
  stampCapitalRoof(vol, 12, 9, 49, 38, bVy + 29, pal, { ridgeAlongZ: false, overhang: 2 });

  // Twin projecting front heraldic corner bastion turrets with crenellations & banners
  for (const [tx0, tx1] of [[7, 16], [45, 54]]) {
    stampCapitalHallShell(vol, tx0, bVy, 34, tx1, bVy + 33, 45, pal, {
      wallThick: 2,
      floorSlabVys: [bVy + 12, bVy + 23],
    });
    for (let vx = tx0; vx <= tx1; vx += 2) {
      vol.set(vx, bVy + 34, 34, pal.pilasterStone);
      vol.set(vx, bVy + 34, 45, pal.pilasterStone);
    }
    stampCapitalRoof(vol, tx0 + 1, 35, tx1 - 1, 44, bVy + 34, pal, { ridgeAlongZ: true, overhang: 1, dormer: false, chimney: false });
    vol.box((tx0 + tx1) >> 1, bVy + 16, 46, (tx0 + tx1) >> 1, bVy + 26, 46, pal.bannerPrimary);
    vol.set((tx0 + tx1) >> 1, bVy + 21, 46, pal.bannerSecondary);
  }

  // Cantilevered tournament viewing gallery & fenced sparring weapon racks
  vol.box(17, bVy + 11, 39, 44, bVy + 12, 43, pal.timberDark);
  vol.box(17, bVy + 13, 43, 44, bVy + 14, 43, pal.plinthTrim);
  for (const cx of [19, 42]) vol.box(cx, bVy, 42, cx + 1, bVy + 10, 43, pal.pilasterStone);

  carveGrandCapitalPortal(vol, '+z', 38, 2, 30, bVy, 6, 14, pal);
  stampCapitalWindowBankZ(vol, 38, [20, 41], bVy + 15, bVy + 20, 1, pal);
  stampCapitalWindowBankZ(vol, 38, [20, 30, 41], bVy + 23, bVy + 27, 1, pal);
  stampCapitalWindowBankZ(vol, 9, [18, 26, 35, 43], bVy + 5, bVy + 10, -1, pal);
  stampCapitalWindowBankZ(vol, 9, [18, 30, 43], bVy + 16, bVy + 21, -1, pal);
  stampCapitalWindowBankX(vol, 12, [16, 25], bVy + 5, bVy + 10, -1, pal);
  stampCapitalWindowBankX(vol, 49, [16, 25], bVy + 5, bVy + 10, 1, pal);
  stampPlazaPromenadeAccents(vol, 7, 9, 54, 46, pal);
}

function sculptDcVaultedGrainArcade(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 5, 5, 50, 44, pal);

  // Twin-nave vaulted grain exchange hall with raised clerestory monitor
  stampCapitalHallShell(vol, 7, bVy, 8, 48, bVy + 19, 41, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 11],
  });
  stampCapitalRoof(vol, 7, 8, 48, 41, bVy + 20, pal, { ridgeAlongZ: true, overhang: 2, pitch: 0.48 });

  // Raised central clerestory lantern gallery
  stampCapitalHallShell(vol, 19, bVy + 21, 13, 36, bVy + 27, 36, pal, { wallThick: 1 });
  stampCapitalRoof(vol, 19, 13, 36, 36, bVy + 28, pal, { ridgeAlongZ: true, overhang: 1, dormer: false });

  // Drive-through caravan weighbridge portals (+Z and -Z) + bronze assay scales & golden grain bins
  carveGrandCapitalPortal(vol, '+z', 41, 2, 27, bVy, 6, 14, pal);
  carveGrandCapitalPortal(vol, '-z', 8, 2, 27, bVy, 6, 14, pal);
  vol.box(23, bVy, 20, 32, bVy, 29, pal.metalSecondary, MAT_METAL);
  vol.box(11, bVy, 16, 15, bVy + 3, 22, pal.timberLight);
  vol.box(12, bVy + 3, 17, 14, bVy + 4, 21, pal.bannerSecondary);

  stampCapitalWindowBankZ(vol, 41, [13, 42], bVy + 4, bVy + 9, 1, pal);
  stampCapitalWindowBankZ(vol, 41, [13, 42], bVy + 13, bVy + 17, 1, pal);
  stampCapitalWindowBankZ(vol, 8, [13, 42], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankX(vol, 7, [15, 24, 33], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankX(vol, 48, [15, 24, 33], bVy + 4, bVy + 9, 1, pal);
  stampPlazaPromenadeAccents(vol, 7, 8, 48, 41, pal);
}

function sculptDcBelfryTapestryAtelier(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 5, 6, 48, 44, pal);

  // 2-story jettied tapestry atelier wing (east) + rooftop silk-tapestry drying frame
  stampCapitalHallShell(vol, 19, bVy, 10, 45, bVy + 11, 39, pal, { wallThick: 2 });
  vol.box(18, bVy + 11, 9, 46, bVy + 12, 40, pal.timberDark);
  stampCapitalHallShell(vol, 18, bVy + 12, 9, 46, bVy + 22, 40, pal, {
    wallThick: 2,
    timberFrame: true,
  });
  stampCapitalRoof(vol, 18, 9, 36, 40, bVy + 23, pal, { ridgeAlongZ: true, overhang: 2 });

  // Open rooftop tapestry-drying terrace on x=37..45
  vol.box(37, bVy + 23, 12, 45, bVy + 23, 37, pal.plinthTrim);
  for (const pz of [16, 28]) {
    vol.box(38, bVy + 24, pz, 38, bVy + 30, pz, pal.timberDark);
    vol.box(44, bVy + 24, pz, 44, bVy + 30, pz, pal.timberDark);
    vol.box(38, bVy + 30, pz, 44, bVy + 30, pz, pal.timberDark);
    vol.box(39, bVy + 26, pz, 41, bVy + 29, pz, pal.bannerPrimary);
    vol.box(42, bVy + 26, pz, 43, bVy + 29, pz, pal.bannerSecondary);
  }

  // Tall 4-sided stone carillon clock-belfry tower (west, x=7..19)
  stampCapitalHallShell(vol, 7, bVy, 12, 19, bVy + 34, 38, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 12, bVy + 24],
  });
  // Gilded clock dial + open belfry arches with bronze carillon bell
  vol.box(11, bVy + 26, 39, 15, bVy + 30, 39, pal.domeGoldA, MAT_METAL);
  vol.set(13, bVy + 28, 39, pal.metalDark, MAT_METAL);
  vol.box(8, bVy + 34, 25, 18, bVy + 34, 25, pal.timberDark);
  vol.box(12, bVy + 31, 24, 14, bVy + 33, 26, pal.metalPrimary, MAT_METAL);
  stampSteppedCrownDome(vol, 13, 25, bVy + 35, 6, 8, pal, { metallic: true });

  carveGrandCapitalPortal(vol, '+z', 39, 2, 29, bVy, 6, 14, pal);
  stampCapitalWindowBankZ(vol, 40, [24, 35, 42], bVy + 15, bVy + 19, 1, pal);
  stampCapitalWindowBankZ(vol, 9, [24, 33, 41], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankX(vol, 7, [18, 30], bVy + 5, bVy + 10, -1, pal);
  stampCapitalWindowBankX(vol, 7, [18, 30], bVy + 17, bVy + 22, -1, pal);
  stampCapitalWindowBankX(vol, 46, [17, 25, 33], bVy + 15, bVy + 19, 1, pal);
  stampPlazaPromenadeAccents(vol, 7, 9, 46, 40, pal);
}

function sculptDcTwinArchRivergate(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 5, 6, 56, 46, pal);

  // Shimmering river canal bed carved shallowly into apron under twin watergate arches
  vol.box(17, bVy, 6, 26, bVy, 46, pal.featureA);
  vol.box(35, bVy, 6, 44, bVy, 46, pal.featureA);

  // Massive piered stone rivergate structure spanning both barge channels + central customs pier
  stampCapitalHallShell(vol, 7, bVy, 11, 54, bVy + 24, 41, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 14],
  });
  stampCapitalRoof(vol, 7, 11, 54, 41, bVy + 25, pal, { ridgeAlongZ: false, overhang: 2 });

  // Twin barge arches + central traveler gateway
  vol.box(18, bVy + 1, 9, 25, bVy + 11, 43, 0);
  vol.box(36, bVy + 1, 9, 43, bVy + 11, 43, 0);
  carveGrandCapitalPortal(vol, '+z', 41, 2, 30, bVy, 5, 14, pal);
  carveGrandCapitalPortal(vol, '-z', 11, 2, 30, bVy, 5, 14, pal);

  // Projecting oak barge-loading crane jib on East pier
  vol.box(50, bVy + 16, 42, 51, bVy + 17, 47, pal.timberDark);
  vol.box(50, bVy + 11, 47, 50, bVy + 15, 47, pal.metalDark, MAT_METAL);
  vol.box(49, bVy + 9, 46, 51, bVy + 10, 48, pal.propAccent);

  stampCapitalWindowBankZ(vol, 41, [12, 21, 39, 49], bVy + 16, bVy + 21, 1, pal);
  stampCapitalWindowBankZ(vol, 11, [12, 21, 39, 49], bVy + 16, bVy + 21, -1, pal);
  stampCapitalWindowBankX(vol, 7, [18, 26, 34], bVy + 5, bVy + 10, -1, pal);
  stampCapitalWindowBankX(vol, 54, [18, 26, 34], bVy + 5, bVy + 10, 1, pal);
  stampPlazaPromenadeAccents(vol, 7, 11, 54, 43, pal);
}

/* ============================================================================
 * 2. Whitebirch Sylvan Capital (`capital_emeraldbough_whitebirch`) — 6 Sculptors
 * ========================================================================== */

function sculptWbRootwovenCouncilSpire(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 6, 6, 55, 51, pal);

  // Intertwined living white-birch giant root buttresses anchoring the 4 corners
  for (const [rx, rz, dx, dz] of [[8, 9, 1, 1], [53, 9, -1, 1], [8, 48, 1, -1], [53, 48, -1, -1]]) {
    for (let step = 0; step < 7; step += 1) {
      vol.box(rx + dx * step, bVy + step * 2, rz + dz * step, rx + dx * step + 1, bVy + step * 2 + 2, rz + dz * step + 1, pal.pilasterStone);
    }
  }

  // Tier 1 & Tier 2 woven whitebirch council hall + emerald leaf eaves
  stampCapitalHallShell(vol, 11, bVy, 11, 50, bVy + 14, 45, pal, { wallThick: 2, timberFrame: true });
  stampCapitalRoof(vol, 11, 11, 50, 45, bVy + 15, pal, { style: 'whitebirch', overhang: 2, pitch: 0.35, chimney: false });

  stampCapitalHallShell(vol, 16, bVy + 17, 16, 45, bVy + 28, 40, pal, { wallThick: 2, timberFrame: true });
  stampCapitalRoof(vol, 16, 16, 45, 40, bVy + 29, pal, { style: 'whitebirch', overhang: 2, pitch: 0.4, chimney: false });

  // Tier 3 canopy star-reading terrace + emerald leaf spire crown
  stampSteppedOctagonalDrum(vol, 30, 28, bVy + 32, bVy + 39, 9, pal);
  stampSteppedCrownDome(vol, 30, 28, bVy + 40, 10, 9, pal, { metallic: false });

  carveGrandCapitalPortal(vol, '+z', 45, 2, 30, bVy, 6, 14, pal);
  stampCapitalWindowBankZ(vol, 45, [17, 43], bVy + 4, bVy + 10, 1, pal);
  stampCapitalWindowBankZ(vol, 40, [22, 30, 38], bVy + 20, bVy + 25, 1, pal);
  stampCapitalWindowBankZ(vol, 11, [17, 26, 35, 43], bVy + 4, bVy + 10, -1, pal);
  stampCapitalWindowBankX(vol, 11, [18, 28, 38], bVy + 4, bVy + 10, -1, pal);
  stampCapitalWindowBankX(vol, 50, [18, 28, 38], bVy + 4, bVy + 10, 1, pal);
  stampPlazaPromenadeAccents(vol, 10, 11, 51, 46, pal);
}

function sculptWbCanopyLanternBridge(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 5, 6, 52, 42, pal);

  // Clear sylvan stream flowing beneath the bridge span
  vol.box(21, bVy, 6, 36, bVy, 42, pal.featureA);

  // Twin living-birch bridge towers (West x=7..20, East x=37..50)
  for (const [tx0, tx1] of [[7, 20], [37, 50]]) {
    stampCapitalHallShell(vol, tx0, bVy, 10, tx1, bVy + 23, 38, pal, {
      wallThick: 2,
      timberFrame: true,
      floorSlabVys: [bVy + 12],
    });
    stampCapitalRoof(vol, tx0, 10, tx1, 38, bVy + 24, pal, { style: 'whitebirch', ridgeAlongZ: true, overhang: 2, chimney: false });
  }

  // Arched suspended timber canopy gallery connecting the twin towers + glowing moon lanterns
  vol.box(20, bVy + 12, 14, 37, bVy + 13, 34, pal.timberLight);
  stampCapitalHallShell(vol, 20, bVy + 13, 15, 37, bVy + 21, 33, pal, { wallThick: 1, timberFrame: true });
  stampCapitalRoof(vol, 20, 15, 37, 33, bVy + 22, pal, { style: 'whitebirch', ridgeAlongZ: false, overhang: 2, dormer: false, chimney: false });
  for (const lx of [23, 28, 33]) {
    vol.set(lx, bVy + 11, 15, pal.metalPrimary, MAT_METAL);
    vol.set(lx, bVy + 10, 15, pal.brazierGlow, MAT_EMISSIVE);
    vol.set(lx, bVy + 11, 33, pal.metalPrimary, MAT_METAL);
    vol.set(lx, bVy + 10, 33, pal.windowGlow, MAT_EMISSIVE);
  }

  // Ground-level wide arched passage through West & East towers
  carveGrandCapitalPortal(vol, '+z', 38, 2, 13, bVy, 5, 14, pal);
  carveGrandCapitalPortal(vol, '+z', 38, 2, 43, bVy, 5, 14, pal);
  stampCapitalWindowBankZ(vol, 33, [24, 29, 33], bVy + 15, bVy + 19, 1, pal, { planter: false });
  stampCapitalWindowBankZ(vol, 15, [24, 29, 33], bVy + 15, bVy + 19, -1, pal, { planter: false });
  stampCapitalWindowBankX(vol, 7, [16, 24, 32], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankX(vol, 50, [16, 24, 32], bVy + 4, bVy + 9, 1, pal);
  stampPlazaPromenadeAccents(vol, 7, 10, 50, 38, pal);
}

function sculptWbLatticeFloraConservatory(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 5, 5, 52, 48, pal);

  // Cruciform curved-timber & sea-glass botanical conservatory wings
  stampCapitalHallShell(vol, 9, bVy, 13, 48, bVy + 17, 40, pal, {
    wallThick: 2,
    timberFrame: true,
    floorSlabVys: [bVy + 10],
  });
  stampCapitalRoof(vol, 9, 13, 48, 40, bVy + 18, pal, { style: 'whitebirch', overhang: 2, pitch: 0.42, chimney: false });

  // Central translucent sea-glass botanical dome + raised herb nursery beds
  stampSteppedOctagonalDrum(vol, 28, 26, bVy + 20, bVy + 27, 10, pal);
  stampSteppedCrownDome(vol, 28, 26, bVy + 28, 10, 9, pal, {
    metallic: false,
    primaryHex: pal.featureA,
    secondaryHex: pal.domeGoldA,
  });

  // Perimeter spring-water channels & medicinal blossom beds
  vol.box(10, bVy, 42, 19, bVy + 1, 44, pal.plinthTrim);
  vol.box(11, bVy + 1, 43, 18, bVy + 1, 43, pal.featureA);
  vol.box(38, bVy, 42, 47, bVy + 1, 44, pal.plinthTrim);
  vol.box(39, bVy + 2, 43, 46, bVy + 2, 43, pal.featureB);

  carveGrandCapitalPortal(vol, '+z', 40, 2, 28, bVy, 6, 14, pal);
  stampCapitalWindowBankZ(vol, 40, [15, 42], bVy + 3, bVy + 13, 1, pal);
  stampCapitalWindowBankZ(vol, 13, [15, 24, 33, 42], bVy + 3, bVy + 13, -1, pal);
  stampCapitalWindowBankX(vol, 9, [19, 26, 33], bVy + 3, bVy + 13, -1, pal);
  stampCapitalWindowBankX(vol, 48, [19, 26, 33], bVy + 3, bVy + 13, 1, pal);
  stampPlazaPromenadeAccents(vol, 9, 13, 48, 44, pal);
}

function sculptWbSilvermirrorMoonPavilion(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 6, 6, 45, 45, pal);

  // Shimmering Silvermirror lake water moat framing the octagonal birch pavilion
  vol.box(7, bVy, 7, 44, bVy, 44, pal.featureA);
  vol.box(11, bVy, 11, 40, bVy + 1, 40, pal.plinthTrim);
  vol.box(21, bVy, 40, 30, bVy + 1, 45, pal.timberLight); // skiff landing boardwalk

  // Double-eave 2-story whitebirch lakeside pavilion
  stampCapitalHallShell(vol, 13, bVy + 1, 13, 38, bVy + 14, 38, pal, { wallThick: 2, timberFrame: true });
  stampCapitalRoof(vol, 13, 13, 38, 38, bVy + 15, pal, { style: 'whitebirch', overhang: 2, pitch: 0.38, chimney: false });

  stampCapitalHallShell(vol, 17, bVy + 17, 17, 34, bVy + 25, 34, pal, { wallThick: 1, timberFrame: true });
  stampCapitalRoof(vol, 17, 17, 34, 34, bVy + 26, pal, { style: 'whitebirch', overhang: 2, pitch: 0.65, dormer: false, chimney: false });

  carveGrandCapitalPortal(vol, '+z', 38, 2, 25, bVy + 1, 6, 14, pal);
  stampCapitalWindowBankZ(vol, 34, [21, 29], bVy + 19, bVy + 23, 1, pal, { planter: false });
  stampCapitalWindowBankZ(vol, 13, [19, 25, 32], bVy + 4, bVy + 10, -1, pal);
  stampCapitalWindowBankX(vol, 13, [19, 25, 32], bVy + 4, bVy + 10, -1, pal);
  stampCapitalWindowBankX(vol, 38, [19, 25, 32], bVy + 4, bVy + 10, 1, pal);
  stampPlazaPromenadeAccents(vol, 11, 11, 40, 42, pal);
}

function sculptWbSpringLyricStage(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 5, 6, 48, 44, pal);

  // Rear 2-story acoustic resonance hall & luthier gallery
  stampCapitalHallShell(vol, 8, bVy, 8, 45, bVy + 19, 25, pal, {
    wallThick: 2,
    timberFrame: true,
    floorSlabVys: [bVy + 10],
  });
  stampCapitalRoof(vol, 8, 8, 45, 25, bVy + 20, pal, { style: 'whitebirch', overhang: 2, chimney: false });

  // Semi-enclosed whitebirch recital stage + cascading clear-spring water moat
  vol.box(12, bVy, 26, 41, bVy + 2, 39, pal.pilasterStone);
  vol.box(14, bVy + 2, 27, 39, bVy + 2, 37, pal.timberLight);
  vol.box(10, bVy, 40, 43, bVy, 41, pal.featureA);
  for (const [cx, cz] of [[14, 37], [39, 37]]) {
    vol.box(cx, bVy + 3, cz, cx + 1, bVy + 12, cz + 1, pal.pilasterStone);
  }
  stampCapitalRoof(vol, 13, 26, 40, 38, bVy + 13, pal, { style: 'whitebirch', overhang: 1, pitch: 0.45, dormer: false, chimney: false });

  carveGrandCapitalPortal(vol, '+z', 25, 2, 26, bVy, 6, 14, pal);
  stampCapitalWindowBankZ(vol, 25, [14, 39], bVy + 4, bVy + 9, 1, pal);
  stampCapitalWindowBankZ(vol, 8, [14, 22, 31, 39], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankZ(vol, 8, [16, 37], bVy + 12, bVy + 16, -1, pal);
  stampCapitalWindowBankX(vol, 8, [14, 20], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankX(vol, 45, [14, 20], bVy + 4, bVy + 9, 1, pal);
  stampPlazaPromenadeAccents(vol, 8, 8, 45, 41, pal);
}

function sculptWbLivingBoughGatehouse(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 5, 6, 48, 44, pal);

  // Main 2-story living-bough archway gatehouse + L-wing herbal tea rest cloister
  stampCapitalHallShell(vol, 8, bVy, 11, 38, bVy + 20, 37, pal, {
    wallThick: 2,
    timberFrame: true,
    floorSlabVys: [bVy + 12],
  });
  stampCapitalRoof(vol, 8, 11, 38, 37, bVy + 21, pal, { style: 'whitebirch', overhang: 2, chimney: false });

  // East L-wing ranger tea waystation & woodland mount rest shed
  stampCapitalHallShell(vol, 36, bVy, 18, 46, bVy + 13, 41, pal, { wallThick: 2, timberFrame: true });
  stampCapitalRoof(vol, 36, 18, 46, 41, bVy + 14, pal, { style: 'whitebirch', ridgeAlongZ: true, overhang: 1 });

  // Intertwined living bough canopy crown atop the gatehouse ridge
  vol.box(14, bVy + 26, 18, 32, bVy + 30, 30, (vx, vy, vz) =>
    ((vx + vy + vz) % 4 === 0) ? pal.featureB : ((vy & 1) === 0 ? pal.roofMain : pal.roofAlt)
  );

  carveGrandCapitalPortal(vol, '+z', 37, 2, 23, bVy, 6, 14, pal);
  carveGrandCapitalPortal(vol, '-z', 11, 2, 23, bVy, 6, 14, pal);
  stampCapitalWindowBankZ(vol, 37, [12, 33], bVy + 14, bVy + 18, 1, pal);
  stampCapitalWindowBankZ(vol, 11, [12, 33], bVy + 14, bVy + 18, -1, pal);
  stampCapitalWindowBankX(vol, 8, [17, 24, 31], bVy + 4, bVy + 9, -1, pal);
  stampCapitalWindowBankX(vol, 46, [24, 34], bVy + 4, bVy + 9, 1, pal);
  stampPlazaPromenadeAccents(vol, 8, 11, 46, 41, pal);
}

/* ============================================================================
 * Exported 12 Descriptors (6 Dawncrest + 6 Whitebirch)
 * ========================================================================== */

const DAWNCREST_AND_WHITEBIRCH_SPECS = [
  // --- 1. Dawncrest Royal Capital (6) ---
  {
    ownerNum: 901,
    capitalKey: 'dawncrest',
    id: 'c9_cap_dc_sun_crown_chancery',
    name: '金顶圣冠厅',
    nameEn: 'Gilded Sun-Crown Royal Chancery',
    lore: '奶油白石与鎏金拱肋筑成三层王室圆顶政务主厅，双翼法典廊环抱条约喷泉与册封玉阶。',
    category: 'complex',
    baseClass: 'ArchitecturalComplexBase',
    stories: 3,
    sx: 64, sy: 60, sz: 58,
    doorClearWidthM: 3.0,
    doorClearHeightM: 3.5,
    declaredPrimitives: 420,
    declaredVertices: 34000,
    rarityTier: 4,
    buildingRole: 'royal_chancery',
    interactionPurpose: 'royal_chancery_governance',
    tags: ['grand_capital', 'dawncrest', 'polity_morningstar', 'royal_chancery', 'gilded_dome'],
    sculptFn: sculptDcSunCrownChancery,
  },
  {
    ownerNum: 902,
    capitalKey: 'dawncrest',
    id: 'c9_cap_dc_sundial_obelisk_fountain',
    name: '日晷方尖泉',
    nameEn: 'Sundial Obelisk Proclamation Fountain',
    lore: '八角白石叠水池托起镶铜刻度方尖日晷碑，双侧弧列砂岩拱廊高悬晨星王室赤金长旗。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    stories: 2,
    sx: 52, sy: 44, sz: 50,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 240,
    declaredVertices: 18500,
    rarityTier: 3,
    buildingRole: 'ceremonial_plaza',
    interactionPurpose: 'civic_fountain_waypoint',
    tags: ['grand_capital', 'dawncrest', 'polity_morningstar', 'sundial_fountain', 'colonnade'],
    sculptFn: sculptDcSundialObeliskFountain,
  },
  {
    ownerNum: 903,
    capitalKey: 'dawncrest',
    id: 'c9_cap_dc_knights_concord_keep',
    name: '骑士演武楼',
    nameEn: 'Knights Concord Chapterhouse Keep',
    lore: '蜂蜜砂岩与白石隅石砌就三层骑士团主楼，挑台纹章回廊俯瞰石围演武场与荣誉枪架。',
    category: 'complex',
    baseClass: 'ArchitecturalComplexBase',
    stories: 3,
    sx: 62, sy: 50, sz: 56,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 380,
    declaredVertices: 30000,
    rarityTier: 4,
    buildingRole: 'knight_chapterhouse',
    interactionPurpose: 'knight_order_training',
    tags: ['grand_capital', 'dawncrest', 'polity_morningstar', 'knights_court', 'sparring_keep'],
    sculptFn: sculptDcKnightsConcordKeep,
  },
  {
    ownerNum: 904,
    capitalKey: 'dawncrest',
    id: 'c9_cap_dc_vaulted_grain_arcade',
    name: '丰饶粮市廊',
    nameEn: 'Vaulted Clerestory Grain Exchange',
    lore: '双跨高挑石拱券贯通采光粮市大厅，车门内置青铜地磅，两侧排布谷物样柜与农商账房。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'courtyard_compound',
    anchorLabelZh: '丰饶粮市柜台',
    throughPassage: true,
    stories: 2,
    sx: 56, sy: 44, sz: 50,
    doorClearWidthM: 3.0,
    doorClearHeightM: 3.5,
    declaredPrimitives: 250,
    declaredVertices: 22000,
    rarityTier: 3,
    buildingRole: 'agricultural_exchange',
    interactionPurpose: 'grain_exchange_trade',
    tags: ['grand_capital', 'dawncrest', 'polity_morningstar', 'grain_arcade', 'weighbridge'],
    sculptFn: sculptDcVaultedGrainArcade,
  },
  {
    ownerNum: 905,
    capitalKey: 'dawncrest',
    id: 'c9_cap_dc_belfry_tapestry_atelier',
    name: '钟楼织毯坊',
    nameEn: 'Carillon Belfry Tapestry Atelier',
    lore: '四方报时石钟楼紧邻双层悬挑织毯骑楼，顶层露台横架晒锦木梁垂挂赤金纹章挂毯。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'turret_gable',
    anchorLabelZh: '王都织毯工坊',
    stories: 3,
    sx: 54, sy: 56, sz: 50,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 260,
    declaredVertices: 23000,
    rarityTier: 3,
    buildingRole: 'tailor_atelier',
    interactionPurpose: 'royal_tapestry_tailoring',
    tags: ['grand_capital', 'dawncrest', 'polity_morningstar', 'clock_belfry', 'tapestry_atelier'],
    sculptFn: sculptDcBelfryTapestryAtelier,
  },
  {
    ownerNum: 906,
    capitalKey: 'dawncrest',
    id: 'c9_cap_dc_twin_arch_rivergate',
    name: '双拱漕运楼',
    nameEn: 'Twin-Arch Rivergate Barge Landing',
    lore: '跨渠双拱白石河门楼连通王都南岸漕道，檐侧悬出木制吊货绞车并设迎客灯柱石阶。',
    category: 'complex',
    baseClass: 'ArchitecturalComplexBase',
    throughPassage: true,
    stories: 2,
    sx: 62, sy: 44, sz: 52,
    doorClearWidthM: 2.5,
    doorClearHeightM: 3.5,
    declaredPrimitives: 360,
    declaredVertices: 25000,
    rarityTier: 4,
    buildingRole: 'rivergate_customs',
    interactionPurpose: 'river_barge_ferry_customs',
    tags: ['grand_capital', 'dawncrest', 'polity_morningstar', 'rivergate', 'barge_quay'],
    sculptFn: sculptDcTwinArchRivergate,
  },

  // --- 2. Whitebirch Sylvan Capital (6) ---
  {
    ownerNum: 907,
    capitalKey: 'whitebirch',
    id: 'c9_cap_wb_rootwoven_council_spire',
    name: '盘根议政厅',
    nameEn: 'Root-Woven Whitebirch Council Spire',
    lore: '交织白桦巨根拱托三层林盟议政木殿，翠叶重檐层叠而上直抵顶层银月观星露台。',
    category: 'complex',
    baseClass: 'ArchitecturalComplexBase',
    stories: 3,
    sx: 62, sy: 62, sz: 58,
    doorClearWidthM: 3.0,
    doorClearHeightM: 3.5,
    declaredPrimitives: 420,
    declaredVertices: 29000,
    rarityTier: 4,
    buildingRole: 'sylvan_council',
    interactionPurpose: 'sylvan_council_omen_archive',
    tags: ['grand_capital', 'whitebirch', 'polity_emeraldbough', 'council_spire', 'living_roots'],
    sculptFn: sculptWbRootwovenCouncilSpire,
  },
  {
    ownerNum: 908,
    capitalKey: 'whitebirch',
    id: 'c9_cap_wb_canopy_lantern_bridge',
    name: '树冠提灯桥',
    nameEn: 'Canopy Lantern Suspended Gallery Bridge',
    lore: '双株活木桥塔牵引弧形悬索白桦廊桥，翠瓦挑檐下成排垂挂映照湖雾的青透琉璃灯。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    stories: 2,
    sx: 58, sy: 44, sz: 48,
    doorClearWidthM: 2.5,
    doorClearHeightM: 3.5,
    declaredPrimitives: 250,
    declaredVertices: 22500,
    rarityTier: 3,
    buildingRole: 'canopy_skywalk',
    interactionPurpose: 'canopy_promenade_crossing',
    tags: ['grand_capital', 'whitebirch', 'polity_emeraldbough', 'lantern_bridge', 'canopy_walk'],
    sculptFn: sculptWbCanopyLanternBridge,
  },
  {
    ownerNum: 909,
    capitalKey: 'whitebirch',
    id: 'c9_cap_wb_lattice_flora_conservatory',
    name: '花窗温室馆',
    nameEn: 'Lattice Sea-Glass Botanical Conservatory',
    lore: '曲木格栅镶嵌青透琉璃穹顶围合草木温室，活水石渠穿流于珍稀药圃与育种花阶间。',
    category: 'complex',
    baseClass: 'ArchitecturalComplexBase',
    stories: 2,
    sx: 58, sy: 50, sz: 54,
    doorClearWidthM: 3.0,
    doorClearHeightM: 3.5,
    declaredPrimitives: 380,
    declaredVertices: 26000,
    rarityTier: 4,
    buildingRole: 'botanical_conservatory',
    interactionPurpose: 'botanical_alchemy_grafting',
    tags: ['grand_capital', 'whitebirch', 'polity_emeraldbough', 'conservatory', 'herb_nursery'],
    sculptFn: sculptWbLatticeFloraConservatory,
  },
  {
    ownerNum: 910,
    capitalKey: 'whitebirch',
    id: 'c9_cap_wb_silvermirror_moon_pavilion',
    name: '映月临湖亭',
    nameEn: 'Silvermirror Lakeside Moon Pavilion',
    lore: '探入银镜湖面的重檐八角白桦木亭，青石基座外接轻舟泊阶与清茶凭栏观月席。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    stories: 2,
    sx: 52, sy: 44, sz: 52,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 230,
    declaredVertices: 18500,
    rarityTier: 3,
    buildingRole: 'lakeside_pavilion',
    interactionPurpose: 'lakeside_skiff_tea_rest',
    tags: ['grand_capital', 'whitebirch', 'polity_emeraldbough', 'moon_pavilion', 'lakeshore'],
    sculptFn: sculptWbSilvermirrorMoonPavilion,
  },
  {
    ownerNum: 911,
    capitalKey: 'whitebirch',
    id: 'c9_cap_wb_spring_lyric_stage',
    name: '清泉吟唱台',
    nameEn: 'Spring-Channel Acoustic Lyric Stage',
    lore: '清泉石渠半环抱林间声学白桦剧场，台后立弧形木雕共鸣屏并与制琴雅轩相连。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'courtyard_compound',
    anchorLabelZh: '林泉吟唱乐台',
    stories: 2,
    sx: 54, sy: 40, sz: 50,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 230,
    declaredVertices: 18500,
    rarityTier: 3,
    buildingRole: 'lyric_amphitheater',
    interactionPurpose: 'bard_recital_and_luthier',
    tags: ['grand_capital', 'whitebirch', 'polity_emeraldbough', 'lyric_stage', 'spring_channel'],
    sculptFn: sculptWbSpringLyricStage,
  },
  {
    ownerNum: 912,
    capitalKey: 'whitebirch',
    id: 'c9_cap_wb_living_bough_gatehouse',
    name: '翠枝迎客门',
    nameEn: 'Living-Bough Pilgrim Arch Gatehouse',
    lore: '活木拱枝自然编结成双层林道迎客城门，门侧附设苔石茶歇廊与林鹿鞍具休整棚。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'L_wing',
    anchorLabelZh: '翠枝迎客茶亭',
    throughPassage: true,
    stories: 2,
    sx: 54, sy: 44, sz: 50,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 240,
    declaredVertices: 19500,
    rarityTier: 3,
    buildingRole: 'pilgrim_gatehouse',
    interactionPurpose: 'pilgrim_wayfinder_stables',
    tags: ['grand_capital', 'whitebirch', 'polity_emeraldbough', 'bough_gate', 'waystation'],
    sculptFn: sculptWbLivingBoughGatehouse,
  },
];

export const DAWNCREST_AND_WHITEBIRCH_ENTRIES = Object.freeze(
  DAWNCREST_AND_WHITEBIRCH_SPECS.map((spec) => createCapitalLandmarkDescriptor(spec))
);
