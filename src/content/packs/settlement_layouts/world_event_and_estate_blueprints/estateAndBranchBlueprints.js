/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/estateAndBranchBlueprints.js
 * 18 portable plot_local blueprints for Wave 8 Round C9:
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
  sculptRichBlueprintHall,
  stampBlueprintFoundationSkirt,
  stampBlueprintShell4Facade,
  stampBlueprintPitchedRoof,
  stampBlueprintWindowsZ,
  stampBlueprintWindowsX,
  carveBlueprintPortal,
  stampBlueprintCourtyardRelief,
  createEstateOrRenewalDescriptor,
} from './blueprintVoxelEngine.js';

/* ============================================================================
 * A. 6 Pastoral & Estate Manors
 * ========================================================================== */

function sculptVineyardEstateManor(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 3, pz0: 3, px1: 40, pz1: 34,
    x0: 5, z0: 6, x1: 27, z1: 25,
    wallH: 18,
    slabs: [bVy + 10],
    wing: { x0: 27, z0: 8, x1: 37, z1: 23, wallH: 13, ridgeAlongZ: true },
    doorX: 16,
    winFrontX: [9, 23],
    upperWinFrontX: [9, 16, 23],
    winBackX: [10, 17, 23],
    winWestZ: [11, 19],
    winEastZ: [12, 19],
  });
  // South-east timber grapevine pergola & oak wine press vat anchored to foundation
  for (const px of [29, 34, 38]) {
    vol.box(px, bVy, 26, px, bVy + 8, 26, pal.timberDark);
    vol.box(px, bVy, 31, px, bVy + 8, 31, pal.timberDark);
  }
  vol.box(28, bVy + 8, 25, 39, bVy + 8, 32, pal.timberLight);
  for (let gx = 29; gx <= 38; gx += 2) {
    vol.box(gx, bVy + 9, 26, gx, bVy + 9, 31, pal.foliageA);
    vol.set(gx, bVy + 7, 28, pal.bloomA);
  }
  // Oak press barrel on stone pedestal
  vol.box(31, bVy + 1, 27, 33, bVy + 4, 29, pal.crateWood);
  vol.box(31, bVy + 3, 27, 33, bVy + 3, 29, pal.metalIron);
}

function sculptWhitebirchSpringVilla(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 4, pz0: 4, px1: 35, pz1: 31,
    x0: 6, z0: 8, x1: 32, z1: 26,
    wallH: 18,
    slabs: [bVy + 10],
    doorX: 19,
    winFrontX: [10, 28],
    upperWinFrontX: [10, 19, 28],
    winBackX: [11, 19, 27],
    winWestZ: [13, 21],
    winEastZ: [13, 21],
  });
  // Cantilevered birch upper veranda supported by front posts
  for (const vx of [8, 13, 25, 30]) {
    vol.box(vx, bVy + 1, 28, vx, bVy + 10, 28, pal.timberDark);
  }
  vol.box(8, bVy + 10, 26, 30, bVy + 10, 28, pal.timberLight);
  vol.box(8, bVy + 11, 28, 14, bVy + 12, 28, pal.timberDark);
  vol.box(24, bVy + 11, 28, 30, bVy + 12, 28, pal.timberDark);
  // Stepped mountain spring stone channel on west terrace
  vol.box(4, bVy + 1, 10, 6, bVy + 4, 18, pal.plinthTrim);
  vol.box(5, bVy + 4, 11, 5, bVy + 4, 17, pal.waterGlow);
}

function sculptHighlandHearthManor(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 4, pz0: 4, px1: 36, pz1: 32,
    x0: 7, z0: 7, x1: 33, z1: 27,
    wallH: 19,
    wainscotH: 6,
    slabs: [bVy + 10],
    doorX: 20,
    winFrontX: [11, 29],
    upperWinFrontX: [11, 20, 29],
    winBackX: [12, 20, 28],
    winWestZ: [12, 21],
    winEastZ: [12, 21],
  });
  // Twin-flue exterior granite & brick grand hearth buttress on east gable
  vol.box(33, bVy + 1, 14, 35, bVy + 26, 20, pal.chimneyBrick);
  vol.box(33, bVy + 1, 14, 35, bVy + 9, 20, pal.wallQuoin);
  vol.set(34, bVy + 26, 16, pal.hearthGlow);
  vol.set(34, bVy + 26, 18, pal.hearthGlow);
  // Snow-shielded firewood lean-to shed on west flank
  vol.box(4, bVy + 1, 12, 7, bVy + 6, 20, pal.timberDark);
  vol.box(5, bVy + 1, 13, 6, bVy + 4, 19, pal.crateWood);
  vol.box(4, bVy + 6, 11, 7, bVy + 7, 21, pal.roofAlt);
}

function sculptBaycliffBelvedereVilla(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 4, pz0: 4, px1: 36, pz1: 34,
    x0: 6, z0: 7, x1: 30, z1: 25,
    wallH: 18,
    slabs: [bVy + 10],
    doorX: 18,
    winFrontX: [10, 26],
    upperWinFrontX: [10, 18, 26],
    winBackX: [11, 18, 25],
    winWestZ: [12, 20],
    winEastZ: [12, 20],
  });
  // Open 3-sided cliffside belvedere pavilion on east terrace
  vol.box(30, bVy + 1, 11, 35, bVy + 3, 23, pal.wallQuoin);
  for (const [px, pz] of [[31, 12], [35, 12], [31, 22], [35, 22]]) {
    vol.box(px, bVy + 4, pz, px, bVy + 12, pz, pal.timberLight);
  }
  vol.box(30, bVy + 4, 12, 35, bVy + 5, 12, pal.terracottaTrim);
  vol.box(35, bVy + 4, 12, 35, bVy + 5, 22, pal.terracottaTrim);
  vol.box(30, bVy + 4, 22, 35, bVy + 5, 22, pal.terracottaTrim);
  stampBlueprintPitchedRoof(vol, 30, 12, 35, 22, bVy + 13, pal, {
    ridgeAlongZ: true,
    overhang: 1,
    chimney: false,
  });
}

function sculptWindmillGranaryEstate(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 3, pz0: 3, px1: 40, pz1: 33,
    x0: 5, z0: 8, x1: 25, z1: 25,
    wallH: 15,
    slabs: [bVy + 9],
    doorX: 15,
    winFrontX: [9, 21],
    winBackX: [9, 15, 21],
    winWestZ: [13, 20],
    winEastZ: [13, 20],
  });
  // Stepped masonry windmill tower connected via covered timber bridge
  vol.box(25, bVy + 1, 13, 28, bVy + 10, 19, pal.timberLight);
  stampBlueprintShell4Facade(vol, 28, bVy, 9, 38, bVy + 22, 21, pal, {
    wallThick: 2,
    wainscotH: 7,
    useHalfTimber: false,
  });
  stampBlueprintPitchedRoof(vol, 28, 9, 38, 21, bVy + 23, pal, {
    overhang: 1,
    chimney: false,
  });
  // Horizontal oak rotor axle & 4 stepped lattice sails facing +Z
  const axX = 33;
  const axY = bVy + 19;
  vol.box(axX, axY, 21, axX, axY, 24, pal.timberDark);
  // Vertical & horizontal sail spars + canvas panels
  vol.box(axX, axY - 7, 24, axX, axY + 7, 24, pal.timberDark);
  vol.box(axX - 7, axY, 24, axX + 7, axY, 24, pal.timberDark);
  vol.box(axX + 1, axY + 2, 24, axX + 2, axY + 6, 24, pal.awningB);
  vol.box(axX - 2, axY - 6, 24, axX - 1, axY - 2, 24, pal.awningB);
  vol.box(axX + 2, axY - 2, 24, axX + 6, axY - 1, 24, pal.awningA);
  vol.box(axX - 6, axY + 1, 24, axX - 2, axY + 2, 24, pal.awningA);
}

function sculptFountainAtriumCourtyard(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  stampBlueprintFoundationSkirt(vol, 3, 3, 39, 35, pal);
  // North main residence hall
  stampBlueprintShell4Facade(vol, 6, bVy, 5, 36, bVy + 18, 16, pal, {
    wallThick: 2,
    slabs: [bVy + 10],
  });
  stampBlueprintPitchedRoof(vol, 6, 5, 36, 16, bVy + 19, pal, { pitchRatio: 0.65 });
  // West & east cloister wings enclosing central atrium
  stampBlueprintShell4Facade(vol, 6, bVy, 16, 13, bVy + 13, 30, pal, { wallThick: 2 });
  stampBlueprintPitchedRoof(vol, 6, 16, 13, 30, bVy + 14, pal, { ridgeAlongZ: true, chimney: false });
  stampBlueprintShell4Facade(vol, 29, bVy, 16, 36, bVy + 13, 30, pal, { wallThick: 2 });
  stampBlueprintPitchedRoof(vol, 29, 16, 36, 30, bVy + 14, pal, { ridgeAlongZ: true, chimney: false });
  // South entrance gatehouse screen wall with wide walkable portal
  stampBlueprintShell4Facade(vol, 13, bVy, 27, 29, bVy + 14, 30, pal, { wallThick: 2 });
  carveBlueprintPortal(vol, '+z', 30, 2, 21, bVy, pal, { halfSpan: 4, clearH: 12 });
  carveBlueprintPortal(vol, '+z', 16, 2, 21, bVy, pal, { halfSpan: 4, clearH: 12 });

  // Central stepped ashlar fountain basin & water column in open atrium
  vol.box(18, bVy + 1, 19, 24, bVy + 2, 24, pal.plinthTrim);
  vol.box(19, bVy + 2, 20, 23, bVy + 2, 23, pal.waterGlow);
  vol.box(21, bVy + 2, 21, 21, bVy + 5, 22, pal.wallQuoin);
  vol.set(21, bVy + 6, 21, pal.veinsilverLamp);

  stampBlueprintWindowsZ(vol, 5, [12, 21, 30], bVy + 4, bVy + 8, pal, -1, true);
  stampBlueprintWindowsX(vol, 6, [11, 23], bVy + 4, bVy + 8, pal, -1, true);
  stampBlueprintWindowsX(vol, 36, [11, 23], bVy + 4, bVy + 8, pal, 1, true);
  stampBlueprintCourtyardRelief(vol, 3, 3, 39, 35, pal, 21);
}

/* ============================================================================
 * B. 8 Cross-City Commercial Branch Shop Blueprints
 * ========================================================================== */

function sculptSeaviewTavernBranch(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 4, pz0: 4, px1: 35, pz1: 32,
    x0: 6, z0: 7, x1: 27, z1: 25,
    wallH: 17,
    slabs: [bVy + 9],
    doorX: 16,
    winFrontX: [9, 23],
    winBackX: [10, 17, 23],
    winWestZ: [12, 20],
    winEastZ: [12, 20],
  });
  // East seaside timber deck with striped sun canopy & oak ale barrels
  vol.box(27, bVy + 1, 9, 34, bVy + 2, 25, pal.timberLight);
  for (const pz of [10, 17, 24]) {
    vol.box(34, bVy + 3, pz, 34, bVy + 10, pz, pal.timberDark);
  }
  for (let z = 9; z <= 25; z += 1) {
    vol.box(27, bVy + 10, z, 34, bVy + 10, z, z % 2 === 0 ? pal.awningA : pal.awningB);
  }
  vol.box(29, bVy + 3, 12, 31, bVy + 5, 14, pal.crateWood);
  vol.box(29, bVy + 3, 19, 31, bVy + 5, 21, pal.crateWood);
}

function sculptWaterwheelSmithyBranch(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 4, pz0: 4, px1: 36, pz1: 31,
    x0: 9, z0: 7, x1: 32, z1: 25,
    wallH: 15,
    wainscotH: 5,
    doorX: 20,
    winFrontX: [13, 28],
    winBackX: [14, 21, 28],
    winWestZ: [13, 20],
    winEastZ: [13, 20],
  });
  // West stone water flume + stepped octagonal timber waterwheel
  vol.box(4, bVy + 1, 8, 8, bVy + 8, 23, pal.plinthB);
  vol.box(5, bVy + 8, 9, 6, bVy + 8, 22, pal.waterGlow);
  // Axle into west wall + stepped voxel paddle wheel
  vol.box(6, bVy + 6, 15, 9, bVy + 6, 16, pal.timberDark);
  vol.box(7, bVy + 2, 12, 7, bVy + 10, 19, pal.timberLight);
  vol.box(7, bVy + 4, 11, 7, bVy + 8, 20, pal.crateWood);
  vol.set(7, bVy + 6, 15, pal.metalIron);
  // Outdoor quench trough & forge chimney stack on east side
  vol.box(29, bVy + 1, 26, 32, bVy + 3, 28, pal.plinthTrim);
  vol.set(30, bVy + 3, 27, pal.waterGlow);
}

function sculptGlasshouseTeaParlor(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 4, pz0: 4, px1: 35, pz1: 31,
    x0: 6, z0: 7, x1: 24, z1: 25,
    wallH: 15,
    doorX: 15,
    winFrontX: [9, 21],
    winBackX: [9, 15, 21],
    winWestZ: [12, 20],
    winEastZ: [12, 20],
  });
  // East wrought-iron & stepped glass conservatory wing with camellia tea beds
  vol.box(24, bVy + 1, 9, 33, bVy + 4, 24, pal.wallPrimary);
  for (let z = 9; z <= 24; z += 3) {
    vol.box(33, bVy + 5, z, 33, bVy + 12, z, pal.metalIron);
    vol.box(24, bVy + 12, z, 33, bVy + 13, z, pal.metalIron);
  }
  vol.box(33, bVy + 5, 10, 33, bVy + 11, 23, pal.roofAlt);
  vol.box(25, bVy + 13, 10, 32, bVy + 14, 23, pal.roofMain);
  vol.box(26, bVy + 2, 11, 31, bVy + 4, 22, pal.foliageA);
  vol.set(28, bVy + 5, 14, pal.bloomA);
  vol.set(29, bVy + 5, 19, pal.bloomB);
}

function sculptHuntgearTanneryBranch(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 4, pz0: 4, px1: 34, pz1: 31,
    x0: 6, z0: 7, x1: 30, z1: 25,
    wallH: 17,
    slabs: [bVy + 9],
    doorX: 18,
    winFrontX: [10, 26],
    winBackX: [10, 18, 26],
    winWestZ: [12, 20],
    winEastZ: [12, 20],
  });
  // Open-slatted upper curing loft & ground hide-stretching timber frames
  for (let x = 8; x <= 28; x += 2) {
    vol.set(x, bVy + 14, 25, pal.timberDark);
    vol.set(x, bVy + 15, 25, pal.crateWood);
  }
  vol.box(7, bVy + 1, 27, 11, bVy + 6, 27, pal.timberDark);
  vol.box(8, bVy + 2, 27, 10, bVy + 5, 27, pal.awningB);
}

function sculptCornerHorologyBranch(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 4, pz0: 4, px1: 34, pz1: 32,
    x0: 6, z0: 7, x1: 28, z1: 25,
    wallH: 17,
    slabs: [bVy + 9],
    doorX: 16,
    winFrontX: [9, 23],
    winBackX: [10, 17, 24],
    winWestZ: [12, 20],
    winEastZ: [12, 20],
  });
  // Corner square clock turret rising at front-east corner (x: 24..30, z: 21..27)
  stampBlueprintShell4Facade(vol, 23, bVy, 20, 30, bVy + 24, 27, pal, {
    wallThick: 2,
    useHalfTimber: false,
  });
  stampBlueprintPitchedRoof(vol, 23, 20, 30, 27, bVy + 25, pal, {
    overhang: 1,
    chimney: false,
  });
  // Square stepped brass clock dial & hands on +Z and +X faces
  vol.box(25, bVy + 19, 27, 28, bVy + 22, 27, pal.awningB);
  vol.box(26, bVy + 20, 28, 27, bVy + 22, 28, pal.metalBronze);
  vol.box(30, bVy + 19, 22, 30, bVy + 22, 25, pal.awningB);
  vol.box(31, bVy + 20, 23, 31, bVy + 22, 24, pal.metalBronze);
}

function sculptSilkDyehouseBranch(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 4, pz0: 4, px1: 36, pz1: 32,
    x0: 6, z0: 8, x1: 28, z1: 25,
    wallH: 17,
    slabs: [bVy + 9],
    doorX: 17,
    winFrontX: [10, 24],
    winBackX: [10, 17, 24],
    winWestZ: [13, 20],
    winEastZ: [13, 20],
  });
  // East dye yard with madder-crimson & indigo stone dye vats + upper silk drying beams
  vol.box(29, bVy + 1, 11, 33, bVy + 3, 15, pal.plinthTrim);
  vol.box(30, bVy + 3, 12, 32, bVy + 3, 14, pal.bloomA);
  vol.box(29, bVy + 1, 18, 33, bVy + 3, 22, pal.plinthTrim);
  vol.box(30, bVy + 3, 19, 32, bVy + 3, 21, pal.shutterHex);
  // Projecting upper drying poles with hanging dyed silk bolts
  for (const z of [13, 20]) {
    vol.box(28, bVy + 13, z, 34, bVy + 13, z, pal.timberDark);
    vol.box(30, bVy + 9, z, 33, bVy + 12, z, z === 13 ? pal.awningA : pal.awningB);
  }
}

function sculptBrickovenBakeryBranch(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 4, pz0: 4, px1: 34, pz1: 31,
    x0: 6, z0: 7, x1: 29, z1: 25,
    wallH: 16,
    slabs: [bVy + 9],
    doorX: 17,
    winFrontX: [10, 24],
    winBackX: [10, 17, 24],
    winWestZ: [12, 20],
    winEastZ: [12, 20],
  });
  // Heavy red-brick exterior bake-oven vault & tall square flue on west flank
  vol.box(4, bVy + 1, 12, 6, bVy + 9, 20, pal.chimneyBrick);
  vol.box(4, bVy + 9, 14, 6, bVy + 24, 18, pal.chimneyBrick);
  vol.set(5, bVy + 24, 16, pal.hearthGlow);
  // Street-side fold-down bread display counter under front window
  vol.box(8, bVy + 1, 26, 12, bVy + 3, 27, pal.crateWood);
  vol.set(9, bVy + 4, 26, pal.bloomB);
  vol.set(11, bVy + 4, 26, pal.bloomB);
}

function sculptAntiquarianTomeBranch(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 4, pz0: 4, px1: 34, pz1: 31,
    x0: 6, z0: 7, x1: 30, z1: 25,
    wallH: 19,
    slabs: [bVy + 10],
    doorX: 18,
    winFrontX: [10, 26],
    upperWinFrontX: [10, 18, 26],
    winBackX: [10, 18, 26],
    winWestZ: [12, 20],
    winEastZ: [12, 20],
  });
  // Projecting 2F walnut oriel reading bay over rear archive study
  vol.box(14, bVy + 9, 5, 22, bVy + 10, 7, pal.timberDark);
  vol.box(15, bVy + 11, 5, 21, bVy + 16, 6, pal.timberLight);
  vol.box(16, bVy + 12, 5, 20, bVy + 15, 5, pal.windowGlow);
  vol.box(14, bVy + 17, 5, 22, bVy + 17, 7, pal.roofMain);
}

/* ============================================================================
 * C. 4 Portable Caravan & Expedition Base Camps
 * ========================================================================== */

function sculptTwinWagonCaravanCamp(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  stampBlueprintFoundationSkirt(vol, 3, 3, 37, 33, pal);
  // Central covered dispatch lodge with walkable 2.0m x 3.0m portal
  stampBlueprintShell4Facade(vol, 8, bVy, 6, 26, bVy + 15, 20, pal, { wallThick: 2 });
  stampBlueprintPitchedRoof(vol, 8, 6, 26, 20, bVy + 16, pal, { pitchRatio: 0.65 });
  carveBlueprintPortal(vol, '+z', 20, 2, 17, bVy, pal, { halfSpan: 4, clearH: 12 });
  stampBlueprintWindowsZ(vol, 6, [12, 22], bVy + 4, bVy + 8, pal, -1, true);
  stampBlueprintWindowsX(vol, 8, [13], bVy + 4, bVy + 8, pal, -1, true);

  // East & south-west stepped wooden-wheeled covered caravan wagons anchored on stone apron
  // Wagon 1 (east flank, x: 28..35, z: 11..24)
  vol.box(28, bVy + 1, 12, 28, bVy + 3, 15, pal.timberDark);
  vol.box(35, bVy + 1, 12, 35, bVy + 3, 15, pal.timberDark);
  vol.box(28, bVy + 1, 20, 28, bVy + 3, 23, pal.timberDark);
  vol.box(35, bVy + 1, 20, 35, bVy + 3, 23, pal.timberDark);
  vol.box(28, bVy + 3, 11, 35, bVy + 5, 24, pal.crateWood);
  vol.box(29, bVy + 6, 11, 34, bVy + 10, 24, pal.awningB);
  vol.box(30, bVy + 11, 11, 33, bVy + 11, 24, pal.awningA);

  // Wagon 2 (west courtyard flank, x: 4..10, z: 22..31)
  vol.box(4, bVy + 1, 23, 4, bVy + 3, 25, pal.timberDark);
  vol.box(10, bVy + 1, 23, 10, bVy + 3, 25, pal.timberDark);
  vol.box(4, bVy + 1, 28, 4, bVy + 3, 30, pal.timberDark);
  vol.box(10, bVy + 1, 28, 10, bVy + 3, 30, pal.timberDark);
  vol.box(4, bVy + 3, 22, 10, bVy + 5, 31, pal.crateWood);
  vol.box(5, bVy + 6, 22, 9, bVy + 9, 31, pal.awningA);

  // Campfire stone pit & iron kettle tripod in courtyard
  vol.box(22, bVy + 1, 25, 26, bVy + 2, 29, pal.plinthTrim);
  vol.set(24, bVy + 2, 27, pal.hearthGlow);
  vol.box(24, bVy + 3, 27, 24, bVy + 5, 27, pal.metalIron);
  stampBlueprintCourtyardRelief(vol, 3, 3, 37, 33, pal, 17);
}

function sculptSteppeFeltTradeCamp(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  stampBlueprintFoundationSkirt(vol, 3, 3, 37, 33, pal);
  // Stepped octagonal timber-and-felt grand trade pavilion (100% stepped voxel blocks)
  stampBlueprintShell4Facade(vol, 8, bVy, 7, 28, bVy + 14, 25, pal, {
    wallThick: 2,
    wainscotH: 3,
    useHalfTimber: true,
  });
  // Stepped pyramidal felt roof with woven crimson/gold bands & sky-vent crown
  for (let s = 0; s <= 6; s += 1) {
    const vy = bVy + 15 + s;
    const band = s % 2 === 0 ? pal.wallPlaster : pal.awningA;
    vol.box(7 + s, vy, 6 + s, 29 - s, vy, 26 - s, band);
  }
  vol.box(16, bVy + 22, 14, 20, bVy + 22, 18, pal.roofRidge);

  carveBlueprintPortal(vol, '+z', 25, 2, 18, bVy, pal, { halfSpan: 4, clearH: 12 });
  stampBlueprintWindowsZ(vol, 7, [13, 23], bVy + 4, bVy + 8, pal, -1, true);
  stampBlueprintWindowsX(vol, 8, [13, 19], bVy + 4, bVy + 8, pal, -1, true);
  stampBlueprintWindowsX(vol, 28, [13, 19], bVy + 4, bVy + 8, pal, 1, true);

  // East pelt trade rack & hitching posts
  vol.box(30, bVy + 1, 10, 35, bVy + 3, 16, pal.crateWood);
  vol.box(31, bVy + 4, 11, 34, bVy + 4, 15, pal.awningB);
  vol.box(31, bVy + 1, 21, 31, bVy + 5, 21, pal.timberDark);
  vol.box(34, bVy + 1, 21, 34, bVy + 5, 21, pal.timberDark);
  vol.box(31, bVy + 4, 21, 34, bVy + 4, 21, pal.timberLight);
  stampBlueprintCourtyardRelief(vol, 3, 3, 37, 33, pal, 18);
}

function sculptDeepwellOutpostStockade(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 3, pz0: 3, px1: 35, pz1: 32,
    x0: 8, z0: 7, x1: 28, z1: 23,
    wallH: 15,
    wainscotH: 5,
    doorX: 18,
    winFrontX: [11, 25],
    winBackX: [11, 18, 25],
    winWestZ: [12, 18],
    winEastZ: [12, 18],
  });
  // Sharpened pine timber palisade walls & corner sentry platform with veinsilver mine lamp
  for (let x = 4; x <= 34; x += 1) {
    if (x >= 13 && x <= 23) continue; // leave wide front gateway unobstructed
    const h = x % 2 === 0 ? 9 : 8;
    vol.box(x, bVy + 1, 29, x, bVy + h, 29, pal.timberDark);
  }
  vol.box(4, bVy + 1, 24, 9, bVy + 12, 29, pal.timberLight);
  vol.box(4, bVy + 13, 24, 9, bVy + 14, 29, pal.timberDark);
  vol.set(9, bVy + 12, 29, pal.veinsilverLamp);
}

function sculptRiverbankAmphibiousDepot(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 3, pz0: 3, px1: 37, pz1: 33,
    x0: 6, z0: 9, x1: 28, z1: 26,
    wallH: 17,
    wainscotH: 6,
    slabs: [bVy + 9],
    doorX: 17,
    winFrontX: [10, 24],
    winBackX: [10, 17, 24],
    winWestZ: [14, 21],
    winEastZ: [14, 21],
  });
  // East waterside stone quay pier & cantilevered oak cargo crane boom
  vol.box(28, 0, 10, 36, bVy + 2, 26, pal.plinthA);
  vol.box(29, bVy + 2, 11, 35, bVy + 2, 25, pal.timberLight);
  // Timber crane mast, diagonal brace, horizontal boom & iron hoist hook
  vol.box(33, bVy + 3, 18, 34, bVy + 17, 19, pal.timberDark);
  vol.box(31, bVy + 15, 18, 36, bVy + 16, 19, pal.timberLight);
  vol.box(36, bVy + 11, 18, 36, bVy + 15, 18, pal.metalIron);
  vol.box(30, bVy + 3, 13, 32, bVy + 5, 15, pal.crateWood);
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
    nx: 44, ny: 44, nz: 38,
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
    nx: 40, ny: 44, nz: 36,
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
    nx: 40, ny: 44, nz: 36,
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
    nx: 40, ny: 44, nz: 38,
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
    nx: 44, ny: 44, nz: 36,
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
    nx: 44, ny: 42, nz: 38,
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
    nx: 40, ny: 40, nz: 36,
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
    nx: 40, ny: 40, nz: 36,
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
    nx: 40, ny: 40, nz: 36,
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
    nx: 38, ny: 40, nz: 36,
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
    nx: 38, ny: 44, nz: 36,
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
    nx: 40, ny: 40, nz: 36,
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
    nx: 38, ny: 40, nz: 36,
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
    nx: 38, ny: 42, nz: 36,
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
    nx: 40, ny: 38, nz: 36,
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
    nx: 40, ny: 38, nz: 36,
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
    nx: 38, ny: 38, nz: 36,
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
    nx: 40, ny: 40, nz: 36,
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
  ESTATE_AND_BRANCH_SPECS.map((spec) => createEstateOrRenewalDescriptor(spec))
);
