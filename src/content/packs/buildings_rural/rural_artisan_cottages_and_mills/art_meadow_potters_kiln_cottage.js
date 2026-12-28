/**
 * @file src/content/packs/buildings_rural/rural_artisan_cottages_and_mills/art_meadow_potters_kiln_cottage.js
 * Meadow Potter's Kiln Cottage (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 5.50m H x 5.20m D -> 128 x 110 x 104 occupied vox):
 * - Cozy Morningstar half-timber & cream lime-plaster studio cottage on fieldstone plinth
 * - Steep terracotta-tiled pitched roof with exposed oak rafters, dormer window & ridge crest
 * - Attached external domed brick firing kiln banded with iron hoops & glowing amber embers (`emissive_rune`)
 * - Open front workshop porch (`1.40m` clear doorway >= `1.30m`) with drying shelves stacked with
 *   cerulean, ochre, and celadon glazed amphorae & vases
 * - Potter's kick-wheel table holding a freshly thrown cobalt vase, dry stone clay-slip trough
 *   (`dryShell: true, initialMass: 0`), hanging brass lantern, stacked cordwood & wildflower boxes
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
  drawAmphora,
  drawBeam6,
  drawDryRectBasin,
  drawHangingLantern,
  drawWoodpile,
  drawWorkbench,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishArtisanHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './artisan_helpers.js';

export const entryId = 'art_meadow_potters_kiln_cottage';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 1.4; // 28 vox unobstructed front workshop doorway!

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'glaze',
  'iron',
  'brass',
  'foliage',
  'soil',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'basin_potter_slip_trough',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 1.05, y: 0.45, z: 1.15 }),
    rimY: 0.65,
    capacityLiters: 110,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function drawKickWheel(g, cx, baseY, cz, oakFn, stoneFn, ironFn, clayFn, glazeFn) {
  // Sturdy 4-legged open potter's kick-wheel frame with heavy lower flywheel
  for (const [lx, lz] of [[cx - 5, cz - 4], [cx + 4, cz - 4], [cx - 5, cz + 3], [cx + 4, cz + 3]]) {
    fillBox(g, lx, baseY, lz, lx + 1, baseY + 13, lz + 1, oakFn, 'timber');
  }
  // Cross stretchers bracing frame
  fillBox(g, cx - 5, baseY + 4, cz - 4, cx + 5, baseY + 5, cz - 3, oakFn, 'timber');
  fillBox(g, cx - 5, baseY + 4, cz + 3, cx + 5, baseY + 5, cz + 4, oakFn, 'timber');
  // Heavy stone kick flywheel near bottom
  fillCylinder(g, cx, cz, baseY + 4, baseY + 6, 4.2, stoneFn, 'stone');
  // Central iron spindle shaft
  fillBox(g, cx, baseY + 3, cz, cx + 1, baseY + 16, cz + 1, ironFn, 'iron');
  // Tabletop tray surround & throwing wheel head
  fillBox(g, cx - 6, baseY + 13, cz - 5, cx + 6, baseY + 14, cz + 5, oakFn, 'timber');
  fillCylinder(g, cx, cz, baseY + 15, baseY + 16, 3.2, stoneFn, 'ashlar');
  // Freshly thrown cobalt-glazed amphora sitting squarely on wheel bat
  drawAmphora(g, cx, baseY + 17, cz, 7, 2.4, glazeFn, 'glaze', clayFn, 'tile', false);
}

function drawShelfRack(g, x0, baseY, z0, x1, z1, height, woodFn, shelvesY) {
  for (const [lx, lz] of [[x0, z0], [x1 - 1, z0], [x0, z1 - 1], [x1 - 1, z1 - 1]]) {
    fillBox(g, lx, baseY, lz, lx + 1, baseY + height, lz + 1, woodFn, 'timber');
  }
  for (const sy of shelvesY) {
    fillBox(g, x0, sy, z0, x1, sy + 1, z1, woodFn, 'timber');
  }
}

function drawFlowerBox(g, x0, baseY, z0, x1, z1, woodFn, soilFn, leafFn, petalFn) {
  fillBox(g, x0, baseY, z0, x1, baseY + 3, z1, woodFn, 'timber');
  fillBox(g, x0 + 1, baseY + 3, z0 + 1, x1 - 1, baseY + 4, z1 - 1, soilFn, 'soil');
  for (let x = x0 + 1; x <= x1 - 1; x += 2) {
    fillEllipsoid(g, x, baseY + 5, Math.round((z0 + z1) * 0.5), 1.8, 2.0, 1.8, leafFn, 'foliage');
    if (hash2(x, z0, 3109) > 0.35) {
      fillBox(g, x, baseY + 6, Math.round((z0 + z1) * 0.5), x + 1, baseY + 7, Math.round((z0 + z1) * 0.5) + 1, petalFn, 'glaze');
    }
  }
}

function buildGrid() {
  // Occupied target bounds: X = 4..131 (128 = 6.40m), Y = 0..109 (110 = 5.50m), Z = 4..107 (104 = 5.20m)
  const g = new VoxelCraftGrid(136, 116, 112, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 107;
  const cx = 68;
  const cz = 56;

  // Cause-driven Morningstar meadow plaster, fieldstone, terracotta brick & ceramic glazes
  const fieldstone = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0x868178,
    plane: 'xy',
    courseH: 4,
    blockW: 7,
    mortarHex: 0x4d4942,
    variation: 0.13,
    seed: 3119,
  }), y <= 6 ? 0.88 : 1.0);
  const ashlarFlag = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xb6a994,
    plane: 'xz',
    blockW: 7,
    blockD: 7,
    mortarHex: 0x6f6454,
    variation: 0.08,
    seed: 3121,
  });
  const ashlarQuoin = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc8baa3,
    plane: 'xy',
    courseH: 5,
    blockW: 7,
    mortarHex: 0x7c705f,
    variation: 0.08,
    seed: 3137,
  });
  const limePlaster = paint('plaster', 0xede2cb, { plane: 'xy', variance: 0.06 });
  const limePlasterZY = paint('plaster', 0xe6d9bf, { plane: 'zy', variance: 0.06 });
  const oakTimber = paint('timber', 0x5c3c24, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 });
  const oakDeck = paint('timber', 0x805633, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.08 });
  const endgrainFn = paint('endgrain', 0xd6ae72, { variance: 0.09 });
  const roofTile = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xb85232,
    plane: 'xz',
    blockW: 5,
    blockD: 4,
    mortarHex: 0x6e2b18,
    variation: 0.12,
    seed: 3163,
  });
  const kilnBrick = (x, y, z) => {
    const h = hash3(x >> 2, y >> 1, z >> 2, 3167);
    const mortar = (y % 3) === 0 || (((x + z + (Math.floor(y / 3) & 1) * 3) % 6) === 0);
    if (mortar) return 0x5e4a3d;
    const soot = y > 62 ? 0.78 : y < 14 ? 0.85 : 1.0;
    return shadeColorHex(lerpColorHex(0x9e3e27, 0xc75e38, h), soot);
  };
  const kilnRawClay = paint('tile', 0xc97349, { variance: 0.08 });
  const glazeCerulean = paint('glaze', 0x2a7eb0, { variance: 0.07 });
  const glazeOchre = paint('glaze', 0xd69a2c, { variance: 0.07 });
  const glazeCeladon = paint('glaze', 0x5ea38c, { variance: 0.07 });
  const glazeBerry = paint('glaze', 0xd96b70, { variance: 0.08 });
  const meadowTurf = (x, y, z) => {
    const h = hash3(x >> 2, y >> 1, z >> 2, 3181);
    return h > 0.68 ? 0x668e41 : h > 0.3 ? 0x4f7634 : 0x3f6129;
  };
  const vineLeaf = (x, y, z) => lerpColorHex(0x3a6e2d, 0x73a845, hash3(x >> 1, y >> 1, z >> 1, 3187));
  const soilFn = (x, y, z) => lerpColorHex(0x5b412c, 0x75563b, hash3(x >> 1, y >> 1, z >> 1, 3191));
  const ironFn = paint('metal', 0x2b2f35, { variance: 0.06 });
  const brassFn = (x, y, z) => lerpColorHex(0xb88524, 0xf2ce6a, Math.sin(x * 0.32 + y * 0.3 + z * 0.3) * 0.5 + 0.5);
  const emberGlow = (x, y, z) => {
    const p = Math.sin(x * 0.4 + y * 0.38 + z * 0.36) * 0.5 + 0.5;
    return p > 0.64 ? 0xfff0a8 : p > 0.28 ? 0xffa634 : 0xd84f12;
  };

  // ---------------------------------------------------------------------------
  // 1. Meadow Courtyard, Cobblestone Apron & Garden Stepping Path (y = 0..2)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, meadowTurf, 'foliage');
  fillBox(g, 10, 0, 14, 125, 1, 98, soilFn, 'soil');
  fillBox(g, 12, 0, 16, 123, 2, 95, ashlarFlag, 'ashlar');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, ashlarFlag, 'stone');

  // Stepping stone garden path leading out from open porch doorway (+Z)
  for (let z = 96; z <= 107; z += 1) {
    fillBox(g, 36, 0, z, 59, 1, z, ashlarFlag, 'ashlar');
  }
  // Meadow flower tufts tucked cleanly along outer path borders
  for (const [fx, fz] of [[12, 101], [24, 102], [72, 102], [90, 101], [118, 100], [10, 20], [122, 14]]) {
    fillEllipsoid(g, fx, 2, fz, 3.2, 2.2, 3.0, vineLeaf, 'foliage');
    if (hash2(fx, fz, 3199) > 0.3) {
      fillBox(g, fx, 3, fz, fx + 1, 4, fz + 1, fx % 2 === 0 ? glazeOchre : glazeCerulean, 'glaze');
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Main Half-Timbered Studio Cottage Shell (x = 14..78, z = 18..72)
  // ---------------------------------------------------------------------------
  const wx0 = 14;
  const wx1 = 78;
  const wz0 = 18;
  const wz1 = 72;
  // Fieldstone plinth skirt flaring 2 vox near ground
  fillBox(g, wx0 - 1, 2, wz0 - 1, wx1 + 1, 12, wz1 + 1, fieldstone, 'stone');
  // Main cream lime-plaster shell (y = 13..47)
  fillBox(g, wx0, 13, wz0, wx1, 47, wz1, (x, y, z) => (
    x <= wx0 + 2 || x >= wx1 - 2 ? limePlasterZY(x, y, z) : limePlaster(x, y, z)
  ), 'plaster');
  // Hollow cozy workshop interior (clear height y = 5..44)
  g.clearBox(wx0 + 5, 5, wz0 + 5, wx1 - 5, 44, wz1 - 5);
  // Warm dressed flagstone studio floor extending out beneath open porch (`z = 72..95`)
  fillBox(g, wx0 + 4, 2, wz0 + 4, wx1 - 4, 4, wz1 - 4, ashlarFlag, 'ashlar');
  fillBox(g, wx0, 2, wz1 - 2, wx1, 4, 95, oakDeck, 'timber');
  fillBox(g, wx0 - 1, 2, 95, wx1 + 1, 3, 96, ashlarFlag, 'ashlar');

  // Half-timber oak framing posts, horizontal rails, and diagonal braces
  for (const px of [wx0, 31, 63, wx1 - 2]) {
    fillBox(g, px - 1, 12, wz0 - 1, px + 2, 48, wz0 + 1, oakTimber, 'timber');
    fillBox(g, px - 1, 12, wz1 - 1, px + 2, 48, wz1 + 1, oakTimber, 'timber');
  }
  for (const pz of [wz0, 44, wz1 - 1]) {
    fillBox(g, wx0 - 1, 12, pz - 1, wx0 + 1, 48, pz + 2, oakTimber, 'timber');
    fillBox(g, wx1 - 1, 12, pz - 1, wx1 + 1, 48, pz + 2, oakTimber, 'timber');
  }
  for (const ry of [12, 29, 46]) {
    fillBox(g, wx0 - 1, ry, wz0 - 1, wx1 + 1, ry + 2, wz0 + 1, oakTimber, 'timber');
    fillBox(g, wx0 - 1, ry, wz1 - 1, wx1 + 1, ry + 2, wz1 + 1, oakTimber, 'timber');
    fillBox(g, wx0 - 1, ry, wz0 - 1, wx0 + 1, ry + 2, wz1 + 1, oakTimber, 'timber');
    fillBox(g, wx1 - 1, ry, wz0 - 1, wx1 + 1, ry + 2, wz1 + 1, oakTimber, 'timber');
  }
  // Diagonal half-timber corner braces on front, rear & west walls
  drawBeam6(g, wx0 + 1, 31, wz0, wx0 + 14, 46, wz0, oakTimber, 'timber', 1, 1, 1);
  drawBeam6(g, wx1 - 2, 31, wz0, wx1 - 14, 46, wz0, oakTimber, 'timber', 1, 1, 1);
  drawBeam6(g, wx0, 31, wz0 + 2, wx0, 46, wz0 + 16, oakTimber, 'timber', 1, 1, 1);
  drawBeam6(g, wx0, 31, wz1 - 2, wx0, 46, wz1 - 16, oakTimber, 'timber', 1, 1, 1);

  // Corner ashlar stone quoins at lower plinth
  for (let y = 2; y <= 10; y += 4) {
    fillBox(g, wx0 - 2, y, wz0 - 2, wx0 + 2, y + 3, wz0 + 2, ashlarQuoin, 'ashlar');
    fillBox(g, wx0 - 2, y, wz1 - 2, wx0 + 2, y + 3, wz1 + 2, ashlarQuoin, 'ashlar');
    fillBox(g, wx1 - 2, y, wz0 - 2, wx1 + 2, y + 3, wz0 + 2, ashlarQuoin, 'ashlar');
  }

  // Wide Unobstructed Front Workshop Doorway (`x = 34..61` -> EXACT 28 vox = 1.40m >= 1.30m!)
  g.clearBox(34, 5, wz1 - 6, 61, 41, wz1 + 2);
  // Carved timber door jambs & arched lintel flanking cleanly outside x = 34..61
  fillBox(g, 31, 4, wz1 - 2, 33, 43, wz1 + 2, oakTimber, 'timber');
  fillBox(g, 62, 4, wz1 - 2, 64, 43, wz1 + 2, oakTimber, 'timber');
  fillBox(g, 31, 42, wz1 - 2, 64, 45, wz1 + 2, oakTimber, 'timber');
  fillBox(g, 34, 42, wz1 + 1, 61, 43, wz1 + 2, brassFn, 'brass');
  // Heavy ajar workshop door tucked cleanly inside left studio jamb
  fillBox(g, 24, 5, wz1 - 17, 26, 39, wz1 - 5, oakTimber, 'timber');
  for (const hy of [11, 24, 34]) {
    fillBox(g, 25, hy, wz1 - 16, 27, hy + 1, wz1 - 5, ironFn, 'iron');
  }
  fillBox(g, 27, 20, wz1 - 15, 27, 22, wz1 - 14, brassFn, 'brass');

  // West side & rear cottage mullioned windows with warm interior lantern glow
  for (const [winZ0, winZ1] of [[25, 39], [50, 64]]) {
    fillBox(g, wx0 - 3, 17, winZ0 - 2, wx0 + 2, 19, winZ1 + 2, ashlarQuoin, 'ashlar');
    fillBox(g, wx0 - 2, 33, winZ0 - 2, wx0 + 2, 35, winZ1 + 2, oakTimber, 'timber');
    g.clearBox(wx0 - 1, 20, winZ0, wx0 + 5, 32, winZ1);
    fillBox(g, wx0 + 2, 20, winZ0, wx0 + 3, 32, winZ1, emberGlow, 'emissive_rune');
    fillBox(g, wx0, 20, Math.round((winZ0 + winZ1) * 0.5), wx0 + 1, 32, Math.round((winZ0 + winZ1) * 0.5) + 1, oakTimber, 'timber');
    fillBox(g, wx0, 26, winZ0, wx0 + 1, 27, winZ1, oakTimber, 'timber');
    drawFlowerBox(g, wx0 - 5, 16, winZ0 - 1, wx0 - 1, winZ1 + 1, oakTimber, soilFn, vineLeaf, glazeBerry);
  }
  // Rear (+Z=-1) workshop window with flower box
  fillBox(g, 36, 17, wz0 - 2, 56, 19, wz0 + 3, ashlarQuoin, 'ashlar');
  fillBox(g, 36, 33, wz0 - 2, 56, 35, wz0 + 2, oakTimber, 'timber');
  g.clearBox(38, 20, wz0 - 1, 54, 32, wz0 + 5);
  fillBox(g, 38, 20, wz0 + 2, 54, 32, wz0 + 3, emberGlow, 'emissive_rune');
  fillBox(g, 45, 20, wz0, 47, 32, wz0 + 1, oakTimber, 'timber');
  fillBox(g, 38, 26, wz0, 54, 27, wz0 + 1, oakTimber, 'timber');
  drawFlowerBox(g, 36, 16, wz0 - 5, 56, wz0 - 1, oakTimber, soilFn, vineLeaf, glazeOchre);

  // Cozy studio interior furnishings visible through wide doorway (`z = 26..42`)
  drawWorkbench(g, 24, 5, 26, 66, 36, 17, oakDeck, ironFn);
  drawAmphora(g, 32, 18, 30, 10, 3.0, glazeCerulean, 'glaze', brassFn, 'brass', true);
  drawAmphora(g, 45, 18, 31, 9, 2.7, glazeOchre, 'glaze', kilnRawClay, 'tile', true);
  drawAmphora(g, 58, 18, 30, 11, 3.1, glazeCeladon, 'glaze', brassFn, 'brass', true);
  // Hanging interior studio lantern
  drawHangingLantern(g, 47, 44, 52, 4, ironFn, 'iron', brassFn, emberGlow);

  // ---------------------------------------------------------------------------
  // 3. Steep Terracotta Pitched Roof, Exposed Rafters & Front Dormer (y = 44..81)
  // ---------------------------------------------------------------------------
  const ridgeZ = 45;
  const roofBaseY = 44;
  const roofPeakY = 78;
  // Solid triangular gable walls at West & East ends of cottage
  for (let y = roofBaseY; y <= roofPeakY; y += 1) {
    const t = (y - roofBaseY) / (roofPeakY - roofBaseY);
    const halfSpan = Math.max(0, Math.round(28 * (1 - t)));
    if (halfSpan >= 2) {
      fillBox(g, wx0, y, ridgeZ - halfSpan, wx0 + 3, y, ridgeZ + halfSpan, limePlasterZY, 'plaster');
      fillBox(g, wx1 - 3, y, ridgeZ - halfSpan, wx1, y, ridgeZ + halfSpan, limePlasterZY, 'plaster');
      if (y % 10 === 0) {
        fillBox(g, wx0 - 1, y, ridgeZ - halfSpan, wx0, y + 1, ridgeZ + halfSpan, oakTimber, 'timber');
      }
    }
  }
  // Exposed oak rafter tails overhanging eaves
  for (let rx = 11; rx <= 81; rx += 10) {
    drawBeam6(g, rx, roofBaseY - 2, 11, rx, roofPeakY - 2, ridgeZ - 1, oakTimber, 'timber', 1, 1, 1);
    drawBeam6(g, rx, roofBaseY - 2, 79, rx, roofPeakY - 2, ridgeZ + 1, oakTimber, 'timber', 1, 1, 1);
  }
  // Terracotta tile roof slopes (3 vox thick for crisp soffit + zero holes!)
  for (let dz = 0; dz <= 34; dz += 1) {
    const t = dz / 34;
    const ry = Math.round(roofPeakY - t * 34);
    fillBox(g, 9, ry - 1, ridgeZ - dz, 83, ry + 1, ridgeZ - dz, roofTile, 'tile');
    fillBox(g, 9, ry - 1, ridgeZ + dz, 83, ry + 1, ridgeZ + dz, roofTile, 'tile');
    // Scalloped raised terracotta ridge courses every 6 X voxels
    if (dz > 1 && dz < 33) {
      for (let rx = 11; rx <= 81; rx += 6) {
        fillBox(g, rx, ry + 2, ridgeZ - dz, rx + 2, ry + 2, ridgeZ - dz, kilnRawClay, 'tile');
        fillBox(g, rx, ry + 2, ridgeZ + dz, rx + 2, ry + 2, ridgeZ + dz, kilnRawClay, 'tile');
      }
    }
  }
  // Terracotta scalloped ridge crest & bargeboard gable trim
  fillBox(g, 8, roofPeakY, ridgeZ - 2, 84, roofPeakY + 3, ridgeZ + 2, kilnRawClay, 'tile');
  fillBox(g, 8, roofPeakY + 4, ridgeZ - 1, 11, roofPeakY + 6, ridgeZ + 1, brassFn, 'brass');
  fillBox(g, 81, roofPeakY + 4, ridgeZ - 1, 84, roofPeakY + 6, ridgeZ + 1, brassFn, 'brass');

  // Charming front pitched roof dormer (`x = 39..57, z = 49..67`)
  fillBox(g, 39, 54, 48, 57, 68, 67, limePlaster, 'plaster');
  fillBox(g, 38, 54, 65, 58, 68, 68, oakTimber, 'timber');
  g.clearBox(42, 57, 62, 54, 65, 69);
  fillBox(g, 42, 57, 63, 54, 65, 64, emberGlow, 'emissive_rune');
  fillBox(g, 47, 57, 65, 49, 65, 67, oakTimber, 'timber');
  fillBox(g, 42, 61, 65, 54, 62, 67, oakTimber, 'timber');
  for (let dx = 0; dx <= 11; dx += 1) {
    const ry = Math.round(76 - dx * 0.72);
    fillBox(g, 48 - dx, ry, 47, 48 - dx, ry + 2, 70, roofTile, 'tile');
    fillBox(g, 48 + dx, ry, 47, 48 + dx, ry + 2, 70, roofTile, 'tile');
  }
  fillBox(g, 47, 76, 47, 49, 78, 70, oakTimber, 'timber');

  // ---------------------------------------------------------------------------
  // 4. Open Front Workshop Porch, Drying Shelves & Kick-Wheel (`z = 72..95`)
  // ---------------------------------------------------------------------------
  // Sturdy oak porch posts placed cleanly outside x = 34..61 clear walkway!
  for (const px of [15, 28, 63, 75]) {
    fillBox(g, px, 4, 92, px + 3, 39, 95, oakTimber, 'timber');
    fillBox(g, px - 1, 4, 91, px + 4, 7, 96, ashlarQuoin, 'ashlar');
    // Outward diagonal knee braces keeping front doorway bay x = 34..61 completely open!
    const braceDir = px === 15 ? 5 : px === 28 ? -5 : px === 63 ? 5 : -5;
    drawBeam6(g, px + 1, 31, 93, px + braceDir, 39, 93, oakTimber, 'timber', 1, 1, 1);
  }
  // Porch front lintel beam
  fillBox(g, 14, 38, 92, 79, 41, 95, oakTimber, 'timber');
  // Sloped lean-to terracotta porch roof anchored straight into main cottage wall
  for (let dz = 0; dz <= 25; dz += 1) {
    const ry = Math.round(47 - dz * 0.34);
    fillBox(g, 12, ry, 71 + dz, 80, ry + 2, 71 + dz, roofTile, 'tile');
    if (dz > 2 && dz < 23 && (dz % 4 === 0)) {
      for (let rx = 14; rx <= 78; rx += 8) {
        fillBox(g, rx, ry - 2, 71 + dz, rx + 1, ry - 1, 71 + dz, oakTimber, 'timber');
      }
    }
  }
  // Hanging brass lantern centered high under porch overhang (bottom y=36, clear above doorway!)
  drawHangingLantern(g, 47, 45, 78, 2, ironFn, 'iron', brassFn, emberGlow);
  // Hanging potter's vase signboard bracketed cleanly to left porch post
  drawBeam6(g, 18, 35, 96, 26, 35, 96, ironFn, 'iron', 0, 1, 1);
  fillBox(g, 22, 26, 95, 29, 34, 96, oakTimber, 'timber');
  fillBox(g, 24, 28, 96, 27, 32, 97, glazeCerulean, 'glaze');
  fillBox(g, 25, 32, 96, 26, 33, 97, brassFn, 'brass');

  // Pottery Drying Shelf on Left Porch Bay (`x = 16..28, z = 73..87`) stacked with glazed vessels!
  drawShelfRack(g, 16, 4, 73, 28, 88, 28, oakDeck, [11, 22, 32]);
  // Ground row
  drawAmphora(g, 22, 5, 76, 6, 2.2, kilnRawClay, 'tile', null, 'tile', false);
  drawAmphora(g, 22, 5, 84, 6, 2.2, glazeOchre, 'glaze', brassFn, 'brass', false);
  // Mid shelf
  drawAmphora(g, 22, 13, 76, 8, 2.5, glazeCerulean, 'glaze', brassFn, 'brass', false);
  drawAmphora(g, 22, 13, 84, 7, 2.2, glazeCeladon, 'glaze', kilnRawClay, 'tile', false);
  // Upper shelf
  drawAmphora(g, 22, 24, 76, 7, 2.3, glazeOchre, 'glaze', kilnRawClay, 'tile', false);
  drawAmphora(g, 22, 24, 84, 8, 2.4, glazeCerulean, 'glaze', brassFn, 'brass', false);

  // Potter's Kick-Wheel Table & Drying Vase Stack on Right Porch Bay (`x = 64..77, z = 76..89`)
  drawKickWheel(g, 70, 4, 82, oakDeck, ashlarQuoin, ironFn, kilnRawClay, glazeCerulean);
  // Pair of freshly fired statement amphorae standing on porch corner
  drawAmphora(g, 24, 5, 92, 12, 3.3, glazeCerulean, 'glaze', brassFn, 'brass', true);
  drawAmphora(g, 71, 5, 94, 11, 3.1, kilnRawClay, 'tile', glazeOchre, 'glaze', true);

  // ---------------------------------------------------------------------------
  // 5. Attached External Domed Brick Firing Kiln (`kcx = 103, kcz = 46`)
  // ---------------------------------------------------------------------------
  const kcx = 103;
  const kcz = 46;
  // Stone fireproof kiln apron
  fillCylinder(g, kcx, kcz, 2, 4, 21.5, fieldstone, 'stone');
  // Solid vaulted brick flue tunnel connecting cottage wall to kiln body!
  fillBox(g, 75, 4, 35, 92, 28, 57, kilnBrick, 'tile');
  fillBox(g, 75, 29, 38, 91, 33, 54, kilnBrick, 'tile');
  fillBox(g, 75, 4, 34, 92, 8, 58, fieldstone, 'stone');

  // Lower cylindrical brick drum (`y = 4..26`) banded by forged iron tension hoops
  fillCylinder(g, kcx, kcz, 4, 26, 17.5, kilnBrick, 'tile');
  for (const hy of [10, 18, 26]) {
    fillCylinder(g, kcx, kcz, hy, hy + 1, 18.0, ironFn, 'iron', 16.5);
  }
  // Sweeping beehive brick kiln dome (`y = 27..68`) tapering seamlessly into chimney base
  for (let y = 27; y <= 68; y += 1) {
    const t = (y - 27) / (68 - 27);
    const r = 7.2 + (17.5 - 7.2) * Math.pow(Math.cos(t * Math.PI * 0.49), 0.78);
    fillCylinder(g, kcx, kcz, y, y, r, kilnBrick, 'tile');
    if (y === 38 || y === 50 || y === 61) {
      fillCylinder(g, kcx, kcz, y, y + 1, r + 0.6, ironFn, 'iron', Math.max(2, r - 0.9));
    }
  }
  // Tapered brick kiln chimney rising to peak `y = 108..109` (`5.50m`, 2x2 even-aligned!)
  for (let y = 68; y <= 98; y += 1) {
    const t = (y - 68) / 30;
    const r = 7.0 - t * 2.2;
    fillCylinder(g, kcx, kcz, y, y, r, kilnBrick, 'tile');
    if (y === 82) {
      fillCylinder(g, kcx, kcz, y, y + 1, r + 0.55, ashlarQuoin, 'ashlar', Math.max(2, r - 0.8));
    }
  }
  // Flared terracotta chimney crown & brass spark-cap cage
  fillCylinder(g, kcx, kcz, 98, 100, 6.2, ashlarQuoin, 'ashlar');
  fillCylinder(g, kcx, kcz, 101, 103, 5.2, kilnRawClay, 'tile');
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    fillBox(g, kcx + ox, 104, kcz + oz, kcx + ox + 1, 106, kcz + oz + 1, ironFn, 'iron');
  }
  fillBox(g, kcx - 2, 107, kcz - 2, kcx + 3, 107, kcz + 3, ironFn, 'iron');
  // Finial brass knob pinned cleanly across y = 108..109 (even-odd aligned!)
  fillBox(g, kcx - 1, 108, kcz - 1, kcx + 2, 109, kcz + 2, brassFn, 'brass');

  // Front arched brick kiln firebox mouth glowing with dry amber-orange embers!
  fillBox(g, kcx - 9, 4, kcz + 12, kcx + 9, 25, kcz + 20, kilnBrick, 'tile');
  fillBox(g, kcx - 10, 4, kcz + 12, kcx + 10, 7, kcz + 21, fieldstone, 'stone');
  for (let y = 6; y <= 21; y += 1) {
    for (let x = kcx - 6; x <= kcx + 6; x += 1) {
      const ax = Math.abs(x - kcx);
      const inside = y <= 14 ? ax <= 6 : (ax * ax) / 36 + ((y - 14) * (y - 14)) / 49 <= 1.0;
      if (inside) g.clearBox(x, y, kcz + 12, x, y, kcz + 22);
    }
  }
  // Glowing ember bed & flickering dry kiln core deep inside arched mouth (`emissive_rune`)
  fillBox(g, kcx - 6, 5, kcz + 10, kcx + 6, 11, kcz + 15, emberGlow, 'emissive_rune');
  fillBox(g, kcx - 4, 12, kcz + 10, kcx + 4, 18, kcz + 13, emberGlow, 'emissive_rune');
  // Charred firewood logs resting right on ember floor
  fillBox(g, kcx - 5, 7, kcz + 14, kcx + 2, 9, kcz + 15, oakTimber, 'timber');
  fillBox(g, kcx - 1, 7, kcz + 16, kcx + 4, 8, kcz + 17, oakTimber, 'timber');

  // Dry stone clay-slip rinse basin nestled between porch and kiln (`dryShell: true, initialMass: 0`!)
  drawDryRectBasin(g, 83, 2, 74, 96, 86, 10, fieldstone, 'stone', ashlarQuoin, 'ashlar', ironFn);
  // Kiln firing firewood cordwood pile oriented so bright golden endgrain faces +Z!
  drawWoodpile(g, 102, 2, 75, 122, 89, 4, oakTimber, endgrainFn, fieldstone);
  // Statement glazed amphorae resting beside kiln courtyard
  drawAmphora(g, 118, 2, 62, 11, 3.2, glazeOchre, 'glaze', brassFn, 'brass', true);
  drawAmphora(g, 124, 2, 54, 8, 2.5, glazeCeladon, 'glaze', kilnRawClay, 'tile', false);
  drawAmphora(g, 79, 2, 92, 9, 2.6, glazeOchre, 'glaze', brassFn, 'brass', false);

  // Creeping ivy vines climbing warmly up cottage-to-kiln flank
  for (const [vx, vy, vz, r] of [
    [81, 10, 62, 3.2], [83, 18, 60, 3.6], [85, 28, 59, 3.4], [87, 36, 58, 3.0],
    [13, 10, 74, 3.2], [12, 19, 73, 3.2], [13, 29, 73, 2.8],
  ]) {
    fillEllipsoid(g, vx, vy, vz, r, r * 0.9, r * 0.85, vineLeaf, 'foliage');
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_studio_floor`,
      minX: -2.45,
      maxX: 0.25,
      minZ: -1.65,
      maxZ: 0.55,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_front_porch`,
      minX: -2.65,
      maxX: 0.45,
      minZ: 0.85,
      maxZ: 2.0,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_kiln_apron`,
      minX: 0.65,
      maxX: 2.75,
      minZ: -1.6,
      maxZ: 1.9,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_garden_path`,
      minX: -1.55,
      maxX: -0.4,
      minZ: 2.0,
      maxZ: 2.6,
      topY: 0.1,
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
  return finishArtisanHandle(entryId, g, ctx, {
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
  name: '晨星陶工窑屋',
  nameEn: "Meadow Potter's Kiln Cottage",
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
