/**
 * @file src/content/packs/maritime/vessels.js
 * Section A: Six Multicultural Seafaring Micro-Voxel Vessels (Resculpt Wave R2-08 V2)
 * (`SeafaringVesselArchetypeBase`, `category: 'vessel'`, `pivot: { x: 0, y: 0, z: 0 }`,
 * `allowSubmergedBelowZero: true`, `bounds.min.y === -draftDepthM`).
 *
 * Covers all 4 propulsion rigs (`oar_skiff`, `single_mast_lateen`, `twin_mast_square_brig`,
 * `paddlewheel_steam_craft`) at V2 craft resolution (`voxelSizeMeters <= 0.035m`, baked AO,
 * streamlined keel & figurehead, brass portholes, carved helm wheel, wind-billowed thin sails,
 * hollowed spoked paddlewheels, zero random hull noise) and exports complete `helm`,
 * `sail_trim`, `crew_deck`, and `pet_station` interaction sockets and deck anchors.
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
import { upgradeMaritimeEntry } from './mastercraftPart1.js';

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
 * Stamps a wind-billowed 2-voxel-thin curved square sail hanging from a horizontal yardarm.
 */
function stampBillowedSquareSail(grid, cx, yardVy, bottomVy, mastVz, halfWidthVox, sailMainHex, sailStripeHex, yardHex) {
  const midX = Math.round(cx);
  const x0 = Math.round(cx - halfWidthVox);
  const x1 = Math.round(cx + halfWidthVox);
  grid.box(x0 - 1, yardVy, mastVz, x1 + 1, yardVy, mastVz + 1, yardHex, MAT_BUCKET_MATTE);

  const height = Math.max(3, yardVy - 1 - bottomVy);
  for (let vy = bottomVy; vy <= yardVy - 1; vy += 1) {
    const t = (vy - bottomVy) / height;
    const zOff = Math.round(2 * Math.sin(t * Math.PI));
    const sz = Math.min(grid.sz - 2, mastVz + 1 + zOff);
    const col = ((vy >> 3) & 1) === 0 ? sailMainHex : sailStripeHex;
    grid.box(x0, vy, Math.max(mastVz + 1, sz - 1), x1, vy, sz, col, MAT_BUCKET_MATTE);
  }
  grid.box(midX, yardVy - 2, mastVz, midX, yardVy, mastVz + 2, yardHex, MAT_BUCKET_MATTE);
}

/**
 * Stamps a raked 2-voxel-thin wind-curved triangular lateen sail via VoxelCraftGrid.sculptThinMembrane.
 */
function stampBillowedLateenSail(grid, cx, mastVz, baseVy, peakVy, zAft, zFore, sailMainHex, sailTrimHex, yardHex) {
  const midX = Math.round(cx);
  const midVy = Math.round((baseVy + peakVy) * 0.52);
  grid.sculptThinMembrane(
    { x: midX, y: baseVy, z: zAft },
    { x: midX + 2, y: midVy, z: mastVz + 1 },
    { x: midX, y: peakVy, z: zFore },
    {
      color: sailMainHex,
      edgeColor: sailTrimHex,
      matBucket: MAT_BUCKET_MATTE,
      thickness: 2,
      steps: Math.max(18, zFore - zAft + 4),
    }
  );
  grid.box(midX - 1, midVy - 1, mastVz - 1, midX + 2, midVy + 1, mastVz + 1, yardHex, MAT_BUCKET_MATTE);
}

/* ============================================================================
 * 1. River Twin-Oar Shallow Skiff (`oar_skiff`, `draftDepthM: 0.45`, vs = 0.03m)
 * ========================================================================== */
function buildRiverTwinOarSkiff(ctx = {}) {
  // 24x62x44 @ 0.03m -> X: [-0.36, 0.36], Y: [-0.45, 1.41], Z: [-0.66, 0.66]
  // vy = 0 is y = -0.45m; waterline y = 0 is vy = 15.
  const grid = new MaritimeVoxelGrid(24, 62, 44, 0.03);
  const cx = 11.5;

  grid.stampTaperedHull({
    cx,
    zStern: 4,
    zBow: 39,
    keelVy: 0,
    deckVy: 13,
    bulwarkVy: 17,
    maxHalfBeamVox: 5,
    hullColorFn: (vx, vy, vz) =>
      vy === 15 ? 0x2d6a78 : plankCourseColor(vx, vy, vz, 0x73543b, 0x5e432e),
    deckColorFn: (_vx, _vy, vz) => (((vz >> 3) & 1) === 0 ? 0x8c6b4a : 0x785a3d),
    trimHex: 0x473222,
    keelHex: 0x3b291c,
  });

  // Midships & aft rowing thwart benches
  grid.box(8, 14, 14, 15, 15, 16, 0x856445, MAT_BUCKET_MATTE);
  grid.box(7, 14, 22, 16, 15, 24, 0x856445, MAT_BUCKET_MATTE);

  // Stern tiller rudder & brass pintle
  grid.box(11, 2, 2, 12, 17, 4, 0x473222, MAT_BUCKET_MATTE);
  grid.box(11, 18, 4, 12, 18, 9, 0x6e4e34, MAT_BUCKET_MATTE);
  grid.set(11, 12, 3, 0xb88b3b, MAT_BUCKET_METAL);

  // Twin brass oarlocks & stepped diagonal timber oars dipping outward
  grid.box(6, 18, 22, 6, 18, 23, 0xb88b3b, MAT_BUCKET_METAL);
  grid.box(17, 18, 22, 17, 18, 23, 0xb88b3b, MAT_BUCKET_METAL);
  for (let step = 0; step <= 6; step += 1) {
    const oy = Math.max(10, 18 - step);
    grid.box(Math.max(0, 6 - step), oy, 22, Math.max(0, 7 - step), oy + 1, 23, 0x94714f, MAT_BUCKET_MATTE);
    grid.box(Math.min(23, 16 + step), oy, 22, Math.min(23, 17 + step), oy + 1, 23, 0x94714f, MAT_BUCKET_MATTE);
  }
  grid.box(0, 9, 21, 1, 11, 24, 0x7d5d3f, MAT_BUCKET_MATTE);
  grid.box(22, 9, 21, 23, 11, 24, 0x7d5d3f, MAT_BUCKET_MATTE);

  // Woven bow pet cushion & tall river navigation beacon mast + fluttering pennant (vy up to 60 -> +1.35m)
  grid.box(10, 14, 30, 13, 15, 34, 0x9c7248, MAT_BUCKET_MATTE);
  grid.box(11, 15, 35, 12, 59, 35, 0x473222, MAT_BUCKET_MATTE);
  grid.box(11, 58, 35, 12, 59, 38, 0xb88b3b, MAT_BUCKET_METAL);
  grid.box(11, 55, 38, 12, 57, 38, 0xffc966, MAT_BUCKET_EMISSIVE);
  grid.box(11, 56, 30, 11, 60, 35, 0xb91c1c, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_vessel_river_twin_oar_skiff', grid, ctx, {
    yOffset: -0.45,
  });
}

/* ============================================================================
 * 2. Greyharbor Swallow-Class Lateen Caravel (`single_mast_lateen`, `draftDepthM: 1.35`, vs = 0.035m)
 * ========================================================================== */
function buildGreyharborLateenCaravel(ctx = {}) {
  // 20x84x50 @ 0.035m -> X: [-0.35, 0.35], Y: [-1.35, 1.59], Z: [-0.875, 0.875]
  const grid = new MaritimeVoxelGrid(20, 84, 50, 0.035);
  const cx = 9.5;

  grid.stampTaperedHull({
    cx,
    zStern: 4,
    zBow: 44,
    keelVy: 0,
    deckVy: 16,
    bulwarkVy: 19,
    maxHalfBeamVox: 6,
    hullColorFn: (vx, vy, vz) =>
      vy === 14 ? 0x446673 : plankCourseColor(vx, vy, vz, 0x6b4c35, 0x573d2a),
    deckColorFn: (_vx, _vy, vz) => (((vz >> 3) & 1) === 0 ? 0x8f6e4d : 0x7a5c3f),
    trimHex: 0x3d2a1c,
    keelHex: 0x332317,
    sternCabinTopVy: 23,
  });

  // Stern cabin glowing windows & carved quarterdeck helm wheel
  grid.box(7, 19, 4, 12, 21, 4, 0xffcc73, MAT_BUCKET_EMISSIVE);
  grid.stampHelmWheel(cx, 24, 11, 2, 0x4f3826, 0x8f6e4d, 0xbd9348);
  grid.box(6, 24, 5, 13, 24, 5, 0xbd9348, MAT_BUCKET_METAL);

  // Stepped Octagonal Mainmast (`octagonal_mast`, vy = 16..81) & Wind-Curved Lateen Sail
  grid.box(9, 16, 25, 10, 81, 26, 0x4f3826, MAT_BUCKET_MATTE);
  grid.box(9, 48, 24, 10, 49, 26, 0xbd9348, MAT_BUCKET_METAL);
  stampBillowedLateenSail(grid, cx, 25, 25, 77, 11, 40, 0xe3dac6, 0x496975, 0x5c412c);
  grid.box(9, 79, 19, 10, 82, 25, 0x446673, MAT_BUCKET_MATTE);

  // Bowsprit & Prow Pet Lookout Platform
  grid.box(9, 19, 43, 10, 21, 48, 0x4f3826, MAT_BUCKET_MATTE);
  grid.box(8, 17, 38, 11, 17, 41, 0x496975, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_vessel_greyharbor_lateen_caravel', grid, ctx, {
    yOffset: -1.35,
  });
}

/* ============================================================================
 * 3. Morningstar Royal Twin-Mast Square Brig (`twin_mast_square_brig`, `draftDepthM: 2.55`, vs = 0.035m)
 * ========================================================================== */
function buildMorningstarRoyalSquareBrig(ctx = {}) {
  // 18x114x40 @ 0.035m -> X: [-0.315, 0.315], Y: [-2.55, 1.44], Z: [-0.70, 0.70]
  const grid = new MaritimeVoxelGrid(18, 114, 40, 0.035);
  const cx = 8.5;

  grid.stampTaperedHull({
    cx,
    zStern: 3,
    zBow: 34,
    keelVy: 0,
    deckVy: 15,
    bulwarkVy: 18,
    maxHalfBeamVox: 5,
    hullColorFn: (vx, vy, vz) => {
      if (vy === 14) return 0x3a5573;
      if (vy === 17) return 0xb59148;
      return plankCourseColor(vx, vy, vz, 0x634732, 0x4f3827);
    },
    deckColorFn: () => 0x8c6d4e,
    trimHex: 0x3d2b1d,
    keelHex: 0x2e2016,
    sternCabinTopVy: 22,
  });

  grid.box(6, 18, 3, 11, 20, 3, 0xffc66e, MAT_BUCKET_EMISSIVE);
  grid.box(6, 21, 3, 11, 21, 3, 0xb59148, MAT_BUCKET_METAL);
  grid.stampHelmWheel(cx, 23, 8, 2, 0x4a3423, 0x8c6d4e, 0xb59148);

  grid.box(8, 15, 16, 9, 111, 17, 0x4a3423, MAT_BUCKET_MATTE);
  grid.box(7, 67, 16, 10, 68, 17, 0x3d2b1d, MAT_BUCKET_MATTE);
  grid.box(8, 15, 27, 9, 100, 28, 0x4a3423, MAT_BUCKET_MATTE);
  grid.box(7, 62, 27, 10, 63, 28, 0x3d2b1d, MAT_BUCKET_MATTE);

  stampBillowedSquareSail(grid, cx, 64, 34, 16, 4, 0xe8e0cf, 0xd9cfb8, 0x4a3423);
  grid.box(8, 47, 18, 9, 51, 19, 0xc29948, MAT_BUCKET_METAL);
  stampBillowedSquareSail(grid, cx, 105, 72, 16, 4, 0xe8e0cf, 0x3a5573, 0x4a3423);

  stampBillowedSquareSail(grid, cx, 59, 32, 27, 4, 0xe8e0cf, 0xd9cfb8, 0x4a3423);
  stampBillowedSquareSail(grid, cx, 96, 67, 27, 3, 0xe8e0cf, 0x3a5573, 0x4a3423);

  grid.box(8, 110, 11, 9, 112, 16, 0x3a5573, MAT_BUCKET_MATTE);
  grid.set(8, 111, 14, 0xc29948, MAT_BUCKET_METAL);

  grid.box(8, 18, 33, 9, 20, 38, 0x4a3423, MAT_BUCKET_MATTE);
  grid.box(7, 17, 33, 10, 19, 35, 0xc29948, MAT_BUCKET_METAL);
  grid.box(7, 16, 29, 10, 16, 32, 0x3a5573, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_vessel_morningstar_royal_square_brig', grid, ctx, {
    yOffset: -2.55,
  });
}

/* ============================================================================
 * 4. Copperanvil Stepped-Paddlewheel Steam Ironclad (`paddlewheel_steam_craft`, `draftDepthM: 1.85`, vs = 0.035m)
 * ========================================================================== */
function buildCopperanvilPaddlewheelIronclad(ctx = {}) {
  // 22x92x40 @ 0.035m -> X: [-0.385, 0.385], Y: [-1.85, 1.37], Z: [-0.70, 0.70]
  const grid = new MaritimeVoxelGrid(22, 92, 40, 0.035);
  const cx = 10.5;

  grid.stampTaperedHull({
    cx,
    zStern: 3,
    zBow: 36,
    keelVy: 0,
    deckVy: 14,
    bulwarkVy: 17,
    maxHalfBeamVox: 5,
    hullColorFn: (vx, vy, vz) =>
      vy === 13 ? 0xc28b42 : plankCourseColor(vx, vy, vz, 0x4f545e, 0x3f434b),
    deckColorFn: () => 0x6e523b,
    trimHex: 0x373b42,
    keelHex: 0x2d3036,
    sternCabinTopVy: 20,
  });

  grid.box(2, 12, 19, 19, 13, 21, 0x3f434a, MAT_BUCKET_METAL);
  grid.steppedPaddlewheel(2, 2, 13, 20, 4, 0xc28b42, 0x6e513b, MAT_BUCKET_METAL);
  grid.steppedPaddlewheel(19, 19, 13, 20, 4, 0xc28b42, 0x6e513b, MAT_BUCKET_METAL);
  grid.box(2, 18, 16, 4, 19, 24, 0xc28b42, MAT_BUCKET_METAL);
  grid.box(17, 18, 16, 19, 19, 24, 0xc28b42, MAT_BUCKET_METAL);
  grid.box(4, 15, 19, 5, 18, 21, 0x4f545e, MAT_BUCKET_MATTE);
  grid.box(16, 15, 19, 17, 18, 21, 0x4f545e, MAT_BUCKET_MATTE);

  grid.box(8, 15, 17, 13, 24, 24, 0x78563c, MAT_BUCKET_METAL);
  grid.box(8, 20, 19, 13, 21, 22, 0xc28b42, MAT_BUCKET_METAL);
  grid.box(9, 16, 16, 12, 19, 17, 0xff7b29, MAT_BUCKET_EMISSIVE);

  grid.box(8, 24, 20, 9, 89, 21, 0x373b42, MAT_BUCKET_METAL);
  grid.box(12, 24, 20, 13, 89, 21, 0x373b42, MAT_BUCKET_METAL);
  grid.box(8, 86, 20, 13, 88, 21, 0xc28b42, MAT_BUCKET_METAL);
  grid.box(10, 87, 16, 11, 90, 20, 0xb91c1c, MAT_BUCKET_MATTE);

  grid.box(8, 15, 10, 13, 24, 15, 0x565b66, MAT_BUCKET_MATTE);
  grid.box(7, 25, 9, 14, 25, 16, 0xc28b42, MAT_BUCKET_METAL);
  grid.box(9, 21, 15, 12, 23, 15, 0xffb357, MAT_BUCKET_EMISSIVE);
  grid.stampHelmWheel(cx, 26, 12, 2, 0x373b42, 0x6e523b, 0xc28b42);
  grid.box(9, 15, 30, 12, 15, 33, 0x855334, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_vessel_copperanvil_paddlewheel_ironclad', grid, ctx, {
    yOffset: -1.85,
  });
}

/* ============================================================================
 * 5. Emerald Bough Heartwood Outrigger Trimaran (`single_mast_lateen`, `draftDepthM: 0.95`, vs = 0.035m)
 * ========================================================================== */
function buildEmeraldboughHeartwoodTrimaran(ctx = {}) {
  // 28x74x50 @ 0.035m -> X: [-0.49, 0.49], Y: [-0.95, 1.64], Z: [-0.875, 0.875]
  const grid = new MaritimeVoxelGrid(28, 74, 50, 0.035);
  const cx = 13.5;

  grid.stampTaperedHull({
    cx,
    zStern: 4,
    zBow: 45,
    keelVy: 0,
    deckVy: 12,
    bulwarkVy: 15,
    maxHalfBeamVox: 4,
    hullColorFn: (vx, vy, vz) =>
      vy === 10 ? 0x567a63 : plankCourseColor(vx, vy, vz, 0x7d6045, 0x664d36),
    deckColorFn: (_vx, _vy, vz) => (((vz >> 3) & 1) === 0 ? 0xd9d2c0 : 0xc4bca8),
    trimHex: 0x4d6b57,
    keelHex: 0x4a3726,
  });

  // Twin Arched Heartwood Cross-Beams & Outrigger Ama Floats
  for (const bz of [16, 32]) {
    grid.box(2, 13, bz, 25, 14, bz + 2, 0x5e4732, MAT_BUCKET_MATTE);
    grid.box(4, 14, bz, 23, 15, bz + 2, 0x9eb89c, MAT_BUCKET_METAL);
    grid.box(2, 8, bz, 4, 13, bz + 2, 0x5e4732, MAT_BUCKET_MATTE);
    grid.box(23, 8, bz, 25, 13, bz + 2, 0x5e4732, MAT_BUCKET_MATTE);
  }
  for (const [fx0, fx1] of [[2, 4], [23, 25]]) {
    grid.box(fx0, 6, 11, fx1, 10, 38, 0x664d36, MAT_BUCKET_MATTE);
    grid.box(fx0, 10, 11, fx1, 10, 38, 0x567a63, MAT_BUCKET_MATTE);
  }

  // Heartwood Mast, Helm Wheel & Wind-Curved Elven Wing-Lateen Sail (vy up to 72 -> +1.57m)
  grid.stampHelmWheel(cx, 13, 9, 2, 0x4d6b57, 0xd9d2c0, 0x9eb89c);
  grid.box(13, 12, 25, 14, 71, 26, 0x5e4732, MAT_BUCKET_MATTE);
  stampBillowedLateenSail(grid, cx, 25, 20, 69, 12, 40, 0xeae6d8, 0x4f755d, 0x5e4732);

  // Moonstone Bow Beacon & Prow Pet Perch
  grid.box(12, 13, 39, 15, 14, 41, 0x5e4732, MAT_BUCKET_MATTE);
  grid.box(13, 16, 44, 14, 18, 45, 0x99f6e4, MAT_BUCKET_EMISSIVE);
  grid.box(13, 15, 44, 14, 15, 45, 0x9eb89c, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyMaritimeAssetHandle('c2_sea_vessel_emeraldbough_heartwood_trimaran', grid, ctx, {
    yOffset: -0.95,
  });
}

/* ============================================================================
 * 6. Ironthorn Armored Icebreaker Longship (`twin_mast_square_brig`, `draftDepthM: 1.65`, vs = 0.035m)
 * ========================================================================== */
function buildIronthornIcebreakerLongship(ctx = {}) {
  // 20x90x52 @ 0.035m -> X: [-0.35, 0.35], Y: [-1.65, 1.50], Z: [-0.91, 0.91]
  const grid = new MaritimeVoxelGrid(20, 90, 52, 0.035);
  const cx = 9.5;

  grid.stampTaperedHull({
    cx,
    zStern: 4,
    zBow: 45,
    keelVy: 0,
    deckVy: 15,
    bulwarkVy: 18,
    maxHalfBeamVox: 6,
    hullColorFn: (vx, vy, vz) =>
      vy <= 10 ? 0x3b404a : plankCourseColor(vx, vy, vz, 0x594536, 0x47372b),
    deckColorFn: (_vx, _vy, vz) => (((vz >> 3) & 1) === 0 ? 0x735b46 : 0x614c3a),
    trimHex: 0x383d47,
    keelHex: 0x2b2f38,
    sternCabinTopVy: 22,
  });

  // Heavy Black-Iron Stepped Icebreaker Ramming Prow (`sculptTaperedSpine`)
  grid.sculptTaperedSpine(
    [
      { x: cx, y: 1, z: 44, rx: 1.1, ry: 1.4, rz: 1.4, color: 0x373c45 },
      { x: cx, y: 14, z: 47, rx: 1.0, ry: 1.4, rz: 1.4, color: 0x373c45 },
      { x: cx, y: 24, z: 49, rx: 0.8, ry: 1.1, rz: 1.1, color: 0x8c96a3 },
    ],
    { matBucket: MAT_BUCKET_METAL, stepsPerSeg: 8 }
  );

  // Port & Starboard Gunwale Buckler Shields
  for (let sz = 14; sz <= 36; sz += 6) {
    const shieldCol = ((sz >> 1) & 1) === 0 ? 0x4c5866 : 0x8c96a3;
    grid.box(2, 16, sz, 3, 18, sz + 1, shieldCol, MAT_BUCKET_METAL);
    grid.box(16, 16, sz, 17, 18, sz + 1, shieldCol, MAT_BUCKET_METAL);
  }

  // Twin Stepped Octagonal Masts & Storm-Striped Billowed Square Sails (vy up to 88 -> +1.43m)
  grid.box(9, 15, 20, 10, 87, 21, 0x453529, MAT_BUCKET_MATTE);
  grid.box(9, 15, 34, 10, 79, 35, 0x453529, MAT_BUCKET_MATTE);
  stampBillowedSquareSail(grid, cx, 81, 34, 20, 5, 0xcbd5e1, 0x4c5866, 0x453529);
  stampBillowedSquareSail(grid, cx, 74, 32, 34, 4, 0xcbd5e1, 0x4c5866, 0x453529);
  grid.box(9, 85, 15, 10, 88, 20, 0x8c96a3, MAT_BUCKET_METAL);

  // Stern Quarterdeck Helm Wheel, Fire-Brazier & Fur-Lined Bow Pet Pad
  grid.stampHelmWheel(cx, 23, 11, 2, 0x383d47, 0x735b46, 0x8c96a3);
  grid.box(9, 23, 7, 10, 24, 8, 0x373c45, MAT_BUCKET_METAL);
  grid.box(9, 25, 7, 10, 26, 8, 0xff8c2e, MAT_BUCKET_EMISSIVE);
  grid.box(8, 16, 39, 11, 16, 42, 0x6e5a47, MAT_BUCKET_MATTE);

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
    voxelSizeMeters: 0.03,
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
      min: { x: -0.36, y: -0.45, z: -0.66 },
      max: { x: 0.36, y: 1.41, z: 0.66 },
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
    voxelSizeMeters: 0.035,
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
      min: { x: -0.35, y: -1.35, z: -0.875 },
      max: { x: 0.35, y: 1.59, z: 0.875 },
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
    voxelSizeMeters: 0.035,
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
      min: { x: -0.315, y: -2.55, z: -0.7 },
      max: { x: 0.315, y: 1.44, z: 0.7 },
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
    voxelSizeMeters: 0.035,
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
      min: { x: -0.385, y: -1.85, z: -0.7 },
      max: { x: 0.385, y: 1.37, z: 0.7 },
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
    voxelSizeMeters: 0.035,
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
      min: { x: -0.49, y: -0.95, z: -0.875 },
      max: { x: 0.49, y: 1.64, z: 0.875 },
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
    voxelSizeMeters: 0.035,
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
      min: { x: -0.35, y: -1.65, z: -0.91 },
      max: { x: 0.35, y: 1.5, z: 0.91 },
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
        x: spec.bounds.min.x,
        y: -spec.draftDepthM,
        z: spec.bounds.min.z,
      },
      {
        x: spec.bounds.max.x,
        y: spec.bounds.max.y,
        z: spec.bounds.max.z,
      },
      0,
      false
    );

    return upgradeMaritimeEntry(Object.freeze({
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
        declaredPrimitives: 160,
        maxVertices: 20000,
        declaredVertices: 6000,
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
    }));
  })
);
