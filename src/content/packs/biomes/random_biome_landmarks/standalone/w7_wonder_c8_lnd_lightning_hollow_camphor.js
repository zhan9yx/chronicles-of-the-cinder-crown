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
  const paintChar = paint('ashlar', 0x201c1a);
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

        // Open lightning split facing South (+Z) widening near the upper jagged crown
        const splitHalfW = y < 58 ? 11 - (y - 6) * 0.06 : 8 + (y - 58) * 0.2;
        if (dz > 2 && Math.abs(dx) < splitHalfW) continue;
        // Jagged split crown missing on +X side
        if (y > 88 && dx > 4 && hash2i(x, z, 307) > (1 - (y - 88) / 34)) continue;

        const isCharEdge = (dz > -2 && Math.abs(dx) < splitHalfW + 3.2) || dist < innerR + 1.8;
        const isMossSide = dx < -6 && y < 44 && hash3i(x, y, z, 401) > 0.78;
        let col;
        if (isCharEdge) {
          col = paintChar(x, y, z);
        } else if (isMossSide) {
          col = paintMoss(x, y, z);
        } else {
          const b = hash3i(x, Math.floor(y * 0.4), z, 199);
          col = b > 0.65 ? paintBarkLight(x, y, z) : (b > 0.3 ? paintBarkMid(x, y, z) : paintBarkDark(x, y, z));
        }
        g.set(x, y, z, col, 'wood');
      }
    }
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

  // 4. Surviving side boughs & fresh emerald camphor canopy clusters
  const boughs = [
    { pts: [[cx - 12, 92, cz - 4], [cx - 32, 118, cz - 14], [cx - 46, 134, cz - 10]], rx: 22, ry: 14 },
    { pts: [[cx - 4, 108, cz - 12], [cx - 12, 134, cz - 26], [cx - 8, 148, cz - 30]], rx: 20, ry: 13 },
    { pts: [[cx + 10, 74, cz - 8], [cx + 30, 96, cz - 16], [cx + 42, 108, cz - 12]], rx: 16, ry: 11 },
  ];
  for (let bi = 0; bi < boughs.length; bi++) {
    const b = boughs[bi];
    strand(g, b.pts, 0x5c4330, 3, 'wood');
    const [tx, ty, tz] = b.pts[2];
    for (let dy = -b.ry; dy <= b.ry; dy++) {
      for (let dz = -b.rx; dz <= b.rx; dz++) {
        for (let dx = -b.rx; dx <= b.rx; dx++) {
          const nd = Math.hypot(dx / b.rx, dy / b.ry, dz / b.rx);
          const fuzz = hash3i(tx + dx, ty + dy, tz + dz, 509 + bi) * 0.25;
          if (nd + fuzz > 1.0) continue;
          const col = dy > 3 ? paintLeafBright(tx + dx, ty + dy, tz + dz) : (dy > -4 ? paintLeafMid(tx + dx, ty + dy, tz + dz) : paintLeafDark(tx + dx, ty + dy, tz + dz));
          const px = tx + dx, py = ty + dy, pz = tz + dz;
          if (px >= 0 && px < W && py >= 0 && py < H && pz >= 0 && pz < D) {
            g.set(px, py, pz, col, 'wood');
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
