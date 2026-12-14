/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/gatesAndTraps.js
 * Group 3 (8 labyrinth mega-gates, safehouses, and traversal structures) +
 * Group 4 (8 labyrinth traps and mechanical puzzle modules) for
 * pack_c6_labyrinth_floors_and_ff_crystals.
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
  createLabyrinthEntryDescriptor,
} from './labyrinthVoxelEngine.js';

/* ============================================================================
 * Group 3: 8 Labyrinth Gates, Safehouses & Traversal Structures
 * ========================================================================== */

function sculptBossBronzeGate(vol) {
  const bVy = vol.foundationVoxels; // 10 (-2.5m plinth)
  stampSubterraneanPlinth(vol, 3, 4, 32, 27, {
    deepRockA: 0x26242b,
    deepRockB: 0x33303b,
    stratumA: 0x454152,
    stratumB: 0x575266,
    trimStone: 0x7d768f,
    floorA: 0x524e5c,
    floorB: 0x635e70,
    mossOrAccent: 0x3f6e63,
  });

  // Massive stepped cut-stone portal jamb towers & entablature lintel
  vol.box(4, bVy, 10, 11, bVy + 20, 21, (vx, vy) => (((vx + vy) & 1) === 0 ? 0x5c576b : 0x756f87));
  vol.box(24, bVy, 10, 31, bVy + 20, 21, (vx, vy) => (((vx + vy) & 1) === 0 ? 0x5c576b : 0x756f87));
  vol.box(4, bVy + 16, 9, 31, bVy + 23, 22, 0x686278);
  vol.box(8, bVy + 23, 11, 27, bVy + 25, 20, 0x8a839c);

  // Double-leaf verdigris-patinated bronze relief doors swung slightly ajar leaving >= 2.4m (10 voxels) clear center
  for (const [dx0, dx1, zLeaf] of [[11, 13, 13], [22, 24, 13]]) {
    vol.box(dx0, bVy, zLeaf, dx1, bVy + 15, zLeaf + 4, (_vx, vy) =>
      ((vy >> 1) & 1) === 0 ? 0x436e62 : 0x8c6d3b,
      LAB_MAT_METAL
    );
    vol.set(dx0 === 11 ? 13 : 22, bVy + 7, zLeaf + 4, 0xd9a84e, LAB_MAT_METAL);
  }

  // Three recessed mana-crystal seal sockets in lintel frieze (cyan, violet, amber)
  vol.box(13, bVy + 18, 22, 14, bVy + 20, 22, 0x38bdf8, LAB_MAT_EMISSIVE);
  vol.box(17, bVy + 18, 22, 18, bVy + 20, 22, 0xc084fc, LAB_MAT_EMISSIVE);
  vol.box(21, bVy + 18, 22, 22, bVy + 20, 22, 0xfbbf24, LAB_MAT_EMISSIVE);

  // Flanking bronze guardian flame braziers on forecourt plinth
  for (const bx of [6, 28]) {
    vol.box(bx, bVy, 23, bx + 1, bVy + 4, 24, 0x3b404a, LAB_MAT_METAL);
    vol.box(bx, bVy + 5, 23, bx + 1, bVy + 6, 24, 0xff7b24, LAB_MAT_EMISSIVE);
  }
}

function sculptSafehouseWardStele(vol) {
  const bVy = vol.foundationVoxels;
  stampSubterraneanPlinth(vol, 3, 3, 28, 28, {
    deepRockA: 0x2b303a,
    deepRockB: 0x383f4d,
    stratumA: 0x4c5566,
    stratumB: 0x5e697d,
    trimStone: 0x8a94a8,
    floorA: 0x78736a,
    floorB: 0x635f57,
    mossOrAccent: 0x54785a,
  });

  // Vaulted stone safehouse shell (x=5..26, z=5..26) with wide 2.0m (8-voxel) +Z archway
  vol.box(5, bVy, 5, 26, bVy + 14, 26, (vx, vy, vz) =>
    (((vx >> 1) + (vy >> 1) + (vz >> 1)) & 1) === 0 ? 0x737b8c : 0x8c95a8
  );
  vol.box(7, bVy, 7, 24, bVy + 12, 24, 0);
  // Carve wide front entrance (+Z) & ventilation clerestory slits
  vol.box(12, bVy, 23, 19, bVy + 11, 27, 0);
  vol.box(11, bVy + 11, 26, 20, bVy + 12, 27, 0xb89248, LAB_MAT_METAL);
  // Stepped pitched stone vault roof
  for (let s = 0; s <= 5; s += 1) {
    vol.box(5 + s, bVy + 14 + s, 5, 26 - s, bVy + 14 + s, 26, (s & 1) === 0 ? 0x4a5568 : 0x5f6b80);
  }

  // Central anti-monster warm white-gold warding stele obelisk inside chamber
  vol.box(14, bVy, 13, 17, bVy + 2, 16, 0x4a5261);
  vol.box(15, bVy + 2, 14, 16, bVy + 10, 15, 0xfef3c7, LAB_MAT_EMISSIVE);
  vol.box(14, bVy + 5, 14, 17, bVy + 6, 15, 0xd4a24c, LAB_MAT_METAL);

  // Explorer field-repair iron anvil & wooden ration crate inside safehouse corners
  vol.box(8, bVy, 9, 10, bVy + 2, 10, 0x373d47, LAB_MAT_METAL);
  vol.box(21, bVy, 9, 23, bVy + 2, 11, 0x856242);
}

function sculptTeleportRunePad(vol) {
  const bVy = vol.foundationVoxels; // 8 (-2.0m plinth)
  stampSubterraneanPlinth(vol, 3, 3, 28, 28, {
    deepRockA: 0x1d202e,
    deepRockB: 0x282c40,
    stratumA: 0x363b54,
    stratumB: 0x464d6b,
    trimStone: 0x737d9e,
    floorA: 0x2a2f42,
    floorB: 0x394059,
    mossOrAccent: 0x2d667a,
  });

  // Two-tier stepped octagonal obsidian & brass astrolabe platform centered at (15.5, 15.5)
  for (let vy = bVy; vy <= bVy + 2; vy += 1) {
    const r = vy === bVy ? 10 : 8;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax + az > Math.round(r * 1.4)) continue;
        const isRuneGroove =
          vy === bVy + 2 &&
          ((ax === 5 && az <= 5) || (az === 5 && ax <= 5) || ax === az || (ax <= 1 && az <= 1));
        const isBrassRim = ax + az === Math.round(r * 1.4) || ax === r || az === r;
        vol.set(
          15 + dx,
          vy,
          15 + dz,
          isRuneGroove ? 0x38bdf8 : (isBrassRim ? 0xc79846 : 0x262a3b),
          isRuneGroove ? LAB_MAT_EMISSIVE : (isBrassRim ? LAB_MAT_METAL : LAB_MAT_MATTE)
        );
      }
    }
  }

  // Four corner positioning crystal pylons around the waypoint dais
  for (const [px, pz] of [[5, 5], [25, 5], [5, 25], [25, 25]]) {
    vol.box(px - 1, bVy, pz - 1, px + 1, bVy + 5, pz + 1, 0x454c66);
    vol.box(px - 1, bVy + 5, pz - 1, px + 1, bVy + 5, pz + 1, 0xc79846, LAB_MAT_METAL);
    vol.box(px, bVy + 6, pz, px, bVy + 9, pz, 0x67e8f9, LAB_MAT_EMISSIVE);
  }
}

function sculptCampfireSupplyNiche(vol) {
  const bVy = vol.foundationVoxels;
  stampSubterraneanPlinth(vol, 3, 3, 28, 28, {
    deepRockA: 0x2e2a25,
    deepRockB: 0x3d3730,
    stratumA: 0x524a41,
    stratumB: 0x665c50,
    trimStone: 0x877b6c,
    floorA: 0x6e6559,
    floorB: 0x595147,
    mossOrAccent: 0x4d734c,
  });

  // Sheltered recessed stone alcove vault open on +Z front (x=5..26, z=5..24, clear width >= 2.2m)
  vol.box(5, bVy, 5, 26, bVy + 13, 24, (vx, vy, vz) =>
    ((hashLab3(vx >> 1, vy >> 1, vz >> 1) & 1) === 0 ? 0x6b6257 : 0x82776a)
  );
  vol.box(7, bVy, 7, 24, bVy + 11, 25, 0);
  // Mossy stepped gable hood over alcove
  for (let s = 0; s <= 4; s += 1) {
    vol.box(5 + s, bVy + 14 + s, 5, 26 - s, bVy + 14 + s, 24, s === 0 ? 0x4c7048 : 0x5c5349);
  }

  // Stone-kerbed ember hearth + iron tripod + suspended black-iron soup pot at center
  vol.box(13, bVy, 13, 18, bVy + 1, 18, 0x47423d);
  vol.box(14, bVy + 1, 14, 17, bVy + 2, 17, 0xff6b1a, LAB_MAT_EMISSIVE);
  vol.box(13, bVy + 2, 15, 13, bVy + 6, 15, 0x363b42, LAB_MAT_METAL);
  vol.box(18, bVy + 2, 15, 18, bVy + 6, 15, 0x363b42, LAB_MAT_METAL);
  vol.box(13, bVy + 6, 15, 18, bVy + 6, 15, 0x363b42, LAB_MAT_METAL);
  vol.box(15, bVy + 3, 14, 16, bVy + 5, 16, 0x292d33, LAB_MAT_METAL);

  // Stacked dry firewood crate (West wall), iron-hooped water cask & resting bench (East wall)
  vol.box(8, bVy, 9, 11, bVy + 3, 12, 0x87623e);
  vol.box(8, bVy + 3, 9, 11, bVy + 3, 12, 0xab8154);
  vol.box(21, bVy, 9, 23, bVy + 3, 11, 0x63472d);
  vol.box(21, bVy + 1, 9, 23, bVy + 1, 11, 0x454c57, LAB_MAT_METAL);
  vol.box(21, bVy, 15, 23, bVy + 1, 21, 0x7a593a);
}

function sculptPortcullisLiftGate(vol) {
  const bVy = vol.foundationVoxels;
  stampSubterraneanPlinth(vol, 3, 5, 28, 26, {
    deepRockA: 0x252830,
    deepRockB: 0x323640,
    stratumA: 0x454a57,
    stratumB: 0x575d6e,
    trimStone: 0x7a8194,
    floorA: 0x595e6b,
    floorB: 0x484c57,
    mossOrAccent: 0x4c6652,
  });

  // Heavy masonry gateway piers & upper winch gallery bridge
  vol.box(4, bVy, 11, 10, bVy + 19, 20, 0x5e6475);
  vol.box(21, bVy, 11, 27, bVy + 19, 20, 0x5e6475);
  vol.box(4, bVy + 13, 10, 27, bVy + 20, 21, 0x6e7587);

  // Raised spiked black-iron portcullis suspended above 2.75m (11-voxel) clear passage (x=11..20 = 2.5m wide)
  for (let px = 11; px <= 20; px += 2) {
    vol.box(px, bVy + 11, 15, px, bVy + 18, 16, 0x2e333d, LAB_MAT_METAL);
  }
  vol.box(11, bVy + 12, 15, 20, bVy + 12, 16, 0x2e333d, LAB_MAT_METAL);

  // Overhead brass ratchet gear, iron chain & stone counterweight block + side wall crank lever
  stampSteppedBrassGear(vol, 15, bVy + 21, 15, 3, 'xy', {
    ironDark: 0x2e333d,
    brassMain: 0xb88b3e,
    brassBright: 0xe0b458,
  });
  vol.box(23, bVy + 12, 21, 25, bVy + 16, 22, 0x414652);
  vol.box(24, bVy + 16, 21, 24, bVy + 20, 21, 0x2e333d, LAB_MAT_METAL);
  // Side hand-lever & glowing status rune
  vol.box(8, bVy + 4, 21, 9, bVy + 6, 22, 0xb88b3e, LAB_MAT_METAL);
  vol.set(8, bVy + 8, 21, 0x4ade80, LAB_MAT_EMISSIVE);
  vol.set(22, bVy + 8, 21, 0x4ade80, LAB_MAT_EMISSIVE);
}

function sculptGearLiftPlatform(vol) {
  const bVy = vol.foundationVoxels; // 8 (-2.0m plinth)
  stampSubterraneanPlinth(vol, 3, 3, 28, 28, {
    deepRockA: 0x29272b,
    deepRockB: 0x38353b,
    stratumA: 0x4d4952,
    stratumB: 0x615c66,
    trimStone: 0x87818f,
    floorA: 0x545059,
    floorB: 0x433f47,
    mossOrAccent: 0x785f37,
  });

  // Four corner iron-strapped stone guide columns + vertical brass toothed racks (vy = bVy..bVy+22)
  const posts = [[6, 6], [24, 6], [6, 24], [24, 24]];
  for (const [px, pz] of posts) {
    vol.box(px - 1, bVy, pz - 1, px + 1, bVy + 22, pz + 1, 0x625e69);
    for (let vy = bVy + 1; vy <= bVy + 21; vy += 2) {
      vol.set(px, vy, pz + (pz < 15 ? 2 : -2), 0xc79846, LAB_MAT_METAL);
    }
  }
  // Top tie-frame beams uniting the 4 lift shaft columns
  vol.box(5, bVy + 22, 5, 25, bVy + 23, 7, 0x3b404a, LAB_MAT_METAL);
  vol.box(5, bVy + 22, 23, 25, bVy + 23, 25, 0x3b404a, LAB_MAT_METAL);
  vol.box(5, bVy + 22, 5, 7, bVy + 23, 25, 0x3b404a, LAB_MAT_METAL);
  vol.box(23, bVy + 22, 5, 25, bVy + 23, 25, 0x3b404a, LAB_MAT_METAL);

  // Mid-height oak-and-brass elevator carriage platform locked onto the 4 guide racks (vy = bVy+8..bVy+10)
  vol.box(7, bVy + 8, 7, 23, bVy + 9, 23, (vx, _vy, vz) =>
    (((vx + vz) >> 1) & 1) === 0 ? 0x785638 : 0x5e422a
  );
  // Brass safety railings & corner pinion gears engaging the vertical racks
  vol.box(8, bVy + 10, 8, 22, bVy + 11, 8, 0xb88b3e, LAB_MAT_METAL);
  vol.box(8, bVy + 10, 22, 22, bVy + 11, 22, 0xb88b3e, LAB_MAT_METAL);
  for (const [gx, gz] of [[7, 8], [23, 8], [7, 22], [23, 22]]) {
    vol.box(gx - 1, bVy + 8, gz - 1, gx + 1, bVy + 10, gz + 1, 0xd9a84e, LAB_MAT_METAL);
  }
  // Central mana-crystal battery control pedestal on lift deck
  vol.box(14, bVy + 10, 14, 16, bVy + 13, 16, 0x3b404a, LAB_MAT_METAL);
  vol.box(15, bVy + 13, 15, 15, bVy + 15, 15, 0x38bdf8, LAB_MAT_EMISSIVE);
}

function sculptReliefVaultCorridor(vol) {
  const bVy = vol.foundationVoxels;
  stampSubterraneanPlinth(vol, 3, 3, 28, 28, {
    deepRockA: 0x2d2936,
    deepRockB: 0x3b3647,
    stratumA: 0x4f495e,
    stratumB: 0x635c75,
    trimStone: 0x948ca8,
    floorA: 0x7d768c,
    floorB: 0x666075,
    mossOrAccent: 0x8c6d3b,
  });

  // Left (West x=5..8) & Right (East x=23..26) colonnaded relief walls framing a wide 3.5m vaulted corridor
  for (const [wx0, wx1] of [[5, 8], [23, 26]]) {
    vol.box(wx0, bVy, 4, wx1, bVy + 13, 27, 0x78718a);
    // Projecting stone pilasters every 5 voxels
    const innerX = wx0 === 5 ? 9 : 22;
    for (const pz of [5, 10, 15, 20, 25]) {
      vol.box(innerX, bVy, pz, innerX, bVy + 13, pz + 1, 0x9e96b3);
    }
    // Polychrome recessed mural panels (azure & gold-ochre crystal-mining relief) between pilasters
    const recessX = wx0 === 5 ? 8 : 23;
    for (const mz of [7, 12, 17, 22]) {
      vol.box(recessX, bVy + 3, mz, recessX, bVy + 9, mz + 2, (vx, vy, vz) =>
        ((vy + vz) % 3 === 0) ? 0xd4a24c : (((vy + vx) & 1) === 0 ? 0x2563eb : 0x0d9488)
      );
    }
  }

  // Stepped polychrome stone barrel vault spanning overhead (vy = bVy+13..bVy+19)
  for (let s = 0; s <= 6; s += 1) {
    vol.box(5 + s, bVy + 13 + s, 4, 26 - s, bVy + 14 + s, 27, (s & 1) === 0 ? 0x5c566e : 0x857e99);
  }

  // Glowing crystal wall-sconce torches along interior pilasters
  for (const sz of [10, 20]) {
    vol.set(10, bVy + 8, sz, 0xc79846, LAB_MAT_METAL);
    vol.set(10, bVy + 9, sz, 0x7dd3fc, LAB_MAT_EMISSIVE);
    vol.set(21, bVy + 8, sz, 0xc79846, LAB_MAT_METAL);
    vol.set(21, bVy + 9, sz, 0x7dd3fc, LAB_MAT_EMISSIVE);
  }
}

function sculptBrokenBridgeSpringpad(vol) {
  const bVy = vol.foundationVoxels; // 8 (-2.0m plinth)
  // South stone bridgehead abutment pier (z = 14..29), leaving North abyss drop-off over lower rock shelf
  stampSubterraneanPlinth(vol, 3, 3, 28, 29, {
    deepRockA: 0x2b2d36,
    deepRockB: 0x373a45,
    stratumA: 0x4b4f5e,
    stratumB: 0x5f6475,
    trimStone: 0x8c92a6,
    floorA: 0x737787,
    floorB: 0x5c606e,
    mossOrAccent: 0x4d7558,
  });
  // Carve broken abyss drop on North end (z = 4..14, vy = 5..7)
  vol.box(4, 5, 4, 27, bVy - 1, 14, 0);

  // Shattered cut-stone bridge parapet piers on South abutment
  vol.box(7, bVy, 15, 9, bVy + 6, 27, 0x7d8294);
  vol.box(22, bVy, 15, 24, bVy + 6, 27, 0x7d8294);

  // Heavy iron hinge axle, counterweight chains & ascending timber-and-brass springboard ramp projecting North over chasm
  vol.box(10, bVy, 18, 21, bVy + 1, 24, 0x434954, LAB_MAT_METAL);
  for (let s = 0; s <= 12; s += 1) {
    const vz = 18 - s;
    const vy = bVy + 1 + (s >> 1);
    vol.box(11, vy, vz, 20, vy + 1, vz, ((s >> 1) & 1) === 0 ? 0x825c3a : 0x66472c);
    if (s === 11 || s === 12) {
      vol.box(11, vy + 1, vz, 20, vy + 1, vz, 0xd4a44e, LAB_MAT_METAL);
    }
  }

  // Under-mounted pressurized cyan wind-rune booster crystal crib supporting springboard nose
  vol.box(13, bVy, 13, 18, bVy + 3, 15, 0x3b414d, LAB_MAT_METAL);
  vol.box(14, bVy + 3, 11, 17, bVy + 5, 13, 0x38bdf8, LAB_MAT_EMISSIVE);
  // Taut iron hold-back chains anchored back to stone parapet piers
  for (let c = 0; c <= 6; c += 1) {
    vol.set(10, bVy + 3 + (c >> 1), 16 - c, 0x353b45, LAB_MAT_METAL);
    vol.set(21, bVy + 3 + (c >> 1), 16 - c, 0x353b45, LAB_MAT_METAL);
  }
}

/* ============================================================================
 * Group 4: 8 Labyrinth Traps & Mechanical Modules (prop / relic, y = 0 grounded)
 * ========================================================================== */

function sculptRockfallPressurePlate(vol) {
  // Surrounded dark flagstone curb (vy = 0..1)
  vol.box(1, 0, 1, 16, 1, 16, (vx, _vy, vz) => (((vx >> 2) + (vz >> 2)) & 1) === 0 ? 0x4a4e59 : 0x3b3e47);
  // Pale stone-dust telltale seam & 4 exposed brass spring-pin corners around central plate
  vol.box(4, 1, 4, 13, 1, 13, 0xa8a296);
  for (const [px, pz] of [[4, 4], [13, 4], [4, 13], [13, 13]]) {
    vol.box(px, 1, pz, px, 2, pz, 0xc99642);
  }
  // Slightly proud central trigger slab (vy = 2..3) etched with warning chevron grooves
  vol.box(5, 2, 5, 12, 3, 12, (vx, _vy, vz) =>
    (vx === 8 || vx === 9 || vz === 8 || vz === 9) ? 0x736b5e : 0x948e82
  );
  vol.box(8, 3, 8, 9, 3, 9, 0xf59e0b, LAB_MAT_EMISSIVE);
  vol.set(2, 1, 2, 0x52734d);
}

function sculptFirejetBeastWall(vol) {
  // Recessed ashlar masonry wall block & hearth-soot apron (vy = 0..17)
  vol.box(2, 0, 2, 17, 1, 15, (vx, _vy, vz) => (vz >= 11 ? 0x262220 : 0x57535e));
  vol.box(2, 2, 2, 17, 17, 7, (vx, vy) => (((vx + vy) >> 1) & 1) === 0 ? 0x66616e : 0x524e59);
  vol.box(2, 16, 2, 17, 17, 9, 0x827c8c);

  // Roaring red-bronze lion/beast relief head projecting on +Z face (x=6..13, y=5..14, z=7..12)
  vol.box(5, 5, 7, 14, 14, 9, 0x8c5332);
  vol.box(6, 7, 9, 13, 13, 11, 0xb56c3f);
  // Brow mane & brass fangs
  vol.box(6, 13, 9, 13, 14, 12, 0xd49b4b);
  vol.set(7, 8, 12, 0xe2c792);
  vol.set(12, 8, 12, 0xe2c792);
  // Incandescent pilot-flame nozzle inside roaring maw + copper naphtha feed pipe under chin
  vol.box(8, 8, 9, 11, 10, 11, 0xff5514, LAB_MAT_EMISSIVE);
  vol.box(9, 2, 7, 10, 5, 9, 0x9e5834);
}

function sculptPendulumBladeSlot(vol) {
  // Slotted stone corridor base with black-iron blade track & scrape marks (vy = 0..2)
  vol.box(1, 0, 3, 20, 2, 14, (vx) => ((vx >> 2) & 1) === 0 ? 0x545866 : 0x686d7d);
  vol.box(4, 2, 8, 17, 2, 9, 0x22262e);
  vol.box(5, 2, 7, 16, 2, 7, 0x9ca3af);

  // Twin braced stone-and-iron gallows arch piers framing the swinging scythe slot
  vol.box(2, 3, 5, 4, 21, 12, 0x4b505e);
  vol.box(17, 3, 5, 19, 21, 12, 0x4b505e);
  vol.box(2, 20, 6, 19, 22, 11, 0x363c47);

  // Brass pivot journal, forged-iron pendulum arm & gleaming double-edged crescent steel axe blade
  vol.box(9, 19, 7, 12, 21, 10, 0xc79846);
  vol.box(10, 8, 8, 11, 19, 9, 0x3b414d);
  vol.box(6, 5, 8, 15, 9, 9, 0x94a3b8);
  vol.box(5, 4, 8, 16, 5, 9, 0xe2e8f0);
  vol.set(10, 20, 11, 0xef4444, LAB_MAT_EMISSIVE);
}

function sculptPoisonDartWall(vol) {
  // Polychrome carved stone wall segment + floor slab with taut low copper tripwire
  vol.box(2, 0, 2, 17, 1, 15, 0x4e525e);
  vol.box(2, 2, 3, 17, 16, 7, (vx, vy) => (((vx >> 1) + (vy >> 1)) & 1) === 0 ? 0x6e7382 : 0x5a5f6e);
  vol.box(2, 15, 2, 17, 16, 8, 0x8a90a1);

  // Three staggered rows of dark honeycomb dart embrasures stained with purple-green venom moss
  for (const ry of [5, 9, 13]) {
    for (const rx of [5, 9, 13]) {
      vol.set(rx, ry, 7, 0x1a1d24);
      vol.set(rx + 1, ry - 1, 7, 0x4d7c42);
      vol.set(rx - 1, ry, 7, 0x7e22ce);
    }
  }

  // Low brass tripwire pegs & tensioned copper wire stretched across z = 12 at ankle height
  vol.box(3, 2, 12, 3, 3, 12, 0xc79846);
  vol.box(16, 2, 12, 16, 3, 12, 0xc79846);
  vol.box(4, 2, 12, 15, 2, 12, 0xb87333);
}

function sculptFlipSpikeGrate(vol) {
  // Sunken venom-spike pit enclosed by solid cut-stone floor border (vy = 0..4)
  vol.box(1, 0, 1, 18, 4, 18, 0x525766);
  vol.box(4, 1, 4, 15, 4, 15, 0);
  vol.box(3, 4, 3, 16, 4, 16, 0x787f91);
  vol.box(4, 4, 4, 15, 4, 15, 0);

  // Glistening poison-tipped steel spikes anchored to pit floor (vy = 1..3)
  for (const sx of [5, 8, 11, 14]) {
    for (const sz of [5, 8, 11, 14]) {
      vol.set(sx, 1, sz, 0x3b414d);
      vol.set(sx, 2, sz, 0xcbd5e1);
      vol.set(sx, 3, sz, 0x4ade80, LAB_MAT_EMISSIVE);
    }
  }

  // Central brass pivot trunnion bar + partially tilted cast-iron floor grate revealing trap!
  vol.box(3, 4, 9, 16, 4, 10, 0xc79846);
  vol.set(2, 4, 2, 0x4f7549);
  for (let gx = 5; gx <= 14; gx += 2) {
    // Tilted grate bars: dipping on -Z, kicking up on +Z around axle z = 9..10
    vol.box(gx, 3, 5, gx, 3, 8, 0x2e3440);
    vol.box(gx, 5, 11, gx, 5, 14, 0x2e3440);
    // Connect tilted bars cleanly to axle at z = 9..10
    vol.set(gx, 4, 8, 0x2e3440);
    vol.set(gx, 4, 11, 0x2e3440);
  }
}

function sculptRuneChainPillar(vol) {
  // Hexagonal-stepped black obsidian base & binding bollard shaft (vy = 0..21)
  vol.box(3, 0, 3, 16, 2, 16, 0x222530);
  for (let vy = 3; vy <= 18; vy += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 6) continue;
        const isRune = (vy % 4 === 1) && (dx === 0 || dz === 0);
        vol.set(
          9 + dx,
          vy,
          9 + dz,
          isRune ? 0xa855f7 : 0x2d3142,
          isRune ? LAB_MAT_EMISSIVE : LAB_MAT_MATTE
        );
      }
    }
  }

  // Coiled barbed forged-iron chains wrapping bollard & anchored to base corners
  for (const cy of [6, 11, 15]) {
    vol.box(4, cy, 5, 14, cy, 13, (vx, _y, vz) =>
      (vx === 4 || vx === 14 || vz === 5 || vz === 13) ? 0x4b5363 : 0
    );
  }
  vol.box(4, 2, 4, 5, 6, 5, 0x4b5363);
  vol.box(13, 2, 13, 14, 6, 14, 0x4b5363);

  // Brass crown collar & destructible crimson ward-core crystal at summit
  vol.box(6, 19, 6, 12, 19, 12, 0xc79846);
  stampFacetedCrystalPrism(vol, 9, 20, 9, 6, 2, {
    collarDark: 0x2d1f2d,
    collarTrim: 0xc79846,
    crystalDeep: 0xb91c1c,
    crystalMid: 0xef4444,
    crystalTip: 0xfecaca,
  });
}

function sculptMiasmaVentNozzle(vol) {
  // Mossy swamp-stone flange base & sulfur-crusted bronze pipe neck (vy = 0..8)
  vol.box(2, 0, 2, 17, 2, 17, (vx, _vy, vz) => (((vx + vz) & 1) === 0 ? 0x3b4a3e : 0x4e6149));
  vol.box(5, 2, 5, 14, 4, 14, 0x6e693b);
  vol.box(7, 4, 7, 12, 9, 12, 0x5c6e49);

  // Perforated bronze bulbous miasma valve cap crusted with yellow-green sulfur & violet toxin dew
  for (let vy = 9; vy <= 14; vy += 1) {
    const r = vy <= 11 ? 5 : (15 - vy);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > r + 2) continue;
        const isNozzleDew = ((dx + dz + vy) % 4 === 0) && vy >= 10;
        const hex = isNozzleDew ? 0xc084fc : (vy === 10 ? 0xa3a83b : 0x6b784e);
        vol.set(9 + dx, vy, 9 + dz, hex, isNozzleDew ? LAB_MAT_EMISSIVE : LAB_MAT_MATTE);
      }
    }
  }
  vol.box(9, 15, 9, 10, 16, 10, 0x84cc16, LAB_MAT_EMISSIVE);
}

function sculptTrapDecoyChest(vol) {
  // Dungeon flagstone plinth under chest (vy = 0..1)
  vol.box(1, 0, 2, 18, 1, 17, (vx, _vy, vz) => (((vx >> 2) + (vz >> 2)) & 1) === 0 ? 0x4c505e : 0x3d404d);

  // Crimson-lacquered oak treasure chest body & vaulted lid (x=4..15, y=2..10, z=6..13)
  vol.box(4, 2, 6, 15, 7, 13, 0x7f2626);
  vol.box(4, 8, 6, 15, 9, 13, 0x992e2e);
  vol.box(5, 10, 7, 14, 10, 12, 0x992e2e);

  // Gleaming brass corner straps & oversized false front lock escutcheon (+Z at z=13..14)
  for (const cx of [4, 15]) {
    vol.box(cx, 2, 6, cx, 9, 6, 0xd4a44e);
    vol.box(cx, 2, 13, cx, 9, 13, 0xd4a44e);
  }
  vol.box(9, 5, 13, 10, 8, 14, 0xfacc15);

  // Scout telltale on rear (-Z at z=3..5): brass poison-needle magazine, exhaust vent & steel trip-cable!
  vol.box(7, 2, 4, 12, 5, 5, 0x363b47);
  vol.set(8, 4, 4, 0x4ade80, LAB_MAT_EMISSIVE);
  vol.set(11, 4, 4, 0x4ade80, LAB_MAT_EMISSIVE);
  vol.box(9, 1, 2, 10, 2, 4, 0x94a3b8);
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
    doorClearWidthM: 2.4,
    doorClearHeightM: 3.5,
    wallHeightM: 5.0,
    tags: ['labyrinth', 'boss_gate', 'bronze_relief', 'crystal_lock'],
    voxelSize: 0.25,
    sx: 36,
    sy: 38,
    sz: 32,
    foundationVoxels: 10,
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
    doorClearHeightM: 2.75,
    wallHeightM: 3.75,
    tags: ['labyrinth', 'safehouse', 'ward_stele', 'rest_sanctuary'],
    voxelSize: 0.25,
    sx: 32,
    sy: 32,
    sz: 32,
    foundationVoxels: 10,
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
    voxelSize: 0.25,
    sx: 32,
    sy: 20,
    sz: 32,
    foundationVoxels: 8,
    declaredPrimitives: 140,
    declaredVertices: 10500,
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
    doorClearWidthM: 2.25,
    doorClearHeightM: 2.75,
    wallHeightM: 3.5,
    tags: ['labyrinth', 'campfire_niche', 'supply_cache', 'cooking_pot'],
    voxelSize: 0.25,
    sx: 32,
    sy: 30,
    sz: 32,
    foundationVoxels: 10,
    declaredPrimitives: 165,
    declaredVertices: 13000,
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
    doorClearWidthM: 2.25,
    doorClearHeightM: 2.75,
    wallHeightM: 4.75,
    tags: ['labyrinth', 'portcullis', 'lift_gate', 'ratchet_winch'],
    voxelSize: 0.25,
    sx: 32,
    sy: 36,
    sz: 32,
    foundationVoxels: 10,
    declaredPrimitives: 175,
    declaredVertices: 13500,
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
    voxelSize: 0.25,
    sx: 32,
    sy: 34,
    sz: 32,
    foundationVoxels: 8,
    declaredPrimitives: 165,
    declaredVertices: 13000,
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
    doorClearWidthM: 2.25,
    doorClearHeightM: 3.0,
    wallHeightM: 3.5,
    tags: ['labyrinth', 'vaulted_corridor', 'polychrome_relief', 'crystal_sconce'],
    voxelSize: 0.25,
    sx: 32,
    sy: 32,
    sz: 32,
    foundationVoxels: 10,
    declaredPrimitives: 175,
    declaredVertices: 14000,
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
    voxelSize: 0.25,
    sx: 32,
    sy: 24,
    sz: 32,
    foundationVoxels: 8,
    declaredPrimitives: 155,
    declaredVertices: 12000,
    socketRole: 'leap_wind_ramp',
    actionId: 'vault_across_chasm',
    sculptFn: sculptBrokenBridgeSpringpad,
  },

  // Group 4: 8 Labyrinth Traps & Mechanical Modules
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
    voxelSize: 0.125,
    sx: 18,
    sy: 6,
    sz: 18,
    foundationVoxels: 0,
    declaredPrimitives: 36,
    declaredVertices: 1800,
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
    voxelSize: 0.125,
    sx: 20,
    sy: 19,
    sz: 18,
    foundationVoxels: 0,
    declaredPrimitives: 48,
    declaredVertices: 2400,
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
    voxelSize: 0.125,
    sx: 22,
    sy: 24,
    sz: 18,
    foundationVoxels: 0,
    declaredPrimitives: 52,
    declaredVertices: 2600,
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
    voxelSize: 0.125,
    sx: 20,
    sy: 18,
    sz: 18,
    foundationVoxels: 0,
    declaredPrimitives: 48,
    declaredVertices: 2400,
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
    voxelSize: 0.125,
    sx: 20,
    sy: 8,
    sz: 20,
    foundationVoxels: 0,
    declaredPrimitives: 52,
    declaredVertices: 2600,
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
    voxelSize: 0.125,
    sx: 20,
    sy: 28,
    sz: 20,
    foundationVoxels: 0,
    declaredPrimitives: 54,
    declaredVertices: 2800,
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
    voxelSize: 0.125,
    sx: 20,
    sy: 18,
    sz: 20,
    foundationVoxels: 0,
    declaredPrimitives: 56,
    declaredVertices: 3000,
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
    voxelSize: 0.125,
    sx: 20,
    sy: 14,
    sz: 20,
    foundationVoxels: 0,
    declaredPrimitives: 46,
    declaredVertices: 2400,
    socketRole: 'inspect_rear_vent',
    actionId: 'disarm_decoy_chest_needle',
    sculptFn: sculptTrapDecoyChest,
  },
];

export const GATES_AND_TRAPS_ENTRIES = Object.freeze(
  GATES_AND_TRAPS_SPECS.map((spec) => createLabyrinthEntryDescriptor(spec))
);
