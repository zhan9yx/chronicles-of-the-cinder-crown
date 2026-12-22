import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_sub_s1_sunlit_sinkhole_meadow';
export const VOXEL_SIZE = 0.05;
export const W = 148;
export const H = 112;
export const D = 148;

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
    noise2(x * 2.04 + 9.3, z * 2.04 - 6.1, seed + 29) * 0.30 +
    noise2(x * 4.09 - 5.7, z * 4.09 + 4.3, seed + 61) * 0.15
  );
}

function pickPalette(val, arr) {
  const idx = Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)));
  return arr[idx];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  id: 'sunlit_sinkhole_meadow_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xf5e8c8,
  fogHex: 0x33443c,
  fogDensity: 0.005,
  particleHint: 'summer_sunlit_pollen',
  windStrength: 0.16,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'rest_sinkhole_meadow',
    kind: 'rest',
    portId: 'rest',
    label: 'Rest on the sunlit meadow mound',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 1.65 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0.35, z: 0.55 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 1.95 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'inspect_dwarven_arch',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect broken dwarven ashlar archway',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: -1.45, y: 0, z: 0.95 }),
      yaw: -Math.PI * 0.5,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: -1.05, y: 1.15, z: 0.15 }),
      yaw: -Math.PI * 0.5,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: -1.75, y: 0, z: 1.15 }),
      yaw: -Math.PI * 0.5,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'rest',
      kind: 'rest',
      socket: 'rest_sinkhole_meadow',
      at: Object.freeze([0.0, 0.35, 0.55]),
    }),
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_dwarven_arch',
      at: Object.freeze([-1.05, 1.15, 0.15]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // Palettes inspired by strataDefinitions.js Stratum 1
  const topTurfPalette = [0x5c8a28, 0x6a994e, 0x84a942];
  const subSoilPalette = [0x5c4636, 0x4b382a];
  const cliffStrataPalette = [0x7d776f, 0x68625b, 0x918a80];
  const ashlar = paint('ashlar', 0x8d867c);
  const ashlarLight = paint('ashlar', 0x9c958a);

  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Funnel-shaped stratified limestone sinkhole basin + sunlit meadow floor
  for (let z = 4; z < D - 4; z++) {
    for (let x = 4; x < W - 4; x++) {
      const dx = (x - cx) / (W * 0.45);
      const dz = (z - cz) / (D * 0.45);
      const r = Math.hypot(dx, dz);
      const warp = (fbm2(x * 0.045, z * 0.045, 113) - 0.5) * 0.22;
      const rw = r + warp;
      if (rw > 1.0) continue;

      // Keep the south approach gently lowered for easy player entry
      const southOpen = dz > 0.22 ? Math.max(0.18, 1 - (dz - 0.22) * 1.45) : 1.0;
      const nFloor = fbm2(x * 0.06, z * 0.06, 233);
      const rimRise = rw > 0.52 ? Math.pow((rw - 0.52) / 0.48, 1.45) * 44 * southOpen : 0;
      const topY = Math.max(3, Math.min(H - 12, Math.round(4 + nFloor * 5 + rimRise)));

      for (let y = 0; y <= topY; y++) {
        const n3 = hash3i(x, y, z, 347);
        const strata = fbm2(x * 0.04, y * 0.11, 431);
        if (y === topY) {
          g.set(x, y, z, pickPalette(fbm2(x * 0.09, z * 0.09, 523), topTurfPalette), 'leaf');
        } else if (y >= topY - 2) {
          g.set(x, y, z, pickPalette(n3, subSoilPalette), 'soil');
        } else {
          g.set(x, y, z, pickPalette(strata, cliffStrataPalette), 'stone');
        }
      }
    }
  }

  // 2. Broken dwarven ashlar archway framing the central sunlit meadow clearing
  // West pier (taller) + broken lintel arm
  g.box(46, 4, 62, 58, 56, 74, ashlar(52, 30, 68), 'stone');
  g.box(46, 57, 62, 68, 64, 74, ashlarLight(57, 60, 68), 'stone');
  // East pier (shorter broken stub) + jutting lintel arm
  g.box(90, 4, 62, 102, 42, 74, ashlar(96, 24, 68), 'stone');
  g.box(82, 43, 62, 102, 50, 74, ashlarLight(92, 46, 68), 'stone');

  // Moss caps and trailing ferns attached to broken arch piers
  for (let z = 62; z <= 74; z++) {
    for (let x = 46; x <= 68; x++) {
      if (fbm2(x * 0.14, z * 0.14, 631) > 0.35) {
        g.set(x, 65, z, pickPalette(hash2i(x, z, 641), topTurfPalette), 'leaf');
      }
    }
    for (let x = 82; x <= 102; x++) {
      if (fbm2(x * 0.14, z * 0.14, 653) > 0.35) {
        g.set(x, 51, z, pickPalette(hash2i(x, z, 661), topTurfPalette), 'leaf');
      }
    }
  }
  strand(g, [[67, 64, 68], [67, 50, 69], [66, 38, 70]], 0x3f6212, 1, 'moss');
  strand(g, [[83, 50, 67], [83, 39, 68], [84, 30, 69]], 0x3f6212, 1, 'moss');

  // 3. Sunlit meadow shrine milestone cairn (100% dry meadow center)
  g.box(70, 4, 86, 78, 22, 94, ashlarLight(74, 14, 90), 'stone');
  g.box(72, 23, 88, 76, 28, 92, 0xfef3c7, 'emissive_glass');
  g.box(71, 29, 87, 77, 31, 93, ashlar(74, 30, 90), 'stone');

  // 4. Scattered meadow boulders and sunlit golden wildflower tufts
  const tuftLocations = [
    [38, 52], [44, 88], [56, 98], [62, 54], [84, 92],
    [94, 52], [106, 86], [76, 48], [66, 78], [88, 76],
    [52, 42], [98, 44], [74, 62], [58, 80],
  ];
  for (let i = 0; i < tuftLocations.length; i++) {
    const [tx, tz] = tuftLocations[i];
    const h = 4 + Math.floor(hash2i(tx, tz, 743) * 4);
    const stemCol = pickPalette(hash2i(tx, tz, 751), topTurfPalette);
    strand(g, [[tx, 6, tz], [tx, 6 + h, tz]], stemCol, 0, 'moss');
    const blossom = hash2i(tx, tz, 761) > 0.5 ? 0xfacc15 : 0xfef08a;
    g.box(tx, 6 + h + 1, tz, tx, 6 + h + 1, tz, blossom, 'leaf');
  }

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
