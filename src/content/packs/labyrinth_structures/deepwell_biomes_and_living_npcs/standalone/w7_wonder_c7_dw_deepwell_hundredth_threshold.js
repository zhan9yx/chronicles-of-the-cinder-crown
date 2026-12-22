import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_deepwell_hundredth_threshold';
export const VOXEL_SIZE = 0.05;
const W = 136;
const H = 136;
const D = 120;

const PAL = Object.freeze({
  basaltDark: 0x1c2026,
  basaltMid: 0x2f3540,
  slate: 0x454e5e,
  ashlar: 0x667082,
  ashlarPale: 0x8a95a8,
  bronzeDark: 0x573f21,
  bronzeMid: 0x8c6533,
  brass: 0xd4a44a,
  brassBright: 0xf2cd6d,
  runeCyan: 0x5ee0f0,
  moss: 0x3f6344,
  basinFloor: 0x39424f,
});

function hash3i(x, y, z, seed = 9101) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 9101) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 9101) {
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

function fbm2(x, z, baseScale, seed = 9101) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 47) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 89) * 0.16
  );
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'hundredth_threshold_moat_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 7800,
    localCenter: Object.freeze([0.0, 0.35, 1.35]),
    localSize: Object.freeze([4.2, 0.72, 1.85]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "threshold_cascade_spillway",
    kind: "cascade",
    fluidKind: "water",
    targetContainerId: "hundredth_threshold_moat_basin",
    position: Object.freeze([0, 2.2, 0.35]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.78,
    aeratedCore: true,
    flowVelocityMps: 2.1,
    causticDepthAbsorption: 0.66,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-1.15, 0.42, 1.25]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([1.15, 0.42, 1.25]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  biome: 'deepwell_threshold',
  ambientTint: 0x9eb8cc,
  fogColor: 0x1a222b,
  fogDensity: 0.018,
  emissiveAccent: 0x5ee0f0,
  thresholdHum: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_gate',
    label: 'Inspect Hundredth Seal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 3.15 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 0.55 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 3.15 }) }),
  }),
  Object.freeze({
    id: 'seal_control',
    label: 'Touch Threshold Seal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.85, z: 1.35 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.15, z: 0.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.85, z: 1.35 }) }),
  }),
  Object.freeze({
    id: 'draw_moat_water',
    label: 'Draw Cascade Water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.75, y: 0.0, z: 2.9 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.45, y: 0.5, z: 1.45 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.75, y: 0.0, z: 2.9 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_gate',
      at: Object.freeze([0.0, 1.1, 0.45]),
    }),
    Object.freeze({
      id: 'seal',
      kind: 'control',
      socket: 'seal_control',
      at: Object.freeze([0.0, 1.2, 0.2]),
    }),
    Object.freeze({
      id: 'water',
      kind: 'water',
      socket: 'draw_moat_water',
      at: Object.freeze([-1.35, 0.45, 1.35]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const gateZ = 48;

  // 1. Stepped threshold terrace with 100% DRY closed hollow moat basin in front (zero blue water voxels)
  for (let x = 4; x < W - 4; x++) {
    for (let z = 6; z < D - 6; z++) {
      const dx = Math.abs(x - cx);
      const n = fbm2(x, z, 15, 9203);
      if (dx > 58 && n < 0.5) continue;

      const inMoat = z >= 66 && z <= 100 && dx <= 42;
      const onCauseway = dx <= 9 && z >= 62 && z <= 106;
      const moatRim = z >= 62 && z <= 104 && dx <= 46 && !inMoat;

      let topY = 14;
      if (onCauseway) {
        topY = 16;
      } else if (inMoat) {
        topY = Math.round(4 + n * 2.5);
      } else if (moatRim) {
        topY = 15;
      } else {
        topY = Math.round(13 + n * 4.5);
      }

      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        let c = PAL.basaltDark;
        if (inMoat && !onCauseway && d === 0) {
          c = n > 0.6 ? PAL.slate : PAL.basinFloor;
        } else if (onCauseway && d === 0) {
          c = dx >= 7 ? PAL.brass : PAL.ashlarPale;
        } else if (d === 0) {
          c = n > 0.72 ? PAL.moss : n > 0.42 ? PAL.ashlar : PAL.slate;
        } else if (d < 4) {
          c = PAL.basaltMid;
        }
        g.set(x, y, z, c, 'stone');
      }
    }
  }

  // 2. Monumental hundredth-floor threshold gate piers
  for (let side = -1; side <= 1; side += 2) {
    const px = Math.round(cx + side * 32);
    for (let y = 14; y <= 114; y++) {
      const f = (y - 14) / 100;
      const radX = Math.round(13 - f * 4);
      const radZ = Math.round(12 - f * 3);
      const band = y % 18 < 3;
      for (let ox = -radX; ox <= radX; ox++) {
        for (let oz = -radZ; oz <= radZ; oz++) {
          const edge = Math.abs(ox) === radX || Math.abs(oz) === radZ;
          const runeSlot = edge && oz === radZ && Math.abs(ox) <= 1 && y > 26 && y < 98;
          const c = runeSlot
            ? PAL.runeCyan
            : band
              ? PAL.brass
              : edge
                ? PAL.ashlarPale
                : PAL.basaltMid;
          g.set(px + ox, y, gateZ + oz, c, 'stone');
        }
      }
    }
  }

  // 3. Vaulted bronze-trimmed lintel arch spanning between the piers
  for (let x = Math.round(cx - 34); x <= Math.round(cx + 34); x++) {
    const dx = (x - cx) / 34;
    const archY = Math.round(88 + Math.cos(dx * Math.PI * 0.5) * 26);
    for (let y = archY - 8; y <= archY + 8; y++) {
      for (let z = gateZ - 9; z <= gateZ + 9; z++) {
        const trim = y === archY + 8 || y === archY - 8 || Math.abs(z - gateZ) === 9;
        const c = trim ? PAL.brassBright : Math.abs(x - cx) < 6 && y > archY - 3 ? PAL.runeCyan : PAL.ashlar;
        g.set(x, Math.min(H - 2, y), z, c, 'stone');
      }
    }
  }

  // 4. Concentric hanging bronze seal ring at the heart of the threshold
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const rx = cx + Math.cos(a) * 19;
    const ry = 66 + Math.sin(a) * 19;
    strand(
      g,
      [
        [rx, ry, gateZ],
        [cx + Math.cos(a + 0.14) * 19, 66 + Math.sin(a + 0.14) * 19, gateZ],
      ],
      {
        radiusStart: 1.9,
        radiusEnd: 1.9,
        colorFn: () => (i % 4 === 0 ? PAL.runeCyan : PAL.brass),
      }
    , 0, 'emissive_lamp');
  }

  paint(g, 'ashlar', { seed: 9311, strength: 0.12 });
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
