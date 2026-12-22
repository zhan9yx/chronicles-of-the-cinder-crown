import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_lnd_abandoned_quarry_pit';
export const VOXEL_SIZE = 0.05;
const W = 128;
const H = 104;
const D = 128;

const PAL = Object.freeze({
  rockDark: 0x3b3833,
  rockMid: 0x575249,
  rockPale: 0x787164,
  ashlar: 0x99907f,
  ashlarLight: 0xb8ad99,
  dirt: 0x5e4a35,
  grass: 0x526b3e,
  timberDark: 0x453120,
  timberMid: 0x6b4d33,
  timberLite: 0x8f6947,
  iron: 0x3a4047,
  rope: 0xc2aa7c,
});

function hash3i(x, y, z, seed = 10427) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 10427) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 10427) {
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

function fbm2(x, z, baseScale, seed = 10427) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 47) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 97) * 0.16
  );
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  biome: 'highland_quarry',
  ambientTint: 0xd9d2c3,
  fogColor: 0xb5ae9e,
  fogDensity: 0.012,
  emissiveAccent: 0xb8ad99,
  dustDrift: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_quarry',
    label: 'Inspect Quarry Cut',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 3.15 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.8, z: 1.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 3.15 }) }),
  }),
  Object.freeze({
    id: 'gather_stone',
    label: 'Gather Cut Ashlar',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.5, y: 0.0, z: 2.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.45, y: 0.9, z: 1.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.5, y: 0.0, z: 2.0 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_quarry',
      at: Object.freeze([0.0, 0.85, 1.4]),
    }),
    Object.freeze({
      id: 'stone',
      kind: 'resource',
      socket: 'gather_stone',
      at: Object.freeze([-1.4, 0.95, 0.95]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Stepped terraced quarry pit cut into a hillside rim
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const n = fbm2(x, z, 16, 10453);
      if (r > 56 + (n - 0.5) * 10) continue;

      let topY = 6;
      if (r > 40) topY = 34;
      else if (r > 30) topY = 24;
      else if (r > 20) topY = 14;
      else topY = 6;

      // Open access ramp along the south side
      if (dz > 12 && Math.abs(dx) < 11) {
        topY = Math.round(6 + Math.max(0, (dz - 12) / 36) * 20);
      }
      topY = Math.max(3, Math.round(topY + (n - 0.5) * 3.0));

      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        let c = n > 0.55 ? PAL.rockMid : PAL.rockDark;
        if (d === 0 && r > 44 && n > 0.42) c = PAL.grass;
        else if (d === 0 && r > 38) c = PAL.dirt;
        else if (d === 0) c = n > 0.58 ? PAL.ashlar : PAL.rockPale;
        else if (y % 8 < 2) c = PAL.rockPale;
        g.set(x, y, z, c, 'stone');
      }
    }
  }

  // 2. Stacked dressed ashlar limestone blocks inside the pit
  const stacks = [
    { x: cx - 12, z: cz + 2, h: 12 },
    { x: cx - 2, z: cz - 6, h: 9 },
    { x: cx + 10, z: cz + 4, h: 7 },
  ];
  for (const st of stacks) {
    for (let y = 6; y <= 6 + st.h; y++) {
      for (let ox = -4; ox <= 4; ox++) {
        for (let oz = -4; oz <= 4; oz++) {
          const seam = y === 6 + Math.floor(st.h * 0.5);
          g.set(st.x + ox, y, st.z + oz, seam ? PAL.rockDark : hash3i(st.x + ox, y, st.z + oz, 10477) > 0.5 ? PAL.ashlarLight : PAL.ashlar, 'basalt');
        }
      }
    }
  }

  // 3. Weathered timber quarry crane boom perched on the north-west bench
  const crX = cx - 32;
  const crZ = cz - 26;
  const crBase = 33;
  // Vertical mast
  strand(
    g,
    [
      [crX, crBase, crZ],
      [crX, crBase + 52, crZ],
    ],
    {
      radiusStart: 3.0,
      radiusEnd: 2.2,
      colorFn: (t) => (t > 0.85 ? PAL.iron : PAL.timberMid),
    }
  , 0, 'wood');
  // Diagonal angled boom reaching over the pit
  strand(
    g,
    [
      [crX, crBase + 22, crZ],
      [cx - 4, crBase + 58, cz - 2],
    ],
    {
      radiusStart: 2.2,
      radiusEnd: 1.6,
      colorFn: () => PAL.timberLite,
    }
  , 0, 'wood');
  // Hoist rope dropping to a suspended stone block
  strand(
    g,
    [
      [cx - 4, crBase + 57, cz - 2],
      [cx - 4, 24, cz - 2],
    ],
    {
      radiusStart: 0.7,
      radiusEnd: 0.7,
      colorFn: () => PAL.rope,
    }
  , 0, 'cloth');
  for (let ox = -4; ox <= 4; ox++) {
    for (let oy = 0; oy <= 6; oy++) {
      for (let oz = -4; oz <= 4; oz++) {
        g.set(cx - 4 + ox, 18 + oy, cz - 2 + oz, oy === 0 || oy === 6 ? PAL.iron : PAL.ashlarLight, 'metal');
      }
    }
  }

  paint(g, 'ashlar', { seed: 10499, strength: 0.13 });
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
