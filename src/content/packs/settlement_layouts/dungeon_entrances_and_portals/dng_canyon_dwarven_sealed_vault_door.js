/**
 * @file src/content/packs/settlement_layouts/dungeon_entrances_and_portals/dng_canyon_dwarven_sealed_vault_door.js
 * Canyon Dwarven Sealed Vault Door (`terracotta_canyon`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (6.80m W x 6.00m H x 4.80m D):
 * - Stratified terracotta sandstone canyon cliff buttress with horizontal sedimentary
 *   bands, wind-cut mesa ledges, rear bronze exhaust louvers & desert scree apron
 * - Monumental cliff-cut octagonal dressed-granite dwarven vault facade ringed by
 *   12 sculpted bronze outer gear teeth and riveted forged-iron blast rings
 * - Honest wide clear walkthrough doorway (`1.60m` W x `2.45m` H) descending into a
 *   coffered octagonal dwarven stone vestibule lit by recessed amber rune sconces
 * - Colossal half-parted spoked lock-wheel bronze blast doors flanking the portal
 * - Grand dressed-masonry stepped staircase with chamfered bronze-capped cheek walls
 * - Twin blazing amber forge braziers (`emissive_rune`, ZERO static fluids) & keystone crest
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawLine6,
  drawRitualBrazier,
  finishPortalHandle,
  hash2,
  octNorm,
  pinFootprintBounds,
} from './portal_helpers.js';

export const entryId = 'dng_canyon_dwarven_sealed_vault_door';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'terracotta_canyon';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'commonwealth_copperanvil';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'brass',
  'iron',
  'forged_metal',
  'sand',
  'soil',
  'plaster',
  'emissive_rune',
]);

export const DOOR_PROBE = Object.freeze({
  floorYVox: 10,
  minClearHalfVox: 15, // 31..32 vox clear (>= 1.55m; actual carve is 32 vox = 1.60m)
  xMinOff: -16,
  xMaxOff: 15,
  minClearHeightVox: 48, // y = 11..58 (2.40m clear)
  zMinOff: -10,
  zMaxOff: 38,
});

function buildGrid() {
  const dimX = 144;
  const dimY = 128;
  const dimZ = 104;
  const cx = 72;
  const cz = 52;

  // Exact bounds aligned to 2x2x2 LOD1 bins:
  // x: [4..139] = 136 vox = 6.80m, y: [0..119] = 120 vox = 6.00m, z: [4..99] = 96 vox = 4.80m
  const xMin = 4;
  const xMax = 139;
  const zMin = 4;
  const zMax = 99;
  const yMax = 119;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Stratified terracotta canyon sandstone bands
  const canyonRock = (x, y, z) => {
    const warp = Math.sin(x * 0.08 + z * 0.07) * 2.2;
    const band = Math.floor((y + warp) / 9) % 5;
    const micro = Math.sin((y + warp) * 0.45) * 0.5 + 0.5;
    let c0 = 0x8f432b;
    let c1 = 0xb85f38;
    if (band === 1) { c0 = 0xa95232; c1 = 0xd27a46; }
    else if (band === 2) { c0 = 0x713425; c1 = 0x984930; }
    else if (band === 3) { c0 = 0xb56d3d; c1 = 0xdca064; }
    else if (band === 4) { c0 = 0x7d3b29; c1 = 0xa65234; }
    return lerpColorHex(c0, c1, micro * 0.72 + hash2(x >> 1, z >> 1, 409) * 0.28);
  };
  const dwarvenAshlarXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x5c6470,
    plane: 'xy',
    courseH: 6,
    blockW: 11,
    mortarHex: 0x2a2f37,
    variation: 0.07,
    seed: 419,
  });
  const dwarvenAshlarZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x555d69,
    plane: 'zy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x282c34,
    variation: 0.07,
    seed: 421,
  });
  const dwarvenStepXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x676f7b,
    plane: 'xz',
    blockW: 9,
    blockD: 9,
    mortarHex: 0x2d323b,
    variation: 0.07,
    seed: 423,
  });
  const darkVaultRock = (x, y, z) => shadeColorHex(dwarvenAshlarXY(x, y, z), 0.42);
  const bronzeCol = (x, y, z) => {
    const s = Math.sin(x * 0.19 + y * 0.22 + z * 0.17) * 0.5 + 0.5;
    return lerpColorHex(0x8e5d24, 0xd9a148, s * 0.75 + 0.18);
  };
  const bronzeDark = (x, y, z) => shadeColorHex(bronzeCol(x, y, z), 0.72);
  const forgedDark = paint('metal', 0x242830, { plane: 'xy', variance: 0.08 });
  const ironRivets = paint('metal', 0x3b404c, { plane: 'zy', variance: 0.07 });
  const terracottaTile = (x, y, z) => {
    const row = Math.floor(y / 4);
    const col = Math.floor((x + (row & 1) * 3) / 6);
    return lerpColorHex(0x8e3a28, 0xc45e3c, hash2(col, row, 431));
  };
  const sandScree = paint('plaster', 0xc98b55, { plane: 'xz', variance: 0.09 });
  const dustSoil = paint('plaster', 0x6c422c, { plane: 'xz', variance: 0.1 });
  const carvedTrim = (x, y, z) => lerpColorHex(0xcabca5, 0xe8ddc6, Math.sin(x * 0.22 + y * 0.22) * 0.5 + 0.5);
  const amberForge = (x, y, z, heat = 0.75) => {
    const n = Math.sin(x * 0.34 + y * 0.28 + z * 0.3) * 0.5 + 0.5;
    const t = clamp(heat * 0.65 + n * 0.42, 0, 1);
    if (t > 0.76) return 0xffe58c;
    if (t > 0.48) return 0xff9b28;
    if (t > 0.24) return 0xd95814;
    return 0x8f280a;
  };

  // ---------------------------------------------------------------------------
  // 1. Canyon Scree Apron & Grounded Mesa Base (6.80m x 4.80m)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const nx = Math.abs(dx) / 64;
      const nz = Math.abs(dz) / 45;
      const edge = Math.max(nx, nz, (nx + nz) * 0.68);
      const keepCardinal = (Math.abs(dx) >= 62 && Math.abs(dz) <= 7) || (Math.abs(dz) >= 43 && Math.abs(dx) <= 7);
      if (!keepCardinal && edge > 1.03) continue;
      const isSand = edge > 0.76 || (dz > 22 && Math.abs(dx) > 28);
      const isSoil = !isSand && hash2(x >> 2, z >> 2, 433) > 0.65;
      g.set(x, 0, z, isSand ? sandScree(x, 0, z) : (isSoil ? dustSoil(x, 0, z) : canyonRock(x, 0, z)), isSand ? 'sand' : (isSoil ? 'soil' : 'stone'));
      g.set(x, 1, z, isSand ? sandScree(x, 1, z) : (isSoil ? dustSoil(x, 1, z) : canyonRock(x, 1, z)), isSand ? 'sand' : (isSoil ? 'soil' : 'stone'));
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, canyonRock, 'stone');

  // ---------------------------------------------------------------------------
  // 2. Stratified Terracotta Cliff Mesa Massif (y = 2..112) with Deep Erosional Ledges
  // ---------------------------------------------------------------------------
  const cliffFrontZ = cz + 8;
  for (let y = 2; y <= 112; y += 1) {
    const t = y / 112;
    const strataStep = (Math.floor(y / 8) % 2 === 0 ? 2.2 : -1.6);
    const halfW = Math.round(61 - t * 9 + strataStep + Math.sin(y * 0.28) * 2.0);
    const backZ = Math.round(zMin + 4 + t * 10 + (Math.floor(y / 10) % 2 === 0 ? -1.8 : 1.6));
    const frontZ = Math.round(cliffFrontZ - t * 5 + Math.sin(y * 0.22) * 1.5);
    for (let z = backZ; z <= frontZ; z += 1) {
      for (let x = cx - halfW; x <= cx + halfW; x += 1) {
        const ax = Math.abs(x - cx);
        // Sculpted stepped canyon corner erosion
        if (ax > halfW - 6 && z < backZ + 6) continue;
        // Wind-carved vertical sandstone flutes & horizontal bedding seams kept off corners for 0 floating voxels
        const onSide = ax >= halfW - 2 && z > backZ + 9 && z < frontZ - 3;
        const onBack = z <= backZ + 2 && ax < halfW - 9;
        const isCrevice = (y % 12 === 0 || y % 12 === 1) && (ax >= halfW - 3 || z <= backZ + 2) && (onSide || onBack);
        const isFlute = !isCrevice && (onSide || onBack) && (Math.abs((x + z) % 7) <= 0) && (y % 12 >= 3 && y % 12 <= 9);
        if (isCrevice || isFlute) continue;
        g.set(x, y, z, canyonRock(x, y, z), 'stone');
      }
    }
  }
  // Dramatic top mesa sandstone crags & stepped dry scree ledges breaking up flat plateau
  for (const [ox, oz, w, d, h] of [
    [-46, -12, 11, 11, 7], [46, -10, 11, 11, 6],
    [-28, -22, 9, 7, 5], [28, -20, 9, 7, 5],
    [-44, -24, 6, 6, 8], [44, -22, 6, 6, 7],
  ]) {
    g.box(cx + ox - w, 108, cz + oz - d, cx + ox + w, Math.min(116, 108 + h), cz + oz + d, canyonRock, 'stone');
    g.box(cx + ox - w + 3, Math.min(116, 108 + h), cz + oz - d + 3, cx + ox + w - 3, Math.min(yMax, 111 + h), cz + oz + d - 3, canyonRock, 'stone');
  }
  // Dramatic cliff flank buttress fins carved with stepped sandstone ledges & vertical flutes
  for (const sx of [-1, 1]) {
    for (let y = 2; y <= 92; y += 1) {
      const ledge = (Math.floor(y / 10) % 2 === 0 ? 1 : -1);
      g.box(cx + sx * 42, y, cz - 26, cx + sx * (58 + ledge), y, cliffFrontZ + 12, canyonRock, 'stone');
      if (y <= 66) {
        g.box(cx + sx * 46, y, cz - 30, cx + sx * (62 + ledge), y, cliffFrontZ + 8, canyonRock, 'stone');
      }
      if (y <= 36) {
        g.box(cx + sx * 49, y, cz - 20, cx + sx * (64 + ledge), y, cliffFrontZ + 3, canyonRock, 'stone');
      }
    }
    // Deep horizontal shadow niches & vertical fissure clefts carved into outer mesa rock
    for (const ny of [16, 30, 46, 62, 76]) {
      g.clearBox(cx + sx * 61, ny, cz - 28, cx + sx * 66, ny + 1, cliffFrontZ + 8);
    }
    for (const nz of [-18, -2, 10]) {
      g.clearBox(cx + sx * 62, 8, cz + nz, cx + sx * 66, 86, cz + nz + 1);
    }
    // Dressed dwarven anchor buttress pilasters & bronze tie-bands stamped solidly over cliff
    g.box(cx + sx * 56, 2, cz - 14, cx + sx * 62, 54, cz - 4, dwarvenAshlarZY, 'ashlar');
    for (const by of [24, 42]) {
      g.box(cx + sx * 55, by, cz - 15, cx + sx * 63, by + 2, cz - 3, bronzeCol, 'brass');
    }
  }
  // Rear (-Z) dwarven exhaust vent louvers, masonry buttresses & iron tie-plates
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 24, 2, zMin + 5, cx + sx * 36, 78, zMin + 13, dwarvenAshlarXY, 'ashlar');
    g.box(cx + sx * 27, 46, zMin + 4, cx + sx * 33, 68, zMin + 7, forgedDark, 'forged_metal');
    for (let ly = 48; ly <= 66; ly += 4) {
      g.box(cx + sx * 28, ly, zMin + 3, cx + sx * 32, ly + 1, zMin + 6, bronzeCol, 'brass');
    }
    g.box(cx + sx * 28, 22, zMin + 4, cx + sx * 32, 34, zMin + 6, amberForge, 'emissive_rune');
    g.box(cx + sx * 29, 22, zMin + 3, cx + sx * 31, 34, zMin + 4, ironRivets, 'iron');
  }
  g.box(cx - 16, 12, zMin + 5, cx + 16, 86, zMin + 12, dwarvenAshlarXY, 'ashlar');
  g.box(cx - 14, 72, zMin + 4, cx + 14, 75, zMin + 13, bronzeCol, 'brass');

  // ---------------------------------------------------------------------------
  // 3. Grand Dressed Masonry Approach Steps & Stepped Cheek Walls (y = 0..10)
  // ---------------------------------------------------------------------------
  const floorY = 10; // top surface at 0.55m
  g.box(cx - 32, 2, cz - 26, cx + 32, floorY, cliffFrontZ + 14, dwarvenStepXZ, 'ashlar');
  for (let s = 0; s < 4; s += 1) {
    const z0 = cliffFrontZ + 15 + s * 6;
    const yTop = Math.max(2, floorY - (s + 1) * 2);
    const hw = 25 + s * 2;
    g.box(cx - hw, 1, z0, cx + hw, yTop, Math.min(zMax - 2, z0 + 5), dwarvenStepXZ, 'ashlar');
    // Bronze stair nosing strip on upper edge
    g.box(cx - hw, yTop, z0 + 4, cx + hw, yTop, z0 + 5, bronzeDark, 'brass');
    // Heavy angled stepped granite & bronze cheek balustrades
    for (const sx of [-1, 1]) {
      const chX0 = sx < 0 ? cx - hw - 6 : cx + hw + 1;
      const chX1 = sx < 0 ? cx - hw - 1 : cx + hw + 6;
      g.box(chX0, 1, z0, chX1, yTop + 6, Math.min(zMax - 2, z0 + 5), dwarvenAshlarZY, 'ashlar');
      g.box(chX0 - 1, yTop + 6, z0, chX1 + 1, yTop + 7, Math.min(zMax - 2, z0 + 5), bronzeCol, 'brass');
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Monumental Octagonal Dwarven Vault Frame & 12 Bronze Gear Teeth!
  // ---------------------------------------------------------------------------
  const gearCY = 54;
  const gearZ0 = cliffFrontZ + 2;
  const gearZ1 = cliffFrontZ + 14;
  // Massive outer cut-stone octagonal portal bulkhead projecting proudly from cliff
  for (let y = 10; y <= 104; y += 1) {
    for (let x = cx - 44; x <= cx + 44; x += 1) {
      const d = octNorm(x - cx, y - gearCY, 43);
      if (d > 1.0 && y > 34) continue;
      if (y <= 34 && Math.abs(x - cx) > 42) continue;
      const isBevel = d > 0.87;
      g.box(
        x, y, gearZ0 - 2,
        x, y, isBevel ? gearZ1 - 2 : gearZ1,
        isBevel ? carvedTrim : dwarvenAshlarXY,
        isBevel ? 'plaster' : 'ashlar'
      );
    }
  }

  // Concentric riveted forged-iron blast ring around the circular/octagonal vault mouth
  for (let y = 14; y <= 94; y += 1) {
    for (let x = cx - 39; x <= cx + 39; x += 1) {
      const r = Math.hypot(x - cx, y - gearCY);
      if (r >= 29 && r <= 37.5) {
        g.box(x, y, gearZ1 + 1, x, y, gearZ1 + 4, forgedDark, 'forged_metal');
        if (r >= 31.5 && r <= 35.0) {
          g.box(x, y, gearZ1 + 5, x, y, gearZ1 + 6, bronzeCol, 'brass');
        }
      }
    }
  }
  // 12 bold sculpted bronze gear teeth ringing the outer dwarven vault bulkhead!
  for (let k = 0; k < 12; k += 1) {
    const ang = (k / 12) * Math.PI * 2;
    const tx = cx + Math.cos(ang) * 38.5;
    const ty = gearCY + Math.sin(ang) * 38.5;
    if (ty < 16) continue; // bottom sits cleanly behind grand threshold terrace
    const ux = Math.cos(ang);
    const uy = Math.sin(ang);
    // Thick radial trapezoidal bronze tooth protruding boldly forward
    for (let s = 0; s <= 7; s += 1) {
      const rad = 4.2 - s * 0.25;
      g.ellipsoid(tx + ux * s * 0.72, ty + uy * s * 0.72, gearZ1 + 3.5, rad, rad, 3.6, bronzeCol, 'brass');
    }
    // Iron bolt pin in tooth root
    g.box(Math.round(tx) - 1, Math.round(ty) - 1, gearZ1 + 6, Math.round(tx) + 1, Math.round(ty) + 1, gearZ1 + 7, ironRivets, 'iron');
  }

  // Crowned dwarven stepped anvil keystone crest & beveled battlement horns (y = 119 = 6.00m!)
  g.box(cx - 18, 92, cz - 8, cx + 18, 108, gearZ1 + 2, dwarvenAshlarXY, 'ashlar');
  g.box(cx - 13, 107, cz - 6, cx + 13, 113, gearZ1 + 3, dwarvenAshlarXY, 'ashlar');
  // Stepped dwarven anvil silhouette with twin side horns instead of a flat gold slab
  g.box(cx - 8, 113, cz - 4, cx + 8, 116, gearZ1 + 2, forgedDark, 'forged_metal');
  g.box(cx - 11, 116, cz - 4, cx + 11, 117, gearZ1 + 2, bronzeCol, 'brass');
  g.box(cx - 12, 117, cz - 3, cx - 7, yMax, gearZ1 + 1, bronzeCol, 'brass');
  g.box(cx + 7, 117, cz - 3, cx + 12, yMax, gearZ1 + 1, bronzeCol, 'brass');
  g.box(cx - 4, 117, cz - 3, cx + 4, yMax, gearZ1 + 2, bronzeCol, 'brass');
  g.box(cx - 2, 114, cz - 2, cx + 2, 118, gearZ1 + 3, amberForge, 'emissive_rune');
  // Glowing amber dwarven geometric rune diamond on crest
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      if (Math.abs(dx) + Math.abs(dy) <= 5) {
        g.set(cx + dx, 101 + dy, gearZ1 + 3, amberForge(cx + dx, 101 + dy, gearZ1 + 3, 0.92), 'emissive_rune');
        g.set(cx + dx, 101 + dy, gearZ1 + 4, amberForge(cx + dx, 101 + dy, gearZ1 + 4, 0.96), 'emissive_rune');
      }
    }
  }
  // Semicircular bronze gear-rosette fan & carved keystone framing the tympanum above doorway
  for (let deg = 12; deg <= 168; deg += 26) {
    const ang = (deg * Math.PI) / 180;
    const rx = cx + Math.cos(ang) * 26;
    const ry = 60 + Math.sin(ang) * 22;
    drawLine6(g, cx, 61, gearZ1 + 1, rx, ry, gearZ1 + 1, bronzeCol, 'brass', 1.15);
  }
  g.box(cx - 19, 59, gearZ1, cx + 19, 63, gearZ1 + 3, forgedDark, 'forged_metal');
  g.box(cx - 20, 62, gearZ1 + 1, cx + 20, 64, gearZ1 + 4, bronzeCol, 'brass');
  g.box(cx - 4, 60, gearZ1 + 2, cx + 4, 67, gearZ1 + 5, amberForge, 'emissive_rune');
  g.box(cx - 2, 60, gearZ1 + 5, cx + 2, 67, gearZ1 + 5, forgedDark, 'forged_metal');
  // Twin side ventilation chimneys capped with angled terracotta roof tiles
  for (const sx of [-1, 1]) {
    const px = cx + sx * 36;
    g.box(px - 6, 84, cz - 14, px + 6, 109, cz + 2, dwarvenAshlarXY, 'ashlar');
    g.box(px - 7, 108, cz - 15, px + 7, 110, cz + 3, bronzeCol, 'brass');
    g.box(px - 8, 111, cz - 16, px + 8, 114, cz + 4, terracottaTile, 'tile');
    g.box(px - 5, 115, cz - 13, px + 5, 117, cz + 1, terracottaTile, 'tile');
    g.box(px - 3, 92, cz + 2, px + 3, 102, cz + 3, amberForge, 'emissive_rune');
    g.box(px - 1, 92, cz + 3, px + 1, 102, cz + 3, forgedDark, 'forged_metal');
  }

  // ---------------------------------------------------------------------------
  // 5. Carve Honest Wide Vault Doorway (1.60m W x 2.45m H!) & Interior Hall
  // ---------------------------------------------------------------------------
  // Clear unobstructed walkthrough: x in [cx-16..cx+15] (32 vox = 1.60m!), y in [11..59] (49 vox = 2.45m!)
  g.clearBox(cx - 16, floorY + 1, cz - 14, cx + 15, 59, zMax - 1);
  // Coffered octagonal vaulted stone hall lining inside
  for (let z = cz - 14; z <= gearZ1; z += 1) {
    const isRib = (z - (cz - 14)) % 8 === 0;
    for (let y = floorY + 1; y <= 60; y += 1) {
      for (const sx of [-1, 1]) {
        const wx = sx < 0 ? cx - 17 : cx + 16;
        g.set(wx, y, z, isRib ? bronzeDark(wx, y, z) : darkVaultRock(wx, y, z), isRib ? 'brass' : 'ashlar');
      }
    }
    g.box(cx - 17, 60, z, cx + 16, 63, z, isRib ? bronzeDark : darkVaultRock, isRib ? 'brass' : 'ashlar');
  }
  // Solid interior threshold floor & deep shadowed rear vault bulkhead
  g.box(cx - 17, 2, cz - 18, cx + 16, floorY, gearZ1 + 2, dwarvenStepXZ, 'ashlar');
  g.box(cx - 20, 2, cz - 24, cx + 19, 64, cz - 15, darkVaultRock, 'ashlar');
  // Recessed interior amber sconce glow strips drawing eye inward
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 16 - (sx > 0 ? 0 : 0), 28, cz - 6, cx + sx * 16, 38, cz - 2, amberForge, 'emissive_rune');
    g.box(cx + sx * 16, 28, cz + 6, cx + sx * 16, 38, cz + 10, amberForge, 'emissive_rune');
  }
  // Final safety carve guaranteeing exact 32 x 49 vox clear corridor
  g.clearBox(cx - 16, floorY + 1, cz - 12, cx + 15, 59, zMax - 1);

  // ---------------------------------------------------------------------------
  // 6. Colossal Half-Parted Lock-Wheel Bronze Vault Doors (Framing Open Mouth!)
  // ---------------------------------------------------------------------------
  for (const sx of [-1, 1]) {
    // Each colossal door leaf sits recessed open outside the 32-vox doorway!
    const leafX0 = sx < 0 ? cx - 34 : cx + 16;
    const leafX1 = sx < 0 ? cx - 17 : cx + 33;
    const leafZ0 = gearZ1 + 1;
    const leafZ1 = gearZ1 + 8;
    // Heavy octagonal-slab forged-iron blast door leaf
    g.box(leafX0, floorY + 1, leafZ0, leafX1, 59, leafZ1, forgedDark, 'forged_metal');
    // Bronze border & horizontal locking bolt bars
    g.box(leafX0, floorY + 1, leafZ1, leafX1, floorY + 4, leafZ1 + 1, bronzeCol, 'brass');
    g.box(leafX0, 56, leafZ1, leafX1, 59, leafZ1 + 1, bronzeCol, 'brass');
    g.box(sx < 0 ? leafX1 - 2 : leafX0, floorY + 1, leafZ1, sx < 0 ? leafX1 : leafX0 + 2, 59, leafZ1 + 1, bronzeCol, 'brass');
    for (const by of [22, 35, 48]) {
      g.box(leafX0, by, leafZ1 + 1, leafX1, by + 2, leafZ1 + 2, ironRivets, 'iron');
    }
    // Half spoked circular bronze lock-wheel seated strictly outside the 32-vox doorway!
    const hubX = sx < 0 ? leafX1 - 4 : leafX0 + 4;
    const hubY = 35;
    for (let deg = 0; deg <= 180; deg += 4) {
      const ang = ((sx < 0 ? 90 + deg : -90 + deg) * Math.PI) / 180;
      const rx = hubX + Math.cos(ang) * 10;
      const ry = hubY + Math.sin(ang) * 10;
      g.ellipsoid(rx, ry, leafZ1 + 2.5, 1.7, 1.7, 1.4, bronzeCol, 'brass');
      if (deg % 45 === 0) {
        drawLine6(g, hubX, hubY, leafZ1 + 2, rx, ry, leafZ1 + 2, bronzeCol, 'brass', 1.05);
      }
    }
    g.ellipsoid(hubX, hubY, leafZ1 + 3, 2.8, 2.8, 1.8, bronzeCol, 'brass');
    g.box(hubX - 1, hubY - 1, leafZ1 + 4, hubX + 1, hubY + 1, leafZ1 + 5, amberForge, 'emissive_rune');
  }
  // Guarantee zero intrusion into the exact 32 x 49 vox honest walkthrough corridor!
  g.clearBox(cx - 16, floorY + 1, cz - 12, cx + 15, 59, zMax - 1);

  // ---------------------------------------------------------------------------
  // 7. Twin Blazing Amber Forge Braziers Flanking the Grand Steps
  // ---------------------------------------------------------------------------
  for (const sx of [-1, 1]) {
    const bx = cx + sx * 38;
    const bz = cliffFrontZ + 22;
    // Broad octagonal stone pedestal grounding brazier solidly at y = 0..14
    g.box(bx - 7, 0, bz - 7, bx + 7, 4, bz + 7, dwarvenAshlarXY, 'ashlar');
    g.box(bx - 6, 5, bz - 6, bx + 6, 12, bz + 6, dwarvenAshlarXY, 'ashlar');
    g.box(bx - 7, 11, bz - 7, bx + 7, 13, bz + 7, bronzeCol, 'brass');
    drawRitualBrazier(g, bx, 14, bz, 4, ironRivets, forgedDark, bronzeCol, amberForge, {
      plinthH: 4,
      addCage: true,
    });
    // Low bronze anchor chain rail connecting pedestal back to cheek cliff
    drawBeam6(g, bx - sx * 5, 10, bz - 5, cx + sx * 30, 12, cliffFrontZ + 12, forgedDark, 'forged_metal', 1, 1, 1);
  }

  // Low decorative sandstone boulders scattered at canyon apron corners
  for (const [ox, oz, rx, ry, rz] of [
    [-54, 24, 6, 5, 5],
    [54, 24, 6, 4, 5],
    [-46, 36, 5, 4, 4],
    [46, 35, 5, 3, 4],
  ]) {
    g.ellipsoid(cx + ox, 2, cz + oz, rx, ry, rz, canyonRock, 'stone');
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_grand_steps`,
      minX: -1.35,
      maxX: 1.35,
      minZ: 1.05,
      maxZ: 2.25,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_vault_threshold`,
      minX: -0.8,
      maxX: 0.8,
      minZ: 0.1,
      maxZ: 1.1,
      topY: 0.55,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_vault_hall`,
      minX: -0.8,
      maxX: 0.8,
      minZ: -0.65,
      maxZ: 0.15,
      topY: 0.55,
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
  return finishPortalHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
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
  name: '红峡矮人封印宝库门',
  nameEn: 'Canyon Dwarven Sealed Vault Door',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  surfaceSpans: SURFACE_SPANS,
  doorProbe: DOOR_PROBE,
  buildVisual,
  build,
});

export default entry;
