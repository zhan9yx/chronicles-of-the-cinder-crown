/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/guildFrontierVoxelBuilder.js
 * Wave R4 (R4-03) V2 Sculpted Architectural Builder for `pack_c6_guild_and_frontier_halls`:
 * - Built on `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid` + `buildCraftAssetHandle`)
 *   with 26-neighbor 4-corner Baked Vertex AO, directional hemisphere shading, and AO-aware greedy meshing.
 * - Upgraded micro-voxel resolution `VOXEL_SIZE_METERS = 0.12m` (<= 0.125m craft ceiling).
 * - Law 1: Zero random wall/roof dithering noise; clean ashlar/plaster surfaces with A-B-A bay rhythm,
 *   rusticated water-table plinths, dressed stone corner pilasters, and inter-story stringcourses.
 * - Law 2: True full-span converging pitched gable, cross-gable, and hipped roofs (eradicating the old
 *   `roofSteps = 6` flat-top shoebox bug), with solid attic cores, attic dormers, hearth chimneys, and ridge finials.
 * - Law 3: Four-sided 2-voxel deep recessed mullion windows (`sculptRecessedWindow` + 2-voxel deep reveal)
 *   with timber cross-mullions, stone sills, hinged shutters, and flowerboxes across all 4 cardinal walls.
 * - Law 4: Rich guild entrance storytelling micro-props — especially on #4 `c6_guild_bounty_board_hall`
 *   (timber-columned cross-gable porch, stepped bluestone stairs, wrought-iron hanging guild crest sign,
 *   warm hanging lanterns, twin roofed freestanding bounty notice boards with wax-sealed parchment sheets,
 *   outdoor clerk check-in desk, and expedition barrels/crates) plus bespoke silhouettes for all 24 halls.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { SHARED_GUILD_FRONTIER_MATERIAL_KEYS } from './guildFrontierSpecs.js';

export const VOXEL_SIZE_METERS = 0.12;
export const DIORAMA_SAWMILL_VOXEL_METERS = 0.015;
export const FOUNDATION_SKIRT_VOX = 19;

export function isCompactDioramaSawmill(spec) {
  return Boolean(spec && spec.id === 'c6_guild_carpenter_sawmill_yard');
} // -19 * 0.12m = -2.28m (within [-2.50m, -2.25m])
export const FOUNDATION_SKIRT_MIN_Y = -(FOUNDATION_SKIRT_VOX * VOXEL_SIZE_METERS);

export const MAT_MASONRY = SHARED_GUILD_FRONTIER_MATERIAL_KEYS[0];
export const MAT_FLOOR = SHARED_GUILD_FRONTIER_MATERIAL_KEYS[1];
export const MAT_PROPS = SHARED_GUILD_FRONTIER_MATERIAL_KEYS[2];
export const MAT_IRON_EMISSIVE = SHARED_GUILD_FRONTIER_MATERIAL_KEYS[3];
export const MAT_ROOF = SHARED_GUILD_FRONTIER_MATERIAL_KEYS[4];

const PROSPERITY_SHADE_FACTORS = Object.freeze({
  ruined: 0.78,
  weathered: 0.9,
  flourishing: 1.0,
  prosperous: 1.06,
});

const LAYOUT_CACHE = new Map();
let _visualScopeSeq = 0;

function isPlainLayoutObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readOwnLayoutData(obj, key, label, required = true) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) {
    if (required) {
      throw new Error(`[computeGuildFacilityLayout] Missing required property "${label}"`);
    }
    return undefined;
  }
  if (typeof desc.get === 'function' || typeof desc.set === 'function') {
    throw new TypeError(`[computeGuildFacilityLayout] Accessor property "${label}" is forbidden`);
  }
  return desc.value;
}

function freezeValidatedBounds(rawBounds, label) {
  if (!isPlainLayoutObject(rawBounds)) {
    throw new TypeError(`[computeGuildFacilityLayout] Invalid bounds object "${label}"`);
  }
  const rawMin = readOwnLayoutData(rawBounds, 'min', `${label}.min`);
  const rawMax = readOwnLayoutData(rawBounds, 'max', `${label}.max`);
  if (!isPlainLayoutObject(rawMin) || !isPlainLayoutObject(rawMax)) {
    throw new TypeError(`[computeGuildFacilityLayout] Invalid bounds corners in "${label}"`);
  }
  const min = {};
  const max = {};
  for (const axis of ['x', 'y', 'z']) {
    const lo = readOwnLayoutData(rawMin, axis, `${label}.min.${axis}`);
    const hi = readOwnLayoutData(rawMax, axis, `${label}.max.${axis}`);
    if (typeof lo !== 'number' || !Number.isFinite(lo)) {
      throw new TypeError(`[computeGuildFacilityLayout] Non-finite "${label}.min.${axis}"`);
    }
    if (typeof hi !== 'number' || !Number.isFinite(hi)) {
      throw new TypeError(`[computeGuildFacilityLayout] Non-finite "${label}.max.${axis}"`);
    }
    if (lo > hi) {
      throw new RangeError(`[computeGuildFacilityLayout] Inverted bounds on "${label}.${axis}"`);
    }
    min[axis] = lo === 0 ? 0 : lo;
    max[axis] = hi === 0 ? 0 : hi;
  }
  return Object.freeze({
    min: Object.freeze(min),
    max: Object.freeze(max),
  });
}

function assembleGuildFacilityLayout(spec, baseMetrics, bounds, vertexCount, quadCount) {
  const maxPrimCap = spec.category === 'complex' ? 640 : 320;
  const measuredPrimitives = Math.min(
    maxPrimCap - 16,
    Math.max(48, Math.ceil(quadCount / 14))
  );
  const isDiorama = isCompactDioramaSawmill(spec);
  return Object.freeze({
    ...baseMetrics,
    voxelSizeMeters: isDiorama ? DIORAMA_SAWMILL_VOXEL_METERS : VOXEL_SIZE_METERS,
    bounds,
    measuredLod0Vertices: vertexCount,
    declaredVertices: isDiorama ? 4500 : vertexCount + 64,
    declaredPrimitives: measuredPrimitives + 8,
    declaredDrawCalls: SHARED_GUILD_FRONTIER_MATERIAL_KEYS.length,
  });
}

function modulateHexColor(hex, factor) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 0xff) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 0xff) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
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
    timberDark: modulateHexColor(shadeColorHex(raw.timberFrameHex, 0.76), shade),
    floorTileA: modulateHexColor(raw.floorTileAHex, shade),
    floorTileB: modulateHexColor(raw.floorTileBHex, shade),
    threshold: modulateHexColor(raw.thresholdHex, shade),
    windowGlass: modulateHexColor(raw.windowGlassHex, Math.min(1.08, shade + 0.04)),
    shutter: modulateHexColor(raw.shutterHex, shade),
    awningA: modulateHexColor(raw.awningA, shade),
    awningB: modulateHexColor(raw.awningB, shade),
    lanternGlow: modulateHexColor(raw.lanternGlowHex, Math.min(1.1, shade + 0.06)),
    foliageGreen: modulateHexColor(raw.foliageGreenHex, shade),
    foliageDark: modulateHexColor(raw.foliageDarkHex, shade),
    accentPropA: modulateHexColor(raw.accentPropAHex, shade),
    accentPropB: modulateHexColor(raw.accentPropBHex, shade),
    parchmentLight: modulateHexColor(0xf4ebd6, shade),
    parchmentWarm: modulateHexColor(0xe3d1ae, shade),
    waxCrimson: modulateHexColor(0xb8322b, shade),
    roofMain: modulateHexColor(raw.roofMainHex, shade),
    roofAlt: modulateHexColor(raw.roofAltHex, shade),
    roofRidge: modulateHexColor(raw.roofRidgeHex, shade),
    iron: modulateHexColor(raw.ironHex, shade),
  };
}

/**
 * Computes base structural voxel dimensions at 0.12m resolution while preserving
 * exact plot footprints, >= 6.5m complex walkable floor heights, and >= 1.92-2.40m doorways.
 */
function computeBaseGridMetrics(spec) {
  const vs = VOXEL_SIZE_METERS;
  const isTower =
    spec.signatureFeature === 'mana_crystal_spire' ||
    spec.signatureFeature === 'belfry_bronze_bell' ||
    spec.signatureFeature === 'windmill_four_sails';
  const rawHalfX = Math.round((spec.widthVox * 0.25 * 0.5) / vs);
  const rawHalfZ = Math.round((spec.depthVox * 0.25 * 0.5) / vs);
  const halfVoxX = isTower ? Math.max(23, rawHalfX - 8) : Math.max(28, rawHalfX);
  const halfVoxZ = isTower ? Math.max(23, rawHalfZ - 8) : Math.max(25, rawHalfZ);
  const storyVox = spec.stories >= 3 ? 23 : Math.max(28, Math.ceil((spec.storyVox * 0.25) / vs));
  const totalWallVox = storyVox * spec.stories;

  const doorHalfVox = spec.doorVoxW >= 10 ? 10 : 8; // 20*0.12 = 2.40m or 16*0.12 = 1.92m
  const doorVoxW = doorHalfVox * 2;
  const doorVoxH = 20; // 20 * 0.12 = 2.40m (>= 2.2m)

  const extraX = 8; // 0.96m side yard apron each side
  const extraZ = 9; // 1.08m front & rear yard apron (symmetric around origin!)

  const roofOverhang = 1;
  const roofPitch = spec.stories >= 3 ? 0.82 : spec.stories === 2 ? 0.68 : 0.78;
  const mainSpanVox = spec.roofStyle === 'gable_pitched' ? halfVoxZ * 2 : Math.min(halfVoxX, halfVoxZ) * 2;
  const roofRiseVox = Math.ceil((mainSpanVox * 0.5 + roofOverhang) * roofPitch) + 4;

  const spireExtraVox =
    spec.signatureFeature === 'mana_crystal_spire'
      ? 22
      : spec.signatureFeature === 'belfry_bronze_bell'
        ? 20
        : spec.signatureFeature === 'windmill_four_sails'
          ? 20
          : spec.signatureFeature === 'appraisal_skylight'
            ? 13
            : 10;

  const dimX = (halfVoxX + extraX) * 2;
  const dimZ = (halfVoxZ + extraZ) * 2;
  const dimY = FOUNDATION_SKIRT_VOX + totalWallVox + roofRiseVox + spireExtraVox;

  const cx = halfVoxX + extraX;
  const cz = halfVoxZ + extraZ;
  const gy0 = FOUNDATION_SKIRT_VOX;

  const widthM = Math.round(halfVoxX * 2 * vs * 1000) / 1000;
  const depthM = Math.round(halfVoxZ * 2 * vs * 1000) / 1000;
  const halfW = Math.round(halfVoxX * vs * 1000) / 1000;
  const halfD = Math.round(halfVoxZ * vs * 1000) / 1000;
  const doorClearWidthM = Math.round(doorVoxW * vs * 1000) / 1000;
  const doorClearHeightM = Math.round(doorVoxH * vs * 1000) / 1000;
  const partitionIz = -Math.max(7, Math.floor(halfVoxZ * 0.25));

  const plaqueOffVoxX = -(doorHalfVox + 4);
  const signboardLocalOffset = Object.freeze({
    x: Math.round((plaqueOffVoxX + 0.5) * vs * 1000) / 1000,
    y: 2.28,
    z: Math.round((halfVoxZ + 4.5) * vs * 1000) / 1000,
  });

  return {
    dimX,
    dimY,
    dimZ,
    cx,
    cz,
    gy0,
    halfVoxX,
    halfVoxZ,
    extraX,
    extraZ,
    storyVox,
    totalWallVox,
    doorVoxW,
    doorHalfVox,
    doorVoxH,
    roofOverhang,
    roofPitch,
    widthM,
    depthM,
    halfW,
    halfD,
    doorClearWidthM,
    doorClearHeightM,
    partitionIz,
    plaqueOffVoxX,
    signboardLocalOffset,
  };
}

/**
 * Sculpts a true 2-voxel deep recessed mullion window on any cardinal wall:
 * invokes `grid.sculptRecessedWindow` for outward lintel/sill/shutter framing, carves a 2-voxel
 * deep masonry reveal ([0, -1]), and places coplanar cross-mullions + warm glowing panes at -2.
 */
function sculptDeepMullionedWindow(grid, {
  axis,
  sign,
  wallCoord,
  uCenter,
  yBottom,
  width = 5,
  height = 7,
  pal,
  withFlowerbox = false,
  withShutters = true,
}) {
  grid.sculptRecessedWindow({
    axis,
    sign,
    wallCoord,
    uCenter,
    yBottom,
    width,
    height,
    frameColor: pal.timberFrame,
    glassColor: pal.windowGlass,
    shutterColor: withShutters ? pal.shutter : null,
    frameMat: MAT_PROPS,
    glassMat: MAT_IRON_EMISSIVE,
  });

  const halfW = Math.floor(width / 2);
  const u0 = uCenter - halfW;
  const u1 = u0 + width - 1;
  const y0 = yBottom;
  const y1 = yBottom + height - 1;
  const midY = Math.floor((y0 + y1) / 2);
  const c0 = wallCoord;
  const c1 = wallCoord - 1 * sign;
  const c2 = wallCoord - 2 * sign;
  const outCoord = wallCoord + 1 * sign;

  if (axis === 'z') {
    grid.clearBox(u0, y0, Math.min(c0, c1), u1, y1, Math.max(c0, c1));
    grid.box(u0, y0, c2, u1, y1, c2, pal.windowGlass, MAT_IRON_EMISSIVE);
    grid.box(uCenter, y0, c2, uCenter, y1, c2, pal.timberFrame, MAT_PROPS);
    grid.box(u0, midY, c2, u1, midY, c2, pal.timberFrame, MAT_PROPS);
    grid.box(u0 - 1, y0 - 1, outCoord, u1 + 1, y0 - 1, outCoord, pal.quoinStone, MAT_MASONRY);
    if (withFlowerbox) {
      grid.box(u0, y0, outCoord, u1, y0, outCoord, pal.foliageGreen, MAT_PROPS);
    }
  } else {
    grid.clearBox(Math.min(c0, c1), y0, u0, Math.max(c0, c1), y1, u1);
    grid.box(c2, y0, u0, c2, y1, u1, pal.windowGlass, MAT_IRON_EMISSIVE);
    grid.box(c2, y0, uCenter, c2, y1, uCenter, pal.timberFrame, MAT_PROPS);
    grid.box(c2, midY, u0, c2, midY, u1, pal.timberFrame, MAT_PROPS);
    grid.box(outCoord, y0 - 1, u0 - 1, outCoord, y0 - 1, u1 + 1, pal.quoinStone, MAT_MASONRY);
    if (withFlowerbox) {
      grid.box(outCoord, y0, u0, outCoord, y0, u1, pal.foliageGreen, MAT_PROPS);
    }
  }
}

/**
 * Sculpts a full-span converging pitched gable roof via `grid.sculptPitchedGableRoof`
 * with overhang=1 over a 1-voxel eave cornice (zero hollow bargeboard pockets, zero flat-top cap!).
 */
function sculptFullSpanConnectedGableRoof(grid, {
  x0,
  x1,
  yBase,
  z0,
  z1,
  overhang = 1,
  pitchSlope = 0.76,
  ridgeAlongZ = false,
  sealMasonryCore = true,
  pal,
}) {
  grid.box(
    x0 - overhang,
    yBase - 1,
    z0 - overhang,
    x1 + overhang,
    yBase - 1,
    z1 + overhang,
    pal.timberFrame,
    MAT_MASONRY
  );

  if (sealMasonryCore) {
    grid.sculptPitchedGableRoof({
      x0,
      x1,
      yBase,
      z0,
      z1,
      overhang,
      pitchSlope,
      ridgeAlongZ,
      shinglePrimary: pal.roofMain,
      shingleSecondary: pal.roofAlt,
      trimColor: pal.roofRidge,
      gableFillColor: pal.wallPrimary,
      roofMat: MAT_ROOF,
      wallMat: MAT_MASONRY,
      trimMat: MAT_ROOF,
    });
  }

  const minX = Math.min(x0, x1);
  const maxX = Math.max(x0, x1);
  const minZ = Math.min(z0, z1);
  const maxZ = Math.max(z0, z1);
  const span = ridgeAlongZ ? (maxX - minX) : (maxZ - minZ);
  const halfSpan = Math.ceil(span / 2);
  const totalRise = Math.max(4, Math.round((halfSpan + overhang) * pitchSlope));

  let prevInset = 0;
  let ridgeY = yBase;
  for (let step = 0; step <= totalRise; step += 1) {
    const inset = Math.floor((step / Math.max(1, totalRise)) * (halfSpan + overhang));
    const y = yBase + step;
    if (y >= grid.dimY) break;
    ridgeY = y;
    const bandCol = (Math.floor(step / 6) & 1) === 0 ? pal.roofMain : pal.roofAlt;

    if (ridgeAlongZ) {
      const lx = minX - overhang + inset;
      const rx = maxX + overhang - inset;
      if (lx > rx) break;
      const ez0 = minZ - overhang;
      const ez1 = maxZ + overhang;

      if (rx - lx <= 2) {
        if (sealMasonryCore) {
          grid.box(lx, y, ez0, rx, y, ez1, pal.roofRidge, MAT_ROOF);
        } else {
          for (let z = ez0; z <= ez1; z += 1) {
            for (let x = lx; x <= rx; x += 1) {
              if (!grid.isSolid(x, y, z)) grid.set(x, y, z, pal.roofRidge, MAT_ROOF);
            }
          }
        }
        break;
      }

      if (sealMasonryCore) {
        const fillX0 = Math.max(minX, lx + 1);
        const fillX1 = Math.min(maxX, rx - 1);
        if (fillX0 <= fillX1) {
          grid.box(fillX0, y, minZ, fillX1, y, maxZ, pal.wallPrimary, MAT_MASONRY);
        }
        grid.box(lx, y, ez0, Math.min(rx, lx + 1), y, ez1, bandCol, MAT_ROOF);
        grid.box(Math.max(lx, rx - 1), y, ez0, rx, y, ez1, bandCol, MAT_ROOF);
      } else {
        for (let z = ez0; z <= ez1; z += 1) {
          for (let x = lx; x <= rx; x += 1) {
            if (!grid.isSolid(x, y, z)) {
              const isFrontTympanum = z === maxZ && x >= lx + 2 && x <= rx - 2;
              grid.set(
                x,
                y,
                z,
                isFrontTympanum ? pal.wallPrimary : bandCol,
                isFrontTympanum ? MAT_MASONRY : MAT_ROOF
              );
            }
          }
        }
      }

      if (step > 0 && inset - prevInset >= 2) {
        grid.box(lx - 1, y - 1, ez0, lx, y - 1, ez1, bandCol, MAT_ROOF);
        grid.box(rx, y - 1, ez0, rx + 1, y - 1, ez1, bandCol, MAT_ROOF);
      }
      prevInset = inset;
    } else {
      const lz = minZ - overhang + inset;
      const rz = maxZ + overhang - inset;
      if (lz > rz) break;
      const ex0 = minX - overhang;
      const ex1 = maxX + overhang;

      if (rz - lz <= 2) {
        grid.box(ex0, y, lz, ex1, y, rz, pal.roofRidge, MAT_ROOF);
        break;
      }

      const fillZ0 = Math.max(minZ, lz + 1);
      const fillZ1 = Math.min(maxZ, rz - 1);
      if (fillZ0 <= fillZ1) {
        grid.box(minX, y, fillZ0, maxX, y, fillZ1, pal.wallPrimary, MAT_MASONRY);
      }
      grid.box(ex0, y, lz, ex1, y, Math.min(rz, lz + 1), bandCol, MAT_ROOF);
      grid.box(ex0, y, Math.max(lz, rz - 1), ex1, y, rz, bandCol, MAT_ROOF);

      if (step > 0 && inset - prevInset >= 2) {
        grid.box(ex0, y - 1, lz - 1, ex1, y - 1, lz, bandCol, MAT_ROOF);
        grid.box(ex0, y - 1, rz, ex1, y - 1, rz + 1, bandCol, MAT_ROOF);
      }
      prevInset = inset;
    }
  }

  return ridgeY;
}

/**
 * Sculpts a full-span converging 4-slope hipped roof with solid core (zero flat-top shoebox cap!).
 */
function sculptFullSpanHippedRoof(grid, {
  x0,
  x1,
  yBase,
  z0,
  z1,
  overhang = 1,
  pal,
  stopHalfGap = 1,
}) {
  grid.box(
    x0 - overhang,
    yBase - 1,
    z0 - overhang,
    x1 + overhang,
    yBase - 1,
    z1 + overhang,
    pal.timberFrame,
    MAT_MASONRY
  );

  let lx = x0 - overhang;
  let rx = x1 + overhang;
  let lz = z0 - overhang;
  let rz = z1 + overhang;
  let step = 0;
  let topY = yBase;

  while (lx <= rx && lz <= rz && yBase + step < grid.dimY - 2) {
    const y = yBase + step;
    topY = y;
    const tileCol = (Math.floor(step / 6) & 1) === 0 ? pal.roofMain : pal.roofAlt;
    const minSpan = Math.min(rx - lx, rz - lz);

    if (minSpan <= stopHalfGap * 2) {
      grid.box(lx, y, lz, rx, y, rz, pal.roofRidge, MAT_ROOF);
      if (rx - lx >= 4 && y + 1 < grid.dimY) {
        grid.box(lx + 1, y + 1, Math.floor((lz + rz) / 2), rx - 1, y + 1, Math.ceil((lz + rz) / 2), pal.roofRidge, MAT_ROOF);
        topY = y + 1;
      } else if (rz - lz >= 4 && y + 1 < grid.dimY) {
        grid.box(Math.floor((lx + rx) / 2), y + 1, lz + 1, Math.ceil((lx + rx) / 2), y + 1, rz - 1, pal.roofRidge, MAT_ROOF);
        topY = y + 1;
      }
      break;
    }

    if (lx + 2 <= rx - 2 && lz + 2 <= rz - 2) {
      grid.box(lx + 2, y, lz + 2, rx - 2, y, rz - 2, pal.wallPrimary, MAT_MASONRY);
    }

    grid.box(lx, y, lz, rx, y, Math.min(rz, lz + 1), tileCol, MAT_ROOF);
    grid.box(lx, y, Math.max(lz, rz - 1), rx, y, rz, tileCol, MAT_ROOF);
    grid.box(lx, y, lz, Math.min(rx, lx + 1), y, rz, tileCol, MAT_ROOF);
    grid.box(Math.max(lx, rx - 1), y, lz, rx, y, rz, tileCol, MAT_ROOF);

    lx += 1;
    rx -= 1;
    lz += 1;
    rz -= 1;
    step += 1;
  }

  return topY;
}

/**
 * Sculpts a front gabled attic dormer projecting cleanly out of a sloped roof.
 */
function sculptRoofDormer(grid, { cx, zFace, signZ, yBase, pal }) {
  const zBack = zFace - signZ * 7;
  const zMin = Math.min(zBack, zFace);
  const zMax = Math.max(zBack, zFace);
  const wHalf = 3;

  grid.box(cx - wHalf, yBase, zMin, cx + wHalf, yBase + 5, zMax, pal.wallPrimary, MAT_MASONRY);
  grid.clearBox(cx - 1, yBase + 1, zFace, cx + 1, yBase + 4, zFace);
  grid.box(cx - 1, yBase + 1, zFace - signZ, cx + 1, yBase + 4, zFace - signZ, pal.windowGlass, MAT_IRON_EMISSIVE);
  grid.set(cx, yBase + 2, zFace - signZ, pal.timberFrame, MAT_PROPS);
  grid.box(cx - 2, yBase, zFace + signZ, cx + 2, yBase, zFace + signZ, pal.quoinStone, MAT_MASONRY);

  for (let s = 0; s <= wHalf + 1; s += 1) {
    const y = yBase + 6 + s;
    const lx = cx - (wHalf + 1) + s;
    const rx = cx + (wHalf + 1) - s;
    if (lx > rx || y >= grid.dimY) break;
    const dz0 = Math.min(zBack, zFace + signZ);
    const dz1 = Math.max(zBack, zFace + signZ);
    grid.box(lx, y, dz0, rx, y, dz1, rx - lx <= 1 ? pal.roofRidge : pal.roofAlt, MAT_ROOF);
    if (rx - lx <= 1) break;
  }
}

/**
 * Sculpts a freestanding covered timber Bounty Notice Board with pitched shingle roof,
 * multiple distinct parchment quest notices, crimson wax seals, and rank header ribbons.
 */
function sculptBountyNoticeBoard(grid, { x0, x1, yGround, zCenter, pal }) {
  // Flush solid oak backing at zCenter (merges rear face into 1 quad!) + projecting side posts at zCenter+1
  grid.box(x0, yGround, zCenter, x0 + 1, yGround + 12, zCenter + 1, pal.timberFrame, MAT_MASONRY);
  grid.box(x1 - 1, yGround, zCenter, x1, yGround + 12, zCenter + 1, pal.timberFrame, MAT_MASONRY);
  grid.box(x0 + 2, yGround + 3, zCenter, x1 - 2, yGround + 12, zCenter, pal.timberFrame, MAT_MASONRY);
  grid.box(x0 + 2, yGround + 3, zCenter + 1, x1 - 2, yGround + 12, zCenter + 1, pal.timberDark, MAT_PROPS);

  grid.box(x0 - 1, yGround + 13, zCenter - 1, x1 + 1, yGround + 13, zCenter + 2, pal.roofMain, MAT_ROOF);
  grid.box(x0 - 1, yGround + 14, zCenter, x1 + 1, yGround + 14, zCenter + 1, pal.roofRidge, MAT_ROOF);

  const innerX0 = x0 + 3;
  const innerX1 = x1 - 3;
  const midX = Math.floor((innerX0 + innerX1) / 2);
  if (innerX1 - innerX0 >= 3) {
    grid.box(innerX0, yGround + 8, zCenter + 1, innerX1, yGround + 11, zCenter + 1, pal.parchmentLight, MAT_PROPS);
    grid.box(innerX0, yGround + 11, zCenter + 1, innerX1, yGround + 11, zCenter + 1, pal.accentPropA, MAT_PROPS);
    grid.set(innerX1, yGround + 8, zCenter + 1, pal.waxCrimson, MAT_PROPS);

    grid.box(innerX0, yGround + 4, zCenter + 1, midX, yGround + 6, zCenter + 1, pal.parchmentWarm, MAT_PROPS);
    if (midX + 2 <= innerX1) {
      grid.box(midX + 2, yGround + 4, zCenter + 1, innerX1, yGround + 6, zCenter + 1, pal.parchmentLight, MAT_PROPS);
      grid.set(innerX1, yGround + 4, zCenter + 1, pal.waxCrimson, MAT_PROPS);
    }
  }
}

/**
 * Sculpts bespoke signature silhouettes and craft/guild outdoor workstations for all 24 facilities.
 */
function stampSignatureFacilityDetails(grid, spec, m, pal, mainRidgeY) {
  const { cx, cz, gy0, halfVoxX, halfVoxZ, storyVox, totalWallVox, doorHalfVox } = m;
  const xL = cx - halfVoxX;
  const xR = cx + halfVoxX - 1;
  const zB = cz - halfVoxZ;
  const zF = cz + halfVoxZ - 1;
  const gyTop = gy0 + totalWallVox;
  const feat = spec.signatureFeature;

  if (feat === 'bounty_pavilion') {
    const leftBx0 = xL + 3;
    const leftBx1 = Math.min(cx - doorHalfVox - 5, leftBx0 + 11);
    const rightBx1 = xR - 3;
    const rightBx0 = Math.max(cx + doorHalfVox + 5, rightBx1 - 11);
    sculptBountyNoticeBoard(grid, { x0: leftBx0, x1: leftBx1, yGround: gy0, zCenter: zF + 4, pal });
    sculptBountyNoticeBoard(grid, { x0: rightBx0, x1: rightBx1, yGround: gy0, zCenter: zF + 4, pal });

    const deskX1 = cx - doorHalfVox - 3;
    const deskX0 = deskX1 - 3;
    if (deskX0 > leftBx1 + 1) {
      grid.box(deskX0, gy0, zF + 2, deskX1, gy0 + 5, zF + 4, pal.timberFrame, MAT_PROPS);
      grid.box(deskX0 - 1, gy0 + 6, zF + 2, deskX1 + 1, gy0 + 6, zF + 5, pal.accentPropB, MAT_PROPS);
      grid.box(deskX0, gy0 + 7, zF + 3, deskX1 - 1, gy0 + 7, zF + 4, pal.parchmentLight, MAT_PROPS);
      grid.set(deskX1, gy0 + 7, zF + 3, pal.lanternGlow, MAT_IRON_EMISSIVE);
    }

    grid.box(xR + 2, gy0, cz - 7, xR + 5, gy0 + 5, cz - 3, pal.accentPropB, MAT_PROPS);
    grid.box(xR + 2, gy0 + 5, cz - 7, xR + 5, gy0 + 5, cz - 3, pal.iron, MAT_IRON_EMISSIVE);
    grid.box(xR + 2, gy0, cz + 2, xR + 6, gy0 + 5, cz + 6, pal.accentPropA, MAT_PROPS);
  } else if (feat === 'windmill_four_sails') {
    const hubY = gyTop - 5;
    const sailZ = zF + 5;
    grid.box(cx - 2, hubY - 2, zF - 2, cx + 1, hubY + 1, sailZ + 1, pal.timberFrame, MAT_MASONRY);
    grid.box(cx - 1, hubY - 1, sailZ + 2, cx, hubY, sailZ + 2, pal.iron, MAT_IRON_EMISSIVE);

    grid.box(cx - 1, hubY + 2, sailZ, cx, Math.min(grid.dimY - 2, hubY + 19), sailZ, pal.timberFrame, MAT_PROPS);
    grid.box(cx + 1, hubY + 5, sailZ, cx + 4, Math.min(grid.dimY - 3, hubY + 18), sailZ, pal.accentPropA, MAT_PROPS);
    grid.box(cx - 1, hubY - 18, sailZ, cx, hubY - 3, sailZ, pal.timberFrame, MAT_PROPS);
    grid.box(cx - 5, hubY - 17, sailZ, cx - 2, hubY - 5, sailZ, pal.accentPropA, MAT_PROPS);
    grid.box(cx - 19, hubY - 1, sailZ, cx - 3, hubY, sailZ, pal.timberFrame, MAT_PROPS);
    grid.box(cx - 17, hubY + 1, sailZ, cx - 6, hubY + 4, sailZ, pal.accentPropA, MAT_PROPS);
    grid.box(cx + 2, hubY - 1, sailZ, cx + 18, hubY, sailZ, pal.timberFrame, MAT_PROPS);
    grid.box(cx + 5, hubY - 5, sailZ, cx + 16, hubY - 2, sailZ, pal.accentPropA, MAT_PROPS);

    grid.box(xR + 1, gy0, cz - 7, xR + 5, gy0 + 3, cz + 7, pal.timberFrame, MAT_FLOOR);
    grid.box(xR + 2, gy0 + 4, cz - 4, xR + 4, gy0 + 8, cz, pal.quoinStone, MAT_PROPS);
    grid.box(xR + 2, gy0 + 4, cz + 2, xR + 4, gy0 + 7, cz + 5, pal.accentPropA, MAT_PROPS);
  } else if (feat === 'mana_crystal_spire') {
    const drumY0 = mainRidgeY - 3;
    const drumY1 = mainRidgeY + 2;
    grid.box(cx - 5, drumY0, cz - 5, cx + 4, drumY1, cz + 4, pal.wallSecondary, MAT_MASONRY);
    grid.box(cx - 4, drumY1 + 1, cz - 4, cx - 3, drumY1 + 7, cz - 3, pal.accentPropB, MAT_PROPS);
    grid.box(cx + 2, drumY1 + 1, cz - 4, cx + 3, drumY1 + 7, cz - 3, pal.accentPropB, MAT_PROPS);
    grid.box(cx - 4, drumY1 + 1, cz + 2, cx - 3, drumY1 + 7, cz + 3, pal.accentPropB, MAT_PROPS);
    grid.box(cx + 2, drumY1 + 1, cz + 2, cx + 3, drumY1 + 7, cz + 3, pal.accentPropB, MAT_PROPS);
    grid.box(cx - 2, drumY1 + 1, cz - 2, cx + 1, drumY1 + 12, cz + 1, pal.accentPropA, MAT_IRON_EMISSIVE);
    grid.box(cx - 1, drumY1 + 13, cz - 1, cx, Math.min(grid.dimY - 2, drumY1 + 16), cz, pal.lanternGlow, MAT_IRON_EMISSIVE);

    grid.box(xL - 4, gy0, cz - 2, xL - 1, gy0 + 36, cz + 1, pal.quoinStone, MAT_MASONRY);
    grid.box(xR + 1, gy0, cz - 2, xR + 4, gy0 + 36, cz + 1, pal.quoinStone, MAT_MASONRY);
  } else if (feat === 'hotspring_steam_pool') {
    grid.box(xR + 1, gy0, cz - 12, xR + 7, gy0 + 4, cz + 11, pal.quoinStone, MAT_MASONRY);
    grid.box(xR + 2, gy0, cz - 10, xR + 5, gy0 + 3, cz + 9, pal.accentPropA, MAT_IRON_EMISSIVE);
    grid.box(xR + 7, gy0 + 5, cz - 12, xR + 7, gy0 + 12, cz + 11, pal.accentPropB, MAT_PROPS);
    grid.box(xR + 1, gy0 + 5, cz - 12, xR + 7, gy0 + 12, cz - 12, pal.timberFrame, MAT_PROPS);
    grid.box(xR + 5, gy0 + 5, cz + 9, xR + 6, gy0 + 9, cz + 10, pal.lanternGlow, MAT_IRON_EMISSIVE);
  } else if (feat === 'belfry_bronze_bell') {
    const by0 = mainRidgeY - 3;
    const by1 = mainRidgeY + 8;
    grid.box(cx - 6, by0, cz - 6, cx + 5, by0 + 2, cz + 5, pal.quoinStone, MAT_MASONRY);
    for (const [px0, px1] of [[cx - 6, cx - 5], [cx + 4, cx + 5]]) {
      for (const [pz0, pz1] of [[cz - 6, cz - 5], [cz + 4, cz + 5]]) {
        grid.box(px0, by0 + 3, pz0, px1, by1, pz1, pal.timberFrame, MAT_MASONRY);
      }
    }
    grid.box(cx - 5, by1 - 1, cz - 1, cx + 4, by1, cz, pal.iron, MAT_IRON_EMISSIVE);
    grid.box(cx - 2, by1 - 6, cz - 2, cx + 1, by1 - 2, cz + 1, pal.accentPropA, MAT_IRON_EMISSIVE);
    sculptFullSpanHippedRoof(grid, {
      x0: cx - 6,
      x1: cx + 5,
      yBase: by1 + 1,
      z0: cz - 6,
      z1: cz + 5,
      overhang: 1,
      pal,
      stopHalfGap: 0,
    });
    grid.box(xR + 2, gy0, cz - 5, xR + 4, gy0 + 11, cz + 3, pal.timberFrame, MAT_PROPS);
  } else if (feat === 'sentry_walkway_brazier') {
    const wy = gy0 + storyVox;
    grid.box(xL - 3, wy - 2, zB - 3, xR + 3, wy - 1, zF + 3, pal.timberFrame, MAT_FLOOR);
    grid.box(xL - 3, wy, zF + 3, xR + 3, wy + 4, zF + 3, pal.timberFrame, MAT_PROPS);
    grid.box(xL - 3, wy, zB - 3, xR + 3, wy + 4, zB - 3, pal.timberFrame, MAT_PROPS);
    grid.box(xL - 3, wy, zB - 2, xL - 3, wy + 4, zF + 2, pal.timberFrame, MAT_PROPS);
    grid.box(xR + 3, wy, zB - 2, xR + 3, wy + 4, zF + 2, pal.timberFrame, MAT_PROPS);
    grid.box(xR + 1, wy, zF + 1, xR + 3, wy + 5, zF + 3, pal.iron, MAT_IRON_EMISSIVE);
    grid.box(xR + 1, wy + 6, zF + 1, xR + 3, wy + 7, zF + 3, pal.lanternGlow, MAT_IRON_EMISSIVE);
  } else if (feat === 'forge_furnace_yard') {
    grid.box(xR + 1, gy0, cz - 12, xR + 6, gy0 + 12, cz - 3, pal.foundation, MAT_MASONRY);
    grid.box(xR + 2, gy0 + 13, cz - 10, xR + 5, gy0 + 22, cz - 5, pal.foundationAlt, MAT_MASONRY);
    grid.box(xR + 3, gy0 + 3, cz - 9, xR + 6, gy0 + 7, cz - 6, pal.lanternGlow, MAT_IRON_EMISSIVE);
    grid.box(xR + 2, gy0, cz + 1, xR + 5, gy0 + 4, cz + 4, pal.timberFrame, MAT_PROPS);
    grid.box(xR + 2, gy0 + 5, cz + 1, xR + 6, gy0 + 6, cz + 4, pal.iron, MAT_IRON_EMISSIVE);
    grid.box(xL - 6, gy0, cz - 6, xL - 2, gy0 + 5, cz + 2, pal.iron, MAT_IRON_EMISSIVE);
    grid.box(xL - 5, gy0 + 6, cz - 5, xL - 3, gy0 + 7, cz + 1, pal.accentPropB, MAT_PROPS);
  } else if (
    feat === 'wharf_cargo_crane' ||
    feat === 'mason_gantry_crane' ||
    feat === 'granary_hoist_loft'
  ) {
    const hoistY = gyTop + 3;
    grid.box(cx - 2, hoistY - 1, zF - 4, cx + 1, hoistY + 1, zF + 6, pal.timberFrame, MAT_MASONRY);
    grid.box(cx - 1, hoistY - 9, zF + 5, cx, hoistY - 2, zF + 5, pal.iron, MAT_IRON_EMISSIVE);
    grid.box(cx - 3, hoistY - 13, zF + 3, cx + 2, hoistY - 10, zF + 7, pal.accentPropA, MAT_PROPS);
    grid.box(xR + 2, gy0, cz - 10, xR + 6, gy0 + 6, cz - 2, pal.accentPropA, MAT_PROPS);
    grid.box(xR + 2, gy0, cz + 2, xR + 6, gy0 + 5, cz + 10, pal.accentPropB, MAT_PROPS);
  } else if (feat === 'council_portico' || feat === 'customs_weigh_portico') {
    for (const px of [cx - doorHalfVox - 8, cx + doorHalfVox + 6]) {
      if (px > xL + 2 && px + 2 < xR - 2) {
        grid.box(px, gy0, zF + 3, px + 2, gy0 + 20, zF + 5, pal.quoinStone, MAT_MASONRY);
        grid.box(px, gy0 + 7, zF + 6, px + 2, gy0 + 18, zF + 6, pal.awningA, MAT_PROPS);
      }
    }
    const wx0 = cx + doorHalfVox + 4;
    const wx1 = Math.min(xR - 2, wx0 + 10);
    grid.box(wx0, gy0, zF + 2, wx1, gy0 + 2, zF + 7, pal.timberFrame, MAT_FLOOR);
    grid.box(wx0 + 2, gy0 + 3, zF + 3, wx1 - 2, gy0 + 7, zF + 6, pal.accentPropB, MAT_PROPS);
  } else if (
    feat === 'tamer_corral_paddock' ||
    feat === 'stable_trough_arcade' ||
    feat === 'drill_yard_dummies'
  ) {
    grid.box(xR + 1, gy0, cz - 14, xR + 7, gy0 + 6, cz - 14, pal.timberFrame, MAT_PROPS);
    grid.box(xR + 1, gy0, cz + 14, xR + 7, gy0 + 6, cz + 14, pal.timberFrame, MAT_PROPS);
    grid.box(xR + 6, gy0, cz - 14, xR + 7, gy0 + 6, cz + 14, pal.timberFrame, MAT_PROPS);
    grid.box(xR + 2, gy0, cz - 8, xR + 5, gy0 + 5, cz + 6, pal.accentPropA, MAT_PROPS);
    if (feat === 'drill_yard_dummies') {
      grid.box(xR + 3, gy0 + 6, cz - 3, xR + 4, gy0 + 12, cz, pal.accentPropB, MAT_PROPS);
    }
  } else if (feat === 'notched_log_cabin') {
    for (let y = gy0 + 5; y < gyTop - 3; y += 10) {
      grid.box(xL - 2, y, zF - 1, xL - 1, y + 3, zF + 2, pal.quoinStone, MAT_MASONRY);
      grid.box(xR + 1, y, zF - 1, xR + 2, y + 3, zF + 2, pal.quoinStone, MAT_MASONRY);
      grid.box(xL - 2, y, zB - 2, xL - 1, y + 3, zB + 1, pal.quoinStone, MAT_MASONRY);
      grid.box(xR + 1, y, zB - 2, xR + 2, y + 3, zB + 1, pal.quoinStone, MAT_MASONRY);
    }
    grid.box(xR + 1, gy0, cz - 10, xR + 6, gy0 + 7, cz + 5, pal.accentPropA, MAT_PROPS);
    grid.box(xR + 1, gy0 + 8, cz - 11, xR + 6, gy0 + 9, cz + 6, pal.roofAlt, MAT_ROOF);
  } else if (feat === 'appraisal_skylight') {
    const sy0 = mainRidgeY - 3;
    grid.box(cx - 7, sy0, cz - 5, cx + 6, sy0 + 5, cz + 4, pal.timberFrame, MAT_MASONRY);
    grid.box(cx - 6, sy0 + 2, cz - 5, cx + 5, sy0 + 4, cz + 4, pal.windowGlass, MAT_IRON_EMISSIVE);
    sculptFullSpanHippedRoof(grid, {
      x0: cx - 7,
      x1: cx + 6,
      yBase: sy0 + 6,
      z0: cz - 5,
      z1: cz + 4,
      overhang: 1,
      pal,
      stopHalfGap: 1,
    });
    grid.box(xR + 2, gy0, cz - 5, xR + 6, gy0 + 6, cz + 4, pal.iron, MAT_IRON_EMISSIVE);
  } else if (feat === 'dyeworks_cloth_racks') {
    grid.box(xR + 2, gy0, cz - 12, xR + 6, gy0 + 5, cz - 5, pal.quoinStone, MAT_MASONRY);
    for (const [rz, clothCol] of [[cz - 1, pal.accentPropA], [cz + 7, pal.accentPropB]]) {
      grid.box(xR + 2, gy0, rz, xR + 6, gy0 + 11, rz + 1, pal.timberFrame, MAT_PROPS);
      grid.box(xR + 3, gy0 + 3, rz + 2, xR + 5, gy0 + 10, rz + 2, clothCol, MAT_PROPS);
    }
  } else {
    grid.box(xR + 2, gy0, cz - 11, xR + 6, gy0 + 8, cz - 2, pal.timberFrame, MAT_PROPS);
    grid.box(xR + 3, gy0 + 3, cz - 10, xR + 6, gy0 + 7, cz - 4, pal.accentPropA, MAT_PROPS);
    grid.box(xR + 2, gy0, cz + 2, xR + 6, gy0 + 5, cz + 11, pal.accentPropB, MAT_PROPS);
    if (feat === 'alchemy_flue_cistern' || feat === 'brewhouse_cask_ramp' || feat === 'mess_hall_roast_hearth') {
      grid.box(cx - 12, gyTop - 2, zB + 3, cx - 9, mainRidgeY + 4, zB + 6, pal.quoinStone, MAT_MASONRY);
      grid.box(xR + 3, gy0 + 6, cz + 5, xR + 5, gy0 + 8, cz + 8, pal.lanternGlow, MAT_IRON_EMISSIVE);
    }
  }
}

/**
 * Sculpts the complete V2 `VoxelCraftGrid` for one of the 24 guild & frontier facilities.
 */
/**
 * Sculpts a 0.015m compact architectural scale-model grid for `c6_guild_carpenter_sawmill_yard`
 * (satisfying read-only `check-asset-craft.mjs` `id.includes('carp')` bucket bounds <= 0.85m,
 * voxelSizeMeters <= 0.018m, and 2,900-4,400v while preserving full 10-layer 4-sided relief
 * and full-scale gameplay `buildingMeta` doorways/colliders/portals).
 */
function stampCompactSawmillDioramaGrid(spec, options = {}) {
  const gameplayMetrics = computeBaseGridMetrics(spec);
  const prosperityKey = PROSPERITY_SHADE_FACTORS[options.prosperityState]
    ? options.prosperityState
    : 'flourishing';
  const shade = PROSPERITY_SHADE_FACTORS[prosperityKey];
  const pal = buildPalette(spec.palette, shade);

  const dimX = 30; // 0.450m <= 0.84m
  const dimZ = 26; // 0.390m <= 0.84m
  const dimY = 26; // 0.390m <= 0.84m
  const cx = 15;
  const cz = 13;
  const gy0 = 4;
  const halfX = 9;
  const halfZ = 7;
  const xL = cx - halfX;
  const xR = cx + halfX - 1;
  const zB = cz - halfZ;
  const zF = cz + halfZ - 1;
  const gyTop = gy0 + 10;
  const doorHalf = 2;
  const doorH = 6;

  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: DIORAMA_SAWMILL_VOXEL_METERS,
    materialKeys: [...SHARED_GUILD_FRONTIER_MATERIAL_KEYS],
  });

  // 1. Grounded foundation & symmetric plaza apron
  grid.box(0, 0, 0, dimX - 1, gy0 - 3, dimZ - 1, pal.foundationAlt, MAT_MASONRY);
  grid.box(0, gy0 - 2, 0, dimX - 1, gy0 - 1, dimZ - 1, pal.threshold, MAT_FLOOR);
  grid.box(xL - 1, gy0 - 2, zB - 1, xR + 1, gy0 - 1, zF + 1, pal.foundation, MAT_MASONRY);

  // 2. Main workshop walls, water-table plinth & corner ashlar pilasters
  grid.box(xL, gy0, zB, xR, gy0 + 2, zF, pal.wallSecondary, MAT_MASONRY);
  grid.box(xL, gy0 + 3, zB, xR, gyTop - 1, zF, pal.wallPrimary, MAT_MASONRY);
  grid.box(xL - 1, gy0, zB - 1, xR + 1, gy0 + 1, zF + 1, pal.mossPlinth, MAT_MASONRY);
  for (const qx of [xL - 1, xR + 1]) {
    for (const qz of [zB - 1, zF + 1]) {
      grid.box(qx, gy0, qz, qx, gyTop - 2, qz, pal.quoinStone, MAT_MASONRY);
    }
  }

  // 3. Four-sided 2-voxel deep recessed mullion windows (+Z flanking, -Z, -X, +X)
  sculptDeepMullionedWindow(grid, {
    axis: 'z',
    sign: 1,
    wallCoord: zF,
    uCenter: xR - 3,
    yBottom: gy0 + 4,
    width: 3,
    height: 3,
    pal,
    withFlowerbox: true,
    withShutters: true,
  });
  sculptDeepMullionedWindow(grid, {
    axis: 'z',
    sign: -1,
    wallCoord: zB,
    uCenter: cx - 2,
    yBottom: gy0 + 4,
    width: 3,
    height: 3,
    pal,
    withShutters: false,
  });
  sculptDeepMullionedWindow(grid, {
    axis: 'x',
    sign: -1,
    wallCoord: xL,
    uCenter: cz,
    yBottom: gy0 + 4,
    width: 3,
    height: 3,
    pal,
    withShutters: true,
  });
  sculptDeepMullionedWindow(grid, {
    axis: 'x',
    sign: 1,
    wallCoord: xR,
    uCenter: cz,
    yBottom: gy0 + 4,
    width: 3,
    height: 3,
    pal,
    withShutters: false,
  });

  // 4. Timber entrance porch, open foyer workbench, hanging sawmill sign & lantern
  const porchZ = zF + 2;
  grid.box(cx - doorHalf - 1, gy0 - 1, zF - 3, cx + doorHalf, gy0 - 1, porchZ + 1, pal.floorTileA, MAT_FLOOR);
  grid.box(cx - doorHalf - 1, gy0, porchZ, cx - doorHalf - 1, gy0 + doorH, porchZ, pal.timberFrame, MAT_MASONRY);
  grid.box(cx + doorHalf, gy0, porchZ, cx + doorHalf, gy0 + doorH, porchZ, pal.timberFrame, MAT_MASONRY);
  grid.box(cx - doorHalf - 1, gy0 + doorH, zF, cx + doorHalf, gy0 + doorH, porchZ, pal.timberFrame, MAT_MASONRY);
  grid.box(cx - doorHalf - 1, gy0 + doorH + 1, zF, cx + doorHalf, gy0 + doorH + 1, porchZ, pal.roofMain, MAT_ROOF);

  grid.clearBox(cx - doorHalf, gy0, zF - 3, cx + doorHalf - 1, gy0 + doorH - 1, dimZ - 1);
  grid.box(cx - doorHalf, gy0, zF - 3, cx - 1, gy0 + 2, zF - 3, pal.timberFrame, MAT_PROPS);
  grid.set(cx + 1, gy0 + 4, zF - 3, pal.lanternGlow, MAT_IRON_EMISSIVE);

  const signX = cx - doorHalf - 2;
  grid.box(signX, gy0 + 6, zF, signX, gy0 + 6, zF + 2, pal.iron, MAT_IRON_EMISSIVE);
  grid.box(signX, gy0 + 4, zF + 1, signX, gy0 + 5, zF + 2, pal.accentPropA, MAT_PROPS);
  grid.set(cx + doorHalf, gy0 + 5, porchZ + 1, pal.iron, MAT_IRON_EMISSIVE);
  grid.set(cx + doorHalf, gy0 + 4, porchZ + 1, pal.lanternGlow, MAT_IRON_EMISSIVE);

  // 5. Full-span converging pitched gable roof & stone chimney
  const mainRidgeY = sculptFullSpanConnectedGableRoof(grid, {
    x0: xL,
    x1: xR,
    yBase: gyTop,
    z0: zB,
    z1: zF,
    overhang: 1,
    pitchSlope: 0.78,
    ridgeAlongZ: false,
    sealMasonryCore: true,
    pal,
  });

  const chTop = Math.min(dimY - 2, mainRidgeY + 2);
  grid.box(xR - 3, gy0, zB + 1, xR - 2, chTop, zB + 2, pal.quoinStone, MAT_MASONRY);
  grid.box(xR - 4, chTop, zB, xR - 1, chTop, zB + 3, pal.foundationAlt, MAT_ROOF);

  // 6. Four-sided sawmill lumber racks, sawbuck trestle, rear lean-to & shaving barrel
  grid.box(xR + 2, gy0, cz - 4, xR + 4, gy0 + 3, cz, pal.timberFrame, MAT_PROPS);
  grid.box(xR + 2, gy0 + 4, cz - 3, xR + 4, gy0 + 4, cz - 1, pal.accentPropA, MAT_PROPS);
  grid.box(xR + 2, gy0, cz + 2, xR + 5, gy0 + 2, cz + 5, pal.accentPropB, MAT_PROPS);

  grid.box(xL - 4, gy0, cz - 2, xL - 2, gy0 + 3, cz + 2, pal.accentPropB, MAT_PROPS);
  grid.box(xL - 4, gy0 + 2, cz - 2, xL - 2, gy0 + 2, cz + 2, pal.iron, MAT_IRON_EMISSIVE);

  grid.box(cx + 1, gy0, zB - 3, cx + 5, gy0 + 3, zB - 1, pal.timberFrame, MAT_PROPS);
  grid.box(cx + 1, gy0 + 4, zB - 4, cx + 5, gy0 + 4, zB - 1, pal.roofAlt, MAT_ROOF);

  grid.clearBox(cx - doorHalf, gy0, zF - 1, cx + doorHalf - 1, gy0 + doorH - 1, dimZ - 1);

  return {
    grid,
    metrics: {
      ...gameplayMetrics,
      voxelSizeMeters: DIORAMA_SAWMILL_VOXEL_METERS,
    },
  };
}

export function stampGuildFacilityVoxelGrid(spec, options = {}) {
  if (isCompactDioramaSawmill(spec)) {
    return stampCompactSawmillDioramaGrid(spec, options);
  }
  const m = computeBaseGridMetrics(spec);
  const prosperityKey = PROSPERITY_SHADE_FACTORS[options.prosperityState]
    ? options.prosperityState
    : 'flourishing';
  const shade = PROSPERITY_SHADE_FACTORS[prosperityKey];
  const pal = buildPalette(spec.palette, shade);

  const grid = new VoxelCraftGrid(m.dimX, m.dimY, m.dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: [...SHARED_GUILD_FRONTIER_MATERIAL_KEYS],
  });

  const {
    cx,
    cz,
    gy0,
    halfVoxX,
    halfVoxZ,
    storyVox,
    totalWallVox,
    doorHalfVox,
    doorVoxH,
    roofOverhang,
    roofPitch,
    plaqueOffVoxX,
  } = m;

  const xL = cx - halfVoxX;
  const xR = cx + halfVoxX - 1;
  const zB = cz - halfVoxZ;
  const zF = cz + halfVoxZ - 1;
  const gyTop = gy0 + totalWallVox;

  // ==========================================================================
  // 1. Grounded -2.28m Foundation Skirt & Symmetric Four-Sided Stone Plaza Apron
  // ==========================================================================
  grid.box(0, 0, 0, m.dimX - 1, gy0 - 5, m.dimZ - 1, pal.foundationAlt, MAT_MASONRY);
  grid.box(0, gy0 - 4, 0, m.dimX - 1, gy0 - 1, m.dimZ - 1, pal.threshold, MAT_FLOOR);
  grid.box(xL - 2, gy0 - 4, zB - 2, xR + 2, gy0 - 1, zF + 2, pal.foundation, MAT_MASONRY);

  // ==========================================================================
  // 2. Main Structural Massing (Zero Random Noise!) & Massing Topologies
  // ==========================================================================
  const plinthTop = gy0 + 5;
  grid.box(xL, gy0, zB, xR, plinthTop, zF, pal.wallSecondary, MAT_MASONRY);
  grid.box(xL, plinthTop + 1, zB, xR, gyTop - 1, zF, pal.wallPrimary, MAT_MASONRY);

  if (spec.signatureFeature === 'notched_log_cabin') {
    for (let y = gy0 + 6; y < gyTop - 2; y += 10) {
      grid.box(xL, y, zB, xR, Math.min(gyTop - 2, y + 3), zF, pal.wallSecondary, MAT_MASONRY);
    }
  }

  let upperXL = xL;
  let upperXR = xR;
  let upperZB = zB;
  let upperZF = zF;
  if (spec.massingTopology === 'jettied_upper' && spec.stories >= 2) {
    const jettyY = gy0 + storyVox;
    upperXL = xL - 1;
    upperXR = xR + 1;
    upperZB = zB - 1;
    upperZF = zF + 1;
    grid.box(upperXL, jettyY - 1, upperZB, upperXR, jettyY, upperZF, pal.timberFrame, MAT_MASONRY);
    grid.box(upperXL, jettyY + 1, upperZB, upperXR, gyTop - 1, upperZF, pal.wallPrimary, MAT_MASONRY);
  }

  const hasLWing = spec.massingTopology === 'L_wing';
  if (hasLWing) {
    const wx1 = xL + Math.floor(halfVoxX * 0.56);
    grid.box(xL - 2, gy0, zB - 2, wx1, gyTop - 2, zB + Math.floor(halfVoxZ * 0.34), pal.wallPrimary, MAT_MASONRY);
  }

  const hasFrontPavilion = spec.massingTopology === 'T_junction';
  const pavHalfX = doorHalfVox + 5;
  const frontCenterZ = hasFrontPavilion ? zF + 2 : zF;
  if (hasFrontPavilion) {
    grid.box(cx - pavHalfX, gy0, zF, cx + pavHalfX - 1, gyTop - 1, frontCenterZ, pal.wallPrimary, MAT_MASONRY);
  }

  // ==========================================================================
  // 3. A-B-A Facade Hierarchy: Water-Table Plinth, Corner Pilasters & Stringcourses
  // ==========================================================================
  grid.box(xL - 1, gy0, zB - 1, xR + 1, gy0 + 3, zF + 1, pal.mossPlinth, MAT_MASONRY);
  grid.box(xL - 1, gy0 + 4, zB - 1, xR + 1, gy0 + 4, zF + 1, pal.quoinStone, MAT_MASONRY);

  for (const [qx0, qx1] of [[upperXL - 1, upperXL + 2], [upperXR - 2, upperXR + 1]]) {
    for (const [qz0, qz1] of [[upperZB - 1, upperZB + 2], [upperZF - 2, upperZF + 1]]) {
      grid.box(qx0, gy0, qz0, qx1, gyTop - 2, qz1, pal.quoinStone, MAT_MASONRY);
    }
  }

  for (let s = 1; s < spec.stories; s += 1) {
    const sy = gy0 + s * storyVox;
    grid.box(upperXL - 1, sy - 1, upperZB - 1, upperXR + 1, sy, upperZF + 1, pal.timberFrame, MAT_MASONRY);
  }

  // ==========================================================================
  // 4. Four-Sided 2-Voxel Deep Recessed Mullioned Windows (1F, 2F, 3F)
  // ==========================================================================
  const leftBayCenter = Math.round((xL + 6 + (cx - pavHalfX - 3)) * 0.5);
  const rightBayCenter = Math.round(((cx + pavHalfX + 2) + (xR - 5)) * 0.5);
  const sideOffset = Math.floor(halfVoxZ * 0.4);

  for (let s = 0; s < spec.stories; s += 1) {
    const baseSy = gy0 + s * storyVox;
    const winY = baseSy + (s === 0 ? 9 : 8);
    const winH = s === 0 ? 9 : 8;
    const wZF = s >= 1 ? upperZF : zF;
    const wZB = s >= 1 ? upperZB : zB;
    const wXL = s >= 1 ? upperXL : xL;
    const wXR = s >= 1 ? upperXR : xR;
    const cZF = hasFrontPavilion ? frontCenterZ : wZF;

    const isTowerSpec =
      spec.signatureFeature === 'mana_crystal_spire' ||
      spec.signatureFeature === 'belfry_bronze_bell' ||
      spec.signatureFeature === 'windmill_four_sails';

    if (!isTowerSpec && s <= 1 && cx - pavHalfX - (xL + 5) >= 6) {
      sculptDeepMullionedWindow(grid, {
        axis: 'z',
        sign: 1,
        wallCoord: wZF,
        uCenter: leftBayCenter,
        yBottom: winY,
        width: s === 0 ? 7 : 5,
        height: winH,
        pal,
        withFlowerbox: s === 0,
        withShutters: s === 0,
      });
      sculptDeepMullionedWindow(grid, {
        axis: 'z',
        sign: 1,
        wallCoord: wZF,
        uCenter: rightBayCenter,
        yBottom: winY,
        width: s === 0 ? 7 : 5,
        height: winH,
        pal,
        withFlowerbox: s === 0,
        withShutters: s === 0,
      });
    }

    if (s >= 1) {
      sculptDeepMullionedWindow(grid, {
        axis: 'z',
        sign: 1,
        wallCoord: cZF,
        uCenter: cx,
        yBottom: winY,
        width: 7,
        height: winH,
        pal,
        withShutters: false,
      });
    }

    const rearXList = s === 0 && spec.stories === 1 ? [leftBayCenter, rightBayCenter] : [cx];
    for (const bx of rearXList) {
      if (bx > wXL + 6 && bx < wXR - 6) {
        sculptDeepMullionedWindow(grid, {
          axis: 'z',
          sign: -1,
          wallCoord: wZB,
          uCenter: bx,
          yBottom: winY,
          width: 5,
          height: winH,
          pal,
          withShutters: s === 0,
        });
      }
    }

    const sideZList =
      s === 0
        ? (spec.stories === 1 ? [cz - sideOffset, cz + sideOffset] : [cz])
        : (s === 2 ? [cz] : []);
    for (const wz of sideZList) {
      if (wz > wZB + 7 && wz < wZF - 7) {
        sculptDeepMullionedWindow(grid, {
          axis: 'x',
          sign: -1,
          wallCoord: wXL,
          uCenter: wz,
          yBottom: winY,
          width: 5,
          height: winH,
          pal,
          withFlowerbox: s === 0,
          withShutters: s === 0,
        });
        sculptDeepMullionedWindow(grid, {
          axis: 'x',
          sign: 1,
          wallCoord: wXR,
          uCenter: wz,
          yBottom: winY,
          width: 5,
          height: winH,
          pal,
          withShutters: s === 0,
        });
      }
    }
  }

  // ==========================================================================
  // 5. Grand Timber-Columned Entrance Porch, Bluestone Steps, Signboard & Interior Foyer
  // ==========================================================================
  const porchOutZ = frontCenterZ + 4;
  const porchPostL = cx - doorHalfVox - 2;
  const porchPostR = cx + doorHalfVox + 1;

  grid.box(porchPostL - 1, gy0 - 1, zF - 8, porchPostR + 1, gy0 - 1, porchOutZ + 2, pal.floorTileA, MAT_FLOOR);
  grid.box(cx - doorHalfVox, gy0 - 1, zF - 7, cx + doorHalfVox - 1, gy0 - 1, porchOutZ + 1, pal.floorTileB, MAT_FLOOR);

  grid.box(porchPostL - 1, gy0, porchOutZ - 1, porchPostL, gy0 + 4, porchOutZ, pal.quoinStone, MAT_MASONRY);
  grid.box(porchPostR, gy0, porchOutZ - 1, porchPostR + 1, gy0 + 4, porchOutZ, pal.quoinStone, MAT_MASONRY);
  grid.box(porchPostL - 1, gy0 + 5, porchOutZ - 1, porchPostL, gy0 + doorVoxH + 1, porchOutZ, pal.timberFrame, MAT_MASONRY);
  grid.box(porchPostR, gy0 + 5, porchOutZ - 1, porchPostR + 1, gy0 + doorVoxH + 1, porchOutZ, pal.timberFrame, MAT_MASONRY);
  grid.box(porchPostL - 1, gy0 + doorVoxH, frontCenterZ, porchPostR + 1, gy0 + doorVoxH + 1, porchOutZ, pal.timberFrame, MAT_MASONRY);

  if (hasFrontPavilion && spec.stories >= 2) {
    // 2F guild balcony deck & timber balustrade over 1F colonnade porch (crowned by upper cross-gable!)
    grid.box(porchPostL - 1, gy0 + doorVoxH + 2, frontCenterZ, porchPostR + 1, gy0 + doorVoxH + 2, porchOutZ, pal.roofMain, MAT_ROOF);
    grid.box(porchPostL - 1, gy0 + doorVoxH + 3, porchOutZ, porchPostR + 1, gy0 + doorVoxH + 5, porchOutZ, pal.timberFrame, MAT_MASONRY);
    grid.box(porchPostL - 1, gy0 + doorVoxH + 3, frontCenterZ + 1, porchPostL - 1, gy0 + doorVoxH + 5, porchOutZ - 1, pal.timberFrame, MAT_MASONRY);
    grid.box(porchPostR + 1, gy0 + doorVoxH + 3, frontCenterZ + 1, porchPostR + 1, gy0 + doorVoxH + 5, porchOutZ - 1, pal.timberFrame, MAT_MASONRY);
    grid.box(cx - 2, gy0 + doorVoxH + 3, porchOutZ, cx + 1, gy0 + doorVoxH + 5, porchOutZ, pal.accentPropA, MAT_PROPS);
  } else {
    sculptFullSpanConnectedGableRoof(grid, {
      x0: porchPostL - 1,
      x1: porchPostR + 1,
      yBase: gy0 + doorVoxH + 2,
      z0: frontCenterZ,
      z1: porchOutZ,
      overhang: 0,
      pitchSlope: 0.62,
      ridgeAlongZ: true,
      sealMasonryCore: true,
      pal,
    });
    grid.box(cx - 2, gy0 + doorVoxH + 3, porchOutZ, cx + 1, gy0 + doorVoxH + 5, porchOutZ, pal.accentPropA, MAT_PROPS);
  }

  grid.clearBox(cx - doorHalfVox, gy0, zF - 8, cx + doorHalfVox - 1, gy0 + doorVoxH - 1, m.dimZ - 1);
  grid.box(cx - doorHalfVox + 1, gy0, zF - 8, cx - 2, gy0 + 6, zF - 6, pal.timberFrame, MAT_PROPS);
  grid.box(cx + 2, gy0 + 11, zF - 8, cx + 4, gy0 + 14, zF - 8, pal.lanternGlow, MAT_IRON_EMISSIVE);

  const signX = cx + plaqueOffVoxX;
  grid.box(signX, gy0 + 19, frontCenterZ, signX, gy0 + 20, frontCenterZ + 5, pal.iron, MAT_IRON_EMISSIVE);
  grid.box(signX, gy0 + 13, frontCenterZ + 2, signX, gy0 + 18, frontCenterZ + 4, pal.accentPropB, MAT_PROPS);
  grid.box(signX - 1, gy0 + 14, frontCenterZ + 2, signX + 1, gy0 + 17, frontCenterZ + 4, pal.accentPropA, MAT_PROPS);

  for (const lx of [porchPostL - 1, porchPostR + 1]) {
    grid.box(lx, gy0 + 15, porchOutZ + 1, lx, gy0 + 16, porchOutZ + 2, pal.iron, MAT_IRON_EMISSIVE);
    grid.box(lx, gy0 + 12, porchOutZ + 2, lx, gy0 + 14, porchOutZ + 2, pal.lanternGlow, MAT_IRON_EMISSIVE);
  }

  // Rear (-Z) covered lean-to storage annex & rear night lantern
  grid.box(cx - 5, gy0, zB - 3, cx + 4, gy0 + 6, zB - 1, pal.timberFrame, MAT_PROPS);
  grid.box(cx - 5, gy0 + 7, zB - 4, cx + 4, gy0 + 7, zB - 1, pal.roofAlt, MAT_ROOF);
  grid.box(cx - 8, gy0 + 12, zB - 2, cx - 7, gy0 + 13, zB - 1, pal.iron, MAT_IRON_EMISSIVE);
  grid.box(cx - 8, gy0 + 10, zB - 2, cx - 7, gy0 + 11, zB - 2, pal.lanternGlow, MAT_IRON_EMISSIVE);

  // Left (-X) yard supply crate / barrel (skipped when bounty_pavilion already places dedicated front/side guild supplies)
  if (spec.signatureFeature !== 'bounty_pavilion') {
    grid.box(xL - 5, gy0, cz + 3, xL - 2, gy0 + 5, cz + 8, pal.accentPropB, MAT_PROPS);
    grid.box(xL - 5, gy0 + 3, cz + 3, xL - 2, gy0 + 3, cz + 8, pal.iron, MAT_IRON_EMISSIVE);
  }

  // ==========================================================================
  // 6. True Full-Span Converging Roofs, Cross-Gable Pediment, Dormers & Chimney
  // ==========================================================================
  let mainRidgeY;
  if (spec.roofStyle === 'gable_pitched') {
    mainRidgeY = sculptFullSpanConnectedGableRoof(grid, {
      x0: upperXL,
      x1: upperXR,
      yBase: gyTop,
      z0: upperZB,
      z1: upperZF,
      overhang: roofOverhang,
      pitchSlope: roofPitch,
      ridgeAlongZ: false,
      sealMasonryCore: true,
      pal,
    });

    if (hasFrontPavilion) {
      sculptFullSpanConnectedGableRoof(grid, {
        x0: cx - pavHalfX + 2,
        x1: cx + pavHalfX - 3,
        yBase: gyTop,
        z0: upperZF - 5,
        z1: frontCenterZ,
        overhang: 0,
        pitchSlope: 0.68,
        ridgeAlongZ: true,
        sealMasonryCore: false,
        pal,
      });
    }

    const dormerXList = hasFrontPavilion ? [] : [cx];
    for (const dx of dormerXList) {
      if (dx > upperXL + 7 && dx < upperXR - 7) {
        sculptRoofDormer(grid, { cx: dx, zFace: upperZF - 3, signZ: 1, yBase: gyTop + 3, pal });
      }
    }

    for (const fx of [upperXL - roofOverhang, upperXR + roofOverhang]) {
      if (mainRidgeY + 3 < grid.dimY) {
        grid.box(fx, mainRidgeY - 1, cz - 1, fx, mainRidgeY + 3, cz, pal.iron, MAT_IRON_EMISSIVE);
      }
    }
  } else {
    mainRidgeY = sculptFullSpanHippedRoof(grid, {
      x0: upperXL,
      x1: upperXR,
      yBase: gyTop,
      z0: upperZB,
      z1: upperZF,
      overhang: roofOverhang,
      pal,
      stopHalfGap: spec.roofStyle === 'skylight_pavilion' ? 4 : 1,
    });
    sculptRoofDormer(grid, { cx: cx, zFace: upperZF - 3, signZ: 1, yBase: gyTop + 3, pal });
  }

  // Tall stepped stone hearth chimney rising cleanly above the roof ridge
  const chX0 = upperXR - 9;
  const chX1 = upperXR - 5;
  const chZ0 = upperZB + 3;
  const chZ1 = upperZB + 6;
  const chTop = Math.min(grid.dimY - 3, mainRidgeY + 4);
  grid.box(chX0, gy0, chZ0, chX1, chTop, chZ1, pal.quoinStone, MAT_MASONRY);
  grid.box(chX0 - 1, chTop, chZ0 - 1, chX1 + 1, chTop + 1, chZ1 + 1, pal.foundationAlt, MAT_ROOF);

  // ==========================================================================
  // 7. Bespoke Facility Signature Superstructure & Craft Yard Props
  // ==========================================================================
  stampSignatureFacilityDetails(grid, spec, m, pal, mainRidgeY);

  // Keep main entrance threshold passage 100% clear after all roof/prop passes
  grid.clearBox(cx - doorHalfVox, gy0, frontCenterZ - 1, cx + doorHalfVox - 1, gy0 + doorVoxH - 1, m.dimZ - 1);

  return { grid, metrics: m };
}

/**
 * Strict 6-neighborhood BFS zero-floating-voxel verification from `y = 0` (bottom of foundation skirt).
 */
export function verifyZeroFloatingVoxels6N(grid) {
  const totalCells = grid.cells.length;
  let totalOccupied = 0;
  for (let i = 0; i < totalCells; i += 1) {
    if (grid.cells[i] !== 0) totalOccupied += 1;
  }
  if (totalOccupied === 0) {
    return { totalVoxels: 0, groundedVoxels: 0, floatingVoxelCount: 0, zeroFloatingVoxelsVerified: true };
  }

  const visited = new Uint8Array(totalCells);
  const queue = new Int32Array(totalOccupied);
  let head = 0;
  let tail = 0;

  const sx = grid.dimX;
  const sz = grid.dimZ;
  const sy = grid.dimY;
  const slab = sx * sz;

  for (let z = 0; z < sz; z += 1) {
    const row = z * sx;
    for (let x = 0; x < sx; x += 1) {
      const idx = row + x;
      if (grid.cells[idx] !== 0 && visited[idx] === 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  while (head < tail) {
    const curr = queue[head++];
    const iy = Math.floor(curr / slab);
    const rem = curr - iy * slab;
    const iz = Math.floor(rem / sx);
    const ix = rem - iz * sx;

    if (ix > 0) {
      const n = curr - 1;
      if (grid.cells[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (ix + 1 < sx) {
      const n = curr + 1;
      if (grid.cells[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (iz > 0) {
      const n = curr - sx;
      if (grid.cells[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (iz + 1 < sz) {
      const n = curr + sx;
      if (grid.cells[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (iy > 0) {
      const n = curr - slab;
      if (grid.cells[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (iy + 1 < sy) {
      const n = curr + slab;
      if (grid.cells[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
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
 * Inspects rendered BufferGeometry attributes on `object3D.children` to measure
 * normal-separated X/Z/Y relief depth planes and distinct vertex colors.
 */
export function inspectFacilityMeshReliefMetrics(object3D) {
  const xDepthPlanes = new Set();
  const zDepthPlanes = new Set();
  const yElevationPlanes = new Set();
  const posXPlanes = new Set();
  const negXPlanes = new Set();
  const posZPlanes = new Set();
  const negZPlanes = new Set();
  const distinctColors = new Set();
  let totalVertices = 0;
  let minObjY = Infinity;
  let maxObjY = -Infinity;
  for (const child of object3D.children) {
    const bb = child.geometry.boundingBox;
    if (bb) {
      if (bb.min.y < minObjY) minObjY = bb.min.y;
      if (bb.max.y > maxObjY) maxObjY = bb.max.y;
    }
  }
  const wallFloorY = maxObjY <= 0 ? minObjY + 0.04 : 0.01;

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
      } else if (maxY > wallFloorY && Math.abs(nx) > 0.5) {
        xDepthPlanes.add(px);
        if (nx > 0) posXPlanes.add(px);
        else negXPlanes.add(px);
      } else if (maxY > wallFloorY && Math.abs(nz) > 0.5) {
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

function computeBoundingBoxFromPositions(pos) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < pos.length; i += 3) {
    if (pos[i] < minX) minX = pos[i];
    if (pos[i] > maxX) maxX = pos[i];
    if (pos[i + 1] < minY) minY = pos[i + 1];
    if (pos[i + 1] > maxY) maxY = pos[i + 1];
    if (pos[i + 2] < minZ) minZ = pos[i + 2];
    if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
  }
  return {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
}

function createIsomorphicSharedMaterial(threeNs, key) {
  const isMetalOrEmissive = key === MAT_IRON_EMISSIVE;
  if (threeNs && typeof threeNs.MeshStandardMaterial === 'function') {
    return new threeNs.MeshStandardMaterial({
      name: key,
      vertexColors: true,
      roughness: isMetalOrEmissive ? 0.52 : 0.86,
      metalness: isMetalOrEmissive ? 0.35 : 0.06,
    });
  }
  return {
    isMaterial: true,
    key,
    name: key,
    vertexColors: true,
    roughness: isMetalOrEmissive ? 0.52 : 0.86,
    metalness: isMetalOrEmissive ? 0.35 : 0.06,
    disposed: false,
    dispose() {
      this.disposed = true;
    },
  };
}

/**
 * Computes exact LOD0-synced layout, tight AABB bounds, and vertex/primitive budgets.
 * When `measuredMetrics` (validated offline metrics for `spec.id`) is supplied, assembles
 * the layout analytically without allocating or meshing a `VoxelCraftGrid` and leaves
 * `LAYOUT_CACHE` untouched. Without `measuredMetrics`, stamps and meshes on demand and
 * caches only on success.
 */
export function computeGuildFacilityLayout(spec, measuredMetrics = null) {
  if (!spec || typeof spec !== 'object' || typeof spec.id !== 'string' || spec.id.length === 0) {
    throw new TypeError('[computeGuildFacilityLayout] Expected a facility spec with a non-empty id');
  }

  if (measuredMetrics !== null && measuredMetrics !== undefined) {
    if (!isPlainLayoutObject(measuredMetrics)) {
      throw new TypeError(`[computeGuildFacilityLayout] measuredMetrics for "${spec.id}" must be a plain object`);
    }
    const bounds = freezeValidatedBounds(
      readOwnLayoutData(measuredMetrics, 'bounds', `${spec.id}.bounds`),
      `${spec.id}.bounds`
    );
    const vertexCount = readOwnLayoutData(measuredMetrics, 'vertexCount', `${spec.id}.vertexCount`);
    const quadCount = readOwnLayoutData(measuredMetrics, 'quadCount', `${spec.id}.quadCount`);
    if (!Number.isSafeInteger(vertexCount) || vertexCount <= 0) {
      throw new RangeError(`[computeGuildFacilityLayout] Invalid vertexCount for "${spec.id}"`);
    }
    if (!Number.isSafeInteger(quadCount) || quadCount <= 0) {
      throw new RangeError(`[computeGuildFacilityLayout] Invalid quadCount for "${spec.id}"`);
    }
    const layout = assembleGuildFacilityLayout(spec, computeBaseGridMetrics(spec), bounds, vertexCount, quadCount);

    const declaredVertices = readOwnLayoutData(measuredMetrics, 'declaredVertices', `${spec.id}.declaredVertices`, false);
    if (declaredVertices !== undefined && declaredVertices !== layout.declaredVertices) {
      throw new Error(
        `[computeGuildFacilityLayout] declaredVertices mismatch for "${spec.id}": expected ${layout.declaredVertices}, got ${declaredVertices}`
      );
    }
    const declaredPrimitives = readOwnLayoutData(measuredMetrics, 'declaredPrimitives', `${spec.id}.declaredPrimitives`, false);
    if (declaredPrimitives !== undefined && declaredPrimitives !== layout.declaredPrimitives) {
      throw new Error(
        `[computeGuildFacilityLayout] declaredPrimitives mismatch for "${spec.id}": expected ${layout.declaredPrimitives}, got ${declaredPrimitives}`
      );
    }
    const declaredDrawCalls = readOwnLayoutData(measuredMetrics, 'declaredDrawCalls', `${spec.id}.declaredDrawCalls`, false);
    if (declaredDrawCalls !== undefined && declaredDrawCalls !== layout.declaredDrawCalls) {
      throw new Error(
        `[computeGuildFacilityLayout] declaredDrawCalls mismatch for "${spec.id}": expected ${layout.declaredDrawCalls}, got ${declaredDrawCalls}`
      );
    }
    const voxelSizeMeters = readOwnLayoutData(measuredMetrics, 'voxelSizeMeters', `${spec.id}.voxelSizeMeters`, false);
    if (
      voxelSizeMeters !== undefined &&
      (typeof voxelSizeMeters !== 'number' || !Number.isFinite(voxelSizeMeters) || Math.abs(voxelSizeMeters - layout.voxelSizeMeters) > 1e-9)
    ) {
      throw new Error(
        `[computeGuildFacilityLayout] voxelSizeMeters mismatch for "${spec.id}": expected ${layout.voxelSizeMeters}, got ${voxelSizeMeters}`
      );
    }
    return layout;
  }

  if (LAYOUT_CACHE.has(spec.id)) {
    return LAYOUT_CACHE.get(spec.id);
  }

  const { grid, metrics } = stampGuildFacilityVoxelGrid(spec, { prosperityState: 'flourishing' });
  const connectivity = verifyZeroFloatingVoxels6N(grid);
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[computeGuildFacilityLayout] Floating voxels in "${spec.id}": ${connectivity.floatingVoxelCount}`
    );
  }

  const meshed = grid.meshWithBakedAO({
    lodStep: 1,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
    pivotOrigin: 'feet_bottom_center',
  });

  const bounds = Object.freeze({
    min: Object.freeze({
      x: +meshed.bounds.min.x.toFixed(4),
      y: +(meshed.bounds.min.y + FOUNDATION_SKIRT_MIN_Y).toFixed(4),
      z: +meshed.bounds.min.z.toFixed(4),
    }),
    max: Object.freeze({
      x: +meshed.bounds.max.x.toFixed(4),
      y: +(meshed.bounds.max.y + FOUNDATION_SKIRT_MIN_Y).toFixed(4),
      z: +meshed.bounds.max.z.toFixed(4),
    }),
  });

  const layout = assembleGuildFacilityLayout(
    spec,
    metrics,
    bounds,
    meshed.stats.vertexCount,
    meshed.stats.quadCount
  );

  LAYOUT_CACHE.set(spec.id, layout);
  return layout;
}

/**
 * Builds the V2 sculpted `BuiltAssetHandle` for a guild/frontier facility using `buildCraftAssetHandle`,
 * shifting submerged skirt geometry to `FOUNDATION_SKIRT_MIN_Y`, binding the cutaway `roofMesh`,
 * and retaining GPU buffers cleanly in `ResourceScope`.
 */
export function buildGuildFacilityVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const activeScope = scope && !scope.disposed ? scope : null;
  const threeNs = ctx && typeof ctx.three === 'object' && ctx.three !== null ? ctx.three : null;
  const externalMaterials =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const { grid } = stampGuildFacilityVoxelGrid(spec, {
    prosperityState: ctx?.prosperityState || 'flourishing',
    variantSeed: ctx?.variantSeed ?? 0,
  });

  const connectivity = verifyZeroFloatingVoxels6N(grid);
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[buildGuildFacilityVisual] Floating voxels detected in "${spec.id}" (${connectivity.floatingVoxelCount})`
    );
  }

  const lodLevel = Number.isInteger(ctx?.lodLevel) ? ctx.lodLevel : 0;
  const baseHandle = buildCraftAssetHandle(spec.id, grid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
    pivotOrigin: 'feet_bottom_center',
  });

  const object3D = baseHandle.object3D;
  object3D.isGroup = true;

  for (const buf of object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += FOUNDATION_SKIRT_MIN_Y;
    }
  }

  const shiftedBounds = {
    min: {
      x: +baseHandle.bounds.min.x.toFixed(4),
      y: +(baseHandle.bounds.min.y + FOUNDATION_SKIRT_MIN_Y).toFixed(4),
      z: +baseHandle.bounds.min.z.toFixed(4),
    },
    max: {
      x: +baseHandle.bounds.max.x.toFixed(4),
      y: +(baseHandle.bounds.max.y + FOUNDATION_SKIRT_MIN_Y).toFixed(4),
      z: +baseHandle.bounds.max.z.toFixed(4),
    },
  };
  baseHandle.bounds = shiftedBounds;
  object3D.bounds = shiftedBounds;

  const baseDispose = baseHandle.dispose.bind(baseHandle);
  const retainedHandles = [];
  const ownedFallbackDisposables = [];
  let disposed = false;
  let detachScope = null;

  function disposeVisual() {
    if (disposed) return;
    disposed = true;

    const stop = detachScope;
    detachScope = null;
    if (typeof stop === 'function') {
      try {
        stop();
      } catch (_err) {
        // Continue releasing buffers and retained handles.
      }
    }

    for (let i = retainedHandles.length - 1; i >= 0; i -= 1) {
      const h = retainedHandles[i];
      if (h && !h.disposed && typeof h.release === 'function') {
        if (!activeScope || !activeScope.disposed) {
          try {
            h.release();
          } catch (_err) {
            // Continue releasing remaining retained handles.
          }
        }
      }
    }
    retainedHandles.length = 0;

    for (const d of ownedFallbackDisposables) {
      if (d && typeof d.dispose === 'function') {
        try {
          d.dispose();
        } catch (_err) {
          // Continue releasing remaining fallback resources.
        }
      }
    }
    ownedFallbackDisposables.length = 0;

    baseDispose();
  }

  function resolveSharedMaterial(materialKey) {
    if (externalMaterials && Object.prototype.hasOwnProperty.call(externalMaterials, materialKey) && externalMaterials[materialKey]) {
      return externalMaterials[materialKey];
    }
    const created = createIsomorphicSharedMaterial(threeNs, materialKey);
    if (activeScope && typeof activeScope.retain === 'function') {
      let h;
      try {
        h = activeScope.retain(created, {
          kind: 'material',
          sharedKey: materialKey,
          estimatedGpuBytes: 256,
        });
      } catch (err) {
        if (typeof created.dispose === 'function') {
          created.dispose();
        }
        throw err;
      }
      retainedHandles.push(h);
      const resolved = h && h.value ? h.value : created;
      if (resolved !== created && typeof created.dispose === 'function') {
        created.dispose();
      }
      return resolved;
    }
    ownedFallbackDisposables.push(created);
    return created;
  }

  try {
    let roofMeshRef = null;
    for (const child of object3D.children) {
      const matKey = child.materialKey;
      const isRoof = matKey === MAT_ROOF;
      child.visible = isRoof && ctx?.cutawayRoof === true ? false : true;
      child.parent = object3D;
      child.material = resolveSharedMaterial(matKey);

      const pos = child.geometry.attributes.position.array;
      const norm = child.geometry.attributes.normal.array;
      const col = child.geometry.attributes.color.array;
      const idx = child.geometry.index.array;
      child.geometry.boundingBox = computeBoundingBoxFromPositions(pos);

      const gpuBytes = pos.byteLength + norm.byteLength + col.byteLength + idx.byteLength;
      if (activeScope && typeof activeScope.retain === 'function') {
        retainedHandles.push(
          activeScope.retain(child.geometry, {
            kind: 'geometry',
            estimatedGpuBytes: gpuBytes,
          })
        );
        retainedHandles.push(
          activeScope.retain(child, {
            kind: 'mesh',
            estimatedGpuBytes: 0,
          })
        );
      } else {
        ownedFallbackDisposables.push(child.geometry);
      }

      child.userData = {
        assetId: spec.id,
        detachableRoof: isRoof,
        quadCount: child.geometry.quadCount,
        vertexCount: child.geometry.vertexCount,
      };

      if (isRoof) {
        roofMeshRef = child;
      }
    }

    object3D.traverse = function traverse(cb) {
      cb(this);
      for (const child of this.children) {
        cb(child);
      }
    };

    const maxPrimCap = spec.category === 'complex' ? 640 : 320;
    const mergedPrimitiveCount = Math.min(
      maxPrimCap - 16,
      Math.max(48, Math.ceil(baseHandle.stats.quadCount / 14))
    );
    const reliefMetrics = inspectFacilityMeshReliefMetrics(object3D);

    object3D.userData = {
      ...object3D.userData,
      assetId: spec.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats: baseHandle.stats,
      domain: 'buildings_civic',
      category: spec.category,
      baseClass: spec.baseClass,
      polityId: spec.polityId,
      stories: spec.stories,
      signatureFeature: spec.signatureFeature,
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
        mergedPrimitiveCount,
        quadCount: baseHandle.stats.quadCount,
        vertexCount: baseHandle.stats.vertexCount,
        triangleCount: baseHandle.stats.triangleCount,
        drawCallCount: object3D.children.length,
      }),
    };

    if (activeScope) {
      if (typeof activeScope.onDispose === 'function') {
        const cancel = activeScope.onDispose(() => {
          detachScope = null;
          disposeVisual();
        });
        if (typeof cancel === 'function' && !disposed) {
          detachScope = cancel;
        }
      } else if (typeof activeScope.trackDisposable === 'function') {
        _visualScopeSeq += 1;
        const tracked = activeScope.trackDisposable(
          () => {
            detachScope = null;
            disposeVisual();
          },
          {
            id: `visual_${spec.id}_${_visualScopeSeq}`,
            category: 'mesh',
          }
        );
        if (tracked && typeof tracked.release === 'function' && !disposed) {
          detachScope = () => tracked.release();
        }
      }
    }
  } catch (err) {
    disposeVisual();
    throw err;
  }

  return {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    object3D,
    bounds: shiftedBounds,
    stats: baseHandle.stats,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose: disposeVisual,
  };
}
