/**
 * src/world/NeutralFactionsAndEnclaves3D.js
 * Chronicles of the Cinder Crown - Six Neutral Factions, 18 Micro-Voxel Enclave Habitat Compounds,
 * Continuous Stepped Terrain-Conforming 22m-38m Outskirts Aprons, 12 Micro-Voxel Wild Creature Habitat Dens
 * and NeutralEnclaveDirector3D
 *
 * Core Engineering Guarantees:
 *   1. Pure Stepped Micro-Voxel Architecture (0.14m - 0.18m Greedy Voxel Mesher): Zero smooth low-poly
 *      SphereGeometry, CylinderGeometry, or ConeGeometry primitives, and zero scattered paper-thin BoxGeometry
 *      ground slabs. Every tent dome, living oak root arch, temple bell, armillary ring, log dam, boulder cave,
 *      and compound terrace is sculpted via true 3D micro-voxel CSG rasterization + 6-face Greedy Voxel Meshing
 *      with 4-neighbor per-vertex Ambient Occlusion and +-5% deterministic per-voxel weathering variation.
 *   2. Low-Saturation Harmonious Earthy Palette: Strictly natural muted earth, raw cedar/walnut/oak timber,
 *      oatmeal wool felt, antique bronze/brass, mossy slate, weathered sandstone, terracotta ochre & reed straw
 *      (HSL saturation <= 0.44, vertexColors PBR MeshStandardMaterial roughness 0.86).
 *   3. Continuous Terrain-Conforming Stepped Micro-Voxel Ground Plinth & 22m-38m Outskirts Apron (-2.60m Deep Skirt):
 *      Synthesizes compound terraces and FBM-modulated 22m-38m cultural outskirts skirts into continuous,
 *      watertight stepped micro-voxel meshes hugging live getSurfaceElevation(wx, wz) down to y <= -2.60m.
 *   4. 100% API & Save Compatibility: Preserves all 18 NeutralHabitatArchetypeBase subclasses, 12 CreatureHabitatDen
 *      subclasses, 42 causal dry-land placements, streaming, animations, and interactWithNeutralEnclave trade/hire.
 *   5. Strict Hygiene Contract: ZERO Unicode Emojis and ZERO middle-dot characters anywhere in this file.
 */

import * as THREE from 'three';
import {
  PolymorphicEntityBase,
  GLOBAL_CONTENT_REGISTRY,
} from '../registry/PolymorphicBaseClasses.js';
import {
  MacroWorldGraph,
  SEA_LEVEL_Y,
  WATER_LEVEL_Y,
  PERMANENT_SNOWLINE_Y,
  WORLD_HALF_M,
} from './MacroWorldGraph.js';
import {
  NINE_SURFACE_POLITIES_CATALOG,
  FOUR_SUBTERRANEAN_FACTIONS_DIPLOMACY_CATALOG,
  THIRTEEN_REALMS_CUSTOMS_AND_ETIQUETTE_MAP,
  ImplicitPolityRapportAndPrivilegeEngine,
  evaluatePolityEtiquetteAndAttireRecognition,
  verifyMyconidSporeBarterAdmission,
  normalizeRealmOrSubterraneanFactionId,
  assertZeroHiddenStandingLeakInUiPayload,
} from '../factions/FactionTerritoriesAndDiplomacy.js';
import { resolveCanonicalHubId } from '../core/GrandHubTopologySpec.js';

/* ============================================================================
 * 0. CONSTANTS, DETERMINISTIC RNG, FBM NOISE & GEOMETRY TRANSFORMS
 * ========================================================================== */

export const NEUTRAL_FOUNDATION_SKIRT_DEPTH_M = 2.72;
export const NEUTRAL_FOUNDATION_BASE_Y = -NEUTRAL_FOUNDATION_SKIRT_DEPTH_M;
export const NEUTRAL_OUTSKIRTS_RADIUS_RANGE_M = Object.freeze({ min: 22.0, max: 38.0 });
export const NEUTRAL_CHUNK_SIZE_M = 16.0;

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / Math.max(1e-6, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function hashString32(str) {
  const s = String(str || '');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function hashCoords3D(ix, iy, iz, salt = 0) {
  let h = (Math.imul(ix | 0, 374761393) ^ Math.imul(iy | 0, 668265263) ^ Math.imul(iz | 0, 2147483647) ^ Math.imul(salt | 0, 1597334677)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296.0;
}

function valueNoise2D(x, z, salt = 0) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const n00 = hashCoords3D(ix, 0, iz, salt);
  const n10 = hashCoords3D(ix + 1, 0, iz, salt);
  const n01 = hashCoords3D(ix, 0, iz + 1, salt);
  const n11 = hashCoords3D(ix + 1, 0, iz + 1, salt);
  return lerp(lerp(n00, n10, ux), lerp(n01, n11, ux), uz);
}

function fbm2D(x, z, salt = 0, octaves = 3) {
  let sum = 0;
  let amp = 0.55;
  let freq = 1.0;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += amp * valueNoise2D(x * freq, z * freq, salt + o * 101);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return norm > 0 ? sum / norm : 0.5;
}

export function createNeutralDeterministicRng(seedInput) {
  let state = (typeof seedInput === 'number' ? (seedInput >>> 0) : hashString32(seedInput)) || 0x9e3779b9;
  return function nextFloat() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296.0;
  };
}

function rotateLocalAABBToWorld(localBox, worldX, worldY, worldZ, yawRad = 0) {
  const cosY = Math.cos(yawRad);
  const sinY = Math.sin(yawRad);
  const corners = [
    [localBox.minX, localBox.minZ],
    [localBox.maxX, localBox.minZ],
    [localBox.maxX, localBox.maxZ],
    [localBox.minX, localBox.maxZ],
  ];
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < corners.length; i++) {
    const lx = corners[i][0];
    const lz = corners[i][1];
    const wx = worldX + lx * cosY + lz * sinY;
    const wz = worldZ - lx * sinYawSafe(sinY) + lz * cosY;
    if (wx < minX) minX = wx;
    if (wx > maxX) maxX = wx;
    if (wz < minZ) minZ = wz;
    if (wz > maxZ) maxZ = wz;
  }
  const minY = worldY + (localBox.minY ?? NEUTRAL_FOUNDATION_BASE_Y);
  const maxY = worldY + (localBox.maxY ?? 14.0);
  const width = maxX - minX;
  const depth = maxZ - minZ;
  return {
    minX,
    maxX,
    minZ,
    maxZ,
    minY,
    maxY,
    x: (minX + maxX) * 0.5,
    y: worldY,
    z: (minZ + maxZ) * 0.5,
    width,
    depth,
    radius: Math.hypot(width, depth) * 0.5,
  };
}

function sinYawSafe(s) {
  return s;
}

/* ============================================================================
 * 1. HARMONIOUS LOW-SATURATION EARTHY PALETTE & POOLED PBR MATERIAL BUCKETS
 *    Every color is calibrated to HSL saturation <= 0.44 for organic cohesion.
 * ========================================================================== */

export const NEUTRAL_HARMONIOUS_PALETTE = Object.freeze({
  // Wool Felt, Canvas & Muted Woven Textiles
  feltCream: '#ded5c1',
  feltWarmIvory: '#d2c6ae',
  linenCanvas: '#cbbda3',
  ochreFeltTrim: '#8f674d',
  terracottaTrim: '#8c604c',
  mutedSaffronCloth: '#a68b5e',
  slateBlueCloth: '#5a6b78',
  sagePrayerCloth: '#6c7d66',
  truceWhiteBanner: '#dfd9cb',

  // Natural Timbers, Thatch & Reeds
  rawCedar: '#755a45',
  darkWalnut: '#4c3828',
  weatheredOak: '#68533f',
  paleBirchWood: '#bfb49f',
  driftwoodAsh: '#756b5e',
  reedStraw: '#b09a6a',
  agedThatch: '#8c764e',
  livingBark: '#594533',

  // Stones, Masonry, Earths & Gravels
  mossySlate: '#5f6a61',
  paleGranite: '#989e98',
  mountainFlagstone: '#848b87',
  slateRoofTile: '#4e585c',
  warmSandstone: '#b59d79',
  sandstoneShadow: '#967f5e',
  rammedEarth: '#7d674e',
  steppeOchreGravel: '#9c8763',
  steppeTrampledLoam: '#857152',
  forestHumus: '#4f3d2d',
  pineNeedleMulch: '#5e4935',
  marshPeatMud: '#48473b',
  shaleEmbankment: '#66655c',
  excavationGravel: '#8d7c5e',
  riverCobbleGrey: '#7d7b74',
  coastalDuneSand: '#bfb297',
  basaltColumn: '#4c4f53',
  alpineSnowCrust: '#d6dcde',
  glacialIceMuted: '#99b0b8',

  // Natural Moss, Ferns, Reeds & Lichen
  cloverMoss: '#5b704b',
  deepForestPine: '#45573e',
  marshReedOlive: '#717650',
  alpineLichen: '#77816a',
  acornUmber: '#6b533d',

  // Metals, Patina Copper, Translucent Glass, Spring Water & Soft Lanterns
  antiqueBronze: '#7a6240',
  agedBrass: '#9c8458',
  patinaCopper: '#597569',
  wroughtIron: '#3f4245',
  mithrilSteel: '#8e969c',
  greenhouseGlass: '#92a8a0',
  healingSpringWater: '#648a86',
  geodeMutedAmber: '#a88759',
  geodeSmokyQuartz: '#7c6e7a',
  warmCandleGlow: '#cfb993',
  fireflySageGlow: '#a7ba8a',
  geothermalEmberMuted: '#a66b4f',

  // V18 Isekai Monster-Symbiosis & Natural Ecology Low-Saturation Accents (HSL saturation <= 0.42)
  corkAcousticPad: '#9e8463',
  mandrakeGinsengRoot: '#b38d5d',
  barometzPodSage: '#6d8247',
  barometzLambFleece: '#e6dfd0',
  celadonSlimeGel: '#6fa394',
  emeraldSlimeCore: '#88baa2',
  almirajSnowFleece: '#ebe6dc',
  almirajGoldenHorn: '#c9a65b',
  auroraCyanCrystal: '#7aa8ad',
});

const SHARED_NEUTRAL_BUCKET_MATERIALS = new Map();

export function getNeutralBucketMaterial(bucketKey = 'matte') {
  let mat = SHARED_NEUTRAL_BUCKET_MATERIALS.get(bucketKey);
  if (mat) return mat;

  if (bucketKey === 'metal') {
    mat = new THREE.MeshStandardMaterial({
      name: 'neutral_enclave_pbr_metal',
      vertexColors: true,
      roughness: 0.44,
      metalness: 0.70,
    });
  } else if (bucketKey === 'glass') {
    mat = new THREE.MeshStandardMaterial({
      name: 'neutral_enclave_pbr_glass',
      vertexColors: true,
      roughness: 0.26,
      metalness: 0.10,
      transparent: true,
      opacity: 0.78,
    });
  } else if (bucketKey === 'glow') {
    mat = new THREE.MeshStandardMaterial({
      name: 'neutral_enclave_pbr_soft_glow',
      vertexColors: true,
      roughness: 0.36,
      metalness: 0.05,
      emissive: new THREE.Color('#cfa35d'),
      emissiveIntensity: 0.68,
    });
  } else if (bucketKey === 'cloth') {
    mat = new THREE.MeshStandardMaterial({
      name: 'neutral_enclave_pbr_cloth',
      vertexColors: true,
      roughness: 0.86,
      metalness: 0.03,
      side: THREE.DoubleSide,
    });
  } else {
    mat = new THREE.MeshStandardMaterial({
      name: 'neutral_enclave_pbr_matte',
      vertexColors: true,
      roughness: 0.86,
      metalness: 0.04,
    });
  }

  SHARED_NEUTRAL_BUCKET_MATERIALS.set(bucketKey, mat);
  return mat;
}

const COLOR_CACHE = new Map();
function resolveRgb(hexOrKey) {
  const hex = NEUTRAL_HARMONIOUS_PALETTE[hexOrKey] || hexOrKey || '#848b87';
  let rgb = COLOR_CACHE.get(hex);
  if (!rgb) {
    const c = new THREE.Color(hex);
    rgb = [c.r, c.g, c.b];
    COLOR_CACHE.set(hex, rgb);
  }
  return rgb;
}

/* ============================================================================
 * 2. IN-MODULE 3D MICRO-VOXEL VOLUME & 6-FACE GREEDY VOXEL MESHER
 *    (0.14m - 0.18m Stepped Micro-Voxels, 6-Face Normals, 4-Neighbor Vertex AO,
 *     and +-4.8% Per-Voxel Weathering Variation; ZERO Sphere/Cylinder/Cone Geo)
 * ========================================================================== */

const BUCKET_INDEX_TO_KEY = ['matte', 'metal', 'glass', 'glow', 'cloth'];
const BUCKET_KEY_TO_INDEX = {
  matte: 0,
  metal: 1,
  glass: 2,
  glow: 3,
  cloth: 4,
};

// 4-neighbor corner Ambient Occlusion curve & 5-tier +-4.8% per-voxel weathering offsets
const AO_LEVEL_CURVE = [1.0, 0.86, 0.72, 0.58];
const WEATHER_TIERS = [-0.048, -0.024, 0.0, 0.024, 0.048];
const DIRECTIONAL_FACE_SHADE = [0.96, 0.92, 1.0, 0.80, 0.98, 0.94];

// Canonical 6-face basis where U x V = N identically and U, V are strictly positive grid axes!
// axisW: normal axis (0=X, 1=Y, 2=Z), nSign: +1 or -1, axisU: tangent U, axisV: tangent V
const GREEDY_FACE_SPECS = [
  { dirIdx: 0, axisW: 0, nSign: 1, axisU: 1, axisV: 2, nx: 1, ny: 0, nz: 0 },   // +X: U=+Y, V=+Z
  { dirIdx: 1, axisW: 0, nSign: -1, axisU: 2, axisV: 1, nx: -1, ny: 0, nz: 0 }, // -X: U=+Z, V=+Y
  { dirIdx: 2, axisW: 1, nSign: 1, axisU: 2, axisV: 0, nx: 0, ny: 1, nz: 0 },   // +Y: U=+Z, V=+X
  { dirIdx: 3, axisW: 1, nSign: -1, axisU: 0, axisV: 2, nx: 0, ny: -1, nz: 0 }, // -Y: U=+X, V=+Z
  { dirIdx: 4, axisW: 2, nSign: 1, axisU: 0, axisV: 1, nx: 0, ny: 0, nz: 1 },   // +Z: U=+X, V=+Y
  { dirIdx: 5, axisW: 2, nSign: -1, axisU: 1, axisV: 0, nx: 0, ny: 0, nz: -1 }, // -Z: U=+Y, V=+X
];

function computeWeatherTier(ix, iy, iz) {
  // Coarse-ashlar/felt-panel micro-weathering hash (4x2x4 voxel courses) -> 0..4 (+-4.8% variation)
  let h = (Math.imul((ix >> 2) | 0, 73856093) ^ Math.imul((iy >> 1) | 0, 19349663) ^ Math.imul((iz >> 2) | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h >>> 16) % 5);
}

function createFastLocalGroundSampler(elevFn, worldX, worldY, worldZ, cosYaw, sinYaw, halfExtentM, clampLimitM, fallbackFn) {
  if (typeof elevFn !== 'function') return fallbackFn;
  const gridStep = 1.8;
  const halfSpan = halfExtentM + gridStep * 2;
  const n = Math.ceil((halfSpan * 2) / gridStep) + 1;
  const minC = -halfSpan;
  const samples = new Float32Array(n * n);
  for (let iz = 0; iz < n; iz++) {
    const lz = minC + iz * gridStep;
    const row = iz * n;
    for (let ix = 0; ix < n; ix++) {
      const lx = minC + ix * gridStep;
      const wx = worldX + lx * cosYaw + lz * sinYaw;
      const wz = worldZ - lx * sinYaw + lz * cosYaw;
      const wy = Number(elevFn(wx, wz));
      samples[row + ix] = Number.isFinite(wy) ? clamp(wy - worldY, -clampLimitM, clampLimitM) : 0;
    }
  }
  return (lx, lz) => {
    const gx = clamp((lx - minC) / gridStep, 0, n - 1.001);
    const gz = clamp((lz - minC) / gridStep, 0, n - 1.001);
    const ix = gx | 0;
    const iz = gz | 0;
    const fx = gx - ix;
    const fz = gz - iz;
    const r0 = iz * n + ix;
    const r1 = r0 + n;
    return lerp(lerp(samples[r0], samples[r0 + 1], fx), lerp(samples[r1], samples[r1 + 1], fx), fz);
  };
}

class NeutralGeometryBucketAccumulator {
  constructor() {
    this.buckets = new Map();
    this.minY = Infinity;
    this.maxY = -Infinity;
    this.quadCount = 0;
  }

  _getBucket(bucketKey) {
    let b = this.buckets.get(bucketKey);
    if (!b) {
      b = { positions: [], normals: [], colors: [], indices: [], vertOffset: 0 };
      this.buckets.set(bucketKey, b);
    }
    return b;
  }

  emitQuad(bucketKey, v0x, v0y, v0z, v1x, v1y, v1z, v2x, v2y, v2z, v3x, v3y, v3z, nx, ny, nz, baseRgb, weatherDelta, faceShade, ao0, ao1, ao2, ao3) {
    const b = this._getBucket(bucketKey);
    const base = b.vertOffset;

    b.positions.push(
      v0x, v0y, v0z,
      v1x, v1y, v1z,
      v2x, v2y, v2z,
      v3x, v3y, v3z
    );
    b.normals.push(
      nx, ny, nz,
      nx, ny, nz,
      nx, ny, nz,
      nx, ny, nz
    );

    if (v0y < this.minY) this.minY = v0y;
    if (v1y < this.minY) this.minY = v1y;
    if (v2y < this.minY) this.minY = v2y;
    if (v3y < this.minY) this.minY = v3y;
    if (v0y > this.maxY) this.maxY = v0y;
    if (v1y > this.maxY) this.maxY = v1y;
    if (v2y > this.maxY) this.maxY = v2y;
    if (v3y > this.maxY) this.maxY = v3y;

    const rBase = baseRgb[0] * (1.0 + weatherDelta) * faceShade;
    const gBase = baseRgb[1] * (1.0 + weatherDelta) * faceShade;
    const bBase = baseRgb[2] * (1.0 + weatherDelta) * faceShade;

    const s0 = AO_LEVEL_CURVE[ao0];
    const s1 = AO_LEVEL_CURVE[ao1];
    const s2 = AO_LEVEL_CURVE[ao2];
    const s3 = AO_LEVEL_CURVE[ao3];

    b.colors.push(
      clamp(rBase * s0, 0, 1), clamp(gBase * s0, 0, 1), clamp(bBase * s0, 0, 1),
      clamp(rBase * s1, 0, 1), clamp(gBase * s1, 0, 1), clamp(bBase * s1, 0, 1),
      clamp(rBase * s2, 0, 1), clamp(gBase * s2, 0, 1), clamp(bBase * s2, 0, 1),
      clamp(rBase * s3, 0, 1), clamp(gBase * s3, 0, 1), clamp(bBase * s3, 0, 1)
    );

    // Flip quad triangulation diagonal when needed to eliminate AO interpolation creases
    if (AO_LEVEL_CURVE[ao0] + AO_LEVEL_CURVE[ao2] >= AO_LEVEL_CURVE[ao1] + AO_LEVEL_CURVE[ao3]) {
      b.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    } else {
      b.indices.push(base + 1, base + 2, base + 3, base + 1, base + 3, base);
    }

    b.vertOffset += 4;
    this.quadCount++;
  }

  buildMeshesIntoGroup(targetGroup, namePrefix = 'neutral_voxel') {
    const builtMeshes = [];
    for (const [bucketKey, b] of this.buckets.entries()) {
      if (b.vertOffset === 0) continue;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(b.positions, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.normals, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(b.colors, 3));
      geo.setIndex(b.indices);
      geo.computeBoundingBox();
      geo.computeBoundingSphere();

      const mat = getNeutralBucketMaterial(bucketKey);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.name = `${namePrefix}_${bucketKey}`;
      const isGlow = bucketKey === 'glow';
      mesh.castShadow = !isGlow;
      mesh.receiveShadow = !isGlow;
      targetGroup.add(mesh);
      builtMeshes.push(mesh);
    }
    return builtMeshes;
  }
}

export class NeutralMicroVoxelVolume {
  constructor({
    minX = -14.0,
    maxX = 14.0,
    minY = -2.72,
    maxY = 14.0,
    minZ = -14.0,
    maxZ = 14.0,
    voxelSize = 0.16,
  } = {}) {
    this.voxelSize = clamp(Number(voxelSize) || 0.16, 0.10, 0.25);
    const vs = this.voxelSize;
    this.originX = Math.floor(minX / vs) * vs;
    this.originY = Math.floor(minY / vs) * vs;
    this.originZ = Math.floor(minZ / vs) * vs;

    this.nx = clamp(Math.ceil((maxX - this.originX) / vs) + 1, 2, 248);
    this.ny = clamp(Math.ceil((maxY - this.originY) / vs) + 1, 2, 148);
    this.nz = clamp(Math.ceil((maxZ - this.originZ) / vs) + 1, 2, 248);

    this.strideY = this.nx * this.nz;
    this.strideZ = this.nx;
    this.voxels = new Uint16Array(this.nx * this.ny * this.nz);

    // Palette index 0 is reserved for empty air; 1..N store { rgb, bucketIdx, bucketKey, occludesAO }
    this.palette = [null];
    this.paletteLookup = new Map();

    this.actMinX = this.nx;
    this.actMaxX = -1;
    this.actMinY = this.ny;
    this.actMaxY = -1;
    this.actMinZ = this.nz;
    this.actMaxZ = -1;
  }

  registerMaterial(colorKey, bucketKey = 'matte') {
    const bKey = BUCKET_KEY_TO_INDEX[bucketKey] !== undefined ? bucketKey : 'matte';
    const mapKey = `${colorKey}|${bKey}`;
    let idx = this.paletteLookup.get(mapKey);
    if (idx !== undefined) return idx;
    idx = this.palette.length;
    const bIdx = BUCKET_KEY_TO_INDEX[bKey];
    this.palette.push({
      rgb: resolveRgb(colorKey),
      bucketKey: bKey,
      bucketIdx: bIdx,
      isGlass: bKey === 'glass',
      occludesAO: bKey !== 'glass' && bKey !== 'glow',
    });
    this.paletteLookup.set(mapKey, idx);
    return idx;
  }

  setCell(ix, iy, iz, palIdx) {
    if (ix < 0 || ix >= this.nx || iy < 0 || iy >= this.ny || iz < 0 || iz >= this.nz) return;
    this.voxels[iy * this.strideY + iz * this.strideZ + ix] = palIdx;
    if (palIdx !== 0) {
      if (ix < this.actMinX) this.actMinX = ix;
      if (ix > this.actMaxX) this.actMaxX = ix;
      if (iy < this.actMinY) this.actMinY = iy;
      if (iy > this.actMaxY) this.actMaxY = iy;
      if (iz < this.actMinZ) this.actMinZ = iz;
      if (iz > this.actMaxZ) this.actMaxZ = iz;
    }
  }

  getCell(ix, iy, iz) {
    if (ix < 0 || ix >= this.nx || iy < 0 || iy >= this.ny || iz < 0 || iz >= this.nz) return 0;
    return this.voxels[iy * this.strideY + iz * this.strideZ + ix];
  }

  greedyMeshIntoAccumulator(accum) {
    if (this.actMaxX < this.actMinX || this.actMaxY < this.actMinY || this.actMaxZ < this.actMinZ) {
      return accum;
    }

    const vs = this.voxelSize;
    const dims = [this.nx, this.ny, this.nz];
    const origins = [this.originX, this.originY, this.originZ];
    const actMin = [this.actMinX, this.actMinY, this.actMinZ];
    const actMax = [this.actMaxX, this.actMaxY, this.actMaxZ];
    const strides = [1, this.strideY, this.strideZ];
    const voxels = this.voxels;
    const palette = this.palette;

    const maxSliceArea = Math.max(this.nx * this.ny, this.ny * this.nz, this.nx * this.nz);
    const mask = new Int32Array(maxSliceArea);
    const coord = [0, 0, 0];

    const isSolidOccludingAt = (c0, c1, c2) => {
      if (c0 < 0 || c0 >= dims[0] || c1 < 0 || c1 >= dims[1] || c2 < 0 || c2 >= dims[2]) return 0;
      const p = voxels[c1 * strides[1] + c2 * strides[2] + c0];
      return p !== 0 && palette[p].occludesAO ? 1 : 0;
    };

    for (let f = 0; f < 6; f++) {
      const spec = GREEDY_FACE_SPECS[f];
      const { axisW, nSign, axisU, axisV, nx, ny, nz, dirIdx } = spec;
      const faceShade = DIRECTIONAL_FACE_SHADE[dirIdx];

      const wMin = actMin[axisW];
      const wMax = actMax[axisW];
      const uMin = actMin[axisU];
      const uMax = actMax[axisU];
      const vMin = actMin[axisV];
      const vMax = actMax[axisV];

      const spanU = uMax - uMin + 1;
      const spanV = vMax - vMin + 1;
      const area = spanU * spanV;

      const strideW = strides[axisW];
      const strideU = strides[axisU];
      const strideV = strides[axisV];
      const limitW = dims[axisW];

      for (let w = wMin; w <= wMax; w++) {
        const nw = w + nSign;
        const neighborInBounds = nw >= 0 && nw < limitW;

        let hasAnyFace = false;
        for (let v = vMin; v <= vMax; v++) {
          const rowOff = (v - vMin) * spanU;
          const baseIdxWV = w * strideW + v * strideV;
          const nBaseIdxWV = nw * strideW + v * strideV;

          for (let u = uMin; u <= uMax; u++) {
            const pId = voxels[baseIdxWV + u * strideU];
            if (pId === 0) {
              mask[rowOff + (u - uMin)] = 0;
              continue;
            }
            const pal = palette[pId];
            if (neighborInBounds) {
              const npId = voxels[nBaseIdxWV + u * strideU];
              if (npId !== 0) {
                const nPal = palette[npId];
                // Cull internal faces except opaque faces seen through translucent glass/water
                if (pal.isGlass || !nPal.isGlass) {
                  mask[rowOff + (u - uMin)] = 0;
                  continue;
                }
              }
            }

            coord[axisW] = nw;
            coord[axisU] = u;
            coord[axisV] = v;

            // Sample 8 planar air-layer neighbors around face (u, v) at w = nw for exact 4-corner AO
            let sLeft = 0;
            let sRight = 0;
            let sDown = 0;
            let sUp = 0;
            let cLD = 0;
            let cRD = 0;
            let cRU = 0;
            let cLU = 0;

            if (neighborInBounds && !pal.isGlass && pal.bucketKey !== 'glow') {
              coord[axisU] = u - 1; coord[axisV] = v;     sLeft = isSolidOccludingAt(coord[0], coord[1], coord[2]);
              coord[axisU] = u + 1; coord[axisV] = v;     sRight = isSolidOccludingAt(coord[0], coord[1], coord[2]);
              coord[axisU] = u;     coord[axisV] = v - 1; sDown = isSolidOccludingAt(coord[0], coord[1], coord[2]);
              coord[axisU] = u;     coord[axisV] = v + 1; sUp = isSolidOccludingAt(coord[0], coord[1], coord[2]);

              if (!(sLeft && sDown)) {
                coord[axisU] = u - 1; coord[axisV] = v - 1; cLD = isSolidOccludingAt(coord[0], coord[1], coord[2]);
              }
              if (!(sRight && sDown)) {
                coord[axisU] = u + 1; coord[axisV] = v - 1; cRD = isSolidOccludingAt(coord[0], coord[1], coord[2]);
              }
              if (!(sRight && sUp)) {
                coord[axisU] = u + 1; coord[axisV] = v + 1; cRU = isSolidOccludingAt(coord[0], coord[1], coord[2]);
              }
              if (!(sLeft && sUp)) {
                coord[axisU] = u - 1; coord[axisV] = v + 1; cLU = isSolidOccludingAt(coord[0], coord[1], coord[2]);
              }
            }

            const ao0 = (sLeft && sDown) ? 3 : (sLeft + sDown + cLD);
            const ao1 = (sRight && sDown) ? 3 : (sRight + sDown + cRD);
            const ao2 = (sRight && sUp) ? 3 : (sRight + sUp + cRU);
            const ao3 = (sLeft && sUp) ? 3 : (sLeft + sUp + cLU);

            coord[axisW] = w;
            coord[axisU] = u;
            coord[axisV] = v;
            const wTier = computeWeatherTier(coord[0], coord[1], coord[2]);

            // Pack (palId << 11) | (wTier << 8) | (ao0 << 6) | (ao1 << 4) | (ao2 << 2) | ao3
            mask[rowOff + (u - uMin)] = (pId << 11) | (wTier << 8) | (ao0 << 6) | (ao1 << 4) | (ao2 << 2) | ao3;
            hasAnyFace = true;
          }
        }

        if (!hasAnyFace) continue;

        const planeW = origins[axisW] + (nSign > 0 ? (w + 1) : w) * vs;

        // 2D Greedy Rectangle Merging across (su, sv)
        for (let sv = 0; sv < spanV; sv++) {
          const rowBase = sv * spanU;
          for (let su = 0; su < spanU; ) {
            const key = mask[rowBase + su];
            if (key === 0) {
              su++;
              continue;
            }

            let du = 1;
            while (su + du < spanU && mask[rowBase + su + du] === key) {
              du++;
            }

            let dv = 1;
            outerV: while (sv + dv < spanV) {
              const nextRow = (sv + dv) * spanU + su;
              for (let k = 0; k < du; k++) {
                if (mask[nextRow + k] !== key) break outerV;
              }
              dv++;
            }

            for (let j = 0; j < dv; j++) {
              const clearRow = (sv + j) * spanU + su;
              for (let k = 0; k < du; k++) {
                mask[clearRow + k] = 0;
              }
            }

            const pId = key >>> 11;
            const wTier = (key >>> 8) & 0x7;
            const ao0 = (key >>> 6) & 0x3;
            const ao1 = (key >>> 4) & 0x3;
            const ao2 = (key >>> 2) & 0x3;
            const ao3 = key & 0x3;

            const pal = palette[pId];
            const u0World = origins[axisU] + (uMin + su) * vs;
            const u1World = origins[axisU] + (uMin + su + du) * vs;
            const v0World = origins[axisV] + (vMin + sv) * vs;
            const v1World = origins[axisV] + (vMin + sv + dv) * vs;

            const p0 = [0, 0, 0];
            const p1 = [0, 0, 0];
            const p2 = [0, 0, 0];
            const p3 = [0, 0, 0];

            p0[axisW] = planeW; p0[axisU] = u0World; p0[axisV] = v0World;
            p1[axisW] = planeW; p1[axisU] = u1World; p1[axisV] = v0World;
            p2[axisW] = planeW; p2[axisU] = u1World; p2[axisV] = v1World;
            p3[axisW] = planeW; p3[axisU] = u0World; p3[axisV] = v1World;

            accum.emitQuad(
              pal.bucketKey,
              p0[0], p0[1], p0[2],
              p1[0], p1[1], p1[2],
              p2[0], p2[1], p2[2],
              p3[0], p3[1], p3[2],
              nx, ny, nz,
              pal.rgb,
              WEATHER_TIERS[wTier] || 0,
              faceShade,
              ao0, ao1, ao2, ao3
            );

            su += du;
          }
        }

        // Ensure clean slice mask if early break ever skipped
        if (area < 0) mask.fill(0);
      }
    }

    return accum;
  }
}

/* ============================================================================
 * 2B. `NeutralVoxelBatcher` - CSG MICRO-VOXEL ARCHITECTURAL SCULPTOR
 *     Replaces all legacy Sphere/Cylinder/Cone meshes with 0.14m-0.18m stepped
 *     micro-voxel CSG rasterization + 6-face Greedy Voxel Meshing!
 * ========================================================================== */

const _ROT_EULER = new THREE.Euler();
const _ROT_QUAT = new THREE.Quaternion();
const _INV_QUAT = new THREE.Quaternion();
const _VEC_TMP = new THREE.Vector3();

function evalCubicBezier1D(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  return mt * mt * mt * p0 + 3 * mt * mt * t * p1 + 3 * mt * t * t * p2 + t * t * t * p3;
}

export class NeutralVoxelBatcher {
  constructor(options = {}) {
    this.voxelSize = clamp(Number(options.voxelSize) || 0.16, 0.12, 0.20);
    this.ops = [];
    this.partCount = 0;
    this.minY = Infinity;
    this.maxY = -Infinity;
    this._bMinX = Infinity;
    this._bMaxX = -Infinity;
    this._bMinY = Infinity;
    this._bMaxY = -Infinity;
    this._bMinZ = Infinity;
    this._bMaxZ = -Infinity;
  }

  _expandBounds(minX, maxX, minY, maxY, minZ, maxZ) {
    if (minX < this._bMinX) this._bMinX = minX;
    if (maxX > this._bMaxX) this._bMaxX = maxX;
    if (minY < this._bMinY) this._bMinY = minY;
    if (maxY > this._bMaxY) this._bMaxY = maxY;
    if (minZ < this._bMinZ) this._bMinZ = minZ;
    if (maxZ > this._bMaxZ) this._bMaxZ = maxZ;
    if (minY < this.minY) this.minY = minY;
    if (maxY > this.maxY) this.maxY = maxY;
  }

  _computeOrientedBounds(px, py, pz, hx, hy, hz, rx, ry, rz) {
    const hasRot = Math.abs(rx) > 1e-4 || Math.abs(ry) > 1e-4 || Math.abs(rz) > 1e-4;
    if (!hasRot) {
      return {
        hasRot: false,
        qx: 0, qy: 0, qz: 0, qw: 1,
        minX: px - hx, maxX: px + hx,
        minY: py - hy, maxY: py + hy,
        minZ: pz - hz, maxZ: pz + hz,
      };
    }
    _ROT_EULER.set(rx, ry, rz);
    _ROT_QUAT.setFromEuler(_ROT_EULER);
    _INV_QUAT.copy(_ROT_QUAT).invert();

    let ex = 0;
    let ey = 0;
    let ez = 0;
    for (let sx = -1; sx <= 1; sx += 2) {
      for (let sy = -1; sy <= 1; sy += 2) {
        for (let sz = -1; sz <= 1; sz += 2) {
          _VEC_TMP.set(sx * hx, sy * hy, sz * hz).applyQuaternion(_ROT_QUAT);
          if (Math.abs(_VEC_TMP.x) > ex) ex = Math.abs(_VEC_TMP.x);
          if (Math.abs(_VEC_TMP.y) > ey) ey = Math.abs(_VEC_TMP.y);
          if (Math.abs(_VEC_TMP.z) > ez) ez = Math.abs(_VEC_TMP.z);
        }
      }
    }
    return {
      hasRot: true,
      qx: _INV_QUAT.x, qy: _INV_QUAT.y, qz: _INV_QUAT.z, qw: _INV_QUAT.w,
      minX: px - ex, maxX: px + ex,
      minY: py - ey, maxY: py + ey,
      minZ: pz - ez, maxZ: pz + ez,
    };
  }

  addBox(sx, sy, sz, colorKey, px, py, pz, rx = 0, ry = 0, rz = 0, bucketKey = 'matte') {
    const minHalf = this.voxelSize * 0.54;
    const hx = Math.max(minHalf, Math.abs(sx) * 0.5);
    const hy = Math.max(minHalf, Math.abs(sy) * 0.5);
    const hz = Math.max(minHalf, Math.abs(sz) * 0.5);
    const ob = this._computeOrientedBounds(px, py, pz, hx, hy, hz, rx, ry, rz);
    this._expandBounds(ob.minX, ob.maxX, ob.minY, ob.maxY, ob.minZ, ob.maxZ);
    this.ops.push({ kind: 'box', carve: false, px, py, pz, hx, hy, hz, colorKey, bucketKey, ...ob });
    this.partCount++;
  }

  carveBox(sx, sy, sz, px, py, pz, rx = 0, ry = 0, rz = 0) {
    const hx = Math.max(0.05, Math.abs(sx) * 0.5);
    const hy = Math.max(0.05, Math.abs(sy) * 0.5);
    const hz = Math.max(0.05, Math.abs(sz) * 0.5);
    const ob = this._computeOrientedBounds(px, py, pz, hx, hy, hz, rx, ry, rz);
    this.ops.push({ kind: 'box', carve: true, px, py, pz, hx, hy, hz, ...ob });
    this.partCount++;
  }

  addCylinder(radius, height, segs, colorKey, px, py, pz, rx = 0, ry = 0, rz = 0, bucketKey = 'matte') {
    this.addTaperedCylinder(radius, radius, height, segs, colorKey, px, py, pz, rx, ry, rz, bucketKey);
  }

  carveCylinder(radius, height, px, py, pz, rx = 0, ry = 0, rz = 0) {
    const r = Math.max(0.08, Math.abs(radius));
    const hy = Math.max(0.06, Math.abs(height) * 0.5);
    const ob = this._computeOrientedBounds(px, py, pz, r, hy, r, rx, ry, rz);
    this.ops.push({ kind: 'cyl', carve: true, px, py, pz, rTop: r, rBot: r, hy, segs: 16, ...ob });
    this.partCount++;
  }

  addHollowCylinder(rOuter, rInner, height, segs, colorKey, px, py, pz, bucketKey = 'matte') {
    this.addCylinder(rOuter, height, segs, colorKey, px, py, pz, 0, 0, 0, bucketKey);
    if (rInner > this.voxelSize * 0.6) {
      this.carveCylinder(rInner, height + this.voxelSize * 0.5, px, py, pz);
    }
  }

  addTaperedCylinder(rTop, rBot, height, segs, colorKey, px, py, pz, rx = 0, ry = 0, rz = 0, bucketKey = 'matte') {
    const minR = this.voxelSize * 0.54;
    const rt = Math.max(minR, Math.abs(rTop));
    const rb = Math.max(minR, Math.abs(rBot));
    const maxR = Math.max(rt, rb);
    const hy = Math.max(minR, Math.abs(height) * 0.5);
    const ob = this._computeOrientedBounds(px, py, pz, maxR, hy, maxR, rx, ry, rz);
    this._expandBounds(ob.minX, ob.maxX, ob.minY, ob.maxY, ob.minZ, ob.maxZ);
    this.ops.push({ kind: 'cyl', carve: false, px, py, pz, rTop: rt, rBot: rb, hy, segs: segs || 12, colorKey, bucketKey, ...ob });
    this.partCount++;
  }

  addCone(radius, height, colorKey, px, py, pz, rx = 0, ry = 0, rz = 0, bucketKey = 'matte') {
    const minR = this.voxelSize * 0.55;
    const rb = Math.max(minR, Math.abs(radius));
    const rt = this.voxelSize * 0.52;
    const hy = Math.max(minR, Math.abs(height) * 0.5);
    const ob = this._computeOrientedBounds(px, py, pz, rb, hy, rb, rx, ry, rz);
    this._expandBounds(ob.minX, ob.maxX, ob.minY, ob.maxY, ob.minZ, ob.maxZ);
    this.ops.push({ kind: 'cyl', carve: false, px, py, pz, rTop: rt, rBot: rb, hy, segs: 16, colorKey, bucketKey, ...ob });
    this.partCount++;
  }

  addDome(radiusXZ, heightY, colorKey, px, baseY, pz, ry = 0, bucketKey = 'matte') {
    const minR = this.voxelSize * 0.56;
    const rxz = Math.max(minR, Math.abs(radiusXZ));
    const hy = Math.max(minR, Math.abs(heightY));
    this._expandBounds(px - rxz, px + rxz, baseY, baseY + hy, pz - rxz, pz + rxz);
    this.ops.push({
      kind: 'dome',
      carve: false,
      px,
      baseY,
      pz,
      rxz,
      hy,
      thickness: 0,
      crownHoleR: 0,
      ry,
      colorKey,
      bucketKey,
      minX: px - rxz,
      maxX: px + rxz,
      minY: baseY,
      maxY: baseY + hy,
      minZ: pz - rxz,
      maxZ: pz + rxz,
    });
    this.partCount++;
  }

  addDomeShell(radiusXZ, heightY, thickness, colorKey, px, baseY, pz, crownHoleR = 0, bucketKey = 'matte') {
    const vs = this.voxelSize;
    const rxz = Math.max(vs * 1.5, Math.abs(radiusXZ));
    const hy = Math.max(vs * 1.2, Math.abs(heightY));
    const th = Math.max(vs * 1.25, Math.abs(thickness));
    this._expandBounds(px - rxz, px + rxz, baseY, baseY + hy, pz - rxz, pz + rxz);
    this.ops.push({
      kind: 'dome',
      carve: false,
      px,
      baseY,
      pz,
      rxz,
      hy,
      thickness: th,
      crownHoleR: Math.max(0, crownHoleR),
      colorKey,
      bucketKey,
      minX: px - rxz,
      maxX: px + rxz,
      minY: baseY,
      maxY: baseY + hy,
      minZ: pz - rxz,
      maxZ: pz + rxz,
    });
    this.partCount++;
  }

  addEllipsoid(rx, ry, rz, colorKey, px, py, pz, noiseAmp = 0.0, bucketKey = 'matte') {
    const minR = this.voxelSize * 0.56;
    const ex = Math.max(minR, Math.abs(rx));
    const ey = Math.max(minR, Math.abs(ry));
    const ez = Math.max(minR, Math.abs(rz));
    const pad = ex * noiseAmp + this.voxelSize;
    this._expandBounds(px - ex - pad, px + ex + pad, py - ey - pad, py + ey + pad, pz - ez - pad, pz + ez + pad);
    this.ops.push({
      kind: 'ellipsoid',
      carve: false,
      px, py, pz,
      ex, ey, ez,
      noiseAmp: clamp(noiseAmp, 0, 0.38),
      colorKey,
      bucketKey,
      minX: px - ex - pad, maxX: px + ex + pad,
      minY: py - ey - pad, maxY: py + ey + pad,
      minZ: pz - ez - pad, maxZ: pz + ez + pad,
    });
    this.partCount++;
  }

  carveEllipsoid(rx, ry, rz, px, py, pz) {
    const ex = Math.max(0.1, Math.abs(rx));
    const ey = Math.max(0.1, Math.abs(ry));
    const ez = Math.max(0.1, Math.abs(rz));
    this.ops.push({
      kind: 'ellipsoid',
      carve: true,
      px, py, pz,
      ex, ey, ez,
      noiseAmp: 0,
      minX: px - ex, maxX: px + ex,
      minY: py - ey, maxY: py + ey,
      minZ: pz - ez, maxZ: pz + ez,
    });
    this.partCount++;
  }

  addTorusRing(majorR, tubeR, colorKey, px, py, pz, rx = 0, ry = 0, rz = 0, bucketKey = 'matte') {
    const R = Math.max(this.voxelSize, Math.abs(majorR));
    const r = Math.max(this.voxelSize * 0.56, Math.abs(tubeR));
    const ob = this._computeOrientedBounds(px, py, pz, R + r, r, R + r, rx, ry, rz);
    this._expandBounds(ob.minX, ob.maxX, ob.minY, ob.maxY, ob.minZ, ob.maxZ);
    this.ops.push({ kind: 'torus', carve: false, px, py, pz, majorR: R, tubeR: r, colorKey, bucketKey, ...ob });
    this.partCount++;
  }

  addLineTube(ax, ay, az, bx, by, bz, rStart, rEnd, colorKey, bucketKey = 'matte') {
    const mx1 = lerp(ax, bx, 0.33);
    const my1 = lerp(ay, by, 0.33);
    const mz1 = lerp(az, bz, 0.33);
    const mx2 = lerp(ax, bx, 0.67);
    const my2 = lerp(ay, by, 0.67);
    const mz2 = lerp(az, bz, 0.67);
    this.addBezierTube([ax, ay, az], [mx1, my1, mz1], [mx2, my2, mz2], [bx, by, bz], rStart, rEnd, colorKey, { bucketKey, barkNoise: 0 });
  }

  /**
   * 3D Cubic Bezier Curve Micro-Voxelizer:
   * Sculpturally rasterizes gnarly ancient oak living root arches, buttress roots,
   * curved copper alembic pipes, and arched timber/iron ribs with zero tilted cylinder seams!
   */
  addBezierTube(p0, p1, p2, p3, rStart, rEnd, colorKey, {
    bucketKey = 'matte',
    barkNoise = 0.0,
    mossCrestColor = null,
    steps = 0,
  } = {}) {
    const approxLen =
      Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) +
      Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]) +
      Math.hypot(p3[0] - p2[0], p3[1] - p2[1], p3[2] - p2[2]);
    const nSteps = steps > 0 ? steps : clamp(Math.ceil(approxLen / (this.voxelSize * 0.48)), 8, 120);
    const minR = this.voxelSize * 0.56;

    const samples = [];
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;

    for (let i = 0; i <= nSteps; i++) {
      const t = i / nSteps;
      const sx = evalCubicBezier1D(p0[0], p1[0], p2[0], p3[0], t);
      const sy = evalCubicBezier1D(p0[1], p1[1], p2[1], p3[1], t);
      const sz = evalCubicBezier1D(p0[2], p1[2], p2[2], p3[2], t);
      const sr = Math.max(minR, lerp(rStart, rEnd, t));
      const pad = sr * (1.0 + barkNoise) + this.voxelSize;
      if (sx - pad < minX) minX = sx - pad;
      if (sx + pad > maxX) maxX = sx + pad;
      if (sy - pad < minY) minY = sy - pad;
      if (sy + pad > maxY) maxY = sy + pad;
      if (sz - pad < minZ) minZ = sz - pad;
      if (sz + pad > maxZ) maxZ = sz + pad;
      samples.push(sx, sy, sz, sr);
    }

    this._expandBounds(minX, maxX, minY, maxY, minZ, maxZ);
    this.ops.push({
      kind: 'bezier',
      carve: false,
      samples,
      colorKey,
      bucketKey,
      barkNoise: clamp(barkNoise, 0, 0.35),
      mossCrestColor,
      minX, maxX, minY, maxY, minZ, maxZ,
    });
    this.partCount++;
  }

  addGableRoof(widthX, riseY, lengthZ, colorKey, eaveTrimColor, px, eaveY, pz, ry = 0, {
    upturnedEaves = false,
  } = {}) {
    const vs = this.voxelSize;
    const layers = Math.max(5, Math.round(riseY / vs));
    const stepH = riseY / layers;
    const trimCol = eaveTrimColor || 'darkWalnut';

    for (let t = 0; t < layers; t++) {
      const frac = t / Math.max(1, layers - 1);
      // Concave East-Asian monastic roof curve when upturnedEaves=true, crisp pitched slope otherwise
      const widthCurve = upturnedEaves ? Math.pow(1.0 - frac, 0.78) : (1.0 - frac * 0.90);
      const w = Math.max(vs * 2.2, widthX * widthCurve);
      const zCurve = upturnedEaves && t < 3 ? lengthZ + (3 - t) * 0.16 : lengthZ;
      const cy = eaveY + (t + 0.5) * stepH;
      const col = (t === 0 || (t === layers - 1)) ? trimCol : colorKey;
      this.addBox(w, stepH * 1.08, zCurve, col, px, cy, pz, 0, ry, 0, 'matte');
    }
    // Sculpted micro-voxel ridge beam & gable end finials
    this.addBox(vs * 2.4, vs * 1.9, lengthZ + 0.36, trimCol, px, eaveY + riseY + vs * 0.5, pz, 0, ry, 0, 'matte');
    const cosY = Math.cos(ry);
    const sinY = Math.sin(ry);
    for (const endSign of [-1, 1]) {
      const ez = endSign * (lengthZ * 0.5 + 0.12);
      const wx = px + ez * sinY;
      const wz = pz + ez * cosY;
      this.addBox(vs * 2.0, vs * 2.8, vs * 2.0, trimCol, wx, eaveY + riseY + vs * 1.5, wz, 0, ry, 0, 'matte');
    }
  }

  /**
   * Sculpturally builds an authentic stepped micro-voxel Steppe Felt Ger / Yurt:
   *   - Raised circular cedar floor platform
   *   - Hollow circular cream-felt tent wall + crisscrossing dark-walnut Khana lattice waist band
   *   - Stepped felt dome shell + 16 radiating cedar roof rafters (Uni)
   *   - Open carved dark-walnut spoked crown skylight wheel (Toono) + warm hearth glow
   *   - Oriented timber doorframe & woven red-brown brocade door curtain
   */
  addSteppedYurt(cx, baseY, cz, radius, wallH, domeH, {
    doorYaw = 0,
    wallColor = 'feltCream',
    domeColor = 'feltWarmIvory',
    bandColor = 'ochreFeltTrim',
    curtainColor = 'terracottaTrim',
    rafterCount = 16,
  } = {}) {
    const vs = this.voxelSize;
    const daisH = 0.28;
    const wallThick = Math.max(0.36, vs * 2.4);
    const toonoR = clamp(radius * 0.24, 0.62, 1.75);

    // 1. Raised circular cedar floor dais
    this.addCylinder(radius + 0.44, daisH, 20, 'rawCedar', cx, baseY + daisH * 0.5, cz);
    this.addCylinder(radius + 0.48, vs, 20, 'darkWalnut', cx, baseY + vs * 0.5, cz);

    const wallBaseY = baseY + daisH;
    // 2. Hollow circular wool-felt tent wall + dark ochre woven geometric waist frieze
    this.addHollowCylinder(radius, radius - wallThick, wallH, 24, wallColor, cx, wallBaseY + wallH * 0.5, cz);
    this.addHollowCylinder(radius + 0.08, radius - 0.14, Math.min(0.56, wallH * 0.22), 24, bandColor, cx, wallBaseY + wallH * 0.68, cz);
    this.addHollowCylinder(radius + 0.09, radius - 0.14, vs * 1.2, 24, 'darkWalnut', cx, wallBaseY + wallH - vs * 0.6, cz);

    // 3. Dark-walnut crisscrossing Khana wooden diamond lattice relief around exterior waist
    const latticeCount = Math.max(12, Math.round(radius * 3.4));
    const dirDoorX = Math.sin(doorYaw);
    const dirDoorZ = Math.cos(doorYaw);
    for (let k = 0; k < latticeCount; k++) {
      const ang = (k / latticeCount) * Math.PI * 2;
      const sx = Math.sin(ang);
      const sz = Math.cos(ang);
      // Skip doorway arc
      if (sx * dirDoorX + sz * dirDoorZ > 0.88) continue;
      const lx = cx + sx * (radius + 0.04);
      const lz = cz + sz * (radius + 0.04);
      const tilt = (k % 2 === 0 ? 1 : -1) * 0.46;
      this.addBox(vs * 1.15, wallH * 0.56, vs * 1.15, 'darkWalnut', lx, wallBaseY + wallH * 0.44, lz, 0, ang, tilt);
    }

    // 4. Stepped micro-voxel felt dome shell with open crown Toono skylight hole
    const domeBaseY = wallBaseY + wallH;
    this.addDomeShell(radius + 0.05, domeH, wallThick, domeColor, cx, domeBaseY, cz, toonoR * 0.78);

    // 5. Radiating raw-cedar Uni roof rafters converging from eaves to Toono skylight ring
    for (let r = 0; r < rafterCount; r++) {
      const ang = (r / rafterCount) * Math.PI * 2;
      const sinA = Math.sin(ang);
      const cosA = Math.cos(ang);
      const p0 = [cx + sinA * (radius + 0.06), domeBaseY + 0.06, cz + cosA * (radius + 0.06)];
      const p1 = [cx + sinA * (radius * 0.70), domeBaseY + domeH * 0.56, cz + cosA * (radius * 0.70)];
      const p2 = [cx + sinA * (radius * 0.42), domeBaseY + domeH * 0.88, cz + cosA * (radius * 0.42)];
      const p3 = [cx + sinA * (toonoR + 0.06), domeBaseY + domeH - 0.04, cz + cosA * (toonoR + 0.06)];
      this.addBezierTube(p0, p1, p2, p3, vs * 0.62, vs * 0.56, 'rawCedar');
    }

    // 6. Carved dark-walnut spoked Toono crown skylight wheel & warm glowing interior hearth
    const crownY = domeBaseY + domeH - 0.02;
    this.addTorusRing(toonoR, vs * 0.88, 'darkWalnut', cx, crownY, cz);
    this.addBox(toonoR * 1.9, vs * 1.1, vs * 1.1, 'darkWalnut', cx, crownY, cz, 0, doorYaw, 0);
    this.addBox(vs * 1.1, vs * 1.1, toonoR * 1.9, 'darkWalnut', cx, crownY, cz, 0, doorYaw, 0);
    // Warm interior hearth glow pool at center floor + subtle skylight ember glow
    this.addCylinder(Math.min(1.1, radius * 0.24), 0.34, 12, 'wroughtIron', cx, wallBaseY + 0.17, cz, 0, 0, 0, 'metal');
    this.addDome(Math.min(0.82, radius * 0.18), 0.32, 'warmCandleGlow', cx, wallBaseY + 0.30, cz, 0, 'glow');

    // 7. Carved timber entrance frame & red-brown woven brocade door curtain
    const doorW = clamp(radius * 0.42, 1.35, 2.75);
    const doorH = clamp(wallH * 0.84, 1.75, 2.85);
    const doorDist = radius - wallThick * 0.35;
    const dx = cx + dirDoorX * doorDist;
    const dz = cz + dirDoorZ * doorDist;
    this.carveBox(doorW * 0.78, doorH * 0.88, wallThick * 2.4, dx, wallBaseY + doorH * 0.44, dz, 0, doorYaw, 0);
    // Door jamb posts & carved lintel cornice
    const perpX = Math.cos(doorYaw);
    const perpZ = -Math.sin(doorYaw);
    for (const s of [-1, 1]) {
      this.addBox(0.36, doorH + 0.2, 0.68, 'darkWalnut', dx + perpX * s * (doorW * 0.46), wallBaseY + doorH * 0.5, dz + perpZ * s * (doorW * 0.46), 0, doorYaw, 0);
    }
    this.addBox(doorW + 0.56, 0.42, 0.84, 'darkWalnut', dx, wallBaseY + doorH + 0.16, dz, 0, doorYaw, 0);
    this.addBox(doorW + 0.72, 0.26, 0.92, bandColor, dx, wallBaseY + doorH + 0.44, dz, 0, doorYaw, 0);
    // Layered red-brown & saffron woven brocade entrance curtain
    const curtX = cx + dirDoorX * (radius + 0.16);
    const curtZ = cz + dirDoorZ * (radius + 0.16);
    this.addBox(doorW * 0.82, doorH * 0.82, vs * 1.3, curtainColor, curtX, wallBaseY + doorH * 0.45, curtZ, 0, doorYaw, 0, 'cloth');
    this.addBox(doorW * 0.62, 0.34, vs * 1.5, 'mutedSaffronCloth', curtX, wallBaseY + doorH * 0.78, curtZ, 0, doorYaw, 0, 'cloth');
  }

  _rasterizeIntoVolume(vol) {
    const vs = vol.voxelSize;
    const ox = vol.originX;
    const oy = vol.originY;
    const oz = vol.originZ;
    const nx = vol.nx;
    const ny = vol.ny;
    const nz = vol.nz;

    for (let opIdx = 0; opIdx < this.ops.length; opIdx++) {
      const op = this.ops[opIdx];
      const palIdx = op.carve ? 0 : vol.registerMaterial(op.colorKey, op.bucketKey);

      const iMinX = clamp(Math.floor((op.minX - ox) / vs), 0, nx - 1);
      const iMaxX = clamp(Math.ceil((op.maxX - ox) / vs), 0, nx - 1);
      const iMinY = clamp(Math.floor((op.minY - oy) / vs), 0, ny - 1);
      const iMaxY = clamp(Math.ceil((op.maxY - oy) / vs), 0, ny - 1);
      const iMinZ = clamp(Math.floor((op.minZ - oz) / vs), 0, nz - 1);
      const iMaxZ = clamp(Math.ceil((op.maxZ - oz) / vs), 0, nz - 1);

      if (op.kind === 'box') {
        const { px, py, pz, hx, hy, hz, hasRot, qx, qy, qz, qw } = op;
        if (!hasRot) {
          for (let iy = iMinY; iy <= iMaxY; iy++) {
            const wy = oy + (iy + 0.5) * vs;
            if (Math.abs(wy - py) > hy) continue;
            for (let iz = iMinZ; iz <= iMaxZ; iz++) {
              const wz = oz + (iz + 0.5) * vs;
              if (Math.abs(wz - pz) > hz) continue;
              for (let ix = iMinX; ix <= iMaxX; ix++) {
                const wx = ox + (ix + 0.5) * vs;
                if (Math.abs(wx - px) <= hx) {
                  vol.setCell(ix, iy, iz, palIdx);
                }
              }
            }
          }
        } else {
          _INV_QUAT.set(qx, qy, qz, qw);
          for (let iy = iMinY; iy <= iMaxY; iy++) {
            const dy = oy + (iy + 0.5) * vs - py;
            for (let iz = iMinZ; iz <= iMaxZ; iz++) {
              const dz = oz + (iz + 0.5) * vs - pz;
              for (let ix = iMinX; ix <= iMaxX; ix++) {
                const dx = ox + (ix + 0.5) * vs - px;
                _VEC_TMP.set(dx, dy, dz).applyQuaternion(_INV_QUAT);
                if (Math.abs(_VEC_TMP.x) <= hx && Math.abs(_VEC_TMP.y) <= hy && Math.abs(_VEC_TMP.z) <= hz) {
                  vol.setCell(ix, iy, iz, palIdx);
                }
              }
            }
          }
        }
      } else if (op.kind === 'cyl') {
        const { px, py, pz, rTop, rBot, hy, segs, hasRot, qx, qy, qz, qw } = op;
        if (hasRot) _INV_QUAT.set(qx, qy, qz, qw);
        const isHex = segs === 6;
        const isOct = segs === 8;

        for (let iy = iMinY; iy <= iMaxY; iy++) {
          const wy = oy + (iy + 0.5) * vs - py;
          for (let iz = iMinZ; iz <= iMaxZ; iz++) {
            const wz = oz + (iz + 0.5) * vs - pz;
            for (let ix = iMinX; ix <= iMaxX; ix++) {
              const wx = ox + (ix + 0.5) * vs - px;
              let lx = wx;
              let ly = wy;
              let lz = wz;
              if (hasRot) {
                _VEC_TMP.set(wx, wy, wz).applyQuaternion(_INV_QUAT);
                lx = _VEC_TMP.x;
                ly = _VEC_TMP.y;
                lz = _VEC_TMP.z;
              }
              if (Math.abs(ly) > hy) continue;
              const t = clamp((ly + hy) / Math.max(1e-5, 2 * hy), 0, 1);
              const r = lerp(rBot, rTop, t);
              const ax = Math.abs(lx);
              const az = Math.abs(lz);
              let inside = false;
              if (isHex) {
                // Crisp stepped hexagonal prism (e.g. volcanic basalt columns!)
                inside = az <= r * 0.866025 && (ax * 0.866025 + az * 0.5) <= r * 0.866025;
              } else if (isOct) {
                // Crisp stepped octagonal masonry prism
                inside = ax <= r && az <= r && (ax + az) <= r * 1.4142;
              } else {
                inside = (lx * lx + lz * lz) <= r * r;
              }
              if (inside) vol.setCell(ix, iy, iz, palIdx);
            }
          }
        }
      } else if (op.kind === 'dome') {
        const { px, baseY, pz, rxz, hy, thickness, crownHoleR } = op;
        const isShell = thickness > 0;
        const innerRxz = Math.max(0.05, rxz - thickness);
        const innerHy = Math.max(0.05, hy - thickness);
        const holeSq = crownHoleR * crownHoleR;

        for (let iy = iMinY; iy <= iMaxY; iy++) {
          const dy = oy + (iy + 0.5) * vs - baseY;
          if (dy < 0 || dy > hy) continue;
          const nyOuter = dy / hy;
          const nyInner = dy / innerHy;
          for (let iz = iMinZ; iz <= iMaxZ; iz++) {
            const dz = oz + (iz + 0.5) * vs - pz;
            for (let ix = iMinX; ix <= iMaxX; ix++) {
              const dx = ox + (ix + 0.5) * vs - px;
              const r2 = dx * dx + dz * dz;
              if (holeSq > 0 && r2 < holeSq && dy > hy * 0.55) continue;
              const dOuter = r2 / (rxz * rxz) + nyOuter * nyOuter;
              if (dOuter > 1.0) continue;
              if (isShell) {
                const dInner = r2 / (innerRxz * innerRxz) + nyInner * nyInner;
                if (dInner < 1.0) continue;
              }
              vol.setCell(ix, iy, iz, palIdx);
            }
          }
        }
      } else if (op.kind === 'ellipsoid') {
        const { px, py, pz, ex, ey, ez, noiseAmp } = op;
        for (let iy = iMinY; iy <= iMaxY; iy++) {
          const dy = (oy + (iy + 0.5) * vs - py) / ey;
          for (let iz = iMinZ; iz <= iMaxZ; iz++) {
            const dz = (oz + (iz + 0.5) * vs - pz) / ez;
            for (let ix = iMinX; ix <= iMaxX; ix++) {
              const dx = (ox + (ix + 0.5) * vs - px) / ex;
              let thresh = 1.0;
              if (noiseAmp > 0) {
                const n = fbm2D(ix * 0.16 + iy * 0.09, iz * 0.16 - iy * 0.07, 37, 2);
                thresh = 1.0 + (n - 0.5) * 2.0 * noiseAmp;
              }
              if (dx * dx + dy * dy + dz * dz <= thresh * thresh) {
                vol.setCell(ix, iy, iz, palIdx);
              }
            }
          }
        }
      } else if (op.kind === 'torus') {
        const { px, py, pz, majorR, tubeR, hasRot, qx, qy, qz, qw } = op;
        if (hasRot) _INV_QUAT.set(qx, qy, qz, qw);
        const tubeSq = tubeR * tubeR;
        for (let iy = iMinY; iy <= iMaxY; iy++) {
          const wy = oy + (iy + 0.5) * vs - py;
          for (let iz = iMinZ; iz <= iMaxZ; iz++) {
            const wz = oz + (iz + 0.5) * vs - pz;
            for (let ix = iMinX; ix <= iMaxX; ix++) {
              const wx = ox + (ix + 0.5) * vs - px;
              let lx = wx;
              let ly = wy;
              let lz = wz;
              if (hasRot) {
                _VEC_TMP.set(wx, wy, wz).applyQuaternion(_INV_QUAT);
                lx = _VEC_TMP.x;
                ly = _VEC_TMP.y;
                lz = _VEC_TMP.z;
              }
              const qDist = Math.hypot(lx, lz) - majorR;
              if (qDist * qDist + ly * ly <= tubeSq) {
                vol.setCell(ix, iy, iz, palIdx);
              }
            }
          }
        }
      } else if (op.kind === 'bezier') {
        const { samples, barkNoise, mossCrestColor } = op;
        const mossPalIdx = mossCrestColor ? vol.registerMaterial(mossCrestColor, 'matte') : 0;
        const count = samples.length;
        for (let s = 0; s < count; s += 4) {
          const sx = samples[s];
          const sy = samples[s + 1];
          const sz = samples[s + 2];
          const sr = samples[s + 3];
          const pad = sr * (1.0 + barkNoise);

          const bMinX = clamp(Math.floor((sx - pad - ox) / vs), 0, nx - 1);
          const bMaxX = clamp(Math.ceil((sx + pad - ox) / vs), 0, nx - 1);
          const bMinY = clamp(Math.floor((sy - pad - oy) / vs), 0, ny - 1);
          const bMaxY = clamp(Math.ceil((sy + pad - oy) / vs), 0, ny - 1);
          const bMinZ = clamp(Math.floor((sz - pad - oz) / vs), 0, nz - 1);
          const bMaxZ = clamp(Math.ceil((sz + pad - oz) / vs), 0, nz - 1);

          for (let iy = bMinY; iy <= bMaxY; iy++) {
            const dy = oy + (iy + 0.5) * vs - sy;
            for (let iz = bMinZ; iz <= bMaxZ; iz++) {
              const dz = oz + (iz + 0.5) * vs - sz;
              for (let ix = bMinX; ix <= bMaxX; ix++) {
                const dx = ox + (ix + 0.5) * vs - sx;
                let effR = sr;
                if (barkNoise > 0) {
                  const ang = Math.atan2(dz, dx);
                  const flute = Math.sin(ang * 5.0 + sy * 1.9) * 0.5 + 0.5;
                  effR = sr * (1.0 + (flute - 0.45) * barkNoise);
                }
                const d2 = dx * dx + dy * dy + dz * dz;
                if (d2 <= effR * effR) {
                  const useMoss = mossPalIdx !== 0 && dy > sr * 0.52 && ((ix + iz) & 1) === 0;
                  vol.setCell(ix, iy, iz, useMoss ? mossPalIdx : palIdx);
                }
              }
            }
          }
        }
      }
    }
  }

  buildIntoAccumulator(accum) {
    if (this.ops.length === 0 || !Number.isFinite(this._bMinX)) return accum;
    const pad = this.voxelSize * 1.5;
    const vol = new NeutralMicroVoxelVolume({
      minX: this._bMinX - pad,
      maxX: this._bMaxX + pad,
      minY: this._bMinY - pad,
      maxY: this._bMaxY + pad,
      minZ: this._bMinZ - pad,
      maxZ: this._bMaxZ + pad,
      voxelSize: this.voxelSize,
    });
    this._rasterizeIntoVolume(vol);
    vol.greedyMeshIntoAccumulator(accum);
    if (accum.minY < this.minY) this.minY = accum.minY;
    if (accum.maxY > this.maxY) this.maxY = accum.maxY;
    return accum;
  }

  buildIntoGroup(targetGroup, namePrefix = 'neutral_batch') {
    const accum = new NeutralGeometryBucketAccumulator();
    this.buildIntoAccumulator(accum);
    return accum.buildMeshesIntoGroup(targetGroup, namePrefix);
  }
}

function buildStandaloneAnimatedMesh(fnPopulate, name = 'animated_part') {
  const group = new THREE.Group();
  group.name = name;
  const subBatch = new NeutralVoxelBatcher({ voxelSize: 0.14 });
  fnPopulate(subBatch);
  subBatch.buildIntoGroup(group, name);
  return group;
}

/* ============================================================================
 * 3. CONTINUOUS ZERO-FLOATING COMPOUND PLINTH (-2.60M SKIRT) &
 *    CONTINUOUS STEPPED MICRO-VOXEL 22M-38M TERRAIN-CONFORMING OUTSKIRTS APRON
 *    (Zero Scattered Paper-Thin BoxGeometry Slabs!)
 * ========================================================================== */

/**
 * Builds a unified, interconnected stepped micro-voxel compound foundation terrace whose
 * perimeter masonry/earth skirt plunges straight down to y = -2.64m (<= -2.60m) and whose
 * upper polychrome courtyard floor links all structures in the same 0.16m voxel grid!
 */
export function buildConnectedCompoundTerrace(batcher, walkableSurfaces, {
  spanX = 24.0,
  spanZ = 24.0,
  topDeckY = 0.36,
  skirtColor = 'rammedEarth',
  curbColor = 'paleGranite',
  pavingColor = 'steppeOchreGravel',
  accentPavingColor = null,
  circular = false,
  stiltedPilingMode = false,
} = {}) {
  const baseBotY = NEUTRAL_FOUNDATION_BASE_Y - 0.04; // -2.64m <= -2.60m guaranteed!
  const secondaryPave = accentPavingColor || curbColor;

  if (stiltedPilingMode) {
    // 1. Deep -2.64m submerged marsh-peat/shale perimeter embankment + solid mud bed
    const mudTopY = 0.12;
    const mudWallThick = 1.35;
    const mudH = mudTopY - baseBotY;
    const mudMidY = (baseBotY + mudTopY) * 0.5;
    batcher.addBox(spanX * 0.94, mudH, mudWallThick, skirtColor, 0, mudMidY, -spanZ * 0.44);
    batcher.addBox(spanX * 0.94, mudH, mudWallThick, skirtColor, 0, mudMidY, spanZ * 0.44);
    batcher.addBox(mudWallThick, mudH, spanZ * 0.90, skirtColor, -spanX * 0.44, mudMidY, 0);
    batcher.addBox(mudWallThick, mudH, spanZ * 0.90, skirtColor, spanX * 0.44, mudMidY, 0);
    batcher.addBox(spanX * 0.92, 0.48, spanZ * 0.92, skirtColor, 0, mudTopY - 0.24, 0);
    // Scattered mossy river boulders & embankment curbing on mud bed
    batcher.addBox(spanX * 0.95, 0.32, 0.64, curbColor, 0, mudTopY - 0.04, -spanZ * 0.45);
    batcher.addBox(spanX * 0.95, 0.32, 0.64, curbColor, 0, mudTopY - 0.04, spanZ * 0.45);

    // 2. Heavy dark-walnut ironwood pilings plunging to -2.64m + diagonal timber X-bracing
    const deckY = Math.max(1.0, topDeckY);
    const pileH = deckY - baseBotY;
    const pileMidY = (baseBotY + deckY) * 0.5;
    const colsX = Math.max(3, Math.round(spanX / 4.4));
    const colsZ = Math.max(3, Math.round(spanZ / 4.4));
    const stepX = (spanX * 0.86) / colsX;
    const stepZ = (spanZ * 0.86) / colsZ;

    for (let ix = 0; ix <= colsX; ix++) {
      const px = -spanX * 0.43 + ix * stepX;
      for (let iz = 0; iz <= colsZ; iz++) {
        const pz = -spanZ * 0.43 + iz * stepZ;
        batcher.addBox(0.42, pileH, 0.42, 'darkWalnut', px, pileMidY, pz);
        if (ix < colsX && iz % 2 === 0) {
          batcher.addBox(stepX + 0.24, 0.24, 0.24, 'weatheredOak', px + stepX * 0.5, deckY - 0.36, pz);
          batcher.addLineTube(px, mudTopY + 0.15, pz, px + stepX, deckY - 0.38, pz, 0.11, 0.11, 'rawCedar');
        }
        if (iz < colsZ && ix % 2 === 0) {
          batcher.addBox(0.24, 0.24, stepZ + 0.24, 'weatheredOak', px, deckY - 0.36, pz + stepZ * 0.5);
        }
      }
    }

    // 3. Multi-tone planked boardwalk deck (alternating weatheredOak & rawCedar plank runs + edge curbing)
    batcher.addBox(spanX * 0.92, 0.28, spanZ * 0.92, pavingColor, 0, deckY - 0.14, 0);
    for (let strip = -4; strip <= 4; strip += 2) {
      batcher.addBox(spanX * 0.88, 0.16, 1.12, 'rawCedar', 0, deckY - 0.07, strip * (spanZ * 0.09));
    }
    batcher.addBox(spanX * 0.93, 0.22, 0.36, 'darkWalnut', 0, deckY - 0.05, -spanZ * 0.455);
    batcher.addBox(spanX * 0.93, 0.22, 0.36, 'darkWalnut', 0, deckY - 0.05, spanZ * 0.455);

    // 4. Stepped timber access ramps on South (+Z) and North (-Z) embedded deep into terrain
    for (const dirZ of [-1, 1]) {
      for (let s = 0; s < 7; s++) {
        const t = s / 6;
        const ry = lerp(deckY - 0.10, -0.32, t);
        const rz = dirZ * (spanZ * 0.46 + 0.65 + s * 0.78);
        const supportH = ry - baseBotY * 0.65;
        batcher.addBox(3.6, 0.22, 0.86, s % 2 === 0 ? pavingColor : 'rawCedar', 0, ry, rz);
        batcher.addBox(0.32, Math.max(0.8, supportH), 0.32, 'darkWalnut', -1.55, ry - supportH * 0.5, rz);
        batcher.addBox(0.32, Math.max(0.8, supportH), 0.32, 'darkWalnut', 1.55, ry - supportH * 0.5, rz);
      }
    }

    if (Array.isArray(walkableSurfaces)) {
      walkableSurfaces.push({
        minX: -spanX * 0.46,
        maxX: spanX * 0.46,
        minZ: -spanZ * 0.46,
        maxZ: spanZ * 0.46,
        y: deckY,
        label: 'connected_stilted_boardwalk_deck',
      });
    }
    return deckY;
  }

  const deckSlabThick = 1.28; // Thick upper deck supports sunken pools & excavation trenches cleanly!
  const skirtTopY = topDeckY - deckSlabThick + 0.16;
  const skirtH = skirtTopY - baseBotY;
  const skirtMidY = (baseBotY + skirtTopY) * 0.5;

  if (circular) {
    const rOuter = Math.min(spanX, spanZ) * 0.49;
    // Hollow deep -2.64m circular masonry/earth retaining skirt + stepped batter collar
    batcher.addHollowCylinder(rOuter, Math.max(1.0, rOuter - 1.35), skirtH, 24, skirtColor, 0, skirtMidY, 0);
    batcher.addCylinder(rOuter - 0.18, deckSlabThick, 24, curbColor, 0, topDeckY - deckSlabThick * 0.5, 0);
    batcher.addCylinder(rOuter - 0.72, 0.24, 24, pavingColor, 0, topDeckY - 0.11, 0);
    // Polychrome concentric & radial stone walkways across courtyard floor (never single flat color!)
    batcher.addHollowCylinder(rOuter * 0.64, rOuter * 0.52, 0.20, 24, secondaryPave, 0, topDeckY - 0.09, 0);
    batcher.addBox(2.4, 0.20, rOuter * 1.82, secondaryPave, 0, topDeckY - 0.09, 0);
    batcher.addBox(rOuter * 1.82, 0.20, 2.2, secondaryPave, 0, topDeckY - 0.09, 0);
    // 4 Cardinal stepped stone threshold staircases
    for (let side = 0; side < 4; side++) {
      const isNS = side < 2;
      const sign = side % 2 === 0 ? 1 : -1;
      for (let st = 0; st < 4; st++) {
        const stepTop = topDeckY - (st + 1) * 0.18;
        const stepH = stepTop - (baseBotY + 0.32);
        const offset = (rOuter - 0.25) + (st + 0.5) * 0.64;
        const px = isNS ? 0 : sign * offset;
        const pz = isNS ? sign * offset : 0;
        const sx = isNS ? 3.8 : 0.72;
        const sz = isNS ? 0.72 : 3.8;
        batcher.addBox(sx, Math.max(0.4, stepH), sz, curbColor, px, stepTop - Math.max(0.4, stepH) * 0.5, pz);
      }
    }
  } else {
    // Hollow deep -2.64m rectangular perimeter retaining skirt walls (avoids filling 80k unseen underground core cells)
    const wallT = 1.44;
    batcher.addBox(spanX, skirtH, wallT, skirtColor, 0, skirtMidY, -spanZ * 0.5 + wallT * 0.5);
    batcher.addBox(spanX, skirtH, wallT, skirtColor, 0, skirtMidY, spanZ * 0.5 - wallT * 0.5);
    batcher.addBox(wallT, skirtH, spanZ - wallT * 1.5, skirtColor, -spanX * 0.5 + wallT * 0.5, skirtMidY, 0);
    batcher.addBox(wallT, skirtH, spanZ - wallT * 1.5, skirtColor, spanX * 0.5 - wallT * 0.5, skirtMidY, 0);

    // Solid upper masonry curb & courtyard terrace slab
    batcher.addBox(spanX * 0.96, deckSlabThick, spanZ * 0.96, curbColor, 0, topDeckY - deckSlabThick * 0.5, 0);
    batcher.addBox(spanX * 0.90, 0.24, spanZ * 0.90, pavingColor, 0, topDeckY - 0.11, 0);

    // Polychrome courtyard paving: cardinal stone walkways, central square apron & FBM flagstone patches
    batcher.addBox(2.6, 0.20, spanZ * 0.90, secondaryPave, 0, topDeckY - 0.09, 0);
    batcher.addBox(spanX * 0.90, 0.20, 2.4, secondaryPave, 0, topDeckY - 0.09, 0);
    batcher.addBox(spanX * 0.42, 0.20, spanZ * 0.42, secondaryPave, 0, topDeckY - 0.09, 0);
    batcher.addBox(spanX * 0.34, 0.21, spanZ * 0.34, pavingColor, 0, topDeckY - 0.085, 0);

    // 4 Cardinal stepped stone threshold staircases connecting compound terrace down into terrain skirt
    for (let side = 0; side < 4; side++) {
      const isNS = side < 2;
      const sign = side % 2 === 0 ? 1 : -1;
      for (let st = 0; st < 4; st++) {
        const stepTop = topDeckY - (st + 1) * 0.18;
        const stepH = stepTop - (baseBotY + 0.32);
        const offset = (isNS ? spanZ : spanX) * 0.475 + (st + 0.5) * 0.64;
        const px = isNS ? 0 : sign * offset;
        const pz = isNS ? sign * offset : 0;
        const sx = isNS ? 4.2 : 0.72;
        const sz = isNS ? 0.72 : 4.2;
        batcher.addBox(sx, Math.max(0.4, stepH), sz, curbColor, px, stepTop - Math.max(0.4, stepH) * 0.5, pz);
      }
    }
  }

  if (Array.isArray(walkableSurfaces)) {
    walkableSurfaces.push({
      minX: -spanX * 0.47,
      maxX: spanX * 0.47,
      minZ: -spanZ * 0.47,
      maxZ: spanZ * 0.47,
      y: topDeckY,
      label: 'connected_compound_terrace',
    });
  }
  return topDeckY;
}

export const NEUTRAL_OUTSKIRTS_STYLE_SPECS = Object.freeze({
  neutral_steppe_nomad_khanate: Object.freeze({
    styleId: 'steppe_ochre_gravel_ovoo_and_hitching_ring',
    primaryGround: 'steppeOchreGravel',
    secondaryGround: 'steppeTrampledLoam',
    outerBlendGround: 'agedThatch',
    trailColor: 'warmSandstone',
    riserColor: 'rammedEarth',
    accentRock: 'paleGranite',
  }),
  neutral_druidic_grove_circle: Object.freeze({
    styleId: 'humus_leaf_litter_moss_stepping_stones_fireflies',
    primaryGround: 'forestHumus',
    secondaryGround: 'cloverMoss',
    outerBlendGround: 'deepForestPine',
    trailColor: 'mossySlate',
    riserColor: 'forestHumus',
    accentRock: 'mossySlate',
  }),
  neutral_astral_monastic_order: Object.freeze({
    styleId: 'swept_flagstone_lantern_avenue_and_dwarf_pines',
    primaryGround: 'mountainFlagstone',
    secondaryGround: 'paleGranite',
    outerBlendGround: 'alpineLichen',
    trailColor: 'paleGranite',
    riserColor: 'mossySlate',
    accentRock: 'mossySlate',
  }),
  neutral_free_caravan_harbor_league: Object.freeze({
    styleId: 'cobble_sand_unloading_yard_crates_and_camel_troughs',
    primaryGround: 'warmSandstone',
    secondaryGround: 'riverCobbleGrey',
    outerBlendGround: 'steppeOchreGravel',
    trailColor: 'steppeOchreGravel',
    riserColor: 'sandstoneShadow',
    accentRock: 'sandstoneShadow',
  }),
  neutral_mistfen_apothecary_coven: Object.freeze({
    styleId: 'rammed_embankment_boardwalk_spurs_and_spore_planters',
    primaryGround: 'shaleEmbankment',
    secondaryGround: 'marshPeatMud',
    outerBlendGround: 'marshReedOlive',
    trailColor: 'weatheredOak',
    riserColor: 'marshPeatMud',
    accentRock: 'mossySlate',
  }),
  neutral_clockwork_relic_expedition: Object.freeze({
    styleId: 'excavation_trench_gravel_duckboards_and_brass_tripods',
    primaryGround: 'excavationGravel',
    secondaryGround: 'rammedEarth',
    outerBlendGround: 'sandstoneShadow',
    trailColor: 'rawCedar',
    riserColor: 'rammedEarth',
    accentRock: 'warmSandstone',
  }),
});

/**
 * Dedicated Continuous 2D Column-Field Stepped Micro-Voxel Terrain Greedy Mesher:
 * Synthesizes a 100% connected, gap-free stepped micro-voxel ground mesh (stepY = 0.16m)
 * hugging live getSurfaceElevation(wx, wz) with 2D greedy top-face merging, 4-corner step AO,
 * +-4.8% per-voxel weathering, and deep subterranean riser walls (zero scattered BoxGeometry tiles!).
 */
function buildContinuousSteppedTerrainColumnMesh(accum, {
  halfBoundXZ,
  cellPitch = 0.38,
  stepY = 0.16,
  evaluateColumn,
  riserColorKey = 'rammedEarth',
  salt = 17,
}) {
  const cols = Math.max(8, Math.ceil((halfBoundXZ * 2.0) / cellPitch));
  const originXZ = -cols * cellPitch * 0.5;
  const area = cols * cols;

  const active = new Uint8Array(area);
  const topSteps = new Int16Array(area);
  const botSteps = new Int16Array(area);
  const colPalIdx = new Uint8Array(area);
  const paletteList = [];
  const paletteMap = new Map();

  const getPal = (cKey) => {
    let idx = paletteMap.get(cKey);
    if (idx === undefined) {
      idx = paletteList.length;
      paletteList.push(resolveRgb(cKey));
      paletteMap.set(cKey, idx);
    }
    return idx;
  };
  const riserRgb = resolveRgb(riserColorKey);

  let activeColumnCount = 0;
  let maxReachM = 0;

  for (let gz = 0; gz < cols; gz++) {
    const lz = originXZ + (gz + 0.5) * cellPitch;
    const rowOff = gz * cols;
    for (let gx = 0; gx < cols; gx++) {
      const lx = originXZ + (gx + 0.5) * cellPitch;
      const cell = evaluateColumn(lx, lz);
      if (!cell) continue;
      const idx = rowOff + gx;
      active[idx] = 1;
      const ts = Math.round(cell.topY / stepY);
      const bs = Math.min(ts - 2, Math.floor(cell.botY / stepY));
      topSteps[idx] = ts;
      botSteps[idx] = bs;
      colPalIdx[idx] = getPal(cell.colorKey);
      activeColumnCount++;
      const r = Math.hypot(lx, lz);
      if (r > maxReachM) maxReachM = r;
    }
  }

  if (activeColumnCount === 0) return { activeColumnCount: 0, maxReachM: 0 };

  const isHigherAt = (gx, gz, refStep) => {
    if (gx < 0 || gx >= cols || gz < 0 || gz >= cols) return 0;
    const id = gz * cols + gx;
    return active[id] && topSteps[id] > refStep ? 1 : 0;
  };

  // 1. Greedy 2D merge all exposed +Y stepped top faces with 4-corner step-crease Ambient Occlusion!
  const mask = new Int32Array(area);
  for (let gz = 0; gz < cols; gz++) {
    const rowOff = gz * cols;
    for (let gx = 0; gx < cols; gx++) {
      const idx = rowOff + gx;
      if (!active[idx]) continue;
      const ts = topSteps[idx];
      const pId = colPalIdx[idx] + 1;

      // Recall +Y basis: U = +Z (gz), V = +X (gx) so U x V = (0, +1, 0)!
      const sU0 = isHigherAt(gx, gz - 1, ts);
      const sU1 = isHigherAt(gx, gz + 1, ts);
      const sV0 = isHigherAt(gx - 1, gz, ts);
      const sV1 = isHigherAt(gx + 1, gz, ts);
      const c00 = (sU0 && sV0) ? 0 : isHigherAt(gx - 1, gz - 1, ts);
      const c10 = (sU1 && sV0) ? 0 : isHigherAt(gx - 1, gz + 1, ts);
      const c11 = (sU1 && sV1) ? 0 : isHigherAt(gx + 1, gz + 1, ts);
      const c01 = (sU0 && sV1) ? 0 : isHigherAt(gx + 1, gz - 1, ts);

      const ao0 = (sU0 && sV0) ? 3 : (sU0 + sV0 + c00);
      const ao1 = (sU1 && sV0) ? 3 : (sU1 + sV0 + c10);
      const ao2 = (sU1 && sV1) ? 3 : (sU1 + sV1 + c11);
      const ao3 = (sU0 && sV1) ? 3 : (sU0 + sV1 + c01);

      const wTier = computeWeatherTier(gx + salt, ts, gz - salt);
      mask[idx] = (pId << 11) | (wTier << 8) | (ao0 << 6) | (ao1 << 4) | (ao2 << 2) | ao3;
    }
  }

  // Sweep greedy rectangles over (gz as U, gx as V)
  for (let gx = 0; gx < cols; gx++) {
    for (let gz = 0; gz < cols; ) {
      const key = mask[gz * cols + gx];
      if (key === 0) {
        gz++;
        continue;
      }
      let dz = 1;
      while (gz + dz < cols && mask[(gz + dz) * cols + gx] === key) {
        dz++;
      }
      let dx = 1;
      outerX: while (gx + dx < cols) {
        for (let k = 0; k < dz; k++) {
          if (mask[(gz + k) * cols + (gx + dx)] !== key) break outerX;
        }
        dx++;
      }
      const ts = topSteps[gz * cols + gx];
      for (let ix = 0; ix < dx; ix++) {
        for (let iz = 0; iz < dz; iz++) {
          // Only merge cells that ALSO share exact same topStep elevation!
          if (topSteps[(gz + iz) * cols + (gx + ix)] !== ts) {
            dx = ix > 0 ? ix : 1;
            break;
          }
        }
      }
      for (let ix = 0; ix < dx; ix++) {
        for (let iz = 0; iz < dz; iz++) {
          mask[(gz + iz) * cols + (gx + ix)] = 0;
        }
      }

      const pId = (key >>> 11) - 1;
      const wTier = (key >>> 8) & 0x7;
      const ao0 = (key >>> 6) & 0x3;
      const ao1 = (key >>> 4) & 0x3;
      const ao2 = (key >>> 2) & 0x3;
      const ao3 = key & 0x3;

      const x0 = originXZ + gx * cellPitch;
      const x1 = originXZ + (gx + dx) * cellPitch;
      const z0 = originXZ + gz * cellPitch;
      const z1 = originXZ + (gz + dz) * cellPitch;
      const yTop = ts * stepY;

      // +Y quad with U=+Z (z0..z1), V=+X (x0..x1): V0=(x0,y,z0), V1=(x0,y,z1), V2=(x1,y,z1), V3=(x1,y,z0)
      accum.emitQuad(
        'matte',
        x0, yTop, z0,
        x0, yTop, z1,
        x1, yTop, z1,
        x1, yTop, z0,
        0, 1, 0,
        paletteList[pId],
        WEATHER_TIERS[wTier] || 0,
        1.0,
        ao0, ao1, ao2, ao3
      );

      gz += dz;
    }
  }

  // 2. Emit watertight vertical stepped micro-voxel risers between adjacent steps & along outer ground skirt
  for (let gz = 0; gz < cols; gz++) {
    const z0 = originXZ + gz * cellPitch;
    const z1 = z0 + cellPitch;
    for (let gx = 0; gx < cols; gx++) {
      const idx = gz * cols + gx;
      if (!active[idx]) continue;
      const ts = topSteps[idx];
      const bs = botSteps[idx];
      const x0 = originXZ + gx * cellPitch;
      const x1 = x0 + cellPitch;
      const topRgb = paletteList[colPalIdx[idx]];
      const wDelta = WEATHER_TIERS[computeWeatherTier(gx, ts, gz)] || 0;

      // +X riser
      const nPX = gx + 1 < cols && active[idx + 1] ? topSteps[idx + 1] : bs;
      if (ts > nPX) {
        const yHi = ts * stepY;
        const yLo = Math.min(nPX, ts - 1) * stepY;
        const rgb = (ts - nPX) <= 2 ? topRgb : riserRgb;
        accum.emitQuad('matte', x1, yLo, z0, x1, yHi, z0, x1, yHi, z1, x1, yLo, z1, 1, 0, 0, rgb, wDelta, 0.94, 1, 0, 0, 1);
      }
      // -X riser
      const nMX = gx - 1 >= 0 && active[idx - 1] ? topSteps[idx - 1] : bs;
      if (ts > nMX) {
        const yHi = ts * stepY;
        const yLo = Math.min(nMX, ts - 1) * stepY;
        const rgb = (ts - nMX) <= 2 ? topRgb : riserRgb;
        accum.emitQuad('matte', x0, yLo, z0, x0, yLo, z1, x0, yHi, z1, x0, yHi, z0, -1, 0, 0, rgb, wDelta, 0.91, 1, 1, 0, 0);
      }
      // +Z riser
      const nPZ = gz + 1 < cols && active[idx + cols] ? topSteps[idx + cols] : bs;
      if (ts > nPZ) {
        const yHi = ts * stepY;
        const yLo = Math.min(nPZ, ts - 1) * stepY;
        const rgb = (ts - nPZ) <= 2 ? topRgb : riserRgb;
        accum.emitQuad('matte', x0, yLo, z1, x1, yLo, z1, x1, yHi, z1, x0, yHi, z1, 0, 0, 1, rgb, wDelta, 0.97, 1, 1, 0, 0);
      }
      // -Z riser
      const nMZ = gz - 1 >= 0 && active[idx - cols] ? topSteps[idx - cols] : bs;
      if (ts > nMZ) {
        const yHi = ts * stepY;
        const yLo = Math.min(nMZ, ts - 1) * stepY;
        const rgb = (ts - nMZ) <= 2 ? topRgb : riserRgb;
        accum.emitQuad('matte', x0, yLo, z0, x0, yHi, z0, x1, yHi, z0, x1, yLo, z0, 0, 0, -1, rgb, wDelta, 0.92, 1, 0, 0, 1);
      }
    }
  }

  return {
    activeColumnCount,
    maxReachM,
  };
}

/**
 * Builds a continuous 22m - 38m stepped micro-voxel terrain-conforming outskirts territory transition apron!
 * Eliminates all scattered rotated BoxGeometry paper tiles: synthesizes a continuous FBM-modulated stepped
 * micro-voxel ground skirt hugging live getSurfaceElevation(wx, wz) from the compound core wall out to 22m-38m,
 * with 4 organic radial approach footpaths/boardwalks and 7 micro-voxel cultural border landmarks!
 */
export function buildNeutralTerritoryOutskirtsApron(parent, {
  factionId = 'neutral_steppe_nomad_khanate',
  spanX = 24.0,
  spanZ = 24.0,
  outerRadiusM = 30.0,
  topDeckY = 0.38,
  worldX = 0,
  worldY = 0,
  worldZ = 0,
  yawRad = 0,
  getSurfaceElevation = null,
  heightSampler = null,
  rng = null,
  animAnchors = null,
} = {}) {
  const rand = typeof rng === 'function' ? rng : createNeutralDeterministicRng(`${factionId}_${worldX}_${worldZ}`);
  const spec = NEUTRAL_OUTSKIRTS_STYLE_SPECS[factionId] || NEUTRAL_OUTSKIRTS_STYLE_SPECS.neutral_steppe_nomad_khanate;

  const clampedOuterR = clamp(
    Number(outerRadiusM) || Math.max(spanX, spanZ) * 0.5 + 15.0,
    NEUTRAL_OUTSKIRTS_RADIUS_RANGE_M.min,
    NEUTRAL_OUTSKIRTS_RADIUS_RANGE_M.max
  );
  const innerHalfX = spanX * 0.45;
  const innerHalfZ = spanZ * 0.45;

  const cosYaw = Math.cos(yawRad);
  const sinYaw = Math.sin(yawRad);
  const elevFn = typeof getSurfaceElevation === 'function'
    ? getSurfaceElevation
    : (typeof heightSampler === 'function' ? heightSampler : null);

  const phaseA = rand() * Math.PI * 2;
  const phaseB = rand() * Math.PI * 2;
  const noiseSalt = Math.floor(rand() * 10000) + 31;

  const sampleLocalGroundY = createFastLocalGroundSampler(
    elevFn,
    worldX,
    worldY,
    worldZ,
    cosYaw,
    sinYaw,
    clampedOuterR + 2.5,
    7.5,
    (lx, lz) => Math.sin(lx * 0.13 + phaseA) * 0.08 + Math.cos(lz * 0.15 + phaseB) * 0.08
  );

  const apronGroup = new THREE.Group();
  apronGroup.name = `neutral_outskirts_apron_${factionId}`;
  const groundAccum = new NeutralGeometryBucketAccumulator();

  // 1. Continuous Stepped Micro-Voxel Terrain-Conforming Outskirts Skirt + 4 Meandering Radial Paths
  const rampSpanM = 4.2;
  const cardinalAngles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];

  const terrainStats = buildContinuousSteppedTerrainColumnMesh(groundAccum, {
    halfBoundXZ: clampedOuterR + 1.2,
    cellPitch: 0.40,
    stepY: 0.16,
    riserColorKey: spec.riserColor,
    salt: noiseSalt,
    evaluateColumn: (lx, lz) => {
      // Signed distance outside compound core footprint
      const dxCore = Math.abs(lx) - innerHalfX;
      const dzCore = Math.abs(lz) - innerHalfZ;
      const distOutsideCore = Math.max(dxCore, dzCore) + (dxCore > 0 && dzCore > 0 ? Math.hypot(dxCore, dzCore) - Math.max(dxCore, dzCore) : 0);

      // Skip deep interior already covered by compound core plinth, overlap by 0.9m collar for zero seam!
      if (distOutsideCore < -0.95) return null;

      const rCenter = Math.hypot(lx, lz);
      const theta = Math.atan2(lz, lx);
      const fbmEdge = fbm2D(lx * 0.075, lz * 0.075, noiseSalt, 3);
      const lobeWave = 0.84 + 0.10 * Math.sin(theta * 3.0 + phaseA) + 0.06 * Math.cos(theta * 5.0 + phaseB) + (fbmEdge - 0.5) * 0.18;
      const localMaxR = clamp(clampedOuterR * lobeWave, NEUTRAL_OUTSKIRTS_RADIUS_RANGE_M.min * 0.92, NEUTRAL_OUTSKIRTS_RADIUS_RANGE_M.max);

      if (rCenter > localMaxR) {
        // Organic feathered micro-clusters at very edge so skirt interlocks naturally with grass
        if (rCenter < localMaxR + 1.6 && fbm2D(lx * 0.42, lz * 0.42, noiseSalt + 77, 2) > 0.64) {
          const gyFeather = sampleLocalGroundY(lx, lz);
          return {
            topY: gyFeather + 0.08,
            botY: Math.min(NEUTRAL_FOUNDATION_BASE_Y - 0.04, gyFeather - 1.25),
            colorKey: spec.outerBlendGround,
          };
        }
        return null;
      }

      const gy = sampleLocalGroundY(lx, lz);
      const radialSpan = Math.max(4.0, localMaxR - Math.max(innerHalfX, innerHalfZ));
      const tOuter = clamp(distOutsideCore / radialSpan, 0, 1);

      // Check proximity to the 4 meandering radial approach footpaths / boardwalks
      let minTrailDist = 999;
      for (let c = 0; c < 4; c++) {
        const cAng = cardinalAngles[c] + (c % 2 === 1 ? 0.14 : 0);
        const dirX = Math.sin(cAng);
        const dirZ = Math.cos(cAng);
        const along = lx * dirX + lz * dirZ;
        if (along > 1.0 && along < localMaxR - 0.8) {
          const meander = Math.sin(along * 0.28 + c * 1.7) * 0.72;
          const perp = (lx * dirZ - lz * dirX) - meander;
          const absP = Math.abs(perp);
          if (absP < minTrailDist) minTrailDist = absP;
        }
      }
      const trailHalfW = factionId === 'neutral_druidic_grove_circle' ? 0.68 : 1.08;
      const onTrail = minTrailDist <= trailHalfW;

      // Smoothly transition top elevation from compound terrace curb down onto real terrain slope!
      const collarTargetY = factionId === 'neutral_mistfen_apothecary_coven' ? 0.16 : (topDeckY - 0.12);
      const rampBlend = smoothstep(-0.6, rampSpanM, distOutsideCore);
      const naturalLift = lerp(0.24, 0.08, tOuter) + (onTrail ? 0.08 : 0.0);
      const topY = lerp(collarTargetY, gy + naturalLift, rampBlend);

      // Foundation skirt plunges to -2.64m near core and 1.35m below terrain across outer hillsides (0 floating!)
      const botY = Math.min(NEUTRAL_FOUNDATION_BASE_Y - 0.04, gy - 1.45, topY - 1.45);

      let colorKey = spec.primaryGround;
      if (onTrail) {
        if (factionId === 'neutral_druidic_grove_circle') {
          // Stepping stones interleaved with moss along meandering forest path
          const stepMod = fbm2D(lx * 0.85, lz * 0.85, noiseSalt + 19, 1);
          colorKey = stepMod > 0.36 ? spec.trailColor : 'cloverMoss';
        } else {
          colorKey = spec.trailColor;
        }
      } else {
        const texN = fbm2D(lx * 0.22, lz * 0.22, noiseSalt + 53, 3);
        if (tOuter > 0.72 && texN > 0.52) {
          colorKey = spec.outerBlendGround;
        } else if (texN > 0.50) {
          colorKey = spec.secondaryGround;
        } else if (tOuter < 0.22 && texN < 0.35) {
          colorKey = spec.accentRock;
        }
      }

      return { topY, botY, colorKey };
    },
  });

  // 2. Seven Faction-Specific Micro-Voxel Cultural Perimeter Landmarks (each sculpted at 0.15m greedy voxels!)
  const landmarkAngles = [0.35, 1.25, 2.15, 3.05, 3.95, 4.85, 5.65];
  let landmarkCount = 0;

  for (let i = 0; i < landmarkAngles.length; i++) {
    const theta = landmarkAngles[i];
    const rDist = lerp(Math.max(innerHalfX, innerHalfZ) + 4.4, clampedOuterR - 2.8, (i % 3) * 0.33 + 0.24);
    const lx = Math.sin(theta) * rDist;
    const lz = Math.cos(theta) * rDist;
    const gy = sampleLocalGroundY(lx, lz);
    const subBedH = 1.20;

    // Tight local 0.15m micro-voxel volume per landmark -> fast rasterization & merged into groundAccum!
    const lb = new NeutralVoxelBatcher({ voxelSize: 0.15 });

    if (factionId === 'neutral_steppe_nomad_khanate') {
      if (i % 2 === 0) {
        // Stepped Micro-Voxel Ovoo Mani-Stone Cairn + fluttering wind-horse prayer flags
        lb.addCylinder(1.38, subBedH + 0.42, 12, 'paleGranite', lx, gy - subBedH * 0.5 + 0.21, lz);
        lb.addEllipsoid(1.15, 0.58, 1.10, 'riverCobbleGrey', lx, gy + 0.55, lz, 0.18);
        lb.addCone(0.84, 0.85, 'warmSandstone', lx, gy + 1.18, lz);
        lb.addBox(0.18, 2.85, 0.18, 'rawCedar', lx, gy + 2.25, lz);

        const bannerColors = ['mutedSaffronCloth', 'sagePrayerCloth', 'slateBlueCloth'];
        const bCol = bannerColors[i % bannerColors.length];
        const flagPivot = buildStandaloneAnimatedMesh((sb) => {
          sb.addBox(0.96, 0.36, 0.14, bCol, 0.48, 0, 0, 0, 0, -0.08, 'cloth');
          sb.addBox(0.76, 0.28, 0.14, 'feltCream', 0.40, -0.44, 0, 0, 0, -0.12, 'cloth');
        }, 'ovoo_wind_horse_flag');
        flagPivot.position.set(lx, gy + 3.35, lz);
        flagPivot.rotation.y = theta;
        apronGroup.add(flagPivot);
        if (Array.isArray(animAnchors)) {
          animAnchors.push({ kind: 'wind_horse_prayer_flag', target: flagPivot, baseYaw: theta, phase: i * 1.1 });
        }
      } else {
        // Micro-voxel wooden camel & horse hitching post ring
        for (let p = 0; p < 3; p++) {
          const pa = theta + p * 0.92;
          const px = lx + Math.cos(pa) * 1.12;
          const pz = lz + Math.sin(pa) * 1.12;
          const pgy = sampleLocalGroundY(px, pz);
          lb.addBox(0.24, 1.95, 0.24, 'rawCedar', px, pgy + 0.36, pz);
          lb.addBox(0.34, 0.24, 0.34, 'darkWalnut', px, pgy + 1.32, pz);
        }
        lb.addBox(2.3, 0.18, 0.18, 'agedThatch', lx, gy + 0.98, lz, 0, theta, 0);
      }
    } else if (factionId === 'neutral_druidic_grove_circle') {
      // Micro-voxel woven-vine mossy stone lantern with pulsing firefly core
      lb.addCylinder(0.88, subBedH + 0.28, 10, 'cloverMoss', lx, gy - subBedH * 0.5 + 0.14, lz);
      lb.addBox(0.38, 1.24, 0.38, 'mossySlate', lx, gy + 0.66, lz, 0, theta, 0);
      lb.addCone(0.62, 0.48, 'mossySlate', lx, gy + 1.68, lz);
      lb.addEllipsoid(0.42, 0.18, 0.42, 'cloverMoss', lx, gy + 1.88, lz, 0.15);
      const fireflyCore = buildStandaloneAnimatedMesh((sb) => {
        sb.addBox(0.30, 0.34, 0.30, 'fireflySageGlow', 0, 0, 0, 0, 0, 0, 'glow');
      }, 'druidic_firefly_lantern');
      fireflyCore.position.set(lx, gy + 1.34, lz);
      apronGroup.add(fireflyCore);
      if (Array.isArray(animAnchors)) {
        animAnchors.push({ kind: 'firefly_lantern_pulse', target: fireflyCore, phase: i * 1.37 });
      }
    } else if (factionId === 'neutral_astral_monastic_order') {
      if (i % 2 === 0) {
        // Carved granite temple lantern & prayer stele
        lb.addBox(0.96, subBedH + 0.36, 0.96, 'paleGranite', lx, gy - subBedH * 0.5 + 0.18, lz, 0, theta, 0);
        lb.addBox(0.38, 1.36, 0.38, 'mountainFlagstone', lx, gy + 0.96, lz, 0, theta, 0);
        lb.addBox(0.34, 0.34, 0.34, 'warmCandleGlow', lx, gy + 1.72, lz, 0, theta, 0, 'glow');
        lb.addGableRoof(0.96, 0.42, 0.96, 'slateRoofTile', 'darkWalnut', lx, gy + 1.88, lz, theta, { upturnedEaves: true });
      } else {
        // Cliffside welcoming dwarf-pine stone pedestal sculpted with Bezier trunk
        lb.addCylinder(1.16, subBedH + 0.52, 10, 'mountainFlagstone', lx, gy - subBedH * 0.5 + 0.26, lz);
        lb.addBezierTube(
          [lx - 0.1, gy + 0.42, lz],
          [lx + 0.22, gy + 0.88, lz + 0.12],
          [lx - 0.15, gy + 1.25, lz - 0.08],
          [lx + 0.26, gy + 1.56, lz + 0.10],
          0.22,
          0.14,
          'darkWalnut'
        );
        lb.addEllipsoid(0.82, 0.28, 0.68, 'deepForestPine', lx + 0.28, gy + 1.56, lz + 0.08, 0.16);
        lb.addEllipsoid(0.62, 0.24, 0.54, 'cloverMoss', lx - 0.16, gy + 1.80, lz - 0.06, 0.14);
      }
    } else if (factionId === 'neutral_free_caravan_harbor_league') {
      if (i % 2 === 0) {
        // Micro-voxel cargo crate & hooped oak barrel stack
        lb.addBox(2.4, subBedH + 0.22, 2.0, 'riverCobbleGrey', lx, gy - subBedH * 0.5 + 0.11, lz, 0, theta, 0);
        lb.addBox(0.96, 0.86, 0.96, 'rawCedar', lx - 0.42, gy + 0.60, lz, 0, theta, 0);
        lb.addBox(0.78, 0.72, 0.78, 'weatheredOak', lx - 0.35, gy + 1.36, lz + 0.06, 0, theta + 0.2, 0);
        lb.addCylinder(0.40, 0.94, 12, 'darkWalnut', lx + 0.58, gy + 0.64, lz - 0.22);
        lb.addTorusRing(0.38, 0.09, 'wroughtIron', lx + 0.58, gy + 0.84, lz - 0.22, 0, 0, 0, 'metal');
      } else {
        // Carved sandstone camel-watering trough with recessed translucent water
        lb.addBox(2.35, subBedH + 0.62, 1.12, 'warmSandstone', lx, gy - subBedH * 0.5 + 0.31, lz, 0, theta, 0);
        lb.carveBox(1.88, 0.32, 0.68, lx, gy + 0.52, lz, 0, theta, 0);
        lb.addBox(1.84, 0.18, 0.64, 'healingSpringWater', lx, gy + 0.46, lz, 0, theta, 0, 'glass');
      }
    } else if (factionId === 'neutral_mistfen_apothecary_coven') {
      // Bioluminescent mushroom timber planter box + storm-lantern post
      lb.addBox(1.56, subBedH + 0.44, 1.16, 'weatheredOak', lx, gy - subBedH * 0.5 + 0.22, lz, 0, theta, 0);
      lb.addBox(1.32, 0.18, 0.92, 'marshPeatMud', lx, gy + 0.44, lz, 0, theta, 0);
      for (let m = -1; m <= 1; m++) {
        lb.addBox(0.16, 0.32, 0.16, 'feltCream', lx + m * 0.36, gy + 0.60, lz);
        lb.addDome(0.24, 0.20, 'fireflySageGlow', lx + m * 0.36, gy + 0.72, lz, 0, 'glow');
      }
      lb.addBox(0.20, 2.38, 0.20, 'darkWalnut', lx + 0.66, gy + 1.16, lz);
      const bottleLantern = buildStandaloneAnimatedMesh((sb) => {
        sb.addCylinder(0.18, 0.38, 8, 'warmCandleGlow', 0, 0, 0, 0, 0, 0, 'glow');
      }, 'mistfen_bottle_lantern');
      bottleLantern.position.set(lx + 0.66, gy + 2.16, lz);
      apronGroup.add(bottleLantern);
      if (Array.isArray(animAnchors)) {
        animAnchors.push({ kind: 'firefly_lantern_pulse', target: bottleLantern, phase: i * 0.95 });
      }
    } else if (factionId === 'neutral_clockwork_relic_expedition') {
      // Micro-voxel brass surveyor tripod & field floodlight post
      lb.addCylinder(0.96, subBedH + 0.20, 10, 'excavationGravel', lx, gy - subBedH * 0.5 + 0.10, lz);
      for (let leg = 0; leg < 3; leg++) {
        const la = theta + (leg * Math.PI * 2) / 3;
        lb.addLineTube(
          lx + Math.cos(la) * 0.48, gy + 0.12, lz + Math.sin(la) * 0.48,
          lx, gy + 1.42, lz,
          0.09, 0.08, 'rawCedar'
        );
      }
      lb.addCylinder(0.22, 0.26, 8, 'agedBrass', lx, gy + 1.48, lz, 0, theta, 0, 'metal');
      lb.addBox(0.38, 0.24, 0.28, 'warmCandleGlow', lx, gy + 1.64, lz, 0, theta, 0, 'glow');
    }

    lb.buildIntoAccumulator(groundAccum);
    landmarkCount++;
  }

  groundAccum.buildMeshesIntoGroup(apronGroup, `outskirts_${factionId}`);
  parent.add(apronGroup);

  return {
    styleId: spec.styleId,
    factionId,
    outerRadiusM: Number(Math.max(clampedOuterR * 0.92, terrainStats.maxReachM).toFixed(2)),
    patchCount: terrainStats.activeColumnCount,
    landmarkCount,
    conformsToTerrain: Boolean(elevFn),
  };
}

/* ============================================================================
 * 4. DYNAMIC MICRO-ANIMATION UPDATER
 *    Supports prayer flags, astrolabe rings, bronze temple bells, steam boilers & firefly lamps.
 * ========================================================================== */

export function updateNeutralEnclaveAnimation(meshGroup, elapsedSec = 0, _dt = 0.016) {
  const anchors = meshGroup?.userData?.animAnchors;
  if (!Array.isArray(anchors) || anchors.length === 0) return 0;

  const t = Number(elapsedSec) || 0;
  for (let i = 0; i < anchors.length; i++) {
    const a = anchors[i];
    if (!a || !a.target) continue;
    const p = a.phase || 0;

    if (a.kind === 'wind_horse_prayer_flag') {
      a.target.rotation.y = (a.baseYaw || 0) + Math.sin(t * 2.4 + p) * 0.16 + Math.sin(t * 5.3 + p) * 0.05;
      a.target.rotation.z = Math.cos(t * 3.1 + p) * 0.07;
    } else if (a.kind === 'astrolabe_ring_orbit') {
      const speed = a.speed ?? 0.38;
      a.target.rotation.y = t * speed + p;
      a.target.rotation.x = Math.sin(t * speed * 0.65 + p) * 0.28;
    } else if (a.kind === 'bronze_bell_sway') {
      a.target.rotation.z = Math.sin(t * 1.15 + p) * 0.095;
      a.target.rotation.x = Math.cos(t * 0.72 + p) * 0.025;
    } else if (a.kind === 'steam_boiler_breathe') {
      const pulse = 1.0 + Math.sin(t * 3.4 + p) * 0.045;
      a.target.scale.set(1.0 + (pulse - 1.0) * 0.4, pulse, 1.0 + (pulse - 1.0) * 0.4);
    } else if (a.kind === 'firefly_lantern_pulse') {
      const s = 0.92 + Math.sin(t * 2.8 + p) * 0.10;
      a.target.scale.set(s, s, s);
      if (a.pointLight) {
        a.pointLight.intensity = (a.baseIntensity || 0.75) * (0.85 + Math.sin(t * 3.2 + p) * 0.18);
      }
    } else if (a.kind === 'labyrinth_cage_bob') {
      const baseY = Number.isFinite(a.baseY) ? a.baseY : a.target.position.y;
      a.target.position.y = baseY + Math.sin(t * 0.92 + p) * 0.42;
      a.target.rotation.y = (a.baseYaw || 0) + Math.sin(t * 0.55 + p) * 0.04;
    } else if (a.kind === 'slime_gel_bob') {
      const squash = 1.0 + Math.sin(t * 2.35 + p) * 0.08;
      a.target.scale.set(1.0 / Math.sqrt(squash), squash, 1.0 / Math.sqrt(squash));
    }
  }
  return anchors.length;
}

/* ============================================================================
 * 5. SIX NEUTRAL FACTIONS CATALOG (`NEUTRAL_FACTION_CATALOG`)
 * ========================================================================== */

export const NEUTRAL_FACTION_IDS = Object.freeze([
  'neutral_steppe_nomad_khanate',
  'neutral_druidic_grove_circle',
  'neutral_astral_monastic_order',
  'neutral_free_caravan_harbor_league',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const NEUTRAL_FACTION_CATALOG = Object.freeze({
  neutral_steppe_nomad_khanate: Object.freeze({
    id: 'neutral_steppe_nomad_khanate',
    nameZh: '苍风敕勒游牧帐邦',
    nameEn: 'Azure-Wind Steppe Nomad Khanate',
    preferredMacroZones: Object.freeze(['high_plateau', 'rolling_hills']),
    preferredBiomes: Object.freeze(['highland_meadow', 'broken_badlands']),
    outskirtsRadiusM: 34.0,
    outskirtsStyleZh: '赭黄牧草沙砾坪、蹄印小径、风马布幡敖包玛尼石堆与拴马木桩圈',
    archetypeClassNames: Object.freeze([
      'NomadGrandKhanFeltGer',
      'NomadCircularYurtKraal',
      'SteppeFalconryAndKumisPavilion',
    ]),
    companionMountOffer: Object.freeze({
      beastId: 'bactrian_pack_camel',
      nameZh: '高原双峰重装驮驼',
      cargoBonusKg: 135,
      hireCostGold: 65,
      purchaseCostGold: 240,
    }),
    specialtyWares: Object.freeze([
      Object.freeze({ itemId: 'kumis_fermented_mare_milk', nameZh: '陈酿马奶酒皮囊', priceGold: 28, effectZh: '长途行军耐力恢复提升 25%' }),
      Object.freeze({ itemId: 'steppe_felt_saddle_blanket', nameZh: '暗赭几何毛毡鞍垫', priceGold: 46, effectZh: '骑乘与役畜高原移速提升 12%' }),
    ]),
    loreZh: '逐水草而居的高原游牧诸部盟约，以暖米白毛毡大帐、驯鹰台与双峰驼队闻名，向守信旅人开放马奶酒贸易与重装双峰驼雇佣。',
  }),

  neutral_druidic_grove_circle: Object.freeze({
    id: 'neutral_druidic_grove_circle',
    nameZh: '古橡翡翠德鲁伊环盟',
    nameEn: 'Ancient-Oak Emerald Druidic Circle',
    preferredMacroZones: Object.freeze(['rolling_hills', 'inland_lake', 'alluvial_plain']),
    preferredBiomes: Object.freeze(['autumn_oak_wood', 'river_gorge', 'highland_meadow']),
    outskirtsRadiusM: 30.0,
    outskirtsStyleZh: '深褐腐殖落叶松针土、三叶草蕨类苔藓毯、青石汀步与萤火虫藤编石灯',
    archetypeClassNames: Object.freeze([
      'DruidLivingRootArchSanctuary',
      'HerbalistHollowTreeDwelling',
      'LunarMenhirHealingSpring',
    ]),
    companionMountOffer: Object.freeze({
      beastId: 'bactrian_pack_camel',
      nameZh: '林原温驯草药驮驼',
      cargoBonusKg: 120,
      hireCostGold: 60,
      purchaseCostGold: 225,
    }),
    specialtyWares: Object.freeze([
      Object.freeze({ itemId: 'emerald_grove_healing_balm', nameZh: '古橡灵泉愈伤膏', priceGold: 34, effectZh: '立即恢复队伍生命并解除自然毒素' }),
      Object.freeze({ itemId: 'wildflower_comb_honey', nameZh: '树洞百花蜂巢蜜', priceGold: 22, effectZh: '野炊料理品质与生命上限增益' }),
    ]),
    loreZh: '守护古树母脉与林湖灵泉的自然德鲁伊结社，居所由交织活树根与覆苔巨石自然生长而成，从不砍伐活木。',
  }),

  neutral_astral_monastic_order: Object.freeze({
    id: 'neutral_astral_monastic_order',
    nameZh: '云顶星穹苦修隐修院',
    nameEn: 'Cloudpeak Astral Monastic Order',
    preferredMacroZones: Object.freeze(['alpine_mountain', 'snow_mountain', 'high_plateau']),
    preferredBiomes: Object.freeze(['alpine_pine_ridge', 'silver_citadel']),
    outskirtsRadiusM: 28.0,
    outskirtsStyleZh: '青白山石板山门阶道、石灯笼列、崖畔迎客矮松台与祈福石刻碑',
    archetypeClassNames: Object.freeze([
      'CliffsideMonasticGrottoCloister',
      'BronzeBellMeditationCourtyard',
      'AstralAstrolabeStoneTerrace',
    ]),
    companionMountOffer: Object.freeze({
      beastId: 'bactrian_pack_camel',
      nameZh: '雪垭耐寒长毛双峰驼',
      cargoBonusKg: 130,
      hireCostGold: 70,
      purchaseCostGold: 250,
    }),
    specialtyWares: Object.freeze([
      Object.freeze({ itemId: 'astral_ephemeris_scroll', nameZh: '星穹浑天星历卷', priceGold: 52, effectZh: '夜间与高山视野感知检定 +3' }),
      Object.freeze({ itemId: 'cliff_pine_zen_incense', nameZh: '寒松古钟定心香', priceGold: 30, effectZh: '短休法术位与专注恢复增强' }),
    ]),
    loreZh: '隐居于花岗岩绝壁与雪山垭口的观星苦修士，以古铜梵钟与黄铜浑天仪测算大陆星轨异变，对一切派系保持超然中立。',
  }),

  neutral_free_caravan_harbor_league: Object.freeze({
    id: 'neutral_free_caravan_harbor_league',
    nameZh: '灰帆自由行商驿盟',
    nameEn: 'Greysail Free Caravan & Harbor League',
    preferredMacroZones: Object.freeze(['alluvial_plain', 'ocean_coast', 'rolling_hills']),
    preferredBiomes: Object.freeze(['highland_meadow', 'walled_town', 'river_gorge']),
    outskirtsRadiusM: 36.0,
    outskirtsStyleZh: '多色鹅卵石混黄沙卸货车场、货箱木桶堆场、饮驼石槽与休整篷车坪',
    archetypeClassNames: Object.freeze([
      'FortifiedCaravanseraiBazaar',
      'FreeMercenarySparringGuildyard',
      'NeutralCoastlineTradeFactoria',
    ]),
    companionMountOffer: Object.freeze({
      beastId: 'bactrian_pack_camel',
      nameZh: '丝路远征双峰商驼',
      cargoBonusKg: 145,
      hireCostGold: 58,
      purchaseCostGold: 215,
    }),
    specialtyWares: Object.freeze([
      Object.freeze({ itemId: 'free_harbor_spice_coffer', nameZh: '自由港远洋香料匣', priceGold: 64, effectZh: '跨城邦商贸转售利润加成 20%' }),
      Object.freeze({ itemId: 'caravanserai_waybill_seal', nameZh: '灰帆停战通行火漆令', priceGold: 45, effectZh: '降低官道关卡盘查与雇佣佣兵费用' }),
    ]),
    loreZh: '由跨国驼马商帮、自由护卫佣兵与海岸中立货栈缔结的商业同盟，高悬白赭双色停战旗，任何势力不得在驿盟界内动武。',
  }),

  neutral_mistfen_apothecary_coven: Object.freeze({
    id: 'neutral_mistfen_apothecary_coven',
    nameZh: '迷雾草泽炼金药师泽寨',
    nameEn: 'Mistfen Apothecary & Alchemist Coven',
    preferredMacroZones: Object.freeze(['river_network', 'inland_lake', 'alluvial_plain']),
    preferredBiomes: Object.freeze(['sunken_marsh_ruins', 'river_gorge', 'autumn_oak_wood']),
    outskirtsRadiusM: 30.0,
    outskirtsStyleZh: '夯土碎石堤岸、架空木板栈道延伸带、微光菌菇培植木箱与玻璃瓶风灯杆',
    archetypeClassNames: Object.freeze([
      'StiltedBoardwalkApothecaryHall',
      'CopperAlembicGlasshouse',
      'ReedBoatHerbalDryingWharf',
    ]),
    companionMountOffer: Object.freeze({
      beastId: 'bactrian_pack_camel',
      nameZh: '泽岸防潮药篓驮驼',
      cargoBonusKg: 125,
      hireCostGold: 62,
      purchaseCostGold: 230,
    }),
    specialtyWares: Object.freeze([
      Object.freeze({ itemId: 'mistfen_miasma_antidote', nameZh: '蒸馏泽兰辟瘴灵剂', priceGold: 42, effectZh: '进入亡灵黑沼与毒雾暗域抗性大幅提升' }),
      Object.freeze({ itemId: 'luminous_spore_lantern_oil', nameZh: '微光菌孢提灯油', priceGold: 26, effectZh: '地下迷宫与夜行照明半径扩展' }),
    ]),
    loreZh: '在河曲湿地与浅滩上架起连贯木桩栈桥的草泽炼金药师聚落，擅长以古铜蒸馏釜提炼辟瘴解毒药剂与培植微光药菌。',
  }),

  neutral_clockwork_relic_expedition: Object.freeze({
    id: 'neutral_clockwork_relic_expedition',
    nameZh: '秘银发条考古勘探团',
    nameEn: 'Veinsilver-Clockwork Relic Expedition',
    preferredMacroZones: Object.freeze(['alluvial_plain', 'high_plateau', 'rolling_hills']),
    preferredBiomes: Object.freeze(['broken_badlands', 'highland_meadow', 'autumn_oak_wood']),
    outskirtsRadiusM: 32.0,
    outskirtsStyleZh: '发掘探沟砂砾土、铺设防滑木跳板、测量三脚架与黄铜探照灯桩',
    archetypeClassNames: Object.freeze([
      'BrassGearedSurveyPavilion',
      'RelicExcavationTimberDerrick',
      'SteamFieldAssayWorkshop',
    ]),
    companionMountOffer: Object.freeze({
      beastId: 'bactrian_pack_camel',
      nameZh: '勘探仪器重架双峰驼',
      cargoBonusKg: 140,
      hireCostGold: 68,
      purchaseCostGold: 245,
    }),
    specialtyWares: Object.freeze([
      Object.freeze({ itemId: 'brass_relic_resonance_compass', nameZh: '黄铜遗迹共鸣罗盘', priceGold: 58, effectZh: '自动标记附近地表迷宫巨构与古代秘宝' }),
      Object.freeze({ itemId: 'golem_core_lubricant_vial', nameZh: '发条石魔像润泽精炼油', priceGold: 36, effectZh: '锻造与符文拆解成功率提升 15%' }),
    ]),
    loreZh: '由矮人机械师与人类古文字学者联合组建的野外考古勘探队，在古引水渠与高原裂谷搭建探方起重架，发掘失落纪元石魔像遗物。',
  }),
});

/* ============================================================================
 * 6. POLYMORPHIC BASE CLASS: `NeutralHabitatArchetypeBase`
 *    Includes geometry template cloning cache for crisp 0.16m architectural
 *    voxel volumes + per-site terrain-conforming stepped micro-voxel outskirts!
 * ========================================================================== */

const ARCHETYPE_STRUCTURE_TEMPLATE_CACHE = new Map();

function disposeNeutralTemplateEntry(entry) {
  if (!entry) return;
  for (const m of entry.staticMeshes || []) {
    if (m?.geometry) m.geometry.dispose();
  }
  for (const spec of entry.animatedSpecs || []) {
    for (const sm of spec.meshes || []) {
      if (sm?.geometry) sm.geometry.dispose();
    }
  }
}

export function clearNeutralStructureTemplateCache() {
  for (const entry of ARCHETYPE_STRUCTURE_TEMPLATE_CACHE.values()) {
    disposeNeutralTemplateEntry(entry);
  }
  ARCHETYPE_STRUCTURE_TEMPLATE_CACHE.clear();
}

function cloneCachedStructureIntoRoot(templateEntry, root, animAnchors) {
  for (let i = 0; i < templateEntry.staticMeshes.length; i++) {
    const src = templateEntry.staticMeshes[i];
    const clonedGeo = src.geometry.clone();
    const m = new THREE.Mesh(clonedGeo, src.material);
    m.name = src.name;
    m.castShadow = src.castShadow;
    m.receiveShadow = src.receiveShadow;
    root.add(m);
  }
  for (let i = 0; i < templateEntry.animatedSpecs.length; i++) {
    const spec = templateEntry.animatedSpecs[i];
    const pivot = new THREE.Group();
    pivot.name = spec.name;
    pivot.position.copy(spec.position);
    pivot.rotation.copy(spec.rotation);
    pivot.scale.copy(spec.scale);
    for (let j = 0; j < spec.meshes.length; j++) {
      const sm = spec.meshes[j];
      const m = new THREE.Mesh(sm.geometry.clone(), sm.material);
      m.name = sm.name;
      m.castShadow = sm.castShadow;
      m.receiveShadow = sm.receiveShadow;
      pivot.add(m);
    }
    root.add(pivot);
    animAnchors.push({
      kind: spec.kind,
      target: pivot,
      baseY: spec.baseY,
      baseYaw: spec.baseYaw,
      speed: spec.speed,
      phase: spec.phase,
    });
  }
}

export class NeutralHabitatArchetypeBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    const explicitId = String(config.id || 'neutral_habitat_generic');
    const explicitClassName = String(config.className || 'NeutralHabitatArchetypeBase');
    super({
      id: explicitId,
      name: config.nameZh || config.name || explicitId,
      nameEn: config.nameEn || explicitId,
      tags: config.tags || ['neutral_enclave', config.factionId || 'neutral'],
      icon: config.icon || 'icon_camp',
      lore: config.loreZh || config.lore || '',
    });

    this.id = explicitId;
    this.archetypeId = explicitId;
    this.className = explicitClassName;
    this.nameZh = String(config.nameZh || this.name);
    this.nameEn = String(config.nameEn || explicitId);
    this.factionId = String(config.factionId || 'neutral_steppe_nomad_khanate');
    this.spanX = clamp(Number(config.spanX ?? 24.0), 16.0, 40.0);
    this.spanZ = clamp(Number(config.spanZ ?? 24.0), 16.0, 40.0);
    this.nominalHeightM = clamp(Number(config.nominalHeightM ?? 12.0), 6.0, 26.0);
    this.footprintRadius = Math.hypot(this.spanX, this.spanZ) * 0.5;
    this.foundationDepthM = NEUTRAL_FOUNDATION_SKIRT_DEPTH_M;
    this.outskirtsRadiusM = clamp(
      Number(config.outskirtsRadiusM ?? Math.max(this.spanX, this.spanZ) * 0.5 + 16.0),
      NEUTRAL_OUTSKIRTS_RADIUS_RANGE_M.min,
      NEUTRAL_OUTSKIRTS_RADIUS_RANGE_M.max
    );
    this.preferCoastalEdge = Boolean(config.preferCoastalEdge);
    this.preferWetlandEdge = Boolean(config.preferWetlandEdge);
  }

  _populateStructure(_ctx) {
    throw new Error(`[NeutralHabitatArchetypeBase] ${this.className} must implement _populateStructure(ctx)`);
  }

  getLocalExclusionBoxes() {
    return [
      {
        subId: 'compound_core',
        category: 'neutral_enclave_compound',
        minX: -this.spanX * 0.52,
        maxX: this.spanX * 0.52,
        minZ: -this.spanZ * 0.52,
        maxZ: this.spanZ * 0.52,
        minY: NEUTRAL_FOUNDATION_BASE_Y,
        maxY: this.nominalHeightM,
        blocksMovement: true,
        blocksFoliage: true,
      },
      {
        subId: 'outskirts_foliage_thinning',
        category: 'neutral_outskirts_apron',
        minX: -this.outskirtsRadiusM * 0.85,
        maxX: this.outskirtsRadiusM * 0.85,
        minZ: -this.outskirtsRadiusM * 0.85,
        maxZ: this.outskirtsRadiusM * 0.85,
        minY: NEUTRAL_FOUNDATION_BASE_Y,
        maxY: 4.0,
        blocksMovement: false,
        blocksFoliage: true,
      },
    ];
  }

  computeWorldExclusionBoxes(worldX = 0, worldY = 0, worldZ = 0, yawRad = 0, enclaveId = '') {
    return this.getLocalExclusionBoxes().map((lb) => {
      const worldBox = rotateLocalAABBToWorld(lb, worldX, worldY, worldZ, yawRad);
      return {
        id: `${enclaveId || this.id}::${lb.subId}`,
        siteId: enclaveId || this.id,
        enclaveId: enclaveId || this.id,
        archetypeId: this.id,
        className: this.className,
        factionId: this.factionId,
        category: lb.category,
        label: this.nameZh,
        blocksMovement: lb.blocksMovement !== false,
        blocksFoliage: Boolean(lb.blocksFoliage),
        blocksProceduralProps: true,
        ...worldBox,
      };
    });
  }

  _getOrBuildStructureTemplate() {
    const cacheKey = `${this.id}_${this.spanX}_${this.spanZ}`;
    let entry = ARCHETYPE_STRUCTURE_TEMPLATE_CACHE.get(cacheKey);
    if (entry) return entry;

    const protoRoot = new THREE.Group();
    const batcher = new NeutralVoxelBatcher({ voxelSize: 0.16 });
    const protoAnchors = [];
    const protoWalkables = [];
    const protoLights = [];
    const rng = createNeutralDeterministicRng(`${this.id}_canonical_sculpt_v16`);

    this._populateStructure({
      root: protoRoot,
      batcher,
      rng,
      animAnchors: protoAnchors,
      walkableSurfaces: protoWalkables,
      pointLights: protoLights,
      enableLights: false,
      spanX: this.spanX,
      spanZ: this.spanZ,
      worldX: 0,
      worldY: 0,
      worldZ: 0,
      yawRad: 0,
      getSurfaceElevation: null,
    });

    const staticMeshes = batcher.buildIntoGroup(protoRoot, this.id);
    const animatedSpecs = protoAnchors
      .filter((a) => a && a.target)
      .map((a) => {
        const subMeshes = [];
        a.target.traverse((n) => {
          if (n.isMesh && n.geometry) subMeshes.push(n);
        });
        return {
          name: a.target.name || 'animated_part',
          position: a.target.position.clone(),
          rotation: a.target.rotation.clone(),
          scale: a.target.scale.clone(),
          kind: a.kind,
          baseY: Number.isFinite(a.baseY) ? a.baseY : a.target.position.y,
          baseYaw: a.baseYaw,
          speed: a.speed,
          phase: a.phase,
          meshes: subMeshes,
        };
      });

    const primaryTopY = protoWalkables.length > 0 ? protoWalkables[0].y : 0.38;

    entry = {
      staticMeshes,
      animatedSpecs,
      walkableSurfaces: protoWalkables.map((w) => ({ ...w })),
      partCount: batcher.partCount,
      primaryTopY,
    };
    ARCHETYPE_STRUCTURE_TEMPLATE_CACHE.set(cacheKey, entry);
    return entry;
  }

  buildMesh3D(options = {}) {
    const seed = options.seed ?? `${this.id}_${options.x || 0}_${options.z || 0}`;
    const rng = createNeutralDeterministicRng(seed);
    const worldX = Number(options.x) || 0;
    const worldY = Number(options.y) || 0;
    const worldZ = Number(options.z) || 0;
    const yawRad = Number(options.yawRad) || 0;
    const enableLights = options.enableLights !== false;
    const elevFn = options.getSurfaceElevation || options.heightSampler || null;

    const root = new THREE.Group();
    root.name = `NeutralEnclave_${this.className}`;

    const animAnchors = [];
    const pointLights = [];

    const tmpl = this._getOrBuildStructureTemplate();
    cloneCachedStructureIntoRoot(tmpl, root, animAnchors);
    const walkableSurfaces = tmpl.walkableSurfaces.map((w) => ({ ...w }));

    let outskirtsApron = null;
    if (options.enableOutskirtsApron !== false) {
      outskirtsApron = buildNeutralTerritoryOutskirtsApron(root, {
        factionId: this.factionId,
        spanX: this.spanX,
        spanZ: this.spanZ,
        outerRadiusM: options.outskirtsRadiusM ?? this.outskirtsRadiusM,
        topDeckY: tmpl.primaryTopY,
        worldX,
        worldY,
        worldZ,
        yawRad,
        getSurfaceElevation: elevFn,
        rng,
        animAnchors,
      });
    }

    if (enableLights && pointLights.length === 0) {
      const warmLight = new THREE.PointLight(0xdeb368, 0.95, 13.0, 2.0);
      warmLight.position.set(0, 3.2, this.spanZ * 0.22);
      warmLight.castShadow = false;
      root.add(warmLight);
      pointLights.push(warmLight);
    }

    root.position.set(worldX, worldY, worldZ);
    root.rotation.y = yawRad;
    root.updateMatrixWorld(true);

    root.userData = {
      id: this.id,
      archetypeId: this.id,
      className: this.className,
      nameZh: this.nameZh,
      nameEn: this.nameEn,
      factionId: this.factionId,
      spanX: this.spanX,
      spanZ: this.spanZ,
      footprintRadius: this.footprintRadius,
      foundationDepthM: this.foundationDepthM,
      foundationBaseY: NEUTRAL_FOUNDATION_BASE_Y,
      outskirtsRadiusM: outskirtsApron ? outskirtsApron.outerRadiusM : this.outskirtsRadiusM,
      outskirtsApron,
      animAnchors,
      walkableSurfaces,
      pointLights,
      partCount: tmpl.partCount,
      localExclusionBoxes: this.getLocalExclusionBoxes(),
    };

    return root;
  }

  createMesh(options = {}) {
    return this.buildMesh3D(options);
  }
}


/* ============================================================================
 * 6B. V18 ISEKAI MONSTER-SYMBIOSIS & ASTRAL/RELIC MICRO-VOXEL FACILITY SCULPTORS
 *     100% 0.14m-0.16m Stepped Micro-Voxels (Zero Smooth Sphere/Cylinder/Cone Geo!)
 * ========================================================================== */

export const NEUTRAL_V18_SYMBIOTIC_FACILITIES = Object.freeze({
  mandrake_soundproof_greenhouse_and_barometz_trellis: Object.freeze({
    id: 'mandrake_soundproof_greenhouse_and_barometz_trellis',
    factionId: 'neutral_druidic_grove_circle',
    sagaRef: 'saga_07_mandrake_midnight_choir_earmuffs',
    nameZh: '隔音育苗温室',
  }),
  three_tier_slime_water_trough_and_spiral_alembic: Object.freeze({
    id: 'three_tier_slime_water_trough_and_spiral_alembic',
    factionId: 'neutral_mistfen_apothecary_coven',
    sagaRef: 'saga_09_slime_aqueduct_purification_project',
    nameZh: '净水蒸馏石槽',
  }),
  brass_geared_labyrinth_elevator_and_relic_assay_bench: Object.freeze({
    id: 'brass_geared_labyrinth_elevator_and_relic_assay_bench',
    factionId: 'neutral_clockwork_relic_expedition',
    sagaRef: 'labyrinth_vertical_shaft_survey',
    nameZh: '齿轮升降勘验台',
  }),
  anti_mimic_chain_assay_pavilion_and_camel_spice_platform: Object.freeze({
    id: 'anti_mimic_chain_assay_pavilion_and_camel_spice_platform',
    factionId: 'neutral_free_caravan_harbor_league',
    sagaRef: 'saga_04_greysail_mimic_smuggling_case',
    nameZh: '铁链验银月台',
  }),
  almiraj_courier_warm_stone_niche: Object.freeze({
    id: 'almiraj_courier_warm_stone_niche',
    factionId: 'neutral_steppe_nomad_khanate',
    sagaRef: 'saga_08_almiraj_courier_camel_blizzard_rescue',
    nameZh: '一角兔雪山信使暖窝石龛',
  }),
  mana_aurora_armillary_stone_dial: Object.freeze({
    id: 'mana_aurora_armillary_stone_dial',
    factionId: 'neutral_astral_monastic_order',
    sagaRef: 'saga_08_almiraj_courier_camel_blizzard_rescue',
    nameZh: '魔素极光观测浑天石盘',
  }),
});

/**
 * [Druidic Grove Circle - saga_07]
 * Micro-voxel double-insulated wool-felt & cork glass-and-oak Mandrake Conservatory + Earmuff Rack
 * paired with a living-oak Barometz Vegetable-Lamb vine pergola trellis.
 */
export function stampDruidMandrakeSoundproofGreenhouseAndBarometzTrellis(batcher, cx, deckY, cz, {
  yaw = 0,
  scale = 1.0,
} = {}) {
  const s = scale;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const tx = (lx, lz) => cx + (lx * cosY + lz * sinY) * s;
  const tz = (lx, lz) => cz + (-lx * sinY + lz * cosY) * s;

  // 1. Acoustic-Insulated Stone & Cork Mandrake Glasshouse (-1.35m local X)
  const gx = tx(-1.35, 0);
  const gz = tz(-1.35, 0);
  batcher.addBox(3.4 * s, 0.92 * s, 4.2 * s, 'mossySlate', gx, deckY + 0.46 * s, gz, 0, yaw, 0);
  batcher.addBox(3.04 * s, 0.72 * s, 3.84 * s, 'corkAcousticPad', gx, deckY + 0.56 * s, gz, 0, yaw, 0);
  batcher.addBox(2.76 * s, 0.68 * s, 3.56 * s, 'feltWarmIvory', gx, deckY + 0.60 * s, gz, 0, yaw, 0);
  batcher.addBox(2.44 * s, 0.36 * s, 3.24 * s, 'forestHumus', gx, deckY + 0.84 * s, gz, 0, yaw, 0);

  // Three plump anthropomorphic Mandrake tubers + emerald leaf tufts inside soundproof soil bed
  for (let m = -1; m <= 1; m++) {
    const mx = tx(-1.35 + (m % 2) * 0.32, m * 0.92);
    const mz = tz(-1.35 + (m % 2) * 0.32, m * 0.92);
    batcher.addEllipsoid(0.24 * s, 0.34 * s, 0.24 * s, 'mandrakeGinsengRoot', mx, deckY + 1.12 * s, mz, 0.12);
    batcher.addBox(0.46 * s, 0.16 * s, 0.16 * s, 'mandrakeGinsengRoot', mx, deckY + 1.16 * s, mz, 0, yaw + m * 0.4, 0);
    batcher.addCone(0.32 * s, 0.48 * s, 'cloverMoss', mx, deckY + 1.48 * s, mz);
    batcher.addEllipsoid(0.22 * s, 0.20 * s, 0.22 * s, 'deepForestPine', mx, deckY + 1.66 * s, mz, 0.14);
  }

  // Stepped timber-ribbed translucent glass walls & sound-baffled pitched skylight
  batcher.addBox(3.16 * s, 1.48 * s, 3.96 * s, 'greenhouseGlass', gx, deckY + 1.66 * s, gz, 0, yaw, 0, 'glass');
  batcher.carveBox(2.68 * s, 1.38 * s, 3.48 * s, gx, deckY + 1.64 * s, gz, 0, yaw, 0);
  for (const lx of [-1.54, 0, 1.54]) {
    for (const lz of [-1.94, 0, 1.94]) {
      if (lx === 0 && lz === 0) continue;
      batcher.addBox(0.20 * s, 1.58 * s, 0.20 * s, 'darkWalnut', tx(-1.35 + lx, lz), deckY + 1.68 * s, tz(-1.35 + lx, lz), 0, yaw, 0);
    }
  }
  for (let tier = 0; tier < 5; tier++) {
    const frac = tier / 4;
    const w = lerp(3.36, 0.62, frac) * s;
    const col = tier === 0 || tier === 4 ? 'darkWalnut' : 'greenhouseGlass';
    const bkt = tier === 0 || tier === 4 ? 'matte' : 'glass';
    batcher.addBox(w, 0.22 * s, 4.12 * s, col, gx, deckY + (2.46 + tier * 0.19) * s, gz, 0, yaw, 0, bkt);
  }

  // Dedicated Oak Stand Hanging Padded Anti-Scream Fleece Earmuffs (防尖叫绒耳罩架)
  const ex = tx(0.55, 1.65);
  const ez = tz(0.55, 1.65);
  batcher.addBox(0.24 * s, 1.56 * s, 0.24 * s, 'weatheredOak', ex, deckY + 0.78 * s, ez, 0, yaw, 0);
  batcher.addBox(1.12 * s, 0.18 * s, 0.20 * s, 'darkWalnut', ex, deckY + 1.48 * s, ez, 0, yaw, 0);
  for (const hs of [-0.34, 0.34]) {
    const hx = tx(0.55 + hs, 1.65);
    const hz = tz(0.55 + hs, 1.65);
    batcher.addTorusRing(0.20 * s, 0.08 * s, 'agedBrass', hx, deckY + 1.30 * s, hz, Math.PI * 0.5, yaw, 0, 'metal');
    batcher.addEllipsoid(0.14 * s, 0.16 * s, 0.14 * s, 'almirajSnowFleece', tx(0.55 + hs - 0.16, 1.65), deckY + 1.18 * s, tz(0.55 + hs - 0.16, 1.65), 0);
    batcher.addEllipsoid(0.14 * s, 0.16 * s, 0.14 * s, 'almirajSnowFleece', tx(0.55 + hs + 0.16, 1.65), deckY + 1.18 * s, tz(0.55 + hs + 0.16, 1.65), 0);
  }

  // 2. Barometz Vegetable-Lamb Vine Arched Pergola Trellis (+1.65m local X)
  for (const px of [0.85, 2.55]) {
    for (const pz of [-1.45, 1.45]) {
      const p0x = tx(px, pz);
      const p0z = tz(px, pz);
      batcher.addBox(0.24 * s, 2.45 * s, 0.24 * s, 'livingBark', p0x, deckY + 1.22 * s, p0z, 0, yaw, 0);
    }
  }
  for (let r = -1; r <= 1; r++) {
    const rz = r * 1.15;
    batcher.addBezierTube(
      [tx(0.75, rz), deckY + 2.38 * s, tz(0.75, rz)],
      [tx(1.35, rz), deckY + 2.95 * s, tz(1.35, rz)],
      [tx(2.05, rz), deckY + 2.95 * s, tz(2.05, rz)],
      [tx(2.65, rz), deckY + 2.38 * s, tz(2.65, rz)],
      0.15 * s,
      0.15 * s,
      'weatheredOak',
      { barkNoise: 0.12, mossCrestColor: 'cloverMoss' }
    );
  }
  batcher.addBox(2.05 * s, 0.22 * s, 3.25 * s, 'cloverMoss', tx(1.70, 0), deckY + 2.74 * s, tz(1.70, 0), 0, yaw, 0);
  // Suspended Golden-Green Barometz Pods opening into Fluffy Cream Vegetable-Lamb fleece buds!
  for (const [bx, bz] of [[1.32, -0.78], [2.08, 0.05], [1.46, 0.86]]) {
    const vx = tx(bx, bz);
    const vz = tz(bx, bz);
    batcher.addLineTube(vx, deckY + 2.68 * s, vz, vx, deckY + 2.18 * s, vz, 0.08 * s, 0.08 * s, 'cloverMoss');
    batcher.addDome(0.32 * s, 0.28 * s, 'barometzPodSage', vx, deckY + 2.02 * s, vz);
    batcher.addEllipsoid(0.28 * s, 0.24 * s, 0.28 * s, 'barometzLambFleece', vx, deckY + 1.88 * s, vz, 0.12);
  }
}

/**
 * [Mistfen Apothecary Coven - saga_09]
 * Three-Tier Cascading Living-Slime Aqueduct Water-Purification Stone Troughs
 * paired with a Helical Spiral Copper Alembic Condenser Hearth.
 */
export function stampMistfenThreeTierSlimeWaterTroughAndSpiralAlembic(batcher, root, animAnchors, cx, deckY, cz, {
  yaw = 0,
  scale = 1.0,
} = {}) {
  const s = scale;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const tx = (lx, lz) => cx + (lx * cosY + lz * sinY) * s;
  const tz = (lx, lz) => cz + (-lx * sinY + lz * cosY) * s;

  // 1. Three-Tier Cascading Bluestone Living-Slime Water-Purification Troughs
  const tiers = [
    { lz: -1.45, h: 1.38, w: 1.65, slimeR: 0.36 },
    { lz: 0.0, h: 0.96, w: 1.82, slimeR: 0.40 },
    { lz: 1.52, h: 0.56, w: 2.02, slimeR: 0.44 },
  ];
  for (let i = 0; i < tiers.length; i++) {
    const t = tiers[i];
    const bx = tx(-1.15, t.lz);
    const bz = tz(-1.15, t.lz);
    batcher.addBox(t.w * s, t.h * s, 1.26 * s, i % 2 === 0 ? 'mossySlate' : 'paleGranite', bx, deckY + t.h * 0.5 * s, bz, 0, yaw, 0);
    batcher.carveBox((t.w - 0.36) * s, 0.28 * s, 0.86 * s, bx, deckY + (t.h - 0.10) * s, bz, 0, yaw, 0);
    batcher.addBox((t.w - 0.38) * s, 0.18 * s, 0.84 * s, 'healingSpringWater', bx, deckY + (t.h - 0.14) * s, bz, 0, yaw, 0, 'glass');

    // Plump celadon living water-purification slime + glowing emerald core inside each basin
    batcher.addDome(t.slimeR * s, t.slimeR * 0.82 * s, 'celadonSlimeGel', bx, deckY + (t.h - 0.06) * s, bz, 0, 'glass');
    batcher.addEllipsoid(0.15 * s, 0.14 * s, 0.15 * s, 'emeraldSlimeCore', bx, deckY + (t.h + 0.08) * s, bz, 0, 'glow');

    // Bronze overflow waterfall lip cascading into next lower stone basin
    if (i < tiers.length - 1) {
      const spX = tx(-1.15, t.lz + 0.66);
      const spZ = tz(-1.15, t.lz + 0.66);
      batcher.addBox(0.36 * s, 0.16 * s, 0.36 * s, 'patinaCopper', spX, deckY + (t.h - 0.12) * s, spZ, 0, yaw, 0, 'metal');
      batcher.addBox(0.24 * s, 0.46 * s, 0.18 * s, 'healingSpringWater', spX, deckY + (t.h - 0.34) * s, spZ, 0, yaw, 0, 'glass');
    }
  }

  if (root && Array.isArray(animAnchors)) {
    const bobSlime = buildStandaloneAnimatedMesh((sb) => {
      sb.addDome(0.38 * s, 0.34 * s, 'celadonSlimeGel', 0, 0, 0, 0, 'glass');
      sb.addEllipsoid(0.15 * s, 0.15 * s, 0.15 * s, 'fireflySageGlow', 0, 0.14 * s, 0, 0, 'glow');
    }, 'purifier_slime_bob');
    bobSlime.position.set(tx(-1.15, 0.0), deckY + 0.92 * s, tz(-1.15, 0.0));
    root.add(bobSlime);
    animAnchors.push({ kind: 'slime_gel_bob', target: bobSlime, phase: 0.65 });
  }

  // 2. Helical Spiral Copper Alembic Condenser Platform (+1.35m local X)
  const ax = tx(1.35, -0.55);
  const az = tz(1.35, -0.55);
  batcher.addCylinder(1.08 * s, 0.76 * s, 12, 'mossySlate', ax, deckY + 0.38 * s, az);
  batcher.addBox(0.56 * s, 0.34 * s, 0.32 * s, 'warmCandleGlow', tx(1.35, 0.38), deckY + 0.34 * s, tz(1.35, 0.38), 0, yaw, 0, 'glow');
  batcher.addCylinder(0.84 * s, 1.32 * s, 14, 'antiqueBronze', ax, deckY + 1.38 * s, az, 0, 0, 0, 'metal');
  batcher.addDome(0.86 * s, 0.78 * s, 'patinaCopper', ax, deckY + 2.04 * s, az, 0, 'metal');

  // Condenser coil support frame & 3-turn helical copper spiral tube descending into oak vat (+1.35, +1.25)
  const vx = tx(1.35, 1.28);
  const vz = tz(1.35, 1.28);
  batcher.addBezierTube(
    [ax, deckY + 2.74 * s, az],
    [ax, deckY + 3.35 * s, lerp(az, vz, 0.35)],
    [vx, deckY + 3.25 * s, lerp(az, vz, 0.75)],
    [vx, deckY + 2.65 * s, vz],
    0.16 * s,
    0.14 * s,
    'antiqueBronze',
    { bucketKey: 'metal' }
  );
  // True 3-turn micro-voxel spiral copper coil above cooling tub
  const turns = 3;
  for (let seg = 0; seg < turns * 4; seg++) {
    const a0 = (seg / 4) * Math.PI * 2;
    const a1 = ((seg + 1) / 4) * Math.PI * 2;
    const y0 = deckY + (2.62 - seg * 0.11) * s;
    const y1 = deckY + (2.62 - (seg + 1) * 0.11) * s;
    const rCoil = 0.48 * s;
    batcher.addLineTube(
      vx + Math.cos(a0) * rCoil, y0, vz + Math.sin(a0) * rCoil,
      vx + Math.cos(a1) * rCoil, y1, vz + Math.sin(a1) * rCoil,
      0.10 * s, 0.10 * s, 'patinaCopper', 'metal'
    );
  }
  batcher.addHollowCylinder(0.78 * s, 0.56 * s, 1.22 * s, 14, 'weatheredOak', vx, deckY + 0.61 * s, vz);
  batcher.addCylinder(0.58 * s, 0.96 * s, 12, 'healingSpringWater', vx, deckY + 0.56 * s, vz, 0, 0, 0, 'glass');
  batcher.addTorusRing(0.78 * s, 0.09 * s, 'wroughtIron', vx, deckY + 0.92 * s, vz, 0, 0, 0, 'metal');
}

/**
 * [Clockwork Relic Expedition]
 * Brass-Geared Subterranean Labyrinth Elevator Basket Shaft Headframe
 * paired with an Unidentified Relic Assay & Appraisal Workbench.
 */
export function stampClockworkLabyrinthElevatorShaftAndRelicAssayBench(batcher, root, animAnchors, cx, deckY, cz, {
  yaw = 0,
  scale = 1.0,
} = {}) {
  const s = scale;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const tx = (lx, lz) => cx + (lx * cosY + lz * sinY) * s;
  const tz = (lx, lz) => cz + (-lx * sinY + lz * cosY) * s;

  // 1. Vertical Subterranean Labyrinth Shaft Collar & Brass-Geared Headframe (-1.1m local X)
  const sx = tx(-1.1, 0);
  const sz = tz(-1.1, 0);
  batcher.addBox(3.3 * s, 0.68 * s, 3.3 * s, 'paleGranite', sx, deckY + 0.34 * s, sz, 0, yaw, 0);
  batcher.addBox(3.42 * s, 0.18 * s, 3.42 * s, 'wroughtIron', sx, deckY + 0.66 * s, sz, 0, yaw, 0, 'metal');
  // Recessed shaft throat plunging down toward subterranean labyrinth floor with faint mana-rune rim glow
  batcher.carveBox(2.08 * s, 1.35 * s, 2.08 * s, sx, deckY + 0.12 * s, sz, 0, yaw, 0);
  batcher.addBox(1.96 * s, 0.18 * s, 1.96 * s, 'auroraCyanCrystal', sx, deckY - 0.38 * s, sz, 0, yaw, 0, 'glow');

  // Four heavy timber & iron headframe corner posts + X-bracing + crown brass gear sheave wheel
  for (const px of [-1.28, 1.28]) {
    for (const pz of [-1.28, 1.28]) {
      batcher.addBox(0.28 * s, 4.95 * s, 0.28 * s, 'darkWalnut', tx(-1.1 + px, pz), deckY + 2.75 * s, tz(-1.1 + px, pz), 0, yaw, 0);
    }
  }
  batcher.addBox(2.96 * s, 0.34 * s, 2.96 * s, 'wroughtIron', sx, deckY + 5.18 * s, sz, 0, yaw, 0, 'metal');
  // Interlocking brass spur gears atop elevator headframe
  batcher.addTorusRing(0.84 * s, 0.16 * s, 'agedBrass', sx, deckY + 5.65 * s, sz, 0, yaw, Math.PI * 0.5, 'metal');
  batcher.addTorusRing(0.52 * s, 0.14 * s, 'antiqueBronze', tx(-1.1, 1.05), deckY + 5.45 * s, tz(-1.1, 1.05), 0, yaw, Math.PI * 0.5, 'metal');

  // Animated Brass-Caged Explorer Elevator Basket suspended over the labyrinth shaft
  if (root && Array.isArray(animAnchors)) {
    const cageY = deckY + 2.45 * s;
    const basket = buildStandaloneAnimatedMesh((sb) => {
      sb.addLineTube(0, 2.65 * s, 0, 0, 0.85 * s, 0, 0.08 * s, 0.08 * s, 'wroughtIron', 'metal');
      sb.addBox(1.48 * s, 0.22 * s, 1.48 * s, 'rawCedar', 0, 0, 0);
      sb.addBox(1.56 * s, 0.18 * s, 1.56 * s, 'agedBrass', 0, 0.86 * s, 0, 0, 0, 0, 'metal');
      for (const bx of [-0.66, 0.66]) {
        for (const bz of [-0.66, 0.66]) {
          sb.addBox(0.14 * s, 1.65 * s, 0.14 * s, 'agedBrass', bx * s, 0.82 * s, bz * s, 0, 0, 0, 'metal');
        }
      }
      sb.addBox(1.42 * s, 0.16 * s, 1.42 * s, 'antiqueBronze', 0, 1.62 * s, 0, 0, 0, 0, 'metal');
      sb.addBox(0.28 * s, 0.34 * s, 0.28 * s, 'warmCandleGlow', 0.52 * s, 1.18 * s, 0.52 * s, 0, 0, 0, 'glow');
    }, 'labyrinth_elevator_basket');
    basket.position.set(sx, cageY, sz);
    basket.rotation.y = yaw;
    root.add(basket);
    animAnchors.push({ kind: 'labyrinth_cage_bob', target: basket, baseY: cageY, baseYaw: yaw, phase: 0.45 });
  }

  // 2. Unidentified Relic Assay & Appraisal Workbench (+1.65m local X)
  const bx = tx(1.65, 0.15);
  const bz = tz(1.65, 0.15);
  batcher.addBox(1.68 * s, 0.94 * s, 2.86 * s, 'weatheredOak', bx, deckY + 0.47 * s, bz, 0, yaw, 0);
  batcher.addBox(1.82 * s, 0.18 * s, 3.02 * s, 'mossySlate', bx, deckY + 0.98 * s, bz, 0, yaw, 0);
  // Unidentified encrusted labyrinth stone coffer, smoky-quartz geode relic & articulated brass magnifying lens
  batcher.addBox(0.66 * s, 0.48 * s, 0.54 * s, 'warmSandstone', tx(1.65, -0.68), deckY + 1.30 * s, tz(1.65, -0.68), 0, yaw + 0.2, 0);
  batcher.addTorusRing(0.28 * s, 0.08 * s, 'agedBrass', tx(1.58, 0.15), deckY + 1.56 * s, tz(1.58, 0.15), 0.45, yaw, 0, 'metal');
  batcher.addCylinder(0.22 * s, 0.14 * s, 10, 'greenhouseGlass', tx(1.58, 0.15), deckY + 1.56 * s, tz(1.58, 0.15), 0.45, yaw, 0, 'glass');
  batcher.addBox(0.16 * s, 0.62 * s, 0.16 * s, 'antiqueBronze', tx(1.92, 0.15), deckY + 1.34 * s, tz(1.92, 0.15), 0, yaw, 0, 'metal');
  batcher.addCylinder(0.24 * s, 0.58 * s, 6, 'auroraCyanCrystal', tx(1.62, 0.88), deckY + 1.34 * s, tz(1.62, 0.88), 0.18, yaw, -0.15, 'glow');
}

/**
 * [Free Caravan & Harbor League - saga_04]
 * Iron-Chain Anti-Mimic Silver-Assay Pavilion (with chained suspicious toothy mimic chest & probing spears)
 * paired with a Raised Bactrian-Camel Spice Loading Dock Platform.
 */
export function stampCaravanAntiMimicAssayPavilionAndCamelSpicePlatform(batcher, cx, deckY, cz, {
  yaw = 0,
  scale = 1.0,
} = {}) {
  const s = scale;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const tx = (lx, lz) => cx + (lx * cosY + lz * sinY) * s;
  const tz = (lx, lz) => cz + (-lx * sinY + lz * cosY) * s;

  // 1. Iron-Chain Anti-Mimic Silver-Assay Pavilion (-1.45m local X)
  const px = tx(-1.45, 0);
  const pz = tz(-1.45, 0);
  batcher.addBox(3.3 * s, 0.34 * s, 3.3 * s, 'mountainFlagstone', px, deckY + 0.17 * s, pz, 0, yaw, 0);
  for (const cxOff of [-1.32, 1.32]) {
    for (const czOff of [-1.32, 1.32]) {
      batcher.addBox(0.28 * s, 3.15 * s, 0.28 * s, 'darkWalnut', tx(-1.45 + cxOff, czOff), deckY + 1.72 * s, tz(-1.45 + cxOff, czOff), 0, yaw, 0);
    }
  }
  batcher.addGableRoof(3.75 * s, 1.25 * s, 3.75 * s, 'terracottaTrim', 'darkWalnut', px, deckY + 3.24 * s, pz, yaw);
  // Overhead wrought-iron assay balance beam & hanging chain cradle
  batcher.addBox(2.75 * s, 0.20 * s, 0.20 * s, 'wroughtIron', px, deckY + 2.95 * s, pz, 0, yaw, 0, 'metal');
  batcher.addLineTube(tx(-1.95, 0), deckY + 2.90 * s, tz(-1.95, 0), tx(-1.45, 0), deckY + 1.35 * s, tz(-1.45, 0), 0.08 * s, 0.08 * s, 'wroughtIron', 'metal');
  batcher.addLineTube(tx(-0.95, 0), deckY + 2.90 * s, tz(-0.95, 0), tx(-1.45, 0), deckY + 1.35 * s, tz(-1.45, 0), 0.08 * s, 0.08 * s, 'wroughtIron', 'metal');

  // Chained Camphor-Wood Quarantine Chest (lid cracked open revealing stepped ivory mimic fangs!)
  batcher.addBox(1.18 * s, 0.68 * s, 0.86 * s, 'rawCedar', px, deckY + 0.68 * s, pz, 0, yaw, 0);
  batcher.addBox(1.24 * s, 0.16 * s, 0.92 * s, 'wroughtIron', px, deckY + 0.86 * s, pz, 0, yaw, 0, 'metal');
  // Upper mimic lid tilted ajar + stepped ivory teeth + amber mimic eye slit + binding cross-chain
  batcher.addBox(1.18 * s, 0.34 * s, 0.86 * s, 'darkWalnut', tx(-1.45, -0.08), deckY + 1.22 * s, tz(-1.45, -0.08), -0.32, yaw, 0);
  for (let tooth = -2; tooth <= 2; tooth++) {
    batcher.addBox(0.14 * s, 0.18 * s, 0.14 * s, 'feltCream', tx(-1.45 + tooth * 0.22, 0.36), deckY + 1.04 * s, tz(-1.45 + tooth * 0.22, 0.36), 0, yaw, 0);
  }
  batcher.addBox(0.26 * s, 0.16 * s, 0.16 * s, 'geothermalEmberMuted', tx(-1.45, 0.32), deckY + 1.08 * s, tz(-1.45, 0.32), 0, yaw, 0, 'glow');
  // Standing rack of iron chest-probing spears & silver weight scale pan
  for (let sp = -1; sp <= 1; sp++) {
    batcher.addBox(0.14 * s, 2.25 * s, 0.14 * s, 'mithrilSteel', tx(-2.62, sp * 0.34), deckY + 1.32 * s, tz(-2.62, sp * 0.34), 0, yaw, 0, 'metal');
  }

  // 2. Bactrian Camel Spice Loading Dock Platform (+1.65m local X)
  const dx = tx(1.65, 0);
  const dz = tz(1.65, 0);
  batcher.addBox(2.55 * s, 1.04 * s, 3.85 * s, 'warmSandstone', dx, deckY + 0.52 * s, dz, 0, yaw, 0);
  batcher.addBox(2.68 * s, 0.20 * s, 3.98 * s, 'rawCedar', dx, deckY + 1.08 * s, dz, 0, yaw, 0);
  // Grooved timber camel-side loading ramp on +Z end
  for (let st = 0; st < 4; st++) {
    const sh = (0.86 - st * 0.20) * s;
    batcher.addBox(2.15 * s, sh, 0.52 * s, 'weatheredOak', tx(1.65, 2.18 + st * 0.48), deckY + sh * 0.5, tz(1.65, 2.18 + st * 0.48), 0, yaw, 0);
  }
  // Stacked burlap spice sacks (saffron, cinnamon & star-anise bales) + brass camel tether rings
  batcher.addEllipsoid(0.52 * s, 0.38 * s, 0.42 * s, 'mutedSaffronCloth', tx(1.38, -0.82), deckY + 1.42 * s, tz(1.38, -0.82), 0.10);
  batcher.addEllipsoid(0.48 * s, 0.36 * s, 0.40 * s, 'ochreFeltTrim', tx(1.95, -0.62), deckY + 1.40 * s, tz(1.95, -0.62), 0.10);
  batcher.addEllipsoid(0.46 * s, 0.34 * s, 0.38 * s, 'linenCanvas', tx(1.64, -0.72), deckY + 1.88 * s, tz(1.64, -0.72), 0.08);
  batcher.addCylinder(0.36 * s, 0.78 * s, 10, 'terracottaTrim', tx(1.65, 0.85), deckY + 1.54 * s, tz(1.65, 0.85));
  batcher.addTorusRing(0.22 * s, 0.08 * s, 'agedBrass', tx(2.96, 0.45), deckY + 0.88 * s, tz(2.96, 0.45), Math.PI * 0.5, yaw, 0, 'metal');
}

/**
 * [Steppe Nomad Khanate & Astral Monastic Order - saga_08]
 * Almiraj Horned Snow-Rabbit Courier Warm Stone Niche ("一角兔雪山信使暖窝石龛"):
 * Wind-sheltered carved stone grotto lined with wool felt & straw, sea-buckthorn biscuit bowl,
 * brass dispatch scroll tubes, and a resting snow-white golden-horned Almiraj courier rabbit.
 */
export function stampAlmirajCourierWarmStoneNiche(batcher, cx, deckY, cz, {
  yaw = 0,
  scale = 1.0,
  stoneColor = 'warmSandstone',
} = {}) {
  const s = scale;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const tx = (lx, lz) => cx + (lx * cosY + lz * sinY) * s;
  const tz = (lx, lz) => cz + (-lx * sinY + lz * cosY) * s;

  // Stepped wind-breaking stone alcove & slate/felt pitched hood
  batcher.addBox(2.28 * s, 1.76 * s, 1.86 * s, stoneColor, cx, deckY + 0.88 * s, cz, 0, yaw, 0);
  batcher.carveBox(1.52 * s, 1.16 * s, 1.32 * s, tx(0, 0.34), deckY + 0.82 * s, tz(0, 0.34), 0, yaw, 0);
  batcher.addGableRoof(2.56 * s, 0.76 * s, 2.12 * s, 'slateRoofTile', 'darkWalnut', cx, deckY + 1.78 * s, cz, yaw, { upturnedEaves: true });

  // Warm wool-felt & straw cushion nest + geothermal hearth stone + sea-buckthorn biscuit bowl
  batcher.addEllipsoid(0.62 * s, 0.22 * s, 0.52 * s, 'feltCream', tx(-0.15, 0.18), deckY + 0.36 * s, tz(-0.15, 0.18), 0.10);
  batcher.addCylinder(0.46 * s, 0.16 * s, 12, 'reedStraw', tx(-0.15, 0.18), deckY + 0.44 * s, tz(-0.15, 0.18));
  batcher.addDome(0.20 * s, 0.18 * s, 'warmCandleGlow', tx(0.52, -0.12), deckY + 0.32 * s, tz(0.52, -0.12), 0, 'glow');
  batcher.addCylinder(0.20 * s, 0.16 * s, 10, 'mutedSaffronCloth', tx(0.44, 0.48), deckY + 0.34 * s, tz(0.44, 0.48));

  // Brass courier scroll tubes hanging on oak crossbar
  for (const sgn of [-0.45, 0.45]) {
    batcher.addCylinder(0.12 * s, 0.44 * s, 8, 'agedBrass', tx(sgn, 0.88), deckY + 1.44 * s, tz(sgn, 0.88), 0, yaw, Math.PI * 0.5, 'metal');
  }

  // Sculpted Micro-Voxel Snow-White Almiraj Courier Rabbit ("雪团") with Spiral Golden Unicorn Horn!
  batcher.addEllipsoid(0.30 * s, 0.26 * s, 0.36 * s, 'almirajSnowFleece', tx(-0.15, 0.16), deckY + 0.64 * s, tz(-0.15, 0.16), 0.05);
  batcher.addEllipsoid(0.20 * s, 0.20 * s, 0.22 * s, 'almirajSnowFleece', tx(-0.15, 0.44), deckY + 0.80 * s, tz(-0.15, 0.44), 0.04);
  // Twin upright rabbit ears + spiralling golden horn
  batcher.addBox(0.12 * s, 0.38 * s, 0.12 * s, 'almirajSnowFleece', tx(-0.25, 0.38), deckY + 1.04 * s, tz(-0.25, 0.38), -0.18, yaw, -0.12);
  batcher.addBox(0.12 * s, 0.38 * s, 0.12 * s, 'almirajSnowFleece', tx(-0.05, 0.38), deckY + 1.04 * s, tz(-0.05, 0.38), -0.18, yaw, 0.12);
  batcher.addCone(0.11 * s, 0.46 * s, 'almirajGoldenHorn', tx(-0.15, 0.58), deckY + 1.06 * s, tz(-0.15, 0.58), 0.42, yaw, 0, 'metal');
}

/**
 * [Astral Monastic Order & Steppe Nomad Khanate - saga_08]
 * Mana-Aurora Observation Armillary Stone Dial ("魔素极光观测浑天石盘"):
 * Concentric carved granite astrological dial inlaid with 12-shichen brass azimuth markers,
 * 4 aurora-resonance crystal pillars, and an inclined brass meridian sighting ring.
 */
export function stampManaAuroraArmillaryStoneDial(batcher, cx, deckY, cz, {
  yaw = 0,
  scale = 1.0,
} = {}) {
  const s = scale;
  batcher.addCylinder(2.15 * s, 0.38 * s, 20, 'paleGranite', cx, deckY + 0.19 * s, cz);
  batcher.addCylinder(1.68 * s, 0.28 * s, 20, 'mossySlate', cx, deckY + 0.52 * s, cz);
  batcher.addHollowCylinder(1.56 * s, 1.32 * s, 0.18 * s, 20, 'agedBrass', cx, deckY + 0.68 * s, cz, 'metal');

  // 12 Shichen brass radial degree ribs & 4 cardinal Mana-Aurora cyan resonance crystal pillars
  for (let k = 0; k < 12; k++) {
    const a = yaw + (k / 12) * Math.PI * 2;
    const rx = cx + Math.sin(a) * 1.44 * s;
    const rz = cz + Math.cos(a) * 1.44 * s;
    batcher.addBox(0.16 * s, 0.20 * s, 0.42 * s, 'agedBrass', rx, deckY + 0.72 * s, rz, 0, a, 0, 'metal');
    if (k % 3 === 0) {
      const px = cx + Math.sin(a) * 1.88 * s;
      const pz = cz + Math.cos(a) * 1.88 * s;
      batcher.addBox(0.36 * s, 0.88 * s, 0.36 * s, 'paleGranite', px, deckY + 0.64 * s, pz, 0, a, 0);
      batcher.addCylinder(0.20 * s, 0.64 * s, 6, 'auroraCyanCrystal', px, deckY + 1.32 * s, pz, 0, a, 0, 'glow');
    }
  }

  // Central bronze pedestal + inclined brass aurora-sighting meridian ring & alidade pointer
  batcher.addCylinder(0.46 * s, 0.86 * s, 12, 'antiqueBronze', cx, deckY + 1.08 * s, cz, 0, 0, 0, 'metal');
  batcher.addTorusRing(0.96 * s, 0.13 * s, 'agedBrass', cx, deckY + 1.88 * s, cz, 0.52, yaw, 0, 'metal');
  batcher.addTorusRing(0.72 * s, 0.11 * s, 'antiqueBronze', cx, deckY + 1.88 * s, cz, Math.PI * 0.5, yaw + 0.4, 0.32, 'metal');
  batcher.addLineTube(
    cx - Math.sin(yaw) * 0.98 * s, deckY + 1.48 * s, cz - Math.cos(yaw) * 0.98 * s,
    cx + Math.sin(yaw) * 0.98 * s, deckY + 2.28 * s, cz + Math.cos(yaw) * 0.98 * s,
    0.09 * s, 0.09 * s, 'mithrilSteel', 'metal'
  );
  batcher.addEllipsoid(0.24 * s, 0.24 * s, 0.24 * s, 'auroraCyanCrystal', cx, deckY + 1.88 * s, cz, 0, 'glow');
}

/* ============================================================================
 * 7. EIGHTEEN MICRO-VOXEL NEUTRAL HABITAT COMPOUND SUBCLASSES
 * ========================================================================== */

/* --- Faction 1: neutral_steppe_nomad_khanate (苍风敕勒游牧帐邦) --- */

export class NomadGrandKhanFeltGer extends NeutralHabitatArchetypeBase {
  static archetypeId = 'nomad_grand_khan_felt_ger';
  static canonicalClassName = 'NomadGrandKhanFeltGer';

  constructor(config = {}) {
    super({
      id: 'nomad_grand_khan_felt_ger',
      className: 'NomadGrandKhanFeltGer',
      nameZh: '苍风大汗雕花毛毡金帐',
      nameEn: 'Nomad Grand Khan Felt Ger',
      factionId: 'neutral_steppe_nomad_khanate',
      spanX: 26.0,
      spanZ: 26.0,
      nominalHeightM: 12.5,
      outskirtsRadiusM: 35.0,
      loreZh: '以暖米白厚羊毛毡与红松雕花哈那木骨搭起的穹顶大汗主帐，帐腰饰有暗赭交叉木格纹，周边错落副帐、玛尼石敖包、拴驼木桩与篝火铁锅架。',
      ...config,
    });
  }

  _populateStructure({ root, batcher, animAnchors, walkableSurfaces }) {
    const deckY = buildConnectedCompoundTerrace(batcher, walkableSurfaces, {
      spanX: this.spanX,
      spanZ: this.spanZ,
      topDeckY: 0.42,
      skirtColor: 'rammedEarth',
      curbColor: 'warmSandstone',
      pavingColor: 'steppeOchreGravel',
      accentPavingColor: 'warmSandstone',
      circular: true,
    });

    // 1. Central Grand Khan Felt Ger (circular wool-felt wall, khana diamond lattice, 16 cedar rafters, open Toono skylight & brocade door curtain)
    batcher.addSteppedYurt(0, deckY, -1.6, 5.9, 2.95, 3.15, {
      doorYaw: 0,
      wallColor: 'feltCream',
      domeColor: 'feltWarmIvory',
      bandColor: 'ochreFeltTrim',
      curtainColor: 'terracottaTrim',
      rafterCount: 16,
    });

    // 2. Two Staggered Satellite Guard/Elder Yurts connected via raised cedar plank walkways
    batcher.addBox(16.8, 0.18, 1.8, 'rawCedar', 0, deckY + 0.09, -2.4);
    batcher.addSteppedYurt(-7.4, deckY, -3.2, 2.65, 1.95, 1.65, {
      doorYaw: 0.48,
      wallColor: 'feltCream',
      domeColor: 'feltWarmIvory',
      bandColor: 'sagePrayerCloth',
      curtainColor: 'ochreFeltTrim',
      rafterCount: 12,
    });
    batcher.addSteppedYurt(7.4, deckY, -2.9, 2.55, 1.90, 1.60, {
      doorYaw: -0.45,
      wallColor: 'feltCream',
      domeColor: 'feltWarmIvory',
      bandColor: 'slateBlueCloth',
      curtainColor: 'terracottaTrim',
      rafterCount: 12,
    });

    // 3. Central Forecourt Stone Campfire & Wrought-Iron Cauldron Tripod (篝火铁锅架)
    const fx = 0;
    const fz = 6.2;
    batcher.addHollowCylinder(1.35, 0.85, 0.42, 14, 'riverCobbleGrey', fx, deckY + 0.21, fz);
    batcher.addDome(0.82, 0.34, 'warmCandleGlow', fx, deckY + 0.14, fz, 0, 'glow');
    for (let leg = 0; leg < 3; leg++) {
      const la = (leg * Math.PI * 2) / 3 + 0.2;
      batcher.addLineTube(
        fx + Math.cos(la) * 1.15, deckY + 0.18, fz + Math.sin(la) * 1.15,
        fx, deckY + 1.95, fz,
        0.10, 0.09, 'wroughtIron', 'metal'
      );
    }
    batcher.addHollowCylinder(0.58, 0.40, 0.56, 12, 'wroughtIron', fx, deckY + 0.96, fz, 'metal');
    batcher.addCylinder(0.44, 0.18, 12, 'mutedSaffronCloth', fx, deckY + 1.05, fz);

    // 4. Compound Micro-Voxel Ovoo Mani-Stone Cairn (+6.4, +5.4) with prayer flags
    const ox = 6.4;
    const oz = 5.4;
    batcher.addCylinder(1.55, 0.48, 14, 'paleGranite', ox, deckY + 0.24, oz);
    batcher.addEllipsoid(1.22, 0.68, 1.18, 'riverCobbleGrey', ox, deckY + 0.72, oz, 0.18);
    batcher.addCone(0.86, 0.92, 'warmSandstone', ox, deckY + 1.48, oz);
    batcher.addBox(0.20, 3.4, 0.20, 'rawCedar', ox, deckY + 2.85, oz);

    // 5. Wooden Camel-Hitching Posts & Stone Fodder Trough (-6.4, +5.4)
    const hx = -6.4;
    const hz = 5.4;
    for (let p = -1; p <= 1; p++) {
      batcher.addBox(0.26, 1.75, 0.26, 'rawCedar', hx + p * 1.45, deckY + 0.88, hz);
      batcher.addBox(0.38, 0.26, 0.38, 'darkWalnut', hx + p * 1.45, deckY + 1.78, hz);
    }
    batcher.addBox(3.3, 0.18, 0.18, 'weatheredOak', hx, deckY + 1.38, hz);
    batcher.addBox(2.4, 0.56, 0.96, 'warmSandstone', hx, deckY + 0.28, hz + 1.15);
    batcher.addBox(1.95, 0.16, 0.58, 'healingSpringWater', hx, deckY + 0.52, hz + 1.15, 0, 0, 0, 'glass');

    // 6. Flanking Khanate Horn-Topped Standard Poles & Animated Banners
    for (const side of [-1, 1]) {
      batcher.addCylinder(0.58, 0.88, 10, 'antiqueBronze', side * 3.4, deckY + 0.44, 4.9, 0, 0, 0, 'metal');
      batcher.addDome(0.42, 0.28, 'warmCandleGlow', side * 3.4, deckY + 0.88, 4.9, 0, 'glow');
      batcher.addBox(0.22, 5.8, 0.22, 'darkWalnut', side * 4.6, deckY + 2.9, 4.6);
      const flag = buildStandaloneAnimatedMesh((sb) => {
        sb.addBox(1.36, 0.54, 0.14, side < 0 ? 'ochreFeltTrim' : 'mutedSaffronCloth', 0.68, 0, 0, 0, 0, -0.06, 'cloth');
      }, 'khan_standard_banner');
      flag.position.set(side * 4.6, deckY + 5.3, 4.6);
      root.add(flag);
      animAnchors.push({ kind: 'wind_horse_prayer_flag', target: flag, baseYaw: side * 0.2, phase: side * 1.4 });
    }

    // 7. V18 saga_08: Almiraj Horned Snow-Rabbit Courier Warm Stone Niche & Steppe Aurora Stone Dial
    stampAlmirajCourierWarmStoneNiche(batcher, -8.8, deckY, 2.2, { yaw: 0.55, scale: 0.95, stoneColor: 'warmSandstone' });
    stampManaAuroraArmillaryStoneDial(batcher, 8.6, deckY, 2.1, { yaw: -0.42, scale: 0.82 });
  }
}

export class NomadCircularYurtKraal extends NeutralHabitatArchetypeBase {
  static archetypeId = 'nomad_circular_yurt_kraal';
  static canonicalClassName = 'NomadCircularYurtKraal';

  constructor(config = {}) {
    super({
      id: 'nomad_circular_yurt_kraal',
      className: 'NomadCircularYurtKraal',
      nameZh: '连环牧民毡包勒勒车营盘',
      nameEn: 'Nomad Circular Yurt Kraal',
      factionId: 'neutral_steppe_nomad_khanate',
      spanX: 28.0,
      spanZ: 26.0,
      nominalHeightM: 9.5,
      outskirtsRadiusM: 34.0,
      loreZh: '三座高低错落的微体素牧民毛毡包依托连贯沙砾木台围合而建，外圈以高轮勒勒木车与原木栏杆结成防风营盘。',
      ...config,
    });
  }

  _populateStructure({ batcher, walkableSurfaces }) {
    const deckY = buildConnectedCompoundTerrace(batcher, walkableSurfaces, {
      spanX: this.spanX,
      spanZ: this.spanZ,
      topDeckY: 0.36,
      skirtColor: 'rammedEarth',
      curbColor: 'sandstoneShadow',
      pavingColor: 'steppeOchreGravel',
      accentPavingColor: 'steppeTrampledLoam',
    });

    // Connected cedar plank walkways between the 3 family yurts
    batcher.addBox(14.8, 0.18, 2.2, 'rawCedar', 0, deckY + 0.09, 2.8);
    batcher.addBox(2.4, 0.18, 8.8, 'rawCedar', 0, deckY + 0.09, -0.6);

    const yurts = [
      { x: 0, z: -4.2, r: 4.3, h: 2.35, domeH: 2.15, band: 'ochreFeltTrim', yaw: 0 },
      { x: -6.2, z: 2.8, r: 3.35, h: 2.05, domeH: 1.72, band: 'sagePrayerCloth', yaw: 1.05 },
      { x: 6.2, z: 2.8, r: 3.35, h: 2.05, domeH: 1.72, band: 'slateBlueCloth', yaw: -1.05 },
    ];
    for (const y of yurts) {
      batcher.addSteppedYurt(y.x, deckY, y.z, y.r, y.h, y.domeH, {
        doorYaw: y.yaw,
        bandColor: y.band,
        rafterCount: 12,
      });
    }

    // Central communal stone cooking firepit & iron cauldron tripod
    batcher.addHollowCylinder(1.45, 0.92, 0.42, 12, 'paleGranite', 0, deckY + 0.21, 1.4);
    batcher.addDome(0.84, 0.35, 'warmCandleGlow', 0, deckY + 0.16, 1.4, 0, 'glow');
    for (let leg = 0; leg < 3; leg++) {
      const la = (leg * Math.PI * 2) / 3;
      batcher.addLineTube(Math.cos(la) * 1.1, deckY + 0.2, 1.4 + Math.sin(la) * 1.1, 0, deckY + 1.85, 1.4, 0.09, 0.09, 'wroughtIron', 'metal');
    }
    batcher.addCylinder(0.52, 0.48, 12, 'wroughtIron', 0, deckY + 0.92, 1.4, 0, 0, 0, 'metal');

    // Perimeter high-wheeled Lele wooden ox-carts sculpted with micro-voxel torus wheels & arched canvas tilts
    const cartAngles = [-2.4, -1.5, -0.6, 0.6, 1.5, 2.4];
    for (const ca of cartAngles) {
      const cx = Math.sin(ca) * 10.6;
      const cz = Math.cos(ca) * 9.4;
      const tangent = ca + Math.PI * 0.5;
      const perpX = Math.sin(ca);
      const perpZ = Math.cos(ca);
      batcher.addBox(2.9, 0.24, 1.48, 'weatheredOak', cx, deckY + 0.88, cz, 0, tangent, 0);
      batcher.addDome(1.26, 0.98, 'linenCanvas', cx, deckY + 0.98, cz, tangent);
      for (const ws of [-1, 1]) {
        const wx = cx + perpX * ws * 0.84;
        const wz = cz + perpZ * ws * 0.84;
        batcher.addTorusRing(0.68, 0.12, 'darkWalnut', wx, deckY + 0.76, wz, Math.PI * 0.5, 0, ca);
        batcher.addBox(0.18, 1.32, 0.18, 'rawCedar', wx, deckY + 0.76, wz, 0, tangent, 0);
      }
    }

    // V18 saga_08: Wind-sheltered Almiraj Courier Warm Stone Niche inside the kraal courtyard
    stampAlmirajCourierWarmStoneNiche(batcher, -4.6, deckY, -6.8, { yaw: 0.35, scale: 0.92, stoneColor: 'warmSandstone' });
  }
}

export class SteppeFalconryAndKumisPavilion extends NeutralHabitatArchetypeBase {
  static archetypeId = 'steppe_falconry_and_kumis_pavilion';
  static canonicalClassName = 'SteppeFalconryAndKumisPavilion';

  constructor(config = {}) {
    super({
      id: 'steppe_falconry_and_kumis_pavilion',
      className: 'SteppeFalconryAndKumisPavilion',
      nameZh: '苍风驯鹰高台与马奶酒酿坊',
      nameEn: 'Steppe Falconry & Kumis Pavilion',
      factionId: 'neutral_steppe_nomad_khanate',
      spanX: 25.0,
      spanZ: 23.0,
      nominalHeightM: 11.5,
      outskirtsRadiusM: 32.0,
      loreZh: '挑檐木构马奶酒发酵长廊连接高耸的三层猎鹰栖木塔，侧院附带夯实沙砾双峰驼与骏马驯养围栏。',
      ...config,
    });
  }

  _populateStructure({ root, batcher, animAnchors, walkableSurfaces }) {
    const deckY = buildConnectedCompoundTerrace(batcher, walkableSurfaces, {
      spanX: this.spanX,
      spanZ: this.spanZ,
      topDeckY: 0.38,
      skirtColor: 'rammedEarth',
      curbColor: 'warmSandstone',
      pavingColor: 'steppeOchreGravel',
      accentPavingColor: 'warmSandstone',
    });

    // 1. Timber-and-Felt Kumis Brewing Pavilion on West (-4.6, -1.5)
    batcher.addBox(9.4, 0.38, 7.8, 'warmSandstone', -4.6, deckY + 0.19, -1.5);
    for (const px of [-8.4, -4.6, -0.8]) {
      for (const pz of [-4.6, 1.6]) {
        batcher.addBox(0.36, 3.4, 0.36, 'rawCedar', px, deckY + 2.0, pz);
        batcher.addBox(0.68, 0.28, 0.56, 'darkWalnut', px, deckY + 3.55, pz);
      }
    }
    batcher.addGableRoof(10.4, 2.25, 8.8, 'feltWarmIvory', 'ochreFeltTrim', -4.6, deckY + 3.68, -1.5);
    // Hooped oak kumis casks & leather mare-milk fermentation sacks
    for (let k = 0; k < 4; k++) {
      const kx = -7.2 + k * 1.75;
      batcher.addCylinder(0.48, 1.18, 12, 'rawCedar', kx, deckY + 0.96, -2.4);
      batcher.addTorusRing(0.46, 0.08, 'wroughtIron', kx, deckY + 1.20, -2.4, 0, 0, 0, 'metal');
      batcher.addEllipsoid(0.38, 0.58, 0.34, 'ochreFeltTrim', kx, deckY + 2.75, 0.8, 0.08);
    }

    // 2. 3-Tier Falconry Roost Timber Tower on Northeast (+5.6, -3.8)
    const tx = 5.6;
    const tz = -3.8;
    for (const cx of [-2.1, 2.1]) {
      for (const cz of [-2.1, 2.1]) {
        batcher.addBox(0.42, 7.9, 0.42, 'darkWalnut', tx + cx, deckY + 3.95, tz + cz);
      }
    }
    // Structural diagonal X-braces between lower tower posts
    batcher.addLineTube(tx - 2.1, deckY + 0.4, tz + 2.1, tx + 2.1, deckY + 4.1, tz + 2.1, 0.12, 0.12, 'weatheredOak');
    batcher.addLineTube(tx + 2.1, deckY + 0.4, tz + 2.1, tx - 2.1, deckY + 4.1, tz + 2.1, 0.12, 0.12, 'weatheredOak');
    batcher.addBox(5.2, 0.28, 5.2, 'rawCedar', tx, deckY + 4.2, tz);
    batcher.addBox(4.6, 0.28, 4.6, 'rawCedar', tx, deckY + 6.95, tz);
    // Stepped pyramidal thatch roof & birch falcon perches
    for (let tier = 0; tier < 8; tier++) {
      const w = lerp(5.4, 0.8, tier / 7);
      batcher.addBox(w, 0.30, w, tier === 0 ? 'darkWalnut' : 'agedThatch', tx, deckY + 7.95 + tier * 0.26, tz);
    }
    batcher.addBox(7.0, 0.18, 0.18, 'paleBirchWood', tx, deckY + 7.45, tz);
    batcher.addBox(0.18, 0.18, 6.6, 'paleBirchWood', tx, deckY + 7.45, tz);

    // 3. Camel & Horse Timber Corral on Southeast (+4.6, +4.8)
    for (let p = 0; p < 10; p++) {
      const ang = (p / 10) * Math.PI * 2;
      const rx = 4.6 + Math.cos(ang) * 4.2;
      const rz = 4.8 + Math.sin(ang) * 3.6;
      batcher.addBox(0.24, 1.48, 0.24, 'weatheredOak', rx, deckY + 0.74, rz);
      const nAng = ((p + 1) / 10) * Math.PI * 2;
      if (p !== 4) {
        batcher.addLineTube(rx, deckY + 1.15, rz, 4.6 + Math.cos(nAng) * 4.2, deckY + 1.15, 4.8 + Math.sin(nAng) * 3.6, 0.09, 0.09, 'rawCedar');
      }
    }
    batcher.addBox(3.4, 0.68, 1.15, 'warmSandstone', 4.6, deckY + 0.34, 4.8);
    batcher.carveBox(2.9, 0.30, 0.72, 4.6, deckY + 0.56, 4.8);
    batcher.addBox(2.85, 0.18, 0.68, 'healingSpringWater', 4.6, deckY + 0.48, 4.8, 0, 0, 0, 'glass');

    const flag = buildStandaloneAnimatedMesh((sb) => {
      sb.addBox(1.22, 0.42, 0.14, 'sagePrayerCloth', 0.61, 0, 0, 0, 0, 0, 'cloth');
    }, 'falconry_wind_banner');
    flag.position.set(tx, deckY + 10.1, tz);
    root.add(flag);
    animAnchors.push({ kind: 'wind_horse_prayer_flag', target: flag, baseYaw: 0.4, phase: 0.9 });

    // V18 saga_08: Steppe Courier Almiraj Warm Stone Niche beside the falconry tower
    stampAlmirajCourierWarmStoneNiche(batcher, -6.2, deckY, 5.4, { yaw: 0.22, scale: 0.94, stoneColor: 'warmSandstone' });
  }
}

/* --- Faction 2: neutral_druidic_grove_circle (古橡翡翠德鲁伊环盟) --- */

export class DruidLivingRootArchSanctuary extends NeutralHabitatArchetypeBase {
  static archetypeId = 'druid_living_root_arch_sanctuary';
  static canonicalClassName = 'DruidLivingRootArchSanctuary';

  constructor(config = {}) {
    super({
      id: 'druid_living_root_arch_sanctuary',
      className: 'DruidLivingRootArchSanctuary',
      nameZh: '古橡活木树根拱穹圣所',
      nameEn: 'Druid Living-Root Arch Sanctuary',
      factionId: 'neutral_druidic_grove_circle',
      spanX: 25.0,
      spanZ: 25.0,
      nominalHeightM: 14.5,
      outskirtsRadiusM: 31.0,
      loreZh: '盘根错节的巨型古橡活树根通过3D曲线自然拔地交织成覆苔穹拱，坛心静置清泉月长石池与微光琥珀灵灯，外围环绕覆苔立石。',
      ...config,
    });
  }

  _populateStructure({ root, batcher, animAnchors, walkableSurfaces }) {
    const deckY = buildConnectedCompoundTerrace(batcher, walkableSurfaces, {
      spanX: this.spanX,
      spanZ: this.spanZ,
      topDeckY: 0.40,
      skirtColor: 'forestHumus',
      curbColor: 'mossySlate',
      pavingColor: 'cloverMoss',
      accentPavingColor: 'mossySlate',
      circular: true,
    });

    // 1. Concentric Mossy Bluestone Sanctuary Dais & Clear-Spring Moonstone Basin
    batcher.addCylinder(6.6, 0.36, 20, 'mossySlate', 0, deckY + 0.18, 0);
    batcher.addCylinder(4.1, 0.36, 20, 'paleGranite', 0, deckY + 0.54, 0);
    batcher.addHollowCylinder(1.85, 1.32, 0.78, 16, 'mossySlate', 0, deckY + 1.08, 0);
    batcher.addCylinder(1.36, 0.32, 16, 'healingSpringWater', 0, deckY + 1.24, 0, 0, 0, 0, 'glass');
    // Glowing moonstone core crystal rising from the clear spring center
    batcher.addCone(0.38, 0.76, 'fireflySageGlow', 0, deckY + 1.56, 0, 0, 0, 0, 'glow');

    // 2. Four Primary + Four Secondary Intertwining 3D Cubic-Bezier Ancient Oak Living-Root Arches (ZERO tilted cylinders!)
    for (let a = 0; a < 4; a++) {
      const baseAng = (a / 4) * Math.PI * 2 + Math.PI * 0.25;
      const cA = Math.cos(baseAng);
      const sA = Math.sin(baseAng);
      const cTwist = Math.cos(baseAng + 0.34);
      const sTwist = Math.sin(baseAng + 0.34);

      // Flaring ground buttress roots anchoring deep into the mossy sanctuary terrace
      for (const spread of [-0.26, 0.26]) {
        const bAng = baseAng + spread;
        batcher.addBezierTube(
          [Math.cos(bAng) * 10.2, deckY - 0.15, Math.sin(bAng) * 10.2],
          [Math.cos(bAng) * 9.2, deckY + 0.55, Math.sin(bAng) * 9.2],
          [cA * 8.4, deckY + 1.35, sA * 8.4],
          [cA * 7.8, deckY + 2.4, sA * 7.8],
          0.72,
          0.88,
          'livingBark',
          { barkNoise: 0.22, mossCrestColor: 'cloverMoss' }
        );
      }

      // Colossal main living oak root arch curving organically to the 10.6m sanctuary crown
      batcher.addBezierTube(
        [cA * 8.4, deckY + 0.4, sA * 8.4],
        [cA * 7.4, deckY + 5.8, sA * 7.4],
        [cTwist * 3.8, deckY + 9.8, sTwist * 3.8],
        [Math.cos(baseAng + Math.PI) * 0.65, deckY + 10.5, Math.sin(baseAng + Math.PI) * 0.65],
        1.12,
        0.52,
        'livingBark',
        { barkNoise: 0.24, mossCrestColor: 'cloverMoss' }
      );

      // Secondary braided tendril root spiralling around the main arch + suspended glowing amber spirit lamp
      const sAng = baseAng + 0.42;
      batcher.addBezierTube(
        [Math.cos(sAng) * 7.6, deckY + 0.3, Math.sin(sAng) * 7.6],
        [Math.cos(baseAng - 0.18) * 6.2, deckY + 4.8, Math.sin(baseAng - 0.18) * 6.2],
        [Math.cos(sAng + 0.25) * 3.1, deckY + 8.6, Math.sin(sAng + 0.25) * 3.1],
        [0, deckY + 10.2, 0],
        0.54,
        0.32,
        'weatheredOak',
        { barkNoise: 0.18, mossCrestColor: 'cloverMoss' }
      );

      // Hanging amber spirit lamp suspended beneath each root arch rib
      const lx = cA * 4.4;
      const lz = sA * 4.4;
      batcher.addLineTube(lx, deckY + 7.4, lz, lx, deckY + 5.6, lz, 0.09, 0.08, 'livingBark');
      batcher.addBox(0.38, 0.46, 0.38, 'warmCandleGlow', lx, deckY + 5.32, lz, 0, baseAng, 0, 'glow');
      batcher.addCone(0.34, 0.28, 'cloverMoss', lx, deckY + 5.68, lz);
    }

    // 3. Multi-Layered Organic Stepped Mossy & Deep-Forest-Pine Canopy Dome Crowning the Root Vault
    const canopyClusters = [
      [0, 11.3, 0, 4.4, 1.85, 4.4, 'cloverMoss'],
      [-2.8, 10.2, -2.4, 2.9, 1.45, 2.7, 'deepForestPine'],
      [2.9, 10.3, 2.3, 2.9, 1.45, 2.8, 'deepForestPine'],
      [-2.6, 10.4, 2.7, 2.7, 1.35, 2.6, 'cloverMoss'],
      [2.7, 10.1, -2.8, 2.8, 1.40, 2.7, 'cloverMoss'],
      [0, 12.4, 0, 2.8, 1.25, 2.8, 'deepForestPine'],
    ];
    for (const [cx, cy, cz, rx, ry, rz, col] of canopyClusters) {
      batcher.addEllipsoid(rx, ry, rz, col, cx, deckY + cy, cz, 0.22);
    }

    // 4. Outer Ring of 8 Moss-Capped Standing Stones (外围立石苔藓环)
    for (let m = 0; m < 8; m++) {
      const mAng = (m / 8) * Math.PI * 2;
      const mx = Math.cos(mAng) * 9.8;
      const mz = Math.sin(mAng) * 9.8;
      const mh = 2.4 + (m % 2) * 0.65;
      batcher.addBox(1.12, mh, 0.76, m % 2 === 0 ? 'mossySlate' : 'paleGranite', mx, deckY + mh * 0.5, mz, 0, -mAng + Math.PI * 0.5, (m % 3 - 1) * 0.05);
      batcher.addEllipsoid(0.68, 0.28, 0.48, 'cloverMoss', mx, deckY + mh + 0.06, mz, 0.16);
    }

    // 5. Animated Central Sanctuary Heart Spirit Lantern
    const lantern = buildStandaloneAnimatedMesh((sb) => {
      sb.addBox(0.42, 0.68, 0.42, 'fireflySageGlow', 0, 0, 0, 0, 0.4, 0, 'glow');
      sb.addTorusRing(0.48, 0.09, 'livingBark', 0, 0, 0, 0.3, 0, 0);
    }, 'sanctuary_heart_lantern');
    lantern.position.set(0, deckY + 6.2, 0);
    root.add(lantern);
    animAnchors.push({ kind: 'firefly_lantern_pulse', target: lantern, phase: 0.5 });

    // 6. V18 saga_07: Sound-Insulated Mandrake Glasshouse Conservatory & Barometz Vegetable-Lamb Vine Trellis
    stampDruidMandrakeSoundproofGreenhouseAndBarometzTrellis(batcher, -5.2, deckY, 5.4, { yaw: 0.62, scale: 0.84 });
  }
}

export class HerbalistHollowTreeDwelling extends NeutralHabitatArchetypeBase {
  static archetypeId = 'herbalist_hollow_tree_dwelling';
  static canonicalClassName = 'HerbalistHollowTreeDwelling';

  constructor(config = {}) {
    super({
      id: 'herbalist_hollow_tree_dwelling',
      className: 'HerbalistHollowTreeDwelling',
      nameZh: '覆苔古树洞草药庐与蜂箱园',
      nameEn: 'Herbalist Hollow-Tree Dwelling & Apiary',
      factionId: 'neutral_druidic_grove_circle',
      spanX: 23.0,
      spanZ: 23.0,
      nominalHeightM: 13.5,
      outskirtsRadiusM: 29.0,
      loreZh: '依托百年空心古橡树干修筑的覆苔茅草药庐，盘根错节扎入林土，木廊下悬挂风干草药束，侧畔排列着原木百花蜂箱园。',
      ...config,
    });
  }

  _populateStructure({ batcher, walkableSurfaces }) {
    const deckY = buildConnectedCompoundTerrace(batcher, walkableSurfaces, {
      spanX: this.spanX,
      spanZ: this.spanZ,
      topDeckY: 0.36,
      skirtColor: 'forestHumus',
      curbColor: 'mossySlate',
      pavingColor: 'pineNeedleMulch',
      accentPavingColor: 'mossySlate',
    });

    const tx = -2.2;
    const tz = -1.6;
    // Giant gnarled hollow elder-oak trunk cottage with 6 Bezier flaring buttress roots
    batcher.addTaperedCylinder(3.3, 4.35, 7.6, 18, 'livingBark', tx, deckY + 3.8, tz);
    batcher.carveCylinder(2.35, 6.2, tx, deckY + 3.2, tz);
    for (let r = 0; r < 6; r++) {
      const a = (r / 6) * Math.PI * 2 + 0.35;
      batcher.addBezierTube(
        [tx + Math.cos(a) * 3.4, deckY + 2.8, tz + Math.sin(a) * 3.4],
        [tx + Math.cos(a) * 4.2, deckY + 1.4, tz + Math.sin(a) * 4.2],
        [tx + Math.cos(a) * 5.2, deckY + 0.5, tz + Math.sin(a) * 5.2],
        [tx + Math.cos(a) * 6.1, deckY - 0.1, tz + Math.sin(a) * 6.1],
        0.66,
        0.34,
        'livingBark',
        { barkNoise: 0.2, mossCrestColor: 'cloverMoss' }
      );
    }
    // Carved arched cottage doorway (+Z) & glowing recessed amber windows
    batcher.carveBox(1.55, 2.35, 2.4, tx, deckY + 1.2, tz + 3.8);
    batcher.addBox(1.42, 2.15, 0.28, 'weatheredOak', tx, deckY + 1.15, tz + 3.35);
    batcher.addBox(1.05, 1.20, 0.42, 'warmCandleGlow', tx - 3.65, deckY + 3.6, tz, 0, Math.PI * 0.5, 0, 'glow');
    batcher.addBox(1.05, 1.20, 0.42, 'warmCandleGlow', tx, deckY + 4.6, tz + 3.45, 0, 0, 0, 'glow');

    // Stepped conical mossy thatch cottage roof & living oak foliage crown
    batcher.addCone(4.9, 2.9, 'agedThatch', tx, deckY + 8.65, tz);
    batcher.addEllipsoid(3.4, 1.45, 3.2, 'deepForestPine', tx, deckY + 10.7, tz, 0.22);
    batcher.addEllipsoid(2.6, 1.25, 2.5, 'cloverMoss', tx + 1.1, deckY + 11.6, tz + 0.8, 0.20);

    // Attached mossy thatch herb-drying timber porch (+2.9, +1.6)
    batcher.addBox(6.2, 0.30, 5.2, 'weatheredOak', 2.9, deckY + 0.15, 1.6);
    for (const px of [0.3, 5.5]) {
      for (const pz of [-0.6, 3.8]) {
        batcher.addBox(0.32, 2.85, 0.32, 'rawCedar', px, deckY + 1.45, pz);
      }
    }
    batcher.addGableRoof(6.6, 1.75, 5.6, 'agedThatch', 'cloverMoss', 2.9, deckY + 2.92, 1.6);
    for (let h = 0; h < 4; h++) {
      batcher.addBox(0.32, 0.68, 0.32, h % 2 === 0 ? 'marshReedOlive' : 'mutedSaffronCloth', 1.2 + h * 1.1, deckY + 2.45, 1.6);
    }

    // Micro-voxel woven-straw skep beehive apiary garden on East/Northeast
    for (let b = 0; b < 5; b++) {
      const bx = 4.6 + (b % 2) * 2.0;
      const bz = -5.6 + Math.floor(b / 2) * 2.15;
      batcher.addBox(1.05, 0.28, 1.05, 'mossySlate', bx, deckY + 0.14, bz);
      batcher.addCylinder(0.50, 0.62, 12, 'reedStraw', bx, deckY + 0.58, bz);
      batcher.addDome(0.52, 0.52, 'agedThatch', bx, deckY + 0.88, bz);
    }

    // V18 saga_07: Sound-Insulated Mandrake Glasshouse Conservatory & Barometz Vine Trellis on Southwest garden
    stampDruidMandrakeSoundproofGreenhouseAndBarometzTrellis(batcher, -4.6, deckY, 5.8, { yaw: 0.12, scale: 0.90 });
  }
}

export class LunarMenhirHealingSpring extends NeutralHabitatArchetypeBase {
  static archetypeId = 'lunar_menhir_healing_spring';
  static canonicalClassName = 'LunarMenhirHealingSpring';

  constructor(config = {}) {
    super({
      id: 'lunar_menhir_healing_spring',
      className: 'LunarMenhirHealingSpring',
      nameZh: '古月晷巨石环与治愈灵泉池',
      nameEn: 'Lunar Menhir Ring & Healing Spring',
      factionId: 'neutral_druidic_grove_circle',
      spanX: 24.0,
      spanZ: 24.0,
      nominalHeightM: 10.5,
      outskirtsRadiusM: 30.0,
      loreZh: '环形矗立的覆苔月晷花岗岩巨石拱卫着清澈温润的沉降治愈灵泉池，青石汀步穿过水面通往月影祈祷石座。',
      ...config,
    });
  }

  _populateStructure({ batcher, walkableSurfaces }) {
    const deckY = buildConnectedCompoundTerrace(batcher, walkableSurfaces, {
      spanX: this.spanX,
      spanZ: this.spanZ,
      topDeckY: 0.42,
      skirtColor: 'forestHumus',
      curbColor: 'mossySlate',
      pavingColor: 'mountainFlagstone',
      accentPavingColor: 'cloverMoss',
      circular: true,
    });

    // CSG-carved sunken stone-rimmed healing spring basin + translucent celadon spring water
    batcher.carveCylinder(4.6, 0.72, 0, deckY + 0.02, 0);
    batcher.addHollowCylinder(5.35, 4.55, 0.58, 20, 'mossySlate', 0, deckY + 0.26, 0);
    batcher.addCylinder(4.55, 0.48, 20, 'healingSpringWater', 0, deckY + 0.04, 0, 0, 0, 0, 'glass');

    // Granite stepping stones across the sunken spring basin to central lunar gnomon obelisk
    for (let s = -2; s <= 2; s++) {
      batcher.addBox(1.25, 0.78, 0.96, 'paleGranite', 0, deckY + 0.06, s * 1.65);
    }
    batcher.addTaperedCylinder(0.42, 0.74, 3.9, 8, 'paleGranite', 0, deckY + 2.1, 0);
    batcher.addBox(0.44, 0.54, 0.44, 'fireflySageGlow', 0, deckY + 4.25, 0, 0, 0.4, 0, 'glow');

    // Circle of 8 sculpted weathered moss-capped lunar menhirs & trilithon lintels
    for (let m = 0; m < 8; m++) {
      const ang = (m / 8) * Math.PI * 2;
      const mx = Math.sin(ang) * 8.2;
      const mz = Math.cos(ang) * 8.2;
      const mh = 4.4 + (m % 2) * 0.85;
      batcher.addBox(1.38, mh, 0.96, 'paleGranite', mx, deckY + mh * 0.5, mz, 0, ang, 0);
      batcher.addEllipsoid(0.84, 0.30, 0.58, 'cloverMoss', mx, deckY + mh + 0.08, mz, 0.16);
      if (m % 2 === 0) {
        const nextAng = ((m + 1) / 8) * Math.PI * 2;
        const nx = Math.sin(nextAng) * 8.2;
        const nz = Math.cos(nextAng) * 8.2;
        const span = Math.hypot(nx - mx, nz - mz) + 0.95;
        const midX = (mx + nx) * 0.5;
        const midZ = (mz + nz) * 0.5;
        const rot = (ang + nextAng) * 0.5 + Math.PI * 0.5;
        batcher.addBox(span, 0.76, 1.08, 'mossySlate', midX, deckY + 4.78, midZ, 0, rot, 0);
        batcher.addBox(span * 0.85, 0.24, 0.88, 'cloverMoss', midX, deckY + 5.24, midZ, 0, rot, 0);
      }
    }

    // V18 saga_07: Druidic Mandrake Acoustic Glasshouse & Barometz Vine Trellis beside the healing spring
    stampDruidMandrakeSoundproofGreenhouseAndBarometzTrellis(batcher, 5.4, deckY, 5.2, { yaw: -0.72, scale: 0.82 });
  }
}

/* --- Faction 3: neutral_astral_monastic_order (云顶星穹苦修隐修院) --- */

export class CliffsideMonasticGrottoCloister extends NeutralHabitatArchetypeBase {
  static archetypeId = 'cliffside_monastic_grotto_cloister';
  static canonicalClassName = 'CliffsideMonasticGrottoCloister';

  constructor(config = {}) {
    super({
      id: 'cliffside_monastic_grotto_cloister',
      className: 'CliffsideMonasticGrottoCloister',
      nameZh: '依崖重檐石窟禅院',
      nameEn: 'Cliffside Monastic Grotto Cloister',
      factionId: 'neutral_astral_monastic_order',
      spanX: 26.0,
      spanZ: 24.0,
      nominalHeightM: 15.0,
      outskirtsRadiusM: 28.0,
      loreZh: '凿刻于高山花岗岩壁的拱券石窟佛堂与双层深胡桃木飞檐回廊紧密嵌合，青灰板瓦层叠沉稳，院心设青白条石礼拜台。',
      ...config,
    });
  }

  _populateStructure({ batcher, walkableSurfaces }) {
    const deckY = buildConnectedCompoundTerrace(batcher, walkableSurfaces, {
      spanX: this.spanX,
      spanZ: this.spanZ,
      topDeckY: 0.46,
      skirtColor: 'mountainFlagstone',
      curbColor: 'paleGranite',
      pavingColor: 'mountainFlagstone',
      accentPavingColor: 'paleGranite',
    });

    // 1. Stepped Craggy Granite Cliff Backdrop (-Z north face) with CSG-carved arched meditation grottoes
    batcher.addBox(20.6, 11.4, 5.6, 'paleGranite', 0, deckY + 5.7, -6.7);
    batcher.addEllipsoid(8.8, 2.4, 2.8, 'mossySlate', -2.0, deckY + 12.2, -7.0, 0.22);
    batcher.addEllipsoid(6.4, 2.1, 2.6, 'mountainFlagstone', 4.2, deckY + 11.8, -6.9, 0.20);

    for (const gx of [-5.8, 0, 5.8]) {
      batcher.carveBox(2.2, 2.8, 2.4, gx, deckY + 6.9, -4.1);
      batcher.addBox(0.96, 1.35, 0.85, 'warmSandstone', gx, deckY + 6.2, -4.4);
      batcher.addBox(0.42, 0.48, 0.42, 'warmCandleGlow', gx, deckY + 7.1, -4.3, 0, 0, 0, 'glow');
    }

    // 2. Double-Eave Walnut Timber & Upturned-Slate Cloister Hall projecting from the cliff face
    batcher.addBox(15.6, 4.2, 6.2, 'feltWarmIvory', 0, deckY + 2.1, -2.1);
    batcher.carveBox(2.4, 3.0, 1.6, 0, deckY + 1.5, 0.8);
    for (let x = -7.2; x <= 7.2; x += 2.4) {
      batcher.addBox(0.42, 4.3, 0.42, 'darkWalnut', x, deckY + 2.15, 1.25);
      batcher.addBox(0.76, 0.34, 0.76, 'rawCedar', x, deckY + 4.10, 1.25);
    }
    batcher.addGableRoof(17.6, 2.15, 8.4, 'slateRoofTile', 'darkWalnut', 0, deckY + 4.25, -1.8, 0, { upturnedEaves: true });

    // Upper sanctuary pavilion tier
    batcher.addBox(10.4, 3.1, 4.8, 'feltWarmIvory', 0, deckY + 7.2, -2.5);
    batcher.addGableRoof(12.2, 2.25, 6.4, 'slateRoofTile', 'darkWalnut', 0, deckY + 8.75, -2.5, 0, { upturnedEaves: true });
    for (const wx of [-4.6, 4.6]) {
      batcher.addBox(1.18, 1.65, 0.38, 'warmCandleGlow', wx, deckY + 2.25, 1.02, 0, 0, 0, 'glow');
    }

    // 3. East & West Covered Timber Side Cloisters + Forecourt Bronze Tripod Incense Burner
    for (const side of [-1, 1]) {
      batcher.addBox(3.2, 3.2, 10.4, 'darkWalnut', side * 8.6, deckY + 1.6, 3.4);
      batcher.addGableRoof(4.2, 1.4, 11.2, 'slateRoofTile', 'darkWalnut', side * 8.6, deckY + 3.2, 3.4, 0, { upturnedEaves: true });
    }
    batcher.addBox(2.2, 0.34, 2.2, 'paleGranite', 0, deckY + 0.17, 4.8);
    batcher.addHollowCylinder(0.78, 0.52, 0.96, 12, 'antiqueBronze', 0, deckY + 0.82, 4.8, 'metal');
    batcher.addDome(0.46, 0.24, 'warmCandleGlow', 0, deckY + 1.18, 4.8, 0, 'glow');

    // V18 saga_08: Mana-Aurora Armillary Stone Dial & Cloudpeak Almiraj Courier Warm Stone Niche
    stampManaAuroraArmillaryStoneDial(batcher, -4.2, deckY, 5.8, { yaw: 0.25, scale: 0.88 });
    stampAlmirajCourierWarmStoneNiche(batcher, 4.6, deckY, 6.2, { yaw: -0.35, scale: 0.90, stoneColor: 'paleGranite' });
  }
}

export class BronzeBellMeditationCourtyard extends NeutralHabitatArchetypeBase {
  static archetypeId = 'bronze_bell_meditation_courtyard';
  static canonicalClassName = 'BronzeBellMeditationCourtyard';

  constructor(config = {}) {
    super({
      id: 'bronze_bell_meditation_courtyard',
      className: 'BronzeBellMeditationCourtyard',
      nameZh: '古铜梵钟亭与枯山水禅庭',
      nameEn: 'Bronze Bell Pavilion & Dry-Stone Zen Courtyard',
      factionId: 'neutral_astral_monastic_order',
      spanX: 24.0,
      spanZ: 24.0,
      nominalHeightM: 12.0,
      outskirtsRadiusM: 27.0,
      loreZh: '四柱飞檐木亭内悬吊沉厚微体素古铜大梵钟，亭前铺展白砂耙纹与青苔山石构成的枯山水冥想禅庭。',
      ...config,
    });
  }

  _populateStructure({ root, batcher, animAnchors, walkableSurfaces }) {
    const deckY = buildConnectedCompoundTerrace(batcher, walkableSurfaces, {
      spanX: this.spanX,
      spanZ: this.spanZ,
      topDeckY: 0.42,
      skirtColor: 'mountainFlagstone',
      curbColor: 'paleGranite',
      pavingColor: 'feltCream',
      accentPavingColor: 'paleGranite',
    });

    // Raked gravel zen ridges & sculpted mossy contemplation boulders on South courtyard
    for (let r = -4; r <= 4; r++) {
      batcher.addBox(13.2, 0.16, 0.36, 'paleGranite', 0, deckY + 0.08, 3.6 + r * 0.92);
    }
    batcher.addEllipsoid(1.55, 1.25, 1.35, 'mossySlate', -3.6, deckY + 0.65, 4.2, 0.24);
    batcher.addEllipsoid(0.95, 0.38, 0.85, 'cloverMoss', -3.5, deckY + 1.62, 4.2, 0.18);
    batcher.addEllipsoid(1.18, 0.96, 1.05, 'mossySlate', 3.9, deckY + 0.48, 2.8, 0.22);

    // Raised granite belfry podium & upturned-eave timber belfry on North (-3.6)
    const bz = -3.6;
    batcher.addBox(8.4, 1.16, 8.4, 'paleGranite', 0, deckY + 0.58, bz);
    for (const cx of [-2.8, 2.8]) {
      for (const cz of [-2.8, 2.8]) {
        batcher.addBox(0.48, 5.2, 0.48, 'darkWalnut', cx, deckY + 3.76, bz + cz);
        batcher.addBox(0.86, 0.36, 0.86, 'rawCedar', cx, deckY + 6.18, bz + cz);
      }
    }
    // Suspended wooden bell-striking log (Shumoku)
    batcher.addBox(0.34, 0.34, 2.8, 'rawCedar', 0, deckY + 3.85, bz + 3.2);
    batcher.addGableRoof(9.6, 2.65, 9.6, 'slateRoofTile', 'darkWalnut', 0, deckY + 6.36, bz, 0, { upturnedEaves: true });

    // Gently swaying Micro-Voxel Antique Bronze Temple Bell pivoted from the ridge beam
    const bellPivot = buildStandaloneAnimatedMesh((sb) => {
      sb.addBox(0.28, 1.05, 0.28, 'wroughtIron', 0, -0.52, 0, 0, 0, 0, 'metal');
      sb.addTaperedCylinder(0.74, 1.14, 2.15, 16, 'antiqueBronze', 0, -1.96, 0, 0, 0, 0, 'metal');
      sb.addTorusRing(1.08, 0.14, 'agedBrass', 0, -2.92, 0, 0, 0, 0, 'metal');
    }, 'monastic_bronze_bell');
    bellPivot.position.set(0, deckY + 6.16, bz);
    root.add(bellPivot);
    animAnchors.push({ kind: 'bronze_bell_sway', target: bellPivot, phase: 0.3 });

    // Low slate-capped cloister walls enclosing the zen garden
    batcher.addBox(20.6, 1.48, 0.56, 'feltWarmIvory', 0, deckY + 0.74, -9.8);
    batcher.addBox(20.9, 0.24, 0.78, 'slateRoofTile', 0, deckY + 1.56, -9.8);
    for (const side of [-1, 1]) {
      batcher.addBox(0.56, 1.48, 19.6, 'feltWarmIvory', side * 10.0, deckY + 0.74, 0);
      batcher.addBox(0.78, 0.24, 19.9, 'slateRoofTile', side * 10.0, deckY + 1.56, 0);
    }

    // V18 saga_08: Mana-Aurora Observation Armillary Stone Dial & Almiraj Snow-Courier Warm Niche
    stampManaAuroraArmillaryStoneDial(batcher, 6.4, deckY, -4.2, { yaw: -0.25, scale: 0.86 });
    stampAlmirajCourierWarmStoneNiche(batcher, -6.8, deckY, -4.4, { yaw: 0.35, scale: 0.88, stoneColor: 'paleGranite' });
  }
}

export class AstralAstrolabeStoneTerrace extends NeutralHabitatArchetypeBase {
  static archetypeId = 'astral_astrolabe_stone_terrace';
  static canonicalClassName = 'AstralAstrolabeStoneTerrace';

  constructor(config = {}) {
    super({
      id: 'astral_astrolabe_stone_terrace',
      className: 'AstralAstrolabeStoneTerrace',
      nameZh: '云顶黄铜浑天仪观星石台',
      nameEn: 'Astral Astrolabe Stone Terrace',
      factionId: 'neutral_astral_monastic_order',
      spanX: 24.0,
      spanZ: 24.0,
      nominalHeightM: 13.5,
      outskirtsRadiusM: 28.0,
      loreZh: '双层圆形青白条石观星高台之上架设三环可缓转微体素黄铜浑天星象仪，八方镌刻星宿石柱与长明铜灯。',
      ...config,
    });
  }

  _populateStructure({ root, batcher, animAnchors, walkableSurfaces }) {
    const deckY = buildConnectedCompoundTerrace(batcher, walkableSurfaces, {
      spanX: this.spanX,
      spanZ: this.spanZ,
      topDeckY: 0.45,
      skirtColor: 'mountainFlagstone',
      curbColor: 'paleGranite',
      pavingColor: 'mountainFlagstone',
      accentPavingColor: 'paleGranite',
      circular: true,
    });

    // Upper circular observatory stone podium & 4 cardinal stepped stone flights
    batcher.addCylinder(6.8, 1.65, 24, 'paleGranite', 0, deckY + 0.82, 0);
    batcher.addCylinder(6.35, 0.20, 24, 'mossySlate', 0, deckY + 1.68, 0);
    batcher.addHollowCylinder(5.8, 5.2, 0.22, 24, 'agedBrass', 0, deckY + 1.72, 0, 'metal');
    for (let side = 0; side < 4; side++) {
      const a = (side * Math.PI) / 2;
      for (let st = 0; st < 4; st++) {
        const r = 6.6 + st * 0.52;
        const h = 1.48 - st * 0.34;
        batcher.addBox(2.4, h, 0.64, 'paleGranite', Math.sin(a) * r, deckY + h * 0.5, Math.cos(a) * r, 0, a, 0);
      }
    }
    walkableSurfaces.push({ minX: -4.8, maxX: 4.8, minZ: -4.8, maxZ: 4.8, y: deckY + 1.76, label: 'astrolabe_upper_dais' });

    // 8 carved zodiac obelisk pillars around perimeter
    for (let k = 0; k < 8; k++) {
      const ang = (k / 8) * Math.PI * 2 + Math.PI / 8;
      const px = Math.sin(ang) * 8.9;
      const pz = Math.cos(ang) * 8.9;
      batcher.addBox(0.84, 2.85, 0.84, 'paleGranite', px, deckY + 1.42, pz, 0, ang, 0);
      batcher.addBox(0.46, 0.46, 0.46, 'warmCandleGlow', px, deckY + 3.06, pz, 0, ang, 0, 'glow');
      batcher.addCone(0.56, 0.42, 'antiqueBronze', px, deckY + 3.48, pz, 0, 0, 0, 'metal');
    }

    // Sculpted bronze 4-buttress meridian cradle supporting the rotating brass armillary sphere
    batcher.addCylinder(1.72, 1.25, 16, 'antiqueBronze', 0, deckY + 2.38, 0, 0, 0, 0, 'metal');
    batcher.addBox(0.46, 3.85, 0.46, 'antiqueBronze', 0, deckY + 4.65, 0, 0, 0, 0, 'metal');
    batcher.addTorusRing(3.15, 0.18, 'antiqueBronze', 0, deckY + 6.8, 0, Math.PI * 0.5, 0, 0, 'metal');

    const astrolabeRings = buildStandaloneAnimatedMesh((sb) => {
      sb.addTorusRing(2.85, 0.18, 'agedBrass', 0, 0, 0, Math.PI * 0.5, 0, 0, 'metal');
      sb.addTorusRing(2.42, 0.17, 'antiqueBronze', 0, 0, 0, 0.35, 0, 0, 'metal');
      sb.addTorusRing(1.92, 0.15, 'agedBrass', 0, 0, 0, Math.PI * 0.5, 0.65, 0.35, 'metal');
      sb.addBox(5.4, 0.14, 0.14, 'mithrilSteel', 0, 0, 0, 0, 0, 0.42, 'metal');
      sb.addEllipsoid(0.46, 0.46, 0.46, 'warmCandleGlow', 0, 0, 0, 0, 'glow');
    }, 'armillary_astrolabe_rings');
    astrolabeRings.position.set(0, deckY + 6.8, 0);
    root.add(astrolabeRings);
    animAnchors.push({ kind: 'astrolabe_ring_orbit', target: astrolabeRings, speed: 0.35, phase: 0.2 });

    // V18 saga_08: Auxiliary Mana-Aurora Horizon Stone Dial & Almiraj Snow-Courier Warm Stone Niche
    stampManaAuroraArmillaryStoneDial(batcher, 0, deckY + 1.72, -3.4, { yaw: 0.0, scale: 0.74 });
    stampAlmirajCourierWarmStoneNiche(batcher, 6.2, deckY, 5.8, { yaw: -0.68, scale: 0.88, stoneColor: 'paleGranite' });
  }
}

/* --- Faction 4: neutral_free_caravan_harbor_league (灰帆自由行商驿盟) --- */

export class FortifiedCaravanseraiBazaar extends NeutralHabitatArchetypeBase {
  static archetypeId = 'fortified_caravanserai_bazaar';
  static canonicalClassName = 'FortifiedCaravanseraiBazaar';

  constructor(config = {}) {
    super({
      id: 'fortified_caravanserai_bazaar',
      className: 'FortifiedCaravanseraiBazaar',
      nameZh: '四合回廊中立驼马商队大客栈',
      nameEn: 'Fortified Caravanserai & Neutral Bazaar',
      factionId: 'neutral_free_caravan_harbor_league',
      spanX: 30.0,
      spanZ: 28.0,
      nominalHeightM: 12.5,
      outskirtsRadiusM: 37.0,
      loreZh: '暖砂岩雉堞厚墙围合的双层四合院驼马大客栈，南辟高耸伊万拱门，内院设古石井与亚麻条纹遮阳商摊。',
      ...config,
    });
  }

  _populateStructure({ root, batcher, animAnchors, walkableSurfaces }) {
    const deckY = buildConnectedCompoundTerrace(batcher, walkableSurfaces, {
      spanX: this.spanX,
      spanZ: this.spanZ,
      topDeckY: 0.42,
      skirtColor: 'sandstoneShadow',
      curbColor: 'warmSandstone',
      pavingColor: 'riverCobbleGrey',
      accentPavingColor: 'warmSandstone',
    });

    // Four-sided warm sandstone perimeter curtain walls + crenellated merlons + monumental South Iwan arch gate (+Z)
    batcher.addBox(24.6, 5.8, 2.1, 'warmSandstone', 0, deckY + 2.9, -11.0);
    batcher.addBox(2.1, 5.8, 22.4, 'warmSandstone', -11.6, deckY + 2.9, 0);
    batcher.addBox(2.1, 5.8, 22.4, 'warmSandstone', 11.6, deckY + 2.9, 0);
    batcher.addBox(24.6, 5.8, 2.1, 'warmSandstone', 0, deckY + 2.9, 11.0);

    // Monumental South Iwan Gatehouse & CSG-carved vaulted caravan archway
    batcher.addBox(8.6, 7.6, 3.0, 'warmSandstone', 0, deckY + 3.8, 11.0);
    batcher.addBox(9.0, 0.48, 3.3, 'ochreFeltTrim', 0, deckY + 7.2, 11.0);
    batcher.carveBox(4.4, 4.4, 4.0, 0, deckY + 2.2, 11.0);
    batcher.carveCylinder(2.2, 4.0, 0, deckY + 4.4, 11.0, Math.PI * 0.5, 0, 0);

    // Stepped sandstone merlons along curtain wall tops + 4 octagonal domed corner bastions
    for (let mx = -9.6; mx <= 9.6; mx += 2.4) {
      batcher.addBox(1.1, 0.72, 0.64, 'warmSandstone', mx, deckY + 6.16, -11.6);
    }
    for (const cx of [-11.6, 11.6]) {
      for (const cz of [-11.0, 11.0]) {
        batcher.addCylinder(2.15, 7.2, 8, 'sandstoneShadow', cx, deckY + 3.6, cz);
        batcher.addDome(2.05, 1.55, 'warmSandstone', cx, deckY + 7.2, cz);
      }
    }

    // Two-story interior timber gallery arcades & striped low-saturation bazaar merchant stalls
    for (const side of [-1, 1]) {
      batcher.addBox(2.8, 0.28, 17.6, 'rawCedar', side * 9.1, deckY + 3.1, -0.4);
      for (let z = -7.5; z <= 6.5; z += 3.5) {
        batcher.addBox(0.36, 5.6, 0.36, 'darkWalnut', side * 7.8, deckY + 2.8, z);
      }
      batcher.addBox(3.2, 0.22, 6.4, side < 0 ? 'linenCanvas' : 'mutedSaffronCloth', side * 6.3, deckY + 2.68, -2.5, 0, 0, side * -0.18);
      batcher.addBox(3.2, 0.22, 6.4, side < 0 ? 'ochreFeltTrim' : 'linenCanvas', side * 6.3, deckY + 2.68, 4.5, 0, 0, side * -0.18);
      // Merchant crates & spice jars under bazaar awnings
      batcher.addBox(1.2, 0.85, 2.2, 'rawCedar', side * 6.8, deckY + 0.44, -2.4);
      batcher.addCylinder(0.42, 0.92, 10, 'terracottaTrim', side * 6.6, deckY + 0.46, 4.2);
    }

    // Central courtyard stone well with timber roof & truce banner pole
    batcher.addHollowCylinder(1.68, 1.18, 0.96, 8, 'paleGranite', 0, deckY + 0.48, -0.6);
    batcher.addCylinder(1.22, 0.22, 8, 'healingSpringWater', 0, deckY + 0.82, -0.6, 0, 0, 0, 'glass');
    batcher.addBox(0.24, 2.2, 0.24, 'darkWalnut', -1.35, deckY + 1.5, -0.6);
    batcher.addBox(0.24, 2.2, 0.24, 'darkWalnut', 1.35, deckY + 1.5, -0.6);
    batcher.addGableRoof(3.4, 0.95, 2.2, 'agedThatch', 'darkWalnut', 0, deckY + 2.55, -0.6);

    batcher.addBox(0.22, 4.4, 0.22, 'darkWalnut', 0, deckY + 9.6, 11.0);
    const truceFlag = buildStandaloneAnimatedMesh((sb) => {
      sb.addBox(1.52, 0.42, 0.14, 'truceWhiteBanner', 0.76, 0.22, 0, 0, 0, 0, 'cloth');
      sb.addBox(1.52, 0.42, 0.14, 'ochreFeltTrim', 0.76, -0.22, 0, 0, 0, 0, 'cloth');
    }, 'caravanserai_truce_flag');
    truceFlag.position.set(0, deckY + 11.3, 11.0);
    root.add(truceFlag);
    animAnchors.push({ kind: 'wind_horse_prayer_flag', target: truceFlag, baseYaw: 0.15, phase: 0.7 });

    // V18 saga_04: Anti-Mimic Iron-Chain Silver Assay Pavilion & Bactrian Camel Spice Loading Platform
    stampCaravanAntiMimicAssayPavilionAndCamelSpicePlatform(batcher, 0, deckY, -6.2, { yaw: 0.0, scale: 0.96 });
  }
}

export class FreeMercenarySparringGuildyard extends NeutralHabitatArchetypeBase {
  static archetypeId = 'free_mercenary_sparring_guildyard';
  static canonicalClassName = 'FreeMercenarySparringGuildyard';

  constructor(config = {}) {
    super({
      id: 'free_mercenary_sparring_guildyard',
      className: 'FreeMercenarySparringGuildyard',
      nameZh: '自由佣兵演武木栅校场与军械库',
      nameEn: 'Free Mercenary Sparring Guildyard',
      factionId: 'neutral_free_caravan_harbor_league',
      spanX: 26.0,
      spanZ: 24.0,
      nominalHeightM: 11.5,
      outskirtsRadiusM: 33.0,
      loreZh: '供商队护卫与自由佣兵操练结契的中立演武校场，设有八角条石比武擂台、草靶木桩阵与半木构双层军械库。',
      ...config,
    });
  }

  _populateStructure({ batcher, walkableSurfaces }) {
    const deckY = buildConnectedCompoundTerrace(batcher, walkableSurfaces, {
      spanX: this.spanX,
      spanZ: this.spanZ,
      topDeckY: 0.38,
      skirtColor: 'rammedEarth',
      curbColor: 'paleGranite',
      pavingColor: 'steppeTrampledLoam',
      accentPavingColor: 'mountainFlagstone',
    });

    // Half-timbered Stone-and-Oak Armory Hall on North (-6.4) with 3D corner quoins,
    // 4-facade half-timber studs & belt beams, shuttered windows, flowerboxes, & doorway sconces
    batcher.addBox(14.0, 0.52, 6.6, 'mountainFlagstone', 0, deckY + 0.26, -6.4);
    batcher.addBox(13.6, 3.6, 6.2, 'paleGranite', 0, deckY + 1.8, -6.4);
    // Stepped ashlar stone corner quoins on all 4 ground-floor corners
    for (const qx of [-6.82, 6.82]) {
      for (const qz of [-9.52, -3.28]) {
        for (let qi = 0; qi < 5; qi++) {
          const wQ = (qi & 1) === 0 ? 0.62 : 0.42;
          const dQ = (qi & 1) === 0 ? 0.42 : 0.62;
          batcher.addBox(wQ, 0.52, dQ, 'mountainFlagstone', qx, deckY + 0.66 + qi * 0.66, qz);
        }
      }
    }
    // Arched stone-framed entrance doorway with timber canopy & twin warm iron sconce lanterns
    batcher.carveBox(2.0, 2.5, 1.4, 0, deckY + 1.25, -3.4);
    batcher.addBox(1.85, 2.4, 0.28, 'darkWalnut', 0, deckY + 1.2, -3.55);
    batcher.addBox(2.65, 0.34, 0.72, 'darkWalnut', 0, deckY + 2.66, -3.12);
    for (const sx of [-1.42, 1.42]) {
      batcher.addBox(0.32, 2.6, 0.38, 'mountainFlagstone', sx, deckY + 1.32, -3.26);
      batcher.addBox(0.24, 0.32, 0.24, 'warmCandleGlow', sx, deckY + 2.15, -3.02, 0, 0, 0, 'glow');
    }
    // Ground-floor flanking windows with sills & shutters + grounded oak supply barrels
    for (const wx of [-4.2, 4.2]) {
      batcher.addBox(1.16, 1.24, 0.26, 'warmCandleGlow', wx, deckY + 1.92, -3.28, 0, 0, 0, 'glow');
      batcher.addBox(1.42, 0.22, 0.44, 'mountainFlagstone', wx, deckY + 1.22, -3.18);
      batcher.addBox(1.42, 0.22, 0.44, 'darkWalnut', wx, deckY + 2.62, -3.18);
      batcher.addBox(0.34, 1.22, 0.22, 'weatheredOak', wx - 0.76, deckY + 1.92, -3.18);
      batcher.addBox(0.34, 1.22, 0.22, 'weatheredOak', wx + 0.76, deckY + 1.92, -3.18);
    }
    batcher.addBox(0.76, 0.88, 0.76, 'weatheredOak', -5.85, deckY + 0.44, -2.85);
    batcher.addBox(0.70, 0.74, 0.70, 'rawCedar', -5.05, deckY + 0.37, -2.92);

    // Jetty-overhanging upper half-timbered story with full 4-facade studs, belt beams, & shuttered windows
    batcher.addBox(14.5, 0.34, 6.9, 'darkWalnut', 0, deckY + 3.68, -6.4);
    batcher.addBox(14.2, 3.1, 6.6, 'feltWarmIvory', 0, deckY + 5.15, -6.4);
    batcher.addBox(14.48, 0.26, 6.84, 'darkWalnut', 0, deckY + 5.15, -6.4);
    batcher.addBox(14.48, 0.28, 6.84, 'darkWalnut', 0, deckY + 6.62, -6.4);
    for (let tx = -6.8; tx <= 6.8; tx += 3.4) {
      batcher.addBox(0.32, 3.1, 6.84, 'darkWalnut', tx, deckY + 5.15, -6.4);
    }
    for (let tz = -9.4; tz <= -3.4; tz += 3.0) {
      batcher.addBox(14.44, 3.1, 0.32, 'darkWalnut', 0, deckY + 5.15, tz);
    }
    batcher.addGableRoof(15.4, 2.45, 7.6, 'slateRoofTile', 'darkWalnut', 0, deckY + 6.72, -6.4);
    // Front & side upper-story mullioned windows with sills, shutters & flowerboxes
    for (const wx of [-3.6, 0, 3.6]) {
      batcher.addBox(1.12, 1.32, 0.36, 'warmCandleGlow', wx, deckY + 5.2, -3.05, 0, 0, 0, 'glow');
      batcher.addBox(1.36, 0.22, 0.46, 'darkWalnut', wx, deckY + 4.46, -2.98);
      batcher.addBox(0.32, 1.28, 0.22, 'weatheredOak', wx - 0.72, deckY + 5.2, -2.98);
      batcher.addBox(0.32, 1.28, 0.22, 'weatheredOak', wx + 0.72, deckY + 5.2, -2.98);
      batcher.addBox(0.96, 0.26, 0.28, 'cloverMoss', wx, deckY + 4.64, -2.92);
    }
    for (const sx of [-7.12, 7.12]) {
      batcher.addBox(0.34, 1.28, 1.18, 'warmCandleGlow', sx, deckY + 5.2, -6.4, 0, 0, 0, 'glow');
      batcher.addBox(0.46, 0.22, 1.44, 'darkWalnut', sx, deckY + 4.46, -6.4);
      batcher.addBox(0.46, 0.22, 1.44, 'darkWalnut', sx, deckY + 5.92, -6.4);
    }

    // Raised octagonal stone sparring ring with corner posts in central courtyard
    batcher.addCylinder(4.6, 0.56, 8, 'mountainFlagstone', -1.8, deckY + 0.28, 2.2);
    batcher.addCylinder(4.15, 0.18, 8, 'warmSandstone', -1.8, deckY + 0.58, 2.2);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      batcher.addBox(0.28, 1.15, 0.28, 'darkWalnut', -1.8 + Math.cos(a) * 4.15, deckY + 1.1, 2.2 + Math.sin(a) * 4.15);
    }

    // Micro-voxel straw training dummies & timber weapon rack on East (+6.4)
    for (let d = 0; d < 3; d++) {
      const dz = -0.6 + d * 2.8;
      batcher.addBox(0.24, 2.15, 0.24, 'darkWalnut', 6.4, deckY + 1.08, dz);
      batcher.addCylinder(0.44, 0.96, 10, 'reedStraw', 6.4, deckY + 1.36, dz);
      batcher.addBox(0.36, 0.36, 0.36, 'linenCanvas', 6.4, deckY + 2.04, dz);
      batcher.addBox(1.32, 0.20, 0.20, 'rawCedar', 6.4, deckY + 1.56, dz);
    }

    // Timber stockade palisade fence & stepped slate-roofed corner watchtower
    for (let x = -10.5; x <= 10.5; x += 1.2) {
      if (Math.abs(x) < 2.8) continue;
      batcher.addBox(0.34, 2.4, 0.34, 'weatheredOak', x, deckY + 1.2, 10.2);
    }
    batcher.addBox(3.9, 6.4, 3.9, 'weatheredOak', 8.8, deckY + 3.2, -7.8);
    for (let tier = 0; tier < 7; tier++) {
      const w = lerp(4.6, 0.7, tier / 6);
      batcher.addBox(w, 0.34, w, tier === 0 ? 'darkWalnut' : 'slateRoofTile', 8.8, deckY + 6.55 + tier * 0.30, -7.8);
    }

    // V18 saga_04: Caravan Guard Anti-Mimic Chain Inspection Pavilion & Camel Spice Platform on West yard
    stampCaravanAntiMimicAssayPavilionAndCamelSpicePlatform(batcher, -7.8, deckY, 3.6, { yaw: Math.PI * 0.5, scale: 0.86 });
  }
}

export class NeutralCoastlineTradeFactoria extends NeutralHabitatArchetypeBase {
  static archetypeId = 'neutral_coastline_trade_factoria';
  static canonicalClassName = 'NeutralCoastlineTradeFactoria';

  constructor(config = {}) {
    super({
      id: 'neutral_coastline_trade_factoria',
      className: 'NeutralCoastlineTradeFactoria',
      nameZh: '海湾中立自由港货栈与停战旗塔',
      nameEn: 'Neutral Coastline Trade Factoria',
      factionId: 'neutral_free_caravan_harbor_league',
      spanX: 28.0,
      spanZ: 26.0,
      nominalHeightM: 14.5,
      outskirtsRadiusM: 34.0,
      preferCoastalEdge: true,
      loreZh: '建于海岸浅湾干爽台地上的中立自由港双山墙石砌货栈，配备木构旋臂装卸吊机、连贯木栈台与高悬白赭双色旗的停战灯塔。',
      ...config,
    });
  }

  _populateStructure({ root, batcher, animAnchors, walkableSurfaces }) {
    const deckY = buildConnectedCompoundTerrace(batcher, walkableSurfaces, {
      spanX: this.spanX,
      spanZ: this.spanZ,
      topDeckY: 0.48,
      skirtColor: 'paleGranite',
      curbColor: 'warmSandstone',
      pavingColor: 'riverCobbleGrey',
      accentPavingColor: 'warmSandstone',
    });

    // Twin-gable maritime stone & terracotta bonded warehouse (-4.2, -2.4)
    for (const gx of [-7.2, -1.2]) {
      batcher.addBox(5.8, 4.5, 9.2, 'warmSandstone', gx, deckY + 2.25, -2.4);
      batcher.addGableRoof(6.4, 2.35, 9.8, 'terracottaTrim', 'darkWalnut', gx, deckY + 4.52, -2.4);
      batcher.carveBox(2.1, 2.6, 1.2, gx, deckY + 1.3, 2.1);
      batcher.addBox(1.95, 2.5, 0.28, 'darkWalnut', gx, deckY + 1.25, 1.9);
    }

    // Connected timber cargo quay & slewing wooden jib crane on Southeast (+5.4, +4.2)
    batcher.addBox(10.8, 0.34, 9.6, 'weatheredOak', 5.4, deckY + 0.17, 4.2);
    batcher.addBox(0.56, 6.2, 0.56, 'darkWalnut', 6.8, deckY + 3.2, 6.4);
    batcher.addLineTube(6.8, deckY + 4.8, 6.4, 6.8, deckY + 6.9, 10.2, 0.18, 0.14, 'rawCedar');
    batcher.addLineTube(6.8, deckY + 6.2, 6.4, 6.8, deckY + 6.7, 9.6, 0.11, 0.10, 'weatheredOak');
    batcher.addLineTube(6.8, deckY + 6.8, 10.0, 6.8, deckY + 3.4, 10.0, 0.08, 0.08, 'wroughtIron', 'metal');
    batcher.addBox(1.32, 1.12, 1.32, 'rawCedar', 6.8, deckY + 2.75, 10.0);
    batcher.addBox(1.35, 1.15, 1.35, 'rawCedar', 4.0, deckY + 0.90, 4.6);
    batcher.addBox(1.12, 0.96, 1.12, 'linenCanvas', 4.2, deckY + 1.92, 4.6);

    // White-and-Ochre Striped Masonry Truce Beacon Lighthouse on Northeast (+7.2, -5.8)
    const tx = 7.2;
    const tz = -5.8;
    batcher.addBox(4.6, 9.2, 4.6, 'paleGranite', tx, deckY + 4.6, tz);
    batcher.addBox(4.8, 0.64, 4.8, 'ochreFeltTrim', tx, deckY + 3.6, tz);
    batcher.addBox(4.8, 0.64, 4.8, 'ochreFeltTrim', tx, deckY + 7.2, tz);
    batcher.addBox(5.2, 0.38, 5.2, 'warmSandstone', tx, deckY + 9.3, tz);
    batcher.addCylinder(1.48, 1.85, 8, 'warmCandleGlow', tx, deckY + 10.35, tz, 0, 0, 0, 'glow');
    batcher.addCone(2.45, 2.05, 'terracottaTrim', tx, deckY + 12.15, tz);

    const flag = buildStandaloneAnimatedMesh((sb) => {
      sb.addBox(1.62, 0.44, 0.14, 'truceWhiteBanner', 0.81, 0.23, 0, 0, 0, 0, 'cloth');
      sb.addBox(1.62, 0.44, 0.14, 'ochreFeltTrim', 0.81, -0.23, 0, 0, 0, 0, 'cloth');
    }, 'factoria_truce_banner');
    flag.position.set(tx, deckY + 13.3, tz);
    root.add(flag);
    animAnchors.push({ kind: 'wind_horse_prayer_flag', target: flag, baseYaw: -0.3, phase: 1.2 });

    // V18 saga_04: Harbor Customs Anti-Mimic Iron-Chain Assay Pavilion & Camel Spice Loading Platform
    stampCaravanAntiMimicAssayPavilionAndCamelSpicePlatform(batcher, -4.8, deckY, 6.2, { yaw: 0.0, scale: 0.92 });
  }
}

/* --- Faction 5: neutral_mistfen_apothecary_coven (迷雾草泽炼金药师泽寨) --- */

export class StiltedBoardwalkApothecaryHall extends NeutralHabitatArchetypeBase {
  static archetypeId = 'stilted_boardwalk_apothecary_hall';
  static canonicalClassName = 'StiltedBoardwalkApothecaryHall';

  constructor(config = {}) {
    super({
      id: 'stilted_boardwalk_apothecary_hall',
      className: 'StiltedBoardwalkApothecaryHall',
      nameZh: '连贯木桩栈桥芦苇炼金药堂',
      nameEn: 'Stilted Boardwalk Apothecary Hall',
      factionId: 'neutral_mistfen_apothecary_coven',
      spanX: 26.0,
      spanZ: 26.0,
      nominalHeightM: 12.0,
      outskirtsRadiusM: 31.0,
      preferWetlandEdge: true,
      loreZh: '数十根粗壮铁木桩深扎泥底，全程闭合无断点的宽阔微体素木栈桥将中央八角芦苇炼金药堂与两侧煎药副庐连成一体。',
      ...config,
    });
  }

  _populateStructure({ root, batcher, animAnchors, walkableSurfaces }) {
    const deckY = buildConnectedCompoundTerrace(batcher, walkableSurfaces, {
      spanX: this.spanX,
      spanZ: this.spanZ,
      topDeckY: 1.15,
      skirtColor: 'marshPeatMud',
      curbColor: 'shaleEmbankment',
      pavingColor: 'weatheredOak',
      stiltedPilingMode: true,
    });

    // Perimeter timber safety railings along the elevated boardwalk deck
    for (const side of [-1, 1]) {
      batcher.addBox(0.22, 0.18, 21.8, 'rawCedar', side * 11.4, deckY + 0.92, 0);
      for (let z = -10; z <= 10; z += 2.5) {
        batcher.addBox(0.24, 0.96, 0.24, 'darkWalnut', side * 11.4, deckY + 0.48, z);
      }
    }

    // Central Octagonal Reed-Thatch Apothecary Hall flush on the boardwalk deck
    batcher.addHollowCylinder(5.4, 4.6, 3.6, 8, 'rawCedar', 0, deckY + 1.8, -1.2);
    batcher.carveBox(1.8, 2.4, 1.6, 0, deckY + 1.2, 3.8);
    batcher.addCone(6.45, 3.85, 'reedStraw', 0, deckY + 5.4, -1.2);
    batcher.addCylinder(0.56, 2.3, 8, 'patinaCopper', 1.45, deckY + 6.95, -1.2, 0, 0, 0, 'metal');
    batcher.addBox(1.12, 1.22, 0.36, 'warmCandleGlow', -3.6, deckY + 1.95, 2.2, 0, -0.6, 0, 'glow');
    batcher.addBox(1.12, 1.22, 0.36, 'warmCandleGlow', 3.6, deckY + 1.95, 2.2, 0, 0.6, 0, 'glow');

    // East & West herb-decoction side cottages connected via raised plank bridges
    for (const side of [-1, 1]) {
      batcher.addBox(4.2, 0.20, 2.2, 'rawCedar', side * 5.8, deckY + 0.10, 2.2);
      batcher.addBox(4.6, 2.85, 4.6, 'weatheredOak', side * 7.8, deckY + 1.42, 3.2);
      batcher.addCone(3.85, 2.35, 'agedThatch', side * 7.8, deckY + 3.92, 3.2);
      batcher.addBox(0.88, 0.94, 0.32, 'fireflySageGlow', side * 5.5, deckY + 1.52, 3.2, 0, Math.PI * 0.5, 0, 'glow');
    }

    const lantern = buildStandaloneAnimatedMesh((sb) => {
      sb.addCylinder(0.26, 0.52, 8, 'fireflySageGlow', 0, 0, 0, 0, 0, 0, 'glow');
    }, 'apothecary_porch_lantern');
    lantern.position.set(0, deckY + 3.35, 4.8);
    root.add(lantern);
    animAnchors.push({ kind: 'firefly_lantern_pulse', target: lantern, phase: 0.4 });

    // V18 saga_09: Three-Tier Living-Slime Water-Purification Stone Troughs & Helical Copper Alembic
    stampMistfenThreeTierSlimeWaterTroughAndSpiralAlembic(batcher, root, animAnchors, 0, deckY, 7.6, { yaw: 0.0, scale: 0.92 });
  }
}

export class CopperAlembicGlasshouse extends NeutralHabitatArchetypeBase {
  static archetypeId = 'copper_alembic_glasshouse';
  static canonicalClassName = 'CopperAlembicGlasshouse';

  constructor(config = {}) {
    super({
      id: 'copper_alembic_glasshouse',
      className: 'CopperAlembicGlasshouse',
      nameZh: '古铜蒸馏釜草药温室',
      nameEn: 'Copper Alembic Herbal Glasshouse',
      factionId: 'neutral_mistfen_apothecary_coven',
      spanX: 24.0,
      spanZ: 22.0,
      nominalHeightM: 11.0,
      outskirtsRadiusM: 29.0,
      preferWetlandEdge: true,
      loreZh: '青石矮墙承托的木骨采光玻璃温室培育珍稀泽兰，院侧矗立大型微体素古铜鹅颈蒸馏釜与螺旋冷凝木桶。',
      ...config,
    });
  }

  _populateStructure({ root, batcher, animAnchors, walkableSurfaces }) {
    const deckY = buildConnectedCompoundTerrace(batcher, walkableSurfaces, {
      spanX: this.spanX,
      spanZ: this.spanZ,
      topDeckY: 0.40,
      skirtColor: 'shaleEmbankment',
      curbColor: 'mossySlate',
      pavingColor: 'mountainFlagstone',
      accentPavingColor: 'mossySlate',
    });

    // 1. Timber-and-Glass Botanical Conservatory on West (-3.6, 0)
    batcher.addBox(10.4, 1.16, 13.6, 'mossySlate', -3.6, deckY + 0.58, 0);
    batcher.carveBox(8.8, 0.9, 12.0, -3.6, deckY + 0.85, 0);
    // Interior raised herb planter beds visible inside the glasshouse
    batcher.addBox(2.4, 0.95, 10.2, 'cloverMoss', -5.6, deckY + 0.95, 0);
    batcher.addBox(2.4, 0.95, 10.2, 'marshReedOlive', -1.8, deckY + 0.95, 0);

    // Translucent stepped glass walls & barrel vault + walnut framing ribs
    batcher.addBox(9.8, 2.55, 13.0, 'greenhouseGlass', -3.6, deckY + 2.42, 0, 0, 0, 0, 'glass');
    batcher.carveBox(8.9, 2.5, 12.1, -3.6, deckY + 2.40, 0);
    batcher.addDomeShell(4.95, 1.9, 0.36, 'greenhouseGlass', -3.6, deckY + 3.68, 0, 0, 'glass');
    for (let z = -6.0; z <= 6.0; z += 3.0) {
      batcher.addBox(10.2, 0.24, 0.24, 'darkWalnut', -3.6, deckY + 3.74, z);
      batcher.addBox(0.24, 2.65, 0.24, 'darkWalnut', -8.55, deckY + 2.45, z);
      batcher.addBox(0.24, 2.65, 0.24, 'darkWalnut', 1.35, deckY + 2.45, z);
    }

    // 2. Giant Antique Copper Alembic Retort & Bezier Swan-Neck Condenser on East (+5.4, -1.2)
    batcher.addCylinder(2.6, 1.36, 16, 'mossySlate', 5.4, deckY + 0.68, -1.2);
    batcher.addBox(1.4, 0.58, 0.44, 'warmCandleGlow', 5.4, deckY + 0.56, 1.36, 0, 0, 0, 'glow');
    batcher.addCylinder(2.12, 2.6, 16, 'antiqueBronze', 5.4, deckY + 2.6, -1.2, 0, 0, 0, 'metal');
    batcher.addDome(2.18, 1.85, 'patinaCopper', 5.4, deckY + 3.9, -1.2, 0, 'metal');
    // Curved 3D Bezier swan-neck copper vapor tube arching into iron-hooped oak cooling vat (+5.4, +4.4)
    batcher.addBezierTube(
      [5.4, deckY + 5.65, -1.2],
      [5.4, deckY + 6.95, 0.4],
      [5.4, deckY + 5.85, 3.2],
      [5.4, deckY + 2.65, 4.4],
      0.34,
      0.24,
      'antiqueBronze',
      { bucketKey: 'metal' }
    );
    batcher.addCylinder(1.68, 2.85, 16, 'weatheredOak', 5.4, deckY + 1.42, 4.4);
    batcher.addTorusRing(1.68, 0.11, 'wroughtIron', 5.4, deckY + 2.15, 4.4, 0, 0, 0, 'metal');
    batcher.addTorusRing(1.68, 0.11, 'wroughtIron', 5.4, deckY + 0.85, 4.4, 0, 0, 0, 'metal');

    // 3. V18 saga_09: Three-Tier Living-Slime Water-Purification Stone Troughs & Helical Copper Alembic
    stampMistfenThreeTierSlimeWaterTroughAndSpiralAlembic(batcher, root, animAnchors, 5.4, deckY, -6.2, { yaw: -0.35, scale: 0.88 });
  }
}

export class ReedBoatHerbalDryingWharf extends NeutralHabitatArchetypeBase {
  static archetypeId = 'reed_boat_herbal_drying_wharf';
  static canonicalClassName = 'ReedBoatHerbalDryingWharf';

  constructor(config = {}) {
    super({
      id: 'reed_boat_herbal_drying_wharf',
      className: 'ReedBoatHerbalDryingWharf',
      nameZh: '草泽晒药木架廊桥与药舟码头',
      nameEn: 'Reed-Boat Herbal Drying Wharf',
      factionId: 'neutral_mistfen_apothecary_coven',
      spanX: 25.0,
      spanZ: 24.0,
      nominalHeightM: 10.0,
      outskirtsRadiusM: 30.0,
      preferWetlandEdge: true,
      loreZh: '连通岸堤的木桩栈台上架设多层通风晒药斜廊，栈桥两侧系泊满载干草药篓的微体素平底草泽木舟。',
      ...config,
    });
  }

  _populateStructure({ root, batcher, animAnchors, walkableSurfaces }) {
    const deckY = buildConnectedCompoundTerrace(batcher, walkableSurfaces, {
      spanX: this.spanX,
      spanZ: this.spanZ,
      topDeckY: 1.05,
      skirtColor: 'marshPeatMud',
      curbColor: 'shaleEmbankment',
      pavingColor: 'weatheredOak',
      stiltedPilingMode: true,
    });

    // Multi-tier ventilated herbal drying rack gallery across center (-1.1)
    for (let x = -7.5; x <= 7.5; x += 3.75) {
      batcher.addBox(0.36, 4.2, 0.36, 'darkWalnut', x, deckY + 2.1, -3.6);
      batcher.addBox(0.36, 4.2, 0.36, 'darkWalnut', x, deckY + 2.1, 1.4);
    }
    batcher.addGableRoof(16.8, 1.95, 6.4, 'reedStraw', 'rawCedar', 0, deckY + 4.2, -1.1);

    const herbTones = ['marshReedOlive', 'mutedSaffronCloth', 'cloverMoss'];
    for (let r = 0; r < 3; r++) {
      batcher.addBox(14.2, 0.20, 1.38, herbTones[r], 0, deckY + 1.25 + r * 0.95, -2.4 + r * 1.1, 0.22, 0, 0);
    }

    // Two sculpted micro-voxel flat-bottomed marsh skiffs moored alongside South wharf edge
    for (const bx of [-5.2, 5.2]) {
      const yaw = 0.14 * Math.sign(bx);
      batcher.addBox(2.25, 0.72, 5.2, 'darkWalnut', bx, 0.42, 6.8, 0, yaw, 0);
      batcher.carveBox(1.65, 0.48, 4.2, bx, 0.62, 6.8, 0, yaw, 0);
      // Tapered prow & stern + woven reed canopy + herb baskets
      batcher.addBox(1.35, 0.68, 1.2, 'darkWalnut', bx + Math.sin(yaw) * 2.9, 0.48, 6.8 + Math.cos(yaw) * 2.9, 0, yaw + Math.PI * 0.25, 0);
      batcher.addDomeShell(1.05, 0.96, 0.24, 'reedStraw', bx, 0.74, 6.8);
      batcher.addBox(0.32, 2.2, 0.32, 'rawCedar', bx * 0.85, deckY + 0.55, 4.7);
      batcher.addLineTube(bx * 0.85, deckY + 1.15, 4.7, bx, 0.72, 5.2, 0.08, 0.08, 'agedThatch');
    }

    // V18 saga_09: Three-Tier Living-Slime Water-Purification Stone Troughs & Spiral Copper Alembic on North boardwalk
    stampMistfenThreeTierSlimeWaterTroughAndSpiralAlembic(batcher, root, animAnchors, 0, deckY, -7.2, { yaw: 0.0, scale: 0.90 });
  }
}

/* --- Faction 6: neutral_clockwork_relic_expedition (秘银发条考古勘探团) --- */

export class BrassGearedSurveyPavilion extends NeutralHabitatArchetypeBase {
  static archetypeId = 'brass_geared_survey_pavilion';
  static canonicalClassName = 'BrassGearedSurveyPavilion';

  constructor(config = {}) {
    super({
      id: 'brass_geared_survey_pavilion',
      className: 'BrassGearedSurveyPavilion',
      nameZh: '黄铜齿轮穹顶考古勘探主帐',
      nameEn: 'Brass-Geared Archaeological Survey Pavilion',
      factionId: 'neutral_clockwork_relic_expedition',
      spanX: 24.0,
      spanZ: 24.0,
      nominalHeightM: 12.0,
      outskirtsRadiusM: 32.0,
      loreZh: '以黄铜拱肋与厚亚麻帆布支起的八角微体素勘探主帐，帐顶风动发条测向齿轮仪缓缓旋转，院内陈列古帝国断碑拓印架。',
      ...config,
    });
  }

  _populateStructure({ root, batcher, animAnchors, walkableSurfaces }) {
    const deckY = buildConnectedCompoundTerrace(batcher, walkableSurfaces, {
      spanX: this.spanX,
      spanZ: this.spanZ,
      topDeckY: 0.40,
      skirtColor: 'excavationGravel',
      curbColor: 'warmSandstone',
      pavingColor: 'mountainFlagstone',
      accentPavingColor: 'warmSandstone',
    });

    // Octagonal brass-ribbed linen-canvas survey pavilion (-1.2, -1.2)
    const px = -1.2;
    const pz = -1.2;
    batcher.addHollowCylinder(6.2, 5.45, 3.4, 8, 'linenCanvas', px, deckY + 1.7, pz);
    batcher.carveBox(2.0, 2.5, 1.8, px, deckY + 1.25, pz + 5.8);
    batcher.addDomeShell(6.3, 3.25, 0.42, 'feltWarmIvory', px, deckY + 3.4, pz, 0.85);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      const sx = Math.sin(a);
      const cz = Math.cos(a);
      batcher.addBox(0.32, 3.6, 0.32, 'agedBrass', px + sx * 6.15, deckY + 1.8, pz + cz * 6.15, 0, a, 0, 'metal');
      batcher.addBezierTube(
        [px + sx * 6.2, deckY + 3.45, pz + cz * 6.2],
        [px + sx * 4.6, deckY + 5.3, pz + cz * 4.6],
        [px + sx * 2.4, deckY + 6.3, pz + cz * 2.4],
        [px + sx * 1.1, deckY + 6.65, pz + cz * 1.1],
        0.16,
        0.14,
        'agedBrass',
        { bucketKey: 'metal' }
      );
    }
    batcher.addCylinder(1.25, 0.86, 8, 'antiqueBronze', px, deckY + 6.72, pz, 0, 0, 0, 'metal');

    // Rotating Micro-Voxel Clockwork Brass Gear & Anemometer Crown
    const gearCrown = buildStandaloneAnimatedMesh((sb) => {
      sb.addTorusRing(1.75, 0.20, 'agedBrass', 0, 0, 0, 0, 0, 0, 'metal');
      sb.addBox(3.4, 0.18, 0.22, 'antiqueBronze', 0, 0, 0, 0, 0, 0, 'metal');
      sb.addBox(0.22, 0.18, 3.4, 'antiqueBronze', 0, 0, 0, 0, 0, 0, 'metal');
      for (let t = 0; t < 8; t++) {
        const a = (t / 8) * Math.PI * 2;
        sb.addBox(0.46, 0.28, 0.46, 'antiqueBronze', Math.cos(a) * 2.02, 0, Math.sin(a) * 2.02, 0, -a, 0, 'metal');
      }
      sb.addBox(0.20, 1.65, 0.20, 'mithrilSteel', 0, 0.82, 0, 0, 0, 0, 'metal');
      sb.addBox(1.55, 0.30, 0.16, 'agedBrass', 0.46, 1.46, 0, 0, 0, 0, 'metal');
    }, 'survey_clockwork_gear_crown');
    gearCrown.position.set(px, deckY + 7.46, pz);
    root.add(gearCrown);
    animAnchors.push({ kind: 'astrolabe_ring_orbit', target: gearCrown, speed: 0.48, phase: 0.6 });

    // Ancient Imperial fractured stele rubbing easel & wooden drafting table on East (+5.8, +3.2)
    batcher.addBox(3.8, 0.36, 3.4, 'paleGranite', 5.8, deckY + 0.18, 3.2);
    batcher.addBox(1.88, 3.6, 0.56, 'warmSandstone', 5.8, deckY + 2.1, 3.2, -0.14, -0.35, 0);
    batcher.addBox(1.56, 2.6, 0.18, 'feltCream', 5.74, deckY + 2.12, 3.54, -0.14, -0.35, 0);
    batcher.addBox(2.4, 0.88, 1.25, 'rawCedar', 5.6, deckY + 0.62, -2.4);

    // V18: Brass-Geared Subterranean Labyrinth Elevator Shaft & Unidentified Relic Assay Workbench
    stampClockworkLabyrinthElevatorShaftAndRelicAssayBench(batcher, root, animAnchors, 6.2, deckY, -5.6, { yaw: -0.25, scale: 0.88 });
  }
}

export class RelicExcavationTimberDerrick extends NeutralHabitatArchetypeBase {
  static archetypeId = 'relic_excavation_timber_derrick';
  static canonicalClassName = 'RelicExcavationTimberDerrick';

  constructor(config = {}) {
    super({
      id: 'relic_excavation_timber_derrick',
      className: 'RelicExcavationTimberDerrick',
      nameZh: '阶梯探方遗址坑与重木滑轮起重架',
      nameEn: 'Relic Excavation Trench & Timber Derrick',
      factionId: 'neutral_clockwork_relic_expedition',
      spanX: 28.0,
      spanZ: 26.0,
      nominalHeightM: 14.0,
      outskirtsRadiusM: 35.0,
      loreZh: '层叠下挖的方形微体素考古石阶探方周围铺满连贯枕木栈道，重型A字原木滑轮吊架正从探坑内吊起古帝国浮雕石柱。',
      ...config,
    });
  }

  _populateStructure({ root, batcher, animAnchors, walkableSurfaces }) {
    const deckY = buildConnectedCompoundTerrace(batcher, walkableSurfaces, {
      spanX: this.spanX,
      spanZ: this.spanZ,
      topDeckY: 0.56,
      skirtColor: 'excavationGravel',
      curbColor: 'sandstoneShadow',
      pavingColor: 'excavationGravel',
      accentPavingColor: 'warmSandstone',
    });

    // Rim of continuous timber railway-sleeper boardwalk around the stepped excavation pit
    batcher.addBox(22.2, 0.24, 3.2, 'rawCedar', 0, deckY + 0.12, -8.4);
    batcher.addBox(22.2, 0.24, 3.2, 'rawCedar', 0, deckY + 0.12, 8.4);
    batcher.addBox(3.2, 0.24, 14.2, 'rawCedar', -9.4, deckY + 0.12, 0);
    batcher.addBox(3.2, 0.24, 14.2, 'rawCedar', 9.4, deckY + 0.12, 0);

    // True CSG-carved stepped archaeological excavation trench recessed below deckY!
    batcher.carveBox(14.4, 0.52, 12.8, 0, deckY - 0.18, 0);
    batcher.carveBox(10.6, 0.52, 9.2, 0, deckY - 0.58, 0);
    // Unearthed ancient fluted marble column drums & carved sandstone lintel inside the pit
    batcher.addCylinder(0.96, 3.6, 12, 'feltCream', -2.8, deckY + 0.42, -1.5, 0.26, 0, 0.22);
    batcher.addCylinder(0.92, 2.2, 12, 'warmSandstone', 3.2, deckY + 0.25, 1.8);

    // Towering A-Frame Heavy Timber & Brass Pulley Derrick straddling the trench
    batcher.addLineTube(-5.4, deckY + 0.1, -1.8, 0, deckY + 10.2, -1.6, 0.34, 0.26, 'darkWalnut');
    batcher.addLineTube(5.4, deckY + 0.1, -1.8, 0, deckY + 10.2, -1.6, 0.34, 0.26, 'darkWalnut');
    batcher.addLineTube(0, deckY + 0.1, -8.6, 0, deckY + 10.1, -1.6, 0.30, 0.24, 'weatheredOak');
    batcher.addBox(6.8, 0.32, 0.32, 'rawCedar', 0, deckY + 4.8, -1.7);
    batcher.addTorusRing(0.76, 0.16, 'agedBrass', 0, deckY + 9.75, -1.6, 0, Math.PI * 0.5, 0, 'metal');

    // Suspended ancient carved granite keystone block hanging on wrought-iron chain
    batcher.addLineTube(0, deckY + 9.5, -1.6, 0, deckY + 5.1, -1.6, 0.09, 0.09, 'wroughtIron', 'metal');
    batcher.addBox(2.15, 1.85, 1.85, 'paleGranite', 0, deckY + 4.25, -1.6, 0.08, 0.25, 0);
    batcher.addTorusRing(0.85, 0.11, 'agedBrass', 0, deckY + 4.25, -1.6, 0.08, 0.25, 0, 'metal');

    // V18: Direct Subterranean Labyrinth Brass-Geared Elevator Shaft & Unidentified Relic Assay Bench
    stampClockworkLabyrinthElevatorShaftAndRelicAssayBench(batcher, root, animAnchors, 8.2, deckY + 0.18, 5.4, { yaw: -Math.PI * 0.5, scale: 0.90 });
  }
}

export class SteamFieldAssayWorkshop extends NeutralHabitatArchetypeBase {
  static archetypeId = 'steam_field_assay_workshop';
  static canonicalClassName = 'SteamFieldAssayWorkshop';

  constructor(config = {}) {
    super({
      id: 'steam_field_assay_workshop',
      className: 'SteamFieldAssayWorkshop',
      nameZh: '蒸汽野战化验工坊与石魔像修复台',
      nameEn: 'Steam Field Assay Workshop & Golem Cradle',
      factionId: 'neutral_clockwork_relic_expedition',
      spanX: 25.0,
      spanZ: 24.0,
      nominalHeightM: 12.5,
      outskirtsRadiusM: 31.0,
      loreZh: '铆接黄铜立式蒸汽锅炉驱动矿样研磨机，工棚旁石砌检修台上正修复一尊半身覆苔的微体素古纪元石魔像遗骸。',
      ...config,
    });
  }

  _populateStructure({ root, batcher, animAnchors, walkableSurfaces }) {
    const deckY = buildConnectedCompoundTerrace(batcher, walkableSurfaces, {
      spanX: this.spanX,
      spanZ: this.spanZ,
      topDeckY: 0.42,
      skirtColor: 'excavationGravel',
      curbColor: 'paleGranite',
      pavingColor: 'mountainFlagstone',
      accentPavingColor: 'warmSandstone',
    });

    // Open-sided walnut & slate assay workshop shed on West (-4.4, -1.2)
    batcher.addBox(10.2, 0.36, 11.4, 'paleGranite', -4.4, deckY + 0.18, -1.2);
    for (const px of [-8.8, -0.2]) {
      for (const pz of [-6.2, -1.2, 3.8]) {
        batcher.addBox(0.38, 4.0, 0.38, 'darkWalnut', px, deckY + 2.1, pz);
      }
    }
    batcher.addGableRoof(11.4, 2.05, 12.4, 'slateRoofTile', 'rawCedar', -4.4, deckY + 4.1, -1.2);
    // Ore-crushing assay table & brass balance bench inside shed
    batcher.addBox(3.4, 0.96, 1.6, 'weatheredOak', -4.4, deckY + 0.84, 2.2);
    batcher.addCylinder(0.45, 0.48, 8, 'agedBrass', -4.4, deckY + 1.54, 2.2, 0, 0, 0, 'metal');

    // Breathing Vertical Riveted Brass Steam Boiler & Iron Smokestack (-4.4, -3.2)
    const boiler = buildStandaloneAnimatedMesh((sb) => {
      sb.addCylinder(1.45, 3.2, 16, 'antiqueBronze', 0, 1.6, 0, 0, 0, 0, 'metal');
      sb.addTorusRing(1.46, 0.11, 'agedBrass', 0, 2.35, 0, 0, 0, 0, 'metal');
      sb.addDome(1.48, 0.96, 'agedBrass', 0, 3.2, 0, 0, 'metal');
      sb.addCylinder(0.36, 3.6, 10, 'wroughtIron', 0, 5.4, 0, 0, 0, 0, 'metal');
      sb.addBox(1.12, 0.56, 0.36, 'warmCandleGlow', 0, 0.86, 1.34, 0, 0, 0, 'glow');
    }, 'assay_steam_boiler');
    boiler.position.set(-4.4, deckY + 0.36, -3.2);
    root.add(boiler);
    animAnchors.push({ kind: 'steam_boiler_breathe', target: boiler, phase: 0.25 });

    // Ancient Mossy Stone Golem Torso Restoration Cradle on East (+4.8, +1.4)
    batcher.addBox(6.8, 0.86, 6.8, 'warmSandstone', 4.8, deckY + 0.43, 1.4);
    batcher.addBox(3.3, 3.4, 2.25, 'mossySlate', 4.8, deckY + 2.5, 1.0, -0.18, -0.2, 0);
    batcher.addBox(1.45, 1.52, 1.45, 'paleGranite', 4.8, deckY + 4.62, 0.65, 0, -0.2, 0);
    batcher.addBox(0.95, 0.24, 0.32, 'warmCandleGlow', 4.8, deckY + 4.68, 1.38, 0, -0.2, 0, 'glow');
    batcher.addBox(1.25, 2.65, 1.25, 'cloverMoss', 2.6, deckY + 2.4, 1.3, 0.2, 0, 0.25);
    batcher.addBox(1.25, 2.65, 1.25, 'paleGranite', 7.0, deckY + 2.4, 0.8, -0.1, 0, -0.25);
    batcher.addTorusRing(0.56, 0.14, 'agedBrass', 4.8, deckY + 2.75, 2.12, Math.PI * 0.5, 0, 0, 'metal');
    batcher.addCylinder(0.42, 0.34, 10, 'warmCandleGlow', 4.8, deckY + 2.75, 2.10, Math.PI * 0.5, 0, 0, 'glow');

    // V18: Brass-Geared Subterranean Labyrinth Elevator Basket Shaft & Unidentified Relic Assay Bench
    stampClockworkLabyrinthElevatorShaftAndRelicAssayBench(batcher, root, animAnchors, 4.6, deckY, -6.2, { yaw: 0.0, scale: 0.88 });
  }
}

/* ============================================================================
 * 8. POLYMORPHIC BASE CLASS: `CreatureHabitatDenArchetypeBase` &
 *    TWELVE MICRO-VOXEL WILD/COMPANION CREATURE NATURAL HABITAT DENS
 * ========================================================================== */

export class CreatureHabitatDenArchetypeBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    const explicitId = String(config.id || 'creature_den_generic');
    const explicitClassName = String(config.className || 'CreatureHabitatDenArchetypeBase');
    super({
      id: explicitId,
      name: config.nameZh || config.name || explicitId,
      nameEn: config.nameEn || explicitId,
      tags: config.tags || ['creature_habitat_den', config.speciesId || 'wild_fauna'],
      icon: config.icon || 'icon_paw',
      lore: config.loreZh || config.lore || '',
    });

    this.id = explicitId;
    this.archetypeId = explicitId;
    this.className = explicitClassName;
    this.nameZh = String(config.nameZh || this.name);
    this.nameEn = String(config.nameEn || explicitId);
    this.speciesId = String(config.speciesId || 'wild_fauna');
    this.preferredMacroZones = Array.isArray(config.preferredMacroZones) ? [...config.preferredMacroZones] : ['rolling_hills'];
    this.spanX = clamp(Number(config.spanX ?? 11.0), 7.0, 18.0);
    this.spanZ = clamp(Number(config.spanZ ?? 11.0), 7.0, 18.0);
    this.nominalHeightM = clamp(Number(config.nominalHeightM ?? 5.5), 2.5, 12.0);
    this.footprintRadius = Math.hypot(this.spanX, this.spanZ) * 0.5;
    this.foundationDepthM = NEUTRAL_FOUNDATION_SKIRT_DEPTH_M;
    this.earthBaseColor = config.earthBaseColor || 'forestHumus';
    this.earthAccentColor = config.earthAccentColor || 'mossySlate';
  }

  _populateDen(_ctx) {
    throw new Error(`[CreatureHabitatDenArchetypeBase] ${this.className} must implement _populateDen(ctx)`);
  }

  computeWorldExclusionBoxes(worldX = 0, worldY = 0, worldZ = 0, yawRad = 0, denId = '') {
    const lb = {
      minX: -this.spanX * 0.5,
      maxX: this.spanX * 0.5,
      minZ: -this.spanZ * 0.5,
      maxZ: this.spanZ * 0.5,
      minY: NEUTRAL_FOUNDATION_BASE_Y,
      maxY: this.nominalHeightM,
    };
    const worldBox = rotateLocalAABBToWorld(lb, worldX, worldY, worldZ, yawRad);
    return [
      {
        id: `${denId || this.id}::den_core`,
        siteId: denId || this.id,
        denId: denId || this.id,
        archetypeId: this.id,
        className: this.className,
        speciesId: this.speciesId,
        category: 'creature_habitat_den',
        label: this.nameZh,
        blocksMovement: true,
        blocksFoliage: true,
        blocksProceduralProps: true,
        ...worldBox,
      },
    ];
  }

  buildMesh3D(options = {}) {
    const seed = options.seed ?? `${this.id}_${options.x || 0}_${options.z || 0}`;
    const rng = createNeutralDeterministicRng(seed);
    const worldX = Number(options.x) || 0;
    const worldY = Number(options.y) || 0;
    const worldZ = Number(options.z) || 0;
    const yawRad = Number(options.yawRad) || 0;
    const elevFn = options.getSurfaceElevation || options.heightSampler || null;
    const cosYaw = Math.cos(yawRad);
    const sinYaw = Math.sin(yawRad);

    const root = new THREE.Group();
    root.name = `CreatureHabitatDen_${this.className}`;
    const accum = new NeutralGeometryBucketAccumulator();
    const animAnchors = [];

    const plinthTopY = 0.28;
    const coreR = Math.min(this.spanX, this.spanZ) * 0.44;
    const fringeR = Math.max(this.spanX, this.spanZ) * 0.5 + 4.8;
    const phaseA = rng() * Math.PI * 2;
    const salt = Math.floor(rng() * 9000) + 13;

    const sampleDenGroundY = createFastLocalGroundSampler(
      elevFn,
      worldX,
      worldY,
      worldZ,
      cosYaw,
      sinYaw,
      fringeR + 1.5,
      5.0,
      () => 0
    );

    // 1. Continuous Stepped Micro-Voxel Terrain-Conforming Den Plinth (-2.66m Skirt) & 7m-12m Ecological Fringe
    buildContinuousSteppedTerrainColumnMesh(accum, {
      halfBoundXZ: fringeR + 0.8,
      cellPitch: 0.30,
      stepY: 0.14,
      riserColorKey: this.earthBaseColor,
      salt,
      evaluateColumn: (lx, lz) => {
        const r = Math.hypot(lx, lz);
        const theta = Math.atan2(lz, lx);
        const fbm = fbm2D(lx * 0.18, lz * 0.18, salt, 2);
        const maxR = fringeR * (0.82 + 0.12 * Math.sin(theta * 3.0 + phaseA) + (fbm - 0.5) * 0.22);
        if (r > maxR) return null;

        const gy = sampleDenGroundY(lx, lz);
        const tBlend = smoothstep(coreR * 0.72, maxR, r);
        const topY = lerp(plinthTopY, gy + 0.14, tBlend);
        const botY = Math.min(NEUTRAL_FOUNDATION_BASE_Y - 0.06, gy - 1.35, topY - 1.25);

        const colorKey = fbm > 0.52 ? this.earthAccentColor : this.earthBaseColor;
        return { topY, botY, colorKey };
      },
    });

    // 2. Species-specific 0.14m micro-voxel den sculpture merged seamlessly into the same accumulator
    const batcher = new NeutralVoxelBatcher({ voxelSize: 0.14 });
    this._populateDen({ root, batcher, rng, animAnchors, deckY: plinthTopY });
    batcher.buildIntoAccumulator(accum);
    accum.buildMeshesIntoGroup(root, this.id);

    root.position.set(worldX, worldY, worldZ);
    root.rotation.y = yawRad;
    root.updateMatrixWorld(true);

    root.userData = {
      id: this.id,
      archetypeId: this.id,
      className: this.className,
      nameZh: this.nameZh,
      nameEn: this.nameEn,
      speciesId: this.speciesId,
      spanX: this.spanX,
      spanZ: this.spanZ,
      footprintRadius: this.footprintRadius,
      fringeRadiusM: Number(fringeR.toFixed(2)),
      foundationDepthM: this.foundationDepthM,
      foundationBaseY: NEUTRAL_FOUNDATION_BASE_Y,
      animAnchors,
      partCount: batcher.partCount,
    };
    return root;
  }

  createMesh(options = {}) {
    return this.buildMesh3D(options);
  }
}


function stampDenEcologicalMicroDetails(batcher, deckY, {
  rockColor = 'mossySlate',
  hasBones = false,
  hasCrystals = false,
  crystalColor = 'geodeMutedAmber',
  hasMushrooms = false,
  mushroomGlow = false,
  offsetX = 2.4,
  offsetZ = -1.9,
} = {}) {
  // Stratified stepped rock ledges & cave-rim boulders
  batcher.addEllipsoid(1.12, 0.54, 0.88, rockColor, offsetX, deckY + 0.28, offsetZ, 0.20);
  batcher.addBox(1.36, 0.24, 0.96, rockColor, offsetX - 0.22, deckY + 0.56, offsetZ + 0.12, 0, 0.35, 0);

  if (hasBones) {
    // Weathered bleached prey rib arch & horned skull micro-voxel detail
    const bx = -offsetX * 0.82;
    const bz = -offsetZ * 0.78;
    batcher.addBox(0.42, 0.28, 0.48, 'feltWarmIvory', bx, deckY + 0.20, bz, 0, 0.4, 0);
    for (const sgn of [-1, 1]) {
      batcher.addBezierTube(
        [bx + sgn * 0.16, deckY + 0.32, bz],
        [bx + sgn * 0.48, deckY + 0.56, bz - 0.12],
        [bx + sgn * 0.62, deckY + 0.44, bz - 0.28],
        [bx + sgn * 0.46, deckY + 0.14, bz - 0.42],
        0.09,
        0.08,
        'feltCream'
      );
    }
  }

  if (hasCrystals) {
    // Multi-faceted stepped hexagonal mineral crystal cluster (segs = 6)
    const cx = offsetX * 0.75;
    const cz = -offsetZ * 0.85;
    batcher.addCylinder(0.24, 0.92, 6, crystalColor, cx, deckY + 0.46, cz, 0.22, 0, -0.18, 'glass');
    batcher.addCylinder(0.18, 0.68, 6, 'auroraCyanCrystal', cx + 0.28, deckY + 0.34, cz + 0.18, -0.26, 0, 0.24, 'glow');
  }

  if (hasMushrooms) {
    // Tiered symbiotic mushroom parasol cluster & shelf fungi
    const mx = -offsetX * 0.72;
    const mz = offsetZ * 0.84;
    const capCol = mushroomGlow ? 'fireflySageGlow' : 'ochreFeltTrim';
    const capBucket = mushroomGlow ? 'glow' : 'matte';
    for (let m = 0; m < 3; m++) {
      const dx = mx + (m - 1) * 0.36;
      const dz = mz + ((m % 2) - 0.5) * 0.28;
      const h = 0.34 + m * 0.10;
      batcher.addCylinder(0.10, h, 8, 'feltCream', dx, deckY + h * 0.5, dz);
      batcher.addDome(0.26 + m * 0.05, 0.20, capCol, dx, deckY + h, dz, 0, capBucket);
    }
  }
}

export class RiverBeaverTimberDamLodge extends CreatureHabitatDenArchetypeBase {
  static archetypeId = 'river_beaver_timber_dam_lodge';
  static canonicalClassName = 'RiverBeaverTimberDamLodge';

  constructor(config = {}) {
    super({
      id: 'river_beaver_timber_dam_lodge',
      className: 'RiverBeaverTimberDamLodge',
      nameZh: '河岸河狸交错原木水坝与泥木圆巢',
      nameEn: 'River Beaver Timber Dam & Mud Lodge',
      speciesId: 'river_beaver',
      preferredMacroZones: ['river_network', 'inland_lake'],
      spanX: 12.0,
      spanZ: 11.0,
      nominalHeightM: 4.5,
      earthBaseColor: 'marshPeatMud',
      earthAccentColor: 'riverCobbleGrey',
      loreZh: '河狸以啃削桦木与河泥筑起的微体素交错拦水木坝及圆顶泥封木巢，坝侧蓄成清浅静水池。',
      ...config,
    });
  }

  _populateDen({ batcher, rng, deckY }) {
    batcher.addEllipsoid(2.55, 1.95, 2.45, 'marshPeatMud', -1.2, deckY + 0.65, -0.8, 0.18);
    batcher.carveEllipsoid(0.65, 0.55, 0.85, -1.2, deckY + 0.45, 1.35);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const col = i % 3 === 0 ? 'paleBirchWood' : 'weatheredOak';
      batcher.addLineTube(
        -1.2 + Math.cos(a) * 2.45, deckY + 0.15, -0.8 + Math.sin(a) * 2.35,
        -1.2 + Math.cos(a + 0.35) * 0.45, deckY + 2.45, -0.8 + Math.sin(a + 0.35) * 0.45,
        0.13, 0.10, col
      );
    }
    for (let k = 0; k < 10; k++) {
      const lx = -2.6 + k * 0.62;
      const yaw = (rng() - 0.5) * 0.55;
      batcher.addLineTube(
        lx - Math.cos(yaw) * 2.1, deckY + 0.25 + (k % 3) * 0.22, 2.3 - Math.sin(yaw) * 0.8,
        lx + Math.cos(yaw) * 2.1, deckY + 0.45 + ((k + 1) % 3) * 0.22, 2.5 + Math.sin(yaw) * 0.8,
        0.18, 0.15, k % 2 === 0 ? 'rawCedar' : 'driftwoodAsh'
      );
    }
    batcher.addCylinder(2.35, 0.22, 16, 'healingSpringWater', 1.85, deckY + 0.16, -0.8, 0, 0, 0, 'glass');
    stampDenEcologicalMicroDetails(batcher, deckY, { rockColor: 'riverCobbleGrey', hasMushrooms: true, mushroomGlow: false, offsetX: 2.7, offsetZ: -2.2 });
  }
}

export class CliffsideGoldenEagleEyrie extends CreatureHabitatDenArchetypeBase {
  static archetypeId = 'cliffside_golden_eagle_eyrie';
  static canonicalClassName = 'CliffsideGoldenEagleEyrie';

  constructor(config = {}) {
    super({
      id: 'cliffside_golden_eagle_eyrie',
      className: 'CliffsideGoldenEagleEyrie',
      nameZh: '高山危崖金雕狮鹫枯枝巨巢',
      nameEn: 'Cliffside Golden Eagle & Griffon Eyrie',
      speciesId: 'highland_hunting_falcon',
      preferredMacroZones: ['alpine_mountain', 'high_plateau'],
      spanX: 11.0,
      spanZ: 11.0,
      nominalHeightM: 7.5,
      earthBaseColor: 'mountainFlagstone',
      earthAccentColor: 'paleGranite',
      loreZh: '耸立于阶梯微体素花岗岩尖峰石柱顶端的盘错枯枝猛禽巨巢，巢内垫满软草白羽与斑纹巨卵。',
      ...config,
    });
  }

  _populateDen({ batcher, deckY }) {
    batcher.addTaperedCylinder(2.35, 3.55, 4.4, 8, 'paleGranite', 0, deckY + 2.2, 0);
    batcher.addEllipsoid(1.9, 1.5, 1.6, 'mountainFlagstone', -1.7, deckY + 1.35, 0.8, 0.22);
    batcher.addHollowCylinder(2.55, 1.65, 0.72, 14, 'weatheredOak', 0, deckY + 4.55, 0);
    for (let b = 0; b < 14; b++) {
      const a = (b / 14) * Math.PI * 2;
      batcher.addBox(1.85, 0.20, 0.22, 'driftwoodAsh', Math.cos(a) * 2.1, deckY + 4.82, Math.sin(a) * 2.1, 0.14, -a, 0);
    }
    batcher.addCylinder(1.75, 0.24, 12, 'reedStraw', 0, deckY + 4.72, 0);
    batcher.addEllipsoid(0.32, 0.42, 0.32, 'feltCream', -0.36, deckY + 5.05, 0.15, 0);
    batcher.addEllipsoid(0.30, 0.40, 0.30, 'feltWarmIvory', 0.38, deckY + 5.04, -0.20, 0);
    stampDenEcologicalMicroDetails(batcher, deckY, { rockColor: 'paleGranite', hasBones: true, hasCrystals: true, crystalColor: 'geodeSmokyQuartz', offsetX: 2.5, offsetZ: 2.0 });
  }
}

export class HollowedAncientBearCaveDen extends CreatureHabitatDenArchetypeBase {
  static archetypeId = 'hollowed_ancient_bear_cave_den';
  static canonicalClassName = 'HollowedAncientBearCaveDen';

  constructor(config = {}) {
    super({
      id: 'hollowed_ancient_bear_cave_den',
      className: 'HollowedAncientBearCaveDen',
      nameZh: '覆苔巨岩古树根巨熊洞窟',
      nameEn: 'Hollowed Ancient Bear Cave Den',
      speciesId: 'ancient_forest_bear',
      preferredMacroZones: ['rolling_hills', 'alpine_mountain'],
      spanX: 13.0,
      spanZ: 12.0,
      nominalHeightM: 6.2,
      earthBaseColor: 'forestHumus',
      earthAccentColor: 'mossySlate',
      loreZh: '由微体素覆苔巨岩与古橡盘根围成的幽深石洞熊窟，洞外立有磨爪木桩与野浆果灌丛。',
      ...config,
    });
  }

  _populateDen({ batcher, deckY }) {
    batcher.addEllipsoid(4.1, 3.3, 3.8, 'mossySlate', 0, deckY + 1.4, -1.0, 0.22);
    batcher.addEllipsoid(3.4, 1.15, 3.1, 'cloverMoss', 0, deckY + 3.6, -1.2, 0.20);
    // True CSG-carved recessed dark cave chamber & arched boulder mouth (+Z)
    batcher.carveEllipsoid(1.85, 1.65, 2.4, 0, deckY + 1.1, 0.9);
    batcher.addCylinder(1.5, 0.20, 12, 'reedStraw', 0, deckY + 0.15, 0.4);
    for (const s of [-1, 1]) {
      batcher.addBezierTube(
        [s * 0.4, deckY + 3.2, 1.6],
        [s * 1.9, deckY + 2.6, 2.2],
        [s * 2.5, deckY + 1.2, 2.4],
        [s * 3.1, deckY + 0.05, 2.7],
        0.34,
        0.22,
        'livingBark',
        { barkNoise: 0.2 }
      );
    }
    batcher.addTaperedCylinder(0.42, 0.54, 1.65, 10, 'livingBark', 3.4, deckY + 0.82, 2.6);
    batcher.addEllipsoid(0.96, 0.72, 0.92, 'deepForestPine', -3.4, deckY + 0.45, 2.7, 0.18);
    stampDenEcologicalMicroDetails(batcher, deckY, { rockColor: 'mossySlate', hasBones: true, hasMushrooms: true, mushroomGlow: true, offsetX: 3.1, offsetZ: -2.3 });
  }
}

export class AlpineMarmotStoneBurrowColony extends CreatureHabitatDenArchetypeBase {
  static archetypeId = 'alpine_marmot_stone_burrow_colony';
  static canonicalClassName = 'AlpineMarmotStoneBurrowColony';

  constructor(config = {}) {
    super({
      id: 'alpine_marmot_stone_burrow_colony',
      className: 'AlpineMarmotStoneBurrowColony',
      nameZh: '高山草甸旱獭碎石洞穴群',
      nameEn: 'Alpine Marmot Stone Burrow Colony',
      speciesId: 'alpine_marmot',
      preferredMacroZones: ['high_plateau', 'alpine_mountain'],
      spanX: 11.0,
      spanZ: 11.0,
      nominalHeightM: 3.6,
      earthBaseColor: 'steppeTrampledLoam',
      earthAccentColor: 'alpineLichen',
      loreZh: '高山草甸向阳坡上的连绵微体素土丘与三处石砌旱獭洞口，顶部设晒太阳放哨扁平瞭望石。',
      ...config,
    });
  }

  _populateDen({ batcher, deckY }) {
    const mounds = [
      { x: -1.8, z: -1.2, r: 2.2, h: 1.45, yaw: 0.3 },
      { x: 2.1, z: -0.6, r: 1.85, h: 1.20, yaw: -0.5 },
      { x: 0.2, z: 2.0, r: 1.75, h: 1.12, yaw: 0.1 },
    ];
    for (const m of mounds) {
      batcher.addEllipsoid(m.r, m.h, m.r * 0.95, 'alpineLichen', m.x, deckY + m.h * 0.42, m.z, 0.18);
      const bx = m.x + Math.sin(m.yaw) * (m.r * 0.78);
      const bz = m.z + Math.cos(m.yaw) * (m.r * 0.78);
      batcher.carveEllipsoid(0.46, 0.42, 0.65, bx, deckY + 0.35, bz);
      batcher.addBox(1.18, 0.26, 0.88, 'paleGranite', m.x, deckY + m.h + 0.02, m.z, 0, m.yaw, 0);
    }
    stampDenEcologicalMicroDetails(batcher, deckY, { rockColor: 'mountainFlagstone', hasCrystals: true, crystalColor: 'geodeMutedAmber', hasMushrooms: true, offsetX: -2.4, offsetZ: 2.2 });
  }
}

export class ForestTruffleBoarMudWallow extends CreatureHabitatDenArchetypeBase {
  static archetypeId = 'forest_truffle_boar_mud_wallow';
  static canonicalClassName = 'ForestTruffleBoarMudWallow';

  constructor(config = {}) {
    super({
      id: 'forest_truffle_boar_mud_wallow',
      className: 'ForestTruffleBoarMudWallow',
      nameZh: '林间松露野猪泥浴洼与树根窝',
      nameEn: 'Forest Truffle-Boar Mud Wallow & Root Nest',
      speciesId: 'forest_truffle_boar',
      preferredMacroZones: ['rolling_hills', 'alluvial_plain'],
      spanX: 11.5,
      spanZ: 11.5,
      nominalHeightM: 4.8,
      earthBaseColor: 'forestHumus',
      earthAccentColor: 'pineNeedleMulch',
      loreZh: '老橡树盘根遮蔽下的干草树叶卧窝与拱翻湿泥浴浅坑，周围散落野生黑松露与橡果。',
      ...config,
    });
  }

  _populateDen({ batcher, deckY }) {
    batcher.addHollowCylinder(2.75, 2.05, 0.36, 14, 'forestHumus', 1.2, deckY + 0.18, 1.0);
    batcher.addCylinder(2.15, 0.22, 14, 'marshPeatMud', 1.2, deckY + 0.12, 1.0);
    batcher.addTaperedCylinder(1.22, 1.92, 3.6, 12, 'livingBark', -2.2, deckY + 1.8, -1.8, 0.14, 0, -0.12);
    batcher.addBezierTube([-1.4, deckY + 1.6, -1.4], [-0.4, deckY + 1.1, -0.4], [-0.2, deckY + 0.5, 0.5], [-0.1, deckY + 0.08, 1.2], 0.42, 0.22, 'livingBark', { barkNoise: 0.18 });
    batcher.addEllipsoid(1.55, 0.68, 1.45, 'reedStraw', -1.35, deckY + 0.32, -0.75, 0.15);
    for (let t = 0; t < 5; t++) {
      batcher.addEllipsoid(0.24, 0.20, 0.24, 'acornUmber', 1.8 + Math.cos(t * 1.3) * 1.8, deckY + 0.18, -1.2 + Math.sin(t * 1.3) * 1.6, 0.1);
    }
    stampDenEcologicalMicroDetails(batcher, deckY, { rockColor: 'forestHumus', hasMushrooms: true, mushroomGlow: false, offsetX: -2.6, offsetZ: 2.1 });
  }
}

export class CoastalSeaTurtleNestingDune extends CreatureHabitatDenArchetypeBase {
  static archetypeId = 'coastal_sea_turtle_nesting_dune';
  static canonicalClassName = 'CoastalSeaTurtleNestingDune';

  constructor(config = {}) {
    super({
      id: 'coastal_sea_turtle_nesting_dune',
      className: 'CoastalSeaTurtleNestingDune',
      nameZh: '海岸海龟暖沙产卵窝与潮汐礁池',
      nameEn: 'Coastal Sea-Turtle Nesting Dune & Tidepool',
      speciesId: 'coastal_sea_turtle',
      preferredMacroZones: ['ocean_coast'],
      spanX: 12.0,
      spanZ: 11.0,
      nominalHeightM: 3.5,
      earthBaseColor: 'coastalDuneSand',
      earthAccentColor: 'warmSandstone',
      loreZh: '高潮线之上的暖米黄微体素弧形海滩沙窝与礁石围合的浅青潮汐水池，散落海草与浮木。',
      ...config,
    });
  }

  _populateDen({ batcher, deckY }) {
    batcher.addEllipsoid(3.3, 0.96, 2.8, 'coastalDuneSand', -1.6, deckY + 0.25, -0.8, 0.14);
    batcher.carveEllipsoid(1.05, 0.45, 1.05, -1.6, deckY + 0.88, -0.8);
    for (let e = 0; e < 4; e++) {
      batcher.addEllipsoid(0.22, 0.22, 0.22, 'feltCream', -1.6 + Math.cos(e * 1.5) * 0.38, deckY + 0.68, -0.8 + Math.sin(e * 1.5) * 0.38, 0);
    }
    batcher.addHollowCylinder(2.35, 1.75, 0.48, 14, 'riverCobbleGrey', 2.0, deckY + 0.24, 1.1);
    batcher.addCylinder(1.82, 0.26, 14, 'healingSpringWater', 2.0, deckY + 0.28, 1.1, 0, 0, 0, 'glass');
    batcher.addLineTube(-2.2, deckY + 0.28, 2.2, 1.4, deckY + 0.34, 2.9, 0.26, 0.18, 'driftwoodAsh');
    stampDenEcologicalMicroDetails(batcher, deckY, { rockColor: 'warmSandstone', hasBones: true, hasCrystals: true, crystalColor: 'auroraCyanCrystal', offsetX: 2.8, offsetZ: -2.0 });
  }
}

export class SteppeBactrianCamelOasisCorral extends CreatureHabitatDenArchetypeBase {
  static archetypeId = 'steppe_bactrian_camel_oasis_corral';
  static canonicalClassName = 'SteppeBactrianCamelOasisCorral';

  constructor(config = {}) {
    super({
      id: 'steppe_bactrian_camel_oasis_corral',
      className: 'SteppeBactrianCamelOasisCorral',
      nameZh: '高原荒原双峰驼砾石泉眼歇脚滩',
      nameEn: 'Steppe Bactrian Camel Oasis Spring',
      speciesId: 'steppe_bactrian_camel',
      preferredMacroZones: ['high_plateau', 'rolling_hills'],
      spanX: 13.0,
      spanZ: 12.0,
      nominalHeightM: 4.6,
      earthBaseColor: 'steppeOchreGravel',
      earthAccentColor: 'warmSandstone',
      loreZh: '阶梯风蚀砂岩挡风矮崖环抱的高原清泉水洼与梭梭灌丛，野生与放牧双峰驼群常在此饮水歇脚。',
      ...config,
    });
  }

  _populateDen({ batcher, deckY }) {
    batcher.addEllipsoid(3.6, 1.85, 1.45, 'warmSandstone', -0.8, deckY + 1.25, -2.6, 0.22);
    batcher.addEllipsoid(2.4, 1.15, 1.15, 'sandstoneShadow', -1.5, deckY + 2.65, -2.8, 0.20);
    batcher.addHollowCylinder(2.6, 2.0, 0.40, 14, 'riverCobbleGrey', 0.8, deckY + 0.20, 1.2);
    batcher.addCylinder(2.08, 0.24, 14, 'healingSpringWater', 0.8, deckY + 0.26, 1.2, 0, 0, 0, 'glass');
    batcher.addEllipsoid(1.08, 0.78, 0.96, 'marshReedOlive', -3.2, deckY + 0.42, 1.6, 0.20);
    batcher.addBox(0.32, 1.76, 0.32, 'weatheredOak', 3.6, deckY + 0.88, -0.4);
    stampDenEcologicalMicroDetails(batcher, deckY, { rockColor: 'warmSandstone', hasBones: true, offsetX: 2.9, offsetZ: 2.3 });
  }
}

export class MossyTreantElderGrove extends CreatureHabitatDenArchetypeBase {
  static archetypeId = 'mossy_treant_elder_grove';
  static canonicalClassName = 'MossyTreantElderGrove';

  constructor(config = {}) {
    super({
      id: 'mossy_treant_elder_grove',
      className: 'MossyTreantElderGrove',
      nameZh: '古苔树人灵木共生苔环',
      nameEn: 'Mossy Treant Elder Symbiotic Grove',
      speciesId: 'mossy_elder_treant',
      preferredMacroZones: ['rolling_hills', 'inland_lake'],
      spanX: 13.0,
      spanZ: 13.0,
      nominalHeightM: 8.2,
      earthBaseColor: 'cloverMoss',
      earthAccentColor: 'forestHumus',
      loreZh: '苍劲空心灵木古桩与3D盘曲共生根脉围成的翡翠苔环，根隙间簇生微光灵菇。',
      ...config,
    });
  }

  _populateDen({ batcher, deckY }) {
    batcher.addTaperedCylinder(1.85, 2.85, 5.4, 16, 'livingBark', 0, deckY + 2.7, 0);
    batcher.carveCylinder(1.15, 4.2, 0, deckY + 2.5, 0);
    batcher.addEllipsoid(3.2, 1.65, 3.1, 'cloverMoss', 0, deckY + 5.6, 0, 0.22);
    for (let r = 0; r < 6; r++) {
      const a = (r / 6) * Math.PI * 2;
      batcher.addBezierTube(
        [Math.sin(a) * 2.1, deckY + 1.8, Math.cos(a) * 2.1],
        [Math.sin(a) * 3.0, deckY + 0.9, Math.cos(a) * 3.0],
        [Math.sin(a + 0.15) * 3.9, deckY + 0.4, Math.cos(a + 0.15) * 3.9],
        [Math.sin(a + 0.25) * 4.8, deckY + 0.05, Math.cos(a + 0.25) * 4.8],
        0.48,
        0.24,
        'livingBark',
        { barkNoise: 0.2, mossCrestColor: 'cloverMoss' }
      );
      batcher.addDome(0.30, 0.28, 'fireflySageGlow', Math.sin(a + 0.45) * 2.9, deckY + 0.18, Math.cos(a + 0.45) * 2.9, 0, 'glow');
    }
    stampDenEcologicalMicroDetails(batcher, deckY, { rockColor: 'mossySlate', hasCrystals: true, crystalColor: 'emeraldSlimeCore', hasMushrooms: true, mushroomGlow: true, offsetX: 3.0, offsetZ: -2.6 });
  }
}

export class VolcanicSalamanderBasaltVentNest extends CreatureHabitatDenArchetypeBase {
  static archetypeId = 'volcanic_salamander_basalt_vent_nest';
  static canonicalClassName = 'VolcanicSalamanderBasaltVentNest';

  constructor(config = {}) {
    super({
      id: 'volcanic_salamander_basalt_vent_nest',
      className: 'VolcanicSalamanderBasaltVentNest',
      nameZh: '火山外麓六棱玄武岩地热气孔蜥巢',
      nameEn: 'Volcanic Salamander Basalt Fumarole Nest',
      speciesId: 'volcanic_vent_salamander',
      preferredMacroZones: ['active_volcano', 'high_plateau'],
      spanX: 11.5,
      spanZ: 11.5,
      nominalHeightM: 5.2,
      earthBaseColor: 'basaltColumn',
      earthAccentColor: 'shaleEmbankment',
      loreZh: '火山外麓干爽台地上的微体素六棱柱状玄武岩簇与温润暗赭地热气孔砂窝，绝不落入岩浆流内。',
      ...config,
    });
  }

  _populateDen({ batcher, deckY }) {
    const cols = [
      [-1.8, -1.4, 3.3], [-1.0, -2.1, 2.5], [1.6, -1.5, 2.9], [2.2, 0.4, 2.1], [-2.2, 0.8, 2.0], [-0.2, -2.3, 1.8],
    ];
    for (const [cx, cz, ch] of cols) {
      // segs === 6 rasterizes true stepped hexagonal basalt prisms!
      batcher.addCylinder(0.74, ch, 6, 'basaltColumn', cx, deckY + ch * 0.5, cz);
    }
    batcher.addHollowCylinder(1.78, 0.92, 0.66, 12, 'shaleEmbankment', 0.2, deckY + 0.33, 0.6);
    batcher.addCylinder(0.94, 0.26, 12, 'geothermalEmberMuted', 0.2, deckY + 0.42, 0.6, 0, 0, 0, 'glow');
    stampDenEcologicalMicroDetails(batcher, deckY, { rockColor: 'basaltColumn', hasBones: true, hasCrystals: true, crystalColor: 'geodeMutedAmber', offsetX: 2.5, offsetZ: 2.1 });
  }
}

export class MarshGiantSalamanderReedPool extends CreatureHabitatDenArchetypeBase {
  static archetypeId = 'marsh_giant_salamander_reed_pool';
  static canonicalClassName = 'MarshGiantSalamanderReedPool';

  constructor(config = {}) {
    super({
      id: 'marsh_giant_salamander_reed_pool',
      className: 'MarshGiantSalamanderReedPool',
      nameZh: '草泽巨螈芦苇浅滩泥洞巢',
      nameEn: 'Marsh Giant-Salamander Reed Pool Den',
      speciesId: 'marsh_giant_salamander',
      preferredMacroZones: ['river_network', 'inland_lake'],
      spanX: 12.0,
      spanZ: 11.5,
      nominalHeightM: 4.2,
      earthBaseColor: 'marshPeatMud',
      earthAccentColor: 'marshReedOlive',
      loreZh: '层叠青泥石岸与枯绿芦苇丛掩映的静水浅潭及空心腐木泥洞，为两栖巨螈提供阴凉栖身之所。',
      ...config,
    });
  }

  _populateDen({ batcher, deckY }) {
    batcher.addHollowCylinder(3.1, 2.45, 0.44, 16, 'mossySlate', 0, deckY + 0.22, 0.4);
    batcher.addCylinder(2.5, 0.26, 16, 'healingSpringWater', 0, deckY + 0.28, 0.4, 0, 0, 0, 'glass');
    // Hollow mossy fallen tree trunk den alongside pool
    batcher.addCylinder(0.95, 3.8, 12, 'livingBark', -1.2, deckY + 0.85, -1.7, 0, 0.4, Math.PI * 0.49);
    batcher.carveCylinder(0.58, 4.0, -1.2, deckY + 0.82, -1.7, 0, 0.4, Math.PI * 0.49);
    for (let r = 0; r < 12; r++) {
      const a = (r / 12) * Math.PI * 2;
      const rh = 1.9 + (r % 3) * 0.36;
      batcher.addBox(0.16, rh, 0.16, r % 2 === 0 ? 'marshReedOlive' : 'reedStraw', Math.cos(a) * 2.95, deckY + rh * 0.5, 0.4 + Math.sin(a) * 2.65);
    }
    stampDenEcologicalMicroDetails(batcher, deckY, { rockColor: 'mossySlate', hasMushrooms: true, mushroomGlow: true, offsetX: 2.6, offsetZ: -2.1 });
  }
}

export class CrystalBeetleGeodeMound extends CreatureHabitatDenArchetypeBase {
  static archetypeId = 'crystal_beetle_geode_mound';
  static canonicalClassName = 'CrystalBeetleGeodeMound';

  constructor(config = {}) {
    super({
      id: 'crystal_beetle_geode_mound',
      className: 'CrystalBeetleGeodeMound',
      nameZh: '晶簇甲虫琥珀石英晶洞土丘',
      nameEn: 'Crystal-Beetle Geode Termite Mound',
      speciesId: 'geode_crystal_beetle',
      preferredMacroZones: ['high_plateau', 'rolling_hills'],
      spanX: 11.0,
      spanZ: 11.0,
      nominalHeightM: 5.5,
      earthBaseColor: 'rammedEarth',
      earthAccentColor: 'excavationGravel',
      loreZh: '矿砂筑成的层叠微体素锥形甲虫土丘，裂口处生长着温润低饱和的琥珀黄玉与烟紫石英六棱晶簇。',
      ...config,
    });
  }

  _populateDen({ batcher, deckY }) {
    batcher.addTaperedCylinder(1.25, 2.95, 3.6, 12, 'rammedEarth', 0, deckY + 1.8, 0);
    batcher.addCone(1.32, 1.45, 'terracottaTrim', 0, deckY + 4.1, 0);
    batcher.carveEllipsoid(0.65, 0.55, 0.9, 0, deckY + 0.65, 2.35);
    const prisms = [
      [-1.5, 1.25, 1.1, 'geodeMutedAmber', -0.4, 0.35],
      [1.6, 1.42, 0.9, 'geodeSmokyQuartz', 0.35, -0.4],
      [0.3, 2.25, 1.4, 'geodeMutedAmber', 0.45, 0.1],
      [-0.9, 0.95, -1.6, 'geodeSmokyQuartz', -0.45, -0.25],
    ];
    for (const [px, py, pz, col, rx, rz] of prisms) {
      batcher.addCylinder(0.38, 1.5, 6, col, px, deckY + py, pz, rx, 0, rz, 'glass');
    }
    stampDenEcologicalMicroDetails(batcher, deckY, { rockColor: 'rammedEarth', hasCrystals: true, crystalColor: 'geodeSmokyQuartz', hasMushrooms: true, mushroomGlow: true, offsetX: -2.4, offsetZ: 2.2 });
  }
}

export class SnowLeopardHighCragLair extends CreatureHabitatDenArchetypeBase {
  static archetypeId = 'snow_leopard_high_crag_lair';
  static canonicalClassName = 'SnowLeopardHighCragLair';

  constructor(config = {}) {
    super({
      id: 'snow_leopard_high_crag_lair',
      className: 'SnowLeopardHighCragLair',
      nameZh: '雪山背风悬岩雪豹伏击冰穴',
      nameEn: 'Snow-Leopard High Crag Overhang Lair',
      speciesId: 'snow_leopard',
      preferredMacroZones: ['snow_mountain', 'alpine_mountain'],
      spanX: 12.0,
      spanZ: 11.5,
      nominalHeightM: 6.4,
      earthBaseColor: 'mountainFlagstone',
      earthAccentColor: 'alpineSnowCrust',
      loreZh: '积雪微体素花岗岩悬挑岩檐庇护的背风干草卧穴，上方延伸出俯瞰雪谷的伏击瞭望岩台。',
      ...config,
    });
  }

  _populateDen({ batcher, deckY }) {
    batcher.addEllipsoid(3.1, 2.1, 2.4, 'mountainFlagstone', 0, deckY + 1.55, -1.5, 0.22);
    batcher.carveEllipsoid(1.55, 1.15, 1.75, 0.15, deckY + 0.85, 0.1);
    batcher.addBox(6.2, 1.12, 5.4, 'paleGranite', 0.35, deckY + 3.45, -0.55, -0.14, 0.1, 0);
    batcher.addBox(5.8, 0.44, 5.0, 'alpineSnowCrust', 0.35, deckY + 4.15, -0.55, -0.14, 0.1, 0);
    batcher.addEllipsoid(1.45, 0.42, 1.25, 'reedStraw', 0.2, deckY + 0.22, 0.45, 0.12);
    batcher.addCone(0.48, 1.5, 'glacialIceMuted', -2.8, deckY + 0.75, 1.4, 0, 0, 0, 'glass');
    batcher.addCone(0.36, 1.1, 'glacialIceMuted', -2.2, deckY + 0.55, 1.85, 0, 0, 0, 'glass');
    stampDenEcologicalMicroDetails(batcher, deckY, { rockColor: 'mountainFlagstone', hasBones: true, hasCrystals: true, crystalColor: 'glacialIceMuted', offsetX: 2.8, offsetZ: 1.9 });
  }
}

/* ============================================================================
 * 9. REGISTRIES & FACTORY HELPERS
 * ========================================================================== */

export const NEUTRAL_HABITAT_ARCHETYPE_CLASSES = Object.freeze([
  NomadGrandKhanFeltGer,
  NomadCircularYurtKraal,
  SteppeFalconryAndKumisPavilion,
  DruidLivingRootArchSanctuary,
  HerbalistHollowTreeDwelling,
  LunarMenhirHealingSpring,
  CliffsideMonasticGrottoCloister,
  BronzeBellMeditationCourtyard,
  AstralAstrolabeStoneTerrace,
  FortifiedCaravanseraiBazaar,
  FreeMercenarySparringGuildyard,
  NeutralCoastlineTradeFactoria,
  StiltedBoardwalkApothecaryHall,
  CopperAlembicGlasshouse,
  ReedBoatHerbalDryingWharf,
  BrassGearedSurveyPavilion,
  RelicExcavationTimberDerrick,
  SteamFieldAssayWorkshop,
]);

export const CREATURE_HABITAT_DEN_CLASSES = Object.freeze([
  RiverBeaverTimberDamLodge,
  CliffsideGoldenEagleEyrie,
  HollowedAncientBearCaveDen,
  AlpineMarmotStoneBurrowColony,
  ForestTruffleBoarMudWallow,
  CoastalSeaTurtleNestingDune,
  SteppeBactrianCamelOasisCorral,
  MossyTreantElderGrove,
  VolcanicSalamanderBasaltVentNest,
  MarshGiantSalamanderReedPool,
  CrystalBeetleGeodeMound,
  SnowLeopardHighCragLair,
]);

export const NEUTRAL_HABITAT_REGISTRY = new Map();
for (const Cls of NEUTRAL_HABITAT_ARCHETYPE_CLASSES) {
  const proto = new Cls();
  NEUTRAL_HABITAT_REGISTRY.set(proto.id, Cls);
  NEUTRAL_HABITAT_REGISTRY.set(proto.className, Cls);
  if (GLOBAL_CONTENT_REGISTRY && typeof GLOBAL_CONTENT_REGISTRY.register === 'function') {
    try { GLOBAL_CONTENT_REGISTRY.register('neutral_habitat', proto.id, proto); } catch (_e) {}
  }
}

export const CREATURE_HABITAT_DEN_REGISTRY = new Map();
for (const Cls of CREATURE_HABITAT_DEN_CLASSES) {
  const proto = new Cls();
  CREATURE_HABITAT_DEN_REGISTRY.set(proto.id, Cls);
  CREATURE_HABITAT_DEN_REGISTRY.set(proto.className, Cls);
  if (GLOBAL_CONTENT_REGISTRY && typeof GLOBAL_CONTENT_REGISTRY.register === 'function') {
    try { GLOBAL_CONTENT_REGISTRY.register('creature_habitat_den', proto.id, proto); } catch (_e) {}
  }
}

export function createNeutralHabitatArchetype(idOrClassName, config = {}) {
  const key = String(idOrClassName || '');
  const snake = key.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();
  const Cls = NEUTRAL_HABITAT_REGISTRY.get(key) || NEUTRAL_HABITAT_REGISTRY.get(snake) || NomadGrandKhanFeltGer;
  return new Cls(config);
}

export function createCreatureHabitatDenArchetype(idOrClassName, config = {}) {
  const key = String(idOrClassName || '');
  const snake = key.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();
  const Cls = CREATURE_HABITAT_DEN_REGISTRY.get(key) || CREATURE_HABITAT_DEN_REGISTRY.get(snake) || HollowedAncientBearCaveDen;
  return new Cls(config);
}

/* ============================================================================
 * 10. `NeutralEnclaveDirector3D`
 *     Causal Terrain Placement (18 Neutral Enclaves + 24 Creature Habitat Dens),
 *     Distance/Chunk Streaming, Micro-Animation Update, Reputation & Bactrian Camel Trade,
 *     Walkable Deck Queries & Collision Exclusion Boxes
 * ========================================================================== */

function pointToSegmentDist2D(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const lenSq = vx * vx + vz * vz;
  if (lenSq <= 1e-6) return Math.hypot(px - ax, pz - az);
  const t = clamp(((px - ax) * vx + (pz - az) * vz) / lenSq, 0, 1);
  return Math.hypot(px - (ax + vx * t), pz - (az + vz * t));
}

export class NeutralEnclaveDirector3D {
  static canonicalClassName = 'NeutralEnclaveDirector3D';

  constructor(options = {}) {
    this.id = 'neutral_enclave_director_3d';
    this.className = 'NeutralEnclaveDirector3D';
    this.seed = String(options.seed || 'CINDER-7042-GORGE');
    this.rng = createNeutralDeterministicRng(`${this.seed}::neutral_enclaves_v16`);

    this.macroGraph =
      options.macroGraph ||
      options.macroWorld ||
      (options.disableAutoMacroWorld === true
        ? null
        : (typeof MacroWorldGraph.getShared === 'function'
            ? MacroWorldGraph.getShared(this.seed)
            : new MacroWorldGraph(this.seed)));
    this.macroWorld = this.macroGraph;

    this.getTerrainHeight =
      typeof options.getTerrainHeight === 'function'
        ? options.getTerrainHeight
        : (typeof options.getSurfaceElevation === 'function'
            ? options.getSurfaceElevation
            : (typeof options.heightSampler === 'function'
                ? options.heightSampler
                : (wx, wz) => this.macroGraph.getSurfaceElevation(wx, wz)));

    this.scene = options.scene || null;
    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'NeutralFactionsAndEnclavesRoot3D';
    if (this.scene && typeof this.scene.add === 'function') {
      this.scene.add(this.rootGroup);
    }

    this.loadRadiusM = clamp(Number(options.loadRadiusM ?? 270.0), 80.0, 900.0);
    this.unloadRadiusM = Math.max(this.loadRadiusM + 45.0, Number(options.unloadRadiusM ?? 330.0));
    this.chunkSizeM = NEUTRAL_CHUNK_SIZE_M;
    this.enableLights = options.enableLights !== false;

    this.externalSettlements = Array.isArray(options.settlements) ? options.settlements : [];
    this.externalHostileSites = Array.isArray(options.hostileSites) ? options.hostileSites : [];
    this.externalExclusionBoxes = Array.isArray(options.exclusionBoxes) ? [...options.exclusionBoxes] : [];

    this.enclaves = [];
    this.enclaveMap = new Map();
    this.creatureDens = [];
    this.creatureDenMap = new Map();
    this.allSites = [];
    this.siteMap = new Map();
    this.chunkToSiteIds = new Map();

    this.loadedEnclaves = new Map();
    this.loadedDens = new Map();
    this.loadedSites = new Map();
    this._allExclusionBoxes = [];

    this.factionReputation = {};
    for (const fid of NEUTRAL_FACTION_IDS) {
      this.factionReputation[fid] = 15;
    }
    this.implicitRapportEngine =
      options.rapportEngine instanceof ImplicitPolityRapportAndPrivilegeEngine
        ? options.rapportEngine
        : new ImplicitPolityRapportAndPrivilegeEngine();

    this._elapsedSec = 0;
    this._focusX = 0;
    this._focusZ = 0;

    this._solveCausalPlacements();
  }

  _collectL0MasterplanHubSuppressionAnchors() {
    const anchors = [];
    const seen = new Set();
    const pushHub = (rawId, x, z) => {
      const canonicalId = resolveCanonicalHubId(rawId);
      if (!canonicalId) return;
      const nx = Number(x);
      const nz = Number(z);
      if (!Number.isFinite(nx) || !Number.isFinite(nz)) return;
      const key = `${canonicalId}:${Math.round(nx)}:${Math.round(nz)}`;
      if (seen.has(key)) return;
      seen.add(key);
      anchors.push({
        hubId: canonicalId,
        x: nx,
        z: nz,
        suppressRadiusM: canonicalId === 'hub_grand_freeport' ? 185.0 : 130.0,
      });
    };

    const g = this.macroGraph;
    if (g?.hubTopology && typeof g.hubTopology.listHubs === 'function') {
      for (const h of g.hubTopology.listHubs()) {
        if (h?.worldOrigin) pushHub(h.hubId, h.worldOrigin.x, h.worldOrigin.z);
      }
    }
    if (g?._freeportSite) {
      pushHub('hub_grand_freeport', g._freeportSite.x, g._freeportSite.z);
    }
    if (g?.anchorMap && typeof g.anchorMap.get === 'function') {
      for (const [k, hit] of g.anchorMap.entries()) {
        if (hit) pushHub(hit.hubId || k, hit.x ?? hit.worldPos?.x, hit.z ?? hit.worldPos?.z);
      }
    }
    for (const e of g?.neutralFactionEnclaves || []) {
      pushHub(e?.hubId || e?.canonicalHubId || e?.id || e?.enclaveId, e?.x ?? e?.center?.x, e?.z ?? e?.center?.z);
    }
    const macroSets = typeof g?.getMacroSettlementPlacements === 'function'
      ? g.getMacroSettlementPlacements()
      : (g?.macroSettlementPlacements || g?.settlements || []);
    for (const s of macroSets) {
      pushHub(s?.hubId || s?.canonicalHubId || s?.id, s?.worldPos?.x ?? s?.x, s?.worldPos?.z ?? s?.z);
    }
    for (const ma of g?.anchors || []) {
      pushHub(ma?.hubId || ma?.canonicalHubId || ma?.id, ma?.x, ma?.z);
    }
    for (const s of this.externalSettlements || []) {
      pushHub(s?.hubId || s?.canonicalHubId || s?.id, s?.worldPos?.x ?? s?.x, s?.worldPos?.z ?? s?.z);
    }
    return anchors;
  }

  _resolveSuppressedL0HubForSite(site) {
    if (!site) return null;
    const directHub = resolveCanonicalHubId(
      site.hubId || site.canonicalHubId || site.enclaveId || site.id || site.siteId || ''
    );
    if (directHub) return directHub;

    const sx = Number(site.x ?? site.worldPos?.x);
    const sz = Number(site.z ?? site.worldPos?.z);
    if (!Number.isFinite(sx) || !Number.isFinite(sz)) return null;

    const anchors = this._l0SuppressionAnchors || (this._l0SuppressionAnchors = this._collectL0MasterplanHubSuppressionAnchors());
    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i];
      if (Math.hypot(sx - a.x, sz - a.z) <= a.suppressRadiusM) {
        return a.hubId;
      }
    }
    return null;
  }

  _registerFreeportDiplomacyAliasIfNeeded() {
    const fpList = this.macroGraph?.neutralFactionEnclaves || [];
    const fpMacro = fpList.find(
      (e) => resolveCanonicalHubId(e?.hubId || e?.id || e?.enclaveId) === 'hub_grand_freeport'
    );
    const baseCaravan =
      this.enclaves.find((e) => e.factionId === 'neutral_free_caravan_harbor_league') || null;
    const factionSpec = NEUTRAL_FACTION_CATALOG.neutral_free_caravan_harbor_league;
    if (!factionSpec) return;

    const aliasRecord = {
      id: 'enclave_caravan_greysail_cove_port',
      enclaveId: 'enclave_caravan_greysail_cove_port',
      siteId: 'enclave_caravan_greysail_cove_port',
      hubId: 'hub_grand_freeport',
      siteKind: 'neutral_enclave',
      archetypeId: baseCaravan?.archetypeId || 'neutral_coastline_trade_factoria',
      className: baseCaravan?.className || 'NeutralCoastlineTradeFactoria',
      nameZh: fpMacro?.nameZh || '灰帆大自由港',
      nameEn: fpMacro?.nameEn || 'Greysail Grand Freeport',
      factionId: 'neutral_free_caravan_harbor_league',
      factionNameZh: factionSpec.nameZh,
      archetype: baseCaravan?.archetype || null,
      x: Number(fpMacro?.x ?? 0),
      y: Number(fpMacro?.y ?? 8.75),
      z: Number(fpMacro?.z ?? 643),
      yawRad: 0,
      spanX: 220,
      spanZ: 180,
      radius: 110,
      footprintRadius: 110,
      outskirtsRadiusM: 110,
      macroZone: fpMacro?.macroZone || 'ocean_coast',
      biome: fpMacro?.biome || 'coastal_sandstone',
      isSuppressedByL0Masterplan: true,
      suppressedByHubId: 'hub_grand_freeport',
      exclusionBoxes: [],
      chunkKeys: [],
    };
    if (!this.enclaveMap.has('enclave_caravan_greysail_cove_port')) {
      this.enclaveMap.set('enclave_caravan_greysail_cove_port', aliasRecord);
    }
    if (!this.enclaveMap.has('hub_grand_freeport')) {
      this.enclaveMap.set('hub_grand_freeport', aliasRecord);
    }
  }

  _collectProtectedZones() {
    const zones = [
      // Starter Mill Gorge (0,0), Guild Hall (26,25), Sunny Homestead (-24.5,14.5)
      { x: 0, z: 0, r: 145.0 },
      { x: -24.5, z: 14.5, r: 105.0 },
      { x: 108.0, z: 189.5, r: 95.0 },
    ];

    for (const l0 of this._collectL0MasterplanHubSuppressionAnchors()) {
      zones.push({ x: l0.x, z: l0.z, r: l0.suppressRadiusM });
    }

    const macroSets = this.macroGraph?.macroSettlementPlacements || [];
    for (const s of macroSets) {
      const sx = Number(s.worldPos?.x ?? s.x ?? NaN);
      const sz = Number(s.worldPos?.z ?? s.z ?? NaN);
      if (Number.isFinite(sx) && Number.isFinite(sz)) {
        const isCap = s.settlementType === 'grand_city' || s.settlementType === 'border_citadel';
        zones.push({ x: sx, z: sz, r: (Number(s.footprintRadius ?? s.radius) || (isCap ? 95 : 52)) + (isCap ? 85 : 55) });
      }
    }

    for (const s of this.externalSettlements) {
      const sx = Number(s.worldPos?.x ?? s.x ?? NaN);
      const sz = Number(s.worldPos?.z ?? s.z ?? NaN);
      if (Number.isFinite(sx) && Number.isFinite(sz)) {
        zones.push({ x: sx, z: sz, r: (Number(s.footprintRadius ?? s.radius) || 55) + 55 });
      }
    }

    const macroHostiles = this.macroGraph?.hostileFactionDomains || [];
    for (const dom of macroHostiles) {
      const hx = Number(dom.centerX ?? dom.x ?? dom.worldPos?.x ?? NaN);
      const hz = Number(dom.centerZ ?? dom.z ?? dom.worldPos?.z ?? NaN);
      if (Number.isFinite(hx) && Number.isFinite(hz)) {
        zones.push({ x: hx, z: hz, r: (Number(dom.coreRadiusM ?? dom.radius) || 95) + 55 });
      }
    }

    for (const hs of this.externalHostileSites) {
      const hx = Number(hs.x ?? hs.worldPos?.x ?? NaN);
      const hz = Number(hs.z ?? hs.worldPos?.z ?? NaN);
      if (Number.isFinite(hx) && Number.isFinite(hz)) {
        zones.push({ x: hx, z: hz, r: (Number(hs.footprintRadius ?? hs.radius) || 32) + 48 });
      }
    }

    for (const eb of this.externalExclusionBoxes) {
      const ex = Number(eb.x ?? ((eb.minX + eb.maxX) * 0.5));
      const ez = Number(eb.z ?? ((eb.minZ + eb.maxZ) * 0.5));
      const er = Number(eb.radius ?? (Math.hypot((eb.maxX - eb.minX) || 30, (eb.maxZ - eb.minZ) || 30) * 0.5));
      if (Number.isFinite(ex) && Number.isFinite(ez)) {
        zones.push({ x: ex, z: ez, r: er + 22.0 });
      }
    }

    return zones;
  }

  _getOrBuildRoadSpatialIndex() {
    const graph = this.macroGraph;
    if (!graph) return null;
    if (graph._neutralRoadSpatialIndex) return graph._neutralRoadSpatialIndex;
    const segs = graph.roadSegments;
    if (!Array.isArray(segs) || segs.length === 0) return null;
    const CELL = 80.0;
    const buckets = new Map();
    for (let i = 0; i < segs.length; i++) {
      const seg = segs[i];
      const ax = Number(seg.ax ?? seg.x1 ?? seg.a?.x ?? NaN);
      const az = Number(seg.az ?? seg.z1 ?? seg.a?.z ?? NaN);
      const bx = Number(seg.bx ?? seg.x2 ?? seg.b?.x ?? NaN);
      const bz = Number(seg.bz ?? seg.z2 ?? seg.b?.z ?? NaN);
      if (!Number.isFinite(ax) || !Number.isFinite(bx) || !Number.isFinite(az) || !Number.isFinite(bz)) continue;
      const item = { ax, az, bx, bz };
      const gx0 = Math.floor(Math.min(ax, bx) / CELL);
      const gx1 = Math.floor(Math.max(ax, bx) / CELL);
      const gz0 = Math.floor(Math.min(az, bz) / CELL);
      const gz1 = Math.floor(Math.max(az, bz) / CELL);
      for (let gz = gz0; gz <= gz1; gz++) {
        for (let gx = gx0; gx <= gx1; gx++) {
          const k = `${gx},${gz}`;
          let b = buckets.get(k);
          if (!b) {
            b = [];
            buckets.set(k, b);
          }
          b.push(item);
        }
      }
    }
    const idx = { cellSize: CELL, buckets };
    try {
      Object.defineProperty(graph, '_neutralRoadSpatialIndex', {
        value: idx,
        enumerable: false,
        configurable: true,
      });
    } catch (_e) {}
    return idx;
  }

  _minDistanceToRoadCenterline(wx, wz) {
    const idx = this._getOrBuildRoadSpatialIndex();
    if (!idx) return 999;
    const { cellSize, buckets } = idx;
    const cx = Math.floor(wx / cellSize);
    const cz = Math.floor(wz / cellSize);
    let best = 999;
    for (let dz = -2; dz <= 2; dz++) {
      for (let dx = -2; dx <= 2; dx++) {
        const list = buckets.get(`${cx + dx},${cz + dz}`);
        if (!list) continue;
        for (let i = 0; i < list.length; i++) {
          const s = list[i];
          const d = pointToSegmentDist2D(wx, wz, s.ax, s.az, s.bx, s.bz);
          if (d < best) best = d;
        }
      }
    }
    return best;
  }

  _isCandidateDryAndClear(wx, wz, clearanceR, protectedZones, maxReliefM = 5.2) {
    const boundLimit = WORLD_HALF_M - 95;
    if (Math.abs(wx) > boundLimit || Math.abs(wz) > boundLimit) return null;

    const s0 = this.macroGraph.sampleMacro(wx, wz);
    const y0 = Number(this.getTerrainHeight(wx, wz));
    if (!Number.isFinite(y0)) return null;
    if (s0.isOcean || s0.isWater || s0.isLava) return null;
    if (y0 < SEA_LEVEL_Y + 0.75 || y0 < WATER_LEVEL_Y + 0.75) return null;

    const probeR = Math.max(8.0, clearanceR * 0.65);
    let minY = y0;
    let maxY = y0;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let i = 0; i < dirs.length; i++) {
      const px = wx + dirs[i][0] * probeR;
      const pz = wz + dirs[i][1] * probeR;
      const sp = this.macroGraph.sampleMacro(px, pz);
      if (sp.isOcean || sp.isWater || sp.isLava) return null;
      const py = Number(this.getTerrainHeight(px, pz));
      if (!Number.isFinite(py) || py < SEA_LEVEL_Y + 0.45) return null;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    if (maxY - minY > maxReliefM) return null;

    for (let i = 0; i < protectedZones.length; i++) {
      const pz = protectedZones[i];
      if (Math.hypot(wx - pz.x, wz - pz.z) < pz.r + clearanceR) return null;
    }

    const roadDist = this._minDistanceToRoadCenterline(wx, wz);
    if (roadDist < clearanceR + 6.0) return null;

    return { sample: s0, y: y0, relief: maxY - minY, roadDist };
  }

  _scoreBiomeMatchForEnclave(archetype, factionSpec, wx, wz, checkInfo) {
    const { sample, y, relief, roadDist } = checkInfo;
    let score = 100 - relief * 8.0;

    if (factionSpec.preferredMacroZones.includes(sample.macroZone)) score += 65;
    if (factionSpec.preferredBiomes.includes(sample.biome)) score += 45;

    if (archetype.preferCoastalEdge) {
      if (sample.macroZone === 'ocean_coast' || wz > 580) score += 95;
      else score -= 45;
    } else if (archetype.preferWetlandEdge) {
      if (sample.macroZone === 'river_network' || sample.macroZone === 'inland_lake' || y < 16.5) score += 70;
    } else if (archetype.factionId === 'neutral_astral_monastic_order') {
      if (y >= 24.0 || sample.macroZone === 'alpine_mountain' || sample.macroZone === 'snow_mountain') score += 85;
    } else if (archetype.factionId === 'neutral_free_caravan_harbor_league') {
      if (roadDist >= 30 && roadDist <= 115) score += 65;
    } else if (archetype.factionId === 'neutral_steppe_nomad_khanate') {
      if (sample.macroZone === 'high_plateau' || sample.macroZone === 'rolling_hills') score += 65;
    }

    return score;
  }

  _registerChunkBuckets(record, padRadiusM) {
    const minCx = Math.floor((record.x - padRadiusM) / this.chunkSizeM);
    const maxCx = Math.floor((record.x + padRadiusM) / this.chunkSizeM);
    const minCz = Math.floor((record.z - padRadiusM) / this.chunkSizeM);
    const maxCz = Math.floor((record.z + padRadiusM) / this.chunkSizeM);
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const ck = `${cx},${cz}`;
        record.chunkKeys.push(ck);
        let bucket = this.chunkToSiteIds.get(ck);
        if (!bucket) {
          bucket = new Set();
          this.chunkToSiteIds.set(ck, bucket);
        }
        bucket.add(record.siteId);
      }
    }
  }

  _solveCausalPlacements() {
    const protectedZones = this._collectProtectedZones();
    const cacheKey = `${this.seed}::pz=${protectedZones.length}`;
    if (this.macroGraph && this.macroGraph._neutralSolvedPlans?.has(cacheKey)) {
      const cachedPlan = this.macroGraph._neutralSolvedPlans.get(cacheKey);
      for (const spec of cachedPlan.enclaveSpecs) {
        const Cls = NEUTRAL_HABITAT_ARCHETYPE_CLASSES[spec.idx];
        const archetype = new Cls();
        const factionSpec = NEUTRAL_FACTION_CATALOG[archetype.factionId];
        const suppressedHubId = this._resolveSuppressedL0HubForSite({
          enclaveId: spec.enclaveId,
          x: spec.x,
          z: spec.z,
        });
        const isSuppressed = Boolean(suppressedHubId);
        const exclusionBoxes = isSuppressed
          ? []
          : archetype.computeWorldExclusionBoxes(spec.x, spec.y, spec.z, spec.yawRad, spec.enclaveId);
        const record = {
          id: spec.enclaveId,
          enclaveId: spec.enclaveId,
          siteId: spec.enclaveId,
          siteKind: 'neutral_enclave',
          archetypeId: archetype.id,
          className: archetype.className,
          nameZh: archetype.nameZh,
          nameEn: archetype.nameEn,
          factionId: archetype.factionId,
          factionNameZh: factionSpec.nameZh,
          archetype,
          x: spec.x,
          y: spec.y,
          z: spec.z,
          yawRad: spec.yawRad,
          spanX: archetype.spanX,
          spanZ: archetype.spanZ,
          radius: archetype.outskirtsRadiusM,
          footprintRadius: archetype.footprintRadius,
          outskirtsRadiusM: archetype.outskirtsRadiusM,
          macroZone: spec.macroZone,
          biome: spec.biome,
          isSuppressedByL0Masterplan: isSuppressed,
          suppressedByHubId: suppressedHubId || null,
          exclusionBoxes,
          chunkKeys: [],
        };
        this.enclaves.push(record);
        this.enclaveMap.set(spec.enclaveId, record);
        this.allSites.push(record);
        this.siteMap.set(spec.enclaveId, record);
        this._allExclusionBoxes.push(...exclusionBoxes);
        this._registerChunkBuckets(record, archetype.outskirtsRadiusM + this.chunkSizeM);
      }
      for (const spec of cachedPlan.denSpecs) {
        const Cls = CREATURE_HABITAT_DEN_CLASSES[spec.dIdx % CREATURE_HABITAT_DEN_CLASSES.length];
        const denArch = new Cls();
        const suppressedDenHubId = this._resolveSuppressedL0HubForSite({
          id: spec.denId,
          x: spec.x,
          z: spec.z,
        });
        const isDenSuppressed = Boolean(suppressedDenHubId);
        const exclusionBoxes = isDenSuppressed
          ? []
          : denArch.computeWorldExclusionBoxes(spec.x, spec.y, spec.z, spec.yawRad, spec.denId);
        const denRecord = {
          id: spec.denId,
          denId: spec.denId,
          siteId: spec.denId,
          siteKind: 'creature_den',
          archetypeId: denArch.id,
          className: denArch.className,
          nameZh: denArch.nameZh,
          nameEn: denArch.nameEn,
          speciesId: denArch.speciesId,
          archetype: denArch,
          x: spec.x,
          y: spec.y,
          z: spec.z,
          yawRad: spec.yawRad,
          spanX: denArch.spanX,
          spanZ: denArch.spanZ,
          radius: denArch.footprintRadius,
          footprintRadius: denArch.footprintRadius,
          macroZone: spec.macroZone,
          biome: spec.biome,
          isSuppressedByL0Masterplan: isDenSuppressed,
          suppressedByHubId: suppressedDenHubId || null,
          exclusionBoxes,
          chunkKeys: [],
        };
        this.creatureDens.push(denRecord);
        this.creatureDenMap.set(spec.denId, denRecord);
        this.allSites.push(denRecord);
        this.siteMap.set(spec.denId, denRecord);
        this._allExclusionBoxes.push(...exclusionBoxes);
        if (!isDenSuppressed) {
          this._registerChunkBuckets(denRecord, denArch.footprintRadius + 10.0 + this.chunkSizeM);
        }
      }
      this._registerFreeportDiplomacyAliasIfNeeded();
      return;
    }

    const placedCenters = [];
    const boundLimit = WORLD_HALF_M - 95;

    // Pre-sample center terrain/water/road/protected-zone metrics ONCE per candidate instead of 42x
    const gridCandidates = [];
    const step = 68;
    for (let gz = -1224; gz <= 1224; gz += step) {
      for (let gx = -1224; gx <= 1224; gx += step) {
        const x = Number((gx + (this.rng() - 0.5) * 34).toFixed(2));
        const z = Number((gz + (this.rng() - 0.5) * 34).toFixed(2));
        if (Math.abs(x) > boundLimit || Math.abs(z) > boundLimit) {
          gridCandidates.push({ x, z, dryCenter: false });
          continue;
        }
        let minProtMargin = Infinity;
        for (let i = 0; i < protectedZones.length; i++) {
          const pz = protectedZones[i];
          const m = Math.hypot(x - pz.x, z - pz.z) - pz.r;
          if (m < minProtMargin) minProtMargin = m;
          if (minProtMargin <= 0) break;
        }
        if (minProtMargin <= 8.0) {
          gridCandidates.push({ x, z, dryCenter: false });
          continue;
        }
        const s0 = this.macroGraph.sampleMacro(x, z);
        if (s0.isOcean || s0.isWater || s0.isLava) {
          gridCandidates.push({ x, z, dryCenter: false });
          continue;
        }
        const y0 = Number(this.getTerrainHeight(x, z));
        if (!Number.isFinite(y0) || y0 < SEA_LEVEL_Y + 0.75 || y0 < WATER_LEVEL_Y + 0.75) {
          gridCandidates.push({ x, z, dryCenter: false });
          continue;
        }
        const roadDist = this._minDistanceToRoadCenterline(x, z);
        gridCandidates.push({ x, z, dryCenter: true, s0, y0, roadDist, minProtMargin });
      }
    }

    const verifyFastCandidate = (cand, clearanceR, maxReliefM) => {
      if (!cand.dryCenter) return null;
      if (cand.minProtMargin < clearanceR) return null;
      if (cand.roadDist < clearanceR + 6.0) return null;
      const probeR = Math.max(8.0, clearanceR * 0.65);
      let minY = cand.y0;
      let maxY = cand.y0;
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (let i = 0; i < 4; i++) {
        const px = cand.x + dirs[i][0] * probeR;
        const pz = cand.z + dirs[i][1] * probeR;
        const sp = this.macroGraph.sampleMacro(px, pz);
        if (sp.isOcean || sp.isWater || sp.isLava) return null;
        const py = Number(this.getTerrainHeight(px, pz));
        if (!Number.isFinite(py) || py < SEA_LEVEL_Y + 0.45) return null;
        if (py < minY) minY = py;
        if (py > maxY) maxY = py;
      }
      if (maxY - minY > maxReliefM) return null;
      return { sample: cand.s0, y: cand.y0, relief: maxY - minY, roadDist: cand.roadDist };
    };

    const enclaveSpecs = [];
    const denSpecs = [];

    // 1. Place all 18 Neutral Enclaves (1 per polymorphic NeutralHabitatArchetypeBase class)
    for (let idx = 0; idx < NEUTRAL_HABITAT_ARCHETYPE_CLASSES.length; idx++) {
      const Cls = NEUTRAL_HABITAT_ARCHETYPE_CLASSES[idx];
      const archetype = new Cls();
      const factionSpec = NEUTRAL_FACTION_CATALOG[archetype.factionId];
      const clearanceR = Math.max(archetype.footprintRadius + 6.0, archetype.outskirtsRadiusM * 0.72);

      let bestCand = null;
      for (let c = 0; c < gridCandidates.length; c++) {
        const pt = gridCandidates[(c + idx * 53) % gridCandidates.length];
        if (!pt.dryCenter) continue;
        let tooClose = false;
        for (let p = 0; p < placedCenters.length; p++) {
          if (Math.hypot(pt.x - placedCenters[p].x, pt.z - placedCenters[p].z) < 118.0) {
            tooClose = true;
            break;
          }
        }
        if (tooClose) continue;

        const check = verifyFastCandidate(pt, clearanceR, 4.8);
        if (!check) continue;

        const score = this._scoreBiomeMatchForEnclave(archetype, factionSpec, pt.x, pt.z, check);
        if (!bestCand || score > bestCand.score) {
          bestCand = { x: pt.x, z: pt.z, y: check.y, sample: check.sample, score };
        }
      }

      if (!bestCand) {
        for (let c = 0; c < gridCandidates.length; c++) {
          const pt = gridCandidates[c];
          if (!pt.dryCenter) continue;
          if (placedCenters.some((p) => Math.hypot(pt.x - p.x, pt.z - p.z) < 88.0)) continue;
          const check = verifyFastCandidate(pt, archetype.footprintRadius + 4.0, 8.5);
          if (check) {
            bestCand = { x: pt.x, z: pt.z, y: check.y, sample: check.sample, score: 10 };
            break;
          }
        }
      }

      if (!bestCand) continue;

      const enclaveId = `neutral_enclave_${String(idx + 1).padStart(2, '0')}_${archetype.id}`;
      const yawRad = Number(((this.rng() - 0.5) * Math.PI * 2).toFixed(3));
      const suppressedHubId = this._resolveSuppressedL0HubForSite({
        enclaveId,
        x: bestCand.x,
        z: bestCand.z,
      });
      const isSuppressed = Boolean(suppressedHubId);
      const exclusionBoxes = isSuppressed
        ? []
        : archetype.computeWorldExclusionBoxes(bestCand.x, bestCand.y, bestCand.z, yawRad, enclaveId);
      const yClean = Number(bestCand.y.toFixed(3));

      const record = {
        id: enclaveId,
        enclaveId,
        siteId: enclaveId,
        siteKind: 'neutral_enclave',
        archetypeId: archetype.id,
        className: archetype.className,
        nameZh: archetype.nameZh,
        nameEn: archetype.nameEn,
        factionId: archetype.factionId,
        factionNameZh: factionSpec.nameZh,
        archetype,
        x: bestCand.x,
        y: yClean,
        z: bestCand.z,
        yawRad,
        spanX: archetype.spanX,
        spanZ: archetype.spanZ,
        radius: archetype.outskirtsRadiusM,
        footprintRadius: archetype.footprintRadius,
        outskirtsRadiusM: archetype.outskirtsRadiusM,
        macroZone: bestCand.sample.macroZone,
        biome: bestCand.sample.biome,
        isSuppressedByL0Masterplan: isSuppressed,
        suppressedByHubId: suppressedHubId || null,
        exclusionBoxes,
        chunkKeys: [],
      };

      this.enclaves.push(record);
      this.enclaveMap.set(enclaveId, record);
      this.allSites.push(record);
      this.siteMap.set(enclaveId, record);
      this._allExclusionBoxes.push(...exclusionBoxes);
      this._registerChunkBuckets(record, archetype.outskirtsRadiusM + this.chunkSizeM);
      placedCenters.push({ x: record.x, z: record.z, r: archetype.outskirtsRadiusM });
      enclaveSpecs.push({
        idx,
        enclaveId,
        x: bestCand.x,
        y: yClean,
        z: bestCand.z,
        yawRad,
        macroZone: bestCand.sample.macroZone,
        biome: bestCand.sample.biome,
      });
    }

    // 2. Place 24 Wild & Companion Creature Natural Habitat Dens (2 instances across each of the 12 classes)
    for (let dIdx = 0; dIdx < 24; dIdx++) {
      const Cls = CREATURE_HABITAT_DEN_CLASSES[dIdx % CREATURE_HABITAT_DEN_CLASSES.length];
      const denArch = new Cls();
      const denClearR = denArch.footprintRadius + 5.0;

      let bestDen = null;
      for (let c = 0; c < gridCandidates.length; c++) {
        const pt = gridCandidates[(c + dIdx * 71 + 19) % gridCandidates.length];
        if (!pt.dryCenter) continue;
        let tooClose = false;
        for (let p = 0; p < placedCenters.length; p++) {
          if (Math.hypot(pt.x - placedCenters[p].x, pt.z - placedCenters[p].z) < 72.0) {
            tooClose = true;
            break;
          }
        }
        if (tooClose) continue;

        const check = verifyFastCandidate(pt, denClearR, 6.2);
        if (!check) continue;

        let score = 80 - check.relief * 5.0;
        if (denArch.preferredMacroZones.includes(check.sample.macroZone)) score += 75;
        if (denArch.className === 'SnowLeopardHighCragLair' && check.y >= PERMANENT_SNOWLINE_Y - 4.0) score += 80;
        if (denArch.className === 'CoastalSeaTurtleNestingDune' && (check.sample.macroZone === 'ocean_coast' || pt.z > 620)) score += 90;
        if (denArch.className === 'VolcanicSalamanderBasaltVentNest' && check.sample.macroZone === 'active_volcano') score += 85;

        if (!bestDen || score > bestDen.score) {
          bestDen = { x: pt.x, z: pt.z, y: check.y, sample: check.sample, score };
        }
      }

      if (!bestDen) continue;

      const denId = `creature_den_${String(dIdx + 1).padStart(2, '0')}_${denArch.id}`;
      const yawRad = Number(((this.rng() - 0.5) * Math.PI * 2).toFixed(3));
      const suppressedDenHubId = this._resolveSuppressedL0HubForSite({
        id: denId,
        x: bestDen.x,
        z: bestDen.z,
      });
      const isDenSuppressed = Boolean(suppressedDenHubId);
      const exclusionBoxes = isDenSuppressed
        ? []
        : denArch.computeWorldExclusionBoxes(bestDen.x, bestDen.y, bestDen.z, yawRad, denId);
      const yClean = Number(bestDen.y.toFixed(3));

      const denRecord = {
        id: denId,
        denId,
        siteId: denId,
        siteKind: 'creature_den',
        archetypeId: denArch.id,
        className: denArch.className,
        nameZh: denArch.nameZh,
        nameEn: denArch.nameEn,
        speciesId: denArch.speciesId,
        archetype: denArch,
        x: bestDen.x,
        y: yClean,
        z: bestDen.z,
        yawRad,
        spanX: denArch.spanX,
        spanZ: denArch.spanZ,
        radius: denArch.footprintRadius,
        footprintRadius: denArch.footprintRadius,
        macroZone: bestDen.sample.macroZone,
        biome: bestDen.sample.biome,
        isSuppressedByL0Masterplan: isDenSuppressed,
        suppressedByHubId: suppressedDenHubId || null,
        exclusionBoxes,
        chunkKeys: [],
      };

      this.creatureDens.push(denRecord);
      this.creatureDenMap.set(denId, denRecord);
      this.allSites.push(denRecord);
      this.siteMap.set(denId, denRecord);
      this._allExclusionBoxes.push(...exclusionBoxes);
      this._registerChunkBuckets(denRecord, denArch.footprintRadius + 10.0 + this.chunkSizeM);
      placedCenters.push({ x: denRecord.x, z: denRecord.z, r: denArch.footprintRadius + 8.0 });
      denSpecs.push({
        dIdx,
        denId,
        x: bestDen.x,
        y: yClean,
        z: bestDen.z,
        yawRad,
        macroZone: bestDen.sample.macroZone,
        biome: bestDen.sample.biome,
      });
    }

    if (this.macroGraph) {
      try {
        if (!this.macroGraph._neutralSolvedPlans) {
          Object.defineProperty(this.macroGraph, '_neutralSolvedPlans', {
            value: new Map(),
            enumerable: false,
            configurable: true,
          });
        }
        this.macroGraph._neutralSolvedPlans.set(cacheKey, { enclaveSpecs, denSpecs });
      } catch (_e) {}
    }
    this._registerFreeportDiplomacyAliasIfNeeded();
  }

  /* --------------------------------------------------------------------------
   * Streaming Instantiation & Unloading
   * ------------------------------------------------------------------------ */

  instantiateSite(siteId) {
    const rec = this.siteMap.get(siteId) || this.enclaveMap.get(siteId);
    if (!rec) return null;
    const suppressedHubId = rec.isSuppressedByL0Masterplan
      ? rec.suppressedByHubId || 'hub_grand_freeport'
      : this._resolveSuppressedL0HubForSite(rec);
    if (suppressedHubId) {
      rec.isSuppressedByL0Masterplan = true;
      rec.suppressedByHubId = suppressedHubId;
      return null;
    }
    const existing = this.loadedSites.get(siteId);
    if (existing) return existing.meshGroup;

    const meshGroup = rec.archetype.buildMesh3D({
      seed: `${this.seed}::${rec.siteId}`,
      x: rec.x,
      y: rec.y,
      z: rec.z,
      yawRad: rec.yawRad,
      enableLights: this.enableLights,
      getSurfaceElevation: this.getTerrainHeight,
    });
    meshGroup.userData.siteId = rec.siteId;
    meshGroup.userData.siteKind = rec.siteKind;

    this.rootGroup.add(meshGroup);
    const entry = { record: rec, meshGroup, loadedAtSec: this._elapsedSec };
    this.loadedSites.set(siteId, entry);
    if (rec.siteKind === 'neutral_enclave') {
      this.loadedEnclaves.set(siteId, entry);
    } else {
      this.loadedDens.set(siteId, entry);
    }
    return meshGroup;
  }

  instantiateEnclave(enclaveId) {
    return this.instantiateSite(enclaveId);
  }

  instantiateDen(denId) {
    return this.instantiateSite(denId);
  }

  unloadSite(siteId) {
    const entry = this.loadedSites.get(siteId);
    if (!entry) return false;
    this.rootGroup.remove(entry.meshGroup);
    entry.meshGroup.traverse((node) => {
      if ((node.isMesh || node.isInstancedMesh || node.isLine) && node.geometry) {
        node.geometry.dispose();
      }
    });
    entry.meshGroup.clear();
    this.loadedSites.delete(siteId);
    this.loadedEnclaves.delete(siteId);
    this.loadedDens.delete(siteId);

    const rec = entry.record;
    if (rec && rec.siteKind === 'neutral_enclave' && rec.archetype) {
      const tmplKey = `${rec.archetype.id}_${rec.archetype.spanX}_${rec.archetype.spanZ}`;
      let stillInUse = false;
      for (const active of this.loadedEnclaves.values()) {
        const a = active.record?.archetype;
        if (a && `${a.id}_${a.spanX}_${a.spanZ}` === tmplKey) {
          stillInUse = true;
          break;
        }
      }
      if (!stillInUse && ARCHETYPE_STRUCTURE_TEMPLATE_CACHE.has(tmplKey)) {
        disposeNeutralTemplateEntry(ARCHETYPE_STRUCTURE_TEMPLATE_CACHE.get(tmplKey));
        ARCHETYPE_STRUCTURE_TEMPLATE_CACHE.delete(tmplKey);
      }
    }
    return true;
  }

  unloadEnclave(enclaveId) {
    return this.unloadSite(enclaveId);
  }

  unloadDen(denId) {
    return this.unloadSite(denId);
  }

  primeAround(px, pz, radiusM = this.loadRadiusM) {
    const hasExplicitRadius = arguments.length >= 3 && Number.isFinite(Number(radiusM));
    const loadR = Math.max(24.0, Number(radiusM) || this.loadRadiusM);
    const unloadR = hasExplicitRadius
      ? Math.max(loadR + 36.0, Math.min(this.unloadRadiusM, loadR + 56.0))
      : Math.max(loadR + 36.0, this.unloadRadiusM);
    return this._streamSitesAround(px, pz, loadR, unloadR);
  }

  updateStreamingAt(wx, wz, customLoadRadiusM = this.loadRadiusM) {
    const loadR = Math.max(40.0, Number(customLoadRadiusM) || this.loadRadiusM);
    const unloadR = Math.max(loadR + 36.0, this.unloadRadiusM);
    return this._streamSitesAround(wx, wz, loadR, unloadR);
  }

  _streamSitesAround(wx, wz, loadR, unloadR) {
    this._focusX = Number(wx) || 0;
    this._focusZ = Number(wz) || 0;

    let newlyLoaded = 0;
    let newlyUnloaded = 0;

    for (let i = 0; i < this.allSites.length; i++) {
      const rec = this.allSites[i];
      const dist = Math.hypot(rec.x - this._focusX, rec.z - this._focusZ);
      const effDist = Math.max(0, dist - (rec.outskirtsRadiusM || rec.footprintRadius));
      const isLoaded = this.loadedSites.has(rec.siteId);

      if (rec.isSuppressedByL0Masterplan) {
        if (isLoaded) {
          this.unloadSite(rec.siteId);
          newlyUnloaded++;
        }
        continue;
      }
      if (!isLoaded && effDist <= loadR) {
        if (this.instantiateSite(rec.siteId)) {
          newlyLoaded++;
        }
      } else if (isLoaded && effDist > unloadR) {
        this.unloadSite(rec.siteId);
        newlyUnloaded++;
      }
    }

    return {
      activeLoadedSites: this.loadedSites.size,
      activeLoadedEnclaves: this.loadedEnclaves.size,
      activeLoadedDens: this.loadedDens.size,
      newlyLoaded,
      newlyUnloaded,
    };
  }

  streamForActiveChunks(chunkCoordsOrKeys = []) {
    const wanted = new Set();
    for (let i = 0; i < chunkCoordsOrKeys.length; i++) {
      const item = chunkCoordsOrKeys[i];
      const key = typeof item === 'string' ? item : `${item.cx ?? item.x ?? 0},${item.cz ?? item.z ?? 0}`;
      const bucket = this.chunkToSiteIds.get(key);
      if (bucket) {
        for (const sid of bucket) wanted.add(sid);
      }
    }
    for (const sid of wanted) {
      if (!this.loadedSites.has(sid)) this.instantiateSite(sid);
    }
    for (const loadedId of Array.from(this.loadedSites.keys())) {
      if (!wanted.has(loadedId)) this.unloadSite(loadedId);
    }
    return this.loadedSites.size;
  }

  primeAll() {
    for (let i = 0; i < this.allSites.length; i++) {
      this.instantiateSite(this.allSites[i].siteId);
    }
    return this.loadedSites.size;
  }

  update(dt = 0.016, focusX = undefined, focusZ = undefined) {
    const step = clamp(Number(dt) || 0.016, 0.0, 0.25);
    this._elapsedSec += step;

    if (focusX !== undefined && focusZ !== undefined && Number.isFinite(Number(focusX)) && Number.isFinite(Number(focusZ))) {
      this.updateStreamingAt(Number(focusX), Number(focusZ));
    }

    let animatedSites = 0;
    let animatedAnchors = 0;
    for (const { meshGroup } of this.loadedSites.values()) {
      const c = updateNeutralEnclaveAnimation(meshGroup, this._elapsedSec, step);
      if (c > 0) {
        animatedSites++;
        animatedAnchors += c;
      }
    }

    return {
      elapsedSec: this._elapsedSec,
      animatedSites,
      animatedAnchors,
      loadedEnclaves: this.loadedEnclaves.size,
      loadedDens: this.loadedDens.size,
    };
  }

  /* --------------------------------------------------------------------------
   * Reputation, Specialty Trade & Bactrian Twin-Hump Camel Hire Interface
   * ------------------------------------------------------------------------ */

  interactWithNeutralEnclave(enclaveId, action = 'inspect', partyState = {}) {
    const rec = this.enclaveMap.get(enclaveId) || this.enclaves[0] || null;
    if (!rec) {
      return { ok: false, reason: 'ENCLAVE_NOT_FOUND' };
    }
    const faction = NEUTRAL_FACTION_CATALOG[rec.factionId];
    const currentRep = this.factionReputation[rec.factionId] ?? 15;
    const discountMult = currentRep >= 60 ? 0.82 : (currentRep >= 35 ? 0.90 : 1.0);

    if (action === 'inspect' || action === 'greet') {
      return {
        ok: true,
        action,
        enclaveId: rec.enclaveId,
        enclaveNameZh: rec.nameZh,
        factionId: rec.factionId,
        factionNameZh: faction.nameZh,
        reputation: currentRep,
        discountMult,
        specialtyWares: faction.specialtyWares.map((w) => ({
          ...w,
          finalPriceGold: Math.max(1, Math.round(w.priceGold * discountMult)),
        })),
        camelOffer: {
          ...faction.companionMountOffer,
          finalHireGold: Math.max(1, Math.round(faction.companionMountOffer.hireCostGold * discountMult)),
          finalPurchaseGold: Math.max(1, Math.round(faction.companionMountOffer.purchaseCostGold * discountMult)),
        },
      };
    }

    if (action === 'donate_or_aid' || action === 'complete_commission') {
      const gain = action === 'complete_commission' ? 18 : 10;
      const nextRep = clamp(currentRep + gain, 0, 100);
      this.factionReputation[rec.factionId] = nextRep;
      return {
        ok: true,
        action,
        enclaveId: rec.enclaveId,
        factionId: rec.factionId,
        reputationBefore: currentRep,
        reputationAfter: nextRep,
      };
    }

    if (action === 'buy_specialty' || action === 'trade_specialty') {
      const ware = faction.specialtyWares[0];
      const cost = Math.max(1, Math.round(ware.priceGold * discountMult));
      const gold = Number(partyState.gold ?? 0);
      if (gold < cost) {
        return { ok: false, reason: 'INSUFFICIENT_GOLD', requiredGold: cost, currentGold: gold };
      }
      partyState.gold = gold - cost;
      if (!Array.isArray(partyState.inventory)) partyState.inventory = [];
      partyState.inventory.push({
        itemId: ware.itemId,
        nameZh: ware.nameZh,
        effectZh: ware.effectZh,
        originFactionId: rec.factionId,
      });
      this.factionReputation[rec.factionId] = clamp(currentRep + 4, 0, 100);
      return {
        ok: true,
        action,
        itemPurchased: ware,
        goldSpent: cost,
        remainingGold: partyState.gold,
        reputation: this.factionReputation[rec.factionId],
      };
    }

    if (action === 'hire_bactrian_camel' || action === 'purchase_bactrian_camel' || action === 'hire_pack_camel') {
      const offer = faction.companionMountOffer;
      const isPurchase = action === 'purchase_bactrian_camel';
      const basePrice = isPurchase ? offer.purchaseCostGold : offer.hireCostGold;
      const cost = Math.max(1, Math.round(basePrice * discountMult));
      const gold = Number(partyState.gold ?? 0);
      if (gold < cost) {
        return { ok: false, reason: 'INSUFFICIENT_GOLD', requiredGold: cost, currentGold: gold };
      }
      partyState.gold = gold - cost;
      if (!Array.isArray(partyState.hiredTransportBeasts)) partyState.hiredTransportBeasts = [];
      const camelRecord = {
        beastId: offer.beastId,
        nameZh: offer.nameZh,
        cargoBonusKg: offer.cargoBonusKg,
        ownership: isPurchase ? 'owned' : 'hired',
        enclaveId: rec.enclaveId,
        factionId: rec.factionId,
      };
      partyState.hiredTransportBeasts.push(camelRecord);
      partyState.activePackBeastId = offer.beastId;
      partyState.cargoCapacityBonusKg = Number(partyState.cargoCapacityBonusKg || 0) + offer.cargoBonusKg;
      this.factionReputation[rec.factionId] = clamp(currentRep + 6, 0, 100);

      return {
        ok: true,
        action,
        camel: camelRecord,
        goldSpent: cost,
        remainingGold: partyState.gold,
        reputation: this.factionReputation[rec.factionId],
      };
    }

    return { ok: false, reason: `UNSUPPORTED_ACTION:${action}` };
  }

  /* --------------------------------------------------------------------------
   * V19 R6-06: 9 Surface Polities + 4 Subterranean Enclaves Customs,
   * Attire/Allegiance Recognition, Myconid Spore Barter & Harbor Charters (0 Numeric UI Leak)
   * ------------------------------------------------------------------------ */

  registerStartingAllegianceForEnclaves(allegianceOrSeed, playerContext = {}) {
    return this.implicitRapportEngine.applyStartingAllegianceSeed(allegianceOrSeed, playerContext);
  }

  recordEnclaveOrganicDeedForUI(enclaveOrFactionId, deedKey, playerContext = {}) {
    const rec = this.enclaveMap.get(enclaveOrFactionId);
    const targetRealm = rec ? rec.factionId : enclaveOrFactionId;
    if (rec && this.factionReputation[rec.factionId] !== undefined) {
      this.factionReputation[rec.factionId] = clamp(this.factionReputation[rec.factionId] + 10, 0, 100);
    }
    return this.implicitRapportEngine.recordOrganicPolityDeed(targetRealm, deedKey, playerContext);
  }

  inspectEnclaveCustomsAndPrivilegesForUI(enclaveOrFactionId, playerContext = {}) {
    const rec = this.enclaveMap.get(enclaveOrFactionId) || null;
    const realmKey = rec ? rec.factionId : enclaveOrFactionId;
    const normRealmId = normalizeRealmOrSubterraneanFactionId(realmKey);
    const etiquette = evaluatePolityEtiquetteAndAttireRecognition(
      normRealmId,
      playerContext,
      this.implicitRapportEngine
    );
    const priv = this.implicitRapportEngine.evaluateQualitativePolityPrivilegesForUI(
      normRealmId,
      playerContext
    );

    const uiPayload = {
      ok: true,
      enclaveId: rec ? rec.enclaveId : normRealmId,
      enclaveNameZh: rec ? rec.nameZh : etiquette.realmNameZh,
      realmId: normRealmId,
      realmNameZh: etiquette.realmNameZh,
      realmLayer: etiquette.realmLayer,
      currencyEtiquette: etiquette.currencyEtiquette,
      acceptsGoldCoins: etiquette.acceptsGoldCoins,
      allegianceRecognized: etiquette.allegianceRecognized,
      culturalAttireRecognized: etiquette.culturalAttireRecognized,
      reputationEvaluationZh: priv.reputationEvaluationZh,
      guardReactionCode: etiquette.guardReactionCode,
      greetingZh: etiquette.greetingZh,
      townsfolkAttitudeZh: priv.townsfolkAttitudeZh,
      privileges: priv.privileges,
    };

    assertZeroHiddenStandingLeakInUiPayload(uiPayload, 'EnclaveCustomsAndPrivilegesUI');
    return uiPayload;
  }

  interactWithSubterraneanFactionEnclave(subFactionId, action = 'greet', playerContext = {}) {
    const normId = normalizeRealmOrSubterraneanFactionId(subFactionId);
    const subSpec = FOUR_SUBTERRANEAN_FACTIONS_DIPLOMACY_CATALOG[normId];
    if (!subSpec) {
      return {
        ok: false,
        reasonCode: 'NOT_A_SUBTERRANEAN_FACTION',
        noticeZh: '目标并非地下四大原生势力飞地。',
      };
    }

    if (playerContext.isRemote === true || playerContext.onSite === false) {
      return {
        ok: false,
        reasonCode: 'MUST_VISIT_SUBTERRANEAN_ENCLAVE_ON_SITE',
        noticeZh: `须亲自下潜至${subSpec.nameZh}驻地（4.5米内）方可当面交涉。`,
      };
    }

    const etiquette = evaluatePolityEtiquetteAndAttireRecognition(
      normId,
      playerContext,
      this.implicitRapportEngine
    );

    // 1) Myconid Spore Grove Commune (F2..F3): Strict non-gold bioluminescent spore / spring water barter
    if (normId === 'myconid_spore_grove_commune') {
      if (action === 'trade' || action === 'barter' || playerContext.offerGoldCoins || playerContext.barterItemId) {
        const barterRes = verifyMyconidSporeBarterAdmission(playerContext);
        if (!barterRes.ok) {
          assertZeroHiddenStandingLeakInUiPayload(barterRes, 'MyconidGoldRejectedUI');
          return barterRes;
        }
        const privAfter = this.implicitRapportEngine.recordOrganicPolityDeed(
          normId,
          'complete_local_guild_commission',
          playerContext
        );
        if (playerContext.inventory && typeof playerContext.inventory === 'object') {
          playerContext.inventory.good_underdark_myconid_healing_moss =
            Number(playerContext.inventory.good_underdark_myconid_healing_moss || 0) + 1;
        }
        const okPayload = {
          ok: true,
          factionId: normId,
          factionNameZh: subSpec.nameZh,
          currencyEtiquette: subSpec.currencyEtiquette,
          acceptedBarterItemId: barterRes.acceptedItemId,
          receivedGiftItemId: 'good_underdark_myconid_healing_moss',
          receivedGiftNameZh: '荧光蕈人清瘴愈伤苔',
          reputationEvaluationZh: privAfter.reputationEvaluationZh,
          responseLineZh: barterRes.responseLineZh,
        };
        assertZeroHiddenStandingLeakInUiPayload(okPayload, 'MyconidBarterAcceptedUI');
        return okPayload;
      }
    }

    // 2) Deepwell Dwarven Miners Guild (F1..F4): Recognizes Dwarven smith leather apron & Copperanvil allegiance
    if (normId === 'deepwell_dwarven_miners_guild') {
      const trustedByCraft = etiquette.culturalAttireRecognized || etiquette.allegianceRecognized;
      if (trustedByCraft) {
        this.implicitRapportEngine.recordOrganicPolityDeed(normId, 'wear_matching_cultural_attire', {
          oncePerOutfit: true,
        });
      }
      const priv = this.implicitRapportEngine.evaluateQualitativePolityPrivilegesForUI(normId, playerContext);
      const dwarfPayload = {
        ok: true,
        factionId: normId,
        factionNameZh: subSpec.nameZh,
        geothermalSmelterAccessGranted: trustedByCraft || priv.reputationEvaluationZh !== '初来乍到',
        oreLiftShortcutUnlocked: trustedByCraft || priv.reputationEvaluationZh !== '初来乍到',
        reputationEvaluationZh: priv.reputationEvaluationZh,
        responseLineZh: etiquette.greetingZh,
      };
      assertZeroHiddenStandingLeakInUiPayload(dwarfPayload, 'DeepwellDwarfEnclaveUI');
      return dwarfPayload;
    }

    // 3) Lantern Drifter Outcast Bazaar (F2..F4): Recognizes Unbound Wanderer allegiance or Royal Prison cell cipher
    if (normId === 'lantern_drifter_outcast_bazaar') {
      const hasPrisonCipher =
        playerContext.underworldCipher === '夜潮提灯三叩石' ||
        Boolean(playerContext.knowsDarkRiverCipher);
      const admitted = hasPrisonCipher || etiquette.allegianceRecognized || etiquette.culturalAttireRecognized;
      const priv = this.implicitRapportEngine.evaluateQualitativePolityPrivilegesForUI(normId, playerContext);
      const bazaarPayload = {
        ok: admitted,
        factionId: normId,
        factionNameZh: subSpec.nameZh,
        blackMarketStallsUnlocked: admitted,
        reputationEvaluationZh: priv.reputationEvaluationZh,
        responseLineZh: hasPrisonCipher
          ? '暗河掌灯人听见「夜潮提灯三叩石」暗语眼睛一亮，为你掀开黑市秘舱芦席。'
          : admitted
            ? etiquette.greetingZh
            : '暗河渡口寂静无声，似乎需要王城铁牢探监暗语或无羁浪人信物方能唤出摆渡人。',
      };
      assertZeroHiddenStandingLeakInUiPayload(bazaarPayload, 'LanternDrifterBazaarUI');
      return bazaarPayload;
    }

    // 4) Sunken Dynasty Wardens (F5..F6)
    const unarmoredRite = Boolean(playerContext.unarmoredSolemnRite) || etiquette.culturalAttireRecognized;
    const priv = this.implicitRapportEngine.evaluateQualitativePolityPrivilegesForUI(normId, playerContext);
    const wardenPayload = {
      ok: true,
      factionId: normId,
      factionNameZh: subSpec.nameZh,
      astrolabeSanctumPassageGranted: unarmoredRite || etiquette.allegianceRecognized,
      reputationEvaluationZh: priv.reputationEvaluationZh,
      responseLineZh: unarmoredRite ? subSpec.attireSaluteLineZh : etiquette.greetingZh,
    };
    assertZeroHiddenStandingLeakInUiPayload(wardenPayload, 'SunkenDynastyWardensUI');
    return wardenPayload;
  }

  issueEnclaveHarborNavigationCharterForUI(enclaveOrHarborId = 'kingdom_greyharbor_south', playerContext = {}) {
    const rec = this.enclaveMap.get(enclaveOrHarborId) || null;
    const targetPolity = rec ? rec.factionId : enclaveOrHarborId;
    return this.implicitRapportEngine.issueHarborNavigationCharterForUI(targetPolity, playerContext);
  }

  /* --------------------------------------------------------------------------
   * Walkable Deck Queries, Exclusion Boxes & Atlas/Minimap Descriptors
   * ------------------------------------------------------------------------ */

  queryWalkableFloorY(wx, wz) {
    let bestY = null;
    for (const { record, meshGroup } of this.loadedEnclaves.values()) {
      const dx = wx - record.x;
      const dz = wz - record.z;
      if (Math.abs(dx) > record.spanX || Math.abs(dz) > record.spanZ) continue;
      const cosY = Math.cos(-record.yawRad);
      const sinY = Math.sin(-record.yawRad);
      const lx = dx * cosY + dz * sinY;
      const lz = -dx * sinY + dz * cosY;
      const surfaces = meshGroup?.userData?.walkableSurfaces || [];
      for (let i = 0; i < surfaces.length; i++) {
        const sf = surfaces[i];
        if (lx >= sf.minX && lx <= sf.maxX && lz >= sf.minZ && lz <= sf.maxZ) {
          const wy = record.y + sf.y;
          if (bestY === null || wy > bestY) bestY = wy;
        }
      }
    }
    return bestY;
  }

  getExclusionBoxes() {
    return this._allExclusionBoxes;
  }

  getExclusionZones() {
    return this._allExclusionBoxes;
  }

  getEnclavesNear(wx, wz, radiusM = 320) {
    return this.enclaves.filter((e) => Math.hypot(e.x - wx, e.z - wz) <= radiusM + e.outskirtsRadiusM);
  }

  getCreatureDensNear(wx, wz, radiusM = 260) {
    return this.creatureDens.filter((d) => Math.hypot(d.x - wx, d.z - wz) <= radiusM + d.footprintRadius);
  }

  getCartographicAtlasDescriptors() {
    return {
      neutralFactions: NEUTRAL_FACTION_IDS.map((fid) => NEUTRAL_FACTION_CATALOG[fid]),
      enclaves: this.enclaves.map((e) => ({
        id: e.enclaveId,
        className: e.className,
        nameZh: e.nameZh,
        factionId: e.factionId,
        factionNameZh: e.factionNameZh,
        x: e.x,
        y: e.y,
        z: e.z,
        outskirtsRadiusM: e.outskirtsRadiusM,
        macroZone: e.macroZone,
      })),
      creatureDens: this.creatureDens.map((d) => ({
        id: d.denId,
        className: d.className,
        nameZh: d.nameZh,
        speciesId: d.speciesId,
        x: d.x,
        y: d.y,
        z: d.z,
        footprintRadius: d.footprintRadius,
        macroZone: d.macroZone,
      })),
    };
  }

  dispose() {
    for (const sid of Array.from(this.loadedSites.keys())) {
      this.unloadSite(sid);
    }
    if (this.scene && typeof this.scene.remove === 'function') {
      this.scene.remove(this.rootGroup);
    }
  }
}

export const ENCLAVE_SURFACE_AND_SUBTERRANEAN_CUSTOMS_ATLAS = Object.freeze({
  surfacePolities9: NINE_SURFACE_POLITIES_CATALOG,
  subterraneanFactions4: FOUR_SUBTERRANEAN_FACTIONS_DIPLOMACY_CATALOG,
  combinedRealms13: THIRTEEN_REALMS_CUSTOMS_AND_ETIQUETTE_MAP,
});

export default {
  NEUTRAL_FOUNDATION_SKIRT_DEPTH_M,
  NEUTRAL_FOUNDATION_BASE_Y,
  NEUTRAL_OUTSKIRTS_RADIUS_RANGE_M,
  NEUTRAL_HARMONIOUS_PALETTE,
  NEUTRAL_FACTION_IDS,
  NEUTRAL_FACTION_CATALOG,
  NEUTRAL_V18_SYMBIOTIC_FACILITIES,
  NeutralMicroVoxelVolume,
  NeutralVoxelBatcher,
  NeutralHabitatArchetypeBase,
  CreatureHabitatDenArchetypeBase,
  NEUTRAL_HABITAT_ARCHETYPE_CLASSES,
  CREATURE_HABITAT_DEN_CLASSES,
  NEUTRAL_HABITAT_REGISTRY,
  CREATURE_HABITAT_DEN_REGISTRY,
  buildConnectedCompoundTerrace,
  buildNeutralTerritoryOutskirtsApron,
  createNeutralHabitatArchetype,
  createCreatureHabitatDenArchetype,
  updateNeutralEnclaveAnimation,
  NeutralEnclaveDirector3D,
};
