import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_atmo_fog_summer_firefly_night';
export const VOXEL_SIZE = 0.05;
const W = 72;
const H = 80;
const D = 72;

const PAL = Object.freeze({
  earthDark: 0x26211c,
  grassDark: 0x2b4528,
  grassMid: 0x416638,
  cedarDark: 0x3b2a1e,
  cedarMid: 0x5e4430,
  reedStem: 0x5c703b,
  cattail: 0x3d281a,
  fireflyGold: 0xffe066,
  fireflyLime: 0xc2ff66,
  iron: 0x2e333b,
});

function hash3i(x, y, z, seed = 15511) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  weatherKind: 'summer_firefly_night',
  godotTarget: '4.7',
  volumetricFog: Object.freeze({
    density: 0.014,
    albedo: 0x26332e,
    emission: 0x172414,
    anisotropy: 0.48,
    heightFalloff: 0.3,
    skyAffect: 0.55,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'box_firefly_swarm',
    amount: 320,
    lifetimeS: 5.5,
    velocityMps: Object.freeze([0.22, 0.16, 0.22]),
    spreadDeg: 180,
    gravityMps2: Object.freeze([0.0, 0.02, 0.0]),
    colorRamp: Object.freeze([0xffe066, 0xc2ff66, 0x6ea832]),
    scaleRangeM: Object.freeze([0.03, 0.08]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_post',
    label: 'Inspect Firefly Post',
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
      socket: 'inspect_post',
      at: Object.freeze([0.0, 1.15, 0.4]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Dark summer meadow turf mound
  for (let x = 10; x < W - 10; x++) {
    for (let z = 10; z < D - 10; z++) {
      const r = Math.hypot(x - cx, z - cz);
      if (r > 23) continue;
      const h = hash3i(x, 0, z, 15541);
      const topY = Math.round(Math.max(1, (1.0 - r / 24) * 6 + h * 1.6));
      for (let y = 0; y <= topY; y++) {
        const c = y === topY
          ? h > 0.52 ? PAL.grassMid : PAL.grassDark
          : PAL.earthDark;
        g.set(x, y, z, c, 'wood');
      }
    }
  }

  // 2. Weathered cedar fence post with hanging amber firefly jar lantern
  strand(
    g,
    [
      [cx - 4, 5, cz],
      [cx - 4, 48, cz],
    ],
    {
      radiusStart: 2.3,
      radiusEnd: 1.9,
      colorFn: (t) => (t > 0.5 ? PAL.cedarMid : PAL.cedarDark),
    }
  , 0, 'wood');
  strand(
    g,
    [
      [cx - 4, 42, cz],
      [cx + 8, 42, cz],
      [cx + 8, 35, cz],
    ],
    {
      radiusStart: 1.1,
      radiusEnd: 0.85,
      colorFn: () => PAL.iron,
    }
  , 0, 'metal');
  for (let ox = -2; ox <= 2; ox++) {
    for (let oy = 0; oy <= 6; oy++) {
      for (let oz = -2; oz <= 2; oz++) {
        const core = oy >= 1 && oy <= 4 && Math.abs(ox) <= 1 && Math.abs(oz) <= 1;
        g.set(cx + 8 + ox, 29 + oy, cz + oz, core ? PAL.fireflyGold : PAL.iron, 'emissive_lamp');
      }
    }
  }

  // 3. Tall meadow cattail reeds flanking the fence post
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const rx = cx + Math.cos(a) * (10 + hash3i(i, 3, 0, 15583) * 6);
    const rz = cz + Math.sin(a) * (10 + hash3i(i, 7, 0, 15583) * 6);
    const h = 22 + Math.round(hash3i(i, 11, 0, 15583) * 20);
    strand(
      g,
      [
        [rx, 5, rz],
        [rx + Math.cos(a) * 3, 5 + h, rz + Math.sin(a) * 3],
      ],
      {
        radiusStart: 0.9,
        radiusEnd: 0.55,
        colorFn: (t) => (t > 0.86 ? PAL.fireflyLime : t > 0.72 ? PAL.cattail : PAL.reedStem),
      }
    , 0, 'emissive_lamp');
  }

  paint(g, 'timber', { seed: 15607, strength: 0.12 });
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
