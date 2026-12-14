/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/floorBiomesAndCrystals.js
 * Group 1 (6 multi-color labyrinth floor biome dioramas) + Group 2 (6 mana crystal ruin cores)
 * for pack_c6_labyrinth_floors_and_ff_crystals.
 *
 * Strict hygiene:
 * - Zero external IP terms, zero Unicode emoji, zero spaced middle-dots
 * - All Chinese names strictly 2-6 chars; all lore strictly 25-60 chars
 * - Zero smooth primitives; 100% stepped micro-voxel greedy meshes
 */

import {
  LAB_MAT_MATTE,
  LAB_MAT_METAL,
  LAB_MAT_EMISSIVE,
  hashLab3,
  stampSubterraneanPlinth,
  stampFacetedCrystalPrism,
  stampSteppedBrassGear,
  stampGlowUmbrellaMushroom,
  createLabyrinthEntryDescriptor,
} from './labyrinthVoxelEngine.js';

/* ============================================================================
 * Group 1: 6 Differentiated Labyrinth Floor Ecology Dioramas (biome_wonder)
 * ========================================================================== */

function sculptCrystalVeinStratum(vol) {
  const bVy = vol.foundationVoxels; // 10 (-2.5m plinth)
  stampSubterraneanPlinth(vol, 2, 2, 41, 41, {
    deepRockA: 0x241f38,
    deepRockB: 0x2f294a,
    stratumA: 0x3b355c,
    stratumB: 0x4b4373,
    trimStone: 0x625a8c,
    floorA: 0x343852,
    floorB: 0x434868,
    mossOrAccent: 0x2d6a78,
  });

  // Stepped purple-slate upper mining terrace on North-West quadrant
  vol.box(3, bVy, 4, 22, bVy + 5, 22, (vx, vy, vz) =>
    ((hashLab3(vx >> 1, vy, vz >> 1) & 1) === 0 ? 0x3f3861 : 0x514878)
  );
  vol.box(22, bVy, 10, 26, bVy + 2, 18, 0x625a8c);

  // Dwarven oak sleeper & forged-iron minecart rail curving across lower floor
  for (let vx = 6; vx <= 37; vx += 3) {
    vol.box(vx, bVy, 28, vx + 1, bVy, 33, 0x6e4e34, LAB_MAT_MATTE);
  }
  vol.box(5, bVy + 1, 29, 38, bVy + 1, 29, 0x737c8c, LAB_MAT_METAL);
  vol.box(5, bVy + 1, 32, 38, bVy + 1, 32, 0x737c8c, LAB_MAT_METAL);

  // Brass miner assay lantern post beside track
  vol.box(35, bVy, 25, 35, bVy + 6, 25, 0x4a525e, LAB_MAT_METAL);
  vol.set(35, bVy + 6, 26, 0xc79846, LAB_MAT_METAL);
  vol.set(35, bVy + 5, 26, 0xffcf70, LAB_MAT_EMISSIVE);

  // Soaring violet-magenta & sky-cyan refractive prism veins
  const cyanPrism = {
    collarDark: 0x26233b,
    collarTrim: 0x495c78,
    crystalDeep: 0x0e7490,
    crystalMid: 0x22d3ee,
    crystalTip: 0xa5f3fc,
  };
  const violetPrism = {
    collarDark: 0x2a1f3d,
    collarTrim: 0x5b467a,
    crystalDeep: 0x6d28d9,
    crystalMid: 0xa855f7,
    crystalTip: 0xf0abfc,
  };

  stampFacetedCrystalPrism(vol, 12, bVy + 6, 12, 18, 4, violetPrism, 0.12, 0.08);
  stampFacetedCrystalPrism(vol, 18, bVy + 6, 9, 13, 3, cyanPrism, 0.18, -0.05);
  stampFacetedCrystalPrism(vol, 31, bVy, 14, 16, 4, cyanPrism, -0.14, 0.06);
  stampFacetedCrystalPrism(vol, 27, bVy, 20, 11, 2, violetPrism, -0.1, 0.12);
  stampFacetedCrystalPrism(vol, 10, bVy, 35, 10, 3, cyanPrism, 0.1, -0.12);

  // Glowing crystal geode seam embedded along terrace cliff face
  vol.box(8, bVy + 2, 22, 18, bVy + 3, 22, 0x38bdf8, LAB_MAT_EMISSIVE);
  vol.box(11, bVy + 3, 22, 15, bVy + 4, 22, 0xe879f9, LAB_MAT_EMISSIVE);
}

function sculptInvertedBelfryStratum(vol) {
  const bVy = vol.foundationVoxels;
  stampSubterraneanPlinth(vol, 2, 2, 41, 41, {
    deepRockA: 0x2b2d36,
    deepRockB: 0x383b47,
    stratumA: 0x4c5061,
    stratumB: 0x5f6478,
    trimStone: 0x85899c,
    floorA: 0x69655c,
    floorB: 0x545049,
    mossOrAccent: 0x7d653b,
  });

  // Chasm void carved into center of upper plinth (vy=6..9) while keeping vy=0..5 solid bedrock
  vol.box(10, 6, 8, 33, bVy - 1, 35, 0);
  // Mid-level cut-stone walkway bridge spanning Z across the clockwork chasm
  vol.box(17, bVy, 3, 26, bVy + 1, 40, 0x7a766d);
  vol.box(17, bVy + 2, 3, 17, bVy + 3, 40, 0x969186);
  vol.box(26, bVy + 2, 3, 26, bVy + 3, 40, 0x969186);

  // Twin monumental stone arch piers rising on West & East to carry overhead ceiling vault beam
  for (const px of [4, 36]) {
    vol.box(px, bVy, 14, px + 3, bVy + 25, 29, (vx, vy) =>
      ((vy >> 1) & 1) === 0 ? 0x686c7d : 0x828799
    );
    vol.box(px - 1, bVy + 12, 13, px + 4, bVy + 13, 30, 0x9da2b5);
  }
  // Overhead vaulted ceiling bridge beam (vy = bVy + 24..27)
  vol.box(4, bVy + 24, 15, 39, bVy + 27, 28, 0x555969);
  vol.box(6, bVy + 23, 17, 37, bVy + 23, 26, 0x8a703d);

  // Inverted stone belfry turret hanging DOWNWARD from ceiling vault!
  vol.box(16, bVy + 15, 17, 27, bVy + 23, 26, 0x767b8f);
  vol.box(18, bVy + 15, 17, 25, bVy + 21, 26, 0);
  vol.box(18, bVy + 12, 19, 25, bVy + 14, 24, 0x454e63);
  vol.box(20, bVy + 10, 20, 23, bVy + 11, 23, 0xc99648, LAB_MAT_METAL);

  // Interlocking brass clockwork gear train mounted to East & West of inverted belfry
  const gearPal = { ironDark: 0x3b424d, brassMain: 0xb8893d, brassBright: 0xe3b85f };
  stampSteppedBrassGear(vol, 14, bVy + 19, 27, 4, 'xy', gearPal);
  stampSteppedBrassGear(vol, 29, bVy + 18, 27, 3, 'xy', gearPal);
  vol.box(14, bVy + 19, 25, 29, bVy + 19, 26, 0x3b424d, LAB_MAT_METAL);

  // Swinging heavy bronze pendulum rod & glowing time-crystal bob suspended over stone walkway
  vol.box(21, bVy + 8, 21, 22, bVy + 23, 22, 0x4a525e, LAB_MAT_METAL);
  vol.box(19, bVy + 6, 20, 24, bVy + 9, 23, 0xc79442, LAB_MAT_METAL);
  vol.box(20, bVy + 7, 20, 23, bVy + 8, 23, 0xfbbf24, LAB_MAT_EMISSIVE);

  // Warm amber escapement lanterns on bridge posts
  for (const lz of [8, 34]) {
    vol.box(17, bVy + 4, lz, 17, bVy + 6, lz, 0x3b424d, LAB_MAT_METAL);
    vol.set(17, bVy + 7, lz, 0xffc864, LAB_MAT_EMISSIVE);
    vol.box(26, bVy + 4, lz, 26, bVy + 6, lz, 0x3b424d, LAB_MAT_METAL);
    vol.set(26, bVy + 7, lz, 0xffc864, LAB_MAT_EMISSIVE);
  }
}

function sculptGlowFungalStratum(vol) {
  const bVy = vol.foundationVoxels;
  stampSubterraneanPlinth(vol, 2, 2, 41, 41, {
    deepRockA: 0x18262e,
    deepRockB: 0x20333d,
    stratumA: 0x29424d,
    stratumB: 0x34545e,
    trimStone: 0x496e75,
    floorA: 0x2a4d47,
    floorB: 0x376356,
    mossOrAccent: 0x4d8562,
  });

  // Bioluminescent cyan-emerald spore stream meandering across floor (carved 1 voxel into plinth top)
  vol.box(15, bVy - 1, 3, 26, bVy - 1, 40, 0x2dd4bf, LAB_MAT_EMISSIVE);
  // Pale cream mycelial root bridge overarching the glowing stream
  for (let vx = 14; vx <= 27; vx += 1) {
    const archLift = vx >= 18 && vx <= 23 ? 2 : 1;
    vol.box(vx, bVy + archLift - 1, 19, vx, bVy + archLift, 24, 0xd8d2c1);
  }
  // Connect bridge abutments cleanly to West & East moss banks
  vol.box(12, bVy, 18, 14, bVy + 1, 25, 0xc2bba8);
  vol.box(27, bVy, 18, 29, bVy + 1, 25, 0xc2bba8);

  // Raised mossy fungal terrace on West bank
  vol.box(3, bVy, 5, 14, bVy + 4, 17, (vx, vy, vz) =>
    ((vx + vy + vz) & 1) === 0 ? 0x2f544d : 0x41705c
  );

  // Multi-tier cobalt-blue & emerald-cyan giant umbrella mushrooms
  const cobaltCap = {
    mycelium: 0xc9c3b1,
    stalkLight: 0xe2dccb,
    stalkShade: 0xb8b09c,
    gillGlow: 0x38bdf8,
    gillShade: 0x1e3a8a,
    capMain: 0x2563eb,
    capRim: 0x1d4ed8,
    spotGlow: 0x7dd3fc,
  };
  const emeraldCap = {
    mycelium: 0xc9c3b1,
    stalkLight: 0xdcd7c5,
    stalkShade: 0xaeb5a3,
    gillGlow: 0x4ade80,
    gillShade: 0x14532d,
    capMain: 0x0d9488,
    capRim: 0x0f766e,
    spotGlow: 0xa7f3d0,
  };
  const violetCap = {
    mycelium: 0xc9c3b1,
    stalkLight: 0xd6cfe0,
    stalkShade: 0xa89fb8,
    gillGlow: 0xe879f9,
    gillShade: 0x4c1d95,
    capMain: 0x7c3aed,
    capRim: 0x5b21b6,
    spotGlow: 0xf5d0fe,
  };

  stampGlowUmbrellaMushroom(vol, 9, bVy + 5, 11, 13, 6, cobaltCap);
  stampGlowUmbrellaMushroom(vol, 33, bVy, 12, 15, 6, emeraldCap);
  stampGlowUmbrellaMushroom(vol, 32, bVy, 31, 10, 5, violetCap);
  stampGlowUmbrellaMushroom(vol, 9, bVy, 31, 8, 4, emeraldCap);

  // Glowing golden spore-lantern bulbs sprouting beside trail
  for (const [bx, bz] of [[13, 27], [28, 16], [29, 26]]) {
    vol.set(bx, bVy, bz, 0x3f6e54);
    vol.set(bx, bVy + 1, bz, 0xfacc15, LAB_MAT_EMISSIVE);
  }
}

function sculptMagmaIronbridgeStratum(vol) {
  const bVy = vol.foundationVoxels;
  stampSubterraneanPlinth(vol, 2, 2, 41, 41, {
    deepRockA: 0x1c1414,
    deepRockB: 0x291a18,
    stratumA: 0x3b221e,
    stratumB: 0x4d2b24,
    trimStone: 0x633930,
    floorA: 0x382a28,
    floorB: 0x4a3531,
    mossOrAccent: 0x7a341d,
  });

  // Carve blazing magma rift channel down the middle (z = 14..29, vy = 5..9), keeping solid basalt bed vy = 0..4
  vol.box(3, 5, 14, 40, bVy - 1, 29, 0);
  vol.box(3, 5, 15, 40, 6, 28, (vx, _vy, vz) => {
    const h = hashLab3(vx >> 1, 3, vz >> 1) % 3;
    return h === 0 ? 0xff5500 : (h === 1 ? 0xff9914 : 0xfacc15);
  }, LAB_MAT_EMISSIVE);

  // Stepped columnar dark-red basalt crags along North & South cliff banks
  for (const [cx, cz, h] of [[7, 7, 11], [11, 9, 8], [34, 7, 13], [36, 35, 12], [8, 36, 9]]) {
    vol.box(cx - 2, bVy, cz - 2, cx + 2, bVy + h, cz + 2, (_vx, vy) =>
      vy === bVy + h ? 0x6e3b30 : (((vy >> 1) & 1) === 0 ? 0x362423 : 0x4a2e2b)
    );
  }

  // Twin riveted iron-and-ashlar bridgehead towers on North (z=10..13) & South (z=30..33) banks
  for (const pz of [10, 30]) {
    for (const px of [16, 25]) {
      vol.box(px, bVy, pz, px + 2, bVy + 12, pz + 3, 0x474245);
      vol.box(px, bVy + 11, pz, px + 2, bVy + 13, pz + 3, 0x2e3238, LAB_MAT_METAL);
      vol.set(px + 1, bVy + 14, pz + 1, 0xff7b24, LAB_MAT_EMISSIVE);
    }
  }

  // Heavy riveted black-iron plank bridge deck + brass safety kerbs spanning z = 12..31
  vol.box(18, bVy + 2, 12, 25, bVy + 2, 31, (vx, _vy, vz) =>
    (((vx + vz) >> 1) & 1) === 0 ? 0x3a3f47 : 0x525863,
    LAB_MAT_METAL
  );
  // Bridge abutment ramps down to bank level
  vol.box(18, bVy, 9, 25, bVy + 1, 12, 0x594d4a);
  vol.box(18, bVy, 31, 25, bVy + 1, 34, 0x594d4a);

  // Stepped wrought-iron suspension chains & vertical hanger rods connecting towers to bridge deck
  for (let vz = 13; vz <= 30; vz += 1) {
    const distMid = Math.abs(vz - 21.5);
    const sagVy = bVy + 5 + Math.round((distMid * distMid) * 0.08);
    vol.set(17, sagVy, vz, 0x2b3038, LAB_MAT_METAL);
    vol.set(26, sagVy, vz, 0x2b3038, LAB_MAT_METAL);
    if ((vz % 3) === 0) {
      vol.box(17, bVy + 2, vz, 17, sagVy, vz, 0xb8863b, LAB_MAT_METAL);
      vol.box(26, bVy + 2, vz, 26, sagVy, vz, 0xb8863b, LAB_MAT_METAL);
    }
  }
  // Connect bridge deck edge to hanger rod X=17 and X=26
  vol.box(17, bVy + 2, 12, 17, bVy + 3, 31, 0x2b3038, LAB_MAT_METAL);
  vol.box(26, bVy + 2, 12, 26, bVy + 3, 31, 0x2b3038, LAB_MAT_METAL);

  // Sulfur-crusted fumarole vents on banks
  for (const [fx, fz] of [[30, 9], [13, 35]]) {
    vol.box(fx - 1, bVy, fz - 1, fx + 1, bVy + 2, fz + 1, 0x8c7a2b);
    vol.set(fx, bVy + 2, fz, 0xfde047, LAB_MAT_EMISSIVE);
  }
}

function sculptSunkenTempleStratum(vol) {
  const bVy = vol.foundationVoxels;
  stampSubterraneanPlinth(vol, 2, 2, 41, 41, {
    deepRockA: 0x26383b,
    deepRockB: 0x31494d,
    stratumA: 0x456366,
    stratumB: 0x5c7d7d,
    trimStone: 0xa8a599,
    floorA: 0xc9c5b5,
    floorB: 0xb0ac9c,
    mossOrAccent: 0x4f7a5a,
  });

  // Half-sunken temple reflecting pool (vy = 7..9) with submerged stone causeway & turquoise water
  vol.box(6, 7, 12, 37, bVy - 1, 37, 0);
  vol.box(6, 7, 12, 37, 8, 37, (vx, _vy, vz) =>
    (((vx >> 2) + (vz >> 2)) & 1) === 0 ? 0x2dd4bf : 0x38bdf8,
    LAB_MAT_EMISSIVE
  );
  // Walkable white-marble central causeway & stepped North sanctum terrace rising out of the water
  vol.box(18, 7, 12, 25, bVy, 38, 0xd8d4c5);
  vol.box(8, bVy, 4, 35, bVy + 3, 14, (vx, vy, vz) =>
    ((vx + vy + vz) % 4 === 0) ? 0x5c8562 : 0xe3dfd1
  );

  // Fluted ivory-marble sanctuary columns (some intact supporting broken architrave, some half-collapsed in moss)
  const cols = [
    [11, 8, 14],
    [17, 8, 14],
    [26, 8, 14],
    [32, 8, 9],
    [11, 24, 10],
    [32, 24, 12],
  ];
  for (const [cx, cz, h] of cols) {
    const base = cz > 14 ? 7 : bVy + 4;
    vol.box(cx - 1, base, cz - 1, cx + 1, base + 1, cz + 1, 0xbdb8a6);
    vol.box(cx, base + 2, cz, cx + 1, base + h, cz + 1, (_vx, vy) =>
      vy < base + 4 ? 0x4d7856 : 0xebe7da
    );
    vol.box(cx - 1, base + h, cz - 1, cx + 2, base + h + 1, cz + 2, 0xcfcab8);
  }
  // Moss-draped broken marble entablature beam bridging intact North colonnade
  vol.box(10, bVy + 19, 7, 28, bVy + 21, 10, (vx, vy) =>
    vy === bVy + 21 && (vx & 1) === 0 ? 0x58825e : 0xd9d4c3
  );

  // Sunken sanctum bronze water-flame brazier & floating lotus pads
  vol.box(20, bVy + 4, 8, 23, bVy + 6, 11, 0x8c7648, LAB_MAT_METAL);
  vol.box(21, bVy + 7, 9, 22, bVy + 8, 10, 0x67e8f9, LAB_MAT_EMISSIVE);
  for (const [lx, lz] of [[11, 18], [14, 30], [29, 19], [30, 32]]) {
    vol.box(lx, 9, lz, lx + 1, 9, lz + 1, 0x4d8a5a);
    vol.set(lx, 10, lz, 0xf472b6);
  }
}

function sculptSkywindErosionStratum(vol) {
  const bVy = vol.foundationVoxels;
  // Wind-scoured canyon base on South-West mesa + stepped sandstone strata
  stampSubterraneanPlinth(vol, 3, 20, 24, 40, {
    deepRockA: 0x543b29,
    deepRockB: 0x694a33,
    stratumA: 0x8c6242,
    stratumB: 0xa87952,
    trimStone: 0xc79a6b,
    floorA: 0xd6ad7c,
    floorB: 0xbf9263,
    mossOrAccent: 0x6b8252,
  });
  // Second elevated North-East mesa rooted to seabed bedrock (vy = 0..bVy+7)
  stampSubterraneanPlinth(vol, 22, 3, 40, 21, {
    deepRockA: 0x543b29,
    deepRockB: 0x694a33,
    stratumA: 0x966946,
    stratumB: 0xb5845b,
    trimStone: 0xd4a878,
    floorA: 0xe0ba89,
    floorB: 0xc79a6b,
    mossOrAccent: 0x738c58,
  });
  vol.box(23, bVy, 4, 39, bVy + 7, 20, (vx, vy, vz) => {
    const band = (vy + (vx >> 3)) % 3;
    return band === 0 ? 0xb5845b : (band === 1 ? 0xd4a878 : 0x8c6242);
  });

  // Wind-carved natural sandstone arch rib & timber plank spring-walk connecting SW mesa to NE elevated floating mesa
  for (let s = 0; s <= 10; s += 1) {
    const vx = 16 + s;
    const vz = 24 - s;
    const vy = bVy + Math.round(s * 0.7);
    vol.box(vx - 1, vy, vz - 1, vx + 2, vy + 1, vz + 2, (x) => ((x & 1) === 0 ? 0x78553a : 0xc99c6e));
  }

  // Hovering satellite wind-stone platform on North-West, anchored cleanly via taut forged-iron chain to SW mesa
  for (let c = 0; c <= 8; c += 1) {
    vol.box(10, Math.max(bVy - 1, bVy + c - 1), 24 - c, 10, bVy + c, 24 - c, 0x3f4652, LAB_MAT_METAL);
  }
  vol.box(6, bVy + 8, 8, 15, bVy + 11, 16, (_vx, vy) => (vy === bVy + 11 ? 0xd9b082 : 0x966946));
  // Glowing turquoise wind-rune anchor crystal beneath & atop hovering island
  vol.box(9, bVy + 7, 11, 12, bVy + 7, 13, 0x38bdf8, LAB_MAT_EMISSIVE);
  stampFacetedCrystalPrism(vol, 10, bVy + 12, 12, 8, 2, {
    collarDark: 0x4a382b,
    collarTrim: 0xb88c46,
    crystalDeep: 0x0284c7,
    crystalMid: 0x38bdf8,
    crystalTip: 0xbae6fd,
  });

  // Wind-carved hoodoo pillar & brass wind-vane beacon on high NE mesa
  vol.box(31, bVy + 8, 9, 35, bVy + 18, 13, (_vx, vy) =>
    ((vy >> 1) & 1) === 0 ? 0xa87952 : 0xd4a878
  );
  vol.box(30, bVy + 18, 8, 36, bVy + 19, 14, 0xe0ba89);
  vol.box(33, bVy + 20, 11, 33, bVy + 24, 11, 0xc79846, LAB_MAT_METAL);
  vol.box(33, bVy + 22, 12, 33, bVy + 23, 15, 0x5eead4, LAB_MAT_EMISSIVE);
}

/* ============================================================================
 * Group 2: 6 Mana Crystal Ruin Cores (relic, <= 3600 verts, <= 2 draw calls)
 * ========================================================================== */

function sculptAetherMasterCrystal(vol) {
  // Stepped octagonal obsidian & brass-clamped pedestal at y = 0 (vy = 0..5)
  for (let vy = 0; vy <= 5; vy += 1) {
    const r = vy <= 2 ? 8 : 6;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > Math.round(r * 1.4)) continue;
        const isTrim = vy === 2 || vy === 5;
        vol.set(11 + dx, vy, 11 + dz, isTrim ? 0xc79846 : (((dx + dz) & 1) === 0 ? 0x232533 : 0x34384d));
      }
    }
  }
  // Towering sky-cyan master prism (vy = 6..31)
  stampFacetedCrystalPrism(vol, 11, 6, 11, 25, 4, {
    collarDark: 0x1e2230,
    collarTrim: 0xb88c42,
    crystalDeep: 0x0369a1,
    crystalMid: 0x38bdf8,
    crystalTip: 0xe0f2fe,
  });
  // Three stepped brass mana-collector bands clamped directly around prism
  for (const by of [11, 17, 23]) {
    const br = by === 23 ? 3 : 4;
    for (let d = -br; d <= br; d += 1) {
      vol.set(11 + d, by, 11 - br, 0xd4a24c);
      vol.set(11 + d, by, 11 + br, 0xd4a24c);
      vol.set(11 - br, by, 11 + d, 0xd4a24c);
      vol.set(11 + br, by, 11 + d, 0xd4a24c);
    }
  }
  // Four cardinal secondary stabilizer crystal spurs at pedestal corners
  for (const [sx, sz] of [[5, 11], [17, 11], [11, 5], [11, 17]]) {
    vol.box(sx, 3, sz, sx, 7, sz, 0x7dd3fc, LAB_MAT_EMISSIVE);
    vol.set(sx, 2, sz, 0x8a6d3b);
  }
}

function sculptResonanceSubCluster(vol) {
  // Bronze & dark-slate grounding plinth (vy = 0..3)
  vol.box(3, 0, 3, 18, 1, 18, (vx, _vy, vz) => (((vx + vz) & 1) === 0 ? 0x2d3042 : 0x3f4359));
  vol.box(5, 2, 5, 16, 3, 16, 0x8c6d3f);
  vol.box(6, 3, 6, 15, 3, 15, 0x262938);

  const amethyst = {
    collarDark: 0x261f38,
    collarTrim: 0x9c7a44,
    crystalDeep: 0x6d28d9,
    crystalMid: 0xc084fc,
    crystalTip: 0xf5d0fe,
  };
  const iceCyan = {
    collarDark: 0x1e2c3b,
    collarTrim: 0x9c7a44,
    crystalDeep: 0x0284c7,
    crystalMid: 0x38bdf8,
    crystalTip: 0xbae6fd,
  };

  stampFacetedCrystalPrism(vol, 9, 4, 10, 17, 3, amethyst, -0.12, -0.06);
  stampFacetedCrystalPrism(vol, 13, 4, 11, 14, 3, iceCyan, 0.15, 0.08);
  stampFacetedCrystalPrism(vol, 10, 4, 14, 10, 2, amethyst, 0.05, 0.16);
  stampFacetedCrystalPrism(vol, 12, 4, 7, 9, 2, iceCyan, 0.08, -0.14);
}

function sculptRefractionConduitDias(vol) {
  // Stepped carved stone pedestal (vy = 0..7)
  vol.box(3, 0, 3, 16, 2, 16, 0x454959);
  vol.box(5, 3, 5, 14, 6, 14, 0x5c6275);
  // Brass azimuth degree dial plate (vy = 7..8)
  vol.box(4, 7, 4, 15, 7, 15, 0xb88b3e);
  vol.box(6, 8, 6, 13, 8, 13, 0x363b47);
  // Twin brass gimbal fork arms rising from turntable (x = 5 & 14, vy = 8..17)
  vol.box(5, 8, 9, 6, 17, 10, 0xd4a44e);
  vol.box(13, 8, 9, 14, 17, 10, 0xd4a44e);
  vol.box(6, 14, 9, 13, 15, 10, 0x474f5e);

  // Multi-faceted white-cyan diamond refractive prism held in gimbal axle
  for (let dy = -4; dy <= 4; dy += 1) {
    const r = 4 - Math.abs(dy);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > r + 1) continue;
        const hex = Math.abs(dy) <= 1 ? 0xf8fafc : (dy > 0 ? 0x67e8f9 : 0x38bdf8);
        vol.set(9 + dx, 15 + dy, 9 + dz, hex, LAB_MAT_EMISSIVE);
      }
    }
  }
}

function sculptAstrolabeBrassAltar(vol) {
  // Star-carved dark granite altar base with 4 corner brass celestial pins (vy = 0..5)
  vol.box(2, 0, 2, 19, 2, 19, 0x2d3240);
  vol.box(4, 3, 4, 17, 5, 17, 0x434a5c);
  for (const [px, pz] of [[3, 3], [18, 3], [3, 18], [18, 18]]) {
    vol.box(px, 2, pz, px, 6, pz, 0xc79846);
    vol.set(px, 7, pz, 0x38bdf8, LAB_MAT_EMISSIVE);
  }

  // Central brass vertical meridian pillar & three orthogonal stepped armillary frames (vy = 6..21)
  const cx = 10;
  const cz = 10;
  const cy = 14;
  vol.box(cx, 6, cz, cx + 1, 22, cz + 1, 0x8c6b32);
  // Horizontal equatorial stepped brass frame at vy = cy
  for (let d = -6; d <= 7; d += 1) {
    vol.set(cx + d, cy, cz - 5, 0xd9a94e);
    vol.set(cx + d, cy, cz + 6, 0xd9a94e);
    vol.set(cx - 5, cy, cz + d, 0xd9a94e);
    vol.set(cx + 6, cy, cz + d, 0xd9a94e);
  }
  // Orthogonal X-vertical & Z-vertical stepped brass frames
  for (let s = -5; s <= 6; s += 1) {
    vol.set(cx + s, cy - 6, cz, 0xb88938);
    vol.set(cx + s, cy + 7, cz, 0xb88938);
    vol.set(cx - 5, cy + s, cz, 0xb88938);
    vol.set(cx + 6, cy + s, cz, 0xb88938);

    vol.set(cx, cy - 6, cz + s, 0xc99642);
    vol.set(cx, cy + 7, cz + s, 0xc99642);
    vol.set(cx, cy + s, cz - 5, 0xc99642);
    vol.set(cx, cy + s, cz + 6, 0xc99642);
  }
  // Radiant amber astral core suspended on meridian axle
  vol.box(cx - 1, cy - 1, cz - 1, cx + 2, cy + 2, cz + 2, 0xfbbf24, LAB_MAT_EMISSIVE);
  vol.box(cx, cy, cz - 2, cx + 1, cy + 1, cz + 3, 0xfef08a, LAB_MAT_EMISSIVE);
}

function sculptLevitationAnchorStele(vol) {
  // Basalt bedrock pad with 4 iron chain anchor bollards (vy = 0..3)
  vol.box(2, 0, 2, 17, 2, 17, 0x262930);
  vol.box(4, 2, 4, 15, 4, 15, 0x3a3f4a);

  // Split basalt monolith piers rising to capped lintel, framing an open levitation window
  vol.box(5, 4, 7, 7, 22, 12, 0x484f5c);
  vol.box(12, 4, 7, 14, 22, 12, 0x484f5c);
  vol.box(5, 19, 7, 14, 24, 12, 0x596273);
  vol.box(7, 24, 8, 12, 26, 11, 0x737e91);

  // Glowing emerald anti-gravity crystal core bridged horizontally by brass flux clamps inside window
  vol.box(7, 13, 9, 12, 14, 10, 0xc49444);
  vol.box(8, 10, 8, 11, 17, 11, 0x10b981, LAB_MAT_EMISSIVE);
  vol.box(9, 9, 9, 10, 18, 10, 0xa7f3d0, LAB_MAT_EMISSIVE);

  // Four taut forged-iron anchor chains locking stele shoulders down to corner bollards
  for (let s = 0; s <= 4; s += 1) {
    vol.box(4 + (s >> 1), 4 + s * 2, 4 + s, 5 + (s >> 1), 6 + s * 2, 5 + s, 0x2f3540);
    vol.box(14 - (s >> 1), 4 + s * 2, 4 + s, 15 - (s >> 1), 6 + s * 2, 5 + s, 0x2f3540);
    vol.box(4 + (s >> 1), 4 + s * 2, 14 - s, 5 + (s >> 1), 6 + s * 2, 15 - s, 0x2f3540);
    vol.box(14 - (s >> 1), 4 + s * 2, 14 - s, 15 - (s >> 1), 6 + s * 2, 15 - s, 0x2f3540);
  }
}

function sculptCrystalCoolingBasin(vol) {
  // Octagonal frost-stone basin (vy = 0..6)
  for (let vy = 0; vy <= 6; vy += 1) {
    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax + az > 11) continue;
        const isInner = vy >= 2 && ax <= 6 && az <= 6 && ax + az <= 8;
        if (isInner) {
          if (vy <= 4) {
            vol.set(10 + dx, vy, 10 + dz, ((dx + dz) & 1) === 0 ? 0x38bdf8 : 0x7dd3fc, LAB_MAT_EMISSIVE);
          }
        } else {
          vol.set(10 + dx, vy, 10 + dz, vy === 6 ? 0x94a3b8 : 0x526075);
        }
      }
    }
  }

  // Four radial copper heat-sink fin arrays clamping over basin rim
  for (const [fx, fz] of [[2, 10], [18, 10], [10, 2], [10, 18]]) {
    vol.box(fx, 1, fz, fx, 8, fz, 0xb87333);
    vol.set(fx, 8, fz, 0xd99b52);
  }
  vol.box(3, 6, 10, 17, 6, 10, 0xb87333);
  vol.box(10, 6, 3, 10, 6, 17, 0xb87333);

  // Overheated crimson-orange mana core column immersed in cryo pool, cooling to cyan at base
  for (let vy = 2; vy <= 17; vy += 1) {
    const r = vy < 13 ? 2 : 1;
    const hex = vy < 8 ? 0x22d3ee : (vy < 13 ? 0xf97316 : 0xfef08a);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= r + 1) {
          vol.set(10 + dx, vy, 10 + dz, hex, LAB_MAT_EMISSIVE);
        }
      }
    }
  }
}

export const FLOOR_BIOME_AND_CRYSTAL_SPECS = [
  // Group 1: 6 Labyrinth Floor Ecology Dioramas
  {
    ownerNum: 601,
    id: 'c6_lab_crystal_vein_stratum',
    name: '晶石矿脉层',
    nameEn: 'Refractive Crystal Vein Stratum',
    lore: '紫青双色棱柱矿晶刺破深层页岩台地，晶簇间铺设矮人旧枕木栈道，敲击主脉会激起传导微光的魔素谐振。',
    category: 'biome_wonder',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 2,
    tags: ['labyrinth', 'floor_biome', 'crystal_vein', 'refractive_prism', 'mine_track'],
    voxelSize: 0.25,
    sx: 44,
    sy: 40,
    sz: 44,
    foundationVoxels: 10,
    declaredPrimitives: 165,
    declaredVertices: 13500,
    socketRole: 'assay_vein',
    actionId: 'resonate_crystal_vein',
    sculptFn: sculptCrystalVeinStratum,
  },
  {
    ownerNum: 602,
    id: 'c6_lab_inverted_belfry_stratum',
    name: '倒悬钟楼层',
    nameEn: 'Inverted Brass Belfry Stratum',
    lore: '穹顶倒挂切石钟塔与咬合黄铜棘轮组，巨型青铜钟摆每隔十二息横扫中层石桥，需听擒纵簧片咔哒声择机通行。',
    category: 'biome_wonder',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 3,
    tags: ['labyrinth', 'floor_biome', 'inverted_belfry', 'clockwork_gear', 'pendulum'],
    voxelSize: 0.25,
    sx: 44,
    sy: 40,
    sz: 44,
    foundationVoxels: 10,
    declaredPrimitives: 175,
    declaredVertices: 14000,
    socketRole: 'listen_escapement',
    actionId: 'time_pendulum_crossing',
    sculptFn: sculptInvertedBelfryStratum,
  },
  {
    ownerNum: 603,
    id: 'c6_lab_glow_fungal_stratum',
    name: '荧光菌林层',
    nameEn: 'Bioluminescent Fungal Canopy Stratum',
    lore: '潮湿岩阶矗立三层高的幽蓝与荧绿巨型伞菌，菌褶散落发光孢子照亮菌丝横桥，踩踏老熟菌盖边缘易惊起孢雾。',
    category: 'biome_wonder',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 4,
    tags: ['labyrinth', 'floor_biome', 'glow_fungi', 'mycelium_bridge', 'bioluminescent'],
    voxelSize: 0.25,
    sx: 44,
    sy: 38,
    sz: 44,
    foundationVoxels: 10,
    declaredPrimitives: 170,
    declaredVertices: 14500,
    socketRole: 'harvest_spores',
    actionId: 'cross_mycelium_span',
    sculptFn: sculptGlowFungalStratum,
  },
  {
    ownerNum: 604,
    id: 'c6_lab_magma_ironbridge_stratum',
    name: '熔岩铁桥层',
    nameEn: 'Magma Rift Iron-Bridge Stratum',
    lore: '暗红柱状玄武岩夹峙炽热熔岩裂谷，铆接黑铁板与粗铁索悬桥横跨两岸，桥头硫磺气孔喷发前岩缝会先泛白烟。',
    category: 'biome_wonder',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 6,
    tags: ['labyrinth', 'floor_biome', 'magma_rift', 'iron_suspension_bridge', 'basalt'],
    voxelSize: 0.25,
    sx: 44,
    sy: 36,
    sz: 44,
    foundationVoxels: 10,
    declaredPrimitives: 170,
    declaredVertices: 14000,
    socketRole: 'cross_iron_bridge',
    actionId: 'traverse_magma_span',
    sculptFn: sculptMagmaIronbridgeStratum,
  },
  {
    ownerNum: 605,
    id: 'c6_lab_sunken_temple_stratum',
    name: '淹没神殿层',
    nameEn: 'Half-Sunken Marble Temple Stratum',
    lore: '碧绿地下泉水漫过白石凹槽断柱与青苔祭坛，浅滩下隐现完整石板甬道，涉水行进需留意台阶暗渠的吸力漩涡。',
    category: 'biome_wonder',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 5,
    tags: ['labyrinth', 'floor_biome', 'sunken_temple', 'marble_colonnade', 'spring_water'],
    voxelSize: 0.25,
    sx: 44,
    sy: 36,
    sz: 44,
    foundationVoxels: 10,
    declaredPrimitives: 165,
    declaredVertices: 13500,
    socketRole: 'wade_sanctum',
    actionId: 'inspect_sunken_altar',
    sculptFn: sculptSunkenTempleStratum,
  },
  {
    ownerNum: 606,
    id: 'c6_lab_skywind_erosion_stratum',
    name: '浮空风蚀层',
    nameEn: 'Wind-Scoured Floating Mesa Stratum',
    lore: '上升风道削蚀出赭黄砂岩浮空断台，碎岛间靠残存石梁与青色风符锚石相连，侧风骤停时踏上跳板最稳妥。',
    category: 'biome_wonder',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 1,
    tags: ['labyrinth', 'floor_biome', 'floating_mesa', 'wind_erosion', 'sandstone_arch'],
    voxelSize: 0.25,
    sx: 44,
    sy: 38,
    sz: 44,
    foundationVoxels: 10,
    declaredPrimitives: 170,
    declaredVertices: 14000,
    socketRole: 'read_updraft',
    actionId: 'glide_wind_arch',
    sculptFn: sculptSkywindErosionStratum,
  },

  // Group 2: 6 Mana Crystal Ruin Cores
  {
    ownerNum: 607,
    id: 'c6_lab_aether_master_crystal',
    name: '魔导主晶柱',
    nameEn: 'Grand Mana Conduit Master Crystal',
    lore: '八角黑曜石基座箍住高耸天青色六棱母晶，外绕三道黄铜集魔箍，负责向整层遗迹门锁与照明回路稳压供能。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    requiredGuildPlateRank: 'C',
    tags: ['labyrinth', 'mana_crystal', 'master_conduit', 'aether_pillar', 'ruin_core'],
    voxelSize: 0.125,
    sx: 22,
    sy: 34,
    sz: 22,
    foundationVoxels: 0,
    declaredPrimitives: 56,
    declaredVertices: 3200,
    socketRole: 'attune_master_crystal',
    actionId: 'attune_mana_pillar',
    sculptFn: sculptAetherMasterCrystal,
  },
  {
    ownerNum: 608,
    id: 'c6_lab_resonance_sub_cluster',
    name: '共鸣副晶簇',
    nameEn: 'Harmonic Resonance Secondary Cluster',
    lore: '斜向丛生的紫晶与冰蓝副晶共用青铜接地底座，靠近主晶柱三十步内会同步亮起蜂鸣光纹并折射导魔光束。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    requiredGuildPlateRank: 'D',
    tags: ['labyrinth', 'mana_crystal', 'resonance_cluster', 'relay_node'],
    voxelSize: 0.125,
    sx: 22,
    sy: 24,
    sz: 22,
    foundationVoxels: 0,
    declaredPrimitives: 60,
    declaredVertices: 3560,
    socketRole: 'tap_sub_crystal',
    actionId: 'harmonize_crystal_relay',
    sculptFn: sculptResonanceSubCluster,
  },
  {
    ownerNum: 609,
    id: 'c6_lab_refraction_conduit_dias',
    name: '折光导魔台',
    nameEn: 'Prismatic Refraction Conduit Dais',
    lore: '石台顶架设可旋转黄铜卡榫与多面切角白晶棱镜，转动底座刻度盘可将散射魔光精准校准至远处封印门锁。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    requiredGuildPlateRank: 'D',
    tags: ['labyrinth', 'mana_crystal', 'refraction_prism', 'light_puzzle'],
    voxelSize: 0.125,
    sx: 20,
    sy: 22,
    sz: 20,
    foundationVoxels: 0,
    declaredPrimitives: 50,
    declaredVertices: 2800,
    socketRole: 'rotate_prism_dais',
    actionId: 'align_refraction_beam',
    sculptFn: sculptRefractionConduitDias,
  },
  {
    ownerNum: 610,
    id: 'c6_lab_astrolabe_brass_altar',
    name: '星轨铜环台',
    nameEn: 'Astrolabe Brass Armillary Altar',
    lore: '三层正交阶梯黄铜刻度框环抱悬浮琥珀晶核，石座四隅嵌有星象插销，对齐当季星位即可解除深层升降井封锁。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    requiredGuildPlateRank: 'C',
    tags: ['labyrinth', 'mana_crystal', 'brass_astrolabe', 'star_seal'],
    voxelSize: 0.125,
    sx: 22,
    sy: 24,
    sz: 22,
    foundationVoxels: 0,
    declaredPrimitives: 58,
    declaredVertices: 3200,
    socketRole: 'set_star_pins',
    actionId: 'calibrate_astrolabe_seal',
    sculptFn: sculptAstrolabeBrassAltar,
  },
  {
    ownerNum: 611,
    id: 'c6_lab_levitation_anchor_stele',
    name: '浮空锚定碑',
    nameEn: 'Floating Stratum Gravity Anchor Stele',
    lore: '玄武岩方碑中部悬空嵌着翠青反重力晶石，四角铁链死死扣入岩床，一旦晶纹暗淡周边浮石便会缓慢下沉。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    requiredGuildPlateRank: 'C',
    tags: ['labyrinth', 'mana_crystal', 'gravity_anchor', 'floating_stele'],
    voxelSize: 0.125,
    sx: 20,
    sy: 28,
    sz: 20,
    foundationVoxels: 0,
    declaredPrimitives: 54,
    declaredVertices: 3000,
    socketRole: 'stabilize_anchor',
    actionId: 'charge_gravity_stele',
    sculptFn: sculptLevitationAnchorStele,
  },
  {
    ownerNum: 612,
    id: 'c6_lab_crystal_cooling_basin',
    name: '魔晶冷却池',
    nameEn: 'Mana Crystal Cryo-Cooling Basin',
    lore: '砌有铜管散热鳍片的八角寒泉石池，池心浸没过载发红的导魔芯柱，水面常年升腾淡蓝冷雾防止晶核爆裂。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    requiredGuildPlateRank: 'D',
    tags: ['labyrinth', 'mana_crystal', 'cooling_basin', 'copper_heatsink'],
    voxelSize: 0.125,
    sx: 21,
    sy: 20,
    sz: 21,
    foundationVoxels: 0,
    declaredPrimitives: 52,
    declaredVertices: 3000,
    socketRole: 'vent_cryo_valve',
    actionId: 'stabilize_overheated_core',
    sculptFn: sculptCrystalCoolingBasin,
  },
];

export const FLOOR_BIOME_AND_CRYSTAL_ENTRIES = Object.freeze(
  FLOOR_BIOME_AND_CRYSTAL_SPECS.map((spec) => createLabyrinthEntryDescriptor(spec))
);
