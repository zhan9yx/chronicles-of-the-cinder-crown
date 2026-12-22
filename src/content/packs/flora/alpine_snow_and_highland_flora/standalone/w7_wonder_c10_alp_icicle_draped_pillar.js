import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_alp_icicle_draped_pillar';
export const VOXEL_SIZE = 0.05;
export const W = 96;
export const H = 136;
export const D = 96;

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
    noise2(x * 2.03 + 6.7, z * 2.03 - 4.9, seed + 19) * 0.30 +
    noise2(x * 4.17 - 3.3, z * 4.17 + 7.1, seed + 47) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  id: 'icicle_draped_pillar_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xe3f0f8,
  fogHex: 0xc9dbe6,
  fogDensity: 0.005,
  particleHint: 'drifting_frost_crystals',
  windStrength: 0.24,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_icicle_pillar',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect glacial icicle curtains draping the basalt pillar',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.05 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 1.45, z: 0.95 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.35 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'rest_pillar_lee',
    kind: 'rest',
    portId: 'rest',
    label: 'Take shelter on the leeward side of the stone pillar',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 1.45, y: 0, z: 0.85 }),
      yaw: -Math.PI * 0.5,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.95, y: 0.35, z: 0.25 }),
      yaw: -Math.PI * 0.5,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 1.75, y: 0, z: 0.95 }),
      yaw: -Math.PI * 0.5,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_icicle_pillar',
      at: Object.freeze([0.0, 1.45, 0.95]),
    }),
    Object.freeze({
      id: 'rest',
      kind: 'rest',
      socket: 'rest_pillar_lee',
      at: Object.freeze([0.95, 0.35, 0.25]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const rockPalette = [0x40464e, 0x525963, 0x333840, 0x666f7a];
  const snowPalette = [0xf2f7fb, 0xe1ecf5, 0xd1e1ee, 0xbad0e2];
  const icePalette = [0x82c4db, 0x5da9c9, 0xa8dced, 0xcbeaf5];
  const ashlar = paint('ashlar', 0x4f565f);

  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded snow-draped scree mound (y = 0)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 36;
      const dz = (z - cz) / 36;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.06, z * 0.06, 127) - 0.5) * 0.26;
      if (r > 1.0) continue;
      const topY = Math.max(2, Math.round(3 + (1 - r) * 7 + fbm2(x * 0.08, z * 0.08, 239) * 3));
      for (let y = 0; y <= topY; y++) {
        const n3 = hash3i(x, y, z, 331);
        g.set(x, y, z, y >= topY - 1 ? pickPalette(n3, snowPalette) : pickPalette(n3, rockPalette), 'snow');
      }
    }
  }

  // 2. Stratified weathered basalt pillar core (y = 4..98)
  for (let y = 4; y <= 98; y++) {
    const t = (y - 4) / 94;
    const radBase = 17 - t * 3.5;
    for (let dz = -20; dz <= 20; dz++) {
      for (let dx = -20; dx <= 20; dx++) {
        const dist = Math.hypot(dx, dz);
        const strata = fbm2(Math.atan2(dz, dx) * 1.4, y * 0.09, 439);
        const limit = radBase + (strata - 0.5) * 5.2;
        if (dist > limit) continue;
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        const col = strata > 0.65 ? ashlar(px, y, pz) : pickPalette(hash3i(px, y, pz, 461), rockPalette);
        g.set(px, y, pz, col, 'ice');
      }
    }
  }

  // 3. Broad overhanging cornice cap + thick alpine snow pillow (y = 92..126)
  for (let y = 92; y <= 116; y++) {
    const t = (y - 92) / 24;
    const rad = 18 + Math.sin(t * Math.PI * 0.85) * 14;
    for (let dz = -34; dz <= 34; dz++) {
      for (let dx = -34; dx <= 34; dx++) {
        const dist = Math.hypot(dx, dz);
        const warp = (fbm2((cx + dx) * 0.09, (cz + dz) * 0.09, 541) - 0.5) * 6.5;
        if (dist > rad + warp) continue;
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        const col = y >= 106 ? pickPalette(hash3i(px, y, pz, 577), snowPalette) : pickPalette(hash3i(px, y, pz, 593), rockPalette);
        g.set(px, y, pz, col, 'ice');
      }
    }
  }
  // Domed snow crown
  for (let y = 116; y <= 128; y++) {
    const t = (y - 116) / 12;
    const rad = 26 * Math.sqrt(Math.max(0.06, 1 - t * t));
    for (let dz = -28; dz <= 28; dz++) {
      for (let dx = -28; dx <= 28; dx++) {
        const dist = Math.hypot(dx, dz) + (fbm2((cx + dx) * 0.11, (cz + dz) * 0.11, 617) - 0.5) * 3.0;
        if (dist > rad) continue;
        g.set(Math.round(cx + dx), y, Math.round(cz + dz), pickPalette(hash3i(dx, y, dz, 631), snowPalette), 'snow');
      }
    }
  }

  // 4. Ring of hanging pale-cyan and glacial-blue icicle curtains draping off overhang
  const icicleCount = 26;
  for (let i = 0; i < icicleCount; i++) {
    const ang = (i / icicleCount) * Math.PI * 2 + (hash2i(i, 7, 709) - 0.5) * 0.16;
    const rad = 24 + (hash2i(i, 13, 727) - 0.5) * 5;
    const ix = Math.round(cx + Math.cos(ang) * rad);
    const iz = Math.round(cz + Math.sin(ang) * rad);
    const len = 18 + Math.floor(hash2i(ix, iz, 751) * 44);
    const topY = 96;
    const botY = Math.max(18, topY - len);
    const rBase = hash2i(ix, iz, 769) > 0.65 ? 2 : 1;

    for (let y = topY; y >= botY; y--) {
      const f = (topY - y) / Math.max(1, topY - botY);
      const r = f < 0.35 ? rBase : f < 0.78 ? Math.max(0, rBase - 1) : 0;
      const col = f < 0.25 ? icePalette[3] : f < 0.65 ? icePalette[0] : icePalette[1];
      if (r > 0) {
        g.ellipsoid(ix, y, iz, r, 1, r, col, 'ice');
      } else {
        g.set(ix, y, iz, col, 'ice');
      }
    }
  }

  // Thin frosted ice ribs clinging to the lower pillar shaft
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + 0.4;
    const sx = Math.round(cx + Math.cos(ang) * 16);
    const sz = Math.round(cz + Math.sin(ang) * 16);
    strand(g, [[sx, 78, sz], [sx, 48, sz], [Math.round(cx + Math.cos(ang) * 18), 18, Math.round(cz + Math.sin(ang) * 18)]], icePalette[2], 1, 'ice');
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
