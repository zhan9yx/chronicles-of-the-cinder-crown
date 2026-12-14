/**
 * @file src/content/packs/maritime/islandsAndEncounters.js
 * Section B: Eight Offshore Islands, Sunken Shoal Wrecks & Open-Sea Encounters
 * (`OffshoreIslandAndSeaEncounterBase`, `category: 'biome_wonder'`, `pivot.y === 0`,
 * `allowSubmergedBelowZero: true`, `bounds.min.y < 0`).
 *
 * Covers all 5 canonical `siteKind` types:
 *   - `offshore_island` (4 distinctive geological & climate islands)
 *   - `sea_shoal_wreck` (coral-shoal sunken treasure galleon)
 *   - `pelagic_fauna_pod` (surfacing baleen whale pod with blowhole waterspout)
 *   - `maritime_merchant_hail` (catamaran-lashed free-league floating bazaar)
 *   - `pirate_ambush_reef` (twin razor-stack pirate ambush channel)
 */

import { OffshoreIslandAndSeaEncounterBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  MaritimeVoxelGrid,
  MAT_BUCKET_MATTE,
  MAT_BUCKET_METAL,
  MAT_BUCKET_EMISSIVE,
  buildGreedyMaritimeAssetHandle,
  hashCoords3,
  makeAabbCollider,
  makeIconRecipe,
  makeInteractionSocket,
} from './voxelMesher.js';

export class CinderOffshoreSiteArchetype extends OffshoreIslandAndSeaEncounterBase {
  constructor(config = {}) {
    super(config);
    this.regionPolityId = String(config.regionPolityId || 'kingdom_greyharbor_south');
    this.hazardRating = String(config.hazardRating || 'moderate');
  }
}

function strataColor(vx, vy, vz, colA, colB) {
  return (hashCoords3(vx >> 2, vy >> 1, vz >> 2) & 1) === 0 ? colA : colB;
}

/* ============================================================================
 * 7. Whitegull Shallow-Reef Freshwater Cove (`offshore_island`, `anchorageDepthM: 1.65`, vs = 0.4m)
 * ========================================================================== */
function buildWhitegullFreshwaterCove(ctx = {}) {
  // 34x24x34 @ 0.4m -> X: [-6.8, 6.8], Y: [-2.0, 7.6], Z: [-6.8, 6.8]
  // vy = 0 is y = -2.0m; waterline y = 0 is vy = 5.
  const grid = new MaritimeVoxelGrid(34, 24, 34, 0.4);
  const cx = 16.5;
  const cz = 16.5;

  // 1. Submerged Coral-Sand Reef Shelf & Crescent Cove Landing Beach (vy = 0..6)
  grid.octagonalColumn(cx, cz, 0, 3, 14, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0x5d7a78, 0x4b6664),
    MAT_BUCKET_MATTE
  );
  grid.octagonalColumn(cx, cz, 4, 5, 12, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0xd9cfa8, 0xc7bc93),
    MAT_BUCKET_MATTE
  );
  // Carve sheltered southern (+Z) crescent sandy cove boat-landing notch at waterline vy = 5
  grid.box(13, 5, 22, 20, 6, 29, 0x3b7a8c, MAT_BUCKET_MATTE);
  grid.box(12, 6, 18, 21, 6, 22, 0xe3d9b5, MAT_BUCKET_MATTE);

  // 2. Stepped Limestone Bluff & Turf Meadow on Northern Half (vy = 6..15)
  grid.octagonalColumn(cx, 13.5, 6, 9, 8, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0xc9c3b4, 0xb3ad9e),
    MAT_BUCKET_MATTE
  );
  grid.octagonalColumn(cx, 12.5, 10, 13, 6, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0xc9c3b4, 0x9e9889),
    MAT_BUCKET_MATTE
  );
  grid.octagonalColumn(cx, 12.5, 14, 14, 5, 0x628749, MAT_BUCKET_MATTE);

  // 3. Cascading Luminous Freshwater Spring Pool & Stream down into Cove
  grid.box(15, 14, 13, 18, 14, 16, 0x7dd3fc, MAT_BUCKET_EMISSIVE);
  grid.box(16, 10, 17, 17, 14, 18, 0x7dd3fc, MAT_BUCKET_EMISSIVE);
  grid.box(16, 6, 18, 17, 10, 20, 0x7dd3fc, MAT_BUCKET_EMISSIVE);

  // 4. Wind-Swept Coastal Pine Tree & White Gull Rock Perches
  grid.box(13, 15, 11, 14, 19, 12, 0x5c412d, MAT_BUCKET_MATTE);
  grid.box(11, 19, 9, 16, 21, 14, 0x456b43, MAT_BUCKET_MATTE);
  grid.box(12, 22, 10, 15, 22, 13, 0x537d4f, MAT_BUCKET_MATTE);
  // White gull silhouettes perched on cliff outcrop
  grid.set(20, 11, 15, 0xf1f5f9, MAT_BUCKET_MATTE);
  grid.set(22, 7, 20, 0xf1f5f9, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_island_whitegull_freshwater_cove', grid, ctx, {
    yOffset: -2.0,
  });
}

/* ============================================================================
 * 8. Astral Hex-Basalt Pillar Observatory Atoll (`offshore_island`, `anchorageDepthM: 3.40`, vs = 0.4m)
 * ========================================================================== */
function buildAstralBasaltPillarAtoll(ctx = {}) {
  // 32x29x32 @ 0.4m -> X: [-6.4, 6.4], Y: [-2.8, 8.8], Z: [-6.4, 6.4]
  // vy = 0 is y = -2.8m; waterline y = 0 is vy = 7.
  const grid = new MaritimeVoxelGrid(32, 29, 32, 0.4);

  // 1. Deepwater Basalt Submarine Atoll Platform (vy = 0..6)
  grid.octagonalColumn(15.5, 15.5, 0, 6, 13, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0x3f4452, 0x323642),
    MAT_BUCKET_MATTE
  );

  // 2. Cluster of Stepped Polygonal Basalt Sea-Stack Columns rising to staggered heights
  const pillars = [
    { cx: 15.5, cz: 14.5, r: 5, topVy: 21 },
    { cx: 9.5, cz: 17.5, r: 4, topVy: 15 },
    { cx: 21.5, cz: 17.5, r: 4, topVy: 17 },
    { cx: 12.0, cz: 9.5, r: 3, topVy: 13 },
    { cx: 20.0, cz: 10.5, r: 3, topVy: 14 },
    { cx: 15.5, cz: 22.5, r: 4, topVy: 9 },
  ];
  for (const p of pillars) {
    grid.octagonalColumn(p.cx, p.cz, 6, p.topVy, p.r, (vx, vy, vz) =>
      strataColor(vx, vy, vz, 0x4d5363, 0x3d4250),
      MAT_BUCKET_MATTE
    );
    grid.octagonalColumn(p.cx, p.cz, p.topVy, p.topVy, Math.max(1, p.r - 1), 0x6b7285, MAT_BUCKET_MATTE);
  }

  // Carved Stone Arch Stair-Bridge connecting southern landing stack (vy = 9) up to summit stack
  for (let s = 0; s < 6; s += 1) {
    grid.box(15, 9 + s * 2, 20 - s, 16, 10 + s * 2, 21 - s, 0xd9d6cc, MAT_BUCKET_MATTE);
  }
  // Rainwater spring basin on eastern basalt terrace
  grid.box(21, 17, 17, 22, 17, 18, 0x7dd3fc, MAT_BUCKET_EMISSIVE);

  // 3. Summit Alabaster Plinth, Brass Astrolabe Frame & Starfall Beacon Crystal (vy = 22..28)
  grid.box(13, 22, 12, 18, 22, 17, 0xe5e3dc, MAT_BUCKET_MATTE);
  grid.box(14, 23, 14, 14, 26, 15, 0xc9a34e, MAT_BUCKET_METAL);
  grid.box(17, 23, 14, 17, 26, 15, 0xc9a34e, MAT_BUCKET_METAL);
  grid.box(14, 26, 14, 17, 27, 15, 0xc9a34e, MAT_BUCKET_METAL);
  grid.box(15, 24, 14, 16, 25, 15, 0xbae6fd, MAT_BUCKET_EMISSIVE);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_island_astral_basalt_pillar_atoll', grid, ctx, {
    yOffset: -2.8,
  });
}

/* ============================================================================
 * 9. Southern Spice Caldera Warm-Lagoon Atoll (`offshore_island`, `anchorageDepthM: 2.85`, vs = 0.4m)
 * ========================================================================== */
function buildSpiceCalderaLagoon(ctx = {}) {
  // 36x22x36 @ 0.4m -> X: [-7.2, 7.2], Y: [-2.4, 6.4], Z: [-7.2, 7.2]
  // vy = 0 is y = -2.4m; waterline y = 0 is vy = 6.
  const grid = new MaritimeVoxelGrid(36, 22, 36, 0.4);
  const cx = 17.5;
  const cz = 17.5;

  // 1. Submerged Volcanic Tuff & Coral Atoll Base (vy = 0..6)
  grid.octagonalColumn(cx, cz, 0, 5, 15, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0x544b47, 0x453d3a),
    MAT_BUCKET_MATTE
  );
  grid.octagonalColumn(cx, cz, 6, 7, 14, 0xd9cca7, MAT_BUCKET_MATTE);

  // 2. Horseshoe Volcanic Caldera Rim (vy = 8..16) around a Warm Geothermal Lagoon Bowl
  grid.octagonalColumn(cx, cz, 8, 12, 12, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0x63554d, 0x52463f),
    MAT_BUCKET_MATTE
  );
  grid.octagonalColumn(cx, cz, 13, 15, 10, 0x587a46, MAT_BUCKET_MATTE);

  // Carve inner caldera lagoon & southern (+Z) navigable channel mouth
  grid.octagonalColumn(cx, cz, 7, 17, 7, 0, 0);
  grid.box(14, 6, 20, 21, 17, 34, 0, 0);
  // Fill lagoon floor at waterline vy = 6 with warm turquoise geothermal mineral water
  grid.octagonalColumn(cx, cz, 6, 6, 7, 0x2da8a8, MAT_BUCKET_MATTE);
  grid.box(15, 6, 20, 20, 6, 30, 0x2da8a8, MAT_BUCKET_MATTE);
  // Glowing hydrothermal spring vents inside lagoon + freshwater spring cascade on north wall
  grid.box(17, 6, 16, 18, 6, 17, 0x67e8f9, MAT_BUCKET_EMISSIVE);
  grid.box(17, 7, 10, 18, 14, 10, 0x7dd3fc, MAT_BUCKET_EMISSIVE);

  // 3. Tropical Spice Palms & Timber Mooring Stage inside Sheltered Lagoon
  for (const [tx, tz] of [[8, 14], [26, 14], [17, 7]]) {
    grid.box(tx, 15, tz, tx + 1, 19, tz + 1, 0x6e4e35, MAT_BUCKET_MATTE);
    grid.box(tx - 2, 19, tz - 2, tx + 3, 20, tz + 3, 0x4d7c3f, MAT_BUCKET_MATTE);
    grid.set(tx, 21, tz, 0x6b9449, MAT_BUCKET_MATTE);
  }
  // Lagoon timber landing jetty
  grid.box(11, 7, 17, 13, 7, 21, 0x78553a, MAT_BUCKET_MATTE);
  grid.set(11, 8, 21, 0xbd9348, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_island_spice_caldera_lagoon', grid, ctx, {
    yOffset: -2.4,
  });
}

/* ============================================================================
 * 10. Northern Frost Drift-Ice & Seal Skerries (`offshore_island`, `anchorageDepthM: 2.10`, vs = 0.4m)
 * ========================================================================== */
function buildFrostDriftIceSealSkerries(ctx = {}) {
  // 34x20x34 @ 0.4m -> X: [-6.8, 6.8], Y: [-2.0, 6.0], Z: [-6.8, 6.8]
  // vy = 0 is y = -2.0m; waterline y = 0 is vy = 5.
  const grid = new MaritimeVoxelGrid(34, 20, 34, 0.4);

  // 1. Submerged Frost-Granite Skerry Shelf connecting main islet & drift-ice floes (vy = 0..4)
  grid.octagonalColumn(16.5, 16.5, 0, 4, 14, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0x474e59, 0x393f47),
    MAT_BUCKET_MATTE
  );

  // 2. Jagged Granite Gravel Main Islet & Snow Cap (vy = 5..13)
  grid.octagonalColumn(15.5, 15.0, 5, 9, 8, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0x68707d, 0x545b66),
    MAT_BUCKET_MATTE
  );
  grid.octagonalColumn(14.5, 14.0, 10, 12, 5, 0xdbe4ee, MAT_BUCKET_MATTE);
  // Pure snowmelt freshwater basin
  grid.box(14, 12, 14, 16, 12, 16, 0x93c5fd, MAT_BUCKET_EMISSIVE);

  // 3. Stepped Tabular Blue-White Drift-Ice Floes (`stepped_drift_ice_floes`) locked against reef
  grid.octagonalColumn(24.0, 21.0, 4, 7, 5, 0xcfe2f3, MAT_BUCKET_MATTE);
  grid.octagonalColumn(24.0, 21.0, 8, 8, 4, 0xf1f5f9, MAT_BUCKET_MATTE);
  grid.octagonalColumn(8.5, 22.5, 4, 6, 4, 0xbfd7ed, MAT_BUCKET_MATTE);
  grid.octagonalColumn(8.5, 22.5, 7, 7, 3, 0xf1f5f9, MAT_BUCKET_MATTE);

  // 4. Driftwood & Stone Navigation Cairn with Storm Lantern + Resting Seal Silhouettes on Ledge
  grid.box(14, 13, 12, 16, 15, 13, 0x5c6470, MAT_BUCKET_MATTE);
  grid.box(15, 16, 12, 15, 18, 12, 0x523e2e, MAT_BUCKET_MATTE);
  grid.set(15, 18, 13, 0x8c96a3, MAT_BUCKET_METAL);
  grid.set(15, 17, 13, 0xffae42, MAT_BUCKET_EMISSIVE);

  // Plain grey-brown harbor seals resting on low gravel shelf
  grid.box(19, 6, 20, 20, 6, 22, 0x6e6a64, MAT_BUCKET_MATTE);
  grid.box(11, 6, 19, 12, 6, 21, 0x78736c, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_island_frost_drift_ice_seal_skerries', grid, ctx, {
    yOffset: -2.0,
  });
}

/* ============================================================================
 * 11. Sunken Treasure Galleon Coral Shoal (`sea_shoal_wreck`, `anchorageDepthM: 1.20`, vs = 0.25m)
 * ========================================================================== */
function buildSunkenTreasureGalleonShoal(ctx = {}) {
  // 36x28x44 @ 0.25m -> X: [-4.5, 4.5], Y: [-2.0, 5.0], Z: [-5.5, 5.5]
  // vy = 0 is y = -2.0m; waterline y = 0 is vy = 8.
  const grid = new MaritimeVoxelGrid(36, 28, 44, 0.25);

  // 1. Shallow Razor-Coral Sandbar Shoal (vy = 0..8)
  grid.octagonalColumn(17.5, 21.5, 0, 6, 15, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0x8a7f68, 0x6e6552),
    MAT_BUCKET_MATTE
  );
  grid.octagonalColumn(17.5, 21.5, 7, 8, 11, 0xb8ab8a, MAT_BUCKET_MATTE);

  // Coral reef outcrops (muted sienna-coral & verdigris sea-fan clusters)
  for (const [rx, rz, col] of [[8, 16, 0x9e6252], [27, 25, 0x527a6e], [10, 29, 0x8c6d46], [25, 14, 0x9e6252]]) {
    grid.box(rx, 6, rz, rx + 2, 10, rz + 2, col, MAT_BUCKET_MATTE);
  }

  // 2. Breached & Listing Sunken Galleon Stern & Ribbed Bow Sections wedged onto the shoal
  // Aft hull section (vz = 7..22, listing slightly to port)
  for (let vz = 7; vz <= 22; vz += 1) {
    const hw = 6 - Math.floor(Math.abs(vz - 15) * 0.2);
    grid.box(17 - hw, 4, vz, 18 + hw, 9, vz, 0x4a3525, MAT_BUCKET_MATTE);
    if ((vz & 1) === 0) {
      // Exposed weathered oak hull ribs rising above waterline
      grid.box(17 - hw, 9, vz, 17 - hw + 1, 14, vz, 0x5e4430, MAT_BUCKET_MATTE);
      grid.box(18 + hw - 1, 9, vz, 18 + hw, 12, vz, 0x5e4430, MAT_BUCKET_MATTE);
    }
  }
  // Canted stern cabin & broken gilded transom rail
  grid.box(12, 9, 7, 23, 16, 13, 0x543c2a, MAT_BUCKET_MATTE);
  grid.box(13, 16, 7, 22, 17, 8, 0xb59148, MAT_BUCKET_METAL);

  // Forward broken bow prow section (vz = 26..37)
  for (let vz = 26; vz <= 37; vz += 1) {
    const hw = Math.max(1, Math.round((38 - vz) * 0.48));
    grid.box(17 - hw, 5, vz, 18 + hw, 11 + Math.floor((vz - 26) * 0.3), vz, 0x4a3525, MAT_BUCKET_MATTE);
  }

  // 3. Snapped Stepped Octagonal Mainmast (`octagonal_mast`) & Tattered Spar
  grid.octagonalColumn(17.5, 18, 8, 25, 1, 0x3d2b1e, MAT_BUCKET_MATTE);
  grid.box(12, 21, 18, 24, 21, 19, 0x4a3525, MAT_BUCKET_MATTE);
  grid.box(13, 18, 19, 19, 20, 19, 0x9c9585, MAT_BUCKET_MATTE);

  // 4. Spilled Ironbound Treasure Chest & Gleaming Gold Hoard in the Breached Midships Gap
  grid.box(16, 9, 23, 19, 11, 25, 0x3d2b1e, MAT_BUCKET_MATTE);
  grid.box(16, 11, 23, 19, 11, 25, 0xd4a94e, MAT_BUCKET_METAL);
  grid.box(15, 9, 22, 20, 9, 24, 0xfbbf24, MAT_BUCKET_EMISSIVE);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_wreck_sunken_treasure_galleon_shoal', grid, ctx, {
    yOffset: -2.0,
  });
}

/* ============================================================================
 * 12. Pelagic Baleen Whale Spout Pod (`pelagic_fauna_pod`, `anchorageDepthM: 14.0`, vs = 0.3m)
 * ========================================================================== */
function buildHumpbackWhaleSpoutPod(ctx = {}) {
  // 34x26x48 @ 0.3m -> X: [-5.1, 5.1], Y: [-2.7, 5.1], Z: [-7.2, 7.2]
  // vy = 0 is y = -2.7m; waterline y = 0 is vy = 9.
  const grid = new MaritimeVoxelGrid(34, 26, 48, 0.3);

  // 1. Submerged Pelagic Swell Water-Column Base tying adult whale & calf together at vy = 0..3
  grid.box(6, 0, 8, 28, 3, 39, 0x244c63, MAT_BUCKET_MATTE);

  // 2. Adult Surfacing Baleen Whale (`近海须鲸`, cx = 14, vz = 7..41, vy = 3..13)
  for (let vz = 7; vz <= 41; vz += 1) {
    const t = (vz - 7) / 34; // 0 tail stock -> 1 rostrum snout
    const profile = t < 0.35 ? (t / 0.35) : (t <= 0.72 ? 1.0 : Math.max(0.25, (1 - t) / 0.28));
    const hw = Math.max(1, Math.round(5 * profile));
    const topVy = Math.round(8 + 5 * Math.sin(Math.min(1, t * 1.15) * Math.PI));
    const botVy = Math.max(2, Math.round(5 - 3 * profile));

    for (let vy = botVy; vy <= topVy; vy += 1) {
      const isBelly = vy <= botVy + 2 && t > 0.35;
      const col = isBelly ? 0xcbd5e1 : 0x36414f;
      grid.box(14 - hw, vy, vz, 14 + hw, vy, vz, col, MAT_BUCKET_MATTE);
    }
  }
  // Adult whale raised horizontal tail flukes (vz = 4..8, vy = 10..13) & broad stepped pectoral fins
  grid.box(8, 9, 5, 20, 11, 8, 0x36414f, MAT_BUCKET_MATTE);
  grid.box(6, 11, 4, 11, 12, 6, 0x475569, MAT_BUCKET_MATTE);
  grid.box(17, 11, 4, 22, 12, 6, 0x475569, MAT_BUCKET_MATTE);
  // Swept pectoral flippers
  grid.box(4, 4, 24, 9, 6, 28, 0x475569, MAT_BUCKET_MATTE);
  grid.box(19, 4, 24, 23, 6, 28, 0x475569, MAT_BUCKET_MATTE);

  // 3. Accompanying Whale Calf on Starboard Flank (cx = 25, vz = 16..34, vy = 3..10)
  for (let vz = 16; vz <= 34; vz += 1) {
    const t = (vz - 16) / 18;
    const hw = Math.max(1, Math.round(2.6 * Math.sin(Math.max(0.15, t) * Math.PI)));
    grid.box(25 - hw, 3, vz, 25 + hw, 10, vz, 0x435061, MAT_BUCKET_MATTE);
  }
  grid.box(22, 8, 14, 28, 9, 16, 0x435061, MAT_BUCKET_MATTE);

  // 4. Tall Stepped Blowhole Waterspout Plume (`stepped_waterspout_plume`, vy = 13..25 at vz = 31)
  grid.box(13, 13, 30, 15, 18, 32, 0xe2e8f0, MAT_BUCKET_MATTE);
  grid.box(12, 19, 29, 16, 22, 33, 0xf1f5f9, MAT_BUCKET_MATTE);
  grid.box(11, 23, 28, 17, 25, 34, 0xe0f2fe, MAT_BUCKET_EMISSIVE);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_encounter_humpback_whale_spout_pod', grid, ctx, {
    yOffset: -2.7,
  });
}

/* ============================================================================
 * 13. Free Maritime League Floating Bazaar (`maritime_merchant_hail`, `anchorageDepthM: 8.5`, vs = 0.25m)
 * ========================================================================== */
function buildFreeLeagueFloatingBazaar(ctx = {}) {
  // 40x32x44 @ 0.25m -> X: [-5.0, 5.0], Y: [-1.5, 6.5], Z: [-5.5, 5.5]
  // vy = 0 is y = -1.5m; waterline y = 0 is vy = 6.
  const grid = new MaritimeVoxelGrid(40, 32, 44, 0.25);

  // Submerged stabilizer cross-keel beams at vy = 0..1 tying both trading pontoons into one catamaran raft
  grid.box(8, 0, 12, 31, 1, 14, 0x3d2a1c, MAT_BUCKET_MATTE);
  grid.box(8, 0, 29, 31, 1, 31, 0x3d2a1c, MAT_BUCKET_MATTE);

  // 1. Twin Broad-Beamed Teak Trading Barges (Port cx = 10.5, Starboard cx = 28.5)
  for (const bcx of [10.5, 28.5]) {
    grid.stampTaperedHull({
      cx: bcx,
      zStern: 5,
      zBow: 38,
      keelVy: 0,
      deckVy: 8,
      bulwarkVy: 10,
      maxHalfBeamVox: 5,
      hullColorFn: (vx, vy, vz) =>
        strataColor(vx, vy, vz, 0x6b4c35, 0x573d2a),
      deckColorFn: (_vx, _vy, vz) => (((vz >> 1) & 1) === 0 ? 0x8f6e4d : 0x7a5c3f),
      trimHex: 0x446673,
      keelHex: 0x332317,
    });
  }

  // 2. Heavy Oak Catamaran Bazaar Deck Platform bridging both hulls (vx = 11..28, vz = 11..32, vy = 8..9)
  grid.box(11, 8, 11, 28, 9, 32, (_vx, _vy, vz) =>
    (((vz >> 1) & 1) === 0 ? 0x8c6b4a : 0x785a3d),
    MAT_BUCKET_MATTE
  );

  // 3. Market Canopy Posts, Striped Saffron-Ochre & Sea-Teal Canvas Awnings (vy = 10..18)
  for (const [px, pz] of [[12, 13], [27, 13], [12, 30], [27, 30]]) {
    grid.box(px, 10, pz, px, 16, pz, 0x4f3826, MAT_BUCKET_MATTE);
  }
  for (let step = 0; step < 3; step += 1) {
    const col = step === 1 ? 0x446673 : 0xc2934c;
    grid.box(11 + step * 2, 16 + step, 12 + step, 28 - step * 2, 16 + step, 31 - step, col, MAT_BUCKET_MATTE);
  }

  // 4. Barter Counters, Freshwater Casks, Spice Crates & Warm Hanging Lanterns
  grid.box(14, 10, 16, 18, 11, 24, 0x63452e, MAT_BUCKET_MATTE);
  grid.box(22, 10, 18, 25, 12, 21, 0x75553c, MAT_BUCKET_MATTE);
  grid.box(22, 11, 18, 25, 11, 21, 0xbd9348, MAT_BUCKET_METAL);
  grid.set(12, 15, 31, 0xffcc73, MAT_BUCKET_EMISSIVE);
  grid.set(27, 15, 31, 0xffcc73, MAT_BUCKET_EMISSIVE);

  // 5. Central Signal `octagonal_mast` & Free League Trade Pennant (vy = 9..30)
  grid.octagonalColumn(19.5, 22, 9, 30, 1, 0x4f3826, MAT_BUCKET_MATTE);
  grid.box(19, 27, 16, 20, 29, 22, 0xbd9348, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_encounter_free_league_floating_bazaar', grid, ctx, {
    yOffset: -1.5,
  });
}

/* ============================================================================
 * 14. Black-Sail Pirate Razor-Reef Ambush (`pirate_ambush_reef`, `anchorageDepthM: 1.95`, vs = 0.3m)
 * ========================================================================== */
function buildBlackSailRazorReef(ctx = {}) {
  // 36x32x36 @ 0.3m -> X: [-5.4, 5.4], Y: [-2.4, 7.2], Z: [-5.4, 5.4]
  // vy = 0 is y = -2.4m; waterline y = 0 is vy = 8.
  const grid = new MaritimeVoxelGrid(36, 32, 36, 0.3);

  // 1. Submerged Jagged Obsidian Reef Shelf spanning across ambush channel (vy = 0..5)
  grid.box(4, 0, 8, 31, 5, 27, (vx, vy, vz) =>
    strataColor(vx, vy, vz, 0x33363f, 0x262930),
    MAT_BUCKET_MATTE
  );

  // 2. Twin Razor-Tooth Sea Stacks flanking the Ambush Channel (West cx = 9.5, East cx = 26.5)
  for (let vy = 5; vy <= 23; vy += 1) {
    const rW = Math.max(2, Math.round(7 - (vy - 5) * 0.25));
    grid.octagonalColumn(9.5, 17.5, vy, vy, rW, 0x3f434f, MAT_BUCKET_MATTE);
    if (vy <= 20) {
      const rE = Math.max(2, Math.round(6 - (vy - 5) * 0.22));
      grid.octagonalColumn(26.5, 17.5, vy, vy, rE, 0x3f434f, MAT_BUCKET_MATTE);
    }
  }
  // Submerged razor rock teeth near waterline at channel edges
  grid.box(15, 5, 12, 16, 9, 14, 0x2b2e36, MAT_BUCKET_MATTE);
  grid.box(20, 5, 22, 21, 9, 24, 0x2b2e36, MAT_BUCKET_MATTE);

  // 3. Lashed Timber Lookout Span Bridge & Pirate Swivel-Ballista Nest (vy = 16..18)
  grid.box(10, 16, 16, 26, 17, 19, 0x4d3828, MAT_BUCKET_MATTE);
  grid.box(16, 18, 15, 20, 19, 20, 0x5e4430, MAT_BUCKET_MATTE);
  // Brass-and-iron swivel ballista & decoy ember beacon brazier
  grid.box(17, 20, 19, 19, 20, 21, 0x474c57, MAT_BUCKET_METAL);
  grid.box(25, 21, 17, 27, 22, 18, 0x3b3f47, MAT_BUCKET_METAL);
  grid.box(25, 23, 17, 27, 23, 18, 0xf25c22, MAT_BUCKET_EMISSIVE);

  // 4. Pirate Signal `octagonal_mast` Spar & Tattered Charcoal-Black Pennant atop West Stack
  grid.octagonalColumn(9.5, 17.5, 23, 30, 0, 0x4d3828, MAT_BUCKET_MATTE);
  grid.box(9, 26, 12, 10, 29, 17, 0x22252b, MAT_BUCKET_MATTE);
  grid.set(9, 28, 15, 0xd4d4d8, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_encounter_black_sail_razor_reef', grid, ctx, {
    yOffset: -2.4,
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
    voxelSizeMeters: 0.4,
    bounds: {
      min: { x: -6.8, y: -2.0, z: -6.8 },
      max: { x: 6.8, y: 7.6, z: 6.8 },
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
    voxelSizeMeters: 0.4,
    bounds: {
      min: { x: -6.4, y: -2.8, z: -6.4 },
      max: { x: 6.4, y: 8.8, z: 6.4 },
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
    voxelSizeMeters: 0.4,
    bounds: {
      min: { x: -7.2, y: -2.4, z: -7.2 },
      max: { x: 7.2, y: 6.4, z: 7.2 },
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
    voxelSizeMeters: 0.4,
    bounds: {
      min: { x: -6.8, y: -2.0, z: -6.8 },
      max: { x: 6.8, y: 6.0, z: 6.8 },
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
    voxelSizeMeters: 0.25,
    bounds: {
      min: { x: -4.5, y: -2.0, z: -5.5 },
      max: { x: 4.5, y: 5.0, z: 5.5 },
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
    voxelSizeMeters: 0.3,
    bounds: {
      min: { x: -5.1, y: -2.7, z: -7.2 },
      max: { x: 5.1, y: 5.1, z: 7.2 },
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
    voxelSizeMeters: 0.25,
    bounds: {
      min: { x: -5.0, y: -1.5, z: -5.5 },
      max: { x: 5.0, y: 6.5, z: 5.5 },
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
    voxelSizeMeters: 0.3,
    bounds: {
      min: { x: -5.4, y: -2.4, z: -5.4 },
      max: { x: 5.4, y: 7.2, z: 5.4 },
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
    return Object.freeze({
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
        declaredPrimitives: 180,
        maxVertices: 18000,
        declaredVertices: 12000,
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
    });
  })
);
