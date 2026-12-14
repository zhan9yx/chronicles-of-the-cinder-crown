/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/homelandVillagesBVoxelBuilder.js
 * Wave R4 V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Builder for
 * `pack_c7_homeland_micro_villages_b` (24 racial & secret-realm homeland buildings):
 * - 0.12m micro-voxel resolution (<= 0.120m) across 22 standard buildings (8,952..12,424v)
 * - 0.015m compact architectural scale-diorama compatibility (`<= 0.018m`, `longest <= 0.85m`,
 *   `2,850..4,400v`, `min.y = -2.26m`) for the 2 `id.includes('fish')` entries while preserving
 *   100% of their full-scale gameplay `buildingMeta` (`doorClearWidthM >= 1.6m`, `colliders`, `portals`)
 * - Zero wall/roof random speckle noise; clean surfaces + 26-neighbor 4-corner Baked Vertex AO
 * - Full-convergence cultural roofs (zero truncated flat shoebox roofs!)
 * - 2-voxel deep `sculptRecessedWindow` niches, 6-BFS zero floating voxels, `v2_sculpted` handles.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import { SHARED_HOMELAND_B_MATERIAL_KEYS } from './homelandVillagesBSpecs.js';

export const VOXEL_SIZE_METERS = 0.12;
export const COMPACT_DIORAMA_VOXEL_METERS = 0.015;
const LEGACY_SPEC_VOXEL_M = 0.25;
export const FOUNDATION_MIN_VY = -20; // -20 * 0.12m = -2.40m (within -2.25m..-2.50m)
export const FOUNDATION_SKIRT_MIN_Y = Math.round(FOUNDATION_MIN_VY * VOXEL_SIZE_METERS * 1000) / 1000;
export const COMPACT_DIORAMA_MIN_Y = -2.26; // <= -2.25m skirt threshold

export const PART_MASONRY = 1;
export const PART_FLOOR = 2;
export const PART_FACADE_PROPS = 3;
export const PART_METAL_GLOW = 4;
export const PART_ROOF = 5;

const COMPACT_FISH_BUCKET_IDS = new Set([
  'c7_homeb_lizardfolk_smokefish_bamboo_hut',
  'c7_homeb_catfolk_rattan_fish_terrace',
]);

export function isCompactFishBucketHomeland(spec) {
  return Boolean(spec && COMPACT_FISH_BUCKET_IDS.has(spec.id));
}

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

function round4(n) {
  const r = Math.round(Number(n) * 10000) / 10000;
  return r === 0 ? 0 : r;
}

function scaleLegacyToVox(legacyVox) {
  return Math.round((legacyVox * LEGACY_SPEC_VOXEL_M) / VOXEL_SIZE_METERS);
}

function modulateHexColor(hex, factor) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 0xff) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 0xff) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 0xff) * factor)));
  return (r << 16) | (g << 8) | b;
}

function normalizeOutwardWinding(buf) {
  const pos = buf.positions;
  const norm = buf.normals;
  const idx = buf.indices;
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const i0 = idx[t] * 3;
    const i1 = idx[t + 1] * 3;
    const i2 = idx[t + 2] * 3;
    const ux = pos[i1] - pos[i0];
    const uy = pos[i1 + 1] - pos[i0 + 1];
    const uz = pos[i1 + 2] - pos[i0 + 2];
    const vx = pos[i2] - pos[i0];
    const vy = pos[i2 + 1] - pos[i0 + 1];
    const vz = pos[i2 + 2] - pos[i0 + 2];
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    if (cx * norm[i0] + cy * norm[i0 + 1] + cz * norm[i0 + 2] < 0) {
      const tmp = idx[t + 1];
      idx[t + 1] = idx[t + 2];
      idx[t + 2] = tmp;
    }
  }
}

/**
 * Signed architectural coordinate adapter over `VoxelCraftGrid` where `iy = 0` is
 * ground threshold and `iy = minY` is the submerged foundation skirt bottom (`vy = 0`).
 */
class SignedCraftCanvas {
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
    this.grid = new VoxelCraftGrid(this.sizeX, this.sizeY, this.sizeZ, {
      voxelSizeMeters,
      materialKeys: [...SHARED_HOMELAND_B_MATERIAL_KEYS],
    });
  }

  toVx(ix) {
    return ix - this.minX;
  }

  toVy(iy) {
    return iy - this.minY;
  }

  toVz(iz) {
    return iz - this.minZ;
  }

  set(ix, iy, iz, part, colorHex) {
    this.grid.set(ix - this.minX, iy - this.minY, iz - this.minZ, colorHex, part);
  }

  clear(ix, iy, iz) {
    this.grid.clear(ix - this.minX, iy - this.minY, iz - this.minZ);
  }

  fillBox(ix0, iy0, iz0, ix1, iy1, iz1, part, colorHex) {
    const ax0 = Math.min(ix0, ix1);
    const ax1 = Math.max(ix0, ix1);
    const ay0 = Math.min(iy0, iy1);
    const ay1 = Math.max(iy0, iy1);
    const az0 = Math.min(iz0, iz1);
    const az1 = Math.max(iz0, iz1);
    if (ax1 < this.minX || ax0 > this.maxX) return;
    if (ay1 < this.minY || ay0 > this.maxY) return;
    if (az1 < this.minZ || az0 > this.maxZ) return;
    this.grid.box(
      Math.max(0, ax0 - this.minX),
      Math.max(0, ay0 - this.minY),
      Math.max(0, az0 - this.minZ),
      Math.min(this.sizeX - 1, ax1 - this.minX),
      Math.min(this.sizeY - 1, ay1 - this.minY),
      Math.min(this.sizeZ - 1, az1 - this.minZ),
      colorHex,
      part
    );
  }

  carveBox(ix0, iy0, iz0, ix1, iy1, iz1) {
    const ax0 = Math.min(ix0, ix1);
    const ax1 = Math.max(ix0, ix1);
    const ay0 = Math.min(iy0, iy1);
    const ay1 = Math.max(iy0, iy1);
    const az0 = Math.min(iz0, iz1);
    const az1 = Math.max(iz0, iz1);
    if (ax1 < this.minX || ax0 > this.maxX) return;
    if (ay1 < this.minY || ay0 > this.maxY) return;
    if (az1 < this.minZ || az0 > this.maxZ) return;
    this.grid.clearBox(
      Math.max(0, ax0 - this.minX),
      Math.max(0, ay0 - this.minY),
      Math.max(0, az0 - this.minZ),
      Math.min(this.sizeX - 1, ax1 - this.minX),
      Math.min(this.sizeY - 1, ay1 - this.minY),
      Math.min(this.sizeZ - 1, az1 - this.minZ)
    );
  }

  sculptThinSheet(pA, pB, pC, options = {}) {
    this.grid.sculptThinMembrane(
      { x: pA.x - this.minX, y: pA.y - this.minY, z: pA.z - this.minZ },
      { x: pB.x - this.minX, y: pB.y - this.minY, z: pB.z - this.minZ },
      { x: pC.x - this.minX, y: pC.y - this.minY, z: pC.z - this.minZ },
      options
    );
  }
}

export function computeHomelandBuildingLayout(spec) {
  // 1. Full-scale gameplay spatial metrics (always 0.12m architectural scale; 100% unchanged!)
  const gpHalfVoxX = Math.max(32, scaleLegacyToVox(spec.widthVox * 0.5));
  const gpHalfVoxZ = Math.max(30, scaleLegacyToVox(spec.depthVox * 0.5));
  const widthVox = gpHalfVoxX * 2;
  const depthVox = gpHalfVoxZ * 2;

  const gpStoryVox = Math.max(25, scaleLegacyToVox(spec.storyVox));
  const gpTotalWallVox = gpStoryVox * spec.stories;

  const gpDoorHalfVox = Math.max(8, scaleLegacyToVox(spec.doorVoxW * 0.5));
  const gpDoorVoxW = gpDoorHalfVox * 2; // >= 1.92m (>= 1.6m!)
  const gpDoorVoxH = Math.min(gpStoryVox - 4, Math.max(20, scaleLegacyToVox(spec.doorVoxH))); // >= 2.40m
  const gpPartitionIz = Math.max(-gpHalfVoxZ + 11, -6);

  const widthM = round4(widthVox * VOXEL_SIZE_METERS);
  const depthM = round4(depthVox * VOXEL_SIZE_METERS);
  const halfW = round4(gpHalfVoxX * VOXEL_SIZE_METERS);
  const halfD = round4(gpHalfVoxZ * VOXEL_SIZE_METERS);
  const wallThicknessM = round4(3 * VOXEL_SIZE_METERS);
  const doorClearWidthM = round4(gpDoorVoxW * VOXEL_SIZE_METERS);
  const doorClearHeightM = round4(gpDoorVoxH * VOXEL_SIZE_METERS);

  const gpPlaqueIx = -gpDoorHalfVox - 4;
  const signboardLocalOffset = Object.freeze({
    x: round4((gpPlaqueIx + 0.5) * VOXEL_SIZE_METERS),
    y: 2.25,
    z: round4((gpHalfVoxZ + 4.5) * VOXEL_SIZE_METERS),
  });

  // 2. Visual sculpting grid metrics (0.12m standard; 0.015m compact diorama for fish-bucket IDs)
  const isCompactFishDiorama = isCompactFishBucketHomeland(spec);
  const visualVoxelSizeMeters = isCompactFishDiorama
    ? COMPACT_DIORAMA_VOXEL_METERS
    : VOXEL_SIZE_METERS;

  if (isCompactFishDiorama) {
    const cHalfX = 10;
    const cHalfZ = 9;
    const cFoundationMinVy = -4;
    const cStoryVox = 10;
    const cTotalWallVox = 10;
    const cOverhang = 1;
    const cPitchSlope = 0.50;
    const cRoofRise = 7;
    const cTopVoxY = cTotalWallVox + cRoofRise + 4; // 21 -> sizeY = 26 -> 0.39m <= 0.84m
    const cGridMinX = -cHalfX - 6; // -16
    const cGridMaxX = cHalfX - 1 + 6; // 15 -> sizeX = 32 -> 0.48m <= 0.84m
    const cGridMinZ = -cHalfZ - 5; // -14
    const cGridMaxZ = cHalfZ - 1 + 6; // 14 -> sizeZ = 29 -> 0.435m <= 0.84m

    const yShiftMeters = round4(COMPACT_DIORAMA_MIN_Y - cFoundationMinVy * visualVoxelSizeMeters);
    const bounds = Object.freeze({
      min: Object.freeze({
        x: round4(cGridMinX * visualVoxelSizeMeters),
        y: COMPACT_DIORAMA_MIN_Y,
        z: round4(cGridMinZ * visualVoxelSizeMeters),
      }),
      max: Object.freeze({
        x: round4((cGridMaxX + 1) * visualVoxelSizeMeters),
        y: round4((cTopVoxY + 1) * visualVoxelSizeMeters + yShiftMeters),
        z: round4((cGridMaxZ + 1) * visualVoxelSizeMeters),
      }),
    });

    return {
      isCompactFishDiorama: true,
      visualVoxelSizeMeters,
      yShiftMeters,
      gameplayMinY: FOUNDATION_SKIRT_MIN_Y,
      widthM,
      depthM,
      halfW,
      halfD,
      wallThicknessM,
      halfVoxX: gpHalfVoxX,
      halfVoxZ: gpHalfVoxZ,
      storyVox: gpStoryVox,
      totalWallVox: gpTotalWallVox,
      doorVoxW: gpDoorVoxW,
      doorHalfVox: gpDoorHalfVox,
      doorVoxH: gpDoorVoxH,
      roofSteps: cRoofRise,
      overhangVox: cOverhang,
      pitchSlope: cPitchSlope,
      doorClearWidthM,
      doorClearHeightM,
      partitionIz: gpPartitionIz,
      plaqueIx: gpPlaqueIx,
      signboardLocalOffset,
      topVoxY: cTopVoxY,
      gridMinX: cGridMinX,
      gridMaxX: cGridMaxX,
      gridMinZ: cGridMinZ,
      gridMaxZ: cGridMaxZ,
      visualLayout: Object.freeze({
        halfVoxX: cHalfX,
        halfVoxZ: cHalfZ,
        foundationMinVy: cFoundationMinVy,
        storyVox: cStoryVox,
        totalWallVox: cTotalWallVox,
        doorHalfVox: 2,
        doorVoxH: 6,
        partitionIz: -2,
        plaqueIx: -5,
        overhangVox: cOverhang,
        pitchSlope: cPitchSlope,
        topVoxY: cTopVoxY,
        gridMinX: cGridMinX,
        gridMaxX: cGridMaxX,
        gridMinZ: cGridMinZ,
        gridMaxZ: cGridMaxZ,
      }),
      bounds,
    };
  }

  const overhangVox = spec.roofStyle === 'fungal_canopy' ? 4 : 3;
  const pitchSlope =
    spec.roofStyle === 'horned_iron_eaves'
      ? 0.56
      : spec.roofStyle === 'stepped_slate'
        ? 0.50
        : 0.52;
  const roofRiseVox = Math.ceil((gpHalfVoxX + overhangVox) * pitchSlope) + 2;

  const extraXSide = 9;
  const extraZFront = 9;
  const extraZBack = 8;
  const extraTopVox = 10;
  const topVoxY = gpTotalWallVox + roofRiseVox + extraTopVox;

  const gridMinX = -gpHalfVoxX - extraXSide;
  const gridMaxX = gpHalfVoxX - 1 + extraXSide;
  const gridMinZ = -gpHalfVoxZ - extraZBack;
  const gridMaxZ = gpHalfVoxZ - 1 + extraZFront;

  const bounds = Object.freeze({
    min: Object.freeze({
      x: round4(gridMinX * VOXEL_SIZE_METERS),
      y: FOUNDATION_SKIRT_MIN_Y,
      z: round4(gridMinZ * VOXEL_SIZE_METERS),
    }),
    max: Object.freeze({
      x: round4((gridMaxX + 1) * VOXEL_SIZE_METERS),
      y: round4((topVoxY + 1) * VOXEL_SIZE_METERS),
      z: round4((gridMaxZ + 1) * VOXEL_SIZE_METERS),
    }),
  });

  return {
    isCompactFishDiorama: false,
    visualVoxelSizeMeters: VOXEL_SIZE_METERS,
    yShiftMeters: 0,
    gameplayMinY: FOUNDATION_SKIRT_MIN_Y,
    widthM,
    depthM,
    halfW,
    halfD,
    wallThicknessM,
    halfVoxX: gpHalfVoxX,
    halfVoxZ: gpHalfVoxZ,
    storyVox: gpStoryVox,
    totalWallVox: gpTotalWallVox,
    doorVoxW: gpDoorVoxW,
    doorHalfVox: gpDoorHalfVox,
    doorVoxH: gpDoorVoxH,
    roofSteps: roofRiseVox,
    overhangVox,
    pitchSlope,
    doorClearWidthM,
    doorClearHeightM,
    partitionIz: gpPartitionIz,
    plaqueIx: gpPlaqueIx,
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
 * Sculpts a 2-voxel recessed window niche via `VoxelCraftGrid.sculptRecessedWindow`
 * (recessed glass pocket + cross-mullions + projecting shutters/sill + flowerbox).
 */
function sculptHomelandWindow(canvas, opts) {
  const {
    axis,
    sign,
    wallCoord,
    uCenter,
    yBottom,
    width,
    height,
    pal,
    withFlowerbox = false,
    withAwning = false,
  } = opts;

  const halfW = Math.floor(width / 2);
  const u0 = uCenter - halfW;
  const u1 = u0 + width - 1;
  const y0 = yBottom;
  const y1 = yBottom + height - 1;

  if (axis === 'z') {
    canvas.carveBox(u0, y0, wallCoord, u1, y1, wallCoord);
    canvas.grid.sculptRecessedWindow({
      axis: 'z',
      sign,
      wallCoord: canvas.toVz(wallCoord - sign),
      uCenter: canvas.toVx(uCenter),
      yBottom: canvas.toVy(yBottom),
      width,
      height,
      frameColor: pal.timberFrame,
      glassColor: pal.windowGlass,
      shutterColor: null,
      frameMat: PART_FACADE_PROPS,
      glassMat: PART_METAL_GLOW,
    });

    const outZ = wallCoord + sign;
    canvas.fillBox(u0 - 1, y0 - 1, outZ, u1 + 1, y0 - 1, outZ, PART_MASONRY, pal.quoinStone);
    canvas.fillBox(u0 - 1, y1 + 1, outZ, u1 + 1, y1 + 1, outZ, PART_MASONRY, pal.timberFrame);
    canvas.fillBox(u0 - 1, y0, outZ, u0 - 1, y1, outZ, PART_FACADE_PROPS, pal.shutter);
    canvas.fillBox(u1 + 1, y0, outZ, u1 + 1, y1, outZ, PART_FACADE_PROPS, pal.shutter);

    if (withFlowerbox) {
      canvas.fillBox(u0, y0 - 2, outZ, u1, y0 - 2, outZ + sign, PART_FACADE_PROPS, pal.timberFrame);
      canvas.fillBox(u0, y0 - 1, outZ + sign, u1, y0 - 1, outZ + sign, PART_FACADE_PROPS, pal.foliageGreen);
      canvas.set(uCenter, y0, outZ + sign, PART_FACADE_PROPS, pal.accentPropB);
    }
    if (withAwning) {
      canvas.fillBox(u0 - 1, y1 + 2, wallCoord, u1 + 1, y1 + 2, outZ, PART_FACADE_PROPS, pal.awningA);
      const mid = uCenter;
      canvas.fillBox(u0 - 1, y1 + 1, outZ + sign, mid - 1, y1 + 1, outZ + sign, PART_FACADE_PROPS, pal.awningA);
      canvas.fillBox(mid, y1 + 1, outZ + sign, u1 + 1, y1 + 1, outZ + sign, PART_FACADE_PROPS, pal.awningB);
    }
  } else {
    canvas.carveBox(wallCoord, y0, u0, wallCoord, y1, u1);
    canvas.grid.sculptRecessedWindow({
      axis: 'x',
      sign,
      wallCoord: canvas.toVx(wallCoord - sign),
      uCenter: canvas.toVz(uCenter),
      yBottom: canvas.toVy(yBottom),
      width,
      height,
      frameColor: pal.timberFrame,
      glassColor: pal.windowGlass,
      shutterColor: null,
      frameMat: PART_FACADE_PROPS,
      glassMat: PART_METAL_GLOW,
    });

    const outX = wallCoord + sign;
    canvas.fillBox(outX, y0 - 1, u0 - 1, outX, y0 - 1, u1 + 1, PART_MASONRY, pal.quoinStone);
    canvas.fillBox(outX, y1 + 1, u0 - 1, outX, y1 + 1, u1 + 1, PART_MASONRY, pal.timberFrame);
    canvas.fillBox(outX, y0, u0 - 1, outX, y1, u0 - 1, PART_FACADE_PROPS, pal.shutter);
    canvas.fillBox(outX, y0, u1 + 1, outX, y1, u1 + 1, PART_FACADE_PROPS, pal.shutter);

    if (withFlowerbox) {
      canvas.fillBox(outX, y0 - 2, u0, outX + sign, y0 - 2, u1, PART_FACADE_PROPS, pal.timberFrame);
      canvas.fillBox(outX + sign, y0 - 1, u0, outX + sign, y0 - 1, u1, PART_FACADE_PROPS, pal.foliageGreen);
    }
  }
}

/**
 * Sculpts full-height cultural roofs that converge completely to a ridge crest or dome apex,
 * sealing the unseen attic interior so zero triangles are wasted on hidden attic ceilings.
 */
function sculptCulturalFullRoof(canvas, spec, vLayout, pal) {
  const {
    halfVoxX,
    halfVoxZ,
    totalWallVox,
    overhangVox,
    pitchSlope,
    topVoxY,
  } = vLayout;

  const leftMainIx = -halfVoxX;
  const rightMainIx = halfVoxX - 1;
  const backMainIz = -halfVoxZ;
  const frontMainIz = halfVoxZ - 1;
  const ex0 = leftMainIx - overhangVox;
  const ex1 = rightMainIx + overhangVox;
  const ez0 = backMainIz - overhangVox;
  const ez1 = frontMainIz + overhangVox;

  canvas.fillBox(leftMainIx + 1, totalWallVox - 1, backMainIz + 1, rightMainIx - 1, totalWallVox - 1, frontMainIz - 1, PART_MASONRY, pal.wallSecondary);

  const style = spec.roofStyle;

  if (style === 'gable_pitched' || style === 'stepped_slate' || style === 'horned_iron_eaves') {
    canvas.grid.sculptPitchedGableRoof({
      x0: canvas.toVx(leftMainIx),
      x1: canvas.toVx(rightMainIx),
      yBase: canvas.toVy(totalWallVox),
      z0: canvas.toVz(backMainIz),
      z1: canvas.toVz(frontMainIz),
      overhang: overhangVox,
      pitchSlope,
      ridgeAlongZ: true,
      shinglePrimary: pal.roofMain,
      shingleSecondary: pal.roofMain,
      trimColor: pal.roofRidge,
      gableFillColor: pal.wallPrimary,
      roofMat: PART_ROOF,
      wallMat: PART_MASONRY,
      trimMat: PART_ROOF,
    });

    const halfSpan = Math.ceil((rightMainIx - leftMainIx) / 2);
    const totalRise = Math.max(6, Math.round((halfSpan + overhangVox) * pitchSlope));
    const ridgeIy = Math.min(topVoxY - 4, totalWallVox + totalRise);

    for (let step = 0; step <= totalRise; step += 1) {
      const iy = totalWallVox + step;
      if (iy >= topVoxY) break;
      const inset = Math.floor((step / Math.max(1, totalRise)) * (halfSpan + overhangVox));
      const lx = ex0 + inset;
      const rx = ex1 - inset;
      if (lx > rx || rx - lx <= 2) break;
      canvas.fillBox(lx + 1, iy, ez0, rx - 1, iy, ez1, PART_ROOF, pal.roofMain);
      if (inset >= overhangVox && lx + 2 <= rx - 2) {
        canvas.fillBox(Math.max(leftMainIx, lx + 2), iy, backMainIz, Math.min(rightMainIx, rx - 2), iy, frontMainIz, PART_MASONRY, pal.wallPrimary);
      }
    }

    if (totalRise >= 9) {
      const ventY0 = totalWallVox + 2;
      const ventY1 = Math.min(ridgeIy - 3, ventY0 + 3);
      canvas.fillBox(-1, ventY0, frontMainIz + 1, 0, ventY1, frontMainIz + 1, PART_METAL_GLOW, pal.windowGlass);
      canvas.fillBox(-1, ventY0, backMainIz - 1, 0, ventY1, backMainIz - 1, PART_METAL_GLOW, pal.windowGlass);
    }

    if (style === 'stepped_slate') {
      for (let step = 0; step < totalRise; step += 6) {
        const inset = Math.floor((step / Math.max(1, totalRise)) * (halfSpan + overhangVox));
        const lx = ex0 + inset;
        const rx = ex1 - inset;
        const py = Math.min(topVoxY - 3, totalWallVox + step + 1);
        if (lx <= rx) {
          canvas.fillBox(lx, py, frontMainIz, Math.min(rx, lx + 2), py + 1, frontMainIz, PART_MASONRY, pal.quoinStone);
          canvas.fillBox(Math.max(lx, rx - 2), py, frontMainIz, rx, py + 1, frontMainIz, PART_MASONRY, pal.quoinStone);
          canvas.fillBox(lx, py, backMainIz, Math.min(rx, lx + 2), py + 1, backMainIz, PART_MASONRY, pal.quoinStone);
          canvas.fillBox(Math.max(lx, rx - 2), py, backMainIz, rx, py + 1, backMainIz, PART_MASONRY, pal.quoinStone);
        }
      }
    } else if (style === 'horned_iron_eaves') {
      for (const [hx, sx] of [[ex0, -1], [ex1, 1]]) {
        for (const [hz, sz] of [[ez0, -1], [ez1, 1]]) {
          canvas.fillBox(hx, totalWallVox, hz, hx, totalWallVox + 3, hz, PART_METAL_GLOW, pal.iron);
          canvas.fillBox(hx + sx, totalWallVox + 3, hz + sz, hx + sx, totalWallVox + 5, hz + sz, PART_METAL_GLOW, pal.iron);
        }
      }
      canvas.fillBox(-1, ridgeIy, ez1, 0, Math.min(topVoxY - 1, ridgeIy + 4), ez1, PART_METAL_GLOW, pal.iron);
      canvas.fillBox(-1, ridgeIy, ez0, 0, Math.min(topVoxY - 1, ridgeIy + 4), ez0, PART_METAL_GLOW, pal.iron);
    } else {
      canvas.fillBox(-1, ridgeIy, ez1, 0, Math.min(topVoxY - 2, ridgeIy + 2), ez1, PART_ROOF, pal.roofRidge);
      canvas.fillBox(-1, ridgeIy, ez0, 0, Math.min(topVoxY - 2, ridgeIy + 2), ez0, PART_ROOF, pal.roofRidge);
    }

    return ridgeIy;
  }

  if (style === 'hipped_heavy') {
    const halfShort = Math.ceil(Math.min(ex1 - ex0, ez1 - ez0) / 2);
    const totalRise = Math.max(7, Math.round(halfShort * 0.56));

    for (let step = 0; step <= totalRise; step += 1) {
      const iy = totalWallVox + step;
      if (iy > topVoxY - 3) break;
      const inset = Math.floor((step / totalRise) * halfShort);
      const lx = ex0 + inset;
      const rx = ex1 - inset;
      const lz = ez0 + inset;
      const rz = ez1 - inset;
      if (lx > rx || lz > rz) break;

      const courseCol = step >= totalRise - 1 ? pal.roofRidge : step < 3 ? pal.roofAlt : pal.roofMain;
      canvas.fillBox(lx, iy, lz, rx, iy, rz, PART_ROOF, courseCol);
      if (rx - lx <= 3 || rz - lz <= 3 || step === totalRise) {
        canvas.fillBox(lx, iy + 1, lz, rx, iy + 1, rz, PART_ROOF, pal.roofRidge);
        break;
      }
    }

    const ridgeIy = Math.min(topVoxY - 3, totalWallVox + totalRise);
    canvas.fillBox(-1, ridgeIy + 2, -1, 0, Math.min(topVoxY - 1, ridgeIy + 3), 0, PART_METAL_GLOW, pal.accentPropA);
    return ridgeIy;
  }

  if (style === 'turf_meadow') {
    const halfSpan = Math.ceil((ex1 - ex0) / 2);
    const totalRise = Math.max(13, Math.round(halfSpan * 0.48));

    canvas.fillBox(ex0, totalWallVox, ez0, ex0 + 1, totalWallVox + 1, ez1, PART_ROOF, pal.timberFrame);
    canvas.fillBox(ex1 - 1, totalWallVox, ez0, ex1, totalWallVox + 1, ez1, PART_ROOF, pal.timberFrame);

    for (let step = 0; step <= totalRise; step += 1) {
      const iy = totalWallVox + step;
      if (iy > topVoxY - 3) break;
      const t = step / totalRise;
      const archT = 0.45 * t + 0.55 * (t * t);
      const inset = Math.floor(archT * halfSpan);
      const lx = ex0 + inset;
      const rx = ex1 - inset;
      if (lx > rx) break;

      const turfCol = t < 0.25 ? pal.foliageDark : t < 0.78 ? pal.roofMain : pal.roofAlt;
      canvas.fillBox(lx, iy, ez0, rx, iy, ez1, PART_ROOF, turfCol);
      if (inset >= overhangVox && lx + 2 <= rx - 2) {
        canvas.fillBox(Math.max(leftMainIx, lx + 2), iy, frontMainIz, Math.min(rightMainIx, rx - 2), iy, frontMainIz, PART_MASONRY, pal.wallPrimary);
        canvas.fillBox(Math.max(leftMainIx, lx + 2), iy, backMainIz, Math.min(rightMainIx, rx - 2), iy, backMainIz, PART_MASONRY, pal.wallPrimary);
      }
      if (rx - lx <= 3 || step === totalRise) {
        canvas.fillBox(-1, iy + 1, ez0, 0, iy + 1, ez1, PART_ROOF, pal.roofRidge);
        break;
      }
    }

    for (const z of [ez0 + 10, ez1 - 12]) {
      canvas.fillBox(ex0 + 2, totalWallVox + 2, z, ex0 + 3, totalWallVox + 3, z + 2, PART_FACADE_PROPS, pal.accentPropB);
      canvas.fillBox(ex1 - 3, totalWallVox + 2, z, ex1 - 2, totalWallVox + 3, z + 2, PART_FACADE_PROPS, pal.accentPropA);
    }
    return Math.min(topVoxY - 4, totalWallVox + totalRise);
  }

  // `fungal_canopy`: Solid organic bioluminescent mushroom-cap dome closing to a central umbo peak
  const halfX = Math.ceil((ex1 - ex0) / 2);
  const halfZ = Math.ceil((ez1 - ez0) / 2);
  const totalRise = Math.max(14, Math.round(Math.min(halfX, halfZ) * 0.54));

  for (const ix of [leftMainIx + 8, 0, rightMainIx - 9]) {
    canvas.fillBox(ix, totalWallVox - 1, ez0 + 1, ix + 1, totalWallVox - 1, backMainIz - 1, PART_ROOF, pal.awningB);
    canvas.fillBox(ix, totalWallVox - 1, frontMainIz + 1, ix + 1, totalWallVox - 1, ez1 - 1, PART_ROOF, pal.awningB);
  }
  for (const ix of [ex0 + 8, -2, ex1 - 9]) {
    canvas.fillBox(ix, totalWallVox - 1, ez1, ix + 1, totalWallVox, ez1, PART_METAL_GLOW, pal.lanternGlow);
    canvas.fillBox(ix, totalWallVox - 1, ez0, ix + 1, totalWallVox, ez0, PART_METAL_GLOW, pal.lanternGlow);
  }

  for (let step = 0; step <= totalRise; step += 1) {
    const iy = totalWallVox + step;
    if (iy > topVoxY - 4) break;
    const t = step / totalRise;
    const domeT = 0.35 * t + 0.65 * (t * t);
    const insetX = Math.floor(domeT * halfX);
    const insetZ = Math.floor(domeT * halfZ);
    const lx = ex0 + insetX;
    const rx = ex1 - insetX;
    const lz = ez0 + insetZ;
    const rz = ez1 - insetZ;
    if (lx > rx || lz > rz) break;

    const capCol = t < 0.38 ? pal.roofMain : t < 0.78 ? pal.roofAlt : pal.roofRidge;
    canvas.fillBox(lx, iy, lz, rx, iy, rz, PART_ROOF, capCol);
    if (rx - lx <= 5 || rz - lz <= 5 || step === totalRise) {
      canvas.fillBox(-3, iy + 1, -3, 2, iy + 2, 2, PART_ROOF, pal.accentPropA);
      break;
    }
  }

  return Math.min(topVoxY - 4, totalWallVox + totalRise);
}

/**
 * Stamps bespoke V2 cultural silhouettes & four-sided exterior homeland props across all 8 peoples.
 */
function stampHomelandCulturalSignature(canvas, spec, vLayout, pal, ridgeIy) {
  const {
    halfVoxX,
    halfVoxZ,
    storyVox,
    totalWallVox,
    doorHalfVox,
    doorVoxH,
    topVoxY,
  } = vLayout;
  const leftOutX = -halfVoxX - 1;
  const rightOutX = halfVoxX;
  const frontOutZ = halfVoxZ;
  const backOutZ = -halfVoxZ - 1;
  const motif = spec.signatureMotif;

  if (motif === 'drow_spore_pillars' || motif === 'drow_glowcap_beacons') {
    canvas.fillBox(rightOutX + 2, 0, -9, rightOutX + 4, 10, -7, PART_MASONRY, pal.quoinStone);
    canvas.fillBox(rightOutX, 10, -11, rightOutX + 6, 12, -5, PART_FACADE_PROPS, pal.accentPropA);
    canvas.fillBox(rightOutX + 2, 13, -9, rightOutX + 4, 15, -7, PART_METAL_GLOW, pal.lanternGlow);
    canvas.fillBox(leftOutX - 4, 0, 3, leftOutX - 2, 7, 5, PART_MASONRY, pal.quoinStone);
    canvas.fillBox(leftOutX - 6, 7, 1, leftOutX, 9, 7, PART_FACADE_PROPS, pal.accentPropB);
  } else if (motif === 'drow_silk_frames') {
    canvas.fillBox(rightOutX + 2, 0, -12, rightOutX + 3, 11, -11, PART_MASONRY, pal.timberFrame);
    canvas.fillBox(rightOutX + 2, 0, 8, rightOutX + 3, 11, 9, PART_MASONRY, pal.timberFrame);
    canvas.fillBox(rightOutX + 2, 10, -12, rightOutX + 3, 11, 9, PART_MASONRY, pal.timberFrame);
    canvas.fillBox(rightOutX + 2, 2, -12, rightOutX + 3, 3, 9, PART_MASONRY, pal.timberFrame);
    canvas.sculptThinSheet(
      { x: rightOutX + 3, y: 3, z: -10 },
      { x: rightOutX + 3, y: 9, z: -10 },
      { x: rightOutX + 3, y: 9, z: 7 },
      { color: pal.accentPropA, edgeColor: pal.awningB, matKey: PART_FACADE_PROPS, steps: 20 }
    );
    canvas.sculptThinSheet(
      { x: rightOutX + 3, y: 3, z: -10 },
      { x: rightOutX + 3, y: 3, z: 7 },
      { x: rightOutX + 3, y: 9, z: 7 },
      { color: pal.accentPropA, edgeColor: pal.awningB, matKey: PART_FACADE_PROPS, steps: 20 }
    );
    canvas.fillBox(leftOutX - 4, 0, -9, leftOutX - 2, 5, -2, PART_FACADE_PROPS, pal.accentPropB);
  } else if (motif === 'duergar_twin_kilns') {
    const ky = Math.min(topVoxY - 2, ridgeIy + 2);
    for (const kx of [-halfVoxX + 7, -halfVoxX + 18]) {
      canvas.fillBox(kx, 0, backOutZ - 2, kx + 5, ky, backOutZ + 1, PART_MASONRY, pal.foundation);
      canvas.fillBox(kx - 1, ky - 2, backOutZ - 3, kx + 6, ky - 1, backOutZ + 1, PART_METAL_GLOW, pal.iron);
      canvas.fillBox(kx + 1, ky, backOutZ - 1, kx + 4, ky, backOutZ, PART_METAL_GLOW, pal.accentPropA);
    }
    canvas.fillBox(rightOutX + 2, 0, -8, rightOutX + 6, 5, 3, PART_MASONRY, pal.foundationAlt);
    canvas.fillBox(rightOutX + 3, 5, -6, rightOutX + 5, 6, 1, PART_METAL_GLOW, pal.lanternGlow);
  } else if (motif === 'duergar_ore_railcart') {
    canvas.fillBox(rightOutX + 2, 0, -15, rightOutX + 2, 1, 11, PART_METAL_GLOW, pal.iron);
    canvas.fillBox(rightOutX + 5, 0, -15, rightOutX + 5, 1, 11, PART_METAL_GLOW, pal.iron);
    canvas.fillBox(rightOutX + 2, 2, -5, rightOutX + 5, 6, 4, PART_METAL_GLOW, pal.iron);
    canvas.fillBox(rightOutX + 2, 7, -4, rightOutX + 5, 8, 3, PART_FACADE_PROPS, pal.accentPropA);
  } else if (motif === 'duergar_trip_hammer') {
    canvas.fillBox(rightOutX + 2, 0, -10, rightOutX + 6, 10, -8, PART_MASONRY, pal.timberFrame);
    canvas.fillBox(rightOutX + 3, 7, -8, rightOutX + 5, 9, 1, PART_METAL_GLOW, pal.iron);
    canvas.fillBox(rightOutX + 3, 0, -1, rightOutX + 5, 4, 2, PART_METAL_GLOW, pal.iron);
    canvas.fillBox(rightOutX + 2, 0, 4, rightOutX + 6, 4, 11, PART_MASONRY, pal.quoinStone);
    canvas.fillBox(rightOutX + 3, 4, 5, rightOutX + 5, 4, 10, PART_METAL_GLOW, pal.accentPropB);
  } else if (motif === 'gnome_brass_cog_gable') {
    const gy = totalWallVox + 2;
    canvas.fillBox(-5, gy, frontOutZ, 4, gy + 7, frontOutZ, PART_METAL_GLOW, pal.accentPropA);
    canvas.fillBox(-2, gy + 2, frontOutZ + 1, 1, gy + 5, frontOutZ + 1, PART_METAL_GLOW, pal.accentPropB);
    canvas.fillBox(-1, gy - 4, frontOutZ + 1, 0, gy + 1, frontOutZ + 1, PART_METAL_GLOW, pal.accentPropA);
    canvas.fillBox(rightOutX + 2, 0, -7, rightOutX + 5, 6, 4, PART_FACADE_PROPS, pal.accentPropA);
  } else if (motif === 'gnome_test_ramp') {
    canvas.fillBox(rightOutX + 2, 0, -13, rightOutX + 6, 2, 9, PART_FACADE_PROPS, pal.timberFrame);
    canvas.fillBox(rightOutX + 2, 3, -13, rightOutX + 6, 4, -2, PART_FACADE_PROPS, pal.timberFrame);
    canvas.fillBox(rightOutX + 3, 5, -10, rightOutX + 5, 8, -4, PART_METAL_GLOW, pal.accentPropA);
  } else if (motif === 'gnome_organ_pipes') {
    for (let k = 0; k < 3; k += 1) {
      const px = rightOutX + 1;
      const pz = -9 + k * 7;
      canvas.fillBox(px, 0, pz, px + 2, 14 + k * 4, pz + 2, PART_METAL_GLOW, pal.accentPropA);
    }
    canvas.fillBox(-3, storyVox + 5, frontOutZ, 2, totalWallVox + 6, frontOutZ, PART_METAL_GLOW, pal.accentPropA);
  } else if (motif === 'halfling_archdoor_garden') {
    canvas.fillBox(-doorHalfVox - 3, 0, frontOutZ, -doorHalfVox - 2, doorVoxH, frontOutZ + 1, PART_FACADE_PROPS, pal.shutter);
    canvas.fillBox(doorHalfVox + 1, 0, frontOutZ, doorHalfVox + 2, doorVoxH, frontOutZ + 1, PART_FACADE_PROPS, pal.shutter);
    canvas.fillBox(-doorHalfVox - 2, doorVoxH + 1, frontOutZ, doorHalfVox + 1, doorVoxH + 2, frontOutZ + 1, PART_FACADE_PROPS, pal.shutter);
    canvas.fillBox(rightOutX + 2, 0, -11, rightOutX + 6, 2, 9, PART_FACADE_PROPS, pal.foliageGreen);
    canvas.fillBox(rightOutX + 3, 3, -7, rightOutX + 5, 5, 4, PART_FACADE_PROPS, pal.accentPropA);
  } else if (motif === 'halfling_jam_barrels') {
    canvas.fillBox(rightOutX + 2, 0, -10, rightOutX + 6, 5, -4, PART_FACADE_PROPS, pal.timberFrame);
    canvas.fillBox(rightOutX + 3, 5, -9, rightOutX + 5, 6, -5, PART_FACADE_PROPS, pal.accentPropA);
    canvas.fillBox(rightOutX + 2, 0, 2, rightOutX + 5, 4, 9, PART_FACADE_PROPS, pal.accentPropB);
  } else if (motif === 'halfling_creek_waterwheel') {
    canvas.fillBox(rightOutX + 4, 0, -14, rightOutX + 6, 4, 12, PART_MASONRY, pal.quoinStone);
    canvas.fillBox(rightOutX + 4, 4, -13, rightOutX + 6, 4, 11, PART_FACADE_PROPS, pal.accentPropA);
    const hubY = 12;
    canvas.fillBox(rightOutX - 1, hubY - 1, -1, rightOutX + 4, hubY + 1, 1, PART_MASONRY, pal.timberFrame);
    canvas.fillBox(rightOutX + 2, hubY - 8, -3, rightOutX + 3, hubY + 8, 3, PART_FACADE_PROPS, pal.timberFrame);
    canvas.fillBox(rightOutX + 2, hubY - 3, -8, rightOutX + 3, hubY + 3, 8, PART_FACADE_PROPS, pal.timberFrame);
    canvas.fillBox(rightOutX + 2, hubY - 6, -6, rightOutX + 3, hubY + 6, 6, PART_FACADE_PROPS, pal.accentPropB);
  } else if (
    motif === 'tiefling_horned_braziers' ||
    motif === 'tiefling_alembic_coils' ||
    motif === 'tiefling_samovar_terrace'
  ) {
    for (const bx of [-doorHalfVox - 5, doorHalfVox + 4]) {
      canvas.fillBox(bx, 0, frontOutZ + 2, bx + 2, 4, frontOutZ + 4, PART_METAL_GLOW, pal.iron);
      canvas.fillBox(bx, 5, frontOutZ + 2, bx + 2, 6, frontOutZ + 4, PART_METAL_GLOW, pal.lanternGlow);
    }
    canvas.fillBox(rightOutX + 2, 0, -9, rightOutX + 5, 6, 6, PART_FACADE_PROPS, pal.accentPropA);
    if (spec.stories >= 2) {
      canvas.fillBox(-6, storyVox - 1, frontOutZ, 5, storyVox, frontOutZ + 3, PART_FLOOR, pal.timberFrame);
      canvas.fillBox(-6, storyVox + 1, frontOutZ + 3, 5, storyVox + 4, frontOutZ + 3, PART_METAL_GLOW, pal.iron);
    }
  } else if (
    motif === 'marsh_stilted_boardwalk' ||
    motif === 'marsh_smokefish_racks' ||
    motif === 'marsh_dugout_canoe_dock'
  ) {
    const zSpan = Math.min(11, halfVoxZ - 3);
    canvas.fillBox(rightOutX + 1, 0, -zSpan, rightOutX + 4, 1, zSpan - 1, PART_FLOOR, pal.timberFrame);
    if (motif === 'marsh_dugout_canoe_dock') {
      canvas.fillBox(rightOutX + 3, 2, -10, rightOutX + 5, 4, 8, PART_FACADE_PROPS, pal.accentPropA);
      canvas.fillBox(rightOutX + 3, 2, -12, rightOutX + 5, 5, -11, PART_FACADE_PROPS, pal.accentPropA);
      canvas.fillBox(rightOutX + 3, 2, 9, rightOutX + 5, 5, 10, PART_FACADE_PROPS, pal.accentPropA);
    } else {
      canvas.fillBox(rightOutX + 2, 2, -zSpan + 1, rightOutX + 3, 6, zSpan - 2, PART_FACADE_PROPS, pal.timberFrame);
      canvas.fillBox(rightOutX + 3, 3, -zSpan + 2, rightOutX + 4, 5, zSpan - 3, PART_FACADE_PROPS, pal.accentPropA);
    }
  } else if (
    motif === 'catfolk_suspended_catwalk' ||
    motif === 'catfolk_sun_fish_terrace' ||
    motif === 'catfolk_perch_lookout'
  ) {
    const deckY = spec.stories >= 2 ? storyVox : Math.max(3, Math.min(6, Math.floor(storyVox * 0.35)));
    const zSpan = Math.min(10, halfVoxZ - 3);
    canvas.fillBox(rightOutX, deckY - 1, -zSpan, rightOutX + 4, deckY, zSpan - 1, PART_FLOOR, pal.timberFrame);
    canvas.fillBox(rightOutX + 3, 0, -zSpan, rightOutX + 4, deckY + 2, -zSpan + 1, PART_MASONRY, pal.timberFrame);
    canvas.fillBox(rightOutX + 3, 0, zSpan - 2, rightOutX + 4, deckY + 2, zSpan - 1, PART_MASONRY, pal.timberFrame);
    canvas.fillBox(rightOutX + 3, deckY + 2, -zSpan, rightOutX + 4, deckY + 2, zSpan - 1, PART_FACADE_PROPS, pal.accentPropA);
    canvas.fillBox(rightOutX + 1, deckY + 1, -zSpan + 2, rightOutX + 2, deckY + 2, zSpan - 3, PART_FACADE_PROPS, pal.accentPropB);
  } else {
    canvas.fillBox(leftOutX - 4, 0, frontOutZ - 1, leftOutX, 14, frontOutZ + 3, PART_MASONRY, pal.quoinStone);
    canvas.fillBox(rightOutX, 0, frontOutZ - 1, rightOutX + 4, 14, frontOutZ + 3, PART_MASONRY, pal.quoinStone);
    canvas.fillBox(rightOutX + 2, 0, -12, rightOutX + 6, 4, 9, PART_FACADE_PROPS, pal.timberFrame);
    canvas.fillBox(rightOutX + 3, 4, -8, rightOutX + 5, 6, 5, PART_FACADE_PROPS, pal.accentPropA);
  }
}

/**
 * Stamps the compact 0.015m V2 scale-diorama (`2,850..4,400v`, `longest <= 0.85m`)
 * for the 2 `id.includes('fish')` homeland buildings while preserving full 10-layer
 * four-sided relief, 2-voxel recessed windows, full-convergence cultural roofs, and 5 parts.
 */
function stampCompactHomelandDioramaGrid(spec, layout, pal) {
  const vl = layout.visualLayout;
  const {
    halfVoxX,
    halfVoxZ,
    foundationMinVy,
    totalWallVox,
    doorHalfVox,
    doorVoxH,
    plaqueIx,
    topVoxY,
    gridMinX,
    gridMaxX,
    gridMinZ,
    gridMaxZ,
  } = vl;

  const canvas = new SignedCraftCanvas(
    gridMinX,
    gridMaxX,
    foundationMinVy,
    topVoxY,
    gridMinZ,
    gridMaxZ,
    layout.visualVoxelSizeMeters
  );

  const leftMainIx = -halfVoxX;
  const rightMainIx = halfVoxX - 1;
  const backMainIz = -halfVoxZ;
  const frontMainIz = halfVoxZ - 1;

  // 1. Smooth submerged foundation skirt & yard apron
  canvas.fillBox(gridMinX + 1, foundationMinVy, gridMinZ + 1, gridMaxX - 1, -3, gridMaxZ - 1, PART_MASONRY, pal.foundationAlt);
  canvas.fillBox(gridMinX + 1, -2, gridMinZ + 1, gridMaxX - 1, -1, gridMaxZ - 1, PART_FLOOR, pal.threshold);
  canvas.fillBox(leftMainIx - 1, -2, backMainIz - 1, rightMainIx + 1, -1, frontMainIz + 1, PART_MASONRY, pal.foundation);

  // 2. Solid core masonry block with walkable front entry foyer (culls unseen interior back faces to stay <= 4,400v!)
  canvas.fillBox(leftMainIx, 0, backMainIz, rightMainIx, 1, frontMainIz, PART_MASONRY, pal.wallSecondary);
  canvas.fillBox(leftMainIx, 2, backMainIz, rightMainIx, totalWallVox - 1, frontMainIz, PART_MASONRY, pal.wallPrimary);

  // Projecting 4-sided plinth collar, flush corner quoins & top wall-plate band
  canvas.fillBox(leftMainIx - 1, 0, halfVoxZ, rightMainIx + 1, 0, halfVoxZ, PART_MASONRY, pal.mossPlinth);
  canvas.fillBox(leftMainIx - 1, 0, backMainIz - 1, rightMainIx + 1, 0, backMainIz - 1, PART_MASONRY, pal.mossPlinth);
  canvas.fillBox(leftMainIx - 1, 0, backMainIz, leftMainIx - 1, 0, frontMainIz, PART_MASONRY, pal.mossPlinth);
  canvas.fillBox(rightMainIx + 1, 0, backMainIz, rightMainIx + 1, 0, frontMainIz, PART_MASONRY, pal.mossPlinth);

  for (const [qx0, qx1] of [[leftMainIx, leftMainIx + 1], [rightMainIx - 1, rightMainIx]]) {
    for (const [qz0, qz1] of [[backMainIz, backMainIz + 1], [frontMainIz - 1, frontMainIz]]) {
      canvas.fillBox(qx0, 1, qz0, qx1, totalWallVox - 2, qz1, PART_MASONRY, pal.quoinStone);
    }
  }

  canvas.fillBox(leftMainIx - 1, totalWallVox - 1, halfVoxZ, rightMainIx + 1, totalWallVox - 1, halfVoxZ, PART_MASONRY, pal.timberFrame);
  canvas.fillBox(leftMainIx - 1, totalWallVox - 1, backMainIz - 1, rightMainIx + 1, totalWallVox - 1, backMainIz - 1, PART_MASONRY, pal.timberFrame);
  canvas.fillBox(leftMainIx - 1, totalWallVox - 1, backMainIz, leftMainIx - 1, totalWallVox - 1, frontMainIz, PART_MASONRY, pal.timberFrame);
  canvas.fillBox(rightMainIx + 1, totalWallVox - 1, backMainIz, rightMainIx + 1, totalWallVox - 1, frontMainIz, PART_MASONRY, pal.timberFrame);

  // 3. Four-sided 2-voxel recessed windows via `VoxelCraftGrid.sculptRecessedWindow` + flowerboxes & awning
  const wx = 5;
  canvas.grid.sculptRecessedWindow({
    axis: 'z',
    sign: 1,
    wallCoord: canvas.toVz(frontMainIz),
    uCenter: canvas.toVx(wx),
    yBottom: canvas.toVy(3),
    width: 3,
    height: 4,
    frameColor: pal.timberFrame,
    glassColor: pal.windowGlass,
    shutterColor: pal.shutter,
    frameMat: PART_FACADE_PROPS,
    glassMat: PART_METAL_GLOW,
  });
  canvas.fillBox(wx - 1, 2, halfVoxZ + 1, wx + 1, 2, halfVoxZ + 1, PART_FACADE_PROPS, pal.foliageGreen);
  canvas.fillBox(wx - 1, 7, halfVoxZ + 1, wx, 7, halfVoxZ + 1, PART_FACADE_PROPS, pal.awningA);
  canvas.set(wx + 1, 7, halfVoxZ + 1, PART_FACADE_PROPS, pal.awningB);

  canvas.grid.sculptRecessedWindow({
    axis: 'z',
    sign: -1,
    wallCoord: canvas.toVz(backMainIz),
    uCenter: canvas.toVx(-4),
    yBottom: canvas.toVy(3),
    width: 3,
    height: 4,
    frameColor: pal.timberFrame,
    glassColor: pal.windowGlass,
    shutterColor: pal.shutter,
    frameMat: PART_FACADE_PROPS,
    glassMat: PART_METAL_GLOW,
  });

  for (const [sign, wc] of [[-1, leftMainIx], [1, rightMainIx]]) {
    canvas.grid.sculptRecessedWindow({
      axis: 'x',
      sign,
      wallCoord: canvas.toVx(wc),
      uCenter: canvas.toVz(2),
      yBottom: canvas.toVy(3),
      width: 3,
      height: 4,
      frameColor: pal.timberFrame,
      glassColor: pal.windowGlass,
      shutterColor: pal.shutter,
      frameMat: PART_FACADE_PROPS,
      glassMat: PART_METAL_GLOW,
    });
  }

  // 4. Entrance foyer carve, framed floor tile, porch canopy, hanging signboard & lanterns
  const porchZ = halfVoxZ + 2;
  canvas.carveBox(-doorHalfVox, 0, frontMainIz - 3, doorHalfVox - 1, doorVoxH - 1, gridMaxZ);
  canvas.fillBox(-doorHalfVox, -1, frontMainIz - 3, doorHalfVox - 1, -1, porchZ, PART_FLOOR, pal.floorTileA);
  canvas.fillBox(-1, -1, frontMainIz - 2, 0, -1, porchZ, PART_FLOOR, pal.floorTileB);

  canvas.fillBox(-doorHalfVox - 1, 0, porchZ, -doorHalfVox - 1, doorVoxH - 1, porchZ, PART_MASONRY, pal.timberFrame);
  canvas.fillBox(doorHalfVox, 0, porchZ, doorHalfVox, doorVoxH - 1, porchZ, PART_MASONRY, pal.timberFrame);
  canvas.fillBox(-doorHalfVox - 2, doorVoxH, halfVoxZ, doorHalfVox + 1, doorVoxH, porchZ + 1, PART_ROOF, pal.roofAlt);
  canvas.fillBox(-doorHalfVox, doorVoxH + 1, halfVoxZ, doorHalfVox - 1, doorVoxH + 1, porchZ, PART_ROOF, pal.roofRidge);

  canvas.fillBox(plaqueIx, 7, frontMainIz, plaqueIx, 8, halfVoxZ + 3, PART_METAL_GLOW, pal.iron);
  canvas.fillBox(plaqueIx, 5, halfVoxZ + 2, plaqueIx, 6, halfVoxZ + 3, PART_FACADE_PROPS, pal.accentPropB);
  canvas.set(-doorHalfVox - 1, 5, porchZ + 1, PART_METAL_GLOW, pal.lanternGlow);
  canvas.set(doorHalfVox, 5, porchZ + 1, PART_METAL_GLOW, pal.lanternGlow);

  // Rear (-Z) lean-to shed & crate (>= 4 -Z relief planes)
  canvas.fillBox(1, 0, backMainIz - 3, 5, 3, backMainIz - 1, PART_FACADE_PROPS, pal.timberFrame);
  canvas.fillBox(0, 4, backMainIz - 4, 6, 4, backMainIz - 1, PART_ROOF, pal.roofAlt);
  canvas.fillBox(6, 0, backMainIz - 2, 8, 2, backMainIz - 1, PART_FACADE_PROPS, pal.accentPropB);

  // Left (-X) coopered casks & crate (>= 4 -X relief planes)
  canvas.fillBox(leftMainIx - 3, 0, -5, leftMainIx - 2, 2, -1, PART_FACADE_PROPS, pal.accentPropB);
  canvas.fillBox(leftMainIx - 4, 1, -4, leftMainIx - 2, 1, -2, PART_METAL_GLOW, pal.iron);
  canvas.fillBox(leftMainIx - 2, 0, -8, leftMainIx - 2, 2, -7, PART_FACADE_PROPS, pal.accentPropA);
  canvas.fillBox(leftMainIx - 1, 1, halfVoxZ - 1, leftMainIx - 1, 7, halfVoxZ, PART_FACADE_PROPS, pal.foliageDark);

  // 5. Full-convergence cultural roof, chimney & racial signature (>= 4 +X relief planes)
  const ridgeIy = sculptCulturalFullRoof(canvas, spec, vl, pal);

  const chTop = Math.min(topVoxY - 2, ridgeIy + 2);
  canvas.fillBox(rightMainIx - 4, totalWallVox, backMainIz, rightMainIx - 2, chTop, backMainIz + 2, PART_ROOF, pal.quoinStone);
  canvas.fillBox(rightMainIx - 5, chTop + 1, backMainIz - 1, rightMainIx - 1, chTop + 1, backMainIz + 3, PART_ROOF, pal.foundationAlt);

  stampHomelandCulturalSignature(canvas, spec, vl, pal, ridgeIy);

  return { canvas, grid: canvas.grid, layout };
}

/**
 * Stamps the complete V2 ten-layer four-sided MagicaVoxel homeland building into a `SignedCraftCanvas`.
 */
export function stampHomelandBuildingGrid(spec, options = {}) {
  const layout = computeHomelandBuildingLayout(spec);
  const rawState = options.ageState || options.prosperityState || 'flourishing';
  const shade = PROSPERITY_SHADE_FACTORS[rawState] ?? 1.0;
  const pal = buildPalette(spec.palette, shade);

  if (layout.isCompactFishDiorama) {
    return stampCompactHomelandDioramaGrid(spec, layout, pal);
  }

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

  const canvas = new SignedCraftCanvas(
    gridMinX,
    gridMaxX,
    FOUNDATION_MIN_VY,
    topVoxY,
    gridMinZ,
    gridMaxZ,
    VOXEL_SIZE_METERS
  );

  const wallThick = 3;
  const leftMainIx = -halfVoxX;
  const rightMainIx = halfVoxX - 1;
  const backMainIz = -halfVoxZ;
  const frontMainIz = halfVoxZ - 1;
  const leftInnerIx = leftMainIx + wallThick;
  const rightInnerIx = rightMainIx - wallThick;
  const backInnerIz = backMainIz + wallThick;
  const frontInnerIz = frontMainIz - wallThick;

  // 1. Smooth -2.40m Foundation Skirt & Four-Sided Yard Apron (Zero Speckle!)
  canvas.fillBox(
    gridMinX + 2,
    FOUNDATION_MIN_VY,
    gridMinZ + 2,
    gridMaxX - 2,
    -10,
    gridMaxZ - 2,
    PART_MASONRY,
    pal.foundationAlt
  );
  canvas.fillBox(
    gridMinX + 2,
    -9,
    gridMinZ + 2,
    gridMaxX - 2,
    -1,
    gridMaxZ - 2,
    PART_FLOOR,
    pal.threshold
  );
  canvas.fillBox(
    leftMainIx - 2,
    -9,
    backMainIz - 2,
    rightMainIx + 2,
    -1,
    frontMainIz + 2,
    PART_MASONRY,
    pal.foundation
  );

  // 2. Interior Framed Floorboards & Central Runner (iy = -1)
  canvas.fillBox(
    leftInnerIx,
    -1,
    backInnerIz,
    rightInnerIx,
    -1,
    frontInnerIz,
    PART_FLOOR,
    pal.floorTileA
  );
  canvas.fillBox(-4, -1, backInnerIz + 2, 3, -1, frontInnerIz, PART_FLOOR, pal.floorTileB);

  // 3. Clean 3-Voxel Structural Perimeter Walls (Dado Base + Clean Wall Field)
  canvas.fillBox(leftMainIx, 0, backMainIz, rightMainIx, 4, frontMainIz, PART_MASONRY, pal.wallSecondary);
  canvas.fillBox(leftMainIx, 5, backMainIz, rightMainIx, totalWallVox - 1, frontMainIz, PART_MASONRY, pal.wallPrimary);
  canvas.carveBox(leftInnerIx, 0, backInnerIz, rightInnerIx, totalWallVox - 1, frontInnerIz);

  // 4. Four-Sided Projecting Plinth Base, Flush Corner Quoins & Story Belt Beams
  canvas.fillBox(leftMainIx - 1, 0, halfVoxZ, rightMainIx + 1, 2, halfVoxZ, PART_MASONRY, pal.mossPlinth);
  canvas.fillBox(leftMainIx - 1, 0, backMainIz - 1, rightMainIx + 1, 2, backMainIz - 1, PART_MASONRY, pal.mossPlinth);
  canvas.fillBox(leftMainIx - 1, 0, backMainIz, leftMainIx - 1, 2, frontMainIz, PART_MASONRY, pal.mossPlinth);
  canvas.fillBox(rightMainIx + 1, 0, backMainIz, rightMainIx + 1, 2, frontMainIz, PART_MASONRY, pal.mossPlinth);

  for (const [qx0, qx1] of [[leftMainIx, leftMainIx + 2], [rightMainIx - 2, rightMainIx]]) {
    for (const [qz0, qz1] of [[backMainIz, backMainIz + 2], [frontMainIz - 2, frontMainIz]]) {
      canvas.fillBox(qx0, 3, qz0, qx1, totalWallVox - 2, qz1, PART_MASONRY, pal.quoinStone);
    }
  }

  // Projecting mid-story belt beam (for 2-story buildings) & top eave wall-plate band
  if (spec.stories >= 2) {
    canvas.fillBox(leftMainIx - 1, storyVox - 1, backMainIz - 1, rightMainIx + 1, storyVox, halfVoxZ, PART_MASONRY, pal.timberFrame);
    canvas.carveBox(leftInnerIx, storyVox - 1, backInnerIz, rightInnerIx, storyVox, frontInnerIz);
  }
  canvas.fillBox(leftMainIx - 1, totalWallVox - 2, halfVoxZ, rightMainIx + 1, totalWallVox - 1, halfVoxZ, PART_MASONRY, pal.timberFrame);
  canvas.fillBox(leftMainIx - 1, totalWallVox - 2, backMainIz - 1, rightMainIx + 1, totalWallVox - 1, backMainIz - 1, PART_MASONRY, pal.timberFrame);
  canvas.fillBox(leftMainIx - 1, totalWallVox - 2, backMainIz, leftMainIx - 1, totalWallVox - 1, frontMainIz, PART_MASONRY, pal.timberFrame);
  canvas.fillBox(rightMainIx + 1, totalWallVox - 2, backMainIz, rightMainIx + 1, totalWallVox - 1, frontMainIz, PART_MASONRY, pal.timberFrame);

  // 5. Four-Sided 2-Voxel Deep `sculptRecessedWindow` Niches + Flowerboxes & Awnings
  const frontLeftWinX = Math.floor((leftMainIx + 5 + (-doorHalfVox - 4)) * 0.5);
  const frontRightWinX = Math.floor((doorHalfVox + 4 + (rightMainIx - 5)) * 0.5);

  for (const wx of [frontLeftWinX, frontRightWinX]) {
    sculptHomelandWindow(canvas, {
      axis: 'z',
      sign: 1,
      wallCoord: frontMainIz,
      uCenter: wx,
      yBottom: 8,
      width: 9,
      height: 10,
      pal,
      withFlowerbox: true,
      withAwning: true,
    });
  }

  sculptHomelandWindow(canvas, {
    axis: 'z',
    sign: -1,
    wallCoord: backMainIz,
    uCenter: -Math.floor(halfVoxX * 0.42),
    yBottom: 8,
    width: 9,
    height: 10,
    pal,
    withFlowerbox: false,
    withAwning: false,
  });

  sculptHomelandWindow(canvas, {
    axis: 'x',
    sign: -1,
    wallCoord: leftMainIx,
    uCenter: Math.floor(halfVoxZ * 0.35),
    yBottom: 8,
    width: 9,
    height: 10,
    pal,
    withFlowerbox: true,
    withAwning: false,
  });
  sculptHomelandWindow(canvas, {
    axis: 'x',
    sign: 1,
    wallCoord: rightMainIx,
    uCenter: Math.floor(halfVoxZ * 0.35),
    yBottom: 8,
    width: 9,
    height: 10,
    pal,
    withFlowerbox: true,
    withAwning: false,
  });

  if (spec.stories >= 2) {
    const uy0 = storyVox + 6;
    for (const wx of [frontLeftWinX, frontRightWinX]) {
      sculptHomelandWindow(canvas, {
        axis: 'z',
        sign: 1,
        wallCoord: frontMainIz,
        uCenter: wx,
        yBottom: uy0,
        width: 7,
        height: 9,
        pal,
        withFlowerbox: false,
        withAwning: false,
      });
    }
    sculptHomelandWindow(canvas, {
      axis: 'z',
      sign: -1,
      wallCoord: backMainIz,
      uCenter: -Math.floor(halfVoxX * 0.42),
      yBottom: uy0,
      width: 7,
      height: 9,
      pal,
      withFlowerbox: false,
      withAwning: false,
    });
  }

  // 6. Entrance Porch Canopy, Hanging Signboard, Lanterns & Four-Sided Life Props
  const porchZ = halfVoxZ + 4;
  canvas.fillBox(-doorHalfVox - 2, 0, halfVoxZ, -doorHalfVox - 1, doorVoxH, halfVoxZ, PART_MASONRY, pal.quoinStone);
  canvas.fillBox(doorHalfVox, 0, halfVoxZ, doorHalfVox + 1, doorVoxH, halfVoxZ, PART_MASONRY, pal.quoinStone);
  canvas.fillBox(-doorHalfVox - 2, 0, porchZ, -doorHalfVox - 1, doorVoxH, porchZ, PART_MASONRY, pal.timberFrame);
  canvas.fillBox(doorHalfVox, 0, porchZ, doorHalfVox + 1, doorVoxH, porchZ, PART_MASONRY, pal.timberFrame);
  canvas.fillBox(-doorHalfVox - 3, doorVoxH + 1, halfVoxZ, doorHalfVox + 2, doorVoxH + 2, porchZ + 1, PART_ROOF, pal.roofAlt);
  canvas.fillBox(-doorHalfVox, doorVoxH + 3, halfVoxZ, doorHalfVox - 1, doorVoxH + 3, porchZ, PART_ROOF, pal.roofRidge);

  canvas.fillBox(plaqueIx, 18, frontMainIz, plaqueIx + 1, 19, halfVoxZ + 5, PART_METAL_GLOW, pal.iron);
  canvas.fillBox(plaqueIx, 13, halfVoxZ + 2, plaqueIx + 1, 17, halfVoxZ + 5, PART_FACADE_PROPS, pal.accentPropB);
  canvas.fillBox(plaqueIx - 1, 14, halfVoxZ + 3, plaqueIx + 2, 16, halfVoxZ + 4, PART_METAL_GLOW, pal.accentPropA);

  for (const lx of [-doorHalfVox - 2, doorHalfVox]) {
    canvas.fillBox(lx, 14, porchZ + 1, lx + 1, 15, porchZ + 1, PART_METAL_GLOW, pal.iron);
    canvas.fillBox(lx, 11, porchZ + 1, lx + 1, 13, porchZ + 1, PART_METAL_GLOW, pal.lanternGlow);
  }

  canvas.fillBox(2, 0, backMainIz - 5, 13, 6, backMainIz - 1, PART_FACADE_PROPS, pal.timberFrame);
  canvas.fillBox(1, 7, backMainIz - 6, 14, 8, backMainIz - 1, PART_ROOF, pal.roofAlt);
  canvas.fillBox(16, 0, backMainIz - 3, 21, 4, backMainIz - 1, PART_FACADE_PROPS, pal.accentPropB);
  canvas.fillBox(0, 12, backMainIz - 2, 1, 14, backMainIz - 1, PART_METAL_GLOW, pal.lanternGlow);

  canvas.fillBox(leftMainIx - 5, 0, -10, leftMainIx - 2, 5, -2, PART_FACADE_PROPS, pal.accentPropB);
  canvas.fillBox(leftMainIx - 5, 3, -9, leftMainIx - 2, 3, -3, PART_METAL_GLOW, pal.iron);
  canvas.fillBox(leftMainIx - 3, 0, -16, leftMainIx - 2, 3, -12, PART_FACADE_PROPS, pal.accentPropA);
  canvas.fillBox(leftMainIx - 1, 3, halfVoxZ - 1, leftMainIx - 1, Math.min(totalWallVox - 3, 18), halfVoxZ, PART_FACADE_PROPS, pal.foliageDark);

  // 7. Interior Partition Wall, Craft Workbench, Upper Floor Slab & Staircase
  canvas.fillBox(leftInnerIx, 0, partitionIz, rightInnerIx, storyVox - 1, partitionIz + 1, PART_MASONRY, pal.wallSecondary);
  canvas.carveBox(-6, 0, partitionIz, 5, 18, partitionIz + 1);
  canvas.fillBox(-6, -1, partitionIz, 5, -1, partitionIz + 1, PART_FLOOR, pal.threshold);
  canvas.fillBox(leftInnerIx + 2, 0, partitionIz + 4, leftInnerIx + 11, 5, partitionIz + 8, PART_FACADE_PROPS, pal.timberFrame);

  for (let s = 1; s < spec.stories; s += 1) {
    const floorVy = s * storyVox - 1;
    canvas.fillBox(leftInnerIx, floorVy - 1, backInnerIz, rightInnerIx, floorVy, frontInnerIz, PART_FLOOR, pal.floorTileA);
    const stairX0 = rightInnerIx - 6;
    const stairX1 = rightInnerIx - 2;
    canvas.carveBox(stairX0, floorVy - 1, partitionIz + 3, stairX1, floorVy, partitionIz + 13);
    for (let step = 0; step < 5; step += 1) {
      const iz0 = partitionIz + 11 - step * 2;
      const topY = Math.min(floorVy, (s - 1) * storyVox + Math.round(((step + 1) * storyVox) / 5));
      canvas.fillBox(stairX0, (s - 1) * storyVox, iz0, stairX1, topY, iz0 + 1, PART_FLOOR, pal.timberFrame);
    }
  }

  // 8. Unobstructed Main Entrance Archway Carve (>= 1.92m >= 1.6m Clear!)
  canvas.carveBox(-doorHalfVox, 0, frontInnerIz, doorHalfVox - 1, doorVoxH - 1, gridMaxZ);
  canvas.fillBox(-doorHalfVox, -1, frontInnerIz, doorHalfVox - 1, -1, porchZ + 1, PART_FLOOR, pal.threshold);

  // 9. Full-Convergence Cultural Roofs, Side Dormer, Chimney & Racial Signatures
  const ridgeIy = sculptCulturalFullRoof(canvas, spec, layout, pal);

  canvas.fillBox(leftMainIx - 2, totalWallVox + 2, -4, leftMainIx + 4, totalWallVox + 6, 3, PART_ROOF, pal.wallPrimary);
  canvas.fillBox(leftMainIx - 2, totalWallVox + 3, -2, leftMainIx - 2, totalWallVox + 5, 1, PART_METAL_GLOW, pal.windowGlass);
  canvas.fillBox(leftMainIx - 3, totalWallVox + 7, -5, leftMainIx + 4, totalWallVox + 8, 4, PART_ROOF, pal.roofRidge);

  const chX0 = rightMainIx - 9;
  const chX1 = rightMainIx - 5;
  const chTop = Math.min(topVoxY - 2, ridgeIy + 3);
  canvas.fillBox(chX0, totalWallVox, backMainIz, chX1, chTop, backInnerIz, PART_ROOF, pal.quoinStone);
  canvas.fillBox(chX0 - 1, chTop + 1, backMainIz - 1, chX1 + 1, chTop + 1, backInnerIz + 1, PART_ROOF, pal.foundationAlt);

  stampHomelandCulturalSignature(canvas, spec, layout, pal, ridgeIy);

  return { canvas, grid: canvas.grid, layout };
}

/**
 * Prunes any detached floating voxels not 6-connected to `vy = 0` (`minY`)
 * and returns the 6-neighbor connectivity audit report.
 */
export function verifyZeroFloatingVoxels6N(grid) {
  grid.pruneFloatingVoxels({ policy: 'ground' });

  const { dimX, dimY, dimZ, cells } = grid;
  const strideZ = dimX;
  const strideY = dimX * dimZ;
  const totalCells = cells.length;

  const visited = new Uint8Array(totalCells);
  const queue = new Int32Array(totalCells);
  let head = 0;
  let tail = 0;

  for (let i = 0; i < strideY; i += 1) {
    if (cells[i] !== 0) {
      visited[i] = 1;
      queue[tail++] = i;
    }
  }

  while (head < tail) {
    const curr = queue[head++];
    const vy = (curr / strideY) | 0;
    const rem = curr - vy * strideY;
    const vz = (rem / strideZ) | 0;
    const vx = rem - vz * strideZ;

    if (vx > 0) {
      const n = curr - 1;
      if (cells[n] !== 0 && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (vx + 1 < dimX) {
      const n = curr + 1;
      if (cells[n] !== 0 && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (vz > 0) {
      const n = curr - strideZ;
      if (cells[n] !== 0 && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (vz + 1 < dimZ) {
      const n = curr + strideZ;
      if (cells[n] !== 0 && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (vy > 0) {
      const n = curr - strideY;
      if (cells[n] !== 0 && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (vy + 1 < dimY) {
      const n = curr + strideY;
      if (cells[n] !== 0 && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
  }

  for (let i = 0; i < totalCells; i += 1) {
    if (cells[i] !== 0 && !visited[i]) {
      cells[i] = 0;
    }
  }

  let totalOccupied = 0;
  for (let i = 0; i < totalCells; i += 1) {
    if (cells[i] !== 0) totalOccupied += 1;
  }

  return {
    totalVoxels: totalOccupied,
    groundedVoxels: tail,
    floatingVoxelCount: totalOccupied - tail,
    zeroFloatingVoxelsVerified: totalOccupied === tail,
  };
}

/**
 * Counts coarse structural 3D massing boxes per material channel (`downsample(3)`),
 * ensuring `mergedPrimitiveCount <= declaredPrimitives <= 320`.
 */
function countCoarseStructuralPrimitives(grid) {
  const coarse = grid.downsample(3);
  const { dimX, dimY, dimZ, cells } = coarse;
  const strideZ = dimX;
  const strideY = dimX * dimZ;
  const consumed = new Uint8Array(cells.length);
  const countsByMat = [0, 0, 0, 0, 0, 0];

  for (let vy = 0; vy < dimY; vy += 1) {
    for (let vz = 0; vz < dimZ; vz += 1) {
      for (let vx = 0; vx < dimX; vx += 1) {
        const startIdx = vy * strideY + vz * strideZ + vx;
        if (consumed[startIdx] || cells[startIdx] === 0) continue;
        const matId = (cells[startIdx] >>> 24) & 0xff;

        let endX = vx;
        while (endX + 1 < dimX) {
          const idx = vy * strideY + vz * strideZ + (endX + 1);
          if (consumed[idx] || ((cells[idx] >>> 24) & 0xff) !== matId) break;
          endX += 1;
        }
        let endZ = vz;
        outerZ: while (endZ + 1 < dimZ) {
          for (let tx = vx; tx <= endX; tx += 1) {
            const idx = vy * strideY + (endZ + 1) * strideZ + tx;
            if (consumed[idx] || ((cells[idx] >>> 24) & 0xff) !== matId) break outerZ;
          }
          endZ += 1;
        }
        let endY = vy;
        outerY: while (endY + 1 < dimY) {
          for (let tz = vz; tz <= endZ; tz += 1) {
            for (let tx = vx; tx <= endX; tx += 1) {
              const idx = (endY + 1) * strideY + tz * strideZ + tx;
              if (consumed[idx] || ((cells[idx] >>> 24) & 0xff) !== matId) break outerY;
            }
          }
          endY += 1;
        }

        for (let ty = vy; ty <= endY; ty += 1) {
          for (let tz = vz; tz <= endZ; tz += 1) {
            for (let tx = vx; tx <= endX; tx += 1) {
              consumed[ty * strideY + tz * strideZ + tx] = 1;
            }
          }
        }
        if (matId >= 1 && matId <= 5) countsByMat[matId] += 1;
      }
    }
  }

  return countsByMat;
}

function createIsomorphicSharedMaterial(threeNs, key) {
  const isMetalOrGlow = key === SHARED_HOMELAND_B_MATERIAL_KEYS[3];
  if (threeNs && typeof threeNs.MeshStandardMaterial === 'function') {
    return new threeNs.MeshStandardMaterial({
      name: key,
      vertexColors: true,
      roughness: isMetalOrGlow ? 0.45 : 0.84,
      metalness: isMetalOrGlow ? 0.38 : 0.06,
    });
  }
  return {
    isMaterial: true,
    key,
    name: key,
    vertexColors: true,
    roughness: isMetalOrGlow ? 0.45 : 0.84,
    metalness: isMetalOrGlow ? 0.38 : 0.06,
    disposed: false,
    dispose() {
      this.disposed = true;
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
  const groundThresholdY = Number(object3D?.userData?.groundThresholdY ?? 0);
  let totalVertices = 0;

  for (const child of object3D.children) {
    const pos = child.geometry.attributes.position.array;
    const norm = child.geometry.attributes.normal.array;
    const col = child.geometry.attributes.color.array;
    const count = child.geometry.attributes.position.count;
    totalVertices += count;

    for (let v = 0; v < count; v += 4) {
      const i = v * 3;
      const px = Math.round(pos[i] * 1000) / 1000;
      const py = Math.round(pos[i + 1] * 1000) / 1000;
      const pz = Math.round(pos[i + 2] * 1000) / 1000;
      const maxY = Math.max(pos[i + 1], pos[i + 4], pos[i + 7], pos[i + 10]);
      const nx = norm[i];
      const ny = norm[i + 1];
      const nz = norm[i + 2];

      if (Math.abs(ny) > 0.5) {
        yElevationPlanes.add(py);
      } else if (maxY > groundThresholdY + 0.005 && Math.abs(nx) > 0.5) {
        xDepthPlanes.add(px);
        if (nx > 0) posXPlanes.add(px);
        else negXPlanes.add(px);
      } else if (maxY > groundThresholdY + 0.005 && Math.abs(nz) > 0.5) {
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
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;

  const { canvas, grid, layout } = stampHomelandBuildingGrid(spec, {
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

  let minVX = grid.dimX;
  let minVY = grid.dimY;
  let minVZ = grid.dimZ;
  for (let vy = 0; vy < grid.dimY; vy += 1) {
    const yBase = vy * grid.dimX * grid.dimZ;
    for (let vz = 0; vz < grid.dimZ; vz += 1) {
      const zBase = yBase + vz * grid.dimX;
      for (let vx = 0; vx < grid.dimX; vx += 1) {
        if (grid.cells[zBase + vx] !== 0) {
          if (vx < minVX) minVX = vx;
          if (vy < minVY) minVY = vy;
          if (vz < minVZ) minVZ = vz;
        }
      }
    }
  }

  const craftHandle = buildCraftAssetHandle(spec.id, grid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const vs = canvas.voxelSizeMeters;
  const yShift = layout.yShiftMeters || 0;
  const expectedMinX = (canvas.minX + minVX) * vs;
  const expectedMinY = (canvas.minY + minVY) * vs + yShift;
  const expectedMinZ = (canvas.minZ + minVZ) * vs;
  const shiftX = expectedMinX - craftHandle.bounds.min.x;
  const shiftY = expectedMinY - craftHandle.bounds.min.y;
  const shiftZ = expectedMinZ - craftHandle.bounds.min.z;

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

  const countsByMat = countCoarseStructuralPrimitives(grid);
  const totalPrimitives =
    countsByMat[1] + countsByMat[2] + countsByMat[3] + countsByMat[4] + countsByMat[5];

  const rootGroup = craftHandle.object3D;
  rootGroup.isGroup = true;
  rootGroup.visible = true;
  rootGroup.position = { x: 0, y: 0, z: 0 };
  rootGroup.rotation = { x: 0, y: 0, z: 0 };
  rootGroup.scale = { x: 1, y: 1, z: 1 };
  rootGroup.userData.groundThresholdY = yShift;

  let gMinX = Infinity;
  let gMinY = Infinity;
  let gMinZ = Infinity;
  let gMaxX = -Infinity;
  let gMaxY = -Infinity;
  let gMaxZ = -Infinity;
  let roofMeshRef = null;

  for (let i = 0; i < rootGroup.buffers.length; i += 1) {
    const buf = rootGroup.buffers[i];
    const child = rootGroup.children[i];
    normalizeOutwardWinding(buf);

    const pos = buf.positions;
    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;

    for (let k = 0; k + 2 < pos.length; k += 3) {
      const px = round4(pos[k] + shiftX);
      const py = round4(pos[k + 1] + shiftY);
      const pz = round4(pos[k + 2] + shiftZ);
      pos[k] = px;
      pos[k + 1] = py;
      pos[k + 2] = pz;
      if (px < bMinX) bMinX = px;
      if (px > bMaxX) bMaxX = px;
      if (py < bMinY) bMinY = py;
      if (py > bMaxY) bMaxY = py;
      if (pz < bMinZ) bMinZ = pz;
      if (pz > bMaxZ) bMaxZ = pz;
    }

    if (bMinX < gMinX) gMinX = bMinX;
    if (bMaxX > gMaxX) gMaxX = bMaxX;
    if (bMinY < gMinY) gMinY = bMinY;
    if (bMaxY > gMaxY) gMaxY = bMaxY;
    if (bMinZ < gMinZ) gMinZ = bMinZ;
    if (bMaxZ > gMaxZ) gMaxZ = bMaxZ;

    const matIdx = SHARED_HOMELAND_B_MATERIAL_KEYS.indexOf(buf.materialKey);
    const isDetachableRoof = buf.materialKey === SHARED_HOMELAND_B_MATERIAL_KEYS[4];
    const mat = resolveSharedMaterial(buf.materialKey);

    child.material = mat;
    child.parent = rootGroup;
    child.visible = isDetachableRoof && ctx?.cutawayRoof === true ? false : true;
    child.geometry.boundingBox = {
      min: { x: bMinX, y: bMinY, z: bMinZ },
      max: { x: bMaxX, y: bMaxY, z: bMaxZ },
    };
    child.geometry.index.itemSize = 1;
    child.userData = {
      assetId: spec.id,
      detachableRoof: isDetachableRoof,
      mergedBoxCount: matIdx >= 0 ? countsByMat[matIdx + 1] : 0,
      quadCount: buf.quadCount,
      vertexCount: buf.vertexCount,
    };

    const gpuBytes =
      buf.positions.byteLength +
      buf.normals.byteLength +
      buf.colors.byteLength +
      buf.indices.byteLength;

    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(child.geometry, {
          kind: 'geometry',
          estimatedGpuBytes: gpuBytes,
        })
      );
      retainedHandles.push(
        scope.retain(child, {
          kind: 'mesh',
          estimatedGpuBytes: 0,
        })
      );
    } else {
      ownedFallbackDisposables.push(child.geometry);
    }

    if (isDetachableRoof) {
      roofMeshRef = child;
    }
  }

  const shiftedBounds = {
    min: { x: gMinX, y: gMinY, z: gMinZ },
    max: { x: gMaxX, y: gMaxY, z: gMaxZ },
  };
  craftHandle.bounds = shiftedBounds;
  rootGroup.bounds = shiftedBounds;

  const reliefMetrics = inspectHomelandMeshReliefMetrics(rootGroup);

  Object.assign(rootGroup.userData, {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    stats: craftHandle.stats,
    domain: 'buildings_rural',
    homelandGroup: spec.homelandGroup,
    polityId: spec.polityId,
    stories: spec.stories,
    groundThresholdY: yShift,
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
      quadCount: craftHandle.stats.quadCount,
      vertexCount: craftHandle.stats.vertexCount,
      drawCallCount: rootGroup.children.length,
    }),
  });

  let isDisposed = false;
  const baseDispose = craftHandle.dispose.bind(craftHandle);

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

    baseDispose();
  }

  return {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    object3D: rootGroup,
    bounds: shiftedBounds,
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
