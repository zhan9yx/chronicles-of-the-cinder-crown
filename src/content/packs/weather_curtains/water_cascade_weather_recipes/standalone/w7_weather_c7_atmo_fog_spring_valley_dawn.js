import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_atmo_fog_spring_valley_dawn';
export const VOXEL_SIZE = 0.05;
const W = 88;
const H = 72;
const D = 88;

const PAL = Object.freeze({
  slateDark: 0x2b3338,
  slateMid: 0x455159,
  ashlar: 0x6b7880,
  ashlarPale: 0x919ea6,
  mossDark: 0x3b6342,
  mossBright: 0x5c8f59,
  basinDry: 0x3d4a52,
  dawnGold: 0xf5d69b,
});

function hash3i(x, y, z, seed = 15401) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'spring_valley_dew_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 2800,
    localCenter: Object.freeze([0.0, 0.45, 0.0]),
    localSize: Object.freeze([2.25, 0.58, 2.25]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "valley_dawn_spring_seep",
    kind: "spring",
    fluidKind: "water",
    targetContainerId: "spring_valley_dew_basin",
    position: Object.freeze([-0.55, 0.95, -0.45]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.62,
    aeratedCore: true,
    flowVelocityMps: 1.25,
    causticDepthAbsorption: 0.52,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.2, 0.5, -0.15]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.35, 0.5, 0.25]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  weatherKind: 'spring_valley_dawn',
  godotTarget: '4.7',
  volumetricFog: Object.freeze({
    density: 0.022,
    albedo: 0xe6e0d4,
    emission: 0x332b20,
    anisotropy: 0.68,
    heightFalloff: 0.26,
    skyAffect: 0.45,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'box_dawn_dew_mist',
    amount: 720,
    lifetimeS: 6.8,
    velocityMps: Object.freeze([0.18, 0.22, 0.14]),
    spreadDeg: 45,
    gravityMps2: Object.freeze([0.02, 0.04, 0.02]),
    colorRamp: Object.freeze([0xf7eed7, 0xdce8e0, 0xb8d1c7]),
    scaleRangeM: Object.freeze([0.035, 0.1]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'draw_springwater',
    label: 'Draw Dawn Springwater',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.35 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.65, z: 0.85 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.35 }) }),
  }),
  Object.freeze({
    id: 'inspect_basin',
    label: 'Inspect Dew Basin',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.1, y: 0.0, z: 1.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.05, y: 0.75, z: 0.55 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.1, y: 0.0, z: 1.25 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'water',
      kind: 'water',
      socket: 'draw_springwater',
      at: Object.freeze([0.0, 0.55, 0.75]),
    }),
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_basin',
      at: Object.freeze([1.0, 0.8, 0.5]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. 100% DRY closed-wall valley spring dew-basin surrounded by mossy stone rim (zero blue water voxels)
  for (let x = 8; x < W - 8; x++) {
    for (let z = 8; z < D - 8; z++) {
      const r = Math.hypot(x - cx, z - cz);
      if (r > 32) continue;
      const h = hash3i(x, 0, z, 15427);
      const inBasin = r < 20;
      const onRim = r >= 20 && r <= 26;
      const topY = onRim ? 16 : inBasin ? 6 : Math.round(6 + (1.0 - (r - 26) / 6) * 8);
      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        let c = PAL.slateDark;
        if (onRim && d === 0) c = h > 0.58 ? PAL.mossBright : h > 0.28 ? PAL.mossDark : PAL.ashlarPale;
        else if (inBasin && d === 0) c = h > 0.52 ? PAL.slateMid : PAL.basinDry;
        else if (d === 0) c = PAL.mossDark;
        else if (d < 3) c = PAL.ashlar;
        g.set(x, y, z, c, 'moss');
      }
    }
  }

  // 2. Mossy springhead rock arch at the north-west rim
  strand(
    g,
    [
      [cx - 18, 14, cz - 14],
      [cx - 10, 28, cz - 10],
      [cx - 2, 22, cz - 12],
    ],
    {
      radiusStart: 4.0,
      radiusEnd: 2.2,
      colorFn: (t) => (t > 0.65 ? PAL.mossBright : t > 0.35 ? PAL.ashlarPale : PAL.slateMid),
    }
  , 0, 'basalt');
  // Dawn marker glyph atop the springhead
  g.set(cx - 10, 32, cz - 10, PAL.dawnGold, 'metal');
  g.set(cx - 10, 33, cz - 10, PAL.dawnGold, 'metal');

  paint(g, 'ashlar', { seed: 15467, strength: 0.12 });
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
