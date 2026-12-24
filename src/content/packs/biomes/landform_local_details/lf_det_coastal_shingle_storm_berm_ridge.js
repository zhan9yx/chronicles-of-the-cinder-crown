import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'lf_det_coastal_shingle_storm_berm_ridge';
export const VOXEL_SIZE = 0.0625;
const DIM_X = 92;
const DIM_Y = 34;
const DIM_Z = 64;
const CANONICAL_MATS = Object.freeze(['stone', 'sand', 'timber', 'endgrain', 'foliage']);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(a, b, seed = 151) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function vnoise2(x, z, seed = 151) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz, seed);
  const b = hash2(ix + 1, iz, seed);
  const c = hash2(ix, iz + 1, seed);
  const d = hash2(ix + 1, iz + 1, seed);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm2(x, z, seed = 151) {
  return (
    vnoise2(x, z, seed) * 0.55 +
    vnoise2(x * 2.11 + 2.4, z * 2.05 - 1.3, seed + 23) * 0.30 +
    vnoise2(x * 4.07 - 1.7, z * 4.13 + 3.2, seed + 47) * 0.15
  );
}

function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  );
}

function buildGrid() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = [...CANONICAL_MATS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));

  const pSand = paint('plaster', 0xb3a181, { variance: 0.06 });
  const pDrift = paint('timber', 0xa9a295, { plankW: 3, plankLen: 14, mortar: false, variance: 0.07 });
  const pEnd = paint('endgrain', 0x8f8778, { variance: 0.07 });

  const cobblePalette = [
    0x586068, // blue-slate
    0x767977, // flint grey
    0x9b9282, // warm sea buff
    0x454b52, // dark basalt cobble
    0x8a705b, // ironstone brown
    0xb5afa0, // pale quartz shingle
    0x65675f, // weathered olive-grey
  ];

  const C = {
    sandDark: 0x8e7f63,
    sandLight: 0xc2b293,
    wrackDark: 0x454e28,
    wrackDry: 0x676b38,
  };

  const heightMap = new Int16Array(DIM_X * DIM_Z);
  const cx = DIM_X * 0.5;
  const cz = DIM_Z * 0.5;

  // Build asymmetric storm-heaped ridge profile with smooth seaward and leeward slopes
  for (let z = 0; z < DIM_Z; z++) {
    for (let x = 0; x < DIM_X; x++) {
      const idx = z * DIM_X + x;
      const nx = (x - cx) / (DIM_X * 0.47);
      const nz = (z - cz) / (DIM_Z * 0.46);
      const warp = (fbm2(x * 0.07, z * 0.07, 41) - 0.5) * 0.22;
      const foot = Math.hypot(nx * 0.94, nz * 1.02) + warp;
      if (foot > 1.0) {
        heightMap[idx] = 0;
        continue;
      }

      // Sinuous crest curve centered cleanly so both faces taper smoothly
      const crestZ = cz + Math.sin(x * 0.085) * 3.5 + (fbm2(x * 0.09, 1.3, 83) - 0.5) * 3.0;
      const distCrest = z - crestZ;

      // Steeper seaward face (+z), gentler backslope (-z)
      let ridgeShape;
      if (distCrest >= 0) {
        ridgeShape = Math.exp(-Math.pow(distCrest / 14.0, 1.6));
      } else {
        ridgeShape = Math.exp(-Math.pow(Math.abs(distCrest) / 15.5, 1.7));
      }

      const endTaper = clamp(1 - Math.pow(Math.abs(nx), 2.1), 0, 1);
      const edgeFeather = foot > 0.68 ? clamp((1.0 - foot) / 0.32, 0, 1) : 1.0;
      const micro = fbm2(x * 0.16, z * 0.16, 127);

      const h = Math.max(
        1,
        Math.round((1.5 + 20 * ridgeShape * endTaper + (micro - 0.5) * 2.8) * edgeFeather)
      );
      heightMap[idx] = clamp(h, 1, DIM_Y - 8);
    }
  }

  // Fill coarse sandy core and shingle layer
  for (let z = 0; z < DIM_Z; z++) {
    for (let x = 0; x < DIM_X; x++) {
      const idx = z * DIM_X + x;
      const top = heightMap[idx];
      if (top <= 0) continue;

      const isForeBeach = z > cz + 11;
      for (let y = 0; y < top; y++) {
        const isSurface = y >= top - 2;
        if (!isSurface) {
          g.set(x, y, z, mixHex(C.sandDark, pSand(x, y, z), 0.55), 'sand');
          continue;
        }
        const nMix = hash2(x, z, 223);
        if (isForeBeach && nMix > 0.35) {
          g.set(x, y, z, mixHex(pSand(x, y, z), C.sandLight, 0.35), 'sand');
        } else if (nMix < 0.28) {
          g.set(x, y, z, pSand(x, y, z), 'sand');
        } else {
          const ci = Math.floor(hash2(x >> 1, z >> 1, 317) * cobblePalette.length) % cobblePalette.length;
          g.set(x, y, z, cobblePalette[ci], 'stone');
        }
      }
    }
  }

  // Pack rounded overlapping shingle cobbles solidly into the ridge slopes
  for (let z = 6; z < DIM_Z - 6; z += 3) {
    for (let x = 6; x < DIM_X - 6; x += 3) {
      const jx = x + Math.floor((hash2(x, z, 401) - 0.5) * 3);
      const jz = z + Math.floor((hash2(x, z, 409) - 0.5) * 3);
      if (jx < 3 || jx >= DIM_X - 3 || jz < 3 || jz >= DIM_Z - 3) continue;
      const top = heightMap[jz * DIM_X + jx];
      if (top < 3) continue;

      // Fewer big cobbles on the sandy front apron, dense across berm crest and slope
      const density = top >= 7 ? 0.85 : 0.42;
      if (hash2(jx, jz, 433) > density) continue;

      const rx = 1.6 + hash2(jx, jz, 449) * 1.3;
      const ry = 0.85 + hash2(jx, jz, 457) * 0.65;
      const rz = 1.4 + hash2(jx, jz, 463) * 1.1;
      const ci = Math.floor(hash2(jx, jz, 479) * cobblePalette.length) % cobblePalette.length;
      g.ellipsoid(jx, top - 0.3, jz, rx, ry, rz, cobblePalette[ci], 'stone');
    }
  }

  // Three stranded bleached driftwood ribs wedged solidly along the berm ridge
  const ribs = [
    [[23, 0, 22], [26, 0, 27], [30, 0, 33], [34, 0, 41]],
    [[46, 0, 21], [49, 0, 27], [52, 0, 33], [55, 0, 41]],
    [[64, 0, 24], [67, 0, 29], [70, 0, 36]],
  ];
  for (const rib of ribs) {
    for (const pt of rib) {
      pt[1] = Math.max(2, heightMap[pt[2] * DIM_X + pt[0]] - 1);
    }
    const ptStart = rib[0];
    const ptEnd = rib[rib.length - 1];
    strand(g, rib, pDrift, 1, 'timber');
    g.ellipsoid(ptStart[0], ptStart[1], ptStart[2], 1.1, 1.0, 1.1, pEnd, 'endgrain');
    g.ellipsoid(ptEnd[0], ptEnd[1], ptEnd[2], 1.1, 1.0, 1.1, pEnd, 'endgrain');
  }

  // Dried olive wrack ribbons tucked along the mid-berm swash line
  const wracks = [
    [[14, 39], [22, 41], [30, 40], [37, 42]],
    [[44, 41], [52, 40], [60, 42], [69, 39]],
    [[31, 31], [38, 33], [45, 31]],
  ];
  for (const w of wracks) {
    const pts = [];
    for (const [wx, wz] of w) {
      const h = heightMap[wz * DIM_X + wx];
      if (h > 0) pts.push([wx, h, wz]);
    }
    if (pts.length >= 2) {
      strand(
        g,
        pts,
        (x, y, z) => (hash2(x, z, 733) > 0.45 ? C.wrackDry : C.wrackDark),
        0,
        'foliage'
      );
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(opts = {}) {
  return finish(ITEM_ID, buildGrid(), opts, {
    subGroup: 'coastal',
    landformFamily: 'coastal',
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: 'Shingle Storm Berm Ridge',
  nameZh: '风暴砾石海滩高脊',
  category: 'biome_wonder',
  subGroup: 'coastal',
  landformFamily: 'coastal',
  voxelSizeMeters: VOXEL_SIZE,
  craftTier: MASTER,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
});

export default entry;
