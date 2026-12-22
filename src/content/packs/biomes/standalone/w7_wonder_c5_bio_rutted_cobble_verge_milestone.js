/**
 * @file src/content/packs/biomes/standalone/w7_wonder_c5_bio_rutted_cobble_verge_milestone.js
 * Standalone Wave S2W7B-W01 rural transition wonder:
 * Gently curved wagon-rutted cobblestone road verge meeting a mossy grassy
 * bank with a slightly leaning dressed-stone roadside milestone pillar.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_bio_rutted_cobble_verge_milestone';

const VOXEL_SIZE = 0.05;
const W = 80;
const H = 72;
const D = 76;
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
    sum += valueNoise2D(x * freq, z * freq, seed + i * 41) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return sum / norm;
}

function fbm3D(x, y, z, seed = 0) {
  return valueNoise2D(x + z * 0.33, y + z * 0.69, seed) * 0.64 +
    valueNoise2D(x * 1.88 - y * 0.41, z * 1.88 + y * 0.37, seed + 13) * 0.36;
}

function pose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x, y, z }),
    yaw,
  });
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_milestone_tablet',
    kind: 'text',
    label: 'Read the weathered carved distance inscription on the milestone',
    approachLocal: pose(lx(CX - 4), ly(4), lz(CZ + 12), -Math.PI * 0.5),
    contactLocal: pose(lx(CX + 12), ly(24), lz(CZ), -Math.PI * 0.5),
    exitLocal: pose(lx(CX - 6), ly(3), lz(CZ + 15), Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'sock_milestone_verge',
    kind: 'clue',
    label: 'Inspect the wagon-rutted cobblestone road verge',
    approachLocal: pose(lx(CX - 14), ly(3), lz(CZ + 20), Math.PI),
    contactLocal: pose(lx(CX - 10), ly(3), lz(CZ + 4), Math.PI),
    exitLocal: pose(lx(CX - 16), ly(2), lz(CZ + 24), 0),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'milestone_inscription_read',
      kind: 'text',
      socket: 'sock_milestone_tablet',
      at: Object.freeze([lx(CX + 12), ly(24), lz(CZ)]),
    }),
    Object.freeze({
      id: 'cobble_verge_ruts_clue',
      kind: 'clue',
      socket: 'sock_milestone_verge',
      at: Object.freeze([lx(CX - 10), ly(3), lz(CZ + 4)]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.009,
  mistLayerHeightM: 0.9,
  sprayIntensity: 0.0,
  windDriftMps: 1.3,
  ambientWarmth: 0.62,
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Rutted Cobble Verge Milestone',
  category: 'biome_wonder',
  biome: 'rural_transition',
  tags: Object.freeze(['W-DRY', 'rural', 'milestone', 'cobblestone', 'road_verge']),
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const loamFn = paint('plaster', 0x4b3b2d);
  const turfFn = paint('thatch', 0x4c7a30);
  const mossFn = paint('thatch', 0x679d3c);
  const grassBladeFn = paint('thatch', 0x5c8f35);
  const cobbleDarkFn = paint('ashlar', 0x545450);
  const cobbleMidFn = paint('ashlar', 0x74736c);
  const cobbleLightFn = paint('ashlar', 0x94928a);
  const stoneFaceFn = paint('ashlar', 0xa6a39a);
  const lichenFn = paint('plaster', 0xc99c38);
  const ironFn = paint('metal', 0x3b424c);

  // 1. Organic ground slab with curved wagon-rutted road on -X and mossy verge bank on +X
  const heightMap = new Int16Array(W * D);
  for (let z = 2; z < D - 2; z += 1) {
    const roadCenter = CX - 10 + Math.sin(z * 0.09) * 3.5;
    for (let x = 2; x < W - 2; x += 1) {
      const dx = (x - CX) / 34.0;
      const dz = (z - CZ) / 33.0;
      const dist = Math.hypot(dx, dz);
      const warp = (fbm2D(x * 0.08, z * 0.08, 7101) - 0.5) * 0.34;
      const edge = dist + warp;
      if (edge > 0.96) continue;

      const falloff = Math.max(0, Math.min(1, (0.96 - edge) / 0.34));
      const roadDist = x - roadCenter;
      const onRoad = roadDist > -16 && roadDist < 12;

      // Twin shallow wagon wheel ruts inside road corridor
      const rutL = Math.exp(-Math.pow(roadDist + 6.5, 2) * 0.18) * 1.9;
      const rutR = Math.exp(-Math.pow(roadDist - 4.5, 2) * 0.18) * 1.9;
      const bankRise = Math.max(0, Math.min(1, (x - (roadCenter + 9)) / 14.0)) * 5.2;
      const micro = (fbm2D(x * 0.17, z * 0.17, 7127) - 0.5) * 1.3;
      const top = Math.max(0, Math.round((3.4 + bankRise - rutL - rutR + micro) * Math.pow(falloff, 0.72)));
      heightMap[z * W + x] = top;

      for (let y = 0; y <= top; y += 1) {
        if (y === top && onRoad) {
          // Organic cobble stones via multi-octave hash value noise (zero modulo checkerboard)
          const cobN = fbm2D(x * 0.42, z * 0.42, 7159, 2);
          const seam = fbm2D(x * 0.28 + 3.1, z * 0.28 - 2.4, 7187, 2);
          if (seam < 0.26) {
            g.set(x, y, z, loamFn(x, y, z), 'earth');
          } else if (cobN > 0.66) {
            g.set(x, y, z, cobbleLightFn(x, y, z), 'stone');
          } else if (cobN > 0.34) {
            g.set(x, y, z, cobbleMidFn(x, y, z), 'stone');
          } else {
            g.set(x, y, z, cobbleDarkFn(x, y, z), 'stone');
          }
        } else if (y === top) {
          const mossP = fbm2D(x * 0.15, z * 0.15, 7213);
          g.set(x, y, z, mossP > 0.57 ? mossFn(x, y, z) : turfFn(x, y, z), mossP > 0.57 ? 'moss' : 'grass');
        } else {
          g.set(x, y, z, loamFn(x, y, z), 'earth');
        }
      }
    }
  }

  // 2. Tall chamfered roadside milestone pillar seated in a mossy cobble collar
  const mx = CX + 13;
  const mz = CZ;
  const baseY = Math.max(4, heightMap[mz * W + mx] || 6);

  // Mossy cobble base collar
  g.ellipsoid(mx, baseY + 1, mz, 9.2, 2.8, 8.8, cobbleMidFn, 'stone');
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + hash2i(i, 7, 7243) * 0.4;
    g.ellipsoid(
      mx + Math.cos(a) * 8.2,
      baseY + 2,
      mz + Math.sin(a) * 7.8,
      2.6,
      1.8,
      2.4,
      mossFn,
      'moss',
    );
  }

  // Slight organic tilt toward the verge (-X lean)
  const pillarH = 38;
  for (let y = baseY + 2; y <= baseY + 2 + pillarH; y += 1) {
    const t = (y - (baseY + 2)) / pillarH;
    const tiltX = t * 1.4;
    const hw = t < 0.78 ? 5.6 - t * 0.7 : Math.max(1.2, 5.05 * Math.cos(((t - 0.78) / 0.22) * Math.PI * 0.5));
    const hd = t < 0.78 ? 6.4 - t * 0.6 : Math.max(1.4, 5.9 * Math.cos(((t - 0.78) / 0.22) * Math.PI * 0.5));

    for (let z = Math.round(mz - hd - 1); z <= Math.round(mz + hd + 1); z += 1) {
      for (let x = Math.round(mx + tiltX - hw - 1); x <= Math.round(mx + tiltX + hw + 1); x += 1) {
        const dx = Math.abs(x - (mx + tiltX));
        const dz = Math.abs(z - mz);
        // Chamfered rectangular cross-section
        if (dx > hw || dz > hd) continue;
        if (dx > hw - 1.4 && dz > hd - 1.4 && t < 0.78) continue;

        // Recessed inscription tablet panel on the road-facing (-X) side
        const inTablet = x <= Math.round(mx + tiltX - hw) + 1 && dz <= 3.6 && t > 0.34 && t < 0.70;
        const n = fbm3D(x * 0.22, y * 0.24, z * 0.22, 7307);
        let col;
        let mat = 'ashlar';
        if (inTablet) {
          col = n > 0.48 ? stoneFaceFn(x, y, z) : cobbleDarkFn(x, y, z);
        } else if (t > 0.74 && n > 0.58) {
          col = mossFn(x, y, z);
          mat = 'moss';
        } else if (n < 0.19 && t > 0.28) {
          col = lichenFn(x, y, z);
        } else if (n > 0.62) {
          col = cobbleLightFn(x, y, z);
        } else {
          col = cobbleMidFn(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Small weathered iron pointer bracket / mileage ring bolted on side face
  const ringY = baseY + 26;
  strand(g, [
    [mx + 1, ringY, mz + 6],
    [mx + 1, ringY, mz + 9],
    [mx + 1, ringY - 3, mz + 10],
    [mx + 1, ringY - 3, mz + 7],
    [mx + 1, ringY, mz + 6],
  ], ironFn, 0.48, 'iron');

  // 3. Roadside grass blades & bramble stems flanking the milestone bank
  const tufts = [
    [mx + 10, mz + 8],
    [mx + 12, mz - 7],
    [mx - 10, mz - 12],
    [mx + 4, mz + 14],
    [mx - 2, mz - 14],
  ];
  for (let i = 0; i < tufts.length; i += 1) {
    const [tx, tz] = tufts[i];
    const ty = Math.max(2, heightMap[tz * W + tx] || 5);
    for (let k = 0; k < 3; k += 1) {
      const a = hash2i(i, k, 7411) * Math.PI * 2;
      strand(g, [
        [tx, ty, tz],
        [tx + Math.cos(a) * 2.2, ty + 4, tz + Math.sin(a) * 2.2],
        [tx + Math.cos(a) * 3.8, ty + 6, tz + Math.sin(a) * 3.8],
      ], grassBladeFn, 0.4, 'moss');
    }
  }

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
