/**
 * MicroVoxelDioramaBuilder.js
 * Style-2 MagicaVoxel / Teardown PBR Miniature Diorama World Streamer,
 * Articulated 0.085m Micro-Voxel Character & Creature Sculptor,
 * and Multi-Elevation 3D Tactical NavGrid + A* Ladder Pathfinder + BG3 Shove Cliff Detector.
 */

import * as THREE from 'three';
import { paintWonderChunk, applyWonderNormals } from './wonders/WonderChunk.js';
import {
  MicroVoxelVolume,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
  createWaterfallAndRiverMaterial,
} from '../engine/VoxelMesherAndShaders.js';
import {
  MacroWorldGraph,
  CHUNK_SIZE_M,
  VOXEL_SIZE_M,
  WATER_LEVEL_Y,
  SEA_LEVEL_Y,
  PERMANENT_SNOWLINE_Y,
  MACRO_GEOMORPHOLOGY_ZONES,
  ROAD_TIERS,
  HOSTILE_FACTIONS,
  BIOMES,
  SeededRNG,
} from './MacroWorldGraph.js';
import { InstancedMicroFoliage3D, normalizeExclusionZoneInput } from './InstancedMicroFoliage3D.js';
import {
  BOTANICAL_TREE_SPECIES_IDS,
  FOREST_FLOOR_DEBRIS_VARIANTS,
  selectProceduralTreeSpeciesForSite,
  sampleBotanicalTreeGenome,
  stampProceduralTreeIntoVoxelGrid,
  stampForestFloorNaturalLogAndStump,
} from './ProceduralBotanicalTrees3D.js';
import {
  CHUNK_COLUMN_COUNT,
  DEFAULT_CHUNK_GENERATOR_VERSION,
  EMISSIVE_COLOR_QUANT_SCALE,
  SOLID_COLOR_QUANT_SCALE,
  computeChunkPriority,
  computeChunkResultChecksum,
  createChunkRequest,
  formatChunkKey,
  normalizeZero,
  parseChunkKey,
  registerDefaultFallbackChunkBuilder,
} from '../workers/ChunkBuildProtocol.js';
import { ChunkWorkerPool } from '../workers/ChunkWorkerPool.js';
import { FrameUploadQueue } from '../workers/FrameUploadQueue.js';
import {
  STREAMING_EXCLUSION_MARGIN_M,
  STREAMING_FALLBACK_REASONS,
  classifyChunkForDispatch,
  classifyChunkWorkerEquivalence,
  streamingOptions,
} from '../workers/StreamingPolicy.js';
import {
  SurfaceRegistry,
  SpatialDomainId,
  SurfaceFlags,
  SurfaceKind,
  SURFACE_CODE_BY_KIND,
  UNBOUNDED_HEADROOM_M,
} from '../physics/SurfaceRegistry.js';

export const TERRAIN_VOXEL_SIZE = VOXEL_SIZE_M; // 0.25m (64 x 64 per 16m chunk)
export const CHAR_VOXEL_SIZE = 0.085;           // Crisp 0.085m character/creature micro-voxels

const MAT_MATTE = 0;
const MAT_METAL = 1;
const MAT_EMISSIVE = 2;

/* ============================================================================
 * Natural 0.25m Miniature Diorama Palettes (Concept-Art Calibrated)
 * ========================================================================== */

// 0.25m Natural Organic Moss-Tundra & Meadow Turf Palette (Zero Neon Checkerboard)
const MEADOW_ORGANIC_PALETTE = [
  0x3c593b, // Deep forest shade green (damp hollows & shady pockets)
  0x476845, // Lush moss emerald
  0x56784f, // Verdant pasture meadow green (primary turf)
  0x688558, // Sunlit tender olive green
  0x857c68, // Exposed warm limestone pebble gray
];

const MOSS_LEDGE_PALETTE = [0x3c593b, 0x476845, 0x56784f, 0x4f704a];
const VINE_FOLIAGE_PALETTE = [0x365236, 0x3c593b, 0x476845, 0x56784f];
const FERN_BLADE_PALETTE = [0x335433, 0x3f663d, 0x4d7848, 0x5e8854, 0x6c945e];

// 0.25m Irregular Staggered Cobblestone & Bluestone Plaza Mosaic
const COBBLE_STONE_PALETTE = [
  0x8c8273, // Warm limestone cobble
  0x786f62, // Weathered ashlar gray-taupe
  0x9c9282, // Sun-bleached buff flagstone
  0x696155, // Deep interstitial cobble stone
];
const COBBLE_CURB_PALETTE = [0x9c9282, 0xa89e8d, 0x8c8273, 0x786f62];

// Weathered Stratified & Vertically Jointed Limestone Canyon Cliffs
const LIMESTONE_CLIFF_STRATA = [
  0x948470, // Warm gray-buff limestone
  0x7d6f5e, // Weathered mid limestone
  0x63584b, // Jointed umber-limestone bed
  0xa89882, // Pale sunlit crag face
  0x887966, // Sedimentary dolostone
  0x756858, // Shaded bedding plane
];
const LIMESTONE_JOINT_SHADOW = 0x52483d;
const WET_RIVER_ROCK_PALETTE = [0x4b5452, 0x3d4645, 0x5c635e, 0x63584b];

// 5-Layer Golden-Autumn Broadleaf Oak Canopy Ramp (Shaded Inner -> Sunlit Crest)
const AUTUMN_OAK_5LAYER = [
  0x6c240c, // Layer 0: Under-bough deep umber-red shade
  0x9a3412, // Layer 1: Deep autumn ochre-russet
  0xc2410c, // Layer 2: Maple crimson-orange
  0xd97706, // Layer 3: Amber golden-orange
  0xeab308, // Layer 4: Sunlit bright gold crest
];
const OAK_BARK_PALETTE = [0x4a301c, 0x3b2514, 0x573922];

// Alpine Conifer Spruce Whorl Palette (Deep Emerald Interior -> Sunlit Golden-Green Tips)
const PINE_NEEDLE_PALETTE = [
  0x163d28, // Deep interior emerald-fir shade
  0x235932, // Shaded mid spruce needle
  0x3a7a38, // Sunlit outer whorl bough green
  0x62a33e, // Sunlit tender golden-green drooping pine tip
];

// Verdant Sunlit Broadleaf Oak & Riverbank Weeping Willow Palettes (Top Golden-Green -> Bottom Deep Jade)
const VERDANT_BROADLEAF_5LAYER = [
  0x163f2a, // Under-crown deep emerald-jade shade
  0x235933, // Lower-mid forest viridian
  0x397a38, // Mid-crown lush verdant leaf
  0x5ca03c, // Upper sunlit tender green
  0x88c446, // Sunlit golden-green crown crest
];

const WILLOW_FROND_PALETTE = [
  0x1d4f33, // Deep riverside emerald tip shade
  0x2f6e39, // Mid hanging willow curtain
  0x54963e, // Upper arching willow bough
  0x86c248, // Sunlit golden-green willow dome crest
];

const WET_WATERFALL_BASALT_PALETTE = [
  0x0e1619,
  0x131d21,
  0x172428,
  0x1b292a,
];

// Tudor Half-Timbered Architecture & Weathered Cedar Shingle Roof Palettes
const CEDAR_SHINGLE_PALETTE = [
  0x7a5b43, // Warm weathered cedar shingle
  0x684c36, // Mid umber-cedar course
  0x8c6b50, // Sunlit weathered shake
  0x543c2a, // Deep shadow cedar course
];
const TUDOR_STONE_BASE = [0x756c61, 0x877d70, 0x665e54, 0x94897c];
const TUDOR_LIME_PLASTER = [0xdfd3be, 0xd2c4ad, 0xe6dac6];
const DARK_OAK_TIMBER = 0x422b1b;
const WEATHERED_TIMBER = 0x684c36;
const WARM_OAK_PLANK = 0x7a5b43;

/* ============================================================================
 * High-Speed Direct-Stride 6-Face Greedy Mesher (Single-Word Key+AO Packing)
 * Matches VoxelMesherAndShaders.js vertex attributes, AO, & bounce bit-for-bit!
 * ========================================================================== */

const AO_CURVE = new Float32Array([1.0, 0.78, 0.56, 0.34]);

const FACE_BOUNCE = [
  [0.94, 0.92, 0.89], // +X
  [0.76, 0.79, 0.84], // -X
  [1.04, 1.03, 1.00], // +Y
  [0.58, 0.60, 0.64], // -Y
  [0.88, 0.88, 0.87], // +Z
  [0.73, 0.76, 0.81], // -Z
];

const FAST_FACE_DEFS = [
  { dAxis: 0, uAxis: 1, vAxis: 2, step: 1, planeOffset: 1, nx: 1, ny: 0, nz: 0 },
  { dAxis: 0, uAxis: 2, vAxis: 1, step: -1, planeOffset: 0, nx: -1, ny: 0, nz: 0 },
  { dAxis: 1, uAxis: 2, vAxis: 0, step: 1, planeOffset: 1, nx: 0, ny: 1, nz: 0 },
  { dAxis: 1, uAxis: 0, vAxis: 2, step: -1, planeOffset: 0, nx: 0, ny: -1, nz: 0 },
  { dAxis: 2, uAxis: 0, vAxis: 1, step: 1, planeOffset: 1, nx: 0, ny: 0, nz: 1 },
  { dAxis: 2, uAxis: 1, vAxis: 0, step: -1, planeOffset: 0, nx: 0, ny: 0, nz: -1 },
];

const SRGB_TO_LINEAR = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  SRGB_TO_LINEAR[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

class ReusableQuadBuffer {
  constructor(initialQuads = 24576) {
    this.quadCount = 0;
    this.capacityQuads = initialQuads;
    this.positions = new Float32Array(initialQuads * 12);
    this.normals = new Float32Array(initialQuads * 12);
    this.colors = new Float32Array(initialQuads * 12);
    this.uvs = new Float32Array(initialQuads * 8);
    this.metals = new Float32Array(initialQuads * 4);
    this.indices16 = new Uint16Array(Math.min(16383, initialQuads) * 6);
    this.indices32 = new Uint32Array(initialQuads * 6);
  }

  reset() {
    this.quadCount = 0;
  }

  _grow(minQuads) {
    let nextCap = this.capacityQuads * 2;
    while (nextCap < minQuads) nextCap *= 2;
    const resize = (Type, src, mult) => {
      const dst = new Type(nextCap * mult);
      dst.set(src);
      return dst;
    };
    this.positions = resize(Float32Array, this.positions, 12);
    this.normals = resize(Float32Array, this.normals, 12);
    this.colors = resize(Float32Array, this.colors, 12);
    this.uvs = resize(Float32Array, this.uvs, 8);
    this.metals = resize(Float32Array, this.metals, 4);
    this.indices32 = resize(Uint32Array, this.indices32, 6);
    if (this.indices16.length < 16383 * 6) {
      const dst16 = new Uint16Array(16383 * 6);
      dst16.set(this.indices16);
      this.indices16 = dst16;
    }
    this.capacityQuads = nextCap;
  }

  toBufferGeometry(bMinX = 0, bMinY = 0, bMinZ = 0, bMaxX = 1, bMaxY = 1, bMaxZ = 1) {
    const geom = new THREE.BufferGeometry();
    const vCount = this.quadCount * 4;
    const iCount = this.quadCount * 6;

    geom.setAttribute('position', new THREE.BufferAttribute(this.positions.slice(0, vCount * 3), 3));
    geom.setAttribute('normal', new THREE.BufferAttribute(this.normals.slice(0, vCount * 3), 3));
    geom.setAttribute('color', new THREE.BufferAttribute(this.colors.slice(0, vCount * 3), 3));
    geom.setAttribute('uv', new THREE.BufferAttribute(this.uvs.slice(0, vCount * 2), 2));
    geom.setAttribute('aMetal', new THREE.BufferAttribute(this.metals.slice(0, vCount), 1));

    if (this.quadCount <= 16383) {
      geom.setIndex(new THREE.BufferAttribute(this.indices16.slice(0, iCount), 1));
    } else {
      geom.setIndex(new THREE.BufferAttribute(this.indices32.slice(0, iCount), 1));
    }

    const minV = new THREE.Vector3(bMinX, bMinY, bMinZ);
    const maxV = new THREE.Vector3(bMaxX, bMaxY, bMaxZ);
    geom.boundingBox = new THREE.Box3(minV, maxV);
    const cx = (bMinX + bMaxX) * 0.5;
    const cy = (bMinY + bMaxY) * 0.5;
    const cz = (bMinZ + bMaxZ) * 0.5;
    geom.boundingSphere = new THREE.Sphere(
      new THREE.Vector3(cx, cy, cz),
      Math.hypot(bMaxX - cx, bMaxY - cy, bMaxZ - cz)
    );
    return geom;
  }

  toPureLayerData(bMinX = 0, bMinY = 0, bMinZ = 0, bMaxX = 1, bMaxY = 1, bMaxZ = 1, isEmissive = false) {
    const vCount = this.quadCount * 4;
    const iCount = this.quadCount * 6;
    const compCount = vCount * 3;
    const uvCount = vCount * 2;

    const positions = new Float32Array(compCount);
    for (let i = 0; i < compCount; i++) {
      const val = this.positions[i];
      positions[i] = val === 0 ? 0 : val;
    }

    const normals = new Int8Array(compCount);
    for (let i = 0; i < compCount; i++) {
      const nv = this.normals[i];
      normals[i] = nv > 0.5 ? 127 : nv < -0.5 ? -127 : 0;
    }

    const invScale = 255.0 / (isEmissive ? EMISSIVE_COLOR_QUANT_SCALE : SOLID_COLOR_QUANT_SCALE);
    const colors = new Uint8Array(compCount);
    for (let i = 0; i < compCount; i++) {
      const q = Math.round(this.colors[i] * invScale);
      colors[i] = q <= 0 ? 0 : q >= 255 ? 255 : q;
    }

    const uvs = new Float32Array(uvCount);
    for (let i = 0; i < uvCount; i++) {
      const uv = this.uvs[i];
      uvs[i] = uv === 0 ? 0 : uv;
    }

    const metals = new Uint8Array(vCount);
    for (let i = 0; i < vCount; i++) {
      metals[i] = this.metals[i] >= 0.5 ? 255 : 0;
    }

    const indices = new Uint32Array(iCount);
    if (this.quadCount <= 16383) {
      for (let i = 0; i < iCount; i++) {
        indices[i] = this.indices16[i];
      }
    } else {
      for (let i = 0; i < iCount; i++) {
        indices[i] = this.indices32[i];
      }
    }

    const bounds = new Float32Array([
      normalizeZero(bMinX),
      normalizeZero(bMinY),
      normalizeZero(bMinZ),
      normalizeZero(bMaxX),
      normalizeZero(bMaxY),
      normalizeZero(bMaxZ),
    ]);

    return {
      quadCount: this.quadCount,
      positions,
      normals,
      colors,
      uvs,
      metals,
      indices,
      bounds,
    };
  }
}

const SCRATCH_SOLID_BUF = new ReusableQuadBuffer(24576);
const SCRATCH_EMISSIVE_BUF = new ReusableQuadBuffer(2048);
let SCRATCH_MASK_CAP = 8192;
let SCRATCH_MASK_KEY = new Uint32Array(SCRATCH_MASK_CAP); // Packs nonZero | mat(2b) | R6 | G6 | B6 | ao(8b)
let SCRATCH_MASK_RGB = new Uint32Array(SCRATCH_MASK_CAP);
const SCRATCH_C0 = [0, 0, 0];
const SCRATCH_C1 = [0, 0, 0];
const SCRATCH_C2 = [0, 0, 0];
const SCRATCH_C3 = [0, 0, 0];

const SCRATCH_COL_MIN_Y = new Int16Array(64 * 64);
const SCRATCH_COL_MAX_Y = new Int16Array(64 * 64);
const MAX_CHUNK_VOXEL_SY = 416;
const SUBSEA_VOXEL_SY = 56; // Covers [-14.0m .. 0.0m] deep ocean seabed
const SUBSEA_BASE_Y_M = -14.0;
const SCRATCH_Y_HAS = new Uint8Array(MAX_CHUNK_VOXEL_SY);
const SLICE_BOUNDS = new Int32Array(5); // [exposedCount, minU, maxU, minV, maxV]
let _chunkActiveMinY = 0;
let _chunkActiveMaxY = 0;

let _ctxData = null;
let _ctxDimU = 0;
let _ctxDimV = 0;
let _ctxSU = 0;
let _ctxSV = 0;
let _ctxAirInBounds = false;

function computeColumnYSpans64(data, sy, yLo = 0, yHi = sy - 1) {
  SCRATCH_COL_MIN_Y.fill(sy);
  SCRATCH_COL_MAX_Y.fill(-1);
  SCRATCH_Y_HAS.fill(0, 0, sy);
  let activeMinY = sy;
  let activeMaxY = -1;
  const lo = yLo > 0 ? yLo : 0;
  const hi = yHi < sy - 1 ? yHi : (sy - 1);
  for (let y = lo; y <= hi; y++) {
    let yAny = 0;
    const yOff = y * 4096;
    for (let c = 0; c < 4096; c++) {
      if (data[yOff + c] !== 0) {
        yAny = 1;
        if (y < SCRATCH_COL_MIN_Y[c]) SCRATCH_COL_MIN_Y[c] = y;
        SCRATCH_COL_MAX_Y[c] = y;
      }
    }
    SCRATCH_Y_HAS[y] = yAny;
    if (yAny) {
      if (y < activeMinY) activeMinY = y;
      activeMaxY = y;
    }
  }
  if (activeMaxY < activeMinY) {
    _chunkActiveMinY = 0;
    _chunkActiveMaxY = 0;
  } else {
    _chunkActiveMinY = activeMinY;
    _chunkActiveMaxY = activeMaxY;
  }
}

function recordExposedFast(data, vox, aIdx, u, v, dimU, dimV, sU, sV, airInBounds) {
  let aoPacked = 0;
  if (airInBounds) {
    const uLast = dimU - 1;
    const vLast = dimV - 1;
    let nMinusU = 0, nPlusU = 0, nMinusV = 0, nPlusV = 0;
    let c00 = 0, c10 = 0, c11 = 0, c01 = 0;

    if (u > 0 && u < uLast && v > 0 && v < vLast) {
      const mU = data[aIdx - sU], pU = data[aIdx + sU], mV = data[aIdx - sV], pV = data[aIdx + sV];
      const q00 = data[aIdx - sU - sV], q10 = data[aIdx + sU - sV], q11 = data[aIdx + sU + sV], q01 = data[aIdx - sU + sV];
      if ((mU | pU | mV | pV | q00 | q10 | q11 | q01) !== 0) {
        nMinusU = mU !== 0 ? 1 : 0;
        nPlusU = pU !== 0 ? 1 : 0;
        nMinusV = mV !== 0 ? 1 : 0;
        nPlusV = pV !== 0 ? 1 : 0;
        c00 = q00 !== 0 ? 1 : 0;
        c10 = q10 !== 0 ? 1 : 0;
        c11 = q11 !== 0 ? 1 : 0;
        c01 = q01 !== 0 ? 1 : 0;
      }
    } else {
      const uGt0 = u > 0, uLtMax = u < uLast;
      const vGt0 = v > 0, vLtMax = v < vLast;
      if (uGt0) nMinusU = data[aIdx - sU] !== 0 ? 1 : 0;
      if (uLtMax) nPlusU = data[aIdx + sU] !== 0 ? 1 : 0;
      if (vGt0) nMinusV = data[aIdx - sV] !== 0 ? 1 : 0;
      if (vLtMax) nPlusV = data[aIdx + sV] !== 0 ? 1 : 0;
      if (uGt0 && vGt0) c00 = data[aIdx - sU - sV] !== 0 ? 1 : 0;
      if (uLtMax && vGt0) c10 = data[aIdx + sU - sV] !== 0 ? 1 : 0;
      if (uLtMax && vLtMax) c11 = data[aIdx + sU + sV] !== 0 ? 1 : 0;
      if (uGt0 && vLtMax) c01 = data[aIdx - sU + sV] !== 0 ? 1 : 0;
    }

    if ((nMinusU | nPlusU | nMinusV | nPlusV | c00 | c10 | c11 | c01) !== 0) {
      const ao00 = (nMinusU & nMinusV) ? 3 : (nMinusU + nMinusV + c00);
      const ao10 = (nPlusU & nMinusV) ? 3 : (nPlusU + nMinusV + c10);
      const ao11 = (nPlusU & nPlusV) ? 3 : (nPlusU + nPlusV + c11);
      const ao01 = (nMinusU & nPlusV) ? 3 : (nMinusU + nPlusV + c01);
      aoPacked = ao00 | (ao10 << 2) | (ao11 << 4) | (ao01 << 6);
    }
  }

  const matFlag = (vox >>> 24) & 0x03;
  const cell = v * dimU + u;
  SCRATCH_MASK_KEY[cell] =
    (0x40000000 |
      (matFlag << 28) |
      (((vox >>> 18) & 0x3f) << 22) |
      (((vox >>> 10) & 0x3f) << 16) |
      (((vox >>> 2) & 0x3f) << 10) |
      aoPacked) >>> 0;
  SCRATCH_MASK_RGB[cell] = vox;

  SLICE_BOUNDS[0]++;
  if (u < SLICE_BOUNDS[1]) SLICE_BOUNDS[1] = u;
  if (u > SLICE_BOUNDS[2]) SLICE_BOUNDS[2] = u;
  if (v < SLICE_BOUNDS[3]) SLICE_BOUNDS[3] = v;
  if (v > SLICE_BOUNDS[4]) SLICE_BOUNDS[4] = v;
}

function populateGenericSlice(data, dBase, airStep, dimU, dimV, sU, sV, airInBounds) {
  SLICE_BOUNDS[0] = 0; SLICE_BOUNDS[1] = dimU; SLICE_BOUNDS[2] = -1; SLICE_BOUNDS[3] = dimV; SLICE_BOUNDS[4] = -1;

  for (let v = 0; v < dimV; v++) {
    let idx = dBase + v * sV;
    for (let u = 0; u < dimU; u++, idx += sU) {
      const vox = data[idx];
      if (vox === 0) continue;
      const aIdx = idx + airStep;
      if (airInBounds && data[aIdx] !== 0) continue;
      recordExposedFast(data, vox, aIdx, u, v, dimU, dimV, sU, sV, airInBounds);
    }
  }
}

function populateChunk64SliceX(data, uIsY, d, airStep, dimU, dimV, sU, sV, airInBounds) {
  SLICE_BOUNDS[0] = 0; SLICE_BOUNDS[1] = dimU; SLICE_BOUNDS[2] = -1; SLICE_BOUNDS[3] = dimV; SLICE_BOUNDS[4] = -1;

  for (let z = 0; z < 64; z++) {
    const c = (z << 6) + d;
    const minY = SCRATCH_COL_MIN_Y[c];
    const maxY = SCRATCH_COL_MAX_Y[c];
    if (maxY < minY) continue;
    let idx = (minY << 12) + c;
    for (let y = minY; y <= maxY; y++, idx += 4096) {
      const vox = data[idx];
      if (vox === 0) continue;
      const aIdx = idx + airStep;
      if (airInBounds && data[aIdx] !== 0) continue;
      if (uIsY) recordExposedFast(data, vox, aIdx, y, z, dimU, dimV, sU, sV, airInBounds);
      else recordExposedFast(data, vox, aIdx, z, y, dimU, dimV, sU, sV, airInBounds);
    }
  }
}

function populateChunk64SliceZ(data, vIsY, d, airStep, dimU, dimV, sU, sV, airInBounds) {
  SLICE_BOUNDS[0] = 0; SLICE_BOUNDS[1] = dimU; SLICE_BOUNDS[2] = -1; SLICE_BOUNDS[3] = dimV; SLICE_BOUNDS[4] = -1;
  const zRow = d << 6;

  for (let x = 0; x < 64; x++) {
    const c = zRow + x;
    const minY = SCRATCH_COL_MIN_Y[c];
    const maxY = SCRATCH_COL_MAX_Y[c];
    if (maxY < minY) continue;
    let idx = (minY << 12) + c;
    for (let y = minY; y <= maxY; y++, idx += 4096) {
      const vox = data[idx];
      if (vox === 0) continue;
      const aIdx = idx + airStep;
      if (airInBounds && data[aIdx] !== 0) continue;
      if (vIsY) recordExposedFast(data, vox, aIdx, x, y, dimU, dimV, sU, sV, airInBounds);
      else recordExposedFast(data, vox, aIdx, y, x, dimU, dimV, sU, sV, airInBounds);
    }
  }
}

function populateChunk64SliceY(data, uIsZ, d, airStep, dimU, dimV, sU, sV, airInBounds) {
  SLICE_BOUNDS[0] = 0; SLICE_BOUNDS[1] = dimU; SLICE_BOUNDS[2] = -1; SLICE_BOUNDS[3] = dimV; SLICE_BOUNDS[4] = -1;
  if (!SCRATCH_Y_HAS[d]) return;
  const yBase = d << 12;

  for (let c = 0; c < 4096; c++) {
    const idx = yBase + c;
    const vox = data[idx];
    if (vox === 0) continue;
    const aIdx = idx + airStep;
    if (airInBounds && data[aIdx] !== 0) continue;
    const x = c & 63;
    const z = c >>> 6;
    if (uIsZ) recordExposedFast(data, vox, aIdx, z, x, dimU, dimV, sU, sV, airInBounds);
    else recordExposedFast(data, vox, aIdx, x, z, dimU, dimV, sU, sV, airInBounds);
  }
}

function emitGreedyQuadsForSlice(
  dimU, dAxis, uAxis, vAxis, planeCoord, voxelSize,
  offX, offY, offZ, nx, ny, nz, bR, bG, bB
) {
  const maskKey = SCRATCH_MASK_KEY;
  const maskRGB = SCRATCH_MASK_RGB;
  const p0 = SCRATCH_C0;
  const p1 = SCRATCH_C1;
  const p2 = SCRATCH_C2;
  const p3 = SCRATCH_C3;
  const offD = dAxis === 0 ? offX : (dAxis === 1 ? offY : offZ);
  const planeWorld = planeCoord + offD;
  p0[dAxis] = planeWorld;
  p1[dAxis] = planeWorld;
  p2[dAxis] = planeWorld;
  p3[dAxis] = planeWorld;
  const offU = uAxis === 0 ? offX : (uAxis === 1 ? offY : offZ);
  const offV = vAxis === 0 ? offX : (vAxis === 1 ? offY : offZ);

  const uStart = SLICE_BOUNDS[1];
  const uLimit = SLICE_BOUNDS[2] + 1;
  const vStart = SLICE_BOUNDS[3];
  const vLimit = SLICE_BOUNDS[4] + 1;

  for (let v = vStart; v < vLimit; v++) {
    const rowBase = v * dimU;
    for (let u = uStart; u < uLimit; ) {
      const cell = rowBase + u;
      const key = maskKey[cell];
      if (key === 0) {
        u++;
        continue;
      }

      const aoPacked = key & 0xff;
      const rawVox = maskRGB[cell];

      let w = 1;
      while (u + w < uLimit && maskKey[cell + w] === key) {
        w++;
      }

      let h = 1;
      while (v + h < vLimit) {
        const nextRow = (v + h) * dimU + u;
        let rowMatches = true;
        for (let ku = 0; ku < w; ku++) {
          if (maskKey[nextRow + ku] !== key) {
            rowMatches = false;
            break;
          }
        }
        if (!rowMatches) break;
        h++;
      }

      for (let dh = 0; dh < h; dh++) {
        const rOff = (v + dh) * dimU + u;
        for (let dw = 0; dw < w; dw++) {
          maskKey[rOff + dw] = 0;
        }
      }

      const wWorld = w * voxelSize;
      const hWorld = h * voxelSize;
      const u0 = u * voxelSize + offU;
      const u1 = u0 + wWorld;
      const v0 = v * voxelSize + offV;
      const v1 = v0 + hWorld;

      p0[uAxis] = u0; p0[vAxis] = v0;
      p1[uAxis] = u1; p1[vAxis] = v0;
      p2[uAxis] = u1; p2[vAxis] = v1;
      p3[uAxis] = u0; p3[vAxis] = v1;

      const matFlag = (rawVox >>> 24) & 0x03;
      const rLin = SRGB_TO_LINEAR[(rawVox >>> 16) & 0xff];
      const gLin = SRGB_TO_LINEAR[(rawVox >>> 8) & 0xff];
      const bLin = SRGB_TO_LINEAR[rawVox & 0xff];

      const ao00 = AO_CURVE[aoPacked & 0x03];
      const ao10 = AO_CURVE[(aoPacked >>> 2) & 0x03];
      const ao11 = AO_CURVE[(aoPacked >>> 4) & 0x03];
      const ao01 = AO_CURVE[(aoPacked >>> 6) & 0x03];

      const isEmissive = matFlag === MAT_EMISSIVE;
      const buf = isEmissive ? SCRATCH_EMISSIVE_BUF : SCRATCH_SOLID_BUF;
      const q = buf.quadCount;
      if (q + 1 > buf.capacityQuads) buf._grow(q + 1);

      const vBase = q * 4;
      const pOff = q * 12;
      const uvOff = q * 8;
      const iOff = q * 6;
      const pos = buf.positions;
      const nrm = buf.normals;
      const col = buf.colors;
      const uvs = buf.uvs;
      const met = buf.metals;

      pos[pOff] = p0[0];     pos[pOff + 1] = p0[1];  pos[pOff + 2] = p0[2];
      pos[pOff + 3] = p1[0]; pos[pOff + 4] = p1[1];  pos[pOff + 5] = p1[2];
      pos[pOff + 6] = p2[0]; pos[pOff + 7] = p2[1];  pos[pOff + 8] = p2[2];
      pos[pOff + 9] = p3[0]; pos[pOff + 10] = p3[1]; pos[pOff + 11] = p3[2];

      nrm[pOff] = nx;     nrm[pOff + 1] = ny;  nrm[pOff + 2] = nz;
      nrm[pOff + 3] = nx; nrm[pOff + 4] = ny;  nrm[pOff + 5] = nz;
      nrm[pOff + 6] = nx; nrm[pOff + 7] = ny;  nrm[pOff + 8] = nz;
      nrm[pOff + 9] = nx; nrm[pOff + 10] = ny; nrm[pOff + 11] = nz;

      const metalVal = matFlag === MAT_METAL ? 1.0 : 0.0;
      met[vBase] = metalVal; met[vBase + 1] = metalVal; met[vBase + 2] = metalVal; met[vBase + 3] = metalVal;

      const baseR = isEmissive ? rLin * 1.28 : rLin * bR;
      const baseG = isEmissive ? gLin * 1.24 : gLin * bG;
      const baseB = isEmissive ? bLin * 1.16 : bLin * bB;
      const f00 = isEmissive ? 0.84 + 0.16 * ao00 : ao00;
      const f10 = isEmissive ? 0.84 + 0.16 * ao10 : ao10;
      const f11 = isEmissive ? 0.84 + 0.16 * ao11 : ao11;
      const f01 = isEmissive ? 0.84 + 0.16 * ao01 : ao01;

      col[pOff] = baseR * f00;     col[pOff + 1] = baseG * f00;  col[pOff + 2] = baseB * f00;
      col[pOff + 3] = baseR * f10; col[pOff + 4] = baseG * f10;  col[pOff + 5] = baseB * f10;
      col[pOff + 6] = baseR * f11; col[pOff + 7] = baseG * f11;  col[pOff + 8] = baseB * f11;
      col[pOff + 9] = baseR * f01; col[pOff + 10] = baseG * f01; col[pOff + 11] = baseB * f01;

      uvs[uvOff] = 0;          uvs[uvOff + 1] = 0;
      uvs[uvOff + 2] = wWorld; uvs[uvOff + 3] = 0;
      uvs[uvOff + 4] = wWorld; uvs[uvOff + 5] = hWorld;
      uvs[uvOff + 6] = 0;      uvs[uvOff + 7] = hWorld;

      const flip = ao00 + ao11 < ao10 + ao01;
      const i0 = vBase, i1 = vBase + 1, i2 = flip ? vBase + 3 : vBase + 2;
      const i3 = flip ? vBase + 1 : vBase, i4 = vBase + 2, i5 = vBase + 3;

      if (q < 16383) {
        const idx16 = buf.indices16;
        idx16[iOff] = i0; idx16[iOff + 1] = i1; idx16[iOff + 2] = i2;
        idx16[iOff + 3] = i3; idx16[iOff + 4] = i4; idx16[iOff + 5] = i5;
      } else {
        const idx32 = buf.indices32;
        if (q === 16383) {
          const idx16 = buf.indices16;
          for (let k = 0; k < 16383 * 6; k++) idx32[k] = idx16[k];
        }
        idx32[iOff] = i0; idx32[iOff + 1] = i1; idx32[iOff + 2] = i2;
        idx32[iOff + 3] = i3; idx32[iOff + 4] = i4; idx32[iOff + 5] = i5;
      }

      buf.quadCount = q + 1;
      u += w;
    }
  }
}

function fastBuildGreedyGeometry(volume, voxelSize = TERRAIN_VOXEL_SIZE, originOffset = { x: 0, y: 0, z: 0 }, yLoHint = 0, yHiHint = -1) {
  const sx = volume.sx;
  const sy = volume.sy;
  const sz = volume.sz;
  const data = volume.data;

  const offX = originOffset?.x ?? 0;
  const offY = originOffset?.y ?? 0;
  const offZ = originOffset?.z ?? 0;

  const maxSlice = Math.max(sx * sy, sy * sz, sx * sz);
  if (maxSlice > SCRATCH_MASK_CAP) {
    SCRATCH_MASK_CAP = maxSlice * 2;
    SCRATCH_MASK_KEY = new Uint32Array(SCRATCH_MASK_CAP);
    SCRATCH_MASK_RGB = new Uint32Array(SCRATCH_MASK_CAP);
  }

  const isChunk64 = sx === 64 && sz === 64 && sy <= MAX_CHUNK_VOXEL_SY;
  if (isChunk64) {
    computeColumnYSpans64(data, sy, yLoHint, yHiHint >= 0 ? yHiHint : (sy - 1));
  }

  _ctxData = data;
  SCRATCH_SOLID_BUF.reset();
  SCRATCH_EMISSIVE_BUF.reset();
  let rawExposedFaces = 0;

  for (let f = 0; f < 6; f++) {
    const face = FAST_FACE_DEFS[f];
    const dAxis = face.dAxis;
    const uAxis = face.uAxis;
    const vAxis = face.vAxis;
    const step = face.step;
    const planeOffset = face.planeOffset;
    const bounce = FACE_BOUNCE[f];
    const bR = bounce[0], bG = bounce[1], bB = bounce[2];

    const dimD = dAxis === 0 ? sx : (dAxis === 1 ? sy : sz);
    const dimU = uAxis === 0 ? sx : (uAxis === 1 ? sy : sz);
    const dimV = vAxis === 0 ? sx : (vAxis === 1 ? sy : sz);
    const sD = dAxis === 0 ? 1 : (dAxis === 1 ? volume.strideY : volume.strideZ);
    const airStep = step * sD;

    const sU = uAxis === 0 ? 1 : (uAxis === 1 ? volume.strideY : volume.strideZ);
    const sV = vAxis === 0 ? 1 : (vAxis === 1 ? volume.strideY : volume.strideZ);

    const dStart = (isChunk64 && dAxis === 1) ? _chunkActiveMinY : 0;
    const dEnd = (isChunk64 && dAxis === 1) ? (_chunkActiveMaxY + 1) : dimD;

    for (let d = dStart; d < dEnd; d++) {
      const airD = d + step;
      const airInBounds = airD >= 0 && airD < dimD;

      if (isChunk64) {
        if (f < 2) populateChunk64SliceX(data, f === 0, d, airStep, dimU, dimV, sU, sV, airInBounds);
        else if (f < 4) populateChunk64SliceY(data, f === 2, d, airStep, dimU, dimV, sU, sV, airInBounds);
        else populateChunk64SliceZ(data, f === 4, d, airStep, dimU, dimV, sU, sV, airInBounds);
      } else {
        populateGenericSlice(data, d * sD, airStep, dimU, dimV, sU, sV, airInBounds);
      }

      const sliceExposed = SLICE_BOUNDS[0];
      if (sliceExposed === 0) continue;
      rawExposedFaces += sliceExposed;

      emitGreedyQuadsForSlice(
        dimU, dAxis, uAxis, vAxis, (d + planeOffset) * voxelSize, voxelSize,
        offX, offY, offZ, face.nx, face.ny, face.nz, bR, bG, bB
      );
    }
  }

  _ctxData = null;

  const bMinY = isChunk64 ? offY + _chunkActiveMinY * voxelSize : offY;
  const bMaxX = offX + sx * voxelSize;
  const bMaxY = isChunk64 ? offY + (_chunkActiveMaxY + 1) * voxelSize : offY + sy * voxelSize;
  const bMaxZ = offZ + sz * voxelSize;
  const solidQuads = SCRATCH_SOLID_BUF.quadCount;
  const emissiveQuads = SCRATCH_EMISSIVE_BUF.quadCount;
  const hasEmissive = emissiveQuads > 0;
  const totalMerged = solidQuads + emissiveQuads;

  if (_greedyPureDataOutputMode) {
    const solidLayer = SCRATCH_SOLID_BUF.toPureLayerData(offX, bMinY, offZ, bMaxX, bMaxY, bMaxZ, false);
    const emissiveLayer = hasEmissive
      ? SCRATCH_EMISSIVE_BUF.toPureLayerData(offX, bMinY, offZ, bMaxX, bMaxY, bMaxZ, true)
      : null;
    return {
      solidLayer,
      emissiveLayer,
      hasEmissive,
      stats: {
        solidQuads,
        emissiveQuads,
        rawExposedFaces,
        reductionRatio: rawExposedFaces > 0 ? 1 - totalMerged / rawExposedFaces : 0,
      },
    };
  }

  const geometry = SCRATCH_SOLID_BUF.toBufferGeometry(offX, bMinY, offZ, bMaxX, bMaxY, bMaxZ);
  const emissiveGeometry = hasEmissive
    ? SCRATCH_EMISSIVE_BUF.toBufferGeometry(offX, bMinY, offZ, bMaxX, bMaxY, bMaxZ)
    : undefined;

  return {
    geometry,
    emissiveGeometry,
    hasEmissive,
    stats: {
      solidQuads,
      emissiveQuads,
      rawExposedFaces,
      reductionRatio: rawExposedFaces > 0 ? 1 - totalMerged / rawExposedFaces : 0,
    },
  };
}

let _greedyPureDataOutputMode = false;

function fastBuildGreedyLayerData(volume, voxelSize = TERRAIN_VOXEL_SIZE, originOffset = { x: 0, y: 0, z: 0 }, yLoHint = 0, yHiHint = -1) {
  _greedyPureDataOutputMode = true;
  try {
    return fastBuildGreedyGeometry(volume, voxelSize, originOffset, yLoHint, yHiHint);
  } finally {
    _greedyPureDataOutputMode = false;
  }
}

const HEADLESS_BUILTIN_FOLIAGE_EXCLUSION_ZONES = Object.freeze([
  { id: 'homestead_sunnybend_farm', minX: -33.6, minZ: 6.4, maxX: -12.0, maxZ: 22.6, pad: 0.8 },
  { id: 'homestead_goldensheaf_outskirts', minX: 98.0, minZ: 181.5, maxX: 119.0, maxZ: 197.5, pad: 0.8 },
  { id: 'guild_booth_mill_west_and_cauldron', minX: -14.2, minZ: 5.8, maxX: -7.4, maxZ: 12.6, pad: 0.5 },
  { id: 'guild_booth_mill_east_inn_plaza', minX: 10.4, minZ: -0.6, maxX: 16.6, maxZ: 5.6, pad: 0.5 },
  { id: 'guild_booth_ravencrown_default', minX: 156.5, minZ: -95.5, maxX: 164.5, maxZ: -87.5, pad: 0.5 },
  { id: 'guild_counter_ravencrown_default', minX: 153.5, minZ: -102.5, maxX: 162.5, maxZ: -93.5, pad: 0.5 },
  { id: 'guild_hall_mill_gorge_branch_forecourt', minX: 17.8, minZ: 18.4, maxX: 34.2, maxZ: 35.0, pad: 0.8 },
  { id: 'guild_hall_silverwatch_citadel_forecourt', minX: 181.8, minZ: 137.4, maxX: 198.2, maxZ: 154.0, pad: 0.8 },
  { id: 'waystation_mill_gorge_forecourt', minX: -30.5, minZ: 22.8, maxX: -18.5, maxZ: 33.4, pad: 0.8 },
  { id: 'waystation_ravencrown_south_forecourt', minX: 145.0, minZ: -52.8, maxX: 157.0, maxZ: -41.6, pad: 0.8 },
  { id: 'waystation_copperanvil_depot_forecourt', minX: -278.0, minZ: -180.8, maxX: -266.0, maxZ: -169.6, pad: 0.8 },
  { id: 'waystation_greyhaven_wharf_forecourt', minX: -58.0, minZ: 251.2, maxX: -46.0, maxZ: 262.4, pad: 0.8 },
  { id: 'waystation_emerald_sylvan_forecourt', minX: -262.0, minZ: 43.2, maxX: -250.0, maxZ: 54.4, pad: 0.8 },
  { id: 'waystation_silverwatch_commissary_forecourt', minX: 134.0, minZ: 151.2, maxX: 146.0, maxZ: 162.4, pad: 0.8 },
  { id: 'waystation_windmill_granary_forecourt', minX: 76.0, minZ: -32.8, maxX: 88.0, maxZ: -21.6, pad: 0.8 },
  { id: 'waystation_ironthorn_toll_forecourt', minX: 98.0, minZ: 23.2, maxX: 110.0, maxZ: 34.4, pad: 0.8 },
  { id: 'mill_stone_arch_bridge_and_approaches', minX: -14.0, minZ: 1.5, maxX: 14.0, maxZ: 7.5, pad: 0.5 },
  { id: 'mill_upper_plank_bridge_and_steps', minX: -14.0, minZ: -15.6, maxX: 14.0, maxZ: -9.8, pad: 0.5 },
  { id: 'mill_inn_north_carved_stairs', minX: 19.2, minZ: -13.8, maxX: 24.0, maxZ: -9.0, pad: 0.4 },
  { id: 'mill_west_terrace_stairs', minX: -11.8, minZ: -3.0, maxX: -8.0, maxZ: 12.2, pad: 0.4 },
  { id: 'mill_blacksmith_and_flume', minX: -22.5, minZ: -16.8, maxX: -4.8, maxZ: -0.8, pad: 0.6 },
  { id: 'mill_upper_watchtower_ruin', minX: -22.8, minZ: -24.8, maxX: -12.2, maxZ: -14.8, pad: 0.5 },
  { id: 'mill_oak_barrel_inn_compound', minX: 7.4, minZ: -10.4, maxX: 28.5, maxZ: 10.6, pad: 0.6 },
  { id: 'gate_mill_gorge_starter_rift', minX: -20.2, minZ: -19.2, maxX: -12.8, maxZ: -11.8, pad: 0.6 },
  { id: 'gate_goblin_outpost_warren', minX: -112.0, minZ: -88.0, maxX: -104.0, maxZ: -80.0, pad: 0.6 },
  { id: 'gate_emerald_grove_root_sanctum', minX: 238.0, minZ: 40.0, maxX: 246.0, maxZ: 48.0, pad: 0.6 },
  { id: 'gate_myconid_spore_catacomb', minX: -70.2, minZ: 231.8, maxX: -61.8, maxZ: 240.2, pad: 0.6 },
  { id: 'gate_sunken_abbey_bell_vault', minX: -162.2, minZ: 113.8, maxX: -153.8, maxZ: 122.2, pad: 0.6 },
  { id: 'gate_high_town_undercity', minX: 181.8, minZ: -96.2, maxX: 190.2, maxZ: -87.8, pad: 0.6 },
  { id: 'gate_blackwake_abyssal_siphon', minX: -282.2, minZ: 141.8, maxX: -273.8, maxZ: 150.2, pad: 0.6 },
  { id: 'gate_copperanvil_deep_furnace', minX: -222.5, minZ: -198.5, maxX: -213.5, maxZ: -189.5, pad: 0.6 },
  { id: 'gate_silverwatch_trial_keep', minX: 159.5, minZ: 147.5, maxX: 168.5, maxZ: 156.5, pad: 0.6 },
  { id: 'gate_frostridge_mirror_glacier', minX: 171.5, minZ: -290.5, maxX: 180.5, maxZ: -281.5, pad: 0.6 },
  { id: 'gate_starfall_floating_aincrad', minX: 259.0, minZ: -201.0, maxX: 269.0, maxZ: -191.0, pad: 0.6 },
  { id: 'gate_abyss_cinder_aincrad_citadel', minX: -23.0, minZ: -311.0, maxX: -13.0, maxZ: -301.0, pad: 0.6 },
]);

function extractTerrainSupportGrids64(volume, minWrittenY, maxWrittenY, hasSubseaVoxels, subseaData, gridSamples, gridDim = 66) {
  const topVyGrid = new Int16Array(CHUNK_COLUMN_COUNT);
  topVyGrid.fill(-32768);

  if (hasSubseaVoxels && subseaData) {
    for (let svy = 0; svy < SUBSEA_VOXEL_SY; svy++) {
      const yOff = svy << 12;
      const worldVy = svy - SUBSEA_VOXEL_SY;
      for (let c = 0; c < CHUNK_COLUMN_COUNT; c++) {
        if (subseaData[yOff + c] !== 0) {
          topVyGrid[c] = worldVy;
        }
      }
    }
  }

  const vData = volume.data;
  const loY = Math.max(0, minWrittenY <= maxWrittenY ? minWrittenY : 0);
  const hiY = Math.min(volume.sy - 1, maxWrittenY >= 0 ? maxWrittenY : 0);
  for (let vy = loY; vy <= hiY; vy++) {
    const yOff = vy << 12;
    for (let c = 0; c < CHUNK_COLUMN_COUNT; c++) {
      if (vData[yOff + c] !== 0) {
        topVyGrid[c] = vy;
      }
    }
  }

  const isTyped = Boolean(gridSamples && gridSamples.isTypedGrid);
  const renderedSurfaceY = new Float32Array(CHUNK_COLUMN_COUNT);
  const surfaceHeight = new Int16Array(CHUNK_COLUMN_COUNT);

  for (let c = 0; c < CHUNK_COLUMN_COUNT; c++) {
    let tvy = topVyGrid[c];
    if (tvy === -32768) {
      const lx = c & 63;
      const lz = c >>> 6;
      const gk = (lz + 1) * gridDim + (lx + 1);
      const rawH = isTyped ? gridSamples.heights[gk] : (gridSamples?.[gk]?.height ?? 0);
      tvy = Math.floor(rawH / TERRAIN_VOXEL_SIZE);
      topVyGrid[c] = tvy;
    }
    const surfY = normalizeZero((tvy + 1) * TERRAIN_VOXEL_SIZE);
    renderedSurfaceY[c] = surfY;
    const cm = Math.round(surfY * 100.0);
    surfaceHeight[c] = cm < -32767 ? -32767 : cm > 32767 ? 32767 : cm;
  }

  return {
    topVyGrid,
    renderedSurfaceY,
    surfaceHeight,
  };
}

function packChunkOccupancyBitset64(volume, maxWrittenY) {
  const occSy = Math.max(1, Math.min(volume.sy, (maxWrittenY >= 0 ? maxWrittenY : 0) + 1));
  const totalVoxels = occSy * CHUNK_COLUMN_COUNT;
  const occupancy = new Uint8Array(totalVoxels >>> 3);
  const vData = volume.data;
  for (let vy = 0; vy < occSy; vy++) {
    const yOff = vy << 12;
    for (let c = 0; c < CHUNK_COLUMN_COUNT; c++) {
      if (vData[yOff + c] !== 0) {
        const bitIdx = yOff + c;
        occupancy[bitIdx >>> 3] |= (1 << (bitIdx & 7));
      }
    }
  }
  return { occupancy, occupancySy: occSy };
}

function packChunkInstanceTransforms(baseWx, baseWz, stampedTrees, stampedDebris) {
  const treeCount = Array.isArray(stampedTrees) ? stampedTrees.length : 0;
  const debrisCount = Array.isArray(stampedDebris) ? stampedDebris.length : 0;
  const total = treeCount + debrisCount;
  if (total === 0) {
    return new Float32Array(0);
  }
  const out = new Float32Array(total * 16);
  let cursor = 0;

  const writeTransform = (lx, ly, lz, scale, yawRad) => {
    const c = normalizeZero(Math.cos(yawRad) * scale);
    const s = normalizeZero(Math.sin(yawRad) * scale);
    const sc = normalizeZero(scale);
    out[cursor] = c;
    out[cursor + 1] = 0;
    out[cursor + 2] = -s;
    out[cursor + 3] = 0;
    out[cursor + 4] = 0;
    out[cursor + 5] = sc;
    out[cursor + 6] = 0;
    out[cursor + 7] = 0;
    out[cursor + 8] = s;
    out[cursor + 9] = 0;
    out[cursor + 10] = c;
    out[cursor + 11] = 0;
    out[cursor + 12] = normalizeZero(lx);
    out[cursor + 13] = normalizeZero(ly);
    out[cursor + 14] = normalizeZero(lz);
    out[cursor + 15] = 1;
    cursor += 16;
  };

  for (let i = 0; i < treeCount; i++) {
    const t = stampedTrees[i];
    const lx = (Number(t.wx) || baseWx) - baseWx;
    const ly = Number(t.baseY) || 0;
    const lz = (Number(t.wz) || baseWz) - baseWz;
    const sc = Number(t.scale) || 1.0;
    const yaw = ((Number(t.seed) || 0) % 360) * (Math.PI / 180.0);
    writeTransform(lx, ly, lz, sc, yaw);
  }
  for (let i = 0; i < debrisCount; i++) {
    const d = stampedDebris[i];
    const lx = (Number(d.wx) || baseWx) - baseWx;
    const ly = Number(d.baseY) || 0;
    const lz = (Number(d.wz) || baseWz) - baseWz;
    const yaw = Number(d.yawRad) || 0;
    writeTransform(lx, ly, lz, 1.0, yaw);
  }
  return out;
}

function downsampleVolumeForLod(srcVolume, maxWrittenY, stepFactor) {
  const step = stepFactor === 4 ? 4 : 2;
  const dsx = 64 / step;
  const dsz = 64 / step;
  const srcSy = Math.max(step, Math.min(srcVolume.sy, (maxWrittenY >= 0 ? maxWrittenY : 0) + step));
  const dsy = Math.max(4, Math.ceil(srcSy / step));
  const dstVol = new MicroVoxelVolume(dsx, dsy, dsz);
  const srcData = srcVolume.data;

  for (let dy = 0; dy < dsy; dy++) {
    const sy0 = dy * step;
    const sy1 = Math.min(srcVolume.sy - 1, sy0 + step - 1);
    for (let dz = 0; dz < dsz; dz++) {
      const sz0 = dz * step;
      for (let dx = 0; dx < dsx; dx++) {
        const sx0 = dx * step;
        let chosen = 0;
        for (let y = sy1; y >= sy0 && chosen === 0; y--) {
          const yOff = y << 12;
          for (let z = sz0; z < sz0 + step && chosen === 0; z++) {
            const rowOff = yOff + (z << 6);
            for (let x = sx0; x < sx0 + step; x++) {
              const vox = srcData[rowOff + x];
              if (vox !== 0) {
                chosen = vox;
                break;
              }
            }
          }
        }
        if (chosen !== 0) {
          dstVol.data[dy * dstVol.strideY + dz * dstVol.strideZ + dx] = chosen;
        }
      }
    }
  }
  return dstVol;
}

/* ============================================================================
 * Fast Spatial Hash, Continuous Value Noise & Tight Volume Meshing Helpers
 * ========================================================================== */

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hash3i(x, y, z) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function hash2f(ix, iz, salt) {
  let h = (Math.imul(ix | 0, 374761393) ^ Math.imul(iz | 0, 668265263) ^ Math.imul(salt | 0, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) & 0xffff) * (1.0 / 65535.0);
}

function smoothLatticeNoise2D(wvx, wvz, shiftBits, salt) {
  const mask = (1 << shiftBits) - 1;
  const inv = 1.0 / (1 << shiftBits);
  const gx = wvx >> shiftBits;
  const gz = wvz >> shiftBits;
  const tx = (wvx & mask) * inv;
  const tz = (wvz & mask) * inv;
  const sx = tx * tx * (3.0 - 2.0 * tx);
  const sz = tz * tz * (3.0 - 2.0 * tz);

  const v00 = hash2f(gx, gz, salt);
  const v10 = hash2f(gx + 1, gz, salt);
  const v01 = hash2f(gx, gz + 1, salt);
  const v11 = hash2f(gx + 1, gz + 1, salt);

  const a = v00 + (v10 - v00) * sx;
  const b = v01 + (v11 - v01) * sx;
  return a + (b - a) * sz;
}

function lerpRgbHex(c0, c1, t) {
  const f = t <= 0.0 ? 0.0 : (t >= 1.0 ? 1.0 : t);
  const r0 = (c0 >>> 16) & 0xff, g0 = (c0 >>> 8) & 0xff, b0 = c0 & 0xff;
  const r1 = (c1 >>> 16) & 0xff, g1 = (c1 >>> 8) & 0xff, b1 = c1 & 0xff;
  const r = (r0 + (r1 - r0) * f + 0.5) | 0;
  const g = (g0 + (g1 - g0) * f + 0.5) | 0;
  const b = (b0 + (b1 - b0) * f + 0.5) | 0;
  return (r << 16) | (g << 8) | b;
}

function scaleRgbHex(c, factor) {
  const r = clamp((((c >>> 16) & 0xff) * factor + 0.5) | 0, 0, 255);
  const g = clamp((((c >>> 8) & 0xff) * factor + 0.5) | 0, 0, 255);
  const b = clamp(((c & 0xff) * factor + 0.5) | 0, 0, 255);
  return (r << 16) | (g << 8) | b;
}

function smoothstep01(e0, e1, x) {
  if (x <= e0) return 0.0;
  if (x >= e1) return 1.0;
  const t = (x - e0) / (e1 - e0);
  return t * t * (3.0 - 2.0 * t);
}

const SCRATCH_SUPER_NOISE_64 = new Float32Array(5 * 5);
const SCRATCH_MACRO_NOISE_64 = new Float32Array(9 * 9);
const SCRATCH_HUMUS_NOISE_64 = new Float32Array(9 * 9);
const SCRATCH_MID_NOISE_64 = new Float32Array(33 * 33);
const SCRATCH_MEADOW_COL_64 = new Uint32Array(64 * 64);
const SCRATCH_MEADOW_TOPVY_64 = new Int16Array(64 * 64);

const SMOOTH_16 = new Float32Array(16);
for (let i = 0; i < 16; i++) {
  const t = i * 0.0625;
  SMOOTH_16[i] = t * t * (3.0 - 2.0 * t);
}
const SMOOTH_8 = new Float32Array(8);
for (let i = 0; i < 8; i++) {
  const t = i * 0.125;
  SMOOTH_8[i] = t * t * (3.0 - 2.0 * t);
}

function precomputeChunkMeadowLattices(vxBase, vzBase) {
  const sx0 = vxBase >> 4;
  const sz0 = vzBase >> 4;
  for (let dz = 0; dz < 5; dz++) {
    const sz = sz0 + dz;
    const row = dz * 5;
    for (let dx = 0; dx < 5; dx++) {
      SCRATCH_SUPER_NOISE_64[row + dx] = hash2f(sx0 + dx, sz, 59);
    }
  }
  const gx0 = vxBase >> 3;
  const gz0 = vzBase >> 3;
  for (let dz = 0; dz < 9; dz++) {
    const gz = gz0 + dz;
    const row = dz * 9;
    for (let dx = 0; dx < 9; dx++) {
      SCRATCH_MACRO_NOISE_64[row + dx] = hash2f(gx0 + dx, gz, 101);
      SCRATCH_HUMUS_NOISE_64[row + dx] = hash2f(gx0 + dx, gz, 313);
    }
  }
  const mx0 = vxBase >> 1;
  const mz0 = vzBase >> 1;
  for (let dz = 0; dz < 33; dz++) {
    const mz = mz0 + dz;
    const row = dz * 33;
    for (let dx = 0; dx < 33; dx++) {
      SCRATCH_MID_NOISE_64[row + dx] = hash2f(mx0 + dx, mz, 211);
    }
  }
}

/**
 * Multi-Biome Continuous RGB Organic Earth & Meadow Turf Color Engine:
 * Smoothly blends river-valley emerald moss (#4a6b38~#587a3e), rolling verdant turf,
 * sunlit hillside warm golden-olive grass (#738243~#868f4c), under-canopy/slope-foot
 * dark humus soil outcrops (#5c4a36~#6b563f), golden-autumn leaf-litter carpets
 * (#7c4722, #9e5824, #b5742c), and cliff-verge weathered scree (#746d5c).
 */
function sampleOrganicMeadowColorFast(
  lx,
  lz,
  wvx,
  wvz,
  moisture,
  riverFactor,
  biomeCode,
  height = 5.5,
  cliffiness = 0.0,
  dropSteps = 0,
  roadFactor = 0.0
) {
  // 1. 4m broad landscape sweep
  const sgx = lx >> 4;
  const sgz = lz >> 4;
  const ssx = SMOOTH_16[lx & 15];
  const ssz = SMOOTH_16[lz & 15];
  const sIdx = sgz * 5 + sgx;
  const sa = SCRATCH_SUPER_NOISE_64[sIdx] + (SCRATCH_SUPER_NOISE_64[sIdx + 1] - SCRATCH_SUPER_NOISE_64[sIdx]) * ssx;
  const sb = SCRATCH_SUPER_NOISE_64[sIdx + 5] + (SCRATCH_SUPER_NOISE_64[sIdx + 6] - SCRATCH_SUPER_NOISE_64[sIdx + 5]) * ssx;
  const superField = sa + (sb - sa) * ssz;

  // 2. 2m meadow & humus fields
  const mgx = lx >> 3;
  const mgz = lz >> 3;
  const sx = SMOOTH_8[lx & 7];
  const sz = SMOOTH_8[lz & 7];
  const mIdx = mgz * 9 + mgx;
  const ma = SCRATCH_MACRO_NOISE_64[mIdx] + (SCRATCH_MACRO_NOISE_64[mIdx + 1] - SCRATCH_MACRO_NOISE_64[mIdx]) * sx;
  const mb = SCRATCH_MACRO_NOISE_64[mIdx + 9] + (SCRATCH_MACRO_NOISE_64[mIdx + 10] - SCRATCH_MACRO_NOISE_64[mIdx + 9]) * sx;
  const macro = ma + (mb - ma) * sz;

  const ha = SCRATCH_HUMUS_NOISE_64[mIdx] + (SCRATCH_HUMUS_NOISE_64[mIdx + 1] - SCRATCH_HUMUS_NOISE_64[mIdx]) * sx;
  const hb = SCRATCH_HUMUS_NOISE_64[mIdx + 9] + (SCRATCH_HUMUS_NOISE_64[mIdx + 10] - SCRATCH_HUMUS_NOISE_64[mIdx + 9]) * sx;
  const humusNoise = ha + (hb - ha) * sz;

  // 3. 0.5m organic clump field (zero checkerboard)
  const ngx = lx >> 1;
  const ngz = lz >> 1;
  const nsx = (lx & 1) ? 0.5 : 0.0;
  const nsz = (lz & 1) ? 0.5 : 0.0;
  const nIdx = ngz * 33 + ngx;
  const na = SCRATCH_MID_NOISE_64[nIdx] + (SCRATCH_MID_NOISE_64[nIdx + 1] - SCRATCH_MID_NOISE_64[nIdx]) * nsx;
  const nb = SCRATCH_MID_NOISE_64[nIdx + 33] + (SCRATCH_MID_NOISE_64[nIdx + 34] - SCRATCH_MID_NOISE_64[nIdx + 33]) * nsx;
  const mid = na + (nb - na) * nsz;

  // Multi-layered natural forest meadow base (>= 86% verdant turf across all biomes including Autumn Oak Wood):
  // Deep forest green (#3c593b) -> Moss emerald (#476845) -> Pasture meadow (#56784f) -> Sunlit olive (#688558 ~ #738a5d).
  // Daylight-calibrated chroma guarantees zero false broadleaf-crown orange tinting at high plateau elevations!
  const fineJitter = (hash3i(wvx, 31, wvz) & 255) * (1.0 / 255.0);
  const microGrain = (fineJitter - 0.5) * 0.018;
  const wetness = clamp((moisture - 0.46) * 0.58 + riverFactor * 0.44 - Math.max(0.0, height - 6.2) * 0.035, -0.35, 0.55);
  const sunWarmth = clamp(
    superField * 0.42 + macro * 0.36 + mid * 0.22 + microGrain - wetness * 0.68 + Math.min(0.14, Math.max(0.0, height - 4.5) * 0.020),
    0.0,
    1.0
  );

  let col;
  if (sunWarmth < 0.26) {
    col = lerpRgbHex(0x3c593b, 0x476845, sunWarmth / 0.26);
  } else if (sunWarmth < 0.58) {
    col = lerpRgbHex(0x476845, 0x56784f, (sunWarmth - 0.26) / 0.32);
  } else if (sunWarmth < 0.84) {
    col = lerpRgbHex(0x56784f, 0x688558, (sunWarmth - 0.58) / 0.26);
  } else {
    col = lerpRgbHex(0x688558, 0x738a5d, (sunWarmth - 0.84) / 0.16);
  }

  // ~8% Soft moist dark-brown humus loam transitions along path verges, slope hollows & deep forest pockets
  const vergeWear = smoothstep01(0.18, 0.37, roadFactor) * 0.48;
  const slopeHollow = (cliffiness > 0.20 && cliffiness < 0.46 ? 0.12 : 0.0) + (dropSteps === 1 ? 0.06 : 0.0);
  const humusSignal = humusNoise * 0.54 + mid * 0.32 + (1.0 - superField) * 0.14 + vergeWear + slopeHollow;
  let inHumusPocket = false;
  if (humusSignal > 0.63) {
    const humusT = smoothstep01(0.63, 0.84, humusSignal);
    const humusSoil = lerpRgbHex(0x58493c, 0x665546, clamp(mid * 0.75 + macro * 0.25, 0.0, 1.0));
    const mossyRim = lerpRgbHex(col, 0x4e5f41, 0.52);
    col = humusT < 0.38
      ? lerpRgbHex(col, mossyRim, humusT / 0.38)
      : lerpRgbHex(mossyRim, humusSoil, (humusT - 0.38) / 0.62);
    inHumusPocket = humusT > 0.28;
  }

  // <= 6~8% Localized high-frequency fallen-leaf pockets in Autumn Oak Wood (muted dark-golden amber #8c613d)
  const isWoodland = biomeCode === 2 || (superField > 0.72 && humusNoise > 0.64 && riverFactor < 0.22);
  if (isWoodland && !inHumusPocket && roadFactor < 0.24) {
    const leafPatchNoise = smoothLatticeNoise2D(wvx, wvz, 1, 887);
    const leafSignal = mid * 0.44 + leafPatchNoise * 0.38 + (1.0 - humusNoise) * 0.18;
    const threshold = biomeCode === 2 ? 0.675 : 0.74;
    if (leafSignal > threshold) {
      const leafW = smoothstep01(threshold, 0.88, leafSignal) * (biomeCode === 2 ? 0.68 : 0.48);
      col = lerpRgbHex(col, 0x8c613d, leafW);
    }
  }

  // Cliff-verge weathered scree & dry limestone gravel transition (#746d5c ~ #837b68)
  const cliffEdgeAffinity = smoothstep01(0.34, 0.60, cliffiness) * 0.42 + (dropSteps >= 3 ? 0.22 : 0.0);
  const stoneField = macro * 0.46 + mid * 0.38 + (1.0 - moisture) * 0.20 + cliffEdgeAffinity;
  if (stoneField > 0.76) {
    const screeW = smoothstep01(0.76, 0.97, stoneField) * 0.78;
    const screeCol = lerpRgbHex(0x746d5c, 0x837b68, mid);
    col = lerpRgbHex(col, screeCol, screeW);
  }

  return col;
}

const MULTI_MINERAL_ROAD_WARM_FLAGS = [0xa89982, 0x998972, 0xb5a68e, 0x8a7b66];
const MULTI_MINERAL_ROAD_SLATE_COBBLES = [0x6f767d, 0x7d848c, 0x61686f, 0x898f96];
const MULTI_MINERAL_ROAD_OCHRE_GRIT = [0x87755f, 0x786752, 0x96836b, 0x695b49];

function sampleIrregularCobbleColor(wvx, wvz, roadFactor, bedrockCol = 0) {
  const wx = wvx * 0.25;
  const wz = wvz * 0.25;
  const waveA = 0.5 + 0.5 * Math.sin(wx * 0.28 + wz * 0.21);
  const waveB = 0.5 + 0.5 * Math.cos(wx * 0.16 - wz * 0.24);
  const micro = (((hash3i(wvx, 73, wvz) & 255) / 255.0) - 0.5) * 0.022;
  let stoneCol = lerpRgbHex(0x7c8084, 0x998e7c, clamp(waveA * 0.6 + waveB * 0.4 + micro, 0.0, 1.0));
  if (roadFactor < 0.52) {
    const vergeT = clamp((0.52 - roadFactor) / 0.16, 0.0, 1.0);
    stoneCol = lerpRgbHex(stoneCol, 0x5d764e, vergeT * 0.55);
  }
  if (bedrockCol > 0) {
    stoneCol = lerpRgbHex(stoneCol, bedrockCol, 0.20);
  }
  return stoneCol;
}

/**
 * Organic Sub-Turf Forest Humus -> Chestnut Loam -> Reddish-Ochre Clay Soil Horizon (1~3 undulating layers).
 * Completely eliminates (wvx + wvz) & 1 soil checkerboards.
 */
function sampleOrganicSoilHorizonColor(wvx, vy, wvz, depthFromTop, soilThickness) {
  const nSoil = smoothLatticeNoise2D(wvx, wvz, 2, 467);
  const nFine = smoothLatticeNoise2D(wvx, wvz, 1, 577);
  const tDepth = clamp((depthFromTop - 0.65) / Math.max(1.1, soilThickness), 0.0, 1.0);
  // Rich dark forest humus (#473627) -> Moist chestnut loam (#594432) -> Ochre sandy clay (#68523e)
  let soilCol = tDepth < 0.50
    ? lerpRgbHex(0x473627, 0x594432, tDepth * 2.0)
    : lerpRgbHex(0x594432, 0x68523e, (tDepth - 0.50) * 2.0);
  soilCol = lerpRgbHex(soilCol, 0x523e2d, (nSoil - 0.5) * 0.24);
  if (depthFromTop >= soilThickness - 0.35) {
    // Feather bottom of clay horizon gently into upper weathered sandstone
    soilCol = lerpRgbHex(soilCol, 0x75695b, clamp(nFine * 0.48, 0.0, 0.48));
  }
  return soilCol;
}

/**
 * Continuous 3D Dipping Sedimentary Cliff Strata, Diagonal Micro-Fissures & Waterside Moss/Reef Blending.
 * Eliminates harsh 4x2 vertical pillars, %6 vertical stripes, and blocky alternating bands.
 */
const SEDIMENTARY_WARM_LIMESTONE_BEDS = [0x928777, 0x9f9483, 0x847a6b, 0xa89d8c];
const SEDIMENTARY_OCHRE_SANDSTONE_BEDS = [0x8f6b50, 0x9d775a, 0x7e5d45, 0xa78264];
const SEDIMENTARY_BLUE_GREY_SLATE_BEDS = [0x606972, 0x6e7882, 0x535b64, 0x79838d];
const SEDIMENTARY_BEDDING_JOINT_DARK = [0x45413d, 0x3b3835, 0x4e4842, 0x383c40];
const CLIFF_MOSS_SHOULDER_PALETTE = [0x46663e, 0x537547, 0x3b5935, 0x608251];
const CLIFF_SNOW_CORNICE_PALETTE = [0xf0f6fc, 0xe3eef8, 0xd4e3f2, 0xc4d7ea];
const DRY_STONE_RETAINING_PALETTE = [0x7f766a, 0x8e8476, 0x6e675d, 0x998e7f, 0x666d74, 0x756a5c];

const LABYRINTH_COLLAR_STONE_THEMES = Object.freeze({
  royal_limestone_moss: {
    ashlar: [0xa79c89, 0x988d7b, 0xb5aa97, 0x887e6e],
    riser: [0x7e7669, 0x6f685c, 0x8c8375, 0x615b51],
    joint: 0x4a463f,
    accent: 0x4b6641,
    shaftWall: [0x59544c, 0x4b4740, 0x666057, 0x3e3b36],
    emissiveVein: 0,
  },
  sylvan_travertine_root: {
    ashlar: [0x9ca494, 0x8b9483, 0xabb3a2, 0x7a8373],
    riser: [0x6d7866, 0x5e6958, 0x7c8774, 0x50594b],
    joint: 0x3e4d37,
    accent: 0x46693c,
    shaftWall: [0x4b5446, 0x3f473b, 0x586352, 0x343b31],
    emissiveVein: 0,
  },
  black_marsh_wet_slate: {
    ashlar: [0x687278, 0x5b646a, 0x758087, 0x4f575d],
    riser: [0x4e575d, 0x434b50, 0x5b656b, 0x383f44],
    joint: 0x2e3538,
    accent: 0x43634b,
    shaftWall: [0x3b4347, 0x30373b, 0x465055, 0x272d30],
    emissiveVein: 0,
  },
  coastal_barnacle_sandstone: {
    ashlar: [0xa8967a, 0x99876c, 0xb5a387, 0x87775f],
    riser: [0x7d705d, 0x6e6251, 0x8c7e69, 0x5e5446],
    joint: 0x4a453c,
    accent: 0x566958,
    shaftWall: [0x575249, 0x49453d, 0x635d53, 0x3c3933],
    emissiveVein: 0,
  },
  mistfen_warm_brick_slate: {
    ashlar: [0x8c786a, 0x7d6a5d, 0x9a8577, 0x6e5d52],
    riser: [0x695d57, 0x5c514c, 0x786a63, 0x4e4541],
    joint: 0x3b3531,
    accent: 0x4c6643,
    shaftWall: [0x4d4541, 0x403936, 0x59504b, 0x342f2c],
    emissiveVein: 0,
  },
  frostspine_granite_blue_ice: {
    ashlar: [0x8a95a1, 0x7b8692, 0x9aa5b1, 0x6c7682],
    riser: [0x67727e, 0x59636e, 0x76828f, 0x4c555f],
    joint: 0x404852,
    accent: 0xd6e6f5,
    shaftWall: [0x4f5966, 0x434c58, 0x5c6775, 0x38404a],
    emissiveVein: 0,
  },
  dwarven_iron_basalt: {
    ashlar: [0x666a73, 0x585c64, 0x747982, 0x4c5057],
    riser: [0x544b48, 0x473f3d, 0x635854, 0x3b3533],
    joint: 0x2f3136,
    accent: 0x8c5b42,
    shaftWall: [0x42454d, 0x363940, 0x4f535c, 0x2c2e34],
    emissiveVein: 0,
  },
  ironthorn_fortress_ashlar: {
    ashlar: [0x757d87, 0x676f78, 0x838c96, 0x596069],
    riser: [0x5a6169, 0x4d535a, 0x676f78, 0x40464c],
    joint: 0x34393f,
    accent: 0x536350,
    shaftWall: [0x464c54, 0x3a3f46, 0x525962, 0x2f343a],
    emissiveVein: 0,
  },
  golden_sun_dolomite: {
    ashlar: [0xb8a47e, 0xa8946f, 0xc6b28c, 0x968360],
    riser: [0x94805e, 0x857253, 0xa38e6a, 0x736247],
    joint: 0x594d39,
    accent: 0xc9a959,
    shaftWall: [0x6e6048, 0x5e523d, 0x7d6d52, 0x4f4533],
    emissiveVein: 0,
  },
  sealed_bronze_slate: {
    ashlar: [0x70767c, 0x62686e, 0x7e858b, 0x545a5f],
    riser: [0x595e61, 0x4c5154, 0x676c70, 0x3f4346],
    joint: 0x323638,
    accent: 0x597a6b,
    shaftWall: [0x44494d, 0x383d40, 0x50565a, 0x2d3134],
    emissiveVein: 0,
  },
  starfall_astral_marble: {
    ashlar: [0xa6a9b3, 0x9699a3, 0xb5b8c2, 0x858892],
    riser: [0x7c808c, 0x6d717c, 0x8b8f9c, 0x5e626c],
    joint: 0x474a54,
    accent: 0x6e85a6,
    shaftWall: [0x545863, 0x474a54, 0x616673, 0x3a3d46],
    emissiveVein: 0x6495c9,
  },
  cindercrown_mana_obsidian: {
    ashlar: [0x45424d, 0x3a3742, 0x524e5c, 0x302d37],
    riser: [0x383440, 0x2e2b36, 0x433e4d, 0x25222b],
    joint: 0x1e1b24,
    accent: 0x4a7c82,
    shaftWall: [0x2d2a34, 0x24212a, 0x373340, 0x1c1a21],
    emissiveVein: 0x4cb8b0,
  },
});

/**
 * V18 Polychrome 3D Dipping Sedimentary Cliff Strata, Weathered Bedding-Plane Joints & Moss/Frost Crevices.
 * Stratifies warm grey-buff limestone, ochre-russet sandstone, and blue-grey slate across cliff faces.
 */
function samplePolychromeSedimentaryStrataColor(
  wvx,
  vy,
  wvz,
  strataShift = 0,
  nearWater = false,
  waterVy = -999,
  moisture = 0.5,
  macroZoneCode = 1,
  snowCover = 0.0
) {
  const nTectonic = smoothLatticeNoise2D(wvx >> 1, wvz >> 1, 3, 409);
  const nBed = smoothLatticeNoise2D(wvx, wvz, 2, 521);
  const nGrain = smoothLatticeNoise2D(wvx, wvz, 1, 613);

  const dipWarp =
    (nTectonic - 0.5) * 4.15 +
    (nBed - 0.5) * 1.30 +
    Math.sin(wvx * 0.035 - wvz * 0.027) * 1.55 +
    strataShift * 0.30;
  const dipElevation = vy * 0.34 + dipWarp;
  const cycle = ((dipElevation % 6.0) + 6.0) % 6.0;

  let splitA = 2.55;
  let splitB = 4.35;
  let pal0 = SEDIMENTARY_WARM_LIMESTONE_BEDS;
  let pal1 = SEDIMENTARY_OCHRE_SANDSTONE_BEDS;
  let pal2 = SEDIMENTARY_BLUE_GREY_SLATE_BEDS;

  if (macroZoneCode === 2) {
    // High Plateau: dominant ochre-russet sandstone + warm dolomitic limestone + slate interbeds
    splitA = 2.75;
    splitB = 4.65;
    pal0 = SEDIMENTARY_OCHRE_SANDSTONE_BEDS;
    pal1 = SEDIMENTARY_WARM_LIMESTONE_BEDS;
    pal2 = SEDIMENTARY_BLUE_GREY_SLATE_BEDS;
  } else if (macroZoneCode === 3 || macroZoneCode === 4) {
    // Alpine & Snow Mountains: blue-grey slate + pale warm limestone + thin ferruginous sandstone bands
    splitA = 2.60;
    splitB = 4.75;
    pal0 = SEDIMENTARY_BLUE_GREY_SLATE_BEDS;
    pal1 = SEDIMENTARY_WARM_LIMESTONE_BEDS;
    pal2 = SEDIMENTARY_OCHRE_SANDSTONE_BEDS;
  }

  let activePal;
  let distToJoint;
  if (cycle < splitA) {
    activePal = pal0;
    distToJoint = Math.min(cycle, splitA - cycle);
  } else if (cycle < splitB) {
    activePal = pal1;
    distToJoint = Math.min(cycle - splitA, splitB - cycle);
  } else {
    activePal = pal2;
    distToJoint = Math.min(cycle - splitB, 6.0 - cycle);
  }

  const gIdx = ((vy + (wvx >> 2) + (wvz >> 2)) & 3);
  let rockCol = lerpRgbHex(activePal[gIdx], activePal[(gIdx + 1) & 3], nGrain * 0.72);

  // Horizontal weathered bedding-plane recessed joint lines & crevice moss/hoarfrost
  if (distToJoint < 0.19 && nBed > 0.24) {
    const jointT = (1.0 - distToJoint / 0.19) * 0.72;
    const jointCol = SEDIMENTARY_BEDDING_JOINT_DARK[(vy + (wvx >> 1)) & 3];
    rockCol = lerpRgbHex(rockCol, jointCol, jointT);
    if (snowCover >= 0.34 && nGrain > 0.52) {
      rockCol = lerpRgbHex(rockCol, 0xd8e6f3, 0.44);
    } else if (moisture > 0.48 && snowCover < 0.20 && nGrain > 0.54) {
      rockCol = lerpRgbHex(rockCol, 0x455e3c, 0.42);
    }
  }

  // Conjugate diagonal natural tectonic micro-fissures
  const diagWave = Math.abs(Math.sin(wvx * 0.18 - vy * 0.35 + wvz * 0.16 + nTectonic * 2.6));
  if (diagWave < 0.070 && nBed > 0.34) {
    const fAmt = (1.0 - diagWave / 0.070) * 0.34;
    rockCol = lerpRgbHex(rockCol, 0x423e39, fAmt);
  }

  // Near-water wet reef-slate & damp emerald moss transition
  const effWaterVy = waterVy > -100 ? waterVy : (nearWater ? vy + 1 : -999);
  const shoreSpan = (effWaterVy + 5.2) - vy + (nBed - 0.5) * 2.2;
  if (shoreSpan > 0.0) {
    const wetT = clamp(shoreSpan / 5.4, 0.0, 1.0);
    const reefSlate = lerpRgbHex(0x3b433f, 0x49534d, nBed);
    const dampMoss = lerpRgbHex(0x3e4d3a, 0x485244, nGrain);
    const mossZones = smoothstep01(0.40, 0.76, nTectonic * 0.64 + nBed * 0.36) * (1.0 - clamp((effWaterVy + 0.6 - vy) * 0.55, 0.0, 1.0));
    const shoreCol = lerpRgbHex(reefSlate, dampMoss, mossZones * 0.78);
    rockCol = lerpRgbHex(rockCol, shoreCol, wetT * 0.88);
  }

  return rockCol;
}

/**
 * Staggered running-bond dry-stone grey-brown retaining wall & road shoulder curb sampler.
 */
function sampleDryStoneRetainingWallColor(wvx, vy, wvz, uAlong, isCopingTop, bedrockCol = 0, moisture = 0.5, snowCover = 0.0) {
  const course = vy;
  const stag = (course & 1) * 0.48;
  const blockCoord = (uAlong + stag) * 1.42;
  const blockIdx = Math.floor(blockCoord);
  const uFrac = blockCoord - blockIdx;
  const blockH = hash3i(blockIdx, 131 + (course & 7), (wvx ^ wvz) >> 1);

  if (isCopingTop && snowCover > 0.42) {
    const capBase = DRY_STONE_RETAINING_PALETTE[blockH % DRY_STONE_RETAINING_PALETTE.length];
    return lerpRgbHex(capBase, ALPINE_SNOWPACK_PALETTE[blockH & 3], 0.68);
  }

  const isVertJoint = uFrac < 0.11 || uFrac > 0.92;
  const isHorizSeam = ((vy + (blockH & 1)) % 2 === 0) && (uFrac > 0.18 && uFrac < 0.82) && ((blockH & 7) === 0);
  if (isVertJoint || isHorizSeam) {
    let jointCol = (moisture > 0.52 && !isCopingTop && ((blockH & 3) === 0)) ? 0x485c3f : 0x45413b;
    if (bedrockCol > 0) jointCol = lerpRgbHex(jointCol, bedrockCol, 0.18);
    return jointCol;
  }

  let stoneCol = DRY_STONE_RETAINING_PALETTE[blockH % DRY_STONE_RETAINING_PALETTE.length];
  if (isCopingTop) {
    stoneCol = lerpRgbHex(stoneCol, 0xa89f91, 0.24);
    if (moisture > 0.54 && ((blockH >>> 4) & 7) === 0) {
      stoneCol = lerpRgbHex(stoneCol, 0x526b46, 0.38);
    }
  }
  if (bedrockCol > 0) {
    stoneCol = lerpRgbHex(stoneCol, bedrockCol, 0.24);
  }
  return stoneCol;
}

function evalLabyrinthEntranceMetricLocal(wx, wz, ent) {
  const dx = wx - ent.x;
  const dz = wz - ent.z;
  const euclid = Math.hypot(dx, dz);
  if (euclid <= 1e-6) return { dMetric: 0.0, ang: 0.0, stairW: 0.0 };
  const ang = Math.atan2(dz, dx);
  const angDiff = Math.abs(Math.atan2(Math.sin(ang - ent.approachAzimuthRad), Math.cos(ang - ent.approachAzimuthRad)));
  const stairW = 1.0 - smoothstep01(0.30, 0.42, angDiff);
  if (ent.octagonal) {
    const ax = Math.abs(dx);
    const az = Math.abs(dz);
    const oct = Math.max(ax, az, (ax + az) * 0.70710678);
    const inner = oct * 0.80 + euclid * 0.20;
    return {
      dMetric: lerp(inner, euclid, smoothstep01(ent.rimRadiusM, ent.rimRadiusM + ent.blendM * 0.75, euclid)),
      ang,
      stairW,
    };
  }
  const phase = ent.phaseRad || 0.0;
  const warp = 1.0 + 0.052 * Math.sin(ang * 3.0 + phase) + 0.032 * Math.cos(ang * 5.0 - phase * 0.7);
  return {
    dMetric: euclid / lerp(warp, 1.0, smoothstep01(ent.sunkenPlazaRadiusM, ent.rimRadiusM + ent.blendM * 0.65, euclid)),
    ang,
    stairW,
  };
}

function sampleLabyrinthEntranceMasonryVoxel(wvx, vy, wvz, dMetric, ang, stairW, depthFromTop, ent, bedrockCol, snowCover) {
  const theme = LABYRINTH_COLLAR_STONE_THEMES[ent.stoneTheme] || LABYRINTH_COLLAR_STONE_THEMES.royal_limestone_moss;
  const h = hash3i(wvx, vy + 97, wvz);
  const nWeath = smoothLatticeNoise2D(wvx, wvz, 2, 1607);

  // Inside deep skylight & spiral stairwell shaft wall
  if (dMetric < ent.skylightShaftRadiusM - 0.22) {
    if (depthFromTop === 0) {
      const stepBlock = hash3i(wvx >> 1, vy, wvz >> 1);
      const treadCol = lerpRgbHex(theme.riser[stepBlock & 3], theme.shaftWall[(stepBlock >>> 2) & 3], 0.45);
      return { col: treadCol, mat: MAT_MATTE };
    }
    if (theme.emissiveVein > 0 && depthFromTop >= 2 && ((h % 31) === 0) && nWeath > 0.60) {
      return { col: theme.emissiveVein, mat: MAT_EMISSIVE };
    }
    const courseCol = theme.shaftWall[(vy + (wvx >> 1) + (wvz >> 1)) & 3];
    const isMortar = (vy & 1) === 0 && (((wvx + wvz + (vy >> 1)) & 3) === 0);
    return { col: isMortar ? theme.joint : courseCol, mat: MAT_MATTE };
  }

  // Parapet plinth & broken octagonal corner piers around skylight shaft mouth
  if (Math.abs(dMetric - (ent.skylightShaftRadiusM + 0.14)) <= 0.44) {
    const pCol = depthFromTop === 0
      ? lerpRgbHex(theme.ashlar[h & 3], theme.accent, nWeath > 0.66 ? 0.36 : 0.12)
      : theme.riser[(vy + (h & 3)) & 3];
    if (depthFromTop === 0 && snowCover > 0.45) {
      return { col: lerpRgbHex(pCol, ALPINE_SNOWPACK_PALETTE[h & 3], 0.62), mat: MAT_MATTE };
    }
    return { col: pCol, mat: MAT_MATTE };
  }

  // Sunken flagstone plaza & stepped concentric amphitheater risers
  if (depthFromTop > 0) {
    const riserCol = theme.riser[(vy + (wvx >> 1)) & 3];
    return { col: bedrockCol > 0 ? lerpRgbHex(riserCol, bedrockCol, 0.18) : riserCol, mat: MAT_MATTE };
  }

  const ringScaled = dMetric * 1.45;
  const ringIdx = Math.floor(ringScaled);
  const ringFrac = ringScaled - ringIdx;
  const sectorCount = ent.octagonal ? 16.0 : 20.0;
  const sectorScaled = ((ang + Math.PI) / (Math.PI * 2.0)) * sectorCount + (ringIdx & 1) * 0.5;
  const sectorIdx = Math.floor(sectorScaled);
  const sectorFrac = sectorScaled - sectorIdx;
  const blockH = hash3i(ringIdx, 73, sectorIdx);

  const isJoint = ringFrac < 0.09 || sectorFrac < 0.075;
  if (isJoint) {
    const jointCol = (nWeath > 0.62 && stairW < 0.35) ? theme.accent : theme.joint;
    return { col: jointCol, mat: MAT_MATTE };
  }

  let slabCol = theme.ashlar[blockH & 3];
  if (stairW > 0.48) {
    // Ceremonial approach stair treads subtly highlighted for clear visual readability
    slabCol = lerpRgbHex(slabCol, theme.ashlar[2], 0.28);
  } else if ((ringIdx % 3) === 0 && dMetric <= ent.sunkenPlazaRadiusM) {
    slabCol = lerpRgbHex(slabCol, theme.accent, 0.20);
  }
  if (bedrockCol > 0) {
    slabCol = lerpRgbHex(slabCol, bedrockCol, 0.18);
  }
  if (snowCover > 0.48 && nWeath > 0.52 && stairW < 0.4) {
    slabCol = lerpRgbHex(slabCol, ALPINE_SNOWPACK_PALETTE[blockH & 3], 0.46);
  }
  return { col: slabCol, mat: MAT_MATTE };
}

function sampleLimestoneCliffColor(wvx, vy, wvz, strataShift = 0, nearWater = false, waterVy = -999, moisture = 0.5, macroZoneCode = 1, snowCover = 0.0) {
  return samplePolychromeSedimentaryStrataColor(wvx, vy, wvz, strataShift, nearWater, waterVy, moisture, macroZoneCode, snowCover);
}

function _legacySampleLimestoneCliffColorUnused(wvx, vy, wvz, strataShift = 0, nearWater = false, waterVy = -999, moisture = 0.5) {
  const nMacro = smoothLatticeNoise2D(wvx, wvz, 3, 409);
  const nMid = smoothLatticeNoise2D(wvx, wvz, 1, 521);
  const dipWarp =
    (nMacro - 0.5) * 3.8 +
    (nMid - 0.5) * 1.15 +
    Math.sin(wvx * 0.048 - wvz * 0.036) * 1.45 +
    strataShift * 0.32;
  const slantY = vy * 0.42 + dipWarp;

  const bandA = Math.sin(slantY * 1.08) * 0.5 + 0.5;
  const bandB = Math.cos(slantY * 2.22 + nMacro * 2.1) * 0.5 + 0.5;
  const veinMask = smoothstep01(0.70, 0.94, Math.sin(slantY * 1.62 - nMid * 1.25) * 0.5 + 0.5);

  // Warm gray sandstone (#7c7163), weathered shale (#6e6559), buff dolostone (#8a7e6e) & pale ochre veins (#968977)
  let rockCol = bandA < 0.50
    ? lerpRgbHex(0x6e6559, 0x7c7163, bandA * 2.0)
    : lerpRgbHex(0x7c7163, 0x8a7e6e, (bandA - 0.50) * 2.0);
  rockCol = lerpRgbHex(rockCol, 0x73695c, (1.0 - bandB) * 0.26);
  rockCol = lerpRgbHex(rockCol, 0x968977, veinMask * 0.56);

  // Subtle diagonal natural micro-fissures (never vertical grid stripes)
  const diagWave = Math.abs(Math.sin(wvx * 0.19 - vy * 0.36 + wvz * 0.17 + nMacro * 2.6));
  if (diagWave < 0.072 && nMid > 0.36) {
    const fAmt = (1.0 - diagWave / 0.072) * 0.30;
    rockCol = lerpRgbHex(rockCol, 0x554d43, fAmt);
  }

  // Smooth near-water & damp shaded alcove reef-slate + dark emerald moss (#3e4d3a, #485244, #3b433f)
  const effWaterVy = waterVy > -100 ? waterVy : (nearWater ? vy + 1 : -999);
  const shoreSpan = (effWaterVy + 5.2) - vy + (nMid - 0.5) * 2.2;
  if (shoreSpan > 0.0) {
    const wetT = clamp(shoreSpan / 5.4, 0.0, 1.0);
    const reefSlate = lerpRgbHex(0x3b433f, 0x49534d, nMid);
    const dampMoss = lerpRgbHex(0x3e4d3a, 0x485244, bandB);
    const mossZones = smoothstep01(0.40, 0.76, nMacro * 0.64 + nMid * 0.36) * (1.0 - clamp((effWaterVy + 0.6 - vy) * 0.55, 0.0, 1.0));
    const shoreCol = lerpRgbHex(reefSlate, dampMoss, mossZones * 0.78);
    rockCol = lerpRgbHex(rockCol, shoreCol, wetT * 0.88);
  } else if (moisture > 0.55) {
    const alcoveMoss = smoothstep01(0.64, 0.88, nMacro * 0.58 + (1.0 - bandA) * 0.42) * clamp((moisture - 0.55) * 2.4, 0.0, 0.62);
    if (alcoveMoss > 0.01) {
      rockCol = lerpRgbHex(rockCol, 0x46543d, alcoveMoss);
    }
  }

  return rockCol;
}

function sampleCedarShingleColor(vx, vy, vz, salt = 0) {
  const stagger = (vy & 1) * 2;
  const shakeIdx = (vx + stagger + (vz >> 1)) >> 1;
  const h = hash3i(shakeIdx, vy + salt, vz >> 2);
  if ((h % 113) === 0) {
    return 0x2b1d12;
  }
  return CEDAR_SHINGLE_PALETTE[h & 3];
}

function pickHashed(arr, x, y, z) {
  return arr[hash3i(x, y, z) % arr.length];
}

function buildTightGreedyVoxelGeometry(vol, voxelSize, originOffset) {
  let minX = vol.sx, maxX = -1;
  let minY = vol.sy, maxY = -1;
  let minZ = vol.sz, maxZ = -1;
  const data = vol.data;
  const sx = vol.sx;
  const sz = vol.sz;
  const sy = vol.sy;

  for (let y = 0; y < sy; y++) {
    const yOff = y * vol.strideY;
    for (let z = 0; z < sz; z++) {
      const zOff = yOff + z * sx;
      for (let x = 0; x < sx; x++) {
        if (data[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }

  if (maxX < minX) {
    const empty = new MicroVoxelVolume(1, 1, 1);
    return fastBuildGreedyGeometry(empty, voxelSize, originOffset);
  }

  const nx = maxX - minX + 1;
  const ny = maxY - minY + 1;
  const nz = maxZ - minZ + 1;
  if (nx === sx && ny === sy && nz === sz) {
    return fastBuildGreedyGeometry(vol, voxelSize, originOffset);
  }

  const sub = new MicroVoxelVolume(nx, ny, nz);
  for (let y = 0; y < ny; y++) {
    const srcY = (minY + y) * vol.strideY;
    const dstY = y * sub.strideY;
    for (let z = 0; z < nz; z++) {
      const srcOff = srcY + (minZ + z) * sx + minX;
      const dstOff = dstY + z * nx;
      for (let x = 0; x < nx; x++) {
        sub.data[dstOff + x] = data[srcOff + x];
      }
    }
  }

  return fastBuildGreedyGeometry(sub, voxelSize, {
    x: (originOffset?.x ?? 0) + minX * voxelSize,
    y: (originOffset?.y ?? 0) + minY * voxelSize,
    z: (originOffset?.z ?? 0) + minZ * voxelSize,
  });
}

/* ============================================================================
 * ChunkWorldPainter — Ultra-Fast Direct-Buffer World-Coordinate Voxel Clipper
 * ========================================================================== */

function packFast(col, mat) {
  if (col === 0 && mat === 0) return 0;
  let rgb = col & 0xffffff;
  if (rgb === 0 && mat !== 0) rgb = 0x020203;
  return (((mat & 0x03) << 24) | rgb) >>> 0;
}

class ChunkWorldPainter {
  constructor(volume, cx, cz) {
    this.vol = volume;
    this.data = volume.data;
    this.cx = cx;
    this.cz = cz;
    this.vx0 = cx * 64;
    this.vz0 = cz * 64;
    this.vx1 = this.vx0 + 63;
    this.vz1 = this.vz0 + 63;
    this.minX = cx * CHUNK_SIZE_M;
    this.maxX = (cx + 1) * CHUNK_SIZE_M;
    this.minZ = cz * CHUNK_SIZE_M;
    this.maxZ = (cz + 1) * CHUNK_SIZE_M;
    this.maxVy = volume.sy - 1;
    this.minWrittenY = volume.sy;
    this.maxWrittenY = -1;
    this.boughCollector = null;
    this.cragFernCollector = null;
    this.geologyStats = {
      sedimentaryCliffCols: 0,
      mossSnowLedges: 0,
      roadsideRetainingCols: 0,
      labyrinthCollarCols: 0,
    };
  }

  _noteY(y0, y1) {
    if (y0 < this.minWrittenY) this.minWrittenY = y0;
    if (y1 > this.maxWrittenY) this.maxWrittenY = y1;
  }

  overlapsM(x0, z0, x1, z1, pad = 0.5) {
    const loX = (x0 < x1 ? x0 : x1) - pad;
    const hiX = (x0 > x1 ? x0 : x1) + pad;
    const loZ = (z0 < z1 ? z0 : z1) - pad;
    const hiZ = (z0 > z1 ? z0 : z1) + pad;
    return !(hiX < this.minX || loX > this.maxX || hiZ < this.minZ || loZ > this.maxZ);
  }

  setV(wvx, wvy, wvz, col, mat = MAT_MATTE) {
    if (wvx < this.vx0 || wvx > this.vx1 || wvz < this.vz0 || wvz > this.vz1 || wvy < 0 || wvy > this.maxVy) {
      return;
    }
    this.data[(wvy << 12) + ((wvz - this.vz0) << 6) + (wvx - this.vx0)] = packFast(col, mat);
    if (wvy < this.minWrittenY) this.minWrittenY = wvy;
    if (wvy > this.maxWrittenY) this.maxWrittenY = wvy;
  }

  setIfAirV(wvx, wvy, wvz, col, mat = MAT_MATTE) {
    if (wvx < this.vx0 || wvx > this.vx1 || wvz < this.vz0 || wvz > this.vz1 || wvy < 0 || wvy > this.maxVy) {
      return;
    }
    const idx = (wvy << 12) + ((wvz - this.vz0) << 6) + (wvx - this.vx0);
    if (this.data[idx] === 0) {
      this.data[idx] = packFast(col, mat);
      if (wvy < this.minWrittenY) this.minWrittenY = wvy;
      if (wvy > this.maxWrittenY) this.maxWrittenY = wvy;
    }
  }

  setM(wx, wy, wz, col, mat = MAT_MATTE) {
    this.setV(Math.floor(wx * 4), Math.floor(wy * 4), Math.floor(wz * 4), col, mat);
  }

  setIfAirM(wx, wy, wz, col, mat = MAT_MATTE) {
    this.setIfAirV(Math.floor(wx * 4), Math.floor(wy * 4), Math.floor(wz * 4), col, mat);
  }

  boxV(ax, ay, az, bx, by, bz, colOrFn, mat = MAT_MATTE) {
    const x0 = Math.max(this.vx0, (ax < bx ? ax : bx) | 0);
    const x1 = Math.min(this.vx1, (ax > bx ? ax : bx) | 0);
    const y0 = Math.max(0, (ay < by ? ay : by) | 0);
    const y1 = Math.min(this.maxVy, (ay > by ? ay : by) | 0);
    const z0 = Math.max(this.vz0, (az < bz ? az : bz) | 0);
    const z1 = Math.min(this.vz1, (az > bz ? az : bz) | 0);
    if (x0 > x1 || y0 > y1 || z0 > z1) return;
    if (colOrFn !== 0 || mat !== 0) this._noteY(y0, y1);

    const data = this.data;
    const vx0 = this.vx0;
    const vz0 = this.vz0;
    const lx0 = x0 - vx0;
    const lx1 = x1 - vx0;

    if (typeof colOrFn === 'function') {
      const matBits = (mat & 0x03) << 24;
      for (let wy = y0; wy <= y1; wy++) {
        const yOff = wy << 12;
        for (let wz = z0; wz <= z1; wz++) {
          const yzOff = yOff + ((wz - vz0) << 6);
          for (let wx = x0; wx <= x1; wx++) {
            const c = colOrFn(wx, wy, wz);
            if (c === null || c === undefined || c === false || c < 0) continue;
            data[yzOff + (wx - vx0)] = (c === 0 && mat === 0) ? 0 : ((matBits | (c & 0xffffff)) >>> 0);
          }
        }
      }
    } else {
      const packed = packFast(colOrFn, mat);
      for (let wy = y0; wy <= y1; wy++) {
        const yOff = wy << 12;
        for (let wz = z0; wz <= z1; wz++) {
          const rowStart = yOff + ((wz - vz0) << 6);
          data.fill(packed, rowStart + lx0, rowStart + lx1 + 1);
        }
      }
    }
  }

  boxM(x0, y0, z0, x1, y1, z1, colOrFn, mat = MAT_MATTE) {
    const loX = x0 < x1 ? x0 : x1;
    const hiX = x0 > x1 ? x0 : x1;
    const loY = y0 < y1 ? y0 : y1;
    const hiY = y0 > y1 ? y0 : y1;
    const loZ = z0 < z1 ? z0 : z1;
    const hiZ = z0 > z1 ? z0 : z1;
    const vx0 = Math.floor(loX * 4);
    const vx1 = Math.max(vx0, Math.floor(hiX * 4) - 1);
    const vy0 = Math.floor(loY * 4);
    const vy1 = Math.max(vy0, Math.floor(hiY * 4) - 1);
    const vz0 = Math.floor(loZ * 4);
    const vz1 = Math.max(vz0, Math.floor(hiZ * 4) - 1);
    this.boxV(vx0, vy0, vz0, vx1, vy1, vz1, colOrFn, mat);
  }

  carveM(x0, y0, z0, x1, y1, z1) {
    this.boxM(x0, y0, z0, x1, y1, z1, 0, 0);
  }

  sphereM(cx, cy, cz, r, colOrFn, mat = MAT_MATTE) {
    this.ellipsoidM(cx, cy, cz, r, r, r, colOrFn, mat);
  }

  ellipsoidM(cx, cy, cz, rx, ry, rz, colOrFn, mat = MAT_MATTE) {
    if (!this.overlapsM(cx - rx, cz - rz, cx + rx, cz + rz, 0.25)) return;
    const wcx = cx * 4;
    const wcy = cy * 4;
    const wcz = cz * 4;
    const rvx = Math.max(0.5, rx * 4);
    const rvy = Math.max(0.5, ry * 4);
    const rvz = Math.max(0.5, rz * 4);

    const x0 = Math.max(this.vx0, Math.floor(wcx - rvx));
    const x1 = Math.min(this.vx1, Math.ceil(wcx + rvx));
    const y0 = Math.max(0, Math.floor(wcy - rvy));
    const y1 = Math.min(this.maxVy, Math.ceil(wcy + rvy));
    const z0 = Math.max(this.vz0, Math.floor(wcz - rvz));
    const z1 = Math.min(this.vz1, Math.ceil(wcz + rvz));
    if (x0 > x1 || y0 > y1 || z0 > z1) return;
    this._noteY(y0, y1);

    const invRx2 = 1.0 / (rvx * rvx);
    const invRy2 = 1.0 / (rvy * rvy);
    const invRz2 = 1.0 / (rvz * rvz);
    const data = this.data;
    const vx0 = this.vx0;
    const vz0 = this.vz0;
    const isFn = typeof colOrFn === 'function';
    const packedConst = isFn ? 0 : packFast(colOrFn, mat);
    const matBits = (mat & 0x03) << 24;

    for (let wy = y0; wy <= y1; wy++) {
      const dy = (wy + 0.5) - wcy;
      const dy2 = dy * dy * invRy2;
      if (dy2 > 1.0) continue;
      const yOff = wy << 12;
      for (let wz = z0; wz <= z1; wz++) {
        const dz = (wz + 0.5) - wcz;
        const dyz2 = dy2 + dz * dz * invRz2;
        if (dyz2 > 1.0) continue;
        const yzOff = yOff + ((wz - vz0) << 6);
        for (let wx = x0; wx <= x1; wx++) {
          const dx = (wx + 0.5) - wcx;
          if (dyz2 + dx * dx * invRx2 <= 1.0) {
            if (isFn) {
              const c = colOrFn(wx, wy, wz);
              if (c !== null && c !== undefined && c >= 0) {
                data[yzOff + (wx - vx0)] = c === 0 && mat === 0 ? 0 : ((matBits | (c & 0xffffff)) >>> 0);
              }
            } else {
              data[yzOff + (wx - vx0)] = packedConst;
            }
          }
        }
      }
    }
  }

  organicLeafPuffM(cx, cy, cz, rx, ry, rz, crownBaseY, crownInvSpanY, hueBias = 0.0) {
    if (!this.overlapsM(cx - rx, cz - rz, cx + rx, cz + rz, 0.25)) return;
    const wcx = cx * 4;
    const wcy = cy * 4;
    const wcz = cz * 4;
    const rvx = Math.max(1.1, rx * 4);
    const rvy = Math.max(1.0, ry * 4);
    const rvz = Math.max(1.1, rz * 4);

    const x0 = Math.max(this.vx0, Math.floor(wcx - rvx));
    const x1 = Math.min(this.vx1, Math.ceil(wcx + rvx));
    const y0 = Math.max(0, Math.floor(wcy - rvy));
    const y1 = Math.min(this.maxVy, Math.ceil(wcy + rvy));
    const z0 = Math.max(this.vz0, Math.floor(wcz - rvz));
    const z1 = Math.min(this.vz1, Math.ceil(wcz + rvz));
    if (x0 > x1 || y0 > y1 || z0 > z1) return;
    this._noteY(y0, y1);

    const invRx2 = 1.0 / (rvx * rvx);
    const invRy2 = 1.0 / (rvy * rvy);
    const invRz2 = 1.0 / (rvz * rvz);
    const invRvy = 1.0 / rvy;
    const data = this.data;
    const vx0 = this.vx0;
    const vz0 = this.vz0;

    for (let wy = y0; wy <= y1; wy++) {
      const dy = (wy + 0.5) - wcy;
      const dy2 = dy * dy * invRy2;
      if (dy2 > 1.04) continue;
      const localNormY = (dy * invRvy) * 0.5 + 0.5;
      const crownNormY = clamp((wy * 0.25 - crownBaseY) * crownInvSpanY, 0.0, 1.0);
      const yOff = wy << 12;

      for (let wz = z0; wz <= z1; wz++) {
        const dz = (wz + 0.5) - wcz;
        const dyz2 = dy2 + dz * dz * invRz2;
        if (dyz2 > 1.04) continue;
        const yzOff = yOff + ((wz - vz0) << 6);

        for (let wx = x0; wx <= x1; wx++) {
          const dx = (wx + 0.5) - wcx;
          const d2 = dyz2 + dx * dx * invRx2;
          if (d2 > 1.04) continue;

          const hClump = hash3i(wx >> 1, wy >> 1, wz >> 1);
          if (d2 > 0.78) {
            const hEdge = hash3i(wx, wy, wz) & 31;
            if (d2 > 0.78 + hEdge * (0.26 / 31.0)) continue;
          }

          const sunSide = (dx * 0.045 + dz * 0.035);
          const noiseTone = ((hClump & 63) * (1.0 / 63.0) - 0.5) * 0.24;
          const lightScore = crownNormY * 0.52 + localNormY * 0.34 + sunSide + noiseTone + hueBias;

          let layerIdx;
          if (lightScore < 0.26) layerIdx = 0;
          else if (lightScore < 0.45) layerIdx = 1;
          else if (lightScore < 0.64) layerIdx = 2;
          else if (lightScore < 0.82) layerIdx = 3;
          else layerIdx = 4;

          data[yzOff + (wx - vx0)] = AUTUMN_OAK_5LAYER[layerIdx];
        }
      }
    }
  }

  cylinderM(cx, cz, y0, y1, r0, r1, colOrFn, mat = MAT_MATTE) {
    const rTop = typeof r1 === 'number' ? r1 : r0;
    const mr = Math.max(r0, rTop);
    if (!this.overlapsM(cx - mr, cz - mr, cx + mr, cz + mr, 0.25)) return;

    const wcx = cx * 4;
    const wcz = cz * 4;
    const vy0 = Math.max(0, Math.floor(Math.min(y0, y1) * 4));
    const vy1 = Math.min(this.maxVy, Math.max(vy0, Math.floor(Math.max(y0, y1) * 4) - 1));
    const x0 = Math.max(this.vx0, Math.floor(wcx - mr * 4 - 0.5));
    const x1 = Math.min(this.vx1, Math.ceil(wcx + mr * 4 + 0.5));
    const z0 = Math.max(this.vz0, Math.floor(wcz - mr * 4 - 0.5));
    const z1 = Math.min(this.vz1, Math.ceil(wcz + mr * 4 + 0.5));
    if (x0 > x1 || vy0 > vy1 || z0 > z1) return;
    this._noteY(vy0, vy1);

    const data = this.data;
    const vx0 = this.vx0;
    const vz0 = this.vz0;
    const isFn = typeof colOrFn === 'function';
    const packedConst = isFn ? 0 : packFast(colOrFn, mat);
    const matBits = (mat & 0x03) << 24;
    const spanY = Math.max(1, vy1 - vy0);

    for (let wy = vy0; wy <= vy1; wy++) {
      const t = (wy - vy0) / spanY;
      const rv = (r0 + (rTop - r0) * t) * 4;
      const rv2 = rv * rv;
      const yOff = wy << 12;
      for (let wz = z0; wz <= z1; wz++) {
        const dz = (wz + 0.5) - wcz;
        const dz2 = dz * dz;
        if (dz2 > rv2) continue;
        const yzOff = yOff + ((wz - vz0) << 6);
        for (let wx = x0; wx <= x1; wx++) {
          const dx = (wx + 0.5) - wcx;
          if (dx * dx + dz2 <= rv2) {
            if (isFn) {
              const c = colOrFn(wx, wy, wz);
              if (c !== null && c !== undefined && c >= 0) {
                data[yzOff + (wx - vx0)] = c === 0 && mat === 0 ? 0 : ((matBits | (c & 0xffffff)) >>> 0);
              }
            } else {
              data[yzOff + (wx - vx0)] = packedConst;
            }
          }
        }
      }
    }
  }

  lineM(x0, y0, z0, x1, y1, z1, r, colOrFn, mat = MAT_MATTE) {
    if (!this.overlapsM(x0, z0, x1, z1, r + 0.35)) return;
    const ax = x0 * 4, ay = y0 * 4, az = z0 * 4;
    const bx = x1 * 4, by = y1 * 4, bz = z1 * 4;
    const rv = Math.max(0.55, r * 4);
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const dist = Math.hypot(dx, dy, dz);
    const steps = Math.max(1, Math.ceil(dist * 1.5));
    const isFn = typeof colOrFn === 'function';
    const packedConst = isFn ? 0 : packFast(colOrFn, mat);
    const matBits = (mat & 0x03) << 24;
    const data = this.data;
    const vx0 = this.vx0;
    const vx1 = this.vx1;
    const vz0 = this.vz0;
    const vz1 = this.vz1;
    const maxVy = this.maxVy;
    const rv2 = rv * rv;
    const ir = Math.ceil(rv);

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = ax + dx * t;
      const py = ay + dy * t;
      const pz = az + dz * t;

      const lx0 = Math.max(vx0, Math.floor(px - ir));
      const lx1 = Math.min(vx1, Math.ceil(px + ir));
      const lz0 = Math.max(vz0, Math.floor(pz - ir));
      const lz1 = Math.min(vz1, Math.ceil(pz + ir));
      if (lx0 > lx1 || lz0 > lz1) continue;
      const ly0 = Math.max(0, Math.floor(py - ir));
      const ly1 = Math.min(maxVy, Math.ceil(py + ir));
      if (ly0 <= ly1) this._noteY(ly0, ly1);

      for (let wy = ly0; wy <= ly1; wy++) {
        const qy = (wy + 0.5) - py;
        const qy2 = qy * qy;
        if (qy2 > rv2) continue;
        const yOff = wy << 12;
        for (let wz = lz0; wz <= lz1; wz++) {
          const qz = (wz + 0.5) - pz;
          const qyz2 = qy2 + qz * qz;
          if (qyz2 > rv2) continue;
          const yzOff = yOff + ((wz - vz0) << 6);
          for (let wx = lx0; wx <= lx1; wx++) {
            const qx = (wx + 0.5) - px;
            if (qyz2 + qx * qx <= rv2) {
              if (isFn) {
                const c = colOrFn(wx, wy, wz);
                if (c !== null && c !== undefined && c >= 0) {
                  data[yzOff + (wx - vx0)] = c === 0 && mat === 0 ? 0 : ((matBits | (c & 0xffffff)) >>> 0);
                }
              } else {
                data[yzOff + (wx - vx0)] = packedConst;
              }
            }
          }
        }
      }
    }
  }
}

const SCRATCH_LAVA_MASK_64 = new Uint8Array(64 * 64);

// 9-Zone Geomorphology, 5-Hostile-Domain Corruption & 4-Tier Geodesic Road 0.25m Micro-Voxel Samplers
const GOLDEN_BEACH_SAND_PALETTE = [0xdec38c, 0xe8cfa0, 0xd4b67d, 0xe2c792];
const WET_TIDAL_SAND_PALETTE = [0xa68c60, 0x9b8156, 0xb09568, 0x967d53];
const SURF_WHITE_FOAM_PALETTE = [0xf4f9fd, 0xe0f2fe, 0xcbe7f8, 0xffffff];
const COASTAL_REEF_PALETTE = [0x4a5d5e, 0x5e706c, 0x6b8278, 0x786e5f];
const DEEP_SEABED_PALETTE = [0x263842, 0x1e2d36, 0x2d414b, 0x354b54];

const VOLCANO_BASALT_STEP_PALETTE = [0x18181b, 0x27272a, 0x292524, 0x3f3f46, 0x1c1917];
const VOLCANO_ASH_SCORIA_PALETTE = [0x292524, 0x36302d, 0x3f3f46, 0x27272a];
const MOLTEN_MAGMA_EMISSIVE_PALETTE = [0xff4500, 0xff6a00, 0xff9e1b, 0xdc2626];
const COOLED_OBSIDIAN_CRUST_PALETTE = [0x111115, 0x18181b, 0x1c1917, 0x241f21];

const ALPINE_SNOWPACK_PALETTE = [0xf0f6fc, 0xe4eef8, 0xd8e5f2, 0xcfddeb];
const ALPINE_ARETE_GRANITE_PALETTE = [0x6b7280, 0x555c69, 0x828a96, 0x454b57];
const GLACIAL_BLUE_ICE_PALETTE = [0x7dd3fc, 0x5ea9d6, 0x458db8, 0xa5e1fa];

const PLATEAU_ESCARPMENT_STRATA = [0x8c533e, 0x784432, 0xb5aba0, 0x9e9488, 0x6e4b3a, 0x544941];
const ALPINE_VEINED_GRANITE = [0x75737a, 0x8a858c, 0x5f5d64, 0x9c969c];
const SHORE_COBBLE_SHINGLE_PALETTE = [0x7a756b, 0x8f887b, 0x68645c, 0x9c9484];

// V17 6-Class Hydrological Micro-Landform 0.25m Oil-Painting Palettes & Zero-GC 9x9 Lattices
const HYDRO_WF_WET_BASALT_PALETTE = [0x1b282b, 0x223236, 0x2a3c3e, 0x162124];
const HYDRO_WF_MOSS_LEDGE_PALETTE = [0x2e5239, 0x396143, 0x46704c, 0x264430];
const HYDRO_WF_SPRAY_GRAVEL_PALETTE = [0xd5e3e9, 0xbfd2dc, 0xe6eff4, 0x9cb1bc];

const HYDRO_SHOAL_COBBLE_PALETTE = [0x968c7b, 0x6f777a, 0xa49377, 0x5b615f, 0xb0a591, 0x7d766a, 0x898276, 0x656c6e];
const HYDRO_SHOAL_SAND_GRAVEL_PALETTE = [0xa89b80, 0x998c72, 0xb6a88d, 0x877c66];

const HYDRO_FLOODPLAIN_LOAM_PALETTE = [0x3e3227, 0x4b3c2f, 0x342a21, 0x574637];
const HYDRO_FLOODPLAIN_MEADOW_PALETTE = [0x4c7042, 0x587d4b, 0x648953, 0x42633a];

const HYDRO_DELTA_RIPPLE_SAND_PALETTE = [0xd6bc85, 0xc9ae76, 0xe1c894, 0xbea26b];
const HYDRO_DELTA_DAMP_SILT_PALETTE = [0x9c855b, 0x8e7850, 0xa89064, 0x826e49];
const HYDRO_DELTA_SHELL_SAND_PALETTE = [0xede4d3, 0xe3d8c2, 0xf3ede0, 0xd6cab2];

const HYDRO_REEF_STACK_ROCK_PALETTE = [0x3b4449, 0x475257, 0x2f373b, 0x556065];
const HYDRO_INTERTIDAL_KELP_PALETTE = [0x3a5234, 0x486139, 0x2e4229, 0x586a3c];
const HYDRO_BARNACLE_RIM_PALETTE = [0x808379, 0x6e7168, 0x919489, 0x5f635b];

const HYDRO_CIRQUE_FIRN_PALETTE = [0xd2e4f2, 0xc2d8eb, 0xe2eef7, 0xaecae2];
const HYDRO_MORAINE_SCREE_PALETTE = [0x646d78, 0x545c66, 0x757f8b, 0x484f59];

const SCRATCH_HYDRO_QUERY_OUT = {};
const SCRATCH_HYDRO_WF_81 = new Float32Array(81);
const SCRATCH_HYDRO_COBBLE_81 = new Float32Array(81);
const SCRATCH_HYDRO_FLOOD_81 = new Float32Array(81);
const SCRATCH_HYDRO_DELTA_81 = new Float32Array(81);
const SCRATCH_HYDRO_REEF_81 = new Float32Array(81);
const SCRATCH_HYDRO_CIRQUE_81 = new Float32Array(81);

const HIGHWAY_ASHLAR_PALETTE = [0x9ca3af, 0x9198a5, 0xa8aeb9, 0x848b97];
const HIGHWAY_CURB_PALETTE = [0xb6bcc6, 0xa4abb7, 0xc2c8d1, 0x969da9];
const WAGON_GRAVEL_PALETTE = [0x8a7358, 0x998165, 0x7d674e, 0xa28a6d];
const WAGON_RUT_DARK_PALETTE = [0x4f3e2e, 0x453628, 0x5c4936, 0x544331];
const COUNTRY_RAMMED_EARTH_PALETTE = [0x947650, 0x866945, 0xa0825b, 0x7a5f3e];
const FOOTPATH_LOAM_STONE_PALETTE = [0x5c4735, 0x69523e, 0x73776d, 0x61685d];

function sampleHexColumnarBasaltColor(wvx, vy, wvz) {
  // Approximate 0.75m hexagonal basalt column prism cell ID
  const qx = Math.floor((wvx + (wvz & 1) * 1.5) / 3.0);
  const qz = Math.floor(wvz / 2.6);
  const hCol = hash3i(qx, 41, qz);
  const jointCheck = ((wvx + qz) % 3 === 0) && ((wvz + qx) % 3 === 0);
  if (jointCheck) return 0x18181b;
  const colTopStep = (vy + (hCol & 3)) >> 2;
  return VOLCANO_BASALT_STEP_PALETTE[(hCol + colTopStep) % VOLCANO_BASALT_STEP_PALETTE.length];
}

function sampleSeaCliffStrataColor(wvx, vy, wvz, waterVy) {
  const nWave = smoothLatticeNoise2D(wvx, wvz, 2, 607);
  const dip = vy * 0.48 + (nWave - 0.5) * 2.8 + Math.sin(wvx * 0.04 + wvz * 0.03) * 1.2;
  const band = Math.sin(dip * 1.15) * 0.5 + 0.5;
  let col = band < 0.45
    ? lerpRgbHex(0x696055, 0x877b6c, band / 0.45)
    : lerpRgbHex(0x877b6c, 0xa89b89, (band - 0.45) / 0.55);
  // Wave-cut wet barnacle & dark kelp-stained tidal notch near sea level
  if (vy <= waterVy + 6) {
    const wetT = clamp(((waterVy + 6) - vy) / 6.5, 0.0, 1.0);
    col = lerpRgbHex(col, 0x333f42, wetT * 0.86);
  }
  return col;
}

function samplePlateauEscarpmentColor(wvx, vy, wvz, waterVy = -999, moisture = 0.38) {
  return samplePolychromeSedimentaryStrataColor(wvx, vy, wvz, 0.0, false, waterVy, moisture, 2, 0.0);
}

function applyHostileCorruptionSurface(baseCol, wvx, wvz, hostileInfluence, factionCode) {
  if (hostileInfluence <= 0.16) return { col: baseCol, mat: MAT_MATTE };
  const nTendril = smoothLatticeNoise2D(wvx, wvz, 2, 977);
  const nFine = smoothLatticeNoise2D(wvx, wvz, 1, 991);
  const mask = smoothstep01(0.22, 0.74, hostileInfluence + (nTendril - 0.5) * 0.34);
  if (mask <= 0.02) return { col: baseCol, mat: MAT_MATTE };

  let corruptCol = 0x3b3342;
  if (factionCode === 1) {
    // Cinder-Crown Abyssal Cult: scorched char-black ember-cracked soil + rare glowing ember vein
    if (hostileInfluence > 0.58 && nFine > 0.90 && ((hash3i(wvx, 19, wvz) & 7) === 0)) {
      return { col: 0xd9480f, mat: MAT_EMISSIVE };
    }
    corruptCol = lerpRgbHex(0x1c1717, 0x2e1d18, nFine);
  } else if (factionCode === 2) {
    // Redfang Orc Legion: rust-red iron-slag & soot-trampled war earth
    corruptCol = lerpRgbHex(0x3d2820, 0x59382b, nFine);
  } else if (factionCode === 3) {
    // Sunken-Bell Undead Scourge: withered ash-purple necrotic mire
    corruptCol = lerpRgbHex(0x332c3b, 0x4b3f54, nFine);
  } else if (factionCode === 4) {
    // Frostbone Ice-Troll Clan: bleak permafrost hoarfrost tundra
    corruptCol = lerpRgbHex(0x5c6f84, 0x899fb5, nFine);
  } else {
    // Blacksail Pirate Fleet: brine-tar stained dark barnacle slate
    corruptCol = lerpRgbHex(0x333c40, 0x4a5250, nFine);
  }
  return { col: lerpRgbHex(baseCol, corruptCol, mask * 0.86), mat: MAT_MATTE };
}

function sampleFourTierGeodesicRoadVoxel(wx, wz, wvx, wvz, rd, naturalMeadowCol, bedrockCol = 0) {
  const tier = rd.roadTier;
  const hw = Math.max(0.55, (rd.width || rd.fullWidth || 2.4) * 0.5);
  const absLat = Math.abs(rd.lateralOffsetM || 0);
  const tx = rd.tangent?.x ?? 0.0;
  const tz = rd.tangent?.z ?? 1.0;
  const uAlong = wx * tx + wz * tz;
  const vAcross = -wx * tz + wz * tx;
  const h = hash3i(wvx, 151, wvz);
  const wearWave = smoothLatticeNoise2D(wvx, wvz, 2, 683);

  if (tier === ROAD_TIERS.IMPERIAL_HIGHWAY) {
    const inCurbBand = !rd.isBridge && absLat >= hw - 0.34 && absLat <= hw + 0.06;
    if (inCurbBand) {
      const curbBlockIdx = Math.floor(uAlong * 1.25);
      const isDrainGap = (Math.abs(curbBlockIdx) % 7) === 0 && (Math.abs(uAlong * 1.25 - curbBlockIdx) < 0.24);
      let curbCol = HIGHWAY_CURB_PALETTE[Math.abs(hash3i(curbBlockIdx, 11, rd.lateralOffsetM > 0 ? 1 : 0)) & 3];
      if (bedrockCol > 0) curbCol = lerpRgbHex(curbCol, bedrockCol, 0.24);
      return { col: curbCol, raiseCurb: !isDrainGap, depressRut: false, allowGrassTuft: false };
    }
    const courseRow = Math.floor(vAcross * 2.0);
    const stag = (courseRow & 1) * 0.42;
    const blockCol = Math.floor((uAlong + stag) * 1.35);
    const uFrac = Math.abs((uAlong + stag) * 1.35 - blockCol);
    const vFrac = Math.abs(vAcross * 2.0 - courseRow);
    if (uFrac < 0.09 || vFrac < 0.10) {
      let jointCol = wearWave > 0.70 ? 0x555c4a : 0x5c5850;
      if (bedrockCol > 0) jointCol = lerpRgbHex(jointCol, bedrockCol, 0.22);
      return { col: jointCol, raiseCurb: false, depressRut: false, allowGrassTuft: false };
    }
    const blockHash = hash3i(blockCol, 67, courseRow);
    let stoneCol = ((blockHash >>> 3) & 3) === 0
      ? MULTI_MINERAL_ROAD_WARM_FLAGS[blockHash & 3]
      : HIGHWAY_ASHLAR_PALETTE[blockHash & 3];
    if (absLat < hw * 0.45) {
      stoneCol = lerpRgbHex(stoneCol, 0xb5afa2, 0.16);
    } else if (absLat > hw * 0.72) {
      stoneCol = lerpRgbHex(stoneCol, MULTI_MINERAL_ROAD_OCHRE_GRIT[blockHash & 3], 0.26);
    }
    if (bedrockCol > 0) stoneCol = lerpRgbHex(stoneCol, bedrockCol, 0.26);
    return { col: stoneCol, raiseCurb: false, depressRut: false, allowGrassTuft: false };
  }

  if (tier === ROAD_TIERS.WAGON_ROAD) {
    const rutF = rd.wheelRutFactor || 0.0;
    if (absLat > hw - 0.34) {
      if ((h & 7) < 3) {
        let peb = (h & 8) ? 0x948978 : 0x756e62;
        if (bedrockCol > 0) peb = lerpRgbHex(peb, bedrockCol, 0.28);
        return { col: peb, raiseCurb: false, depressRut: false, allowGrassTuft: false };
      }
      if ((h & 15) < 4) {
        return { col: naturalMeadowCol, raiseCurb: false, depressRut: false, allowGrassTuft: true };
      }
    }
    if (rutF > 0.30) {
      const rutBase = WAGON_RUT_DARK_PALETTE[(h >>> 3) & 3];
      const baseGravel = WAGON_GRAVEL_PALETTE[h & 3];
      let col = lerpRgbHex(baseGravel, rutBase, smoothstep01(0.28, 0.78, rutF));
      if (bedrockCol > 0) col = lerpRgbHex(col, bedrockCol, 0.20);
      return { col, raiseCurb: false, depressRut: rutF > 0.68, allowGrassTuft: false };
    }
    let gravCol = wearWave > 0.62 ? MULTI_MINERAL_ROAD_OCHRE_GRIT[h & 3] : WAGON_GRAVEL_PALETTE[h & 3];
    if (bedrockCol > 0) gravCol = lerpRgbHex(gravCol, bedrockCol, 0.24);
    return { col: gravCol, raiseCurb: false, depressRut: false, allowGrassTuft: false };
  }

  if (tier === ROAD_TIERS.COUNTRY_LANE) {
    if (absLat > hw - 0.24 && ((h & 7) < 3)) {
      return { col: naturalMeadowCol, raiseCurb: false, depressRut: false, allowGrassTuft: true };
    }
    const centerGrassNoise = smoothLatticeNoise2D(wvx, wvz, 2, 853);
    if (absLat < 0.28 && centerGrassNoise > 0.56 && ((h & 3) !== 0)) {
      const tuftCol = lerpRgbHex(0x567848, 0x6b8752, (h & 15) / 15.0);
      return { col: tuftCol, raiseCurb: false, depressRut: false, allowGrassTuft: true };
    }
    let laneCol = wearWave > 0.66 && ((h & 3) === 0)
      ? MULTI_MINERAL_ROAD_WARM_FLAGS[h & 3]
      : COUNTRY_RAMMED_EARTH_PALETTE[h & 3];
    if (bedrockCol > 0) laneCol = lerpRgbHex(laneCol, bedrockCol, 0.20);
    return { col: laneCol, raiseCurb: false, depressRut: false, allowGrassTuft: false };
  }

  if (absLat > hw - 0.18 && ((h & 3) === 0)) {
    return { col: naturalMeadowCol, raiseCurb: false, depressRut: false, allowGrassTuft: true };
  }
  const stoneStepPatch = Math.sin(uAlong * 2.1 + (h & 7) * 0.12);
  const isMossySteppingStone = stoneStepPatch > 0.38;
  let pathCol = isMossySteppingStone
    ? FOOTPATH_LOAM_STONE_PALETTE[2 + (h & 1)]
    : FOOTPATH_LOAM_STONE_PALETTE[h & 1];
  if (isMossySteppingStone && bedrockCol > 0) {
    pathCol = lerpRgbHex(pathCol, bedrockCol, 0.30);
  }
  return { col: pathCol, raiseCurb: false, depressRut: false, allowGrassTuft: false, isSteppingStone: isMossySteppingStone };
}

/* ============================================================================
 * Connected Multi-Mineral Urban Ground & Outward 25m~65m Polity Territory Shaders
 * ========================================================================== */

const URBAN_POLITY_PAVING_THEMES = Object.freeze({
  polity_morningstar: {
    ashlar: [0xb4a38a, 0xa19077, 0xc2b299, 0x8f7e67],
    cobble: [0x767c83, 0x8c8273, 0x99876e, 0x686e75],
    courtyardLoam: [0x82715c, 0x73634f, 0x91806a, 0x665846],
    joint: 0x595146,
    mossCrevice: 0x556647,
  },
  polity_copperanvil: {
    ashlar: [0x616670, 0x727882, 0x525761, 0x808691],
    cobble: [0x7a5142, 0x595c63, 0x6b473a, 0x494c52],
    courtyardLoam: [0x594d47, 0x4d433e, 0x695951, 0x423a36],
    joint: 0x36393f,
    mossCrevice: 0x6e4a3a,
  },
  polity_emeraldbough: {
    ashlar: [0xcad0c3, 0xb5bdb0, 0xd7ddd0, 0x9fa89a],
    cobble: [0x788c73, 0x8c9984, 0x677a62, 0x9ca694],
    courtyardLoam: [0x5e6b4d, 0x6e785a, 0x4e5c40, 0x7d856a],
    joint: 0x495c44,
    mossCrevice: 0x42633b,
  },
  polity_ironthorn: {
    ashlar: [0x555d66, 0x666f78, 0x474e57, 0x747e87],
    cobble: [0x696158, 0x545b63, 0x786f64, 0x464c54],
    courtyardLoam: [0x544f49, 0x47433e, 0x635d56, 0x3d3a36],
    joint: 0x32373d,
    mossCrevice: 0x4d594a,
  },
  cinder_obsidian: {
    ashlar: [0x343238, 0x423e46, 0x28262b, 0x4f4952],
    cobble: [0x4a3833, 0x38343a, 0x594139, 0x2d2a30],
    courtyardLoam: [0x3b312e, 0x2e2725, 0x4a3c37, 0x241f1e],
    joint: 0x1e1b1f,
    mossCrevice: 0x5c3628,
  },
  neutral_steppe_nomads: {
    ashlar: [0x9e8866, 0x8f7958, 0xad9674, 0x7d694b],
    cobble: [0x87775f, 0x756650, 0x96856b, 0x695b47],
    courtyardLoam: [0x947b53, 0x856d47, 0xa38960, 0x755f3d],
    joint: 0x5e4e38,
    mossCrevice: 0x736e46,
  },
  neutral_sylvan_druids: {
    ashlar: [0x8f9988, 0x7d8776, 0xa1ab9a, 0x6c7866],
    cobble: [0x5d7352, 0x6e8260, 0x4e6344, 0x7c8f6e],
    courtyardLoam: [0x46593b, 0x3d3328, 0x536944, 0x4a3d2f],
    joint: 0x394d33,
    mossCrevice: 0x3d6336,
  },
  neutral_alpine_monastery: {
    ashlar: [0x9aa1a8, 0x889096, 0xabb2b8, 0x777f85],
    cobble: [0x788087, 0x697178, 0x878f96, 0x5c646b],
    courtyardLoam: [0x85837c, 0x75736c, 0x94928a, 0x66645e],
    joint: 0x4f555c,
    mossCrevice: 0x5c6954,
  },
  neutral_fen_apothecaries: {
    ashlar: [0x7d7a6e, 0x6e6b60, 0x8c897c, 0x5e5c52],
    cobble: [0x5e6657, 0x6e7362, 0x4f5749, 0x7d8070],
    courtyardLoam: [0x474036, 0x3b352c, 0x574e42, 0x4c593e],
    joint: 0x36332c,
    mossCrevice: 0x475e3b,
  },
  neutral_free_caravaneers: {
    ashlar: [0xa89577, 0x968366, 0xb5a284, 0x857358],
    cobble: [0x827b6e, 0x918879, 0x736c60, 0x9e9484],
    courtyardLoam: [0x9e865c, 0x8c764f, 0xad9468, 0x7d6844],
    joint: 0x5c5141,
    mossCrevice: 0x6b6e49,
  },
  neutral_coastal_cartographers: {
    ashlar: [0xc2b69f, 0xb0a48d, 0xcfc3ac, 0x9e927c],
    cobble: [0x968975, 0xa69883, 0x857966, 0xb5a894],
    courtyardLoam: [0xb5aa94, 0xa39882, 0xc4b9a3, 0x918671],
    joint: 0x6e6556,
    mossCrevice: 0x637354,
  },
  neutral_clockwork_relic: {
    ashlar: [0xafa084, 0x9c8d71, 0xc2b295, 0x877960],
    cobble: [0x82735c, 0x948268, 0x6e6352, 0x9e8863],
    courtyardLoam: [0x8f7a59, 0x7d6a4c, 0xa18b68, 0x6b5b42],
    joint: 0x574c3b,
    mossCrevice: 0x7a6542,
  },
});

const SCRATCH_TERRITORY_HEIGHTS_66 = new Float32Array(66 * 66);

export function computeRelativeLuminanceHex(hex) {
  const srgbToLin = (c) => {
    const v = (c & 0xff) / 255.0;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const r = srgbToLin((hex >>> 16) & 0xff);
  const g = srgbToLin((hex >>> 8) & 0xff);
  const b = srgbToLin(hex & 0xff);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function continuousPerlinWave2D(wx, wz, freq, seedOff = 0) {
  const x = wx * freq + seedOff * 0.137;
  const z = wz * freq - seedOff * 0.193;
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uz = fz * fz * (3.0 - 2.0 * fz);
  const v00 = (hash3i(ix, seedOff, iz) & 1023) / 1023.0;
  const v10 = (hash3i(ix + 1, seedOff, iz) & 1023) / 1023.0;
  const v01 = (hash3i(ix, seedOff, iz + 1) & 1023) / 1023.0;
  const v11 = (hash3i(ix + 1, seedOff, iz + 1) & 1023) / 1023.0;
  const a = v00 + (v10 - v00) * ux;
  const b = v01 + (v11 - v01) * ux;
  return a + (b - a) * uz;
}

const SMOOTH_CULTURAL_GROUND_PALETTES = Object.freeze({
  polity_emeraldbough: Object.freeze({
    stoneA: 0xd0d6c8,
    stoneB: 0xdbe0d3,
    turfA: 0x467643,
    turfB: 0x56884e,
    vergeHex: 0x7f9c74,
  }),
  neutral_sylvan_druids: Object.freeze({
    stoneA: 0xc5cec0,
    stoneB: 0xd2dbd0,
    turfA: 0x3f703d,
    turfB: 0x51834a,
    vergeHex: 0x73946a,
  }),
  polity_copperanvil: Object.freeze({
    stoneA: 0x616772,
    stoneB: 0x6d737e,
    turfA: 0x786552,
    turfB: 0x85715c,
    vergeHex: 0x6c6963,
  }),
  neutral_coastal_cartographers: Object.freeze({
    stoneA: 0xc2b396,
    stoneB: 0xcfc0a3,
    turfA: 0x567f4a,
    turfB: 0x668f56,
    vergeHex: 0x8f9972,
  }),
  neutral_free_caravaneers: Object.freeze({
    stoneA: 0xbfa987,
    stoneB: 0xccba98,
    turfA: 0x5a7f49,
    turfB: 0x6a8f56,
    vergeHex: 0x8e946c,
  }),
  polity_morningstar: Object.freeze({
    stoneA: 0x868e96,
    stoneB: 0x949ca4,
    turfA: 0x4f7d45,
    turfB: 0x5f8e51,
    vergeHex: 0x768c6a,
  }),
  polity_ironthorn: Object.freeze({
    stoneA: 0x5d656f,
    stoneB: 0x6a727d,
    turfA: 0x4b6e46,
    turfB: 0x5a7d52,
    vergeHex: 0x5d705c,
  }),
});

/**
 * Evaluates a continuous, zero-checkerboard cultural ground color with < 3% adjacent cell
 * luminance delta across paved walkways, plazas, and lush biome lawns.
 */
export function sampleSmoothCulturalGroundColor(wx, wz, zone = {}, roadFactor = 0.0) {
  const themeKey = String(zone.themeKey || 'polity_morningstar');
  const pal =
    SMOOTH_CULTURAL_GROUND_PALETTES[themeKey] ||
    SMOOTH_CULTURAL_GROUND_PALETTES.polity_morningstar;

  const zx = Number(zone.x ?? 0);
  const zz = Number(zone.z ?? 0);
  const coreR = Math.max(16.0, Number(zone.coreR ?? 28.0));
  const phaseRad = Number(zone.phaseRad ?? 0.0);
  const dx = wx - zx;
  const dz = wz - zz;
  const dist = Math.hypot(dx, dz);
  const ang = Math.atan2(dz, dx);

  const nBroad = continuousPerlinWave2D(wx, wz, 0.045, 31);
  const nMid = continuousPerlinWave2D(wx, wz, 0.11, 73);
  const nSoft = continuousPerlinWave2D(wx, wz, 0.24, 127);

  const plazaR = Math.max(9.5, coreR * 0.30);
  const plazaWeight = 1.0 - smoothstep01(Math.max(1.5, plazaR - 6.5), plazaR + 7.5, dist);

  const spokeCount = zone.tier === 'royal_capital' ? 6.0 : zone.tier === 'medium_town' ? 4.0 : 3.0;
  const spokeCrossM = Math.abs(Math.sin(ang * spokeCount * 0.5 + phaseRad)) * Math.max(4.5, dist);
  const spokeWeight = dist > 4.0 ? (1.0 - smoothstep01(1.2, 11.5, spokeCrossM)) : 1.0;
  const roadWeight = smoothstep01(0.08, 0.58, roadFactor);

  const walkwayWeight = clamp(Math.max(plazaWeight, spokeWeight * 0.88, roadWeight), 0.0, 1.0);

  const stoneBlend = clamp(nBroad * 0.60 + nMid * 0.32 + nSoft * 0.08, 0.0, 1.0);
  const turfBlend = clamp(nBroad * 0.56 + nMid * 0.34 + (1.0 - nSoft) * 0.10, 0.0, 1.0);

  const stoneCol = lerpRgbHex(pal.stoneA, pal.stoneB, stoneBlend);
  const turfCol = lerpRgbHex(pal.turfA, pal.turfB, turfBlend);
  const softStoneCol = pal.stoneA === 0xd0d6c8 ? lerpRgbHex(pal.vergeHex, stoneCol, 0.72) : stoneCol;
  const baseCol = lerpRgbHex(turfCol, softStoneCol, walkwayWeight);

  // Subtle < 1.0% micro-grain (strictly < 4% adjacent luminance delta, zero checkerboard)
  const wvx = Math.floor(wx * 4.0);
  const wvz = Math.floor(wz * 4.0);
  const micro = (((hash3i(wvx, 97, wvz) & 255) / 255.0) - 0.5) * 0.010;
  const col = scaleRgbHex(baseCol, 1.0 + micro);

  return {
    col,
    walkwayWeight,
    allowMeadowFoliage: walkwayWeight < 0.58,
  };
}

function sampleConnectedUrbanInteriorGroundColor(wx, wz, wvx, wvz, zone, bedrockCol, roadFactor) {
  const res = sampleSmoothCulturalGroundColor(wx, wz, zone, roadFactor);
  let col = res.col;
  if (bedrockCol > 0) {
    col = lerpRgbHex(col, bedrockCol, 0.14);
  }
  return {
    col,
    allowMeadowFoliage: res.allowMeadowFoliage,
  };
}

function sampleOutwardTerritoryInfluenceGround(wx, wz, wvx, wvz, zone, baseGroundCol, bedrockCol, territoryWeight) {
  const patchStrength = clamp(territoryWeight, 0.0, 1.0);
  if (patchStrength <= 0.04) {
    return { col: baseGroundCol, suppressGrass: false };
  }
  const res = sampleSmoothCulturalGroundColor(wx, wz, zone, 0.0);
  let terrCol = res.col;
  if (bedrockCol > 0) {
    terrCol = lerpRgbHex(terrCol, bedrockCol, 0.14);
  }
  const finalCol = lerpRgbHex(baseGroundCol, terrCol, smoothstep01(0.04, 0.76, patchStrength));
  return {
    col: finalCol,
    suppressGrass: !res.allowMeadowFoliage && patchStrength > 0.52,
  };
}

let _sharedDirtyMaxY = 0;
const SHARED_CHUNK_VOXEL_VOLUME = new MicroVoxelVolume(64, MAX_CHUNK_VOXEL_SY, 64);
const SHARED_SUBSEA_VOXEL_VOLUME = new MicroVoxelVolume(64, SUBSEA_VOXEL_SY, 64);
const SCRATCH_PASS1_BITSET = new Uint8Array((MAX_CHUNK_VOXEL_SY * 4096) >>> 3);
const SCRATCH_AFTER_PASS2_DATA = new Uint32Array(MAX_CHUNK_VOXEL_SY * 4096);
const _SURFACE_REGISTRY_BY_MACRO_GRAPH = new WeakMap();

export function getSurfaceRegistryForMacroGraph(macroGraph, createIfMissing = false) {
  if (!macroGraph || typeof macroGraph !== 'object') return null;
  let reg = _SURFACE_REGISTRY_BY_MACRO_GRAPH.get(macroGraph) || null;
  if (!reg && createIfMissing) {
    reg = new SurfaceRegistry();
    _SURFACE_REGISTRY_BY_MACRO_GRAPH.set(macroGraph, reg);
  }
  return reg;
}

function snapshotPass1Bitset64(volume, maxWrittenY) {
  const maxY = Math.max(0, Math.min(volume.sy - 1, maxWrittenY >= 0 ? maxWrittenY : 0));
  const voxelCount = (maxY + 1) * 4096;
  const byteLen = voxelCount >>> 3;
  SCRATCH_PASS1_BITSET.fill(0, 0, byteLen);
  const vData = volume.data;
  for (let i = 0; i < voxelCount; i++) {
    if (vData[i] !== 0) {
      SCRATCH_PASS1_BITSET[i >>> 3] |= (1 << (i & 7));
    }
  }
  return voxelCount;
}

function snapshotAfterPass2Data64(volume, maxWrittenY) {
  const maxY = Math.max(0, Math.min(volume.sy - 1, maxWrittenY >= 0 ? maxWrittenY : 0));
  const voxelCount = (maxY + 1) * 4096;
  SCRATCH_AFTER_PASS2_DATA.set(volume.data.subarray(0, voxelCount), 0);
  return voxelCount;
}

function resolveGorgePoolWaterLevelY(wx, wz, rawWaterY) {
  if (Math.abs(wx) < 6.5) {
    if (wz >= -23.25 && wz <= -22.40) return 9.20;
    if (wz >= -20.55 && wz <= -19.35) return 5.60;
    if (wz >= -13.40 && wz <= -12.65) return 5.60;
    if (wz >= -10.30 && wz <= -9.10) return 2.00;
  }
  return rawWaterY;
}

/**
 * Extracts compact CSR multi-layer SurfaceSpan buffers from the final chunk voxel volume.
 * Excludes detached Pass-2 overhanging foliage canopy runs while preserving 100% of
 * ground terrain, stairs, plazas, bridges, indoor upper floors, water surfaces, and
 * vertical headroom clearances.
 */
function extractMultiLayerChunkSurfacePack64(
  cx,
  cz,
  volume,
  maxWrittenY,
  hasSubseaVoxels,
  subseaData,
  gridSamples,
  gridDim,
  features,
  pass1VoxelLimit,
  pass2VoxelLimit,
  hadPass2Writes
) {
  const baseWx = cx * CHUNK_SIZE_M;
  const baseWz = cz * CHUNK_SIZE_M;
  const vData = volume.data;
  const hiY = Math.min(volume.sy - 1, maxWrittenY >= 0 ? maxWrittenY : 0);
  const isTyped = Boolean(gridSamples && gridSamples.isTypedGrid);

  // Collect chunk bridge footprints for elevated bridge classification
  const bridgeBoxes = [];
  if (features && Array.isArray(features.structures)) {
    for (let i = 0; i < features.structures.length; i++) {
      const st = features.structures[i];
      if (!st) continue;
      if (st.type === 'stone_arch_bridge' || st.type === 'wood_suspension_bridge' || st.type === 'boardwalk') {
        bridgeBoxes.push({
          minX: (st.minX ?? baseWx) - 1.5,
          maxX: (st.maxX ?? baseWx + 16) + 1.5,
          minZ: (st.minZ ?? baseWz) - 1.5,
          maxZ: (st.maxZ ?? baseWz + 16) + 1.5,
          isBoardwalk: st.type === 'wood_suspension_bridge' || st.type === 'boardwalk',
        });
      }
    }
  }
  const hasBridgeRoads = Boolean(
    features && Array.isArray(features.roads) && features.roads.some((r) => r && r.isBridgeSpan)
  );

  // First pass: extract solid runs per column & base ground topVy for stair gradient detection
  const baseTopVyGrid = new Int16Array(CHUNK_COLUMN_COUNT);
  const colRuns = new Array(CHUNK_COLUMN_COUNT);
  const runBufBottom = new Int16Array(32);
  const runBufTop = new Int16Array(32);

  for (let lz = 0; lz < 64; lz++) {
    const zRow = lz << 6;
    for (let lx = 0; lx < 64; lx++) {
      const c = zRow + lx;
      let rCount = 0;

      // Subsea base run if column descends below Y = 0.0m
      if (hasSubseaVoxels && subseaData) {
        let inSub = false;
        let sb0 = 0;
        for (let svy = 0; svy < SUBSEA_VOXEL_SY; svy++) {
          const occ = subseaData[(svy << 12) + c] !== 0;
          if (occ && !inSub) {
            inSub = true;
            sb0 = svy - SUBSEA_VOXEL_SY;
          } else if (!occ && inSub) {
            if (rCount < 30) {
              runBufBottom[rCount] = sb0;
              runBufTop[rCount] = svy - 1 - SUBSEA_VOXEL_SY;
              rCount++;
            }
            inSub = false;
          }
        }
        if (inSub && rCount < 30) {
          runBufBottom[rCount] = sb0;
          runBufTop[rCount] = -1;
          rCount++;
        }
      }

      let inRun = false;
      let rb0 = 0;
      for (let vy = 0; vy <= hiY; vy++) {
        const vIdx = (vy << 12) + c;
        const val = vData[vIdx];
        if (val !== 0) {
          if (!inRun) {
            // Merge seamlessly with subsea top at vy = -1 -> vy = 0
            if (vy === 0 && rCount > 0 && runBufTop[rCount - 1] === -1) {
              inRun = true;
              rb0 = runBufBottom[rCount - 1];
              rCount--;
            } else {
              inRun = true;
              rb0 = vy;
            }
          }
        } else if (inRun) {
          const rt = vy - 1;
          if (rCount < 31) {
            runBufBottom[rCount] = rb0;
            runBufTop[rCount] = rt;
            rCount++;
          }
          inRun = false;
        }
      }
      if (inRun && rCount < 31) {
        runBufBottom[rCount] = rb0;
        runBufTop[rCount] = hiY;
        rCount++;
      }

      // Fallback if column had zero voxels
      if (rCount === 0) {
        const gk = (lz + 1) * gridDim + (lx + 1);
        const rawH = isTyped ? gridSamples.heights[gk] : (gridSamples?.[gk]?.height ?? 0);
        const fallbackVy = Math.floor(rawH / TERRAIN_VOXEL_SIZE);
        runBufBottom[0] = fallbackVy - 1;
        runBufTop[0] = fallbackVy;
        rCount = 1;
      }

      const groundTopVy = runBufTop[0];
      baseTopVyGrid[c] = groundTopVy;

      // Filter out detached Pass-2 overhanging tree canopy runs (bottomVy >= groundTopVy + 2 and Pass-2 only)
      const kept = [];
      for (let r = 0; r < rCount; r++) {
        const bVy = runBufBottom[r];
        const tVy = runBufTop[r];
        if (r > 0 && hadPass2Writes && tVy >= 0 && bVy >= groundTopVy + 2) {
          const topIdx = (tVy << 12) + c;
          const wasPass1 =
            topIdx < pass1VoxelLimit &&
            (SCRATCH_PASS1_BITSET[topIdx >>> 3] & (1 << (topIdx & 7))) !== 0;
          const unchangedSincePass2 =
            topIdx < pass2VoxelLimit && SCRATCH_AFTER_PASS2_DATA[topIdx] === vData[topIdx];
          if (!wasPass1 && unchangedSincePass2) {
            continue;
          }
        }
        kept.push(bVy, tVy);
      }
      colRuns[c] = kept;
    }
  }

  // Second pass: assemble final CSR spans (including water_surface spans where applicable)
  const offsets = new Uint32Array(CHUNK_COLUMN_COUNT + 1);
  const tmpBottomY = [];
  const tmpTopY = [];
  const tmpHeadroom = [];
  const tmpFlags = [];
  const tmpFloorId = [];
  const tmpKind = [];

  for (let lz = 0; lz < 64; lz++) {
    const zRow = lz << 6;
    const wz = baseWz + (lz + 0.5) * TERRAIN_VOXEL_SIZE;
    for (let lx = 0; lx < 64; lx++) {
      const c = zRow + lx;
      offsets[c] = tmpTopY.length;

      const wx = baseWx + (lx + 0.5) * TERRAIN_VOXEL_SIZE;
      const gk = (lz + 1) * gridDim + (lx + 1);
      const rawWaterY = isTyped ? gridSamples.waterYs[gk] : (gridSamples?.[gk]?.waterY ?? WATER_LEVEL_Y);
      const effWaterY = resolveGorgePoolWaterLevelY(wx, wz, rawWaterY);
      const hasWater = isTyped
        ? ((gridSamples.flags[gk] & 3) !== 0)
        : Boolean(gridSamples?.[gk]?.isWater || gridSamples?.[gk]?.isWaterfall);
      const hasMacroBridge = isTyped
        ? ((gridSamples.flags[gk] & 4) !== 0)
        : Boolean(gridSamples?.[gk] && gridSamples[gk].bridgeY !== null);
      const hasRoadFactor = isTyped
        ? (gridSamples.roadFactors[gk] > 0.003)
        : ((gridSamples?.[gk]?.roadFactor ?? 0) > 0.003);
      const isLava = SCRATCH_LAVA_MASK_64[c] !== 0;

      let inBridgeStruct = hasMacroBridge || (hasBridgeRoads && hasRoadFactor);
      let isWoodBoardwalk = false;
      if (bridgeBoxes.length > 0) {
        for (let b = 0; b < bridgeBoxes.length; b++) {
          const bb = bridgeBoxes[b];
          if (wx >= bb.minX && wx <= bb.maxX && wz >= bb.minZ && wz <= bb.maxZ) {
            inBridgeStruct = true;
            if (bb.isBoardwalk) isWoodBoardwalk = true;
            break;
          }
        }
      }

      const runs = colRuns[c];
      const solidSpanCount = runs.length >>> 1;
      const cellSpans = [];

      for (let r = 0; r < solidSpanCount; r++) {
        const bVy = runs[r * 2];
        const tVy = runs[r * 2 + 1];
        const bottomY = normalizeZero(bVy * TERRAIN_VOXEL_SIZE);
        const topY = normalizeZero((tVy + 1) * TERRAIN_VOXEL_SIZE);
        const nextSolidBottomY =
          r + 1 < solidSpanCount
            ? normalizeZero(runs[(r + 1) * 2] * TERRAIN_VOXEL_SIZE)
            : Infinity;
        const headroomM = Number.isFinite(nextSolidBottomY)
          ? Math.max(0, nextSolidBottomY - topY)
          : UNBOUNDED_HEADROOM_M;

        let flags = SurfaceFlags.WALKABLE;
        let kindCode = SURFACE_CODE_BY_KIND[SurfaceKind.TERRAIN];

        if (r === 0) {
          if (isLava) {
            flags = SurfaceFlags.LAVA | SurfaceFlags.DIFFICULT_TERRAIN;
            kindCode = SURFACE_CODE_BY_KIND[SurfaceKind.LAVA_SURFACE];
          } else if (hasWater && effWaterY - topY > 0.30) {
            flags = SurfaceFlags.DIFFICULT_TERRAIN;
            kindCode = SURFACE_CODE_BY_KIND[SurfaceKind.SUBMERGED_BED];
          } else {
            // Detect 1-voxel stepped stair tread across cardinal neighbors
            const nVy = lz > 0 ? baseTopVyGrid[c - 64] : tVy;
            const sVy = lz < 63 ? baseTopVyGrid[c + 64] : tVy;
            const wVy = lx > 0 ? baseTopVyGrid[c - 1] : tVy;
            const eVy = lx < 63 ? baseTopVyGrid[c + 1] : tVy;
            const isStairGradient =
              (nVy - tVy === 1 && tVy - sVy === 1) ||
              (sVy - tVy === 1 && tVy - nVy === 1) ||
              (eVy - tVy === 1 && tVy - wVy === 1) ||
              (wVy - tVy === 1 && tVy - eVy === 1);
            if (isStairGradient) {
              flags = SurfaceFlags.WALKABLE | SurfaceFlags.STAIRS;
              kindCode = SURFACE_CODE_BY_KIND[SurfaceKind.STAIR];
            }
          }
        } else if (inBridgeStruct) {
          flags = SurfaceFlags.WALKABLE | SurfaceFlags.BRIDGE;
          kindCode = SURFACE_CODE_BY_KIND[isWoodBoardwalk ? SurfaceKind.BOARDWALK : SurfaceKind.BRIDGE_DECK];
        } else {
          flags = SurfaceFlags.WALKABLE | SurfaceFlags.INDOOR;
          kindCode = SURFACE_CODE_BY_KIND[SurfaceKind.INDOOR_FLOOR];
        }

        cellSpans.push({
          bottomY,
          topY,
          headroomM,
          flags,
          floorId: r,
          kindCode,
        });
      }

      // Coexisting water_surface span (e.g. river beneath a bridge arch or lake surface)
      const groundTopY = cellSpans[0].topY;
      if (!isLava && hasWater && effWaterY > groundTopY + 0.05) {
        let waterCeilingY = Infinity;
        for (let r = 1; r < solidSpanCount; r++) {
          const candBottomY = runs[r * 2] * TERRAIN_VOXEL_SIZE;
          if (candBottomY > effWaterY) {
            waterCeilingY = candBottomY;
            break;
          }
        }
        const waterHeadroom = Number.isFinite(waterCeilingY)
          ? Math.max(0, waterCeilingY - effWaterY)
          : UNBOUNDED_HEADROOM_M;
        cellSpans.push({
          bottomY: groundTopY,
          topY: normalizeZero(effWaterY),
          headroomM: waterHeadroom,
          flags: SurfaceFlags.WATER,
          floorId: 0,
          kindCode: SURFACE_CODE_BY_KIND[SurfaceKind.WATER_SURFACE],
        });
        cellSpans.sort((a, b) => (a.topY !== b.topY ? a.topY - b.topY : a.bottomY - b.bottomY));
      }

      for (let j = 0; j < cellSpans.length; j++) {
        const sp = cellSpans[j];
        tmpBottomY.push(sp.bottomY);
        tmpTopY.push(sp.topY);
        tmpHeadroom.push(sp.headroomM);
        tmpFlags.push(sp.flags);
        tmpFloorId.push(sp.floorId);
        tmpKind.push(sp.kindCode);
      }
    }
  }

  offsets[CHUNK_COLUMN_COUNT] = tmpTopY.length;
  return {
    offsets,
    bottomY: new Float32Array(tmpBottomY),
    topY: new Float32Array(tmpTopY),
    headroomM: new Float32Array(tmpHeadroom),
    flags: new Uint16Array(tmpFlags),
    floorIds: new Int16Array(tmpFloorId),
    kindCodes: new Uint8Array(tmpKind),
  };
}
(function _microWarmMesherKernel() {
  const v = SHARED_CHUNK_VOXEL_VOLUME;
  v.sy = 10;
  for (let pass = 0; pass < 2; pass++) {
    for (let z = 2; z < 42; z++) {
      for (let x = 2; x < 42; x++) {
        const col = ((x + z * 3) & 3) === 0 ? 0x687d3f : 0x556932;
        v.data[(2 << 12) + (z << 6) + x] = col;
        if (((x ^ z) & 3) === 0) v.data[(3 << 12) + (z << 6) + x] = 0x7d8c49;
      }
    }
    v.data[(4 << 12) + (6 << 6) + 6] = ((MAT_EMISSIVE << 24) | 0xffb347) >>> 0;
    const g = fastBuildGreedyGeometry(v, TERRAIN_VOXEL_SIZE, { x: 0, y: 0, z: 0 }, 2, 4);
    g.geometry.dispose();
    if (g.emissiveGeometry) g.emissiveGeometry.dispose();
  }
  v.data.fill(0, 0, 10 * 4096);
  v.sy = 112;
  _sharedDirtyMaxY = 0;
})();

/* ============================================================================
 * 1. ChunkStreamer3D — Dynamic 16m x 16m (64 x H x 64) Time-Sliced World Streamer
 * ========================================================================== */

const _primedMacroGraphs = new WeakSet();
let _sharedWaterwheelGeom = null;
let _sharedWaterwheelRadius = 0;

const PROP_BEARING_STRUCTURE_TYPES = new Set([
  'stone_arch_bridge',
  'blacksmith_smithy',
  'half_timbered_inn',
  'walled_town_fortifications',
  'gothic_chapel',
  'town_market_plaza',
  'sunken_abbey_ruins',
  'goblin_outpost',
  'silverwatch_keep',
  'abyss_cathedral',
]);
const HARDCODED_PLAZA_LANTERN_COORDS = Object.freeze([
  [21.4, 34.1],
  [30.6, 34.1],
  [185.4, 153.6],
  [194.6, 153.6],
]);
const STREAMING_RUNTIME_KEYS = new Set([
  'workerPool',
  'uploadQueue',
  'workerFactory',
  'bufferScope',
  'bufferOwnership',
  'nowFn',
  'onMount',
]);
const STREAMING_DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function resolveStreamerPolicy(streamingInput) {
  if (streamingInput === undefined || streamingInput === null) {
    return { policy: null, runtime: {} };
  }
  if (typeof streamingInput !== 'object' || Array.isArray(streamingInput)) {
    return { policy: streamingOptions(streamingInput), runtime: {} };
  }
  const proto = Object.getPrototypeOf(streamingInput);
  if (proto !== Object.prototype && proto !== null) {
    return { policy: streamingOptions(streamingInput), runtime: {} };
  }
  if (
    typeof streamingInput.ok === 'boolean' &&
    typeof streamingInput.useWorkers === 'boolean' &&
    streamingInput.limits &&
    typeof streamingInput.limits === 'object'
  ) {
    return { policy: streamingInput, runtime: {} };
  }
  const names = Object.getOwnPropertyNames(streamingInput);
  for (let i = 0; i < names.length; i++) {
    const k = names[i];
    if (STREAMING_DANGEROUS_KEYS.has(k)) {
      return { policy: streamingOptions(streamingInput), runtime: {} };
    }
    const desc = Object.getOwnPropertyDescriptor(streamingInput, k);
    if (!desc || desc.get || desc.set) {
      return { policy: streamingOptions(streamingInput), runtime: {} };
    }
  }
  const pureInput = {};
  const runtime = {};
  for (let i = 0; i < names.length; i++) {
    const k = names[i];
    if (STREAMING_RUNTIME_KEYS.has(k)) {
      runtime[k] = streamingInput[k];
    } else {
      pureInput[k] = streamingInput[k];
    }
  }
  return { policy: streamingOptions(pureInput), runtime };
}

export class ChunkStreamer3D {
  /**
   * @param {THREE.Scene | THREE.Group} scene
   * @param {import('./MacroWorldGraph.js').MacroWorldGraph} macroGraph
   * @param {object} [options]
   */
  constructor(scene, macroGraph, options = {}) {
    this.scene = scene;
    this.macroGraph = macroGraph;
    this.wonderWorld = options.wonderWorld ?? null;
    this.renderRadius = Math.max(3, options.renderRadius ?? 4); // >= 7x7..9x9 (112m..144m) seamless horizon
    this.unloadRadius = options.unloadRadius ?? (this.renderRadius + 1);
    this.maxChunksPerFrame = Math.min(6, Math.max(3, options.maxChunksPerFrame ?? 4));
    this.frameBudgetMs = options.frameBudgetMs ?? 16.0;
    this.enableDynamicLights = options.enableDynamicLights ?? true;
    this.fastBoot = Boolean(options.fastBoot);
    this.headlessDataOnly = Boolean(options.headlessDataOnly);
    const resolvedStreaming = resolveStreamerPolicy(options.streaming);
    this.streamingPolicy = resolvedStreaming.policy;
    this._streamingRuntime = {
      workerPool: resolvedStreaming.runtime.workerPool ?? options.workerPool ?? null,
      uploadQueue: resolvedStreaming.runtime.uploadQueue ?? options.uploadQueue ?? null,
      workerFactory: resolvedStreaming.runtime.workerFactory ?? options.workerFactory ?? null,
      bufferScope: resolvedStreaming.runtime.bufferScope ?? options.bufferScope ?? options.resourceScope ?? null,
      bufferOwnership: resolvedStreaming.runtime.bufferOwnership ?? options.bufferOwnership ?? null,
      nowFn: resolvedStreaming.runtime.nowFn ?? options.nowFn ?? null,
      onMount: resolvedStreaming.runtime.onMount ?? null,
    };
    this._streamingExplicitlyDisabled = false;
    this._streamingDisabledReason = null;
    this.frameUploadBudgetMs = Math.max(0.25, Number(options.frameUploadBudgetMs ?? 1.5));
    if (this.streamingPolicy !== null) {
      if (!this.streamingPolicy.ok) {
        this.useWorkers = false;
        this._streamingExplicitlyDisabled = true;
        this._streamingDisabledReason = this.streamingPolicy.reason;
      } else if (this.headlessDataOnly) {
        this.useWorkers = false;
        this._streamingExplicitlyDisabled = true;
        this._streamingDisabledReason = this.streamingPolicy.enabled
          ? STREAMING_FALLBACK_REASONS.HEADLESS_DATA_ONLY
          : this.streamingPolicy.reason;
      } else if (!this.streamingPolicy.enabled || !this.streamingPolicy.useWorkers) {
        this.useWorkers = false;
        this._streamingExplicitlyDisabled = true;
        this._streamingDisabledReason = this.streamingPolicy.reason;
      } else {
        this.useWorkers = true;
        this.frameUploadBudgetMs = this.streamingPolicy.frameUploadBudgetMs;
      }
    } else {
      this.useWorkers = Boolean(options.useWorkers) && !this.headlessDataOnly;
      if (!this.useWorkers) {
        this._streamingDisabledReason = this.headlessDataOnly
          ? STREAMING_FALLBACK_REASONS.HEADLESS_DATA_ONLY
          : STREAMING_FALLBACK_REASONS.DISABLED_BY_DEFAULT;
      }
    }
    this.streamingEpoch = Number.isInteger(options.initialEpoch) && options.initialEpoch >= 0 ? options.initialEpoch : 0;
    this.worldId =
      typeof options.worldId === 'string' && options.worldId.trim().length > 0
        ? options.worldId.trim()
        : null;
    this.generatorVersion =
      Number.isInteger(options.generatorVersion) && options.generatorVersion >= 1
        ? options.generatorVersion
        : DEFAULT_CHUNK_GENERATOR_VERSION;

    if (this.headlessDataOnly) {
      this.rootGroup = null;
      this.pbrMaterial = null;
      this.emissiveMaterial = null;
      this.waterMaterial = null;
      this.microFoliage = null;
    } else {
      this.rootGroup = new THREE.Group();
      this.rootGroup.name = 'MicroVoxelDioramaWorld';
      if (this.scene && typeof this.scene.add === 'function') {
        this.scene.add(this.rootGroup);
      }

      // Shared GPU Materials across all streamed chunks
      this.pbrMaterial = options.pbrMaterial || createVoxelPBRMaterial();
      this.emissiveMaterial = options.emissiveMaterial || createVoxelEmissiveMaterial();
      this.waterMaterial = options.waterMaterial || createWaterfallAndRiverMaterial({
        flowDir: { x: 0.05, y: 1.0 },
        flowSpeed: 1.18,
      });

      // Next-Gen 6-Pool GPU Instanced 0.025m~0.055m Wind-Swaying Micro-Foliage & Volumetric Canopy System
      this.microFoliage =
        options.enableMicroFoliage === false || options.microFoliage === false
          ? null
          : new InstancedMicroFoliage3D(this.rootGroup, options.microFoliageOptions || {});
    }

    this.loadedChunks = new Map(); // key "cx,cz" -> chunkRecord
    this.pendingQueue = [];        // sorted array of { cx, cz, key, distSq }
    this.pendingSet = new Set();

    this.animatedProps = [];       // waterwheels, chimney smoke, flickering lights
    this._sharedSplashGeoms = null;
    this._sharedSplashMaterials = null;
    this._sharedSmokeGeoms = null;
    this._sharedStreetLanternGeoms = null;
    this._sharedChunkVolume = SHARED_CHUNK_VOXEL_VOLUME;
    this._lastCenterCx = null;
    this._lastCenterCz = null;
    this._focusX = 0;
    this._focusZ = 0;
    this._elapsed = 0;
    this._primedInitial = false;
    this._treeCellCache = new Map();
    this._forestDebrisCellCache = new Map();
    this._heroTreesResolved = null;
    this._initialGridSnapshots = new Map();

    // Zero-Clipping Structure Footprint Exclusion Registry (synced with InstancedMicroFoliage3D)
    this.exclusionZones = [];
    this._exclusionById = new Map();
    this.structureExclusionBoxes = [];
    this._structureExclusionById = new Map();
    this.workerPool = null;
    this._ownsWorkerPool = false;
    this.uploadQueue = null;
    this._ownsUploadQueue = false;
    this._asyncDispatchedKeys = new Set();
    this._asyncDispatchMeta = new Map();
    this._pendingUploadMeta = new Map();
    this._hasEnabledWorkers = false;
    this._syncFallbackCounts = Object.create(null);
    this._syncFallbackByKey = new Map();
    this._syncFallbackTotal = 0;
    this._lastSyncFallback = null;
    this._rejectedUploadCounts = Object.create(null);
    this._rejectedUploadTotal = 0;
    this._lastRejectedUpload = null;
    this._microFoliageEmptyCache = new Map();
    this._releasedPreparedGeometries = new WeakSet();
    this._disposed = false;
    this._queueBackpressureCount = 0;
    this._builtinsLocked = false;
    this._builtinsModified = false;
    this._hasNonBuiltinExclusions = false;
    this._exclusionRevision = 0;
    this._observerPose = { x: 0, z: 0, forwardX: 0, forwardZ: 1, vx: 0, vz: 0 };
    if (this.headlessDataOnly) {
      this.surfaceRegistry = options.surfaceRegistry || null;
      this._ownsSurfaceRegistry = false;
    } else if (options.surfaceRegistry instanceof SurfaceRegistry) {
      this.surfaceRegistry = options.surfaceRegistry;
      this._ownsSurfaceRegistry = false;
      if (this.macroGraph) {
        _SURFACE_REGISTRY_BY_MACRO_GRAPH.set(this.macroGraph, this.surfaceRegistry);
      }
    } else {
      this.surfaceRegistry = new SurfaceRegistry();
      this._ownsSurfaceRegistry = true;
      if (this.macroGraph) {
        _SURFACE_REGISTRY_BY_MACRO_GRAPH.set(this.macroGraph, this.surfaceRegistry);
      }
    }

    this._initBuiltinExclusionZones(options.exclusionZones);

    if (
      !this._streamingExplicitlyDisabled &&
      (this.useWorkers ||
        this._streamingRuntime.workerPool ||
        this._streamingRuntime.uploadQueue)
    ) {
      this.enableWorkerStreaming(options);
    }

    if (!this.headlessDataOnly && this.macroGraph && typeof this.macroGraph.sampleChunkGrid === 'function') {
      const primeCoords = !_primedMacroGraphs.has(this.macroGraph)
        ? [[-2, -2], [2, -2], [-2, 2], [2, 2], [0, 0], [1, -1]]
        : [];
      if (primeCoords.length > 0) {
        _primedMacroGraphs.add(this.macroGraph);
        for (let i = 0; i < primeCoords.length; i++) {
          const pcx = primeCoords[i][0], pcz = primeCoords[i][1];
          const g = this.macroGraph.sampleChunkGrid(pcx, pcz);
          this._initialGridSnapshots.set(`${pcx},${pcz}`, {
            isTypedGrid: true,
            maxGroundM: g.maxGroundM,
            heights: g.heights.slice(),
            waterYs: g.waterYs.slice(),
            roadFactors: g.roadFactors.slice(),
            riverFactors: g.riverFactors.slice(),
            cliffiness: g.cliffiness.slice(),
            moistures: g.moistures.slice(),
            flags: g.flags.slice(),
            biomeIds: g.biomeIds.slice(),
          });
          if (i === 0) {
            const vol = this._sharedChunkVolume;
            vol.sy = 64;
            const painter = new ChunkWorldPainter(vol, pcx, pcz);
            this._paintTerrainAndFlora(vol, painter, g, 66);
            this._stampConiferPine(painter, pcx * 16 + 6, g.maxGroundM, pcz * 16 + 6, 1.0);
            this._stampAutumnBroadleafOak(painter, pcx * 16 + 10, g.maxGroundM, pcz * 16 + 10, 1.0, 0.5);
            vol.data.fill(0, 0, (painter.maxWrittenY + 1) * 4096);
            _sharedDirtyMaxY = 0;
          }
        }
      }
    }
  }

  static chunkKey(cx, cz) {
    return `${cx},${cz}`;
  }

  _initBuiltinExclusionZones(customZones) {
    if (this.microFoliage && typeof this.microFoliage.getExclusionZones === 'function') {
      const baseZones = this.microFoliage.getExclusionZones();
      for (let i = 0; i < baseZones.length; i++) {
        const bz = baseZones[i];
        this._storeLocalExclusionZone(bz);
      }
    } else {
      for (let i = 0; i < HEADLESS_BUILTIN_FOLIAGE_EXCLUSION_ZONES.length; i++) {
        const norm = normalizeExclusionZoneInput({
          ...HEADLESS_BUILTIN_FOLIAGE_EXCLUSION_ZONES[i],
          builtin: true,
        });
        if (norm) this._storeLocalExclusionZone(norm);
      }
    }

    // Dynamically register all MacroWorldGraph architectural footprints, bridges, guild booths & market stalls
    if (this.macroGraph) {
      if (Array.isArray(this.macroGraph.structures)) {
        for (let i = 0; i < this.macroGraph.structures.length; i++) {
          const st = this.macroGraph.structures[i];
          if (st && typeof st.minX === 'number' && typeof st.maxX === 'number') {
            this.registerExclusionZone({
              id: `struct_${st.id || i}`,
              minX: st.minX,
              minZ: st.minZ,
              maxX: st.maxX,
              maxZ: st.maxZ,
              pad: st.type === 'wooden_ladder' ? 0.5 : 0.75,
              builtin: true,
            });
          }
        }
      }

      if (Array.isArray(this.macroGraph.outerRoadBridges)) {
        for (let i = 0; i < this.macroGraph.outerRoadBridges.length; i++) {
          const br = this.macroGraph.outerRoadBridges[i];
          if (br && typeof br.minX === 'number') {
            this.registerExclusionZone({
              id: `outer_bridge_${i}`,
              minX: br.minX,
              minZ: br.minZ,
              maxX: br.maxX,
              maxZ: br.maxZ,
              pad: 1.2,
              builtin: true,
            });
          } else if (br && typeof br.ax === 'number' && typeof br.bx === 'number') {
            this.registerExclusionZone({
              id: `outer_bridge_${i}`,
              minX: Math.min(br.ax, br.bx) - 4.0,
              minZ: Math.min(br.az, br.bz) - 4.0,
              maxX: Math.max(br.ax, br.bx) + 4.0,
              maxZ: Math.max(br.az, br.bz) + 4.0,
              pad: 1.0,
              builtin: true,
            });
          }
        }
      }

      if (this.macroGraph.anchorMap && typeof this.macroGraph.anchorMap.get === 'function') {
        const highTown = this.macroGraph.anchorMap.get('anchor_high_town');
        if (highTown && typeof highTown.x === 'number') {
          this.registerExclusionZone({
            id: 'high_town_guild_and_market_stalls',
            minX: highTown.x - 36.0,
            minZ: highTown.z - 36.0,
            maxX: highTown.x + 36.0,
            maxZ: highTown.z + 36.0,
            pad: 0.8,
            builtin: true,
          });
          this.registerExclusionZone({
            id: 'high_town_south_gate_stair_apron',
            minX: highTown.x - 8.5,
            minZ: highTown.z + 32.0,
            maxX: highTown.x + 8.5,
            maxZ: highTown.z + 45.0,
            pad: 0.6,
            builtin: true,
          });
        }

        const sunkenAbbey = this.macroGraph.anchorMap.get('anchor_sunken_abbey');
        if (sunkenAbbey && typeof sunkenAbbey.x === 'number') {
          this.registerExclusionZone({
            id: 'sunken_abbey_cloister_and_crypt',
            minX: sunkenAbbey.x - 27.5,
            minZ: sunkenAbbey.z - 25.5,
            maxX: sunkenAbbey.x + 25.0,
            maxZ: sunkenAbbey.z + 21.0,
            pad: 0.6,
            builtin: true,
          });
        }

        const goblinWatch = this.macroGraph.anchorMap.get('anchor_goblin_watch');
        if (goblinWatch && typeof goblinWatch.x === 'number') {
          this.registerExclusionZone({
            id: 'goblin_watch_broken_bridge_compound',
            minX: goblinWatch.x - 22.5,
            minZ: goblinWatch.z - 22.5,
            maxX: goblinWatch.x + 22.5,
            maxZ: goblinWatch.z + 23.0,
            pad: 0.6,
            builtin: true,
          });
        }

        const factionKeep = this.macroGraph.anchorMap.get('anchor_faction_keep');
        if (factionKeep && typeof factionKeep.x === 'number') {
          this.registerExclusionZone({
            id: 'silverwatch_keep_citadel_and_ramp',
            minX: factionKeep.x - 28.0,
            minZ: factionKeep.z - 28.0,
            maxX: factionKeep.x + 28.0,
            maxZ: factionKeep.z + 35.5,
            pad: 0.8,
            builtin: true,
          });
        }

        const abyssCathedral = this.macroGraph.anchorMap.get('anchor_abyss_cathedral');
        if (abyssCathedral && typeof abyssCathedral.x === 'number') {
          this.registerExclusionZone({
            id: 'abyss_cathedral_sanctum_and_viaduct',
            minX: abyssCathedral.x - 26.0,
            minZ: abyssCathedral.z - 32.0,
            maxX: abyssCathedral.x + 26.0,
            maxZ: abyssCathedral.z + 37.0,
            pad: 0.8,
            builtin: true,
          });
        }
      }
    }

    // Register 3D Adventurers' Guild Hall Buildings & Granite Forecourt Plazas (100% Zero Flora/Rock/Fence Clipping)
    this.registerStructureExclusionBox({
      id: 'guild_hall_mill_gorge_building_and_forecourt',
      minX: 17.6,
      minZ: 18.4,
      maxX: 33.8,
      maxZ: 35.4,
      minY: 4.5,
      maxY: 18.5,
      pad: 1.05,
      builtin: true,
    });
    this.registerStructureExclusionBox({
      id: 'guild_hall_mill_gorge_connecting_walkway',
      minX: 17.8,
      minZ: 9.8,
      maxX: 21.4,
      maxZ: 19.2,
      minY: 5.0,
      maxY: 9.5,
      pad: 0.55,
      builtin: true,
    });
    this.registerStructureExclusionBox({
      id: 'guild_hall_silverwatch_citadel_and_forecourt',
      minX: 182.0,
      minZ: 137.4,
      maxX: 198.0,
      maxZ: 154.6,
      minY: 5.8,
      maxY: 20.0,
      pad: 0.95,
      builtin: true,
    });
    if (this.macroGraph && this.macroGraph.anchorMap && typeof this.macroGraph.anchorMap.get === 'function') {
      const highTownGuildAnc = this.macroGraph.anchorMap.get('anchor_high_town');
      if (highTownGuildAnc && typeof highTownGuildAnc.x === 'number') {
        this.registerStructureExclusionBox({
          id: 'guild_hall_ravencrown_grand_hq_and_forecourt',
          minX: highTownGuildAnc.x - 11.0,
          minZ: highTownGuildAnc.z - 28.6,
          maxX: highTownGuildAnc.x + 3.4,
          maxZ: highTownGuildAnc.z - 15.8,
          minY: 6.0,
          maxY: 19.5,
          pad: 0.75,
          builtin: true,
        });
      }
    }

    // Register distant Royal Capitals, Medium Towns, Small Villages & Colossal Boss Arenas against wild tree trunk intrusion
    this._settlementExclusions = [];
    if (this.macroGraph) {
      if (typeof this.macroGraph.getMacroSettlementPlacements === 'function') {
        const placements = this.macroGraph.getMacroSettlementPlacements();
        for (let i = 0; i < placements.length; i++) {
          const st = placements[i];
          const coreR = st.tier === 'royal_capital' ? 44.0 : st.tier === 'medium_town' ? 25.0 : 14.0;
          this._settlementExclusions.push({ x: st.x, z: st.z, rSq: coreR * coreR });
        }
      }
      if (typeof this.macroGraph.getMacroGrandArenaSites === 'function') {
        const arenas = this.macroGraph.getMacroGrandArenaSites();
        for (let i = 0; i < arenas.length; i++) {
          const ar = arenas[i];
          const r = (ar.flatRadiusM || 45.0) + 4.0;
          this._settlementExclusions.push({ x: ar.x, z: ar.z, rSq: r * r });
        }
      }
      if (typeof this.macroGraph.getLabyrinthSurfaceEntrances === 'function') {
        const labEnts = this.macroGraph.getLabyrinthSurfaceEntrances();
        for (let i = 0; i < labEnts.length; i++) {
          const ent = labEnts[i];
          const rTree = (ent.rimRadiusM || 13.5) + 3.0;
          this._settlementExclusions.push({ x: ent.x, z: ent.z, rSq: rTree * rTree });
          const rShaft = (ent.skylightShaftRadiusM || 3.25) + 0.85;
          this.registerExclusionZone({
            id: `labyrinth_shaft_${ent.id}`,
            minX: ent.x - rShaft,
            minZ: ent.z - rShaft,
            maxX: ent.x + rShaft,
            maxZ: ent.z + rShaft,
            pad: 0.35,
            builtin: true,
          });
        }
      }
    }

    this._builtinsLocked = true;
    if (Array.isArray(customZones)) {
      for (let i = 0; i < customZones.length; i++) {
        this.registerExclusionZone(customZones[i]);
      }
    }

    this._initSettlementAndTerritoryZones();
  }

  _initSettlementAndTerritoryZones() {
    this._territoryZones = [];
    const mg = this.macroGraph;
    if (!mg) return;

    const mapPolityTheme = (rawPolity, surfaceProf = '', fallback = 'polity_morningstar') => {
      const p = `${String(rawPolity || '')} ${String(surfaceProf || '')}`.toLowerCase();
      if (p.includes('copperanvil') || p.includes('dwarf') || p.includes('slag_and_basalt')) return 'polity_copperanvil';
      if (p.includes('druid')) return 'neutral_sylvan_druids';
      if (p.includes('emerald') || p.includes('elf') || p.includes('sylvan_moss')) return 'polity_emeraldbough';
      if (p.includes('clockwork') || p.includes('relic') || p.includes('titan')) return 'neutral_clockwork_relic';
      if (p.includes('monastic') || p.includes('monastery') || p.includes('astral') || p.includes('ascetic')) return 'neutral_alpine_monastery';
      if (p.includes('ironthorn') || p.includes('alpine_slate_and_frost')) return 'polity_ironthorn';
      if (p.includes('cinder') || p.includes('obsidian') || p.includes('abyss')) return 'cinder_obsidian';
      if (p.includes('nomad') || p.includes('steppe')) return 'neutral_steppe_nomads';
      if (p.includes('mistfen') || p.includes('fen') || p.includes('apothecary') || p.includes('swamp') || p.includes('myconid')) return 'neutral_fen_apothecaries';
      if (p.includes('coastal_coral') || p.includes('shell_marl') || p.includes('cartographer')) return 'neutral_coastal_cartographers';
      if (p.includes('caravan') || p.includes('merchant') || p.includes('harbor_league')) return 'neutral_free_caravaneers';
      if (p.includes('morningstar') || p.includes('cultivated_loam') || p.includes('human')) return 'polity_morningstar';
      return fallback;
    };

    const computeSiteDatumY = (cx, cz, coreR, fallbackY) => {
      if (typeof mg.sampleMacro !== 'function') return fallbackY;
      const cs = mg.sampleMacro(cx, cz);
      const centerH = (cs && typeof cs.height === 'number') ? cs.height : fallbackY;
      if (coreR <= 1.0) return centerH;
      let sumH = centerH;
      let count = 1;
      let maxDryH = centerH;
      const probeR = coreR * 0.48;
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2.0;
        const ps = mg.sampleMacro(cx + Math.cos(ang) * probeR, cz + Math.sin(ang) * probeR);
        if (ps && typeof ps.height === 'number' && !ps.isWater && !ps.isLava) {
          sumH += ps.height;
          count++;
          if (ps.height > maxDryH) maxDryH = ps.height;
        }
      }
      const meanH = sumH / count;
      const lifted = meanH * 0.70 + Math.min(centerH + 1.8, maxDryH) * 0.30;
      return Math.round(lifted * 4.0) * 0.25;
    };

    const addZone = (spec) => {
      if (!spec || !Number.isFinite(spec.x) || !Number.isFinite(spec.z)) return;
      if (Math.hypot(spec.x, spec.z) < 72.0) return;
      for (let i = 0; i < this._territoryZones.length; i++) {
        const ex = this._territoryZones[i];
        if (Math.hypot(ex.x - spec.x, ex.z - spec.z) < 28.0) return;
      }
      const coreR = Math.max(0.0, Number(spec.coreR ?? 24.0));
      const rampSpanM = coreR > 0 ? Math.max(14.0, Number(spec.rampSpanM ?? 18.0)) : 0.0;
      const territoryExtendM = Math.max(25.0, Number(spec.territoryExtendM ?? 42.0));
      const totalR = coreR + territoryExtendM;
      const datumY = spec.preserveMacroElevation
        ? Number(spec.baseY ?? 7.0)
        : computeSiteDatumY(spec.x, spec.z, coreR, Number(spec.baseY ?? 7.0));
      const phaseRad = ((hash3i(Math.round(spec.x), 31, Math.round(spec.z)) & 1023) / 1024.0) * Math.PI * 2.0;
      this._territoryZones.push({
        id: spec.id || `terr_${this._territoryZones.length}`,
        x: spec.x,
        z: spec.z,
        tier: spec.tier || 'medium_town',
        themeKey: spec.themeKey || 'polity_morningstar',
        coreR,
        rampSpanM,
        territoryExtendM,
        totalR,
        totalRSq: (totalR + 8.0) * (totalR + 8.0),
        datumY,
        levelStrength: Number(spec.levelStrength ?? 0.88),
        preserveMacroElevation: Boolean(spec.preserveMacroElevation),
        anchorKind: spec.anchorKind || null,
        phaseRad,
      });
    };

    if (typeof mg.getMacroSettlementPlacements === 'function') {
      const placements = mg.getMacroSettlementPlacements();
      for (let i = 0; i < placements.length; i++) {
        const st = placements[i];
        const isCap = st.tier === 'royal_capital';
        const isTown = st.tier === 'medium_town';
        addZone({
          id: st.id,
          x: st.x,
          z: st.z,
          baseY: st.baseY,
          tier: st.tier,
          themeKey:
            (String(st.subtype || '').includes('harbor') ||
              String(st.subtype || '').includes('port') ||
              st.macroZone === 'ocean_coast')
              ? 'neutral_coastal_cartographers'
              : mapPolityTheme(st.polityId),
          coreR: isCap ? 54.0 : isTown ? 33.0 : 19.0,
          rampSpanM: isCap ? 20.0 : isTown ? 18.0 : 15.0,
          territoryExtendM: isCap ? 64.0 : isTown ? 46.0 : 30.0,
          levelStrength: isCap ? 0.90 : isTown ? 0.88 : 0.80,
        });
      }
    }

    if (typeof mg.getAnchors === 'function') {
      const anchors = mg.getAnchors(true) || [];
      for (let i = 0; i < anchors.length; i++) {
        const anc = anchors[i];
        if (!anc) continue;
        if (anc.id === 'anchor_high_town') {
          addZone({
            id: anc.id,
            x: anc.x,
            z: anc.z,
            baseY: anc.baseY ?? 7.0,
            tier: 'medium_town',
            themeKey: 'polity_morningstar',
            coreR: 34.5,
            rampSpanM: 18.0,
            territoryExtendM: 48.0,
            preserveMacroElevation: true,
            anchorKind: 'high_town',
          });
        } else if (anc.id === 'anchor_faction_keep') {
          addZone({
            id: anc.id,
            x: anc.x,
            z: anc.z,
            baseY: anc.baseY ?? 8.0,
            tier: 'medium_town',
            themeKey: 'polity_ironthorn',
            coreR: 25.5,
            rampSpanM: 18.0,
            territoryExtendM: 44.0,
            preserveMacroElevation: true,
            anchorKind: 'silverwatch_keep',
          });
        } else if (anc.id === 'anchor_abyss_cathedral') {
          addZone({
            id: anc.id,
            x: anc.x,
            z: anc.z,
            baseY: anc.baseY ?? 11.5,
            tier: 'medium_town',
            themeKey: 'cinder_obsidian',
            coreR: 0.0,
            rampSpanM: 0.0,
            territoryExtendM: 46.0,
            preserveMacroElevation: true,
            anchorKind: 'abyss_cathedral',
          });
        }
      }
    }

    const rawNeutralEnclaves =
      (typeof mg.getNeutralFactionEnclaves === 'function' ? mg.getNeutralFactionEnclaves() : null) ||
      (Array.isArray(mg.neutralFactionEnclaves) ? mg.neutralFactionEnclaves : []);
    for (let i = 0; i < rawNeutralEnclaves.length; i++) {
      const ne = rawNeutralEnclaves[i];
      if (!ne) continue;
      addZone({
        id: ne.id || `neutral_enclave_${i}`,
        x: ne.x ?? ne.cx,
        z: ne.z ?? ne.cz,
        baseY: ne.baseY ?? 10.0,
        tier: 'neutral_enclave',
        themeKey: mapPolityTheme(ne.factionId || ne.theme || ne.archetype || ne.id, ne.surfaceProfileId, 'neutral_steppe_nomads'),
        coreR: Number(ne.coreRadiusM ?? ne.coreRadius ?? ne.radius ?? 22.0),
        rampSpanM: 18.0,
        territoryExtendM: Number(ne.apronWidthM ?? ne.territoryExtendM ?? 42.0),
        levelStrength: 0.86,
      });
    }

    const fallbackNeutralSpecs = [
      { id: 'enclave_steppe_nomads_west', x: -760, z: -140, themeKey: 'neutral_steppe_nomads', coreR: 23.0, territoryExtendM: 48.0 },
      { id: 'enclave_sylvan_druids_east', x: 615, z: -45, themeKey: 'neutral_sylvan_druids', coreR: 21.0, territoryExtendM: 46.0 },
      { id: 'enclave_alpine_monastery_north', x: -295, z: -545, themeKey: 'neutral_alpine_monastery', coreR: 20.0, territoryExtendM: 42.0 },
      { id: 'enclave_fen_apothecaries_south', x: -95, z: 365, themeKey: 'neutral_fen_apothecaries', coreR: 19.0, territoryExtendM: 40.0 },
      { id: 'enclave_free_caravaneers_crossroad', x: 515, z: 195, themeKey: 'neutral_free_caravaneers', coreR: 23.0, territoryExtendM: 48.0 },
      { id: 'enclave_coastal_cartographers_bluff', x: 155, z: 625, themeKey: 'neutral_coastal_cartographers', coreR: 19.0, territoryExtendM: 38.0 },
    ];
    for (let i = 0; i < fallbackNeutralSpecs.length; i++) {
      const fb = fallbackNeutralSpecs[i];
      let fx = fb.x;
      let fz = fb.z;
      if (typeof mg.sampleMacro === 'function') {
        for (let step = 0; step < 12; step++) {
          const ang = step * 1.15;
          const rad = step * 14.0;
          const tx = fb.x + Math.cos(ang) * rad;
          const tz = fb.z + Math.sin(ang) * rad;
          const s = mg.sampleMacro(tx, tz);
          if (s && !s.isWater && !s.isLava && s.height > WATER_LEVEL_Y + 0.8) {
            fx = Math.round(tx);
            fz = Math.round(tz);
            break;
          }
        }
      }
      addZone({
        id: fb.id,
        x: fx,
        z: fz,
        baseY: 10.0,
        tier: 'neutral_enclave',
        themeKey: fb.themeKey,
        coreR: fb.coreR,
        rampSpanM: 16.0,
        territoryExtendM: fb.territoryExtendM,
        levelStrength: 0.86,
      });
      this._settlementExclusions.push({ x: fx, z: fz, rSq: (fb.coreR - 2.0) * (fb.coreR - 2.0) });
    }

    const fixedGroupASpecs = [
      { id: 'settlement_greyhaven_port', x: -245, z: 45, themeKey: 'polity_morningstar', coreR: 28.0, territoryExtendM: 42.0 },
      { id: 'settlement_copperanvil_hold', x: -220, z: -195, themeKey: 'polity_copperanvil', coreR: 28.0, territoryExtendM: 44.0 },
      { id: 'settlement_goldensheaf_hamlet', x: 95, z: 185, themeKey: 'polity_morningstar', coreR: 22.0, territoryExtendM: 38.0 },
      { id: 'settlement_starfall_observatory', x: 265, z: -210, themeKey: 'neutral_alpine_monastery', coreR: 22.0, territoryExtendM: 38.0 },
      { id: 'settlement_emerald_grove', x: 235, z: 35, themeKey: 'polity_emeraldbough', coreR: 26.0, territoryExtendM: 42.0 },
      { id: 'settlement_myconid_grotto', x: -75, z: 235, themeKey: 'neutral_fen_apothecaries', coreR: 20.0, territoryExtendM: 36.0 },
    ];
    for (let i = 0; i < fixedGroupASpecs.length; i++) {
      const fa = fixedGroupASpecs[i];
      if (typeof mg.sampleMacro === 'function') {
        const s = mg.sampleMacro(fa.x, fa.z);
        if (s && (s.isWater || s.isLava)) continue;
      }
      addZone({
        ...fa,
        baseY: 8.0,
        tier: 'medium_town',
        rampSpanM: 16.0,
        levelStrength: 0.84,
      });
    }
  }

  getTerritoryZones() {
    return this._territoryZones ? this._territoryZones.slice() : [];
  }

  querySettlementAndTerritoryAt(wx, wz) {
    if (!Number.isFinite(wx) || !Number.isFinite(wz)) return null;
    if (wx * wx + wz * wz < 4225.0) return null;
    const zones = this._territoryZones;
    let bestZone = null;
    let bestScore = 0.0;
    let bestUrbanW = 0.0;
    let bestTerrW = 0.0;

    const nWarpA = smoothLatticeNoise2D(Math.floor(wx * 2.0), Math.floor(wz * 2.0), 3, 1217);
    const nWarpB = smoothLatticeNoise2D(Math.floor(wx * 4.0), Math.floor(wz * 4.0), 2, 1231);
    const boundaryWarpM = (nWarpA - 0.5) * 6.4 + (nWarpB - 0.5) * 2.4;

    if (zones && zones.length > 0) {
      for (let i = 0; i < zones.length; i++) {
        const z = zones[i];
        const dx = wx - z.x;
        const dz = wz - z.z;
        const dSq = dx * dx + dz * dz;
        if (dSq > z.totalRSq) continue;
        const rawDist = Math.sqrt(dSq);
        const effDist = Math.max(0.0, rawDist + boundaryWarpM * 0.65);
        const urbanW = z.coreR > 0.0
          ? (1.0 - smoothstep01(Math.max(0.0, z.coreR - 4.5), z.coreR + 3.5, effDist))
          : 0.0;
        const terrW = 1.0 - smoothstep01(Math.max(0.0, z.coreR - 2.0), z.totalR, rawDist + boundaryWarpM);
        const score = Math.max(urbanW * 1.25, terrW);
        if (score > bestScore) {
          bestScore = score;
          bestZone = z;
          bestUrbanW = urbanW;
          bestTerrW = terrW;
        }
      }
    }

    if (this.macroGraph && typeof this.macroGraph.queryTerritoryInfluenceAt === 'function') {
      const ext = this.macroGraph.queryTerritoryInfluenceAt(wx, wz);
      if (ext && ext.polityKind !== 'hostile' && (ext.inTerritory || ext.influence > 0.05 || ext.coreWeight > 0.05)) {
        const extUrban = Number(ext.coreWeight ?? ext.urbanWeight ?? 0);
        const extOut = Math.max(Number(ext.outskirtsWeight ?? 0), Number(ext.influence ?? ext.totalInfluence ?? 0));
        const extScore = Math.max(extUrban * 1.25, extOut);
        if (!bestZone || extScore > bestScore + 0.08) {
          const rawKey = `${ext.factionId || ''} ${ext.kingdomId || ''} ${ext.surfaceProfileId || ''} ${ext.themeKey || ''}`.toLowerCase();
          let resolvedTheme = 'polity_morningstar';
          if (URBAN_POLITY_PAVING_THEMES[ext.themeKey]) resolvedTheme = ext.themeKey;
          else if (rawKey.includes('copperanvil') || rawKey.includes('slag_and_basalt')) resolvedTheme = 'polity_copperanvil';
          else if (rawKey.includes('druid')) resolvedTheme = 'neutral_sylvan_druids';
          else if (rawKey.includes('emerald') || rawKey.includes('sylvan_moss')) resolvedTheme = 'polity_emeraldbough';
          else if (rawKey.includes('clockwork') || rawKey.includes('relic')) resolvedTheme = 'neutral_clockwork_relic';
          else if (rawKey.includes('monastic') || rawKey.includes('astral')) resolvedTheme = 'neutral_alpine_monastery';
          else if (rawKey.includes('ironthorn') || rawKey.includes('alpine_slate')) resolvedTheme = 'polity_ironthorn';
          else if (rawKey.includes('nomad') || rawKey.includes('steppe')) resolvedTheme = 'neutral_steppe_nomads';
          else if (rawKey.includes('mistfen') || rawKey.includes('apothecary')) resolvedTheme = 'neutral_fen_apothecaries';
          else if (rawKey.includes('coastal_coral') || rawKey.includes('shell_marl')) resolvedTheme = 'neutral_coastal_cartographers';
          else if (rawKey.includes('caravan') || rawKey.includes('harbor_league')) resolvedTheme = 'neutral_free_caravaneers';

          return {
            zone: bestZone || {
              id: ext.ownerId || ext.territoryId || 'macro_territory',
              x: ext.centerX ?? ext.x ?? wx,
              z: ext.centerZ ?? ext.z ?? wz,
              tier: ext.settlementTier || ext.tier || 'medium_town',
              themeKey: resolvedTheme,
              coreR: ext.coreRadiusM ?? ext.coreR ?? 30.0,
              phaseRad: 0.0,
            },
            urbanWeight: Math.max(bestUrbanW, extUrban),
            territoryWeight: Math.max(bestTerrW, extOut),
          };
        }
      }
    }

    if (!bestZone || bestScore <= 0.02) return null;
    return {
      zone: bestZone,
      urbanWeight: bestUrbanW,
      territoryWeight: bestTerrW,
    };
  }

  _evaluateTerritoryGradedHeight(wx, wz, rawH, waterY, hasBridge, activeZones) {
    if (hasBridge || rawH < waterY + 0.22) return rawH;
    if (wx * wx + wz * wz < 4225.0) return rawH;

    const nWarp = smoothLatticeNoise2D(Math.floor(wx * 2.0), Math.floor(wz * 2.0), 3, 1217);
    const warpM = (nWarp - 0.5) * 4.8;

    let outH = rawH;
    for (let i = 0; i < activeZones.length; i++) {
      const z = activeZones[i];
      if (z.coreR <= 0.0) continue;
      const dx = wx - z.x;
      const dz = wz - z.z;
      const maxLevelR = z.coreR + z.rampSpanM + 4.0;
      if (dx * dx + dz * dz > maxLevelR * maxLevelR) continue;

      const dist = Math.hypot(dx, dz);

      if (z.preserveMacroElevation) {
        if (z.anchorKind === 'high_town') {
          const inChapelMound = dx >= 8.0 && dx <= 28.0 && dz >= -14.0 && dz <= 13.0;
          const inNorthTerrace = dx >= -27.0 && dx <= 4.0 && dz <= -14.5;
          const inGateApproach = Math.abs(dx) <= 7.0 && dz >= 29.0;
          if (!inChapelMound && !inNorthTerrace && !inGateApproach && Math.abs(rawH - 7.0) < 0.12) {
            const boxDist = Math.max(Math.abs(dx), Math.abs(dz));
            const flushW = 1.0 - smoothstep01(27.5, 31.0, boxDist);
            if (flushW > 0.01) outH = rawH - 0.22 * flushW;
          }
        } else if (z.anchorKind === 'silverwatch_keep') {
          const inDonjon = Math.abs(dx) <= 14.5 && dz <= -5.2;
          const inSouthRamp = Math.abs(dx) <= 6.5 && dz >= 21.5;
          if (!inDonjon && !inSouthRamp && Math.abs(rawH - 8.0) < 0.12) {
            const boxDist = Math.max(Math.abs(dx), Math.abs(dz));
            const flushW = 1.0 - smoothstep01(20.5, 23.5, boxDist);
            if (flushW > 0.01) outH = rawH - 0.22 * flushW;
          }
        }
        continue;
      }

      const effDist = Math.max(0.0, dist + warpM * 0.45);
      if (effDist >= z.coreR + z.rampSpanM) continue;

      const rampT = effDist <= z.coreR
        ? 1.0
        : (1.0 - smoothstep01(z.coreR, z.coreR + z.rampSpanM, effDist));
      if (rampT <= 0.001) continue;

      const gentleContour = clamp((rawH - z.datumY) * 0.12, -0.45, 0.45);
      const targetSubgradeH = Math.max(waterY + 0.45, z.datumY + gentleContour - 0.22);
      const blendW = rampT * z.levelStrength;
      outH = lerp(outH, targetSubgradeH, blendW);
    }
    return outH;
  }

  _isInsideMacroUrbanOrArenaCore(wx, wz) {
    const list = this._settlementExclusions;
    if (!list || list.length === 0) return false;
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      const dx = wx - item.x;
      const dz = wz - item.z;
      if (dx * dx + dz * dz <= item.rSq) return true;
    }
    return false;
  }

  _storeLocalExclusionZone(norm) {
    if (!norm) return null;
    if (this._builtinsLocked) {
      if (!norm.builtin) {
        this._hasNonBuiltinExclusions = true;
      } else {
        this._builtinsModified = true;
      }
      this._exclusionRevision += 1;
    }
    if (norm.id && this._exclusionById.has(norm.id)) {
      const idx = this._exclusionById.get(norm.id);
      if (this._builtinsLocked && this.exclusionZones[idx]?.builtin) {
        this._builtinsModified = true;
      }
      this.exclusionZones[idx] = norm;
      return norm;
    }
    const idx = this.exclusionZones.length;
    this.exclusionZones.push(norm);
    if (norm.id) {
      this._exclusionById.set(norm.id, idx);
    }
    return norm;
  }

  /**
   * Registers an axis-aligned world-space exclusion footprint `{ minX, minZ, maxX, maxZ, pad }`.
   * Inside any registered exclusion zone, 100% of wild procedural trees, hero trees, roots, shrubs,
   * grass tufts, and wildflowers are suppressed in both ChunkStreamer3D and InstancedMicroFoliage3D.
   */
  registerExclusionZone(zoneOrMinX, minZArg, maxXArg, maxZArg, padArg = 0) {
    const norm = normalizeExclusionZoneInput(zoneOrMinX, minZArg, maxXArg, maxZArg, padArg);
    if (!norm) return null;
    this._storeLocalExclusionZone(norm);
    if (this.microFoliage && typeof this.microFoliage.registerExclusionZone === 'function') {
      this.microFoliage.registerExclusionZone(norm);
    }
    if (this._treeCellCache) this._treeCellCache.clear();
    if (this._forestDebrisCellCache) this._forestDebrisCellCache.clear();
    this._heroTreesResolved = null;
    return norm;
  }

  /**
   * Registers a strict 3D architectural building + forecourt exclusion bounding box
   * and synchronizes it with ChunkStreamer3D and InstancedMicroFoliage3D so 100% of
   * procedural/hero trees, shrubs, grass tufts, rocks, and fences are excluded.
   */
  registerStructureExclusionBox(boxOrId, minXArg, minZArg, maxXArg, maxZArg, padArg = 0.85) {
    let spec = null;
    if (typeof boxOrId === 'string') {
      if (minXArg && typeof minXArg === 'object') {
        spec = { ...minXArg, id: boxOrId };
      } else {
        spec = {
          id: boxOrId,
          minX: Number(minXArg),
          minZ: Number(minZArg),
          maxX: Number(maxXArg),
          maxZ: Number(maxZArg),
          pad: Number.isFinite(Number(padArg)) ? Number(padArg) : 0.85,
        };
      }
    } else if (boxOrId && typeof boxOrId === 'object') {
      spec = { ...boxOrId };
    } else if (typeof boxOrId === 'number') {
      spec = {
        id: `structure_box_${this.structureExclusionBoxes.length + 1}`,
        minX: Number(boxOrId),
        minZ: Number(minXArg),
        maxX: Number(minZArg),
        maxZ: Number(maxXArg),
        pad: Number.isFinite(Number(maxZArg)) ? Number(maxZArg) : 0.85,
      };
    }
    if (!spec) return null;

    const minX = Math.min(Number(spec.minX), Number(spec.maxX));
    const maxX = Math.max(Number(spec.minX), Number(spec.maxX));
    const minZ = Math.min(Number(spec.minZ), Number(spec.maxZ));
    const maxZ = Math.max(Number(spec.minZ), Number(spec.maxZ));
    if (!Number.isFinite(minX) || !Number.isFinite(maxX) || !Number.isFinite(minZ) || !Number.isFinite(maxZ)) {
      return null;
    }

    const pad = Number.isFinite(Number(spec.pad)) ? Math.max(0, Number(spec.pad)) : 0.85;
    const record = {
      id: spec.id || `structure_box_${this.structureExclusionBoxes.length + 1}`,
      minX,
      minZ,
      maxX,
      maxZ,
      minY: Number.isFinite(Number(spec.minY)) ? Number(spec.minY) : 0.0,
      maxY: Number.isFinite(Number(spec.maxY)) ? Number(spec.maxY) : 24.0,
      pad,
      builtin: Boolean(spec.builtin),
    };

    if (this._structureExclusionById.has(record.id)) {
      const idx = this._structureExclusionById.get(record.id);
      this.structureExclusionBoxes[idx] = record;
    } else {
      const idx = this.structureExclusionBoxes.length;
      this.structureExclusionBoxes.push(record);
      this._structureExclusionById.set(record.id, idx);
    }

    this.registerExclusionZone({
      id: record.id,
      minX: record.minX,
      minZ: record.minZ,
      maxX: record.maxX,
      maxZ: record.maxZ,
      pad: record.pad,
      builtin: record.builtin,
    });
    return record;
  }

  getStructureExclusionBoxes() {
    return this.structureExclusionBoxes.slice();
  }

  isInsideExclusionZone(wx, wz, extraPad = 0) {
    const zones = this.exclusionZones;
    for (let i = 0; i < zones.length; i++) {
      const z = zones[i];
      if (
        wx >= z.minX - extraPad &&
        wx <= z.maxX + extraPad &&
        wz >= z.minZ - extraPad &&
        wz <= z.maxZ + extraPad
      ) {
        return true;
      }
    }
    return false;
  }

  getExclusionZones() {
    return this.exclusionZones.slice();
  }

  clearExclusionZones(keepBuiltins = true) {
    if (!keepBuiltins) {
      this.exclusionZones.length = 0;
      this._exclusionById.clear();
      this._builtinsModified = true;
      this._hasNonBuiltinExclusions = false;
    } else {
      const kept = this.exclusionZones.filter((z) => z.builtin);
      this.exclusionZones.length = 0;
      this._exclusionById.clear();
      for (let i = 0; i < kept.length; i++) {
        this.exclusionZones.push(kept[i]);
        if (kept[i].id) this._exclusionById.set(kept[i].id, i);
      }
      this._hasNonBuiltinExclusions = false;
    }
    if (this.microFoliage && typeof this.microFoliage.clearExclusionZones === 'function') {
      this.microFoliage.clearExclusionZones(keepBuiltins);
    }
    if (this._treeCellCache) this._treeCellCache.clear();
    if (this._forestDebrisCellCache) this._forestDebrisCellCache.clear();
    this._heroTreesResolved = null;
    this._exclusionRevision += 1;
  }

  /**
   * Collects solid chunk meshes for raycasting / picking.
   */
  collectRaycastMeshes(target = []) {
    for (const rec of this.loadedChunks.values()) {
      if (!rec || !rec.group) continue;
      rec.group.traverse((child) => {
        if (child.isMesh && (child.name === 'chunk_solid' || child.name === 'chunk_subsea_solid')) {
          target.push(child);
        }
      });
    }
    return target;
  }

  /**
   * Synchronously builds the immediate spawn ring around (wx, wz) on Frame 1
   * so Stone-Mill Waterfall Gorge is visible right away, queuing outer ring chunks async.
   */
  primeInitialChunks(wx = 0, wz = 0, immediateRadius = undefined, primeOptions = undefined) {
    let opts = primeOptions;
    let reqRadius = immediateRadius;
    if (typeof reqRadius === 'object' && reqRadius !== null) {
      opts = reqRadius;
      reqRadius = opts.immediateRadius;
    }

    const useFastBoot = Boolean(opts?.fastBoot ?? this.fastBoot);
    const resolvedRadius = useFastBoot
      ? Math.max(2, reqRadius ?? 2)
      : (reqRadius ?? 2);

    this._focusX = wx;
    this._focusZ = wz;
    const centerCx = clamp(Math.floor(wx / CHUNK_SIZE_M), -88, 87);
    const centerCz = clamp(Math.floor(wz / CHUNK_SIZE_M), -88, 87);
    this._lastCenterCx = centerCx;
    this._lastCenterCz = centerCz;

    const immR = Math.min(this.renderRadius, Math.max(1, resolvedRadius));
    const immediateCoords = [];
    for (let dz = -immR; dz <= immR; dz++) {
      for (let dx = -immR; dx <= immR; dx++) {
        const cx = centerCx + dx;
        const cz = centerCz + dz;
        if (cx < -88 || cx > 87 || cz < -88 || cz > 87) continue;
        immediateCoords.push({ cx, cz, d2: dx * dx + dz * dz });
      }
    }
    immediateCoords.sort((a, b) => a.d2 - b.d2);
    // Build one outer-ring chunk first when available so V8 JIT sees both inner-gorge and outer-ridge branches without mid-loop bailout
    if (immediateCoords.length > 9) {
      const outerSample = immediateCoords.pop();
      this.buildChunkNow(outerSample.cx, outerSample.cz);
    }
    for (const item of immediateCoords) {
      this.buildChunkNow(item.cx, item.cz);
    }

    this._refreshStreamingWindow(centerCx, centerCz);
    this._primedInitial = true;
    return this.loadedChunks.size;
  }

  update(arg0, arg1, arg2, arg3) {
    let focusX = this._focusX;
    let focusZ = this._focusZ;
    let dt = 0.016;
    let elapsed = null;

    if (arg0 && typeof arg0 === 'object' && typeof arg0.x === 'number') {
      focusX = arg0.x;
      focusZ = arg0.z ?? 0;
      if (typeof arg1 === 'number') dt = arg1;
      if (typeof arg2 === 'number') elapsed = arg2;
    } else if (typeof arg0 === 'number' && arg1 && typeof arg1 === 'object' && typeof arg1.x === 'number') {
      dt = arg0;
      focusX = arg1.x;
      focusZ = arg1.z ?? 0;
      if (typeof arg2 === 'number') elapsed = arg2;
    } else if (typeof arg0 === 'number' && typeof arg1 === 'number') {
      if (arguments.length >= 3 || !this._primedInitial || Math.abs(arg0) > 2.0 || Math.abs(arg1) > 2.0) {
        focusX = arg0;
        focusZ = arg1;
        if (typeof arg2 === 'number') dt = arg2;
        if (typeof arg3 === 'number') elapsed = arg3;
      } else {
        dt = arg0;
        elapsed = arg1;
      }
    } else if (typeof arg0 === 'number') {
      dt = arg0;
    }

    dt = clamp(dt || 0.016, 0.001, 0.1);
    this._elapsed = elapsed !== null ? elapsed : this._elapsed + dt;
    this._focusX = focusX;
    this._focusZ = focusZ;

    if (!this._primedInitial) {
      this.primeInitialChunks(focusX, focusZ, this.fastBoot ? 1 : Math.min(2, this.renderRadius));
    } else {
      const cx = clamp(Math.floor(focusX / CHUNK_SIZE_M), -88, 87);
      const cz = clamp(Math.floor(focusZ / CHUNK_SIZE_M), -88, 87);
      if (cx !== this._lastCenterCx || cz !== this._lastCenterCz) {
        this._lastCenterCx = cx;
        this._lastCenterCz = cz;
        this._refreshStreamingWindow(cx, cz);
      }

      if (this.useWorkers && this.workerPool && this.uploadQueue) {
        this._pumpAsyncWorkerStreaming(focusX, focusZ, dt);
      } else {
        const sliceStart = typeof performance !== 'undefined' ? performance.now() : 0;
        const budgetMs = this.frameBudgetMs ?? 12.0;
        let builtThisFrame = 0;
        while (builtThisFrame < this.maxChunksPerFrame && this.pendingQueue.length > 0) {
          const next = this.pendingQueue.shift();
          this.pendingSet.delete(next.key);
          if (!this.loadedChunks.has(next.key)) {
            this.buildChunkNow(next.cx, next.cz);
            builtThisFrame++;
            if (typeof performance !== 'undefined' && (performance.now() - sliceStart) >= budgetMs) {
              break;
            }
          }
        }
      }
    }

    if (this.waterMaterial && this.waterMaterial.uniforms && this.waterMaterial.uniforms.uTime) {
      this.waterMaterial.uniforms.uTime.value = this._elapsed;
    }
    if (this.microFoliage) {
      this.microFoliage.update(this._elapsed);
    }

    this._updateAnimatedProps(dt, this._elapsed);
  }

  _refreshStreamingWindow(centerCx, centerCz) {
    const unloadR = this.unloadRadius;
    for (const [key, rec] of this.loadedChunks.entries()) {
      const dx = Math.abs(rec.cx - centerCx);
      const dz = Math.abs(rec.cz - centerCz);
      if (dx > unloadR || dz > unloadR) {
        this.unloadChunk(key);
      }
    }

    const r = this.renderRadius;
    this.pendingQueue = this.pendingQueue.filter((item) => {
      const keep = Math.abs(item.cx - centerCx) <= r && Math.abs(item.cz - centerCz) <= r;
      if (!keep) this.pendingSet.delete(item.key);
      return keep;
    });

    for (const key of Array.from(this._asyncDispatchedKeys)) {
      const comma = key.indexOf(',');
      if (comma <= 0) continue;
      const acx = Number(key.slice(0, comma));
      const acz = Number(key.slice(comma + 1));
      if (Math.abs(acx - centerCx) > unloadR || Math.abs(acz - centerCz) > unloadR) {
        this.uploadQueue?.cancelChunk(key);
        this.workerPool?.cancelChunk(key);
        this._asyncDispatchedKeys.delete(key);
        this._asyncDispatchMeta.delete(key);
        this._pendingUploadMeta.delete(key);
      }
    }

    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        const cx = centerCx + dx;
        const cz = centerCz + dz;
        if (cx < -88 || cx > 87 || cz < -88 || cz > 87) continue;
        const key = ChunkStreamer3D.chunkKey(cx, cz);
        if (this.loadedChunks.has(key) || this.pendingSet.has(key) || this._asyncDispatchedKeys.has(key)) continue;
        this.pendingSet.add(key);
        this.pendingQueue.push({ cx, cz, key, distSq: dx * dx + dz * dz });
      }
    }

    this.pendingQueue.sort((a, b) => a.distSq - b.distSq);
  }

  /**
   * Synchronizes 4-season & weather dynamic oil-painting hue response on streamed instanced micro-foliage.
   */
  setSeasonAndWeatherTint(seasonId = 'summer', weatherId = 'clear', options = {}) {
    if (this.microFoliage && typeof this.microFoliage.setSeasonAndWeatherTint === 'function') {
      return this.microFoliage.setSeasonAndWeatherTint(seasonId, weatherId, options);
    }
    return null;
  }

  buildChunkNow(cx, cz) {
    if (!Number.isFinite(cx) || !Number.isFinite(cz)) return null;
    const key = ChunkStreamer3D.chunkKey(cx, cz);
    if (this.loadedChunks.has(key)) {
      return this.loadedChunks.get(key);
    }
    if (this.uploadQueue) {
      this.uploadQueue.cancelChunk(key);
    }
    this._pendingUploadMeta.delete(key);
    if (this._asyncDispatchedKeys.has(key)) {
      this.workerPool?.cancelChunk(key);
      this._asyncDispatchedKeys.delete(key);
      this._asyncDispatchMeta.delete(key);
    }

    const features = this.macroGraph.getChunkFeatures(cx, cz);
    const GRID = 66;
    const baseWx = cx * CHUNK_SIZE_M;
    const baseWz = cz * CHUNK_SIZE_M;

    let gridSamples;
    let maxGroundM = WATER_LEVEL_Y;
    if (this._initialGridSnapshots && this._initialGridSnapshots.has(key)) {
      gridSamples = this._initialGridSnapshots.get(key);
      this._initialGridSnapshots.delete(key);
      maxGroundM = gridSamples.maxGroundM;
    } else if (typeof this.macroGraph.sampleChunkGrid === 'function') {
      gridSamples = this.macroGraph.sampleChunkGrid(cx, cz);
      maxGroundM = gridSamples.maxGroundM;
    } else {
      const arr = new Array(GRID * GRID);
      for (let gz = 0; gz < GRID; gz++) {
        const wz = baseWz + (gz - 1) * TERRAIN_VOXEL_SIZE + 0.125;
        for (let gx = 0; gx < GRID; gx++) {
          const wx = baseWx + (gx - 1) * TERRAIN_VOXEL_SIZE + 0.125;
          const s = this.macroGraph.sampleMacro(wx, wz);
          arr[gz * GRID + gx] = s;
          if (s.height > maxGroundM) maxGroundM = s.height;
        }
      }
      gridSamples = arr;
    }

    // Pre-gather overlapping 16-species botanical stand trees so volume.sy fits 16m~22m ancient mother crowns cleanly
    const overlappingBotanicalTrees = this._collectOverlappingBotanicalTrees(baseWx, baseWz, baseWx + CHUNK_SIZE_M, baseWz + CHUNK_SIZE_M);
    const overlappingForestDebris = this._collectOverlappingForestFloorDebris(
      baseWx,
      baseWz,
      baseWx + CHUNK_SIZE_M,
      baseWz + CHUNK_SIZE_M,
      overlappingBotanicalTrees
    );

    const wonder = this.wonderWorld?.atChunk(cx, cz);
    let topM = Math.max(Math.max(WATER_LEVEL_Y, maxGroundM) + 9.5, (wonder?.max[1] ?? 0) + 1);
    for (let i = 0; i < overlappingBotanicalTrees.length; i++) {
      const bt = overlappingBotanicalTrees[i];
      const treeTopM = bt.baseY + bt.estHeightM + 3.0;
      if (treeTopM > topM) topM = treeTopM;
    }
    if (features && features.roads && features.roads.length > 0) {
      for (let i = 0; i < features.roads.length; i++) {
        const rseg = features.roads[i];
        if (rseg.isBridgeSpan && rseg.bridgeDeckY + 3.5 > topM) {
          topM = rseg.bridgeDeckY + 3.5;
        }
      }
    }
    if (features && features.structures.length > 0) {
      for (const st of features.structures) {
        if ((st.topY || 16) + 2.0 > topM) topM = (st.topY || 16) + 2.0;
      }
    }
    // Check volcano magma lake ceiling if chunk is in active volcano caldera
    if (typeof this.macroGraph.getMacroLandformDetailAt === 'function') {
      const centerDet = this.macroGraph.getMacroLandformDetailAt(baseWx + 8.0, baseWz + 8.0);
      if (centerDet.isLava && centerDet.lavaElevation && centerDet.lavaElevation + 2.5 > topM) {
        topM = centerDet.lavaElevation + 2.5;
      }
    }

    const sy = clamp(Math.ceil(topM / TERRAIN_VOXEL_SIZE), 48, MAX_CHUNK_VOXEL_SY);

    const volume = this._sharedChunkVolume;
    volume.sy = sy;
    const clearY = Math.min(MAX_CHUNK_VOXEL_SY, Math.max(sy, _sharedDirtyMaxY + 1));
    volume.data.fill(0, 0, clearY * volume.strideY);
    const painter = new ChunkWorldPainter(volume, cx, cz);
    const chunkTreeBoughs = [];
    const chunkCragFerns = [];
    const stampedBotanicalTrees = [];
    const stampedForestFloorDebris = [];
    painter.boughCollector = chunkTreeBoughs;
    painter.cragFernCollector = chunkCragFerns;
    painter.stampedBotanicalTrees = stampedBotanicalTrees;
    painter.stampedForestFloorDebris = stampedForestFloorDebris;
    painter.hasSubseaVoxels = false;
    painter.hydrologyStats = {
      upstream_waterfall_terrace: 0,
      meander_cobble_shoal: 0,
      alluvial_floodplain_terrace: 0,
      estuary_sandbar_delta: 0,
      coastal_sea_stack_reef_bay: 0,
      alpine_glacial_cirque_col: 0,
      seaStackPillars: 0,
    };

    // Pass 1: 9-Zone Tectonic Geomorphology, Ocean Beaches/Surf/Cliffs, Volcano Emissive Magma, Snow/Blue-Ice,
    //         5 Hostile Corrupted Grounds, & 4-Tier Organic Geodesic Road / Dual-Rut / Stepping-Stone Paving
    this._paintTerrainAndFlora(volume, painter, gridSamples, GRID, features);
    gridSamples = paintWonderChunk(wonder, painter, gridSamples, SHARED_SUBSEA_VOXEL_VOLUME);
    const supportData = extractTerrainSupportGrids64(
      volume,
      painter.minWrittenY,
      painter.maxWrittenY,
      painter.hasSubseaVoxels,
      SHARED_SUBSEA_VOXEL_VOLUME.data,
      gridSamples,
      GRID
    );

    const pass1VoxelLimit = snapshotPass1Bitset64(volume, painter.maxWrittenY);
    const prevMaxBeforePass2 = painter.maxWrittenY;

    // Pass 2: 16-Species 6D-Randomized Mixed Forest Stands + Mossy Fallen Nurse Logs & Hollow Ancient Stumps
    this._paintProceduralForest(painter, cx, cz, overlappingBotanicalTrees, overlappingForestDebris);
    const hadPass2Writes =
      stampedBotanicalTrees.length > 0 ||
      stampedForestFloorDebris.length > 0 ||
      painter.maxWrittenY > prevMaxBeforePass2 ||
      painter.overlapsM(-36.0, -32.0, 36.0, 28.0);
    const pass2VoxelLimit = hadPass2Writes ? snapshotAfterPass2Data64(volume, painter.maxWrittenY) : 0;

    // Pass 3: Tudor Half-Timbered Inn, Watermill Blacksmith Forge, Circular Voussoir Bridges, Stairs & Plunge Foam
    const chunkProps = [];
    this._paintChunkStructures(painter, cx, cz, features, chunkProps);
    this._attachWaterfallPlungeMist(painter, cx, cz, chunkProps);

    const surfaceSpansPack = extractMultiLayerChunkSurfacePack64(
      cx,
      cz,
      volume,
      painter.maxWrittenY,
      painter.hasSubseaVoxels,
      SHARED_SUBSEA_VOXEL_VOLUME.data,
      gridSamples,
      GRID,
      features,
      pass1VoxelLimit,
      pass2VoxelLimit,
      hadPass2Writes
    );
    applyWonderNormals(gridSamples, surfaceSpansPack);
    if (this.surfaceRegistry) {
      this.surfaceRegistry.registerChunkSurfaces(key, surfaceSpansPack, {
        cx,
        cz,
        domainId: SpatialDomainId.OVERWORLD,
      });
    }

    // Pass 3B: Streamed GPU Instanced 0.025m~0.045m Grass Tufts, 5-Species Wildflowers, Ferns, Cattails & Canopy Boughs
    if (this._isMicroFoliageActive()) {
      this.microFoliage.populateChunk(key, cx, cz, {
        gridSamples,
        gridSize: GRID,
        volume,
        meadowTopCol64: SCRATCH_MEADOW_COL_64,
        meadowTopVy64: SCRATCH_MEADOW_TOPVY_64,
        features,
        treeBoughs: chunkTreeBoughs,
        cragFernAnchors: chunkCragFerns,
        macroGraph: this.macroGraph,
      });
    }

    _sharedDirtyMaxY = painter.maxWrittenY >= 0 ? painter.maxWrittenY : (sy - 1);

    const { geometry, emissiveGeometry, stats } = fastBuildGreedyGeometry(
      volume,
      TERRAIN_VOXEL_SIZE,
      { x: 0, y: 0, z: 0 },
      painter.minWrittenY <= painter.maxWrittenY ? painter.minWrittenY : 0,
      painter.maxWrittenY >= 0 ? painter.maxWrittenY : (sy - 1)
    );

    const chunkGroup = new THREE.Group();
    chunkGroup.name = `chunk_${cx}_${cz}`;
    chunkGroup.position.set(baseWx, 0, baseWz);

    const ownedDisposables = [];

    if (stats.solidQuads > 0) {
      const solidMesh = new THREE.Mesh(geometry, this.pbrMaterial);
      solidMesh.castShadow = true;
      solidMesh.receiveShadow = true;
      solidMesh.name = 'chunk_solid';
      chunkGroup.add(solidMesh);
    } else {
      geometry.dispose();
    }

    if (emissiveGeometry && stats.emissiveQuads > 0) {
      const emMesh = new THREE.Mesh(emissiveGeometry, this.emissiveMaterial);
      emMesh.name = 'chunk_emissive';
      chunkGroup.add(emMesh);
    } else if (emissiveGeometry) {
      emissiveGeometry.dispose();
    }

    // Pass 3C: Deep Ocean Seabed Mesh (-14.0m .. 0.0m) when bathymetry descends below Y = 0.0m
    if (painter.hasSubseaVoxels) {
      const subseaRes = fastBuildGreedyGeometry(
        SHARED_SUBSEA_VOXEL_VOLUME,
        TERRAIN_VOXEL_SIZE,
        { x: 0, y: SUBSEA_BASE_Y_M, z: 0 },
        0,
        SUBSEA_VOXEL_SY - 1
      );
      if (subseaRes.stats.solidQuads > 0) {
        const subseaMesh = new THREE.Mesh(subseaRes.geometry, this.pbrMaterial);
        subseaMesh.receiveShadow = true;
        subseaMesh.name = 'chunk_subsea_solid';
        chunkGroup.add(subseaMesh);
        ownedDisposables.push(subseaRes.geometry);
        stats.solidQuads += subseaRes.stats.solidQuads;
      } else {
        subseaRes.geometry.dispose();
      }
      if (subseaRes.emissiveGeometry) subseaRes.emissiveGeometry.dispose();
    }

    // Pass 4: Animated Azure Ocean (Y = 3.8m), Clear Lakes, Continuous Rivers & Twin Cascading Waterfalls
    const waterMesh = this._buildChunkWaterAndWaterfallMesh(cx, cz, gridSamples, GRID);
    if (waterMesh) {
      chunkGroup.add(waterMesh);
      if (waterMesh.material !== this.waterMaterial) ownedDisposables.push(waterMesh.material);
    }

    // Pass 5: Attach Dynamic & High-Precision 0.045m Architectural 3D Props
    for (const prop of chunkProps) {
      chunkGroup.add(prop.object);
      if (prop.disposables) {
        ownedDisposables.push(...prop.disposables);
      }
      if (prop.type && prop.type !== 'static_prop') {
        this.animatedProps.push({ ...prop, chunkKey: key });
      }
    }

    this.rootGroup.add(chunkGroup);

    const record = {
      key,
      cx,
      cz,
      epoch: this.streamingEpoch,
      group: chunkGroup,
      stats,
      treeStats: {
        count: stampedBotanicalTrees.length,
        trees: stampedBotanicalTrees,
      },
      forestDebrisStats: {
        count: stampedForestFloorDebris.length,
        items: stampedForestFloorDebris,
      },
      hydrologyStats: painter.hydrologyStats,
      geologyStats: painter.geologyStats,
      supportData: {
        voxelSize: TERRAIN_VOXEL_SIZE,
        topVyGrid: supportData.topVyGrid,
        renderedSurfaceY: supportData.renderedSurfaceY,
        surfaceHeight: supportData.surfaceHeight,
        surfaceSpans: surfaceSpansPack,
      },
      ownedDisposables,
    };
    this.loadedChunks.set(key, record);
    this.wonderWorld?.setChunkLoaded(key, true);
    return record;
  }

  /**
   * Pure numeric, deterministic ChunkResult builder (zero Three.js runtime object creation).
   * Shared identically between VoxelChunkWorker threads and main-thread verification.
   */
  buildChunkDataPure(requestInput = {}) {
    const req = createChunkRequest({
      epoch: requestInput.epoch ?? this.streamingEpoch,
      seed: requestInput.seed ?? String(this.macroGraph?.seed || 'CINDER-7042-GORGE'),
      cx: requestInput.cx,
      cz: requestInput.cz,
      lod: requestInput.lod ?? 0,
      priority: requestInput.priority,
      generatorVersion: requestInput.generatorVersion,
    });

    const { cx, cz, lod, epoch, seed, priority, generatorVersion } = req;
    const key = formatChunkKey(cx, cz);
    const features = this.macroGraph.getChunkFeatures(cx, cz);
    const GRID = 66;
    const baseWx = cx * CHUNK_SIZE_M;
    const baseWz = cz * CHUNK_SIZE_M;

    let gridSamples;
    let maxGroundM = WATER_LEVEL_Y;
    if (typeof this.macroGraph.sampleChunkGrid === 'function') {
      gridSamples = this.macroGraph.sampleChunkGrid(cx, cz);
      maxGroundM = gridSamples.maxGroundM;
    } else {
      const arr = new Array(GRID * GRID);
      for (let gz = 0; gz < GRID; gz++) {
        const wz = baseWz + (gz - 1) * TERRAIN_VOXEL_SIZE + 0.125;
        for (let gx = 0; gx < GRID; gx++) {
          const wx = baseWx + (gx - 1) * TERRAIN_VOXEL_SIZE + 0.125;
          const s = this.macroGraph.sampleMacro(wx, wz);
          arr[gz * GRID + gx] = s;
          if (s.height > maxGroundM) maxGroundM = s.height;
        }
      }
      gridSamples = arr;
    }

    const overlappingBotanicalTrees =
      lod <= 1
        ? this._collectOverlappingBotanicalTrees(baseWx, baseWz, baseWx + CHUNK_SIZE_M, baseWz + CHUNK_SIZE_M)
        : [];
    const overlappingForestDebris =
      lod === 0
        ? this._collectOverlappingForestFloorDebris(
            baseWx,
            baseWz,
            baseWx + CHUNK_SIZE_M,
            baseWz + CHUNK_SIZE_M,
            overlappingBotanicalTrees
          )
        : [];

    const wonder = this.wonderWorld?.atChunk(cx, cz);
    let topM = Math.max(Math.max(WATER_LEVEL_Y, maxGroundM) + 9.5, (wonder?.max[1] ?? 0) + 1);
    for (let i = 0; i < overlappingBotanicalTrees.length; i++) {
      const bt = overlappingBotanicalTrees[i];
      const treeTopM = bt.baseY + bt.estHeightM + 3.0;
      if (treeTopM > topM) topM = treeTopM;
    }
    if (features && features.roads && features.roads.length > 0) {
      for (let i = 0; i < features.roads.length; i++) {
        const rseg = features.roads[i];
        if (rseg.isBridgeSpan && rseg.bridgeDeckY + 3.5 > topM) {
          topM = rseg.bridgeDeckY + 3.5;
        }
      }
    }
    if (features && features.structures && features.structures.length > 0) {
      for (const st of features.structures) {
        if ((st.topY || 16) + 2.0 > topM) topM = (st.topY || 16) + 2.0;
      }
    }
    if (typeof this.macroGraph.getMacroLandformDetailAt === 'function') {
      const centerDet = this.macroGraph.getMacroLandformDetailAt(baseWx + 8.0, baseWz + 8.0);
      if (centerDet.isLava && centerDet.lavaElevation && centerDet.lavaElevation + 2.5 > topM) {
        topM = centerDet.lavaElevation + 2.5;
      }
    }

    const sy = clamp(Math.ceil(topM / TERRAIN_VOXEL_SIZE), 48, MAX_CHUNK_VOXEL_SY);
    const volume = this._sharedChunkVolume;
    volume.sy = sy;
    const clearY = Math.min(MAX_CHUNK_VOXEL_SY, Math.max(sy, _sharedDirtyMaxY + 1));
    volume.data.fill(0, 0, clearY * volume.strideY);

    const painter = new ChunkWorldPainter(volume, cx, cz);
    const stampedBotanicalTrees = [];
    const stampedForestFloorDebris = [];
    painter.boughCollector = null;
    painter.cragFernCollector = null;
    painter.stampedBotanicalTrees = stampedBotanicalTrees;
    painter.stampedForestFloorDebris = stampedForestFloorDebris;
    painter.hasSubseaVoxels = false;
    painter.hydrologyStats = {
      upstream_waterfall_terrace: 0,
      meander_cobble_shoal: 0,
      alluvial_floodplain_terrace: 0,
      estuary_sandbar_delta: 0,
      coastal_sea_stack_reef_bay: 0,
      alpine_glacial_cirque_col: 0,
      seaStackPillars: 0,
    };

    this._paintTerrainAndFlora(volume, painter, gridSamples, GRID, features);
    gridSamples = paintWonderChunk(wonder, painter, gridSamples, SHARED_SUBSEA_VOXEL_VOLUME);
    const supportGrids = extractTerrainSupportGrids64(
      volume,
      painter.minWrittenY,
      painter.maxWrittenY,
      painter.hasSubseaVoxels,
      SHARED_SUBSEA_VOXEL_VOLUME.data,
      gridSamples,
      GRID
    );

    const pass1VoxelLimit = snapshotPass1Bitset64(volume, painter.maxWrittenY);
    const prevMaxBeforePass2 = painter.maxWrittenY;
    if (lod <= 1) {
      this._paintProceduralForest(painter, cx, cz, overlappingBotanicalTrees, overlappingForestDebris);
    }
    const hadPass2Writes =
      lod <= 1 &&
      (stampedBotanicalTrees.length > 0 ||
        stampedForestFloorDebris.length > 0 ||
        painter.maxWrittenY > prevMaxBeforePass2 ||
        painter.overlapsM(-36.0, -32.0, 36.0, 28.0));
    const pass2VoxelLimit = hadPass2Writes ? snapshotAfterPass2Data64(volume, painter.maxWrittenY) : 0;
    this._paintChunkStructures(painter, cx, cz, features, null);

    const surfaceSpansPack = extractMultiLayerChunkSurfacePack64(
      cx,
      cz,
      volume,
      painter.maxWrittenY,
      painter.hasSubseaVoxels,
      SHARED_SUBSEA_VOXEL_VOLUME.data,
      gridSamples,
      GRID,
      features,
      pass1VoxelLimit,
      pass2VoxelLimit,
      hadPass2Writes
    );
    applyWonderNormals(gridSamples, surfaceSpansPack);

    _sharedDirtyMaxY = painter.maxWrittenY >= 0 ? painter.maxWrittenY : (sy - 1);

    const { occupancy, occupancySy } = packChunkOccupancyBitset64(volume, painter.maxWrittenY);
    const instanceTransforms = packChunkInstanceTransforms(
      baseWx,
      baseWz,
      stampedBotanicalTrees,
      stampedForestFloorDebris
    );

    let meshVoxelSize = TERRAIN_VOXEL_SIZE;
    let greedyRes;
    if (lod === 0) {
      greedyRes = fastBuildGreedyLayerData(
        volume,
        TERRAIN_VOXEL_SIZE,
        { x: 0, y: 0, z: 0 },
        painter.minWrittenY <= painter.maxWrittenY ? painter.minWrittenY : 0,
        painter.maxWrittenY >= 0 ? painter.maxWrittenY : (sy - 1)
      );
    } else {
      const stepFactor = lod === 1 ? 2 : 4;
      meshVoxelSize = TERRAIN_VOXEL_SIZE * stepFactor;
      const lodVol = downsampleVolumeForLod(volume, painter.maxWrittenY, stepFactor);
      greedyRes = fastBuildGreedyLayerData(
        lodVol,
        meshVoxelSize,
        { x: 0, y: 0, z: 0 },
        0,
        lodVol.sy - 1
      );
    }

    let subseaLayer = null;
    if (lod === 0 && painter.hasSubseaVoxels) {
      const subseaRes = fastBuildGreedyLayerData(
        SHARED_SUBSEA_VOXEL_VOLUME,
        TERRAIN_VOXEL_SIZE,
        { x: 0, y: SUBSEA_BASE_Y_M, z: 0 },
        0,
        SUBSEA_VOXEL_SY - 1
      );
      if (subseaRes.stats.solidQuads > 0) {
        subseaLayer = subseaRes.solidLayer;
        greedyRes.stats.solidQuads += subseaRes.stats.solidQuads;
      }
    }

    const waterLayer = this._buildChunkWaterAndWaterfallLayerData(cx, cz, gridSamples, GRID);
    const solid = greedyRes.solidLayer;

    const chunkResult = {
      epoch,
      key,
      cx,
      cz,
      lod,
      seed,
      priority,
      generatorVersion,
      voxelSize: meshVoxelSize,
      supportVoxelSize: TERRAIN_VOXEL_SIZE,
      occupancySy,
      positions: solid.positions,
      normals: solid.normals,
      colors: solid.colors,
      uvs: solid.uvs,
      metals: solid.metals,
      indices: solid.indices,
      bounds: solid.bounds,
      surfaceHeight: supportGrids.surfaceHeight,
      topVyGrid: supportGrids.topVyGrid,
      renderedSurfaceY: supportGrids.renderedSurfaceY,
      occupancy,
      instanceTransforms,
      emissiveLayer: greedyRes.emissiveLayer,
      subseaLayer,
      waterLayer,
      surfaceSpans: surfaceSpansPack,
      stats: greedyRes.stats,
      checksum: '',
    };

    chunkResult.checksum = computeChunkResultChecksum(chunkResult);
    return chunkResult;
  }

  _recordSyncFallback(key, reason) {
    const label = typeof reason === 'string' && reason ? reason : STREAMING_FALLBACK_REASONS.DISABLED;
    this._syncFallbackTotal += 1;
    this._syncFallbackCounts[label] = (this._syncFallbackCounts[label] || 0) + 1;
    if (typeof key === 'string' && key && key !== '*') {
      this._syncFallbackByKey.set(key, label);
    }
    this._lastSyncFallback = { key: key ?? '*', reason: label, epoch: this.streamingEpoch };
  }

  _recordRejectedUpload(key, reason) {
    const label = typeof reason === 'string' && reason ? reason : STREAMING_FALLBACK_REASONS.WORKER_RESULT_INVALID;
    this._rejectedUploadTotal += 1;
    this._rejectedUploadCounts[label] = (this._rejectedUploadCounts[label] || 0) + 1;
    this._lastRejectedUpload = { key: key ?? '*', reason: label, epoch: this.streamingEpoch };
  }

  getStreamingPolicy() {
    return this.streamingPolicy;
  }

  getSyncFallbackReason(key) {
    return this._syncFallbackByKey.get(key) ?? null;
  }

  getStreamingStats() {
    return {
      enabled: this.useWorkers,
      disabledReason: this._streamingDisabledReason,
      policy: this.streamingPolicy,
      fallbackTotal: this._syncFallbackTotal,
      fallbackCounts: { ...this._syncFallbackCounts },
      lastFallback: this._lastSyncFallback ? { ...this._lastSyncFallback } : null,
      rejectedUploadTotal: this._rejectedUploadTotal,
      rejectedUploadCounts: { ...this._rejectedUploadCounts },
      lastRejectedUpload: this._lastRejectedUpload ? { ...this._lastRejectedUpload } : null,
      backpressureCount: this._queueBackpressureCount,
      asyncDispatched: this._asyncDispatchedKeys.size,
      workerPool: this.workerPool ? this.workerPool.getStats() : null,
      uploadQueue: this.uploadQueue ? this.uploadQueue.getStats() : null,
    };
  }

  _isChunkInRenderWindow(cx, cz) {
    if (this._lastCenterCx === null || this._lastCenterCz === null) return true;
    return (
      Math.abs(cx - this._lastCenterCx) <= this.renderRadius &&
      Math.abs(cz - this._lastCenterCz) <= this.renderRadius
    );
  }

  _requeuePendingChunk(cx, cz, forceSync = false, fallbackReason = null, fallbackRecorded = false) {
    const key = ChunkStreamer3D.chunkKey(cx, cz);
    if (this.loadedChunks.has(key) || this._asyncDispatchedKeys.has(key)) return;
    if (this.pendingSet.has(key)) {
      if (forceSync) {
        const existing = this.pendingQueue.find((item) => item.key === key);
        if (existing) {
          existing.forceSync = true;
          existing.fallbackReason = fallbackReason;
          existing.fallbackRecorded = Boolean(existing.fallbackRecorded || fallbackRecorded);
        }
      }
      return;
    }
    const refCx = this._lastCenterCx ?? cx;
    const refCz = this._lastCenterCz ?? cz;
    const dx = cx - refCx;
    const dz = cz - refCz;
    this.pendingSet.add(key);
    this.pendingQueue.push({
      cx,
      cz,
      key,
      distSq: dx * dx + dz * dz,
      forceSync,
      fallbackReason,
      fallbackRecorded: Boolean(fallbackRecorded),
    });
  }

  _isWonderEdgeChunk(cx, cz) {
    const fields = this.wonderWorld?.fields;
    if (!fields || typeof fields.values !== 'function') return false;
    const minX = cx * CHUNK_SIZE_M - TERRAIN_VOXEL_SIZE;
    const maxX = (cx + 1) * CHUNK_SIZE_M + TERRAIN_VOXEL_SIZE;
    const minZ = cz * CHUNK_SIZE_M - TERRAIN_VOXEL_SIZE;
    const maxZ = (cz + 1) * CHUNK_SIZE_M + TERRAIN_VOXEL_SIZE;
    for (const field of fields.values()) {
      if (!field || !Array.isArray(field.min) || !Array.isArray(field.max)) continue;
      if (
        field.max[0] >= minX &&
        field.min[0] <= maxX &&
        field.max[2] >= minZ &&
        field.min[2] <= maxZ
      ) {
        return true;
      }
    }
    return false;
  }

  _hasNonBuiltinExclusionOverlap(cx, cz) {
    const dynamicZones = Array.isArray(this.microFoliage?.dynamicArenaExclusionZones)
      ? this.microFoliage.dynamicArenaExclusionZones
      : null;
    const hasDynamic = Boolean(dynamicZones && dynamicZones.length > 0);
    if (!this._hasNonBuiltinExclusions && !hasDynamic) return false;
    const minX = cx * CHUNK_SIZE_M - STREAMING_EXCLUSION_MARGIN_M;
    const maxX = (cx + 1) * CHUNK_SIZE_M + STREAMING_EXCLUSION_MARGIN_M;
    const minZ = cz * CHUNK_SIZE_M - STREAMING_EXCLUSION_MARGIN_M;
    const maxZ = (cz + 1) * CHUNK_SIZE_M + STREAMING_EXCLUSION_MARGIN_M;
    if (this._hasNonBuiltinExclusions) {
      for (let i = 0; i < this.exclusionZones.length; i++) {
        const z = this.exclusionZones[i];
        if (!z || z.builtin) continue;
        const pad = Math.max(0, Number(z.pad) || 0);
        if (
          z.maxX + pad >= minX &&
          z.minX - pad <= maxX &&
          z.maxZ + pad >= minZ &&
          z.minZ - pad <= maxZ
        ) {
          return true;
        }
      }
    }
    if (hasDynamic) {
      for (let i = 0; i < dynamicZones.length; i++) {
        const z = dynamicZones[i];
        if (!z) continue;
        const pad = Math.max(0, Number(z.pad) || 0);
        if (
          z.maxX + pad >= minX &&
          z.minX - pad <= maxX &&
          z.maxZ + pad >= minZ &&
          z.minZ - pad <= maxZ
        ) {
          return true;
        }
      }
    }
    return false;
  }

  _chunkHasStructureProps(cx, cz, features) {
    if (features && Array.isArray(features.structures)) {
      for (let i = 0; i < features.structures.length; i++) {
        if (PROP_BEARING_STRUCTURE_TYPES.has(features.structures[i]?.type)) return true;
      }
    }
    if (features && Array.isArray(features.anchors)) {
      for (let i = 0; i < features.anchors.length; i++) {
        if (features.anchors[i]?.id === 'anchor_high_town') return true;
      }
    }
    const baseWx = cx * CHUNK_SIZE_M;
    const baseWz = cz * CHUNK_SIZE_M;
    for (let i = 0; i < HARDCODED_PLAZA_LANTERN_COORDS.length; i++) {
      const [lx, lz] = HARDCODED_PLAZA_LANTERN_COORDS[i];
      if (lx >= baseWx && lx < baseWx + CHUNK_SIZE_M && lz >= baseWz && lz < baseWz + CHUNK_SIZE_M) {
        return true;
      }
    }
    return false;
  }

  _isSharedMacroGraph() {
    if (!(this.macroGraph instanceof MacroWorldGraph)) return false;
    const seedStr = typeof this.macroGraph.seed === 'string' ? this.macroGraph.seed.trim() : '';
    if (!seedStr) return false;
    const normSeed =
      typeof MacroWorldGraph.normalizeSharedSeed === 'function'
        ? MacroWorldGraph.normalizeSharedSeed(seedStr)
        : seedStr;
    const poolStats =
      typeof MacroWorldGraph.peekSharedPoolStats === 'function'
        ? MacroWorldGraph.peekSharedPoolStats()
        : null;
    if (poolStats && Array.isArray(poolStats.activeSeeds) && poolStats.activeSeeds.includes(normSeed)) {
      return MacroWorldGraph.getShared(normSeed) === this.macroGraph;
    }
    return true;
  }

  _isMicroFoliageActive() {
    return Boolean(this.microFoliage && typeof this.microFoliage.populateChunk === 'function');
  }

  _hasMicroFoliageAnchors(cx, cz, features) {
    const baseWx = cx * CHUNK_SIZE_M;
    const baseWz = cz * CHUNK_SIZE_M;
    const maxWx = baseWx + CHUNK_SIZE_M;
    const maxWz = baseWz + CHUNK_SIZE_M;
    // Sync-only hero trees (painter.overlapsM(-36, -32, 36, 28), default pad 0.5) emit treeBoughs;
    // gorge limestone buttresses (-22..26, -22..15) emit cragFernAnchors strictly inside this region.
    if (maxWx >= -36.5 && baseWx <= 36.5 && maxWz >= -32.5 && baseWz <= 28.5) {
      return true;
    }
    // Town planter beds emit cragFernAnchors/treeBoughs and InstancedMicroFoliage3D planterBeds
    // inside +/-56m (plus 3.4m cull pad -> 60m) around anchor_high_town.
    let htX = 172;
    let htZ = -95;
    const ht = this.macroGraph?.anchorMap?.get?.('anchor_high_town');
    if (ht && typeof ht.x === 'number' && typeof ht.z === 'number') {
      htX = ht.x;
      htZ = ht.z;
    }
    if (maxWx >= htX - 60 && baseWx <= htX + 60 && maxWz >= htZ - 60 && baseWz <= htZ + 60) {
      return true;
    }
    if (!features || typeof features !== 'object') {
      return undefined;
    }
    if (Array.isArray(features.anchors) && features.anchors.length > 0) {
      return true;
    }
    if (Array.isArray(features.structures)) {
      for (let i = 0; i < features.structures.length; i++) {
        if (features.structures[i]?.type === 'town_market_plaza') return true;
      }
    }
    return false;
  }

  _getActiveSeed() {
    return String(this.macroGraph?.seed || 'CINDER-7042-GORGE');
  }

  _getActiveWorldId() {
    if (typeof this.worldId === 'string' && this.worldId.length > 0) {
      return this.worldId;
    }
    const graphWorldId = this.macroGraph?.worldId;
    if (typeof graphWorldId === 'string' && graphWorldId.trim().length > 0) {
      return graphWorldId.trim();
    }
    return null;
  }

  _isMicroFoliageProvenEmpty(cx, cz, features) {
    if (!this._isMicroFoliageActive()) return true;
    // Custom populateChunk handlers have no proven empty-chunk invariant and stay synchronous.
    if (!(this.microFoliage instanceof InstancedMicroFoliage3D)) return false;
    if (this._hasMicroFoliageAnchors(cx, cz, features) !== false) return false;
    const mg = this.macroGraph;
    if (!mg) return false;
    const key = ChunkStreamer3D.chunkKey(cx, cz);
    const activeSeed = typeof mg.seed === 'string' ? mg.seed.trim() : '';
    const activeWorldId = this._getActiveWorldId();
    const cached = this._microFoliageEmptyCache.get(key);
    if (
      cached &&
      typeof cached === 'object' &&
      typeof cached.provenEmpty === 'boolean' &&
      cached.epoch === this.streamingEpoch &&
      cached.seed === activeSeed &&
      cached.worldId === activeWorldId &&
      cached.macroGraph === mg &&
      cached.microFoliage === this.microFoliage &&
      cached.exclusionRevision === this._exclusionRevision
    ) {
      return cached.provenEmpty;
    }
    if (cached !== undefined) {
      this._microFoliageEmptyCache.delete(key);
    }

    let provenEmpty = false;
    const baseWx = cx * CHUNK_SIZE_M;
    const baseWz = cz * CHUNK_SIZE_M;
    const snapshot = this._initialGridSnapshots?.get(key) ?? null;

    let maybeAllDeepWater = true;
    if (!snapshot && typeof mg.sampleMacro === 'function') {
      const probes = [
        [baseWx + 0.125, baseWz + 0.125],
        [baseWx + 15.875, baseWz + 0.125],
        [baseWx + 0.125, baseWz + 15.875],
        [baseWx + 15.875, baseWz + 15.875],
        [baseWx + 8.125, baseWz + 8.125],
      ];
      for (let i = 0; i < probes.length; i++) {
        const s = mg.sampleMacro(probes[i][0], probes[i][1]);
        if (!s || !s.isWater || !(s.height - s.waterY < -0.36)) {
          maybeAllDeepWater = false;
          break;
        }
      }
    }

    if (maybeAllDeepWater) {
      // Exact early-exit shared by InstancedMicroFoliage3D.populateChunk (isGridWater && height - waterY < -0.36)
      // and _synthesizeSuburbanAndBoulevardCanopies (isTreeGridWater || height - waterY < 0.24).
      const grid = snapshot || (typeof mg.sampleChunkGrid === 'function' ? mg.sampleChunkGrid(cx, cz) : null);
      if (grid && grid.isTypedGrid) {
        const sHeights = grid.heights;
        const sWaterYs = grid.waterYs;
        const sFlags = grid.flags;
        let allDeepWater = true;
        for (let lz = 0; lz < 64 && allDeepWater; lz++) {
          const row = (lz + 1) * 66 + 1;
          for (let lx = 0; lx < 64; lx++) {
            const k = row + lx;
            if ((sFlags[k] & 1) === 0 || !(sHeights[k] - sWaterYs[k] < -0.36)) {
              allDeepWater = false;
              break;
            }
          }
        }
        provenEmpty = allDeepWater;
      } else if (typeof mg.sampleMacro === 'function') {
        let allDeepWater = true;
        for (let lz = 0; lz < 64 && allDeepWater; lz++) {
          const wz = baseWz + lz * TERRAIN_VOXEL_SIZE + 0.125;
          for (let lx = 0; lx < 64; lx++) {
            const wx = baseWx + lx * TERRAIN_VOXEL_SIZE + 0.125;
            const s = mg.sampleMacro(wx, wz);
            if (!s || !(s.isWater || s.isOcean || s.isLake) || !(s.height - s.waterY < -0.36)) {
              allDeepWater = false;
              break;
            }
          }
        }
        provenEmpty = allDeepWater;
      } else {
        return undefined;
      }
    }

    if (this._microFoliageEmptyCache.size >= 1024) {
      this._microFoliageEmptyCache.clear();
    }
    this._microFoliageEmptyCache.set(key, {
      provenEmpty,
      epoch: this.streamingEpoch,
      seed: activeSeed,
      worldId: activeWorldId,
      macroGraph: mg,
      microFoliage: this.microFoliage,
      exclusionRevision: this._exclusionRevision,
    });
    return provenEmpty;
  }

  _verifyWorkerResultIdentity(chunkResult, trackedMeta = null) {
    if (
      !chunkResult ||
      typeof chunkResult !== 'object' ||
      !Number.isInteger(chunkResult.cx) ||
      !Number.isInteger(chunkResult.cz) ||
      typeof chunkResult.key !== 'string' ||
      chunkResult.key !== formatChunkKey(chunkResult.cx, chunkResult.cz)
    ) {
      return { ok: false, reason: STREAMING_FALLBACK_REASONS.WORKER_RESULT_INVALID };
    }
    const strict = this.useWorkers || this._hasEnabledWorkers;
    const activeSeed = this._getActiveSeed();
    if (chunkResult.epoch !== this.streamingEpoch) {
      return { ok: false, reason: STREAMING_FALLBACK_REASONS.STALE_EPOCH };
    }
    if (trackedMeta && trackedMeta.epoch !== this.streamingEpoch) {
      return { ok: false, reason: STREAMING_FALLBACK_REASONS.STALE_EPOCH };
    }
    if (chunkResult.seed !== undefined) {
      if (typeof chunkResult.seed !== 'string' || chunkResult.seed !== activeSeed) {
        return { ok: false, reason: STREAMING_FALLBACK_REASONS.STALE_EPOCH };
      }
    } else if (strict) {
      return { ok: false, reason: STREAMING_FALLBACK_REASONS.STALE_EPOCH };
    }
    if (trackedMeta && trackedMeta.seed !== activeSeed) {
      return { ok: false, reason: STREAMING_FALLBACK_REASONS.STALE_EPOCH };
    }
    const activeWorldId = this._getActiveWorldId();
    if (chunkResult.worldId !== undefined) {
      if (typeof chunkResult.worldId !== 'string' || chunkResult.worldId.trim().length === 0) {
        return { ok: false, reason: STREAMING_FALLBACK_REASONS.WORLD_MISMATCH };
      }
      if (activeWorldId === null || chunkResult.worldId.trim() !== activeWorldId) {
        return { ok: false, reason: STREAMING_FALLBACK_REASONS.WORLD_MISMATCH };
      }
    } else if (strict && activeWorldId !== null && !trackedMeta) {
      return { ok: false, reason: STREAMING_FALLBACK_REASONS.WORLD_MISMATCH };
    }
    if (trackedMeta) {
      if (trackedMeta.worldId !== activeWorldId || trackedMeta.macroGraph !== this.macroGraph) {
        return { ok: false, reason: STREAMING_FALLBACK_REASONS.WORLD_MISMATCH };
      }
    }
    if (chunkResult.generatorVersion !== undefined) {
      if (!Number.isInteger(chunkResult.generatorVersion) || chunkResult.generatorVersion !== this.generatorVersion) {
        return { ok: false, reason: STREAMING_FALLBACK_REASONS.GENERATOR_VERSION_MISMATCH };
      }
    } else if (strict) {
      return { ok: false, reason: STREAMING_FALLBACK_REASONS.GENERATOR_VERSION_MISMATCH };
    }
    if (trackedMeta && trackedMeta.generatorVersion !== this.generatorVersion) {
      return { ok: false, reason: STREAMING_FALLBACK_REASONS.GENERATOR_VERSION_MISMATCH };
    }
    if (strict && !Number.isInteger(chunkResult.lod)) {
      return { ok: false, reason: STREAMING_FALLBACK_REASONS.WORKER_RESULT_INVALID };
    }
    return { ok: true, reason: null };
  }

  _classifyChunkForDispatch(cx, cz, lod = 0, checkOptions = null) {
    if (!Number.isInteger(cx) || !Number.isInteger(cz)) {
      return Object.freeze({
        equivalent: false,
        reason: STREAMING_FALLBACK_REASONS.WORKER_RESULT_INVALID,
        evidence: null,
      });
    }
    const seedStr = typeof this.macroGraph?.seed === 'string' ? this.macroGraph.seed.trim() : '';
    const isWonderChunk = Boolean(this.wonderWorld?.atChunk?.(cx, cz));
    const isWonderEdge = !isWonderChunk && this._isWonderEdgeChunk(cx, cz);
    const features =
      this.macroGraph && typeof this.macroGraph.getChunkFeatures === 'function'
        ? this.macroGraph.getChunkFeatures(cx, cz)
        : null;
    const baseContext = {
      useWorkers: checkOptions?.ignoreDisabled ? true : this.useWorkers,
      disabledReason: this._streamingDisabledReason,
      headlessDataOnly: this.headlessDataOnly,
      lod,
      hasValidSeed: seedStr.length > 0,
      isSharedMacroGraph: this._isSharedMacroGraph(),
      isWonderChunk,
      isWonderEdge,
      builtinsModified: this._builtinsModified,
      hasExclusionOverlap: this._hasNonBuiltinExclusionOverlap(cx, cz),
      hasStructureProps: this._chunkHasStructureProps(cx, cz, features),
    };
    const baseCheck = classifyChunkWorkerEquivalence(baseContext);
    if (!baseCheck.equivalent) {
      return Object.freeze({
        equivalent: false,
        reason: baseCheck.reason,
        evidence: null,
      });
    }
    const microFoliageEnabled = this._isMicroFoliageActive();
    let hasMicroFoliageAnchors;
    let microFoliageProvenEmpty;
    if (microFoliageEnabled) {
      const rawAnchors = this._hasMicroFoliageAnchors(cx, cz, features);
      hasMicroFoliageAnchors = typeof rawAnchors === 'boolean' ? rawAnchors : undefined;
      if (hasMicroFoliageAnchors === true) {
        this._microFoliageEmptyCache.delete(ChunkStreamer3D.chunkKey(cx, cz));
        microFoliageProvenEmpty = false;
      } else if (hasMicroFoliageAnchors === false) {
        const rawEmpty = this._isMicroFoliageProvenEmpty(cx, cz, features);
        microFoliageProvenEmpty = typeof rawEmpty === 'boolean' ? rawEmpty : undefined;
      } else {
        microFoliageProvenEmpty = undefined;
      }
    } else {
      hasMicroFoliageAnchors = false;
      microFoliageProvenEmpty = true;
    }
    const activeWorldId = this._getActiveWorldId();
    const hasResultWorldId = Boolean(checkOptions && Object.prototype.hasOwnProperty.call(checkOptions, 'resultWorldId'));
    return classifyChunkForDispatch({
      ...baseContext,
      epoch: checkOptions?.resultEpoch ?? this.streamingEpoch,
      expectedEpoch: this.streamingEpoch,
      seed: checkOptions?.resultSeed ?? seedStr,
      expectedSeed: seedStr,
      worldId: hasResultWorldId ? checkOptions.resultWorldId : activeWorldId,
      expectedWorldId: activeWorldId,
      generatorVersion: checkOptions?.resultGeneratorVersion ?? this.generatorVersion,
      expectedGeneratorVersion: this.generatorVersion,
      evidenceEpoch: this.streamingEpoch,
      evidenceRevision: this._exclusionRevision,
      expectedEvidenceRevision: this._exclusionRevision,
      evidenceStale: false,
      microFoliageEnabled,
      hasMicroFoliageAnchors,
      microFoliageProvenEmpty,
    });
  }

  /**
   * Returns whether chunk `(cx, cz)` at `lod` can be reproduced equivalently by the
   * frozen worker `ChunkRequest` without dropping wonders, exclusions, 3D props, or micro-foliage.
   */
  canBuildChunkInWorker(cx, cz, lod = 0, checkOptions = null) {
    const decision = this._classifyChunkForDispatch(cx, cz, lod, checkOptions);
    return { equivalent: decision.equivalent, reason: decision.reason };
  }

  _enqueueWorkerResult(result) {
    if (this._disposed || !result || typeof result !== 'object') return;
    const key = typeof result.key === 'string' ? result.key : null;
    const dispatchMeta = key ? (this._asyncDispatchMeta.get(key) ?? null) : null;
    const isCurrentDispatch =
      !dispatchMeta ||
      (result.epoch === dispatchMeta.epoch &&
        (result.seed === undefined || result.seed === dispatchMeta.seed));
    if (key && isCurrentDispatch && result.epoch === this.streamingEpoch) {
      this._asyncDispatchedKeys.delete(key);
      this._asyncDispatchMeta.delete(key);
    }
    if (!this.uploadQueue || this.uploadQueue.disposed) {
      return;
    }
    const matchedDispatchMeta = isCurrentDispatch ? dispatchMeta : null;
    const identityCheck = this._verifyWorkerResultIdentity(result, matchedDispatchMeta);
    if (!identityCheck.ok) {
      this._recordRejectedUpload(result.key, identityCheck.reason);
      return;
    }
    const pendingExisting =
      this.uploadQueue._byKey instanceof Map ? this.uploadQueue._byKey.get(result.key) : null;
    if (
      this.loadedChunks.has(result.key) ||
      (pendingExisting && pendingExisting.result?.epoch === result.epoch)
    ) {
      this._recordRejectedUpload(result.key, STREAMING_FALLBACK_REASONS.DUPLICATE_UPLOAD);
      return;
    }
    const resolvedWorldId =
      typeof result.worldId === 'string'
        ? result.worldId.trim()
        : (matchedDispatchMeta?.worldId ?? this._getActiveWorldId());
    if (this.useWorkers || this._hasEnabledWorkers) {
      const equiv = this._classifyChunkForDispatch(result.cx, result.cz, result.lod, {
        resultEpoch: result.epoch,
        resultSeed: result.seed,
        resultWorldId: resolvedWorldId,
        resultGeneratorVersion: result.generatorVersion,
      });
      if (!equiv.equivalent) {
        this._recordSyncFallback(result.key, equiv.reason);
        if (this._isChunkInRenderWindow(result.cx, result.cz)) {
          this._requeuePendingChunk(result.cx, result.cz, true, equiv.reason, true);
        }
        return;
      }
    }
    const prio = computeChunkPriority(result.cx, result.cz, this._observerPose);
    try {
      const res = this.uploadQueue.enqueue(result, prio);
      if (res && res.accepted) {
        this._pendingUploadMeta.set(result.key, {
          epoch: result.epoch,
          seed: result.seed ?? this._getActiveSeed(),
          worldId: resolvedWorldId,
          generatorVersion: result.generatorVersion ?? this.generatorVersion,
          macroGraph: matchedDispatchMeta?.macroGraph ?? this.macroGraph,
          result,
        });
      } else if (res && !res.accepted && res.reason === 'stale_epoch') {
        this._recordRejectedUpload(result.key, STREAMING_FALLBACK_REASONS.STALE_EPOCH);
      } else if (res && !res.accepted && res.reason === 'queue_full' && this._isChunkInRenderWindow(result.cx, result.cz)) {
        this._queueBackpressureCount += 1;
        this._requeuePendingChunk(result.cx, result.cz, false, null);
      }
    } catch {
      this._recordRejectedUpload(result.key, STREAMING_FALLBACK_REASONS.WORKER_RESULT_INVALID);
      if (this._isChunkInRenderWindow(result.cx, result.cz)) {
        this._requeuePendingChunk(result.cx, result.cz, true, STREAMING_FALLBACK_REASONS.WORKER_RESULT_INVALID);
      }
    }
  }

  /**
   * Enables off-main-thread Worker streaming + budgeted FrameUploadQueue mounting on ChunkStreamer3D.
   */
  enableWorkerStreaming(options = {}) {
    if (this.headlessDataOnly) return this;
    this._streamingExplicitlyDisabled = false;
    this._streamingDisabledReason = null;
    this.useWorkers = true;
    this._hasEnabledWorkers = true;
    const policy = this.streamingPolicy && this.streamingPolicy.ok ? this.streamingPolicy : null;
    const runtime = this._streamingRuntime || {};
    if (Number.isFinite(options.frameUploadBudgetMs)) {
      this.frameUploadBudgetMs = Math.max(0.25, Number(options.frameUploadBudgetMs));
    } else if (policy) {
      this.frameUploadBudgetMs = policy.frameUploadBudgetMs;
    }

    const providedQueue = options.uploadQueue || runtime.uploadQueue || null;
    if (!this.uploadQueue) {
      if (providedQueue) {
        this.uploadQueue = providedQueue;
        this._ownsUploadQueue = false;
      } else {
        this.uploadQueue = new FrameUploadQueue({
          frameBudgetMs: this.frameUploadBudgetMs,
          hardFrameCapMs: options.hardFrameCapMs ?? policy?.hardFrameCapMs ?? 3.0,
          maxUploadsPerFrame: options.maxUploadsPerFrame ?? policy?.maxUploadsPerFrame,
          maxPendingUploads: options.maxPendingUploads ?? policy?.maxPendingUploads,
          maxUploadBytesPerFrame: options.maxUploadBytesPerFrame ?? policy?.maxUploadBytesPerFrame,
          maxGpuBytes: options.maxGpuBytes ?? policy?.maxGpuBytes,
          bufferScope: options.bufferScope ?? options.resourceScope ?? runtime.bufferScope ?? undefined,
          bufferOwnership: options.bufferOwnership ?? runtime.bufferOwnership ?? undefined,
          nowFn: options.nowFn ?? runtime.nowFn ?? undefined,
          initialEpoch: this.streamingEpoch,
          onMount: (result, preparedGeoms) => this.mountChunkFromWorkerResult(result, preparedGeoms),
          onMemoryReject: (info) => {
            if (this._disposed || !info || info.epoch !== this.streamingEpoch || typeof info.key !== 'string') return;
            this._pendingUploadMeta.delete(info.key);
            const parsed = parseChunkKey(info.key);
            if (!parsed) return;
            if (!this.loadedChunks.has(info.key) && this._isChunkInRenderWindow(parsed.cx, parsed.cz)) {
              this._requeuePendingChunk(
                parsed.cx,
                parsed.cz,
                true,
                STREAMING_FALLBACK_REASONS.GPU_MEMORY_BUDGET_EXCEEDED
              );
            }
          },
        });
        this._ownsUploadQueue = true;
      }
    } else {
      this.uploadQueue.frameBudgetMs = this.frameUploadBudgetMs;
      this.uploadQueue.setEpoch(this.streamingEpoch);
    }

    const providedPool = options.workerPool || runtime.workerPool || null;
    if (!this.workerPool) {
      if (providedPool) {
        this.workerPool = providedPool;
        this._ownsWorkerPool = false;
      } else {
        this.workerPool = new ChunkWorkerPool({
          workerCount: options.workerCount ?? (policy && policy.workerCount > 0 ? policy.workerCount : undefined),
          maxQueueDepth: options.maxQueueDepth ?? (policy && policy.maxQueueDepth > 0 ? policy.maxQueueDepth : undefined),
          maxInFlight: options.maxInFlight ?? (policy && policy.maxInFlight > 0 ? policy.maxInFlight : undefined),
          hardwareConcurrency: options.hardwareConcurrency,
          backend:
            options.workerBackend ||
            (policy && policy.workerBackend && policy.workerBackend !== 'disabled' ? policy.workerBackend : 'auto'),
          workerFactory: options.workerFactory ?? runtime.workerFactory ?? undefined,
          seed: String(this.macroGraph?.seed || 'CINDER-7042-GORGE'),
          initialEpoch: this.streamingEpoch,
          fallbackBuildFn: (req) => buildPureChunkPayload(req),
          onChunkReady: (result) => {
            this._enqueueWorkerResult(result);
          },
          onStaleDrop: (info) => {
            if (info && info.key) {
              const meta = this._asyncDispatchMeta.get(info.key);
              if (!meta || info.epoch === undefined || meta.epoch === info.epoch) {
                this._asyncDispatchedKeys.delete(info.key);
                this._asyncDispatchMeta.delete(info.key);
              }
            }
          },
        });
        this._ownsWorkerPool = true;
      }
    }
    return this;
  }

  _isPreparedLeaseExpired(key, preparedGeometries) {
    if (!preparedGeometries || typeof preparedGeometries !== 'object') {
      return false;
    }
    const hasLeaseMeta = Boolean(
      preparedGeometries.leaseId !== undefined ||
      typeof preparedGeometries.release === 'function' ||
      Array.isArray(preparedGeometries.leases)
    );
    if (
      hasLeaseMeta &&
      (this._streamingRuntime?.bufferScope?.disposed || this.uploadQueue?._bufferScope?.disposed)
    ) {
      return true;
    }
    if (
      preparedGeometries.released === true ||
      preparedGeometries.expired === true ||
      preparedGeometries.disposed === true ||
      preparedGeometries.active === false ||
      (preparedGeometries.epoch !== undefined && preparedGeometries.epoch !== this.streamingEpoch) ||
      (preparedGeometries.seed !== undefined && preparedGeometries.seed !== this._getActiveSeed()) ||
      (preparedGeometries.generatorVersion !== undefined && preparedGeometries.generatorVersion !== this.generatorVersion) ||
      this._releasedPreparedGeometries.has(preparedGeometries)
    ) {
      return true;
    }
    if (preparedGeometries.worldId !== undefined) {
      const activeWorldId = this._getActiveWorldId();
      if (activeWorldId === null || preparedGeometries.worldId !== activeWorldId) {
        return true;
      }
    }
    if (
      preparedGeometries.solidGeometry?.disposed === true ||
      preparedGeometries.emissiveGeometry?.disposed === true ||
      preparedGeometries.subseaGeometry?.disposed === true ||
      preparedGeometries.waterGeometry?.disposed === true
    ) {
      return true;
    }
    if (Array.isArray(preparedGeometries.leases)) {
      for (let i = 0; i < preparedGeometries.leases.length; i++) {
        const item = preparedGeometries.leases[i];
        if (
          !item ||
          item.released === true ||
          item.expired === true ||
          item.disposed === true ||
          item.active === false ||
          item.geometry?.disposed === true
        ) {
          return true;
        }
      }
    }
    if (preparedGeometries.leaseId !== undefined) {
      if (!Number.isInteger(preparedGeometries.leaseId) || preparedGeometries.leaseId < 0) {
        return true;
      }
      if (this.uploadQueue) {
        if (this.uploadQueue.disposed || this.uploadQueue.epoch !== this.streamingEpoch) {
          return true;
        }
        if (this.uploadQueue._activeLeases instanceof Map) {
          const activeLease = this.uploadQueue._activeLeases.get(preparedGeometries.leaseId);
          if (!activeLease || activeLease.released === true || activeLease.key !== key) {
            return true;
          }
        }
      }
    }
    return false;
  }

  /**
   * Mounts pre-assembled BufferGeometries from FrameUploadQueue into the live Three.js scene.
   */
  mountChunkFromWorkerResult(chunkResult, preparedGeometries) {
    const releasePrepared = () => {
      if (!preparedGeometries || typeof preparedGeometries !== 'object') return;
      if (this._releasedPreparedGeometries.has(preparedGeometries)) return;
      this._releasedPreparedGeometries.add(preparedGeometries);
      if (typeof preparedGeometries.release === 'function') {
        preparedGeometries.release();
        return;
      }
      if (Array.isArray(preparedGeometries.leases) && preparedGeometries.leases.length > 0) {
        for (let i = 0; i < preparedGeometries.leases.length; i++) {
          preparedGeometries.leases[i]?.release?.();
        }
        return;
      }
      preparedGeometries.solidGeometry?.dispose?.();
      preparedGeometries.emissiveGeometry?.dispose?.();
      preparedGeometries.subseaGeometry?.dispose?.();
      preparedGeometries.waterGeometry?.dispose?.();
    };

    if (this._disposed) {
      releasePrepared();
      return null;
    }

    const pendingMeta =
      chunkResult && typeof chunkResult === 'object' && typeof chunkResult.key === 'string'
        ? (this._pendingUploadMeta.get(chunkResult.key) ?? null)
        : null;
    const matchedUploadMeta = pendingMeta && pendingMeta.result === chunkResult ? pendingMeta : null;
    if (matchedUploadMeta) {
      this._pendingUploadMeta.delete(chunkResult.key);
    }

    const identityCheck = this._verifyWorkerResultIdentity(chunkResult, matchedUploadMeta);
    if (!identityCheck.ok) {
      releasePrepared();
      this._recordRejectedUpload(chunkResult?.key, identityCheck.reason);
      return null;
    }

    const { key, cx, cz } = chunkResult;

    if (this._isPreparedLeaseExpired(key, preparedGeometries)) {
      releasePrepared();
      this._recordRejectedUpload(key, STREAMING_FALLBACK_REASONS.EXPIRED_LEASE);
      return null;
    }

    if (this.loadedChunks.has(key)) {
      releasePrepared();
      this._recordRejectedUpload(key, STREAMING_FALLBACK_REASONS.DUPLICATE_UPLOAD);
      return null;
    }

    const isWonderChunk = Boolean(this.wonderWorld?.atChunk?.(cx, cz));
    const isWonderEdge = !isWonderChunk && this._isWonderEdgeChunk(cx, cz);
    if (isWonderChunk || isWonderEdge) {
      releasePrepared();
      if (this.useWorkers) {
        const reason = isWonderChunk
          ? STREAMING_FALLBACK_REASONS.WONDER_CHUNK
          : STREAMING_FALLBACK_REASONS.WONDER_EDGE;
        this._recordSyncFallback(key, reason);
        if (this._isChunkInRenderWindow(cx, cz)) {
          this._requeuePendingChunk(cx, cz, true, reason, true);
        }
      }
      return null;
    }

    if (this.useWorkers || this._hasEnabledWorkers) {
      const resolvedWorldId =
        typeof chunkResult.worldId === 'string'
          ? chunkResult.worldId.trim()
          : (matchedUploadMeta?.worldId ?? this._getActiveWorldId());
      const equiv = this._classifyChunkForDispatch(cx, cz, chunkResult.lod, {
        resultEpoch: chunkResult.epoch,
        resultSeed: chunkResult.seed,
        resultWorldId: resolvedWorldId,
        resultGeneratorVersion: chunkResult.generatorVersion,
      });
      if (!equiv.equivalent) {
        releasePrepared();
        this._recordSyncFallback(key, equiv.reason);
        if (this._isChunkInRenderWindow(cx, cz)) {
          this._requeuePendingChunk(cx, cz, true, equiv.reason, true);
        }
        return null;
      }
    }

    const hasLease =
      typeof preparedGeometries?.release === 'function' ||
      (Array.isArray(preparedGeometries?.leases) && preparedGeometries.leases.length > 0);
    const baseWx = cx * CHUNK_SIZE_M;
    const baseWz = cz * CHUNK_SIZE_M;
    const chunkGroup = new THREE.Group();
    chunkGroup.name = `chunk_${cx}_${cz}`;
    chunkGroup.position.set(baseWx, 0, baseWz);

    const ownedDisposables = [];

    if (preparedGeometries?.solidGeometry) {
      const solidMesh = new THREE.Mesh(preparedGeometries.solidGeometry, this.pbrMaterial);
      solidMesh.castShadow = true;
      solidMesh.receiveShadow = true;
      solidMesh.name = 'chunk_solid';
      if (hasLease) solidMesh.userData.leasedGeometry = true;
      chunkGroup.add(solidMesh);
    }

    if (preparedGeometries?.emissiveGeometry) {
      const emMesh = new THREE.Mesh(preparedGeometries.emissiveGeometry, this.emissiveMaterial);
      emMesh.name = 'chunk_emissive';
      if (hasLease) emMesh.userData.leasedGeometry = true;
      chunkGroup.add(emMesh);
    }

    if (preparedGeometries?.subseaGeometry) {
      const subseaMesh = new THREE.Mesh(preparedGeometries.subseaGeometry, this.pbrMaterial);
      subseaMesh.receiveShadow = true;
      subseaMesh.name = 'chunk_subsea_solid';
      if (hasLease) {
        subseaMesh.userData.leasedGeometry = true;
      } else {
        ownedDisposables.push(preparedGeometries.subseaGeometry);
      }
      chunkGroup.add(subseaMesh);
    }

    if (preparedGeometries?.waterGeometry) {
      let waterMat = this.waterMaterial;
      const flowDir = chunkResult.waterLayer?.flowDir;
      if (flowDir && waterMat?.uniforms?.uFlowDir) {
        waterMat = waterMat.clone();
        waterMat.uniforms = {
          ...this.waterMaterial.uniforms,
          uFlowDir: { value: new THREE.Vector2(...flowDir) },
        };
        ownedDisposables.push(waterMat);
      }
      const waterMesh = new THREE.Mesh(preparedGeometries.waterGeometry, waterMat);
      waterMesh.name = 'chunk_water_and_waterfalls';
      waterMesh.renderOrder = 2;
      if (hasLease) waterMesh.userData.leasedGeometry = true;
      chunkGroup.add(waterMesh);
    }

    if (this.rootGroup) {
      this.rootGroup.add(chunkGroup);
    }

    const record = {
      key,
      cx,
      cz,
      epoch: chunkResult.epoch,
      checksum: chunkResult.checksum,
      group: chunkGroup,
      stats: chunkResult.stats || {
        solidQuads: chunkResult.indices ? (chunkResult.indices.length / 6) | 0 : 0,
        emissiveQuads: chunkResult.emissiveLayer?.indices ? (chunkResult.emissiveLayer.indices.length / 6) | 0 : 0,
      },
      supportData: {
        voxelSize: chunkResult.supportVoxelSize || TERRAIN_VOXEL_SIZE,
        topVyGrid: chunkResult.topVyGrid,
        renderedSurfaceY: chunkResult.renderedSurfaceY,
        surfaceHeight: chunkResult.surfaceHeight,
        occupancy: chunkResult.occupancy,
        occupancySy: chunkResult.occupancySy || 0,
      },
      ownedDisposables,
      _releaseGpuLease: hasLease ? releasePrepared : null,
      gpuLeaseBytes: hasLease ? (preparedGeometries.byteLength ?? 0) : 0,
    };

    if (chunkResult.surfaceSpans) {
      record.supportData.surfaceSpans = chunkResult.surfaceSpans;
      if (this.surfaceRegistry) {
        this.surfaceRegistry.registerChunkSurfaces(key, chunkResult.surfaceSpans, {
          cx,
          cz,
          domainId: SpatialDomainId.OVERWORLD,
        });
      }
    }

    this.loadedChunks.set(key, record);
    this.wonderWorld?.setChunkLoaded(key, true);
    this.pendingSet.delete(key);
    return record;
  }

  getSurfaceRegistry() {
    return this.surfaceRegistry;
  }

  /**
   * Bumps streaming epoch (seed change, save load, dungeon switch), immediately invalidating
   * all queued & in-flight stale Worker tasks and pending FrameUploadQueue geometries.
   */
  bumpStreamingEpoch(newSeedOrGraph = undefined, nextWorldId = undefined) {
    let nextSeedStr;
    if (newSeedOrGraph instanceof MacroWorldGraph) {
      this.macroGraph = newSeedOrGraph;
      nextSeedStr = String(newSeedOrGraph.seed || 'CINDER-7042-GORGE');
    } else if (typeof newSeedOrGraph === 'string' && newSeedOrGraph.trim().length > 0) {
      nextSeedStr = newSeedOrGraph.trim();
      this.macroGraph = MacroWorldGraph.getShared(nextSeedStr);
    }
    if (typeof nextWorldId === 'string' && nextWorldId.trim().length > 0) {
      this.worldId = nextWorldId.trim();
    } else if (nextWorldId === null) {
      this.worldId = null;
    }

    if (this.workerPool) {
      this.streamingEpoch = this.workerPool.bumpEpoch(nextSeedStr);
    } else {
      this.streamingEpoch += 1;
    }

    if (this.uploadQueue) {
      this.uploadQueue.setEpoch(this.streamingEpoch);
    }

    this._asyncDispatchedKeys.clear();
    this._asyncDispatchMeta.clear();
    this._pendingUploadMeta.clear();
    this._syncFallbackByKey.clear();
    this._microFoliageEmptyCache.clear();
    this.pendingQueue.length = 0;
    this.pendingSet.clear();

    if (nextSeedStr !== undefined) {
      for (const key of Array.from(this.loadedChunks.keys())) {
        this.unloadChunk(key);
      }
      if (this.surfaceRegistry) {
        this.surfaceRegistry.clear();
        if (this.macroGraph) {
          _SURFACE_REGISTRY_BY_MACRO_GRAPH.set(this.macroGraph, this.surfaceRegistry);
        }
      }
      if (this.microFoliage) {
        this.microFoliage.clearAll();
      }
      this._treeCellCache.clear();
      if (this._forestDebrisCellCache) this._forestDebrisCellCache.clear();
      this._forestRoadBucketMap = null;
      this.exclusionZones.length = 0;
      this._exclusionById.clear();
      this._builtinsLocked = false;
      this._builtinsModified = false;
      this._hasNonBuiltinExclusions = false;
      this._exclusionRevision += 1;
      this._initBuiltinExclusionZones();
      this._lastCenterCx = null;
      this._lastCenterCz = null;
      this._primedInitial = false;
    }

    return this.streamingEpoch;
  }

  setWorldSeed(newSeedOrGraph) {
    return this.bumpStreamingEpoch(newSeedOrGraph);
  }

  _pumpAsyncWorkerStreaming(focusX, focusZ, dt = 0.016, observerHint = null) {
    if (!this.workerPool || !this.uploadQueue) return null;

    const prevX = this._observerPose.x;
    const prevZ = this._observerPose.z;
    const estVx = dt > 1e-4 ? (focusX - prevX) / dt : 0;
    const estVz = dt > 1e-4 ? (focusZ - prevZ) / dt : 0;

    this._observerPose.x = focusX;
    this._observerPose.z = focusZ;
    this._observerPose.vx = Number.isFinite(observerHint?.vx) ? observerHint.vx : estVx;
    this._observerPose.vz = Number.isFinite(observerHint?.vz) ? observerHint.vz : estVz;
    if (Number.isFinite(observerHint?.forwardX)) this._observerPose.forwardX = observerHint.forwardX;
    if (Number.isFinite(observerHint?.forwardZ)) this._observerPose.forwardZ = observerHint.forwardZ;
    if (Number.isFinite(observerHint?.spawnX)) this._observerPose.spawnX = observerHint.spawnX;
    if (Number.isFinite(observerHint?.spawnZ)) this._observerPose.spawnZ = observerHint.spawnZ;

    this.workerPool.updateObserver(this._observerPose);

    const seedStr = String(this.macroGraph?.seed || 'CINDER-7042-GORGE');
    const maxSyncPerFrame = this.streamingPolicy?.maxSyncFallbacksPerFrame ?? 1;
    const poolMaxQueue = Number.isFinite(this.workerPool.maxQueueDepth) ? this.workerPool.maxQueueDepth : Infinity;
    const poolMaxInFlight = Number.isFinite(this.workerPool.maxInFlight)
      ? this.workerPool.maxInFlight
      : (this.workerPool.workerCount ?? 1);
    let syncBuiltThisFrame = 0;
    const deferred = [];

    while (this.pendingQueue.length > 0) {
      const next = this.pendingQueue.shift();
      this.pendingSet.delete(next.key);
      if (this.loadedChunks.has(next.key) || this._asyncDispatchedKeys.has(next.key)) {
        continue;
      }

      if (next.forceSync) {
        if (syncBuiltThisFrame < maxSyncPerFrame) {
          if (!next.fallbackRecorded) {
            this._recordSyncFallback(next.key, next.fallbackReason || STREAMING_FALLBACK_REASONS.POOL_ERROR);
          }
          this.buildChunkNow(next.cx, next.cz);
          syncBuiltThisFrame += 1;
        } else {
          deferred.push(next);
        }
        continue;
      }

      const equiv = this._classifyChunkForDispatch(next.cx, next.cz, 0);
      if (!equiv.equivalent) {
        if (syncBuiltThisFrame < maxSyncPerFrame) {
          this._recordSyncFallback(next.key, equiv.reason);
          this.buildChunkNow(next.cx, next.cz);
          syncBuiltThisFrame += 1;
        } else {
          deferred.push(next);
        }
        continue;
      }

      if (
        this.workerPool.pendingCount >= poolMaxQueue &&
        this.workerPool.inFlightCount >= poolMaxInFlight
      ) {
        this._queueBackpressureCount += 1;
        deferred.push(next);
        break;
      }

      const reqEpoch = this.streamingEpoch;
      const reqWorldId = this._getActiveWorldId();
      const reqGeneratorVersion = this.generatorVersion;
      this._asyncDispatchedKeys.add(next.key);
      this._asyncDispatchMeta.set(next.key, {
        epoch: reqEpoch,
        seed: seedStr,
        worldId: reqWorldId,
        generatorVersion: reqGeneratorVersion,
        macroGraph: this.macroGraph,
      });
      const prio = computeChunkPriority(next.cx, next.cz, this._observerPose);
      const clearDispatchTracking = () => {
        const meta = this._asyncDispatchMeta.get(next.key);
        if (!meta || meta.epoch === reqEpoch) {
          this._asyncDispatchedKeys.delete(next.key);
          this._asyncDispatchMeta.delete(next.key);
        }
      };
      this.workerPool
        .submitChunk({
          epoch: reqEpoch,
          seed: seedStr,
          cx: next.cx,
          cz: next.cz,
          lod: 0,
          priority: prio,
          generatorVersion: reqGeneratorVersion,
        })
        .then((outcome) => {
          if (outcome && outcome.status === 'completed') {
            if (!this._ownsWorkerPool && outcome.result && this._asyncDispatchedKeys.has(next.key)) {
              this._enqueueWorkerResult(outcome.result);
            }
            return;
          }
          clearDispatchTracking();
          if (
            outcome?.reason === 'queue_full' &&
            reqEpoch === this.streamingEpoch &&
            !this.loadedChunks.has(next.key) &&
            this._isChunkInRenderWindow(next.cx, next.cz)
          ) {
            this._queueBackpressureCount += 1;
            this._requeuePendingChunk(next.cx, next.cz, false, null);
          }
        })
        .catch(() => {
          clearDispatchTracking();
          if (
            reqEpoch === this.streamingEpoch &&
            !this.loadedChunks.has(next.key) &&
            this._isChunkInRenderWindow(next.cx, next.cz)
          ) {
            this._requeuePendingChunk(next.cx, next.cz, true, STREAMING_FALLBACK_REASONS.POOL_ERROR);
          }
        });
    }

    if (deferred.length > 0) {
      for (let i = deferred.length - 1; i >= 0; i--) {
        const item = deferred[i];
        if (!this.loadedChunks.has(item.key) && !this.pendingSet.has(item.key)) {
          this.pendingSet.add(item.key);
          this.pendingQueue.unshift(item);
        }
      }
    }

    this.uploadQueue.reprioritize((cx, cz) => computeChunkPriority(cx, cz, this._observerPose));
    return this.uploadQueue.flushFrame(this.frameUploadBudgetMs);
  }

  /**
   * Explicit async streaming frame tick accepting full observer pose `{ x, z, forwardX, forwardZ, vx, vz }`.
   */
  updateAsync(observer = {}, dt = 0.016, elapsed = null) {
    if (!this.useWorkers) {
      if (this._streamingExplicitlyDisabled) {
        const focusX = Number.isFinite(observer?.x) ? observer.x : this._focusX;
        const focusZ = Number.isFinite(observer?.z) ? observer.z : this._focusZ;
        this.update(focusX, focusZ, dt, elapsed);
        return {
          uploadedCount: 0,
          uploadedBytes: 0,
          mountedRecords: [],
          elapsedMs: 0,
          remainingCount: this.pendingQueue.length,
          truncatedByBudget: false,
          fallbackSync: true,
          reason: this._streamingDisabledReason,
        };
      }
      this.enableWorkerStreaming();
    }
    const focusX = Number.isFinite(observer?.x) ? observer.x : this._focusX;
    const focusZ = Number.isFinite(observer?.z) ? observer.z : this._focusZ;
    const safeDt = clamp(dt || 0.016, 0.001, 0.1);
    this._elapsed = elapsed !== null ? elapsed : this._elapsed + safeDt;
    this._focusX = focusX;
    this._focusZ = focusZ;

    const cx = clamp(Math.floor(focusX / CHUNK_SIZE_M), -88, 87);
    const cz = clamp(Math.floor(focusZ / CHUNK_SIZE_M), -88, 87);
    if (!this._primedInitial || cx !== this._lastCenterCx || cz !== this._lastCenterCz) {
      this._lastCenterCx = cx;
      this._lastCenterCz = cz;
      this._primedInitial = true;
      this._refreshStreamingWindow(cx, cz);
    }

    const flushReport = this._pumpAsyncWorkerStreaming(focusX, focusZ, safeDt, observer);

    if (this.waterMaterial && this.waterMaterial.uniforms && this.waterMaterial.uniforms.uTime) {
      this.waterMaterial.uniforms.uTime.value = this._elapsed;
    }
    if (this.microFoliage) {
      this.microFoliage.update(this._elapsed);
    }
    this._updateAnimatedProps(safeDt, this._elapsed);
    return flushReport;
  }

  /* ------------------------------------------------------------------------
   * Pass 1: 9-Zone Tectonic Geomorphology, Water/Lava, Corruption & 4-Tier Roads
   * ---------------------------------------------------------------------- */

  _stampFernCluster(painter, wvx, baseVy, wvz, seed = 0) {
    painter.setIfAirV(wvx, baseVy + 1, wvz, FERN_BLADE_PALETTE[0]);
    if ((seed & 1) === 0) {
      painter.setIfAirV(wvx, baseVy + 2, wvz, FERN_BLADE_PALETTE[1]);
    }

    const cardinalDirs = [
      [1, 0], [-1, 0], [0, 1], [0, -1],
    ];
    const diagDirs = [
      [1, 1], [-1, 1], [1, -1], [-1, -1],
    ];

    for (let i = 0; i < 4; i++) {
      const [dx, dz] = cardinalDirs[i];
      const len = 2 + (((seed >>> (i * 2)) & 1));
      painter.setIfAirV(wvx + dx, baseVy + 1, wvz + dz, FERN_BLADE_PALETTE[1]);
      painter.setIfAirV(wvx + dx, baseVy + 2, wvz + dz, FERN_BLADE_PALETTE[2]);
      painter.setIfAirV(wvx + dx * 2, baseVy + 2, wvz + dz * 2, FERN_BLADE_PALETTE[3]);
      if (len >= 3) {
        painter.setIfAirV(wvx + dx * 3, baseVy + 1, wvz + dz * 3, FERN_BLADE_PALETTE[4]);
      } else {
        painter.setIfAirV(wvx + dx * 2, baseVy + 1, wvz + dz * 2, FERN_BLADE_PALETTE[3]);
      }
    }

    for (let i = 0; i < 4; i++) {
      if (((seed >>> (i + 5)) & 3) === 0) continue;
      const [dx, dz] = diagDirs[i];
      painter.setIfAirV(wvx + dx, baseVy + 1, wvz + dz, FERN_BLADE_PALETTE[2]);
      if (((seed >>> (i + 9)) & 1) === 1) {
        painter.setIfAirV(wvx + dx, baseVy + 2, wvz + dz, FERN_BLADE_PALETTE[3]);
        painter.setIfAirV(wvx + dx * 2, baseVy + 1, wvz + dz * 2, FERN_BLADE_PALETTE[4]);
      }
    }
  }

  _decorateCliffFace(painter, nx, nz, neighborVy, topVy, hangLen, topTurfCol, makeVine, vineLen, isSnowLedge = false) {
    const gap = topVy - neighborVy;
    if (gap < 3) return;
    const hSeed = hash3i(nx, topVy, nz);
    if (hangLen > 0) {
      const maxHang = Math.min(hangLen, Math.max(1, gap - 2));
      for (let h = 0; h < maxHang; h++) {
        let lipCol;
        if (isSnowLedge) {
          lipCol = h === 0
            ? CLIFF_SNOW_CORNICE_PALETTE[hSeed & 1]
            : CLIFF_SNOW_CORNICE_PALETTE[2 + (hSeed & 1)];
        } else {
          const mossShoulder = CLIFF_MOSS_SHOULDER_PALETTE[(hSeed + h) & 3];
          lipCol = h === 0
            ? lerpRgbHex(topTurfCol, mossShoulder, 0.56)
            : lerpRgbHex(0x786e60, mossShoulder, 0.42);
        }
        painter.setIfAirV(nx, topVy - h, nz, lipCol);
      }
      if (painter.geologyStats) painter.geologyStats.mossSnowLedges++;
    }
    // Intermediate sedimentary bedding micro-ledge on tall cliff faces (catches R1-04 sky backlight)
    if (gap >= 9 && ((hash3i(nx >> 1, 109, nz >> 1) % 4) === 0)) {
      const shelfVy = neighborVy + Math.max(3, Math.floor(gap * 0.52));
      if (shelfVy < topVy - 2) {
        const shelfCapCol = isSnowLedge
          ? CLIFF_SNOW_CORNICE_PALETTE[1 + (hSeed & 1)]
          : CLIFF_MOSS_SHOULDER_PALETTE[hSeed & 3];
        const shelfRockCol = isSnowLedge
          ? SEDIMENTARY_BLUE_GREY_SLATE_BEDS[hSeed & 3]
          : SEDIMENTARY_WARM_LIMESTONE_BEDS[hSeed & 3];
        painter.setIfAirV(nx, shelfVy, nz, shelfCapCol);
        if (shelfVy - 1 > neighborVy + 1) {
          painter.setIfAirV(nx, shelfVy - 1, nz, shelfRockCol);
        }
      }
    }
    if (!isSnowLedge && makeVine && gap >= 6) {
      const startH = Math.max(1, hangLen);
      const vEnd = Math.max(neighborVy + 2, topVy - vineLen);
      const span = Math.max(1, (topVy - startH) - vEnd);
      for (let vy = topVy - startH; vy >= vEnd; vy--) {
        const t = ((topVy - startH) - vy) / span;
        const vineCol = t < 0.5
          ? lerpRgbHex(scaleRgbHex(topTurfCol, 0.84), 0x45663e, t * 2.0)
          : lerpRgbHex(0x45663e, 0x587a4c, (t - 0.5) * 2.0);
        painter.setIfAirV(nx, vy, nz, vineCol);
      }
    }
  }

  _stampGeodesicRiverBridgeColumn(painter, wvx, wvz, wx, wz, rd, groundTopVy, maxSy) {
    const deckVy = clamp(Math.floor(rd.targetElevation * 4), groundTopVy + 3, maxSy - 3);
    const hw = Math.max(0.6, (rd.width || 3.6) * 0.5);
    const absLat = Math.abs(rd.lateralOffsetM || 0);
    const tx = rd.tangent?.x ?? 0.0;
    const tz = rd.tangent?.z ?? 1.0;
    const uAlong = wx * tx + wz * tz;
    const isStoneBridge = rd.roadTier === ROAD_TIERS.IMPERIAL_HIGHWAY || rd.roadTier === ROAD_TIERS.WAGON_ROAD;

    if (isStoneBridge) {
      // Ashlar stone arch bridge deck + low crenellated stone parapets + periodic stone support piers
      const stoneCol = HIGHWAY_ASHLAR_PALETTE[hash3i(wvx >> 1, deckVy, wvz >> 1) & 3];
      painter.setV(wvx, deckVy - 1, wvz, 0x6e737d);
      painter.setV(wvx, deckVy, wvz, stoneCol);
      if (absLat >= hw - 0.30) {
        const merlon = (Math.abs(Math.floor(uAlong * 0.9)) & 1) === 0;
        painter.setV(wvx, deckVy + 1, wvz, 0xa4abb7);
        if (merlon) painter.setV(wvx, deckVy + 2, wvz, 0xb6bcc6);
      }
      const pierMod = Math.abs(((uAlong % 6.5) + 6.5) % 6.5 - 3.25);
      if (pierMod < 0.45 && absLat < hw * 0.72) {
        for (let py = Math.max(1, groundTopVy); py < deckVy - 1; py++) {
          painter.setV(wvx, py, wvz, (py & 1) ? 0x616670 : 0x737985);
        }
      }
    } else {
      // Country lane / wild footpath timber plank bridge
      const plankCol = (Math.floor(uAlong * 3.2) & 1) ? WARM_OAK_PLANK : WEATHERED_TIMBER;
      painter.setV(wvx, deckVy, wvz, plankCol);
      if (absLat >= hw - 0.24) {
        painter.setV(wvx, deckVy + 1, wvz, DARK_OAK_TIMBER);
        if (Math.abs(((uAlong % 2.2) + 2.2) % 2.2 - 1.1) < 0.18) {
          painter.setV(wvx, deckVy + 2, wvz, DARK_OAK_TIMBER);
        }
      }
    }
  }

  _paintTerrainAndFlora(volume, painter, samples, GRID, features = null) {
    const vxBase = painter.vx0;
    const vzBase = painter.vz0;
    const baseWx = painter.minX;
    const baseWz = painter.minZ;
    precomputeChunkMeadowLattices(vxBase, vzBase);
    SCRATCH_MEADOW_COL_64.fill(0);
    SCRATCH_MEADOW_TOPVY_64.fill(-1);
    SCRATCH_LAVA_MASK_64.fill(0);

    const vData = volume.data;
    const maxSy = volume.sy - 5;

    const isTyped = Boolean(samples.isTypedGrid);
    const sHeights = isTyped ? samples.heights : null;
    const sWaterYs = isTyped ? samples.waterYs : null;
    const sRoads = isTyped ? samples.roadFactors : null;
    const sRivers = isTyped ? samples.riverFactors : null;
    const sCliffs = isTyped ? samples.cliffiness : null;
    const sMoists = isTyped ? samples.moistures : null;
    const sFlags = isTyped ? samples.flags : null;
    const sBiomes = isTyped ? samples.biomeIds : null;

    // Fast 5x5 (4m stride) macro-geomorphology & hostile-corruption metadata lattice for this 16m chunk
    const hasLandformAPI = Boolean(this.macroGraph && typeof this.macroGraph.getMacroLandformDetailAt === 'function');
    const hasHydroMicroAPI = Boolean(this.macroGraph && typeof this.macroGraph.queryHydrologyAndMicroLandformAt === 'function');
    const hasHostileAPI = Boolean(this.macroGraph && typeof this.macroGraph.getHostileAtmosphereInfluenceAt === 'function');
    const hasRoadAPI = Boolean(this.macroGraph && typeof this.macroGraph.queryRoadAt === 'function');
    const chunkHasIndexedRoads = Boolean(hasRoadAPI && features && features.roads && features.roads.length > 0);

    const metaZone = new Uint8Array(25);       // 0:plain, 1:hills, 2:plateau, 3:alpine, 4:snow, 5:volcano, 6:ocean, 7:lake, 8:river
    const metaCoastal = new Uint8Array(25);    // 0:inland, 1:beach, 2:sea_cliff, 3:reef, 4:deep_ocean
    const metaSnow = new Float32Array(25);
    const metaHostile = new Float32Array(25);
    const metaFaction = new Uint8Array(25);    // 0:none, 1:cult, 2:orc, 3:undead, 4:troll, 5:pirate
    let chunkTouchesVolcano = false;
    let chunkTouchesSubsea = false;
    let chunkHasHostile = false;

    if (hasLandformAPI) {
      for (let mz = 0; mz < 5; mz++) {
        const qz = baseWz + mz * 4.0;
        for (let mx = 0; mx < 5; mx++) {
          const qx = baseWx + mx * 4.0;
          const slot = mz * 5 + mx;
          const det = this.macroGraph.getMacroLandformDetailAt(qx, qz);
          const zStr = det.macroZone;
          let zCode = 1;
          if (zStr === MACRO_GEOMORPHOLOGY_ZONES.ALLUVIAL_PLAIN) zCode = 0;
          else if (zStr === MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS) zCode = 1;
          else if (zStr === MACRO_GEOMORPHOLOGY_ZONES.HIGH_PLATEAU) zCode = 2;
          else if (zStr === MACRO_GEOMORPHOLOGY_ZONES.ALPINE_MOUNTAIN) zCode = 3;
          else if (zStr === MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN) zCode = 4;
          else if (zStr === MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO) {
            zCode = 5;
            chunkTouchesVolcano = true;
          } else if (zStr === MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST) zCode = 6;
          else if (zStr === MACRO_GEOMORPHOLOGY_ZONES.INLAND_LAKE) zCode = 7;
          else if (zStr === MACRO_GEOMORPHOLOGY_ZONES.RIVER_NETWORK) zCode = 8;

          metaZone[slot] = zCode;
          metaSnow[slot] = det.snowCover || 0.0;
          if (det.elevation < 0.25) chunkTouchesSubsea = true;

          const cs = det.coastalSubType;
          metaCoastal[slot] =
            cs === 'coastal_beach' ? 1 :
            cs === 'sea_cliff' ? 2 :
            cs === 'coastal_shoal_reef' ? 3 :
            cs === 'deep_ocean' ? 4 : 0;

          const hInf = det.hostileInfluence || (hasHostileAPI ? this.macroGraph.getHostileAtmosphereInfluenceAt(qx, qz).influence : 0.0);
          metaHostile[slot] = hInf;
          if (hInf > 0.12) {
            chunkHasHostile = true;
            const fid = det.hostileFactionId;
            metaFaction[slot] =
              fid === HOSTILE_FACTIONS.CINDER_ABYSS_CULT ? 1 :
              fid === HOSTILE_FACTIONS.REDFANG_ORC_LEGION ? 2 :
              fid === HOSTILE_FACTIONS.SUNKEN_BELL_SCOURGE ? 3 :
              fid === HOSTILE_FACTIONS.FROSTBONE_TROLL_CLAN ? 4 : 5;
          }
        }
      }
    }

    // V17 9x9 (2m-stride, C0 seam-locked) Hydrological Micro-Landform Pre-Pass
    let chunkHasHydroMicro = false;
    let chunkHasSeaStackReef = false;
    let chunkHasEstuaryDelta = false;
    let chunkHasWaterfallTerrace = false;
    const chunkOriginCenterDistSq = (baseWx + 8.0) * (baseWx + 8.0) + (baseWz + 8.0) * (baseWz + 8.0);
    if (hasHydroMicroAPI && chunkOriginCenterDistSq > 1600.0) {
      for (let hz = 0; hz < 9; hz++) {
        const qz = baseWz + hz * 2.0;
        const row = hz * 9;
        for (let hx = 0; hx < 9; hx++) {
          const qx = baseWx + hx * 2.0;
          const slot = row + hx;
          const hq = this.macroGraph.queryHydrologyAndMicroLandformAt(qx, qz, SCRATCH_HYDRO_QUERY_OUT);
          const wfW = hq?.waterfallSprayWeight || 0.0;
          const cbW = hq?.cobbleShoalWeight || 0.0;
          const fpW = hq?.floodplainWeight || 0.0;
          const edW = hq?.estuaryDeltaWeight || 0.0;
          const srW = hq?.seaStackReefWeight || 0.0;
          const gcW = hq?.glacialCirqueWeight || 0.0;
          SCRATCH_HYDRO_WF_81[slot] = wfW;
          SCRATCH_HYDRO_COBBLE_81[slot] = cbW;
          SCRATCH_HYDRO_FLOOD_81[slot] = fpW;
          SCRATCH_HYDRO_DELTA_81[slot] = edW;
          SCRATCH_HYDRO_REEF_81[slot] = srW;
          SCRATCH_HYDRO_CIRQUE_81[slot] = gcW;
          if (wfW > 0.14 || cbW > 0.14 || fpW > 0.14 || edW > 0.14 || srW > 0.14 || gcW > 0.14) {
            chunkHasHydroMicro = true;
            if (srW > 0.22) chunkHasSeaStackReef = true;
            if (edW > 0.20) chunkHasEstuaryDelta = true;
            if (wfW > 0.22) chunkHasWaterfallTerrace = true;
          }
        }
      }
    }

    if (!chunkTouchesSubsea && isTyped) {
      for (let i = 0; i < GRID * GRID; i += 4) {
        if (sHeights[i] < 0.25) {
          chunkTouchesSubsea = true;
          break;
        }
      }
    }
    if (chunkTouchesSubsea) {
      SHARED_SUBSEA_VOXEL_VOLUME.data.fill(0);
    }
    const subseaData = SHARED_SUBSEA_VOXEL_VOLUME.data;

    const activeLabyrinthEntrances = [];
    if (this.macroGraph && typeof this.macroGraph.getLabyrinthSurfaceEntrances === 'function') {
      const allLabEnts = this.macroGraph.getLabyrinthSurfaceEntrances();
      for (let ei = 0; ei < allLabEnts.length; ei++) {
        const ent = allLabEnts[ei];
        const reach = (ent.rimRadiusM || 14.0) + 2.5;
        if (
          ent.x + reach >= baseWx &&
          ent.x - reach <= baseWx + CHUNK_SIZE_M &&
          ent.z + reach >= baseWz &&
          ent.z - reach <= baseWz + CHUNK_SIZE_M
        ) {
          activeLabyrinthEntrances.push(ent);
        }
      }
    }
    const hasChunkLabyrinthEntrance = activeLabyrinthEntrances.length > 0;

    const activeChunkTerritories = [];
    const chunkCenterDistOriginSq = (baseWx + 8.0) * (baseWx + 8.0) + (baseWz + 8.0) * (baseWz + 8.0);
    if (chunkCenterDistOriginSq > 3025.0 && this._territoryZones && this._territoryZones.length > 0) {
      const minQx = baseWx - 2.0;
      const maxQx = baseWx + CHUNK_SIZE_M + 2.0;
      const minQz = baseWz - 2.0;
      const maxQz = baseWz + CHUNK_SIZE_M + 2.0;
      for (let ti = 0; ti < this._territoryZones.length; ti++) {
        const tz = this._territoryZones[ti];
        const nearX = clamp(tz.x, minQx, maxQx);
        const nearZ = clamp(tz.z, minQz, maxQz);
        const ddx = tz.x - nearX;
        const ddz = tz.z - nearZ;
        if (ddx * ddx + ddz * ddz <= tz.totalRSq) {
          activeChunkTerritories.push(tz);
        }
      }
    }
    const hasMacroTerritoryAPI = Boolean(this.macroGraph && typeof this.macroGraph.queryTerritoryInfluenceAt === 'function');
    const hasChunkTerritoryInfluence = activeChunkTerritories.length > 0 || (hasMacroTerritoryAPI && chunkCenterDistOriginSq > 4225.0);

    let useGradedHeights66 = false;
    if (activeChunkTerritories.length > 0) {
      for (let ti = 0; ti < activeChunkTerritories.length; ti++) {
        const tz = activeChunkTerritories[ti];
        const nearX = clamp(tz.x, baseWx - 1.0, baseWx + CHUNK_SIZE_M + 1.0);
        const nearZ = clamp(tz.z, baseWz - 1.0, baseWz + CHUNK_SIZE_M + 1.0);
        const levelSpan = tz.coreR + tz.rampSpanM + 4.0;
        if (tz.coreR > 0 && ((tz.x - nearX) ** 2 + (tz.z - nearZ) ** 2) <= levelSpan * levelSpan) {
          useGradedHeights66 = true;
          break;
        }
      }
    }
    if (useGradedHeights66) {
      for (let gzz = 0; gzz < GRID; gzz++) {
        const gwz = baseWz + (gzz - 1) * TERRAIN_VOXEL_SIZE + 0.125;
        const rowOff = gzz * GRID;
        for (let gxx = 0; gxx < GRID; gxx++) {
          const gwx = baseWx + (gxx - 1) * TERRAIN_VOXEL_SIZE + 0.125;
          const gk = rowOff + gxx;
          const rH = isTyped ? sHeights[gk] : samples[gk].height;
          const rW = isTyped ? sWaterYs[gk] : samples[gk].waterY;
          const rB = isTyped ? ((sFlags[gk] & 4) !== 0) : (samples[gk].bridgeY !== null);
          SCRATCH_TERRITORY_HEIGHTS_66[gk] = this._evaluateTerritoryGradedHeight(
            gwx, gwz, rH, rW, rB, activeChunkTerritories
          );
        }
      }
    }

    for (let lz = 0; lz < 64; lz++) {
      const gz = lz + 1;
      const wvz = vzBase + lz;
      const wz = baseWz + (lz + 0.5) * TERRAIN_VOXEL_SIZE;
      const zRow = lz << 6;
      const isZBorder = lz === 0 || lz === 63;

      const mfz = lz * 0.0625; // 0..4 across 64 voxels
      const miz = Math.min(3, mfz | 0);
      const mtz = mfz - miz;

      for (let lx = 0; lx < 64; lx++) {
        const gx = lx + 1;
        const k = gz * GRID + gx;
        const wvx = vxBase + lx;
        const wx = baseWx + (lx + 0.5) * TERRAIN_VOXEL_SIZE;
        const isInteriorCol = !isZBorder && lx > 0 && lx < 63;

        const mfx = lx * 0.0625;
        const mix = Math.min(3, mfx | 0);
        const mtx = mfx - mix;
        const ms00 = miz * 5 + mix;
        const ms10 = ms00 + 1;
        const ms01 = ms00 + 5;
        const ms11 = ms01 + 1;
        const nearMetaSlot = (mtx < 0.5 ? (mtz < 0.5 ? ms00 : ms01) : (mtz < 0.5 ? ms10 : ms11));

        let macroZoneCode = hasLandformAPI ? metaZone[nearMetaSlot] : 1;
        const coastalCode = hasLandformAPI ? metaCoastal[nearMetaSlot] : 0;
        const snowCover = hasLandformAPI
          ? (
              (metaSnow[ms00] + (metaSnow[ms10] - metaSnow[ms00]) * mtx) * (1.0 - mtz) +
              (metaSnow[ms01] + (metaSnow[ms11] - metaSnow[ms01]) * mtx) * mtz
            )
          : 0.0;
        const hostileInf = chunkHasHostile
          ? (
              (metaHostile[ms00] + (metaHostile[ms10] - metaHostile[ms00]) * mtx) * (1.0 - mtz) +
              (metaHostile[ms01] + (metaHostile[ms11] - metaHostile[ms01]) * mtx) * mtz
            )
          : 0.0;
        const hostileFacCode = chunkHasHostile ? (metaFaction[nearMetaSlot] || metaFaction[ms00] || 1) : 0;

        let height, waterY, roadFactor, riverFactor, cliffiness, moisture, hasBridge, biomeCode;
        let hN, hS, hW, hE;

        if (isTyped) {
          height = useGradedHeights66 ? SCRATCH_TERRITORY_HEIGHTS_66[k] : sHeights[k];
          waterY = sWaterYs[k];
          roadFactor = sRoads[k];
          riverFactor = sRivers[k];
          cliffiness = sCliffs[k];
          moisture = sMoists[k];
          hasBridge = (sFlags[k] & 4) !== 0;
          biomeCode = sBiomes[k];
          hN = useGradedHeights66 ? SCRATCH_TERRITORY_HEIGHTS_66[k - GRID] : sHeights[k - GRID];
          hS = useGradedHeights66 ? SCRATCH_TERRITORY_HEIGHTS_66[k + GRID] : sHeights[k + GRID];
          hW = useGradedHeights66 ? SCRATCH_TERRITORY_HEIGHTS_66[k - 1] : sHeights[k - 1];
          hE = useGradedHeights66 ? SCRATCH_TERRITORY_HEIGHTS_66[k + 1] : sHeights[k + 1];
        } else {
          const s = samples[k];
          height = useGradedHeights66 ? SCRATCH_TERRITORY_HEIGHTS_66[k] : s.height;
          waterY = s.waterY;
          roadFactor = s.roadFactor;
          riverFactor = s.riverFactor;
          cliffiness = s.cliffiness;
          moisture = s.moisture;
          hasBridge = s.bridgeY !== null;
          biomeCode = s.biome === BIOMES.ABYSSAL_CRAG ? 1 : s.biome === BIOMES.AUTUMN_OAK_WOOD ? 2 : 0;
          hN = useGradedHeights66 ? SCRATCH_TERRITORY_HEIGHTS_66[k - GRID] : samples[k - GRID].height;
          hS = useGradedHeights66 ? SCRATCH_TERRITORY_HEIGHTS_66[k + GRID] : samples[k + GRID].height;
          hW = useGradedHeights66 ? SCRATCH_TERRITORY_HEIGHTS_66[k - 1] : samples[k - 1].height;
          hE = useGradedHeights66 ? SCRATCH_TERRITORY_HEIGHTS_66[k + 1] : samples[k + 1].height;
        }

        // Exact per-voxel volcanic magma lake & lava channel check inside volcano chunks
        let isLava = false;
        let lavaElevation = 0.0;
        if (chunkTouchesVolcano) {
          const vs = this.macroGraph.sampleMacro(wx, wz);
          if (vs.macroZone === MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO) macroZoneCode = 5;
          if (vs.isLava && vs.lavaElevation !== null) {
            isLava = true;
            lavaElevation = vs.lavaElevation;
            SCRATCH_LAVA_MASK_64[zRow + lx] = 1;
          }
        }

        // Exact 4-tier geodesic road query when column is near an indexed road outside starter (0,0) plaza core
        const distOriginSq = wx * wx + wz * wz;
        let roadQuery = null;
        let roadShoulderQuery = null;
        if (chunkHasIndexedRoads && distOriginSq > 1024.0 && (roadFactor > 0.003 || hasBridge)) {
          const rq = this.macroGraph.queryRoadAt(wx, wz);
          if (rq) {
            if (rq.onRoad) {
              roadQuery = rq;
              if (!rq.isBridge) {
                // Smooth walkable longitudinal grade + subtle 1-voxel stepping-stone tread transition on steep wild_footpath switchbacks
                height = lerp(height, rq.targetElevation, rq.roadTier === ROAD_TIERS.WILD_FOOTPATH ? 0.86 : 0.96);
              }
            } else if (rq.nearShoulder) {
              roadShoulderQuery = rq;
            }
          }
        }

        const colBaseIdx = zRow + lx;

        // Subsea abyssal seabed painting (-14.0m .. 0.0m) when ocean floor descends below Y = 0.0m
        if (height < 0.0) {
          const subTopVy = clamp(Math.floor((height - SUBSEA_BASE_Y_M) * 4), 1, SUBSEA_VOXEL_SY - 1);
          const subN = Math.floor((hN - SUBSEA_BASE_Y_M) * 4);
          const subS = Math.floor((hS - SUBSEA_BASE_Y_M) * 4);
          const subW = Math.floor((hW - SUBSEA_BASE_Y_M) * 4);
          const subE = Math.floor((hE - SUBSEA_BASE_Y_M) * 4);
          const minSubNbr = Math.min(subN, subS, subW, subE);
          const subStart = Math.max(0, Math.min(subTopVy - 3, minSubNbr - 2));
          const bedNoise = smoothLatticeNoise2D(wvx, wvz, 2, 719);
          const subCol = lerpRgbHex(DEEP_SEABED_PALETTE[0], DEEP_SEABED_PALETTE[2], bedNoise);
          for (let svy = subStart; svy <= subTopVy; svy++) {
            subseaData[colBaseIdx + (svy << 12)] = svy === subTopVy ? subCol : DEEP_SEABED_PALETTE[1];
          }
          painter.hasSubseaVoxels = true;
          continue;
        }
        if (Math.min(hN, hS, hW, hE) < 0.0) {
          const minSubNbr = Math.floor((Math.min(hN, hS, hW, hE) - SUBSEA_BASE_Y_M) * 4);
          const subStart = Math.max(0, minSubNbr - 2);
          for (let svy = subStart; svy < SUBSEA_VOXEL_SY; svy++) {
            subseaData[colBaseIdx + (svy << 12)] = DEEP_SEABED_PALETTE[1];
          }
          painter.hasSubseaVoxels = true;
        }

        let topVy = clamp(Math.floor(height * 4), 0, maxSy);
        const nVy = Math.floor(hN * 4);
        const sVy = Math.floor(hS * 4);
        const wVy = Math.floor(hW * 4);
        const eVy = Math.floor(hE * 4);
        const minNeighborVy = Math.min(nVy, sVy, wVy, eVy);
        const maxNeighborVy = Math.max(nVy, sVy, wVy, eVy);

        // On steep wild_footpath switchbacks, bridge >2-voxel vertical jumps into walkable 1-voxel stepping-stone treads!
        let forceSteppingStone = false;
        if (roadQuery && !roadQuery.isBridge && roadQuery.roadTier === ROAD_TIERS.WILD_FOOTPATH) {
          if (maxNeighborVy - topVy >= 2) {
            topVy = Math.min(maxSy, topVy + 1);
            forceSteppingStone = true;
          } else if (topVy - minNeighborVy >= 3) {
            topVy = Math.max(1, minNeighborVy + 2);
            forceSteppingStone = true;
          }
        }

        const isContinentBoundary = Math.abs(wvx) >= 5624 || Math.abs(wvz) >= 5624;
        const seamSafeStartVy = Math.max(0, Math.min(topVy - 5, minNeighborVy - 4));
        const startVy = isContinentBoundary ? 0 : (seamSafeStartVy & ~3);

        const dropSteps = topVy - minNeighborVy;
        const isOceanWater = macroZoneCode === 6 && Math.abs(waterY - SEA_LEVEL_Y) < 0.25;
        let underWater = !isLava && (height < waterY - 0.06);
        const waterVy = Math.floor(waterY * 4);

        const strataShift = Math.sin(wvx * 0.031 + wvz * 0.027) * 1.35;
        const isSnowpackSlope = !underWater && !isLava && !roadQuery && snowCover > 0.36 && dropSteps <= 5 && macroZoneCode !== 5;
        const snowThicknessV = isSnowpackSlope ? clamp(Math.round(1 + snowCover * 2.6), 1, 4) : 0;
        const hasOrganicSoil =
          !underWater &&
          !isLava &&
          !isSnowpackSlope &&
          roadFactor <= 0.38 &&
          !roadQuery &&
          biomeCode !== 1 &&
          macroZoneCode !== 5 &&
          coastalCode !== 1 &&
          dropSteps <= 8;
        const soilThickness = hasOrganicSoil
          ? (1.35 + smoothLatticeNoise2D(wvx, wvz, 2, 619) * 1.95)
          : 0.0;

        const buriedLimitVy = isInteriorCol ? Math.min(topVy - 4, minNeighborVy - 1) : -1;
        let vy = startVy;
        if (buriedLimitVy >= startVy) {
          const buriedCol = macroZoneCode === 5 ? 0x1c1917 : macroZoneCode === 2 ? 0x785240 : 0x7c7163;
          for (let bvy = startVy; bvy <= buriedLimitVy; bvy++) {
            vData[colBaseIdx + (bvy << 12)] = buriedCol;
          }
          vy = buriedLimitVy + 1;
        }

        const baseMeadowCol = sampleOrganicMeadowColorFast(
          lx, lz, wvx, wvz,
          moisture, riverFactor, biomeCode,
          height, cliffiness, dropSteps, roadFactor
        );

        const localBedrockCol =
          (macroZoneCode === 5 || biomeCode === 1) ? sampleHexColumnarBasaltColor(wvx, topVy, wvz) :
          (macroZoneCode === 6 && coastalCode === 2) ? sampleSeaCliffStrataColor(wvx, topVy, wvz, waterVy) :
          samplePolychromeSedimentaryStrataColor(wvx, topVy, wvz, strataShift, false, waterVy, moisture, macroZoneCode, snowCover);

        const territoryHit = (!underWater && !isLava && hasChunkTerritoryInfluence && distOriginSq > 4225.0)
          ? this.querySettlementAndTerritoryAt(wx, wz)
          : null;
        const inUrbanGradedZone = Boolean(territoryHit && territoryHit.urbanWeight >= 0.24);

        // V17 Bilinear 6-Class Hydrological Micro-Landform Weights at (lx, lz)
        let hydroWfW = 0.0;
        let hydroCobbleW = 0.0;
        let hydroFloodW = 0.0;
        let hydroDeltaW = 0.0;
        let hydroReefW = 0.0;
        let hydroCirqueW = 0.0;
        let hydroDominantCode = 0; // 1:wf, 2:cobble, 3:floodplain, 4:delta, 5:reef, 6:cirque
        let hydroSeaStackBoostVy = 0;

        if (chunkHasHydroMicro && !isLava && distOriginSq > 2025.0 && !inUrbanGradedZone) {
          const hgx = lx >> 3;
          const hgz = lz >> 3;
          const hsx = SMOOTH_8[lx & 7];
          const hsz = SMOOTH_8[lz & 7];
          const h00 = hgz * 9 + hgx;
          const h10 = h00 + 1;
          const h01 = h00 + 9;
          const h11 = h01 + 1;
          const bilerp81 = (arr) => {
            const a = arr[h00] + (arr[h10] - arr[h00]) * hsx;
            const b = arr[h01] + (arr[h11] - arr[h01]) * hsx;
            return a + (b - a) * hsz;
          };
          hydroWfW = bilerp81(SCRATCH_HYDRO_WF_81);
          hydroCobbleW = bilerp81(SCRATCH_HYDRO_COBBLE_81);
          hydroFloodW = bilerp81(SCRATCH_HYDRO_FLOOD_81);
          hydroDeltaW = bilerp81(SCRATCH_HYDRO_DELTA_81);
          hydroReefW = bilerp81(SCRATCH_HYDRO_REEF_81);
          hydroCirqueW = bilerp81(SCRATCH_HYDRO_CIRQUE_81);

          if (hydroDeltaW >= 0.22 && hydroDeltaW >= hydroReefW) {
            hydroDominantCode = 4;
          } else if (hydroReefW >= 0.24) {
            hydroDominantCode = 5;
          } else if (hydroWfW >= 0.24) {
            hydroDominantCode = 1;
          } else if (hydroCirqueW >= 0.28) {
            hydroDominantCode = 6;
          } else if (hydroCobbleW >= 0.20) {
            hydroDominantCode = 2;
          } else if (hydroFloodW >= 0.20) {
            hydroDominantCode = 3;
          }

          // Micro-relief elevation coupling (strictly outside roads, bridges & exclusions)
          if (!roadQuery && !hasBridge && roadFactor < 0.16) {
            if (hydroDominantCode === 4 && height >= SEA_LEVEL_Y - 0.30 && height <= SEA_LEVEL_Y + 0.22) {
              // Emergent braided estuary sandbar spits rising +1..2 voxels out of tidal delta shallows
              const braidN = smoothLatticeNoise2D(wvx, wvz, 2, 1511);
              const spitWave = Math.sin(wvx * 0.14 - wvz * 0.09 + braidN * 3.1);
              if (spitWave > 0.36 && hydroDeltaW > 0.42) {
                const liftVy = clamp(Math.floor(SEA_LEVEL_Y * 4) + (spitWave > 0.72 ? 2 : 1), topVy, maxSy - 2);
                if (liftVy > topVy) {
                  topVy = liftVy;
                  if ((topVy + 1) * TERRAIN_VOXEL_SIZE >= waterY + 0.02) underWater = false;
                }
              }
            } else if (hydroDominantCode === 5 && chunkHasSeaStackReef && height >= SEA_LEVEL_Y - 2.1 && height <= SEA_LEVEL_Y + 2.4) {
              // Dramatic wave-cut sea-stack reef rock pillars & intertidal reef benches
              const stackCellX = Math.floor(wvx / 14);
              const stackCellZ = Math.floor(wvz / 14);
              const stackH = hash3i(stackCellX, 271, stackCellZ);
              if ((stackH % 5) === 0 && hydroReefW >= 0.44 && !this.isInsideExclusionZone(wx, wz, 1.6)) {
                const centerVx = stackCellX * 14 + 4 + (stackH & 5);
                const centerVz = stackCellZ * 14 + 4 + ((stackH >>> 4) & 5);
                const rBase = 2.1 + (((stackH >>> 8) & 7) / 7.0) * 1.6;
                const dStack = Math.hypot(wvx - centerVx, wvz - centerVz) + (smoothLatticeNoise2D(wvx, wvz, 1, 1523) - 0.5) * 0.75;
                if (dStack <= rBase) {
                  const prof = 1.0 - (dStack / rBase) * (dStack / rBase);
                  const stackPeakAboveSea = 6 + ((stackH >>> 12) % 11); // +1.5m .. +4.0m above sea level
                  const targetStackVy = clamp(Math.floor(SEA_LEVEL_Y * 4) + Math.round(stackPeakAboveSea * prof), topVy, maxSy - 3);
                  if (targetStackVy > topVy) {
                    hydroSeaStackBoostVy = targetStackVy - topVy;
                    topVy = targetStackVy;
                    if ((topVy + 1) * TERRAIN_VOXEL_SIZE >= waterY + 0.02) underWater = false;
                  }
                }
              }
            } else if (hydroDominantCode === 1 && chunkHasWaterfallTerrace && !underWater && dropSteps >= 1 && dropSteps <= 6) {
              // Stepped wet basalt waterfall cascade terrace shelves (2-voxel crisp basalt step quantization)
              if (hydroWfW >= 0.45 && (topVy & 1) === 1 && topVy + 1 <= maxSy - 2 && maxNeighborVy >= topVy + 1) {
                topVy += 1;
              }
            }
          }
        }

        let roadVoxelSpec = null;
        if (!underWater && !isLava && roadQuery && !roadQuery.isBridge) {
          roadVoxelSpec = sampleFourTierGeodesicRoadVoxel(
            wx, wz, wvx, wvz, roadQuery, baseMeadowCol,
            distOriginSq > 4225.0 ? localBedrockCol : 0
          );
          if (roadVoxelSpec.depressRut && topVy > minNeighborVy && topVy > waterVy + 2) {
            topVy -= 1;
          }
        }

        // V18 Labyrinth Surface Entrance Micro-Landform Collar & Skylight Parapet Plinth Socket
        let hitLabyrinthEnt = null;
        let labMetric = 0.0;
        let labAng = 0.0;
        let labStairW = 0.0;
        if (hasChunkLabyrinthEntrance && !isLava) {
          for (let ei = 0; ei < activeLabyrinthEntrances.length; ei++) {
            const cand = activeLabyrinthEntrances[ei];
            const ev = evalLabyrinthEntranceMetricLocal(wx, wz, cand);
            if (ev.dMetric <= cand.rimRadiusM + 1.5) {
              hitLabyrinthEnt = cand;
              labMetric = ev.dMetric;
              labAng = ev.ang;
              labStairW = ev.stairW;
              break;
            }
          }
          if (hitLabyrinthEnt !== null) {
            const parapetRingDelta = Math.abs(labMetric - (hitLabyrinthEnt.skylightShaftRadiusM + 0.14));
            if (parapetRingDelta <= 0.38 && labStairW < 0.38) {
              const isOctPier = Math.abs(Math.sin(labAng * 4.0)) > 0.90;
              const ruinBroken = (hash3i(wvx >> 1, 79, wvz >> 1) % 5) === 0;
              const boostVy = isOctPier ? (ruinBroken ? 2 : 3) : (ruinBroken ? 1 : 2);
              topVy = Math.min(maxSy - 2, topVy + boostVy);
            }
            if (painter.geologyStats) painter.geologyStats.labyrinthCollarCols++;
          }
        }

        // V18 Roadside Dry-Stone Retaining Curbs & Low Shoulder Walls along Sloped Road Cuts
        let isRoadRetainingShoulder = false;
        let roadRetainingAlongU = 0.0;
        let roadRetainingMinVy = maxSy;
        const effShoulderRq = !hitLabyrinthEnt && !underWater && !isLava && !hasBridge && !inUrbanGradedZone
          ? (roadShoulderQuery || (roadQuery && !roadQuery.isBridge ? roadQuery : null))
          : null;
        if (effShoulderRq !== null) {
          const nearTier = effShoulderRq.roadTier || effShoulderRq.nearestRoadTier;
          if (
            nearTier === ROAD_TIERS.IMPERIAL_HIGHWAY ||
            nearTier === ROAD_TIERS.WAGON_ROAD ||
            nearTier === ROAD_TIERS.COUNTRY_LANE
          ) {
            const hw = Math.max(0.8, (effShoulderRq.fullWidth || effShoulderRq.width || 2.8) * 0.5);
            const absLat = Math.abs(effShoulderRq.lateralOffsetM || 0);
            const outerShoulderMax = hw + (nearTier === ROAD_TIERS.IMPERIAL_HIGHWAY ? 0.62 : 0.50);
            if (absLat >= hw - 0.08 && absLat <= outerShoulderMax) {
              const roadDeckVy = clamp(Math.floor(effShoulderRq.targetElevation * 4), 1, maxSy - 3);
              const crossReliefVy = maxNeighborVy - minNeighborVy;
              const elevDiffVy = topVy - roadDeckVy;
              if ((crossReliefVy >= 2 || Math.abs(elevDiffVy) >= 2 || cliffiness >= 0.26) && !this.isInsideExclusionZone(wx, wz, 0.25)) {
                isRoadRetainingShoulder = true;
                const rtx = effShoulderRq.tangent?.x ?? 0.0;
                const rtz = effShoulderRq.tangent?.z ?? 1.0;
                roadRetainingAlongU = wx * rtx + wz * rtz;
                const scupIdx = Math.floor(roadRetainingAlongU * 1.35);
                const isDrainScupper = (Math.abs(scupIdx) % 8) === 0 && Math.abs(roadRetainingAlongU * 1.35 - scupIdx) < 0.26;
                if (topVy <= roadDeckVy) {
                  const parapetLift = (!isDrainScupper && (crossReliefVy >= 3 || roadDeckVy - minNeighborVy >= 3) && absLat <= hw + 0.36) ? 1 : 0;
                  topVy = clamp(Math.max(topVy, roadDeckVy + parapetLift), 1, maxSy - 2);
                  roadRetainingMinVy = Math.max(startVy, Math.min(minNeighborVy, roadDeckVy) - 2);
                } else {
                  roadRetainingMinVy = Math.max(startVy, roadDeckVy - 1);
                }
                if (vy > roadRetainingMinVy) vy = roadRetainingMinVy;
                if (painter.geologyStats) painter.geologyStats.roadsideRetainingCols++;
              }
            }
          }
        }

        if (dropSteps >= 3 && painter.geologyStats) {
          painter.geologyStats.sedimentaryCliffCols++;
        }

        let topSurfaceCol = 0;
        let topMatFlag = MAT_MATTE;

        for (; vy <= topVy; vy++) {
          let col;
          let matFlag = MAT_MATTE;
          const depthFromTop = topVy - vy;

          if (vy === topVy) {
            if (isLava) {
              col = 0x18181b;
            } else if (underWater) {
              const bedN = smoothLatticeNoise2D(wvx, wvz, 1, 709);
              if (isOceanWater) {
                const depthM = waterY - height;
                if (depthM < 0.32) {
                  // Breaking white surf foam band along ocean beach & reef shoreline!
                  const foamWave = Math.sin(wvx * 0.24 + wvz * 0.19 + bedN * 4.2);
                  col = foamWave > -0.15
                    ? SURF_WHITE_FOAM_PALETTE[hash3i(wvx, 17, wvz) & 3]
                    : WET_TIDAL_SAND_PALETTE[hash3i(wvx, 23, wvz) & 3];
                } else if (coastalCode === 3 || (coastalCode === 2 && depthM < 2.2)) {
                  col = COASTAL_REEF_PALETTE[hash3i(wvx >> 1, 31, wvz >> 1) & 3];
                } else if (depthM < 2.4) {
                  col = lerpRgbHex(0x8c7b58, 0x4f6d6a, clamp(depthM / 2.4, 0, 1));
                } else {
                  col = lerpRgbHex(DEEP_SEABED_PALETTE[0], DEEP_SEABED_PALETTE[3], bedN);
                }
              } else {
                // Clear inland lake & river pebble/cobble bed
                col = lerpRgbHex(0x3f4a45, 0x66685e, bedN);
              }
            } else if (roadVoxelSpec) {
              col = forceSteppingStone ? 0x7c7e74 : roadVoxelSpec.col;
              if (roadVoxelSpec.allowGrassTuft && !forceSteppingStone) {
                SCRATCH_MEADOW_COL_64[colBaseIdx] = col;
                SCRATCH_MEADOW_TOPVY_64[colBaseIdx] = topVy;
              }
            } else if (roadFactor > 0.38) {
              col = sampleIrregularCobbleColor(wvx, wvz, roadFactor, distOriginSq > 4225.0 ? localBedrockCol : 0);
            } else if (macroZoneCode === 5 || biomeCode === 1) {
              // Active volcano hexagonal columnar basalt steps & ash-dusted scoria slopes
              const ashN = smoothLatticeNoise2D(wvx, wvz, 2, 743);
              col = (cliffiness > 0.38 || dropSteps >= 2 || ashN < 0.48)
                ? sampleHexColumnarBasaltColor(wvx, vy, wvz)
                : VOLCANO_ASH_SCORIA_PALETTE[hash3i(wvx >> 1, 0, wvz >> 1) & 3];
            } else if (isOceanWater || (macroZoneCode === 6 && coastalCode === 1 && height < SEA_LEVEL_Y + 3.2)) {
              // Ocean coastal golden fine sandy beach + intertidal wet sand + breaking surf foam rim
              const aboveSea = height - SEA_LEVEL_Y;
              const sandN = smoothLatticeNoise2D(wvx, wvz, 2, 761);
              if (aboveSea < 0.14 && Math.sin(wvx * 0.22 - wvz * 0.18 + sandN * 3.8) > 0.15) {
                col = SURF_WHITE_FOAM_PALETTE[hash3i(wvx, 19, wvz) & 3];
              } else if (aboveSea < 0.42) {
                col = lerpRgbHex(WET_TIDAL_SAND_PALETTE[0], WET_TIDAL_SAND_PALETTE[2], sandN);
              } else {
                col = lerpRgbHex(GOLDEN_BEACH_SAND_PALETTE[0], GOLDEN_BEACH_SAND_PALETTE[1], sandN);
                if ((hash3i(wvx, 43, wvz) % 29) === 0) col = 0xf2e4c9;
              }
            } else if (macroZoneCode === 4 || snowCover > 0.36) {
              // Permanent snow mountain: deep snowpack, frost-jointed granite arete ridges & glacial blue-ice outcrops
              const iceN = smoothLatticeNoise2D(wvx, wvz, 2, 787);
              if (dropSteps >= 4 || cliffiness > 0.64) {
                if (height >= PERMANENT_SNOWLINE_Y + 3.0 && iceN > 0.72) {
                  col = GLACIAL_BLUE_ICE_PALETTE[hash3i(wvx >> 1, vy >> 1, wvz >> 1) & 3];
                } else {
                  col = samplePolychromeSedimentaryStrataColor(wvx, vy, wvz, strataShift, false, waterVy, moisture, 4, snowCover);
                }
              } else if (height >= PERMANENT_SNOWLINE_Y + 4.0 && iceN > 0.80 && cliffiness > 0.34) {
                col = lerpRgbHex(ALPINE_SNOWPACK_PALETTE[2], GLACIAL_BLUE_ICE_PALETTE[0], 0.65);
              } else {
                const snowIdx = clamp(Math.floor(iceN * 3.99), 0, 3);
                col = ALPINE_SNOWPACK_PALETTE[snowIdx];
              }
            } else if (macroZoneCode === 2) {
              // High Plateau: stepped red-ochre/dolomite escarpment cliffs & golden-emerald highland steppe meadow
              if (dropSteps >= 4 || (cliffiness > 0.56 && dropSteps >= 2)) {
                col = samplePlateauEscarpmentColor(wvx, vy, wvz);
              } else {
                const steppeWave = smoothLatticeNoise2D(wvx, wvz, 3, 811);
                const goldenSteppe = lerpRgbHex(0x78854c, 0x949156, steppeWave);
                col = lerpRgbHex(baseMeadowCol, goldenSteppe, 0.54);
                SCRATCH_MEADOW_COL_64[colBaseIdx] = col;
                SCRATCH_MEADOW_TOPVY_64[colBaseIdx] = topVy;
              }
            } else if (macroZoneCode === 3 && (dropSteps >= 3 || cliffiness > 0.54)) {
              // Alpine Mountain: polychrome slate/limestone/sandstone strata with subtle metallic mineral ore glints
              const oreHash = hash3i(wvx, vy, wvz);
              if ((oreHash % 53) === 0) {
                col = 0x5d8a7e;
                matFlag = MAT_METAL;
              } else {
                col = samplePolychromeSedimentaryStrataColor(wvx, vy, wvz, strataShift, false, waterVy, moisture, 3, snowCover);
              }
            } else if ((macroZoneCode === 7 || macroZoneCode === 8 || riverFactor > 0.36) && (height - waterY) < 0.58 && distOriginSq > 2500.0) {
              // Inland lake & river shingle/cobble & reed-silt shore
              const shoreN = smoothLatticeNoise2D(wvx, wvz, 1, 823);
              if (shoreN > 0.42) {
                col = SHORE_COBBLE_SHINGLE_PALETTE[hash3i(wvx, 13, wvz) & 3];
              } else {
                col = lerpRgbHex(0x4b6142, baseMeadowCol, 0.55);
                SCRATCH_MEADOW_COL_64[colBaseIdx] = col;
                SCRATCH_MEADOW_TOPVY_64[colBaseIdx] = topVy;
              }
            } else if (cliffiness > 0.64 && dropSteps >= 8) {
              const cragNoise = smoothLatticeNoise2D(wvx, wvz, 1, 733);
              const rockCap = macroZoneCode === 6
                ? sampleSeaCliffStrataColor(wvx, vy, wvz, waterVy)
                : sampleLimestoneCliffColor(wvx, vy, wvz, strataShift, false, waterVy, moisture);
              const mossCap = lerpRgbHex(0x476845, 0x56784f, cragNoise);
              col = lerpRgbHex(mossCap, rockCap, smoothstep01(0.58, 0.88, cragNoise));
            } else {
              col = baseMeadowCol;
              if (macroZoneCode === 0) {
                // Fertile alluvial plain warm sunlit wheat-pasture enrichment
                const wheatSwell = smoothLatticeNoise2D(wvx, wvz, 3, 839);
                col = lerpRgbHex(col, 0x6d8c52, wheatSwell * 0.28);
              }
              SCRATCH_MEADOW_COL_64[colBaseIdx] = col;
              SCRATCH_MEADOW_TOPVY_64[colBaseIdx] = topVy;
            }

            // V17 6-Class Hydrological Micro-Landform 0.25m Surface & Sub-Feature Coupling
            if (
              hydroDominantCode !== 0 &&
              !isLava &&
              !roadVoxelSpec &&
              roadFactor <= 0.35 &&
              !inUrbanGradedZone
            ) {
              const effTopM = (topVy + 1) * TERRAIN_VOXEL_SIZE;
              const relWaterM = effTopM - waterY;
              const hFine = hash3i(wvx, 311, wvz);
              const nHydroA = smoothLatticeNoise2D(wvx, wvz, 1, 1543);
              const nHydroB = smoothLatticeNoise2D(wvx, wvz, 2, 1559);

              if (hydroDominantCode === 1) {
                // 1) upstream_waterfall_terrace: Deep glistening wet basalt terrace, lush emerald moss & white splash gravel rim
                const mixW = smoothstep01(0.20, 0.62, hydroWfW);
                let wfCol;
                if (Math.abs(relWaterM) <= 0.36 && (nHydroA > 0.42 || (hFine % 5) === 0)) {
                  wfCol = HYDRO_WF_SPRAY_GRAVEL_PALETTE[hFine & 3];
                  SCRATCH_MEADOW_COL_64[colBaseIdx] = 0;
                  SCRATCH_MEADOW_TOPVY_64[colBaseIdx] = -1;
                } else if (relWaterM > 0.12 && dropSteps <= 2 && nHydroB > 0.34) {
                  wfCol = lerpRgbHex(
                    HYDRO_WF_MOSS_LEDGE_PALETTE[hFine & 3],
                    HYDRO_WF_WET_BASALT_PALETTE[(hFine >>> 2) & 3],
                    0.24
                  );
                  SCRATCH_MEADOW_COL_64[colBaseIdx] = wfCol;
                  SCRATCH_MEADOW_TOPVY_64[colBaseIdx] = topVy;
                } else {
                  wfCol = HYDRO_WF_WET_BASALT_PALETTE[hFine & 3];
                  SCRATCH_MEADOW_COL_64[colBaseIdx] = 0;
                  SCRATCH_MEADOW_TOPVY_64[colBaseIdx] = -1;
                }
                col = lerpRgbHex(col, wfCol, mixW);
                if (SCRATCH_MEADOW_TOPVY_64[colBaseIdx] >= 0) SCRATCH_MEADOW_COL_64[colBaseIdx] = col;
                painter.hydrologyStats.upstream_waterfall_terrace++;
              } else if (hydroDominantCode === 2) {
                // 2) meander_cobble_shoal: Multi-tone rounded river cobbles & shallow sandy gravel point-bars
                if (!underWater || relWaterM >= -0.65) {
                  const mixW = smoothstep01(0.18, 0.56, hydroCobbleW);
                  const barSorting = nHydroB * 0.62 + nHydroA * 0.38;
                  const cobbleCellH = hash3i((wvx + (wvz & 1)) >> 1, 337, wvz >> 1);
                  let shoalCol;
                  if (barSorting > 0.52) {
                    shoalCol = HYDRO_SHOAL_COBBLE_PALETTE[(cobbleCellH ^ (hFine & 1)) & 7];
                    if (relWaterM < 0.18) shoalCol = scaleRgbHex(shoalCol, 0.80);
                  } else {
                    shoalCol = lerpRgbHex(
                      HYDRO_SHOAL_SAND_GRAVEL_PALETTE[hFine & 3],
                      HYDRO_SHOAL_COBBLE_PALETTE[cobbleCellH & 7],
                      0.35
                    );
                  }
                  col = lerpRgbHex(col, shoalCol, mixW);
                  if (relWaterM >= 0.12 && barSorting < 0.44) {
                    // Inner sandy-silt swales allow riparian reeds & hardy cobble-bar shrubs
                    SCRATCH_MEADOW_COL_64[colBaseIdx] = col;
                    SCRATCH_MEADOW_TOPVY_64[colBaseIdx] = topVy;
                  } else {
                    SCRATCH_MEADOW_COL_64[colBaseIdx] = 0;
                    SCRATCH_MEADOW_TOPVY_64[colBaseIdx] = -1;
                  }
                  painter.hydrologyStats.meander_cobble_shoal++;
                }
              } else if (hydroDominantCode === 3) {
                // 3) alluvial_floodplain_terrace: Fertile dark-brown alluvial silt-loam & tender green floodplain meadow
                if (!underWater && dropSteps <= 3) {
                  const mixW = smoothstep01(0.18, 0.58, hydroFloodW);
                  const swaleSignal = nHydroB * 0.58 + (1.0 - nHydroA) * 0.42;
                  let fpCol;
                  if (swaleSignal > 0.68 || relWaterM < 0.26) {
                    fpCol = lerpRgbHex(
                      HYDRO_FLOODPLAIN_LOAM_PALETTE[hFine & 3],
                      HYDRO_FLOODPLAIN_MEADOW_PALETTE[(hFine >>> 2) & 3],
                      0.38
                    );
                  } else {
                    fpCol = lerpRgbHex(
                      HYDRO_FLOODPLAIN_MEADOW_PALETTE[hFine & 3],
                      HYDRO_FLOODPLAIN_MEADOW_PALETTE[(hFine + 1) & 3],
                      nHydroA
                    );
                  }
                  col = lerpRgbHex(col, fpCol, mixW);
                  SCRATCH_MEADOW_COL_64[colBaseIdx] = col;
                  SCRATCH_MEADOW_TOPVY_64[colBaseIdx] = topVy;
                  painter.hydrologyStats.alluvial_floodplain_terrace++;
                }
              } else if (hydroDominantCode === 4) {
                // 4) estuary_sandbar_delta: Tidal ripple golden sandbars & pearlescent shell-sand bands
                const aboveSeaM = effTopM - SEA_LEVEL_Y;
                if (aboveSeaM >= -0.55 && aboveSeaM <= 2.4) {
                  const mixW = smoothstep01(0.20, 0.58, hydroDeltaW);
                  const rippleWave = Math.sin(wvx * 0.34 + wvz * 0.25 + nHydroB * 2.8);
                  let deltaCol;
                  if (aboveSeaM >= 0.04 && aboveSeaM <= 0.48 && rippleWave > 0.56) {
                    deltaCol = HYDRO_DELTA_SHELL_SAND_PALETTE[hFine & 3];
                  } else if (aboveSeaM < 0.16 || rippleWave < -0.22) {
                    deltaCol = HYDRO_DELTA_DAMP_SILT_PALETTE[hFine & 3];
                  } else if (aboveSeaM > 0.85 && nHydroB > 0.54) {
                    deltaCol = lerpRgbHex(HYDRO_DELTA_RIPPLE_SAND_PALETTE[0], 0x6b824a, 0.62);
                  } else {
                    deltaCol = HYDRO_DELTA_RIPPLE_SAND_PALETTE[hFine & 3];
                  }
                  col = lerpRgbHex(col, deltaCol, mixW);
                  if (aboveSeaM >= 0.14) {
                    SCRATCH_MEADOW_COL_64[colBaseIdx] = col;
                    SCRATCH_MEADOW_TOPVY_64[colBaseIdx] = topVy;
                  } else {
                    SCRATCH_MEADOW_COL_64[colBaseIdx] = 0;
                    SCRATCH_MEADOW_TOPVY_64[colBaseIdx] = -1;
                  }
                  painter.hydrologyStats.estuary_sandbar_delta++;
                }
              } else if (hydroDominantCode === 5) {
                // 5) coastal_sea_stack_reef_bay: Wave-cut sea-stack rock pillars & intertidal seaweed/barnacle boulder beach
                const aboveSeaM = effTopM - SEA_LEVEL_Y;
                const mixW = hydroSeaStackBoostVy > 0 ? 0.96 : smoothstep01(0.22, 0.60, hydroReefW);
                let reefCol;
                if (hydroSeaStackBoostVy > 0 && aboveSeaM > 0.85) {
                  reefCol = aboveSeaM > 2.2 && nHydroB > 0.58
                    ? lerpRgbHex(HYDRO_REEF_STACK_ROCK_PALETTE[hFine & 3], 0x506941, 0.42)
                    : HYDRO_REEF_STACK_ROCK_PALETTE[hFine & 3];
                  if (lx === (lx & ~0)) painter.hydrologyStats.seaStackPillars++;
                } else if (aboveSeaM >= -0.32 && aboveSeaM <= 0.55) {
                  if (nHydroA > 0.46) {
                    reefCol = HYDRO_INTERTIDAL_KELP_PALETTE[hFine & 3];
                  } else if (aboveSeaM > 0.05 && (hFine & 3) === 0) {
                    reefCol = HYDRO_BARNACLE_RIM_PALETTE[(hFine >>> 2) & 3];
                  } else {
                    reefCol = HYDRO_REEF_STACK_ROCK_PALETTE[hFine & 3];
                  }
                } else {
                  reefCol = HYDRO_REEF_STACK_ROCK_PALETTE[hFine & 3];
                }
                col = lerpRgbHex(col, reefCol, mixW);
                if (aboveSeaM <= 0.65 || hydroSeaStackBoostVy > 0) {
                  SCRATCH_MEADOW_COL_64[colBaseIdx] = 0;
                  SCRATCH_MEADOW_TOPVY_64[colBaseIdx] = -1;
                }
                painter.hydrologyStats.coastal_sea_stack_reef_bay++;
              } else if (hydroDominantCode === 6) {
                // 6) alpine_glacial_cirque_col: Glacial firn basin, wind-scoured moraine scree & snow-capped rock ridges
                const mixW = smoothstep01(0.24, 0.65, hydroCirqueW);
                let cirqueCol;
                if (dropSteps >= 4 || cliffiness > 0.52) {
                  // Snow-dusted wind-corniced rock ridge
                  cirqueCol = (nHydroA > 0.52 && dropSteps <= 6)
                    ? lerpRgbHex(ALPINE_ARETE_GRANITE_PALETTE[hFine & 3], ALPINE_SNOWPACK_PALETTE[0], 0.58)
                    : ALPINE_ARETE_GRANITE_PALETTE[hFine & 3];
                } else if (cliffiness > 0.26 || (nHydroB > 0.64 && nHydroA < 0.48)) {
                  // Wind-eroded angular glacial moraine scree apron
                  cirqueCol = HYDRO_MORAINE_SCREE_PALETTE[hFine & 3];
                } else {
                  // Compacted pale-blue glacial firn snow bowl with subtle blue-ice veins
                  cirqueCol = nHydroB < 0.20
                    ? lerpRgbHex(HYDRO_CIRQUE_FIRN_PALETTE[3], GLACIAL_BLUE_ICE_PALETTE[1], 0.45)
                    : HYDRO_CIRQUE_FIRN_PALETTE[hFine & 3];
                }
                col = lerpRgbHex(col, cirqueCol, mixW);
                painter.hydrologyStats.alpine_glacial_cirque_col++;
              }
            }

            // Connected Multi-Mineral Urban Interior Ground & Outward 25m~65m Polity/Neutral Territory Footprint
            if (territoryHit && !underWater && !isLava && dropSteps <= 5) {
              const uW = territoryHit.urbanWeight;
              const tW = territoryHit.territoryWeight;
              if (uW >= 0.32 && !(roadVoxelSpec && roadVoxelSpec.raiseCurb)) {
                const urbanRes = sampleConnectedUrbanInteriorGroundColor(
                  wx, wz, wvx, wvz, territoryHit.zone, localBedrockCol, roadFactor
                );
                const urbanCol = urbanRes.col;
                if (uW >= 0.82) {
                  col = roadVoxelSpec ? lerpRgbHex(roadVoxelSpec.col, urbanCol, 0.55) : urbanCol;
                } else {
                  const outRes = sampleOutwardTerritoryInfluenceGround(
                    wx, wz, wvx, wvz, territoryHit.zone, col, localBedrockCol, Math.max(tW, 0.55)
                  );
                  const mixU = smoothstep01(0.32, 0.82, uW);
                  col = lerpRgbHex(outRes.col, urbanCol, mixU);
                }
                if (urbanRes.allowMeadowFoliage && !roadVoxelSpec && roadFactor < 0.24) {
                  SCRATCH_MEADOW_COL_64[colBaseIdx] = col;
                  SCRATCH_MEADOW_TOPVY_64[colBaseIdx] = topVy;
                } else {
                  SCRATCH_MEADOW_COL_64[colBaseIdx] = 0;
                  SCRATCH_MEADOW_TOPVY_64[colBaseIdx] = -1;
                }
              } else if (tW > 0.05 && !roadVoxelSpec && roadFactor <= 0.38) {
                const outRes = sampleOutwardTerritoryInfluenceGround(
                  wx, wz, wvx, wvz, territoryHit.zone, col, localBedrockCol, tW
                );
                col = outRes.col;
                if (outRes.suppressGrass) {
                  SCRATCH_MEADOW_COL_64[colBaseIdx] = 0;
                  SCRATCH_MEADOW_TOPVY_64[colBaseIdx] = -1;
                } else if (SCRATCH_MEADOW_TOPVY_64[colBaseIdx] >= 0) {
                  SCRATCH_MEADOW_COL_64[colBaseIdx] = col;
                }
              }
            }

            // Hostile Faction Dark Corruption Ground Blending
            if (hostileInf > 0.16 && !underWater && !isLava && !roadVoxelSpec && roadFactor < 0.30) {
              const corr = applyHostileCorruptionSurface(col, wvx, wvz, hostileInf, hostileFacCode);
              col = corr.col;
              matFlag = corr.mat;
              if (matFlag === MAT_EMISSIVE) {
                SCRATCH_MEADOW_COL_64[colBaseIdx] = 0;
                SCRATCH_MEADOW_TOPVY_64[colBaseIdx] = -1;
              } else if (SCRATCH_MEADOW_TOPVY_64[colBaseIdx] >= 0) {
                SCRATCH_MEADOW_COL_64[colBaseIdx] = col;
              }
            }

            // V18 Surface Overrides: 12 Sunken Labyrinth Collars & Sloped Roadside Dry-Stone Retaining Shoulders
            if (hitLabyrinthEnt !== null) {
              const labVox = sampleLabyrinthEntranceMasonryVoxel(
                wvx, vy, wvz, labMetric, labAng, labStairW, 0, hitLabyrinthEnt, localBedrockCol, snowCover
              );
              if (labMetric <= hitLabyrinthEnt.rimRadiusM) {
                col = labVox.col;
                matFlag = labVox.mat;
                SCRATCH_MEADOW_COL_64[colBaseIdx] = 0;
                SCRATCH_MEADOW_TOPVY_64[colBaseIdx] = -1;
              } else {
                const rimFade = 1.0 - smoothstep01(hitLabyrinthEnt.rimRadiusM, hitLabyrinthEnt.rimRadiusM + 1.5, labMetric);
                col = lerpRgbHex(col, labVox.col, rimFade * 0.78);
                if (rimFade > 0.45) {
                  SCRATCH_MEADOW_COL_64[colBaseIdx] = 0;
                  SCRATCH_MEADOW_TOPVY_64[colBaseIdx] = -1;
                }
              }
            } else if (isRoadRetainingShoulder) {
              col = sampleDryStoneRetainingWallColor(wvx, vy, wvz, roadRetainingAlongU, true, localBedrockCol, moisture, snowCover);
              matFlag = MAT_MATTE;
              SCRATCH_MEADOW_COL_64[colBaseIdx] = 0;
              SCRATCH_MEADOW_TOPVY_64[colBaseIdx] = -1;
            }

            topSurfaceCol = col;
            topMatFlag = matFlag;
          } else if (hitLabyrinthEnt !== null && labMetric <= hitLabyrinthEnt.rimRadiusM + 0.5) {
            const labSub = sampleLabyrinthEntranceMasonryVoxel(
              wvx, vy, wvz, labMetric, labAng, labStairW, depthFromTop, hitLabyrinthEnt, localBedrockCol, snowCover
            );
            col = labSub.col;
            matFlag = labSub.mat;
          } else if (isRoadRetainingShoulder && vy >= roadRetainingMinVy) {
            col = sampleDryStoneRetainingWallColor(wvx, vy, wvz, roadRetainingAlongU, false, localBedrockCol, moisture, snowCover);
          } else if (hydroSeaStackBoostVy > 0 && depthFromTop <= hydroSeaStackBoostVy + 2) {
            const notchBand = vy <= waterVy + 3;
            col = notchBand
              ? lerpRgbHex(HYDRO_REEF_STACK_ROCK_PALETTE[(vy + wvx) & 3], HYDRO_INTERTIDAL_KELP_PALETTE[wvz & 3], 0.36)
              : sampleSeaCliffStrataColor(wvx, vy, wvz, waterVy);
          } else if (hydroDominantCode === 3 && depthFromTop <= 3 && vy > waterVy) {
            col = HYDRO_FLOODPLAIN_LOAM_PALETTE[(vy + (wvx >> 1)) & 3];
          } else if (macroZoneCode === 5 || biomeCode === 1) {
            col = sampleHexColumnarBasaltColor(wvx, vy, wvz);
          } else if (isSnowpackSlope && depthFromTop < snowThicknessV) {
            col = depthFromTop === snowThicknessV - 1 ? GLACIAL_BLUE_ICE_PALETTE[1] : ALPINE_SNOWPACK_PALETTE[2];
          } else if (macroZoneCode === 4 && (dropSteps >= 3 || cliffiness > 0.54)) {
            const iceSub = smoothLatticeNoise2D(wvx, wvz, 2, 787);
            col = (height >= PERMANENT_SNOWLINE_Y + 3.0 && iceSub > 0.76)
              ? GLACIAL_BLUE_ICE_PALETTE[(vy + (wvx & 1)) & 3]
              : samplePolychromeSedimentaryStrataColor(wvx, vy, wvz, strataShift, false, waterVy, moisture, 4, snowCover);
          } else if (macroZoneCode === 2 && (dropSteps >= 2 || cliffiness > 0.44)) {
            col = samplePolychromeSedimentaryStrataColor(wvx, vy, wvz, strataShift, false, waterVy, moisture, 2, snowCover);
          } else if (macroZoneCode === 6 && (coastalCode === 2 || dropSteps >= 3)) {
            col = sampleSeaCliffStrataColor(wvx, vy, wvz, waterVy);
          } else if (macroZoneCode === 6 && coastalCode === 1 && depthFromTop <= 3) {
            col = WET_TIDAL_SAND_PALETTE[(vy + wvx) & 3];
          } else if (macroZoneCode === 3 && (dropSteps >= 2 || cliffiness > 0.48)) {
            col = samplePolychromeSedimentaryStrataColor(wvx, vy, wvz, strataShift, false, waterVy, moisture, 3, snowCover);
          } else {
            if (hasOrganicSoil && depthFromTop <= soilThickness && vy > waterVy + 1 && dropSteps <= 3) {
              col = sampleOrganicSoilHorizonColor(wvx, vy, wvz, depthFromTop, soilThickness);
            } else {
              col = samplePolychromeSedimentaryStrataColor(wvx, vy, wvz, strataShift, vy <= waterVy + 2, waterVy, moisture, macroZoneCode, snowCover);
            }
          }

          vData[colBaseIdx + (vy << 12)] = matFlag === MAT_MATTE ? col : packFast(col, matFlag);
        }

        // Active Volcano Caldera & Lava Channel: Fill Glowing Emissive Magma Voxels + Cooled Obsidian Crust Rafts!
        if (isLava && lavaElevation > 0.5) {
          const lavaTopVy = clamp(Math.floor(lavaElevation * 4), topVy, maxSy);
          const flowN = smoothLatticeNoise2D(wvx, wvz, 2, 911);
          const crustN = smoothLatticeNoise2D(wvx, wvz, 1, 929);
          const isObsidianCrust = (flowN * 0.55 + crustN * 0.45) > 0.68;
          for (let lvy = topVy; lvy <= lavaTopVy; lvy++) {
            if (lvy === lavaTopVy && isObsidianCrust) {
              vData[colBaseIdx + (lvy << 12)] = COOLED_OBSIDIAN_CRUST_PALETTE[hash3i(wvx, lvy, wvz) & 3];
            } else {
              const magIdx = clamp(Math.floor((flowN * 0.65 + crustN * 0.35) * 3.99), 0, 3);
              vData[colBaseIdx + (lvy << 12)] = packFast(MOLTEN_MAGMA_EMISSIVE_PALETTE[magIdx], MAT_EMISSIVE);
            }
          }
          if (lavaTopVy > topVy) topVy = lavaTopVy;
        }

        if (startVy < painter.minWrittenY) painter.minWrittenY = startVy;
        if (topVy > painter.maxWrittenY) painter.maxWrittenY = topVy;

        // Raised +0.25m Dressed Granite Curbstone on Imperial Highways
        if (roadVoxelSpec && roadVoxelSpec.raiseCurb && topVy + 1 <= maxSy) {
          painter.setIfAirV(wvx, topVy + 1, wvz, roadVoxelSpec.col);
        }

        // Physical 3D Cross-River Bridge Deck & Parapets on Geodesic Road River Crossings
        if (roadQuery && roadQuery.isBridge && distOriginSq > 1600.0) {
          this._stampGeodesicRiverBridgeColumn(painter, wvx, wvz, wx, wz, roadQuery, topVy, maxSy);
        }

        // V17 Natural 1-Voxel Tumbled River Cobble Boulders & Glacial Moraine Scree Blocks (strictly outside roads/urban/exclusions)
        if (
          hydroDominantCode !== 0 &&
          !underWater &&
          !isLava &&
          !roadQuery &&
          !roadVoxelSpec &&
          roadFactor < 0.12 &&
          !inUrbanGradedZone &&
          topVy + 1 <= maxSy
        ) {
          const bHash = hash3i(wvx, 419, wvz);
          if (hydroDominantCode === 2 && hydroCobbleW > 0.42 && (bHash % 53) === 0 && !this.isInsideExclusionZone(wx, wz, 0.8)) {
            painter.setIfAirV(wvx, topVy + 1, wvz, HYDRO_SHOAL_COBBLE_PALETTE[(bHash >>> 4) & 7]);
          } else if (hydroDominantCode === 6 && hydroCirqueW > 0.45 && cliffiness > 0.22 && cliffiness < 0.52 && (bHash % 47) === 0 && !this.isInsideExclusionZone(wx, wz, 0.8)) {
            painter.setIfAirV(wvx, topVy + 1, wvz, HYDRO_MORAINE_SCREE_PALETTE[(bHash >>> 3) & 3]);
          }
        }

        // Calm Lakeshore & Riverbank 3D Micro-Voxel Reed / Cattail Stalks
        if (
          !underWater && !isLava && !roadQuery && roadFactor < 0.15 &&
          (macroZoneCode === 7 || (macroZoneCode === 8 && riverFactor > 0.45)) &&
          (height - waterY) >= 0.04 && (height - waterY) <= 0.36 &&
          cliffiness < 0.32 && distOriginSq > 2500.0
        ) {
          const reedH = hash3i(wvx, 193, wvz);
          if ((reedH % 23) === 0 && !this.isInsideExclusionZone(wx, wz, 0.5)) {
            const stalkLen = 2 + (reedH & 1);
            for (let rs = 1; rs <= stalkLen; rs++) {
              painter.setIfAirV(wvx, topVy + rs, wvz, rs === stalkLen && (reedH & 4) ? 0x5c3d22 : 0x4b6e3b);
            }
          }
        }

        if (!underWater && !hasBridge && !roadVoxelSpec && roadFactor >= 0.35 && roadFactor <= 0.44 && dropSteps >= 1 && dropSteps <= 3) {
          if ((hash3i(wvx, 83, wvz) % 6) === 0) {
            painter.setIfAirV(wvx, topVy + 1, wvz, COBBLE_CURB_PALETTE[hash3i(wvx, 3, wvz) & 3]);
          }
        }

        // V18 Moss-Capped Rock Shoulders, Alpine Snow-Cornice Ledges & Intermediate Sedimentary Shelves
        if (
          !underWater && !isLava && !roadVoxelSpec && !isRoadRetainingShoulder &&
          !(hitLabyrinthEnt && labMetric <= hitLabyrinthEnt.rimRadiusM - 0.5) &&
          roadFactor < 0.28 &&
          dropSteps >= 3 && biomeCode !== 1 && topMatFlag === MAT_MATTE &&
          macroZoneCode !== 5 && !(macroZoneCode === 6 && coastalCode === 2)
        ) {
          const isSnowLedge = macroZoneCode === 4 || snowCover >= 0.36 || height >= PERMANENT_SNOWLINE_Y - 0.5;
          const lipWave = smoothLatticeNoise2D(wvx, wvz, 1, 829);
          const edgeH = hash3i(wvx, 29, wvz);
          const hangLen = lipWave > 0.74 ? 2 : (lipWave > 0.32 ? 1 : 0);
          const makeVine = !isSnowLedge && moisture > 0.42 && macroZoneCode !== 2 && ((edgeH >>> 4) % 16) === 0;
          const vineLen = 3 + ((edgeH >>> 9) % 5);
          const lipBaseCol = topSurfaceCol || (isSnowLedge ? 0xeaf2fa : 0x537547);

          if ((hangLen > 0 || makeVine || dropSteps >= 9) && !this.isInsideExclusionZone(wx, wz, 0.2)) {
            if (nVy <= topVy - 3) this._decorateCliffFace(painter, wvx, wvz - 1, nVy, topVy, hangLen, lipBaseCol, makeVine, vineLen, isSnowLedge);
            if (sVy <= topVy - 3) this._decorateCliffFace(painter, wvx, wvz + 1, sVy, topVy, hangLen, lipBaseCol, makeVine, vineLen, isSnowLedge);
            if (wVy <= topVy - 3) this._decorateCliffFace(painter, wvx - 1, wvz, wVy, topVy, hangLen, lipBaseCol, makeVine, vineLen, isSnowLedge);
            if (eVy <= topVy - 3) this._decorateCliffFace(painter, wvx + 1, wvz, eVy, topVy, hangLen, lipBaseCol, makeVine, vineLen, isSnowLedge);
          }
        }
      }
    }

    // Carve concave recessed dark-basalt waterfall backing cliffs at (0,0) Mill Gorge
    this._carveWaterfallBasaltBacking(volume, painter);
  }

  _carveWaterfallBasaltBacking(volume, painter) {
    const falls = [
      { zWeir: -22.45, zPlunge: -20.10, yTop: 9.20, yBot: 5.60, bedY: 4.05, halfW: 3.24 },
      { zWeir: -12.70, zPlunge: -9.90,  yTop: 5.60, yBot: 2.00, bedY: 0.45, halfW: 3.48 },
    ];
    const vData = volume.data;
    const maxVy = volume.sy - 1;

    for (let f = 0; f < falls.length; f++) {
      const wf = falls[f];
      if (!painter.overlapsM(-5.4, wf.zWeir - 0.65, 5.4, wf.zPlunge + 0.35, 0.25)) continue;

      const bedVy = clamp(Math.floor(wf.bedY * 4), 1, maxVy);
      const topLimitVy = clamp(Math.floor((wf.yTop - 0.15) * 4), bedVy + 1, maxVy);

      for (let lz = 0; lz < 64; lz++) {
        const wvz = painter.vz0 + lz;
        const wz = (wvz + 0.5) * 0.25;
        if (wz < wf.zWeir - 0.50 || wz > wf.zPlunge + 0.25) continue;

        const riverCx = Math.sin(wz * 0.055) * 1.25;
        const zRow = lz << 6;

        for (let lx = 0; lx < 64; lx++) {
          const wvx = painter.vx0 + lx;
          const wx = (wvx + 0.5) * 0.25;
          const dxRiver = wx - riverCx;
          const absRiver = Math.abs(dxRiver);
          if (absRiver > wf.halfW) continue;

          const uNorm = clamp((dxRiver / wf.halfW) * 0.5 + 0.5, 0.0, 1.0);
          const edgeEnv = Math.sin(uNorm * Math.PI);
          const rockWave = (smoothLatticeNoise2D(wvx, wvz, 1, 941) - 0.5) * 0.28;
          const zRecessedWall = wf.zWeir + 0.12 - 0.38 * edgeEnv + rockWave;
          const colBase = zRow + lx;

          SCRATCH_MEADOW_COL_64[colBase] = 0;
          SCRATCH_MEADOW_TOPVY_64[colBase] = -1;

          for (let vy = bedVy - 2; vy <= topLimitVy + 2; vy++) {
            if (vy < 0 || vy > maxVy) continue;
            const wy = (vy + 0.5) * 0.25;
            const heightFrac = clamp((wy - wf.yBot) / Math.max(0.5, wf.yTop - wf.yBot), 0.0, 1.0);
            const undercutZ = zRecessedWall - Math.sin(heightFrac * Math.PI) * 0.32 * edgeEnv;

            const idx = colBase + (vy << 12);
            if (vy > bedVy && wz > undercutZ) {
              vData[idx] = 0;
            } else if (vData[idx] !== 0) {
              const streakH = hash3i(wvx, vy >> 2, wvz);
              const baseBasalt = WET_WATERFALL_BASALT_PALETTE[streakH & 3];
              const dampTint = edgeEnv < 0.25 ? lerpRgbHex(baseBasalt, 0x1d2d28, 0.35) : baseBasalt;
              vData[idx] = dampTint;
            }
          }
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
   * Pass 2: 16-Species 6D-Randomized Mixed Botanical Forest Stands (ProceduralBotanicalTrees3D)
   *         Single-Chunk 3-Generation Co-Occurrence (Mother Elder 16m~22m + Mature 8m~13m + Edge Sapling 3m~6m)
   *         + Slope-Grounded Mossy Fallen Nurse Logs & Annual-Ringed Hollow Ancient Stumps
   * ---------------------------------------------------------------------- */

  _buildBotanicalHabitatEnv(wx, wz, s, det, hostileInf) {
    const mz = det ? det.macroZone : (s.macroZone || 'rolling_hills');
    const coastalSub = det ? det.coastalSubType : 'inland';
    const isCoast =
      mz === MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST ||
      coastalSub === 'coastal_beach' ||
      coastalSub === 'sea_cliff' ||
      wz > 560.0;
    const isVolcano = mz === MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO;
    const isPlateau = mz === MACRO_GEOMORPHOLOGY_ZONES.HIGH_PLATEAU;
    const isSnow = mz === MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN;
    const isAlpine = mz === MACRO_GEOMORPHOLOGY_ZONES.ALPINE_MOUNTAIN;
    const isPlain = mz === MACRO_GEOMORPHOLOGY_ZONES.ALLUVIAL_PLAIN;
    const isSylvanEast =
      wx > 360.0 &&
      (mz === MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS ||
        mz === MACRO_GEOMORPHOLOGY_ZONES.INLAND_LAKE ||
        mz === MACRO_GEOMORPHOLOGY_ZONES.RIVER_NETWORK);

    const riverFac = clamp(
      s.riverFactor * 1.38 +
        (mz === MACRO_GEOMORPHOLOGY_ZONES.RIVER_NETWORK ? 0.78 : 0.0) +
        (mz === MACRO_GEOMORPHOLOGY_ZONES.INLAND_LAKE ? 0.84 : 0.0),
      0.0,
      1.0
    );
    const coastalFac =
      isCoast && s.height >= SEA_LEVEL_Y + 0.35 && s.height <= SEA_LEVEL_Y + 24.0
        ? clamp(1.0 - (s.height - SEA_LEVEL_Y) / 26.0, 0.38, 0.97)
        : 0.0;
    const volcanoFac = isVolcano ? 0.95 : 0.0;

    // Measure proximity to peaceful settlements & pastoral plains for fruit orchards and sakura/jacaranda groves
    let settlementFac = isPlain ? 0.44 : 0.10;
    const list = this._settlementExclusions;
    if (list && list.length > 0) {
      for (let i = 0; i < list.length; i++) {
        const dx = wx - list[i].x;
        const dz = wz - list[i].z;
        const d2 = dx * dx + dz * dz;
        if (d2 < 48400.0) {
          const nearF = 1.0 - Math.sqrt(d2) / 220.0;
          if (nearF > settlementFac) settlementFac = nearF;
        }
      }
    }

    const sacredWave = 0.5 + 0.5 * Math.sin(wx * 0.013 + wz * 0.017);
    const sacredFac = isSylvanEast
      ? clamp(0.56 + sacredWave * 0.42, 0.0, 1.0)
      : (sacredWave > 0.93 && !isSnow && !isVolcano && !isPlateau && hostileInf < 0.20 ? 0.38 : 0.0);

    // Normalize continental elevation (3.8m..56m) onto ProceduralBotanicalTrees3D's ecological band (3.8..15.6)
    let habitatElev;
    if (isCoast && s.height <= SEA_LEVEL_Y + 5.2) {
      habitatElev = clamp(4.0 + (s.height - SEA_LEVEL_Y) * 0.68, 3.8, 7.3);
    } else if (isCoast && s.height <= SEA_LEVEL_Y + 18.0) {
      habitatElev = clamp(5.6 + (s.height - (SEA_LEVEL_Y + 5.2)) * 0.38, 5.4, 10.6);
    } else if (isPlain || (!isSnow && !isAlpine && riverFac > 0.55 && s.height < 24.0)) {
      habitatElev = clamp(4.4 + (s.height - 4.5) * 0.24, 4.2, 7.6);
    } else if (mz === MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS) {
      habitatElev = clamp(5.2 + (s.height - 9.0) * 0.32, 5.0, 9.8);
    } else if (isPlateau) {
      habitatElev = clamp(6.8 + (s.height - 20.0) * 0.34, 6.5, 12.2);
    } else {
      habitatElev = clamp(8.6 + (s.height - 22.0) * 0.25, 8.3, 15.6);
    }

    const defaultTemp = isVolcano
      ? 0.92
      : isSnow
        ? 0.14
        : isAlpine
          ? 0.28
          : isCoast
            ? 0.66
            : isPlateau
              ? 0.68
              : 0.54;

    return {
      wx,
      wz,
      elevation: habitatElev,
      elevationM: s.height,
      moisture: clamp(s.moisture + (isSylvanEast ? 0.14 : isPlateau ? -0.18 : 0.0), 0.02, 0.98),
      temperature: det ? det.temperature : defaultTemp,
      slope: det ? det.slope : s.cliffiness,
      cliffiness: s.cliffiness,
      riverFactor: riverFac,
      riverProximity: riverFac,
      coastalFactor: coastalFac,
      coastalProximity: coastalFac,
      volcanicFactor: volcanoFac,
      volcanicHeat: volcanoFac,
      corruption: clamp(hostileInf, 0.0, 1.0),
      settlementFactor: clamp(settlementFac, 0.0, 1.0),
      settlementProximity: clamp(settlementFac, 0.0, 1.0),
      sacredGroveFactor: sacredFac,
      elvenSanctuaryProximity: sacredFac,
      snowCover: det ? det.snowCover : (s.snowCover || 0.0),
      isPlateau,
      plateauAffinity: isPlateau ? 0.90 : 0.0,
      isAlpine: isSnow || isAlpine,
      macroZone: mz,
      coastalSubType: coastalSub,
      hostileFactionId: det?.hostileFactionId || null,
      biome: s.biome,
    };
  }

  _pickWeightedSpeciesFromPool(pool, roll01) {
    let total = 0.0;
    for (let i = 0; i < pool.length; i++) total += pool[i][1];
    if (total <= 1e-6) return pool[0][0];
    let target = clamp(roll01, 0.0, 0.999999) * total;
    for (let i = 0; i < pool.length; i++) {
      target -= pool[i][1];
      if (target <= 0.0) return pool[i][0];
    }
    return pool[pool.length - 1][0];
  }

  _selectCausalMixedTreeSpecies(wx, wz, s, det, env, hostileInf, ageRole, motherSpeciesId, companionRoll, treeSeed) {
    const mz = env.macroZone;
    const factionId = det?.hostileFactionId || env.hostileFactionId;
    const speciesRoll = (((treeSeed >>> 3) ^ (treeSeed >>> 17)) & 0xffff) / 65536.0;
    const isElder = ageRole === 'mother_elder';

    // 1. Active Volcano Caldera & Basalt Slopes: Charred Deadwood mixed with Blighted & Scorched Cliff Pine
    if (mz === MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO) {
      return this._pickWeightedSpeciesFromPool(
        [
          [BOTANICAL_TREE_SPECIES_IDS.CHARRED_VOLCANIC_DEADWOOD, 0.76],
          [BOTANICAL_TREE_SPECIES_IDS.BLIGHTED_TWISTED_SWAMP, 0.14],
          [BOTANICAL_TREE_SPECIES_IDS.WINDSWEPT_CLIFF_PINE, 0.10],
        ],
        speciesRoll
      );
    }

    // 2. All 5 Hostile Corrupted Dark Domains: tailored corrupted & gnarled mixed stands
    if (hostileInf > 0.38) {
      if (factionId === HOSTILE_FACTIONS.CINDER_ABYSS_CULT) {
        return this._pickWeightedSpeciesFromPool(
          [
            [BOTANICAL_TREE_SPECIES_IDS.CHARRED_VOLCANIC_DEADWOOD, 0.58],
            [BOTANICAL_TREE_SPECIES_IDS.BLIGHTED_TWISTED_SWAMP, 0.28],
            [BOTANICAL_TREE_SPECIES_IDS.WINDSWEPT_CLIFF_PINE, 0.14],
          ],
          speciesRoll
        );
      }
      if (factionId === HOSTILE_FACTIONS.SUNKEN_BELL_SCOURGE || s.moisture > 0.62) {
        return this._pickWeightedSpeciesFromPool(
          [
            [BOTANICAL_TREE_SPECIES_IDS.BLIGHTED_TWISTED_SWAMP, 0.62],
            [BOTANICAL_TREE_SPECIES_IDS.WEEPING_RIVER_WILLOW, 0.20],
            [BOTANICAL_TREE_SPECIES_IDS.CHARRED_VOLCANIC_DEADWOOD, 0.18],
          ],
          speciesRoll
        );
      }
      if (factionId === HOSTILE_FACTIONS.FROSTBONE_TROLL_CLAN) {
        return this._pickWeightedSpeciesFromPool(
          [
            [BOTANICAL_TREE_SPECIES_IDS.ALPINE_BRISTLECONE_GNARLED, 0.36],
            [BOTANICAL_TREE_SPECIES_IDS.TOWERING_ALPINE_SPRUCE, 0.28],
            [BOTANICAL_TREE_SPECIES_IDS.SUBALPINE_LARCH, 0.20],
            [BOTANICAL_TREE_SPECIES_IDS.BLIGHTED_TWISTED_SWAMP, 0.16],
          ],
          speciesRoll
        );
      }
      if (factionId === HOSTILE_FACTIONS.REDFANG_ORC_LEGION) {
        return this._pickWeightedSpeciesFromPool(
          [
            [BOTANICAL_TREE_SPECIES_IDS.PLATEAU_FLAT_ACACIA, 0.36],
            [BOTANICAL_TREE_SPECIES_IDS.CHARRED_VOLCANIC_DEADWOOD, 0.28],
            [BOTANICAL_TREE_SPECIES_IDS.WINDSWEPT_CLIFF_PINE, 0.20],
            [BOTANICAL_TREE_SPECIES_IDS.BLIGHTED_TWISTED_SWAMP, 0.16],
          ],
          speciesRoll
        );
      }
      if (factionId === HOSTILE_FACTIONS.BLACKSAIL_PIRATE_FLEET) {
        return this._pickWeightedSpeciesFromPool(
          [
            [BOTANICAL_TREE_SPECIES_IDS.COASTAL_UMBRELLA_STONE_PINE, 0.34],
            [BOTANICAL_TREE_SPECIES_IDS.COASTAL_SALT_CYPRESS_PALM, 0.26],
            [BOTANICAL_TREE_SPECIES_IDS.BLIGHTED_TWISTED_SWAMP, 0.24],
            [BOTANICAL_TREE_SPECIES_IDS.WINDSWEPT_CLIFF_PINE, 0.16],
          ],
          speciesRoll
        );
      }
    }

    // 3. Southern Ocean Coast, Golden Beach Backshores & Sea-Cliff Headlands (#10, #15, #5 mixed!)
    if (mz === MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST || env.coastalFactor > 0.36) {
      const isSandyBackshore = det?.coastalSubType === 'coastal_beach' || s.height <= SEA_LEVEL_Y + 3.8;
      if (isSandyBackshore) {
        return this._pickWeightedSpeciesFromPool(
          [
            [BOTANICAL_TREE_SPECIES_IDS.COASTAL_SALT_CYPRESS_PALM, isElder ? 0.38 : 0.50],
            [BOTANICAL_TREE_SPECIES_IDS.COASTAL_UMBRELLA_STONE_PINE, isElder ? 0.48 : 0.34],
            [BOTANICAL_TREE_SPECIES_IDS.WINDSWEPT_CLIFF_PINE, 0.16],
          ],
          speciesRoll
        );
      }
      return this._pickWeightedSpeciesFromPool(
        [
          [BOTANICAL_TREE_SPECIES_IDS.COASTAL_UMBRELLA_STONE_PINE, 0.48],
          [BOTANICAL_TREE_SPECIES_IDS.WINDSWEPT_CLIFF_PINE, 0.28],
          [BOTANICAL_TREE_SPECIES_IDS.COASTAL_SALT_CYPRESS_PALM, 0.14],
          [BOTANICAL_TREE_SPECIES_IDS.ANCIENT_GNARLED_OAK, 0.10],
        ],
        speciesRoll
      );
    }

    // 4. Snowpeak Timberline & High Alpine Crags (#2 Spruce, #14 Larch, #16 Bristlecone, #5 Cliff Pine mixed!)
    if (
      mz === MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN ||
      mz === MACRO_GEOMORPHOLOGY_ZONES.ALPINE_MOUNTAIN ||
      s.height >= PERMANENT_SNOWLINE_Y - 4.5
    ) {
      const isHighCrag = s.cliffiness > 0.30 || s.height >= PERMANENT_SNOWLINE_Y - 1.5;
      if (isHighCrag) {
        return this._pickWeightedSpeciesFromPool(
          [
            [BOTANICAL_TREE_SPECIES_IDS.ALPINE_BRISTLECONE_GNARLED, 0.44],
            [BOTANICAL_TREE_SPECIES_IDS.SUBALPINE_LARCH, 0.24],
            [BOTANICAL_TREE_SPECIES_IDS.TOWERING_ALPINE_SPRUCE, 0.20],
            [BOTANICAL_TREE_SPECIES_IDS.WINDSWEPT_CLIFF_PINE, 0.12],
          ],
          speciesRoll
        );
      }
      return this._pickWeightedSpeciesFromPool(
        [
          [BOTANICAL_TREE_SPECIES_IDS.TOWERING_ALPINE_SPRUCE, 0.36],
          [BOTANICAL_TREE_SPECIES_IDS.SUBALPINE_LARCH, 0.32],
          [BOTANICAL_TREE_SPECIES_IDS.ALPINE_BRISTLECONE_GNARLED, 0.24],
          [BOTANICAL_TREE_SPECIES_IDS.SLENDER_SILVER_BIRCH, 0.08],
        ],
        speciesRoll
      );
    }

    // 5. Steep Inland Canyon & Crag Ledges
    if (s.cliffiness > 0.48) {
      return this._pickWeightedSpeciesFromPool(
        [
          [BOTANICAL_TREE_SPECIES_IDS.WINDSWEPT_CLIFF_PINE, 0.52],
          [BOTANICAL_TREE_SPECIES_IDS.ALPINE_BRISTLECONE_GNARLED, s.height > 18.0 ? 0.28 : 0.10],
          [BOTANICAL_TREE_SPECIES_IDS.SUBALPINE_LARCH, 0.18],
          [BOTANICAL_TREE_SPECIES_IDS.ANCIENT_GNARLED_OAK, 0.12],
        ],
        speciesRoll
      );
    }

    // 6. Western High Plateau Mesas & Escarpment Savannas
    if (mz === MACRO_GEOMORPHOLOGY_ZONES.HIGH_PLATEAU) {
      return this._pickWeightedSpeciesFromPool(
        [
          [BOTANICAL_TREE_SPECIES_IDS.PLATEAU_FLAT_ACACIA, 0.52],
          [BOTANICAL_TREE_SPECIES_IDS.WINDSWEPT_CLIFF_PINE, 0.22],
          [BOTANICAL_TREE_SPECIES_IDS.ALPINE_BRISTLECONE_GNARLED, 0.14],
          [BOTANICAL_TREE_SPECIES_IDS.ANCIENT_GNARLED_OAK, 0.12],
        ],
        speciesRoll
      );
    }

    // 7. Inland Lakeshores & Meandering Riparian Riverbanks
    if (
      mz === MACRO_GEOMORPHOLOGY_ZONES.INLAND_LAKE ||
      mz === MACRO_GEOMORPHOLOGY_ZONES.RIVER_NETWORK ||
      env.riverFactor > 0.64
    ) {
      return this._pickWeightedSpeciesFromPool(
        [
          [BOTANICAL_TREE_SPECIES_IDS.WEEPING_RIVER_WILLOW, 0.38],
          [BOTANICAL_TREE_SPECIES_IDS.SLENDER_SILVER_BIRCH, 0.22],
          [BOTANICAL_TREE_SPECIES_IDS.CRIMSON_AUTUMN_MAPLE, 0.16],
          [BOTANICAL_TREE_SPECIES_IDS.ANCIENT_GNARLED_OAK, 0.14],
          [BOTANICAL_TREE_SPECIES_IDS.BLOSSOM_SAKURA_JACARANDA, 0.10],
        ],
        speciesRoll
      );
    }

    // 8. Eastern Sacred Sylvan Sanctuary & Old-Growth Elven Heartwoods
    if (env.sacredGroveFactor > 0.46 && hostileInf < 0.22) {
      if (isElder && speciesRoll < 0.56) {
        return BOTANICAL_TREE_SPECIES_IDS.COLOSSAL_ELVEN_WORLD_BOUGH;
      }
      return this._pickWeightedSpeciesFromPool(
        [
          [BOTANICAL_TREE_SPECIES_IDS.COLOSSAL_ELVEN_WORLD_BOUGH, 0.26],
          [BOTANICAL_TREE_SPECIES_IDS.BLOSSOM_SAKURA_JACARANDA, 0.24],
          [BOTANICAL_TREE_SPECIES_IDS.ANCIENT_GNARLED_OAK, 0.20],
          [BOTANICAL_TREE_SPECIES_IDS.SLENDER_SILVER_BIRCH, 0.16],
          [BOTANICAL_TREE_SPECIES_IDS.CRIMSON_AUTUMN_MAPLE, 0.14],
        ],
        speciesRoll
      );
    }

    // 9. Peaceful Settlement Outskirts & Pastoral Alluvial Plains (Orchard Fruit + Sakura/Jacaranda + Broadleaf Elders)
    if (env.settlementFactor > 0.34 && hostileInf < 0.24) {
      if (isElder) {
        return this._pickWeightedSpeciesFromPool(
          [
            [BOTANICAL_TREE_SPECIES_IDS.ANCIENT_GNARLED_OAK, 0.44],
            [BOTANICAL_TREE_SPECIES_IDS.CRIMSON_AUTUMN_MAPLE, 0.24],
            [BOTANICAL_TREE_SPECIES_IDS.SLENDER_SILVER_BIRCH, 0.18],
            [BOTANICAL_TREE_SPECIES_IDS.BLOSSOM_SAKURA_JACARANDA, 0.14],
          ],
          speciesRoll
        );
      }
      return this._pickWeightedSpeciesFromPool(
        [
          [BOTANICAL_TREE_SPECIES_IDS.ORCHARD_FRUIT_BEARING, 0.34],
          [BOTANICAL_TREE_SPECIES_IDS.BLOSSOM_SAKURA_JACARANDA, 0.26],
          [BOTANICAL_TREE_SPECIES_IDS.ANCIENT_GNARLED_OAK, 0.16],
          [BOTANICAL_TREE_SPECIES_IDS.CRIMSON_AUTUMN_MAPLE, 0.14],
          [BOTANICAL_TREE_SPECIES_IDS.SLENDER_SILVER_BIRCH, 0.10],
        ],
        speciesRoll
      );
    }

    // 10. Temperate Mixed Woodlands & Rolling Hills: 36% family inheritance + 64% multi-species ecological stand mix
    if (motherSpeciesId && companionRoll < 0.36) {
      return motherSpeciesId;
    }
    return selectProceduralTreeSpeciesForSite(wx, wz, env, treeSeed);
  }

  _tryBuildSingleClusterTree(wx, wz, treeSeed, ageRole, motherSpeciesId, companionRoll) {
    // Keep inner (0,0) starter Mill Gorge radius < 36m reserved for curated hero framing
    if (wx * wx + wz * wz < 1296.0) return null;
    if (this.isInsideExclusionZone(wx, wz, 2.55) || this._isInsideMacroUrbanOrArenaCore(wx, wz)) return null;
    if (this.macroGraph.isBlockedByWall(wx, wz)) return null;

    const s = this.macroGraph.sampleMacro(wx, wz);
    if (
      s.isWater ||
      s.isOcean ||
      s.isLake ||
      s.isRiver ||
      s.isWaterfall ||
      s.isLava ||
      s.bridgeY !== null ||
      s.isFertileHomestead ||
      s.zoneTag === 'homestead_meadow_terrace'
    ) {
      return null;
    }
    if (s.roadFactor >= 0.14 || s.cliffiness > 0.75) return null;

    if (typeof this.macroGraph.queryRoadAt === 'function') {
      const rq = this.macroGraph.queryRoadAt(wx, wz);
      if (rq && (rq.onRoad || rq.nearShoulder || rq.isBridge)) return null;
    }

    const det = typeof this.macroGraph.getMacroLandformDetailAt === 'function'
      ? this.macroGraph.getMacroLandformDetailAt(wx, wz)
      : null;
    const hostileInf = det
      ? (det.hostileInfluence || 0.0)
      : (typeof this.macroGraph.getHostileAtmosphereInfluenceAt === 'function'
          ? this.macroGraph.getHostileAtmosphereInfluenceAt(wx, wz).influence
          : 0.0);

    const mz = det ? det.macroZone : (s.macroZone || 'rolling_hills');
    const snowCover = det ? (det.snowCover || 0.0) : (s.snowCover || 0.0);

    // Above 54m high permanent glacier peaks stay barren snow/ice; intertidal wet sand < 4.22m stays open beach
    if (mz === MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN && (s.height > 54.0 || snowCover > 0.90)) return null;
    if (mz === MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST && s.height < SEA_LEVEL_Y + 0.42) return null;

    const env = this._buildBotanicalHabitatEnv(wx, wz, s, det, hostileInf);
    const speciesId = this._selectCausalMixedTreeSpecies(
      wx,
      wz,
      s,
      det,
      env,
      hostileInf,
      ageRole,
      motherSpeciesId,
      companionRoll,
      treeSeed
    );

    // Clear 3-generation stratification within single 16m chunks:
    //   - mother_elder:     16.0m ~ 21.8m towering old-growth canopy anchor
    //   - mature_companion: 8.0m  ~ 13.0m mid-canopy mature trees
    //   - young_sapling:    3.0m  ~ 6.0m  forest-edge & understory saplings
    const sizeU = ((treeSeed >>> 8) & 0xffff) / 65535.0;
    let heightMultiplier;
    let scale;
    let minHeightM;
    let maxHeightM;
    let ageStage;
    if (ageRole === 'mother_elder') {
      heightMultiplier = 1.44 + sizeU * 0.50;
      scale = 1.30 + sizeU * 0.36;
      minHeightM = 16.15 + sizeU * 2.60;
      maxHeightM = 21.85;
      ageStage = 'ancient_elder';
    } else if (ageRole === 'young_sapling') {
      heightMultiplier = 0.62 + sizeU * 0.28;
      scale = 0.68 + sizeU * 0.24;
      minHeightM = 3.10 + sizeU * 1.45;
      maxHeightM = 5.90;
      ageStage = 'sapling';
    } else {
      heightMultiplier = 0.98 + sizeU * 0.44;
      scale = 1.06 + sizeU * 0.28;
      minHeightM = 8.20 + sizeU * 2.40;
      maxHeightM = 12.95;
      ageStage = 'mature';
    }

    // Per-tree individual foliage hue/warmth micro-shift so co-occurring trees never look identical
    const hueJitter = (((treeSeed >>> 16) & 0xff) / 255.0 - 0.5) * 22.0;
    const microAspectShift = Math.sin(wx * 0.039 + wz * 0.043) * 5.0;
    const hueShiftDeg = clamp(hueJitter + microAspectShift, -18.0, 18.0);

    const stampOptions = {
      speciesId,
      seed: treeSeed,
      voxelSize: TERRAIN_VOXEL_SIZE,
      heightMultiplier,
      scale,
      minHeightM,
      maxHeightM,
      ageStage,
      hueShiftDeg,
      elevation: env.elevation,
      temperature: env.temperature,
      snowCap: snowCover > 0.38,
      snowAmount: snowCover > 0.22 ? clamp(snowCover, 0.0, 0.94) : 0.0,
      windDirX: s.cliffiness > 0.35 ? 0.82 : 0.35,
      windDirZ: -0.35,
      env,
    };

    const genome = sampleBotanicalTreeGenome(speciesId, treeSeed, stampOptions);
    const reachM = Math.max(2.6, (genome.crownRadiusM || 3.2) + 2.4);

    return {
      wx,
      wz,
      baseY: s.height,
      speciesId,
      ageRole,
      estHeightM: genome.heightM || 8.5,
      trunkDiameterVoxels: genome.trunkDiameterVoxels || 2,
      sunlitCrownHex: genome.sunlitCrownHex,
      midCrownHex: genome.midCrownHex,
      reachM,
      stampOptions,
    };
  }

  _resolveStandClusterCell(sx, sz) {
    const key = ((sx + 16384) << 15) | ((sz + 16384) & 0x7fff);
    let cached = this._treeCellCache.get(key);
    if (cached !== undefined) return cached;

    const STAND_CELL_M = 15.2;
    const seedInt = this.macroGraph.seedHashInt;
    const jx = SeededRNG.hashCoords(seedInt, sx, sz, 101);
    const jz = SeededRNG.hashCoords(seedInt, sx, sz, 113);
    const groveRoll = SeededRNG.hashCoords(seedInt, sx, sz, 127);

    // Non-grid organic stand anchor inside the 15.2m patch so a 16m chunk naturally hosts a complete 3-tier family
    const centerWx = (sx + 0.18 + jx * 0.64) * STAND_CELL_M;
    const centerWz = (sz + 0.18 + jz * 0.64) * STAND_CELL_M;

    const sCenter = this.macroGraph.sampleMacro(centerWx, centerWz);
    const mzCenter = sCenter.macroZone || 'rolling_hills';

    // Macro sunlit meadow glade modulation: leaves breathing sunny clearings between mixed-forest groves
    const gladeWave =
      0.5 +
      0.5 *
        Math.sin(centerWx * 0.021 - centerWz * 0.017 + (seedInt & 255) * 0.04) *
        Math.cos(centerWx * 0.014 + centerWz * 0.023);
    let standProb = clamp(sCenter.treeDensity * 1.22 * (0.48 + 0.74 * gladeWave), 0.0, 0.95);

    // Sparse dramatic sentinel stands in volcano wasteland, coastal beaches, snowline crags & plateau mesas
    if (mzCenter === MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO && !sCenter.isLava) {
      standProb = Math.max(standProb, 0.36);
    } else if (
      mzCenter === MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST &&
      !sCenter.isWater &&
      sCenter.height > SEA_LEVEL_Y + 0.45
    ) {
      standProb = Math.max(standProb, 0.46);
    } else if (mzCenter === MACRO_GEOMORPHOLOGY_ZONES.HIGH_PLATEAU && !sCenter.isWater) {
      standProb = Math.max(standProb, 0.42);
    } else if (
      (mzCenter === MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN || mzCenter === MACRO_GEOMORPHOLOGY_ZONES.ALPINE_MOUNTAIN) &&
      !sCenter.isWater &&
      sCenter.height <= 53.5
    ) {
      standProb = Math.max(standProb, 0.44);
    }

    if (standProb <= 0.08 || groveRoll > standProb) {
      this._treeCellCache.set(key, null);
      return null;
    }

    const clusterTrees = [];
    const motherSeed = hash3i(sx * 13 + 7, 401, sz * 17 - 5) ^ seedInt;
    const mother = this._tryBuildSingleClusterTree(centerWx, centerWz, motherSeed >>> 0, 'mother_elder', null, 0.0);
    if (mother) {
      clusterTrees.push(mother);
    }

    const motherSpecies = mother ? mother.speciesId : null;
    // Dense woodlands spawn 4~5 satellites (2 mature companions + 2~3 edge saplings); sparse zones spawn 2~3
    const isSparseZone =
      mzCenter === MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO ||
      mzCenter === MACRO_GEOMORPHOLOGY_ZONES.HIGH_PLATEAU;
    const maxSatellites = isSparseZone ? 3 : (standProb > 0.52 ? 5 : 3);
    const matureCount = isSparseZone ? 1 : (maxSatellites >= 5 ? 2 : 1);

    const baseAzimuth = SeededRNG.hashCoords(seedInt, sx, sz, 149) * Math.PI * 2;
    const GOLDEN_ANGLE = 2.39996323;

    for (let m = 0; m < maxSatellites; m++) {
      const satRoll = SeededRNG.hashCoords(seedInt, sx, sz, 163 + m * 19);
      if (satRoll > standProb + 0.30) continue;

      const angJitter = (SeededRNG.hashCoords(seedInt, sx, sz, 181 + m * 23) - 0.5) * 0.62;
      const distU = SeededRNG.hashCoords(seedInt, sx, sz, 199 + m * 29);
      const isSapling = m >= matureCount;
      // Compact organic cluster radii (2.85m..6.35m) so Mother Elder + Mature + Edge Sapling co-occur inside one 16m chunk
      const radM = isSapling ? (4.05 + distU * 2.35) : (2.85 + distU * 1.95);
      const ang = baseAzimuth + m * GOLDEN_ANGLE + angJitter;
      const tx = centerWx + Math.cos(ang) * radM;
      const tz = centerWz + Math.sin(ang) * radM;

      // Minimum trunk-to-trunk clearance so trees never fuse into a double trunk
      const minClearSq = isSapling ? 5.30 : 7.10;
      let tooClose = false;
      for (let prev = 0; prev < clusterTrees.length; prev++) {
        const pt = clusterTrees[prev];
        if ((tx - pt.wx) * (tx - pt.wx) + (tz - pt.wz) * (tz - pt.wz) < minClearSq) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;

      const satSeed = (hash3i(sx * 31 + m * 7, 509 + m, sz * 29 - m * 11) ^ seedInt) >>> 0;
      const compRoll = SeededRNG.hashCoords(seedInt, sx, sz, 223 + m * 31);
      const satTree = this._tryBuildSingleClusterTree(
        tx,
        tz,
        satSeed,
        isSapling ? 'young_sapling' : 'mature_companion',
        motherSpecies,
        compRoll
      );
      if (satTree) {
        clusterTrees.push(satTree);
      }
    }

    const result = clusterTrees.length > 0 ? clusterTrees : null;
    if (this._treeCellCache.size > 4096) this._treeCellCache.clear();
    this._treeCellCache.set(key, result);
    return result;
  }

  _collectOverlappingBotanicalTrees(minX, minZ, maxX, maxZ) {
    const STAND_CELL_M = 15.2;
    const MARGIN_M = 10.8;
    const minSx = Math.floor((minX - MARGIN_M) / STAND_CELL_M);
    const maxSx = Math.floor((maxX + MARGIN_M) / STAND_CELL_M);
    const minSz = Math.floor((minZ - MARGIN_M) / STAND_CELL_M);
    const maxSz = Math.floor((maxZ + MARGIN_M) / STAND_CELL_M);

    const out = [];
    for (let sz = minSz; sz <= maxSz; sz++) {
      for (let sx = minSx; sx <= maxSx; sx++) {
        const cluster = this._resolveStandClusterCell(sx, sz);
        if (!cluster) continue;
        for (let i = 0; i < cluster.length; i++) {
          const t = cluster[i];
          const r = t.reachM;
          if (t.wx + r < minX || t.wx - r > maxX || t.wz + r < minZ || t.wz - r > maxZ) continue;
          if (this.isInsideExclusionZone(t.wx, t.wz, 2.40)) continue;
          out.push(t);
        }
      }
    }
    return out;
  }

  _ensureForestRoadEdgeIndex() {
    if (this._forestRoadBucketMap) return this._forestRoadBucketMap;
    const bucketMap = new Map();
    const BUCKET_M = 16.0;
    if (this.macroGraph && typeof this.macroGraph.getRoadNetworkGraph === 'function') {
      const graph = this.macroGraph.getRoadNetworkGraph();
      const edges = graph && Array.isArray(graph.edges) ? graph.edges : [];
      for (let e = 0; e < edges.length; e++) {
        const edge = edges[e];
        const pts = edge && Array.isArray(edge.points) ? edge.points : null;
        if (!pts || pts.length < 2) continue;
        const tier = edge.roadTier || edge.tier || ROAD_TIERS.COUNTRY_LANE;
        const halfW = Math.max(Number(edge.halfWidth) || (Number(edge.width) || 2.0) * 0.5, 0.58);
        for (let i = 0; i < pts.length - 1; i++) {
          const ax = Number(pts[i].x);
          const az = Number(pts[i].z);
          const bx = Number(pts[i + 1].x);
          const bz = Number(pts[i + 1].z);
          if (!Number.isFinite(ax) || !Number.isFinite(az) || !Number.isFinite(bx) || !Number.isFinite(bz)) continue;
          const seg = { ax, az, bx, bz, halfW, tier };
          const minBx = Math.floor((Math.min(ax, bx) - 10.0) / BUCKET_M);
          const maxBx = Math.floor((Math.max(ax, bx) + 10.0) / BUCKET_M);
          const minBz = Math.floor((Math.min(az, bz) - 10.0) / BUCKET_M);
          const maxBz = Math.floor((Math.max(az, bz) + 10.0) / BUCKET_M);
          for (let gbz = minBz; gbz <= maxBz; gbz++) {
            for (let gbx = minBx; gbx <= maxBx; gbx++) {
              const bKey = ((gbx + 8192) << 14) | ((gbz + 8192) & 0x3fff);
              let arr = bucketMap.get(bKey);
              if (!arr) {
                arr = [];
                bucketMap.set(bKey, arr);
              }
              arr.push(seg);
            }
          }
        }
      }
    }
    this._forestRoadBucketMap = bucketMap;
    return bucketMap;
  }

  _queryExactRoadEdgeClearance(px, pz) {
    const bucketMap = this._ensureForestRoadEdgeIndex();
    const gbx = Math.floor(px / 16.0);
    const gbz = Math.floor(pz / 16.0);
    const bKey = ((gbx + 8192) << 14) | ((gbz + 8192) & 0x3fff);
    const arr = bucketMap.get(bKey);

    let minEdgeClearanceM = Infinity;
    let nearestTier = null;
    let tangentX = 0.0;
    let tangentZ = 1.0;

    if (arr && arr.length > 0) {
      for (let i = 0; i < arr.length; i++) {
        const seg = arr[i];
        const abx = seg.bx - seg.ax;
        const abz = seg.bz - seg.az;
        const abLenSq = abx * abx + abz * abz;
        let t = 0.0;
        if (abLenSq > 1e-6) {
          t = clamp(((px - seg.ax) * abx + (pz - seg.az) * abz) / abLenSq, 0.0, 1.0);
        }
        const cx = seg.ax + abx * t;
        const cz = seg.az + abz * t;
        const distCenter = Math.hypot(px - cx, pz - cz);
        const edgeClearance = distCenter - seg.halfW;
        if (edgeClearance < minEdgeClearanceM) {
          minEdgeClearanceM = edgeClearance;
          nearestTier = seg.tier;
          const invLen = abLenSq > 1e-6 ? 1.0 / Math.sqrt(abLenSq) : 1.0;
          tangentX = abLenSq > 1e-6 ? abx * invLen : 0.0;
          tangentZ = abLenSq > 1e-6 ? abz * invLen : 1.0;
        }
      }
    }
    return { minEdgeClearanceM, nearestTier, tangentX, tangentZ };
  }

  _isPointSafeForForestDebris(px, pz, minRoadEdgeClearanceM = 2.35) {
    // Exclude starter Stone-Mill Waterfall Gorge (< 41m) and Sunny Riverbend Homestead meadow
    if (px * px + pz * pz < 1681.0) return null;
    if (Math.abs(px + 24.5) <= 16.0 && Math.abs(pz - 14.5) <= 15.0) return null;
    if (this.isInsideExclusionZone(px, pz, 3.10) || this._isInsideMacroUrbanOrArenaCore(px, pz)) return null;
    if (this.macroGraph.isBlockedByWall(px, pz)) return null;

    // Extra urban/town outskirts buffer so fallen logs never clutter city gates or market squares
    const settList = this._settlementExclusions;
    if (settList && settList.length > 0) {
      for (let i = 0; i < settList.length; i++) {
        const item = settList[i];
        const dx = px - item.x;
        const dz = pz - item.z;
        const padR = Math.sqrt(item.rSq) + 8.0;
        if (dx * dx + dz * dz <= padR * padR) return null;
      }
    }

    const s = this.macroGraph.sampleMacro(px, pz);
    if (
      s.isWater ||
      s.isOcean ||
      s.isLake ||
      s.isRiver ||
      s.isWaterfall ||
      s.isLava ||
      s.bridgeY !== null ||
      s.isFertileHomestead ||
      s.zoneTag === 'homestead_meadow_terrace'
    ) {
      return null;
    }
    if (s.roadFactor >= 0.06 || s.cliffiness > 0.44 || s.height <= SEA_LEVEL_Y + 0.60) return null;
    if (Number.isFinite(s.waterY) && s.riverFactor > 0.30 && s.height <= s.waterY + 0.38) return null;

    const det = typeof this.macroGraph.getMacroLandformDetailAt === 'function'
      ? this.macroGraph.getMacroLandformDetailAt(px, pz)
      : null;
    if (det) {
      if (det.isOcean || det.isLake || det.isLava) return null;
      if (det.waterLevel && s.height <= det.waterLevel + 0.38) return null;
      if (det.macroZone === MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO) return null;
      if (det.coastalSubType === 'coastal_beach') return null;
      if ((det.snowCover || 0) > 0.72 || s.height > PERMANENT_SNOWLINE_Y + 2.0) return null;
    }

    if (typeof this.macroGraph.queryRoadAt === 'function') {
      const rq = this.macroGraph.queryRoadAt(px, pz);
      if (rq) {
        if (rq.onRoad || rq.isBridge || rq.nearShoulder) return null;
        if (Number.isFinite(rq.distanceToCenterM)) {
          const roadHalfW = Math.max((rq.fullWidth || 0) * 0.5, (rq.width || 0) * 0.5, 0.85);
          if (rq.distanceToCenterM - roadHalfW < minRoadEdgeClearanceM) return null;
        }
      }
    }

    // Exact polyline segment edge clearance check across all 54 4-tier roads (guarantees >= 2.2m net edge clearance!)
    const exactRoad = this._queryExactRoadEdgeClearance(px, pz);
    if (exactRoad.minEdgeClearanceM < minRoadEdgeClearanceM) return null;

    return { s, det, exactRoad };
  }

  _resolveForestFloorDebrisCell(dxCell, dzCell) {
    const key = ((dxCell + 16384) << 15) | ((dzCell + 16384) & 0x7fff);
    let cached = this._forestDebrisCellCache.get(key);
    if (cached !== undefined) return cached;

    const DEBRIS_CELL_M = 11.5;
    const seedInt = this.macroGraph.seedHashInt;
    const jx = SeededRNG.hashCoords(seedInt, dxCell, dzCell, 311);
    const jz = SeededRNG.hashCoords(seedInt, dxCell, dzCell, 317);
    const spawnRoll = SeededRNG.hashCoords(seedInt, dxCell, dzCell, 331);

    const wx = (dxCell + 0.16 + jx * 0.68) * DEBRIS_CELL_M;
    const wz = (dzCell + 0.16 + jz * 0.68) * DEBRIS_CELL_M;

    const centerProbe = this._isPointSafeForForestDebris(wx, wz, 2.50);
    if (!centerProbe) {
      this._forestDebrisCellCache.set(key, null);
      return null;
    }

    const { s, det, exactRoad } = centerProbe;
    const mz = det ? det.macroZone : (s.macroZone || 'rolling_hills');
    if (mz === MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST && s.height < SEA_LEVEL_Y + 2.2) {
      this._forestDebrisCellCache.set(key, null);
      return null;
    }

    // Check if alongside a wild hunting footpath or woodland lane (at safe 2.50m..8.50m net clearance from road edge)
    let nearWildTrailBonus = 0.0;
    let trailTangentYaw = null;
    if (
      exactRoad &&
      (exactRoad.nearestTier === ROAD_TIERS.WILD_FOOTPATH || exactRoad.nearestTier === ROAD_TIERS.COUNTRY_LANE) &&
      exactRoad.minEdgeClearanceM >= 2.50 &&
      exactRoad.minEdgeClearanceM <= 8.60 &&
      s.treeDensity >= 0.14
    ) {
      nearWildTrailBonus = 0.42;
      trailTangentYaw = Math.atan2(exactRoad.tangentZ, exactRoad.tangentX);
    }

    // Require genuine woodland cover (denser forest stands, glade margins, or forested hunting trails)
    if (s.treeDensity < 0.24 && nearWildTrailBonus <= 0.0) {
      this._forestDebrisCellCache.set(key, null);
      return null;
    }

    const debrisProb = clamp(s.treeDensity * 0.72 + nearWildTrailBonus, 0.0, 0.86);
    if (spawnRoll > debrisProb) {
      this._forestDebrisCellCache.set(key, null);
      return null;
    }

    const variantRoll = SeededRNG.hashCoords(seedInt, dxCell, dzCell, 347);
    let variant;
    if (s.cliffiness > 0.24 && variantRoll < 0.30) {
      variant = FOREST_FLOOR_DEBRIS_VARIANTS.ROOT_CLASPING_BOULDER;
    } else if (variantRoll < 0.38) {
      variant = FOREST_FLOOR_DEBRIS_VARIANTS.MOSSY_FALLEN_LOG;
    } else if (variantRoll < 0.66) {
      variant = FOREST_FLOOR_DEBRIS_VARIANTS.HOLLOW_ANCIENT_STUMP;
    } else if (variantRoll < 0.86) {
      variant = FOREST_FLOOR_DEBRIS_VARIANTS.COMPOSITE_LOG_AND_STUMP;
    } else {
      variant = FOREST_FLOOR_DEBRIS_VARIANTS.ROOT_CLASPING_BOULDER;
    }

    const scale = 0.86 + SeededRNG.hashCoords(seedInt, dxCell, dzCell, 359) * 0.28;

    // Estimate local terrain contour direction so elongated logs lie flush along the contour (0 floating ends!)
    const hPx = this.macroGraph.sampleMacro(wx + 1.4, wz).height;
    const hMx = this.macroGraph.sampleMacro(wx - 1.4, wz).height;
    const hPz = this.macroGraph.sampleMacro(wx, wz + 1.4).height;
    const hMz = this.macroGraph.sampleMacro(wx, wz - 1.4).height;
    const gradX = (hPx - hMx) / 2.8;
    const gradZ = (hPz - hMz) / 2.8;
    const slopeMag = Math.hypot(gradX, gradZ);

    const yawJitter = (SeededRNG.hashCoords(seedInt, dxCell, dzCell, 373) - 0.5) * 0.54;
    let yawRad;
    if (slopeMag > 0.06) {
      // Contour tangent is perpendicular to steepest ascent (gradX, gradZ)
      yawRad = Math.atan2(gradX, -gradZ) + yawJitter * 0.55;
    } else if (trailTangentYaw !== null) {
      yawRad = trailTangentYaw + yawJitter * 0.45;
    } else {
      yawRad = SeededRNG.hashCoords(seedInt, dxCell, dzCell, 389) * Math.PI * 2.0;
    }

    const isElongated =
      variant === FOREST_FLOOR_DEBRIS_VARIANTS.MOSSY_FALLEN_LOG ||
      variant === FOREST_FLOOR_DEBRIS_VARIANTS.COMPOSITE_LOG_AND_STUMP;
    const endSpanM = (isElongated ? 2.55 : 1.45) * scale;
    const sideSpanM = 1.35 * scale;
    const dirX = Math.cos(yawRad);
    const dirZ = Math.sin(yawRad);
    const perpX = -dirZ;
    const perpZ = dirX;

    // Verify all 4 outer footprint extremities for >= 2.30m net road-edge clearance, zero water/lava, and gentle seating
    const pEndA = this._isPointSafeForForestDebris(wx + dirX * endSpanM, wz + dirZ * endSpanM, 2.30);
    if (!pEndA) {
      this._forestDebrisCellCache.set(key, null);
      return null;
    }
    const pEndB = this._isPointSafeForForestDebris(wx - dirX * endSpanM, wz - dirZ * endSpanM, 2.30);
    if (!pEndB) {
      this._forestDebrisCellCache.set(key, null);
      return null;
    }
    const pSideA = this._isPointSafeForForestDebris(wx + perpX * sideSpanM, wz + perpZ * sideSpanM, 2.30);
    if (!pSideA) {
      this._forestDebrisCellCache.set(key, null);
      return null;
    }
    const pSideB = this._isPointSafeForForestDebris(wx - perpX * sideSpanM, wz - perpZ * sideSpanM, 2.30);
    if (!pSideB) {
      this._forestDebrisCellCache.set(key, null);
      return null;
    }

    const hCenter = s.height;
    const hMin = Math.min(hCenter, pEndA.s.height, pEndB.s.height, pSideA.s.height, pSideB.s.height);
    const hMax = Math.max(hCenter, pEndA.s.height, pEndB.s.height, pSideA.s.height, pSideB.s.height);
    // Reject abrupt ledges where height drop across footprint exceeds 0.68m
    if (hMax - hMin > 0.68) {
      this._forestDebrisCellCache.set(key, null);
      return null;
    }

    // Seat wy so the 0.50m (-2 voxel) humus/root skirt embeds cleanly below ground at center AND both ends (0 floating)
    const groundedY = Math.min(hCenter, (pEndA.s.height + pEndB.s.height) * 0.5, hMin + 0.22);
    const debrisSeed = (hash3i(dxCell * 23 + 11, 733, dzCell * 29 - 13) ^ seedInt) >>> 0;

    const record = {
      wx,
      wz,
      baseY: groundedY,
      variant,
      scale: +scale.toFixed(3),
      yawRad: +yawRad.toFixed(4),
      reachM: endSpanM + 1.0,
      nearWildTrail: nearWildTrailBonus > 0.0,
      stampOptions: {
        variant,
        seed: debrisSeed,
        scale,
        yaw: yawRad,
        voxelSize: TERRAIN_VOXEL_SIZE,
      },
    };

    if (this._forestDebrisCellCache.size > 4096) this._forestDebrisCellCache.clear();
    this._forestDebrisCellCache.set(key, record);
    return record;
  }

  _collectOverlappingForestFloorDebris(minX, minZ, maxX, maxZ, overlappingTrees = null) {
    const DEBRIS_CELL_M = 11.5;
    const MARGIN_M = 4.2;
    const minCx = Math.floor((minX - MARGIN_M) / DEBRIS_CELL_M);
    const maxCx = Math.floor((maxX + MARGIN_M) / DEBRIS_CELL_M);
    const minCz = Math.floor((minZ - MARGIN_M) / DEBRIS_CELL_M);
    const maxCz = Math.floor((maxZ + MARGIN_M) / DEBRIS_CELL_M);

    const out = [];
    for (let cz = minCz; cz <= maxCz; cz++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const item = this._resolveForestFloorDebrisCell(cx, cz);
        if (!item) continue;
        const r = item.reachM;
        if (item.wx + r < minX || item.wx - r > maxX || item.wz + r < minZ || item.wz - r > maxZ) continue;
        if (this.isInsideExclusionZone(item.wx, item.wz, 2.80)) continue;

        // Avoid colliding with live standing tree trunks in the same grove
        if (overlappingTrees && overlappingTrees.length > 0) {
          let hitsTrunk = false;
          const minTrunkDist = 2.15 + item.reachM * 0.25;
          const minTrunkSq = minTrunkDist * minTrunkDist;
          for (let t = 0; t < overlappingTrees.length; t++) {
            const tr = overlappingTrees[t];
            const dx = item.wx - tr.wx;
            const dz = item.wz - tr.wz;
            if (dx * dx + dz * dz < minTrunkSq) {
              hitsTrunk = true;
              break;
            }
          }
          if (hitsTrunk) continue;
        }
        out.push(item);
      }
    }
    return out;
  }

  _paintProceduralForest(painter, cx, cz, precollectedTrees = null, precollectedDebris = null) {
    const trees = precollectedTrees || this._collectOverlappingBotanicalTrees(painter.minX, painter.minZ, painter.maxX, painter.maxZ);
    const debrisList =
      precollectedDebris ||
      this._collectOverlappingForestFloorDebris(painter.minX, painter.minZ, painter.maxX, painter.maxZ, trees);

    // 1. Stamp slope-grounded mossy fallen nurse logs, annual-ringed hollow stumps & root-clasping boulders first
    for (let i = 0; i < debrisList.length; i++) {
      const deb = debrisList[i];
      if (!painter.overlapsM(deb.wx - deb.reachM, deb.wz - deb.reachM, deb.wx + deb.reachM, deb.wz + deb.reachM, 0.25)) {
        continue;
      }
      const dres = stampForestFloorNaturalLogAndStump(
        painter,
        null,
        deb.wx,
        deb.baseY,
        deb.wz,
        deb.stampOptions
      );
      if (painter.stampedForestFloorDebris && dres && dres.voxelsWritten > 0) {
        painter.stampedForestFloorDebris.push({
          variant: dres.variant,
          wx: +deb.wx.toFixed(2),
          wz: +deb.wz.toFixed(2),
          baseY: +deb.baseY.toFixed(2),
          lengthM: dres.lengthM,
          radiusM: dres.radiusM,
          heightM: dres.measuredHeightM,
          fungiCount: dres.fungiCount,
          saplingCount: dres.saplingCount,
          nearWildTrail: deb.nearWildTrail,
          voxelsWritten: dres.voxelsWritten,
        });
      }
    }

    // 2. Stamp 16-species multi-generation botanical trees (Mother Elder 16~22m, Mature 8~13m, Edge Sapling 3~6m)
    for (let i = 0; i < trees.length; i++) {
      const tree = trees[i];
      if (!painter.overlapsM(tree.wx - tree.reachM, tree.wz - tree.reachM, tree.wx + tree.reachM, tree.wz + tree.reachM, 0.25)) {
        continue;
      }
      const res = stampProceduralTreeIntoVoxelGrid(
        painter,
        null,
        tree.wx,
        tree.baseY,
        tree.wz,
        tree.stampOptions
      );
      if (painter.stampedBotanicalTrees && res && res.voxelsWritten > 0) {
        painter.stampedBotanicalTrees.push({
          speciesId: res.speciesId,
          ageRole: tree.ageRole,
          wx: +tree.wx.toFixed(2),
          wz: +tree.wz.toFixed(2),
          baseY: +tree.baseY.toFixed(2),
          heightM: res.measuredHeightM || res.targetHeightM,
          targetHeightM: res.targetHeightM,
          trunkDiameterVoxels: res.trunkDiameterVoxels,
          sunlitCrownHex: res.sunlitCrownHex,
          midCrownHex: res.midCrownHex,
          voxelsWritten: res.voxelsWritten,
        });
      }
    }

    // Preserve curated scenic framing hero trees right inside (0,0) Stone-Mill Waterfall Gorge (< 36m)
    if (painter.overlapsM(-36.0, -32.0, 36.0, 28.0)) {
      if (!this._heroTreesResolved) {
        const raw = [
          { type: 'pine',   x: -7.4,  z: -18.6, scale: 1.12 },
          { type: 'pine',   x: 7.8,   z: -18.2, scale: 1.16 },
          { type: 'oak',    x: 16.4,  z: -18.2, scale: 1.14, hue: 0.24 },
          { type: 'pine',   x: 26.2,  z: -16.2, scale: 1.18 },
          { type: 'oak',    x: -26.4, z: -13.2, scale: 1.12, hue: 0.68 },
          { type: 'pine',   x: -26.8, z: -3.2,  scale: 1.15 },
          { type: 'willow', x: -6.4,  z: 15.6,  scale: 1.08 },
          { type: 'willow', x: 6.6,   z: 14.8,  scale: 1.10 },
          { type: 'oak',    x: 11.8,  z: 17.6,  scale: 1.12, hue: 0.22 },
          { type: 'pine',   x: 36.6,  z: 21.4,  scale: 1.14 },
          { type: 'oak',    x: 20.6,  z: -23.4, scale: 1.12, hue: 0.78 },
          { type: 'pine',   x: -8.2,  z: -26.2, scale: 1.16 },
        ];
        this._heroTreesResolved = [];
        for (let i = 0; i < raw.length; i++) {
          const ht = raw[i];
          if (this.isInsideExclusionZone(ht.x, ht.z, 2.35)) continue;
          const sm = this.macroGraph.sampleMacro(ht.x, ht.z);
          if (sm.isWater || sm.isWaterfall || sm.bridgeY !== null || sm.roadFactor >= 0.22) continue;
          this._heroTreesResolved.push({
            ...ht,
            baseH: sm.height,
          });
        }
      }
      for (let i = 0; i < this._heroTreesResolved.length; i++) {
        const ht = this._heroTreesResolved[i];
        if (this.isInsideExclusionZone(ht.x, ht.z, 2.35)) continue;
        if (!painter.overlapsM(ht.x - 4.5, ht.z - 4.5, ht.x + 4.5, ht.z + 4.5)) continue;
        if (ht.type === 'willow') {
          this._stampRiverbankWeepingWillow(painter, ht.x, ht.baseH, ht.z, ht.scale);
        } else if (ht.type === 'pine') {
          this._stampConiferPine(painter, ht.x, ht.baseH, ht.z, ht.scale);
        } else {
          this._stampAutumnBroadleafOak(painter, ht.x, ht.baseH, ht.z, ht.scale, ht.hue ?? 0.55);
        }
      }
    }
  }

  /**
   * De-Blockified Alpine Conifer Spruce (_stampConiferPine):
   * Zero 0.25m coarse green leaf cylinders or blocky pyramid rings!
   * Sculpts ONLY a natural gently curved dark-bark trunk, buttress roots, and slender brown-bark branch skeleton,
   * clothed in 72+ multi-layered 0.055m drooping spruce needle bough clusters (sunlit golden-green crest -> deep emerald underside).
   */
  _stampConiferPine(painter, wx, baseY, wz, scale = 1.0) {
    const sc = clamp(scale, 0.85, 1.25);
    const treeSeed = hash3i(Math.round(wx * 4), 107, Math.round(wz * 4));
    const totalH = (6.8 + ((treeSeed & 7) * 0.22)) * sc;
    const maxR = 2.25 * sc;
    if (!painter.overlapsM(wx - maxR - 0.5, wz - maxR - 0.5, wx + maxR + 0.5, wz + maxR + 0.5)) return;

    const barkFn = (vx, vy, vz) => OAK_BARK_PALETTE[hash3i(vx, vy >> 1, vz) % 3];
    const boughs = painter.boughCollector;

    // Natural slight organic S-curve trunk lean (eliminates rigid telephone-pole straightness)
    const leanX = (((treeSeed & 15) / 15.0) - 0.5) * 0.28 * sc;
    const leanZ = ((((treeSeed >>> 4) & 15) / 15.0) - 0.5) * 0.28 * sc;

    for (let r = 0; r < 4; r++) {
      const ang = r * (Math.PI * 0.5) + (treeSeed & 15) * 0.1;
      painter.lineM(
        wx, baseY + 0.34, wz,
        wx + Math.cos(ang) * 0.64 * sc, baseY - 0.16, wz + Math.sin(ang) * 0.64 * sc,
        0.16 * sc, 0x3b2514
      );
    }

    const midY = baseY + totalH * 0.44;
    const topTrunkY = baseY + totalH * 0.90;
    const midX = wx + leanX * 0.55;
    const midZ = wz + leanZ * 0.55;
    const topX = wx + leanX;
    const topZ = wz + leanZ;

    painter.lineM(wx, baseY - 0.22, wz, midX, midY, midZ, 0.27 * sc, barkFn);
    painter.lineM(midX, midY, midZ, topX, topTrunkY, topZ, 0.16 * sc, barkFn);

    // 9 Multi-Layered Drooping Spruce Whorls (72+ 0.055m instanced bough clusters, ZERO 0.25m green blocks!)
    const whorls = 9;
    const baseRot = ((treeSeed >>> 6) & 63) * 0.1;
    const whorlStart = baseY + 1.18 * sc;
    const whorlSpan = totalH - 1.95 * sc;

    for (let w = 0; w < whorls; w++) {
      const t = w / (whorls - 1);
      const wy = whorlStart + t * whorlSpan;
      const trunkAtWhorlX = wx + leanX * clamp((wy - baseY) / (totalH * 0.9), 0.0, 1.0);
      const trunkAtWhorlZ = wz + leanZ * clamp((wy - baseY) / (totalH * 0.9), 0.0, 1.0);
      const whorlRadius = (1.96 * Math.pow(1.0 - t, 0.80) + 0.32) * sc;
      const armCount = w < 3 ? 6 : (w < 6 ? 5 : 4);
      const layerRot = baseRot + w * 0.79;

      for (let a = 0; a < armCount; a++) {
        const armHash = hash3i(w, a, treeSeed & 511);
        const armJitter = (((armHash & 31) / 31.0) - 0.5) * 0.24;
        const ang = layerRot + (a / armCount) * Math.PI * 2 + armJitter;
        const cosA = Math.cos(ang);
        const sinA = Math.sin(ang);
        const armLen = whorlRadius * (0.88 + (((armHash >>> 5) & 15) / 15.0) * 0.22);

        // Slender dark-brown woody branch skeleton only (never green 0.25m blocks)
        if (armLen > 0.72) {
          painter.lineM(
            trunkAtWhorlX, wy + 0.04, trunkAtWhorlZ,
            trunkAtWhorlX + cosA * (armLen * 0.52), wy - 0.14 * sc, trunkAtWhorlZ + sinA * (armLen * 0.52),
            0.095 * sc, barkFn
          );
        }

        if (boughs) {
          const yawOut = Math.atan2(cosA, sinA);
          const sunSide = clamp(cosA * 0.12 + sinA * 0.10, -0.14, 0.16);

          // Inner-mid shaded emerald bough cushion wrapping trunk & inner branch
          const bxInner = trunkAtWhorlX + cosA * (armLen * 0.34);
          const bzInner = trunkAtWhorlZ + sinA * (armLen * 0.34);
          const byInner = wy - 0.06 * sc;
          if (bxInner >= painter.minX && bxInner < painter.maxX && bzInner >= painter.minZ && bzInner < painter.maxZ) {
            const innerScale = clamp((armLen * 0.58) / 0.42, 0.58, 1.24);
            const innerTier = clamp(t * 0.62 + 0.08 + sunSide, 0.0, 1.0);
            const innerCol = innerTier < 0.45
              ? lerpRgbHex(PINE_NEEDLE_PALETTE[0], PINE_NEEDLE_PALETTE[1], innerTier / 0.45)
              : lerpRgbHex(PINE_NEEDLE_PALETTE[1], PINE_NEEDLE_PALETTE[2], (innerTier - 0.45) / 0.55);
            boughs.push({
              wx: bxInner,
              wy: byInner,
              wz: bzInner,
              yaw: yawOut + 0.14,
              pitch: 0.24 + (1.0 - t) * 0.14,
              roll: (((a & 1) ? 1 : -1) * 0.10),
              sx: innerScale * 1.04,
              sy: innerScale * 0.76,
              sz: innerScale * 1.12,
              col: innerCol,
              gain: 0.96,
            });
          }

          // Outer gracefully drooping sunlit pine-needle bough fan
          const bxOuter = trunkAtWhorlX + cosA * (armLen * 0.74);
          const bzOuter = trunkAtWhorlZ + sinA * (armLen * 0.74);
          const byOuter = wy - (0.20 + (1.0 - t) * 0.10) * sc;
          if (bxOuter >= painter.minX && bxOuter < painter.maxX && bzOuter >= painter.minZ && bzOuter < painter.maxZ) {
            const outerScale = clamp((armLen * 0.68) / 0.40, 0.60, 1.38);
            const outerTier = clamp(t * 0.68 + 0.28 + sunSide, 0.0, 1.0);
            const outerCol = outerTier < 0.50
              ? lerpRgbHex(PINE_NEEDLE_PALETTE[1], PINE_NEEDLE_PALETTE[2], outerTier / 0.50)
              : lerpRgbHex(PINE_NEEDLE_PALETTE[2], PINE_NEEDLE_PALETTE[3], (outerTier - 0.50) / 0.50);
            boughs.push({
              wx: bxOuter,
              wy: byOuter,
              wz: bzOuter,
              yaw: yawOut,
              pitch: 0.42 + (1.0 - t) * 0.16,
              roll: (((a & 1) ? -1 : 1) * 0.11),
              sx: outerScale * 0.98,
              sy: outerScale * 0.68,
              sz: outerScale * 1.26,
              col: outerCol,
              gain: 1.04,
            });
          }
        }
      }
    }

    // Crown leader rosette of fine 0.055m sunlit golden-green pine shoots (zero 0.25m cubes)
    if (boughs && topX >= painter.minX && topX < painter.maxX && topZ >= painter.minZ && topZ < painter.maxZ) {
      const spireBase = whorlStart + whorlSpan;
      for (let s = 0; s < 4; s++) {
        const sAng = baseRot + s * (Math.PI * 0.5);
        const sY = spireBase + (s * 0.18) * sc;
        const tap = 1.0 - s * 0.18;
        boughs.push({
          wx: topX + Math.cos(sAng) * 0.08 * tap,
          wy: sY,
          wz: topZ + Math.sin(sAng) * 0.08 * tap,
          yaw: sAng,
          pitch: 0.14 - s * 0.04,
          roll: 0.0,
          sx: 0.62 * tap * sc,
          sy: 0.78 * tap * sc,
          sz: 0.68 * tap * sc,
          col: PINE_NEEDLE_PALETTE[3],
          gain: 1.08,
        });
      }
    }
  }

  /**
   * De-Blockified Multi-Layered Broadleaf Oak (_stampAutumnBroadleafOak):
   * Zero 0.25m coarse `organicLeafPuffM` leaf blocks!
   * Retains ONLY the crooked leaning multi-forked timber trunk & secondary twig skeleton,
   * crowned with 78 fluffy, airy, translucent 0.055m leaf clusters with rich top-to-bottom volumetric light.
   */
  _stampAutumnBroadleafOak(painter, wx, baseY, wz, scale = 1.0, hueSeed = 0.5) {
    const sc = clamp(scale, 0.82, 1.25);
    const maxReach = 3.6 * sc;
    if (!painter.overlapsM(wx - maxReach, wz - maxReach, wx + maxReach, wz + maxReach)) return;

    const treeSeed = hash3i(Math.round(wx * 4), 233, Math.round(wz * 4));
    const leanX = (((treeSeed & 15) / 15.0) - 0.5) * 0.46 * sc;
    const leanZ = ((((treeSeed >>> 4) & 15) / 15.0) - 0.5) * 0.46 * sc;
    const isVerdantOak = hueSeed < 0.36;
    const hueBias = ((hueSeed - 0.5) * 0.16);
    const palette5 = isVerdantOak ? VERDANT_BROADLEAF_5LAYER : AUTUMN_OAK_5LAYER;
    const boughs = painter.boughCollector;

    const barkFn = (vx, vy, vz) => ((hash3i(vx, vy >> 1, vz) & 1) ? 0x4a301c : 0x3b2514);

    for (let r = 0; r < 5; r++) {
      const ang = (r / 5) * Math.PI * 2 + (treeSeed & 7) * 0.18;
      const rLen = (0.92 + (r & 1) * 0.26) * sc;
      painter.lineM(
        wx, baseY + 0.46 * sc, wz,
        wx + Math.cos(ang) * rLen, baseY - 0.18, wz + Math.sin(ang) * rLen,
        0.20 * sc, barkFn
      );
    }

    const midTrunkX = wx + leanX * 0.55;
    const midTrunkZ = wz + leanZ * 0.55;
    const midTrunkY = baseY + 1.38 * sc;
    const forkX = wx + leanX;
    const forkZ = wz + leanZ;
    const forkY = baseY + 2.58 * sc;

    painter.lineM(wx, baseY - 0.2, wz, midTrunkX, midTrunkY, midTrunkZ, 0.42 * sc, barkFn);
    painter.lineM(midTrunkX, midTrunkY, midTrunkZ, forkX, forkY, forkZ, 0.33 * sc, barkFn);

    const limbAnchors = [
      { dx: -1.54, dy: 1.06, dz: -0.98, r: 0.19 },
      { dx:  1.56, dy: 1.04, dz: -0.84, r: 0.19 },
      { dx: -1.36, dy: 1.12, dz:  1.18, r: 0.18 },
      { dx:  1.42, dy: 1.08, dz:  1.14, r: 0.18 },
      { dx: -0.56, dy: 1.92, dz: -1.18, r: 0.16 },
      { dx:  0.62, dy: 2.00, dz:  1.02, r: 0.16 },
      { dx:  0.04, dy: 2.28, dz: -0.04, r: 0.16 },
    ];
    for (let i = 0; i < limbAnchors.length; i++) {
      const lb = limbAnchors[i];
      const tipX = forkX + lb.dx * sc;
      const tipY = forkY + lb.dy * sc;
      const tipZ = forkZ + lb.dz * sc;
      painter.lineM(forkX, forkY - 0.14 * sc, forkZ, tipX, tipY, tipZ, lb.r * sc, barkFn);
      for (let sub = 0; sub < 2; sub++) {
        const subAng = i * 1.35 + sub * 1.85 + (treeSeed & 7) * 0.2;
        painter.lineM(
          tipX, tipY, tipZ,
          tipX + Math.cos(subAng) * 0.64 * sc, tipY + (0.38 + sub * 0.14) * sc, tipZ + Math.sin(subAng) * 0.64 * sc,
          0.105 * sc, barkFn
        );
      }
    }

    const rotOff = ((treeSeed >>> 8) & 63) * 0.1;

    if (boughs) {
      const emitOakBough = (bx, by, bz, yaw, pitch, roll, bScale, tierNorm, gain = 1.0) => {
        if (bx < painter.minX || bx >= painter.maxX || bz < painter.minZ || bz >= painter.maxZ) return;
        const score = clamp(tierNorm + (isVerdantOak ? 0.0 : hueBias), 0.0, 0.999);
        let col;
        if (score < 0.25) col = lerpRgbHex(palette5[0], palette5[1], score / 0.25);
        else if (score < 0.52) col = lerpRgbHex(palette5[1], palette5[2], (score - 0.25) / 0.27);
        else if (score < 0.78) col = lerpRgbHex(palette5[2], palette5[3], (score - 0.52) / 0.26);
        else col = lerpRgbHex(palette5[3], palette5[4], (score - 0.78) / 0.22);

        boughs.push({
          wx: bx,
          wy: by,
          wz: bz,
          yaw,
          pitch,
          roll,
          sx: bScale * 1.24,
          sy: bScale * 1.12,
          sz: bScale * 1.24,
          col,
          gain,
        });
      };

      // Shell 0: 14 Inner shaded sub-dome boughs around limb forks (replaces 0.25m voxel core cleanly!)
      for (let i = 0; i < 14; i++) {
        const lb = limbAnchors[i % 7];
        const h = hash3i(i, 7, treeSeed);
        const ring = i < 7 ? 0.58 : 0.92;
        const jAng = rotOff + i * 0.92;
        const bx = forkX + (lb.dx * ring + Math.cos(jAng) * 0.26) * sc;
        const by = forkY + (lb.dy * (0.72 + (i >= 7 ? 0.22 : 0.0)) + 0.12) * sc;
        const bz = forkZ + (lb.dz * ring + Math.sin(jAng) * 0.26) * sc;
        const bSc = (1.08 + (((h >>> 4) & 7) / 7.0) * 0.26) * sc;
        emitOakBough(bx, by, bz, jAng, 0.14, (((h & 7) / 7.0) - 0.5) * 0.24, bSc, i < 7 ? 0.14 : 0.34, 0.94);
      }

      // Shell 1: 24 Lower-mid spreading boughs forming organic multi-lobed canopy skirt
      for (let i = 0; i < 24; i++) {
        const h = hash3i(i, 19, treeSeed);
        const ang = rotOff + (i / 24) * Math.PI * 2 + (((h & 15) / 15.0) - 0.5) * 0.22;
        const lobe = 1.0 + 0.16 * Math.sin(ang * 3.0 + rotOff);
        const rad = (1.56 + (((h >>> 4) & 15) / 15.0) * 0.68) * lobe * sc;
        const py = forkY + (0.78 + (((h >>> 8) & 15) / 15.0) * 0.58) * sc;
        const bSc = (0.98 + (((h >>> 12) & 7) / 7.0) * 0.34) * sc;
        const sunBias = Math.cos(ang) * 0.10 + Math.sin(ang) * 0.08;
        emitOakBough(
          forkX + Math.cos(ang) * rad,
          py,
          forkZ + Math.sin(ang) * rad,
          Math.atan2(Math.cos(ang), Math.sin(ang)),
          0.26 + (((h >>> 16) & 7) / 7.0) * 0.16,
          ((((h >>> 19) & 7) / 7.0) - 0.5) * 0.28,
          bSc,
          0.28 + sunBias,
          0.98
        );
      }

      // Shell 2: 24 Mid-upper billowing sunlit leaf puffs
      for (let i = 0; i < 24; i++) {
        const h = hash3i(i, 37, treeSeed);
        const ang = rotOff + 0.24 + (i / 24) * Math.PI * 2 + (((h & 15) / 15.0) - 0.5) * 0.24;
        const lobe = 1.0 + 0.14 * Math.cos(ang * 3.0 - rotOff);
        const rad = (1.02 + (((h >>> 4) & 15) / 15.0) * 0.78) * lobe * sc;
        const py = forkY + (1.52 + (((h >>> 8) & 15) / 15.0) * 0.62) * sc;
        const bSc = (1.02 + (((h >>> 12) & 7) / 7.0) * 0.32) * sc;
        const sunBias = Math.cos(ang) * 0.11 + Math.sin(ang) * 0.08;
        emitOakBough(
          forkX + Math.cos(ang) * rad,
          py,
          forkZ + Math.sin(ang) * rad,
          Math.atan2(Math.cos(ang), Math.sin(ang)) + 0.16,
          0.08 + (((h >>> 16) & 7) / 7.0) * 0.16,
          ((((h >>> 19) & 7) / 7.0) - 0.5) * 0.26,
          bSc,
          0.62 + sunBias,
          1.03
        );
      }

      // Shell 3: 16 Radiant sunlit crown-crest sprays
      for (let i = 0; i < 16; i++) {
        const h = hash3i(i, 59, treeSeed);
        const ang = rotOff + 0.48 + (i / 16) * Math.PI * 2;
        const rad = (i >= 14 ? 0.16 * (16 - i) : (0.44 + (((h >>> 4) & 15) / 15.0) * 0.72)) * sc;
        const py = forkY + (2.26 + (i >= 14 ? 0.42 : (((h >>> 8) & 15) / 15.0) * 0.42)) * sc;
        const bSc = (0.96 + (((h >>> 12) & 7) / 7.0) * 0.28) * sc;
        const sunBias = Math.cos(ang) * 0.08 + Math.sin(ang) * 0.06;
        emitOakBough(
          forkX + Math.cos(ang) * rad,
          py,
          forkZ + Math.sin(ang) * rad,
          ang,
          -0.06 + (((h >>> 16) & 7) / 7.0) * 0.14,
          ((((h >>> 19) & 7) / 7.0) - 0.5) * 0.22,
          bSc,
          0.88 + sunBias,
          1.07
        );
      }
    }
  }

  /**
   * Graceful Riverbank Weeping Willow (_stampRiverbankWeepingWillow):
   * Leaning gnarled riverside trunk + 6 arching umbrella limbs draped in 76 cascading,
   * wind-swaying 0.055m pendulous willow fronds (sunlit golden-green dome -> misty emerald weeping tips).
   */
  _stampRiverbankWeepingWillow(painter, wx, baseY, wz, scale = 1.0) {
    const sc = clamp(scale, 0.85, 1.25);
    const maxReach = 3.6 * sc;
    if (!painter.overlapsM(wx - maxReach, wz - maxReach, wx + maxReach, wz + maxReach)) return;

    const treeSeed = hash3i(Math.round(wx * 4), 311, Math.round(wz * 4));
    const leanAng = ((treeSeed & 63) / 63.0) * Math.PI * 2;
    const leanX = Math.cos(leanAng) * 0.48 * sc;
    const leanZ = Math.sin(leanAng) * 0.48 * sc;
    const boughs = painter.boughCollector;
    const barkFn = (vx, vy, vz) => ((hash3i(vx, vy >> 1, vz) & 1) ? 0x523924 : 0x3f2a19);

    for (let r = 0; r < 4; r++) {
      const ang = (r / 4) * Math.PI * 2 + (treeSeed & 7) * 0.22;
      painter.lineM(
        wx, baseY + 0.38 * sc, wz,
        wx + Math.cos(ang) * 0.85 * sc, baseY - 0.18, wz + Math.sin(ang) * 0.85 * sc,
        0.19 * sc, barkFn
      );
    }

    const midX = wx + leanX * 0.6;
    const midZ = wz + leanZ * 0.6;
    const midY = baseY + 1.45 * sc;
    const crownX = wx + leanX;
    const crownZ = wz + leanZ;
    const crownY = baseY + 2.75 * sc;

    painter.lineM(wx, baseY - 0.2, wz, midX, midY, midZ, 0.38 * sc, barkFn);
    painter.lineM(midX, midY, midZ, crownX, crownY, crownZ, 0.29 * sc, barkFn);

    const archCount = 6;
    const rotOff = ((treeSeed >>> 6) & 63) * 0.1;

    for (let a = 0; a < archCount; a++) {
      const ang = rotOff + (a / archCount) * Math.PI * 2 + (((hash3i(a, 13, treeSeed) & 15) / 15.0) - 0.5) * 0.22;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const reach = (1.65 + (a & 1) * 0.32) * sc;
      const apexX = crownX + ca * (reach * 0.58);
      const apexY = crownY + 1.18 * sc;
      const apexZ = crownZ + sa * (reach * 0.58);
      const tipX = crownX + ca * reach;
      const tipY = crownY + 0.62 * sc;
      const tipZ = crownZ + sa * reach;

      painter.lineM(crownX, crownY - 0.1 * sc, crownZ, apexX, apexY, apexZ, 0.16 * sc, barkFn);
      painter.lineM(apexX, apexY, apexZ, tipX, tipY, tipZ, 0.10 * sc, barkFn);

      if (boughs) {
        const yawOut = Math.atan2(ca, sa);

        // Sunlit dome crest puffs along upper arch
        if (apexX >= painter.minX && apexX < painter.maxX && apexZ >= painter.minZ && apexZ < painter.maxZ) {
          boughs.push({
            wx: apexX,
            wy: apexY + 0.14 * sc,
            wz: apexZ,
            yaw: yawOut,
            pitch: 0.18,
            roll: 0.0,
            sx: 1.15 * sc,
            sy: 0.95 * sc,
            sz: 1.18 * sc,
            col: WILLOW_FROND_PALETTE[3],
            gain: 1.06,
          });
        }

        // 10 Cascading pendulous willow curtains hanging gracefully from each arching limb (60 total + 16 crest = 76)
        for (let strand = 0; strand < 2; strand++) {
          const sAng = ang + (strand === 0 ? -0.18 : 0.18);
          const sca = Math.cos(sAng);
          const ssa = Math.sin(sAng);
          const sRadBase = reach * (strand === 0 ? 0.78 : 1.02);
          const sStartY = (strand === 0 ? apexY : tipY) + 0.05 * sc;
          const sYaw = Math.atan2(sca, ssa);

          for (let lv = 0; lv < 5; lv++) {
            const lt = lv / 4;
            const wxB = crownX + sca * (sRadBase + lt * 0.22 * sc);
            const wzB = crownZ + ssa * (sRadBase + lt * 0.22 * sc);
            const wyB = sStartY - lt * 1.85 * sc;
            if (wxB < painter.minX || wxB >= painter.maxX || wzB < painter.minZ || wzB >= painter.maxZ) continue;
            const col = lt < 0.35
              ? lerpRgbHex(WILLOW_FROND_PALETTE[3], WILLOW_FROND_PALETTE[2], lt / 0.35)
              : lt < 0.72
                ? lerpRgbHex(WILLOW_FROND_PALETTE[2], WILLOW_FROND_PALETTE[1], (lt - 0.35) / 0.37)
                : lerpRgbHex(WILLOW_FROND_PALETTE[1], WILLOW_FROND_PALETTE[0], (lt - 0.72) / 0.28);
            const taper = (1.0 - lt * 0.26) * sc;
            boughs.push({
              wx: wxB,
              wy: wyB,
              wz: wzB,
              yaw: sYaw,
              pitch: 0.84 + lt * 0.34,
              roll: (strand === 0 ? -0.12 : 0.12),
              sx: 0.72 * taper,
              sy: 0.74 * taper,
              sz: 1.42 * taper,
              col,
              gain: 1.04 - lt * 0.10,
            });
          }
        }
      }
    }

    // Upper central willow crown dome puffs
    if (boughs && crownX >= painter.minX && crownX < painter.maxX && crownZ >= painter.minZ && crownZ < painter.maxZ) {
      for (let c = 0; c < 10; c++) {
        const cAng = rotOff + (c / 10) * Math.PI * 2;
        const cRad = (c < 3 ? 0.22 : 0.72) * sc;
        const bx = crownX + Math.cos(cAng) * cRad;
        const bz = crownZ + Math.sin(cAng) * cRad;
        if (bx < painter.minX || bx >= painter.maxX || bz < painter.minZ || bz >= painter.maxZ) continue;
        boughs.push({
          wx: bx,
          wy: crownY + (c < 3 ? 1.38 : 1.05) * sc,
          wz: bz,
          yaw: cAng,
          pitch: 0.10,
          roll: 0.0,
          sx: 1.08 * sc,
          sy: 0.96 * sc,
          sz: 1.12 * sc,
          col: WILLOW_FROND_PALETTE[3],
          gain: 1.08,
        });
      }
    }
  }

  /* ------------------------------------------------------------------------
   * Pass 3: Handcrafted Architectural Dioramas, Bridges, Stairs & Ladders
   * ---------------------------------------------------------------------- */

  _paintChunkStructures(painter, cx, cz, features, chunkProps) {
    if (features && features.structures && features.structures.length > 0) {
      const visited = new Set();
      for (const st of features.structures) {
        if (visited.has(st.id)) continue;
        visited.add(st.id);

        switch (st.type) {
          case 'stone_arch_bridge':
            this._stampStoneArchBridge(painter, st, chunkProps);
            break;
          case 'wood_suspension_bridge':
            this._stampWoodSuspensionBridge(painter, st);
            break;
          case 'blacksmith_smithy':
            this._stampBlacksmithAndMill(painter, st, cx, cz, chunkProps);
            break;
          case 'half_timbered_inn':
            this._stampHalfTimberedInn(painter, st, cx, cz, chunkProps);
            break;
          case 'watchtower_ruin':
            this._stampWatchtowerRuin(painter, st);
            break;
          case 'caravan_camp':
            this._stampCaravanArrivalWagon(painter, st);
            break;
          case 'wooden_ladder':
            this._stampWoodenCliffLadder(painter, st.ladder);
            break;
          case 'walled_town_fortifications':
            this._stampWalledTownFortifications(painter, st, chunkProps);
            break;
          case 'gothic_chapel':
            this._stampGothicChapel(painter, st, chunkProps);
            break;
          case 'town_market_plaza':
            this._stampTownMarketAndApothecary(painter, st, chunkProps);
            break;
          case 'sunken_abbey_ruins':
            this._stampSunkenAbbey(painter, st, chunkProps);
            break;
          case 'goblin_outpost':
            this._stampGoblinOutpost(painter, st, chunkProps);
            break;
          case 'silverwatch_keep':
            this._stampSilverwatchKeep(painter, st, chunkProps);
            break;
          case 'abyss_cathedral':
            this._stampAbyssCathedral(painter, st, cx, cz, chunkProps);
            break;
          case 'wild_campsite':
            this._stampWildCampsite(painter, st);
            break;
          default:
            break;
        }
      }
    }

    if (features && Array.isArray(features.anchors)) {
      for (let i = 0; i < features.anchors.length; i++) {
        const anc = features.anchors[i];
        if (anc && anc.id === 'anchor_high_town') {
          this._stampHighTownSouthGateApproach(painter, anc.x, anc.z, chunkProps);
        }
      }
    }

    if (painter.overlapsM(-22, -22, 26, 15)) {
      this._stampGorgeLimestoneButtresses(painter);

      this._stampCurbedStoneStairs(painter, 10.0, 5.5, 2.5, 13.0, 6.5, 6.5, 'x');
      this._stampCurbedStoneStairs(painter, -10.8, 5.5, 2.5, -13.2, 6.0, 6.5, 'x');
      this._stampCurbedStoneStairs(painter, 19.75, 6.5, -9.5, 23.25, 9.5, -13.25, 'z');
      this._stampCurbedStoneStairs(painter, -11.2, 8.5, -12.75, -9.75, 9.5, -14.85, 'z');
      this._stampCurbedStoneStairs(painter, 9.75, 8.5, -12.75, 11.2, 9.5, -14.85, 'z');
      this._stampCurbedStoneStairs(painter, -11.25, 6.0, -2.5, -8.75, 4.25, 0.75, 'z');
      this._stampCurbedStoneStairs(painter, -10.5, 5.5, 7.25, -8.5, 3.0, 11.75, 'z');
    }

    this._stampGuildHallForecourtPlazas(painter, chunkProps);
  }

  /**
   * Stamps level Staggered-Granite Adventurers' Guild Forecourt Plazas, Grey-Star Compass Mosaics,
   * Curbed Welcome Steps, Street Lanterns, and Connecting Walkways across Starter Mill Gorge,
   * Ravencrown High Town, and Silverwatch Highland Keep, carving any stray clutter above plaza grade.
   */
  _stampGuildHallForecourtPlazas(painter, chunkProps = null) {
    const staggeredGraniteFn = (vx, vy, vz) => {
      const row = vz >> 1;
      const stag = (row & 1) * 2;
      if (((vx + stag) & 3) === 0 || (vz & 1) === 0 && ((vx + row * 3) % 7 === 0)) {
        return 0x615a50;
      }
      return COBBLE_STONE_PALETTE[hash3i((vx + stag) >> 1, vy, row) & 3];
    };
    const graniteCurbFn = (vx, vy, vz) => COBBLE_CURB_PALETTE[hash3i(vx >> 1, vy, vz >> 1) & 3];
    const rubbleSkirtFn = (vx, vy, vz) => TUDOR_STONE_BASE[hash3i(vx >> 1, vy, vz >> 1) & 3];

    // 1. Starter Mill Gorge — East-South Riverside Terrace Guild Hall Forecourt Plaza & Connecting Avenue
    //    Building center: (26.0, 6.50, 25.0), Building AABB: [19.4..32.6, 19.6..30.4]
    //    Forecourt Plaza: [18.0..33.4, 18.8..34.8] @ Y = 6.50m + Connecting Avenue [18.2..21.2, 9.6..19.2]
    if (painter.overlapsM(17.2, 9.2, 34.4, 36.8, 1.0)) {
      const plazaY = 6.50;
      // Clear any surface rocks/flora above Y = 6.50m inside the Guild Hall & Forecourt footprint
      painter.carveM(17.8, plazaY, 18.6, 33.6, 19.0, 35.0);
      painter.carveM(18.0, plazaY, 9.8, 21.4, 14.0, 19.0);

      // Deeply grounded battered rubble-stone terrace retaining base (Y = 4.50..6.25m) + staggered granite paving (6.25..6.50m)
      painter.boxM(18.0, 4.50, 18.8, 33.4, plazaY - 0.25, 34.8, rubbleSkirtFn);
      painter.boxM(18.0, plazaY - 0.25, 18.8, 33.4, plazaY, 34.8, staggeredGraniteFn);

      // Dressed chamfered granite perimeter curbstones & low corner stone bollards (zero obstructive fences!)
      painter.boxM(17.85, 4.50, 18.75, 18.35, plazaY + 0.06, 34.85, graniteCurbFn);
      painter.boxM(33.05, 4.50, 18.75, 33.55, plazaY + 0.06, 34.85, graniteCurbFn);
      painter.boxM(17.85, 4.50, 34.40, 22.80, plazaY + 0.06, 34.90, graniteCurbFn);
      painter.boxM(29.20, 4.50, 34.40, 33.55, plazaY + 0.06, 34.90, graniteCurbFn);
      for (const [bx, bz] of [[18.2, 34.55], [33.2, 34.55], [18.2, 19.0], [33.2, 19.0]]) {
        painter.boxM(bx - 0.32, plazaY, bz - 0.32, bx + 0.32, plazaY + 0.58, bz + 0.32, 0xa89e8d);
      }

      // Inlaid Grey-Star Eight-Pointed Compass Rose Granite Mosaic right before the South Welcome Steps (26.0, 32.5)
      const mcx = 26.0;
      const mcz = 32.5;
      if (painter.overlapsM(mcx - 2.4, mcz - 2.4, mcx + 2.4, mcz + 2.4, 0.25)) {
        const topVy = Math.floor(plazaY * 4) - 1;
        for (let vz = Math.floor((mcz - 2.1) * 4); vz <= Math.ceil((mcz + 2.1) * 4); vz++) {
          for (let vx = Math.floor((mcx - 2.1) * 4); vx <= Math.ceil((mcx + 2.1) * 4); vx++) {
            const dx = (vx + 0.5) * 0.25 - mcx;
            const dz = (vz + 0.5) * 0.25 - mcz;
            const r = Math.hypot(dx, dz);
            if (r > 2.05) continue;
            const onCross = Math.abs(dx) < 0.22 || Math.abs(dz) < 0.22 || Math.abs(Math.abs(dx) - Math.abs(dz)) < 0.20;
            const col = r < 0.38
              ? 0xeab308
              : Math.abs(r - 1.85) < 0.22
                ? 0xd6cbb5
                : onCross
                  ? 0xe2e8f0
                  : 0x334155;
            painter.setV(vx, topVy, vz, col);
          }
        }
      }

      // South Forecourt Transition Granite Steps (Y = 6.50m -> 6.00m) + Flanking Street Lanterns
      this._stampCurbedStoneStairs(painter, 22.8, plazaY, 34.6, 29.2, 6.00, 36.4, 'z', 1.6, 'cobble');
      this._stampStreetLanternPost(painter, 21.4, 34.1, plazaY, chunkProps, 0.0);
      this._stampStreetLanternPost(painter, 30.6, 34.1, plazaY, chunkProps, Math.PI);

      // Staggered-Granite Connecting Walkway linking Forecourt West Promenade straight north to East Bridge Highway (z = 9.6..19.0)
      painter.boxM(18.2, 5.20, 9.6, 21.2, plazaY - 0.25, 19.0, rubbleSkirtFn);
      painter.boxM(18.4, plazaY - 0.25, 9.6, 21.0, plazaY, 19.0, staggeredGraniteFn);
      painter.boxM(18.15, 5.50, 9.8, 18.45, plazaY + 0.04, 19.0, graniteCurbFn);
      painter.boxM(20.95, 5.50, 9.8, 21.25, plazaY + 0.04, 19.0, graniteCurbFn);
    }

    // 2. Ravencrown Fortified Border Town — North Artisan Terrace Grand Guild Headquarters Forecourt Apron
    const highTown =
      this.macroGraph && this.macroGraph.anchorMap && typeof this.macroGraph.anchorMap.get === 'function'
        ? this.macroGraph.anchorMap.get('anchor_high_town')
        : null;
    if (highTown && typeof highTown.x === 'number') {
      const hgx = highTown.x - 3.8;
      const hgz = highTown.z - 22.8;
      const hgy = 7.50;
      if (painter.overlapsM(hgx - 7.2, hgz - 6.0, hgx + 7.2, hgz + 7.4, 0.75)) {
        painter.carveM(hgx - 6.8, hgy, hgz - 5.6, hgx + 6.8, 20.5, hgz + 6.4);
        painter.boxM(hgx - 6.8, 6.20, hgz - 5.6, hgx + 6.8, hgy - 0.25, hgz + 6.6, rubbleSkirtFn);
        painter.boxM(hgx - 6.8, hgy - 0.25, hgz - 5.6, hgx + 6.8, hgy, hgz + 6.6, staggeredGraniteFn);
      }
    }

    // 3. Silverwatch Highland Keep — White-Granite Citadel Guild Branch Forecourt Plaza & Connecting Walk (190.0, 8.00, 144.0)
    if (painter.overlapsM(173.0, 137.0, 198.5, 156.8, 1.0)) {
      const kgy = 8.00;
      const whiteGranitePavFn = (vx, vy, vz) => {
        const row = vz >> 1;
        const stag = (row & 1) * 2;
        if (((vx + stag) & 3) === 0) return 0x64748b;
        return [0xcbd5e1, 0xdbe4ee, 0x94a3b8, 0xe2e8f0][hash3i((vx + stag) >> 1, vy, row) & 3];
      };
      const talusGraniteFn = (vx, vy, vz) => [0x64748b, 0x94a3b8, 0x475569, 0xcbd5e1][hash3i(vx >> 1, vy, vz >> 1) & 3];

      painter.carveM(182.4, kgy, 138.0, 197.6, 21.0, 154.2);
      painter.boxM(182.4, 5.60, 138.0, 197.6, kgy - 0.25, 154.2, talusGraniteFn);
      painter.boxM(182.4, kgy - 0.25, 138.0, 197.6, kgy, 154.2, whiteGranitePavFn);
      painter.boxM(182.2, 5.60, 137.85, 182.7, kgy + 0.06, 154.3, 0xe2e8f0);
      painter.boxM(197.3, 5.60, 137.85, 197.8, kgy + 0.06, 154.3, 0xe2e8f0);

      this._stampCurbedStoneStairs(painter, 186.8, kgy, 154.0, 193.2, 7.25, 156.2, 'z', 1.8, 'granite');
      this._stampStreetLanternPost(painter, 185.4, 153.6, kgy, chunkProps, 0.0);
      this._stampStreetLanternPost(painter, 194.6, 153.6, kgy, chunkProps, Math.PI);

      // Connecting White-Granite Walkway heading west toward Silverwatch Keep East Flank
      painter.carveM(173.5, kgy, 149.6, 182.6, 13.0, 152.8);
      painter.boxM(173.5, 6.20, 149.8, 182.6, kgy - 0.25, 152.6, talusGraniteFn);
      painter.boxM(173.5, kgy - 0.25, 149.8, 182.6, kgy, 152.6, whiteGranitePavFn);
    }
  }

  _stampGorgeLimestoneButtresses(painter) {
    const crags = [
      { x0: -5.5, x1: -3.8, z0: -10.0, z1: -7.8, y0: 1.8, y1: 5.75 },
      { x0:  3.8, x1:  5.6, z0: -10.2, z1: -7.6, y0: 1.8, y1: 6.25 },
      { x0: -5.2, x1: -3.7, z0: -2.4,  z1: -0.4, y0: 1.8, y1: 5.50 },
      { x0:  3.9, x1:  5.8, z0: -4.8,  z1: -2.4, y0: 1.8, y1: 6.25 },
      { x0: -5.6, x1: -3.9, z0:  7.0,  z1:  8.8, y0: 1.8, y1: 5.00 },
      { x0:  4.0, x1:  5.8, z0:  6.9,  z1:  8.9, y0: 1.8, y1: 5.50 },
      { x0: -5.2, x1: -3.5, z0: -19.8, z1: -17.6, y0: 5.2, y1: 9.25 },
      { x0:  3.6, x1:  5.4, z0: -19.8, z1: -17.5, y0: 5.2, y1: 9.25 },
    ];

    const rockFn = (vx, vy, vz) => sampleLimestoneCliffColor(vx, vy, vz, 1, vy <= 10);
    const mossFn = (vx, vy, vz) => MOSS_LEDGE_PALETTE[hash3i(vx, vy, vz) & 3];

    for (let i = 0; i < crags.length; i++) {
      const c = crags[i];
      if (!painter.overlapsM(c.x0, c.z0, c.x1, c.z1, 0.75)) continue;
      painter.boxM(c.x0, c.y0, c.z0, c.x1, c.y1, c.z1, rockFn);
      const midX = (c.x0 + c.x1) * 0.5;
      painter.boxM(
        c.x0 < 0 ? midX - 0.25 : c.x0,
        c.y0,
        c.z0 + 0.35,
        c.x0 < 0 ? c.x1 + 0.3 : midX + 0.25,
        c.y1 - 0.75,
        c.z1 - 0.35,
        rockFn
      );
      painter.boxM(c.x0, c.y1, c.z0, c.x1, c.y1 + 0.25, c.z1, mossFn);
      const midZ = (c.z0 + c.z1) * 0.5;
      if (painter.cragFernCollector && midX >= painter.minX && midX < painter.maxX && midZ >= painter.minZ && midZ < painter.maxZ) {
        painter.cragFernCollector.push({
          wx: midX,
          wy: c.y1 + 0.25,
          wz: midZ,
          yaw: i * 1.15,
          scale: 1.12,
        });
      }
    }
  }

  _stampCurbedStoneStairs(painter, x0, y0, z0, x1, y1, z1, rampAxis = 'x', skirtDepth = 0.85, theme = 'cobble') {
    if (!painter.overlapsM(x0, z0, x1, z1, 0.95)) return;
    const minX = Math.min(x0, x1);
    const maxX = Math.max(x0, x1);
    const minZ = Math.min(z0, z1);
    const maxZ = Math.max(z0, z1);
    const steps = Math.max(2, Math.round(Math.abs(y1 - y0) / 0.25));
    const effSkirt = Math.max(0.85, skirtDepth);

    let treadFn;
    let stringerFn;
    let capCol;
    if (theme === 'granite') {
      treadFn = (vx, vy, vz) => {
        const h = hash3i(vx >> 1, vy, vz >> 1);
        return [0xcbd5e1, 0xdbe4ee, 0x94a3b8, 0xe2e8f0][h & 3];
      };
      stringerFn = (vx, vy, vz) => [0x94a3b8, 0xcbd5e1, 0x64748b, 0xdbe4ee][hash3i(vx >> 1, vy, vz >> 1) & 3];
      capCol = 0xf1f5f9;
    } else if (theme === 'obsidian') {
      treadFn = (vx, vy, vz) => {
        const h = hash3i(vx >> 1, vy, vz >> 1);
        return [0x1e1e24, 0x27272a, 0x18181b, 0x323238][h & 3];
      };
      stringerFn = (vx, vy, vz) => [0x18181b, 0x27272a, 0x0f172a, 0x3f3f46][hash3i(vx >> 1, vy, vz >> 1) & 3];
      capCol = 0x78350f;
    } else if (theme === 'mossy') {
      treadFn = (vx, vy, vz) => {
        const h = hash3i(vx >> 1, vy, vz >> 1);
        return (h % 4) === 0 ? MOSS_LEDGE_PALETTE[h & 3] : COBBLE_STONE_PALETTE[h & 3];
      };
      stringerFn = (vx, vy, vz) => {
        const h = hash3i(vx >> 1, vy, vz >> 1);
        return (h % 5) === 0 ? MOSS_LEDGE_PALETTE[h & 3] : TUDOR_STONE_BASE[h & 3];
      };
      capCol = 0x8c8273;
    } else {
      treadFn = (vx, vy, vz) => {
        const h = hash3i(vx >> 1, vy, vz >> 1);
        return (h % 19) === 0 ? 0x556932 : COBBLE_STONE_PALETTE[h & 3];
      };
      stringerFn = (vx, vy, vz) => TUDOR_STONE_BASE[hash3i(vx >> 1, vy, vz >> 1) & 3];
      capCol = 0xa89d8c;
    }

    for (let i = 0; i <= steps; i++) {
      const t0 = i / (steps + 1);
      const t1 = (i + 1) / (steps + 1);
      const sy = Math.round((y0 + (y1 - y0) * (i / steps)) * 4) * 0.25;
      if (rampAxis === 'x') {
        const sxA = x0 + (x1 - x0) * t0;
        const sxB = x0 + (x1 - x0) * t1;
        painter.boxM(sxA, sy - effSkirt, minZ, sxB, sy, maxZ, treadFn);
        painter.boxM(sxA, sy - effSkirt, minZ - 0.38, sxB, sy + 0.35, minZ + 0.12, stringerFn);
        painter.boxM(sxA, sy + 0.35, minZ - 0.42, sxB, sy + 0.52, minZ + 0.15, capCol);
        painter.boxM(sxA, sy - effSkirt, maxZ - 0.12, sxB, sy + 0.35, maxZ + 0.38, stringerFn);
        painter.boxM(sxA, sy + 0.35, maxZ - 0.15, sxB, sy + 0.52, maxZ + 0.42, capCol);
      } else {
        const szA = z0 + (z1 - z0) * t0;
        const szB = z0 + (z1 - z0) * t1;
        painter.boxM(minX, sy - effSkirt, szA, maxX, sy, szB, treadFn);
        painter.boxM(minX - 0.38, sy - effSkirt, szA, minX + 0.12, sy + 0.35, szB, stringerFn);
        painter.boxM(minX - 0.42, sy + 0.35, szA, minX + 0.15, sy + 0.52, szB, capCol);
        painter.boxM(maxX - 0.12, sy - effSkirt, szA, maxX + 0.38, sy + 0.35, szB, stringerFn);
        painter.boxM(maxX - 0.15, sy + 0.35, szA, maxX + 0.42, sy + 0.52, szB, capCol);
      }
    }
  }

  _stampStoneArchBridge(painter, st, chunkProps = null) {
    if (!painter.overlapsM(st.minX, st.minZ, st.maxX, st.maxZ, 1.25)) return;
    const z0 = 2.25;
    const z1 = 6.75;
    const deckY = 5.5;
    const vz0 = Math.floor(z0 * 4);
    const vz1 = Math.floor(z1 * 4) - 1;
    const deckVy = Math.floor(deckY * 4) - 1;

    const archCenterY = 0.80;
    const rIn = 3.95;
    const rOut = 4.70;

    const spandrelStone = (vx, vy, vz) => TUDOR_STONE_BASE[hash3i(vx >> 1, vy, vz >> 1) & 3];

    const vxStart = Math.max(-42, painter.vx0);
    const vxEnd = Math.min(41, painter.vx1);

    for (let vx = vxStart; vx <= vxEnd; vx++) {
      const wx = (vx + 0.5) * 0.25;
      const absX = Math.abs(wx);

      let soffitY = 1.0;
      if (absX < rIn) {
        soffitY = archCenterY + Math.sqrt(Math.max(0, rIn * rIn - absX * absX));
      }
      const minVy = Math.max(4, Math.floor(soffitY * 4));

      for (let vy = minVy; vy <= deckVy; vy++) {
        const wy = (vy + 0.5) * 0.25;
        const dyArch = wy - archCenterY;
        const rArch = Math.hypot(wx, dyArch);
        const inArchRing = rArch >= rIn - 0.12 && rArch <= rOut && wy >= 1.65;

        let voussoirCol = 0xa89d8c;
        if (inArchRing) {
          const theta = Math.atan2(dyArch, wx);
          const wedgeIdx = Math.floor((theta / Math.PI) * 17);
          voussoirCol = (wedgeIdx & 1) ? 0xa89d8c : 0x8f8475;
        }

        for (let vz = vz0; vz <= vz1; vz++) {
          if (vy === deckVy) {
            painter.setV(vx, vy, vz, sampleIrregularCobbleColor(vx, vz, 0.95));
          } else if (inArchRing && (vz === vz0 || vz === vz1)) {
            painter.setV(vx, vy, vz, voussoirCol);
            painter.setV(vx, vy, vz === vz0 ? vz0 - 1 : vz1 + 1, voussoirCol);
          } else if (vy <= minVy + 1 && absX < rIn + 0.25) {
            painter.setV(vx, vy, vz, ((vx + (vz >> 1)) & 1) ? 0x786f62 : 0x696155);
          } else if (vz === vz0 || vz === vz1) {
            painter.setV(vx, vy, vz, spandrelStone(vx, vy, vz));
          } else {
            painter.setV(vx, vy, vz, 0x756c61);
          }
        }
      }
    }

    painter.boxM(-0.50, 4.45, z0 - 0.35, 0.50, 5.55, z0 + 0.25, 0xbab09e);
    painter.boxM(-0.50, 4.45, z1 - 0.25, 0.50, 5.55, z1 + 0.35, 0xbab09e);

    for (const sideX of [-4.45, 4.45]) {
      painter.boxM(sideX - 0.65, 1.5, z0 - 0.55, sideX + 0.65, 4.75, z0 + 0.15, spandrelStone);
      painter.boxM(sideX - 0.42, 1.5, z0 - 0.80, sideX + 0.42, 3.85, z0 - 0.50, 0x94897c);
      painter.boxM(sideX - 0.65, 1.5, z1 - 0.15, sideX + 0.65, 4.75, z1 + 0.55, spandrelStone);
      painter.boxM(sideX - 0.42, 1.5, z1 + 0.50, sideX + 0.42, 3.85, z1 + 0.80, 0x94897c);
    }

    for (const [pzA, pzB, outShift] of [[z0 - 0.05, z0 + 0.30, -0.06], [z1 - 0.30, z1 + 0.05, 0.06]]) {
      painter.boxM(-7.25, deckY, pzA, 7.25, deckY + 0.50, pzB, spandrelStone);
      for (let mx = -7.0; mx <= 6.5; mx += 1.5) {
        painter.boxM(mx, deckY + 0.50, pzA + outShift, mx + 0.95, deckY + 0.78, pzB + outShift, 0xa89d8c);
      }
      for (const px of [-7.25, -3.75, 0.0, 3.75, 7.0]) {
        painter.boxM(px - 0.28, deckY, pzA - 0.08, px + 0.28, deckY + 0.95, pzB + 0.08, 0x9c9282);
      }
    }

    for (const [ax0, ax1] of [[-10.25, -7.5], [7.5, 10.25]]) {
      for (const rz of [z0 + 0.12, z1 - 0.12]) {
        painter.boxM(ax0, deckY + 0.42, rz - 0.10, ax1, deckY + 0.58, rz + 0.10, WARM_OAK_PLANK);
        painter.boxM(ax0, deckY + 0.78, rz - 0.10, ax1, deckY + 0.94, rz + 0.10, WARM_OAK_PLANK);
        for (let px = ax0; px <= ax1 + 0.05; px += 1.35) {
          painter.boxM(px - 0.14, deckY, rz - 0.14, px + 0.14, deckY + 1.08, rz + 0.14, DARK_OAK_TIMBER);
        }
      }
    }

    // Mount 0.045m high-precision wrought-iron scrollwork curved-arm lanterns atop the 4 stone parapet piers,
    // arching gracefully inward over the cobblestone bridge deck!
    if (chunkProps) {
      for (const lx of [-7.25, 7.0]) {
        this._attachWroughtIronLanternProp(painter, chunkProps, lx, deckY + 0.95, z0 + 0.125, -Math.PI * 0.5, 'bridge');
        this._attachWroughtIronLanternProp(painter, chunkProps, lx, deckY + 0.95, z1 - 0.125, Math.PI * 0.5, 'bridge');
      }
    }

    const vineColumns = [-5.4, -5.15, -3.6, -3.35, 3.35, 3.6, 5.15, 5.4, 6.2];
    for (let i = 0; i < vineColumns.length; i++) {
      const vx = Math.floor(vineColumns[i] * 4);
      const len = 5 + ((i * 3) % 7);
      const topV = deckVy + 1;
      for (let d = 0; d < len; d++) {
        painter.setIfAirV(vx, topV - d, vz0 - 1, VINE_FOLIAGE_PALETTE[(i + d) & 3]);
        painter.setIfAirV(vx, topV - d, vz1 + 1, VINE_FOLIAGE_PALETTE[(i + d + 1) & 3]);
      }
    }
  }

  _stampWoodSuspensionBridge(painter, st) {
    if (!painter.overlapsM(st.minX, st.minZ, st.maxX, st.maxZ, 1.5)) return;
    const z0 = -12.60;
    const z1 = -10.40;
    const deckY = st.deckY ?? 8.5;
    const ashlarFn = (vx, vy, vz) => TUDOR_STONE_BASE[hash3i(vx >> 1, vy, vz >> 1) & 3];

    painter.boxM(-11.5, 5.8, z0 - 0.30, -9.55, deckY, z1 + 0.30, ashlarFn);
    painter.boxM(-11.6, deckY - 0.30, z0 - 0.38, -9.45, deckY, z1 + 0.38, 0x9c9282);
    painter.boxM(9.55, 6.2, z0 - 0.30, 11.5, deckY, z1 + 0.30, ashlarFn);
    painter.boxM(9.45, deckY - 0.30, z0 - 0.38, 11.6, deckY, z1 + 0.38, 0x9c9282);

    for (const bz of [z0 + 0.25, z1 - 0.25]) {
      painter.lineM(-9.6, deckY - 1.55, bz, -7.75, deckY - 0.22, bz, 0.16, DARK_OAK_TIMBER);
      painter.lineM(9.6, deckY - 1.55, bz, 7.75, deckY - 0.22, bz, 0.16, DARK_OAK_TIMBER);
    }

    painter.boxM(-10.5, deckY - 0.42, z0 + 0.22, 10.5, deckY - 0.18, z0 + 0.48, DARK_OAK_TIMBER);
    painter.boxM(-10.5, deckY - 0.42, z1 - 0.48, 10.5, deckY - 0.18, z1 - 0.22, DARK_OAK_TIMBER);

    for (let x = -10.25; x <= 10.0; x += 0.50) {
      const idx = Math.round(x * 2);
      const plankCol = CEDAR_SHINGLE_PALETTE[Math.abs(idx) & 3];
      painter.boxM(x, deckY - 0.25, z0 + 0.08, x + 0.28, deckY, z1 - 0.08, plankCol);
    }

    for (const px of [-10.15, 10.15]) {
      for (const pz of [z0 - 0.05, z1 - 0.22]) {
        painter.boxM(px - 0.22, deckY - 0.5, pz, px + 0.22, deckY + 2.05, pz + 0.28, DARK_OAK_TIMBER);
      }
      painter.boxM(px - 0.16, deckY + 1.55, z1 + 0.05, px + 0.16, deckY + 1.92, z1 + 0.35, 0xffb347, MAT_EMISSIVE);
    }

    for (let x = -8.0; x <= 8.0; x += 2.0) {
      for (const rz of [z0 + 0.04, z1 - 0.22]) {
        painter.boxM(x - 0.13, deckY - 0.25, rz, x + 0.13, deckY + 1.12, rz + 0.20, DARK_OAK_TIMBER);
      }
    }

    for (let x = -10.0; x < 10.0; x += 1.0) {
      const t0 = x / 10.15;
      const t1 = (x + 1.0) / 10.15;
      const sag0 = deckY + 0.92 + 0.98 * (t0 * t0);
      const sag1 = deckY + 0.92 + 0.98 * (t1 * t1);
      const mid0 = deckY + 0.50 + 0.42 * (t0 * t0);
      const mid1 = deckY + 0.50 + 0.42 * (t1 * t1);

      for (const rz of [z0 + 0.12, z1 - 0.12]) {
        painter.lineM(x, sag0, rz, x + 1.0, sag1, rz, 0.11, 0x9c7a54);
        painter.lineM(x, mid0, rz, x + 1.0, mid1, rz, 0.09, 0x7a5b43);
        if ((Math.round(x) & 1) === 0) {
          painter.lineM(x, deckY, rz, x, sag0, rz, 0.08, 0x8c6b50);
        }
      }
    }
  }

  _stampBlacksmithAndMill(painter, st, cx, cz, chunkProps) {
    const baseY = 6.0;
    const wc = st.waterwheelCenter || { x: -6.3, y: 5.25, z: -6.2, radius: 2.45 };

    if (painter.overlapsM(st.minX, st.minZ, st.maxX, st.maxZ, 2.2)) {
      const stoneFn = (vx, vy, vz) => TUDOR_STONE_BASE[hash3i(vx >> 1, vy, vz >> 1) & 3];
      const plasterFn = (vx, vy, vz) => TUDOR_LIME_PLASTER[hash3i(vx >> 1, vy >> 1, vz >> 1) % 3];
      const shingleFn = (vx, vy, vz) => sampleCedarShingleColor(vx, vy, vz, 13);

      painter.boxM(-21.5, baseY - 0.5, -10.5, -11.25, baseY, -1.5, (vx, vy, vz) =>
        sampleIrregularCobbleColor(vx, vz, 0.92)
      );

      painter.boxM(-21.5, baseY, -10.5, -11.75, baseY + 2.75, -8.75, stoneFn);
      painter.boxM(-21.5, baseY, -10.5, -19.75, baseY + 2.75, -3.25, stoneFn);
      painter.boxM(-21.5, baseY, -4.0, -16.75, baseY + 2.75, -3.25, stoneFn);
      painter.boxM(-14.75, baseY + 0.95, -9.05, -13.0, baseY + 2.10, -8.68, 0xffb347, MAT_EMISSIVE);
      painter.boxM(-13.95, baseY + 0.95, -8.85, -13.80, baseY + 2.10, -8.62, DARK_OAK_TIMBER);
      painter.boxM(-14.80, baseY + 1.48, -8.85, -12.95, baseY + 1.64, -8.62, DARK_OAK_TIMBER);

      const y2 = baseY + 2.75;
      const hx0 = -21.75, hx1 = -11.5;
      const hz0 = -10.75, hz1 = -3.25;
      painter.boxM(hx0, y2 - 0.22, hz0, hx1, y2 + 0.05, hz1, DARK_OAK_TIMBER);

      const smithyTudorFn = (vx, vy, vz) => {
        const wx = vx * 0.25, wy = vy * 0.25, wz = vz * 0.25;
        const isCorner = (wx < hx0 + 0.35 || wx > hx1 - 0.35) && (wz < hz0 + 0.35 || wz > hz1 - 0.35);
        const isStud = ((vx & 7) === 0) || ((vz & 7) === 0);
        const isBeam = wy > y2 + 1.48 || Math.abs(wy - (y2 + 0.85)) < 0.16;
        const dyRel = wy - y2;
        const isBrace = Math.abs((((vx - Math.floor(hx0 * 4)) & 15) * 0.25) - dyRel * 1.2) < 0.26;
        if (isCorner || isStud || isBeam || isBrace) return DARK_OAK_TIMBER;
        return plasterFn(vx, vy, vz);
      };
      painter.boxM(hx0, y2 + 0.05, hz0, hx1, y2 + 1.75, hz0 + 0.55, smithyTudorFn);
      painter.boxM(hx0, y2 + 0.05, hz1 - 0.55, hx1, y2 + 1.75, hz1, smithyTudorFn);
      painter.boxM(hx0, y2 + 0.05, hz0, hx0 + 0.55, y2 + 1.75, hz1, smithyTudorFn);
      painter.boxM(hx1 - 0.55, y2 + 0.05, hz0, hx1, y2 + 1.75, hz1, smithyTudorFn);

      painter.boxM(hx1 - 0.35, y2 + 0.45, -7.85, hx1 + 0.06, y2 + 1.55, -6.15, 0xffb347, MAT_EMISSIVE);
      painter.boxM(hx1 - 0.05, y2 + 0.45, -7.08, hx1 + 0.12, y2 + 1.55, -6.92, DARK_OAK_TIMBER);
      painter.boxM(hx1 - 0.05, y2 + 0.95, -7.90, hx1 + 0.12, y2 + 1.10, -6.10, DARK_OAK_TIMBER);

      const roofBaseY = y2 + 1.75;
      const zMid = -7.0;
      const halfSpan = 4.15;
      const gableFn = (vx, vy, vz) => {
        const wy = vy * 0.25, wz = vz * 0.25;
        if (Math.abs(wz - zMid) < 0.22 || Math.abs(wy - (roofBaseY + 1.1)) < 0.18) return DARK_OAK_TIMBER;
        return plasterFn(vx, vy, vz);
      };
      for (let z = hz0 - 0.35; z <= hz1 + 0.35; z += 0.25) {
        const dz = Math.abs(z + 0.125 - zMid);
        const ry = roofBaseY + Math.max(0, (1.0 - dz / halfSpan) * 2.45);
        painter.boxM(hx0 - 0.35, ry, z, hx1 + 0.35, ry + 0.36, z + 0.25, shingleFn);
        painter.boxM(hx0 - 0.42, ry - 0.06, z, hx0 - 0.12, ry + 0.42, z + 0.25, DARK_OAK_TIMBER);
        painter.boxM(hx1 + 0.12, ry - 0.06, z, hx1 + 0.42, ry + 0.42, z + 0.25, DARK_OAK_TIMBER);
        if (ry > roofBaseY + 0.25) {
          painter.boxM(hx0, roofBaseY, z, hx0 + 0.45, ry, z + 0.25, gableFn);
          painter.boxM(hx1 - 0.45, roofBaseY, z, hx1, ry, z + 0.25, gableFn);
        }
      }
      painter.boxM(hx0 - 0.45, roofBaseY + 2.35, zMid - 0.22, hx1 + 0.45, roofBaseY + 2.75, zMid + 0.22, DARK_OAK_TIMBER);
      painter.boxM(-14.6, roofBaseY + 1.15, -5.85, -13.6, roofBaseY + 1.75, -5.10, 0x261910);

      const dmX = -19.2;
      painter.boxM(dmX - 0.95, roofBaseY + 0.55, -5.65, dmX + 0.95, roofBaseY + 1.75, -4.15, plasterFn);
      for (let dx = -1.15; dx <= 0.90; dx += 0.25) {
        const dry = roofBaseY + 1.70 + (1.0 - Math.abs(dx + 0.125) / 1.18) * 0.65;
        painter.boxM(dmX + dx, dry, -5.75, dmX + dx + 0.25, dry + 0.28, -3.95, shingleFn);
      }
      painter.boxM(dmX - 0.55, roofBaseY + 0.75, -4.22, dmX + 0.55, roofBaseY + 1.55, -4.02, 0xffb347, MAT_EMISSIVE);
      painter.boxM(dmX - 0.08, roofBaseY + 0.75, -4.12, dmX + 0.08, roofBaseY + 1.55, -3.96, DARK_OAK_TIMBER);

      painter.boxM(-18.5, baseY, -8.5, -15.75, baseY + 3.25, -6.25, stoneFn);
      painter.boxM(-18.15, baseY + 3.25, -8.45, -16.10, baseY + 6.75, -7.15, stoneFn);
      painter.boxM(-18.35, baseY + 6.55, -8.65, -15.90, baseY + 6.92, -6.95, 0x9c9282);
      painter.carveM(-17.55, baseY + 6.60, -8.15, -16.70, baseY + 7.0, -7.45);

      painter.carveM(-17.85, baseY + 0.65, -7.85, -15.65, baseY + 2.15, -6.15);
      painter.boxM(-18.0, baseY + 2.10, -7.95, -15.65, baseY + 2.38, -6.18, 0x3f3f46, MAT_METAL);
      painter.boxM(-16.0, baseY + 0.65, -6.50, -15.72, baseY + 2.15, -6.22, 0x3f3f46, MAT_METAL);
      painter.boxM(-17.80, baseY + 0.62, -7.80, -16.05, baseY + 1.12, -6.38, (vx, vy, vz) =>
        (((vx + vz) & 1) ? 0xff5a14 : 0xffbe44), MAT_EMISSIVE
      );
      painter.boxM(-17.45, baseY + 1.12, -7.55, -16.40, baseY + 1.62, -6.68, (vx, vy, vz) =>
        (((vx + vy + vz) & 1) ? 0xffbe44 : 0xff5a14), MAT_EMISSIVE
      );
      painter.boxM(-17.15, baseY + 1.62, -7.35, -16.70, baseY + 1.92, -6.92, 0xffbe44, MAT_EMISSIVE);

      for (let z = -7.75; z <= -1.5; z += 0.25) {
        const tLean = (z - (-7.75)) / 6.25;
        const ly = baseY + 3.15 - tLean * 0.95;
        painter.boxM(-15.75, ly, z, -11.25, ly + 0.26, z + 0.25, shingleFn);
      }
      painter.boxM(-15.85, baseY + 2.05, -1.85, -11.20, baseY + 2.28, -1.58, DARK_OAK_TIMBER);
      for (const [px, pz, topH] of [[-11.45, -1.75, 2.20], [-15.65, -1.75, 2.20], [-11.45, -7.55, 3.10]]) {
        painter.boxM(px - 0.14, baseY, pz - 0.14, px + 0.14, baseY + topH, pz + 0.14, DARK_OAK_TIMBER);
      }

      painter.cylinderM(-13.15, -5.0, baseY, baseY + 0.55, 0.42, 0.46, DARK_OAK_TIMBER);
      painter.boxM(-13.65, baseY + 0.55, -5.22, -12.65, baseY + 1.02, -4.78, 0x52525b, MAT_METAL);
      painter.boxM(-13.92, baseY + 0.75, -5.12, -12.38, baseY + 1.08, -4.88, 0x71717a, MAT_METAL);
      painter.boxM(-13.35, baseY + 1.08, -5.06, -12.65, baseY + 1.20, -4.92, 0xffbe44, MAT_EMISSIVE);

      painter.cylinderM(-15.6, -5.3, baseY, baseY + 0.95, 0.44, 0.44, WARM_OAK_PLANK);
      painter.cylinderM(-15.6, -5.3, baseY + 0.65, baseY + 0.78, 0.46, 0.46, 0x3f3f46, MAT_METAL);
      painter.boxM(-12.35, baseY, -4.2, -11.65, baseY + 1.35, -2.5, DARK_OAK_TIMBER);
      painter.boxM(-12.15, baseY + 0.5, -3.9, -11.85, baseY + 1.75, -3.65, 0xd4d4d8, MAT_METAL);
      painter.boxM(-12.15, baseY + 0.5, -3.1, -11.85, baseY + 1.75, -2.85, 0xd4d4d8, MAT_METAL);

      painter.boxM(-9.45, baseY + 0.45, -3.8, -9.20, baseY + 0.62, 1.5, WARM_OAK_PLANK);
      painter.boxM(-9.45, baseY + 0.82, -3.8, -9.20, baseY + 0.98, 1.5, WARM_OAK_PLANK);
      for (let fz = -3.75; fz <= 1.5; fz += 1.75) {
        painter.boxM(-9.50, baseY, fz - 0.14, -9.15, baseY + 1.12, fz + 0.14, DARK_OAK_TIMBER);
      }

      painter.boxM(-11.5, 2.0, -8.5, -7.25, baseY, -3.0, stoneFn);
      painter.boxM(-9.2, 2.0, -5.8, -5.4, 4.35, -3.2, stoneFn);
      painter.carveM(-8.8, 1.8, -5.2, -5.2, 3.55, -3.8);
      painter.boxM(-7.4, 3.50, -5.35, -5.45, 3.85, -3.65, 0x9c9282);

      painter.boxM(-7.55, 7.2, -15.6, -5.05, 9.35, -14.25, stoneFn);
      painter.boxM(-7.35, 8.75, -14.45, -5.25, 9.15, -14.10, 0x9c9282);
      painter.carveM(-6.85, 7.75, -15.7, -5.75, 8.75, -14.15);

      painter.boxM(-6.95, 7.70, -15.1, -5.65, 7.90, -6.05, WEATHERED_TIMBER);
      painter.boxM(-7.02, 7.90, -15.1, -6.74, 8.22, -6.05, DARK_OAK_TIMBER);
      painter.boxM(-5.86, 7.90, -15.1, -5.58, 8.22, -6.05, DARK_OAK_TIMBER);
      for (const tz of [-13.75, -11.25, -8.85, -6.95]) {
        painter.boxM(-7.05, 5.6, tz - 0.16, -6.76, 7.75, tz + 0.16, DARK_OAK_TIMBER);
        painter.boxM(-5.84, 5.6, tz - 0.16, -5.55, 7.75, tz + 0.16, DARK_OAK_TIMBER);
        painter.boxM(-7.10, 7.45, tz - 0.18, -5.50, 7.70, tz + 0.18, WARM_OAK_PLANK);
      }
      painter.boxM(-8.6, wc.y - 0.18, wc.z - 0.18, -5.25, wc.y + 0.18, wc.z + 0.18, 0x3f3f46, MAT_METAL);
    }

    if (chunkProps && wc.x >= painter.minX && wc.x < painter.maxX && wc.z >= painter.minZ && wc.z < painter.maxZ) {
      const { wheelGroup, disposables } = this._createRotatingWaterwheelGroup(wc.radius);
      wheelGroup.position.set(wc.x - painter.minX, wc.y, wc.z - painter.minZ);
      chunkProps.push({
        type: 'waterwheel',
        object: wheelGroup,
        speed: 1.18,
        disposables,
      });

      const wheelSplash = this._createSplashMistCluster(10, 1.15, 0.95, 0.88);
      wheelSplash.object.position.set(wc.x - painter.minX, WATER_LEVEL_Y + 0.18, (wc.z + 1.15) - painter.minZ);
      chunkProps.push(wheelSplash);
    }

    const chim = { x: -17.12, y: 12.95, z: -7.8 };
    if (chunkProps && chim.x >= painter.minX && chim.x < painter.maxX && chim.z >= painter.minZ && chim.z < painter.maxZ) {
      const smokeProp = this._createChimneySmokeColumn(6);
      smokeProp.object.position.set(chim.x - painter.minX, chim.y, chim.z - painter.minZ);
      chunkProps.push(smokeProp);
    }

    if (chunkProps && this.enableDynamicLights && st.hearthLight) {
      const hl = { ...st.hearthLight, x: -16.6, y: 7.4, z: -6.5 };
      if (hl.x >= painter.minX && hl.x < painter.maxX && hl.z >= painter.minZ && hl.z < painter.maxZ) {
        const light = new THREE.PointLight(hl.color, hl.intensity, hl.distance, 1.6);
        light.position.set(hl.x - painter.minX, hl.y, hl.z - painter.minZ);
        chunkProps.push({
          type: 'flicker_light',
          object: light,
          baseIntensity: hl.intensity,
          phase: 0.7,
        });
      }
    }
  }

  _getSharedSplashGeometries() {
    if (!this._sharedSplashGeoms) {
      this._sharedSplashGeoms = [];
    }
    return this._sharedSplashGeoms;
  }

  _getSharedSplashMaterials() {
    if (!this._sharedSplashMaterials) {
      this._sharedSplashMaterials = [];
    }
    return this._sharedSplashMaterials;
  }

  /**
   * Builds and caches shared 0.045m high-precision micro-voxel wrought-iron scrollwork curved-arm lanterns:
   *   - Slender 0.09m (2x2) cast-iron post with molded octagonal collar rings & spear finial
   *   - Graceful gooseneck forged cantilever arch + delicate 0.045m C-scroll under-brace volutes
   *   - Spire-roofed 4-sided iron lantern cage with thin corner mullions framing a compact warm amber candle core
   */
  _getSharedWroughtIronLanternGeometries(variant = 'street') {
    if (!this._sharedStreetLanternGeoms) {
      const V = 0.045;
      const buildVariant = (isBridgePier) => {
        const sx = 22;
        const sy = isBridgePier ? 42 : 58;
        const sz = 10;
        const vol = new MicroVoxelVolume(sx, sy, sz);

        const IRON_DARK = 0x242429;
        const IRON_MID = 0x323238;
        const IRON_HI = 0x414149;

        const armTopY = sy - 5;
        let shaftStartY = 0;

        if (!isBridgePier) {
          // Compact chiseled ashlar stone plinth base (6x6 = 0.27m wide, 0.27m tall)
          for (let y = 0; y <= 5; y++) {
            const inset = y === 5 ? 1 : 0;
            for (let x = 1 + inset; x <= 6 - inset; x++) {
              for (let z = 2 + inset; z <= 7 - inset; z++) {
                const isCorner = (x === 1 + inset || x === 6 - inset) && (z === 2 + inset || z === 7 - inset);
                if (y >= 4 && isCorner) continue;
                const col = ((x + y + z) & 1) ? 0x8c8273 : 0x786f62;
                vol.set(x, y, z, col, MAT_MATTE);
              }
            }
          }
          shaftStartY = 6;
        }

        // 1. Molded cast-iron pedestal boot (4x4 = 0.18m chamfered flange)
        for (let dy = 0; dy <= 2; dy++) {
          const y = shaftStartY + dy;
          for (let x = 2; x <= 5; x++) {
            for (let z = 3; z <= 6; z++) {
              const corner = (x === 2 || x === 5) && (z === 3 || z === 6);
              if (dy >= 1 && corner) continue;
              vol.set(x, y, z, dy === 0 ? IRON_DARK : IRON_MID, MAT_METAL);
            }
          }
        }

        // 2. Slender 0.09m (2x2 voxels: x=3..4, z=4..5) cast-iron shaft + forged collar rings + top spear finial
        const shaftTopY = sy - 4;
        vol.box(3, shaftStartY + 2, 4, 4, shaftTopY, 5, IRON_DARK, MAT_METAL);

        const collarYs = isBridgePier
          ? [shaftStartY + 11, shaftStartY + 23]
          : [shaftStartY + 13, shaftStartY + 27, shaftStartY + 39];
        for (const cy of collarYs) {
          if (cy < shaftTopY - 3) {
            vol.set(2, cy, 4, IRON_HI, MAT_METAL);
            vol.set(2, cy, 5, IRON_HI, MAT_METAL);
            vol.set(5, cy, 4, IRON_HI, MAT_METAL);
            vol.set(5, cy, 5, IRON_HI, MAT_METAL);
            vol.set(3, cy, 3, IRON_HI, MAT_METAL);
            vol.set(4, cy, 3, IRON_HI, MAT_METAL);
            vol.set(3, cy, 6, IRON_HI, MAT_METAL);
            vol.set(4, cy, 6, IRON_HI, MAT_METAL);
          }
        }
        // Tapered finial crown atop vertical post
        vol.box(3, shaftTopY + 1, 4, 4, shaftTopY + 1, 5, IRON_HI, MAT_METAL);
        vol.set(3, shaftTopY + 2, 4, IRON_MID, MAT_METAL);
        vol.set(4, shaftTopY + 2, 5, IRON_MID, MAT_METAL);
        vol.set(3, shaftTopY + 3, 4, IRON_HI, MAT_METAL);

        // 3. Graceful arched wrought-iron gooseneck cantilever arm (reaching +X from x=5 to x=16, 0.54m reach)
        const archPts = [
          [5, armTopY - 3],
          [6, armTopY - 2],
          [7, armTopY - 1],
          [8, armTopY],
          [9, armTopY + 1],
          [10, armTopY + 1],
          [11, armTopY + 2],
          [12, armTopY + 2],
          [13, armTopY + 2],
          [14, armTopY + 1],
          [15, armTopY],
          [16, armTopY - 1],
          [16, armTopY - 2],
        ];
        for (let i = 0; i < archPts.length; i++) {
          const [ax, ay] = archPts[i];
          vol.set(ax, ay, 4, IRON_DARK, MAT_METAL);
          vol.set(ax, ay, 5, IRON_MID, MAT_METAL);
        }

        // Delicate 0.045m wrought-iron S-scroll under-brace & spiral volute curls
        const scrollPts = [
          [5, armTopY - 11],
          [6, armTopY - 10],
          [7, armTopY - 8],
          [8, armTopY - 6],
          [9, armTopY - 4],
          [10, armTopY - 2],
          [11, armTopY],
          [12, armTopY + 1],
          // Inner lower spiral volute curl
          [7, armTopY - 5],
          [6, armTopY - 5],
          [6, armTopY - 6],
          // Upper crest scroll curl
          [9, armTopY + 3],
          [10, armTopY + 3],
          [10, armTopY + 4],
          // Outer hook curl
          [17, armTopY - 1],
          [18, armTopY],
        ];
        for (let i = 0; i < scrollPts.length; i++) {
          const [sxP, syP] = scrollPts[i];
          if (syP >= 0 && syP < sy) {
            vol.set(sxP, syP, 4, IRON_HI, MAT_METAL);
          }
        }

        // 4. Spire-Topped 4-Sided Wrought-Iron Wind Lantern + Compact Warm Amber Candle Core
        // Centered at x = 15.5 (15..16), z = 4.5 (4..5)
        const hookY = armTopY - 3;
        // Suspension ring
        vol.set(15, hookY, 4, IRON_HI, MAT_METAL);
        vol.set(16, hookY, 5, IRON_HI, MAT_METAL);

        // 4-sided pointed iron spire hood & flared eaves
        vol.box(15, hookY - 2, 4, 16, hookY - 1, 5, IRON_MID, MAT_METAL);
        vol.box(14, hookY - 4, 3, 17, hookY - 3, 6, IRON_DARK, MAT_METAL);
        // Wide flared hood brim (6x6 = 0.27m eaves, notched corners for crisp Gothic ironwork silhouette)
        for (let x = 13; x <= 18; x++) {
          for (let z = 2; z <= 7; z++) {
            const cnr = (x === 13 || x === 18) && (z === 2 || z === 7);
            if (!cnr) {
              vol.set(x, hookY - 5, z, IRON_DARK, MAT_METAL);
            }
          }
        }

        // Glazed lantern cage (y = hookY - 10 .. hookY - 6: 5 voxels = 0.225m tall)
        const cageTop = hookY - 6;
        const cageBot = hookY - 10;
        // 4 slender 0.045m wrought-iron corner mullions framing the lantern glass
        for (let y = cageBot; y <= cageTop; y++) {
          vol.set(14, y, 3, IRON_DARK, MAT_METAL);
          vol.set(17, y, 3, IRON_DARK, MAT_METAL);
          vol.set(14, y, 6, IRON_DARK, MAT_METAL);
          vol.set(17, y, 6, IRON_DARK, MAT_METAL);
        }
        // Compact inner warm-amber candle core (2x3x2 = 0.09m x 0.135m x 0.09m) + warm glowing panes
        for (let y = cageBot + 1; y <= cageTop - 1; y++) {
          const coreCol = y === cageTop - 1 ? 0xffe08a : 0xffb347;
          vol.box(15, y, 4, 16, y, 5, coreCol, MAT_EMISSIVE);
          // Recessed warm amber glass faces between corner bars
          const paneCol = 0xf59e0b;
          vol.set(14, y, 4, paneCol, MAT_EMISSIVE);
          vol.set(14, y, 5, paneCol, MAT_EMISSIVE);
          vol.set(17, y, 4, paneCol, MAT_EMISSIVE);
          vol.set(17, y, 5, paneCol, MAT_EMISSIVE);
          vol.set(15, y, 3, paneCol, MAT_EMISSIVE);
          vol.set(16, y, 3, paneCol, MAT_EMISSIVE);
          vol.set(15, y, 6, paneCol, MAT_EMISSIVE);
          vol.set(16, y, 6, paneCol, MAT_EMISSIVE);
        }

        // Bottom wrought-iron base tray & turned pendant drop finial
        vol.box(14, cageBot - 1, 3, 17, cageBot - 1, 6, IRON_DARK, MAT_METAL);
        vol.box(15, cageBot - 2, 4, 16, cageBot - 2, 5, IRON_MID, MAT_METAL);
        vol.set(15, cageBot - 3, 4, IRON_HI, MAT_METAL);

        // Offset so post shaft centerline (x=4.0*V, z=5.0*V) sits cleanly at local (0, 0, 0)
        const built = fastBuildGreedyGeometry(vol, V, { x: -4.0 * V, y: 0, z: -5.0 * V });
        return {
          solidGeom: built.geometry,
          emissiveGeom: built.emissiveGeometry,
        };
      };

      this._sharedStreetLanternGeoms = {
        street: buildVariant(false),
        bridge: buildVariant(true),
      };
    }
    return this._sharedStreetLanternGeoms[variant] || this._sharedStreetLanternGeoms.street;
  }

  _attachWroughtIronLanternProp(painter, chunkProps, wx, wy, wz, yaw = 0, variant = 'street') {
    if (!chunkProps) return;
    if (wx < painter.minX || wx >= painter.maxX || wz < painter.minZ || wz >= painter.maxZ) return;

    const { solidGeom, emissiveGeom } = this._getSharedWroughtIronLanternGeometries(variant);
    const group = new THREE.Group();
    group.name = variant === 'bridge' ? 'WroughtIronBridgeLantern' : 'WroughtIronStreetLantern';
    group.position.set(wx - painter.minX, wy, wz - painter.minZ);
    group.rotation.y = yaw;

    const solidMesh = new THREE.Mesh(solidGeom, this.pbrMaterial);
    solidMesh.userData.sharedPropGeometry = true;
    solidMesh.castShadow = true;
    solidMesh.receiveShadow = true;
    group.add(solidMesh);

    if (emissiveGeom) {
      const emMesh = new THREE.Mesh(emissiveGeom, this.emissiveMaterial);
      emMesh.userData.sharedPropGeometry = true;
      group.add(emMesh);
    }

    chunkProps.push({
      type: 'static_prop',
      object: group,
    });
  }

  _getSharedSmokeGeometries() {
    if (!this._sharedSmokeGeoms) {
      const buildPuff = (cMain, cShade) => {
        const vol = new MicroVoxelVolume(3, 2, 3);
        vol.box(0, 0, 0, 2, 1, 2, (x, y) => (y === 1 ? cMain : cShade), MAT_MATTE);
        vol.set(0, 1, 0, 0);
        vol.set(2, 1, 0, 0);
        vol.set(0, 1, 2, 0);
        vol.set(2, 1, 2, 0);
        return fastBuildGreedyGeometry(vol, 0.16, { x: -0.24, y: -0.16, z: -0.24 }).geometry;
      };
      this._sharedSmokeGeoms = [
        buildPuff(0xebe8e4, 0xb5afa8),
        buildPuff(0xdcd8d2, 0x9e9890),
      ];
    }
    return this._sharedSmokeGeoms;
  }

  _createSplashMistCluster(_count = 8, _spanX = 2.2, _spanZ = 0.55, _maxRise = 0.65) {
    // Hard-edged translucent smooth-polyhedron mist balls completely eliminated;
    // crisp layered ripple foam lace is rendered directly inside the continuous water surface & waterfall shader.
    const group = new THREE.Group();
    group.name = 'AnimatedWaterfallSplashMist';
    return {
      type: 'static_prop',
      object: group,
      puffs: [],
    };
  }

  _createChimneySmokeColumn(count = 6) {
    const geoms = this._getSharedSmokeGeometries();
    const group = new THREE.Group();
    group.name = 'AnimatedChimneySmoke';
    const puffs = [];

    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geoms[i & 1], this.pbrMaterial);
      mesh.userData.sharedPropGeometry = true;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      group.add(mesh);
      puffs.push({
        mesh,
        phase: i / count,
        speed: 0.25,
        riseHeight: 3.9,
        swaySeed: i * 1.7,
      });
    }

    return {
      type: 'chimney_smoke',
      object: group,
      puffs,
    };
  }

  _attachWaterfallPlungeMist(_painter, _cx, _cz, _chunkProps) {
    // No-op: plunge whitewater is rendered seamlessly via Crisp Layered Ripple Foam Lace on the subdivided water mesh.
  }

  _createRotatingWaterwheelGroup(radiusM = 2.45) {
    if (!_sharedWaterwheelGeom || _sharedWaterwheelRadius !== radiusM) {
      const vSize = 0.11;
      const halfCells = Math.ceil((radiusM + 0.36) / vSize);
      const dim = halfCells * 2 + 1;
      const widthCells = 13;
      const vol = new MicroVoxelVolume(widthCells, dim, dim);
      const data = vol.data;
      const strideY = vol.strideY;

      const cy = halfCells;
      const cz = halfCells;
      const rOuter = radiusM / vSize;
      const rShroudIn = (radiusM - 0.34) / vSize;
      const rSoleOut = (radiusM - 0.62) / vSize;
      const rSoleIn = (radiusM - 0.80) / vSize;
      const rHub = 0.38 / vSize;
      const invStep = 12 / (Math.PI * 2);

      const spokeCos = new Float32Array(12);
      const spokeSin = new Float32Array(12);
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        spokeCos[k] = Math.cos(a);
        spokeSin[k] = Math.sin(a);
      }

      for (let y = 0; y < dim; y++) {
        const dy = y - cy;
        const yOff = y * strideY;
        for (let z = 0; z < dim; z++) {
          const dz = z - cz;
          const dist = Math.hypot(dy, dz);
          if (dist > rOuter + 1.65) continue;

          const rowOff = yOff + z * widthCells;

          if (dist <= rHub) {
            for (let x = 0; x < widthCells; x++) {
              const isIron = x === 0 || x === 2 || x === widthCells - 3 || x === widthCells - 1;
              data[rowOff + x] = isIron ? packFast(0x52525b, MAT_METAL) : 0x4a321f;
            }
            continue;
          }

          const ang = Math.atan2(dz, dy);
          const kNear = ((Math.round(ang * invStep) % 12) + 12) % 12;
          const perpSpoke = Math.abs(-dy * spokeSin[kNear] + dz * spokeCos[kNear]);

          const inShroud = dist >= rShroudIn && dist <= rOuter;
          const inSole = dist >= rSoleIn && dist <= rSoleOut;
          const onSpoke = dist < rShroudIn + 0.25 && perpSpoke <= 0.66;

          if (inShroud) {
            const isBolt = Math.abs(dist - (rShroudIn + rOuter) * 0.5) < 0.65 && perpSpoke < 0.58;
            const rimCol = ((y + z) & 2) ? 0x8c6543 : 0x735135;
            const boltPacked = packFast(0x52525b, MAT_METAL);
            data[rowOff + 1] = isBolt ? boltPacked : rimCol;
            data[rowOff + 2] = rimCol;
            data[rowOff + widthCells - 3] = rimCol;
            data[rowOff + widthCells - 2] = isBolt ? boltPacked : rimCol;
          } else if (inSole) {
            data[rowOff + 1] = 0x6b4b31;
            data[rowOff + 2] = 0x6b4b31;
            data[rowOff + widthCells - 3] = 0x6b4b31;
            data[rowOff + widthCells - 2] = 0x6b4b31;
          } else if (onSpoke) {
            data[rowOff + 1] = 0x825d3d;
            data[rowOff + 2] = 0x68492f;
            data[rowOff + widthCells - 3] = 0x68492f;
            data[rowOff + widthCells - 2] = 0x825d3d;
          }

          if (dist >= rShroudIn + 0.15 && dist <= rOuter + 1.55) {
            const radialT = (dist - rShroudIn) / (rOuter + 1.55 - rShroudIn);
            let onPaddle = false;
            for (let dk = -1; dk <= 1; dk++) {
              const kk = (kNear + dk + 12) % 12;
              const dot = dy * spokeCos[kk] + dz * spokeSin[kk];
              if (dot < 0) continue;
              const perpP = (-dy * spokeSin[kk] + dz * spokeCos[kk]) - radialT * 1.45;
              if (Math.abs(perpP) <= 0.62) {
                onPaddle = true;
                break;
              }
            }
            if (onPaddle) {
              const wetOuter = dist > rOuter + 0.35;
              for (let x = 2; x <= widthCells - 3; x++) {
                data[rowOff + x] = wetOuter
                  ? (((x + y) & 1) ? 0x4c5e2d : 0x5c4732)
                  : ((x & 1) ? 0x9a724e : 0x825e3f);
              }
            }
          }
        }
      }

      const offset = {
        x: -(widthCells * vSize) * 0.5,
        y: -(dim * vSize) * 0.5,
        z: -(dim * vSize) * 0.5,
      };
      _sharedWaterwheelGeom = fastBuildGreedyGeometry(vol, vSize, offset).geometry;
      _sharedWaterwheelRadius = radiusM;
    }

    const mesh = new THREE.Mesh(_sharedWaterwheelGeom, this.pbrMaterial);
    mesh.userData.sharedPropGeometry = true;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const wheelGroup = new THREE.Group();
    wheelGroup.name = 'AnimatedWoodenWaterwheel';
    wheelGroup.add(mesh);

    return { wheelGroup, disposables: [] };
  }

  _stampHalfTimberedInn(painter, st, cx, cz, chunkProps) {
    const baseY = 6.5;
    const innChimneyTop = { x: 24.5, y: 16.55, z: -3.0 };

    if (painter.overlapsM(st.minX, st.minZ, st.maxX, st.maxZ, 2.5)) {
      const stoneFn = (vx, vy, vz) => TUDOR_STONE_BASE[hash3i(vx >> 1, vy, vz >> 1) & 3];
      const plasterFn = (vx, vy, vz) => TUDOR_LIME_PLASTER[hash3i(vx >> 1, vy >> 1, vz >> 1) % 3];
      const shingleFn = (vx, vy, vz) => sampleCedarShingleColor(vx, vy, vz, 37);

      const tudorWallFn = (x0, x1, y0, z0, z1) => {
        const vx0b = Math.floor(x0 * 4) + 1;
        const vx1b = Math.floor(x1 * 4) - 2;
        const vz0b = Math.floor(z0 * 4) + 1;
        const vz1b = Math.floor(z1 * 4) - 2;
        const vy0b = Math.floor(y0 * 4);
        return (vx, vy, vz) => {
          const nearX = vx <= vx0b || vx >= vx1b;
          const nearZ = vz <= vz0b || vz >= vz1b;
          if (nearX && nearZ) return DARK_OAK_TIMBER;
          const dyV = vy - vy0b;
          if (dyV <= 1 || dyV >= 10 || dyV === 5) return DARK_OAK_TIMBER;
          if ((vx & 7) === 0 || (vz & 7) === 0) return DARK_OAK_TIMBER;
          if ((nearX && (((vz - vz0b - dyV) & 15) === 0 || ((vz1b - vz - dyV) & 15) === 0)) ||
              (nearZ && (((vx - vx0b - dyV) & 15) === 0 || ((vx1b - vx - dyV) & 15) === 0))) {
            return DARK_OAK_TIMBER;
          }
          return plasterFn(vx, vy, vz);
        };
      };

      const stampMullionedWindowX = (wxFace, wy0, wy1, wz0, wz1) => {
        painter.boxM(wxFace - 0.08, wy0, wz0, wxFace + 0.24, wy1, wz1, 0xffb347, MAT_EMISSIVE);
        const midY = (wy0 + wy1) * 0.5;
        const midZ = (wz0 + wz1) * 0.5;
        painter.boxM(wxFace - 0.14, wy0, midZ - 0.09, wxFace + 0.06, wy1, midZ + 0.09, DARK_OAK_TIMBER);
        painter.boxM(wxFace - 0.14, midY - 0.09, wz0 - 0.05, wxFace + 0.06, midY + 0.09, wz1 + 0.05, DARK_OAK_TIMBER);
        painter.boxM(wxFace - 0.20, wy0 - 0.18, wz0 - 0.15, wxFace + 0.10, wy0, wz1 + 0.15, 0x9c9282);
      };
      const stampMullionedWindowZ = (wzFace, wy0, wy1, wx0, wx1) => {
        painter.boxM(wx0, wy0, wzFace - 0.16, wx1, wy1, wzFace + 0.16, 0xffb347, MAT_EMISSIVE);
        const midY = (wy0 + wy1) * 0.5;
        const midX = (wx0 + wx1) * 0.5;
        painter.boxM(midX - 0.09, wy0, wzFace - 0.20, midX + 0.09, wy1, wzFace + 0.20, DARK_OAK_TIMBER);
        painter.boxM(wx0 - 0.05, midY - 0.09, wzFace - 0.20, wx1 + 0.05, midY + 0.09, wzFace + 0.20, DARK_OAK_TIMBER);
        painter.boxM(wx0 - 0.15, wy0 - 0.18, wzFace - 0.22, wx1 + 0.15, wy0, wzFace + 0.22, 0x9c9282);
      };

      painter.boxM(16.5, baseY - 0.5, -9.5, 27.5, baseY, 5.5, WARM_OAK_PLANK);
      painter.boxM(16.38, baseY, -9.62, 27.62, baseY + 0.45, 5.62, 0x8c8273);
      painter.boxM(16.5, baseY + 0.45, -9.5, 27.5, baseY + 3.0, 5.5, stoneFn);
      painter.carveM(17.5, baseY, -8.5, 26.5, baseY + 2.75, 4.5);

      painter.carveM(16.25, baseY, -3.0, 17.75, baseY + 2.38, -0.5);
      painter.boxM(16.35, baseY + 2.32, -3.2, 17.55, baseY + 2.58, -0.3, DARK_OAK_TIMBER);
      painter.boxM(25.5, baseY + 0.25, -3.0, 26.4, baseY + 1.65, -0.5, 0xff7722, MAT_EMISSIVE);

      stampMullionedWindowX(16.5, baseY + 0.95, baseY + 2.15, -7.25, -5.25);
      stampMullionedWindowX(16.5, baseY + 0.95, baseY + 2.15,  1.25,  3.25);
      stampMullionedWindowZ(5.42, baseY + 0.95, baseY + 2.15, 20.2, 23.0);
      stampMullionedWindowZ(-9.42, baseY + 0.95, baseY + 2.15, 20.2, 23.0);

      for (let x = 13.75; x < 16.5; x += 0.25) {
        const tLean = (16.5 - x) / 2.75;
        const py = baseY + 2.85 - tLean * 0.78;
        painter.boxM(x, py, 0.45, x + 0.25, py + 0.26, 5.45, shingleFn);
      }
      painter.boxM(13.75, baseY + 1.95, 0.45, 14.02, baseY + 2.16, 5.45, DARK_OAK_TIMBER);
      for (const pz of [0.65, 3.0, 5.20]) {
        painter.boxM(13.78, baseY, pz - 0.13, 14.04, baseY + 2.05, pz + 0.13, DARK_OAK_TIMBER);
      }

      painter.boxM(14.30, baseY + 2.62, -3.58, 16.55, baseY + 2.80, -3.36, 0x27272a, MAT_METAL);
      painter.lineM(16.45, baseY + 3.22, -3.47, 14.65, baseY + 2.70, -3.47, 0.11, 0x27272a, MAT_METAL);
      painter.boxM(14.58, baseY + 1.62, -3.62, 16.02, baseY + 2.40, -3.32, DARK_OAK_TIMBER);
      painter.boxM(14.74, baseY + 1.76, -3.66, 15.86, baseY + 2.26, -3.28, 0xc2854c);
      painter.cylinderM(15.30, -3.47, baseY + 1.84, baseY + 2.18, 0.22, 0.22, 0xeab308, MAT_METAL);
      painter.boxM(14.24, baseY + 2.15, -3.60, 14.52, baseY + 2.52, -3.34, 0xffb347, MAT_EMISSIVE);
      painter.boxM(16.12, baseY + 1.95, 0.02, 16.45, baseY + 2.35, 0.34, 0xffb347, MAT_EMISSIVE);

      const jx0 = 15.75, jx1 = 28.0;
      const jz0 = -10.0, jz1 = 6.0;
      const y2 = baseY + 3.0;

      painter.boxM(jx0, y2 - 0.24, jz0, jx1, y2 + 0.06, jz1, DARK_OAK_TIMBER);
      for (let czB = -9.25; czB <= 5.25; czB += 2.0) {
        painter.boxM(jx0 - 0.12, y2 - 0.65, czB - 0.14, 16.55, y2 - 0.20, czB + 0.14, DARK_OAK_TIMBER);
      }

      const mainTudor = tudorWallFn(jx0, jx1, y2, jz0, jz1);
      painter.boxM(jx0, y2 + 0.06, jz0, jx1, y2 + 2.75, jz0 + 0.75, mainTudor);
      painter.boxM(jx0, y2 + 0.06, jz1 - 0.75, jx1, y2 + 2.75, jz1, mainTudor);
      painter.boxM(jx0, y2 + 0.06, jz0, jx0 + 0.75, y2 + 2.75, jz1, mainTudor);
      painter.boxM(jx1 - 0.75, y2 + 0.06, jz0, jx1, y2 + 2.75, jz1, mainTudor);

      const wingTudor = tudorWallFn(14.5, 16.25, y2, -10.0, -6.0);
      painter.boxM(14.5, y2 - 0.24, -10.0, 16.25, y2 + 0.06, -6.0, DARK_OAK_TIMBER);
      painter.boxM(14.5, y2 + 0.06, -10.0, 16.25, y2 + 2.75, -6.0, wingTudor);
      stampMullionedWindowX(14.5, y2 + 0.75, y2 + 2.05, -8.9, -7.1);

      painter.boxM(19.8, y2 + 0.25, jz1 - 0.1, 23.6, y2 + 0.55, jz1 + 0.85, DARK_OAK_TIMBER);
      painter.boxM(19.8, y2 + 0.55, jz1 - 0.1, 23.6, y2 + 2.25, jz1 + 0.85, tudorWallFn(19.8, 23.6, y2, jz1, jz1 + 0.85));
      stampMullionedWindowZ(jz1 + 0.78, y2 + 0.85, y2 + 2.0, 20.35, 23.05);
      for (let bx = 19.55; bx <= 23.6; bx += 0.25) {
        const bry = y2 + 2.25 + (1.0 - Math.abs(bx + 0.125 - 21.7) / 2.25) * 0.75;
        painter.boxM(bx, bry, jz1 - 0.1, bx + 0.25, bry + 0.25, jz1 + 1.0, shingleFn);
      }

      painter.boxM(14.0, y2 - 0.24, -6.0, 15.85, y2, 2.25, WARM_OAK_PLANK);
      for (const bz of [-5.5, -2.0, 1.75]) {
        painter.lineM(16.45, y2 - 1.55, bz, 14.25, y2 - 0.18, bz, 0.17, DARK_OAK_TIMBER);
      }
      painter.boxM(14.0, y2 + 0.78, -6.0, 14.26, y2 + 0.98, 2.25, DARK_OAK_TIMBER);
      painter.boxM(14.0, y2 + 0.78, 2.0, 15.85, y2 + 0.98, 2.25, DARK_OAK_TIMBER);
      for (let bz = -5.75; bz <= 2.0; bz += 0.75) {
        painter.boxM(14.02, y2, bz - 0.10, 14.24, y2 + 0.82, bz + 0.10, WEATHERED_TIMBER);
      }
      for (const pz of [-5.85, -1.85, 2.10]) {
        painter.boxM(14.0, y2, pz - 0.14, 14.28, y2 + 2.65, pz + 0.14, DARK_OAK_TIMBER);
      }
      painter.boxM(15.35, y2 + 1.65, -3.55, 15.70, y2 + 2.08, -3.20, 0xffb347, MAT_EMISSIVE);
      stampMullionedWindowX(jx0, y2 + 0.68, y2 + 2.02, -5.2, -3.7);
      stampMullionedWindowX(jx0, y2 + 0.68, y2 + 2.02, -1.2,  0.6);
      stampMullionedWindowX(jx0, y2 + 0.68, y2 + 2.02,  2.8,  4.5);

      const roofBaseY = y2 + 2.75;
      const xCenter = 21.85;
      const roofHalfW = 7.95;
      const xCenterV = Math.round(xCenter * 4);
      const collarVy = Math.round((roofBaseY + 1.6) * 4);
      const gablePlaster = (vx, vy, vz) => {
        if (vx === xCenterV || vy === collarVy || (vx & 7) === 0) return DARK_OAK_TIMBER;
        return plasterFn(vx, vy, vz);
      };

      for (let x = 13.85; x <= 28.35; x += 0.25) {
        const dx = Math.abs(x + 0.125 - xCenter);
        const ry = roofBaseY + Math.max(0, (1.0 - dx / roofHalfW) * 3.65);
        const zStart = x < 15.4 ? -6.25 : jz0 - 0.45;
        const zEnd = x < 15.4 ? 2.45 : jz1 + 0.45;
        painter.boxM(x, ry, zStart, x + 0.25, ry + 0.40, zEnd, shingleFn);

        if (x >= jx0 - 0.35 && x <= jx1 + 0.35) {
          painter.boxM(x, ry - 0.05, jz0 - 0.52, x + 0.25, ry + 0.46, jz0 - 0.20, DARK_OAK_TIMBER);
          painter.boxM(x, ry - 0.05, jz1 + 0.20, x + 0.25, ry + 0.46, jz1 + 0.52, DARK_OAK_TIMBER);
        }
        if (ry > roofBaseY + 0.25 && x >= jx0 && x <= jx1 - 0.25) {
          painter.boxM(x, roofBaseY, jz0, x + 0.25, ry, jz0 + 0.5, gablePlaster);
          painter.boxM(x, roofBaseY, jz1 - 0.5, x + 0.25, ry, jz1, gablePlaster);
        }
      }
      painter.boxM(xCenter - 0.24, roofBaseY + 3.52, jz0 - 0.55, xCenter + 0.24, roofBaseY + 3.92, jz1 + 0.55, DARK_OAK_TIMBER);

      const wingZMid = -8.0;
      const wingHalfZ = 2.45;
      const wingZMidV = Math.round(wingZMid * 4);
      const wingGableFn = (vx, vy, vz) => (vz === wingZMidV ? DARK_OAK_TIMBER : plasterFn(vx, vy, vz));
      for (let z = -10.45; z <= -5.55; z += 0.25) {
        const dz = Math.abs(z + 0.125 - wingZMid);
        const wry = roofBaseY + 0.25 + Math.max(0, (1.0 - dz / wingHalfZ) * 2.15);
        painter.boxM(14.15, wry, z, 20.25, wry + 0.36, z + 0.25, shingleFn);
        painter.boxM(14.08, wry - 0.05, z, 14.38, wry + 0.42, z + 0.25, DARK_OAK_TIMBER);
        if (wry > roofBaseY + 0.35) {
          painter.boxM(14.5, roofBaseY, z, 14.95, wry, z + 0.25, wingGableFn);
        }
      }
      painter.boxM(14.05, roofBaseY + 2.32, wingZMid - 0.20, 20.0, roofBaseY + 2.65, wingZMid + 0.20, DARK_OAK_TIMBER);

      painter.boxM(17.5, roofBaseY + 1.85, -4.6, 18.4, roofBaseY + 2.35, -3.7, 0x261910);
      painter.boxM(19.2, roofBaseY + 2.60,  2.1, 19.9, roofBaseY + 3.00,  2.8, 0x261910);

      for (const dzDorm of [-2.25, 2.50]) {
        const dx0 = 16.65, dx1 = 19.65;
        const dyBase = roofBaseY + 1.05;
        painter.boxM(dx0, dyBase, dzDorm - 1.05, dx1, dyBase + 1.35, dzDorm + 1.05, plasterFn);
        painter.boxM(dx0 - 0.05, dyBase, dzDorm - 1.08, dx0 + 0.22, dyBase + 1.35, dzDorm - 0.82, DARK_OAK_TIMBER);
        painter.boxM(dx0 - 0.05, dyBase, dzDorm + 0.82, dx0 + 0.22, dyBase + 1.35, dzDorm + 1.08, DARK_OAK_TIMBER);
        for (let z = dzDorm - 1.30; z <= dzDorm + 1.05; z += 0.25) {
          const ddz = Math.abs(z + 0.125 - dzDorm);
          const dry = dyBase + 1.28 + Math.max(0, (1.0 - ddz / 1.32) * 0.82);
          painter.boxM(dx0 - 0.30, dry, z, dx1 + 0.25, dry + 0.30, z + 0.25, shingleFn);
          painter.boxM(dx0 - 0.36, dry - 0.04, z, dx0 - 0.10, dry + 0.34, z + 0.25, DARK_OAK_TIMBER);
        }
        painter.boxM(dx0 - 0.06, dyBase + 0.25, dzDorm - 0.62, dx0 + 0.25, dyBase + 1.15, dzDorm + 0.62, 0xffb347, MAT_EMISSIVE);
        painter.boxM(dx0 - 0.12, dyBase + 0.25, dzDorm - 0.08, dx0 + 0.08, dyBase + 1.15, dzDorm + 0.08, DARK_OAK_TIMBER);
        painter.boxM(dx0 - 0.12, dyBase + 0.66, dzDorm - 0.65, dx0 + 0.08, dyBase + 0.80, dzDorm + 0.65, DARK_OAK_TIMBER);
      }

      painter.boxM(23.75, roofBaseY + 1.0, -3.75, 25.25, innChimneyTop.y, -2.25, stoneFn);
      painter.boxM(23.55, innChimneyTop.y - 0.35, -3.95, 25.45, innChimneyTop.y, -2.05, 0xa89d8c);
      painter.carveM(24.15, innChimneyTop.y - 0.30, -3.35, 24.85, innChimneyTop.y + 0.1, -2.65);

      for (const [fz0, fz1] of [[-9.75, 1.75], [9.5, 14.0]]) {
        painter.boxM(7.65, baseY + 0.44, fz0, 7.90, baseY + 0.60, fz1, WEATHERED_TIMBER);
        painter.boxM(7.65, baseY + 0.82, fz0, 7.90, baseY + 0.98, fz1, WEATHERED_TIMBER);
        for (let fz = fz0; fz <= fz1; fz += 2.0) {
          painter.boxM(7.60, baseY, fz - 0.14, 7.95, baseY + 1.12, fz + 0.14, DARK_OAK_TIMBER);
        }
      }

      painter.boxM(6.35, baseY - 0.25, 7.0, 8.35, baseY, 9.35, WARM_OAK_PLANK);
      painter.lineM(8.1, baseY - 1.6, 7.25, 6.5, baseY - 0.2, 7.25, 0.16, DARK_OAK_TIMBER);
      painter.lineM(8.1, baseY - 1.6, 9.10, 6.5, baseY - 0.2, 9.10, 0.16, DARK_OAK_TIMBER);
      painter.boxM(6.35, baseY + 0.72, 7.0, 6.58, baseY + 0.90, 9.35, DARK_OAK_TIMBER);

      for (const [bx, bz] of [[15.35, 3.35], [15.35, 4.35], [14.45, 3.85], [15.35, -7.8], [15.35, -6.8]]) {
        painter.cylinderM(bx, bz, baseY, baseY + 0.92, 0.42, 0.42, WARM_OAK_PLANK);
        painter.cylinderM(bx, bz, baseY + 0.20, baseY + 0.32, 0.44, 0.44, 0x3f3f46, MAT_METAL);
        painter.cylinderM(bx, bz, baseY + 0.64, baseY + 0.76, 0.44, 0.44, 0x3f3f46, MAT_METAL);
      }
      painter.cylinderM(15.0, 3.85, baseY + 0.92, baseY + 1.80, 0.40, 0.40, WARM_OAK_PLANK);

      for (const [tx, tz] of [[12.6, -4.8], [12.4, 8.4]]) {
        painter.boxM(tx - 1.05, baseY + 0.72, tz - 0.70, tx + 1.05, baseY + 0.88, tz + 0.70, WARM_OAK_PLANK);
        painter.boxM(tx - 0.82, baseY, tz - 0.50, tx - 0.58, baseY + 0.72, tz + 0.50, DARK_OAK_TIMBER);
        painter.boxM(tx + 0.58, baseY, tz - 0.50, tx + 0.82, baseY + 0.72, tz + 0.50, DARK_OAK_TIMBER);
        painter.boxM(tx - 0.95, baseY + 0.40, tz - 1.25, tx + 0.95, baseY + 0.55, tz - 0.90, WEATHERED_TIMBER);
        painter.boxM(tx - 0.95, baseY + 0.40, tz + 0.90, tx + 0.95, baseY + 0.55, tz + 1.25, WEATHERED_TIMBER);
        painter.boxM(tx - 0.12, baseY + 0.88, tz - 0.12, tx + 0.12, baseY + 1.20, tz + 0.12, 0xffb347, MAT_EMISSIVE);
        painter.boxM(tx + 0.42, baseY + 0.88, tz - 0.32, tx + 0.64, baseY + 1.12, tz - 0.10, 0x8c6b50);
        painter.boxM(tx + 0.42, baseY + 1.12, tz - 0.32, tx + 0.64, baseY + 1.18, tz - 0.10, 0xfef08a);
      }

    }

    this._attachWroughtIronLanternProp(painter, chunkProps, 11.20, baseY, 4.20, Math.PI, 'street');

    if (chunkProps && innChimneyTop.x >= painter.minX && innChimneyTop.x < painter.maxX &&
        innChimneyTop.z >= painter.minZ && innChimneyTop.z < painter.maxZ) {
      const innSmoke = this._createChimneySmokeColumn(5);
      innSmoke.object.position.set(innChimneyTop.x - painter.minX, innChimneyTop.y, innChimneyTop.z - painter.minZ);
      chunkProps.push(innSmoke);
    }

    if (chunkProps && this.enableDynamicLights) {
      const lights = [
        st.lanternLight && { ...st.lanternLight, phase: 2.3 },
        st.courtyardLanternLight && { ...st.courtyardLanternLight, phase: 3.8 },
      ];
      for (const ll of lights) {
        if (!ll) continue;
        if (ll.x >= painter.minX && ll.x < painter.maxX && ll.z >= painter.minZ && ll.z < painter.maxZ) {
          const light = new THREE.PointLight(ll.color, ll.intensity, ll.distance, 1.6);
          light.position.set(ll.x - painter.minX, ll.y, ll.z - painter.minZ);
          chunkProps.push({
            type: 'flicker_light',
            object: light,
            baseIntensity: ll.intensity,
            phase: ll.phase,
          });
        }
      }
    }
  }

  _stampWoodenCliffLadder(painter, ladder) {
    if (!ladder || !painter.overlapsM(ladder.x - 1.0, ladder.z - 1.0, ladder.x + 1.0, ladder.z + 1.0)) return;
    const y0 = ladder.bottomY;
    const y1 = ladder.topY + 0.65;
    const railCol = DARK_OAK_TIMBER;
    const rungCol = 0x8c6b50;

    const alongX = Math.abs(ladder.normalZ) >= Math.abs(ladder.normalX);
    if (alongX) {
      painter.boxM(ladder.x - 0.45, y0, ladder.z - 0.13, ladder.x - 0.25, y1, ladder.z + 0.13, railCol);
      painter.boxM(ladder.x + 0.25, y0, ladder.z - 0.13, ladder.x + 0.45, y1, ladder.z + 0.13, railCol);
      for (let ry = y0 + 0.35; ry <= ladder.topY + 0.25; ry += 0.5) {
        painter.boxM(ladder.x - 0.35, ry, ladder.z - 0.1, ladder.x + 0.35, ry + 0.16, ladder.z + 0.1, rungCol);
      }
      const pitonZ = ladder.z - ladder.normalZ * 0.22;
      painter.boxM(ladder.x - 0.45, ladder.topY - 0.35, Math.min(ladder.z, pitonZ), ladder.x + 0.45, ladder.topY - 0.15, Math.max(ladder.z, pitonZ), 0x52525b, MAT_METAL);
    } else {
      painter.boxM(ladder.x - 0.13, y0, ladder.z - 0.45, ladder.x + 0.13, y1, ladder.z - 0.25, railCol);
      painter.boxM(ladder.x - 0.13, y0, ladder.z + 0.25, ladder.x + 0.13, y1, ladder.z + 0.45, railCol);
      for (let ry = y0 + 0.35; ry <= ladder.topY + 0.25; ry += 0.5) {
        painter.boxM(ladder.x - 0.1, ry, ladder.z - 0.35, ladder.x + 0.1, ry + 0.16, ladder.z + 0.35, rungCol);
      }
    }
  }

  /* ------------------------------------------------------------------------
   * Style-2 Architectural Micro-Voxel Helpers (Tudor, Gothic, Citadel & Wilds)
   * ---------------------------------------------------------------------- */

  _sampleDarkSlateShingle(vx, vy, vz, salt = 0) {
    const SLATE = [0x3b424a, 0x2f353c, 0x485059, 0x252a30];
    const stagger = (vy & 1) * 2;
    const shakeIdx = (vx + stagger + (vz >> 1)) >> 1;
    const h = hash3i(shakeIdx, vy + salt, vz >> 2);
    if ((h % 89) === 0) return 0x525e3c;
    return SLATE[h & 3];
  }

  _sampleAntiqueTerracottaTile(vx, vy, vz, salt = 0) {
    const TERRACOTTA = [0x8f4c36, 0x7d402c, 0x9e5940, 0x6e3725];
    const stagger = (vy & 1) * 2;
    const tileIdx = (vx + stagger + (vz >> 1)) >> 1;
    const h = hash3i(tileIdx, vy + salt, vz >> 2);
    if ((h % 97) === 0) return 0x59613f;
    if ((h % 43) === 0) return 0xa86b4c;
    return TERRACOTTA[h & 3];
  }

  _sampleCitadelSapphireSlate(vx, vy, vz, salt = 0) {
    const WEATHERED_CITADEL_SLATE = [0x48515a, 0x3b434b, 0x566069, 0x30373e];
    const stagger = (vy & 1) * 2;
    const shakeIdx = (vx + stagger + (vz >> 1)) >> 1;
    const h = hash3i(shakeIdx, vy + salt, vz >> 2);
    if ((h % 91) === 0) return 0x5c584d;
    return WEATHERED_CITADEL_SLATE[h & 3];
  }

  _makeTudorWallShader(x0, x1, y0, z0, z1) {
    const vx0b = Math.floor(x0 * 4) + 1;
    const vx1b = Math.floor(x1 * 4) - 2;
    const vz0b = Math.floor(z0 * 4) + 1;
    const vz1b = Math.floor(z1 * 4) - 2;
    const vy0b = Math.floor(y0 * 4);
    return (vx, vy, vz) => {
      const nearX = vx <= vx0b || vx >= vx1b;
      const nearZ = vz <= vz0b || vz >= vz1b;
      if (nearX && nearZ) return DARK_OAK_TIMBER;
      const dyV = vy - vy0b;
      if (dyV <= 1 || dyV >= 10 || dyV === 5) return DARK_OAK_TIMBER;
      if ((vx & 7) === 0 || (vz & 7) === 0) return DARK_OAK_TIMBER;
      if (
        (nearX && (((vz - vz0b - dyV) & 15) === 0 || ((vz1b - vz - dyV) & 15) === 0)) ||
        (nearZ && (((vx - vx0b - dyV) & 15) === 0 || ((vx1b - vx - dyV) & 15) === 0))
      ) {
        return DARK_OAK_TIMBER;
      }
      return TUDOR_LIME_PLASTER[hash3i(vx >> 1, vy >> 1, vz >> 1) % 3];
    };
  }

  _stampMullionWindowX(painter, wxFace, wy0, wy1, wz0, wz1, glowCol = 0xffb347) {
    painter.boxM(wxFace - 0.14, wy0, wz0, wxFace + 0.14, wy1, wz1, glowCol, MAT_EMISSIVE);
    const midY = (wy0 + wy1) * 0.5;
    const midZ = (wz0 + wz1) * 0.5;
    painter.boxM(wxFace - 0.18, wy0, midZ - 0.09, wxFace + 0.18, wy1, midZ + 0.09, DARK_OAK_TIMBER);
    painter.boxM(wxFace - 0.18, midY - 0.09, wz0 - 0.06, wxFace + 0.18, midY + 0.09, wz1 + 0.06, DARK_OAK_TIMBER);
    painter.boxM(wxFace - 0.22, wy0 - 0.18, wz0 - 0.15, wxFace + 0.22, wy0, wz1 + 0.15, 0x9c9282);
    painter.boxM(wxFace - 0.20, wy1, wz0 - 0.12, wxFace + 0.20, wy1 + 0.16, wz1 + 0.12, DARK_OAK_TIMBER);
  }

  _stampMullionWindowZ(painter, wzFace, wy0, wy1, wx0, wx1, glowCol = 0xffb347) {
    painter.boxM(wx0, wy0, wzFace - 0.14, wx1, wy1, wzFace + 0.14, glowCol, MAT_EMISSIVE);
    const midY = (wy0 + wy1) * 0.5;
    const midX = (wx0 + wx1) * 0.5;
    painter.boxM(midX - 0.09, wy0, wzFace - 0.18, midX + 0.09, wy1, wzFace + 0.18, DARK_OAK_TIMBER);
    painter.boxM(wx0 - 0.06, midY - 0.09, wzFace - 0.18, wx1 + 0.06, midY + 0.09, wzFace + 0.18, DARK_OAK_TIMBER);
    painter.boxM(wx0 - 0.15, wy0 - 0.18, wzFace - 0.22, wx1 + 0.15, wy0, wzFace + 0.22, 0x9c9282);
    painter.boxM(wx0 - 0.12, wy1, wzFace - 0.20, wx1 + 0.12, wy1 + 0.16, wzFace + 0.20, DARK_OAK_TIMBER);
  }

  _stampStreetLanternPost(painter, lx, lz, baseY, chunkProps = null, yaw = 0.0) {
    this._attachWroughtIronLanternProp(painter, chunkProps, lx, baseY, lz, yaw, 'street');
  }

  _stampTownPlanterBed(painter, px, pz, baseY, hueSeed = 0.55) {
    if (!painter.overlapsM(px - 2.6, pz - 2.6, px + 2.6, pz + 2.6, 0.5)) return;
    const curbFn = (vx, vy, vz) => COBBLE_CURB_PALETTE[hash3i(vx, vy, vz) & 3];
    const turfFn = (vx, vy, vz) => MOSS_LEDGE_PALETTE[hash3i(vx, vy, vz) & 3];
    painter.boxM(px - 1.75, baseY, pz - 1.75, px + 1.75, baseY + 0.45, pz + 1.75, curbFn);
    painter.boxM(px - 1.45, baseY + 0.15, pz - 1.45, px + 1.45, baseY + 0.52, pz + 1.45, turfFn);
    if (painter.cragFernCollector) {
      for (let a = 0; a < 4; a++) {
        const ang = a * Math.PI * 0.5 + 0.38;
        const fx = px + Math.cos(ang) * 0.92;
        const fz = pz + Math.sin(ang) * 0.92;
        if (fx >= painter.minX && fx < painter.maxX && fz >= painter.minZ && fz < painter.maxZ) {
          painter.cragFernCollector.push({
            wx: fx,
            wy: baseY + 0.52,
            wz: fz,
            yaw: ang,
            scale: 0.72,
            allowInPlaza: true,
          });
        }
      }
    }
    this._stampAutumnBroadleafOak(painter, px, baseY + 0.45, pz, 0.82, hueSeed);
  }

  _stampStripedMarketStall(painter, sx, sz, baseY, alongX, stripeColA, stripeColB, goodsKind = 'produce') {
    const hw = alongX ? 2.25 : 1.40;
    const hd = alongX ? 1.40 : 2.25;
    if (!painter.overlapsM(sx - hw - 0.85, sz - hd - 0.85, sx + hw + 0.85, sz + hd + 0.85, 0.5)) return;

    const stoneFootFn = (vx, vy, vz) => COBBLE_CURB_PALETTE[hash3i(vx, vy, vz) & 3];
    // Grounded stone plinth pads + 4 dark-oak corner posts + diagonal timber knee-braces (zero floating slabs)
    for (const dx of [-hw + 0.22, hw - 0.22]) {
      for (const dz of [-hd + 0.22, hd - 0.22]) {
        painter.boxM(sx + dx - 0.22, baseY - 0.75, sz + dz - 0.22, sx + dx + 0.22, baseY + 0.14, sz + dz + 0.22, stoneFootFn);
        painter.boxM(sx + dx - 0.13, baseY, sz + dz - 0.13, sx + dx + 0.13, baseY + 2.52, sz + dz + 0.13, DARK_OAK_TIMBER);
        if (alongX) {
          const sgnX = dx < 0 ? 1 : -1;
          painter.lineM(sx + dx, baseY + 1.82, sz + dz, sx + dx + sgnX * 0.52, baseY + 2.34, sz + dz, 0.09, DARK_OAK_TIMBER);
        } else {
          const sgnZ = dz < 0 ? 1 : -1;
          painter.lineM(sx + dx, baseY + 1.82, sz + dz, sx + dx, baseY + 2.34, sz + dz + sgnZ * 0.52, 0.09, DARK_OAK_TIMBER);
        }
      }
    }

    // Grounded oak plank counter, carved wainscot apron & recessed under-counter storage crates
    painter.boxM(sx - hw + 0.24, baseY - 0.65, sz - hd + 0.24, sx + hw - 0.24, baseY + 0.80, sz + hd - 0.24, WEATHERED_TIMBER);
    painter.carveM(sx - hw + 0.52, baseY + 0.16, sz - hd + 0.52, sx + hw - 0.52, baseY + 0.76, sz + hd - 0.52);
    painter.boxM(sx - hw + 0.14, baseY + 0.80, sz - hd + 0.14, sx + hw - 0.14, baseY + 0.98, sz + hd - 0.14, WARM_OAK_PLANK);

    // Grounded side oak barrel & burlap grain sack beside stall
    const sideBx = alongX ? sx + hw + 0.38 : sx + 0.45;
    const sideBz = alongX ? sz - 0.35 : sz + hd + 0.38;
    painter.cylinderM(sideBx, sideBz, baseY - 0.45, baseY + 0.76, 0.34, 0.34, WARM_OAK_PLANK);
    painter.cylinderM(sideBx, sideBz, baseY + 0.46, baseY + 0.58, 0.36, 0.36, 0x3f3f46, MAT_METAL);

    // Rich tabletop display merchandise + hanging warm brass merchant lantern
    if (goodsKind === 'potions') {
      const flaskCols = [0x10b981, 0x38bdf8, 0xfbbf24, 0xf43f5e];
      for (let i = -3; i <= 3; i++) {
        const gx = alongX ? sx + i * 0.48 : sx + ((i & 1) ? 0.25 : -0.25);
        const gz = alongX ? sz + ((i & 1) ? 0.25 : -0.25) : sz + i * 0.48;
        painter.boxM(gx - 0.14, baseY + 0.98, gz - 0.14, gx + 0.14, baseY + 1.30, gz + 0.14, flaskCols[(i + 4) & 3], MAT_EMISSIVE);
        painter.setM(gx, baseY + 1.32, gz, 0xd97706);
      }
    } else if (goodsKind === 'bakery') {
      for (let i = -2; i <= 2; i++) {
        const gx = alongX ? sx + i * 0.66 : sx;
        const gz = alongX ? sz : sz + i * 0.66;
        painter.boxM(gx - 0.26, baseY + 0.98, gz - 0.24, gx + 0.26, baseY + 1.14, gz + 0.24, 0x8c6b50);
        painter.boxM(gx - 0.20, baseY + 1.12, gz - 0.18, gx + 0.20, baseY + 1.30, gz + 0.18, (i & 1) ? 0xd97706 : 0xb45309);
      }
    } else if (goodsKind === 'textiles') {
      const boltCols = [0x8f4933, 0x52606b, 0xb87b32, 0x6e5646, 0x556b4d];
      for (let i = -2; i <= 2; i++) {
        const gx = alongX ? sx + i * 0.66 : sx;
        const gz = alongX ? sz : sz + i * 0.66;
        painter.boxM(gx - 0.24, baseY + 0.98, gz - 0.36, gx + 0.24, baseY + 1.24, gz + 0.36, boltCols[i + 2]);
        painter.boxM(gx - 0.08, baseY + 0.98, gz - 0.38, gx + 0.08, baseY + 1.26, gz + 0.38, 0xf2e7d3);
      }
    } else {
      const crateCols = [0x9e4731, 0x5e7d32, 0xc9932c, 0x7a5c3e, 0xb8622a];
      for (let i = -2; i <= 2; i++) {
        const gx = alongX ? sx + i * 0.68 : sx;
        const gz = alongX ? sz : sz + i * 0.68;
        painter.boxM(gx - 0.28, baseY + 0.98, gz - 0.28, gx + 0.28, baseY + 1.20, gz + 0.28, DARK_OAK_TIMBER);
        painter.boxM(gx - 0.22, baseY + 1.16, gz - 0.22, gx + 0.22, baseY + 1.35, gz + 0.22, crateCols[(i + 2) % 5]);
      }
    }
    painter.boxM(sx - 0.14, baseY + 2.02, sz - 0.14, sx + 0.14, baseY + 2.34, sz + 0.14, 0xffb347, MAT_EMISSIVE);

    // True 45-degree diagonal striped cloth awning (红白斜纹布篷) with ridge beam & scalloped tassels
    const diagStripeFn = (vx, vy, vz) => {
      const diagBand = ((vx + vz) >> 1) & 1;
      return diagBand === 0 ? stripeColA : stripeColB;
    };
    if (alongX) {
      painter.boxM(sx - hw - 0.30, baseY + 2.66, sz - 0.16, sx + hw + 0.30, baseY + 2.86, sz + 0.10, DARK_OAK_TIMBER);
      for (let z = -hd - 0.28; z <= hd + 0.04; z += 0.25) {
        const slopeT = (z + hd + 0.28) / (2 * hd + 0.56);
        const ay = baseY + 2.74 - Math.abs(slopeT - 0.44) * 0.92;
        painter.boxM(sx - hw - 0.26, ay, sz + z, sx + hw + 0.26, ay + 0.24, sz + z + 0.25, diagStripeFn);
      }
      for (let vx = Math.floor((sx - hw - 0.24) * 4); vx <= Math.floor((sx + hw + 0.24) * 4); vx++) {
        const cVal = (((vx + Math.floor(sz * 4)) >> 1) & 1) === 0 ? stripeColA : stripeColB;
        if ((vx & 1) === 0) {
          painter.setV(vx, Math.floor((baseY + 2.04) * 4), Math.floor((sz + hd + 0.20) * 4), cVal);
          painter.setV(vx, Math.floor((baseY + 2.18) * 4), Math.floor((sz - hd - 0.24) * 4), cVal);
        }
      }
    } else {
      painter.boxM(sx - 0.16, baseY + 2.66, sz - hd - 0.30, sx + 0.10, baseY + 2.86, sz + hd + 0.30, DARK_OAK_TIMBER);
      for (let x = -hw - 0.28; x <= hw + 0.04; x += 0.25) {
        const slopeT = (x + hw + 0.28) / (2 * hw + 0.56);
        const ay = baseY + 2.74 - Math.abs(slopeT - 0.44) * 0.92;
        painter.boxM(sx + x, ay, sz - hd - 0.26, sx + x + 0.25, ay + 0.24, sz + hd + 0.26, diagStripeFn);
      }
      for (let vz = Math.floor((sz - hd - 0.24) * 4); vz <= Math.floor((sz + hd + 0.24) * 4); vz++) {
        const cVal = (((vz + Math.floor(sx * 4)) >> 1) & 1) === 0 ? stripeColA : stripeColB;
        if ((vz & 1) === 0) {
          painter.setV(Math.floor((sx + hw + 0.20) * 4), Math.floor((baseY + 2.04) * 4), vz, cVal);
          painter.setV(Math.floor((sx - hw - 0.24) * 4), Math.floor((baseY + 2.18) * 4), vz, cVal);
        }
      }
    }
  }

  _stampTudorTownhouse(painter, cfg) {
    const {
      x0, x1, z0, z1, baseY,
      ridgeAlongZ = true,
      doorSide = '+x',
      roofSalt = 37,
      useSlateRoof = false,
      shopGlowCol = 0xffb347,
      hasChimney = true,
      hasDormer = true,
    } = cfg;
    if (!painter.overlapsM(x0 - 1.5, z0 - 1.5, x1 + 1.5, z1 + 1.5, 0.8)) return;

    const stoneFn = (vx, vy, vz) => TUDOR_STONE_BASE[hash3i(vx >> 1, vy, vz >> 1) & 3];
    const plasterFn = (vx, vy, vz) => TUDOR_LIME_PLASTER[hash3i(vx >> 1, vy >> 1, vz >> 1) % 3];
    const useTerracotta = Boolean(cfg.useTerracottaRoof) || (!useSlateRoof && (roofSalt % 3) === 1);
    const roofFn = useSlateRoof
      ? (vx, vy, vz) => this._sampleDarkSlateShingle(vx, vy, vz, roofSalt)
      : useTerracotta
        ? (vx, vy, vz) => this._sampleAntiqueTerracottaTile(vx, vy, vz, roofSalt)
        : (vx, vy, vz) => sampleCedarShingleColor(vx, vy, vz, roofSalt);

    // 1. Deep Grounded Battered Ashlar Foundation Skirt (down to baseY - 2.0m for 100% zero terrain hover!)
    painter.boxM(x0 - 0.26, baseY - 2.0, z0 - 0.26, x1 + 0.26, baseY - 0.25, z1 + 0.26, 0x665e54);
    painter.boxM(x0 - 0.18, baseY - 0.25, z0 - 0.18, x1 + 0.18, baseY + 0.44, z1 + 0.18, 0x8c8273);
    painter.boxM(x0, baseY + 0.44, z0, x1, baseY + 2.85, z1, stoneFn);
    painter.carveM(x0 + 0.75, baseY + 0.25, z0 + 0.75, x1 - 0.75, baseY + 2.65, z1 - 0.75);

    const midX = (x0 + x1) * 0.5;
    const midZ = (z0 + z1) * 0.5;

    // Ground story oak doorway, stone threshold step, shop bay window & hanging guild lantern
    if (doorSide === '+x') {
      painter.boxM(x1 - 0.15, baseY - 1.2, midZ - 1.15, x1 + 0.52, baseY + 0.16, midZ + 1.15, 0x9c9282);
      painter.carveM(x1 - 0.85, baseY + 0.16, midZ - 0.75, x1 + 0.25, baseY + 2.25, midZ + 0.75);
      painter.boxM(x1 - 0.15, baseY + 2.18, midZ - 0.98, x1 + 0.28, baseY + 2.46, midZ + 0.98, DARK_OAK_TIMBER);
      this._stampMullionWindowX(painter, x1, baseY + 0.92, baseY + 2.12, z0 + 1.1, midZ - 1.2, shopGlowCol);
      this._stampMullionWindowX(painter, x1, baseY + 0.92, baseY + 2.12, midZ + 1.2, z1 - 1.1, 0xffb347);
      painter.boxM(x1 + 0.05, baseY + 1.95, midZ + 0.92, x1 + 0.42, baseY + 2.32, midZ + 1.24, 0xffb347, MAT_EMISSIVE);
    } else if (doorSide === '-x') {
      painter.boxM(x0 - 0.52, baseY - 1.2, midZ - 1.15, x0 + 0.15, baseY + 0.16, midZ + 1.15, 0x9c9282);
      painter.carveM(x0 - 0.25, baseY + 0.16, midZ - 0.75, x0 + 0.85, baseY + 2.25, midZ + 0.75);
      painter.boxM(x0 - 0.28, baseY + 2.18, midZ - 0.98, x0 + 0.15, baseY + 2.46, midZ + 0.98, DARK_OAK_TIMBER);
      this._stampMullionWindowX(painter, x0, baseY + 0.92, baseY + 2.12, z0 + 1.1, midZ - 1.2, shopGlowCol);
      this._stampMullionWindowX(painter, x0, baseY + 0.92, baseY + 2.12, midZ + 1.2, z1 - 1.1, 0xffb347);
      painter.boxM(x0 - 0.42, baseY + 1.95, midZ + 0.92, x0 - 0.05, baseY + 2.32, midZ + 1.24, 0xffb347, MAT_EMISSIVE);
    } else {
      const dzFace = doorSide === '+z' ? z1 : z0;
      const sgn = doorSide === '+z' ? 1 : -1;
      painter.boxM(midX - 1.15, baseY - 1.2, dzFace - 0.25, midX + 1.15, baseY + 0.16, dzFace + sgn * 0.52, 0x9c9282);
      painter.carveM(midX - 0.75, baseY + 0.16, dzFace - 0.55, midX + 0.75, baseY + 2.25, dzFace + 0.55);
      painter.boxM(midX - 0.98, baseY + 2.18, dzFace - 0.25, midX + 0.98, baseY + 2.46, dzFace + 0.25, DARK_OAK_TIMBER);
      this._stampMullionWindowZ(painter, dzFace, baseY + 0.92, baseY + 2.12, x0 + 1.1, midX - 1.2, shopGlowCol);
      this._stampMullionWindowZ(painter, dzFace, baseY + 0.92, baseY + 2.12, midX + 1.2, x1 - 1.1, 0xffb347);
      painter.boxM(midX + 0.92, baseY + 1.95, dzFace + sgn * 0.05, midX + 1.24, baseY + 2.32, dzFace + sgn * 0.42, 0xffb347, MAT_EMISSIVE);
    }

    // 2. Overhanging Jettied 2nd Story with Oak Corbel Brackets & Diagonal Half-Timbering
    const jx0 = x0 - 0.50, jx1 = x1 + 0.50;
    const jz0 = z0 - 0.50, jz1 = z1 + 0.50;
    const y2 = baseY + 2.85;
    painter.boxM(jx0, y2 - 0.22, jz0, jx1, y2 + 0.06, jz1, DARK_OAK_TIMBER);

    for (let cxB = x0 + 0.75; cxB <= x1 - 0.75; cxB += 2.0) {
      painter.boxM(cxB - 0.14, y2 - 0.62, jz0 + 0.05, cxB + 0.14, y2 - 0.20, z0 + 0.15, DARK_OAK_TIMBER);
      painter.boxM(cxB - 0.14, y2 - 0.62, z1 - 0.15, cxB + 0.14, y2 - 0.20, jz1 - 0.05, DARK_OAK_TIMBER);
    }
    for (let czB = z0 + 0.75; czB <= z1 - 0.75; czB += 2.0) {
      painter.boxM(jx0 + 0.05, y2 - 0.62, czB - 0.14, x0 + 0.15, y2 - 0.20, czB + 0.14, DARK_OAK_TIMBER);
      painter.boxM(x1 - 0.15, y2 - 0.62, czB - 0.14, jx1 - 0.05, y2 - 0.20, czB + 0.14, DARK_OAK_TIMBER);
    }

    const tudorFn = this._makeTudorWallShader(jx0, jx1, y2, jz0, jz1);
    painter.boxM(jx0, y2 + 0.06, jz0, jx1, y2 + 2.65, jz0 + 0.75, tudorFn);
    painter.boxM(jx0, y2 + 0.06, jz1 - 0.75, jx1, y2 + 2.65, jz1, tudorFn);
    painter.boxM(jx0, y2 + 0.06, jz0, jx0 + 0.75, y2 + 2.65, jz1, tudorFn);
    painter.boxM(jx1 - 0.75, y2 + 0.06, jz0, jx1, y2 + 2.65, jz1, tudorFn);

    this._stampMullionWindowX(painter, jx0, y2 + 0.68, y2 + 1.96, midZ - 1.1, midZ + 1.1, 0xffb347);
    this._stampMullionWindowX(painter, jx1, y2 + 0.68, y2 + 1.96, midZ - 1.1, midZ + 1.1, 0xffb347);
    this._stampMullionWindowZ(painter, jz0, y2 + 0.68, y2 + 1.96, midX - 1.1, midX + 1.1, 0xffb347);
    this._stampMullionWindowZ(painter, jz1, y2 + 0.68, y2 + 1.96, midX - 1.1, midX + 1.1, 0xffb347);

    // 3. Stepped Pitched Shingle/Slate Roof + Half-Timbered Gable Infill + Gable King-Post Finials + Dormer + Chimney
    const roofBaseY = y2 + 2.65;
    if (ridgeAlongZ) {
      const halfW = (jx1 - jx0) * 0.5 + 0.55;
      const peakH = Math.min(3.5, halfW * 0.68);
      const midVx = Math.round(midX * 4);
      const collarVy = Math.round((roofBaseY + peakH * 0.48) * 4);
      const gableFn = (vx, vy, vz) => (vx === midVx || vy === collarVy || (vx & 7) === 0 ? DARK_OAK_TIMBER : plasterFn(vx, vy, vz));

      for (let x = jx0 - 0.50; x <= jx1 + 0.26; x += 0.25) {
        const dx = Math.abs(x + 0.125 - midX);
        const ry = roofBaseY + Math.max(0, (1.0 - dx / halfW) * peakH);
        painter.boxM(x, ry, jz0 - 0.45, x + 0.25, ry + 0.38, jz1 + 0.45, roofFn);
        painter.boxM(x, ry - 0.04, jz0 - 0.50, x + 0.25, ry + 0.42, jz0 - 0.20, DARK_OAK_TIMBER);
        painter.boxM(x, ry - 0.04, jz1 + 0.20, x + 0.25, ry + 0.42, jz1 + 0.50, DARK_OAK_TIMBER);
        if (ry > roofBaseY + 0.25 && x >= jx0 && x <= jx1 - 0.25) {
          painter.boxM(x, roofBaseY, jz0, x + 0.25, ry, jz0 + 0.55, gableFn);
          painter.boxM(x, roofBaseY, jz1 - 0.55, x + 0.25, ry, jz1, gableFn);
        }
      }
      painter.boxM(midX - 0.22, roofBaseY + peakH - 0.10, jz0 - 0.55, midX + 0.22, roofBaseY + peakH + 0.28, jz1 + 0.55, DARK_OAK_TIMBER);
      painter.boxM(midX - 0.14, roofBaseY + peakH + 0.25, jz0 - 0.52, midX + 0.14, roofBaseY + peakH + 0.95, jz0 - 0.24, DARK_OAK_TIMBER);
      painter.boxM(midX - 0.14, roofBaseY + peakH + 0.25, jz1 + 0.24, midX + 0.14, roofBaseY + peakH + 0.95, jz1 + 0.52, DARK_OAK_TIMBER);

      if (hasDormer) {
        const faceSign = doorSide === '-x' ? -1 : 1;
        const dxFace = faceSign > 0 ? jx1 - 0.65 : jx0 - 1.65;
        const dyBase = roofBaseY + 0.75;
        painter.boxM(dxFace, dyBase, midZ - 0.95, dxFace + 2.30, dyBase + 1.25, midZ + 0.95, plasterFn);
        for (let z = midZ - 1.20; z <= midZ + 0.96; z += 0.25) {
          const ddz = Math.abs(z + 0.125 - midZ);
          const dry = dyBase + 1.18 + Math.max(0, (1.0 - ddz / 1.22) * 0.76);
          painter.boxM(dxFace - 0.20, dry, z, dxFace + 2.50, dry + 0.28, z + 0.25, roofFn);
        }
        const winX = faceSign > 0 ? dxFace + 2.30 : dxFace;
        this._stampMullionWindowX(painter, winX, dyBase + 0.22, dyBase + 1.06, midZ - 0.55, midZ + 0.55, 0xffb347);
      }
    } else {
      const halfD = (jz1 - jz0) * 0.5 + 0.55;
      const peakH = Math.min(3.5, halfD * 0.68);
      const midVz = Math.round(midZ * 4);
      const collarVy = Math.round((roofBaseY + peakH * 0.48) * 4);
      const gableFn = (vx, vy, vz) => (vz === midVz || vy === collarVy || (vz & 7) === 0 ? DARK_OAK_TIMBER : plasterFn(vx, vy, vz));

      for (let z = jz0 - 0.50; z <= jz1 + 0.26; z += 0.25) {
        const dz = Math.abs(z + 0.125 - midZ);
        const ry = roofBaseY + Math.max(0, (1.0 - dz / halfD) * peakH);
        painter.boxM(jx0 - 0.45, ry, z, jx1 + 0.45, ry + 0.38, z + 0.25, roofFn);
        painter.boxM(jx0 - 0.50, ry - 0.04, z, jx0 - 0.20, ry + 0.42, z + 0.25, DARK_OAK_TIMBER);
        painter.boxM(jx1 + 0.20, ry - 0.04, z, jx1 + 0.50, ry + 0.42, z + 0.25, DARK_OAK_TIMBER);
        if (ry > roofBaseY + 0.25 && z >= jz0 && z <= jz1 - 0.25) {
          painter.boxM(jx0, roofBaseY, z, jx0 + 0.55, ry, z + 0.25, gableFn);
          painter.boxM(jx1 - 0.55, roofBaseY, z, jx1, ry, z + 0.25, gableFn);
        }
      }
      painter.boxM(jx0 - 0.55, roofBaseY + peakH - 0.10, midZ - 0.22, jx1 + 0.55, roofBaseY + peakH + 0.28, midZ + 0.22, DARK_OAK_TIMBER);
      painter.boxM(jx0 - 0.52, roofBaseY + peakH + 0.25, midZ - 0.14, jx0 - 0.24, roofBaseY + peakH + 0.95, midZ + 0.14, DARK_OAK_TIMBER);
      painter.boxM(jx1 + 0.24, roofBaseY + peakH + 0.25, midZ - 0.14, jx1 + 0.52, roofBaseY + peakH + 0.95, midZ + 0.14, DARK_OAK_TIMBER);

      if (hasDormer) {
        const faceSign = doorSide === '-z' ? -1 : 1;
        const dzFace = faceSign > 0 ? jz1 - 0.65 : jz0 - 1.65;
        const dyBase = roofBaseY + 0.75;
        painter.boxM(midX - 0.95, dyBase, dzFace, midX + 0.95, dyBase + 1.25, dzFace + 2.30, plasterFn);
        for (let x = midX - 1.20; x <= midX + 0.96; x += 0.25) {
          const ddx = Math.abs(x + 0.125 - midX);
          const dry = dyBase + 1.18 + Math.max(0, (1.0 - ddx / 1.22) * 0.76);
          painter.boxM(x, dry, dzFace - 0.20, x + 0.25, dry + 0.28, dzFace + 2.50, roofFn);
        }
        const winZ = faceSign > 0 ? dzFace + 2.30 : dzFace;
        this._stampMullionWindowZ(painter, winZ, dyBase + 0.22, dyBase + 1.06, midX - 0.55, midX + 0.55, 0xffb347);
      }
    }

    if (hasChimney) {
      const chX = x0 + 1.4;
      const chZ = z0 + 1.4;
      const chTop = roofBaseY + 4.25;
      painter.boxM(chX - 0.65, roofBaseY + 0.6, chZ - 0.65, chX + 0.65, chTop, chZ + 0.65, stoneFn);
      painter.boxM(chX - 0.82, chTop - 0.34, chZ - 0.82, chX + 0.82, chTop, chZ + 0.82, 0xa89d8c);
      painter.carveM(chX - 0.32, chTop - 0.28, chZ - 0.32, chX + 0.32, chTop + 0.10, chZ + 0.32);
    }
  }

  _stampWatchtowerRuin(painter, st) {
    if (!painter.overlapsM(st.minX, st.minZ, st.maxX, st.maxZ, 1.5)) return;
    const cx = st.cx ?? -17.5;
    const cz = st.cz ?? -19.5;
    const baseY = st.baseY ?? 9.5;

    const mossyStone = (vx, vy, vz) => {
      const h = hash3i(vx >> 1, vy, vz >> 1);
      if ((h % 5) === 0) return MOSS_LEDGE_PALETTE[h & 3];
      return TUDOR_STONE_BASE[h & 3];
    };

    const rBase = 3.55;
    const rTop = 3.25;
    painter.cylinderM(cx, cz, baseY - 1.4, baseY + 0.5, rBase + 0.32, rBase + 0.1, mossyStone);
    painter.cylinderM(cx, cz, baseY + 0.5, baseY + 5.75, rBase, rTop, (vx, vy, vz) => {
      const wx = (vx + 0.5) * 0.25 - cx;
      const wz = (vz + 0.5) * 0.25 - cz;
      const wy = (vy + 0.5) * 0.25 - baseY;
      const jag = ((hash3i(vx >> 1, 13, vz >> 1) & 7) - 3) * 0.14;
      const collapseLimit = 4.15 - (wx + wz * 0.85) * 0.34 + jag;
      if (wy > collapseLimit) {
        const merlonSector = (((vx >> 2) ^ (vz >> 2)) & 1) === 0;
        if (!(wy <= collapseLimit + 0.75 && merlonSector && collapseLimit > 4.35)) return null;
      }
      return mossyStone(vx, vy, vz);
    });

    painter.cylinderM(cx, cz, baseY + 0.35, baseY + 6.2, 2.45, 2.45, 0);
    painter.cylinderM(cx, cz, baseY - 0.5, baseY + 0.35, 2.55, 2.55, (vx, vy, vz) => COBBLE_STONE_PALETTE[hash3i(vx, vy, vz) & 3]);

    painter.carveM(cx - 0.95, baseY + 0.35, cz + 2.0, cx + 0.95, baseY + 2.55, cz + 3.9);
    painter.boxM(cx - 1.15, baseY + 2.50, cz + 2.85, cx + 1.15, baseY + 2.80, cz + 3.55, 0xa89d8c);
    painter.carveM(cx - 3.7, baseY + 1.65, cz - 0.20, cx - 2.2, baseY + 3.05, cz + 0.20);

    const stairSteps = 14;
    for (let s = 0; s < stairSteps; s++) {
      const t = s / stairSteps;
      const ang = 0.85 + t * 4.15;
      const sy = baseY + 0.45 + s * 0.25;
      const sx0 = cx + Math.cos(ang) * 1.35;
      const sz0 = cz + Math.sin(ang) * 1.35;
      const sx1 = cx + Math.cos(ang) * 2.42;
      const sz1 = cz + Math.sin(ang) * 2.42;
      painter.lineM(sx0, sy, sz0, sx1, sy, sz1, 0.24, 0x9c9282);
    }

    painter.boxM(cx - 2.35, baseY + 3.55, cz - 2.35, cx + 0.85, baseY + 3.82, cz + 0.65, WARM_OAK_PLANK);
    painter.boxM(cx - 2.35, baseY + 3.32, cz + 0.40, cx + 1.10, baseY + 3.58, cz + 0.68, DARK_OAK_TIMBER);

    const bx = cx - 0.75;
    const bz = cz - 0.85;
    const by = baseY + 3.82;
    painter.cylinderM(bx, bz, by, by + 0.55, 0.42, 0.65, 0x27272a, MAT_METAL);
    painter.cylinderM(bx, bz, by + 0.55, by + 0.82, 0.68, 0.75, 0x3f3f46, MAT_METAL);
    painter.ellipsoidM(bx, by + 0.88, bz, 0.54, 0.28, 0.54, (vx, vy) => ((vx + vy) & 1 ? 0xff5a14 : 0xfbbf24), MAT_EMISSIVE);

    for (const [rx, rz, rh] of [[2.8, 2.5, 0.65], [3.7, 1.1, 0.50], [3.5, -1.6, 0.75], [1.9, -3.4, 0.55]]) {
      painter.boxM(cx + rx - 0.45, baseY - 0.6, cz + rz - 0.40, cx + rx + 0.45, baseY + rh, cz + rz + 0.40, mossyStone);
    }
  }

  _stampCaravanArrivalWagon(painter, st) {
    if (!painter.overlapsM(st.minX, st.minZ, st.maxX, st.maxZ, 1.0)) return;
    const wx = -20.5;
    const wz = 14.5;
    const y = 6.0;

    painter.boxM(wx - 2.0, y + 0.65, wz - 1.1, wx + 2.0, y + 1.15, wz + 1.1, WARM_OAK_PLANK);
    painter.cylinderM(wx - 1.2, wz - 1.2, y, y + 0.9, 0.55, 0.55, DARK_OAK_TIMBER);
    painter.cylinderM(wx + 1.2, wz - 1.2, y, y + 0.9, 0.55, 0.55, DARK_OAK_TIMBER);
    painter.cylinderM(wx - 1.2, wz + 1.2, y, y + 0.9, 0.55, 0.55, DARK_OAK_TIMBER);
    painter.cylinderM(wx + 1.2, wz + 1.2, y, y + 0.9, 0.55, 0.55, DARK_OAK_TIMBER);
    painter.ellipsoidM(wx, y + 1.65, wz, 1.95, 1.05, 1.08, (vx) => ((vx >> 1) & 1 ? 0xdfd3be : 0xd2c4ad));
    painter.boxM(wx + 2.0, y + 1.35, wz - 0.2, wx + 2.3, y + 1.7, wz + 0.2, 0xffb347, MAT_EMISSIVE);
    painter.boxM(-14.2, y, 10.8, -13.9, y + 2.3, 11.1, DARK_OAK_TIMBER);
    painter.boxM(-14.2, y + 1.85, 10.1, -13.1, y + 2.15, 11.1, WARM_OAK_PLANK);
  }

  /* ------------------------------------------------------------------------
   * Secondary Anchor Landmark Sculptors (High Town, Abbey, Goblin, Keep, Abyss)
   * ---------------------------------------------------------------------- */

  _stampHighTownSouthGateApproach(painter, cx, cz, chunkProps = null) {
    if (!painter.overlapsM(cx - 7.5, cz + 33.8, cx + 7.5, cz + 44.8, 0.8)) return;
    // Full-span curbed stone processional stairway matching MacroWorldGraph (lz = 34.0..43.8, Y = 7.0 -> 5.5m)
    this._stampCurbedStoneStairs(painter, cx - 4.4, 7.0, cz + 34.2, cx + 4.4, 5.5, cz + 43.6, 'z', 2.6, 'cobble');
    // Flanking stone newel pedestals & heraldic iron lanterns at stair foot and ditch bridgehead
    const pierFn = (vx, vy, vz) => TUDOR_STONE_BASE[hash3i(vx >> 1, vy, vz >> 1) & 3];
    for (const sx of [-4.65, 4.65]) {
      painter.boxM(cx + sx - 0.55, 4.0, cz + 34.0, cx + sx + 0.55, 8.15, cz + 35.1, pierFn);
      painter.boxM(cx + sx - 0.65, 8.05, cz + 33.9, cx + sx + 0.65, 8.32, cz + 35.2, 0xa89d8c);
      painter.boxM(cx + sx - 0.55, 3.8, cz + 42.8, cx + sx + 0.55, 6.75, cz + 43.9, pierFn);
      painter.boxM(cx + sx - 0.65, 6.65, cz + 42.7, cx + sx + 0.65, 6.92, cz + 44.0, 0xa89d8c);
    }
    this._stampStreetLanternPost(painter, cx - 4.65, cz + 43.35, 6.92, chunkProps, 0.0);
    this._stampStreetLanternPost(painter, cx + 4.65, cz + 43.35, 6.92, chunkProps, Math.PI);
  }

  _stampWalledTownFortifications(painter, st, chunkProps = null) {
    if (!painter.overlapsM(st.minX, st.minZ, st.maxX, st.maxZ, 2.5)) return;
    const cx = st.cx;
    const cz = st.cz;

    const ashlarWallFn = (vx, vy, vz) => {
      const course = vy >> 1;
      const stag = (course & 1) * 2;
      const blockH = hash3i((vx + stag) >> 2, course, (vz + stag) >> 2);
      if ((vy & 1) === 0 && ((vx + stag) & 7) === 0) return 0x575047;
      return TUDOR_STONE_BASE[blockH & 3];
    };
    const talusStoneFn = (vx, vy, vz) => {
      const h = hash3i(vx >> 1, vy >> 1, vz >> 1);
      return vy <= 22 ? 0x575047 : [0x665e54, 0x756c61, 0x575047, 0x786f62][h & 3];
    };
    const slateConeFn = (vx, vy, vz) => this._sampleDarkSlateShingle(vx, vy, vz, 73);
    const walkCobbleFn = (vx, vy, vz) => COBBLE_STONE_PALETTE[hash3i(vx >> 1, vy, vz >> 1) & 3];

    const rOut = 34.0;
    const rIn = 30.0;
    const wallTopY = 10.0;

    // 1. Deep Grounded Ashlar Curtain Walls (Y = 4.0 .. 10.0m, battered talus plinth below ditch Y = 5.75m)
    // North Wall
    if (painter.overlapsM(cx - rOut - 1.5, cz - rOut - 1.5, cx + rOut + 1.5, cz - rIn + 1.2, 1.0)) {
      painter.boxM(cx - rOut - 0.65, 4.0, cz - rOut - 0.65, cx + rOut + 0.65, 6.5, cz - rIn + 0.35, talusStoneFn);
      painter.boxM(cx - rOut - 0.35, 6.5, cz - rOut - 0.35, cx + rOut + 0.35, 7.35, cz - rIn + 0.25, 0x8c8273);
      painter.boxM(cx - rOut, 7.25, cz - rOut, cx + rOut, wallTopY, cz - rIn, ashlarWallFn);
      painter.boxM(cx - rOut, wallTopY - 0.25, cz - rOut, cx + rOut, wallTopY, cz - rIn, walkCobbleFn);
      painter.boxM(cx - rOut, wallTopY, cz - rIn - 0.45, cx + rOut, wallTopY + 0.60, cz - rIn, 0x8c8273);
      for (let bx = -24; bx <= 24; bx += 8) {
        painter.boxM(cx + bx - 0.85, 4.0, cz - rOut - 1.05, cx + bx + 0.85, wallTopY - 0.25, cz - rOut, ashlarWallFn);
        painter.boxM(cx + bx - 0.92, wallTopY - 0.35, cz - rOut - 1.12, cx + bx + 0.92, wallTopY + 0.05, cz - rOut, 0xa89d8c);
        // Cross-shaped arrow-slit loophole
        painter.carveM(cx + bx + 3.84, 7.65, cz - rOut - 0.3, cx + bx + 4.16, 9.15, cz - rOut + 0.85);
        painter.carveM(cx + bx + 3.55, 8.32, cz - rOut - 0.3, cx + bx + 4.45, 8.62, cz - rOut + 0.55);
      }
    }

    // South Wall (split by 8m South Gatehouse Passage |lx| < 4.0)
    if (painter.overlapsM(cx - rOut - 1.5, cz + rIn - 1.2, cx + rOut + 1.5, cz + rOut + 2.0, 1.0)) {
      for (const [sx0, sx1] of [[-rOut, -4.0], [4.0, rOut]]) {
        painter.boxM(cx + sx0 - 0.35, 4.0, cz + rIn - 0.35, cx + sx1 + 0.35, 6.5, cz + rOut + 0.65, talusStoneFn);
        painter.boxM(cx + sx0 - 0.25, 6.5, cz + rIn - 0.25, cx + sx1 + 0.25, 7.35, cz + rOut + 0.35, 0x8c8273);
        painter.boxM(cx + sx0, 7.25, cz + rIn, cx + sx1, wallTopY, cz + rOut, ashlarWallFn);
        painter.boxM(cx + sx0, wallTopY - 0.25, cz + rIn, cx + sx1, wallTopY, cz + rOut, walkCobbleFn);
        for (let px = sx0; px < sx1; px += 2.0) {
          if (Math.abs(px + 10.0) < 1.8 || (px >= 11.5 && px <= 16.5) || Math.abs(px + 19.0) < 2.2) continue;
          painter.boxM(cx + px, wallTopY, cz + rIn, cx + Math.min(sx1, px + 2.0), wallTopY + 0.60, cz + rIn + 0.45, 0x8c8273);
        }
      }
      for (const bx of [-24, -16, 16, 24]) {
        painter.boxM(cx + bx - 0.85, 4.0, cz + rOut, cx + bx + 0.85, wallTopY - 0.25, cz + rOut + 1.05, ashlarWallFn);
        painter.boxM(cx + bx - 0.92, wallTopY - 0.35, cz + rOut, cx + bx + 0.92, wallTopY + 0.05, cz + rOut + 1.12, 0xa89d8c);
        painter.carveM(cx + bx + 3.84, 7.65, cz + rOut - 0.85, cx + bx + 4.16, 9.15, cz + rOut + 0.3);
        painter.carveM(cx + bx + 3.55, 8.32, cz + rOut - 0.55, cx + bx + 4.45, 8.62, cz + rOut + 0.3);
      }
    }

    // West Wall
    if (painter.overlapsM(cx - rOut - 1.5, cz - rOut, cx - rIn + 1.2, cz + rOut, 1.0)) {
      painter.boxM(cx - rOut - 0.65, 4.0, cz - rOut, cx - rIn + 0.35, 6.5, cz + rOut, talusStoneFn);
      painter.boxM(cx - rOut - 0.35, 6.5, cz - rOut, cx - rIn + 0.25, 7.35, cz + rOut, 0x8c8273);
      painter.boxM(cx - rOut, 7.25, cz - rOut, cx - rIn, wallTopY, cz + rOut, ashlarWallFn);
      painter.boxM(cx - rOut, wallTopY - 0.25, cz - rOut, cx - rIn, wallTopY, cz + rOut, walkCobbleFn);
      for (let pz = -rIn; pz < rIn; pz += 2.0) {
        if (Math.abs(pz - 8.0) < 1.8 || Math.abs(pz + 12.0) < 2.2) continue;
        painter.boxM(cx - rIn - 0.45, wallTopY, cz + pz, cx - rIn, wallTopY + 0.60, cz + pz + 2.0, 0x8c8273);
      }
      for (let bz = -24; bz <= 24; bz += 8) {
        painter.boxM(cx - rOut - 1.05, 4.0, cz + bz - 0.85, cx - rOut, wallTopY - 0.25, cz + bz + 0.85, ashlarWallFn);
        painter.boxM(cx - rOut - 1.12, wallTopY - 0.35, cz + bz - 0.92, cx - rOut, wallTopY + 0.05, cz + bz + 0.92, 0xa89d8c);
        painter.carveM(cx - rOut - 0.3, 7.65, cz + bz + 3.84, cx - rOut + 0.85, 9.15, cz + bz + 4.16);
        painter.carveM(cx - rOut - 0.3, 8.32, cz + bz + 3.55, cx - rOut + 0.55, 8.62, cz + bz + 4.45);
      }
    }

    // East Wall
    if (painter.overlapsM(cx + rIn - 1.2, cz - rOut, cx + rOut + 1.5, cz + rOut, 1.0)) {
      painter.boxM(cx + rIn - 0.35, 4.0, cz - rOut, cx + rOut + 0.65, 6.5, cz + rOut, talusStoneFn);
      painter.boxM(cx + rIn - 0.25, 6.5, cz - rOut, cx + rOut + 0.35, 7.35, cz + rOut, 0x8c8273);
      painter.boxM(cx + rIn, 7.25, cz - rOut, cx + rOut, wallTopY, cz + rOut, ashlarWallFn);
      painter.boxM(cx + rIn, wallTopY - 0.25, cz - rOut, cx + rOut, wallTopY, cz + rOut, walkCobbleFn);
      painter.boxM(cx + rIn, wallTopY, cz - rIn, cx + rIn + 0.45, wallTopY + 0.60, cz + rIn, 0x8c8273);
      for (let bz = -24; bz <= 24; bz += 8) {
        painter.boxM(cx + rOut, 4.0, cz + bz - 0.85, cx + rOut + 1.05, wallTopY - 0.25, cz + bz + 0.85, ashlarWallFn);
        painter.boxM(cx + rOut, wallTopY - 0.35, cz + bz - 0.92, cx + rOut + 1.12, wallTopY + 0.05, cz + bz + 0.92, 0xa89d8c);
        painter.carveM(cx + rOut - 0.85, 7.65, cz + bz + 3.84, cx + rOut + 0.3, 9.15, cz + bz + 4.16);
        painter.carveM(cx + rOut - 0.55, 8.32, cz + bz + 3.55, cx + rOut + 0.3, 8.62, cz + bz + 4.45);
      }
    }

    // 2. Machicolated Cornice Molding & Crenellated Battlement Merlons with Cross-Slit Loopholes
    for (let d = -28.0; d <= 26.5; d += 2.5) {
      // North merlons + corbel brackets
      painter.boxM(cx + d + 0.35, wallTopY - 0.65, cz - rOut - 0.42, cx + d + 1.15, wallTopY, cz - rOut, 0x8c8273);
      painter.boxM(cx + d, wallTopY, cz - rOut - 0.25, cx + d + 1.55, wallTopY + 1.35, cz - rOut + 0.65, ashlarWallFn);
      painter.boxM(cx + d - 0.10, wallTopY + 1.30, cz - rOut - 0.32, cx + d + 1.65, wallTopY + 1.52, cz - rOut + 0.72, 0xa89d8c);
      painter.carveM(cx + d + 0.64, wallTopY + 0.32, cz - rOut - 0.35, cx + d + 0.90, wallTopY + 1.08, cz - rOut + 0.75);

      // South merlons (skip gatehouse center)
      if (Math.abs(d + 0.75) > 7.5) {
        painter.boxM(cx + d + 0.35, wallTopY - 0.65, cz + rOut, cx + d + 1.15, wallTopY, cz + rOut + 0.42, 0x8c8273);
        painter.boxM(cx + d, wallTopY, cz + rOut - 0.65, cx + d + 1.55, wallTopY + 1.35, cz + rOut + 0.25, ashlarWallFn);
        painter.boxM(cx + d - 0.10, wallTopY + 1.30, cz + rOut - 0.72, cx + d + 1.65, wallTopY + 1.52, cz + rOut + 0.32, 0xa89d8c);
        painter.carveM(cx + d + 0.64, wallTopY + 0.32, cz + rOut - 0.75, cx + d + 0.90, wallTopY + 1.08, cz + rOut + 0.35);
      }

      // West merlons
      painter.boxM(cx - rOut - 0.42, wallTopY - 0.65, cz + d + 0.35, cx - rOut, wallTopY, cz + d + 1.15, 0x8c8273);
      painter.boxM(cx - rOut - 0.25, wallTopY, cz + d, cx - rOut + 0.65, wallTopY + 1.35, cz + d + 1.55, ashlarWallFn);
      painter.boxM(cx - rOut - 0.32, wallTopY + 1.30, cz + d - 0.10, cx - rOut + 0.72, wallTopY + 1.52, cz + d + 1.65, 0xa89d8c);
      painter.carveM(cx - rOut - 0.35, wallTopY + 0.32, cz + d + 0.64, cx - rOut + 0.75, wallTopY + 1.08, cz + d + 0.90);

      // East merlons
      painter.boxM(cx + rOut, wallTopY - 0.65, cz + d + 0.35, cx + rOut + 0.42, wallTopY, cz + d + 1.15, 0x8c8273);
      painter.boxM(cx + rOut - 0.65, wallTopY, cz + d, cx + rOut + 0.25, wallTopY + 1.35, cz + d + 1.55, ashlarWallFn);
      painter.boxM(cx + rOut - 0.72, wallTopY + 1.30, cz + d - 0.10, cx + rOut + 0.32, wallTopY + 1.52, cz + d + 1.65, 0xa89d8c);
      painter.carveM(cx + rOut - 0.75, wallTopY + 0.32, cz + d + 0.64, cx + rOut + 0.35, wallTopY + 1.08, cz + d + 0.90);
    }

    // 3. Four Machicolated Circular Corner Bastion Watchtowers (雉堞城垣悬挑角楼)
    for (const [tx, tz] of [[cx - 32.0, cz - 32.0], [cx + 32.0, cz - 32.0], [cx - 32.0, cz + 32.0], [cx + 32.0, cz + 32.0]]) {
      if (!painter.overlapsM(tx - 5.6, tz - 5.6, tx + 5.6, tz + 5.6, 0.5)) continue;
      // Deep battered talus footing reaching Y = 4.0m below outer ditch
      painter.cylinderM(tx, tz, 4.0, 7.4, 4.75, 4.10, talusStoneFn);
      painter.cylinderM(tx, tz, 7.4, 13.4, 4.05, 3.85, ashlarWallFn);

      // 12 radial stone machicolation corbel brackets & crenellated stone parapet gallery
      for (let k = 0; k < 12; k++) {
        const ang = (k / 12) * Math.PI * 2;
        const kx = tx + Math.cos(ang) * 4.20;
        const kz = tz + Math.sin(ang) * 4.20;
        painter.boxM(kx - 0.32, 12.65, kz - 0.32, kx + 0.32, 13.45, kz + 0.32, 0x8c8273);
        if ((k & 1) === 0) {
          const mx = tx + Math.cos(ang) * 4.38;
          const mz = tz + Math.sin(ang) * 4.38;
          painter.boxM(mx - 0.42, 14.10, mz - 0.42, mx + 0.42, 14.95, mz + 0.42, 0xa89d8c);
        }
      }
      painter.cylinderM(tx, tz, 13.35, 14.15, 4.52, 4.52, 0x9c9282);

      // Glowing mullioned watchroom windows & timber shutter frames
      for (let a = 0; a < 4; a++) {
        const ang = a * Math.PI * 0.5 + Math.PI * 0.25;
        const wxW = tx + Math.cos(ang) * 3.82;
        const wzW = tz + Math.sin(ang) * 3.82;
        painter.boxM(wxW - 0.42, 11.2, wzW - 0.42, wxW + 0.42, 12.45, wzW + 0.42, DARK_OAK_TIMBER);
        painter.boxM(wxW - 0.30, 11.35, wzW - 0.30, wxW + 0.30, 12.30, wzW + 0.30, 0xffb347, MAT_EMISSIVE);
      }

      // Steep conical dark-slate turret roof + dormers + wrought-iron weathervane spire (topY <= 21.4m)
      painter.cylinderM(tx, tz, 14.35, 19.65, 4.65, 0.24, slateConeFn);
      painter.cylinderM(tx, tz, 19.65, 21.20, 0.16, 0.07, 0x27272a, MAT_METAL);
      painter.sphereM(tx, 20.45, tz, 0.22, 0xfbbf24, MAT_METAL);
    }

    // 4. Twin-Tower South Barbican Gatehouse + Double Voussoir Arch + Forged Iron Portcullis + Raven-Crown Banners
    if (painter.overlapsM(cx - 11.0, cz + 27.5, cx + 11.0, cz + 44.8, 1.0)) {
      for (const gx of [cx - 5.9, cx + 5.9]) {
        painter.cylinderM(gx, cz + 32.3, 4.0, 7.2, 3.85, 3.42, talusStoneFn);
        painter.cylinderM(gx, cz + 32.3, 7.2, 14.5, 3.40, 3.20, ashlarWallFn);
        for (let k = 0; k < 10; k++) {
          const ang = (k / 10) * Math.PI * 2;
          const kx = gx + Math.cos(ang) * 3.48;
          const kz = cz + 32.3 + Math.sin(ang) * 3.48;
          painter.boxM(kx - 0.28, 13.8, kz - 0.28, kx + 0.28, 14.5, kz + 0.28, 0x8c8273);
        }
        painter.cylinderM(gx, cz + 32.3, 14.3, 15.0, 3.78, 3.78, 0x9c9282);
        painter.cylinderM(gx, cz + 32.3, 15.0, 19.8, 4.05, 0.22, slateConeFn);
        painter.cylinderM(gx, cz + 32.3, 19.8, 21.2, 0.15, 0.07, 0x27272a, MAT_METAL);
        painter.boxM(gx - 0.36, 11.4, cz + 35.2, gx + 0.36, 12.75, cz + 35.75, 0xffb347, MAT_EMISSIVE);

        // Swallowtail Crimson-and-Gold Raven-Crown Heraldic Vertical Banner
        painter.boxM(gx - 0.78, 11.15, cz + 35.55, gx + 0.78, 11.32, cz + 35.75, 0x27272a, MAT_METAL);
        painter.boxM(gx - 0.65, 8.25, cz + 35.52, gx + 0.65, 11.15, cz + 35.72, 0x9f1239);
        painter.carveM(gx - 0.22, 8.20, cz + 35.45, gx + 0.22, 8.85, cz + 35.80);
        painter.boxM(gx - 0.32, 9.55, cz + 35.60, gx + 0.32, 10.45, cz + 35.78, 0xfbbf24, MAT_METAL);
      }

      // Gatehouse arch bridge & crenellated murder-hole gallery (Y = 10.0m, clearance Y = 9.35m)
      painter.boxM(cx - 4.3, 9.25, cz + rIn, cx + 4.3, wallTopY, cz + rOut + 0.45, ashlarWallFn);
      painter.boxM(cx - 4.3, wallTopY - 0.25, cz + rIn, cx + 4.3, wallTopY, cz + rOut, walkCobbleFn);
      for (let gx = -3.6; gx <= 2.6; gx += 2.0) {
        painter.boxM(cx + gx, wallTopY, cz + rOut - 0.55, cx + gx + 1.35, wallTopY + 1.45, cz + rOut + 0.45, ashlarWallFn);
        painter.boxM(cx + gx - 0.08, wallTopY + 1.40, cz + rOut - 0.62, cx + gx + 1.43, wallTopY + 1.60, cz + rOut + 0.52, 0xa89d8c);
      }
      // Molded stone voussoir arch ring + gilded keystone shield + forged iron portcullis grille
      for (let vx = Math.floor((cx - 3.7) * 4); vx <= Math.floor((cx + 3.7) * 4); vx++) {
        const dx = (vx + 0.5) * 0.25 - cx;
        const archY = 7.62 + Math.sqrt(Math.max(0, 3.85 * 3.85 - dx * dx)) * 0.45;
        const vCol = (vx & 1) ? 0xa89d8c : 0x8c8273;
        painter.boxM(vx * 0.25, archY, cz + rOut - 0.35, (vx + 1) * 0.25, 9.45, cz + rOut + 0.48, vCol);
      }
      painter.boxM(cx - 0.45, 9.15, cz + rOut + 0.25, cx + 0.45, 9.95, cz + rOut + 0.65, 0xfbbf24, MAT_METAL);
      for (let px = cx - 3.0; px <= cx + 3.0; px += 0.5) {
        painter.boxM(px - 0.09, 8.65, cz + 32.0, px + 0.09, 9.75, cz + 32.24, 0x27272a, MAT_METAL);
      }
      painter.boxM(cx - 3.25, 8.95, cz + 31.96, cx + 3.25, 9.14, cz + 32.28, 0x27272a, MAT_METAL);
      painter.boxM(cx - 3.25, 9.42, cz + 31.96, cx + 3.25, 9.60, cz + 32.28, 0x27272a, MAT_METAL);

      this._stampHighTownSouthGateApproach(painter, cx, cz, chunkProps);
    }

    // 5. Interior Stone Ramp (lx = 12..16, deep skirt = 3.2m) & Braced Timber Scaling Stairs
    this._stampCurbedStoneStairs(painter, cx + 12.2, 7.0, cz + 18.2, cx + 15.8, 10.0, cz + 28.5, 'z', 3.2, 'cobble');

    if (painter.overlapsM(cx - 24.5, cz + 26.5, cx - 17.5, cz + 30.2, 0.5)) {
      const steps = 12;
      for (let i = 0; i <= steps; i++) {
        const tx = cx - 24.0 + (i / steps) * 5.2;
        const ty = 7.0 + (i / steps) * 3.0;
        painter.boxM(tx, ty - 0.25, cz + 28.2, tx + 0.52, ty, cz + 29.85, WARM_OAK_PLANK);
        if ((i & 3) === 0) {
          painter.boxM(tx + 0.1, 6.2, cz + 28.25, tx + 0.36, ty, cz + 28.5, DARK_OAK_TIMBER);
        }
      }
      painter.lineM(cx - 24.0, 7.85, cz + 28.22, cx - 18.6, 10.85, cz + 28.22, 0.12, DARK_OAK_TIMBER);
    }
    if (painter.overlapsM(cx - 30.2, cz - 17.5, cx - 26.5, cz - 10.5, 0.5)) {
      const steps = 12;
      for (let i = 0; i <= steps; i++) {
        const tz = cz - 17.0 + (i / steps) * 5.2;
        const ty = 7.0 + (i / steps) * 3.0;
        painter.boxM(cx - 29.85, ty - 0.25, tz, cx - 28.2, ty, tz + 0.52, WARM_OAK_PLANK);
        if ((i & 3) === 0) {
          painter.boxM(cx - 28.5, 6.2, tz + 0.1, cx - 28.25, ty, tz + 0.36, DARK_OAK_TIMBER);
        }
      }
      painter.lineM(cx - 28.22, 7.85, cz - 17.0, cx - 28.22, 10.85, cz - 11.6, 0.12, DARK_OAK_TIMBER);
    }

    // 6. South-East Ward Garrison Watchhouse & Supply Yard (fills SE quadrant inside walls cleanly)
    this._stampTudorTownhouse(painter, {
      x0: cx + 18.2,
      x1: cx + 26.0,
      z0: cz + 8.2,
      z1: cz + 16.8,
      baseY: 7.0,
      ridgeAlongZ: true,
      doorSide: '-x',
      roofSalt: 149,
      useSlateRoof: true,
      shopGlowCol: 0xffb347,
      hasChimney: true,
      hasDormer: true,
    });
    this._stampStreetLanternPost(painter, cx + 16.8, cz + 7.2, 7.0, chunkProps, -Math.PI * 0.5);
  }

  _stampGothicChapel(painter, st, chunkProps = null) {
    if (!painter.overlapsM(st.minX, st.minZ, st.maxX, st.maxZ, 2.5)) return;
    const cx = st.cx;
    const cz = st.cz;
    const baseY = 8.0;
    const zMid = cz - 0.5;

    const stoneFn = (vx, vy, vz) => {
      const course = vy >> 1;
      const stag = (course & 1) * 2;
      return TUDOR_STONE_BASE[hash3i((vx + stag) >> 1, course, (vz + stag) >> 1) & 3];
    };
    const trimStone = 0xb5aa99;
    const darkTrim = 0x665e54;
    const slateFn = (vx, vy, vz) => this._sampleDarkSlateShingle(vx, vy, vz, 59);

    // 1. Grounded Chapel Dais Retaining Terrace (Y = 5.8..8.0m) + Processional West & South Stone Stairways
    painter.boxM(cx - 8.0, 5.8, cz - 11.6, cx + 8.6, baseY - 0.25, cz + 10.6, darkTrim);
    painter.boxM(cx - 7.8, baseY - 0.25, cz - 11.4, cx + 8.4, baseY, cz + 10.4, (vx, vy, vz) =>
      (((vx >> 1) + (vz >> 1)) & 1 ? 0x9c9282 : 0x8c8273)
    );
    // Low carved Gothic dais curb posts along terrace edge (leaving stairs wide open)
    for (let bz = cz - 11.0; bz <= cz + 10.0; bz += 3.0) {
      if (Math.abs(bz - zMid) > 4.2) {
        painter.boxM(cx - 8.05, baseY, bz - 0.28, cx - 7.55, baseY + 0.68, bz + 0.28, trimStone);
      }
    }
    this._stampCurbedStoneStairs(painter, cx - 11.2, 7.0, cz - 3.6, cx - 7.2, 8.0, cz + 2.8, 'x', 2.2, 'cobble');
    this._stampCurbedStoneStairs(painter, cx - 3.8, 8.0, cz + 10.2, cx + 0.6, 7.0, cz + 12.6, 'z', 2.2, 'cobble');

    // Molded Cathedral Ashlar Plinth (Y = 6.0..8.45m)
    painter.boxM(cx - 6.85, 6.0, cz - 9.35, cx + 6.85, baseY + 0.45, cz + 8.35, 0x8c8273);

    // 2. Main Nave Ashlar Stone Walls (aligned with MacroWorldGraph isBlockedByWall: cx-6.5..cx+6.5, cz-9.0..cz+8.0)
    painter.boxM(cx - 6.5, baseY + 0.45, cz - 9.0, cx + 6.5, baseY + 6.35, cz + 8.0, stoneFn);
    painter.carveM(cx - 5.15, baseY + 0.25, cz - 7.65, cx + 5.15, baseY + 6.05, cz + 6.65);
    painter.boxM(cx - 5.2, baseY, cz - 7.7, cx + 5.2, baseY + 0.25, cz + 6.7, (vx, vy, vz) =>
      (((vx >> 1) + (vz >> 1)) & 1 ? 0xa89d8c : 0x786f62)
    );

    // Recessed Multi-Order Pointed Gothic West Portal + Gabled Tympanum Relief
    painter.carveM(cx - 6.95, baseY + 0.25, cz - 1.50, cx - 4.90, baseY + 3.25, cz + 1.50);
    for (const sz of [-1.85, 1.55]) {
      painter.boxM(cx - 7.25, baseY, cz + sz, cx - 6.45, baseY + 3.55, cz + sz + 0.32, trimStone);
    }
    painter.lineM(cx - 7.10, baseY + 3.25, cz - 1.78, cx - 7.10, baseY + 4.55, zMid, 0.26, trimStone);
    painter.lineM(cx - 7.10, baseY + 3.25, cz + 1.68, cx - 7.10, baseY + 4.55, zMid, 0.26, trimStone);
    painter.boxM(cx - 7.18, baseY + 4.50, zMid - 0.14, cx - 6.85, baseY + 5.05, zMid + 0.14, 0xfbbf24, MAT_METAL);

    // Interior Nave Wooden Pews & Gilded Sun-Chalice High Altar (keeps Chaplain Alden at cx-4, cz clear)
    for (const pz of [-5.4, -3.3, 2.7, 4.8]) {
      for (const px of [-2.0, 0.8]) {
        painter.boxM(cx + px - 0.85, baseY + 0.25, cz + pz - 0.35, cx + px + 0.85, baseY + 0.72, cz + pz + 0.35, WARM_OAK_PLANK);
        painter.boxM(cx + px + 0.62, baseY + 0.72, cz + pz - 0.35, cx + px + 0.85, baseY + 1.24, cz + pz + 0.35, DARK_OAK_TIMBER);
      }
    }
    painter.boxM(cx + 3.35, baseY + 0.25, cz - 2.0, cx + 4.85, baseY + 1.40, cz + 1.8, trimStone);
    painter.boxM(cx + 3.50, baseY + 1.40, cz - 1.65, cx + 4.70, baseY + 1.58, cz + 1.45, 0x9f1239);
    painter.boxM(cx + 3.95, baseY + 1.58, zMid - 0.20, cx + 4.35, baseY + 2.35, zMid + 0.20, 0xfbbf24, MAT_METAL);
    painter.boxM(cx + 4.05, baseY + 1.58, cz - 1.25, cx + 4.32, baseY + 2.25, cz - 0.98, 0xffd166, MAT_EMISSIVE);
    painter.boxM(cx + 4.05, baseY + 1.58, cz + 0.75, cx + 4.32, baseY + 2.25, cz + 1.02, 0xffd166, MAT_EMISSIVE);

    // 3. Double-Tier Arched Gothic Flying Buttresses, Crocketed Pinnacle Spires & Gargoyle Waterspouts
    const bayXs = [-4.4, -1.4, 1.6, 4.6];
    for (const bx of bayXs) {
      for (const side of [-1, 1]) {
        const wallZ = side < 0 ? cz - 9.0 : cz + 8.0;
        const pierZ = wallZ + side * 2.55;
        // Grounded stepped outer buttress pier (down to Y = 5.8m) + crocketed pinnacle spirelet + golden finial
        painter.boxM(cx + bx - 0.58, 5.8, Math.min(pierZ - 0.58, pierZ), cx + bx + 0.58, baseY + 2.8, Math.max(pierZ + 0.58, pierZ), stoneFn);
        painter.boxM(cx + bx - 0.48, baseY + 2.8, Math.min(pierZ - 0.48, pierZ), cx + bx + 0.48, baseY + 5.75, Math.max(pierZ + 0.48, pierZ), stoneFn);
        painter.boxM(cx + bx - 0.58, baseY + 5.55, pierZ - 0.58, cx + bx + 0.58, baseY + 5.88, pierZ + 0.58, trimStone);
        painter.cylinderM(cx + bx, pierZ, baseY + 5.88, baseY + 7.95, 0.54, 0.12, trimStone);
        painter.boxM(cx + bx - 0.09, baseY + 7.95, pierZ - 0.09, cx + bx + 0.09, baseY + 8.45, pierZ + 0.09, 0xfbbf24, MAT_METAL);

        // Curved upper & lower arched flying buttress flyers + vertical stone mullion spandrel strut + gargoyle spout
        const midZFly = (pierZ + wallZ) * 0.5;
        painter.lineM(cx + bx, baseY + 4.35, pierZ, cx + bx, baseY + 5.45, midZFly, 0.26, trimStone);
        painter.lineM(cx + bx, baseY + 5.45, midZFly, cx + bx, baseY + 6.05, wallZ, 0.26, trimStone);
        painter.lineM(cx + bx, baseY + 2.45, pierZ, cx + bx, baseY + 3.55, midZFly, 0.23, stoneFn);
        painter.lineM(cx + bx, baseY + 3.55, midZFly, cx + bx, baseY + 4.20, wallZ, 0.23, stoneFn);
        painter.boxM(cx + bx - 0.14, baseY + 3.55, midZFly - 0.14, cx + bx + 0.14, baseY + 5.45, midZFly + 0.14, trimStone);
        painter.lineM(cx + bx, baseY + 5.72, pierZ, cx + bx, baseY + 5.62, pierZ + side * 0.85, 0.14, darkTrim);
      }
    }

    // Amber-Crimson-Gold Pointed Stained-Glass Lancet Windows between Buttress Bays & East Chancel Triplet
    const lancetXs = [-2.9, 0.1, 3.1];
    const stainedGlassFn = (vx, vy, vz) => {
      if ((vy & 3) === 0) return 0x27272a;
      const band = (vy + vx + vz) % 4;
      return band === 0 ? 0xfbbf24 : (band === 1 ? 0xe11d48 : (band === 2 ? 0xf59e0b : 0xf43f5e));
    };
    for (const lxW of lancetXs) {
      painter.boxM(cx + lxW - 0.62, baseY + 1.65, cz - 9.10, cx + lxW + 0.62, baseY + 4.95, cz - 8.72, stainedGlassFn, MAT_EMISSIVE);
      painter.boxM(cx + lxW - 0.10, baseY + 1.65, cz - 9.14, cx + lxW + 0.10, baseY + 4.95, cz - 8.95, 0x27272a);
      painter.boxM(cx + lxW - 0.62, baseY + 1.65, cz + 7.72, cx + lxW + 0.62, baseY + 4.95, cz + 8.10, stainedGlassFn, MAT_EMISSIVE);
      painter.boxM(cx + lxW - 0.10, baseY + 1.65, cz + 7.95, cx + lxW + 0.10, baseY + 4.95, cz + 8.14, 0x27272a);
    }
    for (const ez of [-2.6, -0.5, 1.6]) {
      const hTop = ez === -0.5 ? 5.45 : 4.55;
      painter.boxM(cx + 6.22, baseY + 1.65, cz + ez - 0.58, cx + 6.60, baseY + hTop, cz + ez + 0.58, stainedGlassFn, MAT_EMISSIVE);
    }

    // 4. Steep Dual-Pitched Dark-Slate Roof, Cresting & Carved Stone Gable Copings
    const roofBaseY = baseY + 6.35;
    const halfSpanZ = 9.25;
    const peakRise = 4.85;
    for (let z = cz - 9.75; z <= cz + 8.55; z += 0.25) {
      const dz = Math.abs(z + 0.125 - zMid);
      const ry = roofBaseY + Math.max(0, (1.0 - dz / halfSpanZ) * peakRise);
      painter.boxM(cx - 6.95, ry, z, cx + 6.95, ry + 0.42, z + 0.25, slateFn);
      painter.boxM(cx - 7.12, ry - 0.05, z, cx - 6.65, ry + 0.54, z + 0.25, trimStone);
      painter.boxM(cx + 6.65, ry - 0.05, z, cx + 7.12, ry + 0.54, z + 0.25, trimStone);
      if (ry > roofBaseY + 0.25 && z >= cz - 9.0 && z <= cz + 7.75) {
        painter.boxM(cx - 6.5, roofBaseY, z, cx - 5.70, ry, z + 0.25, stoneFn);
        painter.boxM(cx + 5.70, roofBaseY, z, cx + 6.5, ry, z + 0.25, stoneFn);
      }
    }
    painter.boxM(cx - 7.12, roofBaseY + peakRise - 0.10, zMid - 0.22, cx + 7.12, roofBaseY + peakRise + 0.32, zMid + 0.22, 0x1e293b);
    // East chancel gable cross finial
    painter.boxM(cx + 6.82, roofBaseY + peakRise + 0.30, zMid - 0.12, cx + 7.06, roofBaseY + peakRise + 1.35, zMid + 0.12, 0xfbbf24, MAT_METAL);
    painter.boxM(cx + 6.82, roofBaseY + peakRise + 0.85, zMid - 0.45, cx + 7.06, roofBaseY + peakRise + 1.05, zMid + 0.45, 0xfbbf24, MAT_METAL);

    // 5. Radiant Amber & Crimson Gothic Rose Windows (West Grand Rose Window + East Chancel Rose Oculus)
    const stampRoseWindowX = (wxPlane, centerY, centerZ, radiusM) => {
      const vxOuter = Math.floor(wxPlane * 4);
      for (let vy = Math.floor((centerY - radiusM - 0.35) * 4); vy <= Math.ceil((centerY + radiusM + 0.35) * 4); vy++) {
        for (let vz = Math.floor((centerZ - radiusM - 0.35) * 4); vz <= Math.ceil((centerZ + radiusM + 0.35) * 4); vz++) {
          const dy = (vy + 0.5) * 0.25 - centerY;
          const dz = (vz + 0.5) * 0.25 - centerZ;
          const r = Math.hypot(dy, dz);
          if (r > radiusM + 0.30) continue;
          if (r >= radiusM - 0.12) {
            painter.setV(vxOuter, vy, vz, trimStone);
            painter.setV(vxOuter + 1, vy, vz, trimStone);
          } else {
            const ang = Math.atan2(dy, dz) + Math.PI;
            const spoke12 = Math.abs(Math.sin(ang * 6.0)) < 0.13 && r > 0.42;
            const isRing = Math.abs(r - radiusM * 0.52) < 0.12;
            if (spoke12 || isRing) {
              painter.setV(vxOuter, vy, vz, 0x27272a);
              painter.setV(vxOuter + 1, vy, vz, 0x27272a);
            } else {
              const sector = Math.floor((ang / (Math.PI * 2)) * 12) % 4;
              const petalCol = r < 0.44
                ? 0xffea75
                : (sector === 0 ? 0xfbbf24 : (sector === 1 ? 0xe11d48 : (sector === 2 ? 0xf59e0b : 0xf43f5e)));
              painter.setV(vxOuter, vy, vz, petalCol, MAT_EMISSIVE);
              painter.setV(vxOuter + 1, vy, vz, petalCol, MAT_EMISSIVE);
            }
          }
        }
      }
    };
    stampRoseWindowX(cx - 6.72, baseY + 6.05, zMid, 2.08);
    stampRoseWindowX(cx + 6.42, baseY + 6.85, zMid, 1.38);

    // 6. Soaring Multi-Stage Gothic Bell-Tower, Corner Pinnacles & Gilded Latin Cross Spire (topY = 27.45m < 28.0m)
    const btx = cx - 4.3;
    const btz = zMid;
    painter.boxM(btx - 2.35, baseY + 8.0, btz - 2.35, btx + 2.35, baseY + 14.3, btz + 2.35, stoneFn);
    // Corner clasping buttresses & 4 corner belfry pinnacle spirelets
    for (const dx of [-2.35, 2.35]) {
      for (const dz of [-2.35, 2.35]) {
        painter.boxM(btx + dx - 0.32, baseY + 8.0, btz + dz - 0.32, btx + dx + 0.32, baseY + 14.65, btz + dz + 0.32, trimStone);
        painter.cylinderM(btx + dx, btz + dz, baseY + 14.65, baseY + 16.35, 0.34, 0.08, trimStone);
      }
    }
    painter.boxM(btx - 2.55, baseY + 14.1, btz - 2.55, btx + 2.55, baseY + 14.55, btz + 2.55, trimStone);
    // Twin-lancet open belfry arches & gleaming cast-bronze bell with clapper
    painter.carveM(btx - 2.45, baseY + 11.2, btz - 0.92, btx + 2.45, baseY + 13.45, btz + 0.92);
    painter.carveM(btx - 0.92, baseY + 11.2, btz - 2.45, btx + 0.92, baseY + 13.45, btz + 2.45);
    painter.boxM(btx - 1.6, baseY + 13.25, btz - 0.16, btx + 1.6, baseY + 13.50, btz + 0.16, DARK_OAK_TIMBER);
    painter.cylinderM(btx, btz, baseY + 11.85, baseY + 13.15, 0.88, 0.46, 0xd97706, MAT_METAL);
    painter.sphereM(btx, baseY + 11.75, btz, 0.22, 0xfbbf24, MAT_METAL);

    // Steep octagonal dark-slate spire + 4 gablet lucarnes + gilded orb & Latin cross finial (baseY + 19.45 = 27.45m)
    painter.cylinderM(btx, btz, baseY + 14.55, baseY + 18.15, 2.38, 0.18, slateFn);
    for (const [lxG, lzG] of [[1.45, 0], [-1.45, 0], [0, 1.45], [0, -1.45]]) {
      painter.boxM(btx + lxG - 0.32, baseY + 15.1, btz + lzG - 0.32, btx + lxG + 0.32, baseY + 16.05, btz + lzG + 0.32, trimStone);
    }
    painter.sphereM(btx, baseY + 18.28, btz, 0.28, 0xfbbf24, MAT_METAL);
    painter.boxM(btx - 0.14, baseY + 18.25, btz - 0.14, btx + 0.14, baseY + 19.48, btz + 0.14, 0xfbbf24, MAT_METAL);
    painter.boxM(btx - 0.14, baseY + 18.88, btz - 0.64, btx + 0.14, baseY + 19.12, btz + 0.64, 0xfbbf24, MAT_METAL);
    painter.boxM(btx - 0.64, baseY + 18.88, btz - 0.14, btx + 0.64, baseY + 19.12, btz + 0.14, 0xfbbf24, MAT_METAL);

    this._stampStreetLanternPost(painter, cx - 7.6, cz - 4.4, baseY, chunkProps, Math.PI);
    this._stampStreetLanternPost(painter, cx - 7.6, cz + 3.4, baseY, chunkProps, Math.PI);
  }

  _stampTownMarketAndApothecary(painter, st, chunkProps = null) {
    if (!painter.overlapsM(st.minX, st.minZ, st.maxX, st.maxZ, 2.5)) return;
    const tcx = st.townCx ?? (st.cx + 10);
    const tcz = st.townCz ?? (st.cz - 2);
    const baseY = 7.0;

    // 1. Crow-Feather Apothecary Guildhall (lx in [-25.5, -16.8], lz in [-12.8, -3.6]; Vera stands at tcx-15, tcz-6)
    this._stampTudorTownhouse(painter, {
      x0: tcx - 25.5,
      x1: tcx - 16.8,
      z0: tcz - 12.8,
      z1: tcz - 3.6,
      baseY: 7.0,
      ridgeAlongZ: true,
      doorSide: '+x',
      roofSalt: 37,
      useSlateRoof: false,
      shopGlowCol: 0x34d399,
      hasChimney: true,
      hasDormer: true,
    });
    if (painter.overlapsM(tcx - 17.2, tcz - 5.2, tcx - 14.8, tcz - 3.8, 0.3)) {
      painter.boxM(tcx - 16.8, baseY + 2.52, tcz - 4.55, tcx - 15.1, baseY + 2.68, tcz - 4.35, 0x27272a, MAT_METAL);
      painter.cylinderM(tcx - 15.65, tcz - 4.45, baseY + 1.82, baseY + 2.34, 0.36, 0.18, 0x10b981, MAT_EMISSIVE);
      painter.boxM(tcx - 15.78, baseY + 2.34, tcz - 4.57, tcx - 15.52, baseY + 2.52, tcz - 4.33, 0xd97706);
    }

    // 2. North Artisan Terrace Dressed Retaining Wall + Curbed Stairs (7.0 -> 7.5m) + 2-Story Tudor Guildhouse
    if (painter.overlapsM(tcx - 26.8, tcz - 18.0, tcx + 3.5, tcz - 13.5, 0.8)) {
      const curbWallFn = (vx, vy, vz) => TUDOR_STONE_BASE[hash3i(vx >> 1, vy, vz >> 1) & 3];
      painter.boxM(tcx - 26.2, 5.8, tcz - 16.2, tcx - 10.6, 7.52, tcz - 15.2, curbWallFn);
      painter.boxM(tcx - 26.3, 7.45, tcz - 16.3, tcx - 10.5, 7.66, tcz - 15.1, 0xa89d8c);
      painter.boxM(tcx - 6.4, 5.8, tcz - 16.2, tcx + 2.6, 7.52, tcz - 15.2, curbWallFn);
      painter.boxM(tcx - 6.5, 7.45, tcz - 16.3, tcx + 2.7, 7.66, tcz - 15.1, 0xa89d8c);
      this._stampCurbedStoneStairs(painter, tcx - 10.4, 7.0, tcz - 14.3, tcx - 6.6, 7.5, tcz - 16.6, 'z', 2.0, 'cobble');
    }
    this._stampTudorTownhouse(painter, {
      x0: tcx - 23.5,
      x1: tcx - 12.5,
      z0: tcz - 25.5,
      z1: tcz - 17.8,
      baseY: 7.5,
      ridgeAlongZ: false,
      doorSide: '+z',
      roofSalt: 91,
      useSlateRoof: true,
      shopGlowCol: 0xffb347,
      hasChimney: true,
      hasDormer: true,
    });

    // 3. South-West Merchant & Bakery 2-Story Tudor Townhouse
    this._stampTudorTownhouse(painter, {
      x0: tcx - 25.5,
      x1: tcx - 17.0,
      z0: tcz + 7.2,
      z1: tcz + 16.8,
      baseY: 7.0,
      ridgeAlongZ: true,
      doorSide: '+x',
      roofSalt: 113,
      useSlateRoof: false,
      shopGlowCol: 0xffb347,
      hasChimney: true,
      hasDormer: true,
    });

    // 4. Circular Fountain Plaza Radiating Cobblestone Compass-Rose Mosaic & Sculpted Raven-Crown Fountain
    const fx = tcx - 2.0;
    const fz = tcz + 4.0;
    const fy = 7.25;
    if (painter.overlapsM(fx - 10.8, fz - 10.8, fx + 10.8, fz + 10.8, 0.5)) {
      // Flush radial cobblestone compass-rose pavement (inner disc r <= 6.8m at Y = 7.25m, outer ring 6.8..10.4m at Y = 7.0m)
      const vxMin = Math.max(painter.vx0, Math.floor((fx - 10.5) * 4));
      const vxMax = Math.min(painter.vx1, Math.ceil((fx + 10.5) * 4));
      const vzMin = Math.max(painter.vz0, Math.floor((fz - 10.5) * 4));
      const vzMax = Math.min(painter.vz1, Math.ceil((fz + 10.5) * 4));
      for (let vz = vzMin; vz <= vzMax; vz++) {
        const dz = (vz + 0.5) * 0.25 - fz;
        for (let vx = vxMin; vx <= vxMax; vx++) {
          const dx = (vx + 0.5) * 0.25 - fx;
          const r = Math.hypot(dx, dz);
          if (r < 3.10 || r > 10.45) continue;
          const ang = Math.atan2(dz, dx) + Math.PI;
          const spoke16 = Math.abs(Math.sin(ang * 8.0));
          const spoke8 = Math.abs(Math.sin(ang * 4.0));
          const isCurbStep = Math.abs(r - 6.80) < 0.26 || Math.abs(r - 10.22) < 0.24 || Math.abs(r - 4.85) < 0.18;
          let pavCol;
          if (isCurbStep) {
            pavCol = ((vx + vz) & 1) ? 0xd6cbb5 : 0xb8ad98;
          } else if (r <= 6.80) {
            if (spoke8 < 0.11) {
              pavCol = 0xe2d7c1;
            } else {
              const wedge = Math.floor((ang / (Math.PI * 2)) * 16) & 1;
              const ringBand = Math.floor(r * 2.0) & 1;
              pavCol = wedge === 0
                ? (ringBand ? 0x9c8e7b : 0x8c7f6d)
                : (ringBand ? 0x64748b : 0x786f62);
            }
          } else {
            if (spoke16 < 0.095) {
              pavCol = 0xd6cbb5;
            } else {
              const sector = Math.floor((ang / (Math.PI * 2)) * 32) & 1;
              const hC = hash3i(vx >> 1, 19, vz >> 1) & 3;
              pavCol = sector === 0 ? COBBLE_CURB_PALETTE[hC] : COBBLE_STONE_PALETTE[hC];
            }
          }
          const surfY = r <= 6.80 ? 7.25 : 7.00;
          const topVy = Math.floor(surfY * 4) - 1;
          painter.setV(vx, topVy, vz, pavCol);
          painter.setV(vx, topVy - 1, vz, 0x786f62);
        }
      }

      // Multi-Tiered Raven-Crown Sculpted Fountain (grounded to Y = 6.2m)
      const rimStone = (vx, vy, vz) => COBBLE_CURB_PALETTE[hash3i(vx, vy, vz) & 3];
      painter.cylinderM(fx, fz, 6.2, fy + 0.86, 3.22, 3.32, rimStone);
      for (const [qx, qz] of [[3.1, 0], [-3.1, 0], [0, 3.1], [0, -3.1]]) {
        painter.cylinderM(fx + qx, fz + qz, 6.5, fy + 0.94, 0.65, 0.72, 0xb8ad98);
      }
      painter.cylinderM(fx, fz, fy + 0.25, fy + 0.95, 2.62, 2.62, 0);
      painter.cylinderM(fx, fz, fy + 0.25, fy + 0.70, 2.62, 2.62, (vx, vy, vz) => {
        const d = Math.hypot((vx + 0.5) * 0.25 - fx, (vz + 0.5) * 0.25 - fz);
        if (Math.abs(d - 1.65) < 0.18 || d < 0.98) return 0xe0f2fe;
        return ((vx + vz) & 1) ? 0x06b6d4 : 0x0284c7;
      });
      painter.cylinderM(fx, fz, fy + 0.25, fy + 1.65, 0.90, 0.62, 0x94a3b8);
      painter.cylinderM(fx, fz, fy + 1.65, fy + 1.98, 1.38, 1.12, rimStone);
      painter.cylinderM(fx, fz, fy + 1.98, fy + 2.45, 0.52, 0.44, 0xcbd5e1);
      // Raven-Crown Winged Knight Monument & Golden Crown Crest + 8 Sparkling Water Arcs
      painter.cylinderM(fx, fz, fy + 2.45, fy + 3.45, 0.36, 0.28, 0xe2e8f0);
      painter.sphereM(fx, fy + 3.68, fz, 0.32, 0xf1f5f9);
      painter.boxM(fx - 0.24, fy + 3.92, fz - 0.24, fx + 0.24, fy + 4.16, fz + 0.24, 0xfbbf24, MAT_METAL);
      painter.lineM(fx - 0.25, fy + 3.05, fz - 0.15, fx - 0.95, fy + 3.65, fz - 0.45, 0.14, 0xcbd5e1);
      painter.lineM(fx + 0.25, fy + 3.05, fz - 0.15, fx + 0.95, fy + 3.65, fz - 0.45, 0.14, 0xcbd5e1);
      painter.boxM(fx - 0.10, fy + 2.45, fz + 0.30, fx + 0.10, fy + 3.45, fz + 0.46, 0x94a3b8, MAT_METAL);
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        const jx = Math.cos(ang);
        const jz = Math.sin(ang);
        const rStart = (a & 1) === 0 ? 1.05 : 0.45;
        const yStart = (a & 1) === 0 ? fy + 1.78 : fy + 2.25;
        const rEnd = (a & 1) === 0 ? 2.05 : 1.18;
        const yEnd = (a & 1) === 0 ? fy + 0.70 : fy + 1.82;
        painter.lineM(fx + jx * rStart, yStart, fz + jz * rStart, fx + jx * rEnd, yEnd, fz + jz * rEnd, 0.12, 0x7dd3fc, MAT_EMISSIVE);
      }
    }

    // Timber-Roofed Bounty Notice Board (grounded to Y = 6.2m)
    const bbx = tcx - 5.6;
    const bbz = tcz + 0.2;
    if (painter.overlapsM(bbx - 2.0, bbz - 1.0, bbx + 2.0, bbz + 1.0, 0.5)) {
      painter.boxM(bbx - 1.35, fy - 0.9, bbz - 0.16, bbx - 1.08, fy + 2.45, bbz + 0.16, DARK_OAK_TIMBER);
      painter.boxM(bbx + 1.08, fy - 0.9, bbz - 0.16, bbx + 1.35, fy + 2.45, bbz + 0.16, DARK_OAK_TIMBER);
      painter.boxM(bbx - 1.15, fy + 0.92, bbz - 0.10, bbx + 1.15, fy + 2.18, bbz + 0.10, WARM_OAK_PLANK);
      for (const nx of [-0.72, 0.0, 0.72]) {
        painter.boxM(bbx + nx - 0.24, fy + 1.18, bbz - 0.14, bbx + nx + 0.24, fy + 1.92, bbz + 0.14, 0xefe6d5);
        painter.setM(bbx + nx + 0.08, fy + 1.28, bbz + 0.15, 0xdc2626);
      }
      for (let z = -0.55; z <= 0.35; z += 0.25) {
        const ry = fy + 2.38 + (1.0 - Math.abs(z + 0.1) / 0.55) * 0.42;
        painter.boxM(bbx - 1.60, ry, bbz + z, bbx + 1.60, ry + 0.24, bbz + z + 0.25, (vx, vy, vz) => sampleCedarShingleColor(vx, vy, vz, 19));
      }
      painter.boxM(bbx + 1.35, fy + 1.85, bbz - 0.16, bbx + 1.65, fy + 2.22, bbz + 0.16, 0xffb347, MAT_EMISSIVE);
    }

    // 5. Five Harmonious Earthy Medieval Market Stalls (antique terracotta, amber-ochre, sage-olive & raw flax-linen canopies)
    this._stampStripedMarketStall(painter, tcx - 9.6, tcz + 9.6, 7.0, true, 0x944d34, 0xeae0cc, 'produce');
    this._stampStripedMarketStall(painter, tcx + 5.0, tcz - 0.6, 7.0, false, 0x9c6234, 0xefe5d1, 'bakery');
    this._stampStripedMarketStall(painter, tcx - 9.8, tcz - 8.8, 7.0, true, 0x87452e, 0xe8dec9, 'textiles');
    this._stampStripedMarketStall(painter, tcx + 4.8, tcz + 9.6, 7.0, true, 0x5b6e4c, 0xe6dcc8, 'potions');
    this._stampStripedMarketStall(painter, tcx - 10.6, tcz + 20.6, 7.0, true, 0x525e66, 0xebe2cf, 'produce');

    // 6. Raised Stone Flowerbed Planters with Ornamental Trees & Wrought-Iron Street Lanterns
    this._stampTownPlanterBed(painter, tcx - 8.5, tcz + 15.8, 7.0, 0.74);
    this._stampTownPlanterBed(painter, tcx + 6.5, tcz + 15.8, 7.0, 0.38);
    this._stampTownPlanterBed(painter, tcx - 5.2, tcz - 11.2, 7.0, 0.62);
    this._stampStreetLanternPost(painter, tcx - 3.6, tcz + 14.5, 7.0, chunkProps, 0.0);
    this._stampStreetLanternPost(painter, tcx + 3.6, tcz + 14.5, 7.0, chunkProps, Math.PI);
    this._stampStreetLanternPost(painter, tcx + 3.6, tcz - 5.5, 7.0, chunkProps, Math.PI);
    this._stampStreetLanternPost(painter, tcx - 13.5, tcz + 4.2, 7.0, chunkProps, 0.0);
    this._stampStreetLanternPost(painter, tcx - 3.6, tcz - 13.5, 7.0, chunkProps, 0.0);
  }

  _stampSunkenAbbey(painter, st, chunkProps = null) {
    if (!painter.overlapsM(st.minX, st.minZ, st.maxX, st.maxZ, 2.5)) return;
    const cx = st.cx;
    const cz = st.cz;

    const mossyAbbeyStone = (vx, vy, vz) => {
      const h = hash3i(vx >> 1, vy, vz >> 1);
      if (vy <= 10) return [0x2f483a, 0x3b5241, 0x4b5452, 0x3c593b][h & 3];
      if ((h % 4) === 0) return MOSS_LEDGE_PALETTE[h & 3];
      return TUDOR_STONE_BASE[h & 3];
    };
    const trimAbbey = 0xa89d8c;
    const vineFn = (vx, vy, vz) => VINE_FOLIAGE_PALETTE[hash3i(vx, vy, vz) & 3];

    // 1. Half-Submerged Gothic Broken-Arch Cloister, Sunken Sarcophagus Isle & Floating Water-Lilies/Duckweed
    if (painter.overlapsM(cx - 16.5, cz - 16.5, cx + 16.5, cz + 15.5, 1.5)) {
      // Submerged & water-kissing checker flagstone causeways rooted to basin bed (Y = 0.8..2.38m)
      for (const [x0, z0, x1, z1] of [
        [cx - 1.65, cz - 11.5, cx + 1.65, cz + 11.5],
        [cx - 11.2, cz - 3.65, cx + 11.2, cz - 0.35],
      ]) {
        painter.boxM(x0, 0.85, z0, x1, 2.38, z1, (vx, vy, vz) => {
          const h = hash3i(vx >> 1, vy, vz >> 1);
          if (vy >= 8 && (h % 13) === 0) return null;
          return (h % 3) === 0 ? 0x476845 : COBBLE_STONE_PALETTE[h & 3];
        });
      }

      // Grounded Sunken Crypt-Knight Islet Dais at (cx - 4.0, cz - 4.0, top flush at Y = 2.75m for Skeleton encounter)
      painter.cylinderM(cx - 4.0, cz - 4.0, 0.85, 2.75, 3.15, 2.95, mossyAbbeyStone);
      for (let a = 0; a < 4; a++) {
        const ang = a * Math.PI * 0.5 + 0.4;
        const px = cx - 4.0 + Math.cos(ang) * 2.45;
        const pz = cz - 4.0 + Math.sin(ang) * 2.45;
        painter.cylinderM(px, pz, 2.5, 3.85 + (a & 1) * 0.65, 0.36, 0.30, mossyAbbeyStone);
      }

      // Half-submerged Sunken Bronze Chime Bell tilted in the turquoise pool (cx + 3.6, cz - 5.4, Y = 1.35..2.70m)
      const sunkenBellFn = (vx, vy, vz) => (((vx + vy + vz) % 3) === 0 ? 0x855f32 : 0x3b7a6c);
      painter.lineM(cx + 3.2, 2.65, cz - 5.7, cx + 4.0, 1.55, cz - 5.1, 0.72, sunkenBellFn, MAT_METAL);
      painter.cylinderM(cx + 3.9, cz - 5.15, 1.35, 2.05, 0.96, 0.72, sunkenBellFn, MAT_METAL);

      // Rich Water-Lily Pads, Multi-Petal Pink/Ivory Lotus Blossoms & Floating Duckweed Mats at Y = 2.0m
      const lilyPads = [
        [-5.6, 2.4, 0.88, true], [4.6, 3.8, 0.82, true], [-3.8, -7.6, 0.78, false],
        [5.0, -6.8, 0.86, true], [3.5, 7.4, 0.92, true], [-7.4, -1.2, 0.76, false],
        [-6.8, 5.6, 0.84, true], [7.2, 1.2, 0.78, false], [-2.6, 8.2, 0.72, true],
        [7.6, -4.2, 0.80, true], [-8.4, -5.4, 0.74, false], [2.8, 2.2, 0.68, true],
      ];
      for (let i = 0; i < lilyPads.length; i++) {
        const [lx, lz, rad, hasLotus] = lilyPads[i];
        const padCol = [0x3f6212, 0x4d7c0f, 0x65a30d][i % 3];
        painter.cylinderM(cx + lx, cz + lz, 1.96, 2.14, rad, rad, (vx, vy, vz) => {
          const dx = (vx + 0.5) * 0.25 - (cx + lx);
          const dz = (vz + 0.5) * 0.25 - (cz + lz);
          if (dx > 0.05 && Math.abs(dz) < 0.16) return null; // Classic lily-pad V-notch cleft
          return padCol;
        });
        if (hasLotus) {
          const petalC = (i & 1) ? 0xfbcfe8 : 0xfdf2f8;
          painter.boxM(cx + lx - 0.22, 2.12, cz + lz - 0.22, cx + lx + 0.22, 2.32, cz + lz + 0.22, petalC);
          painter.setM(cx + lx, 2.34, cz + lz, 0xfacc15);
        }
        // Drifting duckweed micro-clusters around lily pads
        for (let d = 0; d < 5; d++) {
          const dang = i * 1.7 + d * 1.25;
          const dr = rad + 0.35 + (d & 1) * 0.32;
          painter.setIfAirM(cx + lx + Math.cos(dang) * dr, 2.02, cz + lz + Math.sin(dang) * dr, (d & 1) ? 0x84cc16 : 0x4d7c0f);
        }
      }

      // 5 Bays of Soaring Clustered Quatrefoil Gothic Pillars, Broken Pointed Arches & Trefoil Tracery
      for (let i = -2; i <= 2; i++) {
        const az = cz - 2.0 + i * 4.8;
        for (const side of [-1, 1]) {
          const ax = cx + side * 6.2;
          const brokenTop = (i === 0 && side === 1) ? 5.8 : ((i === 2 && side === -1) ? 6.6 : 8.5);
          // Submerged dark-algae stone pedestal + clustered quatrefoil Gothic shaft
          painter.boxM(ax - 0.82, 0.85, az - 0.82, ax + 0.82, 2.55, az + 0.82, 0x2f423c);
          painter.boxM(ax - 0.56, 2.55, az - 0.56, ax + 0.56, brokenTop, az + 0.56, mossyAbbeyStone);
          painter.cylinderM(ax - 0.52, az, 2.55, brokenTop - 0.2, 0.28, 0.26, mossyAbbeyStone);
          painter.cylinderM(ax + 0.52, az, 2.55, brokenTop - 0.2, 0.28, 0.26, mossyAbbeyStone);
          painter.boxM(ax - 0.78, Math.min(8.05, brokenTop - 0.35), az - 0.78, ax + 0.78, Math.min(8.5, brokenTop), az + 0.78, trimAbbey);

          // Transverse fractured curved Gothic pointed arch ribs jutting across the cloister water
          if (brokenTop >= 8.0) {
            const reachT = (i === -1 && side === 1) ? 0.55 : ((i === 1 && side === -1) ? 0.68 : 0.92);
            const midRx = ax - side * (2.4 * reachT);
            const midRy = 8.4 + 1.85 * reachT;
            const tipX = ax - side * (4.8 * reachT);
            const tipY = 8.4 + 3.15 * reachT;
            painter.lineM(ax, 8.35, az, midRx, midRy, az, 0.40, mossyAbbeyStone);
            painter.lineM(midRx, midRy, az, tipX, tipY, az, 0.34, trimAbbey);
            for (let vy = Math.floor(tipY * 4) - 1; vy >= Math.floor((tipY - 2.8) * 4); vy--) {
              painter.setIfAirV(Math.floor(tipX * 4), vy, Math.floor(az * 4), vineFn(Math.floor(tipX * 4), vy, Math.floor(az * 4)));
            }
          }

          // Longitudinal pointed cloister arcades with Gothic lancet spandrel openings & trailing ivy
          if (i < 2) {
            const nextAz = az + 4.8;
            const midAz = (az + nextAz) * 0.5;
            if (!(i === 0 && side === 1)) {
              painter.lineM(ax, 7.85, az, ax, 9.85, midAz, 0.36, mossyAbbeyStone);
              if (!(i === 1 && side === -1)) {
                painter.lineM(ax, 7.85, nextAz, ax, 9.85, midAz, 0.36, mossyAbbeyStone);
                painter.cylinderM(ax, midAz, 8.95, 9.55, 0.42, 0.42, trimAbbey);
                painter.carveM(ax - 0.5, 9.08, midAz - 0.22, ax + 0.5, 9.42, midAz + 0.22);
              }
              for (let vy = 37; vy >= 27; vy--) {
                painter.setIfAirV(Math.floor(ax * 4), vy, Math.floor(midAz * 4), vineFn(Math.floor(ax * 4), vy, Math.floor(midAz * 4)));
              }
            }
          }
        }
      }

      // Outer Half-Submerged Ruined Gothic Traceried Aisle Walls & Fallen Fluted Column Drums
      for (const side of [-1, 1]) {
        const ox = cx + side * 11.4;
        painter.boxM(ox - 0.52, 0.85, cz - 10.2, ox + 0.52, 5.2, cz + 8.2, (vx, vy, vz) => {
          const zRel = (vz * 0.25) - cz;
          const wy = vy * 0.25;
          const bayMod = Math.abs(((zRel + 12.0) % 4.0) - 2.0);
          if (wy > 2.4 && wy < 4.3 && bayMod < 0.82) return null; // Flooded Gothic window openings!
          if (wy > 4.2 && Math.sin(zRel * 0.55 + side) > 0.25) return null;
          return mossyAbbeyStone(vx, vy, vz);
        });
      }
      // Ruined South Choir Rose-Window Screen Wall half-submerged in the pool (cz + 10.8)
      painter.boxM(cx - 5.6, 0.9, cz + 10.4, cx + 5.6, 7.8, cz + 11.3, (vx, vy, vz) => {
        const dx = (vx + 0.5) * 0.25 - cx;
        const dy = (vy + 0.5) * 0.25 - 4.8;
        const r = Math.hypot(dx, dy);
        if (r < 2.15 && r > 0.35 && Math.abs(dx) > 0.16 && Math.abs(dy) > 0.16) return null;
        if ((vy * 0.25) > 5.8 + (2.5 - Math.abs(dx)) * 0.45 && dx > 0.8) return null;
        return mossyAbbeyStone(vx, vy, vz);
      });
      painter.lineM(cx + 2.2, 1.75, cz + 2.6, cx + 4.9, 2.42, cz + 4.3, 0.55, mossyAbbeyStone);
    }

    // 2. Eerie Sapphire-Cyan Glowing Catacomb Stone Stairwell Entrance (幽蓝发光的地下墓穴石阶入口, cx, cz - 12)
    if (painter.overlapsM(cx - 6.5, cz - 20.0, cx + 6.5, cz - 8.2, 1.0)) {
      // Half-submerged mossy stepping stones bridging Y = 2.35m causeway up to Y = 3.0m crypt forecourt
      this._stampCurbedStoneStairs(painter, cx - 2.2, 2.25, cz - 9.0, cx + 2.2, 3.0, cz - 11.2, 'z', 1.6, 'mossy');
      painter.boxM(cx - 4.6, 1.2, cz - 12.0, cx + 4.6, 3.0, cz - 10.6, mossyAbbeyStone);

      // Retaining Gothic wing-walls holding back the 5.5m north bank + crocketed crypt mausoleum facade
      painter.boxM(cx - 5.2, 1.2, cz - 19.0, cx + 5.2, 7.8, cz - 11.8, mossyAbbeyStone);
      for (const sx of [-4.8, 4.8]) {
        painter.boxM(cx + sx - 0.55, 1.2, cz - 12.5, cx + sx + 0.55, 8.6, cz - 11.2, mossyAbbeyStone);
        painter.cylinderM(cx + sx, cz - 11.8, 8.6, 10.4, 0.52, 0.12, trimAbbey);
      }
      for (let x = -4.6; x <= 4.35; x += 0.25) {
        const gy = 7.8 + (1.0 - Math.abs(x + 0.125) / 4.7) * 2.85;
        painter.boxM(cx + x, 7.8, cz - 19.0, cx + x + 0.25, gy, cz - 11.6, mossyAbbeyStone);
      }
      // Broken ancient stone cross & glowing blue rose oculus above crypt arch
      painter.boxM(cx - 0.20, 10.6, cz - 12.1, cx + 0.20, 11.95, cz - 11.65, trimAbbey);
      painter.boxM(cx - 0.65, 11.2, cz - 12.1, cx + 0.42, 11.48, cz - 11.65, trimAbbey);
      painter.cylinderM(cx, cz - 11.75, 7.6, 8.5, 0.55, 0.55, 0x38bdf8, MAT_EMISSIVE);

      // Deep carved pointed vault & 9 descending catacomb steps plunging into glowing sapphire-blue water
      painter.carveM(cx - 2.10, 1.35, cz - 17.8, cx + 2.10, 6.45, cz - 11.4);
      painter.lineM(cx - 2.25, 5.4, cz - 11.65, cx, 7.15, cz - 11.65, 0.28, trimAbbey);
      painter.lineM(cx + 2.25, 5.4, cz - 11.65, cx, 7.15, cz - 11.65, 0.28, trimAbbey);
      for (let s = 0; s < 9; s++) {
        const sz0 = cz - 11.6 - s * 0.66;
        const sy = 3.0 - s * 0.22;
        const stepCol = s >= 6 ? 0x0284c7 : 0x57534e;
        const stepMat = s >= 7 ? MAT_EMISSIVE : MAT_MATTE;
        painter.boxM(cx - 2.05, 0.85, sz0 - 0.68, cx + 2.05, sy, sz0, stepCol, stepMat);
      }
      // Radiant eldritch blue-cyan crypt portal barrier & twin wrought-iron soul-flame obelisks
      painter.boxM(cx - 1.95, 1.25, cz - 18.0, cx + 1.95, 5.85, cz - 17.45, (vx, vy) => {
        const stripe = (vx + vy) % 3;
        return stripe === 0 ? 0x67e8f9 : (stripe === 1 ? 0x0ea5e9 : 0x6366f1);
      }, MAT_EMISSIVE);
      for (const sx of [-3.05, 3.05]) {
        painter.boxM(cx + sx - 0.42, 1.5, cz - 11.5, cx + sx + 0.42, 4.75, cz - 10.65, mossyAbbeyStone);
        painter.cylinderM(cx + sx, cz - 11.08, 4.75, 5.15, 0.48, 0.56, 0x27272a, MAT_METAL);
        painter.ellipsoidM(cx + sx, 5.38, cz - 11.08, 0.36, 0.46, 0.36, (vx, vy) => ((vx + vy) & 1 ? 0x67e8f9 : 0x38bdf8), MAT_EMISSIVE);
      }
      if (this.enableDynamicLights && chunkProps && cx >= painter.minX && cx < painter.maxX && (cz - 12.5) >= painter.minZ && (cz - 12.5) < painter.maxZ) {
        const cryptLight = new THREE.PointLight(0x38bdf8, 2.2, 18, 1.6);
        cryptLight.position.set(cx - painter.minX, 4.8, (cz - 12.5) - painter.minZ);
        chunkProps.push({ type: 'flicker_light', object: cryptLight, baseIntensity: 2.2, phase: 1.9 });
      }
    }

    // 3. Tilted Collapsed Ancient Bronze Bell Ruin Tower (倾斜古铜大钟残塔, cx + 15.2, cz - 19.2, baseY = 9.0)
    if (painter.overlapsM(cx + 8.0, cz - 25.5, cx + 21.8, cz - 12.5, 1.0)) {
      const btx = cx + 15.5;
      const btz = cz - 19.4;
      const bty = 9.0;
      // Grounded cliff-retaining ashlar buttresses around the 9.0m bell-crag (keeps ladder at cx+11.5, cz-14.5 clear!)
      painter.boxM(cx + 9.0, 4.5, cz - 23.6, cx + 19.6, 9.0, cz - 22.4, mossyAbbeyStone);
      painter.boxM(cx + 18.4, 4.5, cz - 23.6, cx + 19.8, 9.0, cz - 14.4, mossyAbbeyStone);
      painter.boxM(cx + 8.8, 4.5, cz - 23.6, cx + 10.0, 9.0, cz - 15.8, mossyAbbeyStone);
      painter.boxM(cx + 13.2, 4.5, cz - 15.2, cx + 19.6, 9.0, cz - 14.3, mossyAbbeyStone);

      // Visibly Leaning / Tilted Gothic Belfry Ruin (upper masonry leans -X/+Z toward the cloister!)
      const leanMinX = btx - 4.2, leanMaxX = btx + 3.4;
      const leanMinZ = btz - 3.4, leanMaxZ = btz + 4.2;
      painter.boxM(leanMinX, 5.2, leanMinZ, leanMaxX, bty + 9.6, leanMaxZ, (vx, vy, vz) => {
        const wy = (vy + 0.5) * 0.25;
        const hRel = Math.max(0, wy - bty);
        // Progressive SW tilt of 0.13m per meter above bty = 9.0m
        const cxAtY = btx - hRel * 0.13;
        const czAtY = btz + hRel * 0.11;
        const dx = (vx + 0.5) * 0.25 - cxAtY;
        const dz = (vz + 0.5) * 0.25 - czAtY;
        const halfW = wy < bty ? 3.25 : 3.05;
        if (Math.abs(dx) > halfW || Math.abs(dz) > halfW) return null;
        if (wy >= bty + 0.35 && Math.abs(dx) < 1.95 && Math.abs(dz) < 1.95) return null; // Hollow interior
        // Arched doorway & belfry lancet sound louvers
        if (wy >= bty + 0.35 && wy < bty + 3.2 && dx < -1.7 && Math.abs(dz) < 0.95) return null;
        if (wy >= bty + 4.2 && wy < bty + 7.4 && (Math.abs(dx) < 0.85 || Math.abs(dz) < 0.85)) return null;
        if (hRel > 6.4 + (dx - dz) * 0.52 + ((hash3i(vx >> 1, 7, vz >> 1) & 3) * 0.24)) return null;
        return mossyAbbeyStone(vx, vy, vz);
      });
      // Splintered tilting oak bell-yoke beams jutting out of the fractured belfry
      painter.lineM(btx - 3.2, bty + 6.8, btz + 0.6, btx + 1.4, bty + 5.9, btz - 0.4, 0.28, DARK_OAK_TIMBER);
      painter.lineM(btx - 0.9, bty + 6.4, btz + 0.2, btx - 1.6, bty + 4.6, btz + 0.8, 0.14, 0x27272a, MAT_METAL);

      // Colossal Tilted Verdigris-Patinated Ancient Bronze Abbey Bell crashed onto shattered terrace flagstones!
      const bellX = cx + 10.7;
      const bellZ = cz - 18.8;
      const bellPatinaFn = (vx, vy, vz) => {
        const h = hash3i(vx, vy, vz);
        return (h % 4) === 0 ? 0xb45309 : ((h % 3) === 0 ? 0x2dd4bf : 0x4d7c6f);
      };
      // Shattered impact stone rim around the fallen bell
      painter.cylinderM(bellX + 0.35, bellZ + 0.25, bty - 0.4, bty + 0.32, 1.85, 1.65, 0x696155);
      // Crown canons, tilted waist barrel, flared sound-bow rim & heavy iron clapper
      painter.lineM(bellX - 0.95, bty + 2.35, bellZ - 0.65, bellX - 0.35, bty + 1.65, bellZ - 0.20, 0.46, 0x926c3b, MAT_METAL);
      painter.lineM(bellX - 0.55, bty + 1.95, bellZ - 0.35, bellX + 0.65, bty + 0.72, bellZ + 0.45, 1.12, bellPatinaFn, MAT_METAL);
      painter.cylinderM(bellX + 0.62, bellZ + 0.44, bty + 0.05, bty + 1.05, 1.48, 1.08, bellPatinaFn, MAT_METAL);
      painter.cylinderM(bellX + 0.62, bellZ + 0.44, bty + 0.05, bty + 0.32, 1.56, 1.48, 0xb45309, MAT_METAL);
      painter.lineM(bellX + 0.45, bty + 0.75, bellZ + 0.32, bellX + 1.25, bty + 0.28, bellZ + 0.88, 0.18, 0x27272a, MAT_METAL);
      painter.sphereM(bellX + 1.28, bty + 0.32, bellZ + 0.90, 0.32, 0xd97706, MAT_METAL);
    }

    // 4. Grounded Ancient Rune Standing Stones Circle (cx - 20, cz + 10, baseY = 4.0; keeps Spore at cx-18, cz+8 clear)
    if (painter.overlapsM(cx - 26.8, cz + 3.2, cx - 13.2, cz + 16.8, 1.0)) {
      // Sunken mossy stone ring curb (flush at Y = 4.05m, grounded to 2.6m)
      painter.cylinderM(cx - 20.0, cz + 10.0, 2.6, 4.04, 5.4, 5.2, (vx, vy, vz) => {
        const r = Math.hypot((vx + 0.5) * 0.25 - (cx - 20.0), (vz + 0.5) * 0.25 - (cz + 10.0));
        if (r > 1.4 && r < 4.2) return null;
        return mossyAbbeyStone(vx, vy, vz);
      });
      for (let k = 0; k < 6; k++) {
        const ang = (k / 6) * Math.PI * 2;
        const rx = cx - 20.0 + Math.cos(ang) * 4.85;
        const rz = cz + 10.0 + Math.sin(ang) * 4.85;
        const topH = 7.8 + (k % 2) * 0.85;
        painter.boxM(rx - 0.62, 2.5, rz - 0.52, rx + 0.62, topH, rz + 0.52, mossyAbbeyStone);
        painter.boxM(rx - 0.18, 5.1, rz - 0.56, rx + 0.18, 6.55, rz + 0.56, (k & 1) ? 0x38bdf8 : 0x818cf8, MAT_EMISSIVE);
      }
      painter.lineM(cx - 15.15, 7.75, cz + 10.0, cx - 17.58, 7.75, cz + 14.2, 0.50, mossyAbbeyStone);
    }

    // 5. Grounded Scholar Expedition Camp & Plank Boardwalk (cx + 18, cz + 14, baseY = 5.5; Sebastian at cx+16, cz+12)
    if (painter.overlapsM(cx + 13.5, cz + 9.5, cx + 24.5, cz + 20.0, 1.0)) {
      const tx = cx + 20.0;
      const tz = cz + 15.6;
      const ty = 5.5;
      // Grounded stone & timber camp deck skirt (Y = 4.2..5.52m)
      painter.boxM(tx - 2.5, 4.2, tz - 2.1, tx + 2.5, ty + 0.05, tz + 2.1, 0x665e54);
      const canvasFn = (vx, vy, vz) => (((vx + vz) >> 1) & 1 ? 0xe5dac6 : 0xcbbfa6);
      for (let z = -1.85; z <= 1.61; z += 0.25) {
        const ry = ty + 0.25 + (1.0 - Math.abs(z + 0.125) / 1.95) * 2.05;
        painter.boxM(tx - 2.2, ty, tz + z, tx + 2.2, ry, tz + z + 0.25, canvasFn);
      }
      painter.carveM(tx - 1.90, ty + 0.08, tz - 1.20, tx + 1.90, ty + 1.52, tz + 1.20);
      painter.boxM(tx - 2.35, ty + 2.08, tz - 0.14, tx + 2.35, ty + 2.32, tz + 0.14, DARK_OAK_TIMBER);
      // Research desk with bell-rubbing scrolls, glowing astrolabe relic & stone-ringed campfire
      painter.boxM(cx + 17.0, ty - 0.6, cz + 13.6, cx + 18.8, ty + 0.88, cz + 14.6, WARM_OAK_PLANK);
      painter.boxM(cx + 17.2, ty + 0.88, cz + 13.8, cx + 17.8, ty + 0.96, cz + 14.4, 0xefe6d5);
      painter.boxM(cx + 18.1, ty + 0.88, cz + 13.9, cx + 18.5, ty + 1.32, cz + 14.3, 0x38bdf8, MAT_EMISSIVE);
      painter.cylinderM(cx + 15.4, cz + 16.0, ty - 0.6, ty + 0.34, 0.78, 0.72, 0x756c61);
      painter.ellipsoidM(cx + 15.4, ty + 0.48, cz + 16.0, 0.42, 0.32, 0.42, 0xff7043, MAT_EMISSIVE);
      this._stampStreetLanternPost(painter, cx + 14.4, cz + 11.2, ty, chunkProps, 0.5);
    }
  }

  _stampGoblinOutpost(painter, st, chunkProps = null) {
    if (!painter.overlapsM(st.minX, st.minZ, st.maxX, st.maxZ, 2.5)) return;
    const cx = st.cx;
    const cz = st.cz;

    const ancientBridgeStone = (vx, vy, vz) => {
      const h = hash3i(vx >> 1, vy, vz >> 1);
      if (vy <= 10) return [0x3b4942, 0x4b5452, 0x476845, 0x57534e][h & 3];
      return (h % 5) === 0 ? 0x556932 : TUDOR_STONE_BASE[h & 3];
    };
    const logBarkFn = (vx, vy, vz) => OAK_BARK_PALETTE[hash3i(vx, vy >> 1, vz) % 3];

    // 1. Fractured Ancient Imperial Stone Bridge Piers & Swaying Goblin Suspension Gangway (断裂古石桥残墩与摇晃木吊板)
    if (painter.overlapsM(cx - 6.5, cz - 13.0, cx + 6.5, cz + 13.0, 1.0)) {
      // Deeply grounded North & South ancient stone bridge abutments (Y = 0.75..6.0m, zero hover above creek!)
      for (const sgn of [-1, 1]) {
        const zOuter = sgn < 0 ? cz - 11.8 : cz + 4.1;
        const zInner = sgn < 0 ? cz - 4.1 : cz + 11.8;
        const zBrink = sgn < 0 ? cz - 4.1 : cz + 4.1;
        painter.boxM(cx - 3.85, 0.75, zOuter, cx + 3.85, 6.0, zInner, ancientBridgeStone);
        // Triangular stone cutwater buttresses & crumbling parapets
        painter.cylinderM(cx - 3.95, zBrink + sgn * 1.2, 0.75, 5.65, 1.15, 0.75, ancientBridgeStone);
        painter.cylinderM(cx + 3.95, zBrink + sgn * 1.2, 0.75, 5.65, 1.15, 0.75, ancientBridgeStone);
        painter.boxM(cx - 4.15, 5.75, zOuter, cx - 3.35, 6.85, zInner, (vx, vy, vz) =>
          (vy > 25 && (hash3i(vx, 11, vz >> 1) & 3) === 0 ? null : 0x8c8273)
        );
        painter.boxM(cx + 3.35, 5.75, zOuter, cx + 4.15, 6.85, zInner, (vx, vy, vz) =>
          (vy > 25 && (hash3i(vx, 17, vz >> 1) & 3) === 0 ? null : 0x8c8273)
        );
        painter.boxM(cx - 3.35, 5.75, zOuter, cx + 3.35, 6.0, zInner, (vx, vy, vz) => sampleIrregularCobbleColor(vx, vz, 0.94));

        // Jagged fractured voussoir stone arch ribs jutting out over the gorge creek
        for (const rx of [-2.95, 0.0, 2.95]) {
          const jut = rx === 0.0 ? 1.25 : 1.85;
          painter.lineM(cx + rx, 2.8, zBrink, cx + rx, 5.45, zBrink - sgn * jut, 0.58, ancientBridgeStone);
          painter.lineM(cx + rx, 4.4, zBrink, cx + rx, 5.85, zBrink - sgn * (jut * 0.75), 0.44, 0xa89d8c);
        }

        // Skewed Goblin A-Frame Timber Bridge-Head Gallows Pylons & Blazing Iron Pitch-Cages
        const pyZ = zBrink + sgn * 0.65;
        painter.lineM(cx - 3.1, 5.6, pyZ + sgn * 0.7, cx - 2.35, 8.65, pyZ, 0.22, DARK_OAK_TIMBER);
        painter.lineM(cx + 3.1, 5.6, pyZ + sgn * 0.7, cx + 2.35, 8.65, pyZ, 0.22, DARK_OAK_TIMBER);
        painter.lineM(cx - 2.65, 8.35, pyZ, cx + 2.65, 8.45, pyZ, 0.20, WEATHERED_TIMBER);
        painter.boxM(cx + 2.55, 7.35, pyZ - 0.24, cx + 3.05, 7.95, pyZ + 0.24, 0x27272a, MAT_METAL);
        painter.boxM(cx + 2.62, 7.45, pyZ - 0.18, cx + 2.98, 7.88, pyZ + 0.18, 0xff6b1a, MAT_EMISSIVE);
      }

      // Grounded SE & SW Timber-Cribbed Bridgehead Guard Platforms (Y = 1.2..6.00m; grounds enc_goblin_span_1 & 3 flush at Y = 6.0m!)
      for (const sideSgn of [-1, 1]) {
        const px0 = sideSgn < 0 ? cx - 7.8 : cx + 3.85;
        const px1 = sideSgn < 0 ? cx - 3.85 : cx + 7.8;
        painter.boxM(px0, 1.2, cz + 4.5, px1, 5.75, cz + 8.6, ancientBridgeStone);
        painter.boxM(px0, 5.75, cz + 4.5, px1, 6.00, cz + 8.6, WARM_OAK_PLANK);
        for (const postZ of [cz + 4.65, cz + 8.45]) {
          const postX = sideSgn < 0 ? px0 + 0.2 : px1 - 0.2;
          painter.cylinderM(postX, postZ, 1.0, 6.85, 0.26, 0.22, logBarkFn);
        }
      }

      // Half-collapsed drowned central stone pier stump & fallen arch boulders in the creek (Y = 0.75..3.65m)
      painter.cylinderM(cx - 3.35, cz - 0.4, 0.75, 3.65, 1.35, 0.95, ancientBridgeStone);
      painter.boxM(cx - 1.6, 0.85, cz - 1.3, cx - 0.1, 2.42, cz + 0.3, ancientBridgeStone);
      painter.boxM(cx + 0.8, 0.85, cz + 0.4, cx + 2.2, 2.28, cz + 1.9, ancientBridgeStone);

      // Swaying Goblin Wooden Plank Suspension Gangway (cz - 4.4 .. cz + 4.4, walkable deck Y = 6.0m)
      painter.lineM(cx - 1.90, 5.64, cz - 4.7, cx - 1.90, 5.56, cz, 0.18, DARK_OAK_TIMBER);
      painter.lineM(cx - 1.90, 5.56, cz, cx - 1.90, 5.64, cz + 4.7, 0.18, DARK_OAK_TIMBER);
      painter.lineM(cx + 1.90, 5.64, cz - 4.7, cx + 1.90, 5.56, cz, 0.18, DARK_OAK_TIMBER);
      painter.lineM(cx + 1.90, 5.56, cz, cx + 1.90, 5.64, cz + 4.7, 0.18, DARK_OAK_TIMBER);

      let slatIdx = 0;
      for (let z = -4.35; z <= 4.15; z += 0.52, slatIdx++) {
        const skew = ((slatIdx % 3) - 1) * 0.20;
        const plankCol = (slatIdx % 3) === 0 ? 0x8c6b50 : ((slatIdx & 1) ? WARM_OAK_PLANK : WEATHERED_TIMBER);
        painter.boxM(cx - 2.40 + skew, 5.75, cz + z, cx + 2.40 + skew, 6.0, cz + z + 0.40, plankCol);
        // Salvaged iron patch-straps on cracked planks
        if ((slatIdx % 4) === 1) {
          painter.boxM(cx - 0.85, 5.96, cz + z + 0.05, cx + 0.85, 6.02, cz + z + 0.35, 0x3f3f46, MAT_METAL);
        }
      }
      // Broken dangling board hanging crookedly off the west edge
      painter.lineM(cx - 2.35, 5.80, cz + 0.8, cx - 2.85, 4.45, cz + 1.05, 0.16, WEATHERED_TIMBER);

      // Catenary suspension ropes, iron anchor chains, mid-span posts & horned-skull warning stakes
      for (const sx of [-2.32, 2.32]) {
        for (const sz of [-4.25, -1.45, 1.45, 4.25]) {
          painter.boxM(cx + sx - 0.14, 5.65, cz + sz - 0.14, cx + sx + 0.14, 7.20, cz + sz + 0.14, DARK_OAK_TIMBER);
        }
        for (let seg = 0; seg < 8; seg++) {
          const t0 = -1.0 + (seg / 8) * 2.0;
          const t1 = -1.0 + ((seg + 1) / 8) * 2.0;
          const z0s = cz + t0 * 4.55;
          const z1s = cz + t1 * 4.55;
          const y0s = 6.62 + (t0 * t0) * 1.65;
          const y1s = 6.62 + (t1 * t1) * 1.65;
          painter.lineM(cx + sx, y0s, z0s, cx + sx, y1s, z1s, 0.10, 0xa16207);
          painter.lineM(cx + sx, 6.18 + (t0 * t0) * 0.55, z0s, cx + sx, 6.18 + (t1 * t1) * 0.55, z1s, 0.08, 0x78350f);
        }
        painter.sphereM(cx + sx, 7.42, cz + 4.25, 0.28, 0xe7dfd3);
        painter.sphereM(cx + sx, 7.42, cz - 4.25, 0.28, 0xe7dfd3);
      }
    }

    // 2. Grounded Sharpened Log Palisades & Chevaux-de-Frise Barricades (deep sockets Y - 1.2m -> zero hover!)
    const stampPalisadeArc = (pts, baseY) => {
      for (let p = 0; p < pts.length - 1; p++) {
        const [ax, az] = pts[p];
        const [bx, bz] = pts[p + 1];
        const segLen = Math.hypot(bx - ax, bz - az);
        const count = Math.max(2, Math.floor(segLen / 0.54));
        painter.lineM(ax, baseY + 1.15, az, bx, baseY + 1.15, bz, 0.14, 0x854d0e);
        painter.lineM(ax, baseY + 2.08, az, bx, baseY + 2.08, bz, 0.14, 0x854d0e);
        for (let k = 0; k <= count; k++) {
          const t = k / count;
          const lx = ax + (bx - ax) * t;
          const lz = az + (bz - az) * t;
          const hLog = 2.50 + ((k * 7 + p * 3) % 4) * 0.30;
          painter.cylinderM(lx, lz, baseY - 1.25, baseY + hLog, 0.27, 0.24, logBarkFn);
          painter.cylinderM(lx, lz, baseY + hLog, baseY + hLog + 0.58, 0.23, 0.05, 0xd6b88d);
        }
      }
    };
    stampPalisadeArc([
      [cx - 18.5, cz + 6.5],
      [cx - 19.5, cz + 17.5],
      [cx - 7.5, cz + 20.5],
      [cx + 6.5, cz + 20.5],
    ], 6.0);
    stampPalisadeArc([
      [cx + 8.5, cz - 20.5],
      [cx + 19.5, cz - 17.5],
      [cx + 18.5, cz - 6.8],
    ], 6.75);
    for (const [sx, sz, dz] of [[-12.5, 19.8, 1.35], [-3.0, 21.0, 1.35], [14.5, -19.2, -1.35]]) {
      painter.lineM(cx + sx, 5.4, cz + sz, cx + sx, 7.25, cz + sz + dz, 0.15, 0xd6b88d);
      painter.lineM(cx + sx + 0.9, 5.4, cz + sz, cx + sx + 0.9, 7.15, cz + sz + dz, 0.15, 0xd6b88d);
      painter.lineM(cx + sx - 0.2, 6.25, cz + sz + dz * 0.3, cx + sx + 1.1, 6.25, cz + sz + dz * 0.3, 0.12, DARK_OAK_TIMBER);
    }

    // 3. Two-Story Peeled-Log Watch & Sniper Arrow Tower (双层原木瞭望箭塔, cx - 12.5, cz - 11.5, crag Y = 9.5m)
    const tx = cx - 12.5;
    const tz = cz - 11.5;
    if (painter.overlapsM(tx - 5.2, tz - 5.2, tx + 5.2, tz + 5.5, 1.0)) {
      // Boulder-and-log cliff cribbing & diagonal rock-struts down to Y = 5.2m (keeps ladder at cx-12, cz-7.5 clear!)
      painter.boxM(tx - 3.8, 5.2, tz - 3.8, tx + 3.8, 9.48, tz + 3.4, (vx, vy, vz) => {
        const wx = (vx + 0.5) * 0.25 - tx;
        const wz = (vz + 0.5) * 0.25 - tz;
        if (Math.abs(wx) < 2.8 && Math.abs(wz) < 2.6) return null;
        if (wz > 2.6 && Math.abs(wx - 0.5) < 1.6) return null; // Clear cliff face for ladder_goblin_watchtower!
        return (vy & 2) ? DARK_OAK_TIMBER : TUDOR_STONE_BASE[hash3i(vx >> 1, vy, vz >> 1) & 3];
      });

      // 4 Heavy bark-on pine corner trunks (Y = 5.4 .. 15.4m) + rope-lashed X-bracing
      for (const dx of [-2.4, 2.4]) {
        for (const dz of [-2.4, 2.4]) {
          painter.cylinderM(tx + dx, tz + dz, 5.4, 15.35, 0.34, 0.27, logBarkFn);
          painter.cylinderM(tx + dx, tz + dz, 9.35, 9.68, 0.40, 0.40, 0xa16207);
          painter.cylinderM(tx + dx, tz + dz, 12.25, 12.58, 0.38, 0.38, 0xa16207);
        }
      }
      painter.lineM(tx - 2.4, 9.6, tz - 2.4, tx + 2.4, 12.35, tz - 2.4, 0.15, WEATHERED_TIMBER);
      painter.lineM(tx + 2.4, 9.6, tz - 2.4, tx - 2.4, 12.35, tz - 2.4, 0.15, WEATHERED_TIMBER);
      painter.lineM(tx - 2.4, 9.6, tz - 2.4, tx - 2.4, 12.35, tz + 2.4, 0.15, WEATHERED_TIMBER);
      painter.lineM(tx + 2.4, 9.6, tz - 2.4, tx + 2.4, 12.35, tz + 2.4, 0.15, WEATHERED_TIMBER);

      // 1st-Tier Lookout Deck (Y = 9.5m; keeps goblin archer at cx-12, 9.5, cz-11 & south ladder exit clear!)
      painter.boxM(tx - 3.05, 9.25, tz - 3.05, tx + 3.05, 9.52, tz + 3.35, WARM_OAK_PLANK);
      painter.boxM(tx - 3.05, 9.52, tz - 3.05, tx + 3.05, 10.45, tz - 2.75, WEATHERED_TIMBER);
      painter.boxM(tx - 3.05, 9.52, tz - 3.05, tx - 2.75, 10.45, tz + 3.05, WEATHERED_TIMBER);
      painter.boxM(tx + 2.75, 9.52, tz - 3.05, tx + 3.05, 10.45, tz + 2.45, WEATHERED_TIMBER);
      // Quiver barrel & rock-drop basket on 1st-tier deck corner
      painter.cylinderM(tx + 2.05, tz + 2.25, 9.52, 10.35, 0.36, 0.36, DARK_OAK_TIMBER);
      painter.lineM(tx + 2.0, 10.2, tz + 2.25, tx + 2.15, 10.95, tz + 2.35, 0.08, 0xfef3c7);

      // 2nd-Tier Cantilevered Sniper Crow's-Nest (Y = 12.55m -> 3.03m clear headroom!) + NW corner ladder
      painter.boxM(tx - 2.95, 12.28, tz - 2.95, tx + 2.95, 12.56, tz + 2.95, WARM_OAK_PLANK);
      painter.carveM(tx - 2.15, 12.22, tz - 2.05, tx - 1.15, 12.62, tz - 1.05);
      painter.boxM(tx - 1.98, 9.52, tz - 1.95, tx - 1.82, 13.05, tz - 1.78, DARK_OAK_TIMBER);
      painter.boxM(tx - 1.42, 9.52, tz - 1.95, tx - 1.26, 13.05, tz - 1.78, DARK_OAK_TIMBER);
      for (let ry = 9.88; ry <= 12.60; ry += 0.45) {
        painter.boxM(tx - 1.94, ry, tz - 1.92, tx - 1.30, ry + 0.14, tz - 1.80, 0xc2a378);
      }

      // Crenellated bark arrow-slit sniper mantlets, war-shields, bronze alarm gong & 4 blazing corner pitch torches
      for (const sz of [-2.95, 2.68]) {
        painter.boxM(tx - 2.95, 12.56, tz + sz, tx + 2.95, 13.65, tz + sz + 0.27, (vx, vy) => {
          const slot = Math.abs(((vx * 0.25) - tx) % 1.8);
          if (vy >= 52 && vy <= 54 && slot > 0.72 && slot < 1.08) return null; // Sniper arrow loopholes!
          return WEATHERED_TIMBER;
        });
      }
      painter.boxM(tx - 2.95, 12.56, tz - 2.95, tx - 2.68, 13.55, tz + 2.95, WEATHERED_TIMBER);
      painter.boxM(tx + 2.68, 12.56, tz - 2.95, tx + 2.95, 13.55, tz + 2.95, WEATHERED_TIMBER);
      painter.cylinderM(tx - 1.25, tz + 2.98, 12.70, 13.55, 0.48, 0.48, 0x991b1b);
      painter.cylinderM(tx + 1.25, tz + 2.98, 12.70, 13.55, 0.48, 0.48, 0xb45309);
      // Hanging bronze alarm gong on East rail
      painter.cylinderM(tx + 2.98, tz, 13.15, 13.95, 0.44, 0.44, 0xd97706, MAT_METAL);

      for (const [fx, fz] of [[-2.75, 2.75], [2.75, 2.75], [-2.75, -2.75], [2.75, -2.75]]) {
        painter.lineM(tx + fx * 0.88, 13.1, tz + fz * 0.88, tx + fx * 1.15, 14.05, tz + fz * 1.15, 0.13, DARK_OAK_TIMBER);
        painter.boxM(tx + fx * 1.15 - 0.22, 13.95, tz + fz * 1.15 - 0.22, tx + fx * 1.15 + 0.22, 14.42, tz + fz * 1.15 + 0.22, 0xff6b1a, MAT_EMISSIVE);
      }

      // Steep Dual-Pitched Patchwork Hide-and-Timber Roof + Horned Skull Finial & Tattered Crimson War-Pennant (topY <= 17.2m)
      const hideRoofFn = (vx, vy, vz) => {
        const patch = hash3i(vx >> 2, vy >> 1, vz >> 2) & 3;
        return [0x7c5a3c, 0x543c2a, 0x6b4423, 0x8c6b50][patch];
      };
      for (let x = -3.35; x <= 3.15; x += 0.25) {
        const ry = 15.10 + Math.max(0, (1.0 - Math.abs(x + 0.125) / 3.45) * 1.35);
        painter.boxM(tx + x, ry, tz - 3.30, tx + x + 0.25, ry + 0.28, tz + 3.30, hideRoofFn);
      }
      painter.boxM(tx - 0.20, 16.35, tz - 3.55, tx + 0.20, 16.65, tz + 3.65, DARK_OAK_TIMBER);
      painter.ellipsoidM(tx, 16.75, tz + 3.72, 0.45, 0.40, 0.52, 0xe7dfd3);
      painter.lineM(tx - 0.35, 16.82, tz + 3.72, tx - 1.05, 17.28, tz + 3.92, 0.14, 0xd6c7ae);
      painter.lineM(tx + 0.35, 16.82, tz + 3.72, tx + 1.05, 17.28, tz + 3.92, 0.14, 0xd6c7ae);
      // Tattered crimson goblin war-pennant
      painter.boxM(tx - 0.08, 16.55, tz - 0.15, tx + 0.08, 17.55, tz + 0.05, DARK_OAK_TIMBER);
      painter.boxM(tx + 0.05, 16.95, tz - 0.12, tx + 1.35, 17.48, tz + 0.04, 0xb91c1c);
    }

    // 4. Grounded NE Raider Hide Hut & Plunder Stockade (on Y = 6.75m north terrace, skirt down to 5.4m + steps)
    if (painter.overlapsM(cx + 6.5, cz - 19.0, cx + 18.0, cz - 7.0, 1.0)) {
      const hx = cx + 13.4;
      const hz = cz - 13.8;
      const hy = 6.75;
      // Timber steps bridging Y = 6.0m bridgehead up to Y = 6.75m north raider terrace
      this._stampCurbedStoneStairs(painter, cx + 7.2, 6.0, cz - 7.4, cx + 10.2, 6.75, cz - 9.8, 'z', 1.6, 'mossy');
      painter.boxM(hx - 2.6, 5.4, hz - 2.2, hx + 2.6, hy + 0.06, hz + 2.2, 0x575047);
      const hutHideFn = (vx, vy, vz) => (((vx + vz) >> 2) & 1 ? 0x6b4c35 : 0x543c2a);
      for (let x = -2.4; x <= 2.16; x += 0.25) {
        const ry = hy + 0.4 + Math.max(0, (1.0 - Math.abs(x + 0.125) / 2.5) * 2.15);
        painter.boxM(hx + x, hy, hz - 2.0, hx + x + 0.25, ry, hz + 2.0, hutHideFn);
      }
      painter.carveM(hx - 1.65, hy + 0.08, hz - 1.45, hx + 1.65, hy + 1.72, hz + 2.15);
      painter.lineM(hx - 2.1, hy, hz + 2.0, hx, hy + 2.65, hz + 2.0, 0.18, DARK_OAK_TIMBER);
      painter.lineM(hx + 2.1, hy, hz + 2.0, hx, hy + 2.65, hz + 2.0, 0.18, DARK_OAK_TIMBER);
      // Plundered caravan chests & ale barrels
      painter.boxM(hx - 1.2, hy + 0.06, hz - 1.1, hx + 0.2, hy + 0.72, hz - 0.3, 0x92400e);
      painter.boxM(hx - 0.65, hy + 0.32, hz - 0.34, hx - 0.35, hy + 0.56, hz - 0.22, 0xfbbf24, MAT_METAL);
      painter.cylinderM(hx + 1.05, hz - 0.85, hy + 0.06, hy + 0.92, 0.40, 0.40, WARM_OAK_PLANK);
    }

    // 5. Shamanic Beast-Bone Totems & Roaring Spit-Roast Campfire (兽骨图腾与炙烤营火)
    for (const [bx, bz, by] of [[cx + 8.4, cz - 11.4, 6.75], [cx - 8.8, cz + 11.5, 6.0], [cx + 8.6, cz + 15.6, 6.0]]) {
      if (!painter.overlapsM(bx - 2.2, bz - 2.2, bx + 2.2, bz + 2.2, 0.5)) continue;
      // Grounded stone fetish cairn base (down to by - 1.1m)
      painter.cylinderM(bx, bz, by - 1.1, by + 0.55, 0.92, 0.68, 0x63584b);
      painter.cylinderM(bx, bz, by + 0.2, by + 4.55, 0.36, 0.26, DARK_OAK_TIMBER);
      // Tattered blood-crimson war-cloth wraps, curved rib-cage pairs & dangling bone wind-chimes
      painter.cylinderM(bx, bz, by + 1.75, by + 2.75, 0.42, 0.38, 0x991b1b);
      for (const ry of [2.85, 3.35, 3.82]) {
        painter.lineM(bx - 1.15, by + ry + 0.22, bz + 0.18, bx + 1.15, by + ry + 0.22, bz + 0.18, 0.14, 0xe7dfd3);
      }
      painter.lineM(bx - 0.95, by + 2.85, bz + 0.18, bx - 0.95, by + 2.15, bz + 0.18, 0.08, 0xd6c7ae);
      painter.lineM(bx + 0.95, by + 2.85, bz + 0.18, bx + 0.95, by + 2.15, bz + 0.18, 0.08, 0xd6c7ae);
      // Colossal horned beast skull with glowing emerald/amber shamanic eye sockets
      painter.ellipsoidM(bx, by + 4.82, bz, 0.64, 0.56, 0.72, 0xe7dfd3);
      painter.lineM(bx - 0.48, by + 4.92, bz, bx - 1.55, by + 5.75, bz + 0.32, 0.18, 0xd6c7ae);
      painter.lineM(bx + 0.48, by + 4.92, bz, bx + 1.55, by + 5.75, bz + 0.32, 0.18, 0xd6c7ae);
      painter.setM(bx - 0.24, by + 4.82, bz + 0.64, 0x4ade80, MAT_EMISSIVE);
      painter.setM(bx + 0.24, by + 4.82, bz + 0.64, 0x4ade80, MAT_EMISSIVE);
    }

    // Central Raider Spit-Roast Campfire, Iron Cauldron, Butcher Block & Log Benches (cx + 1.2, cz + 12.2, Y = 6.0m)
    const fx = cx + 1.2;
    const fz = cz + 12.2;
    if (painter.overlapsM(fx - 4.5, fz - 4.5, fx + 4.5, fz + 4.5, 0.5)) {
      painter.cylinderM(fx, fz, 5.2, 6.42, 1.38, 1.22, 0x575047);
      painter.cylinderM(fx, fz, 6.15, 6.44, 0.96, 0.96, 0x261910);
      painter.lineM(fx - 0.75, 6.38, fz - 0.45, fx + 0.75, 6.52, fz + 0.45, 0.14, 0x3b2514);
      painter.lineM(fx + 0.65, 6.38, fz - 0.55, fx - 0.65, 6.52, fz + 0.55, 0.14, 0x3b2514);
      painter.ellipsoidM(fx, 6.62, fz, 0.84, 0.52, 0.84, (vx, vy, vz) => {
        const h = (vx + vy + vz) % 3;
        return h === 0 ? 0xff4500 : (h === 1 ? 0xff8c00 : 0xfacc15);
      }, MAT_EMISSIVE);

      // Heavy A-frame spit with forged iron crank + glazed roasting boar haunch & bone ends
      for (const sx of [-1.52, 1.52]) {
        painter.lineM(fx + sx, 5.6, fz - 0.62, fx + sx, 7.48, fz, 0.13, DARK_OAK_TIMBER);
        painter.lineM(fx + sx, 5.6, fz + 0.62, fx + sx, 7.48, fz, 0.13, DARK_OAK_TIMBER);
      }
      painter.lineM(fx - 1.75, 7.34, fz, fx + 1.85, 7.34, fz, 0.10, 0x52525b, MAT_METAL);
      painter.lineM(fx - 1.05, 7.34, fz, fx + 1.05, 7.34, fz, 0.16, 0xe7dfd3);
      painter.ellipsoidM(fx, 7.34, fz, 0.78, 0.42, 0.44, (vx, vy) => ((vx + vy) & 1 ? 0x9a3412 : 0x7c2d12));

      // Grounded log benches & butcher chopping stump with iron cleaver
      painter.boxM(fx - 1.4, 5.4, fz + 2.25, fx - 1.0, 6.1, fz + 2.65, WEATHERED_TIMBER);
      painter.boxM(fx + 1.0, 5.4, fz + 2.25, fx + 1.4, 6.1, fz + 2.65, WEATHERED_TIMBER);
      painter.lineM(fx - 1.9, 6.26, fz + 2.45, fx + 1.9, 6.26, fz + 2.45, 0.27, DARK_OAK_TIMBER);
      painter.boxM(fx + 2.35, 5.4, fz - 1.2, fx + 2.75, 6.1, fz - 0.8, WEATHERED_TIMBER);
      painter.boxM(fx + 2.35, 5.4, fz + 0.8, fx + 2.75, 6.1, fz + 1.2, WEATHERED_TIMBER);
      painter.lineM(fx + 2.55, 6.26, fz - 1.6, fx + 2.55, 6.26, fz + 1.6, 0.27, DARK_OAK_TIMBER);

      painter.cylinderM(fx - 2.45, fz + 0.65, 5.4, 6.72, 0.48, 0.44, WARM_OAK_PLANK);
      painter.boxM(fx - 2.55, 6.72, fz + 0.55, fx - 2.22, 7.12, fz + 0.72, 0xd4d4d8, MAT_METAL);

      if (this.enableDynamicLights && chunkProps && fx >= painter.minX && fx < painter.maxX && fz >= painter.minZ && fz < painter.maxZ) {
        const fireLight = new THREE.PointLight(0xff6b1a, 2.3, 18, 1.6);
        fireLight.position.set(fx - painter.minX, 7.4, fz - painter.minZ);
        chunkProps.push({ type: 'flicker_light', object: fireLight, baseIntensity: 2.3, phase: 2.8 });
      }
    }
  }

  _stampSilverwatchKeep(painter, st, chunkProps = null) {
    if (!painter.overlapsM(st.minX, st.minZ, st.maxX, st.maxZ, 2.5)) return;
    const cx = st.cx;
    const cz = st.cz;

    const whiteGraniteFn = (vx, vy, vz) => {
      const course = vy >> 1;
      const stag = (course & 1) * 2;
      if ((vy & 1) === 0 && ((vx + stag) & 7) === 0) return 0x64748b;
      return pickHashed([0xcbd5e1, 0xe2e8f0, 0x94a3b8, 0xdbe4ee], (vx + stag) >> 2, course, (vz + stag) >> 2);
    };
    const talusGraniteFn = (vx, vy, vz) => {
      const h = hash3i(vx >> 1, vy >> 1, vz >> 1);
      return [0x64748b, 0x94a3b8, 0x78879b, 0x475569][h & 3];
    };
    const trimGranite = 0xf1f5f9;
    const blueSlateFn = (vx, vy, vz) => this._sampleCitadelSapphireSlate(vx, vy, vz, 43);

    // Swallowtail Silver-Blue Long Vertical Heraldic Banner (银蓝长竖旗: Royal Sapphire + Silver Border + Dawn Sword-Star Crest)
    const stampSilverBanner = (bx, bz, yTop, heightM = 4.2, faceZ = true) => {
      const yBot = yTop - heightM;
      if (faceZ) {
        painter.boxM(bx - 0.96, yTop, bz - 0.18, bx + 0.96, yTop + 0.20, bz + 0.18, 0xcbd5e1, MAT_METAL);
        painter.boxM(bx - 0.80, yBot, bz - 0.12, bx + 0.80, yTop, bz + 0.12, (vx, vy) => {
          const wx = (vx + 0.5) * 0.25 - bx;
          const wy = (vy + 0.5) * 0.25;
          if (wy < yBot + 0.65 && Math.abs(wx) < 0.26) return null; // Swallowtail V-notch
          if (Math.abs(wx) >= 0.62 || wy >= yTop - 0.22) return 0xe2e8f0; // Silver border
          return ((vy >> 2) & 1) ? 0x3e5063 : 0x2f3e4f;
        });
        // Gleaming silver sword & golden dawn crossguard emblem
        painter.boxM(bx - 0.13, yBot + 0.95, bz - 0.16, bx + 0.13, yTop - 0.45, bz + 0.16, 0xf8fafc, MAT_METAL);
        painter.boxM(bx - 0.50, yTop - 1.35, bz - 0.16, bx + 0.50, yTop - 1.12, bz + 0.16, 0xfbbf24, MAT_METAL);
        painter.boxM(bx - 0.18, yTop - 1.38, bz - 0.18, bx + 0.18, yTop - 1.08, bz + 0.18, 0x38bdf8, MAT_EMISSIVE);
      } else {
        painter.boxM(bx - 0.18, yTop, bz - 0.96, bx + 0.18, yTop + 0.20, bz + 0.96, 0xcbd5e1, MAT_METAL);
        painter.boxM(bx - 0.12, yBot, bz - 0.80, bx + 0.12, yTop, bz + 0.80, (vx, vy, vz) => {
          const wz = (vz + 0.5) * 0.25 - bz;
          const wy = (vy + 0.5) * 0.25;
          if (wy < yBot + 0.65 && Math.abs(wz) < 0.26) return null;
          if (Math.abs(wz) >= 0.62 || wy >= yTop - 0.22) return 0xe2e8f0;
          return ((vy >> 2) & 1) ? 0x3e5063 : 0x2f3e4f;
        });
        painter.boxM(bx - 0.16, yBot + 0.95, bz - 0.13, bx + 0.16, yTop - 0.45, bz + 0.13, 0xf8fafc, MAT_METAL);
        painter.boxM(bx - 0.16, yTop - 1.35, bz - 0.50, bx + 0.16, yTop - 1.12, bz + 0.50, 0xfbbf24, MAT_METAL);
      }
    };

    // 1. Deeply Grounded White-Granite Citadel Curtain Walls & Twin-Tower Barbican (白岗岩双塔瓮城 + 锻铁落闸格栅)
    const rW = 24.0;
    if (painter.overlapsM(cx - rW - 2.8, cz - rW - 2.8, cx + rW + 2.8, cz + rW + 11.5, 1.0)) {
      // Deep battered granite talus skirt (Y = 4.4..8.2m -> 100% zero hover on outer slopes!)
      painter.boxM(cx - rW - 0.45, 4.4, cz - rW - 2.35, cx + rW + 0.45, 8.2, cz - rW + 0.2, talusGraniteFn);
      painter.boxM(cx - rW - 2.35, 4.4, cz - rW - 0.45, cx - rW + 0.2, 8.2, cz + rW + 0.45, talusGraniteFn);
      painter.boxM(cx + rW - 0.2, 4.4, cz - rW - 0.45, cx + rW + 2.35, 8.2, cz + rW + 0.45, talusGraniteFn);
      painter.boxM(cx - rW - 0.45, 4.4, cz + rW - 2.0, cx - 4.4, 8.2, cz + rW + 0.55, talusGraniteFn);
      painter.boxM(cx + 4.4, 4.4, cz + rW - 2.0, cx + rW + 0.45, 8.2, cz + rW + 0.55, talusGraniteFn);

      // Upper dressed white-granite curtain walls (Y = 8.0..11.8m)
      painter.boxM(cx - rW, 8.0, cz - rW - 1.9, cx + rW, 11.8, cz - rW, whiteGraniteFn);
      painter.boxM(cx - rW - 1.9, 8.0, cz - rW, cx - rW, 11.8, cz + rW, whiteGraniteFn);
      painter.boxM(cx + rW, 8.0, cz - rW, cx + rW + 1.9, 11.8, cz + rW, whiteGraniteFn);
      painter.boxM(cx - rW, 8.0, cz + rW - 1.9, cx - 4.4, 11.8, cz + rW, whiteGraniteFn);
      painter.boxM(cx + 4.4, 8.0, cz + rW - 1.9, cx + rW, 11.8, cz + rW, whiteGraniteFn);

      // Machicolated white-granite crenellations with cross-slits
      for (let d = -22.0; d <= 20.5; d += 2.5) {
        painter.boxM(cx + d, 11.8, cz - rW - 2.05, cx + d + 1.5, 13.05, cz - rW - 1.15, trimGranite);
        painter.boxM(cx - rW - 2.05, 11.8, cz + d, cx - rW - 1.15, 13.05, cz + d + 1.5, trimGranite);
        painter.boxM(cx + rW + 1.15, 11.8, cz + d, cx + rW + 2.05, 13.05, cz + d + 1.5, trimGranite);
        if (Math.abs(d + 0.7) > 8.8) {
          painter.boxM(cx + d, 11.8, cz + rW - 0.75, cx + d + 1.5, 13.05, cz + rW + 0.15, trimGranite);
        }
      }

      // Grounded NW, NE & SW White-Granite Corner Turrets with Sapphire-Slate Spire Roofs
      for (const [tx, tz] of [[cx - rW - 0.6, cz - rW - 0.6], [cx + rW + 0.6, cz - rW - 0.6], [cx - rW - 0.6, cz + rW - 0.6]]) {
        painter.cylinderM(tx, tz, 4.4, 8.2, 3.65, 3.25, talusGraniteFn);
        painter.cylinderM(tx, tz, 8.2, 14.5, 3.22, 3.02, whiteGraniteFn);
        painter.cylinderM(tx, tz, 14.25, 14.85, 3.55, 3.55, trimGranite);
        painter.cylinderM(tx, tz, 14.85, 19.2, 3.72, 0.20, blueSlateFn);
        painter.cylinderM(tx, tz, 19.2, 20.4, 0.14, 0.06, 0xe2e8f0, MAT_METAL);
      }

      // Monumental Twin-Tower South Barbican Gatehouse (白岗岩双塔瓮城, topY = 23.6m < 25.0m)
      for (const gx of [cx - 6.4, cx + 6.4]) {
        const gzB = cz + 24.5;
        painter.cylinderM(gx, gzB, 4.4, 8.2, 4.35, 3.88, talusGraniteFn);
        painter.cylinderM(gx, gzB, 8.2, 16.5, 3.85, 3.60, whiteGraniteFn);
        // Projecting granite machicolation corbels & crenellated watch-crown
        for (let k = 0; k < 12; k++) {
          const ang = (k / 12) * Math.PI * 2;
          const kx = gx + Math.cos(ang) * 3.88;
          const kz = gzB + Math.sin(ang) * 3.88;
          painter.boxM(kx - 0.30, 15.65, kz - 0.30, kx + 0.30, 16.45, kz + 0.30, 0x94a3b8);
          if ((k & 1) === 0) {
            const mx = gx + Math.cos(ang) * 4.02;
            const mz = gzB + Math.sin(ang) * 4.02;
            painter.boxM(mx - 0.38, 17.05, mz - 0.38, mx + 0.38, 17.85, mz + 0.38, trimGranite);
          }
        }
        painter.cylinderM(gx, gzB, 16.4, 17.1, 4.18, 4.18, trimGranite);
        painter.cylinderM(gx, gzB, 17.1, 22.3, 4.35, 0.22, blueSlateFn);
        painter.cylinderM(gx, gzB, 22.3, 23.65, 0.16, 0.07, 0xf8fafc, MAT_METAL);
        painter.sphereM(gx, 22.95, gzB, 0.22, 0xfbbf24, MAT_METAL);

        // Glowing cross-lancet embrasures & long Silver-Blue Heraldic Banners on both Barbican towers
        painter.boxM(gx - 0.36, 13.0, gzB + 3.32, gx + 0.36, 14.75, gzB + 3.82, 0xfffbeb, MAT_EMISSIVE);
        painter.boxM(gx - 0.08, 13.0, gzB + 3.65, gx + 0.08, 14.75, gzB + 3.92, 0x334155);
        stampSilverBanner(gx, gzB + 3.82, 12.6, 4.3, true);
      }

      // Barbican arched gatehouse bridge, Silver-Dawn relief escutcheon & Forged-Iron Portcullis Lattice Grille (锻铁落闸格栅)
      painter.boxM(cx - 4.5, 11.15, cz + 21.8, cx + 4.5, 15.2, cz + 26.8, whiteGraniteFn);
      for (let gx = -3.6; gx <= 2.6; gx += 2.0) {
        painter.boxM(cx + gx, 15.2, cz + 25.9, cx + gx + 1.35, 16.45, cz + 26.9, trimGranite);
      }
      // Molded granite voussoir arch & carved Silver-Dawn Sun-Sword Escutcheon
      for (let vx = Math.floor((cx - 3.8) * 4); vx <= Math.floor((cx + 3.8) * 4); vx++) {
        const dx = (vx + 0.5) * 0.25 - cx;
        const archY = 9.35 + Math.sqrt(Math.max(0, 3.95 * 3.95 - dx * dx)) * 0.45;
        painter.boxM(vx * 0.25, archY, cz + 26.2, (vx + 1) * 0.25, 11.35, cz + 27.0, (vx & 1) ? trimGranite : 0xcbd5e1);
      }
      painter.boxM(cx - 0.95, 12.15, cz + 26.65, cx + 0.95, 14.15, cz + 27.12, 0x394857);
      painter.boxM(cx - 0.14, 12.45, cz + 26.75, cx + 0.14, 13.95, cz + 27.20, 0xf8fafc, MAT_METAL);
      painter.boxM(cx - 0.52, 13.32, cz + 26.75, cx + 0.52, 13.54, cz + 27.20, 0xfbbf24, MAT_METAL);

      // Heavy Forged-Iron Portcullis Lattice Grille + Spiked Bottom Teeth + Hoist Chains (clear Y < 9.55m)
      for (let px = cx - 3.5; px <= cx + 3.51; px += 0.50) {
        painter.boxM(px - 0.10, 9.80, cz + 24.25, px + 0.10, 11.85, cz + 24.52, 0x1e293b, MAT_METAL);
        // Tapered silver-steel portcullis teeth spikes
        painter.cylinderM(px, cz + 24.38, 9.48, 9.82, 0.05, 0.13, 0x94a3b8, MAT_METAL);
      }
      for (const gy of [9.95, 10.48, 11.02, 11.55]) {
        painter.boxM(cx - 3.65, gy, cz + 24.20, cx + 3.65, gy + 0.20, cz + 24.56, 0x334155, MAT_METAL);
      }
      painter.lineM(cx - 2.5, 11.5, cz + 24.38, cx - 2.5, 13.8, cz + 24.38, 0.12, 0x475569, MAT_METAL);
      painter.lineM(cx + 2.5, 11.5, cz + 24.38, cx + 2.5, 13.8, cz + 24.38, 0.12, 0x475569, MAT_METAL);
      // Folded-back heavy iron-studded oak barbican gate doors inside side walls
      for (const sgn of [-1, 1]) {
        painter.boxM(cx + sgn * 3.85 - 0.18, 8.0, cz + 21.8, cx + sgn * 3.85 + 0.18, 11.0, cz + 24.0, DARK_OAK_TIMBER);
      }

      // Full-width Exterior South Barbican Stepped Granite Ramp matching MacroWorldGraph (lz = 24.0..34.0, Y = 8.0 -> 6.0m)
      this._stampCurbedStoneStairs(painter, cx - 4.8, 8.0, cz + 24.2, cx + 4.8, 6.0, cz + 34.0, 'z', 2.8, 'granite');
      this._stampStreetLanternPost(painter, cx - 5.1, cz + 33.8, 6.45, chunkProps, 0.0);
      this._stampStreetLanternPost(painter, cx + 5.1, cz + 33.8, 6.45, chunkProps, Math.PI);
    }

    // 2. Southeast Watchtower Bastion (poi_silverwatch_parapet, Y = 11.5m; keeps ladder at cx+15.5, cz+18.0 clear!)
    if (painter.overlapsM(cx + 14.5, cz + 11.5, cx + 26.8, cz + 26.8, 1.0)) {
      painter.boxM(cx + 15.4, 7.2, cz + 12.0, cx + 24.8, 11.5, cz + 24.8, whiteGraniteFn);
      painter.boxM(cx + 15.5, 11.5, cz + 12.0, cx + 24.5, 12.55, cz + 12.65, trimGranite);
      painter.boxM(cx + 15.5, 11.5, cz + 12.0, cx + 16.1, 12.55, cz + 16.2, trimGranite);
      painter.boxM(cx + 15.5, 11.5, cz + 20.0, cx + 16.1, 12.55, cz + 24.2, trimGranite);
      painter.cylinderM(cx + 22.0, cz + 21.4, 4.4, 17.2, 3.75, 3.45, whiteGraniteFn);
      painter.cylinderM(cx + 22.0, cz + 21.4, 17.0, 17.6, 3.95, 3.95, trimGranite);
      painter.cylinderM(cx + 22.0, cz + 21.4, 17.6, 21.8, 4.05, 0.22, blueSlateFn);
      stampSilverBanner(cx + 22.0, cz + 25.0, 15.6, 4.0, true);
      // Radiant sapphire signal beacon brazier on the 11.5m overlook deck
      painter.cylinderM(cx + 18.2, cz + 15.2, 11.5, 12.35, 0.58, 0.80, 0x334155, MAT_METAL);
      painter.ellipsoidM(cx + 18.2, 12.48, cz + 15.2, 0.62, 0.32, 0.62, 0x38bdf8, MAT_EMISSIVE);
    }

    // 3. Citadel Command Keep Donjon + Forecourt Steps (keeps Commander Valens at cx, 8.5, cz - 8 open!)
    if (painter.overlapsM(cx - 14.2, cz - 24.8, cx + 14.2, cz - 4.8, 1.5)) {
      // Grounded Donjon Forecourt Podium (Y = 7.0..8.5m) & Wide Processional Granite Steps (cz - 5.4 .. -7.2)
      painter.boxM(cx - 13.5, 7.0, cz - 23.0, cx + 13.5, 8.5, cz - 7.0, whiteGraniteFn);
      this._stampCurbedStoneStairs(painter, cx - 5.6, 8.0, cz - 5.4, cx + 5.6, 8.5, cz - 7.2, 'z', 1.6, 'granite');

      painter.boxM(cx - 11.4, 8.0, cz - 22.2, cx + 11.4, 16.0, cz - 9.6, whiteGraniteFn);
      painter.carveM(cx - 2.1, 8.5, cz - 11.2, cx + 2.1, 12.4, cz - 9.2);
      for (const px of [-2.55, 2.55]) {
        painter.cylinderM(cx + px, cz - 9.25, 8.5, 12.9, 0.48, 0.44, trimGranite);
      }
      painter.boxM(cx - 3.2, 12.7, cz - 9.65, cx + 3.2, 13.45, cz - 8.85, trimGranite);

      // 4 Projecting Square Corner Bastion Turrets with Sapphire-Slate Spire Roofs (topY <= 23.6m)
      for (const [kx, kz] of [[cx - 11.0, cz - 21.8], [cx + 11.0, cz - 21.8], [cx - 11.0, cz - 10.0], [cx + 11.0, cz - 10.0]]) {
        painter.boxM(kx - 2.2, 7.5, kz - 2.2, kx + 2.2, 17.8, kz + 2.2, whiteGraniteFn);
        painter.boxM(kx - 2.45, 17.45, kz - 2.45, kx + 2.45, 18.0, kz + 2.45, trimGranite);
        for (let h = 0; h < 3.85; h += 0.25) {
          const shrink = (h / 3.85) * 2.35;
          painter.boxM(kx - 2.5 + shrink, 18.0 + h, kz - 2.5 + shrink, kx + 2.5 - shrink, 18.26 + h, kz + 2.5 - shrink, blueSlateFn);
        }
        painter.boxM(kx - 0.12, 21.85, kz - 0.12, kx + 0.12, 23.25, kz + 0.12, 0xe2e8f0, MAT_METAL);
      }

      // Steep Sapphire-Slate Hipped Main Keep Roof & Central Belfry Cupola
      for (let z = cz - 22.4; z <= cz - 9.4; z += 0.25) {
        const dz = Math.abs(z + 0.125 - (cz - 15.9));
        const ry = 16.0 + Math.max(0, (1.0 - dz / 6.7) * 4.05);
        painter.boxM(cx - 9.3, ry, z, cx + 9.3, ry + 0.38, z + 0.25, blueSlateFn);
      }
      painter.boxM(cx - 1.8, 19.6, cz - 17.4, cx + 1.8, 21.6, cz - 14.4, trimGranite);
      painter.cylinderM(cx, cz - 15.9, 21.6, 23.8, 2.05, 0.16, blueSlateFn);

      // Tall glowing clerestory lancets & four grand Silver-Blue Heraldic Vertical Banners
      for (const wxL of [-6.5, 6.5]) {
        painter.boxM(cx + wxL - 0.62, 10.3, cz - 9.75, cx + wxL + 0.62, 14.3, cz - 9.40, 0xfef08a, MAT_EMISSIVE);
        painter.boxM(cx + wxL - 0.10, 10.3, cz - 9.38, cx + wxL + 0.10, 14.3, cz - 9.68, 0x334155);
      }
      stampSilverBanner(cx - 4.1, cz - 9.38, 15.0, 4.6, true);
      stampSilverBanner(cx + 4.1, cz - 9.38, 15.0, 4.6, true);
      stampSilverBanner(cx - 13.3, cz - 15.9, 15.2, 4.2, false);
      stampSilverBanner(cx + 13.3, cz - 15.9, 15.2, 4.2, false);
    }

    // 4. Colonnaded Tiled-Eave Armory Veranda, East Quartermaster Gallery & Parade Drill Court (校场军械廊檐)
    if (painter.overlapsM(cx - 23.8, cz - 5.8, cx - 12.0, cz + 14.8, 1.0)) {
      const ax0 = cx - 22.9, ax1 = cx - 16.8;
      const az0 = cz - 4.5, az1 = cz + 12.6;
      painter.boxM(ax0 - 0.2, 6.8, az0 - 0.2, ax1 + 3.65, 8.0, az1 + 0.2, talusGraniteFn);
      painter.boxM(ax0, 8.0, az0, ax1, 11.8, az1, whiteGraniteFn);
      for (let x = ax0 - 0.45; x <= ax1 + 0.25; x += 0.25) {
        const ry = 11.8 + (1.0 - Math.abs(x + 0.125 - (ax0 + ax1) * 0.5) / 3.55) * 2.25;
        painter.boxM(x, ry, az0 - 0.45, x + 0.25, ry + 0.36, az1 + 0.45, blueSlateFn);
      }
      // Sweeping Sapphire-Slate Veranda Eaves + 5 Braced Dark-Oak Colonnade Posts + Ridge Tiles
      for (let x = ax1; x <= ax1 + 3.65; x += 0.25) {
        const vy = 11.05 - ((x - ax1) / 3.65) * 1.18;
        painter.boxM(x, vy, az0 + 0.25, x + 0.25, vy + 0.30, az1 - 0.25, blueSlateFn);
      }
      painter.boxM(ax1 + 3.42, 9.72, az0 + 0.2, ax1 + 3.75, 9.96, az1 - 0.2, DARK_OAK_TIMBER);
      for (let pz = az0 + 0.85; pz <= az1 - 0.75; pz += 3.85) {
        painter.boxM(ax1 + 3.30, 8.0, pz - 0.16, ax1 + 3.62, 9.85, pz + 0.16, DARK_OAK_TIMBER);
        painter.lineM(ax1 + 3.45, 9.15, pz, ax1 + 3.45, 9.75, pz + 0.55, 0.09, DARK_OAK_TIMBER);
        painter.lineM(ax1 + 3.45, 9.15, pz, ax1 + 3.45, 9.75, pz - 0.55, 0.09, DARK_OAK_TIMBER);
      }
      // Armory steel halberd/greatsword racks, mounted Silverwatch shields, forge hearth & anvil
      painter.boxM(ax1 + 0.35, 8.0, cz + 1.0, ax1 + 1.25, 9.55, cz + 7.4, DARK_OAK_TIMBER);
      for (let wz = cz + 1.45; wz <= cz + 7.0; wz += 0.85) {
        painter.boxM(ax1 + 0.92, 8.2, wz - 0.08, ax1 + 1.14, 10.55, wz + 0.08, 0xf1f5f9, MAT_METAL);
        painter.boxM(ax1 + 0.88, 10.15, wz - 0.22, ax1 + 1.18, 10.35, wz + 0.22, 0xcbd5e1, MAT_METAL);
      }
      for (const szS of [cz + 9.0, cz + 10.8]) {
        painter.boxM(ax1 - 0.05, 9.15, szS - 0.45, ax1 + 0.22, 10.25, szS + 0.45, 0x3e5063);
        painter.boxM(ax1 + 0.02, 9.45, szS - 0.10, ax1 + 0.26, 10.0, szS + 0.10, 0xf8fafc, MAT_METAL);
      }
      painter.boxM(ax1 + 0.35, 8.0, cz - 3.4, ax1 + 1.85, 9.45, cz - 1.2, 0x475569);
      painter.boxM(ax1 + 0.55, 8.35, cz - 3.0, ax1 + 1.75, 9.15, cz - 1.6, 0xff6b1a, MAT_EMISSIVE);
      painter.boxM(ax1 + 2.15, 8.0, cz - 2.5, ax1 + 2.75, 8.78, cz - 1.9, 0x334155, MAT_METAL);
    }

    // East Quartermaster Supply Veranda (north of SE bastion, cx + 17.6 .. cx + 23.0, cz - 4.5 .. cz + 8.5)
    if (painter.overlapsM(cx + 16.5, cz - 5.2, cx + 23.6, cz + 9.2, 0.8)) {
      const qx0 = cx + 19.6, qx1 = cx + 23.0;
      const qz0 = cz - 4.2, qz1 = cz + 8.4;
      painter.boxM(qx0 - 2.2, 6.8, qz0 - 0.2, qx1 + 0.2, 8.0, qz1 + 0.2, talusGraniteFn);
      painter.boxM(qx0, 8.0, qz0, qx1, 11.4, qz1, whiteGraniteFn);
      for (let x = qx0 - 2.25; x <= qx0; x += 0.25) {
        const vy = 10.75 - ((qx0 - x) / 2.25) * 0.92;
        painter.boxM(x, vy, qz0 + 0.25, x + 0.25, vy + 0.28, qz1 - 0.25, blueSlateFn);
      }
      for (const pz of [qz0 + 0.8, (qz0 + qz1) * 0.5, qz1 - 0.8]) {
        painter.boxM(qx0 - 2.15, 8.0, pz - 0.15, qx0 - 1.85, 9.75, pz + 0.15, DARK_OAK_TIMBER);
      }
    }

    // Parade-Ground Inlaid Drill Borders (flush at Y = 8.0m), 3 Bullseye Archery Targets & 2 Combat Pell Dummies
    if (painter.overlapsM(cx - 12.5, cz - 2.5, cx + 15.0, cz + 15.5, 0.8)) {
      // Flush silver-granite drill square border lines at Y = 7.75..8.00m
      painter.boxM(cx - 10.5, 7.75, cz + 0.5, cx + 10.5, 8.00, cz + 1.0, trimGranite);
      painter.boxM(cx - 10.5, 7.75, cz + 11.5, cx + 10.5, 8.00, cz + 12.0, trimGranite);

      for (const tz of [cz + 2.0, cz + 5.5, cz + 9.0]) {
        const tx = cx + 11.8;
        painter.lineM(tx, 9.65, tz, tx + 1.15, 7.8, tz, 0.13, DARK_OAK_TIMBER);
        painter.lineM(tx - 0.1, 9.65, tz - 0.55, tx - 0.25, 7.8, tz - 0.85, 0.13, DARK_OAK_TIMBER);
        painter.lineM(tx - 0.1, 9.65, tz + 0.55, tx - 0.25, 7.8, tz + 0.85, 0.13, DARK_OAK_TIMBER);
        for (let vy = Math.floor(8.55 * 4); vy <= Math.ceil(10.35 * 4); vy++) {
          for (let vz = Math.floor((tz - 0.9) * 4); vz <= Math.ceil((tz + 0.9) * 4); vz++) {
            const r = Math.hypot((vy + 0.5) * 0.25 - 9.45, (vz + 0.5) * 0.25 - tz);
            if (r > 0.88) continue;
            const ringCol = r < 0.22 ? 0xd4a23c : (r < 0.44 ? 0x8f4331 : (r < 0.66 ? 0x485663 : 0xe8e2d5));
            painter.setV(Math.floor((tx - 0.25) * 4), vy, vz, ringCol);
            painter.setV(Math.floor(tx * 4), vy, vz, 0xc2a378);
          }
        }
      }
      // Armoured wooden training pell dummies on South Drill Court
      for (const pxD of [cx - 7.5, cx + 7.5]) {
        const pzD = cz + 14.5;
        painter.cylinderM(pxD, pzD, 7.5, 9.85, 0.20, 0.18, DARK_OAK_TIMBER);
        painter.cylinderM(pxD, pzD, 8.65, 9.45, 0.36, 0.34, 0xc2a378);
        painter.boxM(pxD - 0.72, 9.05, pzD - 0.12, pxD + 0.72, 9.24, pzD + 0.12, DARK_OAK_TIMBER);
        painter.sphereM(pxD, 9.72, pzD, 0.24, 0x94a3b8, MAT_METAL);
      }
    }

    this._stampStreetLanternPost(painter, cx - 4.2, cz + 17.5, 8.0, chunkProps, 0.0);
    this._stampStreetLanternPost(painter, cx + 4.2, cz + 17.5, 8.0, chunkProps, Math.PI);
  }

  _stampAbyssCathedral(painter, st, cx, cz, chunkProps) {
    if (!painter.overlapsM(st.minX, st.minZ, st.maxX, st.maxZ, 2.5)) return;
    const ax = st.cx;
    const az = st.cz;

    const obsidianFn = (vx, vy, vz) => {
      const h = hash3i(vx >> 1, vy, vz >> 1);
      return [0x141418, 0x222228, 0x0f172a, 0x2c2c34][h & 3];
    };
    const polishedObsidianFloorFn = (vx, vy, vz) => {
      const tile = ((vx >> 2) + (vz >> 2)) & 1;
      return tile ? 0x1e1e26 : 0x2a2a35;
    };
    const darkBronze = 0x92400e;
    const brightBronze = 0xd97706;

    // 0. Monumental South Rift-Chasm Obsidian Viaduct Stairway & Grounded Ladder Cliff Ledge (zero hover over 1.5m chasm!)
    if (painter.overlapsM(ax - 18.5, az + 14.0, ax + 8.5, az + 36.2, 1.0)) {
      // Stepped Obsidian Viaduct matching MacroWorldGraph (lz = 19.5..35.5, Y = 11.5 -> 8.5m) + 3 Deep Chasm Pointed Arches
      this._stampCurbedStoneStairs(painter, ax - 4.8, 11.5, az + 19.6, ax + 4.8, 8.5, az + 35.4, 'z', 2.8, 'obsidian');
      for (const pzV of [az + 22.0, az + 27.5, az + 33.0]) {
        for (const sxV of [-4.6, 4.6]) {
          painter.boxM(ax + sxV - 0.75, 1.0, pzV - 0.85, ax + sxV + 0.75, 9.6, pzV + 0.85, obsidianFn);
          // Jagged black-iron viaduct parapet spires & crimson-gold abyssal cressets
          const topCressetY = 11.5 - ((pzV - (az + 19.5)) / 16.0) * 3.0 + 1.45;
          painter.cylinderM(ax + sxV * 1.08, pzV, topCressetY - 1.5, topCressetY, 0.38, 0.52, 0x18181b, MAT_METAL);
          painter.sphereM(ax + sxV * 1.08, topCressetY + 0.22, pzV, 0.34, ((Math.round(pzV) & 1) ? 0xff1744 : 0xf59e0b), MAT_EMISSIVE);
        }
        // Transverse pointed obsidian under-arch bracing the viaduct across the chasm
        painter.lineM(ax - 4.6, 4.2, pzV, ax, 8.2, pzV, 0.55, obsidianFn);
        painter.lineM(ax + 4.6, 4.2, pzV, ax, 8.2, pzV, 0.55, obsidianFn);
      }
    }

    // 1. Colossal Obsidian Pointed-Arch Nave, Cliff-Root Buttresses & Fractured Rift-Crown Rose Facade (黑曜石巨型尖拱圣殿)
    if (painter.overlapsM(ax - 18.0, az - 6.0, ax + 18.0, az + 22.0, 1.5)) {
      // Flush polished obsidian-tile nave floor (Y = 11.0..11.5m; keeps ax +- 8, az + 4 open for Abyss Constructs!)
      painter.boxM(ax - 11.4, 10.5, az - 3.6, ax + 11.4, 11.50, az + 19.4, polishedObsidianFloorFn);

      for (const side of [-1, 1]) {
        const wx = ax + side * 12.4;
        // Deep obsidian sub-cliff foundation skirt down to Y = 3.2m gripping the chasm rim
        painter.boxM(wx - 1.15, 3.2, az - 3.8, wx + 1.15, 11.5, az + 19.8, obsidianFn);
        painter.boxM(wx - 0.90, 11.5, az - 3.6, wx + 0.90, 19.8, az + 19.6, obsidianFn);

        for (let b = 0; b < 5; b++) {
          const bz = az - 2.0 + b * 5.0;
          const outX = wx + side * 3.0;
          // Deeply rooted razor-edged obsidian flying buttress pier (Y = 2.5 .. 18.4m) + soaring dark-bronze tipped spire
          painter.boxM(outX - 0.85, 2.5, bz - 0.85, outX + 0.85, 11.5, bz + 0.85, obsidianFn);
          painter.boxM(outX - 0.72, 11.5, bz - 0.72, outX + 0.72, 18.2, bz + 0.72, obsidianFn);
          painter.cylinderM(outX, bz, 18.2, 23.2, 0.72, 0.08, obsidianFn);
          painter.boxM(outX - 0.12, 23.1, bz - 0.12, outX + 0.12, 23.9, bz + 0.12, brightBronze, MAT_METAL);

          // Double-tier razor flying buttress flyers + glowing crimson ember vein
          painter.lineM(outX, 17.2, bz, wx, 19.5, bz, 0.40, obsidianFn);
          painter.lineM(outX, 14.4, bz, wx, 16.6, bz, 0.34, obsidianFn);
          painter.lineM(outX - side * 0.2, 12.2, bz, outX - side * 0.2, 16.8, bz, 0.14, (b & 1) ? 0xff1744 : 0xf59e0b, MAT_EMISSIVE);

          // Colossal pointed obsidian rib-vault arch soaring across the nave ceiling (peak Y = 24.8m < 28.0m)
          const haunchX = ax + side * 6.2;
          painter.lineM(wx, 19.2, bz, haunchX, 22.8, bz, 0.52, obsidianFn);
          painter.lineM(haunchX, 22.8, bz, ax + side * 0.4, 24.8, bz, 0.46, obsidianFn);
          if (side === 1) {
            // Gilded-crimson rib-vault boss keystone pendant
            painter.cylinderM(ax, bz, 24.1, 25.1, 0.42, 0.55, darkBronze, MAT_METAL);
            painter.sphereM(ax, 23.95, bz, 0.26, 0xff1744, MAT_EMISSIVE);
          }

          // Crimson & Molten-Gold Glowing High Clerestory Lancet Windows with Bronze Tracery
          if (b < 4) {
            const wzL = bz + 2.5;
            const lancetGlassFn = (vx, vy) => {
              if ((vy & 3) === 0) return 0x18181b;
              return ((vy >> 1) & 1) ? 0xf59e0b : 0xe11d48;
            };
            painter.boxM(wx - 0.96, 13.0, wzL - 1.10, wx + 0.96, 18.4, wzL + 1.10, lancetGlassFn, MAT_EMISSIVE);
            painter.boxM(wx - 1.04, 13.0, wzL - 0.12, wx + 1.04, 18.4, wzL + 0.12, darkBronze, MAT_METAL);
            painter.boxM(wx - 1.04, 15.6, wzL - 1.12, wx + 1.04, 15.82, wzL + 1.12, darkBronze, MAT_METAL);
          }
        }
      }

      // Monumental Twin-Spired South Rift-Crown Portal Arch & Fractured Crimson-Gold Rose Oculus (az + 19.5, topY = 27.1m)
      for (const side of [-1, 1]) {
        const px = ax + side * 5.8;
        painter.boxM(px - 1.65, 2.5, az + 18.2, px + 1.65, 22.2, az + 20.8, obsidianFn);
        painter.cylinderM(px, az + 19.5, 22.2, 26.8, 1.45, 0.10, obsidianFn);
        painter.boxM(px - 0.14, 26.7, az + 19.36, px + 0.14, 27.35, az + 19.64, brightBronze, MAT_METAL);
        painter.lineM(px, 18.0, az + 19.5, ax, 23.6, az + 19.5, 0.60, obsidianFn);
        painter.lineM(px - side * 0.4, 15.2, az + 19.5, ax, 19.8, az + 19.5, 0.42, darkBronze, MAT_METAL);
      }
      // Fractured Rift-Crown Glowing Rose Oculus suspended between the twin portal spires (Y = 21.2m)
      const vzOculus = Math.floor((az + 19.5) * 4);
      for (let vy = Math.floor(19.3 * 4); vy <= Math.ceil(23.1 * 4); vy++) {
        for (let vx = Math.floor((ax - 1.9) * 4); vx <= Math.ceil((ax + 1.9) * 4); vx++) {
          const dx = (vx + 0.5) * 0.25 - ax;
          const dy = (vy + 0.5) * 0.25 - 21.2;
          const r = Math.hypot(dx, dy);
          if (r > 1.82) continue;
          if (r >= 1.52) {
            painter.setV(vx, vy, vzOculus, darkBronze, MAT_METAL);
            painter.setV(vx, vy, vzOculus + 1, darkBronze, MAT_METAL);
          } else if (Math.abs(dx) < 0.14 || Math.abs(dy) < 0.14) {
            painter.setV(vx, vy, vzOculus, 0x18181b, MAT_METAL);
          } else {
            const cGlow = r < 0.55 ? 0xfbbf24 : (((vx + vy) & 1) ? 0xff1744 : 0xf59e0b);
            painter.setV(vx, vy, vzOculus, cGlow, MAT_EMISSIVE);
            painter.setV(vx, vy, vzOculus + 1, cGlow, MAT_EMISSIVE);
          }
        }
      }

      // Grounded West Sanctum Cliff Ledge & Vaulted Buttress Archway for ladder_abyss_sanctum_ledge (ax - 16.0, az + 16.5: 8.5 -> 11.5m)
      painter.boxM(ax - 17.8, 2.5, az + 14.2, ax - 13.2, 11.5, az + 16.45, obsidianFn);
      painter.boxM(ax - 17.8, 2.5, az + 16.45, ax - 14.2, 8.5, az + 20.4, obsidianFn);
      painter.carveM(ax - 17.4, 8.5, az + 16.45, ax - 14.6, 11.75, az + 20.6);
    }

    // 2. Dual-Circuit Luminous Crimson-Gold & Quicksilver Arcane Conduits (发光赤金/水银导魔渠)
    const altarZ = az - 14.0;
    if (painter.overlapsM(ax - 13.5, az - 27.0, ax + 13.5, az + 19.5, 1.0)) {
      // Grounded Circular High Altar Obsidian Dais & Concentric Stepped Stairs (r = 11.4m -> 9.2m, Y = 3.0..12.5m)
      painter.cylinderM(ax, altarZ, 3.0, 11.55, 11.4, 11.0, obsidianFn);
      for (let stp = 0; stp < 4; stp++) {
        const rStep = 11.0 - stp * 0.52;
        const yStep = 11.75 + stp * 0.25;
        painter.cylinderM(ax, altarZ, 11.2, yStep, rStep, rStep, (vx, vy, vz) => {
          const dist = Math.hypot((vx + 0.5) * 0.25 - ax, (vz + 0.5) * 0.25 - altarZ);
          return dist >= rStep - 0.30 ? darkBronze : polishedObsidianFloorFn(vx, vy, vz);
        });
      }

      const mercuryFn = (vx, vy, vz) => (((vx + vz) & 1) ? 0xf1f5f9 : 0x67e8f9);
      const crimsonGoldFn = (vx, vy, vz) => {
        const s = (vx + vy + vz) % 3;
        return s === 0 ? 0xfbbf24 : (s === 1 ? 0xf59e0b : 0xff1744);
      };

      // Inner Twin Quicksilver Conduits (cxOff = +-2.4m) & Outer Twin Crimson-Gold Arcane Conduits (cxOff = +-5.2m)
      for (const cxOff of [-2.4, 2.4]) {
        painter.boxM(ax + cxOff - 0.48, 11.20, az - 4.2, ax + cxOff + 0.48, 11.51, az + 18.8, 0x475569, MAT_METAL);
        painter.boxM(ax + cxOff - 0.26, 11.28, az - 4.2, ax + cxOff + 0.26, 11.53, az + 18.8, mercuryFn, MAT_EMISSIVE);
        // Stepped quicksilver cascade ascending onto the 12.5m altar dais
        painter.lineM(ax + cxOff, 11.52, az - 3.6, ax + cxOff, 12.50, az - 5.6, 0.26, mercuryFn, MAT_EMISSIVE);
      }
      for (const cxOff of [-5.2, 5.2]) {
        painter.boxM(ax + cxOff - 0.48, 11.20, az - 3.2, ax + cxOff + 0.48, 11.51, az + 18.2, darkBronze, MAT_METAL);
        painter.boxM(ax + cxOff - 0.26, 11.28, az - 3.2, ax + cxOff + 0.26, 11.53, az + 18.2, crimsonGoldFn, MAT_EMISSIVE);
        painter.lineM(ax + cxOff, 11.52, az - 3.0, ax + cxOff * 0.85, 12.50, az - 5.4, 0.26, crimsonGoldFn, MAT_EMISSIVE);
      }

      // Concentric Dual-Ring 8-Pointed Crown-Seal Mandala inlaid flush at Y = 12.50m (keeps Calamity Sovereign clear!)
      for (let a = 0; a < 40; a++) {
        const ang0 = (a / 40) * Math.PI * 2;
        const ang1 = ((a + 1) / 40) * Math.PI * 2;
        // Inner Quicksilver Ring (r = 4.2m)
        painter.lineM(
          ax + Math.cos(ang0) * 4.2, 12.46, altarZ + Math.sin(ang0) * 4.2,
          ax + Math.cos(ang1) * 4.2, 12.46, altarZ + Math.sin(ang1) * 4.2,
          0.26, mercuryFn, MAT_EMISSIVE
        );
        // Outer Molten Crimson-Gold Ring (r = 6.9m)
        painter.lineM(
          ax + Math.cos(ang0) * 6.9, 12.46, altarZ + Math.sin(ang0) * 6.9,
          ax + Math.cos(ang1) * 6.9, 12.46, altarZ + Math.sin(ang1) * 6.9,
          0.28, crimsonGoldFn, MAT_EMISSIVE
        );
      }
      // 8 Interlocking Arcane Conduit Rays (4 cardinal Quicksilver + 4 diagonal Crimson-Gold)
      for (let r = 0; r < 8; r++) {
        const ang = (r / 8) * Math.PI * 2;
        const isDiag = (r & 1) === 1;
        painter.lineM(
          ax + Math.cos(ang) * 1.6, 12.46, altarZ + Math.sin(ang) * 1.6,
          ax + Math.cos(ang) * 8.2, 12.46, altarZ + Math.sin(ang) * 8.2,
          0.22, isDiag ? crimsonGoldFn : mercuryFn, MAT_EMISSIVE
        );
      }
    }

    // 3. Four Black-Iron Chain-Wrapped Cracked-Crown Altar Megaliths & Suspended Cinder-Crown Ring (盘绕黑铁锁链的祭坛四巨柱)
    if (painter.overlapsM(ax - 16.5, az - 30.5, ax + 16.5, az - 1.0, 1.5)) {
      const chainMetalFn = (vx, vy, vz) => (((vx + vy + vz) & 1) ? 0x1e1e24 : 0x52525b);

      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
        const basePx = ax + Math.cos(ang) * 8.8;
        const basePz = altarZ + Math.sin(ang) * 8.8;
        const midPx = ax + Math.cos(ang) * 7.5;
        const midPz = altarZ + Math.sin(ang) * 7.5;
        const tipPx = ax + Math.cos(ang) * 4.5;
        const tipPz = altarZ + Math.sin(ang) * 4.5;

        // Deeply grounded colossal 3-stage canted obsidian crown monolith (Y = 3.0 .. 26.8m < 28.0m)
        painter.cylinderM(basePx, basePz, 3.0, 13.6, 1.85, 1.52, obsidianFn);
        painter.lineM(basePx, 13.2, basePz, midPx, 19.8, midPz, 1.24, obsidianFn);
        painter.lineM(midPx, 19.6, midPz, tipPx, 26.8, tipPz, 0.80, obsidianFn);

        // Forged black-iron shackle collars & glowing crimson-gold/quicksilver core fissure veins
        painter.cylinderM(midPx, midPz, 18.8, 19.5, 1.42, 1.38, 0x27272a, MAT_METAL);
        painter.lineM(
          basePx - Math.cos(ang) * 0.92, 13.6, basePz - Math.sin(ang) * 0.92,
          tipPx - Math.cos(ang) * 0.45, 24.8, tipPz - Math.sin(ang) * 0.45,
          0.22, (i & 1) ? 0xf59e0b : 0xff1744, MAT_EMISSIVE
        );

        // Glowing Alchemical Conduit Crucible Basin at the inner foot of each Megalith
        const fontX = ax + Math.cos(ang) * 7.2;
        const fontZ = altarZ + Math.sin(ang) * 7.2;
        painter.cylinderM(fontX, fontZ, 12.2, 13.1, 0.95, 1.10, darkBronze, MAT_METAL);
        painter.cylinderM(fontX, fontZ, 13.0, 13.22, 0.76, 0.76, (i & 1) ? 0x67e8f9 : 0xf59e0b, MAT_EMISSIVE);

        // Double-Helical 3D Black-Iron Chains wrapped 3 turns around each monolith + taut mooring chains!
        const helixSteps = 32;
        for (let s = 0; s < helixSteps; s++) {
          const t0 = s / helixSteps;
          const t1 = (s + 1) / helixSteps;
          const p0x = basePx + (tipPx - basePx) * (t0 * 0.82);
          const p0z = basePz + (tipPz - basePz) * (t0 * 0.82);
          const p1x = basePx + (tipPx - basePx) * (t1 * 0.82);
          const p1z = basePz + (tipPz - basePz) * (t1 * 0.82);
          const rHelix0 = 1.42 - t0 * 0.36;
          const rHelix1 = 1.42 - t1 * 0.36;
          const hAng0 = t0 * Math.PI * 6.0 + i;
          const hAng1 = t1 * Math.PI * 6.0 + i;
          const cy0 = 13.4 + 10.2 * t0;
          const cy1 = 13.4 + 10.2 * t1;
          painter.lineM(
            p0x + Math.cos(hAng0) * rHelix0, cy0, p0z + Math.sin(hAng0) * rHelix0,
            p1x + Math.cos(hAng1) * rHelix1, cy1, p1z + Math.sin(hAng1) * rHelix1,
            0.22, chainMetalFn, MAT_METAL
          );
        }

        // Heavy outer spiked iron mooring bollard + taut anchor chain + overhead chain to suspended Cinder-Crown!
        const anchorBx = ax + Math.cos(ang + 0.34) * 10.6;
        const anchorBz = altarZ + Math.sin(ang + 0.34) * 10.6;
        painter.cylinderM(anchorBx, anchorBz, 10.5, 13.35, 0.62, 0.44, 0x27272a, MAT_METAL);
        painter.lineM(anchorBx, 13.1, anchorBz, midPx, 19.1, midPz, 0.20, chainMetalFn, MAT_METAL);
        painter.lineM(midPx, 19.2, midPz, ax + Math.cos(ang) * 2.8, 22.8, altarZ + Math.sin(ang) * 2.8, 0.18, chainMetalFn, MAT_METAL);

        // Cardinal abyssal dark-iron brazier chalice with roaring crimson-gold flame
        const brX = ax + Math.cos(ang + Math.PI * 0.25) * 6.6;
        const brZ = altarZ + Math.sin(ang + Math.PI * 0.25) * 6.6;
        painter.cylinderM(brX, brZ, 12.2, 13.95, 0.62, 0.88, 0x27272a, MAT_METAL);
        painter.ellipsoidM(brX, 14.25, brZ, 0.56, 0.68, 0.56, (i & 1) ? 0xff1744 : 0xf59e0b, MAT_EMISSIVE);
      }

      // Suspended Shattered Black-Iron & Molten-Ember Cinder-Crown Ring hovering high above the Altar (Y = 22.8m)
      for (let c = 0; c < 24; c++) {
        if ((c % 6) === 2) continue; // Shattered crown fracture gaps!
        const ca0 = (c / 24) * Math.PI * 2;
        const ca1 = ((c + 1) / 24) * Math.PI * 2;
        const x0c = ax + Math.cos(ca0) * 2.85;
        const z0c = altarZ + Math.sin(ca0) * 2.85;
        const x1c = ax + Math.cos(ca1) * 2.85;
        const z1c = altarZ + Math.sin(ca1) * 2.85;
        painter.lineM(x0c, 22.75, z0c, x1c, 22.75, z1c, 0.26, chainMetalFn, MAT_METAL);
        if ((c % 3) === 0) {
          painter.lineM(x0c, 22.85, z0c, x0c, 24.15, z0c, 0.18, (c & 1) ? 0xff1744 : 0xfbbf24, MAT_EMISSIVE);
        }
      }
    }

    if (this.enableDynamicLights && ax >= painter.minX && ax < painter.maxX && altarZ >= painter.minZ && altarZ < painter.maxZ) {
      const abyssLight = new THREE.PointLight(0xff2a55, 3.1, 26, 1.5);
      abyssLight.position.set(ax - painter.minX, 15.8, altarZ - painter.minZ);
      chunkProps.push({ type: 'flicker_light', object: abyssLight, baseIntensity: 3.1, phase: 4.1 });
    }
  }

  _stampWildCampsite(painter, st) {
    if (!painter.overlapsM(st.minX, st.minZ, st.maxX, st.maxZ, 1.5)) return;
    const wx = st.cx;
    const wz = st.cz;
    const y = st.baseY;

    // 1. Crackling Stone-Ringed Campfire + Wooden Cooking Tripod & Hanging Iron Pot
    painter.cylinderM(wx, wz, y, y + 0.32, 0.92, 0.84, (vx, vy, vz) => TUDOR_STONE_BASE[hash3i(vx, vy, vz) & 3]);
    painter.cylinderM(wx, wz, y + 0.12, y + 0.40, 0.56, 0.56, 0x271911);
    painter.ellipsoidM(wx, y + 0.48, wz, 0.44, 0.34, 0.44, (vx, vy) => ((vx + vy) & 1 ? 0xff5a14 : 0xfbbf24), MAT_EMISSIVE);
    for (let k = 0; k < 3; k++) {
      const ang = (k / 3) * Math.PI * 2 + 0.4;
      painter.lineM(wx + Math.cos(ang) * 1.02, y, wz + Math.sin(ang) * 1.02, wx, y + 1.55, wz, 0.09, DARK_OAK_TIMBER);
    }
    painter.cylinderM(wx, wz, y + 0.72, y + 1.06, 0.28, 0.32, 0x27272a, MAT_METAL);

    // 2. Two Split-Log Benches & Stacked Firewood Pile (篝火原木坐凳)
    painter.lineM(wx - 1.55, y + 0.26, wz + 1.75, wx + 1.55, y + 0.26, wz + 1.75, 0.26, DARK_OAK_TIMBER);
    painter.boxM(wx - 1.25, y, wz + 1.55, wx - 0.95, y + 0.25, wz + 1.95, WEATHERED_TIMBER);
    painter.boxM(wx + 0.95, y, wz + 1.55, wx + 1.25, y + 0.25, wz + 1.95, WEATHERED_TIMBER);

    painter.lineM(wx + 1.85, y + 0.26, wz - 1.35, wx + 1.85, y + 0.26, wz + 1.05, 0.26, DARK_OAK_TIMBER);
    // Firewood stack & travel crate
    painter.boxM(wx + 1.45, y, wz + 1.45, wx + 2.35, y + 0.55, wz + 2.15, WARM_OAK_PLANK);

    // 3. Stepped Dual-Pitched A-Frame Canvas Tent (双坡布帐篷)
    const tx = wx - 2.65;
    const tz = wz - 1.45;
    const isRanger = st.kind === 'ranger_campsite';
    const tentCanvasFn = (vx, vy, vz) => {
      const stripe = ((vx + vz) >> 1) & 1;
      if (isRanger) return stripe ? 0x5c6b47 : 0x4b5839;
      return stripe ? 0xdfd3be : 0xc9baa0;
    };
    const tentHalfW = 1.55;
    const tentHalfL = 1.95;
    for (let x = -tentHalfW; x <= tentHalfW - 0.20; x += 0.25) {
      const dx = Math.abs(x + 0.125);
      const ry = y + 0.18 + Math.max(0, (1.0 - dx / tentHalfW) * 1.82);
      painter.boxM(tx + x, y, tz - tentHalfL, tx + x + 0.25, ry, tz + tentHalfL, tentCanvasFn);
    }
    // Carve cozy tent interior, add dark-oak ridgepole/uprights, bedroll & lantern
    painter.carveM(tx - 1.08, y + 0.15, tz - tentHalfL + 0.35, tx + 1.08, y + 1.38, tz + tentHalfL + 0.15);
    painter.boxM(tx - 0.12, y, tz - tentHalfL - 0.08, tx + 0.12, y + 2.12, tz - tentHalfL + 0.16, DARK_OAK_TIMBER);
    painter.boxM(tx - 0.12, y, tz + tentHalfL - 0.16, tx + 0.12, y + 2.12, tz + tentHalfL + 0.08, DARK_OAK_TIMBER);
    painter.boxM(tx - 0.13, y + 1.92, tz - tentHalfL - 0.15, tx + 0.13, y + 2.15, tz + tentHalfL + 0.15, DARK_OAK_TIMBER);
    painter.boxM(tx - 0.72, y + 0.15, tz - 1.15, tx + 0.25, y + 0.38, tz + 1.05, 0x9f1239);
    painter.boxM(tx - 0.68, y + 0.38, tz - 1.10, tx + 0.20, y + 0.52, tz - 0.62, 0xf5ebd6);
    painter.boxM(tx + 0.22, y + 1.45, tz + tentHalfL - 0.05, tx + 0.48, y + 1.78, tz + tentHalfL + 0.22, 0xffb347, MAT_EMISSIVE);

    // 4. Landmark Variant Accent (Wayside Stone Shrine / Ancient Rune Watchstone / Bandit Weapon Rack)
    if (st.kind === 'wayside_shrine') {
      const sx = wx + 0.4;
      const sz = wz - 3.1;
      painter.boxM(sx - 0.75, y, sz - 0.65, sx + 0.75, y + 0.55, sz + 0.65, 0x786f62);
      painter.boxM(sx - 0.52, y + 0.55, sz - 0.45, sx + 0.52, y + 2.15, sz + 0.45, 0x9c9282);
      painter.carveM(sx - 0.28, y + 1.05, sz - 0.15, sx + 0.28, y + 1.85, sz + 0.55);
      painter.boxM(sx - 0.20, y + 1.15, sz + 0.05, sx + 0.20, y + 1.68, sz + 0.35, 0x38bdf8, MAT_EMISSIVE);
      for (let x = -0.85; x <= 0.65; x += 0.25) {
        const ry = y + 2.12 + (1.0 - Math.abs(x + 0.125) / 0.88) * 0.62;
        painter.boxM(sx + x, ry, sz - 0.65, sx + x + 0.25, ry + 0.24, sz + 0.65, (vx, vy, vz) => this._sampleDarkSlateShingle(vx, vy, vz, 31));
      }
    } else if (st.kind === 'ruined_watchstone') {
      const rx = wx + 0.6;
      const rz = wz - 3.2;
      painter.boxM(rx - 0.65, y, rz - 0.48, rx + 0.65, y + 3.45, rz + 0.48, (vx, vy, vz) =>
        (hash3i(vx, vy, vz) % 4 === 0 ? 0x556932 : TUDOR_STONE_BASE[hash3i(vx >> 1, vy, vz >> 1) & 3])
      );
      painter.boxM(rx - 0.16, y + 1.35, rz + 0.42, rx + 0.16, y + 2.55, rz + 0.56, 0x38bdf8, MAT_EMISSIVE);
    } else if (st.kind === 'bandit_campfire') {
      painter.lineM(wx + 0.4, y, wz - 2.8, wx + 1.6, y + 1.5, wz - 2.8, 0.12, DARK_OAK_TIMBER);
      painter.lineM(wx + 1.6, y, wz - 2.8, wx + 0.4, y + 1.5, wz - 2.8, 0.12, DARK_OAK_TIMBER);
      painter.cylinderM(wx + 1.0, wz - 2.65, y + 0.45, y + 1.25, 0.42, 0.42, 0x991b1b);
    }
  }

  /* ------------------------------------------------------------------------
   * Pass 4: Animated Turquoise River, Twin Cascading Waterfalls & Mill Flume
   * ---------------------------------------------------------------------- */

  _buildWaterMesh(cx, cz, samples, GRID) {
    return this._buildChunkWaterAndWaterfallMesh(cx, cz, samples, GRID);
  }

  _buildChunkWaterAndWaterfallLayerData(cx, cz, samples, GRID) {
    const positions = [];
    const normals = [];
    const uvs = [];
    const waterDepths = [];
    const indices = [];
    let flowDir;

    const minWx = cx * CHUNK_SIZE_M;
    const maxWx = minWx + CHUNK_SIZE_M;
    const minWz = cz * CHUNK_SIZE_M;
    const maxWz = minWz + CHUNK_SIZE_M;

    const isTyped = Boolean(samples.isTypedGrid);
    const sHeights = isTyped ? samples.heights : null;
    const sWaterYs = isTyped ? samples.waterYs : null;
    const sFlags = isTyped ? samples.flags : null;

    const isInsideGorgeWaterfallCutout = (wx, wz) => {
      if (wz >= -22.58 && wz <= -20.32) {
        const rcx = Math.sin(wz * 0.055) * 1.25;
        if (Math.abs(wx - rcx) <= 4.05) return true;
      }
      if (wz >= -12.82 && wz <= -10.08) {
        const rcx = Math.sin(wz * 0.055) * 1.25;
        if (Math.abs(wx - rcx) <= 4.35) return true;
      }
      return false;
    };

    const resolveLevelPoolWaterY = (wx, wz, rawWaterY) => {
      if (Math.abs(wx) < 6.5) {
        if (wz >= -23.25 && wz <= -22.40) return 9.20;
        if (wz >= -20.55 && wz <= -19.35) return 5.60;
        if (wz >= -13.40 && wz <= -12.65) return 5.60;
        if (wz >= -10.30 && wz <= -9.10) return 2.00;
      }
      return rawWaterY;
    };

    // -----------------------------------------------------------------------
    // A. 0.5m Finely Subdivided Horizontal River & Lake Mesh with `aWaterDepth`
    // -----------------------------------------------------------------------
    const CELLS = 32; // 32 x 32 cells @ 0.5m = 16m x 16m chunk
    const VERTS = 33; // 33 x 33 shared vertex lattice
    const activeCells = new Uint8Array(CELLS * CELLS);
    const rowMinGx = new Int16Array(VERTS).fill(999);
    const rowMaxGx = new Int16Array(VERTS).fill(-999);
    let anyRiverCell = false;

    for (let czCell = 0; czCell < CELLS; czCell++) {
      const lz0 = czCell * 2;
      const wzMid = minWz + (czCell + 0.5) * 0.5;

      for (let cxCell = 0; cxCell < CELLS; cxCell++) {
        const lx0 = cxCell * 2;
        const wxMid = minWx + (cxCell + 0.5) * 0.5;
        if (isInsideGorgeWaterfallCutout(wxMid, wzMid)) continue;

        let wetAny = false;
        for (let dz = 0; dz <= 1 && !wetAny; dz++) {
          const rOff = (lz0 + dz + 1) * GRID;
          for (let dx = 0; dx <= 1; dx++) {
            const k = rOff + (lx0 + dx + 1);
            const lavaColIdx = ((lz0 + dz) << 6) + (lx0 + dx);
            if (SCRATCH_LAVA_MASK_64[lavaColIdx] !== 0) continue;
            const wet = isTyped
              ? ((sFlags[k] & 3) !== 0)
              : Boolean((samples[k].isWater || samples[k].isWaterfall) && !samples[k].isLava);
            if (wet) {
              wetAny = true;
              break;
            }
          }
        }

        if (wetAny) {
          activeCells[czCell * CELLS + cxCell] = 1;
          anyRiverCell = true;
          if (cxCell < rowMinGx[czCell]) rowMinGx[czCell] = cxCell;
          if (cxCell + 1 > rowMaxGx[czCell]) rowMaxGx[czCell] = cxCell + 1;
          if (cxCell < rowMinGx[czCell + 1]) rowMinGx[czCell + 1] = cxCell;
          if (cxCell + 1 > rowMaxGx[czCell + 1]) rowMaxGx[czCell + 1] = cxCell + 1;
        }
      }
    }

    if (anyRiverCell) {
      const vertIndexMap = new Int32Array(VERTS * VERTS).fill(-1);
      const vertYGrid = new Float32Array(VERTS * VERTS);
      const vertDepthGrid = new Float32Array(VERTS * VERTS);
      const vertNeeded = new Uint8Array(VERTS * VERTS);
      const stream = samples.wonder?.waterVertex ? new Array(VERTS * VERTS) : null;

      for (let czCell = 0; czCell < CELLS; czCell++) {
        for (let cxCell = 0; cxCell < CELLS; cxCell++) {
          if (!activeCells[czCell * CELLS + cxCell]) continue;
          vertNeeded[czCell * VERTS + cxCell] = 1;
          vertNeeded[czCell * VERTS + (cxCell + 1)] = 1;
          vertNeeded[(czCell + 1) * VERTS + cxCell] = 1;
          vertNeeded[(czCell + 1) * VERTS + (cxCell + 1)] = 1;
        }
      }

      for (let gz = 0; gz < VERTS; gz++) {
        const iz0 = gz * 2;
        const iz1 = Math.min(GRID - 1, iz0 + 1);
        const wz = minWz + gz * 0.5;

        for (let gx = 0; gx < VERTS; gx++) {
          const vSlot = gz * VERTS + gx;
          if (!vertNeeded[vSlot]) continue;

          const ix0 = gx * 2;
          const ix1 = Math.min(GRID - 1, ix0 + 1);
          const wx = minWx + gx * 0.5;

          const k00 = iz0 * GRID + ix0;
          const k10 = iz0 * GRID + ix1;
          const k01 = iz1 * GRID + ix0;
          const k11 = iz1 * GRID + ix1;

          let sumGround = 0.0;
          let sumWetWaterY = 0.0;
          let wetCount = 0;
          let fallbackWaterY = WATER_LEVEL_Y;

          const ks = [k00, k10, k01, k11];
          for (let q = 0; q < 4; q++) {
            const kk = ks[q];
            const gh = isTyped ? sHeights[kk] : samples[kk].height;
            const wy = isTyped ? sWaterYs[kk] : samples[kk].waterY;
            const isW = isTyped
              ? ((sFlags[kk] & 3) !== 0)
              : Boolean(samples[kk].isWater || samples[kk].isWaterfall);
            sumGround += gh;
            fallbackWaterY = wy;
            if (isW) {
              sumWetWaterY += wy;
              wetCount++;
            }
          }

          const avgGround = sumGround * 0.25;
          const rawWaterY = wetCount > 0 ? (sumWetWaterY / wetCount) : fallbackWaterY;
          const route = samples.wonder?.waterVertex?.(wx, wz);
          if (route) {
            stream[vSlot] = route;
            flowDir = samples.wonder.plan.features.axisXZ;
          }
          const waterY = route?.y ?? resolveLevelPoolWaterY(wx, wz, rawWaterY);
          // True physical water depth per vertex: max(0.05, waterY - groundHeight)
          const realDepth = Math.max(0.05, waterY - avgGround);

          vertYGrid[vSlot] = waterY;
          vertDepthGrid[vSlot] = realDepth;
        }
      }

      for (let gz = 0; gz < VERTS; gz++) {
        const minG = rowMinGx[gz] < 900 ? rowMinGx[gz] : 0;
        const maxG = rowMaxGx[gz] > -900 ? rowMaxGx[gz] : CELLS;
        const spanG = Math.max(2, maxG - minG);
        const localZ = gz * 0.5;
        const wz = minWz + localZ;
        // V >= 9.5 is reserved for the dedicated parabolic waterfall shader.
        // The gorge is a graded mesh. Its true normals identify each plunge.
        const flowV = samples.wonder ? 0 : wz * 0.125;

        for (let gx = 0; gx < VERTS; gx++) {
          const vSlot = gz * VERTS + gx;
          if (!vertNeeded[vSlot]) continue;

          const localX = gx * 0.5;
          const yC = vertYGrid[vSlot];
          const yL = (gx > 0 && vertNeeded[vSlot - 1]) ? vertYGrid[vSlot - 1] : yC;
          const yR = (gx < CELLS && vertNeeded[vSlot + 1]) ? vertYGrid[vSlot + 1] : yC;
          const yN = (gz > 0 && vertNeeded[vSlot - VERTS]) ? vertYGrid[vSlot - VERTS] : yC;
          const yS = (gz < CELLS && vertNeeded[vSlot + VERTS]) ? vertYGrid[vSlot + VERTS] : yC;

          const route = stream?.[vSlot];
          const dYdx = route?.dYdx ?? (yR - yL) / ((gx > 0 && gx < CELLS) ? 1.0 : 0.5);
          const dYdz = route?.dYdz ?? (yS - yN) / ((gz > 0 && gz < CELLS) ? 1.0 : 0.5);
          const nLen = Math.hypot(-dYdx, 1.0, -dYdz) || 1.0;

          const uCoord = clamp((gx - minG) / spanG, 0.01, 0.99);
          const newIdx = positions.length / 3;
          positions.push(localX, yC, localZ);
          normals.push(-dYdx / nLen, 1.0 / nLen, -dYdz / nLen);
          uvs.push(route?.u ?? uCoord, route?.v ?? flowV);
          waterDepths.push(vertDepthGrid[vSlot]);
          vertIndexMap[vSlot] = newIdx;
        }
      }

      for (let czCell = 0; czCell < CELLS; czCell++) {
        for (let cxCell = 0; cxCell < CELLS; cxCell++) {
          if (!activeCells[czCell * CELLS + cxCell]) continue;
          const i00 = vertIndexMap[czCell * VERTS + cxCell];
          const i10 = vertIndexMap[czCell * VERTS + (cxCell + 1)];
          const i11 = vertIndexMap[(czCell + 1) * VERTS + (cxCell + 1)];
          const i01 = vertIndexMap[(czCell + 1) * VERTS + cxCell];
          indices.push(i00, i01, i11, i00, i11, i10);
        }
      }
    }

    // -----------------------------------------------------------------------
    // B. 28 x 22 High-Subdivision Parabolic Rounded-Weir 3D Waterfall Meshes
    // -----------------------------------------------------------------------
    const gorgeWaterfalls = [
      {
        zStart: -22.68,
        zEnd: -19.82,
        yTop: 9.20,
        yBot: 5.604,
        baseHalfW: 3.34,
        nu: 28,
        nv: 22,
        phaseA: 0.45,
        phaseB: 1.75,
        phaseC: 2.90,
      },
      {
        zStart: -12.92,
        zEnd: -9.52,
        yTop: 5.60,
        yBot: 2.004,
        baseHalfW: 3.58,
        nu: 28,
        nv: 22,
        phaseA: 1.15,
        phaseB: 2.35,
        phaseC: 0.65,
      },
    ];

    for (let wIdx = 0; wIdx < gorgeWaterfalls.length; wIdx++) {
      const wf = gorgeWaterfalls[wIdx];
      if (maxWx < -5.8 || minWx > 5.8 || maxWz < wf.zStart - 0.6 || minWz > wf.zEnd + 0.6) continue;
      this._appendParabolicWaterfallSurface(
        wf,
        minWx,
        maxWx,
        minWz,
        maxWz,
        positions,
        normals,
        uvs,
        waterDepths,
        indices
      );
    }

    // -----------------------------------------------------------------------
    // C. Mill Aqueduct Timber Flume Channel & Parabolic Waterwheel Cascade
    // -----------------------------------------------------------------------
    if (maxWx >= -7.1 && minWx <= -5.5 && maxWz >= -15.3 && minWz <= -3.7) {
      this._appendMillFlumeParabolicStream(
        minWx,
        maxWx,
        minWz,
        maxWz,
        positions,
        normals,
        uvs,
        waterDepths,
        indices
      );
    }

    if (positions.length === 0) return null;

    const posF32 = new Float32Array(positions.length);
    let bMinX = Infinity, bMinY = Infinity, bMinZ = Infinity;
    let bMaxX = -Infinity, bMaxY = -Infinity, bMaxZ = -Infinity;
    for (let i = 0; i < positions.length; i += 3) {
      const px = normalizeZero(positions[i]);
      const py = normalizeZero(positions[i + 1]);
      const pz = normalizeZero(positions[i + 2]);
      posF32[i] = px;
      posF32[i + 1] = py;
      posF32[i + 2] = pz;
      if (px < bMinX) bMinX = px;
      if (py < bMinY) bMinY = py;
      if (pz < bMinZ) bMinZ = pz;
      if (px > bMaxX) bMaxX = px;
      if (py > bMaxY) bMaxY = py;
      if (pz > bMaxZ) bMaxZ = pz;
    }
    const nrmF32 = new Float32Array(normals.length);
    for (let i = 0; i < normals.length; i++) nrmF32[i] = normalizeZero(normals[i]);
    const uvF32 = new Float32Array(uvs.length);
    for (let i = 0; i < uvs.length; i++) uvF32[i] = normalizeZero(uvs[i]);
    const depthF32 = new Float32Array(waterDepths.length);
    for (let i = 0; i < waterDepths.length; i++) depthF32[i] = normalizeZero(waterDepths[i]);
    const idxU32 = new Uint32Array(indices);
    const bounds = new Float32Array([
      normalizeZero(bMinX),
      normalizeZero(bMinY),
      normalizeZero(bMinZ),
      normalizeZero(bMaxX),
      normalizeZero(bMaxY),
      normalizeZero(bMaxZ),
    ]);

    return {
      positions: posF32,
      normals: nrmF32,
      uvs: uvF32,
      waterDepths: depthF32,
      indices: idxU32,
      ...(flowDir && { flowDir }),
      bounds,
    };
  }

  _buildChunkWaterAndWaterfallMesh(cx, cz, samples, GRID) {
    const layer = this._buildChunkWaterAndWaterfallLayerData(cx, cz, samples, GRID);
    if (!layer) return null;

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(layer.positions, 3));
    geom.setAttribute('normal', new THREE.BufferAttribute(layer.normals, 3));
    geom.setAttribute('uv', new THREE.BufferAttribute(layer.uvs, 2));
    geom.setAttribute('aWaterDepth', new THREE.BufferAttribute(layer.waterDepths, 1));
    if (layer.positions.length / 3 <= 65535) {
      geom.setIndex(new THREE.BufferAttribute(new Uint16Array(layer.indices), 1));
    } else {
      geom.setIndex(new THREE.BufferAttribute(layer.indices, 1));
    }
    geom.computeBoundingSphere();

    let material = this.waterMaterial;
    if (layer.flowDir && material?.uniforms?.uFlowDir) {
      material = material.clone();
      // Time, weather, ripples and lighting stay live across the whole world.
      material.uniforms = { ...this.waterMaterial.uniforms, uFlowDir: { value: new THREE.Vector2(...layer.flowDir) } };
    }
    const waterMesh = new THREE.Mesh(geom, material);
    waterMesh.name = 'chunk_water_and_waterfalls';
    waterMesh.renderOrder = 2;
    return waterMesh;
  }

  /**
   * Generates a 28 x 22 high-subdivision 3D parabolic curved waterfall sheet:
   *   - Smooth convex circular-arc weir rollover with boulder-split crest undulations (zero ruler-straight top bar)
   *   - Mid-curtain rock outcrop bulges & natural waist contraction/flare
   *   - Monotone C1 asymptotic concave plunge apron (zero 90-degree bottom fold crease)
   */
  _appendParabolicWaterfallSurface(
    wf,
    minWx,
    maxWx,
    minWz,
    maxWz,
    positions,
    normals,
    uvs,
    waterDepths,
    indices
  ) {
    const NU = wf.nu || 28;
    const NV = wf.nv || 22;
    const cols = NU + 1;
    const rows = NV + 1;
    const totalPts = cols * rows;

    const gridX = new Float32Array(totalPts);
    const gridY = new Float32Array(totalPts);
    const gridZ = new Float32Array(totalPts);
    const gridNx = new Float32Array(totalPts);
    const gridNy = new Float32Array(totalPts);
    const gridNz = new Float32Array(totalPts);

    const dropH = wf.yTop - wf.yBot;
    const zSpan = wf.zEnd - wf.zStart;
    // Strict C1 monotone inflection slope at v = 0.68 (m0 = 0.7139 < 3 * 0.26 = 0.78 -> zero overshoot!)
    const sInf = 0.68;
    const fInf = 0.74;
    const m0 = (fInf * 2.05 / sInf) * (1.0 - sInf);

    for (let iv = 0; iv <= NV; iv++) {
      const v = iv / NV;

      let dropFrac;
      if (v <= sInf) {
        dropFrac = fInf * Math.pow(v / sInf, 2.05);
      } else {
        const w = (v - sInf) / (1.0 - sInf);
        const w2 = w * w;
        const w3 = w2 * w;
        dropFrac = fInf * (2.0 * w3 - 3.0 * w2 + 1.0) + m0 * (w3 - 2.0 * w2 + w) + (-2.0 * w3 + 3.0 * w2);
      }

      const zProgress =
        0.12 * smoothstep01(0.0, 0.20, v) +
        0.52 * Math.pow(v, 1.08) +
        0.36 * smoothstep01(0.62, 1.0, v);
      const rollEnv = smoothstep01(0.0, 0.20, v) * (1.0 - 0.58 * smoothstep01(0.76, 1.0, v));
      const crestWaveEnv = Math.sin(Math.min(1.0, v / 0.44) * Math.PI);
      const bulgeEnv = Math.sin(v * Math.PI);
      const widthScale =
        1.0 -
        0.068 * Math.sin(Math.min(1.0, v / 0.76) * Math.PI) +
        0.096 * smoothstep01(0.66, 1.0, v);

      for (let iu = 0; iu <= NU; iu++) {
        const u = iu / NU;
        const edgeEnv = Math.sin(u * Math.PI);

        // Multi-harmonic boulder-split crest & horseshoe crescent brink curve
        const rockSplit =
          0.50 * Math.sin(u * Math.PI * 3.0 + wf.phaseA) +
          0.32 * Math.cos(u * Math.PI * 5.0 + wf.phaseB) +
          0.18 * Math.sin(u * Math.PI * 7.0 + wf.phaseC);
        const brinkZOffset = (-0.30 * edgeEnv + 0.19 * rockSplit * edgeEnv) * rollEnv;
        const crestYWave = 0.092 * rockSplit * edgeEnv * crestWaveEnv;

        // Mid-curtain submerged rock cascade bulges & vertical stream fluting
        const du1 = (u - 0.33) / 0.16;
        const dv1 = (v - 0.43) / 0.14;
        const b1 = Math.exp(-(du1 * du1 + dv1 * dv1));
        const du2 = (u - 0.69) / 0.15;
        const dv2 = (v - 0.58) / 0.15;
        const b2 = Math.exp(-(du2 * du2 + dv2 * dv2));
        const chuteFlute = Math.sin(u * Math.PI * 4.0 + wf.phaseB) * 0.052 * edgeEnv * bulgeEnv;

        const wz = wf.zStart + zSpan * zProgress + brinkZOffset + (b1 * 0.24 + b2 * 0.21) * bulgeEnv + chuteFlute;
        let wy = wf.yTop - dropH * dropFrac + crestYWave + (b1 * 0.105 + b2 * 0.088) * bulgeEnv;
        if (wy < wf.yBot) wy = wf.yBot;

        const riverCx = Math.sin(wz * 0.055) * 1.25;
        const edgeWave = 0.075 * Math.sin(v * Math.PI * 2.5 + wf.phaseC) * (1.0 - edgeEnv) * bulgeEnv;
        const halfW = wf.baseHalfW * widthScale + edgeWave;
        const wx = riverCx + (u - 0.5) * 2.0 * halfW;

        const idx = iv * cols + iu;
        gridX[idx] = wx;
        gridY[idx] = wy;
        gridZ[idx] = wz;
      }
    }

    // Smooth central-difference 3D surface normals (C1 tangent continuity with horizontal pools at iv=0 & iv=NV)
    for (let iv = 0; iv <= NV; iv++) {
      for (let iu = 0; iu <= NU; iu++) {
        const idx = iv * cols + iu;
        if (iv === 0 || iv === NV) {
          gridNx[idx] = 0.0;
          gridNy[idx] = 1.0;
          gridNz[idx] = 0.0;
          continue;
        }
        const iuL = Math.max(0, iu - 1);
        const iuR = Math.min(NU, iu + 1);
        const ivU = Math.max(0, iv - 1);
        const ivD = Math.min(NV, iv + 1);

        const idxL = iv * cols + iuL;
        const idxR = iv * cols + iuR;
        const idxU = ivU * cols + iu;
        const idxD = ivD * cols + iu;

        const ux = gridX[idxR] - gridX[idxL];
        const uy = gridY[idxR] - gridY[idxL];
        const uz = gridZ[idxR] - gridZ[idxL];

        const vx = gridX[idxD] - gridX[idxU];
        const vy = gridY[idxD] - gridY[idxU];
        const vz = gridZ[idxD] - gridZ[idxU];

        // Outward normal = cross(dP/dv, dP/du) -> points (+Y, +Z)
        let nx = vy * uz - vz * uy;
        let ny = vz * ux - vx * uz;
        let nz = vx * uy - vy * ux;
        const len = Math.hypot(nx, ny, nz) || 1.0;
        nx /= len;
        ny /= len;
        nz /= len;
        if (ny < 0 && nz < 0) {
          nx = -nx;
          ny = -ny;
          nz = -nz;
        }
        gridNx[idx] = nx;
        gridNy[idx] = ny;
        gridNz[idx] = nz;
      }
    }

    // Clip quads cleanly by quad midpoint so multi-chunk boundaries are 100% watertight with zero duplicates
    const localVertMap = new Int32Array(totalPts).fill(-1);
    const getOrEmitVertex = (iu, iv) => {
      const gIdx = iv * cols + iu;
      let vIdx = localVertMap[gIdx];
      if (vIdx !== -1) return vIdx;
      const u = clamp(iu / NU, 0.01, 0.99);
      const v = iv / NV;
      vIdx = positions.length / 3;
      positions.push(gridX[gIdx] - minWx, gridY[gIdx], gridZ[gIdx] - minWz);
      normals.push(gridNx[gIdx], gridNy[gIdx], gridNz[gIdx]);
      // Encode vUv.y in [10.0 .. 11.0] so fragment shader seamlessly tracks curved weir -> curtain -> plunge apron
      uvs.push(u, 10.0 + v);
      waterDepths.push(1.15);
      localVertMap[gIdx] = vIdx;
      return vIdx;
    };

    for (let iv = 0; iv < NV; iv++) {
      for (let iu = 0; iu < NU; iu++) {
        const i00 = iv * cols + iu;
        const i10 = i00 + 1;
        const i01 = (iv + 1) * cols + iu;
        const i11 = i01 + 1;
        const mx = (gridX[i00] + gridX[i10] + gridX[i01] + gridX[i11]) * 0.25;
        const mz = (gridZ[i00] + gridZ[i10] + gridZ[i01] + gridZ[i11]) * 0.25;
        if (mx < minWx || mx >= maxWx || mz < minWz || mz >= maxWz) continue;

        const v00 = getOrEmitVertex(iu, iv);
        const v10 = getOrEmitVertex(iu + 1, iv);
        const v11 = getOrEmitVertex(iu + 1, iv + 1);
        const v01 = getOrEmitVertex(iu, iv + 1);
        indices.push(v00, v01, v11, v00, v11, v10);
      }
    }
  }

  _appendMillFlumeParabolicStream(
    minWx,
    maxWx,
    minWz,
    maxWz,
    positions,
    normals,
    uvs,
    waterDepths,
    indices
  ) {
    // 1. Subdivided 0.5m horizontal wooden flume stream (z = -15.05 .. -6.05 at Y = 8.03m)
    const fx0 = -6.72;
    const fx1 = -5.88;
    const zFlume0 = Math.max(-15.05, minWz);
    const zFlume1 = Math.min(-6.05, maxWz);
    if (-6.3 >= minWx && -6.3 < maxWx && zFlume1 > zFlume0 + 0.05) {
      const stepsZ = Math.max(2, Math.round((zFlume1 - zFlume0) / 0.5));
      for (let s = 0; s < stepsZ; s++) {
        const za = zFlume0 + ((zFlume1 - zFlume0) * s) / stepsZ;
        const zb = zFlume0 + ((zFlume1 - zFlume0) * (s + 1)) / stepsZ;
        const base = positions.length / 3;
        positions.push(
          fx0 - minWx, 8.03, za - minWz,
          fx1 - minWx, 8.03, za - minWz,
          fx1 - minWx, 8.03, zb - minWz,
          fx0 - minWx, 8.03, zb - minWz
        );
        for (let k = 0; k < 4; k++) {
          normals.push(0, 1, 0);
          waterDepths.push(0.28);
        }
        uvs.push(0.10, za * 0.25, 0.90, za * 0.25, 0.90, zb * 0.25, 0.10, zb * 0.25);
        indices.push(base, base + 3, base + 2, base, base + 2, base + 1);
      }
    }

    // 2. Smooth 8 x 14 parabolic waterwheel chute cascade (z = -6.08 -> -3.88, Y = 8.03 -> 2.005m)
    const NU = 8;
    const NV = 14;
    const cols = NU + 1;
    const totalPts = cols * (NV + 1);
    const gx = new Float32Array(totalPts);
    const gy = new Float32Array(totalPts);
    const gz = new Float32Array(totalPts);
    const gnx = new Float32Array(totalPts);
    const gny = new Float32Array(totalPts);
    const gnz = new Float32Array(totalPts);

    const yTop = 8.03;
    const yBot = 2.005;
    const zStart = -6.08;
    const zEnd = -3.88;
    const sInf = 0.70;
    const fInf = 0.75;
    const m0 = (fInf * 2.05 / sInf) * (1.0 - sInf);

    for (let iv = 0; iv <= NV; iv++) {
      const v = iv / NV;
      let dropFrac;
      if (v <= sInf) {
        dropFrac = fInf * Math.pow(v / sInf, 2.05);
      } else {
        const w = (v - sInf) / (1.0 - sInf);
        const w2 = w * w;
        const w3 = w2 * w;
        dropFrac = fInf * (2.0 * w3 - 3.0 * w2 + 1.0) + m0 * (w3 - 2.0 * w2 + w) + (-2.0 * w3 + 3.0 * w2);
      }
      const zProg = 0.14 * smoothstep01(0.0, 0.22, v) + 0.54 * Math.pow(v, 1.06) + 0.32 * smoothstep01(0.66, 1.0, v);
      const halfW = 0.42 * (1.0 + 0.32 * smoothstep01(0.55, 1.0, v));
      for (let iu = 0; iu <= NU; iu++) {
        const u = iu / NU;
        const idx = iv * cols + iu;
        gx[idx] = -6.30 + (u - 0.5) * 2.0 * halfW;
        gy[idx] = Math.max(yBot, yTop - (yTop - yBot) * dropFrac);
        gz[idx] = zStart + (zEnd - zStart) * zProg - 0.06 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI);
      }
    }

    for (let iv = 0; iv <= NV; iv++) {
      for (let iu = 0; iu <= NU; iu++) {
        const idx = iv * cols + iu;
        if (iv === 0 || iv === NV) {
          gnx[idx] = 0; gny[idx] = 1; gnz[idx] = 0;
          continue;
        }
        const idxU = Math.max(0, iv - 1) * cols + iu;
        const idxD = Math.min(NV, iv + 1) * cols + iu;
        const dz = gz[idxD] - gz[idxU];
        const dy = gy[idxD] - gy[idxU];
        const len = Math.hypot(dz, -dy) || 1.0;
        gnx[idx] = 0;
        gny[idx] = dz / len;
        gnz[idx] = -dy / len;
      }
    }

    const vMap = new Int32Array(totalPts).fill(-1);
    const emitV = (iu, iv) => {
      const gIdx = iv * cols + iu;
      if (vMap[gIdx] !== -1) return vMap[gIdx];
      const vi = positions.length / 3;
      positions.push(gx[gIdx] - minWx, gy[gIdx], gz[gIdx] - minWz);
      normals.push(gnx[gIdx], gny[gIdx], gnz[gIdx]);
      uvs.push(clamp(iu / NU, 0.02, 0.98), 10.0 + iv / NV);
      waterDepths.push(0.55);
      vMap[gIdx] = vi;
      return vi;
    };

    for (let iv = 0; iv < NV; iv++) {
      for (let iu = 0; iu < NU; iu++) {
        const i00 = iv * cols + iu;
        const mx = (gx[i00] + gx[i00 + 1]) * 0.5;
        const mz = (gz[i00] + gz[i00 + cols]) * 0.5;
        if (mx < minWx || mx >= maxWx || mz < minWz || mz >= maxWz) continue;
        const v00 = emitV(iu, iv);
        const v10 = emitV(iu + 1, iv);
        const v11 = emitV(iu + 1, iv + 1);
        const v01 = emitV(iu, iv + 1);
        indices.push(v00, v01, v11, v00, v11, v10);
      }
    }
  }

  _updateAnimatedProps(dt, elapsed) {
    for (let i = 0; i < this.animatedProps.length; i++) {
      const p = this.animatedProps[i];
      if (!p.object) continue;
      if (p.type === 'waterwheel') {
        p.object.rotation.x += dt * (p.speed || 1.18);
      } else if (p.type === 'flicker_light') {
        const wave =
          Math.sin(elapsed * 7.3 + p.phase) * 0.14 +
          Math.sin(elapsed * 17.9 + p.phase * 2.1) * 0.07;
        p.object.intensity = Math.max(0.4, p.baseIntensity * (1.0 + wave));
      } else if (p.type === 'splash_mist' && p.puffs) {
        for (let k = 0; k < p.puffs.length; k++) {
          const pf = p.puffs[k];
          const cycle = (elapsed * pf.speed + pf.phase) % 1.0;
          const arc = Math.sin(cycle * Math.PI);
          pf.mesh.position.x = pf.baseX + Math.sin(elapsed * 1.9 + k) * 0.10;
          pf.mesh.position.y = 0.02 + arc * pf.maxRise;
          pf.mesh.position.z = pf.baseZ + cycle * 0.18;
          const sc = 0.42 + arc * 0.96 + cycle * 0.22;
          pf.mesh.scale.set(
            sc * (pf.stretchX || 1.35),
            sc * (pf.squashY || 0.52),
            sc * (pf.stretchZ || 0.92)
          );
          pf.mesh.rotation.y = elapsed * 0.65 + k * 0.7;
        }
      } else if (p.type === 'chimney_smoke' && p.puffs) {
        for (let k = 0; k < p.puffs.length; k++) {
          const pf = p.puffs[k];
          const cycle = (elapsed * pf.speed + pf.phase) % 1.0;
          const fadeBell = Math.sin(cycle * Math.PI);
          pf.mesh.position.y = cycle * pf.riseHeight;
          pf.mesh.position.x = cycle * 0.85 + Math.sin(elapsed * 1.3 + pf.swaySeed) * 0.16 * cycle;
          pf.mesh.position.z = cycle * 0.45 + Math.cos(elapsed * 1.1 + pf.swaySeed) * 0.14 * cycle;
          const sc = 0.55 + fadeBell * 0.95 + cycle * 0.25;
          pf.mesh.scale.set(sc, sc * 0.82, sc);
          pf.mesh.rotation.y = elapsed * 0.45 + pf.swaySeed;
        }
      }
    }
  }

  _unloadChunk(key) {
    this.unloadChunk(key);
  }

  unloadChunk(key) {
    if (this.uploadQueue) {
      this.uploadQueue.cancelChunk(key);
    }
    this._pendingUploadMeta.delete(key);
    if (this.workerPool && this._asyncDispatchedKeys.has(key)) {
      this.workerPool.cancelChunk(key);
      this._asyncDispatchedKeys.delete(key);
      this._asyncDispatchMeta.delete(key);
    }
    const rec = this.loadedChunks.get(key);
    if (!rec) return;

    if (this.surfaceRegistry) {
      this.surfaceRegistry.unregisterChunkSurfaces(key);
    }
    if (this.microFoliage && typeof this.microFoliage.removeChunk === 'function') {
      this.microFoliage.removeChunk(key);
    }

    if (this.rootGroup) {
      this.rootGroup.remove(rec.group);
    }
    if (typeof rec._releaseGpuLease === 'function') {
      rec._releaseGpuLease();
      rec._releaseGpuLease = null;
    }
    const disposed = new Set();
    rec.group.traverse((child) => {
      if (
        child.isMesh &&
        child.geometry &&
        !child.userData?.sharedPropGeometry &&
        !child.userData?.leasedGeometry &&
        !disposed.has(child.geometry)
      ) {
        disposed.add(child.geometry);
        child.geometry.dispose();
      }
    });
    for (const d of rec.ownedDisposables) {
      if (d && typeof d.dispose === 'function' && !disposed.has(d)) {
        disposed.add(d);
        d.dispose();
      }
    }

    this.animatedProps = this.animatedProps.filter((p) => p.chunkKey !== key);
    this.loadedChunks.delete(key);
    this._syncFallbackByKey.delete(key);
    this.wonderWorld?.setChunkLoaded(key, false);
  }

  rebuildAll() {
    const prevCoords = [];
    for (const rec of this.loadedChunks.values()) {
      prevCoords.push([rec.cx, rec.cz]);
    }
    for (const key of Array.from(this.loadedChunks.keys())) {
      this.unloadChunk(key);
    }
    if (this.microFoliage) {
      this.microFoliage.clearAll();
    }
    this._treeCellCache.clear();
    if (this._forestDebrisCellCache) this._forestDebrisCellCache.clear();
    for (let i = 0; i < prevCoords.length; i++) {
      this.buildChunkNow(prevCoords[i][0], prevCoords[i][1]);
    }
    return this.loadedChunks.size;
  }

  getLoadedChunkCount() {
    return this.loadedChunks.size;
  }

  getPendingChunkCount() {
    return this.pendingQueue.length;
  }

  getStats() {
    let solidQuads = 0;
    let emissiveQuads = 0;
    for (const rec of this.loadedChunks.values()) {
      solidQuads += rec.stats?.solidQuads || 0;
      emissiveQuads += rec.stats?.emissiveQuads || 0;
    }
    return {
      loadedChunks: this.loadedChunks.size,
      pendingChunks: this.pendingQueue.length + this._asyncDispatchedKeys.size + (this.uploadQueue ? this.uploadQueue.pendingCount : 0),
      animatedProps: this.animatedProps.length,
      solidQuads,
      emissiveQuads,
      streamingEpoch: this.streamingEpoch,
      streaming: this.getStreamingStats(),
      workerPool: this.workerPool ? this.workerPool.getStats() : null,
      uploadQueue: this.uploadQueue ? this.uploadQueue.getStats() : null,
      microFoliage: this.microFoliage ? this.microFoliage.getStats() : null,
    };
  }

  dispose() {
    if (this._disposed) return null;
    this._disposed = true;
    for (const key of Array.from(this.loadedChunks.keys())) {
      this.unloadChunk(key);
    }
    if (this.surfaceRegistry && this._ownsSurfaceRegistry) {
      this.surfaceRegistry.clear();
    }
    if (this.uploadQueue) {
      if (this._ownsUploadQueue) {
        this.uploadQueue.dispose();
      }
      this.uploadQueue = null;
      this._ownsUploadQueue = false;
    }
    let poolDisposePromise = null;
    if (this.workerPool) {
      if (this._ownsWorkerPool) {
        poolDisposePromise = this.workerPool.dispose();
      }
      this.workerPool = null;
      this._ownsWorkerPool = false;
    }
    this.useWorkers = false;
    this._asyncDispatchedKeys.clear();
    this._asyncDispatchMeta.clear();
    this._pendingUploadMeta.clear();
    this._syncFallbackByKey.clear();
    this._microFoliageEmptyCache.clear();
    if (this.microFoliage) {
      if (typeof this.microFoliage.dispose === 'function') {
        this.microFoliage.dispose();
      }
      this.microFoliage = null;
    }
    if (this._sharedSplashGeoms) {
      for (const g of this._sharedSplashGeoms) g.dispose();
      this._sharedSplashGeoms = null;
    }
    if (this._sharedSplashMaterials) {
      for (const m of this._sharedSplashMaterials) m.dispose();
      this._sharedSplashMaterials = null;
    }
    if (this._sharedSmokeGeoms) {
      for (const g of this._sharedSmokeGeoms) g.dispose();
      this._sharedSmokeGeoms = null;
    }
    if (this._sharedStreetLanternGeoms) {
      for (const entry of Object.values(this._sharedStreetLanternGeoms)) {
        if (entry.solidGeom) entry.solidGeom.dispose();
        if (entry.emissiveGeom) entry.emissiveGeom.dispose();
      }
      this._sharedStreetLanternGeoms = null;
    }
    this.pendingQueue.length = 0;
    this.pendingSet.clear();
    this.animatedProps.length = 0;
    if (this.rootGroup && this.rootGroup.parent) {
      this.rootGroup.parent.remove(this.rootGroup);
    }
    return poolDisposePromise;
  }
}

/* ============================================================================
 * 2. CharacterMicroSculptor3D — Articulated 0.085m Micro-Voxel 3D Character Rigs
 * ========================================================================== */

const ARCHETYPE_PRESETS = {
  fighter: {
    skin: 0xe8be9e, hair: 0x4a2e1b, primary: 0x1d4ed8, secondary: 0x9ca3af, trim: 0xf59e0b,
    boots: 0x3e2723, pants: 0x334155, metalTorso: true,
    headgear: 'knight_helm', rightHand: 'broadsword', leftHand: 'heraldic_shield', cape: 0x1e3a8a,
  },
  wizard: {
    skin: 0xf1ccb0, hair: 0xd1d5db, primary: 0x312e81, secondary: 0x4338ca, trim: 0xfbbf24,
    boots: 0x27272a, pants: 0x1e1b4b, beard: 0xe5e7eb,
    headgear: 'wizard_hat', rightHand: 'arcane_staff', leftHand: 'orb', cape: 0x3730a3,
  },
  ranger: {
    skin: 0xe2b492, hair: 0x5c3a21, primary: 0x166534, secondary: 0x78350f, trim: 0xa16207,
    boots: 0x451a03, pants: 0x3f3f46,
    headgear: 'hood', rightHand: 'dagger', leftHand: 'recurve_bow', cape: 0x14532d, quiver: true,
  },
  cleric: {
    skin: 0xe6b89c, hair: 0x92400e, primary: 0xf8fafc, secondary: 0xd4af37, trim: 0xf59e0b,
    boots: 0x44403c, pants: 0x475569, beard: 0xb45309, metalTorso: true,
    headgear: 'circlet', rightHand: 'radiant_mace', leftHand: 'buckler', cape: 0xe2e8f0,
  },
  rogue: {
    skin: 0xdab094, hair: 0x18181b, primary: 0x27272a, secondary: 0x7f1d1d, trim: 0x52525b,
    boots: 0x18181b, pants: 0x1f2937,
    headgear: 'rogue_hood', rightHand: 'dagger', leftHand: 'dagger', cape: 0x18181b,
  },
  warlock: {
    skin: 0xb95c65, hair: 0x18181b, primary: 0x581c87, secondary: 0x18181b, trim: 0xc084fc,
    boots: 0x18181b, pants: 0x27272a, glowingEyes: 0xd946ef,
    headgear: 'tiefling_horns', rightHand: 'eldritch_rod', leftHand: 'eldritch_tome', cape: 0x4c1d95,
  },
  blacksmith: {
    skin: 0xd9a07e, hair: 0x27272a, primary: 0x5c3a21, secondary: 0x78350f, trim: 0x52525b,
    boots: 0x27272a, pants: 0x3f3f46, beard: 0x27272a,
    headgear: 'none', rightHand: 'forge_hammer', leftHand: 'none',
  },
  innkeeper: {
    skin: 0xf0c6a8, hair: 0x7c2d12, primary: 0x9f1239, secondary: 0xfef3c7, trim: 0xd97706,
    boots: 0x451a03, pants: 0x374151,
    headgear: 'none', rightHand: 'ale_mug', leftHand: 'none',
  },
  scholar: {
    skin: 0xedd0b8, hair: 0x6b7280, primary: 0x92400e, secondary: 0x1e3a8a, trim: 0xd97706,
    boots: 0x3e2723, pants: 0x334155,
    headgear: 'circlet', rightHand: 'none', leftHand: 'eldritch_tome',
  },
  apothecary: {
    skin: 0xefd1b8, hair: 0x3f6212, primary: 0x065f46, secondary: 0xd6cbb2, trim: 0x10b981,
    boots: 0x3e2723, pants: 0x1f2937,
    headgear: 'hood', rightHand: 'potion_vial', leftHand: 'none',
  },
  guard: {
    skin: 0xe5b899, hair: 0x451a03, primary: 0x1e40af, secondary: 0xd1d5db, trim: 0xfbbf24,
    boots: 0x27272a, pants: 0x334155, metalTorso: true,
    headgear: 'knight_helm', rightHand: 'halberd', leftHand: 'buckler', cape: 0x1d4ed8,
  },
  townsfolk: {
    skin: 0xe8be9e, hair: 0x5c3a21, primary: 0x556932, secondary: 0xd6cbb2, trim: 0x8c6b50,
    boots: 0x451a03, pants: 0x44403c,
    headgear: 'none', rightHand: 'lantern', leftHand: 'none',
  },
  goblin: {
    scale: 0.78, skin: 0x687d3f, hair: 0x18181b, primary: 0x78350f, secondary: 0x44403c, trim: 0xb45309,
    boots: 0x3e2723, pants: 0x451a03, glowingEyes: 0xfacc15,
    headgear: 'goblin_ears', rightHand: 'scimitar', leftHand: 'none',
  },
  goblin_archer: {
    scale: 0.78, skin: 0x687d3f, hair: 0x18181b, primary: 0x5c2d0c, secondary: 0x4c5e2d, trim: 0xa16207,
    boots: 0x3e2723, pants: 0x451a03, glowingEyes: 0xfacc15,
    headgear: 'goblin_ears', rightHand: 'dagger', leftHand: 'recurve_bow', quiver: true,
  },
  skeleton: {
    skin: 0xe7e5e4, hair: 0xe7e5e4, primary: 0x57534e, secondary: 0xd6d3d1, trim: 0x78716c,
    boots: 0x44403c, pants: 0xd6d3d1, glowingEyes: 0x38bdf8, skeletal: true,
    headgear: 'rusted_helm', rightHand: 'scimitar', leftHand: 'buckler',
  },
  spore: {
    scale: 1.08, skin: 0x556932, hair: 0x0d9488, primary: 0x3f6212, secondary: 0x115e59, trim: 0x2dd4bf,
    boots: 0x365314, pants: 0x3f6212, glowingEyes: 0x5eead4,
    headgear: 'fungal_cap', rightHand: 'spore_claw', leftHand: 'spore_claw',
  },
  construct: {
    scale: 1.22, skin: 0x78716c, hair: 0xb45309, primary: 0xb45309, secondary: 0x57534e, trim: 0xf59e0b,
    boots: 0x44403c, pants: 0x57534e, glowingEyes: 0xffb300, metalTorso: true, runeCore: 0xff9800,
    headgear: 'knight_helm', rightHand: 'war_maul', leftHand: 'heraldic_shield',
  },
  calamity_sovereign: {
    scale: 1.42, skin: 0x27272a, hair: 0x18181b, primary: 0x18181b, secondary: 0x7f1d1d, trim: 0xff3d00,
    boots: 0x09090b, pants: 0x18181b, glowingEyes: 0xff1744, metalTorso: true, runeCore: 0xff1744,
    headgear: 'cinder_crown', rightHand: 'abyss_greatsword', leftHand: 'orb', cape: 0x450a0a,
  },
};

const SHARED_RIG_GEOMETRY_CACHE = new Map();
const SHARED_SUBPART_GEOMETRY_CACHE = new Map();

export class CharacterMicroSculptor3D {
  constructor(options = {}) {
    this.voxelSize = options.voxelSize ?? CHAR_VOXEL_SIZE;
    this.pbrMaterial = options.pbrMaterial || createVoxelPBRMaterial();
    this.emissiveMaterial = options.emissiveMaterial || createVoxelEmissiveMaterial();
    this._geometryCache = SHARED_RIG_GEOMETRY_CACHE;
  }

  static _defaultInstance = null;
  static _getDefault() {
    if (!CharacterMicroSculptor3D._defaultInstance) {
      CharacterMicroSculptor3D._defaultInstance = new CharacterMicroSculptor3D();
    }
    return CharacterMicroSculptor3D._defaultInstance;
  }

  static buildCharacter(archetypeOrConfig, options = {}) {
    return CharacterMicroSculptor3D._getDefault().buildCharacter(archetypeOrConfig, options);
  }

  static createCharacter(archetypeOrConfig, options = {}) {
    return CharacterMicroSculptor3D._getDefault().buildCharacter(archetypeOrConfig, options);
  }

  static animate(characterGroup, state = 'idle', elapsed = 0, dt = 0.016) {
    return CharacterMicroSculptor3D._getDefault().animate(characterGroup, state, elapsed, dt);
  }

  createCharacter(archetypeOrConfig, options = {}) {
    return this.buildCharacter(archetypeOrConfig, options);
  }

  sculpt(archetypeOrConfig, options = {}) {
    return this.buildCharacter(archetypeOrConfig, options);
  }

  buildCharacter(archetypeOrConfig = 'fighter', options = {}) {
    let rawRole = 'fighter';
    let cfg = options;
    if (typeof archetypeOrConfig === 'string') {
      rawRole = archetypeOrConfig.toLowerCase();
    } else if (archetypeOrConfig && typeof archetypeOrConfig === 'object') {
      cfg = options && Object.keys(options).length > 0 ? { ...archetypeOrConfig, ...options } : archetypeOrConfig;
      rawRole = String(cfg.role || cfg.classId || cfg.archetype || cfg.type || 'fighter').toLowerCase();
    }

    if (rawRole === 'goblin' && cfg?.variant === 'archer') {
      rawRole = 'goblin_archer';
    }
    if (rawRole.startsWith('npc_')) {
      rawRole = rawRole.slice(4);
    }

    const basePreset = ARCHETYPE_PRESETS[rawRole] || ARCHETYPE_PRESETS.townsfolk;
    const vs = cfg?.voxelSize ?? this.voxelSize;
    const hasVisualOverride = Boolean(
      cfg && (
        cfg.primary !== undefined ||
        cfg.secondary !== undefined ||
        cfg.trim !== undefined ||
        cfg.skin !== undefined ||
        cfg.hair !== undefined ||
        cfg.headgear !== undefined ||
        cfg.rightHand !== undefined ||
        cfg.leftHand !== undefined ||
        cfg.cape !== undefined ||
        cfg.skeletal !== undefined
      )
    );
    const preset = hasVisualOverride ? { ...basePreset, ...cfg } : basePreset;
    const charScale = cfg?.scale ?? preset.scale ?? 1.0;

    const archetypeKey = hasVisualOverride
      ? `${rawRole}:${vs.toFixed(4)}:${preset.primary}:${preset.secondary}:${preset.trim}:${preset.skin}:${preset.headgear}:${preset.rightHand}:${preset.leftHand}:${preset.cape || 0}`
      : `${rawRole}:${vs.toFixed(4)}`;

    let parts = this._geometryCache.get(archetypeKey);
    if (!parts) {
      parts = this._sculptRigGeometries(preset, vs);
      this._geometryCache.set(archetypeKey, parts);
    }

    const root = new THREE.Group();
    root.name = `CharRig_${rawRole}`;
    if (charScale !== 1.0) {
      root.scale.setScalar(charScale);
    }

    const hipY = 8 * vs;
    const hipOffsetX = 2.0 * vs;
    const shoulderY = 15 * vs;
    const shoulderOffsetX = 4.6 * vs;
    const neckY = 16 * vs;

    const torsoMesh = this._makePartNode('torsoMesh', parts.torso);
    torsoMesh.position.set(0, hipY, 0);
    root.add(torsoMesh);

    const headPivot = new THREE.Group();
    headPivot.name = 'headPivot';
    headPivot.position.set(0, neckY, 0);
    const headMesh = this._makePartNode('headMesh', parts.head);
    headPivot.add(headMesh);
    root.add(headPivot);

    const leftArmPivot = new THREE.Group();
    leftArmPivot.name = 'leftArmPivot';
    leftArmPivot.position.set(-shoulderOffsetX, shoulderY, 0);
    leftArmPivot.add(this._makePartNode('leftArmMesh', parts.leftArm));
    root.add(leftArmPivot);

    const rightArmPivot = new THREE.Group();
    rightArmPivot.name = 'rightArmPivot';
    rightArmPivot.position.set(shoulderOffsetX, shoulderY, 0);
    rightArmPivot.add(this._makePartNode('rightArmMesh', parts.rightArm));
    root.add(rightArmPivot);

    const leftLegPivot = new THREE.Group();
    leftLegPivot.name = 'leftLegPivot';
    leftLegPivot.position.set(-hipOffsetX, hipY, 0);
    leftLegPivot.add(this._makePartNode('leftLegMesh', parts.leftLeg));
    root.add(leftLegPivot);

    const rightLegPivot = new THREE.Group();
    rightLegPivot.name = 'rightLegPivot';
    rightLegPivot.position.set(hipOffsetX, hipY, 0);
    rightLegPivot.add(this._makePartNode('rightLegMesh', parts.rightLeg));
    root.add(rightLegPivot);

    const rig = {
      role: rawRole,
      archetypeKey,
      voxelSize: vs,
      scale: charScale,
      root,
      headPivot,
      headMesh,
      torsoMesh,
      leftArmPivot,
      rightArmPivot,
      leftLegPivot,
      rightLegPivot,
      baseTorsoY: hipY,
      baseHeadY: neckY,
      baseShoulderY: shoulderY,
      animPhase: Math.random() * Math.PI * 2,
    };

    root.headMesh = headMesh;
    root.headPivot = headPivot;
    root.torsoMesh = torsoMesh;
    root.leftArmPivot = leftArmPivot;
    root.rightArmPivot = rightArmPivot;
    root.leftLegPivot = leftLegPivot;
    root.rightLegPivot = rightLegPivot;

    root.userData.rig = rig;
    root.userData.role = rawRole;
    root.userData.archetypeKey = archetypeKey;
    root.userData.animate = (state, elapsed, dt) => this.animate(root, state, elapsed, dt);
    root.userData.faceDirection = (dx, dz, speed, dt) => this.faceDirection(root, dx, dz, speed, dt);

    return root;
  }

  _makePartNode(name, partGeom) {
    const hasEmissive = Boolean(partGeom.emissiveGeometry && partGeom.stats.emissiveQuads > 0);
    if (!hasEmissive && partGeom.stats.solidQuads > 0) {
      const m = new THREE.Mesh(partGeom.geometry, this.pbrMaterial);
      m.name = name;
      m.castShadow = true;
      m.receiveShadow = true;
      m.userData.sharedCachedGeometry = true;
      return m;
    }

    const grp = new THREE.Group();
    grp.name = name;
    if (partGeom.stats.solidQuads > 0) {
      const m = new THREE.Mesh(partGeom.geometry, this.pbrMaterial);
      m.castShadow = true;
      m.receiveShadow = true;
      m.userData.sharedCachedGeometry = true;
      grp.add(m);
    }
    if (hasEmissive) {
      const em = new THREE.Mesh(partGeom.emissiveGeometry, this.emissiveMaterial);
      em.userData.sharedCachedGeometry = true;
      grp.add(em);
    }
    return grp;
  }

  _sculptRigGeometries(p, vs) {
    const torsoKey = `T:${vs}:${p.primary}:${p.secondary}:${p.trim}:${p.metalTorso ? 1 : 0}:${p.skeletal ? 1 : 0}:${p.runeCore || 0}:${p.cape || 0}:${p.quiver ? 1 : 0}:${p.skin}`;
    let torso = SHARED_SUBPART_GEOMETRY_CACHE.get(torsoKey);
    if (!torso) {
      const torsoVol = new MicroVoxelVolume(10, 9, 8);
      const torsoMat = p.metalTorso ? MAT_METAL : MAT_MATTE;
      if (p.skeletal) {
        torsoVol.box(2, 0, 2, 7, 1, 5, p.secondary);
        torsoVol.box(4, 1, 2, 5, 7, 3, p.skin);
        for (const ry of [3, 5, 7]) {
          torsoVol.box(2, ry, 2, 7, ry, 5, p.skin);
          torsoVol.set(4, ry, 5, 0);
          torsoVol.set(5, ry, 5, 0);
        }
      } else {
        torsoVol.box(1, 0, 2, 8, 7, 5, p.primary, torsoMat);
        torsoVol.box(1, 1, 2, 8, 1, 5, 0x3e2723);
        torsoVol.box(4, 1, 5, 5, 1, 5, p.trim, MAT_METAL);
        torsoVol.box(3, 2, 5, 6, 6, 5, p.secondary, torsoMat);
        torsoVol.box(4, 4, 5, 5, 6, 5, p.trim, p.metalTorso ? MAT_METAL : MAT_MATTE);
        if (p.runeCore) {
          torsoVol.box(4, 4, 5, 5, 5, 6, p.runeCore, MAT_EMISSIVE);
        }
      }
      if (p.cape) {
        torsoVol.box(1, 0, 1, 8, 7, 1, p.cape);
      }
      if (p.quiver) {
        torsoVol.box(6, 2, 0, 7, 8, 1, 0x5c2d0c);
        torsoVol.set(6, 8, 0, 0xe5e7eb);
        torsoVol.set(7, 8, 1, 0xe5e7eb);
      }
      torso = buildTightGreedyVoxelGeometry(torsoVol, vs, { x: -5 * vs, y: 0, z: -3.5 * vs });
      SHARED_SUBPART_GEOMETRY_CACHE.set(torsoKey, torso);
    }

    const headKey = `H:${vs}:${p.skin}:${p.hair}:${p.beard || 0}:${p.glowingEyes || 0}:${p.skeletal ? 1 : 0}:${p.headgear}:${p.primary}:${p.secondary}:${p.trim}`;
    let head = SHARED_SUBPART_GEOMETRY_CACHE.get(headKey);
    if (!head) {
      const headVol = new MicroVoxelVolume(13, 15, 13);
      headVol.box(3, 0, 3, 9, 6, 9, p.skin);
      const eyeCol = p.glowingEyes || 0x18181b;
      const eyeMat = p.glowingEyes ? MAT_EMISSIVE : MAT_MATTE;
      headVol.set(4, 3, 9, eyeCol, eyeMat);
      headVol.set(8, 3, 9, eyeCol, eyeMat);
      if (!p.skeletal) {
        headVol.box(3, 5, 3, 9, 7, 8, p.hair);
        headVol.box(3, 1, 3, 9, 6, 4, p.hair);
      } else {
        headVol.set(6, 2, 9, 0);
        headVol.set(5, 0, 9, 0);
        headVol.set(7, 0, 9, 0);
      }
      if (p.beard) {
        headVol.box(3, 0, 8, 9, 2, 10, p.beard);
        headVol.box(4, 0, 9, 8, 1, 11, p.beard);
      }

      if (p.headgear === 'knight_helm' || p.headgear === 'rusted_helm') {
        const hm = p.headgear === 'knight_helm' ? MAT_METAL : MAT_MATTE;
        const hc = p.headgear === 'knight_helm' ? p.secondary : 0x57534e;
        headVol.box(2, 4, 2, 10, 7, 10, hc, hm);
        headVol.box(2, 1, 2, 3, 4, 9, hc, hm);
        headVol.box(9, 1, 2, 10, 4, 9, hc, hm);
        headVol.set(6, 3, 10, hc, hm);
        if (p.headgear === 'knight_helm') {
          headVol.box(6, 7, 3, 6, 9, 8, p.trim);
        }
      } else if (p.headgear === 'wizard_hat') {
        headVol.cylinder(6, 6, 6, 7.5, 5.8, 5.2, p.primary);
        headVol.cylinder(6, 6, 7, 8, 3.8, 3.6, p.trim);
        headVol.cylinder(6, 5.5, 8, 14, 3.4, 0.4, p.primary);
      } else if (p.headgear === 'hood' || p.headgear === 'rogue_hood') {
        headVol.box(2, 1, 2, 10, 7, 9, p.primary);
        headVol.box(2, 5, 9, 10, 7, 10, p.primary);
        if (p.headgear === 'rogue_hood') {
          headVol.box(3, 0, 9, 9, 2, 10, p.secondary);
        }
      } else if (p.headgear === 'circlet') {
        headVol.box(2, 5, 2, 10, 5, 10, p.trim, MAT_METAL);
        headVol.set(6, 6, 10, 0x38bdf8, MAT_EMISSIVE);
      } else if (p.headgear === 'tiefling_horns') {
        headVol.line(3, 6, 7, 1, 11, 4, 0.9, 0x27272a);
        headVol.line(9, 6, 7, 11, 11, 4, 0.9, 0x27272a);
      } else if (p.headgear === 'goblin_ears') {
        headVol.box(0, 3, 5, 2, 4, 7, p.skin);
        headVol.set(0, 4, 5, p.skin);
        headVol.box(10, 3, 5, 12, 4, 7, p.skin);
        headVol.set(12, 4, 5, p.skin);
      } else if (p.headgear === 'fungal_cap') {
        headVol.cylinder(6, 6, 6, 10, 5.8, 1.8, 0x0f766e);
        headVol.set(4, 8, 8, 0x5eead4, MAT_EMISSIVE);
        headVol.set(8, 7, 9, 0xf472b6, MAT_EMISSIVE);
        headVol.set(6, 9, 5, 0x5eead4, MAT_EMISSIVE);
      } else if (p.headgear === 'cinder_crown') {
        headVol.box(2, 4, 2, 10, 7, 10, 0x18181b, MAT_METAL);
        for (const sx of [2, 4, 6, 8, 10]) {
          headVol.box(sx, 9, 9, sx, 13, 9, 0xff3d00, MAT_EMISSIVE);
          headVol.box(sx, 9, 3, sx, 12, 3, 0xff6d00, MAT_EMISSIVE);
        }
      }
      head = buildTightGreedyVoxelGeometry(headVol, vs, { x: -6.5 * vs, y: 0, z: -6.5 * vs });
      SHARED_SUBPART_GEOMETRY_CACHE.set(headKey, head);
    }

    const rightArm = this._buildArmAndEquipment(p, p.rightHand, false, vs);
    const leftArm = this._buildArmAndEquipment(p, p.leftHand, true, vs);

    const legKey = `L:${vs}:${p.pants}:${p.boots}`;
    let leftLeg = SHARED_SUBPART_GEOMETRY_CACHE.get(legKey);
    if (!leftLeg) {
      const legVol = new MicroVoxelVolume(3, 9, 4);
      legVol.box(0, 2, 0, 2, 8, 2, p.pants);
      legVol.box(0, 0, 0, 2, 2, 3, p.boots);
      leftLeg = fastBuildGreedyGeometry(legVol, vs, { x: -1.5 * vs, y: -8 * vs, z: -1.5 * vs });
      SHARED_SUBPART_GEOMETRY_CACHE.set(legKey, leftLeg);
    }

    return { torso, head, leftArm, rightArm, leftLeg, rightLeg: leftLeg };
  }

  _buildArmAndEquipment(p, item, isLeft, vs) {
    const sideKey = (item === 'heraldic_shield' || item === 'buckler') ? (isLeft ? 'L' : 'R') : 'S';
    const armKey = `A:${vs}:${sideKey}:${item || 'none'}:${p.primary}:${p.secondary}:${p.trim}:${p.skin}:${p.metalTorso ? 1 : 0}`;
    const cached = SHARED_SUBPART_GEOMETRY_CACHE.get(armKey);
    if (cached) return cached;

    if (!item || item === 'none') {
      const bareVol = new MicroVoxelVolume(3, 10, 3);
      const sleeveMat = p.metalTorso ? MAT_METAL : MAT_MATTE;
      bareVol.box(0, 6, 0, 2, 9, 2, p.secondary, sleeveMat);
      bareVol.box(0, 2, 0, 2, 6, 2, p.primary, sleeveMat);
      bareVol.box(0, 0, 0, 2, 2, 2, p.skin);
      const geom = fastBuildGreedyGeometry(bareVol, vs, { x: -1.5 * vs, y: -8 * vs, z: -1.0 * vs });
      SHARED_SUBPART_GEOMETRY_CACHE.set(armKey, geom);
      return geom;
    }

    const vol = new MicroVoxelVolume(11, 26, 16);
    const sleeveMat = p.metalTorso ? MAT_METAL : MAT_MATTE;
    vol.box(4, 13, 5, 6, 16, 7, p.secondary, sleeveMat);
    vol.box(4, 9, 5, 6, 13, 7, p.primary, sleeveMat);
    vol.box(4, 7, 5, 6, 9, 7, p.skin);

    if (item === 'broadsword' || item === 'abyss_greatsword') {
      const isBoss = item === 'abyss_greatsword';
      vol.box(5, 7, 4, 5, 7, 9, 0x451a03);
      vol.box(3, 8, 9, 7, 9, 9, p.trim, MAT_METAL);
      const bladeTop = isBoss ? 24 : 20;
      vol.box(5, 9, 10, 5, bladeTop, 11, isBoss ? 0x27272a : 0xe4e4e7, MAT_METAL);
      if (isBoss) {
        vol.box(5, 11, 11, 5, 22, 11, 0xff3d00, MAT_EMISSIVE);
      }
    } else if (item === 'scimitar') {
      vol.box(5, 7, 5, 5, 8, 9, 0x451a03);
      vol.box(5, 8, 9, 5, 16, 11, 0xa1a1aa, MAT_METAL);
      vol.box(5, 15, 10, 5, 18, 12, 0xd4d4d8, MAT_METAL);
    } else if (item === 'dagger') {
      vol.box(5, 7, 5, 5, 8, 8, 0x3e2723);
      vol.box(5, 8, 8, 5, 8, 14, 0xd4d4d8, MAT_METAL);
    } else if (item === 'arcane_staff' || item === 'eldritch_rod') {
      const glow = item === 'arcane_staff' ? 0x38bdf8 : 0xd946ef;
      vol.box(5, 2, 8, 5, 21, 8, 0x5c2d0c);
      vol.box(4, 21, 7, 6, 24, 9, glow, MAT_EMISSIVE);
    } else if (item === 'radiant_mace' || item === 'war_maul' || item === 'forge_hammer') {
      vol.box(5, 6, 7, 5, 16, 7, 0x5c2d0c);
      if (item === 'radiant_mace') {
        vol.box(4, 16, 6, 6, 19, 8, 0xfbbf24, MAT_EMISSIVE);
      } else {
        vol.box(3, 15, 5, 7, 18, 9, 0x71717a, MAT_METAL);
      }
    } else if (item === 'halberd') {
      vol.box(5, 1, 8, 5, 23, 8, 0x5c2d0c);
      vol.box(5, 18, 9, 5, 22, 12, 0xd4d4d8, MAT_METAL);
      vol.box(5, 23, 8, 5, 25, 8, 0xe4e4e7, MAT_METAL);
    } else if (item === 'heraldic_shield') {
      const sx = isLeft ? 2 : 8;
      vol.box(sx, 5, 5, sx + 1, 14, 12, p.primary);
      vol.box(sx, 5, 5, sx, 14, 5, p.secondary, MAT_METAL);
      vol.box(sx, 5, 12, sx, 14, 12, p.secondary, MAT_METAL);
      vol.box(sx, 9, 8, sx, 11, 10, p.trim, MAT_METAL);
    } else if (item === 'buckler') {
      const sx = isLeft ? 2 : 8;
      vol.box(sx, 6, 6, sx + 1, 12, 11, p.secondary, MAT_METAL);
      vol.set(sx, 9, 9, p.trim, MAT_METAL);
    } else if (item === 'recurve_bow') {
      vol.line(5, 3, 8, 5, 8, 12, 0.7, 0x78350f);
      vol.line(5, 8, 12, 5, 14, 12, 0.7, 0x78350f);
      vol.line(5, 14, 12, 5, 19, 8, 0.7, 0x78350f);
      vol.line(5, 3, 8, 5, 19, 8, 0.45, 0xe5e7eb);
    } else if (item === 'eldritch_tome') {
      vol.box(3, 8, 8, 7, 9, 12, 0x7f1d1d);
      vol.box(4, 9, 9, 6, 9, 11, 0xfef3c7);
    } else if (item === 'orb' || item === 'potion_vial' || item === 'lantern') {
      const col = item === 'potion_vial' ? 0x10b981 : item === 'lantern' ? 0xffb347 : (p.trim || 0x818cf8);
      vol.box(4, 8, 8, 6, 10, 10, col, MAT_EMISSIVE);
    } else if (item === 'ale_mug') {
      vol.box(4, 7, 8, 6, 10, 10, 0x92400e);
      vol.box(4, 10, 8, 6, 10, 10, 0xfef08a);
    } else if (item === 'spore_claw') {
      vol.box(4, 5, 5, 6, 8, 8, 0x0d9488);
      vol.set(5, 5, 9, 0x5eead4, MAT_EMISSIVE);
    }

    const built = buildTightGreedyVoxelGeometry(vol, vs, { x: -5.5 * vs, y: -15 * vs, z: -6 * vs });
    SHARED_SUBPART_GEOMETRY_CACHE.set(armKey, built);
    return built;
  }

  faceDirection(characterGroup, dx, dz, turnSpeed = 14.0, dt = 0.016) {
    if (!characterGroup || (Math.abs(dx) < 1e-5 && Math.abs(dz) < 1e-5)) return;
    const targetYaw = Math.atan2(dx, dz);
    if (!turnSpeed || turnSpeed <= 0) {
      characterGroup.rotation.y = targetYaw;
      return;
    }
    let diff = targetYaw - characterGroup.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    characterGroup.rotation.y += diff * Math.min(1, turnSpeed * dt);
  }

  animate(characterGroup, state = 'idle', elapsed = 0, dt = 0.016) {
    const rig = characterGroup?.userData?.rig;
    if (!rig) return;

    const t = elapsed + rig.animPhase;
    const damp = Math.min(1, dt * 16);
    const lerpAngle = (cur, target) => cur + (target - cur) * damp;

    let lArmX = 0, rArmX = 0, lArmZ = 0.05, rArmZ = -0.05;
    let lLegX = 0, rLegX = 0;
    let headX = 0, headY = 0;
    let bobY = 0;

    if (state === 'walk' || state === 'run') {
      const freq = state === 'run' ? 11.5 : 7.8;
      const amp = state === 'run' ? 0.85 : 0.62;
      const s = Math.sin(elapsed * freq);
      lLegX = s * amp;
      rLegX = -s * amp;
      lArmX = -s * amp * 0.82;
      rArmX = s * amp * 0.82;
      bobY = Math.abs(Math.cos(elapsed * freq)) * 0.045;
    } else if (state === 'climb' || state === 'climbing') {
      const s = Math.sin(elapsed * 8.5);
      lArmX = -2.15 + s * 0.55;
      rArmX = -2.15 - s * 0.55;
      lLegX = -0.45 - s * 0.52;
      rLegX = -0.45 + s * 0.52;
      headX = -0.35;
    } else if (state === 'attack' || state === 'swing') {
      const swingPhase = (elapsed * 5.0) % 1.0;
      const arc = swingPhase < 0.35
        ? -2.1 * (swingPhase / 0.35)
        : -2.1 + 3.0 * Math.min(1, (swingPhase - 0.35) / 0.35);
      rArmX = arc;
      lArmX = -0.35;
      lLegX = 0.22;
      rLegX = -0.22;
    } else if (state === 'cast' || state === 'casting') {
      rArmX = -2.25 + Math.sin(elapsed * 6.0) * 0.14;
      lArmX = -1.65 + Math.cos(elapsed * 6.0) * 0.14;
      lArmZ = 0.25;
      rArmZ = -0.25;
      headX = -0.22;
      bobY = 0.04 + Math.sin(elapsed * 4.5) * 0.03;
    } else if (state === 'dead') {
      lArmX = -0.3;
      rArmX = -0.3;
      characterGroup.rotation.x = lerpAngle(characterGroup.rotation.x, -Math.PI * 0.48);
      return;
    } else {
      const breath = Math.sin(t * 2.3);
      lArmX = breath * 0.04;
      rArmX = -breath * 0.04;
      lArmZ = 0.06 + breath * 0.02;
      rArmZ = -0.06 - breath * 0.02;
      headY = Math.sin(t * 0.9) * 0.08;
      bobY = breath * 0.012;
    }

    characterGroup.rotation.x = lerpAngle(characterGroup.rotation.x, 0);
    rig.leftArmPivot.rotation.x = lerpAngle(rig.leftArmPivot.rotation.x, lArmX);
    rig.rightArmPivot.rotation.x = lerpAngle(rig.rightArmPivot.rotation.x, rArmX);
    rig.leftArmPivot.rotation.z = lerpAngle(rig.leftArmPivot.rotation.z, lArmZ);
    rig.rightArmPivot.rotation.z = lerpAngle(rig.rightArmPivot.rotation.z, rArmZ);
    rig.leftLegPivot.rotation.x = lerpAngle(rig.leftLegPivot.rotation.x, lLegX);
    rig.rightLegPivot.rotation.x = lerpAngle(rig.rightLegPivot.rotation.x, rLegX);
    rig.headPivot.rotation.x = lerpAngle(rig.headPivot.rotation.x, headX);
    rig.headPivot.rotation.y = lerpAngle(rig.headPivot.rotation.y, headY);

    rig.torsoMesh.position.y = rig.baseTorsoY + bobY;
    rig.headPivot.position.y = rig.baseHeadY + bobY;
    rig.leftArmPivot.position.y = rig.baseShoulderY + bobY;
    rig.rightArmPivot.position.y = rig.baseShoulderY + bobY;
  }

  dispose() {
    for (const part of SHARED_SUBPART_GEOMETRY_CACHE.values()) {
      if (part.geometry) part.geometry.dispose();
      if (part.emissiveGeometry) part.emissiveGeometry.dispose();
    }
    SHARED_SUBPART_GEOMETRY_CACHE.clear();
    SHARED_RIG_GEOMETRY_CACHE.clear();
  }
}

/* ============================================================================
 * 3. NavGrid3D — Multi-Tier 3D Walkability, 8-Dir A* + Ladders, LOS & BG3 Shove
 * ========================================================================== */

class MinHeap {
  constructor() {
    this.data = [];
  }
  get size() {
    return this.data.length;
  }
  push(node) {
    this.data.push(node);
    this._up(this.data.length - 1);
  }
  pop() {
    const top = this.data[0];
    const last = this.data.pop();
    if (this.data.length > 0) {
      this.data[0] = last;
      this._down(0);
    }
    return top;
  }
  _up(i) {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.data[p].f <= this.data[i].f) break;
      const tmp = this.data[p];
      this.data[p] = this.data[i];
      this.data[i] = tmp;
      i = p;
    }
  }
  _down(i) {
    const n = this.data.length;
    while (true) {
      let best = i;
      const l = i * 2 + 1;
      const r = l + 1;
      if (l < n && this.data[l].f < this.data[best].f) best = l;
      if (r < n && this.data[r].f < this.data[best].f) best = r;
      if (best === i) break;
      const tmp = this.data[best];
      this.data[best] = this.data[i];
      this.data[i] = tmp;
      i = best;
    }
  }
}

export class NavGrid3D {
  /**
   * @param {import('./MacroWorldGraph.js').MacroWorldGraph} macroGraph
   * @param {object} [options]
   */
  constructor(macroGraph, options = {}) {
    this.macroGraph = macroGraph;
    this.cellSize = options.cellSize ?? 0.5;
    this.maxStepHeight = options.maxStepHeight ?? 0.80;
    this.maxSingleVoxelStepUp = options.maxSingleVoxelStepUp ?? 0.30;
    this.maxSingleVoxelSnapDown = options.maxSingleVoxelSnapDown ?? 0.35;
    this.actorHeadroomM = options.actorHeadroomM ?? 1.75;
    this.surfaceRegistry = options.surfaceRegistry || null;
  }

  setSurfaceRegistry(registry) {
    this.surfaceRegistry = registry || null;
    return this;
  }

  getSurfaceRegistry() {
    return this.surfaceRegistry || getSurfaceRegistryForMacroGraph(this.macroGraph, false);
  }

  querySupport(query = {}) {
    const reg = this.getSurfaceRegistry();
    if (reg && reg.hasChunkAt(query.x, query.z, query.domainId)) {
      return reg.querySupport({
        headroom: this.actorHeadroomM,
        maxStepUp: this.maxSingleVoxelStepUp,
        maxSnapDown: this.maxSingleVoxelSnapDown,
        ...query,
      });
    }
    return null;
  }

  /**
   * Deterministic unloaded far-field voxel-quantized column surface solver.
   * Aligns with MicroVoxelDioramaBuilder's exact integer quantization rules:
   * - Terrain & road columns: (Math.floor(blendedHeight / 0.25) + 1) * 0.25
   * - Box-stamped handcrafted bridges: Math.floor(bridgeY / 0.25) * 0.25
   * - Geodesic road bridges: (Math.floor(targetElevation / 0.25) + 1) * 0.25
   */
  _resolveUnloadedVoxelSurfaceY(wx, wz, referenceY = null) {
    const s = this.macroGraph.sampleMacro(wx, wz);
    let height = s.height;
    const distOriginSq = wx * wx + wz * wz;

    let roadQuery = null;
    if (
      distOriginSq > 1024.0 &&
      (s.roadFactor > 0.003 || s.bridgeY !== null) &&
      typeof this.macroGraph.queryRoadAt === 'function'
    ) {
      const rq = this.macroGraph.queryRoadAt(wx, wz);
      if (rq && rq.onRoad) {
        roadQuery = rq;
        if (!rq.isBridge) {
          height = lerp(height, rq.targetElevation, rq.roadTier === ROAD_TIERS.WILD_FOOTPATH ? 0.86 : 0.96);
        }
      }
    }

    const groundTopVy = Math.floor(height * 4.0);
    const groundSurfaceY = (groundTopVy + 1) * TERRAIN_VOXEL_SIZE;

    if (roadQuery && roadQuery.isBridge && distOriginSq > 1600.0) {
      const geoDeckVy = Math.max(groundTopVy + 3, Math.floor(roadQuery.targetElevation * 4.0));
      const geoBridgeY = (geoDeckVy + 1) * TERRAIN_VOXEL_SIZE;
      if (
        referenceY !== null &&
        Math.abs(referenceY - groundSurfaceY) + 0.6 < Math.abs(referenceY - geoBridgeY)
      ) {
        return s.isWater && s.waterY - groundSurfaceY > 0.30 ? s.waterY : groundSurfaceY;
      }
      return geoBridgeY;
    }

    if (s.bridgeY !== null) {
      const bridgeSurfaceY = Math.floor(s.bridgeY * 4.0) * TERRAIN_VOXEL_SIZE;
      if (
        referenceY !== null &&
        Math.abs(referenceY - groundSurfaceY) + 0.6 < Math.abs(referenceY - bridgeSurfaceY)
      ) {
        return s.isWater && s.waterY - groundSurfaceY > 0.30 ? s.waterY : groundSurfaceY;
      }
      return bridgeSurfaceY;
    }

    if (s.isWater && s.waterY - groundSurfaceY > 0.30) {
      return resolveGorgePoolWaterLevelY(wx, wz, s.waterY);
    }
    return groundSurfaceY;
  }

  getWalkableY(wx, wz, referenceY = null) {
    const reg = this.getSurfaceRegistry();
    if (reg && reg.hasChunkAt(wx, wz)) {
      const hasRef = typeof referenceY === 'number' && Number.isFinite(referenceY);
      if (hasRef) {
        const hit = reg.querySupport({
          x: wx,
          z: wz,
          refY: referenceY,
          maxStepUp: this.maxStepHeight,
          maxSnapDown: Math.max(this.maxStepHeight, 0.95),
          headroom: this.actorHeadroomM,
        });
        if (hit) return hit.surfaceY;

        const waterHit = reg.querySupport({
          x: wx,
          z: wz,
          refY: referenceY,
          maxStepUp: this.maxStepHeight,
          maxSnapDown: Math.max(this.maxStepHeight, 0.95),
          headroom: this.actorHeadroomM,
          includeWater: true,
        });
        if (waterHit) return waterHit.surfaceY;

        // Nearest valid layer (walkable or water) by vertical proximity so under-bridge hints never jump to bridge top
        const spans = reg.getSpansAt(wx, wz);
        let bestY = null;
        let bestDist = Infinity;
        for (let i = 0; i < spans.length; i++) {
          const sp = spans[i];
          const isWalkOrWater =
            (sp.flags & (SurfaceFlags.WALKABLE | SurfaceFlags.WATER)) !== 0;
          if (!isWalkOrWater || sp.headroomM < this.actorHeadroomM) continue;
          const d = Math.abs(sp.topY - referenceY);
          if (d < bestDist) {
            bestDist = d;
            bestY = sp.topY;
          }
        }
        if (bestY !== null) return bestY;
      } else {
        const s = this.macroGraph.sampleMacro(wx, wz);
        const hit = reg.querySupport({
          x: wx,
          z: wz,
          refY: null,
          headroom: this.actorHeadroomM,
          preferBridgeWhenUnreferenced: s.bridgeY !== null,
        });
        if (hit) return hit.surfaceY;

        const waterHit = reg.querySupport({
          x: wx,
          z: wz,
          refY: null,
          headroom: this.actorHeadroomM,
          includeWater: true,
        });
        if (waterHit) return waterHit.surfaceY;
      }
    }

    return this._resolveUnloadedVoxelSurfaceY(wx, wz, referenceY);
  }

  getWalkableHeight(wx, wz, referenceY = null) {
    return this.getWalkableY(wx, wz, referenceY);
  }

  sampleHeight(wx, wz, referenceY = null) {
    return this.getWalkableY(wx, wz, referenceY);
  }

  isWalkable(wx, wz, referenceY = null) {
    const reg = this.getSurfaceRegistry();
    const hasRef = typeof referenceY === 'number' && Number.isFinite(referenceY);

    if (reg && reg.hasChunkAt(wx, wz)) {
      const s = this.macroGraph.sampleMacro(wx, wz);
      const spans = reg.getSpansAt(wx, wz);
      let chosen = null;
      let bestScore = Infinity;

      for (let i = 0; i < spans.length; i++) {
        const sp = spans[i];
        if ((sp.flags & SurfaceFlags.WALKABLE) === 0) continue;
        if (sp.headroomM < this.actorHeadroomM) continue;
        if (hasRef) {
          const d = Math.abs(sp.topY - referenceY);
          if (d > Math.max(this.maxStepHeight, 1.35)) continue;
          if (d < bestScore) {
            bestScore = d;
            chosen = sp;
          }
        } else {
          let score = sp.topY;
          if (s.bridgeY !== null && (sp.flags & SurfaceFlags.BRIDGE) !== 0) {
            score -= 5000.0;
          }
          if (score < bestScore) {
            bestScore = score;
            chosen = sp;
          }
        }
      }

      if (!chosen) return false;
      const isBridgeSpan = (chosen.flags & SurfaceFlags.BRIDGE) !== 0;
      if (!isBridgeSpan && s.isWaterfall) return false;
      if (this.macroGraph.isBlockedByWall(wx, wz, chosen.topY)) {
        return false;
      }
      return true;
    }

    const s = this.macroGraph.sampleMacro(wx, wz);
    const onBridge =
      s.bridgeY !== null &&
      (!hasRef || Math.abs(referenceY - s.bridgeY) <= Math.abs(referenceY - ((Math.floor(s.height * 4) + 1) * 0.25)) + 0.6);

    const y = this._resolveUnloadedVoxelSurfaceY(wx, wz, referenceY);

    if (!onBridge) {
      if (s.isWaterfall) return false;
      if (s.isWater && s.waterY - ((Math.floor(s.height * 4) + 1) * 0.25) > 0.30) return false;
    }

    if (this.macroGraph.isBlockedByWall(wx, wz, y)) {
      return false;
    }

    return true;
  }

  getLadders() {
    return this.macroGraph.getAllLadders();
  }

  getLadderAt(wx, wz, radius = 1.6) {
    const near = this.macroGraph.getLaddersNear(wx, wz, radius);
    return near.length > 0 ? near[0] : null;
  }

  _snapToNearestWalkable(wx, wz, refY = null, maxRadiusM = 3.5) {
    if (this.isWalkable(wx, wz, refY)) {
      return { x: wx, y: this.getWalkableY(wx, wz, refY), z: wz };
    }
    const step = this.cellSize;
    const rings = Math.ceil(maxRadiusM / step);
    for (let r = 1; r <= rings; r++) {
      const rad = r * step;
      for (let a = 0; a < 16; a++) {
        const ang = (a / 16) * Math.PI * 2;
        const tx = wx + Math.cos(ang) * rad;
        const tz = wz + Math.sin(ang) * rad;
        if (this.isWalkable(tx, tz, refY)) {
          return { x: tx, y: this.getWalkableY(tx, tz, refY), z: tz };
        }
      }
    }
    return null;
  }

  findPath(arg0, arg1, arg2, arg3, arg4) {
    let startPos, goalPos, options;
    if (typeof arg0 === 'number' && typeof arg1 === 'number' && typeof arg2 === 'number' && typeof arg3 === 'number') {
      startPos = { x: arg0, y: null, z: arg1 };
      goalPos = { x: arg2, y: null, z: arg3 };
      options = arg4 || {};
    } else {
      startPos = Array.isArray(arg0) ? { x: arg0[0], y: arg0[1], z: arg0[2] } : arg0;
      goalPos = Array.isArray(arg1) ? { x: arg1[0], y: arg1[1], z: arg1[2] } : arg1;
      options = arg2 || {};
    }

    if (!startPos || !goalPos) return [];

    const cs = this.cellSize;
    const snappedStart = this._snapToNearestWalkable(startPos.x, startPos.z, startPos.y ?? null, 2.5);
    const snappedGoal = this._snapToNearestWalkable(goalPos.x, goalPos.z, goalPos.y ?? null, 3.5);
    if (!snappedStart || !snappedGoal) return [];

    const toGrid = (v) => Math.round(v / cs);
    const toWorld = (g) => g * cs;
    const layerTag = (y) => Math.round(y * 0.5);

    const sgx = toGrid(snappedStart.x);
    const sgz = toGrid(snappedStart.z);
    const ggx = toGrid(snappedGoal.x);
    const ggz = toGrid(snappedGoal.z);

    if (sgx === ggx && sgz === ggz && Math.abs(snappedStart.y - snappedGoal.y) < 1.0) {
      return [{ x: snappedGoal.x, y: snappedGoal.y, z: snappedGoal.z, action: 'walk' }];
    }

    const midX = (snappedStart.x + snappedGoal.x) * 0.5;
    const midZ = (snappedStart.z + snappedGoal.z) * 0.5;
    const searchSpan = Math.hypot(snappedGoal.x - snappedStart.x, snappedGoal.z - snappedStart.z) + 48;
    const ladders = this.macroGraph.getLaddersNear(midX, midZ, searchSpan);
    const ladderLinks = new Map();

    const registerLadderPortal = (px, pz, entryObj) => {
      const cgx = toGrid(px);
      const cgz = toGrid(pz);
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          const k = `${cgx + dx},${cgz + dz}`;
          if (!ladderLinks.has(k)) ladderLinks.set(k, []);
          ladderLinks.get(k).push(entryObj);
        }
      }
    };

    for (const lad of ladders) {
      const bx = lad.bottomExit?.x ?? lad.x;
      const bz = lad.bottomExit?.z ?? lad.z;
      const tx = lad.topExit?.x ?? lad.x;
      const tz = lad.topExit?.z ?? lad.z;
      registerLadderPortal(bx, bz, {
        ladder: lad,
        fromTop: false,
        entryY: lad.bottomY,
        targetGx: toGrid(tx),
        targetGz: toGrid(tz),
        targetY: lad.topY,
      });
      registerLadderPortal(tx, tz, {
        ladder: lad,
        fromTop: true,
        entryY: lad.topY,
        targetGx: toGrid(bx),
        targetGz: toGrid(bz),
        targetY: lad.bottomY,
      });
    }

    const maxIterations = options.maxIterations ?? 4500;
    const open = new MinHeap();
    const bestG = new Map();

    const heuristic = (gx, gz, y) => {
      const dx = (gx - ggx) * cs;
      const dz = (gz - ggz) * cs;
      const dy = Math.abs(y - snappedGoal.y) * 1.15;
      return Math.hypot(dx, dz) + dy;
    };

    const startKey = `${sgx},${sgz},${layerTag(snappedStart.y)}`;
    const startNode = {
      key: startKey,
      gx: sgx,
      gz: sgz,
      y: snappedStart.y,
      g: 0,
      f: heuristic(sgx, sgz, snappedStart.y),
      parent: null,
      ladderTransition: null,
    };
    open.push(startNode);
    bestG.set(startKey, 0);

    const DIRS = [
      [1, 0, 1.0], [-1, 0, 1.0], [0, 1, 1.0], [0, -1, 1.0],
      [1, 1, Math.SQRT2], [-1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, -1, Math.SQRT2],
    ];

    let closestNode = startNode;
    let closestH = startNode.f;
    let iters = 0;

    while (open.size > 0 && iters < maxIterations) {
      iters++;
      const cur = open.pop();

      if (Math.abs(cur.gx - ggx) <= 1 && Math.abs(cur.gz - ggz) <= 1 && Math.abs(cur.y - snappedGoal.y) <= 0.95) {
        return this._reconstruct3DPath(cur, snappedGoal);
      }

      const hCur = heuristic(cur.gx, cur.gz, cur.y);
      if (hCur < closestH) {
        closestH = hCur;
        closestNode = cur;
      }

      for (let d = 0; d < 8; d++) {
        const ngx = cur.gx + DIRS[d][0];
        const ngz = cur.gz + DIRS[d][1];
        const nwx = toWorld(ngx);
        const nwz = toWorld(ngz);

        if (!this.isWalkable(nwx, nwz, cur.y)) continue;
        const ny = this.getWalkableY(nwx, nwz, cur.y);
        const dy = Math.abs(ny - cur.y);
        if (dy > this.maxStepHeight) continue;

        if (DIRS[d][0] !== 0 && DIRS[d][1] !== 0) {
          const wxA = toWorld(cur.gx + DIRS[d][0]);
          const wzA = toWorld(cur.gz);
          const wxB = toWorld(cur.gx);
          const wzB = toWorld(cur.gz + DIRS[d][1]);
          if (!this.isWalkable(wxA, wzA, cur.y) || !this.isWalkable(wxB, wzB, cur.y)) continue;
        }

        const stepCost = DIRS[d][2] * cs + dy * 1.4;
        const ng = cur.g + stepCost;
        const nKey = `${ngx},${ngz},${layerTag(ny)}`;
        const prevG = bestG.get(nKey);
        if (prevG !== undefined && prevG <= ng) continue;

        bestG.set(nKey, ng);
        open.push({
          key: nKey,
          gx: ngx,
          gz: ngz,
          y: ny,
          g: ng,
          f: ng + heuristic(ngx, ngz, ny),
          parent: cur,
          ladderTransition: null,
        });
      }

      const portals = ladderLinks.get(`${cur.gx},${cur.gz}`);
      if (portals) {
        for (const p of portals) {
          if (Math.abs(cur.y - p.entryY) > 1.1) continue;
          const climbDist = Math.abs(p.targetY - p.entryY);
          const ng = cur.g + climbDist * 1.25 + 0.5;
          const nKey = `${p.targetGx},${p.targetGz},${layerTag(p.targetY)}`;
          const prevG = bestG.get(nKey);
          if (prevG !== undefined && prevG <= ng) continue;

          bestG.set(nKey, ng);
          open.push({
            key: nKey,
            gx: p.targetGx,
            gz: p.targetGz,
            y: p.targetY,
            g: ng,
            f: ng + heuristic(p.targetGx, p.targetGz, p.targetY),
            parent: cur,
            ladderTransition: p,
          });
        }
      }
    }

    if (options.allowPartial !== false && closestNode !== startNode) {
      return this._reconstruct3DPath(closestNode, null);
    }
    return [];
  }

  _reconstruct3DPath(endNode, exactGoal) {
    const chain = [];
    let n = endNode;
    while (n) {
      chain.push(n);
      n = n.parent;
    }
    chain.reverse();

    const waypoints = [];
    for (let i = 0; i < chain.length; i++) {
      const node = chain[i];
      if (node.ladderTransition) {
        const lt = node.ladderTransition;
        const lad = lt.ladder;
        const startY = lt.fromTop ? lad.topY : lad.bottomY;
        const endY = lt.fromTop ? lad.bottomY : lad.topY;
        waypoints.push({
          x: lad.x + (lad.normalX || 0) * 0.32,
          y: startY,
          z: lad.z + (lad.normalZ || 0) * 0.32,
          action: 'climb',
          ladderId: lad.id,
          facingYaw: lad.facingYaw,
        });
        waypoints.push({
          x: lad.x + (lad.normalX || 0) * 0.32,
          y: endY,
          z: lad.z + (lad.normalZ || 0) * 0.32,
          action: 'climb',
          ladderId: lad.id,
          facingYaw: lad.facingYaw,
        });
      }
      waypoints.push({
        x: node.gx * this.cellSize,
        y: node.y,
        z: node.gz * this.cellSize,
        action: 'walk',
      });
    }

    if (exactGoal) {
      waypoints[waypoints.length - 1] = {
        x: exactGoal.x,
        y: exactGoal.y,
        z: exactGoal.z,
        action: 'walk',
      };
    }

    return waypoints;
  }

  hasLineOfSight(fromPos, toPos, eyeOffset = 1.35) {
    const x0 = fromPos.x;
    const y0 = (fromPos.y ?? this.getWalkableY(fromPos.x, fromPos.z)) + eyeOffset;
    const z0 = fromPos.z;

    const x1 = toPos.x;
    const y1 = (toPos.y ?? this.getWalkableY(toPos.x, toPos.z)) + eyeOffset;
    const z1 = toPos.z;

    const dx = x1 - x0;
    const dy = y1 - y0;
    const dz = z1 - z0;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 0.35) return true;

    const steps = Math.ceil(dist / 0.35);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const rx = x0 + dx * t;
      const ry = y0 + dy * t;
      const rz = z0 + dz * t;

      if (this.macroGraph.isBlockedByWall(rx, rz, ry)) {
        return false;
      }

      const s = this.macroGraph.sampleMacro(rx, rz);
      if (ry < s.height - 0.1) {
        return false;
      }
      if (s.bridgeY !== null && ry > s.bridgeY - 0.55 && ry < s.bridgeY + 0.15) {
        return false;
      }
    }
    return true;
  }

  checkLineOfSight(fromPos, toPos, eyeOffset = 1.35) {
    return this.hasLineOfSight(fromPos, toPos, eyeOffset);
  }

  getDropHeightAt(wx, wz, fromY = null) {
    const sCenter = this.macroGraph.sampleMacro(wx, wz);
    const groundOrWaterCenter = sCenter.isWater ? sCenter.waterY : sCenter.height;
    const topCenter = sCenter.bridgeY !== null ? sCenter.bridgeY : groundOrWaterCenter;

    if (typeof fromY === 'number') {
      const landingY = (sCenter.bridgeY !== null && Math.abs(fromY - sCenter.bridgeY) < 0.9)
        ? sCenter.bridgeY
        : groundOrWaterCenter;
      const drop = fromY - landingY;
      return drop >= 0.75 ? drop : 0;
    }

    let minLandingY = groundOrWaterCenter;
    let maxLedgeY = topCenter;
    const probeRadii = [0.75, 1.5, 2.25];

    for (const r of probeRadii) {
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        const px = wx + Math.cos(ang) * r;
        const pz = wz + Math.sin(ang) * r;
        const sp = this.macroGraph.sampleMacro(px, pz);
        const lowY = sp.isWater ? sp.waterY : sp.height;
        const highY = sp.bridgeY !== null ? sp.bridgeY : lowY;
        if (lowY < minLandingY) minLandingY = lowY;
        if (highY > maxLedgeY) maxLedgeY = highY;
      }
    }

    const dropFromHere = topCenter - minLandingY;
    const dropOntoHere = maxLedgeY - groundOrWaterCenter;
    const fullCliffSpan = (dropFromHere >= 0.4 && dropOntoHere >= 0.4) ? (maxLedgeY - minLandingY) : 0;
    const bestDrop = Math.max(dropFromHere, dropOntoHere, fullCliffSpan);
    return bestDrop >= 0.85 ? Number(bestDrop.toFixed(2)) : 0;
  }

  evaluateShove(originPos, dirX, dirZ, pushDistance = 3.0) {
    const len = Math.hypot(dirX, dirZ) || 1;
    const nx = dirX / len;
    const nz = dirZ / len;
    const startY = originPos.y ?? this.getWalkableY(originPos.x, originPos.z);

    let lastX = originPos.x;
    let lastZ = originPos.z;
    let blockedByWall = false;

    const steps = Math.max(4, Math.ceil(pushDistance / 0.35));
    for (let i = 1; i <= steps; i++) {
      const d = (i / steps) * pushDistance;
      const tx = originPos.x + nx * d;
      const tz = originPos.z + nz * d;

      if (this.macroGraph.isBlockedByWall(tx, tz, startY + 0.5)) {
        blockedByWall = true;
        break;
      }
      const s = this.macroGraph.sampleMacro(tx, tz);
      if (s.bridgeY === null && s.height > startY + 0.95) {
        blockedByWall = true;
        break;
      }
      lastX = tx;
      lastZ = tz;
    }

    const sLand = this.macroGraph.sampleMacro(lastX, lastZ);
    const stillOnBridge = sLand.bridgeY !== null && Math.abs(startY - sLand.bridgeY) < 0.9;
    const landingY = stillOnBridge ? sLand.bridgeY : (sLand.isWater ? sLand.waterY : sLand.height);
    const dropHeight = Math.max(0, Number((startY - landingY).toFixed(2)));
    const landedInWater = !stillOnBridge && sLand.isWater && (sLand.waterY - sLand.height > 0.45);
    const fallDamageDice = dropHeight >= 3.0 ? Math.max(1, Math.floor(dropHeight / 3.0)) : 0;

    return {
      landingPos: { x: lastX, y: landingY, z: lastZ },
      dropHeight,
      fallDamageDice,
      landedInWater,
      blockedByWall,
    };
  }
}

const _HEADLESS_PURE_BUILDER_CACHE = new Map();
const MAX_HEADLESS_PURE_BUILDERS = 3;

export function getHeadlessPureChunkBuilder(seedOrGraph = 'CINDER-7042-GORGE') {
  const graph =
    seedOrGraph instanceof MacroWorldGraph
      ? seedOrGraph
      : MacroWorldGraph.getShared(seedOrGraph);
  const key = String(graph.seed || 'CINDER-7042-GORGE');

  if (_HEADLESS_PURE_BUILDER_CACHE.has(key)) {
    const existing = _HEADLESS_PURE_BUILDER_CACHE.get(key);
    if (existing.macroGraph === graph) {
      _HEADLESS_PURE_BUILDER_CACHE.delete(key);
      _HEADLESS_PURE_BUILDER_CACHE.set(key, existing);
      return existing;
    }
  }

  while (_HEADLESS_PURE_BUILDER_CACHE.size >= MAX_HEADLESS_PURE_BUILDERS) {
    const oldestKey = _HEADLESS_PURE_BUILDER_CACHE.keys().next().value;
    _HEADLESS_PURE_BUILDER_CACHE.delete(oldestKey);
  }

  const headlessStreamer = new ChunkStreamer3D(null, graph, { headlessDataOnly: true });
  _HEADLESS_PURE_BUILDER_CACHE.set(key, headlessStreamer);
  return headlessStreamer;
}

export function clearHeadlessPureChunkBuilderCache() {
  _HEADLESS_PURE_BUILDER_CACHE.clear();
}

export function buildPureChunkPayload(requestInput = {}) {
  const req = createChunkRequest(requestInput);
  const builder = getHeadlessPureChunkBuilder(req.seed);
  return builder.buildChunkDataPure(req);
}

registerDefaultFallbackChunkBuilder(buildPureChunkPayload);

export default {
  ChunkStreamer3D,
  CharacterMicroSculptor3D,
  NavGrid3D,
  buildPureChunkPayload,
  getSurfaceRegistryForMacroGraph,
};
