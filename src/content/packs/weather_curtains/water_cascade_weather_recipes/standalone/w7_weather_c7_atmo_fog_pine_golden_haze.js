import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_atmo_fog_pine_golden_haze';
export const VOXEL_SIZE = 0.05;
const W = 72;
const H = 80;
const D = 72;

const PAL = Object.freeze({
  earthDark: 0x3b2d1f,
  needleBed: 0x6b4f2b,
  pineDark: 0x26422b,
  pineMid: 0x3d663c,
  rockDark: 0x3d3b37,
  rockPale: 0x7a756b,
  timberDark: 0x453120,
  timberLite: 0x85603e,
  amberHaze: 0xf2c259,
});

function hash3i(x, y, z, seed = 15101) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  weatherKind: 'pine_golden_haze',
  godotTarget: '4.7',
  volumetricFog: Object.freeze({
    density: 0.016,
    albedo: 0xf0cfa0,
    emission: 0x473014,
    anisotropy: 0.72,
    heightFalloff: 0.2,
    skyAffect: 0.42,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'box_sunbeam_motes',
    amount: 540,
    lifetimeS: 8.8,
    velocityMps: Object.freeze([0.28, -0.14, 0.2]),
    spreadDeg: 34,
    gravityMps2: Object.freeze([0.04, -0.05, 0.03]),
    colorRamp: Object.freeze([0xffe699, 0xf2c259, 0xb88f3d]),
    scaleRangeM: Object.freeze([0.025, 0.075]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_waypost',
    label: 'Inspect Pine Waypost',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.85 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.15, z: 0.45 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.85 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_waypost',
      at: Object.freeze([0.0, 1.2, 0.4]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Pine-needle mound with mossy granite boulder base
  for (let x = 10; x < W - 10; x++) {
    for (let z = 10; z < D - 10; z++) {
      const r = Math.hypot(x - cx, z - cz);
      if (r > 23) continue;
      const h = hash3i(x, 0, z, 15137);
      const topY = Math.round(Math.max(2, (1.0 - r / 24) * 8 + h * 2.0));
      for (let y = 0; y <= topY; y++) {
        const c = y === topY
          ? h > 0.68 ? PAL.pineMid : h > 0.36 ? PAL.needleBed : PAL.earthDark
          : PAL.earthDark;
        g.set(x, y, z, c, 'wood');
      }
    }
  }

  // 2. Angular granite anchor rock flanking the waypost
  for (let ox = -10; ox <= 2; ox++) {
    for (let oz = -8; oz <= 6; oz++) {
      for (let oy = 6; oy <= 22; oy++) {
        const d = Math.hypot(ox + 4, (oy - 12) * 0.9, oz + 1);
        if (d > 7.5 + hash3i(ox, oy, oz, 15161) * 1.6) continue;
        g.set(cx + ox, oy, cz + oz, oy > 18 ? PAL.pineDark : hash3i(ox, oy, oz, 15173) > 0.5 ? PAL.rockPale : PAL.rockDark, 'basalt');
      }
    }
  }

  // 3. Weathered cedar trail waypost with golden haze vane
  strand(
    g,
    [
      [cx + 6, 5, cz + 2],
      [cx + 6, 58, cz + 2],
    ],
    {
      radiusStart: 2.2,
      radiusEnd: 1.7,
      colorFn: (t) => (t > 0.85 ? PAL.amberHaze : t > 0.45 ? PAL.timberLite : PAL.timberDark),
    }
  , 0, 'mineral');
  strand(
    g,
    [
      [cx + 6, 48, cz + 2],
      [cx + 22, 46, cz + 2],
    ],
    {
      radiusStart: 1.6,
      radiusEnd: 0.9,
      colorFn: (t) => (t > 0.72 ? PAL.amberHaze : PAL.timberLite),
    }
  , 0, 'mineral');

  paint(g, 'timber', { seed: 15199, strength: 0.13 });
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
