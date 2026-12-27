/**
 * @file src/content/packs/buildings_civic/desert_canyon_monuments/des_stepped_sandstone_ziggurat_shrine.js
 * Stepped Sandstone Ziggurat Shrine (`terracotta_canyon`, `amber_canyon_badlands`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 5.60m H x 6.40m D -> 128 x 112 x 128 voxels):
 * - Three-tiered battered ochre-sandstone & burnt terracotta ancient desert ziggurat
 *   articulated with deeply recessed vertical pilasters, turquoise-glazed frieze mosaics
 *   & stepped desert battlements across all four elevations
 * - Wide unobstructed ceremonial front stairway (+Z, 24 vox / 1.20m clear width) with
 *   massive stepped cheek balustrades climbing to Tier 1, Tier 2 & Tier 3 sanctum deck
 * - Four lower + four upper corner gilded bronze obelisk finials (`brass`)
 * - Top-terrace open-sky sun-altar with brass compass inlay, curved bronze cradle talons
 *   & glowing amber faceted `emissive_rune` focus crystal crowned at exact 5.60m
 * - Dry terracotta incense braziers (ash & resin cones, zero static water/oil/magma)
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  agedBronzeColor,
  canyonSandColor,
  drawBrazier,
  drawCrystalSpire,
  drawLine6,
  drawObelisk,
  drawSandDrift,
  finishDesertHandle,
  gildedBrassColor,
  pinFootprintBounds,
  turquoiseGlazeColor,
} from './desert_helpers.js';

export const entryId = 'des_stepped_sandstone_ziggurat_shrine';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'terracotta_canyon';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'commonwealth_copperanvil';
export const DOOR_CLEAR_WIDTH_M = 1.2; // 24 voxels clear ceremonial stair & upper portal
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'tile',
  'glaze',
  'sand',
  'brass',
  'iron',
  'emissive_rune',
]);

function buildGrid() {
  const dimX = 136;
  const dimY = 120;
  const dimZ = 136;
  const cx = 68;
  const cz = 68;

  // Target exact occupied bounds: 128 x 112 x 128 voxels = 6.40m W x 5.60m H x 6.40m D
  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 131;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const ochreAshlarXY = (x, y, z) => {
    const base = dressedBlockColor(x, y, z, {
      baseHex: 0xd19856,
      plane: 'xy',
      courseH: 5,
      blockW: 10,
      mortarHex: 0x875a2f,
      variation: 0.08,
      seed: 201,
    });
    const band = Math.sin(y * 0.16) * 0.08;
    return shadeColorHex(base, 1 + band);
  };
  const ochreAshlarZY = (x, y, z) => {
    const base = dressedBlockColor(x, y, z, {
      baseHex: 0xc9904e,
      plane: 'zy',
      courseH: 5,
      blockW: 10,
      mortarHex: 0x7e532b,
      variation: 0.08,
      seed: 207,
    });
    const band = Math.sin(y * 0.16) * 0.08;
    return shadeColorHex(base, 1 + band);
  };
  const ochreFloorXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd8a363,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x916438,
    variation: 0.07,
    seed: 211,
  });
  const terracottaXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xa84b30,
    plane: 'xy',
    courseH: 4,
    blockW: 8,
    mortarHex: 0x672919,
    variation: 0.08,
    seed: 223,
  });
  const terracottaZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x9f452b,
    plane: 'zy',
    courseH: 4,
    blockW: 8,
    mortarHex: 0x612617,
    variation: 0.08,
    seed: 227,
  });
  const sunAdobe = (x, y, z) => {
    const w = Math.sin(x * 0.15 + z * 0.17 + y * 0.09) * 0.5 + 0.5;
    return lerpColorHex(0xb87643, 0xd49c66, w * 0.65 + 0.18);
  };
  const canyonBedrock = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x8e5936,
    plane: 'xy',
    courseH: 5,
    blockW: 9,
    mortarHex: 0x57341e,
    variation: 0.09,
    seed: 233,
  });
  const dryTerracottaBrazier = (x, y, z) => lerpColorHex(0x9b452c, 0xc26542, Math.sin(x * 0.25 + y * 0.3 + z * 0.25) * 0.5 + 0.5);
  const forgedIron = 0x3b3533;

  // Helper to sculpt a battered terraced ziggurat tier with recessed vertical pilasters
  const buildTier = (halfBase, y0, y1, opts = {}) => {
    const {
      batter = 4,
      bodyPrimary = 'ashlar',
      buttressPeriod = 10,
      hasGlazeFrieze = true,
    } = opts;
    for (let y = y0; y <= y1; y += 1) {
      const t = (y - y0) / Math.max(1, y1 - y0);
      const half = Math.round(halfBase - t * batter);
      const isSockle = y <= y0 + 4;
      const isTerraBand = (y >= y1 - 5 && y <= y1 - 4);
      const isGlazeBand = hasGlazeFrieze && (y === y1 - 3 || y === y1 - 2);
      const isCap = y >= y1 - 1;

      for (let dz = -half; dz <= half; dz += 1) {
        for (let dx = -half; dx <= half; dx += 1) {
          const adx = Math.abs(dx);
          const adz = Math.abs(dz);
          const onRim = adx >= half - 1 || adz >= half - 1;
          const onTop = y >= y1 - 1;
          if (!onRim && !onTop) continue;

          const x = cx + dx;
          const z = cz + dz;

          // Recessed vertical buttress shadow flutes along faces (skipping corners)
          const alongFace = adx > adz ? dz : dx;
          const inRecess = !isSockle && !isCap && !isGlazeBand && !isTerraBand
            && adx < half - 3 && adz < half - 3
            ? false
            : (Math.abs(alongFace) % buttressPeriod >= buttressPeriod - 4 && Math.abs(alongFace) < half - 6);

          if (inRecess && (adx === half || adz === half)) continue;

          if (isTopFace(y, y1)) {
            g.set(x, y, z, ochreFloorXZ(x, y, z), 'ashlar');
          } else if (isSockle) {
            g.set(x, y, z, canyonBedrock(x, y, z), 'stone');
          } else if (isGlazeBand) {
            const tileDot = ((adx + adz) % 4 === 0 || (adx + adz) % 4 === 1);
            g.set(x, y, z, tileDot ? turquoiseGlazeColor(x, y, z, 'wave') : terracottaXY(x, y, z), tileDot ? 'glaze' : 'tile');
          } else if (isTerraBand) {
            g.set(x, y, z, adx > adz ? terracottaZY(x, y, z) : terracottaXY(x, y, z), 'tile');
          } else if (inRecess) {
            g.set(x, y, z, sunAdobe(x, y, z), 'plaster');
          } else if (bodyPrimary === 'tile') {
            g.set(x, y, z, adx > adz ? terracottaZY(x, y, z) : terracottaXY(x, y, z), 'tile');
          } else {
            g.set(x, y, z, adx > adz ? ochreAshlarZY(x, y, z) : ochreAshlarXY(x, y, z), 'ashlar');
          }
        }
      }
    }

    // Stepped merlon parapet battlements around top rim
    const topHalf = halfBase - batter;
    for (let p = -topHalf + 4; p <= topHalf - 4; p += 8) {
      // Leave +Z center clear for monumental ceremonial stair
      const skipFront = Math.abs(p) <= 13;
      const merlonMat = 'tile';
      if (!skipFront) {
        g.box(cx + p - 2, y1 + 1, cz + topHalf - 2, cx + p + 2, y1 + 2, cz + topHalf, terracottaXY, merlonMat);
        g.box(cx + p - 1, y1 + 3, cz + topHalf - 2, cx + p + 1, y1 + 3, cz + topHalf, ochreAshlarXY, 'ashlar');
      }
      g.box(cx + p - 2, y1 + 1, cz - topHalf, cx + p + 2, y1 + 2, cz - topHalf + 2, terracottaXY, merlonMat);
      g.box(cx + p - 1, y1 + 3, cz - topHalf, cx + p + 1, y1 + 3, cz - topHalf + 2, ochreAshlarXY, 'ashlar');

      g.box(cx - topHalf, y1 + 1, cz + p - 2, cx - topHalf + 2, y1 + 2, cz + p + 2, terracottaZY, merlonMat);
      g.box(cx - topHalf, y1 + 3, cz + p - 1, cx - topHalf + 2, y1 + 3, cz + p + 1, ochreAshlarZY, 'ashlar');
      g.box(cx + topHalf - 2, y1 + 1, cz + p - 2, cx + topHalf, y1 + 2, cz + p + 2, terracottaZY, merlonMat);
      g.box(cx + topHalf - 2, y1 + 3, cz + p - 1, cx + topHalf, y1 + 3, cz + p + 1, ochreAshlarZY, 'ashlar');
    }
  };

  function isTopFace(y, y1) {
    return y === y1;
  }

  // ---------------------------------------------------------------------------
  // 1. Desert Bedrock Plinth & Wind-Scoured Courtyard Apron (y = 0..3)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      if (dx + dz > 116) continue;
      if (dx <= 58 && dz <= 58) {
        g.set(x, 0, z, canyonBedrock(x, 0, z), 'stone');
        g.set(x, 1, z, canyonBedrock(x, 1, z), 'stone');
        g.set(x, 2, z, ochreFloorXZ(x, 2, z), 'ashlar');
      } else {
        g.set(x, 0, z, canyonBedrock(x, 0, z), 'stone');
        g.set(x, 1, z, canyonSandColor(x, 1, z, 19), 'sand');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, canyonBedrock, 'stone');

  // ---------------------------------------------------------------------------
  // 2. Three Stepped Ziggurat Tiers (y = 2..78)
  // ---------------------------------------------------------------------------
  buildTier(54, 2, 30, { batter: 4, bodyPrimary: 'ashlar', buttressPeriod: 12, hasGlazeFrieze: true });
  buildTier(38, 30, 56, { batter: 3, bodyPrimary: 'tile', buttressPeriod: 10, hasGlazeFrieze: true });
  buildTier(23, 56, 78, { batter: 2, bodyPrimary: 'ashlar', buttressPeriod: 8, hasGlazeFrieze: true });

  // Turquoise & brass mosaic border inlay across Tier 1, Tier 2, Tier 3 walkable decks
  const inlayBorder = (half, y) => {
    for (let i = -half; i <= half; i += 1) {
      for (const s of [-half, half]) {
        g.set(cx + i, y, cz + s, turquoiseGlazeColor(cx + i, y, cz + s, 'mosaic'), 'glaze');
        g.set(cx + s, y, cz + i, turquoiseGlazeColor(cx + s, y, cz + i, 'mosaic'), 'glaze');
      }
    }
  };
  inlayBorder(45, 30);
  inlayBorder(30, 56);
  inlayBorder(17, 78);

  // Recessed glazed offering alcoves on West (-X), East (+X), and North (-Z) faces
  const carveAlcove = (face, halfWall, y0, y1, wHalf) => {
    for (let y = y0 - 1; y <= y1 + 1; y += 1) {
      for (let u = -wHalf - 2; u <= wHalf + 2; u += 1) {
        for (let d = 0; d <= 3; d += 1) {
          let wx = cx;
          let wz = cz;
          if (face === 'nz') { wx = cx + u; wz = cz - halfWall + d; }
          if (face === 'nx') { wx = cx - halfWall + d; wz = cz + u; }
          if (face === 'px') { wx = cx + halfWall - d; wz = cz + u; }
          g.set(wx, y, wz, face === 'nz' ? ochreAshlarXY(wx, y, wz) : ochreAshlarZY(wx, y, wz), 'ashlar');
        }
      }
    }
    for (let y = y0; y <= y1; y += 1) {
      for (let u = -wHalf; u <= wHalf; u += 1) {
        const isArch = y > y1 - 5 && (u * u + (y - (y1 - 5)) * (y - (y1 - 5)) * 0.8 > wHalf * wHalf);
        if (isArch) continue;
        for (let d = 0; d <= 2; d += 1) {
          let wx = cx;
          let wz = cz;
          if (face === 'nz') { wx = cx + u; wz = cz - halfWall + d; }
          if (face === 'nx') { wx = cx - halfWall + d; wz = cz + u; }
          if (face === 'px') { wx = cx + halfWall - d; wz = cz + u; }
          if (d < 2) {
            g.clear(wx, y, wz);
          } else {
            const isSun = Math.abs(u) <= 1 && Math.abs(y - Math.round((y0 + y1) * 0.5)) <= 2;
            g.set(
              wx,
              y,
              wz,
              isSun ? gildedBrassColor(wx, y, wz) : turquoiseGlazeColor(wx, y, wz, 'cobalt'),
              isSun ? 'brass' : 'glaze'
            );
          }
        }
      }
    }
    // Flanking gilded bronze half-pilasters
    for (const sgn of [-1, 1]) {
      const u = sgn * (wHalf + 1);
      for (let y = y0; y <= y1 - 2; y += 1) {
        if (face === 'nz') g.set(cx + u, y, cz - halfWall, gildedBrassColor(cx + u, y, cz - halfWall), 'brass');
        if (face === 'nx') g.set(cx - halfWall, y, cz + u, gildedBrassColor(cx - halfWall, y, cz + u), 'brass');
        if (face === 'px') g.set(cx + halfWall, y, cz + u, gildedBrassColor(cx + halfWall, y, cz + u), 'brass');
      }
    }
  };
  carveAlcove('nz', 52, 8, 23, 6);
  carveAlcove('nx', 52, 8, 23, 6);
  carveAlcove('px', 52, 8, 23, 6);
  carveAlcove('nz', 36, 35, 49, 5);
  carveAlcove('nx', 36, 35, 49, 5);
  carveAlcove('px', 36, 35, 49, 5);

  // Rear North (-Z) miniature offering step pedestal so back feels storied
  g.box(cx - 10, 2, cz - 58, cx + 10, 5, cz - 52, ochreAshlarXY, 'ashlar');
  g.box(cx - 6, 6, cz - 56, cx + 6, 8, cz - 52, terracottaXY, 'tile');
  g.box(cx - 2, 9, cz - 55, cx + 2, 12, cz - 53, gildedBrassColor, 'brass');

  // ---------------------------------------------------------------------------
  // 3. Corner Gilded Bronze Obelisk Finials (4 Lower + 4 Upper)
  // ---------------------------------------------------------------------------
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      // Lower Tier 1 corner obelisks (resting on protruding plinth corners, y = 30..57)
      drawObelisk(g, cx + sx * 46, cz + sz * 46, 30, 15, 3, {
        shaftMat: 'ashlar',
        bandMat: 'tile',
        capMat: 'brass',
        shaftColor: ochreAshlarXY,
        bandColor: 0xa84b30,
        capColor: gildedBrassColor,
      });
      // Upper Tier 2 corner obelisks (y = 56..80)
      drawObelisk(g, cx + sx * 32, cz + sz * 32, 56, 13, 3, {
        shaftMat: 'tile',
        bandMat: 'ashlar',
        capMat: 'brass',
        shaftColor: terracottaXY,
        bandColor: 0xd19856,
        capColor: gildedBrassColor,
      });
      // Upper Tier 3 subtle bronze solar horns (y = 78..89)
      drawLine6(g, cx + sx * 19, 78, cz + sz * 19, cx + sx * 21, 86, cz + sz * 21, agedBronzeColor, 'brass', 1.3);
      drawLine6(g, cx + sx * 21, 86, cz + sz * 21, cx + sx * 19, 90, cz + sz * 19, gildedBrassColor, 'brass', 1.05);
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Wide Ceremonial Front Stairway (+Z, 24 voxels = 1.20m clear width!)
  // ---------------------------------------------------------------------------
  const stairHalfClear = 12; // x = 56..80 -> 1.20m clear between balustrades!
  const buildFlight = (zBot, zTop, yBot, yTop) => {
    const steps = yTop - yBot;
    const run = zBot - zTop;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / Math.max(1, steps);
      const zStep = Math.round(zBot - t * run);
      const yStep = yBot + s;
      // Wide solid stepped tread block supported all way to zTop
      g.box(cx - stairHalfClear, Math.max(2, yBot), zTop, cx + stairHalfClear, yStep, zStep, (x, y, z) => (y === yStep ? ochreFloorXZ(x, y, z) : ochreAshlarXY(x, y, z)), 'ashlar');
      // Subtle turquoise stair runner center accent every 4 steps
      if (s % 2 === 0) {
        g.box(cx - 2, yStep, zStep - 1, cx + 2, yStep, zStep, (x, y, z) => turquoiseGlazeColor(x, y, z, 'wave'), 'glaze');
      }
      // Battered stepped cheek balustrades framing both sides of the stair
      for (const sgn of [-1, 1]) {
        const bx = cx + sgn * (stairHalfClear + 2);
        const railY = yStep + 4;
        g.box(bx - 1, Math.max(2, yBot), zStep - 1, bx + 1, railY, zStep + 1, terracottaZY, 'tile');
        if (s % 3 === 0) {
          g.box(bx - 1, railY + 1, zStep - 1, bx + 1, railY + 1, zStep + 1, gildedBrassColor, 'brass');
        }
      }
    }
    // Lower balustrade terminal piers with gilded caps
    for (const sgn of [-1, 1]) {
      const bx = cx + sgn * (stairHalfClear + 2);
      g.box(bx - 2, Math.max(2, yBot), zBot - 1, bx + 2, yBot + 7, zBot + 3, ochreAshlarXY, 'ashlar');
      g.box(bx - 2, yBot + 8, zBot - 1, bx + 2, yBot + 9, zBot + 3, gildedBrassColor, 'brass');
    }
  };
  // Flight 1: Courtyard apron (z=124, y=2) -> Tier 1 deck (z=98, y=30)
  buildFlight(124, 98, 2, 30);
  // Flight 2: Tier 1 deck (z=108? No, start cleanly on Tier 1 outer front z=110->92 -> tier2!)
  // Wait — ensure Flights align with each landing without cutting out below:
  buildFlight(106, 86, 30, 56);
  buildFlight(96, 79, 56, 78);

  // Re-clear clean unobstructed headroom directly above every stair step
  for (let z = 82; z <= 126; z += 1) {
    const stairY = z > 106
      ? 2 + Math.round(((124 - z) / 26) * 28)
      : z > 96
        ? 30 + Math.round(((106 - z) / 20) * 26)
        : 56 + Math.round(((96 - z) / 17) * 22);
    g.clearBox(cx - 11, stairY + 1, z, cx + 11, stairY + 26, z);
  }
  // Ensure Tier 3 upper portal flank jambs frame the stair entry cleanly
  for (const sgn of [-1, 1]) {
    g.box(cx + sgn * 14, 78, cz + 18, cx + sgn * 17, 90, cz + 21, ochreAshlarXY, 'ashlar');
    g.box(cx + sgn * 14, 91, cz + 18, cx + sgn * 17, 92, cz + 21, gildedBrassColor, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 5. Top-Terrace Sun-Altar & Glowing Amber Focus Crystal (y = 78..111 -> 5.60m!)
  // ---------------------------------------------------------------------------
  // Stepped octagonal altar dais with inlaid brass sun rays
  for (let y = 78; y <= 84; y += 1) {
    const rad = y <= 80 ? 11 : y <= 82 ? 9 : 7;
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
        if (oct > rad) continue;
        const isRay = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1);
        const col = y === 84 && isRay
          ? gildedBrassColor(cx + dx, y, cz + dz)
          : y % 2 === 0
            ? ochreFloorXZ(cx + dx, y, cz + dz)
            : turquoiseGlazeColor(cx + dx, y, cz + dz, 'mosaic');
        const mat = y === 84 && isRay ? 'brass' : y % 2 === 0 ? 'ashlar' : 'glaze';
        g.set(cx + dx, y, cz + dz, col, mat);
      }
    }
  }
  // Heavy sculpted forged-bronze socket collar holding crystal base solidly grounded
  g.box(cx - 4, 85, cz - 4, cx + 4, 88, cz + 4, agedBronzeColor, 'brass');
  g.box(cx - 5, 86, cz - 5, cx + 5, 87, cz + 5, forgedIron, 'iron');

  // Four curved cradling brass talons hugging the amber crystal flanks
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      drawLine6(g, cx + sx * 4, 86, cz + sz * 4, cx + sx * 7, 94, cz + sz * 7, agedBronzeColor, 'brass', 1.15);
      drawLine6(g, cx + sx * 7, 94, cz + sz * 7, cx + sx * 5, 102, cz + sz * 5, gildedBrassColor, 'brass', 0.95);
    }
  }

  // Faceted glowing amber `emissive_rune` focus crystal crowned at EXACT y = 111 (5.60m!)
  drawCrystalSpire(g, {
    cx,
    cz,
    y0: 87,
    y1: 111,
    baseRadius: 3.4,
    midRadius: 5.2,
    tipRadius: 1.0,
    deepHex: 0xc24c10,
    midHex: 0xf79b22,
    highHex: 0xffe885,
    matKey: 'emissive_rune',
    rotOffset: Math.PI / 6,
  });

  // ---------------------------------------------------------------------------
  // 6. Dry Terracotta Incense Braziers & Canyon Sandbank Drifts
  // ---------------------------------------------------------------------------
  // Top-terrace dry terracotta incense braziers framing the sun-altar
  for (const sgn of [-1, 1]) {
    drawBrazier(g, cx + sgn * 13, cz - 7, 79, {
      pedestalH: 4,
      bowlRadius: 3.5,
      lit: false,
      dryIncense: true,
      bodyMat: 'tile',
      bodyColor: dryTerracottaBrazier,
      rimMat: 'brass',
      rimColor: agedBronzeColor(0, 0, 0, 0.1),
    });
  }
  // Foot-of-stair dry terracotta incense braziers
  for (const sgn of [-1, 1]) {
    drawBrazier(g, cx + sgn * 23, 123, 2, {
      pedestalH: 7,
      bowlRadius: 4.1,
      lit: false,
      dryIncense: true,
      bodyMat: 'tile',
      bodyColor: dryTerracottaBrazier,
      rimMat: 'iron',
      rimColor: forgedIron,
    });
  }

  // Sweeping golden canyon sandbanks strictly inside [xMin..xMax, zMin..zMax]
  const sandBounds = { xMin, xMax, zMin, zMax };
  drawSandDrift(g, 19, 114, 18, 16, 8, 0, 0.7, -0.7, 31, sandBounds);
  drawSandDrift(g, 117, 115, 16, 16, 7, 0, -0.7, -0.7, 37, sandBounds);
  drawSandDrift(g, 19, 22, 18, 17, 9, 0, 0.8, 0.6, 41, sandBounds);
  drawSandDrift(g, 117, 20, 17, 17, 8, 0, -0.8, 0.6, 59, sandBounds);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_front_stair`,
      minX: -0.6,
      maxX: 0.6,
      minZ: 1.5,
      maxZ: 2.8,
      topY: 1.5,
      bottomY: 0.15,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_tier1_deck`,
      minX: -2.4,
      maxX: 2.4,
      minZ: -2.4,
      maxZ: 2.4,
      topY: 1.55,
      bottomY: 0.15,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_tier2_deck`,
      minX: -1.65,
      maxX: 1.65,
      minZ: -1.65,
      maxZ: 1.65,
      topY: 2.85,
      bottomY: 1.55,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_tier3_sanctum_deck`,
      minX: -1.0,
      maxX: 1.0,
      minZ: -1.0,
      maxZ: 1.0,
      topY: 3.95,
      bottomY: 2.85,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_sun_altar_plinth`,
      minX: -0.45,
      maxX: 0.45,
      minZ: -0.45,
      maxZ: 0.45,
      topY: 4.25,
      bottomY: 3.95,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'brass',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishDesertHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    forbidStaticWater,
    heightGroundShade: 0.11,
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
  name: '阶梯砂岩金字神庙圣坛',
  nameEn: 'Stepped Sandstone Ziggurat Shrine',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  doorClearWidthM: DOOR_CLEAR_WIDTH_M,
  forbidStaticWater,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
