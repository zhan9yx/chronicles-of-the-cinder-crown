/**
 * @file src/content/packs/flora/eco_canopy_clusters/eco_can_alpine_krummholz_dwarf_pine.js
 * BLD-ECO-CANOPY-24 Voxel Builder C05:
 * `eco_can_alpine_krummholz_dwarf_pine` — 林线矮曲风雕雪松丛
 *
 * Wind-sculpted timberline krummholz dwarf pine with twisted prostrate limbs
 * hugging a rocky snow-banked ridge, dense wind-flagged evergreen cushions,
 * a sun-bleached deadwood snag, and wind-carved snow drifts.
 * True scale at voxelSizeMeters: 0.0625 (16 voxels = 1.0 m).
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'eco_can_alpine_krummholz_dwarf_pine';
const VOXEL_SIZE = 0.0625;
const DIM_X = 68; // 4.25 m
const DIM_Y = 48; // 3.00 m
const DIM_Z = 56; // 3.50 m

const CANONICAL_MATERIALS = ['stone', 'soil', 'sand', 'timber', 'endgrain', 'foliage', 'snow'];

const PALETTE = {
  // Foliage: 16 distinct deep alpine juniper/krummholz pine tones
  foliage: [
    0x13241d, // 0 deepest cushion shadow
    0x182d24, // 1 dark juniper underside
    0x1e382c, // 2 shaded dwarf pine
    0x244234, // 3 deep windward green
    0x2b4d3c, // 4 dense interior needle
    0x325845, // 5 classic krummholz green
    0x3a644e, // 6 alpine spruce-pine mid
    0x437057, // 7 lit evergreen pad
    0x4d7c60, // 8 sunlit cushion green
    0x578868, // 9 warm alpine olive-pine
    0x629471, // 10 bright wind-flagged tip
    0x6fa07b, // 11 crisp sunlit sage-pine
    0x3d6361, // 12 glaucous slate-pine accent
    0x4b7471, // 13 frosted blue-green needle
    0x5d8985, // 14 rime-kissed windward tip
    0x78a39e, // 15 pale frost-tipped edge
  ],
  timber: [0x2e231c, 0x3b2d24, 0x48372c, 0x564336, 0x645042, 0x735e4f],
  // Silvered wind-bleached deadwood snag tones
  endgrain: [0x746f68, 0x857f76, 0x969086, 0xa8a197, 0x635d55],
  stone: [0x3b4046, 0x484e55, 0x565d65, 0x656d76, 0x757e87, 0x868f98],
  soil: [0x362a21, 0x43352a, 0x514033],
  sand: [0x7d7a72, 0x8c887f],
  snow: [0xc5d3df, 0xd4e0eb, 0xe2ebf3, 0xeef4f9, 0xf7fafd, 0xffffff],
};

function hash3(x, y, z, seed = 211) {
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

function buildRockySnowRidge(g) {
  const heightMap = new Float32Array(g.dimX * g.dimZ);

  for (let z = 0; z < g.dimZ; z += 1) {
    for (let x = 0; x < g.dimX; x += 1) {
      // Diagonal ridge higher on the windward (-X) side, sloping down toward leeward (+X)
      const dx = (x - 31) / 29.0;
      const dz = (z - 28) / 22.0;
      const dist = Math.hypot(dx * 0.96, dz + Math.sin(dx * 2.2) * 0.12);
      if (dist > 1.02) continue;

      const falloff = Math.pow(clamp(1 - dist, 0, 1), 0.68);
      const windwardLift = clamp((28 - x) / 36, -0.25, 0.55) * 6.5 * falloff;
      const strata = 1.6 * Math.sin(x * 0.18 + z * 0.14) + 1.1 * Math.cos(z * 0.25 - x * 0.11);
      const n = hash3(x, 0, z, 31);
      // Angular rock ledges stepped near top
      const rawH = 1.8 + 8.5 * falloff + windwardLift + strata * falloff + (n - 0.5) * 0.9;
      const h = Math.max(1, Math.round(rawH));
      heightMap[z * g.dimX + x] = h;

      for (let y = 0; y <= h; y += 1) {
        const yn = hash3(x, y, z, 43);
        const isTop = y === h;
        const onWindwardFace = x < 24 && Math.abs(z - 27) < 12;
        const driftWave = Math.sin(x * 0.14 + z * 0.12) * 0.45 + Math.cos(x * 0.09 - z * 0.17) * 0.35;
        const onLeeDrift = x >= 25 && (z < 25 || z > 32 || x > 38);
        const snowMask = driftWave + (onLeeDrift ? 0.52 : -0.08) + (falloff < 0.58 ? 0.22 : -0.1);
        const snowBand = isTop && !onWindwardFace && snowMask > 0.12;
        if (snowBand) {
          const driftThick = (snowMask > 0.62 && x > 30) ? 2 : 1;
          for (let d = 0; d < driftThick; d += 1) {
            const sTone = clamp(1.6 + d * 1.5 + (x < 34 ? 1.1 : 0.4) + driftWave * 0.8 + yn * 0.6, 0, 5);
            setClamped(g, x, y + d, z, pickFrom(PALETTE.snow, sTone), 'snow');
          }
        } else if (isTop && Math.hypot(x - 22, z - 28) < 9 && yn > 0.6) {
          setClamped(g, x, y, z, pickFrom(PALETTE.soil, yn * 2.8), 'soil');
        } else {
          // Layered alpine granite strata
          const stratum = Math.floor((y + Math.sin(x * 0.2) * 1.2) / 3) % 3;
          const stIdx = clamp(1.2 + stratum * 0.8 + (y / 14) * 2.2 + yn * 1.5, 0, 5);
          setClamped(g, x, y, z, pickFrom(PALETTE.stone, stIdx), 'stone');
        }
      }
    }
  }

  // Sculpt sharp granite crag outcrop on windward edge (-X)
  const crags = [
    { x: 16, z: 25, rx: 6.2, ry: 5.5, rz: 6.8 },
    { x: 14, z: 34, rx: 4.8, ry: 3.8, rz: 4.6 },
    { x: 25, z: 16, rx: 5.2, ry: 3.5, rz: 4.4 },
    { x: 47, z: 33, rx: 4.6, ry: 2.8, rz: 4.2 },
  ];
  for (let i = 0; i < crags.length; i += 1) {
    const c = crags[i];
    const base = Math.max(1, Math.round(heightMap[Math.round(c.z) * g.dimX + Math.round(c.x)]) - 2);
    const cy = base + c.ry * 0.42;
    for (let y = Math.max(0, base - 2); y <= Math.ceil(cy + c.ry + 1); y += 1) {
      for (let z = Math.floor(c.z - c.rz - 1); z <= Math.ceil(c.z + c.rz + 1); z += 1) {
        for (let x = Math.floor(c.x - c.rx - 1); x <= Math.ceil(c.x + c.rx + 1); x += 1) {
          const nx = (x - c.x) / c.rx;
          const ny = (y - cy) / c.ry;
          const nz = (z - c.z) / c.rz;
          const edge = 0.16 * Math.sin(x * 0.8 + y * 0.9) + 0.12 * Math.cos(z * 0.7 - x * 0.5);
          if (Math.hypot(nx * 0.95, ny * 1.15, nz) + edge <= 0.96) {
            const n = hash3(x, y, z, 71 + i);
            const shade = clamp(1.0 + ny * 2.5 + (nx < 0 ? -0.4 : 0.9) + n * 1.6, 0, 5);
            setClamped(g, x, y, z, pickFrom(PALETTE.stone, shade), 'stone');
          }
        }
      }
    }
    // Thin snow cap on leeward upper shelf of crag
    for (let z = Math.floor(c.z - c.rz); z <= Math.ceil(c.z + c.rz); z += 1) {
      for (let x = Math.floor(c.x - c.rx); x <= Math.ceil(c.x + c.rx); x += 1) {
        for (let y = Math.ceil(cy + c.ry + 1); y >= base; y -= 1) {
          if (isSolid(g, x, y, z)) {
            if (y >= cy + 1.2 && x > c.x - 1.5 && hash3(x, y, z, 97 + i) > 0.32) {
              setClamped(g, x, y + 1, z, pickFrom(PALETTE.snow, 2 + hash3(x, y, z, 99) * 3), 'snow');
            }
            break;
          }
        }
      }
    }
  }

  return heightMap;
}

function buildLimb(g, pts, rStart, rEnd, mat = 'timber', pal = PALETTE.timber, seed = 17) {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const u0 = (i - 1) / (pts.length - 1);
    const u1 = i / (pts.length - 1);
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.5));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const cx = a[0] + (b[0] - a[0]) * t;
      const cy = a[1] + (b[1] - a[1]) * t;
      const cz = a[2] + (b[2] - a[2]) * t;
      const r = rStart + (rEnd - rStart) * (u0 + (u1 - u0) * t);
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy += 1) {
        for (let dz = -ri; dz <= ri; dz += 1) {
          for (let dx = -ri; dx <= ri; dx += 1) {
            if (Math.hypot(dx, dy, dz) <= r + 0.12) {
              const n = hash3(Math.round(cx + dx), Math.round(cy + dy), Math.round(cz + dz), seed);
              const shade = clamp(0.8 + (dy / Math.max(1, ri)) * 1.4 + n * 2.6, 0, pal.length - 1);
              setClamped(g, cx + dx, cy + dy, cz + dz, pickFrom(pal, shade), mat);
            }
          }
        }
      }
    }
  }
}

function buildWindFlaggedCushion(g, cx, cy, cz, rx, ry, rz, seed, snowAmt = 0.55) {
  for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y += 1) {
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 2); x += 1) {
        // Skew upper needles leeward (+X) for wind-flagged timberline silhouette
        const yOff = y - cy;
        const skewX = x - cx - yOff * 0.55;
        const nx = skewX / rx;
        const ny = yOff / ry;
        const nz = (z - cz) / rz;
        // Flat-topped sculpted pad
        const flatTop = ny > 0 ? ny * 1.32 : ny * 0.92;
        const ruffle = 0.16 * Math.sin(x * 0.85 + z * 0.65 + seed) + 0.11 * Math.cos(x * 0.55 - z * 0.95);
        const d = Math.hypot(nx, flatTop, nz) + ruffle;
        if (d <= 0.98) {
          const n = hash3(x, y, z, seed + 53);
          const glaucous = (nx < -0.25 && n > 0.58);
          if (glaucous) {
            const gi = clamp(12 + (ny > 0 ? 2 : 0) + n * 1.5, 12, 15);
            setClamped(g, x, y, z, pickFrom(PALETTE.foliage, gi), 'foliage');
          } else {
            const sun = clamp((ny + 1) * 0.45 + (nx * 0.2) + 0.2, 0, 1);
            const fi = clamp(0.8 + sun * 9.5 + n * 2.4, 0, 11);
            setClamped(g, x, y, z, pickFrom(PALETTE.foliage, fi), 'foliage');
          }
        }
      }
    }
  }

  // Sculpted cohesive snow pillow resting directly on top of wind-flagged cushion
  for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
    for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 2); x += 1) {
      const wave = 0.5 + 0.5 * Math.sin((x - cx) * 0.28 + (z - cz) * 0.24 + seed * 0.37);
      const radial = Math.hypot((x - cx) / rx, (z - cz) / rz);
      const leePref = x >= cx - rx * 0.25 ? snowAmt : snowAmt * 0.42;
      const capScore = wave * 0.65 + (1 - radial) * 0.55 - (1 - leePref) * 0.65;
      if (capScore < 0.28) continue;
      for (let y = Math.ceil(cy + ry + 1); y >= Math.floor(cy - 1); y -= 1) {
        if (isSolid(g, x, y, z) && !isSolid(g, x, y + 1, z)) {
          const depth = (capScore > 0.66 && radial < 0.65) ? 2 : 1;
          for (let d = 1; d <= depth; d += 1) {
            const n = hash3(x, y, z, seed + 149);
            const si = clamp(1.8 + d * 1.4 + (x < cx ? 1.0 : 0.3) + n * 0.6, 0, 5);
            setClamped(g, x, y + d, z, pickFrom(PALETTE.snow, si), 'snow');
          }
          break;
        }
      }
    }
  }
}

export function build(opts = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = [...CANONICAL_MATERIALS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, idx) => [k, idx + 1]));

  const heightMap = buildRockySnowRidge(g);
  const groundAt = (x, z) => Math.max(2, Math.round(heightMap[clamp(Math.round(z), 0, DIM_Z - 1) * DIM_X + clamp(Math.round(x), 0, DIM_X - 1)]));

  // Root anchor on windward rock ridge
  const rx = 21;
  const rz = 27;
  const ry = groundAt(rx, rz);

  // Flared gripping roots over the rock crag
  strand(g, [[rx, ry + 2, rz], [rx - 5, ry + 1, rz - 4], [rx - 8, ry - 2, rz - 6]], () => PALETTE.timber[1], 1.1, 'timber');
  strand(g, [[rx, ry + 2, rz], [rx - 6, ry, rz + 4], [rx - 9, ry - 2, rz + 7]], () => PALETTE.timber[2], 1.0, 'timber');
  strand(g, [[rx, ry + 2, rz], [rx + 3, ry - 1, rz - 6], [rx + 5, ry - 3, rz - 9]], () => PALETTE.timber[0], 0.9, 'timber');

  // Main prostrate gnarled krummholz trunk sweeping leeward (+X)
  buildLimb(
    g,
    [
      [rx, ry - 2, rz],
      [rx + 2, ry + 5, rz - 1],
      [rx + 8, ry + 8, rz - 3],
      [rx + 16, ry + 10, rz - 1],
      [rx + 25, ry + 14, rz + 2],
      [rx + 31, ry + 18, rz + 1],
    ],
    2.6,
    1.1,
    'timber',
    PALETTE.timber,
    11,
  );

  // Secondary sprawling lower limb curving forward (+Z/+X)
  buildLimb(
    g,
    [
      [rx + 6, ry + 6, rz - 1],
      [rx + 11, ry + 4, rz + 6],
      [rx + 19, ry + 5, rz + 11],
      [rx + 26, ry + 9, rz + 12],
    ],
    1.8,
    0.85,
    'timber',
    PALETTE.timber,
    29,
  );

  // Third twisted back limb hugging the lee slope (-Z/+X)
  buildLimb(
    g,
    [
      [rx + 9, ry + 8, rz - 2],
      [rx + 14, ry + 9, rz - 8],
      [rx + 22, ry + 11, rz - 11],
      [rx + 29, ry + 13, rz - 9],
    ],
    1.6,
    0.8,
    'timber',
    PALETTE.timber,
    47,
  );

  // Dramatic wind-scoured silvered deadwood snag rising windward
  buildLimb(
    g,
    [
      [rx + 2, ry + 5, rz - 1],
      [rx - 1, ry + 12, rz - 2],
      [rx - 4, ry + 19, rz + 1],
      [rx - 2, ry + 24, rz + 2],
    ],
    1.5,
    0.55,
    'endgrain',
    PALETTE.endgrain,
    67,
  );
  // Forked bleached twig on snag
  buildLimb(
    g,
    [
      [rx - 2, ry + 14, rz - 1],
      [rx - 6, ry + 18, rz - 4],
      [rx - 5, ry + 21, rz - 5],
    ],
    0.9,
    0.45,
    'endgrain',
    PALETTE.endgrain,
    73,
  );

  // Dense wind-flagged evergreen cushions layered across the twisted frame
  buildWindFlaggedCushion(g, 33, ry + 12, 27, 9.5, 4.4, 7.6, 101, 0.58); // main center pad
  buildWindFlaggedCushion(g, 48, ry + 16, 28, 9.0, 4.0, 6.8, 131, 0.52); // leeward crest pad
  buildWindFlaggedCushion(g, 52, ry + 19, 27, 6.8, 3.2, 5.2, 157, 0.45); // upper pennant flag
  buildWindFlaggedCushion(g, 42, ry + 9, 38, 8.2, 3.6, 6.4, 179, 0.62);  // lower front skirt pad
  buildWindFlaggedCushion(g, 29, ry + 8, 33, 6.6, 3.1, 5.4, 193, 0.50);  // mid-front cushion
  buildWindFlaggedCushion(g, 44, ry + 12, 17, 7.8, 3.5, 5.8, 223, 0.60); // rear ridge cushion
  buildWindFlaggedCushion(g, 33, ry + 10, 19, 5.8, 2.8, 4.8, 241, 0.55); // upper rear pad
  buildWindFlaggedCushion(g, 24, ry + 9, 26, 4.8, 2.5, 4.4, 263, 0.42);  // windward buttress tuft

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
  name: 'Alpine Krummholz Dwarf Pine',
  nameZh: '林线矮曲风雕雪松丛',
  category: 'flora',
  subGroup: 'snow_canopy',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
});

export default entry;
