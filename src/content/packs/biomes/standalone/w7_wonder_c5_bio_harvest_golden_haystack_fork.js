/**
 * @file src/content/packs/biomes/standalone/w7_wonder_c5_bio_harvest_golden_haystack_fork.js
 * Standalone Wave S2W7B-W01 rural transition wonder:
 * Golden autumn harvest haystack on a slatted oak pallet with companion bound
 * straw bale and leaning forged-iron hay fork.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_bio_harvest_golden_haystack_fork';

const VOXEL_SIZE = 0.05;
const W = 76;
const H = 72;
const D = 76;
const CX = Math.floor(W / 2);
const CZ = Math.floor(D / 2);

const lx = (vx) => +((vx - CX) * VOXEL_SIZE).toFixed(4);
const ly = (vy) => +(vy * VOXEL_SIZE).toFixed(4);
const lz = (vz) => +((vz - CZ) * VOXEL_SIZE).toFixed(4);

function hash2i(ix, iz, seed = 0) {
  let h = (ix * 374761393 + iz * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash3i(ix, iy, iz, seed = 0) {
  let h = (ix * 374761393 + iy * 668265263 + iz * 2147483647 + seed * 1442695041) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function valueNoise2D(x, z, seed = 0) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fz = smooth(z - iz);
  const a = hash2i(ix, iz, seed);
  const b = hash2i(ix + 1, iz, seed);
  const c = hash2i(ix, iz + 1, seed);
  const d = hash2i(ix + 1, iz + 1, seed);
  return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
}

function fbm2D(x, z, seed = 0, octaves = 3) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i += 1) {
    sum += valueNoise2D(x * freq, z * freq, seed + i * 31) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return sum / norm;
}

function fbm3D(x, y, z, seed = 0) {
  const n0 = valueNoise2D(x + z * 0.37, y + z * 0.71, seed);
  const n1 = valueNoise2D(x * 1.9 - y * 0.53, z * 1.9 + y * 0.29, seed + 17);
  return n0 * 0.65 + n1 * 0.35;
}

function pose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x, y, z }),
    yaw,
  });
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_haystack_inspect',
    kind: 'clue',
    label: 'Inspect the golden haystack and leaning iron hay fork',
    approachLocal: pose(lx(CX + 18), ly(4), lz(CZ + 22), Math.PI * 0.85),
    contactLocal: pose(lx(CX + 12), ly(18), lz(CZ + 11), Math.PI * 0.85),
    exitLocal: pose(lx(CX + 20), ly(3), lz(CZ + 25), Math.PI * 0.85),
  }),
  Object.freeze({
    id: 'sock_straw_bale_seat',
    kind: 'seat',
    label: 'Sit on the bound rectangular straw bale',
    approachLocal: pose(lx(CX + 20), ly(4), lz(CZ - 1), -Math.PI * 0.5),
    contactLocal: pose(lx(CX + 18), ly(12), lz(CZ - 1), -Math.PI * 0.5),
    exitLocal: pose(lx(CX + 24), ly(3), lz(CZ - 1), Math.PI * 0.5),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'haystack_fork_clue',
      kind: 'clue',
      socket: 'sock_haystack_inspect',
      at: Object.freeze([lx(CX + 12), ly(18), lz(CZ + 11)]),
    }),
    Object.freeze({
      id: 'companion_straw_bale_seat',
      kind: 'seat',
      socket: 'sock_straw_bale_seat',
      at: Object.freeze([lx(CX + 18), ly(12), lz(CZ - 1)]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.008,
  mistLayerHeightM: 0.9,
  sprayIntensity: 0.0,
  windDriftMps: 1.4,
  ambientWarmth: 0.72,
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Harvest Golden Haystack & Hay Fork',
  category: 'biome_wonder',
  biome: 'rural_transition',
  tags: Object.freeze(['W-DRY', 'rural', 'harvest', 'haystack', 'dry_prop']),
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const loamFn = paint('plaster', 0x4f3826);
  const stubbleFn = paint('thatch', 0xa87e28);
  const grassFn = paint('thatch', 0x527d32);
  const palletFn = paint('timber', 0x634227);
  const ashHandleFn = paint('timber', 0x855f3c);
  const strawShadowFn = paint('thatch', 0xb57c1c);
  const strawGoldFn = paint('thatch', 0xd99e26);
  const strawSunFn = paint('thatch', 0xf2c14e);
  const ropeFn = paint('silk', 0x7c5832);
  const stoneFn = paint('ashlar', 0x76746b);
  const ironFn = paint('metal', 0x475569);

  // 1. Organic plowed loam & autumn stubble mound grounded at y = 0 (no boxy edges)
  const moundH = new Int16Array(W * D);
  for (let z = 2; z < D - 2; z += 1) {
    for (let x = 2; x < W - 2; x += 1) {
      const dx = (x - CX) / 31.0;
      const dz = (z - CZ) / 30.0;
      const dist = Math.hypot(dx, dz);
      const warp = (fbm2D(x * 0.08, z * 0.08, 4101) - 0.5) * 0.34;
      const edge = dist + warp;
      if (edge > 0.96) continue;
      const falloff = Math.max(0, 1 - Math.pow(edge / 0.96, 2.2));
      const furrow = Math.sin((z + fbm2D(x * 0.09, z * 0.09, 4111) * 4.5) * 0.55) * 0.6;
      const micro = (fbm2D(x * 0.19, z * 0.19, 4129) - 0.5) * 1.1;
      const top = Math.max(0, Math.round(falloff * 4.8 + furrow * falloff + micro * falloff));
      moundH[z * W + x] = top;
      for (let y = 0; y <= top; y += 1) {
        if (y === top) {
          const grassPatch = fbm2D(x * 0.12, z * 0.12, 4153);
          const color = grassPatch > 0.62 ? grassFn(x, y, z) : stubbleFn(x, y, z);
          const mat = grassPatch > 0.62 ? 'moss' : 'thatch';
          g.set(x, y, z, color, mat);
        } else {
          g.set(x, y, z, loamFn(x, y, z), 'earth');
        }
      }
    }
  }

  // Grounded verge cobbles nestled into outer stubble margin
  const cobbles = [
    [CX - 22, CZ + 14, 3.2, 1.8, 2.6],
    [CX - 18, CZ - 19, 2.8, 1.5, 2.4],
    [CX + 14, CZ - 20, 2.4, 1.4, 2.1],
  ];
  for (const [cx, cz, rx, ry, rz] of cobbles) {
    const base = moundH[cz * W + cx] || 1;
    g.ellipsoid(cx, base + 1, cz, rx, ry, rz, stoneFn, 'stone');
  }

  // 2. Slatted oak base pallet under the haystack
  const stackX = CX - 4;
  const stackZ = CZ;
  const palletY = 4;
  for (let z = stackZ - 14; z <= stackZ + 14; z += 1) {
    for (let x = stackX - 15; x <= stackX + 15; x += 1) {
      const dist = Math.hypot(x - stackX, z - stackZ);
      if (dist > 15.5) continue;
      // Ground skids underneath
      if (Math.abs(x - stackX) <= 10 && Math.abs(x - (stackX)) >= 8) {
        g.box(x, palletY - 1, z, x, palletY, z, palletFn, 'timber');
      }
      // Cross slats with organic plank gaps
      const slatNoise = Math.sin((z - stackZ) * 0.9);
      if (slatNoise > -0.45) {
        g.set(x, palletY + 1, z, palletFn(x, palletY + 1, z), 'timber');
      }
    }
  }

  // 3. Tall organic beehive golden haystack with drooping eaves & hemp binding rope
  const baseY = palletY + 2;
  const stackH = 42;
  for (let y = baseY; y <= baseY + stackH; y += 1) {
    const t = (y - baseY) / stackH;
    // Slight inward base waist, broad eaves shoulder around t=0.28, domed conical crown
    let baseR;
    if (t < 0.28) {
      baseR = 14.2 + Math.sin((t / 0.28) * Math.PI * 0.5) * 3.1;
    } else if (t < 0.72) {
      const u = (t - 0.28) / 0.44;
      baseR = 17.3 - u * 5.8;
    } else {
      const u = (t - 0.72) / 0.28;
      baseR = 11.5 * Math.pow(1 - u, 0.88) + 1.2;
    }

    const rMax = Math.ceil(baseR + 3.5);
    for (let z = stackZ - rMax; z <= stackZ + rMax; z += 1) {
      for (let x = stackX - rMax; x <= stackX + rMax; x += 1) {
        const dx = x - stackX;
        const dz = z - stackZ;
        const dist = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);
        // Organic straw clumping without periodic modulo checkerboards
        const clump = (fbm3D(x * 0.16, y * 0.14, z * 0.16, 4201) - 0.5) * 2.8;
        const stalk = (fbm2D(angle * 4.2, y * 0.22, 4229) - 0.5) * 1.9;
        const localR = baseR + clump + stalk * (1 - t * 0.55);
        if (dist > localR) continue;

        // Leave interior slightly hollow only deep inside if desired; keep solid for clean silhouette
        if (dist < localR - 2.6 && y > baseY + 2 && y < baseY + stackH - 3) continue;

        const isRopeBand = (y >= baseY + 11 && y <= baseY + 13) && dist >= localR - 1.6;
        let col;
        let mat = 'thatch';
        if (isRopeBand) {
          col = ropeFn(x, y, z);
          mat = 'cloth';
        } else {
          const sunTone = fbm3D(x * 0.12, y * 0.18, z * 0.12, 4259) * 0.65 + t * 0.45;
          if (sunTone > 0.72) col = strawSunFn(x, y, z);
          else if (sunTone > 0.36) col = strawGoldFn(x, y, z);
          else col = strawShadowFn(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Windswept crown wisp and drooping eaves tufts
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + hash2i(i, 3, 4301) * 0.45;
    const rx = Math.cos(a) * 15.8;
    const rz = Math.sin(a) * 15.8;
    strand(g, [
      [stackX + rx * 0.85, baseY + 14, stackZ + rz * 0.85],
      [stackX + rx * 1.08, baseY + 9, stackZ + rz * 1.08],
      [stackX + rx * 1.15, baseY + 5, stackZ + rz * 1.15],
    ], strawGoldFn, 0.7, 'thatch');
  }
  strand(g, [
    [stackX, baseY + stackH - 2, stackZ],
    [stackX + 1, baseY + stackH + 3, stackZ - 1],
    [stackX + 3, baseY + stackH + 6, stackZ - 2],
  ], strawSunFn, 0.65, 'thatch');

  // 4. Companion bound rectangular straw bale offset on +X
  const bx0 = CX + 13;
  const bx1 = CX + 25;
  const bz0 = CZ - 8;
  const bz1 = CZ + 5;
  const baleBase = Math.max(2, moundH[CZ * W + (CX + 19)] || 3);
  for (let y = baleBase; y <= baleBase + 10; y += 1) {
    for (let z = bz0; z <= bz1; z += 1) {
      for (let x = bx0; x <= bx1; x += 1) {
        const edgeX = Math.min(x - bx0, bx1 - x);
        const edgeZ = Math.min(z - bz0, bz1 - z);
        const edgeY = Math.min(y - baleBase, baleBase + 10 - y);
        const n = fbm3D(x * 0.25, y * 0.25, z * 0.25, 4409);
        // Round corners softly
        if (edgeX === 0 && edgeZ === 0) continue;
        if (edgeY === 0 && (edgeX === 0 || edgeZ === 0)) continue;
        const isTwine = (z === bz0 + 3 || z === bz1 - 3) && (edgeX <= 1 || edgeY <= 1);
        if (isTwine) {
          g.set(x, y, z, ropeFn(x, y, z), 'cloth');
        } else {
          const c = n > 0.6 ? strawSunFn(x, y, z) : n > 0.28 ? strawGoldFn(x, y, z) : strawShadowFn(x, y, z);
          g.set(x, y, z, c, 'thatch');
        }
      }
    }
  }

  // 5. Diagonally leaning ash-wood hay fork with forged-iron tines seated into the haystack
  const forkBaseX = stackX + 12;
  const forkBaseY = baseY + 12;
  const forkBaseZ = stackZ + 9;
  const forkTopX = stackX + 20;
  const forkTopY = baseY + 38;
  const forkTopZ = stackZ + 17;

  // Main wooden handle
  strand(g, [
    [forkBaseX, forkBaseY, forkBaseZ],
    [forkBaseX + 4, forkBaseY + 13, forkBaseZ + 4],
    [forkTopX, forkTopY, forkTopZ],
  ], ashHandleFn, 0.75, 'timber');

  // T-grip crossbar
  strand(g, [
    [forkTopX - 3, forkTopY + 1, forkTopZ + 1],
    [forkTopX + 3, forkTopY + 1, forkTopZ - 1],
  ], ashHandleFn, 0.65, 'timber');

  // Forged-iron collar & curved shoulder bar
  g.ellipsoid(forkBaseX, forkBaseY, forkBaseZ, 1.3, 1.3, 1.3, ironFn, 'iron');
  strand(g, [
    [forkBaseX - 3, forkBaseY - 2, forkBaseZ - 1],
    [forkBaseX, forkBaseY - 1, forkBaseZ],
    [forkBaseX + 3, forkBaseY - 2, forkBaseZ + 1],
  ], ironFn, 0.55, 'iron');

  // Three curved iron tines plunging cleanly into the haystack
  for (const off of [-3, 0, 3]) {
    strand(g, [
      [forkBaseX + off, forkBaseY - 2, forkBaseZ + off * 0.35],
      [forkBaseX + off - 1, forkBaseY - 6, forkBaseZ + off * 0.35 - 2],
      [forkBaseX + off - 2, forkBaseY - 10, forkBaseZ + off * 0.35 - 4],
    ], ironFn, 0.45, 'iron');
  }

  return finish(id, g, ctx, {
    entryId,
    spec,
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
