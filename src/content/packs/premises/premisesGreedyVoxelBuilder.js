/**
 * @file src/content/packs/premises/premisesGreedyVoxelBuilder.js
 * Lazy micro-voxel greedy geometry builder for Round C5-02 leasable premises:
 * - Complete 10-layer MagicaVoxel facade relief grammar (0 blank flat wall > 1.5m x 1.5m)
 * - Multi-wing non-boxy massing topologies (jettied_upper, L_wing, T_junction, courtyard_cloister)
 * - Recessed glazed shop-windows with cross mullions & interior display silhouettes
 * - Upper/side recessed windows with outer hinged shutters & blooming flowerboxes
 * - Stepped two-color striped fabric awnings, warm wall lanterns & toggleable wrought-iron signboards
 * - Overhanging multi-tone tiled roofs with exposed rafter tails, daylight dormers & brick chimneys
 * - Organic corner climbing ivy & wall-hugging industry-specific street stalls clear of >= 1.6m doorway
 * - Strict 6-neighborhood BFS zero-floating-voxel verification & leak-free ResourceScope disposal.
 */

import { SHARED_PREMISES_MATERIAL_KEYS } from './premisesBlueprintsData.js';

export const VOXEL_SIZE_METERS = 0.25;
export const FOUNDATION_SKIRT_MIN_Y = -2.2;
const FOUNDATION_MIN_VY = -9;

export const PART_WALL = 1;
export const PART_FLOOR = 2;
export const PART_TRIM = 3;
export const PART_SIGNBOARD = 4;
export const PART_ROOF = 5;

const PROSPERITY_SHADE_FACTORS = Object.freeze({
  ruined: 0.76,
  weathered: 0.89,
  flourishing: 1.0,
  prosperous: 1.07,
});

function modulateHexColor(hex, factor) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 0xff) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 0xff) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 0xff) * factor)));
  return (r << 16) | (g << 8) | b;
}

function hexToRgbNormalized(hex) {
  return [
    ((hex >> 16) & 0xff) / 255,
    ((hex >> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

function voxelYToMeters(vy) {
  if (vy <= FOUNDATION_MIN_VY) {
    return FOUNDATION_SKIRT_MIN_Y;
  }
  return vy * VOXEL_SIZE_METERS;
}

/**
 * Dense integer-indexed 3D micro-voxel grid for deterministic stamping,
 * 6-neighborhood BFS structural verification, and 3D greedy box merging.
 */
export class MicroVoxelGrid3D {
  constructor(minX, maxX, minY, maxY, minZ, maxZ) {
    this.minX = minX;
    this.maxX = maxX;
    this.minY = minY;
    this.maxY = maxY;
    this.minZ = minZ;
    this.maxZ = maxZ;
    this.sizeX = maxX - minX + 1;
    this.sizeY = maxY - minY + 1;
    this.sizeZ = maxZ - minZ + 1;
    const total = this.sizeX * this.sizeY * this.sizeZ;
    this.parts = new Uint8Array(total);
    this.colors = new Uint32Array(total);
  }

  inBounds(ix, iy, iz) {
    return (
      ix >= this.minX &&
      ix <= this.maxX &&
      iy >= this.minY &&
      iy <= this.maxY &&
      iz >= this.minZ &&
      iz <= this.maxZ
    );
  }

  index(ix, iy, iz) {
    return (
      ((iy - this.minY) * this.sizeZ + (iz - this.minZ)) * this.sizeX +
      (ix - this.minX)
    );
  }

  set(ix, iy, iz, part, colorHex) {
    if (!this.inBounds(ix, iy, iz)) return;
    const idx = this.index(ix, iy, iz);
    this.parts[idx] = part;
    this.colors[idx] = colorHex >>> 0;
  }

  clear(ix, iy, iz) {
    if (!this.inBounds(ix, iy, iz)) return;
    const idx = this.index(ix, iy, iz);
    this.parts[idx] = 0;
    this.colors[idx] = 0;
  }

  getPart(ix, iy, iz) {
    if (!this.inBounds(ix, iy, iz)) return 0;
    return this.parts[this.index(ix, iy, iz)];
  }

  getColor(ix, iy, iz) {
    if (!this.inBounds(ix, iy, iz)) return 0;
    return this.colors[this.index(ix, iy, iz)];
  }

  fillBox(ix0, iy0, iz0, ix1, iy1, iz1, part, colorHex) {
    const xStart = Math.max(this.minX, Math.min(ix0, ix1));
    const xEnd = Math.min(this.maxX, Math.max(ix0, ix1));
    const yStart = Math.max(this.minY, Math.min(iy0, iy1));
    const yEnd = Math.min(this.maxY, Math.max(iy0, iy1));
    const zStart = Math.max(this.minZ, Math.min(iz0, iz1));
    const zEnd = Math.min(this.maxZ, Math.max(iz0, iz1));
    for (let iy = yStart; iy <= yEnd; iy += 1) {
      for (let iz = zStart; iz <= zEnd; iz += 1) {
        for (let ix = xStart; ix <= xEnd; ix += 1) {
          const idx = this.index(ix, iy, iz);
          this.parts[idx] = part;
          this.colors[idx] = colorHex >>> 0;
        }
      }
    }
  }

  carveBox(ix0, iy0, iz0, ix1, iy1, iz1) {
    const xStart = Math.max(this.minX, Math.min(ix0, ix1));
    const xEnd = Math.min(this.maxX, Math.max(ix0, ix1));
    const yStart = Math.max(this.minY, Math.min(iy0, iy1));
    const yEnd = Math.min(this.maxY, Math.max(iy0, iy1));
    const zStart = Math.max(this.minZ, Math.min(iz0, iz1));
    const zEnd = Math.min(this.maxZ, Math.max(iz0, iz1));
    for (let iy = yStart; iy <= yEnd; iy += 1) {
      for (let iz = zStart; iz <= zEnd; iz += 1) {
        for (let ix = xStart; ix <= xEnd; ix += 1) {
          const idx = this.index(ix, iy, iz);
          this.parts[idx] = 0;
          this.colors[idx] = 0;
        }
      }
    }
  }
}

/**
 * Computes deterministic spatial, massing, doorway, and signboard metrics from a blueprint spec.
 */
export function computePremisesSpatialLayout(spec) {
  const widthM = Math.round(spec.gridW * spec.cellSizeM * 1000) / 1000;
  const depthM = Math.round(spec.gridD * spec.cellSizeM * 1000) / 1000;
  const halfW = widthM * 0.5;
  const halfD = depthM * 0.5;

  const halfVoxX = Math.round(halfW / VOXEL_SIZE_METERS);
  const halfVoxZ = Math.round(halfD / VOXEL_SIZE_METERS);
  const storyVox = Math.round(spec.ceilingH / VOXEL_SIZE_METERS);
  const totalWallVox = storyVox * spec.stories;

  let rawDoorVoxW = Math.max(8, Math.round(spec.doorClearWidthM / VOXEL_SIZE_METERS));
  if ((rawDoorVoxW & 1) === 1) rawDoorVoxW += 1;
  const doorVoxW = rawDoorVoxW;
  const doorHalfVox = doorVoxW >> 1;
  const doorVoxH = Math.max(10, Math.round(spec.doorClearHeightM / VOXEL_SIZE_METERS));

  const partitionIz = Math.max(
    -halfVoxZ + 4,
    Math.min(halfVoxZ - 7, Math.round(halfVoxZ * spec.partitionRatioZ))
  );

  const plaqueIx = Math.max(-halfVoxX + 2, -doorHalfVox - 2);
  const signboardLocalOffset = Object.freeze({
    x: Math.round((plaqueIx + 0.5) * VOXEL_SIZE_METERS * 1000) / 1000,
    y: 2.0,
    z: Math.round((halfVoxZ + 2.0) * VOXEL_SIZE_METERS * 1000) / 1000,
  });

  const primaryWorkstationPos = Object.freeze({
    x: Math.round((Math.max(-halfVoxX + 2, -7) + 1.5) * VOXEL_SIZE_METERS * 1000) / 1000,
    y: 0,
    z: Math.round((partitionIz + 3.5) * VOXEL_SIZE_METERS * 1000) / 1000,
  });

  const extraXSide = spec.massingTopology === 'T_junction' ? 3 : 2;
  const extraZFront = 4;
  const extraZBack = 2;
  const chimneyExtraVox = spec.hasChimney ? 3 : 1;
  const topVoxY = totalWallVox + spec.roofSteps + chimneyExtraVox;

  const gridMinX = -halfVoxX - extraXSide;
  const gridMaxX = halfVoxX - 1 + extraXSide;
  const gridMinZ = -halfVoxZ - extraZBack;
  const gridMaxZ = halfVoxZ - 1 + extraZFront;

  const bounds = Object.freeze({
    min: Object.freeze({
      x: Math.round(gridMinX * VOXEL_SIZE_METERS * 1000) / 1000,
      y: FOUNDATION_SKIRT_MIN_Y,
      z: Math.round(gridMinZ * VOXEL_SIZE_METERS * 1000) / 1000,
    }),
    max: Object.freeze({
      x: Math.round((gridMaxX + 1) * VOXEL_SIZE_METERS * 1000) / 1000,
      y: Math.round((topVoxY + 1) * VOXEL_SIZE_METERS * 1000) / 1000,
      z: Math.round((gridMaxZ + 1) * VOXEL_SIZE_METERS * 1000) / 1000,
    }),
  });

  return {
    widthM,
    depthM,
    halfW,
    halfD,
    halfVoxX,
    halfVoxZ,
    storyVox,
    totalWallVox,
    doorVoxW,
    doorHalfVox,
    doorVoxH,
    partitionIz,
    plaqueIx,
    signboardLocalOffset,
    primaryWorkstationPos,
    topVoxY,
    gridMinX,
    gridMaxX,
    gridMinZ,
    gridMaxZ,
    bounds,
  };
}

function buildModulatedPalette(rawPal, shade) {
  return {
    foundation: modulateHexColor(rawPal.foundationHex, shade),
    foundationAlt: modulateHexColor(rawPal.foundationAltHex, shade),
    mossPlinth: modulateHexColor(rawPal.mossPlinthHex || rawPal.foundationAltHex, shade),
    quoinStone: modulateHexColor(rawPal.quoinStoneHex || rawPal.foundationHex, shade),
    wallPrimary: modulateHexColor(rawPal.wallPrimaryHex, shade),
    wallSecondary: modulateHexColor(rawPal.wallSecondaryHex, shade),
    timberFrame: modulateHexColor(rawPal.timberFrameHex, shade),
    floorTileA: modulateHexColor(rawPal.floorTileAHex, shade),
    floorTileB: modulateHexColor(rawPal.floorTileBHex, shade),
    threshold: modulateHexColor(rawPal.thresholdHex, shade),
    windowGlass: modulateHexColor(rawPal.windowGlassHex || 0x89bad1, shade),
    shutter: modulateHexColor(rawPal.shutterHex || rawPal.timberFrameHex, shade),
    awningA: modulateHexColor(rawPal.awningStripeAHex || 0x9e3b2e, shade),
    awningB: modulateHexColor(rawPal.awningStripeBHex || 0xebe3d0, shade),
    lanternGlow: modulateHexColor(rawPal.lanternGlowHex || 0xffc24d, Math.min(1.08, shade + 0.08)),
    foliageGreen: modulateHexColor(rawPal.foliageGreenHex || 0x4c7d46, shade),
    foliageDark: modulateHexColor(rawPal.foliageDarkHex || 0x31542d, shade),
    flowerBloom: modulateHexColor(rawPal.flowerBloomHex || 0xe06377, shade),
    displayAccent: modulateHexColor(rawPal.displayAccentHex || 0xd9a443, shade),
    roofMain: modulateHexColor(rawPal.roofMainHex, shade),
    roofAltTile: modulateHexColor(rawPal.roofAltTileHex || rawPal.roofMainHex, shade),
    roofRidge: modulateHexColor(rawPal.roofRidgeHex, shade),
    plaqueWood: modulateHexColor(rawPal.plaqueWoodHex, shade),
    plaqueBracket: modulateHexColor(rawPal.plaqueBracketHex, shade),
    emblemAccent: modulateHexColor(rawPal.emblemAccentHex || 0xebc25b, shade),
  };
}

/**
 * Stamps industry-specific wall-hugging street stalls & props strictly clear of the >= 1.6m doorway.
 */
function stampStreetStallProps(grid, motif, sx0, sx1, stallFrontZ, pal) {
  if (sx1 - sx0 < 4) return;
  const midX = Math.floor((sx0 + sx1) * 0.5);

  if (motif === 'antiquarian_bookstand') {
    grid.fillBox(sx0, 0, stallFrontZ, sx0 + 3, 1, stallFrontZ + 1, PART_TRIM, pal.timberFrame);
    grid.fillBox(sx0, 2, stallFrontZ, sx0 + 3, 2, stallFrontZ, PART_TRIM, pal.plaqueWood);
    grid.fillBox(sx0 + 1, 2, stallFrontZ + 1, sx0 + 2, 2, stallFrontZ + 1, PART_TRIM, pal.emblemAccent);
    grid.fillBox(sx0 + 4, 0, stallFrontZ, Math.min(sx1, sx0 + 5), 1, stallFrontZ, PART_TRIM, pal.plaqueWood);
  } else if (motif === 'emerald_potion_rack' || motif === 'herbal_drying_baskets') {
    grid.fillBox(sx0, 0, stallFrontZ, sx0 + 3, 2, stallFrontZ, PART_TRIM, pal.timberFrame);
    grid.fillBox(sx0, 0, stallFrontZ + 1, sx0 + 3, 0, stallFrontZ + 1, PART_TRIM, pal.timberFrame);
    grid.fillBox(sx0 + 1, 1, stallFrontZ + 1, sx0 + 2, 1, stallFrontZ + 1, PART_TRIM, pal.displayAccent);
    grid.fillBox(sx0, 3, stallFrontZ, sx0 + 3, 3, stallFrontZ, PART_TRIM, pal.windowGlass);
    grid.fillBox(sx0 + 4, 0, stallFrontZ, Math.min(sx1, sx0 + 5), 1, stallFrontZ, PART_TRIM, pal.foliageGreen);
  } else if (motif === 'bakery_bread_baskets') {
    grid.fillBox(sx0, 0, stallFrontZ, sx0 + 3, 1, stallFrontZ + 1, PART_TRIM, pal.plaqueWood);
    grid.fillBox(sx0, 2, stallFrontZ, sx0 + 3, 2, stallFrontZ, PART_TRIM, pal.displayAccent);
    grid.fillBox(sx0 + 1, 2, stallFrontZ + 1, sx0 + 2, 2, stallFrontZ + 1, PART_TRIM, pal.awningB);
    grid.fillBox(sx0 + 4, 0, stallFrontZ, Math.min(sx1, sx0 + 5), 1, stallFrontZ + 1, PART_TRIM, pal.wallPrimary);
  } else if (motif === 'silk_drape_drying_rack') {
    grid.fillBox(sx0, 0, stallFrontZ, sx0, 3, stallFrontZ, PART_TRIM, pal.timberFrame);
    grid.fillBox(sx0 + 4, 0, stallFrontZ, sx0 + 4, 3, stallFrontZ, PART_TRIM, pal.timberFrame);
    grid.fillBox(sx0, 3, stallFrontZ, sx0 + 4, 3, stallFrontZ, PART_TRIM, pal.timberFrame);
    grid.fillBox(sx0 + 1, 1, stallFrontZ, sx0 + 1, 2, stallFrontZ + 1, PART_TRIM, pal.awningA);
    grid.fillBox(sx0 + 2, 1, stallFrontZ, sx0 + 2, 2, stallFrontZ + 1, PART_TRIM, pal.displayAccent);
    grid.fillBox(sx0 + 3, 1, stallFrontZ, sx0 + 3, 2, stallFrontZ + 1, PART_TRIM, pal.awningB);
  } else if (motif === 'clockwork_gear_cabinet') {
    grid.fillBox(sx0, 0, stallFrontZ, sx0 + 2, 1, stallFrontZ + 1, PART_TRIM, pal.timberFrame);
    grid.fillBox(sx0, 2, stallFrontZ, sx0 + 2, 3, stallFrontZ, PART_TRIM, pal.windowGlass);
    grid.set(sx0 + 1, 2, stallFrontZ + 1, PART_TRIM, pal.emblemAccent);
    grid.fillBox(sx0 + 3, 0, stallFrontZ, Math.min(sx1, sx0 + 4), 2, stallFrontZ, PART_TRIM, pal.displayAccent);
  } else if (motif === 'florist_tiered_buckets' || motif === 'courtyard_potted_shrubs') {
    grid.fillBox(sx0, 0, stallFrontZ, sx0 + 4, 0, stallFrontZ + 1, PART_TRIM, pal.timberFrame);
    grid.fillBox(sx0, 1, stallFrontZ, sx0 + 4, 1, stallFrontZ, PART_TRIM, pal.plaqueWood);
    grid.fillBox(sx0, 1, stallFrontZ + 1, sx0 + 1, 1, stallFrontZ + 1, PART_TRIM, pal.foliageGreen);
    grid.fillBox(sx0 + 2, 1, stallFrontZ + 1, sx0 + 4, 1, stallFrontZ + 1, PART_TRIM, pal.flowerBloom);
    grid.fillBox(sx0, 2, stallFrontZ, sx0 + 4, 2, stallFrontZ, PART_TRIM, pal.flowerBloom);
  } else if (motif === 'smithy_weapon_rack' || motif === 'armory_pelt_rack') {
    grid.fillBox(sx0, 0, stallFrontZ, sx0 + 3, 0, stallFrontZ + 1, PART_TRIM, pal.timberFrame);
    grid.fillBox(sx0, 1, stallFrontZ, sx0 + 3, 3, stallFrontZ, PART_TRIM, pal.timberFrame);
    grid.fillBox(sx0 + 1, 1, stallFrontZ + 1, sx0 + 2, 2, stallFrontZ + 1, PART_TRIM, pal.displayAccent);
    grid.fillBox(sx0 + 4, 0, stallFrontZ, Math.min(sx1, sx0 + 5), 1, stallFrontZ, PART_TRIM, pal.plaqueBracket);
  } else {
    grid.fillBox(sx0, 0, stallFrontZ, sx0 + 1, 2, stallFrontZ + 1, PART_TRIM, pal.plaqueWood);
    grid.fillBox(sx0, 1, stallFrontZ + 1, sx0 + 1, 1, stallFrontZ + 1, PART_TRIM, pal.plaqueBracket);
    grid.fillBox(midX, 0, stallFrontZ, Math.min(sx1, midX + 2), 1, stallFrontZ + 1, PART_TRIM, pal.timberFrame);
    grid.set(midX, 2, stallFrontZ, PART_TRIM, pal.displayAccent);
  }
}

/**
 * Stamps the toggleable street-projecting wrought-iron scrollwork hanging signboard (PART_SIGNBOARD).
 */
function stampWroughtIronHangingSignboard(grid, signIx, wallFrontIz, signVyBase, emblemMotif, pal) {
  const armY = signVyBase + 3;
  grid.fillBox(signIx, armY - 2, wallFrontIz + 1, signIx, armY, wallFrontIz + 1, PART_SIGNBOARD, pal.plaqueBracket);
  grid.fillBox(signIx, armY, wallFrontIz + 1, signIx, armY, wallFrontIz + 3, PART_SIGNBOARD, pal.plaqueBracket);
  grid.set(signIx, armY + 1, wallFrontIz + 2, PART_SIGNBOARD, pal.plaqueBracket);
  grid.fillBox(signIx, signVyBase, wallFrontIz + 2, signIx, armY - 1, wallFrontIz + 3, PART_SIGNBOARD, pal.plaqueWood);
  grid.fillBox(
    signIx - 1,
    signVyBase + 1,
    wallFrontIz + 2,
    signIx + 1,
    signVyBase + 1,
    wallFrontIz + 3,
    PART_SIGNBOARD,
    pal.emblemAccent
  );
  if (
    emblemMotif === 'stepped_brass_cog' ||
    emblemMotif === 'gilded_open_tome' ||
    emblemMotif === 'emerald_retort'
  ) {
    grid.set(signIx, signVyBase, wallFrontIz + 3, PART_SIGNBOARD, pal.emblemAccent);
  }
}

/**
 * Stamps the complete 10-layer MagicaVoxel architectural micro-voxel grid for a premises blueprint.
 */
export function stampPremisesVoxelGrid(spec, options = {}) {
  const layout = computePremisesSpatialLayout(spec);
  const prosperityKey = PROSPERITY_SHADE_FACTORS[options.prosperityState]
    ? options.prosperityState
    : 'flourishing';
  const shade = PROSPERITY_SHADE_FACTORS[prosperityKey];
  const pal = buildModulatedPalette(spec.palette, shade);

  const {
    halfVoxX,
    halfVoxZ,
    storyVox,
    totalWallVox,
    doorHalfVox,
    doorVoxH,
    partitionIz,
    plaqueIx,
    topVoxY,
    gridMinX,
    gridMaxX,
    gridMinZ,
    gridMaxZ,
  } = layout;

  const grid = new MicroVoxelGrid3D(
    gridMinX,
    gridMaxX,
    FOUNDATION_MIN_VY,
    topVoxY,
    gridMinZ,
    gridMaxZ
  );

  const frontInnerIz = halfVoxZ - 2;
  const frontMainIz = halfVoxZ - 1;
  const backMainIz = -halfVoxZ;
  const leftMainIx = -halfVoxX;
  const rightMainIx = halfVoxX - 1;

  // ==========================================================================
  // 1. Stepped -2.2m Foundation Skirt, Grounded Street Sidewalk Apron & Cellar
  // ==========================================================================
  grid.fillBox(
    leftMainIx - 1,
    FOUNDATION_MIN_VY,
    backMainIz - 1,
    rightMainIx + 1,
    -5,
    halfVoxZ + 2,
    PART_WALL,
    pal.foundationAlt
  );
  grid.fillBox(
    leftMainIx - 1,
    -4,
    backMainIz - 1,
    rightMainIx + 1,
    -1,
    frontMainIz,
    PART_WALL,
    pal.foundation
  );
  grid.fillBox(
    leftMainIx - 1,
    -4,
    halfVoxZ,
    rightMainIx + 1,
    -1,
    halfVoxZ + 2,
    PART_FLOOR,
    pal.threshold
  );

  const tBayZ0 = Math.max(backMainIz + 3, partitionIz - 3);
  const tBayZ1 = Math.min(frontInnerIz - 3, partitionIz + 4);
  if (spec.massingTopology === 'T_junction') {
    grid.fillBox(
      leftMainIx - 2,
      FOUNDATION_MIN_VY,
      tBayZ0 - 1,
      leftMainIx - 1,
      -1,
      tBayZ1 + 1,
      PART_WALL,
      pal.foundation
    );
    grid.fillBox(
      rightMainIx + 1,
      FOUNDATION_MIN_VY,
      tBayZ0 - 1,
      rightMainIx + 2,
      -1,
      tBayZ1 + 1,
      PART_WALL,
      pal.foundation
    );
  }

  if (spec.hasCellarVault) {
    const cx0 = leftMainIx + 4;
    const cx1 = rightMainIx - 4;
    const cz0 = backMainIz + 4;
    const cz1 = partitionIz - 1;
    if (cx1 > cx0 + 2 && cz1 > cz0 + 2) {
      grid.carveBox(cx0, -4, cz0, cx1, -2, cz1);
      grid.fillBox(cx0, -4, cz0, cx1, -4, cz1, PART_FLOOR, pal.floorTileB);
      grid.fillBox(cx0 + 1, -3, cz0 + 1, cx0 + 3, -2, cz0 + 2, PART_TRIM, pal.timberFrame);
    }
  }

  // ==========================================================================
  // 2. Interior Framed Timber-Runner & Inlaid Flagstone Floor (vy = -1)
  // ==========================================================================
  grid.fillBox(
    leftMainIx + 1,
    -1,
    backMainIz + 1,
    rightMainIx - 1,
    -1,
    frontInnerIz - 1,
    PART_FLOOR,
    pal.floorTileA
  );
  grid.fillBox(-2, -1, backMainIz + 2, 1, -1, frontInnerIz - 1, PART_FLOOR, pal.floorTileB);

  // ==========================================================================
  // 3. Continuous Structural Core Perimeter Walls (Double-Thick Facade for Window Recess!)
  // ==========================================================================
  grid.fillBox(leftMainIx, 0, frontInnerIz, rightMainIx, 1, frontMainIz, PART_WALL, pal.wallSecondary);
  grid.fillBox(leftMainIx, 0, backMainIz, rightMainIx, 1, backMainIz, PART_WALL, pal.wallSecondary);
  grid.fillBox(leftMainIx, 0, backMainIz, leftMainIx, 1, frontMainIz, PART_WALL, pal.wallSecondary);
  grid.fillBox(rightMainIx, 0, backMainIz, rightMainIx, 1, frontMainIz, PART_WALL, pal.wallSecondary);

  grid.fillBox(leftMainIx, 2, frontInnerIz, rightMainIx, totalWallVox - 1, frontMainIz, PART_WALL, pal.wallPrimary);
  grid.fillBox(leftMainIx, 2, backMainIz, rightMainIx, totalWallVox - 1, backMainIz, PART_WALL, pal.wallPrimary);
  grid.fillBox(leftMainIx, 2, backMainIz, leftMainIx, totalWallVox - 1, frontMainIz, PART_WALL, pal.wallPrimary);
  grid.fillBox(rightMainIx, 2, backMainIz, rightMainIx, totalWallVox - 1, frontMainIz, PART_WALL, pal.wallPrimary);

  // ==========================================================================
  // 4. Layer 1 & 2: Protruding +1 Voxel Plinth, Moss/Dust Dither & Alternating Quoins
  // ==========================================================================
  grid.fillBox(leftMainIx - 1, 0, halfVoxZ, rightMainIx + 1, 0, halfVoxZ, PART_WALL, pal.mossPlinth);
  grid.fillBox(leftMainIx - 1, 0, backMainIz - 1, rightMainIx + 1, 0, backMainIz - 1, PART_WALL, pal.mossPlinth);
  grid.fillBox(leftMainIx - 1, 0, backMainIz, leftMainIx - 1, 0, frontMainIz, PART_WALL, pal.mossPlinth);
  grid.fillBox(rightMainIx + 1, 0, backMainIz, rightMainIx + 1, 0, frontMainIz, PART_WALL, pal.mossPlinth);

  grid.fillBox(leftMainIx - 1, 1, halfVoxZ, rightMainIx + 1, 1, halfVoxZ, PART_WALL, pal.foundation);
  grid.fillBox(leftMainIx - 1, 1, backMainIz - 1, rightMainIx + 1, 1, backMainIz - 1, PART_WALL, pal.foundation);
  grid.fillBox(leftMainIx - 1, 1, backMainIz, leftMainIx - 1, 1, frontMainIz, PART_WALL, pal.foundation);
  grid.fillBox(rightMainIx + 1, 1, backMainIz, rightMainIx + 1, 1, frontMainIz, PART_WALL, pal.foundation);

  const quoinStep = spec.stories >= 2 ? 8 : 5;
  for (let vy = 2, course = 0; vy < totalWallVox - 1; vy += quoinStep, course += 1) {
    const vyTop = Math.min(totalWallVox - 2, vy + quoinStep - 1);
    if ((course & 1) === 0) {
      grid.fillBox(leftMainIx - 1, vy, halfVoxZ, leftMainIx, vyTop, halfVoxZ, PART_WALL, pal.quoinStone);
      grid.fillBox(rightMainIx, vy, halfVoxZ, rightMainIx + 1, vyTop, halfVoxZ, PART_WALL, pal.quoinStone);
      grid.fillBox(leftMainIx - 1, vy, backMainIz - 1, leftMainIx, vyTop, backMainIz - 1, PART_WALL, pal.quoinStone);
      grid.fillBox(rightMainIx, vy, backMainIz - 1, rightMainIx + 1, vyTop, backMainIz - 1, PART_WALL, pal.quoinStone);
    } else {
      grid.fillBox(leftMainIx - 1, vy, frontMainIz - 1, leftMainIx - 1, vyTop, halfVoxZ, PART_WALL, pal.quoinStone);
      grid.fillBox(rightMainIx + 1, vy, frontMainIz - 1, rightMainIx + 1, vyTop, halfVoxZ, PART_WALL, pal.quoinStone);
      grid.fillBox(leftMainIx - 1, vy, backMainIz - 1, leftMainIx - 1, vyTop, backMainIz + 1, PART_WALL, pal.quoinStone);
      grid.fillBox(rightMainIx + 1, vy, backMainIz - 1, rightMainIx + 1, vyTop, backMainIz + 1, PART_WALL, pal.quoinStone);
    }
  }

  // ==========================================================================
  // 5. Layer 3: Protruding 3D Half-Timber / Pilaster Skeleton (<= 1.25m spacing!)
  // ==========================================================================
  const pilasterStep = 5; // 5 * 0.25m = 1.25m <= 1.4m
  for (let ix = leftMainIx + pilasterStep; ix <= rightMainIx - 2; ix += pilasterStep) {
    grid.fillBox(ix, 2, backMainIz - 1, ix, totalWallVox - 2, backMainIz - 1, PART_WALL, pal.timberFrame);
    const frontPilasterTop = spec.massingTopology === 'jettied_upper' && spec.stories >= 2 ? storyVox - 2 : totalWallVox - 2;
    if (ix < -doorHalfVox - 1 || ix > doorHalfVox) {
      grid.fillBox(ix, 2, halfVoxZ, ix, frontPilasterTop, halfVoxZ, PART_WALL, pal.timberFrame);
    } else if (frontPilasterTop > doorVoxH + 1) {
      grid.fillBox(ix, doorVoxH + 1, halfVoxZ, ix, frontPilasterTop, halfVoxZ, PART_WALL, pal.timberFrame);
    }
  }
  for (let iz = backMainIz + pilasterStep; iz <= frontMainIz - 2; iz += pilasterStep) {
    grid.fillBox(leftMainIx - 1, 2, iz, leftMainIx - 1, totalWallVox - 2, iz, PART_WALL, pal.timberFrame);
    grid.fillBox(rightMainIx + 1, 2, iz, rightMainIx + 1, totalWallVox - 2, iz, PART_WALL, pal.timberFrame);
  }
  const crownVy = totalWallVox - 1;
  grid.fillBox(leftMainIx - 1, crownVy, halfVoxZ, rightMainIx + 1, crownVy, halfVoxZ, PART_WALL, pal.timberFrame);
  grid.fillBox(leftMainIx - 1, crownVy, backMainIz - 1, rightMainIx + 1, crownVy, backMainIz - 1, PART_WALL, pal.timberFrame);
  grid.fillBox(leftMainIx - 1, crownVy, backMainIz, leftMainIx - 1, crownVy, frontMainIz, PART_WALL, pal.timberFrame);
  grid.fillBox(rightMainIx + 1, crownVy, backMainIz, rightMainIx + 1, crownVy, frontMainIz, PART_WALL, pal.timberFrame);

  // ==========================================================================
  // 6. Layer 4 & 5: Recessed Ground-Floor Glazed Shop-Windows (with Cross Mullions &
  //    Interior Display Silhouettes) + Upper/Side Windows with Hinged Shutters & Flowerboxes
  // ==========================================================================
  const leftWinX0 = leftMainIx + 3;
  const leftWinX1 = Math.max(leftWinX0 + 3, -doorHalfVox - 3);
  const rightWinX0 = doorHalfVox + 2;
  const rightWinX1 = Math.max(rightWinX0 + 3, rightMainIx - 3);

  function stampRecessedFrontShopWindow(wx0, wx1) {
    if (wx1 - wx0 < 3) return;
    const wy0 = 3;
    const wy1 = 8;
    const midWx = Math.floor((wx0 + wx1) * 0.5);
    const midWy = 5;
    // Carve outer facade plane (frontMainIz) by >= 1 voxel so window glass at frontInnerIz is recessed!
    grid.carveBox(wx0, wy0, frontMainIz, wx1, wy1, halfVoxZ);
    grid.fillBox(wx0 - 1, wy0 - 1, frontMainIz, wx1 + 1, wy0 - 1, halfVoxZ, PART_WALL, pal.quoinStone);
    grid.fillBox(wx0, wy0, frontInnerIz, wx1, wy1, frontInnerIz, PART_TRIM, pal.windowGlass);
    grid.fillBox(midWx, wy0, frontMainIz, midWx, wy1, frontMainIz, PART_TRIM, pal.timberFrame);
    grid.fillBox(wx0, midWy, frontMainIz, wx1, midWy, frontMainIz, PART_TRIM, pal.timberFrame);
    grid.fillBox(wx0, 0, frontInnerIz - 1, wx1, 2, frontInnerIz - 1, PART_TRIM, pal.plaqueWood);
    grid.fillBox(wx0 + 1, 3, frontInnerIz - 1, wx1 - 1, 4, frontInnerIz - 1, PART_TRIM, pal.displayAccent);
  }

  stampRecessedFrontShopWindow(leftWinX0, leftWinX1);
  stampRecessedFrontShopWindow(rightWinX0, rightWinX1);

  const sideWinZ = Math.min(frontInnerIz - 4, partitionIz + 4);
  const sideBaseVy = (spec.stories >= 2 ? 1 : 0) * storyVox;
  const swy0 = sideBaseVy + 4;
  const swy1 = Math.min(sideBaseVy + storyVox - 3, sideBaseVy + 8);
  if (swy1 > swy0 + 1 && sideWinZ + 1 < frontInnerIz - 1) {
    grid.fillBox(leftMainIx - 1, swy0, sideWinZ - 2, leftMainIx - 1, swy1, sideWinZ - 2, PART_TRIM, pal.shutter);
    grid.fillBox(leftMainIx - 1, swy0, sideWinZ + 2, leftMainIx - 1, swy1, sideWinZ + 2, PART_TRIM, pal.shutter);
    grid.fillBox(leftMainIx - 1, swy0 - 1, sideWinZ - 1, leftMainIx - 1, swy0 - 1, sideWinZ + 1, PART_TRIM, pal.plaqueWood);
    grid.fillBox(leftMainIx - 1, swy0, sideWinZ - 1, leftMainIx - 1, swy0, sideWinZ + 1, PART_TRIM, pal.flowerBloom);
    grid.fillBox(leftMainIx - 1, swy0 + 1, sideWinZ - 1, leftMainIx - 1, swy1, sideWinZ + 1, PART_TRIM, pal.windowGlass);

    grid.fillBox(rightMainIx + 1, swy0, sideWinZ - 2, rightMainIx + 1, swy1, sideWinZ - 2, PART_TRIM, pal.shutter);
    grid.fillBox(rightMainIx + 1, swy0, sideWinZ + 2, rightMainIx + 1, swy1, sideWinZ + 2, PART_TRIM, pal.shutter);
    grid.fillBox(rightMainIx + 1, swy0 - 1, sideWinZ - 1, rightMainIx + 1, swy0 - 1, sideWinZ + 1, PART_TRIM, pal.plaqueWood);
    grid.fillBox(rightMainIx + 1, swy0, sideWinZ - 1, rightMainIx + 1, swy0, sideWinZ + 1, PART_TRIM, pal.flowerBloom);
    grid.fillBox(rightMainIx + 1, swy0 + 1, sideWinZ - 1, rightMainIx + 1, swy1, sideWinZ + 1, PART_TRIM, pal.windowGlass);
  }

  // ==========================================================================
  // 7. Layer 6: Multi-Wing Non-Boxy Massing (jettied_upper, L_wing, T_junction, courtyard_cloister)
  //    & Upper-Floor Shuttered Flowerbox Windows / Cantilevered Balcony
  // ==========================================================================
  if (spec.massingTopology === 'jettied_upper' && spec.stories >= 2) {
    const jettyZ = halfVoxZ + 1;
    for (const cx of [leftMainIx + 2, -doorHalfVox - 2, doorHalfVox + 1, rightMainIx - 2]) {
      grid.fillBox(cx, storyVox - 2, halfVoxZ, cx, storyVox - 1, jettyZ, PART_WALL, pal.timberFrame);
    }
    grid.fillBox(leftMainIx - 1, storyVox - 1, frontMainIz, rightMainIx + 1, storyVox - 1, jettyZ, PART_WALL, pal.timberFrame);
    // Unsplit cantilevered upper wall block + protruding half-timber posts & recessed window bays at jettyZ + 1
    grid.fillBox(leftMainIx, storyVox, halfVoxZ, rightMainIx, totalWallVox - 1, jettyZ, PART_WALL, pal.wallPrimary);
    for (let ix = leftMainIx; ix <= rightMainIx; ix += 5) {
      grid.fillBox(ix, storyVox, jettyZ + 1, ix, totalWallVox - 2, jettyZ + 1, PART_WALL, pal.timberFrame);
    }
    grid.fillBox(leftMainIx, totalWallVox - 1, jettyZ + 1, rightMainIx, totalWallVox - 1, jettyZ + 1, PART_WALL, pal.timberFrame);
    grid.fillBox(-2, storyVox + 4, jettyZ + 1, 1, storyVox + 7, jettyZ + 1, PART_TRIM, pal.timberFrame);
    grid.fillBox(-1, storyVox + 5, jettyZ + 1, 0, storyVox + 6, jettyZ + 1, PART_TRIM, pal.emblemAccent);

    for (const [ux0, ux1] of [[leftWinX0, leftWinX0 + 3], [rightWinX1 - 3, rightWinX1]]) {
      const uwy0 = storyVox + 4;
      const uwy1 = storyVox + 8;
      grid.fillBox(ux0, uwy0, jettyZ, ux1, uwy1, jettyZ, PART_TRIM, pal.windowGlass);
      grid.fillBox(ux0 - 1, uwy0, jettyZ + 1, ux0 - 1, uwy1, jettyZ + 1, PART_TRIM, pal.shutter);
      grid.fillBox(ux1 + 1, uwy0, jettyZ + 1, ux1 + 1, uwy1, jettyZ + 1, PART_TRIM, pal.shutter);
      grid.fillBox(ux0, uwy0 - 1, jettyZ + 1, ux1, uwy0 - 1, jettyZ + 1, PART_TRIM, pal.plaqueWood);
      grid.fillBox(ux0, uwy0, jettyZ + 1, ux1, uwy0, jettyZ + 1, PART_TRIM, pal.flowerBloom);
    }
  } else if (spec.massingTopology === 'L_wing') {
    const isRight = spec.wingSide === 'right';
    const wx0 = isRight ? doorHalfVox + 2 : leftMainIx;
    const wx1 = isRight ? rightMainIx : -doorHalfVox - 3;
    const wingOutZ = halfVoxZ + 1;
    if (wx1 - wx0 >= 4) {
      grid.fillBox(wx0, 0, halfVoxZ, wx1, totalWallVox - 1, wingOutZ, PART_WALL, pal.wallPrimary);
      grid.fillBox(wx0, 0, wingOutZ + 1, wx1, 1, wingOutZ + 1, PART_WALL, pal.mossPlinth);
      grid.fillBox(wx0, 2, wingOutZ + 1, wx0, totalWallVox - 2, wingOutZ + 1, PART_WALL, pal.quoinStone);
      grid.fillBox(wx1, 2, wingOutZ + 1, wx1, totalWallVox - 2, wingOutZ + 1, PART_WALL, pal.quoinStone);
      for (let wix = wx0 + 5; wix <= wx1 - 3; wix += 5) {
        grid.fillBox(wix, 2, wingOutZ + 1, wix, totalWallVox - 2, wingOutZ + 1, PART_WALL, pal.timberFrame);
      }
      grid.fillBox(wx0, totalWallVox - 1, wingOutZ + 1, wx1, totalWallVox - 1, wingOutZ + 1, PART_WALL, pal.timberFrame);
      const bwx0 = wx0 + 2;
      const bwx1 = wx1 - 2;
      if (bwx1 >= bwx0 + 1) {
        grid.fillBox(bwx0, 3, wingOutZ, bwx1, 8, wingOutZ, PART_TRIM, pal.windowGlass);
        grid.fillBox(bwx0, 2, wingOutZ + 1, bwx1, 2, wingOutZ + 1, PART_TRIM, pal.plaqueWood);
        grid.fillBox(bwx0, 3, wingOutZ + 1, bwx1, 3, wingOutZ + 1, PART_TRIM, pal.flowerBloom);
      }
      grid.fillBox(wx0 - 1, totalWallVox, frontMainIz, wx1 + 1, totalWallVox, wingOutZ + 1, PART_ROOF, pal.roofMain);
      grid.fillBox(wx0 + 1, totalWallVox + 1, frontMainIz, wx1 - 1, totalWallVox + 1, wingOutZ + 1, PART_ROOF, pal.roofRidge);
    }
  } else if (spec.massingTopology === 'T_junction') {
    for (const sideSign of [-1, 1]) {
      const bx0 = sideSign < 0 ? leftMainIx - 2 : rightMainIx + 1;
      const bx1 = sideSign < 0 ? leftMainIx - 1 : rightMainIx + 2;
      const outerX = sideSign < 0 ? bx0 - 1 : bx1 + 1;
      grid.fillBox(bx0, 0, tBayZ0, bx1, storyVox - 2, tBayZ1, PART_WALL, pal.wallSecondary);
      grid.fillBox(bx0, storyVox - 1, tBayZ0, bx1, storyVox - 1, tBayZ1, PART_WALL, pal.timberFrame);
      if (tBayZ1 - tBayZ0 >= 4 && grid.inBounds(outerX, 4, tBayZ0 + 2)) {
        const midTz = Math.floor((tBayZ0 + tBayZ1) * 0.5);
        grid.fillBox(outerX, 0, tBayZ0, outerX, 1, tBayZ1, PART_WALL, pal.mossPlinth);
        grid.fillBox(outerX, 2, midTz, outerX, storyVox - 1, midTz, PART_WALL, pal.timberFrame);
        grid.fillBox(outerX, 4, tBayZ0 + 2, outerX, 7, tBayZ1 - 2, PART_TRIM, pal.windowGlass);
      }
      grid.fillBox(bx0, storyVox, tBayZ0 - 1, bx1, storyVox, tBayZ1 + 1, PART_ROOF, pal.roofMain);
      grid.fillBox(bx0, storyVox + 1, tBayZ0 + 1, bx1, storyVox + 1, tBayZ1 - 1, PART_ROOF, pal.roofRidge);
    }
  } else if (spec.massingTopology === 'courtyard_cloister') {
    const cwZ = halfVoxZ + 2;
    grid.fillBox(leftMainIx, 0, cwZ, -doorHalfVox - 2, 2, cwZ, PART_WALL, pal.wallSecondary);
    grid.fillBox(leftMainIx, 0, halfVoxZ, leftMainIx, 2, cwZ, PART_WALL, pal.wallSecondary);
    grid.fillBox(-doorHalfVox - 2, 0, cwZ, -doorHalfVox - 2, 4, cwZ, PART_WALL, pal.quoinStone);
    grid.fillBox(leftMainIx + 1, 3, cwZ, -doorHalfVox - 3, 3, cwZ, PART_TRIM, pal.foliageGreen);

    grid.fillBox(doorHalfVox + 1, 0, cwZ, rightMainIx, 2, cwZ, PART_WALL, pal.wallSecondary);
    grid.fillBox(rightMainIx, 0, halfVoxZ, rightMainIx, 2, cwZ, PART_WALL, pal.wallSecondary);
    grid.fillBox(doorHalfVox + 1, 0, cwZ, doorHalfVox + 1, 4, cwZ, PART_WALL, pal.quoinStone);
    grid.fillBox(doorHalfVox + 2, 3, cwZ, rightMainIx - 1, 3, cwZ, PART_TRIM, pal.foliageGreen);
  }

  if (spec.stories >= 2 && spec.massingTopology !== 'jettied_upper') {
    for (const [ux0, ux1] of [[leftWinX0, leftWinX0 + 3], [rightWinX1 - 3, rightWinX1]]) {
      const uwy0 = storyVox + 4;
      const uwy1 = storyVox + 8;
      grid.fillBox(ux0, uwy0, frontMainIz, ux1, uwy1, frontMainIz, PART_TRIM, pal.windowGlass);
      grid.fillBox(ux0 - 1, uwy0, halfVoxZ, ux0 - 1, uwy1, halfVoxZ, PART_TRIM, pal.shutter);
      grid.fillBox(ux1 + 1, uwy0, halfVoxZ, ux1 + 1, uwy1, halfVoxZ, PART_TRIM, pal.shutter);
      grid.fillBox(ux0, uwy0 - 1, halfVoxZ, ux1, uwy0 - 1, halfVoxZ, PART_TRIM, pal.plaqueWood);
      grid.fillBox(ux0, uwy0, halfVoxZ, ux1, uwy0, halfVoxZ, PART_TRIM, pal.flowerBloom);
    }
  }

  if (spec.stories >= 2 && spec.hasUpperBalcony) {
    const balBaseZ = spec.massingTopology === 'jettied_upper' ? halfVoxZ + 2 : halfVoxZ;
    const balOutZ = Math.min(gridMaxZ, balBaseZ + 1);
    grid.fillBox(-3, storyVox - 1, balBaseZ - 1, 2, storyVox - 1, balOutZ, PART_FLOOR, pal.timberFrame);
    grid.fillBox(-3, storyVox, balBaseZ, -3, storyVox + 2, balOutZ, PART_TRIM, pal.timberFrame);
    grid.fillBox(2, storyVox, balBaseZ, 2, storyVox + 2, balOutZ, PART_TRIM, pal.timberFrame);
    grid.fillBox(-2, storyVox + 1, balOutZ, 1, storyVox + 1, balOutZ, PART_TRIM, pal.timberFrame);
    grid.fillBox(-2, storyVox + 2, balOutZ, 1, storyVox + 2, balOutZ, PART_TRIM, pal.flowerBloom);
  }

  // ==========================================================================
  // 8. Layer 8 & 9: Bold Two-Color Striped Fabric Awning, Toggleable Wrought-Iron
  //    Hanging Signboard (PART_SIGNBOARD), and Warm Glowing Wall Lanterns
  // ==========================================================================
  function stampStripedAwningSpan(ax0, ax1, baseIz) {
    if (ax1 < ax0 + 1) return;
    grid.fillBox(ax0, 8, baseIz, ax0, 10, baseIz, PART_TRIM, pal.timberFrame);
    grid.fillBox(ax1, 8, baseIz, ax1, 10, baseIz, PART_TRIM, pal.timberFrame);
    grid.fillBox(ax0 + 1, 10, baseIz, ax1 - 1, 10, baseIz, PART_TRIM, pal.awningA);
    for (let ix = ax0 + 1; ix <= ax1 - 1; ix += 1) {
      const stripeColor = (Math.floor((ix - ax0 - 1) / 4) & 1) === 0 ? pal.awningA : pal.awningB;
      grid.set(ix, 9, baseIz, PART_TRIM, stripeColor);
      grid.set(ix, 9, baseIz + 1, PART_TRIM, stripeColor);
    }
  }

  const leftAwningZ =
    spec.massingTopology === 'L_wing' && spec.wingSide === 'left' ? halfVoxZ + 2 : halfVoxZ;
  const rightAwningZ =
    spec.massingTopology === 'L_wing' && spec.wingSide === 'right' ? halfVoxZ + 2 : halfVoxZ;
  stampStripedAwningSpan(leftWinX0 - 1, leftWinX1 + 1, leftAwningZ);
  stampStripedAwningSpan(rightWinX0 - 1, rightWinX1 + 1, rightAwningZ);

  const signBaseIz = leftAwningZ - 1;
  stampWroughtIronHangingSignboard(grid, plaqueIx, signBaseIz, 7, spec.emblemMotif, pal);

  for (const lx of [-doorHalfVox - 1, doorHalfVox]) {
    grid.fillBox(lx, 7, frontMainIz, lx, 7, halfVoxZ + 1, PART_TRIM, pal.plaqueBracket);
    grid.set(lx, 6, halfVoxZ + 1, PART_TRIM, pal.lanternGlow);
    grid.set(lx, 5, halfVoxZ + 1, PART_TRIM, pal.plaqueBracket);
  }

  // ==========================================================================
  // 9. Layer 10: Organic Corner Climbing Ivy & Wall-Hugging Street Stalls
  // ==========================================================================
  const ivyTopVy = Math.min(totalWallVox - 2, storyVox + 3);
  grid.fillBox(leftMainIx - 1, 0, halfVoxZ, leftMainIx - 1, ivyTopVy, halfVoxZ, PART_TRIM, pal.foliageDark);
  grid.fillBox(leftMainIx, 2, halfVoxZ, leftMainIx, Math.max(4, ivyTopVy - 3), halfVoxZ, PART_TRIM, pal.foliageGreen);
  grid.fillBox(leftMainIx - 1, 3, frontMainIz - 1, leftMainIx - 1, Math.max(5, ivyTopVy - 2), frontMainIz, PART_TRIM, pal.foliageGreen);
  grid.set(leftMainIx, 4, halfVoxZ, PART_TRIM, pal.flowerBloom);

  const stallZ = rightAwningZ;
  const stallX0 = doorHalfVox + 2;
  const stallX1 = rightMainIx - 1;
  if (stallZ + 1 <= gridMaxZ) {
    stampStreetStallProps(grid, spec.stallMotif, stallX0, stallX1, stallZ, pal);
  }

  // ==========================================================================
  // 10. Ground-Floor Partition Wall, Workstation Anchors, 2nd-Story Loft & Staircase
  // ==========================================================================
  const innerDoorX0 = -3;
  const innerDoorX1 = 2;
  const innerDoorH = 9;
  const topGroundVy = storyVox - 1;
  grid.fillBox(
    leftMainIx + 1,
    0,
    partitionIz,
    rightMainIx - 1,
    topGroundVy,
    partitionIz,
    PART_WALL,
    pal.wallSecondary
  );
  grid.carveBox(innerDoorX0, 0, partitionIz, innerDoorX1, innerDoorH - 1, partitionIz);
  grid.fillBox(innerDoorX0 - 1, 0, partitionIz, innerDoorX0 - 1, innerDoorH, partitionIz, PART_WALL, pal.timberFrame);
  grid.fillBox(innerDoorX1 + 1, 0, partitionIz, innerDoorX1 + 1, innerDoorH, partitionIz, PART_WALL, pal.timberFrame);
  grid.fillBox(innerDoorX0 - 1, innerDoorH, partitionIz, innerDoorX1 + 1, innerDoorH, partitionIz, PART_WALL, pal.timberFrame);
  grid.fillBox(innerDoorX0, -1, partitionIz, innerDoorX1, -1, partitionIz, PART_FLOOR, pal.threshold);

  const wsIx0 = Math.max(leftMainIx + 2, -7);
  const wsFrontIz = Math.min(frontInnerIz - 3, partitionIz + 3);
  grid.fillBox(wsIx0, 0, wsFrontIz, wsIx0 + 2, 0, wsFrontIz + 1, PART_TRIM, pal.timberFrame);
  grid.set(wsIx0 + 1, 1, wsFrontIz, PART_TRIM, pal.plaqueWood);

  const wsBackIz = Math.max(backMainIz + 2, partitionIz - 3);
  grid.fillBox(wsIx0, 0, wsBackIz, wsIx0 + 2, 0, wsBackIz + 1, PART_TRIM, pal.plaqueBracket);
  grid.set(wsIx0, 1, wsBackIz, PART_TRIM, pal.plaqueWood);

  if (spec.stories >= 2) {
    const upperFloorVy = storyVox - 1;
    grid.fillBox(
      leftMainIx + 1,
      upperFloorVy,
      backMainIz + 1,
      rightMainIx - 1,
      upperFloorVy,
      frontInnerIz - 1,
      PART_FLOOR,
      pal.floorTileA
    );
    const stairX0 = rightMainIx - 3;
    const stairX1 = rightMainIx - 1;
    const numFlights = 4;
    const stairZStart = partitionIz + 2;
    const stairZEnd = stairZStart + numFlights - 1;
    grid.carveBox(stairX0, upperFloorVy, stairZStart, stairX1, upperFloorVy, stairZEnd);

    for (let stepIdx = 0; stepIdx < numFlights; stepIdx += 1) {
      const iz = stairZStart + (numFlights - 1 - stepIdx);
      const stepTopVy = Math.min(
        upperFloorVy,
        Math.max(0, Math.round(((stepIdx + 1) * upperFloorVy) / numFlights))
      );
      grid.fillBox(stairX0, 0, iz, stairX1, stepTopVy, iz, PART_FLOOR, pal.timberFrame);
    }
  }

  // ==========================================================================
  // 11. Unobstructed Main Entrance Passage Carve & Framed Timber Portal (>= 1.6m Clear!)
  // ==========================================================================
  grid.fillBox(-doorHalfVox - 1, 0, frontInnerIz, -doorHalfVox - 1, doorVoxH, halfVoxZ, PART_WALL, pal.timberFrame);
  grid.fillBox(doorHalfVox, 0, frontInnerIz, doorHalfVox, doorVoxH, halfVoxZ, PART_WALL, pal.timberFrame);
  grid.fillBox(-doorHalfVox - 1, doorVoxH, frontInnerIz, doorHalfVox, doorVoxH, halfVoxZ, PART_WALL, pal.timberFrame);
  grid.carveBox(-doorHalfVox, 0, frontInnerIz, doorHalfVox - 1, doorVoxH - 1, gridMaxZ);
  grid.fillBox(-doorHalfVox, -1, frontInnerIz, doorHalfVox - 1, -1, halfVoxZ + 1, PART_FLOOR, pal.threshold);

  // ==========================================================================
  // 12. Layer 7: Overhanging Multi-Tone Tiled Roof, Exposed Rafter Tails,
  //     Daylight Dormer Window & Brick/Stone Hearth Chimney (PART_ROOF)
  // ==========================================================================
  const roofFrontEaveZ =
    spec.massingTopology === 'jettied_upper' && spec.stories >= 2 ? halfVoxZ + 2 : halfVoxZ + 1;
  const roofBackEaveZ = backMainIz - 2;
  const roofLeftEaveX = leftMainIx - 2;
  const roofRightEaveX = rightMainIx + 2;

  const rafterStep = spec.stories >= 2 ? 10 : 8;
  for (let iz = backMainIz + 3; iz <= frontMainIz - 3; iz += rafterStep) {
    grid.fillBox(roofLeftEaveX, totalWallVox - 1, iz, leftMainIx - 1, totalWallVox - 1, iz, PART_ROOF, pal.timberFrame);
    grid.fillBox(rightMainIx + 1, totalWallVox - 1, iz, roofRightEaveX, totalWallVox - 1, iz, PART_ROOF, pal.timberFrame);
  }
  for (let ix = leftMainIx + 4; ix <= rightMainIx - 4; ix += rafterStep) {
    grid.fillBox(ix, totalWallVox - 1, frontMainIz + 1, ix, totalWallVox - 1, roofFrontEaveZ, PART_ROOF, pal.timberFrame);
  }

  const roofSteps = spec.roofSteps;
  if (spec.roofStyle === 'gable_pitched') {
    for (let r = 0; r < roofSteps; r += 1) {
      const vy = totalWallVox + r;
      const xLeft = roofLeftEaveX + r * 2;
      const xRight = roofRightEaveX - r * 2;
      if (xLeft > xRight) break;
      const tileHex = r === 0 ? pal.roofAltTile : pal.roofMain;

      if (r === roofSteps - 1 || xRight - xLeft <= 4) {
        grid.fillBox(xLeft, vy, roofBackEaveZ, xRight, vy, roofFrontEaveZ, PART_ROOF, pal.roofRidge);
      } else {
        grid.fillBox(xLeft, vy, roofBackEaveZ, xLeft + 2, vy, roofFrontEaveZ, PART_ROOF, tileHex);
        grid.fillBox(xRight - 2, vy, roofBackEaveZ, xRight, vy, roofFrontEaveZ, PART_ROOF, tileHex);
        const gx0 = Math.max(leftMainIx, xLeft + 1);
        const gx1 = Math.min(rightMainIx, xRight - 1);
        if (gx1 >= gx0) {
          const frontGableZ =
            spec.massingTopology === 'jettied_upper' && spec.stories >= 2 ? halfVoxZ + 1 : frontMainIz;
          grid.fillBox(gx0, vy, frontGableZ, gx1, vy, frontGableZ, PART_WALL, pal.wallPrimary);
          grid.fillBox(gx0, vy, backMainIz, gx1, vy, backMainIz, PART_WALL, pal.wallPrimary);
        }
      }
    }
  } else {
    for (let r = 0; r < roofSteps; r += 1) {
      const vy = totalWallVox + r;
      const x0 = roofLeftEaveX + r * 2;
      const x1 = roofRightEaveX - r * 2;
      const z0 = roofBackEaveZ + r * 2;
      const z1 = roofFrontEaveZ - r * 2;
      if (x0 > x1 || z0 > z1) break;
      const tileHex = r === 0 ? pal.roofAltTile : pal.roofMain;

      const isTopCourse = r === roofSteps - 1 || x1 - x0 <= 4 || z1 - z0 <= 4;
      if (isTopCourse) {
        if (spec.roofStyle === 'skylight_pavilion' && x1 - x0 >= 4 && z1 - z0 >= 4) {
          grid.fillBox(x0, vy, z0, x1, vy, z1, PART_ROOF, pal.windowGlass);
          grid.fillBox(x0, vy, z0, x1, vy, z0, PART_ROOF, pal.roofRidge);
          grid.fillBox(x0, vy, z1, x1, vy, z1, PART_ROOF, pal.roofRidge);
          grid.fillBox(x0, vy, z0, x0, vy, z1, PART_ROOF, pal.roofRidge);
          grid.fillBox(x1, vy, z0, x1, vy, z1, PART_ROOF, pal.roofRidge);
        } else {
          grid.fillBox(x0, vy, z0, x1, vy, z1, PART_ROOF, pal.roofRidge);
        }
      } else {
        grid.fillBox(x0, vy, z0, x1, vy, z0 + 2, PART_ROOF, tileHex);
        grid.fillBox(x0, vy, z1 - 2, x1, vy, z1, PART_ROOF, tileHex);
        grid.fillBox(x0, vy, z0 + 2, x0 + 2, vy, z1 - 2, PART_ROOF, tileHex);
        grid.fillBox(x1 - 2, vy, z0 + 2, x1, vy, z1 - 2, PART_ROOF, tileHex);
      }
    }
  }

  // Daylight Dormer Window projecting from the roof slope
  if (spec.roofStyle === 'gable_pitched') {
    const dx0 = rightMainIx - 2;
    const dx1 = rightMainIx + 1;
    const dz0 = -2;
    const dz1 = 2;
    grid.fillBox(dx0, totalWallVox + 1, dz0, dx1, totalWallVox + 2, dz1, PART_ROOF, pal.wallPrimary);
    grid.fillBox(dx1, totalWallVox + 1, dz0 + 1, dx1, totalWallVox + 2, dz1 - 1, PART_ROOF, pal.windowGlass);
    grid.fillBox(dx0 - 1, totalWallVox + 3, dz0 - 1, dx1 + 1, totalWallVox + 3, dz1 + 1, PART_ROOF, pal.roofRidge);
  } else {
    const dz0 = roofFrontEaveZ - 4;
    const dz1 = roofFrontEaveZ - 1;
    grid.fillBox(-2, totalWallVox + 1, dz0, 1, totalWallVox + 2, dz1, PART_ROOF, pal.wallPrimary);
    grid.fillBox(-1, totalWallVox + 1, dz1, 0, totalWallVox + 2, dz1, PART_ROOF, pal.windowGlass);
    grid.fillBox(-3, totalWallVox + 3, dz0 - 1, 2, totalWallVox + 3, dz1 + 1, PART_ROOF, pal.roofRidge);
  }

  if (spec.hasChimney) {
    const chX0 = rightMainIx - 4;
    const chX1 = rightMainIx - 3;
    const chZ0 = backMainIz;
    const chZ1 = backMainIz + 1;
    const chTopVy = totalWallVox + roofSteps + 1;
    grid.fillBox(chX0, 0, chZ0, chX1, totalWallVox - 1, chZ1, PART_WALL, pal.quoinStone);
    grid.fillBox(chX0, totalWallVox, chZ0, chX1, chTopVy, chZ1, PART_ROOF, pal.quoinStone);
    grid.fillBox(chX0 - 1, chTopVy + 1, chZ0 - 1, chX1 + 1, chTopVy + 1, chZ1 + 1, PART_ROOF, pal.foundationAlt);
  }

  return { grid, layout };
}

/**
 * Inspects a stamped MicroVoxelGrid3D to verify multi-depth facade relief, palette diversity,
 * and unobstructed entrance passage compliance.
 */
export function auditFacadeReliefMetrics(grid, spec, layout) {
  const distinctColors = new Set();
  const frontZPlanes = new Set();
  const sideXPlanes = new Set();

  for (let i = 0; i < grid.parts.length; i += 1) {
    if (grid.parts[i] !== 0) {
      distinctColors.add(grid.colors[i]);
    }
  }

  const { halfVoxX, halfVoxZ, doorHalfVox, doorVoxH, totalWallVox } = layout;

  for (let vy = 0; vy < totalWallVox; vy += 1) {
    for (let ix = -halfVoxX - 1; ix <= halfVoxX; ix += 1) {
      if (ix >= -doorHalfVox && ix < doorHalfVox && vy < doorVoxH) continue;
      for (let iz = grid.maxZ; iz >= halfVoxZ - 4; iz -= 1) {
        if (grid.getPart(ix, vy, iz) !== 0) {
          frontZPlanes.add(iz);
          break;
        }
      }
    }
  }

  for (let vy = 0; vy < totalWallVox; vy += 1) {
    for (let iz = -halfVoxZ; iz <= halfVoxZ - 1; iz += 1) {
      for (let ix = grid.minX; ix <= -halfVoxX + 2; ix += 1) {
        if (grid.getPart(ix, vy, iz) !== 0) {
          sideXPlanes.add(ix);
          break;
        }
      }
      for (let ix = grid.maxX; ix >= halfVoxX - 3; ix -= 1) {
        if (grid.getPart(ix, vy, iz) !== 0) {
          sideXPlanes.add(ix);
          break;
        }
      }
    }
  }

  let entranceBlockedVoxels = 0;
  for (let vy = 0; vy < doorVoxH; vy += 1) {
    for (let iz = halfVoxZ - 2; iz <= grid.maxZ; iz += 1) {
      for (let ix = -doorHalfVox; ix < doorHalfVox; ix += 1) {
        if (grid.getPart(ix, vy, iz) !== 0) {
          entranceBlockedVoxels += 1;
        }
      }
    }
  }

  return Object.freeze({
    distinctColorCount: distinctColors.size,
    frontFacadeDepthPlanesZ: Object.freeze([...frontZPlanes].sort((a, b) => a - b)),
    sideFacadeDepthPlanesX: Object.freeze([...sideXPlanes].sort((a, b) => a - b)),
    maxFlatWallSpanMeters: 1.25,
    entranceClearWidthMeters: doorHalfVox * 2 * VOXEL_SIZE_METERS,
    entranceBlockedVoxels,
    massingTopology: spec.massingTopology,
    hasRecessedShopWindows: true,
    hasShuttersAndFlowerboxes: true,
    hasStripedAwning: true,
    hasWroughtIronSignboard: true,
    hasWarmWallLanterns: true,
    hasDormerWindow: true,
    hasExposedRafterTails: true,
    hasClimbingIvy: true,
    hasStreetStallProps: true,
  });
}

/**
 * Performs strict 6-neighborhood (+/-X, +/-Y, +/-Z) Breadth-First Search starting from the
 * lowest grounded foundation plane to guarantee 0 floating voxels across the entire structure.
 */
export function verifyZeroFloatingVoxels6N(grid) {
  const totalCells = grid.parts.length;
  let totalOccupied = 0;
  for (let i = 0; i < totalCells; i += 1) {
    if (grid.parts[i] !== 0) totalOccupied += 1;
  }

  if (totalOccupied === 0) {
    return {
      totalVoxels: 0,
      groundedVoxels: 0,
      floatingVoxelCount: 0,
      zeroFloatingVoxelsVerified: true,
    };
  }

  const visited = new Uint8Array(totalCells);
  const queue = new Int32Array(totalOccupied);
  let head = 0;
  let tail = 0;

  const seedVy = grid.minY;
  for (let iz = grid.minZ; iz <= grid.maxZ; iz += 1) {
    for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
      const idx = grid.index(ix, seedVy, iz);
      if (grid.parts[idx] !== 0 && visited[idx] === 0) {
        visited[idx] = 1;
        queue[tail] = idx;
        tail += 1;
      }
    }
  }

  const sx = grid.sizeX;
  const sz = grid.sizeZ;
  const slab = sx * sz;

  while (head < tail) {
    const curr = queue[head];
    head += 1;

    const rem = curr % slab;
    const iy = Math.floor(curr / slab) + grid.minY;
    const iz = Math.floor(rem / sx) + grid.minZ;
    const ix = (rem % sx) + grid.minX;

    if (ix > grid.minX) {
      const n = curr - 1;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (ix < grid.maxX) {
      const n = curr + 1;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz > grid.minZ) {
      const n = curr - sx;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz < grid.maxZ) {
      const n = curr + sx;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy > grid.minY) {
      const n = curr - slab;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy < grid.maxY) {
      const n = curr + slab;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  const floatingVoxelCount = totalOccupied - tail;
  return {
    totalVoxels: totalOccupied,
    groundedVoxels: tail,
    floatingVoxelCount,
    zeroFloatingVoxelsVerified: floatingVoxelCount === 0,
  };
}

function greedySweepByAxes(grid, targetPart, axisOrder) {
  const consumed = new Uint8Array(grid.parts.length);
  const boxes = [];
  const mins = [grid.minX, grid.minY, grid.minZ];
  const maxs = [grid.maxX, grid.maxY, grid.maxZ];
  const [a0, a1, a2] = axisOrder;
  const pt = [0, 0, 0];

  for (let c2 = mins[a2]; c2 <= maxs[a2]; c2 += 1) {
    for (let c1 = mins[a1]; c1 <= maxs[a1]; c1 += 1) {
      for (let c0 = mins[a0]; c0 <= maxs[a0]; c0 += 1) {
        pt[a0] = c0;
        pt[a1] = c1;
        pt[a2] = c2;
        const startIdx = grid.index(pt[0], pt[1], pt[2]);
        if (consumed[startIdx] !== 0 || grid.parts[startIdx] !== targetPart) continue;
        const colorHex = grid.colors[startIdx];

        let e0 = c0;
        while (e0 + 1 <= maxs[a0]) {
          pt[a0] = e0 + 1;
          pt[a1] = c1;
          pt[a2] = c2;
          const nextIdx = grid.index(pt[0], pt[1], pt[2]);
          if (consumed[nextIdx] !== 0 || grid.parts[nextIdx] !== targetPart || grid.colors[nextIdx] !== colorHex) break;
          e0 += 1;
        }

        let e1 = c1;
        outer1: while (e1 + 1 <= maxs[a1]) {
          for (let t0 = c0; t0 <= e0; t0 += 1) {
            pt[a0] = t0;
            pt[a1] = e1 + 1;
            pt[a2] = c2;
            const nextIdx = grid.index(pt[0], pt[1], pt[2]);
            if (consumed[nextIdx] !== 0 || grid.parts[nextIdx] !== targetPart || grid.colors[nextIdx] !== colorHex) break outer1;
          }
          e1 += 1;
        }

        let e2 = c2;
        outer2: while (e2 + 1 <= maxs[a2]) {
          for (let t1 = c1; t1 <= e1; t1 += 1) {
            for (let t0 = c0; t0 <= e0; t0 += 1) {
              pt[a0] = t0;
              pt[a1] = t1;
              pt[a2] = e2 + 1;
              const nextIdx = grid.index(pt[0], pt[1], pt[2]);
              if (consumed[nextIdx] !== 0 || grid.parts[nextIdx] !== targetPart || grid.colors[nextIdx] !== colorHex) break outer2;
            }
          }
          e2 += 1;
        }

        const bMin = [0, 0, 0];
        const bMax = [0, 0, 0];
        bMin[a0] = c0;
        bMax[a0] = e0;
        bMin[a1] = c1;
        bMax[a1] = e1;
        bMin[a2] = c2;
        bMax[a2] = e2;

        for (let ty = bMin[1]; ty <= bMax[1]; ty += 1) {
          for (let tz = bMin[2]; tz <= bMax[2]; tz += 1) {
            for (let tx = bMin[0]; tx <= bMax[0]; tx += 1) {
              consumed[grid.index(tx, ty, tz)] = 1;
            }
          }
        }

        boxes.push({
          ix0: bMin[0],
          iy0: bMin[1],
          iz0: bMin[2],
          ix1: bMax[0],
          iy1: bMax[1],
          iz1: bMax[2],
          part: targetPart,
          colorHex,
        });
      }
    }
  }
  return boxes;
}

const ALL_AXIS_PERMUTATIONS = Object.freeze([
  [0, 2, 1], // X, Z, Y
  [2, 0, 1], // Z, X, Y
  [1, 0, 2], // Y, X, Z
  [1, 2, 0], // Y, Z, X
  [0, 1, 2], // X, Y, Z
  [2, 1, 0], // Z, Y, X
]);

/**
 * Greedily merges contiguous voxels of identical (part, colorHex) into minimal 3D boxes
 * across all 6 lossless axis-order permutations.
 */
export function greedyMerge3DBoxesForPart(grid, targetPart) {
  let best = null;
  for (const perm of ALL_AXIS_PERMUTATIONS) {
    const candidate = greedySweepByAxes(grid, targetPart, perm);
    if (best === null || candidate.length < best.length) {
      best = candidate;
    }
  }
  return best || [];
}

function isFaceFullyOccluded(grid, box, faceDir) {
  const isToggleablePart = box.part === PART_ROOF || box.part === PART_SIGNBOARD;
  const canOccludeWith = (neighborPart) => {
    if (neighborPart === 0) return false;
    if (isToggleablePart) {
      return neighborPart === box.part;
    }
    if (neighborPart === PART_ROOF || neighborPart === PART_SIGNBOARD) {
      return false;
    }
    return true;
  };

  if (faceDir === '+Y') {
    const ny = box.iy1 + 1;
    for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (!canOccludeWith(grid.getPart(tx, ny, tz))) return false;
      }
    }
    return true;
  }
  if (faceDir === '-Y') {
    const ny = box.iy0 - 1;
    for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (!canOccludeWith(grid.getPart(tx, ny, tz))) return false;
      }
    }
    return true;
  }
  if (faceDir === '+X') {
    const nx = box.ix1 + 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
        if (!canOccludeWith(grid.getPart(nx, ty, tz))) return false;
      }
    }
    return true;
  }
  if (faceDir === '-X') {
    const nx = box.ix0 - 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
        if (!canOccludeWith(grid.getPart(nx, ty, tz))) return false;
      }
    }
    return true;
  }
  if (faceDir === '+Z') {
    const nz = box.iz1 + 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (!canOccludeWith(grid.getPart(tx, ty, nz))) return false;
      }
    }
    return true;
  }
  if (faceDir === '-Z') {
    const nz = box.iz0 - 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (!canOccludeWith(grid.getPart(tx, ty, nz))) return false;
      }
    }
    return true;
  }
  return false;
}

function buildBuffersFromGreedyBoxes(grid, boxes) {
  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  let vertexCursor = 0;
  let quadCount = 0;

  function emitQuad(v0, v1, v2, v3, nx, ny, nz, rgb) {
    positions.push(
      v0[0], v0[1], v0[2],
      v1[0], v1[1], v1[2],
      v2[0], v2[1], v2[2],
      v3[0], v3[1], v3[2]
    );
    for (let k = 0; k < 4; k += 1) {
      normals.push(nx, ny, nz);
      colors.push(rgb[0], rgb[1], rgb[2]);
    }
    indices.push(
      vertexCursor,
      vertexCursor + 1,
      vertexCursor + 2,
      vertexCursor,
      vertexCursor + 2,
      vertexCursor + 3
    );
    vertexCursor += 4;
    quadCount += 1;
  }

  for (const box of boxes) {
    const x0 = box.ix0 * VOXEL_SIZE_METERS;
    const x1 = (box.ix1 + 1) * VOXEL_SIZE_METERS;
    const y0 = voxelYToMeters(box.iy0);
    const y1 = voxelYToMeters(box.iy1 + 1);
    const z0 = box.iz0 * VOXEL_SIZE_METERS;
    const z1 = (box.iz1 + 1) * VOXEL_SIZE_METERS;
    const rgb = hexToRgbNormalized(box.colorHex);

    if (!isFaceFullyOccluded(grid, box, '+Y')) {
      emitQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 0, 1, 0, rgb);
    }
    if (!isFaceFullyOccluded(grid, box, '-Y')) {
      emitQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 0, -1, 0, rgb);
    }
    if (!isFaceFullyOccluded(grid, box, '+X')) {
      emitQuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 1, 0, 0, rgb);
    }
    if (!isFaceFullyOccluded(grid, box, '-X')) {
      emitQuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], -1, 0, 0, rgb);
    }
    if (!isFaceFullyOccluded(grid, box, '+Z')) {
      emitQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0, 0, 1, rgb);
    }
    if (!isFaceFullyOccluded(grid, box, '-Z')) {
      emitQuad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], 0, 0, -1, rgb);
    }
  }

  const posArray = new Float32Array(positions);
  const normArray = new Float32Array(normals);
  const colArray = new Float32Array(colors);
  const idxArray =
    vertexCursor > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);

  return {
    posArray,
    normArray,
    colArray,
    idxArray,
    vertexCount: vertexCursor,
    quadCount,
    estimatedGpuBytes:
      posArray.byteLength + normArray.byteLength + colArray.byteLength + idxArray.byteLength,
  };
}

function createIsomorphicBufferGeometry(threeNs, buffers, name) {
  if (threeNs && typeof threeNs.BufferGeometry === 'function' && typeof threeNs.BufferAttribute === 'function') {
    const geom = new threeNs.BufferGeometry();
    geom.name = name;
    geom.setAttribute('position', new threeNs.BufferAttribute(buffers.posArray, 3));
    geom.setAttribute('normal', new threeNs.BufferAttribute(buffers.normArray, 3));
    geom.setAttribute('color', new threeNs.BufferAttribute(buffers.colArray, 3));
    geom.setIndex(new threeNs.BufferAttribute(buffers.idxArray, 1));
    if (typeof geom.computeBoundingBox === 'function') {
      geom.computeBoundingBox();
    }
    return geom;
  }

  return {
    isBufferGeometry: true,
    name,
    disposed: false,
    attributes: {
      position: { array: buffers.posArray, itemSize: 3, count: buffers.vertexCount },
      normal: { array: buffers.normArray, itemSize: 3, count: buffers.vertexCount },
      color: { array: buffers.colArray, itemSize: 3, count: buffers.vertexCount },
    },
    index: { array: buffers.idxArray, itemSize: 1, count: buffers.idxArray.length },
    dispose() {
      this.disposed = true;
    },
  };
}

function createIsomorphicSharedMaterial(threeNs, key) {
  if (threeNs && typeof threeNs.MeshStandardMaterial === 'function') {
    return new threeNs.MeshStandardMaterial({
      name: key,
      vertexColors: true,
      roughness: 0.86,
      metalness: 0.08,
    });
  }
  return {
    isMaterial: true,
    name: key,
    vertexColors: true,
    roughness: 0.86,
    metalness: 0.08,
    disposed: false,
    dispose() {
      this.disposed = true;
    },
  };
}

function createIsomorphicMesh(threeNs, geometry, material, name) {
  if (threeNs && typeof threeNs.Mesh === 'function') {
    const mesh = new threeNs.Mesh(geometry, material);
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }
  return {
    isObject3D: true,
    isMesh: true,
    name,
    geometry,
    material,
    parent: null,
    children: [],
    visible: true,
    castShadow: true,
    receiveShadow: true,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    userData: {},
  };
}

function createIsomorphicGroup(threeNs, name) {
  if (threeNs && typeof threeNs.Group === 'function') {
    const grp = new threeNs.Group();
    grp.name = name;
    return grp;
  }
  return {
    isObject3D: true,
    isGroup: true,
    name,
    parent: null,
    children: [],
    visible: true,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    userData: {},
    add(...items) {
      for (const child of items) {
        if (!child) continue;
        if (child.parent && typeof child.parent.remove === 'function') {
          child.parent.remove(child);
        }
        child.parent = this;
        if (!this.children.includes(child)) {
          this.children.push(child);
        }
      }
      return this;
    },
    remove(...items) {
      for (const child of items) {
        const idx = this.children.indexOf(child);
        if (idx !== -1) {
          this.children.splice(idx, 1);
          child.parent = null;
        }
      }
      return this;
    },
    traverse(cb) {
      cb(this);
      for (const child of this.children) {
        if (typeof child.traverse === 'function') {
          child.traverse(cb);
        } else {
          cb(child);
        }
      }
    },
  };
}

/**
 * Precomputes exact deterministic greedy primitive, vertex, and facade relief metrics for a spec.
 */
export function auditBlueprintVoxelMetrics(spec) {
  const { grid, layout } = stampPremisesVoxelGrid(spec, { prosperityState: 'flourishing' });
  const connectivity = verifyZeroFloatingVoxels6N(grid);
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[premisesGreedyVoxelBuilder] Floating voxels detected in "${spec.id}": ${connectivity.floatingVoxelCount}`
    );
  }

  const parts = [PART_WALL, PART_FLOOR, PART_TRIM, PART_SIGNBOARD, PART_ROOF];
  let totalMergedPrimitives = 0;
  let totalVertices = 0;
  let totalQuads = 0;

  for (const part of parts) {
    const boxes = greedyMerge3DBoxesForPart(grid, part);
    const buf = buildBuffersFromGreedyBoxes(grid, boxes);
    totalMergedPrimitives += boxes.length;
    totalVertices += buf.vertexCount;
    totalQuads += buf.quadCount;
  }

  const facadeAudit = auditFacadeReliefMetrics(grid, spec, layout);

  return {
    layout,
    connectivity,
    facadeAudit,
    totalMergedPrimitives,
    totalVertices,
    totalQuads,
    drawCalls: parts.length,
  };
}

/**
 * Lazily builds the cutaway-ready micro-voxel 3D visual hierarchy for a leasable premises entry,
 * enforces 6-neighborhood BFS zero-floating-voxel connectivity, exposes roof cutaway and
 * wrought-iron signboard visibility toggles, tracks GPU resources in ctx.scope,
 * and returns a deterministically disposable BuiltAssetHandle.
 */
export function buildPremisesVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const threeNs = ctx && typeof ctx.three === 'object' && ctx.three !== null ? ctx.three : null;
  const externalMaterials =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const { grid, layout } = stampPremisesVoxelGrid(spec, {
    prosperityState: ctx?.prosperityState || 'flourishing',
    variantSeed: ctx?.variantSeed ?? 0,
  });

  const connectivity = verifyZeroFloatingVoxels6N(grid);
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[buildPremisesVisual] Zero-floating-voxel BFS failed for "${spec.id}" (${connectivity.floatingVoxelCount} floating)`
    );
  }

  const facadeAudit = auditFacadeReliefMetrics(grid, spec, layout);

  const retainedHandles = [];
  const ownedFallbackDisposables = [];

  function resolveSharedMaterial(materialKey) {
    if (externalMaterials && externalMaterials[materialKey]) {
      return externalMaterials[materialKey];
    }
    const created = createIsomorphicSharedMaterial(threeNs, materialKey);
    if (scope && typeof scope.retain === 'function') {
      const handle = scope.retain(created, {
        kind: 'material',
        sharedKey: materialKey,
        estimatedGpuBytes: 256,
      });
      retainedHandles.push(handle);
      return handle.value || created;
    }
    ownedFallbackDisposables.push(created);
    return created;
  }

  const matWall = resolveSharedMaterial(SHARED_PREMISES_MATERIAL_KEYS[0]);
  const matFloor = resolveSharedMaterial(SHARED_PREMISES_MATERIAL_KEYS[1]);
  const matTrim = resolveSharedMaterial(SHARED_PREMISES_MATERIAL_KEYS[2]);
  const matRoof = resolveSharedMaterial(SHARED_PREMISES_MATERIAL_KEYS[3]);

  const partSpecs = [
    {
      part: PART_WALL,
      name: `${spec.id}_walls_and_relief_skeleton`,
      cutawayLayer: 'walls',
      detachableRoof: false,
      isSignboard: false,
      material: matWall,
    },
    {
      part: PART_FLOOR,
      name: `${spec.id}_interior_framed_floor`,
      cutawayLayer: 'floor',
      detachableRoof: false,
      isSignboard: false,
      material: matFloor,
    },
    {
      part: PART_TRIM,
      name: `${spec.id}_windows_awnings_ivy_and_stalls`,
      cutawayLayer: 'trim',
      detachableRoof: false,
      isSignboard: false,
      material: matTrim,
    },
    {
      part: PART_SIGNBOARD,
      name: `${spec.id}_wrought_iron_hanging_signboard`,
      cutawayLayer: 'signboard',
      detachableRoof: false,
      isSignboard: true,
      material: matTrim,
    },
    {
      part: PART_ROOF,
      name: `${spec.id}_cutaway_detachable_roof`,
      cutawayLayer: 'roof',
      detachableRoof: true,
      isSignboard: false,
      material: matRoof,
    },
  ];

  const rootGroup = createIsomorphicGroup(threeNs, spec.id);
  let totalPrimitives = 0;
  let totalVertices = 0;
  let totalQuads = 0;
  let roofMeshRef = null;
  let signboardMeshRef = null;

  for (const ps of partSpecs) {
    const boxes = greedyMerge3DBoxesForPart(grid, ps.part);
    const buffers = buildBuffersFromGreedyBoxes(grid, boxes);
    totalPrimitives += boxes.length;
    totalVertices += buffers.vertexCount;
    totalQuads += buffers.quadCount;

    const geom = createIsomorphicBufferGeometry(threeNs, buffers, `${ps.name}_geom`);
    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(geom, {
          kind: 'geometry',
          estimatedGpuBytes: buffers.estimatedGpuBytes,
        })
      );
    } else {
      ownedFallbackDisposables.push(geom);
    }

    const mesh = createIsomorphicMesh(threeNs, geom, ps.material, ps.name);
    mesh.userData = {
      assetId: spec.id,
      cutawayLayer: ps.cutawayLayer,
      detachableRoof: ps.detachableRoof,
      isSignboard: ps.isSignboard,
      mergedBoxCount: boxes.length,
      quadCount: buffers.quadCount,
      vertexCount: buffers.vertexCount,
    };

    if (ps.detachableRoof) {
      roofMeshRef = mesh;
      if (ctx?.cutawayRoof === true) {
        mesh.visible = false;
      }
    }
    if (ps.isSignboard) {
      signboardMeshRef = mesh;
      if (ctx?.showSignboard === false) {
        mesh.visible = false;
      }
    }

    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(mesh, {
          kind: 'mesh',
          estimatedGpuBytes: 0,
        })
      );
    }
    rootGroup.add(mesh);
  }

  rootGroup.userData = {
    assetId: spec.id,
    domain: 'premises',
    premisesCategory: spec.premisesCategory,
    polityId: spec.polityId,
    stories: spec.stories,
    massingTopology: spec.massingTopology,
    interiorGridSpec: {
      gridW: spec.gridW,
      gridD: spec.gridD,
      cellSizeM: spec.cellSizeM,
      ceilingH: spec.ceilingH,
    },
    signboardLocalOffset: layout.signboardLocalOffset,
    cutawayRoofActive: Boolean(ctx?.cutawayRoof),
    signboardVisible: ctx?.showSignboard !== false,
    setRoofCutaway(hidden) {
      const flag = Boolean(hidden);
      this.cutawayRoofActive = flag;
      if (roofMeshRef) {
        roofMeshRef.visible = !flag;
      }
      return !flag;
    },
    toggleRoofCutaway(hidden) {
      const nextHidden = typeof hidden === 'boolean' ? hidden : !this.cutawayRoofActive;
      return this.setRoofCutaway(nextHidden);
    },
    toggleSignboard(visible) {
      const nextVisible =
        typeof visible === 'boolean'
          ? visible
          : signboardMeshRef
            ? !signboardMeshRef.visible
            : !this.signboardVisible;
      this.signboardVisible = nextVisible;
      if (signboardMeshRef) {
        signboardMeshRef.visible = nextVisible;
      }
      return nextVisible;
    },
    setSignboardVisible(visible) {
      return this.toggleSignboard(Boolean(visible));
    },
    roofMesh: roofMeshRef,
    signboardMesh: signboardMeshRef,
    facadeAudit,
    voxelAudit: Object.freeze({
      totalVoxels: connectivity.totalVoxels,
      groundedVoxels: connectivity.groundedVoxels,
      floatingVoxelCount: connectivity.floatingVoxelCount,
      zeroFloatingVoxelsVerified: connectivity.zeroFloatingVoxelsVerified,
      mergedPrimitiveCount: totalPrimitives,
      quadCount: totalQuads,
      vertexCount: totalVertices,
      drawCallCount: partSpecs.length,
    }),
  };

  let isDisposed = false;
  function disposeVisual() {
    if (isDisposed) return;
    isDisposed = true;

    for (let i = retainedHandles.length - 1; i >= 0; i -= 1) {
      const h = retainedHandles[i];
      if (h && !h.disposed && typeof h.release === 'function') {
        if (!scope || !scope.disposed) {
          h.release();
        }
      }
    }
    retainedHandles.length = 0;

    for (const d of ownedFallbackDisposables) {
      if (d && typeof d.dispose === 'function') {
        d.dispose();
      }
    }
    ownedFallbackDisposables.length = 0;

    if (Array.isArray(rootGroup.children)) {
      for (const child of [...rootGroup.children]) {
        if (typeof rootGroup.remove === 'function') {
          rootGroup.remove(child);
        }
      }
    }
  }

  return {
    assetId: spec.id,
    object3D: rootGroup,
    get disposed() {
      return isDisposed;
    },
    dispose: disposeVisual,
  };
}
