/**
 * @file src/content/packs/maritime/vessels.js
 * Section A: Six Multicultural Seafaring Micro-Voxel Vessels
 * (`SeafaringVesselArchetypeBase`, `category: 'vessel'`, `pivot: { x: 0, y: 0, z: 0 }`,
 * `allowSubmergedBelowZero: true`, `bounds.min.y === -draftDepthM`).
 *
 * Covers all 4 propulsion rigs (`oar_skiff`, `single_mast_lateen`, `twin_mast_square_brig`,
 * `paddlewheel_steam_craft`) and exports complete `helm`, `sail_trim`, `crew_deck`, and
 * `pet_station` interaction sockets and deck anchors.
 */

import { SeafaringVesselArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  MaritimeVoxelGrid,
  MAT_BUCKET_MATTE,
  MAT_BUCKET_METAL,
  MAT_BUCKET_EMISSIVE,
  buildGreedyMaritimeAssetHandle,
  makeAabbCollider,
  makeIconRecipe,
  makeInteractionSocket,
  plankCourseColor,
} from './voxelMesher.js';

export class CinderMaritimeVesselArchetype extends SeafaringVesselArchetypeBase {
  constructor(config = {}) {
    super(config);
    this.polityId = String(config.polityId || 'kingdom_greyharbor_south');
    this.hullClassTag = String(config.hullClassTag || 'coastal_craft');
  }
}

function makeStandardVesselStations(hullLengthM, beamWidthM, deckY = 0.85, sternDeckY = 1.05, prowY = 1.0) {
  const halfL = hullLengthM * 0.5;
  const halfB = beamWidthM * 0.5;
  return [
    {
      stationId: 'helm_stern',
      role: 'helm',
      labelZh: '船尾掌舵操舟位',
      localOffset: { x: 0, y: sternDeckY, z: Math.round(-halfL * 0.68 * 100) / 100 },
    },
    {
      stationId: 'mast_sail_trim',
      role: 'sail_trim',
      labelZh: '主桅缭绳操帆位',
      localOffset: { x: 0, y: deckY, z: Math.round(halfL * 0.06 * 100) / 100 },
    },
    {
      stationId: 'port_crew_deck',
      role: 'crew_deck',
      labelZh: '左舷甲板观海位',
      localOffset: {
        x: Math.round(-halfB * 0.54 * 100) / 100,
        y: deckY,
        z: Math.round(halfL * 0.22 * 100) / 100,
      },
    },
    {
      stationId: 'starboard_crew_deck',
      role: 'crew_deck',
      labelZh: '右舷甲板警戒位',
      localOffset: {
        x: Math.round(halfB * 0.54 * 100) / 100,
        y: deckY,
        z: Math.round(-halfL * 0.16 * 100) / 100,
      },
    },
    {
      stationId: 'prow_pet_perch',
      role: 'pet_station',
      labelZh: '船首宠物迎风站位',
      localOffset: { x: 0, y: prowY, z: Math.round(halfL * 0.74 * 100) / 100 },
    },
  ];
}

function makeSocketsFromStations(assetId, stations) {
  return stations.map((st) => {
    const pos = st.localOffset;
    return makeInteractionSocket({
      id: `${assetId}_sock_${st.stationId}`,
      entityId: assetId,
      floorId: 0,
      actionId: st.role,
      role: st.role,
      approachPos: { x: pos.x * 0.85, y: pos.y, z: pos.z - 0.35 },
      contactPos: { x: pos.x, y: pos.y, z: pos.z },
      exitPos: { x: pos.x * 0.8, y: pos.y, z: pos.z - 0.45 },
      approachRadius: 1.2,
    });
  });
}

/**
 * Stamps a stepped square sail hanging from a horizontal yardarm at mastVz.
 */
function stampSteppedSquareSail(grid, cx, yardVy, bottomVy, mastVz, halfWidthVox, sailMainHex, sailStripeHex, yardHex) {
  const x0 = Math.round(cx - halfWidthVox);
  const x1 = Math.round(cx + halfWidthVox);
  // Horizontal timber yardarm attached directly to mastVz + 1
  grid.box(x0 - 1, yardVy, mastVz, x1 + 1, yardVy, mastVz + 1, yardHex, MAT_BUCKET_MATTE);

  const height = Math.max(2, yardVy - 1 - bottomVy);
  for (let vy = bottomVy; vy <= yardVy - 1; vy += 1) {
    const t = (vy - bottomVy) / height;
    // Billowing belly curves forward (+Z) by 1-2 voxels in mid-sail while connecting to yardarm at top
    const bellyZ = mastVz + 1 + (t > 0.18 && t < 0.82 ? 1 : 0);
    const col = ((vy >> 1) & 1) === 0 ? sailMainHex : sailStripeHex;
    grid.box(x0, vy, mastVz + 1, x1, vy, bellyZ, col, MAT_BUCKET_MATTE);
  }
}

/**
 * Stamps a raked stepped triangular lateen sail along the YZ plane attached to an octagonal mast.
 */
function stampSteppedLateenSail(grid, cx, mastVz, baseVy, peakVy, zAft, zFore, sailMainHex, sailTrimHex, yardHex) {
  const midX = Math.round(cx);
  const spanZ = Math.max(4, zFore - zAft);
  for (let vz = zAft; vz <= zFore; vz += 1) {
    const t = (vz - zAft) / spanZ; // 0 aft low corner -> 1 fore high peak
    const yardVy = Math.round(baseVy + 3 + t * (peakVy - baseVy - 3));
    const footVy = Math.round(baseVy + t * 2);
    // Diagonal lateen yardarm
    grid.box(midX, yardVy, vz, midX, Math.min(grid.sy - 2, yardVy + 1), vz, yardHex, MAT_BUCKET_MATTE);
    if (yardVy - 1 >= footVy) {
      for (let vy = footVy; vy <= yardVy - 1; vy += 1) {
        const bellyX = (vy > footVy + 1 && vy < yardVy - 1) ? midX + 1 : midX;
        const isBorder = vy === footVy || vz <= zAft + 1 || vz >= zFore - 1;
        const col = isBorder ? sailTrimHex : sailMainHex;
        grid.box(midX, vy, vz, bellyX, vy, vz, col, MAT_BUCKET_MATTE);
      }
    }
  }
  // Tie yardarm solidly into mast column
  const tieVy = Math.round(baseVy + 3 + ((mastVz - zAft) / spanZ) * (peakVy - baseVy - 3));
  grid.box(midX - 1, tieVy - 1, mastVz - 1, midX + 1, tieVy + 1, mastVz + 1, yardHex, MAT_BUCKET_MATTE);
}

/* ============================================================================
 * 1. River Twin-Oar Shallow Skiff (`oar_skiff`, `draftDepthM: 0.45`, vs = 0.15m)
 * ========================================================================== */
function buildRiverTwinOarSkiff(ctx = {}) {
  // 24x16x38 @ 0.15m -> X: [-1.8, 1.8], Y: [-0.45, 1.95], Z: [-2.85, 2.85]
  // vy = 0 is y = -0.45m; waterline y = 0 is vy = 3.
  const grid = new MaritimeVoxelGrid(24, 16, 38, 0.15);
  const cx = 11.5;

  grid.stampTaperedHull({
    cx,
    zStern: 3,
    zBow: 34,
    keelVy: 0,
    deckVy: 3,
    bulwarkVy: 6,
    maxHalfBeamVox: 5,
    hullColorFn: (vx, vy, vz) => plankCourseColor(vx, vy, vz, 0x73543b, 0x5e432e),
    deckColorFn: (_vx, _vy, vz) => (((vz >> 1) & 1) === 0 ? 0x8c6b4a : 0x785a3d),
    trimHex: 0x473222,
    keelHex: 0x3b291c,
  });

  // Midships & aft rowing thwart benches (vy = 5)
  grid.box(8, 4, 11, 15, 5, 13, 0x856445, MAT_BUCKET_MATTE);
  grid.box(7, 4, 19, 16, 5, 21, 0x856445, MAT_BUCKET_MATTE);

  // Stern tiller rudder & brass pintles
  grid.box(11, 1, 1, 12, 6, 3, 0x473222, MAT_BUCKET_MATTE);
  grid.box(11, 7, 3, 12, 7, 7, 0x6e4e34, MAT_BUCKET_MATTE);
  grid.set(11, 4, 2, 0xb88b3b, MAT_BUCKET_METAL);

  // Twin brass oarlocks & stepped diagonal timber oars dipping outward to port & starboard
  grid.box(6, 7, 19, 6, 7, 20, 0xb88b3b, MAT_BUCKET_METAL);
  grid.box(17, 7, 19, 17, 7, 20, 0xb88b3b, MAT_BUCKET_METAL);
  for (let step = 0; step <= 6; step += 1) {
    const oy = Math.max(2, 7 - Math.floor(step * 0.8));
    // Port oar (-X) and Starboard oar (+X)
    grid.box(Math.max(0, 6 - step), oy, 19, Math.max(0, 7 - step), oy, 20, 0x94714f, MAT_BUCKET_MATTE);
    grid.box(Math.min(23, 16 + step), oy, 19, Math.min(23, 17 + step), oy, 20, 0x94714f, MAT_BUCKET_MATTE);
  }
  // Broad oar blades at outer tips
  grid.box(0, 2, 18, 1, 3, 21, 0x7d5d3f, MAT_BUCKET_MATTE);
  grid.box(22, 2, 18, 23, 3, 21, 0x7d5d3f, MAT_BUCKET_MATTE);

  // Woven bow pet cushion (`pet_station`) & prow brass lantern post
  grid.box(10, 4, 27, 13, 4, 30, 0x8f6b43, MAT_BUCKET_MATTE);
  grid.box(11, 6, 33, 12, 12, 33, 0x473222, MAT_BUCKET_MATTE);
  grid.box(11, 12, 33, 12, 12, 35, 0xb88b3b, MAT_BUCKET_METAL);
  grid.box(11, 10, 35, 12, 11, 35, 0xffc966, MAT_BUCKET_EMISSIVE);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_vessel_river_twin_oar_skiff', grid, ctx, {
    yOffset: -0.45,
  });
}

/* ============================================================================
 * 2. Greyharbor Swallow-Class Lateen Caravel (`single_mast_lateen`, `draftDepthM: 1.35`, vs = 0.225m)
 * ========================================================================== */
function buildGreyharborLateenCaravel(ctx = {}) {
  // 20x46x58 @ 0.225m -> X: [-2.25, 2.25], Y: [-1.35, 9.0], Z: [-6.525, 6.525]
  // vy = 0 is y = -1.35m; waterline y = 0 is vy = 6.
  const grid = new MaritimeVoxelGrid(20, 46, 58, 0.225);
  const cx = 9.5;

  grid.stampTaperedHull({
    cx,
    zStern: 4,
    zBow: 51,
    keelVy: 0,
    deckVy: 9,
    bulwarkVy: 12,
    maxHalfBeamVox: 7,
    hullColorFn: (vx, vy, vz) =>
      vy === 8 ? 0x446673 : plankCourseColor(vx, vy, vz, 0x6b4c35, 0x573d2a),
    deckColorFn: (_vx, _vy, vz) => (((vz >> 1) & 1) === 0 ? 0x8f6e4d : 0x7a5c3f),
    trimHex: 0x3d2a1c,
    keelHex: 0x332317,
    sternCabinTopVy: 15,
  });

  // Stern cabin glowing windows & quarterdeck brass helm stand
  grid.box(7, 12, 4, 12, 13, 4, 0xffcc73, MAT_BUCKET_EMISSIVE);
  grid.box(9, 16, 11, 10, 18, 11, 0xbd9348, MAT_BUCKET_METAL);
  grid.box(6, 16, 5, 13, 17, 5, 0xbd9348, MAT_BUCKET_METAL);

  // Stepped Octagonal Mainmast (`octagonal_mast`, vy = 9..39)
  grid.octagonalColumn(cx, 28, 9, 38, 1, 0x4f3826, MAT_BUCKET_MATTE);
  grid.box(9, 24, 27, 10, 24, 29, 0xbd9348, MAT_BUCKET_METAL);

  // Sweeping Triangular Lateen Sail ( cream canvas with muted greyharbor slate-teal border )
  stampSteppedLateenSail(grid, cx, 28, 15, 42, 13, 45, 0xe3dac6, 0x496975, 0x5c412c);

  // Stepped Bowsprit & Prow Pet Lookout Platform
  for (let s = 0; s < 6; s += 1) {
    grid.box(9, 12 + Math.floor(s * 0.5), 50 + s, 10, 12 + Math.floor(s * 0.5), 51 + s, 0x4f3826, MAT_BUCKET_MATTE);
  }
  grid.box(8, 10, 44, 11, 10, 47, 0x496975, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_vessel_greyharbor_lateen_caravel', grid, ctx, {
    yOffset: -1.35,
  });
}

/* ============================================================================
 * 3. Morningstar Royal Twin-Mast Square Brig (`twin_mast_square_brig`, `draftDepthM: 2.55`, vs = 0.255m)
 * ========================================================================== */
function buildMorningstarRoyalSquareBrig(ctx = {}) {
  // 28x58x82 @ 0.255m -> X: [-3.57, 3.57], Y: [-2.55, 12.24], Z: [-10.455, 10.455]
  // vy = 0 is y = -2.55m; waterline y = 0 is vy = 10.
  const grid = new MaritimeVoxelGrid(28, 58, 82, 0.255);
  const cx = 13.5;

  grid.stampTaperedHull({
    cx,
    zStern: 5,
    zBow: 72,
    keelVy: 0,
    deckVy: 14,
    bulwarkVy: 18,
    maxHalfBeamVox: 10,
    hullColorFn: (vx, vy, vz) => {
      if (vy === 13 || vy === 16) return 0x3a5573;
      if (vy === 17) return 0xb59148;
      return plankCourseColor(vx, vy, vz, 0x634732, 0x4f3827);
    },
    deckColorFn: (_vx, _vy, vz) => (((vz >> 1) & 1) === 0 ? 0x8c6d4e : 0x785c40),
    trimHex: 0x3d2b1d,
    keelHex: 0x2e2016,
    sternCabinTopVy: 22,
  });

  // Royal Stern Gallery Mullioned Lanterns & Gilded Crest
  for (const lx of [10, 13, 16]) {
    grid.box(lx, 18, 5, lx + 1, 20, 5, 0xffc66e, MAT_BUCKET_EMISSIVE);
    grid.box(lx, 21, 4, lx + 1, 21, 5, 0xb59148, MAT_BUCKET_METAL);
  }
  grid.box(13, 23, 14, 14, 25, 14, 0xb59148, MAT_BUCKET_METAL);

  // Twin Stepped Octagonal Masts (`octagonal_mast`: Mainmast at vz = 32, Foremast at vz = 53)
  grid.octagonalColumn(cx, 32, 14, 54, 1, 0x4a3423, MAT_BUCKET_MATTE);
  grid.octagonalColumn(cx, 32, 36, 37, 2, 0x3d2b1d, MAT_BUCKET_MATTE);
  grid.octagonalColumn(cx, 53, 14, 49, 1, 0x4a3423, MAT_BUCKET_MATTE);
  grid.octagonalColumn(cx, 53, 33, 34, 2, 0x3d2b1d, MAT_BUCKET_MATTE);

  // Mainmast lower & upper square sails + Royal Crown gold band
  stampSteppedSquareSail(grid, cx, 34, 21, 32, 9, 0xe8e0cf, 0xd9cfb8, 0x4a3423);
  grid.box(12, 26, 33, 15, 29, 34, 0xc29948, MAT_BUCKET_METAL);
  stampSteppedSquareSail(grid, cx, 50, 39, 32, 7, 0xe8e0cf, 0x3a5573, 0x4a3423);

  // Foremast lower & upper square sails
  stampSteppedSquareSail(grid, cx, 31, 20, 53, 8, 0xe8e0cf, 0xd9cfb8, 0x4a3423);
  stampSteppedSquareSail(grid, cx, 46, 35, 53, 6, 0xe8e0cf, 0x3a5573, 0x4a3423);

  // Royal Pennant atop Mainmast
  grid.box(13, 54, 27, 14, 56, 32, 0x3a5573, MAT_BUCKET_MATTE);
  grid.set(13, 55, 30, 0xc29948, MAT_BUCKET_METAL);

  // Stepped Bowsprit & Gilded Sunburst Figurehead + Prow Pet Perch
  for (let s = 0; s < 8; s += 1) {
    const by = 18 + Math.floor(s * 0.5);
    grid.box(13, by, 71 + s, 14, by, 72 + s, 0x4a3423, MAT_BUCKET_MATTE);
  }
  grid.box(12, 16, 71, 15, 18, 73, 0xc29948, MAT_BUCKET_METAL);
  grid.box(12, 15, 64, 15, 15, 67, 0x3a5573, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_vessel_morningstar_royal_square_brig', grid, ctx, {
    yOffset: -2.55,
  });
}

/* ============================================================================
 * 4. Copperanvil Stepped-Paddlewheel Steam Ironclad (`paddlewheel_steam_craft`, `draftDepthM: 1.85`, vs = 0.185m)
 * ========================================================================== */
function buildCopperanvilPaddlewheelIronclad(ctx = {}) {
  // 36x42x80 @ 0.185m -> X: [-3.33, 3.33], Y: [-1.85, 5.92], Z: [-7.4, 7.4]
  // vy = 0 is y = -1.85m; waterline y = 0 is vy = 10.
  const grid = new MaritimeVoxelGrid(36, 42, 80, 0.185);
  const cx = 17.5;

  grid.stampTaperedHull({
    cx,
    zStern: 5,
    zBow: 74,
    keelVy: 0,
    deckVy: 13,
    bulwarkVy: 16,
    maxHalfBeamVox: 10,
    hullColorFn: (vx, vy, vz) =>
      vy === 12 ? 0xc28b42 : plankCourseColor(vx, vy, vz, 0x4f545e, 0x3f434b),
    deckColorFn: (_vx, _vy, vz) => (((vz >> 1) & 1) === 0 ? 0x6e523b : 0x5c4430),
    trimHex: 0x373b42,
    keelHex: 0x2d3036,
    sternCabinTopVy: 19,
  });

  // Transverse Iron Drive Axle & Twin Side `stepped_paddlewheel` Wheels (cy = 12, cz = 38, r = 7 -> dips to vy = 5 below waterline!)
  grid.box(1, 11, 37, 34, 13, 39, 0x3f434a, MAT_BUCKET_METAL);
  grid.steppedPaddlewheel(1, 5, 12, 38, 7, 0xc28b42, 0x6e513b, MAT_BUCKET_METAL);
  grid.steppedPaddlewheel(30, 34, 12, 38, 7, 0xc28b42, 0x6e513b, MAT_BUCKET_METAL);

  // Protective Riveted Brass-Trimmed Upper Sponson Splash Guards attached to hull sides
  grid.box(1, 14, 30, 7, 19, 46, 0x4f545e, MAT_BUCKET_MATTE);
  grid.box(2, 13, 31, 6, 17, 45, 0);
  grid.steppedPaddlewheel(1, 5, 12, 38, 7, 0xc28b42, 0x6e513b, MAT_BUCKET_METAL);
  grid.box(1, 19, 31, 7, 19, 45, 0xc28b42, MAT_BUCKET_METAL);

  grid.box(28, 14, 30, 34, 19, 46, 0x4f545e, MAT_BUCKET_MATTE);
  grid.box(29, 13, 31, 33, 17, 45, 0);
  grid.steppedPaddlewheel(30, 34, 12, 38, 7, 0xc28b42, 0x6e513b, MAT_BUCKET_METAL);
  grid.box(28, 19, 31, 34, 19, 45, 0xc28b42, MAT_BUCKET_METAL);

  // Central Riveted Copper Steam Boiler, Glowing Firebox & Twin Stepped Octagonal Smokestacks
  grid.box(13, 14, 31, 22, 21, 47, 0x78563c, MAT_BUCKET_METAL);
  grid.box(13, 17, 34, 22, 17, 35, 0xc28b42, MAT_BUCKET_METAL);
  grid.box(13, 17, 43, 22, 17, 44, 0xc28b42, MAT_BUCKET_METAL);
  // Glowing coal furnace grate
  grid.box(16, 15, 30, 19, 17, 31, 0xff7b29, MAT_BUCKET_EMISSIVE);

  // Twin stepped octagonal smokestacks (`octagonal_mast` stack columns)
  grid.octagonalColumn(15.5, 39, 21, 38, 1, 0x373b42, MAT_BUCKET_METAL);
  grid.octagonalColumn(19.5, 39, 21, 38, 1, 0x373b42, MAT_BUCKET_METAL);
  grid.box(14, 36, 38, 21, 37, 40, 0xc28b42, MAT_BUCKET_METAL);

  // Armored Wheelhouse Bridge & Helm Windows (vz = 20..28, vy = 14..24)
  grid.box(13, 14, 20, 22, 23, 28, 0x565b66, MAT_BUCKET_MATTE);
  grid.box(12, 24, 19, 23, 24, 29, 0xc28b42, MAT_BUCKET_METAL);
  grid.box(15, 20, 28, 20, 21, 28, 0xffb357, MAT_BUCKET_EMISSIVE);

  // Ironclad Bow Badger-Hound Pet Berth (`pet_station`)
  grid.box(16, 14, 63, 19, 14, 67, 0x855334, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_vessel_copperanvil_paddlewheel_ironclad', grid, ctx, {
    yOffset: -1.85,
  });
}

/* ============================================================================
 * 5. Emerald Bough Heartwood Outrigger Trimaran (`single_mast_lateen`, `draftDepthM: 0.95`, vs = 0.19m)
 * ========================================================================== */
function buildEmeraldboughHeartwoodTrimaran(ctx = {}) {
  // 36x46x68 @ 0.19m -> X: [-3.42, 3.42], Y: [-0.95, 7.79], Z: [-6.46, 6.46]
  // vy = 0 is y = -0.95m; waterline y = 0 is vy = 5.
  const grid = new MaritimeVoxelGrid(36, 46, 68, 0.19);
  const cx = 17.5;

  // 1. Slender Central Living-Heartwood Main Hull (keel at vy = 0 -> y = -0.95m)
  grid.stampTaperedHull({
    cx,
    zStern: 5,
    zBow: 62,
    keelVy: 0,
    deckVy: 7,
    bulwarkVy: 10,
    maxHalfBeamVox: 5,
    hullColorFn: (vx, vy, vz) =>
      vy === 6 ? 0x567a63 : plankCourseColor(vx, vy, vz, 0x7d6045, 0x664d36),
    deckColorFn: (_vx, _vy, vz) => (((vz >> 1) & 1) === 0 ? 0xd9d2c0 : 0xc4bca8),
    trimHex: 0x4d6b57,
    keelHex: 0x4a3726,
  });

  // 2. Twin Stepped Arched Heartwood Cross-Beams (`stepped_outrigger_beams`, vz = 21..23 and 43..45)
  for (const bz of [21, 43]) {
    grid.box(3, 8, bz, 32, 9, bz + 2, 0x5e4732, MAT_BUCKET_MATTE);
    grid.box(5, 9, bz, 30, 10, bz + 2, 0x9eb89c, MAT_BUCKET_METAL);
    // Struts dropping down into port & starboard outrigger floats
    grid.box(3, 4, bz, 5, 8, bz + 2, 0x5e4732, MAT_BUCKET_MATTE);
    grid.box(30, 4, bz, 32, 8, bz + 2, 0x5e4732, MAT_BUCKET_MATTE);
  }

  // 3. Port & Starboard Outrigger Ama Floats (vx = 2..5 and 30..33, vz = 14..52, vy = 2..6, connected via cross-beams!)
  for (const [fx0, fx1] of [[2, 5], [30, 33]]) {
    for (let vz = 14; vz <= 52; vz += 1) {
      const distEnd = Math.min(vz - 14, 52 - vz);
      const topVy = distEnd < 4 ? 7 : 6;
      const botVy = distEnd < 3 ? 3 : 2;
      grid.box(fx0, botVy, vz, fx1, topVy, vz, 0x664d36, MAT_BUCKET_MATTE);
      grid.box(fx0, topVy, vz, fx1, topVy, vz, 0x567a63, MAT_BUCKET_MATTE);
    }
  }

  // 4. Stepped Octagonal Heartwood Mast (`octagonal_mast`) & Elven Wing-Lateen Sail
  grid.octagonalColumn(cx, 33, 7, 39, 1, 0x5e4732, MAT_BUCKET_MATTE);
  stampSteppedLateenSail(grid, cx, 33, 13, 43, 15, 53, 0xeae6d8, 0x4f755d, 0x5e4732);

  // Moonstone Bow Beacon & Falcon/Pet Perch on Prow (`pet_station`)
  grid.box(16, 8, 55, 19, 9, 57, 0x5e4732, MAT_BUCKET_MATTE);
  grid.box(17, 11, 61, 18, 13, 62, 0x99f6e4, MAT_BUCKET_EMISSIVE);
  grid.box(17, 10, 61, 18, 10, 62, 0x9eb89c, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_vessel_emeraldbough_heartwood_trimaran', grid, ctx, {
    yOffset: -0.95,
  });
}

/* ============================================================================
 * 6. Ironthorn Armored Icebreaker Longship (`twin_mast_square_brig`, `draftDepthM: 1.65`, vs = 0.275m)
 * ========================================================================== */
function buildIronthornIcebreakerLongship(ctx = {}) {
  // 22x42x60 @ 0.275m -> X: [-3.025, 3.025], Y: [-1.65, 9.9], Z: [-8.25, 8.25]
  // vy = 0 is y = -1.65m; waterline y = 0 is vy = 6.
  const grid = new MaritimeVoxelGrid(22, 42, 60, 0.275);
  const cx = 10.5;

  grid.stampTaperedHull({
    cx,
    zStern: 4,
    zBow: 53,
    keelVy: 0,
    deckVy: 8,
    bulwarkVy: 11,
    maxHalfBeamVox: 7,
    hullColorFn: (vx, vy, vz) =>
      vy <= 5 ? 0x3b404a : plankCourseColor(vx, vy, vz, 0x594536, 0x47372b),
    deckColorFn: (_vx, _vy, vz) => (((vz >> 1) & 1) === 0 ? 0x735b46 : 0x614c3a),
    trimHex: 0x383d47,
    keelHex: 0x2b2f38,
    sternCabinTopVy: 14,
  });

  // Heavy Black-Iron Stepped Icebreaker Ramming Prow (`stepped_iron_icebreaker_prow`) from keel vy = 0 up to stemhead vy = 17
  for (let s = 0; s < 6; s += 1) {
    grid.box(10, s, 52 + Math.floor(s * 0.8), 11, 12 + s, 54 + Math.floor(s * 0.8), 0x373c45, MAT_BUCKET_METAL);
  }
  grid.box(10, 17, 56, 11, 18, 58, 0x8c96a3, MAT_BUCKET_METAL);

  // Port & Starboard Gunwale Buckler Shields
  for (let sz = 14; sz <= 44; sz += 4) {
    let portX = 0;
    while (portX < 10 && grid.get(portX, 10, sz) === 0) portX += 1;
    if (portX > 0 && portX < 10) {
      const shieldCol = ((sz >> 2) & 1) === 0 ? 0x4c5866 : 0x8c96a3;
      grid.box(portX - 1, 9, sz, portX - 1, 10, sz + 1, shieldCol, MAT_BUCKET_METAL);
      const starX = 21 - portX;
      grid.box(starX + 1, 9, sz, starX + 1, 10, sz + 1, shieldCol, MAT_BUCKET_METAL);
    }
  }

  // Twin Stepped Octagonal Masts (`octagonal_mast` at vz = 23 and vz = 40) & Storm-Striped Square Sails
  grid.octagonalColumn(cx, 23, 8, 38, 1, 0x453529, MAT_BUCKET_MATTE);
  grid.octagonalColumn(cx, 40, 8, 35, 1, 0x453529, MAT_BUCKET_MATTE);
  stampSteppedSquareSail(grid, cx, 33, 15, 23, 7, 0xcbd5e1, 0x4c5866, 0x453529);
  stampSteppedSquareSail(grid, cx, 30, 14, 40, 6, 0xcbd5e1, 0x4c5866, 0x453529);

  // Arctic Iron Fire-Brazier on Stern Quarterdeck & Fur-Lined Bow Pet Kennel Pad
  grid.box(10, 15, 9, 11, 16, 10, 0x373c45, MAT_BUCKET_METAL);
  grid.box(10, 17, 9, 11, 17, 10, 0xff8c2e, MAT_BUCKET_EMISSIVE);
  grid.box(9, 9, 46, 12, 9, 49, 0x6e5a47, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_vessel_ironthorn_icebreaker_longship', grid, ctx, {
    yOffset: -1.65,
  });
}

const VESSEL_SPECS = Object.freeze([
  {
    id: 'c2_sea_vessel_river_twin_oar_skiff',
    name: '镜湖双桨浅水轻木舢板',
    nameEn: 'Mirror-Lake Twin-Oar Shallow Timber Skiff',
    lore: '吃水仅零点四五米的冷杉与白蜡木叠板浅水轻舟，配黄铜桨叉与双长桨，可无视逆风自由穿行于珊瑚浅滩、芦苇河湾与巨舰无法靠岸的秘岛浅湾。',
    polityId: 'kingdom_morningstar',
    hullClassTag: 'shallow_oar_skiff',
    propulsionRigType: 'oar_skiff',
    draftDepthM: 0.45,
    hullLengthM: 5.4,
    beamWidthM: 1.8,
    baseCruiseSpeedMps: 3.8,
    maxHullDurability: 75,
    voxelSizeMeters: 0.15,
    logisticsSpec: {
      cargoCapacityKg: 140,
      cargoHoldSlots: 6,
      freshWaterCapacityLiters: 36,
      rationCapacityUnits: 24,
      waterBurnPerCrewPerDayLiters: 2.2,
      rationBurnPerCrewPerDayUnits: 1.4,
      maxCrewAndCompanions: 3,
    },
    bounds: {
      min: { x: -1.8, y: -0.45, z: -2.85 },
      max: { x: 1.8, y: 1.95, z: 2.85 },
    },
    deckY: 0.45,
    sternDeckY: 0.5,
    prowY: 0.55,
    tags: ['vessel', 'oar_skiff', 'shallow_draft', 'rowboat', 'maritime'],
    buildFn: buildRiverTwinOarSkiff,
  },
  {
    id: 'c2_sea_vessel_greyharbor_lateen_caravel',
    name: '灰港海燕级单桅三角帆快船',
    nameEn: 'Greyharbor Swallow-Class Single-Mast Lateen Caravel',
    lore: '南洋灰港自由海商同盟主力近海探索快船，柚木船壳配八角阶梯斜桅与巨幅大三角纵帆，侧风与迎风抢风航速极佳，兼顾中浅礁湾停泊能力。',
    polityId: 'kingdom_greyharbor_south',
    hullClassTag: 'coastal_lateen_caravel',
    propulsionRigType: 'single_mast_lateen',
    draftDepthM: 1.35,
    hullLengthM: 12.6,
    beamWidthM: 3.9,
    baseCruiseSpeedMps: 6.9,
    maxHullDurability: 195,
    voxelSizeMeters: 0.225,
    logisticsSpec: {
      cargoCapacityKg: 780,
      cargoHoldSlots: 20,
      freshWaterCapacityLiters: 185,
      rationCapacityUnits: 110,
      waterBurnPerCrewPerDayLiters: 2.4,
      rationBurnPerCrewPerDayUnits: 1.5,
      maxCrewAndCompanions: 6,
    },
    bounds: {
      min: { x: -2.25, y: -1.35, z: -6.525 },
      max: { x: 2.25, y: 9.0, z: 6.525 },
    },
    deckY: 0.75,
    sternDeckY: 1.4,
    prowY: 0.95,
    tags: ['vessel', 'single_mast_lateen', 'octagonal_mast', 'greyharbor', 'caravel', 'maritime'],
    buildFn: buildGreyharborLateenCaravel,
  },
  {
    id: 'c2_sea_vessel_morningstar_royal_square_brig',
    name: '晨星王家双桅横帆远洋船',
    nameEn: 'Morningstar Royal Twin-Mast Square-Rigged Brig',
    lore: '晨星王冠领远洋护航与大宗商贸主力双桅横帆大船，拥有二点五五米深吃水压舱龙骨、鎏金尾楼舷窗与双八角主前桅四层横帆，顺风远航速度冠绝诸海。',
    polityId: 'kingdom_morningstar',
    hullClassTag: 'ocean_square_brig',
    propulsionRigType: 'twin_mast_square_brig',
    draftDepthM: 2.55,
    hullLengthM: 20.4,
    beamWidthM: 6.4,
    baseCruiseSpeedMps: 7.6,
    maxHullDurability: 340,
    voxelSizeMeters: 0.255,
    logisticsSpec: {
      cargoCapacityKg: 2200,
      cargoHoldSlots: 42,
      freshWaterCapacityLiters: 460,
      rationCapacityUnits: 280,
      waterBurnPerCrewPerDayLiters: 2.6,
      rationBurnPerCrewPerDayUnits: 1.6,
      maxCrewAndCompanions: 10,
    },
    bounds: {
      min: { x: -3.57, y: -2.55, z: -10.455 },
      max: { x: 3.57, y: 12.24, z: 10.455 },
    },
    deckY: 1.05,
    sternDeckY: 2.05,
    prowY: 1.35,
    tags: ['vessel', 'twin_mast_square_brig', 'octagonal_mast', 'morningstar', 'deep_draft', 'maritime'],
    buildFn: buildMorningstarRoyalSquareBrig,
  },
  {
    id: 'c2_sea_vessel_copperanvil_paddlewheel_ironclad',
    name: '铜砧考工明轮蒸汽铁甲工作船',
    nameEn: 'Copperanvil Artificer Stepped-Paddlewheel Steam Ironclad',
    lore: '由铜砧矮人深炉氏族与发条考工学会联合锻造的铆接铁甲蒸汽船，两侧装设阶梯八辐大明轮与红铜双烟囱锅炉，顶风破浪仍可保持强劲恒定航速。',
    polityId: 'commonwealth_copperanvil',
    hullClassTag: 'steam_paddlewheel_ironclad',
    propulsionRigType: 'paddlewheel_steam_craft',
    draftDepthM: 1.85,
    hullLengthM: 14.4,
    beamWidthM: 6.4,
    baseCruiseSpeedMps: 6.6,
    maxHullDurability: 390,
    voxelSizeMeters: 0.185,
    logisticsSpec: {
      cargoCapacityKg: 1650,
      cargoHoldSlots: 32,
      freshWaterCapacityLiters: 310,
      rationCapacityUnits: 190,
      waterBurnPerCrewPerDayLiters: 2.8,
      rationBurnPerCrewPerDayUnits: 1.6,
      maxCrewAndCompanions: 8,
    },
    bounds: {
      min: { x: -3.33, y: -1.85, z: -7.4 },
      max: { x: 3.33, y: 5.92, z: 7.4 },
    },
    deckY: 0.65,
    sternDeckY: 1.1,
    prowY: 0.8,
    tags: ['vessel', 'paddlewheel_steam_craft', 'stepped_paddlewheel', 'copperanvil', 'ironclad', 'maritime'],
    buildFn: buildCopperanvilPaddlewheelIronclad,
  },
  {
    id: 'c2_sea_vessel_emeraldbough_heartwood_trimaran',
    name: '翠环活木曲帆轻捷巡海舟',
    nameEn: 'Emerald Bough Living-Heartwood Outrigger Trimaran',
    lore: '翠环精灵以千年防腐蚀香柏心材塑造的三体双浮舷轻舟，吃水不足一米，翼状纵帆在侧风海面如飞燕掠波，可直接驶入珊瑚环礁内湖。',
    polityId: 'concord_emerald_bough',
    hullClassTag: 'elven_outrigger_trimaran',
    propulsionRigType: 'single_mast_lateen',
    draftDepthM: 0.95,
    hullLengthM: 12.5,
    beamWidthM: 6.6,
    baseCruiseSpeedMps: 7.4,
    maxHullDurability: 170,
    voxelSizeMeters: 0.19,
    logisticsSpec: {
      cargoCapacityKg: 540,
      cargoHoldSlots: 16,
      freshWaterCapacityLiters: 165,
      rationCapacityUnits: 105,
      waterBurnPerCrewPerDayLiters: 2.1,
      rationBurnPerCrewPerDayUnits: 1.3,
      maxCrewAndCompanions: 6,
    },
    bounds: {
      min: { x: -3.42, y: -0.95, z: -6.46 },
      max: { x: 3.42, y: 7.79, z: 6.46 },
    },
    deckY: 0.45,
    sternDeckY: 0.6,
    prowY: 0.7,
    tags: ['vessel', 'single_mast_lateen', 'octagonal_mast', 'emerald_bough', 'trimaran', 'maritime'],
    buildFn: buildEmeraldboughHeartwoodTrimaran,
  },
  {
    id: 'c2_sea_vessel_ironthorn_icebreaker_longship',
    name: '铁荆包铁撞角破冰长船',
    nameEn: 'Ironthorn Iron-Prow Icebreaker Twin-Mast Longship',
    lore: '铁荆北境军政领巡弋寒海浮冰群礁的武装破冰长船，船首包覆黑铁阶梯破冰撞角，两舷悬挂精钢圆盾，尾甲板设驱寒火盆以抵御极北暴雪。',
    polityId: 'marches_ironthorn',
    hullClassTag: 'northern_icebreaker_longship',
    propulsionRigType: 'twin_mast_square_brig',
    draftDepthM: 1.65,
    hullLengthM: 16.0,
    beamWidthM: 4.8,
    baseCruiseSpeedMps: 7.1,
    maxHullDurability: 310,
    voxelSizeMeters: 0.275,
    logisticsSpec: {
      cargoCapacityKg: 1280,
      cargoHoldSlots: 26,
      freshWaterCapacityLiters: 270,
      rationCapacityUnits: 210,
      waterBurnPerCrewPerDayLiters: 2.4,
      rationBurnPerCrewPerDayUnits: 1.7,
      maxCrewAndCompanions: 9,
    },
    bounds: {
      min: { x: -3.025, y: -1.65, z: -8.25 },
      max: { x: 3.025, y: 9.9, z: 8.25 },
    },
    deckY: 0.65,
    sternDeckY: 1.35,
    prowY: 0.85,
    tags: ['vessel', 'twin_mast_square_brig', 'octagonal_mast', 'ironthorn', 'icebreaker', 'maritime'],
    buildFn: buildIronthornIcebreakerLongship,
  },
]);

export const VESSEL_ENTRIES = Object.freeze(
  VESSEL_SPECS.map((spec) => {
    const stations = makeStandardVesselStations(
      spec.hullLengthM,
      spec.beamWidthM,
      spec.deckY,
      spec.sternDeckY,
      spec.prowY
    );
    const interactionSockets = makeSocketsFromStations(spec.id, stations);
    const hullCollider = makeAabbCollider(
      `${spec.id}_col_hull`,
      spec.id,
      {
        x: -spec.beamWidthM * 0.48,
        y: -spec.draftDepthM,
        z: -spec.hullLengthM * 0.48,
      },
      {
        x: spec.beamWidthM * 0.48,
        y: spec.sternDeckY + 0.9,
        z: spec.hullLengthM * 0.48,
      },
      0,
      false
    );

    return Object.freeze({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      category: 'vessel',
      domain: 'maritime',
      baseClass: 'SeafaringVesselArchetypeBase',
      tags: [...spec.tags],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      allowSubmergedBelowZero: true,
      bounds: spec.bounds,
      colliders: [hullCollider],
      interactionSockets,
      budget: {
        category: 'vessel',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 280,
        declaredPrimitives: 210,
        maxVertices: 20000,
        declaredVertices: 14000,
        maxDrawCalls: 6,
        declaredDrawCalls: 3,
        sharedMaterialKeys: ['mat_c2_sea_matte', 'mat_c2_sea_metal', 'mat_c2_sea_emissive'],
        instanced: false,
        voxelSizeMeters: spec.voxelSizeMeters,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe: makeIconRecipe(spec.id, 'mat_c2_sea_matte', 'mat_c2_sea_metal', {
        azimuthDeg: 38,
        elevationDeg: 26,
        outputSizePx: 128,
        bakeResolutionPx: 512,
      }),
      createInstance: () =>
        new CinderMaritimeVesselArchetype({
          id: spec.id,
          name: spec.name,
          nameEn: spec.nameEn,
          lore: spec.lore,
          tags: [...spec.tags],
          icon: `icon_${spec.id}`,
          polityId: spec.polityId,
          hullClassTag: spec.hullClassTag,
          propulsionRigType: spec.propulsionRigType,
          draftDepthM: spec.draftDepthM,
          hullLengthM: spec.hullLengthM,
          beamWidthM: spec.beamWidthM,
          baseCruiseSpeedMps: spec.baseCruiseSpeedMps,
          maxHullDurability: spec.maxHullDurability,
          voxelSize: spec.voxelSizeMeters,
          logisticsSpec: spec.logisticsSpec,
          deckStationAnchors: stations,
        }),
      buildVisual: (ctx = {}) => spec.buildFn(ctx),
    });
  })
);
