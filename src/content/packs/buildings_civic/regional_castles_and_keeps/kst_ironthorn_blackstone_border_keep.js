/**
 * @file src/content/packs/buildings_civic/regional_castles_and_keeps/kst_ironthorn_blackstone_border_keep.js
 * Ironthorn Blackstone Border Keep (`alpine_snowpeak`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (7.00m W x 7.20m H x 6.40m D -> 140 x 144 x 128 vox):
 * - Battered dark-granite & iron-plated alpine fortress rising from snow-draped crag plinth
 * - Cantilevered dark-pine timber hoarding gallery with angled knee braces, drop-hatch slots,
 *   thick windward snowdrifts, and 6-connected tapering icicles hanging from underside joists
 * - Raised forged-iron portcullis framing an honest unobstructed portal (1.40m clear width x 2.00m height)
 * - Four asymmetric corner bastions with spiked forged-metal crenellations and blazing
 *   cobalt blue-flame parapet braziers (`emissive_rune`)
 * - Steep frosted-slate keep roof crowned with iron ridge spikes and northwest watchtower peak at 7.20m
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
  drawArrowSlit,
  drawBeam6,
  drawFlameBrazier,
  drawHangingBanner,
  drawIcicle,
  drawLancetWindow,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishCastleHandle,
  hash2,
  hash3,
  makeToneNoise,
  pinFootprintBounds,
  tintHeight,
} from './castle_helpers.js';

export const entryId = 'kst_ironthorn_blackstone_border_keep';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_snowpeak';
export const CANONICAL_SUB_BIOME_ID = 'alpine_frost_ridge';
export const ATLAS_BELT_ID = 'white_horn_range';
export const POLITY_ID = 'marches_ironthorn';
export const DOOR_CLEAR_WIDTH_M = 1.4; // 28 vox unobstructed portcullis gate (X = 60..87)
export const DOOR_CLEAR_HEIGHT_M = 2.0; // 40 vox clear height (Y = 6..45)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'tile',
  'iron',
  'forged_metal',
  'brass',
  'fabric',
  'snow',
  'ice',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawSpikedBattlements(g, x0, x1, z0, z1, yBase, wallFn, capFn, steelFn, snowFn, toothW = 4, gapW = 4) {
  const period = toothW + gapW;
  fillBox(g, x0, yBase, z0, x1, yBase + 2, z0 + 2, wallFn, 'ashlar');
  fillBox(g, x0, yBase, z1 - 2, x1, yBase + 2, z1, wallFn, 'ashlar');
  fillBox(g, x0, yBase, z0, x0 + 2, yBase + 2, z1, wallFn, 'ashlar');
  fillBox(g, x1 - 2, yBase, z0, x1, yBase + 2, z1, wallFn, 'ashlar');

  const stampMerlon = (mx0, mz0, mx1, mz1, spikeX, spikeZ, hasSnow) => {
    fillBox(g, mx0, yBase + 3, mz0, mx1, yBase + 7, mz1, wallFn, 'ashlar');
    fillBox(g, mx0, yBase + 8, mz0, mx1, yBase + 8, mz1, capFn, 'ashlar');
    if (hasSnow) {
      fillBox(g, mx0, yBase + 9, mz0, mx1, yBase + 9, mz1, snowFn, 'snow');
    }
    fillBox(g, spikeX, yBase + 9, spikeZ, spikeX + 1, yBase + 13, spikeZ + 1, steelFn, 'forged_metal');
    fillBox(g, spikeX, yBase + 14, spikeZ, spikeX, yBase + 15, spikeZ + 1, steelFn, 'forged_metal');
  };

  for (let x = x0; x <= x1 - toothW; x += period) {
    stampMerlon(x, z0, x + toothW - 1, z0 + 2, x + 1, z0, hash2(x, z0, 2111) > 0.35);
    stampMerlon(x, z1 - 2, x + toothW - 1, z1, x + 1, z1 - 1, hash2(x, z1, 2113) > 0.45);
  }
  for (let z = z0 + period; z <= z1 - period; z += period) {
    stampMerlon(x0, z, x0 + 2, z + toothW - 1, x0, z + 1, hash2(x0, z, 2129) > 0.3);
    stampMerlon(x1 - 2, z, x1, z + toothW - 1, x1 - 1, z + 1, hash2(x1, z, 2131) > 0.5);
  }
}

function buildGrid() {
  // Exact occupied bounds target: X = 4..143 (140 = 7.00m), Y = 0..143 (144 = 7.20m), Z = 4..131 (128 = 6.40m)
  const g = new VoxelCraftGrid(148, 152, 136, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 143;
  const zMin = 4;
  const zMax = 131;
  const cx = 74;
  const cz = 68;

  // Ironthorn dark basalt & blackstone painters
  const cragRockXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x3b4048,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x24282e,
    variation: 0.11,
    seed: 2203,
  });
  const blackstoneXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x3e444f,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x242930,
      variation: 0.08,
      seed: 2207,
    }),
    y, 4, 102, 0.78, 1.05
  );
  const blackstoneZY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x383e48,
      plane: 'zy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x21252c,
      variation: 0.08,
      seed: 2213,
    }),
    y, 4, 102, 0.78, 1.05
  );
  const blackstoneCap = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x4c5462,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x2c323b,
    variation: 0.06,
    seed: 2221,
  });
  const darkPine = paint('timber', 0x473326, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 });
  const darkPineSide = paint('timber', 0x3f2d21, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.08 });
  const slateRoof = (x, y, z) => {
    const course = Math.floor(y / 3);
    const col = hash2(x >> 2, (y >> 2) + (z >> 2), 2237) < 0.45 ? 0x2d3540 : 0x3c4654;
    return shadeColorHex(col, course % 2 === 0 ? 0.90 : 1.05);
  };
  const ironPlate = paint('metal', 0x2d3540, { variance: 0.06 });
  const forgedSteel = (x, y, z) => lerpColorHex(0x28303b, 0x627084, (Math.sin((x + y) * 0.25) * 0.5 + 0.5) * 0.65 + 0.2);
  const bronzeTrim = (x, y, z) => lerpColorHex(0x9a7740, 0xd8b062, hash2(x >> 1, y >> 1, 2243));
  const bannerFabric = (x, y, z) => shadeColorHex(0x5a202e, hash3(x >> 2, y >> 2, z >> 2, 2251) > 0.5 ? 1.08 : 0.90);
  const frostSilver = makeToneNoise(0xc0ccd9, 0xe2eaf2, 2267, 1);
  const snowCol = (x, y, z) => lerpColorHex(0xd4e0ee, 0xf2f7fc, hash3(x >> 2, y >> 2, z >> 2, 2269));
  const iceCol = (x, y, z) => lerpColorHex(0x88d4f4, 0xd8f6ff, hash3(x >> 1, y >> 1, z >> 1, 2273));
  const blueFlameCore = (x, y, z) => lerpColorHex(0x1869d8, 0x4ecbff, hash3(x >> 1, y >> 1, z >> 1, 2281));
  const blueFlameTip = (x, y, z) => lerpColorHex(0x6fe3ff, 0xe4faff, hash3(x >> 1, y >> 1, z >> 1, 2287));
  const pineNeedle = makeToneNoise(0x213d32, 0x355c47, 2293, 1);

  // 1) Alpine crag base platform (Y = 0..5) grounded cleanly with jagged outcrops & snow drifts
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dxEdge = Math.min(x - xMin, xMax - x);
      const dzEdge = Math.min(z - zMin, zMax - z);
      const crag = hash2(x >> 2, z >> 2, 2309);
      if (dxEdge + dzEdge < 9 && crag < 0.72) continue;
      fillBox(g, x, 0, z, x, 4, z, z === zMin || z === zMax ? blackstoneXY : blackstoneZY, 'stone');
      fillBox(g, x, 5, z, x, 5, z, cragRockXZ, 'stone');
      // Perimeter organic snow pockets
      if ((dxEdge < 10 || dzEdge < 10) && crag > 0.56 && !(x >= 56 && x <= 92 && z > 106)) {
        fillBox(g, x, 6, z, x, 6 + (crag > 0.78 ? 1 : 0), z, snowCol, 'snow');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, blackstoneXY, 'stone');

  // Front stone ramp steps leading cleanly into raised-portcullis threshold
  for (let s = 0; s < 3; s += 1) {
    fillBox(g, cx - 22 + s * 2, s * 2, zMax - s * 3 - 2, cx + 22 - s * 2, s * 2 + 1, zMax - s * 3, blackstoneCap, 'ashlar');
  }

  // 2) Battered Blackstone Citadel Keep Core (Y = 6..74)
  const kx0 = 34;
  const kx1 = 114;
  const kz0 = 28;
  const kz1 = 98;
  for (let y = 5; y <= 74; y += 1) {
    // Classic fortress batter: wide armored base tapering subtly inward
    const batter = y < 44 ? Math.round((44 - y) * 0.14) : 0;
    const lx0 = kx0 - batter;
    const lx1 = kx1 + batter;
    const lz0 = kz0 - batter;
    const lz1 = kz1 + batter;
    fillBox(g, lx0, y, lz0, lx1, y, lz0 + 5, blackstoneXY, 'ashlar');
    fillBox(g, lx0, y, lz1 - 5, lx1, y, lz1, blackstoneXY, 'ashlar');
    fillBox(g, lx0, y, lz0, lx0 + 5, y, lz1, blackstoneZY, 'ashlar');
    fillBox(g, lx1 - 5, y, lz0, lx1, y, lz1, blackstoneZY, 'ashlar');
  }
  // Iron-plated horizontal riveted armor bands wrapping core keep
  for (const by of [24, 46, 66]) {
    const batter = by < 44 ? Math.round((44 - by) * 0.14) : 0;
    fillBox(g, kx0 - batter - 1, by, kz0 - batter - 1, kx1 + batter + 1, by + 2, kz1 + batter + 1, ironPlate, 'iron');
    g.clearBox(kx0 - batter + 5, by, kz0 - batter + 5, kx1 + batter - 5, by + 2, kz1 + batter - 5);
  }
  // Heavy solid interior floors
  fillBox(g, kx0 + 5, 5, kz0 + 5, kx1 - 5, 5, kz1 - 5, cragRockXZ, 'stone');
  fillBox(g, kx0 + 5, 44, kz0 + 5, kx1 - 5, 45, kz1 - 5, darkPine, 'timber');
  fillBox(g, kx0 + 4, 72, kz0 + 4, kx1 - 4, 74, kz1 - 4, blackstoneCap, 'ashlar');

  // 3) Cantilevered Timber Hoarding Gallery (Y = 72..92) with knee braces & icicles!
  const hx0 = kx0 - 7;
  const hx1 = kx1 + 7;
  const hz0 = kz0 - 7;
  const hz1 = kz1 + 7;
  // Heavy diagonal oak cantilever knee braces anchored into keep masonry (6-connected!)
  for (let bx = kx0 + 8; bx <= kx1 - 8; bx += 14) {
    drawBeam6(g, bx, 60, kz0 - 1, bx, 72, hz0 + 1, darkPine, 'timber', 2, 1, 1);
    drawBeam6(g, bx, 60, kz1 - 1, bx, 72, hz1 - 2, darkPine, 'timber', 2, 1, 1);
    // Tapering hanging icicles tucked under hoarding floor eaves (crisp & LOD1-safe)
    drawIcicle(g, bx + 1, 71, hz0 + 2, 8 + (bx % 4), iceCol, 1);
    drawIcicle(g, bx + 1, 71, hz1 - 2, 8 + ((bx + 2) % 4), iceCol, 1);
  }
  for (let bz = kz0 + 10; bz <= kz1 - 10; bz += 14) {
    drawBeam6(g, kx0 - 1, 60, bz, hx0 + 1, 72, bz, darkPineSide, 'timber', 1, 1, 2);
    drawBeam6(g, kx1 - 1, 60, bz, hx1 - 2, 72, bz, darkPineSide, 'timber', 1, 1, 2);
    drawIcicle(g, hx0 + 2, 71, bz + 1, 8 + (bz % 3), iceCol, 1);
    drawIcicle(g, hx1 - 2, 71, bz + 1, 7 + ((bz + 1) % 3), iceCol, 1);
  }
  // Hoarding gallery floor & outer timber-plank walls with shuttered loopholes
  fillBox(g, hx0, 72, hz0, hx1, 74, hz1, darkPine, 'timber');
  g.clearBox(hx0 + 5, 72, hz0 + 5, hx1 - 5, 74, hz1 - 5);
  fillBox(g, hx0, 74, hz0, hx1, 88, hz0 + 2, darkPine, 'timber');
  fillBox(g, hx0, 74, hz1 - 2, hx1, 88, hz1, darkPine, 'timber');
  fillBox(g, hx0, 74, hz0, hx0 + 2, 88, hz1, darkPineSide, 'timber');
  fillBox(g, hx1 - 2, 74, hz0, hx1, 88, hz1, darkPineSide, 'timber');
  // Iron vertical studs & glowing loophole slits along hoarding
  for (let sx = hx0 + 6; sx <= hx1 - 6; sx += 12) {
    fillBox(g, sx - 1, 74, hz0 - 1, sx, 88, hz0, ironPlate, 'iron');
    fillBox(g, sx - 1, 74, hz1, sx, 88, hz1 + 1, ironPlate, 'iron');
    if (sx < hx1 - 12) {
      drawArrowSlit(g, sx + 6, 78, 84, hz0, 'z', -1, ironPlate, 'iron', blueFlameCore);
      drawArrowSlit(g, sx + 6, 78, 84, hz1, 'z', 1, ironPlate, 'iron', blueFlameCore);
    }
  }
  for (let sz = hz0 + 8; sz <= hz1 - 8; sz += 12) {
    fillBox(g, hx0 - 1, 74, sz - 1, hx0, 88, sz, ironPlate, 'iron');
    fillBox(g, hx1, 74, sz - 1, hx1 + 1, 88, sz, ironPlate, 'iron');
    if (sz < hz1 - 12) {
      drawArrowSlit(g, sz + 6, 78, 84, hx0, 'x', -1, ironPlate, 'iron', blueFlameCore);
      drawArrowSlit(g, sz + 6, 78, 84, hx1, 'x', 1, ironPlate, 'iron', blueFlameCore);
    }
  }
  // Snow shelf on top hoarding eaves
  fillBox(g, hx0 - 1, 89, hz0 - 1, hx1 + 1, 90, hz0 + 3, snowCol, 'snow');
  fillBox(g, hx0 - 1, 89, hz1 - 3, hx1 + 1, 90, hz1 + 1, snowCol, 'snow');
  fillBox(g, hx0 - 1, 89, hz0 - 1, hx0 + 3, 90, hz1 + 1, snowCol, 'snow');
  fillBox(g, hx1 - 3, 89, hz0 - 1, hx1 + 1, 90, hz1 + 1, snowCol, 'snow');

  // 4) Steep frosted-slate keep roof with windward snowdrifts & iron ridge spikes (Y = 89..118)
  for (let dy = 0; dy <= 28; dy += 1) {
    const zHalf = Math.round(36 * (1 - dy / 29));
    const y = 89 + dy;
    fillBox(g, hx0 + 2, y, cz - 5 - zHalf, hx1 - 2, y, cz - 5 - Math.max(0, zHalf - 4), slateRoof, 'tile');
    fillBox(g, hx0 + 2, y, cz - 5 + Math.max(0, zHalf - 4), hx1 - 2, y, cz - 5 + zHalf, slateRoof, 'tile');
    // Organic scalloped windward snowdrifts along both roof slopes (6-connected, zero flat slabs!)
    if (zHalf > 2) {
      for (let x = hx0 + 4; x <= hx1 - 4; x += 1) {
        const waveN = Math.sin(x * 0.13) * 5.5 + Math.cos(x * 0.29) * 3.0 + (hash2(x >> 2, 1, 2333) - 0.5) * 4.0;
        if (dy > 9 + waveN || dy < 2 + waveN * 0.35) {
          fillBox(g, x, y, cz - 5 - zHalf, x, y + 1, cz - 5 - zHalf + 2, snowCol, 'snow');
        }
        const waveS = Math.sin(x * 0.11 + 1.8) * 6.0 + Math.cos(x * 0.23) * 3.5 + (hash2(x >> 2, 2, 2339) - 0.5) * 4.0;
        if (dy > 16 + waveS || (x < hx0 + 38 + waveS * 1.4 && dy > 7 + waveS * 0.5)) {
          fillBox(g, x, y, cz - 5 + zHalf - 2, x, y + 1, cz - 5 + zHalf, snowCol, 'snow');
        }
      }
    }
    // Blackstone stepped gable ends
    fillBox(g, hx0 + 2, y, cz - 5 - zHalf + 2, hx0 + 6, y, cz - 5 + zHalf - 2, blackstoneZY, 'ashlar');
    fillBox(g, hx1 - 6, y, cz - 5 - zHalf + 2, hx1 - 2, y, cz - 5 + zHalf - 2, blackstoneZY, 'ashlar');
  }
  // Forged iron ridge crest & fierce Ironthorn spikes
  fillBox(g, hx0 + 4, 118, cz - 6, hx1 - 4, 119, cz - 4, forgedSteel, 'forged_metal');
  for (let rx = hx0 + 10; rx <= hx1 - 10; rx += 10) {
    fillBox(g, rx, 120, cz - 6, rx + 1, 124, cz - 4, forgedSteel, 'forged_metal');
    fillBox(g, rx, 125, cz - 6, rx, 127, cz - 5, forgedSteel, 'forged_metal');
  }

  // 5) Four asymmetric armored corner bastions with spiked crenellations & blue-flame braziers
  // Front-left & front-right stout artillery bastions
  for (const [bx0, bx1, bz0, bz1, bTop] of [
    [14, 42, 86, 114, 58],
    [106, 134, 86, 114, 58],
    [102, 132, 16, 44, 78],
  ]) {
    for (let y = 5; y <= bTop; y += 1) {
      const bPad = y < 22 ? Math.round((22 - y) * 0.22) : 0;
      fillBox(g, bx0 - bPad, y, bz0 - bPad, bx1 + bPad, y, bz1 + bPad, blackstoneXY, 'ashlar');
    }
    // Iron-plated vertical corner armor straps
    for (const [cxp, czp] of [[bx0, bz0], [bx1 - 1, bz0], [bx0, bz1 - 1], [bx1 - 1, bz1 - 1]]) {
      fillBox(g, cxp - 1, 10, czp - 1, cxp + 2, bTop, czp + 2, ironPlate, 'iron');
    }
    fillBox(g, bx0 - 2, bTop, bz0 - 2, bx1 + 2, bTop + 2, bz1 + 2, blackstoneCap, 'ashlar');
    drawSpikedBattlements(g, bx0 - 2, bx1 + 2, bz0 - 2, bz1 + 2, bTop + 3, blackstoneXY, blackstoneCap, forgedSteel, snowCol, 4, 4);
    // Blazing blue-flame parapet brazier seated solidly on bastion deck!
    const bcx = Math.round((bx0 + bx1) * 0.5);
    const bcz = Math.round((bz0 + bz1) * 0.5);
    drawFlameBrazier(g, bcx, bTop + 3, bcz, forgedSteel, 'forged_metal', blueFlameCore, blueFlameTip, 4.0);
    // Arrow slits
    drawArrowSlit(g, bcx, 28, 40, bz1, 'z', 1, ironPlate, 'iron', blueFlameCore);
    drawArrowSlit(g, bcz, 28, 40, bx0 < cx ? bx0 : bx1, 'x', bx0 < cx ? -1 : 1, ironPlate, 'iron', blueFlameCore);
  }

  // Tall Northwest Ironthorn Command Watchtower reaching EXACT Y = 143 (7.20m!)
  const wx0 = 16;
  const wx1 = 48;
  const wz0 = 14;
  const wz1 = 46;
  const wTop = 104;
  for (let y = 5; y <= wTop; y += 1) {
    const pad = y < 28 ? Math.round((28 - y) * 0.18) : 0;
    fillBox(g, wx0 - pad, y, wz0 - pad, wx1 + pad, y, wz1 + pad, blackstoneXY, 'ashlar');
  }
  for (const [px, pz] of [[wx0, wz0], [wx1 - 2, wz0], [wx0, wz1 - 2], [wx1 - 2, wz1 - 2]]) {
    fillBox(g, px - 1, 10, pz - 1, px + 3, wTop, pz + 3, ironPlate, 'iron');
  }
  fillBox(g, wx0 - 2, wTop, wz0 - 2, wx1 + 2, wTop + 2, wz1 + 2, blackstoneCap, 'ashlar');
  drawSpikedBattlements(g, wx0 - 2, wx1 + 2, wz0 - 2, wz1 + 2, wTop + 3, blackstoneXY, blackstoneCap, forgedSteel, snowCol, 4, 4);
  // Steep pyramidal slate roof on watchtower draped in windward snow
  const wcx = Math.round((wx0 + wx1) * 0.5);
  const wcz = Math.round((wz0 + wz1) * 0.5);
  for (let dy = 0; dy <= 24; dy += 1) {
    const r = Math.max(1, Math.round(16 * (1 - dy / 25)));
    fillBox(g, wcx - r, wTop + 3 + dy, wcz - r, wcx + r, wTop + 3 + dy, wcz + r, slateRoof, 'tile');
    if (r >= 3) {
      fillBox(g, wcx - r, wTop + 4 + dy, wcz - r, wcx + 1, wTop + 4 + dy, wcz - r + 2, snowCol, 'snow');
    }
  }
  // Towering forged-iron thorn finial pinned at exact Y = 143!
  fillBox(g, wcx - 1, 131, wcz - 1, wcx + 1, 135, wcz + 1, forgedSteel, 'forged_metal');
  fillBox(g, wcx - 3, 136, wcz - 1, wcx + 3, 137, wcz + 1, forgedSteel, 'forged_metal');
  fillBox(g, wcx - 1, 134, wcz - 1, wcx + 1, 140, wcz + 1, blueFlameCore, 'emissive_rune');
  fillBox(g, wcx - 1, 138, wcz - 1, wcx + 1, 143, wcz, forgedSteel, 'forged_metal');
  // Watchtower lancet windows (paneMat = 'iron' to stay within <= 12 canonical draw calls!)
  drawLancetWindow(g, wcx, 78, 92, wz0, 'z', -1, 3, blackstoneXY, bronzeTrim, ironPlate, blueFlameCore, 'iron');
  drawLancetWindow(g, wcz, 78, 92, wx0, 'x', -1, 3, blackstoneZY, bronzeTrim, ironPlate, blueFlameCore, 'iron');

  // 6) Projecting Portcullis Gatehouse & Honest Unobstructed Portal (X = 60..87 = 1.40m x Y = 6..45 = 2.00m)
  const gx0 = 52;
  const gx1 = 96;
  const gz0 = 96;
  const gz1 = 118;
  fillBox(g, gx0, 5, gz0, gx1, 58, gz1, blackstoneXY, 'ashlar');
  fillBox(g, gx0 - 1, 57, gz0, gx1 + 1, 59, gz1 + 1, blackstoneCap, 'ashlar');
  drawSpikedBattlements(g, gx0 - 1, gx1 + 1, gz0, gz1 + 1, 60, blackstoneXY, blackstoneCap, forgedSteel, snowCol, 4, 4);
  // Carve straight unobstructed passage through gatehouse into courtyard hall!
  g.clearBox(60, 6, 56, 87, 45, 126);
  // Stepped arch shoulder strictly ABOVE Y = 45
  for (let dy = 0; dy <= 7; dy += 1) {
    const span = Math.round(13.5 * Math.sqrt(Math.max(0, 1 - (dy / 7.5) ** 2)));
    g.clearBox(cx - span, 46 + dy, gz0 - 6, cx + span, 46 + dy, gz1 + 4);
  }
  // Raised forged-iron portcullis grille clearly visible ABOVE Y = 45!
  for (let px = 61; px <= 87; px += 4) {
    fillBox(g, px, 46, gz1 - 2, px + 1, 55, gz1 - 1, forgedSteel, 'forged_metal');
    fillBox(g, px, 46, gz1 - 2, px, 47, gz1 - 1, bronzeTrim, 'brass');
  }
  fillBox(g, 60, 48, gz1 - 2, 87, 49, gz1 - 1, ironPlate, 'iron');
  fillBox(g, 60, 52, gz1 - 2, 87, 53, gz1 - 1, ironPlate, 'iron');
  // Open armored floor straight through portal
  fillBox(g, 56, 0, 32, 92, 5, 124, cragRockXZ, 'stone');
  // Ironthorn iron-crown sigil & flanking blue-flame gate braziers
  fillBox(g, cx - 5, 62, gz1 + 1, cx + 5, 66, gz1 + 2, forgedSteel, 'forged_metal');
  drawBeam6(g, cx - 5, 66, gz1 + 1, cx - 8, 72, gz1 + 1, forgedSteel, 'forged_metal', 1, 0, 1);
  drawBeam6(g, cx + 4, 66, gz1 + 1, cx + 7, 72, gz1 + 1, forgedSteel, 'forged_metal', 1, 0, 1);
  fillBox(g, cx - 2, 63, gz1 + 2, cx + 2, 65, gz1 + 2, blueFlameCore, 'emissive_rune');
  drawFlameBrazier(g, 54, 15, gz1 + 5, forgedSteel, 'forged_metal', blueFlameCore, blueFlameTip, 2.8);
  drawFlameBrazier(g, 94, 15, gz1 + 5, forgedSteel, 'forged_metal', blueFlameCore, blueFlameTip, 2.8);
  // Brazier stone pedestals anchored straight down to ground Y = 0
  fillBox(g, 51, 0, gz1 + 2, 57, 14, gz1 + 8, blackstoneXY, 'ashlar');
  fillBox(g, 91, 0, gz1 + 2, 97, 14, gz1 + 8, blackstoneXY, 'ashlar');

  // 7) Side & Rear glowing ward lancets (paneMat = 'iron'), rear postern & Ironthorn banners
  for (const bx of [54, 74, 94]) {
    drawLancetWindow(g, bx, 32, 46, kz0, 'z', -1, 3, blackstoneXY, bronzeTrim, ironPlate, blueFlameCore, 'iron');
    drawLancetWindow(g, bx, 52, 64, kz0, 'z', -1, 2, blackstoneXY, bronzeTrim, ironPlate, blueFlameCore, 'iron');
  }
  drawLancetWindow(g, 62, 32, 48, kx0, 'x', -1, 3, blackstoneZY, bronzeTrim, ironPlate, blueFlameCore, 'iron');
  drawLancetWindow(g, 62, 32, 48, kx1, 'x', 1, 3, blackstoneZY, bronzeTrim, ironPlate, blueFlameCore, 'iron');
  drawHangingBanner(g, 52, 44, gz1, 'z', 1, 3, 18, bannerFabric, frostSilver, bronzeTrim, 'fabric');
  drawHangingBanner(g, 96, 44, gz1, 'z', 1, 3, 18, bannerFabric, frostSilver, bronzeTrim, 'fabric');
  drawHangingBanner(g, 68, 48, kz0, 'z', -1, 4, 22, bannerFabric, frostSilver, bronzeTrim, 'fabric');
  drawHangingBanner(g, 111, 44, 114, 'z', 1, 3, 16, bannerFabric, frostSilver, bronzeTrim, 'fabric');
  drawHangingBanner(g, 92, 44, 134, 'x', 1, 3, 16, bannerFabric, frostSilver, bronzeTrim, 'fabric');
  drawHangingBanner(g, 92, 44, 14, 'x', -1, 3, 16, bannerFabric, frostSilver, bronzeTrim, 'fabric');

  // 8) Snow-capped base boulders & stunted alpine spruce shrubs around perimeter
  for (const [rx, rz, rxRad] of [[14, 122, 5], [132, 122, 6], [12, 64, 5], [134, 62, 5], [76, 14, 6]]) {
    fillEllipsoid(g, rx, 6, rz, rxRad, 4.2, rxRad, blackstoneXY, 'stone');
    fillEllipsoid(g, rx, 10, rz, rxRad * 0.85, 1.8, rxRad * 0.85, snowCol, 'snow');
  }
  for (const [px, pz] of [[24, 122], [122, 122], [16, 76], [132, 74]]) {
    fillBox(g, px - 1, 5, pz - 1, px + 1, 10, pz + 1, darkPine, 'timber');
    fillEllipsoid(g, px, 12, pz, 4.2, 3.0, 4.2, pineNeedle, 'foliage');
    fillEllipsoid(g, px, 15, pz, 2.8, 2.2, 2.8, pineNeedle, 'foliage');
    fillEllipsoid(g, px, 17, pz, 2.0, 1.2, 2.0, snowCol, 'snow');
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_alpine_plinth`,
      minX: -3.4,
      maxX: 3.4,
      minZ: -3.1,
      maxZ: 3.1,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_portcullis_passage`,
      minX: -0.7,
      maxX: 0.7,
      minZ: 1.0,
      maxZ: 2.9,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_hoarding_gallery`,
      minX: -2.3,
      maxX: 2.3,
      minZ: -2.3,
      maxZ: 1.8,
      topY: 3.75,
      bottomY: 3.6,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_bastion_deck`,
      minX: -3.0,
      maxX: -1.6,
      minZ: 0.9,
      maxZ: 2.3,
      topY: 3.05,
      bottomY: 2.9,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishCastleHandle(entryId, g, ctx, {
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
  name: '铁棘黑石边境要塞',
  nameEn: 'Ironthorn Blackstone Border Keep',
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
