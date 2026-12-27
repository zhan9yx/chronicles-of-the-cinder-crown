/**
 * @file src/content/packs/flora/rare_biome_landmarks_and_fungi/rareFloraA.js
 * Pure-data voxel sculptors for the first three monumental fantasy biome flora landmarks
 * (`vs = 0.05m`, 20 voxels = 1.0m):
 *   1. `flr_giant_whispering_elder_hearttree` (~5.20 x 6.40 x 5.20m)
 *   2. `flr_mire_lantern_mangrove_cluster` (~4.40 x 4.80 x 4.20m)
 *   3. `flr_desert_sunbloom_baobab_succulent` (~4.20 x 5.00 x 4.20m)
 *
 * Zero Three.js imports, zero static fluids, zero fallback material defaults,
 * grounded cleanly at y = 0 with rawPruned === 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  bridgeLine,
  clamp,
  drawHangingCurtain,
  drawTube,
  finalizeRareFloraGrid,
  findSurfaceY,
  hash2,
  hash3,
  lerp,
  pick,
  safeSet,
  stampBlossomCluster,
  stampBracketFungus,
  stampEllipsoid,
  stampFoliageCloud,
} from './rareFloraHelpers.js';

// ============================================================================
// 1. flr_giant_whispering_elder_hearttree (~5.20 x 6.40 x 5.20m, VS = 0.05)
// ============================================================================

export const ELDER_HEARTTREE_ID = 'flr_giant_whispering_elder_hearttree';
const ELDER_VS = 0.05;
const ELDER_DX = 116;
const ELDER_DY = 136;
const ELDER_DZ = 116;
const ELDER_CX = 58;
const ELDER_CZ = 58;
const ELDER_MATS = ['stone', 'soil', 'timber', 'endgrain', 'foliage', 'emissive_rune'];

const ELDER_STONE = [0x4c514d, 0x5d645e, 0x707871, 0x848c84, 0x98a095];
const ELDER_SOIL = [0x2e251c, 0x3b2f22, 0x483a2a, 0x564633];
const ELDER_BARK = [0x504b43, 0x625c53, 0x756f64, 0x8a8376, 0xa0988a, 0xb5ad9d, 0xc8c1b1];
const ELDER_BARK_MOSS = [0x3d5536, 0x4f6d41, 0x63844e];
const ELDER_ENDGRAIN = [0x8b6b3e, 0xa6824d, 0xc19b5c, 0xd8b46d];
const ELDER_SAP_GLOW = [0x3eb468, 0x6ad464, 0xa4e65e, 0xe2ec6c, 0xfff2a4];
const ELDER_CANOPY = [
  0x1d3b22, // 0 deep forest shade
  0x274c28, // 1 cool inner canopy
  0x34612d, // 2 rich emerald shade
  0x437832, // 3 lush elder jade
  0x558e37, // 4 vibrant spring green
  0x6aa33b, // 5 sunlit leaf midtone
  0x82b741, // 6 golden-green lit shelf
  0x9cc847, // 7 bright chartreuse crest
  0xb7d651, // 8 radiant yellow-green
  0xd0df61, // 9 sunlit golden tip
  0xe4e070, // 10 warm dew-gold highlight
];
const ELDER_MOSS_CURTAIN = [0x2e522d, 0x3f6b35, 0x55843d, 0x6e9c46, 0x89b350, 0xa5c45d];
const ELDER_MOUND_MOSS = [0x224124, 0x2f582b, 0x3f7033, 0x52883b, 0x679e44];

function elderBarkSample(vx, vy, vz, cx, cz, innerArchBias = 0) {
  const ang = Math.atan2(vz - cz, vx - cx);
  const flute = Math.sin(ang * 7 + vy * 0.14 + Math.sin(vy * 0.06) * 1.4);
  const band = hash2(Math.floor((vx + vz) * 0.5), Math.floor(vy / 3), 101);
  if (innerArchBias > 0.55) {
    if (innerArchBias > 0.88 && flute < -0.15) {
      return { color: pick(ELDER_SAP_GLOW, clamp(0.32 + band * 0.58, 0, 0.99)), mat: 'emissive_rune' };
    }
    return { color: pick(ELDER_ENDGRAIN, clamp(0.32 + flute * 0.28 + band * 0.3, 0, 0.99)), mat: 'endgrain' };
  }
  if (vy < 26 && flute < -0.3 && band > 0.55) {
    return { color: pick(ELDER_BARK_MOSS, clamp(0.3 + band * 0.55, 0, 0.99)), mat: 'foliage' };
  }
  // Delicate recessed emerald-gold sap hairline fissures inside upper trunk grooves
  if (vy > 48 && vy < 78 && flute < -0.92 && Math.sin(vy * 0.18 + ang * 2) > 0.45) {
    return { color: pick(ELDER_SAP_GLOW, clamp(0.28 + band * 0.48, 0, 0.99)), mat: 'emissive_rune' };
  }
  const shade = clamp(0.5 + flute * 0.24 + (band - 0.5) * 0.22 + (vx - cx) * 0.008, 0, 0.99);
  return { color: pick(ELDER_BARK, shade), mat: 'timber' };
}

function buildElderMound(g) {
  for (let z = 10; z < ELDER_DZ - 10; z += 1) {
    for (let x = 10; x < ELDER_DX - 10; x += 1) {
      const nx = (x - ELDER_CX) / 40.5;
      const nz = (z - ELDER_CZ) / 38.5;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 4 + 0.4) * 0.11 + Math.cos(ang * 7 - 0.9) * 0.06;
      const d2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (d2 > 0.97) continue;
      const edge = clamp(1 - d2 / 0.97, 0, 1);
      // Slight gentle depression inside the hollow archway path (Z-aligned opening)
      const archPath = Math.exp(-Math.pow((x - ELDER_CX) / 13, 2)) * Math.exp(-Math.pow((z - ELDER_CZ) / 20, 2));
      const dome = Math.pow(edge, 0.65) * 9.5 - archPath * 2.2;
      const ripple = Math.sin(x * 0.14 + z * 0.11) * 1.1 + Math.cos(z * 0.16 - x * 0.12) * 0.8;
      const h = Math.max(2, Math.round(dome + ripple * edge));
      const q = hash2(Math.floor(x / 3), Math.floor(z / 3), 211);
      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const pathWear = archPath > 0.42 && Math.abs(x - ELDER_CX) < 11;
          const isSteppingStone = pathWear && hash2(Math.floor((x + 1) / 4), Math.floor((z + 2) / 4), 229) > 0.52;
          if (isSteppingStone) {
            g.set(x, y, z, pick(ELDER_STONE, 0.58 + q * 0.3), 'stone');
          } else if (pathWear) {
            g.set(x, y, z, pick(q > 0.35 ? ELDER_MOUND_MOSS : ELDER_SOIL, 0.25 + q * 0.45), q > 0.35 ? 'foliage' : 'soil');
          } else if (edge > 0.08 && q > 0.18) {
            g.set(x, y, z, pick(ELDER_MOUND_MOSS, clamp(0.25 + edge * 0.42 + q * 0.25, 0, 0.99)), 'foliage');
          } else if (q < 0.18) {
            g.set(x, y, z, pick(ELDER_STONE, 0.3 + q * 2.5), 'stone');
          } else {
            g.set(x, y, z, pick(ELDER_SOIL, 0.25 + q * 0.55), 'soil');
          }
        } else {
          const isRock = y < h - 2 || q < 0.35;
          g.set(
            x,
            y,
            z,
            pick(isRock ? ELDER_STONE : ELDER_SOIL, clamp(0.22 + (y / 11) * 0.55 + q * 0.2, 0, 0.99)),
            isRock ? 'stone' : 'soil'
          );
        }
      }
    }
  }

  // Sculpted mossy granite boulder ribs framing the tree flanks (no isolated cutout specks)
  const boulders = [
    [ELDER_CX - 28, 5, ELDER_CZ - 16, 11, 7, 9, 11],
    [ELDER_CX + 26, 6, ELDER_CZ + 18, 12, 8, 10, 29],
    [ELDER_CX + 30, 4, ELDER_CZ - 14, 9, 6, 8, 43],
    [ELDER_CX - 24, 5, ELDER_CZ + 22, 10, 6, 9, 57],
  ];
  for (const [bx, by, bz, rx, ry, rz, seed] of boulders) {
    stampEllipsoid(g, bx, by, bz, rx, ry, rz, (vx, vy, vz, nx, ny, nz, d2) => {
      const n = hash3(Math.floor(vx / 3), Math.floor(vy / 2), Math.floor(vz / 3), seed);
      if (ny > 0.42 && n > 0.3) {
        return { color: pick(ELDER_MOUND_MOSS, clamp(0.32 + ny * 0.38 + n * 0.22, 0, 0.99)), mat: 'foliage' };
      }
      return { color: pick(ELDER_STONE, clamp(0.25 + ny * 0.3 + n * 0.36, 0, 0.99)), mat: 'stone' };
    });
  }
}

function addElderFernTuft(g, fx, fz, scale, seed) {
  const baseY = findSurfaceY(g, fx, fz, 18, 3);
  const fronds = 5;
  for (let i = 0; i < fronds; i += 1) {
    const a = (i / fronds) * Math.PI * 2 + seed * 0.61;
    const len = 6.5 * scale + (i % 2) * 2.2;
    const pts = [
      [fx, baseY, fz],
      [fx + Math.cos(a) * len * 0.48, baseY + len * 0.55, fz + Math.sin(a) * len * 0.48],
      [fx + Math.cos(a) * len, baseY + len * 0.32, fz + Math.sin(a) * len],
    ];
    drawTube(g, pts, 1.0, 0.72, (vx, vy, vz, dx, dy, dz, r, t) => ({
      color: pick(ELDER_MOUND_MOSS, clamp(0.28 + t * 0.6, 0, 0.99)),
      mat: 'foliage',
    }), { steps: 10, minThick2: false });
  }
}

export function buildGiantWhisperingElderHearttree(opts = {}) {
  const g = new VoxelCraftGrid(ELDER_DX, ELDER_DY, ELDER_DZ, {
    voxelSizeMeters: ELDER_VS,
    materialKeys: ELDER_MATS,
  });

  buildElderMound(g);

  // Twin colossal hollow-arch trunks gently bowed in Z as well for dynamic SIDE silhouette
  const leftLegPts = [
    [ELDER_CX - 21, 2, ELDER_CZ + 5],
    [ELDER_CX - 20, 18, ELDER_CZ + 6],
    [ELDER_CX - 15, 36, ELDER_CZ + 3],
    [ELDER_CX - 7, 52, ELDER_CZ + 1],
    [ELDER_CX - 2, 68, ELDER_CZ + 1],
    [ELDER_CX + 1, 85, ELDER_CZ],
  ];
  const rightLegPts = [
    [ELDER_CX + 21, 2, ELDER_CZ - 5],
    [ELDER_CX + 20, 18, ELDER_CZ - 6],
    [ELDER_CX + 15, 36, ELDER_CZ - 3],
    [ELDER_CX + 7, 52, ELDER_CZ - 1],
    [ELDER_CX + 2, 68, ELDER_CZ - 1],
    [ELDER_CX - 1, 85, ELDER_CZ],
  ];

  drawTube(g, leftLegPts, 8.8, 5.4, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) => {
    const facingInner = vx - cx > 1.8 && vy < 54 && Math.abs(vz - cz) < 4.5;
    const innerBias = facingInner ? clamp((vx - cx - 1.8) / Math.max(2, r), 0, 1) * 0.92 : 0;
    return elderBarkSample(vx, vy, vz, cx, cz, innerBias);
  }, { steps: 48, fluteAmp: 1.4, fluteFreq: 6, fluteTwist: 0.13, taperPow: 0.85 });

  drawTube(g, rightLegPts, 8.8, 5.4, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) => {
    const facingInner = cx - vx > 1.8 && vy < 54 && Math.abs(vz - cz) < 4.5;
    const innerBias = facingInner ? clamp((cx - vx - 1.8) / Math.max(2, r), 0, 1) * 0.92 : 0;
    return elderBarkSample(vx, vy, vz, cx, cz, innerBias);
  }, { steps: 48, fluteAmp: 1.4, fluteFreq: 6, fluteTwist: -0.13, taperPow: 0.85 });

  // Solid rear-shoulder crown bridge merging the twin trunks high over the hollow arch
  const archKeystonePts = [
    [ELDER_CX - 14, 44, ELDER_CZ - 1],
    [ELDER_CX - 5, 51, ELDER_CZ],
    [ELDER_CX + 5, 51, ELDER_CZ],
    [ELDER_CX + 14, 44, ELDER_CZ + 1],
  ];
  drawTube(g, archKeystonePts, 5.6, 5.6, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) => {
    const underside = dy < -1.8 && Math.abs(vx - ELDER_CX) < 9.5;
    return elderBarkSample(vx, vy, vz, cx, cz, underside ? 0.94 : 0.25);
  }, { steps: 26, fluteAmp: 0.9, fluteFreq: 5 });

  // Carve crisp gothic see-through archway opening cleanly (never leaves dark plugs!)
  for (let y = 7; y <= 46; y += 1) {
    const f = (y - 7) / 39;
    const halfW = f < 0.55 ? 11.2 : 11.2 * Math.cos(((f - 0.55) / 0.45) * (Math.PI * 0.47));
    if (halfW < 1.2) continue;
    for (let z = ELDER_CZ - 14; z <= ELDER_CZ + 14; z += 1) {
      for (let x = Math.round(ELDER_CX - halfW); x <= Math.round(ELDER_CX + halfW); x += 1) {
        const dx = (x - ELDER_CX) / halfW;
        if (dx * dx < 0.98) {
          g.clear(x, y, z);
        }
      }
    }
  }

  // Rim the carved inner hollow arch walls with warm golden endgrain & glowing emerald-gold sap heartwood!
  for (let y = 7; y <= 45; y += 1) {
    const f = (y - 7) / 38;
    const halfW = f < 0.55 ? 11.2 : 11.2 * Math.cos(((f - 0.55) / 0.45) * (Math.PI * 0.47));
    if (halfW < 1.5) continue;
    for (let side of [-1, 1]) {
      const ix = Math.round(ELDER_CX + side * (halfW + 0.6));
      for (let dz = -4; dz <= 4; dz += 1) {
        const iz = ELDER_CZ + dz;
        if (!g.isSolid(ix, y, iz) && !g.isSolid(ix + side, y, iz)) continue;
        const nearCore = Math.abs(dz) <= 2 && f > 0.16 && f < 0.94;
        const sapWave = Math.sin(y * 0.24 + dz * 0.8 + side * 0.5);
        if (nearCore && sapWave > -0.22) {
          const glowCol = pick(ELDER_SAP_GLOW, clamp(0.35 + (1 - Math.abs(dz) / 3) * 0.5 + sapWave * 0.15, 0, 0.99));
          safeSet(g, ix + side, y, iz, glowCol, 'emissive_rune');
          if (Math.abs(dz) <= 1 && sapWave > 0.15) {
            safeSet(g, ix, y, iz, pick(ELDER_SAP_GLOW, 0.82), 'emissive_rune');
          }
        } else {
          safeSet(g, ix + side, y, iz, pick(ELDER_ENDGRAIN, clamp(0.35 + f * 0.4, 0, 0.99)), 'endgrain');
        }
      }
    }
  }
  // Glowing heartwood crest emblem beneath the keystone apex (anchored firmly into keystone!)
  stampEllipsoid(g, ELDER_CX, 46, ELDER_CZ, 4.2, 3.2, 3.6, (vx, vy, vz, nx, ny, nz, d2) => {
    if (d2 > 0.95) return null;
    if (ny > 0.2) return { color: pick(ELDER_ENDGRAIN, 0.65), mat: 'endgrain' };
    return { color: pick(ELDER_SAP_GLOW, clamp(0.45 + (1 - d2) * 0.52, 0, 0.99)), mat: 'emissive_rune' };
  });

  // 6 sweeping flared buttress roots gripping firmly over boulders to y = 0..2
  const rootDefs = [
    [ELDER_CX - 22, 16, ELDER_CZ + 3, ELDER_CX - 34, 7, ELDER_CZ + 15, ELDER_CX - 43, 0, ELDER_CZ + 21, 5.4, 2.2],
    [ELDER_CX - 23, 18, ELDER_CZ - 1, ELDER_CX - 35, 9, ELDER_CZ - 13, ELDER_CX - 42, 0, ELDER_CZ - 21, 5.2, 2.1],
    [ELDER_CX - 20, 14, ELDER_CZ + 6, ELDER_CX - 26, 6, ELDER_CZ + 26, ELDER_CX - 30, 0, ELDER_CZ + 35, 4.6, 2.0],
    [ELDER_CX + 22, 17, ELDER_CZ - 3, ELDER_CX + 35, 8, ELDER_CZ - 14, ELDER_CX + 43, 0, ELDER_CZ - 21, 5.4, 2.2],
    [ELDER_CX + 23, 16, ELDER_CZ + 1, ELDER_CX + 36, 9, ELDER_CZ + 15, ELDER_CX + 42, 0, ELDER_CZ + 22, 5.2, 2.1],
    [ELDER_CX + 19, 13, ELDER_CZ - 6, ELDER_CX + 25, 6, ELDER_CZ - 25, ELDER_CX + 29, 0, ELDER_CZ - 34, 4.5, 2.0],
  ];
  for (const [x0, y0, z0, x1, y1, z1, x2, y2, z2, r0, r1] of rootDefs) {
    drawTube(g, [[x0, y0, z0], [x1, y1, z1], [x2, y2, z2]], r0, r1, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) => {
      if (dy > r * 0.45 && vy < 18 && hash2(Math.floor(vx / 2), Math.floor(vz / 2), 307) > 0.35) {
        return { color: pick(ELDER_BARK_MOSS, clamp(0.35 + (1 - t) * 0.45, 0, 0.99)), mat: 'foliage' };
      }
      return elderBarkSample(vx, vy, vz, cx, cz, 0);
    }, { steps: 26, fluteAmp: 0.7, fluteFreq: 4 });
  }

  // Ground woodland fern tufts nestled between buttress roots
  addElderFernTuft(g, ELDER_CX - 34, ELDER_CZ + 4, 1.0, 3);
  addElderFernTuft(g, ELDER_CX + 33, ELDER_CZ + 3, 1.1, 7);
  addElderFernTuft(g, ELDER_CX - 18, ELDER_CZ - 25, 0.9, 11);
  addElderFernTuft(g, ELDER_CX + 17, ELDER_CZ + 26, 0.95, 17);

  // 7 sweeping gnarled elder boughs -> tiered golden-green BotW canopy clouds (~5.20 x 6.40 x 5.20m)
  const boughs = [
    { pts: [[ELDER_CX - 3, 66, ELDER_CZ + 1], [ELDER_CX - 16, 72, ELDER_CZ + 10], [ELDER_CX - 28, 75, ELDER_CZ + 18]], r0: 4.1, r1: 1.9, pad: [18.5, 8.2, 17], seed: 101 },
    { pts: [[ELDER_CX + 3, 68, ELDER_CZ - 1], [ELDER_CX + 16, 75, ELDER_CZ - 11], [ELDER_CX + 29, 79, ELDER_CZ - 18]], r0: 4.0, r1: 1.9, pad: [18.5, 8.2, 17], seed: 113 },
    { pts: [[ELDER_CX - 1, 74, ELDER_CZ - 2], [ELDER_CX - 10, 83, ELDER_CZ - 19], [ELDER_CX - 17, 91, ELDER_CZ - 29]], r0: 3.7, r1: 1.8, pad: [19, 8.6, 17.5], seed: 127 },
    { pts: [[ELDER_CX + 2, 76, ELDER_CZ + 2], [ELDER_CX + 12, 86, ELDER_CZ + 19], [ELDER_CX + 20, 95, ELDER_CZ + 28]], r0: 3.7, r1: 1.8, pad: [19, 8.6, 17.5], seed: 139 },
    { pts: [[ELDER_CX - 1, 82, ELDER_CZ + 1], [ELDER_CX - 14, 94, ELDER_CZ + 5], [ELDER_CX - 25, 102, ELDER_CZ + 2]], r0: 3.4, r1: 1.6, pad: [19.5, 9.0, 18], seed: 151 },
    { pts: [[ELDER_CX + 1, 84, ELDER_CZ - 1], [ELDER_CX + 15, 96, ELDER_CZ - 3], [ELDER_CX + 26, 104, ELDER_CZ + 4]], r0: 3.4, r1: 1.6, pad: [19, 8.8, 17.5], seed: 163 },
    { pts: [[ELDER_CX, 84, ELDER_CZ], [ELDER_CX - 2, 101, ELDER_CZ + 2], [ELDER_CX + 1, 113, ELDER_CZ - 1]], r0: 3.6, r1: 1.8, pad: [23.5, 11.4, 22.5], seed: 179 },
  ];

  for (const b of boughs) {
    drawTube(g, b.pts, b.r0, b.r1, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) =>
      elderBarkSample(vx, vy, vz, cx, cz, 0), { steps: 24, fluteAmp: 0.55, fluteFreq: 4, minThick2: true });
    const tip = b.pts[b.pts.length - 1];
    const [prx, pry, prz] = b.pad;
    // Main sculpted multi-lobed golden-green cloud pad (blockQ = 3 for painterly greedy efficiency!)
    stampFoliageCloud(g, tip[0], tip[1] + 2, tip[2], prx, pry, prz, ELDER_CANOPY, {
      seed: b.seed,
      lobes: 6,
      flatBottom: 0.58,
      skirtR: 0.12,
      blockQ: 3,
      crownBias: tip[1] > 100 ? 0.1 : -0.02,
      edgeFrill: 0.2,
    });
    // Secondary offset lobe for lush asymmetrical BotW silhouette (never spherical!)
    const ang = b.seed * 1.1;
    stampFoliageCloud(
      g,
      tip[0] + Math.cos(ang) * prx * 0.44,
      tip[1] + pry * 0.3,
      tip[2] + Math.sin(ang) * prz * 0.42,
      prx * 0.58,
      pry * 0.7,
      prz * 0.58,
      ELDER_CANOPY,
      { seed: b.seed + 19, lobes: 5, flatBottom: 0.62, skirtR: 0.08, blockQ: 3, crownBias: 0.08 }
    );
    // Occasional sunlit dew-gold emissive blossom beads firmly seated atop canopy shoulder
    if (b.seed % 2 === 1) {
      for (let k = 0; k < 2; k += 1) {
        const ba = ang + k * 2.4;
        const bx = Math.round(tip[0] + Math.cos(ba) * prx * 0.32);
        const bz = Math.round(tip[2] + Math.sin(ba) * prz * 0.32);
        const by = findSurfaceY(g, bx, bz, ELDER_DY - 1, -1);
        if (by > Math.round(tip[1])) {
          safeSet(g, bx, by + 1, bz, pick(ELDER_SAP_GLOW, 0.85), 'emissive_rune');
          safeSet(g, bx + 1, by + 1, bz, pick(ELDER_SAP_GLOW, 0.72), 'emissive_rune');
          safeSet(g, bx, by + 1, bz + 1, pick(ELDER_SAP_GLOW, 0.78), 'emissive_rune');
          safeSet(g, bx, by, bz, ELDER_CANOPY[9], 'foliage');
          safeSet(g, bx + 1, by, bz, ELDER_CANOPY[9], 'foliage');
          safeSet(g, bx, by, bz + 1, ELDER_CANOPY[9], 'foliage');
        }
      }
    }

    // Continuous 2-vox thick hanging golden-green moss curtains anchored firmly into bough underside!
    const mid = b.pts[1];
    const curtainCount = b.seed === 179 ? 5 : 3;
    for (let c = 0; c < curtainCount; c += 1) {
      const ca = b.seed * 0.7 + c * 2.09;
      const frac = 0.45 + (c % 2) * 0.3;
      const mx = Math.round(lerp(mid[0], tip[0], 0.55) + Math.cos(ca) * prx * frac * 0.62);
      const mz = Math.round(lerp(mid[2], tip[2], 0.55) + Math.sin(ca) * prz * frac * 0.62);
      const anchorY = findSurfaceY(g, mx, mz, Math.round(tip[1] + 2), Math.round(tip[1] - 2));
      if (!g.isSolid(mx, anchorY, mz)) continue;
      // Search downward to hang from underside of pad rather than over its top!
      let underY = anchorY;
      for (let sy = Math.round(tip[1] - pry * 0.65); sy <= Math.round(tip[1] + pry * 0.4); sy += 1) {
        if (g.isSolid(mx, sy, mz)) {
          underY = sy;
          break;
        }
      }
      const dropLen = 14 + Math.floor(hash2(mx, mz, b.seed) * 16);
      drawHangingCurtain(g, mx, underY, mz, dropLen, ELDER_MOSS_CURTAIN, {
        seed: b.seed + c * 11,
        swayX: Math.cos(ca) * 1.4,
        swayZ: Math.sin(ca) * 1.4,
        taperAt: 0.78,
        lightBias: tip[1] > 100 ? 0.1 : 0.0,
      });
    }
  }

  // Clamp peak height neatly to ~6.40m (y = 127)
  return finalizeRareFloraGrid(ELDER_HEARTTREE_ID, g, opts, 'whispering_forest');
}

// ============================================================================
// 2. flr_mire_lantern_mangrove_cluster (~4.40 x 4.80 x 4.20m, VS = 0.05)
// ============================================================================

export const MANGROVE_ID = 'flr_mire_lantern_mangrove_cluster';
const MANG_VS = 0.05;
const MANG_DX = 98;
const MANG_DY = 104;
const MANG_DZ = 94;
const MANG_CX = 49;
const MANG_CZ = 47;
const MANG_MATS = ['stone', 'soil', 'sand', 'timber', 'endgrain', 'foliage', 'silk', 'emissive_rune'];

const MANG_STONE = [0x353b3a, 0x454c4a, 0x565e5b, 0x67706c];
const MANG_PEAT = [0x1f1a15, 0x2b231c, 0x382e24, 0x45392c];
const MANG_SILT = [0x595344, 0x6a6352, 0x7c7461];
const MANG_BARK = [0x1d1815, 0x28211c, 0x352c25, 0x44392f, 0x54473b, 0x665749];
const MANG_MOSS_PAD = [0x1c3a2b, 0x264e38, 0x336446, 0x447b56, 0x589268];
const MANG_CANOPY = [
  0x183029, // 0 deep bog pine shadow
  0x214035, // 1 cool swamp shade
  0x2c5242, // 2 dense mire teal-green
  0x396650, // 3 rich mangrove olive-teal
  0x487a5e, // 4 damp fern-sage midtone
  0x598e6c, // 5 lit sage-emerald
  0x6da17b, // 6 sunlit mire sage crest
  0x84b38c, // 7 soft mist-kissed tip
];
const MANG_SILVER_MOSS = [0x4c6858, 0x63806e, 0x7c9986, 0x95b19d, 0xb0c7b6];
const MANG_FUNGI_TOP = [0x4e3221, 0x6d452c, 0x8d5b39, 0xad744a, 0xcb9564, 0xdfc18e];
const MANG_FUNGI_UNDER = [0x7e664b, 0x9b8061, 0xb79b79];
const MANG_TEAL_GLOW = [0x107f8d, 0x1eb0bd, 0x4ce0dc, 0x8ef3ec, 0xc9fff8];
const MANG_SILK = [0x6d9c92, 0x8bbab0, 0xadd4cc];

function buildMangrovePeatPad(g) {
  // Strictly DRY peat & velvet-moss hummock pad — ZERO static water!
  for (let z = 4; z < MANG_DZ - 4; z += 1) {
    for (let x = 6; x < MANG_DX - 6; x += 1) {
      const nx = (x - MANG_CX) / 34.5;
      const nz = (z - MANG_CZ) / 37.5;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 5 + 0.8) * 0.11 + Math.cos(ang * 3 - 0.5) * 0.08;
      const d2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (d2 > 0.96) continue;
      const edge = clamp(1 - d2 / 0.96, 0, 1);
      const hummock = Math.sin(x * 0.16 + 0.5) * Math.cos(z * 0.18 - 0.3) * 1.45;
      const dome = Math.pow(edge, 0.76) * 5.2 + Math.max(0, hummock) * edge;
      const h = Math.max(2, Math.round(dome));
      const q = hash2(Math.floor(x / 3), Math.floor(z / 3), 409);
      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          if (q > 0.24 && edge > 0.08) {
            g.set(x, y, z, pick(MANG_MOSS_PAD, clamp(0.24 + edge * 0.42 + q * 0.26, 0, 0.99)), 'foliage');
          } else if (q < 0.12) {
            g.set(x, y, z, pick(MANG_SILT, 0.28 + q * 3.5), 'sand');
          } else if (q < 0.24) {
            g.set(x, y, z, pick(MANG_STONE, 0.25 + q * 1.8), 'stone');
          } else {
            g.set(x, y, z, pick(MANG_PEAT, 0.25 + q * 0.6), 'soil');
          }
        } else {
          const isStone = y <= 1 && q < 0.42;
          g.set(x, y, z, pick(isStone ? MANG_STONE : MANG_PEAT, clamp(0.2 + y * 0.12 + q * 0.35, 0, 0.99)), isStone ? 'stone' : 'soil');
        }
      }
    }
  }

  // Damp river cobbles tucked around peat edges
  for (const [cx, cz, rx, ry, rz] of [
    [MANG_CX - 22, MANG_CZ + 18, 7.5, 4.2, 6.2],
    [MANG_CX + 21, MANG_CZ - 19, 6.8, 3.8, 5.8],
    [MANG_CX + 23, MANG_CZ + 13, 5.5, 3.2, 5.0],
  ]) {
    stampEllipsoid(g, cx, 2.5, cz, rx, ry, rz, (vx, vy, vz, nx, ny, nz, d2) => {
      const n = hash3(Math.floor(vx / 3), vy, Math.floor(vz / 3), 421);
      if (ny > 0.5 && n > 0.36) return { color: pick(MANG_MOSS_PAD, 0.42 + n * 0.4), mat: 'foliage' };
      return { color: pick(MANG_STONE, clamp(0.25 + ny * 0.3 + n * 0.35, 0, 0.99)), mat: 'stone' };
    });
  }
}

function mangroveBark(vx, vy, vz, cx, cz) {
  const ang = Math.atan2(vz - cz, vx - cx);
  const flute = Math.sin(ang * 6 + vy * 0.15);
  const q = hash2(Math.floor((vx + vz) * 0.5), Math.floor(vy / 3), 433);
  if (vy < 20 && flute < -0.35 && q > 0.5) {
    return { color: pick(MANG_MOSS_PAD, 0.28 + q * 0.42), mat: 'foliage' };
  }
  return { color: pick(MANG_BARK, clamp(0.45 + flute * 0.25 + (q - 0.5) * 0.2, 0, 0.99)), mat: 'timber' };
}

function addMireSporeLantern(g, ax, ay, az, dropLen, podR, seed) {
  const swayX = Math.sin(seed * 1.9) * 1.8;
  const swayZ = Math.cos(seed * 1.4) * 1.8;
  const pts = [
    [ax, ay + 2, az],
    [ax + swayX * 0.45, ay - dropLen * 0.5, az + swayZ * 0.45],
    [ax + swayX, ay - dropLen, az + swayZ],
  ];
  drawTube(g, pts, 1.0, 0.85, (vx, vy, vz, dx, dy, dz, r, t) => ({
    color: t > 0.72 ? MANG_BARK[4] : MANG_BARK[2],
    mat: 'timber',
  }), { steps: 14, minThick2: true });

  const bx = Math.round(pts[2][0]);
  const by = Math.round(pts[2][1]);
  const bz = Math.round(pts[2][2]);
  const podH = Math.round(podR * 2.5);

  // Scalloped dark-bark calyx cap anchoring the hanging spore pod
  stampEllipsoid(g, bx, by + 1, bz, podR * 0.95, 1.8, podR * 0.95, (vx, vy, vz, nx, ny, nz, d2) => {
    if (d2 > 0.95) return null;
    return { color: pick(ny > 0 ? MANG_MOSS_PAD : MANG_BARK, 0.35 + (1 - d2) * 0.4), mat: ny > 0 ? 'foliage' : 'timber' };
  });

  // Translucent silk lantern ribs cradling a bright pale-teal emissive_rune spore core!
  for (let dy = 0; dy <= podH; dy += 1) {
    const f = dy / podH; // 0 = top under cap, 1 = tapered bottom drop
    const prof = Math.sin(Math.pow(f, 0.78) * Math.PI);
    const outerR = Math.max(0.8, podR * (0.28 + prof * 0.88));
    const vy = by - dy;
    if (vy < 4) continue;
    const ir = Math.ceil(outerR + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist > outerR + 0.1) continue;
        const ang = Math.atan2(dz, dx);
        const isRib = Math.abs(Math.sin(ang * 2 + seed * 0.3)) < 0.28 && f > 0.18 && f < 0.86;
        if (dist < outerR * 0.72 || f < 0.2 || f > 0.84) {
          const glow = clamp(0.42 + (1 - Math.abs(f - 0.5) * 1.4) * 0.45 + (1 - dist / Math.max(1, outerR)) * 0.22, 0, 0.99);
          safeSet(g, bx + dx, vy, bz + dz, pick(MANG_TEAL_GLOW, glow), 'emissive_rune');
        } else if (isRib) {
          safeSet(g, bx + dx, vy, bz + dz, pick(MANG_SILK, clamp(0.35 + prof * 0.5, 0, 0.99)), 'silk');
        }
      }
    }
  }
  // Tiny bottom dark tip finial
  safeSet(g, bx, by - podH - 1, bz, MANG_BARK[1], 'timber');
  safeSet(g, bx + 1, by - podH - 1, bz, MANG_BARK[1], 'timber');
}

export function buildMireLanternMangroveCluster(opts = {}) {
  const g = new VoxelCraftGrid(MANG_DX, MANG_DY, MANG_DZ, {
    voxelSizeMeters: MANG_VS,
    materialKeys: MANG_MATS,
  });

  buildMangrovePeatPad(g);

  // Three intertwined dark mangrove trunks rising from elevated central root knots
  const trunks = [
    [[MANG_CX - 3, 21, MANG_CZ + 1], [MANG_CX - 8, 36, MANG_CZ - 3], [MANG_CX - 14, 54, MANG_CZ - 6], [MANG_CX - 20, 72, MANG_CZ - 9]],
    [[MANG_CX + 3, 20, MANG_CZ - 1], [MANG_CX + 9, 38, MANG_CZ + 5], [MANG_CX + 14, 56, MANG_CZ + 8], [MANG_CX + 18, 70, MANG_CZ + 11]],
    [[MANG_CX, 23, MANG_CZ + 2], [MANG_CX + 2, 44, MANG_CZ - 3], [MANG_CX - 2, 62, MANG_CZ + 2], [MANG_CX + 3, 76, MANG_CZ - 2]],
  ];
  for (let i = 0; i < trunks.length; i += 1) {
    drawTube(g, trunks[i], i === 2 ? 4.8 : 4.2, 2.3, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) =>
      mangroveBark(vx, vy, vz, cx, cz), { steps: 32, fluteAmp: 0.7, fluteFreq: 5, minThick2: true });
  }
  // Knotted central junction welding all 3 trunks firmly
  stampEllipsoid(g, MANG_CX, 22, MANG_CZ, 8.2, 6.2, 7.6, (vx, vy, vz, nx, ny, nz, d2) => {
    if (d2 > 0.96) return null;
    return mangroveBark(vx, vy, vz, MANG_CX, MANG_CZ);
  });

  // 12 dramatic vaulted stilt/prop roots diving outward into the mossy peat hummock
  const stiltRoots = [
    [MANG_CX - 3, 24, MANG_CZ + 2, MANG_CX - 19, 17, MANG_CZ + 11, MANG_CX - 31, 0, MANG_CZ + 18, 2.8, 1.8],
    [MANG_CX - 4, 21, MANG_CZ - 2, MANG_CX - 20, 14, MANG_CZ - 10, MANG_CX - 32, 0, MANG_CZ - 17, 2.7, 1.8],
    [MANG_CX - 2, 19, MANG_CZ + 4, MANG_CX - 10, 12, MANG_CZ + 20, MANG_CX - 14, 0, MANG_CZ + 31, 2.5, 1.7],
    [MANG_CX - 1, 20, MANG_CZ - 4, MANG_CX - 8, 13, MANG_CZ - 20, MANG_CX - 12, 0, MANG_CZ - 29, 2.5, 1.7],
    [MANG_CX + 3, 25, MANG_CZ - 1, MANG_CX + 18, 16, MANG_CZ - 12, MANG_CX + 30, 0, MANG_CZ - 20, 2.8, 1.8],
    [MANG_CX + 4, 22, MANG_CZ + 2, MANG_CX + 21, 15, MANG_CZ + 11, MANG_CX + 32, 0, MANG_CZ + 19, 2.7, 1.8],
    [MANG_CX + 2, 18, MANG_CZ + 4, MANG_CX + 11, 11, MANG_CZ + 21, MANG_CX + 16, 0, MANG_CZ + 31, 2.5, 1.7],
    [MANG_CX + 1, 19, MANG_CZ - 4, MANG_CX + 10, 12, MANG_CZ - 21, MANG_CX + 15, 0, MANG_CZ - 29, 2.4, 1.7],
    // Secondary higher prop arches framing vaulted lantern voids!
    [MANG_CX - 8, 34, MANG_CZ - 3, MANG_CX - 22, 20, MANG_CZ + 2, MANG_CX - 28, 0, MANG_CZ + 3, 2.2, 1.6],
    [MANG_CX + 8, 36, MANG_CZ + 4, MANG_CX + 22, 21, MANG_CZ - 3, MANG_CX + 27, 0, MANG_CZ - 4, 2.2, 1.6],
    [MANG_CX + 1, 32, MANG_CZ + 2, MANG_CX - 3, 18, MANG_CZ + 17, MANG_CX - 1, 0, MANG_CZ + 25, 2.1, 1.6],
    [MANG_CX - 2, 31, MANG_CZ - 2, MANG_CX + 2, 17, MANG_CZ - 16, MANG_CX + 1, 0, MANG_CZ - 24, 2.1, 1.6],
  ];
  for (const [x0, y0, z0, x1, y1, z1, x2, y2, z2, r0, r1] of stiltRoots) {
    drawTube(g, [[x0, y0, z0], [x1, y1, z1], [x2, y2, z2]], r0, r1, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) =>
      mangroveBark(vx, vy, vz, cx, cz), { steps: 24, minThick2: true });
  }

  // Giant scalloped bracket shelf-fungi protruding off trunks & knots
  const shelves = [
    [MANG_CX - 5, 24, MANG_CZ + 3, 2.6, 8.8, 2, true, 13],
    [MANG_CX - 4, 29, MANG_CZ + 2, 2.9, 6.2, 1, false, 19],
    [MANG_CX + 5, 23, MANG_CZ - 2, -0.4, 8.4, 2, true, 23],
    [MANG_CX + 6, 31, MANG_CZ + 4, 0.7, 7.2, 2, false, 29],
    [MANG_CX - 9, 41, MANG_CZ - 3, 2.2, 7.8, 2, true, 37],
    [MANG_CX - 12, 49, MANG_CZ - 5, -2.5, 6.4, 1, false, 41],
    [MANG_CX + 11, 44, MANG_CZ + 6, 1.2, 7.4, 2, true, 47],
    [MANG_CX + 1, 38, MANG_CZ - 4, -1.6, 8.2, 2, true, 53],
    [MANG_CX - 1, 47, MANG_CZ + 3, 1.7, 6.5, 1, false, 59],
    [MANG_CX + 14, 14, MANG_CZ + 9, 0.4, 6.4, 1, false, 67],
    [MANG_CX - 16, 15, MANG_CZ - 8, 3.0, 6.8, 1, true, 73],
    [MANG_CX - 14, 12, MANG_CZ + 11, 2.2, 5.8, 1, false, 79],
  ];
  for (const [sx, sy, sz, ang, rad, th, glow, seed] of shelves) {
    stampBracketFungus(g, sx, sy, sz, ang, rad, th, MANG_FUNGI_TOP, MANG_FUNGI_UNDER, {
      glowUnder: glow,
      glowPal: MANG_TEAL_GLOW,
      seed,
    });
  }

  // Sweeping upper canopy boughs balanced neatly (~4.40 x 4.80 x 4.20m)
  const canopyDefs = [
    { pts: [[MANG_CX - 16, 68, MANG_CZ - 8], [MANG_CX - 23, 74, MANG_CZ - 16]], pad: [16, 7.0, 16], seed: 211 },
    { pts: [[MANG_CX - 13, 60, MANG_CZ - 5], [MANG_CX - 21, 65, MANG_CZ + 16]], pad: [15.5, 6.6, 15.5], seed: 223 },
    { pts: [[MANG_CX + 14, 66, MANG_CZ + 9], [MANG_CX + 22, 72, MANG_CZ + 19]], pad: [16, 6.8, 16], seed: 239 },
    { pts: [[MANG_CX + 12, 58, MANG_CZ + 6], [MANG_CX + 21, 64, MANG_CZ - 17]], pad: [15.5, 6.6, 15.5], seed: 251 },
    { pts: [[MANG_CX + 2, 72, MANG_CZ - 1], [MANG_CX - 2, 83, MANG_CZ + 4]], pad: [21, 9.6, 20], seed: 269 },
    { pts: [[MANG_CX + 1, 70, MANG_CZ], [MANG_CX + 6, 78, MANG_CZ - 22]], pad: [15.5, 7.0, 15.5], seed: 281 },
  ];

  for (const c of canopyDefs) {
    drawTube(g, c.pts, 2.6, 1.5, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) =>
      mangroveBark(vx, vy, vz, cx, cz), { steps: 18, minThick2: true });
    const tip = c.pts[c.pts.length - 1];
    const [prx, pry, prz] = c.pad;
    stampFoliageCloud(g, tip[0], tip[1] + 2, tip[2], prx, pry, prz, MANG_CANOPY, {
      seed: c.seed,
      lobes: 6,
      flatBottom: 0.56,
      skirtR: 0.12,
      blockQ: 3,
      crownBias: tip[1] > 80 ? 0.08 : 0,
    });

    // Draped 2-vox silver-green Spanish moss curtains framing the mangrove silhouette
    for (let k = 0; k < 4; k += 1) {
      const a = c.seed * 0.5 + k * 1.58;
      const mx = Math.round(tip[0] + Math.cos(a) * prx * 0.62);
      const mz = Math.round(tip[2] + Math.sin(a) * prz * 0.62);
      let underY = Math.round(tip[1]);
      for (let sy = Math.round(tip[1] - pry); sy <= Math.round(tip[1] + 4); sy += 1) {
        if (g.isSolid(mx, sy, mz)) {
          underY = sy;
          break;
        }
      }
      if (!g.isSolid(mx, underY, mz)) continue;
      drawHangingCurtain(g, mx, underY, mz, 14 + ((c.seed + k * 7) % 14), MANG_SILVER_MOSS, {
        seed: c.seed + k * 13,
        swayX: Math.cos(a) * 1.2,
        swayZ: Math.sin(a) * 1.2,
        taperAt: 0.78,
      });
    }
  }

  // 8 glowing pale-teal mire spore lanterns suspended under canopy ribs & vaulted root arches
  const lanterns = [
    [MANG_CX - 22, 64, MANG_CZ + 4, 17, 3.6, 11],
    [MANG_CX + 21, 61, MANG_CZ - 5, 16, 3.5, 23],
    [MANG_CX - 14, 65, MANG_CZ - 13, 19, 3.2, 37],
    [MANG_CX + 16, 65, MANG_CZ + 13, 18, 3.4, 49],
    [MANG_CX + 1, 74, MANG_CZ + 10, 21, 3.8, 61],
    [MANG_CX - 5, 73, MANG_CZ - 11, 20, 3.3, 73],
    [MANG_CX - 2, 20, MANG_CZ + 7, 6, 2.7, 83],  // vaulted root lantern
    [MANG_CX + 4, 19, MANG_CZ - 7, 6, 2.6, 97],  // vaulted root lantern
  ];
  for (const [lx, ly, lz, drop, rad, seed] of lanterns) {
    // Find nearest solid support directly above so zero floating vines occur
    let anchorY = ly;
    for (let sy = ly; sy < MANG_DY - 4; sy += 1) {
      if (g.isSolid(lx, sy, lz)) {
        anchorY = sy;
        break;
      }
    }
    if (!g.isSolid(lx, anchorY, lz)) {
      // Connect lantern horizontally to nearest canopy/knot anchor via 2-vox twig
      bridgeLine(g, [MANG_CX, 22, MANG_CZ], [lx, ly + 1, lz], () => ({ color: MANG_BARK[2], mat: 'timber' }));
      bridgeLine(g, [MANG_CX, 23, MANG_CZ], [lx, ly + 2, lz], () => ({ color: MANG_BARK[2], mat: 'timber' }));
      anchorY = ly + 1;
    }
    addMireSporeLantern(g, lx, anchorY, lz, Math.max(4, Math.min(drop, anchorY - 12)), rad, seed);
  }

  return finalizeRareFloraGrid(MANGROVE_ID, g, opts, 'mist_marsh');
}

// ============================================================================
// 3. flr_desert_sunbloom_baobab_succulent (~4.20 x 5.00 x 4.20m, VS = 0.05)
// ============================================================================

export const BAOBAB_ID = 'flr_desert_sunbloom_baobab_succulent';
const BAOBAB_VS = 0.05;
const BAOBAB_DX = 94;
const BAOBAB_DY = 108;
const BAOBAB_DZ = 94;
const BAOBAB_CX = 47;
const BAOBAB_CZ = 47;
const BAOBAB_MATS = ['stone', 'ashlar', 'soil', 'sand', 'timber', 'endgrain', 'foliage'];

const CANYON_ROCK = [0x6e432e, 0x8a5436, 0xa86840, 0xc37f4c, 0xd89960];
const CANYON_ASHLAR = [0x7e4d33, 0x9c623d, 0xba7949, 0xd29158];
const CANYON_SAND = [0xc2935c, 0xd3a76f, 0xe2ba84];
const CANYON_CLAY = [0x593927, 0x6f4730, 0x84573b];
const BAOBAB_BARK = [0x5f4d41, 0x745f50, 0x897260, 0x9f8772, 0xb49c85, 0xc7b198];
const BAOBAB_ENDGRAIN = [0x8b6743, 0xa98155, 0xc69e6a];
const BAOBAB_LEAF = [
  0x28412b,
  0x355434,
  0x46693d,
  0x5a7f46,
  0x709350,
  0x88a65b,
  0xa0b768,
];
const JADE_SUCCULENT = [0x1c4738, 0x265d46, 0x337556, 0x458e67, 0x5da67c, 0x78be93];
const BLOOM_CRIMSON = [0x7e211b, 0xa62f23, 0xcb452b, 0xe76134, 0xf28246];
const BLOOM_SAFFRON = [0xd48519, 0xeba927, 0xf7cb42, 0xffe478];

function buildCanyonTalus(g) {
  for (let z = 6; z < BAOBAB_DZ - 6; z += 1) {
    for (let x = 6; x < BAOBAB_DX - 6; x += 1) {
      const nx = (x - BAOBAB_CX) / 36.0;
      const nz = (z - BAOBAB_CZ) / 35.5;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 4 + 0.2) * 0.12 + Math.cos(ang * 6 - 1.1) * 0.08;
      const d2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (d2 > 0.96) continue;
      const edge = clamp(1 - d2 / 0.96, 0, 1);
      // Stepped sedimentary canyon shelf terraces!
      const rawH = Math.pow(edge, 0.58) * 9.5 + Math.sin(x * 0.15 - z * 0.12) * 0.9 * edge;
      const h = Math.max(2, Math.round(rawH < 4 ? rawH : Math.floor(rawH / 2) * 2 + (rawH % 2 > 1.2 ? 1 : 0)));
      const q = hash2(Math.floor(x / 3), Math.floor(z / 3), 503);
      for (let y = 0; y <= h; y += 1) {
        const strata = (Math.floor(y / 2) + (Math.floor((x + z * 0.3) / 14) & 1)) % 4;
        if (y === h) {
          if (edge < 0.26 || q > 0.62) {
            g.set(x, y, z, pick(CANYON_SAND, 0.3 + q * 0.6), 'sand');
          } else if (q < 0.24) {
            g.set(x, y, z, pick(CANYON_CLAY, 0.28 + q * 2.5), 'soil');
          } else {
            g.set(x, y, z, pick(CANYON_ASHLAR, clamp(0.25 + strata * 0.22 + q * 0.12, 0, 0.99)), 'ashlar');
          }
        } else {
          const isSlab = strata === 1 || strata === 3;
          g.set(
            x,
            y,
            z,
            pick(isSlab ? CANYON_ASHLAR : CANYON_ROCK, clamp(0.18 + (y / 10) * 0.55 + strata * 0.08, 0, 0.99)),
            isSlab ? 'ashlar' : 'stone'
          );
        }
      }
    }
  }
}

function baobabBark(vx, vy, vz, cx, cz) {
  const ang = Math.atan2(vz - cz, vx - cx);
  const flute = Math.sin(ang * 9 + vy * 0.06);
  const band = hash2(Math.floor(ang * 4), Math.floor(vy / 5), 521);
  return {
    color: pick(BAOBAB_BARK, clamp(0.48 + flute * 0.22 + (band - 0.5) * 0.2 + (vx - cx) * 0.01, 0, 0.99)),
    mat: 'timber',
  };
}

function addSaguaro(g, sx, sz, height, arms, seed) {
  const baseY = findSurfaceY(g, sx, sz, 16, 4);
  const rMain = 3.5;
  for (let y = baseY - 2; y <= baseY + height; y += 1) {
    if (y < 0 || y >= g.dimY) continue;
    const f = clamp((y - baseY) / Math.max(1, height), 0, 1);
    const dome = f > 0.88 ? Math.cos(((f - 0.88) / 0.12) * (Math.PI * 0.45)) : 1.0;
    const baseR = rMain * (0.94 + Math.sin(f * Math.PI * 0.7) * 0.14) * dome;
    const ir = Math.ceil(baseR + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const dist = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const rib = Math.cos(ang * 7 + seed) * 0.52;
        if (dist > baseR + rib) continue;
        const shade = clamp(0.32 + (rib + 0.52) * 0.46 + (dx / Math.max(1, baseR)) * 0.14 + f * 0.1, 0, 0.99);
        safeSet(g, sx + dx, y, sz + dz, pick(JADE_SUCCULENT, shade), 'foliage');
      }
    }
  }
  // Crown blossom perched atop saguaro
  stampBlossomCluster(g, sx, baseY + height + 1, sz, 2.8, BLOOM_CRIMSON, BLOOM_SAFFRON, { petals: 5, phase: seed });

  // Elbowed ribbed arms!
  for (const arm of arms) {
    const dirX = Math.cos(arm.ang);
    const dirZ = Math.sin(arm.ang);
    const sy = baseY + arm.yOff;
    const pts = [
      [sx, sy, sz],
      [sx + dirX * arm.out, sy - 1, sz + dirZ * arm.out],
      [sx + dirX * (arm.out + 1.2), sy + arm.up * 0.35, sz + dirZ * (arm.out + 1.2)],
      [sx + dirX * (arm.out + 0.6), sy + arm.up, sz + dirZ * (arm.out + 0.6)],
    ];
    drawTube(g, pts, 2.3, 2.1, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) => {
      const a = Math.atan2(vz - cz, vx - cx);
      const rib = Math.cos(a * 6 + seed);
      return { color: pick(JADE_SUCCULENT, clamp(0.38 + rib * 0.28 + t * 0.16, 0, 0.99)), mat: 'foliage' };
    }, { steps: 20, fluteAmp: 0.42, fluteFreq: 6, fluteTwist: 0 });
    const tip = pts[pts.length - 1];
    stampBlossomCluster(g, tip[0], tip[1] + 1, tip[2], 2.2, BLOOM_SAFFRON, BLOOM_CRIMSON, { petals: 5, phase: seed + 1 });
  }
}

function addGiantAgave(g, ax, az, scale, seed) {
  const baseY = findSurfaceY(g, ax, az, 16, 3);
  // Central rosette heart anchored into sandstone
  stampEllipsoid(g, ax, baseY + 1, az, 2.4 * scale, 2.6 * scale, 2.4 * scale, (vx, vy, vz, nx, ny, nz, d2) => {
    if (d2 > 0.95) return null;
    return { color: pick(JADE_SUCCULENT, clamp(0.35 + ny * 0.35, 0, 0.99)), mat: 'foliage' };
  });
  const rings = [
    { count: 6, len: 6.2 * scale, lift: 5.5 * scale, w: 1.5 },
    { count: 8, len: 9.8 * scale, lift: 3.6 * scale, w: 1.8 },
  ];
  for (let rIdx = 0; rIdx < rings.length; rIdx += 1) {
    const ring = rings[rIdx];
    for (let i = 0; i < ring.count; i += 1) {
      const ang = (i / ring.count) * Math.PI * 2 + rIdx * 0.42 + seed * 0.3;
      const dx = Math.cos(ang);
      const dz = Math.sin(ang);
      const pts = [
        [ax, baseY + 1, az],
        [ax + dx * ring.len * 0.5, baseY + ring.lift * 0.78, az + dz * ring.len * 0.5],
        [ax + dx * ring.len, baseY + ring.lift * 0.42, az + dz * ring.len],
      ];
      drawTube(g, pts, ring.w, 0.85, (vx, vy, vz, ox, oy, oz, r, t) => {
        if (t > 0.82) return { color: pick(BLOOM_CRIMSON, 0.25 + (t - 0.82) * 3.0), mat: 'foliage' };
        return { color: pick(JADE_SUCCULENT, clamp(0.26 + t * 0.52 + (oy > 0 ? 0.14 : -0.1), 0, 0.99)), mat: 'foliage' };
      }, { steps: 14, minThick2: false });
    }
  }
}

export function buildDesertSunbloomBaobabSucculent(opts = {}) {
  const g = new VoxelCraftGrid(BAOBAB_DX, BAOBAB_DY, BAOBAB_DZ, {
    voxelSizeMeters: BAOBAB_VS,
    materialKeys: BAOBAB_MATS,
  });

  buildCanyonTalus(g);

  // Iconic swollen bottle-belly canyon baobab trunk narrowing cleanly into upper neck!
  const trunkPts = [
    [BAOBAB_CX - 1, 2, BAOBAB_CZ + 1],
    [BAOBAB_CX - 2, 20, BAOBAB_CZ],
    [BAOBAB_CX, 40, BAOBAB_CZ - 1],
    [BAOBAB_CX + 1, 59, BAOBAB_CZ],
  ];
  drawTube(g, trunkPts, 10.6, 7.4, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) => {
    // Deep weathered dry endgrain scar hollow facing front-left
    if (vy > 21 && vy < 41 && vz > cz + 5 && Math.abs(vx - (cx - 2)) < 4.5) {
      const dist = Math.hypot((vx - (cx - 2)) / 4.5, (vy - 31) / 9.0);
      if (dist < 0.72) return null; // carve dry recess!
      if (dist < 1.0) return { color: pick(BAOBAB_ENDGRAIN, clamp(0.35 + (1 - dist) * 0.6, 0, 0.99)), mat: 'endgrain' };
    }
    return baobabBark(vx, vy, vz, cx, cz);
  }, {
    steps: 44,
    fluteAmp: 1.35,
    fluteFreq: 8,
    fluteTwist: 0.05,
    radiusFn: (t, base) => base + Math.sin(Math.pow(t, 0.78) * Math.PI) * 4.5 + Math.pow(1 - t, 3) * 2.4,
  });

  // Dark weathered interior backing of scar hollow so it reads with crisp recessed depth
  stampEllipsoid(g, BAOBAB_CX - 2, 31, BAOBAB_CZ + 2, 5.2, 8.2, 4.0, (vx, vy, vz) => ({
    color: pick([0x3b281c, 0x4f3625, 0x6b4b32], clamp(0.2 + ((vy - 23) / 16) * 0.55, 0, 0.99)),
    mat: 'endgrain',
  }));

  // Massive canyon roots clamping onto sandstone ledges
  const bRoots = [
    [BAOBAB_CX - 8, 18, BAOBAB_CZ + 4, BAOBAB_CX - 18, 9, BAOBAB_CZ + 10, BAOBAB_CX - 25, 0, BAOBAB_CZ + 14],
    [BAOBAB_CX + 8, 19, BAOBAB_CZ - 3, BAOBAB_CX + 18, 9, BAOBAB_CZ - 9, BAOBAB_CX + 26, 0, BAOBAB_CZ - 14],
    [BAOBAB_CX - 4, 17, BAOBAB_CZ - 8, BAOBAB_CX - 10, 8, BAOBAB_CZ - 18, BAOBAB_CX - 13, 0, BAOBAB_CZ - 26],
    [BAOBAB_CX + 5, 16, BAOBAB_CZ + 8, BAOBAB_CX + 11, 8, BAOBAB_CZ + 18, BAOBAB_CX + 15, 0, BAOBAB_CZ + 25],
  ];
  for (const [x0, y0, z0, x1, y1, z1, x2, y2, z2] of bRoots) {
    drawTube(g, [[x0, y0, z0], [x1, y1, z1], [x2, y2, z2]], 5.2, 2.2, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) =>
      baobabBark(vx, vy, vz, cx, cz), { steps: 20 });
  }

  // Sculptural baobab crown branches spreading dramatically (~4.20 x 5.00 x 4.20m)
  const limbs = [
    { pts: [[BAOBAB_CX - 3, 55, BAOBAB_CZ + 1], [BAOBAB_CX - 14, 64, BAOBAB_CZ + 10], [BAOBAB_CX - 23, 71, BAOBAB_CZ + 16]], pad: [14.5, 6.0, 14], seed: 307 },
    { pts: [[BAOBAB_CX + 4, 56, BAOBAB_CZ - 2], [BAOBAB_CX + 15, 65, BAOBAB_CZ - 11], [BAOBAB_CX + 23, 73, BAOBAB_CZ - 17]], pad: [14.5, 6.0, 14], seed: 317 },
    { pts: [[BAOBAB_CX - 2, 57, BAOBAB_CZ - 3], [BAOBAB_CX - 10, 68, BAOBAB_CZ - 18], [BAOBAB_CX - 16, 77, BAOBAB_CZ - 25]], pad: [14, 5.8, 14], seed: 331 },
    { pts: [[BAOBAB_CX + 3, 57, BAOBAB_CZ + 3], [BAOBAB_CX + 12, 69, BAOBAB_CZ + 17], [BAOBAB_CX + 17, 78, BAOBAB_CZ + 24]], pad: [14, 5.8, 14], seed: 347 },
    { pts: [[BAOBAB_CX + 1, 58, BAOBAB_CZ], [BAOBAB_CX - 2, 74, BAOBAB_CZ + 2], [BAOBAB_CX + 1, 86, BAOBAB_CZ - 1]], pad: [17.5, 7.2, 16.5], seed: 359 },
    { pts: [[BAOBAB_CX + 2, 58, BAOBAB_CZ - 1], [BAOBAB_CX + 11, 72, BAOBAB_CZ + 2], [BAOBAB_CX + 18, 81, BAOBAB_CZ + 4]], pad: [13, 5.4, 13], seed: 373 },
  ];

  for (const limb of limbs) {
    drawTube(g, limb.pts, 4.1, 2.0, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) =>
      baobabBark(vx, vy, vz, cx, cz), { steps: 20, fluteAmp: 0.45, fluteFreq: 5, minThick2: true });
    const tip = limb.pts[limb.pts.length - 1];
    const [prx, pry, prz] = limb.pad;
    stampFoliageCloud(g, tip[0], tip[1] + 2, tip[2], prx, pry, prz, BAOBAB_LEAF, {
      seed: limb.seed,
      lobes: 5,
      flatBottom: 0.54,
      skirtR: 0.08,
      blockQ: 3,
      crownBias: tip[1] > 82 ? 0.08 : 0,
    });
    // Crown each desert foliage pad with terracotta-crimson & saffron sunbloom rosettes!
    const bloomOffsets = limb.seed === 359
      ? [[0, 0, 4.4], [-8, -5, 3.3], [7, 5, 3.5], [3, -8, 3.0]]
      : [[0, 0, 3.8], [prx * 0.42, -prz * 0.28, 2.9], [-prx * 0.36, prz * 0.32, 2.8]];
    for (let i = 0; i < bloomOffsets.length; i += 1) {
      const [ox, oz, br] = bloomOffsets[i];
      const bx = Math.round(tip[0] + ox);
      const bz = Math.round(tip[2] + oz);
      const by = findSurfaceY(g, bx, bz, BAOBAB_DY - 2, Math.round(tip[1] + pry));
      const useSaffronOuter = (limb.seed + i) % 3 === 0;
      stampBlossomCluster(
        g,
        bx,
        by + 1,
        bz,
        br,
        useSaffronOuter ? BLOOM_SAFFRON : BLOOM_CRIMSON,
        useSaffronOuter ? BLOOM_CRIMSON : BLOOM_SAFFRON,
        { petals: 5, phase: limb.seed + i * 1.1 }
      );
    }
  }

  // Ribbed jade-green saguaro & agave oasis companions gripping the talus flanks!
  addSaguaro(g, BAOBAB_CX + 23, BAOBAB_CZ + 14, 29, [
    { ang: 0.4, yOff: 12, out: 5.4, up: 12 },
    { ang: -2.1, yOff: 15, out: 4.8, up: 9 },
  ], 17);
  addSaguaro(g, BAOBAB_CX - 25, BAOBAB_CZ - 10, 22, [
    { ang: 2.7, yOff: 10, out: 4.6, up: 9 },
  ], 31);

  addGiantAgave(g, BAOBAB_CX - 20, BAOBAB_CZ + 18, 1.05, 5);
  addGiantAgave(g, BAOBAB_CX + 18, BAOBAB_CZ - 21, 0.95, 13);
  addGiantAgave(g, BAOBAB_CX + 5, BAOBAB_CZ + 26, 0.85, 21);

  return finalizeRareFloraGrid(BAOBAB_ID, g, opts, 'amber_canyon_badlands');
}
