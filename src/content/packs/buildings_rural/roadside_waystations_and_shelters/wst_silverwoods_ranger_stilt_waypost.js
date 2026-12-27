/**
 * @file src/content/packs/buildings_rural/roadside_waystations_and_shelters/wst_silverwoods_ranger_stilt_waypost.js
 * Silverwoods Ranger Stilt Waypost (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 6.00m H x 5.60m D -> 128 x 120 x 112 occupied vox):
 * - Elevated mossy-oak stilt platform braced with diagonal timber X-struts over woodland loam & boulders
 * - Wide sturdy timber stair-deck (`1.50m+` clear!) with notched stringers & mortised handrails
 * - Open-front woodland ranger shelter bay (`>= 1.50m` clear!) with rustic plank wind-parapets
 * - Carved wooden bow-rack holding curved recurve bows + framed cartographic map board & bench roll
 * - Sweeping leaf-shingled flared gable roof (`foliage` + sage `tile`) crowned by antler-wood prow finial
 * - Luminous hanging emerald trail-beacon (`emissive_rune`), rune milepost & dry rain barrel (`initialMass: 0`)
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
  drawDryBarrel,
  drawHangingLantern,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishWaystationHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './waystation_helpers.js';

export const entryId = 'wst_silverwoods_ranger_stilt_waypost';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const CANONICAL_SUB_BIOME_ID = 'ancient_dense_pinewood';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const DOOR_CLEAR_WIDTH_M = 1.55; // 31 vox unobstructed stair & shelter entry!

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'soil',
  'timber',
  'endgrain',
  'foliage',
  'tile',
  'plaster',
  'fabric',
  'iron',
  'brass',
  'ashlar',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'barrel_silverwoods_rain_catch',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: -1.65, y: 0.4, z: -0.9 }),
    rimY: 0.7,
    capacityLiters: 145,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function drawRecurveBow(g, xWall, baseY, zCenter, limbFn, gripFn) {
  // Mounted vertically flush against interior west timber wall
  fillBox(g, xWall, baseY + 6, zCenter - 1, xWall + 1, baseY + 10, zCenter + 1, gripFn, 'fabric');
  // Upper & lower curved recurve limbs
  drawBeam6(g, xWall, baseY + 10, zCenter, xWall, baseY + 16, zCenter + 2, limbFn, 'timber', 1, 0, 1);
  drawBeam6(g, xWall, baseY + 16, zCenter + 2, xWall, baseY + 19, zCenter, limbFn, 'timber', 1, 0, 1);
  drawBeam6(g, xWall, baseY + 6, zCenter, xWall, baseY + 1, zCenter + 2, limbFn, 'timber', 1, 0, 1);
  drawBeam6(g, xWall, baseY + 1, zCenter + 2, xWall, baseY - 1, zCenter, limbFn, 'timber', 1, 0, 1);
}

function drawFernCluster(g, fx, baseY, fz, radius, fernFn) {
  for (let i = 0; i < 6; i += 1) {
    const ang = (i * Math.PI * 2) / 6 + 0.25;
    const tx = Math.round(fx + Math.cos(ang) * radius);
    const tz = Math.round(fz + Math.sin(ang) * radius);
    drawBeam6(g, fx, baseY, fz, tx, baseY + 4, tz, fernFn, 'foliage', 1, 1, 1);
  }
  fillEllipsoid(g, fx, baseY + 2, fz, 2.5, 2.5, 2.5, fernFn, 'foliage');
}

function buildGrid() {
  // Occupied target bounds: X = 4..131 (128 = 6.40m), Y = 0..119 (120 = 6.00m), Z = 4..115 (112 = 5.60m)
  const g = new VoxelCraftGrid(136, 128, 120, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 115;
  const cx = 68;
  const cz = 54;

  // Cause-driven mossy oak, woodland loam, emerald leaf-shingles & parchment map painters
  const forestLoam = (x, y, z) => lerpColorHex(0x473524, 0x322419, hash2(x >> 1, z >> 1, 2411));
  const mossyBoulder = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 2417);
    const base = dressedBlockColor(x, y, z, {
      baseHex: 0x6c706b,
      plane: 'xy',
      courseH: 5,
      blockW: 7,
      mortarHex: 0x3f433e,
      variation: 0.12,
      seed: 2423,
    });
    return h > 0.72 && y >= 2 ? lerpColorHex(base, 0x456b34, 0.55) : base;
  };
  const runeAshlar = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x9aa298,
    plane: 'xy',
    courseH: 5,
    blockW: 7,
    mortarHex: 0x5c635a,
    variation: 0.08,
    seed: 2437,
  });
  const mossyOak = (x, y, z) => {
    const raw = paint('timber', 0x5e4229, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 })(x, y, z);
    if (y < 22 && hash3(x >> 1, y >> 1, z >> 1, 2441) > 0.62) {
      return lerpColorHex(raw, 0x446e31, 0.52);
    }
    return raw;
  };
  const deckPlank = paint('timber', 0x7e5a37, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.07 });
  const darkCedar = paint('timber', 0x442e1b, { plane: 'zy', plankW: 3, plankLen: 12, variance: 0.07 });
  const endgrainFn = paint('endgrain', 0xb38859, { variance: 0.09 });
  const leafRoofFoliage = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 2447);
    const wave = Math.sin(x * 0.25 + z * 0.18 + y * 0.3);
    if (h > 0.78 || wave > 0.7) return 0x4e8a38;
    if (h > 0.42) return 0x35682a;
    return 0x224a1e;
  };
  const sageShingle = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x3c5f43,
    plane: 'xz',
    blockW: 5,
    blockD: 5,
    mortarHex: 0x233827,
    variation: 0.11,
    seed: 2459,
  });
  const parchmentMap = (x, y, z) => {
    // Crisp miniature cartographic map inside the ranger shelter bay!
    const u = x - 52;
    const v = y - 38;
    if (Math.abs(v - Math.round(10 + Math.sin(u * 0.22) * 5)) <= 1) return 0x428799; // winding river
    if (Math.abs(u - 24) <= 2 && Math.abs(v - 14) <= 2) return 0xa8382c; // crimson trail X
    if ((u + v) % 9 === 0) return 0xcab48c; // contour lines
    return lerpColorHex(0xe8d9b8, 0xd9c69e, hash2(x, y, 2467));
  };
  const rangerFabric = (x, y, z) => ((x + y) % 5 === 0 ? 0xcfa345 : 0x2c633b);
  const ironFn = paint('metal', 0x292d31, { variance: 0.05 });
  const brassFn = (x, y, z) => lerpColorHex(0xbd8d2c, 0xf2d16b, Math.sin(x * 0.3 + y * 0.3 + z * 0.3) * 0.5 + 0.5);
  const emeraldGlow = (x, y, z) => {
    const p = Math.sin(x * 0.36 + y * 0.38 + z * 0.34) * 0.5 + 0.5;
    return p > 0.62 ? 0xd9ffe8 : p > 0.28 ? 0x3ef091 : 0x169c56;
  };

  // ---------------------------------------------------------------------------
  // 1. Woodland Loam Ground, Mossy Footing Boulders & Trail Milepost (y = 0..4)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin, 0, zMin, xMax, 0, zMax, forestLoam, 'soil');
  // Subtle irregular mossy floor hummocks rather than concentric rings
  for (const [hx, hz, rx, rz] of [[50, 48, 22, 16], [84, 52, 24, 18], [66, 36, 20, 14], [66, 74, 24, 16]]) {
    fillEllipsoid(g, hx, 0, hz, rx, 1.8, rz, forestLoam, 'soil');
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, 60, mossyBoulder, 'stone');
  // Natural fern mounds, woodland boulders & mossy fallen timber log
  for (const [fx, fz, r] of [[18, 22, 7], [116, 20, 7], [20, 88, 6], [114, 92, 6], [12, 56, 6], [24, 48, 5], [112, 46, 5]]) {
    drawFernCluster(g, fx, 1, fz, r, leafRoofFoliage);
  }
  fillBox(g, 18, 1, 30, 23, 4, 46, mossyOak, 'timber');
  fillBox(g, 19, 1, 29, 22, 4, 29, endgrainFn, 'endgrain');
  fillBox(g, 19, 1, 47, 22, 4, 47, endgrainFn, 'endgrain');
  fillEllipsoid(g, 16, 2, 74, 6, 3.5, 5, mossyBoulder, 'stone');
  fillEllipsoid(g, 118, 2, 72, 6, 3.5, 5, mossyBoulder, 'stone');

  // Stone approach landing pad at foot of front timber stairs (+Z)
  fillBox(g, 48, 0, 101, 88, 2, 114, mossyBoulder, 'stone');
  fillBox(g, 50, 1, 103, 86, 2, 112, runeAshlar, 'ashlar');

  // Carved Emerald-Bough rune stone milepost standing right beside front-left stair foot
  fillBox(g, 33, 0, 100, 43, 4, 110, mossyBoulder, 'stone');
  fillBox(g, 35, 4, 102, 41, 22, 108, runeAshlar, 'ashlar');
  fillBox(g, 36, 22, 103, 40, 26, 107, runeAshlar, 'ashlar');
  fillBox(g, 37, 13, 108, 39, 19, 108, emeraldGlow, 'emissive_rune');
  fillBox(g, 37, 26, 104, 39, 28, 106, leafRoofFoliage, 'foliage');

  // ---------------------------------------------------------------------------
  // 2. Six Stout Mossy-Oak Stilt Pilings & Diagonal X-Bracing (y = 0..27)
  // ---------------------------------------------------------------------------
  const stiltXs = [36, 96];
  const stiltZs = [24, 52, 76];
  for (const sx of stiltXs) {
    for (const sz of stiltZs) {
      // Broad mossy boulder footing anchoring stilt solidly into forest floor
      fillBox(g, sx - 2, 0, sz - 2, sx + 7, 5, sz + 7, mossyBoulder, 'stone');
      // Stout 6x6 mossy-oak piling rising up through deck joists to shelter floor
      fillBox(g, sx, 4, sz, sx + 5, 27, sz + 5, mossyOak, 'timber');
      // Forged iron structural collars binding each stilt
      fillBox(g, sx - 1, 10, sz - 1, sx + 6, 11, sz + 6, ironFn, 'iron');
      fillBox(g, sx - 1, 22, sz - 1, sx + 6, 23, sz + 6, ironFn, 'iron');
    }
  }
  // Sturdy 2-vox thick diagonal timber X-bracing between pilings (survives LOD1 cleanly!)
  drawBeam6(g, 38, 6, 26, 98, 22, 26, darkCedar, 'timber', 1, 1, 1);
  drawBeam6(g, 98, 6, 26, 38, 22, 26, darkCedar, 'timber', 1, 1, 1);
  for (const sx of [38, 98]) {
    drawBeam6(g, sx, 6, 26, sx, 22, 54, darkCedar, 'timber', 1, 1, 1);
    drawBeam6(g, sx, 22, 26, sx, 6, 54, darkCedar, 'timber', 1, 1, 1);
    drawBeam6(g, sx, 6, 54, sx, 22, 78, darkCedar, 'timber', 1, 1, 1);
    drawBeam6(g, sx, 22, 54, sx, 6, 78, darkCedar, 'timber', 1, 1, 1);
  }

  // Dry covered rain-catch oak barrel tucked under elevated deck (`dryShell: true, initialMass: 0`!)
  drawDryBarrel(g, 36, 1, 38, 13, 5.2, mossyOak, ironFn);
  // Small dry under-deck stacked spare trail-marker poles on stone sleepers
  fillBox(g, 74, 1, 36, 92, 4, 46, mossyBoulder, 'stone');
  for (let lz = 38; lz <= 44; lz += 3) {
    fillBox(g, 72, 4, lz, 94, 6, lz + 2, darkCedar, 'timber');
    fillBox(g, 71, 4, lz, 71, 6, lz + 2, endgrainFn, 'endgrain');
    fillBox(g, 95, 4, lz, 95, 6, lz + 2, endgrainFn, 'endgrain');
  }

  // ---------------------------------------------------------------------------
  // 3. Elevated Timber Deck & Wide Sturdy Approach Stair-Deck (y = 24..27)
  // ---------------------------------------------------------------------------
  // Exposed cross-joist floor beams with bark-ringed cut endgrain projecting out
  for (let jz = 22; jz <= 86; jz += 12) {
    fillBox(g, 28, 24, jz, 108, 26, jz + 2, darkCedar, 'timber');
    fillBox(g, 27, 24, jz, 27, 26, jz + 2, endgrainFn, 'endgrain');
    fillBox(g, 109, 24, jz, 109, 26, jz + 2, endgrainFn, 'endgrain');
  }
  // Main elevated plank shelter platform + cantilevered front lookout balcony (`z = 20..88`)
  fillBox(g, 30, 26, 20, 106, 27, 88, deckPlank, 'timber');

  // Wide sturdy approach timber stairs rising from z = 110 (y = 2) -> z = 88 (y = 26)
  // Clear stair width x = 52..84 (`33 vox = 1.65m` >= `1.30m`!)
  for (let i = 0; i < 8; i += 1) {
    const stepTopY = 5 + i * 3;
    const sz1 = 110 - i * 3;
    const sz0 = sz1 - 3;
    fillBox(g, 52, Math.max(0, stepTopY - 4), sz0, 84, stepTopY, sz1, deckPlank, 'timber');
    // Solid support kick-stringers underneath descending to forest floor
    fillBox(g, 49, 0, sz0, 52, stepTopY + 1, sz1, mossyOak, 'timber');
    fillBox(g, 84, 0, sz0, 87, stepTopY + 1, sz1, mossyOak, 'timber');
  }
  // Stout bottom newel posts + sloping twin timber handrails flanking wide stair-deck
  for (const hx of [50, 85]) {
    fillBox(g, hx - 1, 2, 109, hx + 2, 20, 112, mossyOak, 'timber');
    fillBox(g, hx - 1, 20, 109, hx + 2, 21, 112, brassFn, 'brass');
    drawBeam6(g, hx, 18, 109, hx, 42, 87, mossyOak, 'timber', 1, 1, 1);
    drawBeam6(g, hx, 12, 109, hx, 36, 87, darkCedar, 'timber', 1, 1, 1);
  }
  // Balcony perimeter railings leaving wide front stair opening x = 52..84 unobstructed!
  fillBox(g, 31, 27, 85, 51, 41, 87, darkCedar, 'timber');
  fillBox(g, 85, 27, 85, 105, 41, 87, darkCedar, 'timber');
  fillBox(g, 30, 40, 84, 51, 42, 88, mossyOak, 'timber');
  fillBox(g, 85, 40, 84, 106, 42, 88, mossyOak, 'timber');

  // ---------------------------------------------------------------------------
  // 4. Open-Front Woodland Ranger Shelter Bay, Bow-Rack & Map Board (y = 28..66)
  // ---------------------------------------------------------------------------
  const postXs = [34, 98];
  const postZs = [22, 52, 78];
  for (const px of postXs) {
    for (const pz of postZs) {
      fillBox(g, px, 27, pz, px + 4, 65, pz + 4, mossyOak, 'timber');
      fillBox(g, px - 1, 27, pz - 1, px + 5, 30, pz + 5, ironFn, 'iron');
    }
  }
  // Upper timber wall plates & sweeping arched knee braces framing wide front shelter bay (`x = 39..97`!)
  drawBeam6(g, 34, 63, 22, 102, 63, 22, mossyOak, 'timber', 0, 2, 2);
  drawBeam6(g, 34, 63, 78, 102, 63, 78, mossyOak, 'timber', 0, 2, 2);
  drawBeam6(g, 34, 63, 22, 34, 63, 82, mossyOak, 'timber', 2, 2, 0);
  drawBeam6(g, 98, 63, 22, 98, 63, 82, mossyOak, 'timber', 2, 2, 0);
  drawBeam6(g, 38, 52, 79, 52, 64, 79, darkCedar, 'timber', 1, 1, 1);
  drawBeam6(g, 98, 52, 79, 84, 64, 79, darkCedar, 'timber', 1, 1, 1);

  // Sheltered rear (-Z) plank wall enriched with framed timber bracing & mossy shuttered peep-window
  fillBox(g, 36, 28, 22, 100, 62, 25, mossyOak, 'timber');
  fillBox(g, 36, 44, 21, 100, 47, 22, darkCedar, 'timber'); // rear belt rail
  drawBeam6(g, 39, 28, 21, 52, 44, 21, darkCedar, 'timber', 1, 1, 1);
  drawBeam6(g, 97, 28, 21, 84, 44, 21, darkCedar, 'timber', 1, 1, 1);
  // Small rear woodland lookout shutter frame & hanging emerald banner accent
  fillBox(g, 58, 49, 20, 78, 59, 22, darkCedar, 'timber');
  fillBox(g, 60, 51, 20, 76, 57, 21, runeAshlar, 'ashlar');
  fillBox(g, 66, 51, 20, 70, 57, 21, emeraldGlow, 'emissive_rune');
  fillBox(g, 34, 28, 24, 37, 45, 78, darkCedar, 'timber');
  fillBox(g, 99, 28, 24, 102, 45, 78, darkCedar, 'timber');
  // Framed woodland wind-screen lintels leaving breezy side forest sightlines
  fillBox(g, 34, 57, 24, 37, 62, 78, darkCedar, 'timber');
  fillBox(g, 99, 57, 24, 102, 62, 78, darkCedar, 'timber');

  // Emerald Concord woodland pennant hanging from front-left eaves corner
  fillBox(g, 38, 49, 81, 45, 62, 82, rangerFabric, 'fabric');
  fillBox(g, 39, 46, 81, 44, 49, 82, rangerFabric, 'fabric');

  // Carved framed cartographic map board pinned prominently on interior back wall!
  fillBox(g, 50, 36, 26, 86, 58, 27, darkCedar, 'timber');
  fillBox(g, 52, 38, 27, 84, 56, 28, parchmentMap, 'plaster');
  for (const [tx, ty] of [[53, 39], [83, 39], [53, 55], [83, 55]]) {
    fillBox(g, tx, ty, 28, tx + 1, ty + 1, 28, brassFn, 'brass');
  }

  // Carved wooden bow-rack along interior west wall holding 2 curved recurve bows!
  fillBox(g, 38, 28, 34, 42, 56, 36, darkCedar, 'timber');
  fillBox(g, 38, 28, 58, 42, 56, 60, darkCedar, 'timber');
  fillBox(g, 38, 40, 35, 42, 42, 59, mossyOak, 'timber');
  fillBox(g, 38, 50, 35, 42, 52, 59, mossyOak, 'timber');
  drawRecurveBow(g, 41, 32, 41, darkCedar, rangerFabric);
  drawRecurveBow(g, 41, 32, 52, darkCedar, rangerFabric);

  // Cozy interior ranger bench along east wall with rolled emerald waxed cloak
  drawBench(g, 88, 28, 32, 96, 64, deckPlank, ironFn, rangerFabric, 'e');

  // ---------------------------------------------------------------------------
  // 5. Leaf-Shingled Flared Woodland Gable Roof & Antler-Wood Prow (y = 60..119)
  // ---------------------------------------------------------------------------
  // Front & Rear soaring elf-ranger gable pediments (`z = 22` and `z = 80`)
  const roofEaveY = 60;
  const roofRidgeY = 102;
  for (let y = 63; y <= roofRidgeY; y += 1) {
    const t = (y - 63) / (roofRidgeY - 63);
    const halfW = Math.max(2, Math.round(36 * Math.pow(1 - t, 0.92)));
    fillBox(g, cx - halfW, y, 22, cx + halfW, y, 25, darkCedar, 'timber');
  }
  // Open exposed decorative roof trusses spanning forward prow
  for (const rz of [28, 46, 64, 80]) {
    drawBeam6(g, 20, roofEaveY - 2, rz, cx - 1, roofRidgeY - 1, rz, darkCedar, 'timber', 1, 1, 1);
    drawBeam6(g, 116, roofEaveY - 2, rz, cx, roofRidgeY - 1, rz, darkCedar, 'timber', 1, 1, 1);
  }
  // Flared curved leaf-shingled roof slopes (`dx = 0..50` -> `x = 18..118`)
  for (let dx = 0; dx <= 50; dx += 1) {
    const t = dx / 50;
    // Dramatic concave flared elf-woodland roof curve!
    const baseY = Math.round(roofEaveY + (roofRidgeY - roofEaveY) * Math.pow(1 - t, 1.38));
    // Gentle prow upward sweep near front (+Z) & rear (-Z) gable overhangs
    for (let z = 12; z <= 92; z += 1) {
      const zCurve = Math.abs(z - 52) / 40;
      const prowLift = Math.round(Math.pow(zCurve, 2.2) * (1 - t) * 7);
      const ry = baseY + prowLift;
      // Sage-emerald constructed shingle underlay (watertight 3-vox shell!)
      fillBox(g, cx - dx, ry - 1, z, cx - dx, ry + 1, z, sageShingle, 'tile');
      fillBox(g, cx + dx, ry - 1, z, cx + dx, ry + 1, z, sageShingle, 'tile');
      // Uniform solid leaf-shingle mat + lush moss ridges (eliminating dark gaps!)
      const leafThick = 2 + (hash2((cx - dx) >> 1, z >> 1, 2473) > 0.72 ? 1 : 0);
      fillBox(g, cx - dx, ry + 2, z, cx - dx, ry + 1 + leafThick, z, leafRoofFoliage, 'foliage');
      fillBox(g, cx + dx, ry + 2, z, cx + dx, ry + 1 + leafThick, z, leafRoofFoliage, 'foliage');
    }
  }
  // Carved timber ridge beam extending forward into dramatic hanging beacon prow (`z = 10..98`!)
  for (let z = 10; z <= 98; z += 1) {
    const zCurve = Math.abs(z - 52) / 46;
    const ry = roofRidgeY + Math.round(Math.pow(zCurve, 2.1) * 8);
    fillBox(g, cx - 2, ry, z, cx + 2, ry + 3, z, mossyOak, 'timber');
    if (z % 6 === 0) fillBox(g, cx - 1, ry + 4, z, cx + 1, ry + 5, z + 2, brassFn, 'brass');
  }
  // Twin soaring wooden prow finial spires reaching exact y = 118..119 (6.00m!)
  drawBeam6(g, cx - 1, 108, 94, cx - 1, 118, 97, mossyOak, 'timber', 1, 0, 1);
  fillBox(g, cx - 2, 117, 96, cx + 1, 119, 99, brassFn, 'brass');
  drawBeam6(g, cx - 1, 108, 12, cx - 1, 116, 10, mossyOak, 'timber', 1, 0, 1);
  fillBox(g, cx - 2, 115, 9, cx + 1, 117, 12, brassFn, 'brass');

  // ---------------------------------------------------------------------------
  // 6. Luminous Hanging Emerald Trail-Beacon & Interior Map Lamp (`emissive_rune`)
  // ---------------------------------------------------------------------------
  // Hero front prow emerald trail-beacon (even-aligned 2x2 core survives LOD1 vividly!)
  drawHangingLantern(g, cx, 109, 92, 16, ironFn, 'iron', brassFn, emeraldGlow);
  // Stout interior cross-tie beam anchoring emerald map-board reading lantern (zero floating!)
  drawBeam6(g, 34, 65, 34, 102, 65, 34, darkCedar, 'timber', 0, 2, 2);
  drawHangingLantern(g, cx, 66, 34, 4, ironFn, 'iron', brassFn, emeraldGlow);
  // Low under-deck guide lantern near front stair foot
  drawHangingLantern(g, 58, 25, 84, 3, ironFn, 'iron', brassFn, emeraldGlow);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_elevated_deck`,
      minX: -1.9,
      maxX: 1.9,
      minZ: -1.7,
      maxZ: 1.7,
      topY: 1.35,
      bottomY: 1.2,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_front_stairs`,
      minX: -0.8,
      maxX: 0.8,
      minZ: 1.7,
      maxZ: 2.7,
      topY: 1.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_underdeck_loam`,
      minX: -1.65,
      maxX: 1.65,
      minZ: -1.5,
      maxZ: 1.25,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'soil',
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
  name: '银镜林巡林高脚驿亭',
  nameEn: 'Silverwoods Ranger Stilt Waypost',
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
