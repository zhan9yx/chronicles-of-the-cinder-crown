/**
 * @file src/content/packs/premises/premisesGreedyVoxelBuilder.js
 * Lazy micro-voxel greedy geometry builder, 6-neighborhood BFS zero-floating-voxel verifier,
 * cutaway roof/interior assembly, and deterministic ResourceScope disposal for leasable premises.
 */

import { SHARED_PREMISES_MATERIAL_KEYS } from './premisesBlueprintsData.js';

export const VOXEL_SIZE_METERS = 0.25;
export const FOUNDATION_SKIRT_MIN_Y = -2.2;
const FOUNDATION_MIN_VY = -9;

export const PART_WALL = 1;
export const PART_FLOOR = 2;
export const PART_TRIM = 3;
export const PART_ROOF = 4;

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
class MicroVoxelGrid3D {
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
 * Computes deterministic spatial & signboard geometry metrics from a blueprint spec.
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
  const doorVoxW = Math.max(6, Math.round(spec.doorClearWidthM / VOXEL_SIZE_METERS));
  const doorHalfVox = Math.floor(doorVoxW * 0.5);
  const doorVoxH = Math.max(10, Math.round(spec.doorClearHeightM / VOXEL_SIZE_METERS));

  const partitionIz = Math.max(
    -halfVoxZ + 4,
    Math.min(halfVoxZ - 6, Math.round(halfVoxZ * spec.partitionRatioZ))
  );

  const plaqueIx = Math.max(-halfVoxX + 2, -doorHalfVox - 3);
  const signboardLocalOffset = Object.freeze({
    x: Math.round((plaqueIx + 0.5) * VOXEL_SIZE_METERS * 1000) / 1000,
    y: 1.5,
    z: Math.round((halfVoxZ + 1.5) * VOXEL_SIZE_METERS * 1000) / 1000,
  });

  const primaryWorkstationPos = Object.freeze({
    x: Math.round((Math.max(-halfVoxX + 2, -6) + 1.5) * VOXEL_SIZE_METERS * 1000) / 1000,
    y: 0,
    z: Math.round((partitionIz + 3.5) * VOXEL_SIZE_METERS * 1000) / 1000,
  });

  const chimneyExtraVox = spec.hasChimney ? 2 : 0;
  const topVoxY = totalWallVox + spec.roofSteps + chimneyExtraVox;
  const maxHeightM = Math.round(topVoxY * VOXEL_SIZE_METERS * 1000) / 1000;

  const bounds = Object.freeze({
    min: Object.freeze({
      x: Math.round((-halfVoxX - 1) * VOXEL_SIZE_METERS * 1000) / 1000,
      y: FOUNDATION_SKIRT_MIN_Y,
      z: Math.round((-halfVoxZ - 1) * VOXEL_SIZE_METERS * 1000) / 1000,
    }),
    max: Object.freeze({
      x: Math.round((halfVoxX + 1) * VOXEL_SIZE_METERS * 1000) / 1000,
      y: maxHeightM,
      z: Math.round((halfVoxZ + 2) * VOXEL_SIZE_METERS * 1000) / 1000,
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
    maxHeightM,
    bounds,
  };
}

/**
 * Stamps the complete architectural micro-voxel grid for a leasable premises blueprint:
 * - -2.2m stepped foundation skirt (and optional wine cellar vault)
 * - Interior checkerboard placement floor + doorway stone/metal thresholds
 * - Exterior walls with wide front doorway (>= 1.25m) and framed windows
 * - Interior room partition wall with doorway and workstation plinths
 * - Second-story slab and connected stepped staircase for 2-story premises
 * - Front lease/shop-name wooden signboard and cantilever bracket
 * - Detachable stepped gable/hipped/skylight roof and optional chimney
 */
export function stampPremisesVoxelGrid(spec, options = {}) {
  const layout = computePremisesSpatialLayout(spec);
  const prosperityKey = PROSPERITY_SHADE_FACTORS[options.prosperityState]
    ? options.prosperityState
    : 'flourishing';
  const shade = PROSPERITY_SHADE_FACTORS[prosperityKey];

  const pal = {
    foundation: modulateHexColor(spec.palette.foundationHex, shade),
    foundationAlt: modulateHexColor(spec.palette.foundationAltHex, shade),
    wallPrimary: modulateHexColor(spec.palette.wallPrimaryHex, shade),
    wallSecondary: modulateHexColor(spec.palette.wallSecondaryHex, shade),
    timberFrame: modulateHexColor(spec.palette.timberFrameHex, shade),
    floorTileA: modulateHexColor(spec.palette.floorTileAHex, shade),
    floorTileB: modulateHexColor(spec.palette.floorTileBHex, shade),
    threshold: modulateHexColor(spec.palette.thresholdHex, shade),
    roofMain: modulateHexColor(spec.palette.roofMainHex, shade),
    roofRidge: modulateHexColor(spec.palette.roofRidgeHex, shade),
    plaqueWood: modulateHexColor(spec.palette.plaqueWoodHex, shade),
    plaqueBracket: modulateHexColor(spec.palette.plaqueBracketHex, shade),
  };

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
  } = layout;

  const grid = new MicroVoxelGrid3D(
    -halfVoxX - 1,
    halfVoxX,
    FOUNDATION_MIN_VY,
    topVoxY,
    -halfVoxZ - 1,
    halfVoxZ + 1
  );

  // 1. Stepped -2.2m masonry foundation skirt & sub-floor core
  grid.fillBox(
    -halfVoxX,
    FOUNDATION_MIN_VY,
    -halfVoxZ,
    halfVoxX - 1,
    -5,
    halfVoxZ - 1,
    PART_WALL,
    pal.foundationAlt
  );
  grid.fillBox(
    -halfVoxX,
    -4,
    -halfVoxZ,
    halfVoxX - 1,
    -1,
    halfVoxZ - 1,
    PART_WALL,
    pal.foundation
  );

  // Four stepped corner foundation buttress piers grounded down to FOUNDATION_MIN_VY
  const buttressCorners = [
    [-halfVoxX - 1, -halfVoxZ - 1, -halfVoxX, -halfVoxZ],
    [halfVoxX - 1, -halfVoxZ - 1, halfVoxX, -halfVoxZ],
    [-halfVoxX - 1, halfVoxZ - 1, -halfVoxX, halfVoxZ],
    [halfVoxX - 1, halfVoxZ - 1, halfVoxX, halfVoxZ],
  ];
  for (const [bx0, bz0, bx1, bz1] of buttressCorners) {
    grid.fillBox(bx0, FOUNDATION_MIN_VY, bz0, bx1, -2, bz1, PART_WALL, pal.foundationAlt);
  }

  // Optional vaulted wine cellar inside foundation (for suburban vineyard manor)
  if (spec.hasCellarVault) {
    const cx0 = -halfVoxX + 4;
    const cx1 = halfVoxX - 5;
    const cz0 = -halfVoxZ + 4;
    const cz1 = partitionIz - 1;
    if (cx1 > cx0 + 2 && cz1 > cz0 + 2) {
      grid.carveBox(cx0, -7, cz0, cx1, -2, cz1);
      grid.fillBox(cx0, -8, cz0, cx1, -8, cz1, PART_FLOOR, pal.floorTileB);
      grid.fillBox(cx0 + 1, -7, cz0 + 1, cx0 + 3, -6, cz0 + 2, PART_TRIM, pal.timberFrame);
    }
  }

  // 2. Interior ground-level checkerboard floor (vy = -1, top surface y = 0.0m)
  const checkerVox = Math.max(
    4,
    Math.round(((spec.checkerStepCells || 2) * spec.cellSizeM) / VOXEL_SIZE_METERS)
  );
  for (let iz = -halfVoxZ + 1; iz <= halfVoxZ - 2; iz += 1) {
    const tz = Math.floor((iz + halfVoxZ - 1) / checkerVox);
    for (let ix = -halfVoxX + 1; ix <= halfVoxX - 2; ix += 1) {
      const tx = Math.floor((ix + halfVoxX - 1) / checkerVox);
      const tileHex = ((tx + tz) & 1) === 0 ? pal.floorTileA : pal.floorTileB;
      grid.set(ix, -1, iz, PART_FLOOR, tileHex);
    }
  }

  // 3. Exterior perimeter walls (vy = 0 .. totalWallVox - 1)
  for (let vy = 0; vy < totalWallVox; vy += 1) {
    const isBeltBeam = vy === storyVox - 1 || vy === totalWallVox - 1;
    const wallHex = isBeltBeam
      ? pal.timberFrame
      : vy <= 1
        ? pal.wallSecondary
        : pal.wallPrimary;

    grid.fillBox(-halfVoxX, vy, halfVoxZ - 1, halfVoxX - 1, vy, halfVoxZ - 1, PART_WALL, wallHex);
    grid.fillBox(-halfVoxX, vy, -halfVoxZ, halfVoxX - 1, vy, -halfVoxZ, PART_WALL, wallHex);
    grid.fillBox(-halfVoxX, vy, -halfVoxZ, -halfVoxX, vy, halfVoxZ - 1, PART_WALL, wallHex);
    grid.fillBox(halfVoxX - 1, vy, -halfVoxZ, halfVoxX - 1, vy, halfVoxZ - 1, PART_WALL, wallHex);
  }

  // Corner vertical timber/quoin pillars
  const wallCorners = [
    [-halfVoxX, -halfVoxZ],
    [halfVoxX - 1, -halfVoxZ],
    [-halfVoxX, halfVoxZ - 1],
    [halfVoxX - 1, halfVoxZ - 1],
  ];
  for (const [cx, cz] of wallCorners) {
    grid.fillBox(cx, 0, cz, cx, totalWallVox - 1, cz, PART_WALL, pal.timberFrame);
  }

  // 4. Front main doorway cutout + timber doorframe + stone threshold
  grid.carveBox(-doorHalfVox, 0, halfVoxZ - 1, doorHalfVox - 1, doorVoxH - 1, halfVoxZ - 1);
  grid.fillBox(-doorHalfVox - 1, 0, halfVoxZ - 1, -doorHalfVox - 1, doorVoxH, halfVoxZ - 1, PART_WALL, pal.timberFrame);
  grid.fillBox(doorHalfVox, 0, halfVoxZ - 1, doorHalfVox, doorVoxH, halfVoxZ - 1, PART_WALL, pal.timberFrame);
  grid.fillBox(-doorHalfVox - 1, doorVoxH, halfVoxZ - 1, doorHalfVox, doorVoxH, halfVoxZ - 1, PART_WALL, pal.timberFrame);
  grid.fillBox(-doorHalfVox, -1, halfVoxZ - 1, doorHalfVox - 1, -1, halfVoxZ - 1, PART_FLOOR, pal.threshold);
  grid.fillBox(-doorHalfVox, FOUNDATION_MIN_VY, halfVoxZ, doorHalfVox - 1, -1, halfVoxZ, PART_FLOOR, pal.threshold);

  // 5. Framed side windows (and 2nd story facade windows) with solid piers and lintels
  const winZFront = Math.min(halfVoxZ - 4, partitionIz + 5);
  const winZBack = Math.max(-halfVoxZ + 3, partitionIz - 5);
  for (let s = 0; s < spec.stories; s += 1) {
    const baseVy = s * storyVox;
    const winY0 = baseVy + 4;
    const winY1 = Math.min(baseVy + storyVox - 3, baseVy + 7);
    if (winY1 > winY0) {
      if (winZFront - 1 > partitionIz + 1 && winZFront + 1 < halfVoxZ - 2) {
        grid.carveBox(-halfVoxX, winY0, winZFront - 1, -halfVoxX, winY1, winZFront + 1);
        grid.carveBox(halfVoxX - 1, winY0, winZFront - 1, halfVoxX - 1, winY1, winZFront + 1);
      }
      if (winZBack - 1 > -halfVoxZ + 2 && winZBack + 1 < partitionIz - 1) {
        grid.carveBox(-halfVoxX, winY0, winZBack - 1, -halfVoxX, winY1, winZBack + 1);
        grid.carveBox(halfVoxX - 1, winY0, winZBack - 1, halfVoxX - 1, winY1, winZBack + 1);
      }
      if (s === 1) {
        grid.carveBox(-2, winY0, halfVoxZ - 1, 1, winY1, halfVoxZ - 1);
      }
    }
  }

  // 6. Interior room partition wall(s) + interior doorway + threshold
  const innerDoorX0 = -3;
  const innerDoorX1 = 2; // 6 voxels = 1.50m clear width (>= 1.25m)
  const innerDoorH = 9;  // 9 voxels = 2.25m clear height
  for (let s = 0; s < spec.stories; s += 1) {
    const baseVy = s * storyVox;
    const topStoryVy = baseVy + storyVox - 1;
    grid.fillBox(
      -halfVoxX + 1,
      baseVy,
      partitionIz,
      halfVoxX - 2,
      topStoryVy,
      partitionIz,
      PART_WALL,
      pal.wallSecondary
    );
    grid.fillBox(
      -halfVoxX + 1,
      topStoryVy,
      partitionIz,
      halfVoxX - 2,
      topStoryVy,
      partitionIz,
      PART_WALL,
      pal.timberFrame
    );
    grid.carveBox(innerDoorX0, baseVy, partitionIz, innerDoorX1, baseVy + innerDoorH - 1, partitionIz);
    grid.fillBox(innerDoorX0 - 1, baseVy, partitionIz, innerDoorX0 - 1, baseVy + innerDoorH, partitionIz, PART_WALL, pal.timberFrame);
    grid.fillBox(innerDoorX1 + 1, baseVy, partitionIz, innerDoorX1 + 1, baseVy + innerDoorH, partitionIz, PART_WALL, pal.timberFrame);
    grid.fillBox(innerDoorX0 - 1, baseVy + innerDoorH, partitionIz, innerDoorX1 + 1, baseVy + innerDoorH, partitionIz, PART_WALL, pal.timberFrame);
  }
  grid.fillBox(innerDoorX0, -1, partitionIz, innerDoorX1, -1, partitionIz, PART_FLOOR, pal.threshold);

  // 7. Primary front-hall counter/workstation plinth & rear workroom bench anchor (PART_TRIM)
  const wsIx0 = Math.max(-halfVoxX + 2, -6);
  const wsFrontIz = Math.min(halfVoxZ - 4, partitionIz + 3);
  grid.fillBox(wsIx0, 0, wsFrontIz, wsIx0 + 2, 0, wsFrontIz + 1, PART_TRIM, pal.timberFrame);
  grid.set(wsIx0 + 1, 1, wsFrontIz, PART_TRIM, pal.plaqueWood);

  const wsBackIz = Math.max(-halfVoxZ + 2, partitionIz - 3);
  grid.fillBox(wsIx0, 0, wsBackIz, wsIx0 + 2, 0, wsBackIz + 1, PART_TRIM, pal.plaqueBracket);
  grid.set(wsIx0, 1, wsBackIz, PART_TRIM, pal.plaqueWood);

  // 8. Second-story checkerboard floor slab + connected stepped staircase (for stories === 2)
  if (spec.stories >= 2) {
    const upperFloorVy = storyVox - 1;
    for (let iz = -halfVoxZ + 1; iz <= halfVoxZ - 2; iz += 1) {
      if (iz === partitionIz) continue;
      const tz = Math.floor((iz + halfVoxZ - 1) / checkerVox);
      for (let ix = -halfVoxX + 1; ix <= halfVoxX - 2; ix += 1) {
        const tx = Math.floor((ix + halfVoxX - 1) / checkerVox);
        const tileHex = ((tx + tz) & 1) === 0 ? pal.floorTileA : pal.floorTileB;
        grid.set(ix, upperFloorVy, iz, PART_FLOOR, tileHex);
      }
    }
    grid.fillBox(innerDoorX0, upperFloorVy, partitionIz, innerDoorX1, upperFloorVy, partitionIz, PART_FLOOR, pal.threshold);

    const stairX0 = halfVoxX - 4;
    const stairX1 = halfVoxX - 2;
    const numSteps = Math.min(storyVox - 1, Math.max(6, halfVoxZ - 3 - (partitionIz + 1)));
    const stairZStart = partitionIz + 2;
    const stairZEnd = stairZStart + numSteps - 1;
    grid.carveBox(stairX0, upperFloorVy, stairZStart, stairX1, upperFloorVy, stairZEnd);

    for (let stepIdx = 0; stepIdx < numSteps; stepIdx += 1) {
      const iz = stairZStart + (numSteps - 1 - stepIdx);
      const stepTopVy = Math.min(
        upperFloorVy,
        Math.max(0, Math.round(((stepIdx + 1) * upperFloorVy) / numSteps))
      );
      grid.fillBox(stairX0, 0, iz, stairX1, stepTopVy, iz, PART_FLOOR, pal.timberFrame);
    }
    grid.fillBox(stairX0, upperFloorVy, partitionIz + 1, stairX1, upperFloorVy, partitionIz + 1, PART_FLOOR, pal.threshold);
  }

  // 9. Front wooden lease/shop-name plaque & iron/timber cantilever bracket (premises_lease_plaque)
  grid.fillBox(plaqueIx, 6, halfVoxZ - 1, plaqueIx, 7, halfVoxZ - 1, PART_TRIM, pal.plaqueBracket);
  grid.fillBox(plaqueIx - 1, 7, halfVoxZ + 1, plaqueIx + 1, 7, halfVoxZ + 1, PART_TRIM, pal.plaqueBracket);
  grid.set(plaqueIx, 7, halfVoxZ, PART_TRIM, pal.plaqueBracket);
  grid.set(plaqueIx, 6, halfVoxZ, PART_TRIM, pal.plaqueBracket);
  grid.fillBox(plaqueIx - 1, 5, halfVoxZ + 1, plaqueIx + 1, 6, halfVoxZ + 1, PART_TRIM, pal.plaqueWood);

  // 10. Detachable stepped cutaway roof (PART_ROOF) + gable end masonry support
  const roofSteps = spec.roofSteps;
  if (spec.roofStyle === 'gable_pitched') {
    for (let r = 0; r < roofSteps; r += 1) {
      const vy = totalWallVox + r;
      const xLeft = -halfVoxX - 1 + r * 2;
      const xRight = halfVoxX - r * 2;
      if (xLeft > xRight) break;

      if (r === roofSteps - 1 || xRight - xLeft <= 3) {
        grid.fillBox(xLeft, vy, -halfVoxZ - 1, xRight, vy, halfVoxZ, PART_ROOF, pal.roofRidge);
      } else {
        grid.fillBox(xLeft, vy, -halfVoxZ - 1, xLeft + 2, vy, halfVoxZ, PART_ROOF, pal.roofMain);
        grid.fillBox(xRight - 2, vy, -halfVoxZ - 1, xRight, vy, halfVoxZ, PART_ROOF, pal.roofMain);
        const gx0 = Math.max(-halfVoxX, xLeft + 1);
        const gx1 = Math.min(halfVoxX - 1, xRight - 1);
        if (gx1 >= gx0) {
          grid.fillBox(gx0, vy, halfVoxZ - 1, gx1, vy, halfVoxZ - 1, PART_WALL, pal.wallPrimary);
          grid.fillBox(gx0, vy, -halfVoxZ, gx1, vy, -halfVoxZ, PART_WALL, pal.wallPrimary);
        }
      }
    }
  } else {
    for (let r = 0; r < roofSteps; r += 1) {
      const vy = totalWallVox + r;
      const x0 = -halfVoxX - 1 + r * 2;
      const x1 = halfVoxX - r * 2;
      const z0 = -halfVoxZ - 1 + r * 2;
      const z1 = halfVoxZ - r * 2;
      if (x0 > x1 || z0 > z1) break;

      const isTopCourse = r === roofSteps - 1 || x1 - x0 <= 4 || z1 - z0 <= 4;
      if (isTopCourse) {
        if (spec.roofStyle === 'skylight_pavilion' && x1 - x0 >= 4 && z1 - z0 >= 4) {
          grid.fillBox(x0, vy, z0, x1, vy, z0 + 1, PART_ROOF, pal.roofRidge);
          grid.fillBox(x0, vy, z1 - 1, x1, vy, z1, PART_ROOF, pal.roofRidge);
          grid.fillBox(x0, vy, z0, x0 + 1, vy, z1, PART_ROOF, pal.roofRidge);
          grid.fillBox(x1 - 1, vy, z0, x1, vy, z1, PART_ROOF, pal.roofRidge);
        } else {
          grid.fillBox(x0, vy, z0, x1, vy, z1, PART_ROOF, pal.roofRidge);
        }
      } else {
        grid.fillBox(x0, vy, z0, x1, vy, z0 + 2, PART_ROOF, pal.roofMain);
        grid.fillBox(x0, vy, z1 - 2, x1, vy, z1, PART_ROOF, pal.roofMain);
        grid.fillBox(x0, vy, z0 + 2, x0 + 2, vy, z1 - 2, PART_ROOF, pal.roofMain);
        grid.fillBox(x1 - 2, vy, z0 + 2, x1, vy, z1 - 2, PART_ROOF, pal.roofMain);
      }
    }
  }

  // 11. Optional masonry hearth/blast-furnace chimney stack anchored from rear wall up through roof
  if (spec.hasChimney) {
    const chX0 = halfVoxX - 4;
    const chX1 = halfVoxX - 3;
    const chZ0 = -halfVoxZ;
    const chZ1 = -halfVoxZ + 1;
    const chTopVy = totalWallVox + roofSteps + 1;
    grid.fillBox(chX0, 0, chZ0, chX1, chTopVy, chZ1, PART_WALL, pal.foundation);
  }

  return { grid, layout };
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

/**
 * Greedily merges contiguous voxels of identical (part, colorHex) into maximal 3D boxes.
 */
export function greedyMerge3DBoxesForPart(grid, targetPart) {
  const consumed = new Uint8Array(grid.parts.length);
  const boxes = [];

  for (let iy = grid.minY; iy <= grid.maxY; iy += 1) {
    for (let iz = grid.minZ; iz <= grid.maxZ; iz += 1) {
      for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
        const startIdx = grid.index(ix, iy, iz);
        if (consumed[startIdx] !== 0 || grid.parts[startIdx] !== targetPart) {
          continue;
        }
        const colorHex = grid.colors[startIdx];

        let ix1 = ix;
        while (ix1 + 1 <= grid.maxX) {
          const nextIdx = grid.index(ix1 + 1, iy, iz);
          if (
            consumed[nextIdx] !== 0 ||
            grid.parts[nextIdx] !== targetPart ||
            grid.colors[nextIdx] !== colorHex
          ) {
            break;
          }
          ix1 += 1;
        }

        let iz1 = iz;
        outerZ: while (iz1 + 1 <= grid.maxZ) {
          for (let tx = ix; tx <= ix1; tx += 1) {
            const nextIdx = grid.index(tx, iy, iz1 + 1);
            if (
              consumed[nextIdx] !== 0 ||
              grid.parts[nextIdx] !== targetPart ||
              grid.colors[nextIdx] !== colorHex
            ) {
              break outerZ;
            }
          }
          iz1 += 1;
        }

        let iy1 = iy;
        outerY: while (iy1 + 1 <= grid.maxY) {
          for (let tz = iz; tz <= iz1; tz += 1) {
            for (let tx = ix; tx <= ix1; tx += 1) {
              const nextIdx = grid.index(tx, iy1 + 1, tz);
              if (
                consumed[nextIdx] !== 0 ||
                grid.parts[nextIdx] !== targetPart ||
                grid.colors[nextIdx] !== colorHex
              ) {
                break outerY;
              }
            }
          }
          iy1 += 1;
        }

        for (let ty = iy; ty <= iy1; ty += 1) {
          for (let tz = iz; tz <= iz1; tz += 1) {
            for (let tx = ix; tx <= ix1; tx += 1) {
              consumed[grid.index(tx, ty, tz)] = 1;
            }
          }
        }

        boxes.push({
          ix0: ix,
          iy0: iy,
          iz0: iz,
          ix1,
          iy1,
          iz1,
          part: targetPart,
          colorHex,
        });
      }
    }
  }

  return boxes;
}

function isFaceFullyOccluded(grid, box, faceDir) {
  const boxIsRoof = box.part === PART_ROOF;
  const canOccludeWith = (neighborPart) => {
    if (neighborPart === 0) return false;
    if (!boxIsRoof && neighborPart === PART_ROOF) return false;
    if (boxIsRoof && neighborPart !== PART_ROOF) return false;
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
      roughness: 0.88,
      metalness: 0.06,
    });
  }
  return {
    isMaterial: true,
    name: key,
    vertexColors: true,
    roughness: 0.88,
    metalness: 0.06,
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
 * Precomputes exact deterministic greedy primitive and vertex budgets for a blueprint spec.
 */
export function auditBlueprintVoxelMetrics(spec) {
  const { grid, layout } = stampPremisesVoxelGrid(spec, { prosperityState: 'flourishing' });
  const connectivity = verifyZeroFloatingVoxels6N(grid);
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[premisesGreedyVoxelBuilder] Floating voxels detected in "${spec.id}": ${connectivity.floatingVoxelCount}`
    );
  }

  const wallBoxes = greedyMerge3DBoxesForPart(grid, PART_WALL);
  const floorBoxes = greedyMerge3DBoxesForPart(grid, PART_FLOOR);
  const trimBoxes = greedyMerge3DBoxesForPart(grid, PART_TRIM);
  const roofBoxes = greedyMerge3DBoxesForPart(grid, PART_ROOF);

  const wallBuf = buildBuffersFromGreedyBoxes(grid, wallBoxes);
  const floorBuf = buildBuffersFromGreedyBoxes(grid, floorBoxes);
  const trimBuf = buildBuffersFromGreedyBoxes(grid, trimBoxes);
  const roofBuf = buildBuffersFromGreedyBoxes(grid, roofBoxes);

  return {
    layout,
    connectivity,
    totalMergedPrimitives:
      wallBoxes.length + floorBoxes.length + trimBoxes.length + roofBoxes.length,
    totalVertices:
      wallBuf.vertexCount + floorBuf.vertexCount + trimBuf.vertexCount + roofBuf.vertexCount,
    totalQuads:
      wallBuf.quadCount + floorBuf.quadCount + trimBuf.quadCount + roofBuf.quadCount,
    drawCalls: 4,
  };
}

/**
 * Lazily builds the cutaway-ready micro-voxel 3D visual hierarchy for a leasable premises entry,
 * enforces 6-neighborhood BFS zero-floating-voxel connectivity, tracks GPU resources in ctx.scope,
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

  const partSpecs = [
    {
      part: PART_WALL,
      name: `${spec.id}_walls_and_foundation`,
      cutawayLayer: 'walls',
      detachableRoof: false,
      material: matWall,
    },
    {
      part: PART_FLOOR,
      name: `${spec.id}_interior_checker_floor`,
      cutawayLayer: 'floor',
      detachableRoof: false,
      material: matFloor,
    },
    {
      part: PART_TRIM,
      name: `${spec.id}_lease_plaque_and_trim`,
      cutawayLayer: 'trim',
      detachableRoof: false,
      material: matTrim,
    },
    {
      part: PART_ROOF,
      name: `${spec.id}_cutaway_detachable_roof`,
      cutawayLayer: 'roof',
      detachableRoof: true,
      material: matTrim,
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
    if (ps.part === PART_TRIM) {
      signboardMeshRef = mesh;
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
    interiorGridSpec: {
      gridW: spec.gridW,
      gridD: spec.gridD,
      cellSizeM: spec.cellSizeM,
      ceilingH: spec.ceilingH,
    },
    signboardLocalOffset: layout.signboardLocalOffset,
    cutawayRoofActive: Boolean(ctx?.cutawayRoof),
    setRoofCutaway(hidden) {
      const flag = Boolean(hidden);
      this.cutawayRoofActive = flag;
      if (roofMeshRef) {
        roofMeshRef.visible = !flag;
      }
    },
    roofMesh: roofMeshRef,
    signboardMesh: signboardMeshRef,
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
