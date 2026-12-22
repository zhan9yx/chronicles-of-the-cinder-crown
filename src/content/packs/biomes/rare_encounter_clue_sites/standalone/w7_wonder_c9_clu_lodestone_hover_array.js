import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_lodestone_hover_array';
export const VOXEL_SIZE = 0.05;
const W = 112;
const H = 104;
const D = 112;

const PAL = Object.freeze({
  slateDark: 0x1c2029,
  slateMid: 0x2f3645,
  slatePale: 0x4b556b,
  copperDark: 0x6b3e24,
  copperBright: 0xc9783e,
  brass: 0xd4a44a,
  magDark: 0x232630,
  arcCyan: 0x52e0f2,
  arcCore: 0xd9fbff,
});

function hash3i(x, y, z, seed = 12301) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  biome: 'rare_clue_site',
  ambientTint: 0x99bdcf,
  fogColor: 0x1e2530,
  fogDensity: 0.017,
  emissiveAccent: 0x52e0f2,
  lodestoneHum: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_array',
    label: 'Inspect Lodestone Array',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.65 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.9, z: 0.95 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.65 }) }),
  }),
  Object.freeze({
    id: 'align_prism',
    label: 'Align Lodestone Prism',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.2, y: 0.0, z: 1.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.2, y: 1.15, z: 0.55 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.2, y: 0.0, z: 1.25 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_array',
      at: Object.freeze([0.0, 0.95, 0.9]),
    }),
    Object.freeze({
      id: 'align',
      kind: 'control',
      socket: 'align_prism',
      at: Object.freeze([1.15, 1.2, 0.5]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Circular compass slate dais with copper inlay rings
  for (let x = 10; x < W - 10; x++) {
    for (let z = 10; z < D - 10; z++) {
      const r = Math.hypot(x - cx, z - cz);
      if (r > 40) continue;
      const topY = r < 14 ? 12 : 8;
      for (let y = 0; y <= topY; y++) {
        const ring = Math.abs(r - 28) < 1.8 || Math.abs(r - 14) < 1.5;
        const c = y === topY
          ? ring ? PAL.copperBright : r > 37 ? PAL.brass : PAL.slatePale
          : hash3i(x, y, z, 12329) > 0.55 ? PAL.slateMid : PAL.slateDark;
        g.set(x, y, z, c, 'metal');
      }
    }
  }

  // 2. Central magnetite core raised on a copper induction stalk
  strand(
    g,
    [
      [cx, 12, cz],
      [cx, 44, cz],
    ],
    {
      radiusStart: 3.0,
      radiusEnd: 1.6,
      colorFn: (t) => (t > 0.65 ? PAL.arcCyan : PAL.copperBright),
    }
  , 0, 'metal');
  for (let ox = -9; ox <= 9; ox++) {
    for (let oy = -12; oy <= 12; oy++) {
      for (let oz = -9; oz <= 9; oz++) {
        const d = Math.abs(ox) + Math.abs(oy) * 0.8 + Math.abs(oz);
        if (d > 11.5) continue;
        const core = d > 9.5 && Math.abs(oy) < 3;
        g.set(cx + ox, 54 + oy, cz + oz, core ? PAL.arcCore : d < 6 ? PAL.arcCyan : PAL.magDark, 'mineral');
      }
    }
  }

  // 3. Five copper-bound lodestone prisms tethered by cyan magnetic arcs
  const count = 5;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + 0.2;
    const px = cx + Math.cos(a) * 28;
    const pz = cz + Math.sin(a) * 28;
    strand(
      g,
      [
        [px, 8, pz],
        [px, 42, pz],
      ],
      {
        radiusStart: 3.2,
        radiusEnd: 1.2,
        colorFn: (t) => (t > 0.72 ? PAL.copperBright : t > 0.35 ? PAL.magDark : PAL.copperDark),
      }
    , 0, 'metal');
    strand(
      g,
      [
        [px, 38, pz],
        [cx + Math.cos(a) * 8, 54, cz + Math.sin(a) * 8],
      ],
      {
        radiusStart: 0.9,
        radiusEnd: 0.9,
        colorFn: (t) => (t > 0.35 && t < 0.65 ? PAL.arcCore : PAL.arcCyan),
      }
    , 0, 'mineral');
  }

  paint(g, 'metal', { seed: 12377, strength: 0.14 });
  return g;
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    fluidContainers,
    fluidSources,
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
