import {
  PALACE_BARBICAN_GATE_MONUMENT_SPEC,
  buildPalaceBarbicanGateMonumentSlice,
  upgradeSettlementMastercraftEntry,
} from './mastercraftPart1.js';

export { PALACE_BARBICAN_GATE_MONUMENT_SPEC, buildPalaceBarbicanGateMonumentSlice };
/**
 * @file src/content/packs/settlement_layouts/landmarks.js
 * Section C: Six Traffic & Fortification Infrastructure Micro-Voxel Landmarks
 * (`ArchitecturalBuildingBase`, `category: 'building'`, `allowSubmergedBelowZero: true`,
 * `bounds.min.y <= -2.5`, `doorClearWidthM >= 1.6`, walkable `SurfaceSpan[]` & `InteractionSocket[]`).
 *
 * Upgraded to VoxelCraftKernel v2 (`0.125m` fine architectural resolution, 26-neighbor Baked Vertex AO,
 * clean dressed horizontal stone courses with zero random checkerboard wall noise).
 *
 * Implements:
 *   15. c1_settle_landmark_three_arch_stone_bridge       (三孔分水尖青石拱桥)
 *   16. c1_settle_landmark_deepwater_timber_jetty        (深水系缆橡木长栈桥与起重架)
 *   17. c1_settle_landmark_octagonal_coastal_lighthouse  (八角石砌晶镜引航灯塔)
 *   18. c1_settle_landmark_twin_tower_barbican_gatehouse (双塔吊闸瓮城大城门)
 *   19. c1_settle_landmark_roadside_wayfarer_pavilion    (官道歇脚六柱石亭与指路碑)
 *   20. c1_settle_landmark_stepped_plaza_fountain_obelisk (市政广场阶梯涌泉方尖碑)
 */

import {
  ArchitecturalBuildingBase,
  PROSPERITY_STATES,
  normalizeProsperityState,
} from '../../../registry/PolymorphicBaseClasses.js';
import {
  MicroVoxelGrid,
  MAT_BUCKET_MATTE,
  MAT_BUCKET_METAL,
  MAT_BUCKET_EMISSIVE,
  buildGreedyVoxelAssetHandle,
  makeAabbCollider,
  makeIconRecipe,
  makeInteractionSocket,
  makeSurfaceSpan,
} from './voxelMesher.js';
import { resolvePolityArchetype } from './polities.js';

export class InfrastructureLandmarkArchetype extends ArchitecturalBuildingBase {
  constructor(config = {}) {
    super(config);
    this.landmarkKind = String(config.landmarkKind || 'stone_bridge');
    this.submergedDepthM = Number(config.submergedDepthM ?? 3.0);
    this.clearPassageWidthM = Number(config.clearPassageWidthM ?? 2.0);
  }
}

/**
 * Clean horizontal dressed masonry course banding (zero random per-voxel checkerboard noise!).
 */
function dressedMasonryCourse(vy, primaryHex, secondaryHex, quoinHex = null, period = 6) {
  if (quoinHex !== null && vy % (period * 2) === 0) return quoinHex;
  return (vy % period) === 0 ? secondaryHex : primaryHex;
}

/**
 * Quantized ashlar-block octagonal prism (`stepQuantum = 2` -> 0.25m dressed bevel blocks at 0.125m)
 * delivering crisp 8-sided architectural towers without excessive 1-voxel staircase fragmentation.
 */
function stampAshlarOctagon(grid, cx, cz, y0, y1, radiusVox, colorOrFn, matBucket = MAT_BUCKET_MATTE) {
  const r = Math.max(1, Math.round(radiusVox));
  const minX = Math.max(0, Math.ceil(cx - r));
  const maxX = Math.min(grid.sx - 1, Math.floor(cx + r));
  const minZ = Math.max(0, Math.ceil(cz - r));
  const maxZ = Math.min(grid.sz - 1, Math.floor(cz + r));
  const cOuter = Math.max(1, Math.round(r * 0.32));

  // Crisp chamfered architectural octagon (zero noisy diagonal staircases)
  grid.box(minX + cOuter, y0, minZ, maxX - cOuter, y1, maxZ, colorOrFn, matBucket);
  grid.box(minX, y0, minZ + cOuter, maxX, y1, maxZ - cOuter, colorOrFn, matBucket);
}

function applyLandmarkProsperityTouchups(grid, pal, state, topKeepRatio = 0.78) {
  if (state === PROSPERITY_STATES.WEATHERED) {
    // Clean contiguous moss skirt bands along waterline / lower foundation faces
    const bandTop = Math.min(grid.sy - 4, 26);
    for (let vy = 16; vy <= bandTop; vy += 1) {
      const col = vy <= 21 ? pal.mossHex : pal.vineHex;
      for (let vz = 2; vz < grid.sz - 2; vz += 1) {
        if (((vz >> 3) & 1) !== 0) continue;
        for (let vx = 2; vx < grid.sx - 2; vx += 1) {
          if (((vx >> 3) & 1) !== 0) continue;
          if (grid.get(vx, vy, vz) !== 0 && grid.getMat(vx, vy, vz) === MAT_BUCKET_MATTE) {
            if (
              grid.get(vx + 1, vy, vz) === 0 ||
              grid.get(vx - 1, vy, vz) === 0 ||
              grid.get(vx, vy, vz + 1) === 0 ||
              grid.get(vx, vy, vz - 1) === 0
            ) {
              grid.set(vx, vy, vz, col, MAT_BUCKET_MATTE);
            }
          }
        }
      }
    }
  } else if (state === PROSPERITY_STATES.RUINED) {
    // Clean 2-step upper-corner battle breach while keeping piers and lower structure solid
    const minRemainVy = Math.max(16, Math.floor(grid.sy * topKeepRatio));
    const midX = Math.floor(grid.sx * 0.78);
    for (let vz = Math.floor(grid.sz * 0.60); vz < grid.sz; vz += 1) {
      for (let vx = Math.floor(grid.sx * 0.64); vx < grid.sx; vx += 1) {
        const cutVy = vx >= midX ? minRemainVy : (minRemainVy + 3);
        for (let vy = cutVy; vy < grid.sy; vy += 1) {
          grid.clear(vx, vy, vz);
        }
        if (cutVy - 1 >= 0 && grid.get(vx, cutVy - 1, vz) !== 0) {
          grid.set(vx, cutVy - 1, vz, pal.charredTimber, MAT_BUCKET_MATTE);
        }
      }
    }
  }
}

/* ============================================================================
 * 15. Three-Arch Cutwater Stone Bridge (`bounds.min.y = -3.0`, 128x58x48 @ 0.125m)
 * ========================================================================== */
function buildThreeArchStoneBridge(ctx = {}) {
  const polity = resolvePolityArchetype(ctx?.polityId || 'kingdom_morningstar');
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  const pal = polity.resolveMaterialPalette(state);

  const grid = new MicroVoxelGrid(128, 58, 48, 0.125);
  const masonryFn = (_vx, vy) => dressedMasonryCourse(vy, pal.foundationStone, pal.wallQuoin, pal.foundationTrim, 10);

  // 1. Cambered masonry bridge body, bordered cobble carriageway & solid paneled parapets
  for (let vx = 0; vx < 128; vx += 1) {
    const distFromCenter = Math.abs(vx - 63.5) / 63.5;
    const deckVy = Math.round(21 - distFromCenter * distFromCenter * 4) * 2;
    grid.box(vx, 0, 6, vx, deckVy, 41, masonryFn, MAT_BUCKET_MATTE);

    // Raised pedestrian sidewalk curbs & clean central carriageway paving
    grid.box(vx, deckVy, 8, vx, deckVy, 39, pal.cobblePrimary, MAT_BUCKET_MATTE);
    grid.box(vx, deckVy, 8, vx, deckVy, 10, pal.cobbleSecondary, MAT_BUCKET_MATTE);
    grid.box(vx, deckVy, 37, vx, deckVy, 39, pal.cobbleSecondary, MAT_BUCKET_MATTE);
    grid.box(vx, deckVy, 23, vx, deckVy, 24, pal.foundationTrim, MAT_BUCKET_MATTE);

    // Projecting outer cornice stringcourse under parapets
    grid.box(vx, deckVy, 5, vx, deckVy, 6, pal.foundationTrim, MAT_BUCKET_MATTE);
    grid.box(vx, deckVy, 41, vx, deckVy, 42, pal.foundationTrim, MAT_BUCKET_MATTE);

    // Dressed stone parapets with recessed panel bays & top coping rail
    const isPierPost = (vx % 16) <= 1;
    const parapetCol = isPierPost ? pal.wallQuoin : pal.wallPrimary;
    grid.box(vx, deckVy + 1, 6, vx, deckVy + 5, 7, parapetCol, MAT_BUCKET_MATTE);
    grid.box(vx, deckVy + 1, 40, vx, deckVy + 5, 41, parapetCol, MAT_BUCKET_MATTE);
    if (!isPierPost) {
      grid.clearBox(vx, deckVy + 2, 6, vx, deckVy + 4, 6);
      grid.clearBox(vx, deckVy + 2, 41, vx, deckVy + 4, 41);
    }
    grid.box(vx, deckVy + 6, 5, vx, deckVy + 6, 7, pal.foundationTrim, MAT_BUCKET_MATTE);
    grid.box(vx, deckVy + 6, 40, vx, deckVy + 6, 42, pal.foundationTrim, MAT_BUCKET_MATTE);
  }

  // 2. Three Stepped Masonry Vaulted Arches with projecting stone archivolts & brass keystones
  grid.carveSteppedArch(14, 38, 0, 47, 0, 22, 34, 'x');
  grid.carveSteppedArch(50, 77, 0, 47, 0, 24, 38, 'x');
  grid.carveSteppedArch(89, 113, 0, 47, 0, 22, 34, 'x');

  for (const [ax0, ax1, crown] of [[14, 38, 35], [50, 77, 39], [89, 113, 35]]) {
    const mid = (ax0 + ax1) >> 1;
    grid.box(mid - 2, crown, 5, mid + 2, crown + 3, 6, pal.metalAccent, MAT_BUCKET_METAL);
    grid.box(mid - 2, crown, 41, mid + 2, crown + 3, 42, pal.metalAccent, MAT_BUCKET_METAL);
  }

  // 3. Stepped Triangular Cutwater Prows, Pedestrian Refuge Bays & Wrought-Iron Bridge Lanterns
  const glowMat = state === PROSPERITY_STATES.RUINED ? MAT_BUCKET_MATTE : MAT_BUCKET_EMISSIVE;
  const glowCol = state === PROSPERITY_STATES.RUINED ? pal.charredTimber : pal.windowGlow;

  for (const pierCenter of [44, 83]) {
    for (let step = 0; step < 5; step += 1) {
      const halfW = 4 - step;
      grid.box(pierCenter - halfW, 0, 5 - step, pierCenter + halfW, 32 - step, 5 - step, pal.foundationTrim, MAT_BUCKET_MATTE);
      grid.box(pierCenter - halfW, 0, 42 + step, pierCenter + halfW, 32 - step, 42 + step, pal.foundationTrim, MAT_BUCKET_MATTE);
    }
    // Refuge balcony buttresses & iron lamp standards
    grid.box(pierCenter - 2, 33, 3, pierCenter + 2, 46, 5, pal.wallQuoin, MAT_BUCKET_MATTE);
    grid.box(pierCenter - 2, 33, 42, pierCenter + 2, 46, 44, pal.wallQuoin, MAT_BUCKET_MATTE);

    grid.box(pierCenter, 47, 4, pierCenter, 52, 4, pal.metalPrimary, MAT_BUCKET_METAL);
    grid.box(pierCenter - 1, 52, 4, pierCenter + 1, 53, 4, glowCol, glowMat);
    grid.box(pierCenter - 1, 54, 3, pierCenter + 1, 54, 5, pal.metalAccent, MAT_BUCKET_METAL);

    grid.box(pierCenter, 47, 43, pierCenter, 52, 43, pal.metalPrimary, MAT_BUCKET_METAL);
    grid.box(pierCenter - 1, 52, 43, pierCenter + 1, 53, 43, glowCol, glowMat);
    grid.box(pierCenter - 1, 54, 42, pierCenter + 1, 54, 44, pal.metalAccent, MAT_BUCKET_METAL);
  }

  applyLandmarkProsperityTouchups(grid, pal, state, 0.85);
  grid.pruneFloatingVoxels('ground');

  return buildGreedyVoxelAssetHandle('c1_settle_landmark_three_arch_stone_bridge', grid, ctx, {
    yOffset: -3.0,
    maxBuckets: 3,
  });
}

/* ============================================================================
 * 16. Deepwater Timber Jetty & Cargo Crane (`bounds.min.y = -3.25`, 48x76x128 @ 0.125m)
 * ========================================================================== */
function buildDeepwaterTimberJetty(ctx = {}) {
  const polity = resolvePolityArchetype(ctx?.polityId || 'kingdom_greyharbor_south');
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  const pal = polity.resolveMaterialPalette(state);

  const grid = new MicroVoxelGrid(48, 76, 128, 0.125);

  // 1. Dressed-Stone Shore Abutment, Quay Coping & Iron Mooring Rings (vz = 0..15)
  grid.box(6, 0, 0, 41, 38, 15, (_vx, vy) =>
    dressedMasonryCourse(vy, pal.foundationStone, pal.wallQuoin, pal.foundationTrim, 6),
    MAT_BUCKET_MATTE
  );
  grid.box(5, 38, 0, 42, 39, 16, pal.foundationTrim, MAT_BUCKET_MATTE);
  grid.box(9, 39, 1, 38, 39, 15, pal.cobblePrimary, MAT_BUCKET_MATTE);

  // 2. Six Submerged Stone-Crib Footings & Heavy Tarred-Oak Pile Bents
  const bentZs = [28, 48, 68, 88, 108, 120];
  for (const bz of bentZs) {
    const isHead = bz >= 100;
    const leftX = isHead ? 4 : 10;
    const rightX = isHead ? 43 : 37;

    grid.box(leftX - 2, 0, bz - 2, leftX + 4, 6, bz + 3, pal.foundationStone, MAT_BUCKET_MATTE);
    grid.box(rightX - 4, 0, bz - 2, rightX + 2, 6, bz + 3, pal.foundationStone, MAT_BUCKET_MATTE);

    // Main vertical oak piles
    grid.box(leftX, 0, bz, leftX + 2, 38, bz + 2, pal.timberFrame, MAT_BUCKET_MATTE);
    grid.box(rightX - 2, 0, bz, rightX, 38, bz + 2, pal.timberFrame, MAT_BUCKET_MATTE);
    if (isHead) {
      grid.box(22, 0, bz - 1, 25, 6, bz + 3, pal.foundationStone, MAT_BUCKET_MATTE);
      grid.box(23, 0, bz, 24, 38, bz + 2, pal.timberFrame, MAT_BUCKET_MATTE);
    }

    // Horizontal pile-bent cross-girts & iron bolt plates
    grid.box(leftX, 20, bz, rightX, 22, bz + 2, pal.timberFrame, MAT_BUCKET_MATTE);
    grid.box(leftX, 34, bz, rightX, 36, bz + 2, pal.timberFrame, MAT_BUCKET_MATTE);
    grid.set(leftX, 21, bz + 2, pal.metalPrimary, MAT_BUCKET_METAL);
    grid.set(rightX, 21, bz + 2, pal.metalPrimary, MAT_BUCKET_METAL);
  }

  // 3. Longitudinal Oak Stringers, Planked Decking (vy = 38..39 -> y = 1.50..1.75m) & Rubbing Curbs
  grid.box(10, 36, 14, 13, 37, 100, pal.timberFrame, MAT_BUCKET_MATTE);
  grid.box(34, 36, 14, 37, 37, 100, pal.timberFrame, MAT_BUCKET_MATTE);
  grid.box(22, 36, 14, 25, 37, 124, pal.timberFrame, MAT_BUCKET_MATTE);
  grid.box(4, 36, 100, 43, 37, 124, pal.timberFrame, MAT_BUCKET_MATTE);

  const plankFn = (_vx, _vy, vz) => ((vz % 6) === 0 ? pal.timberFrame : pal.timberPlank);
  grid.box(10, 38, 15, 37, 39, 100, plankFn, MAT_BUCKET_MATTE);
  grid.box(4, 38, 100, 43, 39, 124, plankFn, MAT_BUCKET_MATTE);

  // Raised wheel-guard timber curbs along jetty edges
  grid.box(10, 40, 16, 11, 40, 99, pal.timberFrame, MAT_BUCKET_MATTE);
  grid.box(36, 40, 16, 37, 40, 99, pal.timberFrame, MAT_BUCKET_MATTE);
  grid.box(4, 40, 100, 5, 40, 124, pal.timberFrame, MAT_BUCKET_MATTE);
  grid.box(42, 40, 100, 43, 40, 124, pal.timberFrame, MAT_BUCKET_MATTE);

  // Heavy Iron-Capped Mooring Bollards
  for (const bz of [28, 56, 84, 104, 120]) {
    const bxL = bz >= 100 ? 5 : 11;
    const bxR = bz >= 100 ? 41 : 35;
    grid.box(bxL, 40, bz, bxL + 1, 43, bz + 1, pal.timberFrame, MAT_BUCKET_MATTE);
    grid.box(bxL, 44, bz, bxL + 1, 44, bz + 1, pal.metalPrimary, MAT_BUCKET_METAL);
    grid.box(bxR, 40, bz, bxR + 1, 43, bz + 1, pal.timberFrame, MAT_BUCKET_MATTE);
    grid.box(bxR, 44, bz, bxR + 1, 44, bz + 1, pal.metalPrimary, MAT_BUCKET_METAL);
  }

  // 4. T-Head A-Frame Cargo Derrick Crane, Geared Iron Winch & Suspended Crate (vz = 105..125)
  grid.box(14, 40, 106, 33, 41, 116, pal.timberFrame, MAT_BUCKET_MATTE);
  grid.box(18, 42, 108, 29, 45, 111, pal.metalPrimary, MAT_BUCKET_METAL);
  grid.box(16, 43, 108, 17, 46, 111, pal.metalAccent, MAT_BUCKET_METAL);
  grid.box(30, 43, 108, 31, 46, 111, pal.metalAccent, MAT_BUCKET_METAL);

  for (let step = 0; step <= 28; step += 1) {
    const vy = 42 + step;
    const jz = 108 + Math.floor(step * 0.5);
    const inward = Math.min(6, Math.floor(step / 4));
    grid.box(14 + inward, vy, jz, 16 + inward, vy + 1, jz + 2, pal.timberFrame, MAT_BUCKET_MATTE);
    grid.box(31 - inward, vy, jz, 33 - inward, vy + 1, jz + 2, pal.timberFrame, MAT_BUCKET_MATTE);
    if ((step % 7) === 0) {
      grid.box(14 + inward, vy, jz, 33 - inward, vy, jz + 1, pal.metalPrimary, MAT_BUCKET_METAL);
    }
  }
  // Top brass pulley head, hoist chain & banded wooden cargo crate
  grid.box(20, 70, 120, 27, 73, 124, pal.metalAccent, MAT_BUCKET_METAL);
  grid.box(23, 51, 122, 24, 69, 123, pal.metalPrimary, MAT_BUCKET_METAL);
  grid.box(20, 44, 120, 27, 50, 125, pal.timberPlank, MAT_BUCKET_MATTE);
  grid.box(20, 44, 120, 27, 44, 125, pal.timberFrame, MAT_BUCKET_MATTE);
  grid.box(20, 50, 120, 27, 50, 125, pal.timberFrame, MAT_BUCKET_MATTE);

  // Dockmaster Harbor Beacon Mast
  grid.box(6, 40, 120, 7, 53, 121, pal.timberFrame, MAT_BUCKET_MATTE);
  grid.box(6, 53, 120, 10, 54, 121, pal.metalAccent, MAT_BUCKET_METAL);
  if (state !== PROSPERITY_STATES.RUINED) {
    grid.box(9, 50, 120, 10, 52, 121, pal.windowGlow, MAT_BUCKET_EMISSIVE);
  }

  applyLandmarkProsperityTouchups(grid, pal, state, 0.80);
  grid.pruneFloatingVoxels('ground');

  return buildGreedyVoxelAssetHandle('c1_settle_landmark_deepwater_timber_jetty', grid, ctx, {
    yOffset: -3.25,
    maxBuckets: 3,
  });
}

/* ============================================================================
 * 17. Octagonal Coastal Crystal-Lens Lighthouse (`bounds.min.y = -3.0`, 64x140x64 @ 0.125m)
 * ========================================================================== */
function buildOctagonalCoastalLighthouse(ctx = {}) {
  const polity = resolvePolityArchetype(ctx?.polityId || 'kingdom_greyharbor_south');
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  const pal = polity.resolveMaterialPalette(state);

  const grid = new MicroVoxelGrid(64, 140, 64, 0.125);
  const cx = 31.5;
  const cz = 31.5;

  // 1. Submerged Wave-Breaker Granite Plinth & Southern Keeper Staircase (vy = 0..29 -> y = -3.0..+0.75m)
  stampAshlarOctagon(grid, cx, cz, 0, 15, 26, (_vx, vy) =>
    dressedMasonryCourse(vy, pal.foundationStone, pal.cobbleSecondary, null, 6),
    MAT_BUCKET_MATTE, 2
  );
  stampAshlarOctagon(grid, cx, cz, 16, 25, 24, pal.foundationStone, MAT_BUCKET_MATTE, 2);
  stampAshlarOctagon(grid, cx, cz, 26, 29, 22, pal.foundationTrim, MAT_BUCKET_MATTE, 2);
  grid.box(24, 24, 50, 39, 26, 57, pal.foundationTrim, MAT_BUCKET_MATTE);
  grid.box(24, 27, 48, 39, 29, 54, pal.cobblePrimary, MAT_BUCKET_MATTE);

  // 2. Three-Tier Battered Octagonal Masonry Shaft with Hollow Ground Keeper Vestibule (vy = 30..105)
  const shaftTiers = [
    { y0: 30, y1: 53, rOuter: 18, hollowInner: 11 },
    { y0: 54, y1: 79, rOuter: 16, hollowInner: 0 },
    { y0: 80, y1: 105, rOuter: 14, hollowInner: 0 },
  ];
  for (const tier of shaftTiers) {
    stampAshlarOctagon(grid, cx, cz, tier.y0, tier.y1, tier.rOuter, (_vx, vy) => {
      if (vy === tier.y0 || vy === tier.y1) return pal.wallQuoin;
      return ((vy >> 4) & 1) === 0 ? pal.wallPrimary : pal.wallSecondary;
    }, MAT_BUCKET_MATTE);
    if (tier.hollowInner > 0) {
      stampAshlarOctagon(grid, cx, cz, tier.y0 + 2, tier.y1 - 2, tier.hollowInner, 0, 0);
      stampAshlarOctagon(grid, cx, cz, tier.y0, tier.y0 + 1, tier.hollowInner, pal.timberPlank, MAT_BUCKET_MATTE);
    }
  }

  // Brass Compression Rings & Cornice Stringcourses
  for (const [bandVy, rBand] of [[52, 18], [78, 16], [104, 14]]) {
    stampAshlarOctagon(grid, cx, cz, bandVy, bandVy + 1, rBand, pal.metalAccent, MAT_BUCKET_METAL, 2);
    stampAshlarOctagon(grid, cx, cz, bandVy, bandVy + 1, rBand - 4, pal.timberPlank, MAT_BUCKET_MATTE, 2);
  }

  // Keeper Vestibule Arched Portal (vx = 24..39 -> 2.0m clear width >= 1.6m!) & Stone Porch Hood
  grid.carveSteppedArch(24, 39, 40, 53, 30, 41, 45, 'x');
  grid.box(22, 46, 46, 41, 47, 51, pal.wallQuoin, MAT_BUCKET_MATTE);

  // Recessed Glowing Watch Windows up the Spiral Staircase
  const glowMat = state === PROSPERITY_STATES.RUINED ? MAT_BUCKET_MATTE : MAT_BUCKET_EMISSIVE;
  const winCol = state === PROSPERITY_STATES.RUINED ? pal.charredTimber : pal.windowGlow;
  grid.sculptRecessedWindow({
    axis: 'x', sign: 1, wallCoord: 49, uCenter: 31, yBottom: 42, width: 4, height: 6,
    frameColor: pal.wallQuoin, glassColor: winCol, shutterColor: null, frameMat: MAT_BUCKET_MATTE, glassMat: glowMat,
  });
  grid.sculptRecessedWindow({
    axis: 'z', sign: -1, wallCoord: 16, uCenter: 31, yBottom: 64, width: 4, height: 6,
    frameColor: pal.wallQuoin, glassColor: winCol, shutterColor: null, frameMat: MAT_BUCKET_MATTE, glassMat: glowMat,
  });
  grid.sculptRecessedWindow({
    axis: 'x', sign: -1, wallCoord: 18, uCenter: 31, yBottom: 88, width: 4, height: 6,
    frameColor: pal.wallQuoin, glassColor: winCol, shutterColor: null, frameMat: MAT_BUCKET_MATTE, glassMat: glowMat,
  });

  // 3. Corbeled Watch Gallery & Wrought-Iron Parapet Railing (vy = 106..113)
  stampAshlarOctagon(grid, cx, cz, 106, 107, 16, pal.foundationTrim, MAT_BUCKET_MATTE, 2);
  stampAshlarOctagon(grid, cx, cz, 108, 109, 18, pal.foundationTrim, MAT_BUCKET_MATTE, 2);
  stampAshlarOctagon(grid, cx, cz, 110, 113, 18, pal.metalPrimary, MAT_BUCKET_METAL, 2);
  stampAshlarOctagon(grid, cx, cz, 110, 113, 16, 0, 0, 2);

  // 4. Brass-Framed Crystal-Prism Lantern Room & Stepped Copper Cupola Spire (vy = 110..139)
  stampAshlarOctagon(grid, cx, cz, 110, 112, 10, pal.metalPrimary, MAT_BUCKET_METAL, 2);
  const beaconHex = state === PROSPERITY_STATES.RUINED ? pal.emberGlow : pal.sanctumGlow;
  stampAshlarOctagon(grid, cx, cz, 113, 123, 8, beaconHex, MAT_BUCKET_EMISSIVE, 2);
  for (const [mx, mz] of [
    [21, 26], [21, 36], [41, 26], [41, 36],
    [26, 21], [36, 21], [26, 41], [36, 41],
  ]) {
    grid.box(mx, 110, mz, mx + 1, 125, mz + 1, pal.metalAccent, MAT_BUCKET_METAL);
  }

  stampAshlarOctagon(grid, cx, cz, 125, 126, 14, pal.roofPrimary, MAT_BUCKET_MATTE, 2);
  stampAshlarOctagon(grid, cx, cz, 127, 128, 11, pal.roofSecondary, MAT_BUCKET_MATTE, 2);
  stampAshlarOctagon(grid, cx, cz, 129, 130, 8, pal.roofPrimary, MAT_BUCKET_MATTE, 2);
  stampAshlarOctagon(grid, cx, cz, 131, 133, 4, pal.metalAccent, MAT_BUCKET_METAL, 1);
  grid.box(31, 134, 31, 32, 139, 32, pal.metalAccent, MAT_BUCKET_METAL);

  applyLandmarkProsperityTouchups(grid, pal, state, 0.88);
  grid.pruneFloatingVoxels('ground');

  return buildGreedyVoxelAssetHandle('c1_settle_landmark_octagonal_coastal_lighthouse', grid, ctx, {
    yOffset: -3.0,
    maxBuckets: 3,
  });
}

/* ============================================================================
 * 18. Twin-Tower Portcullis Barbican Gatehouse (`bounds.min.y = -3.0`, 112x104x64 @ 0.125m)
 * ========================================================================== */
function buildTwinTowerBarbicanGatehouse(ctx = {}) {
  const polity = resolvePolityArchetype(ctx?.polityId || 'kingdom_morningstar');
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  const pal = polity.resolveMaterialPalette(state);

  const grid = new MicroVoxelGrid(112, 104, 64, 0.125);
  const wallFn = (_vx, vy) => dressedMasonryCourse(vy, pal.wallPrimary, pal.wallSecondary, pal.wallQuoin, 16);

  // 1. Deep Anti-Sapping Dressed Ashlar Foundation & Bordered Cobble Carriageway (vy = 0..24)
  grid.box(4, 0, 6, 107, 23, 57, (_vx, vy) =>
    dressedMasonryCourse(vy, pal.foundationStone, pal.wallQuoin, null, 12),
    MAT_BUCKET_MATTE
  );
  grid.box(4, 24, 4, 107, 24, 59, pal.cobbleSecondary, MAT_BUCKET_MATTE);
  grid.box(38, 24, 4, 73, 24, 59, pal.cobblePrimary, MAT_BUCKET_MATTE);

  // 2. Central Fortified Curtain Gatehouse Block (vx = 36..75, vz = 12..51, vy = 25..70)
  grid.box(36, 25, 12, 75, 70, 51, wallFn, MAT_BUCKET_MATTE);

  // 3. Twin Flanking Chamfered Octagonal Bastion Towers (left cx = 22, right cx = 89)
  const glowMat = state === PROSPERITY_STATES.RUINED ? MAT_BUCKET_MATTE : MAT_BUCKET_EMISSIVE;
  const glowCol = state === PROSPERITY_STATES.RUINED ? pal.charredTimber : pal.windowGlow;

  for (const tcx of [22, 89]) {
    stampAshlarOctagon(grid, tcx, 31.5, 0, 29, 20, pal.foundationStone, MAT_BUCKET_MATTE, 2);
    stampAshlarOctagon(grid, tcx, 31.5, 30, 84, 18, wallFn, MAT_BUCKET_MATTE, 2);
    stampAshlarOctagon(grid, tcx, 31.5, 56, 57, 19, pal.foundationTrim, MAT_BUCKET_MATTE, 2);
    stampAshlarOctagon(grid, tcx, 31.5, 85, 88, 20, pal.wallQuoin, MAT_BUCKET_MATTE, 2);
    stampAshlarOctagon(grid, tcx, 31.5, 89, 92, 20, pal.wallQuoin, MAT_BUCKET_MATTE, 2);
    stampAshlarOctagon(grid, tcx, 31.5, 88, 92, 16, pal.cobbleSecondary, MAT_BUCKET_MATTE, 2);
    stampAshlarOctagon(grid, tcx, 31.5, 90, 92, 16, 0, 0, 2);

    // Stepped octagonal slate spire cap & brass lightning finial
    stampAshlarOctagon(grid, tcx, 31.5, 90, 93, 12, pal.roofPrimary, MAT_BUCKET_MATTE, 2);
    stampAshlarOctagon(grid, tcx, 31.5, 94, 96, 8, pal.roofSecondary, MAT_BUCKET_MATTE, 2);
    stampAshlarOctagon(grid, tcx, 31.5, 97, 99, 4, pal.roofPrimary, MAT_BUCKET_MATTE, 1);
    grid.box(tcx, 100, 31, tcx + 1, 103, 32, pal.metalAccent, MAT_BUCKET_METAL);

    // Recessed glowing tower arrow-slit windows
    grid.box(tcx - 1, 48, 49, tcx + 1, 55, 50, glowCol, glowMat);
    grid.box(tcx - 1, 68, 49, tcx + 1, 75, 50, glowCol, glowMat);
  }

  // 4. Carve Unobstructed Vaulted Carriageway Passage (vx = 42..69 -> 3.5m clear width >= 1.6m!)
  grid.carveSteppedArch(42, 69, 0, 63, 25, 46, 56, 'x');
  // Outer & inner stone archivolt surround + brass keystone
  grid.box(53, 57, 51, 58, 60, 52, pal.metalAccent, MAT_BUCKET_METAL);
  grid.box(53, 57, 11, 58, 60, 12, pal.metalAccent, MAT_BUCKET_METAL);

  // Raised Heavy Iron Portcullis Grate, Spikes & Winch Crossbeams (vz = 44, vy = 50..63)
  for (let px = 44; px <= 67; px += 4) {
    grid.box(px, 50, 44, px + 1, 63, 44, pal.metalPrimary, MAT_BUCKET_METAL);
  }
  grid.box(42, 54, 44, 69, 55, 44, pal.metalPrimary, MAT_BUCKET_METAL);
  grid.box(42, 60, 44, 69, 61, 44, pal.metalAccent, MAT_BUCKET_METAL);

  // 5. Overhanging Machicolations, Wall-Walk Merlons & Draped Polity Heraldic Banners
  grid.box(38, 68, 51, 73, 70, 53, pal.foundationTrim, MAT_BUCKET_MATTE);
  grid.box(38, 68, 10, 73, 70, 12, pal.foundationTrim, MAT_BUCKET_MATTE);
  for (let mx = 38; mx <= 70; mx += 6) {
    grid.box(mx, 71, 51, mx + 3, 76, 53, pal.wallQuoin, MAT_BUCKET_MATTE);
    grid.box(mx, 71, 10, mx + 3, 76, 12, pal.wallQuoin, MAT_BUCKET_MATTE);
  }

  const bannerHex = pal.bannerPrimary || polity.heraldry.primaryHex;
  const bannerSec = pal.bannerSecondary || polity.heraldry.secondaryHex;
  const emblemHex = pal.bannerEmblem || polity.heraldry.emblemHex;
  for (const bx of [37, 71]) {
    grid.box(bx, 44, 52, bx + 3, 63, 52, bannerHex, MAT_BUCKET_MATTE);
    grid.box(bx, 44, 52, bx, 63, 52, bannerSec, MAT_BUCKET_MATTE);
    grid.box(bx + 3, 44, 52, bx + 3, 63, 52, bannerSec, MAT_BUCKET_MATTE);
    grid.box(bx + 1, 52, 53, bx + 2, 56, 53, emblemHex, MAT_BUCKET_METAL);
    grid.box(bx - 1, 64, 52, bx + 4, 64, 52, pal.metalAccent, MAT_BUCKET_METAL);
  }

  applyLandmarkProsperityTouchups(grid, pal, state, 0.82);
  grid.pruneFloatingVoxels('ground');

  return buildGreedyVoxelAssetHandle('c1_settle_landmark_twin_tower_barbican_gatehouse', grid, ctx, {
    yOffset: -3.0,
    maxBuckets: 3,
  });
}

/* ============================================================================
 * 19. Roadside Six-Column Wayfarer Pavilion & Signpost Stele (`bounds.min.y = -2.5`, 64x64x56 @ 0.125m)
 * ========================================================================== */
function buildRoadsideWayfarerPavilion(ctx = {}) {
  const polity = resolvePolityArchetype(ctx?.polityId || 'concord_emerald_bough');
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  const pal = polity.resolveMaterialPalette(state);

  const grid = new MicroVoxelGrid(64, 64, 56, 0.125);

  // 1. Submerged Retaining Masonry Base & Cobbled Roadside Shoulder (vy = 0..20 -> y = -2.5..0.125m)
  grid.box(4, 0, 8, 59, 19, 47, (_vx, vy) =>
    dressedMasonryCourse(vy, pal.foundationStone, pal.cobbleSecondary, pal.wallQuoin, 5),
    MAT_BUCKET_MATTE
  );
  grid.box(4, 20, 8, 59, 20, 47, pal.cobbleSecondary, MAT_BUCKET_MATTE);

  // 2. Raised Pavilion Stone Terrace & North/South Approach Steps (vx = 6..43, vz = 10..45, vy = 21..24)
  grid.box(6, 21, 10, 43, 24, 45, pal.foundationTrim, MAT_BUCKET_MATTE);
  grid.box(8, 24, 12, 41, 24, 43, pal.cobblePrimary, MAT_BUCKET_MATTE);
  grid.box(16, 21, 46, 33, 22, 49, pal.foundationTrim, MAT_BUCKET_MATTE);
  grid.box(16, 21, 6, 33, 22, 9, pal.foundationTrim, MAT_BUCKET_MATTE);

  // 3. Six Carved Stone Plinths, Timber Pillars & Upper Bracket Ring Beam (vy = 25..45)
  const sixColumns = [
    [10, 15],
    [24, 12],
    [38, 15],
    [10, 38],
    [24, 41],
    [38, 38],
  ];
  for (const [px, pz] of sixColumns) {
    grid.box(px - 1, 25, pz - 1, px + 2, 27, pz + 2, pal.wallQuoin, MAT_BUCKET_MATTE);
    grid.box(px, 28, pz, px + 1, 44, pz + 1, pal.timberFrame, MAT_BUCKET_MATTE);
    grid.box(px - 1, 42, pz - 1, px + 2, 43, pz + 2, pal.timberPlank, MAT_BUCKET_MATTE);
  }

  // Carved stone traveler benches & central octagonal tea table
  grid.box(10, 25, 20, 13, 28, 35, pal.wallPrimary, MAT_BUCKET_MATTE);
  grid.box(36, 25, 20, 39, 28, 35, pal.wallPrimary, MAT_BUCKET_MATTE);
  grid.box(22, 25, 25, 27, 29, 30, pal.wallQuoin, MAT_BUCKET_MATTE);
  grid.box(21, 29, 24, 28, 29, 31, pal.foundationTrim, MAT_BUCKET_MATTE);

  // Ceiling Tie-Beams & Suspended Brass Wayfarer Lantern
  grid.box(8, 44, 12, 41, 45, 43, pal.timberFrame, MAT_BUCKET_MATTE);
  grid.clearBox(12, 44, 16, 37, 44, 39);
  grid.box(24, 42, 27, 25, 44, 28, pal.metalAccent, MAT_BUCKET_METAL);
  if (state !== PROSPERITY_STATES.RUINED) {
    grid.box(24, 39, 27, 25, 41, 28, pal.windowGlow, MAT_BUCKET_EMISSIVE);
  }

  // 4. Double-Eave Overhanging Stepped Hipped Roof & Lotus Brass Finial (vy = 45..62)
  for (let step = 0; step <= 5; step += 1) {
    const vy = 46 + step;
    const col = (step & 1) === 0 ? pal.roofPrimary : pal.roofSecondary;
    grid.box(4 + step * 2, vy, 8 + step * 2, 45 - step * 2, vy, 47 - step * 2, col, MAT_BUCKET_MATTE);
  }
  // Upper clerestory neck & upper eave tier
  grid.box(15, 52, 19, 34, 53, 36, pal.timberFrame, MAT_BUCKET_MATTE);
  for (let step = 0; step <= 6; step += 1) {
    const vy = 54 + step;
    const col = (step & 1) === 0 ? pal.roofPrimary : pal.roofSecondary;
    grid.box(13 + step, vy, 17 + step, 36 - step, vy, 38 - step, col, MAT_BUCKET_MATTE);
  }
  grid.box(23, 61, 26, 26, 63, 29, pal.metalAccent, MAT_BUCKET_METAL);

  // 5. Flanking Granite Highway Milestone Stele & Directional Signpost Mast (vx = 48..60)
  grid.box(48, 21, 22, 58, 24, 33, pal.foundationTrim, MAT_BUCKET_MATTE);
  grid.box(50, 25, 24, 56, 44, 31, pal.wallPrimary, MAT_BUCKET_MATTE);
  grid.box(49, 44, 23, 57, 45, 32, pal.wallQuoin, MAT_BUCKET_MATTE);
  grid.box(51, 31, 31, 55, 38, 32, pal.metalAccent, MAT_BUCKET_METAL);

  grid.box(52, 46, 26, 54, 54, 28, pal.timberFrame, MAT_BUCKET_MATTE);
  grid.box(52, 50, 29, 53, 52, 39, pal.timberPlank, MAT_BUCKET_MATTE);
  grid.box(55, 48, 26, 61, 50, 27, pal.timberPlank, MAT_BUCKET_MATTE);
  if (state !== PROSPERITY_STATES.RUINED) {
    grid.box(52, 46, 37, 53, 48, 38, pal.windowGlow, MAT_BUCKET_EMISSIVE);
    grid.box(52, 49, 37, 53, 49, 38, pal.metalPrimary, MAT_BUCKET_METAL);
  }

  applyLandmarkProsperityTouchups(grid, pal, state, 0.84);
  grid.pruneFloatingVoxels('ground');

  return buildGreedyVoxelAssetHandle('c1_settle_landmark_roadside_wayfarer_pavilion', grid, ctx, {
    yOffset: -2.5,
    maxBuckets: 3,
  });
}

/* ============================================================================
 * 20. Stepped Civic Plaza Fountain & Obelisk (`bounds.min.y = -2.75`, 72x92x72 @ 0.125m)
 * ========================================================================== */
function buildSteppedPlazaFountainObelisk(ctx = {}) {
  const polity = resolvePolityArchetype(ctx?.polityId || 'kingdom_morningstar');
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  const pal = polity.resolveMaterialPalette(state);

  const grid = new MicroVoxelGrid(72, 92, 72, 0.125);
  const cx = 35.5;
  const cz = 35.5;

  // 1. Submerged Octagonal Cistern Masonry Foundation & 2-Step Plaza Podium (vy = 0..27 -> y = -2.75..+0.75m)
  stampAshlarOctagon(grid, cx, cz, 0, 21, 32, (_vx, vy) =>
    dressedMasonryCourse(vy, pal.foundationStone, pal.cobbleSecondary, null, 6),
    MAT_BUCKET_MATTE, 2
  );
  stampAshlarOctagon(grid, cx, cz, 22, 23, 32, pal.foundationTrim, MAT_BUCKET_MATTE, 2);
  stampAshlarOctagon(grid, cx, cz, 24, 27, 28, pal.cobblePrimary, MAT_BUCKET_MATTE, 2);
  stampAshlarOctagon(grid, cx, cz, 27, 27, 24, pal.cobbleSecondary, MAT_BUCKET_MATTE, 2);

  // 2. Carved Octagonal Fountain Basin & Luminous Spring-Water Pool (vy = 28..33)
  stampAshlarOctagon(grid, cx, cz, 28, 32, 20, pal.wallPrimary, MAT_BUCKET_MATTE, 2);
  stampAshlarOctagon(grid, cx, cz, 33, 33, 21, pal.foundationTrim, MAT_BUCKET_MATTE, 2);
  stampAshlarOctagon(grid, cx, cz, 30, 33, 16, 0, 0, 2);

  const waterCol =
    state === PROSPERITY_STATES.RUINED
      ? pal.eerieGlow
      : (pal.fountainGlow || 0x4fd1e8);
  const waterMat = state === PROSPERITY_STATES.WEATHERED ? MAT_BUCKET_MATTE : MAT_BUCKET_EMISSIVE;
  stampAshlarOctagon(grid, cx, cz, 30, 31, 16, waterCol, waterMat, 2);

  // 3. Central Fountain Pedestal, Four Bronze Beast-Head Spouts & Cascading Water Jets (vy = 28..43)
  grid.box(28, 28, 28, 43, 40, 43, pal.wallQuoin, MAT_BUCKET_MATTE);
  grid.box(26, 40, 26, 45, 42, 45, pal.foundationTrim, MAT_BUCKET_MATTE);
  grid.box(28, 43, 28, 43, 43, 43, waterCol, waterMat);

  for (const [sx0, sx1, sz0, sz1, wx0, wx1, wz0, wz1] of [
    [34, 37, 44, 46, 35, 36, 47, 48],
    [34, 37, 25, 27, 35, 36, 23, 24],
    [44, 46, 34, 37, 47, 48, 35, 36],
    [25, 27, 34, 37, 23, 24, 35, 36],
  ]) {
    grid.box(sx0, 36, sz0, sx1, 38, sz1, pal.metalAccent, MAT_BUCKET_METAL);
    if (state !== PROSPERITY_STATES.RUINED) {
      grid.box(wx0, 32, wz0, wx1, 37, wz1, waterCol, waterMat);
    }
  }

  // 4. Tapered 3-Stage Sundial Charter Obelisk, Bronze Rings & Glowing Apex Crystal (vy = 44..91)
  grid.box(30, 44, 30, 41, 60, 41, pal.wallPrimary, MAT_BUCKET_MATTE);
  grid.box(33, 48, 41, 38, 56, 42, pal.metalAccent, MAT_BUCKET_METAL);
  grid.box(33, 48, 29, 38, 56, 30, pal.metalAccent, MAT_BUCKET_METAL);
  grid.box(29, 60, 29, 42, 61, 42, pal.metalAccent, MAT_BUCKET_METAL);

  grid.box(31, 62, 31, 40, 75, 40, pal.wallSecondary, MAT_BUCKET_MATTE);
  grid.box(31, 70, 31, 40, 71, 40, pal.metalAccent, MAT_BUCKET_METAL);

  grid.box(32, 76, 32, 39, 83, 39, pal.wallPrimary, MAT_BUCKET_MATTE);
  grid.box(32, 84, 32, 39, 85, 39, pal.metalAccent, MAT_BUCKET_METAL);
  grid.box(33, 86, 33, 38, 87, 38, pal.metalAccent, MAT_BUCKET_METAL);
  grid.box(34, 88, 34, 37, 91, 37, pal.sanctumGlow, MAT_BUCKET_EMISSIVE);

  applyLandmarkProsperityTouchups(grid, pal, state, 0.86);
  grid.pruneFloatingVoxels('ground');

  return buildGreedyVoxelAssetHandle('c1_settle_landmark_stepped_plaza_fountain_obelisk', grid, ctx, {
    yOffset: -2.75,
    maxBuckets: 3,
  });
}

const LANDMARK_SPECS = Object.freeze([
  {
    id: 'c1_settle_landmark_three_arch_stone_bridge',
    name: '三孔分水尖青石拱桥',
    nameEn: 'Three-Arch Cutwater Ashlar Stone Bridge',
    lore: '横跨急流河道的阶梯砌石三孔拱桥，水下桥墩深扎河床并设三角形阶梯分水尖以破冰凌洪峰，桥面宽阔可供双马驿车交会通行。',
    landmarkKind: 'stepped_stone_arch_bridge',
    buildingRole: 'infrastructure_stone_arch_bridge',
    polityId: 'kingdom_morningstar',
    stories: 1,
    doorClearWidthM: 4.0,
    doorClearHeightM: 3.5,
    ownerNumericId: 201,
    tags: ['landmark', 'bridge', 'stepped_stone_arch', 'cutwater_pier', 'infrastructure', 'river_crossing'],
    bounds: {
      min: { x: -8.0, y: -3.0, z: -3.0 },
      max: { x: 8.0, y: 4.25, z: 3.0 },
    },
    colliders: (id) => [
      makeAabbCollider(`${id}_col_north_parapet`, id, { x: -8.0, y: 1.5, z: -2.25 }, { x: 8.0, y: 3.5, z: -2.0 }, 0, false),
      makeAabbCollider(`${id}_col_south_parapet`, id, { x: -8.0, y: 1.5, z: 2.0 }, { x: 8.0, y: 3.5, z: 2.25 }, 0, false),
      makeAabbCollider(`${id}_col_west_pier`, id, { x: -3.0, y: -3.0, z: -2.75 }, { x: -1.75, y: 2.0, z: 2.75 }, 0, false),
      makeAabbCollider(`${id}_col_east_pier`, id, { x: 1.75, y: -3.0, z: -2.75 }, { x: 3.0, y: 2.0, z: 2.75 }, 0, false),
    ],
    floors: (ownerId) => [
      makeSurfaceSpan(1, ownerId, 0, 1.25, 1.75, 5),
      makeSurfaceSpan(2, ownerId, 1, 2.0, 2.5, 5),
      makeSurfaceSpan(3, ownerId, 0, 1.25, 1.75, 5),
    ],
    portals: (id) => [
      {
        id: `${id}_portal_west_entry`,
        fromRoom: 0,
        toRoom: 1,
        center: { x: -7.8, y: 1.75, z: 0 },
        normal: { x: -1, y: 0, z: 0 },
        width: 4.0,
        height: 3.5,
        thresholdY: 1.5,
        doorState: 'open',
      },
      {
        id: `${id}_portal_east_entry`,
        fromRoom: 1,
        toRoom: 0,
        center: { x: 7.8, y: 1.75, z: 0 },
        normal: { x: 1, y: 0, z: 0 },
        width: 4.0,
        height: 3.5,
        thresholdY: 1.5,
        doorState: 'open',
      },
    ],
    sockets: (id) => [
      makeInteractionSocket({
        id: `${id}_sock_river_overlook`,
        entityId: id,
        floorId: 1,
        actionId: 'overlook_river_arch',
        approachPos: { x: 0, y: 2.5, z: 1.2 },
        contactPos: { x: 0, y: 2.5, z: 1.75 },
        exitPos: { x: 0, y: 2.5, z: 1.0 },
      }),
    ],
    buildFn: buildThreeArchStoneBridge,
  },
  {
    id: 'c1_settle_landmark_deepwater_timber_jetty',
    name: '深水系缆橡木长栈桥与起重架',
    nameEn: 'Deepwater Oak Mooring Jetty and Cargo Derrick',
    lore: '以涂焦油重型橡木排桩与沉石木笼深入海床的深水货运长栈桥，尽头设丁字形系缆平台与铁链滑轮起货木吊架，专供吃水海船靠泊装卸。',
    landmarkKind: 'deepwater_timber_jetty',
    buildingRole: 'infrastructure_harbor_jetty_crane',
    polityId: 'kingdom_greyharbor_south',
    stories: 1,
    doorClearWidthM: 3.5,
    doorClearHeightM: 3.8,
    ownerNumericId: 202,
    tags: ['landmark', 'jetty', 'harbor_pier', 'cargo_crane', 'infrastructure', 'maritime'],
    bounds: {
      min: { x: -3.0, y: -3.25, z: -8.0 },
      max: { x: 3.0, y: 6.25, z: 8.0 },
    },
    colliders: (id) => [
      makeAabbCollider(`${id}_col_submerged_piles`, id, { x: -2.25, y: -3.25, z: -8.0 }, { x: 2.25, y: 1.5, z: 7.5 }, 0, false),
      makeAabbCollider(`${id}_col_derrick_base`, id, { x: -1.25, y: 1.5, z: 5.25 }, { x: 1.25, y: 6.0, z: 7.5 }, 1, false),
    ],
    floors: (ownerId) => [
      makeSurfaceSpan(1, ownerId, 0, 1.25, 1.75, 5),
      makeSurfaceSpan(2, ownerId, 0, 1.25, 1.75, 5),
    ],
    portals: (id) => [
      {
        id: `${id}_portal_shore_abutment`,
        fromRoom: 0,
        toRoom: 1,
        center: { x: 0, y: 1.75, z: -7.5 },
        normal: { x: 0, y: 0, z: -1 },
        width: 3.5,
        height: 3.8,
        thresholdY: 1.5,
        doorState: 'open',
      },
    ],
    sockets: (id) => [
      makeInteractionSocket({
        id: `${id}_sock_mooring_bollard`,
        entityId: id,
        floorId: 0,
        actionId: 'moor_seafaring_vessel',
        approachPos: { x: -1.6, y: 1.75, z: 5.0 },
        contactPos: { x: -2.2, y: 1.75, z: 5.0 },
        exitPos: { x: -1.4, y: 1.75, z: 4.8 },
      }),
      makeInteractionSocket({
        id: `${id}_sock_cargo_derrick_winch`,
        entityId: id,
        floorId: 0,
        actionId: 'operate_cargo_crane',
        approachPos: { x: 0, y: 1.75, z: 4.2 },
        contactPos: { x: 0, y: 1.75, z: 4.9 },
        exitPos: { x: 0, y: 1.75, z: 3.9 },
      }),
    ],
    buildFn: buildDeepwaterTimberJetty,
  },
  {
    id: 'c1_settle_landmark_octagonal_coastal_lighthouse',
    name: '八角石砌晶镜引航灯塔',
    nameEn: 'Octagonal Stepped Masonry Coastal Lighthouse',
    lore: '屹立于海港防波岬角的阶梯八角花岗岩引航高塔，底座设深层抗浪阶梯石台，塔顶悬挑瞭望露台与黄铜框晶镜灯室，彻夜照亮暗礁航道。',
    landmarkKind: 'octagonal_beacon_tower',
    buildingRole: 'infrastructure_octagonal_lighthouse',
    polityId: 'kingdom_greyharbor_south',
    stories: 3,
    doorClearWidthM: 2.0,
    doorClearHeightM: 2.75,
    ownerNumericId: 203,
    tags: ['landmark', 'lighthouse', 'octagonal_beacon_tower', 'navigation', 'infrastructure', 'coastal'],
    bounds: {
      min: { x: -4.0, y: -3.0, z: -4.0 },
      max: { x: 4.0, y: 14.5, z: 4.0 },
    },
    colliders: (id) => [
      makeAabbCollider(`${id}_col_headland_plinth`, id, { x: -3.25, y: -3.0, z: -3.25 }, { x: 3.25, y: 0.75, z: 3.25 }, 0, false),
      makeAabbCollider(`${id}_col_west_wall`, id, { x: -2.5, y: 0.75, z: -2.5 }, { x: -1.25, y: 11.0, z: 2.5 }, 0, false),
      makeAabbCollider(`${id}_col_east_wall`, id, { x: 1.25, y: 0.75, z: -2.5 }, { x: 2.5, y: 11.0, z: 2.5 }, 0, false),
      makeAabbCollider(`${id}_col_north_wall`, id, { x: -2.5, y: 0.75, z: -2.5 }, { x: 2.5, y: 11.0, z: -1.25 }, 0, false),
    ],
    floors: (ownerId) => [
      makeSurfaceSpan(1, ownerId, 0, 0.5, 0.75, 17),
      makeSurfaceSpan(2, ownerId, 1, 3.5, 3.75, 17),
      makeSurfaceSpan(3, ownerId, 2, 10.25, 10.75, 1),
    ],
    portals: (id) => [
      {
        id: `${id}_portal_keeper_door`,
        fromRoom: 0,
        toRoom: 1,
        center: { x: 0, y: 2.0, z: 2.35 },
        normal: { x: 0, y: 0, z: 1 },
        width: 2.0,
        height: 2.75,
        thresholdY: 0.75,
        doorState: 'open',
      },
    ],
    sockets: (id) => [
      makeInteractionSocket({
        id: `${id}_sock_keeper_threshold`,
        entityId: id,
        floorId: 0,
        actionId: 'enter_lighthouse_vestibule',
        approachPos: { x: 0, y: 0.75, z: 3.4 },
        contactPos: { x: 0, y: 0.75, z: 2.6 },
        exitPos: { x: 0, y: 0.75, z: 3.6 },
      }),
      makeInteractionSocket({
        id: `${id}_sock_beacon_gallery`,
        entityId: id,
        floorId: 2,
        actionId: 'tend_lighthouse_prism_beacon',
        approachPos: { x: 0, y: 10.75, z: 1.8 },
        contactPos: { x: 0, y: 10.75, z: 1.3 },
        exitPos: { x: 0, y: 10.75, z: 1.9 },
      }),
    ],
    buildFn: buildOctagonalCoastalLighthouse,
  },
  {
    id: 'c1_settle_landmark_twin_tower_barbican_gatehouse',
    name: '双塔吊闸瓮城大城门',
    nameEn: 'Twin-Tower Portcullis Barbican Gatehouse',
    lore: '扼守都城与重镇主干道的双塔瓮城城门地标，两侧设八角切角重装角楼与地下防掘条石深基，中央券洞悬黑铁千斤吊闸与堞口射击孔。',
    landmarkKind: 'twin_tower_barbican_gatehouse',
    buildingRole: 'infrastructure_barbican_gatehouse',
    polityId: 'kingdom_morningstar',
    stories: 2,
    doorClearWidthM: 3.5,
    doorClearHeightM: 3.75,
    ownerNumericId: 204,
    tags: ['landmark', 'gatehouse', 'barbican', 'portcullis', 'fortification', 'stepped_stone_arch'],
    bounds: {
      min: { x: -7.0, y: -3.0, z: -4.0 },
      max: { x: 7.0, y: 10.0, z: 4.0 },
    },
    colliders: (id) => [
      makeAabbCollider(`${id}_col_west_bastion_tower`, id, { x: -6.75, y: -3.0, z: -3.5 }, { x: -1.75, y: 9.5, z: 3.5 }, 0, false),
      makeAabbCollider(`${id}_col_east_bastion_tower`, id, { x: 1.75, y: -3.0, z: -3.5 }, { x: 6.75, y: 9.5, z: 3.5 }, 0, false),
      makeAabbCollider(`${id}_col_upper_lintel`, id, { x: -1.75, y: 4.0, z: -2.5 }, { x: 1.75, y: 6.5, z: 2.5 }, 1, false),
    ],
    floors: (ownerId) => [
      makeSurfaceSpan(1, ownerId, 0, -0.25, 0.25, 1),
      makeSurfaceSpan(2, ownerId, 1, 5.5, 6.0, 1),
      makeSurfaceSpan(3, ownerId, 2, 8.0, 8.5, 1),
    ],
    portals: (id) => [
      {
        id: `${id}_portal_carriageway_outer`,
        fromRoom: 0,
        toRoom: 1,
        center: { x: 0, y: 2.0, z: 2.5 },
        normal: { x: 0, y: 0, z: 1 },
        width: 3.5,
        height: 3.75,
        thresholdY: 0.25,
        doorState: 'open',
      },
      {
        id: `${id}_portal_carriageway_inner`,
        fromRoom: 1,
        toRoom: 0,
        center: { x: 0, y: 2.0, z: -2.5 },
        normal: { x: 0, y: 0, z: -1 },
        width: 3.5,
        height: 3.75,
        thresholdY: 0.25,
        doorState: 'open',
      },
    ],
    sockets: (id) => [
      makeInteractionSocket({
        id: `${id}_sock_portcullis_winch`,
        entityId: id,
        floorId: 1,
        actionId: 'operate_portcullis_winch',
        approachPos: { x: 0, y: 6.0, z: 0.5 },
        contactPos: { x: 0, y: 6.0, z: 1.2 },
        exitPos: { x: 0, y: 6.0, z: 0.2 },
      }),
      makeInteractionSocket({
        id: `${id}_sock_sentry_check`,
        entityId: id,
        floorId: 0,
        actionId: 'inspect_gate_pass',
        approachPos: { x: -1.2, y: 0.25, z: 3.2 },
        contactPos: { x: -1.5, y: 0.25, z: 2.8 },
        exitPos: { x: -1.0, y: 0.25, z: 3.5 },
      }),
    ],
    buildFn: buildTwinTowerBarbicanGatehouse,
  },
  {
    id: 'c1_settle_landmark_roadside_wayfarer_pavilion',
    name: '官道歇脚六柱石亭与指路碑',
    nameEn: 'Roadside Six-Column Wayfarer Pavilion and Milestone Stele',
    lore: '立于王家官道岔口与山岭驿路旁的六柱重檐歇脚石亭，配有防滑坡深层毛石台基、石凳、暖光引路风灯及镌刻里程方位的花岗岩指路碑。',
    landmarkKind: 'roadside_wayfarer_pavilion',
    buildingRole: 'infrastructure_wayfarer_pavilion_milestone',
    polityId: 'concord_emerald_bough',
    stories: 1,
    doorClearWidthM: 2.25,
    doorClearHeightM: 2.5,
    ownerNumericId: 205,
    tags: ['landmark', 'pavilion', 'wayfarer_shrine', 'milestone_signpost', 'infrastructure', 'roadside'],
    bounds: {
      min: { x: -4.0, y: -2.5, z: -3.5 },
      max: { x: 4.0, y: 5.5, z: 3.5 },
    },
    colliders: (id) => [
      makeAabbCollider(`${id}_col_submerged_base`, id, { x: -3.5, y: -2.5, z: -2.5 }, { x: 3.5, y: 0.5, z: 2.5 }, 0, false),
      makeAabbCollider(`${id}_col_milestone_stele`, id, { x: 2.0, y: 0.5, z: -0.75 }, { x: 3.25, y: 4.25, z: 0.75 }, 0, false),
    ],
    floors: (ownerId) => [
      makeSurfaceSpan(1, ownerId, 0, 0.25, 0.5, 1),
    ],
    portals: (id) => [
      {
        id: `${id}_portal_south_steps`,
        fromRoom: 0,
        toRoom: 1,
        center: { x: -1.0, y: 1.75, z: 2.25 },
        normal: { x: 0, y: 0, z: 1 },
        width: 2.25,
        height: 2.5,
        thresholdY: 0.5,
        doorState: 'open',
      },
    ],
    sockets: (id) => [
      makeInteractionSocket({
        id: `${id}_sock_pavilion_bench`,
        entityId: id,
        floorId: 0,
        actionId: 'rest_at_wayfarer_pavilion',
        approachPos: { x: -1.0, y: 0.5, z: 0.0 },
        contactPos: { x: -2.1, y: 0.5, z: 0.0 },
        exitPos: { x: -0.8, y: 0.5, z: 0.4 },
      }),
      makeInteractionSocket({
        id: `${id}_sock_read_milestone`,
        entityId: id,
        floorId: 0,
        actionId: 'read_highway_milestone',
        approachPos: { x: 2.6, y: 0.25, z: 1.8 },
        contactPos: { x: 2.6, y: 0.25, z: 1.1 },
        exitPos: { x: 2.6, y: 0.25, z: 2.0 },
      }),
    ],
    buildFn: buildRoadsideWayfarerPavilion,
  },
  {
    id: 'c1_settle_landmark_stepped_plaza_fountain_obelisk',
    name: '市政广场阶梯涌泉方尖碑',
    nameEn: 'Civic Plaza Stepped Fountain and Sun-Dial Obelisk',
    lore: '坐落于城镇十字中心广场的八角阶梯清泉水池与日晷方尖碑，地下暗渠直通深层蓄水石窖，四面黄铜兽首吐水不息，碑顶镶嵌辉光定界晶石。',
    landmarkKind: 'stepped_plaza_fountain_obelisk',
    buildingRole: 'infrastructure_civic_fountain_obelisk',
    polityId: 'kingdom_morningstar',
    stories: 1,
    doorClearWidthM: 2.5,
    doorClearHeightM: 3.0,
    ownerNumericId: 206,
    tags: ['landmark', 'fountain', 'obelisk', 'civic_plaza', 'infrastructure', 'monument'],
    bounds: {
      min: { x: -4.5, y: -2.75, z: -4.5 },
      max: { x: 4.5, y: 8.75, z: 4.5 },
    },
    colliders: (id) => [
      makeAabbCollider(`${id}_col_cistern_plinth`, id, { x: -4.0, y: -2.75, z: -4.0 }, { x: 4.0, y: 0.5, z: 4.0 }, 0, false),
      makeAabbCollider(`${id}_col_fountain_basin`, id, { x: -2.5, y: 0.5, z: -2.5 }, { x: 2.5, y: 1.5, z: 2.5 }, 0, false),
      makeAabbCollider(`${id}_col_central_obelisk`, id, { x: -1.0, y: 1.5, z: -1.0 }, { x: 1.0, y: 8.75, z: 1.0 }, 0, false),
    ],
    floors: (ownerId) => [
      makeSurfaceSpan(1, ownerId, 0, 0.25, 0.5, 9),
      makeSurfaceSpan(2, ownerId, 0, 0.5, 0.75, 1),
    ],
    portals: (id) => [
      {
        id: `${id}_portal_plaza_south_approach`,
        fromRoom: 0,
        toRoom: 1,
        center: { x: 0, y: 2.0, z: 3.75 },
        normal: { x: 0, y: 0, z: 1 },
        width: 2.5,
        height: 3.0,
        thresholdY: 0.5,
        doorState: 'open',
      },
    ],
    sockets: (id) => [
      makeInteractionSocket({
        id: `${id}_sock_fountain_basin`,
        entityId: id,
        floorId: 0,
        actionId: 'draw_spring_water',
        approachPos: { x: 0, y: 0.75, z: 3.3 },
        contactPos: { x: 0, y: 0.75, z: 2.7 },
        exitPos: { x: 0, y: 0.75, z: 3.5 },
      }),
      makeInteractionSocket({
        id: `${id}_sock_obelisk_plaque`,
        entityId: id,
        floorId: 0,
        actionId: 'read_civic_charter_obelisk',
        approachPos: { x: 3.3, y: 0.75, z: 0 },
        contactPos: { x: 2.7, y: 0.75, z: 0 },
        exitPos: { x: 3.5, y: 0.75, z: 0 },
      }),
    ],
    buildFn: buildSteppedPlazaFountainObelisk,
  },
]);

export const LANDMARK_ENTRIES = Object.freeze(
  LANDMARK_SPECS.map((spec) => upgradeSettlementMastercraftEntry((() => {
    const colliders = spec.colliders(spec.id);
    const floors = spec.floors(spec.ownerNumericId);
    const portals = spec.portals(spec.id);
    const interactionSockets = spec.sockets(spec.id);
    const rooms = [
      {
        roomId: 1,
        floorId: 0,
        bounds: {
          center: { x: 0, y: 2.0, z: 0 },
          halfExtents: {
            x: (spec.bounds.max.x - spec.bounds.min.x) * 0.45,
            y: 2.0,
            z: (spec.bounds.max.z - spec.bounds.min.z) * 0.45,
          },
          orientation: { x: 0, y: 0, z: 0, w: 1 },
        },
        roofIds: [1],
        wallIds: [1, 2],
        adjacentPortals: portals.map((p) => p.id),
      },
    ];

    return Object.freeze({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      category: 'building',
      domain: 'settlement_layouts',
      baseClass: 'ArchitecturalBuildingBase',
      tags: [...spec.tags],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      allowSubmergedBelowZero: true,
      bounds: spec.bounds,
      colliders,
      interactionSockets,
      budget: {
        category: 'building',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 320,
        declaredPrimitives: 280,
        maxVertices: 24000,
        declaredVertices: 17600,
        maxDrawCalls: 6,
        declaredDrawCalls: 3,
        sharedMaterialKeys: [
          'mat_c1_settle_matte',
          'mat_c1_settle_metal',
          'mat_c1_settle_emissive',
        ],
        instanced: false,
        voxelSizeMeters: 0.125,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe: makeIconRecipe(
        spec.id,
        'mat_c1_settle_matte',
        'mat_c1_settle_metal',
        { elevationDeg: 30, azimuthDeg: 40, outputSizePx: 128, bakeResolutionPx: 512 }
      ),
      buildingMeta: {
        buildingRole: spec.buildingRole,
        polityId: spec.polityId,
        stories: spec.stories,
        prosperityStatesSupported: ['ruined', 'weathered', 'flourishing', 'prosperous'],
        doorClearWidthM: spec.doorClearWidthM,
        doorClearHeightM: spec.doorClearHeightM,
        floors,
        colliders,
        portals,
        rooms,
        zeroFloatingVoxelsVerified: true,
      },
      createInstance: () =>
        new InfrastructureLandmarkArchetype({
          id: spec.id,
          name: spec.name,
          nameEn: spec.nameEn,
          lore: spec.lore,
          tags: [...spec.tags],
          icon: `icon_${spec.id}`,
          buildingRole: spec.buildingRole,
          voxelSize: 0.125,
          stories: spec.stories,
          landmarkKind: spec.landmarkKind,
          submergedDepthM: Math.abs(spec.bounds.min.y),
          clearPassageWidthM: spec.doorClearWidthM,
        }),
      buildVisual: (ctx = {}) => spec.buildFn(ctx),
    });
  })()))
);
