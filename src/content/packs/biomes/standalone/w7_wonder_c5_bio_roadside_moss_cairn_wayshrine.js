/**
 * @file src/content/packs/biomes/standalone/w7_wonder_c5_bio_roadside_moss_cairn_wayshrine.js
 * Standalone Wave S2W7B-W01 rural transition wonder:
 * Stacked mossy slate cairn topped with a recessed stone wayshrine niche,
 * hipped cap, warm votive oil lantern, and draped prayer cord.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_bio_roadside_moss_cairn_wayshrine';

const VOXEL_SIZE = 0.05;
const W = 72;
const H = 88;
const D = 72;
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
    sum += valueNoise2D(x * freq, z * freq, seed + i * 29) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.04;
  }
  return sum / norm;
}

function fbm3D(x, y, z, seed = 0) {
  return valueNoise2D(x + z * 0.37, y + z * 0.61, seed) * 0.62 +
    valueNoise2D(x * 1.9 - y * 0.43, z * 1.9 + y * 0.27, seed + 23) * 0.38;
}

function pose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x, y, z }),
    yaw,
  });
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_wayshrine_offering',
    kind: 'clue',
    label: 'Inspect the roadside moss cairn and carved niche offerings',
    approachLocal: pose(lx(CX), ly(4), lz(CZ + 24), Math.PI),
    contactLocal: pose(lx(CX), ly(28), lz(CZ + 10), Math.PI),
    exitLocal: pose(lx(CX), ly(3), lz(CZ + 28), 0),
  }),
  Object.freeze({
    id: 'sock_wayshrine_lantern',
    kind: 'light',
    label: 'Tend the votive oil lantern inside the stone niche',
    approachLocal: pose(lx(CX), ly(4), lz(CZ + 21), Math.PI),
    contactLocal: pose(lx(CX), ly(34), lz(CZ + 6), Math.PI),
    exitLocal: pose(lx(CX), ly(3), lz(CZ + 25), 0),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'wayshrine_offering_inspect',
      kind: 'clue',
      socket: 'sock_wayshrine_offering',
      at: Object.freeze([lx(CX), ly(28), lz(CZ + 10)]),
    }),
    Object.freeze({
      id: 'wayshrine_votive_lantern',
      kind: 'light',
      socket: 'sock_wayshrine_lantern',
      at: Object.freeze([lx(CX), ly(34), lz(CZ + 6)]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.01,
  mistLayerHeightM: 1.0,
  sprayIntensity: 0.0,
  windDriftMps: 0.85,
  ambientWarmth: 0.68,
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Roadside Moss Cairn Wayshrine',
  category: 'biome_wonder',
  biome: 'rural_transition',
  tags: Object.freeze(['W-DRY', 'rural', 'cairn', 'wayshrine', 'lantern']),
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const loamFn = paint('plaster', 0x4e3c2c);
  const turfFn = paint('thatch', 0x4b7a2f);
  const mossFn = paint('thatch', 0x679d3c);
  const stoneDarkFn = paint('ashlar', 0x525652);
  const stoneMidFn = paint('ashlar', 0x73776f);
  const stoneLightFn = paint('ashlar', 0x95998f);
  const lichenFn = paint('plaster', 0xc99c38);
  const woodFn = paint('timber', 0x6a472b);
  const cordFn = paint('silk', 0x9b362b);
  const lanternGlow = 0xffcb6b;

  // 1. Organic mossy roadside verge mound grounded at y = 0
  for (let z = 2; z < D - 2; z += 1) {
    for (let x = 2; x < W - 2; x += 1) {
      const dx = (x - CX) / 29.0;
      const dz = (z - CZ) / 29.0;
      const dist = Math.hypot(dx, dz);
      const warp = (fbm2D(x * 0.09, z * 0.09, 6101) - 0.5) * 0.32;
      const edge = dist + warp;
      if (edge > 0.96) continue;
      const falloff = Math.max(0, 1 - Math.pow(edge / 0.96, 2.0));
      const micro = (fbm2D(x * 0.18, z * 0.18, 6131) - 0.5) * 1.4;
      const top = Math.max(0, Math.round(falloff * 6.5 + micro * falloff));
      for (let y = 0; y <= top; y += 1) {
        if (y === top) {
          const patch = fbm2D(x * 0.15, z * 0.15, 6151);
          g.set(x, y, z, patch > 0.55 ? mossFn(x, y, z) : turfFn(x, y, z), patch > 0.55 ? 'moss' : 'grass');
        } else {
          g.set(x, y, z, loamFn(x, y, z), 'earth');
        }
      }
    }
  }

  // 2. Stacked natural slate/granite cairn tiers tapering upward
  const tiers = [
    { y: 7, rx: 14.5, ry: 4.5, rz: 14.0, ox: 0, oz: 0 },
    { y: 12, rx: 12.2, ry: 4.2, rz: 11.8, ox: 0.6, oz: -0.4 },
    { y: 17, rx: 10.4, ry: 3.8, rz: 10.2, ox: -0.4, oz: 0.3 },
    { y: 22, rx: 9.2, ry: 3.6, rz: 9.0, ox: 0.2, oz: -0.2 },
  ];
  for (let i = 0; i < tiers.length; i += 1) {
    const t = tiers[i];
    const rMax = Math.ceil(Math.max(t.rx, t.rz) + 2);
    for (let y = Math.round(t.y - t.ry); y <= Math.round(t.y + t.ry); y += 1) {
      for (let z = CZ - rMax; z <= CZ + rMax; z += 1) {
        for (let x = CX - rMax; x <= CX + rMax; x += 1) {
          const nx = (x - (CX + t.ox)) / t.rx;
          const ny = (y - t.y) / t.ry;
          const nz = (z - (CZ + t.oz)) / t.rz;
          const warp = (fbm3D(x * 0.17, y * 0.19, z * 0.17, 6203 + i * 19) - 0.5) * 0.28;
          if (nx * nx + ny * ny + nz * nz + warp > 1.0) continue;

          const n = fbm3D(x * 0.22, y * 0.22, z * 0.22, 6247 + i * 7);
          let col;
          let mat = 'stone';
          if (ny > 0.35 && n > 0.58) {
            col = mossFn(x, y, z);
            mat = 'moss';
          } else if (n < 0.2 && ny > -0.1) {
            col = lichenFn(x, y, z);
          } else if (n > 0.62) {
            col = stoneLightFn(x, y, z);
          } else if (n > 0.32) {
            col = stoneMidFn(x, y, z);
          } else {
            col = stoneDarkFn(x, y, z);
          }
          g.set(x, y, z, col, mat);
        }
      }
    }
  }

  // 3. Recessed wayshrine plinth, pillar cheeks, hollow niche & hipped cap
  const plinthY = 26;
  g.box(CX - 9, plinthY, CZ - 8, CX + 9, plinthY + 2, CZ + 8, stoneLightFn, 'ashlar');
  // Hollow shrine chamber
  const nicheY0 = plinthY + 3;
  const nicheY1 = plinthY + 19;
  for (let y = nicheY0; y <= nicheY1; y += 1) {
    for (let z = CZ - 7; z <= CZ + 7; z += 1) {
      for (let x = CX - 7; x <= CX + 7; x += 1) {
        const insideHollow = x >= CX - 3 && x <= CX + 3 && z >= CZ - 2 && z <= CZ + 7 && y <= nicheY1 - 2;
        if (insideHollow) continue;
        // Arched crown cutout along front face
        const archX = x - CX;
        if (z >= CZ + 4 && y > nicheY1 - 4 && archX * archX + (y - (nicheY1 - 4)) * (y - (nicheY1 - 4)) < 12) {
          continue;
        }
        const n = fbm3D(x * 0.23, y * 0.23, z * 0.23, 6311);
        let col = n > 0.6 ? stoneLightFn(x, y, z) : n > 0.3 ? stoneMidFn(x, y, z) : stoneDarkFn(x, y, z);
        let mat = 'ashlar';
        if (n > 0.72 && Math.abs(x - CX) >= 5) {
          col = mossFn(x, y, z);
          mat = 'moss';
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Wooden offering shelf protruding slightly at front
  g.box(CX - 5, nicheY0, CZ + 5, CX + 5, nicheY0 + 1, CZ + 9, woodFn, 'timber');

  // Glowing votive oil lantern nestled inside the stone niche
  g.box(CX - 1, nicheY0 + 2, CZ + 1, CX + 1, nicheY0 + 2, CZ + 3, stoneDarkFn, 'stone');
  g.box(CX - 1, nicheY0 + 3, CZ + 1, CX + 1, nicheY0 + 7, CZ + 3, lanternGlow, 'emissive_glass');
  g.box(CX - 2, nicheY0 + 8, CZ, CX + 2, nicheY0 + 9, CZ + 4, stoneDarkFn, 'stone');

  // Hipped mossy cap roof with curved eaves overhang & finial orb
  const roofY0 = nicheY1 + 1;
  const roofH = 14;
  for (let y = roofY0; y <= roofY0 + roofH; y += 1) {
    const t = (y - roofY0) / roofH;
    const hw = Math.max(1.8, 12.2 * Math.pow(1 - t, 0.85) + 0.6);
    const hd = Math.max(1.8, 11.8 * Math.pow(1 - t, 0.85) + 0.6);
    for (let z = Math.round(CZ - hd); z <= Math.round(CZ + hd); z += 1) {
      for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x += 1) {
        const edge = Math.max(Math.abs(x - CX) / hw, Math.abs(z - CZ) / hd);
        if (edge > 1.0) continue;
        const n = fbm3D(x * 0.2, y * 0.24, z * 0.2, 6367);
        let col;
        let mat = 'ashlar';
        if (t > 0.15 && n > 0.56) {
          col = mossFn(x, y, z);
          mat = 'moss';
        } else if (n < 0.22) {
          col = lichenFn(x, y, z);
        } else {
          col = n > 0.55 ? stoneLightFn(x, y, z) : stoneDarkFn(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }
  g.ellipsoid(CX, roofY0 + roofH + 2, CZ, 2.2, 2.4, 2.2, stoneLightFn, 'ashlar');
  g.ellipsoid(CX, roofY0 + roofH + 5, CZ, 1.0, 1.8, 1.0, stoneMidFn, 'ashlar');

  // 4. Draped red hemp prayer cord wrapped beneath the eaves with hanging tassels
  strand(g, [
    [CX - 8, nicheY1 - 1, CZ + 8],
    [CX - 4, nicheY1 - 3, CZ + 8],
    [CX, nicheY1 - 2, CZ + 8],
    [CX + 4, nicheY1 - 3, CZ + 8],
    [CX + 8, nicheY1 - 1, CZ + 8],
  ], cordFn, 0.55, 'cloth');
  for (const sx of [-6, 6]) {
    strand(g, [
      [CX + sx, nicheY1 - 2, CZ + 8],
      [CX + sx, nicheY1 - 7, CZ + 9],
      [CX + sx + (sx > 0 ? 1 : -1), nicheY1 - 11, CZ + 9],
    ], cordFn, 0.45, 'cloth');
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
