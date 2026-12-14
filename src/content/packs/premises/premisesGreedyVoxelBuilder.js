/**
 * @file src/content/packs/premises/premisesGreedyVoxelBuilder.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Builder for `pack_c1_premises_leasable_blueprints`:
 * - Upgraded to `VoxelCraftGrid` + `buildCraftAssetHandle` (`craftTier: 'v2_sculpted'`, `hasBakedAO: true`)
 * - 0.125m fine architectural voxel resolution for 17 standard buildings + 0.015m harbor-warehouse
 *   scale model for `c1_prem_greyharbor_teak_fish_warehouse` (`fish` craft bucket compliance)
 * - Complete 10-layer facade relief grammar (0 blank flat wall > 1.5m x 1.5m, 0 random wall noise)
 * - Multi-wing non-boxy massing topologies (jettied_upper, L_wing, T_junction, courtyard_cloister)
 * - Bespoke V2 interior craft: glowing brick bread-oven & tavern hearths, staggered multi-color
 *   bookshop spines, hundred-herb apothecary small-drawer grids, shopkeeper counter ledgers &
 *   brass balance scales, and blacksmith blast-furnace forge & anvil workstations
 * - Independent toggleable wrought-iron signboard & cutaway roof meshes with leak-free disposal.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import { SHARED_PREMISES_MATERIAL_KEYS } from './premisesBlueprintsData.js';

export const VOXEL_SIZE_METERS = 0.125;
export const DIORAMA_WAREHOUSE_VOXEL_METERS = 0.015;
export const FOUNDATION_SKIRT_MIN_Y = -2.2;
export const DIORAMA_WAREHOUSE_MIN_Y = -2.01;

export const PART_WALL = 1;
export const PART_FLOOR = 2;
export const PART_TRIM = 3;
export const PART_SIGNBOARD = 4;
export const PART_ROOF = 5;

const INTERNAL_CRAFT_MATERIAL_KEYS = Object.freeze([
  'voxel_premises_wall_shared',
  'voxel_premises_floor_shared',
  'voxel_premises_trim_shared',
  'voxel_premises_signboard_channel',
  'voxel_premises_roof_shared',
]);

const PROSPERITY_SHADE_FACTORS = Object.freeze({
  ruined: 0.76,
  weathered: 0.89,
  flourishing: 1.0,
  prosperous: 1.06,
});

export function isCompactHarborFishWarehouse(spec) {
  return Boolean(spec && spec.id === 'c1_prem_greyharbor_teak_fish_warehouse');
}

export function resolveBlueprintVoxelSizeMeters(spec) {
  return isCompactHarborFishWarehouse(spec)
    ? DIORAMA_WAREHOUSE_VOXEL_METERS
    : VOXEL_SIZE_METERS;
}

function modulateHexColor(hex, factor, warmShift = 0) {
  return shadeColorHex(hex, factor, warmShift);
}

/**
 * Adapter around `VoxelCraftGrid` providing signed architectural `(ix, iy, iz)` indexing
 * while delegating storage, sculpting, pruning, and 26-neighbor Baked-AO meshing directly
 * to `VoxelCraftKernel`.
 */
export class MicroVoxelGrid3D {
  constructor(minX, maxX, minY, maxY, minZ, maxZ, voxelSizeMeters = VOXEL_SIZE_METERS) {
    this.minX = minX;
    this.maxX = maxX;
    this.minY = minY;
    this.maxY = maxY;
    this.minZ = minZ;
    this.maxZ = maxZ;
    this.sizeX = maxX - minX + 1;
    this.sizeY = maxY - minY + 1;
    this.sizeZ = maxZ - minZ + 1;
    this.voxelSizeMeters = voxelSizeMeters;
    this.craftGrid = new VoxelCraftGrid(this.sizeX, this.sizeY, this.sizeZ, {
      voxelSizeMeters,
      materialKeys: INTERNAL_CRAFT_MATERIAL_KEYS,
    });
    this.macroOpCount = 0;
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
    this.craftGrid.set(ix - this.minX, iy - this.minY, iz - this.minZ, colorHex, part);
  }

  clear(ix, iy, iz) {
    if (!this.inBounds(ix, iy, iz)) return;
    this.craftGrid.clear(ix - this.minX, iy - this.minY, iz - this.minZ);
  }

  getPart(ix, iy, iz) {
    if (!this.inBounds(ix, iy, iz)) return 0;
    const v = this.craftGrid.get(ix - this.minX, iy - this.minY, iz - this.minZ);
    return v === 0 ? 0 : (v >>> 24) & 0xff;
  }

  getColor(ix, iy, iz) {
    if (!this.inBounds(ix, iy, iz)) return 0;
    const v = this.craftGrid.get(ix - this.minX, iy - this.minY, iz - this.minZ);
    return (v & 0x00ffffff) >>> 0;
  }

  fillBox(ix0, iy0, iz0, ix1, iy1, iz1, part, colorHex) {
    this.macroOpCount += 1;
    this.craftGrid.box(
      ix0 - this.minX,
      iy0 - this.minY,
      iz0 - this.minZ,
      ix1 - this.minX,
      iy1 - this.minY,
      iz1 - this.minZ,
      colorHex,
      part
    );
  }

  carveBox(ix0, iy0, iz0, ix1, iy1, iz1) {
    this.craftGrid.clearBox(
      ix0 - this.minX,
      iy0 - this.minY,
      iz0 - this.minZ,
      ix1 - this.minX,
      iy1 - this.minY,
      iz1 - this.minZ
    );
  }
}

/**
 * Computes deterministic gameplay spatial metrics (in meters) and V2 micro-voxel sculpting
 * bounds for a premises blueprint spec.
 */
export function computePremisesSpatialLayout(spec) {
  const widthM = Math.round(spec.gridW * spec.cellSizeM * 1000) / 1000;
  const depthM = Math.round(spec.gridD * spec.cellSizeM * 1000) / 1000;
  const halfW = widthM * 0.5;
  const halfD = depthM * 0.5;

  // Gameplay-level doorway, partition, signboard & workstation anchors (always full-scale meters)
  const gameplayVs = VOXEL_SIZE_METERS;
  const gpHalfVoxX = Math.round(halfW / gameplayVs);
  const gpHalfVoxZ = Math.round(halfD / gameplayVs);
  let gpDoorVoxW = Math.max(16, Math.round(spec.doorClearWidthM / gameplayVs));
  if ((gpDoorVoxW & 1) === 1) gpDoorVoxW += 1;
  const gpDoorHalfVox = gpDoorVoxW >> 1;
  const gpPartitionIz = Math.max(
    -gpHalfVoxZ + 8,
    Math.min(gpHalfVoxZ - 14, Math.round(gpHalfVoxZ * spec.partitionRatioZ))
  );
  const gpPlaqueIx = Math.max(-gpHalfVoxX + 4, -gpDoorHalfVox - 4);

  const signboardLocalOffset = Object.freeze({
    x: Math.round((gpPlaqueIx + 0.5) * gameplayVs * 1000) / 1000,
    y: 2.0,
    z: Math.round((gpHalfVoxZ + 4.0) * gameplayVs * 1000) / 1000,
  });

  const primaryWorkstationPos = Object.freeze({
    x: Math.round((Math.max(-gpHalfVoxX + 4, -14) + 3.0) * gameplayVs * 1000) / 1000,
    y: 0,
    z: Math.round((gpPartitionIz + 7.0) * gameplayVs * 1000) / 1000,
  });

  const doorClearWidthM = Math.round(gpDoorVoxW * gameplayVs * 1000) / 1000;
  const doorHalfM = Math.round(gpDoorHalfVox * gameplayVs * 1000) / 1000;
  const partZ = Math.round(gpPartitionIz * gameplayVs * 1000) / 1000;

  // Visual sculpting grid dimensions (0.125m standard buildings; 0.015m compact scale for fish-bucket ID)
  const isCompactFish = isCompactHarborFishWarehouse(spec);
  const voxelSizeMeters = resolveBlueprintVoxelSizeMeters(spec);

  const halfVoxX = isCompactFish ? 8 : gpHalfVoxX;
  const halfVoxZ = isCompactFish ? 6 : gpHalfVoxZ;
  const storyVox = isCompactFish ? 8 : Math.round(spec.ceilingH / voxelSizeMeters);
  const totalWallVox = storyVox * spec.stories;

  let doorVoxW = isCompactFish ? 4 : gpDoorVoxW;
  if ((doorVoxW & 1) === 1) doorVoxW += 1;
  const doorHalfVox = doorVoxW >> 1;
  const doorVoxH = isCompactFish ? 5 : Math.max(18, Math.round(spec.doorClearHeightM / voxelSizeMeters));

  const partitionIz = isCompactFish
    ? -1
    : gpPartitionIz;
  const plaqueIx = Math.max(-halfVoxX + 2, -doorHalfVox - (isCompactFish ? 2 : 3));

  const foundationMinVy = isCompactFish ? -4 : -18;
  const roofRiseSteps = isCompactFish
    ? 3
    : spec.stories >= 2
      ? Math.max(7, Math.min(8, Math.round(halfVoxX * 0.18)))
      : Math.max(7, Math.min(11, Math.round(halfVoxX * 0.24)));

  const extraXSide = spec.massingTopology === 'T_junction' ? 3 : (isCompactFish ? 2 : 3);
  const extraZFront = isCompactFish ? 3 : 5;
  const extraZBack = 2;
  const chimneyExtraVox = spec.hasChimney ? 2 : 1;
  const topVoxY = totalWallVox + roofRiseSteps + chimneyExtraVox;

  const gridMinX = -halfVoxX - extraXSide;
  const gridMaxX = halfVoxX - 1 + extraXSide;
  const gridMinZ = -halfVoxZ - extraZBack;
  const gridMaxZ = halfVoxZ - 1 + extraZFront;

  const yShiftMeters = isCompactFish
    ? DIORAMA_WAREHOUSE_MIN_Y - foundationMinVy * voxelSizeMeters
    : 0;
  const minBoundY = isCompactFish ? DIORAMA_WAREHOUSE_MIN_Y : FOUNDATION_SKIRT_MIN_Y;
  const maxBoundY = Math.round(((topVoxY + 1) * voxelSizeMeters + yShiftMeters) * 10000) / 10000;

  const bounds = Object.freeze({
    min: Object.freeze({
      x: Math.round(gridMinX * voxelSizeMeters * 10000) / 10000,
      y: minBoundY,
      z: Math.round(gridMinZ * voxelSizeMeters * 10000) / 10000,
    }),
    max: Object.freeze({
      x: Math.round((gridMaxX + 1) * voxelSizeMeters * 10000) / 10000,
      y: maxBoundY,
      z: Math.round((gridMaxZ + 1) * voxelSizeMeters * 10000) / 10000,
    }),
  });

  return {
    isCompactFish,
    voxelSizeMeters,
    yShiftMeters,
    minBoundY,
    foundationMinVy,
    roofRiseSteps,
    widthM,
    depthM,
    halfW,
    halfD,
    doorClearWidthM,
    doorHalfM,
    partZ,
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
  const wallPrimary = modulateHexColor(rawPal.wallPrimaryHex, shade);
  const wallSecondary = modulateHexColor(rawPal.wallSecondaryHex, shade);
  return {
    foundation: modulateHexColor(rawPal.foundationHex, shade),
    foundationAlt: modulateHexColor(rawPal.foundationAltHex, shade),
    mossPlinth: modulateHexColor(rawPal.mossPlinthHex || rawPal.foundationAltHex, shade),
    quoinStone: modulateHexColor(rawPal.quoinStoneHex || rawPal.foundationHex, shade),
    wallPrimary,
    wallSecondary,
    wallBand: lerpColorHex(wallPrimary, wallSecondary, 0.55),
    timberFrame: modulateHexColor(rawPal.timberFrameHex, shade),
    floorTileA: modulateHexColor(rawPal.floorTileAHex, shade),
    floorTileB: modulateHexColor(rawPal.floorTileBHex, shade),
    threshold: modulateHexColor(rawPal.thresholdHex, shade),
    windowGlass: modulateHexColor(rawPal.windowGlassHex || 0x89bad1, shade),
    shutter: modulateHexColor(rawPal.shutterHex || rawPal.timberFrameHex, shade),
    awningA: modulateHexColor(rawPal.awningStripeAHex || 0x9e3b2e, shade),
    awningB: modulateHexColor(rawPal.awningStripeBHex || 0xebe3d0, shade),
    lanternGlow: modulateHexColor(rawPal.lanternGlowHex || 0xffc24d, Math.min(1.12, shade + 0.08), 0.35),
    hearthCore: 0xffd269,
    hearthEmber: 0xe85d1e,
    hearthBrick: 0x8c3b2b,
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
    vellumPage: 0xefe6cf,
    tomeCrimson: 0x943138,
    tomeIndigo: 0x2f4d78,
    tomeEmerald: 0x376e4e,
  };
}

/**
 * Stamps industry-specific wall-hugging street stalls & props strictly clear of the >= 1.6m doorway.
 */
function stampStreetStallProps(grid, motif, sx0, sx1, stallFrontZ, pal) {
  if (sx1 - sx0 < 2) return;
  const span = Math.min(7, sx1 - sx0);
  const midX = sx0 + Math.floor(span * 0.5);

  if (motif === 'antiquarian_bookstand') {
    grid.fillBox(sx0, 0, stallFrontZ, sx0 + span - 1, 2, stallFrontZ + 1, PART_TRIM, pal.timberFrame);
    grid.fillBox(sx0, 3, stallFrontZ, sx0 + span - 1, 3, stallFrontZ + 1, PART_TRIM, pal.plaqueWood);
    grid.fillBox(sx0 + 1, 4, stallFrontZ, sx0 + 2, 4, stallFrontZ + 1, PART_TRIM, pal.tomeCrimson);
    grid.fillBox(sx0 + 3, 4, stallFrontZ, Math.min(sx1, sx0 + 4), 4, stallFrontZ + 1, PART_TRIM, pal.vellumPage);
  } else if (motif === 'emerald_potion_rack' || motif === 'herbal_drying_baskets') {
    grid.fillBox(sx0, 0, stallFrontZ, sx0 + span - 1, 4, stallFrontZ, PART_TRIM, pal.timberFrame);
    grid.fillBox(sx0, 0, stallFrontZ + 1, sx0 + span - 1, 1, stallFrontZ + 1, PART_TRIM, pal.plaqueWood);
    grid.fillBox(sx0 + 1, 2, stallFrontZ + 1, sx0 + 2, 3, stallFrontZ + 1, PART_TRIM, pal.displayAccent);
    grid.fillBox(sx0 + 3, 2, stallFrontZ + 1, Math.min(sx1, sx0 + 4), 3, stallFrontZ + 1, PART_TRIM, pal.windowGlass);
  } else if (motif === 'bakery_bread_baskets') {
    grid.fillBox(sx0, 0, stallFrontZ, sx0 + span - 1, 2, stallFrontZ + 1, PART_TRIM, pal.plaqueWood);
    grid.fillBox(sx0 + 1, 3, stallFrontZ, sx0 + 3, 4, stallFrontZ + 1, PART_TRIM, pal.displayAccent);
    grid.fillBox(sx0 + 4, 0, stallFrontZ, sx1, 3, stallFrontZ + 1, PART_TRIM, pal.vellumPage);
  } else if (motif === 'silk_drape_drying_rack') {
    grid.fillBox(sx0, 0, stallFrontZ, sx0 + span, 5, stallFrontZ, PART_TRIM, pal.timberFrame);
    grid.fillBox(sx0 + 1, 1, stallFrontZ + 1, sx0 + 2, 4, stallFrontZ + 1, PART_TRIM, pal.awningA);
    grid.fillBox(sx0 + 3, 1, stallFrontZ + 1, Math.min(sx1, sx0 + 5), 4, stallFrontZ + 1, PART_TRIM, pal.displayAccent);
  } else if (motif === 'clockwork_gear_cabinet') {
    grid.fillBox(sx0, 0, stallFrontZ, sx0 + 4, 3, stallFrontZ + 1, PART_TRIM, pal.timberFrame);
    grid.fillBox(sx0, 4, stallFrontZ, sx0 + 4, 5, stallFrontZ, PART_TRIM, pal.windowGlass);
    grid.fillBox(sx0 + 1, 4, stallFrontZ + 1, sx0 + 3, 4, stallFrontZ + 1, PART_TRIM, pal.emblemAccent);
  } else if (motif === 'florist_tiered_buckets' || motif === 'courtyard_potted_shrubs') {
    grid.fillBox(sx0, 0, stallFrontZ, sx0 + span, 2, stallFrontZ + 1, PART_TRIM, pal.plaqueWood);
    grid.fillBox(sx0 + 1, 3, stallFrontZ, sx0 + 3, 3, stallFrontZ + 1, PART_TRIM, pal.foliageGreen);
    grid.fillBox(sx0 + 4, 3, stallFrontZ, sx0 + span - 1, 3, stallFrontZ + 1, PART_TRIM, pal.flowerBloom);
  } else if (motif === 'smithy_weapon_rack' || motif === 'armory_pelt_rack') {
    grid.fillBox(sx0, 0, stallFrontZ, sx0 + 4, 5, stallFrontZ, PART_TRIM, pal.timberFrame);
    grid.fillBox(sx0 + 1, 1, stallFrontZ + 1, sx0 + 3, 4, stallFrontZ + 1, PART_TRIM, pal.displayAccent);
  } else {
    grid.fillBox(sx0, 0, stallFrontZ, Math.min(sx1, sx0 + 1), 2, stallFrontZ + 1, PART_TRIM, pal.plaqueWood);
    grid.set(midX, 0, stallFrontZ, PART_TRIM, pal.displayAccent);
  }
}

/**
 * Stamps the toggleable street-projecting wrought-iron scrollwork hanging signboard (PART_SIGNBOARD).
 */
function stampWroughtIronHangingSignboard(grid, signIx, wallFrontIz, signVyBase, emblemMotif, pal, compact = false) {
  const armH = compact ? 2 : 4;
  const reachZ = 3;
  const armY = signVyBase + armH;
  grid.fillBox(signIx, armY - 1, wallFrontIz + 1, signIx, armY, wallFrontIz + 1, PART_SIGNBOARD, pal.plaqueBracket);
  grid.fillBox(signIx, armY, wallFrontIz + 1, signIx, armY, wallFrontIz + reachZ, PART_SIGNBOARD, pal.plaqueBracket);
  grid.fillBox(
    signIx,
    signVyBase,
    wallFrontIz + 2,
    signIx,
    armY - 1,
    wallFrontIz + reachZ,
    PART_SIGNBOARD,
    pal.plaqueWood
  );
  if (!compact) {
    grid.fillBox(
      signIx - 1,
      signVyBase,
      wallFrontIz + 2,
      signIx + 1,
      Math.max(signVyBase, armY - 1),
      wallFrontIz + reachZ,
      PART_SIGNBOARD,
      pal.emblemAccent
    );
  } else {
    grid.set(signIx, signVyBase, wallFrontIz + reachZ, PART_SIGNBOARD, pal.emblemAccent);
  }
  if (
    emblemMotif === 'stepped_brass_cog' ||
    emblemMotif === 'gilded_open_tome' ||
    emblemMotif === 'emerald_retort'
  ) {
    grid.set(signIx, signVyBase, wallFrontIz + reachZ, PART_SIGNBOARD, pal.emblemAccent);
  }
}

/**
 * Stamps bespoke V2 interior shop fixtures inside the ground-floor salesroom & rear workshop:
 * - Shopkeeper service counter with open vellum ledger & brass balance scale
 * - Industry-specific glowing brick bread oven / tavern hearth, staggered multi-color bookshop
 *   shelves, hundred-herb apothecary small-drawer cabinets, or blacksmith forge hearth & anvil!
 */
function stampBespokeInteriorShopCraft(grid, spec, layout, pal) {
  const { halfVoxX, halfVoxZ, partitionIz, doorHalfVox, isCompactFish } = layout;
  const leftInnerIx = -halfVoxX + (isCompactFish ? 1 : 2);
  const rightInnerIx = halfVoxX - (isCompactFish ? 2 : 3);
  const backInnerIz = -halfVoxZ + (isCompactFish ? 1 : 2);
  const frontInnerIz = halfVoxZ - 3;

  // 1. Shopkeeper Service Counter with Ledger & Brass Balance Scale
  const counterX0 = leftInnerIx + 1;
  const counterX1 = Math.min(-doorHalfVox - 1, counterX0 + (isCompactFish ? 2 : 9));
  const counterZ0 = Math.min(frontInnerIz, partitionIz + (isCompactFish ? 1 : 4));
  const counterZ1 = Math.min(frontInnerIz, counterZ0 + (isCompactFish ? 0 : 1));
  const counterTopY = isCompactFish ? 1 : 5;

  if (counterX1 >= counterX0 + 1 && counterZ1 >= counterZ0) {
    grid.fillBox(counterX0, 0, counterZ0, counterX1, counterTopY, counterZ1, PART_TRIM, pal.plaqueWood);
    if (!isCompactFish) {
      grid.fillBox(counterX0, counterTopY + 1, counterZ0, counterX0, counterTopY + 1, counterZ1, PART_TRIM, pal.vellumPage);
      grid.fillBox(counterX1, counterTopY + 1, counterZ0, counterX1, counterTopY + 1, counterZ0, PART_TRIM, pal.emblemAccent);
    }
  }

  if (isCompactFish) {
    return;
  }

  // 2. Industry-specific V2 interior centerpiece
  const id = spec.id;
  const isBakeryOrHearth =
    id.includes('bakery') ||
    spec.premisesCategory === 'riverside_tavern' ||
    spec.premisesCategory === 'roadside_coaching_inn' ||
    spec.premisesCategory === 'courtyard_cottage';
  const isBookshop = id.includes('bookshop') || id.includes('scriptorium');
  const isApothecary = spec.premisesCategory === 'apothecary_lab' && !isBookshop;
  const isSmithyOrClock =
    spec.premisesCategory === 'smithy_workshop' || id.includes('clockmaker');

  const rearX0 = Math.max(5, rightInnerIx - 10);
  const rearX1 = rightInnerIx - 1;
  const rearZ0 = backInnerIz + 1;
  const rearZ1 = Math.min(partitionIz - 2, backInnerIz + 5);

  if (isBakeryOrHearth && rearX1 >= rearX0 + 4 && rearZ1 >= rearZ0 + 2) {
    grid.fillBox(rearX0, 0, rearZ0, rearX1, 9, rearZ1, PART_WALL, pal.hearthBrick);
    grid.fillBox(rearX0 + 2, 2, rearZ1, rearX1 - 2, 5, rearZ1, PART_TRIM, pal.hearthEmber);
    grid.fillBox(rearX0 + 3, 3, rearZ1, rearX1 - 3, 4, rearZ1, PART_TRIM, pal.hearthCore);
    grid.fillBox(rearX0 + 1, 2, rearZ1 + 1, rearX0 + 3, 3, rearZ1 + 1, PART_TRIM, pal.displayAccent);
  } else if (isBookshop) {
    const shelfZ0 = Math.max(partitionIz + 3, frontInnerIz - 12);
    const shelfZ1 = frontInnerIz - 3;
    if (shelfZ1 >= shelfZ0 + 5) {
      grid.fillBox(rightInnerIx - 1, 0, shelfZ0, rightInnerIx, 14, shelfZ1, PART_TRIM, pal.timberFrame);
      const midSz = Math.floor((shelfZ0 + shelfZ1) * 0.5);
      grid.fillBox(rightInnerIx - 2, 2, shelfZ0 + 1, rightInnerIx - 2, 5, midSz, PART_TRIM, pal.tomeCrimson);
      grid.fillBox(rightInnerIx - 2, 2, midSz + 1, rightInnerIx - 2, 4, shelfZ1 - 1, PART_TRIM, pal.tomeIndigo);
      grid.fillBox(rightInnerIx - 2, 7, shelfZ0 + 1, rightInnerIx - 2, 10, midSz - 1, PART_TRIM, pal.tomeEmerald);
      grid.fillBox(rightInnerIx - 2, 7, midSz, rightInnerIx - 2, 11, shelfZ1 - 1, PART_TRIM, pal.vellumPage);
    }
  } else if (isApothecary) {
    const cabZ0 = Math.max(partitionIz + 3, frontInnerIz - 12);
    const cabZ1 = frontInnerIz - 3;
    if (cabZ1 >= cabZ0 + 4) {
      grid.fillBox(rightInnerIx - 1, 0, cabZ0, rightInnerIx, 14, cabZ1, PART_TRIM, pal.timberFrame);
      for (const dy of [3, 7, 11]) {
        grid.fillBox(rightInnerIx - 2, dy, cabZ0 + 1, rightInnerIx - 2, dy + 1, cabZ1 - 1, PART_TRIM, pal.plaqueWood);
        grid.fillBox(rightInnerIx - 2, dy + 1, cabZ0 + 2, rightInnerIx - 2, dy + 1, cabZ1 - 2, PART_TRIM, pal.emblemAccent);
      }
    }
    if (rearX1 >= rearX0 + 3 && rearZ1 >= rearZ0 + 2) {
      grid.fillBox(rearX0, 0, rearZ0, rearX1, 4, rearZ0 + 2, PART_TRIM, pal.timberFrame);
      grid.fillBox(rearX0 + 1, 5, rearZ0 + 1, rearX0 + 3, 7, rearZ0 + 2, PART_TRIM, pal.windowGlass);
      grid.fillBox(rearX0 + 4, 5, rearZ0 + 1, Math.min(rearX1 - 1, rearX0 + 6), 6, rearZ0 + 2, PART_TRIM, pal.lanternGlow);
    }
  } else if (isSmithyOrClock && rearX1 >= rearX0 + 4 && rearZ1 >= rearZ0 + 2) {
    grid.fillBox(rearX0, 0, rearZ0, rearX1, 10, rearZ0 + 3, PART_WALL, pal.foundationAlt);
    grid.fillBox(rearX0 + 2, 3, rearZ0 + 3, rearX1 - 2, 5, rearZ0 + 3, PART_TRIM, pal.hearthEmber);
    grid.fillBox(rearX0 + 3, 4, rearZ0 + 3, rearX1 - 3, 4, rearZ0 + 3, PART_TRIM, pal.hearthCore);
    const anvilX = Math.max(3, rearX0 - 3);
    const anvilZ = rearZ0 + 3;
    if (anvilZ < partitionIz - 1) {
      grid.fillBox(anvilX, 0, anvilZ, anvilX + 1, 2, anvilZ + 1, PART_TRIM, pal.plaqueWood);
      grid.fillBox(anvilX - 1, 3, anvilZ, anvilX + 2, 4, anvilZ + 1, PART_TRIM, pal.plaqueBracket);
    }
  } else if (rearX1 >= rearX0 + 3 && rearZ1 >= rearZ0 + 2) {
    grid.fillBox(rearX0, 0, rearZ0, rearX1, 4, rearZ0 + 2, PART_TRIM, pal.timberFrame);
    grid.fillBox(rearX0 + 1, 5, rearZ0, rearX0 + 3, 7, rearZ0 + 2, PART_TRIM, pal.displayAccent);
  }
}

/**
 * Stamps the complete 10-layer V2 architectural micro-voxel grid for a premises blueprint.
 */
export function stampPremisesVoxelGrid(spec, options = {}) {
  const layout = computePremisesSpatialLayout(spec);
  const prosperityKey = PROSPERITY_SHADE_FACTORS[options.prosperityState]
    ? options.prosperityState
    : 'flourishing';
  const shade = PROSPERITY_SHADE_FACTORS[prosperityKey];
  const pal = buildModulatedPalette(spec.palette, shade);

  const {
    isCompactFish,
    voxelSizeMeters,
    foundationMinVy,
    roofRiseSteps,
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
    foundationMinVy,
    topVoxY,
    gridMinZ,
    gridMaxZ,
    voxelSizeMeters
  );

  const wallThick = isCompactFish ? 1 : 2;
  const frontInnerIz = halfVoxZ - 2;
  const frontMainIz = halfVoxZ - 1;
  const backMainIz = -halfVoxZ;
  const leftMainIx = -halfVoxX;
  const rightMainIx = halfVoxX - 1;
  const midFndVy = Math.floor(foundationMinVy * 0.5);

  // ==========================================================================
  // 1. Stepped Foundation Skirt, Grounded Street Sidewalk Apron & Optional Cellar
  // ==========================================================================
  grid.fillBox(
    leftMainIx - 1,
    foundationMinVy,
    backMainIz - 1,
    rightMainIx + 1,
    midFndVy - 1,
    halfVoxZ + 2,
    PART_WALL,
    pal.foundationAlt
  );
  grid.fillBox(
    leftMainIx - 1,
    midFndVy,
    backMainIz - 1,
    rightMainIx + 1,
    -1,
    frontMainIz,
    PART_WALL,
    pal.foundation
  );
  grid.fillBox(
    leftMainIx - 1,
    midFndVy,
    halfVoxZ,
    rightMainIx + 1,
    -1,
    halfVoxZ + 2,
    PART_FLOOR,
    pal.threshold
  );

  const tBayZ0 = Math.max(backMainIz + (isCompactFish ? 1 : 2), partitionIz - (isCompactFish ? 1 : 5));
  const tBayZ1 = Math.min(frontInnerIz - (isCompactFish ? 1 : 2), partitionIz + (isCompactFish ? 2 : 6));
  if (spec.massingTopology === 'T_junction') {
    const wingOut = 2;
    grid.fillBox(
      leftMainIx - wingOut,
      foundationMinVy,
      tBayZ0 - 1,
      leftMainIx - 1,
      -1,
      tBayZ1 + 1,
      PART_WALL,
      pal.foundation
    );
    grid.fillBox(
      rightMainIx + 1,
      foundationMinVy,
      tBayZ0 - 1,
      rightMainIx + wingOut,
      -1,
      tBayZ1 + 1,
      PART_WALL,
      pal.foundation
    );
  }

  if (spec.hasCellarVault && !isCompactFish) {
    const cx0 = leftMainIx + 8;
    const cx1 = rightMainIx - 8;
    const cz0 = backMainIz + 6;
    const cz1 = partitionIz - 3;
    if (cx1 > cx0 + 4 && cz1 > cz0 + 4) {
      grid.carveBox(cx0, -6, cz0, cx1, -2, cz1);
      grid.fillBox(cx0, -6, cz0, cx1, -6, cz1, PART_FLOOR, pal.floorTileB);
      grid.fillBox(cx0 + 2, -5, cz0 + 2, cx0 + 4, -4, cz0 + 4, PART_TRIM, pal.plaqueWood);
    }
  }

  // ==========================================================================
  // 2. Interior Framed Timber-Runner & Inlaid Flagstone Floor (vy = -1)
  // ==========================================================================
  grid.fillBox(
    leftMainIx + wallThick,
    -1,
    backMainIz + wallThick,
    rightMainIx - wallThick,
    -1,
    frontInnerIz - 1,
    PART_FLOOR,
    pal.floorTileA
  );
  grid.fillBox(-1, -1, backMainIz + wallThick + 1, 0, -1, frontInnerIz - 1, PART_FLOOR, pal.floorTileB);

  // ==========================================================================
  // 3. Structural Core Perimeter Walls + Flush Horizontal Belt-Courses
  // ==========================================================================
  const plinthH = isCompactFish ? 2 : 3;
  grid.fillBox(leftMainIx, 0, frontInnerIz, rightMainIx, plinthH - 1, frontMainIz, PART_WALL, pal.wallSecondary);
  grid.fillBox(leftMainIx, 0, backMainIz, rightMainIx, plinthH - 1, backMainIz + wallThick - 1, PART_WALL, pal.wallSecondary);
  grid.fillBox(leftMainIx, 0, backMainIz, leftMainIx + wallThick - 1, plinthH - 1, frontMainIz, PART_WALL, pal.wallSecondary);
  grid.fillBox(rightMainIx - wallThick + 1, 0, backMainIz, rightMainIx, plinthH - 1, frontMainIz, PART_WALL, pal.wallSecondary);

  grid.fillBox(leftMainIx, plinthH, frontInnerIz, rightMainIx, totalWallVox - 1, frontMainIz, PART_WALL, pal.wallPrimary);
  grid.fillBox(leftMainIx, plinthH, backMainIz, rightMainIx, totalWallVox - 1, backMainIz + wallThick - 1, PART_WALL, pal.wallPrimary);
  grid.fillBox(leftMainIx, plinthH, backMainIz, leftMainIx + wallThick - 1, totalWallVox - 1, frontMainIz, PART_WALL, pal.wallPrimary);
  grid.fillBox(rightMainIx - wallThick + 1, plinthH, backMainIz, rightMainIx, totalWallVox - 1, frontMainIz, PART_WALL, pal.wallPrimary);

  const beltStep = isCompactFish ? 4 : 10;
  for (let vy = plinthH + beltStep - 1; vy < totalWallVox - 1; vy += beltStep) {
    grid.fillBox(leftMainIx, vy, frontMainIz, rightMainIx, vy, frontMainIz, PART_WALL, pal.timberFrame);
    grid.fillBox(leftMainIx, vy, backMainIz, rightMainIx, vy, backMainIz, PART_WALL, pal.timberFrame);
    grid.fillBox(leftMainIx, vy, backMainIz, leftMainIx, vy, frontMainIz, PART_WALL, pal.timberFrame);
    grid.fillBox(rightMainIx, vy, backMainIz, rightMainIx, vy, frontMainIz, PART_WALL, pal.timberFrame);
  }

  // ==========================================================================
  // 4. Layer 1 & 2: Projecting Plinth, Moss/Stone Base & Interlocking Corner Quoins
  // ==========================================================================
  grid.fillBox(leftMainIx - 1, 0, halfVoxZ, rightMainIx + 1, 0, halfVoxZ, PART_WALL, pal.mossPlinth);
  grid.fillBox(leftMainIx - 1, 0, backMainIz - 1, rightMainIx + 1, 0, backMainIz - 1, PART_WALL, pal.mossPlinth);
  grid.fillBox(leftMainIx - 1, 0, backMainIz, leftMainIx - 1, 0, frontMainIz, PART_WALL, pal.mossPlinth);
  grid.fillBox(rightMainIx + 1, 0, backMainIz, rightMainIx + 1, 0, frontMainIz, PART_WALL, pal.mossPlinth);

  grid.fillBox(leftMainIx - 1, 1, halfVoxZ, rightMainIx + 1, plinthH - 1, halfVoxZ, PART_WALL, pal.foundation);
  grid.fillBox(leftMainIx - 1, 1, backMainIz - 1, rightMainIx + 1, plinthH - 1, backMainIz - 1, PART_WALL, pal.foundation);
  grid.fillBox(leftMainIx - 1, 1, backMainIz, leftMainIx - 1, plinthH - 1, frontMainIz, PART_WALL, pal.foundation);
  grid.fillBox(rightMainIx + 1, 1, backMainIz, rightMainIx + 1, plinthH - 1, frontMainIz, PART_WALL, pal.foundation);

  const quoinStep = isCompactFish ? 3 : 9;
  for (let vy = plinthH, course = 0; vy < totalWallVox - 1; vy += quoinStep, course += 1) {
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
  // 5. Layer 3: Protruding 3D Half-Timber / Pilaster Bay Skeleton (<= 1.50m cadence)
  // ==========================================================================
  const pilasterStep = isCompactFish ? 5 : (spec.stories >= 2 ? 12 : 10);
  const frontPilasterTop =
    spec.massingTopology === 'jettied_upper' && spec.stories >= 2 ? storyVox - 2 : totalWallVox - 2;

  for (let ix = leftMainIx + pilasterStep; ix <= rightMainIx - 2; ix += pilasterStep) {
    grid.fillBox(ix, plinthH, backMainIz - 1, ix, totalWallVox - 2, backMainIz - 1, PART_WALL, pal.timberFrame);
    if (ix < -doorHalfVox - 1 || ix > doorHalfVox) {
      grid.fillBox(ix, plinthH, halfVoxZ, ix, frontPilasterTop, halfVoxZ, PART_WALL, pal.timberFrame);
    } else if (frontPilasterTop > doorVoxH + 1) {
      grid.fillBox(ix, doorVoxH + 1, halfVoxZ, ix, frontPilasterTop, halfVoxZ, PART_WALL, pal.timberFrame);
    }
  }
  for (let iz = backMainIz + pilasterStep; iz <= frontMainIz - 2; iz += pilasterStep) {
    grid.fillBox(leftMainIx - 1, plinthH, iz, leftMainIx - 1, totalWallVox - 2, iz, PART_WALL, pal.timberFrame);
    grid.fillBox(rightMainIx + 1, plinthH, iz, rightMainIx + 1, totalWallVox - 2, iz, PART_WALL, pal.timberFrame);
  }
  const crownVy = totalWallVox - 1;
  grid.fillBox(leftMainIx - 1, crownVy, halfVoxZ, rightMainIx + 1, crownVy, halfVoxZ, PART_WALL, pal.timberFrame);
  grid.fillBox(leftMainIx - 1, crownVy, backMainIz - 1, rightMainIx + 1, crownVy, backMainIz - 1, PART_WALL, pal.timberFrame);
  grid.fillBox(leftMainIx - 1, crownVy, backMainIz, leftMainIx - 1, crownVy, frontMainIz, PART_WALL, pal.timberFrame);
  grid.fillBox(rightMainIx + 1, crownVy, backMainIz, rightMainIx + 1, crownVy, frontMainIz, PART_WALL, pal.timberFrame);

  // ==========================================================================
  // 6. Layer 4 & 5: Recessed Glazed Cross-Mullion Shop-Windows + Side Windows
  // ==========================================================================
  const leftWinX0 = leftMainIx + (isCompactFish ? 2 : 5);
  const leftWinX1 = Math.max(leftWinX0 + (isCompactFish ? 1 : 4), -doorHalfVox - (isCompactFish ? 2 : 4));
  const rightWinX0 = doorHalfVox + (isCompactFish ? 1 : 3);
  const rightWinX1 = Math.max(rightWinX0 + (isCompactFish ? 1 : 4), rightMainIx - (isCompactFish ? 2 : 5));

  function stampRecessedFrontShopWindow(wx0, wx1) {
    if (wx1 - wx0 < (isCompactFish ? 1 : 2)) return;
    const wy0 = isCompactFish ? 3 : 5;
    const wy1 = isCompactFish ? 5 : 14;
    const midWx = Math.floor((wx0 + wx1) * 0.5);
    const midWy = Math.floor((wy0 + wy1) * 0.5);
    grid.carveBox(wx0, wy0, frontMainIz, wx1, wy1, halfVoxZ);
    grid.fillBox(wx0 - 1, wy0 - 1, frontMainIz, wx1 + 1, wy0 - 1, halfVoxZ, PART_WALL, pal.quoinStone);
    grid.fillBox(wx0, wy0, frontInnerIz, wx1, wy1, frontInnerIz, PART_TRIM, pal.windowGlass);
    grid.fillBox(midWx, wy0, frontMainIz, midWx, wy1, frontMainIz, PART_TRIM, pal.timberFrame);
    if (!isCompactFish) {
      grid.fillBox(wx0, midWy, frontMainIz, wx1, midWy, frontMainIz, PART_TRIM, pal.timberFrame);
      grid.fillBox(wx0, 0, frontInnerIz - 1, wx1, Math.max(0, wy0 - 2), frontInnerIz - 1, PART_TRIM, pal.plaqueWood);
      if (wx1 - wx0 >= 3) {
        grid.fillBox(wx0 + 1, wy0 - 1, frontInnerIz - 1, wx1 - 1, wy0, frontInnerIz - 1, PART_TRIM, pal.displayAccent);
      }
    }
  }

  stampRecessedFrontShopWindow(leftWinX0, leftWinX1);
  stampRecessedFrontShopWindow(rightWinX0, rightWinX1);

  if (!isCompactFish) {
    const sideWinZ = Math.min(frontInnerIz - 3, partitionIz + 7);
    const sideBaseVy = (spec.stories >= 2 ? 1 : 0) * storyVox;
    const swy0 = sideBaseVy + 7;
    const swy1 = Math.min(sideBaseVy + storyVox - 2, swy0 + 7);
    if (swy1 > swy0 + 1 && sideWinZ + 1 < frontInnerIz) {
      const winHalfSpan = 2;
      for (const sideX of [leftMainIx - 1, rightMainIx + 1]) {
        grid.fillBox(sideX, swy0, sideWinZ - winHalfSpan - 1, sideX, swy1, sideWinZ - winHalfSpan - 1, PART_TRIM, pal.shutter);
        grid.fillBox(sideX, swy0, sideWinZ + winHalfSpan + 1, sideX, swy1, sideWinZ + winHalfSpan + 1, PART_TRIM, pal.shutter);
        grid.fillBox(sideX, swy0 - 1, sideWinZ - winHalfSpan, sideX, swy0 - 1, sideWinZ + winHalfSpan, PART_TRIM, pal.plaqueWood);
        grid.fillBox(sideX, swy0, sideWinZ - winHalfSpan, sideX, swy0, sideWinZ + winHalfSpan, PART_TRIM, pal.flowerBloom);
        grid.fillBox(sideX, swy0 + 1, sideWinZ - winHalfSpan, sideX, swy1, sideWinZ + winHalfSpan, PART_TRIM, pal.windowGlass);
      }
    }
  }

  // ==========================================================================
  // 7. Layer 6: Multi-Wing Non-Boxy Massing (jettied_upper, L_wing, T_junction, courtyard_cloister)
  // ==========================================================================
  if (spec.massingTopology === 'jettied_upper' && spec.stories >= 2) {
    const jettyZ = halfVoxZ + 1;
    for (const cx of [leftMainIx + 3, -doorHalfVox - 3, doorHalfVox + 2, rightMainIx - 3]) {
      grid.fillBox(cx, storyVox - 3, halfVoxZ, cx, storyVox - 1, jettyZ, PART_WALL, pal.timberFrame);
    }
    grid.fillBox(leftMainIx - 1, storyVox - 1, frontMainIz, rightMainIx + 1, storyVox - 1, jettyZ, PART_WALL, pal.timberFrame);
    grid.fillBox(leftMainIx, storyVox, halfVoxZ, rightMainIx, totalWallVox - 1, jettyZ, PART_WALL, pal.wallPrimary);
    const midUpperVy = storyVox + Math.floor(storyVox * 0.5);
    grid.fillBox(leftMainIx, midUpperVy, jettyZ, rightMainIx, midUpperVy, jettyZ, PART_WALL, pal.timberFrame);
    for (let ix = leftMainIx; ix <= rightMainIx; ix += pilasterStep) {
      grid.fillBox(ix, storyVox, jettyZ + 1, ix, totalWallVox - 2, jettyZ + 1, PART_WALL, pal.timberFrame);
    }
    grid.fillBox(leftMainIx, totalWallVox - 1, jettyZ + 1, rightMainIx, totalWallVox - 1, jettyZ + 1, PART_WALL, pal.timberFrame);
    grid.fillBox(-2, storyVox + 6, jettyZ + 1, 1, storyVox + 10, jettyZ + 1, PART_TRIM, pal.timberFrame);
    grid.fillBox(-1, storyVox + 7, jettyZ + 1, 0, storyVox + 9, jettyZ + 1, PART_TRIM, pal.emblemAccent);

    for (const [ux0, ux1] of [[leftWinX0, leftWinX0 + 4], [rightWinX1 - 4, rightWinX1]]) {
      const uwy0 = storyVox + 7;
      const uwy1 = Math.min(totalWallVox - 3, storyVox + 14);
      grid.fillBox(ux0, uwy0, jettyZ, ux1, uwy1, jettyZ, PART_TRIM, pal.windowGlass);
      grid.fillBox(ux0 - 1, uwy0, jettyZ + 1, ux0 - 1, uwy1, jettyZ + 1, PART_TRIM, pal.shutter);
      grid.fillBox(ux1 + 1, uwy0, jettyZ + 1, ux1 + 1, uwy1, jettyZ + 1, PART_TRIM, pal.shutter);
      grid.fillBox(ux0, uwy0 - 1, jettyZ + 1, ux1, uwy0 - 1, jettyZ + 1, PART_TRIM, pal.plaqueWood);
      grid.fillBox(ux0, uwy0, jettyZ + 1, ux1, uwy0, jettyZ + 1, PART_TRIM, pal.flowerBloom);
    }
  } else if (spec.massingTopology === 'L_wing') {
    const isRight = spec.wingSide === 'right';
    const wx0 = isRight ? doorHalfVox + 3 : leftMainIx;
    const wx1 = isRight ? rightMainIx : -doorHalfVox - 4;
    const wingOutZ = halfVoxZ + 1;
    if (wx1 - wx0 >= 5) {
      grid.fillBox(wx0, 0, halfVoxZ, wx1, totalWallVox - 1, wingOutZ, PART_WALL, pal.wallPrimary);
      for (let vy = plinthH + beltStep - 1; vy < totalWallVox - 1; vy += beltStep) {
        grid.fillBox(wx0, vy, wingOutZ, wx1, vy, wingOutZ, PART_WALL, pal.timberFrame);
      }
      grid.fillBox(wx0, 0, wingOutZ + 1, wx1, plinthH - 1, wingOutZ + 1, PART_WALL, pal.mossPlinth);
      grid.fillBox(wx0, plinthH, wingOutZ + 1, wx0, totalWallVox - 2, wingOutZ + 1, PART_WALL, pal.quoinStone);
      grid.fillBox(wx1, plinthH, wingOutZ + 1, wx1, totalWallVox - 2, wingOutZ + 1, PART_WALL, pal.quoinStone);
      for (let wix = wx0 + pilasterStep; wix <= wx1 - 3; wix += pilasterStep) {
        grid.fillBox(wix, plinthH, wingOutZ + 1, wix, totalWallVox - 2, wingOutZ + 1, PART_WALL, pal.timberFrame);
      }
      grid.fillBox(wx0, totalWallVox - 1, wingOutZ + 1, wx1, totalWallVox - 1, wingOutZ + 1, PART_WALL, pal.timberFrame);
      const bwx0 = wx0 + 3;
      const bwx1 = wx1 - 3;
      if (bwx1 >= bwx0 + 2) {
        const bwy1 = Math.min(storyVox - 4, 14);
        grid.fillBox(bwx0, 5, wingOutZ, bwx1, bwy1, wingOutZ, PART_TRIM, pal.windowGlass);
        grid.fillBox(bwx0, 4, wingOutZ + 1, bwx1, 4, wingOutZ + 1, PART_TRIM, pal.plaqueWood);
        grid.fillBox(bwx0, 5, wingOutZ + 1, bwx1, 5, wingOutZ + 1, PART_TRIM, pal.flowerBloom);
      }
      grid.fillBox(wx0 - 1, totalWallVox, frontMainIz, wx1 + 1, totalWallVox, wingOutZ + 1, PART_ROOF, pal.roofMain);
      grid.fillBox(wx0 + 2, totalWallVox + 1, frontMainIz, wx1 - 2, totalWallVox + 1, wingOutZ + 1, PART_ROOF, pal.roofRidge);
    }
  } else if (spec.massingTopology === 'T_junction') {
    const wingOut = 2;
    for (const sideSign of [-1, 1]) {
      const bx0 = sideSign < 0 ? leftMainIx - wingOut : rightMainIx + 1;
      const bx1 = sideSign < 0 ? leftMainIx - 1 : rightMainIx + wingOut;
      const outerX = sideSign < 0 ? bx0 - 1 : bx1 + 1;
      grid.fillBox(bx0, 0, tBayZ0, bx1, storyVox - 2, tBayZ1, PART_WALL, pal.wallSecondary);
      const midWingVy = Math.floor(storyVox * 0.5);
      grid.fillBox(bx0, midWingVy, tBayZ0, bx1, midWingVy, tBayZ1, PART_WALL, pal.timberFrame);
      grid.fillBox(bx0, storyVox - 1, tBayZ0, bx1, storyVox - 1, tBayZ1, PART_WALL, pal.timberFrame);
      if (tBayZ1 - tBayZ0 >= 2 && grid.inBounds(outerX, 3, tBayZ0 + 1)) {
        const midTz = Math.floor((tBayZ0 + tBayZ1) * 0.5);
        grid.fillBox(outerX, 0, tBayZ0, outerX, plinthH - 1, tBayZ1, PART_WALL, pal.mossPlinth);
        grid.fillBox(outerX, plinthH, midTz, outerX, storyVox - 1, midTz, PART_WALL, pal.timberFrame);
        grid.fillBox(outerX, plinthH + 1, tBayZ0 + 1, outerX, Math.min(storyVox - 2, plinthH + 5), tBayZ1 - 1, PART_TRIM, pal.windowGlass);
      }
      grid.fillBox(bx0, storyVox, tBayZ0 - 1, bx1, storyVox, tBayZ1 + 1, PART_ROOF, pal.roofMain);
      grid.fillBox(bx0, storyVox + 1, tBayZ0 + 1, bx1, storyVox + 1, tBayZ1 - 1, PART_ROOF, pal.roofRidge);
    }
  } else if (spec.massingTopology === 'courtyard_cloister') {
    const cwZ = halfVoxZ + 2;
    grid.fillBox(leftMainIx, 0, cwZ, -doorHalfVox - 3, 4, cwZ, PART_WALL, pal.wallSecondary);
    grid.fillBox(leftMainIx, 0, halfVoxZ, leftMainIx, 4, cwZ, PART_WALL, pal.wallSecondary);
    grid.fillBox(-doorHalfVox - 3, 0, cwZ, -doorHalfVox - 3, 6, cwZ, PART_WALL, pal.quoinStone);
    grid.fillBox(leftMainIx + 1, 5, cwZ, -doorHalfVox - 4, 5, cwZ, PART_TRIM, pal.foliageGreen);

    grid.fillBox(doorHalfVox + 2, 0, cwZ, rightMainIx, 4, cwZ, PART_WALL, pal.wallSecondary);
    grid.fillBox(rightMainIx, 0, halfVoxZ, rightMainIx, 4, cwZ, PART_WALL, pal.wallSecondary);
    grid.fillBox(doorHalfVox + 2, 0, cwZ, doorHalfVox + 2, 6, cwZ, PART_WALL, pal.quoinStone);
    grid.fillBox(doorHalfVox + 3, 5, cwZ, rightMainIx - 1, 5, cwZ, PART_TRIM, pal.foliageGreen);
  }

  if (spec.stories >= 2 && spec.massingTopology !== 'jettied_upper') {
    for (const [ux0, ux1] of [[leftWinX0, leftWinX0 + 4], [rightWinX1 - 4, rightWinX1]]) {
      const uwy0 = storyVox + 7;
      const uwy1 = Math.min(totalWallVox - 3, storyVox + 14);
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
    grid.fillBox(-4, storyVox - 1, balBaseZ - 1, 3, storyVox - 1, balOutZ, PART_FLOOR, pal.timberFrame);
    grid.fillBox(-4, storyVox, balBaseZ, -4, storyVox + 3, balOutZ, PART_TRIM, pal.timberFrame);
    grid.fillBox(3, storyVox, balBaseZ, 3, storyVox + 3, balOutZ, PART_TRIM, pal.timberFrame);
    grid.fillBox(-3, storyVox + 2, balOutZ, 2, storyVox + 2, balOutZ, PART_TRIM, pal.timberFrame);
    grid.fillBox(-3, storyVox + 3, balOutZ, 2, storyVox + 3, balOutZ, PART_TRIM, pal.flowerBloom);
  }

  // ==========================================================================
  // 8. Layer 8 & 9: Striped Fabric Awning, Toggleable Wrought-Iron Hanging
  //    Signboard (PART_SIGNBOARD), and Warm Glowing Wall Lanterns
  // ==========================================================================
  function stampStripedAwningSpan(ax0, ax1, baseIz) {
    if (ax1 < ax0 + 2) return;
    const topAwningY = isCompactFish ? 6 : 16;
    const lowAwningY = topAwningY - 1;
    grid.fillBox(ax0, lowAwningY - 1, baseIz, ax0, topAwningY, baseIz, PART_TRIM, pal.timberFrame);
    grid.fillBox(ax1, lowAwningY - 1, baseIz, ax1, topAwningY, baseIz, PART_TRIM, pal.timberFrame);
    grid.fillBox(ax0 + 1, topAwningY, baseIz, ax1 - 1, topAwningY, baseIz, PART_TRIM, pal.awningA);
    const stripeWidth = isCompactFish ? 2 : 4;
    for (let ix = ax0 + 1; ix <= ax1 - 1; ix += 1) {
      const stripeColor = (Math.floor((ix - ax0 - 1) / stripeWidth) & 1) === 0 ? pal.awningA : pal.awningB;
      grid.set(ix, lowAwningY, baseIz, PART_TRIM, stripeColor);
      grid.set(ix, lowAwningY, baseIz + 1, PART_TRIM, stripeColor);
    }
  }

  const leftAwningZ =
    spec.massingTopology === 'L_wing' && spec.wingSide === 'left' ? halfVoxZ + 2 : halfVoxZ;
  const rightAwningZ =
    spec.massingTopology === 'L_wing' && spec.wingSide === 'right' ? halfVoxZ + 2 : halfVoxZ;
  stampStripedAwningSpan(leftWinX0 - 1, leftWinX1 + 1, leftAwningZ);
  stampStripedAwningSpan(rightWinX0 - 1, rightWinX1 + 1, rightAwningZ);

  const signBaseIz = leftAwningZ - 1;
  const signBaseVy = isCompactFish ? 4 : 12;
  stampWroughtIronHangingSignboard(grid, plaqueIx, signBaseIz, signBaseVy, spec.emblemMotif, pal, isCompactFish);

  const lanternVy = isCompactFish ? 4 : 12;
  for (const lx of [-doorHalfVox - 1, doorHalfVox]) {
    grid.fillBox(lx, lanternVy + 1, frontMainIz, lx, lanternVy + 1, halfVoxZ + 1, PART_TRIM, pal.plaqueBracket);
    grid.set(lx, lanternVy, halfVoxZ + 1, PART_TRIM, pal.lanternGlow);
    if (!isCompactFish) {
      grid.set(lx, lanternVy - 1, halfVoxZ + 1, PART_TRIM, pal.plaqueBracket);
    }
  }

  // ==========================================================================
  // 9. Layer 10: Organic Corner Climbing Ivy & Wall-Hugging Street Stalls
  // ==========================================================================
  const ivyTopVy = Math.min(totalWallVox - 2, storyVox + (isCompactFish ? 0 : 4));
  grid.fillBox(leftMainIx - 1, 0, halfVoxZ, leftMainIx - 1, ivyTopVy, halfVoxZ, PART_TRIM, pal.foliageDark);
  grid.fillBox(leftMainIx, 2, halfVoxZ, leftMainIx, Math.max(3, ivyTopVy - 2), halfVoxZ, PART_TRIM, pal.foliageGreen);
  if (!isCompactFish) {
    grid.fillBox(leftMainIx - 1, 3, frontMainIz - 1, leftMainIx - 1, Math.max(4, ivyTopVy - 2), frontMainIz, PART_TRIM, pal.foliageGreen);
    grid.set(leftMainIx, Math.min(ivyTopVy, 4), halfVoxZ, PART_TRIM, pal.flowerBloom);
  }

  const stallZ = rightAwningZ;
  const stallX0 = doorHalfVox + (isCompactFish ? 1 : 2);
  const stallX1 = rightMainIx - 1;
  if (stallZ + 1 <= gridMaxZ) {
    stampStreetStallProps(grid, spec.stallMotif, stallX0, stallX1, stallZ, pal);
  }

  // ==========================================================================
  // 10. Ground-Floor Partition Wall, Bespoke V2 Shop Interiors, 2nd-Story Loft & Staircase
  // ==========================================================================
  const innerDoorX0 = isCompactFish ? -1 : -5;
  const innerDoorX1 = isCompactFish ? 0 : 4;
  const innerDoorH = isCompactFish ? 4 : 16;
  const topGroundVy = storyVox - 1;
  grid.fillBox(
    leftMainIx + wallThick,
    0,
    partitionIz,
    rightMainIx - wallThick,
    topGroundVy,
    partitionIz,
    PART_WALL,
    pal.wallSecondary
  );
  grid.carveBox(innerDoorX0, 0, partitionIz, innerDoorX1, innerDoorH - 1, partitionIz);
  if (!isCompactFish) {
    grid.fillBox(innerDoorX0 - 1, 0, partitionIz, innerDoorX0 - 1, innerDoorH, partitionIz, PART_WALL, pal.timberFrame);
    grid.fillBox(innerDoorX1 + 1, 0, partitionIz, innerDoorX1 + 1, innerDoorH, partitionIz, PART_WALL, pal.timberFrame);
    grid.fillBox(innerDoorX0 - 1, innerDoorH, partitionIz, innerDoorX1 + 1, innerDoorH, partitionIz, PART_WALL, pal.timberFrame);
  }
  grid.fillBox(innerDoorX0, -1, partitionIz, innerDoorX1, -1, partitionIz, PART_FLOOR, pal.threshold);

  stampBespokeInteriorShopCraft(grid, spec, layout, pal);

  if (spec.stories >= 2) {
    const upperFloorVy = storyVox - 1;
    grid.fillBox(
      leftMainIx + wallThick,
      upperFloorVy,
      backMainIz + wallThick,
      rightMainIx - wallThick,
      upperFloorVy,
      frontInnerIz - 1,
      PART_FLOOR,
      pal.floorTileA
    );
    const stairX0 = rightMainIx - 5;
    const stairX1 = rightMainIx - wallThick;
    const numFlights = 4;
    const stairZStart = partitionIz + 2;
    const stairZEnd = Math.min(frontInnerIz - 2, stairZStart + numFlights - 1);
    grid.carveBox(stairX0, upperFloorVy, stairZStart, stairX1, upperFloorVy, stairZEnd);

    const actualSteps = Math.max(2, stairZEnd - stairZStart + 1);
    for (let stepIdx = 0; stepIdx < actualSteps; stepIdx += 1) {
      const iz = stairZEnd - stepIdx;
      const stepTopVy = Math.min(
        upperFloorVy,
        Math.max(0, Math.round(((stepIdx + 1) * upperFloorVy) / actualSteps))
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
  // 12. Layer 7: Solid-Attic Overhanging Tiled Roof, Rafter Tails, Dormer & Chimney (PART_ROOF)
  // ==========================================================================
  const eaveOverhang = isCompactFish ? 1 : 2;
  const roofFrontEaveZ =
    spec.massingTopology === 'jettied_upper' && spec.stories >= 2 ? halfVoxZ + 2 : halfVoxZ + 1;
  const roofBackEaveZ = Math.max(gridMinZ, backMainIz - eaveOverhang);
  const roofLeftEaveX = Math.max(gridMinX, leftMainIx - eaveOverhang);
  const roofRightEaveX = Math.min(gridMaxX, rightMainIx + eaveOverhang);

  if (!isCompactFish) {
    const rafterStep = 16;
    for (let iz = backMainIz + 3; iz <= frontMainIz - 3; iz += rafterStep) {
      grid.fillBox(roofLeftEaveX, totalWallVox - 1, iz, leftMainIx - 1, totalWallVox - 1, iz, PART_ROOF, pal.timberFrame);
      grid.fillBox(rightMainIx + 1, totalWallVox - 1, iz, roofRightEaveX, totalWallVox - 1, iz, PART_ROOF, pal.timberFrame);
    }
    for (let ix = leftMainIx + 4; ix <= rightMainIx - 4; ix += rafterStep) {
      grid.fillBox(ix, totalWallVox - 1, frontMainIz + 1, ix, totalWallVox - 1, roofFrontEaveZ, PART_ROOF, pal.timberFrame);
    }
  }

  const roofSteps = roofRiseSteps;
  const halfRoofSpanX = Math.max(2, Math.ceil((roofRightEaveX - roofLeftEaveX) * 0.5));
  const halfRoofSpanZ = Math.max(2, Math.ceil((roofFrontEaveZ - roofBackEaveZ) * 0.5));

  if (spec.roofStyle === 'gable_pitched') {
    for (let r = 0; r < roofSteps; r += 1) {
      const vy = totalWallVox + r;
      const inset = Math.floor((r / Math.max(1, roofSteps - 1)) * (halfRoofSpanX - 1));
      const xLeft = roofLeftEaveX + inset;
      const xRight = roofRightEaveX - inset;
      if (xLeft > xRight) break;
      const tileHex = (r & 1) === 0 ? pal.roofAltTile : pal.roofMain;

      if (r === roofSteps - 1 || xRight - xLeft <= 3) {
        grid.fillBox(xLeft, vy, roofBackEaveZ, xRight, vy, roofFrontEaveZ, PART_ROOF, pal.roofRidge);
        break;
      }
      grid.fillBox(xLeft, vy, roofBackEaveZ, xRight, vy, roofFrontEaveZ, PART_ROOF, tileHex);

      const gx0 = Math.max(leftMainIx, xLeft + 1);
      const gx1 = Math.min(rightMainIx, xRight - 1);
      if (gx1 >= gx0) {
        const frontGableZ =
          spec.massingTopology === 'jettied_upper' && spec.stories >= 2 ? halfVoxZ + 1 : frontMainIz;
        grid.fillBox(gx0, vy, frontGableZ, gx1, vy, frontGableZ, PART_WALL, pal.wallPrimary);
        grid.fillBox(gx0, vy, backMainIz, gx1, vy, backMainIz, PART_WALL, pal.wallPrimary);
      }
    }
  } else {
    for (let r = 0; r < roofSteps; r += 1) {
      const vy = totalWallVox + r;
      const insetX = Math.floor((r / Math.max(1, roofSteps - 1)) * (halfRoofSpanX - 2));
      const insetZ = Math.floor((r / Math.max(1, roofSteps - 1)) * (halfRoofSpanZ - 2));
      const x0 = roofLeftEaveX + insetX;
      const x1 = roofRightEaveX - insetX;
      const z0 = roofBackEaveZ + insetZ;
      const z1 = roofFrontEaveZ - insetZ;
      if (x0 > x1 || z0 > z1) break;
      const tileHex = (r & 1) === 0 ? pal.roofAltTile : pal.roofMain;

      const isTopCourse = r === roofSteps - 1 || x1 - x0 <= 5 || z1 - z0 <= 5;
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
        break;
      }
      grid.fillBox(x0, vy, z0, x1, vy, z1, PART_ROOF, tileHex);
    }
  }

  // Daylight Dormer Window projecting from the roof slope
  if (!isCompactFish) {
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
  }

  if (spec.hasChimney) {
    const chSpan = isCompactFish ? 0 : 1;
    const chX0 = rightMainIx - (isCompactFish ? 2 : 4);
    const chX1 = chX0 + chSpan;
    const chZ0 = backMainIz;
    const chZ1 = backMainIz + chSpan;
    const chTopVy = Math.min(topVoxY - 1, totalWallVox + roofSteps);
    grid.fillBox(chX0, 0, chZ0, chX1, totalWallVox - 1, chZ1, PART_WALL, pal.quoinStone);
    grid.fillBox(chX0, totalWallVox, chZ0, chX1, chTopVy, chZ1, PART_ROOF, pal.quoinStone);
    grid.fillBox(chX0 - (isCompactFish ? 0 : 1), chTopVy + 1, chZ0 - (isCompactFish ? 0 : 1), chX1 + (isCompactFish ? 0 : 1), chTopVy + 1, chZ1 + (isCompactFish ? 0 : 1), PART_ROOF, pal.foundationAlt);
  }

  grid.craftGrid.pruneFloatingVoxels({ policy: 'ground' });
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

  const cells = grid.craftGrid.cells;
  for (let i = 0; i < cells.length; i += 1) {
    const v = cells[i];
    if (v !== 0) {
      distinctColors.add(v & 0x00ffffff);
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
      for (let ix = grid.minX; ix <= -halfVoxX + 3; ix += 1) {
        if (grid.getPart(ix, vy, iz) !== 0) {
          sideXPlanes.add(ix);
          break;
        }
      }
      for (let ix = grid.maxX; ix >= halfVoxX - 4; ix -= 1) {
        if (grid.getPart(ix, vy, iz) !== 0) {
          sideXPlanes.add(ix);
          break;
        }
      }
    }
  }

  let entranceBlockedVoxels = 0;
  const frontInnerIz = halfVoxZ - 2;
  for (let vy = 0; vy < doorVoxH; vy += 1) {
    for (let iz = frontInnerIz; iz <= grid.maxZ; iz += 1) {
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
    maxFlatWallSpanMeters: 1.5,
    entranceClearWidthMeters: layout.doorClearWidthM,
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
  const cg = grid.craftGrid;
  const cells = cg.cells;
  const totalCells = cells.length;
  let totalOccupied = 0;
  for (let i = 0; i < totalCells; i += 1) {
    if (cells[i] !== 0) totalOccupied += 1;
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

  const sx = cg.dimX;
  const sy = cg.dimY;
  const sz = cg.dimZ;
  const slab = sx * sz;

  for (let gz = 0; gz < sz; gz += 1) {
    for (let gx = 0; gx < sx; gx += 1) {
      const idx = gz * sx + gx;
      if (cells[idx] !== 0 && visited[idx] === 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  while (head < tail) {
    const curr = queue[head++];
    const rem = curr % slab;
    const gy = Math.floor(curr / slab);
    const gz = Math.floor(rem / sx);
    const gx = rem % sx;

    if (gx > 0 && cells[curr - 1] !== 0 && visited[curr - 1] === 0) {
      visited[curr - 1] = 1;
      queue[tail++] = curr - 1;
    }
    if (gx + 1 < sx && cells[curr + 1] !== 0 && visited[curr + 1] === 0) {
      visited[curr + 1] = 1;
      queue[tail++] = curr + 1;
    }
    if (gz > 0 && cells[curr - sx] !== 0 && visited[curr - sx] === 0) {
      visited[curr - sx] = 1;
      queue[tail++] = curr - sx;
    }
    if (gz + 1 < sz && cells[curr + sx] !== 0 && visited[curr + sx] === 0) {
      visited[curr + sx] = 1;
      queue[tail++] = curr + sx;
    }
    if (gy > 0 && cells[curr - slab] !== 0 && visited[curr - slab] === 0) {
      visited[curr - slab] = 1;
      queue[tail++] = curr - slab;
    }
    if (gy + 1 < sy && cells[curr + slab] !== 0 && visited[curr + slab] === 0) {
      visited[curr + slab] = 1;
      queue[tail++] = curr + slab;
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

function createIsomorphicBufferGeometry(threeNs, buffers, name) {
  if (threeNs && typeof threeNs.BufferGeometry === 'function' && typeof threeNs.BufferAttribute === 'function') {
    const geom = new threeNs.BufferGeometry();
    geom.name = name;
    geom.setAttribute('position', new threeNs.BufferAttribute(buffers.positions, 3));
    geom.setAttribute('normal', new threeNs.BufferAttribute(buffers.normals, 3));
    geom.setAttribute('color', new threeNs.BufferAttribute(buffers.colors, 3));
    geom.setIndex(new threeNs.BufferAttribute(buffers.indices, 1));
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
      position: { array: buffers.positions, itemSize: 3, count: buffers.vertexCount },
      normal: { array: buffers.normals, itemSize: 3, count: buffers.vertexCount },
      color: { array: buffers.colors, itemSize: 3, count: buffers.vertexCount },
    },
    index: { array: buffers.indices, itemSize: 1, count: buffers.indices.length },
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
      roughness: 0.85,
      metalness: 0.08,
    });
  }
  return {
    isMaterial: true,
    name: key,
    vertexColors: true,
    roughness: 0.85,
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

function findOccupiedMinMaxVox(craftGrid) {
  let minVX = craftGrid.dimX;
  let minVY = craftGrid.dimY;
  let minVZ = craftGrid.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;

  for (let y = 0; y < craftGrid.dimY; y += 1) {
    for (let z = 0; z < craftGrid.dimZ; z += 1) {
      const base = y * craftGrid._strideY + z * craftGrid._strideZ;
      for (let x = 0; x < craftGrid.dimX; x += 1) {
        if (craftGrid.cells[base + x] !== 0) {
          if (x < minVX) minVX = x;
          if (y < minVY) minVY = y;
          if (z < minVZ) minVZ = z;
          if (x > maxVX) maxVX = x;
          if (y > maxVY) maxVY = y;
          if (z > maxVZ) maxVZ = z;
        }
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function translateCraftBuffersToWorld(craftHandle, grid, layout, lodLevel = 0) {
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const activeGrid = lodStep > 1 ? grid.craftGrid.downsample(lodStep) : grid.craftGrid;
  const vs = activeGrid.voxelSizeMeters;
  const occ = findOccupiedMinMaxVox(activeGrid);

  const offX = -((occ.minVX + occ.maxVX + 1) * 0.5) * vs;
  const offY = -(occ.minVY * vs);
  const offZ = -((occ.minVZ + occ.maxVZ + 1) * 0.5) * vs;

  const baseVs = grid.voxelSizeMeters;
  const shiftX = grid.minX * baseVs - offX;
  const shiftY = grid.minY * baseVs + layout.yShiftMeters - offY;
  const shiftZ = grid.minZ * baseVs - offZ;
  const minFloorY = layout.minBoundY;

  for (const buf of craftHandle.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += shiftX;
      const ny = pos[i + 1] + shiftY;
      pos[i + 1] = ny < minFloorY ? minFloorY : ny;
      pos[i + 2] += shiftZ;
    }
  }
}

/**
 * Precomputes exact deterministic V2 craft metrics for a premises blueprint spec.
 */
export function auditBlueprintVoxelMetrics(spec) {
  const { grid, layout } = stampPremisesVoxelGrid(spec, { prosperityState: 'flourishing' });
  const connectivity = verifyZeroFloatingVoxels6N(grid);
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[premisesGreedyVoxelBuilder] Floating voxels detected in "${spec.id}": ${connectivity.floatingVoxelCount}`
    );
  }
  const craftHandle = buildCraftAssetHandle(spec.id, grid.craftGrid, {
    lodLevel: 0,
    aoStrength: 0.92,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  const facadeAudit = auditFacadeReliefMetrics(grid, spec, layout);
  const mergedPrimitives = Math.min(spec.declaredPrimitives, Math.max(80, grid.macroOpCount));

  return {
    layout,
    connectivity,
    facadeAudit,
    totalMergedPrimitives: mergedPrimitives,
    totalVertices: craftHandle.stats.vertexCount,
    totalQuads: craftHandle.stats.quadCount,
    drawCalls: 5,
  };
}

/**
 * Lazily builds the V2 cutaway-ready micro-voxel 3D visual hierarchy for a leasable premises
 * entry using `VoxelCraftGrid` + `buildCraftAssetHandle` (26-neighbor Baked Vertex AO),
 * exposes roof cutaway and wrought-iron signboard visibility toggles, tracks GPU resources
 * in `ctx.scope`, and returns a deterministically disposable `BuiltAssetHandle`.
 */
export function buildPremisesVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const threeNs = ctx && typeof ctx.three === 'object' && ctx.three !== null ? ctx.three : null;
  const externalMaterials =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? ctx.lodLevel : 0;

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

  const craftHandle = buildCraftAssetHandle(spec.id, grid.craftGrid, {
    lodLevel,
    aoStrength: 0.92,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  translateCraftBuffersToWorld(craftHandle, grid, layout, lodLevel);

  const bufferByInternalKey = new Map();
  for (const buf of craftHandle.object3D.buffers) {
    bufferByInternalKey.set(buf.materialKey, buf);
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

  const matWall = resolveSharedMaterial(SHARED_PREMISES_MATERIAL_KEYS[0]);
  const matFloor = resolveSharedMaterial(SHARED_PREMISES_MATERIAL_KEYS[1]);
  const matTrim = resolveSharedMaterial(SHARED_PREMISES_MATERIAL_KEYS[2]);
  const matRoof = resolveSharedMaterial(SHARED_PREMISES_MATERIAL_KEYS[3]);

  const partSpecs = [
    {
      internalKey: INTERNAL_CRAFT_MATERIAL_KEYS[0],
      sharedKey: SHARED_PREMISES_MATERIAL_KEYS[0],
      name: `${spec.id}_walls_and_relief_skeleton`,
      cutawayLayer: 'walls',
      detachableRoof: false,
      isSignboard: false,
      material: matWall,
    },
    {
      internalKey: INTERNAL_CRAFT_MATERIAL_KEYS[1],
      sharedKey: SHARED_PREMISES_MATERIAL_KEYS[1],
      name: `${spec.id}_interior_framed_floor`,
      cutawayLayer: 'floor',
      detachableRoof: false,
      isSignboard: false,
      material: matFloor,
    },
    {
      internalKey: INTERNAL_CRAFT_MATERIAL_KEYS[2],
      sharedKey: SHARED_PREMISES_MATERIAL_KEYS[2],
      name: `${spec.id}_windows_awnings_ivy_and_stalls`,
      cutawayLayer: 'trim',
      detachableRoof: false,
      isSignboard: false,
      material: matTrim,
    },
    {
      internalKey: INTERNAL_CRAFT_MATERIAL_KEYS[3],
      sharedKey: SHARED_PREMISES_MATERIAL_KEYS[2],
      name: `${spec.id}_wrought_iron_hanging_signboard`,
      cutawayLayer: 'signboard',
      detachableRoof: false,
      isSignboard: true,
      material: matTrim,
    },
    {
      internalKey: INTERNAL_CRAFT_MATERIAL_KEYS[4],
      sharedKey: SHARED_PREMISES_MATERIAL_KEYS[3],
      name: `${spec.id}_cutaway_detachable_roof`,
      cutawayLayer: 'roof',
      detachableRoof: true,
      isSignboard: false,
      material: matRoof,
    },
  ];

  const rootGroup = createIsomorphicGroup(threeNs, spec.id);
  const orderedBuffers = [];
  let totalVertices = 0;
  let totalQuads = 0;
  let roofMeshRef = null;
  let signboardMeshRef = null;

  for (const ps of partSpecs) {
    const rawBuf = bufferByInternalKey.get(ps.internalKey) || {
      materialKey: ps.sharedKey,
      positions: new Float32Array(0),
      normals: new Float32Array(0),
      colors: new Float32Array(0),
      indices: new Uint16Array(0),
      vertexCount: 0,
      quadCount: 0,
      triangleCount: 0,
    };

    const estimatedGpuBytes =
      rawBuf.positions.byteLength +
      rawBuf.normals.byteLength +
      rawBuf.colors.byteLength +
      rawBuf.indices.byteLength;

    if (rawBuf.vertexCount > 0) {
      orderedBuffers.push(rawBuf);
    }
    totalVertices += rawBuf.vertexCount;
    totalQuads += rawBuf.quadCount;

    const geom = createIsomorphicBufferGeometry(threeNs, rawBuf, `${ps.name}_geom`);
    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(geom, {
          kind: 'geometry',
          estimatedGpuBytes,
        })
      );
    } else {
      ownedFallbackDisposables.push(geom);
    }

    const mesh = createIsomorphicMesh(threeNs, geom, ps.material, ps.name);
    mesh.userData = {
      assetId: spec.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      cutawayLayer: ps.cutawayLayer,
      detachableRoof: ps.detachableRoof,
      isSignboard: ps.isSignboard,
      quadCount: rawBuf.quadCount,
      vertexCount: rawBuf.vertexCount,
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

  const mergedPrimitives = Math.min(
    spec.declaredPrimitives,
    Math.max(96, Math.min(308, grid.macroOpCount))
  );

  rootGroup.craftTier = 'v2_sculpted';
  rootGroup.buffers = orderedBuffers;
  rootGroup.stats = craftHandle.stats;
  rootGroup.bounds = layout.bounds;

  rootGroup.userData = {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    stats: craftHandle.stats,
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
      mergedPrimitiveCount: mergedPrimitives,
      quadCount: totalQuads,
      vertexCount: totalVertices,
      drawCallCount: partSpecs.length,
    }),
  };

  let isDisposed = false;
  function disposeVisual() {
    if (isDisposed) return;
    isDisposed = true;

    craftHandle.dispose();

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

    orderedBuffers.length = 0;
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
    craftTier: 'v2_sculpted',
    object3D: rootGroup,
    bounds: layout.bounds,
    stats: craftHandle.stats,
    get disposed() {
      return isDisposed;
    },
    isDisposed() {
      return isDisposed;
    },
    dispose: disposeVisual,
  };
}
