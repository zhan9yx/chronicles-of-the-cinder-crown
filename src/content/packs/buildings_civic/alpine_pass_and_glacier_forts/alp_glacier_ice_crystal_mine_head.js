/**
 * @file src/content/packs/buildings_civic/alpine_pass_and_glacier_forts/alp_glacier_ice_crystal_mine_head.js
 * Glacier Ice-Crystal Mine Head (`alpine_snowpeak`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (6.20m W x 5.60m H x 5.20m D -> 124 x 112 x 104 vox):
 * - Stepped snow-capped glacial granite cliff outcrop inlaid with faceted `glaze` & `ice` veins
 * - Heavy timber-shored mine entrance adit (1.40m clear width = 28 vox, 2.20m clear height = 44 vox)
 *   recessed deeply into the cliff with mortised cross-beams, iron strap plates & interior shoring ribs
 * - Hanging warm brass miner's lantern (`brass` cage + amber `emissive_rune`) suspended from portal beam
 * - Iron A-frame headframe hoist with diagonal lattice cross-bracing, crown pulley wheel & dual cables
 * - Twin forged-iron rails on timber sleepers leading out of the mine mouth to a riveted iron ore-cart
 *   brimmed generously with glowing faceted cyan ice-quartz crystals (`emissive_rune` + `ice`)
 * - Stacked cut-endgrain shoring logs on west yard flank & gleaming icicle eaves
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
  pinFootprintBounds,
} from './alpine_helpers.js';

export const entryId = 'alp_glacier_ice_crystal_mine_head';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_snowpeak';
export const ATLAS_BELT_ID = 'white_horn_range';
export const POLITY_ID = 'commonwealth_copperanvil';
export const DOOR_CLEAR_WIDTH_M = 1.4; // 28 voxels clear mine entrance

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'iron',
  'forged_metal',
  'brass',
  'snow',
  'ice',
  'glaze',
  'emissive_rune',
]);

function buildGrid() {
  const dimX = 132;
  const dimY = 120;
  const dimZ = 112;
  const cx = 66;
  const cz = 56;

  // Exact occupied bounds: 124 x 112 x 104 voxels = 6.20m W x 5.60m H x 5.20m D
  const xMin = 4;
  const xMax = 127;
  const zMin = 4;
  const zMax = 107;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const graniteRock = (x, y, z) => {
    const strata = Math.sin(y * 0.19 + x * 0.08) * 0.5 + 0.5;
    const n = hash3(x >> 1, y >> 1, z >> 1, 701);
    return lerpColorHex(0x414854, 0x76808e, clamp(strata * 0.55 + n * 0.45, 0, 1));
  };
  const dressedStone = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x626b77,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x313742,
    variation: 0.07,
    seed: 709,
  });
  const heavyTimber = paint('timber', 0x523926, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.08 });
  const darkSleeper = paint('timber', 0x3d2a1c, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.07 });
  const cutEndgrain = (x, y, z) => (((Math.floor(x) + Math.floor(y)) % 2 === 0) ? 0xc0915e : 0x92683d);
  const ironRail = paint('metal', 0x2f3641, { variance: 0.07 });
  const forgedSteel = (x, y, z) => {
    const s = Math.sin(x * 0.28 + y * 0.22 + z * 0.26) * 0.5 + 0.5;
    return lerpColorHex(0x21262f, 0x4b5566, s * 0.72 + 0.15);
  };
  const minerBrass = (x, y, z) => {
    const s = Math.sin(x * 0.26 + y * 0.24 + z * 0.22) * 0.5 + 0.5;
    return lerpColorHex(0x96722f, 0xe5bc60, s * 0.72 + 0.2);
  };
  const snowCol = (x, y, z) => {
    const w = Math.sin(x * 0.14 + z * 0.16) * 0.5 + 0.5;
    return lerpColorHex(0xcce0f0, 0xf2f7fc, w * 0.68 + 0.24);
  };
  const glacialIce = (x, y, z) => {
    const sheen = Math.sin(x * 0.3 + y * 0.24 + z * 0.26) * 0.5 + 0.5;
    return lerpColorHex(0x5eb4de, 0xcff0ff, sheen * 0.72 + 0.2);
  };
  const glazeVein = (x, y, z) => {
    const v = Math.sin(x * 0.22 - y * 0.28 + z * 0.19) * 0.5 + 0.5;
    return lerpColorHex(0x3a6f8c, 0x99d8f0, v * 0.72 + 0.18);
  };
  const lampAmber = (x, y, z) => {
    const p = Math.sin(x * 0.5 + y * 0.45 + z * 0.5) * 0.5 + 0.5;
    return p > 0.55 ? 0xffe985 : 0xffa633;
  };

  // ---------------------------------------------------------------------------
  // 1. Snow-Packed Quarry Yard Apron & Flagstone Loading Pad (y = 0..4)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = Math.abs(x - cx);
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 8 && edgeZ < 8 && (8 - edgeX) + (8 - edgeZ) > 10) continue;

      g.set(x, 0, z, graniteRock(x, 0, z), 'stone');
      g.set(x, 1, z, graniteRock(x, 1, z), 'stone');

      const inYard = dx <= 44 && z >= cz - 4 && z <= zMax - 6;
      if (inYard) {
        g.set(x, 2, z, dressedStone(x, 2, z), 'ashlar');
        g.set(x, 3, z, dressedStone(x, 3, z), 'ashlar');
      } else {
        const isDrift = Math.sin(x * 0.13 + z * 0.15) > -0.45;
        const dh = isDrift ? Math.round(2.5 + Math.cos(x * 0.11 - z * 0.14) * 1.4) : 2;
        for (let y = 2; y <= dh; y += 1) {
          g.set(x, y, z, isDrift ? snowCol(x, y, z) : graniteRock(x, y, z), isDrift ? 'snow' : 'stone');
        }
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, graniteRock, 'stone');

  // ---------------------------------------------------------------------------
  // 2. Sculpted Glacial Granite Cliff Outcrop (Natural 360-deg Crag, NO flat rear cut!)
  // ---------------------------------------------------------------------------
  const portalZ = cz + 2; // Mine face around z = 58
  const aditHalfW = 14;   // 28 vox = 1.40m clear entrance!
  const aditFloorY = 4;
  const aditTopY = 47;    // 2.15m clear height inside portal!

  for (let z = zMin + 1; z <= portalZ; z += 1) {
    const zBackT = clamp((portalZ - z) / (portalZ - zMin), 0, 1);
    // Natural crest peaking roughly halfway back behind portal, sloping steeply down toward zMin!
    const zRidgeEnv = zBackT < 0.56
      ? 0.72 + (zBackT / 0.56) * 0.28
      : Math.max(0.14, 1.0 - Math.pow((zBackT - 0.56) / 0.44, 1.35) * 0.86);
    for (let x = xMin + 2; x <= xMax - 2; x += 1) {
      const dx = Math.abs(x - cx);
      const xEdgeT = clamp(1 - dx / 60, 0, 1);
      // Organic rocky crag harmonics (stepped rock strata without flat diagonal zebra bands)
      const crag1 = Math.sin(x * 0.085 + 0.5) * 9 + Math.cos(x * 0.17 - z * 0.13) * 6;
      const crag2 = (hash2(x >> 2, z >> 2, 733) - 0.5) * 7;
      const westBoost = x < cx ? 9 * clamp((cx - x) / 38, 0, 1) : 0;
      const rawH = (12 + Math.pow(xEdgeT, 0.68) * 74 + crag1 * 0.65 + crag2 * 0.55 + westBoost) * zRidgeEnv;
      // Keep portal lip framed solidly right above timber eaves
      const portalCap = (z > portalZ - 12 && dx < 28) ? Math.min(Math.max(rawH, 58), 69) : rawH;
      const maxColY = Math.round(clamp(portalCap, 6, 95));
      if (dx > 58 && z > portalZ - 10) continue;

      for (let y = 2; y <= maxColY; y += 1) {
        // Organic horizontal/warped rock-strata glaze seams & stepped glacial ledges (zero harsh diagonals)
        const strataWarp = Math.sin(x * 0.09 + z * 0.07) * 5.0 + Math.cos(x * 0.16 - z * 0.11) * 3.0;
        const ledgeNoise = hash3(x >> 2, y >> 2, z >> 2, 739);
        const isSnowCap = y >= maxColY - 3 && (y > 22 || z < portalZ - 18) && !(ledgeNoise > 0.88 && y < maxColY);
        const isGlazeSeam = y > 10 && y < maxColY - 4 && Math.abs((y + strataWarp) - 34) < 3.0 && ledgeNoise > 0.42;
        const isIceFissure = y > 14 && y < maxColY - 6 && Math.abs((y + strataWarp * 0.7) - 48) < 3.5 && ledgeNoise > 0.55;
        if (isSnowCap) {
          g.set(x, y, z, snowCol(x, y, z), 'snow');
        } else if (isIceFissure) {
          g.set(x, y, z, glacialIce(x, y, z), 'ice');
        } else if (isGlazeSeam) {
          g.set(x, y, z, glazeVein(x, y, z), 'glaze');
        } else {
          g.set(x, y, z, graniteRock(x, y, z), 'stone');
        }
      }
    }
  }
  // Stepped rear & flank rocky buttress boulders grounding the back crag into the snow apron
  for (const [bx, bz, rx, ry, rz] of [
    [cx - 34, zMin + 12, 16, 12, 10],
    [cx + 32, zMin + 14, 15, 11, 10],
    [cx - 4, zMin + 9, 18, 13, 9],
  ]) {
    g.ellipsoid(bx, 6, bz, rx, ry, rz, graniteRock, 'stone');
    g.ellipsoid(bx, 10 + Math.round(ry * 0.45), bz, rx * 0.82, 4.0, rz * 0.8, snowCol, 'snow');
  }
  // Dramatic faceted glacier ice outcrop protruding off east flank of cliff
  drawCrystalSpire(g, {
    cx: cx + 38,
    cz: cz - 14,
    y0: 4,
    y1: 68,
    baseRadius: 10.0,
    midRadius: 12.5,
    tipRadius: 2.5,
    shoulderT: 0.66,
    tiltX: 7,
    tiltZ: 5,
    deepHex: 0x3b96c4,
    midHex: 0x7fd2f2,
    highHex: 0xdff6ff,
    matKey: 'ice',
  });
  drawCrystalSpire(g, {
    cx: cx - 42,
    cz: cz - 20,
    y0: 4,
    y1: 58,
    baseRadius: 8.5,
    midRadius: 10.0,
    tipRadius: 2.2,
    shoulderT: 0.7,
    tiltX: -6,
    tiltZ: 4,
    deepHex: 0x2c78a8,
    midHex: 0x6ec3eb,
    highHex: 0xd8f4ff,
    matKey: 'glaze',
  });

  // ---------------------------------------------------------------------------
  // 3. Carved Deep Mine Adit, Heavy Timber Shoring & Interior Crystal Vein
  // ---------------------------------------------------------------------------
  const aditBackZ = cz - 28;
  // Clear mine tunnel straight back into glacial outcrop
  g.clearBox(cx - aditHalfW - 1, aditFloorY, aditBackZ, cx + aditHalfW + 1, aditTopY + 3, portalZ + 4);
  // Dark shadowed stone backwall & solid dressed adit floor
  g.box(cx - aditHalfW - 2, aditFloorY, aditBackZ - 2, cx + aditHalfW + 2, aditTopY + 4, aditBackZ, 0x1e242e, 'stone');
  g.box(cx - aditHalfW - 2, 0, aditBackZ - 2, cx + aditHalfW + 2, aditFloorY - 1, portalZ + 4, dressedStone, 'ashlar');
  // Subtle recessed cyan quartz vein glowing inside deep mine tunnel wall!
  drawCrystalSpire(g, {
    cx: cx - 7,
    cz: aditBackZ + 5,
    y0: aditFloorY,
    y1: aditFloorY + 26,
    baseRadius: 3.0,
    midRadius: 4.5,
    tipRadius: 1.3,
    tiltX: 4,
    tiltZ: 2,
    deepHex: 0x1278a8,
    midHex: 0x3edaff,
    highHex: 0xc2f8ff,
    matKey: 'emissive_rune',
  });
  drawCrystalSpire(g, {
    cx: cx + 8,
    cz: aditBackZ + 4,
    y0: aditFloorY,
    y1: aditFloorY + 19,
    baseRadius: 2.5,
    midRadius: 3.6,
    tipRadius: 1.1,
    tiltX: -3,
    tiltZ: 2,
    deepHex: 0x1278a8,
    midHex: 0x3edaff,
    highHex: 0xc2f8ff,
    matKey: 'emissive_rune',
  });

  // Heavy timber shoring portal frames receding inside adit + bold outer portal collar
  const frameZs = [portalZ + 3, portalZ - 5, portalZ - 13, portalZ - 21];
  for (let fi = 0; fi < frameZs.length; fi += 1) {
    const fz = frameZs[fi];
    const thick = fi === 0 ? 4 : 2;
    // Left & right thick dark-pine jamb posts (leaving 28 vox = 1.40m clear opening!)
    g.box(cx - aditHalfW - 4, aditFloorY, fz - 1, cx - aditHalfW - 1, aditTopY + 4, fz + thick - 1, heavyTimber, 'timber');
    g.box(cx + aditHalfW + 1, aditFloorY, fz - 1, cx + aditHalfW + 4, aditTopY + 4, fz + thick - 1, heavyTimber, 'timber');
    // Massive overhead timber cap beam
    g.box(cx - aditHalfW - 6, aditTopY, fz - 1, cx + aditHalfW + 6, aditTopY + 5, fz + thick - 1, heavyTimber, 'timber');
    // Diagonal timber knee braces
    drawLine6(g, cx - aditHalfW - 1, aditTopY - 10, fz, cx - aditHalfW + 7, aditTopY, fz, heavyTimber, 'timber', 1.1);
    drawLine6(g, cx + aditHalfW + 1, aditTopY - 10, fz, cx + aditHalfW - 7, aditTopY, fz, heavyTimber, 'timber', 1.1);

    if (fi === 0) {
      // Forged iron strap collars & brass bolt studs on primary portal mouth
      g.box(cx - aditHalfW - 5, aditTopY - 1, fz - 1, cx - aditHalfW, aditTopY + 6, fz + thick, ironRail, 'iron');
      g.box(cx + aditHalfW, aditTopY - 1, fz - 1, cx + aditHalfW + 5, aditTopY + 6, fz + thick, ironRail, 'iron');
      g.box(cx - aditHalfW - 5, aditFloorY, fz - 1, cx - aditHalfW, aditFloorY + 4, fz + thick, ironRail, 'iron');
      g.box(cx + aditHalfW, aditFloorY, fz - 1, cx + aditHalfW + 5, aditFloorY + 4, fz + thick, ironRail, 'iron');
      // Overhanging snow-packed portal canopy eaves + gleaming icicles!
      g.box(cx - aditHalfW - 9, aditTopY + 5, portalZ - 4, cx + aditHalfW + 9, aditTopY + 8, portalZ + 11, heavyTimber, 'timber');
      g.box(cx - aditHalfW - 9, aditTopY + 9, portalZ - 4, cx + aditHalfW + 9, aditTopY + 11, portalZ + 10, snowCol, 'snow');
      for (let ix = cx - aditHalfW - 7; ix <= cx + aditHalfW + 7; ix += 7) {
        drawIcicle(g, ix, aditTopY + 4, portalZ + 10, 5 + Math.round(hash2(ix, 3, 727) * 5), glacialIce, 1);
      }
    }
  }

  // Hanging warm brass miner's lamp mounted from right-front portal bracket (+X, +Z)
  const lpX = cx + aditHalfW - 2;
  const lpZ = portalZ + 9;
  drawBeam6(g, lpX, aditTopY + 5, portalZ + 4, lpX, aditTopY + 5, lpZ, forgedSteel, 'forged_metal', 1, 1, 0);
  drawBeam6(g, lpX, aditTopY + 4, lpZ, lpX, aditTopY - 2, lpZ, forgedSteel, 'forged_metal', 1, 0, 1);
  // Brass lamp cap, glowing amber core & bottom cage (2+ vox thick so LOD1 preserves glow!)
  g.box(lpX - 2, aditTopY - 3, lpZ - 2, lpX + 2, aditTopY - 2, lpZ + 2, minerBrass, 'brass');
  g.box(lpX - 1, aditTopY - 8, lpZ - 1, lpX + 2, aditTopY - 4, lpZ + 2, lampAmber, 'emissive_rune');
  g.box(lpX - 2, aditTopY - 10, lpZ - 2, lpX + 2, aditTopY - 8, lpZ + 2, minerBrass, 'brass');
  // Four slim brass vertical cage corner bars
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    g.box(lpX + ox, aditTopY - 8, lpZ + oz, lpX + ox, aditTopY - 3, lpZ + oz, minerBrass, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 4. Towering Iron A-Frame Headframe Hoist (Peaking exact y = 111 -> 5.60m!)
  // ---------------------------------------------------------------------------
  const topY = 104;
  const hoistZ = portalZ + 12; // z = 70 (cleanly forward of mine roof eaves)
  // Two solid stepped stone footing piers flanking mine yard
  for (const sx of [-1, 1]) {
    const fx = cx + sx * 26;
    g.box(fx - 4, 2, hoistZ - 5, fx + 4, 9, hoistZ + 5, dressedStone, 'ashlar');
    g.box(fx - 3, 10, hoistZ - 3, fx + 3, 12, hoistZ + 3, ironRail, 'iron');
    // Heavy main A-frame steel legs sloping dramatically inward to crown beam
    drawBeam6(g, fx - 1, 11, hoistZ - 1, cx + sx * 8, topY, hoistZ - 1, forgedSteel, 'forged_metal', 2, 1, 2);
    // Diagonal rear backstay strut tying A-frame rigidly into cliff ledge above portal!
    drawBeam6(g, cx + sx * 8, topY - 4, hoistZ - 1, cx + sx * 22, aditTopY + 6, portalZ - 4, forgedSteel, 'forged_metal', 2, 1, 2);
  }
  // Horizontal iron lattice cross-ties across A-frame legs
  for (const ly of [38, 66, 86]) {
    const t = (ly - 11) / (topY - 11);
    const hw = Math.round(26 * (1 - t) + 8 * t);
    g.box(cx - hw, ly, hoistZ - 1, cx + hw, ly + 2, hoistZ + 2, forgedSteel, 'forged_metal');
    if (ly === 66) {
      // Decorative brass load-rating plate riveted onto cross-girder
      g.box(cx - 4, ly, hoistZ + 2, cx + 4, ly + 2, hoistZ + 3, minerBrass, 'brass');
    }
  }
  // Crown crosshead platform & massive spoked hoist pulley wheel crowning exact y = 111 (5.60m!)
  g.box(cx - 12, topY, hoistZ - 5, cx + 12, topY + 2, hoistZ + 5, ironRail, 'iron');
  const whY = topY + 1;
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 6.2 && d >= 4.0) {
        g.box(cx + dx, whY + dy, hoistZ - 1, cx + dx, whY + dy, hoistZ + 1, ironRail, 'iron');
      } else if (d <= 1.8) {
        g.box(cx + dx, whY + dy, hoistZ - 2, cx + dx, whY + dy, hoistZ + 2, minerBrass, 'brass');
      }
    }
  }
  // Four pulley wheel spokes
  drawLine6(g, cx - 5, whY, hoistZ, cx + 5, whY, hoistZ, ironRail, 'iron', 0.8);
  drawLine6(g, cx, whY - 5, hoistZ, cx, whY + 5, hoistZ, ironRail, 'iron', 0.8);
  // Single taut vertical iron hoist cable dropping into suspended brass-bound ore-sling hook over cart rear
  drawBeam6(g, cx - 1, whY + 1, hoistZ, cx - 1, 24, hoistZ, ironRail, 'iron', 1, 0, 1);
  // Side diagonal return cable into ground winch drum on east pier
  drawBeam6(g, cx + 5, whY, hoistZ, cx + 26, 18, hoistZ, ironRail, 'iron', 1, 0, 1);
  g.box(cx + 22, 12, hoistZ - 4, cx + 30, 19, hoistZ + 4, ironRail, 'iron');
  g.box(cx + 23, 14, hoistZ - 2, cx + 29, 17, hoistZ + 2, minerBrass, 'brass');

  // Ensure exact height y = 111 (5.60m) with 2x2-vox crown sheave guard cap
  g.box(cx - 2, 108, hoistZ - 2, cx + 2, 111, hoistZ + 2, forgedSteel, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 5. Iron Mine-Cart Rails & Ore-Cart Brimmed with Glowing Ice-Quartz Crystals
  // ---------------------------------------------------------------------------
  // Timber sleepers & twin steel rails running from inside dark adit out to front yard (zMax - 4)
  const railZ0 = aditBackZ + 3;
  const railZ1 = zMax - 4;
  for (let rz = railZ0; rz <= railZ1; rz += 6) {
    g.box(cx - 10, aditFloorY, rz, cx + 10, aditFloorY + 1, rz + 2, darkSleeper, 'timber');
  }
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 7, aditFloorY + 1, railZ0, cx + sx * 7 + (sx < 0 ? 1 : -1), aditFloorY + 2, railZ1, ironRail, 'iron');
  }

  // Riveted iron rail ore-cart positioned dramatically on approach rails (z = 70..94)
  const cartZ0 = hoistZ; // Rear tow-shackle sits squarely underneath crown hoist cable!
  const cartZ1 = hoistZ + 24; // z = 94
  const cartX0 = cx - 9;
  const cartX1 = cx + 9;
  // Flanged iron wheel axles seated solidly on steel rails
  for (const wz of [cartZ0 + 4, cartZ1 - 4]) {
    g.box(cartX0 + 1, aditFloorY + 4, wz, cartX1 - 1, aditFloorY + 5, wz + 1, forgedSteel, 'forged_metal');
    for (const sx of [-1, 1]) {
      const wx = cx + sx * 7;
      g.ellipsoid(wx, aditFloorY + 5, wz + 0.5, 1.3, 3.0, 3.0, ironRail, 'iron');
      g.box(wx - 1, aditFloorY + 4, wz, wx + 1, aditFloorY + 6, wz + 1, minerBrass, 'brass');
    }
  }
  // Heavy riveted hopper body (flaring outward slightly upward)
  g.box(cartX0 + 1, aditFloorY + 7, cartZ0 + 1, cartX1 - 1, aditFloorY + 10, cartZ1 - 1, ironRail, 'iron');
  g.box(cartX0, aditFloorY + 11, cartZ0, cartX1, aditFloorY + 19, cartZ1, forgedSteel, 'forged_metal');
  // Hollow hopper rim + brass corner bumper plates
  g.clearBox(cartX0 + 2, aditFloorY + 12, cartZ0 + 2, cartX1 - 2, aditFloorY + 19, cartZ1 - 2);
  g.box(cartX0 - 1, aditFloorY + 18, cartZ0 - 1, cartX1 + 1, aditFloorY + 19, cartZ1 + 1, ironRail, 'iron');
  g.clearBox(cartX0 + 2, aditFloorY + 18, cartZ0 + 2, cartX1 - 2, aditFloorY + 19, cartZ1 - 2);
  for (const [bx, bz] of [[cartX0, cartZ0], [cartX1, cartZ0], [cartX0, cartZ1], [cartX1, cartZ1]]) {
    g.box(bx - 1, aditFloorY + 11, bz - 1, bx + 1, aditFloorY + 19, bz + 1, minerBrass, 'brass');
  }
  // Crushed quartz rubble bed filling hopper interior
  g.box(cartX0 + 2, aditFloorY + 11, cartZ0 + 2, cartX1 - 2, aditFloorY + 16, cartZ1 - 2, glacialIce, 'ice');
  // Glowing faceted cyan ice-quartz crystal cluster erupting proudly from ore-cart!
  drawCrystalSpire(g, {
    cx: cx - 1,
    cz: Math.round((cartZ0 + cartZ1) * 0.5) - 2,
    y0: aditFloorY + 15,
    y1: aditFloorY + 33,
    baseRadius: 3.4,
    midRadius: 4.8,
    tipRadius: 1.4,
    tiltX: -3,
    tiltZ: 2,
    deepHex: 0x107eb5,
    midHex: 0x3ee0ff,
    highHex: 0xd0fbff,
    matKey: 'emissive_rune',
  });
  drawCrystalSpire(g, {
    cx: cx + 4,
    cz: Math.round((cartZ0 + cartZ1) * 0.5) + 4,
    y0: aditFloorY + 15,
    y1: aditFloorY + 29,
    baseRadius: 2.8,
    midRadius: 3.8,
    tipRadius: 1.2,
    tiltX: 4,
    tiltZ: 3,
    deepHex: 0x0f72a8,
    midHex: 0x35d2f5,
    highHex: 0xc2f6ff,
    matKey: 'emissive_rune',
    rotOffset: 0.5,
  });
  drawCrystalSpire(g, {
    cx: cx - 5,
    cz: Math.round((cartZ0 + cartZ1) * 0.5) + 4,
    y0: aditFloorY + 15,
    y1: aditFloorY + 26,
    baseRadius: 2.4,
    midRadius: 3.2,
    tipRadius: 1.1,
    tiltX: -3,
    tiltZ: -2,
    deepHex: 0x3e9ad0,
    midHex: 0x8be2ff,
    highHex: 0xe8fbff,
    matKey: 'ice',
    rotOffset: 0.9,
  });
  // Brass hoist tow-hook & heavy iron bridle bar anchored directly onto ore-cart rear rim
  g.box(cx - 2, 22, hoistZ - 1, cx + 1, 25, hoistZ + 2, minerBrass, 'brass');
  g.box(cx - 3, aditFloorY + 19, cartZ0 - 1, cx + 2, aditFloorY + 20, cartZ0 + 2, forgedSteel, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 6. West Yard Stacked Cut-Endgrain Mine Shoring Timber Rack
  // ---------------------------------------------------------------------------
  const stX0 = cx - 48;
  const stX1 = cx - 28;
  const stZ0 = cz + 14;
  const stZ1 = cz + 34;
  g.box(stX0, aditFloorY, stZ0, stX1, aditFloorY + 1, stZ1, darkSleeper, 'timber');
  for (let row = 0; row < 4; row += 1) {
    const ly = aditFloorY + 3 + row * 3;
    const count = row % 2 === 0 ? 4 : 3;
    for (let i = 0; i < count; i += 1) {
      const lx = stX0 + 2 + i * 4 + (row % 2 === 0 ? 0 : 2);
      g.box(lx, ly - 1, stZ0 + 1, lx + 2, ly + 1, stZ1 - 1, heavyTimber, 'timber');
      g.box(lx, ly - 1, stZ1 - 1, lx + 2, ly + 1, stZ1, cutEndgrain, 'endgrain');
    }
  }
  // Light snow dusting resting across top timber pile
  g.box(stX0 + 2, aditFloorY + 14, stZ0 + 3, stX1 - 3, aditFloorY + 15, stZ1 - 5, snowCol, 'snow');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_mine_apron_yard`,
      minX: -2.2,
      maxX: 2.2,
      minZ: -0.2,
      maxZ: 2.3,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_adit_rail_floor`,
      minX: -0.7,
      maxX: 0.7,
      minZ: -1.4,
      maxZ: 0.2,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_timber_stack_platform`,
      minX: -2.4,
      maxX: -1.4,
      minZ: 0.7,
      maxZ: 1.7,
      topY: 0.9,
      bottomY: 0.2,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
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
    aoStrength: 1.0,
    heightGroundShade: 0.14,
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
  name: '冰川冰晶矿井口',
  nameEn: 'Glacier Ice Crystal Mine Head',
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
