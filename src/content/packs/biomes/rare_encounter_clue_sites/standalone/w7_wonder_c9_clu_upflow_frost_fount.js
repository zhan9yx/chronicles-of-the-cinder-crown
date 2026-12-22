import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_upflow_frost_fount';
export const VOXEL_SIZE = 0.05;
const W = 116;
const H = 96;
const D = 116;

const PAL = Object.freeze({
  slateDark: 0x24303b,
  slateMid: 0x394a59,
  ashlar: 0x5d7082,
  frostRock: 0x829eb5,
  iceBright: 0xbad9f2,
  snow: 0xe6f2fa,
  rimeCyan: 0x5fd6f0,
  basinDry: 0x344352,
  bronzeDark: 0x594426,
  brass: 0xc9a04c,
});

function hash3i(x, y, z, seed = 13109) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 13109) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 13109) {
  const sx = x / scale;
  const sz = z / scale;
  const ix = Math.floor(sx);
  const iz = Math.floor(sz);
  const fx = sx - ix;
  const fz = sz - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2i(ix, iz, seed);
  const b = hash2i(ix + 1, iz, seed);
  const c = hash2i(ix, iz + 1, seed);
  const d = hash2i(ix + 1, iz + 1, seed);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm2(x, z, baseScale, seed = 13109) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 41) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 83) * 0.16
  );
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'upflow_frost_fount_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 3400,
    localCenter: Object.freeze([0.0, 0.55, 0.0]),
    localSize: Object.freeze([2.35, 0.72, 2.35]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "frost_fount_upflow_jet",
    kind: "spring",
    fluidKind: "water",
    targetContainerId: "upflow_frost_fount_basin",
    position: Object.freeze([0, 1.35, 0]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.68,
    aeratedCore: true,
    flowVelocityMps: 2.05,
    causticDepthAbsorption: 0.56,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.65, 0.55]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.55, 0.65, -0.35]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  biome: 'rare_clue_site_frost',
  ambientTint: 0xc2e0f5,
  fogColor: 0x99b8cf,
  fogDensity: 0.016,
  emissiveAccent: 0x5fd6f0,
  frostMist: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_fount',
    label: 'Inspect Frost Fount',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.95, z: 1.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.75 }) }),
  }),
  Object.freeze({
    id: 'draw_water',
    label: 'Draw Frostwater',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.95, y: 0.0, z: 1.95 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0, y: 0.85, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.95, y: 0.0, z: 1.95 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_fount',
      at: Object.freeze([0.0, 1.0, 1.0]),
    }),
    Object.freeze({
      id: 'water',
      kind: 'water',
      socket: 'draw_water',
      at: Object.freeze([0.95, 0.8, 0.85]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Snow-dusted stepped plinth & 100% DRY closed hollow octagonal fount basin (zero blue water voxels)
  for (let x = 8; x < W - 8; x++) {
    for (let z = 8; z < D - 8; z++) {
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      const oct = Math.max(dx, dz, (dx + dz) * 0.72);
      const n = fbm2(x, z, 14, 13127);
      if (oct > 42 + (n - 0.5) * 4) continue;

      const inBasin = oct < 22;
      const onRim = oct >= 22 && oct <= 28;
      let topY = 8;
      if (onRim) topY = 24;
      else if (inBasin) topY = 10;
      else if (oct < 36) topY = 12;

      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        let c = PAL.slateDark;
        if (onRim && d === 0) c = n > 0.58 ? PAL.snow : PAL.iceBright;
        else if (onRim && y === 21) c = PAL.brass;
        else if (inBasin && d === 0) c = n > 0.55 ? PAL.slateMid : PAL.basinDry;
        else if (d === 0) c = n > 0.52 ? PAL.snow : PAL.frostRock;
        else if (d < 4) c = PAL.ashlar;
        else c = PAL.slateMid;
        g.set(x, y, z, c, 'ice');
      }
    }
  }

  // 2. Central ice-crusted bronze upflow riser nozzle
  for (let y = 10; y <= 46; y++) {
    const rad = y < 18 ? 7.5 : y > 40 ? 6.2 : 4.2;
    const collar = y === 28 || y === 42;
    for (let ox = -8; ox <= 8; ox++) {
      for (let oz = -8; oz <= 8; oz++) {
        const r = Math.hypot(ox, oz);
        if (r > rad || (y > 38 && r < 2.2)) continue;
        const c = y > 42 ? PAL.rimeCyan : collar ? PAL.brass : y > 32 ? PAL.iceBright : PAL.bronzeDark;
        g.set(cx + ox, y, cz + oz, c, 'ice');
      }
    }
  }

  // 3. Crystalline rime frost spires flanking the octagonal rim
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.35;
    const sx = cx + Math.cos(a) * 25;
    const sz = cz + Math.sin(a) * 25;
    const h = 18 + Math.round(hash2i(i, 7, 13177) * 18);
    strand(
      g,
      [
        [sx, 22, sz],
        [sx + Math.cos(a) * 4, 22 + h, sz + Math.sin(a) * 4],
      ],
      {
        radiusStart: 2.6,
        radiusEnd: 0.65,
        colorFn: (t) => (t > 0.72 ? PAL.snow : t > 0.35 ? PAL.rimeCyan : PAL.iceBright),
      }
    , 0, 'snow');
  }

  paint(g, 'glaze', { seed: 13217, strength: 0.12 });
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
