/**
 * @file src/content/packs/buildings_rural/roadside_waystations_and_shelters/wst_alpine_frostpass_stone_bothy.js
 * Alpine Frostpass Stone Bothy (`alpine_frost_ridge`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (6.00m W x 5.40m H x 5.20m D -> 120 x 108 x 104 occupied vox):
 * - Thick-walled battered drystone alpine mountain hiker refuge with alternating granite quoins
 * - Deeply recessed arched storm-doorway (`1.35m` clear width >= `1.25m`) with heavy ajar plank door
 * - Steep dark-slate pitched roof blanketed in sculpted wind-drifted snow & grounded eave icicles
 * - Sheltered stacked split birch firewood alcove (`endgrain` log ends + `timber` bark) beneath wide eaves
 * - Glowing warm amber hearth-windows (`emissive_rune` + frosted `glass` + dark larch mullions)
 * - Interior raised stone hearth ember bed, hiker bunk bench, dry stone snow-melt basin (`dryShell: true`)
 * - Stout corner stone chimney crowned by an iron & brass wind-vane beacon & glowing trail cairn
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
  drawBench,
  drawDryTrough,
  drawHangingLantern,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishWaystationHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './waystation_helpers.js';

export const entryId = 'wst_alpine_frostpass_stone_bothy';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_frost_ridge';
export const CANONICAL_SUB_BIOME_ID = 'alpine_frost_ridge';
export const ATLAS_BELT_ID = 'snow_divide';
export const POLITY_ID = 'marches_ironthorn';
export const DOOR_CLEAR_WIDTH_M = 1.35; // 27 vox unobstructed arched storm doorway!

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'snow',
  'ice',
  'timber',
  'endgrain',
  'tile',
  'iron',
  'brass',
  'glass',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'basin_bothy_snowmelt_cistern',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: -1.1, y: 0.45, z: -0.95 }),
    rimY: 0.65,
    capacityLiters: 95,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function drawWoodpile(g, x0, baseY, z0, x1, z1, rows, birchBarkFn, endgrainFn) {
  // Low stone sleepers keep split firewood dry off snowbank
  fillBox(g, x0, baseY, z0 + 1, x1, baseY + 2, z0 + 3, 0x62676f, 'stone');
  fillBox(g, x0, baseY, z1 - 3, x1, baseY + 2, z1 - 1, 0x62676f, 'stone');
  for (let r = 0; r < rows; r += 1) {
    const ly = baseY + 3 + r * 4;
    const stagger = (r & 1) * 2;
    for (let z = z0 + stagger; z <= z1 - 3; z += 5) {
      // Split birch log barrel lying along X
      fillBox(g, x0 + 1, ly, z, x1 - 1, ly + 3, z + 3, birchBarkFn, 'timber');
      // Bright split heartwood endgrain faces pointing cleanly outward!
      fillBox(g, x0, ly, z + 1, x0, ly + 2, z + 2, endgrainFn, 'endgrain');
      fillBox(g, x1, ly, z + 1, x1, ly + 2, z + 2, endgrainFn, 'endgrain');
    }
  }
}

function drawIcicleCluster(g, x, topY, z, len, iceFn) {
  // 2-vox thick grounded icicle root firmly joined into roof eave underside
  fillBox(g, x, topY - 1, z, x + 1, topY, z + 1, iceFn, 'ice');
  if (len >= 4) {
    fillBox(g, x, topY - 3, z, x + 1, topY - 2, z + 1, iceFn, 'ice');
  }
  if (len >= 6) {
    fillBox(g, x, topY - 5, z, x, topY - 4, z + 1, iceFn, 'ice');
  }
}

function buildGrid() {
  // Occupied target bounds: X = 4..123 (120 = 6.00m), Y = 0..107 (108 = 5.40m), Z = 4..107 (104 = 5.20m)
  const g = new VoxelCraftGrid(128, 116, 112, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 123;
  const zMin = 4;
  const zMax = 107;
  const cx = 64;
  const cz = 56;

  // Cause-driven alpine granite, slate, wind-packed snow, birch & amber hearth painters
  const drystoneXY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0x6f757d,
    plane: 'xy',
    courseH: 5,
    blockW: 8,
    mortarHex: 0x3b3f47,
    variation: 0.14,
    seed: 2203,
  }), y <= 10 ? 0.88 : 1.0);
  const drystoneZY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0x686e77,
    plane: 'zy',
    courseH: 5,
    blockW: 8,
    mortarHex: 0x383c44,
    variation: 0.14,
    seed: 2207,
  }), y <= 10 ? 0.88 : 1.0);
  const quoinAshlar = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x9aa2ab,
    plane: 'xy',
    courseH: 6,
    blockW: 8,
    mortarHex: 0x525861,
    variation: 0.09,
    seed: 2213,
  });
  const floorFlag = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x7a8088,
    plane: 'xz',
    blockW: 7,
    blockD: 7,
    mortarHex: 0x454a52,
    variation: 0.09,
    seed: 2221,
  });
  const slateRoof = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x3c434d,
    plane: 'xz',
    blockW: 6,
    blockD: 5,
    mortarHex: 0x22262d,
    variation: 0.11,
    seed: 2237,
  });
  const snowFn = (x, y, z) => {
    const h = hash3(x >> 2, y >> 2, z >> 2, 2243);
    return h > 0.65 ? 0xeaf1f7 : h > 0.25 ? 0xd8e4ef : 0xc2d2e3;
  };
  const iceFn = (x, y, z) => lerpColorHex(0x8ecae6, 0xd8f3ff, hash3(x >> 1, y >> 1, z >> 1, 2251));
  const larchTimber = paint('timber', 0x4f3524, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 });
  const larchDoor = paint('timber', 0x623d23, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.07 });
  const birchBark = (x, y, z) => {
    const band = Math.abs(Math.sin(x * 0.48 + z * 0.22 + y * 0.15));
    return band < 0.22 ? 0x3b352f : lerpColorHex(0xd6cfc2, 0xbcb3a4, hash3(x >> 1, y >> 1, z >> 1, 2267));
  };
  const endgrainFn = paint('endgrain', 0xcfa46e, { variance: 0.09 });
  const ironFn = paint('metal', 0x272b30, { variance: 0.05 });
  const brassFn = (x, y, z) => lerpColorHex(0xb88628, 0xf2cf6c, Math.sin(x * 0.3 + y * 0.3 + z * 0.3) * 0.5 + 0.5);
  const frostGlass = (x, y, z) => lerpColorHex(0xcbe6f2, 0xffe09c, 0.35 + hash2(x, y + z, 2273) * 0.25);
  const alpinePine = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 2281);
    return h > 0.72 ? 0xcfdce6 : h > 0.4 ? 0x3d5c3b : 0x263e27;
  };
  const hearthGlow = (x, y, z) => {
    const p = Math.sin(x * 0.36 + y * 0.42 + z * 0.32) * 0.5 + 0.5;
    return p > 0.65 ? 0xfff0b8 : p > 0.3 ? 0xffae3d : 0xd9611a;
  };

  // ---------------------------------------------------------------------------
  // 1. Snow-Banked Stone Base Apron & Trail Stepping Flags (y = 0..5)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, snowFn, 'snow');
  fillBox(g, 14, 0, 14, 113, 2, 96, floorFlag, 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, floorFlag, 'stone');

  // Elongated natural wind-sculpted snowbanks drifting cleanly against plinth walls (inside z >= 4!)
  for (const [sx, sz, rx, ry, rz] of [
    [18, 16, 11, 4.2, 6.5], [108, 16, 12, 4.6, 6.5], [58, 13, 28, 4.5, 5.5],
    [32, 16, 12, 3.8, 5.5], [88, 15, 14, 4.2, 5.5],
    [15, 92, 9, 3.5, 8], [111, 90, 9, 3.8, 8.5],
  ]) {
    fillEllipsoid(g, sx, 1, sz, rx, ry, rz, snowFn, 'snow');
  }
  // Shoveled stone flagstone trail leading straight to arched storm doorway (+Z)
  fillBox(g, 38, 1, 78, 70, 2, 107, floorFlag, 'ashlar');
  // Small drystone hiker trail-cairn topped with amber trail marker lantern beside approach
  fillBox(g, 20, 1, 90, 31, 6, 101, drystoneXY, 'stone');
  fillBox(g, 22, 7, 92, 29, 13, 99, quoinAshlar, 'ashlar');
  fillBox(g, 23, 14, 93, 28, 18, 98, drystoneXY, 'stone');
  fillBox(g, 24, 19, 94, 27, 23, 97, ironFn, 'iron');
  fillBox(g, 25, 19, 95, 26, 22, 96, hearthGlow, 'emissive_rune');
  fillBox(g, 24, 24, 94, 27, 25, 97, brassFn, 'brass');
  // Frosty alpine dwarf pine tuft nestled beside cairn
  fillEllipsoid(g, 14, 6, 80, 6, 6, 6, alpinePine, 'foliage');

  // ---------------------------------------------------------------------------
  // 2. Thick-Walled Battered Drystone Bothy Body & Corner Quoins (y = 2..48)
  // ---------------------------------------------------------------------------
  const wx0 = 26;
  const wx1 = 98;
  const wz0 = 22;
  const wz1 = 80;
  // Exterior battered stone plinth skirt (flares outward 2 vox near ground!)
  fillBox(g, wx0 - 2, 2, wz0 - 2, wx1 + 2, 11, wz1 + 2, drystoneXY, 'stone');
  // Main 7-vox thick insulated mountain stone shell
  fillBox(g, wx0, 2, wz0, wx1, 48, wz1, (x, y, z) => (
    x <= wx0 + 2 || x >= wx1 - 2 ? drystoneZY(x, y, z) : drystoneXY(x, y, z)
  ), 'stone');
  // Hollow cozy interior chamber (clear height y = 5..46)
  g.clearBox(wx0 + 7, 5, wz0 + 7, wx1 - 7, 46, wz1 - 7);
  // Dressed hearthstone interior floor
  fillBox(g, wx0 + 6, 2, wz0 + 6, wx1 - 6, 4, wz1 - 6, floorFlag, 'ashlar');

  // Alternating granite corner quoins on all four walls
  for (let y = 4; y <= 46; y += 6) {
    const longX = (Math.floor(y / 6) & 1) === 0 ? 7 : 4;
    const longZ = (Math.floor(y / 6) & 1) === 0 ? 4 : 7;
    for (const [qx, sx] of [[wx0 - 1, 1], [wx1 + 1, -1]]) {
      for (const [qz, sz] of [[wz0 - 1, 1], [wz1 + 1, -1]]) {
        fillBox(g, qx, y, qz, qx + sx * longX, y + 4, qz + sz * longZ, quoinAshlar, 'ashlar');
      }
    }
  }

  // Deeply recessed front (+Z) stone storm-porch windbreak flanks & granite threshold
  fillBox(g, 37, 2, wz1, 43, 44, wz1 + 10, drystoneZY, 'stone');
  fillBox(g, 71, 2, wz1, 77, 44, wz1 + 10, drystoneZY, 'stone');
  fillBox(g, 37, 36, wz1, 77, 46, wz1 + 10, drystoneXY, 'stone');
  fillBox(g, 39, 2, wz1 + 1, 75, 4, wz1 + 11, floorFlag, 'ashlar');

  // Carve arched storm doorway (`x = 44..70` -> EXACT 27 vox = 1.35m >= 1.25m clear!)
  // Height y = 5..43 (`39 vox = 1.95m` arch crown!)
  const doorCX = 57;
  for (let y = 5; y <= 43; y += 1) {
    for (let x = 44; x <= 70; x += 1) {
      const ax = Math.abs(x - doorCX);
      const inside = y <= 31 ? ax <= 13 : (ax * ax) / (13 * 13) + ((y - 31) * (y - 31)) / (12 * 12) <= 1.0;
      if (inside) g.clearBox(x, y, wz1 - 8, x, y, wz1 + 12);
    }
  }
  // Carved projecting dressed granite arch voussoir surround hugging outer storm-porch arch!
  for (let deg = 0; deg <= 180; deg += 9) {
    const rad = (deg * Math.PI) / 180;
    const vx = Math.round(doorCX + Math.cos(rad) * 14.2);
    const vy = Math.round(31 + Math.sin(rad) * 13.0);
    fillBox(g, vx - 1, vy - 1, wz1 + 9, vx + 1, vy + 1, wz1 + 11, quoinAshlar, 'ashlar');
  }
  // Heavy iron-strapped timber storm door swung open inward inside left jamb (leaves full 1.35m clear!)
  fillBox(g, 38, 5, wz1 - 16, 40, 35, wz1 - 5, larchDoor, 'timber');
  for (const hy of [11, 22, 31]) {
    fillBox(g, 39, hy, wz1 - 15, 41, hy + 1, wz1 - 5, ironFn, 'iron');
  }
  fillBox(g, 41, 18, wz1 - 13, 41, 20, wz1 - 12, brassFn, 'brass');

  // Glowing Amber Hearth-Windows (+Z right bay & +X east gable wall)
  // Front-right hearth-window (x = 80..92, y = 18..34)
  fillBox(g, 79, 16, wz1 - 6, 93, 18, wz1 + 2, quoinAshlar, 'ashlar'); // deep stone sill grounded to -6
  fillBox(g, 79, 34, wz1 - 2, 93, 36, wz1 + 2, quoinAshlar, 'ashlar'); // lintel
  g.clearBox(81, 19, wz1 - 5, 91, 33, wz1 + 1);
  // Grounded amber emissive hearth glow backing seated strictly on sill y = 19..33
  fillBox(g, 81, 19, wz1 - 5, 91, 33, wz1 - 4, hearthGlow, 'emissive_rune');
  fillBox(g, 81, 19, wz1 - 2, 91, 33, wz1 - 2, frostGlass, 'glass');
  // Dark larch cross-mullions + pinned storm shutters
  fillBox(g, 85, 19, wz1 - 1, 87, 33, wz1 + 1, larchTimber, 'timber');
  fillBox(g, 81, 25, wz1 - 1, 91, 27, wz1 + 1, larchTimber, 'timber');
  fillBox(g, 76, 19, wz1 + 1, 79, 33, wz1 + 2, larchDoor, 'timber');
  fillBox(g, 93, 19, wz1 + 1, 96, 33, wz1 + 2, larchDoor, 'timber');

  // East (+X) side hearth-window (z = 42..56, y = 18..34)
  fillBox(g, wx1 - 6, 16, 41, wx1 + 2, 18, 57, quoinAshlar, 'ashlar');
  fillBox(g, wx1 - 2, 34, 41, wx1 + 2, 36, 57, quoinAshlar, 'ashlar');
  g.clearBox(wx1 - 5, 19, 43, wx1 + 1, 33, 55);
  fillBox(g, wx1 - 5, 19, 43, wx1 - 4, 33, 55, hearthGlow, 'emissive_rune');
  fillBox(g, wx1 - 2, 19, 43, wx1 - 2, 33, 55, frostGlass, 'glass');
  fillBox(g, wx1 - 1, 19, 48, wx1 + 1, 33, 50, larchTimber, 'timber');
  fillBox(g, wx1 - 1, 25, 43, wx1 + 1, 27, 55, larchTimber, 'timber');

  // ---------------------------------------------------------------------------
  // 3. Cozy Interior Refuge Furnishings (Hearth Embers, Bunk Bench & Dry Basin)
  // ---------------------------------------------------------------------------
  // Raised corner stone fireplace hearth along north-east interior wall (`x = 74..91, z = 28..42`)
  fillBox(g, 74, 5, 29, 91, 9, 41, drystoneXY, 'stone');
  fillBox(g, 76, 10, 31, 89, 13, 39, hearthGlow, 'emissive_rune');
  fillBox(g, 75, 10, 30, 81, 12, 32, larchTimber, 'timber'); // charred log on embers
  // Interior sturdy hiker bunk bench along west wall (clear of door!)
  drawBench(g, 35, 5, 34, 44, 62, larchDoor, ironFn, null, 'w');
  // Dry stone snow-melt basin nestled beside hearth (`dryShell: true, initialMass: 0`!)
  drawDryTrough(g, 35, 5, 28, 49, 40, 8, quoinAshlar, 'ashlar', ironFn);

  // ---------------------------------------------------------------------------
  // 4. Sheltered Split Birch Firewood Alcove Under Wide West Eaves (-X side)
  // ---------------------------------------------------------------------------
  // Corner timber shed posts holding overhanging west eave cleanly grounded at y = 2
  fillBox(g, 11, 2, 24, 15, 39, 28, larchTimber, 'timber');
  fillBox(g, 11, 2, 74, 15, 39, 78, larchTimber, 'timber');
  drawBeam6(g, 12, 38, 24, 12, 38, 78, larchTimber, 'timber', 2, 2, 0);
  // Diagonal shed knee braces back into stone wall
  drawBeam6(g, 14, 34, 26, wx0, 44, 26, larchTimber, 'timber', 1, 1, 1);
  drawBeam6(g, 14, 34, 76, wx0, 44, 76, larchTimber, 'timber', 1, 1, 1);
  // Neat stacked split birch firewood rows showing pale endgrain cut faces!
  drawWoodpile(g, 14, 2, 30, 26, 72, 6, birchBark, endgrainFn);

  // ---------------------------------------------------------------------------
  // 5. Steep Dark-Slate Pitched Roof, Snow Blanket & Grounded Eave Icicles
  // ---------------------------------------------------------------------------
  // Solid triangular stone gable end walls supporting pitched roof (`x = wx0..wx1` sloping along Z)
  const ridgeZ = 51;
  const roofBaseY = 44;
  const roofPeakY = 78;
  for (let y = roofBaseY; y <= roofPeakY; y += 1) {
    const t = (y - roofBaseY) / (roofPeakY - roofBaseY);
    const halfSpan = Math.max(0, Math.round(35 * (1 - t)));
    if (halfSpan >= 2) {
      fillBox(g, wx0, y, ridgeZ - halfSpan, wx0 + 4, y, ridgeZ + halfSpan, drystoneZY, 'stone');
      fillBox(g, wx1 - 4, y, ridgeZ - halfSpan, wx1, y, ridgeZ + halfSpan, drystoneZY, 'stone');
    }
  }
  // Exposed dark larch roof rafters overhanging front/rear eaves
  for (let rx = 14; rx <= 106; rx += 13) {
    drawBeam6(g, rx, roofBaseY - 2, 11, rx, roofPeakY - 1, ridgeZ - 1, larchTimber, 'timber', 1, 1, 1);
    drawBeam6(g, rx, roofBaseY - 2, 91, rx, roofPeakY - 1, ridgeZ + 1, larchTimber, 'timber', 1, 1, 1);
  }
  // Main steep slate roof slopes extending cleanly over West woodpile (`x = 8..108`)
  for (let dz = 0; dz <= 42; dz += 1) {
    const t = dz / 42;
    const ry = Math.round(roofPeakY - t * 38);
    // Watertight 3-vox thick slate course shell
    fillBox(g, 8, ry - 1, ridgeZ - dz, 108, ry + 1, ridgeZ - dz, slateRoof, 'tile');
    fillBox(g, 8, ry - 1, ridgeZ + dz, 108, ry + 1, ridgeZ + dz, slateRoof, 'tile');
    // Thick wind-drifted sculpted snow blanket capping dark slate (with slate courses peeking near eaves!)
    for (let x = 8; x <= 108; x += 2) {
      const driftWave = Math.sin(x * 0.14 + dz * 0.22) + Math.cos(x * 0.08 - dz * 0.15) * 0.7;
      const eaveMelt = dz >= 36 ? -1.4 : 0;
      const thick = Math.max(0, Math.round(3.1 + driftWave * 1.4 + eaveMelt - (dz < 2 ? 0.5 : 0)));
      if (thick >= 1) {
        fillBox(g, x, ry + 2, ridgeZ - dz, Math.min(108, x + 1), ry + 1 + thick, ridgeZ - dz, snowFn, 'snow');
        fillBox(g, x, ry + 2, ridgeZ + dz, Math.min(108, x + 1), ry + 1 + thick, ridgeZ + dz, snowFn, 'snow');
      }
    }
  }
  // Carved timber ridge beam & snow-cap crest
  fillBox(g, 7, roofPeakY, ridgeZ - 2, 109, roofPeakY + 3, ridgeZ + 2, larchTimber, 'timber');
  fillBox(g, 8, roofPeakY + 4, ridgeZ - 2, 108, roofPeakY + 6, ridgeZ + 2, snowFn, 'snow');

  // Storm-porch gabled mini-roof covering arched entrance (`x = 34..80, z = 80..95`)
  for (let dz = 0; dz <= 16; dz += 1) {
    const ry = Math.round(48 - dz * 0.45);
    fillBox(g, 35, ry, 79 + dz, 79, ry + 2, 79 + dz, slateRoof, 'tile');
    fillBox(g, 35, ry + 3, 79 + dz, 79, ry + 5, 79 + dz, snowFn, 'snow');
  }
  // Grounded pale-blue icicle clusters hanging cleanly along front storm-porch & main eaves!
  for (const ix of [18, 28, 38, 48, 66, 78, 90, 102]) {
    drawIcicleCluster(g, ix, 40, 91, 4 + (hash2(ix, 91, 2293) > 0.45 ? 2 : 0), iceFn);
    drawIcicleCluster(g, ix, 40, 10, 4 + (hash2(ix, 10, 2297) > 0.5 ? 2 : 0), iceFn);
  }

  // ---------------------------------------------------------------------------
  // 6. Stout Corner Stone Chimney & Iron/Brass Wind-Vane Beacon (y = 20..107)
  // ---------------------------------------------------------------------------
  const chX0 = 78;
  const chX1 = 96;
  const chZ0 = 26;
  const chZ1 = 44;
  fillBox(g, chX0, 20, chZ0, chX1, 90, chZ1, drystoneXY, 'stone');
  // Alternating granite chimney quoins & snow shelf on shoulder
  for (let y = 44; y <= 88; y += 6) {
    fillBox(g, chX0 - 1, y, chZ0 - 1, chX1 + 1, y + 2, chZ1 + 1, quoinAshlar, 'ashlar');
  }
  // Corbeled chimney crown & iron spark hood
  fillBox(g, chX0 - 2, 88, chZ0 - 2, chX1 + 2, 91, chZ1 + 2, quoinAshlar, 'ashlar');
  fillBox(g, chX0 - 1, 92, chZ0 - 1, chX1 + 1, 93, chZ1 + 1, snowFn, 'snow');
  for (const [ox, oz] of [[chX0 + 2, chZ0 + 2], [chX1 - 3, chZ0 + 2], [chX0 + 2, chZ1 - 3], [chX1 - 3, chZ1 - 3]]) {
    fillBox(g, ox, 92, oz, ox + 1, 97, oz + 1, ironFn, 'iron');
  }
  // Glowing hearth beacon core visible from alpine pass travelers!
  fillBox(g, 85, 92, 33, 89, 96, 37, hearthGlow, 'emissive_rune');
  fillBox(g, chX0 + 1, 97, chZ0 + 1, chX1 - 1, 98, chZ1 - 1, ironFn, 'iron');

  // Heroic Iron & Brass Wind-Vane Beacon Spire rising to exact y = 106..107 (5.40m!)
  const vx = 87;
  const vz = 35;
  drawBeam6(g, vx, 98, vz, vx, 106, vz, ironFn, 'iron', 1, 0, 1);
  // Cardinal brass compass rose crossbars
  drawBeam6(g, vx - 7, 102, vz, vx + 7, 102, vz, brassFn, 'brass', 0, 1, 1);
  drawBeam6(g, vx, 102, vz - 7, vx, 102, vz + 7, brassFn, 'brass', 1, 1, 0);
  // Directional vane arrow silhouette & glowing finial orb at top (`y = 106..107`)
  fillBox(g, vx + 5, 101, vz, vx + 9, 104, vz + 1, ironFn, 'iron');
  fillBox(g, vx - 9, 102, vz, vx - 5, 103, vz + 1, brassFn, 'brass');
  fillBox(g, vx - 1, 105, vz - 1, vx + 2, 107, vz + 2, brassFn, 'brass');

  // Hanging storm-porch lantern right inside arch crown (above clear height!)
  drawHangingLantern(g, doorCX - 1, 43, wz1 + 6, 3, ironFn, 'iron', brassFn, hearthGlow);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_interior_hearth`,
      minX: -1.55,
      maxX: 1.35,
      minZ: -1.35,
      maxZ: 0.85,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_storm_porch`,
      minX: -1.25,
      maxX: 0.65,
      minZ: 1.15,
      maxZ: 2.55,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_firewood_alcove`,
      minX: -2.6,
      maxX: -1.85,
      minZ: -1.45,
      maxZ: 1.15,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishWaystationHandle(entryId, g, ctx, {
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
  name: '霜脊山口石砌避风屋',
  nameEn: 'Alpine Frostpass Stone Bothy',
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
