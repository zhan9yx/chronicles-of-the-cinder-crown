import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_dwb_mech_tethered_step_slabs';
export const VOXEL_SIZE = 0.05;
const W = 128;
const H = 112;
const D = 128;

const PAL = Object.freeze({
  basaltDark: 0x1a1d24,
  basaltMid: 0x2c323e,
  slate: 0x454e5e,
  ashlarPale: 0x6c778a,
  ironDark: 0x262a30,
  ironMid: 0x434a54,
  bronze: 0x8f6632,
  brass: 0xd4a44a,
  tetherCyan: 0x52dff0,
});

function hash3i(x, y, z, seed = 10211) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'tethered_slabs_elevation_shift',
  triggerHint: 'boss_arena_gravity_pulse',
  paletteShiftTint: 0x52dff0,
});

export const atmosphereProfile = Object.freeze({
  biome: 'deepwell_boss_arena',
  ambientTint: 0x91a6bd,
  fogColor: 0x1a1e26,
  fogDensity: 0.017,
  emissiveAccent: 0x52dff0,
  chainHum: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_pylon',
    label: 'Inspect Tether Pylon',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.95 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.95 }) }),
  }),
  Object.freeze({
    id: 'release_tether',
    label: 'Toggle Step Tether',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.5, y: 0.0, z: 1.45 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.35, y: 1.2, z: 0.65 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.5, y: 0.0, z: 1.45 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_pylon',
      at: Object.freeze([0.0, 1.05, 0.85]),
    }),
    Object.freeze({
      id: 'tether',
      kind: 'control',
      socket: 'release_tether',
      at: Object.freeze([-1.3, 1.25, 0.6]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded octagonal base slab
  for (let x = 10; x < W - 10; x++) {
    for (let z = 10; z < D - 10; z++) {
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      const oct = Math.max(dx, dz, (dx + dz) * 0.72);
      if (oct > 48) continue;
      const topY = oct < 16 ? 12 : 8;
      for (let y = 0; y <= topY; y++) {
        const edge = oct > 44 || (oct > 13 && oct < 17);
        const c = y === topY
          ? edge ? PAL.brass : PAL.ashlarPale
          : hash3i(x, y, z, 10223) > 0.55 ? PAL.basaltMid : PAL.basaltDark;
        g.set(x, y, z, c, 'stone');
      }
    }
  }

  // 2. Central iron-and-brass anchor pylon
  for (let y = 12; y <= 98; y++) {
    const f = (y - 12) / 86;
    const rad = 10 - f * 3.5;
    const collar = y % 20 < 3;
    for (let ox = -11; ox <= 11; ox++) {
      for (let oz = -11; oz <= 11; oz++) {
        if (Math.hypot(ox, oz) > rad) continue;
        const c = y > 90 ? PAL.tetherCyan : collar ? PAL.brass : PAL.ironMid;
        g.set(cx + ox, y, cz + oz, c, 'stone');
      }
    }
  }

  // 3. Five ascending spiral basalt slabs tethered to the central pylon
  const slabCount = 5;
  for (let i = 0; i < slabCount; i++) {
    const a = (i / slabCount) * Math.PI * 2 + 0.3;
    const dist = 30;
    const sx = Math.round(cx + Math.cos(a) * dist);
    const sz = Math.round(cz + Math.sin(a) * dist);
    const sy = 18 + i * 13;
    for (let ox = -11; ox <= 11; ox++) {
      for (let oz = -11; oz <= 11; oz++) {
        for (let oy = 0; oy <= 6; oy++) {
          const trim = Math.abs(ox) === 11 || Math.abs(oz) === 11;
          const c = trim && oy === 6 ? PAL.brass : oy === 6 ? PAL.ashlarPale : oy === 0 ? PAL.ironDark : PAL.slate;
          g.set(sx + ox, sy + oy, sz + oz, c, 'stone');
        }
      }
    }
    // Vertical anchor support strut grounded to base slab
    strand(
      g,
      [
        [sx, 8, sz],
        [sx, sy, sz],
      ],
      {
        radiusStart: 2.2,
        radiusEnd: 1.6,
        colorFn: (t) => (t > 0.7 ? PAL.bronze : PAL.ironDark),
      }
    , 0, 'metal');
    // Taut diagonal tether chain linking slab to central pylon
    strand(
      g,
      [
        [cx + Math.cos(a) * 8, 86, cz + Math.sin(a) * 8],
        [sx, sy + 6, sz],
      ],
      {
        radiusStart: 1.4,
        radiusEnd: 1.1,
        colorFn: (t) => (t > 0.35 && t < 0.65 ? PAL.tetherCyan : PAL.brass),
      }
    , 0, 'metal');
  }

  paint(g, 'ashlar', { seed: 10267, strength: 0.13 });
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
