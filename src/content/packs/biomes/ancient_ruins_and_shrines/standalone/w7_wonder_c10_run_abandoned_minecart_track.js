/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/standalone/w7_wonder_c10_run_abandoned_minecart_track.js
 * Standalone Wave S2W7B-W03 ancient ruins wonder (W-DRY):
 * Curved crushed-ballast minecart rail bed with spaced weathered oak ties,
 * rusted iron rails, a tilted ore cart, and tumbled iron-ore cobbles.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_run_abandoned_minecart_track';

const VOXEL_SIZE = 0.05;
const W = 88;
const H = 68;
const D = 88;
const CX = Math.floor(W / 2);
const CZ = Math.floor(D / 2);

const lx = (vx) => +((vx - CX) * VOXEL_SIZE).toFixed(4);
const ly = (vy) => +(vy * VOXEL_SIZE).toFixed(4);
const lz = (vz) => +((vz - CZ) * VOXEL_SIZE).toFixed(4);

function hash2i(ix, iz, seed = 0) {
  let h = (ix * 374761393 + iz * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function valueNoise2D(x, z, seed = 0) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fz = smooth(z - iz);
  const a = hash2i(ix, iz, seed);
  const b = hash2i(ix + 1, iz, seed);
  const c = hash2i(ix, iz + 1, seed);
  const d = hash2i(ix + 1, iz + 1, seed);
  return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
}

function fbm2D(x, z, seed = 0, octaves = 3) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i += 1) {
    sum += valueNoise2D(x * freq, z * freq, seed + i * 31) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return sum / norm;
}

function fbm3D(x, y, z, seed = 0) {
  return valueNoise2D(x + z * 0.37, y + z * 0.67, seed) * 0.62 +
    valueNoise2D(x * 1.9 - y * 0.43, z * 1.9 + y * 0.31, seed + 17) * 0.38;
}

function pose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x, y, z }),
    yaw,
  });
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_minecart_inspect',
    kind: 'clue',
    label: 'Inspect the abandoned riveted ore minecart and bent rails',
    approachLocal: pose(lx(CX + 18), ly(4), lz(CZ + 14), -Math.PI * 0.5),
    contactLocal: pose(lx(CX + 4), ly(16), lz(CZ), -Math.PI * 0.5),
    exitLocal: pose(lx(CX + 22), ly(3), lz(CZ + 18), Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'sock_minecart_ore_gather',
    kind: 'resource',
    label: 'Gather dark iron-ore cobbles spilled beside the rail bed',
    approachLocal: pose(lx(CX - 16), ly(4), lz(CZ + 18), Math.PI * 0.6),
    contactLocal: pose(lx(CX - 10), ly(8), lz(CZ + 10), Math.PI * 0.6),
    exitLocal: pose(lx(CX - 20), ly(3), lz(CZ + 22), -Math.PI * 0.4),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'minecart_wreck_clue',
      kind: 'clue',
      socket: 'sock_minecart_inspect',
      at: Object.freeze([lx(CX + 4), ly(16), lz(CZ)]),
    }),
    Object.freeze({
      id: 'spilled_ore_resource',
      kind: 'resource',
      socket: 'sock_minecart_ore_gather',
      at: Object.freeze([lx(CX - 10), ly(8), lz(CZ + 10)]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.011,
  mistLayerHeightM: 1.0,
  sprayIntensity: 0.0,
  windDriftMps: 1.1,
  ambientWarmth: 0.52,
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Abandoned Minecart Track',
  category: 'biome_wonder',
  biome: 'ancient_ruins',
  tags: Object.freeze(['W-DRY', 'ruins', 'minecart', 'rail', 'iron']),
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // Lightened, readable palettes with strong contrast
  const ballastDarkFn = paint('ashlar', 0x5c5851);
  const ballastMidFn = paint('ashlar', 0x7b756c);
  const ballastLightFn = paint('ashlar', 0x948d82);
  const dirtFn = paint('ashlar', 0x6f5b46);
  const turfFn = paint('thatch', 0x587a3b);
  const mossFn = paint('thatch', 0x6f944a);
  const oakFn = paint('timber', 0x86613e);
  const oakLightFn = paint('timber', 0xa67c52);
  const rustIronFn = paint('metal', 0x8f5b3f);
  const midIronFn = paint('metal', 0x636b76);
  const darkIronFn = paint('metal', 0x4c535d);
  const oreDarkFn = paint('ashlar', 0x4f5560);
  const oreGlintFn = paint('metal', 0x76808f);
  const railCenter = (z) => CX + Math.sin((z - CZ) * 0.055) * 4.5;

  // 1. Sloped crushed-gravel ballast embankment with rocky shoulders grounded at y = 0
  const heightMap = new Int16Array(W * D);
  for (let z = 2; z < D - 2; z += 1) {
    const rc = railCenter(z);
    for (let x = 2; x < W - 2; x += 1) {
      const dx = (x - CX) / 38.0;
      const dz = (z - CZ) / 39.0;
      const dist = Math.hypot(dx, dz);
      const warp = (fbm2D(x * 0.085, z * 0.085, 12101) - 0.5) * 0.36;
      const edge = dist + warp;
      if (edge > 0.96) continue;

      const falloff = Math.max(0, Math.min(1, (0.96 - edge) / 0.36));
      const rDist = Math.abs(x - rc);
      const bed = Math.exp(-Math.pow(rDist / 13.5, 2.0)) * 5.2;
      const ridgeNoise = (fbm2D(x * 0.14, z * 0.14, 12119) - 0.45) * 2.2;
      const micro = (fbm2D(x * 0.22, z * 0.22, 12131) - 0.5) * 1.4;
      // Add subtle raised gravel bank along the left/rear side to break up mound symmetry
      const shoulder = rDist > 16 && rDist < 28 && z < CZ + 10 ? 2.1 * fbm2D(x * 0.15, z * 0.15, 12149) : 0;
      const top = Math.max(0, Math.round((2.0 + bed + ridgeNoise + micro + shoulder) * Math.pow(falloff, 0.78)));
      heightMap[z * W + x] = top;

      for (let y = 0; y <= top; y += 1) {
        const n = fbm3D(x * 0.2, y * 0.22, z * 0.2, 12173);
        if (y === top && rDist > 13.0) {
          const patch = fbm2D(x * 0.19, z * 0.19, 12197);
          if (patch > 0.62) {
            g.set(x, y, z, ballastLightFn(x, y, z), 'stone');
          } else if (patch < 0.36) {
            g.set(x, y, z, dirtFn(x, y, z), 'stone');
          } else {
            g.set(x, y, z, n > 0.54 ? mossFn(x, y, z) : turfFn(x, y, z), n > 0.54 ? 'moss' : 'grass');
          }
        } else {
          const col = n > 0.62 ? ballastLightFn(x, y, z) : (n > 0.38 ? ballastMidFn(x, y, z) : ballastDarkFn(x, y, z));
          g.set(x, y, z, col, 'stone');
        }
      }
    }
  }

  // Scattered slope boulders & rubble clusters along embankment margins
  const rubbleSpots = [
    [CX - 22, CZ - 10, 4.2, 3.0, 3.6],
    [CX - 18, CZ - 16, 3.0, 2.2, 2.8],
    [CX + 21, CZ + 8, 3.8, 2.6, 3.2],
    [CX + 24, CZ + 2, 2.4, 1.8, 2.6],
    [CX + 18, CZ - 12, 3.2, 2.4, 3.0],
    [CX - 19, CZ + 18, 2.8, 2.0, 2.6],
  ];
  for (const [rx, rz, wx, wy, wz] of rubbleSpots) {
    const ry = Math.max(2, (heightMap[Math.round(rz) * W + Math.round(rx)] || 2));
    g.ellipsoid(rx, ry, rz, wx, wy, wz, (x, y, z) => (fbm3D(x * 0.3, y * 0.3, z * 0.3, 12203) > 0.5 ? ballastLightFn(x, y, z) : ballastMidFn(x, y, z)), 'stone');
  }

  // 2. Explicit articulated spaced oak railway ties + iron tie plates & twin rusted iron rails
  for (let tieIdx = 0; tieIdx < 11; tieIdx += 1) {
    const tz = CZ - 30 + tieIdx * 6;
    const rc = Math.round(railCenter(tz));
    const ty = Math.max(5, heightMap[tz * W + rc] || 5);
    const skipBroken = tieIdx === 8;
    const halfSpan = skipBroken ? 6 : 12;
    for (let x = rc - halfSpan; x <= rc + 12; x += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (hash2i(x, tz + dz, 12211) < 0.08 && Math.abs(dz) === 1) continue;
        const woodCol = (x === rc - halfSpan || x === rc + 12) ? oakLightFn(x, ty + 1, tz + dz) : oakFn(x, ty + 1, tz + dz);
        g.set(x, ty + 1, tz + dz, woodCol, 'timber');
        // Fill directly beneath tie so it never hovers on sloped ballast
        g.set(x, ty, tz + dz, ballastDarkFn(x, ty, tz + dz), 'stone');
      }
    }
    // Iron tie plates / spike blocks under each rail line
    for (const side of [-1, 1]) {
      const px = Math.round(rc + side * 7.2);
      if (px >= rc - halfSpan && px <= rc + 12) {
        g.set(px - 1, ty + 2, tz, rustIronFn(px - 1, ty + 2, tz), 'metal');
        g.set(px + 1, ty + 2, tz, rustIronFn(px + 1, ty + 2, tz), 'metal');
      }
    }
  }

  for (const side of [-1, 1]) {
    const pts = [];
    for (let i = 0; i <= 10; i += 1) {
      const rz = CZ - 32 + i * 6.4;
      const rc = railCenter(rz);
      const bend = i >= 8 && side > 0 ? (i - 7) * 2.1 : 0;
      const ry = Math.max(7, (heightMap[Math.round(rz) * W + Math.round(rc)] || 5) + 2);
      pts.push([rc + side * 7.2 + bend, ry, rz]);
    }
    strand(g, pts, (x, y, z) => (fbm3D(x * 0.25, y * 0.25, z * 0.25, 12239) > 0.45 ? rustIronFn(x, y, z) : midIronFn(x, y, z)), 0.78, 'metal');
  }

  // 3. Articulated riveted iron & oak ore minecart seated on the rails
  const cartX = Math.round(railCenter(CZ)) + 1;
  const cartZ = CZ - 2;
  const cartY = Math.max(8, (heightMap[cartZ * W + cartX] || 6) + 2);

  // Four flanged iron wheels + twin axles + axle brackets
  for (const wz of [cartZ - 7, cartZ + 7]) {
    strand(g, [[cartX - 8, cartY + 2, wz], [cartX + 8, cartY + 2, wz]], midIronFn, 0.8, 'metal');
    for (const wx of [cartX - 7, cartX + 7]) {
      g.ellipsoid(wx, cartY + 2, wz, 1.4, 2.8, 2.8, darkIronFn, 'metal');
      g.set(wx + (wx < cartX ? -1 : 1), cartY + 2, wz, rustIronFn(wx, cartY + 2, wz), 'metal');
    }
  }

  // Oak chassis frame with front/rear iron coupler brackets
  g.box(cartX - 9, cartY + 4, cartZ - 12, cartX + 9, cartY + 5, cartZ + 12, oakLightFn, 'timber');
  // Front & rear tow couplers
  g.box(cartX - 2, cartY + 4, cartZ + 13, cartX + 2, cartY + 5, cartZ + 14, rustIronFn, 'metal');
  g.box(cartX - 2, cartY + 4, cartZ - 14, cartX + 2, cartY + 5, cartZ - 13, rustIronFn, 'metal');

  // Flared iron hopper box with exterior vertical angle-iron ribs & rolled upper rim
  const topHopperY = cartY + 19;
  for (let y = cartY + 6; y <= topHopperY; y += 1) {
    const flare = (y - (cartY + 6)) * 0.18;
    const hw = Math.round(8.2 + flare);
    const hd = Math.round(10.2 + flare);
    for (let z = cartZ - hd; z <= cartZ + hd; z += 1) {
      for (let x = cartX - hw; x <= cartX + hw; x += 1) {
        const onXEdge = Math.abs(x - cartX) >= hw - 1;
        const onZEdge = Math.abs(z - cartZ) >= hd - 1;
        const wall = onXEdge || onZEdge || y === cartY + 6;
        if (!wall) continue;
        const n = fbm3D(x * 0.24, y * 0.24, z * 0.24, 12301);
        const col = n > 0.56 ? rustIronFn(x, y, z) : (n > 0.34 ? midIronFn(x, y, z) : darkIronFn(x, y, z));
        g.set(x, y, z, col, 'metal');
      }
    }
    // Exterior vertical reinforcement ribs on sides and ends
    if (y >= cartY + 7 && y <= topHopperY - 1) {
      for (const rz of [cartZ - 6, cartZ, cartZ + 6]) {
        g.set(cartX - hw - 1, y, rz, rustIronFn(cartX - hw - 1, y, rz), 'metal');
        g.set(cartX + hw + 1, y, rz, rustIronFn(cartX + hw + 1, y, rz), 'metal');
      }
      for (const rx of [cartX - 5, cartX + 5]) {
        g.set(rx, y, cartZ - hd - 1, rustIronFn(rx, y, cartZ - hd - 1), 'metal');
        g.set(rx, y, cartZ + hd + 1, rustIronFn(rx, y, cartZ + hd + 1), 'metal');
      }
    }
  }
  // Rolled rim collar around top edge of hopper
  {
    const flare = (topHopperY - (cartY + 6)) * 0.18;
    const hw = Math.round(8.2 + flare) + 1;
    const hd = Math.round(10.2 + flare) + 1;
    for (let z = cartZ - hd; z <= cartZ + hd; z += 1) {
      for (let x = cartX - hw; x <= cartX + hw; x += 1) {
        if (Math.abs(x - cartX) === hw || Math.abs(z - cartZ) === hd) {
          g.set(x, topHopperY, z, midIronFn(x, topHopperY, z), 'metal');
        }
      }
    }
  }

  // Asymmetric faceted iron-ore chunks solidly filling from hopper floor past rim
  const oreCol = (x, y, z) => (fbm3D(x * 0.35, y * 0.35, z * 0.35, 12343) > 0.56 ? oreGlintFn(x, y, z) : oreDarkFn(x, y, z));
  g.ellipsoid(cartX, cartY + 13, cartZ, 7.6, 6.8, 9.6, oreCol, 'stone');
  g.ellipsoid(cartX - 2, cartY + 19, cartZ - 2, 6.0, 4.2, 6.8, oreCol, 'stone');
  g.ellipsoid(cartX + 3, cartY + 20, cartZ + 4, 4.5, 3.8, 5.0, oreCol, 'stone');
  g.ellipsoid(cartX - 2, cartY + 21, cartZ + 1, 3.4, 3.2, 3.6, oreGlintFn, 'stone');

  // Spilled ore pile & ballast cobbles beside the track
  g.ellipsoid(CX - 12, 6, CZ + 10, 5.2, 3.2, 4.8, oreCol, 'stone');
  g.ellipsoid(CX - 15, 5, CZ + 6, 3.0, 2.2, 2.8, oreGlintFn, 'stone');
  g.ellipsoid(CX - 8, 5, CZ + 14, 3.2, 1.8, 3.0, ballastLightFn, 'stone');

  // Leaning mine-portal timber post + short broken cross-brace
  strand(g, [
    [CX + 18, 4, CZ - 18],
    [CX + 16, 16, CZ - 19],
    [CX + 14, 28, CZ - 20],
  ], oakLightFn, 1.5, 'timber');
  strand(g, [
    [CX + 16, 12, CZ - 19],
    [CX + 21, 18, CZ - 16],
  ], oakFn, 0.9, 'timber');

  g.pruneFloatingVoxels?.({ policy: 'ground' });
  return finish(id, g, ctx, {
    entryId,
    spec,
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
