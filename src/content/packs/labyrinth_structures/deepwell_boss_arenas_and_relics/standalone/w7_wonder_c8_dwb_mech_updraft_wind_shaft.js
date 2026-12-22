import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_dwb_mech_updraft_wind_shaft';
export const VOXEL_SIZE = 0.05;
const W = 116;
const H = 120;
const D = 116;

const PAL = Object.freeze({
  stoneDark: 0x22262e,
  stoneMid: 0x383f4c,
  stonePale: 0x5c6678,
  bronzeDark: 0x543c20,
  bronzeMid: 0x8f6632,
  brass: 0xd4a44a,
  iron: 0x454e59,
  windTeal: 0x4ec4bd,
  windCyan: 0x88f2ea,
  windCore: 0xe0fffd,
});

function hash3i(x, y, z, seed = 10301) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'updraft_wind_shaft_overdrive',
  triggerHint: 'boss_arena_gale_cycle',
  paletteShiftTint: 0x88f2ea,
});

export const atmosphereProfile = Object.freeze({
  biome: 'deepwell_boss_arena',
  ambientTint: 0x99cfd1,
  fogColor: 0x1c2629,
  fogDensity: 0.016,
  emissiveAccent: 0x88f2ea,
  updraftRoar: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_shaft',
    label: 'Inspect Wind Shaft',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 1.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.75 }) }),
  }),
  Object.freeze({
    id: 'adjust_vanes',
    label: 'Open Guide Vanes',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.4, y: 0.0, z: 0.9 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.45, y: 1.15, z: 0.45 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.4, y: 0.0, z: 0.9 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_shaft',
      at: Object.freeze([0.0, 1.05, 1.1]),
    }),
    Object.freeze({
      id: 'vanes',
      kind: 'control',
      socket: 'adjust_vanes',
      at: Object.freeze([1.4, 1.2, 0.4]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Hollow octagonal stone-and-bronze updraft cowl rising from grounded plinth
  for (let y = 0; y <= 62; y++) {
    const f = y / 62;
    const outerR = f < 0.25 ? 42 - f * 32 : f > 0.8 ? 30 + (f - 0.8) * 32 : 34 - Math.sin(f * Math.PI) * 5;
    const innerR = y < 8 ? 0 : outerR - 8;
    const collar = y === 12 || y === 36 || y === 58;
    for (let x = 8; x < W - 8; x++) {
      for (let z = 8; z < D - 8; z++) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const oct = Math.max(dx, dz, (dx + dz) * 0.72);
        if (oct > outerR || oct < innerR) continue;
        // Vent openings around lower ring
        if (y >= 16 && y <= 28 && (dx < 6 || dz < 6)) continue;
        const c = collar
          ? PAL.brass
          : oct < innerR + 2 && y > 12
            ? PAL.bronzeMid
            : hash3i(x, y, z, 10313) > 0.58
              ? PAL.stonePale
              : PAL.stoneMid;
        g.set(x, y, z, c, 'stone');
      }
    }
  }

  // 2. Angled bronze guide vanes spanning inside the wind shaft
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    strand(
      g,
      [
        [cx + Math.cos(a) * 6, 18, cz + Math.sin(a) * 6],
        [cx + Math.cos(a + 0.35) * 24, 34, cz + Math.sin(a + 0.35) * 24],
      ],
      {
        radiusStart: 2.2,
        radiusEnd: 1.6,
        colorFn: (t) => (t > 0.65 ? PAL.brass : PAL.bronzeDark),
      }
    , 0, 'metal');
  }

  // 3. Central turbine hub cone
  for (let y = 8; y <= 34; y++) {
    const rad = Math.max(1.5, 7 * (1.0 - (y - 8) / 28));
    for (let ox = -7; ox <= 7; ox++) {
      for (let oz = -7; oz <= 7; oz++) {
        if (Math.hypot(ox, oz) <= rad) {
          g.set(cx + ox, y, cz + oz, y > 26 ? PAL.windCyan : PAL.iron, 'metal');
        }
      }
    }
  }

  // 4. Three rising translucent-style cyan spiral wind-stream strands
  for (let s = 0; s < 3; s++) {
    const baseA = (s / 3) * Math.PI * 2;
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const a = baseA + t * Math.PI * 2.8;
      const r = 10 + t * 8;
      pts.push([cx + Math.cos(a) * r, 24 + t * 82, cz + Math.sin(a) * r]);
    }
    strand(g, pts, {
      radiusStart: 1.6,
      radiusEnd: 0.7,
      colorFn: (t) => (t > 0.72 ? PAL.windCore : t > 0.35 ? PAL.windCyan : PAL.windTeal),
    }, 0, 'mineral');
  }

  paint(g, 'metal', { seed: 10343, strength: 0.12 });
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
