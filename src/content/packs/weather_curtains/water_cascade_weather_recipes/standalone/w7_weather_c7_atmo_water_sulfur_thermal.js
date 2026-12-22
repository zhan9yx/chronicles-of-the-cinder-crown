import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_atmo_water_sulfur_thermal';
export const VOXEL_SIZE = 0.05;
const W = 92;
const H = 76;
const D = 92;

const PAL = Object.freeze({
  basaltDark: 0x241f1c,
  basaltMid: 0x3d352e,
  travertine: 0x8a7d65,
  sulfurDark: 0x99882e,
  sulfurBright: 0xd9c242,
  sulfurCrust: 0xf0e075,
  basinDry: 0x453d33,
  emberVent: 0xd96b2b,
});

function hash3i(x, y, z, seed = 16217) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'sulfur_thermal_rock_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 3400,
    localCenter: Object.freeze([0.0, 0.45, 0.0]),
    localSize: Object.freeze([2.4, 0.62, 2.4]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "sulfur_fumarole_thermal_upflow",
    kind: "flow",
    fluidKind: "water",
    targetContainerId: "sulfur_thermal_rock_basin",
    position: Object.freeze([0, 0.9, -0.45]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.68,
    aeratedCore: true,
    flowVelocityMps: 1.65,
    causticDepthAbsorption: 0.58,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.35, 0.52, 0.1]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.45, 0.52, -0.15]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  weatherKind: 'water_sulfur_thermal',
  godotTarget: '4.7',
  volumetricFog: Object.freeze({
    density: 0.024,
    albedo: 0xc9be8f,
    emission: 0x3b3014,
    anisotropy: 0.5,
    heightFalloff: 0.28,
    skyAffect: 0.46,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'box_thermal_vapor_plume',
    amount: 760,
    lifetimeS: 5.2,
    velocityMps: Object.freeze([0.16, 1.35, 0.14]),
    spreadDeg: 26,
    gravityMps2: Object.freeze([0.04, 0.25, 0.02]),
    colorRamp: Object.freeze([0xf0e8c2, 0xd9d2a6, 0x999170]),
    scaleRangeM: Object.freeze([0.08, 0.22]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'draw_thermal_water',
    label: 'Draw Sulfur Thermal Water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.45 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.65, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.45 }) }),
  }),
  Object.freeze({
    id: 'inspect_vent',
    label: 'Inspect Sulfur Vent',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.1, y: 0.0, z: 1.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.05, y: 0.85, z: 0.55 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.1, y: 0.0, z: 1.25 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'water',
      kind: 'water',
      socket: 'draw_thermal_water',
      at: Object.freeze([0.0, 0.55, 0.8]),
    }),
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_vent',
      at: Object.freeze([-1.0, 0.9, 0.5]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. 100% DRY closed-wall hollow sulfur-rimmed thermal rock basin (zero blue water slabs or white steam cones)
  for (let x = 8; x < W - 8; x++) {
    for (let z = 8; z < D - 8; z++) {
      const r = Math.hypot(x - cx, z - cz);
      if (r > 35) continue;
      const h = hash3i(x, 0, z, 16249);
      const inBasin = r < 21;
      const onRim = r >= 21 && r <= 28;
      const topY = onRim ? 18 : inBasin ? 6 : Math.round(6 + (1.0 - (r - 28) / 7) * 10);
      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        let c = PAL.basaltDark;
        if (onRim && d === 0) c = h > 0.68 ? PAL.sulfurCrust : h > 0.36 ? PAL.sulfurBright : PAL.travertine;
        else if (inBasin && d === 0) c = h > 0.56 ? PAL.sulfurDark : PAL.basinDry;
        else if (d < 3) c = PAL.basaltMid;
        g.set(x, y, z, c, 'mineral');
      }
    }
  }

  // 2. Cracked sulfur fumarole chimneys along the north rim
  const vents = [
    [cx - 10, cz - 22, 22],
    [cx + 12, cz - 20, 18],
    [cx + 22, cz + 6, 14],
  ];
  for (const [vx, vz, h] of vents) {
    strand(
      g,
      [
        [vx, 16, vz],
        [vx, 16 + h, vz],
      ],
      {
        radiusStart: 3.4,
        radiusEnd: 1.5,
        colorFn: (t) => (t > 0.85 ? PAL.emberVent : t > 0.55 ? PAL.sulfurCrust : t > 0.28 ? PAL.sulfurBright : PAL.basaltMid),
      }
    , 0, 'emissive_lamp');
  }

  paint(g, 'ashlar', { seed: 16273, strength: 0.13 });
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
