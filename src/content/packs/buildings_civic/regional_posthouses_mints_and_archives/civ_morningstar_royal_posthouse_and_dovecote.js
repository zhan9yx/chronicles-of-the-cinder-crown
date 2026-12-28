/**
 * @file src/content/packs/buildings_civic/regional_posthouses_mints_and_archives/civ_morningstar_royal_posthouse_and_dovecote.js
 * Morningstar Royal Posthouse and Dovecote (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (7.00m W x 9.20m H x 6.40m D -> 140 x 184 x 128 occupied vox):
 * - Half-timbered cream lime-plaster & dressed limestone courier posthouse on a quantized cobble apron
 * - Steeply pitched terracotta-tile gable roof with overhanging rafters & St. Andrew gable bracing
 * - Elevated octagonal timber rooftop pigeon-dovecote turret with arched perch openings & gilded weathervane
 * - Crimson-and-gold post-horn sign plaque hung on wrought-iron scrollwork beside the porch
 * - Glowing brass coach lanterns (emissive_rune, 2x4x2 cores) flanking the unobstructed arched vestibule
 *   (1.60m W x 2.50m H clear entry, zero blocked voxels)
 * - Side courier parcel lean-to with stacked mail crates, canvas mail sacks, stone chimney, and rear service door
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clearRect,
  drawBeam6,
  drawCornerQuoins,
  drawCrate,
  drawCurve6,
  drawHangingLantern,
  drawWallLanternZ,
  drawWindowX,
  drawWindowZ,
  fillBox,
  fillEllipsoid,
  fillOctPrism,
  finishCivicServiceHandle,
  hash2,
  hash3,
  isInsideArch,
  makeToneNoise,
  pinFootprintBounds,
  tintHeight,
} from './civic_services_helpers.js';

export const entryId = 'civ_morningstar_royal_posthouse_and_dovecote';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const CIVIC_ROLE = 'royal_posthouse_and_dovecote';
export const RARITY_TIER = 2;
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed (X = 58..89)
export const DOOR_CLEAR_HEIGHT_M = 2.5; // 50 vox unobstructed (Y = 6..55)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'iron',
  'brass',
  'fabric',
  'glass',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawPostHornPlaque(g, px, py, wallZ, crimsonFn, brassFn, ironFn) {
  // Wrought-iron wall bracket extending forward from main facade
  fillBox(g, px - 1, py + 12, wallZ, px + 1, py + 14, wallZ + 8, ironFn, 'iron');
  drawBeam6(g, px, py + 14, wallZ, px, py + 12, wallZ + 6, ironFn, 'iron', 1, 0, 1);
  // Hanging rings
  fillBox(g, px - 1, py + 10, wallZ + 3, px + 1, py + 12, wallZ + 4, ironFn, 'iron');
  fillBox(g, px - 1, py + 10, wallZ + 6, px + 1, py + 12, wallZ + 7, ironFn, 'iron');
  // Shield plaque facing +X/-X perpendicular to wall so pedestrians see the post-horn emblem!
  fillBox(g, px - 1, py, wallZ + 1, px + 1, py + 10, wallZ + 10, crimsonFn, 'fabric');
  // Raised gilded brass border
  for (let z = wallZ + 1; z <= wallZ + 10; z += 1) {
    fillBox(g, px - 1, py, z, px + 1, py, z, brassFn, 'brass');
    fillBox(g, px - 1, py + 10, z, px + 1, py + 10, z, brassFn, 'brass');
  }
  fillBox(g, px - 1, py, wallZ + 1, px + 1, py + 10, wallZ + 1, brassFn, 'brass');
  fillBox(g, px - 1, py, wallZ + 10, px + 1, py + 10, wallZ + 10, brassFn, 'brass');
  // Embossed curved golden post-horn loop on both plaque faces
  const hornPts = [
    [px, py + 7, wallZ + 3],
    [px, py + 5, wallZ + 3],
    [px, py + 3, wallZ + 5],
    [px, py + 4, wallZ + 8],
    [px, py + 7, wallZ + 8],
    [px, py + 8, wallZ + 6],
    [px, py + 6, wallZ + 5],
  ];
  drawCurve6(g, hornPts, () => 0.75, brassFn, 'brass');
  // Extra 1-vox face relief thickness for LOD1 legibility
  fillBox(g, px - 2, py + 3, wallZ + 4, px + 2, py + 5, wallZ + 7, brassFn, 'brass');
  fillBox(g, px - 2, py + 6, wallZ + 7, px + 2, py + 8, wallZ + 8, brassFn, 'brass');
}

function drawFrontHornCrest(g, cx, cy, zFace, crimsonFn, brassFn) {
  // Circular crimson-and-gold post-horn medallion centered in front porch gable
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 6.2) {
        const isRim = d >= 4.7;
        g.set(cx + dx, cy + dy, zFace, isRim ? brassFn(cx + dx, cy + dy, zFace) : crimsonFn(cx + dx, cy + dy, zFace), isRim ? 'brass' : 'fabric');
        g.set(cx + dx, cy + dy, zFace - 1, isRim ? brassFn(cx + dx, cy + dy, zFace - 1) : crimsonFn(cx + dx, cy + dy, zFace - 1), isRim ? 'brass' : 'fabric');
      }
    }
  }
  // Curved golden horn coil inside medallion
  drawCurve6(
    g,
    [
      [cx - 3, cy + 1, zFace],
      [cx - 2, cy - 2, zFace],
      [cx + 1, cy - 2, zFace],
      [cx + 3, cy + 1, zFace],
      [cx + 1, cy + 3, zFace],
      [cx - 1, cy + 1, zFace],
    ],
    () => 0.85,
    brassFn,
    'brass'
  );
  fillBox(g, cx - 4, cy + 1, zFace, cx + 4, cy + 2, zFace + 1, brassFn, 'brass');
}

function drawMailSack(g, cx, baseY, cz, sackFn, ropeFn) {
  fillEllipsoid(g, cx, baseY + 3.2, cz, 3.0, 3.8, 2.8, sackFn, 'fabric');
  fillBox(g, cx - 2, baseY, cz - 2, cx + 2, baseY + 1, cz + 2, sackFn, 'fabric');
  fillBox(g, cx - 1, baseY + 6, cz - 1, cx + 1, baseY + 7, cz + 1, ropeFn, 'timber');
  fillEllipsoid(g, cx, baseY + 8.0, cz, 1.8, 1.4, 1.8, sackFn, 'fabric');
}

function buildGrid() {
  // Exact occupied bounds: X = 4..143 (140 = 7.00m), Y = 0..183 (184 = 9.20m), Z = 4..131 (128 = 6.40m)
  const g = new VoxelCraftGrid(148, 192, 136, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 143;
  const zMin = 4;
  const zMax = 131;
  const cx = 74;
  const cz = 68;

  // Cause-driven Morningstar limestone, cream lime-plaster, dark oak, terracotta tile, crimson & gold
  const apronXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xa29b8e,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x676258,
    variation: 0.08,
    seed: 1711,
  });
  const plinthXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x7c7a74,
      plane: 'xy',
      courseH: 5,
      blockW: 10,
      mortarHex: 0x4c4a45,
      variation: 0.08,
      seed: 1717,
    }),
    y, 0, 16, 0.80, 1.05
  );
  const ashlarQuoin = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc2b8a6,
    plane: 'xy',
    courseH: 5,
    blockW: 8,
    mortarHex: 0x7f7668,
    variation: 0.07,
    seed: 1723,
  });
  const plasterXY = paint('plaster', 0xe8dfd0, { plane: 'xy', variance: 0.06 });
  const plasterZY = paint('plaster', 0xe2d8c7, { plane: 'zy', variance: 0.06 });
  const oakBeam = paint('timber', 0x4c3525, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 });
  const oakBeamZY = paint('timber', 0x4f3827, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.08 });
  const oakFloor = paint('timber', 0x7c5534, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.08 });
  const crateWood = paint('timber', 0x8f653e, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.08 });
  const endgrainFn = paint('endgrain', 0xc9a06a, { variance: 0.09 });
  const roofTileFn = (x, y, z) => {
    const base = paint('tile', 0xb65031, { plane: 'xz', courseH: 5, blockW: 7, variance: 0.08 })(x, y, z);
    const weathered = hash3(x >> 2, y >> 2, z >> 2, 1733) > 0.78 ? 0x8a3a24 : base;
    return lerpColorHex(base, weathered, 0.35);
  };
  const ridgeTileFn = paint('tile', 0x87341f, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.06 });
  const chimneyStoneFn = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x8c847a,
      plane: 'xy',
      courseH: 5,
      blockW: 8,
      mortarHex: 0x544f48,
      variation: 0.09,
      seed: 1741,
    }),
    y, 8, 148, 0.80, 0.96
  );
  const ironFn = paint('metal', 0x2d323a, { variance: 0.06 });
  const brassFn = paint('metal', 0xc99c3c, { variance: 0.08 });
  const shutterFn = paint('timber', 0x3b5266, { plane: 'xy', plankW: 2, plankLen: 10, variance: 0.07 });
  const crimsonFn = paint('silk', 0x8d2329, { variance: 0.06 });
  const sackFn = paint('silk', 0xb39a72, { variance: 0.08 });
  const parchmentFn = paint('silk', 0xdfcfad, { variance: 0.05 });
  const glassFn = (x, y, z) => lerpColorHex(0x6c7c8c, 0xc9b48a, 0.5 + 0.5 * Math.sin(x * 0.2 + y * 0.18));
  const foliageFn = makeToneNoise(0x4a733b, 0x6f994a, 1753, 1);
  const amberGlowFn = (x, y, z) => lerpColorHex(0xf2a93b, 0xffe49c, 0.45 + 0.55 * Math.sin(y * 0.28 + x * 0.22 + z * 0.24));
  const darkNestFn = paint('timber', 0x281c14, { variance: 0.05 });

  // 1) Quantized limestone apron & corner curb bollards (y = 0..1)
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, apronXZ, 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, plinthXY, 'stone');

  // Subtle corner meadow moss & shrub accents tucked clear of vestibule approach
  for (const [bx, bz] of [[10, 122], [18, 125], [126, 122], [135, 125], [10, 12], [134, 12]]) {
    fillEllipsoid(g, bx, 2.2, bz, 3.6, 2.0, 3.2, foliageFn, 'foliage');
    fillBox(g, bx - 1, 2, bz - 1, bx + 1, 3, bz + 1, foliageFn, 'foliage');
  }
  // Low dressed stone curb bollards framing front street approach (wide clear gap around X=58..89)
  for (const bx of [36, 48, 100, 112]) {
    fillBox(g, bx - 2, 2, 126, bx + 2, 9, 130, ashlarQuoin, 'ashlar');
    fillBox(g, bx - 3, 10, 125, bx + 3, 11, 131, plinthXY, 'stone');
  }

  // 2) Main Posthouse Shell (X = 28..120, Z = 24..92, eaves at y = 80)
  const wx0 = 28;
  const wx1 = 120;
  const wz0 = 24;
  const wz1 = 92;
  const eavesY = 80;
  const ridgeZ = 58;
  const ridgeY = 122;

  // Raised stone entry terrace + main building plinth
  fillBox(g, wx0 - 1, 2, wz0 - 1, wx1 + 1, 5, wz1 + 18, plinthXY, 'stone');
  fillBox(g, 52, 2, wz1 + 19, 95, 3, wz1 + 24, apronXZ, 'ashlar');
  // Lower stone wall socle
  fillBox(g, wx0 - 1, 2, wz0 - 1, wx1 + 1, 14, wz1 + 1, plinthXY, 'stone');
  // Main cream lime-plaster shell (y = 15..eavesY)
  fillBox(g, wx0, 15, wz0, wx1, eavesY, wz1, (x, y, z) => (
    x <= wx0 + 2 || x >= wx1 - 2 ? plasterZY(x, y, z) : plasterXY(x, y, z)
  ), 'plaster');
  // Hollow posthouse ground & loft interior (floor solid at y = 5)
  clearRect(g, wx0 + 5, 6, wz0 + 5, wx1 - 5, eavesY - 4, wz1 - 5);
  fillBox(g, wx0 + 4, 2, wz0 + 4, wx1 - 4, 5, wz1 - 4, oakFloor, 'timber');
  fillBox(g, wx0 + 4, 2, wz1 - 4, wx1 - 4, 5, wz1 + 18, apronXZ, 'ashlar');

  // Interior timber dispatch counter & parcel shelves (far back at z = 34..46, clear of door walk-in)
  fillBox(g, 42, 6, 40, 106, 20, 48, oakBeam, 'timber');
  fillBox(g, 40, 21, 38, 108, 22, 50, oakFloor, 'timber');
  // Rolled parchment letters, brass weighing scale & warm desk lantern atop counter
  for (let x = 48; x <= 68; x += 6) {
    fillBox(g, x, 23, 42, x + 3, 25, 47, parchmentFn, 'fabric');
  }
  fillBox(g, 74, 23, 43, 76, 31, 45, brassFn, 'brass');
  fillBox(g, 69, 29, 43, 81, 30, 45, brassFn, 'brass');
  fillBox(g, 89, 23, 42, 92, 28, 45, amberGlowFn, 'emissive_rune');
  fillBox(g, 88, 28, 41, 93, 29, 46, brassFn, 'brass');
  // Rear mail sorting cubbies
  fillBox(g, 38, 6, 29, 110, 38, 33, oakBeam, 'timber');
  for (let y = 12; y <= 30; y += 6) {
    for (let x = 42; x <= 102; x += 10) {
      clearRect(g, x, y, 31, x + 6, y + 4, 33);
      fillBox(g, x + 1, y, 31, x + 5, y + 2, 32, parchmentFn, 'fabric');
    }
  }
  // Subtle ceiling beam floor visible overhead
  fillBox(g, wx0 + 5, 56, wz0 + 5, wx1 - 5, 58, wz1 - 5, oakFloor, 'timber');

  // Corner ashlar quoins on all 4 corners
  drawCornerQuoins(g, wx0 - 1, wz0 - 1, 1, 1, 2, 15, ashlarQuoin, 'ashlar');
  drawCornerQuoins(g, wx1 + 1, wz0 - 1, -1, 1, 2, 15, ashlarQuoin, 'ashlar');
  drawCornerQuoins(g, wx0 - 1, wz1 + 1, 1, -1, 2, 15, ashlarQuoin, 'ashlar');
  drawCornerQuoins(g, wx1 + 1, wz1 + 1, -1, -1, 2, 15, ashlarQuoin, 'ashlar');

  // Half-timber oak framing posts, horizontal rails, jetty belt & diagonal braces
  for (const px of [wx0, 50, 96, wx1 - 2]) {
    fillBox(g, px - 1, 14, wz0 - 1, px + 2, eavesY, wz0 + 1, oakBeam, 'timber');
    fillBox(g, px - 1, 14, wz1 - 1, px + 2, eavesY, wz1 + 1, oakBeam, 'timber');
  }
  for (const pz of [wz0, 46, 70, wz1 - 1]) {
    fillBox(g, wx0 - 1, 14, pz - 1, wx0 + 1, eavesY, pz + 2, oakBeamZY, 'timber');
    fillBox(g, wx1 - 1, 14, pz - 1, wx1 + 1, eavesY, pz + 2, oakBeamZY, 'timber');
  }
  for (const ry of [14, 48, eavesY - 2]) {
    fillBox(g, wx0 - 1, ry, wz0 - 1, wx1 + 1, ry + 2, wz0 + 1, oakBeam, 'timber');
    fillBox(g, wx0 - 1, ry, wz1 - 1, wx1 + 1, ry + 2, wz1 + 1, oakBeam, 'timber');
    fillBox(g, wx0 - 1, ry, wz0 - 1, wx0 + 1, ry + 2, wz1 + 1, oakBeamZY, 'timber');
    fillBox(g, wx1 - 1, ry, wz0 - 1, wx1 + 1, ry + 2, wz1 + 1, oakBeamZY, 'timber');
  }
  // Projecting 2F oak jetty corbels along front & rear
  for (let x = wx0 + 4; x <= wx1 - 4; x += 10) {
    fillBox(g, x, 45, wz1 + 1, x + 2, 48, wz1 + 3, endgrainFn, 'endgrain');
    fillBox(g, x, 45, wz0 - 3, x + 2, 48, wz0 - 1, endgrainFn, 'endgrain');
  }
  // Diagonal half-timber braces along front upper flank bays
  drawBeam6(g, wx0 + 2, 50, wz1, 48, 76, wz1, oakBeam, 'timber', 1, 1, 1);
  drawBeam6(g, wx0 + 2, 76, wz1, 48, 50, wz1, oakBeam, 'timber', 1, 1, 1);
  drawBeam6(g, 99, 50, wz1, wx1 - 2, 76, wz1, oakBeam, 'timber', 1, 1, 1);
  drawBeam6(g, 99, 76, wz1, wx1 - 2, 50, wz1, oakBeam, 'timber', 1, 1, 1);

  // 3) Gable triangle walls (-X and +X) & Steeply pitched terracotta gable roof
  for (let y = eavesY + 1; y <= ridgeY; y += 1) {
    const t = (y - eavesY) / Math.max(1, ridgeY - eavesY);
    const halfSpanZ = Math.round(36 * (1 - t));
    if (halfSpanZ >= 2) {
      fillBox(g, wx0, y, ridgeZ - halfSpanZ + 2, wx0 + 4, y, ridgeZ + halfSpanZ - 2, plasterZY, 'plaster');
      fillBox(g, wx1 - 4, y, ridgeZ - halfSpanZ + 2, wx1, y, ridgeZ + halfSpanZ - 2, plasterZY, 'plaster');
    }
    // Sloped thick terracotta roof planes overhanging +/-X by 5 vox and +/-Z by 7 vox
    const zL = Math.round(ridgeZ - 41 * (1 - t));
    const zR = Math.round(ridgeZ + 41 * (1 - t));
    fillBox(g, wx0 - 6, y, zL, wx1 + 6, y + 2, zL + 4, roofTileFn, 'tile');
    fillBox(g, wx0 - 6, y, zR - 4, wx1 + 6, y + 2, zR, roofTileFn, 'tile');
    // Exposed bargeboards at outer gable ends
    fillBox(g, wx0 - 6, y - 1, zL, wx0 - 4, y + 1, zL + 3, oakBeamZY, 'timber');
    fillBox(g, wx0 - 6, y - 1, zR - 3, wx0 - 4, y + 1, zR, oakBeamZY, 'timber');
    fillBox(g, wx1 + 4, y - 1, zL, wx1 + 6, y + 1, zL + 3, oakBeamZY, 'timber');
    fillBox(g, wx1 + 4, y - 1, zR - 3, wx1 + 6, y + 1, zR, oakBeamZY, 'timber');
  }
  // Solid ridge cap tiles running full length
  fillBox(g, wx0 - 6, ridgeY, ridgeZ - 3, wx1 + 6, ridgeY + 3, ridgeZ + 3, ridgeTileFn, 'tile');
  fillBox(g, wx0 - 6, ridgeY + 3, ridgeZ - 1, wx1 + 6, ridgeY + 4, ridgeZ + 1, brassFn, 'brass');
  // Exposed timber eaves rafter tails along front & rear
  for (let x = wx0 - 4; x <= wx1 + 4; x += 6) {
    fillBox(g, x, eavesY - 2, ridgeZ - 42, x + 2, eavesY, ridgeZ - 34, endgrainFn, 'endgrain');
    fillBox(g, x, eavesY - 2, ridgeZ + 34, x + 2, eavesY, ridgeZ + 42, endgrainFn, 'endgrain');
  }
  // Half-timber king post & diagonal St. Andrew braces in gable triangles
  fillBox(g, wx0 - 1, eavesY, ridgeZ - 2, wx0, ridgeY - 3, ridgeZ + 2, oakBeamZY, 'timber');
  fillBox(g, wx1, eavesY, ridgeZ - 2, wx1 + 1, ridgeY - 3, ridgeZ + 2, oakBeamZY, 'timber');
  drawBeam6(g, wx0 - 1, eavesY + 2, ridgeZ - 22, wx0 - 1, eavesY + 22, ridgeZ, oakBeamZY, 'timber', 1, 1, 1);
  drawBeam6(g, wx0 - 1, eavesY + 2, ridgeZ + 22, wx0 - 1, eavesY + 22, ridgeZ, oakBeamZY, 'timber', 1, 1, 1);
  drawBeam6(g, wx1, eavesY + 2, ridgeZ - 22, wx1, eavesY + 22, ridgeZ, oakBeamZY, 'timber', 1, 1, 1);
  drawBeam6(g, wx1, eavesY + 2, ridgeZ + 22, wx1, eavesY + 22, ridgeZ, oakBeamZY, 'timber', 1, 1, 1);

  // 4) Windows on ALL 4 facades (carved after wall/framing!)
  const winOpts = {
    frameFn: oakBeam,
    sillFn: ashlarQuoin,
    glowFn: amberGlowFn,
    glassFn,
    shutterFn,
    frameMat: 'timber',
    sillMat: 'ashlar',
    shutterMat: 'timber',
    depth: 4,
    arch: 'round',
  };
  // Front (+Z) upper floor windows + lower flank windows
  drawWindowZ(g, 35, 45, 56, 72, wz1, 1, winOpts);
  drawWindowZ(g, 102, 112, 56, 72, wz1, 1, winOpts);
  drawWindowZ(g, 66, 81, 57, 73, wz1, 1, { ...winOpts, shutterFn: null });
  drawWindowZ(g, 35, 45, 22, 38, wz1, 1, { ...winOpts, shutterFn: null });
  drawWindowZ(g, 102, 112, 22, 38, wz1, 1, { ...winOpts, shutterFn: null });
  // Rear (-Z) windows
  drawWindowZ(g, 36, 48, 56, 72, wz0, -1, winOpts);
  drawWindowZ(g, 68, 80, 56, 72, wz0, -1, winOpts);
  drawWindowZ(g, 100, 112, 56, 72, wz0, -1, winOpts);
  drawWindowZ(g, 36, 48, 22, 38, wz0, -1, winOpts);
  drawWindowZ(g, 100, 112, 22, 38, wz0, -1, winOpts);
  // Left & Right (-X/+X) upper windows & attic oval/arch windows
  drawWindowX(g, 52, 64, 56, 72, wx0, -1, { ...winOpts, frameFn: oakBeamZY });
  drawWindowX(g, 52, 64, 86, 102, wx0, -1, { ...winOpts, frameFn: oakBeamZY, shutterFn: null });
  drawWindowX(g, 32, 43, 56, 72, wx1, 1, { ...winOpts, frameFn: oakBeamZY });
  drawWindowX(g, 72, 83, 56, 72, wx1, 1, { ...winOpts, frameFn: oakBeamZY });
  drawWindowX(g, 52, 64, 86, 102, wx1, 1, { ...winOpts, frameFn: oakBeamZY, shutterFn: null });

  // 5) Projecting Front Arched Porch Vestibule & Honest Unobstructed Entry (X = 58..89, Y = 6..55)
  const px0 = 49;
  const px1 = 98;
  const pzOut = 110;
  // Twin stone-and-timber vestibule piers (strictly outside X = 58..89!)
  fillBox(g, px0, 5, wz1, 56, 18, pzOut, plinthXY, 'stone');
  fillBox(g, 91, 5, wz1, px1, 18, pzOut, plinthXY, 'stone');
  fillBox(g, px0 + 1, 19, pzOut - 5, 55, 57, pzOut - 1, oakBeam, 'timber');
  fillBox(g, 92, 19, pzOut - 5, px1 - 1, 57, pzOut - 1, oakBeam, 'timber');
  // Connecting arched lintel overhead (strictly Y >= 56!)
  fillBox(g, px0, 56, wz1, px1, 61, pzOut, oakBeam, 'timber');
  // Gable hood over vestibule with terracotta tiles
  for (let y = 60; y <= 78; y += 1) {
    const t = (y - 60) / 18;
    const hw = Math.round(28 * (1 - t));
    fillBox(g, cx - hw, y, wz1, cx + hw, y, pzOut - 2, plasterXY, 'plaster');
    fillBox(g, cx - hw - 2, y, wz1, cx - hw + 2, y + 1, pzOut + 2, roofTileFn, 'tile');
    fillBox(g, cx + hw - 2, y, wz1, cx + hw + 2, y + 1, pzOut + 2, roofTileFn, 'tile');
  }
  fillBox(g, cx - 2, 77, wz1, cx + 2, 79, pzOut + 2, ridgeTileFn, 'tile');
  // Gilded & crimson post-horn crest medallion inside porch pediment
  drawFrontHornCrest(g, cx, 67, pzOut - 1, crimsonFn, brassFn);

  // Carve honest unobstructed arched portal from porch straight through wall (X = 58..89, Y = 6..55)
  clearRect(g, 58, 6, 76, 89, 55, 131);
  // Subtle rounded arch stone voussoirs above Y = 55!
  for (let y = 48; y <= 58; y += 1) {
    for (let x = 54; x <= 93; x += 1) {
      if (isInsideArch(x, y, 73.5, 16.0, 46, 56, false)) {
        if (y <= 55 && x >= 58 && x <= 89) continue;
      } else if (x >= 55 && x <= 92 && y >= 50) {
        fillBox(g, x, y, wz1 - 1, x, y, wz1 + 2, ashlarQuoin, 'ashlar');
        fillBox(g, x, y, pzOut - 3, x, y, pzOut, oakBeam, 'timber');
      }
    }
  }
  // Swung-open paneled oak double doors tucked cleanly against interior jambs (strictly X <= 57 & X >= 90!)
  fillBox(g, 55, 6, 77, 57, 53, 87, oakBeam, 'timber');
  fillBox(g, 90, 6, 77, 92, 53, 87, oakBeam, 'timber');
  fillBox(g, 56, 18, 79, 57, 20, 86, ironFn, 'iron');
  fillBox(g, 56, 38, 79, 57, 40, 86, ironFn, 'iron');
  fillBox(g, 90, 18, 79, 91, 20, 86, ironFn, 'iron');
  fillBox(g, 90, 38, 79, 91, 40, 86, ironFn, 'iron');

  // Re-ensure ZERO solid voxels inside canonical vestibule doorway corridor X = 58..89, Y = 6..55, Z = 76..131
  clearRect(g, 58, 6, 76, 89, 55, 131);

  // Two glowing brass coach lanterns flanking vestibule pillars (clear of X = 58..89!)
  drawWallLanternZ(g, 52, 32, pzOut, 1, ironFn, 'iron', brassFn, amberGlowFn);
  drawWallLanternZ(g, 95, 32, pzOut, 1, ironFn, 'iron', brassFn, amberGlowFn);
  // Subtle hanging brass porch lantern inside pediment overhang above door clearance
  drawHangingLantern(g, 73, 56, 100, 2, ironFn, 'iron', brassFn, amberGlowFn);
  // Re-clear portal volume below Y = 55 just in case lantern drops down -> ensure lantern stays high or shift to side!
  clearRect(g, 58, 6, 76, 89, 55, 131);
  // Hang decorative porch lantern cleanly on side soffit outside clear lane (x = 52) or keep coach lanterns proud & clean!

  // Prominent crimson-and-gold post-horn sign plaque hung right of doorway on front facade
  drawPostHornPlaque(g, 114, 38, wz1, crimsonFn, brassFn, ironFn);

  // 6) Side Courier Parcel Lean-to Shelter (-X side: X = 8..28, Z = 34..84)
  fillBox(g, 8, 2, 34, 28, 4, 84, apronXZ, 'stone');
  for (const lz of [36, 59, 82]) {
    fillBox(g, 9, 4, lz, 12, 42, lz + 3, oakBeamZY, 'timber');
    drawBeam6(g, 11, 34, lz + 1, 18, 42, lz + 1, oakBeamZY, 'timber', 1, 1, 1);
  }
  for (let x = 7; x <= 28; x += 1) {
    const t = (x - 7) / 21;
    const ry = Math.round(40 + 13 * t);
    fillBox(g, x, ry, 32, x, ry + 2, 86, roofTileFn, 'tile');
  }
  // Stacked mail crates & bulging canvas mail sacks inside side shelter
  drawCrate(g, 14, 5, 39, 10, 10, 10, crateWood, oakBeam, 'timber');
  drawCrate(g, 15, 15, 40, 8, 8, 8, crateWood, oakBeam, 'timber');
  drawCrate(g, 14, 5, 52, 11, 9, 10, crateWood, oakBeam, 'timber');
  drawMailSack(g, 20, 5, 68, sackFn, oakBeam);
  drawMailSack(g, 17, 5, 76, sackFn, oakBeam);
  // Side hitching post with iron ring for courier horses
  fillBox(g, 12, 2, 92, 14, 20, 94, oakBeam, 'timber');
  fillBox(g, 12, 2, 106, 14, 20, 108, oakBeam, 'timber');
  fillBox(g, 12, 16, 92, 14, 18, 108, oakBeam, 'timber');

  // 7) Stone Chimney Stack (+X side: X = 120..133, Z = 50..66) & Rear Service Door
  fillBox(g, 120, 2, 50, 133, 62, 66, chimneyStoneFn, 'stone');
  fillBox(g, 121, 63, 52, 131, 108, 64, chimneyStoneFn, 'stone');
  fillBox(g, 122, 109, 53, 130, 140, 62, chimneyStoneFn, 'stone');
  fillBox(g, 120, 139, 51, 132, 142, 64, ashlarQuoin, 'ashlar');
  fillBox(g, 123, 143, 54, 125, 148, 57, ridgeTileFn, 'tile');
  fillBox(g, 127, 143, 58, 129, 148, 61, ridgeTileFn, 'tile');
  // Rear arched service door (framed oak plank door with iron straps)
  fillBox(g, 66, 6, wz0 - 2, 82, 40, wz0 + 1, oakBeam, 'timber');
  fillBox(g, 68, 6, wz0 - 1, 80, 38, wz0, crateWood, 'timber');
  fillBox(g, 68, 16, wz0 - 2, 80, 18, wz0 - 1, ironFn, 'iron');
  fillBox(g, 68, 28, wz0 - 2, 80, 30, wz0 - 1, ironFn, 'iron');
  // Rear firewood stack & iron downspout
  drawCrate(g, 42, 2, wz0 - 10, 12, 10, 9, crateWood, oakBeam, 'timber');
  fillBox(g, 114, 2, wz0 - 3, 116, 78, wz0 - 1, ironFn, 'iron');
  // Subtle roof tie braces on rear roof overhang
  drawCrate(g, 92, 2, wz0 - 10, 10, 10, 8, crateWood, oakBeam, 'timber');

  // 8) Elevated Timber Rooftop Pigeon-Dovecote Turret (cx = 74, cz = 58, y = 108..183)
  const tx = 74;
  const tz = 58;
  // Square half-timbered base drum seated deep inside roof ridge (zero floating!)
  fillBox(g, tx - 11, 108, tz - 11, tx + 11, 128, tz + 11, plasterXY, 'plaster');
  for (const sx of [-11, 10]) {
    for (const sz of [-11, 10]) {
      fillBox(g, tx + sx, 110, tz + sz, tx + sx + 1, 130, tz + sz + 1, oakBeam, 'timber');
    }
  }
  // Mid-height oak collar belt, central vertical studs & diagonal X-bracing on base drum faces
  fillBox(g, tx - 12, 118, tz - 12, tx + 12, 119, tz + 12, oakBeam, 'timber');
  fillBox(g, tx - 1, 112, tz - 12, tx + 1, 128, tz + 12, oakBeam, 'timber');
  fillBox(g, tx - 12, 112, tz - 1, tx + 12, 128, tz + 1, oakBeam, 'timber');
  for (const s of [-1, 1]) {
    drawBeam6(g, tx - 9, 120, tz + s * 11, tx + 9, 127, tz + s * 11, oakBeam, 'timber', 1, 0, 0);
    drawBeam6(g, tx + 9, 120, tz + s * 11, tx - 9, 127, tz + s * 11, oakBeam, 'timber', 1, 0, 0);
    drawBeam6(g, tx + s * 11, 120, tz - 9, tx + s * 11, 127, tz + 9, oakBeamZY, 'timber', 0, 0, 1);
    drawBeam6(g, tx + s * 11, 120, tz + 9, tx + s * 11, 127, tz - 9, oakBeamZY, 'timber', 0, 0, 1);
  }
  fillBox(g, tx - 12, 128, tz - 12, tx + 12, 130, tz + 12, oakBeam, 'timber');
  // Molded flaring timber cornice supporting octagonal lantern gallery
  fillBox(g, tx - 13, 131, tz - 13, tx + 13, 132, tz + 13, endgrainFn, 'endgrain');

  // Octagonal pigeon-dovecote gallery (y = 133..155)
  fillOctPrism(g, tx, tz, 133, 155, 11.2, plasterXY, 'plaster');
  // Dark interior hollow inside gallery so arched pigeon perch openings read deeply!
  fillOctPrism(g, tx, tz, 135, 152, 7.6, darkNestFn, 'timber');
  // Glowing warm upper keeper lamp core inside turret (survives LOD1!)
  fillBox(g, tx - 2, 139, tz - 2, tx + 2, 149, tz + 2, amberGlowFn, 'emissive_rune');
  // Vertical oak corner ribs around octagon
  for (const [ox, oz] of [[-10, -4], [10, -4], [-10, 4], [10, 4], [-4, -10], [4, -10], [-4, 10], [4, 10]]) {
    fillBox(g, tx + ox, 133, tz + oz, tx + ox + 1, 155, tz + oz + 1, oakBeam, 'timber');
  }
  // Arched pigeon perch openings + projecting oak landing ledges on all 4 cardinal faces!
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    // 2x2 grid of arched pigeonholes per face
    for (const off of [-4, 3]) {
      for (const py of [137, 146]) {
        if (dz !== 0) {
          const zWall = tz + dz * 11;
          clearRect(g, tx + off - 1, py, zWall - dz * 3, tx + off + 1, py + 4, zWall);
          // Projecting oak perch ledge right beneath opening
          fillBox(g, tx + off - 2, py - 1, zWall, tx + off + 2, py - 1, zWall + dz * 3, oakBeam, 'timber');
        } else {
          const xWall = tx + dx * 11;
          clearRect(g, xWall - dx * 3, py, tz + off - 1, xWall, py + 4, tz + off + 1);
          fillBox(g, xWall, py - 1, tz + off - 2, xWall + dx * 3, py - 1, tz + off + 2, oakBeam, 'timber');
        }
      }
    }
  }
  // Horizontal oak gallery eaves band
  fillOctPrism(g, tx, tz, 155, 157, 12.6, oakBeam, 'timber');
  // Steeply flared octagonal terracotta-tile dovecote spire (y = 158..176)
  for (let y = 158; y <= 176; y += 1) {
    const t = (y - 158) / 18;
    const r = Math.max(2.2, 13.5 * Math.pow(1 - t, 0.85));
    fillOctPrism(g, tx, tz, y, y, r, (x, py, z) => (
      y % 4 === 0 ? shadeColorHex(ridgeTileFn(x, py, z), 0.92) : roofTileFn(x, py, z)
    ), 'tile');
  }
  // Gilded brass orb & weathervane finial rising strictly to odd apex y = 183 (0.00% drift!)
  fillBox(g, tx - 2, 176, tz - 2, tx + 2, 178, tz + 2, brassFn, 'brass');
  fillBox(g, tx - 1, 179, tz - 1, tx, 183, tz, brassFn, 'brass');
  // Weathervane crossbar & pointer arrow at y = 180..181
  fillBox(g, tx - 7, 180, tz - 1, tx + 7, 181, tz, brassFn, 'brass');
  fillBox(g, tx + 5, 179, tz - 1, tx + 7, 182, tz, brassFn, 'brass');
  fillBox(g, tx - 7, 179, tz - 1, tx - 6, 182, tz, brassFn, 'brass');

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_apron_steps`,
      minX: -1.1,
      maxX: 1.1,
      minZ: 2.15,
      maxZ: 3.2,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_vestibule_porch`,
      minX: -0.9,
      maxX: 0.9,
      minZ: 0.95,
      maxZ: 2.2,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_sorting_hall_floor`,
      minX: -2.05,
      maxX: 2.05,
      minZ: -1.9,
      maxZ: 1.0,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_parcel_shelter_pad`,
      minX: -3.3,
      maxX: -2.25,
      minZ: -1.7,
      maxZ: 0.85,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishCivicServiceHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    civicRole: CIVIC_ROLE,
    rarityTier: RARITY_TIER,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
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
  name: '晨星皇家驿站鸽楼',
  nameEn: 'Morningstar Royal Posthouse and Dovecote',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  civicRole: CIVIC_ROLE,
  rarityTier: RARITY_TIER,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
