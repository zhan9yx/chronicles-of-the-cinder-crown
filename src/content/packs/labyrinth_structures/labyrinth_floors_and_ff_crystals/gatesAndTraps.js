/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/gatesAndTraps.js
 * V2 Sculpted Group 3 (8 labyrinth mega-gates, safehouses, campfire shelters & traversal
 * structures) + Group 4 (8 labyrinth traps and mechanical puzzle modules) for
 * `pack_c6_labyrinth_floors_and_ff_crystals`.
 *
 * Strict hygiene:
 * - Zero external IP terms, zero Unicode emoji, zero spaced middle-dots
 * - All Chinese names strictly 2-6 chars; all lore strictly 25-60 chars
 * - Buildings at 0.10m (`<= 0.125m`) with `sculptPitchedGableRoof`, `sculptRecessedWindow`,
 *   relief bronze mega-doors, -2.5m anti-floating skirts, >= 1.6m portals, zero wall noise
 * - Wonders at 0.03125m (`<= 0.035m`) & Traps at 0.025m (`<= 0.035m`).
 */

import {
  LAB_MAT_MATTE,
  LAB_MAT_METAL,
  LAB_MAT_EMISSIVE,
  stampSubterraneanPlinth,
  stampFacetedCrystalPrism,
  stampSteppedBrassGear,
  createLabyrinthEntryDescriptor,
} from './labyrinthVoxelEngine.js';

/* ============================================================================
 * Group 3: 8 Labyrinth Mega-Gates, Safehouses & Traversal Structures
 * ========================================================================== */

// 3A-1. Relief Bronze Boss Mega-Gate (`0.10m`, `foundationVoxels = 25` -> `-2.5m`, `58x74x48`)
function sculptBossBronzeGate(vol) {
  const bVy = vol.foundationVoxels; // 25 (-2.5m plinth)
  stampSubterraneanPlinth(vol, 4, 6, 53, 41, {
    deepRockA: 0x222028,
    deepRockB: 0x2e2b36,
    stratumA: 0x423e4f,
    stratumB: 0x555063,
    trimStone: 0x7d768f,
    floorA: 0x524e5c,
    floorB: 0x666173,
    mossOrAccent: 0x3f6e63,
  });

  // Twin monumental fluted bastion portal towers (West x=6..18, East x=39..51, y=bVy..bVy+34)
  for (const [tx0, tx1] of [[6, 18], [39, 51]]) {
    vol.box(tx0, bVy, 12, tx1, bVy + 34, 34, 0x625c73);
    vol.clearBox(tx0 + 3, bVy, 15, tx1 - 3, bVy + 32, 31);
    vol.box(tx0 - 1, bVy + 16, 11, tx1 + 1, bVy + 18, 35, 0x857e99);
    vol.sculptRecessedWindow({
      axis: 'z',
      sign: 1,
      wallCoord: 34,
      uCenter: (tx0 + tx1) >> 1,
      yBottom: bVy + 21,
      width: 5,
      height: 8,
      frameColor: 0xb8893d,
      glassColor: 0x38bdf8,
      shutterColor: 0x3d6359,
      frameMat: LAB_MAT_METAL,
      glassMat: LAB_MAT_EMISSIVE,
    });
  }

  // Heavy carved stone entablature lintel & full-height pitched stone pediment (`sculptPitchedGableRoof`)
  vol.box(6, bVy + 32, 11, 51, bVy + 38, 35, 0x6d6680);
  vol.sculptPitchedGableRoof({
    x0: 8,
    x1: 49,
    yBase: bVy + 37,
    z0: 12,
    z1: 34,
    overhang: 2,
    pitchSlope: 0.55,
    ridgeAlongZ: false,
    shinglePrimary: 0x474254,
    shingleSecondary: 0x353140,
    trimColor: 0xb8893d,
    gableFillColor: 0x7d768f,
    roofMat: LAB_MAT_MATTE,
    wallMat: LAB_MAT_MATTE,
    trimMat: LAB_MAT_METAL,
  });

  // Double-leaf verdigris-patinated relief bronze mega-doors swung ajar leaving 1.8m+ clear center (x=21..36)
  for (const [dx0, dx1, ringX] of [[18, 21, 21], [36, 39, 36]]) {
    vol.box(dx0, bVy, 18, dx1, bVy + 31, 28, 0x3f6b5e, LAB_MAT_METAL);
    // Raised gilded bronze relief panels & lion knockers
    vol.box(dx0, bVy + 4, 28, dx1, bVy + 13, 29, 0x8c6d3b, LAB_MAT_METAL);
    vol.box(dx0, bVy + 17, 28, dx1, bVy + 27, 29, 0x8c6d3b, LAB_MAT_METAL);
    vol.box(ringX, bVy + 14, 29, ringX, bVy + 16, 30, 0xe3b85f, LAB_MAT_METAL);
  }

  // Three recessed mana-crystal seal sockets in lintel frieze (cyan, violet, amber)
  vol.box(21, bVy + 34, 35, 24, bVy + 37, 36, 0x38bdf8, LAB_MAT_EMISSIVE);
  vol.box(27, bVy + 34, 35, 30, bVy + 37, 36, 0xc084fc, LAB_MAT_EMISSIVE);
  vol.box(33, bVy + 34, 35, 36, bVy + 37, 36, 0xfbbf24, LAB_MAT_EMISSIVE);

  // Flanking bronze guardian flame braziers on forecourt steps
  for (const bx of [10, 44]) {
    vol.box(bx, bVy, 36, bx + 3, bVy + 7, 39, 0x3b404a, LAB_MAT_METAL);
    vol.box(bx + 1, bVy + 8, 37, bx + 2, bVy + 11, 38, 0xff7b24, LAB_MAT_EMISSIVE);
  }
}

// 3A-2. Safehouse Ward Sanctuary Chamber (`0.10m`, `foundationVoxels = 25` -> `-2.5m`, `54x68x52`)
function sculptSafehouseWardStele(vol) {
  const bVy = vol.foundationVoxels;
  stampSubterraneanPlinth(vol, 4, 4, 49, 47, {
    deepRockA: 0x262b34,
    deepRockB: 0x333a47,
    stratumA: 0x475061,
    stratumB: 0x5c677a,
    trimStone: 0x8a94a8,
    floorA: 0x78736a,
    floorB: 0x635f57,
    mossOrAccent: 0x54785a,
  });

  // Dressed ashlar sanctuary chamber walls (x=7..46, z=7..42, y=bVy..bVy+24)
  vol.box(7, bVy, 7, 46, bVy + 24, 42, 0x7d8699);
  vol.clearBox(10, bVy, 10, 43, bVy + 23, 39);
  // Corner dark-stone quoins & brass belt band
  for (const [qx, qz] of [[6, 6], [45, 6], [6, 41], [45, 41]]) {
    vol.box(qx, bVy, qz, qx + 2, bVy + 24, qz + 2, 0x4c5566);
  }
  vol.box(7, bVy + 12, 7, 46, bVy + 13, 42, 0x9c7b3e, LAB_MAT_METAL);
  vol.clearBox(10, bVy + 12, 10, 43, bVy + 13, 39);

  // Unobstructed 2.0m x 2.2m arched front sanctuary doorway (x=17..36 -> 2.0m >= 1.6m!)
  vol.clearBox(17, bVy, 38, 36, bVy + 21, 45);
  vol.box(15, bVy + 21, 42, 38, bVy + 23, 44, 0xb89248, LAB_MAT_METAL);

  // Recessed 2-voxel deep glowing sanctuary windows (`sculptRecessedWindow`)
  for (const [axis, sign, wc, uc] of [
    ['x', -1, 7, 24],
    ['x', 1, 46, 24],
    ['z', -1, 7, 26],
  ]) {
    vol.sculptRecessedWindow({
      axis,
      sign,
      wallCoord: wc,
      uCenter: uc,
      yBottom: bVy + 7,
      width: 6,
      height: 8,
      frameColor: 0xb89248,
      glassColor: 0xfef08a,
      shutterColor: 0x4c5566,
      frameMat: LAB_MAT_METAL,
      glassMat: LAB_MAT_EMISSIVE,
    });
  }

  // Overhanging pitched slate sanctuary roof (`sculptPitchedGableRoof`)
  vol.sculptPitchedGableRoof({
    x0: 7,
    x1: 46,
    yBase: bVy + 23,
    z0: 7,
    z1: 42,
    overhang: 2,
    pitchSlope: 0.62,
    ridgeAlongZ: true,
    shinglePrimary: 0x455063,
    shingleSecondary: 0x343d4d,
    trimColor: 0xb89248,
    gableFillColor: 0x6b7487,
    roofMat: LAB_MAT_MATTE,
    wallMat: LAB_MAT_MATTE,
    trimMat: LAB_MAT_METAL,
  });

  // Central radiant white-gold anti-monster warding stele obelisk + field-repair anvil & supply crates
  vol.box(23, bVy, 21, 30, bVy + 3, 28, 0x4a5261);
  vol.box(25, bVy + 3, 23, 28, bVy + 18, 26, 0xfef3c7, LAB_MAT_EMISSIVE);
  vol.box(24, bVy + 9, 22, 29, bVy + 11, 27, 0xd4a24c, LAB_MAT_METAL);
  vol.box(12, bVy, 13, 16, bVy + 5, 16, 0x373d47, LAB_MAT_METAL);
  vol.box(36, bVy, 13, 41, bVy + 5, 18, 0x856242);
}

// 3B-1. Teleport Waypoint Rune Pad (`0.03125m`, `foundationVoxels = 64` -> `-2.0m`, `36x84x36`)
function sculptTeleportRunePad(vol) {
  const bVy = vol.foundationVoxels; // 64 (-2.0m plinth)
  stampSubterraneanPlinth(vol, 3, 3, 32, 32, {
    deepRockA: 0x1d202e,
    deepRockB: 0x282c40,
    stratumA: 0x363b54,
    stratumB: 0x464d6b,
    trimStone: 0x737d9e,
    floorA: 0x2a2f42,
    floorB: 0x394059,
    mossOrAccent: 0x2d667a,
  });

  // Stepped octagonal obsidian & veinsilver-rune astrolabe platform
  vol.box(6, bVy, 8, 29, bVy + 2, 27, 0x262a3b);
  vol.box(8, bVy, 6, 27, bVy + 2, 29, 0x262a3b);
  vol.box(8, bVy + 2, 10, 27, bVy + 3, 25, 0xc79846, LAB_MAT_METAL);
  vol.box(10, bVy + 3, 10, 25, bVy + 4, 25, 0x31374d);
  // Glowing veinsilver teleport rune cross & inner astrolabe ring
  vol.box(17, bVy + 4, 8, 18, bVy + 4, 27, 0x38bdf8, LAB_MAT_EMISSIVE);
  vol.box(8, bVy + 4, 17, 27, bVy + 4, 18, 0x38bdf8, LAB_MAT_EMISSIVE);
  vol.box(12, bVy + 4, 12, 23, bVy + 4, 12, 0x67e8f9, LAB_MAT_EMISSIVE);
  vol.box(12, bVy + 4, 23, 23, bVy + 4, 23, 0x67e8f9, LAB_MAT_EMISSIVE);

  // Four corner positioning crystal pylons around the waypoint dais
  for (const [px, pz] of [[5, 5], [29, 5], [5, 29], [29, 29]]) {
    vol.box(px - 1, bVy, pz - 1, px + 1, bVy + 8, pz + 1, 0x454c66);
    vol.box(px - 1, bVy + 8, pz - 1, px + 1, bVy + 9, pz + 1, 0xc79846, LAB_MAT_METAL);
    vol.box(px, bVy + 10, pz, px, bVy + 16, pz, 0x67e8f9, LAB_MAT_EMISSIVE);
  }
}

// 3A-3. Bioluminescent Campfire Shelter & Expedition Supply Station (`0.10m`, `-2.5m`, `54x66x52`)
function sculptCampfireSupplyNiche(vol) {
  const bVy = vol.foundationVoxels;
  stampSubterraneanPlinth(vol, 4, 4, 49, 47, {
    deepRockA: 0x2b2722,
    deepRockB: 0x3b352e,
    stratumA: 0x524a41,
    stratumB: 0x665c50,
    trimStone: 0x877b6c,
    floorA: 0x6e6559,
    floorB: 0x595147,
    mossOrAccent: 0x4d734c,
  });

  // Deepwell campfire pavilion stone-and-timber walls (x=7..46, z=7..38, y=bVy..bVy+22)
  vol.box(7, bVy, 7, 46, bVy + 22, 38, 0x756b5e);
  vol.clearBox(10, bVy, 10, 43, bVy + 21, 35);
  // Wide 2.3m open timber-framed expedition portico on +Z (x=15..38 -> 2.4m >= 1.6m!)
  vol.clearBox(15, bVy, 34, 38, bVy + 20, 41);
  for (const px of [13, 39]) {
    vol.box(px, bVy, 38, px + 2, bVy + 22, 40, 0x5c4028);
  }
  vol.box(13, bVy + 20, 38, 40, bVy + 22, 41, 0x785638);
  // Bioluminescent spore-moss roof clusters & hanging supply signboard
  vol.box(41, bVy + 15, 39, 41, bVy + 19, 44, 0xc79846, LAB_MAT_METAL);
  vol.box(9, bVy + 14, 39, 11, bVy + 17, 40, 0x4ade80, LAB_MAT_EMISSIVE);

  // Recessed rear & side warm lantern windows (`sculptRecessedWindow`)
  for (const [axis, sign, wc, uc] of [
    ['z', -1, 7, 26],
    ['x', -1, 7, 22],
    ['x', 1, 46, 22],
  ]) {
    vol.sculptRecessedWindow({
      axis,
      sign,
      wallCoord: wc,
      uCenter: uc,
      yBottom: bVy + 7,
      width: 6,
      height: 7,
      frameColor: 0x5c4028,
      glassColor: 0xffb347,
      shutterColor: 0x4d734c,
      frameMat: LAB_MAT_METAL,
      glassMat: LAB_MAT_EMISSIVE,
    });
  }

  // Overhanging pitched timber-and-mossy-slate gable roof (`sculptPitchedGableRoof`)
  vol.sculptPitchedGableRoof({
    x0: 7,
    x1: 46,
    yBase: bVy + 21,
    z0: 7,
    z1: 39,
    overhang: 2,
    pitchSlope: 0.62,
    ridgeAlongZ: false,
    shinglePrimary: 0x4e5948,
    shingleSecondary: 0x3b4537,
    trimColor: 0x5c4028,
    gableFillColor: 0x6e6559,
    roofMat: LAB_MAT_MATTE,
    wallMat: LAB_MAT_MATTE,
    trimMat: LAB_MAT_METAL,
  });

  // Central stone-ringed glowing campfire hearth + iron tripod + suspended simmering cauldron
  vol.box(22, bVy, 20, 31, bVy + 2, 29, 0x47423d);
  vol.box(24, bVy + 2, 22, 29, bVy + 4, 27, 0xff6b1a, LAB_MAT_EMISSIVE);
  vol.box(22, bVy + 2, 24, 22, bVy + 11, 25, 0x363b42, LAB_MAT_METAL);
  vol.box(31, bVy + 2, 24, 31, bVy + 11, 25, 0x363b42, LAB_MAT_METAL);
  vol.box(22, bVy + 11, 24, 31, bVy + 11, 25, 0x363b42, LAB_MAT_METAL);
  vol.box(25, bVy + 5, 23, 28, bVy + 8, 26, 0x23272e, LAB_MAT_METAL);

  // Expedition supply racks: stacked firewood crate, iron-hooped water casks & resting benches
  vol.box(11, bVy, 12, 17, bVy + 6, 17, 0x87623e);
  vol.box(36, bVy, 12, 41, bVy + 7, 17, 0x63472d);
  vol.box(36, bVy + 3, 12, 41, bVy + 4, 17, 0x454c57, LAB_MAT_METAL);
  vol.box(36, bVy, 21, 41, bVy + 3, 31, 0x7a593a);
}

// 3A-4. Counterweight Iron Portcullis Lift Gate (`0.10m`, `-2.5m`, `54x72x48`)
function sculptPortcullisLiftGate(vol) {
  const bVy = vol.foundationVoxels;
  stampSubterraneanPlinth(vol, 4, 6, 49, 41, {
    deepRockA: 0x252830,
    deepRockB: 0x323640,
    stratumA: 0x454a57,
    stratumB: 0x575d6e,
    trimStone: 0x7a8194,
    floorA: 0x595e6b,
    floorB: 0x484c57,
    mossOrAccent: 0x4c6652,
  });

  // Twin masonry gatehouse piers (x=6..16 & x=37..47) + enclosed upper winch gallery (y=bVy+22..bVy+34)
  for (const [tx0, tx1] of [[6, 16], [37, 47]]) {
    vol.box(tx0, bVy, 13, tx1, bVy + 24, 34, 0x5e6475);
    vol.clearBox(tx0 + 2, bVy, 16, tx1 - 2, bVy + 22, 31);
    vol.sculptRecessedWindow({
      axis: 'z',
      sign: 1,
      wallCoord: 34,
      uCenter: (tx0 + tx1) >> 1,
      yBottom: bVy + 10,
      width: 4,
      height: 7,
      frameColor: 0xb88b3e,
      glassColor: 0x4ade80,
      shutterColor: 0x2e333d,
      frameMat: LAB_MAT_METAL,
      glassMat: LAB_MAT_EMISSIVE,
    });
  }
  // Upper winchhouse bridge spanning over the 2.0m clear roadway (x=17..36 = 2.0m >= 1.6m!)
  vol.box(6, bVy + 23, 12, 47, bVy + 34, 35, 0x6e7587);
  vol.clearBox(9, bVy + 25, 15, 44, bVy + 33, 32);
  vol.sculptPitchedGableRoof({
    x0: 6,
    x1: 47,
    yBase: bVy + 33,
    z0: 12,
    z1: 35,
    overhang: 2,
    pitchSlope: 0.58,
    ridgeAlongZ: false,
    shinglePrimary: 0x383e4a,
    shingleSecondary: 0x292e38,
    trimColor: 0xb88b3e,
    gableFillColor: 0x5e6475,
    roofMat: LAB_MAT_MATTE,
    wallMat: LAB_MAT_MATTE,
    trimMat: LAB_MAT_METAL,
  });

  // Raised spiked black-iron portcullis grate suspended at y = bVy+16..bVy+25
  for (let px = 18; px <= 35; px += 3) {
    vol.box(px, bVy + 16, 23, px + 1, bVy + 25, 24, 0x2e333d, LAB_MAT_METAL);
  }
  vol.box(17, bVy + 18, 23, 36, bVy + 19, 24, 0x2e333d, LAB_MAT_METAL);
  vol.box(17, bVy + 22, 23, 36, bVy + 23, 24, 0xb88b3e, LAB_MAT_METAL);

  // Exterior brass ratchet wheel, counterweight stone box & manual crank lever
  stampSteppedBrassGear(vol, 26, bVy + 29, 36, 4, 'xy', {
    ironDark: 0x2e333d,
    brassMain: 0xb88b3e,
    brassBright: 0xe0b458,
  });
  vol.box(40, bVy + 14, 35, 44, bVy + 21, 37, 0x414652);
  vol.box(42, bVy + 21, 35, 42, bVy + 29, 36, 0x2e333d, LAB_MAT_METAL);
  vol.box(12, bVy + 6, 35, 14, bVy + 10, 37, 0xb88b3e, LAB_MAT_METAL);
}

// 3B-2. Rack-and-Pinion Gear Lift Platform (`0.03125m`, `foundationVoxels = 64` -> `-2.0m`, `34x96x34`)
function sculptGearLiftPlatform(vol) {
  const bVy = vol.foundationVoxels;
  stampSubterraneanPlinth(vol, 3, 3, 30, 30, {
    deepRockA: 0x29272b,
    deepRockB: 0x38353b,
    stratumA: 0x4d4952,
    stratumB: 0x615c66,
    trimStone: 0x87818f,
    floorA: 0x545059,
    floorB: 0x433f47,
    mossOrAccent: 0x785f37,
  });

  const posts = [[6, 6], [27, 6], [6, 27], [27, 27]];
  for (const [px, pz] of posts) {
    vol.box(px - 1, bVy, pz - 1, px + 1, bVy + 26, pz + 1, 0x625e69);
    vol.box(px, bVy + 2, pz + (pz < 16 ? 2 : -2), px, bVy + 25, pz + (pz < 16 ? 2 : -2), 0xc79846, LAB_MAT_METAL);
  }
  vol.box(5, bVy + 26, 5, 28, bVy + 27, 7, 0x3b404a, LAB_MAT_METAL);
  vol.box(5, bVy + 26, 26, 28, bVy + 27, 28, 0x3b404a, LAB_MAT_METAL);
  vol.box(5, bVy + 26, 5, 7, bVy + 27, 28, 0x3b404a, LAB_MAT_METAL);
  vol.box(26, bVy + 26, 5, 28, bVy + 27, 28, 0x3b404a, LAB_MAT_METAL);

  // Oak-and-brass elevator carriage locked onto guide racks (vy = bVy+10..bVy+12)
  vol.box(7, bVy + 10, 7, 26, bVy + 11, 26, 0x785638);
  vol.box(9, bVy + 11, 9, 24, bVy + 11, 24, 0x5e422a);
  vol.box(8, bVy + 12, 8, 25, bVy + 14, 8, 0xb88b3e, LAB_MAT_METAL);
  vol.box(8, bVy + 12, 25, 25, bVy + 14, 25, 0xb88b3e, LAB_MAT_METAL);
  for (const [gx, gz] of [[7, 8], [26, 8], [7, 25], [26, 25]]) {
    vol.box(gx - 1, bVy + 10, gz - 1, gx + 1, bVy + 12, gz + 1, 0xd9a84e, LAB_MAT_METAL);
  }
  // Central mana-crystal battery control pedestal
  vol.box(15, bVy + 12, 15, 18, bVy + 16, 18, 0x3b404a, LAB_MAT_METAL);
  vol.box(16, bVy + 17, 16, 17, bVy + 20, 17, 0x38bdf8, LAB_MAT_EMISSIVE);
}

// 3A-5. Polychrome Relief Vaulted Arcade Corridor (`0.10m`, `-2.5m`, `54x68x54`)
function sculptReliefVaultCorridor(vol) {
  const bVy = vol.foundationVoxels;
  stampSubterraneanPlinth(vol, 4, 4, 49, 49, {
    deepRockA: 0x2d2936,
    deepRockB: 0x3b3647,
    stratumA: 0x4f495e,
    stratumB: 0x635c75,
    trimStone: 0x948ca8,
    floorA: 0x7d768c,
    floorB: 0x666075,
    mossOrAccent: 0x8c6d3b,
  });

  // West (x=7..14) & East (x=39..46) colonnaded relief walls framing a wide 2.4m thoroughfare (x=15..38)
  for (const [wx0, wx1, sign] of [[7, 14, -1], [39, 46, 1]]) {
    vol.box(wx0, bVy, 6, wx1, bVy + 24, 47, 0x78718a);
    vol.clearBox(wx0 + 2, bVy, 9, wx1 - 2, bVy + 22, 44);
    const innerX = sign < 0 ? 15 : 38;
    for (const pz of [7, 16, 26, 36, 45]) {
      vol.box(innerX, bVy, pz, innerX, bVy + 24, pz + 2, 0x9e96b3);
    }
    // Recessed polychrome bronze & azure mining-relief mural panels inside arcade bays
    const murX = sign < 0 ? 14 : 39;
    for (const mz of [11, 20, 30, 39]) {
      vol.box(murX, bVy + 5, mz, murX, bVy + 15, mz + 4, 0x1e3a8a);
      vol.box(murX, bVy + 8, mz + 1, murX, bVy + 12, mz + 3, 0xd4a24c, LAB_MAT_METAL);
    }
    // Exterior recessed crystal windows (`sculptRecessedWindow`)
    for (const wz of [18, 34]) {
      vol.sculptRecessedWindow({
        axis: 'x',
        sign,
        wallCoord: sign < 0 ? 7 : 46,
        uCenter: wz,
        yBottom: bVy + 8,
        width: 5,
        height: 8,
        frameColor: 0xc79846,
        glassColor: 0x7dd3fc,
        shutterColor: 0x5c566e,
        frameMat: LAB_MAT_METAL,
        glassMat: LAB_MAT_EMISSIVE,
      });
    }
  }

  // Vaulted stone arch tie-beams & full-height pitched gallery roof (`sculptPitchedGableRoof`)
  for (const az of [7, 26, 45]) {
    vol.box(7, bVy + 22, az, 46, bVy + 24, az + 2, 0x857e99);
  }
  vol.sculptPitchedGableRoof({
    x0: 7,
    x1: 46,
    yBase: bVy + 23,
    z0: 6,
    z1: 47,
    overhang: 2,
    pitchSlope: 0.60,
    ridgeAlongZ: true,
    shinglePrimary: 0x4f495e,
    shingleSecondary: 0x3b3647,
    trimColor: 0xc79846,
    gableFillColor: 0x78718a,
    roofMat: LAB_MAT_MATTE,
    wallMat: LAB_MAT_MATTE,
    trimMat: LAB_MAT_METAL,
  });

  // Interior crystal wall-sconces along pilasters
  for (const sz of [17, 37]) {
    vol.box(16, bVy + 13, sz, 16, bVy + 14, sz, 0xc79846, LAB_MAT_METAL);
    vol.set(16, bVy + 15, sz, 0x7dd3fc, LAB_MAT_EMISSIVE);
    vol.box(37, bVy + 13, sz, 37, bVy + 14, sz, 0xc79846, LAB_MAT_METAL);
    vol.set(37, bVy + 15, sz, 37, bVy + 15, sz, 0x7dd3fc, LAB_MAT_EMISSIVE);
  }
}

// 3B-3. Broken Bridge Wind-Rune Springpad (`0.03125m`, `foundationVoxels = 64` -> `-2.0m`, `34x86x36`)
function sculptBrokenBridgeSpringpad(vol) {
  const bVy = vol.foundationVoxels;
  stampSubterraneanPlinth(vol, 3, 3, 30, 32, {
    deepRockA: 0x2b2d36,
    deepRockB: 0x373a45,
    stratumA: 0x4b4f5e,
    stratumB: 0x5f6475,
    trimStone: 0x8c92a6,
    floorA: 0x737787,
    floorB: 0x5c606e,
    mossOrAccent: 0x4d7558,
  });
  vol.box(4, bVy - 6, 4, 29, bVy - 1, 15, 0);

  vol.box(7, bVy, 16, 9, bVy + 8, 30, 0x7d8294);
  vol.box(24, bVy, 16, 26, bVy + 8, 30, 0x7d8294);

  vol.box(10, bVy, 19, 23, bVy + 2, 27, 0x434954, LAB_MAT_METAL);
  for (let s = 0; s <= 14; s += 2) {
    const vz = 19 - s;
    const vy = bVy + 1 + (s >> 1);
    vol.box(11, vy, vz - 1, 22, vy + 1, vz, (s & 2) === 0 ? 0x825c3a : 0x66472c);
    if (s >= 12) {
      vol.box(11, vy + 2, vz - 1, 22, vy + 2, vz, 0xd4a44e, LAB_MAT_METAL);
    }
  }

  vol.box(13, bVy, 14, 20, bVy + 4, 17, 0x3b414d, LAB_MAT_METAL);
  vol.box(14, bVy + 4, 11, 19, bVy + 6, 14, 0x38bdf8, LAB_MAT_EMISSIVE);
  for (let c = 0; c <= 6; c += 1) {
    vol.box(10, bVy + 3 + (c >> 1), 17 - c, 10, bVy + 4 + (c >> 1), 17 - c, 0x353b45, LAB_MAT_METAL);
    vol.box(23, bVy + 3 + (c >> 1), 17 - c, 23, bVy + 4 + (c >> 1), 17 - c, 0x353b45, LAB_MAT_METAL);
  }
}

/* ============================================================================
 * Group 4: 8 Labyrinth Traps & Mechanical Modules (0.025m <= 0.035m, y = 0 grounded)
 * ========================================================================== */

function sculptRockfallPressurePlate(vol) {
  // Cut-stone corridor floor frame & recessed brass spring mechanism pit (vy = 0..8)
  vol.box(2, 0, 2, 23, 3, 23, 0x424652);
  vol.box(4, 3, 4, 21, 4, 21, 0x5a5f6e);
  vol.clearBox(6, 2, 6, 19, 4, 19);
  // Pale stone-dust telltale rim & 4 exposed brass coil-spring corner pins
  vol.box(5, 4, 5, 20, 4, 20, 0xa8a296);
  vol.clearBox(7, 4, 7, 18, 4, 18);
  for (const [px, pz] of [[6, 6], [18, 6], [6, 18], [18, 18]]) {
    vol.box(px, 2, pz, px + 1, 6, pz + 1, 0xc99642);
  }
  // Proud stepped central trigger slab etched with recessed chevron runes & amber warning sigil
  vol.box(7, 4, 7, 18, 6, 18, 0x8f897d);
  vol.box(9, 6, 9, 16, 7, 16, 0xa39d90);
  vol.box(12, 7, 8, 13, 7, 17, 0x5c564b);
  vol.box(8, 7, 12, 17, 7, 13, 0x5c564b);
  vol.box(11, 7, 11, 14, 8, 14, 0xf59e0b, LAB_MAT_EMISSIVE);
  vol.box(3, 4, 3, 4, 4, 5, 0x52734d);
}

function sculptFirejetBeastWall(vol) {
  // Ashlar masonry wall niche & scorched hearth-soot floor apron (vy = 0..23)
  vol.box(2, 0, 2, 21, 2, 19, 0x4e4a54);
  vol.box(5, 2, 12, 18, 2, 18, 0x24201e);
  vol.box(2, 2, 2, 21, 22, 8, 0x615c69);
  vol.box(2, 2, 2, 4, 22, 10, 0x787282);
  vol.box(19, 2, 2, 21, 22, 10, 0x787282);
  vol.box(2, 20, 2, 21, 23, 11, 0x8a8396);

  // Roaring red-bronze lion relief head projecting on +Z face
  vol.box(6, 6, 8, 17, 18, 11, 0x8c5332);
  vol.box(7, 8, 11, 16, 16, 14, 0xb56c3f);
  vol.box(7, 16, 11, 16, 18, 15, 0xd49b4b);
  vol.box(8, 9, 14, 9, 11, 15, 0xe2c792);
  vol.box(14, 9, 14, 15, 11, 15, 0xe2c792);
  // Incandescent pilot-flame nozzle inside roaring maw + copper naphtha feed pipe & shutoff wheel
  vol.box(9, 9, 11, 14, 13, 14, 0xff5514, LAB_MAT_EMISSIVE);
  vol.box(11, 2, 8, 12, 6, 10, 0x9e5834);
  vol.box(15, 4, 9, 17, 6, 10, 0xd49b4b);
}

function sculptPendulumBladeSlot(vol) {
  // Slotted stone corridor base with black-iron blade track & scrape marks
  vol.box(2, 0, 3, 25, 3, 18, 0x585d6b);
  vol.box(5, 3, 9, 22, 3, 11, 0x22262e);
  vol.box(6, 3, 8, 21, 3, 8, 0x9ca3af);

  // Twin braced stone-and-iron gallows arch piers framing the swinging scythe slot
  vol.box(3, 3, 6, 6, 27, 15, 0x484d5c);
  vol.box(21, 3, 6, 24, 27, 15, 0x484d5c);
  vol.box(3, 25, 5, 24, 28, 16, 0x363c47);

  // Overhead brass escapement gear, forged-iron pendulum shaft & double-edged crescent steel scythe
  stampSteppedBrassGear(vol, 13, 26, 16, 3, 'xy', {
    ironDark: 0x22262e,
    brassMain: 0xc79846,
    brassBright: 0xfacc15,
  });
  vol.box(12, 10, 10, 15, 25, 11, 0x3b414d);
  vol.box(7, 6, 10, 20, 10, 11, 0x94a3b8);
  vol.box(5, 5, 10, 22, 7, 11, 0xe2e8f0);
  vol.box(12, 26, 15, 15, 27, 16, 0xef4444, LAB_MAT_EMISSIVE);
}

function sculptPoisonDartWall(vol) {
  // Carved pilastered stone wall segment + floor slab with tensioned low copper tripwire
  vol.box(2, 0, 2, 21, 2, 19, 0x4e525e);
  vol.box(2, 2, 3, 21, 21, 8, 0x686d7d);
  vol.box(2, 2, 2, 4, 21, 10, 0x828899);
  vol.box(19, 2, 2, 21, 21, 10, 0x828899);
  vol.box(2, 19, 2, 21, 21, 10, 0x969cb0);

  // Three staggered rows of recessed dark honeycomb dart embrasures stained with venom moss
  for (const ry of [6, 11, 16]) {
    for (const rx of [6, 11, 16]) {
      vol.box(rx - 1, ry - 1, 8, rx + 1, ry + 1, 9, 0x3a3f4d);
      vol.set(rx, ry, 9, 0x171920);
      vol.set(rx + 1, ry - 1, 9, 0x4d7c42);
      vol.set(rx - 1, ry, 9, 0x9333ea, LAB_MAT_EMISSIVE);
    }
  }

  // Low brass tripwire pegs & tensioned copper wire stretched across z = 15 at ankle height
  vol.box(4, 2, 15, 5, 5, 16, 0xc79846);
  vol.box(18, 2, 15, 19, 5, 16, 0xc79846);
  vol.box(5, 3, 15, 18, 3, 15, 0xb87333);
}

function sculptFlipSpikeGrate(vol) {
  vol.box(1, 0, 1, 20, 6, 20, 0x525766);
  vol.clearBox(4, 2, 4, 17, 6, 17);
  vol.box(3, 6, 3, 18, 6, 18, 0x787f91);
  vol.clearBox(4, 6, 4, 17, 6, 17);

  for (const sx of [5, 8, 12, 15]) {
    for (const sz of [5, 8, 12, 15]) {
      vol.box(sx, 2, sz, sx, 3, sz, 0x3b414d);
      vol.set(sx, 4, sz, 0xcbd5e1);
      vol.set(sx, 5, sz, 0x4ade80, LAB_MAT_EMISSIVE);
    }
  }

  // Central brass pivot trunnion bar + tilted cast-iron floor grate bars
  vol.box(3, 5, 10, 18, 6, 11, 0xc79846);
  vol.box(2, 6, 2, 3, 6, 4, 0x4f7549);
  for (let gx = 5; gx <= 16; gx += 2) {
    vol.box(gx, 4, 5, gx, 5, 9, 0x2e3440);
    vol.box(gx, 6, 12, gx, 7, 16, 0x2e3440);
  }
}

function sculptRuneChainPillar(vol) {
  vol.box(3, 0, 3, 18, 3, 18, 0x222530);
  vol.box(5, 3, 5, 16, 5, 16, 0x323747);
  vol.box(7, 5, 6, 14, 22, 15, 0x2d3142);
  vol.box(6, 5, 7, 15, 22, 14, 0x2d3142);

  // Recessed glowing violet binding rune grooves
  for (const ry of [8, 13, 18]) {
    vol.box(10, ry, 6, 11, ry + 1, 15, 0xa855f7, LAB_MAT_EMISSIVE);
    vol.box(6, ry, 10, 15, ry + 1, 11, 0xa855f7, LAB_MAT_EMISSIVE);
  }

  // Coiled barbed forged-iron chains wrapping bollard & anchored to corner bollards
  for (const cy of [7, 12, 17]) {
    vol.box(5, cy, 6, 16, cy, 6, 0x4b5363);
    vol.box(5, cy, 15, 16, cy, 15, 0x4b5363);
    vol.box(5, cy, 6, 5, cy, 15, 0x4b5363);
    vol.box(16, cy, 6, 16, cy, 15, 0x4b5363);
  }
  vol.box(4, 3, 4, 5, 7, 6, 0x4b5363);
  vol.box(16, 3, 15, 17, 7, 17, 0x4b5363);

  vol.box(7, 22, 7, 14, 23, 14, 0xc79846);
  stampFacetedCrystalPrism(vol, 10, 23, 10, 7, 2, {
    collarDark: 0x2d1f2d,
    collarTrim: 0xc79846,
    crystalDeep: 0xb91c1c,
    crystalMid: 0xef4444,
    crystalTip: 0xfecaca,
  });
}

function sculptMiasmaVentNozzle(vol) {
  // Clean mossy swamp-stone flange base & sulfur-crusted bronze pipe neck (zero checkerboard noise)
  vol.box(2, 0, 2, 19, 2, 19, 0x3b4a3e);
  vol.box(4, 2, 4, 17, 4, 17, 0x4e6149);
  vol.box(6, 4, 6, 15, 6, 15, 0x6e693b);
  vol.box(7, 6, 7, 14, 11, 14, 0x5c6e49);

  // Bulbous perforated bronze miasma valve cap with clean horizontal sulfur bands & violet dew ports
  vol.box(5, 11, 6, 16, 14, 15, 0x6b784e);
  vol.box(6, 11, 5, 15, 14, 16, 0x6b784e);
  vol.box(6, 12, 5, 15, 12, 16, 0xa3a83b);
  vol.box(7, 15, 7, 14, 17, 14, 0x5c6e49);
  for (const [dx, dz] of [[5, 10], [16, 10], [10, 5], [10, 16]]) {
    vol.box(dx, 13, dz, dx, 14, dz + 1, 0xc084fc, LAB_MAT_EMISSIVE);
  }
  vol.box(9, 17, 9, 12, 19, 12, 0x84cc16, LAB_MAT_EMISSIVE);
}

function sculptTrapDecoyChest(vol) {
  // Cut-stone dungeon plinth under decoy chest
  vol.box(2, 0, 2, 21, 2, 19, 0x454957);
  vol.box(4, 2, 4, 19, 3, 17, 0x585d6e);

  // Crimson-lacquered oak treasure chest body & stepped barrel-vaulted lid (x=5..18, y=3..14, z=7..15)
  vol.box(5, 3, 7, 18, 9, 15, 0x7f2626);
  vol.box(5, 10, 7, 18, 12, 15, 0x992e2e);
  vol.box(6, 13, 8, 17, 14, 14, 0xb33939);

  // Gleaming brass straps, side carry rings & oversized false front lock escutcheon (+Z)
  for (const bx of [5, 11, 18]) {
    vol.box(bx, 3, 7, bx, 13, 15, 0xd4a44e);
  }
  vol.box(4, 7, 10, 4, 9, 12, 0xc79846);
  vol.box(19, 7, 10, 19, 9, 12, 0xc79846);
  vol.box(10, 7, 15, 13, 11, 16, 0xfacc15);

  // Scout telltale on rear (-Z at z=3..6): brass poison-needle magazine, exhaust louvers & steel trip-cable
  vol.box(8, 3, 5, 15, 8, 6, 0x363b47);
  vol.box(9, 6, 4, 10, 7, 5, 0x4ade80, LAB_MAT_EMISSIVE);
  vol.box(13, 6, 4, 14, 7, 5, 0x4ade80, LAB_MAT_EMISSIVE);
  vol.box(11, 2, 2, 12, 4, 5, 0x94a3b8);
}

export const GATES_AND_TRAPS_SPECS = [
  // Group 3: 8 Labyrinth Mega-Gates, Safehouses & Traversal Structures
  {
    ownerNum: 613,
    id: 'c6_lab_boss_bronze_gate',
    name: '首领青铜门',
    nameEn: 'Boss Chamber Relief Bronze Gate',
    lore: '巨型切石门框内嵌双扇绿锈青铜浮雕重门，门楣镶有三枚魔晶插槽，凑齐本层共鸣晶核方可推动沉重门枢。',
    category: 'building',
    baseClass: 'LabyrinthInhabitedStructureBase',
    buildingRole: 'labyrinth_boss_gate',
    doorClearWidthM: 2.0,
    doorClearHeightM: 3.1,
    wallHeightM: 3.8,
    tags: ['labyrinth', 'boss_gate', 'bronze_relief', 'crystal_lock'],
    voxelSize: 0.10,
    sx: 58,
    sy: 74,
    sz: 48,
    foundationVoxels: 25,
    declaredPrimitives: 185,
    declaredVertices: 14500,
    socketRole: 'socket_seal_cores',
    actionId: 'unlock_boss_bronze_gate',
    sculptFn: sculptBossBronzeGate,
  },
  {
    ownerNum: 614,
    id: 'c6_lab_safehouse_ward_stele',
    name: '安全屋石碑',
    nameEn: 'Safehouse Ward Sanctuary Chamber',
    lore: '厚石拱室中央竖立刻满驱魔纹路的暖白方碑，微光笼罩范围内魔物不敢窥伺，石台旁留有先遣队修补铁砧。',
    category: 'building',
    baseClass: 'LabyrinthInhabitedStructureBase',
    buildingRole: 'labyrinth_safehouse',
    doorClearWidthM: 2.0,
    doorClearHeightM: 2.2,
    wallHeightM: 2.6,
    tags: ['labyrinth', 'safehouse', 'ward_stele', 'rest_sanctuary'],
    voxelSize: 0.10,
    sx: 54,
    sy: 68,
    sz: 52,
    foundationVoxels: 25,
    declaredPrimitives: 170,
    declaredVertices: 13500,
    socketRole: 'touch_ward_stele',
    actionId: 'rest_and_save_at_stele',
    sculptFn: sculptSafehouseWardStele,
  },
  {
    ownerNum: 615,
    id: 'c6_lab_teleport_rune_pad',
    name: '迷宫传送盘',
    nameEn: 'Labyrinth Waypoint Teleport Pad',
    lore: '双层阶梯黑石圆台凹槽灌注秘银导魔浆，四隅短柱托起青色定位晶尖，站定中心踩亮外圈刻度即可折返地表。',
    category: 'biome_wonder',
    baseClass: 'LabyrinthInhabitedStructureBase',
    tags: ['labyrinth', 'teleport_pad', 'waypoint', 'mithril_rune'],
    voxelSize: 0.03125,
    sx: 36,
    sy: 84,
    sz: 36,
    foundationVoxels: 64,
    declaredPrimitives: 140,
    declaredVertices: 5600,
    socketRole: 'step_teleport_pad',
    actionId: 'activate_stratum_waypoint',
    sculptFn: sculptTeleportRunePad,
  },
  {
    ownerNum: 616,
    id: 'c6_lab_campfire_supply_niche',
    name: '营火补给龛',
    nameEn: 'Alcove Campfire and Supply Niche',
    lore: '避风背水石龛内垒着带铁吊锅的余烬火塘，墙边码放防潮干柴箱与净水木桶，是深层整备炊煮的可靠歇脚点。',
    category: 'building',
    baseClass: 'LabyrinthInhabitedStructureBase',
    buildingRole: 'labyrinth_campfire_niche',
    doorClearWidthM: 2.2,
    doorClearHeightM: 2.1,
    wallHeightM: 2.5,
    tags: ['labyrinth', 'campfire_niche', 'supply_cache', 'cooking_pot'],
    voxelSize: 0.10,
    sx: 54,
    sy: 66,
    sz: 52,
    foundationVoxels: 25,
    declaredPrimitives: 165,
    declaredVertices: 13500,
    socketRole: 'cook_at_campfire',
    actionId: 'prepare_labyrinth_rations',
    sculptFn: sculptCampfireSupplyNiche,
  },
  {
    ownerNum: 617,
    id: 'c6_lab_portcullis_lift_gate',
    name: '铁栅升降闸',
    nameEn: 'Counterweight Iron Portcullis Gate',
    lore: '石砌券洞上方暗藏配重石箱与黄铜止逆棘轮，扳动侧壁铁柄可升起尖齿黑铁闸门，卡死插销能阻断追兵合围。',
    category: 'building',
    baseClass: 'LabyrinthInhabitedStructureBase',
    buildingRole: 'labyrinth_portcullis_gate',
    doorClearWidthM: 2.0,
    doorClearHeightM: 2.3,
    wallHeightM: 3.5,
    tags: ['labyrinth', 'portcullis', 'lift_gate', 'ratchet_winch'],
    voxelSize: 0.10,
    sx: 54,
    sy: 72,
    sz: 48,
    foundationVoxels: 25,
    declaredPrimitives: 175,
    declaredVertices: 14000,
    socketRole: 'pull_winch_lever',
    actionId: 'toggle_iron_portcullis',
    sculptFn: sculptPortcullisLiftGate,
  },
  {
    ownerNum: 618,
    id: 'c6_lab_gear_lift_platform',
    name: '齿轮升降台',
    nameEn: 'Rack-and-Pinion Gear Lift Platform',
    lore: '四根铁箍石柱夹持竖向齿条导轨，橡木载台四角咬合黄铜驱动齿轮，插入魔晶电池即可平稳跨越断层竖井。',
    category: 'biome_wonder',
    baseClass: 'LabyrinthInhabitedStructureBase',
    tags: ['labyrinth', 'gear_elevator', 'lift_platform', 'vertical_shaft'],
    voxelSize: 0.03125,
    sx: 34,
    sy: 96,
    sz: 34,
    foundationVoxels: 64,
    declaredPrimitives: 165,
    declaredVertices: 5600,
    socketRole: 'insert_lift_cell',
    actionId: 'operate_gear_elevator',
    sculptFn: sculptGearLiftPlatform,
  },
  {
    ownerNum: 619,
    id: 'c6_lab_relief_vault_corridor',
    name: '浮雕拱廊段',
    nameEn: 'Polychrome Relief Vaulted Arcade',
    lore: '双排壁柱托起彩绘阶梯石拱顶，侧壁深雕古代工匠采晶壁画并挂有晶石壁灯，踢脚石缝偶藏暗格机关拉环。',
    category: 'building',
    baseClass: 'LabyrinthInhabitedStructureBase',
    buildingRole: 'labyrinth_vault_corridor',
    doorClearWidthM: 2.2,
    doorClearHeightM: 2.3,
    wallHeightM: 2.6,
    tags: ['labyrinth', 'vaulted_corridor', 'polychrome_relief', 'crystal_sconce'],
    voxelSize: 0.10,
    sx: 54,
    sy: 68,
    sz: 54,
    foundationVoxels: 25,
    declaredPrimitives: 175,
    declaredVertices: 14500,
    socketRole: 'search_mural_seam',
    actionId: 'inspect_corridor_frieze',
    sculptFn: sculptReliefVaultCorridor,
  },
  {
    ownerNum: 620,
    id: 'c6_lab_broken_bridge_springpad',
    name: '断桥跳板台',
    nameEn: 'Broken Bridge Wind-Rune Springpad',
    lore: '坍塌石桥残墩前端架设铁链配重木跳板，板底嵌有蓄压风符青晶，助跑踏中末端铜扣可借气浪跃过深渊裂隙。',
    category: 'biome_wonder',
    baseClass: 'LabyrinthInhabitedStructureBase',
    tags: ['labyrinth', 'broken_bridge', 'wind_springpad', 'chasm_jump'],
    voxelSize: 0.03125,
    sx: 34,
    sy: 86,
    sz: 36,
    foundationVoxels: 64,
    declaredPrimitives: 155,
    declaredVertices: 5600,
    socketRole: 'leap_wind_ramp',
    actionId: 'vault_across_chasm',
    sculptFn: sculptBrokenBridgeSpringpad,
  },

  // Group 4: 8 Labyrinth Traps & Mechanical Modules (0.025m <= 0.035m)
  {
    ownerNum: 621,
    id: 'c6_lab_rockfall_pressure_plate',
    name: '落石压力板',
    nameEn: 'Rockfall Trigger Pressure Plate',
    lore: '略高于周遭地砖半指的浅灰方石板，四角缝隙积有细碎石粉，用铁钎楔死板下铜簧即可切断头顶落石翻板。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    requiredGuildPlateRank: 'F',
    isTrapTrigger: true,
    tags: ['labyrinth', 'trap', 'pressure_plate', 'rockfall_trigger', 'disarmable'],
    voxelSize: 0.025,
    sx: 26,
    sy: 10,
    sz: 26,
    foundationVoxels: 0,
    declaredPrimitives: 36,
    declaredVertices: 2400,
    socketRole: 'wedge_brass_spring',
    actionId: 'disarm_pressure_plate',
    sculptFn: sculptRockfallPressurePlate,
  },
  {
    ownerNum: 622,
    id: 'c6_lab_firejet_beast_wall',
    name: '喷火兽首墙',
    nameEn: 'Flame-Jet Bronze Beast Wall',
    lore: '石墙龛内凸出张口咆哮的赤铜狮首喷嘴，颌下火油管在激发前会传出轻微沸腾声，贴地翻滚可避开扇形火舌。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    requiredGuildPlateRank: 'E',
    isTrapTrigger: true,
    tags: ['labyrinth', 'trap', 'flame_jet', 'bronze_beast', 'fire_hazard'],
    voxelSize: 0.025,
    sx: 24,
    sy: 25,
    sz: 22,
    foundationVoxels: 0,
    declaredPrimitives: 48,
    declaredVertices: 2800,
    socketRole: 'crimped_oil_pipe',
    actionId: 'shut_naphtha_valve',
    sculptFn: sculptFirejetBeastWall,
  },
  {
    ownerNum: 623,
    id: 'c6_lab_pendulum_blade_slot',
    name: '摆锤利刃槽',
    nameEn: 'Pendulum Scythe Blade Slot',
    lore: '地砖中央开有狭窄黑铁滑槽，上方石梁垂挂双面开刃的弧形钢斧，观察槽沿刮痕长短便能判清刀锋摆动极限。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    requiredGuildPlateRank: 'D',
    isTrapTrigger: true,
    tags: ['labyrinth', 'trap', 'pendulum_blade', 'scythe_slot', 'timing_hazard'],
    voxelSize: 0.025,
    sx: 28,
    sy: 32,
    sz: 22,
    foundationVoxels: 0,
    declaredPrimitives: 52,
    declaredVertices: 3200,
    socketRole: 'jam_pendulum_axle',
    actionId: 'lock_pendulum_scythe',
    sculptFn: sculptPendulumBladeSlot,
  },
  {
    ownerNum: 624,
    id: 'c6_lab_poison_dart_wall',
    name: '毒箭射孔墙',
    nameEn: 'Poison Dart Embrasure Wall',
    lore: '浮雕砖缝间暗藏三排沾有紫绿苔渍的蜂窝圆孔，扯断贴地铜丝会触发机括齐射，举厚木盾斜挡或塞泥可破除。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    requiredGuildPlateRank: 'E',
    isTrapTrigger: true,
    tags: ['labyrinth', 'trap', 'poison_dart', 'tripwire', 'wall_embrasure'],
    voxelSize: 0.025,
    sx: 24,
    sy: 24,
    sz: 22,
    foundationVoxels: 0,
    declaredPrimitives: 48,
    declaredVertices: 2800,
    socketRole: 'snip_copper_wire',
    actionId: 'disarm_dart_tripwire',
    sculptFn: sculptPoisonDartWall,
  },
  {
    ownerNum: 625,
    id: 'c6_lab_flip_spike_grate',
    name: '翻转地刺格',
    nameEn: 'Pivoting Iron Spike Floor Grate',
    lore: '看似寻常的铸铁排水方格仅靠中轴活页支撑，重心偏踏一侧便会瞬间翻转露出坑底淬毒钢刺，宜踩边框石梁。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    requiredGuildPlateRank: 'E',
    isTrapTrigger: true,
    tags: ['labyrinth', 'trap', 'spike_pit', 'flip_grate', 'floor_hazard'],
    voxelSize: 0.025,
    sx: 22,
    sy: 10,
    sz: 22,
    foundationVoxels: 0,
    declaredPrimitives: 52,
    declaredVertices: 3000,
    socketRole: 'pin_grate_trunnion',
    actionId: 'brace_pivoting_grate',
    sculptFn: sculptFlipSpikeGrate,
  },
  {
    ownerNum: 626,
    id: 'c6_lab_rune_chain_pillar',
    name: '符文锁链柱',
    nameEn: 'Arcane Ward Chain Binding Pillar',
    lore: '刻有紫光束缚铭文的六棱黑石短柱，柱身缠绕带倒钩的导魔铁链，击碎顶端红晶核心可一并瘫痪相连封门锁。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    requiredGuildPlateRank: 'D',
    isTrapTrigger: true,
    tags: ['labyrinth', 'trap', 'binding_chains', 'rune_pillar', 'seal_node'],
    voxelSize: 0.025,
    sx: 22,
    sy: 34,
    sz: 22,
    foundationVoxels: 0,
    declaredPrimitives: 54,
    declaredVertices: 3200,
    socketRole: 'shatter_crimson_cap',
    actionId: 'sever_ward_chain_seal',
    sculptFn: sculptRuneChainPillar,
  },
  {
    ownerNum: 627,
    id: 'c6_lab_miasma_vent_nozzle',
    name: '毒雾喷发口',
    nameEn: 'Corrosive Miasma Vent Nozzle',
    lore: '覆满黄绿硫垢的青铜多孔菌状气阀，底部连通腐殖毒沼暗管，气孔边缘凝结紫露时须屏息绕行或投火引燃。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    requiredGuildPlateRank: 'D',
    isTrapTrigger: true,
    tags: ['labyrinth', 'trap', 'miasma_vent', 'poison_gas', 'sulfur_valve'],
    voxelSize: 0.025,
    sx: 22,
    sy: 22,
    sz: 22,
    foundationVoxels: 0,
    declaredPrimitives: 56,
    declaredVertices: 3200,
    socketRole: 'plug_miasma_valve',
    actionId: 'seal_toxic_gas_nozzle',
    sculptFn: sculptMiasmaVentNozzle,
  },
  {
    ownerNum: 628,
    id: 'c6_lab_trap_decoy_chest',
    name: '机关诱饵箱',
    nameEn: 'Spring-Trap Decoy Treasure Chest',
    lore: '镶着亮黄铜角与假锁眼的朱漆橡木宝箱，箱底暗连绊发钢索与毒针匣，老练斥候开箱前必先探查背板排风孔。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    requiredGuildPlateRank: 'D',
    alignmentAspect: 'cursed',
    isTrapTrigger: true,
    tags: ['labyrinth', 'trap', 'decoy_chest', 'needle_box', 'scout_check'],
    voxelSize: 0.025,
    sx: 24,
    sy: 18,
    sz: 22,
    foundationVoxels: 0,
    declaredPrimitives: 46,
    declaredVertices: 2800,
    socketRole: 'inspect_rear_vent',
    actionId: 'disarm_decoy_chest_needle',
    sculptFn: sculptTrapDecoyChest,
  },
];

export const GATES_AND_TRAPS_ENTRIES = Object.freeze(
  GATES_AND_TRAPS_SPECS.map((spec) => createLabyrinthEntryDescriptor(spec))
);
