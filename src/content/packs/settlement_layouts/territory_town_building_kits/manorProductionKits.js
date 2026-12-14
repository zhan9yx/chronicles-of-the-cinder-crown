import { upgradePart1Entry } from './mastercraftPart1.js';
import { upgradePart2Entry } from './mastercraftPart2.js';
/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/manorProductionKits.js
 * 18 V2-sculpted (0.10m micro-voxel, zero speckle noise, 26-neighbor Baked AO) Tier 1-to-3
 * modular territory buildings covering Lines 1-6:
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
  stampHeraldicBanner,
  stampCarvedBalcony,
  stampYardAndIvyDetails,
  createTerritoryKitDescriptor,
} from './townVoxelEngine.js';

/**
 * Shared V2 0.10m architectural compositor for a single/multi-story main hall + optional side wing +
 * 2-voxel-deep 4-side recessed windows + tier-authentic portal (`sculptArchway` on T3) + yard life props.
 */
function sculptStandardHallWithWing(vol, pal, cfg) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  const wallThick = cfg.wallThick ?? 3;
  stampTieredFoundationSkirt(vol, cfg.px0, cfg.pz0, cfg.px1, cfg.pz1, pal);

  stampTieredBuildingShell(vol, cfg.x0, bVy, cfg.z0, cfg.x1, bVy + cfg.wallH, cfg.z1, pal, {
    wallThick,
    useHalfTimber: cfg.useHalfTimber,
    floorSlabVys: cfg.slabs || [],
  });
  stampTieredPitchedRoof(vol, cfg.x0, cfg.z0, cfg.x1, cfg.z1, bVy + cfg.wallH + 1, pal, {
    ridgeAlongZ: Boolean(cfg.ridgeAlongZ),
    pitchRatio: cfg.pitchRatio,
    chimney: cfg.chimney !== false,
  });

  if (cfg.wing) {
    const w = cfg.wing;
    stampTieredBuildingShell(vol, w.x0, bVy, w.z0, w.x1, bVy + w.wallH, w.z1, pal, {
      wallThick,
      useHalfTimber: w.useHalfTimber ?? cfg.useHalfTimber,
      floorSlabVys: w.slabs || [],
    });
    stampTieredPitchedRoof(vol, w.x0, w.z0, w.x1, w.z1, bVy + w.wallH + 1, pal, {
      ridgeAlongZ: Boolean(w.ridgeAlongZ),
      pitchRatio: w.pitchRatio ?? 0.66,
      chimney: false,
      dormer: false,
    });
  }

  const doorX = cfg.doorX ?? Math.round((cfg.x0 + cfg.x1) * 0.5);
  const doorSpan = cfg.doorSpan ?? (pal.tier === 3 ? 11 : 9);
  const doorH = cfg.doorH ?? (pal.tier === 3 ? 25 : 22);
  carveTieredPortal(vol, '+z', cfg.z1, wallThick, doorX, bVy, doorSpan, doorH, pal);

  const wLow0 = bVy + 8;
  const wLow1 = pal.tier === 1 ? bVy + 13 : bVy + 14;
  const wHalf = pal.tier >= 2 ? 2 : 1;
  if (cfg.winFrontX) stampTieredWindowsZ(vol, cfg.z1, cfg.winFrontX, wLow0, wLow1, pal, 1, wHalf);
  if (cfg.winBackX) stampTieredWindowsZ(vol, cfg.z0, cfg.winBackX.slice(0, pal.tier === 1 ? 1 : 2), wLow0, wLow1, pal, -1, 1);
  if (cfg.winWestZ) stampTieredWindowsX(vol, cfg.x0, cfg.winWestZ.slice(0, 1), wLow0, wLow1, pal, -1, 1);
  if (cfg.winEastZ) stampTieredWindowsX(vol, cfg.x1, cfg.winEastZ.slice(0, 1), wLow0, wLow1, pal, 1, 1);

  if (cfg.upperWinFrontX && cfg.wallH >= 36) {
    const u0 = bVy + 26;
    const u1 = bVy + 32;
    stampTieredWindowsZ(vol, cfg.z1, cfg.upperWinFrontX.slice(0, 2), u0, u1, pal, 1, 2);
    if (cfg.winBackX) stampTieredWindowsZ(vol, cfg.z0, cfg.winBackX.slice(0, 1), u0, u1, pal, -1, 1);
  }
  if (cfg.topWinFrontX && cfg.wallH >= 52) {
    stampTieredWindowsZ(vol, cfg.z1, cfg.topWinFrontX.slice(0, 1), bVy + 42, bVy + 47, pal, 1, 2);
  }

  stampYardAndIvyDetails(vol, cfg.px0, cfg.pz0, cfg.px1, cfg.pz1, pal, doorX, doorSpan);
}

/* ============================================================================
 * 1. Lord Manor Line (T1 -> T2 -> T3)
 * ========================================================================== */

function sculptLordManorT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 10, pz0: 10, px1: 64, pz1: 54,
    x0: 13, z0: 13, x1: 61, z1: 46,
    wallH: 25,
    doorX: 37,
    doorSpan: 9,
    winFrontX: [21, 53],
    winBackX: [21, 37, 53],
    winWestZ: [22, 36],
    winEastZ: [22, 36],
  });
  // Front peeled-log veranda colonnade & overhanging thatch porch roof + pioneer pennant mast
  for (const vx of [16, 25, 49, 58]) {
    vol.box(vx, bVy, 51, vx + 1, bVy + 18, 52, pal.timberDark);
  }
  vol.box(14, bVy + 18, 46, 60, bVy + 20, 53, pal.roofAlt);
  vol.box(59, bVy, 52, 60, bVy + 34, 53, pal.timberDark);
  stampHeraldicBanner(vol, { x: 59, yTop: bVy + 33, z: 53, width: 4, height: 9, facing: '+z', pal });
}

function sculptLordManorT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 10, pz0: 10, px1: 82, pz1: 66,
    x0: 13, z0: 14, x1: 63, z1: 57,
    wallH: 40,
    slabs: [bVy + 21],
    wing: { x0: 61, z0: 20, x1: 79, z1: 52, wallH: 25, ridgeAlongZ: true },
    doorX: 38,
    doorSpan: 9,
    winFrontX: [21, 55],
    upperWinFrontX: [21, 55],
    winBackX: [21, 38, 55],
    winWestZ: [24, 45],
    winEastZ: [28, 44],
  });
  // 2F cantilevered watch balcony over manor portal
  stampCarvedBalcony(vol, 29, 47, bVy + 22, 57, 1, pal);
}

function sculptLordManorT3(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 10, pz0: 10, px1: 110, pz1: 86,
    x0: 28, z0: 15, x1: 90, z1: 68,
    wallH: 55,
    useHalfTimber: false,
    slabs: [bVy + 20, bVy + 38],
    wing: { x0: 12, z0: 22, x1: 30, z1: 62, wallH: 38, useHalfTimber: false, slabs: [bVy + 20], ridgeAlongZ: true },
    doorX: 59,
    doorSpan: 12,
    doorH: 27,
    winFrontX: [38, 80],
    upperWinFrontX: [38, 80],
    topWinFrontX: [46, 72],
    winBackX: [38, 59, 80],
    winWestZ: [32, 50],
    winEastZ: [32, 50],
  });
  // East 3-story crenellated granite guard turret with pyramidal copper-crested spire
  stampTieredBuildingShell(vol, 88, bVy, 22, 108, bVy + 62, 60, pal, {
    wallThick: 3,
    useHalfTimber: false,
    floorSlabVys: [bVy + 20, bVy + 38],
  });
  for (let vx = 89; vx <= 105; vx += 7) {
    vol.box(vx, bVy + 63, 22, vx + 2, bVy + 65, 24, pal.wallQuoin);
    vol.box(vx, bVy + 63, 58, vx + 2, bVy + 65, 60, pal.wallQuoin);
  }
  stampTieredPitchedRoof(vol, 90, 24, 106, 58, bVy + 63, pal, { ridgeAlongZ: true, chimney: false, dormer: false });

  // Carved 2F council balcony & twin 1-voxel-thin heraldic banners (`sculptThinMembrane`)
  stampCarvedBalcony(vol, 49, 69, bVy + 39, 68, 1, pal);
  stampHeraldicBanner(vol, { x: 42, yTop: bVy + 36, z: 68, width: 5, height: 12, facing: '+z', pal });
  stampHeraldicBanner(vol, { x: 72, yTop: bVy + 36, z: 68, width: 5, height: 12, facing: '+z', pal });

  // Forecourt carved stone fountain with glowing water & bronze finial (west of portal corridor)
  vol.box(33, bVy, 73, 43, bVy + 3, 82, pal.plinthTrim);
  vol.box(35, bVy + 3, 75, 41, bVy + 3, 80, pal.waterGlow, MAT_EMISSIVE);
  vol.box(37, bVy + 3, 77, 39, bVy + 8, 78, pal.metalBronze, MAT_METAL);
}

/* ============================================================================
 * 2. Granary Barn Line (T1 -> T2 -> T3)
 * ========================================================================== */

function sculptGranaryT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 10, pz0: 10, px1: 58, pz1: 50,
    x0: 13, z0: 13, x1: 55, z1: 44,
    wallH: 23,
    doorX: 34,
    doorSpan: 9,
    winFrontX: [20, 48],
    winBackX: [21, 34, 47],
    winWestZ: [21, 35],
    winEastZ: [21, 35],
  });
  // Damp-proof stone corner piers, timber unloading ramp & stacked golden grain sacks
  vol.box(14, bVy, 45, 22, bVy + 5, 49, pal.awningB);
  vol.box(16, bVy + 6, 46, 20, bVy + 8, 48, pal.roofWeather);
  vol.box(29, bVy, 45, 39, bVy + 1, 49, pal.timberLight);
}

function sculptGranaryT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  stampTieredFoundationSkirt(vol, 10, 10, 76, 58, pal);
  // Twin side-by-side cut-stone & half-timber granary bays with twin full pitched roofs
  for (const [bx0, bx1] of [[13, 43], [43, 73]]) {
    stampTieredBuildingShell(vol, bx0, bVy, 14, bx1, bVy + 36, 51, pal, {
      wallThick: 3,
      floorSlabVys: [bVy + 20],
    });
    stampTieredPitchedRoof(vol, bx0, 14, bx1, 51, bVy + 37, pal, {
      ridgeAlongZ: true,
      chimney: bx0 === 13,
      dormer: false,
    });
  }
  carveTieredPortal(vol, '+z', 51, 3, 43, bVy, 9, 22, pal);
  stampTieredWindowsZ(vol, 51, [24, 62], bVy + 8, bVy + 15, pal, 1, 2);
  stampTieredWindowsZ(vol, 51, [26, 60], bVy + 25, bVy + 32, pal, 1, 2);
  stampTieredWindowsZ(vol, 14, [26, 60], bVy + 10, bVy + 28, pal, -1, 2);
  stampTieredWindowsX(vol, 13, [24, 40], bVy + 10, bVy + 28, pal, -1, 2);
  stampTieredWindowsX(vol, 73, [24, 40], bVy + 10, bVy + 28, pal, 1, 2);

  // Overhead 2F hayloft hoist beam & forged iron pulley + rat-guard stone grain trough
  vol.box(26, bVy + 33, 50, 29, bVy + 35, 57, pal.timberDark);
  vol.box(27, bVy + 28, 55, 28, bVy + 33, 56, pal.metalIron, MAT_METAL);
  vol.box(55, bVy, 52, 68, bVy + 3, 56, pal.plinthTrim);
  stampYardAndIvyDetails(vol, 10, 10, 76, 58, pal, 43, 9);
}

function sculptGranaryT3(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 10, pz0: 10, px1: 94, pz1: 72,
    x0: 14, z0: 15, x1: 90, z1: 62,
    wallH: 46,
    useHalfTimber: false,
    slabs: [bVy + 23],
    doorX: 52,
    doorSpan: 11,
    doorH: 25,
    winFrontX: [26, 78],
    upperWinFrontX: [26, 78],
    winBackX: [26, 52, 78],
    winWestZ: [26, 48],
    winEastZ: [26, 48],
  });
  // Heavy granite buttress piers & three rooftop bronze-domed ventilation cupolas + banners
  for (const bx of [22, 38, 66, 82]) {
    vol.box(bx, bVy, 12, bx + 2, bVy + 36, 14, pal.wallQuoin);
    vol.box(bx, bVy, 63, bx + 2, bVy + 20, 64, pal.wallQuoin);
  }
  for (const vx of [34, 52, 70]) {
    vol.box(vx - 3, bVy + 60, 35, vx + 3, bVy + 69, 41, pal.wallQuoin);
    vol.box(vx - 4, bVy + 69, 34, vx + 4, bVy + 72, 42, pal.metalBronze, MAT_METAL);
  }
  stampHeraldicBanner(vol, { x: 36, yTop: bVy + 34, z: 62, width: 4, height: 11, facing: '+z', pal });
  stampHeraldicBanner(vol, { x: 65, yTop: bVy + 34, z: 62, width: 4, height: 11, facing: '+z', pal });
}

/* ============================================================================
 * 3. Lumber Mill Line (T1 -> T2 -> T3)
 * ========================================================================== */

function sculptLumberT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 10, pz0: 10, px1: 62, pz1: 50,
    x0: 13, z0: 13, x1: 46, z1: 44,
    wallH: 23,
    doorX: 29,
    doorSpan: 9,
    winFrontX: [18],
    winBackX: [21, 38],
    winWestZ: [21, 35],
    winEastZ: [28],
  });
  // Open-sided timber saw-shed canopy on East yard + stacked raw bark logs & iron crosscut saw
  for (const pz of [16, 41]) {
    vol.box(58, bVy, pz, 59, bVy + 18, pz + 1, pal.timberDark);
  }
  vol.box(46, bVy + 18, 14, 61, bVy + 20, 43, pal.roofMain);
  vol.box(49, bVy, 20, 56, bVy + 5, 37, pal.timberLight);
  vol.box(50, bVy + 6, 27, 57, bVy + 8, 29, pal.metalIron, MAT_METAL);
}

function sculptLumberT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 10, pz0: 10, px1: 80, pz1: 62,
    x0: 23, z0: 14, x1: 77, z1: 54,
    wallH: 37,
    slabs: [bVy + 20],
    doorX: 50,
    doorSpan: 9,
    winFrontX: [32, 68],
    upperWinFrontX: [34, 66],
    winBackX: [33, 50, 67],
    winWestZ: [24, 44],
    winEastZ: [24, 44],
  });
  // West stone headrace flume + glowing stream + spoked octagonal timber paddle waterwheel (x=13..19)
  vol.box(11, bVy - 1, 14, 21, bVy + 4, 54, pal.plinthA);
  vol.box(13, bVy + 2, 16, 19, bVy + 4, 52, pal.waterGlow, MAT_EMISSIVE);
  vol.box(14, bVy + 13, 33, 24, bVy + 15, 35, pal.metalIron, MAT_METAL);
  for (let dy = -9; dy <= 9; dy += 1) {
    for (let dz = -9; dz <= 9; dz += 1) {
      const ady = Math.abs(dy);
      const adz = Math.abs(dz);
      if (ady > 9 || adz > 9 || (ady > 6 && adz > 6)) continue;
      const isRim = ady >= 7 || adz >= 7 || (ady + adz >= 11);
      const isSpoke = ady <= 1 || adz <= 1;
      if (isRim || isSpoke) {
        vol.box(15, bVy + 14 + dy, 34 + dz, 17, bVy + 14 + dy, 34 + dz, isRim ? pal.timberDark : pal.timberLight);
      }
    }
  }
}

function sculptLumberT3(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 10, pz0: 10, px1: 98, pz1: 72,
    x0: 14, z0: 15, x1: 76, z1: 62,
    wallH: 46,
    useHalfTimber: false,
    slabs: [bVy + 22],
    wing: { x0: 74, z0: 18, x1: 95, z1: 54, wallH: 30, useHalfTimber: true, ridgeAlongZ: true },
    doorX: 45,
    doorSpan: 11,
    doorH: 25,
    winFrontX: [24, 66],
    upperWinFrontX: [24, 66],
    winBackX: [24, 45, 66],
    winWestZ: [26, 48],
    winEastZ: [26, 46],
  });
  // Tall red-brick wood-seasoning kiln chimney with glowing firebox & bronze-geared timber jib crane
  vol.box(85, bVy, 18, 92, bVy + 60, 25, pal.chimneyBrick);
  vol.box(84, bVy + 59, 17, 93, bVy + 61, 26, pal.plinthTrim);
  vol.box(87, bVy + 3, 25, 90, bVy + 7, 26, pal.hearthGlow, MAT_EMISSIVE);
  vol.box(83, bVy, 57, 86, bVy + 38, 60, pal.timberDark);
  vol.box(76, bVy + 36, 57, 94, bVy + 38, 60, pal.metalBronze, MAT_METAL);
  vol.box(91, bVy + 24, 58, 92, bVy + 36, 59, pal.metalIron, MAT_METAL);
  vol.box(88, bVy + 21, 56, 95, bVy + 24, 61, pal.timberLight);
  stampHeraldicBanner(vol, { x: 29, yTop: bVy + 34, z: 62, width: 4, height: 11, facing: '+z', pal });
}

/* ============================================================================
 * 4. Stone Quarry Line (T1 -> T2 -> T3)
 * ========================================================================== */

function sculptQuarryT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 10, pz0: 10, px1: 62, pz1: 50,
    x0: 13, z0: 13, x1: 48, z1: 43,
    wallH: 23,
    doorX: 30,
    doorSpan: 9,
    winFrontX: [18, 42],
    winBackX: [20, 40],
    winWestZ: [21, 35],
    winEastZ: [28],
  });
  // Stepped quarry rock bench, rough-hewn masonry blocks & iron pry-bars on East yard
  vol.box(49, bVy, 15, 59, bVy + 10, 32, pal.plinthA);
  vol.box(52, bVy + 11, 17, 59, bVy + 16, 28, pal.plinthB);
  vol.box(50, bVy, 35, 56, bVy + 5, 42, pal.wallQuoin);
  vol.box(53, bVy + 6, 38, 58, bVy + 10, 39, pal.metalIron, MAT_METAL);
}

function sculptQuarryT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 10, pz0: 10, px1: 80, pz1: 62,
    x0: 13, z0: 14, x1: 60, z1: 53,
    wallH: 37,
    slabs: [bVy + 20],
    doorX: 36,
    doorSpan: 9,
    winFrontX: [21, 52],
    upperWinFrontX: [22, 50],
    winBackX: [22, 36, 50],
    winWestZ: [24, 42],
    winEastZ: [24, 42],
  });
  // East heavy timber A-frame stone-hoist derrick & iron rail flatbed carrying dressed ashlar block
  vol.box(64, bVy, 21, 66, bVy + 30, 23, pal.timberDark);
  vol.box(64, bVy, 44, 66, bVy + 30, 46, pal.timberDark);
  vol.box(62, bVy + 30, 19, 76, bVy + 32, 48, pal.timberDark);
  vol.box(70, bVy + 17, 33, 71, bVy + 30, 34, pal.metalIron, MAT_METAL);
  vol.box(67, bVy + 11, 30, 74, bVy + 17, 37, pal.wallPrimary);
  vol.box(65, bVy, 17, 75, bVy + 1, 50, pal.metalIron, MAT_METAL);
}

function sculptQuarryT3(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 10, pz0: 10, px1: 98, pz1: 74,
    x0: 14, z0: 15, x1: 72, z1: 62,
    wallH: 46,
    useHalfTimber: false,
    slabs: [bVy + 22],
    wing: { x0: 70, z0: 17, x1: 95, z1: 44, wallH: 30, useHalfTimber: false, ridgeAlongZ: true },
    doorX: 43,
    doorSpan: 11,
    doorH: 25,
    winFrontX: [24, 62],
    upperWinFrontX: [24, 62],
    winBackX: [24, 43, 62],
    winWestZ: [26, 48],
    winEastZ: [53],
  });
  // Overhead bronze-pulley gantry crane & glowing water stone-polishing trough in South-East courtyard
  vol.box(76, bVy, 48, 78, bVy + 34, 50, pal.timberDark);
  vol.box(92, bVy, 48, 94, bVy + 34, 50, pal.timberDark);
  vol.box(74, bVy + 34, 47, 96, bVy + 37, 51, pal.metalBronze, MAT_METAL);
  vol.box(78, bVy, 55, 92, bVy + 5, 63, pal.plinthTrim);
  vol.box(80, bVy + 5, 57, 90, bVy + 5, 61, pal.waterGlow, MAT_EMISSIVE);
  stampHeraldicBanner(vol, { x: 28, yTop: bVy + 34, z: 62, width: 4, height: 11, facing: '+z', pal });
}

/* ============================================================================
 * 5. Town Tavern Line (T1 -> T2 -> T3)
 * ========================================================================== */

function sculptTavernT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 10, pz0: 10, px1: 62, pz1: 50,
    x0: 13, z0: 13, x1: 59, z1: 43,
    wallH: 23,
    doorX: 36,
    doorSpan: 9,
    winFrontX: [21, 51],
    winBackX: [21, 36, 51],
    winWestZ: [21, 35],
    winEastZ: [21, 35],
  });
  // Roadside striped drinking canopy, coopered oak ale barrels & long wooden bench
  vol.box(14, bVy + 16, 44, 26, bVy + 17, 48, pal.awningA);
  vol.box(15, bVy, 45, 20, bVy + 5, 48, pal.timberLight);
  vol.box(15, bVy + 2, 45, 20, bVy + 3, 48, pal.metalIron, MAT_METAL);
}

function sculptTavernT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 10, pz0: 10, px1: 80, pz1: 62,
    x0: 18, z0: 14, x1: 77, z1: 54,
    wallH: 40,
    slabs: [bVy + 21],
    doorX: 47,
    doorSpan: 9,
    winFrontX: [28, 66],
    upperWinFrontX: [28, 66],
    winBackX: [28, 47, 66],
    winWestZ: [24, 44],
    winEastZ: [24, 44],
  });
  // Massive exterior red-brick roast-hearth chimney projecting on West gable
  vol.box(11, bVy, 29, 18, bVy + 60, 39, pal.chimneyBrick);
  vol.box(10, bVy + 59, 28, 19, bVy + 61, 40, pal.plinthTrim);
  vol.box(13, bVy + 3, 39, 16, bVy + 7, 40, pal.hearthGlow, MAT_EMISSIVE);
}

function sculptTavernT3(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 10, pz0: 10, px1: 108, pz1: 82,
    x0: 20, z0: 16, x1: 88, z1: 66,
    wallH: 52,
    useHalfTimber: false,
    slabs: [bVy + 21, bVy + 38],
    wing: { x0: 86, z0: 20, x1: 105, z1: 60, wallH: 30, useHalfTimber: true, ridgeAlongZ: true },
    doorX: 54,
    doorSpan: 11,
    doorH: 25,
    winFrontX: [33, 75],
    upperWinFrontX: [33, 75],
    topWinFrontX: [42, 66],
    winBackX: [33, 54, 75],
    winWestZ: [28, 52],
    winEastZ: [28, 52],
  });
  // Wraparound 2F cantilevered banquet dining gallery, twin tall kitchen chimneys, goblet signboard & banners
  stampCarvedBalcony(vol, 24, 84, bVy + 22, 66, 1, pal);
  for (const cz of [24, 46]) {
    vol.box(13, bVy, cz, 19, bVy + 66, cz + 6, pal.chimneyBrick);
    vol.box(12, bVy + 65, cz - 1, 20, bVy + 67, cz + 7, pal.plinthTrim);
  }
  stampHeraldicBanner(vol, { x: 38, yTop: bVy + 36, z: 66, width: 5, height: 11, facing: '+z', pal });
  stampHeraldicBanner(vol, { x: 66, yTop: bVy + 36, z: 66, width: 5, height: 11, facing: '+z', pal });
}

/* ============================================================================
 * 6. Adventurer Branch Line (T1 -> T2 -> T3)
 * ========================================================================== */

function sculptGuildT1(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 10, pz0: 10, px1: 62, pz1: 50,
    x0: 13, z0: 13, x1: 59, z1: 43,
    wallH: 24,
    doorX: 36,
    doorSpan: 9,
    winFrontX: [21, 51],
    winBackX: [23, 49],
    winWestZ: [21, 35],
    winEastZ: [21, 35],
  });
  // Outdoor thatch-hooded wooden bounty notice board & timber hitching rail on front-left plaza
  vol.box(14, bVy, 46, 24, bVy + 11, 47, pal.timberDark);
  vol.box(16, bVy + 4, 47, 22, bVy + 9, 47, pal.awningB);
  vol.box(13, bVy + 11, 45, 25, bVy + 13, 49, pal.roofMain);
  vol.box(48, bVy, 47, 49, bVy + 5, 47, pal.timberDark);
  vol.box(55, bVy, 47, 56, bVy + 5, 47, pal.timberDark);
  vol.box(48, bVy + 4, 47, 56, bVy + 5, 47, pal.timberLight);
}

function sculptGuildT2(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 10, pz0: 10, px1: 80, pz1: 62,
    x0: 13, z0: 14, x1: 62, z1: 54,
    wallH: 40,
    slabs: [bVy + 21],
    wing: { x0: 60, z0: 20, x1: 77, z1: 50, wallH: 24, ridgeAlongZ: true },
    doorX: 37,
    doorSpan: 9,
    winFrontX: [21, 53],
    upperWinFrontX: [21, 53],
    winBackX: [21, 37, 53],
    winWestZ: [24, 44],
    winEastZ: [28, 44],
  });
  // Forged bronze sword-and-shield guild crest mounted above main porch
  vol.box(34, bVy + 29, 55, 40, bVy + 36, 56, pal.metalBronze, MAT_METAL);
  vol.box(36, bVy + 27, 56, 38, bVy + 38, 56, pal.metalIron, MAT_METAL);
}

function sculptGuildT3(vol, pal) {
  const bVy = TOWN_FOUNDATION_VOXELS;
  sculptStandardHallWithWing(vol, pal, {
    px0: 10, pz0: 10, px1: 108, pz1: 82,
    x0: 26, z0: 16, x1: 86, z1: 66,
    wallH: 50,
    useHalfTimber: false,
    slabs: [bVy + 22],
    wing: { x0: 12, z0: 22, x1: 28, z1: 60, wallH: 32, useHalfTimber: false, ridgeAlongZ: true },
    doorX: 56,
    doorSpan: 11,
    doorH: 25,
    winFrontX: [36, 76],
    upperWinFrontX: [36, 76],
    winBackX: [36, 56, 76],
    winWestZ: [28, 50],
    winEastZ: [28, 50],
  });
  // Southeast 3-story chamfered ashlar watch-bell tower crowned with steep bronze bellspire
  const tcx = 95;
  const tcz = 56;
  stampTieredBuildingShell(vol, tcx - 8, bVy, tcz - 8, tcx + 8, bVy + 62, tcz + 8, pal, {
    wallThick: 3,
    useHalfTimber: false,
    floorSlabVys: [bVy + 22, bVy + 44],
  });
  vol.box(tcx - 3, bVy + 52, tcz - 9, tcx + 3, bVy + 59, tcz + 9, 0);
  vol.box(tcx - 2, bVy + 55, tcz - 2, tcx + 2, bVy + 61, tcz + 2, pal.metalBronze, MAT_METAL);
  for (let s = 0; s < 5; s += 1) {
    const r = Math.max(1, 9 - s * 2);
    const isTip = s === 4;
    vol.box(
      tcx - r,
      bVy + 63 + s * 3,
      tcz - r,
      tcx + r,
      bVy + 65 + s * 3,
      tcz + r,
      isTip ? pal.metalBronze : pal.roofMain,
      isTip ? MAT_METAL : MAT_MATTE
    );
  }
  stampCarvedBalcony(vol, 46, 66, bVy + 23, 66, 1, pal);
  stampHeraldicBanner(vol, { x: 40, yTop: bVy + 36, z: 66, width: 5, height: 12, facing: '+z', pal });
  stampHeraldicBanner(vol, { x: 68, yTop: bVy + 36, z: 66, width: 5, height: 12, facing: '+z', pal });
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
    doorClearWidthM: 1.8,
    sx: 76, sy: 80, sz: 66,
    declaredPrimitives: 180, declaredVertices: 6124,
    bounds: { min: { x: -3.2, y: -2.5, z: -2.7 }, max: { x: 3.1, y: 4.2, z: 2.6 } },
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
    doorClearWidthM: 1.8,
    sx: 94, sy: 98, sz: 78,
    declaredPrimitives: 240, declaredVertices: 9652,
    bounds: { min: { x: -4.1, y: -2.5, z: -3.3 }, max: { x: 4, y: 6, z: 3.2 } },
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
    doorClearWidthM: 2.4,
    sx: 122, sy: 120, sz: 98,
    declaredPrimitives: 420, declaredVertices: 15772,
    bounds: { min: { x: -5.5, y: -2.5, z: -4.3 }, max: { x: 5.4, y: 8.1, z: 4.2 } },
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
    sx: 70, sy: 76, sz: 62,
    declaredPrimitives: 160, declaredVertices: 5008,
    bounds: { min: { x: -2.9, y: -2.5, z: -2.5 }, max: { x: 2.8, y: 3.9, z: 2.4 } },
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
    doorClearWidthM: 1.8,
    sx: 88, sy: 92, sz: 70,
    declaredPrimitives: 220, declaredVertices: 9992,
    bounds: { min: { x: -3.8, y: -2.5, z: -2.9 }, max: { x: 3.7, y: 5.3, z: 2.8 } },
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
    doorClearWidthM: 2.2,
    sx: 106, sy: 106, sz: 84,
    declaredPrimitives: 270, declaredVertices: 12140,
    bounds: { min: { x: -4.7, y: -2.5, z: -3.6 }, max: { x: 4.6, y: 7.3, z: 3.5 } },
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
    sx: 74, sy: 76, sz: 62,
    declaredPrimitives: 170, declaredVertices: 5004,
    bounds: { min: { x: -3.1, y: -2.5, z: -2.5 }, max: { x: 3, y: 3.9, z: 2.4 } },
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
    doorClearWidthM: 1.8,
    sx: 92, sy: 94, sz: 74,
    declaredPrimitives: 230, declaredVertices: 9496,
    bounds: { min: { x: -4, y: -2.5, z: -3.1 }, max: { x: 3.9, y: 5.6, z: 3 } },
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
    doorClearWidthM: 2.2,
    sx: 110, sy: 106, sz: 84,
    declaredPrimitives: 275, declaredVertices: 12116,
    bounds: { min: { x: -4.9, y: -2.5, z: -3.6 }, max: { x: 4.8, y: 7, z: 3.5 } },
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
    sx: 74, sy: 76, sz: 62,
    declaredPrimitives: 170, declaredVertices: 5108,
    bounds: { min: { x: -3.1, y: -2.5, z: -2.5 }, max: { x: 3, y: 3.9, z: 2.4 } },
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
    doorClearWidthM: 1.8,
    sx: 92, sy: 94, sz: 74,
    declaredPrimitives: 230, declaredVertices: 8844,
    bounds: { min: { x: -4, y: -2.5, z: -3.1 }, max: { x: 3.9, y: 5.6, z: 3 } },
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
    doorClearWidthM: 2.2,
    sx: 110, sy: 106, sz: 86,
    declaredPrimitives: 280, declaredVertices: 11800,
    bounds: { min: { x: -4.9, y: -2.5, z: -3.7 }, max: { x: 4.8, y: 7, z: 3.6 } },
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
    sx: 74, sy: 76, sz: 62,
    declaredPrimitives: 170, declaredVertices: 5072,
    bounds: { min: { x: -3.1, y: -2.5, z: -2.5 }, max: { x: 3, y: 3.9, z: 2.4 } },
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
    doorClearWidthM: 1.8,
    sx: 92, sy: 98, sz: 74,
    declaredPrimitives: 235, declaredVertices: 8824,
    bounds: { min: { x: -4, y: -2.5, z: -3.1 }, max: { x: 3.9, y: 6.2, z: 3 } },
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
    doorClearWidthM: 2.2,
    sx: 120, sy: 116, sz: 94,
    declaredPrimitives: 410, declaredVertices: 15184,
    bounds: { min: { x: -5.4, y: -2.5, z: -4.1 }, max: { x: 5.3, y: 7.6, z: 4 } },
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
    sx: 74, sy: 78, sz: 62,
    declaredPrimitives: 175, declaredVertices: 5348,
    bounds: { min: { x: -3.1, y: -2.5, z: -2.5 }, max: { x: 3, y: 4, z: 2.4 } },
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
    doorClearWidthM: 1.8,
    sx: 92, sy: 98, sz: 74,
    declaredPrimitives: 240, declaredVertices: 9396,
    bounds: { min: { x: -4, y: -2.5, z: -3.1 }, max: { x: 3.9, y: 5.9, z: 3 } },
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
    doorClearWidthM: 2.2,
    sx: 120, sy: 118, sz: 94,
    declaredPrimitives: 420, declaredVertices: 14332,
    bounds: { min: { x: -5.4, y: -2.5, z: -4.1 }, max: { x: 5.3, y: 7.8, z: 4 } },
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
  MANOR_PRODUCTION_KIT_SPECS.map((spec) => upgradePart2Entry(upgradePart1Entry(createTerritoryKitDescriptor(spec))))
);
