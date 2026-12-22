import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_weather_summer_sunlit_pollen';
export const VOXEL_SIZE = 0.05;
const W = 72;
const H = 76;
const D = 72;

const PAL = Object.freeze({
  earthDark: 0x4f3d2b,
  earthMid: 0x6e543a,
  grassDark: 0x486e37,
  grassBright: 0x6ea148,
  stoneMid: 0x878278,
  stonePale: 0xb5afa2,
  brassDark: 0x7d5d28,
  brassBright: 0xdcb24d,
  pollenGold: 0xffe066,
});

function hash3i(x, y, z, seed = 14107) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  weatherKind: 'summer_sunlit_pollen',
  godotTarget: '4.7',
  volumetricFog: Object.freeze({
    density: 0.0085,
    albedo: 0xf7e8b5,
    emission: 0x403314,
    anisotropy: 0.62,
    heightFalloff: 0.24,
    skyAffect: 0.35,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'box_canopy_drift',
    amount: 420,
    lifetimeS: 8.5,
    velocityMps: Object.freeze([0.45, -0.12, 0.28]),
    spreadDeg: 38,
    gravityMps2: Object.freeze([0.08, -0.04, 0.04]),
    colorRamp: Object.freeze([0xfff2a6, 0xffe066, 0xd4b84a]),
    scaleRangeM: Object.freeze([0.025, 0.07]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_sundial',
    label: 'Read Meadow Sundial',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.85 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.25, z: 0.45 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.85 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_sundial',
      at: Object.freeze([0.0, 1.3, 0.35]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded meadow turf mound
  for (let x = 10; x < W - 10; x++) {
    for (let z = 10; z < D - 10; z++) {
      const r = Math.hypot(x - cx, z - cz);
      if (r > 24) continue;
      const h = hash3i(x, 0, z, 14143);
      const topY = Math.round(Math.max(1, (1.0 - r / 26) * 6 + h * 1.6));
      for (let y = 0; y <= topY; y++) {
        const c = y === topY
          ? h > 0.55 ? PAL.grassBright : PAL.grassDark
          : h > 0.45 ? PAL.earthMid : PAL.earthDark;
        g.set(x, y, z, c, 'moss');
      }
    }
  }

  // 2. Octagonal stone sundial pedestal
  for (let y = 5; y <= 38; y++) {
    const rad = y < 12 ? 9 : y > 33 ? 11 : 5.5;
    for (let ox = -11; ox <= 11; ox++) {
      for (let oz = -11; oz <= 11; oz++) {
        const dx = Math.abs(ox);
        const dz = Math.abs(oz);
        const oct = Math.max(dx, dz, (dx + dz) * 0.72);
        if (oct > rad) continue;
        const trim = y === 38 && oct > rad - 2.2;
        const c = trim
          ? PAL.brassBright
          : hash3i(cx + ox, y, cz + oz, 14177) > 0.52
            ? PAL.stonePale
            : PAL.stoneMid;
        g.set(cx + ox, y, cz + oz, c, 'moss');
      }
    }
  }

  // 3. Brass dial plate & tilted gnomon needle
  strand(
    g,
    [
      [cx, 39, cz - 5],
      [cx, 54, cz + 4],
    ],
    {
      radiusStart: 1.4,
      radiusEnd: 0.65,
      colorFn: (t) => (t > 0.72 ? PAL.pollenGold : PAL.brassBright),
    }
  , 0, 'metal');
  // Compass notch markers on dial face
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    g.set(Math.round(cx + Math.cos(a) * 8), 39, Math.round(cz + Math.sin(a) * 8), PAL.brassDark, 'metal');
  }

  paint(g, 'ashlar', { seed: 14197, strength: 0.12 });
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
