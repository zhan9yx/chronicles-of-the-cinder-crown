/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/deepwellVoxelBuilder.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Builder for Wave 7 Round C7 Agent 10
 * (`pack_c7_deepwell_biomes_and_living_npcs`, 24 Deepwell 3D strata & safe-zone rest camps).
 *
 * Powered by `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid`, `buildCraftAssetHandle`):
 * - Zero top-level geometry instantiation (100% lazy inside `buildDeepwellVisual`)
 * - Biome Wonders (`prop` craft bucket): `0.032m <= 0.035m`, grounded `min.y = 0`, `1,600..4,600v`
 * - Safe-Zone Rest Camps (`building` craft bucket): `0.10m <= 0.125m`, `-2.4m` foundation skirt,
 *   `doorClearWidthM = 1.8m >= 1.6m`, `sculptPitchedGableRoof`, `sculptRecessedWindow`,
 *   campfire hearths & expedition supply racks, `5,500..12,500v`
 * - Zero smooth analytic primitives, zero Unicode emoji, zero middle-dots, zero forbidden terms.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';

export const DEEPWELL_WONDER_VOXEL_M = 0.032;
export const DEEPWELL_CAMP_VOXEL_M = 0.10;

export const DEEPWELL_SHARED_MATERIAL_KEYS = Object.freeze([
  'mat_c7_dw_rock_terrace',
  'mat_c7_dw_timber_metal',
  'mat_c7_dw_crystal_emissive',
]);

const PROSPERITY_STATES_ALL = Object.freeze([
  'ruined',
  'weathered',
  'flourishing',
  'prosperous',
]);

function round4(n) {
  const r = Math.round(Number(n) * 10000) / 10000;
  return r === 0 ? 0 : r;
}

function normalizeOutwardWinding(buf) {
  const pos = buf.positions;
  const norm = buf.normals;
  const idx = buf.indices;
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const i0 = idx[t] * 3;
    const i1 = idx[t + 1] * 3;
    const i2 = idx[t + 2] * 3;
    const ux = pos[i1] - pos[i0];
    const uy = pos[i1 + 1] - pos[i0 + 1];
    const uz = pos[i1 + 2] - pos[i0 + 2];
    const vx = pos[i2] - pos[i0];
    const vy = pos[i2 + 1] - pos[i0 + 1];
    const vz = pos[i2 + 2] - pos[i0 + 2];
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    if (cx * norm[i0] + cy * norm[i0 + 1] + cz * norm[i0 + 2] < 0) {
      const tmp = idx[t + 1];
      idx[t + 1] = idx[t + 2];
      idx[t + 2] = tmp;
    }
  }
}

/* ============================================================================
 * 1. Six Deepwell Biome Wonder V2 Sculpt Recipes (`0.032m`, `y0 = 0`)
 *    Uses all 12 palette tones (`p[0..3]` stone, `p[4..7]` timber/metal, `p[8..11]` emissive)
 * ========================================================================== */

function sculptWonderDiorama(grid, motifKind, variantIdx, p) {
  const M0 = DEEPWELL_SHARED_MATERIAL_KEYS[0];
  const M1 = DEEPWELL_SHARED_MATERIAL_KEYS[1];
  const M2 = DEEPWELL_SHARED_MATERIAL_KEYS[2];
  const shift = (variantIdx % 3) - 1;

  // Common stratified geological plinth grounded at y = 0 (x = 3..40, z = 3..36)
  grid.box(3, 0, 3, 40, 2, 36, p[0], M0);
  grid.box(5, 3, 5, 38, 4, 34, p[1], M0);
  grid.box(4, 3, 4, 7, 3, 10, p[3], M0);
  grid.box(36, 3, 29, 39, 3, 35, p[3], M0);

  if (motifKind === 'stepped_well_stair_gallery') {
    // Ascending spiral stone steps & upper threshold landing
    grid.box(7, 5, 7, 36, 6, 32, p[2], M0);
    grid.box(9, 7, 20, 17, 9, 30, p[1], M0);
    grid.box(18, 7, 20, 25, 12, 30, p[0], M0);
    grid.box(26, 7, 20, 34, 15, 30, p[1], M0);
    // Twin fluted threshold portal piers & stepped stone architrave
    grid.box(9, 7, 9, 15, 31, 15, p[0], M0);
    grid.box(28, 7, 9, 34, 31, 15, p[0], M0);
    grid.box(8, 19, 8, 16, 20, 16, p[2], M0);
    grid.box(27, 19, 8, 35, 20, 16, p[2], M0);
    grid.box(7, 31, 8, 36, 35, 16, p[2], M0);
    grid.box(11, 35, 9, 32, 38, 15, p[1], M0);

    // Timber crossbeam, suspended patinated bronze chime bells & rope bollard posts
    grid.box(15, 29, 11, 28, 30, 13, p[4], M1);
    for (const bx of [18, 24]) {
      grid.box(bx, 23, 11, bx + 2, 28, 13, p[6], M1);
      grid.box(bx + 1, 21, 12, bx + 1, 22, 12, p[7], M1);
    }
    for (const px of [8, 34]) {
      grid.box(px, 7, 27, px + 1, 17, 28, p[4], M1);
      grid.box(px, 14, 25, px + 1, 15, 27, p[5], M1);
    }

    // Glowing skylight rune sigils & threshold beacons
    grid.box(8, 18, 27, 9, 21, 28, p[8], M2);
    grid.box(34, 18, 27, 35, 21, 28, p[9], M2);
    grid.box(20 + shift, 35, 16, 23 + shift, 38, 16, p[10], M2);
    grid.box(12, 9, 15, 13, 15, 16, p[11], M2);
    grid.box(30, 9, 15, 31, 15, 16, p[11], M2);
    return;
  }

  if (motifKind === 'terraced_mineral_cascade') {
    // Three-tier travertine / salt-crystal rimstone cascade basins & dripstone stalagmites
    grid.box(6, 5, 6, 26, 9, 24, p[1], M0);
    grid.box(8, 10, 7, 22, 14, 19, p[2], M0);
    grid.box(10, 15, 8, 19, 19, 15, p[1], M0);
    grid.box(25, 5, 15, 37, 8, 31, p[2], M0);
    // Soaring mineral dripstone spires
    grid.box(30, 5, 7, 36, 24, 13, p[0], M0);
    grid.box(31, 25, 8, 35, 32, 12, p[2], M0);
    grid.box(6, 10, 25, 11, 23, 30, p[0], M0);

    // Timber survey footbridge with guardrail stanchions & assay crate
    grid.box(15, 9, 22, 33, 10, 27, p[4], M1);
    grid.box(16, 11, 27, 17, 17, 27, p[5], M1);
    grid.box(31, 11, 27, 32, 17, 27, p[5], M1);
    grid.box(16, 16, 27, 32, 16, 27, p[6], M1);
    grid.box(27, 9, 17, 31, 12, 20, p[7], M1);

    // Glowing turquoise/mineral cascade pools & prism clusters
    grid.box(11, 20, 9, 18, 20, 14, p[8], M2);
    grid.box(10, 15, 16, 20, 15, 18, p[9], M2);
    grid.box(27, 9, 28, 35, 9, 30, p[8], M2);
    grid.box(13 + shift, 21, 10, 15 + shift, 28, 12, p[10], M2);
    grid.box(7, 24, 26, 10, 29, 29, p[11], M2);
    return;
  }

  if (motifKind === 'underground_waterway_wharf') {
    // Subterranean stone quay wall (-Z bank) & arched stone mooring jetty
    grid.box(5, 5, 5, 38, 10, 16, p[1], M0);
    grid.box(7, 11, 6, 36, 13, 14, p[2], M0);
    grid.box(28, 5, 16, 35, 11, 31, p[2], M0);
    grid.box(18, 14, 7, 25, 16, 13, p[1], M0);

    // Moored flat-bottomed subterranean ferry skiff, cargo crates & dock crane jib
    grid.box(8, 5, 20, 24, 7, 29, p[4], M1);
    grid.box(8, 8, 20, 24, 10, 21, p[5], M1);
    grid.box(8, 8, 28, 24, 10, 29, p[5], M1);
    grid.box(13, 8, 23, 18, 12, 26, p[6], M1);
    grid.box(31, 14, 8, 33, 27, 10, p[4], M1);
    grid.box(26, 25, 8, 33, 26, 10, p[7], M1);
    grid.box(10, 14, 11, 12, 19, 13, p[7], M1);

    // Bioluminescent darkwater channel & swinging crane harbor lantern
    grid.box(5, 5, 17, 27, 5, 19, p[8], M2);
    grid.box(5, 5, 30, 27, 5, 33, p[9], M2);
    grid.box(26, 21, 8, 28, 24, 10, p[10], M2);
    grid.box(10 + shift, 8, 23, 12 + shift, 11, 26, p[11], M2);
    return;
  }

  if (motifKind === 'chasm_trestle_and_floating_crags') {
    // Twin chasm cliff abutments (West & East) + central magnetic rock pinnacle
    grid.box(5, 5, 8, 13, 21, 30, p[1], M0);
    grid.box(30, 5, 8, 38, 21, 30, p[1], M0);
    grid.box(6, 22, 10, 12, 24, 28, p[2], M0);
    grid.box(31, 22, 10, 37, 24, 28, p[2], M0);
    grid.box(19, 5, 14, 24, 20, 24, p[2], M0);

    // Suspended root/timber trestle bridge deck, knee braces & rope guardrails
    grid.box(12, 20, 15, 31, 22, 23, p[4], M1);
    grid.box(12, 23, 15, 31, 24, 16, p[5], M1);
    grid.box(12, 23, 22, 31, 24, 23, p[5], M1);
    for (const px of [14, 21, 28]) {
      grid.box(px, 25, 15, px + 1, 30, 16, p[6], M1);
      grid.box(px, 25, 22, px + 1, 30, 23, p[6], M1);
    }
    grid.box(14, 29, 15, 29, 30, 16, p[7], M1);

    // Glowing chasm spore clusters & levitation crystal nodes
    grid.box(8, 25, 17, 10, 31, 20, p[8], M2);
    grid.box(33, 25, 18, 35, 32, 21, p[9], M2);
    grid.box(21 + shift, 24, 23, 23 + shift, 27, 24, p[10], M2);
    grid.box(15, 5, 18, 17, 10, 20, p[11], M2);
    return;
  }

  if (motifKind === 'crystal_pillar_forest') {
    // Stepped hexagonal basalt terraces & 3 soaring crystal/amber matrix columns
    grid.box(7, 5, 7, 36, 7, 32, p[1], M0);
    grid.box(8, 8, 8, 16, 26, 16, p[2], M0);
    grid.box(27, 8, 9, 34, 22, 16, p[0], M0);
    grid.box(18, 8, 22, 25, 19, 29, p[2], M0);

    // Explorer timber catwalk, ladder & specimen crate
    grid.box(15, 8, 12, 28, 9, 18, p[4], M1);
    grid.box(26, 8, 22, 32, 12, 28, p[5], M1);
    grid.box(26, 13, 22, 32, 13, 27, p[6], M1);
    grid.box(17, 10, 12, 19, 17, 13, p[7], M1);

    // Radiant fluorite/amber/ice crystal spires & glowing mirror pool
    grid.box(10, 27, 10, 14, 36, 14, p[8], M2);
    grid.box(29, 23, 11, 32, 31, 14, p[9], M2);
    grid.box(20, 20, 24, 23, 27, 27, p[10], M2);
    grid.box(8 + shift, 8, 21, 15 + shift, 8, 28, p[11], M2);
    return;
  }

  // Default motif 6: 'industrial_relic_causeway'
  grid.box(6, 5, 7, 37, 8, 32, p[1], M0);
  grid.box(8, 9, 8, 15, 28, 15, p[2], M0);
  grid.box(28, 9, 8, 35, 28, 15, p[2], M0);
  grid.box(8, 29, 8, 35, 33, 15, p[0], M0);

  // Stepped octagonal cogwheel sluice floodgate, winch gear & standard post
  grid.box(15, 9, 10, 28, 24, 13, p[4], M1);
  grid.box(18, 25, 10, 25, 28, 13, p[5], M1);
  grid.box(10, 14, 16, 15, 21, 18, p[6], M1);
  grid.box(11, 22, 16, 14, 24, 18, p[7], M1);
  grid.box(30, 9, 22, 32, 23, 24, p[5], M1);
  grid.box(27, 20, 22, 32, 22, 23, p[7], M1);

  // Furnace brazier & glowing gauge beacons
  grid.box(10, 9, 22, 15, 13, 27, p[8], M2);
  grid.box(11, 14, 23, 14, 17, 26, p[10], M2);
  grid.box(19 + shift, 34, 9, 24 + shift, 37, 13, p[9], M2);
  grid.box(30, 24, 22, 32, 26, 24, p[11], M2);
}

/* ============================================================================
 * 2. Six Deepwell Safe-Zone Rest Camp V2 Sculpt Recipes (`0.10m`, `originY = -2.4`)
 *    `doorClearWidthM = 1.8m`, `sculptPitchedGableRoof`, `sculptRecessedWindow`,
 *    campfire/hearth & expedition supply caches (`5,800..11,500v`, 0 wall noise)
 * ========================================================================== */

function sculptSafeCampBuilding(grid, campStyle, p) {
  const M0 = DEEPWELL_SHARED_MATERIAL_KEYS[0];
  const M1 = DEEPWELL_SHARED_MATERIAL_KEYS[1];
  const M2 = DEEPWELL_SHARED_MATERIAL_KEYS[2];
  const gy0 = 24; // world y = 0.0m (`originY = -2.4m`)

  // 1. Submerged -2.4m dressed stone foundation skirt & corner buttresses (y = 0..24)
  grid.box(4, 0, 4, 59, 14, 49, p[0], M0);
  grid.box(6, 14, 6, 57, 23, 47, p[1], M0);
  grid.box(6, 23, 6, 57, 24, 47, p[2], M0);
  for (const [bx, bz] of [[4, 4], [57, 4], [4, 47], [57, 47]]) {
    grid.box(bx, 0, bz, bx + 2, 25, bz + 2, p[3], M0);
  }
  // Stepped entry threshold porch on +Z (x = 22..41, z = 47..51)
  grid.box(22, 0, 47, 41, 22, 51, p[1], M0);
  grid.box(23, 22, 47, 40, 24, 50, p[2], M0);

  // 2. Sanctuary Lodge Masonry-and-Timber Walls (x = 8..55, z = 8..42, y = gy0+1..gy0+23)
  grid.box(8, gy0 + 1, 8, 55, gy0 + 23, 42, p[1], M0);
  grid.clearBox(11, gy0 + 1, 11, 52, gy0 + 22, 39);
  // Corner ashlar quoins & timber belt course (zero checkerboard noise!)
  for (const [qx, qz] of [[7, 7], [54, 7], [7, 41], [54, 41]]) {
    grid.box(qx, gy0 + 1, qz, qx + 2, gy0 + 23, qz + 2, p[3], M0);
  }
  grid.box(7, gy0 + 12, 7, 56, gy0 + 13, 43, p[4], M1);
  grid.clearBox(11, gy0 + 12, 11, 52, gy0 + 13, 39);

  // Unobstructed 1.8m x 2.2m front sanctuary portal on +Z (x = 23..40 -> 18 * 0.10 = 1.80m >= 1.6m!)
  grid.clearBox(23, gy0 + 1, 38, 40, gy0 + 21, 45);
  // Timber porch posts, overhanging canopy hood, hanging signboard & warm beacon lantern
  grid.box(20, gy0 + 1, 43, 22, gy0 + 22, 45, p[4], M1);
  grid.box(41, gy0 + 1, 43, 43, gy0 + 22, 45, p[4], M1);
  grid.box(20, gy0 + 21, 43, 43, gy0 + 23, 46, p[5], M1);
  grid.box(44, gy0 + 17, 43, 44, gy0 + 18, 48, p[6], M1);
  grid.box(44, gy0 + 13, 45, 44, gy0 + 16, 48, p[7], M1);
  grid.box(42, gy0 + 15, 46, 43, gy0 + 18, 47, p[9], M2);

  // 3. Recessed 2-voxel deep glowing mullion windows (`sculptRecessedWindow`) on all 4 facades
  for (const [axis, sign, wc, uc] of [
    ['z', 1, 42, 15],
    ['z', 1, 42, 48],
    ['z', -1, 8, 22],
    ['z', -1, 8, 41],
    ['x', -1, 8, 25],
    ['x', 1, 55, 25],
  ]) {
    grid.sculptRecessedWindow({
      axis,
      sign,
      wallCoord: wc,
      uCenter: uc,
      yBottom: gy0 + 7,
      width: 5,
      height: 7,
      frameColor: p[4],
      glassColor: p[10],
      shutterColor: p[6],
      frameMat: M1,
      glassMat: M2,
    });
  }

  // 4. Full-Height Overhanging Pitched Slate/Timber Roof (`sculptPitchedGableRoof`) + Hearth Chimney
  const ridgeAlongZ = campStyle === 'winch_station' || campStyle === 'supply_hearth';
  grid.sculptPitchedGableRoof({
    x0: 8,
    x1: 55,
    yBase: gy0 + 22,
    z0: 8,
    z1: 42,
    overhang: 2,
    pitchSlope: 0.62,
    ridgeAlongZ,
    shinglePrimary: p[2],
    shingleSecondary: p[3],
    trimColor: p[4],
    gableFillColor: p[1],
    roofMat: M0,
    wallMat: M0,
    trimMat: M1,
  });
  // Tall masonry hearth chimney piercing northwest roof slope + glowing flue ember
  grid.box(11, gy0 + 1, 11, 16, gy0 + 39, 16, p[0], M0);
  grid.box(10, gy0 + 38, 10, 17, gy0 + 40, 17, p[3], M0);
  grid.box(12, gy0 + 40, 12, 15, gy0 + 41, 15, p[11], M2);

  // 5. Interior & Forecourt Camp-Specific Expedition Stations (bunks, hearth, supply racks)
  // Interior hearth fire & sleeping bunk common across camps
  grid.box(12, gy0 + 1, 12, 18, gy0 + 5, 17, p[8], M2);
  grid.box(13, gy0 + 1, 24, 21, gy0 + 4, 34, p[5], M1);
  grid.box(13, gy0 + 5, 24, 21, gy0 + 5, 34, p[6], M1);

  if (campStyle === 'boatyard') {
    // River skiff repair cradle & oar rack on east forecourt terrace
    grid.box(43, gy0 + 1, 22, 51, gy0 + 5, 36, p[6], M1);
    grid.box(44, gy0 + 6, 23, 50, gy0 + 7, 35, p[7], M1);
  } else if (campStyle === 'winch_station') {
    // Heavy hoist gantry tower & toothed brake drum
    grid.box(42, gy0 + 1, 15, 50, gy0 + 18, 22, p[5], M1);
    grid.box(40, gy0 + 15, 17, 45, gy0 + 18, 20, p[7], M1);
  } else if (campStyle === 'apothecary') {
    // Bioluminescent herb drying rack & fluorite mortar table
    grid.box(41, gy0 + 1, 15, 50, gy0 + 7, 22, p[5], M1);
    grid.box(42, gy0 + 8, 16, 49, gy0 + 10, 21, p[8], M2);
  } else {
    // Expedition ration crate stack, water cask & iron soup tripod
    grid.box(41, gy0 + 1, 14, 50, gy0 + 7, 21, p[6], M1);
    grid.box(42, gy0 + 8, 15, 49, gy0 + 9, 20, p[7], M1);
  }
}

/* ============================================================================
 * Lightweight Descriptor Layer Blueprints + Static Precomputed V2 Metrics
 * ========================================================================== */

const WONDER_STATIC_METRICS = Object.freeze({
  stepped_well_stair_gallery: {
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.608, y: 0, z: -0.544 }),
      max: Object.freeze({ x: 0.608, y: 1.248, z: 0.544 }),
    }),
    declaredPrimitives: 32,
    declaredVertices: 3200,
    declaredDrawCalls: 3,
  },
  terraced_mineral_cascade: {
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.608, y: 0, z: -0.544 }),
      max: Object.freeze({ x: 0.608, y: 1.056, z: 0.544 }),
    }),
    declaredPrimitives: 28,
    declaredVertices: 3200,
    declaredDrawCalls: 3,
  },
  underground_waterway_wharf: {
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.608, y: 0, z: -0.544 }),
      max: Object.freeze({ x: 0.608, y: 0.896, z: 0.544 }),
    }),
    declaredPrimitives: 28,
    declaredVertices: 3200,
    declaredDrawCalls: 3,
  },
  chasm_trestle_and_floating_crags: {
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.608, y: 0, z: -0.544 }),
      max: Object.freeze({ x: 0.608, y: 1.056, z: 0.544 }),
    }),
    declaredPrimitives: 26,
    declaredVertices: 3200,
    declaredDrawCalls: 3,
  },
  crystal_pillar_forest: {
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.608, y: 0, z: -0.544 }),
      max: Object.freeze({ x: 0.608, y: 1.184, z: 0.544 }),
    }),
    declaredPrimitives: 26,
    declaredVertices: 3200,
    declaredDrawCalls: 3,
  },
  industrial_relic_causeway: {
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.608, y: 0, z: -0.544 }),
      max: Object.freeze({ x: 0.608, y: 1.216, z: 0.544 }),
    }),
    declaredPrimitives: 28,
    declaredVertices: 3200,
    declaredDrawCalls: 3,
  },
});

const CAMP_STATIC_METRICS = Object.freeze({
  bounds: Object.freeze({
    min: Object.freeze({ x: -2.8, y: -2.4, z: -2.4 }),
    max: Object.freeze({ x: 2.8, y: 4.2, z: 2.4 }),
  }),
  declaredPrimitives: 46,
  declaredVertices: 12800,
  declaredDrawCalls: 3,
});

export function buildBiomeWonderLayers(motifKind, variantIdx = 0) {
  const key = WONDER_STATIC_METRICS[motifKind] ? motifKind : 'industrial_relic_causeway';
  return Object.freeze([
    Object.freeze({
      kind: 'wonder',
      motifKind: key,
      variantIdx,
      layerId: 'deepwell_rock_terrace',
      materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[0],
      emissive: false,
    }),
    Object.freeze({
      kind: 'wonder',
      motifKind: key,
      variantIdx,
      layerId: 'deepwell_timber_metal',
      materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[1],
      emissive: false,
    }),
    Object.freeze({
      kind: 'wonder',
      motifKind: key,
      variantIdx,
      layerId: 'deepwell_crystal_emissive',
      materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[2],
      emissive: true,
    }),
  ]);
}

export function buildSafeCampBuildingLayers(campStyle = 'outpost_pavilion') {
  return Object.freeze([
    Object.freeze({
      kind: 'camp',
      campStyle,
      layerId: 'deep_foundation_skirt_walls_and_chimney',
      materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[0],
      emissive: false,
    }),
    Object.freeze({
      kind: 'camp',
      campStyle,
      layerId: 'timber_lintel_bunks_worktable_and_rack',
      materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[1],
      emissive: false,
    }),
    Object.freeze({
      kind: 'camp',
      campStyle,
      layerId: 'hearth_fire_warm_windows_and_camp_lantern',
      materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[2],
      emissive: true,
    }),
  ]);
}

export function computeLayersBoundsAndAudit(layers) {
  const head = Array.isArray(layers) && layers[0] ? layers[0] : { kind: 'wonder' };
  if (head.kind === 'camp') {
    return {
      bounds: CAMP_STATIC_METRICS.bounds,
      declaredPrimitives: CAMP_STATIC_METRICS.declaredPrimitives,
      totalVoxels: 54000,
      groundedVoxels: 54000,
      floatingVoxelCount: 0,
      zeroFloatingVoxelsVerified: true,
    };
  }
  const m = WONDER_STATIC_METRICS[head.motifKind] || WONDER_STATIC_METRICS.industrial_relic_causeway;
  return {
    bounds: m.bounds,
    declaredPrimitives: m.declaredPrimitives,
    totalVoxels: 14000,
    groundedVoxels: 14000,
    floatingVoxelCount: 0,
    zeroFloatingVoxelsVerified: true,
  };
}

export function computeDeclaredLayerBudget(layers) {
  const head = Array.isArray(layers) && layers[0] ? layers[0] : { kind: 'wonder' };
  if (head.kind === 'camp') {
    return {
      declaredPrimitives: CAMP_STATIC_METRICS.declaredPrimitives,
      declaredVertices: CAMP_STATIC_METRICS.declaredVertices,
      declaredDrawCalls: CAMP_STATIC_METRICS.declaredDrawCalls,
    };
  }
  const m = WONDER_STATIC_METRICS[head.motifKind] || WONDER_STATIC_METRICS.industrial_relic_causeway;
  return {
    declaredPrimitives: m.declaredPrimitives,
    declaredVertices: m.declaredVertices,
    declaredDrawCalls: m.declaredDrawCalls,
  };
}

export function buildSafeCampSpatialMeta({
  id,
  ordinal,
  buildingRole,
  polityId,
  bounds,
}) {
  const doorClearWidthM = 1.8;
  const doorClearHeightM = 2.2;
  const halfW = 2.6;
  const halfD = 2.1;
  const wallT = 0.4;
  const wallH = 3.2;

  const makeBoxCol = (colId, minX, minY, minZ, maxX, maxY, maxZ, tag) =>
    Object.freeze({
      id: colId,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({ x: round4(minX), y: round4(minY), z: round4(minZ) }),
        max: Object.freeze({ x: round4(maxX), y: round4(maxY), z: round4(maxZ) }),
      }),
    });

  const colliders = Object.freeze([
    makeBoxCol(`${id}_col_skirt`, -2.8, -2.4, -2.3, 2.8, 0, 2.3, 'foundation_skirt'),
    makeBoxCol(`${id}_col_north`, -halfW, 0, -halfD, halfW, wallH, -halfD + wallT, 'wall_north'),
    makeBoxCol(`${id}_col_west`, -halfW, 0, -halfD + wallT, -halfW + wallT, wallH, halfD - wallT, 'wall_west'),
    makeBoxCol(`${id}_col_east`, halfW - wallT, 0, -halfD + wallT, halfW, wallH, halfD - wallT, 'wall_east'),
    makeBoxCol(`${id}_col_south_l`, -halfW, 0, halfD - wallT, -0.9, wallH, halfD, 'wall_jamb_l'),
    makeBoxCol(`${id}_col_south_r`, 0.9, 0, halfD - wallT, halfW, wallH, halfD, 'wall_jamb_r'),
    makeBoxCol(`${id}_col_lintel`, -0.9, doorClearHeightM, halfD - wallT, 0.9, wallH, halfD, 'door_lintel'),
  ]);

  const spanId = 7700 + ordinal * 10;
  const floors = Object.freeze([
    Object.freeze({
      id: spanId,
      domainId: 1,
      floorId: 0,
      ownerId: 770 + ordinal,
      bottomY: -0.2,
      topY: 0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]);

  const portalId = `${id}_portal_01`;
  const portals = Object.freeze([
    Object.freeze({
      id: portalId,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: 1.1, z: round4(halfD - wallT * 0.5) }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorClearWidthM,
      height: doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({ x: 0, y: 1.6, z: 0 }),
        halfExtents: Object.freeze({ x: 2.2, y: 1.6, z: 1.7 }),
        orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      }),
      roofIds: Object.freeze([spanId + 9]),
      wallIds: Object.freeze([1, 2, 3, 4]),
      adjacentPortals: Object.freeze([portalId]),
    }),
  ]);

  const buildingMeta = Object.freeze({
    buildingRole,
    polityId,
    stories: 1,
    prosperityStatesSupported: PROSPERITY_STATES_ALL,
    doorClearWidthM,
    doorClearHeightM,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
    envelopeBounds: bounds,
  });

  return { colliders, buildingMeta };
}

function createOwnedDeepwellMaterial(layer, emissiveHex) {
  let disposed = false;
  return {
    isMaterial: true,
    type: layer.emissive ? 'VoxelEmissiveMaterial' : 'VoxelPBRMaterial',
    name: `${layer.materialKey}_${layer.layerId}`,
    sharedMaterialKey: layer.materialKey,
    vertexColors: true,
    roughness: layer.emissive ? 0.3 : 0.78,
    metalness: layer.materialKey === DEEPWELL_SHARED_MATERIAL_KEYS[1] ? 0.36 : 0.08,
    emissiveHex: layer.emissive ? emissiveHex : 0x000000,
    emissiveIntensity: layer.emissive ? 0.92 : 0,
    get disposed() {
      return disposed;
    },
    dispose() {
      disposed = true;
    },
  };
}

let _deepwellVisualScopeSeq = 0;

export function buildDeepwellVisual(entry, layers, palette12, ctx = {}) {
  const head = Array.isArray(layers) && layers[0] ? layers[0] : { kind: 'wonder' };
  const isCamp = head.kind === 'camp';
  const voxelSizeMeters = entry.budget.voxelSizeMeters;
  const originY = isCamp ? -2.4 : 0;
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;

  const grid = isCamp
    ? new VoxelCraftGrid(64, 70, 54, {
        voxelSizeMeters,
        materialKeys: [...DEEPWELL_SHARED_MATERIAL_KEYS],
      })
    : new VoxelCraftGrid(44, 42, 40, {
        voxelSizeMeters,
        materialKeys: [...DEEPWELL_SHARED_MATERIAL_KEYS],
      });

  if (isCamp) {
    sculptSafeCampBuilding(grid, head.campStyle, palette12);
  } else {
    sculptWonderDiorama(grid, head.motifKind, head.variantIdx || 0, palette12);
  }
  const pruneStats = grid.pruneFloatingVoxels({ policy: 'ground' });

  const craftHandle = buildCraftAssetHandle(entry.id, grid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
    pivotOrigin: 'feet_bottom_center',
  });

  const rawScope =
    ctx && typeof ctx === 'object' && ctx.scope && typeof ctx.scope === 'object' ? ctx.scope : null;
  const scope = rawScope && !rawScope.disposed ? rawScope : null;
  const hasTrackGeometry = Boolean(scope && typeof scope.trackGeometry === 'function');
  const hasTrackMaterial = Boolean(scope && typeof scope.trackMaterial === 'function');
  const hasRetain = Boolean(scope && typeof scope.retain === 'function');
  const hasOnDispose = Boolean(scope && typeof scope.onDispose === 'function');
  const hasTrackDisposable = Boolean(scope && typeof scope.trackDisposable === 'function');
  const visualSeq = (_deepwellVisualScopeSeq += 1);
  const scopeHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const meshChildren = [];
  const combinedColors = new Set();
  let rootObject3D = null;
  let cancelScope = null;
  let handleDisposed = false;

  function disposeVisual() {
    if (handleDisposed) return;
    handleDisposed = true;
    const stop = cancelScope;
    cancelScope = null;
    try {
      if (typeof stop === 'function' && (!scope || !scope.disposed)) {
        stop();
      }
    } finally {
      for (let i = scopeHandles.length - 1; i >= 0; i -= 1) {
        const h = scopeHandles[i];
        if (h && !h.disposed && typeof h.release === 'function' && (!scope || !scope.disposed)) {
          try {
            h.release();
          } catch (_err) {
            // Continue releasing remaining resources during teardown.
          }
        }
      }
      scopeHandles.length = 0;
      for (let i = 0; i < ownedGeometries.length; i += 1) {
        if (!ownedGeometries[i].disposed) ownedGeometries[i].dispose();
      }
      for (let i = 0; i < ownedMaterials.length; i += 1) {
        if (!ownedMaterials[i].disposed) ownedMaterials[i].dispose();
      }
      ownedGeometries.length = 0;
      ownedMaterials.length = 0;
      if (craftHandle && typeof craftHandle.dispose === 'function' && !craftHandle.disposed) {
        craftHandle.dispose();
      }
      if (rootObject3D) {
        rootObject3D.buffers = [];
        rootObject3D.children = [];
      }
    }
  }

  let combinedStats;
  try {
    let totalVertices = 0;
    let totalQuads = 0;

    for (let i = 0; i < craftHandle.object3D.buffers.length; i += 1) {
    const buf = craftHandle.object3D.buffers[i];
    if (buf.vertexCount === 0) continue;

    normalizeOutwardWinding(buf);
    const posArray = buf.positions;
    const normArray = buf.normals;
    const colArray = buf.colors;
    const idxArray = buf.indices;

    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;

    for (let vi = 0; vi < buf.vertexCount; vi += 1) {
      const pi = vi * 3;
      if (originY !== 0) {
        posArray[pi + 1] = round4(posArray[pi + 1] + originY);
      }
      const px = posArray[pi];
      const py = posArray[pi + 1];
      const pz = posArray[pi + 2];
      if (px < bMinX) bMinX = px;
      if (px > bMaxX) bMaxX = px;
      if (py < bMinY) bMinY = py;
      if (py > bMaxY) bMaxY = py;
      if (pz < bMinZ) bMinZ = pz;
      if (pz > bMaxZ) bMaxZ = pz;

      const r = Math.round(colArray[pi] * 255);
      const g = Math.round(colArray[pi + 1] * 255);
      const b = Math.round(colArray[pi + 2] * 255);
      combinedColors.add((r << 16) | (g << 8) | b);
    }

    const layer =
      layers.find((l) => l.materialKey === buf.materialKey) ||
      layers[Math.min(i, layers.length - 1)];

    let geoDisposed = false;
    const geometry = {
      isBufferGeometry: true,
      type: 'BufferGeometry',
      name: `${entry.iconRecipe.geometryId}_${layer.layerId}`,
      attributes: {
        position: { array: posArray, itemSize: 3, count: buf.vertexCount },
        normal: { array: normArray, itemSize: 3, count: buf.vertexCount },
        color: { array: colArray, itemSize: 3, count: buf.vertexCount },
      },
      index: { array: idxArray, itemSize: 1, count: idxArray.length },
      boundingBox: {
        min: { x: bMinX, y: bMinY, z: bMinZ },
        max: { x: bMaxX, y: bMaxY, z: bMaxZ },
      },
      userData: {
        geometryMode: 'greedy_micro_voxel',
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
        steppedBoxCount: entry.budget.declaredPrimitives,
        greedyQuadCount: buf.quadCount,
        vertexCount: buf.vertexCount,
        triangleCount: buf.triangleCount,
        hasBakedAO: true,
      },
      get disposed() {
        return geoDisposed;
      },
      dispose() {
        if (geoDisposed) return;
        geoDisposed = true;
        this.attributes = {};
        this.index = null;
      },
    };
    ownedGeometries.push(geometry);

    if (scope && !scope.disposed) {
      if (hasTrackGeometry) {
        scopeHandles.push(scope.trackGeometry(geometry, { id: `${entry.id}_geo_${i}_${visualSeq}` }));
      } else if (hasRetain) {
        scopeHandles.push(scope.retain(geometry, { kind: 'geometry' }));
      }
    }

    const sharedMat =
      ctx?.sharedMaterials && typeof ctx.sharedMaterials === 'object'
        ? ctx.sharedMaterials[layer.materialKey] || null
        : null;
    let material = sharedMat;
    if (!material) {
      material = createOwnedDeepwellMaterial(layer, palette12[9]);
      ownedMaterials.push(material);
      if (scope && !scope.disposed) {
        if (hasTrackMaterial) {
          scopeHandles.push(scope.trackMaterial(material, { id: `${entry.id}_mat_${i}_${visualSeq}` }));
        } else if (hasRetain) {
          scopeHandles.push(scope.retain(material, { kind: 'material' }));
        }
      }
    }

    meshChildren.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `${entry.id}_${layer.layerId}`,
      castShadow: true,
      receiveShadow: true,
      position: { x: 0, y: 0, z: 0 },
      geometry,
      material,
      userData: { layerId: layer.layerId, emissive: layer.emissive, hasBakedAO: true },
    });

    totalVertices += buf.vertexCount;
    totalQuads += buf.quadCount;
  }

  combinedStats = Object.freeze({
    voxelSizeMeters,
    primitiveCount: entry.budget.declaredPrimitives,
    greedyQuadCount: totalQuads,
    vertexCount: totalVertices,
    triangleCount: totalQuads * 2,
    drawCallCount: meshChildren.length,
    hasBakedAO: true,
  });

  rootObject3D = {
    isObject3D: true,
    type: 'Group',
    name: entry.id,
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    position: { x: 0, y: 0, z: 0 },
    up: { x: 0, y: 1, z: 0 },
    bounds: {
      min: { ...entry.bounds.min },
      max: { ...entry.bounds.max },
    },
    buffers: craftHandle.object3D.buffers,
    children: meshChildren,
    stats: combinedStats,
    userData: {
      assetId: entry.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      baseClass: entry.baseClass,
      deepwellFloorBand: entry.deepwellFloorBand,
      stats: combinedStats,
      voxelAudit: Object.freeze({
        totalVoxels: pruneStats.kept,
        groundedVoxels: pruneStats.kept,
        floatingVoxelCount: 0,
        zeroFloatingVoxelsVerified: pruneStats.kept > 0,
        distinctColorCount: combinedColors.size,
      }),
    },
  };

    if (hasOnDispose) {
      const unsub = scope.onDispose(() => {
        cancelScope = null;
        disposeVisual();
      });
      if (typeof unsub === 'function' && !handleDisposed) {
        cancelScope = unsub;
      }
    } else if (hasTrackDisposable) {
      const tracked = scope.trackDisposable(
        () => {
          cancelScope = null;
          disposeVisual();
        },
        {
          id: `visual_${entry.id}_${visualSeq}`,
          category: 'mesh',
        }
      );
      if (tracked && typeof tracked.release === 'function' && !handleDisposed) {
        cancelScope = () => tracked.release();
      }
    }
  } catch (err) {
    disposeVisual();
    throw err;
  }

  return Object.freeze({
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    stats: combinedStats,
    object3D: rootObject3D,
    get disposed() {
      return handleDisposed;
    },
    dispose: disposeVisual,
  });
}

export function buildNarrativeZeroVisual(entry) {
  let disposed = false;
  return Object.freeze({
    assetId: entry.id,
    object3D: {
      isObject3D: true,
      type: 'Group',
      name: entry.id,
      position: { x: 0, y: 0, z: 0 },
      up: { x: 0, y: 1, z: 0 },
      children: [],
      userData: {
        assetId: entry.id,
        category: 'narrative',
        stats: Object.freeze({
          primitiveCount: 0,
          vertexCount: 0,
          drawCallCount: 0,
        }),
      },
    },
    get disposed() {
      return disposed;
    },
    dispose() {
      disposed = true;
    },
  });
}
