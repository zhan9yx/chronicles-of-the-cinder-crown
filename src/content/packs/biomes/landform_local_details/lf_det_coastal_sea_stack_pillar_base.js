import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'lf_det_coastal_sea_stack_pillar_base';
export const VOXEL_SIZE = 0.0625;
const DIM_X = 72;
const DIM_Y = 74;
const DIM_Z = 68;
const CANONICAL_MATS = Object.freeze(['stone', 'foliage']);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(a, b, seed = 131) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(a, b, c, seed = 263) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function vnoise2(x, z, seed = 131) {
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

function fbm2(x, z, seed = 131) {
  return (
    vnoise2(x, z, seed) * 0.56 +
    vnoise2(x * 2.09 + 1.9, z * 2.04 - 2.6, seed + 19) * 0.28 +
    vnoise2(x * 4.11 - 3.2, z * 4.17 + 1.5, seed + 41) * 0.16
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

  const pIntertidal = paint('ashlar', 0x2f363b, { courseH: 5, blockW: 12, blockD: 12, mortar: false, variance: 0.08 });
  const pSaltZone = paint('ashlar', 0x8e918a, { courseH: 4, blockW: 11, blockD: 11, mortar: false, variance: 0.09 });
  const pUpper = paint('ashlar', 0x6f685a, { courseH: 5, blockW: 12, blockD: 12, mortar: false, variance: 0.08 });

  const C = {
    wetDark: 0x22282d,
    bandDark: 0x394147,
    saltBright: 0xd0cec2,
    saltMid: 0xaeb0a6,
    upperOchre: 0x8a7e67,
    upperSlate: 0x5c5b55,
    fracture: 0x272a2c,
    barnacle: 0xd7d3c4,
    seaweedDark: 0x3c4c23,
    seaweedOlive: 0x536530,
  };

  const cx = DIM_X * 0.5;
  const cz = DIM_Z * 0.5;

  // Flanking fused buttress lobes to give an asymmetric rugged coastal pedestal
  const lobes = [
    { x: cx - 12, z: cz + 8, rx: 14, rz: 12, maxY: 22 },
    { x: cx + 13, z: cz - 6, rx: 13, rz: 13, maxY: 28 },
    { x: cx + 4, z: cz + 14, rx: 12, rz: 10, maxY: 16 },
    { x: cx - 9, z: cz - 12, rx: 11, rz: 11, maxY: 24 },
  ];

  for (let y = 0; y < DIM_Y - 3; y++) {
    const t = y / (DIM_Y - 6);
    // Flared broad pedestal base tapering into a rugged pillar waist and slightly stepped broken crown
    const flare = Math.pow(Math.max(0, 1 - t * 2.1), 1.8) * 14.5;
    const baseRx = 14.5 + flare - t * 3.8;
    const baseRz = 13.0 + flare * 0.92 - t * 3.2;

    // Horizontal bedding fractures create recessed strata notches every ~9 voxels
    const waveY = Math.sin(y * 0.68) * 0.95 + Math.cos(y * 1.18) * 0.55;
    const isFracture = (y % 9 === 0 || y % 9 === 1) && y >= 6 && y <= DIM_Y - 12;
    const notch = isFracture ? -2.2 : 0;

    // Subtle vertical drift as the stack tilts slightly seaward
    const leanX = Math.sin(t * 2.1) * 1.6;
    const leanZ = Math.cos(t * 1.7) * 1.1;

    for (let z = 0; z < DIM_Z; z++) {
      for (let x = 0; x < DIM_X; x++) {
        const ang = Math.atan2(z - cz, x - cx);
        const facetNoise = fbm2(Math.cos(ang) * 1.9 + 5.2, Math.sin(ang) * 1.9 + y * 0.08, 173);
        const ridgeNoise = Math.sin(ang * 5 + y * 0.04) * 1.1 + Math.cos(ang * 3 - y * 0.03) * 1.0;

        // Angled broken top crown
        const crownLimit = DIM_Y - 12 + (x - cx) * 0.24 - (z - cz) * 0.16 + (facetNoise - 0.5) * 12;
        if (y > crownLimit) continue;

        const rx = Math.max(4, baseRx + (facetNoise - 0.5) * 7.2 + ridgeNoise + waveY + notch);
        const rz = Math.max(4, baseRz + (facetNoise - 0.5) * 6.8 - ridgeNoise * 0.6 + waveY + notch);
        const mainDist = Math.hypot((x - (cx + leanX)) / rx, (z - (cz + leanZ)) / rz);

        let inside = mainDist <= 1.0;

        // Check fused buttress lobes around the pedestal base
        if (!inside) {
          for (const lobe of lobes) {
            if (y > lobe.maxY) continue;
            const lt = y / lobe.maxY;
            const lScale = 1 - lt * lt * 0.62;
            const lDist = Math.hypot((x - lobe.x) / (lobe.rx * lScale), (z - lobe.z) / (lobe.rz * lScale));
            if (lDist <= 1.0 + (facetNoise - 0.5) * 0.25) {
              inside = true;
              break;
            }
          }
        }

        if (!inside) continue;

        // Vertical coastal rock zonation
        const splashVar = (fbm2(x * 0.14, z * 0.14, 293) - 0.5) * 6.0;
        const yZone = y + splashVar;
        const localFracture = isFracture || (hash3(x, y, z, 353) > 0.96 && y % 5 === 0);

        let col;
        if (localFracture && mainDist > 0.72) {
          col = C.fracture;
        } else if (yZone < 15) {
          // Dark intertidal rock band
          col = yZone < 7
            ? mixHex(C.wetDark, pIntertidal(x, y, z), 0.35)
            : mixHex(C.bandDark, pIntertidal(x, y, z), 0.65);
        } else if (yZone < 34) {
          // Salt-whitened splash zone
          const saltT = clamp(1 - Math.abs(yZone - 24) / 11, 0, 1);
          col = mixHex(pSaltZone(x, y, z), C.saltBright, saltT * 0.58);
          if (yZone >= 20 && yZone <= 29 && hash3(x, y, z, 419) > 0.62) {
            col = mixHex(col, C.saltBright, 0.5);
          }
        } else {
          // Weathered upper sandstone/basalt strata
          const strataT = (Math.sin(y * 0.38 + facetNoise * 2.0) + 1) * 0.5;
          col = mixHex(pUpper(x, y, z), C.upperOchre, strataT * 0.48);
          if (y > crownLimit - 3) {
            col = mixHex(col, C.saltMid, 0.25);
          }
        }

        g.set(x, y, z, col, 'stone');
      }
    }
  }

  // Add barnacle crust flecks and olive seaweed clinging to the dark intertidal band
  for (let y = 2; y <= 14; y++) {
    for (let z = 1; z < DIM_Z - 1; z++) {
      for (let x = 1; x < DIM_X - 1; x++) {
        if (!g.isSolid(x, y, z)) continue;
        const exposed =
          !g.isSolid(x + 1, y, z) ||
          !g.isSolid(x - 1, y, z) ||
          !g.isSolid(x, y, z + 1) ||
          !g.isSolid(x, y, z - 1);
        if (!exposed) continue;

        const r = hash3(x, y, z, 641);
        if (y >= 3 && y <= 9 && r > 0.86) {
          g.set(x, y, z, r > 0.93 ? C.seaweedOlive : C.seaweedDark, 'foliage');
        } else if (y >= 8 && y <= 14 && r > 0.83) {
          g.set(x, y, z, C.barnacle, 'stone');
        }
      }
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
  name: 'Sea Stack Pillar Base',
  nameZh: '海蚀残柱礁石基座',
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
