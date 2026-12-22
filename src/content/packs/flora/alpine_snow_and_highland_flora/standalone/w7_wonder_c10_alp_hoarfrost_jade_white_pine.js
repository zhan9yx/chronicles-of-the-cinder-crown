import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_alp_hoarfrost_jade_white_pine';
export const VOXEL_SIZE = 0.05;
export const W = 112;
export const H = 128;
export const D = 104;

function hash2i(x, z, seed = 0) {
  let h = (x * 374761393 + z * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 0) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 0) {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const xf = smooth(x - xi);
  const zf = smooth(z - zi);
  const a = hash2i(xi, zi, seed);
  const b = hash2i(xi + 1, zi, seed);
  const c = hash2i(xi, zi + 1, seed);
  const d = hash2i(xi + 1, zi + 1, seed);
  return a + (b - a) * xf + (c - a) * zf + (a - b - c + d) * xf * zf;
}

function fbm2(x, z, seed = 0) {
  return (
    noise2(x, z, seed) * 0.55 +
    noise2(x * 2.05 + 5.7, z * 2.05 - 6.3, seed + 23) * 0.30 +
    noise2(x * 4.11 - 4.1, z * 4.11 + 3.7, seed + 53) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  id: 'hoarfrost_jade_pine_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xe4f0f4,
  fogHex: 0xcbdce3,
  fogDensity: 0.0046,
  particleHint: 'crystalline_frost_motes',
  windStrength: 0.28,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_hoarfrost_pine',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect hoarfrost needles on the jade white pine',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.5, y: 0, z: 2.15 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.35, y: 1.25, z: 0.95 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.65, y: 0, z: 2.45 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'rest_pine_outcrop',
    kind: 'rest',
    portId: 'rest',
    label: 'Rest by the sheltered side of the granite outcrop',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: -1.65, y: 0, z: 1.15 }),
      yaw: Math.PI * 0.25,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: -1.15, y: 0.45, z: 0.45 }),
      yaw: Math.PI * 0.25,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: -1.95, y: 0, z: 1.35 }),
      yaw: Math.PI * 0.25,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_hoarfrost_pine',
      at: Object.freeze([0.35, 1.25, 0.95]),
    }),
    Object.freeze({
      id: 'rest',
      kind: 'rest',
      socket: 'rest_pine_outcrop',
      at: Object.freeze([-1.15, 0.45, 0.45]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const barkPale = paint('timber', 0x8b8378);
  const granitePalette = [0x6e7276, 0x82868a, 0x595d61, 0x969a9d];
  const jadePalette = [0x2a5c54, 0x367368, 0x458b7e, 0x1f4942];
  const hoarfrostPalette = [0xdcf0f5, 0xc3e3ed, 0xf0f9fc, 0xa8d4e3];

  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded wind-scoured granite outcrop & frost-dusted scree pad
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 42;
      const dz = (z - cz) / 38;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.055, z * 0.055, 109) - 0.5) * 0.26;
      if (r > 1.0) continue;
      const outcropLift = x < 54 && r < 0.72 ? (1 - r / 0.72) * 14 : 0;
      const topY = Math.max(2, Math.round(3 + (1 - r) * 4 + outcropLift + fbm2(x * 0.08, z * 0.08, 223) * 3));
      for (let y = 0; y <= topY; y++) {
        const n3 = hash3i(x, y, z, 313);
        if (y === topY && fbm2(x * 0.11, z * 0.11, 419) > 0.42) {
          g.set(x, y, z, pickPalette(n3, hoarfrostPalette), 'snow');
        } else {
          g.set(x, y, z, pickPalette(n3, granitePalette), 'stone');
        }
      }
    }
  }

  // 2. Sculpted leaning silver-white pine trunk & twin windswept arms
  const mainSpine = [
    [40, 12, 50], [44, 28, 49], [52, 46, 51], [62, 64, 52], [70, 82, 50], [74, 98, 49],
  ];
  strand(g, mainSpine, barkPale, 4, 'wood');

  const westArm = [
    [52, 46, 51], [38, 54, 46], [26, 60, 42],
  ];
  strand(g, westArm, barkPale, 2, 'wood');

  const eastArm = [
    [62, 64, 52], [78, 72, 56], [90, 76, 58],
  ];
  strand(g, eastArm, barkPale, 2, 'wood');

  // Exposed gripping roots over the west rock shelf
  strand(g, [[40, 16, 50], [30, 9, 44], [22, 4, 40]], barkPale, 2, 'wood');
  strand(g, [[42, 14, 52], [38, 7, 60], [34, 3, 66]], barkPale, 2, 'wood');
  strand(g, [[44, 13, 49], [52, 8, 42], [58, 3, 38]], barkPale, 2, 'wood');

  // 3. Jade-green needle pads edged in crystalline hoarfrost/rime
  function buildFrostPad(px, py, pz, rx, rz, thick, seed) {
    const padX = Math.ceil(rx + 2);
    const padZ = Math.ceil(rz + 2);
    for (let dz = -padZ; dz <= padZ; dz++) {
      for (let dx = -padX; dx <= padX; dx++) {
        const d = Math.hypot(dx / rx, dz / rz) + (fbm2((px + dx) * 0.14, (pz + dz) * 0.14, seed) - 0.5) * 0.28;
        if (d > 1.0) continue;
        const arch = Math.round((1 - d * d) * 3);
        const hBot = py - thick + Math.round(d * 2);
        const hTop = py + arch;
        for (let y = hBot; y <= hTop; y++) {
          if (y < 4 || y >= H - 2) continue;
          const n3 = hash3i(px + dx, y, pz + dz, seed + 17);
          const isFrostRim = y >= hTop - 1 && (dx < 0 || d > 0.58 || n3 > 0.55);
          g.set(px + dx, y, pz + dz, isFrostRim ? pickPalette(n3, hoarfrostPalette) : pickPalette(n3, jadePalette), 'snow');
        }
      }
    }
    // Delicate hanging hoarfrost lichen wisps
    for (let i = 0; i < 4; i++) {
      const lx = px + Math.round((hash2i(px, i, seed + 41) - 0.5) * rx * 1.4);
      const lz = pz + Math.round((hash2i(pz, i, seed + 59) - 0.5) * rz * 1.4);
      const drop = 5 + Math.floor(hash2i(lx, lz, seed + 71) * 7);
      strand(g, [[lx, py - thick, lz], [lx, Math.max(8, py - thick - drop), lz]], hoarfrostPalette[1], 0, 'snow');
    }
  }

  buildFrostPad(28, 63, 43, 14, 11, 5, 601);
  buildFrostPad(48, 76, 48, 15, 12, 5, 647);
  buildFrostPad(72, 102, 49, 17, 13, 6, 709);
  buildFrostPad(88, 79, 57, 15, 12, 5, 761);
  buildFrostPad(62, 88, 62, 12, 10, 4, 811);

  return finish(id, g, ctx, {
    fluidContainers,
    fluidSources,
    atmosphereProfile,
    interactionSockets,
    atomicSpec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
