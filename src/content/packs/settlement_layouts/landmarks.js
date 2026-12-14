/**
 * @file src/content/packs/settlement_layouts/landmarks.js
 * Section C: Six Traffic & Fortification Infrastructure Micro-Voxel Landmarks
 * (`ArchitecturalBuildingBase`, `category: 'building'`, `allowSubmergedBelowZero: true`,
 * `bounds.min.y <= -2.5`, `doorClearWidthM >= 1.6`, walkable `SurfaceSpan[]` & `InteractionSocket[]`).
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
  hashCoords3,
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

function ashlarCourseColor(vx, vy, vz, colA, colB) {
  const course = vy >> 1;
  const stagger = (course & 1) * 2;
  return (hashCoords3((vx + stagger) >> 2, course, (vz + stagger) >> 2) & 1) === 0 ? colA : colB;
}

function applyLandmarkProsperityTouchups(grid, pal, state, topKeepRatio = 0.72) {
  if (state === PROSPERITY_STATES.WEATHERED) {
    // Ground-climbing moss strips along lower piers and foundations
    for (let vz = 1; vz < grid.sz - 1; vz += 4) {
      for (let vx = 1; vx < grid.sx - 1; vx += 4) {
        if ((hashCoords3(vx >> 2, 3, vz >> 2) & 3) !== 0) continue;
        const maxMossY = Math.min(grid.sy - 2, 15 + (hashCoords3(vx, 7, vz) % 4));
        for (let vy = 0; vy <= maxMossY; vy += 1) {
          if (grid.get(vx, vy, vz) !== 0 && grid.getMat(vx, vy, vz) === MAT_BUCKET_MATTE) {
            if (
              grid.get(vx + 1, vy, vz) === 0 ||
              grid.get(vx - 1, vy, vz) === 0 ||
              grid.get(vx, vy, vz + 1) === 0 ||
              grid.get(vx, vy, vz - 1) === 0
            ) {
              grid.set(vx, vy, vz, (vy & 2) ? pal.mossHex : pal.vineHex, MAT_BUCKET_MATTE);
            }
          }
        }
      }
    }
  } else if (state === PROSPERITY_STATES.RUINED) {
    // Diagonal upper-corner battle scar while keeping piers and lower structure solid
    const minRemainVy = Math.max(8, Math.floor(grid.sy * topKeepRatio));
    for (let vz = Math.floor(grid.sz * 0.55); vz < grid.sz; vz += 1) {
      for (let vx = Math.floor(grid.sx * 0.6); vx < grid.sx; vx += 1) {
        const cutVy = minRemainVy + (((vx >> 1) + (vz >> 1)) & 2);
        for (let vy = cutVy; vy < grid.sy; vy += 1) {
          grid.set(vx, vy, vz, 0);
        }
        if (cutVy - 1 >= 0 && grid.get(vx, cutVy - 1, vz) !== 0) {
          grid.set(vx, cutVy - 1, vz, pal.charredTimber, MAT_BUCKET_MATTE);
        }
      }
    }
  }
}

/* ============================================================================
 * 15. Three-Arch Cutwater Stone Bridge (`bounds.min.y = -3.0`, 64x29x24 @ 0.25m)
 * ========================================================================== */
function buildThreeArchStoneBridge(ctx = {}) {
  const polity = resolvePolityArchetype(ctx?.polityId || 'kingdom_morningstar');
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  const pal = polity.resolveMaterialPalette(state);

  const grid = new MicroVoxelGrid(64, 29, 24, 0.25);

  const masonryFn = (vx, vy, vz) =>
    ashlarCourseColor(vx, vy, vz, pal.foundationStone, pal.wallQuoin);

  for (let vx = 0; vx < 64; vx += 1) {
    const distFromCenter = Math.abs(vx - 31.5) / 31.5;
    const deckVy = Math.round(21 - distFromCenter * distFromCenter * 4);
    grid.box(vx, 0, 3, vx, deckVy, 20, masonryFn, MAT_BUCKET_MATTE);
    grid.box(vx, deckVy, 4, vx, deckVy, 19, (x, _y, z) =>
      ((((x >> 1) + (z >> 1)) & 1) === 0 ? pal.cobblePrimary : pal.cobbleSecondary),
      MAT_BUCKET_MATTE
    );
    grid.box(vx, deckVy + 1, 3, vx, deckVy + 3, 3, pal.wallPrimary, MAT_BUCKET_MATTE);
    grid.box(vx, deckVy + 1, 20, vx, deckVy + 3, 20, pal.wallPrimary, MAT_BUCKET_MATTE);
    if ((vx & 3) === 0) {
      grid.set(vx, deckVy + 4, 3, pal.foundationTrim, MAT_BUCKET_MATTE);
      grid.set(vx, deckVy + 4, 20, pal.foundationTrim, MAT_BUCKET_MATTE);
    }
  }

  // Three Stepped Stone Arches (`stepped_stone_arch`)
  grid.carveSteppedArch(7, 19, 0, 23, 0, 11, 17, 'x');
  grid.carveSteppedArch(25, 38, 0, 23, 0, 12, 19, 'x');
  grid.carveSteppedArch(44, 56, 0, 23, 0, 11, 17, 'x');

  for (const [ax0, ax1, crown] of [[7, 19, 18], [25, 38, 20], [44, 56, 18]]) {
    const mid = (ax0 + ax1) >> 1;
    grid.box(mid - 1, crown, 3, mid + 1, crown + 1, 3, pal.metalAccent, MAT_BUCKET_METAL);
    grid.box(mid - 1, crown, 20, mid + 1, crown + 1, 20, pal.metalAccent, MAT_BUCKET_METAL);
  }

  // Stepped Triangular Cutwater Prows (`stepped_cutwater_piers`)
  for (const pierCenter of [22, 41]) {
    for (let step = 0; step < 3; step += 1) {
      const halfW = 2 - step;
      grid.box(pierCenter - halfW, 0, 2 - step, pierCenter + halfW, 16 - step, 2 - step, pal.foundationTrim, MAT_BUCKET_MATTE);
      grid.box(pierCenter - halfW, 0, 21 + step, pierCenter + halfW, 16 - step, 21 + step, pal.foundationTrim, MAT_BUCKET_MATTE);
    }
    grid.box(pierCenter - 1, 17, 2, pierCenter + 1, 23, 3, pal.wallQuoin, MAT_BUCKET_MATTE);
    grid.box(pierCenter - 1, 17, 20, pierCenter + 1, 23, 21, pal.wallQuoin, MAT_BUCKET_MATTE);
    const glowMat = state === PROSPERITY_STATES.RUINED ? MAT_BUCKET_MATTE : MAT_BUCKET_EMISSIVE;
    const glowCol = state === PROSPERITY_STATES.RUINED ? pal.charredTimber : pal.windowGlow;
    grid.set(pierCenter, 25, 2, pal.metalPrimary, MAT_BUCKET_METAL);
    grid.set(pierCenter, 24, 2, glowCol, glowMat);
    grid.set(pierCenter, 25, 21, pal.metalPrimary, MAT_BUCKET_METAL);
    grid.set(pierCenter, 24, 21, glowCol, glowMat);
  }

  applyLandmarkProsperityTouchups(grid, pal, state, 0.84);
  grid.pruneFloatingVoxels();

  return buildGreedyVoxelAssetHandle('c1_settle_landmark_three_arch_stone_bridge', grid, ctx, {
    yOffset: -3.0,
    maxBuckets: 3,
  });
}

/* ============================================================================
 * 16. Deepwater Timber Jetty & Cargo Crane (`bounds.min.y = -3.25`, 24x38x64 @ 0.25m)
 * ========================================================================== */
function buildDeepwaterTimberJetty(ctx = {}) {
  const polity = resolvePolityArchetype(ctx?.polityId || 'kingdom_greyharbor_south');
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  const pal = polity.resolveMaterialPalette(state);

  const grid = new MicroVoxelGrid(24, 38, 64, 0.25);

  grid.box(3, 0, 0, 20, 19, 7, (vx, vy, vz) =>
    ashlarCourseColor(vx, vy, vz, pal.foundationStone, pal.wallQuoin),
    MAT_BUCKET_MATTE
  );

  const bentZs = [14, 24, 34, 44, 54, 60];
  for (const bz of bentZs) {
    const isHead = bz >= 50;
    const leftX = isHead ? 2 : 5;
    const rightX = isHead ? 21 : 18;

    grid.box(leftX - 1, 0, bz - 1, leftX + 2, 3, bz + 1, pal.foundationStone, MAT_BUCKET_MATTE);
    grid.box(rightX - 2, 0, bz - 1, rightX + 1, 3, bz + 1, pal.foundationStone, MAT_BUCKET_MATTE);

    grid.box(leftX, 0, bz, leftX + 1, 19, bz + 1, pal.timberFrame, MAT_BUCKET_MATTE);
    grid.box(rightX - 1, 0, bz, rightX, 19, bz + 1, pal.timberFrame, MAT_BUCKET_MATTE);

    grid.box(leftX, 10, bz, rightX, 11, bz + 1, pal.timberFrame, MAT_BUCKET_MATTE);
    grid.box(leftX, 17, bz, rightX, 18, bz + 1, pal.timberFrame, MAT_BUCKET_MATTE);
  }

  grid.box(5, 18, 6, 18, 18, 50, pal.timberFrame, MAT_BUCKET_MATTE);
  grid.box(2, 18, 50, 21, 18, 62, pal.timberFrame, MAT_BUCKET_MATTE);

  const plankFn = (_vx, _vy, vz) =>
    (((vz >> 1) & 1) === 0 ? pal.timberPlank : pal.timberFrame);
  grid.box(5, 19, 4, 18, 19, 50, plankFn, MAT_BUCKET_MATTE);
  grid.box(2, 19, 50, 21, 19, 62, plankFn, MAT_BUCKET_MATTE);

  for (const bz of [14, 28, 42, 52, 60]) {
    const bxL = bz >= 50 ? 2 : 5;
    const bxR = bz >= 50 ? 21 : 18;
    grid.box(bxL, 20, bz, bxL, 21, bz, pal.timberFrame, MAT_BUCKET_MATTE);
    grid.set(bxL, 22, bz, pal.metalPrimary, MAT_BUCKET_METAL);
    grid.box(bxR, 20, bz, bxR, 21, bz, pal.timberFrame, MAT_BUCKET_MATTE);
    grid.set(bxR, 22, bz, pal.metalPrimary, MAT_BUCKET_METAL);
  }

  grid.box(7, 20, 53, 16, 20, 58, pal.timberFrame, MAT_BUCKET_MATTE);
  grid.box(9, 21, 54, 14, 22, 55, pal.metalPrimary, MAT_BUCKET_METAL);
  grid.set(8, 22, 54, pal.metalAccent, MAT_BUCKET_METAL);
  grid.set(15, 22, 54, pal.metalAccent, MAT_BUCKET_METAL);

  for (let step = 0; step <= 14; step += 1) {
    const vy = 21 + step;
    const jz = 54 + Math.floor(step * 0.5);
    const legInward = Math.min(3, Math.floor(step / 4));
    grid.box(7 + legInward, vy, jz, 8 + legInward, vy, jz + 1, pal.timberFrame, MAT_BUCKET_MATTE);
    grid.box(15 - legInward, vy, jz, 16 - legInward, vy, jz + 1, pal.timberFrame, MAT_BUCKET_MATTE);
    if ((step & 3) === 0) {
      grid.box(7 + legInward, vy, jz, 16 - legInward, vy, jz, pal.metalPrimary, MAT_BUCKET_METAL);
    }
  }
  grid.box(10, 35, 60, 13, 36, 62, pal.metalAccent, MAT_BUCKET_METAL);
  grid.box(11, 25, 61, 12, 34, 61, pal.metalPrimary, MAT_BUCKET_METAL);
  grid.box(10, 22, 60, 13, 24, 62, pal.timberPlank, MAT_BUCKET_MATTE);

  grid.box(3, 20, 60, 3, 26, 60, pal.timberFrame, MAT_BUCKET_MATTE);
  grid.box(3, 26, 60, 4, 26, 60, pal.metalAccent, MAT_BUCKET_METAL);
  if (state !== PROSPERITY_STATES.RUINED) {
    grid.set(4, 25, 60, pal.windowGlow, MAT_BUCKET_EMISSIVE);
  }

  applyLandmarkProsperityTouchups(grid, pal, state, 0.78);
  grid.pruneFloatingVoxels();

  return buildGreedyVoxelAssetHandle('c1_settle_landmark_deepwater_timber_jetty', grid, ctx, {
    yOffset: -3.25,
    maxBuckets: 3,
  });
}

/* ============================================================================
 * 17. Octagonal Coastal Crystal-Lens Lighthouse (`bounds.min.y = -3.0`, 32x70x32 @ 0.25m)
 * ========================================================================== */
function buildOctagonalCoastalLighthouse(ctx = {}) {
  const polity = resolvePolityArchetype(ctx?.polityId || 'kingdom_greyharbor_south');
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  const pal = polity.resolveMaterialPalette(state);

  const grid = new MicroVoxelGrid(32, 70, 32, 0.25);
  const cx = 15.5;
  const cz = 15.5;

  grid.octagonalPrism(cx, cz, 0, 7, 13, (vx, vy, vz) =>
    ashlarCourseColor(vx, vy, vz, pal.foundationStone, pal.cobbleSecondary),
    MAT_BUCKET_MATTE
  );
  grid.octagonalPrism(cx, cz, 8, 12, 12, pal.foundationStone, MAT_BUCKET_MATTE);
  grid.octagonalPrism(cx, cz, 13, 14, 11, pal.foundationTrim, MAT_BUCKET_MATTE);
  grid.box(12, 12, 25, 19, 13, 28, pal.foundationTrim, MAT_BUCKET_MATTE);
  grid.box(12, 14, 24, 19, 14, 26, pal.cobblePrimary, MAT_BUCKET_MATTE);

  const shaftTiers = [
    { y0: 15, y1: 26, rOuter: 9, rInner: 6 },
    { y0: 27, y1: 39, rOuter: 8, rInner: 5 },
    { y0: 40, y1: 52, rOuter: 7, rInner: 4 },
  ];
  for (const tier of shaftTiers) {
    grid.octagonalPrism(cx, cz, tier.y0, tier.y1, tier.rOuter, (_vx, vy) => {
      const band = ((vy >> 2) & 1) === 0;
      if ((vy % 12) === 0) return pal.wallQuoin;
      return band ? pal.wallPrimary : pal.wallSecondary;
    }, MAT_BUCKET_MATTE);
    grid.octagonalPrism(cx, cz, tier.y0 + 1, tier.y1, tier.rInner, 0, 0);
    grid.octagonalPrism(cx, cz, tier.y0, tier.y0, tier.rInner, pal.timberPlank, MAT_BUCKET_MATTE);
  }

  for (const bandVy of [26, 39, 52]) {
    const rBand = bandVy === 26 ? 9 : bandVy === 39 ? 8 : 7;
    grid.octagonalPrism(cx, cz, bandVy, bandVy, rBand, pal.metalAccent, MAT_BUCKET_METAL);
    grid.octagonalPrism(cx, cz, bandVy, bandVy, rBand - 2, pal.timberPlank, MAT_BUCKET_MATTE);
  }

  grid.box(12, 15, 20, 19, 22, 26, 0);
  grid.box(11, 23, 23, 20, 23, 25, pal.wallQuoin, MAT_BUCKET_MATTE);

  const glowMat = state === PROSPERITY_STATES.RUINED ? MAT_BUCKET_MATTE : MAT_BUCKET_EMISSIVE;
  const winCol = state === PROSPERITY_STATES.RUINED ? pal.charredTimber : pal.windowGlow;
  grid.box(23, 21, 15, 24, 23, 16, winCol, glowMat);
  grid.box(15, 32, 7, 16, 35, 8, winCol, glowMat);
  grid.box(8, 44, 15, 9, 47, 16, winCol, glowMat);

  grid.octagonalPrism(cx, cz, 53, 53, 8, pal.foundationTrim, MAT_BUCKET_MATTE);
  grid.octagonalPrism(cx, cz, 54, 54, 9, pal.foundationTrim, MAT_BUCKET_MATTE);
  grid.octagonalPrism(cx, cz, 55, 56, 9, pal.metalPrimary, MAT_BUCKET_METAL);
  grid.octagonalPrism(cx, cz, 55, 56, 8, 0, 0);

  for (const [mx, mz] of [
    [10, 13], [10, 18], [21, 13], [21, 18],
    [13, 10], [18, 10], [13, 21], [18, 21],
  ]) {
    grid.box(mx, 55, mz, mx, 62, mz, pal.metalAccent, MAT_BUCKET_METAL);
  }
  const beaconHex = state === PROSPERITY_STATES.RUINED ? pal.emberGlow : pal.sanctumGlow;
  grid.octagonalPrism(cx, cz, 56, 61, 4, beaconHex, MAT_BUCKET_EMISSIVE);
  grid.octagonalPrism(cx, cz, 54, 55, 4, pal.metalPrimary, MAT_BUCKET_METAL);

  grid.octagonalPrism(cx, cz, 63, 63, 7, pal.roofPrimary, MAT_BUCKET_MATTE);
  grid.octagonalPrism(cx, cz, 64, 64, 6, pal.roofSecondary, MAT_BUCKET_MATTE);
  grid.octagonalPrism(cx, cz, 65, 65, 4, pal.roofPrimary, MAT_BUCKET_MATTE);
  grid.octagonalPrism(cx, cz, 66, 66, 2, pal.metalAccent, MAT_BUCKET_METAL);
  grid.box(15, 67, 15, 16, 69, 16, pal.metalAccent, MAT_BUCKET_METAL);

  applyLandmarkProsperityTouchups(grid, pal, state, 0.88);
  grid.pruneFloatingVoxels();

  return buildGreedyVoxelAssetHandle('c1_settle_landmark_octagonal_coastal_lighthouse', grid, ctx, {
    yOffset: -3.0,
    maxBuckets: 3,
  });
}

/* ============================================================================
 * 18. Twin-Tower Portcullis Barbican Gatehouse (`bounds.min.y = -3.0`, 56x52x32 @ 0.25m)
 * ========================================================================== */
function buildTwinTowerBarbicanGatehouse(ctx = {}) {
  const polity = resolvePolityArchetype(ctx?.polityId || 'kingdom_morningstar');
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  const pal = polity.resolveMaterialPalette(state);

  const grid = new MicroVoxelGrid(56, 52, 32, 0.25);

  const wallFn = (vx, vy, vz) =>
    ashlarCourseColor(vx, vy, vz, pal.wallPrimary, pal.wallSecondary);

  // 1. Deep Anti-Sapping Ashlar Foundation Skirt & Cobble Carriageway Bed (vy = 0..12)
  grid.box(2, 0, 3, 53, 11, 28, (vx, vy, vz) =>
    ashlarCourseColor(vx, vy, vz, pal.foundationStone, pal.wallQuoin),
    MAT_BUCKET_MATTE
  );
  grid.box(2, 12, 2, 53, 12, 29, (vx, _vy, vz) =>
    ((((vx >> 1) + (vz >> 1)) & 1) === 0 ? pal.cobblePrimary : pal.cobbleSecondary),
    MAT_BUCKET_MATTE
  );

  // 2. Central Curtain Gatehouse Block (vx = 18..37, vz = 6..25, vy = 13..35)
  grid.box(18, 13, 6, 37, 35, 25, wallFn, MAT_BUCKET_MATTE);

  // 3. Twin Flanking Octagonal-Chamfered Bastion Towers (left cx = 11, right cx = 44, vy = 0..45)
  for (const tcx of [11, 44]) {
    grid.octagonalPrism(tcx, 15.5, 0, 14, 10, pal.foundationStone, MAT_BUCKET_MATTE);
    grid.octagonalPrism(tcx, 15.5, 15, 42, 9, wallFn, MAT_BUCKET_MATTE);
    grid.octagonalPrism(tcx, 15.5, 43, 44, 10, pal.wallQuoin, MAT_BUCKET_MATTE);
    grid.octagonalPrism(tcx, 15.5, 45, 46, 10, pal.wallQuoin, MAT_BUCKET_MATTE);
    grid.octagonalPrism(tcx, 15.5, 44, 46, 8, pal.cobbleSecondary, MAT_BUCKET_MATTE);
    grid.octagonalPrism(tcx, 15.5, 45, 46, 8, 0, 0);
    grid.octagonalPrism(tcx, 15.5, 45, 46, 6, pal.roofPrimary, MAT_BUCKET_MATTE);
    grid.octagonalPrism(tcx, 15.5, 47, 48, 4, pal.roofSecondary, MAT_BUCKET_MATTE);
    grid.octagonalPrism(tcx, 15.5, 49, 50, 2, pal.metalAccent, MAT_BUCKET_METAL);

    const glowMat = state === PROSPERITY_STATES.RUINED ? MAT_BUCKET_MATTE : MAT_BUCKET_EMISSIVE;
    const glowCol = state === PROSPERITY_STATES.RUINED ? pal.charredTimber : pal.windowGlow;
    grid.box(tcx, 24, 24, tcx, 28, 25, glowCol, glowMat);
    grid.box(tcx, 34, 24, tcx, 37, 25, glowCol, glowMat);
  }

  // 4. Carve Unobstructed Vaulted Carriageway Passage (vx = 21..34 -> 3.5m clear width >= 1.6m!)
  grid.carveSteppedArch(21, 34, 0, 31, 13, 23, 28, 'x');

  // Raised Heavy Iron Portcullis Grate & Spikes in upper gate groove (vz = 22, vy = 25..31)
  for (let px = 22; px <= 33; px += 2) {
    grid.box(px, 25, 22, px, 31, 22, pal.metalPrimary, MAT_BUCKET_METAL);
  }
  grid.box(21, 27, 22, 34, 27, 22, pal.metalPrimary, MAT_BUCKET_METAL);
  grid.box(21, 30, 22, 34, 30, 22, pal.metalAccent, MAT_BUCKET_METAL);

  // 5. Overhanging Machicolations, Wall-Walk Parapet Merlons & Heraldic Banners
  grid.box(19, 34, 25, 36, 35, 26, pal.foundationTrim, MAT_BUCKET_MATTE);
  for (let mx = 19; mx <= 35; mx += 3) {
    grid.box(mx, 36, 25, mx + 1, 38, 26, pal.wallQuoin, MAT_BUCKET_MATTE);
    grid.box(mx, 36, 6, mx + 1, 38, 7, pal.wallQuoin, MAT_BUCKET_MATTE);
  }
  const bannerHex = pal.bannerPrimary || polity.heraldry.primaryHex;
  const emblemHex = pal.bannerEmblem || polity.heraldry.emblemHex;
  for (const bx of [19, 35]) {
    grid.box(bx, 22, 26, bx + 1, 31, 26, bannerHex, MAT_BUCKET_MATTE);
    grid.box(bx, 26, 26, bx + 1, 27, 26, emblemHex, MAT_BUCKET_METAL);
    grid.box(bx, 32, 26, bx + 1, 32, 26, pal.metalAccent, MAT_BUCKET_METAL);
  }

  applyLandmarkProsperityTouchups(grid, pal, state, 0.80);
  grid.pruneFloatingVoxels();

  return buildGreedyVoxelAssetHandle('c1_settle_landmark_twin_tower_barbican_gatehouse', grid, ctx, {
    yOffset: -3.0,
    maxBuckets: 3,
  });
}

/* ============================================================================
 * 19. Roadside Six-Column Wayfarer Pavilion & Signpost Stele (`bounds.min.y = -2.5`, 32x32x28 @ 0.25m)
 * ========================================================================== */
function buildRoadsideWayfarerPavilion(ctx = {}) {
  const polity = resolvePolityArchetype(ctx?.polityId || 'concord_emerald_bough');
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  const pal = polity.resolveMaterialPalette(state);

  const grid = new MicroVoxelGrid(32, 32, 28, 0.25);

  grid.box(2, 0, 4, 29, 9, 23, (vx, vy, vz) =>
    ashlarCourseColor(vx, vy, vz, pal.foundationStone, pal.cobbleSecondary),
    MAT_BUCKET_MATTE
  );

  grid.box(2, 10, 4, 29, 10, 23, pal.cobbleSecondary, MAT_BUCKET_MATTE);
  grid.box(3, 11, 5, 21, 12, 22, pal.foundationTrim, MAT_BUCKET_MATTE);
  grid.box(4, 12, 6, 20, 12, 21, (vx, _vy, vz) =>
    ((((vx >> 1) + (vz >> 1)) & 1) === 0 ? pal.cobblePrimary : pal.cobbleSecondary),
    MAT_BUCKET_MATTE
  );
  grid.box(8, 11, 23, 16, 11, 24, pal.foundationTrim, MAT_BUCKET_MATTE);
  grid.box(8, 11, 3, 16, 11, 4, pal.foundationTrim, MAT_BUCKET_MATTE);

  const sixColumns = [
    [5, 8],
    [12, 6],
    [19, 8],
    [5, 19],
    [12, 21],
    [19, 19],
  ];
  for (const [px, pz] of sixColumns) {
    grid.box(px, 13, pz, px + 1, 14, pz + 1, pal.wallQuoin, MAT_BUCKET_MATTE);
    grid.box(px, 15, pz, px + 1, 22, pz + 1, pal.timberFrame, MAT_BUCKET_MATTE);
  }

  grid.box(5, 13, 10, 6, 14, 17, pal.wallPrimary, MAT_BUCKET_MATTE);
  grid.box(18, 13, 10, 19, 14, 17, pal.wallPrimary, MAT_BUCKET_MATTE);

  grid.box(4, 22, 6, 20, 22, 21, pal.timberFrame, MAT_BUCKET_MATTE);
  grid.set(12, 21, 13, pal.metalAccent, MAT_BUCKET_METAL);
  if (state !== PROSPERITY_STATES.RUINED) {
    grid.set(12, 20, 13, pal.windowGlow, MAT_BUCKET_EMISSIVE);
  }

  for (let step = 0; step <= 6; step += 1) {
    const vy = 23 + step;
    const col = (step & 1) === 0 ? pal.roofPrimary : pal.roofSecondary;
    grid.box(2 + step, vy, 4 + step, 22 - step, vy, 23 - step, col, MAT_BUCKET_MATTE);
  }
  grid.box(11, 30, 13, 13, 31, 14, pal.metalAccent, MAT_BUCKET_METAL);

  grid.box(24, 11, 11, 29, 12, 16, pal.foundationTrim, MAT_BUCKET_MATTE);
  grid.box(25, 13, 12, 28, 22, 15, pal.wallPrimary, MAT_BUCKET_MATTE);
  grid.box(26, 16, 15, 27, 19, 15, pal.metalAccent, MAT_BUCKET_METAL);
  grid.box(26, 23, 13, 27, 26, 14, pal.timberFrame, MAT_BUCKET_MATTE);
  grid.box(26, 25, 15, 26, 25, 19, pal.timberPlank, MAT_BUCKET_MATTE);
  grid.box(27, 24, 13, 30, 24, 13, pal.timberPlank, MAT_BUCKET_MATTE);
  if (state !== PROSPERITY_STATES.RUINED) {
    grid.set(26, 23, 18, pal.windowGlow, MAT_BUCKET_EMISSIVE);
    grid.set(26, 24, 18, pal.metalPrimary, MAT_BUCKET_METAL);
  }

  applyLandmarkProsperityTouchups(grid, pal, state, 0.82);
  grid.pruneFloatingVoxels();

  return buildGreedyVoxelAssetHandle('c1_settle_landmark_roadside_wayfarer_pavilion', grid, ctx, {
    yOffset: -2.5,
    maxBuckets: 3,
  });
}

/* ============================================================================
 * 20. Stepped Civic Plaza Fountain & Obelisk (`bounds.min.y = -2.75`, 36x46x36 @ 0.25m)
 * ========================================================================== */
function buildSteppedPlazaFountainObelisk(ctx = {}) {
  const polity = resolvePolityArchetype(ctx?.polityId || 'kingdom_morningstar');
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  const pal = polity.resolveMaterialPalette(state);

  const grid = new MicroVoxelGrid(36, 46, 36, 0.25);
  const cx = 17.5;
  const cz = 17.5;

  grid.octagonalPrism(cx, cz, 0, 10, 16, (vx, vy, vz) =>
    ashlarCourseColor(vx, vy, vz, pal.foundationStone, pal.cobbleSecondary),
    MAT_BUCKET_MATTE
  );

  grid.octagonalPrism(cx, cz, 11, 11, 16, pal.foundationTrim, MAT_BUCKET_MATTE);
  grid.octagonalPrism(cx, cz, 12, 13, 14, (vx, _vy, vz) =>
    ((((vx >> 1) + (vz >> 1)) & 1) === 0 ? pal.cobblePrimary : pal.cobbleSecondary),
    MAT_BUCKET_MATTE
  );

  grid.octagonalPrism(cx, cz, 14, 16, 10, pal.wallPrimary, MAT_BUCKET_MATTE);
  grid.octagonalPrism(cx, cz, 16, 16, 10, pal.foundationTrim, MAT_BUCKET_MATTE);
  grid.octagonalPrism(cx, cz, 15, 16, 8, 0, 0);
  const waterCol =
    state === PROSPERITY_STATES.RUINED
      ? pal.eerieGlow
      : (pal.fountainGlow || 0x4fd1e8);
  const waterMat = state === PROSPERITY_STATES.WEATHERED ? MAT_BUCKET_MATTE : MAT_BUCKET_EMISSIVE;
  grid.octagonalPrism(cx, cz, 15, 15, 8, waterCol, waterMat);

  grid.box(14, 14, 14, 21, 20, 21, pal.wallQuoin, MAT_BUCKET_MATTE);
  grid.box(13, 20, 13, 22, 21, 22, pal.foundationTrim, MAT_BUCKET_MATTE);
  for (const [sx, sz, wx, wz] of [
    [17, 22, 17, 23],
    [17, 13, 17, 12],
    [22, 17, 23, 17],
    [13, 17, 12, 17],
  ]) {
    grid.box(sx, 18, sz, sx + 1, 18, sz, pal.metalAccent, MAT_BUCKET_METAL);
    if (state !== PROSPERITY_STATES.RUINED) {
      grid.box(wx, 16, wz, wx, 18, wz, waterCol, waterMat);
    }
  }

  grid.box(15, 22, 15, 20, 30, 20, pal.wallPrimary, MAT_BUCKET_MATTE);
  grid.box(15, 26, 15, 20, 26, 20, pal.metalAccent, MAT_BUCKET_METAL);
  grid.box(16, 31, 16, 19, 39, 19, pal.wallSecondary, MAT_BUCKET_MATTE);
  grid.box(16, 35, 16, 19, 35, 19, pal.metalAccent, MAT_BUCKET_METAL);
  grid.box(16, 40, 16, 19, 41, 19, pal.metalAccent, MAT_BUCKET_METAL);
  grid.box(17, 42, 17, 18, 43, 18, pal.metalAccent, MAT_BUCKET_METAL);
  grid.box(17, 44, 17, 18, 45, 18, pal.sanctumGlow, MAT_BUCKET_EMISSIVE);

  applyLandmarkProsperityTouchups(grid, pal, state, 0.85);
  grid.pruneFloatingVoxels();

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
  LANDMARK_SPECS.map((spec) => {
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
        declaredPrimitives: 240,
        maxVertices: 24000,
        declaredVertices: 16000,
        maxDrawCalls: 6,
        declaredDrawCalls: 3,
        sharedMaterialKeys: [
          'mat_c1_settle_matte',
          'mat_c1_settle_metal',
          'mat_c1_settle_emissive',
        ],
        instanced: false,
        voxelSizeMeters: 0.25,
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
          voxelSize: 0.25,
          stories: spec.stories,
          landmarkKind: spec.landmarkKind,
          submergedDepthM: Math.abs(spec.bounds.min.y),
          clearPassageWidthM: spec.doorClearWidthM,
        }),
      buildVisual: (ctx = {}) => spec.buildFn(ctx),
    });
  })
);
