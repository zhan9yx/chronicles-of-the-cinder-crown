/**
 * @file src/content/packs/buildings_civic/regional_monasteries_and_libraries/mon_copperanvil_runic_hall_of_records.js
 * Copperanvil Runic Hall of Records (`terracotta_canyon`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (6.60m W x 5.80m H x 5.40m D -> 132 x 116 x 108 vox):
 * - Battered dark-basalt canyon terrace skirted in warm terracotta canyon gravel/sand
 * - Monumental 3-tier stepped Dwarven chronicle vault hall with engraved bronze belt courses,
 *   forged-iron rivets, chevron buttresses & deeply recessed amber clerestory lancets
 * - Monumental bronze-trimmed trapezoidal portal (1.45m unobstructed clear width!),
 *   engraved open double vault doors & interior vaulted chronicle hall with ledger table
 * - Flanking rune-inscribed basalt chronicle stone steles with glowing amber rune columns
 * - Glowing amber forge-scroll sconces & barrel-stepped bronze-ribbed vault roof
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
  clamp,
  drawBeam6,
  drawBookRow,
  drawDryBasin,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishMonasteryHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './monastery_helpers.js';

export const entryId = 'mon_copperanvil_runic_hall_of_records';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'terracotta_canyon';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'commonwealth_copperanvil';
export const DOOR_CLEAR_WIDTH_M = 1.45; // 29 vox unobstructed bronze-trimmed portal

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'timber',
  'brass',
  'iron',
  'forged_metal',
  'fabric',
  'silk',
  'sand',
  'glass',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawAmberSconce(g, sx, sy, sz, dirX, dirZ, ironFn, brassFn, amberGlow) {
  // Wall bracket arm anchored solidly back into stone pier
  drawBeam6(g, sx, sy, sz, sx + dirX * 4, sy, sz + dirZ * 4, ironFn, 'iron', 1, 1, 1);
  drawBeam6(g, sx, sy - 4, sz, sx + dirX * 3, sy, sz + dirZ * 3, ironFn, 'iron', 1, 0, 1);
  const lx = sx + dirX * 4;
  const lz = sz + dirZ * 4;
  // Scroll-shaped bronze fire cup
  fillBox(g, lx - 1, sy + 1, lz - 1, lx + 2, sy + 2, lz + 2, brassFn, 'brass');
  fillBox(g, lx - 1, sy, lz - 1, lx + 2, sy, lz + 2, ironFn, 'iron');
  // Glowing amber forge-scroll flame core
  fillBox(g, lx, sy + 3, lz, lx + 1, sy + 6, lz + 1, amberGlow, 'emissive_rune');
  fillBox(g, lx, sy + 7, lz, lx, sy + 7, lz + 1, amberGlow, 'emissive_rune');
}

function drawChronicleStele(g, sx, sz, baseY, basaltXY, basaltZY, basaltAshlar, bronzeFn, forgedFn, amberGlow) {
  // Stepped bronze-trimmed canyon pedestal base
  fillBox(g, sx - 8, baseY, sz - 6, sx + 8, baseY + 5, sz + 6, basaltAshlar, 'ashlar');
  fillBox(g, sx - 9, baseY + 5, sz - 7, sx + 9, baseY + 7, sz + 7, bronzeFn, 'brass');
  fillBox(g, sx - 7, baseY + 8, sz - 5, sx + 7, baseY + 10, sz + 5, forgedFn, 'forged_metal');
  // Slightly tapered monolithic basalt chronicle slab (y = baseY+11 .. baseY+56)
  const h = 46;
  for (let i = 0; i <= h; i += 1) {
    const t = i / h;
    const hw = Math.round(6.0 - t * 1.4);
    const hd = Math.round(3.6 - t * 0.8);
    const y = baseY + 11 + i;
    fillBox(g, sx - hw, y, sz - hd, sx + hw, y, sz + hd, (px, py, pz) => (
      Math.abs(px - sx) === hw ? basaltZY(px, py, pz) : basaltXY(px, py, pz)
    ), 'stone');
    // Bronze corner framing bands
    if (i === 0 || i === 14 || i === 29 || i === h) {
      fillBox(g, sx - hw - 1, y, sz - hd - 1, sx + hw + 1, y + 1, sz + hd + 1, bronzeFn, 'brass');
    }
    // Crisp glowing amber carved Dwarven rune glyphs on front & rear faces!
    if (i >= 5 && i <= 40) {
      const band = i % 7;
      const drawSpine = band !== 3;
      const drawBranch = (band === 1 || band === 5);
      for (const fz of [sz + hd, sz - hd]) {
        if (drawSpine) {
          g.set(sx, y, fz, amberGlow(sx, y, fz), 'emissive_rune');
          g.set(sx + 1, y, fz, amberGlow(sx + 1, y, fz), 'emissive_rune');
        }
        if (drawBranch) {
          fillBox(g, sx - 3, y, fz, sx + 3, y, fz, amberGlow, 'emissive_rune');
        }
      }
      // Subtle horizontal rune notches on outer edges
      if (band === 2 || band === 6) {
        g.set(sx - hw, y, sz, amberGlow(sx - hw, y, sz), 'emissive_rune');
        g.set(sx + hw, y, sz, amberGlow(sx + hw, y, sz), 'emissive_rune');
      }
    }
  }
  // Monumental bronze anvil-crest cap crowning the stele
  const capY = baseY + 11 + h;
  fillBox(g, sx - 6, capY + 1, sz - 4, sx + 6, capY + 4, sz + 4, bronzeFn, 'brass');
  fillBox(g, sx - 4, capY + 5, sz - 2, sx + 4, capY + 6, sz + 2, forgedFn, 'forged_metal');
}

function buildGrid() {
  // Exact occupied target bounds: X = 4..135 (132 = 6.60m), Y = 0..115 (116 = 5.80m), Z = 4..111 (108 = 5.40m)
  const g = new VoxelCraftGrid(140, 124, 116, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 135;
  const zMin = 4;
  const zMax = 111;
  const cx = 70;
  const cz = 58;

  // Orthogonal cause-driven Dwarven Copperanvil painters
  const canyonSand = (x, y, z) => {
    const w = Math.sin(x * 0.14 + z * 0.12) * 0.5 + 0.5;
    const h = hash2(x >> 1, z >> 1, 701);
    return lerpColorHex(0xb86d42, 0xd89660, clamp(w * 0.55 + h * 0.45, 0, 1));
  };
  const basaltXY = (x, y, z) => {
    const block = dressedBlockColor(x, y, z, {
      baseHex: 0x3b3f47,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x1e2126,
      variation: 0.06,
      seed: 709,
    });
    return y < 16 ? lerpColorHex(block, 0x995b3b, Math.floor((16 - y) / 4) * 0.08) : block;
  };
  const basaltZY = (x, y, z) => {
    const block = dressedBlockColor(x, y, z, {
      baseHex: 0x363a42,
      plane: 'zy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x1c1f24,
      variation: 0.06,
      seed: 719,
    });
    return y < 16 ? lerpColorHex(block, 0x945738, Math.floor((16 - y) / 4) * 0.08) : block;
  };
  const basaltXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x454a54,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0x22262d,
    variation: 0.06,
    seed: 727,
  });
  const dressedAshlar = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x575d68,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x292d35,
    variation: 0.06,
    seed: 733,
  });
  const terracottaTile = (x, y, z) => {
    const row = Math.floor(z / 4);
    const col = Math.floor((x + (row & 1) * 3) / 8);
    const h = hash2(col, row, 743);
    const base = h < 0.34 ? 0x8f402a : h < 0.72 ? 0xa85236 : 0x743c2c;
    return shadeColorHex(base, (row % 2 === 0) ? 0.92 : 1.04);
  };
  const bronzeFn = (x, y, z) => {
    const band = Math.floor(y / 6) % 2 === 0 ? 0.0 : 0.25;
    const sheen = Math.floor(((Math.sin((x + z) * 0.14) * 0.5 + 0.5) * 3)) / 3;
    return lerpColorHex(0xa8742a, 0xe8bc62, clamp(sheen * 0.65 + band, 0, 1));
  };
  const forgedFn = paint('metal', 0x3b414a, { variance: 0.04 });
  const ironFn = paint('metal', 0x24282e, { variance: 0.04 });
  const oakFn = paint('timber', 0x583c2a, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.06 });
  const parchmentFn = paint('plaster', 0xe8d9b4, { plane: 'xy', variance: 0.04 });
  const amberGlass = (x, y, z) => lerpColorHex(0xd49b4a, 0xf2d38a, 0.5 + 0.35 * Math.sin(y * 0.32 + x * 0.2));
  const amberGlow = (x, y, z) => {
    const p = Math.sin(x * 0.34 + y * 0.38 + z * 0.32) * 0.5 + 0.5;
    return p > 0.72 ? 0xffc857 : p > 0.34 ? 0xd97a1e : 0xa34312;
  };

  // ---------------------------------------------------------------------------
  // 1. Stepped Canyon Basalt Terrace & Terracotta Dust Skirt (y = 0..8)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const ex = Math.min(x - xMin, xMax - x);
      const ez = Math.min(z - zMin, zMax - z);
      // Chamfered dwarven octagonal apron corners
      if (ex < 10 && ez < 10 && ex + ez < 10) continue;

      const isOuterDust = ex < 6 || ez < 6;
      if (isOuterDust) {
        g.set(x, 0, z, canyonSand(x, 0, z), 'sand');
        g.set(x, 1, z, canyonSand(x, 1, z), 'sand');
      } else {
        g.set(x, 0, z, basaltXZ(x, 0, z), 'stone');
        g.set(x, 1, z, basaltXZ(x, 1, z), 'stone');
        if (ex >= 9 && ez >= 9) {
          g.set(x, 2, z, basaltXZ(x, 2, z), 'ashlar');
          g.set(x, 3, z, basaltXZ(x, 3, z), 'ashlar');
        }
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, basaltXZ, 'stone');

  // Monumental raised basalt hall plinth (y = 4..8, floor topY = 0.45m)
  const wx0 = 26;
  const wx1 = 114;
  const wz0 = 18;
  const wz1 = 82;
  const floorY = 8;
  fillBox(g, wx0 - 4, 4, wz0 - 4, wx1 + 4, floorY, wz1 + 4, dressedAshlar, 'ashlar');
  fillBox(g, wx0 - 4, floorY, wz0 - 4, wx1 + 4, floorY, wz1 + 4, basaltXZ, 'ashlar');
  // Grand bronze-nosed ceremonial approach stairs (+Z)
  for (let step = 0; step < 3; step += 1) {
    const syTop = 4 + step * 2;
    const szMax = wz1 + 14 - step * 3;
    fillBox(g, cx - 22, 2, wz1 + 4, cx + 22, syTop, szMax, basaltXZ, 'ashlar');
    fillBox(g, cx - 22, syTop, szMax - 1, cx + 22, syTop, szMax, bronzeFn, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 2. Monumental 3-Tier Stepped Dwarven Chronicle Vault Hall (y = 9..70)
  // ---------------------------------------------------------------------------
  // Tier 1 battered lower walls (y = 9..36)
  fillBox(g, wx0, floorY + 1, wz0, wx1, 36, wz1, (x, y, z) => (
    x <= wx0 + 4 || x >= wx1 - 4 ? basaltZY(x, y, z) : basaltXY(x, y, z)
  ), 'stone');
  // Tier 2 slightly stepped-in upper walls (y = 37..60)
  fillBox(g, wx0 + 3, 37, wz0 + 3, wx1 - 3, 60, wz1 - 3, (x, y, z) => (
    x <= wx0 + 7 || x >= wx1 - 7 ? basaltZY(x, y, z) : basaltXY(x, y, z)
  ), 'stone');
  // Tier 3 frieze parapet collar (y = 61..68)
  fillBox(g, wx0 + 5, 61, wz0 + 5, wx1 - 5, 68, wz1 - 5, dressedAshlar, 'ashlar');
  // Hollow vault chamber interior cleanly
  g.clearBox(wx0 + 7, floorY + 1, wz0 + 7, wx1 - 7, 65, wz1 - 7);

  // Heavy horizontal engraved bronze belt courses wrapping ALL 4 elevations!
  fillBox(g, wx0 - 1, 35, wz0 - 1, wx1 + 1, 37, wz1 + 1, bronzeFn, 'brass');
  fillBox(g, wx0 + 2, 59, wz0 + 2, wx1 - 2, 61, wz1 - 2, bronzeFn, 'brass');
  fillBox(g, wx0 + 4, 67, wz0 + 4, wx1 - 4, 69, wz1 - 4, bronzeFn, 'brass');
  g.clearBox(wx0 + 7, 35, wz0 + 7, wx1 - 7, 66, wz1 - 7);

  // Stepped trapezoidal Dwarven corner buttresses with forged gunmetal chevron caps
  for (const bx of [wx0 - 2, wx1 - 3]) {
    for (const bz of [wz0 - 2, wz1 - 3]) {
      fillBox(g, bx, 4, bz, bx + 5, 38, bz + 5, dressedAshlar, 'ashlar');
      fillBox(g, bx + 1, 39, bz + 1, bx + 4, 62, bz + 4, dressedAshlar, 'ashlar');
      // Forged anvil-shaped cap shields on corners
      fillBox(g, bx, 60, bz, bx + 5, 63, bz + 5, forgedFn, 'forged_metal');
      fillBox(g, bx - 1, 36, bz - 1, bx + 6, 38, bz + 6, bronzeFn, 'brass');
    }
  }
  // Intermediate facade buttress piers framing recessed clerestory windows (+/-X)
  for (const bz of [38, 60]) {
    for (const bx of [wx0 - 2, wx1 - 2]) {
      fillBox(g, bx, floorY, bz - 3, bx + 4, 60, bz + 3, dressedAshlar, 'ashlar');
      fillBox(g, bx - 1, 58, bz - 4, bx + 5, 61, bz + 4, bronzeFn, 'brass');
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Monumental Bronze-Trimmed Portal (+Z, 1.45m = 29 vox clear!)
  // ---------------------------------------------------------------------------
  const dx0 = 56;
  const dx1 = 84; // 29 vox = 1.45m clear unobstructed doorway >= 1.15m!
  const dy0 = floorY + 1;
  const dy1 = 52; // 44 vox = 2.20m clear height!
  // Projecting massive portal portico frame
  fillBox(g, dx0 - 8, floorY + 1, wz1 - 1, dx1 + 8, dy1 + 8, wz1 + 6, dressedAshlar, 'ashlar');
  fillBox(g, dx0 - 6, floorY + 1, wz1 + 1, dx1 + 6, dy1 + 6, wz1 + 7, bronzeFn, 'brass');
  // Clear true unobstructed doorway straight through portico & main front wall!
  g.clearBox(dx0, dy0, wz1 - 9, dx1, dy1 - 6, wz1 + 9);
  // Stepped trapezoidal Dwarven vault arch crown clearing
  for (let x = dx0; x <= dx1; x += 1) {
    const adx = Math.abs(x - cx);
    const stepCut = adx <= 8 ? 0 : Math.min(6, Math.round((adx - 8) * 0.95));
    g.clearBox(x, dy0, wz1 - 9, x, dy1 - stepCut, wz1 + 9);
  }
  // Monumental riveted forged-iron & bronze lintel crest crowning portal
  fillBox(g, dx0 - 9, dy1 + 4, wz1, dx1 + 9, dy1 + 8, wz1 + 8, bronzeFn, 'brass');
  fillBox(g, dx0 - 6, dy1 + 8, wz1 + 1, dx1 + 6, dy1 + 11, wz1 + 7, forgedFn, 'forged_metal');
  // Glowing rune keystone centered above monumental portal
  fillBox(g, cx - 2, dy1 + 3, wz1 + 8, cx + 2, dy1 + 7, wz1 + 8, amberGlow, 'emissive_rune');
  fillBox(g, cx - 4, dy1 + 4, wz1 + 7, cx + 4, dy1 + 6, wz1 + 7, bronzeFn, 'brass');
  // Riveted iron bosses studding bronze portal jambs
  for (let y = 14; y <= 46; y += 8) {
    for (const px of [dx0 - 4, dx1 + 4]) {
      fillBox(g, px - 1, y, wz1 + 7, px + 1, y + 1, wz1 + 8, ironFn, 'iron');
    }
  }
  // Heavy engraved bronze double vault doors swung open inward against inner jambs!
  fillBox(g, dx0, dy0, wz1 - 21, dx0 + 2, dy1 - 6, wz1 - 5, bronzeFn, 'brass');
  fillBox(g, dx1 - 2, dy0, wz1 - 21, dx1, dy1 - 6, wz1 - 5, bronzeFn, 'brass');
  fillBox(g, dx0 + 2, dy0 + 18, wz1 - 15, dx0 + 3, dy0 + 22, wz1 - 13, forgedFn, 'forged_metal');
  fillBox(g, dx1 - 3, dy0 + 18, wz1 - 15, dx1 - 2, dy0 + 22, wz1 - 13, forgedFn, 'forged_metal');

  // Interior Chronicle Vault Chamber (visible through soaring 1.45m portal!)
  fillBox(g, cx - 18, floorY + 1, 44, cx + 18, 20, 56, dressedAshlar, 'ashlar');
  fillBox(g, cx - 20, 20, 42, cx + 20, 22, 58, bronzeFn, 'brass');
  // Open crimson ledger & parchment chronicle scrolls on central dais table
  fillBox(g, cx - 12, 23, 46, cx - 2, 25, 54, parchmentFn, 'fabric');
  fillBox(g, cx + 2, 23, 45, cx + 13, 25, 55, 0x8f2938, 'silk');
  fillBox(g, cx + 7, 23, 45, cx + 8, 25, 55, bronzeFn, 'brass');
  // Back interior floor-to-ceiling chronicle archive bookcase with colorful ledgers & scrolls!
  fillBox(g, wx0 + 10, floorY + 1, wz0 + 8, wx1 - 10, 44, wz0 + 14, oakFn, 'timber');
  for (const sy of [14, 24, 34]) {
    g.clearBox(wx0 + 13, sy, wz0 + 9, wx1 - 13, sy + 7, wz0 + 14);
    drawBookRow(g, wx0 + 14, wx1 - 14, sy, wz0 + 10, wz0 + 13, bronzeFn, 'x', sy);
  }

  // ---------------------------------------------------------------------------
  // 4. Recessed Amber Lancet Windows, Rear Vault Hatch & Forge-Scroll Sconces
  // ---------------------------------------------------------------------------
  // Front flanking lancet windows
  for (const [lx0, lx1] of [[34, 44], [96, 106]]) {
    g.clearBox(lx0, 22, wz1 - 5, lx1, 48, wz1 + 2);
    fillBox(g, lx0 - 1, 20, wz1 - 2, lx1 + 1, 21, wz1 + 2, bronzeFn, 'brass');
    fillBox(g, lx0 - 1, 49, wz1 - 2, lx1 + 1, 50, wz1 + 2, bronzeFn, 'brass');
    fillBox(g, lx0, 22, wz1 - 4, lx1, 48, wz1 - 4, amberGlow, 'emissive_rune');
    fillBox(g, lx0, 22, wz1 - 2, lx1, 48, wz1 - 2, amberGlass, 'glass');
    // Heavy forged vertical & horizontal rune-grid mullions
    const mx = Math.floor((lx0 + lx1) * 0.5);
    fillBox(g, mx, 22, wz1 - 1, mx + 1, 48, wz1, ironFn, 'iron');
    for (const barY of [30, 40]) {
      fillBox(g, lx0, barY, wz1 - 1, lx1, barY + 1, wz1, ironFn, 'iron');
    }
  }
  // Side lancet windows (+/-X)
  for (const [wx, dir] of [[wx0, -1], [wx1, 1]]) {
    for (const [lz0, lz1] of [[25, 33], [45, 53], [65, 73]]) {
      const xA = Math.min(wx, wx - dir * 5);
      const xB = Math.max(wx, wx - dir * 5);
      g.clearBox(xA, 22, lz0, xB, 48, lz1);
      fillBox(g, wx - dir * 2, 20, lz0 - 1, wx + dir * 2, 21, lz1 + 1, bronzeFn, 'brass');
      fillBox(g, wx - dir * 2, 49, lz0 - 1, wx + dir * 2, 50, lz1 + 1, bronzeFn, 'brass');
      fillBox(g, wx - dir * 4, 22, lz0, wx - dir * 4, 48, lz1, amberGlow, 'emissive_rune');
      fillBox(g, wx - dir * 2, 22, lz0, wx - dir * 2, 48, lz1, amberGlass, 'glass');
      const mz = Math.floor((lz0 + lz1) * 0.5);
      fillBox(g, wx, 22, mz, wx, 48, mz + 1, ironFn, 'iron');
      for (const barY of [30, 40]) {
        fillBox(g, wx - dir * 1, barY, lz0, wx, barY + 1, lz1, ironFn, 'iron');
      }
    }
  }
  // Rear Vault Elevation (-Z): Stepped bronze archive service hatch, exhaust louvers & dry scroll tubs!
  fillBox(g, cx - 14, floorY + 1, wz0 - 2, cx + 14, 42, wz0 + 1, bronzeFn, 'brass');
  fillBox(g, cx - 10, floorY + 1, wz0 - 1, cx + 10, 38, wz0, forgedFn, 'forged_metal');
  for (let y = 16; y <= 34; y += 6) {
    fillBox(g, cx - 10, y, wz0 - 2, cx + 10, y + 1, wz0 - 1, ironFn, 'iron');
  }
  fillBox(g, cx - 1, 22, wz0 - 2, cx + 1, 26, wz0 - 1, amberGlow, 'emissive_rune');
  // Forged rear ventilation louver grilles
  for (const gx of [36, 98]) {
    fillBox(g, gx, 38, wz0 - 1, gx + 10, 52, wz0 + 1, ironFn, 'iron');
    for (let y = 40; y <= 50; y += 3) {
      fillBox(g, gx + 1, y, wz0 - 2, gx + 9, y, wz0 - 1, bronzeFn, 'brass');
    }
  }
  // Dry bronze scroll tubs flanking rear hatch (ZERO static fluid!)
  drawDryBasin(g, 42, 4, 12, 6, 4.2, basaltXY, 'stone', bronzeFn, 'brass');
  drawDryBasin(g, 98, 4, 12, 6, 4.2, basaltXY, 'stone', bronzeFn, 'brass');

  // Glowing Amber Forge-Scroll Sconces flanking portal, sides & rear!
  drawAmberSconce(g, dx0 - 7, 36, wz1 + 6, 0, 1, ironFn, bronzeFn, amberGlow);
  drawAmberSconce(g, dx1 + 7, 36, wz1 + 6, 0, 1, ironFn, bronzeFn, amberGlow);
  drawAmberSconce(g, wx0 - 2, 34, 38, -1, 0, ironFn, bronzeFn, amberGlow);
  drawAmberSconce(g, wx0 - 2, 34, 60, -1, 0, ironFn, bronzeFn, amberGlow);
  drawAmberSconce(g, wx1 + 2, 34, 38, 1, 0, ironFn, bronzeFn, amberGlow);
  drawAmberSconce(g, wx1 + 2, 34, 60, 1, 0, ironFn, bronzeFn, amberGlow);
  drawAmberSconce(g, cx - 18, 32, wz0 - 1, 0, -1, ironFn, bronzeFn, amberGlow);
  drawAmberSconce(g, cx + 18, 32, wz0 - 1, 0, -1, ironFn, bronzeFn, amberGlow);

  // ---------------------------------------------------------------------------
  // 5. Flanking Rune-Inscribed Chronicle Stone Steles (+Z Forecourt!)
  // ---------------------------------------------------------------------------
  drawChronicleStele(g, 20, 96, 2, basaltXY, basaltZY, dressedAshlar, bronzeFn, forgedFn, amberGlow);
  drawChronicleStele(g, 120, 96, 2, basaltXY, basaltZY, dressedAshlar, bronzeFn, forgedFn, amberGlow);

  // ---------------------------------------------------------------------------
  // 6. Stepped Bronze-Ribbed Chronicle Vault Roof & Lantern Ridge (y = 66..115!)
  // ---------------------------------------------------------------------------
  const hallCZ = 50; // exact center of wz0=18..wz1=82
  const roofX0 = wx0 + 3;
  const roofX1 = wx1 - 3;
  const roofHalfZ = 29; // z = 21..79, seated solidly across Tier 3 parapet wz0+5..wz1-5 (23..77)!
  const ySpring = 67;
  const yCrown = 104;

  // Solid basalt & bronze vault spring collar grounding roof continuously
  fillBox(g, wx0 + 3, 66, hallCZ - 29, wx1 - 3, 69, hallCZ + 29, dressedAshlar, 'ashlar');
  fillBox(g, wx0 + 2, 65, hallCZ - 30, wx1 - 2, 66, hallCZ + 30, bronzeFn, 'brass');
  g.clearBox(wx0 + 8, 65, hallCZ - 23, wx1 - 8, 66, hallCZ + 23);
  // Carved Dwarven dentil corbel brackets & front/rear crenellated bronze parapet merlons!
  for (let x = wx0 + 8; x <= wx1 - 8; x += 6) {
    fillBox(g, x, 62, wz1 - 4, x + 2, 65, wz1 - 1, dressedAshlar, 'ashlar');
    fillBox(g, x, 62, wz0 + 1, x + 2, 65, wz0 + 4, dressedAshlar, 'ashlar');
    fillBox(g, x, 69, wz1 - 4, x + 3, 72, wz1 - 2, bronzeFn, 'brass');
    fillBox(g, x + 1, 70, wz1 - 2, x + 2, 71, wz1 - 1, forgedFn, 'forged_metal');
    fillBox(g, x, 69, wz0 + 2, x + 3, 72, wz0 + 4, bronzeFn, 'brass');
  }
  for (let z = wz0 + 8; z <= wz1 - 8; z += 6) {
    fillBox(g, wx0 + 1, 62, z, wx0 + 4, 65, z + 2, dressedAshlar, 'ashlar');
    fillBox(g, wx1 - 4, 62, z, wx1 - 1, 65, z + 2, dressedAshlar, 'ashlar');
  }
  // Low bronze-capped terrace curb blocks flanking front & rear plazas for grounded AO shadow!
  for (let x = 22; x <= 118; x += 6) {
    if (Math.abs(x - cx) < 18) continue;
    fillBox(g, x, 2, 102, x + 3, 4, 104, basaltXZ, 'ashlar');
    fillBox(g, x, 2, 10, x + 3, 4, 12, basaltXZ, 'ashlar');
  }
  for (let z = 20; z <= 92; z += 6) {
    fillBox(g, 14, 2, z, 16, 4, z + 3, basaltXZ, 'ashlar');
    fillBox(g, 124, 2, z, 126, 4, z + 3, basaltXZ, 'ashlar');
  }
  // Stepped Dwarven basalt chevron buttress ridges projecting +1 along barrel-vault end walls & roof ribs
  for (let x = roofX0 + 4; x <= roofX1 - 4; x += 8) {
    if (Math.abs((x - cx) % 16) <= 1) continue;
    fillBox(g, x, 66, wz1 - 4, x + 1, 68, wz1 - 2, forgedFn, 'forged_metal');
    fillBox(g, x, 66, wz0 + 2, x + 1, 68, wz0 + 4, forgedFn, 'forged_metal');
  }

  // Fill trapezoidal basalt gable end walls (-X / +X) centered on hallCZ = 50!
  for (let y = ySpring; y <= yCrown - 2; y += 1) {
    const t = (y - ySpring) / (yCrown - ySpring);
    const hw = Math.round(Math.sqrt(Math.max(0, 1 - t * t * 0.90)) * (roofHalfZ - 1));
    fillBox(g, wx0 + 4, y, hallCZ - hw, wx0 + 8, y, hallCZ + hw, basaltZY, 'stone');
    fillBox(g, wx1 - 8, y, hallCZ - hw, wx1 - 4, y, hallCZ + hw, basaltZY, 'stone');
  }
  // Sculpted Dwarven bronze chronicle gear-rose medallions centered on BOTH +/-X vault gable walls!
  // 2-vox recessed dark stone backing guarantees crisp symmetric spokes on BOTH -X and +X at LOD1!
  for (const [gx, dir] of [[wx0 + 4, -1], [wx1 - 4, 1]]) {
    const mCY = 82;
    for (let dy = -12; dy <= 12; dy += 1) {
      for (let dz = -12; dz <= 12; dz += 1) {
        const d = Math.hypot(dy, dz);
        const ang = Math.atan2(dy, dz);
        const isTooth = d >= 9.6 && d <= 12.2 && Math.cos(ang * 8) > 0.35;
        const isRim = d >= 7.6 && d <= 9.6;
        const isSpoke = d < 7.6 && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1);
        const isHub = d <= 2.6;
        if (isTooth || isRim || isSpoke) {
          g.set(gx + dir, mCY + dy, hallCZ + dz, bronzeFn(gx, mCY + dy, hallCZ + dz), 'brass');
          g.set(gx + dir * 2, mCY + dy, hallCZ + dz, bronzeFn(gx, mCY + dy, hallCZ + dz), 'brass');
        } else if (isHub) {
          g.set(gx + dir, mCY + dy, hallCZ + dz, amberGlow(gx, mCY + dy, hallCZ + dz), 'emissive_rune');
        } else if (d < 7.6) {
          g.set(gx, mCY + dy, hallCZ + dz, basaltZY(gx, mCY + dy, hallCZ + dz), 'stone');
        }
      }
    }
    // Recessed vertical pilaster ribs framing the gable gear medallion
    for (const off of [-17, 17]) {
      fillBox(g, gx + dir, 68, hallCZ + off - 1, gx, 91, hallCZ + off + 1, bronzeFn, 'brass');
    }
  }
  // Curved stepped terracotta-tile vault shell with monumental engraved bronze arch ribs!
  for (let x = roofX0; x <= roofX1; x += 1) {
    const isRib = Math.abs((x - cx) % 16) <= 1 || x <= roofX0 + 2 || x >= roofX1 - 2;
    for (let dz = -roofHalfZ; dz <= roofHalfZ; dz += 1) {
      const t = Math.abs(dz) / roofHalfZ;
      // Watertight circular-barrel vault curve with subtle stepped horizontal bands
      const curve = Math.sqrt(Math.max(0, 1 - t * t));
      const ry = Math.round(ySpring + curve * (yCrown - ySpring));
      const rz = hallCZ + dz;
      for (let th = 0; th < 3; th += 1) {
        const yy = ry - th;
        if (isRib) {
          g.set(x, yy + (th === 0 ? 1 : 0), rz, bronzeFn(x, yy, rz), 'brass');
        } else {
          g.set(x, yy, rz, th === 2 ? forgedFn(x, yy, rz) : terracottaTile(x, yy, rz), th === 2 ? 'forged_metal' : 'tile');
        }
      }
      if (isRib) {
        g.set(x, ry, rz, bronzeFn(x, ry, rz), 'brass');
      }
    }
  }
  // Central raised dwarven clerestory lantern ridge glowing with amber rune vents!
  fillBox(g, cx - 28, yCrown - 2, hallCZ - 7, cx + 28, yCrown + 5, hallCZ + 7, bronzeFn, 'brass');
  fillBox(g, cx - 24, yCrown, hallCZ - 6, cx + 24, yCrown + 4, hallCZ + 6, amberGlow, 'emissive_rune');
  // Thick bronze mullion piers along clerestory lantern
  for (let x = cx - 24; x <= cx + 24; x += 8) {
    fillBox(g, x - 1, yCrown - 1, hallCZ - 7, x + 1, yCrown + 6, hallCZ + 7, forgedFn, 'forged_metal');
  }
  // Stepped ridge cap crowning exact clerestory
  fillBox(g, cx - 30, yCrown + 5, hallCZ - 9, cx + 30, yCrown + 7, hallCZ + 9, bronzeFn, 'brass');
  fillBox(g, cx - 27, yCrown + 7, hallCZ - 6, cx + 27, yCrown + 9, hallCZ + 6, terracottaTile, 'tile');
  fillBox(g, cx - 24, yCrown + 9, hallCZ - 3, cx + 24, yCrown + 10, hallCZ + 3, forgedFn, 'forged_metal');

  // Twin Monumental Bronze Anvil-and-Scroll Crest Finials reaching exact y = 115 (5.80m!)
  for (const fx of [cx - 24, cx + 24]) {
    fillBox(g, fx - 2, yCrown + 7, hallCZ - 2, fx + 2, 112, hallCZ + 2, bronzeFn, 'brass');
    fillBox(g, fx - 4, 113, hallCZ - 3, fx + 4, 115, hallCZ + 3, bronzeFn, 'brass');
    fillBox(g, fx - 1, 114, hallCZ - 1, fx + 1, 115, hallCZ + 1, forgedFn, 'forged_metal');
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_canyon_apron`,
      minX: -3.2,
      maxX: 3.2,
      minZ: -2.6,
      maxZ: 2.6,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_portal_steps`,
      minX: -1.1,
      maxX: 1.1,
      minZ: 1.25,
      maxZ: 1.9,
      topY: 0.45,
      bottomY: 0.2,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_vault_hall_floor`,
      minX: -1.85,
      maxX: 1.85,
      minZ: -1.6,
      maxZ: 1.15,
      topY: 0.45,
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
  return finishMonasteryHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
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
  name: '铜砧符文典籍厅',
  nameEn: 'Copperanvil Runic Hall of Records',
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
