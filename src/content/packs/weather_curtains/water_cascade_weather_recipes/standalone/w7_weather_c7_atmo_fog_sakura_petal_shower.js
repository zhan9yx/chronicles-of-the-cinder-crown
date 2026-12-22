import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_atmo_fog_sakura_petal_shower';
export const VOXEL_SIZE = 0.05;
const W = 72;
const H = 80;
const D = 72;

const PAL = Object.freeze({
  earthDark: 0x3f3329,
  moss: 0x4b7042,
  stoneDark: 0x4a4c4f,
  stoneMid: 0x73767a,
  stonePale: 0xa1a4a8,
  barkDark: 0x3b2620,
  barkMid: 0x5c3c32,
  petalDeep: 0xe384a6,
  petalLight: 0xffbfd4,
  lanternWarm: 0xffdca1,
});

function hash3i(x, y, z, seed = 15217) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  weatherKind: 'sakura_petal_shower',
  godotTarget: '4.7',
  volumetricFog: Object.freeze({
    density: 0.011,
    albedo: 0xf7dce6,
    emission: 0x331c24,
    anisotropy: 0.56,
    heightFalloff: 0.25,
    skyAffect: 0.38,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'box_petal_flutter',
    amount: 980,
    lifetimeS: 7.4,
    velocityMps: Object.freeze([0.75, -1.05, 0.32]),
    spreadDeg: 42,
    gravityMps2: Object.freeze([0.14, -0.22, 0.06]),
    colorRamp: Object.freeze([0xffd9e6, 0xffb3cc, 0xe384a6]),
    scaleRangeM: Object.freeze([0.04, 0.095]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_lantern',
    label: 'Inspect Sakura Lantern',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.85 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.2, z: 0.45 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.85 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_lantern',
      at: Object.freeze([0.0, 1.25, 0.4]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Mossy garden mound dusted with fallen sakura petals
  for (let x = 10; x < W - 10; x++) {
    for (let z = 10; z < D - 10; z++) {
      const r = Math.hypot(x - cx, z - cz);
      if (r > 23) continue;
      const h = hash3i(x, 0, z, 15241);
      const topY = Math.round(Math.max(2, (1.0 - r / 24) * 7 + h * 1.5));
      for (let y = 0; y <= topY; y++) {
        const c = y === topY
          ? h > 0.72 ? PAL.petalLight : h > 0.56 ? PAL.petalDeep : PAL.moss
          : PAL.earthDark;
        g.set(x, y, z, c, 'moss');
      }
    }
  }

  // 2. Traditional carved stone garden lantern (tōrō-inspired pillar)
  for (let y = 6; y <= 50; y++) {
    const isBase = y < 12;
    const isShaft = y >= 12 && y < 30;
    const isFirebox = y >= 30 && y < 40;
    const isRoof = y >= 40 && y < 46;
    const rad = isBase ? 8 : isShaft ? 4 : isFirebox ? 6 : isRoof ? 11 - (y - 40) * 1.4 : 2.2;
    for (let ox = -11; ox <= 11; ox++) {
      for (let oz = -11; oz <= 11; oz++) {
        if (Math.max(Math.abs(ox), Math.abs(oz)) > rad) continue;
        const core = isFirebox && Math.abs(ox) <= 3 && Math.abs(oz) <= 3 && y >= 32 && y <= 37;
        const c = isRoof && y >= 43 && hash3i(cx + ox, y, cz + oz, 15277) > 0.65
          ? PAL.petalLight
          : core
            ? PAL.lanternWarm
            : hash3i(cx + ox, y, cz + oz, 15289) > 0.5
              ? PAL.stonePale
              : PAL.stoneMid;
        g.set(cx + ox, y, cz + oz, c, 'moss');
      }
    }
  }

  // 3. Curved blossoming sakura bough arching across the stone lantern base
  strand(
    g,
    [
      [cx - 18, 6, cz + 8],
      [cx - 8, 22, cz + 6],
      [cx + 12, 26, cz + 2],
    ],
    {
      radiusStart: 2.2,
      radiusEnd: 1.0,
      colorFn: (t) => (t > 0.72 ? PAL.petalLight : t > 0.48 ? PAL.petalDeep : PAL.barkMid),
    }
  , 0, 'leaf');

  paint(g, 'ashlar', { seed: 15313, strength: 0.12 });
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
