/**
 * @file src/content/packs/subterranean/standalone/w7_wonder_c1_sub_s4_giant_biolum_canopy_forest.js
 * Wave S2W7B-W02 Seat 2 standalone micro-voxel subterranean wonder:
 * `c1_sub_s4_giant_biolum_canopy_forest` (Giant Bioluminescent Canopy Forest).
 *
 * Tags: W-DRY (Stratum 4 towering fungal canopy with glowing gill undersides and spore shelves).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped humus strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_sub_s4_giant_biolum_canopy_forest';
export const VOXEL_SIZE = 0.05;

const W = 152;
const H = 168;
const D = 152;
const CX = 76;
const CZ = 76;

const r4 = (n) => Number(n.toFixed(4));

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
  name: '巨型荧光伞菌冠林',
  nameEn: 'Giant Bioluminescent Canopy Mushroom Forest',
  category: 'subterranean_wonder',
  subCategory: 'stratum_4_fungal_canopy',
  stratumIndex: 4,
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'subterranean', 'stratum_4', 'fungal', 'bioluminescent', 'canopy']),
  semanticMaterials: Object.freeze(['stone', 'moss', 'mineral', 'emissive_rune', 'timber']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_canopy_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 2.95 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.65, z: 1.9 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 3.15 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'biolum_canopy_clue',
      kind: 'clue',
      socket: 'sock_canopy_clue',
      at: Object.freeze([0.0, 0.65, 1.9]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#2f4d4b',
  fogTintHex: '#182928',
  fogDensity: 0.0085,
  keyLightHex: '#63d2be',
  keyLightIntensity: 0.72,
  secondaryGlowHex: '#9d7fe0',
  particleHint: 'drifting_faint_spores',
  windStrength: 0.08,
});

function pickHumusColor(x, y, z) {
  const warp = y + 2.4 * fbm2(x * 0.09, z * 0.09, 17);
  const n = hash3i(x, y, z, 31);
  if (warp < 8) return n < 0.5 ? 0x3a322d : 0x453b35;
  if (warp < 16) return n < 0.45 ? 0x4c4037 : n < 0.8 ? 0x56483e : 0x3f4e3c;
  return n < 0.5 ? 0x435f43 : n < 0.82 ? 0x385239 : 0x516e49;
}

function sculptCanopyMushroom(g, cx, cz, baseY, height, stemR, capR, capThick, isViolet) {
  const stemMid = baseY + Math.floor(height * 0.55);
  const leanX = Math.round((hash2i(cx, cz, 71) - 0.5) * 8);
  const leanZ = Math.round((hash2i(cx, cz, 97) - 0.5) * 8);

  // Curved organic stipe with flared root buttress
  for (let y = baseY; y <= baseY + height; y++) {
    const t = (y - baseY) / Math.max(1, height);
    const sx = cx + Math.round(leanX * Math.sin(t * Math.PI * 0.65));
    const sz = cz + Math.round(leanZ * Math.sin(t * Math.PI * 0.65));
    const flare = t < 0.22 ? (1 - t / 0.22) * stemR * 0.9 : 0;
    const taper = t > 0.7 ? (t - 0.7) * 0.35 * stemR : 0;
    const r = Math.max(2, stemR + flare - taper);
    const ir = Math.ceil(r + 1);
    for (let dx = -ir; dx <= ir; dx++) {
      for (let dz = -ir; dz <= ir; dz++) {
        const d2 = dx * dx + dz * dz;
        if (d2 <= r * r + (hash3i(sx + dx, y, sz + dz, 103) - 0.5) * 1.6) {
          const n = hash3i(sx + dx, y, sz + dz, 127);
          const col = n < 0.45 ? 0xc2b8a3 : n < 0.8 ? 0xb1a690 : 0x9b907d;
          g.set(sx + dx, y, sz + dz, col, 'timber');
        }
      }
    }
    // Delicate ring collar near upper stipe
    if (y === stemMid + Math.floor(height * 0.2)) {
      const cr = Math.ceil(r + 2.2);
      for (let dx = -cr; dx <= cr; dx++) {
        for (let dz = -cr; dz <= cr; dz++) {
          const d = Math.hypot(dx, dz);
          if (d >= r - 0.5 && d <= r + 1.8 && hash2i(sx + dx, sz + dz, 149) > 0.2) {
            g.set(sx + dx, y, sz + dz, 0x8fbcae, 'mineral');
          }
        }
      }
    }
  }

  // Layered dome cap with bioluminescent gill underside
  const topX = cx + Math.round(leanX * Math.sin(Math.PI * 0.65));
  const topZ = cz + Math.round(leanZ * Math.sin(Math.PI * 0.65));
  const capBaseY = baseY + height - 2;
  const ir = Math.ceil(capR + 2);
  for (let dx = -ir; dx <= ir; dx++) {
    for (let dz = -ir; dz <= ir; dz++) {
      const d = Math.hypot(dx, dz);
      const wave = (fbm2((topX + dx) * 0.14, (topZ + dz) * 0.14, 181 + cx) - 0.5) * 3.2;
      const effR = capR + wave;
      if (d > effR) continue;
      const dome = Math.max(0, 1 - (d / effR) * (d / effR));
      const topH = Math.max(1, Math.round(capThick * Math.pow(dome, 0.72)));
      const gillY = capBaseY + Math.round((1 - dome) * -1.4);

      // Glowing underside gill radial modulation using smooth angle noise
      const ang = Math.atan2(dz, dx);
      const gillRidges = Math.sin(ang * 14 + fbm2(dx * 0.15, dz * 0.15, 193) * 1.6);
      if (d > stemR * 0.6) {
        const gillCol = isViolet
          ? (gillRidges > 0.1 ? 0x9b72f2 : 0x7352c4)
          : (gillRidges > 0.1 ? 0x4ee6c8 : 0x2ea69a);
        g.set(topX + dx, gillY, topZ + dz, gillCol, 'emissive_rune');
      }

      for (let dy = 1; dy <= topH; dy++) {
        const n = hash3i(topX + dx, gillY + dy, topZ + dz, 211);
        const isTop = dy === topH;
        let col;
        if (isViolet) {
          col = isTop ? (n < 0.35 ? 0x5c3e8e : n < 0.75 ? 0x4a3273 : 0x7b56b8) : 0x3b2a5c;
        } else {
          col = isTop ? (n < 0.35 ? 0x2f7d73 : n < 0.75 ? 0x25635d : 0x44a395) : 0x1e4d49;
        }
        g.set(topX + dx, gillY + dy, topZ + dz, col, isTop ? 'moss' : 'mineral');
      }
      // Subtle bioluminescent cap flecks
      if (hash2i(topX + dx, topZ + dz, 239 + cz) > 0.93 && d < effR * 0.85) {
        g.set(topX + dx, gillY + topH + 1, topZ + dz, isViolet ? 0xc4b5fd : 0x8ef5e2, 'emissive_rune');
      }
    }
  }
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);
  const groundH = new Int16Array(W * D);

  // Domain-warped damp karst & humus mound
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 68;
      const dz = (z - CZ) / 68;
      const r = Math.hypot(dx, dz);
      const edgeNoise = (fbm2(x * 0.055, z * 0.055, 11) - 0.5) * 0.24;
      if (r + edgeNoise > 0.97) continue;

      const hill = fbm2(x * 0.045, z * 0.045, 29) * 14 + fbm2(x * 0.11, z * 0.11, 53) * 5;
      const rimFalloff = Math.max(0, 1 - Math.pow((r + edgeNoise) / 0.97, 2.4));
      const h = Math.max(3, Math.round((5 + hill) * rimFalloff));
      groundH[x * D + z] = h;

      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        const col = pickHumusColor(x, y, z);
        g.set(x, y, z, col, isTop ? 'moss' : 'stone');
      }
    }
  }

  // Towering canopy mushrooms (primary emerald-teal + secondary violet accents)
  const mushrooms = [
    { x: CX, z: CZ - 8, h: 102, sr: 7, cr: 31, ct: 14, violet: false },
    { x: CX - 30, z: CZ + 6, h: 78, sr: 5.5, cr: 24, ct: 11, violet: true },
    { x: CX + 31, z: CZ + 10, h: 84, sr: 6, cr: 26, ct: 12, violet: false },
    { x: CX - 22, z: CZ - 30, h: 66, sr: 4.5, cr: 20, ct: 9, violet: false },
    { x: CX + 24, z: CZ - 28, h: 70, sr: 4.8, cr: 21, ct: 10, violet: true },
    { x: CX - 10, z: CZ + 26, h: 42, sr: 3.2, cr: 14, ct: 7, violet: false },
    { x: CX + 14, z: CZ + 30, h: 36, sr: 2.8, cr: 12, ct: 6, violet: true },
  ];

  for (const m of mushrooms) {
    const by = Math.max(3, groundH[m.x * D + m.z] - 2);
    sculptCanopyMushroom(g, m.x, m.z, by, m.h, m.sr, m.cr, m.ct, m.violet);
  }

  // Grounded bioluminescent fern/spore tufts scattered via deterministic noise
  for (let i = 0; i < 48; i++) {
    const tx = 20 + Math.floor(hash2i(i, 1, 307) * (W - 40));
    const tz = 20 + Math.floor(hash2i(i, 2, 311) * (D - 40));
    const by = groundH[tx * D + tz];
    if (by < 4) continue;
    const h = 3 + Math.floor(hash2i(i, 3, 313) * 6);
    const violet = hash2i(i, 4, 317) > 0.62;
    for (let dy = 1; dy <= h; dy++) {
      g.set(tx, by + dy, tz, violet ? 0x7c62b5 : 0x4b9e84, 'moss');
    }
    g.set(tx, by + h + 1, tz, violet ? 0xb497f5 : 0x6ef0d6, 'emissive_rune');
  }

  // Hanging aerial hyphae strands draped from primary canopy rim
  for (let s = 0; s < 14; s++) {
    const ang = (s / 14) * Math.PI * 2 + hash2i(s, 7, 353) * 0.28;
    const rad = 18 + hash2i(s, 9, 359) * 10;
    const sx = CX + Math.round(Math.cos(ang) * rad);
    const sz = CZ - 8 + Math.round(Math.sin(ang) * rad);
    const topY = 104 + Math.round(hash2i(s, 11, 367) * 6);
    const drop = 16 + Math.round(hash2i(s, 13, 373) * 20);
    strand(g, [[sx, topY, sz], [sx, topY - drop, sz]], 0x3b7a6d, 0, 'moss');
    g.set(sx, topY - drop, sz, 0x7ff5df, 'emissive_rune');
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
  handle.groundOffsetY = r4(0);
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  return buildGeometry(id, ctx);
}

export default build;
