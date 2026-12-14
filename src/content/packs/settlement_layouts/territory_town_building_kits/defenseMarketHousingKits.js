import { upgradePart2Entry } from './mastercraftPart2.js';
/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/defenseMarketHousingKits.js
 * 12 V2-sculpted (0.10m micro-voxel, zero speckle noise, 26-neighbor Baked AO) modular territory
 * defense, market bazaar, settler housing, and civic well structures covering Groups 7 & 8
 * of `pack_c7_territory_town_building_kits`.
 *
 * Strict hygiene:
 * - Zero external IP terms, zero Mithril, zero Unicode emoji, zero spaced middle-dots
 * - All Chinese names strictly 2-6 chars; all lore strictly 25-60 chars
 * - Zero smooth primitives; 100% stepped micro-voxel greedy meshes
 */

import {
  TOWN_FOUNDATION_VOXELS,
  TIER_PALETTES,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
  stampTieredFoundationSkirt,
  stampTieredBuildingShell,
  sculptArchway,
  carveTieredPortal,
  stampTieredWindowsZ,
  stampTieredWindowsX,
  stampTieredPitchedRoof,
  stampHeraldicBanner,
  stampCarvedBalcony,
  stampYardAndIvyDetails,
  createTerritoryKitDescriptor,
} from './townVoxelEngine.js';

/* ============================================================================
 * Group 7: 6 Perimeter Defense Structures (Walls, Gates, Watchtowers)
 * ========================================================================== */

function sculptPalisadeT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 10, 10, 68, 48, pal);

  // Rear log guardhouse shelter & covered patrol catwalk (z=14..33)
  stampTieredBuildingShell(vol, 13, bVy, 14, 65, bVy + 20, 33, pal, { wallThick: 3 });
  stampTieredPitchedRoof(vol, 13, 14, 42, 33, bVy + 21, pal, { ridgeAlongZ: false });

  // Multi-height sharpened peeled-log palisade wall along +Z defense front (z=36..38), keeping 1.8m sally-port clear
  for (let vx = 10; vx <= 65; vx += 6) {
    if (vx >= 33 && vx <= 51) continue;
    const h = 23 + ((vx / 6) % 2) * 2;
    vol.box(vx, bVy, 36, vx + 5, bVy + h, 38, ((vx / 6) & 1) === 0 ? pal.timberDark : pal.timberLight);
    vol.box(vx + 1, bVy + h + 1, 36, vx + 4, bVy + h + 2, 37, pal.wallPrimary);
  }
  // Horizontal lashing cross-beams & angled front abatis stakes (z=39..43)
  vol.box(10, bVy + 14, 34, 33, bVy + 16, 39, pal.timberDark);
  vol.box(52, bVy + 14, 34, 68, bVy + 16, 39, pal.timberDark);
  for (const sx of [14, 22, 29, 55, 62]) {
    vol.box(sx, bVy, 39, sx + 1, bVy + 5, 41, pal.timberLight);
    vol.box(sx, bVy + 5, 41, sx + 1, bVy + 7, 43, pal.wallPrimary);
  }

  carveTieredPortal(vol, '+z', 33, 3, 43, bVy, 9, 20, pal);
  stampTieredWindowsZ(vol, 14, [24, 56], bVy + 7, bVy + 13, pal, -1, 1);
  stampTieredWindowsX(vol, 13, [23], bVy + 7, bVy + 13, pal, -1, 1);
  stampTieredWindowsX(vol, 65, [23], bVy + 7, bVy + 13, pal, 1, 1);
  stampYardAndIvyDetails(vol, 10, 10, 68, 48, pal, 43, 9);
}

function sculptStoneWallT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 10, 10, 82, 54, pal);

  // Heavy cut-bluestone rampart body + walkable paved battlement deck (x=12..80, z=18..46)
  stampTieredBuildingShell(vol, 12, bVy, 18, 80, bVy + 30, 46, pal, {
    wallThick: 3,
    useHalfTimber: false,
    floorSlabVys: [bVy + 28],
  });
  // Crenellated stone merlons, embrasure gaps & projecting stone drainage spouts
  for (let vx = 12; vx <= 78; vx += 7) {
    vol.box(vx, bVy + 31, 45, vx + 3, bVy + 36, 47, pal.wallQuoin);
    vol.box(vx, bVy + 31, 17, vx + 3, bVy + 35, 19, pal.wallQuoin);
  }
  for (const dx of [24, 68]) {
    vol.box(dx, bVy + 26, 47, dx + 1, bVy + 27, 50, pal.plinthTrim);
  }

  // Covered half-timber slate-roofed sentry watch-house atop West rampart walk
  stampTieredBuildingShell(vol, 15, bVy + 30, 21, 43, bVy + 45, 43, pal, {
    wallThick: 3,
    useHalfTimber: true,
  });
  stampTieredPitchedRoof(vol, 15, 21, 43, 43, bVy + 46, pal, { ridgeAlongZ: false, dormer: false });

  carveTieredPortal(vol, '+z', 46, 3, 54, bVy, 9, 22, pal);
  stampTieredWindowsZ(vol, 46, [22, 36, 70], bVy + 9, bVy + 18, pal, 1, 2);
  stampTieredWindowsZ(vol, 18, [22, 46, 68], bVy + 9, bVy + 18, pal, -1, 2);
  stampTieredWindowsX(vol, 12, [32], bVy + 9, bVy + 18, pal, -1, 2);
  stampTieredWindowsX(vol, 80, [32], bVy + 9, bVy + 18, pal, 1, 2);
  stampYardAndIvyDetails(vol, 10, 10, 82, 54, pal, 54, 9);
}

function sculptWoodGateT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 10, 10, 74, 52, pal);

  // Twin notched-log gatehouse towers flanking >= 2.0m (20-voxel) carriageway + overhead thatch sentry bridge
  for (const [tx0, tx1] of [[12, 31], [53, 72]]) {
    stampTieredBuildingShell(vol, tx0, bVy, 16, tx1, bVy + 30, 44, pal, { wallThick: 3 });
  }
  stampTieredBuildingShell(vol, 20, bVy + 28, 19, 64, bVy + 42, 41, pal, { wallThick: 3 });
  stampTieredPitchedRoof(vol, 18, 19, 66, 41, bVy + 43, pal, { ridgeAlongZ: false });

  // Clear 2.0m carriageway + iron-strapped timber gate leaves swung ajar & bronze alarm gong
  vol.box(32, bVy, 14, 52, bVy + 27, 46, 0);
  carveTieredPortal(vol, '+z', 41, 3, 42, bVy, 10, 24, pal);
  vol.box(32, bVy, 24, 33, bVy + 23, 38, pal.timberDark);
  vol.box(51, bVy, 24, 52, bVy + 23, 38, pal.timberDark);
  vol.box(32, bVy + 9, 24, 33, bVy + 12, 38, pal.metalIron, MAT_METAL);
  vol.box(51, bVy + 9, 24, 52, bVy + 12, 38, pal.metalIron, MAT_METAL);
  vol.box(40, bVy + 33, 42, 44, bVy + 37, 43, pal.metalBronze, MAT_METAL);

  stampTieredWindowsZ(vol, 44, [21, 63], bVy + 9, bVy + 14, pal, 1, 1);
  stampTieredWindowsX(vol, 12, [30], bVy + 9, bVy + 14, pal, -1, 1);
  stampTieredWindowsX(vol, 72, [30], bVy + 9, bVy + 14, pal, 1, 1);
  stampYardAndIvyDetails(vol, 10, 10, 74, 52, pal, 42, 11);
}

function sculptBarbicanT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  const pal3 = TIER_PALETTES[3];
  stampTieredFoundationSkirt(vol, 10, 10, 106, 78, pal);

  // Twin projecting ashlar barbican flanking towers (West x=13..42, East x=74..103)
  for (const [tx0, tx1] of [[13, 42], [74, 103]]) {
    stampTieredBuildingShell(vol, tx0, bVy, 16, tx1, bVy + 50, 68, pal, {
      wallThick: 3,
      useHalfTimber: false,
      floorSlabVys: [bVy + 24],
    });
    vol.box(tx0 - 1, bVy + 50, 15, tx1 + 1, bVy + 51, 69, pal.plinthTrim);
    for (const vx of [tx0 + 1, tx1 - 7]) {
      vol.box(vx, bVy + 52, 15, vx + 6, bVy + 54, 17, pal.wallQuoin);
      vol.box(vx, bVy + 52, 67, vx + 6, bVy + 54, 69, pal.wallQuoin);
    }
  }

  // Central 2F copper-trimmed winch gatehouse over 2.4m `sculptArchway` carriage tunnel
  stampTieredBuildingShell(vol, 40, bVy + 28, 23, 76, bVy + 48, 61, pal3, {
    wallThick: 3,
    useHalfTimber: false,
  });
  stampTieredPitchedRoof(vol, 40, 23, 76, 61, bVy + 49, pal3, { ridgeAlongZ: false, chimney: false, dormer: false });

  sculptArchway(vol, {
    side: '+z',
    wallCoord: 61,
    wallThick: 3,
    centerCoord: 58,
    baseVy: bVy,
    halfSpan: 12,
    clearH: 27,
    pal: pal3,
  });
  vol.box(46, bVy, 14, 69, bVy + 22, 66, 0);
  // Raised spiked black-iron portcullis teeth under archway crown
  for (const px of [50, 58, 66]) {
    vol.box(px, bVy + 22, 60, px + 2, bVy + 29, 61, pal.metalIron, MAT_METAL);
  }
  stampHeraldicBanner(vol, { x: 56, yTop: bVy + 46, z: 61, width: 5, height: 11, facing: '+z', pal: pal3 });

  stampTieredWindowsZ(vol, 68, [27, 89], bVy + 32, bVy + 38, pal, 1, 1);
  stampTieredWindowsZ(vol, 16, [27], bVy + 32, bVy + 38, pal, -1, 1);
  stampTieredWindowsX(vol, 13, [42], bVy + 32, bVy + 39, pal, -1, 1);
  stampTieredWindowsX(vol, 103, [42], bVy + 32, bVy + 39, pal, 1, 1);
  stampYardAndIvyDetails(vol, 10, 10, 106, 78, pal, 58, 13);
}

function sculptWatchtowerT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 10, 10, 58, 52, pal);

  // 1F stone-and-log guard supply base
  stampTieredBuildingShell(vol, 15, bVy, 15, 53, bVy + 21, 46, pal, { wallThick: 3 });

  // 4 heavy corner timber watchtower legs & clean timber X-brace beams rising to upper lookout cab
  for (const cx of [17, 49]) {
    for (const cz of [17, 42]) {
      vol.box(cx, bVy + 21, cz, cx + 2, bVy + 45, cz + 2, pal.timberDark);
    }
  }
  vol.box(17, bVy + 30, 17, 51, bVy + 32, 18, pal.timberLight);
  vol.box(17, bVy + 30, 42, 51, bVy + 32, 43, pal.timberLight);
  vol.box(17, bVy + 30, 17, 18, bVy + 32, 44, pal.timberLight);
  vol.box(49, bVy + 30, 17, 50, bVy + 32, 44, pal.timberLight);
  // Climbing wooden ladder rungs ascending East face
  vol.box(54, bVy, 27, 54, bVy + 40, 28, pal.timberDark);
  vol.box(54, bVy, 33, 54, bVy + 40, 34, pal.timberDark);
  for (let ly = bVy + 3; ly <= bVy + 39; ly += 4) {
    vol.box(54, ly, 28, 54, ly, 33, pal.crateWood);
  }

  // Overhanging upper lookout deck, windbreak balustrade & steep thatch roof
  vol.box(14, bVy + 39, 14, 54, bVy + 41, 47, pal.timberLight);
  vol.box(14, bVy + 42, 14, 54, bVy + 45, 15, pal.timberDark);
  vol.box(14, bVy + 42, 46, 54, bVy + 45, 47, pal.timberDark);
  vol.box(14, bVy + 42, 14, 15, bVy + 45, 47, pal.timberDark);
  vol.box(53, bVy + 42, 14, 54, bVy + 45, 47, pal.timberDark);
  stampTieredPitchedRoof(vol, 15, 15, 53, 46, bVy + 46, pal, { ridgeAlongZ: false, chimney: false });

  carveTieredPortal(vol, '+z', 46, 3, 34, bVy, 9, 20, pal);
  stampTieredWindowsZ(vol, 15, [34], bVy + 7, bVy + 13, pal, -1, 1);
  stampTieredWindowsX(vol, 15, [30], bVy + 7, bVy + 13, pal, -1, 1);
  stampYardAndIvyDetails(vol, 10, 10, 58, 52, pal, 34, 9);
}

function sculptBeaconTowerT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 10, 10, 74, 66, pal);

  // 3-story cut-stone & quoin signal beacon tower + East 1F arrow-magazine slate-roofed annex
  stampTieredBuildingShell(vol, 15, bVy, 15, 53, bVy + 58, 54, pal, {
    wallThick: 3,
    useHalfTimber: false,
    floorSlabVys: [bVy + 20, bVy + 40],
  });
  stampTieredBuildingShell(vol, 51, bVy, 20, 71, bVy + 24, 49, pal, { wallThick: 3 });
  stampTieredPitchedRoof(vol, 51, 20, 71, 49, bVy + 25, pal, { ridgeAlongZ: true, chimney: false, dormer: false });

  // Corbelled stone battlement deck, crenellated merlons, blazing wrought-iron signal brazier & weather banner
  vol.box(13, bVy + 58, 13, 55, bVy + 61, 56, pal.plinthTrim);
  for (let vx = 13; vx <= 52; vx += 6) {
    vol.box(vx, bVy + 62, 13, vx + 3, bVy + 65, 14, pal.wallQuoin);
    vol.box(vx, bVy + 62, 55, vx + 3, bVy + 65, 56, pal.wallQuoin);
  }
  vol.box(30, bVy + 62, 30, 38, bVy + 67, 38, pal.metalIron, MAT_METAL);
  vol.box(31, bVy + 68, 31, 37, bVy + 73, 37, pal.hearthGlow, MAT_EMISSIVE);
  vol.box(50, bVy + 62, 51, 51, bVy + 76, 52, pal.metalBronze, MAT_METAL);
  stampHeraldicBanner(vol, { x: 46, yTop: bVy + 75, z: 52, width: 5, height: 10, facing: '+z', pal });

  carveTieredPortal(vol, '+z', 54, 3, 34, bVy, 9, 22, pal);
  stampTieredWindowsZ(vol, 54, [23, 45], bVy + 26, bVy + 34, pal, 1, 2);
  stampTieredWindowsZ(vol, 54, [34], bVy + 45, bVy + 53, pal, 1, 2);
  stampTieredWindowsZ(vol, 15, [23, 45], bVy + 10, bVy + 34, pal, -1, 2);
  stampTieredWindowsX(vol, 15, [25, 44], bVy + 26, bVy + 50, pal, -1, 2);
  stampTieredWindowsX(vol, 71, [34], bVy + 8, bVy + 16, pal, 1, 2);
  stampYardAndIvyDetails(vol, 10, 10, 74, 66, pal, 34, 9);
}

/* ============================================================================
 * Group 8: 6 Market District, Settler Housing & Civic Well Structures
 * ========================================================================== */

function sculptMarketStallsT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 10, 10, 70, 52, pal);

  // Rear notched-log market weigh-shed + twin front striped canvas merchant stall canopies
  stampTieredBuildingShell(vol, 14, bVy, 13, 66, bVy + 22, 35, pal, { wallThick: 3 });
  stampTieredPitchedRoof(vol, 14, 13, 66, 35, bVy + 23, pal, { ridgeAlongZ: false });

  // Left & Right striped vendor canopies & stocked produce/pottery counters (leaving center door clear)
  for (const [sx0, sx1] of [[12, 27], [53, 68]]) {
    vol.box(sx0, bVy, 39, sx1, bVy + 6, 46, pal.crateWood);
    vol.box(sx0 + 2, bVy + 7, 41, sx0 + 5, bVy + 8, 44, pal.bloomA);
    vol.box(sx0 + 7, bVy + 7, 41, sx0 + 10, bVy + 8, 44, pal.bloomB);
    vol.box(sx1 - 3, bVy + 7, 42, sx1 - 1, bVy + 9, 44, pal.metalBronze, MAT_METAL);
    vol.box(sx0, bVy, 46, sx0 + 1, bVy + 17, 47, pal.timberDark);
    vol.box(sx1 - 1, bVy, 46, sx1, bVy + 17, 47, pal.timberDark);
    for (let b = 0; b < 4; b += 1) {
      const bx0 = sx0 + b * 4;
      const bx1 = Math.min(sx1, bx0 + 3);
      const col = (b & 1) === 0 ? pal.awningA : pal.awningB;
      vol.box(bx0, bVy + 17, 36, bx1, bVy + 18, 42, col);
      vol.box(bx0, bVy + 15, 43, bx1, bVy + 17, 49, col);
    }
  }

  carveTieredPortal(vol, '+z', 35, 3, 40, bVy, 9, 20, pal);
  stampTieredWindowsZ(vol, 13, [26, 54], bVy + 7, bVy + 13, pal, -1, 1);
  stampTieredWindowsX(vol, 14, [24], bVy + 7, bVy + 13, pal, -1, 1);
  stampTieredWindowsX(vol, 66, [24], bVy + 7, bVy + 13, pal, 1, 1);
  stampYardAndIvyDetails(vol, 10, 10, 70, 52, pal, 40, 10);
}

function sculptMarketDepotT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 10, 10, 86, 64, pal);

  // 2-story half-timbered tariff ledger & cargo weigh-house + East bluestone unloading apron
  stampTieredBuildingShell(vol, 13, bVy, 15, 63, bVy + 38, 52, pal, {
    wallThick: 3,
    floorSlabVys: [bVy + 20],
  });
  stampTieredPitchedRoof(vol, 13, 15, 63, 52, bVy + 39, pal, { ridgeAlongZ: false });

  // Covered loading dock platform, striped freight canopy & two-wheel wooden handcart on East yard (x=64..83)
  vol.box(64, bVy, 18, 83, bVy + 3, 50, pal.plinthTrim);
  for (let b = 0; b < 5; b += 1) {
    const bx0 = 64 + b * 4;
    const bx1 = Math.min(83, bx0 + 3);
    vol.box(bx0, bVy + 21, 18, bx1, bVy + 23, 36, (b & 1) === 0 ? pal.awningA : pal.awningB);
  }
  vol.box(81, bVy + 3, 19, 82, bVy + 21, 20, pal.timberDark);
  vol.box(81, bVy + 3, 34, 82, bVy + 21, 35, pal.timberDark);
  // Parked wooden handcart with iron-rimmed wheels & stacked crates
  vol.box(67, bVy + 5, 39, 78, bVy + 8, 47, pal.crateWood);
  vol.box(70, bVy + 4, 38, 74, bVy + 7, 38, pal.metalIron, MAT_METAL);
  vol.box(70, bVy + 4, 48, 74, bVy + 7, 48, pal.metalIron, MAT_METAL);
  vol.box(69, bVy + 9, 41, 75, bVy + 13, 45, pal.awningB);

  carveTieredPortal(vol, '+z', 52, 3, 38, bVy, 9, 22, pal);
  stampTieredWindowsZ(vol, 52, [22, 54], bVy + 8, bVy + 15, pal, 1, 2);
  stampTieredWindowsZ(vol, 52, [22, 38, 54], bVy + 25, bVy + 32, pal, 1, 2);
  stampTieredWindowsZ(vol, 15, [22, 38, 54], bVy + 10, bVy + 32, pal, -1, 2);
  stampTieredWindowsX(vol, 13, [25, 42], bVy + 10, bVy + 32, pal, -1, 2);
  stampYardAndIvyDetails(vol, 10, 10, 86, 64, pal, 38, 9);
}

function sculptMarketArcadeT3(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 10, 10, 112, 82, pal);

  // Twin 2-story dressed ashlar & copper-eave guild emporiums flanking a covered 2.4m colonnaded arcade street
  for (const [sx0, sx1] of [[13, 46], [76, 109]]) {
    stampTieredBuildingShell(vol, sx0, bVy, 16, sx1, bVy + 46, 72, pal, {
      wallThick: 3,
      useHalfTimber: false,
      floorSlabVys: [bVy + 22],
    });
    stampTieredPitchedRoof(vol, sx0, 16, sx1, 72, bVy + 47, pal, {
      ridgeAlongZ: true,
      chimney: sx0 === 13,
      dormer: false,
    });
  }

  // Central covered 2F skywalk gallery & monumental `sculptArchway` bazaar street entrance (x=46..76)
  stampTieredBuildingShell(vol, 44, bVy + 26, 28, 78, bVy + 45, 60, pal, {
    wallThick: 3,
    useHalfTimber: false,
  });
  stampTieredPitchedRoof(vol, 44, 28, 78, 60, bVy + 46, pal, { ridgeAlongZ: false, chimney: false, dormer: false });

  sculptArchway(vol, {
    side: '+z',
    wallCoord: 60,
    wallThick: 3,
    centerCoord: 61,
    baseVy: bVy,
    halfSpan: 12,
    clearH: 26,
    pal,
  });
  vol.box(49, bVy, 14, 72, bVy + 22, 76, 0);

  // Wrought-iron grand emporium signboard arch & striped shopfront awnings + guild banners
  vol.box(45, bVy + 28, 70, 77, bVy + 30, 72, pal.metalIron, MAT_METAL);
  vol.box(57, bVy + 30, 71, 65, bVy + 36, 72, pal.metalBronze, MAT_METAL);
  for (const [ax0, ax1] of [[16, 44], [78, 106]]) {
    for (let b = 0; b < 4; b += 1) {
      const bx0 = ax0 + b * 7;
      const bx1 = Math.min(ax1, bx0 + 6);
      vol.box(bx0, bVy + 18, 73, bx1, bVy + 20, 76, (b & 1) === 0 ? pal.awningA : pal.awningB);
    }
  }
  stampCarvedBalcony(vol, 51, 71, bVy + 27, 60, 1, pal);
  stampHeraldicBanner(vol, { x: 27, yTop: bVy + 41, z: 72, width: 5, height: 12, facing: '+z', pal });
  stampHeraldicBanner(vol, { x: 90, yTop: bVy + 41, z: 72, width: 5, height: 12, facing: '+z', pal });

  stampTieredWindowsZ(vol, 72, [29, 93], bVy + 8, bVy + 15, pal, 1, 2);
  stampTieredWindowsZ(vol, 72, [29, 93], bVy + 28, bVy + 35, pal, 1, 2);
  stampTieredWindowsZ(vol, 60, [61], bVy + 31, bVy + 38, pal, 1, 2);
  stampTieredWindowsZ(vol, 16, [29, 93], bVy + 26, bVy + 34, pal, -1, 1);
  stampTieredWindowsX(vol, 13, [44], bVy + 26, bVy + 34, pal, -1, 1);
  stampTieredWindowsX(vol, 109, [44], bVy + 26, bVy + 34, pal, 1, 1);
  stampYardAndIvyDetails(vol, 10, 10, 112, 82, pal, 61, 13);
}

function sculptHousingCottageT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 10, 10, 62, 52, pal);

  stampTieredBuildingShell(vol, 13, bVy, 13, 59, bVy + 23, 42, pal, { wallThick: 3 });
  stampTieredPitchedRoof(vol, 13, 13, 59, 42, bVy + 24, pal, { ridgeAlongZ: false });

  // Fenced front vegetable garden plot with leafy greens & blossoms on front-left apron
  vol.box(13, bVy, 44, 24, bVy + 1, 49, pal.plinthB);
  vol.box(15, bVy + 2, 46, 17, bVy + 3, 48, pal.foliageA);
  vol.box(18, bVy + 2, 46, 20, bVy + 3, 48, pal.bloomA);
  vol.box(21, bVy + 2, 46, 23, bVy + 3, 48, pal.foliageA);
  vol.box(12, bVy, 50, 25, bVy + 3, 50, pal.timberLight);

  carveTieredPortal(vol, '+z', 42, 3, 38, bVy, 9, 20, pal);
  stampTieredWindowsZ(vol, 42, [20, 52], bVy + 8, bVy + 13, pal, 1, 1);
  stampTieredWindowsZ(vol, 13, [36], bVy + 8, bVy + 13, pal, -1, 1);
  stampTieredWindowsX(vol, 13, [27], bVy + 8, bVy + 13, pal, -1, 1);
  stampTieredWindowsX(vol, 59, [27], bVy + 8, bVy + 13, pal, 1, 1);
  stampYardAndIvyDetails(vol, 10, 10, 62, 52, pal, 38, 9);
}

function sculptHousingRowhouseT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 10, 10, 98, 68, pal);

  // Twin offset 2-story half-timbered blue-slate artisan townhouses (Unit A x=13..56, Unit B x=54..95)
  stampTieredBuildingShell(vol, 13, bVy, 18, 56, bVy + 40, 56, pal, {
    wallThick: 3,
    floorSlabVys: [bVy + 21],
  });
  stampTieredPitchedRoof(vol, 13, 18, 56, 56, bVy + 41, pal, { ridgeAlongZ: true, dormer: false });

  stampTieredBuildingShell(vol, 54, bVy, 15, 95, bVy + 44, 53, pal, {
    wallThick: 3,
    floorSlabVys: [bVy + 21],
  });
  stampTieredPitchedRoof(vol, 54, 15, 95, 53, bVy + 45, pal, { ridgeAlongZ: true, dormer: false });

  // Central artisan portal, flower-box casement windows & rear stone laundry clothesline posts
  carveTieredPortal(vol, '+z', 56, 3, 54, bVy, 9, 22, pal);
  stampTieredWindowsZ(vol, 56, [31], bVy + 8, bVy + 14, pal, 1, 1);
  stampTieredWindowsZ(vol, 56, [31], bVy + 26, bVy + 32, pal, 1, 1);
  stampTieredWindowsZ(vol, 53, [76], bVy + 8, bVy + 14, pal, 1, 1);
  stampTieredWindowsZ(vol, 53, [76], bVy + 28, bVy + 34, pal, 1, 1);
  stampTieredWindowsZ(vol, 18, [34], bVy + 18, bVy + 26, pal, -1, 1);
  stampTieredWindowsX(vol, 95, [34], bVy + 18, bVy + 26, pal, 1, 1);
  stampCarvedBalcony(vol, 66, 86, bVy + 22, 53, 1, pal);
  stampYardAndIvyDetails(vol, 10, 10, 98, 68, pal, 54, 9);
}

function sculptCivicWellPavilion(vol) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  const pal = TIER_PALETTES[3];
  stampTieredFoundationSkirt(vol, 10, 10, 66, 66, pal);

  // Outer colonnaded stone-and-timber civic water pavilion with 4 open `sculptArchway` portals (>= 2.0m clear)
  stampTieredBuildingShell(vol, 15, bVy, 15, 61, bVy + 28, 61, pal, {
    wallThick: 3,
    useHalfTimber: false,
  });
  vol.box(19, bVy, 19, 57, bVy + 25, 57, 0);
  sculptArchway(vol, { side: '+z', wallCoord: 61, wallThick: 3, centerCoord: 38, baseVy: bVy, halfSpan: 10, clearH: 22, pal });
  sculptArchway(vol, { side: '-z', wallCoord: 15, wallThick: 3, centerCoord: 38, baseVy: bVy, halfSpan: 10, clearH: 22, pal });
  sculptArchway(vol, { side: '+x', wallCoord: 61, wallThick: 3, centerCoord: 38, baseVy: bVy, halfSpan: 10, clearH: 22, pal });
  sculptArchway(vol, { side: '-x', wallCoord: 15, wallThick: 3, centerCoord: 38, baseVy: bVy, halfSpan: 10, clearH: 22, pal });
  vol.box(28, bVy, 12, 48, bVy + 20, 64, 0);
  vol.box(12, bVy, 28, 64, bVy + 20, 48, 0);

  // Corner floral planter plinths on pavilion piers
  vol.box(19, bVy, 62, 23, bVy + 3, 63, pal.crateWood);
  vol.box(53, bVy, 62, 57, bVy + 3, 63, pal.crateWood);

  // Central stepped octagonal bluestone wellhead + glowing spring water + iron-chain windlass & oak bucket
  vol.box(32, bVy - 2, 32, 44, bVy + 6, 44, pal.wallQuoin);
  vol.box(31, bVy + 6, 31, 45, bVy + 7, 45, pal.plinthTrim);
  vol.box(34, bVy - 1, 34, 42, bVy + 7, 42, 0);
  vol.box(34, bVy - 1, 34, 42, bVy + 3, 42, pal.waterGlow, MAT_EMISSIVE);
  // Windlass posts, crank axle, iron chain & suspended water bucket
  vol.box(32, bVy + 8, 37, 33, bVy + 19, 39, pal.timberDark);
  vol.box(43, bVy + 8, 37, 44, bVy + 19, 39, pal.timberDark);
  vol.box(31, bVy + 18, 38, 46, bVy + 19, 38, pal.metalIron, MAT_METAL);
  vol.box(38, bVy + 9, 38, 38, bVy + 18, 38, pal.metalIron, MAT_METAL);
  vol.box(37, bVy + 6, 37, 39, bVy + 9, 39, pal.crateWood);

  // Upturned verdigris-copper flying-eave pavilion roof & gilded bronze finial spire
  const topVy = stampTieredPitchedRoof(vol, 15, 15, 61, 61, bVy + 29, pal, {
    ridgeAlongZ: false,
    overhang: 4,
    chimney: false,
    dormer: false,
  });
  vol.box(37, topVy - 1, 37, 39, Math.min(vol.sy - 2, topVy + 6), 39, pal.metalBronze, MAT_METAL);

  stampYardAndIvyDetails(vol, 10, 10, 66, 66, pal, 38, 10);
}

export const DEFENSE_MARKET_HOUSING_KIT_SPECS = [
  // 7A. Perimeter Wall (T1 -> T2)
  {
    ownerNum: 719,
    id: 'c7_town_defense_palisade_t1',
    name: '尖桩护城栅',
    nameEn: 'Sharpened Log Palisade Wall',
    lore: '削尖巨木排桩捆扎横梁筑成的初阶护城木栅，内侧架设木板巡逻步廊与拒马刺，供两名民兵居高阻击野兽。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_palisade_wall_t1',
    stories: 1,
    doorClearWidthM: 1.75,
    sx: 78, sy: 68, sz: 58,
    declaredPrimitives: 170, declaredVertices: 6848,
    bounds: { min: { x: -3.3, y: -2.5, z: -2.3 }, max: { x: 3.4, y: 3.3, z: 2.4 } },
    tags: ['territory_kit', 'perimeter_wall', 'tier_1', 'palisade', 'defense'],
    kit: {
      upgradeLineId: 'perimeter_wall', tier: 1, maxTier: 2, prerequisiteId: null,
      buildCostGp: 70, timberUnits: 30, stoneUnits: 6, ironUnits: 3,
      residentBeds: 0, jobSlots: 2, jobRoleTag: 'town_guard', defenseRating: 18,
    },
    sculptFn: sculptPalisadeT1,
  },
  {
    ownerNum: 720,
    id: 'c7_town_defense_stonewall_t2',
    name: '青石护城墙',
    nameEn: 'Bluestone Crenellated Rampart',
    lore: '包边青条石砌筑的雉堞城墙段，顶部铺防滑石砖并开凿内凹射孔与排水石槽，四名弓手可稳守正面冲击。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_stone_wall_t2',
    stories: 2,
    doorClearWidthM: 1.8,
    sx: 94, sy: 88, sz: 66,
    declaredPrimitives: 220, declaredVertices: 9372,
    bounds: { min: { x: -4.1, y: -2.5, z: -2.7 }, max: { x: 4, y: 5.9, z: 2.6 } },
    tags: ['territory_kit', 'perimeter_wall', 'tier_2', 'stone_rampart', 'defense'],
    kit: {
      upgradeLineId: 'perimeter_wall', tier: 2, maxTier: 2, prerequisiteId: 'c7_town_defense_palisade_t1',
      buildCostGp: 260, timberUnits: 20, stoneUnits: 75, ironUnits: 16,
      residentBeds: 0, jobSlots: 4, jobRoleTag: 'town_guard', defenseRating: 46,
    },
    sculptFn: sculptStoneWallT2,
  },

  // 7B. Fortified Gate (T1 -> T2)
  {
    ownerNum: 721,
    id: 'c7_town_defense_woodgate_t1',
    name: '包铁木寨门',
    nameEn: 'Iron-Strapped Timber Stockade Gate',
    lore: '双柱原木门楼下挂铆铁厚木寨门，顶棚设茅草遮雨哨台与警报铜锣，三名守卫即可盘查车马并落闩闭寨。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_wood_gate_t1',
    stories: 2,
    doorClearWidthM: 2.0,
    sx: 86, sy: 84, sz: 64,
    declaredPrimitives: 195, declaredVertices: 7104,
    bounds: { min: { x: -3.7, y: -2.5, z: -2.6 }, max: { x: 3.6, y: 5.6, z: 2.5 } },
    tags: ['territory_kit', 'fortified_gate', 'tier_1', 'stockade_gate', 'defense'],
    kit: {
      upgradeLineId: 'fortified_gate', tier: 1, maxTier: 2, prerequisiteId: null,
      buildCostGp: 130, timberUnits: 42, stoneUnits: 14, ironUnits: 12,
      residentBeds: 1, jobSlots: 3, jobRoleTag: 'town_guard', defenseRating: 24,
    },
    sculptFn: sculptWoodGateT1,
  },
  {
    ownerNum: 722,
    id: 'c7_town_defense_barbican_t2',
    name: '瓮城铁闸门',
    nameEn: 'Ashlar Barbican Portcullis Gatehouse',
    lore: '双侧条石角台合围的瓮城重门，配备绞盘黑铁千斤闸与二层铜檐值守楼，六名卫兵可封锁主干道抵御强攻。',
    category: 'complex',
    baseClass: 'SettlementLayoutPlannerBase',
    buildingRole: 'territory_barbican_gate_t2',
    stories: 2,
    doorClearWidthM: 2.4,
    sx: 118, sy: 106, sz: 90,
    declaredPrimitives: 390, declaredVertices: 10972,
    bounds: { min: { x: -5.3, y: -2.5, z: -3.9 }, max: { x: 5.2, y: 6.4, z: 3.8 } },
    tags: ['territory_kit', 'fortified_gate', 'tier_2', 'barbican_portcullis', 'defense'],
    kit: {
      upgradeLineId: 'fortified_gate', tier: 2, maxTier: 2, prerequisiteId: 'c7_town_defense_woodgate_t1',
      buildCostGp: 540, timberUnits: 55, stoneUnits: 125, ironUnits: 44,
      residentBeds: 4, jobSlots: 6, jobRoleTag: 'town_guard', defenseRating: 72,
    },
    sculptFn: sculptBarbicanT2,
  },

  // 7C. Watchtower (T1 -> T2)
  {
    ownerNum: 723,
    id: 'c7_town_defense_watchtower_t1',
    name: '木架瞭望塔',
    nameEn: 'Braced Timber Sentry Watchtower',
    lore: '石墩四角斜撑原木架起的高耸茅草瞭望台，设攀爬木梯与防风护栏，两名哨兵可提前洞悉林外盗匪动向。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_watchtower_t1',
    stories: 2,
    doorClearWidthM: 1.75,
    sx: 70, sy: 92, sz: 64,
    declaredPrimitives: 180, declaredVertices: 6736,
    bounds: { min: { x: -2.9, y: -2.5, z: -2.6 }, max: { x: 2.8, y: 5.5, z: 2.5 } },
    tags: ['territory_kit', 'watch_tower', 'tier_1', 'sentry_post', 'defense'],
    kit: {
      upgradeLineId: 'watch_tower', tier: 1, maxTier: 2, prerequisiteId: null,
      buildCostGp: 95, timberUnits: 34, stoneUnits: 10, ironUnits: 5,
      residentBeds: 1, jobSlots: 2, jobRoleTag: 'town_guard', defenseRating: 20,
    },
    sculptFn: sculptWatchtowerT1,
  },
  {
    ownerNum: 724,
    id: 'c7_town_defense_beacontower_t2',
    name: '石砌烽火台',
    nameEn: 'Cut-Stone Signal Beacon Tower',
    lore: '切石隅角加固的三层烽火哨塔，底层储藏守城矢石，顶层堞台架设锻铁火盆与风向铜旗，夜间预警传遍全境。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_beacontower_t2',
    stories: 3,
    doorClearWidthM: 1.8,
    sx: 86, sy: 108, sz: 78,
    declaredPrimitives: 240, declaredVertices: 9944,
    bounds: { min: { x: -3.7, y: -2.5, z: -3.3 }, max: { x: 3.6, y: 7.7, z: 3.2 } },
    tags: ['territory_kit', 'watch_tower', 'tier_2', 'signal_beacon', 'defense'],
    kit: {
      upgradeLineId: 'watch_tower', tier: 2, maxTier: 2, prerequisiteId: 'c7_town_defense_watchtower_t1',
      buildCostGp: 310, timberUnits: 36, stoneUnits: 84, ironUnits: 22,
      residentBeds: 2, jobSlots: 4, jobRoleTag: 'town_guard', defenseRating: 52,
    },
    sculptFn: sculptBeaconTowerT2,
  },

  // 8A. Market District (T1 -> T2 -> T3)
  {
    ownerNum: 725,
    id: 'c7_town_market_stalls_t1',
    name: '露天集市棚',
    nameEn: 'Open-Air Striped Market Stalls',
    lore: '碎石坪上支起红黄条纹布篷与木制货台，陈列果蔬陶罐与麻袋谷物，可招揽三名行脚摊贩激活领地早期贸易。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_market_t1',
    stories: 1,
    doorClearWidthM: 1.75,
    sx: 80, sy: 72, sz: 64,
    declaredPrimitives: 185, declaredVertices: 6476,
    bounds: { min: { x: -3.4, y: -2.5, z: -2.6 }, max: { x: 3.5, y: 3.6, z: 2.5 } },
    tags: ['territory_kit', 'market_district', 'tier_1', 'vendor_stalls', 'commerce'],
    kit: {
      upgradeLineId: 'market_district', tier: 1, maxTier: 3, prerequisiteId: null,
      buildCostGp: 110, timberUnits: 30, stoneUnits: 12, ironUnits: 4,
      residentBeds: 0, jobSlots: 3, jobRoleTag: 'merchant', defenseRating: 6,
    },
    sculptFn: sculptMarketStallsT1,
  },
  {
    ownerNum: 726,
    id: 'c7_town_market_depot_t2',
    name: '行商卸货坪',
    nameEn: 'Caravan Freight Unloading Yard',
    lore: '青石铺装的马车卸货坪配半木过磅账房与木制手推车，五名账房与脚夫可高效吞吐大宗建材并征收过境商税。',
    category: 'building',
    baseClass: 'SettlementLayoutPlannerBase',
    buildingRole: 'territory_market_depot_t2',
    stories: 2,
    doorClearWidthM: 1.8,
    sx: 98, sy: 92, sz: 76,
    declaredPrimitives: 235, declaredVertices: 10140,
    bounds: { min: { x: -4.3, y: -2.5, z: -3.2 }, max: { x: 4.2, y: 5.7, z: 3.1 } },
    tags: ['territory_kit', 'market_district', 'tier_2', 'freight_depot', 'commerce'],
    kit: {
      upgradeLineId: 'market_district', tier: 2, maxTier: 3, prerequisiteId: 'c7_town_market_stalls_t1',
      buildCostGp: 280, timberUnits: 50, stoneUnits: 48, ironUnits: 14,
      residentBeds: 2, jobSlots: 5, jobRoleTag: 'merchant', defenseRating: 14,
    },
    sculptFn: sculptMarketDepotT2,
  },
  {
    ownerNum: 727,
    id: 'c7_town_market_arcade_t3',
    name: '长廊百货街',
    nameEn: 'Colonnade Grand Emporium Street',
    lore: '石拱柱廊与二层铜檐商铺连成一体，悬挂锻铁商号牌并设遮雨彩棚内街，可常驻九名掌柜经营稀缺百货。',
    category: 'complex',
    baseClass: 'SettlementLayoutPlannerBase',
    buildingRole: 'territory_market_arcade_t3',
    stories: 2,
    doorClearWidthM: 2.4,
    sx: 124, sy: 108, sz: 94,
    declaredPrimitives: 410, declaredVertices: 15060,
    bounds: { min: { x: -5.6, y: -2.5, z: -4.1 }, max: { x: 5.5, y: 6.5, z: 4 } },
    tags: ['territory_kit', 'market_district', 'tier_3', 'bazaar_arcade', 'commerce'],
    kit: {
      upgradeLineId: 'market_district', tier: 3, maxTier: 3, prerequisiteId: 'c7_town_market_depot_t2',
      buildCostGp: 680, timberUnits: 85, stoneUnits: 110, ironUnits: 30,
      residentBeds: 6, jobSlots: 9, jobRoleTag: 'merchant', defenseRating: 26,
    },
    sculptFn: sculptMarketArcadeT3,
  },

  // 8B. Resident Housing (T1 -> T2)
  {
    ownerNum: 728,
    id: 'c7_town_housing_cottage_t1',
    name: '移民安置屋',
    nameEn: 'Settler Thatch Homestead Cottage',
    lore: '夯土原木墙配厚实茅草斜顶与泥砖暖炕烟囱，门前附带小菜畦与木栅，可迅速安置四名新招募的垦荒居民。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_housing_t1',
    stories: 1,
    doorClearWidthM: 1.75,
    sx: 74, sy: 76, sz: 64,
    declaredPrimitives: 170, declaredVertices: 4980,
    bounds: { min: { x: -3.1, y: -2.5, z: -2.6 }, max: { x: 3, y: 3.9, z: 2.5 } },
    tags: ['territory_kit', 'resident_housing', 'tier_1', 'settler_cottage', 'residential'],
    kit: {
      upgradeLineId: 'resident_housing', tier: 1, maxTier: 2, prerequisiteId: null,
      buildCostGp: 75, timberUnits: 24, stoneUnits: 10, ironUnits: 2,
      residentBeds: 4, jobSlots: 1, jobRoleTag: 'settler', defenseRating: 6,
    },
    sculptFn: sculptHousingCottageT1,
  },
  {
    ownerNum: 729,
    id: 'c7_town_housing_rowhouse_t2',
    name: '工匠联排舍',
    nameEn: 'Artisan Half-Timber Rowhouses',
    lore: '双户联排的二层半木青瓦石宅，窗台点缀鲜花木箱且后院连通晾衣石坪，可体面安顿十二名熟练工匠及其家眷。',
    category: 'complex',
    baseClass: 'SettlementLayoutPlannerBase',
    buildingRole: 'territory_housing_rowhouse_t2',
    stories: 2,
    doorClearWidthM: 1.8,
    sx: 110, sy: 104, sz: 80,
    declaredPrimitives: 360, declaredVertices: 10164,
    bounds: { min: { x: -4.9, y: -2.5, z: -3.4 }, max: { x: 4.8, y: 6.4, z: 3.3 } },
    tags: ['territory_kit', 'resident_housing', 'tier_2', 'artisan_rowhouse', 'residential'],
    kit: {
      upgradeLineId: 'resident_housing', tier: 2, maxTier: 2, prerequisiteId: 'c7_town_housing_cottage_t1',
      buildCostGp: 340, timberUnits: 62, stoneUnits: 68, ironUnits: 18,
      residentBeds: 12, jobSlots: 3, jobRoleTag: 'settler', defenseRating: 18,
    },
    sculptFn: sculptHousingRowhouseT2,
  },

  // 8C. Civic Water Well Pavilion
  {
    ownerNum: 730,
    id: 'c7_town_civic_well_pavilion',
    name: '中心水井亭',
    nameEn: 'Town Square Bronze-Eave Well Pavilion',
    lore: '八角青石井栏上架设四柱铜顶飞檐汲水亭，配铁链辘轳木桶与歇脚长凳，为周边民居提供洁净水源与防火保障。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_civic_well_pavilion',
    stories: 1,
    doorClearWidthM: 2.0,
    sx: 78, sy: 88, sz: 78,
    declaredPrimitives: 190, declaredVertices: 7724,
    bounds: { min: { x: -3.3, y: -2.5, z: -3.3 }, max: { x: 3.2, y: 5.5, z: 3.2 } },
    tags: ['territory_kit', 'civic_well_plaza', 'tier_1', 'water_well', 'sanitation'],
    kit: {
      upgradeLineId: 'civic_well_plaza', tier: 1, maxTier: 1, prerequisiteId: null,
      buildCostGp: 115, timberUnits: 26, stoneUnits: 34, ironUnits: 8,
      residentBeds: 0, jobSlots: 2, jobRoleTag: 'steward', defenseRating: 10,
    },
    sculptFn: sculptCivicWellPavilion,
  },
];

export const DEFENSE_MARKET_HOUSING_KIT_ENTRIES = Object.freeze(
  DEFENSE_MARKET_HOUSING_KIT_SPECS.map((spec) => upgradePart2Entry(createTerritoryKitDescriptor(spec)))
);
