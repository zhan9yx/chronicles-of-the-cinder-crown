/**
 * @file src/content/packs/buildings_rural/regional_countryside_granaries_and_dairies/rur_silverwoods_birch_herbal_drying_pavilion.js
 * Silverwoods Birch Herbal-Drying Pavilion (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 5.60m H x 5.20m D -> 128 x 112 x 104 occupied vox):
 * - Pale silver-birch columned apothecary drying pavilion with curved mossy cedar-shingle eaves
 * - Raised clerestory louver ridge monitor with brass-capped finials
 * - Sheltered 6-connected hanging herb garlands (lavender, chamomile, woodland sage) on birch poles
 * - Carved birch sorting table with mortar, glazed salve jars & wicker botanical harvest baskets
 * - Unobstructed open entry (1.65m W clear), dry glazed ceramic herb-rinse urn (initialMass: 0),
 *   and luminous jade lanterns (emissive_rune)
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
  drawBollardLantern,
  drawHangingLantern,
  drawWickerBasket,
  drawWoodpile,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishGranaryHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './granary_helpers.js';

export const entryId = 'rur_silverwoods_birch_herbal_drying_pavilion';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const CANONICAL_SUB_BIOME_ID = 'birch_sunlit_grove';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const RARITY_TIER = 1;
export const ECONOMY_ROLE = 'woodland_herb_drying_and_apothecary';
export const DOOR_CLEAR_WIDTH_M = 1.65; // 33 vox unobstructed open pavilion entry

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'glaze',
  'fabric',
  'brass',
  'soil',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'urn_silverwoods_herb_rinse',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 1.85, y: 0.45, z: -0.95 }),
    rimY: 0.85,
    capacityLiters: 65,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
  Object.freeze({
    id: 'bowl_silverwoods_infusion',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 1.9, y: 0.4, z: -0.25 }),
    rimY: 0.7,
    capacityLiters: 38,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

/**
 * Draw a plump 6-connected hanging botanical herb bundle suspended directly from poleY
 * via a 2-vox thick cream linen twine stem so zero voxels prune at LOD0 or LOD1.
 */
function drawHerbBundle(g, bx, poleY, bz, stemLen, bunchLen, herbFn, twineFn) {
  const topBunch = poleY - Math.max(2, stemLen);
  const botBunch = topBunch - bunchLen;
  fillBox(g, bx, topBunch, bz, bx + 1, poleY, bz + 1, twineFn, 'fabric');
  fillBox(g, bx - 1, topBunch - 1, bz - 1, bx + 2, topBunch, bz + 2, twineFn, 'fabric');
  // Tapered teardrop dried herb bouquet (min 2-vox thick!)
  fillBox(g, bx - 1, botBunch + 2, bz - 1, bx + 2, topBunch - 2, bz + 2, herbFn, 'foliage');
  fillBox(g, bx, botBunch, bz, bx + 1, botBunch + 1, bz + 1, herbFn, 'foliage');
}

function drawBirchColumn(g, px, pz, y0, y1, birchFn, stoneFn) {
  fillBox(g, px - 2, y0, pz - 2, px + 3, y0 + 3, pz + 3, stoneFn, 'ashlar');
  fillBox(g, px - 1, y0 + 4, pz - 1, px + 2, y1, pz + 2, birchFn, 'timber');
  fillBox(g, px - 2, y1 - 2, pz - 2, px + 3, y1, pz + 3, birchFn, 'timber');
}

function buildGrid() {
  // Occupied target: X = 4..131 (128 = 6.40m), Y = 0..111 (112 = 5.60m), Z = 4..107 (104 = 5.20m)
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

  // Pale silver-birch bark with realistic dark horizontal lenticels!
  const birchBark = (x, y, z) => {
    const lenticel = ((y % 7 === 0) && hash2(x >> 1, y, 7103) > 0.45) || ((y % 11 === 3) && hash2(z >> 1, y, 7109) > 0.55);
    if (lenticel) return 0x3b3633;
    return lerpColorHex(0xdad3c4, 0xeee9dc, hash3(x >> 2, y >> 1, z >> 2, 7121));
  };
  const honeyBirchDeck = paint('timber', 0xba9668, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.08 });
  const warmBirchTrim = paint('timber', 0x9c7648, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 });
  const endgrainFn = paint('endgrain', 0xdfc492, { variance: 0.08 });
  const wickerFn = paint('timber', 0xaa8048, { plane: 'xy', plankW: 2, plankLen: 6, variance: 0.09 });
  const wickerRim = paint('timber', 0x825e31, { variance: 0.06 });

  const mossStone = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0x7f857c,
    plane: 'xy',
    courseH: 4,
    blockW: 7,
    mortarHex: 0x4b5149,
    variation: 0.12,
    seed: 7127,
  }), y <= 6 ? 0.87 : 1.0);
  const paleFlag = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc2beb2,
    plane: 'xz',
    blockW: 7,
    blockD: 7,
    mortarHex: 0x737668,
    variation: 0.08,
    seed: 7129,
  });
  const ivoryPlaster = paint('plaster', 0xede7d8, { plane: 'xy', variance: 0.05 });
  const cedarShingle = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x4e5c42,
    plane: 'xz',
    blockW: 5,
    blockD: 4,
    mortarHex: 0x2c3625,
    variation: 0.13,
    seed: 7151,
  });
  const forestMoss = (x, y, z) => lerpColorHex(0x3a6e2d, 0x6ea848, hash3(x >> 1, y >> 1, z >> 1, 7159));
  const forestSoil = (x, y, z) => lerpColorHex(0x4b3826, 0x664d36, hash3(x >> 1, y >> 1, z >> 1, 7177));
  const lavenderFn = (x, y, z) => lerpColorHex(0x7d5ca8, 0xb191db, hash3(x, y, z, 7187));
  const chamomileFn = (x, y, z) => lerpColorHex(0xdcb83a, 0xf6efb8, hash3(x, y, z, 7193));
  const sageFn = (x, y, z) => lerpColorHex(0x6e9577, 0xa8cbb0, hash3(x, y, z, 7207));
  const linenTwine = paint('silk', 0xe5dac0, { variance: 0.06 });
  const glazeJade = paint('glaze', 0x3b967d, { variance: 0.07 });
  const glazeAmber = paint('glaze', 0xc98834, { variance: 0.07 });
  const glazeCobalt = paint('glaze', 0x3d6da6, { variance: 0.07 });
  const brassFn = (x, y, z) => lerpColorHex(0xb48528, 0xf0d274, Math.sin(x * 0.34 + y * 0.28 + z * 0.32) * 0.5 + 0.5);
  const jadeGlow = (x, y, z) => {
    const p = Math.sin(x * 0.38 + y * 0.36 + z * 0.38) * 0.5 + 0.5;
    return p > 0.62 ? 0xdcfef2 : p > 0.25 ? 0x6ff2c2 : 0x2ec790;
  };

  // ---------------------------------------------------------------------------
  // 1. Sun-Dappled Woodland Clearing, Moss Turf & Silver-Limestone Stepping Path
  // ---------------------------------------------------------------------------
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, forestSoil, 'soil');
  fillBox(g, xMin, 0, zMin, xMax, 0, zMax, forestMoss, 'foliage');
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      if (hash2(x >> 2, z >> 2, 7211) > 0.32) {
        g.set(x, 1, z, forestMoss(x, 1, z), 'foliage');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, paleFlag, 'stone');

  // Stepping flagstones leading up to wide unobstructed pavilion entry (+Z)
  for (let z = 88; z <= 107; z += 1) {
    fillBox(g, 50, 0, z, 85, 1, z, paleFlag, 'ashlar');
  }
  // Lush woodland fern clusters & wildflower patches tucked around pavilion corners
  for (const [fx, fz, herb] of [
    [12, 92, lavenderFn], [20, 99, chamomileFn], [114, 96, sageFn], [122, 84, lavenderFn],
    [10, 26, sageFn], [122, 22, chamomileFn], [18, 12, lavenderFn], [114, 12, sageFn],
  ]) {
    fillEllipsoid(g, fx, 2, fz, 4.0, 2.5, 3.6, forestMoss, 'foliage');
    fillEllipsoid(g, fx, 4, fz, 2.2, 1.8, 2.2, herb, 'foliage');
  }

  // ---------------------------------------------------------------------------
  // 2. Elevated Mossy Fieldstone Curb & Pale-Birch Open Pavilion Frame
  // ---------------------------------------------------------------------------
  const px0 = 18;
  const px1 = 117;
  const pz0 = 18;
  const pz1 = 87;
  fillBox(g, px0 - 2, 1, pz0 - 2, px1 + 2, 4, pz1 + 2, mossStone, 'stone');
  fillBox(g, px0, 4, pz0, px1, 5, pz1, honeyBirchDeck, 'timber');
  // Broad entry threshold step centered cleanly on front pavilion bay
  fillBox(g, 48, 1, 88, 87, 3, 91, paleFlag, 'ashlar');

  // 8 Graceful Pale Silver-Birch Columns (symmetric around x=67, leaving x=50..84 clear!)
  for (const colX of [20, 46, 88, 114]) {
    drawBirchColumn(g, colX, 20, 5, 53, birchBark, paleFlag);
    drawBirchColumn(g, colX, 82, 5, 53, birchBark, paleFlag);
  }
  // Curved woodland knee braces tying birch columns up into perimeter wall-plates
  for (const colX of [20, 46, 88, 114]) {
    if (colX < 100) {
      const yStart = colX === 46 ? 46 : 43;
      drawBeam6(g, colX + 2, yStart, 82, colX + (colX === 46 ? 8 : 9), 52, 82, warmBirchTrim, 'timber', 1, 1, 1);
    }
    if (colX > 30) {
      const yStart = colX === 88 ? 46 : 43;
      drawBeam6(g, colX - 1, yStart, 82, colX - (colX === 88 ? 7 : 8), 52, 82, warmBirchTrim, 'timber', 1, 1, 1);
    }
    drawBeam6(g, colX, 43, 22, colX, 52, 31, warmBirchTrim, 'timber', 1, 1, 1);
    drawBeam6(g, colX, 43, 80, colX, 52, 71, warmBirchTrim, 'timber', 1, 1, 1);
  }
  // Birch wall plate ring beam tying entire pavilion together
  fillBox(g, px0, 52, pz0, px1, 55, pz0 + 4, warmBirchTrim, 'timber');
  fillBox(g, px0, 52, pz1 - 5, px1, 55, pz1 - 1, warmBirchTrim, 'timber');
  fillBox(g, px0, 52, pz0, px0 + 4, 55, pz1 - 1, warmBirchTrim, 'timber');
  fillBox(g, px1 - 4, 52, pz0, px1, 55, pz1 - 1, warmBirchTrim, 'timber');

  // Rear & side waist-height apothecary wainscoting with open airy birch lattice above
  fillBox(g, 22, 6, 20, 113, 22, 23, ivoryPlaster, 'plaster');
  fillBox(g, 22, 22, 19, 114, 24, 24, warmBirchTrim, 'timber');
  // Delicate vertical birch drying lattice screen behind sorting table
  for (let lx = 26; lx <= 108; lx += 8) {
    fillBox(g, lx, 25, 21, lx + 1, 52, 22, birchBark, 'timber');
  }
  fillBox(g, 22, 36, 21, 113, 37, 22, warmBirchTrim, 'timber');
  // Partial side wing wainscoting (leaving front bays wide open!)
  fillBox(g, 20, 6, 23, 23, 21, 54, ivoryPlaster, 'plaster');
  fillBox(g, 19, 22, 23, 24, 24, 54, warmBirchTrim, 'timber');
  fillBox(g, 112, 6, 23, 115, 21, 54, ivoryPlaster, 'plaster');
  fillBox(g, 111, 22, 23, 116, 24, 54, warmBirchTrim, 'timber');

  // ---------------------------------------------------------------------------
  // 3. Overhanging Mossy Cedar-Shingle Roof & Raised Louver Clerestory Cupola
  // ---------------------------------------------------------------------------
  const roofMinX = 8;
  const roofMaxX = 127;
  const roofMinZ = 8;
  const roofMaxZ = 97;
  // Wide overhanging bell-flared hipped cedar-shingle roof (y = 48..84)
  for (let y = 48; y <= 82; y += 1) {
    const t = (y - 48) / 34;
    const inset = Math.round(Math.pow(t, 0.85) * 38);
    const x0 = roofMinX + inset;
    const x1 = roofMaxX - inset;
    const z0 = roofMinZ + Math.round(inset * 0.72);
    const z1 = roofMaxZ - Math.round(inset * 0.72);
    // Hollow shell keeps interior bright & airy with zero solid roof belly
    fillBox(g, x0, y, z0, x1, y, z0 + 3, cedarShingle, 'tile');
    fillBox(g, x0, y, z1 - 3, x1, y, z1, cedarShingle, 'tile');
    fillBox(g, x0, y, z0, x0 + 3, y, z1, cedarShingle, 'tile');
    fillBox(g, x1 - 3, y, z0, x1, y, z1, cedarShingle, 'tile');
    // Sculpted mossy velvet cushions clinging naturally across cedar eaves & ridge
    if (y <= 76 && (y & 1) === 0) {
      for (let x = x0; x <= x1; x += 6) {
        if (hash2(x >> 1, y, 7229) > 0.6) {
          fillEllipsoid(g, x, y + 1, z0 + 1, 3.2, 1.5, 2.2, forestMoss, 'foliage');
        }
        if (hash2(x >> 1, y, 7237) > 0.72) {
          fillEllipsoid(g, x, y + 1, z1 - 1, 2.6, 1.3, 1.8, forestMoss, 'foliage');
        }
      }
    }
  }
  // Curved upturned birch corner eave rafters
  for (const [rx, rz, sx, sz] of [
    [roofMinX, roofMinZ, 1, 1], [roofMaxX, roofMinZ, -1, 1],
    [roofMinX, roofMaxZ, 1, -1], [roofMaxX, roofMaxZ, -1, -1],
  ]) {
    fillBox(g, rx, 48, rz, rx + sx * 6, 50, rz + sz * 6, warmBirchTrim, 'timber');
    fillBox(g, rx, 51, rz, rx + sx * 2, 52, rz + sz * 2, forestMoss, 'foliage');
  }

  // Raised clerestory drying-vent louver cupola (x=42..93, z=32..70, y=79..111)
  const cx0 = 44;
  const cx1 = 91;
  const cz0 = 34;
  const cz1 = 69;
  for (const [qx, qz] of [[cx0, cz0], [cx1 - 3, cz0], [cx0, cz1 - 3], [cx1 - 3, cz1 - 3]]) {
    fillBox(g, qx, 78, qz, qx + 3, 94, qz + 3, birchBark, 'timber');
  }
  // Slatted ventilation louvers all around cupola
  for (let y = 80; y <= 92; y += 3) {
    fillBox(g, cx0, y, cz0, cx1, y + 1, cz0 + 1, warmBirchTrim, 'timber');
    fillBox(g, cx0, y, cz1 - 1, cx1, y + 1, cz1, warmBirchTrim, 'timber');
    fillBox(g, cx0, y, cz0, cx0 + 1, y + 1, cz1, warmBirchTrim, 'timber');
    fillBox(g, cx1 - 1, y, cz0, cx1, y + 1, cz1, warmBirchTrim, 'timber');
  }
  // Upper moss-capped cupola gable roof rising cleanly to brass finial at y = 111!
  for (let dy = 0; dy <= 11; dy += 1) {
    const ins = dy * 2;
    fillBox(g, cx0 - 4 + ins, 94 + dy, cz0 - 3 + Math.round(ins * 0.7), cx1 + 4 - ins, 94 + dy, cz1 + 3 - Math.round(ins * 0.7), dy > 7 ? forestMoss : cedarShingle, dy > 7 ? 'foliage' : 'tile');
  }
  // Even-odd aligned brass-capped woodland finial (exact 112 vox = 5.60m, 0.00% drift!)
  fillBox(g, cx - 2, 106, 50, cx + 3, 107, 55, warmBirchTrim, 'timber');
  fillBox(g, cx, 108, 52, cx + 1, 111, 53, brassFn, 'brass');

  // ---------------------------------------------------------------------------
  // 4. Sheltered 6-Connected Hanging Herb Garlands (Lavender, Chamomile, Sage!)
  // ---------------------------------------------------------------------------
  // Overhead birch drying poles stretched straight across columns
  for (const pz of [36, 52, 68, 79]) {
    fillBox(g, 20, 52, pz, 114, 53, pz + 1, birchBark, 'timber');
  }
  // Front-left & front-right hanging garland wings (strictly outside x=50..84 entry clear box!)
  const garlandRows = [
    [28, 79, 2, 7, lavenderFn], [35, 79, 3, 6, chamomileFn], [42, 79, 2, 7, sageFn],
    [92, 79, 2, 7, chamomileFn], [99, 79, 3, 7, lavenderFn], [106, 79, 2, 6, sageFn],
    [28, 68, 2, 8, sageFn], [36, 68, 3, 7, lavenderFn], [100, 68, 2, 8, lavenderFn], [107, 68, 3, 7, chamomileFn],
    [30, 52, 2, 7, chamomileFn], [38, 52, 2, 8, sageFn], [96, 52, 2, 7, lavenderFn], [105, 52, 2, 7, sageFn],
    [54, 36, 2, 6, lavenderFn], [66, 36, 2, 7, chamomileFn], [78, 36, 2, 6, sageFn],
  ];
  for (const [bx, bz, sLen, bLen, herbFn] of garlandRows) {
    drawHerbBundle(g, bx, 52, bz, sLen, bLen, herbFn, linenTwine);
  }
  // Overhead upper garlands across central rafters strictly above clear height (y >= 46!)
  for (const [bx, herbFn] of [[56, sageFn], [64, lavenderFn], [76, chamomileFn]]) {
    drawHerbBundle(g, bx, 52, 68, 2, 4, herbFn, linenTwine);
  }

  // ---------------------------------------------------------------------------
  // 5. Hero Carved Sorting Table, Drying-Tray Rack, Wicker Baskets & Dry Urns
  // ---------------------------------------------------------------------------
  // Carved pale-birch apothecary sorting table in center-rear bay
  for (const [lx, lz] of [[49, 30], [83, 30], [49, 41], [83, 41]]) {
    fillBox(g, lx, 6, lz, lx + 2, 17, lz + 2, birchBark, 'timber');
  }
  fillBox(g, 47, 17, 29, 87, 19, 44, honeyBirchDeck, 'timber');
  // Mortar & pestle (`stone`), ceramic salve jars (`glaze`), folded linen & sorted herb sprigs
  fillCylinder(g, 54, 36, 20, 24, 3.0, mossStone, 'stone', 1.2);
  fillBox(g, 54, 21, 35, 56, 27, 37, paleFlag, 'ashlar');
  fillCylinder(g, 64, 35, 20, 25, 2.0, glazeJade, 'glaze');
  fillCylinder(g, 70, 34, 20, 24, 1.8, glazeAmber, 'glaze');
  fillCylinder(g, 75, 36, 20, 26, 2.1, glazeCobalt, 'glaze');
  fillBox(g, 78, 20, 32, 85, 21, 40, linenTwine, 'fabric');
  fillEllipsoid(g, 60, 20, 41, 3.5, 1.3, 2.2, lavenderFn, 'foliage');

  // West bay stacked birch drying-tray rack brimming with blossoms
  for (const [lx, lz] of [[26, 30], [37, 30], [26, 62], [37, 62]]) {
    fillBox(g, lx, 6, lz, lx + 1, 36, lz + 1, birchBark, 'timber');
  }
  for (const [ty, herbFn] of [[12, lavenderFn], [22, chamomileFn], [32, sageFn]]) {
    fillBox(g, 26, ty, 30, 38, ty + 1, 63, wickerFn, 'timber');
    fillEllipsoid(g, 32, ty + 2, 46, 4.2, 1.5, 12.0, herbFn, 'foliage');
  }

  // East bay dry glazed ceramic rainwater herb-rinse urn & infusion bowl (initialMass: 0!)
  drawAmphora(g, 104, 6, 36, 12, 3.6, glazeJade, 'glaze', brassFn, 'brass', true);
  drawAmphora(g, 105, 6, 51, 9, 3.0, glazeAmber, 'glaze', brassFn, 'brass', false);

  // Wicker botanical harvest baskets brimming with lavender, chamomile & sage
  drawWickerBasket(g, 36, 6, 76, 8, 4.0, wickerFn, wickerRim, lavenderFn, 'foliage', 2.8);
  drawWickerBasket(g, 96, 6, 76, 7, 3.6, wickerFn, wickerRim, chamomileFn, 'foliage', 2.5);
  drawWickerBasket(g, 38, 2, 95, 7, 3.6, wickerFn, wickerRim, sageFn, 'foliage', 2.4);
  drawWickerBasket(g, 96, 2, 95, 8, 4.0, wickerFn, wickerRim, lavenderFn, 'foliage', 2.6);

  // Rear stacked birch kindling cordwood showing bright creamy endgrain cut rings
  drawWoodpile(g, 56, 2, 9, 80, 16, 3, birchBark, endgrainFn, mossStone);

  // ---------------------------------------------------------------------------
  // 6. Luminous Jade Lanterns (emissive_rune, even-aligned for LOD1 survival!)
  // ---------------------------------------------------------------------------
  // Hero central jade hanging lantern suspended from front birch header (flush brass base at y=46 clears y=6..45)
  drawHangingLantern(g, 68, 56, 80, 2, brassFn, 'brass', brassFn, jadeGlow, 'brass');
  g.clearBox(68, 45, 80, 69, 45, 81);
  // Twin jade bollard path lanterns flanking the silver-limestone entry stepping path
  drawBollardLantern(g, 42, 2, 100, 16, birchBark, 'timber', brassFn, 'brass', brassFn, jadeGlow);
  drawBollardLantern(g, 92, 2, 100, 16, birchBark, 'timber', brassFn, 'brass', brassFn, jadeGlow);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_pavilion_deck`,
      minX: -2.5,
      maxX: 2.45,
      minZ: -1.9,
      maxZ: 1.55,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_entry_threshold`,
      minX: -1.0,
      maxX: 0.95,
      minZ: 1.6,
      maxZ: 1.85,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_woodland_path`,
      minX: -0.9,
      maxX: 0.85,
      minZ: 1.85,
      maxZ: 2.6,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_west_drying_aisle`,
      minX: -2.35,
      maxX: -1.2,
      minZ: -1.65,
      maxZ: 1.35,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishGranaryHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    rarityTier: RARITY_TIER,
    economyRole: ECONOMY_ROLE,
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
  name: '银镜林白桦晾药亭',
  nameEn: 'Silverwoods Birch Herbal-Drying Pavilion',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  rarityTier: RARITY_TIER,
  economyRole: ECONOMY_ROLE,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
