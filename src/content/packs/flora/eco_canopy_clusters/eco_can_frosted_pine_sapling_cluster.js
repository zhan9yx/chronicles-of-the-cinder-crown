/**
 * @file src/content/packs/flora/eco_canopy_clusters/eco_can_frosted_pine_sapling_cluster.js
 * BLD-ECO-CANOPY-24 Voxel Builder C05:
 * `eco_can_frosted_pine_sapling_cluster` — 霜雪覆盖高山小松丛
 *
 * Trio of young alpine pines rooted in a snow-dusted scree mound (stone/snow/soil),
 * with rime-frosted blue-green needle tiers and wind-drifted snow pockets.
 * True scale at voxelSizeMeters: 0.0625 (16 voxels = 1.0 m).
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'eco_can_frosted_pine_sapling_cluster';
const VOXEL_SIZE = 0.0625;
const DIM_X = 60; // 3.75 m
const DIM_Y = 68; // 4.25 m
const DIM_Z = 56; // 3.50 m

const CANONICAL_MATERIALS = ['stone', 'soil', 'sand', 'timber', 'endgrain', 'foliage', 'snow'];

const PALETTE = {
  // Foliage: 16 distinct sunlit-to-shaded blue-green & rime-frosted spruce tones
  foliage: [
    0x132628, // 0 deep shadowed pine interior
    0x173031, // 1 dark spruce underside
    0x1d3b3c, // 2 shaded blue-spruce
    0x214443, // 3 deep alpine needle
    0x264e4a, // 4 lower bough mid-dark
    0x2c5a55, // 5 classic mountain pine
    0x33655f, // 6 spruce midtone
    0x3b716a, // 7 lit blue-green needle
    0x447d75, // 8 sunlit alpine spruce
    0x4e8980, // 9 crisp glaucous needle
    0x59968c, // 10 frosted sage-teal
    0x66a399, // 11 rime-dusted mid-tip
    0x76b0a6, // 12 pale glaucous frost tip
    0x89bdb4, // 13 sunlit frosty tip
    0x9fcac3, // 14 bright rime-edge needle
    0xb8dad5, // 15 ice-kissed outer tip
  ],
  timber: [0x2f2119, 0x3b2a20, 0x473326, 0x543d2d, 0x614735, 0x6d523f],
  endgrain: [0x593a28, 0x6b4730, 0x7d553a, 0x4a2f20],
  stone: [0x3d4349, 0x4a5158, 0x575f67, 0x656e77, 0x747d86, 0x848e97],
  soil: [0x332820, 0x3f3127, 0x4b3b2f, 0x574538],
  sand: [0x787670, 0x86847d, 0x94918a],
  snow: [0xc6d4e0, 0xd4e0ea, 0xe1eaf2, 0xedf3f8, 0xf6f9fc, 0xffffff],
};

function hash3(x, y, z, seed = 101) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function pickFrom(arr, idx) {
  return arr[clamp(Math.round(idx), 0, arr.length - 1)];
}

function setClamped(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

function isSolid(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return false;
  return g.get(ix, iy, iz) !== 0;
}

function makeScreeMound(g) {
  const cx = 30;
  const cz = 28;
  const heightMap = new Float32Array(g.dimX * g.dimZ);

  for (let z = 0; z < g.dimZ; z += 1) {
    for (let x = 0; x < g.dimX; x += 1) {
      const dx = (x - cx) / 24.5;
      const dz = (z - cz) / 22.0;
      const dist = Math.hypot(dx, dz);
      const ridge = 0.22 * Math.sin(x * 0.16 + z * 0.09) + 0.16 * Math.cos(x * 0.11 - z * 0.19);
      const ang = Math.atan2(dz, dx);
      const lobe = 1 + 0.11 * Math.sin(ang * 3 + 0.5) + 0.07 * Math.cos(ang * 5 - 0.8);
      const rNorm = dist / lobe;
      if (rNorm >= 1.02) continue;

      const slope = Math.pow(clamp(1 - rNorm, 0, 1), 0.72);
      const jitter = (hash3(x, 0, z, 19) - 0.5) * 0.9;
      const h = Math.max(1, Math.round(1.4 + 8.6 * slope + ridge * 2.2 + jitter * slope));
      heightMap[z * g.dimX + x] = h;

      for (let y = 0; y <= h; y += 1) {
        const n = hash3(x, y, z, 37);
        const isTop = y === h;
        const isNearTop = y >= h - 1;
        // Windward snow drifts on top, stone scree core underneath, soil pockets under pines
        const distCenter = Math.hypot(x - 29, z - 27);
        const rockExposed = (dx > 0.28 && dz > 0.22 && n > 0.35) || (Math.sin(x * 0.33 + z * 0.27) > 0.68 && y > 1);
        if (isTop && !rockExposed && (slope > 0.18 || n > 0.42)) {
          const sun = clamp((x - cx) / 30 + (cx - z) / 40 + 0.55, 0, 1);
          const si = 1 + sun * 3.5 + n * 1.3;
          setClamped(g, x, y, z, pickFrom(PALETTE.snow, si), 'snow');
        } else if (isNearTop && distCenter < 11 && n > 0.62) {
          setClamped(g, x, y, z, pickFrom(PALETTE.soil, n * 3.9), 'soil');
        } else if (y === 0 && n > 0.84) {
          setClamped(g, x, y, z, pickFrom(PALETTE.sand, n * 2.9), 'sand');
        } else {
          const stIdx = clamp((y / 9) * 3.5 + n * 2.4 + (x > cx ? 0.5 : -0.3), 0, 5);
          setClamped(g, x, y, z, pickFrom(PALETTE.stone, stIdx), 'stone');
        }
      }
    }
  }

  // Add angular scree boulders anchored directly into the mound
  const boulders = [
    { x: 18, z: 33, rx: 4.6, ry: 3.1, rz: 3.8, snowCap: true },
    { x: 42, z: 22, rx: 5.0, ry: 3.6, rz: 4.2, snowCap: true },
    { x: 35, z: 39, rx: 3.8, ry: 2.5, rz: 3.2, snowCap: false },
    { x: 24, z: 16, rx: 4.2, ry: 2.8, rz: 3.5, snowCap: true },
    { x: 46, z: 33, rx: 3.3, ry: 2.2, rz: 2.9, snowCap: true },
  ];
  for (let i = 0; i < boulders.length; i += 1) {
    const b = boulders[i];
    const base = Math.max(1, Math.round(heightMap[Math.round(b.z) * g.dimX + Math.round(b.x)]) - 1);
    const cy = base + b.ry * 0.45;
    for (let y = Math.max(0, Math.floor(base - 2)); y <= Math.ceil(cy + b.ry + 1.2); y += 1) {
      for (let z = Math.floor(b.z - b.rz - 1); z <= Math.ceil(b.z + b.rz + 1); z += 1) {
        for (let x = Math.floor(b.x - b.rx - 1); x <= Math.ceil(b.x + b.rx + 1); x += 1) {
          const nx = (x - b.x) / b.rx;
          const ny = (y - cy) / b.ry;
          const nz = (z - b.z) / b.rz;
          const facet = 0.14 * Math.sin(x * 0.9 + y * 0.7 + i) + 0.1 * Math.cos(z * 0.8 - y * 0.6);
          const d = Math.hypot(nx, ny * 1.1, nz) + facet;
          if (d <= 0.96) {
            const n = hash3(x, y, z, 55 + i);
            const shade = clamp(1.2 + ny * 2.4 + nx * 0.9 + n * 1.5, 0, 5);
            setClamped(g, x, y, z, pickFrom(PALETTE.stone, shade), 'stone');
          }
        }
      }
    }
    if (b.snowCap) {
      for (let z = Math.floor(b.z - b.rz); z <= Math.ceil(b.z + b.rz); z += 1) {
        for (let x = Math.floor(b.x - b.rx); x <= Math.ceil(b.x + b.rx); x += 1) {
          for (let y = Math.ceil(cy + b.ry + 1); y >= Math.floor(base); y -= 1) {
            if (isSolid(g, x, y, z)) {
              const nx = (x - b.x) / b.rx;
              const nz = (z - b.z) / b.rz;
              if (y >= cy + 0.3 && Math.hypot(nx, nz) < 0.78 && hash3(x, y, z, 88 + i) > 0.25) {
                const si = clamp(2.5 + (nx < 0 ? 1.5 : 0.4) + hash3(x, y, z, 91) * 1.8, 0, 5);
                setClamped(g, x, y + 1, z, pickFrom(PALETTE.snow, si), 'snow');
              }
              break;
            }
          }
        }
      }
    }
  }

  return heightMap;
}

function buildPineSapling(g, cfg) {
  const {
    baseX,
    baseZ,
    baseY,
    height,
    maxRadius,
    leanX,
    leanZ,
    whorls,
    trunkRadius,
    seed,
    addCones,
  } = cfg;

  const trunkPts = [];
  const segs = 10;
  for (let i = 0; i <= segs; i += 1) {
    const t = i / segs;
    const x = baseX + leanX * t * t + Math.sin(t * Math.PI * 1.6 + seed) * 0.45;
    const z = baseZ + leanZ * t * t + Math.cos(t * Math.PI * 1.3 + seed) * 0.38;
    const y = baseY - 2 + (height + 2) * t;
    trunkPts.push([x, y, z, t]);
  }

  // Root collar flares anchored deep into scree mound
  for (let r = 0; r < 4; r += 1) {
    const ang = (r / 4) * Math.PI * 2 + seed * 0.7;
    const rx0 = baseX + Math.cos(ang) * (trunkRadius + 0.5);
    const rz0 = baseZ + Math.sin(ang) * (trunkRadius + 0.5);
    const rx1 = baseX + Math.cos(ang) * (trunkRadius + 3.4);
    const rz1 = baseZ + Math.sin(ang) * (trunkRadius + 3.4);
    strand(g, [[rx0, baseY + 2.5, rz0], [rx1, baseY - 1.5, rz1]], (x, y, z) => pickFrom(PALETTE.timber, hash3(x, y, z, seed + 7) * 4.5), 0.75, 'timber');
  }

  // Tapered bark trunk
  for (let i = 0; i < trunkPts.length; i += 1) {
    const [px, py, pz, t] = trunkPts[i];
    const r = Math.max(0.55, trunkRadius * (1 - t * 0.78));
    if (i > 0) {
      const [ox, oy, oz] = trunkPts[i - 1];
      const steps = Math.max(2, Math.ceil(Math.hypot(px - ox, py - oy, pz - oz) * 1.4));
      for (let s = 0; s <= steps; s += 1) {
        const u = s / steps;
        const cx = ox + (px - ox) * u;
        const cy = oy + (py - oy) * u;
        const cz = oz + (pz - oz) * u;
        const cr = Math.max(0.55, trunkRadius * (1 - (trunkPts[i - 1][3] + (t - trunkPts[i - 1][3]) * u) * 0.78));
        const ri = Math.ceil(cr);
        for (let dz = -ri; dz <= ri; dz += 1) {
          for (let dx = -ri; dx <= ri; dx += 1) {
            if (Math.hypot(dx, dz) <= cr + 0.15) {
              const n = hash3(Math.round(cx + dx), Math.round(cy), Math.round(cz + dz), seed + 11);
              const barkTone = clamp(1.0 + (dx > 0 ? 1.0 : -0.4) + (n * 3.0), 0, 5);
              setClamped(g, cx + dx, cy, cz + dz, pickFrom(PALETTE.timber, barkTone), 'timber');
            }
          }
        }
      }
    }
  }

  // Helper to get trunk center at normalized height t
  const trunkAt = (tRaw) => {
    const t = clamp(tRaw, 0, 1);
    const x = baseX + leanX * t * t + Math.sin(t * Math.PI * 1.6 + seed) * 0.45;
    const z = baseZ + leanZ * t * t + Math.cos(t * Math.PI * 1.3 + seed) * 0.38;
    const y = baseY + height * t;
    return [x, y, z];
  };

  // Layered needle whorls with drooping boughs and asymmetric wind-drifted snow pockets
  for (let w = 0; w < whorls; w += 1) {
    const frac = w / Math.max(1, whorls - 1);
    const tJitter = (hash3(w, seed, 5, 19) - 0.5) * 0.055;
    const t = clamp(0.18 + frac * 0.76 + tJitter, 0.16, 0.94);
    const [tx, ty, tz] = trunkAt(t);
    const tierJitter = 0.88 + 0.24 * hash3(w, 3, seed, 23);
    const tierRadius = maxRadius * Math.pow(1 - frac * 0.82, 0.88) * tierJitter;
    const branchCount = Math.max(4, Math.round(7 - frac * 3.0));
    const phase = w * 1.18 + seed * 1.7 + (hash3(w, seed, 2, 11) - 0.5) * 0.5;

    // Dense inner needle collar connecting boughs seamlessly to trunk
    const collarR = Math.max(1.3, tierRadius * 0.28);
    for (let dy = -1; dy <= 2; dy += 1) {
      for (let dz = -Math.ceil(collarR); dz <= Math.ceil(collarR); dz += 1) {
        for (let dx = -Math.ceil(collarR); dx <= Math.ceil(collarR); dx += 1) {
          if (Math.hypot(dx, dz) <= collarR - Math.abs(dy) * 0.35) {
            const n = hash3(Math.round(tx + dx), Math.round(ty + dy), Math.round(tz + dz), seed + 29);
            const fi = clamp(1.2 + dy * 1.8 + n * 2.5, 0, 7);
            setClamped(g, tx + dx, ty + dy, tz + dz, pickFrom(PALETTE.foliage, fi), 'foliage');
          }
        }
      }
    }

    for (let b = 0; b < branchCount; b += 1) {
      // Occasional shorter/wind-pruned bough gap to break cone symmetry
      const bRand = hash3(w, b, 7, seed + 17);
      if (w > 0 && w < whorls - 1 && bRand < 0.14) continue;

      const ang = phase + (b / branchCount) * Math.PI * 2 + (hash3(w, b, 0, seed) - 0.5) * 0.45;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      // Slight leeward sweep (+X/-Z)
      const windLen = cosA > 0.2 ? 1.10 : 0.90;
      const bLen = tierRadius * windLen * (0.72 + 0.44 * hash3(b, w, 1, seed));
      const droop = ((1 - frac) * 3.4 + 0.8) * (0.8 + 0.45 * hash3(b, w, 4, seed));
      const yOff = (hash3(b, w, 9, seed) - 0.5) * 1.6;
      const bty = ty + yOff;

      // Build wooden bough spine
      const tipX = tx + cosA * bLen;
      const tipY = bty - droop;
      const tipZ = tz + sinA * bLen;
      const midX = tx + cosA * (bLen * 0.55);
      const midY = bty - droop * 0.42;
      const midZ = tz + sinA * (bLen * 0.55);
      strand(g, [[tx, bty, tz], [midX, midY, midZ], [tipX, tipY + 0.5, tipZ]], (x, y, z) => pickFrom(PALETTE.timber, hash3(x, y, z, seed + 3) * 4), 0, 'timber');

      // Sculpt feathery needle fan along the bough
      const steps = Math.max(4, Math.ceil(bLen * 1.35));
      for (let s = 1; s <= steps; s += 1) {
        const u = s / steps;
        const bx = tx + cosA * bLen * u;
        const bz = tz + sinA * bLen * u;
        const by = bty - droop * (u * u * 0.95) + (u > 0.70 ? (u - 0.70) * 2.4 : 0);
        const halfWidth = Math.max(1.0, (1.5 + bLen * 0.36) * Math.sin(clamp(u, 0.08, 0.96) * Math.PI));
        const thick = Math.max(1.1, (1.6 - u * 0.55) + (1 - frac) * 0.75);

        const perpX = -sinA;
        const perpZ = cosA;
        const iw = Math.ceil(halfWidth);
        const it = Math.ceil(thick);

        for (let p = -iw; p <= iw; p += 1) {
          for (let q = -it; q <= Math.ceil(thick * 0.9); q += 1) {
            const pNorm = Math.abs(p) / Math.max(0.5, halfWidth);
            const qNorm = q / Math.max(0.6, thick);
            const rad = Math.hypot(pNorm, qNorm * 0.95);
            const nx = bx + perpX * p;
            const nz = bz + perpZ * p;
            const ny = by + q - pNorm * 0.65;
            const n = hash3(Math.round(nx), Math.round(ny), Math.round(nz), seed + 61);
            if (rad <= 1.0 + (n - 0.5) * 0.28) {
              // Sunlit top & outer frost tips, deep blue-green interior
              const sun = clamp((q + it) / (it * 2) * 0.55 + u * 0.35 + (cosA * 0.15 - sinA * 0.1), 0, 1);
              const fIdx = clamp(1.0 + sun * 10.5 + frac * 1.6 + n * 2.8, 0, 15);
              setClamped(g, nx, ny, nz, pickFrom(PALETTE.foliage, fIdx), 'foliage');
            }
          }
        }
      }

      // Asymmetric wind-drifted snow pockets (break horizontal striping)
      const branchSnowChance = (cosA < 0.2 ? 0.85 : 0.45) * (0.65 + 0.55 * hash3(w, b, 13, seed));
      if (branchSnowChance < 0.42) continue;

      for (let s = 1; s <= steps; s += 1) {
        const u = s / steps;
        if (u < 0.18 || u > 0.92) continue;
        const bx = tx + cosA * bLen * u;
        const bz = tz + sinA * bLen * u;
        const by = bty - droop * (u * u * 0.95) + (u > 0.70 ? (u - 0.70) * 2.4 : 0);
        const snowHalfW = Math.max(0.6, (0.85 + bLen * 0.22) * Math.sin(clamp(u, 0.12, 0.95) * Math.PI));
        const perpX = -sinA;
        const perpZ = cosA;

        for (let p = -Math.ceil(snowHalfW); p <= Math.ceil(snowHalfW); p += 1) {
          const sx = Math.round(bx + perpX * p);
          const sz = Math.round(bz + perpZ * p);
          const n = hash3(sx, Math.round(by), sz, seed + 131);
          // Cohesive patchy clusters using 3D sine wave so snow breaks into natural pockets
          const driftPatch = 0.5 + 0.5 * Math.sin(sx * 0.34 + sz * 0.29 + Math.round(by) * 0.21 + seed * 0.3);
          const windBias = cosA < 0.2 ? 0.72 : 0.38;
          const threshold = 1.0 - windBias * driftPatch - (1 - Math.abs(p) / Math.max(1, snowHalfW)) * 0.26;
          if (n > threshold && driftPatch > 0.30) {
            // Find topmost foliage cell at (sx, sz) near this bough height
            for (let sy = Math.round(by + 3); sy >= Math.round(by - 2); sy -= 1) {
              if (isSolid(g, sx, sy, sz) && !isSolid(g, sx, sy + 1, sz)) {
                const depth = (n > 0.72 && driftPatch > 0.58 && Math.abs(p) < snowHalfW * 0.55) ? 2 : 1;
                for (let d = 1; d <= depth; d += 1) {
                  const sTone = clamp(1.5 + d * 1.4 + (sx < tx ? 1.2 : 0.3) + n * 1.0, 0, 5);
                  setClamped(g, sx, sy + d, sz, pickFrom(PALETTE.snow, sTone), 'snow');
                }
                break;
              }
            }
          }
        }
      }

      // Small russet pinecones tucked beneath the lower whorls of the hero pine
      if (addCones && w < 2 && b % 2 === 0) {
        const cx = tx + cosA * (bLen * 0.48);
        const cz = tz + sinA * (bLen * 0.48);
        const cy = ty - droop * 0.35 - 1;
        setClamped(g, cx, cy, cz, PALETTE.endgrain[1], 'endgrain');
        setClamped(g, cx, cy - 1, cz, PALETTE.endgrain[0], 'endgrain');
      }
    }
  }

  // Tapered rime-frosted spire leader at the crown
  const [topX, topY, topZ] = trunkAt(0.96);
  for (let i = 0; i <= 6; i += 1) {
    const sy = topY + i;
    const r = i < 2 ? 1.6 : i < 4 ? 1.1 : 0.6;
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          const n = hash3(Math.round(topX + dx), Math.round(sy), Math.round(topZ + dz), seed + 201);
          const tone = clamp(6.5 + i * 1.4 + n * 2.5, 0, 15);
          setClamped(g, topX + dx, sy, topZ + dz, pickFrom(PALETTE.foliage, tone), 'foliage');
        }
      }
    }
  }
  setClamped(g, topX, topY + 7, topZ, PALETTE.snow[4], 'snow');
  setClamped(g, topX, topY + 6, topZ + 1, PALETTE.snow[2], 'snow');
}

export function build(opts = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = [...CANONICAL_MATERIALS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, idx) => [k, idx + 1]));

  const heightMap = makeScreeMound(g);
  const groundAt = (x, z) => Math.max(2, Math.round(heightMap[clamp(Math.round(z), 0, DIM_Z - 1) * DIM_X + clamp(Math.round(x), 0, DIM_X - 1)]));

  // 1. Hero alpine pine (tallest, center-back, slight wind lean)
  buildPineSapling(g, {
    baseX: 30,
    baseZ: 24,
    baseY: groundAt(30, 24),
    height: 46, // ~3.55 m total from y=0 with crown spire
    maxRadius: 14.5,
    leanX: 2.2,
    leanZ: -1.1,
    whorls: 7,
    trunkRadius: 2.1,
    seed: 13,
    addCones: true,
  });

  // 2. Secondary alpine pine (front-left)
  buildPineSapling(g, {
    baseX: 19,
    baseZ: 31,
    baseY: groundAt(19, 31),
    height: 31,
    maxRadius: 10.8,
    leanX: -1.4,
    leanZ: 1.0,
    whorls: 5,
    trunkRadius: 1.5,
    seed: 41,
    addCones: false,
  });

  // 3. Youngest pine sapling (front-right)
  buildPineSapling(g, {
    baseX: 41,
    baseZ: 33,
    baseY: groundAt(41, 33),
    height: 21,
    maxRadius: 8.2,
    leanX: 1.2,
    leanZ: 0.9,
    whorls: 4,
    trunkRadius: 1.2,
    seed: 73,
    addCones: false,
  });

  g.pruneFloatingVoxels();

  const handle = finish(ITEM_ID, g, opts, {
    category: 'flora',
    subGroup: 'snow_canopy',
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
  return handle;
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: 'Frosted Pine Sapling Cluster',
  nameZh: '霜雪覆盖高山小松丛',
  category: 'flora',
  subGroup: 'snow_canopy',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
});

export default entry;
