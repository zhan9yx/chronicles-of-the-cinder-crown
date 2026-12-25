import { grid, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_city_commercial_carriageway_fan_cobble';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;

const EMPTY = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  title: 'Commercial Carriageway Fan-Set Cobbles & Cart Ruts',
  category: 'biome_wonder',
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  dryShell: true,
  fluidContainers: EMPTY,
  fluidSources: EMPTY,
});

export const surfaceZoneSpec = Object.freeze({
  tileId: entryId,
  group: 'urban_zoning',
  subZone: 'carriageway',
  seamlessMode: 'tile_xz',
  zone: 'market',
  biome: 'urban_capital',
  roadGrade: 'commercial',
  datumY: 6,
  roughnessRange: Object.freeze([0.46, 0.88]),
  wetnessZones: Object.freeze(['cart_rut_trough', 'shoulder_seam']),
  grassAllowedMask: 'none',
  pbrBakeReady: true,
});

function mod(n, m) {
  return ((n % m) + m) % m;
}

function wrapDelta(d, period) {
  let v = mod(d + period * 0.5, period) - period * 0.5;
  return v;
}

function hash2P(x, z, periodX, periodZ, seed = 211) {
  const px = mod(x | 0, periodX);
  const pz = mod(z | 0, periodZ);
  let h = (Math.imul(px, 374761393) + Math.imul(pz, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoiseP(x, z, freqX, freqZ, seed) {
  const u = (x / W) * freqX;
  const v = (z / D) * freqZ;
  const x0 = Math.floor(u);
  const z0 = Math.floor(v);
  const fx = u - x0;
  const fz = v - z0;
  const sx = fx * fx * (3 - 2 * fx);
  const sz = fz * fz * (3 - 2 * fz);
  const n00 = hash2P(x0, z0, freqX, freqZ, seed);
  const n10 = hash2P(x0 + 1, z0, freqX, freqZ, seed);
  const n01 = hash2P(x0, z0 + 1, freqX, freqZ, seed);
  const n11 = hash2P(x0 + 1, z0 + 1, freqX, freqZ, seed);
  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sz;
}

function fbmP(x, z, seed) {
  return (
    valueNoiseP(x, z, 2, 2, seed) * 0.45 +
    valueNoiseP(x, z, 4, 4, seed + 17) * 0.30 +
    valueNoiseP(x, z, 8, 8, seed + 43) * 0.17 +
    valueNoiseP(x, z, 16, 16, seed + 79) * 0.08
  );
}

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(ar + (br - ar) * k) << 16)
    | (Math.round(ag + (bg - ag) * k) << 8)
    | Math.round(ab + (bb - ab) * k);
}

function pick(arr, t) {
  const idx = Math.max(0, Math.min(arr.length - 1, Math.floor(t * arr.length)));
  return arr[idx];
}

// Restrained European basalt Bogenpflaster palette
const BASALT_COBBLE = Object.freeze([
  0x4b5158, 0x444a51, 0x535961, 0x3e4349, 0x5a6068,
  0x4f555d, 0x474d54,
]);

const PORPHYRY_COBBLE = Object.freeze([
  0x5f5853, 0x56504b, 0x675f5a, 0x4e4844,
]);

const LIMESTONE_BORDER = Object.freeze([
  0x766e62, 0x6e665b, 0x7f7669, 0x676056,
]);

const MORTAR_SAND = Object.freeze([
  0x555046, 0x4d483f, 0x5d574c, 0x464139,
]);

const GRIT_DUST = Object.freeze([
  0x6b6458, 0x625b50, 0x736c5f, 0x5a544a,
]);

const SUBSTRATE = Object.freeze([
  0x3f3b35, 0x37332e, 0x47423b,
]);

// Periodic fan-arc paving (Bogenpflaster): 4 columns x 4 rows per 80x80 tile
const ARC_PERIOD_X = 20;
const ARC_PERIOD_Z = 20;
const COLS = W / ARC_PERIOD_X; // 4
const ROWS = D / ARC_PERIOD_Z; // 4
const RING_PITCH = 2.85;

function sampleFanCobble(x, z) {
  // Subtle organic hand-laid wobble, strictly periodic across W and D
  const wx = x + (valueNoiseP(x, z, 4, 4, 131) - 0.5) * 0.45;
  const wz = z + (valueNoiseP(x, z, 4, 4, 137) - 0.5) * 0.45;

  let bestScore = 1e9;
  let bestDist = 0;
  let bestDx = 0;
  let bestDz = 0;
  let bestRow = 0;
  let bestCol = 0;

  // Evaluate all 16 toroidal fan centers in the 80x80 tile so X/Z wrap is exact
  for (let r = 0; r < ROWS; r++) {
    const cz = r * ARC_PERIOD_Z + 10;
    const xShift = (r & 1) ? (ARC_PERIOD_X * 0.5) : 0;
    for (let c = 0; c < COLS; c++) {
      const cx = c * ARC_PERIOD_X + xShift;
      const dx = wrapDelta(wx - cx, W);
      // Use signed toroidal delta, bias slightly so arcs stack forward cleanly
      const dz = wrapDelta(wz - cz, D);
      // Slightly oval fan metric gives nested fish-scale geometry with no gaps
      const dist = Math.hypot(dx * 0.96, (dz - 2.0) * 1.04);
      // Prefer closer fan center with smooth overlapping bow
      const score = dist + Math.max(0, dz - 5.5) * 0.35;
      if (score < bestScore) {
        bestScore = score;
        bestDist = dist;
        bestDx = dx;
        bestDz = dz - 2.0;
        bestRow = r;
        bestCol = c;
      }
    }
  }

  const ringF = bestDist / RING_PITCH;
  const ringIdx = Math.floor(ringF);
  const ringFrac = ringF - ringIdx;

  // Radial sett partitioning scaled to ring circumference
  const settsInRing = ringIdx === 0 ? 1 : Math.max(5, Math.round(ringIdx * 5.2));
  const ang = Math.atan2(bestDx, -bestDz); // [-PI, PI]
  const angNorm = (ang + Math.PI) / (Math.PI * 2);
  const angF = angNorm * settsInRing + (ringIdx & 1) * 0.5;
  const settIdx = mod(Math.floor(angF), settsInRing);
  const settFrac = angF - Math.floor(angF);

  // Clean 1-voxel recessed mortar seams between rings and setts
  const isRingJoint = ringIdx > 0 && ringFrac < 0.21;
  const isSettJoint = ringIdx > 0 && (settFrac < 0.16 || settFrac > 0.97);
  const isJoint = isRingJoint || isSettJoint;

  // Toroidally wrapped per-stone hash (uses COLS=4 and ROWS=4!)
  const stoneHash = hash2P(
    bestCol * 19 + ringIdx * 7 + settIdx,
    bestRow * 17 + ringIdx * 11,
    COLS * 32,
    ROWS * 32,
    431
  );
  const isArchBorder = ringIdx === 3 || (ringIdx === 4 && (settIdx & 1) === 0);

  return {
    isJoint,
    stoneHash,
    isArchBorder,
    ringIdx,
    settIdx,
    fanId: bestRow * COLS + bestCol,
    ringFrac,
  };
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      // Gentle symmetric road crown along X: identical at x=0 and x=79
      const phaseX = (x / W) * Math.PI * 2;
      const crownOffset = (0.5 - 0.5 * Math.cos(phaseX)) * 0.95;

      // Twin subtle iron-wheel cart ruts centered around x=20 and x=60 (periodic & symmetric)
      const dRutL = wrapDelta(x - 20, W) / 5.2;
      const dRutR = wrapDelta(x - 60, W) / 5.2;
      const rutWave = 0.88 + 0.12 * Math.sin((z / D) * Math.PI * 2);
      const rutL = Math.exp(-dRutL * dRutL) * rutWave;
      const rutR = Math.exp(-dRutR * dRutR) * rutWave;
      const rutStrength = Math.max(rutL, rutR);

      // Periodic dust shoulder right outside the ruts
      const rutShoulder =
        Math.exp(-Math.pow((Math.abs(wrapDelta(x - 20, W)) - 6.2) / 2.2, 2)) +
        Math.exp(-Math.pow((Math.abs(wrapDelta(x - 60, W)) - 6.2) / 2.2, 2));

      const macroWear = fbmP(x, z, 307);
      const micro = hash2P(x, z, W, D, 607);
      const gritH = hash2P(x, z, W, D, 881);

      const baseTop = 6.0 + crownOffset - rutStrength * 1.05 + (macroWear - 0.5) * 0.35;
      const cobble = sampleFanCobble(x, z);

      let topY = Math.round(baseTop);
      let colHex = BASALT_COBBLE[0];
      let mat = 'ashlar';

      if (cobble.isJoint) {
        // Crisp 1-voxel recessed mortar seam packed with sand/soil dust
        topY = Math.max(3, Math.round(baseTop) - 1);
        if (rutShoulder > 0.32 && gritH > 0.42) {
          colHex = pick(GRIT_DUST, micro);
          mat = 'sand';
        } else {
          colHex = pick(MORTAR_SAND, micro * 0.7 + macroWear * 0.3);
          mat = micro > 0.45 ? 'sand' : 'soil';
        }
      } else {
        // Cohesive per-stone coloring: worn basalt majority with subtle porphyry & muted limestone arcs
        if (cobble.isArchBorder) {
          colHex = pick(LIMESTONE_BORDER, cobble.stoneHash * 0.8 + macroWear * 0.2);
          mat = 'ashlar';
        } else if (cobble.stoneHash < 0.22) {
          colHex = pick(PORPHYRY_COBBLE, cobble.stoneHash / 0.22);
          mat = 'ashlar';
        } else {
          colHex = pick(BASALT_COBBLE, cobble.stoneHash);
          mat = 'ashlar';
        }

        // Subtle stone bevel shading near outer ring edge
        if (cobble.ringFrac > 0.84) {
          colHex = mixHex(colHex, 0x30353b, 0.14);
        }

        // Subtle wheel-iron wear polish & darkening inside the twin cart ruts
        if (rutStrength > 0.25) {
          const wear = Math.min(1, rutStrength * 0.9);
          colHex = mixHex(colHex, 0x353a40, wear * 0.42);
          mat = wear > 0.55 ? 'stone' : 'ashlar';
          if (rutStrength > 0.65 && micro > 0.74) {
            colHex = mixHex(colHex, 0x7c838c, wear * 0.22);
          }
        } else if (rutShoulder > 0.38 && micro > 0.68) {
          colHex = mixHex(colHex, 0x787062, 0.18);
        }

        // Restrained per-voxel grain (never noisy confetti)
        if (micro > 0.86) {
          colHex = mixHex(colHex, 0x8f8a80, 0.08);
        } else if (micro < 0.12) {
          colHex = mixHex(colHex, 0x2c3035, 0.1);
        }

        // Gentle intact-stone wear relief near the crown (never scattered spikes)
        if (rutStrength < 0.2 && cobble.stoneHash > 0.86 && macroWear > 0.54) {
          topY = Math.min(9, topY + 1);
        }
      }

      if (topY < 3) topY = 3;
      if (topY > 12) topY = 12;

      // Solid grounded fill from y = 0 up to topY - 1 with periodic strata
      for (let y = 0; y < topY; y++) {
        if (y <= 1) {
          const sCol = pick(SUBSTRATE, hash2P(x, z + y, W, D, 193));
          g.set(x, y, z, sCol, 'soil');
        } else if (y === 2) {
          const bCol = mixHex(0x4a453d, 0x3e3a34, hash2P(x, z, W, D, 223));
          g.set(x, y, z, bCol, 'soil');
        } else {
          // Periodic bedding course layer matching W=80, D=80 exactly
          const courseRow = Math.floor(z / 10);
          const sx = mod(x + (courseRow & 1) * 10, W);
          const courseTone = hash2P(Math.floor(sx / 20), courseRow, 4, 8, 251);
          const bedHex = mixHex(0x413e39, 0x524e47, courseTone);
          g.set(x, y, z, bedHex, 'stone');
        }
      }

      g.set(x, topY, z, colHex, mat);
    }
  }

  // Subtle periodic dust flecks tucked along the low edges (grounded on top voxels)
  for (let z = 0; z < D; z += 5) {
    if (hash2P(1, z, W, D, 991) > 0.52) {
      const yL = 6;
      const yR = 6;
      if (g.get(1, yL - 1, z) && !g.get(1, yL, z)) {
        g.set(1, yL, z, pick(GRIT_DUST, hash2P(1, z, W, D, 997)), 'sand');
      }
      if (g.get(W - 2, yR - 1, z) && !g.get(W - 2, yR, z)) {
        g.set(W - 2, yR, z, pick(GRIT_DUST, hash2P(W - 2, z, W, D, 1009)), 'sand');
      }
    }
  }

  g.pruneFloatingVoxels();

  return finish(id, g, ctx, {
    entryId,
    spec,
    surfaceZoneSpec,
    dryShell: true,
    fluidContainers: EMPTY,
    fluidSources: EMPTY,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
