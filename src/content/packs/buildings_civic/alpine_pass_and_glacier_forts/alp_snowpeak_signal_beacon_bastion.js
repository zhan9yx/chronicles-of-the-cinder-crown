/**
 * @file src/content/packs/buildings_civic/alpine_pass_and_glacier_forts/alp_snowpeak_signal_beacon_bastion.js
 * Snowpeak Signal Beacon Bastion (`alpine_snowpeak`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (5.40m W x 6.80m H x 5.40m D -> 108 x 136 x 108 vox):
 * - Broad battered octagonal granite mountain-ridge plinth wrapped in wind-packed snow drifts
 * - Front arched stone watch doorway (1.10m clear width = 22 vox, 2.00m height) with recessed
 *   wood-storage alcove revealing cut `endgrain` firewood logs & brass threshold lantern
 * - Exterior sweeping stone wrap-around stairway with solid masonry spandrel, dark-pine rail
 *   posts & forged-iron handrails climbing from ground approach up to beacon watch terrace
 * - Corbeled octagonal parapet battlements with snow pillows & hanging glacier icicles
 * - Massive riveted iron tripod pyre basket cradling charred timber & blazing blue-white + amber
 *   `emissive_rune` warning flame roaring up to exact 6.80m height
 * - Tall east-pier iron mast flying a wind-tattered crimson `fabric` pennant (RGB capped <= 0xf0)
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawIcicle,
  drawLine6,
  finishAlpineHandle,
  hash2,
  hash3,
  octNorm,
  pinFootprintBounds,
} from './alpine_helpers.js';

export const entryId = 'alp_snowpeak_signal_beacon_bastion';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_snowpeak';
export const ATLAS_BELT_ID = 'white_horn_range';
export const POLITY_ID = 'marches_ironthorn';
export const DOOR_CLEAR_WIDTH_M = 1.1; // 22 voxels clear arched supply doorway

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'iron',
  'forged_metal',
  'brass',
  'fabric',
  'snow',
  'ice',
  'emissive_rune',
]);

function buildGrid() {
  const dimX = 116;
  const dimY = 144;
  const dimZ = 116;
  const cx = 58;
  const cz = 58;

  // Exact occupied bounds: 108 x 136 x 108 voxels = 5.40m W x 6.80m H x 5.40m D
  const xMin = 4;
  const xMax = 111;
  const zMin = 4;
  const zMax = 111;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const graniteXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x626b77,
    plane: 'xy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x313742,
    variation: 0.08,
    seed: 801,
  });
  const graniteZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x5c6571,
    plane: 'zy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x2e343e,
    variation: 0.08,
    seed: 805,
  });
  const graniteXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x717b88,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x3a414c,
    variation: 0.07,
    seed: 809,
  });
  const roughGranite = (x, y, z) => {
    const n = hash3(x >> 1, y >> 1, z >> 1, 821);
    return n > 0.65 ? 0x6d7682 : n > 0.32 ? 0x505863 : 0x3b414c;
  };
  const heavyPine = paint('timber', 0x473324, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 });
  const cutEndgrain = (x, y, z) => (((Math.floor(x) + Math.floor(y)) % 2 === 0) ? 0xb98c58 : 0x8e643a);
  const ironStr = paint('metal', 0x2b313b, { variance: 0.07 });
  const forgedSteel = (x, y, z) => {
    const s = Math.sin(x * 0.25 + y * 0.22 + z * 0.25) * 0.5 + 0.5;
    return lerpColorHex(0x1f242c, 0x475162, s * 0.72 + 0.15);
  };
  const agedBrass = (x, y, z) => {
    const s = Math.sin(x * 0.25 + y * 0.22 + z * 0.24) * 0.5 + 0.5;
    return lerpColorHex(0x8e6d32, 0xd8b259, s * 0.72 + 0.2);
  };
  const crimsonFlag = (x, y, z) => {
    // RGB channels capped <= 0xf0 to stay strictly safe against topShade blowouts
    const w = Math.sin(x * 0.25 + y * 0.32) * 0.5 + 0.5;
    const edgeGold = (y % 12 === 0);
    if (edgeGold) return 0xcfa34e;
    return lerpColorHex(0x7c1c22, 0xb82e35, w * 0.75 + 0.15);
  };
  const snowCol = (x, y, z) => {
    const d = Math.sin(x * 0.15 + z * 0.17) * 0.5 + 0.5;
    return lerpColorHex(0xcde0f0, 0xf0f6fc, d * 0.7 + 0.22);
  };
  const iceCol = (x, y, z) => {
    const s = Math.sin(x * 0.32 + y * 0.24 + z * 0.28) * 0.5 + 0.5;
    return lerpColorHex(0x74bfe4, 0xdcf4ff, s * 0.72 + 0.2);
  };
  const pyreFlame = (x, y, z) => {
    const r = Math.hypot(x - cx, z - cz);
    const t = clamp((y - 84) / 51, 0, 1);
    const pulse = Math.sin(x * 0.42 + y * 0.38 + z * 0.4) * 0.5 + 0.5;
    // Outer/upper halo flashes icy arcane blue-white while inner heart burns amber-gold!
    if (r < 5.5 && t < 0.52) {
      return pulse > 0.55 ? 0xffe885 : pulse > 0.2 ? 0xffa42d : 0xde561c;
    }
    if (pulse > 0.7 || t > 0.78) return 0xe4faff;
    return pulse > 0.35 ? 0x52ccff : 0x1d7fd8;
  };
  const warmLantern = (x, y, z) => {
    const p = Math.sin(x * 0.45 + y * 0.45 + z * 0.45) * 0.5 + 0.5;
    return p > 0.55 ? 0xffe880 : 0xff9f2e;
  };

  // ---------------------------------------------------------------------------
  // 1. Mountain-Ridge Octagonal Base Pad & Drifted Snow Apron (y = 0..5)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const o = octNorm(dx, dz, 53);
      const keepCardinal = (Math.abs(dx) >= 51 && Math.abs(dz) <= 9) || (Math.abs(dz) >= 51 && Math.abs(dx) <= 9);
      if (o > 1.01 && !keepCardinal) continue;
      g.set(x, 0, z, roughGranite(x, 0, z), 'stone');
      g.set(x, 1, z, roughGranite(x, 1, z), 'stone');
      if (o > 0.84 && !(dz > 34 && Math.abs(dx) < 18)) {
        const dr = Math.sin(x * 0.14 + z * 0.16) * 1.4;
        const sh = Math.max(2, Math.min(5, Math.round(2.6 + dr)));
        for (let y = 2; y <= sh; y += 1) {
          g.set(x, y, z, snowCol(x, y, z), 'snow');
        }
      } else {
        g.set(x, 2, z, graniteXZ(x, 2, z), 'ashlar');
        g.set(x, 3, z, graniteXZ(x, 3, z), 'ashlar');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, roughGranite, 'stone');

  // Front entrance approach step (+Z)
  g.box(cx - 22, 3, cz + 35, cx + 22, 5, cz + 49, graniteXZ, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. Stepped Battered Octagonal Granite Beacon Tower Shaft (y = 4..66)
  // ---------------------------------------------------------------------------
  const deckY = 66; // 3.30m upper beacon terrace floor
  for (let y = 4; y <= deckY; y += 1) {
    let rad;
    if (y < 24) {
      // Heavy battered foundation plinth
      rad = 34 - ((y - 4) / 20) * 5;
    } else {
      // Clean stepped octagonal shaft with subtle taper
      rad = 29 - ((y - 24) / (deckY - 24)) * 2.5;
    }
    const rCeil = Math.ceil(rad + 1);
    const isBand = y === 24 || y === 25 || y === 46 || y === 47 || y === 65 || y === 66;
    const isIronStrap = y === 36 || y === 37 || y === 56 || y === 57;

    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const o = octNorm(dx, dz, rad);
        if (o > 1.0) continue;
        const x = cx + dx;
        const z = cz + dz;
        const onOuter = o > 0.89;
        if (y === deckY) {
          g.set(x, y, z, graniteXZ(x, y, z), 'ashlar');
        } else if (isBand && onOuter) {
          g.set(x, y, z, shadeColorHex(graniteXY(x, y, z), 0.9), 'ashlar');
        } else if (isIronStrap && o > 0.93) {
          g.set(x, y, z, forgedSteel(x, y, z), 'forged_metal');
        } else if (onOuter) {
          const wallCol = Math.abs(dx) > Math.abs(dz) ? graniteZY(x, y, z) : graniteXY(x, y, z);
          g.set(x, y, z, wallCol, y < 18 ? 'stone' : 'ashlar');
        } else if (o > 0.72) {
          g.set(x, y, z, roughGranite(x, y, z), 'stone');
        }
      }
    }
    // Slight projecting stone belt rings
    if (y === 24 || y === 25) {
      for (let dz = -31; dz <= 31; dz += 1) {
        for (let dx = -31; dx <= 31; dx += 1) {
          const o = octNorm(dx, dz, 30.2);
          if (o <= 1.0 && o >= 0.91) {
            g.set(cx + dx, y, cz + dz, graniteXZ(cx + dx, y, cz + dz), 'ashlar');
          }
        }
      }
    }
  }
  // Ensure solid floor fill inside tower lower chamber (y = 0..6)
  for (let dz = -30; dz <= 30; dz += 1) {
    for (let dx = -30; dx <= 30; dx += 1) {
      if (octNorm(dx, dz, 29) <= 1.0) {
        g.box(cx + dx, 4, cz + dz, cx + dx, 6, cz + dz, graniteXZ, 'ashlar');
      }
    }
  }

  // Deeply recessed arched stone supply doorway (+Z, 1.10m clear width = 22 vox!)
  const drHalfW = 11;
  const drSpringY = 30;
  const drCrownY = 42;
  g.clearBox(cx - drHalfW, 7, cz + 12, cx + drHalfW, drSpringY, cz + 38);
  for (let y = drSpringY; y <= drCrownY; y += 1) {
    const dy = y - drSpringY;
    const hw = Math.floor(Math.sqrt(Math.max(0, drHalfW * drHalfW - dy * dy)));
    if (hw > 1) {
      g.clearBox(cx - hw, y, cz + 12, cx + hw, y, cz + 38);
    }
  }
  // Dark shadowed masonry backwall inside alcove + stacked reserve firewood (`endgrain`)
  g.box(cx - 12, 7, cz + 10, cx + 12, drCrownY + 2, cz + 12, 0x1c212b, 'stone');
  for (let row = 0; row < 4; row += 1) {
    const ly = 9 + row * 3;
    const cnt = row % 2 === 0 ? 4 : 3;
    for (let i = 0; i < cnt; i += 1) {
      const lx = cx - 8 + i * 4 + (row % 2 === 0 ? 0 : 2);
      g.box(lx, ly - 1, cz + 13, lx + 2, ly + 1, cz + 20, heavyPine, 'timber');
      g.box(lx, ly - 1, cz + 20, lx + 2, ly + 1, cz + 21, cutEndgrain, 'endgrain');
    }
  }
  // Dressed voussoir ring framing +Z watch doorway
  for (let y = 7; y <= drCrownY + 4; y += 1) {
    for (let x = cx - drHalfW - 4; x <= cx + drHalfW + 4; x += 1) {
      const dx = x - cx;
      const dy = Math.max(0, y - drSpringY);
      const d = Math.hypot(dx, dy);
      if (y < drSpringY) {
        if (Math.abs(dx) >= drHalfW && Math.abs(dx) <= drHalfW + 3) {
          g.box(x, y, cz + 27, x, y, cz + 34, graniteXY, 'ashlar');
        }
      } else if (d >= drHalfW && d <= drHalfW + 4) {
        const col = Math.abs(dx) <= 2 && dy > 8 ? 0x8994a2 : graniteXY(x, y, cz + 31);
        g.box(x, y, cz + 27, x, y, cz + 33, col, 'ashlar');
      }
    }
  }
  // Warm brass entrance lantern bracketed solidly into keystone masonry (zero floating gap!)
  g.box(cx - 2, drCrownY + 4, cz + 28, cx + 2, drCrownY + 7, cz + 38, forgedSteel, 'forged_metal');
  g.box(cx - 1, drCrownY + 2, cz + 35, cx + 1, drCrownY + 6, cz + 38, forgedSteel, 'forged_metal');
  g.box(cx - 2, drCrownY + 3, cz + 34, cx + 2, drCrownY + 4, cz + 39, agedBrass, 'brass');
  g.box(cx - 2, drCrownY - 1, cz + 34, cx + 2, drCrownY + 3, cz + 39, warmLantern, 'emissive_rune');
  g.box(cx - 2, drCrownY - 2, cz + 34, cx + 2, drCrownY - 1, cz + 39, agedBrass, 'brass');
  for (const [ox, oz] of [[-2, 34], [2, 34], [-2, 39], [2, 39]]) {
    g.box(cx + ox, drCrownY - 1, cz + oz, cx + ox, drCrownY + 3, cz + oz, agedBrass, 'brass');
  }

  // Narrow frost-rimmed lancet slits on upper tower flanks (-Z, -X, +X) with flush full-height backings
  for (const [sx, sz] of [[0, -27], [-27, 0], [27, 0]]) {
    const isZ = sx === 0;
    if (isZ) {
      g.clearBox(cx - 2, 42, cz + sz - 3, cx + 2, 54, cz + sz + 3);
      g.box(cx - 2, 42, cz + sz + 3, cx + 2, 54, cz + sz + 4, 0x1a2029, 'stone');
      g.box(cx - 3, 41, cz + sz - 2, cx + 3, 42, cz + sz + 1, agedBrass, 'brass');
    } else {
      g.clearBox(cx + sx - 2, 42, cz - 2, cx + sx + 2, 54, cz + 2);
      const bx = sx < 0 ? cx + sx + 2 : cx + sx - 3;
      g.box(bx, 42, cz - 2, bx + 1, 54, cz + 2, 0x1a2029, 'stone');
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Exterior Wrap-Around Stone Stairway (solid under-spandrel masonry!)
  // ---------------------------------------------------------------------------
  // Sweeps counterclockwise from front-west ground apron (-X, +Z) around west & rear to deckY
  const steps = 28;
  for (let i = 0; i < steps; i += 1) {
    const t = i / (steps - 1);
    const ang = Math.PI * 0.68 + t * Math.PI * 1.15; // From front-left (+Z/-X) -> -X -> -Z -> +X/+Z edge
    const rIn = 26.5;
    const rOut = 39.0 - t * 3.0;
    const stepTopY = Math.round(6 + t * (deckY - 6));
    const stepWidAng = 0.14;
    for (let aOff = -stepWidAng; aOff <= stepWidAng; aOff += 0.04) {
      const a = ang + aOff;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      for (let r = rIn; r <= rOut; r += 1) {
        const sx = Math.round(cx + ca * r);
        const sz = Math.round(cz + sa * r);
        if (!g.inBounds(sx, stepTopY, sz)) continue;
        // Solid stone spandrel supporting every single tread down to y = 2
        const fillFrom = r > rOut - 2 ? 2 : Math.max(2, stepTopY - 8);
        for (let y = fillFrom; y <= stepTopY; y += 1) {
          g.set(sx, y, sz, y === stepTopY ? graniteXZ(sx, y, sz) : graniteXY(sx, y, sz), y === stepTopY ? 'ashlar' : 'stone');
        }
        // Subtle outer snow edge tucked along step risers
        if (r > rOut - 1.5 && i % 3 === 0) {
          g.set(sx, stepTopY + 1, sz, snowCol(sx, stepTopY, sz), 'snow');
        }
      }
      // Outer timber & forged-iron guardrail stanchions along steps
      if (i % 3 === 0 && Math.abs(aOff) < 0.03) {
        const px = Math.round(cx + ca * (rOut - 1));
        const pz = Math.round(cz + sa * (rOut - 1));
        g.box(px - 1, stepTopY, pz - 1, px + 1, stepTopY + 10, pz + 1, heavyPine, 'timber');
        g.box(px - 1, stepTopY + 10, pz - 1, px + 1, stepTopY + 11, pz + 1, ironStr, 'iron');
      }
    }
    if (i > 0) {
      const tPrev = (i - 1) / (steps - 1);
      const aPrev = Math.PI * 0.68 + tPrev * Math.PI * 1.15;
      const rPrev = 39.0 - tPrev * 3.0 - 1;
      const rCurr = rOut - 1;
      const yPrev = Math.round(6 + tPrev * (deckY - 6)) + 10;
      const yCurr = stepTopY + 10;
      drawLine6(
        g,
        cx + Math.cos(aPrev) * rPrev, yPrev, cz + Math.sin(aPrev) * rPrev,
        cx + Math.cos(ang) * rCurr, yCurr, cz + Math.sin(ang) * rCurr,
        forgedSteel, 'forged_metal', 0.9
      );
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Corbeled Upper Beacon Parapet Terrace, Battlements, Snow & Icicles
  // ---------------------------------------------------------------------------
  // Flared stone corbel ring (y = 60..67) expanding octagon to radius 35
  for (let y = 60; y <= 67; y += 1) {
    const t = (y - 60) / 7;
    const rad = 27.5 + t * 8.0;
    const rCeil = Math.ceil(rad + 1);
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const o = octNorm(dx, dz, rad);
        if (o > 1.0) continue;
        // Skip interior only below floor slab
        if (y < 65 && o < 0.78) continue;
        const x = cx + dx;
        const z = cz + dz;
        const col = y === 67 ? graniteXZ(x, y, z) : (y % 2 === 0 ? shadeColorHex(graniteXY(x, y, z), 0.92) : graniteXY(x, y, z));
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }
  // Crenellated stone parapet wall & merlons around upper terrace (y = 68..81)
  for (let y = 68; y <= 81; y += 1) {
    const rOut = 35.5;
    const rIn = 30.5;
    for (let dz = -37; dz <= 37; dz += 1) {
      for (let dx = -37; dx <= 37; dx += 1) {
        const o = octNorm(dx, dz, rOut);
        if (o > 1.0 || octNorm(dx, dz, rIn) < 1.0) continue;
        const ang = Math.atan2(dz, dx);
        const merlonIdx = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 16);
        const isMerlon = merlonIdx % 2 === 0;
        // Keep notch opening at top of exterior staircase (~ang = 1.83*PI or -0.17*PI)
        const isStairLanding = ang > -0.68 && ang < -0.25;
        if (isStairLanding) continue;
        if (y > 75 && !isMerlon) continue;
        const x = cx + dx;
        const z = cz + dz;
        g.set(x, y, z, graniteXY(x, y, z), 'ashlar');
        // Thick wind-drifted snow pillow resting cleanly on merlon caps & embrasure sills
        if ((y === 81 && isMerlon) || (y === 75 && !isMerlon)) {
          g.set(x, y + 1, z, snowCol(x, y + 1, z), 'snow');
          if (hash2(x >> 1, z >> 1, 829) > 0.35) {
            g.set(x, y + 2, z, snowCol(x, y + 2, z), 'snow');
          }
        }
      }
    }
  }
  // Drifting snow cushions resting inside terrace corners
  for (const [sx, sz] of [[-24, -22], [22, -24], [-24, 20]]) {
    g.ellipsoid(cx + sx, 68, cz + sz, 6.0, 2.2, 5.5, snowCol, 'snow');
  }
  // Hanging icicles anchored solidly into the underside of the flared parapet overhang (yTop = 66)!
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 + 0.12;
    const ix = Math.round(cx + Math.cos(a) * 32.5);
    const iz = Math.round(cz + Math.sin(a) * 32.5);
    drawIcicle(g, ix, 66, iz, 5 + (i % 3) * 2, iceCol, 1);
  }

  // ---------------------------------------------------------------------------
  // 5. Massive Riveted Iron Pyre Basket & Blazing Blue-White + Amber Beacon Flame
  // ---------------------------------------------------------------------------
  // Stepped central granite altar dais supporting signal pyre
  for (let y = 68; y <= 75; y += 1) {
    const r = y < 72 ? 19 : 15;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (octNorm(dx, dz, r) <= 1.0) {
          g.set(cx + dx, y, cz + dz, graniteXZ(cx + dx, y, cz + dz), 'ashlar');
        }
      }
    }
  }
  // Six heavy forged-iron tripod/cradle legs supporting pyre basket
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    drawBeam6(
      g,
      cx + Math.cos(a) * 12, 75, cz + Math.sin(a) * 12,
      cx + Math.cos(a) * 15, 86, cz + Math.sin(a) * 15,
      forgedSteel, 'forged_metal', 1, 1, 1
    );
  }
  // Flaring iron basket bars & riveted brass upper/lower hoop rings (y = 82..100)
  for (let y = 82; y <= 100; y += 1) {
    const t = (y - 82) / 18;
    const r = 11.5 + t * 6.5;
    const isHoop = y === 83 || y === 84 || y === 91 || y === 92 || y === 99 || y === 100;
    for (let a = 0; a < 36; a += 1) {
      const th = (a / 36) * Math.PI * 2;
      const bx = Math.round(cx + Math.cos(th) * r);
      const bz = Math.round(cz + Math.sin(th) * r);
      if (isHoop) {
        const useBrass = (y === 99 || y === 100) && (a % 3 === 0);
        g.box(bx - 1, y, bz - 1, bx + 1, y, bz + 1, useBrass ? agedBrass : ironStr, useBrass ? 'brass' : 'iron');
      } else if (a % 3 === 0) {
        g.box(bx, y, bz, bx + 1, y, bz + 1, forgedSteel, 'forged_metal');
      }
    }
    // Solid dark char-ash base inside basket floor (y = 82..86)
    if (y <= 86) {
      for (let dz = -12; dz <= 12; dz += 1) {
        for (let dx = -12; dx <= 12; dx += 1) {
          if (Math.hypot(dx, dz) <= r - 1) {
            g.set(cx + dx, y, cz + dz, y === 86 ? 0x262220 : forgedSteel(cx + dx, y, cz + dz), y === 86 ? 'stone' : 'forged_metal');
          }
        }
      }
    }
  }
  // Stacked charred signal timber logs jutting crosswise out of basket
  drawBeam6(g, cx - 12, 86, cz - 8, cx + 11, 93, cz + 9, heavyPine, 'timber', 2, 1, 2);
  drawBeam6(g, cx + 12, 86, cz - 7, cx - 11, 94, cz + 8, heavyPine, 'timber', 2, 1, 2);
  drawBeam6(g, cx - 10, 88, cz + 10, cx + 10, 91, cz - 10, heavyPine, 'timber', 1, 1, 1);

  // Roaring multi-tongued blue-white & amber warning beacon flame crowning exact y = 135 (6.80m!)
  g.ellipsoid(cx, 91, cz, 11.5, 4.5, 11.5, pyreFlame, 'emissive_rune');
  g.sculptTaperedSpine([
    { x: cx, y: 92, z: cz, rx: 10.5, ry: 3.5, rz: 10.5 },
    { x: cx - 1, y: 104, z: cz + 1, rx: 8.5, ry: 3.2, rz: 8.5 },
    { x: cx + 2, y: 116, z: cz - 1, rx: 6.2, ry: 3.0, rz: 6.2 },
    { x: cx - 1, y: 127, z: cz, rx: 3.8, ry: 2.5, rz: 3.8 },
    { x: cx, y: 134, z: cz, rx: 1.8, ry: 1.8, rz: 1.8 },
  ], { matKey: 'emissive_rune', colorFn: pyreFlame, stepsPerSeg: 8 });
  // Side licking blue-white wind-swept flame tongues
  g.sculptTaperedSpine([
    { x: cx - 6, y: 93, z: cz + 4, rx: 4.0, ry: 2.5, rz: 4.0 },
    { x: cx - 10, y: 107, z: cz + 3, rx: 2.6, ry: 2.2, rz: 2.6 },
    { x: cx - 12, y: 118, z: cz + 1, rx: 1.4, ry: 1.5, rz: 1.4 },
  ], { matKey: 'emissive_rune', colorFn: pyreFlame, stepsPerSeg: 6 });
  g.sculptTaperedSpine([
    { x: cx + 6, y: 94, z: cz - 4, rx: 4.0, ry: 2.4, rz: 4.0 },
    { x: cx + 10, y: 108, z: cz - 2, rx: 2.5, ry: 2.0, rz: 2.5 },
    { x: cx + 13, y: 121, z: cz - 1, rx: 1.5, ry: 1.5, rz: 1.5 },
  ], { matKey: 'emissive_rune', colorFn: pyreFlame, stepsPerSeg: 6 });
  // Exact 2x2x2 luminous tip securing y = 135 (6.80m!) at both LOD0 & LOD1
  g.box(cx - 1, 134, cz - 1, cx, 135, cz, 0xe4faff, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 6. East Parapet Mast Flagstaff & Wind-Tattered Crimson Pennant
  // ---------------------------------------------------------------------------
  const mastX = cx + 31;
  const mastZ = cz + 10;
  g.box(mastX - 2, 68, mastZ - 2, mastX + 2, 76, mastZ + 2, graniteXY, 'ashlar');
  g.box(mastX - 1, 76, mastZ - 1, mastX, 126, mastZ, forgedSteel, 'forged_metal');
  g.box(mastX - 2, 126, mastZ - 2, mastX + 1, 128, mastZ + 1, agedBrass, 'brass');
  // Wind-rippled crimson pennant streaming eastward (+X, clamped strictly <= xMax = 111!)
  for (let dx = 1; dx <= 18; dx += 1) {
    const px = mastX + dx;
    if (px > xMax - 2) break;
    const t = dx / 18;
    const halfH = Math.max(1, Math.round(7.5 * (1 - t * 0.72)));
    const swayZ = Math.round(Math.sin(t * Math.PI * 2.1) * 2.6);
    const droopY = Math.round(t * 2.5);
    const notch = (dx > 13 && Math.abs(halfH) > 2) ? 1 : 0;
    for (let dy = -halfH; dy <= halfH; dy += 1) {
      if (dx > 14 && Math.abs(dy) <= notch) continue;
      // 2-vox thick banner so LOD1 preserves vivid wind-torn silhouette
      g.box(px, 118 + dy - droopY, mastZ + swayZ, px, 118 + dy - droopY, mastZ + swayZ + 1, crimsonFlag, 'fabric');
    }
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_base_approach_step`,
      minX: -1.1,
      maxX: 1.1,
      minZ: 1.75,
      maxZ: 2.45,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_entry_chamber_floor`,
      minX: -0.55,
      maxX: 0.55,
      minZ: 0.65,
      maxZ: 1.75,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_upper_beacon_deck`,
      minX: -1.65,
      maxX: 1.65,
      minZ: -1.65,
      maxZ: 1.65,
      topY: 3.4,
      bottomY: 3.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishAlpineHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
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
  name: '雪峰烽火警戒棱堡',
  nameEn: 'Snowpeak Signal Beacon Bastion',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
