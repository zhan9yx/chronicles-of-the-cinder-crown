/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/homelandVillagesBVoxelBuilder.js
 * Lazy micro-voxel greedy mesher for Wave 7 Round C7 Agent 5 (`pack_c7_homeland_micro_villages_b`):
 * - Ten-layer four-sided MagicaVoxel relief across 8 racial and secret-realm architectural styles
 * - Cultural roof grammars: fungal_canopy, horned_iron_eaves, turf_meadow, stepped_slate, gable_pitched, hipped_heavy
 * - Grounded -2.25m foundation skirt, >= 2.0m unobstructed doorways, 6-BFS zero floating voxels
 * - 6-axis permutation lossless 3D greedy box merging & deterministic ResourceScope disposal.
 */

import { SHARED_HOMELAND_B_MATERIAL_KEYS } from './homelandVillagesBSpecs.js';

export const VOXEL_SIZE_METERS = 0.25;
export const FOUNDATION_MIN_VY = -9; // -9 * 0.25m = -2.25m (<= -2.0m)
export const FOUNDATION_SKIRT_MIN_Y = FOUNDATION_MIN_VY * VOXEL_SIZE_METERS;

export const PART_MASONRY = 1;
export const PART_FLOOR = 2;
export const PART_FACADE_PROPS = 3;
export const PART_METAL_GLOW = 4;
export const PART_ROOF = 5;

const PROSPERITY_SHADE_FACTORS = Object.freeze({
  ruined: 0.78,
  weathered: 0.9,
  flourishing: 1.0,
  prosperous: 1.06,
  half_decayed: 0.78,
  ivy_dappled: 0.9,
  daily_weathered: 0.95,
  brand_new: 1.04,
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

  getPart(ix, iy, iz) {
    if (!this.inBounds(ix, iy, iz)) return 0;
    return this.parts[this.index(ix, iy, iz)];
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

export function computeHomelandBuildingLayout(spec) {
  const halfVoxX = spec.widthVox >> 1;
  const halfVoxZ = spec.depthVox >> 1;
  const storyVox = spec.storyVox;
  const totalWallVox = storyVox * spec.stories;
  const doorVoxW = (spec.doorVoxW & 1) === 0 ? spec.doorVoxW : spec.doorVoxW + 1;
  const doorHalfVox = doorVoxW >> 1;
  const doorVoxH = spec.doorVoxH;
  const partitionIz = Math.max(-halfVoxZ + 5, -3);

  const extraXSide = 4;
  const extraZFront = 5;
  const extraZBack = 4;
  const extraTopVox = 6;
  const topVoxY = totalWallVox + spec.roofSteps + extraTopVox;

  const gridMinX = -halfVoxX - extraXSide;
  const gridMaxX = halfVoxX - 1 + extraXSide;
  const gridMinZ = -halfVoxZ - extraZBack;
  const gridMaxZ = halfVoxZ - 1 + extraZFront;

  const widthM = spec.widthVox * VOXEL_SIZE_METERS;
  const depthM = spec.depthVox * VOXEL_SIZE_METERS;
  const halfW = widthM * 0.5;
  const halfD = depthM * 0.5;
  const doorClearWidthM = doorVoxW * VOXEL_SIZE_METERS;
  const doorClearHeightM = doorVoxH * VOXEL_SIZE_METERS;

  const plaqueIx = -doorHalfVox - 2;
  const signboardLocalOffset = Object.freeze({
    x: Math.round((plaqueIx + 0.5) * VOXEL_SIZE_METERS * 1000) / 1000,
    y: 2.25,
    z: Math.round((halfVoxZ + 2.5) * VOXEL_SIZE_METERS * 1000) / 1000,
  });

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
    roofSteps: spec.roofSteps,
    doorClearWidthM,
    doorClearHeightM,
    partitionIz,
    plaqueIx,
    signboardLocalOffset,
    topVoxY,
    gridMinX,
    gridMaxX,
    gridMinZ,
    gridMaxZ,
    bounds,
  };
}

function buildPalette(raw, shade) {
  return {
    foundation: modulateHexColor(raw.foundationHex, shade),
    foundationAlt: modulateHexColor(raw.foundationAltHex, shade),
    mossPlinth: modulateHexColor(raw.mossPlinthHex, shade),
    quoinStone: modulateHexColor(raw.quoinStoneHex, shade),
    wallPrimary: modulateHexColor(raw.wallPrimaryHex, shade),
    wallSecondary: modulateHexColor(raw.wallSecondaryHex, shade),
    timberFrame: modulateHexColor(raw.timberFrameHex, shade),
    floorTileA: modulateHexColor(raw.floorTileAHex, shade),
    floorTileB: modulateHexColor(raw.floorTileBHex, shade),
    threshold: modulateHexColor(raw.thresholdHex, shade),
    windowGlass: modulateHexColor(raw.windowGlassHex, shade),
    shutter: modulateHexColor(raw.shutterHex, shade),
    awningA: modulateHexColor(raw.awningA, shade),
    awningB: modulateHexColor(raw.awningB, shade),
    lanternGlow: modulateHexColor(raw.lanternGlowHex, Math.min(1.08, shade + 0.06)),
    foliageGreen: modulateHexColor(raw.foliageGreenHex, shade),
    foliageDark: modulateHexColor(raw.foliageDarkHex, shade),
    accentPropA: modulateHexColor(raw.accentPropAHex, shade),
    accentPropB: modulateHexColor(raw.accentPropBHex, shade),
    roofMain: modulateHexColor(raw.roofMainHex, shade),
    roofAlt: modulateHexColor(raw.roofAltHex, shade),
    roofRidge: modulateHexColor(raw.roofRidgeHex, shade),
    iron: modulateHexColor(raw.ironHex, shade),
  };
}

/**
 * Stamps cultural signature silhouettes & four-sided exterior craft/homeland props.
 */
function stampHomelandCulturalSignature(grid, spec, layout, pal) {
  const {
    halfVoxX,
    halfVoxZ,
    storyVox,
    totalWallVox,
    doorHalfVox,
    doorVoxH,
    roofSteps,
  } = layout;
  const leftOutX = -halfVoxX - 1;
  const rightOutX = halfVoxX;
  const frontOutZ = halfVoxZ;
  const backOutZ = -halfVoxZ - 1;
  const motif = spec.signatureMotif;

  if (motif === 'drow_spore_pillars' || motif === 'drow_glowcap_beacons') {
    // Stalagmite spore-lantern pillars & glowing bioluminescent mushroom clusters on sides
    grid.fillBox(rightOutX + 1, 0, -4, rightOutX + 2, 4, -3, PART_MASONRY, pal.quoinStone);
    grid.fillBox(rightOutX, 4, -5, rightOutX + 3, 5, -2, PART_FACADE_PROPS, pal.accentPropA);
    grid.fillBox(rightOutX + 1, 5, -4, rightOutX + 2, 6, -3, PART_METAL_GLOW, pal.lanternGlow);
    grid.fillBox(leftOutX - 2, 0, 2, leftOutX - 1, 3, 3, PART_MASONRY, pal.quoinStone);
    grid.fillBox(leftOutX - 3, 3, 1, leftOutX, 4, 4, PART_FACADE_PROPS, pal.accentPropB);
  } else if (motif === 'drow_silk_frames') {
    // Tensioned spider-silk drying racks & Veinsilver spool bench
    grid.fillBox(rightOutX + 1, 0, -6, rightOutX + 1, 4, 4, PART_MASONRY, pal.timberFrame);
    grid.fillBox(rightOutX + 2, 1, -5, rightOutX + 2, 3, 3, PART_FACADE_PROPS, pal.accentPropA);
    grid.fillBox(leftOutX - 2, 0, -5, leftOutX - 1, 2, -1, PART_FACADE_PROPS, pal.accentPropB);
  } else if (motif === 'duergar_twin_kilns') {
    // Twin heavy iron-banded basalt kiln chimneys & glowing furnace slit vents
    const ky = totalWallVox + roofSteps + 2;
    grid.fillBox(leftMainX(halfVoxX) + 3, 0, backOutZ, leftMainX(halfVoxX) + 5, ky, backOutZ + 2, PART_MASONRY, pal.foundation);
    grid.fillBox(leftMainX(halfVoxX) + 3, ky, backOutZ, leftMainX(halfVoxX) + 5, ky, backOutZ + 2, PART_METAL_GLOW, pal.accentPropA);
    grid.fillBox(rightOutX + 1, 0, -4, rightOutX + 3, 3, 2, PART_MASONRY, pal.foundationAlt);
    grid.fillBox(rightOutX + 2, 1, -3, rightOutX + 3, 2, 1, PART_METAL_GLOW, pal.lanternGlow);
  } else if (motif === 'duergar_ore_railcart') {
    // Iron narrow-gauge mine rails & loaded Veinsilver ore cart
    grid.fillBox(rightOutX + 1, 0, -7, rightOutX + 1, 0, 5, PART_METAL_GLOW, pal.iron);
    grid.fillBox(rightOutX + 3, 0, -7, rightOutX + 3, 0, 5, PART_METAL_GLOW, pal.iron);
    grid.fillBox(rightOutX + 1, 1, -3, rightOutX + 3, 2, 2, PART_METAL_GLOW, pal.iron);
    grid.fillBox(rightOutX + 1, 3, -2, rightOutX + 3, 3, 1, PART_FACADE_PROPS, pal.accentPropA);
  } else if (motif === 'duergar_trip_hammer') {
    // Heavy forge trip-hammer frame, anvil block & steaming stone oil-quench trough
    grid.fillBox(rightOutX + 1, 0, -5, rightOutX + 3, 4, -4, PART_MASONRY, pal.timberFrame);
    grid.fillBox(rightOutX + 1, 3, -5, rightOutX + 3, 4, 0, PART_METAL_GLOW, pal.iron);
    grid.fillBox(rightOutX + 1, 0, 1, rightOutX + 3, 2, 5, PART_MASONRY, pal.quoinStone);
    grid.fillBox(rightOutX + 2, 2, 2, rightOutX + 2, 2, 4, PART_METAL_GLOW, pal.accentPropB);
  } else if (motif === 'gnome_brass_cog_gable') {
    // Stepped brass cogwheel gable relief & pendulum showcase stand
    const gy = totalWallVox - 4;
    grid.fillBox(-3, gy, frontOutZ + 1, 2, gy + 4, frontOutZ + 1, PART_METAL_GLOW, pal.accentPropA);
    grid.fillBox(-1, gy + 1, frontOutZ + 2, 0, gy + 3, frontOutZ + 2, PART_METAL_GLOW, pal.accentPropB);
    grid.fillBox(rightOutX + 1, 0, -3, rightOutX + 3, 3, 2, PART_FACADE_PROPS, pal.accentPropA);
  } else if (motif === 'gnome_test_ramp') {
    // Stepped wooden test-track ramp, clockwork cart & rooftop copper vent cowl
    grid.fillBox(rightOutX + 1, 0, -6, rightOutX + 3, 1, 5, PART_FACADE_PROPS, pal.timberFrame);
    grid.fillBox(rightOutX + 1, 2, -6, rightOutX + 3, 2, -1, PART_FACADE_PROPS, pal.timberFrame);
    grid.fillBox(rightOutX + 1, 2, 1, rightOutX + 3, 3, 4, PART_METAL_GLOW, pal.accentPropA);
  } else if (motif === 'gnome_organ_pipes') {
    // Stepped vertical rank of brass organ resonator pipes on right bay & front gable
    for (let k = 0; k < 4; k += 1) {
      const px = rightOutX + 1;
      const pz = -5 + k * 3;
      grid.fillBox(px, 1, pz, px + 1, 8 + k * 2, pz + 1, PART_METAL_GLOW, pal.accentPropA);
    }
    grid.fillBox(-2, storyVox + 3, frontOutZ + 1, 1, totalWallVox + 1, frontOutZ + 1, PART_METAL_GLOW, pal.accentPropA);
  } else if (motif === 'halfling_archdoor_garden') {
    // Stepped-octagon painted oak portal surround + garden pumpkin & flower beds
    grid.fillBox(-doorHalfVox - 2, 0, frontOutZ + 1, -doorHalfVox - 1, doorVoxH, frontOutZ + 1, PART_FACADE_PROPS, pal.shutter);
    grid.fillBox(doorHalfVox, 0, frontOutZ + 1, doorHalfVox + 1, doorVoxH, frontOutZ + 1, PART_FACADE_PROPS, pal.shutter);
    grid.fillBox(-doorHalfVox - 1, doorVoxH + 1, frontOutZ + 1, doorHalfVox, doorVoxH + 1, frontOutZ + 1, PART_FACADE_PROPS, pal.shutter);
    grid.fillBox(rightOutX + 1, 0, -5, rightOutX + 3, 1, 4, PART_FACADE_PROPS, pal.foliageGreen);
    grid.fillBox(rightOutX + 2, 1, -3, rightOutX + 3, 2, 1, PART_FACADE_PROPS, pal.accentPropA);
  } else if (motif === 'halfling_jam_barrels') {
    // Outdoor berry-press oak vat, sealed jam crocks & honey crate
    grid.fillBox(rightOutX + 1, 0, -5, rightOutX + 3, 2, -2, PART_FACADE_PROPS, pal.timberFrame);
    grid.fillBox(rightOutX + 1, 2, -4, rightOutX + 3, 3, -3, PART_FACADE_PROPS, pal.accentPropA);
    grid.fillBox(rightOutX + 1, 0, 1, rightOutX + 3, 2, 4, PART_FACADE_PROPS, pal.accentPropB);
  } else if (motif === 'halfling_creek_waterwheel') {
    // Side timber millrace flume & stepped micro-voxel waterwheel paddles
    grid.fillBox(rightOutX + 2, 0, -7, rightOutX + 3, 2, 6, PART_MASONRY, pal.quoinStone);
    grid.fillBox(rightOutX + 2, 2, -6, rightOutX + 3, 2, 5, PART_FACADE_PROPS, pal.accentPropA);
    grid.fillBox(rightOutX, 5, -1, rightOutX + 2, 6, 0, PART_MASONRY, pal.timberFrame);
    grid.fillBox(rightOutX + 1, 2, -4, rightOutX + 1, 9, 3, PART_FACADE_PROPS, pal.timberFrame);
    grid.fillBox(rightOutX + 1, 4, -5, rightOutX + 1, 7, 4, PART_FACADE_PROPS, pal.accentPropB);
  } else if (
    motif === 'tiefling_horned_braziers' ||
    motif === 'tiefling_alembic_coils' ||
    motif === 'tiefling_samovar_terrace'
  ) {
    // Dark-iron ember braziers, copper alembic coils or upper spice-tea iron balcony
    grid.fillBox(doorHalfVox + 3, 0, frontOutZ + 2, doorHalfVox + 4, 2, frontOutZ + 3, PART_METAL_GLOW, pal.iron);
    grid.fillBox(doorHalfVox + 3, 3, frontOutZ + 2, doorHalfVox + 4, 3, frontOutZ + 3, PART_METAL_GLOW, pal.lanternGlow);
    grid.fillBox(rightOutX + 1, 0, -5, rightOutX + 3, 3, 3, PART_FACADE_PROPS, pal.accentPropA);
    if (spec.stories >= 2) {
      grid.fillBox(-3, storyVox - 1, frontOutZ, 2, storyVox - 1, frontOutZ + 2, PART_FLOOR, pal.timberFrame);
      grid.fillBox(-3, storyVox, frontOutZ + 2, 2, storyVox + 2, frontOutZ + 2, PART_METAL_GLOW, pal.iron);
    }
  } else if (
    motif === 'marsh_stilted_boardwalk' ||
    motif === 'marsh_smokefish_racks' ||
    motif === 'marsh_dugout_canoe_dock'
  ) {
    // Bog-oak stilt pilings, bamboo fish-drying racks & side jetty with carved dugout canoe
    grid.fillBox(rightOutX + 1, 0, -6, rightOutX + 3, 0, 5, PART_FLOOR, pal.timberFrame);
    if (motif === 'marsh_dugout_canoe_dock') {
      grid.fillBox(rightOutX + 2, 1, -5, rightOutX + 3, 2, 4, PART_FACADE_PROPS, pal.accentPropA);
      grid.fillBox(rightOutX + 2, 2, -4, rightOutX + 3, 2, 3, PART_FACADE_PROPS, pal.timberFrame);
    } else {
      grid.fillBox(rightOutX + 1, 1, -5, rightOutX + 3, 4, 3, PART_FACADE_PROPS, pal.timberFrame);
      grid.fillBox(rightOutX + 2, 2, -4, rightOutX + 3, 3, 2, PART_FACADE_PROPS, pal.accentPropA);
    }
  } else if (
    motif === 'catfolk_suspended_catwalk' ||
    motif === 'catfolk_sun_fish_terrace' ||
    motif === 'catfolk_perch_lookout'
  ) {
    // Suspended timber canopy catwalk / sun-drying fish terrace & climbing perch beams
    const deckY = spec.stories >= 2 ? storyVox : 3;
    grid.fillBox(rightOutX, deckY - 1, -6, rightOutX + 3, deckY - 1, 5, PART_FLOOR, pal.timberFrame);
    grid.fillBox(rightOutX + 3, 0, -6, rightOutX + 3, deckY + 1, -6, PART_MASONRY, pal.timberFrame);
    grid.fillBox(rightOutX + 3, 0, 5, rightOutX + 3, deckY + 1, 5, PART_MASONRY, pal.timberFrame);
    grid.fillBox(rightOutX + 3, deckY + 1, -6, rightOutX + 3, deckY + 1, 5, PART_FACADE_PROPS, pal.accentPropA);
    grid.fillBox(rightOutX + 1, deckY, -3, rightOutX + 2, deckY + 1, 2, PART_FACADE_PROPS, pal.accentPropB);
  } else {
    // Giantkin megalithic windbreak buttresses, protruding carved cedar beam-heads & highland sheepfold pen
    grid.fillBox(leftOutX - 2, 0, frontOutZ, leftOutX, 7, frontOutZ + 2, PART_MASONRY, pal.quoinStone);
    grid.fillBox(rightOutX, 0, frontOutZ, rightOutX + 2, 7, frontOutZ + 2, PART_MASONRY, pal.quoinStone);
    grid.fillBox(rightOutX + 1, 0, -6, rightOutX + 3, 2, 4, PART_FACADE_PROPS, pal.timberFrame);
    grid.fillBox(rightOutX + 1, 1, -4, rightOutX + 2, 2, 2, PART_FACADE_PROPS, pal.accentPropA);
  }
}

function leftMainX(halfVoxX) {
  return -halfVoxX;
}

/**
 * Stamps the complete ten-layer four-sided MagicaVoxel grid for a homeland building spec.
 */
export function stampHomelandBuildingGrid(spec, options = {}) {
  const layout = computeHomelandBuildingLayout(spec);
  const rawState = options.ageState || options.prosperityState || 'flourishing';
  const shade = PROSPERITY_SHADE_FACTORS[rawState] ?? 1.0;
  const pal = buildPalette(spec.palette, shade);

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
  const backInnerIz = -halfVoxZ + 1;
  const leftMainIx = -halfVoxX;
  const rightMainIx = halfVoxX - 1;

  // ==========================================================================
  // 1. Grounded -2.25m Foundation Skirt & Four-Sided Yard Apron
  // ==========================================================================
  grid.fillBox(
    gridMinX + 1,
    FOUNDATION_MIN_VY,
    gridMinZ + 1,
    gridMaxX - 1,
    -5,
    gridMaxZ - 1,
    PART_MASONRY,
    pal.foundationAlt
  );
  grid.fillBox(
    leftMainIx - 2,
    -4,
    backMainIz - 2,
    rightMainIx + 2,
    -1,
    frontMainIz + 2,
    PART_MASONRY,
    pal.foundation
  );
  grid.fillBox(
    gridMinX + 1,
    -4,
    gridMinZ + 1,
    gridMaxX - 1,
    -1,
    gridMaxZ - 1,
    PART_FLOOR,
    pal.threshold
  );

  // ==========================================================================
  // 2. Interior Framed Floor (vy = -1)
  // ==========================================================================
  grid.fillBox(
    leftMainIx + 1,
    -1,
    backInnerIz + 1,
    rightMainIx - 1,
    -1,
    frontInnerIz - 1,
    PART_FLOOR,
    pal.floorTileA
  );
  grid.fillBox(-2, -1, backInnerIz + 2, 1, -1, frontInnerIz - 1, PART_FLOOR, pal.floorTileB);

  // ==========================================================================
  // 3. Double-Thick Front Wall & Continuous Perimeter Core Walls
  // ==========================================================================
  grid.fillBox(leftMainIx, 0, frontInnerIz, rightMainIx, 1, frontMainIz, PART_MASONRY, pal.wallSecondary);
  grid.fillBox(leftMainIx, 0, backMainIz, rightMainIx, 1, backInnerIz, PART_MASONRY, pal.wallSecondary);
  grid.fillBox(leftMainIx, 0, backMainIz, leftMainIx + 1, 1, frontMainIz, PART_MASONRY, pal.wallSecondary);
  grid.fillBox(rightMainIx - 1, 0, backMainIz, rightMainIx, 1, frontMainIz, PART_MASONRY, pal.wallSecondary);

  grid.fillBox(leftMainIx, 2, frontInnerIz, rightMainIx, totalWallVox - 1, frontMainIz, PART_MASONRY, pal.wallPrimary);
  grid.fillBox(leftMainIx, 2, backMainIz, rightMainIx, totalWallVox - 1, backInnerIz, PART_MASONRY, pal.wallPrimary);
  grid.fillBox(leftMainIx, 2, backMainIz, leftMainIx + 1, totalWallVox - 1, frontMainIz, PART_MASONRY, pal.wallPrimary);
  grid.fillBox(rightMainIx - 1, 2, backMainIz, rightMainIx, totalWallVox - 1, frontMainIz, PART_MASONRY, pal.wallPrimary);

  // ==========================================================================
  // 4. Four-Sided Plinth, Weathered Base & Interlocking Corner Quoins / Posts
  // ==========================================================================
  grid.fillBox(leftMainIx - 1, 0, halfVoxZ, rightMainIx + 1, 0, halfVoxZ, PART_MASONRY, pal.mossPlinth);
  grid.fillBox(leftMainIx - 1, 0, backMainIz - 1, rightMainIx + 1, 0, backMainIz - 1, PART_MASONRY, pal.mossPlinth);
  grid.fillBox(leftMainIx - 1, 0, backMainIz, leftMainIx - 1, 0, frontMainIz, PART_MASONRY, pal.mossPlinth);
  grid.fillBox(rightMainIx + 1, 0, backMainIz, rightMainIx + 1, 0, frontMainIz, PART_MASONRY, pal.mossPlinth);

  grid.fillBox(leftMainIx - 1, 1, halfVoxZ, rightMainIx + 1, 1, halfVoxZ, PART_MASONRY, pal.foundation);
  grid.fillBox(leftMainIx - 1, 1, backMainIz - 1, rightMainIx + 1, 1, backMainIz - 1, PART_MASONRY, pal.foundation);
  grid.fillBox(leftMainIx - 1, 1, backMainIz, leftMainIx - 1, 1, frontMainIz, PART_MASONRY, pal.foundation);
  grid.fillBox(rightMainIx + 1, 1, backMainIz, rightMainIx + 1, 1, frontMainIz, PART_MASONRY, pal.foundation);

  const quoinStep = spec.stories >= 2 ? 7 : 4;
  for (let vy = 2, course = 0; vy < totalWallVox - 1; vy += quoinStep, course += 1) {
    const vyTop = Math.min(totalWallVox - 2, vy + quoinStep - 1);
    if ((course & 1) === 0) {
      grid.fillBox(leftMainIx - 1, vy, halfVoxZ, leftMainIx, vyTop, halfVoxZ, PART_MASONRY, pal.quoinStone);
      grid.fillBox(rightMainIx, vy, halfVoxZ, rightMainIx + 1, vyTop, halfVoxZ, PART_MASONRY, pal.quoinStone);
      grid.fillBox(leftMainIx - 1, vy, backMainIz - 1, leftMainIx, vyTop, backMainIz - 1, PART_MASONRY, pal.quoinStone);
      grid.fillBox(rightMainIx, vy, backMainIz - 1, rightMainIx + 1, vyTop, backMainIz - 1, PART_MASONRY, pal.quoinStone);
    } else {
      grid.fillBox(leftMainIx - 1, vy, frontMainIz - 1, leftMainIx - 1, vyTop, halfVoxZ, PART_MASONRY, pal.quoinStone);
      grid.fillBox(rightMainIx + 1, vy, frontMainIz - 1, rightMainIx + 1, vyTop, halfVoxZ, PART_MASONRY, pal.quoinStone);
      grid.fillBox(leftMainIx - 1, vy, backMainIz - 1, leftMainIx - 1, vyTop, backMainIz + 1, PART_MASONRY, pal.quoinStone);
      grid.fillBox(rightMainIx + 1, vy, backMainIz - 1, rightMainIx + 1, vyTop, backMainIz + 1, PART_MASONRY, pal.quoinStone);
    }
  }

  // ==========================================================================
  // 5. Four-Sided Structural Pilasters / Timber Columns & Top Wall-Plate
  // ==========================================================================
  const pilasterStep = 5;
  for (let ix = leftMainIx + pilasterStep; ix <= rightMainIx - 2; ix += pilasterStep) {
    grid.fillBox(ix, 2, backMainIz - 1, ix, totalWallVox - 2, backMainIz - 1, PART_MASONRY, pal.timberFrame);
    if (ix < -doorHalfVox - 1 || ix > doorHalfVox) {
      grid.fillBox(ix, 2, halfVoxZ, ix, totalWallVox - 2, halfVoxZ, PART_MASONRY, pal.timberFrame);
    } else if (totalWallVox - 2 > doorVoxH + 2) {
      grid.fillBox(ix, doorVoxH + 2, halfVoxZ, ix, totalWallVox - 2, halfVoxZ, PART_MASONRY, pal.timberFrame);
    }
  }
  for (let iz = backMainIz + pilasterStep; iz <= frontMainIz - 2; iz += pilasterStep) {
    grid.fillBox(leftMainIx - 1, 2, iz, leftMainIx - 1, totalWallVox - 2, iz, PART_MASONRY, pal.timberFrame);
    grid.fillBox(rightMainIx + 1, 2, iz, rightMainIx + 1, totalWallVox - 2, iz, PART_MASONRY, pal.timberFrame);
  }
  const crownVy = totalWallVox - 1;
  grid.fillBox(leftMainIx - 1, crownVy, halfVoxZ, rightMainIx + 1, crownVy, halfVoxZ, PART_MASONRY, pal.timberFrame);
  grid.fillBox(leftMainIx - 1, crownVy, backMainIz - 1, rightMainIx + 1, crownVy, backMainIz - 1, PART_MASONRY, pal.timberFrame);
  grid.fillBox(leftMainIx - 1, crownVy, backMainIz, leftMainIx - 1, crownVy, frontMainIz, PART_MASONRY, pal.timberFrame);
  grid.fillBox(rightMainIx + 1, crownVy, backMainIz, rightMainIx + 1, crownVy, frontMainIz, PART_MASONRY, pal.timberFrame);

  // ==========================================================================
  // 6. Four-Sided Windows, Sills, Shutters & Interior Silhouettes
  // ==========================================================================
  const leftWinX0 = leftMainIx + 3;
  const leftWinX1 = Math.max(leftWinX0 + 3, -doorHalfVox - 3);
  const rightWinX0 = doorHalfVox + 2;
  const rightWinX1 = Math.max(rightWinX0 + 3, rightMainIx - 3);

  for (const [wx0, wx1] of [[leftWinX0, leftWinX1], [rightWinX0, rightWinX1]]) {
    if (wx1 - wx0 < 3) continue;
    const midWx = Math.floor((wx0 + wx1) * 0.5);
    grid.carveBox(wx0, 3, frontMainIz, wx1, 8, halfVoxZ);
    grid.fillBox(wx0 - 1, 2, frontMainIz, wx1 + 1, 2, halfVoxZ, PART_MASONRY, pal.quoinStone);
    grid.fillBox(wx0, 3, frontInnerIz, wx1, 8, frontInnerIz, PART_FACADE_PROPS, pal.windowGlass);
    grid.fillBox(midWx, 3, frontMainIz, midWx, 8, frontMainIz, PART_FACADE_PROPS, pal.timberFrame);
    grid.fillBox(wx0, 5, frontMainIz, wx1, 5, frontMainIz, PART_FACADE_PROPS, pal.timberFrame);
    grid.fillBox(wx0 - 1, 3, halfVoxZ, wx0 - 1, 8, halfVoxZ, PART_FACADE_PROPS, pal.shutter);
    grid.fillBox(wx1 + 1, 3, halfVoxZ, wx1 + 1, 8, halfVoxZ, PART_FACADE_PROPS, pal.shutter);
    grid.fillBox(wx0 + 1, 0, frontInnerIz - 1, wx1 - 1, 3, frontInnerIz - 1, PART_FACADE_PROPS, pal.accentPropB);
  }

  for (const [wx0, wx1] of [[leftMainIx + 4, -3], [2, rightMainIx - 4]]) {
    if (wx1 - wx0 < 3) continue;
    grid.fillBox(wx0 - 1, 3, backMainIz - 1, wx1 + 1, 3, backMainIz - 1, PART_MASONRY, pal.quoinStone);
    grid.fillBox(wx0, 4, backMainIz - 1, wx1, 8, backMainIz - 1, PART_FACADE_PROPS, pal.windowGlass);
    grid.fillBox(wx0 - 1, 4, backMainIz - 1, wx0 - 1, 8, backMainIz - 1, PART_FACADE_PROPS, pal.shutter);
    grid.fillBox(wx1 + 1, 4, backMainIz - 1, wx1 + 1, 8, backMainIz - 1, PART_FACADE_PROPS, pal.shutter);
  }

  const sideWinCenters = [backInnerIz + 5, frontInnerIz - 5];
  for (const wz of sideWinCenters) {
    if (wz - 2 <= backInnerIz || wz + 2 >= frontInnerIz) continue;
    grid.fillBox(leftMainIx - 1, 3, wz - 1, leftMainIx - 1, 3, wz + 1, PART_MASONRY, pal.quoinStone);
    grid.fillBox(leftMainIx - 1, 4, wz - 2, leftMainIx - 1, 8, wz - 2, PART_FACADE_PROPS, pal.shutter);
    grid.fillBox(leftMainIx - 1, 4, wz + 2, leftMainIx - 1, 8, wz + 2, PART_FACADE_PROPS, pal.shutter);
    grid.fillBox(leftMainIx - 1, 4, wz - 1, leftMainIx - 1, 4, wz + 1, PART_FACADE_PROPS, pal.foliageGreen);
    grid.fillBox(leftMainIx - 1, 5, wz - 1, leftMainIx - 1, 8, wz + 1, PART_FACADE_PROPS, pal.windowGlass);

    grid.fillBox(rightMainIx + 1, 3, wz - 1, rightMainIx + 1, 3, wz + 1, PART_MASONRY, pal.quoinStone);
    grid.fillBox(rightMainIx + 1, 4, wz - 2, rightMainIx + 1, 8, wz - 2, PART_FACADE_PROPS, pal.shutter);
    grid.fillBox(rightMainIx + 1, 4, wz + 2, rightMainIx + 1, 8, wz + 2, PART_FACADE_PROPS, pal.shutter);
    grid.fillBox(rightMainIx + 1, 4, wz - 1, rightMainIx + 1, 4, wz + 1, PART_FACADE_PROPS, pal.foliageGreen);
    grid.fillBox(rightMainIx + 1, 5, wz - 1, rightMainIx + 1, 8, wz + 1, PART_FACADE_PROPS, pal.windowGlass);
  }

  if (spec.stories >= 2) {
    const uwy0 = storyVox + 4;
    const uwy1 = Math.min(totalWallVox - 3, storyVox + 8);
    if (uwy1 > uwy0 + 1) {
      for (const [ux0, ux1] of [[leftWinX0, leftWinX0 + 3], [rightWinX1 - 3, rightWinX1]]) {
        grid.fillBox(ux0, uwy0, halfVoxZ, ux1, uwy1, halfVoxZ, PART_FACADE_PROPS, pal.windowGlass);
        grid.fillBox(ux0 - 1, uwy0, halfVoxZ, ux0 - 1, uwy1, halfVoxZ, PART_FACADE_PROPS, pal.shutter);
        grid.fillBox(ux1 + 1, uwy0, halfVoxZ, ux1 + 1, uwy1, halfVoxZ, PART_FACADE_PROPS, pal.shutter);
        grid.fillBox(ux0, uwy0 - 1, halfVoxZ, ux1, uwy0 - 1, halfVoxZ, PART_MASONRY, pal.quoinStone);

        grid.fillBox(ux0, uwy0, backMainIz - 1, ux1, uwy1, backMainIz - 1, PART_FACADE_PROPS, pal.windowGlass);
        grid.fillBox(ux0, uwy0 - 1, backMainIz - 1, ux1, uwy0 - 1, backMainIz - 1, PART_MASONRY, pal.quoinStone);
      }
    }
  }

  // ==========================================================================
  // 7. Entrance Porch Canopy, Awning, Hanging Signboard, Lanterns & 4-Sided Props
  // ==========================================================================
  const porchZ = halfVoxZ + 2;
  grid.fillBox(-doorHalfVox - 1, 0, halfVoxZ, -doorHalfVox - 1, doorVoxH, porchZ, PART_MASONRY, pal.timberFrame);
  grid.fillBox(doorHalfVox, 0, halfVoxZ, doorHalfVox, doorVoxH, porchZ, PART_MASONRY, pal.timberFrame);
  grid.fillBox(-doorHalfVox - 2, doorVoxH + 1, halfVoxZ, doorHalfVox + 1, doorVoxH + 1, porchZ + 1, PART_ROOF, pal.roofAlt);
  grid.fillBox(-doorHalfVox, doorVoxH + 2, halfVoxZ, doorHalfVox - 1, doorVoxH + 2, porchZ, PART_ROOF, pal.roofRidge);

  for (const [ax0, ax1] of [[leftWinX0 - 1, leftWinX1 + 1], [rightWinX0 - 1, rightWinX1 + 1]]) {
    if (ax1 <= ax0 + 1) continue;
    grid.fillBox(ax0, 9, halfVoxZ, ax1, 9, halfVoxZ, PART_FACADE_PROPS, pal.awningA);
    for (let ix = ax0; ix <= ax1; ix += 1) {
      const sc = (Math.floor((ix - ax0) / 3) & 1) === 0 ? pal.awningA : pal.awningB;
      grid.set(ix, 8, halfVoxZ, PART_FACADE_PROPS, sc);
      grid.set(ix, 8, halfVoxZ + 1, PART_FACADE_PROPS, sc);
    }
  }

  grid.fillBox(plaqueIx, 9, halfVoxZ, plaqueIx, 10, halfVoxZ + 3, PART_METAL_GLOW, pal.iron);
  grid.fillBox(plaqueIx, 7, halfVoxZ + 2, plaqueIx, 8, halfVoxZ + 3, PART_FACADE_PROPS, pal.accentPropB);
  grid.fillBox(plaqueIx - 1, 7, halfVoxZ + 2, plaqueIx + 1, 8, halfVoxZ + 2, PART_METAL_GLOW, pal.accentPropA);

  for (const lx of [-doorHalfVox - 1, doorHalfVox]) {
    grid.set(lx, 7, porchZ + 1, PART_METAL_GLOW, pal.iron);
    grid.set(lx, 6, porchZ + 1, PART_METAL_GLOW, pal.lanternGlow);
  }

  // Rear lean-to supply shed, crates & rear lantern (-Z)
  grid.fillBox(-3, 0, backMainIz - 3, 2, 3, backMainIz - 1, PART_FACADE_PROPS, pal.timberFrame);
  grid.fillBox(-4, 4, backMainIz - 3, 3, 4, backMainIz - 1, PART_ROOF, pal.roofAlt);
  grid.fillBox(4, 0, backMainIz - 2, 7, 2, backMainIz - 1, PART_FACADE_PROPS, pal.accentPropB);
  grid.set(0, 6, backMainIz - 1, PART_METAL_GLOW, pal.lanternGlow);
  grid.set(0, 7, backMainIz - 1, PART_METAL_GLOW, pal.iron);

  // Left-side (-X) craft casks, crates & corner climbing vines/moss
  grid.fillBox(leftMainIx - 3, 0, -2, leftMainIx - 2, 2, 3, PART_FACADE_PROPS, pal.accentPropB);
  grid.fillBox(leftMainIx - 3, 2, -1, leftMainIx - 2, 2, 1, PART_METAL_GLOW, pal.iron);
  grid.fillBox(leftMainIx - 1, 0, halfVoxZ, leftMainIx - 1, Math.min(totalWallVox - 2, 11), halfVoxZ, PART_FACADE_PROPS, pal.foliageDark);
  grid.fillBox(leftMainIx, 2, halfVoxZ, leftMainIx, 8, halfVoxZ, PART_FACADE_PROPS, pal.foliageGreen);
  grid.fillBox(leftMainIx + 2, 0, halfVoxZ + 1, leftMainIx + 5, 2, halfVoxZ + 2, PART_FACADE_PROPS, pal.accentPropA);

  // Cultural bespoke signature structures & props
  stampHomelandCulturalSignature(grid, spec, layout, pal);

  // ==========================================================================
  // 8. Interior Partition, Workstations, Upper Floor & Staircase
  // ==========================================================================
  grid.fillBox(leftMainIx + 2, 0, partitionIz, rightMainIx - 2, storyVox - 1, partitionIz, PART_MASONRY, pal.wallSecondary);
  grid.carveBox(-3, 0, partitionIz, 2, 8, partitionIz);
  grid.fillBox(-3, -1, partitionIz, 2, -1, partitionIz, PART_FLOOR, pal.threshold);
  grid.fillBox(leftMainIx + 3, 0, partitionIz + 3, leftMainIx + 7, 2, partitionIz + 4, PART_FACADE_PROPS, pal.timberFrame);

  for (let s = 1; s < spec.stories; s += 1) {
    const floorVy = s * storyVox - 1;
    grid.fillBox(leftMainIx + 2, floorVy, backInnerIz + 1, rightMainIx - 2, floorVy, frontInnerIz - 1, PART_FLOOR, pal.floorTileA);
    const stairX0 = rightMainIx - 4;
    const stairX1 = rightMainIx - 2;
    grid.carveBox(stairX0, floorVy, partitionIz + 2, stairX1, floorVy, partitionIz + 5);
    for (let step = 0; step < 4; step += 1) {
      const iz = partitionIz + 5 - step;
      const topY = Math.min(floorVy, (s - 1) * storyVox + Math.round(((step + 1) * storyVox) / 4));
      grid.fillBox(stairX0, (s - 1) * storyVox, iz, stairX1, topY, iz, PART_FLOOR, pal.timberFrame);
    }
  }

  // ==========================================================================
  // 9. Unobstructed Main Entrance Passage Carve (>= 2.0m >= 1.6m Clear!)
  // ==========================================================================
  grid.carveBox(-doorHalfVox, 0, frontInnerIz, doorHalfVox - 1, doorVoxH - 1, gridMaxZ);
  grid.fillBox(-doorHalfVox, -1, frontInnerIz, doorHalfVox - 1, -1, porchZ, PART_FLOOR, pal.threshold);

  // ==========================================================================
  // 10. Cultural Four-Sided Overhanging Roofs (fungal_canopy, horned_iron_eaves,
  //     turf_meadow, stepped_slate, gable_pitched, hipped_heavy), Dormer & Chimney
  // ==========================================================================
  const eaveLeftX = leftMainIx - 2;
  const eaveRightX = rightMainIx + 2;
  const eaveBackZ = backMainIz - 2;
  const eaveFrontZ = halfVoxZ + 1;

  for (let iz = backMainIz + 2; iz <= frontMainIz - 2; iz += 8) {
    grid.fillBox(eaveLeftX, totalWallVox - 1, iz, leftMainIx - 1, totalWallVox - 1, iz, PART_ROOF, pal.timberFrame);
    grid.fillBox(rightMainIx + 1, totalWallVox - 1, iz, eaveRightX, totalWallVox - 1, iz, PART_ROOF, pal.timberFrame);
  }
  for (let ix = leftMainIx + 3; ix <= rightMainIx - 3; ix += 8) {
    grid.fillBox(ix, totalWallVox - 1, eaveBackZ, ix, totalWallVox - 1, backMainIz - 1, PART_ROOF, pal.timberFrame);
    grid.fillBox(ix, totalWallVox - 1, halfVoxZ, ix, totalWallVox - 1, eaveFrontZ, PART_ROOF, pal.timberFrame);
  }

  const roofSteps = spec.roofSteps;
  if (spec.roofStyle === 'gable_pitched') {
    for (let r = 0; r < roofSteps; r += 1) {
      const vy = totalWallVox + r;
      const x0 = eaveLeftX + r * 2;
      const x1 = eaveRightX - r * 2;
      if (x0 > x1) break;
      const tileHex = (r & 1) === 0 ? pal.roofMain : pal.roofAlt;
      if (r === roofSteps - 1 || x1 - x0 <= 4) {
        grid.fillBox(x0, vy, eaveBackZ, x1, vy, eaveFrontZ, PART_ROOF, pal.roofRidge);
      } else {
        grid.fillBox(x0, vy, eaveBackZ, x0 + 2, vy, eaveFrontZ, PART_ROOF, tileHex);
        grid.fillBox(x1 - 2, vy, eaveBackZ, x1, vy, eaveFrontZ, PART_ROOF, tileHex);
        const gx0 = Math.max(leftMainIx, x0 + 1);
        const gx1 = Math.min(rightMainIx, x1 - 1);
        if (gx1 >= gx0) {
          grid.fillBox(gx0, vy, frontMainIz, gx1, vy, frontMainIz, PART_MASONRY, pal.wallPrimary);
          grid.fillBox(gx0, vy, backMainIz, gx1, vy, backMainIz, PART_MASONRY, pal.wallPrimary);
        }
      }
    }
  } else {
    for (let r = 0; r < roofSteps; r += 1) {
      const vy = totalWallVox + r;
      const x0 = eaveLeftX + r * 2;
      const x1 = eaveRightX - r * 2;
      const z0 = eaveBackZ + r * 2;
      const z1 = eaveFrontZ - r * 2;
      if (x0 > x1 || z0 > z1) break;
      const tileHex =
        spec.roofStyle === 'turf_meadow' && (r & 1) === 1
          ? pal.foliageGreen
          : (r & 1) === 0
            ? pal.roofMain
            : pal.roofAlt;

      if (r === roofSteps - 1 || x1 - x0 <= 4 || z1 - z0 <= 4) {
        grid.fillBox(x0, vy, z0, x1, vy, z1, PART_ROOF, pal.roofRidge);
      } else {
        grid.fillBox(x0, vy, z0, x1, vy, z0 + 2, PART_ROOF, tileHex);
        grid.fillBox(x0, vy, z1 - 2, x1, vy, z1, PART_ROOF, tileHex);
        grid.fillBox(x0, vy, z0 + 2, x0 + 2, vy, z1 - 2, PART_ROOF, tileHex);
        grid.fillBox(x1 - 2, vy, z0 + 2, x1, vy, z1 - 2, PART_ROOF, tileHex);
      }
    }

    if (spec.roofStyle === 'fungal_canopy') {
      // Bioluminescent spore rim & gill ribs under the 4-sided mushroom cap overhang
      grid.fillBox(eaveLeftX, totalWallVox, eaveFrontZ, eaveRightX, totalWallVox, eaveFrontZ, PART_METAL_GLOW, pal.lanternGlow);
      grid.fillBox(eaveLeftX, totalWallVox, eaveBackZ, eaveRightX, totalWallVox, eaveBackZ, PART_METAL_GLOW, pal.lanternGlow);
    } else if (spec.roofStyle === 'horned_iron_eaves') {
      // Upturned dark-iron horned flying eaves at all 4 roof corners
      for (const [hx, hz] of [
        [eaveLeftX, eaveFrontZ],
        [eaveRightX, eaveFrontZ],
        [eaveLeftX, eaveBackZ],
        [eaveRightX, eaveBackZ],
      ]) {
        grid.fillBox(hx, totalWallVox + 1, hz, hx, totalWallVox + 3, hz, PART_METAL_GLOW, pal.iron);
      }
    }
  }

  // Daylight dormer & masonry hearth chimney
  grid.fillBox(leftMainIx - 1, totalWallVox + 1, -2, leftMainIx + 2, totalWallVox + 2, 2, PART_ROOF, pal.wallPrimary);
  grid.fillBox(leftMainIx - 1, totalWallVox + 1, -1, leftMainIx - 1, totalWallVox + 2, 1, PART_FACADE_PROPS, pal.windowGlass);
  grid.fillBox(leftMainIx - 2, totalWallVox + 3, -3, leftMainIx + 2, totalWallVox + 3, 3, PART_ROOF, pal.roofRidge);

  const chX0 = rightMainIx - 4;
  const chX1 = rightMainIx - 3;
  const chTop = totalWallVox + roofSteps + 2;
  grid.fillBox(chX0, 0, backMainIz, chX1, totalWallVox - 1, backInnerIz, PART_MASONRY, pal.quoinStone);
  grid.fillBox(chX0, totalWallVox, backMainIz, chX1, chTop, backInnerIz, PART_ROOF, pal.quoinStone);
  grid.fillBox(chX0 - 1, chTop + 1, backMainIz - 1, chX1 + 1, chTop + 1, backInnerIz + 1, PART_ROOF, pal.foundationAlt);

  return { grid, layout };
}

export function verifyZeroFloatingVoxels6N(grid) {
  const totalCells = grid.parts.length;
  let totalOccupied = 0;
  for (let i = 0; i < totalCells; i += 1) {
    if (grid.parts[i] !== 0) totalOccupied += 1;
  }
  if (totalOccupied === 0) {
    return { totalVoxels: 0, groundedVoxels: 0, floatingVoxelCount: 0, zeroFloatingVoxelsVerified: true };
  }

  const visited = new Uint8Array(totalCells);
  const queue = new Int32Array(totalOccupied);
  let head = 0;
  let tail = 0;

  for (let iz = grid.minZ; iz <= grid.maxZ; iz += 1) {
    for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
      const idx = grid.index(ix, grid.minY, iz);
      if (grid.parts[idx] !== 0 && visited[idx] === 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  const sx = grid.sizeX;
  const sz = grid.sizeZ;
  const slab = sx * sz;

  while (head < tail) {
    const curr = queue[head++];
    const rem = curr % slab;
    const iy = Math.floor(curr / slab) + grid.minY;
    const iz = Math.floor(rem / sx) + grid.minZ;
    const ix = (rem % sx) + grid.minX;

    if (ix > grid.minX) {
      const n = curr - 1;
      if (grid.parts[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (ix < grid.maxX) {
      const n = curr + 1;
      if (grid.parts[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (iz > grid.minZ) {
      const n = curr - sx;
      if (grid.parts[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (iz < grid.maxZ) {
      const n = curr + sx;
      if (grid.parts[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (iy > grid.minY) {
      const n = curr - slab;
      if (grid.parts[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (iy < grid.maxY) {
      const n = curr + slab;
      if (grid.parts[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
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
  [0, 2, 1],
  [2, 0, 1],
  [1, 0, 2],
  [1, 2, 0],
  [0, 1, 2],
  [2, 1, 0],
]);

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
  const isDetachable = box.part === PART_ROOF;
  const canOccludeWith = (neighborPart) => {
    if (neighborPart === 0) return false;
    if (isDetachable) return neighborPart === PART_ROOF;
    if (neighborPart === PART_ROOF) return false;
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
    const y0 = box.iy0 * VOXEL_SIZE_METERS;
    const y1 = (box.iy1 + 1) * VOXEL_SIZE_METERS;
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

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  const p = buffers.posArray;
  for (let i = 0; i < p.length; i += 3) {
    if (p[i] < minX) minX = p[i];
    if (p[i] > maxX) maxX = p[i];
    if (p[i + 1] < minY) minY = p[i + 1];
    if (p[i + 1] > maxY) maxY = p[i + 1];
    if (p[i + 2] < minZ) minZ = p[i + 2];
    if (p[i + 2] > maxZ) maxZ = p[i + 2];
  }

  return {
    isBufferGeometry: true,
    name,
    disposed: false,
    boundingBox: {
      min: { x: minX, y: minY, z: minZ },
      max: { x: maxX, y: maxY, z: maxZ },
    },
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
  const isMetalOrGlow = key === SHARED_HOMELAND_B_MATERIAL_KEYS[3];
  if (threeNs && typeof threeNs.MeshStandardMaterial === 'function') {
    return new threeNs.MeshStandardMaterial({
      name: key,
      vertexColors: true,
      roughness: isMetalOrGlow ? 0.5 : 0.86,
      metalness: isMetalOrGlow ? 0.36 : 0.06,
    });
  }
  return {
    isMaterial: true,
    key,
    name: key,
    vertexColors: true,
    roughness: isMetalOrGlow ? 0.5 : 0.86,
    metalness: isMetalOrGlow ? 0.36 : 0.06,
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

export function inspectHomelandMeshReliefMetrics(object3D) {
  const xDepthPlanes = new Set();
  const zDepthPlanes = new Set();
  const yElevationPlanes = new Set();
  const posXPlanes = new Set();
  const negXPlanes = new Set();
  const posZPlanes = new Set();
  const negZPlanes = new Set();
  const distinctColors = new Set();
  let totalVertices = 0;

  for (const child of object3D.children) {
    const pos = child.geometry.attributes.position.array;
    const norm = child.geometry.attributes.normal.array;
    const col = child.geometry.attributes.color.array;
    const count = child.geometry.attributes.position.count;
    totalVertices += count;

    for (let v = 0; v < count; v += 4) {
      const i = v * 3;
      const px = Math.round(pos[i] * 100) / 100;
      const py = Math.round(pos[i + 1] * 100) / 100;
      const pz = Math.round(pos[i + 2] * 100) / 100;
      const maxY = Math.max(pos[i + 1], pos[i + 4], pos[i + 7], pos[i + 10]);
      const nx = norm[i];
      const ny = norm[i + 1];
      const nz = norm[i + 2];

      if (Math.abs(ny) > 0.5) {
        yElevationPlanes.add(py);
      } else if (maxY > 0.01 && Math.abs(nx) > 0.5) {
        xDepthPlanes.add(px);
        if (nx > 0) posXPlanes.add(px);
        else negXPlanes.add(px);
      } else if (maxY > 0.01 && Math.abs(nz) > 0.5) {
        zDepthPlanes.add(pz);
        if (nz > 0) posZPlanes.add(pz);
        else negZPlanes.add(pz);
      }

      const r = Math.round(col[i] * 255);
      const g = Math.round(col[i + 1] * 255);
      const b = Math.round(col[i + 2] * 255);
      distinctColors.add((r << 16) | (g << 8) | b);
    }
  }

  return Object.freeze({
    vertexCount: totalVertices,
    xDepthPlanes: xDepthPlanes.size,
    zDepthPlanes: zDepthPlanes.size,
    yElevationPlanes: yElevationPlanes.size,
    posXPlanes: posXPlanes.size,
    negXPlanes: negXPlanes.size,
    posZPlanes: posZPlanes.size,
    negZPlanes: negZPlanes.size,
    distinctColors: distinctColors.size,
  });
}

export function buildHomelandBuildingVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const threeNs = ctx && typeof ctx.three === 'object' && ctx.three !== null ? ctx.three : null;
  const externalMaterials =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const { grid } = stampHomelandBuildingGrid(spec, {
    prosperityState: ctx?.prosperityState,
    ageState: ctx?.ageState,
    variantSeed: ctx?.variantSeed ?? 0,
  });

  const connectivity = verifyZeroFloatingVoxels6N(grid);
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[buildHomelandBuildingVisual] Floating voxels detected in "${spec.id}" (${connectivity.floatingVoxelCount})`
    );
  }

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

  const matMasonry = resolveSharedMaterial(SHARED_HOMELAND_B_MATERIAL_KEYS[0]);
  const matFloor = resolveSharedMaterial(SHARED_HOMELAND_B_MATERIAL_KEYS[1]);
  const matProps = resolveSharedMaterial(SHARED_HOMELAND_B_MATERIAL_KEYS[2]);
  const matMetal = resolveSharedMaterial(SHARED_HOMELAND_B_MATERIAL_KEYS[3]);
  const matRoof = resolveSharedMaterial(SHARED_HOMELAND_B_MATERIAL_KEYS[4]);

  const partSpecs = [
    { part: PART_MASONRY, name: `${spec.id}_masonry_and_timber`, detachableRoof: false, material: matMasonry },
    { part: PART_FLOOR, name: `${spec.id}_floors_and_apron`, detachableRoof: false, material: matFloor },
    { part: PART_FACADE_PROPS, name: `${spec.id}_four_sided_relief_and_props`, detachableRoof: false, material: matProps },
    { part: PART_METAL_GLOW, name: `${spec.id}_metalwork_and_lanterns`, detachableRoof: false, material: matMetal },
    { part: PART_ROOF, name: `${spec.id}_detachable_roof`, detachableRoof: true, material: matRoof },
  ];

  const rootGroup = createIsomorphicGroup(threeNs, spec.id);
  let totalPrimitives = 0;
  let totalVertices = 0;
  let totalQuads = 0;
  let roofMeshRef = null;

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
      detachableRoof: ps.detachableRoof,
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

  const reliefMetrics = inspectHomelandMeshReliefMetrics(rootGroup);

  rootGroup.userData = {
    assetId: spec.id,
    domain: 'buildings_rural',
    homelandGroup: spec.homelandGroup,
    polityId: spec.polityId,
    stories: spec.stories,
    roofMesh: roofMeshRef,
    setRoofCutaway(hidden) {
      if (roofMeshRef) {
        roofMeshRef.visible = !Boolean(hidden);
      }
    },
    reliefMetrics,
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
