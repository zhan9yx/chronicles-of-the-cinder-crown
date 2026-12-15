/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/renewalAndFestivalVariants.js
 * 10 V2 Sculpted (`0.11m`, Baked-AO, zero speckle noise) World-Event Architectural Renewal Variants:
 * - 5 Post-War Reconstruction Renewal Variants
 * - 5 Four-Season & Grand Festival Renewal Variants
 *
 * Strict hygiene:
 * - Zero external IP terms, zero Mithril, zero Unicode emoji, zero spaced middle-dots
 * - All Chinese names strictly 2-6 pure Han chars; all lore strictly 25-60 chars
 * - Zero smooth primitives; 100% stepped micro-voxel greedy meshes
 * - Zero hardcoded world coordinates; 100% plot_local PortableBlueprint documents
 */

import {
  BLUEPRINT_FOUNDATION_VOXELS,
  sculptRichBlueprintHall,
  stampBlueprintFoundationSkirt,
  stampBlueprintShell4Facade,
  stampBlueprintPitchedRoof,
  stampBlueprintWindowsZ,
  stampBlueprintWindowsX,
  sculptArchway,
  stampThinBanner,
  stampLushFoliageCluster,
  stampBlueprintCourtyardRelief,
  createEstateOrRenewalDescriptor,
} from './blueprintVoxelEngine.js';
import { upgradePart2BlueprintEntry } from './mastercraftPart2.js';

/* ============================================================================
 * A. 5 Post-War Reconstruction Renewal Variants
 * ========================================================================== */

function sculptRenewedStoneWatchtower(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 8, pz0: 8, px1: 76, pz1: 70,
    x0: 18, z0: 18, x1: 60, z1: 54,
    wallH: 50,
    wainscotH: 14,
    useHalfTimber: false,
    roofStyle: 'turret_spire',
    dormers: false,
    chimney: false,
    slabs: [bVy + 18, bVy + 34],
    doorX: 39,
    winFrontX: [24, 54],
    upperWinFrontX: [24, 39, 54],
    thirdWinFrontX: [26, 52],
    winBackX: [24, 39, 54],
    winWestZ: [28, 44],
    winEastZ: [28, 44],
  });

  // Crisp freshly dressed pale-ashlar repair masonry blocks inlaid into battle-weathered grey stone walls
  vol.box(18, bVy + 19, 54, 28, bVy + 28, 54, pal.wallPlaster);
  vol.box(20, bVy + 28, 54, 25, bVy + 33, 54, pal.wallSecondary);
  vol.box(49, bVy + 21, 18, 60, bVy + 31, 18, pal.wallPlaster);
  vol.box(60, bVy + 16, 30, 60, bVy + 27, 41, pal.wallSecondary);
  vol.box(18, bVy + 30, 26, 18, bVy + 39, 36, pal.wallPlaster);

  // Crenelated stone parapet & newly carpentered oak rooftop watch-belfry with bronze alarm bell
  for (let x = 17; x <= 61; x += 6) {
    vol.box(x, bVy + 50, 55, Math.min(61, x + 3), bVy + 53, 55, pal.wallQuoin);
    vol.box(x, bVy + 50, 17, Math.min(61, x + 3), bVy + 53, 17, pal.wallQuoin);
  }
  vol.box(35, bVy + 42, 55, 43, bVy + 51, 58, pal.timberLight);
  vol.box(38, bVy + 45, 57, 40, bVy + 48, 58, pal.metalBronze);
  vol.box(34, bVy + 52, 55, 44, bVy + 53, 59, pal.roofAlt);

  // Morningstar armistice banner flying from east parapet mast (`sculptThinMembrane`)
  vol.box(60, bVy + 50, 54, 60, bVy + 66, 54, pal.timberLight);
  stampThinBanner(
    vol,
    { x: 60, y: bVy + 65, z: 54 },
    { x: 60, y: bVy + 55, z: 54 },
    { x: 70, y: bVy + 60, z: 54 },
    pal.awningB,
    pal.roofRidge
  );
}

function sculptRebracedTimberGranary(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 8, pz0: 8, px1: 80, pz1: 70,
    x0: 14, z0: 17, x1: 68, z1: 54,
    wallH: 35,
    wainscotH: 11,
    slabs: [bVy + 18],
    doorX: 41,
    winFrontX: [23, 59],
    upperWinFrontX: [23, 41, 59],
    winBackX: [23, 41, 59],
    winWestZ: [27, 43],
    winEastZ: [27, 43],
  });

  // Newly hewn pine diagonal raking buttress trusses & wrought-iron anchor plates reinforcing front & rear walls
  for (const bx of [17, 29, 53, 65]) {
    vol.box(bx, bVy + 1, 58, bx + 1, bVy + 8, 60, pal.plinthTrim);
    for (let s = 0; s <= 12; s += 1) {
      const zOff = Math.floor((12 - s) / 3);
      vol.box(bx, bVy + 8 + s * 2, 54 + zOff, bx + 1, bVy + 9 + s * 2, 55 + zOff, pal.timberLight);
    }
    vol.box(bx, bVy + 22, 54, bx + 1, bVy + 23, 56, pal.metalIron);
  }

  // First-peacetime-harvest burlap grain sacks & oak bushel tubs stacked on front-east cobble apron
  vol.box(55, bVy + 1, 58, 66, bVy + 5, 64, pal.awningB);
  vol.box(57, bVy + 6, 59, 63, bVy + 8, 63, pal.awningB);
  vol.box(67, bVy + 1, 59, 71, bVy + 5, 63, pal.crateWood);
  vol.box(68, bVy + 6, 60, 70, bVy + 6, 62, pal.bloomB);
}

function sculptPeaceArborMemorialArch(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  stampBlueprintFoundationSkirt(vol, 8, 8, 80, 70, pal);

  // Grand 4-pillar 3-bay cut-ashlar ceremonial treaty arch-pavilion with Hip-and-Gable overhanging roof
  stampBlueprintShell4Facade(vol, 13, bVy, 21, 75, bVy + 37, 51, pal, {
    wallThick: 3,
    wainscotH: 10,
    useHalfTimber: false,
    floorSlabVys: [bVy + 32],
  });
  stampBlueprintPitchedRoof(vol, 13, 21, 75, 51, bVy + 38, pal, {
    roofStyle: 'hip_and_gable',
    pitchRatio: 0.68,
    dormers: false,
    chimney: false,
  });

  // Straight ceremonial walk-through stone archway (`>= 2.5m x 3.25m`, 24 x 30 voxels) from +Z to -Z
  sculptArchway(vol, '+z', 51, 3, 44, bVy, pal, { halfSpan: 12, clearH: 30, withSignboard: false, throughPassage: true });
  sculptArchway(vol, '-z', 21, 3, 44, bVy, pal, { halfSpan: 12, clearH: 30, withSignboard: false, throughPassage: true });
  vol.carveBox(33, bVy + 1, 21, 56, bVy + 30, 51);

  // Clean dressed flagstone treaty promenade running straight through the memorial arch
  vol.box(33, bVy, 11, 56, bVy, 67, pal.wallPlaster);
  vol.box(35, bVy, 11, 54, bVy, 67, pal.cobbleA);

  stampBlueprintWindowsZ(vol, 51, [22, 66], bVy + 10, bVy + 18, pal, 1, true);
  stampBlueprintWindowsZ(vol, 21, [22, 66], bVy + 10, bVy + 18, pal, -1, true);
  stampBlueprintWindowsX(vol, 13, [36], bVy + 10, bVy + 18, pal, -1, true);
  stampBlueprintWindowsX(vol, 75, [36], bVy + 10, bVy + 18, pal, 1, true);

  // Engraved bronze peace covenant plaque centered above south keystone
  vol.box(38, bVy + 33, 52, 50, bVy + 36, 52, pal.wallQuoin);
  vol.box(39, bVy + 34, 53, 49, bVy + 35, 53, pal.metalBronze);

  // Twin white-birch floral arbor trellises overgrown with evergreen ivy & dual-color blossoms
  for (const ax of [25, 63]) {
    vol.box(ax - 3, bVy + 1, 55, ax - 2, bVy + 18, 56, pal.timberLight);
    vol.box(ax + 2, bVy + 1, 55, ax + 3, bVy + 18, 56, pal.timberLight);
    vol.box(ax - 3, bVy + 1, 63, ax - 2, bVy + 18, 64, pal.timberLight);
    vol.box(ax + 2, bVy + 1, 63, ax + 3, bVy + 18, 64, pal.timberLight);
    vol.box(ax - 4, bVy + 18, 54, ax + 4, bVy + 19, 65, pal.timberLight);
    stampLushFoliageCluster(vol, ax, bVy + 21, 59.5, 4.5, 2.4, 5.2, pal, true);
  }
  stampBlueprintCourtyardRelief(vol, 8, 8, 80, 70, pal, 44);
}

function sculptReopenedHearthSmithy(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 8, pz0: 8, px1: 80, pz1: 70,
    x0: 14, z0: 17, x1: 64, z1: 54,
    wallH: 34,
    wainscotH: 11,
    doorX: 39,
    winFrontX: [22, 56],
    winBackX: [22, 39, 56],
    winWestZ: [27, 43],
    winEastZ: [27, 43],
  });

  // Rebuilt east gable wall patched with fresh kiln-red brick courses & wrought-iron S-tie anchor rods
  vol.box(64, bVy + 11, 21, 64, bVy + 33, 49, pal.chimneyBrick);
  vol.box(64, bVy + 20, 23, 65, bVy + 20, 47, pal.metalIron);
  vol.box(65, bVy + 18, 26, 65, bVy + 22, 26, pal.metalIron);
  vol.box(65, bVy + 18, 44, 65, bVy + 22, 44, pal.metalIron);

  // Newly rekindled hooded outdoor forge blazing with glowing coals + iron anvil
  vol.box(65, bVy + 1, 29, 74, bVy + 10, 42, pal.plinthB);
  vol.box(67, bVy + 9, 32, 72, bVy + 10, 39, pal.hearthGlow);
  vol.box(65, bVy + 18, 29, 73, bVy + 21, 42, pal.metalIron);
  vol.box(65, bVy + 11, 29, 66, bVy + 17, 30, pal.metalIron);
  vol.box(65, bVy + 11, 41, 66, bVy + 17, 42, pal.metalIron);

  // Celebratory 1-voxel-thin crimson silk reopening ribbons flanking front portico (`sculptThinMembrane`)
  stampThinBanner(
    vol,
    { x: 49, y: bVy + 31, z: 55 },
    { x: 54, y: bVy + 31, z: 55 },
    { x: 52, y: bVy + 18, z: 55 },
    pal.awningA,
    pal.roofRidge
  );
  stampThinBanner(
    vol,
    { x: 24, y: bVy + 31, z: 55 },
    { x: 29, y: bVy + 31, z: 55 },
    { x: 26, y: bVy + 18, z: 55 },
    pal.awningA,
    pal.roofRidge
  );
}

function sculptRedredgedCanalWatermill(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 6, pz0: 8, px1: 80, pz1: 70,
    x0: 22, z0: 17, x1: 72, z1: 54,
    wallH: 35,
    wainscotH: 11,
    slabs: [bVy + 18],
    doorX: 47,
    winFrontX: [30, 64],
    upperWinFrontX: [30, 47, 64],
    winBackX: [30, 47, 64],
    winWestZ: [27, 43],
    winEastZ: [27, 43],
  });

  // Freshly redredged pale cut-ashlar canal lock brimming with clear flowing water along west side
  vol.box(8, bVy - 2, 12, 20, bVy + 7, 64, pal.wallPlaster);
  vol.box(10, bVy + 5, 14, 18, bVy + 7, 62, pal.waterGlow);
  // Footbridge connecting canal bank to mill courtyard
  vol.box(8, bVy + 8, 52, 21, bVy + 9, 58, pal.timberLight);
  vol.box(8, bVy + 10, 52, 21, bVy + 12, 52, pal.timberDark);

  // Old forged-iron wheel hub refitted with bright new white-oak stepped paddle blades
  const wx = 15;
  const wy = bVy + 15;
  const wz = 35;
  vol.box(14, wy - 1, wz - 1, 23, wy + 1, wz + 1, pal.metalIron);
  for (let dy = -9; dy <= 9; dy += 1) {
    for (let dz = -9; dz <= 9; dz += 1) {
      const r = Math.sqrt(dy * dy + dz * dz);
      if (r >= 6.8 && r <= 9.2) {
        vol.box(wx - 1, wy + dy, wz + dz, wx + 1, wy + dy, wz + dz, (dy + dz) % 2 === 0 ? pal.awningB : pal.timberLight);
      } else if (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1) {
        if (r < 7.0) vol.set(wx, wy + dy, wz + dz, pal.metalIron);
      }
    }
  }
}

/* ============================================================================
 * B. 5 Grand Festival & Four-Season Renewal Variants
 * ========================================================================== */

function sculptLanternGalaTavern(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 8, pz0: 8, px1: 80, pz1: 72,
    x0: 13, z0: 15, x1: 71, z1: 54,
    wallH: 38,
    roofStyle: 'hip_and_gable',
    slabs: [bVy + 20],
    doorX: 42,
    winFrontX: [22, 62],
    upperWinFrontX: [22, 42, 62],
    winBackX: [22, 42, 62],
    winWestZ: [26, 44],
    winEastZ: [26, 44],
  });

  // 2F festive wooden veranda strung with glowing paper lanterns & 1-voxel-thin crimson gala bunting
  for (const px of [16, 29, 55, 68]) {
    vol.box(px, bVy + 1, 59, px + 1, bVy + 22, 60, pal.timberDark);
  }
  vol.box(15, bVy + 22, 54, 70, bVy + 23, 60, pal.timberLight);
  vol.box(15, bVy + 24, 60, 30, bVy + 26, 60, pal.timberDark);
  vol.box(54, bVy + 24, 60, 70, bVy + 26, 60, pal.timberDark);

  for (let x = 17; x <= 67; x += 6) {
    vol.box(x, bVy + 19, 60, x + 1, bVy + 21, 60, pal.windowGlow);
    if (x + 5 <= 68) {
      stampThinBanner(
        vol,
        { x: x + 2, y: bVy + 22, z: 60 },
        { x: x + 5, y: bVy + 22, z: 60 },
        { x: x + 3, y: bVy + 17, z: 60 },
        pal.awningA,
        pal.roofRidge
      );
    }
  }

  // Evergreen pine-bough floral garland arch over portal & outdoor celebration trestle banquet table
  vol.box(32, bVy + 31, 56, 52, bVy + 32, 57, pal.foliageA);
  vol.set(36, bVy + 32, 57, pal.bloomA);
  vol.set(42, bVy + 33, 57, pal.bloomB);
  vol.set(48, bVy + 32, 57, pal.bloomA);

  vol.box(15, bVy + 1, 62, 28, bVy + 5, 66, pal.crateWood);
  vol.box(17, bVy + 6, 63, 19, bVy + 8, 65, pal.timberDark);
  vol.set(23, bVy + 6, 64, pal.windowGlow);
}

function sculptGarlandRibbonBelltower(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 8, pz0: 8, px1: 76, pz1: 70,
    x0: 19, z0: 19, x1: 59, z1: 54,
    wallH: 52,
    wainscotH: 13,
    useHalfTimber: false,
    roofStyle: 'turret_spire',
    dormers: false,
    chimney: false,
    slabs: [bVy + 18, bVy + 35],
    doorX: 39,
    winFrontX: [25, 53],
    upperWinFrontX: [25, 53],
    winBackX: [25, 39, 53],
    winWestZ: [28, 44],
    winEastZ: [28, 44],
  });

  // Open belfry loggia archways at 3F housing cast-bronze ceremonial jubilee bell
  vol.carveBox(33, bVy + 39, 19, 45, bVy + 48, 54);
  vol.carveBox(19, bVy + 39, 31, 59, bVy + 48, 42);
  vol.box(31, bVy + 49, 35, 47, bVy + 50, 38, pal.timberDark);
  vol.box(36, bVy + 42, 34, 42, bVy + 48, 39, pal.metalBronze);
  vol.box(35, bVy + 41, 33, 43, bVy + 42, 40, pal.roofRidge);

  // Floral ivy garland wreath encircling belfry cornice
  vol.box(18, bVy + 37, 54, 60, bVy + 38, 55, pal.foliageB);
  vol.box(18, bVy + 37, 18, 60, bVy + 38, 19, pal.foliageB);
  for (let x = 22; x <= 56; x += 6) {
    vol.set(x, bVy + 38, 55, x % 12 === 4 ? pal.bloomA : pal.bloomB);
  }

  // 4 gilded bronze corner ribbon bosses + royal-blue & gilded 1-voxel-thin celebration silk ribbons
  vol.box(19, bVy + 47, 54, 23, bVy + 48, 55, pal.metalBronze);
  vol.box(55, bVy + 47, 54, 59, bVy + 48, 55, pal.metalBronze);
  vol.box(19, bVy + 47, 18, 23, bVy + 48, 19, pal.metalBronze);
  vol.box(55, bVy + 47, 18, 59, bVy + 48, 19, pal.metalBronze);
  stampThinBanner(vol, { x: 19, y: bVy + 47, z: 55 }, { x: 23, y: bVy + 47, z: 55 }, { x: 20, y: bVy + 16, z: 55 }, pal.roofMain, pal.roofRidge);
  stampThinBanner(vol, { x: 55, y: bVy + 47, z: 55 }, { x: 59, y: bVy + 47, z: 55 }, { x: 58, y: bVy + 16, z: 55 }, pal.roofRidge, pal.roofMain);
  stampThinBanner(vol, { x: 19, y: bVy + 47, z: 18 }, { x: 23, y: bVy + 47, z: 18 }, { x: 20, y: bVy + 16, z: 18 }, pal.roofRidge, pal.roofMain);
  stampThinBanner(vol, { x: 55, y: bVy + 47, z: 18 }, { x: 59, y: bVy + 47, z: 18 }, { x: 58, y: bVy + 16, z: 18 }, pal.roofMain, pal.roofRidge);

  // 4 welcoming corner fire braziers on stone plinth
  for (const [bx, bz] of [[12, 62], [66, 62], [12, 13], [66, 13]]) {
    vol.box(bx, bVy + 1, bz, bx + 3, bVy + 5, bz + 3, pal.metalIron);
    vol.box(bx + 1, bVy + 6, bz + 1, bx + 2, bVy + 7, bz + 2, pal.hearthGlow);
  }
}

function sculptWheatsheafFestiveHall(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 6, pz0: 8, px1: 82, pz1: 72,
    x0: 12, z0: 15, x1: 76, z1: 54,
    wallH: 40,
    wainscotH: 11,
    roofStyle: 'hip_and_gable',
    slabs: [bVy + 20],
    doorX: 44,
    winFrontX: [23, 65],
    upperWinFrontX: [23, 44, 65],
    winBackX: [23, 44, 65],
    winWestZ: [26, 44],
    winEastZ: [26, 44],
  });

  // Grand 4-column civic stone portico wrapped in golden harvest wheatsheaves & crimson sashes
  for (const cx of [17, 31, 57, 71]) {
    vol.box(cx - 1, bVy + 1, 58, cx + 1, bVy + 28, 60, pal.wallPlaster);
    vol.box(cx - 1, bVy + 28, 54, cx + 1, bVy + 29, 60, pal.wallQuoin);
    // Golden wheatsheaf bundle & crimson sash around each column
    vol.box(cx - 1, bVy + 8, 61, cx + 1, bVy + 17, 61, pal.bloomB);
    vol.box(cx - 1, bVy + 12, 61, cx + 1, bVy + 13, 62, pal.awningA);
  }

  // Carved golden harvest wheatsheaf emblem relief centered on front entablature + pumpkin baskets
  vol.box(39, bVy + 34, 55, 49, bVy + 38, 55, pal.roofRidge);
  vol.box(42, bVy + 35, 56, 46, bVy + 37, 56, pal.bloomB);

  vol.box(29, bVy + 1, 62, 33, bVy + 4, 65, pal.crateWood);
  vol.box(30, bVy + 5, 63, 32, bVy + 6, 64, pal.hearthGlow);
  vol.box(55, bVy + 1, 62, 59, bVy + 4, 65, pal.crateWood);
  vol.box(56, bVy + 5, 63, 58, bVy + 6, 64, pal.hearthGlow);
}

function sculptPineboughLanternWaystation(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 8, pz0: 8, px1: 84, pz1: 70,
    x0: 12, z0: 17, x1: 60, z1: 54,
    wallH: 35,
    slabs: [bVy + 18],
    wing: { x0: 60, z0: 21, x1: 78, z1: 52, wallH: 24, ridgeAlongZ: true },
    doorX: 36,
    winFrontX: [20, 52],
    upperWinFrontX: [20, 36, 52],
    winBackX: [20, 36, 52],
    winWestZ: [27, 43],
    winEastZ: [27, 43],
  });

  // Winter-solstice evergreen pine-bough & red-winterberry garlands draping eaves & portal hood
  vol.box(14, bVy + 32, 55, 58, bVy + 33, 56, pal.foliageA);
  for (let x = 16; x <= 56; x += 6) {
    vol.set(x, bVy + 33, 56, pal.bloomA);
    vol.box(x + 2, bVy + 30, 56, x + 2, bVy + 31, 56, pal.windowGlow);
  }

  // Steaming cast-copper solstice soup cauldron over hearth stones & stable golden haystacks
  vol.box(53, bVy + 1, 58, 59, bVy + 2, 64, pal.plinthTrim);
  vol.box(55, bVy + 2, 60, 57, bVy + 3, 62, pal.hearthGlow);
  vol.box(54, bVy + 4, 59, 58, bVy + 7, 63, pal.metalBronze);

  vol.box(64, bVy + 1, 56, 74, bVy + 7, 62, pal.bloomB);
  vol.box(66, bVy + 8, 57, 72, bVy + 10, 61, pal.bloomB);
}

function sculptPennantGuildExchange(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 6, pz0: 8, px1: 82, pz1: 72,
    x0: 12, z0: 15, x1: 76, z1: 54,
    wallH: 48,
    wainscotH: 12,
    roofStyle: 'mansard',
    slabs: [bVy + 18, bVy + 33],
    doorX: 44,
    winFrontX: [23, 65],
    upperWinFrontX: [23, 44, 65],
    thirdWinFrontX: [23, 44, 65],
    winBackX: [23, 44, 65],
    winWestZ: [26, 44],
    winEastZ: [26, 44],
  });

  // 4 projecting cornice flagstaffs flying 1-voxel-thin multi-polity triangular trade pennants
  const pennantColors = [pal.awningA, pal.roofMain, pal.foliageB, pal.bloomB];
  const flagXs = [17, 32, 56, 71];
  for (let i = 0; i < flagXs.length; i += 1) {
    const fx = flagXs[i];
    vol.box(fx, bVy + 44, 54, fx, bVy + 44, 63, pal.timberDark);
    stampThinBanner(
      vol,
      { x: fx, y: bVy + 43, z: 56 },
      { x: fx, y: bVy + 43, z: 63 },
      { x: fx, y: bVy + 34, z: 60 },
      pennantColors[i],
      pal.roofRidge
    );
  }

  // Gold-fringed crimson velvet window valances & ceremonial charter showcase podium by main portal
  vol.box(19, bVy + 23, 55, 27, bVy + 24, 56, pal.awningA);
  vol.box(19, bVy + 22, 56, 27, bVy + 22, 56, pal.roofRidge);
  vol.box(61, bVy + 23, 55, 69, bVy + 24, 56, pal.awningA);
  vol.box(61, bVy + 22, 56, 69, bVy + 22, 56, pal.roofRidge);

  vol.box(16, bVy + 1, 59, 25, bVy + 6, 64, pal.wallQuoin);
  vol.box(19, bVy + 7, 61, 22, bVy + 9, 62, pal.veinsilverLamp);
}

/* ============================================================================
 * 10 Frozen Renewal & Festival Variant Entry Descriptors
 * ========================================================================== */

const RENEWAL_AND_FESTIVAL_SPECS = [
  // --- 5 Post-War Reconstruction Renewal Variants ---
  {
    id: 'c9_blp_renewed_stone_watchtower',
    name: '新石修缮哨塔',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'corner_turret',
    conditionGrade: 'weathered_commoner',
    polityId: 'marches_ironthorn',
    blueprintGroup: 'postwar_reconstruction_renewal',
    renewalTheme: 'postwar_ashlar_repair',
    paletteKey: 'postwar_ashlar',
    rarityTier: 3,
    familyId: 'fam_c9_postwar_renewal',
    variantId: 'renewed_stone_watchtower',
    biomeTags: ['border_ridge', 'temperate_lowland'],
    climateTags: ['cool_temperate', 'clear_autumn'],
    cultureTags: ['marches_ironthorn', 'morningstar_truce_corps'],
    sourceEventTags: ['world_event_postwar_rebuild', 'armistice_beacon_lit'],
    nx: 84, ny: 114, nz: 78,
    stories: 3,
    tags: ['renewal', 'postwar_rebuild', 'watchtower', 'fresh_ashlar'],
    lore: '旧灰战损塔身嵌满新凿浅白补砌方石，顶层新架橡木望楼与铜制警钟，垛口插上象征停战的晨星旗。',
    iconMotif: 'repaired_watchtower_banner',
    iconPrimaryHex: '#8d8983',
    iconSecondaryHex: '#ebe5d8',
    sculpt: sculptRenewedStoneWatchtower,
  },
  {
    id: 'c9_blp_rebraced_timber_granary',
    name: '新梁加固谷仓',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'lean_to_annex',
    conditionGrade: 'prosperous_burgher',
    polityId: 'kingdom_morningstar',
    blueprintGroup: 'postwar_reconstruction_renewal',
    renewalTheme: 'postwar_timber_rebracing',
    paletteKey: 'postwar_ashlar',
    rarityTier: 2,
    familyId: 'fam_c9_postwar_renewal',
    variantId: 'rebraced_timber_granary',
    biomeTags: ['wheat_plains', 'river_valley'],
    climateTags: ['temperate', 'sunny_autumn'],
    cultureTags: ['kingdom_morningstar', 'yeoman_relief_guild'],
    sourceEventTags: ['world_event_postwar_rebuild', 'first_peacetime_harvest'],
    nx: 88, ny: 96, nz: 78,
    stories: 2,
    tags: ['renewal', 'postwar_rebuild', 'granary', 'timber_bracing'],
    lore: '焦痕未褪的老石墙上架起崭新松木斜撑桁架，屋脊换铺双色新陶瓦，仓门外堆满秋收新装麻袋与木斗。',
    iconMotif: 'rebraced_granary_sheaf',
    iconPrimaryHex: '#b48858',
    iconSecondaryHex: '#b85f3f',
    sculpt: sculptRebracedTimberGranary,
  },
  {
    id: 'c9_blp_peace_arbor_memorial_arch',
    name: '和平花廊牌坊',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    polityId: 'concord_emerald_bough',
    blueprintGroup: 'postwar_reconstruction_renewal',
    renewalTheme: 'covenant_floral_arch',
    paletteKey: 'whitebirch_timber',
    rarityTier: 4,
    familyId: 'fam_c9_postwar_renewal',
    variantId: 'peace_arbor_memorial_arch',
    biomeTags: ['civic_promenade', 'garden_terrace'],
    climateTags: ['temperate', 'warm_spring'],
    cultureTags: ['concord_emerald_bough', 'kingdom_morningstar'],
    sourceEventTags: ['world_event_postwar_rebuild', 'concord_peace_treaty'],
    doorClearWidthM: 2.5,
    doorClearHeightM: 3.25,
    nx: 88, ny: 96, nz: 78,
    stories: 2,
    tags: ['renewal', 'peace_arch', 'floral_arbor', 'memorial'],
    lore: '四柱三间浅灰方石门坊重镌盟约铭牌，新搭桦木花架爬满常春藤与双色花簇，拱道下铺整洁青石板路。',
    iconMotif: 'peace_arbor_archway',
    iconPrimaryHex: '#6a8d73',
    iconSecondaryHex: '#e589a2',
    sculpt: sculptPeaceArborMemorialArch,
  },
  {
    id: 'c9_blp_reopened_hearth_smithy',
    name: '重开张铁匠铺',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'l_wing',
    conditionGrade: 'prosperous_burgher',
    polityId: 'commonwealth_copperanvil',
    blueprintGroup: 'postwar_reconstruction_renewal',
    renewalTheme: 'relit_artisan_forge',
    paletteKey: 'copper_hearth',
    rarityTier: 3,
    familyId: 'fam_c9_postwar_renewal',
    variantId: 'reopened_hearth_smithy',
    biomeTags: ['artisan_quarter', 'mineral_foothills'],
    climateTags: ['temperate', 'four_season'],
    cultureTags: ['commonwealth_copperanvil', 'plowshare_smiths'],
    sourceEventTags: ['world_event_postwar_rebuild', 'guild_hearth_rekindled'],
    nx: 88, ny: 96, nz: 78,
    stories: 1,
    tags: ['renewal', 'postwar_rebuild', 'smithy', 'reopened_shop'],
    lore: '坍塌半边山墙以新烧红砖与锻铁拉杆补齐，重砌风箱炉膛燃起赤红炭火，门前新挂红绸开张铁砧木牌。',
    iconMotif: 'relit_anvil_ribbon',
    iconPrimaryHex: '#7a382a',
    iconSecondaryHex: '#ff581a',
    sculpt: sculptReopenedHearthSmithy,
  },
  {
    id: 'c9_blp_redredged_canal_watermill',
    name: '新浚石渠水磨',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'l_wing',
    conditionGrade: 'prosperous_burgher',
    polityId: 'kingdom_greyharbor_south',
    blueprintGroup: 'postwar_reconstruction_renewal',
    renewalTheme: 'canal_dredge_restoration',
    paletteKey: 'postwar_ashlar',
    rarityTier: 3,
    familyId: 'fam_c9_postwar_renewal',
    variantId: 'redredged_canal_watermill',
    biomeTags: ['river_canal', 'temperate_lowland'],
    climateTags: ['temperate', 'clear_spring'],
    cultureTags: ['kingdom_greyharbor_south', 'canal_millwrights'],
    sourceEventTags: ['world_event_postwar_rebuild', 'waterway_reopened'],
    nx: 88, ny: 96, nz: 78,
    stories: 2,
    tags: ['renewal', 'postwar_rebuild', 'watermill', 'stone_canal'],
    lore: '清淤后的青石引水渠重新注入清亮活水，新换浅色白橡叶片嵌入老水轮毂，磨坊檐下悬新麦开磨木匾。',
    iconMotif: 'canal_waterwheel_plaque',
    iconPrimaryHex: '#4fb0cf',
    iconSecondaryHex: '#ebe5d8',
    sculpt: sculptRedredgedCanalWatermill,
  },

  // --- 5 Grand Festival & Four-Season Renewal Variants ---
  {
    id: 'c9_blp_lantern_gala_tavern',
    name: '彩灯盛装酒馆',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'jettied_upper',
    conditionGrade: 'noble_gilded',
    polityId: 'kingdom_greyharbor_south',
    blueprintGroup: 'grand_festival_renewal',
    renewalTheme: 'midsummer_lantern_gala',
    paletteKey: 'festival_gilded',
    rarityTier: 3,
    familyId: 'fam_c9_festival_renewal',
    variantId: 'lantern_gala_tavern',
    biomeTags: ['harbor_promenade', 'market_square'],
    climateTags: ['warm_summer', 'temperate'],
    cultureTags: ['kingdom_greyharbor_south', 'freeport_vintners'],
    sourceEventTags: ['world_event_grand_festival', 'harbor_lantern_night'],
    nx: 88, ny: 100, nz: 80,
    stories: 2,
    tags: ['festival', 'lantern_gala', 'tavern', 'celebration'],
    lore: '二层外廊横拉暖光纸灯笼与茜红彩旗串，门框缠绕松枝花环，露台增设庆典长木桌与新开封麦酒木桶。',
    iconMotif: 'festival_lantern_tankard',
    iconPrimaryHex: '#b42f39',
    iconSecondaryHex: '#ffda7d',
    sculpt: sculptLanternGalaTavern,
  },
  {
    id: 'c9_blp_garland_ribbon_belltower',
    name: '花环绸带钟楼',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    polityId: 'kingdom_morningstar',
    blueprintGroup: 'grand_festival_renewal',
    renewalTheme: 'spring_coronation_jubilee',
    paletteKey: 'festival_gilded',
    rarityTier: 4,
    familyId: 'fam_c9_festival_renewal',
    variantId: 'garland_ribbon_belltower',
    biomeTags: ['civic_plaza', 'urban_terrace'],
    climateTags: ['warm_spring', 'temperate'],
    cultureTags: ['kingdom_morningstar', 'civic_bellringers'],
    sourceEventTags: ['world_event_grand_festival', 'spring_blossom_jubilee'],
    nx: 84, ny: 114, nz: 78,
    stories: 3,
    tags: ['festival', 'belltower', 'garland_ribbons', 'jubilee'],
    lore: '高耸方石钟塔四壁垂挂金蓝双色庆典长绸，敞轩铜钟下围满鲜花常春藤花环，基座四角燃起迎宾火盆。',
    iconMotif: 'ribbon_belltower_wreath',
    iconPrimaryHex: '#344c68',
    iconSecondaryHex: '#dfb24c',
    sculpt: sculptGarlandRibbonBelltower,
  },
  {
    id: 'c9_blp_wheatsheaf_festive_hall',
    name: '麦穗装饰市厅',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'courtyard_u',
    conditionGrade: 'noble_gilded',
    polityId: 'kingdom_morningstar',
    blueprintGroup: 'grand_festival_renewal',
    renewalTheme: 'autumn_harvest_thanksgiving',
    paletteKey: 'baycliff_limestone',
    rarityTier: 4,
    familyId: 'fam_c9_festival_renewal',
    variantId: 'wheatsheaf_festive_hall',
    biomeTags: ['civic_plaza', 'wheat_plains'],
    climateTags: ['golden_autumn', 'temperate'],
    cultureTags: ['kingdom_morningstar', 'burgher_council'],
    sourceEventTags: ['world_event_grand_festival', 'autumn_harvest_convocation'],
    nx: 88, ny: 102, nz: 80,
    stories: 2,
    tags: ['festival', 'town_hall', 'harvest_wheatsheaf', 'civic'],
    lore: '市政厅石柱廊捆扎金黄丰收麦束与彩缎，山墙正中悬丰年木雕徽记，门前台阶两侧摆满南瓜花篮与灯柱。',
    iconMotif: 'wheatsheaf_civic_crest',
    iconPrimaryHex: '#a94f33',
    iconSecondaryHex: '#f4c954',
    sculpt: sculptWheatsheafFestiveHall,
  },
  {
    id: 'c9_blp_pinebough_lantern_waystation',
    name: '松枝暖灯驿站',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'l_wing',
    conditionGrade: 'prosperous_burgher',
    polityId: 'marches_ironthorn',
    blueprintGroup: 'grand_festival_renewal',
    renewalTheme: 'winter_hearth_solstice',
    paletteKey: 'whitebirch_timber',
    rarityTier: 3,
    familyId: 'fam_c9_festival_renewal',
    variantId: 'pinebough_lantern_waystation',
    biomeTags: ['highland_pass', 'pine_frontier'],
    climateTags: ['winter_frost', 'snow_hearth'],
    cultureTags: ['marches_ironthorn', 'courier_post_guild'],
    sourceEventTags: ['world_event_grand_festival', 'winter_solstice_truce'],
    nx: 92, ny: 96, nz: 78,
    stories: 2,
    tags: ['festival', 'waystation', 'winter_pinebough', 'warm_lanterns'],
    lore: '冬节松枝与红果花环覆满驿站木门楣，四面窗台点亮防风琥珀油灯，马厩侧棚备齐热汤铜锅与干草垛。',
    iconMotif: 'pinebough_storm_lantern',
    iconPrimaryHex: '#35753c',
    iconSecondaryHex: '#ffe094',
    sculpt: sculptPineboughLanternWaystation,
  },
  {
    id: 'c9_blp_pennant_guild_exchange',
    name: '万国旗商会楼',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    polityId: 'commonwealth_copperanvil',
    blueprintGroup: 'grand_festival_renewal',
    renewalTheme: 'inter_polity_trade_expo',
    paletteKey: 'festival_gilded',
    rarityTier: 4,
    familyId: 'fam_c9_festival_renewal',
    variantId: 'pennant_guild_exchange',
    biomeTags: ['grand_exchange_square', 'harbor_quay'],
    climateTags: ['temperate', 'four_season'],
    cultureTags: ['commonwealth_copperanvil', 'pan_polity_commerce_league'],
    sourceEventTags: ['world_event_grand_festival', 'charter_trade_concord'],
    nx: 88, ny: 112, nz: 80,
    stories: 3,
    tags: ['festival', 'guild_exchange', 'trade_pennants', 'commerce_hall'],
    lore: '三层石木商会大楼檐口斜挑各邦通商三角彩旗，拱窗外挂金穗绒布垂幔，正门设庆典展台与迎客青铜灯。',
    iconMotif: 'guild_pennant_facade',
    iconPrimaryHex: '#344c68',
    iconSecondaryHex: '#b42f39',
    sculpt: sculptPennantGuildExchange,
  },
];

export const RENEWAL_AND_FESTIVAL_ENTRIES = Object.freeze(
  RENEWAL_AND_FESTIVAL_SPECS.map((spec) => upgradePart2BlueprintEntry(createEstateOrRenewalDescriptor(spec)))
);
