import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_fluorite_star_vault_cavern';
export const VOXEL_SIZE = 0.05;
const W = 124;
const H = 120;
const D = 124;

const PAL = Object.freeze({
  rockDark: 0x171c24,
  rockMid: 0x262f3d,
  rockPale: 0x3b495c,
  fluoTeal: 0x26a89c,
  fluoCyan: 0x52ebdb,
  fluoViolet: 0x8259e8,
  fluoBlue: 0x528ff2,
  starCore: 0xe0fffc,
  rimSlate: 0x536378,
});

function hash3i(x, y, z, seed = 9403) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 9403) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 9403) {
  const sx = x / scale;
  const sz = z / scale;
  const ix = Math.floor(sx);
  const iz = Math.floor(sz);
  const fx = sx - ix;
  const fz = sz - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2i(ix, iz, seed);
  const b = hash2i(ix + 1, iz, seed);
  const c = hash2i(ix, iz + 1, seed);
  const d = hash2i(ix + 1, iz + 1, seed);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm2(x, z, baseScale, seed = 9403) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 43) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 97) * 0.16
  );
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'fluorite_star_vault_alignment',
  triggerHint: 'deepwell_astral_echo',
  paletteShiftTint: 0x52ebdb,
});

export const atmosphereProfile = Object.freeze({
  biome: 'deepwell_fluorite_vault',
  ambientTint: 0x76b8c4,
  fogColor: 0x151e2b,
  fogDensity: 0.02,
  emissiveAccent: 0x52ebdb,
  starShimmer: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_vault',
    label: 'Inspect Star Vault',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.95 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 0.75 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.95 }) }),
  }),
  Object.freeze({
    id: 'harvest_fluorite',
    label: 'Gather Fluorite Prism',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.05, y: 0.0, z: 1.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 1.1, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.05, y: 0.0, z: 1.8 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_vault',
      at: Object.freeze([0.0, 1.05, 0.7]),
    }),
    Object.freeze({
      id: 'prism',
      kind: 'resource',
      socket: 'harvest_fluorite',
      at: Object.freeze([1.2, 1.15, 0.85]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Stepped circular cavern floor
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const r = Math.hypot(x - cx, z - cz);
      const n = fbm2(x, z, 16, 9419);
      if (r > 52 + (n - 0.5) * 10) continue;
      const topY = Math.round(7 + Math.max(0, 1.0 - r / 48) * 6 + n * 4.5);
      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        const c = d === 0 ? (n > 0.62 ? PAL.rimSlate : PAL.rockPale) : n > 0.5 ? PAL.rockMid : PAL.rockDark;
        g.set(x, y, z, c, 'mineral');
      }
    }
  }

  // 2. Open-front vaulted cavern dome studded with glowing fluorite star nodes
  for (let x = 8; x < W - 8; x++) {
    for (let z = 8; z < cz + 26; z++) {
      for (let y = 10; y < H - 8; y++) {
        const dx = x - cx;
        const dy = y - 34;
        const dz = z - cz;
        const dist = Math.hypot(dx / 46, dy / 68, dz / 44);
        const n = fbm2(x + y * 0.25, z - y * 0.25, 11, 9511);
        if (dist > 1.06 + (n - 0.5) * 0.14 || dist < 0.78 + (n - 0.5) * 0.08) continue;

        const star = hash3i(x, y, z, 9601);
        const onCeiling = dy > 24 && dist < 0.9;
        let c = n > 0.58 ? PAL.rockPale : n > 0.32 ? PAL.rockMid : PAL.rockDark;
        if (onCeiling && star > 0.94) c = PAL.starCore;
        else if (onCeiling && star > 0.87) c = hash2i(x, z, 9613) > 0.5 ? PAL.fluoCyan : PAL.fluoViolet;
        g.set(x, y, z, c, 'mineral');
      }
    }
  }

  // 3. Erupting floor fluorite prism clusters around the cavern rim
  const spires = [
    { x: cx - 22, z: cz + 14, dx: 5, dy: 28, dz: -4, r: 3.6, violet: true },
    { x: cx - 10, z: cz + 10, dx: -3, dy: 20, dz: 3, r: 2.8, violet: false },
    { x: cx + 22, z: cz + 12, dx: -5, dy: 31, dz: -3, r: 3.9, violet: false },
    { x: cx + 14, z: cz - 6, dx: -6, dy: 34, dz: 4, r: 3.4, violet: true },
    { x: cx - 18, z: cz - 10, dx: 6, dy: 26, dz: 5, r: 3.2, violet: false },
  ];
  for (const sp of spires) {
    strand(
      g,
      [
        [sp.x, 11, sp.z],
        [sp.x + sp.dx * 0.5, 11 + sp.dy * 0.55, sp.z + sp.dz * 0.5],
        [sp.x + sp.dx, 11 + sp.dy, sp.z + sp.dz],
      ],
      {
        radiusStart: sp.r,
        radiusEnd: 0.7,
        colorFn: (t) =>
          t > 0.8
            ? PAL.starCore
            : sp.violet
              ? t > 0.45
                ? PAL.fluoBlue
                : PAL.fluoViolet
              : t > 0.45
                ? PAL.fluoCyan
                : PAL.fluoTeal,
      }
    , 0, 'mineral');
  }

  // Hanging ceiling fluorite stalactite star clusters
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI * 0.85 + (i / 5) * Math.PI * 0.7;
    const sx = cx + Math.cos(a) * 24;
    const sz = cz + Math.sin(a) * 18;
    const len = 16 + Math.round(hash2i(i, 7, 9719) * 12);
    strand(
      g,
      [
        [sx, 86, sz],
        [sx, 86 - len, sz],
      ],
      {
        radiusStart: 2.2,
        radiusEnd: 0.55,
        colorFn: (t) => (t > 0.72 ? PAL.starCore : hash2i(i, 19, 9719) > 0.5 ? PAL.fluoCyan : PAL.fluoViolet),
      }
    , 0, 'mineral');
  }

  paint(g, 'glaze', { seed: 9743, strength: 0.14 });
  return g;
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    fluidContainers,
    fluidSources,
    anomalyOverrideSpec,
    atmosphereProfile,
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
