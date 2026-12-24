/**
 * @file src/content/packs/biomes/random_biome_landmarks/standalone/w7_wonder_c8_lnd_lightning_hollow_camphor.js
 * Wave S2W7B-W12 Seat 2 standalone micro-voxel biome landmark wonder:
 * `c8_lnd_lightning_hollow_camphor` (Lightning-Split Hollow Camphor Trunk).
 *
 * Tags: W-DRY
 * Ref motif: landmarkSpecs.js (`c8_lnd_lightning_hollow_camphor`, forest_canopy).
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_lnd_lightning_hollow_camphor';
export const VOXEL_SIZE = 0.05;

const W = 148;
const H = 172;
const D = 148;

export const atmosphereProfile = Object.freeze({
  biome: 'old_growth_camphor_grove',
  mood: 'aromatic_hollow_refuge',
  ambientTint: 0x4b6346,
  keyLightWarmth: 0.56,
  hazeDensity: 0.25,
  dustMotes: true,
  emissiveAccentHex: 0x7cb85e,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'hollow_camphor_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 2.95 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.95, z: 1.8 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 3.25 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'hollow_camphor_clue',
      kind: 'clue',
      socket: 'hollow_camphor_inspect',
      at: Object.freeze([0, 0.95, 1.8]),
    }),
  ]),
});

function hash2i(x, z, seed = 151) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 281) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function fbm2(x, z, scale, seed = 43) {
  const sx = x / scale;
  const sz = z / scale;
  const xi = Math.floor(sx);
  const zi = Math.floor(sz);
  const xf = smooth(sx - xi);
  const zf = smooth(sz - zi);
  const n00 = hash2i(xi, zi, seed);
  const n10 = hash2i(xi + 1, zi, seed);
  const n01 = hash2i(xi, zi + 1, seed);
  const n11 = hash2i(xi + 1, zi + 1, seed);
  const nx0 = n00 + (n10 - n00) * xf;
  const nx1 = n01 + (n11 - n01) * xf;
  return nx0 + (nx1 - nx0) * zf;
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  const paintSoil = paint('ashlar', 0x453526);
  const paintMoss = paint('thatch', 0x41693b);
  const paintBarkDark = paint('timber', 0x3f2e21);
  const paintBarkMid = paint('timber', 0x5c4330);
  const paintBarkLight = paint('timber', 0x785940);
  const paintCharRim = paint('ashlar', 0x3b2f28);
  const paintCharInner = paint('timber', 0x5c4230);
  const paintHeartwood = paint('timber', 0x856042);
  const paintAmberResin = 0xc9893a;
  const paintShelfFungi = 0xd4c39e;
  const paintLeafDark = paint('thatch', 0x2f5e34);
  const paintLeafMid = paint('thatch', 0x4c8a42);
  const paintLeafBright = paint('thatch', 0x7cb85e);

  // 1. Grounded mossy forest mound (y = 0..10)
  for (let z = 4; z < D - 4; z++) {
    for (let x = 4; x < W - 4; x++) {
      const dx = (x - cx) / 66;
      const dz = (z - cz) / 66;
      const d = Math.hypot(dx, dz);
      const warp = fbm2(x, z, 15, 29) * 0.18 - 0.09;
      if (d + warp > 1.0) continue;
      const h = Math.max(3, Math.round(4 + (1 - d) * 6 + fbm2(x, z, 9, 67) * 3));
      for (let y = 0; y <= h; y++) {
        g.set(x, y, z, y === h && hash2i(x, z, 83) > 0.35 ? paintMoss(x, y, z) : paintSoil(x, y, z), 'moss');
      }
    }
  }

  // 2. Massive hollow lightning-split camphor trunk (open shelter arch facing +Z)
  const trunkH = 122;
  for (let y = 6; y <= trunkH; y++) {
    const t = (y - 6) / (trunkH - 6);
    const flare = t < 0.22 ? Math.pow(1 - t / 0.22, 2) * 16 : 0;
    const outerR = Math.max(12, 26 - t * 11 + flare);
    const innerR = Math.max(0, outerR - 6.8);

    const minX = Math.max(0, Math.floor(cx - outerR - 4));
    const maxX = Math.min(W - 1, Math.ceil(cx + outerR + 4));
    const minZ = Math.max(0, Math.floor(cz - outerR - 4));
    const maxZ = Math.min(D - 1, Math.ceil(cz + outerR + 4));

    for (let z = minZ; z <= maxZ; z++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const dist = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const ridge = Math.sin(ang * 7 + y * 0.05) * 1.4;
        if (dist > outerR + ridge || dist < innerR) continue;

        // Open lightning split facing South (+Z) widening near the base shelter and upper jagged crown
        const splitHalfW = y < 58 ? 13 - (y - 6) * 0.07 : 9 + (y - 58) * 0.2;
        if (dz > 2 && Math.abs(dx) < splitHalfW) continue;
        // Jagged split crown missing on +X side
        if (y > 88 && dx > 4 && hash2i(x, z, 307) > (1 - (y - 88) / 34)) continue;

        const isSplitEdge = dz > -2 && Math.abs(dx) < splitHalfW + 3.0;
        const isDeepInterior = dist < innerR + 2.4;
        const isMossSide = dx < -6 && y < 44 && hash3i(x, y, z, 401) > 0.76;
        let col;
        let mat = 'wood';
        if (isSplitEdge) {
          col = paintCharRim(x, y, z);
        } else if (isDeepInterior) {
          // Differentiated warm heartwood & scorched grain so interior depth reads clearly
          const grain = hash3i(Math.floor(x * 0.5), Math.floor(y * 0.35), Math.floor(z * 0.5), 251);
          const resinStreak = Math.abs(Math.sin(ang * 5 + y * 0.04)) > 0.94 && y > 16 && y < 68 && grain > 0.52;
          if (resinStreak) {
            col = paintAmberResin;
          } else if (dz < -2 && y > 12 && y < 74 && grain > 0.42) {
            col = paintHeartwood(x, y, z);
          } else {
            col = grain > 0.35 ? paintCharInner(x, y, z) : paintCharRim(x, y, z);
          }
        } else if (isMossSide) {
          col = paintMoss(x, y, z);
          mat = 'moss';
        } else {
          const b = hash3i(x, Math.floor(y * 0.4), z, 199);
          col = b > 0.65 ? paintBarkLight(x, y, z) : (b > 0.3 ? paintBarkMid(x, y, z) : paintBarkDark(x, y, z));
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Sheltered dry heartwood floor & subtle moss/shelf-fungi accents inside the hollow chamber
  for (let z = Math.floor(cz - 14); z <= Math.floor(cz + 6); z++) {
    for (let x = Math.floor(cx - 13); x <= Math.floor(cx + 13); x++) {
      if (Math.hypot(x - cx, z - cz) <= 13) {
        g.set(x, 8, z, paintHeartwood(x, 8, z), 'wood');
        g.set(x, 9, z, hash2i(x, z, 311) > 0.6 ? paintMoss(x, 9, z) : paintCharInner(x, 9, z), 'wood');
      }
    }
  }
  const fungiLedges = [
    [cx - 12, 22, cz - 6],
    [cx - 10, 36, cz - 10],
    [cx + 11, 28, cz - 8],
    [cx + 9, 44, cz - 11],
  ];
  for (const [fx, fy, fz] of fungiLedges) {
    g.ellipsoid(Math.round(fx), fy, Math.round(fz), 2.8, 1.0, 2.2, paintShelfFungi, 'moss');
  }

  // 3. Sprawling gnarled buttress roots
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + 0.45;
    if (Math.sin(a) > 0.78) continue; // keep shelter entry clear
    const rx0 = Math.round(cx + Math.cos(a) * 18);
    const rz0 = Math.round(cz + Math.sin(a) * 18);
    const rx1 = Math.round(cx + Math.cos(a) * 52);
    const rz1 = Math.round(cz + Math.sin(a) * 52);
    strand(
      g,
      [
        [rx0, 26, rz0],
        [Math.round((rx0 + rx1) * 0.5), 14, Math.round((rz0 + rz1) * 0.5)],
        [rx1, 5, rz1],
      ],
      0x5c4330,
      3,
      'wood'
    );
  }

  // 4. Surviving asymmetric side boughs, secondary twigs & rich layered emerald camphor canopy
  const boughs = [
    // Primary tall living west bough
    { pts: [[cx - 12, 92, cz - 4], [cx - 32, 118, cz - 14], [cx - 46, 134, cz - 10]], rx: 19, ry: 12, lobes: [[0, 0, 0, 1.0, 0.9], [-10, -3, 8, 0.72, 0.65], [10, 4, -6, 0.78, 0.72], [2, 8, 4, 0.68, 0.62]] },
    // Secondary west lower fork
    { pts: [[cx - 26, 112, cz - 10], [cx - 42, 118, cz + 8], [cx - 48, 122, cz + 18]], rx: 14, ry: 9, lobes: [[0, 0, 0, 1.0, 0.88], [8, 3, -6, 0.72, 0.68], [-6, -2, 6, 0.64, 0.6]] },
    // Central-north towering crown bough
    { pts: [[cx - 4, 108, cz - 12], [cx - 12, 134, cz - 26], [cx - 8, 148, cz - 30]], rx: 21, ry: 13, lobes: [[0, 0, 0, 1.0, 0.92], [-12, -2, 10, 0.78, 0.7], [12, -3, 8, 0.74, 0.68], [-2, 9, 2, 0.7, 0.65], [4, -4, 14, 0.66, 0.6]] },
    // Mid-crown connector cluster bridging west & north puffs
    { pts: [[cx - 10, 106, cz - 8], [cx - 22, 128, cz - 20], [cx - 26, 138, cz - 22]], rx: 15, ry: 10, lobes: [[0, 0, 0, 1.0, 0.85], [-8, 4, 6, 0.7, 0.65], [8, -2, -4, 0.68, 0.62]] },
    // Surviving east side bough (asymmetric, slightly smaller due to lightning strike)
    { pts: [[cx + 10, 74, cz - 8], [cx + 30, 96, cz - 16], [cx + 42, 108, cz - 12]], rx: 15, ry: 10, lobes: [[0, 0, 0, 1.0, 0.9], [-9, 4, -5, 0.72, 0.68], [8, -3, 8, 0.66, 0.62], [0, 7, 4, 0.6, 0.56]] },
    // Secondary east-north upper sprout off main limb
    { pts: [[cx + 22, 88, cz - 12], [cx + 28, 114, cz - 26], [cx + 24, 126, cz - 32]], rx: 13, ry: 9, lobes: [[0, 0, 0, 1.0, 0.88], [-7, 2, 6, 0.7, 0.64], [7, -2, -2, 0.62, 0.58]] },
    // Epicormic fresh green sprout tuft clinging to the upper living trunk rim
    { pts: [[cx - 16, 78, cz + 4], [cx - 26, 86, cz + 12], [cx - 30, 92, cz + 14]], rx: 9, ry: 7, lobes: [[0, 0, 0, 1.0, 0.88], [5, 2, -4, 0.7, 0.62]] },
  ];
  for (let bi = 0; bi < boughs.length; bi++) {
    const b = boughs[bi];
    strand(g, b.pts, 0x5c4330, bi >= 5 ? 2 : 3, 'wood');
    const [tx, ty, tz] = b.pts[2];
    for (let li = 0; li < b.lobes.length; li++) {
      const [ox, oy, oz, sx, sy] = b.lobes[li];
      const lcx = tx + ox;
      const lcy = ty + oy;
      const lcz = tz + oz;
      const lrx = Math.max(4, Math.round(b.rx * sx * 0.88));
      const lry = Math.max(3, Math.round(b.ry * sy * 0.88));
      for (let dy = -lry; dy <= lry; dy++) {
        for (let dz = -lrx; dz <= lrx; dz++) {
          for (let dx = -lrx; dx <= lrx; dx++) {
            const nd = Math.hypot(dx / lrx, dy / lry, dz / lrx);
            const fuzz = hash3i((lcx + dx) >> 1, (lcy + dy) >> 1, (lcz + dz) >> 1, 509 + bi * 17 + li) * 0.16;
            if (nd + fuzz > 1.0) continue;
            const col = dy > 2 ? paintLeafBright(lcx + dx, lcy + dy, lcz + dz) : (dy > -3 ? paintLeafMid(lcx + dx, lcy + dy, lcz + dz) : paintLeafDark(lcx + dx, lcy + dy, lcz + dz));
            const px = lcx + dx;
            const py = lcy + dy;
            const pz = lcz + dz;
            if (px >= 0 && px < W && py >= 0 && py < H && pz >= 0 && pz < D) {
              g.set(px, py, pz, col, 'foliage');
            }
          }
        }
      }
    }
  }

  return g;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    tags: Object.freeze(['W-DRY', 'landmark', 'lightning_hollow_camphor']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export default build;
