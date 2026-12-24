import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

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
  fluidContainers: EMPTY,
  fluidSources: EMPTY,
});

export const surfaceZoneSpec = Object.freeze({
  tileId: entryId,
  group: 'urban_zoning',
  subZone: 'carriageway',
  seamlessMode: 'strip_z',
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

function hash2(x, z, seed = 211) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hashPeriodicZ(x, z, periodZ, seed = 211) {
  return hash2(x, mod(z, periodZ), seed);
}

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(ar + (br - ar) * k) << 16)
    | (Math.round(ag + (bg - ag) * k) << 8)
    | Math.round(ab + (bb - ab) * k);
}

const BASALT_COBBLE = [
  0x4a4e54, 0x42464c, 0x55595f, 0x3b3f45, 0x5e6268,
  0x4f5359, 0x3f454d,
];

const SANDSTONE_COBBLE = [
  0x9a8973, 0x8d7d68, 0xa7967f, 0x82735f, 0x95826a,
  0x7c6e5c,
];

const PORPHYRY_COBBLE = [
  0x6b5c58, 0x5f514d, 0x766661, 0x564946,
];

const MORTAR_DUST = [
  0x6b6254, 0x61584b, 0x756c5d, 0x574f43,
];

const GRIT_PALETTE = [
  0x7e7567, 0x686054, 0x8b8273, 0x5a5349,
];

const SUBSTRATE = [
  0x46413a, 0x3d3832, 0x504a42,
];

// Periodic fan-arc paving (Bogenpflaster) with period 20 along Z (80 % 20 === 0)
const ARC_PERIOD_Z = 20;
const ARC_SPACING_X = 20;

function sampleFanCobble(x, z) {
  // Overlapping stacked fish-scale / fan arches opening toward +Z
  // Evaluate rows from nearest (+Z) back to (-Z) so clean front arcs overlap behind ones
  const baseRow = Math.floor(z / ARC_PERIOD_Z);
  let bestRing = 0;
  let bestSett = 0;
  let bestRowWrap = 0;
  let bestCol = 0;
  let bestDist = 999;
  let found = false;

  for (let dr = 1; dr >= -1; dr--) {
    const r = baseRow + dr;
    const rWrap = mod(r, D / ARC_PERIOD_Z);
    const cz = r * ARC_PERIOD_Z + 18; // arch crown shifts back so arcs nest tightly
    const xShift = (rWrap & 1) ? (ARC_SPACING_X / 2) : 0;

    for (let c = -1; c <= 5; c++) {
      const cx = c * ARC_SPACING_X + xShift;
      const dx = x - cx;
      const dz = z - cz;
      // Only take the upper/forward half of the fan circle opening toward -Z (clean fish-scale stacks)
      if (dz > 2) continue;
      const dist = Math.hypot(dx, dz * 0.92);
      if (dist <= 13.5 && (!found || r > baseRow - 1 || dist < bestDist)) {
        if (!found || dr === 0 || dist < bestDist) {
          found = true;
          bestDist = dist;
          bestRing = Math.floor(dist / 2.7);
          bestRowWrap = rWrap;
          bestCol = c;
          const ang = Math.atan2(dx, -dz);
          const settsInRing = Math.max(4, Math.round(4 + bestRing * 2.2));
          bestSett = Math.floor(((ang + Math.PI * 0.5) / Math.PI) * settsInRing + (bestRing & 1) * 0.5);
        }
      }
    }
  }

  // Fallback to periodic running distance if outside fan radius
  if (!found) {
    const rWrap = mod(baseRow, D / ARC_PERIOD_Z);
    const cz = baseRow * ARC_PERIOD_Z + 10;
    const xShift = (rWrap & 1) ? (ARC_SPACING_X / 2) : 0;
    const cx = Math.round((x - xShift) / ARC_SPACING_X) * ARC_SPACING_X + xShift;
    bestDist = Math.hypot(x - cx, (z - cz) * 0.92);
    bestRing = Math.floor(bestDist / 2.7);
    bestRowWrap = rWrap;
    bestCol = Math.round(cx / ARC_SPACING_X);
    bestSett = Math.floor((Math.atan2(x - cx, Math.abs(z - cz) + 1) + Math.PI * 0.5) * 4);
  }

  const ringF = bestDist / 2.7;
  const ringFrac = ringF - Math.floor(ringF);
  const isRingJoint = ringFrac < 0.22;

  // Radial sett joint
  const settsCount = Math.max(4, Math.round(4 + bestRing * 2.2));
  const settFrac = (bestDist < 1.8) ? 0.5 : (ringFrac > 0.22 ? ((bestSett + ((x + z) & 1) * 0.0) % 1) : 0);
  // Crisp radial mortar joint using periodic hash-free angle
  const rWrap = bestRowWrap;
  const xShift = (rWrap & 1) ? (ARC_SPACING_X / 2) : 0;
  const cx = bestCol * ARC_SPACING_X + xShift;
  const dzWrap = mod(z - (rWrap * ARC_PERIOD_Z + 18) + D / 2, D) - D / 2;
  const ang = Math.atan2(x - cx, -dzWrap);
  const angF = ((ang + Math.PI * 0.5) / Math.PI) * settsCount + (bestRing & 1) * 0.5;
  const isSettJoint = bestRing > 0 && (angF - Math.floor(angF)) < 0.2;

  const isJoint = isRingJoint || isSettJoint;
  const stoneHash = hash2(mod(bestCol, 6) * 31 + bestRing * 13 + bestSett * 7, bestRowWrap * 23 + bestRing * 5, 431);
  const isArchBorder = bestRing === 4;

  return {
    isJoint,
    stoneHash,
    isArchBorder,
    ringIdx: bestRing,
    fanKey: bestRowWrap * 17 + bestCol,
  };
}


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_city_commercial_carriageway_fan_cobble",
  "sizeM": [
    4,
    4
  ],
  "grid": [
    80,
    80
  ],
  "voxelSizeM": 0.05,
  "zones": [
    "carriageway"
  ],
  "grades": [
    "commercial"
  ],
  "orientation": "road_sd",
  "seamlessMode": "strip_z",
  "edgeCodes": [
    "U7N",
    "U7E",
    "U7N",
    "U7W"
  ],
  "semanticMaterials": [
    "soil",
    "stone"
  ],
  "heightRangeMm": [
    -100,
    100
  ],
  "supportsWetness": true,
  "supportsSnow": true,
  "layerIndex": 7
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);
  const bedPaint = paint('ashlar', 0x48433c, { plane: 'xz', blockW: 12, blockD: 8, variance: 0.06 });

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      // Gentle crowned road profile along X (peak around x=39.5)
      const normX = (x - 39.5) / 39.5;
      const crownOffset = (1 - normX * normX) * 1.4;

      // Twin worn cart ruts centered around x=22 and x=58 (distinct readable troughs)
      const dRutL = (x - 22) / 3.8;
      const dRutR = (x - 58) / 3.8;
      const rutL = Math.exp(-dRutL * dRutL);
      const rutR = Math.exp(-dRutR * dRutR);
      const rutStrength = Math.max(rutL, rutR);
      const rutShoulder = Math.exp(-Math.pow((Math.abs(x - 22) - 4.8) / 1.8, 2))
        + Math.exp(-Math.pow((Math.abs(x - 58) - 4.8) / 1.8, 2));

      const baseTop = 5.6 + crownOffset - rutStrength * 1.85;
      const cobble = sampleFanCobble(x, z);
      const microH = hashPeriodicZ(x, z, D, 607);
      const gritH = hashPeriodicZ(x, z, D, 881);

      let topY = Math.round(baseTop);
      let colHex = BASALT_COBBLE[0];
      let mat = 'basalt';

      if (cobble.isJoint) {
        // Sunken mortar dust & stray grit
        topY = Math.max(3, Math.round(baseTop - 0.8));
        colHex = MORTAR_DUST[Math.floor(microH * MORTAR_DUST.length)];
        mat = 'earth';
        if (rutShoulder > 0.35 && gritH > 0.55) {
          colHex = GRIT_PALETTE[Math.floor(microH * GRIT_PALETTE.length)];
          mat = 'gravel';
        }
      } else {
        // Cohesive per-stone coloring: basalt majority with subtle porphyry & warm sandstone border arcs
        if (cobble.isArchBorder) {
          colHex = SANDSTONE_COBBLE[Math.floor(cobble.stoneHash * 3)];
          mat = 'stone';
        } else if (cobble.stoneHash < 0.14) {
          colHex = SANDSTONE_COBBLE[Math.floor(cobble.stoneHash * 20) % SANDSTONE_COBBLE.length];
          mat = 'stone';
        } else if (cobble.stoneHash < 0.28) {
          colHex = PORPHYRY_COBBLE[Math.floor(cobble.stoneHash * 20) % PORPHYRY_COBBLE.length];
          mat = 'stone';
        } else {
          colHex = BASALT_COBBLE[Math.floor(cobble.stoneHash * BASALT_COBBLE.length) % BASALT_COBBLE.length];
          mat = 'basalt';
        }

        // Subtle per-cobble height bump (kept smooth inside cart ruts)
        if (rutStrength < 0.35 && cobble.stoneHash > 0.82) {
          topY = Math.min(8, topY + 1);
        }

        // Wheel-iron wear polish & darkening inside the twin cart ruts
        if (rutStrength > 0.28) {
          const wear = Math.min(1, rutStrength * 0.95);
          colHex = mixHex(colHex, 0x2f3338, wear * 0.52);
          if (rutStrength > 0.65 && microH > 0.72) {
            colHex = mixHex(colHex, 0x808790, wear * 0.28);
          }
        } else if (rutShoulder > 0.4 && microH > 0.7) {
          colHex = mixHex(colHex, 0x8a7d68, 0.18);
        } else if (microH > 0.9) {
          colHex = mixHex(colHex, 0xa89f90, 0.1);
        } else if (microH < 0.1) {
          colHex = mixHex(colHex, 0x323539, 0.12);
        }
      }

      // Clamp to safe ground relief band [3..14]
      if (topY < 3) topY = 3;
      if (topY > 14) topY = 14;

      // Solid fill from y=0 up to topY-1
      for (let y = 0; y < topY; y++) {
        if (y <= 1) {
          const sCol = SUBSTRATE[Math.floor(hashPeriodicZ(x + y, z, D, 193) * SUBSTRATE.length)];
          g.set(x, y, z, sCol, 'earth');
        } else {
          g.set(x, y, z, bedPaint(x, y, z), 'stone');
        }
      }
      g.set(x, topY, z, colHex, mat);
    }
  }

  // Subtle road-edge shoulder grit accents along Z
  for (let z = 0; z < D; z += 4) {
    if (hashPeriodicZ(2, z, D, 991) > 0.55) {
      strand(g, [[1, 5, z], [2, 5, z]], 0x7b7264, 0, 'gravel');
    }
    if (hashPeriodicZ(77, z, D, 997) > 0.55) {
      strand(g, [[77, 5, z], [78, 5, z]], 0x746b5d, 0, 'gravel');
    }
  }

  normalizeSurfaceKitGrid(g, surfaceKit);
  return finish(id, g, ctx, {
    entryId,
    spec,
    surfaceZoneSpec,
    fluidContainers: EMPTY,
    fluidSources: EMPTY,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
