import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_city_canal_embankment_stepped_stone';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;

export const spec = Object.freeze({
  id: entryId,
  title: 'Canal Embankment Coping Stones & Algae-Lined Step',
  category: 'biome_wonder',
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
});

export const surfaceZoneSpec = Object.freeze({
  tileId: entryId,
  group: 'urban_zoning',
  subZone: 'canal_embankment',
  seamlessMode: 'strip_z',
  zone: 'waterway',
  biome: 'urban_capital',
  roadGrade: 'commercial',
  datumY: 6,
  roughnessRange: Object.freeze([0.38, 0.9]),
  wetnessZones: Object.freeze(['landing_margin_damp', 'riser_algae_band', 'scupper_drain_grooves']),
  grassAllowedMask: 'algae_margin_and_seams',
  pbrBakeReady: true,
});

const WET_STONE_PALETTE = [
  0x2c3436, 0x353e40, 0x3e4749, 0x262d2f,
  0x394341, 0x434c4c,
];
const ALGAE_MOSS_PALETTE = [
  0x2f4d2e, 0x3a5d36, 0x264026, 0x456b3e,
  0x335432, 0x4c6e3b,
];
const RISER_STONE_PALETTE = [
  0x575b5a, 0x626664, 0x4c5150, 0x6b6f6c,
  0x535a57, 0x5d645f,
];
const CAPSTONE_PALETTE = [
  0x9a958b, 0xa59f94, 0x8f8a80, 0xb0a99d,
  0x958f84, 0x9f998e,
];
const FLAGSTONE_PALETTE = [
  0x847f75, 0x8e897e, 0x79746b, 0x989286,
  0x7e796f, 0x89847a,
];
const MORTAR_DARK = 0x3d3c38;
const IRON_PALETTE = [0x2a2f35, 0x353b42, 0x22262b];
const SUBBASE_STONE = 0x303335;

function mod(n, m) {
  return ((n % m) + m) % m;
}

function hash2(a, b, seed = 211) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_city_canal_embankment_stepped_stone",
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
    "gutter",
    "quay"
  ],
  "grades": [
    "commercial"
  ],
  "orientation": "road_sd",
  "seamlessMode": "strip_z",
  "edgeCodes": [
    "U10N",
    "U10E",
    "U10N",
    "U10W"
  ],
  "semanticMaterials": [
    "ashlar",
    "foliage",
    "iron",
    "stone"
  ],
  "heightRangeMm": [
    -150,
    200
  ],
  "supportsWetness": true,
  "supportsSnow": true,
  "layerIndex": 10
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const dressedCapstone = paint('ashlar', 0x9d978c, { plane: 'xz', blockW: 12, blockD: 16, variance: 0.05 });

  for (let z = 0; z < D; z++) {
    const scupperLocal = mod(z, 20);
    const inScupper = scupperLocal === 9 || scupperLocal === 10;
    const dampWave = Math.sin((2 * Math.PI * 3 * z) / D + 0.5) * 0.5
      + Math.cos((2 * Math.PI * 5 * z) / D - 0.8) * 0.5;

    for (let x = 0; x < W; x++) {
      let topY = 6;
      let col = FLAGSTONE_PALETTE[0];
      let mat = 'flagstone';
      let sideMat = 'stone';
      let sideCol = SUBBASE_STONE;

      if (x <= 22) {
        // Lower algae/moss damp stone landing margin on -X (y~3..4, dry dark wet stone & algae moss, zero water)
        const bRow = Math.floor(z / 8);
        const bx = x + (bRow & 1) * 5;
        const bCol = Math.floor(bx / 10);
        const inJoint = mod(z, 8) === 0 || mod(bx, 10) === 0;
        const tone = hash2(bCol, bRow, 19);
        const algaeChance = x < 9 ? 0.62 : (x < 16 ? 0.36 : 0.22);
        const isAlgae = (hash2(x, z, 29) < algaeChance + dampWave * 0.14) || (inJoint && x < 18);

        topY = x <= 10 ? 3 : 4;
        if (inJoint) {
          topY = 3;
          col = isAlgae
            ? ALGAE_MOSS_PALETTE[Math.floor(hash2(x, z, 31) * ALGAE_MOSS_PALETTE.length)]
            : 0x222929;
          mat = isAlgae ? 'algae_moss' : 'stone';
        } else if (isAlgae) {
          col = ALGAE_MOSS_PALETTE[Math.floor(hash2(x, z, 37) * ALGAE_MOSS_PALETTE.length)];
          mat = 'algae_moss';
        } else {
          col = WET_STONE_PALETTE[Math.min(WET_STONE_PALETTE.length - 1, Math.floor(tone * WET_STONE_PALETTE.length))];
          mat = 'wet_stone';
        }
        sideCol = 0x23292a;
        sideMat = 'wet_stone';
      } else if (x <= 36) {
        // Stepped stone embankment riser (x=23..36, y~5..7)
        const stepTier = x <= 29 ? 0 : 1;
        const zOff = stepTier === 0 ? 0 : 5;
        const bRow = Math.floor(mod(z + zOff, D) / 10);
        const inJoint = mod(z + zOff, 10) === 0;
        const tone = hash2(stepTier, bRow, 47);

        topY = stepTier === 0 ? 5 : (x <= 35 ? 6 : 7);
        if (inJoint) {
          topY = Math.max(4, topY - 1);
          col = ALGAE_MOSS_PALETTE[Math.floor(hash2(x, z, 53) * ALGAE_MOSS_PALETTE.length)];
          mat = 'algae_moss';
        } else {
          const dampCreep = stepTier === 0 && hash2(x, z, 59) < 0.25 + dampWave * 0.1;
          if (dampCreep) {
            col = ALGAE_MOSS_PALETTE[Math.floor(hash2(x, z, 61) * ALGAE_MOSS_PALETTE.length)];
            mat = 'algae_moss';
          } else {
            col = RISER_STONE_PALETTE[Math.min(RISER_STONE_PALETTE.length - 1, Math.floor(tone * RISER_STONE_PALETTE.length))];
            mat = 'ashlar';
          }
        }
        sideCol = stepTier === 0 ? 0x3b483d : 0x4b514e;
        sideMat = 'ashlar';
      } else if (x <= 48) {
        // Dressed heavy capstone coping edge (x=37..48, y~8..9) with inlaid drain scupper grooves
        const capIdx = Math.floor(z / 16);
        const inCapJoint = mod(z, 16) === 0;
        const cTone = hash2(capIdx, 0, 73);

        if (inScupper) {
          // Recessed drain scupper groove channeling quay runoff toward canal
          topY = 7;
          col = x < 41
            ? ALGAE_MOSS_PALETTE[Math.floor(hash2(x, z, 79) * ALGAE_MOSS_PALETTE.length)]
            : WET_STONE_PALETTE[Math.floor(hash2(x, z, 83) * WET_STONE_PALETTE.length)];
          mat = x < 41 ? 'algae_moss' : 'wet_stone';
        } else if (inCapJoint) {
          topY = 8;
          col = MORTAR_DARK;
          mat = 'stone';
        } else {
          // Chamfered outer lip at x=37 & inner bevel at x=48
          topY = (x === 37 || x === 48) ? 8 : 9;
          col = CAPSTONE_PALETTE[Math.min(CAPSTONE_PALETTE.length - 1, Math.floor(cTone * CAPSTONE_PALETTE.length))];
          if (cTone > 0.72) col = dressedCapstone(x, topY, z);
          mat = 'ashlar';
        }
        sideCol = 0x6f6c65;
        sideMat = 'ashlar';
      } else {
        // Quayside flagstone walkway on +X (x=49..79, y~7..8)
        const courseZ = 10; // 8 courses per 80 Z voxels
        const courseX = 12;
        const row = Math.floor(z / courseZ);
        const sx = (x - 49) + (row & 1) * 6;
        const colIdx = Math.floor(sx / courseX);
        const inJoint = mod(z, courseZ) === 0 || mod(sx, courseX) === 0;
        const fTone = hash2(colIdx, row, 101);

        // Subtle drainage channel parallel to coping edge at x=49..50
        if (x === 49 || x === 50) {
          topY = 7;
          if (inScupper || fTone < 0.32) {
            col = ALGAE_MOSS_PALETTE[Math.floor(hash2(x, z, 107) * ALGAE_MOSS_PALETTE.length)];
            mat = 'algae_moss';
          } else {
            col = MORTAR_DARK;
            mat = 'stone';
          }
        } else if (inJoint) {
          topY = 7;
          col = (x < 56 && hash2(x, z, 113) < 0.45)
            ? ALGAE_MOSS_PALETTE[Math.floor(hash2(x, z, 117) * ALGAE_MOSS_PALETTE.length)]
            : MORTAR_DARK;
          mat = col === MORTAR_DARK ? 'stone' : 'moss';
        } else {
          topY = 8;
          col = FLAGSTONE_PALETTE[Math.min(FLAGSTONE_PALETTE.length - 1, Math.floor(fTone * FLAGSTONE_PALETTE.length))];
          mat = 'flagstone';
        }
        sideCol = 0x56544f;
        sideMat = 'stone';
      }

      // Solid fill y=0..topY (zero holes, zero hollow undersides)
      for (let y = 0; y < topY; y++) {
        g.set(x, y, z, y < 2 ? SUBBASE_STONE : sideCol, y < 2 ? 'stone' : sideMat);
      }
      g.set(x, topY, z, col, mat);
    }
  }

  // Inlaid dry iron mooring plate bollards flush on the capstone edge (periodic at z=4, 44)
  for (const mz of [4, 44]) {
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        const px = 42 + dx;
        const pz = mod(mz + dz, D);
        const isCenter = dx === 0 && dz === 0;
        const ironCol = IRON_PALETTE[Math.abs(dx + dz) % IRON_PALETTE.length];
        g.set(px, 9, pz, ironCol, 'iron');
        if (isCenter) {
          g.set(px, 10, pz, 0x3f464f, 'iron');
        }
      }
    }
    // Small recessed anchor ring detail
    strand(g, [[41, 9, mz], [43, 9, mz]], 0x22262b, 0, 'iron');
  }

  normalizeSurfaceKitGrid(g, surfaceKit);
  return finish(id, g, ctx, {
    entryId,
    spec,
    surfaceZoneSpec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
