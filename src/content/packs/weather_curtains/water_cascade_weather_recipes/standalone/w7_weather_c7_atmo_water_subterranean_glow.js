import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_atmo_water_subterranean_glow';
export const VOXEL_SIZE = 0.05;
const W = 92;
const H = 76;
const D = 92;

const PAL = Object.freeze({
  slateDark: 0x1a2129,
  slateMid: 0x2b3642,
  karstPale: 0x455666,
  basinDry: 0x26313b,
  mossTeal: 0x275954,
  glowTeal: 0x33b5a8,
  glowCyan: 0x6ef0e3,
  glowCore: 0xd9fffb,
});

function hash3i(x, y, z, seed = 16103) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'subterranean_glow_karst_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 3600,
    localCenter: Object.freeze([0.0, 0.45, 0.0]),
    localSize: Object.freeze([2.45, 0.62, 2.45]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "karst_biolume_cascade_inflow",
    kind: "cascade",
    fluidKind: "water",
    targetContainerId: "subterranean_glow_karst_basin",
    position: Object.freeze([-0.55, 1.35, -0.65]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.72,
    aeratedCore: true,
    flowVelocityMps: 1.55,
    causticDepthAbsorption: 0.64,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.25, 0.5, -0.25]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.45, 0.5, 0.35]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  weatherKind: 'water_subterranean_glow',
  godotTarget: '4.7',
  volumetricFog: Object.freeze({
    density: 0.02,
    albedo: 0x3b6e70,
    emission: 0x103333,
    anisotropy: 0.58,
    heightFalloff: 0.24,
    skyAffect: 0.32,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'box_cavern_biolume_spray',
    amount: 640,
    lifetimeS: 6.4,
    velocityMps: Object.freeze([0.12, 0.28, 0.12]),
    spreadDeg: 52,
    gravityMps2: Object.freeze([0.0, -0.06, 0.0]),
    colorRamp: Object.freeze([0xd9fffb, 0x6ef0e3, 0x33b5a8]),
    scaleRangeM: Object.freeze([0.03, 0.085]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'draw_glow_water',
    label: 'Draw Luminous Water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.45 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.65, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.45 }) }),
  }),
  Object.freeze({
    id: 'inspect_karst',
    label: 'Inspect Glow Karst',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.15, y: 0.0, z: 1.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1, y: 0.85, z: 0.55 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.15, y: 0.0, z: 1.25 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'water',
      kind: 'water',
      socket: 'draw_glow_water',
      at: Object.freeze([0.0, 0.55, 0.8]),
    }),
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_karst',
      at: Object.freeze([1.05, 0.9, 0.5]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. 100% DRY closed-wall hollow karst rock basin (zero baked static blue water slabs)
  for (let x = 8; x < W - 8; x++) {
    for (let z = 8; z < D - 8; z++) {
      const r = Math.hypot(x - cx, z - cz);
      if (r > 35) continue;
      const h = hash3i(x, 0, z, 16127);
      const inBasin = r < 22;
      const onRim = r >= 22 && r <= 29;
      const topY = onRim ? 18 : inBasin ? 6 : Math.round(6 + (1.0 - (r - 29) / 6) * 10);
      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        let c = PAL.slateDark;
        if (onRim && d === 0) c = h > 0.65 ? PAL.glowTeal : h > 0.35 ? PAL.mossTeal : PAL.karstPale;
        else if (inBasin && d === 0) c = h > 0.58 ? PAL.slateMid : PAL.basinDry;
        else if (d < 3) c = PAL.slateMid;
        g.set(x, y, z, c, 'stone');
      }
    }
  }

  // 2. Overhanging karst spout rock lip on north-west rim
  strand(
    g,
    [
      [cx - 22, 16, cz - 16],
      [cx - 14, 34, cz - 12],
      [cx - 6, 30, cz - 10],
    ],
    {
      radiusStart: 4.6,
      radiusEnd: 2.6,
      colorFn: (t) => (t > 0.72 ? PAL.glowCyan : t > 0.4 ? PAL.karstPale : PAL.slateMid),
    }
  , 0, 'emissive_lamp');

  // 3. Bioluminescent mineral spires rimming the dry basin
  const spires = [
    [cx + 22, cz - 10, 18],
    [cx + 16, cz + 18, 14],
    [cx - 18, cz + 16, 16],
    [cx - 24, cz - 2, 20],
  ];
  for (const [sx, sz, h] of spires) {
    strand(
      g,
      [
        [sx, 16, sz],
        [sx, 16 + h, sz],
      ],
      {
        radiusStart: 2.3,
        radiusEnd: 0.65,
        colorFn: (t) => (t > 0.78 ? PAL.glowCore : t > 0.4 ? PAL.glowCyan : PAL.glowTeal),
      }
    , 0, 'emissive_lamp');
  }

  paint(g, 'glaze', { seed: 16183, strength: 0.12 });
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
