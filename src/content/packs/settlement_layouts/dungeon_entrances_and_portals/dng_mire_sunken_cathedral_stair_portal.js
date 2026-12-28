/**
 * @file src/content/packs/settlement_layouts/dungeon_entrances_and_portals/dng_mire_sunken_cathedral_stair_portal.js
 * Mire Sunken Cathedral Stair Portal (`mistfen_willow_mire`, `sunken_bell_order`).
 *
 * Sculpted at VS = 0.05m (6.20m W x 5.80m H x 5.40m D):
 * - Half-sunken gothic limestone abbey nave facade embedded in dry peat-silt mire mounds
 *   (ZERO static `water`!) with rising-damp moss banding & crumbling nave apse walls
 * - Triple-stepped pointed gothic portal arch opening to a dry recessed mossy entry vault
 *   (`1.50m` W x `2.50m` H clear walkthrough) with descending dry crypt stair landing
 * - Broken gothic rose-window tracery (`r = 12`) with radial stone mullions, fractured upper-right
 *   quadrant, and surviving deep sapphire-teal stained glass shards (`glass`)
 * - Crooked oxidized verdigris bell gable (`brass` patina) sheltering a tilted bronze abbey bell
 *   on a heavy dark-oak yoke (`timber`) reaching exact 5.80m height (`y = 115`)
 * - Side gothic flying buttresses, creeping willow-moss drapes & four pale-teal `emissive_rune`
 *   wrought-iron crypt torches flanking the causeway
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
  finishPortalHandle,
  hash2,
  pinFootprintBounds,
} from './portal_helpers.js';

export const entryId = 'dng_mire_sunken_cathedral_stair_portal';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'mistfen_willow_mire';
export const ATLAS_BELT_ID = 'mist_marsh';
export const POLITY_ID = 'sunken_bell_order';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'soil',
  'foliage',
  'brass',
  'iron',
  'timber',
  'glass',
  'emissive_rune',
]);

export const DOOR_PROBE = Object.freeze({
  floorYVox: 6,
  minClearHalfVox: 14, // 29..30 vox clear (>= 1.45m; actual carve is 30 vox = 1.50m)
  xMinOff: -15,
  xMaxOff: 14,
  minClearHeightVox: 48, // y = 7..54 (2.40m clear)
  zMinOff: -12,
  zMaxOff: 40,
});

function buildGrid() {
  const dimX = 132;
  const dimY = 124;
  const dimZ = 116;
  const cx = 66;
  const cz = 58;

  // Exact bounds aligned to 2x2x2 LOD1 bins:
  // x: [4..127] = 124 vox = 6.20m, y: [0..115] = 116 vox = 5.80m, z: [4..111] = 108 vox = 5.40m
  const xMin = 4;
  const xMax = 127;
  const zMin = 4;
  const zMax = 111;
  const yMax = 115;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Weathered gothic limestone with realistic rising mire-damp darkening near base
  const abbeyAshlarXY = (x, y, z) => {
    const base = dressedBlockColor(x, y, z, {
      baseHex: 0x9ea096,
      plane: 'xy',
      courseH: 8,
      blockW: 12,
      mortarHex: 0x686e66,
      variation: 0.08,
      seed: 509,
    });
    const damp = y < 28 ? clamp((28 - y) / 28, 0, 0.56) : 0;
    return lerpColorHex(base, 0x3b493b, damp);
  };
  const abbeyAshlarZY = (x, y, z) => {
    const base = dressedBlockColor(x, y, z, {
      baseHex: 0x94978d,
      plane: 'zy',
      courseH: 8,
      blockW: 12,
      mortarHex: 0x626860,
      variation: 0.08,
      seed: 511,
    });
    const damp = y < 28 ? clamp((28 - y) / 28, 0, 0.56) : 0;
    return lerpColorHex(base, 0x364438, damp);
  };
  const flagstoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x676f68,
    plane: 'xz',
    blockW: 9,
    blockD: 9,
    mortarHex: 0x2e362f,
    variation: 0.09,
    seed: 517,
  });
  const darkCrypt = (x, y, z) => shadeColorHex(abbeyAshlarXY(x, y, z), 0.36);
  const traceryStone = (x, y, z) => lerpColorHex(0xb8baa8, 0xd8dac8, Math.sin(x * 0.25 + y * 0.22) * 0.5 + 0.5);
  const roughStone = (x, y, z) => {
    const w = Math.sin(x * 0.16 + z * 0.15) * 0.5 + 0.5;
    return lerpColorHex(0x474f48, 0x6b7269, w);
  };
  const mirePeat = paint('plaster', 0x332b24, { plane: 'xz', variance: 0.11 });
  const mossDrape = (x, y, z) => {
    const w = Math.sin(x * 0.2 + z * 0.17) + Math.cos(y * 0.23 - x * 0.14);
    if (w > 0.65) return 0x668e50;
    if (w > -0.1) return 0x3f6434;
    return 0x274023;
  };
  const verdigrisBronze = (x, y, z) => {
    const pat = Math.sin(x * 0.18 + y * 0.2 + z * 0.16) * 0.5 + 0.5;
    return pat > 0.3 ? lerpColorHex(0x306e62, 0x6bb8a3, (pat - 0.3) * 1.35) : lerpColorHex(0x6e5530, 0x9c7b42, pat * 2.2);
  };
  const bellBronze = (x, y, z) => {
    const s = Math.sin(x * 0.25 + y * 0.2) * 0.5 + 0.5;
    return lerpColorHex(0x4d6b5d, 0x988248, s);
  };
  const oakYoke = paint('timber', 0x3d2e22, { plane: 'xy', variance: 0.09 });
  const wroughtIron = paint('metal', 0x262b30, { plane: 'xy', variance: 0.08 });
  const stainedTeal = (x, y, z) => {
    const shard = Math.sin(x * 0.4 + y * 0.35) * 0.5 + 0.5;
    return lerpColorHex(0x1f5f78, 0x56b9c7, shard);
  };
  const tealGhost = (x, y, z, heat = 0.8) => {
    const n = Math.sin(x * 0.36 + y * 0.28 + z * 0.33) * 0.5 + 0.5;
    const t = clamp(heat * 0.68 + n * 0.38, 0, 1);
    if (t > 0.78) return 0xd4fffc;
    if (t > 0.45) return 0x4ee6e0;
    return 0x1c8f99;
  };

  // ---------------------------------------------------------------------------
  // 1. Dry Mire Peat Mound & Mossy Flagstone Causeway (ZERO static water!)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const nx = Math.abs(dx) / 59;
      const nz = Math.abs(dz) / 51;
      const edge = Math.max(nx, nz, (nx + nz) * 0.68);
      const keepCardinal = (Math.abs(dx) >= 57 && Math.abs(dz) <= 7) || (Math.abs(dz) >= 49 && Math.abs(dx) <= 7);
      if (!keepCardinal && edge > 1.03) continue;

      const isCauseway = Math.abs(dx) <= 21 && dz >= 14;
      const isMoss = !isCauseway && hash2(x >> 2, z >> 2, 521) > 0.48;
      g.set(x, 0, z, isCauseway ? flagstoneXZ(x, 0, z) : mirePeat(x, 0, z), isCauseway ? 'ashlar' : 'soil');
      g.set(x, 1, z, isCauseway ? flagstoneXZ(x, 1, z) : (isMoss ? mossDrape(x, 1, z) : mirePeat(x, 1, z)), isCauseway ? 'ashlar' : (isMoss ? 'foliage' : 'soil'));
      if (dz < 14 && edge < 0.9 && !isCauseway) {
        const hump = Math.round(3 * Math.sin(dx * 0.08 + 0.5) * Math.cos(dz * 0.08) + 2);
        for (let y = 2; y <= Math.max(2, hump); y += 1) {
          g.set(x, y, z, y === hump && isMoss ? mossDrape(x, y, z) : mirePeat(x, y, z), y === hump && isMoss ? 'foliage' : 'soil');
        }
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, roughStone, 'stone');

  // Dry sunken stone entry terrace & stepped causeway approach (floorY = 6 -> 0.35m)
  const floorY = 6;
  g.box(cx - 24, 2, cz - 30, cx + 24, floorY, cz + 26, flagstoneXZ, 'ashlar');
  for (let s = 0; s < 4; s += 1) {
    const z0 = cz + 27 + s * 6;
    const yTop = Math.max(2, floorY - s - 1);
    g.box(cx - 19 - s, 1, z0, cx + 19 + s, yTop, Math.min(zMax - 2, z0 + 5), flagstoneXZ, 'ashlar');
    // Low crumbling mossy kerb edge blocks
    for (const sx of [-1, 1]) {
      g.box(cx + sx * (20 + s), 1, z0, cx + sx * (22 + s), yTop + 3, z0 + 4, roughStone, 'stone');
      if (s % 2 === 0) g.ellipsoid(cx + sx * (21 + s), yTop + 4, z0 + 2, 2.2, 1.3, 2.2, mossDrape, 'foliage');
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Half-Sunken Gothic Nave Facade & Broken Serrated Side/Rear Walls
  // ---------------------------------------------------------------------------
  const naveFrontZ = cz + 20;
  const naveBackZ = cz - 28;
  const naveHW = 40;

  // Front gothic facade wall (slightly thicker masonry face for triple recessed archivolt!)
  for (let y = 2; y <= 92; y += 1) {
    // Taper into gothic triangular pediment above y = 66
    const pedT = y > 66 ? (y - 66) / 26 : 0;
    const hw = Math.round(naveHW * (1 - pedT * 0.56));
    for (let x = cx - hw; x <= cx + hw; x += 1) {
      // Crumbling jagged broken ruin bite on far upper-right eave
      if (x > cx + 20 && y > 68 + Math.sin(x * 0.5) * 4) continue;
      const isTrim = (y === 58 || y === 59 || Math.abs(x - cx) === hw);
      g.box(x, y, naveFrontZ - 11, x, y, naveFrontZ, isTrim ? traceryStone : abbeyAshlarXY, isTrim ? 'plaster' : 'ashlar');
    }
  }
  // Crumbling hollow nave side walls & broken rear vaulted apse shell (z = naveBackZ .. naveFrontZ-12)
  for (let z = naveBackZ; z <= naveFrontZ - 12; z += 1) {
    const zNorm = (z - naveBackZ) / (naveFrontZ - 12 - naveBackZ);
    const ruinWaveL = Math.round(58 + zNorm * 14 + Math.sin(z * 0.25) * 6);
    const ruinWaveR = Math.round(44 + zNorm * 18 + Math.cos(z * 0.31) * 7);
    g.box(cx - naveHW, 2, z, cx - naveHW + 7, ruinWaveL, z, abbeyAshlarZY, 'ashlar');
    g.box(cx + naveHW - 7, 2, z, cx + naveHW, ruinWaveR, z, abbeyAshlarZY, 'ashlar');
  }
  // Rear gothic apse wall with two narrow recessed lancet ruins & interior broken rib arch
  for (let x = cx - naveHW; x <= cx + naveHW; x += 1) {
    const ax = Math.abs(x - cx);
    const apseTop = Math.round(64 - (ax / naveHW) * 20 + Math.sin(x * 0.29) * 3);
    g.box(x, 2, naveBackZ - 6, x, apseTop, naveBackZ, abbeyAshlarXY, 'ashlar');
  }
  // Carve twin recessed rear lancet window slots + pale-teal crypt glow deep behind
  for (const sx of [-1, 1]) {
    g.clearBox(cx + sx * 16 - 4, 24, naveBackZ - 8, cx + sx * 16 + 4, 48, naveBackZ + 2);
    g.box(cx + sx * 16 - 1, 24, naveBackZ - 3, cx + sx * 16 + 1, 48, naveBackZ - 2, ironOrStone => wroughtIron(cx + sx * 16, 36, naveBackZ - 2), 'iron');
    g.box(cx + sx * 16 - 3, 24, naveBackZ - 5, cx + sx * 16 + 3, 46, naveBackZ - 4, stainedTeal, 'glass');
  }
  // Solid transverse gothic rib arch spanning interior bay (above walkway!)
  for (let deg = 0; deg <= 180; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const ax = cx + Math.cos(rad) * 34;
    const ay = 34 + Math.sin(rad) * 32;
    g.ellipsoid(ax, ay, cz - 8, 2.8, 2.8, 3.2, roughStone, 'stone');
  }
  // Rear exterior buttress spines anchoring apse wall
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 32, 2, zMin + 5, cx + sx * 39, 46, naveBackZ - 6, abbeyAshlarZY, 'ashlar');
    g.box(cx + sx * 33, 45, zMin + 6, cx + sx * 38, 49, naveBackZ - 5, verdigrisBronze, 'brass');
  }

  // Dramatic gothic stepped flying buttresses on left (-X) and right (+X) sides!
  for (const sx of [-1, 1]) {
    for (const bz of [cz + 12, cz - 12]) {
      const pierX0 = sx < 0 ? xMin + 4 : xMax - 12;
      const pierX1 = sx < 0 ? xMin + 12 : xMax - 4;
      const pierH = sx < 0 ? 64 : 58;
      g.box(pierX0, 2, bz - 4, pierX1, pierH, bz + 4, abbeyAshlarZY, 'ashlar');
      // Crocketed stone pinnacle cap (thick >= 2 vox for LOD1!)
      g.box(pierX0 + 1, pierH, bz - 3, pierX1 - 1, pierH + 9, bz + 3, traceryStone, 'plaster');
      g.box(pierX0 + 2, pierH + 9, bz - 2, pierX1 - 2, pierH + 14, bz + 2, verdigrisBronze, 'brass');
      // Thick flying stone arch spanning pier into upper nave wall
      const pStart = [sx < 0 ? pierX1 - 1 : pierX0 + 1, 40, bz];
      const pEnd = [cx + sx * (naveHW - 3), 56, bz];
      drawLine6(g, pStart[0], pStart[1], pStart[2], pEnd[0], pEnd[1], pEnd[2], abbeyAshlarXY, 'ashlar', 2.4);
      // Lower diagonal buttress brace grounding into nave flank
      drawLine6(g, sx < 0 ? pierX1 - 1 : pierX0 + 1, 20, bz, cx + sx * (naveHW - 2), 34, bz, roughStone, 'stone', 2.0);
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Triple-Stepped Pointed Gothic Portal Arch & Clear Dry Crypt Stair Vault
  // ---------------------------------------------------------------------------
  // Honest clear unobstructed walkthrough: x in [cx-15..cx+14] (30 vox = 1.50m!), y in [7..56] (2.50m!)
  g.clearBox(cx - 15, floorY + 1, cz - 14, cx + 14, 56, zMax - 1);
  // Pointed gothic vault arch steps framing the opening on +Z facade
  for (let tier = 0; tier < 3; tier += 1) {
    const zPos = naveFrontZ + 1 + tier * 2;
    const hw = 17 + tier * 3;
    const archPeak = 61 + tier * 4;
    // Vertical jamb shafts
    for (const sx of [-1, 1]) {
      g.box(
        sx < 0 ? cx - hw - 2 : cx + hw - 1,
        2,
        zPos - 1,
        sx < 0 ? cx - hw + 1 : cx + hw + 2,
        42,
        zPos + 1,
        tier === 1 ? traceryStone : abbeyAshlarXY,
        tier === 1 ? 'plaster' : 'ashlar'
      );
    }
    // Pointed gothic archivolts curving upward cleanly over doorway clearance
    for (let deg = 0; deg <= 180; deg += 2) {
      const ang = (deg * Math.PI) / 180;
      const dx = Math.cos(ang) * hw;
      const dy = Math.pow(Math.sin(ang), 0.72) * (archPeak - 42);
      const ax = cx + dx;
      const ay = 42 + dy;
      if (ay < 57 && Math.abs(dx) < 16) continue;
      g.ellipsoid(ax, ay, zPos, 2.0, 2.0, 1.8, tier === 1 ? traceryStone : abbeyAshlarXY, tier === 1 ? 'plaster' : 'ashlar');
    }
  }
  // Stepped dry vaulted interior mossy stone floor & descending rear crypt stair treads
  g.box(cx - 17, 2, cz - 18, cx + 16, floorY, naveFrontZ + 4, flagstoneXZ, 'ashlar');
  // Solid shadowed inner crypt chamber end-wall at z = cz - 15 (keeping zMinOff = -12 fully clear!)
  g.box(cx - 19, 2, cz - 20, cx + 18, 59, cz - 15, darkCrypt, 'ashlar');
  // Eerie pale-teal stair-descent threshold beacon on inner crypt back wall
  g.box(cx - 4, 14, cz - 15, cx + 3, 40, cz - 14, (x, y, z) => tealGhost(x, y, z, 0.72), 'emissive_rune');
  g.box(cx - 2, 16, cz - 15, cx + 1, 38, cz - 14, darkCrypt, 'ashlar');
  for (let s = 0; s < 4; s += 1) {
    const zStep = cz - 24 + s * 4;
    const stepTop = Math.max(1, floorY - (4 - s));
    g.box(cx - 15, 0, zStep, cx + 14, stepTop, zStep + 3, flagstoneXZ, 'ashlar');
  }
  // Low mossy stone rubble heaps softening empty nave floor corners (outside walkway!)
  for (const [rx, rz] of [[-28, -14], [27, -10], [-26, 2], [29, -19]]) {
    g.ellipsoid(cx + rx, 3.5, cz + rz, 5.2, 3.0, 4.5, roughStone, 'stone');
    g.ellipsoid(cx + rx, 6.0, cz + rz, 3.6, 1.3, 3.0, mossDrape, 'foliage');
  }
  // Dark shadowed crypt jamb lining
  for (let z = cz - 14; z <= naveFrontZ - 1; z += 1) {
    for (let y = floorY; y <= 57; y += 1) {
      g.set(cx - 16, y, z, darkCrypt(cx - 16, y, z), 'ashlar');
      g.set(cx + 15, y, z, darkCrypt(cx + 15, y, z), 'ashlar');
    }
    g.box(cx - 16, 57, z, cx + 15, 59, z, darkCrypt, 'ashlar');
  }
  // Faint interior pale-teal crypt stair sconce strips visible inside gloom
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 15 - (sx > 0 ? 0 : 0), 22, cz - 6, cx + sx * 15, 30, cz - 3, tealGhost, 'emissive_rune');
    g.box(cx + sx * 15, 22, cz + 6, cx + sx * 15, 30, cz + 9, tealGhost, 'emissive_rune');
  }
  // Re-clear exact doorway corridor guarantee
  g.clearBox(cx - 15, floorY + 1, cz - 12, cx + 14, 56, zMax - 1);

  // ---------------------------------------------------------------------------
  // 4. Broken Gothic Rose-Window Tracery (r = 12) + Sapphire Stained Glass Shards
  // ---------------------------------------------------------------------------
  const roseY = 76;
  const roseR = 10.5;
  // Carve circular rose opening right through the upper front gable wall!
  for (let dy = -12; dy <= 12; dy += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      if (dx * dx + dy * dy <= roseR * roseR) {
        g.clearBox(cx + dx, roseY + dy, naveFrontZ - 12, cx + dx, roseY + dy, naveFrontZ + 4);
      }
    }
  }
  // Outer carved pale stone rose rim ring (fractured slightly at upper-right!)
  for (let deg = 0; deg < 360; deg += 4) {
    if (deg > 20 && deg < 72) continue; // broken open ruin quadrant!
    const ang = (deg * Math.PI) / 180;
    const rx = cx + Math.cos(ang) * roseR;
    const ry = roseY + Math.sin(ang) * roseR;
    g.ellipsoid(rx, ry, naveFrontZ - 2, 1.8, 1.8, 3.6, traceryStone, 'plaster');
  }
  // 6-connected radial stone tracery mullions (2-vox thick, omitting broken upper-right spokes!)
  for (let k = 0; k < 8; k += 1) {
    const deg = k * 45;
    if (deg === 45) continue; // missing broken spoke
    const ang = (deg * Math.PI) / 180;
    const ex = cx + Math.cos(ang) * (roseR - 0.5);
    const ey = roseY + Math.sin(ang) * (roseR - 0.5);
    drawLine6(g, cx, roseY, naveFrontZ - 2, ex, ey, naveFrontZ - 2, traceryStone, 'plaster', 1.05);
  }
  // Central tracery hub medallion
  g.ellipsoid(cx, roseY, naveFrontZ - 2, 2.8, 2.8, 2.6, traceryStone, 'plaster');
  // Surviving translucent teal-sapphire stained glass shards wedged strictly in lower/left quadrants!
  for (let dy = -10; dy <= 10; dy += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      const r2 = dx * dx + dy * dy;
      if (r2 > 98 || r2 < 12) continue;
      // Keep upper-right cleanly shattered open to sky/air
      if (dx > 1 && dy > 1) continue;
      if ((dx > 3 && dy > -3) || (dy > 5 && dx > -4)) continue;
      g.set(cx + dx, roseY + dy, naveFrontZ - 4, stainedTeal(cx + dx, roseY + dy, naveFrontZ - 4), 'glass');
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Crooked Verdigris Bell Gable & Suspended Abbey Bell (y = 86..115 = 5.80m!)
  // ---------------------------------------------------------------------------
  // Slightly off-plumb leaning stone bell-cote rising from gable crown
  for (let y = 86; y <= 109; y += 1) {
    const leanX = Math.round(((y - 86) / 24) * 3); // subtle eerie 3-vox lean right!
    const bellZ0 = naveFrontZ - 11;
    const bellZ1 = naveFrontZ - 2;
    // Left & right bell-cote piers
    g.box(cx - 12 + leanX, y, bellZ0, cx - 7 + leanX, y, bellZ1, abbeyAshlarXY, 'ashlar');
    g.box(cx + 7 + leanX, y, bellZ0, cx + 12 + leanX, y, bellZ1, abbeyAshlarXY, 'ashlar');
  }
  // Stepped verdigris-bronze gable cap arching over bell bay to exact y = 115 (5.80m!)
  for (let step = 0; step < 6; step += 1) {
    const y = 109 + step;
    const hw = 14 - step * 2;
    const leanX = 3 + Math.round(step * 0.25);
    g.box(cx - hw + leanX, y, naveFrontZ - 12, cx + hw + leanX, y, naveFrontZ - 1, verdigrisBronze, 'brass');
  }
  // Weather-worn crooked iron cross/finial block topping yMax = 115 (2-vox thick!)
  g.box(cx + 2, 113, naveFrontZ - 8, cx + 5, yMax, naveFrontZ - 5, verdigrisBronze, 'brass');
  // Heavy dark-oak yoke beam anchored solidly into both bell piers
  drawBeam6(g, cx - 9, 102, naveFrontZ - 7, cx + 11, 102, naveFrontZ - 6, oakYoke, 'timber', 1, 2, 1);
  // Thick wrought-iron hanger + tilted bronze sunken abbey bell
  g.box(cx + 1, 96, naveFrontZ - 8, cx + 3, 103, naveFrontZ - 5, wroughtIron, 'iron');
  for (let dy = 0; dy <= 10; dy += 1) {
    const r = 2.0 + Math.pow(dy / 10, 1.4) * 3.8;
    const wy = 99 - dy;
    const tiltShift = Math.round(dy * 0.14);
    g.ellipsoid(cx + 2 + tiltShift, wy, naveFrontZ - 6.5, r, 1.2, r, bellBronze, 'brass');
  }
  // Clapper rod anchored inside bell crown
  g.box(cx + 3, 87, naveFrontZ - 7, cx + 4, 92, naveFrontZ - 6, wroughtIron, 'iron');

  // ---------------------------------------------------------------------------
  // 6. Overhanging Mire Moss Drapes, Ivy Vines & Pale-Teal Crypt Torches
  // ---------------------------------------------------------------------------
  // Hanging marsh willow-moss curtains draping from arches, eaves & buttresses
  for (let mx = cx - 34; mx <= cx + 34; mx += 5) {
    if (Math.abs(mx - cx) < 14) continue;
    const topY = mx < cx - 22 || mx > cx + 22 ? 62 : 66;
    const drop = 5 + Math.round(hash2(mx, naveFrontZ, 541) * 14);
    drawLine6(g, mx, topY + 2, naveFrontZ - 2, mx, topY + 1, naveFrontZ + 2, mossDrape, 'foliage', 1.1);
    drawLine6(g, mx, topY + 1, naveFrontZ + 2, mx, topY - drop, naveFrontZ + 2, mossDrape, 'foliage', 0.9);
  }
  // Diagonal creeping ivy vine climbing left facade pier up toward bell gable
  drawLine6(g, cx - 34, 4, naveFrontZ + 1, cx - 26, 36, naveFrontZ + 1, mossDrape, 'foliage', 1.2);
  drawLine6(g, cx - 26, 36, naveFrontZ + 1, cx - 18, 66, naveFrontZ + 1, mossDrape, 'foliage', 1.1);
  drawLine6(g, cx - 18, 66, naveFrontZ + 1, cx - 11, 88, naveFrontZ + 1, mossDrape, 'foliage', 1.0);

  // Four pale-teal `emissive_rune` crypt torch pillars flanking the mossy causeway & portal jambs!
  const torches = [
    [cx - 26, cz + 38, 28],
    [cx + 26, cz + 38, 28],
    [cx - 24, cz + 28, 34],
    [cx + 24, cz + 28, 34],
  ];
  for (const [tx, tz, topH] of torches) {
    // Grounded stone & iron pedestal base
    g.box(tx - 3, 0, tz - 3, tx + 3, 4, tz + 3, roughStone, 'stone');
    g.box(tx - 2, 5, tz - 2, tx + 2, 10, tz + 2, abbeyAshlarXY, 'ashlar');
    // Thick 2-vox forged wrought-iron shaft + verdigris collar
    g.box(tx - 1, 10, tz - 1, tx + 1, topH, tz + 1, wroughtIron, 'iron');
    g.box(tx - 2, topH - 3, tz - 2, tx + 2, topH - 1, tz + 2, verdigrisBronze, 'brass');
    // Iron torch cage basket with corner wrought-iron ribs cradling pale-teal ghostly rune fire
    g.box(tx - 3, topH, tz - 3, tx + 3, topH + 1, tz + 3, wroughtIron, 'iron');
    for (const [ox, oz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
      g.box(tx + ox, topH + 1, tz + oz, tx + ox, topH + 7, tz + oz, wroughtIron, 'iron');
    }
    g.box(tx - 3, topH + 7, tz - 3, tx + 3, topH + 7, tz + 3, verdigrisBronze, 'brass');
    g.clearBox(tx - 2, topH + 1, tz - 2, tx + 2, topH + 6, tz + 2);
    g.ellipsoid(tx, topH + 4, tz, 2.2, 3.6, 2.2, tealGhost, 'emissive_rune');
    g.ellipsoid(tx, topH + 9, tz, 1.5, 2.5, 1.5, (x, y, z) => tealGhost(x, y, z, 0.98), 'emissive_rune');
  }

  // Rotten weathered timber coffin-lid / plank debris leaning beside east ruin wall
  drawBeam6(g, cx + 41, 2, cz + 26, cx + 47, 16, cz + 18, oakYoke, 'timber', 1, 1, 1);
  g.box(cx + 39, 0, cz + 24, cx + 44, 3, cz + 29, mirePeat, 'soil');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_causeway`,
      minX: -1.1,
      maxX: 1.1,
      minZ: 1.35,
      maxZ: 2.5,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_portal_threshold`,
      minX: -0.75,
      maxX: 0.75,
      minZ: 0.15,
      maxZ: 1.35,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_crypt_stairs`,
      minX: -0.75,
      maxX: 0.75,
      minZ: -1.2,
      maxZ: 0.15,
      topY: 0.2,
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
  name: '雾沼沉钟修道院阶门',
  nameEn: 'Mire Sunken Cathedral Stair Portal',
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
