/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/steppeAssets.js
 * 12 full-spectrum cultural micro-voxel assets for the Steppe Nomad Golden-Tent Khanate
 * (`neutral_steppe_nomad_khanate` -> `pack_c3_culture_steppe_nomad_khanate`, domain: 'cultures').
 *
 * Aesthetic language:
 * - Carved white-birch colonnades, thick windproof felt stepped octagonal ger roofs
 *   (`stepped_octagonal_ger_roof`), gilded bull-horn and gyrfalcon ridge finials,
 *   and madder-crimson safflower woven wool tapestries.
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
  hashSteppe3,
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

const POLITY_ID = 'neutral_steppe_nomad_khanate';
const PACK_DOMAIN = 'cultures';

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
 * GROUP 1: 2 Steppe Nomad Buildings (-2.2m plinth, voxelSize = 0.22m, 10 foundation layers)
 * Deep 10-Layer MagicaVoxel Steppe Facade Relief Grammar (Round C5)
 * ========================================================================== */

function stampSteppeStonePlinth(vol, x0, z0, x1, z1, p) {
  const fTop = vol.foundationVoxels - 1; // vy = 9 -> top face y = 0.0m, vy = 0 -> bottom y = -2.2m
  // Dressed stepped steppe-stone plinth courses + projecting corner quoin footings
  vol.box(x0 - 2, 0, z0 - 2, x1 + 2, 3, z1 + 2, p.stoneBaseB);
  vol.box(x0 - 1, 4, z0 - 1, x1 + 1, fTop - 1, z1 + 1, p.stoneBaseA);
  for (const cx of [x0 - 2, x1 + 1]) {
    for (const cz of [z0 - 2, z1 + 1]) {
      vol.box(cx, 0, cz, cx + 1, fTop, cz + 1, p.stoneBaseB);
      vol.box(cx, fTop, cz, cx + 1, fTop, cz + 1, p.stoneTrim);
    }
  }
  vol.box(x0 - 1, fTop, z0 - 1, x1 + 1, fTop, z1 + 1, p.stoneTrim);
  vol.box(x0, fTop, z0, x1, fTop, z1, p.earthFloorA);
}

function carveBirchPortal(vol, side, wallCoord, centerU, bVy, halfSpanV, clearHeightV, p) {
  if (side === '+z') {
    // Stepped carved-birch twin jamb pilasters + madder wool trim + gilded horn lintel canopy
    vol.box(centerU - halfSpanV - 2, bVy, wallCoord - 2, centerU + halfSpanV + 2, bVy + clearHeightV + 2, wallCoord + 1, p.cedarDark);
    vol.box(centerU - halfSpanV - 2, bVy, wallCoord + 1, centerU - halfSpanV - 1, bVy + clearHeightV + 1, wallCoord + 2, p.birchCarved);
    vol.box(centerU + halfSpanV + 1, bVy, wallCoord + 1, centerU + halfSpanV + 2, bVy + clearHeightV + 1, wallCoord + 2, p.birchCarved);
    vol.box(centerU - halfSpanV - 3, bVy + clearHeightV + 1, wallCoord + 1, centerU + halfSpanV + 3, bVy + clearHeightV + 2, wallCoord + 3, p.cedarDark);
    vol.box(centerU - halfSpanV - 2, bVy + clearHeightV + 2, wallCoord + 1, centerU + halfSpanV + 2, bVy + clearHeightV + 3, wallCoord + 2, p.madderRed);
    vol.box(centerU - halfSpanV + 1, bVy, wallCoord - 3, centerU + halfSpanV, bVy + clearHeightV - 1, wallCoord + 3, 0);
    vol.box(centerU - 2, bVy + clearHeightV + 2, wallCoord + 2, centerU + 2, bVy + clearHeightV + 3, wallCoord + 3, p.gildedGold, MAT_METAL);
  } else {
    vol.box(wallCoord - 2, bVy, centerU - halfSpanV - 2, wallCoord + 1, bVy + clearHeightV + 2, centerU + halfSpanV + 2, p.cedarDark);
    vol.box(wallCoord + 1, bVy, centerU - halfSpanV - 2, wallCoord + 2, bVy + clearHeightV + 1, centerU - halfSpanV - 1, p.birchCarved);
    vol.box(wallCoord + 1, bVy, centerU + halfSpanV + 1, wallCoord + 2, bVy + clearHeightV + 1, centerU + halfSpanV + 2, p.birchCarved);
    vol.box(wallCoord + 1, bVy + clearHeightV + 1, centerU - halfSpanV - 3, wallCoord + 3, bVy + clearHeightV + 2, centerU + halfSpanV + 3, p.cedarDark);
    vol.box(wallCoord + 1, bVy + clearHeightV + 2, centerU - halfSpanV - 2, wallCoord + 2, bVy + clearHeightV + 3, centerU + halfSpanV + 2, p.madderRed);
    vol.box(wallCoord - 3, bVy, centerU - halfSpanV + 1, wallCoord + 3, bVy + clearHeightV - 1, centerU + halfSpanV, 0);
    vol.box(wallCoord + 2, bVy + clearHeightV + 2, centerU - 2, wallCoord + 3, bVy + clearHeightV + 3, centerU + 2, p.gildedGold, MAT_METAL);
  }
}

/**
 * L4: Recessed steppe felt-curtain & carved-wood mullion window with projecting bone sill.
 */
function stampSteppeRecessedWindow(vol, axis, wallCoord, outSign, uCenter, y0, p, winCol, winMat) {
  if (axis === 'z') {
    const zFrame = wallCoord;
    const zOut = wallCoord + outSign;
    const zIn = wallCoord - outSign;
    // Outer carved cedar surround & rolled madder/safflower felt curtain header
    vol.box(uCenter - 2, y0, zFrame, uCenter + 2, y0 + 5, zFrame, p.cedarDark);
    vol.box(uCenter - 2, y0 + 5, zOut, uCenter + 2, y0 + 5, zOut, p.madderRed);
    vol.box(uCenter - 1, y0 + 4, zOut, uCenter + 1, y0 + 4, zOut, p.safflowerRust);
    // Projecting carved animal-bone / white-jade sill + birch corbels
    vol.box(uCenter - 2, y0 - 1, zFrame, uCenter + 2, y0 - 1, zOut, p.whiteJade);
    vol.set(uCenter - 2, y0 - 2, zOut, p.birchCarved);
    vol.set(uCenter + 2, y0 - 2, zOut, p.birchCarved);
    // Recessed glowing pane + wooden cross mullion
    vol.box(uCenter - 1, y0 + 1, zFrame, uCenter + 1, y0 + 4, zFrame, 0);
    vol.box(uCenter - 1, y0 + 1, zIn, uCenter + 1, y0 + 4, zIn, winCol, winMat);
    vol.box(uCenter, y0 + 1, zFrame, uCenter, y0 + 4, zFrame, p.birchCarved);
    vol.box(uCenter - 1, y0 + 2, zFrame, uCenter + 1, y0 + 2, zFrame, p.birchCarved);
  } else {
    const xFrame = wallCoord;
    const xOut = wallCoord + outSign;
    const xIn = wallCoord - outSign;
    vol.box(xFrame, y0, uCenter - 2, xFrame, y0 + 5, uCenter + 2, p.cedarDark);
    vol.box(xOut, y0 + 5, uCenter - 2, xOut, y0 + 5, uCenter + 2, p.madderRed);
    vol.box(xOut, y0 + 4, uCenter - 1, xOut, y0 + 4, uCenter + 1, p.safflowerRust);
    vol.box(xFrame, y0 - 1, uCenter - 2, xOut, y0 - 1, uCenter + 2, p.whiteJade);
    vol.set(xOut, y0 - 2, uCenter - 2, p.birchCarved);
    vol.set(xOut, y0 - 2, uCenter + 2, p.birchCarved);
    vol.box(xFrame, y0 + 1, uCenter - 1, xFrame, y0 + 4, uCenter + 1, 0);
    vol.box(xIn, y0 + 1, uCenter - 1, xIn, y0 + 4, uCenter + 1, winCol, winMat);
    vol.box(xFrame, y0 + 1, uCenter, xFrame, y0 + 4, uCenter, p.birchCarved);
    vol.box(xFrame, y0 + 2, uCenter - 1, xFrame, y0 + 2, uCenter + 1, p.birchCarved);
  }
}

/**
 * L6: Exposed projecting birch & cedar rafter tails around octagonal ger eave ring.
 */
function stampOctagonalEaveRafterTails(vol, cx, cz, vy, radiusV, p) {
  const outerCut = Math.round(radiusV * 1.44);
  for (let dz = -radiusV; dz <= radiusV; dz += 1) {
    for (let dx = -radiusV; dx <= radiusV; dx += 1) {
      const adx = Math.abs(dx);
      const adz = Math.abs(dz);
      const onRim =
        (adx === radiusV && adz <= radiusV - 4 && (adz % 4 === 0)) ||
        (adz === radiusV && adx <= radiusV - 4 && (adx % 4 === 0)) ||
        (adx + adz === outerCut && ((dx + dz) % 4 === 0));
      if (onRim) {
        vol.set(cx + dx, vy, cz + dz, p.cedarDark);
        if ((adx + adz) % 4 === 0) {
          vol.set(cx + dx, vy - 1, cz + dz, p.birchCarved);
        }
      }
    }
  }
}

/**
 * L7: Hanging Sky-Wolf totem banner (madder wool pennant with silver wolf crest & turquoise eye).
 */
function stampWolfTotemBanner(vol, x, topVy, z, facingAxis, outSign, p) {
  if (facingAxis === 'z') {
    const bz = z + outSign;
    vol.box(x - 1, topVy, z, x + 1, topVy, bz + outSign, p.cedarDark);
    vol.set(x, topVy + 1, bz + outSign, p.gildedGold, MAT_METAL);
    vol.box(x - 1, topVy - 6, bz, x + 1, topVy - 1, bz, p.madderRed);
    vol.box(x, topVy - 4, bz, x, topVy - 2, bz, p.sterlingSilver, MAT_METAL);
    vol.set(x, topVy - 3, bz, p.turquoiseInlay);
    vol.set(x - 1, topVy - 7, bz, p.steppeOchre);
    vol.set(x + 1, topVy - 7, bz, p.steppeOchre);
  } else {
    const bx = x + outSign;
    vol.box(x, topVy, z - 1, bx + outSign, topVy, z + 1, p.cedarDark);
    vol.set(bx + outSign, topVy + 1, z, p.gildedGold, MAT_METAL);
    vol.box(bx, topVy - 6, z - 1, bx, topVy - 1, z + 1, p.madderRed);
    vol.box(bx, topVy - 4, z, bx, topVy - 2, z, p.sterlingSilver, MAT_METAL);
    vol.set(bx, topVy - 3, z, p.turquoiseInlay);
    vol.set(bx, topVy - 7, z - 1, p.steppeOchre);
    vol.set(bx, topVy - 7, z + 1, p.steppeOchre);
  }
}

/**
 * L8: Warm ox-horn tallow wall sconce anchored to wall pilaster.
 */
function stampHornWallSconce(vol, x, vy, z, axis, outSign, p, isRuined) {
  const dx = axis === 'x' ? outSign : 0;
  const dz = axis === 'z' ? outSign : 0;
  vol.set(x, vy, z, p.cedarDark);
  vol.set(x + dx, vy, z + dz, p.whiteJade);
  vol.set(x + dx, vy + 2, z + dz, p.agedBronze, MAT_METAL);
  if (isRuined) {
    vol.set(x + dx, vy + 1, z + dz, p.charredWood);
  } else {
    vol.set(x + dx, vy + 1, z + dz, p.hearthGlow, MAT_EMISSIVE);
  }
}

/**
 * L10: Wall-adjacent steppe livelihood props (saddle rack, coopered mare-milk pails, hay bales, hitching post).
 */
function stampSteppeSaddleRack(vol, x0, bVy, z0, p) {
  vol.box(x0, bVy, z0, x0, bVy + 3, z0 + 3, p.cedarDark);
  vol.box(x0 + 3, bVy, z0, x0 + 3, bVy + 3, z0 + 3, p.cedarDark);
  vol.box(x0, bVy + 3, z0 + 1, x0 + 3, bVy + 3, z0 + 2, p.birchCarved);
  // Draped madder saddle blanket + oxhide saddle + gilded stirrups
  vol.box(x0 + 1, bVy + 2, z0, x0 + 2, bVy + 4, z0 + 3, p.madderRed);
  vol.box(x0 + 1, bVy + 4, z0 + 1, x0 + 2, bVy + 5, z0 + 2, p.oxhideLeather);
  vol.set(x0 + 1, bVy + 1, z0, p.gildedGold, MAT_METAL);
  vol.set(x0 + 2, bVy + 1, z0 + 3, p.gildedGold, MAT_METAL);
}

function stampSteppeMilkPailsAndHay(vol, x0, bVy, z0, p) {
  // Golden steppe hay bales with herb-green fodder layer & cedar cord
  vol.box(x0, bVy, z0, x0 + 3, bVy + 2, z0 + 2, (vx, vy, vz) =>
    (((vx + vy + vz) & 1) === 0 ? p.steppeOchre : p.herbGreen)
  );
  vol.box(x0 + 1, bVy + 3, z0, x0 + 2, bVy + 4, z0 + 1, p.steppeOchre);
  // Coopered white-birch mare-milk pails with silver hoops & white kumis froth
  vol.box(x0 + 4, bVy, z0, x0 + 5, bVy + 2, z0 + 1, p.birchWhite);
  vol.box(x0 + 4, bVy + 1, z0, x0 + 5, bVy + 1, z0 + 1, p.sterlingSilver, MAT_METAL);
  vol.box(x0 + 4, bVy + 3, z0, x0 + 5, bVy + 3, z0 + 1, p.kumisCream);
}

function stampSteppeHitchingPost(vol, x0, bVy, z0, spanZ, p) {
  const z1 = z0 + spanZ;
  for (const pz of [z0, z1]) {
    vol.box(x0, bVy, pz, x0, bVy + 5, pz, p.cedarDark);
    vol.set(x0, bVy + 6, pz, p.birchCarved);
    vol.set(x0, bVy + 4, pz, p.agedBronze, MAT_METAL);
  }
  vol.box(x0, bVy + 4, z0 + 1, x0, bVy + 4, z1 - 1, p.birchWhite);
}

function sculptGoldenHornCouncilPavilion(p, prosperityState) {
  // 64 * 0.22 = 14.08m wide, 60 * 0.22 = 13.2m deep, foundationVoxels = 10 (-2.2m)
  const vol = new SteppeVoxelVolume(64, 56, 60, 0.22, 10);
  const bVy = 10;
  const isRuined = prosperityState === PROSPERITY_STATES.RUINED;
  const winCol = isRuined ? p.charredWood : p.hearthGlow;
  const winMat = isRuined ? MAT_MATTE : MAT_EMISSIVE;

  // L1: Dressed steppe-stone plinth (-2.2m to 0.0m)
  stampSteppeStonePlinth(vol, 7, 7, 56, 52, p);

  // L1-L3: Central octagonal grand council ger wall with madder wool plinth skirt,
  // birch khana diamond lattice relief, oxhide toggle straps, and inter-story cornice
  vol.octagonalWall(32, 26, bVy, bVy + 24, 17, 16, 0, (vx, vy, vz, dx, dz) => {
    const dy = vy - bVy;
    const adx = Math.abs(dx);
    const adz = Math.abs(dz);
    if (dy === 0) return p.madderRed;
    if (dy === 13 || dy === 23) return p.madderRed;
    if (dy === 14) return p.steppeOchre;
    const isCardinalOuter = (adx === 17 && adz <= 8) || (adz === 16 && adx <= 9);
    if (isCardinalOuter) {
      const u = adx === 17 ? vz : vx;
      if (dy === 7 || dy === 19) return p.safflowerRust;
      if (u % 5 === 0) return p.birchCarved;
    }
    return (dy < 14) ? p.feltCream : p.feltWarm;
  });

  // L2: Exterior projecting carved-birch vertical compression ribs & bronze toggle buckles on octagonal drum
  for (const [px, pz] of [
    [15, 21], [15, 31], [49, 21], [49, 31],
    [25, 10], [39, 10], [25, 42], [39, 42],
  ]) {
    vol.box(px, bVy, pz, px, bVy + 24, pz, p.cedarDark);
    vol.set(px, bVy + 7, pz, p.agedBronze, MAT_METAL);
    vol.set(px, bVy + 14, pz, p.gildedGold, MAT_METAL);
    vol.set(px, bVy + 21, pz, p.turquoiseInlay);
  }
  // Projecting inter-story cornice ring at vy = bVy + 14
  vol.octagonalWall(32, 26, bVy + 14, bVy + 14, 18, 17, 1, p.cedarDark);

  // Hollow clean rectangular council chamber + 2F carved-birch mezzanine gallery around central hearth
  vol.box(21, bVy, 15, 43, bVy + 23, 37, 0);
  vol.box(21, bVy + 14, 15, 43, bVy + 14, 37, p.birchCarved);
  vol.box(27, bVy + 14, 21, 37, bVy + 14, 31, 0);
  // Central golden council brazier hearth on 1F
  vol.box(30, bVy, 24, 34, bVy + 1, 28, p.stoneTrim);
  if (!isRuined) {
    vol.box(31, bVy + 2, 25, 33, bVy + 3, 27, p.hearthGlow, MAT_EMISSIVE);
  }

  // L6: Double-eave heavy-felt stepped_octagonal_ger_roof + exposed projecting rafter tails + gilded bull-horn crown
  stampOctagonalEaveRafterTails(vol, 32, 26, bVy + 24, 19, p);
  stampSteppedOctagonalGerRoof(vol, 32, 26, bVy + 25, 18, 12, p, { hornFinial: true });
  stampOctagonalEaveRafterTails(vol, 32, 26, bVy + 30, 14, p);

  // L2 & L9: Courtyard-compound carved white-birch veranda wings with khana lattice panels & tapestry friezes
  for (const sideX of [9, 52]) {
    const xEnd = sideX + 3;
    const outX = sideX === 9 ? sideX - 1 : xEnd + 1;
    const outSign = sideX === 9 ? -1 : 1;
    const outerFace = sideX === 9 ? sideX : xEnd;

    vol.box(sideX, bVy, 14, xEnd, bVy + 13, 47, (vx, vy, vz) => {
      const dy = vy - bVy;
      if (vx !== outerFace) return p.birchWhite;
      if (dy === 0) return p.madderRed;
      if (dy === 12) return p.steppeOchre;
      if (dy === 7) return p.madderRed;
      if ((vz - 14) % 6 === 0) return p.birchCarved;
      return p.birchWhite;
    });
    // Projecting outer pilaster buttresses & rafter tails along wing eave
    for (let pz = 14; pz <= 47; pz += 5) {
      vol.box(outX, bVy, pz, outX, bVy + 13, pz, p.cedarDark);
      vol.set(outX, bVy + 7, pz, p.turquoiseInlay);
    }
    vol.box(sideX - 1, bVy + 13, 13, xEnd + 1, bVy + 15, 48, (_vx, vy, _vz) =>
      (vy === bVy + 14 ? p.madderRed : p.cedarDark)
    );
    for (let rz = 14; rz <= 47; rz += 4) {
      vol.set(outX + outSign, bVy + 13, rz, p.cedarDark);
    }

    // L4: Recessed windows with wooden mullions, felt curtains, and bone sills on outer wing walls
    for (const wz of [20, 38]) {
      stampSteppeRecessedWindow(vol, 'x', outerFace, outSign, wz, bVy + 4, p, winCol, winMat);
    }
    // L7: Hanging Sky-Wolf totem banners on wing facades
    stampWolfTotemBanner(vol, outerFace, bVy + 13, 30, 'x', outSign, p);
  }

  // L5: Front (+Z) carved white-birch portico pillars, stepped canopy rafters & golden-horn lintel gateway
  for (const px of [18, 25, 39, 46]) {
    vol.box(px, bVy, 48, px + 1, bVy + 15, 49, (vx, vy, _vz) =>
      ((vy - bVy) % 4 === 0 ? p.cedarWarm : p.birchWhite)
    );
    vol.box(px, bVy, 48, px + 1, bVy + 1, 50, p.stoneTrim);
    vol.box(px, bVy + 14, 48, px + 1, bVy + 15, 49, p.gildedGold, MAT_METAL);
  }
  vol.box(16, bVy + 16, 41, 48, bVy + 18, 50, (vx, vy, _vz) => {
    if (vy === bVy + 17) return ((vx >> 1) & 1) === 0 ? p.madderRed : p.steppeOchre;
    return p.cedarDark;
  });
  for (let rx = 16; rx <= 48; rx += 2) {
    vol.set(rx, bVy + 16, 51, p.birchCarved);
  }
  // Gilded bull-horn & turquoise sun disc emblem above front council portico
  vol.box(30, bVy + 19, 50, 34, bVy + 21, 51, p.gildedGold, MAT_METAL);
  vol.set(32, bVy + 20, 51, p.turquoiseInlay);
  vol.box(28, bVy + 20, 50, 29, bVy + 23, 51, p.gildedGold, MAT_METAL);
  vol.box(35, bVy + 20, 50, 36, bVy + 23, 51, p.gildedGold, MAT_METAL);

  // L7: Flanking Sky-Wolf totem banners hung from front portico canopy
  stampWolfTotemBanner(vol, 21, bVy + 16, 50, 'z', 1, p);
  stampWolfTotemBanner(vol, 43, bVy + 16, 50, 'z', 1, p);

  // L5: Carve wide unobstructed main portal (+Z at z=42, 8 voxels = 1.76m >= 1.6m) & East portal (+X, 8 voxels = 1.76m >= 1.6m)
  carveBirchPortal(vol, '+z', 42, 32, bVy, 4, 12, p);
  carveBirchPortal(vol, '+x', 49, 26, bVy, 4, 12, p);
  vol.box(48, bVy, 22, 57, bVy + 11, 29, 0);

  // L4: Recessed carved-mullion windows with bone sills on front (+Z) & rear (-Z) drum faces
  for (const wx of [22, 42]) {
    stampSteppeRecessedWindow(vol, 'z', 42, 1, wx, bVy + 5, p, winCol, winMat);
    stampSteppeRecessedWindow(vol, 'z', 41, 1, wx, bVy + 16, p, winCol, winMat);
  }
  for (const wx of [24, 32, 40]) {
    stampSteppeRecessedWindow(vol, 'z', 10, -1, wx, bVy + 5, p, winCol, winMat);
    if (wx !== 32) {
      stampSteppeRecessedWindow(vol, 'z', 10, -1, wx, bVy + 16, p, winCol, winMat);
    }
  }

  // L8: Warm ox-horn tallow wall sconces flanking front portal, portico, and rear gallery
  stampHornWallSconce(vol, 26, bVy + 8, 49, 'z', 1, p, isRuined);
  stampHornWallSconce(vol, 38, bVy + 8, 49, 'z', 1, p, isRuined);
  stampHornWallSconce(vol, 28, bVy + 8, 10, 'z', -1, p, isRuined);
  stampHornWallSconce(vol, 36, bVy + 8, 10, 'z', -1, p, isRuined);

  // L10: Wall-adjacent steppe cultural props on plinth deck (clear of +Z and +X doorways!)
  stampSteppeSaddleRack(vol, 13, bVy, 44, p);
  stampSteppeMilkPailsAndHay(vol, 43, bVy, 44, p);
  stampSteppeHitchingPost(vol, 7, bVy, 18, 6, p);
  stampSteppeSaddleRack(vol, 13, bVy, 8, p);

  return { vol, metaSpec: { x0: 9, x1: 55, z0: 10, z1: 49, wallTopVy: bVy + 24 } };
}

function sculptFalconerRelayStation(p, prosperityState) {
  // L-wing steppe relay horse station & 2F falconry tower (60 x 52 x 56 at 0.22m, -2.2m plinth)
  const vol = new SteppeVoxelVolume(60, 52, 56, 0.22, 10);
  const bVy = 10;
  const isRuined = prosperityState === PROSPERITY_STATES.RUINED;
  const winCol = isRuined ? p.charredWood : p.hearthGlow;
  const winMat = isRuined ? MAT_MATTE : MAT_EMISSIVE;

  // L1: Dressed steppe-stone plinth (-2.2m to 0.0m)
  stampSteppeStonePlinth(vol, 6, 6, 53, 49, p);

  // L1-L3: Main rear relay lodge & 2F falconer loft (x = 8..40, z = 9..34) with khana diamond lattice,
  // madder plinth skirt, crisscrossing felt toggle straps, and projecting story stringcourse
  vol.box(8, bVy, 9, 40, bVy + 22, 34, (vx, vy, vz) => {
    const dy = vy - bVy;
    const isOuter = vx === 8 || vx === 40 || vz === 9 || vz === 34;
    if (!isOuter) return p.feltWarm;
    if (dy === 0 || dy === 13 || dy === 21) return p.madderRed;
    if (dy === 14) return p.steppeOchre;
    if (dy === 7 || dy === 18) return p.safflowerRust;
    const u = (vx === 8 || vx === 40) ? vz : vx;
    if (u % 5 === 0) return p.birchCarved;
    return (dy < 14) ? p.feltCream : p.birchWhite;
  });
  vol.box(10, bVy, 11, 38, bVy + 21, 32, 0);
  // 2F floor slab at vy = bVy + 14 (y = 3.08m)
  vol.box(10, bVy + 14, 11, 38, bVy + 14, 32, p.birchCarved);

  // Exterior corner & mid-wall cedar pilasters + projecting inter-story cornice molding
  for (const px of [8, 16, 24, 32, 40]) {
    vol.box(px, bVy, 8, px, bVy + 22, 8, p.cedarDark);
    if (px <= 32) {
      vol.box(px, bVy, 35, px, bVy + 22, 35, p.cedarDark);
      vol.set(px, bVy + 14, 35, p.gildedGold, MAT_METAL);
    }
  }
  for (const pz of [9, 17, 25, 34]) {
    vol.box(7, bVy, pz, 7, bVy + 22, pz, p.cedarDark);
    vol.set(7, bVy + 14, pz, p.turquoiseInlay);
  }
  vol.box(7, bVy + 14, 8, 40, bVy + 14, 35, (vx, _vy, vz) =>
    (vx === 7 || vz === 8 || vz === 35 ? p.cedarDark : 0)
  );
  // Ensure interior stays hollow after cornice band
  vol.box(10, bVy + 14, 11, 38, bVy + 14, 32, p.birchCarved);

  // L6: Stepped octagonal ger cupola over relay lodge + Northwest 2F gyrfalcon roost tower with rafter tails
  stampOctagonalEaveRafterTails(vol, 24, 21, bVy + 22, 14, p);
  stampSteppedOctagonalGerRoof(vol, 24, 21, bVy + 23, 13, 9, p, { hornFinial: false });
  vol.octagonalWall(14, 15, bVy + 22, bVy + 31, 6, 6, 2, (_vx, vy, _vz) => {
    const dy = vy - (bVy + 22);
    if (dy === 4 || dy === 8) return p.madderRed;
    return (dy & 2) === 0 ? p.birchWhite : p.birchCarved;
  });
  stampOctagonalEaveRafterTails(vol, 14, 15, bVy + 31, 8, p);
  stampSteppedOctagonalGerRoof(vol, 14, 15, bVy + 32, 7, 6, p, { hornFinial: true });
  // Projecting gilded falcon roosting perches & windchime bells anchored to falcon tower
  vol.box(6, bVy + 28, 15, 8, bVy + 29, 15, p.cedarDark);
  vol.set(6, bVy + 30, 15, p.gildedGold, MAT_METAL);
  vol.box(14, bVy + 28, 7, 14, bVy + 29, 9, p.cedarDark);
  vol.set(14, bVy + 30, 7, p.gildedGold, MAT_METAL);

  // L2 & L6: Intersecting East L-wing covered white-birch relay horse-stall arcade (x = 36..52, z = 14..47)
  vol.box(36, bVy, 14, 52, bVy + 13, 47, (vx, vy, vz) => {
    const dy = vy - bVy;
    const isOuter = vx === 36 || vx === 52 || vz === 14 || vz === 47;
    if (!isOuter) return p.birchWhite;
    if (dy <= 1) return p.madderRed;
    if (dy === 12) return p.steppeOchre;
    const u = (vx === 36 || vx === 52) ? vz : vx;
    if ((u % 5 === 0) || dy === 5 || dy === 9) return p.birchCarved;
    return p.birchWhite;
  });
  vol.box(38, bVy, 16, 50, bVy + 12, 45, 0);
  // Open courtyard colonnade along West face of horse-stall wing (x = 36..37) + timber feed troughs
  vol.box(36, bVy, 20, 37, bVy + 10, 43, 0);
  for (const sz of [24, 31, 38]) {
    vol.box(35, bVy, sz, 37, bVy + 12, sz, p.cedarDark);
    vol.set(35, bVy + 11, sz, p.agedBronze, MAT_METAL);
    vol.box(44, bVy, sz - 2, 49, bVy + 3, sz, p.cedarWarm);
    vol.box(45, bVy + 3, sz - 2, 48, bVy + 3, sz - 1, p.steppeOchre);
  }
  // Stepped pitched felt-and-timber double-eave roof over L-wing stable arcade + projecting rafter tails
  for (let rz = 14; rz <= 47; rz += 4) {
    vol.set(34, bVy + 13, rz, p.cedarDark);
    vol.set(53, bVy + 13, rz, p.cedarDark);
  }
  for (let i = 0; i <= 5; i += 1) {
    vol.box(35 + i, bVy + 14 + i, 13, 53 - i, bVy + 14 + i, 48, (_vx, _vy, vz) => {
      if (vz === 13 || vz === 48) return p.cedarDark;
      if (((vz - 13) % 6) === 0) return p.birchCarved;
      return (i & 1) === 0 ? p.feltWarm : p.feltCream;
    });
  }
  vol.box(43, bVy + 19, 13, 45, bVy + 20, 48, p.madderRed);
  vol.box(44, bVy + 21, 13, 44, bVy + 22, 15, p.gildedGold, MAT_METAL);
  vol.box(44, bVy + 21, 46, 44, bVy + 22, 48, p.gildedGold, MAT_METAL);

  // L5: Front porch canopy over main lodge entrance (+Z at z = 34..38)
  for (const px of [19, 29]) {
    vol.box(px, bVy, 37, px, bVy + 13, 38, p.birchWhite);
    vol.set(px, bVy + 13, 38, p.gildedGold, MAT_METAL);
  }
  vol.box(18, bVy + 14, 34, 30, bVy + 15, 39, p.cedarDark);
  vol.box(19, bVy + 15, 39, 29, bVy + 15, 39, p.madderRed);

  // Unobstructed portals (+Z main lodge entrance 1.76m clear width & +X stableyard entrance 1.76m clear width)
  carveBirchPortal(vol, '+z', 34, 24, bVy, 4, 12, p);
  carveBirchPortal(vol, '+x', 52, 28, bVy, 4, 11, p);

  // L4: Recessed carved-mullion windows with felt curtains & bone sills on front, rear, west, and east walls
  for (const wx of [14, 32]) {
    stampSteppeRecessedWindow(vol, 'z', 34, 1, wx, bVy + 5, p, winCol, winMat);
    stampSteppeRecessedWindow(vol, 'z', 34, 1, wx, bVy + 16, p, winCol, winMat);
  }
  for (const wx of [16, 28]) {
    stampSteppeRecessedWindow(vol, 'z', 9, -1, wx, bVy + 5, p, winCol, winMat);
    stampSteppeRecessedWindow(vol, 'z', 9, -1, wx, bVy + 16, p, winCol, winMat);
  }
  for (const wz of [16, 27]) {
    stampSteppeRecessedWindow(vol, 'x', 8, -1, wz, bVy + 5, p, winCol, winMat);
  }
  stampSteppeRecessedWindow(vol, 'x', 52, 1, 19, bVy + 5, p, winCol, winMat);
  stampSteppeRecessedWindow(vol, 'x', 52, 1, 41, bVy + 5, p, winCol, winMat);

  // L7 & L8: Hanging wolf/falcon totem banners & warm ox-horn wall sconces
  stampWolfTotemBanner(vol, 18, bVy + 14, 38, 'z', 1, p);
  stampWolfTotemBanner(vol, 44, bVy + 13, 47, 'z', 1, p);
  stampHornWallSconce(vol, 20, bVy + 8, 37, 'z', 1, p, isRuined);
  stampHornWallSconce(vol, 28, bVy + 8, 37, 'z', 1, p, isRuined);
  stampHornWallSconce(vol, 52, bVy + 8, 22, 'x', 1, p, isRuined);
  stampHornWallSconce(vol, 52, bVy + 8, 34, 'x', 1, p, isRuined);

  // L10: Wall-adjacent steppe relay props in courtyard & plinth (saddle rack, milk pails, hay bales, hitching post)
  stampSteppeSaddleRack(vol, 11, bVy, 37, p);
  stampSteppeMilkPailsAndHay(vol, 30, bVy, 38, p);
  stampSteppeHitchingPost(vol, 15, bVy, 42, 6, p);
  stampSteppeMilkPailsAndHay(vol, 38, bVy, 48, p);

  return { vol, metaSpec: { x0: 8, x1: 52, z0: 9, z1: 47, wallTopVy: bVy + 22 } };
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
    budget: makeVoxelBudget('building', 320, spec.decP, 24000, spec.decV, 6, 3, BUILDING_MAT_KEYS, 0.22),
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
        voxelSize: 0.22,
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
      const seed = Number((ctx && ctx.variantSeed) ?? spec.ownerNum);
      const { vol, metaSpec } = spec.sculptFn(STEPPE_PALETTE, state);
      applySteppeBuildingProsperity(vol, metaSpec, STEPPE_PALETTE, state, seed);
      return buildSteppeVisualHandle(spec.id, vol, BUILDING_MAT_KEYS, ctx, {
        enforceGroundBfs: true,
        prosperityState: state,
        massingTopology: spec.massingTopology,
      });
    },
  });
}

/* ============================================================================
 * GROUP 2: 2 Steppe Interior Furnishings (bounds.min.y = 0)
 * ========================================================================== */

function sculptMadderFeastTable(p) {
  const vol = new SteppeVoxelVolume(36, 14, 26, 0.06, 0);
  // Woven madder-crimson & golden geometric wool carpet grounded at vy = 0
  vol.box(1, 0, 1, 34, 0, 24, (vx, _vy, vz) => {
    const border = vx <= 2 || vx >= 33 || vz <= 2 || vz >= 23;
    if (border) return p.steppeOchre;
    return (((vx >> 1) + (vz >> 1)) & 1) === 0 ? p.madderRed : p.safflowerRust;
  });
  // Four embroidered felt floor cushions on North, South, West, East seating sides
  vol.box(14, 1, 2, 21, 2, 5, p.feltCream);
  vol.box(14, 1, 20, 21, 2, 23, p.feltCream);
  vol.box(2, 1, 9, 5, 2, 16, p.feltCream);
  vol.box(30, 1, 9, 33, 2, 16, p.feltCream);

  // Carved white-birch scroll legs & low banquet table frame (x=8..27, z=7..18, y=1..11)
  for (const lx of [9, 25]) {
    for (const lz of [8, 16]) {
      vol.box(lx, 1, lz, lx + 1, 9, lz + 1, p.birchCarved);
      vol.box(lx, 1, lz, lx + 1, 2, lz + 1, p.gildedGold, MAT_METAL);
    }
  }
  // Carved apron & tabletop inlaid with madder runner and gilded corner mounts
  vol.box(8, 9, 7, 27, 11, 18, p.birchWhite);
  vol.box(11, 11, 10, 24, 11, 15, p.madderRed);
  for (const cx of [8, 26]) {
    for (const cz of [7, 17]) {
      vol.box(cx, 10, cz, cx + 1, 11, cz + 1, p.gildedGold, MAT_METAL);
    }
  }
  return vol;
}

function sculptFalconPerchChest(p) {
  const vol = new SteppeVoxelVolume(26, 22, 16, 0.06, 0);
  // Brass-studded oxhide & white-birch nomad storage chest on left/center (x=2..16, y=0..10)
  vol.box(2, 0, 3, 16, 1, 12, p.cedarDark);
  vol.box(2, 1, 3, 16, 8, 12, p.oxhideLeather);
  vol.box(3, 2, 12, 15, 7, 12, p.birchCarved);
  vol.box(2, 8, 3, 16, 10, 12, p.birchWhite);
  // Gilded cloud-scroll front hasp lock & corner studs
  vol.box(8, 5, 12, 10, 8, 13, p.gildedGold, MAT_METAL);
  for (const cx of [2, 16]) {
    for (const cz of [3, 12]) {
      vol.box(cx, 1, cz, cx, 9, cz, p.agedBronze, MAT_METAL);
    }
  }

  // Upright carved birch & inlaid gold T-bar gyrfalcon perch attached on right base (x=17..23, y=0..20)
  vol.box(17, 0, 4, 23, 1, 11, p.birchCarved);
  vol.box(19, 1, 7, 21, 18, 8, p.birchWhite);
  vol.box(16, 18, 7, 24, 19, 8, p.oxhideLeather);
  // Gilded eagle-head perch finials & hanging leather jesses
  vol.box(15, 18, 7, 16, 20, 8, p.gildedGold, MAT_METAL);
  vol.box(24, 18, 7, 25, 20, 8, p.gildedGold, MAT_METAL);
  vol.box(20, 13, 8, 20, 17, 9, p.madderRed);
  return vol;
}

function createSteppeFurnishingEntry(spec) {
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
    budget: makeVoxelBudget('furnishing', 96, spec.decP, 4800, spec.decV, 2, 2, PROP_MAT_KEYS, 0.06),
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
        voxelSize: 0.06,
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
 * GROUP 3: 2 Steppe Cultural Garments (dual-channel dye + fixed hardware, bounds.min.y = 0)
 * ========================================================================== */

function sculptSableBrocadeDeel(priHex, secHex) {
  const vol = new SteppeVoxelVolume(26, 26, 16, 0.03, 0);
  const priDark = scaleRgbHex(priHex, 0.84);
  const secLight = scaleRgbHex(secHex, 1.12);

  // Full-skirted steppe riding deel coat shell grounded at vy = 0 with right-side riding slit
  vol.octagonalWall(13, 8, 0, 9, 8, 5, 2, priDark, MAT_MATTE);
  vol.box(20, 0, 7, 21, 6, 9, 0);
  vol.octagonalWall(13, 8, 9, 20, 7, 5, 2, priHex, MAT_MATTE);

  // Plush sable-fur standing collar, right-crossover diagonal lapel & horse-hoof sleeve cuffs (secondary dye channel)
  vol.octagonalWall(13, 8, 20, 23, 5, 4, 2, secHex, MAT_MATTE);
  vol.octagonalWall(13, 8, 9, 11, 8, 5, 1, secLight, MAT_MATTE);
  for (let s = 0; s < 8; s += 1) {
    vol.box(10 + (s >> 1), 12 + s, 12, 12 + (s >> 1), 13 + s, 13, secHex, MAT_MATTE);
  }
  // Full sleeves + protective horse-hoof cuffs
  vol.box(2, 5, 6, 5, 19, 10, priHex, MAT_MATTE);
  vol.box(21, 5, 6, 24, 19, 10, priHex, MAT_MATTE);
  vol.box(2, 2, 6, 5, 5, 11, secHex, MAT_MATTE);
  vol.box(21, 2, 6, 24, 5, 11, secHex, MAT_MATTE);
  vol.box(8, 0, 5, 18, 20, 11, 0);

  // Fixed sterling-silver & turquoise khanate toggle clasps (invariant under dyeing!)
  for (const ty of [13, 16, 19]) {
    vol.set(15, ty, 13, STEPPE_PALETTE.sterlingSilver, MAT_METAL);
    vol.set(16, ty, 13, STEPPE_PALETTE.turquoiseInlay, MAT_METAL);
  }
  vol.box(12, 9, 13, 14, 11, 14, STEPPE_PALETTE.gildedGold, MAT_METAL);
  return vol;
}

function sculptUpturnedSteppeBoots(priHex, secHex) {
  const vol = new SteppeVoxelVolume(20, 18, 18, 0.025, 0);
  const priDark = scaleRgbHex(priHex, 0.82);

  for (const bx of [5, 15]) {
    // Layered rawhide sole grounded at vy = 0 + iconic upturned steppe cloud-tip toe (z=12..16, y=1..4)
    vol.box(bx - 2, 0, 4, bx + 2, 1, 12, STEPPE_PALETTE.darkIron, MAT_METAL);
    vol.box(bx - 2, 1, 4, bx + 2, 4, 13, priDark, MAT_MATTE);
    vol.box(bx - 1, 2, 13, bx + 1, 4, 15, priHex, MAT_MATTE);
    vol.box(bx - 1, 3, 15, bx + 1, 5, 16, secHex, MAT_MATTE);

    // Calf boot shaft & cloud-scroll appliqued leather top cuff
    vol.octagonalWall(bx, 7, 4, 13, 3, 3, 1, priHex, MAT_MATTE);
    vol.octagonalWall(bx, 7, 13, 16, 3, 4, 1, secHex, MAT_MATTE);
    vol.box(bx, 6, 10, bx, 13, 10, secHex, MAT_MATTE);
    vol.box(bx - 1, 3, 6, bx + 1, 16, 8, 0);

    // Fixed gilded brass stirrup-guard ankle plates (invariant under dyeing!)
    const outerX = bx < 10 ? bx - 3 : bx + 3;
    vol.box(outerX, 3, 7, outerX, 5, 9, STEPPE_PALETTE.gildedGold, MAT_METAL);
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
 * GROUP 4: 2 Steppe Weapons & Musical Instruments (unit-quat attachmentProfile)
 * ========================================================================== */

function sculptTurkicCavalrySabre(p) {
  const vol = new SteppeVoxelVolume(10, 44, 14, 0.022, 0);
  // Gilded skywolf-head pommel grounded at vy = 0..3
  vol.box(4, 0, 5, 5, 3, 8, p.gildedGold, MAT_METAL);
  vol.set(4, 1, 9, p.turquoiseInlay, MAT_METAL);
  // Braided oxhide grip (vy = 3..9) & Turkic S-quillon gilded crossguard (vy = 9..11)
  vol.box(4, 3, 6, 5, 9, 7, p.oxhideLeather, MAT_MATTE);
  vol.box(4, 9, 3, 5, 11, 10, p.gildedGold, MAT_METAL);
  vol.set(4, 8, 3, p.gildedGold, MAT_METAL);
  vol.set(4, 12, 10, p.gildedGold, MAT_METAL);
  // Stepped sweeping curved single-edged sabre blade with gold-inlaid fuller spine (vy = 11..42)
  for (let i = 0; i < 31; i += 1) {
    const vy = 11 + i;
    const curveZ = 6 + Math.floor((i * i) / 210);
    vol.box(4, vy, curveZ, 5, vy, curveZ + 2, p.forgedSteel, MAT_METAL);
    if (i >= 2 && i <= 18 && (i % 3 === 0)) {
      vol.set(4, vy, curveZ, p.gildedGold, MAT_METAL);
    }
  }
  return vol;
}

function sculptSteppeTobshuur(p) {
  const vol = new SteppeVoxelVolume(16, 42, 10, 0.022, 0);
  // Trapezoidal carved white-birch soundbox grounded on endpin button at vy = 0
  vol.box(7, 0, 4, 8, 1, 5, p.agedBronze, MAT_METAL);
  for (let y = 1; y <= 14; y += 1) {
    const halfW = y <= 10 ? 5 : Math.max(2, 5 - (y - 10));
    vol.box(8 - halfW, y, 3, 7 + halfW, y, 6, p.birchWhite, MAT_MATTE);
    // Painted madder-red & ochre steppe knotwork border on soundboard face (+Z = 6)
    if (y >= 2 && y <= 11) {
      vol.set(8 - halfW, y, 6, p.madderRed, MAT_MATTE);
      vol.set(7 + halfW, y, 6, p.madderRed, MAT_MATTE);
    }
  }
  // Soundhole rosette & wooden bridge
  vol.box(7, 4, 7, 8, 5, 7, p.cedarDark, MAT_MATTE);
  vol.box(7, 8, 6, 8, 9, 6, p.cedarDark, MAT_MATTE);
  // Slender fretted birch neck (vy = 15..35) + carved horse-head scroll pegbox (vy = 36..41)
  vol.box(7, 15, 4, 8, 35, 5, p.birchCarved, MAT_MATTE);
  vol.box(7, 36, 4, 8, 40, 7, p.cedarDark, MAT_MATTE);
  vol.box(7, 39, 7, 8, 41, 8, p.gildedGold, MAT_METAL);
  vol.box(5, 37, 5, 9, 38, 5, p.birchWhite, MAT_MATTE);
  // Twin taut strings running from bridge to pegbox
  vol.box(7, 5, 6, 8, 36, 6, p.sterlingSilver, MAT_METAL);
  return vol;
}

function createSteppeWeaponOrInstrumentEntry(spec) {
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
    budget: makeVoxelBudget('weapon_tool', 64, spec.decP, 3000, spec.decV, 2, 2, PROP_MAT_KEYS, 0.022),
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
 * GROUP 5: 2 Golden-Tent Feast & Tableware Dishes (declaredDrawCalls: 1!)
 * ========================================================================== */

function sculptWholeRoastLambTray(p) {
  const vol = new SteppeVoxelVolume(24, 12, 18, 0.025, 0);
  // Footed chased octagonal brass feast platter grounded at vy = 0..2
  vol.octagonalWall(12, 9, 0, 0, 9, 6, 9, p.agedBronze);
  vol.octagonalWall(12, 9, 1, 2, 10, 7, 2, p.gildedGold);
  vol.box(4, 1, 4, 20, 1, 14, p.gildedGold);
  // Bed of wild steppe herbs & whole spice-crusted roast lamb saddle + carved ribs (vy = 2..9)
  vol.box(5, 2, 5, 19, 2, 13, p.herbGreen);
  vol.box(6, 3, 6, 18, 7, 12, p.roastCrust);
  vol.box(8, 7, 7, 16, 9, 11, p.roastMeat);
  for (let rx = 7; rx <= 17; rx += 2) {
    vol.box(rx, 6, 5, rx, 8, 13, p.feltCream); // Exposed roasted rib-bone tips
    vol.box(rx, 8, 7, rx, 9, 11, p.roastCrust);
  }
  // Small bone-handled silver carving knife resting on platter rim
  vol.box(6, 2, 14, 10, 2, 14, p.birchWhite);
  vol.box(11, 2, 14, 16, 2, 14, p.sterlingSilver);
  return vol;
}

function sculptSilverBirchKumisBowl(p) {
  const vol = new SteppeVoxelVolume(18, 12, 18, 0.022, 0);
  // Woven madder-felt table coaster grounded at vy = 0
  vol.octagonalWall(9, 9, 0, 0, 7, 7, 7, p.madderRed);
  // Silver foot band (vy = 1..2), turned white-birch bowl belly (vy = 3..7), silver cloud rim (vy = 8)
  vol.octagonalWall(9, 9, 1, 2, 4, 4, 4, p.sterlingSilver);
  vol.octagonalWall(9, 9, 3, 5, 6, 6, 2, p.birchWhite);
  vol.octagonalWall(9, 9, 6, 7, 7, 7, 2, p.birchCarved);
  vol.octagonalWall(9, 9, 8, 8, 7, 7, 1, p.sterlingSilver);
  // Creamy fermented mare's kumis surface + golden clotted milk-skin & resting silver ladle
  vol.octagonalWall(9, 9, 6, 7, 5, 5, 5, p.kumisCream);
  vol.box(8, 7, 8, 10, 7, 10, p.steppeOchre);
  vol.box(10, 8, 9, 16, 10, 10, p.sterlingSilver);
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
    // dish_tableware strictly enforces maxDrawCalls: 1 and declaredDrawCalls: 1!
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
 * GROUP 6: 1 Sacred Steppe Relic (A-Rank Paiza) & 1 Plain Natural Fauna (Wild Mustang)
 * ========================================================================== */

function sculptSkywolfGoldenPaiza(p) {
  const vol = new SteppeVoxelVolume(16, 26, 12, 0.02, 0);
  // Carved birch & madder-velvet display cradle grounded at vy = 0..2
  vol.box(3, 0, 3, 12, 1, 8, p.cedarDark, MAT_MATTE);
  vol.box(4, 2, 4, 11, 2, 7, p.madderRed, MAT_MATTE);
  // Upright elongated octagonal solid-gold khanate paiza tablet (vy = 3..21)
  vol.box(5, 3, 5, 10, 20, 6, p.gildedGold, MAT_METAL);
  vol.box(4, 5, 5, 11, 18, 6, p.gildedGold, MAT_METAL);
  // Roaring skywolf relief mask & turquoise eye inlays on front (+Z = 7)
  vol.box(6, 10, 7, 9, 16, 7, p.agedBronze, MAT_METAL);
  vol.set(6, 15, 7, p.turquoiseInlay, MAT_METAL);
  vol.set(9, 15, 7, p.turquoiseInlay, MAT_METAL);
  vol.box(7, 6, 7, 8, 8, 7, p.sterlingSilver, MAT_METAL);
  // Top iron-gold riding suspension bail & crimson silk tassel hanging on side
  vol.box(6, 21, 5, 9, 24, 6, p.darkIron, MAT_METAL);
  vol.box(7, 22, 5, 8, 23, 6, 0);
  vol.box(3, 4, 5, 3, 14, 6, p.madderRed, MAT_MATTE);
  return vol;
}

function sculptSteppeWildMustang(p) {
  // Quadruped large_beast wild mustang standing on all 4 hooves at vy = 0, facing +Z (voxelSize = 0.075m)
  const vol = new SteppeVoxelVolume(16, 26, 32, 0.075, 0);

  // Four sturdy legs + dark hooves grounded cleanly on vy = 0..1
  const legCoords = [
    [4, 8],
    [10, 8],
    [4, 21],
    [10, 21],
  ];
  for (const [lx, lz] of legCoords) {
    vol.box(lx, 0, lz, lx + 1, 1, lz + 1, p.mustangHoof, MAT_METAL);
    vol.box(lx, 2, lz, lx + 1, 10, lz + 1, p.mustangCoat, MAT_MATTE);
    // Feathered fetlock tuft behind ankle
    vol.set(lx, 2, lz - 1, p.mustangMane, MAT_MATTE);
  }

  // Muscular barrel chest, ribs, croup & dark dorsal eel-stripe (vy = 10..17, z = 7..23)
  vol.box(4, 10, 7, 11, 16, 23, p.mustangCoat, MAT_MATTE);
  vol.box(5, 11, 9, 10, 17, 22, p.mustangLight, MAT_MATTE);
  vol.box(7, 17, 7, 8, 17, 22, p.mustangMane, MAT_MATTE);

  // Powerful arched equine neck & upright windswept black mane (vy = 15..23, z = 20..26)
  for (let s = 0; s < 7; s += 1) {
    vol.box(6, 15 + s, 20 + (s >> 1), 9, 17 + s, 23 + (s >> 1), p.mustangCoat, MAT_MATTE);
    vol.box(7, 17 + s, 19 + (s >> 1), 8, 18 + s, 20 + (s >> 1), p.mustangMane, MAT_MATTE);
  }

  // Sculpted equine skull, blaze forehead, tapered muzzle (+Z = 25..30) & alert twin ears
  vol.box(6, 20, 24, 9, 23, 27, p.mustangCoat, MAT_MATTE);
  vol.box(6, 19, 27, 9, 21, 30, p.mustangLight, MAT_MATTE);
  vol.box(7, 21, 28, 8, 22, 29, p.feltCream, MAT_MATTE);
  vol.set(6, 22, 26, p.darkIron, MAT_METAL);
  vol.set(9, 22, 26, p.darkIron, MAT_METAL);
  vol.box(6, 24, 24, 6, 25, 25, p.mustangCoat, MAT_MATTE);
  vol.box(9, 24, 24, 9, 25, 25, p.mustangCoat, MAT_MATTE);

  // Flowing windswept steppe horse tail cascading down rear (-Z = 2..7)
  for (let t = 0; t < 8; t += 1) {
    vol.box(7, 15 - t, Math.max(2, 6 - (t >> 1)), 8, 16 - t, Math.max(3, 7 - (t >> 1)), p.mustangMane, MAT_MATTE);
  }
  return vol;
}

function createSkywolfPaizaEntry() {
  const id = 'c3_sk_relic_skywolf_golden_paiza_tally';
  const bounds = Object.freeze({
    min: Object.freeze({ x: -0.16, y: 0, z: -0.12 }),
    max: Object.freeze({ x: 0.16, y: 0.52, z: 0.12 }),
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
    budget: makeVoxelBudget('relic', 72, 28, 3600, 1200, 2, 2, PROP_MAT_KEYS, 0.02),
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
  const nameCheck = validatePlainNaturalFaunaName(plainName);
  if (!nameCheck.valid) {
    throw new Error(`Plain fauna naming check failed for ${plainName}: ${nameCheck.reason}`);
  }

  const bounds = Object.freeze({
    min: Object.freeze({ x: -0.6, y: 0, z: -1.2 }),
    max: Object.freeze({ x: 0.6, y: 1.95, z: 1.2 }),
  });
  const colliders = Object.freeze([
    makeAabbCollider(`${id}_col_body`, id, { x: -0.45, y: 0, z: -1.05 }, { x: 0.45, y: 1.75, z: 1.05 }, {
      layerMask: 4,
      tag: 'fauna_quadruped_body',
    }),
  ]);
  const sockets = Object.freeze([
    createSocketTransform(`${id}_saddle_mount`, 'spine', { x: 0, y: 1.28, z: 0.05 }, [0, 0, 0]),
    createSocketTransform(`${id}_bridle_head`, 'head', { x: 0, y: 1.62, z: 0.92 }, [0, 0, 0]),
  ]);
  const creatureMeta = Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.075,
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
    budget: makeVoxelBudget('fauna', 120, 46, 6000, 2600, 3, 2, FAUNA_MAT_KEYS, 0.075),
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
        bodySizeM: 2.15,
        voxelSize: 0.075,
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

export const STEPPE_KHANATE_ENTRIES = Object.freeze([
  // 1-2: Buildings
  createSteppeBuildingEntry({
    ownerNum: 701,
    id: 'c3_sk_bld_golden_horn_council_pavilion',
    name: '金帐白桦木廊议事大毡殿',
    nameEn: 'Golden-Horn White-Birch Colonnade Council Ger Pavilion',
    lore: '敕勒草原诸部会盟的合院式大金帐毡殿，外围环绕雕花白桦木柱回廊与茜草红羊毛围屏，中央厚毛毡阶梯八角穹庐顶高耸鎏金牛角日轮脊饰。',
    buildingRole: 'khanate_council_pavilion',
    massingTopology: 'courtyard_compound',
    halfW: 6.4,
    halfD: 5.9,
    wallHeightM: 5.5,
    maxTopY: 10.12,
    floorElevationsM: [0, 3.08],
    doorClearWidthM: 1.76,
    doorClearHeightM: 2.64,
    decP: 230,
    decV: 16000,
    tags: ['cultures', 'steppe_nomad', 'building', 'ger_pavilion', 'stepped_octagonal_ger_roof', 'courtyard_compound'],
    sculptFn: sculptGoldenHornCouncilPavilion,
    interactionSockets: Object.freeze([
      createInteractionSocket('c3_sk_bld_golden_horn_council_pavilion', 'khan_hearth_dais', 'attend_steppe_kurultai', { x: 0, y: 0, z: -1.4 }),
      createInteractionSocket('c3_sk_bld_golden_horn_council_pavilion', 'birch_gallery_overlook', 'observe_council_hearth', { x: 2.2, y: 3.08, z: 1.2 }),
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
    halfW: 6.0,
    halfD: 5.5,
    wallHeightM: 5.06,
    maxTopY: 9.46,
    floorElevationsM: [0, 3.08],
    doorClearWidthM: 1.76,
    doorClearHeightM: 2.64,
    decP: 215,
    decV: 15800,
    tags: ['cultures', 'steppe_nomad', 'building', 'relay_station', 'falconry_tower', 'L_wing'],
    sculptFn: sculptFalconerRelayStation,
    interactionSockets: Object.freeze([
      createInteractionSocket('c3_sk_bld_falconer_relay_horse_station', 'relay_dispatch_hearth', 'present_paiza_for_mount', { x: -1.2, y: 0, z: -0.8 }),
      createInteractionSocket('c3_sk_bld_falconer_relay_horse_station', 'falcon_loft_roost', 'dispatch_courier_falcon', { x: -2.2, y: 3.08, z: -1.2 }),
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
    halfW: 1.08,
    halfD: 0.78,
    heightM: 0.72,
    purchaseCostGp: 38,
    decP: 42,
    decV: 1800,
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
      createInteractionSocket('c3_sk_furn_madder_carpet_low_feast_table', 'seat_north', 'sit_steppe_feast', { x: 0, y: 0, z: -0.58 }, { x: 0, y: 0, z: -0.35 }, 0),
      createInteractionSocket('c3_sk_furn_madder_carpet_low_feast_table', 'seat_south', 'sit_steppe_feast', { x: 0, y: 0, z: 0.58 }, { x: 0, y: 0, z: 0.35 }, 3.141593),
      createInteractionSocket('c3_sk_furn_madder_carpet_low_feast_table', 'seat_west', 'sit_steppe_feast', { x: -0.84, y: 0, z: 0 }, { x: -0.35, y: 0, z: 0 }, 1.570796),
      createInteractionSocket('c3_sk_furn_madder_carpet_low_feast_table', 'seat_east', 'sit_steppe_feast', { x: 0.84, y: 0, z: 0 }, { x: 0.35, y: 0, z: 0 }, -1.570796),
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
    halfW: 0.78,
    halfD: 0.48,
    heightM: 1.24,
    purchaseCostGp: 46,
    decP: 44,
    decV: 1900,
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
      createInteractionSocket('c3_sk_furn_carved_eagle_falcon_perch_chest', 'open_saddle_chest', 'open_storage_chest', { x: -0.22, y: 0, z: 0.48 }, { x: 0, y: 0, z: 0.45 }, 3.141593),
      createInteractionSocket('c3_sk_furn_carved_eagle_falcon_perch_chest', 'tend_falcon_perch', 'inspect_falcon_perch', { x: 0.42, y: 0, z: 0.45 }, { x: 0, y: 0, z: 0.45 }, 3.141593),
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
    halfW: 0.39,
    halfD: 0.24,
    heightM: 0.72,
    voxelSize: 0.03,
    decP: 58,
    decV: 3100,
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
    voxelSize: 0.025,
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
    halfW: 0.11,
    halfD: 0.16,
    heightM: 0.96,
    decP: 34,
    decV: 1650,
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
    halfW: 0.18,
    halfD: 0.11,
    heightM: 0.92,
    decP: 36,
    decV: 1750,
    tags: ['cultures', 'steppe_nomad', 'weapon_tool', 'musical_instrument', 'tobshuur', 'bardic'],
    sculptFn: sculptSteppeTobshuur,
  }),

  // 9-10: Feast & Tableware (declaredDrawCalls = 1)
  createSteppeDishEntry({
    id: 'c3_sk_dish_brass_tray_whole_roast_lamb',
    name: '錾花铜大盘草原香料烤全羊背',
    nameEn: 'Chased-Brass Platter Steppe Spice-Crusted Whole Roast Lamb Saddle',
    lore: '金帐汗庭款待世代盟友的最高礼仪主菜，整扇肥嫩羔羊背以野韭花、孜然与岩盐慢火炙烤至琥珀焦脆，盛于八角錾花大铜盘并配骨柄银餐刀。',
    entryKind: 'combo_feast',
    cookwareType: 'stone_oven',
    heatLevel: 'roaring_sear',
    halfW: 0.3,
    halfD: 0.23,
    heightM: 0.26,
    voxelSize: 0.025,
    decP: 32,
    decV: 1550,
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
    halfD: 0.2,
    heightM: 0.24,
    voxelSize: 0.022,
    decP: 26,
    decV: 1250,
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
]);
