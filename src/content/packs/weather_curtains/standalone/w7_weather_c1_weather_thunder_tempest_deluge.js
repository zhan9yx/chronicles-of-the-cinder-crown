import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_weather_thunder_tempest_deluge';
export const VOXEL_SIZE = 0.05;
const W = 72;
const H = 96;
const D = 72;

const PAL = Object.freeze({
  basaltDark: 0x1d2229,
  basaltMid: 0x333c47,
  slatePale: 0x566270,
  copperDark: 0x6b3e24,
  copperBright: 0xc97b3e,
  iron: 0x424a54,
  ceramic: 0xaab5bd,
  arcCyan: 0x7ae6ff,
});

function hash3i(x, y, z, seed = 14221) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'tempest_lightning_discharge',
  triggerHint: 'storm_front_peak',
  paletteShiftTint: 0x7ae6ff,
});

export const atmosphereProfile = Object.freeze({
  weatherKind: 'thunder_tempest_deluge',
  godotTarget: '4.7',
  volumetricFog: Object.freeze({
    density: 0.026,
    albedo: 0x4f6170,
    emission: 0x101821,
    anisotropy: 0.35,
    heightFalloff: 0.14,
    skyAffect: 0.65,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'box_rain_sheet',
    amount: 2400,
    lifetimeS: 1.65,
    velocityMps: Object.freeze([-2.8, -14.5, 1.4]),
    spreadDeg: 10,
    gravityMps2: Object.freeze([-1.2, -9.8, 0.5]),
    colorRamp: Object.freeze([0xb8d4e8, 0x7da2bf, 0x4c6880]),
    scaleRangeM: Object.freeze([0.02, 0.055]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_rod',
    label: 'Inspect Lightning Cairn',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.95 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.15, z: 0.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.95 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_rod',
      at: Object.freeze([0.0, 1.2, 0.45]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded stacked basalt cairn mound
  for (let x = 10; x < W - 10; x++) {
    for (let z = 10; z < D - 10; z++) {
      const r = Math.hypot(x - cx, z - cz);
      if (r > 23) continue;
      const h = hash3i(x, 0, z, 14249);
      const topY = Math.round(Math.max(2, (1.0 - r / 24) * 20 + h * 3.0));
      for (let y = 0; y <= topY; y++) {
        const c = y === topY
          ? h > 0.58 ? PAL.slatePale : PAL.basaltMid
          : PAL.basaltDark;
        g.set(x, y, z, c, 'stone');
      }
    }
  }

  // 2. Iron & copper lightning rod mast rising from the cairn crest
  for (let y = 18; y <= 84; y++) {
    const insulator = y === 36 || y === 42 || y === 48;
    const rad = insulator ? 3.2 : y > 76 ? 1.2 : 1.8;
    for (let ox = -4; ox <= 4; ox++) {
      for (let oz = -4; oz <= 4; oz++) {
        if (Math.hypot(ox, oz) <= rad) {
          const c = y > 78 ? PAL.arcCyan : insulator ? PAL.ceramic : y > 56 ? PAL.copperBright : PAL.iron;
          g.set(cx + ox, y, cz + oz, c, 'stone');
        }
      }
    }
  }

  // 3. Three grounded copper discharge straps down the cairn flanks
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    strand(
      g,
      [
        [cx, 30, cz],
        [cx + Math.cos(a) * 14, 14, cz + Math.sin(a) * 14],
        [cx + Math.cos(a) * 20, 4, cz + Math.sin(a) * 20],
      ],
      {
        radiusStart: 1.0,
        radiusEnd: 1.0,
        colorFn: (t) => (t > 0.5 ? PAL.copperDark : PAL.copperBright),
      }
    , 0, 'metal');
  }

  paint(g, 'metal', { seed: 14293, strength: 0.13 });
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
