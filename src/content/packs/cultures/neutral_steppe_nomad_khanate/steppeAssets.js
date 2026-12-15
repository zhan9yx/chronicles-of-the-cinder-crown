/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/steppeAssets.js
 * 12 full-spectrum V2 sculpted cultural micro-voxel assets for the Steppe Nomad Golden-Tent Khanate
 * (`neutral_steppe_nomad_khanate` -> `pack_c3_culture_steppe_nomad_khanate`, `domain: 'cultures'`),
 * powered by VoxelCraftKernel (26-neighbor Baked Vertex AO + directional shading).
 */

import {
  ArchitecturalMassingAndDecayBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  NaturalFaunaSizeTierArchetypeBase,
  PlaceableInteriorFurnishingBase,
  PROSPERITY_STATES,
  normalizeProsperityState,
  validatePlainNaturalFaunaName,
} from '../../../../registry/PolymorphicBaseClasses.js';

import {
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
  STEPPE_PALETTE,
  parseDyeHex,
  scaleRgbHex,
  createSocketTransform,
  createInteractionSocket,
  makeAabbCollider,
  SteppeVoxelVolume,
  stampSteppedOctagonalGerRoof,
  applySteppeBuildingProsperity,
  buildSteppeVisualHandle,
} from './steppeVoxelEngine.js';
import { upgradeSteppeKhanateEntry } from './mastercraftPart1.js';

const POLITY_ID = 'neutral_steppe_nomad_khanate';
const PACK_DOMAIN = 'cultures';
const STEPPE_BUILDING_VOXEL_M = 0.11; // 20 * 0.11m = 2.20m exact foundation skirt (-2.2m)
const STEPPE_FOUNDATION_VOXELS = 20;

const BUILDING_MAT_KEYS = Object.freeze([
  'steppe_birch_felt_matte',
  'steppe_gilded_bronze_metal',
  'steppe_tallow_hearth_emissive',
]);
const PROP_MAT_KEYS = Object.freeze([
  'steppe_craft_matte',
  'steppe_inlaid_metal',
]);
const GARMENT_MAT_KEYS = Object.freeze([
  'steppe_garment_fabric_matte',
  'steppe_garment_hardware_metal',
]);
const CULINARY_SINGLE_MAT_KEY = Object.freeze([
  'steppe_culinary_feast_matte',
]);
const FAUNA_MAT_KEYS = Object.freeze([
  'steppe_fauna_coat_matte',
  'steppe_fauna_hoof_eye_accent',
]);

function makeIconRecipe(id, azimuthDeg = 36, elevationDeg = 28) {
  return Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg,
    elevationDeg,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });
}

function makeVoxelBudget(category, maxP, decP, maxV, decV, maxDC, decDC, matKeys, voxelSizeMeters) {
  return Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: maxP,
    declaredPrimitives: decP,
    maxVertices: maxV,
    declaredVertices: decV,
    maxDrawCalls: maxDC,
    declaredDrawCalls: decDC,
    sharedMaterialKeys: matKeys,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });
}

/* ============================================================================
 * GROUP 1: 2 Steppe Nomad Buildings (-2.2m plinth, voxelSize = 0.11m, 20 foundation layers)
 * Zero-Noise 10-Layer MagicaVoxel Steppe Ger Dome & Khana Lattice Architecture
 * ========================================================================== */

function stampSteppeStonePlinth(vol, x0, z0, x1, z1, p) {
  const fTop = vol.foundationVoxels - 1; // vy = 19 -> top face y = 0.0m, vy = 0 -> bottom y = -2.2m
  vol.box(x0 - 2, 0, z0 - 2, x1 + 2, 11, z1 + 2, p.stoneBaseB, MAT_MATTE);
  vol.box(x0 - 1, 12, z0 - 1, x1 + 1, fTop - 1, z1 + 1, p.stoneBaseA, MAT_MATTE);
  vol.box(x0 - 1, fTop, z0 - 1, x1 + 1, fTop, z1 + 1, p.stoneTrim, MAT_MATTE);
  vol.box(x0, fTop, z0, x1, fTop, z1, p.earthFloorA, MAT_MATTE);
}

function carveBirchVestibulePortal(vol, side, wallCoord, centerU, bVy, halfSpanV, clearHeightV, p) {
  if (side === '+z') {
    vol.box(centerU - halfSpanV - 1, bVy, wallCoord - 3, centerU + halfSpanV + 1, bVy + clearHeightV + 1, wallCoord - 2, p.cedarDark, MAT_MATTE);
    vol.clearBox(centerU - halfSpanV, bVy, wallCoord - 1, centerU + halfSpanV, bVy + clearHeightV - 1, wallCoord + 2);
    vol.box(centerU - halfSpanV - 1, bVy, wallCoord + 1, centerU - halfSpanV - 1, bVy + clearHeightV, wallCoord + 1, p.birchCarved, MAT_MATTE);
    vol.box(centerU + halfSpanV + 1, bVy, wallCoord + 1, centerU + halfSpanV + 1, bVy + clearHeightV, wallCoord + 1, p.birchCarved, MAT_MATTE);
    vol.box(centerU - halfSpanV - 2, bVy + clearHeightV, wallCoord + 1, centerU + halfSpanV + 2, bVy + clearHeightV + 1, wallCoord + 2, p.cedarDark, MAT_MATTE);
    vol.box(centerU - 2, bVy + clearHeightV + 1, wallCoord + 2, centerU + 2, bVy + clearHeightV + 2, wallCoord + 2, p.gildedGold, MAT_METAL);
  } else {
    vol.box(wallCoord - 3, bVy, centerU - halfSpanV - 1, wallCoord - 2, bVy + clearHeightV + 1, centerU + halfSpanV + 1, p.cedarDark, MAT_MATTE);
    vol.clearBox(wallCoord - 1, bVy, centerU - halfSpanV, wallCoord + 2, bVy + clearHeightV - 1, centerU + halfSpanV);
    vol.box(wallCoord + 1, bVy, centerU - halfSpanV - 1, wallCoord + 1, bVy + clearHeightV, centerU - halfSpanV - 1, p.birchCarved, MAT_MATTE);
    vol.box(wallCoord + 1, bVy, centerU + halfSpanV + 1, wallCoord + 1, bVy + clearHeightV, centerU + halfSpanV + 1, p.birchCarved, MAT_MATTE);
    vol.box(wallCoord + 1, bVy + clearHeightV, centerU - halfSpanV - 2, wallCoord + 2, bVy + clearHeightV + 1, centerU + halfSpanV + 2, p.cedarDark, MAT_MATTE);
    vol.box(wallCoord + 2, bVy + clearHeightV + 1, centerU - 2, wallCoord + 2, bVy + clearHeightV + 2, centerU + 2, p.gildedGold, MAT_METAL);
  }
}

function stampSteppeKernelWindow(vol, axis, sign, wallCoord, uCenter, yBottom, p, isRuined) {
  vol.sculptRecessedWindow({
    axis,
    sign,
    wallCoord,
    uCenter,
    yBottom,
    width: 3,
    height: 5,
    frameColor: p.cedarDark,
    glassColor: isRuined ? p.emberGlow : p.hearthGlow,
    shutterColor: p.madderRed,
    glassChannel: isRuined ? MAT_MATTE : MAT_EMISSIVE,
  });
}

function stampWolfTotemBanner(vol, x, topVy, z, facingAxis, outSign, p) {
  if (facingAxis === 'z') {
    const bz = z + outSign;
    vol.box(x - 1, topVy, z, x + 1, topVy, bz, p.cedarDark, MAT_MATTE);
    vol.set(x, topVy + 1, bz, p.gildedGold, MAT_METAL);
    vol.box(x - 1, topVy - 7, bz, x + 1, topVy - 1, bz, p.madderRed, MAT_MATTE);
    vol.box(x, topVy - 5, bz, x, topVy - 3, bz, p.sterlingSilver, MAT_METAL);
    vol.set(x, topVy - 4, bz, p.turquoiseInlay, MAT_MATTE);
  } else {
    const bx = x + outSign;
    vol.box(x, topVy, z - 1, bx, topVy, z + 1, p.cedarDark, MAT_MATTE);
    vol.set(bx, topVy + 1, z, p.gildedGold, MAT_METAL);
    vol.box(bx, topVy - 7, z - 1, bx, topVy - 1, z + 1, p.madderRed, MAT_MATTE);
    vol.box(bx, topVy - 5, z, bx, topVy - 3, z, p.sterlingSilver, MAT_METAL);
    vol.set(bx, topVy - 4, z, p.turquoiseInlay, MAT_MATTE);
  }
}

function stampHornWallSconce(vol, x, vy, z, axis, outSign, p, isRuined) {
  const dx = axis === 'x' ? outSign : 0;
  const dz = axis === 'z' ? outSign : 0;
  vol.set(x, vy, z, p.cedarDark, MAT_MATTE);
  vol.set(x + dx, vy, z + dz, p.whiteJade, MAT_MATTE);
  vol.set(x + dx, vy + 1, z + dz, isRuined ? p.charredWood : p.hearthGlow, isRuined ? MAT_MATTE : MAT_EMISSIVE);
}

function stampSteppeSaddleRack(vol, x0, bVy, z0, p) {
  vol.box(x0, bVy, z0, x0 + 4, bVy + 4, z0 + 3, p.cedarDark, MAT_MATTE);
  vol.box(x0 + 1, bVy + 3, z0, x0 + 3, bVy + 5, z0 + 3, p.madderRed, MAT_MATTE);
  vol.box(x0 + 1, bVy + 5, z0 + 1, x0 + 3, bVy + 6, z0 + 2, p.oxhideLeather, MAT_MATTE);
}

function stampSteppeMilkPailsAndHay(vol, x0, bVy, z0, p) {
  vol.box(x0, bVy, z0, x0 + 3, bVy + 3, z0 + 2, p.steppeOchre, MAT_MATTE);
  vol.box(x0 + 4, bVy, z0, x0 + 6, bVy + 3, z0 + 2, p.birchWhite, MAT_MATTE);
  vol.box(x0 + 4, bVy + 3, z0, x0 + 6, bVy + 4, z0 + 2, p.kumisCream, MAT_MATTE);
}

function stampSteppeHitchingPost(vol, x0, bVy, z0, spanZ, p) {
  const z1 = z0 + spanZ;
  for (const pz of [z0, z1]) {
    vol.box(x0, bVy, pz, x0, bVy + 7, pz, p.cedarDark, MAT_MATTE);
    vol.set(x0, bVy + 8, pz, p.gildedGold, MAT_METAL);
  }
  vol.box(x0, bVy + 6, z0 + 1, x0, bVy + 6, z1 - 1, p.birchWhite, MAT_MATTE);
}

function sculptGoldenHornCouncilPavilion(p, prosperityState) {
  // 66 x 72 x 62 @ 0.11m (~7.26m x 7.92m x 6.82m, foundationVoxels = 20 -> -2.20m exact, ~11,500v!)
  const vol = new SteppeVoxelVolume(66, 72, 62, STEPPE_BUILDING_VOXEL_M, STEPPE_FOUNDATION_VOXELS, BUILDING_MAT_KEYS);
  const bVy = STEPPE_FOUNDATION_VOXELS; // 20
  const isRuined = prosperityState === PROSPERITY_STATES.RUINED;

  // L1: Dressed steppe-stone plinth (-2.2m to 0.0m)
  stampSteppeStonePlinth(vol, 7, 7, 58, 54, p);

  // L2-L3: Central octagonal Golden-Tent council ger drum (`cx=33, cz=29, rx=15, rz=14`, solid core = 0 hollow interior noise!)
  vol.octagonalWall(33, 29, bVy, bVy + 24, 15, 14, 0, p.feltCream, MAT_MATTE);
  vol.octagonalWall(33, 29, bVy, bVy + 2, 16, 15, 0, p.madderRed, MAT_MATTE);
  vol.octagonalWall(33, 29, bVy + 12, bVy + 13, 16, 15, 0, p.steppeOchre, MAT_MATTE);
  vol.octagonalWall(33, 29, bVy + 23, bVy + 24, 16, 15, 0, p.madderRed, MAT_MATTE);

  // 3D Khana carved-birch outer compression ribs & bronze/turquoise medallions
  for (const [px, pz] of [
    [17, 24], [17, 34], [49, 24], [49, 34],
    [28, 14], [38, 14], [28, 44], [38, 44],
  ]) {
    vol.box(px, bVy, pz, px, bVy + 24, pz, p.cedarDark, MAT_MATTE);
    vol.set(px, bVy + 13, pz, p.gildedGold, MAT_METAL);
    vol.set(px, bVy + 19, pz, p.turquoiseInlay, MAT_MATTE);
  }

  // L6: Tiered circular/octagonal Golden-Tent felt dome (`toono` crown + gilded bull-horn sun finial)
  stampSteppedOctagonalGerRoof(vol, 33, 29, bVy + 25, 16, 12, p, { hornFinial: true });

  // Flanking carved white-birch veranda wings (`x=9..16` & `x=50..57`) with `sculptPitchedGableRoof`
  for (const [wx0, wx1, outSign] of [[9, 16, -1], [50, 57, 1]]) {
    const outerX = outSign < 0 ? wx0 : wx1;
    vol.box(wx0, bVy, 16, wx1, bVy + 14, 46, p.birchWhite, MAT_MATTE);
    vol.box(wx0, bVy, 16, wx1, bVy + 2, 46, p.madderRed, MAT_MATTE);
    vol.box(wx0, bVy + 7, 16, wx1, bVy + 8, 46, p.safflowerRust, MAT_MATTE);

    for (const pz of [17, 31, 45]) {
      vol.box(outerX + outSign, bVy, pz, outerX + outSign, bVy + 14, pz, p.cedarDark, MAT_MATTE);
    }

    vol.sculptPitchedGableRoof({
      x0: wx0,
      x1: wx1,
      yBase: bVy + 15,
      z0: 16,
      z1: 46,
      overhang: 1,
      pitchSlope: 0.55,
      ridgeAlongZ: true,
      shinglePrimary: p.feltWarm,
      shingleSecondary: p.feltWarm,
      trimColor: p.cedarDark,
      gableFillColor: p.birchCarved,
    });

    stampSteppeKernelWindow(vol, 'x', outSign, outerX, 23, bVy + 5, p, isRuined);
    stampSteppeKernelWindow(vol, 'x', outSign, outerX, 39, bVy + 5, p, isRuined);
    stampWolfTotemBanner(vol, outerX, bVy + 14, 31, 'x', outSign, p);
  }

  // L5: Front (+Z) 4-column carved white-birch ceremonial portico & golden-horn sun crest
  for (const px of [20, 27, 38, 45]) {
    vol.box(px, bVy, 50, px + 1, bVy + 16, 51, p.birchWhite, MAT_MATTE);
    vol.box(px, bVy + 15, 50, px + 1, bVy + 16, 51, p.gildedGold, MAT_METAL);
  }
  vol.box(19, bVy + 17, 44, 47, bVy + 18, 52, p.cedarDark, MAT_MATTE);
  vol.box(20, bVy + 18, 52, 46, bVy + 18, 52, p.madderRed, MAT_MATTE);
  vol.box(31, bVy + 19, 51, 35, bVy + 22, 52, p.gildedGold, MAT_METAL);
  vol.set(33, bVy + 20, 52, p.turquoiseInlay, MAT_MATTE);
  vol.box(29, bVy + 20, 51, 30, bVy + 24, 52, p.gildedGold, MAT_METAL);
  vol.box(36, bVy + 20, 51, 37, bVy + 24, 52, p.gildedGold, MAT_METAL);

  stampWolfTotemBanner(vol, 24, bVy + 17, 52, 'z', 1, p);
  stampWolfTotemBanner(vol, 42, bVy + 17, 52, 'z', 1, p);

  // Unobstructed portals (+Z main hall & +X east veranda, 17 voxels * 0.11m = 1.87m >= 1.76m >= 1.6m)
  carveBirchVestibulePortal(vol, '+z', 44, 33, bVy, 8, 16, p);
  carveBirchVestibulePortal(vol, '+x', 57, 31, bVy, 8, 13, p);

  // L4: Recessed glowing windows on front (+Z) & rear (-Z) faces
  stampSteppeKernelWindow(vol, 'z', 1, 44, 23, bVy + 16, p, isRuined);
  stampSteppeKernelWindow(vol, 'z', 1, 44, 43, bVy + 16, p, isRuined);
  for (const wx of [26, 40]) {
    stampSteppeKernelWindow(vol, 'z', -1, 15, wx, bVy + 5, p, isRuined);
    stampSteppeKernelWindow(vol, 'z', -1, 15, wx, bVy + 16, p, isRuined);
  }

  // L8 & L10: Ox-horn sconces & steppe cultural micro-props
  stampHornWallSconce(vol, 26, bVy + 9, 51, 'z', 1, p, isRuined);
  stampHornWallSconce(vol, 40, bVy + 9, 51, 'z', 1, p, isRuined);
  stampSteppeSaddleRack(vol, 12, bVy, 48, p);
  stampSteppeMilkPailsAndHay(vol, 48, bVy, 49, p);
  stampSteppeHitchingPost(vol, 7, bVy, 20, 8, p);

  return { vol, metaSpec: { x0: 9, x1: 57, z0: 15, z1: 52, wallTopVy: bVy + 24 } };
}

function sculptFalconerRelayStation(p, prosperityState) {
  // 66 x 70 x 62 @ 0.11m (~7.26m x 7.70m x 6.82m, foundationVoxels = 20 -> -2.20m exact, ~11,200v!)
  const vol = new SteppeVoxelVolume(66, 70, 62, STEPPE_BUILDING_VOXEL_M, STEPPE_FOUNDATION_VOXELS, BUILDING_MAT_KEYS);
  const bVy = STEPPE_FOUNDATION_VOXELS; // 20
  const isRuined = prosperityState === PROSPERITY_STATES.RUINED;

  // L1: Dressed steppe-stone plinth (-2.2m to 0.0m)
  stampSteppeStonePlinth(vol, 7, 7, 58, 54, p);

  // Main 2-story relay lodge (`x = 9..41, z = 9..37`)
  vol.box(9, bVy, 9, 41, bVy + 23, 37, p.feltCream, MAT_MATTE);
  vol.box(9, bVy, 9, 41, bVy + 2, 37, p.madderRed, MAT_MATTE);
  vol.box(8, bVy + 12, 8, 42, bVy + 13, 38, p.cedarDark, MAT_MATTE);
  vol.box(9, bVy + 22, 9, 41, bVy + 23, 37, p.madderRed, MAT_MATTE);

  // Exterior carved-birch khana pilasters & bronze/turquoise studs
  for (const px of [9, 20, 31, 41]) {
    vol.box(px, bVy, 8, px, bVy + 23, 8, p.cedarDark, MAT_MATTE);
    if (px <= 31) {
      vol.box(px, bVy, 38, px, bVy + 23, 38, p.cedarDark, MAT_MATTE);
      vol.set(px, bVy + 13, 38, p.gildedGold, MAT_METAL);
    }
  }
  for (const pz of [9, 23, 37]) {
    vol.box(8, bVy, pz, 8, bVy + 23, pz, p.cedarDark, MAT_MATTE);
    vol.set(8, bVy + 13, pz, p.turquoiseInlay, MAT_MATTE);
  }

  // Stepped circular/octagonal ger cupola over relay lodge + Northwest 2F gyrfalcon roost tower (solid core!)
  stampSteppedOctagonalGerRoof(vol, 26, 23, bVy + 24, 13, 9, p, { hornFinial: false });
  vol.octagonalWall(16, 16, bVy + 24, bVy + 35, 6, 6, 0, p.birchWhite, MAT_MATTE);
  vol.octagonalWall(16, 16, bVy + 29, bVy + 30, 7, 7, 0, p.madderRed, MAT_MATTE);
  stampSteppedOctagonalGerRoof(vol, 16, 16, bVy + 36, 7, 7, p, { hornFinial: true });
  // Projecting gilded falcon roosting perches on falcon tower
  vol.box(8, bVy + 32, 16, 10, bVy + 33, 16, p.cedarDark, MAT_MATTE);
  vol.set(8, bVy + 34, 16, p.gildedGold, MAT_METAL);
  vol.box(16, bVy + 32, 8, 16, bVy + 33, 10, p.cedarDark, MAT_MATTE);
  vol.set(16, bVy + 34, 8, p.gildedGold, MAT_METAL);

  // Intersecting East L-wing relay horse-stall arcade (`x = 39..56, z = 15..51`) with `sculptPitchedGableRoof`
  vol.box(39, bVy, 15, 56, bVy + 14, 51, p.birchWhite, MAT_MATTE);
  vol.box(39, bVy, 15, 56, bVy + 2, 51, p.madderRed, MAT_MATTE);
  vol.clearBox(39, bVy, 25, 43, bVy + 10, 47);
  for (const sz of [31, 41]) {
    vol.box(39, bVy, sz, 41, bVy + 13, sz, p.cedarDark, MAT_MATTE);
    vol.box(41, bVy, sz - 4, 43, bVy + 3, sz - 1, p.cedarWarm, MAT_MATTE);
    vol.box(41, bVy + 3, sz - 4, 42, bVy + 3, sz - 1, p.steppeOchre, MAT_MATTE);
  }
  vol.sculptPitchedGableRoof({
    x0: 39,
    x1: 56,
    yBase: bVy + 15,
    z0: 15,
    z1: 51,
    overhang: 1,
    pitchSlope: 0.56,
    ridgeAlongZ: true,
    shinglePrimary: p.feltWarm,
    shingleSecondary: p.feltWarm,
    trimColor: p.cedarDark,
    gableFillColor: p.birchCarved,
  });

  // Front porch canopy over main lodge entrance (+Z at z = 37..43)
  for (const px of [18, 33]) {
    vol.box(px, bVy, 42, px + 1, bVy + 14, 43, p.birchWhite, MAT_MATTE);
    vol.box(px, bVy + 13, 42, px + 1, bVy + 14, 43, p.gildedGold, MAT_METAL);
  }
  vol.box(17, bVy + 15, 37, 35, bVy + 16, 44, p.cedarDark, MAT_MATTE);
  vol.box(18, bVy + 16, 44, 34, bVy + 16, 44, p.madderRed, MAT_MATTE);

  // Unobstructed portals (+Z main lodge & +X stable wing, >= 1.76m clear width)
  carveBirchVestibulePortal(vol, '+z', 37, 25, bVy, 8, 14, p);
  carveBirchVestibulePortal(vol, '+x', 56, 33, bVy, 8, 12, p);

  // L4: Recessed windows on all 4 facades
  stampSteppeKernelWindow(vol, 'z', 1, 37, 14, bVy + 5, p, isRuined);
  stampSteppeKernelWindow(vol, 'z', 1, 37, 35, bVy + 15, p, isRuined);
  for (const wx of [16, 31]) {
    stampSteppeKernelWindow(vol, 'z', -1, 9, wx, bVy + 5, p, isRuined);
    stampSteppeKernelWindow(vol, 'z', -1, 9, wx, bVy + 15, p, isRuined);
  }
  stampSteppeKernelWindow(vol, 'x', -1, 9, 18, bVy + 5, p, isRuined);
  stampSteppeKernelWindow(vol, 'x', -1, 9, 30, bVy + 5, p, isRuined);
  stampSteppeKernelWindow(vol, 'x', 1, 56, 21, bVy + 5, p, isRuined);
  stampSteppeKernelWindow(vol, 'x', 1, 56, 44, bVy + 5, p, isRuined);

  // Banners, ox-horn sconces & steppe relay micro-props
  stampWolfTotemBanner(vol, 18, bVy + 15, 43, 'z', 1, p);
  stampWolfTotemBanner(vol, 47, bVy + 14, 51, 'z', 1, p);
  stampHornWallSconce(vol, 20, bVy + 9, 42, 'z', 1, p, isRuined);
  stampHornWallSconce(vol, 32, bVy + 9, 42, 'z', 1, p, isRuined);
  stampSteppeSaddleRack(vol, 10, bVy, 41, p);
  stampSteppeMilkPailsAndHay(vol, 27, bVy, 46, p);
  stampSteppeHitchingPost(vol, 14, bVy, 46, 6, p);

  return { vol, metaSpec: { x0: 9, x1: 56, z0: 9, z1: 51, wallTopVy: bVy + 23 } };
}

function createSteppeBuildingEntry(spec) {
  const halfW = spec.halfW;
  const halfD = spec.halfD;
  const wallT = 0.44;
  const hDoor = spec.doorClearWidthM * 0.5;
  const sideHalf = spec.doorClearWidthM * 0.5;

  const floors = Object.freeze(
    spec.floorElevationsM.map((topY, idx) =>
      Object.freeze({
        id: spec.ownerNum * 10 + idx,
        domainId: 0,
        floorId: idx,
        ownerId: spec.ownerNum,
        bottomY: idx === 0 ? -2.2 : Math.round((topY - 0.22) * 100) / 100,
        topY,
        y: topY,
        minX: -halfW + 0.6,
        maxX: halfW - 0.6,
        minZ: -halfD + 0.6,
        maxZ: halfD - 0.6,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: 17,
        revision: 1,
      })
    )
  );

  const colliders = Object.freeze([
    makeAabbCollider(`${spec.id}_col_plinth`, spec.id, { x: -halfW, y: -2.2, z: -halfD }, { x: halfW, y: 0, z: halfD }, { tag: 'foundation_plinth' }),
    makeAabbCollider(`${spec.id}_col_front_l`, spec.id, { x: -halfW, y: 0, z: halfD - wallT }, { x: -hDoor, y: spec.wallHeightM, z: halfD }, { tag: 'wall_front_left' }),
    makeAabbCollider(`${spec.id}_col_front_r`, spec.id, { x: hDoor, y: 0, z: halfD - wallT }, { x: halfW, y: spec.wallHeightM, z: halfD }, { tag: 'wall_front_right' }),
    makeAabbCollider(`${spec.id}_col_front_top`, spec.id, { x: -hDoor, y: spec.doorClearHeightM, z: halfD - wallT }, { x: hDoor, y: spec.wallHeightM, z: halfD }, { tag: 'wall_front_lintel' }),
    makeAabbCollider(`${spec.id}_col_back`, spec.id, { x: -halfW, y: 0, z: -halfD }, { x: halfW, y: spec.wallHeightM, z: -halfD + wallT }, { tag: 'wall_back' }),
    makeAabbCollider(`${spec.id}_col_west`, spec.id, { x: -halfW, y: 0, z: -halfD + wallT }, { x: -halfW + wallT, y: spec.wallHeightM, z: halfD - wallT }, { tag: 'wall_west' }),
    makeAabbCollider(`${spec.id}_col_east_n`, spec.id, { x: halfW - wallT, y: 0, z: -halfD + wallT }, { x: halfW, y: spec.wallHeightM, z: -sideHalf }, { tag: 'wall_east_north' }),
    makeAabbCollider(`${spec.id}_col_east_s`, spec.id, { x: halfW - wallT, y: 0, z: sideHalf }, { x: halfW, y: spec.wallHeightM, z: halfD - wallT }, { tag: 'wall_east_south' }),
  ]);

  const portals = Object.freeze([
    Object.freeze({
      id: `${spec.id}_portal_front`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: spec.doorClearHeightM * 0.5, z: halfD }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: spec.doorClearWidthM,
      height: spec.doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
    Object.freeze({
      id: `${spec.id}_portal_east`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: halfW, y: 1.32, z: 0 }),
      normal: Object.freeze({ x: 1, y: 0, z: 0 }),
      width: spec.doorClearWidthM,
      height: 2.64,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const buildingMeta = Object.freeze({
    buildingRole: spec.buildingRole,
    polityId: POLITY_ID,
    stories: 2,
    prosperityStatesSupported: Object.freeze(['ruined', 'weathered', 'flourishing', 'prosperous']),
    doorClearWidthM: spec.doorClearWidthM,
    doorClearHeightM: spec.doorClearHeightM,
    floors,
    colliders,
    portals,
    zeroFloatingVoxelsVerified: true,
  });

  const iconRecipe = makeIconRecipe(spec.id, 38, 30);

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'building',
    domain: PACK_DOMAIN,
    baseClass: 'ArchitecturalMassingAndDecayBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -halfW, y: -2.2, z: -halfD }),
      max: Object.freeze({ x: halfW, y: spec.maxTopY, z: halfD }),
    }),
    colliders,
    interactionSockets: spec.interactionSockets,
    budget: makeVoxelBudget('building', 320, spec.decP, 24000, spec.decV, 6, 3, BUILDING_MAT_KEYS, STEPPE_BUILDING_VOXEL_M),
    iconRecipe,
    buildingMeta,
    createInstance() {
      return new ArchitecturalMassingAndDecayBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        buildingRole: spec.buildingRole,
        voxelSize: STEPPE_BUILDING_VOXEL_M,
        stories: 2,
        massingTopology: spec.massingTopology,
        primaryWidthM: halfW * 2,
        primaryDepthM: halfD * 2,
        primaryWallHeightM: spec.wallHeightM,
        foundationSkirtDepthM: 2.2,
        doorSide: '+z',
      });
    },
    buildVisual(ctx = {}) {
      const state = normalizeProsperityState((ctx && ctx.prosperityState) || PROSPERITY_STATES.FLOURISHING);
      const { vol, metaSpec } = spec.sculptFn(STEPPE_PALETTE, state);
      applySteppeBuildingProsperity(vol, metaSpec, STEPPE_PALETTE, state);
      return buildSteppeVisualHandle(spec.id, vol, BUILDING_MAT_KEYS, ctx, {
        enforceGroundBfs: true,
        prosperityState: state,
        massingTopology: spec.massingTopology,
      });
    },
  });
}

/* ============================================================================
 * GROUP 2: 2 Steppe Interior Furnishings (`bounds.min.y = 0`)
 * ========================================================================== */

function sculptMadderFeastTable(p) {
  const vol = new SteppeVoxelVolume(50, 24, 38, 0.016, 0, PROP_MAT_KEYS);

  vol.box(2, 0, 2, 47, 0, 35, (vx, _vy, vz) => {
    const isOuterBorder = vx <= 4 || vx >= 45 || vz <= 4 || vz >= 33;
    if (isOuterBorder) return p.steppeOchre;
    const isInnerFrame = vx === 7 || vx === 42 || vz === 7 || vz === 30;
    if (isInnerFrame) return p.feltCream;
    return p.madderRed;
  }, MAT_MATTE);
  for (let vz = 4; vz <= 33; vz += 3) {
    vol.set(1, 0, vz, p.feltCream, MAT_MATTE);
    vol.set(48, 0, vz, p.feltCream, MAT_MATTE);
  }

  vol.box(19, 1, 3, 30, 3, 8, p.feltCream, MAT_MATTE);
  vol.box(21, 3, 4, 28, 3, 7, p.safflowerRust, MAT_MATTE);
  vol.box(19, 1, 29, 30, 3, 34, p.feltCream, MAT_MATTE);
  vol.box(21, 3, 30, 28, 3, 33, p.safflowerRust, MAT_MATTE);
  vol.box(3, 1, 13, 8, 3, 24, p.feltCream, MAT_MATTE);
  vol.box(41, 1, 13, 46, 3, 24, p.feltCream, MAT_MATTE);

  for (const lx of [12, 35]) {
    for (const lz of [11, 24]) {
      vol.box(lx, 1, lz, lx + 2, 2, lz + 2, p.gildedGold, MAT_METAL);
      vol.box(lx, 3, lz, lx + 2, 13, lz + 2, p.birchCarved, MAT_MATTE);
    }
    vol.box(lx, 4, 13, lx + 2, 5, 24, p.cedarWarm, MAT_MATTE);
  }
  vol.box(14, 4, 17, 35, 5, 20, p.cedarWarm, MAT_MATTE);
  vol.box(14, 11, 11, 35, 13, 26, p.cedarDark, MAT_MATTE);
  vol.box(20, 12, 27, 22, 12, 27, p.gildedGold, MAT_METAL);
  vol.box(27, 12, 27, 29, 12, 27, p.gildedGold, MAT_METAL);

  vol.box(11, 14, 10, 38, 16, 27, p.birchWhite, MAT_MATTE);
  vol.box(15, 16, 15, 34, 16, 22, p.madderRed, MAT_MATTE);
  for (const [cx, cz] of [[11, 10], [36, 10], [11, 25], [36, 25]]) {
    vol.box(cx, 14, cz, cx + 2, 16, cz + 2, p.gildedGold, MAT_METAL);
  }

  vol.box(22, 17, 17, 26, 22, 20, p.sterlingSilver, MAT_METAL);
  vol.box(23, 22, 18, 25, 23, 19, p.gildedGold, MAT_METAL);
  vol.box(17, 17, 17, 19, 19, 19, p.sterlingSilver, MAT_METAL);
  vol.box(29, 17, 17, 31, 19, 19, p.sterlingSilver, MAT_METAL);
  vol.box(23, 17, 12, 27, 18, 15, p.agedBronze, MAT_METAL);

  return vol;
}

function sculptFalconPerchChest(p) {
  const vol = new SteppeVoxelVolume(44, 38, 26, 0.03, 0, PROP_MAT_KEYS);

  vol.box(3, 0, 5, 40, 2, 20, p.cedarDark, MAT_MATTE);
  vol.clearBox(7, 0, 5, 23, 1, 20);

  vol.box(3, 2, 5, 27, 15, 20, p.oxhideLeather, MAT_MATTE);
  vol.box(5, 4, 20, 25, 13, 20, p.birchCarved, MAT_MATTE);
  vol.box(5, 4, 5, 25, 13, 5, p.birchCarved, MAT_MATTE);
  vol.box(7, 5, 21, 13, 6, 21, p.agedBronze, MAT_METAL);
  vol.box(17, 5, 21, 23, 6, 21, p.agedBronze, MAT_METAL);
  vol.box(2, 8, 10, 2, 11, 15, p.agedBronze, MAT_METAL);

  vol.box(3, 15, 5, 27, 17, 20, p.birchWhite, MAT_MATTE);
  vol.box(5, 17, 6, 25, 18, 19, p.birchCarved, MAT_MATTE);
  vol.box(13, 11, 20, 17, 16, 21, p.gildedGold, MAT_METAL);
  vol.set(15, 13, 21, p.turquoiseInlay, MAT_MATTE);
  for (const cx of [3, 26]) {
    for (const cz of [5, 20]) {
      vol.box(cx, 2, cz, cx + 1, 17, cz, p.agedBronze, MAT_METAL);
    }
  }

  vol.box(6, 18, 8, 14, 21, 17, p.madderRed, MAT_MATTE);
  vol.box(19, 18, 10, 23, 20, 14, p.gildedGold, MAT_METAL);

  vol.box(33, 2, 11, 36, 32, 14, p.birchWhite, MAT_MATTE);
  vol.box(27, 10, 12, 33, 13, 13, p.cedarWarm, MAT_MATTE);
  vol.box(30, 13, 12, 33, 16, 13, p.cedarWarm, MAT_MATTE);
  vol.box(27, 32, 11, 41, 34, 14, p.oxhideLeather, MAT_MATTE);
  vol.box(25, 32, 11, 27, 36, 14, p.gildedGold, MAT_METAL);
  vol.box(41, 32, 11, 43, 36, 14, p.gildedGold, MAT_METAL);
  vol.box(34, 23, 14, 35, 32, 15, p.madderRed, MAT_MATTE);

  return vol;
}

function createSteppeFurnishingEntry(spec) {
  const vs = spec.voxelSize ?? 0.03;
  const bounds = Object.freeze({
    min: Object.freeze({ x: -spec.halfW, y: 0, z: -spec.halfD }),
    max: Object.freeze({ x: spec.halfW, y: spec.heightM, z: spec.halfD }),
  });
  const colliders = Object.freeze([
    makeAabbCollider(`${spec.id}_col_body`, spec.id, bounds.min, bounds.max, { tag: `furnishing_${spec.slotType}` }),
  ]);
  const iconRecipe = makeIconRecipe(spec.id, 35, 32);
  const furnishingMeta = Object.freeze({
    functionalSlotType: spec.slotType,
    footprintW: spec.footprintW,
    footprintD: spec.footprintD,
    heightM: spec.heightM,
    requiresFrontAccessClearance: true,
    colliders,
    interactionSockets: spec.interactionSockets,
    contributionSpec: Object.freeze(spec.contributionSpec),
    iconRecipe,
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'furnishing',
    domain: PACK_DOMAIN,
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets: spec.interactionSockets,
    budget: makeVoxelBudget('furnishing', 96, spec.decP, 4800, spec.decV, 2, 2, PROP_MAT_KEYS, vs),
    iconRecipe,
    furnishingMeta,
    createInstance() {
      return new PlaceableInteriorFurnishingBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        functionalSlotType: spec.slotType,
        footprintW: spec.footprintW,
        footprintD: spec.footprintD,
        heightM: spec.heightM,
        voxelSize: vs,
        purchaseCostGp: spec.purchaseCostGp,
        contributionSpec: spec.contributionSpec,
      });
    },
    buildVisual(ctx = {}) {
      const vol = spec.sculptFn(STEPPE_PALETTE);
      return buildSteppeVisualHandle(spec.id, vol, PROP_MAT_KEYS, ctx);
    },
  });
}

/* ============================================================================
 * GROUP 3: 2 Steppe Cultural Garments (`0.020–0.024m`, dual-channel dye + fixed hardware)
 * ========================================================================== */

function sculptSableBrocadeDeel(priHex, secHex) {
  const vol = new SteppeVoxelVolume(28, 31, 18, 0.024, 0, GARMENT_MAT_KEYS);
  const priDark = scaleRgbHex(priHex, 0.84);
  const secLight = scaleRgbHex(secHex, 1.14);
  const membraneCol = (_u, _v, _w, isEdge) => (isEdge ? secHex : priDark);

  vol.sculptThinMembrane(
    { x: 8, y: 13, z: 6 },
    { x: 5, y: 0, z: 6 },
    { x: 5, y: 0, z: 11 },
    { colorFn: membraneCol, matChannel: MAT_MATTE }
  );
  vol.sculptThinMembrane(
    { x: 19, y: 13, z: 6 },
    { x: 22, y: 0, z: 6 },
    { x: 22, y: 0, z: 11 },
    { colorFn: membraneCol, matChannel: MAT_MATTE }
  );

  vol.box(7, 0, 6, 12, 13, 11, priDark, MAT_MATTE);
  vol.box(15, 0, 6, 20, 13, 11, priDark, MAT_MATTE);
  vol.box(8, 13, 6, 19, 25, 11, priHex, MAT_MATTE);

  vol.box(7, 12, 5, 20, 14, 12, secLight, MAT_MATTE);
  vol.box(11, 15, 12, 14, 19, 12, secHex, MAT_MATTE);
  vol.box(13, 19, 12, 16, 24, 12, secHex, MAT_MATTE);

  vol.box(9, 25, 5, 18, 29, 11, secHex, MAT_MATTE);
  vol.clearBox(11, 25, 7, 16, 29, 11);
  vol.box(4, 9, 7, 7, 24, 10, priHex, MAT_MATTE);
  vol.box(20, 9, 7, 23, 24, 10, priHex, MAT_MATTE);
  vol.box(3, 7, 6, 7, 9, 11, secHex, MAT_MATTE);
  vol.box(20, 7, 6, 24, 9, 11, secHex, MAT_MATTE);

  for (const ty of [16, 19, 22]) {
    vol.set(16, ty, 12, STEPPE_PALETTE.sterlingSilver, MAT_METAL);
    vol.set(17, ty, 12, STEPPE_PALETTE.turquoiseInlay, MAT_METAL);
  }
  vol.box(12, 12, 12, 15, 14, 13, STEPPE_PALETTE.gildedGold, MAT_METAL);

  return vol;
}

function sculptUpturnedSteppeBoots(priHex, secHex) {
  const vol = new SteppeVoxelVolume(24, 22, 22, 0.02, 0, GARMENT_MAT_KEYS);
  const priDark = scaleRgbHex(priHex, 0.82);

  for (const bx of [6, 17]) {
    vol.box(bx - 2, 0, 4, bx + 2, 1, 14, STEPPE_PALETTE.darkIron, MAT_METAL);
    vol.box(bx - 2, 1, 4, bx + 2, 5, 15, priDark, MAT_MATTE);
    vol.box(bx - 1, 2, 15, bx + 1, 5, 18, priHex, MAT_MATTE);
    vol.box(bx - 1, 4, 18, bx + 1, 7, 19, secHex, MAT_MATTE);

    vol.box(bx - 2, 5, 5, bx + 2, 16, 11, priHex, MAT_MATTE);
    vol.box(bx - 3, 16, 4, bx + 3, 20, 12, secHex, MAT_MATTE);
    vol.box(bx, 18, 12, bx, 21, 13, secHex, MAT_MATTE);
    vol.box(bx, 7, 11, bx, 16, 12, secHex, MAT_MATTE);
    vol.clearBox(bx - 1, 8, 6, bx + 1, 21, 10);

    const outerX = bx < 12 ? bx - 3 : bx + 3;
    vol.box(outerX, 3, 7, outerX, 6, 10, STEPPE_PALETTE.gildedGold, MAT_METAL);
  }
  return vol;
}

function createSteppeGarmentEntry(spec) {
  const clearanceByRegion = {};
  for (const reg of spec.bodyMask) {
    clearanceByRegion[reg] = spec.shellOffsetMeters;
  }
  const iconRecipe = makeIconRecipe(spec.id, 34, 24);
  const garmentMeta = Object.freeze({
    slot: spec.slot,
    shellLayer: spec.shellLayer,
    shellOffsetMeters: spec.shellOffsetMeters,
    bodyMask: Object.freeze([...spec.bodyMask]),
    preserveMask: Object.freeze([...spec.preserveMask]),
    requiredBones: Object.freeze([...spec.requiredBones]),
    clearanceByRegion: Object.freeze(clearanceByRegion),
    incompatibleTags: Object.freeze([...spec.incompatibleTags]),
    dyeChannels: Object.freeze({ primary: true, secondary: true, hardwareFixed: true }),
    defaultPrimaryDyeId: spec.defaultPrimaryDyeId,
    defaultSecondaryDyeId: spec.defaultSecondaryDyeId,
    collectionId: 'chile_steppe_nomad',
    acquisitionChannels: Object.freeze(['steppe_khanate_tailor', 'royal_coaching_exchange']),
    iconRecipe,
  });

  const bounds = Object.freeze({
    min: Object.freeze({ x: -spec.halfW, y: 0, z: -spec.halfD }),
    max: Object.freeze({ x: spec.halfW, y: spec.heightM, z: spec.halfD }),
  });
  const colliders = Object.freeze([
    makeAabbCollider(`${spec.id}_col_pickup`, spec.id, bounds.min, bounds.max, {
      layerMask: 0,
      isTrigger: true,
      tag: `garment_${spec.slot}`,
    }),
  ]);

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'garment',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget: makeVoxelBudget('garment', 84, spec.decP, 4200, spec.decV, 2, 2, GARMENT_MAT_KEYS, spec.voxelSize),
    iconRecipe,
    garmentMeta,
    createInstance() {
      return new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: 'D',
      });
    },
    buildVisual(ctx = {}) {
      const priHex = parseDyeHex(ctx && ctx.primaryDyeHex, spec.defaultPrimaryHex);
      const secHex = parseDyeHex(ctx && ctx.secondaryDyeHex, spec.defaultSecondaryHex);
      const vol = spec.sculptFn(priHex, secHex);
      return buildSteppeVisualHandle(spec.id, vol, GARMENT_MAT_KEYS, ctx, {
        isGarment: true,
        primaryDyeHex: priHex,
        secondaryDyeHex: secHex,
      });
    },
  });
}

/* ============================================================================
 * GROUP 4: 2 Steppe Weapons & Musical Instruments (`0.016m` V2 Sculpted)
 * ========================================================================== */

function sculptTurkicCavalrySabre(p) {
  const vol = new SteppeVoxelVolume(14, 60, 18, 0.016, 0, PROP_MAT_KEYS);
  vol.box(5, 0, 6, 8, 4, 10, p.gildedGold, MAT_METAL);
  vol.set(5, 2, 10, p.turquoiseInlay, MAT_METAL);
  vol.set(8, 2, 10, p.turquoiseInlay, MAT_METAL);
  vol.box(6, 1, 4, 7, 5, 5, p.madderRed, MAT_MATTE);

  vol.box(5, 4, 7, 8, 13, 9, p.oxhideLeather, MAT_MATTE);
  vol.box(5, 7, 6, 8, 8, 10, p.agedBronze, MAT_METAL);
  vol.box(5, 10, 6, 8, 11, 10, p.agedBronze, MAT_METAL);
  vol.box(5, 13, 3, 8, 15, 13, p.gildedGold, MAT_METAL);
  vol.box(5, 11, 2, 8, 13, 4, p.gildedGold, MAT_METAL);
  vol.box(5, 15, 12, 8, 17, 14, p.gildedGold, MAT_METAL);

  for (let i = 0; i <= 42; i += 1) {
    const vy = 16 + i;
    const t = i / 42;
    const curveZ = 7 + Math.round(t * t * 5.2);
    const widthZ = t < 0.8 ? 4 : Math.max(1, Math.round((1 - t) * 18));
    vol.box(6, vy, curveZ, 7, vy, curveZ + Math.max(0, widthZ - 2), p.darkIron, MAT_METAL);
    vol.set(6, vy, curveZ + widthZ - 1, p.sterlingSilver, MAT_METAL);
    if (i >= 3 && i <= 27 && i % 4 === 0) {
      vol.set(7, vy, curveZ + 1, p.gildedGold, MAT_METAL);
    }
  }
  return vol;
}

function sculptSteppeTobshuur(p) {
  const vol = new SteppeVoxelVolume(22, 56, 12, 0.016, 0, PROP_MAT_KEYS);
  vol.box(9, 0, 5, 12, 1, 7, p.agedBronze, MAT_METAL);
  for (let y = 2; y <= 20; y += 1) {
    const halfW = y <= 13 ? 7 : Math.max(3, 7 - Math.floor((y - 13) * 0.6));
    vol.box(11 - halfW, y, 4, 10 + halfW, y, 8, p.birchWhite, MAT_MATTE);
    if (y >= 3 && y <= 18) {
      vol.set(11 - halfW, y, 8, p.madderRed, MAT_MATTE);
      vol.set(10 + halfW, y, 8, p.madderRed, MAT_MATTE);
    }
  }
  vol.clearBox(9, 10, 7, 12, 13, 8);
  vol.box(8, 6, 8, 13, 7, 9, p.cedarDark, MAT_MATTE);
  vol.box(8, 15, 8, 13, 16, 8, p.steppeOchre, MAT_MATTE);

  vol.box(9, 21, 5, 12, 46, 7, p.birchCarved, MAT_MATTE);
  for (let fy = 24; fy <= 42; fy += 4) {
    vol.box(9, fy, 7, 12, fy, 7, p.agedBronze, MAT_METAL);
  }
  vol.box(6, 46, 5, 15, 48, 6, p.cedarDark, MAT_MATTE);
  vol.box(9, 47, 5, 12, 53, 8, p.cedarDark, MAT_MATTE);
  vol.box(9, 50, 8, 12, 53, 10, p.birchWhite, MAT_MATTE);
  vol.box(9, 53, 6, 12, 55, 8, p.gildedGold, MAT_METAL);

  vol.box(10, 7, 9, 10, 46, 9, p.sterlingSilver, MAT_METAL);
  vol.box(11, 7, 9, 11, 46, 9, p.sterlingSilver, MAT_METAL);

  return vol;
}

function createSteppeWeaponOrInstrumentEntry(spec) {
  const vs = spec.voxelSize ?? 0.016;
  const bounds = Object.freeze({
    min: Object.freeze({ x: -spec.halfW, y: 0, z: -spec.halfD }),
    max: Object.freeze({ x: spec.halfW, y: spec.heightM, z: spec.halfD }),
  });
  const clearanceCollider = makeAabbCollider(`${spec.id}_col_body`, spec.id, bounds.min, bounds.max, {
    layerMask: 2,
    tag: 'weapon_tool_body',
  });
  const colliders = Object.freeze([clearanceCollider]);

  const primaryGrip = createSocketTransform(
    `${spec.id}_primary_grip`,
    spec.primaryParentBone,
    spec.primaryPos,
    spec.primaryEuler
  );
  const stowGrip = createSocketTransform(
    `${spec.id}_stow_grip`,
    spec.stowParentBone,
    spec.stowPos,
    spec.stowEuler
  );
  const secondaryGrip = spec.secondarySocket
    ? createSocketTransform(
        `${spec.id}_secondary_grip`,
        spec.secondaryParentBone,
        spec.secondaryPos,
        spec.secondaryEuler
      )
    : undefined;

  const attachmentBase = {
    primarySocket: spec.primarySocket,
    primaryGrip,
    stowSocket: spec.stowSocket,
    stowGrip,
    inheritScale: false,
    clearanceShapes: colliders,
    exclusiveChannels: Object.freeze([...spec.exclusiveChannels]),
  };
  if (spec.secondarySocket) {
    attachmentBase.secondarySocket = spec.secondarySocket;
    attachmentBase.secondaryGrip = secondaryGrip;
  }
  const attachmentProfile = Object.freeze(attachmentBase);

  const interactionSockets = Object.freeze([
    createInteractionSocket(
      spec.id,
      'pickup_equip',
      spec.actionId,
      { x: 0, y: spec.primaryPos.y, z: 0 },
      { x: 0, y: 0, z: 0.5 },
      0,
      0,
      'hand.R'
    ),
  ]);

  const iconRecipe = makeIconRecipe(spec.id, 32, 24);

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'weapon_tool',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    attachmentProfile,
    budget: makeVoxelBudget('weapon_tool', 64, spec.decP, 3000, spec.decV, 2, 2, PROP_MAT_KEYS, vs),
    iconRecipe,
    createInstance() {
      return new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: spec.guildRank,
      });
    },
    buildVisual(ctx = {}) {
      const vol = spec.sculptFn(STEPPE_PALETTE);
      return buildSteppeVisualHandle(spec.id, vol, PROP_MAT_KEYS, ctx, {
        attachmentProfile,
      });
    },
  });
}

/* ============================================================================
 * GROUP 5: 2 Golden-Tent Feast & Tableware Dishes (`0.015–0.016m`, 1 DrawCall, <= 2200v)
 * ========================================================================== */

function sculptWholeRoastLambTray(p) {
  const vol = new SteppeVoxelVolume(28, 15, 20, 0.016, 0, CULINARY_SINGLE_MAT_KEY);
  vol.box(5, 0, 4, 22, 1, 14, p.agedBronze, MAT_MATTE);
  vol.box(4, 1, 3, 23, 3, 15, p.gildedGold, MAT_MATTE);
  vol.box(6, 2, 5, 21, 3, 13, p.agedBronze, MAT_MATTE);
  vol.box(2, 2, 8, 4, 3, 10, p.agedBronze, MAT_MATTE);
  vol.box(23, 2, 8, 25, 3, 10, p.agedBronze, MAT_MATTE);

  vol.box(7, 0, 17, 20, 1, 18, p.cedarDark, MAT_MATTE);
  vol.box(8, 1, 17, 12, 2, 18, p.birchWhite, MAT_MATTE);
  vol.box(12, 1, 17, 19, 2, 18, p.sterlingSilver, MAT_MATTE);

  vol.box(6, 2, 5, 21, 3, 13, p.herbGreen, MAT_MATTE);
  vol.box(7, 3, 6, 20, 5, 12, p.roastMeat, MAT_MATTE);
  vol.box(8, 6, 6, 19, 9, 12, p.roastCrust, MAT_MATTE);
  vol.box(10, 10, 7, 17, 11, 11, p.roastGlaze, MAT_MATTE);
  for (const rx of [9, 13, 17]) {
    vol.box(rx, 7, 4, rx + 1, 12, 5, p.feltCream, MAT_MATTE);
    vol.box(rx, 7, 13, rx + 1, 12, 14, p.feltCream, MAT_MATTE);
  }
  return vol;
}

function sculptSilverBirchKumisBowl(p) {
  const vol = new SteppeVoxelVolume(20, 14, 18, 0.015, 0, CULINARY_SINGLE_MAT_KEY);
  vol.box(3, 0, 3, 16, 1, 14, p.madderRed, MAT_MATTE);
  vol.box(4, 0, 2, 15, 1, 15, p.steppeOchre, MAT_MATTE);
  vol.box(14, 1, 12, 17, 3, 14, p.feltWarm, MAT_MATTE);

  vol.box(6, 1, 5, 13, 2, 12, p.sterlingSilver, MAT_MATTE);
  vol.octagonalWall(9, 8, 3, 6, 5, 5, 2, p.birchWhite, MAT_MATTE);
  vol.octagonalWall(9, 8, 6, 8, 6, 6, 2, p.birchCarved, MAT_MATTE);
  vol.octagonalWall(9, 8, 9, 10, 6, 6, 2, p.sterlingSilver, MAT_MATTE);

  vol.box(5, 3, 4, 13, 8, 12, p.kumisCream, MAT_MATTE);
  vol.box(7, 8, 7, 11, 9, 10, p.steppeOchre, MAT_MATTE);
  vol.box(10, 9, 7, 18, 11, 9, p.sterlingSilver, MAT_MATTE);

  return vol;
}

function createSteppeDishEntry(spec) {
  const bounds = Object.freeze({
    min: Object.freeze({ x: -spec.halfW, y: 0, z: -spec.halfD }),
    max: Object.freeze({ x: spec.halfW, y: spec.heightM, z: spec.halfD }),
  });
  const colliders = Object.freeze([
    makeAabbCollider(`${spec.id}_col_dish`, spec.id, bounds.min, bounds.max, {
      layerMask: 0,
      isTrigger: true,
      tag: 'culinary_dish',
    }),
  ]);
  const iconRecipe = makeIconRecipe(spec.id, 36, 34);

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'dish_tableware',
    domain: PACK_DOMAIN,
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget: makeVoxelBudget('dish_tableware', 48, spec.decP, 2400, spec.decV, 1, 1, CULINARY_SINGLE_MAT_KEY, spec.voxelSize),
    iconRecipe,
    createInstance() {
      return new MonsterCulinaryIngredientAndDishBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        entryKind: spec.entryKind,
        cookwareAndHeatSpec: {
          cookwareType: spec.cookwareType,
          heatLevel: spec.heatLevel,
          cookDurationSec: 18,
        },
        nutritionAndBuffs: spec.nutritionAndBuffs,
        defaultTastingLineZh: spec.tastingLineZh,
      });
    },
    buildVisual(ctx = {}) {
      const vol = spec.sculptFn(STEPPE_PALETTE);
      return buildSteppeVisualHandle(spec.id, vol, CULINARY_SINGLE_MAT_KEY, ctx);
    },
  });
}

/* ============================================================================
 * GROUP 6: 1 Sacred Steppe Relic (`0.015m` Paiza) & 1 Fauna (`0.052m` Wild Mustang)
 * ========================================================================== */

function sculptSkywolfGoldenPaiza(p) {
  const vol = new SteppeVoxelVolume(22, 34, 16, 0.015, 0, PROP_MAT_KEYS);
  vol.box(3, 0, 3, 18, 1, 12, p.cedarDark, MAT_MATTE);
  for (const [cx, cz] of [[3, 3], [17, 3], [3, 11], [17, 11]]) {
    vol.box(cx, 0, cz, cx + 1, 1, cz + 1, p.gildedGold, MAT_METAL);
  }
  vol.box(4, 2, 4, 17, 3, 11, p.cedarWarm, MAT_MATTE);
  vol.box(9, 2, 11, 12, 3, 12, p.gildedGold, MAT_METAL);
  vol.box(5, 4, 5, 16, 4, 10, p.madderRed, MAT_MATTE);

  vol.box(7, 5, 7, 14, 27, 8, p.gildedGold, MAT_METAL);
  vol.box(6, 7, 7, 15, 25, 8, p.gildedGold, MAT_METAL);
  vol.box(6, 7, 6, 15, 25, 6, p.agedBronze, MAT_METAL);

  vol.box(8, 15, 9, 13, 22, 9, p.agedBronze, MAT_METAL);
  vol.box(9, 14, 9, 12, 17, 10, p.gildedGold, MAT_METAL);
  vol.box(8, 22, 9, 9, 24, 9, p.agedBronze, MAT_METAL);
  vol.box(12, 22, 9, 13, 24, 9, p.agedBronze, MAT_METAL);
  vol.set(9, 20, 10, p.turquoiseInlay, MAT_METAL);
  vol.set(12, 20, 10, p.turquoiseInlay, MAT_METAL);
  vol.box(9, 8, 9, 12, 12, 9, p.sterlingSilver, MAT_METAL);

  vol.box(8, 28, 7, 13, 32, 8, p.darkIron, MAT_METAL);
  vol.clearBox(9, 29, 7, 12, 31, 8);
  vol.box(4, 5, 7, 5, 20, 8, p.madderRed, MAT_MATTE);
  vol.box(4, 20, 7, 6, 21, 8, p.steppeOchre, MAT_MATTE);

  return vol;
}

function sculptSteppeWildMustang(p) {
  const vol = new SteppeVoxelVolume(18, 34, 38, 0.052, 0, FAUNA_MAT_KEYS);

  for (const lx of [5, 11]) {
    vol.box(lx, 0, 23, lx + 1, 1, 25, p.mustangHoof, MAT_METAL);
    vol.box(lx, 2, 22, lx + 1, 2, 23, p.mustangMane, MAT_MATTE);
    vol.box(lx, 2, 23, lx + 1, 7, 25, p.mustangDark, MAT_MATTE);
    vol.box(lx, 7, 24, lx + 1, 9, 26, p.mustangCoat, MAT_MATTE);
    vol.box(lx, 9, 22, lx + 1, 14, 25, p.mustangCoat, MAT_MATTE);

    vol.box(lx, 0, 9, lx + 1, 1, 11, p.mustangHoof, MAT_METAL);
    vol.box(lx, 2, 8, lx + 1, 2, 9, p.mustangMane, MAT_MATTE);
    vol.box(lx, 2, 9, lx + 1, 7, 11, p.mustangDark, MAT_MATTE);
    vol.box(lx, 7, 7, lx + 1, 10, 10, p.mustangDark, MAT_MATTE);
    vol.box(lx, 10, 9, lx + 1, 15, 13, p.mustangCoat, MAT_MATTE);
  }

  vol.sculptTaperedSpine(
    [
      { x: 8.5, y: 17, z: 10, rx: 3.4, ry: 3.3, rz: 3.5, color: p.mustangCoat },
      { x: 8.5, y: 17.2, z: 17, rx: 3.8, ry: 3.7, rz: 4.2, color: p.mustangLight },
      { x: 8.5, y: 18.0, z: 24, rx: 3.6, ry: 3.8, rz: 3.6, color: p.mustangCoat },
      { x: 8.5, y: 23.5, z: 28, rx: 2.3, ry: 2.8, rz: 2.5, color: p.mustangCoat },
      { x: 8.5, y: 27.5, z: 31, rx: 1.9, ry: 2.2, rz: 2.1, color: p.mustangCoat },
    ],
    { matChannel: MAT_MATTE, stepsPerSeg: 6 }
  );
  vol.box(8, 20, 9, 9, 21, 23, p.mustangMane, MAT_MATTE);
  vol.box(8, 22, 24, 9, 28, 28, p.mustangMane, MAT_MATTE);
  vol.box(8, 27, 27, 9, 31, 31, p.mustangMane, MAT_MATTE);

  vol.box(7, 26, 30, 10, 30, 33, p.mustangCoat, MAT_MATTE);
  vol.box(7, 24, 33, 10, 28, 36, p.mustangLight, MAT_MATTE);
  vol.box(8, 24, 35, 9, 26, 36, p.mustangDark, MAT_MATTE);
  vol.box(8, 27, 32, 9, 30, 35, p.feltCream, MAT_MATTE);
  vol.set(6, 28, 32, p.darkIron, MAT_METAL);
  vol.set(6, 28, 31, p.feltCream, MAT_MATTE);
  vol.set(11, 28, 32, p.darkIron, MAT_METAL);
  vol.set(11, 28, 31, p.feltCream, MAT_MATTE);
  vol.box(7, 30, 30, 7, 33, 31, p.mustangCoat, MAT_MATTE);
  vol.box(10, 30, 30, 10, 33, 31, p.mustangCoat, MAT_MATTE);

  vol.sculptTaperedSpine(
    [
      { x: 8.5, y: 18, z: 7, r: 1.3, color: p.mustangMane },
      { x: 8.5, y: 13, z: 4, r: 1.6, color: p.mustangMane },
      { x: 8.5, y: 7, z: 2, r: 1.1, color: p.mustangMane },
    ],
    { matChannel: MAT_MATTE, stepsPerSeg: 6 }
  );

  return vol;
}

function createSkywolfPaizaEntry() {
  const id = 'c3_sk_relic_skywolf_golden_paiza_tally';
  const bounds = Object.freeze({
    min: Object.freeze({ x: -0.17, y: 0, z: -0.12 }),
    max: Object.freeze({ x: 0.17, y: 0.51, z: 0.12 }),
  });
  const colliders = Object.freeze([
    makeAabbCollider(`${id}_col_relic`, id, bounds.min, bounds.max, {
      layerMask: 0,
      isTrigger: true,
      tag: 'khanate_paiza_relic',
    }),
  ]);
  const iconRecipe = makeIconRecipe(id, 28, 22);

  return Object.freeze({
    id,
    name: '金帐大汗苍狼金牌通行符',
    nameEn: 'Golden-Tent Great Khan Skywolf Gold Paiza Tally',
    lore: '敕勒金帐大汗亲赐的八角纯金苍狼虎符牌，正面高浮雕绿松石双目咆哮苍狼与古突厥敕令，持牌者可于草原全境驿站免费换乘千里驿马并获怯薛护卫。',
    category: 'relic',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze(['cultures', 'steppe_nomad', 'relic', 'golden_paiza', 'skywolf', 'rank_a']),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget: makeVoxelBudget('relic', 72, 36, 3600, 2400, 2, 2, PROP_MAT_KEYS, 0.015),
    iconRecipe,
    createInstance() {
      return new IsekaiRelicAndGuildArtifactBase({
        id,
        name: '金帐大汗苍狼金牌通行符',
        nameEn: 'Golden-Tent Great Khan Skywolf Gold Paiza Tally',
        lore: '金帐汗庭最高礼遇的苍狼黄金驿传通行牌。',
        icon: iconRecipe.recipeId,
        tags: ['cultures', 'steppe_nomad', 'relic', 'golden_paiza'],
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: 'A',
        appraisalDifficultyDc: 16,
        revealedTrueState: {
          trueNameZh: '金帐大汗苍狼金牌通行符',
          alignmentAspect: 'blessed',
          trueRarity: 'epic',
          passivePowers: ['khanate_free_relay_mount', 'steppe_patrol_safe_conduct'],
        },
      });
    },
    buildVisual(ctx = {}) {
      const vol = sculptSkywolfGoldenPaiza(STEPPE_PALETTE);
      return buildSteppeVisualHandle(id, vol, PROP_MAT_KEYS, ctx);
    },
  });
}

function createSteppeWildMustangEntry() {
  const id = 'c3_sk_fauna_steppe_wild_mustang';
  const plainName = '草原野骏马';
  const vs = 0.052;
  const nameCheck = validatePlainNaturalFaunaName(plainName);
  if (!nameCheck.valid) {
    throw new Error(`Plain fauna naming check failed for ${plainName}: ${nameCheck.reason}`);
  }

  const bounds = Object.freeze({
    min: Object.freeze({ x: -0.52, y: 0, z: -1.08 }),
    max: Object.freeze({ x: 0.52, y: 1.82, z: 1.08 }),
  });
  const colliders = Object.freeze([
    makeAabbCollider(`${id}_col_body`, id, { x: -0.42, y: 0, z: -0.96 }, { x: 0.42, y: 1.7, z: 0.96 }, {
      layerMask: 4,
      tag: 'fauna_quadruped_body',
    }),
  ]);
  const sockets = Object.freeze([
    createSocketTransform(`${id}_saddle_mount`, 'spine', { x: 0, y: 1.18, z: 0.05 }, [0, 0, 0]),
    createSocketTransform(`${id}_bridle_head`, 'head', { x: 0, y: 1.54, z: 0.88 }, [0, 0, 0]),
  ]);
  const creatureMeta = Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: vs,
    sockets,
    colliders,
    plainNamingVerified: true,
    animateStates: Object.freeze(['idle', 'graze', 'trot', 'gallop', 'alert']),
  });
  const iconRecipe = makeIconRecipe(id, 42, 24);

  return Object.freeze({
    id,
    name: plainName,
    nameEn: 'Steppe Wild Mustang',
    lore: '驰骋于敕勒苍风草原的枣骝野骏马，背生深色鳗脊线，四肢筋骨强健耐寒耐旱，常结成小群在晨昏溪畔饮水奔跃。',
    category: 'fauna',
    domain: PACK_DOMAIN,
    baseClass: 'NaturalFaunaSizeTierArchetypeBase',
    tags: Object.freeze(['cultures', 'steppe_nomad', 'fauna', 'large_beast', 'mustang', 'equine']),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget: makeVoxelBudget('fauna', 120, 56, 6000, 4800, 3, 2, FAUNA_MAT_KEYS, vs),
    iconRecipe,
    creatureMeta,
    createInstance() {
      return new NaturalFaunaSizeTierArchetypeBase({
        id,
        name: plainName,
        nameEn: 'Steppe Wild Mustang',
        lore: '驰骋于敕勒苍风草原的枣骝野骏马。',
        icon: iconRecipe.recipeId,
        tags: ['cultures', 'steppe_nomad', 'fauna', 'large_beast', 'mustang'],
        rigCategory: 'quadruped',
        sizeTier: 'large_beast',
        bodySizeM: 2.08,
        voxelSize: vs,
        habitatMedium: 'terrestrial',
        dietType: 'herbivore',
      });
    },
    buildVisual(ctx = {}) {
      const vol = sculptSteppeWildMustang(STEPPE_PALETTE);
      return buildSteppeVisualHandle(id, vol, FAUNA_MAT_KEYS, ctx);
    },
  });
}

/* ============================================================================
 * Assemble All 12 Steppe Nomad Khanate Cultural Entries
 * ========================================================================== */

export const STEPPE_KHANATE_ENTRIES = Object.freeze(
  [
  // 1-2: Buildings (`voxelSizeMeters = 0.11m`, `-2.2m` plinth, `doorClearWidthM = 1.76m >= 1.6m`)
  createSteppeBuildingEntry({
    ownerNum: 701,
    id: 'c3_sk_bld_golden_horn_council_pavilion',
    name: '金帐白桦木廊议事大毡殿',
    nameEn: 'Golden-Horn White-Birch Colonnade Council Ger Pavilion',
    lore: '敕勒草原诸部会盟的合院式大金帐毡殿，外围环绕雕花白桦木柱回廊与茜草红羊毛围屏，中央厚毛毡阶梯八角穹庐顶高耸鎏金牛角日轮脊饰。',
    buildingRole: 'khanate_council_pavilion',
    massingTopology: 'courtyard_compound',
    halfW: 5.2,
    halfD: 4.8,
    wallHeightM: 3.63,
    maxTopY: 7.4,
    floorElevationsM: [0, 2.64],
    doorClearWidthM: 1.76,
    doorClearHeightM: 2.42,
    decP: 230,
    decV: 16000,
    tags: ['cultures', 'steppe_nomad', 'building', 'ger_pavilion', 'stepped_octagonal_ger_roof', 'courtyard_compound'],
    sculptFn: sculptGoldenHornCouncilPavilion,
    interactionSockets: Object.freeze([
      createInteractionSocket('c3_sk_bld_golden_horn_council_pavilion', 'khan_hearth_dais', 'attend_steppe_kurultai', { x: 0, y: 0, z: -1.4 }),
      createInteractionSocket('c3_sk_bld_golden_horn_council_pavilion', 'birch_gallery_overlook', 'observe_council_hearth', { x: 2.0, y: 2.64, z: 1.1 }),
    ]),
  }),
  createSteppeBuildingEntry({
    ownerNum: 702,
    id: 'c3_sk_bld_falconer_relay_horse_station',
    name: '草原海东青驿马换乘大棚',
    nameEn: 'Steppe Gyrfalcon and Relay-Horse Exchange Station',
    lore: '金帐汗庭官道每隔百里设立的L形白桦毡顶驿马站，主帐供信使饮热奶茶换乘快马，东翼为防风系马长廊，西北耸立二层驯鹰师海东青栖楼。',
    buildingRole: 'steppe_relay_horse_station',
    massingTopology: 'L_wing',
    halfW: 5.0,
    halfD: 4.6,
    wallHeightM: 3.41,
    maxTopY: 7.2,
    floorElevationsM: [0, 2.53],
    doorClearWidthM: 1.76,
    doorClearHeightM: 2.42,
    decP: 215,
    decV: 15800,
    tags: ['cultures', 'steppe_nomad', 'building', 'relay_station', 'falconry_tower', 'L_wing'],
    sculptFn: sculptFalconerRelayStation,
    interactionSockets: Object.freeze([
      createInteractionSocket('c3_sk_bld_falconer_relay_horse_station', 'relay_dispatch_hearth', 'present_paiza_for_mount', { x: -1.1, y: 0, z: -0.8 }),
      createInteractionSocket('c3_sk_bld_falconer_relay_horse_station', 'falcon_loft_roost', 'dispatch_courier_falcon', { x: -1.9, y: 2.53, z: -1.1 }),
    ]),
  }),

  // 3-4: Interior Furnishings
  createSteppeFurnishingEntry({
    id: 'c3_sk_furn_madder_carpet_low_feast_table',
    name: '茜草织毯雕花白桦矮脚宴案',
    nameEn: 'Madder-Carpet Carved White-Birch Low Feast Table',
    lore: '铺设于茜草红几何羊毛织毯中央的雕花白桦卷足矮脚宴案，四角包镶鎏金铜饰，四面配厚实羊毛坐垫供四名宾客盘膝共饮。',
    slotType: 'dining_table',
    footprintW: 3,
    footprintD: 2,
    voxelSize: 0.016,
    halfW: 0.41,
    halfD: 0.31,
    heightM: 0.39,
    purchaseCostGp: 38,
    decP: 52,
    decV: 3600,
    contributionSpec: {
      comfortScoreDelta: 5,
      displaySlotCapacity: 2,
      storageSlotCapacity: 0,
      customerSeatCapacity: 4,
      lightRadiusM: 0,
    },
    tags: ['cultures', 'steppe_nomad', 'furnishing', 'dining_table', 'madder_carpet', 'white_birch'],
    sculptFn: sculptMadderFeastTable,
    interactionSockets: Object.freeze([
      createInteractionSocket('c3_sk_furn_madder_carpet_low_feast_table', 'seat_north', 'sit_steppe_feast', { x: 0, y: 0, z: -0.24 }, { x: 0, y: 0, z: -0.35 }, 0),
      createInteractionSocket('c3_sk_furn_madder_carpet_low_feast_table', 'seat_south', 'sit_steppe_feast', { x: 0, y: 0, z: 0.24 }, { x: 0, y: 0, z: 0.35 }, 3.141593),
      createInteractionSocket('c3_sk_furn_madder_carpet_low_feast_table', 'seat_west', 'sit_steppe_feast', { x: -0.34, y: 0, z: 0 }, { x: -0.35, y: 0, z: 0 }, 1.570796),
      createInteractionSocket('c3_sk_furn_madder_carpet_low_feast_table', 'seat_east', 'sit_steppe_feast', { x: 0.34, y: 0, z: 0 }, { x: 0.35, y: 0, z: 0 }, -1.570796),
    ]),
  }),
  createSteppeFurnishingEntry({
    id: 'c3_sk_furn_carved_eagle_falcon_perch_chest',
    name: `错金猎鹰栖架储物皮箱组合`,
    nameEn: 'Gold-Inlaid Gyrfalcon Perch and Oxhide Saddle-Chest',
    lore: '随驼队迁徙亦可稳固安放的铜钉熟牛皮白桦衣箱，箱侧一体榫接缠革白桦T字猎鹰栖架，横木两端嵌错金鹰首并垂系红革脚绊。',
    slotType: 'storage_chest',
    footprintW: 2,
    footprintD: 1,
    voxelSize: 0.03,
    halfW: 0.68,
    halfD: 0.42,
    heightM: 1.15,
    purchaseCostGp: 46,
    decP: 54,
    decV: 3800,
    contributionSpec: {
      comfortScoreDelta: 3,
      displaySlotCapacity: 1,
      storageSlotCapacity: 14,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    tags: ['cultures', 'steppe_nomad', 'furnishing', 'storage_chest', 'falcon_perch', 'oxhide'],
    sculptFn: sculptFalconPerchChest,
    interactionSockets: Object.freeze([
      createInteractionSocket('c3_sk_furn_carved_eagle_falcon_perch_chest', 'open_saddle_chest', 'open_storage_chest', { x: -0.2, y: 0, z: 0.42 }, { x: 0, y: 0, z: 0.45 }, 3.141593),
      createInteractionSocket('c3_sk_furn_carved_eagle_falcon_perch_chest', 'tend_falcon_perch', 'inspect_falcon_perch', { x: 0.38, y: 0, z: 0.42 }, { x: 0, y: 0, z: 0.45 }, 3.141593),
    ]),
  }),

  // 5-6: Cultural Garments
  createSteppeGarmentEntry({
    id: 'c3_sk_garment_sable_trim_brocade_deel',
    name: '金帐紫貂领织锦骑射长袍',
    nameEn: 'Golden-Tent Sable-Collared Brocade Riding Deel',
    lore: '金帐王庭贵胄与那颜亲卫穿用的右衽斜襟织锦德勒长袍，领口与马蹄袖滚有厚实紫貂毛边，斜襟缀银镶绿松石盘扣，下摆开骑射侧衩。',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.026,
    defaultPrimaryDyeId: 'dye_steppe_madder_brocade',
    defaultSecondaryDyeId: 'dye_sable_dark_fur',
    defaultPrimaryHex: 0x8c322b,
    defaultSecondaryHex: 0x3b2a20,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'NECK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['spine', 'chest', 'neck', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'],
    incompatibleTags: ['heavy_plate_cuirass_overcoat'],
    halfW: 0.36,
    halfD: 0.22,
    heightM: 0.74,
    voxelSize: 0.024,
    decP: 58,
    decV: 2400,
    tags: ['cultures', 'steppe_nomad', 'garment', 'upper_outfit', 'chile', 'deel', 'riding_robe'],
    sculptFn: sculptSableBrocadeDeel,
  }),
  createSteppeGarmentEntry({
    id: 'c3_sk_garment_upturned_steppe_riding_boots',
    name: '草原云纹翘尖牛皮马靴',
    nameEn: 'Steppe Cloud-Appliqued Upturned-Toe Leather Riding Boots',
    lore: '靴尖高高上翘以示敬惜草原牧草根系的传统厚牛皮马靴，靴筒贴缝卷云彩革纹样，脚踝外侧镶有防铁镫磨损的鎏金护片。',
    slot: 'footwear_shoes',
    shellLayer: 2,
    shellOffsetMeters: 0.022,
    defaultPrimaryDyeId: 'dye_oxhide_chestnut_leather',
    defaultSecondaryDyeId: 'dye_safflower_cloud_trim',
    defaultPrimaryHex: 0x5c3a24,
    defaultSecondaryHex: 0xb85235,
    bodyMask: ['FOOT_L', 'FOOT_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: [],
    requiredBones: ['shin.L', 'shin.R', 'foot.L', 'foot.R'],
    incompatibleTags: ['sabatons_heavy_iron'],
    halfW: 0.25,
    halfD: 0.22,
    heightM: 0.44,
    voxelSize: 0.02,
    decP: 46,
    decV: 2400,
    tags: ['cultures', 'steppe_nomad', 'garment', 'footwear_shoes', 'chile', 'upturned_boots'],
    sculptFn: sculptUpturnedSteppeBoots,
  }),

  // 7-8: Weapon & Musical Instrument
  createSteppeWeaponOrInstrumentEntry({
    id: 'c3_sk_wep_turkic_inlaid_cavalry_sabre',
    name: '汗庭错金狼首弧刃马刀',
    nameEn: 'Khanate Gold-Inlaid Wolf-Pommel Cavalry Sabre',
    lore: '金帐怯薛铁骑马上劈砍专用的微弯单刃百炼钢马刀，血槽脊背嵌有错金云雷符文，配S形鎏金格护手与绿松石眼苍狼首刀首。',
    primarySocket: 'grip.R',
    primaryParentBone: 'hand.R',
    primaryPos: { x: 0, y: 0.14, z: 0 },
    primaryEuler: [1.570796, 0, 0],
    stowSocket: 'belt.L',
    stowParentBone: 'pelvis',
    stowPos: { x: -0.18, y: -0.04, z: 0.02 },
    stowEuler: [0.42, 0, -0.25],
    exclusiveChannels: ['HAND_R', 'BACK_LEFT'],
    actionId: 'equip_cavalry_sabre',
    guildRank: 'C',
    voxelSize: 0.016,
    halfW: 0.11,
    halfD: 0.16,
    heightM: 0.96,
    decP: 42,
    decV: 2500,
    tags: ['cultures', 'steppe_nomad', 'weapon_tool', 'sabre', 'cavalry_weapon', 'wolf_pommel'],
    sculptFn: sculptTurkicCavalrySabre,
  }),
  createSteppeWeaponOrInstrumentEntry({
    id: 'c3_sk_inst_steppe_two_string_tobshuur',
    name: '草原彩绘白桦双弦弹拨托布秀尔',
    nameEn: 'Steppe Painted White-Birch Two-String Tobshuur Lute',
    lore: '草原史诗说唱艺人江格尔奇随身弹奏的梯形白桦共鸣箱双弦琴，面板彩绘茜草盘长吉祥结，琴首精雕昂首骏马并镀金鬃饰。',
    primarySocket: 'grip.L',
    primaryParentBone: 'hand.L',
    primaryPos: { x: 0, y: 0.48, z: 0.02 },
    primaryEuler: [0.25, 0, -0.58],
    secondarySocket: 'grip.R',
    secondaryParentBone: 'hand.R',
    secondaryPos: { x: 0.04, y: 0.18, z: 0.08 },
    secondaryEuler: [0, 0.2, 0],
    stowSocket: 'back.high',
    stowParentBone: 'chest',
    stowPos: { x: 0, y: 0.12, z: -0.16 },
    stowEuler: [0, 3.141593, 0.36],
    exclusiveChannels: ['HAND_L', 'HAND_R', 'BACK_CENTER'],
    actionId: 'play_steppe_tobshuur',
    guildRank: 'E',
    voxelSize: 0.016,
    halfW: 0.18,
    halfD: 0.11,
    heightM: 0.9,
    decP: 42,
    decV: 2500,
    tags: ['cultures', 'steppe_nomad', 'weapon_tool', 'musical_instrument', 'tobshuur', 'bardic'],
    sculptFn: sculptSteppeTobshuur,
  }),

  // 9-10: Feast & Tableware (`declaredDrawCalls = 1`)
  createSteppeDishEntry({
    id: 'c3_sk_dish_brass_tray_whole_roast_lamb',
    name: '錾花铜大盘草原香料烤全羊背',
    nameEn: 'Chased-Brass Platter Steppe Spice-Crusted Whole Roast Lamb Saddle',
    lore: '金帐汗庭款待世代盟友的最高礼仪主菜，整扇肥嫩羔羊背以野韭花、孜然与岩盐慢火炙烤至琥珀焦脆，盛于八角錾花大铜盘并配骨柄银餐刀。',
    entryKind: 'combo_feast',
    cookwareType: 'stone_oven',
    heatLevel: 'roaring_sear',
    halfW: 0.28,
    halfD: 0.21,
    heightM: 0.24,
    voxelSize: 0.016,
    decP: 36,
    decV: 2200,
    nutritionAndBuffs: {
      caloriesKcal: 1680,
      satietyRestore: 95,
      hpRestore: 36,
      manaRestore: 14,
      durationMinutes: 90,
      statModifiers: { STR: 2, CON: 2 },
      resistancesGranted: ['cold'],
      wellFedBuffId: 'buff_khanate_roast_lamb_feast',
      wellFedBuffNameZh: '金帐全羊御宴豪情',
    },
    tastingLineZh: '焦脆羊皮裹着草原野韭与炭火脂香，一口下去连塞外寒风都觉得暖和起来！',
    tags: ['cultures', 'steppe_nomad', 'dish_tableware', 'combo_feast', 'roast_lamb', 'brass_platter'],
    sculptFn: sculptWholeRoastLambTray,
  }),
  createSteppeDishEntry({
    id: 'c3_sk_dish_silver_bowl_aged_mare_kumis',
    name: '银镶桦木碗陈酿奶皮马奶酒',
    nameEn: 'Silver-Mounted Birch-Bowl Aged Milk-Skin Mare Kumis',
    lore: '以银箍云纹白桦木碗盛装的草原秋酿马奶酒，酒面浮着一层醇厚金黄奶皮子与沙棘果粒，微酸清冽回甘悠长。',
    entryKind: 'dish',
    cookwareType: 'dwarven_stockpot',
    heatLevel: 'gentle_simmer',
    halfW: 0.2,
    halfD: 0.18,
    heightM: 0.22,
    voxelSize: 0.015,
    decP: 32,
    decV: 2200,
    nutritionAndBuffs: {
      caloriesKcal: 540,
      satietyRestore: 40,
      hpRestore: 16,
      manaRestore: 22,
      durationMinutes: 60,
      statModifiers: { WIS: 1, CON: 1 },
      resistancesGranted: ['cold'],
      wellFedBuffId: 'buff_steppe_aged_kumis',
      wellFedBuffNameZh: '敕勒陈酿马奶酒清神',
    },
    tastingLineZh: '清冽微泡的马奶酒混着绵密奶皮香，饮罢胸臆间满是草原清风。',
    tags: ['cultures', 'steppe_nomad', 'dish_tableware', 'dish', 'mare_kumis', 'silver_birch_bowl'],
    sculptFn: sculptSilverBirchKumisBowl,
  }),

  // 11-12: Sacred Relic & Steppe Wildlife
  createSkywolfPaizaEntry(),
  createSteppeWildMustangEntry(),
  ].map(upgradeSteppeKhanateEntry)
);
