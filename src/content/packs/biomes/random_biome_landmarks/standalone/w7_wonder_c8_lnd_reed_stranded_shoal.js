import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_lnd_reed_stranded_shoal';
export const VOXEL_SIZE = 0.05;
const W = 128;
const H = 88;
const D = 128;

const PAL = Object.freeze({
  siltDark: 0x3b3328,
  siltMid: 0x594c3a,
  sandMid: 0x877454,
  sandLight: 0xb09b74,
  pebble: 0x6b7073,
  moss: 0x4b6e3f,
  reedStem: 0x6e7d45,
  reedGold: 0xb59c57,
  cattail: 0x4a3121,
  hullDark: 0x423022,
  hullMid: 0x6b4f38,
});

function hash3i(x, y, z, seed = 11113) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 11113) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 11113) {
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

function fbm2(x, z, baseScale, seed = 11113) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 43) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 89) * 0.16
  );
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'reed_shoal_channel_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 4800,
    localCenter: Object.freeze([0.0, 0.3, 0.0]),
    localSize: Object.freeze([4.2, 0.55, 4.2]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "shoal_river_current_inflow",
    kind: "flow",
    fluidKind: "water",
    targetContainerId: "reed_shoal_channel_basin",
    position: Object.freeze([-1.65, 0.72, -1.2]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.62,
    aeratedCore: true,
    flowVelocityMps: 1.45,
    causticDepthAbsorption: 0.55,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.85, 0.35, -0.7]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.95, 0.35, 0.85]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  biome: 'river_shoal_wetland',
  ambientTint: 0xc2ccb8,
  fogColor: 0x9aa694,
  fogDensity: 0.015,
  emissiveAccent: 0xb59c57,
  reedRustle: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_skiff',
    label: 'Inspect Stranded Skiff',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.85 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0.85, z: 0.45 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.85 }) }),
  }),
  Object.freeze({
    id: 'draw_water',
    label: 'Draw Shoal Water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.6, y: 0.0, z: 1.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.45, y: 0.4, z: 0.85 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.6, y: 0.0, z: 1.8 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_skiff',
      at: Object.freeze([0.2, 0.9, 0.4]),
    }),
    Object.freeze({
      id: 'water',
      kind: 'water',
      socket: 'draw_water',
      at: Object.freeze([-1.4, 0.35, 0.8]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Raised sandbar surrounded by a 100% DRY closed hollow channel basin (zero blue water voxels)
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const n = fbm2(x, z, 16, 11131);
      if (r > 54 + (n - 0.5) * 6) continue;

      const rim = r >= 46;
      const inShoal = r < 25 + (n - 0.5) * 8;
      let topY = rim ? 11 : inShoal ? Math.round(11 + (1.0 - r / 30) * 6 + n * 3.5) : Math.round(4 + n * 2.5);
      topY = Math.max(2, topY);

      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        let c = PAL.siltDark;
        if (inShoal && d === 0) c = n > 0.62 ? PAL.sandLight : n > 0.38 ? PAL.sandMid : PAL.moss;
        else if (d === 0 && rim) c = n > 0.5 ? PAL.pebble : PAL.siltMid;
        else if (d === 0) c = n > 0.55 ? PAL.siltMid : PAL.siltDark;
        else c = PAL.siltDark;
        g.set(x, y, z, c, 'sand');
      }
    }
  }

  // 2. Stranded weathered wooden skiff resting angled on the central sandbar
  const skX = cx + 3;
  const skZ = cz + 2;
  for (let u = -16; u <= 16; u++) {
    const halfW = Math.round(7.5 * (1.0 - Math.pow(u / 18, 2)));
    for (let v = -halfW; v <= halfW; v++) {
      const edge = Math.abs(v) >= halfW - 1 || Math.abs(u) >= 15;
      const rx = Math.round(skX + u * 0.9 - v * 0.42);
      const rz = Math.round(skZ + u * 0.42 + v * 0.9);
      const baseY = 16 + Math.round(u * 0.14);
      g.set(rx, baseY, rz, PAL.hullDark, 'wood');
      if (edge) {
        for (let hy = 1; hy <= 5; hy++) {
          if (u > 10 && hy > 3) continue; // broken stern plank
          g.set(rx, baseY + hy, rz, hy === 5 ? PAL.sandLight : PAL.hullMid, 'wood');
        }
      }
    }
  }

  // 3. Tall golden-brown cattail reed clumps clustered on the shoal flanks
  for (let i = 0; i < 34; i++) {
    const a = hash2i(i, 5, 11213) * Math.PI * 2;
    const rad = 11 + hash2i(i, 11, 11213) * 14;
    const rx = cx + Math.cos(a) * rad;
    const rz = cz + Math.sin(a) * rad;
    const h = 24 + Math.round(hash2i(i, 17, 11213) * 28);
    const leanX = (hash2i(i, 23, 11213) - 0.5) * 6;
    const leanZ = (hash2i(i, 29, 11213) - 0.5) * 6;
    strand(
      g,
      [
        [rx, 13, rz],
        [rx + leanX * 0.5, 13 + h * 0.55, rz + leanZ * 0.5],
        [rx + leanX, 13 + h, rz + leanZ],
      ],
      {
        radiusStart: 0.9,
        radiusEnd: 0.55,
        colorFn: (t) => (t > 0.78 && t < 0.94 ? PAL.cattail : t > 0.55 ? PAL.reedGold : PAL.reedStem),
      }
    , 0, 'leaf');
  }

  paint(g, 'thatch', { seed: 11251, strength: 0.12 });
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
