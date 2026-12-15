/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/estateAndBranchBlueprints.js
 * 18 V2 Sculpted (`0.11m`, Baked-AO, zero speckle noise) portable plot_local blueprints:
 * - 6 Pastoral & Estate Manors
 * - 8 Cross-City Commercial Branch Shop Blueprints
 * - 4 Portable Caravan & Expedition Base Camps
 *
 * Strict hygiene:
 * - Zero external IP terms, zero Mithril, zero Unicode emoji, zero spaced middle-dots
 * - All Chinese names strictly 2-6 pure Han chars; all lore strictly 25-60 chars
 * - Zero smooth primitives; 100% stepped micro-voxel greedy meshes
 * - Zero hardcoded world coordinates; 100% plot_local PortableBlueprint documents
 */

import {
  BLUEPRINT_FOUNDATION_VOXELS,
  decodeHex,
  matKeyOfCell,
  sculptRichBlueprintHall,
  stampBlueprintFoundationSkirt,
  stampBlueprintShell4Facade,
  stampBlueprintPitchedRoof,
  stampBlueprintWindowsZ,
  stampBlueprintWindowsX,
  sculptDeepBlueprintWindows,
  sculptArchway,
  stampThinBanner,
  stampLushFoliageCluster,
  stampBlueprintCourtyardRelief,
  createEstateOrRenewalDescriptor,
} from './blueprintVoxelEngine.js';
import { upgradePart1BlueprintEntry } from './mastercraftPart1.js';
import { upgradePart2BlueprintEntry } from './mastercraftPart2.js';

/* ============================================================================
 * A. 6 Pastoral & Estate Manors
 * ========================================================================== */

function sculptVineyardEstateManor(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 6, pz0: 6, px1: 88, pz1: 74,
    x0: 10, z0: 13, x1: 58, z1: 54,
    wallH: 38,
    roofStyle: 'mansard',
    slabs: [bVy + 20],
    wing: { x0: 58, z0: 17, x1: 80, z1: 49, wallH: 27, ridgeAlongZ: true, roofStyle: 'pitched_gable' },
    doorX: 34,
    winFrontX: [17, 51],
    upperWinFrontX: [17, 51],
    winBackX: [18, 50],
    winWestZ: [24, 42],
    winEastZ: [25, 41],
  });

  // South-east mortised oak grapevine pergola with trellised vine clusters & ruby grape bunches
  for (const px of [62, 72, 82]) {
    vol.box(px, bVy + 1, 56, px + 1, bVy + 16, 57, pal.timberDark);
    vol.box(px, bVy + 1, 68, px + 1, bVy + 16, 69, pal.timberDark);
  }
  vol.box(60, bVy + 16, 55, 84, bVy + 17, 57, pal.timberLight);
  vol.box(60, bVy + 16, 68, 84, bVy + 17, 70, pal.timberLight);
  for (let gx = 61; gx <= 83; gx += 4) {
    vol.box(gx, bVy + 17, 55, gx + 1, bVy + 17, 70, pal.timberLight);
  }
  stampLushFoliageCluster(vol, 66, bVy + 19, 62, 5.2, 2.2, 5.5, pal, true);
  stampLushFoliageCluster(vol, 78, bVy + 19, 63, 5.0, 2.2, 5.2, pal, true);

  // Banded oak winepress vat with iron screw spindle on stone cellar pedestal
  vol.box(68, bVy + 1, 59, 75, bVy + 3, 66, pal.plinthTrim);
  vol.box(69, bVy + 4, 60, 74, bVy + 10, 65, pal.crateWood);
  vol.box(69, bVy + 6, 60, 74, bVy + 6, 65, pal.metalIron);
  vol.box(69, bVy + 9, 60, 74, bVy + 9, 65, pal.metalIron);
  vol.box(71, bVy + 11, 62, 72, bVy + 15, 63, pal.metalIron);
  vol.box(69, bVy + 14, 62, 74, bVy + 14, 63, pal.timberDark);

  // 1-voxel-thin vintner manor crest banner on front-east gable mast
  vol.box(58, bVy + 30, 55, 58, bVy + 44, 55, pal.timberDark);
  stampThinBanner(
    vol,
    { x: 58, y: bVy + 43, z: 55 },
    { x: 58, y: bVy + 34, z: 55 },
    { x: 65, y: bVy + 39, z: 55 },
    pal.awningA,
    pal.roofRidge
  );
}

function sculptWhitebirchSpringVilla(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 8, pz0: 8, px1: 78, pz1: 70,
    x0: 14, z0: 17, x1: 70, z1: 56,
    wallH: 38,
    roofStyle: 'hip_and_gable',
    slabs: [bVy + 20],
    doorX: 42,
    winFrontX: [22, 62],
    upperWinFrontX: [22, 42, 62],
    winBackX: [22, 42, 62],
    winWestZ: [28, 45],
    winEastZ: [28, 45],
  });

  // Cantilevered 2F white-birch veranda gallery flanking main arched portico
  for (const vx of [17, 27, 57, 67]) {
    vol.box(vx, bVy + 1, 61, vx + 1, bVy + 20, 62, pal.timberDark);
    vol.box(vx, bVy + 17, 57, vx + 1, bVy + 19, 60, pal.timberLight);
  }
  vol.box(16, bVy + 20, 56, 29, bVy + 21, 62, pal.timberLight);
  vol.box(55, bVy + 20, 56, 68, bVy + 21, 62, pal.timberLight);
  // Carved birch veranda balustrades & flowerboxes
  vol.box(16, bVy + 22, 62, 29, bVy + 25, 62, pal.timberDark);
  vol.box(55, bVy + 22, 62, 68, bVy + 25, 62, pal.timberDark);
  vol.box(18, bVy + 25, 63, 27, bVy + 25, 63, pal.crateWood);
  vol.box(19, bVy + 26, 63, 26, bVy + 26, 63, pal.bloomA);
  vol.box(57, bVy + 25, 63, 66, bVy + 25, 63, pal.crateWood);
  vol.box(58, bVy + 26, 63, 65, bVy + 26, 63, pal.bloomB);

  // 3-tier stepped river-stone mountain spring cascade channel along west terrace
  vol.box(8, bVy + 1, 20, 14, bVy + 9, 30, pal.plinthB);
  vol.box(9, bVy + 8, 21, 13, bVy + 9, 29, pal.waterGlow);
  vol.box(8, bVy + 1, 30, 14, bVy + 6, 42, pal.plinthTrim);
  vol.box(9, bVy + 5, 31, 13, bVy + 6, 41, pal.waterGlow);
  vol.box(8, bVy + 1, 42, 14, bVy + 4, 54, pal.wallQuoin);
  vol.box(9, bVy + 3, 43, 13, bVy + 4, 53, pal.waterGlow);
}

function sculptHighlandHearthManor(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  const roofTop = sculptRichBlueprintHall(vol, pal, {
    px0: 8, pz0: 8, px1: 80, pz1: 70,
    x0: 15, z0: 16, x1: 71, z1: 57,
    wallH: 40,
    wainscotH: 12,
    pitchRatio: 0.78,
    slabs: [bVy + 21],
    doorX: 43,
    winFrontX: [24, 62],
    upperWinFrontX: [24, 43, 62],
    winBackX: [24, 43, 62],
    winWestZ: [27, 46],
    winEastZ: [24, 48],
  });

  // Grand twin-flue highland granite & kiln-brick exterior hearth chimney buttress on east gable
  vol.box(71, bVy + 1, 30, 77, bVy + 22, 43, pal.wallQuoin);
  vol.box(71, bVy + 23, 32, 76, roofTop + 5, 41, pal.chimneyBrick);
  vol.box(70, roofTop + 5, 31, 77, roofTop + 6, 42, pal.plinthTrim);
  vol.box(72, roofTop + 6, 33, 74, roofTop + 6, 35, pal.hearthGlow);
  vol.box(72, roofTop + 6, 38, 74, roofTop + 6, 40, pal.hearthGlow);

  // Snow-shielded timber firewood lean-to shed stacked with split birch/pine cordwood on west flank
  vol.box(9, bVy + 1, 24, 15, bVy + 13, 45, pal.timberDark);
  vol.box(10, bVy + 1, 26, 14, bVy + 10, 43, pal.crateWood);
  for (let s = 0; s <= 4; s += 1) {
    vol.box(8 + s, bVy + 13 + s, 22, 15, bVy + 13 + s, 47, s % 2 === 0 ? pal.roofMain : pal.roofAlt);
  }

  // Frontier warden iron storm-lantern & 1-voxel-thin crest pennant
  vol.box(15, bVy + 32, 58, 15, bVy + 45, 58, pal.metalIron);
  stampThinBanner(
    vol,
    { x: 15, y: bVy + 44, z: 58 },
    { x: 15, y: bVy + 35, z: 58 },
    { x: 22, y: bVy + 40, z: 58 },
    pal.awningA,
    pal.roofRidge
  );
}

function sculptBaycliffBelvedereVilla(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 8, pz0: 8, px1: 80, pz1: 74,
    x0: 13, z0: 15, x1: 63, z1: 55,
    wallH: 38,
    roofStyle: 'hip_and_gable',
    slabs: [bVy + 20],
    doorX: 38,
    winFrontX: [21, 55],
    upperWinFrontX: [21, 38, 55],
    winBackX: [21, 38, 55],
    winWestZ: [26, 44],
    winEastZ: [22, 48],
  });

  // Limestone coastal arcade plinth & 3-sided open belvedere sea-viewing pavilion on east cliffside
  vol.box(63, bVy + 1, 23, 77, bVy + 8, 49, pal.wallQuoin);
  vol.carveBox(67, bVy + 1, 28, 77, bVy + 6, 34);
  vol.carveBox(67, bVy + 1, 38, 77, bVy + 6, 44);
  vol.box(64, bVy + 8, 24, 76, bVy + 8, 48, pal.cobbleA);

  for (const [px, pz] of [[65, 25], [75, 25], [75, 36], [65, 47], [75, 47]]) {
    vol.box(px, bVy + 9, pz, px + 1, bVy + 25, pz + 1, pal.timberLight);
  }
  vol.box(63, bVy + 9, 25, 76, bVy + 12, 25, pal.terracottaTrim);
  vol.box(76, bVy + 9, 25, 76, bVy + 12, 47, pal.terracottaTrim);
  vol.box(63, bVy + 9, 47, 76, bVy + 12, 47, pal.terracottaTrim);

  stampBlueprintPitchedRoof(vol, 63, 25, 76, 47, bVy + 26, pal, {
    roofStyle: 'turret_spire',
    overhang: 2,
    spireSlope: 0.95,
    chimney: false,
  });

  // Harbor admiral pennant flying above belvedere cornice
  vol.box(76, bVy + 24, 36, 76, bVy + 34, 36, pal.metalIron);
  stampThinBanner(
    vol,
    { x: 76, y: bVy + 33, z: 36 },
    { x: 76, y: bVy + 27, z: 36 },
    { x: 76, y: bVy + 30, z: 43 },
    pal.awningA,
    pal.awningB
  );
}

function sculptWindmillGranaryEstate(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 6, pz0: 6, px1: 88, pz1: 72,
    x0: 10, z0: 17, x1: 52, z1: 53,
    wallH: 33,
    slabs: [bVy + 18],
    doorX: 31,
    winFrontX: [17, 45],
    winBackX: [17, 31, 45],
    winWestZ: [27, 43],
    winEastZ: [27, 43],
  });

  // Covered elevated timber grain-conveyor skybridge linking granary to stone windmill tower
  vol.box(52, bVy + 14, 30, 61, bVy + 23, 40, pal.timberLight);
  vol.box(52, bVy + 24, 29, 61, bVy + 25, 41, pal.roofAlt);
  vol.box(55, bVy + 1, 31, 57, bVy + 13, 33, pal.timberDark);
  vol.box(55, bVy + 1, 37, 57, bVy + 13, 39, pal.timberDark);

  // Chamfered/stepped masonry windmill tower topped with conical slate turret spire
  stampBlueprintShell4Facade(vol, 61, bVy, 20, 83, bVy + 48, 44, pal, {
    wallThick: 3,
    wainscotH: 14,
    useHalfTimber: false,
    floorSlabVys: [bVy + 18, bVy + 34],
  });
  sculptDeepBlueprintWindows(vol, 'x', 83, [32], bVy + 22, bVy + 29, pal, 1, {
    withAwning: false,
    withFlowerbox: false,
    width: 5,
  });
  stampBlueprintPitchedRoof(vol, 61, 20, 83, 44, bVy + 49, pal, {
    roofStyle: 'turret_spire',
    overhang: 2,
    spireSlope: 1.15,
    chimney: false,
  });

  // Horizontal oak rotor axle & 4 crisp 1-voxel-thin canvas lattice sails facing +Z
  const axX = 72;
  const axY = bVy + 42;
  const sailZ = 50;
  vol.box(axX - 1, axY - 1, 44, axX + 1, axY + 1, sailZ, pal.timberDark);
  vol.box(axX, axY, sailZ + 1, axX, axY, sailZ + 1, pal.metalBronze);

  // 4 oak sail spars + 1-voxel-thin canvas membranes (lying in z = sailZ plane, 100% 6-connected!)
  vol.box(axX, axY - 16, sailZ, axX, axY + 16, sailZ, pal.timberDark);
  vol.box(axX - 16, axY, sailZ, axX + 16, axY, sailZ, pal.timberDark);

  stampThinBanner(vol, { x: axX + 1, y: axY + 3, z: sailZ }, { x: axX + 1, y: axY + 15, z: sailZ }, { x: axX + 6, y: axY + 14, z: sailZ }, pal.awningB, pal.timberLight);
  stampThinBanner(vol, { x: axX - 1, y: axY - 3, z: sailZ }, { x: axX - 1, y: axY - 15, z: sailZ }, { x: axX - 6, y: axY - 14, z: sailZ }, pal.awningB, pal.timberLight);
  stampThinBanner(vol, { x: axX + 3, y: axY - 1, z: sailZ }, { x: axX + 15, y: axY - 1, z: sailZ }, { x: axX + 14, y: axY - 6, z: sailZ }, pal.awningA, pal.awningB);
  stampThinBanner(vol, { x: axX - 3, y: axY + 1, z: sailZ }, { x: axX - 15, y: axY + 1, z: sailZ }, { x: axX - 14, y: axY + 6, z: sailZ }, pal.awningA, pal.awningB);

  // Granary unloading hoist jib & grain sacks on cobble apron
  vol.box(22, bVy + 28, 53, 23, bVy + 29, 58, pal.timberDark);
  vol.box(64, bVy + 1, 48, 70, bVy + 4, 53, pal.crateWood);
}

function sculptFountainAtriumCourtyard(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  stampBlueprintFoundationSkirt(vol, 6, 6, 86, 76, pal);

  // North 2-story noble patrician main residence with Mansard slate roof
  stampBlueprintShell4Facade(vol, 12, bVy, 11, 80, bVy + 38, 34, pal, {
    wallThick: 3,
    slabs: [bVy + 20],
  });
  stampBlueprintPitchedRoof(vol, 12, 11, 80, 34, bVy + 39, pal, {
    roofStyle: 'mansard',
    dormers: true,
    chimney: true,
    chimneyX: 17,
    chimneyZ: 16,
  });

  // West & east cloister arcade wings enclosing central fountain courtyard
  stampBlueprintShell4Facade(vol, 12, bVy, 34, 27, bVy + 27, 65, pal, { wallThick: 3, slabs: [bVy + 16] });
  stampBlueprintPitchedRoof(vol, 12, 34, 27, 65, bVy + 28, pal, { ridgeAlongZ: true, dormers: false, chimney: false });

  stampBlueprintShell4Facade(vol, 65, bVy, 34, 80, bVy + 27, 65, pal, { wallThick: 3, slabs: [bVy + 16] });
  stampBlueprintPitchedRoof(vol, 65, 34, 80, 65, bVy + 28, pal, { ridgeAlongZ: true, dormers: false, chimney: false });

  // South arched gatehouse screen wall + inner hall portal
  stampBlueprintShell4Facade(vol, 27, bVy, 58, 65, bVy + 29, 65, pal, { wallThick: 3, useHalfTimber: false });
  stampBlueprintPitchedRoof(vol, 27, 58, 65, 65, bVy + 30, pal, { dormers: false, chimney: false, overhang: 2 });

  sculptArchway(vol, '+z', 65, 3, 46, bVy, pal, { halfSpan: 9, clearH: 27, throughPassage: true });
  sculptArchway(vol, '+z', 34, 3, 46, bVy, pal, { halfSpan: 9, clearH: 27, withSignboard: false });

  // 2F overhanging wooden gallery balustrades with flowerboxes overlooking courtyard
  vol.box(28, bVy + 20, 35, 64, bVy + 20, 37, pal.timberLight);
  vol.box(28, bVy + 21, 37, 64, bVy + 23, 37, pal.timberDark);
  vol.box(32, bVy + 23, 38, 40, bVy + 23, 38, pal.crateWood);
  vol.box(33, bVy + 24, 38, 39, bVy + 24, 38, pal.bloomA);
  vol.box(52, bVy + 23, 38, 60, bVy + 23, 38, pal.crateWood);
  vol.box(53, bVy + 24, 38, 59, bVy + 24, 38, pal.bloomB);

  // Central 3-tier octagonal stepped ashlar fountain basin & veinsilver water-jet finial in open atrium
  vol.box(39, bVy + 1, 41, 53, bVy + 4, 53, pal.plinthTrim);
  vol.box(41, bVy + 3, 43, 51, bVy + 4, 51, pal.waterGlow);
  vol.box(44, bVy + 4, 46, 48, bVy + 9, 48, pal.wallQuoin);
  vol.box(43, bVy + 9, 45, 49, bVy + 10, 49, pal.plinthTrim);
  vol.box(44, bVy + 10, 46, 48, bVy + 10, 48, pal.waterGlow);
  vol.box(46, bVy + 11, 47, 46, bVy + 14, 47, pal.metalBronze);
  vol.set(46, bVy + 15, 47, pal.veinsilverLamp);

  stampBlueprintWindowsZ(vol, 11, [24, 68], bVy + 9, bVy + 17, pal, -1, false);
  sculptDeepBlueprintWindows(vol, 'z', 34, [21, 71], bVy + 25, bVy + 32, pal, 1, { withAwning: true, withFlowerbox: true, width: 6 });
  stampBlueprintWindowsX(vol, 12, [38], bVy + 9, bVy + 17, pal, -1, false);
  stampBlueprintWindowsX(vol, 80, [38], bVy + 9, bVy + 17, pal, 1, false);
  stampBlueprintCourtyardRelief(vol, 6, 6, 86, 76, pal, 46);
}

/* ============================================================================
 * B. 8 Cross-City Commercial Branch Shop Blueprints
 * ========================================================================== */

function sculptSeaviewTavernBranch(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 8, pz0: 8, px1: 78, pz1: 70,
    x0: 12, z0: 15, x1: 58, z1: 54,
    wallH: 36,
    roofStyle: 'hip_and_gable',
    slabs: [bVy + 19],
    doorX: 35,
    winFrontX: [19, 51],
    upperWinFrontX: [19, 35, 51],
    winBackX: [20, 35, 50],
    winWestZ: [26, 44],
    winEastZ: [26, 44],
  });

  // East seaside timber terrace deck on deep stone piers with striped canvas sun-canopy & oak barrel bar
  vol.box(58, 0, 19, 75, bVy + 3, 54, pal.plinthB);
  vol.box(58, bVy + 4, 19, 75, bVy + 5, 54, pal.timberLight);
  vol.box(59, bVy + 6, 54, 75, bVy + 8, 54, pal.timberDark);
  vol.box(75, bVy + 6, 19, 75, bVy + 8, 54, pal.timberDark);

  for (const pz of [20, 31, 42, 53]) {
    vol.box(74, bVy + 6, pz, 75, bVy + 22, pz + 1, pal.timberDark);
  }
  for (let z = 19; z <= 54; z += 1) {
    const stripe = Math.floor((z - 19) / 3) % 2 === 0 ? pal.awningA : pal.awningB;
    vol.box(58, bVy + 23, z, 66, bVy + 23, z, stripe);
    vol.box(66, bVy + 22, z, 75, bVy + 22, z, stripe);
  }

  // Outdoor oak ale-barrel bar counter & tapped casks
  vol.box(62, bVy + 6, 26, 67, bVy + 11, 31, pal.crateWood);
  vol.box(62, bVy + 8, 26, 67, bVy + 8, 31, pal.metalIron);
  vol.box(62, bVy + 6, 40, 67, bVy + 11, 45, pal.crateWood);
  vol.box(62, bVy + 8, 40, 67, bVy + 8, 45, pal.metalIron);
  vol.box(61, bVy + 12, 25, 68, bVy + 12, 46, pal.timberDark);
}

function sculptWaterwheelSmithyBranch(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 8, pz0: 8, px1: 80, pz1: 70,
    x0: 20, z0: 15, x1: 70, z1: 54,
    wallH: 33,
    wainscotH: 11,
    doorX: 45,
    winFrontX: [28, 62],
    winBackX: [28, 45, 62],
    winWestZ: [26, 44],
    winEastZ: [26, 44],
  });

  // West elevated cut-stone millrace flume & multi-spoke stepped timber waterwheel
  vol.box(8, bVy + 1, 16, 17, bVy + 18, 50, pal.plinthB);
  vol.box(10, bVy + 17, 18, 14, bVy + 18, 48, pal.waterGlow);

  // Heavy iron & oak drive shaft piercing west smithy wall + round voxel paddle wheel
  const wx = 16;
  const wy = bVy + 13;
  const wz = 34;
  vol.box(14, wy - 1, wz - 1, 21, wy + 1, wz + 1, pal.metalIron);
  for (let dy = -9; dy <= 9; dy += 1) {
    for (let dz = -9; dz <= 9; dz += 1) {
      const r = Math.sqrt(dy * dy + dz * dz);
      if (r >= 6.8 && r <= 9.2) {
        vol.box(wx - 1, wy + dy, wz + dz, wx + 1, wy + dy, wz + dz, (dy + dz) % 2 === 0 ? pal.timberLight : pal.crateWood);
      } else if (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1) {
        if (r < 7.0) {
          vol.set(wx, wy + dy, wz + dz, pal.timberDark);
        }
      }
    }
  }

  // Semi-open east forge alcove, anvil-on-oak-stump & stone quench trough
  vol.box(70, bVy + 1, 28, 77, bVy + 12, 42, pal.chimneyBrick);
  vol.box(72, bVy + 6, 31, 75, bVy + 8, 39, pal.hearthGlow);
  vol.box(64, bVy + 1, 57, 72, bVy + 5, 62, pal.plinthTrim);
  vol.box(65, bVy + 4, 58, 71, bVy + 5, 61, pal.waterGlow);
  vol.box(58, bVy + 1, 58, 61, bVy + 4, 61, pal.timberDark);
  vol.box(57, bVy + 5, 58, 62, bVy + 6, 61, pal.metalIron);
}

function sculptGlasshouseTeaParlor(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 8, pz0: 8, px1: 78, pz1: 70,
    x0: 12, z0: 15, x1: 51, z1: 54,
    wallH: 34,
    doorX: 31,
    winFrontX: [18, 45],
    winBackX: [18, 31, 45],
    winWestZ: [26, 44],
    winEastZ: [26, 44],
  });

  // East wrought-iron & faceted teal-glass conservatory wing with camellia tea flowerbeds
  vol.box(51, bVy + 1, 18, 74, bVy + 8, 52, pal.wallPrimary);
  vol.box(51, bVy + 8, 18, 74, bVy + 8, 52, pal.terracottaTrim);

  // Glass conservatory vertical glazing walls & wrought-iron mullion ribs
  vol.box(73, bVy + 9, 19, 73, bVy + 24, 51, pal.roofAlt);
  vol.box(52, bVy + 9, 19, 73, bVy + 24, 19, pal.roofAlt);
  vol.box(52, bVy + 9, 51, 73, bVy + 24, 51, pal.roofAlt);

  for (let z = 19; z <= 51; z += 6) {
    vol.box(73, bVy + 9, z, 74, bVy + 25, z, pal.metalIron);
  }
  for (let x = 53; x <= 73; x += 6) {
    vol.box(x, bVy + 9, 19, x, bVy + 25, 19, pal.metalIron);
    vol.box(x, bVy + 9, 51, x, bVy + 25, 51, pal.metalIron);
  }

  // Stepped barrel-vaulted glass conservatory roof with iron ribs & bronze ridge sky-vent
  for (let s = 0; s <= 7; s += 1) {
    const vy = bVy + 25 + s;
    const col = s % 2 === 0 ? pal.roofMain : pal.roofAlt;
    vol.box(51, vy, 19 + s, 73 - Math.floor(s / 2), vy, 51 - s, col);
    for (let z = 19 + s; z <= 51 - s; z += 6) {
      vol.set(73 - Math.floor(s / 2), vy, z, pal.metalIron);
    }
  }
  vol.box(52, bVy + 33, 34, 69, bVy + 34, 36, pal.roofRidge);

  // Interior tiered camellia tea beds visible above brick knee-wall
  vol.box(55, bVy + 2, 22, 70, bVy + 9, 48, pal.foliageA);
  stampLushFoliageCluster(vol, 62, bVy + 11, 29, 4.5, 2.5, 4.0, pal, true);
  stampLushFoliageCluster(vol, 62, bVy + 11, 41, 4.5, 2.5, 4.0, pal, true);
}

function sculptHuntgearTanneryBranch(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 8, pz0: 8, px1: 76, pz1: 70,
    x0: 13, z0: 15, x1: 65, z1: 54,
    wallH: 36,
    slabs: [bVy + 19],
    doorX: 39,
    winFrontX: [21, 57],
    winBackX: [21, 39, 57],
    winWestZ: [26, 44],
    winEastZ: [26, 44],
  });

  // Open-slatted 2F ventilated leather-curing loft along front & side gables
  for (let x = 18; x <= 60; x += 3) {
    vol.box(x, bVy + 27, 54, x + 1, bVy + 32, 55, pal.timberDark);
    vol.box(x, bVy + 28, 53, x, bVy + 31, 53, pal.crateWood);
  }

  // Timber front porch birch bow-rack & courtyard A-frame hide-stretching frame with 1-voxel-thin stretched pelt
  vol.box(14, bVy + 1, 58, 25, bVy + 13, 58, pal.timberDark);
  vol.box(14, bVy + 1, 58, 15, bVy + 3, 60, pal.timberLight);
  vol.box(24, bVy + 1, 58, 25, bVy + 3, 60, pal.timberLight);
  stampThinBanner(
    vol,
    { x: 15, y: bVy + 3, z: 58 },
    { x: 15, y: bVy + 12, z: 58 },
    { x: 24, y: bVy + 8, z: 58 },
    pal.awningB,
    pal.crateWood
  );
  stampThinBanner(
    vol,
    { x: 24, y: bVy + 12, z: 58 },
    { x: 24, y: bVy + 3, z: 58 },
    { x: 15, y: bVy + 8, z: 58 },
    pal.awningB,
    pal.crateWood
  );
}

function sculptCornerHorologyBranch(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 8, pz0: 8, px1: 76, pz1: 70,
    x0: 12, z0: 15, x1: 58, z1: 54,
    wallH: 36,
    roofStyle: 'mansard',
    slabs: [bVy + 19],
    doorX: 33,
    winFrontX: [19],
    upperWinFrontX: [19, 33],
    winBackX: [20, 35, 50],
    winWestZ: [26, 44],
    winEastZ: [26],
  });

  // Tall corner clock turret rising at front-east crossroads corner (x: 48..66, z: 42..60)
  stampBlueprintShell4Facade(vol, 48, bVy, 42, 66, bVy + 54, 60, pal, {
    wallThick: 3,
    wainscotH: 10,
    useHalfTimber: false,
    floorSlabVys: [bVy + 19, bVy + 36],
  });
  stampBlueprintPitchedRoof(vol, 48, 42, 66, 60, bVy + 55, pal, {
    roofStyle: 'turret_spire',
    overhang: 2,
    spireSlope: 1.4,
    chimney: false,
  });

  // Ground-floor horology showcase bay windows displaying brass pendulum mechanisms
  sculptDeepBlueprintWindows(vol, 'z', 60, [57], bVy + 8, bVy + 17, pal, 1, { withAwning: true, withFlowerbox: false, width: 7 });
  sculptDeepBlueprintWindows(vol, 'x', 66, [51], bVy + 8, bVy + 17, pal, 1, { withAwning: true, withFlowerbox: false, width: 7 });

  // Stepped circular ivory-and-brass clock dials with hour/minute hands on +Z and +X turret faces
  for (let du = -4; du <= 4; du += 1) {
    for (let dy = -4; dy <= 4; dy += 1) {
      const r2 = du * du + dy * dy;
      if (r2 <= 18) {
        const isRim = r2 >= 11;
        vol.set(57 + du, bVy + 45 + dy, 61, isRim ? pal.metalBronze : pal.awningB);
        vol.set(67, bVy + 45 + dy, 51 + du, isRim ? pal.metalBronze : pal.awningB);
      }
    }
  }
  // Brass clock hands (10:15 reading)
  vol.box(57, bVy + 45, 62, 57, bVy + 48, 62, pal.metalIron);
  vol.box(57, bVy + 45, 62, 60, bVy + 45, 62, pal.metalIron);
  vol.box(68, bVy + 45, 51, 68, bVy + 48, 51, pal.metalIron);
  vol.box(68, bVy + 45, 51, 68, bVy + 45, 54, pal.metalIron);

  // Bent-arm brass street chronometer lamp anchored face-to-face at turret corner
  vol.box(66, bVy + 22, 60, 68, bVy + 22, 60, pal.metalBronze);
  vol.box(68, bVy + 19, 60, 68, bVy + 21, 60, pal.windowGlow);
}

function sculptSilkDyehouseBranch(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 8, pz0: 8, px1: 80, pz1: 70,
    x0: 12, z0: 16, x1: 58, z1: 54,
    wallH: 36,
    roofStyle: 'hip_and_gable',
    slabs: [bVy + 19],
    doorX: 35,
    winFrontX: [19, 51],
    upperWinFrontX: [19, 35, 51],
    winBackX: [19, 35, 51],
    winWestZ: [26, 44],
    winEastZ: [26, 44],
  });

  // East stone dye courtyard with madder-crimson & deep-indigo stone dye vats
  vol.box(61, bVy + 1, 22, 73, bVy + 6, 33, pal.plinthTrim);
  vol.box(63, bVy + 5, 24, 71, bVy + 6, 31, pal.bloomA);
  vol.box(61, bVy + 1, 39, 73, bVy + 6, 50, pal.plinthTrim);
  vol.box(63, bVy + 5, 41, 71, bVy + 6, 48, pal.roofMain);

  // 2F projecting timber drying beams draping 1-voxel-thin dyed silk bolts (`sculptThinMembrane`)
  for (const z of [27, 36, 45]) {
    vol.box(58, bVy + 28, z, 75, bVy + 29, z, pal.timberDark);
    const mainSilk = z === 27 ? pal.awningA : z === 36 ? pal.bloomB : pal.roofAlt;
    const edgeSilk = pal.awningB;
    stampThinBanner(
      vol,
      { x: 61, y: bVy + 27, z },
      { x: 73, y: bVy + 27, z },
      { x: 67, y: bVy + 14, z },
      mainSilk,
      edgeSilk
    );
  }
}

function sculptBrickovenBakeryBranch(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  const roofTop = sculptRichBlueprintHall(vol, pal, {
    px0: 8, pz0: 8, px1: 76, pz1: 70,
    x0: 15, z0: 15, x1: 64, z1: 54,
    wallH: 35,
    slabs: [bVy + 18],
    doorX: 39,
    winFrontX: [22, 56],
    upperWinFrontX: [22, 39, 56],
    winBackX: [22, 39, 56],
    winWestZ: [24, 45],
    winEastZ: [26, 44],
  });

  // Heavy vaulted red-brick exterior bake-oven chamber & tall stepped square smoke flue on west flank
  vol.box(8, bVy + 1, 26, 15, bVy + 18, 43, pal.chimneyBrick);
  vol.box(9, bVy + 19, 28, 15, bVy + 21, 41, pal.terracottaTrim);
  vol.box(9, bVy + 22, 31, 14, roofTop + 5, 38, pal.chimneyBrick);
  vol.box(8, roofTop + 5, 30, 15, roofTop + 6, 39, pal.plinthTrim);
  vol.box(10, roofTop + 6, 33, 13, roofTop + 6, 36, pal.hearthGlow);
  // Glowing iron oven door on south face of brick oven
  vol.box(10, bVy + 5, 43, 13, bVy + 10, 44, pal.metalIron);
  vol.box(11, bVy + 6, 44, 12, bVy + 8, 44, pal.hearthGlow);

  // Street-side fold-down oak bread showcase counter displaying warm golden loaves
  vol.box(17, bVy + 1, 55, 27, bVy + 6, 59, pal.crateWood);
  vol.box(16, bVy + 7, 55, 28, bVy + 7, 60, pal.timberLight);
  for (const lx of [18, 21, 24, 26]) {
    vol.box(lx, bVy + 8, 57, lx + 1, bVy + 9, 58, pal.bloomB);
  }
}

function sculptAntiquarianTomeBranch(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 8, pz0: 8, px1: 76, pz1: 70,
    x0: 13, z0: 16, x1: 65, z1: 54,
    wallH: 40,
    roofStyle: 'mansard',
    slabs: [bVy + 20],
    doorX: 39,
    winFrontX: [21, 57],
    upperWinFrontX: [21, 57],
    winBackX: [21, 57],
    winWestZ: [27, 43],
    winEastZ: [27, 43],
  });

  // Cantilevered 2F carved walnut oriel reading bay windows on BOTH front (+Z) & rear (-Z) facades
  for (const [zWall, dir] of [[54, 1], [16, -1]]) {
    const z1 = zWall + dir;
    const z4 = zWall + dir * 4;
    const za = Math.min(z1, z4);
    const zb = Math.max(z1, z4);
    vol.box(33, bVy + 19, za, 45, bVy + 21, zb, pal.timberDark);
    vol.box(34, bVy + 22, za, 44, bVy + 33, zb, pal.timberLight);
    vol.box(36, bVy + 24, z4, 42, bVy + 31, z4, pal.windowGlow);
    vol.box(39, bVy + 24, z4, 39, bVy + 31, z4, pal.windowFrame);
    vol.box(36, bVy + 27, z4, 42, bVy + 27, z4, pal.windowFrame);
    vol.box(32, bVy + 34, za - 1, 46, bVy + 35, zb + 1, pal.roofMain);
    vol.box(34, bVy + 36, za, 44, bVy + 36, zb, pal.roofRidge);
  }
}

/* ============================================================================
 * C. 4 Portable Caravan & Expedition Base Camps
 * ========================================================================== */

function stampCoveredCaravanWagon(vol, x0, z0, x1, z1, alongZ, pal, tiltPrimary, tiltStripe) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  // 4 spoked stepped wooden wheels anchored directly on courtyard cobble deck
  if (alongZ) {
    for (const wz of [z0 + 3, z1 - 3]) {
      for (let dy = 1; dy <= 7; dy += 1) {
        for (let dz = -3; dz <= 3; dz += 1) {
          const r2 = (dy - 4) * (dy - 4) + dz * dz;
          if (r2 <= 10) {
            const col = r2 <= 1 ? pal.metalIron : pal.timberDark;
            vol.set(x0, bVy + dy, wz + dz, col);
            vol.set(x1, bVy + dy, wz + dz, col);
          }
        }
      }
      vol.box(x0, bVy + 4, wz, x1, bVy + 4, wz, pal.metalIron);
    }
    // Wagon oak cargo bed & curved ribbed canvas tilt
    vol.box(x0 + 1, bVy + 5, z0, x1 - 1, bVy + 9, z1, pal.crateWood);
    vol.box(x0 + 1, bVy + 9, z0, x1 - 1, bVy + 9, z1, pal.timberDark);
    const cx = (x0 + x1) * 0.5;
    const rx = (x1 - x0) * 0.5 - 0.5;
    for (let z = z0; z <= z1; z += 1) {
      const col = Math.floor((z - z0) / 3) % 2 === 0 ? tiltPrimary : tiltStripe;
      for (let dy = 0; dy <= 9; dy += 1) {
        for (let x = x0 + 1; x <= x1 - 1; x += 1) {
          const nx = (x - cx) / Math.max(1, rx);
          const ny = dy / 8.5;
          const d = nx * nx + ny * ny;
          if (d <= 1.02) {
            vol.set(x, bVy + 10 + dy, z, col);
          }
        }
      }
    }
  } else {
    for (const wx of [x0 + 3, x1 - 3]) {
      for (let dy = 1; dy <= 7; dy += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const r2 = (dy - 4) * (dy - 4) + dx * dx;
          if (r2 <= 10) {
            const col = r2 <= 1 ? pal.metalIron : pal.timberDark;
            vol.set(wx + dx, bVy + dy, z0, col);
            vol.set(wx + dx, bVy + dy, z1, col);
          }
        }
      }
      vol.box(wx, bVy + 4, z0, wx, bVy + 4, z1, pal.metalIron);
    }
    vol.box(x0, bVy + 5, z0 + 1, x1, bVy + 9, z1 - 1, pal.crateWood);
    vol.box(x0, bVy + 9, z0 + 1, x1, bVy + 9, z1 - 1, pal.timberDark);
    const cz = (z0 + z1) * 0.5;
    const rz = (z1 - z0) * 0.5 - 0.5;
    for (let x = x0; x <= x1; x += 1) {
      const col = Math.floor((x - x0) / 3) % 2 === 0 ? tiltPrimary : tiltStripe;
      for (let dy = 0; dy <= 9; dy += 1) {
        for (let z = z0 + 1; z <= z1 - 1; z += 1) {
          const nz = (z - cz) / Math.max(1, rz);
          const ny = dy / 8.5;
          const d = nz * nz + ny * ny;
          if (d <= 1.02) {
            vol.set(x, bVy + 10 + dy, z, col);
          }
        }
      }
    }
  }
}

function sculptTwinWagonCaravanCamp(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  stampBlueprintFoundationSkirt(vol, 6, 6, 80, 72, pal);

  // Central covered caravan dispatch lodge with 2.0m x 3.0m arched portal
  stampBlueprintShell4Facade(vol, 16, bVy, 12, 54, bVy + 32, 42, pal, { wallThick: 3 });
  stampBlueprintPitchedRoof(vol, 16, 12, 54, 42, bVy + 33, pal, { pitchRatio: 0.68, dormers: true });
  sculptArchway(vol, '+z', 42, 3, 35, bVy, pal, { halfSpan: 9, clearH: 27 });
  stampBlueprintWindowsZ(vol, 12, [24, 46], bVy + 9, bVy + 17, pal, -1, true);
  stampBlueprintWindowsX(vol, 16, [27], bVy + 9, bVy + 17, pal, -1, true);

  // Two spoked-wheel covered caravan wagons placed at right angles enclosing wind-sheltered camp yard
  stampCoveredCaravanWagon(vol, 59, 22, 75, 52, true, pal, pal.awningB, pal.awningA);
  stampCoveredCaravanWagon(vol, 10, 48, 34, 64, false, pal, pal.awningA, pal.awningB);

  // Central stone campfire ring with blazing embers & wrought-iron tripod kettle
  vol.box(44, bVy + 1, 51, 53, bVy + 3, 60, pal.plinthTrim);
  vol.box(46, bVy + 3, 53, 51, bVy + 4, 58, pal.hearthGlow);
  vol.box(45, bVy + 4, 55, 45, bVy + 11, 56, pal.metalIron);
  vol.box(52, bVy + 4, 55, 52, bVy + 11, 56, pal.metalIron);
  vol.box(45, bVy + 11, 55, 52, bVy + 11, 56, pal.metalIron);
  vol.box(48, bVy + 10, 55, 49, bVy + 10, 56, pal.metalIron);
  vol.box(47, bVy + 6, 54, 50, bVy + 9, 57, pal.metalIron);

  // Wayfinder signpost & trade banner
  vol.box(74, bVy + 1, 60, 75, bVy + 22, 61, pal.timberDark);
  vol.box(69, bVy + 18, 60, 74, bVy + 20, 61, pal.crateWood);
  stampThinBanner(
    vol,
    { x: 75, y: bVy + 21, z: 61 },
    { x: 75, y: bVy + 14, z: 61 },
    { x: 79, y: bVy + 18, z: 61 },
    pal.awningA,
    pal.roofRidge
  );
  stampBlueprintCourtyardRelief(vol, 6, 6, 80, 72, pal, 35);
}

function sculptSteppeFeltTradeCamp(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  stampBlueprintFoundationSkirt(vol, 6, 6, 80, 72, pal);

  // Grand solid-core octagonal wool-felt & lattice-wood steppe trade yurt pavilion
  const cx = 38;
  const cz = 36;
  const radius = 21;
  const diagCap = 30;
  const wallH = 29;

  for (let y = 1; y <= wallH; y += 1) {
    let c = pal.wallPlaster;
    if (y <= 4) c = pal.wallSecondary;
    else if (y === 5) c = pal.rainStain;
    else if (y >= wallH - 2 || (y >= 14 && y <= 15)) c = pal.awningA;
    else if (y === wallH - 3 || y === 13) c = pal.roofRidge;
    for (let z = cz - radius; z <= cz + radius; z += 1) {
      const adz = Math.abs(z - cz);
      for (let x = cx - radius; x <= cx + radius; x += 1) {
        const adx = Math.abs(x - cx);
        if (adx <= radius && adz <= radius && (Math.floor(adx / 3) + Math.floor(adz / 3)) <= 10) {
          vol.set(x, bVy + y, z, c);
        }
      }
    }
  }

  // Conical octagonal felt dome with woven crimson/slate/gold bands & cardinal timber ribs
  const domeRise = 17;
  for (let s = 0; s <= domeRise; s += 1) {
    const rAt = Math.max(4, Math.round((radius + 1) * (1 - s / (domeRise + 2))));
    const dAt = Math.round(rAt * 1.42);
    const vy = bVy + wallH + 1 + s;
    for (let z = cz - rAt; z <= cz + rAt; z += 1) {
      const adz = Math.abs(z - cz);
      for (let x = cx - rAt; x <= cx + rAt; x += 1) {
        const adx = Math.abs(x - cx);
        if (adx <= rAt && adz <= rAt && (Math.floor(adx / 3) + Math.floor(adz / 3)) <= Math.floor(dAt / 3)) {
          let c = Math.floor(s / 4) % 2 === 0 ? pal.wallPlaster : pal.awningB;
          if (s === 0) c = pal.roofWeather;
          else if (s === 1 || s === 8) c = pal.awningA;
          else if (s === 12) c = pal.roofMain;
          else if (s === 13) c = pal.roofAlt;
          else if ((adx <= 1 || adz <= 1) && (adx === rAt || adz === rAt)) c = pal.timberLight;
          vol.set(x, vy, z, c);
        }
      }
    }
  }
  // Gilded wooden sky-vent crown ring & hearth smoke brazier flue at apex
  vol.box(cx - 4, bVy + wallH + domeRise + 2, cz - 4, cx + 4, bVy + wallH + domeRise + 3, cz + 4, pal.roofRidge);
  vol.box(cx - 2, bVy + wallH + domeRise + 3, cz - 2, cx + 2, bVy + wallH + domeRise + 3, cz + 2, pal.hearthGlow);

  // Projecting carved wooden portal vestibule, 2.0m x 3.0m arched doorway & flanked lattice windows
  vol.box(cx - 13, bVy + 1, cz + radius - 4, cx + 13, bVy + 33, cz + radius + 1, pal.wallPrimary);
  sculptArchway(vol, '+z', cz + radius + 1, 4, cx, bVy, pal, { halfSpan: 9, clearH: 27 });
  stampBlueprintWindowsX(vol, cx - radius, [cz], bVy + 9, bVy + 16, pal, -1, true);
  stampBlueprintWindowsX(vol, cx + radius, [cz], bVy + 9, bVy + 16, pal, 1, true);
  vol.box(12, bVy + 1, 56, 17, bVy + 4, 60, pal.chimneyBrick);

  // East pelt barter display table, horse-hitching rail & steppe trade pennant mast
  vol.box(63, bVy + 1, 20, 75, bVy + 6, 35, pal.crateWood);
  vol.box(64, bVy + 7, 22, 74, bVy + 8, 33, pal.awningB);
  vol.box(66, bVy + 8, 24, 72, bVy + 8, 31, pal.awningA);

  vol.box(65, bVy + 1, 44, 66, bVy + 11, 45, pal.timberDark);
  vol.box(74, bVy + 1, 44, 75, bVy + 11, 45, pal.timberDark);
  vol.box(65, bVy + 9, 44, 75, bVy + 10, 45, pal.timberLight);

  vol.box(65, bVy + 11, 44, 65, bVy + 28, 44, pal.timberDark);
  stampThinBanner(
    vol,
    { x: 65, y: bVy + 27, z: 44 },
    { x: 65, y: bVy + 18, z: 44 },
    { x: 74, y: bVy + 23, z: 44 },
    pal.awningA,
    pal.roofRidge
  );
  stampBlueprintCourtyardRelief(vol, 6, 6, 80, 72, pal, cx);
}

function sculptDeepwellOutpostStockade(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 6, pz0: 6, px1: 76, pz1: 70,
    x0: 17, z0: 15, x1: 61, z1: 49,
    wallH: 33,
    wainscotH: 11,
    doorX: 39,
    winFrontX: [24, 54],
    winBackX: [24, 39, 54],
    winWestZ: [25, 39],
    winEastZ: [25, 39],
  });

  // Sharpened pine-log palisade perimeter wall leaving wide front gateway completely clear
  for (let x = 8; x <= 74; x += 2) {
    if (x >= 27 && x <= 51) continue;
    const tipH = (x / 2) % 2 === 0 ? 20 : 18;
    vol.box(x, bVy + 1, 63, x + 1, bVy + tipH, 64, pal.timberDark);
    vol.set(x, bVy + tipH + 1, 63, pal.timberLight);
  }
  // Iron-bound crossbeam gateway arch over stockade entrance
  vol.box(25, bVy + 1, 62, 27, bVy + 32, 65, pal.timberDark);
  vol.box(51, bVy + 1, 62, 53, bVy + 32, 65, pal.timberDark);
  vol.box(25, bVy + 30, 62, 53, bVy + 33, 65, pal.timberDark);
  vol.box(25, bVy + 31, 65, 53, bVy + 32, 65, pal.metalIron);

  // Corner elevated sentry watchtower with battlement parapet, pulley boom & veinsilver mine beacon
  vol.box(8, bVy + 1, 51, 19, bVy + 26, 63, pal.timberLight);
  vol.box(7, bVy + 27, 50, 20, bVy + 30, 64, pal.timberDark);
  for (const [px, pz] of [[8, 51], [19, 51], [8, 63], [19, 63]]) {
    vol.box(px, bVy + 31, pz, px, bVy + 38, pz, pal.timberDark);
  }
  stampBlueprintPitchedRoof(vol, 8, 51, 19, 63, bVy + 39, pal, {
    roofStyle: 'turret_spire',
    overhang: 1,
    spireSlope: 1.0,
    chimney: false,
  });
  vol.box(19, bVy + 35, 63, 23, bVy + 35, 64, pal.metalIron);
  vol.box(22, bVy + 31, 63, 23, bVy + 34, 64, pal.veinsilverLamp);
}

function sculptRiverbankAmphibiousDepot(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 6, pz0: 6, px1: 80, pz1: 72,
    x0: 12, z0: 18, x1: 58, z1: 55,
    wallH: 36,
    wainscotH: 12,
    slabs: [bVy + 19],
    doorX: 35,
    winFrontX: [19, 51],
    upperWinFrontX: [19, 35, 51],
    winBackX: [19, 35, 51],
    winWestZ: [28, 45],
    winEastZ: [28, 45],
  });

  // East deep-submerged stone quay pier, timber wharf deck & mooring bollards
  vol.box(58, 0, 20, 78, bVy + 3, 56, pal.plinthA);
  vol.box(60, bVy + 4, 22, 77, bVy + 5, 54, pal.timberLight);
  vol.box(76, bVy + 6, 24, 77, bVy + 9, 25, pal.metalIron);
  vol.box(76, bVy + 6, 51, 77, bVy + 9, 52, pal.metalIron);

  // Cantilevered A-frame oak cargo crane with tapered jib boom, iron chain & hoisted crate on wharf
  vol.box(68, bVy + 6, 37, 71, bVy + 34, 40, pal.timberDark);
  vol.sculptTaperedSpine(
    [
      { x: 67, y: bVy + 24, z: 38.5, rx: 1.4, ry: 1.4, rz: 1.4 },
      { x: 78, y: bVy + 36, z: 38.5, rx: 1.0, ry: 1.0, rz: 1.0 },
    ],
    { color: decodeHex(pal.timberLight), matKey: matKeyOfCell(pal.timberLight), stepsPerSeg: 18 }
  );
  vol.box(77, bVy + 14, 38, 78, bVy + 35, 39, pal.metalIron);
  // Cargo crate resting on wharf pallet while hooked to crane chain (100% 6-connected!)
  vol.box(72, bVy + 6, 36, 78, bVy + 13, 41, pal.crateWood);
  vol.box(72, bVy + 9, 36, 78, bVy + 9, 41, pal.metalIron);
  vol.box(63, bVy + 6, 26, 68, bVy + 11, 31, pal.crateWood);
}

/* ============================================================================
 * 18 Frozen Blueprint Entry Descriptors
 * ========================================================================== */

const ESTATE_AND_BRANCH_SPECS = [
  // --- 6 Pastoral & Estate Manors ---
  {
    id: 'c9_blp_vineyard_estate_manor',
    name: '葡萄园庄园宅',
    category: 'complex',
    baseClass: 'SettlementLayoutPlannerBase',
    polityId: 'kingdom_morningstar',
    blueprintGroup: 'pastoral_estate_manor',
    paletteKey: 'vineyard_slate',
    rarityTier: 4,
    familyId: 'fam_c9_estate_manor',
    variantId: 'vineyard_slate_manor',
    biomeTags: ['temperate_lowland', 'river_valley'],
    climateTags: ['temperate', 'sunny_autumn'],
    cultureTags: ['kingdom_morningstar', 'vintner_guild'],
    sourceEventTags: ['estate_charter_grant', 'harvest_vintage_deed'],
    annexAssetTag: 'winepress_pergola',
    nx: 96, ny: 102, nz: 82,
    stories: 2,
    tags: ['estate', 'vineyard', 'manor', 'winepress'],
    lore: '双坡灰板岩主宅配东侧橡木压榨副廊，石砌地窖直通南向葡萄棚架，檐下悬锻铁酒壶庄园木牌。',
    iconMotif: 'vineyard_manor_crest',
    iconPrimaryHex: '#3b4858',
    iconSecondaryHex: '#8f2d38',
    sculpt: sculptVineyardEstateManor,
  },
  {
    id: 'c9_blp_whitebirch_spring_villa',
    name: '白桦泉木别墅',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    polityId: 'concord_emerald_bough',
    blueprintGroup: 'pastoral_estate_manor',
    paletteKey: 'whitebirch_timber',
    rarityTier: 3,
    familyId: 'fam_c9_estate_manor',
    variantId: 'whitebirch_spring_villa',
    biomeTags: ['birch_forest', 'mountain_spring'],
    climateTags: ['cool_temperate', 'misty_spring'],
    cultureTags: ['concord_emerald_bough', 'woodland_carpentry'],
    sourceEventTags: ['estate_charter_grant', 'spring_sanctuary_deed'],
    nx: 88, ny: 102, nz: 78,
    stories: 2,
    tags: ['villa', 'whitebirch', 'spring_water', 'veranda'],
    lore: '浅色白桦梁柱与青灰河石台基咬合，北侧引山泉入阶梯石槽，双层挑出木廊带雕花百叶窗与花箱。',
    iconMotif: 'birch_spring_villa',
    iconPrimaryHex: '#355c4d',
    iconSecondaryHex: '#e3dfd4',
    sculpt: sculptWhitebirchSpringVilla,
  },
  {
    id: 'c9_blp_highland_hearth_manor',
    name: '高原石暖炉庄',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    polityId: 'marches_ironthorn',
    blueprintGroup: 'pastoral_estate_manor',
    paletteKey: 'highland_granite',
    rarityTier: 3,
    familyId: 'fam_c9_estate_manor',
    variantId: 'highland_hearth_manor',
    biomeTags: ['highland_moor', 'subalpine_ridge'],
    climateTags: ['cold_highland', 'winter_frost'],
    cultureTags: ['marches_ironthorn', 'stone_hearth_masonry'],
    sourceEventTags: ['estate_charter_grant', 'frontier_warden_award'],
    nx: 88, ny: 106, nz: 78,
    stories: 2,
    tags: ['manor', 'highland', 'granite_hearth', 'winterproof'],
    lore: '厚重花岗岩隅石墙抵御高地寒风，双烟道砖石大壁炉贯通上下两层，门廊侧设防雪柴垛棚与铜风灯。',
    iconMotif: 'highland_hearth_crest',
    iconPrimaryHex: '#404956',
    iconSecondaryHex: '#b07c3e',
    sculpt: sculptHighlandHearthManor,
  },
  {
    id: 'c9_blp_baycliff_belvedere_villa',
    name: '海湾崖观景墅',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    polityId: 'kingdom_greyharbor_south',
    blueprintGroup: 'pastoral_estate_manor',
    paletteKey: 'baycliff_limestone',
    rarityTier: 4,
    familyId: 'fam_c9_estate_manor',
    variantId: 'baycliff_belvedere_villa',
    biomeTags: ['coastal_cliff', 'warm_bay'],
    climateTags: ['maritime_breeze', 'warm_temperate'],
    cultureTags: ['kingdom_greyharbor_south', 'seafarer_patrician'],
    sourceEventTags: ['estate_charter_grant', 'harbor_admiral_charter'],
    nx: 88, ny: 102, nz: 82,
    stories: 2,
    tags: ['villa', 'coastal_cliff', 'belvedere', 'limestone'],
    lore: '石灰岩拱券基座顺应海崖落差，三面通透木格观景凉亭挑出南檐，外墙嵌红陶滴水线与防盐雾百叶。',
    iconMotif: 'baycliff_belvedere_seal',
    iconPrimaryHex: '#256485',
    iconSecondaryHex: '#d6ab52',
    sculpt: sculptBaycliffBelvedereVilla,
  },
  {
    id: 'c9_blp_windmill_granary_estate',
    name: '风车粮仓庄院',
    category: 'complex',
    baseClass: 'SettlementLayoutPlannerBase',
    polityId: 'kingdom_morningstar',
    blueprintGroup: 'pastoral_estate_manor',
    paletteKey: 'baycliff_limestone',
    rarityTier: 3,
    familyId: 'fam_c9_estate_manor',
    variantId: 'windmill_granary_estate',
    biomeTags: ['wheat_plains', 'rolling_meadow'],
    climateTags: ['breezy_plains', 'temperate'],
    cultureTags: ['kingdom_morningstar', 'miller_yeomanry'],
    sourceEventTags: ['estate_charter_grant', 'bountiful_harvest_charter'],
    annexAssetTag: 'windmill_tower',
    nx: 96, ny: 108, nz: 78,
    stories: 2,
    tags: ['estate', 'windmill', 'granary', 'agriculture'],
    lore: '八角阶梯石塔托起四翼帆木风车，连廊衔接架空防潮木梁粮仓，前院铺双色鹅卵石卸粮坪与木吊臂。',
    iconMotif: 'windmill_granary_crest',
    iconPrimaryHex: '#a94f33',
    iconSecondaryHex: '#f4c954',
    sculpt: sculptWindmillGranaryEstate,
  },
  {
    id: 'c9_blp_fountain_atrium_courtyard',
    name: '喷泉中庭合院',
    category: 'complex',
    baseClass: 'SettlementLayoutPlannerBase',
    polityId: 'kingdom_morningstar',
    blueprintGroup: 'pastoral_estate_manor',
    paletteKey: 'vineyard_slate',
    rarityTier: 4,
    familyId: 'fam_c9_estate_manor',
    variantId: 'fountain_atrium_courtyard',
    biomeTags: ['urban_terrace', 'temperate_lowland'],
    climateTags: ['temperate', 'four_season'],
    cultureTags: ['kingdom_morningstar', 'civic_patrician'],
    sourceEventTags: ['estate_charter_grant', 'grand_commerce_patent'],
    annexAssetTag: 'cloister_fountain',
    nx: 94, ny: 98, nz: 84,
    stories: 2,
    tags: ['courtyard', 'fountain', 'atrium', 'cloister'],
    lore: '四面回廊围合阶梯青石喷泉水池，二层木栏外挑花箱与遮阳布篷，正门石券两侧嵌青铜壁灯与门环。',
    iconMotif: 'atrium_fountain_seal',
    iconPrimaryHex: '#4d5d70',
    iconSecondaryHex: '#4fa6c4',
    sculpt: sculptFountainAtriumCourtyard,
  },

  // --- 8 Commercial Branch Shop Blueprints ---
  {
    id: 'c9_blp_seaview_tavern_branch',
    name: '海景酒馆分店',
    category: 'building',
    baseClass: 'LeasablePremisesArchetypeBase',
    premisesCategory: 'tavern_inn_ground',
    weeklyRentGp: 92,
    polityId: 'kingdom_greyharbor_south',
    blueprintGroup: 'commercial_branch_shop',
    paletteKey: 'baycliff_limestone',
    rarityTier: 3,
    familyId: 'fam_c9_branch_shop',
    variantId: 'seaview_tavern_branch',
    biomeTags: ['harbor_quay', 'coastal_terrace'],
    climateTags: ['maritime_breeze', 'temperate'],
    cultureTags: ['kingdom_greyharbor_south', 'freeport_hospitality'],
    sourceEventTags: ['guild_branch_charter', 'harbor_trade_expansion'],
    nx: 86, ny: 96, nz: 78,
    stories: 2,
    tags: ['branch_shop', 'tavern', 'seaview', 'hospitality'],
    lore: '临海露台架在深扎岩层的石柱基座上，条纹帆布棚下摆橡木酒桶吧台，门楣悬麦穗船锚字号木牌。',
    iconMotif: 'anchor_tankard_sign',
    iconPrimaryHex: '#256485',
    iconSecondaryHex: '#f4c954',
    sculpt: sculptSeaviewTavernBranch,
  },
  {
    id: 'c9_blp_waterwheel_smithy_branch',
    name: '水轮铁匠分坊',
    category: 'building',
    baseClass: 'LeasablePremisesArchetypeBase',
    premisesCategory: 'artisan_workshop',
    weeklyRentGp: 86,
    polityId: 'commonwealth_copperanvil',
    blueprintGroup: 'commercial_branch_shop',
    paletteKey: 'copper_hearth',
    rarityTier: 3,
    familyId: 'fam_c9_branch_shop',
    variantId: 'waterwheel_smithy_branch',
    biomeTags: ['river_gorge', 'mineral_foothills'],
    climateTags: ['temperate', 'cool_highland'],
    cultureTags: ['commonwealth_copperanvil', 'ironsmith_guild'],
    sourceEventTags: ['guild_branch_charter', 'master_forge_patent'],
    nx: 88, ny: 96, nz: 78,
    stories: 1,
    tags: ['branch_shop', 'smithy', 'waterwheel', 'forge'],
    lore: '侧墙引石砌水槽驱动阶梯木水轮鼓风，半敞开锻炉间配双烟囱与淬火石槽，檐前挂铁砧锤徽招牌。',
    iconMotif: 'waterwheel_anvil_sign',
    iconPrimaryHex: '#9d674d',
    iconSecondaryHex: '#ff581a',
    sculpt: sculptWaterwheelSmithyBranch,
  },
  {
    id: 'c9_blp_glasshouse_tea_parlor',
    name: '玻璃花房茶室',
    category: 'building',
    baseClass: 'LeasablePremisesArchetypeBase',
    premisesCategory: 'street_general_shop',
    weeklyRentGp: 84,
    polityId: 'concord_emerald_bough',
    blueprintGroup: 'commercial_branch_shop',
    paletteKey: 'emerald_glass',
    rarityTier: 3,
    familyId: 'fam_c9_branch_shop',
    variantId: 'glasshouse_tea_parlor',
    biomeTags: ['garden_terrace', 'temperate_woodland'],
    climateTags: ['temperate', 'humid_spring'],
    cultureTags: ['concord_emerald_bough', 'botanical_tea_guild'],
    sourceEventTags: ['guild_branch_charter', 'seasonal_bloom_fair'],
    nx: 86, ny: 96, nz: 78,
    stories: 1,
    tags: ['branch_shop', 'tea_parlor', 'glasshouse', 'conservatory'],
    lore: '锻铁细框镶多格透光玻璃斜顶，红砖矮墙托起四季茶花苗床，门前设双色遮阳布篷与青铜茶壶挂牌。',
    iconMotif: 'glass_teapot_sign',
    iconPrimaryHex: '#6fa6a8',
    iconSecondaryHex: '#e86f8c',
    sculpt: sculptGlasshouseTeaParlor,
  },
  {
    id: 'c9_blp_huntgear_tannery_branch',
    name: '猎具鞣革分号',
    category: 'building',
    baseClass: 'LeasablePremisesArchetypeBase',
    premisesCategory: 'artisan_workshop',
    weeklyRentGp: 72,
    polityId: 'marches_ironthorn',
    blueprintGroup: 'commercial_branch_shop',
    paletteKey: 'highland_granite',
    rarityTier: 2,
    familyId: 'fam_c9_branch_shop',
    variantId: 'huntgear_tannery_branch',
    biomeTags: ['pine_frontier', 'highland_edge'],
    climateTags: ['cool_temperate', 'windy_autumn'],
    cultureTags: ['marches_ironthorn', 'ranger_outfitter_guild'],
    sourceEventTags: ['guild_branch_charter', 'frontier_supply_compact'],
    nx: 84, ny: 98, nz: 78,
    stories: 2,
    tags: ['branch_shop', 'tannery', 'huntgear', 'leatherwork'],
    lore: '通风百叶阁楼专供悬挂熟革晾晒，底层石砌门廊陈列桦木弓架与鞍具木柜，门侧立鹿角猎靴木招牌。',
    iconMotif: 'leather_quiver_sign',
    iconPrimaryHex: '#6c4c33',
    iconSecondaryHex: '#a67838',
    sculpt: sculptHuntgearTanneryBranch,
  },
  {
    id: 'c9_blp_corner_horology_branch',
    name: '街角钟表分铺',
    category: 'building',
    baseClass: 'LeasablePremisesArchetypeBase',
    premisesCategory: 'street_general_shop',
    weeklyRentGp: 98,
    polityId: 'commonwealth_copperanvil',
    blueprintGroup: 'commercial_branch_shop',
    paletteKey: 'vineyard_slate',
    rarityTier: 4,
    familyId: 'fam_c9_branch_shop',
    variantId: 'corner_horology_branch',
    biomeTags: ['urban_crossroads', 'civic_promenade'],
    climateTags: ['temperate', 'four_season'],
    cultureTags: ['commonwealth_copperanvil', 'clockwork_horology_society'],
    sourceEventTags: ['guild_branch_charter', 'precision_chronometer_patent'],
    nx: 84, ny: 112, nz: 78,
    stories: 2,
    tags: ['branch_shop', 'horology', 'clockwork', 'corner_turret'],
    lore: '转角切面塔楼嵌方框铜针大挂钟，底层双面橱窗展示齿轮摆锤与发条座钟，黄铜门楣配折臂路灯。',
    iconMotif: 'brass_pendulum_sign',
    iconPrimaryHex: '#3b4858',
    iconSecondaryHex: '#c59a45',
    sculpt: sculptCornerHorologyBranch,
  },
  {
    id: 'c9_blp_silk_dyehouse_branch',
    name: '丝绸双染分馆',
    category: 'building',
    baseClass: 'LeasablePremisesArchetypeBase',
    premisesCategory: 'artisan_workshop',
    weeklyRentGp: 88,
    polityId: 'kingdom_greyharbor_south',
    blueprintGroup: 'commercial_branch_shop',
    paletteKey: 'festival_gilded',
    rarityTier: 3,
    familyId: 'fam_c9_branch_shop',
    variantId: 'silk_dyehouse_branch',
    biomeTags: ['canal_quarter', 'coastal_lowland'],
    climateTags: ['warm_temperate', 'sunny_summer'],
    cultureTags: ['kingdom_greyharbor_south', 'weaver_dyer_syndicate'],
    sourceEventTags: ['guild_branch_charter', 'maritime_silk_convoy'],
    nx: 88, ny: 96, nz: 78,
    stories: 2,
    tags: ['branch_shop', 'dyehouse', 'silk_cloth', 'tailoring'],
    lore: '后院石槽设茜草与靛蓝双色染缸，二层挑出长木桁晾晒彩绸匹布，临街门廊挂织梭锦缎字号木匾。',
    iconMotif: 'shuttle_ribbon_sign',
    iconPrimaryHex: '#b42f39',
    iconSecondaryHex: '#dfb24c',
    sculpt: sculptSilkDyehouseBranch,
  },
  {
    id: 'c9_blp_brickoven_bakery_branch',
    name: '砖炉烘焙分铺',
    category: 'building',
    baseClass: 'LeasablePremisesArchetypeBase',
    premisesCategory: 'street_general_shop',
    weeklyRentGp: 66,
    polityId: 'kingdom_morningstar',
    blueprintGroup: 'commercial_branch_shop',
    paletteKey: 'copper_hearth',
    rarityTier: 2,
    familyId: 'fam_c9_branch_shop',
    variantId: 'brickoven_bakery_branch',
    biomeTags: ['market_street', 'wheat_plains'],
    climateTags: ['temperate', 'four_season'],
    cultureTags: ['kingdom_morningstar', 'bakers_hearth_guild'],
    sourceEventTags: ['guild_branch_charter', 'harvest_bread_charter'],
    nx: 84, ny: 100, nz: 78,
    stories: 2,
    tags: ['branch_shop', 'bakery', 'brick_oven', 'culinary'],
    lore: '红砖厚壁烤炉连着高耸排烟方囱，临街翻板木窗摆满刚出炉的麦香面点，门头悬交叉麦穗烤铲木牌。',
    iconMotif: 'wheatsheaf_peel_sign',
    iconPrimaryHex: '#b57c60',
    iconSecondaryHex: '#ecba49',
    sculpt: sculptBrickovenBakeryBranch,
  },
  {
    id: 'c9_blp_antiquarian_tome_branch',
    name: '藏书古籍分号',
    category: 'building',
    baseClass: 'LeasablePremisesArchetypeBase',
    premisesCategory: 'street_general_shop',
    weeklyRentGp: 90,
    polityId: 'kingdom_morningstar',
    blueprintGroup: 'commercial_branch_shop',
    paletteKey: 'vineyard_slate',
    rarityTier: 3,
    familyId: 'fam_c9_branch_shop',
    variantId: 'antiquarian_tome_branch',
    biomeTags: ['scholar_quarter', 'urban_terrace'],
    climateTags: ['temperate', 'dry_archive'],
    cultureTags: ['kingdom_morningstar', 'cartographer_scribes'],
    sourceEventTags: ['guild_branch_charter', 'archival_folio_discovery'],
    nx: 84, ny: 102, nz: 78,
    stories: 2,
    tags: ['branch_shop', 'bookshop', 'antiquarian', 'scriptorium'],
    lore: '深色胡桃木立柱配铅格防潮彩窗，夹层挑台通往顶格羊皮卷书架，门廊铜灯下悬羽毛笔书卷木匾。',
    iconMotif: 'quill_codex_sign',
    iconPrimaryHex: '#4c3422',
    iconSecondaryHex: '#ffcc70',
    sculpt: sculptAntiquarianTomeBranch,
  },

  // --- 4 Portable Caravan & Expedition Base Camps ---
  {
    id: 'c9_blp_twin_wagon_caravan_camp',
    name: '双篷车行商营',
    category: 'complex',
    baseClass: 'SettlementLayoutPlannerBase',
    polityId: 'kingdom_greyharbor_south',
    blueprintGroup: 'portable_expedition_camp',
    paletteKey: 'copper_hearth',
    rarityTier: 2,
    familyId: 'fam_c9_expedition_camp',
    variantId: 'twin_wagon_caravan_camp',
    biomeTags: ['trade_highway', 'crossroads_meadow'],
    climateTags: ['temperate', 'dry_steppe'],
    cultureTags: ['kingdom_greyharbor_south', 'free_caravan_league'],
    sourceEventTags: ['overland_trade_expedition', 'caravan_charter_grant'],
    annexAssetTag: 'escort_wagons',
    nx: 88, ny: 94, nz: 78,
    stories: 1,
    tags: ['expedition_camp', 'caravan', 'wagons', 'trade_post'],
    lore: '两辆加固木轮帆布篷车呈直角围出防风营院，中央石砌篝火坑配铁锅吊架，外侧立行商路标与货箱。',
    iconMotif: 'caravan_wheel_campfire',
    iconPrimaryHex: '#9e3d29',
    iconSecondaryHex: '#e6d8c3',
    sculpt: sculptTwinWagonCaravanCamp,
  },
  {
    id: 'c9_blp_steppe_felt_trade_camp',
    name: '草原毡帐贸营',
    category: 'complex',
    baseClass: 'SettlementLayoutPlannerBase',
    polityId: 'marches_ironthorn',
    blueprintGroup: 'portable_expedition_camp',
    paletteKey: 'festival_gilded',
    rarityTier: 3,
    familyId: 'fam_c9_expedition_camp',
    variantId: 'steppe_felt_trade_camp',
    biomeTags: ['windswept_steppe', 'highland_pasture'],
    climateTags: ['continental_breeze', 'cool_dry'],
    cultureTags: ['marches_ironthorn', 'outland_horse_traders'],
    sourceEventTags: ['steppe_fair_convergence', 'caravan_charter_grant'],
    annexAssetTag: 'pelt_barter_stall',
    nx: 88, ny: 94, nz: 78,
    stories: 1,
    tags: ['expedition_camp', 'felt_pavilion', 'steppe_trade', 'barter'],
    lore: '防风厚毛毡大帐扎在夯土碎石台基上，羊毛编织彩带收束木骨天窗，帐前设驼马拴桩与皮货陈列台。',
    iconMotif: 'felt_pavilion_knot',
    iconPrimaryHex: '#b42f39',
    iconSecondaryHex: '#f5ecd7',
    sculpt: sculptSteppeFeltTradeCamp,
  },
  {
    id: 'c9_blp_deepwell_outpost_stockade',
    name: '深井前哨木寨',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    polityId: 'commonwealth_copperanvil',
    blueprintGroup: 'portable_expedition_camp',
    paletteKey: 'highland_granite',
    rarityTier: 3,
    familyId: 'fam_c9_expedition_camp',
    variantId: 'deepwell_outpost_stockade',
    biomeTags: ['deepwell_rim', 'rocky_escarpment'],
    climateTags: ['subterranean_draft', 'cool_temperate'],
    cultureTags: ['commonwealth_copperanvil', 'deepwell_survey_corps'],
    sourceEventTags: ['deepwell_stratum_breach', 'expedition_staging_grant'],
    nx: 84, ny: 96, nz: 78,
    stories: 1,
    tags: ['expedition_camp', 'deepwell_outpost', 'stockade', 'veinsilver_lamp'],
    lore: '削尖松木排栅与角部瞭望台围护补给木屋，正门包铁横梁门洞宽敞坚固，檐下挂青纹银矿灯与滑轮。',
    iconMotif: 'stockade_beacon_crest',
    iconPrimaryHex: '#404956',
    iconSecondaryHex: '#84cfe2',
    sculpt: sculptDeepwellOutpostStockade,
  },
  {
    id: 'c9_blp_riverbank_amphibious_depot',
    name: '河岸水陆货栈',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    polityId: 'concord_emerald_bough',
    blueprintGroup: 'portable_expedition_camp',
    paletteKey: 'whitebirch_timber',
    rarityTier: 3,
    familyId: 'fam_c9_expedition_camp',
    variantId: 'riverbank_amphibious_depot',
    biomeTags: ['river_confluence', 'wetland_quay'],
    climateTags: ['humid_temperate', 'river_mist'],
    cultureTags: ['concord_emerald_bough', 'riverine_barge_guild'],
    sourceEventTags: ['river_lock_opening', 'caravan_charter_grant'],
    nx: 88, ny: 98, nz: 80,
    stories: 2,
    tags: ['expedition_camp', 'river_depot', 'cargo_crane', 'amphibious'],
    lore: '深埋水下石墩支撑双层木梁转运栈房，临水侧探出悬臂木起重吊架，陆侧宽门直通鹅卵石装卸车坪。',
    iconMotif: 'river_crane_barge_seal',
    iconPrimaryHex: '#355c4d',
    iconSecondaryHex: '#bd944a',
    sculpt: sculptRiverbankAmphibiousDepot,
  },
];

export const ESTATE_AND_BRANCH_ENTRIES = Object.freeze(
  ESTATE_AND_BRANCH_SPECS.map((spec) => upgradePart2BlueprintEntry(upgradePart1BlueprintEntry(createEstateOrRenewalDescriptor(spec))))
);
