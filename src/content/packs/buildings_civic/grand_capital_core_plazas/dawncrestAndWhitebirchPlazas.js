/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/dawncrestAndWhitebirchPlazas.js
 * Wave R4 V2 Sculpted 12 Grand Capital Core Plaza architectural kits (0.125m voxel precision,
 * zero wall/roof speckle noise, 26-neighbor Baked Vertex AO, true full-height pitched gable roofs,
 * 2-voxel-deep 4-facade recessed windows, gilded sun-crown domes, and living whitebirch root spines):
 * 1. Dawncrest Royal Capital (`capital_morningstar_dawncrest`, `polity_morningstar`, 6 kits)
 * 2. Whitebirch Sylvan Capital (`capital_emeraldbough_whitebirch`, `polity_emeraldbough`, 6 kits)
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
  stampSylvanCanopyCrown,
  stampPlazaPromenadeAccents,
  createCapitalLandmarkDescriptor,
} from './capitalVoxelEngine.js';
import { upgradeCapitalMastercraftEntry } from './mastercraftPart1.js';

/* ============================================================================
 * 1. Dawncrest Royal Capital (`capital_morningstar_dawncrest`) — 6 V2 Sculptors
 * ========================================================================== */

function sculptDcSunCrownChancery(vol, pal) {
  const bVy = vol.foundationVoxels; // 20
  stampCapitalFoundationSkirt(vol, 10, 12, 117, 103, pal);

  // Central 3-story limestone royal rotunda podium + balustraded terrace deck
  stampCapitalHallShell(vol, 32, bVy, 20, 95, bVy + 52, 88, pal, {
    wallThick: 3,
    floorSlabVys: [bVy + 26],
  });
  vol.box(30, bVy + 53, 18, 97, bVy + 54, 90, pal.plinthTrim);

  // Clean non-intersecting flanking treaty archive wings + hipped slate caps
  for (const [wx0, wx1] of [[14, 31], [96, 113]]) {
    vol.box(wx0, bVy, 30, wx1, bVy + 34, 80, pal.wallPrimary);
    vol.box(wx0 - 1, bVy, 29, wx1 + 1, bVy + 2, 81, pal.pilasterStone);
    vol.box(wx0 - 1, bVy + 34, 29, wx1 + 1, bVy + 36, 81, pal.plinthTrim);
    vol.box(wx0, bVy + 37, 31, wx1, bVy + 39, 79, pal.roofMain);
  }

  // Four-column fluted gilded portico + stepped neoclassical triangular pediment
  for (const cx of [38, 50, 75, 87]) {
    vol.box(cx, bVy, 97, cx + 2, bVy + 30, 99, pal.pilasterStone);
    vol.box(cx, bVy + 29, 97, cx + 2, bVy + 31, 99, pal.metalPrimary, MAT_METAL);
  }
  vol.box(36, bVy + 32, 89, 91, bVy + 35, 100, pal.plinthTrim);
  vol.box(40, bVy + 36, 90, 87, bVy + 38, 99, pal.roofMain);
  vol.box(48, bVy + 39, 91, 79, bVy + 41, 98, pal.roofMain);
  vol.box(56, bVy + 42, 91, 71, bVy + 43, 98, pal.roofRidge, MAT_METAL);

  // Forecourt twin royal treaty basins & gilded heraldic lion statues flanking portal
  for (const fx of [22, 104]) {
    vol.box(fx - 4, bVy, 90, fx + 4, bVy + 2, 98, pal.plinthTrim);
    vol.box(fx - 2, bVy + 2, 92, fx + 2, bVy + 2, 96, pal.featureA);
    vol.box(fx - 1, bVy + 2, 93, fx + 1, bVy + 7, 95, pal.domeGoldA, MAT_METAL);
  }

  // Stepped octagonal clerestory drum & 8-ribbed gilded sun-crown dome
  stampSteppedOctagonalDrum(vol, 63, 54, bVy + 55, bVy + 71, 19, pal);
  vol.box(62, bVy + 59, 73, 64, bVy + 66, 73, pal.windowGlow, MAT_EMISSIVE);
  vol.box(62, bVy + 59, 35, 64, bVy + 66, 35, pal.windowGlow, MAT_EMISSIVE);
  stampSteppedCrownDome(vol, 63, 54, bVy + 72, 20, 20, pal, { metallic: true });

  carveGrandCapitalPortal(vol, '+z', 88, 3, 63, bVy, 12, 28, pal);
  stampCapitalWindowBankZ(vol, 88, [42, 84], bVy + 8, bVy + 18, 1, pal);
  stampCapitalWindowBankZ(vol, 88, [42, 84], bVy + 34, bVy + 44, 1, pal);
  stampCapitalWindowBankZ(vol, 20, [45, 81], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankZ(vol, 20, [45, 81], bVy + 34, bVy + 44, -1, pal);
  stampCapitalWindowBankX(vol, 14, [44, 66], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankX(vol, 113, [44, 66], bVy + 8, bVy + 18, 1, pal);
  stampPlazaPromenadeAccents(vol, 14, 20, 113, 100, pal);
}

function sculptDcSundialObeliskFountain(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 10, 10, 93, 89, pal);

  // Rear 2-story royal proclamation colonnade hall
  stampCapitalHallShell(vol, 14, bVy, 14, 89, bVy + 36, 46, pal, {
    wallThick: 3,
    floorSlabVys: [bVy + 20],
  });
  stampCapitalRoof(vol, 14, 14, 89, 46, bVy + 37, pal, { ridgeAlongZ: false, overhang: 3 });

  // Flanking sandstone banner colonnade wings framing the sunlit fountain court
  for (const [wx0, wx1] of [[14, 25], [78, 89]]) {
    stampCapitalHallShell(vol, wx0, bVy, 46, wx1, bVy + 24, 82, pal, { wallThick: 3 });
    stampCapitalRoof(vol, wx0, 46, wx1, 82, bVy + 25, pal, { ridgeAlongZ: true, overhang: 2, dormer: false, chimney: false });
  }

  // Central octagonal stepped limestone fountain basin + towering gilded sundial obelisk
  stampSteppedOctagonalDrum(vol, 51, 66, bVy, bVy + 4, 16, pal, { hollow: false });
  vol.box(40, bVy + 4, 55, 62, bVy + 5, 77, pal.featureA);
  vol.box(46, bVy + 5, 61, 56, bVy + 13, 71, pal.plinthTrim);
  vol.box(48, bVy + 14, 63, 54, bVy + 44, 69, pal.pilasterStone);
  // Bronze sundial gnomon fin & gilded sun-disc crown
  vol.box(51, bVy + 22, 69, 51, bVy + 34, 74, pal.metalSecondary, MAT_METAL);
  vol.box(48, bVy + 45, 63, 54, bVy + 53, 69, pal.domeGoldA, MAT_METAL);
  vol.box(50, bVy + 54, 65, 52, bVy + 61, 67, pal.metalPrimary, MAT_METAL);
  vol.box(50, bVy + 61, 65, 52, bVy + 62, 67, pal.brazierGlow, MAT_EMISSIVE);

  carveGrandCapitalPortal(vol, '+z', 46, 3, 51, bVy, 11, 28, pal);
  stampCapitalWindowBankZ(vol, 46, [30, 73], bVy + 8, bVy + 18, 1, pal);
  stampCapitalWindowBankZ(vol, 14, [28, 44, 59, 75], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankZ(vol, 14, [32, 71], bVy + 24, bVy + 32, -1, pal);
  stampCapitalWindowBankX(vol, 14, [28, 58, 72], bVy + 8, bVy + 16, -1, pal);
  stampCapitalWindowBankX(vol, 89, [28, 58, 72], bVy + 8, bVy + 16, 1, pal);
  stampPlazaPromenadeAccents(vol, 14, 14, 89, 82, pal);
}

function sculptDcKnightsConcordKeep(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 10, 12, 113, 101, pal);

  // Main 3-story honey-sandstone chapterhouse keep flanked cleanly by twin front bastion towers
  stampCapitalHallShell(vol, 31, bVy, 18, 92, bVy + 54, 76, pal, {
    wallThick: 3,
    floorSlabVys: [bVy + 24],
  });
  stampCapitalRoof(vol, 31, 18, 92, 76, bVy + 55, pal, { ridgeAlongZ: false, overhang: 2, pitch: 0.44 });

  // Twin projecting front heraldic bastion towers with crenellations, lance racks & banners
  for (const [tx0, tx1] of [[14, 32], [91, 109]]) {
    stampCapitalHallShell(vol, tx0, bVy, 68, tx1, bVy + 64, 90, pal, {
      wallThick: 3,
      floorSlabVys: [bVy + 24, bVy + 46],
    });
    stampCapitalRoof(vol, tx0, 68, tx1, 90, bVy + 65, pal, { ridgeAlongZ: true, overhang: 1, dormer: false, chimney: false });
    const midTx = (tx0 + tx1) >> 1;
    vol.box(midTx - 1, bVy + 32, 91, midTx + 1, bVy + 52, 91, pal.bannerPrimary);
    vol.box(midTx - 1, bVy + 40, 91, midTx + 1, bVy + 44, 91, pal.bannerSecondary);
  }

  // Cantilevered tournament viewing gallery & honor lance rack
  vol.box(34, bVy + 22, 77, 89, bVy + 24, 86, pal.timberDark);
  vol.box(34, bVy + 25, 85, 89, bVy + 28, 86, pal.plinthTrim);
  for (const cx of [38, 84]) {
    vol.box(cx, bVy, 84, cx + 2, bVy + 21, 86, pal.pilasterStone);
  }

  carveGrandCapitalPortal(vol, '+z', 76, 3, 61, bVy, 11, 28, pal);
  stampCapitalWindowBankZ(vol, 76, [41, 82], bVy + 30, bVy + 40, 1, pal);
  stampCapitalWindowBankZ(vol, 76, [41, 61, 82], bVy + 44, bVy + 51, 1, pal);
  stampCapitalWindowBankZ(vol, 18, [36, 52, 70, 86], bVy + 10, bVy + 20, -1, pal);
  stampCapitalWindowBankZ(vol, 18, [36, 61, 86], bVy + 32, bVy + 42, -1, pal);
  stampCapitalWindowBankX(vol, 31, [32, 50], bVy + 10, bVy + 20, -1, pal);
  stampCapitalWindowBankX(vol, 92, [32, 50], bVy + 10, bVy + 20, 1, pal);
  stampPlazaPromenadeAccents(vol, 14, 18, 109, 92, pal);
}

function sculptDcVaultedGrainArcade(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 10, 10, 101, 89, pal, { throughPassage: true });

  // Twin-nave vaulted grain exchange hall with raised clerestory lantern gallery
  stampCapitalHallShell(vol, 14, bVy, 16, 97, bVy + 38, 82, pal, {
    wallThick: 3,
    floorSlabVys: [bVy + 22],
  });
  stampCapitalRoof(vol, 14, 16, 97, 82, bVy + 39, pal, { ridgeAlongZ: true, overhang: 3, pitch: 0.42 });

  stampCapitalHallShell(vol, 38, bVy + 42, 26, 73, bVy + 54, 72, pal, { wallThick: 2 });
  stampCapitalRoof(vol, 38, 26, 73, 72, bVy + 55, pal, { ridgeAlongZ: true, overhang: 2, pitch: 0.45, dormer: false });

  // Drive-through caravan weighbridge portals (+Z and -Z) + bronze weighplate & golden grain sample bins
  carveGrandCapitalPortal(vol, '+z', 82, 3, 55, bVy, 12, 28, pal);
  carveGrandCapitalPortal(vol, '-z', 16, 3, 55, bVy, 12, 28, pal);
  vol.box(46, bVy, 40, 65, bVy + 1, 58, pal.metalSecondary, MAT_METAL);
  vol.box(22, bVy, 32, 31, bVy + 6, 45, pal.timberLight);
  vol.box(24, bVy + 6, 34, 29, bVy + 8, 43, pal.bannerSecondary);

  stampCapitalWindowBankZ(vol, 82, [26, 85], bVy + 8, bVy + 18, 1, pal);
  stampCapitalWindowBankZ(vol, 82, [26, 85], bVy + 26, bVy + 34, 1, pal);
  stampCapitalWindowBankZ(vol, 16, [26, 85], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankX(vol, 14, [30, 49, 68], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankX(vol, 97, [30, 49, 68], bVy + 8, bVy + 18, 1, pal);
  stampPlazaPromenadeAccents(vol, 14, 16, 97, 82, pal);
}

function sculptDcBelfryTapestryAtelier(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 10, 12, 97, 89, pal);

  // 2-story jettied tapestry atelier wing (east) + rooftop silk-tapestry drying frames
  stampCapitalHallShell(vol, 38, bVy, 20, 91, bVy + 22, 78, pal, { wallThick: 3 });
  vol.box(36, bVy + 22, 18, 93, bVy + 24, 80, pal.timberDark);
  stampCapitalHallShell(vol, 36, bVy + 24, 18, 93, bVy + 44, 80, pal, {
    wallThick: 3,
    timberFrame: true,
  });
  stampCapitalRoof(vol, 36, 18, 72, 80, bVy + 45, pal, { ridgeAlongZ: true, overhang: 3, pitch: 0.48 });

  // Rooftop tapestry-drying pergola on x=73..91
  vol.box(73, bVy + 45, 24, 91, bVy + 46, 74, pal.plinthTrim);
  for (const pz of [32, 56]) {
    vol.box(75, bVy + 47, pz, 76, bVy + 60, pz + 1, pal.timberDark);
    vol.box(88, bVy + 47, pz, 89, bVy + 60, pz + 1, pal.timberDark);
    vol.box(75, bVy + 60, pz, 89, bVy + 61, pz + 1, pal.timberDark);
    vol.box(78, bVy + 51, pz, 82, bVy + 59, pz, pal.bannerPrimary);
    vol.box(83, bVy + 51, pz, 86, bVy + 59, pz, pal.bannerSecondary);
  }

  // Tall 4-sided stone carillon clock-belfry tower (west, x=14..38)
  stampCapitalHallShell(vol, 14, bVy, 24, 38, bVy + 68, 76, pal, {
    wallThick: 3,
    floorSlabVys: [bVy + 24, bVy + 48],
  });
  // Gilded clock dial + open belfry chamber with suspended bronze carillon bell
  vol.box(21, bVy + 52, 77, 31, bVy + 61, 77, pal.domeGoldA, MAT_METAL);
  vol.box(25, bVy + 56, 78, 27, bVy + 59, 78, pal.metalDark, MAT_METAL);
  vol.box(16, bVy + 68, 49, 36, bVy + 69, 51, pal.timberDark);
  vol.box(24, bVy + 62, 48, 28, bVy + 67, 52, pal.metalPrimary, MAT_METAL);
  stampSteppedCrownDome(vol, 26, 50, bVy + 69, 12, 16, pal, { metallic: true });

  carveGrandCapitalPortal(vol, '+z', 78, 3, 58, bVy, 11, 28, pal);
  stampCapitalWindowBankZ(vol, 80, [48, 70, 84], bVy + 30, bVy + 38, 1, pal);
  stampCapitalWindowBankZ(vol, 20, [48, 66, 82], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankX(vol, 14, [36, 60], bVy + 10, bVy + 20, -1, pal);
  stampCapitalWindowBankX(vol, 14, [36, 60], bVy + 34, bVy + 44, -1, pal);
  stampCapitalWindowBankX(vol, 93, [34, 50, 66], bVy + 30, bVy + 38, 1, pal);
  stampPlazaPromenadeAccents(vol, 14, 18, 93, 80, pal);
}

function sculptDcTwinArchRivergate(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 10, 12, 113, 93, pal, { throughPassage: true });

  // Shimmering river canal channels under twin watergate arches
  vol.box(34, bVy, 12, 52, bVy, 93, pal.featureA);
  vol.box(70, bVy, 12, 88, bVy, 93, pal.featureA);

  // Piered stone rivergate structure spanning both barge channels + central customs pier
  stampCapitalHallShell(vol, 14, bVy, 22, 109, bVy + 48, 82, pal, {
    wallThick: 3,
    floorSlabVys: [bVy + 28],
  });
  stampCapitalRoof(vol, 14, 22, 109, 82, bVy + 49, pal, { ridgeAlongZ: false, overhang: 3, pitch: 0.44 });

  // Twin barge canal arches + central traveler gateway
  vol.clearBox(36, bVy + 1, 18, 50, bVy + 22, 86);
  vol.clearBox(72, bVy + 1, 18, 86, bVy + 22, 86);
  carveGrandCapitalPortal(vol, '+z', 82, 3, 61, bVy, 10, 28, pal);
  carveGrandCapitalPortal(vol, '-z', 22, 3, 61, bVy, 10, 28, pal);

  // Projecting oak barge-loading crane jib on East pier (100% 6-connected!)
  vol.box(100, bVy + 32, 82, 103, bVy + 35, 94, pal.timberDark);
  vol.box(101, bVy + 22, 93, 102, bVy + 32, 94, pal.metalDark, MAT_METAL);
  vol.box(99, bVy + 18, 92, 104, bVy + 22, 95, pal.propAccent);

  stampCapitalWindowBankZ(vol, 82, [24, 43, 79, 98], bVy + 32, bVy + 42, 1, pal);
  stampCapitalWindowBankZ(vol, 22, [24, 43, 79, 98], bVy + 32, bVy + 42, -1, pal);
  stampCapitalWindowBankX(vol, 14, [36, 52, 68], bVy + 10, bVy + 20, -1, pal);
  stampCapitalWindowBankX(vol, 109, [36, 52, 68], bVy + 10, bVy + 20, 1, pal);
  stampPlazaPromenadeAccents(vol, 14, 22, 109, 86, pal);
}

/* ============================================================================
 * 2. Whitebirch Sylvan Capital (`capital_emeraldbough_whitebirch`) — 6 V2 Sculptors
 * ========================================================================== */

function sculptWbRootwovenCouncilSpire(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 12, 12, 111, 103, pal);

  // Tier 1 & Tier 2 woven whitebirch council hall + upturned emerald leaf eaves & star-reading terrace
  stampCapitalHallShell(vol, 22, bVy, 22, 101, bVy + 28, 90, pal, { wallThick: 3, timberFrame: true });
  vol.box(20, bVy + 29, 20, 103, bVy + 30, 92, pal.roofMain);
  vol.box(24, bVy + 31, 24, 99, bVy + 32, 88, pal.roofAlt);

  stampCapitalHallShell(vol, 34, bVy + 30, 34, 89, bVy + 56, 78, pal, { wallThick: 3, timberFrame: true });
  vol.box(32, bVy + 57, 32, 91, bVy + 58, 80, pal.roofMain);

  // Four sweeping living white-birch giant root buttress arches
  for (const [rx, rz, tx, tz] of [
    [17, 19, 34, 34],
    [106, 19, 89, 34],
    [17, 93, 34, 78],
    [106, 93, 89, 78],
  ]) {
    stampLivingTimberSpine(
      vol,
      [
        { x: rx, y: bVy, z: rz, rx: 2.2, rz: 2.2, color: pal.pilasterStone },
        { x: tx, y: bVy + 35, z: tz, rx: 1.8, rz: 1.8, color: pal.pilasterStone },
      ],
      pal
    );
  }

  // Tier 3 canopy star-reading octagonal gallery + emerald leaf spire crown + twin corner sylvan bough crowns
  stampSteppedOctagonalDrum(vol, 61, 56, bVy + 59, bVy + 75, 18, pal);
  stampSteppedCrownDome(vol, 61, 56, bVy + 76, 19, 18, pal, { metallic: false });
  stampSylvanCanopyCrown(vol, 61, bVy + 33, 27, 11, 5, 7, pal, 101);

  carveGrandCapitalPortal(vol, '+z', 90, 3, 61, bVy, 12, 28, pal);
  stampCapitalWindowBankZ(vol, 90, [34, 88], bVy + 8, bVy + 20, 1, pal);
  stampCapitalWindowBankZ(vol, 78, [48, 74], bVy + 38, bVy + 48, 1, pal);
  stampCapitalWindowBankZ(vol, 22, [40, 82], bVy + 8, bVy + 20, -1, pal);
  stampCapitalWindowBankX(vol, 22, [42, 70], bVy + 8, bVy + 20, -1, pal);
  stampCapitalWindowBankX(vol, 101, [42, 70], bVy + 8, bVy + 20, 1, pal);
  stampPlazaPromenadeAccents(vol, 20, 22, 103, 92, pal);
}

function sculptWbCanopyLanternBridge(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 10, 12, 105, 85, pal);

  // Clear sylvan stream flowing beneath the bridge span
  vol.box(42, bVy, 12, 73, bVy, 85, pal.featureA);

  // Twin living-birch bridge towers (West x=14..41, East x=74..101)
  for (const [tx0, tx1] of [[14, 41], [74, 101]]) {
    stampCapitalHallShell(vol, tx0, bVy, 20, tx1, bVy + 46, 76, pal, {
      wallThick: 3,
      timberFrame: true,
      floorSlabVys: [bVy + 24],
    });
    stampCapitalRoof(vol, tx0, 20, tx1, 76, bVy + 47, pal, { style: 'whitebirch', ridgeAlongZ: true, overhang: 3, chimney: false });
  }

  // Living arched bough ribs supporting suspended canopy gallery + glowing moon lanterns
  for (const bz of [30, 66]) {
    stampLivingTimberSpine(
      vol,
      [
        { x: 40, y: bVy + 16, z: bz, rx: 2.0, rz: 2.0, color: pal.timberDark },
        { x: 57, y: bVy + 24, z: bz, rx: 2.0, rz: 2.0, color: pal.pilasterStone },
        { x: 75, y: bVy + 16, z: bz, rx: 2.0, rz: 2.0, color: pal.timberDark },
      ],
      pal
    );
  }
  vol.box(41, bVy + 24, 28, 74, bVy + 26, 68, pal.timberLight);
  stampCapitalHallShell(vol, 41, bVy + 26, 30, 74, bVy + 42, 66, pal, { wallThick: 2, timberFrame: true });
  stampCapitalRoof(vol, 41, 30, 74, 66, bVy + 43, pal, { style: 'whitebirch', ridgeAlongZ: false, overhang: 3, dormer: false, chimney: false });

  for (const lx of [47, 57, 67]) {
    vol.box(lx, bVy + 21, 30, lx + 1, bVy + 24, 31, pal.metalPrimary, MAT_METAL);
    vol.box(lx, bVy + 19, 30, lx + 1, bVy + 20, 31, pal.brazierGlow, MAT_EMISSIVE);
    vol.box(lx, bVy + 21, 65, lx + 1, bVy + 24, 66, pal.metalPrimary, MAT_METAL);
    vol.box(lx, bVy + 19, 65, lx + 1, bVy + 20, 66, pal.windowGlow, MAT_EMISSIVE);
  }

  carveGrandCapitalPortal(vol, '+z', 76, 3, 27, bVy, 10, 28, pal);
  carveGrandCapitalPortal(vol, '+z', 76, 3, 87, bVy, 10, 28, pal);
  stampCapitalWindowBankZ(vol, 66, [48, 58, 67], bVy + 30, bVy + 38, 1, pal, { planter: false });
  stampCapitalWindowBankZ(vol, 30, [48, 58, 67], bVy + 30, bVy + 38, -1, pal, { planter: false });
  stampCapitalWindowBankX(vol, 14, [32, 48, 64], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankX(vol, 101, [32, 48, 64], bVy + 8, bVy + 18, 1, pal);
  stampPlazaPromenadeAccents(vol, 14, 20, 101, 76, pal);
}

function sculptWbLatticeFloraConservatory(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 10, 10, 105, 97, pal);

  // Cruciform curved-timber & sea-glass botanical conservatory wings
  stampCapitalHallShell(vol, 18, bVy, 26, 97, bVy + 34, 80, pal, {
    wallThick: 3,
    timberFrame: true,
    floorSlabVys: [bVy + 20],
  });
  stampCapitalRoof(vol, 18, 26, 97, 80, bVy + 35, pal, { style: 'whitebirch', overhang: 2, pitch: 0.22, dormer: false, chimney: false });

  // Central translucent sea-glass botanical dome + raised herb nursery beds
  stampSteppedOctagonalDrum(vol, 57, 53, bVy + 39, bVy + 54, 20, pal);
  stampSteppedCrownDome(vol, 57, 53, bVy + 55, 20, 18, pal, {
    metallic: false,
    primaryHex: pal.featureA,
    secondaryHex: pal.domeGoldA,
  });

  // Perimeter spring-water channels & medicinal blossom beds
  vol.box(20, bVy, 84, 38, bVy + 2, 89, pal.plinthTrim);
  vol.box(22, bVy + 2, 86, 36, bVy + 2, 87, pal.featureA);
  vol.box(77, bVy, 84, 95, bVy + 2, 89, pal.plinthTrim);
  vol.box(79, bVy + 3, 86, 93, bVy + 4, 87, pal.featureB);

  carveGrandCapitalPortal(vol, '+z', 80, 3, 57, bVy, 12, 28, pal);
  stampCapitalWindowBankZ(vol, 80, [30, 84], bVy + 6, bVy + 26, 1, pal);
  stampCapitalWindowBankZ(vol, 26, [30, 48, 66, 84], bVy + 6, bVy + 26, -1, pal);
  stampCapitalWindowBankX(vol, 18, [38, 53, 68], bVy + 6, bVy + 26, -1, pal);
  stampCapitalWindowBankX(vol, 97, [38, 53, 68], bVy + 6, bVy + 26, 1, pal);
  stampPlazaPromenadeAccents(vol, 18, 26, 97, 88, pal);
}

function sculptWbSilvermirrorMoonPavilion(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 12, 12, 91, 91, pal);

  // Shimmering Silvermirror lake water moat framing the octagonal birch pavilion
  vol.box(14, bVy, 14, 89, bVy, 89, pal.featureA);
  vol.box(22, bVy, 22, 81, bVy + 2, 81, pal.plinthTrim);
  vol.box(42, bVy, 81, 61, bVy + 2, 91, pal.timberLight); // skiff landing boardwalk

  // Double-eave 2-story whitebirch lakeside pavilion
  stampCapitalHallShell(vol, 26, bVy + 2, 26, 77, bVy + 28, 77, pal, { wallThick: 3, timberFrame: true });
  stampCapitalRoof(vol, 26, 26, 77, 77, bVy + 29, pal, { style: 'whitebirch', overhang: 3, pitch: 0.36, chimney: false });

  stampCapitalHallShell(vol, 34, bVy + 34, 34, 69, bVy + 50, 69, pal, { wallThick: 2, timberFrame: true });
  stampCapitalRoof(vol, 34, 34, 69, 69, bVy + 51, pal, { style: 'whitebirch', overhang: 3, pitch: 0.62, dormer: false, chimney: false });

  carveGrandCapitalPortal(vol, '+z', 77, 3, 51, bVy + 2, 11, 28, pal);
  stampCapitalWindowBankZ(vol, 69, [42, 60], bVy + 38, bVy + 46, 1, pal, { planter: false });
  stampCapitalWindowBankZ(vol, 26, [38, 51, 64], bVy + 8, bVy + 20, -1, pal);
  stampCapitalWindowBankX(vol, 26, [38, 51, 64], bVy + 8, bVy + 20, -1, pal);
  stampCapitalWindowBankX(vol, 77, [38, 51, 64], bVy + 8, bVy + 20, 1, pal);
  stampPlazaPromenadeAccents(vol, 22, 22, 81, 84, pal);
}

function sculptWbSpringLyricStage(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 10, 12, 97, 89, pal);

  // Rear 2-story acoustic resonance hall & luthier gallery
  stampCapitalHallShell(vol, 16, bVy, 16, 91, bVy + 38, 50, pal, {
    wallThick: 3,
    timberFrame: true,
    floorSlabVys: [bVy + 20],
  });
  stampCapitalRoof(vol, 16, 16, 91, 50, bVy + 39, pal, { style: 'whitebirch', overhang: 3, chimney: false });

  // Semi-enclosed whitebirch recital stage + cascading clear-spring water moat
  vol.box(24, bVy, 52, 83, bVy + 4, 78, pal.pilasterStone);
  vol.box(28, bVy + 4, 54, 79, bVy + 4, 74, pal.timberLight);
  vol.box(20, bVy, 80, 87, bVy, 83, pal.featureA);
  for (const [cx, cz] of [[28, 74], [77, 74]]) {
    vol.box(cx, bVy + 5, cz, cx + 2, bVy + 24, cz + 2, pal.pilasterStone);
  }
  stampCapitalRoof(vol, 26, 52, 81, 76, bVy + 25, pal, { style: 'whitebirch', overhang: 2, pitch: 0.42, dormer: false, chimney: false });

  carveGrandCapitalPortal(vol, '+z', 50, 3, 53, bVy, 11, 28, pal);
  stampCapitalWindowBankZ(vol, 50, [28, 78], bVy + 8, bVy + 18, 1, pal);
  stampCapitalWindowBankZ(vol, 16, [28, 44, 62, 78], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankZ(vol, 16, [32, 74], bVy + 24, bVy + 32, -1, pal);
  stampCapitalWindowBankX(vol, 16, [28, 40], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankX(vol, 91, [28, 40], bVy + 8, bVy + 18, 1, pal);
  stampPlazaPromenadeAccents(vol, 16, 16, 91, 82, pal);
}

function sculptWbLivingBoughGatehouse(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampCapitalFoundationSkirt(vol, 10, 12, 97, 89, pal, { throughPassage: true });

  // Main 2-story living-bough archway gatehouse + L-wing herbal tea rest cloister
  stampCapitalHallShell(vol, 16, bVy, 22, 76, bVy + 40, 74, pal, {
    wallThick: 3,
    timberFrame: true,
    floorSlabVys: [bVy + 24],
  });
  stampCapitalRoof(vol, 16, 22, 76, 74, bVy + 41, pal, { style: 'whitebirch', overhang: 3, chimney: false });

  // East L-wing ranger tea waystation & woodland mount rest shed
  stampCapitalHallShell(vol, 72, bVy, 36, 93, bVy + 26, 82, pal, { wallThick: 3, timberFrame: true });
  stampCapitalRoof(vol, 72, 36, 93, 82, bVy + 27, pal, { style: 'whitebirch', ridgeAlongZ: true, overhang: 2 });

  // Intertwined living bough arch ribs & airy layered emerald canopy crown atop gatehouse ridge!
  stampLivingTimberSpine(
    vol,
    [
      { x: 18, y: bVy + 36, z: 48, rx: 2.5, rz: 2.5, color: pal.timberLight },
      { x: 46, y: bVy + 56, z: 48, rx: 3.0, rz: 3.0, color: pal.pilasterStone },
      { x: 74, y: bVy + 36, z: 48, rx: 2.5, rz: 2.5, color: pal.timberLight },
    ],
    pal
  );
  stampSylvanCanopyCrown(vol, 46, bVy + 58, 48, 18, 8, 14, pal, 207);

  carveGrandCapitalPortal(vol, '+z', 74, 3, 46, bVy, 11, 28, pal);
  carveGrandCapitalPortal(vol, '-z', 22, 3, 46, bVy, 11, 28, pal);
  stampCapitalWindowBankZ(vol, 74, [24, 66], bVy + 28, bVy + 36, 1, pal);
  stampCapitalWindowBankZ(vol, 22, [24, 66], bVy + 28, bVy + 36, -1, pal);
  stampCapitalWindowBankX(vol, 16, [34, 48, 62], bVy + 8, bVy + 18, -1, pal);
  stampCapitalWindowBankX(vol, 93, [48, 68], bVy + 8, bVy + 18, 1, pal);
  stampPlazaPromenadeAccents(vol, 16, 22, 93, 82, pal);
}

/* ============================================================================
 * Exported 12 Descriptors (6 Dawncrest + 6 Whitebirch, 0.125m V2 dimensions)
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
    sx: 128, sy: 120, sz: 116,
    doorClearWidthM: 3.0,
    doorClearHeightM: 3.5,
    declaredPrimitives: 420,
    declaredVertices: 18000,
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
    sx: 104, sy: 88, sz: 100,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 240,
    declaredVertices: 18000,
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
    sx: 124, sy: 100, sz: 112,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 380,
    declaredVertices: 18000,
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
    sx: 112, sy: 88, sz: 100,
    doorClearWidthM: 3.0,
    doorClearHeightM: 3.5,
    declaredPrimitives: 250,
    declaredVertices: 18000,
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
    sx: 108, sy: 112, sz: 100,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 260,
    declaredVertices: 18000,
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
    sx: 124, sy: 88, sz: 104,
    doorClearWidthM: 2.5,
    doorClearHeightM: 3.5,
    declaredPrimitives: 360,
    declaredVertices: 18000,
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
    sx: 124, sy: 124, sz: 116,
    doorClearWidthM: 3.0,
    doorClearHeightM: 3.5,
    declaredPrimitives: 420,
    declaredVertices: 18000,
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
    sx: 116, sy: 88, sz: 96,
    doorClearWidthM: 2.5,
    doorClearHeightM: 3.5,
    declaredPrimitives: 250,
    declaredVertices: 18000,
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
    sx: 116, sy: 100, sz: 108,
    doorClearWidthM: 3.0,
    doorClearHeightM: 3.5,
    declaredPrimitives: 380,
    declaredVertices: 18000,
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
    sx: 104, sy: 88, sz: 104,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 230,
    declaredVertices: 18000,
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
    sx: 108, sy: 80, sz: 100,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 230,
    declaredVertices: 18000,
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
    sx: 108, sy: 88, sz: 100,
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    declaredPrimitives: 240,
    declaredVertices: 18000,
    rarityTier: 3,
    buildingRole: 'pilgrim_gatehouse',
    interactionPurpose: 'pilgrim_wayfinder_stables',
    tags: ['grand_capital', 'whitebirch', 'polity_emeraldbough', 'bough_gate', 'waystation'],
    sculptFn: sculptWbLivingBoughGatehouse,
  },
];

export const DAWNCREST_AND_WHITEBIRCH_ENTRIES = Object.freeze(
  DAWNCREST_AND_WHITEBIRCH_SPECS.map((spec) => upgradeCapitalMastercraftEntry(createCapitalLandmarkDescriptor(spec)))
);
