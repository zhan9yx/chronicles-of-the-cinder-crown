import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_harbor_timber_boardwalk_deck';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;
const DATUM_Y = 6;

const FLUID_CONTAINERS = Object.freeze([]);
const FLUID_SOURCES = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  title: 'Harbor Weathered Oak Boardwalk & Iron Tie-Plates',
  category: 'biome_wonder',
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: FLUID_CONTAINERS,
  fluidSources: FLUID_SOURCES,
});

export const surfaceZoneSpec = Object.freeze({
  tileId: entryId,
  group: 'urban_zoning',
  subZone: 'harbor_boardwalk',
  seamlessMode: 'strip_z',
  zone: 'harbor',
  biome: 'coastal_harbor',
  roadGrade: 'commercial',
  datumY: DATUM_Y,
  roughnessRange: Object.freeze([0.58, 0.94]),
  wetnessZones: Object.freeze([
    Object.freeze({ kind: 'sea_moss_curb_left', xMin: 0, xMax: 6, dampness: 0.55 }),
    Object.freeze({ kind: 'sea_moss_curb_right', xMin: 73, xMax: 79, dampness: 0.55 }),
  ]),
  grassAllowedMask: 'curb_edges_sea_moss',
  pbrBakeReady: true,
});

function hash2(a, b, seed = 307) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const OAK_PLANK_PAL = Object.freeze([
  0x7d654d, 0x876f56, 0x715b45, 0x91795f,
  0x68533f, 0x82725e, 0x746657, 0x8d7a64,
]);

const ROPE_WEAR_PAL = Object.freeze([
  0xa08d72, 0xa8957a, 0x968368, 0x9e8c74,
]);

const BEAM_PAL = Object.freeze([
  0x362b21, 0x2d231b, 0x3f3327, 0x261e17,
]);

const CURB_TIMBER_PAL = Object.freeze([
  0x594838, 0x62503f, 0x4e3f31, 0x6a5846, 0x45382c,
]);

const SEA_MOSS_PAL = Object.freeze([
  0x344d30, 0x3f5b38, 0x2b4128, 0x48663e, 0x3c5234,
]);

const IRON_STRAP_PAL = Object.freeze([
  0x2b2f35, 0x343940, 0x22262b, 0x4e3728, 0x5c412f,
]);

const CORE_TIMBER = 0x2a2119;


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_harbor_timber_boardwalk_deck",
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
    "bridge",
    "quay"
  ],
  "grades": [
    "commercial"
  ],
  "orientation": "road_sd",
  "seamlessMode": "strip_z",
  "edgeCodes": [
    "U19N",
    "U19E",
    "U19N",
    "U19W"
  ],
  "semanticMaterials": [
    "foliage",
    "iron",
    "timber"
  ],
  "heightRangeMm": [
    -100,
    150
  ],
  "supportsWetness": true,
  "supportsSnow": true,
  "layerIndex": 19
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // Subtle cross-laid wood grain painter
  const paintOak = paint('timber', 0x7d654d, { plane: 'xz', plankW: 5, plankLen: 36, grainAxis: 'x', mortar: false, variance: 0.05 });

  // Cross-beam stringer lanes running along Z underneath planks (visible through 1-voxel gaps)
  const isCrossBeamX = (x) =>
    (x >= 9 && x <= 12) ||
    (x >= 27 && x <= 30) ||
    (x >= 38 && x <= 41) ||
    (x >= 49 && x <= 52) ||
    (x >= 67 && x <= 70);

  // Longitudinal bolted iron strap / tie-plate lanes
  const isIronStrapX = (x) => (x >= 10 && x <= 11) || (x >= 39 && x <= 40) || (x >= 68 && x <= 69);

  const topY = new Int16Array(W * D);
  const topCol = new Uint32Array(W * D);
  const topMat = new Array(W * D);

  for (let z = 0; z < D; z++) {
    // Plank pitch = 5 voxels (4 plank + 1 recessed gap), 80 / 5 = 16 exact planks wrapping Z
    const plankIdx = Math.floor(z / 5);
    const localZ = z % 5; // 0 = recessed gap, 1..4 = plank face
    const plankHash = hash2(plankIdx, 13, 311);
    const plankH = plankHash > 0.62 ? 7 : 6;
    const basePlankCol = OAK_PLANK_PAL[Math.min(OAK_PLANK_PAL.length - 1, Math.floor(plankHash * OAK_PLANK_PAL.length))];

    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      const microHash = hash2(x, z, 317);

      if (x <= 5 || x >= 74) {
        // Sea-moss stained outer curbing timber beams (y=8, scarf joints modulo 40 along Z)
        const sideIdx = x <= 5 ? 0 : 1;
        const distFromEdge = sideIdx === 0 ? x : (79 - x);
        const scarfZ = (z + sideIdx * 20) % 40;
        const curbBlock = Math.floor(((z + sideIdx * 20) % D) / 40);
        const ch = hash2(curbBlock, sideIdx, 331);
        const isScarf = scarfZ === 0;
        const isOuterLip = distFromEdge <= 1;
        const isInnerLip = distFromEdge === 5;

        let h = 8;
        let col = CURB_TIMBER_PAL[Math.min(CURB_TIMBER_PAL.length - 1, Math.floor(ch * 4))];
        let mat = 'curb_timber';

        if (isScarf) {
          h = 7;
          col = BEAM_PAL[1];
          mat = 'timber';
        } else if (isOuterLip && microHash > 0.28) {
          // Heavy sea-moss staining along exposed outer curbing edges
          col = SEA_MOSS_PAL[Math.min(SEA_MOSS_PAL.length - 1, Math.floor(microHash * SEA_MOSS_PAL.length))];
          mat = 'moss';
        } else if (isInnerLip && microHash > 0.64) {
          // Damp moss specks along inner curb border
          col = SEA_MOSS_PAL[Math.min(SEA_MOSS_PAL.length - 1, Math.floor(microHash * 3))];
          mat = 'moss';
        } else if (distFromEdge === 2 && microHash > 0.78) {
          col = CURB_TIMBER_PAL[4];
        } else if ((z % 5 === 0 || z % 7 === 0) && microHash > 0.62) {
          col = CURB_TIMBER_PAL[3];
        }

        topY[idx] = h;
        topCol[idx] = col;
        topMat[idx] = mat;
      } else if (localZ === 0) {
        // 1-voxel recessed gap between planks revealing dark cross-beams (y=5) over sub-deck (y=4)
        if (isCrossBeamX(x)) {
          topY[idx] = 5;
          topCol[idx] = BEAM_PAL[Math.min(2, Math.floor(microHash * 3))];
          topMat[idx] = 'dark_timber';
        } else {
          topY[idx] = 4;
          topCol[idx] = BEAM_PAL[3];
          topMat[idx] = 'dark_timber';
        }
      } else {
        // Cross-laid weathered driftwood-oak wharf plank (x=6..73, localZ=1..4)
        const inCurbGroove = x === 6 || x === 73;
        const ropeBand = (x >= 16 && x <= 21) || (x >= 58 && x <= 63);
        const isButtJoint = x === (plankIdx % 2 === 0 ? 39 : 40) && plankHash > 0.35;

        let h = plankH;
        let col = basePlankCol;
        let mat = 'wood';

        if (inCurbGroove) {
          // Recessed sea-moss stained seam tight against curbing beam
          h = Math.min(plankH, 6);
          if (microHash > 0.42) {
            col = SEA_MOSS_PAL[Math.min(SEA_MOSS_PAL.length - 1, Math.floor(microHash * SEA_MOSS_PAL.length))];
            mat = 'moss';
          } else {
            col = BEAM_PAL[0];
            mat = 'dark_timber';
          }
        } else if (isButtJoint && localZ >= 2 && localZ <= 3) {
          h = plankH - 1;
          col = BEAM_PAL[2];
          mat = 'dark_timber';
        } else if (ropeBand && localZ >= 2 && localZ <= 3 && microHash > 0.25) {
          // Subtle pale rope abrasion wear marks along cargo haul lanes
          col = ROPE_WEAR_PAL[Math.min(ROPE_WEAR_PAL.length - 1, Math.floor(microHash * ROPE_WEAR_PAL.length))];
          if (plankH === 7 && microHash > 0.72) h = 6;
          mat = 'worn_wood';
        } else if (localZ === 1 || localZ === 4) {
          // Slightly weathered plank bevel shading
          col = microHash > 0.55 ? OAK_PLANK_PAL[4] : paintOak(x, h, z);
        } else {
          // Longitudinal driftwood grain streaks along X
          const streak = Math.floor(hash2(plankIdx, localZ, 349) * OAK_PLANK_PAL.length);
          col = microHash > 0.68 ? OAK_PLANK_PAL[streak] : basePlankCol;
        }

        topY[idx] = h;
        topCol[idx] = col;
        topMat[idx] = mat;
      }
    }
  }

  // Write solid filled base y=0..topY(x,z) for ALL 80x80 columns
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      const h = topY[idx];
      const col = topCol[idx];
      const mat = topMat[idx];
      for (let y = 0; y < h; y++) {
        if (y === h - 1) {
          g.set(x, y, z, col, mat === 'moss' ? 'wood' : mat);
        } else {
          g.set(x, y, z, CORE_TIMBER, 'dark_timber');
        }
      }
      g.set(x, h, z, col, mat);
    }
  }

  // Bolted dark-iron straps / tie-plates bridging across planks along Z
  for (let z = 0; z < D; z++) {
    const strapBand = (z % 20) >= 1 && (z % 20) <= 18;
    if (!strapBand) continue;
    for (const sx of [10, 11, 39, 40, 68, 69]) {
      const idx = z * W + sx;
      const baseH = topY[idx];
      const localZ = z % 5;
      // Tie-plate runs flat over plank faces and bridges cleanly at y=7 over gaps
      const plateY = Math.max(baseH, 7);
      for (let y = baseH + 1; y <= plateY; y++) {
        g.set(sx, y, z, IRON_STRAP_PAL[2], 'iron');
      }
      const rustHash = hash2(sx, z, 379);
      const ironCol = rustHash > 0.78
        ? IRON_STRAP_PAL[3]
        : IRON_STRAP_PAL[Math.min(2, Math.floor(rustHash * 3))];
      g.set(sx, plateY, z, ironCol, 'iron');

      // Raised forged iron bolt heads on plank centers
      if ((sx === 10 || sx === 39 || sx === 68) && localZ === 2) {
        g.set(sx, plateY + 1, z, rustHash > 0.65 ? IRON_STRAP_PAL[4] : IRON_STRAP_PAL[1], 'iron');
      }
    }
  }

  // Heavy square iron tie-bolts along outer curbing beams (y=9, every 20 voxels along Z)
  for (const bz of [10, 30, 50, 70]) {
    for (const bx of [2, 3, 76, 77]) {
      strand(g, [[bx, 8, bz], [bx, 9, bz]], IRON_STRAP_PAL[0], 0, 'iron');
    }
  }

  normalizeSurfaceKitGrid(g, surfaceKit);
  return finish(id, g, ctx, {
    entryId,
    spec,
    surfaceZoneSpec,
    fluidContainers: FLUID_CONTAINERS,
    fluidSources: FLUID_SOURCES,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
