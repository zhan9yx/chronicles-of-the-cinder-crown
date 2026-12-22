import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_weather_winter_gentle_snowfall';
export const VOXEL_SIZE = 0.05;
const W = 72;
const H = 80;
const D = 72;

const PAL = Object.freeze({
  rockDark: 0x3b444f,
  rockMid: 0x5c6978,
  rockPale: 0x8a99ab,
  snowShade: 0xc2d8eb,
  snowBright: 0xedf5fc,
  ironDark: 0x2c333b,
  lanternWarm: 0xffd27a,
  frostCyan: 0x8ce2f5,
});

function hash3i(x, y, z, seed = 14423) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  weatherKind: 'winter_gentle_snowfall',
  godotTarget: '4.7',
  volumetricFog: Object.freeze({
    density: 0.014,
    albedo: 0xdcebf7,
    emission: 0x1a2633,
    anisotropy: 0.54,
    heightFalloff: 0.22,
    skyAffect: 0.48,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'box_snow_drift',
    amount: 1400,
    lifetimeS: 9.2,
    velocityMps: Object.freeze([0.35, -0.95, 0.22]),
    spreadDeg: 28,
    gravityMps2: Object.freeze([0.05, -0.18, 0.04]),
    colorRamp: Object.freeze([0xf7fbff, 0xd9ecfa, 0xb8d4eb]),
    scaleRangeM: Object.freeze([0.03, 0.075]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_marker',
    label: 'Inspect Snow Marker',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.85 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.1, z: 0.45 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.85 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_marker',
      at: Object.freeze([0.0, 1.15, 0.4]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded snow-blanketed mound
  for (let x = 10; x < W - 10; x++) {
    for (let z = 10; z < D - 10; z++) {
      const r = Math.hypot(x - cx, z - cz);
      if (r > 23) continue;
      const h = hash3i(x, 0, z, 14461);
      const topY = Math.round(Math.max(1, (1.0 - r / 24) * 7 + h * 1.6));
      for (let y = 0; y <= topY; y++) {
        const c = y === topY
          ? h > 0.42 ? PAL.snowBright : PAL.snowShade
          : PAL.rockDark;
        g.set(x, y, z, c, 'ice');
      }
    }
  }

  // 2. Carved granite winter trail marker stele with frost rune and snow cap
  for (let y = 5; y <= 54; y++) {
    const f = (y - 5) / 49;
    const hw = Math.round(7 - f * 2.5);
    const hd = Math.round(5 - f * 1.5);
    for (let ox = -hw; ox <= hw; ox++) {
      for (let oz = -hd; oz <= hd; oz++) {
        const rune = oz === hd && Math.abs(ox) <= 1 && y >= 24 && y <= 38;
        const c = y >= 52
          ? PAL.snowBright
          : rune
            ? PAL.frostCyan
            : hash3i(cx + ox, y, cz + oz, 14489) > 0.52
              ? PAL.rockPale
              : PAL.rockMid;
        g.set(cx + ox, y, cz + oz, c, 'ice');
      }
    }
  }

  // 3. Iron lantern hook arm & warm hanging trail lantern
  strand(
    g,
    [
      [cx + 5, 42, cz],
      [cx + 15, 44, cz],
      [cx + 15, 36, cz],
    ],
    {
      radiusStart: 1.1,
      radiusEnd: 0.85,
      colorFn: () => PAL.ironDark,
    }
  , 0, 'metal');
  for (let ox = -2; ox <= 2; ox++) {
    for (let oy = 0; oy <= 6; oy++) {
      for (let oz = -2; oz <= 2; oz++) {
        const core = oy >= 1 && oy <= 4 && Math.abs(ox) <= 1 && Math.abs(oz) <= 1;
        g.set(cx + 15 + ox, 30 + oy, cz + oz, oy === 6 ? PAL.snowBright : core ? PAL.lanternWarm : PAL.ironDark, 'emissive_lamp');
      }
    }
  }

  paint(g, 'ashlar', { seed: 14519, strength: 0.12 });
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
