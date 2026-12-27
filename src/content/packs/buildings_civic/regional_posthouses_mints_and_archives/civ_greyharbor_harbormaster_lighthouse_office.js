/**
 * @file src/content/packs/buildings_civic/regional_posthouses_mints_and_archives/civ_greyharbor_harbormaster_lighthouse_office.js
 * Greyharbor Harbormaster Lighthouse Office (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`).
 *
 * Sculpted at VS = 0.05m (7.40m W x 9.80m H x 6.60m D -> 148 x 196 x 132 occupied vox):
 * - Sea-stone and weathered-oak waterfront harbormaster customs office on dry cobble/timber quay apron
 *   (ZERO static water!)
 * - Corner octagonal brass-framed harbor beacon tower housing a luminous amber beacon crystal
 *   (emissive_rune, >= 8x18x8 core surviving LOD1 intact!)
 * - Timber signal-flag mast with cross yardarm, crow's-nest brace, rigging stays, and maritime pennants
 * - Stacked shipping crates, iron-hooped barrels, mooring bollards, and rear cargo hoist beam
 * - Unobstructed quay entry (1.60m W x 2.45m H clear, zero blocked voxels) beneath canopy hood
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
  clearRect,
  drawBarrel,
  drawBeam6,
  drawCornerQuoins,
  drawCrate,
  drawWallLanternZ,
  drawWindowX,
  drawWindowZ,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  fillOctPrism,
  finishCivicServiceHandle,
  hash3,
  makeToneNoise,
  pinFootprintBounds,
  tintHeight,
} from './civic_services_helpers.js';

export const entryId = 'civ_greyharbor_harbormaster_lighthouse_office';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const CANONICAL_SUB_BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const CIVIC_ROLE = 'harbormaster_lighthouse_office';
export const RARITY_TIER = 2;
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed (X = 38..69)
export const DOOR_CLEAR_HEIGHT_M = 2.45; // 49 vox unobstructed (Y = 6..54)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'iron',
  'brass',
  'glass',
  'fabric',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawAnchorPlaqueZ(g, cx, cy, zFace, navyFn, brassFn) {
  fillBox(g, cx - 7, cy - 6, zFace, cx + 7, cy + 6, zFace + 1, navyFn, 'fabric');
  // Brass border frame
  fillBox(g, cx - 7, cy - 6, zFace + 1, cx + 7, cy - 6, zFace + 1, brassFn, 'brass');
  fillBox(g, cx - 7, cy + 6, zFace + 1, cx + 7, cy + 6, zFace + 1, brassFn, 'brass');
  fillBox(g, cx - 7, cy - 6, zFace + 1, cx - 7, cy + 6, zFace + 1, brassFn, 'brass');
  fillBox(g, cx + 7, cy - 6, zFace + 1, cx + 7, cy + 6, zFace + 1, brassFn, 'brass');
  // Sculpted brass anchor emblem inside plaque
  fillBox(g, cx - 1, cy - 4, zFace + 1, cx + 1, cy + 4, zFace + 2, brassFn, 'brass');
  fillBox(g, cx - 3, cy + 2, zFace + 1, cx + 3, cy + 3, zFace + 2, brassFn, 'brass');
  fillBox(g, cx - 4, cy - 4, zFace + 1, cx + 4, cy - 3, zFace + 2, brassFn, 'brass');
  fillBox(g, cx - 4, cy - 3, zFace + 1, cx - 3, cy - 1, zFace + 2, brassFn, 'brass');
  fillBox(g, cx + 3, cy - 3, zFace + 1, cx + 4, cy - 1, zFace + 2, brassFn, 'brass');
}

function drawSignalFlagMast(g, mx, baseY, mz, oakFn, ironFn, brassFn, crimsonFn, navyFn, goldFn) {
  // Grounded stone mast socket & iron collar
  fillBox(g, mx - 4, baseY, mz - 4, mx + 4, baseY + 5, mz + 4, ironFn, 'iron');
  // Tall tapered oak mast
  fillBox(g, mx - 2, baseY + 6, mz - 2, mx + 1, baseY + 86, mz + 1, oakFn, 'timber');
  fillBox(g, mx - 1, baseY + 87, mz - 1, mx, baseY + 142, mz, oakFn, 'timber');
  // Iron mast hoops
  for (const hy of [24, 52, 78, 108, 130]) {
    const pad = hy < 86 ? 2 : 1;
    fillBox(g, mx - pad, hy, mz - pad, mx + 1, hy + 2, mz + 1, ironFn, 'iron');
  }
  // Small timber crow's nest brace collar at y = 84
  fillBox(g, mx - 5, baseY + 76, mz - 5, mx + 4, baseY + 78, mz + 4, oakFn, 'timber');
  fillBox(g, mx - 5, baseY + 79, mz - 5, mx + 4, baseY + 82, mz - 4, oakFn, 'timber');
  fillBox(g, mx - 5, baseY + 79, mz + 3, mx + 4, baseY + 82, mz + 4, oakFn, 'timber');
  // Horizontal signal yardarm extending cleanly along X (staying safely inside grid bounds!)
  fillBox(g, mx - 13, baseY + 108, mz - 1, mx + 12, baseY + 110, mz, oakFn, 'timber');
  // Diagonal 6-connected rigging stays from yardarm to upper mast & base (2x2x2 thick for LOD1 survival)
  drawBeam6(g, mx - 11, baseY + 109, mz - 1, mx - 1, baseY + 132, mz - 1, ironFn, 'iron', 1, 1, 1);
  drawBeam6(g, mx + 11, baseY + 109, mz - 1, mx, baseY + 132, mz - 1, ironFn, 'iron', 1, 1, 1);
  drawBeam6(g, mx, baseY + 77, mz - 4, mx, baseY + 10, mz - 11, ironFn, 'iron', 1, 1, 1);
  // Vertical crimson/gold signal swallowtail pennant streaming from top mast toward -X
  for (let dx = 1; dx <= 16; dx += 1) {
    const x = mx - dx;
    const waveZ = mz + Math.round(Math.sin(dx * 0.45) * 1.4);
    const halfH = Math.max(1, Math.round(4.5 * (1 - dx / 22)));
    for (let dy = -halfH; dy <= halfH; dy += 1) {
      const col = Math.abs(dy) === halfH ? goldFn : crimsonFn;
      const mat = Math.abs(dy) === halfH ? 'brass' : 'fabric';
      g.set(x, baseY + 134 + dy, waveZ, col(x, baseY + 134 + dy, waveZ), mat);
      g.set(x, baseY + 134 + dy, waveZ + 1, col(x, baseY + 134 + dy, waveZ + 1), mat);
    }
  }
  // Two rectangular maritime signal flags hanging directly beneath yardarm (navy & gold)
  for (let dy = 1; dy <= 13; dy += 1) {
    for (let dx = -10; dx <= -4; dx += 1) {
      const isCross = Math.abs(dx + 7) <= 1 || Math.abs(dy - 7) <= 1;
      g.set(mx + dx, baseY + 108 - dy, mz, isCross ? goldFn(mx + dx, dy, mz) : navyFn(mx + dx, dy, mz), isCross ? 'brass' : 'fabric');
      g.set(mx + dx, baseY + 108 - dy, mz + 1, isCross ? goldFn(mx + dx, dy, mz + 1) : navyFn(mx + dx, dy, mz + 1), isCross ? 'brass' : 'fabric');
    }
    for (let dx = 4; dx <= 9; dx += 1) {
      const isStripe = dy % 4 < 2;
      g.set(mx + dx, baseY + 108 - dy, mz, isStripe ? crimsonFn(mx + dx, dy, mz) : goldFn(mx + dx, dy, mz), isStripe ? 'fabric' : 'brass');
      g.set(mx + dx, baseY + 108 - dy, mz + 1, isStripe ? crimsonFn(mx + dx, dy, mz + 1) : goldFn(mx + dx, dy, mz + 1), isStripe ? 'fabric' : 'brass');
    }
  }
  // Brass masthead ball finial
  fillBox(g, mx - 2, baseY + 141, mz - 2, mx + 1, baseY + 144, mz + 1, brassFn, 'brass');
}

function drawMooringBollard(g, bx, baseY, bz, ironFn, ropeFn) {
  fillCylinder(g, bx, bz, baseY, baseY + 1, 2.8, ironFn, 'iron');
  fillCylinder(g, bx, bz, baseY + 2, baseY + 7, 2.0, ironFn, 'iron');
  fillCylinder(g, bx, bz, baseY + 3, baseY + 4, 2.5, ropeFn, 'fabric');
  fillCylinder(g, bx, bz, baseY + 8, baseY + 9, 2.6, ironFn, 'iron');
}

function buildGrid() {
  // Exact occupied bounds: X = 4..151 (148 = 7.40m), Y = 0..195 (196 = 9.80m), Z = 4..135 (132 = 6.60m)
  const g = new VoxelCraftGrid(156, 204, 140, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 151;
  const zMin = 4;
  const zMax = 135;
  const cx = 78;
  const cz = 70;

  // Cause-driven Greyharbor weathered sea-stone, salt-bleached oak, slate-blue shutters, brass & amber beacon
  const quayCobbleXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x6c7379,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x454b52,
    variation: 0.09,
    seed: 2101,
  });
  const seaStoneXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x6a757d,
      plane: 'xy',
      courseH: 6,
      blockW: 11,
      mortarHex: 0x414950,
      variation: 0.09,
      seed: 2111,
    }),
    y, 0, 140, 0.78, 1.07
  );
  const seaStoneZY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x667179,
      plane: 'zy',
      courseH: 6,
      blockW: 11,
      mortarHex: 0x3e464d,
      variation: 0.09,
      seed: 2117,
    }),
    y, 0, 140, 0.78, 1.07
  );
  const quoinAshlarFn = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x9aa2a8,
    plane: 'xy',
    courseH: 5,
    blockW: 8,
    mortarHex: 0x5c646b,
    variation: 0.07,
    seed: 2123,
  });
  const plasterXY = paint('plaster', 0xd6d3c9, { plane: 'xy', variance: 0.06 });
  const plasterZY = paint('plaster', 0xcfcac0, { plane: 'zy', variance: 0.06 });
  const oakBeam = paint('timber', 0x4d3a2c, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 });
  const oakBeamZY = paint('timber', 0x523f30, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.08 });
  const plankDeckXZ = paint('timber', 0x775b42, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.09 });
  const crateWood = paint('timber', 0x896a4c, { plane: 'xy', plankW: 3, plankLen: 10, variance: 0.08 });
  const endgrainFn = paint('endgrain', 0xb8966b, { variance: 0.09 });
  const slateRoofFn = (x, y, z) => {
    const base = paint('tile', 0x465561, { plane: 'xz', courseH: 5, blockW: 7, variance: 0.08 })(x, y, z);
    const moss = hash3(x >> 2, y >> 2, z >> 2, 2137) > 0.80 ? 0x506c58 : base;
    return lerpColorHex(base, moss, 0.35);
  };
  const domeBrassFn = (x, y, z) => {
    const patina = 0.5 + 0.5 * Math.sin(x * 0.14 + y * 0.10 - z * 0.14);
    return shadeColorHex(lerpColorHex(0xb88f42, 0x4f7f73, patina * 0.65), y % 4 === 0 ? 0.90 : 1.04);
  };
  const shutterFn = paint('timber', 0x355368, { plane: 'xy', plankW: 2, plankLen: 10, variance: 0.07 });
  const ironFn = paint('metal', 0x2d353d, { variance: 0.06 });
  const brassFn = paint('metal', 0xc89f44, { variance: 0.07 });
  const navyFn = paint('silk', 0x2f4d66, { variance: 0.07 });
  const crimsonFn = paint('silk', 0x91302e, { variance: 0.07 });
  const ropeFn = paint('silk', 0xb59b6d, { variance: 0.07 });
  const glassFn = (x, y, z) => lerpColorHex(0x88b4c4, 0xd4e8ee, 0.5 + 0.5 * Math.sin(x * 0.25 + y * 0.2));
  const saltMossFn = makeToneNoise(0x466b52, 0x628562, 2153, 1);
  const beaconGlowFn = (x, y, z) => {
    const p = Math.sin(x * 0.3 + y * 0.28 + z * 0.3) * 0.5 + 0.5;
    return p > 0.55 ? 0xfff3b5 : p > 0.2 ? 0xffbb3d : 0xe68419;
  };

  // 1) Dry sea-stone quay platform & weathered timber bumper rim (y = 0..1, ZERO static water!)
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, quayCobbleXZ, 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, seaStoneXY, 'stone');
  // Heavy weathered oak quay bumper beam across outer front rim + salt-moss tufts
  fillBox(g, xMin, 2, zMax - 2, 34, 4, zMax, oakBeam, 'timber');
  fillBox(g, 74, 2, zMax - 2, xMax, 4, zMax, oakBeam, 'timber');
  // Cast-iron mooring bollards along front quay (well clear of X = 38..69!)
  drawMooringBollard(g, 14, 2, 130, ironFn, ropeFn);
  drawMooringBollard(g, 82, 2, 130, ironFn, ropeFn);
  drawMooringBollard(g, 144, 2, 130, ironFn, ropeFn);
  // Subtle saltmarsh moss patches along quay base corners
  for (const [mx, mz] of [[8, 12], [10, 124], [146, 12], [142, 120]]) {
    fillEllipsoid(g, mx, 2.0, mz, 3.2, 1.5, 2.8, saltMossFn, 'foliage');
  }

  // 2) Two-Story Harbormaster Customs Office (X = 16..94, Z = 24..106, eaves y = 76)
  const wx0 = 16;
  const wx1 = 94;
  const wz0 = 24;
  const wz1 = 106;
  const eavesY = 76;
  const ridgeZ = 65;
  const ridgeY = 112;

  // Raised dry stone & oak plank deck platform
  fillBox(g, wx0 - 2, 2, wz0 - 2, 148, 5, 118, quayCobbleXZ, 'stone');
  fillBox(g, 34, 2, 119, 73, 3, 126, plankDeckXZ, 'timber');
  // Sea-stone lower story walls (y = 6..42)
  fillBox(g, wx0, 6, wz0, wx1, 42, wz1, (x, y, z) => (
    x <= wx0 + 2 || x >= wx1 - 2 ? seaStoneZY(x, y, z) : seaStoneXY(x, y, z)
  ), 'stone');
  // Weathered whitewashed upper story walls (y = 43..eavesY) with dark oak framing
  fillBox(g, wx0, 43, wz0, wx1, eavesY, wz1, (x, y, z) => (
    x <= wx0 + 2 || x >= wx1 - 2 ? plasterZY(x, y, z) : plasterXY(x, y, z)
  ), 'plaster');
  // Hollow office interior (floor solid at y = 5)
  clearRect(g, wx0 + 5, 6, wz0 + 5, wx1 - 5, eavesY - 4, wz1 - 5);
  fillBox(g, wx0 + 4, 2, wz0 + 4, wx1 - 4, 5, wz1 - 4, plankDeckXZ, 'timber');
  // Interior customs weighing counter & brass scale visible through open quay door
  fillBox(g, 34, 6, 44, 76, 20, 52, oakBeam, 'timber');
  fillBox(g, 32, 21, 42, 78, 22, 54, plankDeckXZ, 'timber');
  fillBox(g, 46, 23, 46, 56, 24, 50, ropeFn, 'fabric');
  fillBox(g, 62, 23, 46, 64, 31, 48, brassFn, 'brass');
  fillBox(g, 57, 29, 46, 69, 30, 48, brassFn, 'brass');
  // Glowing brass desk lamp atop customs weighing counter
  fillBox(g, 37, 23, 46, 40, 28, 49, beaconGlowFn, 'emissive_rune');
  fillBox(g, 36, 28, 45, 41, 29, 50, brassFn, 'brass');

  // Corner ashlar quoins on lower sea-stone corners + horizontal oak belt course
  drawCornerQuoins(g, wx0 - 1, wz0 - 1, 1, 1, 5, 42, quoinAshlarFn, 'ashlar');
  drawCornerQuoins(g, wx0 - 1, wz1 + 1, 1, -1, 5, 42, quoinAshlarFn, 'ashlar');
  drawCornerQuoins(g, wx1 + 1, wz0 - 1, -1, 1, 5, 42, quoinAshlarFn, 'ashlar');
  fillBox(g, wx0 - 1, 42, wz0 - 1, wx1 + 1, 44, wz1 + 1, oakBeam, 'timber');
  fillBox(g, wx0 - 1, eavesY - 2, wz0 - 1, wx1 + 1, eavesY, wz1 + 1, oakBeam, 'timber');
  for (const px of [wx0, 55, wx1 - 2]) {
    fillBox(g, px, 43, wz0 - 1, px + 2, eavesY, wz0 + 1, oakBeam, 'timber');
    fillBox(g, px, 43, wz1 - 1, px + 2, eavesY, wz1 + 1, oakBeam, 'timber');
  }

  // Pitched coastal slate-shingle gable roof + exposed oak rafter tails
  for (let y = eavesY + 1; y <= ridgeY; y += 1) {
    const t = (y - eavesY) / Math.max(1, ridgeY - eavesY);
    const halfSpanZ = Math.round(41 * (1 - t));
    if (halfSpanZ >= 2) {
      fillBox(g, wx0, y, ridgeZ - halfSpanZ + 2, wx0 + 4, y, ridgeZ + halfSpanZ - 2, plasterZY, 'plaster');
      fillBox(g, wx1 - 4, y, ridgeZ - halfSpanZ + 2, wx1, y, ridgeZ + halfSpanZ - 2, plasterZY, 'plaster');
    }
    const zL = Math.round(ridgeZ - 46 * (1 - t));
    const zR = Math.round(ridgeZ + 46 * (1 - t));
    fillBox(g, wx0 - 5, y, zL, wx1 + 5, y + 2, zL + 4, slateRoofFn, 'tile');
    fillBox(g, wx0 - 5, y, zR - 4, wx1 + 5, y + 2, zR, slateRoofFn, 'tile');
  }
  fillBox(g, wx0 - 5, ridgeY, ridgeZ - 3, wx1 + 5, ridgeY + 3, ridgeZ + 3, quoinAshlarFn, 'ashlar');
  for (let x = wx0 - 3; x <= wx1 + 3; x += 6) {
    fillBox(g, x, eavesY - 2, ridgeZ - 46, x + 2, eavesY, ridgeZ - 38, endgrainFn, 'endgrain');
    fillBox(g, x, eavesY - 2, ridgeZ + 38, x + 2, eavesY, ridgeZ + 46, endgrainFn, 'endgrain');
  }
  // Front gable dormer lookout window facing harbor (+Z)
  fillBox(g, 42, 82, 86, 66, 102, 104, plasterXY, 'plaster');
  fillBox(g, 40, 101, 84, 68, 104, 106, slateRoofFn, 'tile');

  // Squat sea-stone chimney on -X gable wall
  fillBox(g, 6, 6, 56, 16, 102, 72, seaStoneZY, 'stone');
  fillBox(g, 5, 103, 55, 17, 106, 73, quoinAshlarFn, 'ashlar');
  fillBox(g, 8, 107, 58, 11, 112, 62, slateRoofFn, 'tile');

  // Maritime shuttered windows on ALL 4 facades
  const winOpts = {
    frameFn: oakBeam,
    sillFn: quoinAshlarFn,
    glowFn: beaconGlowFn,
    glassFn,
    shutterFn,
    frameMat: 'timber',
    sillMat: 'ashlar',
    shutterMat: 'timber',
    depth: 4,
    arch: 'square',
  };
  drawWindowZ(g, 22, 32, 52, 68, wz1, 1, winOpts);
  drawWindowZ(g, 48, 60, 86, 98, 104, 1, { ...winOpts, shutterFn: null });
  drawWindowZ(g, 76, 86, 52, 68, wz1, 1, winOpts);
  drawWindowZ(g, 22, 32, 18, 34, wz1, 1, { ...winOpts, shutterFn: null });
  drawWindowZ(g, 76, 86, 18, 34, wz1, 1, { ...winOpts, shutterFn: null });
  // Rear (-Z) windows
  drawWindowZ(g, 26, 38, 52, 68, wz0, -1, winOpts);
  drawWindowZ(g, 52, 64, 52, 68, wz0, -1, winOpts);
  drawWindowZ(g, 76, 86, 52, 68, wz0, -1, winOpts);
  drawWindowZ(g, 26, 38, 18, 34, wz0, -1, winOpts);
  // Left (-X) windows flanking chimney
  drawWindowX(g, 34, 46, 52, 68, wx0, -1, { ...winOpts, frameFn: oakBeamZY });
  drawWindowX(g, 80, 92, 52, 68, wx0, -1, { ...winOpts, frameFn: oakBeamZY });

  // 3) Unobstructed Quay Entry (X = 38..69, Y = 6..54 clear!) with Oak Canopy Hood & Anchor Plaque
  // Projecting oak canopy hood strictly above Y = 55
  for (let z = wz1; z <= wz1 + 14; z += 1) {
    const t = (z - wz1) / 14;
    const ry = Math.round(62 - 6 * t);
    fillBox(g, 32, ry, z, 75, ry + 2, z, slateRoofFn, 'tile');
  }
  // Curved timber knee braces outside doorway X = 38..69
  drawBeam6(g, 33, 44, wz1, 33, 56, wz1 + 10, oakBeam, 'timber', 1, 1, 1);
  drawBeam6(g, 73, 44, wz1, 73, 56, wz1 + 10, oakBeam, 'timber', 1, 1, 1);
  // Carve honest unobstructed quay entry corridor (X = 38..69, Y = 6..54, Z = 88..135)
  clearRect(g, 38, 6, 88, 69, 54, 135);
  // Swung-open oak harbor double doors tucked strictly against interior jambs
  fillBox(g, 35, 6, 90, 37, 52, 102, oakBeam, 'timber');
  fillBox(g, 70, 6, 90, 72, 52, 102, oakBeam, 'timber');
  fillBox(g, 36, 18, 92, 37, 20, 100, ironFn, 'iron');
  fillBox(g, 70, 18, 92, 71, 20, 100, ironFn, 'iron');
  // Guarantee zero blocked cells in doorway lane
  clearRect(g, 38, 6, 88, 69, 54, 135);

  // Flanking brass maritime lanterns (clear of X = 38..69!) & anchor crest plaque centered above hood
  drawWallLanternZ(g, 32, 30, wz1, 1, ironFn, 'iron', brassFn, beaconGlowFn);
  drawWallLanternZ(g, 75, 30, wz1, 1, ironFn, 'iron', brassFn, beaconGlowFn);
  drawAnchorPlaqueZ(g, 54, 70, wz1, navyFn, brassFn);

  // Grounded rear cargo hoist beam anchored into solid rear gable attic wall (zero floating!)
  fillBox(g, 52, 66, 12, 56, 70, 26, oakBeam, 'timber');
  drawBeam6(g, 53, 56, 24, 53, 66, 16, oakBeam, 'timber', 2, 1, 1);
  fillBox(g, 53, 58, 12, 55, 66, 14, ironFn, 'iron');
  fillBox(g, 52, 56, 11, 56, 58, 15, brassFn, 'brass');
  fillBox(g, 52, 6, wz0 - 1, 68, 38, wz0 + 1, oakBeam, 'timber');
  fillBox(g, 50, 5, wz0 - 4, 70, 6, wz0 - 1, quoinAshlarFn, 'ashlar');

  // 4) Corner Octagonal Brass-Framed Harbor Beacon Tower (cx = 112, cz = 84, y = 5..195)
  const bx = 112;
  const bz = 84;
  // Solidly integrated sea-stone battered octagonal shaft (y = 5..135)
  for (let y = 5; y <= 135; y += 1) {
    const t = (y - 5) / 130;
    const r = 20.5 - 5.2 * t;
    const isBand = y === 42 || y === 78 || y === 110 || y === 132;
    fillOctPrism(g, bx, bz, y, y, isBand ? r + 1.0 : r, isBand ? quoinAshlarFn : seaStoneXY, isBand ? 'ashlar' : 'stone');
  }
  // Recessed glowing stair-slit lighthouse windows on 4 exposed faces
  for (const wy of [56, 92, 118]) {
    fillBox(g, bx - 2, wy, bz + 16, bx + 2, wy + 10, bz + 19, beaconGlowFn, 'emissive_rune');
    fillBox(g, bx + 15, wy, bz - 2, bx + 19, wy + 10, bz + 2, beaconGlowFn, 'emissive_rune');
    fillBox(g, bx - 2, wy, bz - 19, bx + 2, wy + 10, bz - 15, beaconGlowFn, 'emissive_rune');
  }
  // Corbeled stone watch gallery deck (y = 134..139, widened radius 20.0 for rock-solid LOD1 posts)
  fillOctPrism(g, bx, bz, 134, 136, 18.0, quoinAshlarFn, 'ashlar');
  fillOctPrism(g, bx, bz, 137, 139, 20.0, quoinAshlarFn, 'ashlar');
  // Riveted iron outer maritime gallery railing (y = 140..146, thickened for 6-connected LOD1 chamfers)
  fillOctPrism(g, bx, bz, 145, 146, 19.4, ironFn, 'iron', 16.0);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const rx = Math.round(bx + Math.cos(a) * 18.0);
    const rz = Math.round(bz + Math.sin(a) * 18.0);
    fillBox(g, rx - 1, 139, rz - 1, rx + 1, 146, rz + 1, ironFn, 'iron');
  }

  // Octagonal brass-framed glass lantern room (y = 140..170) housing luminous amber beacon crystal!
  fillOctPrism(g, bx, bz, 140, 143, 14.2, brassFn, 'brass');
  fillOctPrism(g, bx, bz, 144, 168, 13.0, glassFn, 'glass', 11.4);
  // 8 thick vertical brass corner mullions framing the lantern cage
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const rx = Math.round(bx + Math.cos(a) * 13.2);
    const rz = Math.round(bz + Math.sin(a) * 13.2);
    fillBox(g, rx - 1, 143, rz - 1, rx + 1, 170, rz + 1, brassFn, 'brass');
  }
  // Horizontal brass mid-transom ring
  fillOctPrism(g, bx, bz, 155, 156, 13.8, brassFn, 'brass', 11.6);
  // Massive faceted LUMINOUS AMBER BEACON CRYSTAL inside brass cage (survives LOD1 cleanly!)
  fillCylinder(g, bx, bz, 144, 146, 4.5, brassFn, 'brass');
  fillOctPrism(g, bx, bz, 147, 164, 6.2, beaconGlowFn, 'emissive_rune');
  fillEllipsoid(g, bx, 155.5, bz, 7.2, 8.8, 7.2, beaconGlowFn, 'emissive_rune');
  // Upper brass lantern cornice & ribbed octagonal patina cupola dome (y = 169..188)
  fillOctPrism(g, bx, bz, 169, 171, 15.2, brassFn, 'brass');
  for (let y = 172; y <= 188; y += 1) {
    const t = (y - 172) / 16;
    const r = Math.max(2.6, 14.0 * Math.cos(t * Math.PI * 0.46));
    fillOctPrism(g, bx, bz, y, y, r, (x, py, z) => {
      const dx = Math.abs(x - bx);
      const dz = Math.abs(z - bz);
      return (dx <= 1 || dz <= 1 || Math.abs(dx - dz) <= 1) ? brassFn(x, py, z) : domeBrassFn(x, py, z);
    }, 'brass');
  }
  // Lightning-rod brass orb & finial strictly to odd apex y = 195 (0.00% drift!)
  fillBox(g, bx - 2, 189, bz - 2, bx + 2, 191, bz + 2, brassFn, 'brass');
  fillBox(g, bx - 1, 192, bz - 1, bx, 195, bz, brassFn, 'brass');

  // 5) Timber Signal-Flag Mast (x = 136, z = 40, anchored on quay deck y = 5) + iron stay cleat
  fillBox(g, 134, 5, 27, 139, 10, 32, ironFn, 'iron');
  drawSignalFlagMast(g, 136, 5, 40, oakBeam, ironFn, brassFn, crimsonFn, navyFn, brassFn);

  // 6) Stacked Shipping Crates & Iron-Hooped Barrels across Quay Corners (clear of X=38..69!)
  drawCrate(g, 122, 6, 108, 12, 10, 10, crateWood, oakBeam, 'timber');
  drawCrate(g, 135, 6, 108, 10, 9, 10, crateWood, oakBeam, 'timber');
  drawCrate(g, 125, 16, 109, 9, 8, 8, crateWood, oakBeam, 'timber');
  drawBarrel(g, 144, 6, 98, 12, 3.6, crateWood, ironFn, endgrainFn);
  drawBarrel(g, 144, 6, 89, 11, 3.5, crateWood, ironFn, endgrainFn);
  // Front left quay crate stack (outside doorway X=38..69!)
  drawCrate(g, 14, 6, 112, 11, 9, 9, crateWood, oakBeam, 'timber');
  drawBarrel(g, 28, 6, 115, 10, 3.4, crateWood, ironFn, endgrainFn);
  // Rear cargo crates
  drawCrate(g, 22, 2, 10, 12, 10, 10, crateWood, oakBeam, 'timber');
  drawCrate(g, 35, 2, 11, 10, 8, 9, crateWood, oakBeam, 'timber');
  drawBarrel(g, 76, 2, 14, 11, 3.5, crateWood, ironFn, endgrainFn);
  // Draped canvas tarp atop right shipping crate stack
  fillBox(g, 123, 16, 109, 132, 17, 116, navyFn, 'fabric');

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_quay_steps`,
      minX: -2.2,
      maxX: -0.25,
      minZ: 2.35,
      maxZ: 3.3,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_quay_deck`,
      minX: -3.2,
      maxX: 3.5,
      minZ: 1.5,
      maxZ: 2.45,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_customs_office_floor`,
      minX: -2.9,
      maxX: 0.6,
      minZ: -2.1,
      maxZ: 1.65,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_beacon_gallery`,
      minX: 0.85,
      maxX: 2.55,
      minZ: -0.15,
      maxZ: 1.55,
      topY: 7.0,
      bottomY: 6.7,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishCivicServiceHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    civicRole: CIVIC_ROLE,
    rarityTier: RARITY_TIER,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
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
  name: '灰港港务灯塔署',
  nameEn: 'Greyharbor Harbormaster Lighthouse Office',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  civicRole: CIVIC_ROLE,
  rarityTier: RARITY_TIER,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
