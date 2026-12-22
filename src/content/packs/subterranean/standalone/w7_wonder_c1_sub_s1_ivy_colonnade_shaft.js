import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_sub_s1_ivy_colonnade_shaft';
export const VOXEL_SIZE = 0.05;
export const W = 128;
export const H = 136;
export const D = 128;

function hash2i(x, z, seed = 0) {
  let h = (x * 374761393 + z * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 0) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 0) {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const xf = smooth(x - xi);
  const zf = smooth(z - zi);
  const a = hash2i(xi, zi, seed);
  const b = hash2i(xi + 1, zi, seed);
  const c = hash2i(xi, zi + 1, seed);
  const d = hash2i(xi + 1, zi + 1, seed);
  return a + (b - a) * xf + (c - a) * zf + (a - b - c + d) * xf * zf;
}

function fbm2(x, z, seed = 0) {
  return (
    noise2(x, z, seed) * 0.55 +
    noise2(x * 2.05 + 5.1, z * 2.05 - 7.3, seed + 19) * 0.30 +
    noise2(x * 4.13 - 4.7, z * 4.13 + 3.9, seed + 47) * 0.15
  );
}

function pickPalette(val, arr) {
  const idx = Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)));
  return arr[idx];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  id: 'ivy_colonnade_shaft_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xebe6d5,
  fogHex: 0x33443c,
  fogDensity: 0.006,
  particleHint: 'sunlit_dust_motes',
  windStrength: 0.12,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_colonnade_arch',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect ivy-draped colonnade piers',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.05 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 1.25, z: 0.95 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.35 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'shelter_under_lintel',
    kind: 'shelter',
    portId: 'shelter',
    label: 'Take shelter beside the intact shaft pier',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: -1.45, y: 0, z: 0.55 }),
      yaw: Math.PI * 0.5,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: -1.05, y: 0.25, z: -0.35 }),
      yaw: Math.PI * 0.5,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: -1.65, y: 0, z: 0.75 }),
      yaw: Math.PI * 0.5,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_colonnade_arch',
      at: Object.freeze([0.0, 1.25, 0.95]),
    }),
    Object.freeze({
      id: 'shelter',
      kind: 'rest',
      socket: 'shelter_under_lintel',
      at: Object.freeze([-1.05, 0.25, -0.35]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const cliffPalette = [0x6e685f, 0x7d776e, 0x5c564f, 0x8f887d];
  const mossPalette = [0x4f772d, 0x5c8a28, 0x6a994e, 0x3f6212];
  const turfPalette = [0x5c8a28, 0x6a994e, 0x84a942];
  const ashlar = paint('ashlar', 0x8d867c);
  const ashlarLight = paint('ashlar', 0x9c958a);

  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded subterranean limestone shaft floor & mossy flagstones
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / (W * 0.44);
      const dz = (z - cz) / (D * 0.44);
      const r = Math.hypot(dx, dz);
      const warp = (fbm2(x * 0.055, z * 0.055, 107) - 0.5) * 0.24;
      if (r + warp > 1.0) continue;

      const floorH = Math.max(3, Math.round(3 + (r > 0.72 ? (r - 0.72) * 18 : 0) + fbm2(x * 0.07, z * 0.07, 223) * 2.5));
      for (let y = 0; y <= floorH; y++) {
        const n = hash3i(x, y, z, 311);
        if (y === floorH && r < 0.72) {
          g.set(x, y, z, n > 0.4 ? ashlar(x, y, z) : pickPalette(fbm2(x * 0.09, z * 0.09, 401), mossPalette), 'moss');
        } else if (y === floorH) {
          g.set(x, y, z, pickPalette(n, turfPalette), 'leaf');
        } else {
          g.set(x, y, z, pickPalette(n, cliffPalette), 'stone');
        }
      }
    }
  }

  // 2. Curved rear limestone shaft wall curving high around the north arc
  for (let z = 8; z <= 64; z++) {
    for (let x = 10; x <= W - 10; x++) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      if (r < 42 || r > 56) continue;
      if (dz > -6) continue;

      const wallTop = Math.min(H - 6, Math.round(88 + fbm2(x * 0.045, z * 0.045, 521) * 36));
      for (let y = 3; y <= wallTop; y++) {
        const strata = fbm2(x * 0.04, y * 0.09, 613);
        const n = hash3i(x, y, z, 659);
        if (y >= wallTop - 3) {
          g.set(x, y, z, pickPalette(n, turfPalette), 'leaf');
        } else {
          g.set(x, y, z, pickPalette(strata, cliffPalette), 'stone');
        }
      }
    }
  }

  // 3. Classical colonnade piers (2 intact supporting a broken lintel, 2 broken at staggered heights)
  const piers = [
    { x: 42, z: 48, topY: 96, intact: true },
    { x: 86, z: 48, topY: 96, intact: true },
    { x: 42, z: 84, topY: 64, intact: false },
    { x: 86, z: 84, topY: 42, intact: false },
  ];

  for (const p of piers) {
    // Stepped plinth base
    g.box(p.x - 8, 3, p.z - 8, p.x + 8, 9, p.z + 8, ashlarLight(p.x, 6, p.z), 'stone');
    g.box(p.x - 6, 10, p.z - 6, p.x + 6, 14, p.z + 6, ashlar(p.x, 12, p.z), 'stone');
    // Fluted column shaft
    for (let y = 14; y <= p.topY; y++) {
      const frac = (y - 14) / Math.max(1, p.topY - 14);
      const rad = p.intact ? 5.2 - frac * 0.5 : 5.2;
      for (let dz = -6; dz <= 6; dz++) {
        for (let dx = -6; dx <= 6; dx++) {
          const dist = Math.hypot(dx, dz);
          if (dist > rad) continue;
          if (!p.intact && y > p.topY - 6 && hash3i(p.x + dx, y, p.z + dz, 733) > 0.65) continue;
          g.set(p.x + dx, y, p.z + dz, ashlar(p.x + dx, y, p.z + dz), 'stone');
        }
      }
    }
    if (p.intact) {
      // Capital
      g.box(p.x - 7, p.topY + 1, p.z - 7, p.x + 7, p.topY + 6, p.z + 7, ashlarLight(p.x, p.topY, p.z), 'stone');
    }
  }

  // Carved lintel beam bridging the two intact rear piers
  g.box(34, 103, 42, 94, 113, 54, ashlarLight(64, 108, 48), 'stone');
  g.box(36, 114, 43, 92, 116, 53, ashlar(64, 115, 48), 'stone');
  // Moss carpet along the lintel top
  for (let z = 43; z <= 53; z++) {
    for (let x = 36; x <= 92; x++) {
      if (fbm2(x * 0.12, z * 0.12, 811) > 0.34) {
        g.set(x, 117, z, pickPalette(hash2i(x, z, 823), mossPalette), 'moss');
      }
    }
  }

  // Fallen column drum resting organically on the foreground floor
  for (let dy = -4; dy <= 4; dy++) {
    for (let dz = -4; dz <= 4; dz++) {
      if (Math.hypot(dy, dz) > 4.2) continue;
      for (let x = 58; x <= 74; x++) {
        g.set(x, 8 + dy, 92 + dz, ashlar(x, 8 + dy, 92 + dz), 'stone');
      }
    }
  }

  // 4. Hanging ivy curtains draped from the lintel and shaft rim via strand()
  const ivySeeds = [
    [38, 115, 53, 44], [48, 116, 53, 38], [58, 116, 53, 52],
    [68, 116, 53, 46], [79, 115, 53, 34], [89, 115, 53, 49],
    [36, 106, 44, 30], [92, 104, 44, 28],
    [42, 62, 89, 22], [86, 40, 88, 18],
  ];
  for (let i = 0; i < ivySeeds.length; i++) {
    const [ix, iy, iz, len] = ivySeeds[i];
    const sway = (hash2i(ix, iz, 919) - 0.5) * 8;
    const midY = Math.max(12, iy - len * 0.5);
    const botY = Math.max(6, iy - len);
    const col = pickPalette(hash2i(ix, iz, 929), mossPalette);
    strand(g, [[ix, iy, iz], [ix + sway * 0.5, midY, iz + 1], [ix + sway, botY, iz + 2]], col, 1, 'moss');
  }

  return finish(id, g, ctx, {
    fluidContainers,
    fluidSources,
    atmosphereProfile,
    interactionSockets,
    atomicSpec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
