/**
 * @file src/content/packs/buildings_rural/regional_mining_logging_and_quarry_works/wrk_silverwoods_timber_sawpit_lodge.js
 * Silverwoods Timber Sawpit Lodge (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (6.80m W x 5.80m H x 5.20m D -> 136 x 116 x 104 vox occupied):
 * - Woodland stone & humus terrace straddling a recessed DRY masonry sawpit catch trench
 * - Open-sided chamfered cedar pavilion with sweeping arched knee braces and vented louver ridge
 * - Moss-dappled shingled gable roof with overhanging exposed rafters and curved carved ridge finials
 * - Sloped West cedar-log ramp holding stacked bark-clad cedar logs with concentric endgrain rings
 * - Overhead reciprocating iron gang-saw beam frame with 5 vertical toothed blades slicing a clamped log
 * - Brass-rimmed eccentric pulley drive flywheel, East cross-stacked milled-plank drying rack
 * - Front wood-shaving workbench, chopping stump with felling axe, hanging woodland amber lanterns
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawHangingLantern,
  drawSpokedWheel6,
  fillBox,
  fillCylinderX,
  fillCylinderZ,
  fillEllipsoid,
  finishWorksiteHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './worksite_helpers.js';

export const entryId = 'wrk_silverwoods_timber_sawpit_lodge';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const CANONICAL_SUB_BIOME_ID = 'birch_sunlit_grove';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const DOOR_CLEAR_WIDTH_M = 1.0; // 20 vox wide unobstructed open-sided pavilion bay

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'foliage',
  'iron',
  'forged_metal',
  'brass',
  'soil',
  'fabric',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'trench_sawpit_catch_basin',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 0.0, y: 0.35, z: 0.0 }),
    rimY: 0.6,
    capacityLiters: 980,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function drawCedarLogX(g, x0, x1, cy, cz, radius, barkFn, endFn) {
  fillCylinderX(g, x0, x1, cy, cz, radius, barkFn, 'timber');
  fillCylinderX(g, x0, x0, cy, cz, radius - 0.15, endFn, 'endgrain');
  fillCylinderX(g, x1, x1, cy, cz, radius - 0.15, endFn, 'endgrain');
}

function drawCedarLogZ(g, cx, cy, z0, z1, radius, barkFn, endFn) {
  fillCylinderZ(g, cx, cy, z0, z1, radius, barkFn, 'timber');
  fillCylinderZ(g, cx, cy, z0, z0, radius - 0.15, endFn, 'endgrain');
  fillCylinderZ(g, cx, cy, z1, z1, radius - 0.15, endFn, 'endgrain');
}

function drawFernCluster(g, cx, baseY, cz, leafFn) {
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2 + 0.3;
    const tx = Math.round(cx + Math.cos(ang) * 4.5);
    const tz = Math.round(cz + Math.sin(ang) * 4.5);
    drawBeam6(g, cx, baseY, cz, tx, baseY + 2, tz, leafFn, 'foliage', 1, 1, 1);
  }
  fillBox(g, cx - 1, baseY, cz - 1, cx + 1, baseY + 3, cz + 1, leafFn, 'foliage');
}

function buildGrid() {
  // Occupied target bounds: X = 4..139 (136 = 6.80m), Y = 0..115 (116 = 5.80m), Z = 4..107 (104 = 5.20m)
  const g = new VoxelCraftGrid(144, 122, 112, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 139;
  const zMin = 4;
  const zMax = 107;
  const cx = 72;
  const cz = 56;

  // Cause-driven woodland cedar, silverwoods moss, golden sawdust & iron painters
  const riverStone = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 601);
    return lerpColorHex(0x5d645e, 0x858d82, h);
  };
  const flagstone = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x868a7d,
    plane: 'xz',
    blockW: 7,
    blockD: 7,
    mortarHex: 0x52574d,
    variation: 0.08,
    seed: 613,
  });
  const cedarPost = paint('timber', 0x6b4b32, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 });
  const milledPlank = paint('timber', 0xc29356, { plane: 'xz', plankW: 2, plankLen: 14, variance: 0.07 });
  const barkFn = (x, y, z) => {
    const furrow = Math.sin(z * 0.9 + y * 0.7 + hash2(x >> 2, z >> 1, 619) * 2.5) * 0.5 + 0.5;
    return lerpColorHex(0x472f20, 0x6e4a31, furrow);
  };
  const endRingFn = (x, y, z) => {
    const dist = Math.hypot((y % 12) - 6, (z % 12) - 6);
    return Math.round(dist) % 2 === 0 ? 0xd1a76a : 0xa37341;
  };
  const shingleTile = paint('tile', 0x425243, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.09 });
  const mossLeaf = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 631);
    return h > 0.65 ? 0x6b913b : h > 0.32 ? 0x496d2c : 0x33501f;
  };
  const ironFn = paint('metal', 0x383e45, { variance: 0.07 });
  const forgedFn = paint('metal', 0x26292e, { variance: 0.05 });
  const brassFn = (x, y, z) => lerpColorHex(0xb88b2a, 0xf2d16b, Math.sin(x * 0.28 + y * 0.25 + z * 0.28) * 0.5 + 0.5);
  const sawdustSoil = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 643);
    return h > 0.55 ? 0xc29c5c : h > 0.25 ? 0x6b5034 : 0x4d3a26;
  };
  const darkHumus = (x, y, z) => lerpColorHex(0x3f3426, 0x5c4a34, hash2(x >> 1, z >> 1, 653));
  const bannerFabric = (x, y, z) => ((x + y) % 8 < 4 ? paint('silk', 0x3a6e4c, x, y, z, { variance: 0.05 }) : paint('silk', 0xdfd3b4, x, y, z, { variance: 0.05 }));
  const glowFn = (x, y, z) => {
    const p = Math.sin(x * 0.35 + y * 0.35 + z * 0.35) * 0.5 + 0.5;
    return p > 0.6 ? 0xfff3ba : p > 0.3 ? 0xffbf4f : 0xdd7d1f;
  };

  // ---------------------------------------------------------------------------
  // 1. Woodland Plinth, Dry Masonry Sawpit Trench & Mossy Perimeter Boulders
  // ---------------------------------------------------------------------------
  fillBox(g, 10, 0, 10, 134, 7, 102, darkHumus, 'soil');
  fillBox(g, 12, 8, 12, 132, 11, 100, flagstone, 'ashlar');
  // Mossy river-stone retaining edge around terrace
  fillBox(g, 10, 8, 10, 134, 11, 11, riverStone, 'stone');
  fillBox(g, 10, 8, 101, 134, 11, 102, riverStone, 'stone');
  fillBox(g, 10, 8, 12, 11, 11, 100, riverStone, 'stone');
  fillBox(g, 133, 8, 12, 134, 11, 100, riverStone, 'stone');

  // Grounded cardinal footprint toes seamlessly bridged inside exact X=4..139, Z=4..107 bounds
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, riverStone, 'stone');
  fillBox(g, xMin, 0, cz - 8, 11, 3, cz + 7, riverStone, 'stone');
  fillEllipsoid(g, xMin + 5, 2, cz, 5, 4, 8, riverStone, 'stone');
  fillBox(g, 133, 0, cz - 8, xMax, 3, cz + 7, riverStone, 'stone');
  fillEllipsoid(g, xMax - 5, 2, cz, 5, 4, 8, riverStone, 'stone');
  fillBox(g, cx - 10, 0, zMin, cx + 9, 3, 11, flagstone, 'ashlar');
  fillBox(g, cx - 10, 0, 101, cx + 9, 3, zMax, riverStone, 'stone');
  fillEllipsoid(g, cx, 2, zMax - 5, 9, 3, 5, riverStone, 'stone');

  drawFernCluster(g, 14, 12, 16, mossLeaf);
  drawFernCluster(g, 130, 12, 96, mossLeaf);
  drawFernCluster(g, 16, 12, 94, mossLeaf);
  drawFernCluster(g, 112, 12, 96, mossLeaf);
  fillEllipsoid(g, 9, 4, 88, 5, 4, 6, riverStone, 'stone');
  fillEllipsoid(g, 134, 4, 18, 5, 4, 5, riverStone, 'stone');

  // Recessed dry masonry sawpit trench (ZERO static water!)
  g.clearBox(54, 3, 45, 89, 12, 65);
  // Ashlar lip & timber duckboard slat grating across floor bottom
  for (let x = 56; x <= 87; x += 5) {
    fillBox(g, x, 3, 46, x + 2, 4, 64, milledPlank, 'timber');
  }
  fillEllipsoid(g, 72, 4, 55, 8, 2, 5, sawdustSoil, 'soil');
  // Timber skid rails flanking sawpit rim
  fillBox(g, 50, 12, 42, 93, 15, 45, cedarPost, 'timber');
  fillBox(g, 50, 12, 65, 93, 15, 68, cedarPost, 'timber');

  // Wide front approach stone steps
  fillBox(g, cx - 14, 0, zMin + 1, cx + 13, 5, 11, flagstone, 'ashlar');
  fillBox(g, cx - 12, 6, 8, cx + 11, 10, 11, flagstone, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. Open-Sided Chamfered Cedar Pavilion & Arched Knee Braces
  // ---------------------------------------------------------------------------
  const postXs = [45, 71, 95];
  const postZs = [26, 84];
  for (const px of postXs) {
    for (const pz of postZs) {
      // River-stone column plinth base
      fillBox(g, px - 1, 12, pz - 1, px + 4, 17, pz + 4, riverStone, 'stone');
      // Heavy chamfered cedar post
      fillBox(g, px, 18, pz, px + 3, 58, pz + 3, cedarPost, 'timber');
      // Iron tie collar at base & beam plate
      fillBox(g, px - 1, 18, pz - 1, px + 4, 19, pz + 4, forgedFn, 'forged_metal');
      fillBox(g, px - 1, 56, pz - 1, px + 4, 58, pz + 4, forgedFn, 'forged_metal');
    }
    // Cross tie-beams connecting South & North posts across open sawpit
    fillBox(g, px, 58, 20, px + 3, 62, 93, cedarPost, 'timber');
    // Curved woodland knee braces framing wide open arches
    drawBeam6(g, px + 1, 46, 29, px + 1, 58, 41, cedarPost, 'timber', 1, 1, 1);
    drawBeam6(g, px + 1, 46, 82, px + 1, 58, 70, cedarPost, 'timber', 1, 1, 1);
  }
  // Longitudinal eave plate beams spanning X = 38..106
  fillBox(g, 38, 57, 25, 105, 61, 29, cedarPost, 'timber');
  fillBox(g, 38, 57, 83, 105, 61, 87, cedarPost, 'timber');
  // Side longitudinal knee braces along open South & North facades
  for (const pz of [26, 84]) {
    drawBeam6(g, 49, 46, pz + 1, 59, 57, pz + 1, cedarPost, 'timber', 1, 1, 1);
    drawBeam6(g, 70, 46, pz + 1, 60, 57, pz + 1, cedarPost, 'timber', 1, 1, 1);
    drawBeam6(g, 73, 46, pz + 1, 83, 57, pz + 1, cedarPost, 'timber', 1, 1, 1);
    drawBeam6(g, 94, 46, pz + 1, 84, 57, pz + 1, cedarPost, 'timber', 1, 1, 1);
  }

  // Ivy/moss garlands draping down West & East corner columns
  drawBeam6(g, 45, 56, 25, 45, 34, 25, mossLeaf, 'foliage', 1, 1, 1);
  drawBeam6(g, 98, 56, 87, 98, 36, 87, mossLeaf, 'foliage', 1, 1, 1);

  // ---------------------------------------------------------------------------
  // 3. Moss-Shingled Gable Roof, Exposed Rafters, Vented Cupola & Ridge Finials
  // ---------------------------------------------------------------------------
  const ridgeY = 104;
  for (let z = 14; z <= 98; z += 1) {
    const dist = Math.abs(z - cz);
    const t = dist / 42;
    const roofY = Math.round(ridgeY - t * 44);
    const sag = Math.round(Math.pow(t, 3) * 4);
    const ry = roofY + sag;
    // Exposed timber sheathing / rafters under shingled roof
    fillBox(g, 38, ry - 3, z, 105, ry - 1, z, cedarPost, 'timber');
    fillBox(g, 37, ry, z, 106, ry + 2, z, shingleTile, 'tile');
    // Organic feathery moss drapes clinging softly along shaded North slope & ridge
    for (let x = 38; x <= 105; x += 1) {
      const wave = Math.sin(x * 0.19 + z * 0.14) * 0.28 + Math.sin(x * 0.08 - z * 0.22) * 0.22;
      const fine = (hash2(x >> 1, z >> 1, 661) - 0.5) * 0.5;
      const northBias = z > cz ? 0.08 : 0.28;
      const mVal = wave + fine + (dist < 6 ? 0.22 : 0) + (dist > 34 ? 0.12 : 0);
      if (mVal > northBias) {
        fillBox(g, x, ry + 3, z, x, ry + 3 + (mVal > northBias + 0.34 ? 1 : 0), z, mossLeaf, 'foliage');
      }
    }
  }
  // Exposed projecting cedar rafter tails along eaves
  for (let x = 40; x <= 104; x += 8) {
    fillBox(g, x, 58, 11, x + 2, 61, 16, endRingFn, 'endgrain');
    fillBox(g, x, 58, 96, x + 2, 61, 101, endRingFn, 'endgrain');
  }
  // Gable bargeboard trim & king-post trusses on West & East ends
  for (const gx of [40, 102]) {
    fillBox(g, gx, 62, 54, gx + 2, ridgeY, 57, cedarPost, 'timber');
    drawBeam6(g, gx, 62, 26, gx, ridgeY - 1, 55, cedarPost, 'timber', 2, 1, 1);
    drawBeam6(g, gx, 62, 84, gx, ridgeY - 1, 55, cedarPost, 'timber', 2, 1, 1);
    // Curved carved ridge finials peaking cleanly at y = 115 (5.80m even-odd aligned!)
    fillBox(g, gx - 1, ridgeY, 53, gx + 3, ridgeY + 5, 58, cedarPost, 'timber');
    fillBox(g, gx, ridgeY + 6, 54, gx + 2, ridgeY + 11, 57, brassFn, 'brass');
  }
  // Main heavy ridge cap timber & vented ridge louver cupola
  fillBox(g, 37, ridgeY + 2, 53, 106, ridgeY + 5, 58, cedarPost, 'timber');
  fillBox(g, 62, ridgeY - 2, 48, 82, ridgeY + 10, 63, cedarPost, 'timber');
  g.clearBox(65, ridgeY, 50, 79, ridgeY + 7, 61);
  // Sloped cupola cap roof (strictly <= y = 115 even-odd boundary)
  for (let z = 46; z <= 65; z += 1) {
    const cy = Math.min(ridgeY + 10, ridgeY + 10 - Math.round(Math.abs(z - cz) * 0.45));
    fillBox(g, 60, cy, z, 84, cy + 1, z, shingleTile, 'tile');
  }
  fillBox(g, 70, ridgeY + 11, 54, 73, ridgeY + 11, 57, brassFn, 'brass');

  // ---------------------------------------------------------------------------
  // 4. Overhead Reciprocating Iron Gang-Saw Beam Frame & Clamped Cedar Log
  // ---------------------------------------------------------------------------
  // Massive cedar log clamped across roller skids partway through gang-saw
  drawCedarLogX(g, 50, 94, 21, 55, 5.2, barkFn, endRingFn);
  // Iron roller clamps gripping log against sawpit skids
  for (const cxClamp of [58, 86]) {
    fillBox(g, cxClamp, 15, 48, cxClamp + 2, 24, 51, forgedFn, 'forged_metal');
    fillBox(g, cxClamp, 15, 60, cxClamp + 2, 24, 63, forgedFn, 'forged_metal');
  }
  // Heavy twin vertical forged-iron guide stanchions bolted from plinth to overhead beam
  for (const sz of [37, 73]) {
    fillBox(g, 69, 12, sz, 73, 59, sz + 3, forgedFn, 'forged_metal');
    fillBox(g, 68, 12, sz - 1, 74, 15, sz + 4, riverStone, 'stone');
    // Tie brackets anchoring into upper pavilion cross-beam
    fillBox(g, 67, 56, sz - 1, 75, 60, sz + 4, brassFn, 'brass');
  }
  // Moving horizontal gang-saw sash frame (top & bottom iron crossheads)
  fillBox(g, 69, 44, 38, 73, 47, 73, ironFn, 'iron');
  fillBox(g, 69, 17, 38, 73, 20, 73, ironFn, 'iron');
  // Five taut vertical toothed iron gang-saw blades slicing cleanly through the log!
  for (const bz of [49, 52, 55, 58, 61]) {
    fillBox(g, 70, 18, bz, 71, 46, bz + 1, ironFn, 'iron');
    // Bright brass tension turnbuckle cap above each saw blade
    fillBox(g, 70, 47, bz, 72, 49, bz + 1, brassFn, 'brass');
  }
  // Upper eccentric crankshaft & brass-rimmed flywheel driving reciprocating sash
  fillCylinderZ(g, 71, 56, 70, 84, 1.5, ironFn, 'iron');
  drawSpokedWheel6(g, 71, 54, 78, 8, 'z', 6, brassFn, 'brass', ironFn, 'iron', forgedFn, 'forged_metal');
  drawBeam6(g, 71, 47, 72, 71, 54, 76, ironFn, 'iron', 1, 1, 1);

  // ---------------------------------------------------------------------------
  // 5. West Sloped Cedar-Log Staging Ramp & Stacked Timber Logs
  // ---------------------------------------------------------------------------
  for (let x = 14; x <= 48; x += 1) {
    const ry = 13 + Math.round((x - 14) * 0.25);
    fillBox(g, x, 12, 34, x, ry, 37, cedarPost, 'timber');
    fillBox(g, x, 12, 71, x, ry, 74, cedarPost, 'timber');
  }
  // Tiered cedar logs rolling up ramp (vivid concentric endgrain caps facing South & North!)
  drawCedarLogZ(g, 20, 18, 30, 76, 4.2, barkFn, endRingFn);
  drawCedarLogZ(g, 29, 20, 30, 76, 4.4, barkFn, endRingFn);
  drawCedarLogZ(g, 39, 23, 30, 76, 4.5, barkFn, endRingFn);
  drawCedarLogZ(g, 24, 25, 32, 74, 4.0, barkFn, endRingFn);
  drawCedarLogZ(g, 34, 28, 32, 74, 4.1, barkFn, endRingFn);
  drawCedarLogZ(g, 29, 32, 34, 72, 3.8, barkFn, endRingFn);
  // Stopper wedge pegs blocking frontmost log
  fillBox(g, 43, 19, 35, 45, 25, 37, forgedFn, 'forged_metal');
  fillBox(g, 43, 19, 71, 45, 25, 73, forgedFn, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 6. East Cross-Stacked Milled Planks, Workbench, Stump Axe & Lanterns
  // ---------------------------------------------------------------------------
  // Air-drying milled plank stack with seasoning stickers
  fillBox(g, 104, 12, 24, 130, 14, 54, riverStone, 'stone');
  for (let layer = 0; layer < 5; layer += 1) {
    const py = 15 + layer * 4;
    fillBox(g, 104, py, 24, 130, py + 2, 54, milledPlank, 'timber');
    fillBox(g, 104, py, 24, 104, py + 2, 54, endRingFn, 'endgrain');
    fillBox(g, 130, py, 24, 130, py + 2, 54, endRingFn, 'endgrain');
    // Narrow seasoning cross-stickers separating courses
    if (layer < 4) {
      fillBox(g, 108, py + 3, 24, 110, py + 3, 54, cedarPost, 'timber');
      fillBox(g, 124, py + 3, 24, 126, py + 3, 54, cedarPost, 'timber');
    }
  }
  // Small moss-tiled lean-to protective cap anchored by East timber posts
  for (const [lx, lz] of [[104, 22], [128, 22], [104, 55], [128, 55]]) {
    fillBox(g, lx, 12, lz, lx + 2, 42, lz + 2, cedarPost, 'timber');
  }
  for (let z = 20; z <= 58; z += 1) {
    const ry = 40 + Math.round((z - 20) * 0.22);
    fillBox(g, 102, ry, z, 132, ry + 1, z, shingleTile, 'tile');
  }

  // Front-East wood-shaving workbench with vice & warm carpenter lamp
  for (const [bx, bz] of [[104, 72], [126, 72], [104, 88], [126, 88]]) {
    fillBox(g, bx, 12, bz, bx + 2, 26, bz + 2, cedarPost, 'timber');
  }
  fillBox(g, 102, 27, 70, 130, 29, 92, milledPlank, 'timber');
  // Iron carpenter vice on front corner
  fillBox(g, 104, 26, 67, 110, 31, 70, ironFn, 'iron');
  fillBox(g, 106, 28, 65, 108, 30, 67, brassFn, 'brass');
  // Wood shavings pile beside bench
  fillEllipsoid(g, 116, 13, 66, 7, 3, 5, sawdustSoil, 'soil');
  // Carpenter amber lantern resting directly on workbench + sawn billets beneath
  fillBox(g, 122, 30, 74, 127, 31, 79, brassFn, 'brass');
  fillBox(g, 123, 32, 75, 126, 36, 78, glowFn, 'emissive_rune');
  fillBox(g, 122, 37, 74, 127, 38, 79, ironFn, 'iron');
  drawCedarLogZ(g, 114, 14, 76, 90, 2.2, barkFn, endRingFn);
  drawCedarLogZ(g, 119, 14, 76, 90, 2.2, barkFn, endRingFn);
  drawCedarLogZ(g, 116, 18, 77, 89, 2.0, barkFn, endRingFn);

  // Chopping stump with embedded iron felling-axe beside South-West ramp
  for (let y = 12; y <= 23; y += 1) {
    fillBox(g, 22, y, 82, 31, y, 91, barkFn, 'timber');
  }
  fillBox(g, 23, 24, 83, 30, 24, 90, endRingFn, 'endgrain');
  // Embedded axe head & angled wooden handle
  fillBox(g, 25, 24, 86, 29, 30, 88, ironFn, 'iron');
  drawBeam6(g, 27, 29, 87, 37, 39, 87, milledPlank, 'timber', 1, 1, 1);

  // Hanging amber woodland lanterns & sage-cream guild banner on front column
  drawHangingLantern(g, 48, 56, 23, 3, ironFn, 'iron', brassFn, glowFn);
  drawHangingLantern(g, 92, 56, 23, 3, ironFn, 'iron', brassFn, glowFn);
  fillBox(g, 43, 36, 24, 49, 51, 25, bannerFabric, 'fabric');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_pavilion_floor`,
      minX: -2.9,
      maxX: 2.9,
      minZ: -2.15,
      maxZ: 2.15,
      topY: 0.6,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_sawpit_catch_trench`,
      minX: -0.9,
      maxX: 0.9,
      minZ: -0.55,
      maxZ: 0.45,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_south_approach_bay`,
      minX: -0.8,
      maxX: 0.8,
      minZ: -2.1,
      maxZ: -0.9,
      topY: 0.6,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishWorksiteHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '银林锯坑伐木棚',
  nameEn: 'Silverwoods Timber Sawpit Lodge',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
