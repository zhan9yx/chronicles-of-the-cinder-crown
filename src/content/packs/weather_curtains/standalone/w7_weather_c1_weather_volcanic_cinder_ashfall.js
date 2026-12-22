import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_weather_volcanic_cinder_ashfall';
export const VOXEL_SIZE = 0.05;
const W = 72;
const H = 80;
const D = 72;

const PAL = Object.freeze({
  basaltDark: 0x1a1716,
  basaltMid: 0x2e2725,
  ashPale: 0x5c524e,
  ironDark: 0x2b2829,
  emberDeep: 0x9e2d19,
  emberMid: 0xd95621,
  emberBright: 0xff9d2e,
  emberCore: 0xffe670,
});

function hash3i(x, y, z, seed = 14303) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'volcanic_ash_eruption_surge',
  triggerHint: 'caldera_tremor_event',
  paletteShiftTint: 0xff9d2e,
});

export const atmosphereProfile = Object.freeze({
  weatherKind: 'volcanic_cinder_ashfall',
  godotTarget: '4.7',
  volumetricFog: Object.freeze({
    density: 0.032,
    albedo: 0x59443b,
    emission: 0x33160a,
    anisotropy: 0.42,
    heightFalloff: 0.19,
    skyAffect: 0.72,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'box_ash_cinder_fall',
    amount: 1650,
    lifetimeS: 6.2,
    velocityMps: Object.freeze([0.85, -1.65, 0.55]),
    spreadDeg: 32,
    gravityMps2: Object.freeze([0.2, -0.45, 0.1]),
    colorRamp: Object.freeze([0xff9d2e, 0xd95621, 0x5c524e, 0x2e2725]),
    scaleRangeM: Object.freeze([0.03, 0.095]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_brazier',
    label: 'Inspect Ash Brazier',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.85 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.05, z: 0.45 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.85 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_brazier',
      at: Object.freeze([0.0, 1.1, 0.4]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded ash-dusted basalt slab pad
  for (let x = 12; x < W - 12; x++) {
    for (let z = 12; z < D - 12; z++) {
      const r = Math.hypot(x - cx, z - cz);
      if (r > 22) continue;
      const h = hash3i(x, 0, z, 14327);
      const topY = Math.round(Math.max(2, (1.0 - r / 24) * 7 + h * 1.5));
      for (let y = 0; y <= topY; y++) {
        const c = y === topY
          ? h > 0.58 ? PAL.ashPale : PAL.basaltMid
          : PAL.basaltDark;
        g.set(x, y, z, c, 'basalt');
      }
    }
  }

  // 2. Three forged-iron tripod legs supporting the ash brazier bowl
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.25;
    strand(
      g,
      [
        [cx + Math.cos(a) * 14, 5, cz + Math.sin(a) * 14],
        [cx + Math.cos(a) * 9, 28, cz + Math.sin(a) * 9],
      ],
      {
        radiusStart: 2.0,
        radiusEnd: 1.6,
        colorFn: () => PAL.ironDark,
      }
    , 0, 'metal');
  }

  // 3. Flared volcanic basalt brazier bowl filled with glowing ember coals
  for (let y = 26; y <= 40; y++) {
    const f = (y - 26) / 14;
    const outerR = 7 + f * 8;
    const innerR = outerR - 3;
    for (let ox = -16; ox <= 16; ox++) {
      for (let oz = -16; oz <= 16; oz++) {
        const r = Math.hypot(ox, oz);
        if (r > outerR) continue;
        if (y > 32 && r < innerR) {
          const h = hash3i(cx + ox, y, cz + oz, 14387);
          if (y <= 36) {
            const c = h > 0.72 ? PAL.emberCore : h > 0.45 ? PAL.emberBright : h > 0.2 ? PAL.emberMid : PAL.emberDeep;
            g.set(cx + ox, y, cz + oz, c, 'basalt');
          }
          continue;
        }
        g.set(cx + ox, y, cz + oz, y === 40 ? PAL.ashPale : PAL.basaltDark, 'basalt');
      }
    }
  }

  paint(g, 'ashlar', { seed: 14401, strength: 0.13 });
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
