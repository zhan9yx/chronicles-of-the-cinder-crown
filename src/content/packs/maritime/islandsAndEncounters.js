/**
 * @file src/content/packs/maritime/islandsAndEncounters.js
 * Section B: Eight Offshore Islands, Sunken Shoal Wrecks & Open-Sea Encounters (Resculpt Wave R2-08 V2)
 * (`OffshoreIslandAndSeaEncounterBase`, `category: 'biome_wonder'`, `pivot.y === 0`,
 * `allowSubmergedBelowZero: true`, `bounds.min.y < -1.0`, `actualMaxY > 1.2`).
 *
 * V2 craft highlights (`voxelSizeMeters = 0.035m`, baked 26-neighbor AO, zero random hash noise):
 *   - Clean geological sedimentary & basalt strata bands
 *   - `sculptLayeredCanopy` wind-swept coastal pines & tropical spice palms
 *   - `sculptTaperedSpine` & `sculptThinMembrane` surfacing baleen whale pod & waterspout
 *   - Breached coral-shoal treasure galleon, catamaran floating bazaar & pirate razor-reef channel
 */

import { OffshoreIslandAndSeaEncounterBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  MaritimeVoxelGrid,
  MAT_BUCKET_MATTE,
  MAT_BUCKET_METAL,
  MAT_BUCKET_EMISSIVE,
  buildGreedyMaritimeAssetHandle,
  makeAabbCollider,
  makeIconRecipe,
  makeInteractionSocket,
} from './voxelMesher.js';
import { upgradeMaritimeEntry } from './mastercraftPart1.js';

export class CinderOffshoreSiteArchetype extends OffshoreIslandAndSeaEncounterBase {
  constructor(config = {}) {
    super(config);
    this.regionPolityId = String(config.regionPolityId || 'kingdom_greyharbor_south');
    this.hazardRating = String(config.hazardRating || 'moderate');
  }
}

/**
 * Clean horizontal geological strata banding (zero random checkerboard wall noise).
 */
function strataColor(_vx, vy, _vz, colA, colB) {
  return ((vy >> 3) & 1) === 0 ? colA : colB;
}

/* ============================================================================
 * 7. Whitegull Shallow-Reef Freshwater Cove (`offshore_island`, `anchorageDepthM: 1.65`, vs = 0.035m)
 * ========================================================================== */
function buildWhitegullFreshwaterCove(ctx = {}) {
  // 28x76x28 @ 0.035m -> X: [-0.49, 0.49], Y: [-1.12, 1.54], Z: [-0.49, 0.49]
  // vy = 0 is y = -1.12m (< -1.0m); waterline y = 0 is vy = 32; peak vy = 73 is +1.47m (> 1.2m).
  const grid = new MaritimeVoxelGrid(28, 76, 28, 0.035);
  const cx = 13.5;
  const cz = 13.5;

  // 1. Submerged Coral-Sand Reef Shelf & Crescent Cove Beach (vy = 0..34)
  grid.octagonalColumn(cx, cz, 0, 26, 11, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0x5d7a78, 0x4b6664),
    MAT_BUCKET_MATTE
  );
  grid.octagonalColumn(cx, cz, 27, 33, 10, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0xd9cfa8, 0xc7bc93),
    MAT_BUCKET_MATTE
  );
  grid.box(10, 31, 18, 17, 33, 24, 0x3b7a8c, MAT_BUCKET_MATTE);
  grid.box(9, 34, 15, 18, 34, 18, 0xe3d9b5, MAT_BUCKET_MATTE);

  // 2. Stepped Limestone Bluff & Turf Meadow (vy = 34..56)
  grid.octagonalColumn(cx, 11.5, 34, 45, 7, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0xc9c3b4, 0xb3ad9e),
    MAT_BUCKET_MATTE
  );
  grid.octagonalColumn(cx, 10.5, 46, 54, 5, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0xc9c3b4, 0x9e9889),
    MAT_BUCKET_MATTE
  );
  grid.octagonalColumn(cx, 10.5, 55, 56, 4, 0x628749, MAT_BUCKET_MATTE);

  // 3. Cascading Luminous Freshwater Spring Stream down into Cove
  grid.box(12, 56, 10, 15, 56, 13, 0x7dd3fc, MAT_BUCKET_EMISSIVE);
  grid.box(13, 46, 13, 14, 56, 14, 0x7dd3fc, MAT_BUCKET_EMISSIVE);
  grid.box(13, 34, 15, 14, 46, 16, 0x7dd3fc, MAT_BUCKET_EMISSIVE);

  // 4. Wind-Swept Coastal Pine (`sculptLayeredCanopy`) & Summit Cairn Flag + White Gull Perches
  grid.box(12, 57, 9, 13, 66, 10, 0x5c412d, MAT_BUCKET_MATTE);
  grid.sculptLayeredCanopy(12.5, 69, 9.5, 4.2, 4.2, 4.2, {
    baseColor: 0x456b43,
    highlightColor: 0x6e9e5b,
    shadowColor: 0x2e4a2d,
    clusters: 5,
    seed: 21,
  });
  grid.box(15, 57, 10, 15, 73, 10, 0x5c412d, MAT_BUCKET_MATTE);
  grid.box(15, 71, 10, 16, 73, 12, 0xc9a34e, MAT_BUCKET_METAL);
  grid.set(17, 46, 13, 0xf1f5f9, MAT_BUCKET_MATTE);
  grid.set(19, 35, 17, 0xf1f5f9, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_island_whitegull_freshwater_cove', grid, ctx, {
    yOffset: -1.12,
  });
}

/* ============================================================================
 * 8. Astral Hex-Basalt Pillar Observatory Atoll (`offshore_island`, `anchorageDepthM: 3.40`, vs = 0.035m)
 * ========================================================================== */
function buildAstralBasaltPillarAtoll(ctx = {}) {
  // 28x78x28 @ 0.035m -> Y: [-1.12, 1.61]
  const grid = new MaritimeVoxelGrid(28, 78, 28, 0.035);

  // 1. Deepwater Basalt Submarine Atoll Platform (vy = 0..31)
  grid.octagonalColumn(13.5, 13.5, 0, 31, 11, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0x3f4452, 0x323642),
    MAT_BUCKET_MATTE
  );

  // 2. Cluster of Polygonal Basalt Sea-Stack Columns rising to staggered heights
  const pillars = [
    { cx: 13.5, cz: 12.5, r: 4, topVy: 64 },
    { cx: 8.5, cz: 15.5, r: 3, topVy: 48 },
    { cx: 18.5, cz: 15.5, r: 3, topVy: 52 },
    { cx: 10.0, cz: 8.5, r: 3, topVy: 43 },
    { cx: 17.5, cz: 9.0, r: 3, topVy: 46 },
    { cx: 13.5, cz: 19.0, r: 3, topVy: 37 },
  ];
  for (const p of pillars) {
    grid.octagonalColumn(p.cx, p.cz, 31, p.topVy, p.r, (vx, vy, vz) =>
      strataColor(vx, vy, vz, 0x4d5363, 0x3d4250),
      MAT_BUCKET_MATTE
    );
    grid.octagonalColumn(p.cx, p.cz, p.topVy, p.topVy, Math.max(1, p.r - 1), 0x6b7285, MAT_BUCKET_MATTE);
  }

  // Carved Stone Stair-Bridge & Rainwater Spring Basin
  for (let s = 0; s < 6; s += 1) {
    grid.box(13, 37 + s * 4, 18 - s, 14, 41 + s * 4, 19 - s, 0xd9d6cc, MAT_BUCKET_MATTE);
  }
  grid.box(18, 52, 15, 19, 53, 16, 0x7dd3fc, MAT_BUCKET_EMISSIVE);

  // 3. Summit Alabaster Plinth, Brass Astrolabe Frame & Starfall Beacon Crystal (vy = 65..75 -> +1.51m)
  grid.box(11, 65, 10, 16, 66, 15, 0xe5e3dc, MAT_BUCKET_MATTE);
  grid.box(12, 67, 12, 12, 74, 13, 0xc9a34e, MAT_BUCKET_METAL);
  grid.box(15, 67, 12, 15, 74, 13, 0xc9a34e, MAT_BUCKET_METAL);
  grid.box(12, 74, 12, 15, 75, 13, 0xc9a34e, MAT_BUCKET_METAL);
  grid.box(13, 69, 12, 14, 72, 13, 0xbae6fd, MAT_BUCKET_EMISSIVE);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_island_astral_basalt_pillar_atoll', grid, ctx, {
    yOffset: -1.12,
  });
}

/* ============================================================================
 * 9. Southern Spice Caldera Warm-Lagoon Atoll (`offshore_island`, `anchorageDepthM: 2.85`, vs = 0.035m)
 * ========================================================================== */
function buildSpiceCalderaLagoon(ctx = {}) {
  // 28x76x28 @ 0.035m -> Y: [-1.12, 1.54]
  const grid = new MaritimeVoxelGrid(28, 76, 28, 0.035);
  const cx = 13.5;
  const cz = 13.5;

  // 1. Submerged Volcanic Tuff & Coral Atoll Base (vy = 0..33)
  grid.octagonalColumn(cx, cz, 0, 30, 11, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0x544b47, 0x453d3a),
    MAT_BUCKET_MATTE
  );
  grid.octagonalColumn(cx, cz, 31, 33, 10, 0xd9cca7, MAT_BUCKET_MATTE);

  // 2. Horseshoe Volcanic Caldera Rim (vy = 34..56) around a Warm Geothermal Lagoon Bowl
  grid.octagonalColumn(cx, cz, 34, 48, 9, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0x63554d, 0x52463f),
    MAT_BUCKET_MATTE
  );
  grid.octagonalColumn(cx, cz, 49, 55, 8, 0x587a46, MAT_BUCKET_MATTE);

  // Carve inner caldera lagoon & southern (+Z) navigable channel mouth
  grid.octagonalColumn(cx, cz, 33, 57, 5, 0, 0);
  grid.box(11, 32, 16, 16, 57, 26, 0, 0);
  grid.octagonalColumn(cx, cz, 32, 32, 5, 0x2da8a8, MAT_BUCKET_MATTE);
  grid.box(12, 32, 16, 15, 32, 23, 0x2da8a8, MAT_BUCKET_MATTE);
  grid.box(13, 32, 12, 14, 33, 13, 0x67e8f9, MAT_BUCKET_EMISSIVE);
  grid.box(13, 33, 8, 14, 54, 8, 0x7dd3fc, MAT_BUCKET_EMISSIVE);

  // 3. Tropical Spice Palms (`sculptLayeredCanopy`) & Lagoon Timber Jetty (vy up to 74 -> +1.47m)
  grid.box(13, 56, 6, 14, 70, 7, 0x6e4e35, MAT_BUCKET_MATTE);
  grid.sculptLayeredCanopy(13.5, 71, 6.5, 4.0, 3.2, 4.0, {
    baseColor: 0x4d7c3f,
    highlightColor: 0x7ab054,
    shadowColor: 0x33542a,
    clusters: 5,
    seed: 33,
  });
  grid.box(7, 56, 12, 8, 66, 13, 0x6e4e35, MAT_BUCKET_MATTE);
  grid.box(6, 66, 11, 9, 68, 14, 0x4d7c3f, MAT_BUCKET_MATTE);
  grid.box(9, 33, 13, 10, 34, 17, 0x78553a, MAT_BUCKET_MATTE);
  grid.set(9, 35, 17, 0xbd9348, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_island_spice_caldera_lagoon', grid, ctx, {
    yOffset: -1.12,
  });
}

/* ============================================================================
 * 10. Northern Frost Drift-Ice & Seal Skerries (`offshore_island`, `anchorageDepthM: 2.10`, vs = 0.035m)
 * ========================================================================== */
function buildFrostDriftIceSealSkerries(ctx = {}) {
  // 28x76x28 @ 0.035m -> Y: [-1.12, 1.54]
  const grid = new MaritimeVoxelGrid(28, 76, 28, 0.035);

  // 1. Submerged Frost-Granite Skerry Shelf (vy = 0..31)
  grid.octagonalColumn(13.5, 13.5, 0, 31, 11, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0x474e59, 0x393f47),
    MAT_BUCKET_MATTE
  );

  // 2. Jagged Granite Main Islet & Snow Cap (vy = 32..56)
  grid.octagonalColumn(12.5, 12.0, 32, 47, 7, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0x68707d, 0x545b66),
    MAT_BUCKET_MATTE
  );
  grid.octagonalColumn(12.0, 11.5, 48, 55, 5, 0xdbe4ee, MAT_BUCKET_MATTE);
  grid.box(11, 55, 11, 13, 56, 13, 0x93c5fd, MAT_BUCKET_EMISSIVE);

  // 3. Tabular Blue-White Drift-Ice Floes (`stepped_drift_ice_floes`)
  grid.octagonalColumn(19.5, 17.5, 30, 37, 4, 0xcfe2f3, MAT_BUCKET_MATTE);
  grid.octagonalColumn(19.5, 17.5, 38, 39, 3, 0xf1f5f9, MAT_BUCKET_MATTE);
  grid.octagonalColumn(7.0, 18.5, 30, 35, 3, 0xbfd7ed, MAT_BUCKET_MATTE);
  grid.octagonalColumn(7.0, 18.5, 36, 37, 2, 0xf1f5f9, MAT_BUCKET_MATTE);

  // 4. Stone Navigation Cairn, Tall Driftwood Beacon Mast & Resting Harbor Seals (vy up to 74 -> +1.47m)
  grid.box(11, 56, 9, 13, 61, 10, 0x5c6470, MAT_BUCKET_MATTE);
  grid.box(12, 61, 9, 12, 74, 9, 0x523e2e, MAT_BUCKET_MATTE);
  grid.box(12, 72, 9, 13, 73, 11, 0x8c96a3, MAT_BUCKET_METAL);
  grid.box(12, 69, 10, 12, 71, 11, 0xffae42, MAT_BUCKET_EMISSIVE);

  grid.box(15, 32, 16, 16, 33, 19, 0x6e6a64, MAT_BUCKET_MATTE);
  grid.box(9, 32, 15, 10, 33, 18, 0x78736c, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_island_frost_drift_ice_seal_skerries', grid, ctx, {
    yOffset: -1.12,
  });
}

/* ============================================================================
 * 11. Sunken Treasure Galleon Coral Shoal (`sea_shoal_wreck`, `anchorageDepthM: 1.20`, vs = 0.035m)
 * ========================================================================== */
function buildSunkenTreasureGalleonShoal(ctx = {}) {
  // 28x76x34 @ 0.035m -> Y: [-1.12, 1.54]
  const grid = new MaritimeVoxelGrid(28, 76, 34, 0.035);

  // 1. Razor-Coral Sandbar Shoal (vy = 0..32)
  grid.octagonalColumn(13.5, 16.5, 0, 28, 11, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0x8a7f68, 0x6e6552),
    MAT_BUCKET_MATTE
  );
  grid.octagonalColumn(13.5, 16.5, 29, 32, 9, 0xb8ab8a, MAT_BUCKET_MATTE);

  for (const [rx, rz, col] of [[6, 12, 0x9e6252], [20, 19, 0x527a6e], [8, 22, 0x8c6d46]]) {
    grid.box(rx, 28, rz, rx + 2, 35, rz + 2, col, MAT_BUCKET_MATTE);
  }

  // 2. Breached & Listing Sunken Galleon Stern & Ribbed Bow Sections
  grid.box(9, 26, 6, 18, 36, 16, 0x4a3525, MAT_BUCKET_MATTE);
  for (let vz = 8; vz <= 16; vz += 4) {
    grid.box(9, 36, vz, 10, 42, vz, 0x5e4430, MAT_BUCKET_MATTE);
    grid.box(17, 36, vz, 18, 40, vz, 0x5e4430, MAT_BUCKET_MATTE);
  }
  grid.box(10, 36, 6, 17, 45, 10, 0x543c2a, MAT_BUCKET_MATTE);
  grid.box(10, 45, 6, 17, 46, 7, 0xb59148, MAT_BUCKET_METAL);

  // Forward broken prow section
  grid.box(10, 28, 21, 17, 38, 27, 0x4a3525, MAT_BUCKET_MATTE);
  grid.box(12, 36, 26, 15, 43, 30, 0x543c2a, MAT_BUCKET_MATTE);

  // 3. Snapped Stepped Octagonal Mainmast (`octagonal_mast`, vy up to 74 -> +1.47m) & Tattered Sail Membrane
  grid.octagonalColumn(13.5, 14, 32, 74, 1, 0x3d2b1e, MAT_BUCKET_MATTE);
  grid.box(9, 64, 14, 18, 65, 15, 0x4a3525, MAT_BUCKET_MATTE);
  grid.sculptThinMembrane(
    { x: 10, y: 63, z: 15 },
    { x: 17, y: 63, z: 15 },
    { x: 12, y: 50, z: 16 },
    { color: 0x9c9585, edgeColor: 0x78716c, matBucket: MAT_BUCKET_MATTE, thickness: 2, steps: 14 }
  );

  // 4. Spilled Ironbound Treasure Chest & Gleaming Gold Hoard
  grid.box(12, 33, 17, 15, 36, 19, 0x3d2b1e, MAT_BUCKET_MATTE);
  grid.box(12, 36, 17, 15, 36, 19, 0xd4a94e, MAT_BUCKET_METAL);
  grid.box(11, 33, 17, 16, 33, 20, 0xfbbf24, MAT_BUCKET_EMISSIVE);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_wreck_sunken_treasure_galleon_shoal', grid, ctx, {
    yOffset: -1.12,
  });
}

/* ============================================================================
 * 12. Pelagic Baleen Whale Spout Pod (`pelagic_fauna_pod`, `anchorageDepthM: 14.0`, vs = 0.035m)
 * ========================================================================== */
function buildHumpbackWhaleSpoutPod(ctx = {}) {
  // 28x76x36 @ 0.035m -> Y: [-1.12, 1.54]
  const grid = new MaritimeVoxelGrid(28, 76, 36, 0.035);

  // 1. Submerged Pelagic Swell Water-Column Base tying adult whale & calf together (vy = 0..22)
  grid.box(5, 0, 7, 22, 22, 28, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0x244c63, 0x1d3f52),
    MAT_BUCKET_MATTE
  );

  // 2. Adult Surfacing Baleen Whale (`sculptTaperedSpine` arched back & grooved throat + thin flukes/flippers)
  grid.sculptTaperedSpine(
    [
      { x: 11, y: 31, z: 5, rx: 1.5, ry: 1.6, rz: 2.0, color: 0x36414f },
      { x: 11, y: 28, z: 13, rx: 3.4, ry: 3.6, rz: 3.5, color: 0x36414f },
      { x: 11, y: 31, z: 22, rx: 4.2, ry: 4.4, rz: 4.0, color: 0x36414f },
      { x: 11, y: 29, z: 30, rx: 2.6, ry: 2.8, rz: 3.0, color: 0x475569 },
    ],
    { matBucket: MAT_BUCKET_MATTE, stepsPerSeg: 10 }
  );
  // Pale grooved baleen throat & brass-barnacle ridge highlight
  grid.box(9, 23, 18, 13, 26, 29, 0xcbd5e1, MAT_BUCKET_MATTE);
  grid.set(11, 32, 29, 0xbd9348, MAT_BUCKET_METAL);

  // Swept tail flukes & long pectoral flippers (`sculptThinMembrane`)
  grid.sculptThinMembrane(
    { x: 11, y: 32, z: 6 },
    { x: 4, y: 35, z: 2 },
    { x: 11, y: 31, z: 4 },
    { color: 0x475569, edgeColor: 0xcbd5e1, matBucket: MAT_BUCKET_MATTE, thickness: 2, steps: 12 }
  );
  grid.sculptThinMembrane(
    { x: 11, y: 32, z: 6 },
    { x: 18, y: 35, z: 2 },
    { x: 11, y: 31, z: 4 },
    { color: 0x475569, edgeColor: 0xcbd5e1, matBucket: MAT_BUCKET_MATTE, thickness: 2, steps: 12 }
  );
  grid.sculptThinMembrane(
    { x: 8, y: 26, z: 22 },
    { x: 2, y: 22, z: 17 },
    { x: 8, y: 25, z: 19 },
    { color: 0x475569, edgeColor: 0xe2e8f0, matBucket: MAT_BUCKET_MATTE, thickness: 2, steps: 12 }
  );

  // 3. Accompanying Whale Calf on Starboard Flank (`sculptTaperedSpine`)
  grid.sculptTaperedSpine(
    [
      { x: 19, y: 27, z: 12, rx: 1.2, ry: 1.4, rz: 1.8, color: 0x435061 },
      { x: 19, y: 28, z: 19, rx: 2.2, ry: 2.5, rz: 2.5, color: 0x435061 },
      { x: 19, y: 27, z: 25, rx: 1.5, ry: 1.8, rz: 2.0, color: 0x64748b },
    ],
    { matBucket: MAT_BUCKET_MATTE, stepsPerSeg: 8 }
  );

  // 4. Tall Flared Blowhole Waterspout Plume (vy = 34..74 -> +1.47m > 1.2m)
  grid.box(10, 34, 23, 12, 54, 25, 0xe2e8f0, MAT_BUCKET_MATTE);
  grid.box(9, 55, 22, 13, 66, 26, 0xf1f5f9, MAT_BUCKET_MATTE);
  grid.box(8, 67, 21, 14, 74, 27, 0xe0f2fe, MAT_BUCKET_EMISSIVE);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_encounter_humpback_whale_spout_pod', grid, ctx, {
    yOffset: -1.12,
  });
}

/* ============================================================================
 * 13. Free Maritime League Floating Bazaar (`maritime_merchant_hail`, `anchorageDepthM: 8.5`, vs = 0.035m)
 * ========================================================================== */
function buildFreeLeagueFloatingBazaar(ctx = {}) {
  // 30x76x32 @ 0.035m -> Y: [-1.12, 1.54]
  const grid = new MaritimeVoxelGrid(30, 76, 32, 0.035);

  // Submerged stabilizer cross-keel beams at vy = 0..2 tying both trading pontoons
  grid.box(6, 0, 9, 23, 2, 11, 0x3d2a1c, MAT_BUCKET_MATTE);
  grid.box(6, 0, 21, 23, 2, 23, 0x3d2a1c, MAT_BUCKET_MATTE);

  // 1. Twin Teak Trading Barges (Port cx = 7.5, Starboard cx = 21.5)
  for (const bcx of [7.5, 21.5]) {
    grid.stampTaperedHull({
      cx: bcx,
      zStern: 6,
      zBow: 25,
      keelVy: 0,
      deckVy: 32,
      bulwarkVy: 34,
      maxHalfBeamVox: 3,
      hullColorFn: (vx, vy, vz) => strataColor(vx, vy, vz, 0x6b4c35, 0x573d2a),
      deckColorFn: (_vx, _vy, vz) => (((vz >> 3) & 1) === 0 ? 0x8f6e4d : 0x7a5c3f),
      trimHex: 0x446673,
      keelHex: 0x332317,
    });
  }

  // 2. Heavy Oak Catamaran Bazaar Deck Platform bridging both hulls (vy = 32..33)
  grid.box(8, 32, 8, 21, 33, 24, 0x8c6b4a, MAT_BUCKET_MATTE);

  // 3. Market Canopy Posts & Striped Saffron-Ochre / Sea-Teal Canvas Awning (vy = 34..46)
  for (const [px, pz] of [[9, 10], [20, 10], [9, 22], [20, 22]]) {
    grid.box(px, 34, pz, px, 43, pz, 0x4f3826, MAT_BUCKET_MATTE);
  }
  grid.box(8, 43, 9, 21, 44, 23, 0xc2934c, MAT_BUCKET_MATTE);
  grid.box(10, 45, 11, 19, 46, 21, 0x446673, MAT_BUCKET_MATTE);

  // 4. Barter Counters, Freshwater Casks & Warm Hanging Lanterns
  grid.box(10, 34, 12, 13, 36, 19, 0x63452e, MAT_BUCKET_MATTE);
  grid.box(16, 34, 14, 19, 37, 17, 0x75553c, MAT_BUCKET_MATTE);
  grid.box(16, 35, 14, 19, 35, 17, 0xbd9348, MAT_BUCKET_METAL);
  grid.box(9, 41, 23, 9, 42, 23, 0xffcc73, MAT_BUCKET_EMISSIVE);
  grid.box(20, 41, 23, 20, 42, 23, 0xffcc73, MAT_BUCKET_EMISSIVE);

  // 5. Central Signal `octagonal_mast` & Free League Trade Pennant (vy = 34..74 -> +1.47m)
  grid.box(14, 34, 16, 15, 74, 17, 0x4f3826, MAT_BUCKET_MATTE);
  grid.box(14, 70, 10, 15, 73, 16, 0xbd9348, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_encounter_free_league_floating_bazaar', grid, ctx, {
    yOffset: -1.12,
  });
}

/* ============================================================================
 * 14. Black-Sail Pirate Razor-Reef Ambush (`pirate_ambush_reef`, `anchorageDepthM: 1.95`, vs = 0.035m)
 * ========================================================================== */
function buildBlackSailRazorReef(ctx = {}) {
  // 28x76x28 @ 0.035m -> Y: [-1.12, 1.54]
  const grid = new MaritimeVoxelGrid(28, 76, 28, 0.035);

  // 1. Submerged Obsidian Reef Shelf spanning across ambush channel (vy = 0..27)
  grid.box(3, 0, 6, 24, 27, 21, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0x33363f, 0x262930),
    MAT_BUCKET_MATTE
  );

  // 2. Twin Stepped Razor-Tooth Sea Stacks flanking Ambush Channel (West cx = 7.5, East cx = 20.5)
  grid.octagonalColumn(7.5, 13.5, 28, 45, 5, 0x3f434f, MAT_BUCKET_MATTE);
  grid.octagonalColumn(7.5, 13.5, 46, 60, 3, 0x4b505e, MAT_BUCKET_MATTE);
  grid.octagonalColumn(20.5, 13.5, 28, 44, 5, 0x3f434f, MAT_BUCKET_MATTE);
  grid.octagonalColumn(20.5, 13.5, 45, 55, 3, 0x4b505e, MAT_BUCKET_MATTE);

  grid.box(12, 28, 10, 13, 35, 12, 0x2b2e36, MAT_BUCKET_MATTE);
  grid.box(15, 28, 16, 16, 35, 18, 0x2b2e36, MAT_BUCKET_MATTE);

  // 3. Lashed Timber Lookout Bridge, Pirate Swivel-Ballista & Decoy Ember Brazier
  grid.box(8, 49, 12, 20, 50, 15, 0x4d3828, MAT_BUCKET_MATTE);
  grid.box(12, 51, 11, 16, 52, 16, 0x5e4430, MAT_BUCKET_MATTE);
  grid.box(13, 53, 15, 15, 54, 17, 0x8c96a3, MAT_BUCKET_METAL);
  grid.box(19, 56, 13, 21, 57, 14, 0x3b3f47, MAT_BUCKET_METAL);
  grid.box(19, 58, 13, 21, 59, 14, 0xf25c22, MAT_BUCKET_EMISSIVE);

  // 4. Pirate Signal `octagonal_mast` & Charcoal-Black Pennant atop West Stack (vy = 60..74 -> +1.47m)
  grid.octagonalColumn(7.5, 13.5, 60, 74, 0, 0x4d3828, MAT_BUCKET_MATTE);
  grid.box(7, 69, 9, 8, 73, 13, 0x22252b, MAT_BUCKET_MATTE);
  grid.set(7, 71, 11, 0xd4d4d8, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_encounter_black_sail_razor_reef', grid, ctx, {
    yOffset: -1.12,
  });
}

const ISLAND_AND_ENCOUNTER_SPECS = Object.freeze([
  {
    id: 'c2_sea_island_whitegull_freshwater_cove',
    name: '白鸥浅礁淡水秘岛',
    nameEn: 'Whitegull Shallow-Reef Freshwater Cove Island',
    lore: '外海珊瑚浅礁环抱的新月白沙秘岛，崖顶涌出甘冽清泉汇入浅湾，水深一点六五米，吃水浅的快船与舢板可直接抢滩补给淡水，巨舰则需换乘小艇登岸。',
    siteKind: 'offshore_island',
    regionPolityId: 'kingdom_greyharbor_south',
    hazardRating: 'low',
    minOffshoreDistanceM: 280,
    anchorageDepthM: 1.65,
    islandFootprintRadiusM: 38,
    freshWaterSpringAvailable: true,
    nativeFaunaIds: ['white_seagull', 'shore_crab'],
    salvageAndResourceIds: ['pure_spring_water_cask', 'driftwood_plank', 'sea_herb_samphire'],
    landingCoveLocalOffset: { x: 0, y: 0.35, z: 5.2 },
    voxelSizeMeters: 0.035,
    bounds: {
      min: { x: -0.49, y: -1.12, z: -0.49 },
      max: { x: 0.49, y: 1.54, z: 0.49 },
    },
    actionId: 'replenish_freshwater_spring',
    tags: ['biome_wonder', 'offshore_island', 'freshwater_cove', 'shallow_reef', 'maritime'],
    buildFn: buildWhitegullFreshwaterCove,
  },
  {
    id: 'c2_sea_island_astral_basalt_pillar_atoll',
    name: '星陨六方海蚀柱观星孤岛',
    nameEn: 'Starfall Polygonal Basalt Sea-Stack Observatory Atoll',
    lore: '由深海柱状节理玄武岩拔海而起的险峻孤岛，石柱间有古修会凿刻的石阶飞桥直通峰顶星轨浑天残台，周边水深达三点四米，可供大型双桅横帆船下锚停泊。',
    siteKind: 'offshore_island',
    regionPolityId: 'neutral_astral_monastic_order',
    hazardRating: 'moderate',
    minOffshoreDistanceM: 420,
    anchorageDepthM: 3.4,
    islandFootprintRadiusM: 44,
    freshWaterSpringAvailable: true,
    nativeFaunaIds: ['storm_petrel'],
    salvageAndResourceIds: ['starfall_meteoric_ore', 'astral_chart_fragment', 'rain_cistern_water'],
    landingCoveLocalOffset: { x: 0, y: 0.6, z: 4.8 },
    voxelSizeMeters: 0.035,
    bounds: {
      min: { x: -0.49, y: -1.12, z: -0.49 },
      max: { x: 0.49, y: 1.61, z: 0.49 },
    },
    actionId: 'survey_astral_sea_orrery',
    tags: ['biome_wonder', 'offshore_island', 'basalt_sea_stack', 'astral_ruin', 'deep_anchorage', 'maritime'],
    buildFn: buildAstralBasaltPillarAtoll,
  },
  {
    id: 'c2_sea_island_spice_caldera_lagoon',
    name: '南洋香料火山温水环礁岛',
    nameEn: 'Southern Spice Caldera Geothermal Lagoon Atoll',
    lore: '古海底火山口坍塌形成的马蹄形温水环礁秘岛，内湖地热微泉终年碧绿温暖，坡地遍生野生肉豆蔻与肉桂树，南侧破口水道深达二点八五米可容远洋商船入港避风。',
    siteKind: 'offshore_island',
    regionPolityId: 'kingdom_greyharbor_south',
    hazardRating: 'low',
    minOffshoreDistanceM: 390,
    anchorageDepthM: 2.85,
    islandFootprintRadiusM: 52,
    freshWaterSpringAvailable: true,
    nativeFaunaIds: ['lagoon_sea_turtle', 'parrotfish_shoal'],
    salvageAndResourceIds: ['wild_nutmeg_spice_sack', 'cinnamon_bark_bundle', 'fresh_spring_water'],
    landingCoveLocalOffset: { x: -1.6, y: 0.4, z: 2.2 },
    voxelSizeMeters: 0.035,
    bounds: {
      min: { x: -0.49, y: -1.12, z: -0.49 },
      max: { x: 0.49, y: 1.54, z: 0.49 },
    },
    actionId: 'harvest_island_spices_and_water',
    tags: ['biome_wonder', 'offshore_island', 'caldera_lagoon', 'spice_atoll', 'maritime'],
    buildFn: buildSpiceCalderaLagoon,
  },
  {
    id: 'c2_sea_island_frost_drift_ice_seal_skerries',
    name: '北境浮冰海豹砾石群礁',
    nameEn: 'Northern Frost Drift-Ice and Seal Gravel Skerries',
    lore: '散布于北境寒流航线上的花岗岩砾石孤礁与平顶流冰群，灰海豹常在避风砾滩晒日休憩，礁顶设有石堆风灯航标与洁净融雪淡水洼。',
    siteKind: 'offshore_island',
    regionPolityId: 'marches_ironthorn',
    hazardRating: 'high',
    minOffshoreDistanceM: 340,
    anchorageDepthM: 2.1,
    islandFootprintRadiusM: 40,
    freshWaterSpringAvailable: true,
    nativeFaunaIds: ['grey_harbor_seal', 'arctic_tern'],
    salvageAndResourceIds: ['snowmelt_fresh_water', 'ambergris_lump', 'northern_cod_catch'],
    landingCoveLocalOffset: { x: 0.4, y: 0.35, z: 4.6 },
    voxelSizeMeters: 0.035,
    bounds: {
      min: { x: -0.49, y: -1.12, z: -0.49 },
      max: { x: 0.49, y: 1.54, z: 0.49 },
    },
    actionId: 'anchor_at_frost_skerries',
    tags: ['biome_wonder', 'offshore_island', 'drift_ice', 'seal_skerries', 'ironthorn', 'maritime'],
    buildFn: buildFrostDriftIceSealSkerries,
  },
  {
    id: 'c2_sea_wreck_sunken_treasure_galleon_shoal',
    name: '黄金沉船珊瑚浅滩遗骸',
    nameEn: 'Sunken Treasure Galleon on Razor-Coral Shoal',
    lore: '搁浅断折于一米二极浅珊瑚沙洲上的旧纪元重装商船残骸，裸露的橡木船肋与倾斜八角断桅间散落着镶铁沉船宝箱，唯有吃水极浅的轻舟舢板方能贴近打捞。',
    siteKind: 'sea_shoal_wreck',
    regionPolityId: 'kingdom_greyharbor_south',
    hazardRating: 'high',
    minOffshoreDistanceM: 260,
    anchorageDepthM: 1.2,
    islandFootprintRadiusM: 26,
    freshWaterSpringAvailable: false,
    nativeFaunaIds: ['reef_moray_eel'],
    salvageAndResourceIds: ['sunken_gold_bullion_chest', 'ancient_brass_sextant', 'seasoned_ship_teak'],
    landingCoveLocalOffset: { x: 0, y: 0.25, z: 3.8 },
    voxelSizeMeters: 0.035,
    bounds: {
      min: { x: -0.49, y: -1.12, z: -0.595 },
      max: { x: 0.49, y: 1.54, z: 0.595 },
    },
    actionId: 'salvage_sunken_galleon_hold',
    tags: ['biome_wonder', 'sea_shoal_wreck', 'octagonal_mast', 'coral_shoal', 'salvage', 'maritime'],
    buildFn: buildSunkenTreasureGalleonShoal,
  },
  {
    id: 'c2_sea_encounter_humpback_whale_spout_pod',
    name: '远洋须鲸喷潮伴游海域',
    nameEn: 'Pelagic Baleen Whale Pod and Waterspout Encounter',
    lore: '深蓝外海洋流交汇处的近海须鲸母子伴游奇观，巨鲸浮出水面换气时喷起数米高的阶梯状雪白水雾柱，尾鳍拍浪引来成群银鱼与顺风祥兆。',
    siteKind: 'pelagic_fauna_pod',
    regionPolityId: 'concord_emerald_bough',
    hazardRating: 'peaceful',
    minOffshoreDistanceM: 480,
    anchorageDepthM: 14.0,
    islandFootprintRadiusM: 24,
    freshWaterSpringAvailable: false,
    nativeFaunaIds: ['nearshore_baleen_whale', 'flying_silverfish_school'],
    salvageAndResourceIds: ['pelagic_navigation_omen', 'floating_kelp_ambergris'],
    landingCoveLocalOffset: { x: -2.4, y: 0.2, z: 0.0 },
    voxelSizeMeters: 0.035,
    bounds: {
      min: { x: -0.49, y: -1.12, z: -0.63 },
      max: { x: 0.49, y: 1.54, z: 0.63 },
    },
    actionId: 'observe_whale_pod_waterspout',
    tags: ['biome_wonder', 'pelagic_fauna_pod', 'baleen_whale', 'waterspout', 'open_ocean', 'maritime'],
    buildFn: buildHumpbackWhaleSpoutPod,
  },
  {
    id: 'c2_sea_encounter_free_league_floating_bazaar',
    name: '自由海商连舟海上浮市',
    nameEn: 'Free Maritime League Catamaran Floating Bazaar',
    lore: '由两艘宽体柚木商驳以厚橡木栈板并排连结而成的远洋流动补给浮市，张挂防晒赭黄与海青帆布天幕，在公海之上向过往探险船队出售淡水桶、口粮与异域海图。',
    siteKind: 'maritime_merchant_hail',
    regionPolityId: 'kingdom_greyharbor_south',
    hazardRating: 'peaceful',
    minOffshoreDistanceM: 310,
    anchorageDepthM: 8.5,
    islandFootprintRadiusM: 22,
    freshWaterSpringAvailable: true,
    nativeFaunaIds: ['harbor_otter'],
    salvageAndResourceIds: ['freshwater_resupply_barrel', 'salted_hardtack_ration_crate', 'uncharted_atoll_map'],
    landingCoveLocalOffset: { x: 0, y: 0.5, z: 4.5 },
    voxelSizeMeters: 0.035,
    bounds: {
      min: { x: -0.525, y: -1.12, z: -0.56 },
      max: { x: 0.525, y: 1.54, z: 0.56 },
    },
    actionId: 'hail_floating_merchant_bazaar',
    tags: ['biome_wonder', 'maritime_merchant_hail', 'octagonal_mast', 'floating_bazaar', 'resupply', 'maritime'],
    buildFn: buildFreeLeagueFloatingBazaar,
  },
  {
    id: 'c2_sea_encounter_black_sail_razor_reef',
    name: '黑帆海盗锯齿暗礁伏击湾',
    nameEn: 'Black-Sail Corsair Razor-Reef Ambush Strait',
    lore: '两座刀锋般黑曜海蚀岩夹峙的凶险暗礁水道，黑帆私掠者在两岩之间架设悬空木索瞭望台、旋转劲弩与诱航伪火盆，专门伏击偏离主航道的满载商船。',
    siteKind: 'pirate_ambush_reef',
    regionPolityId: 'marches_ironthorn',
    hazardRating: 'deadly',
    minOffshoreDistanceM: 360,
    anchorageDepthM: 1.95,
    islandFootprintRadiusM: 30,
    freshWaterSpringAvailable: false,
    nativeFaunaIds: ['black_backed_gull'],
    salvageAndResourceIds: ['corsair_contraband_strongbox', 'black_powder_swivel_parts', 'pirate_cipher_logbook'],
    landingCoveLocalOffset: { x: 0, y: 0.3, z: 4.2 },
    voxelSizeMeters: 0.035,
    bounds: {
      min: { x: -0.49, y: -1.12, z: -0.49 },
      max: { x: 0.49, y: 1.54, z: 0.49 },
    },
    actionId: 'clear_pirate_ambush_reef',
    tags: ['biome_wonder', 'pirate_ambush_reef', 'octagonal_mast', 'razor_reef', 'combat_encounter', 'maritime'],
    buildFn: buildBlackSailRazorReef,
  },
]);

export const ISLAND_AND_ENCOUNTER_ENTRIES = Object.freeze(
  ISLAND_AND_ENCOUNTER_SPECS.map((spec) => {
    const siteCollider = makeAabbCollider(
      `${spec.id}_col_site`,
      spec.id,
      {
        x: spec.bounds.min.x * 0.85,
        y: spec.bounds.min.y,
        z: spec.bounds.min.z * 0.85,
      },
      {
        x: spec.bounds.max.x * 0.85,
        y: spec.bounds.max.y,
        z: spec.bounds.max.z * 0.85,
      },
      0,
      spec.siteKind === 'pelagic_fauna_pod'
    );

    const cove = spec.landingCoveLocalOffset;
    return upgradeMaritimeEntry(Object.freeze({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      category: 'biome_wonder',
      domain: 'maritime',
      baseClass: 'OffshoreIslandAndSeaEncounterBase',
      tags: [...spec.tags],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      allowSubmergedBelowZero: true,
      bounds: spec.bounds,
      colliders: [siteCollider],
      interactionSockets: [
        makeInteractionSocket({
          id: `${spec.id}_sock_anchorage`,
          entityId: spec.id,
          floorId: 0,
          actionId: spec.actionId,
          role: 'anchorage_landing',
          approachPos: { x: cove.x, y: cove.y, z: cove.z + 1.2 },
          contactPos: { x: cove.x, y: cove.y, z: cove.z },
          exitPos: { x: cove.x, y: cove.y, z: cove.z + 1.5 },
          approachRadius: 2.0,
        }),
      ],
      budget: {
        category: 'biome_wonder',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 240,
        declaredPrimitives: 150,
        maxVertices: 18000,
        declaredVertices: 6000,
        maxDrawCalls: 4,
        declaredDrawCalls: 3,
        sharedMaterialKeys: ['mat_c2_sea_matte', 'mat_c2_sea_metal', 'mat_c2_sea_emissive'],
        instanced: false,
        voxelSizeMeters: spec.voxelSizeMeters,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe: makeIconRecipe(spec.id, 'mat_c2_sea_matte', 'mat_c2_sea_metal', {
        azimuthDeg: 44,
        elevationDeg: 34,
        outputSizePx: 128,
        bakeResolutionPx: 512,
      }),
      createInstance: () =>
        new CinderOffshoreSiteArchetype({
          id: spec.id,
          name: spec.name,
          nameEn: spec.nameEn,
          lore: spec.lore,
          tags: [...spec.tags],
          icon: `icon_${spec.id}`,
          regionPolityId: spec.regionPolityId,
          hazardRating: spec.hazardRating,
          siteKind: spec.siteKind,
          minOffshoreDistanceM: spec.minOffshoreDistanceM,
          anchorageDepthM: spec.anchorageDepthM,
          islandFootprintRadiusM: spec.islandFootprintRadiusM,
          freshWaterSpringAvailable: spec.freshWaterSpringAvailable,
          nativeFaunaIds: spec.nativeFaunaIds,
          salvageAndResourceIds: spec.salvageAndResourceIds,
          landingCoveLocalOffset: spec.landingCoveLocalOffset,
        }),
      buildVisual: (ctx = {}) => spec.buildFn(ctx),
    }));
  })
);
