/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/manorProductionKits.js
 * 18 Tier 1-to-3 modular territory buildings covering Lines 1-6:
 * - Lord Manor (T1-T3), Granary Barn (T1-T3), Lumber Mill (T1-T3),
 *   Stone Quarry (T1-T3), Town Tavern (T1-T3), Adventurer Branch (T1-T3).
 *
 * Strict hygiene:
 * - Zero external IP terms, zero Mithril, zero Unicode emoji, zero spaced middle-dots
 * - All Chinese names strictly 2-6 chars; all lore strictly 25-60 chars
 * - Zero smooth primitives; 100% stepped micro-voxel greedy meshes
 */

import {
  TOWN_FOUNDATION_VOXELS,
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

/**
 * Shared baseline compositor for a single/multi-story main hall + optional side wing + 4-side windows + yard details.
 */
function sculptStandardHallWithWing(vol, pal, cfg) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, cfg.px0, cfg.pz0, cfg.px1, cfg.pz1, pal);

  stampTieredBuildingShell(vol, cfg.x0, bVy, cfg.z0, cfg.x1, bVy + cfg.wallH, cfg.z1, pal, {
    wallThick: 2,
    useHalfTimber: cfg.useHalfTimber,
    floorSlabVys: cfg.slabs || [],
  });
  stampTieredPitchedRoof(vol, cfg.x0, cfg.z0, cfg.x1, cfg.z1, bVy + cfg.wallH + 1, pal, {
    ridgeAlongZ: Boolean(cfg.ridgeAlongZ),
    pitchRatio: cfg.pitchRatio ?? 0.72,
  });

  if (cfg.wing) {
    const w = cfg.wing;
    stampTieredBuildingShell(vol, w.x0, bVy, w.z0, w.x1, bVy + w.wallH, w.z1, pal, {
      wallThick: 2,
      useHalfTimber: w.useHalfTimber ?? cfg.useHalfTimber,
      floorSlabVys: w.slabs || [],
    });
    stampTieredPitchedRoof(vol, w.x0, w.z0, w.x1, w.z1, bVy + w.wallH + 1, pal, {
      ridgeAlongZ: Boolean(w.ridgeAlongZ),
      pitchRatio: 0.68,
      chimney: false,
    });
  }

  const doorX = cfg.doorX ?? ((cfg.x0 + cfg.x1) >> 1);
  const doorSpan = cfg.doorSpan ?? 4;
  carveTieredPortal(vol, '+z', cfg.z1, 2, doorX, bVy, doorSpan, cfg.doorH ?? 11, pal);

  if (cfg.winFrontX) stampTieredWindowsZ(vol, cfg.z1, cfg.winFrontX, bVy + 3, bVy + 7, pal, 1, 1);
  if (cfg.winBackX) stampTieredWindowsZ(vol, cfg.z0, cfg.winBackX, bVy + 3, bVy + 7, pal, -1, 1);
  if (cfg.winWestZ) stampTieredWindowsX(vol, cfg.x0, cfg.winWestZ, bVy + 3, bVy + 7, pal, -1, 1);
  if (cfg.winEastZ) stampTieredWindowsX(vol, cfg.x1, cfg.winEastZ, bVy + 3, bVy + 7, pal, 1, 1);

  if (cfg.upperWinFrontX && cfg.wallH >= 17) {
    stampTieredWindowsZ(vol, cfg.z1, cfg.upperWinFrontX, bVy + 13, bVy + 16, pal, 1, 1);
    if (cfg.winBackX) stampTieredWindowsZ(vol, cfg.z0, cfg.winBackX, bVy + 13, bVy + 16, pal, -1, 1);
  }

  stampYardAndIvyDetails(vol, cfg.px0, cfg.pz0, cfg.px1, cfg.pz1, pal, doorX, doorSpan);
}

/* ============================================================================
 * 1. Lord Manor Line (T1 -> T2 -> T3)
 * ========================================================================== */

function sculptLordManorT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 5, pz0: 5, px1: 28, pz1: 24,
    x0: 6, z0: 6, x1: 27, z1: 21,
    wallH: 10,
    doorX: 16,
    winFrontX: [9, 24],
    winBackX: [10, 17, 23],
    winWestZ: [10, 17],
    winEastZ: [10, 17],
  });
  // Front timber veranda posts & lord pennant mast
  for (const vx of [8, 12, 20, 25]) {
    vol.box(vx, bVy, 23, vx, bVy + 8, 23, pal.timberDark);
  }
  vol.box(7, bVy + 8, 21, 26, bVy + 9, 24, pal.roofAlt);
  vol.box(26, bVy, 23, 26, bVy + 14, 23, pal.timberDark);
  vol.box(27, bVy + 11, 23, 28, bVy + 13, 23, pal.awningA);
}

function sculptLordManorT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 5, pz0: 5, px1: 36, pz1: 30,
    x0: 6, z0: 7, x1: 28, z1: 27,
    wallH: 18,
    slabs: [bVy + 10],
    wing: { x0: 27, z0: 10, x1: 35, z1: 25, wallH: 11, ridgeAlongZ: true },
    doorX: 17,
    winFrontX: [10, 24],
    upperWinFrontX: [10, 17, 24],
    winBackX: [11, 18, 24],
    winWestZ: [12, 21],
    winEastZ: [14, 21],
  });
  // 2F cantilevered watch balcony over front portal
  vol.box(13, bVy + 10, 28, 21, bVy + 10, 30, pal.timberLight);
  vol.box(13, bVy + 11, 30, 21, bVy + 12, 30, pal.timberDark);
}

function sculptLordManorT3(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 5, pz0: 5, px1: 50, pz1: 40,
    x0: 13, z0: 7, x1: 42, z1: 32,
    wallH: 25,
    useHalfTimber: false,
    slabs: [bVy + 10, bVy + 19],
    wing: { x0: 5, z0: 11, x1: 14, z1: 30, wallH: 17, useHalfTimber: false, slabs: [bVy + 10], ridgeAlongZ: true },
    doorX: 27,
    doorSpan: 5,
    doorH: 12,
    winFrontX: [18, 37],
    upperWinFrontX: [18, 27, 37],
    winBackX: [18, 27, 37],
    winWestZ: [15, 25],
    winEastZ: [15, 25],
  });
  // East 3-story crenellated guard turret & forecourt carved stone fountain
  stampTieredBuildingShell(vol, 41, bVy, 11, 50, bVy + 29, 28, pal, {
    wallThick: 2,
    useHalfTimber: false,
    floorSlabVys: [bVy + 10, bVy + 19],
  });
  for (let vx = 41; vx <= 50; vx += 2) {
    vol.set(vx, bVy + 30, 11, pal.wallQuoin);
    vol.set(vx, bVy + 30, 28, pal.wallQuoin);
  }
  stampTieredPitchedRoof(vol, 42, 12, 49, 27, bVy + 30, pal, { ridgeAlongZ: true, chimney: false });

  // Forecourt stone fountain basin (strictly west of main door clearance)
  vol.box(16, bVy, 35, 20, bVy + 1, 39, pal.plinthTrim);
  vol.box(17, bVy + 1, 36, 19, bVy + 1, 38, pal.waterGlow, MAT_EMISSIVE);
  vol.box(18, bVy + 1, 37, 18, bVy + 3, 37, pal.metalBronze, MAT_METAL);
}

/* ============================================================================
 * 2. Granary Barn Line (T1 -> T2 -> T3)
 * ========================================================================== */

function sculptGranaryT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 5, pz0: 5, px1: 24, pz1: 22,
    x0: 6, z0: 6, x1: 23, z1: 20,
    wallH: 9,
    doorX: 14,
    winFrontX: [8, 20],
    winBackX: [9, 15, 20],
    winWestZ: [10, 16],
    winEastZ: [10, 16],
  });
  // Golden grain sack stack & timber unloading ramp beside door
  vol.box(6, bVy, 21, 9, bVy + 2, 22, pal.awningB);
  vol.set(7, bVy + 3, 21, pal.roofWeather);
}

function sculptGranaryT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 5, 5, 32, 26, pal);
  // Twin side-by-side brick-and-stone granary bays
  for (const [bx0, bx1] of [[6, 18], [19, 31]]) {
    stampTieredBuildingShell(vol, bx0, bVy, 7, bx1, bVy + 15, 23, pal, {
      wallThick: 2,
      floorSlabVys: [bVy + 9],
    });
    stampTieredPitchedRoof(vol, bx0, 7, bx1, 23, bVy + 16, pal, {
      ridgeAlongZ: true,
      chimney: bx0 === 6,
    });
  }
  carveTieredPortal(vol, '+z', 23, 2, 18, bVy, 4, 11, pal);
  stampTieredWindowsZ(vol, 23, [10, 27], bVy + 4, bVy + 7, pal, 1, 1);
  stampTieredWindowsZ(vol, 23, [12, 25], bVy + 11, bVy + 14, pal, 1, 1);
  stampTieredWindowsZ(vol, 7, [11, 25], bVy + 4, bVy + 13, pal, -1, 1);
  stampTieredWindowsX(vol, 6, [11, 19], bVy + 4, bVy + 12, pal, -1, 1);
  stampTieredWindowsX(vol, 31, [11, 19], bVy + 4, bVy + 12, pal, 1, 1);
  // Overhead hayloft hoist beam & pulley
  vol.box(12, bVy + 15, 23, 12, bVy + 16, 26, pal.timberDark);
  vol.set(12, bVy + 14, 26, pal.metalIron, MAT_METAL);
  stampYardAndIvyDetails(vol, 5, 5, 32, 26, pal, 18, 4);
}

function sculptGranaryT3(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 5, pz0: 5, px1: 40, pz1: 32,
    x0: 6, z0: 7, x1: 39, z1: 28,
    wallH: 20,
    useHalfTimber: false,
    slabs: [bVy + 11],
    doorX: 22,
    doorSpan: 5,
    winFrontX: [11, 34],
    upperWinFrontX: [11, 22, 34],
    winBackX: [11, 22, 34],
    winWestZ: [12, 22],
    winEastZ: [12, 22],
  });
  // Stone buttress piers & three rooftop bronze ventilation cupolas
  for (const bx of [10, 18, 27, 35]) {
    vol.box(bx, bVy, 6, bx + 1, bVy + 16, 6, pal.wallQuoin);
  }
  for (const vx of [14, 22, 30]) {
    vol.box(vx - 1, bVy + 28, 16, vx + 1, bVy + 31, 18, pal.wallQuoin);
    vol.box(vx - 2, bVy + 31, 15, vx + 2, bVy + 32, 19, pal.metalBronze, MAT_METAL);
  }
}

/* ============================================================================
 * 3. Lumber Mill Line (T1 -> T2 -> T3)
 * ========================================================================== */

function sculptLumberT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 5, pz0: 5, px1: 26, pz1: 22,
    x0: 6, z0: 6, x1: 20, z1: 20,
    wallH: 9,
    doorX: 13,
    winFrontX: [8],
    winBackX: [10, 16],
    winWestZ: [10, 16],
    winEastZ: [13],
  });
  // Open timber saw-shed canopy on East side + stacked raw logs & sawhorse
  vol.box(21, bVy, 8, 25, bVy + 8, 19, 0);
  for (const pz of [8, 19]) vol.box(25, bVy, pz, 25, bVy + 7, pz, pal.timberDark);
  vol.box(20, bVy + 8, 7, 26, bVy + 9, 20, pal.roofMain);
  vol.box(22, bVy, 10, 24, bVy + 2, 17, pal.timberLight);
  vol.box(22, bVy + 2, 13, 24, bVy + 3, 14, pal.metalIron, MAT_METAL);
}

function sculptLumberT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 5, pz0: 5, px1: 34, pz1: 28,
    x0: 11, z0: 7, x1: 33, z1: 25,
    wallH: 15,
    slabs: [bVy + 9],
    doorX: 22,
    winFrontX: [14, 30],
    upperWinFrontX: [15, 29],
    winBackX: [15, 22, 29],
    winWestZ: [11, 21],
    winEastZ: [11, 21],
  });
  // West stone water-flume channel + glowing stream + stepped octagonal timber waterwheel (x=6..9)
  vol.box(5, bVy - 1, 7, 9, bVy + 1, 25, pal.plinthA);
  vol.box(6, bVy, 7, 8, bVy, 25, pal.waterGlow, MAT_EMISSIVE);
  vol.box(7, bVy + 5, 15, 11, bVy + 6, 16, pal.metalIron, MAT_METAL);
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      const m = Math.abs(dy) + Math.abs(dz);
      if (m >= 4 && m <= 6) {
        vol.set(7, bVy + 5 + dy, 15 + dz, pal.timberDark);
      }
    }
  }
}

function sculptLumberT3(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 5, pz0: 5, px1: 42, pz1: 32,
    x0: 6, z0: 7, x1: 33, z1: 28,
    wallH: 20,
    useHalfTimber: false,
    slabs: [bVy + 10],
    wing: { x0: 33, z0: 9, x1: 41, z1: 25, wallH: 13, useHalfTimber: true, ridgeAlongZ: true },
    doorX: 19,
    doorSpan: 5,
    winFrontX: [10, 29],
    upperWinFrontX: [10, 19, 29],
    winBackX: [10, 19, 29],
    winWestZ: [12, 22],
    winEastZ: [12, 22],
  });
  // Tall red-brick wood-seasoning kiln chimney & bronze-geared timber jib crane on East yard
  vol.box(38, bVy, 9, 40, bVy + 26, 11, pal.chimneyBrick);
  vol.set(39, bVy + 26, 10, pal.hearthGlow, MAT_EMISSIVE);
  vol.box(37, bVy, 27, 38, bVy + 16, 28, pal.timberDark);
  vol.box(34, bVy + 15, 27, 41, bVy + 16, 28, pal.metalBronze, MAT_METAL);
}

/* ============================================================================
 * 4. Stone Quarry Line (T1 -> T2 -> T3)
 * ========================================================================== */

function sculptQuarryT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 5, pz0: 5, px1: 26, pz1: 22,
    x0: 6, z0: 6, x1: 21, z1: 19,
    wallH: 9,
    doorX: 13,
    winFrontX: [8, 19],
    winBackX: [9, 17],
    winWestZ: [10, 15],
    winEastZ: [12],
  });
  // Stepped quarry rock bench & rough-hewn ashlar blocks on East side
  vol.box(22, bVy, 7, 25, bVy + 4, 15, pal.plinthA);
  vol.box(22, bVy, 17, 24, bVy + 2, 19, pal.wallQuoin);
  vol.box(23, bVy + 2, 18, 25, bVy + 4, 18, pal.metalIron, MAT_METAL);
}

function sculptQuarryT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 5, pz0: 5, px1: 34, pz1: 28,
    x0: 6, z0: 7, x1: 26, z1: 24,
    wallH: 15,
    slabs: [bVy + 9],
    doorX: 16,
    winFrontX: [9, 23],
    upperWinFrontX: [10, 22],
    winBackX: [10, 16, 22],
    winWestZ: [11, 19],
    winEastZ: [11, 19],
  });
  // East A-frame heavy timber hoist pulley & iron rail flatbed with dressed stone block
  vol.box(28, bVy, 10, 28, bVy + 13, 10, pal.timberDark);
  vol.box(28, bVy, 20, 28, bVy + 13, 20, pal.timberDark);
  vol.box(27, bVy + 13, 9, 32, bVy + 14, 21, pal.timberDark);
  vol.box(30, bVy + 8, 15, 30, bVy + 13, 15, pal.metalIron, MAT_METAL);
  vol.box(29, bVy + 5, 14, 31, bVy + 7, 16, pal.wallPrimary);
  vol.box(28, bVy, 8, 32, bVy, 23, pal.metalIron, MAT_METAL);
}

function sculptQuarryT3(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 5, pz0: 5, px1: 42, pz1: 34,
    x0: 6, z0: 7, x1: 31, z1: 28,
    wallH: 20,
    useHalfTimber: false,
    slabs: [bVy + 10],
    wing: { x0: 31, z0: 8, x1: 41, z1: 20, wallH: 13, useHalfTimber: false, ridgeAlongZ: true },
    doorX: 18,
    doorSpan: 5,
    winFrontX: [10, 27],
    upperWinFrontX: [10, 18, 27],
    winBackX: [10, 18, 27],
    winWestZ: [12, 22],
    winEastZ: [24],
  });
  // Overhead gantry bronze-pulley crane & water-polishing trough in South-East yard
  vol.box(33, bVy, 22, 33, bVy + 15, 22, pal.timberDark);
  vol.box(40, bVy, 22, 40, bVy + 15, 22, pal.timberDark);
  vol.box(32, bVy + 15, 21, 41, bVy + 16, 23, pal.metalBronze, MAT_METAL);
  vol.box(34, bVy, 25, 39, bVy + 2, 28, pal.plinthTrim);
  vol.box(35, bVy + 2, 26, 38, bVy + 2, 27, pal.waterGlow, MAT_EMISSIVE);
}

/* ============================================================================
 * 5. Town Tavern Line (T1 -> T2 -> T3)
 * ========================================================================== */

function sculptTavernT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 5, pz0: 5, px1: 26, pz1: 22,
    x0: 6, z0: 6, x1: 25, z1: 19,
    wallH: 9,
    doorX: 15,
    winFrontX: [9, 22],
    winBackX: [9, 15, 22],
    winWestZ: [10, 15],
    winEastZ: [10, 15],
  });
  // Roadside ale barrels & striped drinking canopy on front apron
  vol.box(6, bVy, 20, 8, bVy + 2, 21, pal.timberLight);
  vol.set(7, bVy + 1, 21, pal.metalIron, MAT_METAL);
}

function sculptTavernT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 5, pz0: 5, px1: 34, pz1: 28,
    x0: 8, z0: 7, x1: 33, z1: 25,
    wallH: 17,
    slabs: [bVy + 9],
    doorX: 20,
    winFrontX: [12, 29],
    upperWinFrontX: [12, 20, 29],
    winBackX: [12, 20, 29],
    winWestZ: [12, 20],
    winEastZ: [12, 20],
  });
  // Massive exterior red-brick roast-hearth chimney projecting on West gable
  vol.box(5, bVy, 13, 8, bVy + 26, 17, pal.chimneyBrick);
  vol.box(4, bVy + 26, 12, 9, bVy + 27, 18, pal.plinthTrim);
  vol.set(6, bVy + 2, 18, pal.hearthGlow, MAT_EMISSIVE);
}

function sculptTavernT3(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 5, pz0: 5, px1: 48, pz1: 38,
    x0: 10, z0: 8, x1: 41, z1: 31,
    wallH: 23,
    useHalfTimber: true,
    slabs: [bVy + 10, bVy + 18],
    wing: { x0: 41, z0: 10, x1: 48, z1: 28, wallH: 13, ridgeAlongZ: true },
    doorX: 25,
    doorSpan: 5,
    winFrontX: [15, 36],
    upperWinFrontX: [15, 25, 36],
    winBackX: [15, 25, 36],
    winWestZ: [14, 24],
    winEastZ: [14, 24],
  });
  // Wraparound 2F cantilevered banquet dining gallery & twin brick kitchen chimneys
  vol.box(8, bVy + 10, 32, 42, bVy + 10, 34, pal.timberLight);
  vol.box(8, bVy + 11, 34, 42, bVy + 12, 34, pal.timberDark);
  for (const cz of [12, 22]) {
    vol.box(6, bVy, cz, 9, bVy + 29, cz + 3, pal.chimneyBrick);
  }
}

/* ============================================================================
 * 6. Adventurer Branch Line (T1 -> T2 -> T3)
 * ========================================================================== */

function sculptGuildT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 5, pz0: 5, px1: 26, pz1: 22,
    x0: 6, z0: 6, x1: 25, z1: 19,
    wallH: 10,
    doorX: 15,
    winFrontX: [9, 22],
    winBackX: [10, 21],
    winWestZ: [10, 15],
    winEastZ: [10, 15],
  });
  // Outdoor thatch-roofed wooden bounty notice board & hitching post on front left
  vol.box(6, bVy, 21, 10, bVy + 5, 21, pal.timberDark);
  vol.box(7, bVy + 2, 21, 9, bVy + 4, 21, pal.awningB);
  vol.box(5, bVy + 5, 20, 11, bVy + 6, 22, pal.roofMain);
}

function sculptGuildT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 5, pz0: 5, px1: 34, pz1: 28,
    x0: 6, z0: 7, x1: 27, z1: 25,
    wallH: 17,
    slabs: [bVy + 9],
    wing: { x0: 27, z0: 10, x1: 34, z1: 23, wallH: 10, ridgeAlongZ: true },
    doorX: 16,
    winFrontX: [9, 23],
    upperWinFrontX: [10, 16, 23],
    winBackX: [10, 16, 23],
    winWestZ: [11, 20],
    winEastZ: [13, 20],
  });
  // Wrought-iron sword-and-shield guild crest above front portal
  vol.box(15, bVy + 13, 26, 17, bVy + 16, 27, pal.metalBronze, MAT_METAL);
}

function sculptGuildT3(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 5, pz0: 5, px1: 48, pz1: 38,
    x0: 12, z0: 8, x1: 40, z1: 31,
    wallH: 22,
    useHalfTimber: false,
    slabs: [bVy + 10],
    wing: { x0: 5, z0: 11, x1: 12, z1: 28, wallH: 14, useHalfTimber: false, ridgeAlongZ: true },
    doorX: 26,
    doorSpan: 5,
    winFrontX: [16, 35],
    upperWinFrontX: [16, 26, 35],
    winBackX: [16, 26, 35],
    winWestZ: [14, 24],
    winEastZ: [14, 24],
  });
  // Southeast stepped octagonal watch-bell tower rising 3 stories + bronze bellspire
  for (let vy = bVy; vy <= bVy + 28; vy += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 7) continue;
        const inner = Math.abs(dx) <= 3 && Math.abs(dz) <= 3 && vy < bVy + 28;
        vol.set(43 + dx, vy, 26 + dz, inner ? 0 : (vy % 7 === 0 ? pal.plinthTrim : pal.wallPrimary));
      }
    }
  }
  for (let s = 0; s <= 6; s += 1) {
    const r = Math.max(1, 6 - s);
    vol.box(43 - r, bVy + 29 + s, 26 - r, 43 + r, bVy + 29 + s, 26 + r, s === 6 ? pal.metalBronze : pal.roofMain, s === 6 ? MAT_METAL : MAT_MATTE);
  }
}

export const MANOR_PRODUCTION_KIT_SPECS = [
  // 1. Lord Manor (T1 - T3)
  {
    ownerNum: 701,
    id: 'c7_town_lord_manor_t1',
    name: '初阶领主宅',
    nameEn: 'Pioneer Timber Lord Manor',
    lore: '夯土石基上搭建的原木茅草领主初创宅院，内设四张随从床铺与地契木案，门前木廊可俯瞰首块开垦领地。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_lord_manor_t1',
    stories: 1,
    doorClearWidthM: 1.75,
    sx: 34, sy: 34, sz: 30,
    declaredPrimitives: 180, declaredVertices: 14000,
    tags: ['territory_kit', 'lord_manor', 'tier_1', 'timber_thatch', 'governance'],
    kit: {
      upgradeLineId: 'lord_manor', tier: 1, maxTier: 3, prerequisiteId: null,
      buildCostGp: 180, timberUnits: 40, stoneUnits: 15, ironUnits: 6,
      residentBeds: 4, jobSlots: 2, jobRoleTag: 'steward', defenseRating: 12,
    },
    sculptFn: sculptLordManorT1,
  },
  {
    ownerNum: 702,
    id: 'c7_town_lord_manor_t2',
    name: '二阶石砌府',
    nameEn: 'Masonry Half-Timber Manor House',
    lore: '换用切石勒脚与青瓦半木双层主楼，增设税粮账房与八名家丁宿位，二楼挑窗可兼顾全镇街巷巡防视野。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_lord_manor_t2',
    stories: 2,
    doorClearWidthM: 1.75,
    sx: 42, sy: 44, sz: 36,
    declaredPrimitives: 240, declaredVertices: 19000,
    tags: ['territory_kit', 'lord_manor', 'tier_2', 'half_timber', 'governance'],
    kit: {
      upgradeLineId: 'lord_manor', tier: 2, maxTier: 3, prerequisiteId: 'c7_town_lord_manor_t1',
      buildCostGp: 460, timberUnits: 65, stoneUnits: 55, ironUnits: 18,
      residentBeds: 8, jobSlots: 4, jobRoleTag: 'steward', defenseRating: 28,
    },
    sculptFn: sculptLordManorT2,
  },
  {
    ownerNum: 703,
    id: 'c7_town_lord_manor_t3',
    name: '三阶议事堡',
    nameEn: 'Grand Ashlar Council Keep',
    lore: '厚重花岗条石与铜饰飞檐筑成的三层领主议事城堡，配建侧翼卫队塔与内庭喷泉，可统辖十六名政务官吏。',
    category: 'complex',
    baseClass: 'ArchitecturalComplexBase',
    buildingRole: 'territory_lord_manor_t3',
    stories: 3,
    doorClearWidthM: 2.25,
    sx: 56, sy: 56, sz: 46,
    declaredPrimitives: 420, declaredVertices: 34000,
    tags: ['territory_kit', 'lord_manor', 'tier_3', 'ashlar_keep', 'governance'],
    kit: {
      upgradeLineId: 'lord_manor', tier: 3, maxTier: 3, prerequisiteId: 'c7_town_lord_manor_t2',
      buildCostGp: 1150, timberUnits: 95, stoneUnits: 140, ironUnits: 48,
      residentBeds: 16, jobSlots: 8, jobRoleTag: 'steward', defenseRating: 65,
    },
    sculptFn: sculptLordManorT3,
  },

  // 2. Granary Barn (T1 - T3)
  {
    ownerNum: 704,
    id: 'c7_town_granary_t1',
    name: '木架小粮仓',
    nameEn: 'Timber Frame Small Granary',
    lore: '垫高防潮乱石墩的原木茅草小谷仓，配单扇通风木百叶与卸粮木梯，可供两名农夫日常晾晒与储备秋粮。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_granary_t1',
    stories: 1,
    doorClearWidthM: 1.75,
    sx: 30, sy: 30, sz: 28,
    declaredPrimitives: 160, declaredVertices: 13000,
    tags: ['territory_kit', 'granary_barn', 'tier_1', 'agriculture', 'storage'],
    kit: {
      upgradeLineId: 'granary_barn', tier: 1, maxTier: 3, prerequisiteId: null,
      buildCostGp: 90, timberUnits: 28, stoneUnits: 8, ironUnits: 2,
      residentBeds: 1, jobSlots: 2, jobRoleTag: 'farmer', defenseRating: 5,
    },
    sculptFn: sculptGranaryT1,
  },
  {
    ownerNum: 705,
    id: 'c7_town_granary_t2',
    name: '砖石双谷仓',
    nameEn: 'Twin-Bay Masonry Granary',
    lore: '并列双跨砖石墙体配青瓦悬山顶，增设二层吊粮木滑轮与防鼠石槽，储粮容积翻倍并可驻留四名仓管农工。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_granary_t2',
    stories: 2,
    doorClearWidthM: 1.75,
    sx: 38, sy: 38, sz: 32,
    declaredPrimitives: 220, declaredVertices: 18500,
    tags: ['territory_kit', 'granary_barn', 'tier_2', 'agriculture', 'storage'],
    kit: {
      upgradeLineId: 'granary_barn', tier: 2, maxTier: 3, prerequisiteId: 'c7_town_granary_t1',
      buildCostGp: 240, timberUnits: 45, stoneUnits: 38, ironUnits: 10,
      residentBeds: 2, jobSlots: 4, jobRoleTag: 'farmer', defenseRating: 14,
    },
    sculptFn: sculptGranaryT2,
  },
  {
    ownerNum: 706,
    id: 'c7_town_granary_t3',
    name: '丰年巨粮库',
    nameEn: 'Abundant Harvest Great Granary',
    lore: '条石扶壁加固的高耸双层铜檐官仓，屋脊设三组拔风气楼与铁箍装卸廊，足可保障全城百户居民越冬口粮。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_granary_t3',
    stories: 2,
    doorClearWidthM: 2.0,
    sx: 46, sy: 48, sz: 38,
    declaredPrimitives: 270, declaredVertices: 22500,
    tags: ['territory_kit', 'granary_barn', 'tier_3', 'agriculture', 'storage'],
    kit: {
      upgradeLineId: 'granary_barn', tier: 3, maxTier: 3, prerequisiteId: 'c7_town_granary_t2',
      buildCostGp: 580, timberUnits: 75, stoneUnits: 92, ironUnits: 26,
      residentBeds: 4, jobSlots: 7, jobRoleTag: 'farmer', defenseRating: 26,
    },
    sculptFn: sculptGranaryT3,
  },

  // 3. Lumber Mill (T1 - T3)
  {
    ownerNum: 707,
    id: 'c7_town_lumber_t1',
    name: '林边伐木棚',
    nameEn: 'Forest-Edge Logging Shed',
    lore: '带树皮圆木支起的茅草敞口锯木棚，棚下摆设双人拉锯木马与原木堆垛，可雇两名樵夫稳定产出建筑方木。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_lumber_t1',
    stories: 1,
    doorClearWidthM: 1.75,
    sx: 32, sy: 30, sz: 28,
    declaredPrimitives: 170, declaredVertices: 13500,
    tags: ['territory_kit', 'lumber_mill', 'tier_1', 'forestry', 'production'],
    kit: {
      upgradeLineId: 'lumber_mill', tier: 1, maxTier: 3, prerequisiteId: null,
      buildCostGp: 85, timberUnits: 24, stoneUnits: 6, ironUnits: 4,
      residentBeds: 1, jobSlots: 2, jobRoleTag: 'lumberjack', defenseRating: 5,
    },
    sculptFn: sculptLumberT1,
  },
  {
    ownerNum: 708,
    id: 'c7_town_lumber_t2',
    name: '水力锯木坊',
    nameEn: 'Waterwheel Timber Sawmill',
    lore: '石砌导水槽驱动侧面大型木叶水轮，联动室内铁齿往复框锯与晒板架，四名木工日均出材效率提升逾两倍。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_lumber_t2',
    stories: 2,
    doorClearWidthM: 1.75,
    sx: 40, sy: 38, sz: 34,
    declaredPrimitives: 230, declaredVertices: 19000,
    tags: ['territory_kit', 'lumber_mill', 'tier_2', 'waterwheel', 'production'],
    kit: {
      upgradeLineId: 'lumber_mill', tier: 2, maxTier: 3, prerequisiteId: 'c7_town_lumber_t1',
      buildCostGp: 230, timberUnits: 48, stoneUnits: 32, ironUnits: 14,
      residentBeds: 2, jobSlots: 4, jobRoleTag: 'lumberjack', defenseRating: 12,
    },
    sculptFn: sculptLumberT2,
  },
  {
    ownerNum: 709,
    id: 'c7_town_lumber_t3',
    name: '重型木材厂',
    nameEn: 'Heavy Timberworks and Kiln Mill',
    lore: '双层条石与重木桁架总厂，配备黄铜齿轮悬臂吊梁与砖砌烘干窑，七名匠人可批量供应攻城梁木与精制板材。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_lumber_t3',
    stories: 2,
    doorClearWidthM: 2.0,
    sx: 48, sy: 46, sz: 38,
    declaredPrimitives: 275, declaredVertices: 22500,
    tags: ['territory_kit', 'lumber_mill', 'tier_3', 'drying_kiln', 'production'],
    kit: {
      upgradeLineId: 'lumber_mill', tier: 3, maxTier: 3, prerequisiteId: 'c7_town_lumber_t2',
      buildCostGp: 560, timberUnits: 80, stoneUnits: 78, ironUnits: 32,
      residentBeds: 4, jobSlots: 7, jobRoleTag: 'lumberjack', defenseRating: 22,
    },
    sculptFn: sculptLumberT3,
  },

  // 4. Stone Quarry (T1 - T3)
  {
    ownerNum: 710,
    id: 'c7_town_quarry_t1',
    name: '露天采石站',
    nameEn: 'Open-Cut Rubble Quarry Post',
    lore: '依岩阶夯筑的茅草遮阳碎石棚与原木撬杠台，旁堆粗凿毛石块，供两名石工手工楔裂岩层采集基础砌石。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_quarry_t1',
    stories: 1,
    doorClearWidthM: 1.75,
    sx: 32, sy: 30, sz: 28,
    declaredPrimitives: 170, declaredVertices: 13500,
    tags: ['territory_kit', 'stone_quarry', 'tier_1', 'masonry', 'production'],
    kit: {
      upgradeLineId: 'stone_quarry', tier: 1, maxTier: 3, prerequisiteId: null,
      buildCostGp: 95, timberUnits: 26, stoneUnits: 12, ironUnits: 6,
      residentBeds: 1, jobSlots: 2, jobRoleTag: 'quarry_mason', defenseRating: 6,
    },
    sculptFn: sculptQuarryT1,
  },
  {
    ownerNum: 711,
    id: 'c7_town_quarry_t2',
    name: '滑车切石坊',
    nameEn: 'Pulley Hoist Stonecutting Yard',
    lore: '青瓦半木工坊外接重木三角吊石滑车与铁轨平车，四名石匠可在遮雨廊内规整切割城墙条石与铺街方砖。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_quarry_t2',
    stories: 2,
    doorClearWidthM: 1.75,
    sx: 40, sy: 38, sz: 34,
    declaredPrimitives: 230, declaredVertices: 19000,
    tags: ['territory_kit', 'stone_quarry', 'tier_2', 'pulley_hoist', 'production'],
    kit: {
      upgradeLineId: 'stone_quarry', tier: 2, maxTier: 3, prerequisiteId: 'c7_town_quarry_t1',
      buildCostGp: 250, timberUnits: 44, stoneUnits: 42, ironUnits: 16,
      residentBeds: 2, jobSlots: 4, jobRoleTag: 'quarry_mason', defenseRating: 15,
    },
    sculptFn: sculptQuarryT2,
  },
  {
    ownerNum: 712,
    id: 'c7_town_quarry_t3',
    name: '精雕石材院',
    nameEn: 'Master Ashlar Masonry Compound',
    lore: '合院式双层厚石雕作工坊，设龙门起吊铜轮架与水磨抛光槽，七名大匠能打磨柱础浮雕并大幅加快筑城工期。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_quarry_t3',
    stories: 2,
    doorClearWidthM: 2.0,
    sx: 48, sy: 48, sz: 40,
    declaredPrimitives: 280, declaredVertices: 23000,
    tags: ['territory_kit', 'stone_quarry', 'tier_3', 'gantry_mason', 'production'],
    kit: {
      upgradeLineId: 'stone_quarry', tier: 3, maxTier: 3, prerequisiteId: 'c7_town_quarry_t2',
      buildCostGp: 600, timberUnits: 70, stoneUnits: 96, ironUnits: 34,
      residentBeds: 4, jobSlots: 7, jobRoleTag: 'quarry_mason', defenseRating: 28,
    },
    sculptFn: sculptQuarryT3,
  },

  // 5. Town Tavern (T1 - T3)
  {
    ownerNum: 713,
    id: 'c7_town_tavern_t1',
    name: '路边麦酒棚',
    nameEn: 'Roadside Thatch Alehouse',
    lore: '原木夯土矮墙搭起茅草挑棚，门前摆橡木酒桶与长条木凳，两名伙计售卖热麦酒以吸引过路流民驻足落户。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_tavern_t1',
    stories: 1,
    doorClearWidthM: 1.75,
    sx: 32, sy: 30, sz: 28,
    declaredPrimitives: 170, declaredVertices: 13500,
    tags: ['territory_kit', 'town_tavern', 'tier_1', 'hospitality', 'recruitment'],
    kit: {
      upgradeLineId: 'town_tavern', tier: 1, maxTier: 3, prerequisiteId: null,
      buildCostGp: 120, timberUnits: 32, stoneUnits: 10, ironUnits: 4,
      residentBeds: 2, jobSlots: 2, jobRoleTag: 'innkeeper', defenseRating: 6,
    },
    sculptFn: sculptTavernT1,
  },
  {
    ownerNum: 714,
    id: 'c7_town_tavern_t2',
    name: '暖炉大酒馆',
    nameEn: 'Warm-Hearth Timber Inn',
    lore: '半木石砌青瓦酒馆贯通高耸红砖壁炉烟囱，一楼烤肉飘香，二楼辟有六张客房床位供待招募工匠安稳投宿。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_tavern_t2',
    stories: 2,
    doorClearWidthM: 1.75,
    sx: 40, sy: 42, sz: 34,
    declaredPrimitives: 235, declaredVertices: 19500,
    tags: ['territory_kit', 'town_tavern', 'tier_2', 'hearth_inn', 'recruitment'],
    kit: {
      upgradeLineId: 'town_tavern', tier: 2, maxTier: 3, prerequisiteId: 'c7_town_tavern_t1',
      buildCostGp: 320, timberUnits: 56, stoneUnits: 46, ironUnits: 14,
      residentBeds: 6, jobSlots: 4, jobRoleTag: 'innkeeper', defenseRating: 16,
    },
    sculptFn: sculptTavernT2,
  },
  {
    ownerNum: 715,
    id: 'c7_town_tavern_t3',
    name: '双层宴会楼',
    nameEn: 'Two-Story Gallery Banquet Hall',
    lore: '精工条石底座托起铜饰飞檐双层回廊酒楼，外挂锻铁酒爵招牌并设酿酒侧院，可同席款待十四名各地名匠。',
    category: 'complex',
    baseClass: 'ArchitecturalComplexBase',
    buildingRole: 'territory_tavern_t3',
    stories: 3,
    doorClearWidthM: 2.0,
    sx: 54, sy: 52, sz: 44,
    declaredPrimitives: 410, declaredVertices: 33000,
    tags: ['territory_kit', 'town_tavern', 'tier_3', 'banquet_hall', 'recruitment'],
    kit: {
      upgradeLineId: 'town_tavern', tier: 3, maxTier: 3, prerequisiteId: 'c7_town_tavern_t2',
      buildCostGp: 780, timberUnits: 88, stoneUnits: 105, ironUnits: 32,
      residentBeds: 14, jobSlots: 8, jobRoleTag: 'innkeeper', defenseRating: 30,
    },
    sculptFn: sculptTavernT3,
  },

  // 6. Adventurer Branch (T1 - T3)
  {
    ownerNum: 716,
    id: 'c7_town_guild_t1',
    name: '悬赏联络站',
    nameEn: 'Bounty Liaison Outpost',
    lore: '圆木夯土哨屋门前立遮雨木制悬赏榜与拴马桩，两名联络员在此登记周边清剿委托并核发初级巡逻赏金。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_guild_t1',
    stories: 1,
    doorClearWidthM: 1.75,
    sx: 32, sy: 32, sz: 28,
    declaredPrimitives: 175, declaredVertices: 14000,
    tags: ['territory_kit', 'adventurer_branch', 'tier_1', 'bounty_board', 'guild'],
    kit: {
      upgradeLineId: 'adventurer_branch', tier: 1, maxTier: 3, prerequisiteId: null,
      buildCostGp: 140, timberUnits: 34, stoneUnits: 14, ironUnits: 6,
      residentBeds: 2, jobSlots: 2, jobRoleTag: 'guild_clerk', defenseRating: 10,
    },
    sculptFn: sculptGuildT1,
  },
  {
    ownerNum: 717,
    id: 'c7_town_guild_t2',
    name: '冒险者分部',
    nameEn: 'Adventurers Branch Lodge',
    lore: '半木切石双层分部悬挂锻铁剑盾徽标，内设战利品估价台与五名驻地执事席位，可长期雇佣护卫队巡视商路。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'territory_guild_t2',
    stories: 2,
    doorClearWidthM: 1.75,
    sx: 40, sy: 42, sz: 34,
    declaredPrimitives: 240, declaredVertices: 19500,
    tags: ['territory_kit', 'adventurer_branch', 'tier_2', 'guild_lodge', 'guild'],
    kit: {
      upgradeLineId: 'adventurer_branch', tier: 2, maxTier: 3, prerequisiteId: 'c7_town_guild_t1',
      buildCostGp: 380, timberUnits: 58, stoneUnits: 52, ironUnits: 20,
      residentBeds: 5, jobSlots: 5, jobRoleTag: 'guild_clerk', defenseRating: 24,
    },
    sculptFn: sculptGuildT2,
  },
  {
    ownerNum: 718,
    id: 'c7_town_guild_t3',
    name: '边疆公会堂',
    nameEn: 'Frontier Guild Grand Hall',
    lore: '带八角钟望塔与武备侧院的条石铜檐公会总堂，常驻九名高阶教官与鉴定师，大幅扩展领地远征与协防半径。',
    category: 'complex',
    baseClass: 'ArchitecturalComplexBase',
    buildingRole: 'territory_guild_t3',
    stories: 3,
    doorClearWidthM: 2.0,
    sx: 54, sy: 54, sz: 44,
    declaredPrimitives: 420, declaredVertices: 34000,
    tags: ['territory_kit', 'adventurer_branch', 'tier_3', 'guild_headquarters', 'guild'],
    kit: {
      upgradeLineId: 'adventurer_branch', tier: 3, maxTier: 3, prerequisiteId: 'c7_town_guild_t2',
      buildCostGp: 920, timberUnits: 92, stoneUnits: 120, ironUnits: 42,
      residentBeds: 10, jobSlots: 9, jobRoleTag: 'guild_clerk', defenseRating: 48,
    },
    sculptFn: sculptGuildT3,
  },
];

export const MANOR_PRODUCTION_KIT_ENTRIES = Object.freeze(
  MANOR_PRODUCTION_KIT_SPECS.map((spec) => createTerritoryKitDescriptor(spec))
);
