import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_glowing_fissure_stele';
export const VOXEL_SIZE = 0.05;
const W = 112;
const H = 124;
const D = 112;

const PAL = Object.freeze({
  basaltDark: 0x1c1e24,
  basaltMid: 0x2e333d,
  slate: 0x464e5c,
  ashlar: 0x677080,
  moss: 0x415e3e,
  fissureDeep: 0x2a7a8a,
  fissureMid: 0x4cd4e6,
  fissureCore: 0xd9fbff,
  amberTrim: 0xd9a043,
});

function hash3i(x, y, z, seed = 12101) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 12101) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 12101) {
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

function fbm2(x, z, baseScale, seed = 12101) {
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
  anomalyId: 'fissure_stele_glyph_ignition',
  triggerHint: 'clue_site_resonance_check',
  paletteShiftTint: 0x4cd4e6,
});

export const atmosphereProfile = Object.freeze({
  biome: 'rare_clue_site',
  ambientTint: 0x99bfc9,
  fogColor: 0x1e252e,
  fogDensity: 0.017,
  emissiveAccent: 0x4cd4e6,
  whisperHum: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_stele',
    label: 'Read Fissure Stele',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.65 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.35, z: 0.85 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.65 }) }),
  }),
  Object.freeze({
    id: 'touch_fissure',
    label: 'Examine Glowing Rift',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.65, y: 0.0, z: 1.95 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.75, y: 1.65, z: 0.45 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.65, y: 0.0, z: 1.95 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_stele',
      at: Object.freeze([0.0, 1.4, 0.75]),
    }),
    Object.freeze({
      id: 'rift',
      kind: 'control',
      socket: 'touch_fissure',
      at: Object.freeze([0.7, 1.7, 0.4]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Cracked stepped basalt mound & plinth
  for (let x = 8; x < W - 8; x++) {
    for (let z = 8; z < D - 8; z++) {
      const r = Math.hypot(x - cx, z - cz);
      const n = fbm2(x, z, 14, 12119);
      if (r > 44 + (n - 0.5) * 8) continue;
      const topY = Math.round(Math.max(2, (1.0 - r / 48) * 14 + n * 4.5));
      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        const crack = Math.abs(x - cx - Math.sin(z * 0.12) * 5) < 2.2 && r < 28;
        let c = PAL.basaltDark;
        if (crack && d === 0) c = PAL.fissureMid;
        else if (d === 0) c = n > 0.68 ? PAL.moss : n > 0.4 ? PAL.ashlar : PAL.slate;
        else if (d < 3) c = PAL.basaltMid;
        g.set(x, y, z, c, 'stone');
      }
    }
  }

  // 2. Twin split monolith stele halves leaning slightly apart across a glowing fissure
  for (let side = -1; side <= 1; side += 2) {
    for (let y = 12; y <= 104; y++) {
      const f = (y - 12) / 92;
      const halfW = Math.round(13 - f * 5.5);
      const depth = Math.round(8 - f * 2.5);
      const driftX = side * (4.5 + f * 3.8);
      for (let ox = 0; ox <= halfW; ox++) {
        for (let oz = -depth; oz <= depth; oz++) {
          const wx = Math.round(cx + driftX + side * ox);
          const wz = Math.round(cz + oz);
          const innerEdge = ox <= 1;
          const trim = oz === depth && (y === 24 || y === 54 || y === 82);
          const h = hash3i(wx, y, wz, 12163);
          const c = innerEdge
            ? h > 0.65 ? PAL.fissureCore : PAL.fissureMid
            : trim
              ? PAL.amberTrim
              : h > 0.56 ? PAL.ashlar : PAL.basaltMid;
          g.set(wx, y, wz, c, 'stone');
        }
      }
    }
  }

  // 3. Glowing energy veins bridging the central stele fissure
  for (let i = 0; i < 4; i++) {
    const sy = 28 + i * 18;
    strand(
      g,
      [
        [cx - 6, sy, cz],
        [cx, sy + 5, cz + 2],
        [cx + 6, sy + 2, cz],
      ],
      {
        radiusStart: 1.2,
        radiusEnd: 1.2,
        colorFn: (t) => (t > 0.35 && t < 0.65 ? PAL.fissureCore : PAL.fissureDeep),
      }
    , 0, 'mineral');
  }

  paint(g, 'ashlar', { seed: 12197, strength: 0.13 });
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
