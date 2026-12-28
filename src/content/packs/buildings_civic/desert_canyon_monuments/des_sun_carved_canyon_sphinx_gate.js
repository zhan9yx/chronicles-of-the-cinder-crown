/**
 * @file src/content/packs/buildings_civic/desert_canyon_monuments/des_sun_carved_canyon_sphinx_gate.js
 * Sun-Carved Canyon Sphinx Gate (`terracotta_canyon`, `amber_canyon_badlands`, `neutral_steppe_nomad_khanate`).
 *
 * Sculpted at VS = 0.05m (6.60m W x 5.80m H x 4.80m D -> 132 x 116 x 96 voxels):
 * - Twin battered weathered ochre-sandstone guardian pylons with recessed turquoise-glazed niches
 * - Twin crouching carved sandstone sphinx guardians flanking the +Z canyon approach
 *   (extended leonine paws, broad chest pectorals, striped nemes headdresses & noble faces)
 * - Monumental sun-disc carved archway (30-vox / 1.50m clear span >= 1.40m, 2.60m clear height)
 *   with coffered cobalt-turquoise barrel vault and projecting winged solar-disc crest
 * - Turquoise-glazed stepped chevron frieze lintel & flared cavetto reed cornices
 * - Twin approach bronze flame-braziers + rooftop pylon flame-braziers (`emissive_rune`)
 * - Asymmetric drifted golden canyon sandbanks sweeping along the lower plinth & guardian paws
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  agedBronzeColor,
  canyonSandColor,
  clamp,
  drawBrazier,
  drawLine6,
  drawSandDrift,
  finishDesertHandle,
  gildedBrassColor,
  pinFootprintBounds,
  turquoiseGlazeColor,
} from './desert_helpers.js';

export const entryId = 'des_sun_carved_canyon_sphinx_gate';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'terracotta_canyon';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const DOOR_CLEAR_WIDTH_M = 1.5; // 30 voxels clear tunnel archway
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'glaze',
  'sand',
  'brass',
  'iron',
  'timber',
  'emissive_rune',
]);

function buildGrid() {
  const dimX = 140;
  const dimY = 124;
  const dimZ = 104;
  const cx = 70;
  const cz = 52;

  // Target exact occupied bounds: 132 x 116 x 96 voxels = 6.60m W x 5.80m H x 4.80m D
  const xMin = 4;
  const xMax = 135;
  const zMin = 4;
  const zMax = 99;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const sandstoneXY = (x, y, z) => {
    const base = dressedBlockColor(x, y, z, {
      baseHex: 0xcf9552,
      plane: 'xy',
      courseH: 8,
      blockW: 16,
      mortarHex: 0x87582e,
      variation: 0.08,
      seed: 101,
    });
    const band = Math.floor(y / 8) % 3;
    return band === 0 ? lerpColorHex(base, 0xe0b575, 0.12) : band === 2 ? shadeColorHex(base, 0.93) : base;
  };
  const sandstoneZY = (x, y, z) => {
    const base = dressedBlockColor(x, y, z, {
      baseHex: 0xc78d4a,
      plane: 'zy',
      courseH: 8,
      blockW: 16,
      mortarHex: 0x7e522b,
      variation: 0.08,
      seed: 109,
    });
    const band = Math.floor(y / 8) % 3;
    return band === 0 ? lerpColorHex(base, 0xd9ae6e, 0.12) : band === 2 ? shadeColorHex(base, 0.93) : base;
  };
  const sandstoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd49f5d,
    plane: 'xz',
    blockW: 12,
    blockD: 12,
    mortarHex: 0x8e6135,
    variation: 0.08,
    seed: 113,
  });
  const bedrockStone = (x, y, z) => {
    const base = dressedBlockColor(x, y, z, {
      baseHex: 0x9b643b,
      plane: 'xy',
      courseH: 7,
      blockW: 14,
      mortarHex: 0x613a21,
      variation: 0.09,
      seed: 127,
    });
    const patch = ((Math.floor(x / 6) + Math.floor(y / 5) + Math.floor(z / 6)) & 1);
    return patch ? shadeColorHex(base, 0.92) : base;
  };
  const terracottaBand = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xa64a2e,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x682918,
    variation: 0.07,
    seed: 131,
  });
  const carvedSphinxStone = (x, y, z) => {
    const strata = Math.floor(y / 5) % 4;
    const base = strata === 0 ? 0xd9ab68 : strata === 2 ? 0xc08241 : 0xcf9452;
    return y < 12 ? shadeColorHex(base, 0.88) : base;
  };
  const darkCedar = (x, y, z) => {
    const gr = Math.sin(x * 0.35 + z * 0.35 + y * 0.08) * 0.5 + 0.5;
    return lerpColorHex(0x4f2e19, 0x7b4c2a, gr * 0.72 + 0.18);
  };
  const forgedIron = 0x383230;

  // ---------------------------------------------------------------------------
  // 1. Canyon Rock Foundation & Ceremonial Flagstone Causeway (y = 0..6)
  // ---------------------------------------------------------------------------
  const floorTopY = 5; // 0.30m top surface
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      const cornerCut = dx + dz > 106;
      if (cornerCut) continue;

      const onRoad = dx <= 22;
      const onPylonBase = dx <= 58 && dz <= 36;
      const onSphinxDeck = dx >= 16 && dx <= 54 && z >= 60 && z <= 97;

      if (onRoad) {
        const border = dx >= 19;
        for (let y = 0; y <= floorTopY; y += 1) {
          g.set(x, y, z, y === floorTopY ? (border ? terracottaBand(x, y, z) : sandstoneXZ(x, y, z)) : bedrockStone(x, y, z), y === floorTopY ? (border ? 'tile' : 'ashlar') : 'stone');
        }
        // Subtle inlaid turquoise runner stripe along approach
        if (dx === 15 || dx === 16) {
          g.set(x, floorTopY, z, turquoiseGlazeColor(x, floorTopY, z, 'mosaic'), 'glaze');
        }
      } else if (onPylonBase || onSphinxDeck) {
        for (let y = 0; y <= 4; y += 1) {
          g.set(x, y, z, y === 4 ? sandstoneXZ(x, y, z) : bedrockStone(x, y, z), y === 4 ? 'ashlar' : 'stone');
        }
      } else {
        g.set(x, 0, z, bedrockStone(x, 0, z), 'stone');
        g.set(x, 1, z, canyonSandColor(x, 1, z, 23), 'sand');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, bedrockStone, 'stone');

  // ---------------------------------------------------------------------------
  // 2. Twin Battered Ochre-Sandstone Guardian Pylons (y = 5..86)
  // ---------------------------------------------------------------------------
  const pylonTopY = 86;
  const pylonCenters = [cx - 38, cx + 38]; // x = 32 & 108

  for (const sgn of [-1, 1]) {
    const pxCenter = cx + sgn * 38;
    for (let y = 5; y <= pylonTopY; y += 1) {
      const t = (y - 5) / (pylonTopY - 5);
      // Battered inward walls widening again at the flared cavetto cornice
      const flare = y >= 78 ? Math.pow((y - 78) / 8, 1.35) * 4.5 : 0;
      const halfW = Math.round(20 - t * 4.5 + flare);
      const halfD = Math.round(27 - t * 5.0 + flare);
      const isBaseSockle = y <= 11;
      const isTerraBand = (y >= 26 && y <= 28) || (y >= 54 && y <= 56) || (y >= 76 && y <= 77);
      const isCorniceReed = y >= 79 && y <= 84;

      for (let dz = -halfD; dz <= halfD; dz += 1) {
        for (let dx = -halfW; dx <= halfW; dx += 1) {
          const x = pxCenter + dx;
          const z = cz + dz;
          // Keep doorway passage completely open
          if (Math.abs(x - cx) <= 14) continue;
          const onOuter = Math.abs(dx) >= halfW - 1 || Math.abs(dz) >= halfD - 1;
          const onCorner = Math.abs(dx) >= halfW - 2 && Math.abs(dz) >= halfD - 2;
          if (!onOuter && y < 84) continue; // hollow inner shell saves vertices, solid top deck

          let col;
          let mat = 'ashlar';
          if (isBaseSockle) {
            col = bedrockStone(x, y, z);
            mat = 'stone';
          } else if (isCorniceReed) {
            const reedPos = (Math.abs(dx) === halfW || Math.abs(dx) === halfW - 1 ? z : x) % 4;
            if (reedPos === 0) {
              col = turquoiseGlazeColor(x, y, z, 'wave');
              mat = 'glaze';
            } else if (reedPos === 2) {
              col = terracottaBand(x, y, z);
              mat = 'tile';
            } else {
              col = sandstoneXY(x, y, z);
              mat = 'ashlar';
            }
          } else if (y === 85 || y === 86) {
            col = y === 86 ? sandstoneXZ(x, y, z) : gildedBrassColor(x, y, z);
            mat = y === 86 ? 'ashlar' : 'brass';
          } else if (isTerraBand) {
            col = terracottaBand(x, y, z);
            mat = 'tile';
          } else if (onCorner && y % 2 === 0) {
            col = shadeColorHex(sandstoneXY(x, y, z), 0.88);
            mat = 'stone';
          } else {
            col = Math.abs(dx) >= halfW - 1 ? sandstoneZY(x, y, z) : sandstoneXY(x, y, z);
          }
          g.set(x, y, z, col, mat);
        }
      }
    }

    // Solid interior floor cap inside top deck so nothing opens down
    g.box(pxCenter - 16, 84, cz - 23, pxCenter + 16, 86, cz + 23, sandstoneXZ, 'ashlar');
    // Outer wall vertical torus bead molding framing front/rear faces
    for (let y = 11; y <= 78; y += 1) {
      const t = (y - 5) / (pylonTopY - 5);
      const halfW = Math.round(20 - t * 4.5);
      const halfD = Math.round(27 - t * 5.0);
      for (const faceZ of [cz - halfD, cz + halfD]) {
        g.set(pxCenter - halfW + 1, y, faceZ, agedBronzeColor(pxCenter - halfW + 1, y, faceZ, 0.25), 'brass');
        g.set(pxCenter + halfW - 1, y, faceZ, agedBronzeColor(pxCenter + halfW - 1, y, faceZ, 0.25), 'brass');
      }
    }

    // Deeply recessed turquoise-glazed blind lancet niche on outer side (-X/+X)
    const sideX = sgn < 0 ? pxCenter - 20 : pxCenter + 20;
    const stepIn = sgn < 0 ? 1 : -1;
    for (let y = 28; y <= 69; y += 1) {
      const t = (y - 5) / (pylonTopY - 5);
      const halfW = Math.round(20 - t * 4.5);
      const wallX = pxCenter + sgn * halfW;
      // First anchor solid backing frame & rear slab strictly into the pylon shell
      g.box(
        Math.min(wallX, wallX + stepIn * 3),
        y,
        cz - 9,
        Math.max(wallX, wallX + stepIn * 3),
        y,
        cz + 9,
        sandstoneZY,
        'ashlar'
      );
      if (y === 28 || y === 69) continue;
      for (let dz = -7; dz <= 7; dz += 1) {
        const isArchTop = y > 58 && (dz * dz + (y - 58) * (y - 58) * 0.55 > 49);
        if (isArchTop) continue;
        g.clear(wallX, y, cz + dz);
        g.clear(wallX + stepIn, y, cz + dz);
        g.set(wallX + stepIn * 2, y, cz + dz, turquoiseGlazeColor(wallX, y, cz + dz, 'cobalt'), 'glaze');
        if (Math.abs(dz) === 7 || y === 29) {
          g.set(wallX, y, cz + dz, terracottaBand(wallX, y, cz + dz), 'tile');
        }
        // Central cedar solar pillar inside niche (grounded into sill & arch top)
        if (Math.abs(dz) <= 1 && y >= 29 && y <= 62) {
          g.set(wallX + stepIn, y, cz + dz, darkCedar(wallX, y, cz + dz), 'timber');
        }
        // Brass solar emblem near arch top
        if (y >= 55 && y <= 60 && Math.abs(dz) <= 2) {
          g.set(wallX + stepIn, y, cz + dz, gildedBrassColor(wallX, y, cz + dz), 'brass');
        }
      }
    }
    // Outer sandstone plinth buttress curb & stepped side pilaster ribs
    g.box(Math.min(sideX, sideX + stepIn * 3), 4, cz - 14, Math.max(sideX, sideX + stepIn * 3), 12, cz + 14, bedrockStone, 'stone');
    for (const pzOff of [-12, 12]) {
      for (let y = 12; y <= 76; y += 1) {
        const t = (y - 5) / (pylonTopY - 5);
        const halfW = Math.round(20 - t * 4.5);
        const wx = pxCenter + sgn * (halfW + 1);
        g.box(wx - (sgn < 0 ? 1 : 0), y, cz + pzOff - 1, wx + (sgn > 0 ? 1 : 0), y, cz + pzOff + 1, sandstoneZY, 'ashlar');
      }
    }

    // Rear (-Z) carved guardian relief wing & offering niche
    for (let y = 30; y <= 64; y += 1) {
      const t = (y - 5) / (pylonTopY - 5);
      const halfD = Math.round(27 - t * 5.0);
      const rearZ = cz - halfD;
      for (let dx = -6; dx <= 6; dx += 1) {
        if (y > 56 && (dx * dx + (y - 56) * (y - 56) * 0.6 > 36)) continue;
        g.clear(pxCenter + dx, y, rearZ);
        g.set(pxCenter + dx, y, rearZ + 1, turquoiseGlazeColor(pxCenter + dx, y, rearZ, 'mosaic'), 'glaze');
        if (Math.abs(dx) <= 2 && y >= 36 && y <= 48 && (y % 4 !== 0)) {
          g.set(pxCenter + dx, y, rearZ, gildedBrassColor(pxCenter + dx, y, rearZ), 'brass');
        }
      }
    }
    // Curled stone lion tail relief climbing rear pylon corner
    const tailBaseX = pxCenter + sgn * 12;
    drawLine6(g, tailBaseX, 12, cz - 26, tailBaseX + sgn * 2, 28, cz - 23, carvedSphinxStone, 'ashlar', 1.4);
    drawLine6(g, tailBaseX + sgn * 2, 28, cz - 23, tailBaseX - sgn * 2, 34, cz - 22, gildedBrassColor, 'brass', 1.6);

    // Parapet stepped merlons crowning pylon deck (y = 87..91)
    for (let m = -14; m <= 14; m += 7) {
      g.box(pxCenter + m - 2, 87, cz - 25, pxCenter + m + 2, 89, cz - 22, terracottaBand, 'tile');
      g.box(pxCenter + m - 1, 90, cz - 25, pxCenter + m + 1, 91, cz - 22, sandstoneXY, 'ashlar');
      g.box(pxCenter + m - 2, 87, cz + 22, pxCenter + m + 2, 89, cz + 25, terracottaBand, 'tile');
      g.box(pxCenter + m - 1, 90, cz + 22, pxCenter + m + 1, 91, cz + 25, sandstoneXY, 'ashlar');
    }
    for (let m = -18; m <= 18; m += 9) {
      const sideOuterX = pxCenter + sgn * 17;
      g.box(sideOuterX - 1, 87, cz + m - 2, sideOuterX + 1, 89, cz + m + 2, terracottaBand, 'tile');
      g.box(sideOuterX - 1, 90, cz + m - 1, sideOuterX + 1, 91, cz + m + 1, sandstoneZY, 'ashlar');
    }

    // Rooftop pylon bronze flame-brazier
    drawBrazier(g, pxCenter, cz, 87, {
      pedestalH: 5,
      bowlRadius: 4.4,
      lit: true,
      bodyMat: 'brass',
      bodyColor: agedBronzeColor,
      rimMat: 'iron',
      rimColor: forgedIron,
      flameH: 7,
    });
  }

  // ---------------------------------------------------------------------------
  // 3. Twin Crouching Sandstone Sphinx Guardian Bodies (+Z Front Approach)
  // ---------------------------------------------------------------------------
  for (const sgn of [-1, 1]) {
    const sx = cx + sgn * 36; // centered directly in front of each pylon
    const zBaseRear = 62;
    const zPawTip = 95;

    // Stepped sphinx guardian plinth slab (y = 5..9)
    g.box(sx - 15, 5, zBaseRear, sx + 15, 8, zPawTip, bedrockStone, 'stone');
    g.box(sx - 14, 9, zBaseRear + 1, sx + 14, 10, zPawTip - 1, sandstoneXZ, 'ashlar');

    // Broad crouching leonine body merging cleanly back into pylon face
    g.ellipsoid(sx, 20, 72, 11.5, 11.0, 14.0, carvedSphinxStone, 'ashlar');
    g.ellipsoid(sx, 24, 79, 9.5, 12.5, 9.0, carvedSphinxStone, 'ashlar'); // proud chest

    // Sculpted flanking haunches
    for (const side of [-1, 1]) {
      g.ellipsoid(sx + side * 8.5, 16, 66, 5.2, 8.0, 9.5, carvedSphinxStone, 'ashlar');
      // Extended leonine forelegs & carved toe paws
      g.box(sx + side * 7 - 3, 11, 76, sx + side * 7 + 3, 18, 89, carvedSphinxStone, 'ashlar');
      g.ellipsoid(sx + side * 7, 13.5, 90.5, 4.2, 3.6, 5.2, carvedSphinxStone, 'ashlar');
      // Toe ridges carved along paw front
      for (let toe = -2; toe <= 2; toe += 2) {
        g.box(sx + side * 7 + toe, 11, 94, sx + side * 7 + toe, 14, 95, shadeColorHex(0xb87b3c, 0.85), 'stone');
      }
      // Upper arm shoulder caps
      g.ellipsoid(sx + side * 8.5, 23, 76, 4.2, 6.2, 5.5, carvedSphinxStone, 'ashlar');
    }

    // Bronze & turquoise royal pectoral collar across chest
    for (let dx = -7; dx <= 7; dx += 1) {
      const collarY = 27 - Math.round(Math.abs(dx) * 0.45);
      const collarZ = 87 - Math.round(Math.abs(dx) * 0.25);
      g.box(sx + dx, collarY, collarZ - 2, sx + dx, collarY + 2, collarZ, dx % 3 === 0 ? gildedBrassColor : (x, y, z) => turquoiseGlazeColor(x, y, z, 'wave'), dx % 3 === 0 ? 'brass' : 'glaze');
    }

    // Nemes headdress & striped mane framing noble sandstone face
    for (let y = 27; y <= 50; y += 1) {
      const t = (y - 27) / 23;
      const hw = t < 0.68 ? 11.5 - t * 1.2 : 10.5 - (t - 0.68) * 14.0;
      const hd = t < 0.68 ? 8.5 : 8.5 - (t - 0.68) * 10.0;
      const stripe = (y % 4 === 0 || y % 4 === 1);
      for (let dz = -Math.ceil(hd); dz <= Math.ceil(hd); dz += 1) {
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
          if ((dx * dx) / (hw * hw) + (dz * dz) / (hd * hd) > 1.0) continue;
          const isFrontFace = dz >= hd - 3.6 && Math.abs(dx) <= 5.8 && y >= 32 && y <= 46;
          if (isFrontFace) continue;
          const px = sx + dx;
          const pz = 77 + dz;
          const useGlaze = stripe && y <= 47 && (Math.abs(dx) >= 5 || y >= 45);
          g.set(px, y, pz, useGlaze ? turquoiseGlazeColor(px, y, pz, 'cobalt') : carvedSphinxStone(px, y, pz), useGlaze ? 'glaze' : 'ashlar');
        }
      }
    }
    // Nemes lappets draping smoothly onto chest shoulders
    for (const side of [-1, 1]) {
      for (let y = 22; y <= 34; y += 1) {
        const stripe = (y % 4 === 0 || y % 4 === 1);
        g.box(sx + side * 7 - 2, y, 81, sx + side * 7 + 2, y, 85, stripe ? (x, yy, z) => turquoiseGlazeColor(x, yy, z, 'cobalt') : carvedSphinxStone, stripe ? 'glaze' : 'ashlar');
      }
    }

    // Carved noble sphinx face (+Z outward)
    g.ellipsoid(sx, 39, 80, 6.2, 7.6, 5.8, carvedSphinxStone, 'ashlar');
    // Prominent brow ridge & gilded cobra uraeus on forehead
    g.box(sx - 5, 42, 84, sx + 5, 43, 86, carvedSphinxStone, 'ashlar');
    drawLine6(g, sx, 44, 86, sx, 51, 86, gildedBrassColor, 'brass', 1.05);
    g.box(sx - 1, 51, 85, sx + 1, 52, 86, gildedBrassColor, 'brass');
    // Recessed shadow eye sockets & gilded nose bridge
    g.box(sx - 4, 40, 84, sx - 2, 41, 85, 0x5c371d, 'stone');
    g.box(sx + 2, 40, 84, sx + 4, 41, 85, 0x5c371d, 'stone');
    g.box(sx - 1, 37, 85, sx + 1, 41, 86, (x, y, z) => lerpColorHex(0xc98d4b, 0xe4ba7a, 0.55), 'ashlar');
    // Serene carved lips & braided royal chin beard strut grounded to chest
    g.box(sx - 2, 34, 84, sx + 2, 35, 85, 0x9c6230, 'stone');
    g.box(sx - 1, 27, 83, sx + 1, 34, 85, agedBronzeColor, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 4. Monumental Sun-Disc Carved Archway & Coffered Turquoise Barrel Vault
  //    CLEAR SPAN: x = 55..84 (30 voxels = 1.50m >= 1.40m!)
  //    CLEAR HEIGHT: y = 6..58 (53 voxels = 2.65m!)
  // ---------------------------------------------------------------------------
  const archSpringY = 43;
  const archRadius = 15; // open x from cx - 15 (55) to cx + 15 (85) -> clear 1.50m!
  const archZ0 = 31;
  const archZ1 = 71;

  // Build massive arch spandrel wall spanning between twin pylons
  for (let z = archZ0; z <= archZ1; z += 1) {
    for (let y = 6; y <= 84; y += 1) {
      for (let x = cx - 22; x <= cx + 22; x += 1) {
        const dx = x - cx;
        const dy = y - archSpringY;
        const inOpening = (y <= archSpringY && Math.abs(dx) < archRadius)
          || (y > archSpringY && dx * dx + dy * dy < archRadius * archRadius);
        if (inOpening) continue;

        const onFace = z <= archZ0 + 2 || z >= archZ1 - 2;
        const onIntrados = (y <= archSpringY && Math.abs(dx) >= archRadius && Math.abs(dx) <= archRadius + 2)
          || (y > archSpringY && dx * dx + dy * dy >= archRadius * archRadius && dx * dx + dy * dy <= (archRadius + 2.4) * (archRadius + 2.4));
        const onTopDeck = y >= 81;
        if (!onFace && !onIntrados && !onTopDeck) continue;

        // Voussoirs radiating around front/rear arch ring
        if (y > archSpringY - 2 && onFace) {
          const r = Math.hypot(dx, dy);
          if (r >= archRadius && r <= archRadius + 5.2) {
            const angIdx = Math.floor((Math.atan2(dy, dx) / Math.PI) * 15);
            const isKey = Math.abs(dx) <= 2 && dy > 0;
            if (isKey) {
              g.set(x, y, z, gildedBrassColor(x, y, z), 'brass');
            } else if (angIdx % 3 === 0) {
              g.set(x, y, z, turquoiseGlazeColor(x, y, z, 'wave'), 'glaze');
            } else if (angIdx % 3 === 1) {
              g.set(x, y, z, terracottaBand(x, y, z), 'tile');
            } else {
              g.set(x, y, z, sandstoneXY(x, y, z), 'ashlar');
            }
            continue;
          }
        }
        // Coffered cobalt-turquoise interior barrel vault
        if (onIntrados && z > archZ0 + 2 && z < archZ1 - 2) {
          const isRib = (z % 8 === 0) || (z % 8 === 1);
          if (isRib) {
            g.set(x, y, z, sandstoneZY(x, y, z), 'ashlar');
          } else {
            g.set(x, y, z, turquoiseGlazeColor(x, y, z, 'cobalt'), 'glaze');
          }
          continue;
        }
        if (onTopDeck) {
          g.set(x, y, z, sandstoneXZ(x, y, z), 'ashlar');
          continue;
        }
        g.set(x, y, z, sandstoneXY(x, y, z), 'ashlar');
      }
    }
  }

  // Explicitly double-verify arch opening & passage walkway are 100% unobstructed air
  for (let z = archZ0; z <= archZ1; z += 1) {
    for (let y = floorTopY + 1; y <= archSpringY; y += 1) {
      g.clearBox(cx - 14, y, z, cx + 14, y, z);
    }
    for (let y = archSpringY + 1; y <= archSpringY + archRadius - 1; y += 1) {
      const dy = y - archSpringY;
      const hw = Math.floor(Math.sqrt(Math.max(0, archRadius * archRadius - dy * dy)) - 0.5);
      if (hw >= 0) g.clearBox(cx - hw, y, z, cx + hw, y, z);
    }
  }
  // Carved timber & iron open arch jamb tie-beams tucked safely outside clear span
  for (const sgn of [-1, 1]) {
    g.box(cx + sgn * 15, floorTopY + 1, archZ0 + 1, cx + sgn * 16, archSpringY - 1, archZ0 + 3, darkCedar, 'timber');
    g.box(cx + sgn * 15, floorTopY + 1, archZ1 - 3, cx + sgn * 16, archSpringY - 1, archZ1 - 1, darkCedar, 'timber');
  }

  // Projecting turquoise-glazed chevron frieze lintel spanning archway (y = 66..84)
  for (let x = cx - 26; x <= cx + 26; x += 1) {
    const ux = Math.abs(x - cx);
    const modX = ux % 8;
    for (let y = 66; y <= 84; y += 1) {
      const modY = Math.abs(y - 75) % 8;
      const chevron = Math.abs(modX - 4) + Math.abs(modY - 4) <= 3;
      const isBorder = y <= 68 || y >= 82;
      const isBoss = !isBorder && (ux % 12 === 0) && Math.abs(y - 75) <= 2 && (Math.abs(y - 75) + (ux % 12 === 0 ? 0 : 1) <= 2);
      for (const zFace of [archZ0 - 1, archZ0, archZ1, archZ1 + 1]) {
        if (isBorder) {
          g.set(x, y, zFace, y === 68 || y === 82 ? gildedBrassColor(x, y, zFace) : terracottaBand(x, y, zFace), y === 68 || y === 82 ? 'brass' : 'tile');
        } else if (isBoss && (zFace === archZ0 - 1 || zFace === archZ1 + 1)) {
          g.set(x, y, zFace, gildedBrassColor(x, y, zFace), 'brass');
        } else {
          g.set(x, y, zFace, chevron ? turquoiseGlazeColor(x, y, zFace, 'wave') : turquoiseGlazeColor(x, y, zFace, 'cobalt'), 'glaze');
        }
      }
      // Dentil blocks under lintel cornice
      if (y === 65 && (modX === 0 || modX === 1)) {
        g.set(x, y, archZ0 - 1, sandstoneXY(x, y, archZ0 - 1), 'ashlar');
        g.set(x, y, archZ1 + 1, sandstoneXY(x, y, archZ1 + 1), 'ashlar');
      }
    }
  }
  // Solid flat lintel top bridge deck (y = 84..86) connecting both pylons cleanly
  g.box(cx - 26, 84, archZ0 - 1, cx + 26, 86, archZ1 + 1, sandstoneXZ, 'ashlar');

  // ---------------------------------------------------------------------------
  // 5. Crowning Winged Sun-Disc Crest (y = 86..115 -> EXACT 5.80m top!)
  // ---------------------------------------------------------------------------
  const discCY = 100;
  const discR = 11.5;

  // Heavy carved sandstone pedestal cradle backing the solar disc
  g.box(cx - 22, 86, cz - 8, cx + 22, 93, cz + 8, sandstoneXY, 'ashlar');
  g.box(cx - 18, 94, cz - 6, cx + 18, 97, cz + 6, terracottaBand, 'tile');

  // Sweeping stepped solar wings extending across pylons
  for (const sgn of [-1, 1]) {
    for (let u = 8; u <= 34; u += 1) {
      const t = (u - 8) / 26;
      const yBot = Math.round(92 + t * 8);
      const yTop = Math.round(108 - t * 2);
      const wx = cx + sgn * u;
      for (let y = yBot; y <= yTop; y += 1) {
        const featherRow = Math.floor((y - yBot) / 3);
        const col = featherRow === 0
          ? gildedBrassColor(wx, y, cz)
          : featherRow % 2 === 1
            ? turquoiseGlazeColor(wx, y, cz, 'wave')
            : terracottaBand(wx, y, cz);
        const mat = featherRow === 0 ? 'brass' : featherRow % 2 === 1 ? 'glaze' : 'tile';
        const hd = t < 0.45 ? 4 : 3;
        for (let z = cz - hd; z <= cz + hd; z += 1) {
          g.set(wx, y, z, col, mat);
        }
      }
    }
    // Rearing bronze uraeus cobra horns flanking the solar disc
    drawLine6(g, cx + sgn * 10, 96, cz, cx + sgn * 15, 108, cz, gildedBrassColor, 'brass', 1.45);
    drawLine6(g, cx + sgn * 15, 108, cz, cx + sgn * 11, 113, cz, gildedBrassColor, 'brass', 1.15);
  }

  // Carved Sun-Disc core (outer brass frame + glowing amber inner solar eye)
  for (let y = 88; y <= 112; y += 1) {
    for (let x = cx - 12; x <= cx + 12; x += 1) {
      const dx = x - cx;
      const dy = y - discCY;
      const d = Math.hypot(dx, dy);
      if (d > discR) continue;
      const hd = d < 6.0 ? 6 : 5;
      for (let z = cz - hd; z <= cz + hd; z += 1) {
        if (d < 5.5 && Math.abs(z - cz) >= 3) {
          g.set(x, y, z, 0xffc64a, 'emissive_rune');
        } else if (d < 8.5 && Math.abs(z - cz) >= 4) {
          g.set(x, y, z, turquoiseGlazeColor(x, y, z, 'wave'), 'glaze');
        } else {
          g.set(x, y, z, gildedBrassColor(x, y, z), 'brass');
        }
      }
    }
  }
  // Exact apex sun-ray crown reaching y = 115 (116 vox = 5.80m!)
  g.box(cx - 2, 111, cz - 3, cx + 2, 115, cz + 3, gildedBrassColor, 'brass');
  g.box(cx - 1, 112, cz - 4, cx + 1, 114, cz + 4, 0xffe285, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 6. Twin Approach Bronze Flame-Braziers (+Z Forecourt) & Canyon Sand Drifts
  // ---------------------------------------------------------------------------
  for (const sgn of [-1, 1]) {
    drawBrazier(g, cx + sgn * 18, 93, floorTopY + 1, {
      pedestalH: 10,
      bowlRadius: 4.3,
      lit: true,
      bodyMat: 'brass',
      bodyColor: agedBronzeColor,
      rimMat: 'iron',
      rimColor: forgedIron,
      flameH: 8,
    });
  }

  // Asymmetric drifted golden canyon sandbanks strictly inside [xMin..xMax, zMin..zMax]
  const sandBounds = { xMin, xMax, zMin, zMax };
  drawSandDrift(g, 19, 78, 17, 19, 9, 0, 0.8, -0.5, 19, sandBounds);
  drawSandDrift(g, 121, 72, 16, 20, 8, 0, -0.8, -0.4, 29, sandBounds);
  drawSandDrift(g, 20, 26, 17, 19, 10, 0, 0.7, 0.7, 37, sandBounds);
  drawSandDrift(g, 120, 24, 16, 18, 9, 0, -0.7, 0.6, 43, sandBounds);
  drawSandDrift(g, 48, 91, 9, 8, 4, 1, 0.4, -0.8, 53, sandBounds);
  drawSandDrift(g, 93, 93, 10, 7, 4, 1, -0.5, -0.7, 61, sandBounds);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_front_causeway`,
      minX: -1.1,
      maxX: 1.1,
      minZ: 1.0,
      maxZ: 2.35,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_arch_passage`,
      minX: -0.75,
      maxX: 0.75,
      minZ: -1.0,
      maxZ: 1.0,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_rear_causeway`,
      minX: -1.1,
      maxX: 1.1,
      minZ: -2.35,
      maxZ: -1.0,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_lintel_bridge`,
      minX: -2.4,
      maxX: 2.4,
      minZ: -0.85,
      maxZ: 0.85,
      topY: 4.35,
      bottomY: 4.1,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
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
  name: '日雕峡谷狮身人面巨门',
  nameEn: 'Sun-Carved Canyon Sphinx Gate',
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
