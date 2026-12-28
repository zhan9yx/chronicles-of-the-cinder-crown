/**
 * @file src/content/packs/flora/enchanted_gardens_and_orchards/gardensB.js
 * Pure-data voxel sculptors for the final two enchanted garden & oasis
 * botanical centerpieces (`pack_enchanted_gardens_and_orchards`):
 *   4. `flr_desert_date_palm_oasis_cluster` (~4.40 x 5.40 x 4.20m, vs = 0.05m)
 *   5. `flr_abbey_medicinal_herb_planter_bed` (~3.60 x 1.80 x 2.80m, vs = 0.04m)
 *
 * Zero Three.js imports, zero static fluids, zero fallback material defaults,
 * grounded cleanly at y = 0 with rawPruned === 0 at both LOD0 and LOD1.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  bridgeLine,
  clamp,
  drawTube,
  evalCatmullRom,
  finalizeGardenGrid,
  findSurfaceY,
  hash2,
  hash3,
  pick,
  safeSet,
  stampBlossomCluster,
  stampEllipsoid,
  stampFoliageCloud,
} from './gardensA.js';

// ============================================================================
// 4. flr_desert_date_palm_oasis_cluster (~4.40 x 5.40 x 4.20m, VS = 0.05)
// ============================================================================

export const DATE_PALM_ID = 'flr_desert_date_palm_oasis_cluster';
const PALM_VS = 0.05;
const PALM_DX = 96;
const PALM_DY = 114;
const PALM_DZ = 92;
const PALM_CX = 48;
const PALM_CZ = 46;
const PALM_MATS = ['stone', 'ashlar', 'sand', 'soil', 'timber', 'endgrain', 'foliage', 'glaze'];

const PALM_SAND = [0xb9854c, 0xcf9b5c, 0xe2b472, 0xefca8b];
const PALM_ROCK = [0x6d3e24, 0x89502e, 0xa86538, 0xc57f49, 0xdc9a5e];
const PALM_ASHLAR = [0x824c2c, 0xa06138, 0xbd7945, 0xd49457];
const PALM_SOIL = [0x422d1e, 0x573c26, 0x6b4b30];
const PALM_BARK = [0x4f3827, 0x664932, 0x7e5b3f, 0x97704e, 0xb08660];
const PALM_SCAR = [0x6f4d30, 0x8e6641, 0xac8055];
const PALM_FROND = [
  0x1d4027, // 0 cool desert palm shadow
  0x2b5830, // 1 deep oasis green
  0x3d7236, // 2 rich date-palm frond
  0x538d3c, // 3 sunlit mid emerald
  0x6ea643, // 4 warm olive-green
  0x8dbd4d, // 5 desert sunlit blade tip
  0xafd05e, // 6 golden-sage outer highlight
];
const PALM_DATE = [0x8e4c14, 0xb6691b, 0xd98a25, 0xf0af34, 0xfbd056];
const PALM_AGAVE = [0x194439, 0x245c4b, 0x34775e, 0x4b9474, 0x67b08c];
const PALM_AGAVE_TIP = [0x8c3424, 0xb54b2c];
const PALM_SCRUB = [0x7e8a42, 0x9ca64f, 0xb8bd60];

function buildOasisSandstoneBase(g) {
  // Warm wind-rippled golden dune apron cradling ochre sandstone boulders (zero static water!)
  for (let z = 6; z < PALM_DZ - 6; z += 1) {
    for (let x = 6; x < PALM_DX - 6; x += 1) {
      const nx = (x - PALM_CX) / 39.5;
      const nz = (z - PALM_CZ) / 37.5;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 3 + 0.4) * 0.1 + Math.cos(ang * 5 - 0.8) * 0.06;
      const d2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (d2 > 0.96) continue;
      const edge = clamp(1 - d2 / 0.96, 0, 1);
      const h = Math.max(2, Math.round(2.4 + Math.pow(edge, 0.52) * 5.4));
      const q = hash2(Math.floor(x / 4), Math.floor(z / 4), 601);
      const rCenter = Math.hypot(x - (PALM_CX - 1), z - (PALM_CZ - 1));

      for (let y = 0; y <= h; y += 1) {
        if (y === 0) {
          g.set(x, y, z, pick(PALM_ROCK, clamp(0.45 + q * 0.35, 0, 0.99)), 'stone');
        } else if (y === h && rCenter < 11.5) {
          g.set(x, y, z, pick(PALM_SOIL, clamp(0.28 + q * 0.55, 0, 0.99)), 'soil');
        } else {
          // Thick golden sand flanks eliminate harsh brown contour stripes
          const rippleTone = Math.sin(x * 0.22 + z * 0.16) * 0.1;
          const isStrataRock = y === h && edge > 0.45 && q < 0.22;
          g.set(
            x,
            y,
            z,
            pick(isStrataRock ? PALM_ASHLAR : PALM_SAND, clamp(0.36 + (y / 8) * 0.22 + rippleTone + q * 0.26, 0, 0.99)),
            isStrataRock ? 'ashlar' : 'sand'
          );
        }
      }
    }
  }

  // Larger terraced warm ochre sandstone boulders anchoring the triple palm bole
  const boulders = [
    [PALM_CX - 16, 6, PALM_CZ + 12, 10.5, 6.8, 9.2, 607],
    [PALM_CX + 17, 7, PALM_CZ - 9, 11.5, 7.6, 10.0, 613],
    [PALM_CX + 7, 5, PALM_CZ + 16, 8.6, 5.6, 7.4, 619],
    [PALM_CX - 13, 5, PALM_CZ - 15, 9.0, 5.8, 7.8, 631],
  ];
  for (const [bx, by, bz, rx, ry, rz, seed] of boulders) {
    stampEllipsoid(g, bx, by, bz, rx, ry, rz, (vx, vy, vz, nx, ny) => {
      const strata = Math.sin(vy * 0.45 + vx * 0.06);
      const q = hash3(Math.floor(vx / 3), Math.floor(vy / 3), Math.floor(vz / 3), seed);
      if (strata > 0.25) {
        return { color: pick(PALM_ASHLAR, clamp(0.38 + ny * 0.28 + q * 0.28, 0, 0.99)), mat: 'ashlar' };
      }
      return { color: pick(PALM_ROCK, clamp(0.34 + ny * 0.32 + q * 0.26, 0, 0.99)), mat: 'stone' };
    });
  }
}

function addDesertAgave(g, ax, az, scale, seed) {
  const baseY = findSurfaceY(g, ax, az, 16, 3);
  // Central solid succulent heart grounded cleanly into dune sand/boulder flank
  stampEllipsoid(g, ax, baseY + 1, az, 2.5 * scale, 2.8 * scale, 2.5 * scale, (vx, vy, vz, nx, ny, nz, d2) => {
    if (d2 > 0.95) return null;
    return { color: pick(PALM_AGAVE, clamp(0.35 + ny * 0.4, 0, 0.99)), mat: 'foliage' };
  });
  const rings = [
    { count: 6, len: 5.8 * scale, lift: 5.8 * scale, r0: 1.7 },
    { count: 8, len: 9.0 * scale, lift: 3.4 * scale, r0: 1.9 },
  ];
  for (let ri = 0; ri < rings.length; ri += 1) {
    const ring = rings[ri];
    for (let i = 0; i < ring.count; i += 1) {
      const a = (i / ring.count) * Math.PI * 2 + ri * 0.4 + seed * 0.35;
      const dx = Math.cos(a);
      const dz = Math.sin(a);
      drawTube(g, [
        [ax, baseY + 1, az],
        [ax + dx * ring.len * 0.5, baseY + ring.lift * 0.85, az + dz * ring.len * 0.5],
        [ax + dx * ring.len, baseY + ring.lift * 0.45, az + dz * ring.len],
      ], ring.r0, 1.05, (vx, vy, vz, ox, oy, oz, r, t) => ({
        color: t > 0.84
          ? pick(PALM_AGAVE_TIP, (t - 0.84) * 5.0)
          : pick(PALM_AGAVE, clamp(0.24 + t * 0.52 + (oy > 0 ? 0.14 : -0.1), 0, 0.99)),
        mat: 'foliage',
      }), { steps: 14, minThick2: true });
    }
  }
}

function addDesertScrub(g, sx, sz, seed) {
  const by = findSurfaceY(g, sx, sz, 14, 3);
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + seed * 0.7;
    const len = 4.2 + (i % 2) * 1.4;
    drawTube(g, [
      [sx, by, sz],
      [sx + Math.cos(a) * len * 0.5, by + 3.2, sz + Math.sin(a) * len * 0.5],
      [sx + Math.cos(a) * len, by + 4.4, sz + Math.sin(a) * len],
    ], 1.15, 0.95, (vx, vy, vz, dx, dy, dz, r, t) => ({
      color: pick(PALM_SCRUB, clamp(0.25 + t * 0.65, 0, 0.99)),
      mat: 'foliage',
    }), { steps: 10, minThick2: true });
  }
}

function addRingedPalmTree(g, trunkPts, rBase, rTop, frondCount, frondLen, seed) {
  // Sweeping ringed diamond-scar desert date-palm trunk
  const samples = drawTube(g, trunkPts, rBase, rTop, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) => {
    const ang = Math.atan2(vz - cz, vx - cx);
    const ringBand = Math.floor(vy / 3.5);
    const diamond = (Math.floor(ang * 3 + ringBand * 1.5) & 1) === 0;
    const isScarLip = (vy % 4) === 0;
    if (isScarLip && t > 0.08 && t < 0.94) {
      return { color: pick(PALM_SCAR, diamond ? 0.78 : 0.35), mat: 'endgrain' };
    }
    const q = hash2(ringBand, Math.floor(ang * 2), seed);
    return {
      color: pick(PALM_BARK, clamp(0.38 + (diamond ? 0.16 : -0.1) + (q - 0.5) * 0.25 + t * 0.12, 0, 0.99)),
      mat: 'timber',
    };
  }, {
    steps: 44,
    radiusFn: (t, base) => {
      // Flared basal bole + subtle periodic annular leaf-scar ridges
      const ringWave = Math.sin(t * 48) * 0.32 * (t > 0.1 && t < 0.92 ? 1 : 0);
      const flare = Math.pow(1 - t, 3) * 1.65;
      return base + flare + ringWave;
    },
    minThick2: true,
  });

  const apex = samples[samples.length - 1];
  const crownX = apex[0];
  const crownY = apex[1];
  const crownZ = apex[2];

  // Solid fibrous crown-shaft collar supporting fronds & date stalks
  stampEllipsoid(g, crownX, crownY + 0.5, crownZ, rTop + 1.8, 3.2, rTop + 1.8, (vx, vy, vz, nx, ny) => ({
    color: pick(PALM_SCAR, clamp(0.32 + ny * 0.45, 0, 0.99)),
    mat: ny > 0.3 ? 'foliage' : 'endgrain',
  }));

  // Hanging golden date bunches nested cleanly under crown collar (3..4 heavy cascading clusters)
  const bunchCount = rBase >= 3.9 ? 4 : 3;
  for (let b = 0; b < bunchCount; b += 1) {
    const ba = (b / bunchCount) * Math.PI * 2 + seed * 0.55;
    const bx = Math.round(crownX + Math.cos(ba) * (rTop + 1.9));
    const bz = Math.round(crownZ + Math.sin(ba) * (rTop + 1.9));
    const stalkPts = [
      [crownX + Math.cos(ba) * rTop * 0.6, crownY, crownZ + Math.sin(ba) * rTop * 0.6],
      [bx + Math.cos(ba) * 1.4, crownY - 2.5, bz + Math.sin(ba) * 1.4],
      [bx + Math.cos(ba) * 1.9, crownY - 6.8, bz + Math.sin(ba) * 1.9],
    ];
    drawTube(g, stalkPts, 1.15, 1.05, () => ({ color: PALM_DATE[1], mat: 'timber' }), { steps: 10, minThick2: true });
    // Plump layered golden-amber date cluster hanging from stalk tip
    const dt = stalkPts[2];
    stampEllipsoid(g, dt[0], dt[1] - 1.5, dt[2], 2.5, 3.2, 2.5, (vx, vy, vz, nx, ny, nz, d2) => {
      if (d2 > 0.96) return null;
      const rib = Math.sin(Math.atan2(nz, nx) * 5 + vy * 0.7);
      return {
        color: pick(PALM_DATE, clamp(0.42 + ny * 0.28 + rib * 0.22, 0, 0.99)),
        mat: 'glaze',
      };
    });
  }

  // Sweeping 2-vox ribbed arching feather palm fronds (graceful wide tropical fan!)
  for (let i = 0; i < frondCount; i += 1) {
    const isUpper = i % 2 === 0;
    const ang = (i / frondCount) * Math.PI * 2 + seed * 0.37;
    const dirX = Math.cos(ang);
    const dirZ = Math.sin(ang);
    const sideX = -dirZ;
    const sideZ = dirX;
    const len = frondLen * (isUpper ? 1.0 : 1.08) * (0.94 + hash2(i, seed, 643) * 0.14);
    const peakLift = isUpper ? len * 0.62 : len * 0.34;
    const tipDrop = isUpper ? len * 0.24 : -len * 0.14;

    const spinePts = [
      [crownX, crownY + (isUpper ? 1.5 : 0.4), crownZ],
      [crownX + dirX * len * 0.36, crownY + peakLift, crownZ + dirZ * len * 0.36],
      [crownX + dirX * len * 0.74, crownY + peakLift * 0.68 + tipDrop * 0.25, crownZ + dirZ * len * 0.74],
      [crownX + dirX * len, crownY + tipDrop, crownZ + dirZ * len],
    ];

    const segs = 18;
    let prev = null;
    for (let s = 0; s <= segs; s += 1) {
      const t = s / segs;
      const p = evalCatmullRom(spinePts, t);
      const bladeTone = clamp(0.24 + (isUpper ? 0.26 : 0.04) + t * 0.34, 0, 0.99);
      const rachisCol = pick(PALM_FROND, clamp(bladeTone + 0.14, 0, 0.99));

      // Continuous 2x2-dense rachis spine surviving LOD0 and LOD1 with zero breaks!
      safeSet(g, p[0], p[1], p[2], rachisCol, 'foliage');
      safeSet(g, p[0], p[1] + 1, p[2], pick(PALM_FROND, clamp(bladeTone + 0.2, 0, 0.99)), 'foliage');
      if (prev) {
        const rxOff = Math.abs(sideX) >= Math.abs(sideZ) ? Math.sign(sideX) : 0;
        const rzOff = rxOff === 0 ? (Math.sign(sideZ) || 1) : 0;
        bridgeLine(g, prev, p, (bx, by, bz) => {
          safeSet(g, bx, by + 1, bz, pick(PALM_FROND, clamp(bladeTone + 0.2, 0, 0.99)), 'foliage');
          safeSet(g, bx + rxOff, by, bz + rzOff, rachisCol, 'foliage');
          return { color: rachisCol, mat: 'foliage' };
        });
      }
      prev = p;

      // Ribbed 6-connected feather leaflets with 2-vox thickness surviving LOD1 cleanly!
      const leafSpan = Math.sin(clamp((t + 0.06) / 1.06, 0, 1) * Math.PI) * (isUpper ? 4.0 : 4.5);
      if (t > 0.06 && leafSpan >= 1.3) {
        const isRib = (s % 2 === 0);
        const effSpan = isRib ? leafSpan : leafSpan * 0.72;
        const lxOff = Math.abs(dirX) >= Math.abs(dirZ) ? Math.sign(dirX) : 0;
        const lzOff = lxOff === 0 ? (Math.sign(dirZ) || 1) : 0;
        for (const side of [-1, 1]) {
          const tx = Math.round(p[0] + sideX * side * effSpan);
          const ty = Math.round(p[1] - (isRib ? 1.8 : 1.0));
          const tz = Math.round(p[2] + sideZ * side * effSpan);
          bridgeLine(g, [p[0], p[1], p[2]], [tx, ty, tz], (bx, by, bz, f) => {
            const c = pick(PALM_FROND, clamp(bladeTone + (isRib ? 0.1 : -0.1) - f * 0.18, 0, 0.99));
            safeSet(g, bx, by + 1, bz, pick(PALM_FROND, clamp(bladeTone + (isRib ? 0.16 : -0.02) - f * 0.16, 0, 0.99)), 'foliage');
            safeSet(g, bx + lxOff, by, bz + lzOff, c, 'foliage');
            return { color: c, mat: 'foliage' };
          });
        }
      }
    }
  }
}

export function buildDesertDatePalmOasisCluster(opts = {}) {
  const g = new VoxelCraftGrid(PALM_DX, PALM_DY, PALM_DZ, {
    voxelSizeMeters: PALM_VS,
    materialKeys: PALM_MATS,
  });

  buildOasisSandstoneBase(g);

  // Triple gracefully fanned desert date palms rising from sheltered sandstone pocket (~5.40m tall!)
  addRingedPalmTree(g, [
    [PALM_CX - 3, 2, PALM_CZ - 1],
    [PALM_CX - 10, 27, PALM_CZ - 5],
    [PALM_CX - 13, 58, PALM_CZ - 6],
    [PALM_CX - 8, 88, PALM_CZ - 2],
  ], 4.2, 2.5, 11, 25.0, 653);

  addRingedPalmTree(g, [
    [PALM_CX + 3, 2, PALM_CZ + 1],
    [PALM_CX + 12, 22, PALM_CZ + 6],
    [PALM_CX + 17, 46, PALM_CZ + 10],
    [PALM_CX + 15, 67, PALM_CZ + 7],
  ], 3.7, 2.3, 10, 22.0, 661);

  addRingedPalmTree(g, [
    [PALM_CX - 1, 2, PALM_CZ + 4],
    [PALM_CX - 9, 16, PALM_CZ + 12],
    [PALM_CX - 16, 33, PALM_CZ + 15],
    [PALM_CX - 18, 46, PALM_CZ + 12],
  ], 3.2, 2.0, 9, 18.0, 673);

  // Ribbed jade desert agave rosettes & low golden-sage scrub anchoring sandstone boulders
  addDesertAgave(g, PALM_CX - 20, PALM_CZ - 6, 1.0, 683);
  addDesertAgave(g, PALM_CX + 15, PALM_CZ + 14, 0.92, 691);
  addDesertAgave(g, PALM_CX + 2, PALM_CZ - 19, 0.85, 701);
  addDesertScrub(g, PALM_CX - 6, PALM_CZ + 21, 709);
  addDesertScrub(g, PALM_CX + 24, PALM_CZ + 2, 719);

  return finalizeGardenGrid(DATE_PALM_ID, g, opts, 'amber_canyon_badlands');
}

// ============================================================================
// 5. flr_abbey_medicinal_herb_planter_bed (~3.60 x 1.80 x 2.80m, VS = 0.04)
// ============================================================================

export const HERB_PLANTER_ID = 'flr_abbey_medicinal_herb_planter_bed';
const HERB_VS = 0.04;
const HERB_DX = 96;
const HERB_DY = 52;
const HERB_DZ = 76;
const HERB_CX = 48;
const HERB_CZ = 38;
const HERB_MATS = ['ashlar', 'stone', 'soil', 'timber', 'endgrain', 'foliage', 'brass', 'silk'];

const HERB_ASHLAR = [0x8b8679, 0xa19b8e, 0xb7b1a3, 0xccc6b7, 0xded9cb];
const HERB_STONE = [0x5d5b54, 0x716e65, 0x878379, 0x9b968a];
const HERB_MOSS = [0x2c4e2e, 0x3e6937, 0x548540, 0x6ea04c];
const HERB_SOIL = [0x2b1f17, 0x3b2a1e, 0x4b3626, 0x5d4430];
const HERB_OAK = [0x543a24, 0x6b4b2e, 0x855e3a, 0x9f7448];
const HERB_ENDGRAIN = [0xa47c4f, 0xc29864];
const HERB_BRASS = [0x7d5d1f, 0xa67c28, 0xcd9f38, 0xe8c254, 0xf7da76];
const HERB_SAGE = [0x234c3a, 0x32664d, 0x458262, 0x5c9f78, 0x7bb993, 0x9cd0ae];
const HERB_LAV_LEAF = [0x3d5c4c, 0x527462, 0x6c8f7b, 0x87aa96];
const HERB_LAVENDER = [0x4c2b7a, 0x693ea1, 0x8a5ec4, 0xab82de, 0xcdaaf0, 0xe2ccfa];
const HERB_MARIGOLD_LEAF = [0x244722, 0x34612c, 0x487d36, 0x629842];
const HERB_MARIGOLD = [0xb64511, 0xd96317, 0xf08a22, 0xfab334, 0xffd764];
const HERB_CHAMOMILE = [0xe8ece8, 0xffffff];
const HERB_CHAMOMILE_CORE = [0xdba020, 0xf5cd45];
const HERB_ROSEMARY_BLOOM = [0x82b2e0, 0xb6d6f2];

function buildMonasticPlanterBed(g) {
  const hw = 41; // 83 vox -> ~3.32m body; stepped plinth hw=44 -> ~3.56m (~3.60m!)
  const hd = 31; // 63 vox -> ~2.52m body; stepped plinth hd=34 -> ~2.76m (~2.80m!)

  for (let z = HERB_CZ - 35; z <= HERB_CZ + 35; z += 1) {
    for (let x = HERB_CX - 45; x <= HERB_CX + 45; x += 1) {
      const dx = Math.abs(x - HERB_CX);
      const dz = Math.abs(z - HERB_CZ);
      if (dx > hw + 4 || dz > hd + 4) continue;
      const q = hash2(Math.floor(x / 4), Math.floor(z / 4), 809);
      const moss = hash2(Math.floor(x / 3), Math.floor(z / 3), 811);

      // Stepped limestone base plinth slab (y = 0..2)
      if (dx <= hw + 4 && dz <= hd + 4) {
        const seam = (x % 8 === 0) || (z % 8 === 0);
        for (let y = 0; y <= 2; y += 1) {
          if (y === 2 && (dx > hw + 1 || dz > hd + 1) && moss > 0.68) {
            g.set(x, y, z, pick(HERB_MOSS, clamp(0.28 + moss * 0.5, 0, 0.99)), 'foliage');
          } else {
            g.set(x, y, z, pick(HERB_STONE, clamp((seam ? 0.16 : 0.42) + q * 0.35, 0, 0.99)), 'stone');
          }
        }
      }

      // Corner dressed quoin piers rising proudly to y = 17 with bevelled caps
      const inCorner = dx >= hw - 5 && dz >= hd - 5 && dx <= hw + 2 && dz <= hd + 2;
      if (inCorner) {
        for (let y = 3; y <= 17; y += 1) {
          if (y === 17 && (dx === hw + 2 || dz === hd + 2)) continue;
          const isCap = y >= 15;
          const c = pick(HERB_ASHLAR, clamp((isCap ? 0.64 : 0.45) + (y / 18) * 0.15 + (q - 0.5) * 0.2, 0, 0.99));
          g.set(x, y, z, c, 'ashlar');
        }
        continue;
      }

      // Outer coursed limestone walls with recessed blind monastic lancet panels!
      const onWallX = dx >= hw - 3 && dx <= hw && dz < hd - 5;
      const onWallZ = dz >= hd - 3 && dz <= hd && dx < hw - 5;
      if (onWallX || onWallZ) {
        for (let y = 3; y <= 14; y += 1) {
          const course = Math.floor(y / 3);
          const u = onWallX ? z : x;
          const isOuter = (onWallX && dx === hw) || (onWallZ && dz === hd);
          const bayMod = Math.abs((u - (onWallX ? HERB_CZ : HERB_CX)) % 14);
          const isRecess = isOuter && y >= 6 && y <= 11 && bayMod >= 4 && bayMod <= 9;
          if (isRecess) continue; // genuine 1-vox carved architectural blind panel relief!
          const mortar = (y % 3 === 0) || ((u + (course & 1) * 4) % 8 === 0);
          const isMoss = y <= 5 && isOuter && moss > 0.58;
          if (isMoss) {
            g.set(x, y, z, pick(HERB_MOSS, 0.35 + moss * 0.4), 'foliage');
          } else {
            g.set(x, y, z, pick(HERB_ASHLAR, clamp(0.42 + (y / 14) * 0.2 + q * 0.22 - (mortar ? 0.24 : 0), 0, 0.99)), 'ashlar');
          }
        }
        continue;
      }

      // Interior rich tilled monastic soil bed (y = 0..14)
      if (dx < hw - 3 && dz < hd - 3) {
        const furrow = Math.sin((dx + dz) * 0.0 + (dz % 5) * 1.25) > 0.45 ? 1 : 0;
        const topY = 14 + furrow;
        for (let y = 3; y <= topY; y += 1) {
          g.set(x, y, z, pick(HERB_SOIL, clamp(0.18 + (y / 15) * 0.48 + (q - 0.5) * 0.24, 0, 0.99)), 'soil');
        }
      }
    }
  }

  // Projecting chamfered limestone coping lip capping all 4 walls (y = 14..16)
  for (let z = HERB_CZ - hd - 2; z <= HERB_CZ + hd + 2; z += 1) {
    for (let x = HERB_CX - hw - 2; x <= HERB_CX + hw + 2; x += 1) {
      const dx = Math.abs(x - HERB_CX);
      const dz = Math.abs(z - HERB_CZ);
      const inLipX = dx >= hw - 3 && dx <= hw + 2 && dz <= hd + 2;
      const inLipZ = dz >= hd - 3 && dz <= hd + 2 && dx <= hw + 2;
      if (!inLipX && !inLipZ) continue;
      if (dx >= hw - 5 && dz >= hd - 5) continue; // preserve proud corner quoin piers
      const q = hash2(Math.floor(x / 5), Math.floor(z / 5), 821);
      for (let y = 14; y <= 16; y += 1) {
        if (y === 16 && (dx === hw + 2 || dz === hd + 2)) continue;
        g.set(x, y, z, pick(HERB_ASHLAR, clamp(0.56 + q * 0.34, 0, 0.99)), 'ashlar');
      }
    }
  }

  // Sectioned aged-oak timber quadrangle borders with exposed oak endgrain butt-joints!
  for (let x = HERB_CX - hw + 3; x <= HERB_CX + hw - 3; x += 1) {
    for (let dz = -2; dz <= 1; dz += 1) {
      for (let y = 13; y <= 18; y += 1) {
        const edge = dz === -2 || dz === 1;
        const isButtEnd = x <= HERB_CX - hw + 4 || x >= HERB_CX + hw - 4;
        g.set(
          x,
          y,
          HERB_CZ + dz,
          isButtEnd && y >= 17 ? pick(HERB_ENDGRAIN, 0.65) : pick(HERB_OAK, clamp((edge ? 0.3 : 0.62) + (y === 18 ? 0.14 : 0), 0, 0.99)),
          isButtEnd && y >= 17 ? 'endgrain' : 'timber'
        );
      }
    }
  }
  for (let z = HERB_CZ - hd + 3; z <= HERB_CZ + hd - 3; z += 1) {
    for (let dx = -2; dx <= 1; dx += 1) {
      for (let y = 13; y <= 18; y += 1) {
        const edge = dx === -2 || dx === 1;
        const isButtEnd = z <= HERB_CZ - hd + 4 || z >= HERB_CZ + hd - 4;
        g.set(
          HERB_CX + dx,
          y,
          z,
          isButtEnd && y >= 17 ? pick(HERB_ENDGRAIN, 0.65) : pick(HERB_OAK, clamp((edge ? 0.3 : 0.62) + (y === 18 ? 0.14 : 0), 0, 0.99)),
          isButtEnd && y >= 17 ? 'endgrain' : 'timber'
        );
      }
    }
  }
  // Exposed timber beam cap endgrain studs topping the outer coping junctions
  for (const [ex, ez] of [[HERB_CX - hw + 2, HERB_CZ], [HERB_CX + hw - 2, HERB_CZ], [HERB_CX, HERB_CZ - hd + 2], [HERB_CX, HERB_CZ + hd - 2]]) {
    for (let oy = 16; oy <= 18; oy += 1) {
      safeSet(g, ex, oy, ez, pick(HERB_ENDGRAIN, 0.72), 'endgrain');
      safeSet(g, ex + 1, oy, ez, pick(HERB_ENDGRAIN, 0.56), 'endgrain');
      safeSet(g, ex, oy, ez + 1, pick(HERB_ENDGRAIN, 0.56), 'endgrain');
    }
  }
  // Timber inner collar edging against limestone interior walls
  for (let x = HERB_CX - hw + 3; x <= HERB_CX + hw - 3; x += 1) {
    for (const side of [-1, 1]) {
      const z0 = HERB_CZ + side * (hd - 4);
      for (let y = 14; y <= 17; y += 1) {
        safeSet(g, x, y, z0, pick(HERB_OAK, 0.48), 'timber');
        safeSet(g, x, y, z0 - side, pick(HERB_OAK, 0.32), 'timber');
      }
    }
  }
}

function addCentralSundial(g) {
  // Octagonal dressed-stone collar base centered at (HERB_CX, HERB_CZ)
  for (let z = HERB_CZ - 11; z <= HERB_CZ + 11; z += 1) {
    for (let x = HERB_CX - 11; x <= HERB_CX + 11; x += 1) {
      const ax = Math.abs(x - HERB_CX);
      const az = Math.abs(z - HERB_CZ);
      const od = Math.max(ax, az, (ax + az) * 0.70710678);
      if (od > 10.2) continue;
      for (let y = 12; y <= 19; y += 1) {
        if (y === 19 && od > 9.0) continue;
        const c = pick(HERB_ASHLAR, clamp(0.45 + (y / 22) * 0.32 + hash2(x, z, 839) * 0.16, 0, 0.99));
        g.set(x, y, z, c, y <= 16 ? 'stone' : 'ashlar');
      }
    }
  }

  // Carved fluted limestone pedestal shaft rising to abacus table (y = 20..36)
  for (let y = 20; y <= 36; y += 1) {
    const f = (y - 20) / 16;
    let rad = 5.4 - Math.sin(f * Math.PI) * 1.15;
    if (y === 20 || y === 21 || y === 34) rad = 6.2;
    if (y === 35 || y === 36) rad = 8.4; // broad overhanging carved stone dial tabletop
    const ir = Math.ceil(rad + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const od = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.70710678);
        const flute = (y >= 22 && y <= 33) ? Math.cos(Math.atan2(dz, dx) * 8) * 0.42 : 0;
        if (od > rad + flute) continue;
        const c = pick(HERB_ASHLAR, clamp(0.46 + (flute + 0.42) * 0.28 + f * 0.2, 0, 0.99));
        g.set(HERB_CX + dx, y, HERB_CZ + dz, c, 'ashlar');
      }
    }
  }

  // Engraved aged-brass circular sundial plate (y = 37) with radial hour marks
  for (let dz = -7; dz <= 7; dz += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist > 6.8) continue;
      const ang = Math.atan2(dz, dx);
      const isTick = dist > 4.2 && dist < 6.1 && Math.abs(Math.sin(ang * 6)) < 0.22;
      const isRim = dist > 5.9;
      const shade = isRim ? 0.86 : isTick ? 0.18 : 0.62;
      g.set(HERB_CX + dx, 37, HERB_CZ + dz, pick(HERB_BRASS, shade), 'brass');
    }
  }

  // Crisp triangular sculpted brass gnomon blade (2 vox thick for rock-solid LOD1 survival!)
  // Rises diagonally from y = 38 up to y = 45 (~1.80m total height!)
  for (let dy = 0; dy <= 7; dy += 1) {
    const zMin = -4;
    const zMax = 4 - Math.floor(dy * 0.85);
    for (let z = zMin; z <= zMax; z += 1) {
      const isHypotenuse = z >= zMax - 1;
      const c = pick(HERB_BRASS, isHypotenuse ? 0.92 : 0.56);
      g.set(HERB_CX - 1, 38 + dy, HERB_CZ + z, c, 'brass');
      g.set(HERB_CX, 38 + dy, HERB_CZ + z, pick(HERB_BRASS, isHypotenuse ? 0.96 : 0.72), 'brass');
    }
  }
}

function addLavenderBed(g, x0, x1, z0, z1, seed, mixChamomile = false) {
  // Base silvery-sage leafy cushions firmly grounded inside dark soil
  for (let z = z0; z <= z1; z += 3) {
    for (let x = x0; x <= x1; x += 3) {
      if (Math.hypot(x - HERB_CX, z - HERB_CZ) < 13) continue;
      const q = hash2(x, z, seed);
      if (q < 0.22) continue;
      stampEllipsoid(g, x, 16, z, 3.2, 2.8, 3.2, (vx, vy, vz, nx, ny) => ({
        color: pick(HERB_LAV_LEAF, clamp(0.28 + ny * 0.45 + q * 0.2, 0, 0.99)),
        mat: 'foliage',
      }));
    }
  }
  // Dense staggered royal-violet & amethyst lavender flower spires (2x2 thick for LOD1 survival!)
  for (let z = z0 + 1; z <= z1 - 1; z += 4) {
    for (let x = x0 + 1; x <= x1 - 1; x += 4) {
      if (Math.hypot(x - HERB_CX, z - HERB_CZ) < 13.5) continue;
      const q = hash2(x, z, seed + 17);
      const sx = x + (q > 0.5 ? 1 : 0);
      const sz = z + (hash2(z, x, seed + 29) > 0.5 ? 1 : 0);

      if (mixChamomile && q > 0.74) {
        stampBlossomCluster(g, sx, 19, sz, 2.3, HERB_CHAMOMILE, HERB_CHAMOMILE_CORE, {
          petals: 6,
          phase: q * 5,
          matPetal: 'silk',
          matCenter: 'foliage',
        });
        continue;
      }

      const spireH = 8 + Math.floor(q * 6.5);
      for (let dy = -2; dy <= spireH; dy += 1) {
        const vy = 16 + dy;
        const isFlower = dy >= spireH - 5;
        const f = isFlower ? (dy - (spireH - 5)) / 5 : 0;
        const col = isFlower
          ? pick(HERB_LAVENDER, clamp(0.22 + f * 0.72 + (q - 0.5) * 0.14, 0, 0.99))
          : pick(HERB_LAV_LEAF, clamp(0.35 + (dy / 6) * 0.3, 0, 0.99));
        const mat = isFlower ? 'silk' : 'foliage';
        safeSet(g, sx, vy, sz, col, mat);
        safeSet(g, sx + 1, vy, sz, col, mat);
        if (dy < spireH - 1) {
          safeSet(g, sx, vy, sz + 1, col, mat);
        }
        if (isFlower && dy >= spireH - 4 && dy <= spireH - 2) {
          safeSet(g, sx + 1, vy, sz + 1, pick(HERB_LAVENDER, 0.65 + (dy % 2) * 0.16), 'silk');
        }
      }
    }
  }
}

function addSageRosemaryBed(g, x0, x1, z0, z1, seed) {
  // Lush billowy emerald velvet sage mounds
  const tufts = [
    [x0 + 8, z0 + 7, 7.5, 5.2, 6.8],
    [x0 + 21, z0 + 8, 8.2, 5.8, 7.2],
    [x0 + 13, z0 + 17, 7.8, 5.4, 7.0],
    [x0 + 27, z0 + 16, 7.2, 5.6, 6.8],
  ];
  for (let i = 0; i < tufts.length; i += 1) {
    const [tx, tz, rx, ry, rz] = tufts[i];
    if (tx < x0 || tx > x1 || tz < z0 || tz > z1) continue;
    if (Math.hypot(tx - HERB_CX, tz - HERB_CZ) < 12) continue;
    stampFoliageCloud(g, tx, 17, tz, rx, ry, rz, HERB_SAGE, {
      seed: seed + i * 19,
      lobes: 5,
      flatBottom: 0.78,
      blockQ: 2,
      crownBias: 0.08,
    });
  }
  // Upright rosemary herb wands tipped with pale sky-blue blossom tufts
  for (let z = z0 + 2; z <= z1 - 2; z += 5) {
    for (let x = x0 + 2; x <= x1 - 2; x += 5) {
      if (Math.hypot(x - HERB_CX, z - HERB_CZ) < 14) continue;
      const q = hash2(x, z, seed + 41);
      if (q < 0.35) continue;
      const h = 6 + Math.floor(q * 6);
      for (let dy = -2; dy <= h; dy += 1) {
        const isTip = dy >= h - 2;
        const c = isTip ? pick(HERB_ROSEMARY_BLOOM, q > 0.7 ? 1 : 0) : pick(HERB_SAGE, clamp(0.28 + (dy / h) * 0.55, 0, 0.99));
        const mat = isTip ? 'silk' : 'foliage';
        safeSet(g, x, 16 + dy, z, c, mat);
        safeSet(g, x + 1, 16 + dy, z, c, mat);
        safeSet(g, x, 16 + dy, z + 1, c, mat);
      }
    }
  }
}

function addMarigoldBed(g, x0, x1, z0, z1, seed) {
  // Mounded ruffled dark herb foliage carpet beneath vibrant taller saffron marigolds
  for (let z = z0; z <= z1; z += 2) {
    for (let x = x0; x <= x1; x += 2) {
      if (Math.hypot(x - HERB_CX, z - HERB_CZ) < 13) continue;
      const q = hash2(x, z, seed);
      const wave = Math.sin((x - x0) * 0.22) * Math.cos((z - z0) * 0.22) * 2.2;
      const h = 17 + Math.round(q * 3.0 + Math.max(0, wave));
      for (let y = 14; y <= h; y += 1) {
        const c = pick(HERB_MARIGOLD_LEAF, clamp(0.25 + ((y - 14) / 7) * 0.65, 0, 0.99));
        safeSet(g, x, y, z, c, 'foliage');
        safeSet(g, x + 1, y, z, c, 'foliage');
        safeSet(g, x, y, z + 1, c, 'foliage');
        safeSet(g, x + 1, y, z + 1, c, 'foliage');
      }
    }
  }
  // Abundant lush saffron & tangerine marigold rosettes rising dynamically above the leaves
  for (let z = z0 + 2; z <= z1 - 2; z += 6) {
    for (let x = x0 + 2; x <= x1 - 2; x += 6) {
      if (Math.hypot(x - HERB_CX, z - HERB_CZ) < 14.5) continue;
      const q = hash2(x, z, seed + 53);
      const topY = findSurfaceY(g, x, z, 30, 19);
      stampBlossomCluster(
        g,
        x,
        topY + 1 + (q > 0.35 ? 1 : 0),
        z,
        2.7 + (q > 0.55 ? 0.5 : 0),
        HERB_MARIGOLD,
        [0x8f290a, 0xffea78],
        {
          petals: 6,
          phase: q * 6.2,
          matPetal: 'silk',
          matCenter: 'foliage',
        }
      );
    }
  }
}

export function buildAbbeyMedicinalHerbPlanterBed(opts = {}) {
  const g = new VoxelCraftGrid(HERB_DX, HERB_DY, HERB_DZ, {
    voxelSizeMeters: HERB_VS,
    materialKeys: HERB_MATS,
  });

  buildMonasticPlanterBed(g);

  // Four lush distinct monastic physic-garden quadrants framing the central sundial!
  // NW: Pure royal purple lavender spires
  addLavenderBed(g, HERB_CX - 35, HERB_CX - 5, HERB_CZ - 25, HERB_CZ - 5, 907, false);
  // NE: Broad-leaf emerald sage & sky-tipped rosemary
  addSageRosemaryBed(g, HERB_CX + 4, HERB_CX + 35, HERB_CZ - 25, HERB_CZ - 5, 919);
  // SW: Blazing saffron & tangerine marigolds
  addMarigoldBed(g, HERB_CX - 35, HERB_CX - 5, HERB_CZ + 4, HERB_CZ + 25, 929);
  // SE: Amethyst lavender spires mixed with crisp ivory chamomile rosettes
  addLavenderBed(g, HERB_CX + 4, HERB_CX + 35, HERB_CZ + 4, HERB_CZ + 25, 941, true);

  // Central carved octagonal limestone sundial plinth + brass dial & triangular gnomon
  addCentralSundial(g);

  return finalizeGardenGrid(HERB_PLANTER_ID, g, opts, 'wildflower_meadow');
}
