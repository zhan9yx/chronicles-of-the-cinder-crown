/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/defenseMarketHousingKits.js
 * 12 modular territory defense, market bazaar, settler housing, and civic well structures
 * covering Groups 7 & 8 of pack_c7_territory_town_building_kits.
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
  carveTieredPortal,
  stampTieredWindowsZ,
  stampTieredWindowsX,
  stampTieredPitchedRoof,
  stampYardAndIvyDetails,
  createTerritoryKitDescriptor,
} from './townVoxelEngine.js';

/* ============================================================================
 * Group 7: 6 Perimeter Defense Structures (Walls, Gates, Watchtowers)
 * ========================================================================== */

function sculptPalisadeT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 4, 5, 29, 20, pal);

  // Rear timber guardhouse shelter & covered patrol catwalk (z=7..14)
  stampTieredBuildingShell(vol, 6, bVy, 7, 27, bVy + 8, 15, pal, { wallThick: 2 });
  stampTieredPitchedRoof(vol, 6, 7, 17, 15, bVy + 9, pal, { ridgeAlongZ: false });

  // Sharpened multi-height peeled-log palisade wall along +Z defense front (z=16..17)
  for (let vx = 4; vx <= 29; vx += 1) {
    if (vx >= 15 && vx <= 21) continue; // Keep sally-port doorway (>= 1.75m) clear!
    const h = 10 + ((vx * 3) % 3);
    const col = (vx & 1) === 0 ? pal.timberDark : pal.timberLight;
    vol.box(vx, bVy, 16, vx, bVy + h, 17, col);
    vol.set(vx, bVy + h + 1, 16, pal.wallPrimary);
  }
  // Horizontal binding cross-beams & angled front abatis stakes (z=18..19)
  vol.box(4, bVy + 6, 15, 14, bVy + 6, 18, pal.timberDark);
  vol.box(22, bVy + 6, 15, 29, bVy + 6, 18, pal.timberDark);
  for (const sx of [6, 9, 12, 24, 27]) {
    vol.box(sx, bVy, 18, sx, bVy + 2, 19, pal.timberLight);
    vol.set(sx, bVy + 3, 20, pal.wallPrimary);
  }

  carveTieredPortal(vol, '+z', 15, 2, 18, bVy, 4, 10, pal);
  stampTieredWindowsZ(vol, 7, [9, 14, 24], bVy + 3, bVy + 6, pal, -1, 1);
  stampTieredWindowsX(vol, 6, [11], bVy + 3, bVy + 6, pal, -1, 1);
  stampTieredWindowsX(vol, 27, [11], bVy + 3, bVy + 6, pal, 1, 1);
  stampYardAndIvyDetails(vol, 4, 5, 29, 20, pal, 18, 4);
}

function sculptStoneWallT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 4, 5, 35, 22, pal);

  // Heavy cut-bluestone fortification wall body + walkable battlement deck (x=5..34, z=9..20)
  stampTieredBuildingShell(vol, 5, bVy, 9, 34, bVy + 13, 20, pal, {
    wallThick: 2,
    useHalfTimber: false,
    floorSlabVys: [bVy + 12],
  });
  // Crenellated stone merlons, recessed arrow-slits & drainage spouts along +Z & -Z parapets
  for (let vx = 5; vx <= 34; vx += 3) {
    vol.box(vx, bVy + 14, 20, vx + 1, bVy + 16, 21, pal.wallQuoin);
    vol.box(vx, bVy + 14, 8, vx + 1, bVy + 15, 9, pal.wallQuoin);
  }
  for (const dx of [10, 29]) {
    vol.box(dx, bVy + 11, 21, dx, bVy + 11, 22, pal.plinthTrim);
  }

  // Covered slate-roofed sentry watch-house atop West half of wall walk
  stampTieredBuildingShell(vol, 6, bVy + 13, 10, 18, bVy + 19, 19, pal, { wallThick: 1, useHalfTimber: true });
  stampTieredPitchedRoof(vol, 6, 10, 18, 19, bVy + 20, pal, { ridgeAlongZ: false });

  carveTieredPortal(vol, '+z', 20, 2, 23, bVy, 4, 10, pal);
  stampTieredWindowsZ(vol, 20, [10, 15, 30], bVy + 4, bVy + 9, pal, 1, 1);
  stampTieredWindowsZ(vol, 9, [10, 18, 28], bVy + 4, bVy + 9, pal, -1, 1);
  stampTieredWindowsX(vol, 5, [14], bVy + 4, bVy + 9, pal, -1, 1);
  stampTieredWindowsX(vol, 34, [14], bVy + 4, bVy + 9, pal, 1, 1);
  stampYardAndIvyDetails(vol, 4, 5, 35, 22, pal, 23, 4);
}

function sculptWoodGateT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 4, 5, 31, 22, pal);

  // Twin log gatehouse towers flanking 2.0m (8-voxel) carriageway + overhead thatch sentry bridge
  for (const [tx0, tx1] of [[5, 13], [22, 30]]) {
    stampTieredBuildingShell(vol, tx0, bVy, 8, tx1, bVy + 13, 19, pal, { wallThick: 2 });
  }
  stampTieredBuildingShell(vol, 8, bVy + 12, 9, 27, bVy + 18, 18, pal, { wallThick: 1 });
  stampTieredPitchedRoof(vol, 7, 9, 28, 18, bVy + 19, pal, { ridgeAlongZ: false });

  // Iron-banded timber gate leaves swung ajar & bronze alarm gong on sentry gallery
  vol.box(13, bVy, 12, 13, bVy + 10, 17, pal.timberDark);
  vol.box(22, bVy, 12, 22, bVy + 10, 17, pal.timberDark);
  vol.box(13, bVy + 4, 12, 13, bVy + 5, 17, pal.metalIron, MAT_METAL);
  vol.box(22, bVy + 4, 12, 22, bVy + 5, 17, pal.metalIron, MAT_METAL);
  vol.box(17, bVy + 14, 19, 18, bVy + 16, 19, pal.metalBronze, MAT_METAL);

  carveTieredPortal(vol, '+z', 18, 2, 17, bVy, 4, 11, pal);
  stampTieredWindowsZ(vol, 19, [9, 26], bVy + 4, bVy + 8, pal, 1, 1);
  stampTieredWindowsZ(vol, 8, [9, 26], bVy + 4, bVy + 8, pal, -1, 1);
  stampTieredWindowsX(vol, 5, [13], bVy + 4, bVy + 8, pal, -1, 1);
  stampTieredWindowsX(vol, 30, [13], bVy + 4, bVy + 8, pal, 1, 1);
  stampYardAndIvyDetails(vol, 4, 5, 31, 22, pal, 17, 5);
}

function sculptBarbicanT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  const pal3 = TIER_PALETTES[3];
  stampTieredFoundationSkirt(vol, 5, 5, 46, 34, pal);

  // Twin projecting ashlar barbican flanking towers (West x=6..18, East x=33..45)
  for (const [tx0, tx1] of [[6, 18], [33, 45]]) {
    stampTieredBuildingShell(vol, tx0, bVy, 8, tx1, bVy + 22, 30, pal, {
      wallThick: 2,
      useHalfTimber: false,
      floorSlabVys: [bVy + 11],
    });
    for (let vx = tx0; vx <= tx1; vx += 2) {
      vol.set(vx, bVy + 23, 8, pal.wallQuoin);
      vol.set(vx, bVy + 23, 30, pal.wallQuoin);
    }
    stampTieredPitchedRoof(vol, tx0 + 1, 10, tx1 - 1, 28, bVy + 23, pal, {
      ridgeAlongZ: true,
      chimney: tx0 === 6,
    });
  }

  // Central 2F winch bridge & bronze-trimmed roof over >= 2.25m carriage tunnel
  stampTieredBuildingShell(vol, 17, bVy + 12, 11, 34, bVy + 21, 27, pal3, {
    wallThick: 2,
    useHalfTimber: true,
  });
  stampTieredPitchedRoof(vol, 17, 11, 34, 27, bVy + 22, pal3, { ridgeAlongZ: false, chimney: false });

  // Clear carriage passage (x=21..30 = 2.5m wide) & raised spiked black-iron portcullis teeth
  vol.box(21, bVy, 7, 30, bVy + 11, 32, 0);
  carveTieredPortal(vol, '+z', 27, 2, 25, bVy, 5, 12, pal);
  for (let px = 21; px <= 30; px += 2) {
    vol.box(px, bVy + 12, 27, px, bVy + 14, 27, pal.metalIron, MAT_METAL);
  }

  stampTieredWindowsZ(vol, 30, [12, 39], bVy + 5, bVy + 9, pal, 1, 1);
  stampTieredWindowsZ(vol, 30, [12, 39], bVy + 14, bVy + 18, pal, 1, 1);
  stampTieredWindowsZ(vol, 27, [22, 29], bVy + 15, bVy + 19, pal3, 1, 1);
  stampTieredWindowsZ(vol, 8, [12, 39], bVy + 14, bVy + 18, pal, -1, 1);
  stampTieredWindowsX(vol, 6, [14, 24], bVy + 14, bVy + 18, pal, -1, 1);
  stampTieredWindowsX(vol, 45, [14, 24], bVy + 14, bVy + 18, pal, 1, 1);
  stampYardAndIvyDetails(vol, 5, 5, 46, 34, pal, 25, 6);
}

function sculptWatchtowerT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 5, 5, 24, 22, pal);

  // 1F stone-and-log guard supply base + climbing ladder shaft
  stampTieredBuildingShell(vol, 7, bVy, 7, 22, bVy + 9, 20, pal, { wallThick: 2 });

  // 4-corner heavy timber watchtower legs & X-brace framing rising to upper lookout cab (vy = bVy+10..bVy+19)
  for (const cx of [8, 21]) {
    for (const cz of [8, 19]) {
      vol.box(cx, bVy + 9, cz, cx + (cx === 8 ? 1 : -1), bVy + 20, cz + (cz === 8 ? 1 : -1), pal.timberDark);
    }
  }
  for (let s = 0; s <= 6; s += 1) {
    vol.set(10 + s, bVy + 10 + s, 8, pal.timberLight);
    vol.set(19 - s, bVy + 10 + s, 19, pal.timberLight);
    vol.set(8, bVy + 10 + s, 10 + s, pal.timberLight);
    vol.set(21, bVy + 10 + s, 17 - s, pal.timberLight);
  }
  // Wooden ladder rungs ascending East side
  for (let ly = bVy + 1; ly <= bVy + 16; ly += 2) {
    vol.box(22, ly, 13, 22, ly, 15, pal.crateWood);
  }

  // Overhanging upper lookout deck, windbreak balustrade & thatch hipped roof
  vol.box(7, bVy + 16, 7, 22, bVy + 17, 20, pal.timberLight);
  vol.box(7, bVy + 18, 7, 22, bVy + 19, 7, pal.timberDark);
  vol.box(7, bVy + 18, 20, 22, bVy + 19, 20, pal.timberDark);
  vol.box(7, bVy + 18, 7, 7, bVy + 19, 20, pal.timberDark);
  vol.box(22, bVy + 18, 7, 22, bVy + 19, 20, pal.timberDark);
  stampTieredPitchedRoof(vol, 7, 7, 22, 20, bVy + 21, pal, { ridgeAlongZ: false, chimney: false });

  carveTieredPortal(vol, '+z', 20, 2, 14, bVy, 4, 9, pal);
  stampTieredWindowsZ(vol, 7, [11, 18], bVy + 3, bVy + 6, pal, -1, 1);
  stampTieredWindowsX(vol, 7, [13], bVy + 3, bVy + 6, pal, -1, 1);
  stampYardAndIvyDetails(vol, 5, 5, 24, 22, pal, 14, 4);
}

function sculptBeaconTowerT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 5, 5, 30, 28, pal);

  // 3-story cut-stone & quoin beacon tower + East 1F arrow-magazine annex
  stampTieredBuildingShell(vol, 7, bVy, 7, 22, bVy + 25, 23, pal, {
    wallThick: 2,
    useHalfTimber: false,
    floorSlabVys: [bVy + 9, bVy + 18],
  });
  stampTieredBuildingShell(vol, 22, bVy, 9, 29, bVy + 10, 21, pal, { wallThick: 2 });
  stampTieredPitchedRoof(vol, 22, 9, 29, 21, bVy + 11, pal, { ridgeAlongZ: true, chimney: false });

  // Corbelled stone battlement deck, crenellated merlons & blazing wrought-iron beacon brazier on top
  vol.box(6, bVy + 25, 6, 23, bVy + 26, 24, pal.plinthTrim);
  for (let vx = 6; vx <= 23; vx += 3) {
    vol.box(vx, bVy + 27, 6, vx + 1, bVy + 28, 6, pal.wallQuoin);
    vol.box(vx, bVy + 27, 24, vx + 1, bVy + 28, 24, pal.wallQuoin);
  }
  vol.box(13, bVy + 27, 13, 16, bVy + 29, 17, pal.metalIron, MAT_METAL);
  vol.box(13, bVy + 30, 13, 16, bVy + 32, 17, pal.hearthGlow, MAT_EMISSIVE);
  vol.box(21, bVy + 27, 22, 21, bVy + 33, 22, pal.metalBronze, MAT_METAL);

  carveTieredPortal(vol, '+z', 23, 2, 14, bVy, 4, 10, pal);
  stampTieredWindowsZ(vol, 23, [10, 19], bVy + 12, bVy + 16, pal, 1, 1);
  stampTieredWindowsZ(vol, 23, [14], bVy + 20, bVy + 23, pal, 1, 1);
  stampTieredWindowsZ(vol, 7, [10, 19], bVy + 4, bVy + 16, pal, -1, 1);
  stampTieredWindowsX(vol, 7, [11, 19], bVy + 12, bVy + 22, pal, -1, 1);
  stampTieredWindowsX(vol, 29, [15], bVy + 3, bVy + 7, pal, 1, 1);
  stampYardAndIvyDetails(vol, 5, 5, 30, 28, pal, 14, 4);
}

/* ============================================================================
 * Group 8: 6 Market District, Settler Housing & Civic Well Structures
 * ========================================================================== */

function sculptMarketStallsT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 4, 5, 29, 22, pal);

  // Rear timber market weigh-shed + twin front striped canvas merchant stall canopies
  stampTieredBuildingShell(vol, 6, bVy, 6, 27, bVy + 9, 15, pal, { wallThick: 2 });
  stampTieredPitchedRoof(vol, 6, 6, 27, 15, bVy + 10, pal, { ridgeAlongZ: false });

  // Left & Right colorful striped vendor canopies & stocked produce/pottery counters (leaving center door clear)
  for (const [sx0, sx1] of [[5, 11], [22, 28]]) {
    vol.box(sx0, bVy, 17, sx1, bVy + 2, 20, pal.crateWood);
    vol.set(sx0 + 1, bVy + 3, 18, pal.bloomA);
    vol.set(sx0 + 3, bVy + 3, 18, pal.bloomB);
    vol.set(sx1 - 1, bVy + 3, 19, pal.metalBronze, MAT_METAL);
    vol.box(sx0, bVy, 20, sx0, bVy + 7, 20, pal.timberDark);
    vol.box(sx1, bVy, 20, sx1, bVy + 7, 20, pal.timberDark);
    for (let vx = sx0; vx <= sx1; vx += 1) {
      const col = ((vx >> 1) & 1) === 0 ? pal.awningA : pal.awningB;
      vol.box(vx, bVy + 7, 16, vx, bVy + 8, 18, col);
      vol.box(vx, bVy + 6, 19, vx, bVy + 7, 21, col);
    }
  }

  carveTieredPortal(vol, '+z', 15, 2, 16, bVy, 4, 9, pal);
  stampTieredWindowsZ(vol, 6, [10, 16, 23], bVy + 3, bVy + 6, pal, -1, 1);
  stampTieredWindowsX(vol, 6, [10], bVy + 3, bVy + 6, pal, -1, 1);
  stampTieredWindowsX(vol, 27, [10], bVy + 3, bVy + 6, pal, 1, 1);
  stampYardAndIvyDetails(vol, 4, 5, 29, 22, pal, 16, 4);
}

function sculptMarketDepotT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 5, 5, 36, 28, pal);

  // 2-story half-timbered tariff ledger & cargo weigh-house on West-North + bluestone unloading apron on East
  stampTieredBuildingShell(vol, 6, bVy, 7, 27, bVy + 16, 23, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 9],
  });
  stampTieredPitchedRoof(vol, 6, 7, 27, 23, bVy + 17, pal, { ridgeAlongZ: false });

  // Covered loading dock platform, jib hoist & two-wheel wooden handcart + cargo crates on East yard (x=28..35)
  vol.box(28, bVy, 9, 35, bVy + 1, 22, pal.plinthTrim);
  for (let vx = 28; vx <= 35; vx += 1) {
    vol.box(vx, bVy + 9, 9, vx, bVy + 10, 16, (vx & 1) === 0 ? pal.awningA : pal.awningB);
  }
  vol.box(34, bVy + 1, 9, 34, bVy + 9, 9, pal.timberDark);
  vol.box(34, bVy + 1, 16, 34, bVy + 9, 16, pal.timberDark);
  // Parked wooden handcart & stacked crates
  vol.box(29, bVy + 2, 18, 33, bVy + 3, 21, pal.crateWood);
  vol.set(30, bVy + 2, 17, pal.metalIron, MAT_METAL);
  vol.set(30, bVy + 2, 22, pal.metalIron, MAT_METAL);
  vol.box(30, bVy + 4, 19, 32, bVy + 5, 20, pal.awningB);

  carveTieredPortal(vol, '+z', 23, 2, 16, bVy, 4, 10, pal);
  stampTieredWindowsZ(vol, 23, [10, 23], bVy + 3, bVy + 7, pal, 1, 1);
  stampTieredWindowsZ(vol, 23, [10, 16, 23], bVy + 11, bVy + 14, pal, 1, 1);
  stampTieredWindowsZ(vol, 7, [10, 16, 23], bVy + 4, bVy + 14, pal, -1, 1);
  stampTieredWindowsX(vol, 6, [11, 19], bVy + 4, bVy + 14, pal, -1, 1);
  stampYardAndIvyDetails(vol, 5, 5, 36, 28, pal, 16, 4);
}

function sculptMarketArcadeT3(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 5, 5, 48, 36, pal);

  // Twin 2-story ashlar-and-bronze-eave guild shop buildings flanking covered central shopping arcade
  for (const [sx0, sx1] of [[6, 20], [33, 47]]) {
    stampTieredBuildingShell(vol, sx0, bVy, 8, sx1, bVy + 19, 32, pal, {
      wallThick: 2,
      useHalfTimber: true,
      floorSlabVys: [bVy + 10],
    });
    stampTieredPitchedRoof(vol, sx0, 8, sx1, 32, bVy + 20, pal, {
      ridgeAlongZ: true,
      chimney: sx0 === 6,
    });
  }

  // Central covered 2F skywalk gallery & wrought-iron merchant signboard archway spanning x=20..33
  stampTieredBuildingShell(vol, 19, bVy + 11, 14, 34, bVy + 19, 26, pal, { wallThick: 2 });
  stampTieredPitchedRoof(vol, 19, 14, 34, 26, bVy + 20, pal, { ridgeAlongZ: false, chimney: false });
  vol.box(21, bVy + 12, 31, 32, bVy + 13, 32, pal.metalIron, MAT_METAL);
  vol.box(25, bVy + 13, 32, 28, bVy + 16, 33, pal.metalBronze, MAT_METAL);

  // Striped shopfront awnings & clear 3.0m bazaar street thoroughfare
  for (let vx = 7; vx <= 19; vx += 1) {
    vol.box(vx, bVy + 8, 33, vx, bVy + 9, 34, ((vx >> 1) & 1) === 0 ? pal.awningA : pal.awningB);
  }
  for (let vx = 34; vx <= 46; vx += 1) {
    vol.box(vx, bVy + 8, 33, vx, bVy + 9, 34, ((vx >> 1) & 1) === 0 ? pal.awningA : pal.awningB);
  }
  vol.box(21, bVy, 7, 32, bVy + 10, 34, 0);

  stampTieredWindowsZ(vol, 32, [13, 40], bVy + 3, bVy + 7, pal, 1, 2);
  stampTieredWindowsZ(vol, 32, [13, 40], bVy + 13, bVy + 17, pal, 1, 2);
  stampTieredWindowsZ(vol, 26, [24, 29], bVy + 13, bVy + 17, pal, 1, 1);
  stampTieredWindowsZ(vol, 8, [13, 40], bVy + 4, bVy + 17, pal, -1, 2);
  stampTieredWindowsX(vol, 6, [14, 26], bVy + 4, bVy + 17, pal, -1, 1);
  stampTieredWindowsX(vol, 47, [14, 26], bVy + 4, bVy + 17, pal, 1, 1);
  stampYardAndIvyDetails(vol, 5, 5, 48, 36, pal, 26, 6);
}

function sculptHousingCottageT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 5, 5, 26, 22, pal);

  stampTieredBuildingShell(vol, 6, bVy, 6, 25, bVy + 9, 18, pal, { wallThick: 2 });
  stampTieredPitchedRoof(vol, 6, 6, 25, 18, bVy + 10, pal, { ridgeAlongZ: false });

  // Fenced front vegetable garden plot with leafy greens & blossoms on left front apron (x=6..10, z=19..21)
  vol.box(6, bVy, 19, 10, bVy, 21, pal.plinthB);
  vol.set(7, bVy + 1, 20, pal.foliageA);
  vol.set(8, bVy + 1, 20, pal.bloomA);
  vol.set(9, bVy + 1, 20, pal.foliageA);
  vol.box(5, bVy, 22, 10, bVy + 1, 22, pal.timberLight);

  carveTieredPortal(vol, '+z', 18, 2, 16, bVy, 4, 9, pal);
  stampTieredWindowsZ(vol, 18, [9, 22], bVy + 3, bVy + 6, pal, 1, 1);
  stampTieredWindowsZ(vol, 6, [10, 16, 21], bVy + 3, bVy + 6, pal, -1, 1);
  stampTieredWindowsX(vol, 6, [12], bVy + 3, bVy + 6, pal, -1, 1);
  stampTieredWindowsX(vol, 25, [12], bVy + 3, bVy + 6, pal, 1, 1);
  stampYardAndIvyDetails(vol, 5, 5, 26, 22, pal, 16, 4);
}

function sculptHousingRowhouseT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 5, 5, 42, 30, pal);

  // Twin offset 2-story half-timbered blue-slate artisan townhouses (Unit A x=6..23, Unit B x=23..41)
  stampTieredBuildingShell(vol, 6, bVy, 8, 24, bVy + 17, 25, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 9],
  });
  stampTieredPitchedRoof(vol, 6, 8, 24, 25, bVy + 18, pal, { ridgeAlongZ: true });

  stampTieredBuildingShell(vol, 23, bVy, 7, 41, bVy + 19, 24, pal, {
    wallThick: 2,
    floorSlabVys: [bVy + 9],
  });
  stampTieredPitchedRoof(vol, 23, 7, 41, 24, bVy + 20, pal, { ridgeAlongZ: true });

  // Central main archway & twin unit doors + flower-box casement windows
  carveTieredPortal(vol, '+z', 25, 2, 23, bVy, 4, 10, pal);
  stampTieredWindowsZ(vol, 25, [11, 17], bVy + 3, bVy + 7, pal, 1, 1);
  stampTieredWindowsZ(vol, 25, [11, 17], bVy + 11, bVy + 15, pal, 1, 1);
  stampTieredWindowsZ(vol, 24, [30, 36], bVy + 3, bVy + 7, pal, 1, 1);
  stampTieredWindowsZ(vol, 24, [30, 36], bVy + 12, bVy + 16, pal, 1, 1);
  stampTieredWindowsZ(vol, 8, [12, 18], bVy + 4, bVy + 15, pal, -1, 1);
  stampTieredWindowsZ(vol, 7, [29, 36], bVy + 4, bVy + 16, pal, -1, 1);
  stampTieredWindowsX(vol, 6, [12, 20], bVy + 4, bVy + 15, pal, -1, 1);
  stampTieredWindowsX(vol, 41, [12, 20], bVy + 4, bVy + 16, pal, 1, 1);
  stampYardAndIvyDetails(vol, 5, 5, 42, 30, pal, 23, 4);
}

function sculptCivicWellPavilion(vol) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  const pal = TIER_PALETTES[3];
  stampTieredFoundationSkirt(vol, 4, 4, 27, 27, pal);

  // Outer colonnaded stone-and-timber civic water pavilion with 4 open archways (>= 2.0m clear)
  stampTieredBuildingShell(vol, 6, bVy, 6, 25, bVy + 11, 25, pal, {
    wallThick: 2,
    useHalfTimber: true,
  });
  carveTieredPortal(vol, '+z', 25, 2, 15, bVy, 4, 9, pal);
  carveTieredPortal(vol, '-z', 6, 2, 15, bVy, 4, 9, pal);
  carveTieredPortal(vol, '+x', 25, 2, 15, bVy, 4, 9, pal);
  carveTieredPortal(vol, '-x', 6, 2, 15, bVy, 4, 9, pal);

  // Corner window niches & flower boxes on pavilion corner piers
  stampTieredWindowsZ(vol, 25, [9, 22], bVy + 3, bVy + 7, pal, 1, 1);
  stampTieredWindowsZ(vol, 6, [9, 22], bVy + 3, bVy + 7, pal, -1, 1);

  // Central stepped octagonal bluestone wellhead + glowing spring water + iron-chain windlass & oak bucket
  for (let vy = bVy - 2; vy <= bVy + 3; vy += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 4) continue;
        const inner = Math.abs(dx) <= 1 && Math.abs(dz) <= 1;
        if (inner) {
          if (vy <= bVy + 1) vol.set(15 + dx, vy, 15 + dz, pal.waterGlow, MAT_EMISSIVE);
          else vol.set(15 + dx, vy, 15 + dz, 0);
        } else {
          vol.set(15 + dx, vy, 15 + dz, vy === bVy + 3 ? pal.plinthTrim : pal.wallQuoin);
        }
      }
    }
  }
  // Windlass posts, crank axle, iron chain & suspended water bucket
  vol.box(13, bVy + 4, 15, 13, bVy + 8, 15, pal.timberDark);
  vol.box(17, bVy + 4, 15, 17, bVy + 8, 15, pal.timberDark);
  vol.box(13, bVy + 8, 15, 18, bVy + 8, 15, pal.metalIron, MAT_METAL);
  vol.box(15, bVy + 4, 15, 15, bVy + 7, 15, pal.metalIron, MAT_METAL);
  vol.set(15, bVy + 3, 15, pal.crateWood);

  // Upturned verdigris-copper flying-eave pavilion roof & bronze finial spire
  const topVy = stampTieredPitchedRoof(vol, 6, 6, 25, 25, bVy + 12, pal, {
    ridgeAlongZ: false,
    overhang: 2,
    chimney: false,
  });
  vol.box(15, topVy, 15, 16, Math.min(vol.sy - 2, topVy + 3), 16, pal.metalBronze, MAT_METAL);

  stampYardAndIvyDetails(vol, 4, 4, 27, 27, pal, 15, 4);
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
    sx: 34, sy: 28, sz: 26,
    declaredPrimitives: 170, declaredVertices: 13500,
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
    doorClearWidthM: 1.75,
    sx: 40, sy: 36, sz: 28,
    declaredPrimitives: 220, declaredVertices: 18500,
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
    sx: 36, sy: 34, sz: 28,
    declaredPrimitives: 195, declaredVertices: 15500,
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
    doorClearWidthM: 2.25,
    sx: 52, sy: 48, sz: 40,
    declaredPrimitives: 390, declaredVertices: 31000,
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
    sx: 30, sy: 38, sz: 28,
    declaredPrimitives: 180, declaredVertices: 14500,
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
    doorClearWidthM: 1.75,
    sx: 36, sy: 46, sz: 34,
    declaredPrimitives: 240, declaredVertices: 19500,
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
    sx: 34, sy: 28, sz: 28,
    declaredPrimitives: 185, declaredVertices: 14500,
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
    doorClearWidthM: 1.75,
    sx: 42, sy: 36, sz: 34,
    declaredPrimitives: 235, declaredVertices: 19500,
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
    doorClearWidthM: 2.25,
    sx: 54, sy: 48, sz: 42,
    declaredPrimitives: 410, declaredVertices: 33000,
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
    sx: 32, sy: 30, sz: 28,
    declaredPrimitives: 170, declaredVertices: 13500,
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
    doorClearWidthM: 1.75,
    sx: 48, sy: 44, sz: 36,
    declaredPrimitives: 360, declaredVertices: 29000,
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
    doorClearWidthM: 1.75,
    sx: 32, sy: 34, sz: 32,
    declaredPrimitives: 190, declaredVertices: 15500,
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
  DEFENSE_MARKET_HOUSING_KIT_SPECS.map((spec) => createTerritoryKitDescriptor(spec))
);
