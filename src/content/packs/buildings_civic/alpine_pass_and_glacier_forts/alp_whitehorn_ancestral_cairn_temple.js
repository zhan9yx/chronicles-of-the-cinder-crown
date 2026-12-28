/**
 * @file src/content/packs/buildings_civic/alpine_pass_and_glacier_forts/alp_whitehorn_ancestral_cairn_temple.js
 * Whitehorn Ancestral Cairn Temple (`alpine_snowpeak`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (5.80m W x 5.40m H x 5.40m D -> 116 x 108 x 108 vox):
 * - Elevated circular/octagonal alpine summit slate terrace rimmed with granite boulders & snow drifts
 * - Ring of 6 weathered standing-stone runestones inlaid with glowing pale-cyan glyphs (`emissive_rune`),
 *   stacked cairn stone collars, snow caps & knotted crimson highland prayer ribbons (`fabric`)
 * - Monumental curved horned Whitehorn bronze arch altar (`brass` + dark `iron` structural spine)
 *   spanning open 1.60m+ clear sanctuary entrance (32 vox wide!) sweeping gracefully upward to 5.40m horns
 * - Hanging bronze wind-chime bells suspended strictly 6-connected under the bronze arch soffit
 * - Stepped central ancestral cairn altar cradling a faceted pale-cyan hearth shard (`emissive_rune`),
 *   dry stone offering bowls, wolf-fur prayer drapes (`fur`) & frost-dusted alpine pine tufts (`foliage`)
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawCrystalSpire,
  drawIcicle,
  drawLine6,
  finishAlpineHandle,
  hash2,
  hash3,
  octNorm,
  pinFootprintBounds,
} from './alpine_helpers.js';

export const entryId = 'alp_whitehorn_ancestral_cairn_temple';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_snowpeak';
export const ATLAS_BELT_ID = 'white_horn_range';
export const POLITY_ID = 'marches_ironthorn';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 voxels clear bronze arch passage

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'brass',
  'iron',
  'timber',
  'fur',
  'fabric',
  'snow',
  'ice',
  'foliage',
  'emissive_rune',
]);

function buildGrid() {
  const dimX = 124;
  const dimY = 116;
  const dimZ = 116;
  const cx = 62;
  const cz = 58;

  // Exact occupied bounds: 116 x 108 x 108 voxels = 5.80m W x 5.40m H x 5.40m D
  const xMin = 4;
  const xMax = 119;
  const zMin = 4;
  const zMax = 111;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const graniteXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x6f7884,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x3b424d,
    variation: 0.08,
    seed: 901,
  });
  const carvedGranite = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x5f6875,
    plane: 'xy',
    courseH: 7,
    blockW: 11,
    mortarHex: 0x303641,
    variation: 0.09,
    seed: 907,
  });
  const roughGranite = (x, y, z) => {
    const n = hash3(x >> 1, y >> 1, z >> 1, 919);
    return n > 0.65 ? 0x727c88 : n > 0.32 ? 0x545d68 : 0x3d444f;
  };
  const carvedGraniteZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x5c6572,
    plane: 'zy',
    courseH: 7,
    blockW: 11,
    mortarHex: 0x2e343f,
    variation: 0.09,
    seed: 913,
  });
  const hornBronze = (x, y, z) => {
    const joint = Math.sin(y * 0.25 + x * 0.14) * Math.cos(z * 0.18 + y * 0.12);
    if (joint > 0.78 && y < 86) return 0x4f7f78;
    const s = Math.sin(x * 0.2 + y * 0.24 + z * 0.22) * 0.5 + 0.5;
    return lerpColorHex(0x88672b, 0xe0ba62, s * 0.72 + 0.2);
  };
  const darkIron = paint('metal', 0x2b313a, { variance: 0.07 });
  const darkTimber = paint('timber', 0x463224, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 });
  const wolfFur = (x, y, z) => {
    const n = hash3(x >> 1, y, z >> 1, 937);
    const w = Math.sin(x * 0.35 + z * 0.3) * 0.5 + 0.5;
    return lerpColorHex(0x4b423c, 0x9b8f82, clamp(n * 0.6 + w * 0.4, 0, 1));
  };
  const prayerRibbon = (x, y, z) => {
    const stripe = Math.sin(y * 0.45 + x * 0.2) * 0.5 + 0.5;
    return lerpColorHex(0x7c2026, 0xb8383d, stripe * 0.75 + 0.15);
  };
  const snowCol = (x, y, z) => {
    const d = Math.sin(x * 0.14 + z * 0.16) * 0.5 + 0.5;
    return lerpColorHex(0xcde0f0, 0xf2f7fc, d * 0.68 + 0.24);
  };
  const iceCol = (x, y, z) => {
    const s = Math.sin(x * 0.32 + y * 0.25 + z * 0.28) * 0.5 + 0.5;
    return lerpColorHex(0x76c2e8, 0xdcf4ff, s * 0.72 + 0.2);
  };
  const alpineSprig = (x, y, z) => {
    const w = Math.sin(x * 0.28 + y * 0.2 + z * 0.25);
    return w > 0.35 ? 0x3f6e49 : w > -0.3 ? 0x285032 : 0x1b3722;
  };
  const cyanShard = (x, y, z) => {
    const p = Math.sin(x * 0.42 + y * 0.36 + z * 0.38) * 0.5 + 0.5;
    return p > 0.68 ? 0xe0fcff : p > 0.32 ? 0x5be0ff : 0x1f92c8;
  };

  // ---------------------------------------------------------------------------
  // 1. Stepped Summit Cairn Granite Terrace & Wind-Packed Snow Drifts (y = 0..10)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const rNorm = Math.hypot(dx / 57.5, dz / 53.5);
      const keepCardinal = (Math.abs(dx) >= 55 && Math.abs(dz) <= 9) || (Math.abs(dz) >= 51 && Math.abs(dx) <= 9);
      if (rNorm > 1.0 && !keepCardinal) continue;

      g.set(x, 0, z, roughGranite(x, 0, z), 'stone');
      g.set(x, 1, z, roughGranite(x, 1, z), 'stone');

      if (rNorm > 0.80) {
        // Outer alpine snow & rocky cairn rim fringe
        const dr = Math.sin(x * 0.14 + z * 0.16) + Math.cos(x * 0.08 - z * 0.13);
        const isStepApproach = dz > 30 && Math.abs(dx) < 22;
        if (isStepApproach) {
          g.set(x, 2, z, graniteXZ(x, 2, z), 'ashlar');
          g.set(x, 3, z, graniteXZ(x, 3, z), 'ashlar');
        } else {
          const isSnow = dr > -0.6;
          const h = isSnow ? Math.max(2, Math.min(5, Math.round(3.0 + dr * 1.1))) : 2;
          for (let y = 2; y <= h; y += 1) {
            g.set(x, y, z, isSnow ? snowCol(x, y, z) : roughGranite(x, y, z), isSnow ? 'snow' : 'stone');
          }
        }
      } else {
        // Lower stone ring pad (y = 2..6)
        g.box(x, 2, z, x, 5, z, roughGranite, 'stone');
        g.set(x, 6, z, graniteXZ(x, 6, z), 'ashlar');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, roughGranite, 'stone');

  // Upper circular/octagonal summit sanctuary floor (y = 7..10 -> 0.55m topY)
  for (let z = cz - 38; z <= cz + 36; z += 1) {
    for (let x = cx - 40; x <= cx + 40; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx / 39, dz / 36);
      if (r > 1.0) continue;
      g.box(x, 7, z, x, 9, z, roughGranite, 'stone');
      // Subtle radial bronze inlay ring embedded flush into dressed sanctuary floor!
      const isRing = Math.abs(r - 0.58) < 0.045;
      g.set(x, 10, z, isRing ? hornBronze(x, 10, z) : graniteXZ(x, 10, z), isRing ? 'brass' : 'ashlar');
    }
  }
  // Wide granite summit approach stairs (+Z)
  g.box(cx - 21, 2, cz + 35, cx + 21, 6, cz + 44, graniteXZ, 'ashlar');
  g.box(cx - 19, 6, cz + 31, cx + 19, 8, cz + 39, graniteXZ, 'ashlar');

  // Alpine rock cairn boulders & frost-dusted pine sprigs hugging outer terrace rim
  for (const [bx, bz, rx, ry, rz] of [
    [-42, -24, 7.0, 5.5, 6.5],
    [41, -22, 6.5, 5.0, 6.5],
    [-44, 16, 5.5, 4.0, 6.0],
    [43, 18, 6.0, 4.5, 5.5],
  ]) {
    g.ellipsoid(cx + bx, 3, cz + bz, rx, ry, rz, roughGranite, 'stone');
    g.ellipsoid(cx + bx, 6, cz + bz, rx * 0.78, 2.2, rz * 0.78, snowCol, 'snow');
    g.ellipsoid(cx + bx * 0.85, 5, cz + bz + 5, 3.5, 2.4, 3.0, alpineSprig, 'foliage');
    g.ellipsoid(cx + bx * 0.85, 7, cz + bz + 5, 2.6, 1.1, 2.2, snowCol, 'snow');
  }

  // ---------------------------------------------------------------------------
  // 2. Ring of 6 Standing Carved-Granite Runestones (Glowing Cyan Runes + Snow)
  // ---------------------------------------------------------------------------
  const stoneAngles = [
    Math.PI * 0.72,  // front-west
    Math.PI * 1.0,   // west
    Math.PI * 1.28,  // rear-west
    Math.PI * 1.72,  // rear-east
    0.0,             // east
    Math.PI * 0.28,  // front-east
  ];
  const stoneRingRx = 33.5;
  const stoneRingRz = 30.5;
  const stoneHeights = [40, 52, 48, 48, 52, 40];

  for (let i = 0; i < stoneAngles.length; i += 1) {
    const a = stoneAngles[i];
    const sx = Math.round(cx + Math.cos(a) * stoneRingRx);
    const sz = Math.round(cz + Math.sin(a) * stoneRingRz);
    const topY = 10 + stoneHeights[i];
    // Tilt monoliths very slightly inward toward sacred center hearth shard
    const tiltX = -Math.cos(a) * 3.5;
    const tiltZ = -Math.sin(a) * 3.5;

    // Stacked rough cairn stones anchoring monolith base
    g.ellipsoid(sx, 11, sz, 7.5, 3.5, 7.5, roughGranite, 'stone');
    for (let y = 10; y <= topY; y += 1) {
      const t = (y - 10) / stoneHeights[i];
      const ox = sx + tiltX * t;
      const oz = sz + tiltZ * t;
      const hw = t > 0.76 ? 4.8 * (1 - (t - 0.76) * 2.2) : 4.6 + Math.sin(t * Math.PI) * 1.1;
      const hd = 3.2;
      const rCeil = Math.ceil(hw + 1);
      // Orient stone flat face toward center
      const nx = Math.cos(a);
      const nz = Math.sin(a);
      for (let dz = -rCeil; dz <= rCeil; dz += 1) {
        for (let dx = -rCeil; dx <= rCeil; dx += 1) {
          const along = -dx * nz + dz * nx;
          const across = dx * nx + dz * nz;
          if (Math.abs(along) > hw || Math.abs(across) > hd) continue;
          const px = Math.round(ox + dx);
          const pz = Math.round(oz + dz);
          if (!g.inBounds(px, y, pz)) continue;
          // Bolder glowing pale-cyan rune sigils carved into inner and front-flanking faces!
          const isInnerFace = across < -hd + 1.6;
          const isOuterHint = (i === 0 || i === 5) && across > hd - 1.3;
          const isGlyph = (isInnerFace || isOuterHint) && t > 0.16 && t < 0.78 && (
            Math.abs(along) < 1.35 ||
            (Math.abs(along) < 3.2 && (Math.floor(y / 5) % 2 === 0) && y % 5 < 2)
          );
          if (isGlyph) {
            g.set(px, y, pz, cyanShard(px, y, pz), 'emissive_rune');
          } else {
            const stCol = Math.abs(nx) > Math.abs(nz) ? carvedGraniteZY(px, y, pz) : carvedGranite(px, y, pz);
            g.set(px, y, pz, t > 0.9 ? shadeColorHex(stCol, 1.08) : stCol, y < 18 ? 'stone' : 'ashlar');
          }
        }
      }
      // Snow cap pillow perched naturally atop each standing monolith
      if (y === topY) {
        g.ellipsoid(ox, topY + 1, oz, 3.8, 2.0, 3.2, snowCol, 'snow');
      }
    }
    // Tied crimson highland prayer ribbons fluttering off both side runestones (twin tails!)
    if (i === 1 || i === 4) {
      const side = i === 1 ? 1 : -1;
      g.box(sx + side * 4, 34, sz - 1, sx + side * 6, 36, sz + 1, darkIron, 'iron');
      drawBeam6(g, sx + side * 6, 35, sz - 1, sx + side * 12, 27, sz + 3, prayerRibbon, 'fabric', 0, 1, 1);
      drawBeam6(g, sx + side * 6, 33, sz + 1, sx + side * 10, 21, sz + 4, prayerRibbon, 'fabric', 0, 1, 1);
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Curved Horned Whitehorn Bronze Arch Altar (Clear Width 1.60m+, Peak 5.40m!)
  // ---------------------------------------------------------------------------
  // Massive stepped granite pedestal bases supporting arch legs (clear inner gap = 34 vox = 1.70m!)
  const archZ = cz + 2;
  const legInnerHalfX = 17; // >= 1.60m clear passage (34 vox = 1.70m)!
  for (const sx of [-1, 1]) {
    const px = cx + sx * 21;
    g.box(px - 4, 10, archZ - 5, px + 4, 17, archZ + 5, carvedGranite, 'ashlar');
    g.box(px - 5, 16, archZ - 6, px + 5, 18, archZ + 6, hornBronze, 'brass');
    // Dark iron socket collar clamping giant sweeping bronze arch ribs
    g.box(px - 4, 18, archZ - 4, px + 4, 24, archZ + 4, darkIron, 'iron');
  }

  // Main rounded-pointed Whitehorn bronze sanctuary arch rising to y = 78
  const archSteps = 44;
  for (let i = 0; i <= archSteps; i += 1) {
    const t = i / archSteps; // 0..1 across full arch span
    const theta = Math.PI * (1 - t); // PI -> 0
    const ax = cx + Math.cos(theta) * 21.0;
    const ay = 24 + Math.sin(theta) * 48.0 + Math.pow(Math.sin(theta), 3) * 6.0;
    const thick = 3.1 + Math.abs(Math.cos(theta)) * 1.1;
    const r = Math.ceil(thick);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dy = -r; dy <= r; dy += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > thick * thick + 0.4) continue;
          const isBand = i % 7 === 0 && (Math.abs(dz) >= thick - 0.8 || Math.abs(dx) >= thick - 0.8);
          g.set(
            Math.round(ax + dx), Math.round(ay + dy), Math.round(archZ + dz),
            isBand ? darkIron(ax + dx, ay + dy, archZ + dz) : hornBronze(ax + dx, ay + dy, archZ + dz),
            isBand ? 'iron' : 'brass'
          );
        }
      }
    }
  }
  // Timber cross-collar beneath arch apex holding hanging wind-chime bells
  g.box(cx - 15, 62, archZ - 2, cx + 15, 65, archZ + 2, darkTimber, 'timber');
  g.box(cx - 16, 62, archZ - 2, cx - 14, 65, archZ + 2, darkIron, 'iron');
  g.box(cx + 14, 62, archZ - 2, cx + 16, 65, archZ + 2, darkIron, 'iron');

  // Sweeping Dramatic Outward Whitehorn Bronze Horns Crowning exact y = 107 (5.40m!)
  for (const sx of [-1, 1]) {
    const pts = [
      { x: cx + sx * 10, y: 74, z: archZ, r: 3.6 },
      { x: cx + sx * 22, y: 80, z: archZ - 1, r: 3.0 },
      { x: cx + sx * 33, y: 90, z: archZ, r: 2.3 },
      { x: cx + sx * 36, y: 100, z: archZ + 2, r: 1.7 },
      { x: cx + sx * 32, y: 106, z: archZ + 3, r: 1.2 },
    ];
    for (let s = 0; s < pts.length - 1; s += 1) {
      const p0 = pts[s];
      const p1 = pts[s + 1];
      drawLine6(g, p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, hornBronze, 'brass', Math.max(1.0, (p0.r + p1.r) * 0.48));
      // Riveted iron band around horn midpoint
      if (s === 1) {
        g.ellipsoid(p1.x, p1.y, p1.z, 3.2, 2.2, 3.2, darkIron, 'iron');
      }
    }
    // Solid 2x2-vox capped bronze horn tip touching exact y = 107 (5.40m!)
    g.box(cx + sx * 32 - 1, 105, archZ + 2, cx + sx * 32, 107, archZ + 3, 0xdfb962, 'brass');
  }
  // Central bronze sun-crest finial tying horn bases together
  g.ellipsoid(cx, 79, archZ, 4.5, 4.5, 2.8, hornBronze, 'brass');
  g.ellipsoid(cx, 79, archZ + 1, 2.2, 2.2, 2.0, cyanShard, 'emissive_rune');

  // Hanging Bronze Wind-Chime Bells (2-vox-thick 6-connected iron rods anchored into cross-collar!)
  for (const [bx, bellLen] of [[cx - 10, 11], [cx, 15], [cx + 10, 11]]) {
    const bellBottom = 62 - bellLen;
    drawBeam6(g, bx, 62, archZ, bx, bellBottom + 3, archZ, darkIron, 'iron', 1, 0, 1);
    // Flared turned bronze chime bell
    for (let dy = 0; dy <= 7; dy += 1) {
      const t = dy / 7;
      const rOut = t < 0.3 ? 3.2 - t * 2.0 : 2.6 - (t - 0.3) * 1.4;
      const y = bellBottom + dy;
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d <= rOut) {
            g.set(bx + dx, y, archZ + dz, shadeColorHex(hornBronze(bx + dx, y, archZ + dz), t < 0.2 ? 1.15 : 0.96), 'brass');
          }
        }
      }
    }
    // Iron clapper bead underneath chime mouth
    g.box(bx, bellBottom - 2, archZ, bx + 1, bellBottom, archZ + 1, darkIron, 'iron');
    // Tiny hanging icicle glint on outer wind-chime rim
    if (bx !== cx) {
      drawIcicle(g, bx + (bx < cx ? -2 : 2), bellBottom, archZ + 2, 3, iceCol, 0);
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Central Ancestral Cairn Altar, Pale-Cyan Hearth Shard, Fur & Dry Bowls
  // ---------------------------------------------------------------------------
  const altZ = cz - 6; // Centered cleanly behind arch threshold so entrance feels soaring & open!
  // Stepped carved octagonal cairn pedestal dais
  for (let y = 11; y <= 16; y += 1) {
    const r = y < 14 ? 17 : 13;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (octNorm(dx, dz, r) <= 1.0) {
          g.set(cx + dx, y, altZ + dz, y === 16 ? graniteXZ(cx + dx, y, altZ + dz) : carvedGranite(cx + dx, y, altZ + dz), 'ashlar');
        }
      }
    }
  }
  // Stacked central cairn altar core draped with wolf-fur ceremonial runner (`fur`)
  g.box(cx - 7, 17, altZ - 6, cx + 7, 25, altZ + 6, carvedGranite, 'ashlar');
  g.box(cx - 8, 24, altZ - 7, cx + 8, 26, altZ + 7, graniteXZ, 'ashlar');
  g.box(cx - 4, 18, altZ + 6, cx + 4, 26, altZ + 8, wolfFur, 'fur');
  g.box(cx - 4, 26, altZ - 6, cx + 4, 27, altZ + 6, wolfFur, 'fur');
  // Four brass corner anchor bosses
  for (const [ox, oz] of [[-7, -6], [7, -6], [-7, 6], [7, 6]]) {
    g.box(cx + ox - 1, 24, altZ + oz - 1, cx + ox + 1, 26, altZ + oz + 1, hornBronze, 'brass');
  }

  // Towering Faceted Pale-Cyan Hearth Crystal Shard (`emissive_rune`)!
  drawCrystalSpire(g, {
    cx,
    cz: altZ,
    y0: 25,
    y1: 54,
    baseRadius: 3.4,
    midRadius: 5.0,
    tipRadius: 1.3,
    shoulderT: 0.72,
    deepHex: 0x1c88be,
    midHex: 0x5be0ff,
    highHex: 0xe2fcff,
    matKey: 'emissive_rune',
  });
  drawCrystalSpire(g, {
    cx: cx - 5,
    cz: altZ + 1,
    y0: 25,
    y1: 41,
    baseRadius: 2.0,
    midRadius: 2.8,
    tipRadius: 1.0,
    tiltX: -3,
    tiltZ: 2,
    deepHex: 0x1e80b4,
    midHex: 0x62d9f8,
    highHex: 0xdffbff,
    matKey: 'ice',
    rotOffset: 0.5,
  });
  drawCrystalSpire(g, {
    cx: cx + 5,
    cz: altZ - 1,
    y0: 25,
    y1: 39,
    baseRadius: 2.0,
    midRadius: 2.7,
    tipRadius: 1.0,
    tiltX: 3,
    tiltZ: -1,
    deepHex: 0x1e80b4,
    midHex: 0x62d9f8,
    highHex: 0xdffbff,
    matKey: 'ice',
    rotOffset: 1.1,
  });

  // Two carved dry offering stone bowls flanking dais (ZERO static fluid!)
  for (const sx of [-1, 1]) {
    const ox = cx + sx * 12;
    const oz = altZ + 8;
    g.box(ox - 2, 11, oz - 2, ox + 2, 15, oz + 2, roughGranite, 'stone');
    g.box(ox - 3, 16, oz - 3, ox + 3, 18, oz + 3, hornBronze, 'brass');
    g.clearBox(ox - 2, 17, oz - 2, ox + 2, 18, oz + 2);
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_approach_steps`,
      minX: -1.05,
      maxX: 1.05,
      minZ: 1.55,
      maxZ: 2.25,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_sanctuary_terrace`,
      minX: -1.9,
      maxX: 1.9,
      minZ: -1.75,
      maxZ: 1.65,
      topY: 0.55,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_altar_dais_step`,
      minX: -0.85,
      maxX: 0.85,
      minZ: -1.15,
      maxZ: 0.5,
      topY: 0.85,
      bottomY: 0.55,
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
  name: '白角先祖石堆圣坛',
  nameEn: 'Whitehorn Ancestral Cairn Temple',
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
