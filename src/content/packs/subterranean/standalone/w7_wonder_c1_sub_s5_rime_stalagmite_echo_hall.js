/**
 * @file src/content/packs/subterranean/standalone/w7_wonder_c1_sub_s5_rime_stalagmite_echo_hall.js
 * Wave S2W7B-W02 Seat 2 standalone micro-voxel subterranean wonder:
 * `c1_sub_s5_rime_stalagmite_echo_hall` (Rime Stalagmite Echo Hall).
 *
 * Tags: W-DRY (Stratum 5 acoustic cavern hall framed by frost-ringed stalagmites).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped karst strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_sub_s5_rime_stalagmite_echo_hall';
export const VOXEL_SIZE = 0.05;

const W = 156;
const H = 152;
const D = 148;
const CX = 78;
const CZ = 74;

function hash2i(ix, iz, seed = 0) {
  let h = (Math.imul(ix | 0, 374761393) ^ Math.imul(iz | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(ix, iy, iz, seed = 0) {
  let h = (
    Math.imul(ix | 0, 374761393) ^
    Math.imul(iy | 0, 668265263) ^
    Math.imul(iz | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function valueNoise2(x, z, seed = 0) {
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

function fbm2(x, z, seed = 0) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.03 + 11.7, z * 2.03 - 7.3, seed + 19) * 0.29 +
    valueNoise2(x * 4.11 - 5.1, z * 4.11 + 13.9, seed + 47) * 0.15
  );
}

export const spec = Object.freeze({
  id: entryId,
  name: '雾凇石笋回音厅',
  nameEn: 'Rime Stalagmite Echo Hall',
  category: 'subterranean_wonder',
  subCategory: 'stratum_5_rime_echo_hall',
  stratumIndex: 5,
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'subterranean', 'stratum_5', 'rime', 'stalagmite', 'echo_hall']),
  semanticMaterials: Object.freeze(['stone', 'ice', 'snow', 'mineral', 'ashlar']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_echo_hall_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.65 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.65, z: 1.4 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.85 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'rime_echo_hall_clue',
      kind: 'clue',
      socket: 'sock_echo_hall_clue',
      at: Object.freeze([0.0, 0.65, 1.4]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#3c5061',
  fogTintHex: '#1f2b36',
  fogDensity: 0.0075,
  keyLightHex: '#b8d7eb',
  keyLightIntensity: 0.68,
  secondaryGlowHex: '#e3f2fa',
  particleHint: 'frost_rime_drift',
  windStrength: 0.04,
});

function pickKarstColor(x, y, z) {
  const warp = y + 2.4 * fbm2(x * 0.09, z * 0.09, 29);
  const n = hash3i(x, y, z, 53);
  if (warp < 14) return n < 0.5 ? 0x454c54 : 0x525a63;
  if (warp < 36) return n < 0.45 ? 0x5f6873 : n < 0.8 ? 0x6f7a85 : 0x4f5861;
  return n < 0.5 ? 0x7e8a96 : n < 0.85 ? 0x919ea8 : 0x68737d;
}

function sculptRimeStalagmite(g, cx, cz, baseY, height, baseR) {
  for (let y = baseY; y <= baseY + height; y++) {
    const t = (y - baseY) / Math.max(1, height);
    // Natural dripstone ring bulges via smooth noise (no modulo)
    const ring = 1.0 + Math.sin(t * 17.0 + hash2i(cx, cz, 89) * 6.28) * 0.14 * (1 - t * 0.6);
    const taper = Math.pow(Math.max(0.08, 1 - t * 0.88), 0.78);
    const r = Math.max(1.2, baseR * taper * ring);
    const ir = Math.ceil(r + 1);
    for (let dx = -ir; dx <= ir; dx++) {
      for (let dz = -ir; dz <= ir; dz++) {
        const d = Math.hypot(dx, dz);
        if (d <= r + (hash3i(cx + dx, y, cz + dz, 97) - 0.5) * 0.6) {
          const isOuter = d > r - 1.15;
          const frostMask = fbm2((cx + dx) * 0.15, (y + cz + dz) * 0.11, 131);
          const isRime = isOuter && (t > 0.35 || frostMask > 0.52);
          const col = isRime
            ? (frostMask > 0.68 ? 0xe6f2fa : 0xc2dced)
            : pickKarstColor(cx + dx, y, cz + dz);
          g.set(cx + dx, y, cz + dz, col, isRime ? 'snow' : 'stone');
        }
      }
    }
  }
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);
  const groundH = new Int16Array(W * D);

  // Amphitheater-like acoustic hall floor with gentle terraced rime ledges
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 73;
      const dz = (z - CZ) / 68;
      const r = Math.hypot(dx, dz);
      const edgeNoise = (fbm2(x * 0.055, z * 0.055, 11) - 0.5) * 0.2;
      if (r + edgeNoise > 0.97) continue;

      const bowl = Math.pow(Math.min(1, r / 0.95), 2.1) * 16;
      const noise = fbm2(x * 0.075, z * 0.075, 43) * 4.5;
      const h = Math.max(4, Math.round(5 + bowl + noise));
      groundH[x * D + z] = h;

      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        const rime = isTop && fbm2(x * 0.12, z * 0.12, 67) > 0.48;
        const col = rime ? 0xd2e6f2 : pickKarstColor(x, y, z);
        g.set(x, y, z, col, rime ? 'snow' : 'stone');
      }
    }
  }

  // Ring of tall frost-ringed stalagmite columns framing the echo chamber
  const ringCount = 9;
  for (let i = 0; i < ringCount; i++) {
    // Open front entrance facing +Z
    const ang = -Math.PI * 0.95 + (i / (ringCount - 1)) * (Math.PI * 1.9 - 0.6) + 0.3;
    if (Math.sin(ang) > 0.85) continue;
    const rad = 34 + (hash2i(i, 1, 173) - 0.5) * 10;
    const sx = CX + Math.round(Math.cos(ang) * rad);
    const sz = CZ + Math.round(Math.sin(ang) * rad);
    const by = Math.max(4, groundH[sx * D + sz] - 2);
    const h = 48 + Math.round(hash2i(i, 2, 179) * 58);
    const baseR = 5.5 + hash2i(i, 3, 181) * 4.2;
    sculptRimeStalagmite(g, sx, sz, by, h, baseR);
  }

  // Central acoustic sounding stalagmite triad
  const centerCols = [
    { x: CX - 8, z: CZ - 8, h: 92, r: 8.2 },
    { x: CX + 10, z: CZ - 10, h: 78, r: 7.0 },
    { x: CX + 2, z: CZ + 4, h: 52, r: 5.5 },
  ];
  for (const c of centerCols) {
    const by = Math.max(4, groundH[c.x * D + c.z] - 2);
    sculptRimeStalagmite(g, c.x, c.z, by, c.h, c.r);
  }

  // Carved flat acoustic listening stone dais at front-center
  const daisR = 11;
  for (let dx = -daisR; dx <= daisR; dx++) {
    for (let dz = -daisR; dz <= daisR; dz++) {
      if (dx * dx + dz * dz > daisR * daisR) continue;
      const px = CX + dx;
      const pz = CZ + 28 + dz;
      const by = groundH[px * D + pz];
      for (let y = by; y <= by + 3; y++) {
        g.set(px, y, pz, y === by + 3 ? 0x99acb8 : 0x67727d, y === by + 3 ? 'mineral' : 'ashlar');
      }
    }
  }

  g.pruneFloatingVoxels?.({ policy: 'ground' });
  effectiveCtx?.inspectGrid?.(g, 'root');
  const handle = finish(targetId, g, effectiveCtx, {
    spec,
    interactionSockets,
    atomicSpec,
    fluidContainers,
    fluidSources,
    atmosphereProfile,
    groundOffsetY: 0,
  });
  handle.id = targetId;
  handle.entryId = entryId;
  handle.spec = spec;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.atmosphereProfile = atmosphereProfile;
  handle.groundOffsetY = 0;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  return buildGeometry(id, ctx);
}

export default build;
