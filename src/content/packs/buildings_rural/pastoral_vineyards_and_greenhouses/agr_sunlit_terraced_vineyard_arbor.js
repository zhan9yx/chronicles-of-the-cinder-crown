/**
 * @file src/content/packs/buildings_rural/pastoral_vineyards_and_greenhouses/agr_sunlit_terraced_vineyard_arbor.js
 * Sunlit Terraced Vineyard Arbor (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (6.80m W x 4.60m H x 5.40m D -> 136 x 92 x 108 vox):
 * - Limestone-terraced hillside vineyard deck flanking an honest 2.00m W x 2.50m H
 *   unobstructed central flagstone pergola walkway
 * - Dressed cream-limestone chamfered piers supporting oak girders, rafters, lath slats,
 *   and a raised arched timber center arbor crest peaking at 4.60m exact
 * - Cascading emerald grape-vine curtains draped organically over the pergola heavy with
 *   clustered royal-purple grapes (`glaze`)
 * - West terrace: tiered limestone retaining walls with dark-soil vine trellises &
 *   terracotta amphorae (`glaze`)
 * - East terrace: DRY carved stone grape-pressing vat (`fluidContainers`, initialMass: 0,
 *   dryShell: true, zero static water) under an oak screw-press frame, stacked pyramid
 *   of oak wine casks with iron hoops & brass spigots, plus warm arbor lanterns (`emissive_rune`)
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawAmphora,
  drawBarrelH,
  drawBeam6,
  drawDryRectTrough,
  drawFootprintAnchors,
  drawGrapeCluster,
  drawHangingLantern,
  drawLine6,
  drawPolylineTapered6,
  finishPastoralHandle,
  hash2,
  hash3,
} from './pastoral_helpers.js';

export const entryId = 'agr_sunlit_terraced_vineyard_arbor';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 2.0; // 40 vox clear limestone pergola walkway!
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'iron',
  'brass',
  'soil',
  'foliage',
  'glaze',
  'emissive_rune',
]);

// Clear pergola corridor runs straight through Z across x in [52..91] (cx=72 -> -20..+19 = 40 vox = 2.00m)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 4,
  xMinOff: -20,
  xMaxOff: 19,
  minClearHeightVox: 50, // y = 5..54 -> 2.50m unobstructed headroom!
  zMinOff: -50,
  zMaxOff: 50,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'vat_vineyard_grape_press',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 2.05, y: 0.65, z: -0.75 }),
    rimY: 0.95,
    capacityLiters: 240,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function buildGrid() {
  const dimX = 144;
  const dimY = 96;
  const dimZ = 116;
  const cx = 72;
  const cz = 58;

  // Even-aligned bounds -> 0.00% drift at LOD0 & LOD1:
  // x: [4..139] = 136 vox = 6.80m, y: [0..91] = 92 vox = 4.60m, z: [4..111] = 108 vox = 5.40m
  const xMin = 4;
  const xMax = 139;
  const zMin = 4;
  const zMax = 111;
  const yMax = 91;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Sunlit cream-limestone & honeyed-oak vineyard painters
  const limestoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xddd1b4,
    plane: 'xy',
    courseH: 5,
    blockW: 11,
    mortarHex: 0x9c8e73,
    variation: 0.065,
    seed: 311,
  });
  const limestoneZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd4c7aa,
    plane: 'zy',
    courseH: 5,
    blockW: 11,
    mortarHex: 0x94876c,
    variation: 0.065,
    seed: 313,
  });
  const flagstoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc9bc9e,
    plane: 'xz',
    blockW: 8,
    blockD: 9,
    mortarHex: 0x867a63,
    variation: 0.075,
    seed: 317,
  });
  const stonePlinth = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xa29886,
    plane: 'xy',
    courseH: 4,
    blockW: 9,
    mortarHex: 0x676053,
    variation: 0.075,
    seed: 331,
  });
  const capStone = (x, y, z) => {
    const n = hash3(x >> 2, y >> 2, z >> 2, 337);
    return n > 0.6 ? 0xeae0c8 : n > 0.28 ? 0xded3b8 : 0xcabca0;
  };
  const honeyOak = paint('timber', 0x76502c, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.075 });
  const caskOak = paint('timber', 0x6e4323, { plane: 'zy', plankW: 2, plankLen: 16, variance: 0.08 });
  const vineWood = paint('timber', 0x563922, { variance: 0.09 });
  const cutEndgrain = paint('endgrain', 0xb88f60, { variance: 0.07 });
  const terracottaTile = (x, y, z) => lerpColorHex(0xb44f2c, 0xd86e44, hash2(x >> 1, y >> 1, 347));
  const amphoraGlaze = (x, y, z) => {
    const stripe = Math.sin(y * 0.45) * 0.5 + 0.5;
    return lerpColorHex(0xae4d2e, 0xdc7648, stripe * 0.6 + 0.2);
  };
  const darkIron = paint('metal', 0x2d3238, { variance: 0.065 });
  const warmBrass = (x, y, z) => lerpColorHex(0xa87c2a, 0xe4ba52, (Math.sin(x * 0.3 + y * 0.3) * 0.5 + 0.5) * 0.7 + 0.2);
  const vineyardSoil = (x, y, z) => {
    const furrow = Math.sin(z * 0.5) * 0.5 + 0.5;
    return lerpColorHex(0x4a3420, 0x6b4b2f, furrow * 0.65 + hash2(x >> 1, z >> 1, 349) * 0.35);
  };
  const emeraldVine = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 353);
    if (h > 0.85) return 0x6da63c;
    if (h > 0.42) return 0x3b7d31;
    return 0x265c24;
  };
  const grassEdge = (x, y, z) => {
    const h = hash2(x >> 1, z >> 1, 359);
    if (h > 0.88) return 0xe8c448;
    return lerpColorHex(0x4a7b34, 0x73a548, hash2(x, z, 367));
  };
  const purpleGrape = (x, y, z) => {
    const sheen = Math.sin(x * 0.7 + y * 0.6 + z * 0.7) * 0.5 + 0.5;
    return sheen > 0.66 ? 0x9b4cb8 : sheen > 0.3 ? 0x6d2a8c : 0x4b1a64;
  };
  const lanternGlow = (x, y, z) => {
    const p = Math.sin(x * 0.4 + y * 0.35 + z * 0.4) * 0.5 + 0.5;
    return p > 0.6 ? 0xfff1a6 : p > 0.25 ? 0xffb638 : 0xe4791c;
  };

  const walkX0 = 50; // 44 vox wide paved walkway; probed x=[52..91] = 2.00m clear!
  const walkX1 = 93;
  const floorY = 4;

  // ---------------------------------------------------------------------------
  // 1. Two-Tier Limestone Terraced Deck & Central Paved Walkway (y = 0..12)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 6 && edgeZ < 6 && (6 - edgeX) + (6 - edgeZ) > 7) continue;

      const inWalk = x >= walkX0 && x <= walkX1;
      const inWestTier = x <= 49 && z >= 8 && z <= 107;
      const inEastTier = x >= 94 && z >= 8 && z <= 107;

      // Grounded stone base
      g.set(x, 0, z, stonePlinth(x, 0, z), 'stone');
      g.set(x, 1, z, stonePlinth(x, 1, z), 'stone');

      if (inWalk) {
        g.set(x, 2, z, stonePlinth(x, 2, z), 'stone');
        g.set(x, 3, z, limestoneXY(x, 3, z), 'ashlar');
        g.set(x, floorY, z, flagstoneXZ(x, floorY, z), 'ashlar');
      } else if (inWestTier) {
        // Two-stepped sunlit vineyard soil terrace on west side
        const tierH = x <= 26 ? 12 : 8;
        const isRetain = x === 49 || x === 26 || z === 8 || z === 107 || x === xMin;
        for (let y = 2; y <= tierH; y += 1) {
          if (isRetain || y < tierH) {
            g.set(x, y, z, y === tierH ? capStone(x, y, z) : limestoneZY(x, y, z), 'ashlar');
          } else {
            g.set(x, y, z, vineyardSoil(x, y, z), 'soil');
          }
        }
        // Subtle retaining wall curb lip
        if (x === 26 || x === 49) {
          g.set(x, tierH + 1, z, capStone(x, tierH + 1, z), 'ashlar');
        }
      } else if (inEastTier) {
        // Working limestone press-terrace on east side
        const eastH = 7;
        const isEdge = x === 94 || x === xMax || z === 8 || z === 107;
        for (let y = 2; y <= eastH; y += 1) {
          if (y === eastH) {
            g.set(x, y, z, isEdge ? capStone(x, y, z) : flagstoneXZ(x, y, z), 'ashlar');
          } else {
            g.set(x, y, z, stonePlinth(x, y, z), 'stone');
          }
        }
      } else {
        g.set(x, 2, z, grassEdge(x, 2, z), 'foliage');
        if (hash2(x >> 1, z >> 1, 373) > 0.65) {
          g.set(x, 3, z, grassEdge(x, 3, z), 'foliage');
        }
      }
    }
  }
  drawFootprintAnchors(g, xMin, xMax, zMin, zMax, cx, cz, stonePlinth, 'stone');

  // Stone step connecting lower walkway up to east pressing terrace (clear of probed [52..91]!)
  g.box(92, 5, 52, 94, 5, 68, capStone, 'ashlar');
  g.box(93, 6, 52, 94, 6, 68, capStone, 'ashlar');

  // Terraced stone curbing & wild grass corner tufts (inside exact Z=[4..111])
  for (const [bx, bz] of [[10, 9], [132, 9], [10, 106], [132, 106]]) {
    g.ellipsoid(bx, 3, bz, 4.2, 3, 3.2, grassEdge, 'foliage');
  }

  // ---------------------------------------------------------------------------
  // 2. 8 Dressed Limestone Pergola Piers & Outer Timber Supports
  // ---------------------------------------------------------------------------
  const pierZs = [16, 44, 72, 100];
  const girderY = 57; // underside >= 57 -> unobstructed headroom 5..56 (2.60m!)
  for (const pz of pierZs) {
    // West pier at x = 44..49 (completely outside x >= 52 clear corridor!)
    for (const [px0, px1, baseY] of [[44, 49, 8], [94, 99, 7]]) {
      // Moulded ashlar pier plinth
      g.box(px0 - 1, baseY, pz - 3, px1 + 1, baseY + 5, pz + 3, stonePlinth, 'stone');
      g.box(px0 - 1, baseY + 6, pz - 3, px1 + 1, baseY + 7, pz + 3, capStone, 'ashlar');
      // Tapered dressed limestone shaft
      g.box(px0, baseY + 8, pz - 2, px1, 38, pz + 2, limestoneXY, 'ashlar');
      // Moulded capital
      g.box(px0 - 1, 39, pz - 3, px1 + 1, 41, pz + 3, capStone, 'ashlar');
      // Stout oak post rising from pier capital up to overhead girder
      g.box(px0 + 1, 42, pz - 2, px1 - 1, girderY, pz + 2, honeyOak, 'timber');
    }
    // Outer east pergola colonnade posts sheltering stacked oak wine casks & press!
    g.box(130, 8, pz - 2, 133, 55, pz + 2, honeyOak, 'timber');
    g.box(129, 8, pz - 3, 134, 11, pz + 3, capStone, 'ashlar');
    // Diagonal timber knee braces framing east overhang
    drawBeam6(g, 99, 48, pz, 108, 56, pz, honeyOak, 'timber', 1, 1, 1);
    drawBeam6(g, 130, 48, pz, 121, 56, pz, honeyOak, 'timber', 1, 1, 1);
  }

  // Longitudinal main oak runner beams along west, east & far-east colonnades
  g.box(44, girderY, 10, 49, girderY + 4, 106, honeyOak, 'timber');
  g.box(94, girderY, 10, 99, girderY + 4, 106, honeyOak, 'timber');
  g.box(129, 55, 10, 134, 58, 106, honeyOak, 'timber');

  // Cross-girders spanning across walkway & east pressing terrace
  for (let z = 12; z <= 104; z += 9) {
    // Walk canopy cross-beam extending proudly past both piers (sun-dappled eaves!)
    g.box(34, girderY + 3, z - 1, 104, girderY + 6, z + 1, honeyOak, 'timber');
    // Angled rafter ends
    g.box(32, girderY + 2, z - 1, 34, girderY + 4, z + 1, cutEndgrain, 'endgrain');
    g.box(104, girderY + 2, z - 1, 106, girderY + 4, z + 1, cutEndgrain, 'endgrain');
    // Sloped east terrace shed rafters protecting wine casks & press vat
    drawBeam6(g, 98, girderY + 4, z, 135, 57, z, honeyOak, 'timber', 1, 1, 1);
  }
  // Fine longitudinal pergola lath slats overhead
  for (let x = 36; x <= 102; x += 6) {
    g.box(x, girderY + 7, 10, x + 1, girderY + 8, 106, honeyOak, 'timber');
  }
  // Terracotta barrel-tile rain hood strictly over east pressing & cask bay (x = 98..137, z = 12..104)
  for (let z = 12; z <= 104; z += 1) {
    for (let x = 98; x <= 137; x += 1) {
      const t = (x - 98) / 39;
      const ry = Math.round(64 - t * 6);
      const ridgeWave = Math.sin(z * 1.1) > 0 ? 1 : 0;
      g.set(x, ry + ridgeWave, z, terracottaTile(x, ry, z), 'tile');
      g.set(x, ry, z, terracottaTile(x, ry, z), 'tile');
    }
  }

  // Central Raised Arched Timber Arbor Vault Crest peaking cleanly at y = 91 (4.60m exact!)
  for (let z = 36; z <= 80; z += 1) {
    const isArchRib = z === 36 || z === 48 || z === 58 || z === 68 || z === 80;
    const isEnd = z === 36 || z === 80;
    let prevYA = girderY + 7;
    for (let x = 44; x <= 99; x += 1) {
      const tx = Math.abs(x - cx) / 27.5;
      const yArch = Math.round(girderY + 7 + Math.sqrt(Math.max(0, 1 - Math.min(1, tx * tx))) * 22);
      if (isArchRib) {
        const yLo = Math.min(yArch, prevYA);
        const yHi = Math.max(yArch, prevYA);
        g.box(x, yLo, z - 1, x, yHi + 2, z + 1, honeyOak, 'timber');
        if (x <= 46 || x >= 97) {
          g.box(x, girderY + 3, z - 1, x, yArch + 1, z + 1, honeyOak, 'timber');
        }
      } else if (x % 6 === 0) {
        g.set(x, yArch, z, honeyOak(x, yArch, z), 'timber');
      }
      if (isEnd && x % 9 === 0 && yArch > girderY + 10) {
        g.box(x, girderY + 7, z - 1, x + 1, yArch, z + 1, honeyOak, 'timber');
      }
      prevYA = yArch;
    }
  }
  // Horizontal oak tie chords framing front & rear arbor vault arches
  g.box(46, girderY + 13, 35, 97, girderY + 14, 37, honeyOak, 'timber');
  g.box(46, girderY + 13, 79, 97, girderY + 14, 81, honeyOak, 'timber');
  // Longitudinal ridge cresting & gilded grape-vine weather finial reaching yMax = 91!
  g.box(cx - 1, 86, 35, cx + 1, 88, 81, honeyOak, 'timber');
  g.box(cx - 1, 88, 56, cx + 1, 90, 60, warmBrass, 'brass');
  g.box(cx, 88, 58, cx, yMax, 58, warmBrass, 'brass');

  // ---------------------------------------------------------------------------
  // 3. Cascading Emerald Vines & Heavy Clustered Royal-Purple Grapes
  // ---------------------------------------------------------------------------
  // Gnarled grape-vine trunks climbing every walkway stone pier
  for (const pz of pierZs) {
    for (const [vx, sgn] of [[43, -1], [100, 1]]) {
      const pts = [
        [vx, 8, pz + 1],
        [vx + sgn * 1, 20, pz - 1],
        [vx, 34, pz + 2],
        [vx + sgn * 1, 48, pz - 1],
        [vx - sgn * 2, girderY + 6, pz],
      ];
      drawPolylineTapered6(g, pts, [1.4, 1.2, 1.1, 1.0, 0.9], vineWood, 'timber');
    }
  }

  // Lush staggered emerald vine canopy over pergola lattice + draping outer curtains
  for (let z = 12; z <= 104; z += 4) {
    for (let x = 35; x <= 103; x += 4) {
      const h = hash2(x, z, 379);
      if (h < 0.24) continue; // sunlit sky dappled gaps!
      const rx = 3.2 + h * 1.4;
      const ry = 2.0 + (h > 0.7 ? 1.5 : 0);
      const rz = 3.2 + h * 1.2;
      g.ellipsoid(x, girderY + 9, z, rx, ry, rz, emeraldVine, 'foliage');
    }
    // Cascading drapes along west & east eaves (outside central corridor x=[52..91]!)
    if (z % 8 === 0) {
      const dropW = 10 + Math.round(hash2(36, z, 383) * 14);
      drawPolylineTapered6(g, [[37, girderY + 7, z], [36, girderY - dropW * 0.5, z + 1], [37, girderY - dropW, z]], [1.8, 1.5, 1.1], emeraldVine, 'foliage');
      const dropE = 8 + Math.round(hash2(101, z, 389) * 12);
      drawPolylineTapered6(g, [[49, girderY + 5, z], [49, girderY - dropE * 0.4, z], [50, girderY - dropE, z]], [1.5, 1.2, 1.0], emeraldVine, 'foliage');
      const dropE2 = 8 + Math.round(hash2(94, z, 397) * 11);
      drawPolylineTapered6(g, [[94, girderY + 5, z], [93, girderY - dropE2 * 0.4, z], [93, girderY - dropE2, z]], [1.5, 1.2, 1.0], emeraldVine, 'foliage');
    }
  }
  // Vine garlands draped over central raised vault arch
  for (let z = 36; z <= 80; z += 6) {
    for (const ax of [52, 62, 82, 92]) {
      const tx = Math.abs(ax - cx) / 27.5;
      const yArch = Math.round(girderY + 7 + Math.sqrt(Math.max(0, 1 - tx * tx)) * 22);
      g.ellipsoid(ax, yArch + 2, z, 3.8, 2.2, 3.4, emeraldVine, 'foliage');
    }
  }

  // Abundant heavy clustered royal-purple grape bunches hanging outside probed x=[52..91], y=[5..54]!
  const grapeSpots = [
    [41, girderY + 4, 22], [41, girderY + 4, 34], [41, girderY + 4, 52], [41, girderY + 4, 64], [41, girderY + 4, 82], [41, girderY + 4, 94], [41, girderY + 3, 104],
    [49, girderY + 6, 26], [49, girderY + 6, 54], [49, girderY + 6, 84], [49, girderY + 6, 103],
    [94, girderY + 6, 28], [94, girderY + 6, 58], [94, girderY + 6, 86], [94, girderY + 6, 103],
    [101, girderY + 4, 24], [101, girderY + 4, 48], [101, girderY + 4, 74], [101, girderY + 4, 96],
  ];
  for (const [gx, gy, gz] of grapeSpots) {
    drawGrapeCluster(g, gx, gy, gz, 10, 2.5, purpleGrape, vineWood);
  }

  // ---------------------------------------------------------------------------
  // 4. West Terrace: Terraced Grape-Vine Trellis Rows & Terracotta Amphorae
  // ---------------------------------------------------------------------------
  for (const [rowX, baseY] of [[15, 13], [35, 9]]) {
    // Low timber end-posts & horizontal vine wires
    for (const tz of [20, 56, 92]) {
      g.box(rowX - 1, baseY, tz - 1, rowX + 1, baseY + 24, tz + 1, honeyOak, 'timber');
    }
    g.box(rowX, baseY + 11, 20, rowX, baseY + 12, 92, honeyOak, 'timber');
    g.box(rowX, baseY + 22, 20, rowX, baseY + 23, 92, honeyOak, 'timber');
    for (let tz = 24; tz <= 88; tz += 10) {
      // Twisted vine trunk out of dark furrow soil
      drawPolylineTapered6(g, [[rowX, baseY, tz], [rowX + 1, baseY + 12, tz + 1], [rowX, baseY + 22, tz]], [1.2, 1.0, 0.9], vineWood, 'timber');
      g.ellipsoid(rowX, baseY + 19, tz, 4.4, 5.2, 5.4, emeraldVine, 'foliage');
      // Hanging ripe royal-purple grape clusters along trellis sides
      drawGrapeCluster(g, rowX + 4, baseY + 17, tz + 2, 7, 2.1, purpleGrape, vineWood);
      drawGrapeCluster(g, rowX - 4, baseY + 16, tz - 2, 7, 2.1, purpleGrape, vineWood);
    }
  }

  // Cluster of sunlit terracotta wine amphorae resting in stone cradles on west terrace end
  drawAmphora(g, 36, 9, 101, 13, 3.8, amphoraGlaze, terracottaTile, 'glaze');
  drawAmphora(g, 28, 9, 102, 10, 3.1, amphoraGlaze, terracottaTile, 'glaze');
  drawAmphora(g, 15, 13, 14, 12, 3.5, amphoraGlaze, terracottaTile, 'glaze');

  // ---------------------------------------------------------------------------
  // 5. East Terrace: DRY Stone Grape-Pressing Vat + Screw Press & Stacked Oak Casks
  // ---------------------------------------------------------------------------
  // Hero DRY hollow carved limestone grape-pressing vat (ZERO static water!)
  const vatX0 = 102;
  const vatX1 = 124;
  const vatZ0 = 32;
  const vatZ1 = 54;
  drawDryRectTrough(g, vatX0, 8, vatZ0, vatX1, 19, vatZ1, 3, 2, limestoneXY, capStone, 'stone', 'ashlar');
  // Carved dry stone runoff spout on front rim
  g.box(vatX0 - 2, 13, 41, vatX0, 15, 45, capStone, 'ashlar');
  g.clearBox(vatX0 - 2, 14, 42, vatX0 + 1, 16, 44);
  // Stout timber screw-press gantry straddling empty dry vat
  g.box(vatX0 + 1, 19, 41, vatX0 + 3, 44, 45, honeyOak, 'timber');
  g.box(vatX1 - 3, 19, 41, vatX1 - 1, 44, 45, honeyOak, 'timber');
  g.box(vatX0, 42, 40, vatX1, 46, 46, honeyOak, 'timber');
  // Iron vertical press screw & horizontal turning lever bar
  g.box(112, 24, 42, 114, 48, 44, darkIron, 'iron');
  g.box(106, 33, 42, 120, 35, 44, warmBrass, 'brass');
  // Slatted round oak pressing disc resting dry just above empty vat interior
  g.box(107, 22, 37, 119, 23, 49, honeyOak, 'timber');

  // Stacked pyramid of 5 oak wine casks resting solidly on longitudinal timber chock skids (z = 66..95)
  g.box(107, 8, 65, 110, 11, 95, honeyOak, 'timber');
  g.box(120, 8, 65, 123, 11, 95, honeyOak, 'timber');
  g.box(104, 8, 66, 127, 10, 68, honeyOak, 'timber');
  g.box(104, 8, 92, 127, 10, 94, honeyOak, 'timber');
  // Bottom row of 3 oak casks oriented along X with gleaming brass spigots facing walkway!
  drawBarrelH(g, 115, 10, 69, 9, 4.6, caskOak, cutEndgrain, darkIron, warmBrass, 'x', -1);
  drawBarrelH(g, 115, 10, 80, 9, 4.6, caskOak, cutEndgrain, darkIron, warmBrass, 'x', -1);
  drawBarrelH(g, 115, 10, 91, 9, 4.6, caskOak, cutEndgrain, darkIron, warmBrass, 'x', -1);
  // Top row of 2 oak casks nestled snugly directly onto bottom row (yBase = 17 -> zero air gap!)
  drawBarrelH(g, 115, 17, 74, 9, 4.4, caskOak, cutEndgrain, darkIron, warmBrass, 'x', -1);
  drawBarrelH(g, 115, 17, 86, 9, 4.4, caskOak, cutEndgrain, darkIron, warmBrass, 'x', -1);

  // Paired glazed amphorae flanking press terrace rear corner
  drawAmphora(g, 120, 8, 22, 13, 3.8, amphoraGlaze, terracottaTile, 'glaze');
  drawAmphora(g, 111, 8, 20, 11, 3.2, amphoraGlaze, terracottaTile, 'glaze');

  // ---------------------------------------------------------------------------
  // 6. Warm Hanging Arbor Lanterns (Strictly Outside Probed x=[52..91] Corridor!)
  // ---------------------------------------------------------------------------
  for (const [lx, lz] of [[47, 30], [47, 86], [96, 30], [96, 86]]) {
    drawHangingLantern(g, lx, 47, lz, girderY, {
      frameFn: darkIron,
      frameMat: 'iron',
      capFn: warmBrass,
      capMat: 'brass',
      glowFn: lanternGlow,
      halfW: 2,
      halfH: 3,
    });
  }

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_pergola_walkway`,
      minX: -1.0,
      maxX: 1.0,
      minZ: -2.5,
      maxZ: 2.5,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_east_press_terrace`,
      minX: 1.15,
      maxX: 3.1,
      minZ: -2.3,
      maxZ: 2.3,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_west_vine_terrace`,
      minX: -3.1,
      maxX: -1.25,
      minZ: -2.3,
      maxZ: 2.3,
      topY: 0.5,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'soil',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishPastoralHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    heightGroundShade: 0.11,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '向阳阶梯葡萄藤架长廊',
  nameEn: 'Sunlit Terraced Vineyard Arbor',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  fluidContainers,
  surfaceSpans: SURFACE_SPANS,
  doorProbe: DOOR_PROBE,
  buildVisual,
  build,
});

export default entry;
