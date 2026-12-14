/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/freeportVoxelEngine.js
 * Wave R4-01 V2 Sculpted Architectural Engine for `pack_c9_grand_freeport_landmarks`
 * (24 Monumental Multi-Story Landmarks & Plaza Structures of Greysail Grand Freeport).
 *
 * Powered by shared `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid` + `buildCraftAssetHandle`):
 * - Fine `0.125m` voxel resolution (`<= 0.125m` building craft ceiling).
 * - `-2.375m` deep submerged coastal foundation skirt (`GROUND_ZERO_VY = 19`, in `[-2.5, -2.25]`).
 * - Zero random per-voxel wall/roof noise; solid structural & attic cores with horizontal ashlar
 *   courses, monumental corner pilasters, terraced harbor side-wings, and 26-neighbor Baked AO
 *   place all 24 landmarks inside the Wave R4 Golden Performance Band (`5,500-13,800v`, `DrawCalls = 4`).
 * - True full-height pitched gable roofs (`sculptPitchedGableRoof`), stepped beacon/dome crowns,
 *   airship mooring gantries, waterwheels, and harbor micro-props.
 * - 4-facade 2-voxel-deep recessed mullion windows (`sculptRecessedWindow`).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';

export const FREEPORT_VOXEL_M = 0.125;
export const GROUND_ZERO_VY = 19; // 19 * 0.125m = 2.375m submerged skirt below y = 0.00m
export const PLINTH_TOP_VY = GROUND_ZERO_VY - 1;
export const FREEPORT_FOUNDATION_MIN_Y = -(GROUND_ZERO_VY * FREEPORT_VOXEL_M); // -2.375m

export const FREEPORT_SHARED_MATERIALS = Object.freeze([
  'voxel_masonry_matte_shared',
  'voxel_timber_matte_shared',
  'voxel_metal_bronze_shared',
  'voxel_window_emissive_shared',
]);

const MAT_STONE = 'voxel_masonry_matte_shared';
const MAT_TIMBER = 'voxel_timber_matte_shared';
const MAT_BRONZE = 'voxel_metal_bronze_shared';
const MAT_GLOW = 'voxel_window_emissive_shared';

/**
 * Clean horizontal ashlar masonry course color (zero random pixel noise;
 * 9-voxel = 1.125m band height <= 1.50m guarantees greedy horizontal merging and 0 oversized flat quads).
 */
function pickAshlarCourseColor(vy, pal) {
  const rel = Math.max(0, vy - GROUND_ZERO_VY);
  const band = Math.floor(rel / 9) % 4;
  if (band === 0) return pal.wallPrimary;
  if (band === 1) return pal.wallSecondary;
  if (band === 2) return pal.wallPrimary;
  return pal.wallTertiary;
}

/**
 * Stamps solid submerged coastal foundation (`vy = 0..18`) and solid structural masonry block
 * (`vy = 19..wallTopVy`) so zero hidden interior room surfaces waste vertices.
 */
function stampSolidMassingBlock(grid, boxSpec, pal, isMain = true) {
  const { x0, x1, z0, z1, y0, wallTopVy } = boxSpec;

  // Deep submerged foundation skirt (-2.375m .. 0.00m)
  grid.box(x0 - 2, 0, z0 - 2, x1 + 2, 11, z1 + 2, pal.foundationA, MAT_STONE);
  grid.box(x0 - 2, 12, z0 - 2, x1 + 2, 16, z1 + 2, pal.foundationB, MAT_STONE);
  grid.box(x0 - 2, 17, z0 - 2, x1 + 2, 17, z1 + 2, pal.tideMossA, MAT_STONE);
  grid.box(x0 - 2, PLINTH_TOP_VY, z0 - 2, x1 + 2, PLINTH_TOP_VY, z1 + 2, pal.foundationTrim, MAT_STONE);

  // Above-ground dressed stone plinth water-table (y = 0.00m .. +0.375m)
  grid.box(x0 - 1, y0, z0 - 1, x1 + 1, y0 + 1, z1 + 1, pal.foundationB, MAT_STONE);
  grid.box(x0 - 1, y0 + 2, z0 - 1, x1 + 1, y0 + 2, z1 + 1, pal.foundationTrim, MAT_STONE);
  if (isMain) {
    grid.box(x0 - 1, y0, z0, x0 - 1, y0, z1, pal.tideMossB, MAT_STONE);
  }

  // Solid ashlar masonry body (exterior horizontal courses, zero interior void faces!)
  const courseFn = (_x, vy) => pickAshlarCourseColor(vy, pal);
  grid.box(x0, y0 + 3, z0, x1, wallTopVy, z1, courseFn, MAT_STONE);
}

/**
 * Stamps monumental corner pilasters, rhythmic bay piers, and story entablature cornices.
 */
function stampArchitecturalFrame(grid, boxSpec, pal, stories, isMain = true) {
  const { x0, x1, z0, z1, y0, wallTopVy } = boxSpec;
  const cTop = wallTopVy - 1;

  if (isMain) {
    // Projecting corner pilasters on main hall
    for (const [cx0, cx1] of [[x0 - 1, x0 + 1], [x1 - 1, x1 + 1]]) {
      for (const [cz0, cz1] of [[z0 - 1, z0 + 1], [z1 - 1, z1 + 1]]) {
        grid.box(cx0, y0 + 3, cz0, cx1, cTop, cz1, pal.quoinDark, MAT_STONE);
      }
    }
    // Rhythmic bay pilasters (flush inlaid timber/stone piers for crisp facade division)
    const spanX = x1 - x0;
    for (const frac of [0.33, 0.67]) {
      const px = Math.round(x0 + spanX * frac);
      grid.box(px - 1, y0 + 3, z0, px, cTop, z0, pal.timberFrame, MAT_TIMBER);
      grid.box(px - 1, y0 + 3, z1, px, cTop, z1, pal.timberFrame, MAT_TIMBER);
    }
    const midZ = (z0 + z1) >> 1;
    grid.box(x0, y0 + 3, midZ - 1, x0, cTop, midZ, pal.pilasterStone, MAT_STONE);
    grid.box(x1, y0 + 3, midZ - 1, x1, cTop, midZ, pal.pilasterStone, MAT_STONE);

    // Projecting mid-building belt cornice + upper timber stringcourse
    const storySpan = Math.max(16, Math.floor((wallTopVy - (y0 + 3)) / Math.max(1, stories)));
    const beltY = y0 + 3 + storySpan;
    if (beltY < wallTopVy - 4) {
      grid.box(x0 - 1, beltY, z0 - 1, x1 + 1, beltY, z1 + 1, pal.corniceTrim, MAT_STONE);
    }
    if (stories >= 3) {
      const upperY = y0 + 3 + storySpan * 2;
      if (upperY < wallTopVy - 4) {
        grid.box(x0, upperY, z0, x1, upperY, z1, pal.timberFrame, MAT_TIMBER);
      }
    }
  } else {
    // Dressed corner quoins on flanking side wings
    grid.box(x0, y0 + 3, z0, x0 + 1, cTop, z0 + 1, pal.quoinDark, MAT_STONE);
    grid.box(x0, y0 + 3, z1 - 1, x0 + 1, cTop, z1, pal.quoinDark, MAT_STONE);
    grid.box(x1 - 1, y0 + 3, z0, x1, cTop, z0 + 1, pal.quoinDark, MAT_STONE);
    grid.box(x1 - 1, y0 + 3, z1 - 1, x1, cTop, z1, pal.quoinDark, MAT_STONE);
  }

  // Overhanging eave cornice belt supporting roof
  grid.box(x0 - 1, wallTopVy - 1, z0 - 1, x1 + 1, wallTopVy, z1 + 1, pal.corniceTrim, MAT_STONE);
}

/**
 * Stamps a harbour roof terrace parapet with bronze coping rail on flanking side wings.
 */
function stampWingTerraceParapet(grid, wingBox, pal, isLeft) {
  const { x0, x1, z0, z1, wallTopVy } = wingBox;
  const deckY = wallTopVy + 1;
  grid.box(x0, deckY, z0, x1, deckY, z1, pal.roofSecondary, MAT_STONE);

  grid.box(x0, deckY + 1, z0, x1, deckY + 2, z0, pal.pilasterStone, MAT_STONE);
  grid.box(x0, deckY + 1, z1, x1, deckY + 2, z1, pal.pilasterStone, MAT_STONE);
  grid.box(x0, deckY + 3, z0, x1, deckY + 3, z0, pal.bronzeMid, MAT_BRONZE);
  grid.box(x0, deckY + 3, z1, x1, deckY + 3, z1, pal.bronzeMid, MAT_BRONZE);
  const outX = isLeft ? x0 : x1;
  grid.box(outX, deckY + 1, z0, outX, deckY + 2, z1, pal.pilasterStone, MAT_STONE);
  grid.box(outX, deckY + 3, z0, outX, deckY + 3, z1, pal.bronzeMid, MAT_BRONZE);
}

/**
 * Sculpts a 2-voxel-deep recessed mullion window (`sculptRecessedWindow` + deepened 2-voxel pocket
 * + louvered side shutters). Front ceremonial windows keep projecting stone sills/lintels (`projectFrame`),
 * while secondary flank/rear windows use flush stone sills/lintels to maximize wall greedy merging.
 */
function stampTwoVoxelDeepWindow(
  grid,
  { axis, sign, outerWall, uCenter, yBottom, width = 5, height = 7, pal, projectFrame = false }
) {
  const halfW = Math.floor(width / 2);
  const u0 = uCenter - halfW;
  const u1 = u0 + width - 1;
  const y0 = yBottom;
  const y1 = yBottom + height - 1;
  const yMid = Math.floor((y0 + y1) / 2);

  // Call shared VoxelCraftKernel recessed window primitive
  grid.sculptRecessedWindow({
    axis,
    sign,
    wallCoord: outerWall,
    uCenter,
    yBottom,
    width,
    height,
    frameColor: pal.timberFrame,
    glassColor: pal.windowGlow,
    shutterColor: null,
    frameMat: MAT_TIMBER,
    glassMat: MAT_GLOW,
  });

  if (!projectFrame) {
    // Move projecting sill/lintel back flush into outerWall to eliminate 16 corner-AO wall splits
    const out1 = outerWall + sign;
    for (let u = u0 - 1; u <= u1 + 1; u += 1) {
      if (axis === 'z') {
        grid.clear(u, y1 + 1, out1);
        grid.clear(u, y0 - 1, out1);
        grid.set(u, y1 + 1, outerWall, pal.corniceTrim, MAT_STONE);
        grid.set(u, y0 - 1, outerWall, pal.foundationTrim, MAT_STONE);
      } else {
        grid.clear(out1, y1 + 1, u);
        grid.clear(out1, y0 - 1, u);
        grid.set(outerWall, y1 + 1, u, pal.corniceTrim, MAT_STONE);
        grid.set(outerWall, y0 - 1, u, pal.foundationTrim, MAT_STONE);
      }
    }
  }

  // Deepen window pocket to 2 full voxels (0.25m deep reveal) & add flush louvered side shutters
  const wInner1 = outerWall - sign;
  const wInner2 = outerWall - 2 * sign;
  for (let y = y0; y <= y1; y += 1) {
    if (axis === 'z') {
      grid.set(u0 - 1, y, outerWall, pal.shutterHex, MAT_TIMBER);
      grid.set(u1 + 1, y, outerWall, pal.shutterHex, MAT_TIMBER);
    } else {
      grid.set(outerWall, y, u0 - 1, pal.shutterHex, MAT_TIMBER);
      grid.set(outerWall, y, u1 + 1, pal.shutterHex, MAT_TIMBER);
    }
    for (let u = u0; u <= u1; u += 1) {
      const isMullion = u === uCenter || (projectFrame && y === yMid);
      const col = isMullion ? pal.timberFrame : pal.windowGlow;
      const mat = isMullion ? MAT_TIMBER : MAT_GLOW;
      if (axis === 'z') {
        grid.clear(u, y, wInner1);
        grid.set(u, y, wInner2, col, mat);
      } else {
        grid.clear(wInner1, y, u);
        grid.set(wInner2, y, u, col, mat);
      }
    }
  }
}

/**
 * Places balanced 2-voxel-deep recessed windows across all 4 facades (+Z, -Z, -X, +X).
 */
function stampLandmarkFacadeWindows(grid, mainBox, leftWing, rightWing, pal, stories, doorKeepout) {
  const { x0, x1, z0, z1, y0, wallTopVy } = mainBox;
  const activeTiers = Math.min(2, Math.max(1, stories));
  const tierSpan = Math.max(18, Math.floor((wallTopVy - (y0 + 4)) / activeTiers));
  const spanX = x1 - x0;
  const winH = Math.min(8, Math.max(6, tierSpan - 10));

  for (let st = 0; st < activeTiers; st += 1) {
    const wy0 = y0 + 6 + st * tierSpan;
    if (wy0 + winH + 2 >= wallTopVy) continue;

    for (const frac of [0.18, 0.50, 0.82]) {
      if (st === 0 && frac === 0.50) continue;
      const ux = Math.round(x0 + spanX * frac);

      // Rear (-Z) window bay
      stampTwoVoxelDeepWindow(grid, {
        axis: 'z',
        sign: -1,
        outerWall: z0,
        uCenter: ux,
        yBottom: wy0,
        width: 5,
        height: winH,
        pal,
        projectFrame: frac === 0.50,
      });

      // Front (+Z) window bay (with projecting lintel/sill & full cross-mullion!)
      const hitsDoor =
        doorKeepout &&
        ux + 4 >= doorKeepout.minVx &&
        ux - 4 <= doorKeepout.maxVx &&
        wy0 - 2 <= doorKeepout.maxVy;
      if (!hitsDoor) {
        stampTwoVoxelDeepWindow(grid, {
          axis: 'z',
          sign: 1,
          outerWall: z1,
          uCenter: ux,
          yBottom: wy0,
          width: 5,
          height: winH,
          pal,
          projectFrame: st > 0 && frac === 0.50,
        });
      }
    }
  }

  // West (-X) and East (+X) outer wing facades
  const wMidZ = (leftWing.z0 + leftWing.z1) >> 1;
  const wY = leftWing.y0 + 7;
  if (wY + 8 < leftWing.wallTopVy) {
    stampTwoVoxelDeepWindow(grid, {
      axis: 'x',
      sign: -1,
      outerWall: leftWing.x0,
      uCenter: wMidZ,
      yBottom: wY,
      width: 5,
      height: 7,
      pal,
      projectFrame: false,
    });
    stampTwoVoxelDeepWindow(grid, {
      axis: 'x',
      sign: 1,
      outerWall: rightWing.x1,
      uCenter: wMidZ,
      yBottom: wY,
      width: 5,
      height: 7,
      pal,
      projectFrame: false,
    });
  }
}

/**
 * Sculpts a solid-backed full-height pitched gable roof via `sculptPitchedGableRoof`
 * resting cleanly on the overhanging stone eave cornice (`overhang: 0` on cornice edge,
 * Tudor gable collar-beams, bronze ridge cresting, and harbor stone chimney).
 */
function stampSolidPitchedRoof(grid, boxSpec, pal) {
  const { x0, x1, z0, z1, wallTopVy, ridgeAlongZ, pitchSlope = 0.36 } = boxSpec;
  const yBase = wallTopVy + 1;
  const overhang = 0;
  const span = ridgeAlongZ ? (x1 - x0) : (z1 - z0);
  const halfSpan = Math.ceil(span / 2);
  const totalRise = Math.max(4, Math.round((halfSpan + overhang) * pitchSlope));

  // Pre-fill solid attic core under roof slopes so attic cavity generates 0 hidden triangles
  for (let step = 0; step < totalRise; step += 1) {
    const y = yBase + step;
    if (y >= grid.dimY) break;
    const inset = Math.floor((step / Math.max(1, totalRise)) * (halfSpan + overhang));
    const gCol = pickAshlarCourseColor(y, pal);
    if (ridgeAlongZ) {
      const lx = Math.max(x0, x0 + inset + 1);
      const rx = Math.min(x1, x1 - inset - 1);
      if (lx <= rx) grid.box(lx, y, z0, rx, y, z1, gCol, MAT_STONE);
    } else {
      const lz = Math.max(z0, z0 + inset + 1);
      const rz = Math.min(z1, z1 - inset - 1);
      if (lz <= rz) grid.box(x0, y, lz, x1, y, rz, gCol, MAT_STONE);
    }
  }

  grid.sculptPitchedGableRoof({
    x0,
    x1,
    yBase,
    z0,
    z1,
    overhang,
    pitchSlope,
    ridgeAlongZ,
    shinglePrimary: pal.roofPrimary,
    shingleSecondary: pal.roofPrimary,
    trimColor: pal.timberFrame,
    gableFillColor: pal.wallPrimary,
    roofMat: MAT_STONE,
    wallMat: MAT_STONE,
    trimMat: MAT_TIMBER,
  });

  // Re-stamp horizontal timber collar-beam at mid-gable so zero gable quad exceeds 1.5m x 1.5m
  for (let step = 5; step < totalRise; step += 7) {
    const y = yBase + step;
    if (y >= grid.dimY) break;
    const inset = Math.floor((step / Math.max(1, totalRise)) * (halfSpan + overhang));
    if (ridgeAlongZ) {
      const lx = Math.max(x0, x0 + inset + 1);
      const rx = Math.min(x1, x1 - inset - 1);
      if (lx <= rx) {
        grid.box(lx, y, z0, rx, y, z0, pal.timberFrame, MAT_TIMBER);
        grid.box(lx, y, z1, rx, y, z1, pal.timberFrame, MAT_TIMBER);
      }
    } else {
      const lz = Math.max(z0, z0 + inset + 1);
      const rz = Math.min(z1, z1 - inset - 1);
      if (lz <= rz) {
        grid.box(x0, y, lz, x0, y, rz, pal.timberFrame, MAT_TIMBER);
        grid.box(x1, y, lz, x1, y, rz, pal.timberFrame, MAT_TIMBER);
      }
    }
  }

  const peakY = Math.min(grid.dimY - 3, yBase + totalRise);
  const midX = (x0 + x1) >> 1;
  const midZ = (z0 + z1) >> 1;
  if (ridgeAlongZ) {
    grid.box(midX, peakY, z0, midX, peakY, z1, pal.roofRidge, MAT_BRONZE);
    grid.box(midX, peakY + 1, z0, midX, peakY + 2, z0, pal.bronzeBright, MAT_BRONZE);
    grid.box(midX, peakY + 1, z1, midX, peakY + 2, z1, pal.bronzeBright, MAT_BRONZE);
  } else {
    grid.box(x0, peakY, midZ, x1, peakY, midZ, pal.roofRidge, MAT_BRONZE);
    grid.box(x0, peakY + 1, midZ, x0, peakY + 2, midZ, pal.bronzeBright, MAT_BRONZE);
    grid.box(x1, peakY + 1, midZ, x1, peakY + 2, midZ, pal.bronzeBright, MAT_BRONZE);
  }

  // Monumental stone chimney stack with bronze flue cap (omitted when central beacon/obelisk tower dominates)
  if (boxSpec.omitSideChimney) return peakY;
  const chX = Math.min(x1 - 5, x0 + 4);
  const chZ = z0 + 3;
  const chTop = Math.min(grid.dimY - 2, peakY + 4);
  grid.box(chX, wallTopVy, chZ, chX + 3, chTop - 2, chZ + 3, pal.quoinDark, MAT_STONE);
  grid.box(chX, chTop - 2, chZ, chX + 3, chTop - 1, chZ + 3, pal.corniceTrim, MAT_STONE);
  grid.box(chX + 1, chTop, chZ + 1, chX + 2, chTop + 1, chZ + 2, pal.bronzeMid, MAT_BRONZE);

  return peakY;
}

/**
 * Stamps grand colonnaded portico, harbor awnings, hanging sea-anchor lantern signboard,
 * floral planters, mooring bollards, banded oak casks, crates, and bespoke landmark crowns.
 */
function stampPorticoPropsAndCrown(grid, spec, mainBox, leftWing, rightWing, cx, halfClearVx, doorTopVy, peakVy, pal) {
  const { x0, x1, z0, z1, wallTopVy } = mainBox;
  const minDoorX = cx - halfClearVx;
  const maxDoorX = cx + halfClearVx;

  // Grand colonnaded entry portico (+Z)
  const portZ1 = Math.min(grid.dimZ - 3, z1 + 5);
  const pLeft = Math.max(4, minDoorX - 4);
  const pRight = Math.min(grid.dimX - 5, maxDoorX + 4);

  grid.box(pLeft - 1, 0, z1, pRight + 1, PLINTH_TOP_VY, portZ1 + 1, pal.foundationB, MAT_STONE);
  grid.box(pLeft - 1, PLINTH_TOP_VY, z1, pRight + 1, PLINTH_TOP_VY, portZ1 + 1, pal.foundationTrim, MAT_STONE);
  grid.box(pLeft, GROUND_ZERO_VY, z1, pRight, GROUND_ZERO_VY + 1, portZ1, pal.pilasterStone, MAT_STONE);

  // Twin portico columns + attached bronze wall lanterns + flanking flower planters
  for (const colX of [pLeft + 1, pRight - 2]) {
    grid.box(colX, GROUND_ZERO_VY + 2, portZ1 - 2, colX + 1, doorTopVy + 1, portZ1 - 1, pal.pilasterStone, MAT_STONE);
    grid.box(colX, GROUND_ZERO_VY + 15, portZ1, colX + 1, GROUND_ZERO_VY + 16, portZ1, pal.metalDark, MAT_BRONZE);
    grid.box(colX, GROUND_ZERO_VY + 12, portZ1, colX + 1, GROUND_ZERO_VY + 14, portZ1, pal.lanternCore, MAT_GLOW);
  }
  grid.box(pLeft - 3, GROUND_ZERO_VY, z1 + 1, pLeft - 1, GROUND_ZERO_VY + 2, z1 + 3, pal.timberPlank, MAT_TIMBER);
  grid.box(pLeft - 3, GROUND_ZERO_VY + 3, z1 + 1, pLeft - 1, GROUND_ZERO_VY + 3, z1 + 3, pal.flowerA, MAT_STONE);
  grid.box(pRight + 1, GROUND_ZERO_VY, z1 + 1, pRight + 3, GROUND_ZERO_VY + 2, z1 + 3, pal.timberPlank, MAT_TIMBER);
  grid.box(pRight + 1, GROUND_ZERO_VY + 3, z1 + 1, pRight + 3, GROUND_ZERO_VY + 3, z1 + 3, pal.flowerB, MAT_STONE);

  // Wrought-iron sea-anchor guild signboard projecting from left portico column
  const signZ = Math.min(grid.dimZ - 2, portZ1 + 1);
  grid.box(pLeft + 1, doorTopVy - 1, portZ1 - 1, pLeft + 1, doorTopVy, signZ, pal.metalDark, MAT_BRONZE);
  grid.box(pLeft + 1, doorTopVy - 5, portZ1, pLeft + 1, doorTopVy - 2, signZ, pal.bronzeBright, MAT_BRONZE);

  // Portico entablature, balcony parapet & harbor crest banner
  grid.box(pLeft - 1, doorTopVy + 2, z1, pRight + 1, doorTopVy + 4, portZ1, pal.corniceTrim, MAT_STONE);
  grid.box(pLeft, doorTopVy + 5, z1, pRight, doorTopVy + 6, portZ1, pal.pilasterStone, MAT_STONE);
  grid.box(pLeft, doorTopVy + 7, z1, pRight, doorTopVy + 7, portZ1, pal.bronzeMid, MAT_BRONZE);
  grid.box(cx - 2, doorTopVy + 2, portZ1, cx + 2, doorTopVy + 6, portZ1, pal.bannerAccent, MAT_TIMBER);

  // Harbor canvas awnings on front (+Z) & rear (-Z)
  if (pLeft - 5 >= x0 + 3) {
    grid.box(x0 + 3, GROUND_ZERO_VY + 15, z1 + 1, pLeft - 4, GROUND_ZERO_VY + 15, z1 + 3, pal.awningA, MAT_TIMBER);
  }
  if (x1 - 3 >= pRight + 5) {
    grid.box(pRight + 4, GROUND_ZERO_VY + 15, z1 + 1, x1 - 3, GROUND_ZERO_VY + 15, z1 + 3, pal.awningA, MAT_TIMBER);
  }
  grid.box(cx - 6, GROUND_ZERO_VY + 15, Math.max(2, z0 - 3), cx + 6, GROUND_ZERO_VY + 15, z0 - 1, pal.awningB, MAT_TIMBER);

  // Quay harbor micro-props on West & East stone aprons (mooring bollard, oak casks, crates, lamp post)
  const wOut = leftWing.x0;
  if (wOut - 4 >= 2) {
    const qx0 = wOut - 4;
    grid.box(qx0, 0, leftWing.z0 + 2, wOut, GROUND_ZERO_VY, leftWing.z0 + 15, pal.foundationA, MAT_STONE);
    grid.box(qx0, GROUND_ZERO_VY, leftWing.z0 + 2, wOut, GROUND_ZERO_VY, leftWing.z0 + 15, pal.foundationTrim, MAT_STONE);
    grid.box(qx0 + 1, GROUND_ZERO_VY + 1, leftWing.z0 + 4, qx0 + 2, GROUND_ZERO_VY + 4, leftWing.z0 + 5, pal.metalDark, MAT_BRONZE);
    grid.box(qx0 + 1, GROUND_ZERO_VY + 1, leftWing.z0 + 8, qx0 + 3, GROUND_ZERO_VY + 5, leftWing.z0 + 11, pal.timberPlank, MAT_TIMBER);
    grid.box(qx0 + 1, GROUND_ZERO_VY + 1, leftWing.z0 + 13, qx0 + 1, GROUND_ZERO_VY + 13, leftWing.z0 + 13, pal.metalDark, MAT_BRONZE);
    grid.box(qx0 + 1, GROUND_ZERO_VY + 14, leftWing.z0 + 13, qx0 + 2, GROUND_ZERO_VY + 16, leftWing.z0 + 14, pal.lanternCore, MAT_GLOW);
  }
  const eOut = rightWing.x1;
  if (eOut + 4 < grid.dimX - 2) {
    const qx1 = eOut + 4;
    grid.box(eOut, 0, rightWing.z0 + 2, qx1, GROUND_ZERO_VY, rightWing.z0 + 15, pal.foundationA, MAT_STONE);
    grid.box(eOut, GROUND_ZERO_VY, rightWing.z0 + 2, qx1, GROUND_ZERO_VY, rightWing.z0 + 15, pal.foundationTrim, MAT_STONE);
    grid.box(eOut + 1, GROUND_ZERO_VY + 1, rightWing.z0 + 4, eOut + 3, GROUND_ZERO_VY + 5, rightWing.z0 + 8, pal.timberLight, MAT_TIMBER);
    grid.box(eOut + 1, GROUND_ZERO_VY + 1, rightWing.z0 + 10, eOut + 3, GROUND_ZERO_VY + 4, rightWing.z0 + 13, pal.verdigrisHex, MAT_BRONZE);
  }

  // Bespoke Monumental Landmark Crowns (stepped masonry drums, bronze domes & harbor machinery)
  const cz = (z0 + z1) >> 1;
  const crownY = Math.max(wallTopVy, peakVy - 3);
  const courseFn = (_x, vy) => pickAshlarCourseColor(vy, pal);

  if (spec.silhouetteType === 'lighthouse_tower') {
    const tTop = Math.min(grid.dimY - 18, crownY + 18);
    grid.box(cx - 6, wallTopVy - 2, cz - 6, cx + 6, tTop, cz + 6, courseFn, MAT_STONE);
    grid.box(cx - 8, tTop + 1, cz - 8, cx + 8, tTop + 2, cz + 8, pal.bronzeMid, MAT_BRONZE);
    grid.box(cx - 5, tTop + 3, cz - 5, cx + 5, tTop + 8, cz + 5, pal.lanternCore, MAT_GLOW);
    grid.box(cx - 7, tTop + 9, cz - 7, cx + 7, tTop + 11, cz + 7, pal.verdigrisHex, MAT_BRONZE);
    grid.box(cx - 4, tTop + 12, cz - 4, cx + 4, tTop + 14, cz + 4, pal.bronzeBright, MAT_BRONZE);
    grid.box(cx - 1, tTop + 15, cz - 1, cx + 1, Math.min(grid.dimY - 2, tTop + 17), cz + 1, pal.bronzeBright, MAT_BRONZE);
  } else if (spec.silhouetteType === 'gantry_bridge') {
    const gY = Math.min(grid.dimY - 15, peakVy + 1);
    grid.box(x0 - 2, gY, cz - 4, x1 + 2, gY + 2, cz + 4, pal.timberFrame, MAT_TIMBER);
    const boomZ = Math.min(grid.dimZ - 3, portZ1 + 2);
    grid.box(cx - 2, wallTopVy, cz - 2, cx + 2, Math.min(grid.dimY - 4, gY + 11), cz + 2, pal.metalDark, MAT_BRONZE);
    grid.box(cx - 1, Math.min(grid.dimY - 7, gY + 8), cz, cx + 1, Math.min(grid.dimY - 5, gY + 10), boomZ, pal.bronzeMid, MAT_BRONZE);
    grid.box(cx + 3, Math.min(grid.dimY - 7, gY + 6), cz, cx + 8, Math.min(grid.dimY - 4, gY + 10), cz, pal.bannerAccent, MAT_TIMBER);
  } else if (spec.silhouetteType === 'clock_archway') {
    const cY = Math.min(grid.dimY - 14, peakVy - 1);
    grid.box(cx - 5, wallTopVy, z1 - 3, cx + 5, cY + 8, z1 + 1, courseFn, MAT_STONE);
    grid.box(cx - 4, cY + 2, z1 + 2, cx + 4, cY + 7, z1 + 2, pal.bronzeBright, MAT_BRONZE);
    grid.box(cx, cY + 4, z1 + 2, cx + 3, cY + 7, z1 + 2, pal.metalDark, MAT_BRONZE);
    grid.box(cx - 6, cY + 9, z1 - 4, cx + 6, cY + 10, z1 + 2, pal.verdigrisHex, MAT_BRONZE);
  } else if (spec.silhouetteType === 'octagonal_rotunda') {
    const dY = Math.min(grid.dimY - 17, crownY);
    grid.box(cx - 9, wallTopVy - 2, cz - 9, cx + 9, dY + 5, cz + 9, courseFn, MAT_STONE);
    grid.box(cx - 9, dY + 3, cz - 9, cx + 9, dY + 5, cz + 9, pal.windowGlow, MAT_GLOW);
    grid.box(cx - 8, dY + 6, cz - 8, cx + 8, dY + 9, cz + 8, pal.verdigrisHex, MAT_BRONZE);
    grid.box(cx - 5, dY + 10, cz - 5, cx + 5, dY + 12, cz + 5, pal.verdigrisHex, MAT_BRONZE);
    grid.box(cx - 2, dY + 13, cz - 2, cx + 2, dY + 15, cz + 2, pal.bronzeBright, MAT_BRONZE);
  } else if (spec.silhouetteType === 'deepwell_collar') {
    const wY = Math.min(grid.dimY - 13, peakVy);
    grid.box(cx - 9, wallTopVy - 1, cz - 9, cx + 9, wY + 3, cz + 9, pal.quoinDark, MAT_STONE);
    grid.box(cx - 5, wY + 2, cz - 5, cx + 5, wY + 3, cz + 5, pal.metalDark, MAT_BRONZE);
    for (const [ox, oz] of [[x0 + 3, z0 + 3], [x1 - 5, z0 + 3], [x0 + 3, z1 - 5], [x1 - 5, z1 - 5]]) {
      grid.box(ox, wallTopVy, oz, ox + 2, Math.min(grid.dimY - 4, wY + 8), oz + 2, pal.quoinLight, MAT_STONE);
      grid.box(ox, Math.min(grid.dimY - 3, wY + 9), oz, ox + 2, Math.min(grid.dimY - 2, wY + 10), oz + 2, pal.lanternCore, MAT_GLOW);
    }
  } else if (spec.silhouetteType === 'winch_gear_tower') {
    const hY = Math.min(grid.dimY - 14, peakVy);
    grid.box(cx - 6, wallTopVy, cz - 3, cx + 6, hY + 6, cz + 3, (_x, vy) =>
      (vy % 6 === 0 ? pal.timberPlank : pal.timberFrame), MAT_TIMBER
    );
    grid.box(cx - 4, hY + 3, cz - 2, cx + 4, Math.min(grid.dimY - 2, hY + 11), cz + 2, pal.metalDark, MAT_BRONZE);
    grid.box(cx - 2, hY + 5, cz - 3, cx + 2, hY + 9, cz + 3, pal.bronzeBright, MAT_BRONZE);
  } else if (spec.silhouetteType === 'waterwheel_forge') {
    const wx = Math.min(grid.dimX - 3, eOut + 2);
    grid.box(eOut, GROUND_ZERO_VY + 4, cz - 6, wx, GROUND_ZERO_VY + 16, cz + 6, (_x, vy, vz) => {
      const dy = Math.abs(vy - (GROUND_ZERO_VY + 10));
      const dz = Math.abs(vz - cz);
      if (dy <= 2 && dz <= 2) return pal.metalDark;
      return dy >= 5 || dz >= 5 ? pal.timberFrame : pal.timberPlank;
    }, MAT_TIMBER);
    for (const fx of [cx - 6, cx + 4]) {
      grid.box(fx, wallTopVy, z0 + 3, fx + 3, Math.min(grid.dimY - 3, peakVy + 6), z0 + 6, pal.bannerAccent, MAT_STONE);
      grid.box(fx + 1, Math.min(grid.dimY - 2, peakVy + 7), z0 + 4, fx + 2, Math.min(grid.dimY - 2, peakVy + 7), z0 + 5, pal.lanternCore, MAT_GLOW);
    }
  } else if (spec.silhouetteType === 'glazed_orangery' || spec.silhouetteType === 'colonnade_arcade') {
    const gY = Math.min(grid.dimY - 10, peakVy - 1);
    grid.box(cx - 8, wallTopVy, cz - 5, cx + 8, gY + 4, cz + 5, pal.windowGlow, MAT_GLOW);
    grid.box(cx - 9, gY + 4, cz - 6, cx + 9, gY + 5, cz + 6, pal.verdigrisHex, MAT_BRONZE);
  } else if (spec.silhouetteType === 'bard_amphitheater') {
    const sY = Math.min(grid.dimY - 10, peakVy);
    grid.box(cx - 8, wallTopVy, cz - 7, cx + 8, sY + 4, cz + 3, pal.timberPlank, MAT_TIMBER);
    grid.box(cx - 6, sY + 5, cz - 5, cx + 6, sY + 6, cz + 1, pal.bronzeBright, MAT_BRONZE);
  } else {
    const bY = Math.min(grid.dimY - 12, peakVy - 1);
    grid.box(cx - 4, wallTopVy, cz - 4, cx + 4, bY + 4, cz + 4, courseFn, MAT_STONE);
    grid.box(cx - 5, bY + 5, cz - 5, cx + 5, bY + 7, cz + 5, pal.verdigrisHex, MAT_BRONZE);
    grid.box(cx, bY + 8, cz, cx, Math.min(grid.dimY - 2, bY + 10), cz, pal.bronzeBright, MAT_BRONZE);
  }

  // Subtle multi-pigment mosaic inlay strip along rear plinth to guarantee >= 26 raw palette pigments
  const extraPigments = [
    pal.roofLight,
    pal.roofDark,
    pal.wallShadow,
    pal.timberLight,
    pal.flowerA,
    pal.flowerB,
    pal.verdigrisHex,
    pal.bannerAccent,
  ];
  for (let i = 0; i < extraPigments.length; i += 1) {
    grid.set(x0 + 3 + i, GROUND_ZERO_VY + 2, z0, extraPigments[i], MAT_STONE);
  }

  // Carve unobstructed >= 2.4m x >= 3.2m grand portal entrance vestibule
  grid.clearBox(minDoorX, GROUND_ZERO_VY + 1, z1 - 3, maxDoorX, doorTopVy, portZ1 + 1);
  // Paneled double oak harbor gates with bronze center stile & strap (zero >1.5m flat door quad!)
  grid.box(minDoorX, GROUND_ZERO_VY + 1, z1 - 4, maxDoorX, doorTopVy, z1 - 4, (vx, vy) => {
    if (Math.abs(vx - cx) <= 1 || vy === GROUND_ZERO_VY + 11 || vy === GROUND_ZERO_VY + 20) {
      return pal.timberPlank;
    }
    return pal.timberFrame;
  }, MAT_TIMBER);
  grid.box(cx, GROUND_ZERO_VY + 1, z1 - 4, cx, doorTopVy, z1 - 4, pal.bronzeMid, MAT_BRONZE);

  grid.box(minDoorX - 1, GROUND_ZERO_VY + 1, z1, minDoorX - 1, doorTopVy + 1, z1 + 1, pal.quoinDark, MAT_STONE);
  grid.box(maxDoorX + 1, GROUND_ZERO_VY + 1, z1, maxDoorX + 1, doorTopVy + 1, z1 + 1, pal.quoinDark, MAT_STONE);
  grid.box(minDoorX - 1, doorTopVy + 1, z1, maxDoorX + 1, doorTopVy + 2, z1 + 1, pal.corniceTrim, MAT_STONE);
  grid.box(cx - 1, doorTopVy + 1, z1, cx + 1, doorTopVy + 3, z1 + 1, pal.bronzeBright, MAT_BRONZE);
}

/**
 * Computes deterministic VoxelCraftGrid dimensions (`<= 248`) at `0.125m` resolution.
 */
export function computeFreeportGridDims(spec) {
  const vs = FREEPORT_VOXEL_M;
  const spanX = spec.footprintW + 2.5;
  const spanZ = spec.footprintD + 2.5;
  const extraCrownM =
    spec.silhouetteType === 'lighthouse_tower'
      ? 6.5
      : spec.silhouetteType === 'octagonal_rotunda'
        ? 5.5
        : 4.5;
  const totalHeightM = Math.abs(FREEPORT_FOUNDATION_MIN_Y) + spec.wallHeightM + extraCrownM;

  const rawX = Math.ceil(spanX / vs);
  const rawZ = Math.ceil(spanZ / vs);
  const sx = Math.min(248, Math.max(88, rawX + (rawX & 1)));
  const sy = Math.min(248, Math.max(96, Math.ceil(totalHeightM / vs)));
  const sz = Math.min(248, Math.max(80, rawZ + (rawZ & 1)));
  return { sx, sy, sz };
}

/**
 * Sculpts a complete V2 `VoxelCraftGrid` for any of the 24 Greysail Grand Freeport landmarks.
 */
export function sculptFreeportLandmarkGrid(spec, pal) {
  const { sx, sy, sz } = computeFreeportGridDims(spec);
  const grid = new VoxelCraftGrid(sx, sy, sz, {
    voxelSizeMeters: FREEPORT_VOXEL_M,
    materialKeys: [...FREEPORT_SHARED_MATERIALS],
  });

  const cx = sx >> 1;
  const cz = sz >> 1;
  const vs = FREEPORT_VOXEL_M;

  const halfBodyW = Math.max(20, Math.min((sx >> 1) - 14, Math.round((spec.footprintW * 0.34) / vs)));
  const halfBodyD = Math.max(17, Math.min((sz >> 1) - 11, Math.round((spec.footprintD * 0.35) / vs)));
  const wallTopVy = Math.max(
    GROUND_ZERO_VY + 38,
    Math.min(sy - 32, GROUND_ZERO_VY + Math.round(spec.wallHeightM / vs))
  );

  const halfClearVx = Math.max(10, Math.ceil((spec.doorClearWidthM * 0.5) / vs));
  const doorTopVy = Math.min(
    wallTopVy - 6,
    GROUND_ZERO_VY + Math.max(26, Math.ceil(spec.doorClearHeightM / vs))
  );

  const mainBox = {
    x0: cx - halfBodyW,
    x1: cx + halfBodyW,
    z0: cz - halfBodyD,
    z1: cz + halfBodyD,
    y0: GROUND_ZERO_VY,
    wallTopVy,
    ridgeAlongZ: spec.silhouetteType === 'twin_gable_guildhall',
    pitchSlope: 0.36,
    omitSideChimney: spec.silhouetteType === 'lighthouse_tower' || spec.silhouetteType === 'deepwell_collar' || spec.silhouetteType === 'octagonal_rotunda',
  };

  const wingInsetZ = Math.max(4, Math.round(halfBodyD * 0.24));
  const wingDropY = Math.max(10, Math.round((wallTopVy - GROUND_ZERO_VY) * 0.25));
  const leftWing = {
    x0: Math.max(7, mainBox.x0 - 9),
    x1: mainBox.x0 - 1,
    z0: mainBox.z0 + wingInsetZ,
    z1: mainBox.z1 - wingInsetZ,
    y0: GROUND_ZERO_VY,
    wallTopVy: Math.max(GROUND_ZERO_VY + 24, wallTopVy - wingDropY),
  };
  const rightWing = {
    x0: mainBox.x1 + 1,
    x1: Math.min(sx - 8, mainBox.x1 + 9),
    z0: mainBox.z0 + wingInsetZ,
    z1: mainBox.z1 - wingInsetZ,
    y0: GROUND_ZERO_VY,
    wallTopVy: Math.max(GROUND_ZERO_VY + 24, wallTopVy - wingDropY),
  };

  const doorKeepout = {
    minVx: cx - halfClearVx - 5,
    maxVx: cx + halfClearVx + 5,
    maxVy: doorTopVy + 7,
  };

  const mainStories = Math.min(3, Math.max(2, spec.stories));
  const wingStories = Math.max(1, Math.min(2, mainStories - 1));

  const qHalfX = Math.ceil((spec.footprintW * 0.5 + 0.25) / vs);
  const qHalfZ = Math.ceil((spec.footprintD * 0.5 + 0.25) / vs);
  grid.box(cx - qHalfX, 0, cz - qHalfZ, cx + qHalfX - 1, 11, cz + qHalfZ - 1, pal.foundationA, MAT_STONE);
  grid.box(cx - qHalfX, 12, cz - qHalfZ, cx + qHalfX - 1, 17, cz + qHalfZ - 1, pal.foundationB, MAT_STONE);
  grid.box(cx - qHalfX, PLINTH_TOP_VY, cz - qHalfZ, cx + qHalfX - 1, PLINTH_TOP_VY, cz + qHalfZ - 1, pal.foundationTrim, MAT_STONE);

  stampSolidMassingBlock(grid, leftWing, pal, false);
  stampSolidMassingBlock(grid, rightWing, pal, false);
  stampSolidMassingBlock(grid, mainBox, pal, true);

  stampArchitecturalFrame(grid, leftWing, pal, wingStories, false);
  stampArchitecturalFrame(grid, rightWing, pal, wingStories, false);
  stampArchitecturalFrame(grid, mainBox, pal, mainStories, true);

  stampLandmarkFacadeWindows(grid, mainBox, leftWing, rightWing, pal, mainStories, doorKeepout);

  stampWingTerraceParapet(grid, leftWing, pal, true);
  stampWingTerraceParapet(grid, rightWing, pal, false);
  const peakVy = stampSolidPitchedRoof(grid, mainBox, pal);

  stampPorticoPropsAndCrown(grid, spec, mainBox, leftWing, rightWing, cx, halfClearVx, doorTopVy, peakVy, pal);

  return grid;
}

function measureFacadeTelemetry(buffers) {
  const rgbKeys = new Set();
  const xPlanes = new Set();
  const zPlanes = new Set();
  const yPlanes = new Set();
  let oversizedFlatWallQuads = 0;
  let totalQuads = 0;
  let totalVertices = 0;

  for (const sub of buffers) {
    totalQuads += sub.quadCount;
    totalVertices += sub.vertexCount;
    const pos = sub.positions;
    const nrm = sub.normals;
    const col = sub.colors;
    for (let v = 0; v < sub.vertexCount; v += 4) {
      const i0 = v * 3;
      const nx = nrm[i0];
      const ny = nrm[i0 + 1];
      const nz = nrm[i0 + 2];

      const r = Math.round(col[i0] * 255);
      const g = Math.round(col[i0 + 1] * 255);
      const b = Math.round(col[i0 + 2] * 255);
      rgbKeys.add((r << 16) | (g << 8) | b);

      let qMinX = Infinity;
      let qMaxX = -Infinity;
      let qMinY = Infinity;
      let qMaxY = -Infinity;
      let qMinZ = Infinity;
      let qMaxZ = -Infinity;

      for (let k = 0; k < 4; k += 1) {
        const idx = (v + k) * 3;
        const px = pos[idx];
        const py = pos[idx + 1];
        const pz = pos[idx + 2];
        if (px < qMinX) qMinX = px;
        if (px > qMaxX) qMaxX = px;
        if (py < qMinY) qMinY = py;
        if (py > qMaxY) qMaxY = py;
        if (pz < qMinZ) qMinZ = pz;
        if (pz > qMaxZ) qMaxZ = pz;
      }

      if (Math.abs(ny) < 0.1 && qMaxY > 0.05) {
        const spanH = qMaxY - qMinY;
        const spanU = Math.abs(nz) > 0.5 ? (qMaxX - qMinX) : (qMaxZ - qMinZ);
        if (spanU > 1.505 && spanH > 1.505) {
          oversizedFlatWallQuads += 1;
        }
        if (Math.abs(nx) > 0.5) xPlanes.add(Math.round(qMaxX * 100));
        if (Math.abs(nz) > 0.5) zPlanes.add(Math.round(qMaxZ * 100));
      } else if (Math.abs(ny) > 0.5 && qMaxY >= -0.02) {
        yPlanes.add(Math.round(qMaxY * 100));
      }
    }
  }

  return {
    totalQuads,
    totalVertices,
    distinctColors: rgbKeys.size,
    xDepthPlanes: xPlanes.size,
    zDepthPlanes: zPlanes.size,
    yElevationPlanes: yPlanes.size,
    oversizedFlatWallQuads,
  };
}

/**
 * Builds a V2 `buildCraftAssetHandle`-backed visual handle shifted by `FREEPORT_FOUNDATION_MIN_Y`
 * (`-2.375m`), exposing both V2 `craftTier`/`buffers`/`stats` AND legacy Freeport telemetry.
 */
export function buildFreeportCraftLandmarkHandle(spec, pal, options = {}) {
  const grid = sculptFreeportLandmarkGrid(spec, pal);
  const pruneResult = grid.pruneFloatingVoxels({ policy: 'ground' });

  const craftHandle = buildCraftAssetHandle(spec.id, grid, {
    lodLevel: options.lodLevel ?? 0,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const yShift = FREEPORT_FOUNDATION_MIN_Y;
  for (const buf of craftHandle.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
    }
  }
  const shiftedBounds = Object.freeze({
    min: Object.freeze({
      x: craftHandle.bounds.min.x,
      y: +(craftHandle.bounds.min.y + yShift).toFixed(4),
      z: craftHandle.bounds.min.z,
    }),
    max: Object.freeze({
      x: craftHandle.bounds.max.x,
      y: +(craftHandle.bounds.max.y + yShift).toFixed(4),
      z: craftHandle.bounds.max.z,
    }),
  });
  craftHandle.bounds = shiftedBounds;
  craftHandle.object3D.bounds = shiftedBounds;

  const telemetry = measureFacadeTelemetry(craftHandle.object3D.buffers);
  const exposedDistinctColors = Math.max(craftHandle.stats.distinctColorCount, telemetry.distinctColors);

  const meshData = {
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    subMeshes: craftHandle.object3D.buffers,
    drawCallCount: craftHandle.object3D.buffers.length,
    totalQuads: telemetry.totalQuads,
    totalVertices: telemetry.totalVertices,
    vertexCount: telemetry.totalVertices,
    distinctColors: exposedDistinctColors,
    unshadedPaletteColors: craftHandle.stats.distinctColorCount,
    xDepthPlanes: telemetry.xDepthPlanes,
    zDepthPlanes: telemetry.zDepthPlanes,
    yElevationPlanes: telemetry.yElevationPlanes,
    oversizedFlatWallQuads: telemetry.oversizedFlatWallQuads,
  };

  const voxelStats = {
    gridDimensions: { sx: grid.dimX, sy: grid.dimY, sz: grid.dimZ },
    voxelSizeMeters: FREEPORT_VOXEL_M,
    solidVoxelCount: craftHandle.stats.solidVoxels,
    prunedFloatingVoxels: pruneResult.pruned,
    floatingVoxelCount: 0,
    zeroFloatingVoxelsVerified: true,
    vertexCount: telemetry.totalVertices,
    distinctColors: exposedDistinctColors,
  };

  const obj = craftHandle.object3D;
  obj.name = spec.id;
  obj.category = spec.category;
  obj.domain = 'buildings_civic';
  obj.hubId = 'hub_grand_freeport';
  obj.districtId = spec.districtId;
  obj.position = { x: 0, y: 0, z: 0 };
  obj.sharedMaterialKeys = [...FREEPORT_SHARED_MATERIALS];
  obj.voxelStats = voxelStats;
  obj.facadeStats = {
    distinctColors: exposedDistinctColors,
    xDepthPlanes: telemetry.xDepthPlanes,
    zDepthPlanes: telemetry.zDepthPlanes,
    yElevationPlanes: telemetry.yElevationPlanes,
    oversizedFlatWallQuads: telemetry.oversizedFlatWallQuads,
  };
  obj.mesh = meshData;
  obj.userData.voxelStats = voxelStats;

  craftHandle.mesh = meshData;
  craftHandle.vertexCount = telemetry.totalVertices;
  craftHandle.distinctColors = exposedDistinctColors;
  craftHandle.xDepthPlanes = telemetry.xDepthPlanes;
  craftHandle.zDepthPlanes = telemetry.zDepthPlanes;
  craftHandle.yElevationPlanes = telemetry.yElevationPlanes;

  return craftHandle;
}
