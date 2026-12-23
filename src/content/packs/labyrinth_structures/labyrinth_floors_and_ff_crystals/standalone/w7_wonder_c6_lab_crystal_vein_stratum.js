import { grid, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_crystal_vein_stratum';
export const VOXEL_SIZE = 0.05;
const W = 120;
const H = 120;
const D = 100;

const PAL = Object.freeze({
  basaltDark: 0x3c4352,
  basaltMid: 0x525b6e,
  slate: 0x6b768c,
  slatePale: 0x8a95ab,
  strataWarm: 0x7d7680,
  veinDeep: 0x5f3894,
  veinMid: 0x8e52d4,
  crystViolet: 0xb87dff,
  crystCyan: 0x5ce8f5,
  crystCore: 0xe8fbff,
  oreBrass: 0xb89352,
});

function hash3i(x, y, z, seed = 6101) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 6101) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 6101) {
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

function fbm2(x, z, baseScale, seed = 6101) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 47) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 97) * 0.16
  );
}

function addFacetedCrystal(g, x0, y0, z0, dx, dy, dz, rStart, rEnd = 0.7) {
  const dist = Math.hypot(dx, dy, dz);
  const steps = Math.max(1, Math.ceil(dist * 1.8));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const px = x0 + dx * t;
    const py = y0 + dy * t;
    const pz = z0 + dz * t;
    const r = rStart + (rEnd - rStart) * Math.pow(t, 1.15);
    const ir = Math.ceil(r + 0.5);
    for (let ox = -ir; ox <= ir; ox++) {
      for (let oy = -ir; oy <= ir; oy++) {
        for (let oz = -ir; oz <= ir; oz++) {
          // Octagonal faceted prism cross-section
          const m = Math.max(Math.abs(ox), Math.abs(oy), Math.abs(oz));
          const l1 = (Math.abs(ox) + Math.abs(oy) + Math.abs(oz)) * 0.55;
          if (m <= r && l1 <= r * 1.05) {
            const vx = Math.round(px + ox);
            const vy = Math.round(py + oy);
            const vz = Math.round(pz + oz);
            if (vx >= 0 && vx < W && vy >= 0 && vy < H && vz >= 0 && vz < D) {
              const isTip = t > 0.78;
              const isMid = t > 0.42;
              const col = isTip ? PAL.crystCore : isMid ? PAL.crystCyan : PAL.crystViolet;
              const mat = isTip ? 'emissive_lamp' : 'mineral';
              g.set(vx, vy, vz, col, mat);
            }
          }
        }
      }
    }
  }
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'crystal_vein_harmonic_surge',
  triggerHint: 'labyrinth_resonance_event',
  paletteShiftTint: 0x58e2f0,
});

export const atmosphereProfile = Object.freeze({
  biome: 'labyrinth_stratum',
  ambientTint: 0x8f82bd,
  fogColor: 0x1d1a2b,
  fogDensity: 0.02,
  emissiveAccent: 0xab6eff,
  crystalHum: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_vein',
    label: 'Inspect Crystal Vein',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.15, z: 1.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.75 }) }),
  }),
  Object.freeze({
    id: 'harvest_shard',
    label: 'Harvest Stratum Shard',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.85, y: 0.0, z: 2.15 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1, y: 1.5, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.85, y: 0.0, z: 2.15 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_vein',
      at: Object.freeze([0.0, 1.2, 1.15]),
    }),
    Object.freeze({
      id: 'shard',
      kind: 'resource',
      socket: 'harvest_shard',
      at: Object.freeze([1.05, 1.55, 0.85]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Terraced 360-degree labyrinth rock stratum outcrop with beveled back/side strata
  //    (eliminates flat angular prism back wall & dark albedo)
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const dx = x - cx;
      const dz = z - cz;
      const n = fbm2(x, z, 14, 6203);
      const ridge = fbm2(x * 0.7 + 13, z * 0.7 - 9, 9, 6379);

      // Peak sits slightly behind center so front slopes down for hero view AND rear tapers organically down
      const peakZ = cz - 14;
      const distFromPeakZ = z - peakZ;
      const frontSlope = distFromPeakZ >= 0 ? Math.max(0, 1 - distFromPeakZ / 56) : Math.max(0, 1 + distFromPeakZ / 34);
      const sideFade = Math.max(0, 1 - Math.max(0, Math.abs(dx) - 24) / 30);
      if (sideFade <= 0.04 || frontSlope <= 0.04) continue;

      const rawH = (12 + Math.pow(frontSlope, 0.85) * 84 + ridge * 18) * Math.pow(sideFade, 0.82) + n * 10;
      // Quantize softly into beveled geological rock strata steps
      const step = 6;
      let topY = Math.round(Math.floor(rawH / step) * step + Math.min(step - 1, (rawH % step) * 0.75));
      topY = Math.min(H - 12, Math.max(0, topY));
      if (topY < 2) continue;

      for (let y = 0; y <= topY; y++) {
        const veinCoord = Math.abs(dx * 0.65 + (y - 44) * 0.78 + Math.sin(z * 0.14) * 8);
        const onVein = veinCoord < 4.8 && y > 10 && z > 20;
        const veinEdge = veinCoord >= 4.8 && veinCoord < 9.0 && y > 10 && z > 20;
        // Secondary diagonal vein wrapping onto the rear rock outcrop
        const rearVein = Math.abs(dx * 0.55 - (y - 36) * 0.82 + Math.cos(z * 0.18) * 6);
        const onRearVein = rearVein < 3.4 && z <= 32 && y > 12 && y < topY - 4;

        const strataBand = Math.sin(y * 0.34 + fbm2(x * 0.35, z * 0.35, 8, 6311) * 4.5);
        const detail = fbm2(x * 0.45, y + z * 0.2, 6, 6451);

        let col = strataBand > 0.35 ? PAL.slatePale : strataBand > -0.25 ? PAL.slate : PAL.basaltMid;
        if (detail > 0.72 && strataBand > 0.05) col = PAL.strataWarm;
        if (y < 10 && strataBand < -0.2) col = PAL.basaltDark;

        let mat = 'mineral';
        if (onVein || onRearVein) {
          col = detail > 0.68 ? PAL.crystCyan : detail > 0.32 ? PAL.crystViolet : PAL.veinMid;
          if (detail > 0.78) mat = 'emissive_lamp';
        } else if (veinEdge) {
          col = detail > 0.66 ? PAL.oreBrass : PAL.veinDeep;
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 2. Faceted thick erupting crystal clusters shooting boldly out of the front & rear veins
  const clusters = [
    { x: cx - 18, y: 18, z: cz + 18, dx: 7, dy: 30, dz: 18, r: 3.6 },
    { x: cx - 8, y: 30, z: cz + 14, dx: -9, dy: 36, dz: 20, r: 4.4 },
    { x: cx + 4, y: 38, z: cz + 12, dx: 11, dy: 38, dz: 20, r: 4.7 },
    { x: cx + 18, y: 48, z: cz + 8, dx: -8, dy: 32, dz: 18, r: 3.8 },
    { x: cx + 14, y: 20, z: cz + 22, dx: 9, dy: 26, dz: 16, r: 3.2 },
    { x: cx - 26, y: 12, z: cz + 24, dx: -6, dy: 24, dz: 14, r: 3.0 },
    // Rear outcrop companion crystals so BACK 3/4 is cohesive
    { x: cx - 12, y: 26, z: cz - 30, dx: -7, dy: 24, dz: -14, r: 3.3 },
    { x: cx + 14, y: 20, z: cz - 32, dx: 8, dy: 21, dz: -13, r: 2.9 },
  ];
  for (const cl of clusters) {
    addFacetedCrystal(g, cl.x, cl.y, cl.z, cl.dx, cl.dy, cl.dz, cl.r, 0.7);
  }

  g.pruneFloatingVoxels?.({ policy: 'ground' });
  return g;
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    fluidContainers,
    fluidSources,
    anomalyOverrideSpec,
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
