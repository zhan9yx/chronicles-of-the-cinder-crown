/**
 * @file src/content/packs/flora/rare_biome_landmarks_and_fungi/rareFloraB.js
 * Pure-data voxel sculptors for the final two monumental fantasy biome flora landmarks
 * (`vs = 0.05m`, 20 voxels = 1.0m):
 *   4. `flr_alpine_windsculpted_krummholz_pine` (~4.40 x 3.80 x 3.60m)
 *   5. `flr_cinder_emberleaf_ash_bonsai` (~3.80 x 4.40 x 3.80m)
 *
 * Zero Three.js imports, zero static fluids, zero fallback material defaults,
 * grounded cleanly at y = 0 with rawPruned === 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  clamp,
  drawHangingCurtain,
  drawTube,
  finalizeRareFloraGrid,
  findSurfaceY,
  hash2,
  hash3,
  pick,
  safeSet,
  stampEllipsoid,
  stampFoliageCloud,
} from './rareFloraHelpers.js';

// ============================================================================
// 4. flr_alpine_windsculpted_krummholz_pine (~4.40 x 3.80 x 3.60m, VS = 0.05)
// ============================================================================

export const KRUMMHOLZ_ID = 'flr_alpine_windsculpted_krummholz_pine';
const KRUM_VS = 0.05;
const KRUM_DX = 98;
const KRUM_DY = 84;
const KRUM_DZ = 82;
const KRUM_CX = 49;
const KRUM_CZ = 41;
const KRUM_MATS = ['stone', 'soil', 'sand', 'timber', 'endgrain', 'foliage', 'snow', 'ice'];

const KRUM_GRANITE = [0x3b424c, 0x4d5661, 0x626b77, 0x79828e, 0x9098a3, 0xa8afb9];
const KRUM_SCREE = [0x6f747b, 0x848990, 0x989da3];
const KRUM_SOIL = [0x322923, 0x42362e, 0x514338];
const KRUM_BARK_LIVE = [0x362119, 0x4c2f22, 0x643e2b, 0x7d4f34, 0x956140];
const KRUM_DEADWOOD = [0x7c7872, 0x96918a, 0xb0aba3, 0xcac5bd, 0xddd9d2];
const KRUM_ENDGRAIN = [0x8b6a4b, 0xa4805c, 0xbe9972];
const KRUM_TEAL_NEEDLES = [
  0x10282b, // 0 deep shadowed underside
  0x18393c, // 1 cool spruce shade
  0x224b4c, // 2 alpine dark teal
  0x2e5e5b, // 3 rich krummholz pine
  0x3c726b, // 4 wind-scoured mid teal
  0x4d857b, // 5 lit blue-spruce edge
  0x62988d, // 6 pale frost-sage tip
];
const KRUM_SNOW = [0xbecee0, 0xd0deec, 0xe1ebf5, 0xf0f5fa];
const KRUM_ICE = [0x8cc6e8, 0xb2ddf4, 0xd7effc];

function buildAlpineGraniteScree(g) {
  // Craggy wind-carved granite outcrop rising taller on windward -X flank
  for (let z = 7; z < KRUM_DZ - 7; z += 1) {
    for (let x = 6; x < KRUM_DX - 10; x += 1) {
      const nx = (x - (KRUM_CX - 6)) / 36.0;
      const nz = (z - KRUM_CZ) / 31.0;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 3 + 0.6) * 0.14 + Math.cos(ang * 5 - 0.8) * 0.08;
      const d2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (d2 > 0.96) continue;
      const edge = clamp(1 - d2 / 0.96, 0, 1);
      // Windward -X ridge tilts prominently upward while leeward +X drops into scree apron
      const ridgeTilt = clamp((KRUM_CX + 6 - x) / 48.0, 0, 1);
      const strata = Math.sin(x * 0.21 + z * 0.14) * 1.4 + Math.cos(z * 0.23 - x * 0.1) * 1.1;
      const fissure = Math.abs(Math.sin(x * 0.18 + z * 0.24)) < 0.11 ? -1.8 : 0;
      const h = Math.max(2, Math.round(Math.pow(edge, 0.56) * (6.2 + ridgeTilt * 8.2) + strata * edge + fissure * edge));
      const q = hash2(Math.floor(x / 3), Math.floor(z / 3), 601);

      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          // Snow drifts accumulate on windward crests and leeward pockets
          const snowPocket = (x > KRUM_CX - 22 && Math.sin(z * 0.2 + x * 0.15) > -0.1 && q > 0.28) || (ridgeTilt > 0.65 && y >= 10 && q > 0.4);
          if (snowPocket) {
            g.set(x, y, z, pick(KRUM_SNOW, clamp(0.4 + q * 0.55, 0, 0.99)), 'snow');
            if (y + 1 < g.dimY && q > 0.58) {
              g.set(x, y + 1, z, pick(KRUM_SNOW, clamp(0.6 + q * 0.38, 0, 0.99)), 'snow');
            }
          } else if (edge < 0.22 && q > 0.3) {
            g.set(x, y, z, pick(KRUM_SCREE, 0.25 + q * 0.65), 'sand');
          } else if (fissure < 0) {
            g.set(x, y, z, pick(KRUM_SOIL, 0.3 + q * 0.55), 'soil');
          } else {
            g.set(x, y, z, pick(KRUM_GRANITE, clamp(0.28 + ridgeTilt * 0.4 + q * 0.28, 0, 0.99)), 'stone');
          }
        } else {
          g.set(x, y, z, pick(KRUM_GRANITE, clamp(0.18 + (y / 14) * 0.56 + q * 0.22, 0, 0.99)), 'stone');
        }
      }
    }
  }

  // Sculpted craggy granite boulders + translucent windward rime ice shards (no cutout specks)
  const crags = [
    [KRUM_CX - 24, 9, KRUM_CZ - 10, 9.5, 8.5, 8.2, 613],
    [KRUM_CX - 16, 7, KRUM_CZ + 13, 8.4, 6.8, 7.6, 619],
    [KRUM_CX + 12, 4, KRUM_CZ - 12, 7.8, 5.2, 6.6, 631],
  ];
  for (const [bx, by, bz, rx, ry, rz, seed] of crags) {
    stampEllipsoid(g, bx, by, bz, rx, ry, rz, (vx, vy, vz, nx, ny, nz) => {
      const n = hash3(Math.floor(vx / 3), Math.floor(vy / 2), Math.floor(vz / 3), seed);
      if (ny > 0.56 && n > 0.25) return { color: pick(KRUM_SNOW, 0.5 + n * 0.45), mat: 'snow' };
      return { color: pick(KRUM_GRANITE, clamp(0.24 + ny * 0.35 + n * 0.35, 0, 0.99)), mat: 'stone' };
    });
  }
  // Prominent windward translucent blue ice rime spires flanking granite shelves
  for (let k = 0; k < 6; k += 1) {
    const ix = KRUM_CX - 28 + k * 2;
    const iz = KRUM_CZ - 16 + k * 3;
    const sy = findSurfaceY(g, ix, iz, 20, 6);
    const spireH = 5 + (k % 3) * 2;
    for (let dy = 0; dy <= spireH; dy += 1) {
      safeSet(g, ix, sy + dy, iz, pick(KRUM_ICE, clamp(0.25 + dy * 0.14, 0, 0.99)), 'ice');
      safeSet(g, ix + 1, sy + dy, iz, pick(KRUM_ICE, clamp(0.32 + dy * 0.12, 0, 0.99)), 'ice');
      if (dy < spireH - 2) {
        safeSet(g, ix, sy + dy, iz + 1, pick(KRUM_ICE, clamp(0.22 + dy * 0.12, 0, 0.99)), 'ice');
      }
    }
  }
}

function krummholzBark(vx, vy, vz, cx, cy, cz, t, deadSide = false) {
  const ang = Math.atan2(vz - cz, vx - cx);
  const twist = Math.sin(ang * 5 + vx * 0.25 + vy * 0.2);
  const band = hash2(Math.floor(vx / 2), Math.floor(vy / 3), 641);
  // Windward -X face develops pale frost-rime crust and sun-bleached deadwood ribbons!
  if (vx < cx - 0.7 && vy > 16 && twist > 0.48 && band > 0.58) {
    return { color: pick(KRUM_SNOW, 0.45 + band * 0.48), mat: 'snow' };
  }
  if (deadSide || (vx < cx - 0.3 && twist < -0.15) || (t > 0.72 && twist > 0.45)) {
    return { color: pick(KRUM_DEADWOOD, clamp(0.32 + twist * 0.24 + band * 0.3, 0, 0.99)), mat: 'timber' };
  }
  return { color: pick(KRUM_BARK_LIVE, clamp(0.45 + twist * 0.26 + (band - 0.5) * 0.2, 0, 0.99)), mat: 'timber' };
}

function stampSnowyNeedlePad(g, cx, cy, cz, rx, ry, rz, seed) {
  // Sculpt horizontal flagged dark-teal conifer needle pad (>= 3 vox thick for crisp LOD1!)
  stampFoliageCloud(g, cx, cy, cz, rx, ry, rz, KRUM_TEAL_NEEDLES, {
    seed,
    lobes: 6,
    flatBottom: 0.52,
    skirtR: 0.08,
    blockQ: 3,
    crownBias: 0.0,
    edgeFrill: 0.2,
  });

  // Beveled wind-packed snow pillow framed by a crisp visible dark-teal needle rim!
  const irx = Math.ceil(rx + 1);
  const irz = Math.ceil(rz + 1);
  for (let dz = -irz; dz <= irz; dz += 1) {
    for (let dx = -irx; dx <= irx; dx += 1) {
      const vx = Math.round(cx + dx);
      const vz = Math.round(cz + dz);
      if (vx < 1 || vx >= g.dimX - 1 || vz < 1 || vz >= g.dimZ - 1) continue;
      let topY = -1;
      for (let sy = Math.round(cy + ry + 3); sy >= Math.round(cy - 1); sy -= 1) {
        if (sy < g.dimY && g.isSolid(vx, sy, vz)) {
          topY = sy;
          break;
        }
      }
      if (topY < 0) continue;
      const nx = dx / Math.max(1, rx);
      const nz = dz / Math.max(1, rz);
      const dist = Math.hypot(nx, nz);
      const drift = Math.sin(vx * 0.19 - vz * 0.17 + seed) * 0.22;
      if (dist > 0.8 + drift * 0.18) continue;
      const pillowH = Math.max(1, Math.round((1 - dist * 0.72) * 2.4 + drift * 0.8 + (nx < 0 ? 0.45 : 0)));
      for (let dy = 1; dy <= pillowH; dy += 1) {
        const ny = topY + dy;
        if (ny >= g.dimY - 1) break;
        const shade = clamp(0.32 + (dy / 3) * 0.46 + (1 - dist) * 0.2, 0, 0.99);
        g.set(vx, ny, vz, pick(KRUM_SNOW, shade), 'snow');
      }
    }
  }
}

export function buildAlpineWindsculptedKrummholzPine(opts = {}) {
  const g = new VoxelCraftGrid(KRUM_DX, KRUM_DY, KRUM_DZ, {
    voxelSizeMeters: KRUM_VS,
    materialKeys: KRUM_MATS,
  });

  buildAlpineGraniteScree(g);

  // Tortured bristlecone trunk rising on windward left then sweeping dramatically horizontally toward +X!
  const mainPts = [
    [KRUM_CX - 23, 8, KRUM_CZ - 3],
    [KRUM_CX - 21, 22, KRUM_CZ - 6],
    [KRUM_CX - 13, 33, KRUM_CZ + 3],
    [KRUM_CX + 1, 38, KRUM_CZ + 1],
    [KRUM_CX + 15, 44, KRUM_CZ - 2],
    [KRUM_CX + 26, 55, KRUM_CZ + 2],
    [KRUM_CX + 30, 62, KRUM_CZ],
  ];
  drawTube(g, mainPts, 5.2, 2.2, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) =>
    krummholzBark(vx, vy, vz, cx, cy, cz, t, false), {
    steps: 44,
    fluteAmp: 0.95,
    fluteFreq: 5,
    fluteTwist: 0.22,
    minThick2: true,
  });

  // Strong gnarled granite-gripping anchor roots plunging to y = 0..4
  const roots = [
    [KRUM_CX - 23, 14, KRUM_CZ - 3, KRUM_CX - 33, 8, KRUM_CZ - 10, KRUM_CX - 38, 0, KRUM_CZ - 15],
    [KRUM_CX - 22, 13, KRUM_CZ + 1, KRUM_CX - 29, 7, KRUM_CZ + 12, KRUM_CX - 32, 0, KRUM_CZ + 20],
    [KRUM_CX - 19, 14, KRUM_CZ - 4, KRUM_CX - 9, 8, KRUM_CZ - 11, KRUM_CX - 3, 0, KRUM_CZ - 15],
    [KRUM_CX - 18, 12, KRUM_CZ + 2, KRUM_CX - 8, 7, KRUM_CZ + 13, KRUM_CX + 1, 0, KRUM_CZ + 19],
  ];
  for (const [x0, y0, z0, x1, y1, z1, x2, y2, z2] of roots) {
    drawTube(g, [[x0, y0, z0], [x1, y1, z1], [x2, y2, z2]], 3.6, 1.8, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) =>
      krummholzBark(vx, vy, vz, cx, cy, cz, t, false), { steps: 22, minThick2: true });
  }

  // Stark tapered bleached deadwood snag limbs stabbing back into the -X alpine gale!
  const snags = [
    [[KRUM_CX - 19, 25, KRUM_CZ - 5], [KRUM_CX - 30, 31, KRUM_CZ - 11], [KRUM_CX - 38, 34, KRUM_CZ - 15]],
    [[KRUM_CX - 10, 34, KRUM_CZ + 2], [KRUM_CX - 20, 46, KRUM_CZ + 12], [KRUM_CX - 27, 55, KRUM_CZ + 17]],
    [[KRUM_CX - 15, 42, KRUM_CZ + 6], [KRUM_CX - 22, 53, KRUM_CZ + 1]],
    [[KRUM_CX + 2, 39, KRUM_CZ + 1], [KRUM_CX - 7, 51, KRUM_CZ - 12], [KRUM_CX - 13, 60, KRUM_CZ - 17]],
  ];
  for (let i = 0; i < snags.length; i += 1) {
    drawTube(g, snags[i], 2.5 - i * 0.15, 0.55, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) => {
      if (t > 0.94) return { color: pick(KRUM_ENDGRAIN, 0.55), mat: 'endgrain' };
      return krummholzBark(vx, vy, vz, cx, cy, cz, t, true);
    }, { steps: 24, minThick2: false });
  }

  // Horizontal wind-flagged branch arms trailing downwind (+X) (~4.40 x 3.80 x 3.60m)
  const pads = [
    { pts: [[KRUM_CX - 6, 35, KRUM_CZ + 2], [KRUM_CX + 3, 33, KRUM_CZ + 21]], pad: [14, 4.6, 12.5], seed: 701 },
    { pts: [[KRUM_CX + 5, 40, KRUM_CZ], [KRUM_CX + 17, 41, KRUM_CZ - 21]], pad: [15, 4.8, 13], seed: 719 },
    { pts: [[KRUM_CX + 14, 44, KRUM_CZ - 2], [KRUM_CX + 27, 46, KRUM_CZ + 15]], pad: [15, 4.9, 13], seed: 733 },
    { pts: [[KRUM_CX + 15, 45, KRUM_CZ - 1], [KRUM_CX + 29, 48, KRUM_CZ - 8]], pad: [13, 4.5, 11], seed: 751 },
    { pts: [[KRUM_CX + 22, 54, KRUM_CZ + 1], [KRUM_CX + 30, 56, KRUM_CZ + 16]], pad: [13, 4.6, 11.5], seed: 769 },
    { pts: [[KRUM_CX + 24, 56, KRUM_CZ], [KRUM_CX + 27, 67, KRUM_CZ - 2]], pad: [16, 5.5, 14.5], seed: 787 },
    { pts: [[KRUM_CX + 8, 42, KRUM_CZ + 1], [KRUM_CX + 12, 58, KRUM_CZ + 4]], pad: [14, 4.8, 12.5], seed: 797 },
  ];

  for (const b of pads) {
    drawTube(g, b.pts, 2.7, 1.5, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) =>
      krummholzBark(vx, vy, vz, cx, cy, cz, t, false), { steps: 18, minThick2: true });
    const tip = b.pts[b.pts.length - 1];
    const [prx, pry, prz] = b.pad;
    stampSnowyNeedlePad(g, tip[0], tip[1], tip[2], prx, pry, prz, b.seed);
  }

  return finalizeRareFloraGrid(KRUMMHOLZ_ID, g, opts, 'alpine_snowpeak');
}

// ============================================================================
// 5. flr_cinder_emberleaf_ash_bonsai (~3.80 x 4.40 x 3.80m, VS = 0.05)
// ============================================================================

export const CINDER_BONSAI_ID = 'flr_cinder_emberleaf_ash_bonsai';
const CIND_VS = 0.05;
const CIND_DX = 86;
const CIND_DY = 96;
const CIND_DZ = 86;
const CIND_CX = 43;
const CIND_CZ = 43;
const CIND_MATS = ['stone', 'soil', 'sand', 'timber', 'endgrain', 'foliage', 'emissive_rune'];

const CIND_BASALT = [0x151418, 0x201e25, 0x2e2b35, 0x3f3a47, 0x514b59];
const CIND_PUMICE = [0x676168, 0x7b747c, 0x908991];
const CIND_SOIL = [0x1f1818, 0x2e2321, 0x3e2f2b];
const CIND_BARK = [0x131115, 0x1e1b22, 0x2c2831, 0x3d3743, 0x524b58, 0x69616e];
const CIND_ENDGRAIN = [0x683d2c, 0x8e4e2d, 0xba6a34];
const CIND_LEAF_DARK = [
  0x2c1614, // 0 smoky obsidian-red underside
  0x461d16, // 1 charred crimson shade
  0x662717, // 2 deep ember bronze
  0x8a3316, // 3 scorched vermilion
  0xb24416, // 4 glowing ember-rust
  0xd45b18, // 5 blazing orange-ember
  0xec781e, // 6 vivid incandescent edge
  0xf79928, // 7 sunlit amber leaf crest
];
const CIND_EMBER_GLOW = [0x9e1f0a, 0xc93b0e, 0xe85a14, 0xff811e, 0xffad2e];

function buildScoriaBasaltCrag(g) {
  // Hexagonal stepped volcanic scoria basalt crag with zero static fluid lava!
  for (let z = 6; z < CIND_DZ - 6; z += 1) {
    for (let x = 6; x < CIND_DX - 6; x += 1) {
      const nx = (x - CIND_CX) / 31.5;
      const nz = (z - CIND_CZ) / 32.5;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 5 + 0.5) * 0.13 + Math.cos(ang * 3 - 0.7) * 0.09;
      const d2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (d2 > 0.96) continue;
      const edge = clamp(1 - d2 / 0.96, 0, 1);
      // Quantized columnar basalt step terraces
      const colX = Math.floor(x / 5);
      const colZ = Math.floor(z / 5);
      const colH = hash2(colX, colZ, 809) * 3.8;
      const dome = Math.pow(edge, 0.6) * 8.4 + colH * edge;
      const h = Math.max(2, Math.round(dome));
      const q = hash2(colX, colZ, 821);
      const isFissure = Math.abs(Math.sin(x * 0.24 - z * 0.21)) < 0.08 && edge > 0.28 && edge < 0.85;

      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          if (isFissure) {
            // Heat-crack glowing ember vein using emissive_rune (ZERO static magma!)
            g.set(x, Math.max(1, y - 1), z, pick(CIND_EMBER_GLOW, clamp(0.35 + q * 0.55, 0, 0.99)), 'emissive_rune');
          } else if (q > 0.72 && edge < 0.55) {
            g.set(x, y, z, pick(CIND_PUMICE, 0.22 + q * 0.45), 'sand');
          } else if (q < 0.28) {
            g.set(x, y, z, pick(CIND_SOIL, 0.3 + q * 1.8), 'soil');
          } else {
            g.set(x, y, z, pick(CIND_BASALT, clamp(0.24 + edge * 0.4 + q * 0.24, 0, 0.99)), 'stone');
          }
        } else {
          g.set(x, y, z, pick(CIND_BASALT, clamp(0.16 + (y / 11) * 0.58 + q * 0.18, 0, 0.99)), 'stone');
        }
      }
    }
  }

  // Prominent columnar basalt shoulder outcrop anchoring the bonsai roots
  const columns = [
    [CIND_CX - 11, 13, CIND_CZ - 7, 7.2, 6.2, 6.8, 827],
    [CIND_CX + 13, 10, CIND_CZ + 8, 6.2, 5.2, 5.8, 829],
    [CIND_CX - 5, 11, CIND_CZ + 12, 5.6, 4.8, 5.4, 839],
  ];
  for (const [bx, by, bz, rx, ry, rz, seed] of columns) {
    stampEllipsoid(g, bx, by, bz, rx, ry, rz, (vx, vy, vz, nx, ny) => {
      const n = hash3(Math.floor(vx / 3), Math.floor(vy / 2), Math.floor(vz / 3), seed);
      return { color: pick(CIND_BASALT, clamp(0.24 + ny * 0.36 + n * 0.32, 0, 0.99)), mat: 'stone' };
    });
  }
}

function cinderBark(vx, vy, vz, cx, cz, allowGlow = true) {
  const ang = Math.atan2(vz - cz, vx - cx);
  const flute = Math.sin(ang * 6 + vy * 0.17 + Math.sin(vy * 0.08) * 1.2);
  const q = hash2(Math.floor((vx + vz) * 0.5), Math.floor(vy / 3), 853);
  // Helical glowing ember bark fissures strictly tucked inside deep bark grooves!
  if (allowGlow && vy > 12 && vy < 66 && flute < -0.78 && Math.sin(vy * 0.19 - ang * 2) > 0.18) {
    return { color: pick(CIND_EMBER_GLOW, clamp(0.28 + q * 0.65, 0, 0.99)), mat: 'emissive_rune' };
  }
  const shade = clamp(0.45 + flute * 0.28 + (q - 0.5) * 0.2 + (vx - cx) * 0.01, 0, 0.99);
  return { color: pick(CIND_BARK, shade), mat: 'timber' };
}

function stampEmberCanopyPad(g, cx, cy, cz, rx, ry, rz, seed) {
  // Billowy sculpted bonsai emberleaf cloud blending dark crimson interior to fiery ember-orange clusters!
  stampFoliageCloud(g, cx, cy, cz, rx, ry, rz, CIND_LEAF_DARK, {
    seed,
    lobes: 5,
    flatBottom: 0.66,
    skirtR: 0.08,
    blockQ: 3,
    edgeFrill: 0.2,
    colorOverride: (vx, vy, vz, nyRaw, rNorm, patch, shade) => {
      const tuft = Math.sin(vx * 0.26 + vz * 0.21 + seed) * 0.5 + 0.5;
      const emberCluster = rNorm > 0.62 && nyRaw > -0.3 && tuft > 0.58 && patch > 0.45;
      if (emberCluster) {
        return pick(CIND_EMBER_GLOW, clamp(0.38 + patch * 0.52, 0, 0.99));
      }
      return pick(CIND_LEAF_DARK, clamp(shade + (rNorm > 0.72 ? 0.14 : -0.05), 0, 0.99));
    },
    matOverride: (vx, vy, vz, nyRaw, rNorm, patch) => {
      const tuft = Math.sin(vx * 0.26 + vz * 0.21 + seed) * 0.5 + 0.5;
      if (rNorm > 0.62 && nyRaw > -0.3 && tuft > 0.58 && patch > 0.45) return 'emissive_rune';
      return 'foliage';
    },
  });

  // Glowing 2-vox drooping ember-leaf sprays beneath pad perimeter (LOD1-safe!)
  for (let k = 0; k < 3; k += 1) {
    const a = seed * 0.6 + k * 2.09;
    const mx = Math.round(cx + Math.cos(a) * rx * 0.64);
    const mz = Math.round(cz + Math.sin(a) * rz * 0.64);
    let underY = Math.round(cy);
    for (let sy = Math.round(cy - ry); sy <= Math.round(cy + 3); sy += 1) {
      if (g.isSolid(mx, sy, mz)) {
        underY = sy;
        break;
      }
    }
    if (!g.isSolid(mx, underY, mz)) continue;
    drawHangingCurtain(g, mx, underY, mz, 7 + ((seed + k * 3) % 7), CIND_LEAF_DARK.slice(3), {
      seed: seed + k * 7,
      swayX: Math.cos(a) * 1.1,
      swayZ: Math.sin(a) * 1.1,
      taperAt: 0.8,
      lightBias: 0.15,
    });
  }
}

export function buildCinderEmberleafAshBonsai(opts = {}) {
  const g = new VoxelCraftGrid(CIND_DX, CIND_DY, CIND_DZ, {
    voxelSizeMeters: CIND_VS,
    materialKeys: CIND_MATS,
  });

  buildScoriaBasaltCrag(g);

  // Dramatic S-curved volcanic bonsai iron-tree rising from basalt crag!
  const trunkPts = [
    [CIND_CX - 6, 8, CIND_CZ - 3],
    [CIND_CX - 14, 24, CIND_CZ - 6],
    [CIND_CX - 6, 39, CIND_CZ + 3],
    [CIND_CX + 7, 51, CIND_CZ + 4],
    [CIND_CX + 1, 64, CIND_CZ - 3],
    [CIND_CX - 3, 73, CIND_CZ + 1],
  ];
  drawTube(g, trunkPts, 6.2, 2.5, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) =>
    cinderBark(vx, vy, vz, cx, cz, true), {
    steps: 44,
    fluteAmp: 1.0,
    fluteFreq: 6,
    fluteTwist: 0.16,
    minThick2: true,
  });

  // Claw-like carbonized roots grasping tightly over scoria basalt down to y = 0..2
  const roots = [
    [CIND_CX - 8, 16, CIND_CZ - 3, CIND_CX - 19, 10, CIND_CZ - 14, CIND_CX - 25, 0, CIND_CZ - 21],
    [CIND_CX - 7, 15, CIND_CZ + 1, CIND_CX - 17, 9, CIND_CZ + 15, CIND_CX - 22, 0, CIND_CZ + 23],
    [CIND_CX - 3, 14, CIND_CZ - 4, CIND_CX + 9, 9, CIND_CZ - 15, CIND_CX + 16, 0, CIND_CZ - 22],
    [CIND_CX - 1, 13, CIND_CZ + 2, CIND_CX + 12, 9, CIND_CZ + 13, CIND_CX + 21, 0, CIND_CZ + 20],
    [CIND_CX - 9, 14, CIND_CZ - 2, CIND_CX - 21, 8, CIND_CZ + 2, CIND_CX - 27, 0, CIND_CZ + 4],
  ];
  for (const [x0, y0, z0, x1, y1, z1, x2, y2, z2] of roots) {
    drawTube(g, [[x0, y0, z0], [x1, y1, z1], [x2, y2, z2]], 3.8, 1.9, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) =>
      cinderBark(vx, vy, vz, cx, cz, true), { steps: 22, minThick2: true });
  }

  // Sharp jagged dead-ash snag exposing warm ember-lit endgrain
  drawTube(g, [
    [CIND_CX - 11, 29, CIND_CZ - 3],
    [CIND_CX - 22, 39, CIND_CZ - 11],
    [CIND_CX - 26, 47, CIND_CZ - 14],
  ], 2.8, 0.85, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) => {
    if (t > 0.88) return { color: pick(CIND_ENDGRAIN, 0.45 + (t - 0.88) * 3.5), mat: 'endgrain' };
    return cinderBark(vx, vy, vz, cx, cz, false);
  }, { steps: 20, minThick2: false });

  // Staggered sculptural bonsai emberleaf canopy pads (~3.80 x 4.40 x 3.80m)
  const pads = [
    { pts: [[CIND_CX - 7, 38, CIND_CZ + 2], [CIND_CX - 19, 44, CIND_CZ + 20]], pad: [13.5, 5.2, 13.5], seed: 907 },
    { pts: [[CIND_CX - 5, 42, CIND_CZ - 1], [CIND_CX - 19, 53, CIND_CZ - 19]], pad: [13.5, 5.0, 13], seed: 919 },
    { pts: [[CIND_CX + 6, 48, CIND_CZ + 4], [CIND_CX + 20, 51, CIND_CZ + 19]], pad: [13.5, 5.2, 13.5], seed: 929 },
    { pts: [[CIND_CX + 6, 51, CIND_CZ + 2], [CIND_CX + 20, 58, CIND_CZ - 18]], pad: [13.5, 5.2, 13.5], seed: 941 },
    { pts: [[CIND_CX + 1, 61, CIND_CZ - 2], [CIND_CX + 12, 68, CIND_CZ + 16]], pad: [13, 5.0, 12.5], seed: 953 },
    { pts: [[CIND_CX, 63, CIND_CZ - 2], [CIND_CX - 12, 72, CIND_CZ + 4]], pad: [13, 5.2, 12.5], seed: 967 },
    { pts: [[CIND_CX - 2, 70, CIND_CZ], [CIND_CX - 1, 80, CIND_CZ - 1]], pad: [17, 6.8, 16.5], seed: 983 },
  ];

  for (const b of pads) {
    drawTube(g, b.pts, 2.8, 1.5, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) =>
      cinderBark(vx, vy, vz, cx, cz, true), { steps: 18, minThick2: true });
    const tip = b.pts[b.pts.length - 1];
    const [prx, pry, prz] = b.pad;
    stampEmberCanopyPad(g, tip[0], tip[1], tip[2], prx, pry, prz, b.seed);
  }

  return finalizeRareFloraGrid(CINDER_BONSAI_ID, g, opts, 'volcanic_cinder_badlands');
}
