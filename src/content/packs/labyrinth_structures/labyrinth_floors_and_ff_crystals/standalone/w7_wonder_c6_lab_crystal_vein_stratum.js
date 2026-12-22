import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_crystal_vein_stratum';
export const VOXEL_SIZE = 0.05;
const W = 120;
const H = 120;
const D = 100;

const PAL = Object.freeze({
  basaltDark: 0x1b1e26,
  basaltMid: 0x2b303d,
  slate: 0x3f4759,
  slatePale: 0x586278,
  veinDeep: 0x4b2a75,
  veinMid: 0x7b42bd,
  crystViolet: 0xab6eff,
  crystCyan: 0x58e2f0,
  crystCore: 0xdff8ff,
  oreBrass: 0x997943,
});

function hash3i(x, y, z, seed = 6101) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 6101) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 6101) {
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

function fbm2(x, z, baseScale, seed = 6101) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 47) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 97) * 0.16
  );
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'crystal_vein_harmonic_surge',
  triggerHint: 'labyrinth_resonance_event',
  paletteShiftTint: 0x58e2f0,
});

export const atmosphereProfile = Object.freeze({
  biome: 'labyrinth_stratum',
  ambientTint: 0x8f82bd,
  fogColor: 0x1d1a2b,
  fogDensity: 0.02,
  emissiveAccent: 0xab6eff,
  crystalHum: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_vein',
    label: 'Inspect Crystal Vein',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.15, z: 1.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.75 }) }),
  }),
  Object.freeze({
    id: 'harvest_shard',
    label: 'Harvest Stratum Shard',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.85, y: 0.0, z: 2.15 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1, y: 1.5, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.85, y: 0.0, z: 2.15 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_vein',
      at: Object.freeze([0.0, 1.2, 1.15]),
    }),
    Object.freeze({
      id: 'shard',
      kind: 'resource',
      socket: 'harvest_shard',
      at: Object.freeze([1.05, 1.55, 0.85]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Terraced labyrinth rock stratum wall & stepped apron
  for (let x = 4; x < W - 4; x++) {
    for (let z = 6; z < D - 6; z++) {
      const dx = x - cx;
      const dz = z - cz;
      const n = fbm2(x, z, 16, 6203);
      const backWeight = Math.max(0, Math.min(1, (cz + 18 - z) / 48));
      const sideFade = 1.0 - Math.max(0, (Math.abs(dx) - 34) / 22);
      if (sideFade <= 0.05 && n < 0.5) continue;

      let topY = Math.round((8 + backWeight * 84 + n * 16) * sideFade);
      topY = Math.min(H - 12, Math.max(0, topY));
      if (topY < 2) continue;

      for (let y = 0; y <= topY; y++) {
        const veinCoord = Math.abs(dx * 0.65 + (y - 44) * 0.78 + Math.sin(z * 0.14) * 8);
        const onVein = veinCoord < 4.5 && z > 18 && y > 12;
        const veinEdge = veinCoord >= 4.5 && veinCoord < 8.5 && z > 18 && y > 12;
        const strata = fbm2(x * 0.4, y, 7, 6311);
        let col = strata > 0.62 ? PAL.slatePale : strata > 0.36 ? PAL.slate : PAL.basaltMid;
        if (y < 14 && strata < 0.4) col = PAL.basaltDark;
        if (onVein) col = strata > 0.66 ? PAL.crystCyan : strata > 0.34 ? PAL.crystViolet : PAL.veinMid;
        else if (veinEdge) col = strata > 0.68 ? PAL.oreBrass : PAL.veinDeep;
        g.set(x, y, z, col, 'mineral');
      }
    }
  }

  // 2. Faceted erupting crystal clusters shooting diagonally out of the vein
  const clusters = [
    { x: cx - 18, y: 22, z: cz + 14, dx: 8, dy: 28, dz: 14, r: 3.4 },
    { x: cx - 8, y: 36, z: cz + 10, dx: -10, dy: 34, dz: 16, r: 4.2 },
    { x: cx + 4, y: 46, z: cz + 8, dx: 12, dy: 36, dz: 18, r: 4.6 },
    { x: cx + 18, y: 58, z: cz + 4, dx: -9, dy: 30, dz: 14, r: 3.6 },
    { x: cx + 14, y: 28, z: cz + 18, dx: 10, dy: 24, dz: 12, r: 3.0 },
    { x: cx - 26, y: 18, z: cz + 18, dx: -6, dy: 22, dz: 10, r: 2.8 },
  ];
  for (const cl of clusters) {
    const pts = [
      [cl.x, cl.y, cl.z],
      [cl.x + cl.dx * 0.5, cl.y + cl.dy * 0.55, cl.z + cl.dz * 0.5],
      [cl.x + cl.dx, cl.y + cl.dy, cl.z + cl.dz],
    ];
    strand(g, pts, {
      radiusStart: cl.r,
      radiusEnd: 0.7,
      colorFn: (t) => (t > 0.78 ? PAL.crystCore : t > 0.45 ? PAL.crystCyan : PAL.crystViolet),
    }, 0, 'mineral');
  }

  paint(g, 'glaze', { seed: 6421, strength: 0.14 });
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
