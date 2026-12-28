/**
 * @file src/content/packs/buildings_civic/arcane_sky_ruins_and_ley_beacons/sky_fallen_starfall_waygate_arch.js
 * Fallen Starfall Waygate Arch (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (7.00m W x 7.30m H x 5.80m D -> 140 x 146 x 116 vox):
 * - Grassy wildflower limestone crater outcrop with natural rock strata & wildflower tufts
 * - Monumental shattered white-marble & gilded-bronze ancient sky-ring partially embedded
 *   in the meadow bedrock, featuring Zonai-inspired key-fret reliefs, cyan-jade emissive_rune
 *   conduit channels on both elevations & inner soffit, and a dramatically fractured upper-right
 *   crown exposing bent bronze struts and fallen carved ring segments on the hillside
 * - Broad mossy stone ceremonial stair landing leading cleanly through an unobstructed
 *   >= 1.80m wide portal opening (X = 56..91, Y = 8..60) to the rear exit terrace
 * - Twin waymarker obelisk pylons, hanging emerald moss vines, and ritual teal silk banners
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
  drawBeam6,
  drawHangingBanner,
  drawHangingVine6,
  drawLine6,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishSkyRuinHandle,
  hash2,
  hash3,
  makeToneNoise,
  pinFootprintBounds,
  tintHeight,
} from './sky_ruin_helpers.js';

export const entryId = 'sky_fallen_starfall_waygate_arch';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 1.8; // 36 vox unobstructed (X = 56..91)
export const DOOR_CLEAR_HEIGHT_M = 2.6; // >= 52 vox clear above landing (Y = 8..60+)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'soil',
  'foliage',
  'timber',
  'brass',
  'iron',
  'forged_metal',
  'silk',
  'glass',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function buildGrid() {
  // Occupied target: X = 4..143 (140 = 7.00m), Y = 0..145 (146 = 7.30m), Z = 4..119 (116 = 5.80m)
  const g = new VoxelCraftGrid(148, 152, 124, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 143;
  const zMin = 4;
  const zMax = 119;
  const cx = 74;
  const cz = 62;

  // Semantic material painters (strictly valid presets only)
  const limestoneFn = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x8f8c82,
      plane: 'xy',
      courseH: 6,
      blockW: 14,
      mortarHex: 0x5c5950,
      variation: 0.09,
      seed: 2101,
    }),
    y, 0, 26, 0.78, 1.04
  );
  const marbleXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xebe6d9,
      plane: 'xy',
      courseH: 7,
      blockW: 14,
      mortarHex: 0xb7b0a0,
      variation: 0.06,
      seed: 2111,
    }),
    y, 6, 142, 0.86, 1.05
  );
  const marbleZY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xe2dcd0,
      plane: 'zy',
      courseH: 7,
      blockW: 12,
      mortarHex: 0xaca596,
      variation: 0.06,
      seed: 2113,
    }),
    y, 6, 142, 0.86, 1.04
  );
  const marbleXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xdad4c6,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0x9b9485,
    variation: 0.07,
    seed: 2129,
  });
  const wornMarbleFn = (x, y, z) => tintHeight(
    paint('ashlar', 0xc8c2b4, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.07 })(x, y, z),
    y, 0, 140, 0.84, 1.03
  );
  const soilFn = paint('plaster', 0x67523a, { variance: 0.09 });
  const grassFn = makeToneNoise(0x4b7d3c, 0x76a850, 2137, 2);
  const mossFn = makeToneNoise(0x3a6d43, 0x5c9652, 2141, 2);
  const wildflowerGold = makeToneNoise(0xe4c64b, 0xf2df7c, 2143, 1);
  const wildflowerSky = makeToneNoise(0x6daee2, 0xa8d4f4, 2153, 1);
  const gildedBronzeFn = paint('metal', 0xd0a246, { variance: 0.08 });
  const agedBronzeFn = paint('metal', 0x8f6b33, { variance: 0.09 });
  const darkIronFn = paint('metal', 0x45494f, { variance: 0.07 });
  const timberFn = paint('timber', 0x6e543a, { plane: 'xy', variance: 0.07 });
  const silkTealFn = paint('silk', 0x267980, { variance: 0.07 });
  const silkCreamFn = paint('silk', 0xd6d0be, { variance: 0.05 });
  const glassCyanFn = paint('glaze', 0x59c8cf, { variance: 0.07 });
  const runeCyanFn = (x, y, z) => {
    const wave = 0.5 + 0.5 * Math.sin(x * 0.22 + y * 0.19 + z * 0.15);
    return lerpColorHex(0x1cd3bc, 0x9cfef0, wave * 0.72 + hash3(x >> 1, y >> 1, z >> 1, 2161) * 0.28);
  };

  // 1. Natural grassy limestone bedrock mound (asymmetrical fallen-impact crater)
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = (x - cx) / 68;
      const dz = (z - cz) / 56;
      const dist = Math.hypot(dx, dz);
      const ridgeNoise = Math.sin(x * 0.09) * 0.08 + Math.cos(z * 0.11) * 0.07;
      const maxEdge = 1.0 + ridgeNoise;
      if (dist > maxEdge) continue;

      // Higher flanking bedrock shoulders cradling the sunken ring; clear broad terrace along Z corridor
      const inPassage = Math.abs(x - cx) <= 28 && z >= 14 && z <= 112;
      let h = 4 + Math.round((1.0 - dist / maxEdge) * 6);
      if (Math.abs(x - cx) > 36 && Math.abs(z - cz) < 34) {
        h += Math.round((Math.abs(x - cx) - 36) * 0.42 + (hash2(x >> 2, z >> 2, 2179) * 2.5));
      }
      if (inPassage) {
        h = z >= 106 ? 1 : z >= 100 ? 3 : z >= 94 ? 5 : z <= 18 ? 2 : z <= 24 ? 4 : 7;
      }
      // Always keep at least 2-vox bedrock rim
      h = Math.max(1, Math.min(26, h));

      for (let y = 0; y <= h; y += 1) {
        if (inPassage && y >= h - 1) {
          g.set(x, y, z, marbleXZ(x, y, z), 'ashlar');
        } else if (y === h && !inPassage) {
          const isMossRock = dist > 0.82 && hash2(x >> 1, z >> 1, 2183) > 0.62;
          g.set(x, y, z, isMossRock ? limestoneFn(x, y, z) : grassFn(x, y, z), isMossRock ? 'stone' : 'foliage');
        } else if (y === h - 1 && !inPassage) {
          g.set(x, y, z, soilFn(x, y, z), 'soil');
        } else {
          g.set(x, y, z, limestoneFn(x, y, z), 'stone');
        }
      }
    }
  }

  // Ground-pin outer cardinal pads seamlessly into bedrock (0.00% LOD1 drift)
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, limestoneFn, 'stone');

  // Broad stepped ceremonial stone landing + exit stair apron
  fillBox(g, cx - 28, 0, 26, cx + 28, 7, 94, marbleXZ, 'ashlar');
  // Subtle recessed cyan leyline floor inlay running straight down center toward portal
  fillBox(g, cx - 1, 7, 26, cx + 1, 7, 94, runeCyanFn, 'emissive_rune');
  fillBox(g, cx - 4, 7, 50, cx + 4, 7, 74, gildedBronzeFn, 'brass');
  fillCylinder(g, cx, cz, 7, 7, 13, marbleXZ, 'ashlar');
  fillCylinder(g, cx, cz, 7, 7, 11, runeCyanFn, 'emissive_rune', 9.2);
  fillCylinder(g, cx, cz, 7, 7, 6.2, gildedBronzeFn, 'brass', 4.6);
  fillCylinder(g, cx, cz, 7, 7, 3.0, glassCyanFn, 'glass');
  // Front stair treads (Y = 0..7 descending toward +Z)
  fillBox(g, cx - 26, 0, 95, cx + 26, 5, 100, marbleXZ, 'ashlar');
  fillBox(g, cx - 28, 0, 101, cx + 28, 3, 106, marbleXZ, 'ashlar');
  fillBox(g, cx - 30, 0, 107, cx + 30, 1, 112, marbleXZ, 'ashlar');
  // Rear exit stair treads (-Z)
  fillBox(g, cx - 24, 0, 20, cx + 24, 5, 25, marbleXZ, 'ashlar');
  fillBox(g, cx - 26, 0, 14, cx + 26, 3, 19, marbleXZ, 'ashlar');

  // 2. Monumental shattered oval-ring sky-gate partially embedded in bedrock
  // Center (cx = 74, cy = 66, cz = 62), rxOut = 62, ryOut = 74 -> outer X 12..136, outer Y up to 140 (+crest 145)
  const ringCY = 66;
  const rxOut = 60;
  const ryOut = 72;
  const rxIn = 38;
  const ryIn = 50;
  const zHalf = 9; // 19 vox thick = 0.95m monumental stone ring

  const isFracturedVoid = (ang, rNorm) => {
    // Organic stepped upper-right shatter break (monotonically shrinking radius from intact shoulders so zero floaters)
    if (ang > 0.56 && ang < 1.12) return true;
    if (ang > 0.48 && ang <= 0.56 && rNorm > 0.55) return true;
    if (ang >= 1.12 && ang < 1.22 && rNorm > 0.62) return true;
    // Small secondary weathered notch near upper-left shoulder
    if (ang > 2.38 && ang < 2.52 && rNorm > 0.84) return true;
    return false;
  };

  for (let y = 2; y <= 141; y += 1) {
    const ny = (y - ringCY) / ryOut;
    const nyIn = (y - ringCY) / ryIn;
    for (let x = cx - 64; x <= cx + 64; x += 1) {
      const nx = (x - cx) / rxOut;
      const nxIn = (x - cx) / rxIn;
      const dOut = Math.hypot(nx, ny);
      const dIn = Math.hypot(nxIn, nyIn);
      if (dOut > 1.0 || dIn < 1.0) continue;

      const ang = Math.atan2(y - ringCY, x - cx);
      const rNorm = (dOut - 0.64) / 0.36;
      if (isFracturedVoid(ang, rNorm)) continue;

      // Subtle sculpted Zonai stepped bevel on ring shoulders & inner rim
      const outerLip = dOut > 0.92;
      const innerRim = dIn < 1.10;
      const isFretGroove = (Math.floor((ang + Math.PI) * 14) % 2 === 0) && dOut > 0.78 && dOut < 0.89;
      const isRuneBand = (dOut > 0.75 && dOut < 0.83) && Math.sin(ang * 20.0) > -0.25;
      const isFractureEdge = ang > 0.44 && ang < 1.24 && (ang < 0.68 || ang > 1.02);

      for (let dz = -zHalf; dz <= zHalf; dz += 1) {
        const az = Math.abs(dz);
        // Chamfered architectural cross-section: recessed inner coffer, raised outer rim
        if (az === zHalf && isFretGroove) continue;
        if (az >= zHalf - 1 && !outerLip && !innerRim && dOut > 0.82 && dOut < 0.92) continue;

        const z = cz + dz;
        let col;
        let mat;

        if (isFractureEdge && hash3(x >> 1, y >> 1, z >> 1, 2191) > 0.52) {
          col = wornMarbleFn(x, y, z);
          mat = 'stone';
        } else if (az >= zHalf - 2 && isRuneBand && !isFractureEdge) {
          col = runeCyanFn(x, y, z);
          mat = 'emissive_rune';
        } else if (innerRim && az <= 2 && Math.sin(ang * 18.0) > 0.0) {
          col = runeCyanFn(x, y, z);
          mat = 'emissive_rune';
        } else if (outerLip || (innerRim && az >= 3 && az <= 5)) {
          col = (dOut > 0.96 || innerRim) ? gildedBronzeFn(x, y, z) : agedBronzeFn(x, y, z);
          mat = 'brass';
        } else if (az === zHalf - 1 || az === zHalf) {
          col = marbleXY(x, y, z);
          mat = 'ashlar';
        } else {
          col = (dOut > 0.86 || dIn < 1.08) ? marbleZY(x, y, z) : marbleXY(x, y, z);
          mat = 'ashlar';
        }

        // Organic mossy weathering on lower half and upper-left flat ledges
        if (y < 46 && az >= zHalf - 1 && hash3(x >> 2, y >> 2, z >> 1, 2197) > 0.78) {
          col = mossFn(x, y, z);
          mat = 'foliage';
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Stepped keystone crown rising cleanly to exact Y = 145 (even-aligned 2x2x2 survival for LOD1)
  fillBox(g, cx - 10, 134, cz - 10, cx + 9, 141, cz + 9, marbleXY, 'ashlar');
  fillBox(g, cx - 8, 138, cz - 11, cx + 7, 141, cz + 10, gildedBronzeFn, 'brass');
  fillBox(g, cx - 4, 140, cz - 11, cx + 3, 143, cz + 10, runeCyanFn, 'emissive_rune');
  fillBox(g, cx - 6, 142, cz - 6, cx + 5, 145, cz + 5, gildedBronzeFn, 'brass');
  fillBox(g, cx - 2, 142, cz - 7, cx + 1, 145, cz + 6, runeCyanFn, 'emissive_rune');
  // Grounded projecting bronze arch brackets/fins around outer perimeter for Zonai silhouette
  const finAngles = [Math.PI * 0.72, Math.PI * 0.92, Math.PI * 1.12, -Math.PI * 0.08, Math.PI * 0.14];
  for (const ang of finAngles) {
    const fx0 = Math.round(cx + Math.cos(ang) * (rxOut - 6));
    const fy0 = Math.round(ringCY + Math.sin(ang) * (ryOut - 6));
    const fx1 = Math.round(cx + Math.cos(ang) * (rxOut + 5));
    const fy1 = Math.round(ringCY + Math.sin(ang) * (ryOut + 5));
    drawBeam6(g, fx0, fy0, cz - 5, fx1, fy1, cz + 5, gildedBronzeFn, 'brass', 2, 2, 2);
    // Small glowing tip rune tucked flush onto bracket
    const tx = Math.round(cx + Math.cos(ang) * (rxOut + 3));
    const ty = Math.round(ringCY + Math.sin(ang) * (ryOut + 3));
    fillBox(g, tx - 1, ty - 1, cz - 2, tx + 1, ty + 1, cz + 2, runeCyanFn, 'emissive_rune');
  }

  // Exposed bent structural iron/forged rebar struts anchored solidly into intact fractured faces
  drawBeam6(g, cx + 22, 126, cz - 4, cx + 34, 123, cz - 2, darkIronFn, 'forged_metal', 1, 1, 1);
  drawBeam6(g, cx + 24, 120, cz + 3, cx + 35, 114, cz + 4, agedBronzeFn, 'brass', 1, 1, 1);
  drawBeam6(g, cx + 44, 88, cz - 3, cx + 40, 99, cz - 1, darkIronFn, 'iron', 1, 1, 1);
  drawBeam6(g, cx + 42, 90, cz + 3, cx + 38, 97, cz + 4, runeCyanFn, 'emissive_rune', 1, 1, 1);

  // Heavy flanking carved abutment piers bracing the ring into the meadow hillside
  for (const side of [-1, 1]) {
    const px0 = side < 0 ? cx - 54 : cx + 30;
    const px1 = side < 0 ? cx - 30 : cx + 54;
    // Lower battered marble jambs framing the broad 1.80m portal cleanly
    fillBox(g, px0, 0, cz - 13, px1, 34, cz + 13, marbleXY, 'ashlar');
    fillBox(g, px0 - side * 2, 0, cz - 15, px1 + side * 2, 14, cz + 15, limestoneFn, 'stone');
    // Bronze girdle bands + recessed glowing rune vertical channels
    fillBox(g, px0 - 1, 22, cz - 14, px1 + 1, 25, cz + 14, agedBronzeFn, 'brass');
    fillBox(g, px0 - 1, 33, cz - 14, px1 + 1, 35, cz + 14, gildedBronzeFn, 'brass');
    const runeX = side < 0 ? cx - 37 : cx + 35;
    fillBox(g, runeX, 10, cz + 13, runeX + 2, 31, cz + 14, runeCyanFn, 'emissive_rune');
    fillBox(g, runeX, 10, cz - 14, runeX + 2, 31, cz - 13, runeCyanFn, 'emissive_rune');
  }

  // Hanging weathered teal-cyan silk sanctuary banners on outer pier shoulders (well outside portal!)
  drawHangingBanner(g, cx - 44, 32, cz + 14, 'z', 1, 4, 18, silkTealFn, silkCreamFn, gildedBronzeFn, 'silk', 'brass');
  drawHangingBanner(g, cx + 44, 32, cz + 14, 'z', 1, 4, 18, silkTealFn, silkCreamFn, gildedBronzeFn, 'silk', 'brass');

  // Twin carved waymarker obelisk pylons flanking the ceremonial stair landing
  for (const side of [-1, 1]) {
    const ox = cx + side * 34;
    const oz = 98;
    fillBox(g, ox - 5, 0, oz - 5, ox + 5, 7, oz + 5, limestoneFn, 'stone');
    fillBox(g, ox - 4, 8, oz - 4, ox + 4, 24, oz + 4, marbleXY, 'ashlar');
    fillBox(g, ox - 3, 25, oz - 3, ox + 3, 38, oz + 3, marbleXY, 'ashlar');
    fillBox(g, ox - 5, 23, oz - 5, ox + 5, 25, oz + 5, gildedBronzeFn, 'brass');
    fillBox(g, ox - 1, 12, oz + 4, ox + 1, 34, oz + 5, runeCyanFn, 'emissive_rune');
    fillBox(g, ox - 1, 12, oz - 5, ox + 1, 34, oz - 4, runeCyanFn, 'emissive_rune');
    // Lantern crown crystal socket (6-connected!)
    fillBox(g, ox - 3, 39, oz - 3, ox + 3, 41, oz + 3, agedBronzeFn, 'brass');
    fillBox(g, ox - 2, 42, oz - 2, ox + 2, 47, oz + 2, runeCyanFn, 'emissive_rune');
    fillBox(g, ox - 2, 48, oz - 2, ox + 2, 49, oz + 2, glassCyanFn, 'glass');
    fillBox(g, ox - 3, 50, oz - 3, ox + 3, 51, oz + 3, gildedBronzeFn, 'brass');
    fillBox(g, ox - 1, 52, oz - 1, ox + 1, 55, oz + 1, gildedBronzeFn, 'brass');
  }

  // Fallen shattered ring-stone fragments half-buried in meadow grass (right & rear flanks!)
  fillBox(g, cx + 44, 0, 22, cx + 62, 16, 40, wornMarbleFn, 'ashlar');
  fillBox(g, cx + 48, 13, 24, cx + 60, 17, 36, gildedBronzeFn, 'brass');
  fillBox(g, cx + 46, 8, 39, cx + 58, 12, 40, runeCyanFn, 'emissive_rune');
  fillEllipsoid(g, cx + 56, 17, 29, 7, 3, 6, mossFn, 'foliage');

  fillBox(g, cx + 48, 0, 82, cx + 63, 12, 96, wornMarbleFn, 'stone');
  fillBox(g, cx + 52, 10, 84, cx + 61, 13, 93, marbleXZ, 'ashlar');
  fillBox(g, cx + 50, 6, 95, cx + 58, 9, 96, runeCyanFn, 'emissive_rune');
  // Small fallen ancient oak branch resting beside west rubble
  drawLine6(g, cx - 58, 9, 84, cx - 44, 7, 92, timberFn, 'timber', 1.6);

  // Subtle wildflower clusters + low meadow shrubs grounded cleanly into rocky shoulders
  const shrubSites = [
    [16, 48, 7, 4], [22, 82, 8, 5], [128, 76, 8, 5], [126, 46, 7, 4],
    [32, 24, 6, 4], [114, 22, 7, 4], [28, 104, 6, 4], [120, 102, 6, 4],
  ];
  for (let i = 0; i < shrubSites.length; i += 1) {
    const [sx, sz, rad, ht] = shrubSites[i];
    fillCylinder(g, sx, sz, 0, 7, rad * 0.5, limestoneFn, 'stone');
    fillEllipsoid(g, sx, 6 + ht * 0.5, sz, rad, ht, rad, grassFn, 'foliage');
    const flCol = i % 2 === 0 ? wildflowerGold : wildflowerSky;
    fillBox(g, sx - 2, 8 + ht, sz - 1, sx - 1, 8 + ht, sz, flCol, 'foliage');
    fillBox(g, sx + 2, 7 + ht, sz + 1, sx + 3, 7 + ht, sz + 2, flCol, 'foliage');
  }

  // Draping moss vines hanging from outer ring haunches & broken upper shoulder (clear of portal!)
  drawHangingVine6(g, cx - 52, 78, cz + 9, 26, mossFn, 2203);
  drawHangingVine6(g, cx - 44, 108, cz + 9, 22, mossFn, 2207);
  drawHangingVine6(g, cx - 34, 124, cz - 9, 18, mossFn, 2213);
  drawHangingVine6(g, cx + 48, 86, cz + 9, 24, mossFn, 2221);
  drawHangingVine6(g, cx + 42, 72, cz - 9, 16, mossFn, 2237);
  drawHangingVine6(g, cx + 22, 120, cz + 9, 14, mossFn, 2243);

  // Moss cushions perched on top of the abutment pier shoulders & broken upper lip
  fillEllipsoid(g, cx - 42, 36, cz + 4, 8, 2.5, 6, mossFn, 'foliage');
  fillEllipsoid(g, cx + 40, 36, cz - 2, 7, 2.5, 5, mossFn, 'foliage');
  fillEllipsoid(g, cx - 18, 136, cz + 1, 10, 3.0, 8, mossFn, 'foliage');

  // 3. Re-carve honest unobstructed portal corridor (X = 56..91 = 1.80m, Y = 8..60 = 2.60m+, Z = 12..114)
  clearRect(g, 56, 8, 12, 91, 60, 114);
  // Keep inner circular opening completely airy up to arch soffit too
  for (let y = 58; y <= 114; y += 1) {
    const ny = (y - ringCY) / (ryIn - 1);
    for (let x = 38; x <= 110; x += 1) {
      const nx = (x - cx) / (rxIn - 1);
      if (nx * nx + ny * ny < 1.0) {
        g.clearBox(x, y, cz - 14, x, y, cz + 14);
      }
    }
  }

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_plaza_terrace`,
      minX: -1.4,
      maxX: 1.4,
      minZ: -1.8,
      maxZ: 1.6,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_portal_threshold`,
      minX: -0.9,
      maxX: 0.9,
      minZ: -0.8,
      maxZ: 0.8,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_front_stair_landing`,
      minX: -1.35,
      maxX: 1.35,
      minZ: 1.6,
      maxZ: 2.5,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_rear_exit_landing`,
      minX: -1.2,
      maxX: 1.2,
      minZ: -2.4,
      maxZ: -1.8,
      topY: 0.25,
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
  return finishSkyRuinHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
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
  name: '星陨古环传送门遗迹',
  nameEn: 'Fallen Starfall Waygate Arch',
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
