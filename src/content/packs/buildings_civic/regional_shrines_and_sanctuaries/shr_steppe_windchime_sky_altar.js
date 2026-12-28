/**
 * @file src/content/packs/buildings_civic/regional_shrines_and_sanctuaries/shr_steppe_windchime_sky_altar.js
 * Steppe Windchime Sky Altar (`steppe_windgrass_plateau`, `neutral_steppe_nomad_khanate`).
 *
 * Sculpted at VS = 0.05m (4.80m W x 5.00m H x 4.40m D):
 * - Wind-scoured golden sand & steppe windgrass apron anchoring three stepped
 *   ochre-sandstone terraces with geometric carved curbs & front ceremonial stairs (+Z)
 * - Twin battered carved cedar sky-portal uprights crowned by expressive sculpted
 *   horse-head totem finials rising cleanly to exact 5.00m height
 * - Double cedar cross-lintels with chevron brackets & gilded brass end-caps
 * - Fluttering crimson, saffron-gold, and sky-azure prayer ribbons (strictly 2-vox thick,
 *   6-connected across every wind wave for rock-solid LOD1 survival!)
 * - Five graduated tuned brass wind-chimes hanging beneath the lower beam with striker sails
 * - Carved bronze incense tripod resting squarely on the upper altar platform with dry ash
 *   and glowing amber ember-incense coals (`emissive_rune`)
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawLine6,
  finishShrineHandle,
  hash2,
  pinFootprintBounds,
} from './shrine_helpers.js';

export const entryId = 'shr_steppe_windchime_sky_altar';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'steppe_windgrass_plateau';
export const ATLAS_BELT_ID = 'wind_grassland';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'sand',
  'timber',
  'brass',
  'iron',
  'fabric',
  'silk',
  'foliage',
  'soil',
  'emissive_rune',
]);

/**
 * Sculpt an expressive carved cedar horse-head totem crowning a sky-altar upright.
 * `dirX` points outward (-1 west, +1 east) so the twin horse heads survey the steppe.
 */
function drawHorseHeadFinial(g, baseX, baseY, baseZ, dirX, cedarFn, brassFn) {
  // Arched muscular neck curving slightly outward
  g.sculptTaperedSpine([
    { x: baseX, y: baseY, z: baseZ, rx: 4.0, ry: 2.0, rz: 3.4 },
    { x: baseX + dirX * 1.5, y: baseY + 6, z: baseZ, rx: 3.6, ry: 2.0, rz: 3.0 },
    { x: baseX + dirX * 3.2, y: baseY + 12, z: baseZ, rx: 3.2, ry: 2.0, rz: 2.6 },
  ], { matKey: 'timber', colorFn: cedarFn, stepsPerSeg: 7 });

  // Sculpted horse head & tapered muzzle projecting cleanly outward
  const skullX = baseX + dirX * 3.8;
  const skullY = baseY + 14;
  g.sculptTaperedSpine([
    { x: skullX, y: skullY, z: baseZ, rx: 2.8, ry: 3.2, rz: 2.7 },
    { x: skullX + dirX * 4.2, y: skullY - 1.6, z: baseZ, rx: 2.3, ry: 2.4, rz: 2.1 },
    { x: skullX + dirX * 7.8, y: skullY - 3.6, z: baseZ, rx: 1.5, ry: 1.7, rz: 1.5 },
  ], { matKey: 'timber', colorFn: cedarFn, stepsPerSeg: 6 });

  // Swept-back notched horse mane crest along rear of neck
  for (let i = 0; i <= 11; i += 1) {
    const t = i / 11;
    const mx = Math.round(baseX - dirX * 3.2 + t * dirX * 3.8);
    const my = baseY + 2 + i;
    const notch = (i % 3 === 0) ? 1 : 2;
    g.box(mx - notch, my, baseZ - 1, mx + notch, my, baseZ + 1, shadeColorHex(cedarFn(mx, my, baseZ), 0.78), 'timber');
  }

  // Alert pricked ears rising near top crest (clamped safely <= y = 99 -> 5.00m!)
  for (const ez of [-1, 1]) {
    const earBaseZ = baseZ + ez * 1.8;
    drawLine6(g, skullX - dirX * 0.5, skullY + 2, earBaseZ, skullX - dirX * 1.2, Math.min(99, skullY + 6), earBaseZ, cedarFn, 'timber', 0.7);
  }

  // Gilded brass bridle collar ring & carved horse eye studs
  g.box(skullX + dirX * 2 - 1, skullY - 4, baseZ - 3, skullX + dirX * 2 + 1, skullY + 1, baseZ + 3, brassFn, 'brass');
  g.set(skullX + dirX * 2, skullY + 1, baseZ + 3, brassFn(skullX, skullY, baseZ), 'brass');
  g.set(skullX + dirX * 2, skullY + 1, baseZ - 3, brassFn(skullX, skullY, baseZ), 'brass');
  g.box(skullX + dirX * 6, skullY - 4, baseZ - 2, skullX + dirX * 6, skullY - 3, baseZ + 2, brassFn, 'brass');
}

/**
 * Draw a 2-vox-thick, 6-connected wind-rippled prayer ribbon hanging from (x0, yTop, z0).
 * Every vertical step bridges laterally in X/Z so ribbons survive LOD1 and never detach.
 */
function drawPrayerRibbon(g, x0, yTop, z0, length, width, colFn, matKey, phase, driftDir = 1) {
  let prevX = Math.round(x0);
  let prevZ = Math.round(z0);
  // Solid knot wrap encircling overhead cord/arm
  g.box(prevX, yTop - 1, prevZ - 1, prevX + width - 1, yTop + 1, prevZ + 1, colFn, matKey);

  for (let d = 1; d <= length; d += 1) {
    const t = d / length;
    const y = yTop - d;
    const swayX = Math.round(x0 + driftDir * Math.pow(t, 1.35) * 4.2 + Math.sin(d * 0.32 + phase) * 1.1);
    const swayZ = Math.round(z0 + Math.pow(t, 1.2) * 3.8 + Math.cos(d * 0.28 + phase) * 1.0);
    // Bridge horizontal offset at y+1 to guarantee 6-connected vertical continuity
    if (swayX !== prevX || swayZ !== prevZ) {
      drawBeam6(g, prevX, y + 1, prevZ, swayX, y + 1, swayZ, colFn, matKey, Math.max(0, width - 1), 0, 1);
    }
    const curW = t > 0.85 ? Math.max(1, width - 1) : width;
    g.box(swayX, y, swayZ, swayX + curW - 1, y, swayZ + 1, (px, py, pz) => (
      shadeColorHex(colFn(px, py, pz), 0.92 + 0.14 * Math.sin(d * 0.45 + phase))
    ), matKey);
    prevX = swayX;
    prevZ = swayZ;
  }
}

function buildGrid() {
  const dimX = 104;
  const dimY = 108;
  const dimZ = 96;
  const cx = 52;
  const cz = 48;

  // Exact target footprint: 96 x 100 x 88 voxels = 4.80m W x 5.00m H x 4.40m D
  const xMin = 4;
  const xMax = 99;
  const zMin = 4;
  const zMax = 91;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const ochreXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc9965d,
    plane: 'xy',
    courseH: 6,
    blockW: 11,
    mortarHex: 0x825932,
    variation: 0.08,
    seed: 301,
  });
  const ochreZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xbe8b53,
    plane: 'zy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x7b532d,
    variation: 0.08,
    seed: 307,
  });
  const ochreXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd0a067,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x8a6139,
    variation: 0.07,
    seed: 311,
  });
  const darkSandstone = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x996b42,
    plane: 'xy',
    courseH: 4,
    blockW: 8,
    mortarHex: 0x5c3c22,
    variation: 0.08,
    seed: 317,
  });
  const steppeSand = (x, y, z) => {
    const ripple = Math.sin(x * 0.22 + Math.sin(z * 0.14) * 1.6) * 0.5 + 0.5;
    return lerpColorHex(0xb89362, 0xd8b885, ripple * 0.72 + hash2(x >> 1, z >> 1, 331) * 0.22);
  };
  const steppeSoil = paint('plaster', 0x6f5538, { plane: 'xz', variance: 0.09 });
  const cedarWood = paint('timber', 0x663621, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 });
  const bronzeMetal = (x, y, z) => {
    const s = Math.sin(x * 0.25 + y * 0.22 + z * 0.28) * 0.5 + 0.5;
    return lerpColorHex(0x8e6732, 0xd4a64a, s * 0.75 + 0.18);
  };
  const ironDark = paint('metal', 0x3b3834, { variance: 0.07 });
  const windGrass = (x, y, z) => {
    const w = Math.sin(x * 0.25 + z * 0.19) * 0.5 + 0.5;
    return lerpColorHex(0x767a3e, 0xc3aa5a, w);
  };
  const crimsonCloth = paint('silk', 0xc9382f, { variance: 0.06 });
  const goldCloth = paint('silk', 0xe2ae34, { variance: 0.06 });
  const azureCloth = paint('silk', 0x2d79c2, { variance: 0.06 });
  const emberIncense = (x, y, z) => {
    const p = Math.sin(x * 0.5 + z * 0.5) * 0.5 + 0.5;
    return p > 0.55 ? 0xffd778 : 0xe86e20;
  };

  // ---------------------------------------------------------------------------
  // 1. Steppe Sand Apron & Three-Tier Ochre-Sandstone Altar Platform (y = 0..24)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const adx = Math.abs(dx);
      const adz = Math.abs(dz);
      const oct = Math.max(adx / 46, adz / 42, (adx + adz) / 72);
      const keepCardinal = (adx >= 44 && adz <= 6) || (adz >= 40 && adx <= 6);
      if (oct > 1.0 && !keepCardinal) continue;

      const isOuter = oct > 0.86;
      const h = isOuter ? 1 : 2;
      for (let y = 0; y <= h; y += 1) {
        if (y === 0) {
          g.set(x, y, z, steppeSoil(x, y, z), 'soil');
        } else {
          g.set(x, y, z, steppeSand(x, y, z), 'sand');
        }
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, darkSandstone, 'stone');

  // Dry windswept sage-gold windgrass tufts along outer sand border
  const tufts = [
    [cx - 38, 2, cz + 26], [cx + 39, 2, cz + 24], [cx - 36, 2, cz - 26],
    [cx + 36, 2, cz - 24], [cx - 42, 2, cz + 2],  [cx + 42, 2, cz - 4],
    [cx - 26, 2, cz + 35], [cx + 28, 2, cz + 34],
  ];
  for (const [tx, ty, tz] of tufts) {
    g.ellipsoid(tx, ty, tz, 2.2, 1.4, 2.2, windGrass, 'foliage');
    for (let b = 0; b < 5; b += 1) {
      const ang = (b / 5) * Math.PI * 2;
      drawLine6(g, tx, ty, tz, tx + Math.cos(ang) * 3.2 + 1.0, ty + 5 + (b % 3), tz + Math.sin(ang) * 3.2, windGrass, 'foliage', 0.9);
    }
  }

  // Helper for chamfered stepped ochre-sandstone terrace tiers
  const stampTerrace = (hx, hz, cut, y0, y1, hasFret = true) => {
    for (let y = y0; y <= y1; y += 1) {
      for (let dz = -hz; dz <= hz; dz += 1) {
        for (let dx = -hx; dx <= hx; dx += 1) {
          if (Math.abs(dx) + Math.abs(dz) > hx + hz - cut) continue;
          const isEdge = Math.abs(dx) >= hx - 1 || Math.abs(dz) >= hz - 1 || Math.abs(dx) + Math.abs(dz) >= hx + hz - cut - 1;
          const isLip = y === y1;
          if (isLip) {
            g.set(cx + dx, y, cz + dz, isEdge ? shadeColorHex(ochreXZ(cx + dx, y, cz + dz), 1.07) : ochreXZ(cx + dx, y, cz + dz), 'ashlar');
          } else if (isEdge && hasFret && y === y1 - 2 && ((dx + dz) % 6 === 0)) {
            g.set(cx + dx, y, cz + dz, bronzeMetal(cx + dx, y, cz + dz), 'brass');
          } else if (isEdge) {
            g.set(cx + dx, y, cz + dz, Math.abs(dx) >= hx - 1 ? ochreZY(cx + dx, y, cz + dz) : ochreXY(cx + dx, y, cz + dz), y < y0 + 2 ? 'stone' : 'ashlar');
          } else {
            g.set(cx + dx, y, cz + dz, darkSandstone(cx + dx, y, cz + dz), 'stone');
          }
        }
      }
    }
  };

  stampTerrace(38, 33, 12, 2, 8);   // Tier 1: y = 8  (0.45m)
  stampTerrace(33, 27, 10, 9, 16);  // Tier 2: y = 16 (0.85m)
  stampTerrace(28, 22, 8, 17, 24);  // Tier 3: y = 24 (1.25m)

  // Engraved nomad compass ring inlaid on top platform around incense tripod
  for (let dz = -13; dz <= 13; dz += 1) {
    for (let dx = -13; dx <= 13; dx += 1) {
      const r = Math.hypot(dx, dz - 2);
      if (r >= 9.6 && r <= 11.2) {
        g.set(cx + dx, 24, cz + dz, bronzeMetal(cx + dx, 24, cz + dz), 'brass');
      }
    }
  }

  // Wide front ceremonial sandstone stairs (+Z) climbing smoothly from apron to top terrace
  const steps = [
    { y0: 2, y1: 5,  z0: cz + 29, z1: cz + 38 },
    { y0: 2, y1: 9,  z0: cz + 26, z1: cz + 33 },
    { y0: 2, y1: 13, z0: cz + 22, z1: cz + 28 },
    { y0: 2, y1: 17, z0: cz + 18, z1: cz + 24 },
    { y0: 2, y1: 21, z0: cz + 14, z1: cz + 21 },
  ];
  for (const st of steps) {
    g.box(cx - 12, st.y0, st.z0, cx + 12, st.y1, st.z1, ochreXY, 'ashlar');
    g.box(cx - 12, st.y1, st.z1 - 3, cx + 12, st.y1, st.z1, ochreXZ, 'ashlar');
  }
  // Sloped stepped flanking sandstone cheek curbs matching stair rise with bronze cap finials
  for (const sx of [-1, 1]) {
    const bx0 = sx < 0 ? cx - 16 : cx + 13;
    const bx1 = sx < 0 ? cx - 13 : cx + 16;
    for (let z = cz + 21; z <= cz + 39; z += 1) {
      const t = (z - (cz + 21)) / 18;
      const curbTop = Math.round(25 - t * 15);
      g.box(bx0, 2, z, bx1, curbTop, z, ochreZY, 'ashlar');
      g.box(bx0, curbTop, z, bx1, curbTop + 1, z, ochreXZ, 'ashlar');
    }
    // Low bronze-capped guardian bollard terminating foot of stair cheek wall
    g.box(bx0 - 1, 2, cz + 36, bx1 + 1, 13, cz + 40, darkSandstone, 'stone');
    g.box(bx0, 13, cz + 37, bx1, 14, cz + 39, bronzeMetal, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 2. Twin Carved Cedar Uprights, Horse-Head Totems & Overhead Lintels (5.00m)
  // ---------------------------------------------------------------------------
  const postZ = cz - 9;
  const postOffsets = [-23, 23];

  for (let i = 0; i < postOffsets.length; i += 1) {
    const px = cx + postOffsets[i];
    const dirX = i === 0 ? -1 : 1;
    // Carved sandstone pedestal plinth collar anchoring cedar post to terrace
    g.box(px - 6, 25, postZ - 5, px + 6, 30, postZ + 5, darkSandstone, 'stone');
    g.box(px - 5, 31, postZ - 4, px + 5, 33, postZ + 4, bronzeMetal, 'brass');

    // Slightly battered massive carved cedar shaft (y = 33..78)
    for (let y = 33; y <= 78; y += 1) {
      const t = (y - 33) / 45;
      const hx = Math.max(2, Math.round(4.0 - t * 0.8));
      const hz = Math.max(2, Math.round(3.6 - t * 0.6));
      const col = (y % 11 === 0) ? bronzeMetal : cedarWood;
      const mat = (y % 11 === 0) ? 'brass' : 'timber';
      g.box(px - hx, y, postZ - hz, px + hx, y, postZ + hz, col, mat);
    }

    // Carved horse-head totem finial crowning upright (reaches exact y = 99 -> 5.00m!)
    drawHorseHeadFinial(g, px, 79, postZ, dirX, cedarWood, bronzeMetal);

    // Side projecting prayer-banner arm (extends outward 16 vox)
    const armEndX = px + dirX * 16;
    drawBeam6(g, px, 64, postZ - 1, armEndX, 64, postZ - 1, cedarWood, 'timber', 1, 1, 2);
    g.box(armEndX - 1, 63, postZ - 2, armEndX + 1, 66, postZ + 2, bronzeMetal, 'brass');
    // Diagonal cedar brace supporting banner arm from below
    drawLine6(g, px, 52, postZ, armEndX - dirX * 3, 64, postZ, cedarWood, 'timber', 1.15);
  }

  // Lower carved cedar sky-lintel beam (y = 66..70) + chevron brackets
  g.box(cx - 32, 66, postZ - 3, cx + 32, 70, postZ + 3, cedarWood, 'timber');
  g.box(cx - 34, 65, postZ - 4, cx - 31, 71, postZ + 4, bronzeMetal, 'brass');
  g.box(cx + 31, 65, postZ - 4, cx + 34, 71, postZ + 4, bronzeMetal, 'brass');
  // Upper sweeping nomad saddle-arch lintel beam (y = 75..79 with lifted upturned wing tips!)
  for (let x = cx - 38; x <= cx + 38; x += 1) {
    const dx = Math.abs(x - cx);
    const lift = dx > 22 ? Math.round(Math.pow((dx - 22) / 16, 1.6) * 5.2) : 0;
    const ly = 75 + lift;
    g.box(x, ly, postZ - 4, x, ly + 4, postZ + 4, dx > 34 ? bronzeMetal : cedarWood, dx > 34 ? 'brass' : 'timber');
    g.box(x, ly + 4, postZ - 3, x, ly + 5, postZ + 3, shadeColorHex(bronzeMetal(x, ly, postZ), 0.96), 'brass');
  }
  // Ornate central sun-crescent nomad medallion straddling upper lintels
  g.box(cx - 4, 70, postZ - 3, cx + 4, 75, postZ + 3, cedarWood, 'timber');
  g.ellipsoid(cx, 83, postZ, 4.0, 4.0, 2.0, bronzeMetal, 'brass');
  g.ellipsoid(cx + 1, 84, postZ, 2.6, 2.6, 2.2, 0x423326, 'iron'); // Crescent hollow visual contrast
  g.ellipsoid(cx - 1, 83, postZ + 2, 1.4, 1.4, 1.2, 0xffdd78, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 3. Fluttering Crimson / Gold / Azure Prayer Ribbons (2-Vox Thick, 6-Connected!)
  // ---------------------------------------------------------------------------
  // Braided overhead catenary prayer cords anchored between twin uprights
  const cordPts = [];
  for (let i = 0; i <= 12; i += 1) {
    const t = i / 12;
    const x = Math.round(cx - 21 + t * 42);
    const sag = Math.round(Math.sin(t * Math.PI) * 3.5);
    const y = 60 - sag;
    cordPts.push([x, y, postZ + 3]);
    if (i > 0) {
      const [px, py, pz] = cordPts[i - 1];
      drawLine6(g, px, py, pz, x, y, postZ + 3, ironDark, 'iron', 0.7);
    }
  }
  // Anchor cord ends cleanly back into cedar upright shafts
  drawLine6(g, cx - 23, 60, postZ, cx - 21, 60, postZ + 3, ironDark, 'iron', 0.8);
  drawLine6(g, cx + 23, 60, postZ, cx + 21, 60, postZ + 3, ironDark, 'iron', 0.8);

  // Side-arm long windswept crimson/gold/azure khata banners (2-vox thick!)
  drawPrayerRibbon(g, cx - 37, 64, postZ - 1, 28, 3, crimsonCloth, 'fabric', 0.4, -0.7);
  drawPrayerRibbon(g, cx - 31, 64, postZ - 1, 23, 2, goldCloth, 'silk', 1.3, -0.5);
  drawPrayerRibbon(g, cx + 35, 64, postZ - 1, 27, 3, azureCloth, 'fabric', 0.9, 0.7);
  drawPrayerRibbon(g, cx + 29, 64, postZ - 1, 22, 2, crimsonCloth, 'silk', 2.0, 0.5);

  // Central catenary fluttering ribbon curtain clearing the bronze incense tripod
  drawPrayerRibbon(g, cx - 17, 58, postZ + 3, 18, 2, azureCloth, 'fabric', 0.2, 0.4);
  drawPrayerRibbon(g, cx - 11, 57, postZ + 3, 14, 2, crimsonCloth, 'silk', 1.0, 0.6);
  drawPrayerRibbon(g, cx - 5,  56, postZ + 3, 11, 2, goldCloth, 'silk', 1.9, 0.5);
  drawPrayerRibbon(g, cx + 3,  56, postZ + 3, 13, 2, crimsonCloth, 'fabric', 2.5, 0.6);
  drawPrayerRibbon(g, cx + 9,  57, postZ + 3, 16, 2, azureCloth, 'silk', 0.7, 0.5);
  drawPrayerRibbon(g, cx + 15, 58, postZ + 3, 19, 2, goldCloth, 'fabric', 1.5, 0.4);

  // ---------------------------------------------------------------------------
  // 4. Hanging Tuned Brass Wind-Chimes (5 Graduated Pipes Beneath Lower Lintel)
  // ---------------------------------------------------------------------------
  const chimes = [
    [-14, 14], [-7, 17], [0, 20], [7, 16], [14, 13],
  ];
  for (let i = 0; i < chimes.length; i += 1) {
    const [ox, len] = chimes[i];
    const chX = cx + ox;
    const chZ = postZ - 1;
    // Solid brass hanger rod tied directly into cedar beam (y = 66..61)
    drawBeam6(g, chX, 66, chZ, chX, 60, chZ, bronzeMetal, 'brass', 1, 0, 1);
    // Graduated hollow-look tuned brass chime tube (2x2 footprint so LOD1 reads crisp!)
    const tubeTop = 60;
    const tubeBot = tubeTop - len;
    g.box(chX, tubeBot, chZ, chX + 1, tubeTop, chZ + 1, (x, y, z) => (
      shadeColorHex(bronzeMetal(x, y, z), y === tubeBot ? 1.15 : 0.98)
    ), 'brass');
    // Striker sail pendant dropping below tube
    drawLine6(g, chX, tubeBot, chZ, chX, tubeBot - 4, chZ, ironDark, 'iron', 0.65);
    g.box(chX - 1, tubeBot - 7, chZ, chX + 1, tubeBot - 4, chZ + 1, i % 2 === 0 ? goldCloth : crimsonCloth, 'silk');
  }

  // ---------------------------------------------------------------------------
  // 5. Carved Bronze Incense Tripod (Upper Terrace Center, y = 25..41)
  // ---------------------------------------------------------------------------
  const trX = cx;
  const trZ = cz + 4;
  // Three splayed curved bronze legs anchored squarely on upper stone terrace (y = 25)
  for (let i = 0; i < 3; i += 1) {
    const ang = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const fx = trX + Math.cos(ang) * 7.2;
    const fz = trZ + Math.sin(ang) * 7.2;
    const kx = trX + Math.cos(ang) * 5.0;
    const kz = trZ + Math.sin(ang) * 5.0;
    drawLine6(g, fx, 25, fz, kx, 30, kz, bronzeMetal, 'brass', 1.1);
    drawLine6(g, kx, 30, kz, trX + Math.cos(ang) * 3.8, 34, trZ + Math.sin(ang) * 3.8, bronzeMetal, 'brass', 1.0);
    g.box(Math.round(fx) - 1, 25, Math.round(fz) - 1, Math.round(fx) + 1, 26, Math.round(fz) + 1, bronzeMetal, 'brass');
  }
  // Ribbed bronze cauldron belly with raised flanged lip & twin loop handles
  for (let y = 32; y <= 39; y += 1) {
    const t = (y - 32) / 7;
    const rOuter = y === 39 ? 6.8 : 4.2 + Math.sin(t * Math.PI) * 3.1;
    const rInner = y <= 34 ? 0 : Math.max(0, rOuter - 1.6);
    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOuter) continue;
        if (y <= 34 || d >= rInner) {
          const band = (y === 35 || y === 39) ? 1.14 : 0.96;
          g.set(trX + dx, y, trZ + dz, shadeColorHex(bronzeMetal(trX + dx, y, trZ + dz), band), 'brass');
        } else if (y === 35 || y === 36) {
          // Dry dark wood-ash incense bed
          g.set(trX + dx, y, trZ + dz, 0x3f3732, 'soil');
        }
      }
    }
  }
  // Twin upturned bronze ritual loop handles flanking cauldron rim
  for (const sx of [-1, 1]) {
    const hx = trX + sx * 7;
    g.box(hx - 1, 37, trZ - 1, hx + 1, 41, trZ + 1, bronzeMetal, 'brass');
    g.clear(hx, 39, trZ);
  }
  // Glowing sacred ember-incense coals tucked cleanly in ash bed
  g.ellipsoid(trX, 37, trZ, 2.8, 1.3, 2.8, emberIncense, 'emissive_rune');
  g.ellipsoid(trX, 38, trZ, 1.5, 1.2, 1.5, 0xffe490, 'emissive_rune');

  // Flanking carved dark cedar ancestor offering tables behind tripod
  for (const ox of [-13, 13]) {
    const tx = cx + ox;
    const tz = cz - 14;
    g.box(tx - 4, 25, tz - 3, tx + 4, 29, tz + 3, cedarWood, 'timber');
    g.box(tx - 5, 29, tz - 4, tx + 5, 30, tz + 4, darkSandstone, 'ashlar');
    g.ellipsoid(tx, 31, tz, 2.2, 1.2, 2.2, bronzeMetal, 'brass');
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_lower_terrace`,
      minX: -1.9,
      maxX: 1.9,
      minZ: -1.65,
      maxZ: 1.65,
      topY: 0.45,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_front_stairs`,
      minX: -0.6,
      maxX: 0.6,
      minZ: 1.05,
      maxZ: 1.9,
      topY: 0.65,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_middle_terrace`,
      minX: -1.65,
      maxX: 1.65,
      minZ: -1.35,
      maxZ: 1.35,
      topY: 0.85,
      bottomY: 0.45,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_upper_altar_platform`,
      minX: -1.4,
      maxX: 1.4,
      minZ: -1.1,
      maxZ: 1.1,
      topY: 1.25,
      bottomY: 0.85,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishShrineHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    heightGroundShade: 0.10,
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
  name: '草原风铃苍穹祭坛',
  nameEn: 'Steppe Windchime Sky Altar',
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
