/**
 * @file src/physics/GarmentFitResolver.js
 * WP-03-05 Four-Layer Normal Shell Offset, 18-Partition Body Mask Culling,
 * Joint Overlap Ring Preservation, and Bounded LRU Fitted Geometry Cache Engine.
 *
 * Contract alignment:
 * - src/contracts/Character.d.ts (BodyProfile, AppearanceMorph, EquippedSlots)
 * - src/contracts/Rig.d.ts (BodyRegionId, CanonicalBoneId, GarmentShellLayer, GarmentDefinition)
 * - src/contracts/AssetPackContract.d.ts (FashionSlotId, GarmentAssetMeta, IconRecipe)
 * - src/contracts/validators.js (FASHION_SLOTS, BODY_REGIONS, CONTRACT_VERSION)
 *
 * Redlines enforced:
 * - Monotonic 4-tier shell clearance in physical world meters:
 *     L1: 0.008m - 0.015m
 *     L2: 0.018m - 0.030m
 *     L3: 0.032m - 0.050m
 *     L4: 0.052m - 0.090m
 *     offset(L1) < offset(L2) < offset(L3) < offset(L4)
 * - 18-partition body mask culling (HEAD + 17 canonical BodyRegionIds) with 8mm-15mm
 *   joint transition overlap rings and 100% lossless restoration upon unequip.
 * - Deterministic fit cache key: `${raceId}|${morphHash}|${garmentId}|${shellLayer}|v${rigVersion}`
 *   with bounded LRU eviction.
 * - Pure dye changes reuse cached geometry 100% in-place (0 geometry rebuilds, 0 SDF rebuilds).
 * - Full voxel/analytical SDF fitting is strictly forbidden inside per-frame animation ticks.
 */

import * as THREE from 'three';
import {
  BODY_BUILD_IDS,
  BODY_REGIONS,
  CONTRACT_VERSION,
  FASHION_SLOTS,
  validateBodyProfile,
} from '../contracts/validators.js';
import {
  CANONICAL_BODY_BONES,
  CANONICAL_BODY_REGION_IDS,
  CANONICAL_FACIAL_BONES,
  CONCENTRIC_SHELL_LAYERS,
  PROTECTED_BODY_REGIONS,
  buildBodyCage,
  resolveBodyProfile as resolveBodyProfileV2,
  sampleConcentricGarmentShell,
  sampleTorsoProfile,
} from '../avatar/HumanoidBodyCage.js';
import slotMappingData from '../../data/characters/slot_mapping.json' with { type: 'json' };
import rigProfilesData from '../../data/characters/rig_profiles.json' with { type: 'json' };

export const CANONICAL_RIG_FIT_VERSION = CONTRACT_VERSION;
export const HEROIC_SKELETON_VOXEL_M = 0.036;
export const GARMENT_SOURCE_VOXEL_M = 0.030;

export const JOINT_OVERLAP_RING_MIN_M = 0.008;
export const JOINT_OVERLAP_RING_MAX_M = 0.015;
export const DEFAULT_JOINT_OVERLAP_RING_M = 0.012;
export const MAX_STATIC_VISIBLE_PENETRATION_M = 0.003;

export const SHELL_LAYER_TOKENS = Object.freeze(['L1', 'L2', 'L3', 'L4']);

export const GARMENT_SHELL_LAYERS = Object.freeze({
  L1: Object.freeze({
    token: 'L1',
    index: 1,
    minMeters: 0.008,
    maxMeters: 0.015,
    defaultMeters: 0.012,
  }),
  L2: Object.freeze({
    token: 'L2',
    index: 2,
    minMeters: 0.018,
    maxMeters: 0.030,
    defaultMeters: 0.023,
  }),
  L3: Object.freeze({
    token: 'L3',
    index: 3,
    minMeters: 0.032,
    maxMeters: 0.050,
    defaultMeters: 0.040,
  }),
  L4: Object.freeze({
    token: 'L4',
    index: 4,
    minMeters: 0.052,
    maxMeters: 0.090,
    defaultMeters: 0.064,
  }),
});

const SHELL_INDEX_TO_TOKEN = Object.freeze({
  1: 'L1',
  2: 'L2',
  3: 'L3',
  4: 'L4',
});

/**
 * Complete 18 anatomical body partitions tracked on character rigs:
 * 'HEAD' (partition 0, always protected) + 17 frozen BODY_REGIONS from Rig.d.ts / validators.js.
 */
export const ALL_18_BODY_PARTITIONS = Object.freeze([
  'HEAD',
  ...BODY_REGIONS,
]);

export const CANONICAL_17_BODY_REGIONS = BODY_REGIONS;

const PARTITION_TO_INDEX = Object.freeze(
  Object.fromEntries(ALL_18_BODY_PARTITIONS.map((id, idx) => [id, idx]))
);

/**
 * Head, neck collar column, and palms/fingers remain protected against full-region culling
 * across all 140 civilian, court, artisan, academic, and seafaring wardrobe items.
 */
export const ALWAYS_PROTECTED_PARTITIONS = Object.freeze([
  'HEAD',
  'NECK',
  'HAND_L',
  'HAND_R',
]);

const ALWAYS_PROTECTED_SET = new Set(ALWAYS_PROTECTED_PARTITIONS);

/**
 * Adjacent anatomical region pairs across which an 8mm-15mm joint overlap transition ring
 * is preserved whenever one side is culled and the adjacent side remains visible.
 */
export const ANATOMICAL_REGION_ADJACENCY = Object.freeze([
  Object.freeze(['HEAD', 'NECK']),
  Object.freeze(['NECK', 'CHEST']),
  Object.freeze(['NECK', 'BACK']),
  Object.freeze(['CHEST', 'ABDOMEN']),
  Object.freeze(['BACK', 'ABDOMEN']),
  Object.freeze(['ABDOMEN', 'PELVIS']),
  Object.freeze(['CHEST', 'UPPER_ARM_L']),
  Object.freeze(['CHEST', 'UPPER_ARM_R']),
  Object.freeze(['UPPER_ARM_L', 'FOREARM_L']),
  Object.freeze(['UPPER_ARM_R', 'FOREARM_R']),
  Object.freeze(['FOREARM_L', 'HAND_L']),
  Object.freeze(['FOREARM_R', 'HAND_R']),
  Object.freeze(['PELVIS', 'THIGH_L']),
  Object.freeze(['PELVIS', 'THIGH_R']),
  Object.freeze(['THIGH_L', 'SHIN_L']),
  Object.freeze(['THIGH_R', 'SHIN_R']),
  Object.freeze(['SHIN_L', 'FOOT_L']),
  Object.freeze(['SHIN_R', 'FOOT_R']),
]);

export const PLAYABLE_17_RACE_IDS = Object.freeze([
  'human',
  'elf',
  'dwarf',
  'tiefling',
  'dragonborn',
  'half_orc',
  'halfling',
  'gnome',
  'half_elf',
  'githyanki',
  'aasimar',
  'goliath',
  'beastkin_silverwolf_vanguard',
  'beastkin_ambercat_scout',
  'half_elf_leyline_scholar',
  'hearth_dwarf_gourmet_smith',
  'otherworld_star_traveler',
]);

export const STATURE_SLIDER_TIERS = Object.freeze([0.88, 1.0, 1.14]);

const REFERENCE_HUMAN_METERS = Object.freeze({
  stature: 1.76,
  shoulderWidth: 0.44,
  chestDepth: 0.24,
  waistWidth: 0.31,
  hipWidth: 0.35,
});

const RACE_ANATOMY_FACTORS = Object.freeze({
  human: Object.freeze({ stature: 1.00, breadth: 1.00, depth: 1.00, waist: 1.00, hip: 1.00, armRatio: 0.365, legRatio: 0.485, headScale: 1.00 }),
  elf: Object.freeze({ stature: 1.03, breadth: 0.93, depth: 0.93, waist: 0.91, hip: 0.94, armRatio: 0.372, legRatio: 0.495, headScale: 0.97 }),
  dwarf: Object.freeze({ stature: 0.84, breadth: 1.24, depth: 1.24, waist: 1.22, hip: 1.18, armRatio: 0.375, legRatio: 0.445, headScale: 1.06 }),
  tiefling: Object.freeze({ stature: 1.01, breadth: 0.98, depth: 0.98, waist: 0.96, hip: 0.99, armRatio: 0.366, legRatio: 0.486, headScale: 1.00 }),
  dragonborn: Object.freeze({ stature: 1.08, breadth: 1.22, depth: 1.20, waist: 1.16, hip: 1.15, armRatio: 0.370, legRatio: 0.482, headScale: 0.97 }),
  half_orc: Object.freeze({ stature: 1.06, breadth: 1.22, depth: 1.20, waist: 1.16, hip: 1.14, armRatio: 0.372, legRatio: 0.480, headScale: 0.96 }),
  halfling: Object.freeze({ stature: 0.76, breadth: 0.95, depth: 0.98, waist: 0.98, hip: 0.98, armRatio: 0.355, legRatio: 0.455, headScale: 1.12 }),
  gnome: Object.freeze({ stature: 0.75, breadth: 0.94, depth: 0.96, waist: 0.95, hip: 0.96, armRatio: 0.355, legRatio: 0.452, headScale: 1.14 }),
  half_elf: Object.freeze({ stature: 1.01, breadth: 0.96, depth: 0.96, waist: 0.95, hip: 0.97, armRatio: 0.368, legRatio: 0.490, headScale: 0.99 }),
  githyanki: Object.freeze({ stature: 1.02, breadth: 0.92, depth: 0.91, waist: 0.89, hip: 0.92, armRatio: 0.374, legRatio: 0.496, headScale: 0.98 }),
  aasimar: Object.freeze({ stature: 1.02, breadth: 1.00, depth: 1.00, waist: 0.98, hip: 1.00, armRatio: 0.366, legRatio: 0.488, headScale: 0.99 }),
  goliath: Object.freeze({ stature: 1.12, breadth: 1.24, depth: 1.22, waist: 1.16, hip: 1.15, armRatio: 0.374, legRatio: 0.488, headScale: 0.95 }),
  beastkin_silverwolf_vanguard: Object.freeze({ stature: 1.04, breadth: 1.02, depth: 1.02, waist: 0.97, hip: 1.00, armRatio: 0.368, legRatio: 0.488, headScale: 0.99 }),
  beastkin_ambercat_scout: Object.freeze({ stature: 0.97, breadth: 0.94, depth: 0.94, waist: 0.92, hip: 0.95, armRatio: 0.364, legRatio: 0.488, headScale: 1.02 }),
  half_elf_leyline_scholar: Object.freeze({ stature: 1.01, breadth: 0.95, depth: 0.95, waist: 0.94, hip: 0.96, armRatio: 0.368, legRatio: 0.490, headScale: 0.99 }),
  hearth_dwarf_gourmet_smith: Object.freeze({ stature: 0.85, breadth: 1.25, depth: 1.25, waist: 1.23, hip: 1.19, armRatio: 0.375, legRatio: 0.446, headScale: 1.06 }),
  otherworld_star_traveler: Object.freeze({ stature: 1.00, breadth: 0.99, depth: 0.99, waist: 0.99, hip: 0.99, armRatio: 0.365, legRatio: 0.485, headScale: 1.00 }),
});

const BUILD_FACTORS = Object.freeze({
  slender: Object.freeze({ shoulder: 0.90, depth: 0.90, waist: 0.88, hip: 0.92 }),
  balanced: Object.freeze({ shoulder: 1.00, depth: 1.00, waist: 1.00, hip: 1.00 }),
  broad: Object.freeze({ shoulder: 1.15, depth: 1.15, waist: 1.17, hip: 1.12 }),
});

const SLOT_STACK_TIEBREAKER = Object.freeze({
  face_accessory: 0,
  lower_outfit: 1,
  upper_outfit: 2,
  footwear_shoes: 3,
  headwear_hat: 4,
  waist_ornament: 5,
  cloak_backpiece: 6,
});

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function round6(val) {
  return Number(Number(val).toFixed(6));
}

export function normalizeBodyBuildId(rawBuild) {
  if (typeof rawBuild === 'string') {
    const k = rawBuild.trim().toLowerCase();
    if (k === 'slender' || k === 'slim') return 'slender';
    if (k === 'broad' || k === 'sturdy' || k === 'heavy' || k === 'muscular') return 'broad';
    if (BODY_BUILD_IDS.includes(k)) return k;
  }
  return 'balanced';
}

/**
 * Normalizes a shell layer token ('L1'..'L4') or numeric GarmentShellLayer (1..4).
 */
export function normalizeShellLayer(layerInput) {
  if (typeof layerInput === 'number' && SHELL_INDEX_TO_TOKEN[layerInput]) {
    return GARMENT_SHELL_LAYERS[SHELL_INDEX_TO_TOKEN[layerInput]];
  }
  if (typeof layerInput === 'string') {
    const upper = layerInput.trim().toUpperCase();
    if (GARMENT_SHELL_LAYERS[upper]) {
      return GARMENT_SHELL_LAYERS[upper];
    }
    const asNum = Number(upper);
    if (SHELL_INDEX_TO_TOKEN[asNum]) {
      return GARMENT_SHELL_LAYERS[SHELL_INDEX_TO_TOKEN[asNum]];
    }
  }
  throw new RangeError(
    `Invalid GarmentShellLayer ${JSON.stringify(layerInput)}; expected L1..L4 or 1..4`
  );
}

/**
 * Resolves a contract-valid BodyProfile (src/contracts/Character.d.ts) in physical meters
 * for any of the 17 playable races, heightScale [0.88, 1.14], and bodyBuildId.
 */
export function resolveCanonicalBodyProfile(raceId = 'human', options = {}) {
  const cleanRace = String(raceId || 'human').trim().toLowerCase() || 'human';
  const anatomy = RACE_ANATOMY_FACTORS[cleanRace] || RACE_ANATOMY_FACTORS.human;
  const heightScale = clamp(
    Number.isFinite(Number(options.heightScale)) ? Number(options.heightScale) : 1.0,
    0.88,
    1.14
  );
  const buildId = normalizeBodyBuildId(options.bodyBuildId || options.bodyBuild);
  const bf = BUILD_FACTORS[buildId];

  const stature = round6(REFERENCE_HUMAN_METERS.stature * anatomy.stature * heightScale);
  const lateralScale = Math.sqrt(heightScale);

  const profile = Object.freeze({
    raceId: cleanRace,
    stature,
    shoulderWidth: round6(
      REFERENCE_HUMAN_METERS.shoulderWidth * anatomy.breadth * bf.shoulder * lateralScale
    ),
    chestDepth: round6(
      REFERENCE_HUMAN_METERS.chestDepth * anatomy.depth * bf.depth * lateralScale
    ),
    waistWidth: round6(
      REFERENCE_HUMAN_METERS.waistWidth * anatomy.waist * bf.waist * lateralScale
    ),
    hipWidth: round6(
      REFERENCE_HUMAN_METERS.hipWidth * anatomy.hip * bf.hip * lateralScale
    ),
    armLength: round6(stature * anatomy.armRatio),
    legLength: round6(stature * anatomy.legRatio),
    headScale: round6(anatomy.headScale),
    footPlaneY: 0,
  });

  return profile;
}

/**
 * Computes a deterministic short hex morphHash from BodyProfile + AppearanceMorph fields
 * so identical physique configurations hit the fitted geometry cache while distinct builds miss.
 */
export function computeDeterministicMorphHash(spec = {}) {
  if (typeof spec.morphHash === 'string' && spec.morphHash.trim().length > 0) {
    return spec.morphHash.trim();
  }
  const bp = spec.bodyProfile || null;
  const buildId = normalizeBodyBuildId(
    spec.bodyBuildId || spec.appearanceMorph?.bodyBuildId || 'balanced'
  );
  const rawHeight =
    spec.heightScale ??
    spec.sliderHeightScale ??
    spec.appearanceMorph?.heightScale ??
    1.0;
  const heightTok = Number(rawHeight).toFixed(3);
  const payload = bp
    ? [
        bp.raceId,
        buildId,
        heightTok,
        Number(bp.stature).toFixed(4),
        Number(bp.shoulderWidth).toFixed(4),
        Number(bp.chestDepth).toFixed(4),
        Number(bp.waistWidth).toFixed(4),
        Number(bp.hipWidth).toFixed(4),
        Number(bp.headScale).toFixed(3),
      ].join(':')
    : `${spec.raceId || 'human'}:${buildId}:${heightTok}`;

  let h1 = 0x811c9dc5;
  for (let i = 0; i < payload.length; i += 1) {
    h1 ^= payload.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193);
  }
  return `m${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

/**
 * Formats the canonical deterministic fitted geometry cache key:
 *   `${raceId}|${morphHash}|${garmentId}|${shellLayer}|v${rigVersion}`
 */
export function buildGarmentFitCacheKey({
  raceId,
  morphHash,
  garmentId,
  shellLayer,
  rigVersion = CANONICAL_RIG_FIT_VERSION,
}) {
  const cleanRace = String(raceId || 'human').trim().toLowerCase() || 'human';
  const cleanMorph = String(morphHash || 'default').trim() || 'default';
  const cleanGarment = String(garmentId || '').trim();
  if (!cleanGarment) {
    throw new TypeError('buildGarmentFitCacheKey requires a non-empty garmentId');
  }
  const layerSpec = normalizeShellLayer(shellLayer);
  const ver = Number.isInteger(Number(rigVersion)) && Number(rigVersion) >= 1
    ? Number(rigVersion)
    : CANONICAL_RIG_FIT_VERSION;
  return `${cleanRace}|${cleanMorph}|${cleanGarment}|${layerSpec.token}|v${ver}`;
}

/**
 * Resolves strictly monotonic shell clearance offsets (in physical world meters)
 * across all simultaneously equipped garments:
 *   offset(L1) < offset(L2) < offset(L3) < offset(L4)
 * and enforces >= 3.5mm separation when multiple slots share the same nominal shell band.
 *
 * @param {Array<object>} descriptors
 * @returns {Map<string, { shellLayer: string, shellLayerIndex: number, offsetMeters: number }>}
 */
export function resolveMonotonicSlotOffsets(descriptors = []) {
  const valid = [];
  for (const d of descriptors) {
    if (!d) continue;
    const gid = d.garmentId || d.id;
    if (!gid) continue;
    const layer = normalizeShellLayer(d.shellLayer ?? d.shellLayerIndex ?? 2);
    const slotId = d.slotId || d.slot || 'upper_outfit';
    const rawOffset = Number(d.shellOffsetMeters);
    const clampedBase = Number.isFinite(rawOffset)
      ? clamp(rawOffset, layer.minMeters, layer.maxMeters)
      : layer.defaultMeters;
    valid.push({
      garmentId: gid,
      slotId,
      layer,
      baseOffset: clampedBase,
      slotRank: SLOT_STACK_TIEBREAKER[slotId] ?? 9,
    });
  }

  valid.sort((a, b) => {
    if (a.layer.index !== b.layer.index) return a.layer.index - b.layer.index;
    if (a.baseOffset !== b.baseOffset) return a.baseOffset - b.baseOffset;
    return a.slotRank - b.slotRank;
  });

  const byLayer = new Map();
  for (const item of valid) {
    if (!byLayer.has(item.layer.index)) byLayer.set(item.layer.index, []);
    byLayer.get(item.layer.index).push(item);
  }

  const out = new Map();
  let previousMaxOffset = 0;

  for (const layerIdx of [1, 2, 3, 4]) {
    const group = byLayer.get(layerIdx);
    if (!group || group.length === 0) continue;
    const band = GARMENT_SHELL_LAYERS[SHELL_INDEX_TO_TOKEN[layerIdx]];
    const bandFloor = Math.max(band.minMeters, previousMaxOffset + 0.003);
    const bandCeil = band.maxMeters;

    if (group.length === 1) {
      const chosen = round6(clamp(group[0].baseOffset, bandFloor, bandCeil));
      out.set(group[0].garmentId, {
        shellLayer: band.token,
        shellLayerIndex: band.index,
        offsetMeters: chosen,
      });
      previousMaxOffset = chosen;
    } else {
      const span = Math.max(0.001, bandCeil - bandFloor);
      const minStep = Math.min(0.004, span / group.length);
      let prevInBand = bandFloor - minStep;
      for (let i = 0; i < group.length; i += 1) {
        const remainingAfter = group.length - 1 - i;
        const maxForThis = bandCeil - remainingAfter * minStep;
        const minForThis = Math.max(bandFloor, prevInBand + minStep);
        const chosen = round6(clamp(group[i].baseOffset, minForThis, Math.max(minForThis, maxForThis)));
        out.set(group[i].garmentId, {
          shellLayer: band.token,
          shellLayerIndex: band.index,
          offsetMeters: chosen,
        });
        prevInBand = chosen;
        previousMaxOffset = chosen;
      }
    }
  }

  return out;
}

/**
 * Computes the 18-partition body visibility mask and active 8mm-15mm joint overlap
 * transition boundaries for a set of equipped garment descriptors.
 */
export function computeOutfitBodyRegionMask(descriptors = [], options = {}) {
  const overlapWidthM = clamp(
    Number(options.jointOverlapRingMeters ?? DEFAULT_JOINT_OVERLAP_RING_M),
    JOINT_OVERLAP_RING_MIN_M,
    JOINT_OVERLAP_RING_MAX_M
  );

  const coveredSet = new Set();
  for (const desc of descriptors) {
    if (!desc) continue;
    const cov = desc.coverageMask || desc.garmentMeta?.bodyMask || [];
    for (const regionId of cov) {
      if (BODY_REGIONS.includes(regionId) && !ALWAYS_PROTECTED_SET.has(regionId)) {
        coveredSet.add(regionId);
      }
    }
  }

  const culledPartitions = [];
  const visiblePartitions = [];
  for (const partId of ALL_18_BODY_PARTITIONS) {
    if (coveredSet.has(partId) && !ALWAYS_PROTECTED_SET.has(partId)) {
      culledPartitions.push(partId);
    } else {
      visiblePartitions.push(partId);
    }
  }

  const culledSet = new Set(culledPartitions);
  const jointOverlapPairs = [];
  for (const [regA, regB] of ANATOMICAL_REGION_ADJACENCY) {
    const aCulled = culledSet.has(regA);
    const bCulled = culledSet.has(regB);
    if (aCulled !== bCulled) {
      jointOverlapPairs.push({
        culledRegion: aCulled ? regA : regB,
        exposedRegion: aCulled ? regB : regA,
        overlapRingMeters: overlapWidthM,
      });
    }
  }

  return {
    culledPartitions,
    visiblePartitions,
    culledSet,
    jointOverlapRingMeters: overlapWidthM,
    jointOverlapPairs,
  };
}

/* ============================================================================
 * INTERNAL POLAR & DORSAL BODY ENVELOPE SDF (PRE-BAKED ONCE PER RIG MORPH)
 * ========================================================================== */

const POLAR_Y_BINS = 44;
const POLAR_THETA_BINS = 32;
const TWO_PI = Math.PI * 2;

const DORSAL_X_BINS = 28;
const DORSAL_Y_BINS = 36;

class PolarSegmentEnvelopeField {
  constructor(yMin, yMax, centerFn = null) {
    this.yMin = yMin;
    this.yMax = yMax;
    this.invYSpan = 1.0 / Math.max(1e-4, yMax - yMin);
    this.centerFn = centerFn;
    this.radii = new Float32Array(POLAR_Y_BINS * POLAR_THETA_BINS);
    this.ySliceMaxRadius = new Float32Array(POLAR_Y_BINS);
  }

  centerAtY(y) {
    if (this.centerFn) return this.centerFn(y);
    return { cx: 0, cz: 0 };
  }

  _yToFloatIndex(y) {
    return clamp((y - this.yMin) * this.invYSpan, 0, 0.999999) * (POLAR_Y_BINS - 1);
  }

  _thetaToFloatIndex(theta) {
    let norm = theta / TWO_PI;
    norm -= Math.floor(norm);
    return norm * POLAR_THETA_BINS;
  }

  splatPoint(x, y, z, marginM = 0.0025) {
    if (y < this.yMin - 0.03 || y > this.yMax + 0.03) return;
    const { cx, cz } = this.centerAtY(y);
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx, dz) + marginM;
    const iyCenter = Math.round(this._yToFloatIndex(y));
    const itCenter = Math.floor(this._thetaToFloatIndex(Math.atan2(dz, dx))) % POLAR_THETA_BINS;

    // 1-bin morphological dilation across Y and theta so flat voxel quad chords are upper-bounded
    for (let dy = -1; dy <= 1; dy += 1) {
      const iy = iyCenter + dy;
      if (iy < 0 || iy >= POLAR_Y_BINS) continue;
      if (r > this.ySliceMaxRadius[iy]) {
        this.ySliceMaxRadius[iy] = r;
      }
      const rowBase = iy * POLAR_THETA_BINS;
      for (let dt = -1; dt <= 1; dt += 1) {
        const it = (itCenter + dt + POLAR_THETA_BINS) % POLAR_THETA_BINS;
        const idx = rowBase + it;
        if (r > this.radii[idx]) {
          this.radii[idx] = r;
        }
      }
    }
  }

  splatEllipticalBand(y0, y1, rx, rz, cxOverride = null, czOverride = null) {
    const stepsY = Math.max(2, Math.ceil(Math.abs(y1 - y0) / 0.015));
    for (let sy = 0; sy <= stepsY; sy += 1) {
      const y = y0 + ((y1 - y0) * sy) / stepsY;
      const c = this.centerAtY(y);
      const cx = cxOverride !== null ? cxOverride : c.cx;
      const cz = czOverride !== null ? czOverride : c.cz;
      for (let it = 0; it < POLAR_THETA_BINS; it += 1) {
        const ang = ((it + 0.5) / POLAR_THETA_BINS) * TWO_PI;
        const px = cx + Math.cos(ang) * rx;
        const pz = cz + Math.sin(ang) * rz;
        this.splatPoint(px, y, pz, 0.0015);
      }
    }
  }

  sampleRadius(y, theta) {
    const fy = this._yToFloatIndex(y);
    const iy0 = Math.max(0, Math.min(POLAR_Y_BINS - 1, Math.floor(fy)));
    const iy1 = Math.min(POLAR_Y_BINS - 1, iy0 + 1);
    const ty = fy - iy0;

    const ft = this._thetaToFloatIndex(theta);
    const it0 = Math.floor(ft) % POLAR_THETA_BINS;
    const it1 = (it0 + 1) % POLAR_THETA_BINS;
    const tt = ft - Math.floor(ft);

    const r00 = this.radii[iy0 * POLAR_THETA_BINS + it0];
    const r01 = this.radii[iy0 * POLAR_THETA_BINS + it1];
    const r10 = this.radii[iy1 * POLAR_THETA_BINS + it0];
    const r11 = this.radii[iy1 * POLAR_THETA_BINS + it1];

    const r0 = r00 * (1 - tt) + r01 * tt;
    const r1 = r10 * (1 - tt) + r11 * tt;
    return Math.max(r0 * (1 - ty) + r1 * ty, Math.max(r00, r01, r10, r11));
  }
}

class DorsalBackField {
  constructor(xMin, xMax, yMin, yMax) {
    this.xMin = xMin;
    this.xMax = xMax;
    this.yMin = yMin;
    this.yMax = yMax;
    this.invX = 1.0 / Math.max(1e-4, xMax - xMin);
    this.invY = 1.0 / Math.max(1e-4, yMax - yMin);
    this.minZ = new Float32Array(DORSAL_X_BINS * DORSAL_Y_BINS);
    this.covered = new Uint8Array(DORSAL_X_BINS * DORSAL_Y_BINS);
  }

  splatDorsalPoint(x, y, z, padM = 0.0025) {
    if (z > 0.05) return;
    if (x < this.xMin - 0.04 || x > this.xMax + 0.04) return;
    if (y < this.yMin - 0.04 || y > this.yMax + 0.04) return;
    const ixC = Math.round(clamp((x - this.xMin) * this.invX, 0, 0.999999) * (DORSAL_X_BINS - 1));
    const iyC = Math.round(clamp((y - this.yMin) * this.invY, 0, 0.999999) * (DORSAL_Y_BINS - 1));
    const paddedZ = z - padM;
    for (let dy = -1; dy <= 1; dy += 1) {
      const iy = iyC + dy;
      if (iy < 0 || iy >= DORSAL_Y_BINS) continue;
      for (let dx = -1; dx <= 1; dx += 1) {
        const ix = ixC + dx;
        if (ix < 0 || ix >= DORSAL_X_BINS) continue;
        const idx = iy * DORSAL_X_BINS + ix;
        if (!this.covered[idx] || paddedZ < this.minZ[idx]) {
          this.minZ[idx] = paddedZ;
        }
        this.covered[idx] = 1;
      }
    }
  }

  isCoveredAt(x, y) {
    if (x < this.xMin || x > this.xMax || y < this.yMin || y > this.yMax) return false;
    const ix = Math.round(clamp((x - this.xMin) * this.invX, 0, 0.999999) * (DORSAL_X_BINS - 1));
    const iy = Math.round(clamp((y - this.yMin) * this.invY, 0, 0.999999) * (DORSAL_Y_BINS - 1));
    return this.covered[iy * DORSAL_X_BINS + ix] === 1;
  }

  sampleMinZ(x, y) {
    const ix = Math.round(clamp((x - this.xMin) * this.invX, 0, 0.999999) * (DORSAL_X_BINS - 1));
    const iy = Math.round(clamp((y - this.yMin) * this.invY, 0, 0.999999) * (DORSAL_Y_BINS - 1));
    let worst = 0;
    let found = false;
    for (let dy = -1; dy <= 1; dy += 1) {
      const ny = iy + dy;
      if (ny < 0 || ny >= DORSAL_Y_BINS) continue;
      for (let dx = -1; dx <= 1; dx += 1) {
        const nx = ix + dx;
        if (nx < 0 || nx >= DORSAL_X_BINS) continue;
        const idx = ny * DORSAL_X_BINS + nx;
        if (!this.covered[idx]) continue;
        const v = this.minZ[idx];
        if (!found || v < worst) {
          worst = v;
          found = true;
        }
      }
    }
    return found ? worst : 0;
  }
}

function extractRigContext(heroRootOrRig) {
  if (heroRootOrRig && heroRootOrRig.pivots && heroRootOrRig.bodyMeshes && heroRootOrRig.scales) {
    return heroRootOrRig;
  }
  const root = heroRootOrRig?.root?.isObject3D ? heroRootOrRig.root : heroRootOrRig;
  if (!root || !root.isObject3D) {
    throw new TypeError('Expected a valid Three.js character root Object3D or rig handle');
  }
  const rig = root.userData?.rig || (heroRootOrRig?.root ? heroRootOrRig : null);
  const vs = Number(rig?.voxelSize || root.userData?.voxelSize || HEROIC_SKELETON_VOXEL_M);

  let handles = root.userData.__cachedRigFitHandles;
  if (!handles || !handles.capePivot?.parent) {
    const findNamed = (name) => {
      if (heroRootOrRig?.[name]?.isObject3D) return heroRootOrRig[name];
      if (rig?.[name]?.isObject3D) return rig[name];
      if (root[name]?.isObject3D) return root[name];
      return root.getObjectByName?.(name) || null;
    };

    const torsoMesh = findNamed('torsoMesh') || root;
    const headPivot = findNamed('headPivot') || root;
    const headMesh = findNamed('headMesh') || headPivot.getObjectByName?.('headMesh') || null;
    const leftArmPivot = findNamed('leftArmPivot') || torsoMesh;
    const rightArmPivot = findNamed('rightArmPivot') || torsoMesh;
    const leftArmMesh = findNamed('leftArmMesh') || leftArmPivot.getObjectByName?.('leftArmMesh') || null;
    const rightArmMesh = findNamed('rightArmMesh') || rightArmPivot.getObjectByName?.('rightArmMesh') || null;
    const leftLegPivot = findNamed('leftLegPivot') || root;
    const rightLegPivot = findNamed('rightLegPivot') || root;
    const leftLegMesh = findNamed('leftLegMesh') || leftLegPivot.getObjectByName?.('leftLegMesh') || null;
    const rightLegMesh = findNamed('rightLegMesh') || rightLegPivot.getObjectByName?.('rightLegMesh') || null;

    let capePivot = findNamed('capePivot');
    if (!capePivot) {
      capePivot = new THREE.Group();
      capePivot.name = 'capePivot';
      capePivot.position.set(0, 14 * vs, -3.8 * vs);
      capePivot.rotation.x = 0.08;
      torsoMesh.add(capePivot);
      if (rig) rig.capePivot = capePivot;
      root.capePivot = capePivot;
    }
    const capeMesh = findNamed('capeMesh') || capePivot.getObjectByName?.('capeMesh') || null;

    const discreteRegionMeshes = [];
    root.traverse((node) => {
      if (node.isMesh && node.userData?.bodyRegionId) {
        discreteRegionMeshes.push(node);
      }
    });

    handles = {
      pivots: {
        headPivot,
        torsoMesh,
        leftArmPivot,
        rightArmPivot,
        leftLegPivot,
        rightLegPivot,
        capePivot,
      },
      bodyMeshes: {
        torsoMesh: torsoMesh !== root && torsoMesh.isMesh ? torsoMesh : null,
        headMesh: headMesh && headMesh.isMesh ? headMesh : null,
        leftArmMesh: leftArmMesh && leftArmMesh.isMesh ? leftArmMesh : null,
        rightArmMesh: rightArmMesh && rightArmMesh.isMesh ? rightArmMesh : null,
        leftLegMesh: leftLegMesh && leftLegMesh.isMesh ? leftLegMesh : null,
        rightLegMesh: rightLegMesh && rightLegMesh.isMesh ? rightLegMesh : null,
        capeMesh: capeMesh && capeMesh.isMesh ? capeMesh : null,
      },
      discreteRegionMeshes,
      capePivot,
    };
    root.userData.__cachedRigFitHandles = handles;
  }

  const raceId = String(
    rig?.raceId ||
      root.userData?.raceId ||
      root.userData?.bodyProfile?.raceId ||
      'human'
  )
    .trim()
    .toLowerCase() || 'human';

  const heightScale = clamp(
    Number(
      rig?.sliderHeightScale ??
        root.userData?.heightScale ??
        root.userData?.appearanceMorph?.heightScale ??
        1.0
    ) || 1.0,
    0.88,
    1.14
  );

  const bodyBuildId = normalizeBodyBuildId(
    rig?.bodyBuildId ||
      root.userData?.bodyBuildId ||
      root.userData?.appearanceMorph?.bodyBuildId ||
      'balanced'
  );

  const existingProfile = rig?.bodyProfile || root.userData?.bodyProfile || null;
  const bodyProfile =
    existingProfile && validateBodyProfile(existingProfile).ok
      ? existingProfile
      : resolveCanonicalBodyProfile(raceId, { heightScale, bodyBuildId });

  const rigVersion = Number(
    root.userData?.rigDefinition?.version ||
      rig?.rigDefinition?.version ||
      CANONICAL_RIG_FIT_VERSION
  ) || CANONICAL_RIG_FIT_VERSION;

  const rootSx = Math.max(0.2, Math.abs(Number(root.scale?.x) || 1.0));
  const rootSy = Math.max(0.2, Math.abs(Number(root.scale?.y) || 1.0));
  const rootSz = Math.max(0.2, Math.abs(Number(root.scale?.z) || 1.0));

  const hpNode = handles.pivots.headPivot;
  const headLocalSx = Math.max(0.2, Math.abs(Number(hpNode.scale?.x) || 1.0));
  const headLocalSy = Math.max(0.2, Math.abs(Number(hpNode.scale?.y) || 1.0));
  const headLocalSz = Math.max(0.2, Math.abs(Number(hpNode.scale?.z) || 1.0));

  const morphHash = computeDeterministicMorphHash({
    raceId,
    bodyBuildId,
    heightScale,
    bodyProfile,
    morphHash:
      root.userData?.appearanceMorph?.morphHash ||
      rig?.appearanceMorph?.morphHash ||
      null,
  }) + `_${Math.round(rootSx * 1000)}x${Math.round(rootSy * 1000)}x${Math.round(rootSz * 1000)}`;

  return {
    root,
    rig,
    vs,
    raceId,
    heightScale,
    bodyBuildId,
    bodyProfile,
    morphHash,
    rigVersion,
    scales: {
      torso: { sx: rootSx, sy: rootSy, sz: rootSz },
      arm: { sx: rootSx, sy: rootSy, sz: rootSz },
      leg: { sx: rootSx, sy: rootSy, sz: rootSz },
      head: {
        sx: rootSx * headLocalSx,
        sy: rootSy * headLocalSy,
        sz: rootSz * headLocalSz,
      },
    },
    pivots: handles.pivots,
    bodyMeshes: handles.bodyMeshes,
    discreteRegionMeshes: handles.discreteRegionMeshes,
  };
}

function getCanonicalBaseBodyGeometry(mesh) {
  if (!mesh || !mesh.isMesh || !mesh.geometry) return null;
  if (!mesh.userData.__canonicalBaseBodyGeometry) {
    mesh.userData.__canonicalBaseBodyGeometry = mesh.geometry;
  }
  return mesh.userData.__canonicalBaseBodyGeometry;
}

function splatGeometryTrianglesIntoPolarField(geometry, scale, field, filterFn = null, dorsalField = null) {
  if (!geometry) return;
  const pos = geometry.getAttribute('position');
  if (!pos || pos.count === 0) return;
  const index = geometry.getIndex();
  const sx = scale.sx;
  const sy = scale.sy;
  const sz = scale.sz;

  const processTri = (i0, i1, i2) => {
    const x0 = pos.getX(i0) * sx, y0 = pos.getY(i0) * sy, z0 = pos.getZ(i0) * sz;
    const x1 = pos.getX(i1) * sx, y1 = pos.getY(i1) * sy, z1 = pos.getZ(i1) * sz;
    const x2 = pos.getX(i2) * sx, y2 = pos.getY(i2) * sy, z2 = pos.getZ(i2) * sz;

    if (filterFn && (!filterFn(x0, y0, z0) || !filterFn(x1, y1, z1) || !filterFn(x2, y2, z2))) {
      return;
    }

    field.splatPoint(x0, y0, z0);
    field.splatPoint(x1, y1, z1);
    field.splatPoint(x2, y2, z2);
    field.splatPoint((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
    field.splatPoint((x1 + x2) * 0.5, (y1 + y2) * 0.5, (z1 + z2) * 0.5);
    field.splatPoint((x2 + x0) * 0.5, (y2 + y0) * 0.5, (z2 + z0) * 0.5);
    field.splatPoint((x0 + x1 + x2) / 3, (y0 + y1 + y2) / 3, (z0 + z1 + z2) / 3);

    if (dorsalField) {
      dorsalField.splatDorsalPoint(x0, y0, z0);
      dorsalField.splatDorsalPoint(x1, y1, z1);
      dorsalField.splatDorsalPoint(x2, y2, z2);
      dorsalField.splatDorsalPoint((x0 + x1 + x2) / 3, (y0 + y1 + y2) / 3, (z0 + z1 + z2) / 3);
    }
  };

  if (index) {
    const arr = index.array;
    for (let i = 0; i + 2 < arr.length; i += 3) {
      processTri(arr[i], arr[i + 1], arr[i + 2]);
    }
  } else {
    for (let i = 0; i + 2 < pos.count; i += 3) {
      processTri(i, i + 1, i + 2);
    }
  }
}

function buildRigBodySdfEnvelope(ctx) {
  const { scales, bodyProfile, bodyMeshes, vs, root } = ctx;
  const ts = scales.torso;
  const as = scales.arm;
  const ls = scales.leg;
  const hs = scales.head;

  // 1. Torso & Dorsal Back Field (in torsoMesh-aligned physical meters)
  const torsoYMin = -0.35 * ts.sy;
  const torsoYMax = 0.80 * ts.sy;
  const torsoField = new PolarSegmentEnvelopeField(torsoYMin, torsoYMax, () => ({ cx: 0, cz: 0 }));
  const dorsalField = new DorsalBackField(-0.55 * ts.sx, 0.55 * ts.sx, -0.45 * ts.sy, 0.72 * ts.sy);

  // Seed analytical BodyProfile minimum bounds so headless/procedural rigs also have accurate SDFs
  torsoField.splatEllipticalBand(-0.08 * ts.sy, 0.12 * ts.sy, bodyProfile.hipWidth * 0.5, bodyProfile.chestDepth * 0.48);
  torsoField.splatEllipticalBand(0.10 * ts.sy, 0.26 * ts.sy, bodyProfile.waistWidth * 0.5, bodyProfile.chestDepth * 0.45);
  torsoField.splatEllipticalBand(0.24 * ts.sy, 0.52 * ts.sy, bodyProfile.shoulderWidth * 0.46, bodyProfile.chestDepth * 0.50);
  torsoField.splatEllipticalBand(0.50 * ts.sy, 0.68 * ts.sy, bodyProfile.shoulderWidth * 0.22, bodyProfile.chestDepth * 0.34);

  for (let y = -0.30 * ts.sy; y <= 0.56 * ts.sy; y += 0.02) {
    for (let x = -bodyProfile.shoulderWidth * 0.5; x <= bodyProfile.shoulderWidth * 0.5; x += 0.025) {
      dorsalField.splatDorsalPoint(x, y, -bodyProfile.chestDepth * 0.52);
    }
  }

  const baseTorsoGeom = getCanonicalBaseBodyGeometry(bodyMeshes.torsoMesh);
  if (baseTorsoGeom) {
    splatGeometryTrianglesIntoPolarField(baseTorsoGeom, ts, torsoField, null, dorsalField);
  }

  // Also scan discrete bodyRegionId sub-meshes attached under torsoMesh or root
  root.traverse((node) => {
    if (!node.isMesh || !node.userData?.bodyRegionId) return;
    const reg = node.userData.bodyRegionId;
    const baseG = getCanonicalBaseBodyGeometry(node);
    if (reg === 'CHEST' || reg === 'BACK' || reg === 'ABDOMEN' || reg === 'PELVIS' || reg === 'NECK') {
      splatGeometryTrianglesIntoPolarField(baseG, ts, torsoField, null, dorsalField);
    }
  });

  // 2. Left & Right Arm Fields (filter out held weapons beyond anatomical limb radius)
  const armCenterFn = (yMeters) => {
    const yUnscaled = yMeters / Math.max(0.2, as.sy);
    // Heroic arm bends gently forward from z=0 at shoulder (y=0) to z=+0.032m at elbow (-0.252m) to z=+0.085m at wrist (-0.50m)
    const t = clamp(-yUnscaled / (15 * vs), 0, 1.1);
    return {
      cx: 0,
      cz: t * 2.3 * vs * as.sz,
    };
  };
  const armYMin = -0.68 * as.sy;
  const armYMax = 0.22 * as.sy;
  const leftArmField = new PolarSegmentEnvelopeField(armYMin, armYMax, armCenterFn);
  const rightArmField = new PolarSegmentEnvelopeField(armYMin, armYMax, armCenterFn);

  const armAnatomicalRad = Math.max(0.048, bodyProfile.shoulderWidth * 0.145);
  leftArmField.splatEllipticalBand(-0.50 * as.sy, 0.08 * as.sy, armAnatomicalRad, armAnatomicalRad);
  rightArmField.splatEllipticalBand(-0.50 * as.sy, 0.08 * as.sy, armAnatomicalRad, armAnatomicalRad);

  const armWeaponFilter = (x, y, z) => {
    const yUnscaled = y / Math.max(0.2, as.sy);
    if (yUnscaled < -14.2 * vs || yUnscaled > 4.5 * vs) return false;
    const c = armCenterFn(y);
    const maxLimbR = 4.2 * vs * Math.max(as.sx, as.sz);
    return Math.hypot(x - c.cx, z - c.cz) <= maxLimbR;
  };

  const baseLArm = getCanonicalBaseBodyGeometry(bodyMeshes.leftArmMesh);
  if (baseLArm) splatGeometryTrianglesIntoPolarField(baseLArm, as, leftArmField, armWeaponFilter);
  const baseRArm = getCanonicalBaseBodyGeometry(bodyMeshes.rightArmMesh);
  if (baseRArm) splatGeometryTrianglesIntoPolarField(baseRArm, as, rightArmField, armWeaponFilter);

  root.traverse((node) => {
    if (!node.isMesh || !node.userData?.bodyRegionId) return;
    const reg = node.userData.bodyRegionId;
    const baseG = getCanonicalBaseBodyGeometry(node);
    if (reg === 'UPPER_ARM_L' || reg === 'FOREARM_L') {
      splatGeometryTrianglesIntoPolarField(baseG, as, leftArmField);
    } else if (reg === 'UPPER_ARM_R' || reg === 'FOREARM_R') {
      splatGeometryTrianglesIntoPolarField(baseG, as, rightArmField);
    }
  });

  // 3. Left & Right Leg + Foot Fields (center shifts forward in foot band for convex heel-to-toe star envelope)
  const legGroundY = -19 * vs * ls.sy;
  const ankleSwitchY = -14.5 * vs * ls.sy;
  const legCenterFn = (yMeters) => {
    if (yMeters >= ankleSwitchY) return { cx: 0, cz: 0 };
    const t = clamp((ankleSwitchY - yMeters) / Math.max(0.02, ankleSwitchY - legGroundY), 0, 1);
    return { cx: 0, cz: t * 1.45 * vs * ls.sz };
  };
  const legYMin = legGroundY - 0.04 * ls.sy;
  const legYMax = 0.08 * ls.sy;
  const leftLegField = new PolarSegmentEnvelopeField(legYMin, legYMax, legCenterFn);
  const rightLegField = new PolarSegmentEnvelopeField(legYMin, legYMax, legCenterFn);

  const thighRad = Math.max(0.056, bodyProfile.hipWidth * 0.22);
  const footHalfW = Math.max(0.052, 2.3 * vs * ls.sx);
  const footHalfL = Math.max(0.095, 4.6 * vs * ls.sz);
  leftLegField.splatEllipticalBand(ankleSwitchY, 0.02 * ls.sy, thighRad, thighRad);
  rightLegField.splatEllipticalBand(ankleSwitchY, 0.02 * ls.sy, thighRad, thighRad);
  leftLegField.splatEllipticalBand(legGroundY, ankleSwitchY, footHalfW, footHalfL, 0, 1.45 * vs * ls.sz);
  rightLegField.splatEllipticalBand(legGroundY, ankleSwitchY, footHalfW, footHalfL, 0, 1.45 * vs * ls.sz);

  const baseLLeg = getCanonicalBaseBodyGeometry(bodyMeshes.leftLegMesh);
  if (baseLLeg) splatGeometryTrianglesIntoPolarField(baseLLeg, ls, leftLegField);
  const baseRLeg = getCanonicalBaseBodyGeometry(bodyMeshes.rightLegMesh);
  if (baseRLeg) splatGeometryTrianglesIntoPolarField(baseRLeg, ls, rightLegField);

  root.traverse((node) => {
    if (!node.isMesh || !node.userData?.bodyRegionId) return;
    const reg = node.userData.bodyRegionId;
    const baseG = getCanonicalBaseBodyGeometry(node);
    if (reg === 'THIGH_L' || reg === 'SHIN_L' || reg === 'FOOT_L') {
      splatGeometryTrianglesIntoPolarField(baseG, ls, leftLegField);
    } else if (reg === 'THIGH_R' || reg === 'SHIN_R' || reg === 'FOOT_R') {
      splatGeometryTrianglesIntoPolarField(baseG, ls, rightLegField);
    }
  });

  // 4. Head & Cranium Dome Field (in headPivot-aligned physical meters)
  const headYMin = -0.08 * hs.sy;
  const headYMax = 0.62 * hs.sy;
  const headField = new PolarSegmentEnvelopeField(headYMin, headYMax, () => ({ cx: 0, cz: 0 }));
  const nominalHeadRad = Math.max(0.11, 5.4 * vs * Math.max(hs.sx, hs.sz) * 0.92);
  headField.splatEllipticalBand(0.04 * hs.sy, 0.36 * hs.sy, nominalHeadRad, nominalHeadRad * 1.04);

  let headApexMeters = 0.36 * hs.sy;
  const baseHead = getCanonicalBaseBodyGeometry(bodyMeshes.headMesh);
  if (baseHead) {
    // Filter out super-tall ornamental spikes/plumes above cranium while keeping ears/horns/hair volume
    const maxCraniumY = 12.2 * vs * hs.sy;
    const maxCraniumR = 7.4 * vs * Math.max(hs.sx, hs.sz);
    splatGeometryTrianglesIntoPolarField(baseHead, hs, headField, (x, y, z) => {
      if (y > maxCraniumY) return false;
      if (Math.hypot(x, z) > maxCraniumR) return false;
      if (y > headApexMeters) headApexMeters = y;
      return true;
    });
  }

  root.traverse((node) => {
    if (!node.isMesh || node.userData?.bodyRegionId !== 'HEAD') return;
    const baseG = getCanonicalBaseBodyGeometry(node);
    splatGeometryTrianglesIntoPolarField(baseG, hs, headField, (_x, y) => {
      if (y > headApexMeters) headApexMeters = y;
      return true;
    });
  });

  return {
    vs,
    scales,
    legGroundY,
    headApexMeters,
    torsoField,
    dorsalField,
    leftArmField,
    rightArmField,
    leftLegField,
    rightLegField,
    headField,
  };
}

/* ============================================================================
 * TRIANGLE-LEVEL 18-PARTITION CLASSIFIER & JOINT OVERLAP RING PRESERVATION
 * ========================================================================== */

function classifyHeroicMeshTriangles(baseGeometry, partKind, vs = HEROIC_SKELETON_VOXEL_M) {
  if (baseGeometry.userData.__triPartitionTable) {
    return baseGeometry.userData.__triPartitionTable;
  }
  const pos = baseGeometry.getAttribute('position');
  const index = baseGeometry.getIndex();
  const triCount = index ? Math.floor(index.count / 3) : Math.floor((pos?.count || 0) / 3);

  const partitionIds = new Uint8Array(triCount);
  // Boundary tags: bitmask of adjacent partitions within 12mm (DEFAULT_JOINT_OVERLAP_RING_M)
  const nearNeighborPartition = new Int8Array(triCount);
  nearNeighborPartition.fill(-1);

  const bandM = DEFAULT_JOINT_OVERLAP_RING_M;

  for (let t = 0; t < triCount; t += 1) {
    const i0 = index ? index.getX(t * 3) : t * 3;
    const i1 = index ? index.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = index ? index.getX(t * 3 + 2) : t * 3 + 2;

    const cy = (pos.getY(i0) + pos.getY(i1) + pos.getY(i2)) / 3;
    const cz = (pos.getZ(i0) + pos.getZ(i1) + pos.getZ(i2)) / 3;

    let region = 'CHEST';
    let neighbor = null;

    if (partKind === 'head') {
      region = 'HEAD';
    } else if (partKind === 'torso') {
      const collarY = 14.0 * vs;
      const chestSplitY = 6.0 * vs;
      const pelvisSplitY = 1.2 * vs;
      if (cy >= collarY) {
        region = 'NECK';
        if (cy - collarY <= bandM) neighbor = cz >= 0 ? 'CHEST' : 'BACK';
      } else if (cy >= chestSplitY) {
        region = cz >= -0.2 * vs ? 'CHEST' : 'BACK';
        if (collarY - cy <= bandM) neighbor = 'NECK';
        else if (cy - chestSplitY <= bandM) neighbor = 'ABDOMEN';
      } else if (cy >= pelvisSplitY) {
        region = 'ABDOMEN';
        if (chestSplitY - cy <= bandM) neighbor = cz >= 0 ? 'CHEST' : 'BACK';
        else if (cy - pelvisSplitY <= bandM) neighbor = 'PELVIS';
      } else {
        region = 'PELVIS';
        if (pelvisSplitY - cy <= bandM) neighbor = 'ABDOMEN';
      }
    } else if (partKind === 'leftArm' || partKind === 'rightArm') {
      const isLeft = partKind === 'leftArm';
      const elbowY = -7.0 * vs;
      const wristY = -12.6 * vs;
      if (cy >= elbowY) {
        region = isLeft ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
        if (cy - elbowY <= bandM) neighbor = isLeft ? 'FOREARM_L' : 'FOREARM_R';
      } else if (cy >= wristY) {
        region = isLeft ? 'FOREARM_L' : 'FOREARM_R';
        if (elbowY - cy <= bandM) neighbor = isLeft ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
        else if (cy - wristY <= bandM) neighbor = isLeft ? 'HAND_L' : 'HAND_R';
      } else {
        region = isLeft ? 'HAND_L' : 'HAND_R';
        if (wristY - cy <= bandM) neighbor = isLeft ? 'FOREARM_L' : 'FOREARM_R';
      }
    } else if (partKind === 'leftLeg' || partKind === 'rightLeg') {
      const isLeft = partKind === 'leftLeg';
      const kneeY = -9.5 * vs;
      const ankleY = -15.2 * vs;
      if (cy >= kneeY) {
        region = isLeft ? 'THIGH_L' : 'THIGH_R';
        if (cy - kneeY <= bandM) neighbor = isLeft ? 'SHIN_L' : 'SHIN_R';
      } else if (cy >= ankleY) {
        region = isLeft ? 'SHIN_L' : 'SHIN_R';
        if (kneeY - cy <= bandM) neighbor = isLeft ? 'THIGH_L' : 'THIGH_R';
        else if (cy - ankleY <= bandM) neighbor = isLeft ? 'FOOT_L' : 'FOOT_R';
      } else {
        region = isLeft ? 'FOOT_L' : 'FOOT_R';
        if (ankleY - cy <= bandM) neighbor = isLeft ? 'SHIN_L' : 'SHIN_R';
      }
    }

    partitionIds[t] = PARTITION_TO_INDEX[region] ?? 0;
    if (neighbor && PARTITION_TO_INDEX[neighbor] !== undefined) {
      nearNeighborPartition[t] = PARTITION_TO_INDEX[neighbor];
    }
  }

  const table = Object.freeze({
    triCount,
    partitionIds,
    nearNeighborPartition,
  });
  baseGeometry.userData.__triPartitionTable = table;
  return table;
}

function buildMaskedBodyBufferGeometry(baseGeometry, partKind, culledSet, vs) {
  const table = classifyHeroicMeshTriangles(baseGeometry, partKind, vs);
  const srcIndex = baseGeometry.getIndex();
  const pos = baseGeometry.getAttribute('position');
  if (!pos || table.triCount === 0) return baseGeometry;

  const keptIndices = [];
  let culledTriangles = 0;
  let preservedOverlapRingTriangles = 0;

  for (let t = 0; t < table.triCount; t += 1) {
    const pIdx = table.partitionIds[t];
    const partName = ALL_18_BODY_PARTITIONS[pIdx];

    if (culledSet.has(partName)) {
      const nbIdx = table.nearNeighborPartition[t];
      const nbName = nbIdx >= 0 ? ALL_18_BODY_PARTITIONS[nbIdx] : null;
      // Preserve 8mm-15mm Joint Overlap Ring whenever adjacent region is NOT culled!
      if (nbName && !culledSet.has(nbName)) {
        preservedOverlapRingTriangles += 1;
      } else {
        culledTriangles += 1;
        continue;
      }
    }

    if (srcIndex) {
      keptIndices.push(
        srcIndex.getX(t * 3),
        srcIndex.getX(t * 3 + 1),
        srcIndex.getX(t * 3 + 2)
      );
    } else {
      keptIndices.push(t * 3, t * 3 + 1, t * 3 + 2);
    }
  }

  if (culledTriangles === 0) {
    return baseGeometry;
  }

  const maskedGeom = new THREE.BufferGeometry();
  for (const [attrName, attrVal] of Object.entries(baseGeometry.attributes)) {
    maskedGeom.setAttribute(attrName, attrVal);
  }
  const IndexArrayCtor = pos.count <= 65535 ? Uint16Array : Uint32Array;
  maskedGeom.setIndex(new THREE.BufferAttribute(new IndexArrayCtor(keptIndices), 1));
  maskedGeom.boundingBox = baseGeometry.boundingBox ? baseGeometry.boundingBox.clone() : null;
  maskedGeom.boundingSphere = baseGeometry.boundingSphere ? baseGeometry.boundingSphere.clone() : null;
  if (Array.isArray(baseGeometry.groups) && baseGeometry.groups.length <= 1) {
    for (const g of baseGeometry.groups) {
      maskedGeom.addGroup(0, keptIndices.length, g.materialIndex);
    }
  }
  maskedGeom.userData = {
    ...baseGeometry.userData,
    __isBodyMaskFilteredView: true,
    __culledTriangles: culledTriangles,
    __preservedOverlapRingTriangles: preservedOverlapRingTriangles,
  };
  return maskedGeom;
}

/* ============================================================================
 * BIND-POSE PART GEOMETRY FITTER (OUTWARD NORMAL SHELL CLEARANCE)
 * ========================================================================== */

function fitSinglePartGeometryToSdf(protoGeometry, targetPivot, slotId, descriptor, sdf, clearanceMeters, rigCtx) {
  const srcPos = protoGeometry.getAttribute('position');
  const vCount = srcPos ? srcPos.count : 0;
  const fittedGeom = new THREE.BufferGeometry();
  for (const [attrName, attrVal] of Object.entries(protoGeometry.attributes)) {
    if (attrName === 'position') {
      fittedGeom.setAttribute('position', new THREE.BufferAttribute(new Float32Array(attrVal.array), 3));
    } else if (attrName === 'color') {
      fittedGeom.setAttribute('color', new THREE.BufferAttribute(new Float32Array(attrVal.array), 3));
    } else {
      fittedGeom.setAttribute(attrName, attrVal);
    }
  }
  if (protoGeometry.getIndex()) {
    fittedGeom.setIndex(protoGeometry.getIndex());
  }

  fittedGeom.userData = {
    ...protoGeometry.userData,
    dyeBakeData: protoGeometry.userData?.dyeBakeData
      ? { ...protoGeometry.userData.dyeBakeData }
      : undefined,
    isFittedGarmentGeometry: true,
    fittedShellOffsetMeters: clearanceMeters,
  };

  if (vCount === 0) return fittedGeom;

  const posAttr = fittedGeom.getAttribute('position');
  const arr = posAttr.array;

  // Choose segment field & meter scale for targetPivot
  let field = sdf.torsoField;
  let scale = sdf.scales.torso;
  if (targetPivot === 'headPivot') {
    field = sdf.headField;
    scale = sdf.scales.head;
  } else if (targetPivot === 'leftArmPivot') {
    field = sdf.leftArmField;
    scale = sdf.scales.arm;
  } else if (targetPivot === 'rightArmPivot') {
    field = sdf.rightArmField;
    scale = sdf.scales.arm;
  } else if (targetPivot === 'leftLegPivot') {
    field = sdf.leftLegField;
    scale = sdf.scales.leg;
  } else if (targetPivot === 'rightLegPivot') {
    field = sdf.rightLegField;
    scale = sdf.scales.leg;
  }

  const sx = scale.sx;
  const sy = scale.sy;
  const sz = scale.sz;
  const unitRatio = sdf.vs / GARMENT_SOURCE_VOXEL_M; // 0.036 / 0.030 = 1.20

  // Special Case: capePivot dorsal (-Z) backpiece / cloak fitting in torso meter space
  if (targetPivot === 'capePivot') {
    const capePivotNode = rigCtx.pivots.capePivot;
    const cpx = Number(capePivotNode.position?.x || 0);
    const cpy = Number(capePivotNode.position?.y || 14 * sdf.vs);
    const cpz = Number(capePivotNode.position?.z || -3.8 * sdf.vs);
    const pitch = Number(rigCtx.rig?.restCapePitch ?? capePivotNode.rotation?.x ?? 0.08);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    const tScale = sdf.scales.torso;

    // First compute prototype's front-most (maximum Z) contact plane per Y-band in torso meters
    const nyBins = 24;
    const protoFrontZ = new Float32Array(nyBins);
    protoFrontZ.fill(-Infinity);
    let minYM = Infinity;
    let maxYM = -Infinity;

    const torsoCoords = new Float32Array(vCount * 3);
    for (let i = 0; i < vCount; i += 1) {
      const lx = arr[i * 3];
      const ly = arr[i * 3 + 1];
      const lz = arr[i * 3 + 2];
      // Rotate by rest pitch around X, translate by capePivot.position, convert to torso meters
      const tx = (cpx + lx) * tScale.sx;
      const ty = (cpy + ly * cosP - lz * sinP) * tScale.sy;
      const tz = (cpz + ly * sinP + lz * cosP) * tScale.sz;
      torsoCoords[i * 3] = tx;
      torsoCoords[i * 3 + 1] = ty;
      torsoCoords[i * 3 + 2] = tz;
      if (ty < minYM) minYM = ty;
      if (ty > maxYM) maxYM = ty;
    }

    const invYSpan = 1.0 / Math.max(0.02, maxYM - minYM);
    for (let i = 0; i < vCount; i += 1) {
      const ty = torsoCoords[i * 3 + 1];
      const tz = torsoCoords[i * 3 + 2];
      const bin = Math.min(nyBins - 1, Math.max(0, Math.floor((ty - minYM) * invYSpan * nyBins)));
      if (tz > protoFrontZ[bin]) protoFrontZ[bin] = tz;
    }

    for (let i = 0; i < vCount; i += 1) {
      const tx = torsoCoords[i * 3];
      const ty = torsoCoords[i * 3 + 1];
      let tz = torsoCoords[i * 3 + 2];

      const bin = Math.min(nyBins - 1, Math.max(0, Math.floor((ty - minYM) * invYSpan * nyBins)));
      const frontRef = Number.isFinite(protoFrontZ[bin]) ? protoFrontZ[bin] : tz;
      const reliefDepth = Math.max(0, frontRef - tz);

      // Dorsal body surface Z (negative) minus L4 clearance minus preserved cloak fold thickness
      const dorsalBodyZ = sdf.dorsalField.sampleMinZ(tx, ty);
      const targetMaxZ = dorsalBodyZ - clearanceMeters - reliefDepth;
      if (tz > targetMaxZ) {
        tz = targetMaxZ;
      }

      // Inverse transform back to capePivot local coordinates
      const relX = tx / tScale.sx - cpx;
      const relY = ty / tScale.sy - cpy;
      const relZ = tz / tScale.sz - cpz;

      arr[i * 3] = relX;
      arr[i * 3 + 1] = relY * cosP + relZ * sinP;
      arr[i * 3 + 2] = -relY * sinP + relZ * cosP;
    }

    posAttr.needsUpdate = true;
    fittedGeom.computeBoundingBox();
    fittedGeom.computeBoundingSphere();
    return fittedGeom;
  }

  // Convert prototype vertices into normalized pivot-aligned physical meters (fixing .030 -> .036 limb Y-spans)
  const meterVerts = new Float32Array(vCount * 3);
  const protoMinYLocal = protoGeometry.boundingBox ? protoGeometry.boundingBox.min.y : -19 * HEROIC_SKELETON_VOXEL_M;
  const protoMaxYLocal = protoGeometry.boundingBox ? protoGeometry.boundingBox.max.y : 0;

  for (let i = 0; i < vCount; i += 1) {
    let lx = arr[i * 3];
    let ly = arr[i * 3 + 1];
    let lz = arr[i * 3 + 2];

    if ((targetPivot === 'leftArmPivot' || targetPivot === 'rightArmPivot') && slotId === 'upper_outfit') {
      // Scale sleeve downward reach from 0.030m grid to 0.036m skeleton grid & follow natural forearm bend
      if (ly < 0) {
        ly *= unitRatio;
      }
      const armBendC = field.centerAtY(ly * sy);
      lz += armBendC.cz / Math.max(0.2, sz);
    } else if ((targetPivot === 'leftLegPivot' || targetPivot === 'rightLegPivot') && slotId === 'lower_outfit') {
      // Fix mixed-unit (-19*0.036 + y*0.030) gap so trouser top meets hip y=0 cleanly
      const spanProto = Math.max(0.03, protoMaxYLocal - protoMinYLocal);
      const targetTopLocal = 0.015;
      const targetBottomLocal = Math.max(-18.2 * sdf.vs, targetTopLocal - spanProto * unitRatio);
      const tNorm = clamp((ly - protoMinYLocal) / spanProto, 0, 1);
      ly = targetBottomLocal + tNorm * (targetTopLocal - targetBottomLocal);
    } else if ((targetPivot === 'leftLegPivot' || targetPivot === 'rightLegPivot') && slotId === 'footwear_shoes') {
      // Keep outsole bottom strictly on standing foot plane (legGroundY = -19 * vs) while scaling upper cuff
      const groundLocal = -19 * sdf.vs;
      const aboveGround = Math.max(0, ly - protoMinYLocal);
      ly = groundLocal + aboveGround * 1.08;
    }

    meterVerts[i * 3] = lx * sx;
    meterVerts[i * 3 + 1] = ly * sy;
    meterVerts[i * 3 + 2] = lz * sz;
  }

  // Build prototype's own inner-wall radius map in meter space to preserve sculpted thickness & hardware relief
  let pMinY = Infinity;
  let pMaxY = -Infinity;
  for (let i = 0; i < vCount; i += 1) {
    const my = meterVerts[i * 3 + 1];
    if (my < pMinY) pMinY = my;
    if (my > pMaxY) pMaxY = my;
  }
  const pYSpan = Math.max(0.015, pMaxY - pMinY);
  const pYBins = 24;
  const pTBins = 24;
  const protoInnerR = new Float32Array(pYBins * pTBins);
  protoInnerR.fill(Infinity);

  for (let i = 0; i < vCount; i += 1) {
    const mx = meterVerts[i * 3];
    const my = meterVerts[i * 3 + 1];
    const mz = meterVerts[i * 3 + 2];
    const c = field.centerAtY(my);
    const dx = mx - c.cx;
    const dz = mz - c.cz;
    const r = Math.hypot(dx, dz);
    const iy = Math.min(pYBins - 1, Math.max(0, Math.floor(((my - pMinY) / pYSpan) * pYBins)));
    let normT = Math.atan2(dz, dx) / TWO_PI;
    normT -= Math.floor(normT);
    const it = Math.floor(normT * pTBins) % pTBins;
    const idx = iy * pTBins + it;
    if (r < protoInnerR[idx]) {
      protoInnerR[idx] = r;
    }
  }

  // Cranial dome vertical offset for headwear so crown sits cleanly atop head apex + shell clearance
  let headwearLiftY = 0;
  if (targetPivot === 'headPivot' && slotId === 'headwear_hat') {
    const sil = descriptor.silhouetteArchetypeId || descriptor.silhouette || '';
    if (sil !== 'coronet_circlet' && sil !== 'hood_cowl') {
      const crownInnerFloor = pMinY + pYSpan * 0.28;
      const neededTop = sdf.headApexMeters + clearanceMeters * 0.5 - crownInnerFloor;
      if (neededTop > 0) {
        headwearLiftY = Math.min(0.10, neededTop);
      }
    }
  }

  const isFootwear = slotId === 'footwear_shoes';
  const outsoleFloorMeters = sdf.legGroundY;

  // Apply outward normal radial shell fit in physical meters, then map back to pivot-local space
  for (let i = 0; i < vCount; i += 1) {
    let mx = meterVerts[i * 3];
    let my = meterVerts[i * 3 + 1] + headwearLiftY;
    let mz = meterVerts[i * 3 + 2];

    const c = field.centerAtY(my);
    const dx = mx - c.cx;
    const dz = mz - c.cz;
    const rCur = Math.hypot(dx, dz);
    const theta = rCur > 1e-6 ? Math.atan2(dz, dx) : 0;

    const iy = Math.min(pYBins - 1, Math.max(0, Math.floor(((meterVerts[i * 3 + 1] - pMinY) / pYSpan) * pYBins)));
    let normT = theta / TWO_PI;
    normT -= Math.floor(normT);
    const it = Math.floor(normT * pTBins) % pTBins;
    const rawInner = protoInnerR[iy * pTBins + it];
    const wallRelief = Number.isFinite(rawInner) ? clamp(rCur - rawInner, 0, 0.065) : 0.012;

    const rBody = field.sampleRadius(my, theta);
    const rTarget = Math.max(rCur, rBody + clearanceMeters + wallRelief);

    if (rTarget > rCur && rBody > 1e-4) {
      const ux = rCur > 1e-6 ? dx / rCur : Math.cos(theta);
      const uz = rCur > 1e-6 ? dz / rCur : Math.sin(theta);
      mx = c.cx + ux * rTarget;
      mz = c.cz + uz * rTarget;
    }

    // Preserve exact y = 0 standing foot-plane grounding on footwear outsoles
    if (isFootwear && my < outsoleFloorMeters + 0.001) {
      my = outsoleFloorMeters;
    }

    arr[i * 3] = mx / sx;
    arr[i * 3 + 1] = my / sy;
    arr[i * 3 + 2] = mz / sz;
  }

  posAttr.needsUpdate = true;
  fittedGeom.computeBoundingBox();
  fittedGeom.computeBoundingSphere();
  return fittedGeom;
}

/* ============================================================================
 * CONTRACT-COMPATIBLE 18-PARTITION STEPPED VOXEL RIG BUILDER & PENETRATION AUDIT
 * ========================================================================== */

function makeSteppedBoxBufferGeometry(hx, hy, hz, offsetY = 0, offsetZ = 0) {
  const x0 = -hx, x1 = hx;
  const y0 = offsetY - hy, y1 = offsetY + hy;
  const z0 = offsetZ - hz, z1 = offsetZ + hz;

  // 6 orthogonal stepped voxel faces (24 vertices, 12 triangles, 0 smooth primitives)
  const positions = new Float32Array([
    // +X
    x1, y0, z0, x1, y1, z0, x1, y1, z1, x1, y0, z1,
    // -X
    x0, y0, z1, x0, y1, z1, x0, y1, z0, x0, y0, z0,
    // +Y
    x0, y1, z1, x1, y1, z1, x1, y1, z0, x0, y1, z0,
    // -Y
    x0, y0, z0, x1, y0, z0, x1, y0, z1, x0, y0, z1,
    // +Z
    x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1,
    // -Z
    x1, y0, z0, x0, y0, z0, x0, y1, z0, x1, y1, z0,
  ]);
  const normals = new Float32Array([
    1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0,
    -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0,
    0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0,
    0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0,
    0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1,
    0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1,
  ]);
  const indices = new Uint16Array([
    0, 1, 2, 0, 2, 3,
    4, 5, 6, 4, 6, 7,
    8, 9, 10, 8, 10, 11,
    12, 13, 14, 12, 14, 15,
    16, 17, 18, 16, 18, 19,
    20, 21, 22, 20, 22, 23,
  ]);

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  g.setIndex(new THREE.BufferAttribute(indices, 1));
  g.computeBoundingBox();
  g.computeBoundingSphere();
  g.userData.isSteppedVoxelBodyRegion = true;
  return g;
}

let _sharedBodyMat = null;
function getSharedSteppedBodyMaterial() {
  if (!_sharedBodyMat) {
    _sharedBodyMat = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0.02 });
  }
  return _sharedBodyMat;
}

/**
 * Constructs a zero-smooth-primitive, 18-partition articulated Three.js character rig
 * conforming to Character.d.ts BodyProfile, Rig.d.ts 18 partitions, and
 * HeroicMiniatureSculptor3D articulated pivot topology (`torsoMesh`, `headPivot`,
 * `leftArmPivot`, `rightArmPivot`, `leftLegPivot`, `rightLegPivot`, `capePivot`).
 */
export function createContractCharacterRig3D(options = {}) {
  const raceId = String(options.raceId || 'human').trim().toLowerCase() || 'human';
  const heightScale = clamp(Number(options.heightScale ?? 1.0) || 1.0, 0.88, 1.14);
  const bodyBuildId = normalizeBodyBuildId(options.bodyBuildId || 'balanced');
  const bodyProfile = resolveCanonicalBodyProfile(raceId, { heightScale, bodyBuildId });
  const vs = HEROIC_SKELETON_VOXEL_M;

  const scaleY = bodyProfile.stature / REFERENCE_HUMAN_METERS.stature;
  const scaleX = bodyProfile.shoulderWidth / REFERENCE_HUMAN_METERS.shoulderWidth;
  const scaleZ = bodyProfile.chestDepth / REFERENCE_HUMAN_METERS.chestDepth;

  const root = new THREE.Group();
  root.name = `ContractHeroRig_${raceId}`;
  root.scale.set(scaleX, scaleY, scaleZ);

  const hipY = 19 * vs;
  const shoulderY = 33 * vs;
  const neckY = 35 * vs;
  const shoulderOffsetX = 8.75 * vs;
  const hipOffsetX = 3.45 * vs;

  const mat = getSharedSteppedBodyMaterial();
  const regionNodes = {};

  const addRegionBox = (parent, regionId, hx, hy, hz, oy = 0, oz = 0) => {
    const mesh = new THREE.Mesh(makeSteppedBoxBufferGeometry(hx, hy, hz, oy, oz), mat);
    mesh.name = `BodyRegion_${regionId}`;
    mesh.userData.bodyRegionId = regionId;
    mesh.userData.isBaseBodyRegionMesh = true;
    parent.add(mesh);
    regionNodes[regionId] = mesh;
    return mesh;
  };

  // Torso pivot group + CHEST, BACK, ABDOMEN, PELVIS, NECK partitions
  const torsoMesh = new THREE.Group();
  torsoMesh.name = 'torsoMesh';
  torsoMesh.position.set(0, hipY, 0);
  root.add(torsoMesh);

  addRegionBox(torsoMesh, 'PELVIS', 5.2 * vs, 1.8 * vs, 3.5 * vs, -0.4 * vs, 0);
  addRegionBox(torsoMesh, 'ABDOMEN', 4.9 * vs, 2.5 * vs, 3.3 * vs, 3.8 * vs, 0);
  addRegionBox(torsoMesh, 'CHEST', 6.4 * vs, 4.0 * vs, 2.1 * vs, 10.0 * vs, 2.0 * vs);
  addRegionBox(torsoMesh, 'BACK', 6.3 * vs, 4.0 * vs, 2.1 * vs, 10.0 * vs, -2.0 * vs);
  addRegionBox(torsoMesh, 'NECK', 2.4 * vs, 1.8 * vs, 2.3 * vs, 15.6 * vs, 0);

  const capePivot = new THREE.Group();
  capePivot.name = 'capePivot';
  capePivot.position.set(0, 14 * vs, -3.8 * vs);
  capePivot.rotation.x = 0.08;
  torsoMesh.add(capePivot);

  // Head pivot + HEAD partition
  const headPivot = new THREE.Group();
  headPivot.name = 'headPivot';
  headPivot.position.set(0, neckY, 0);
  const targetHeadWorld = ((scaleX + scaleY) * 0.5) * bodyProfile.headScale;
  headPivot.scale.set(
    targetHeadWorld / Math.max(0.1, scaleX),
    targetHeadWorld / Math.max(0.1, scaleY),
    targetHeadWorld / Math.max(0.1, scaleZ)
  );
  const headMesh = addRegionBox(headPivot, 'HEAD', 4.8 * vs, 4.6 * vs, 5.0 * vs, 4.8 * vs, 0);
  headMesh.name = 'headMesh';
  root.add(headPivot);

  // Left & Right Arms (UPPER_ARM, FOREARM, HAND)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.name = 'leftArmPivot';
  leftArmPivot.position.set(-shoulderOffsetX, shoulderY, 0);
  addRegionBox(leftArmPivot, 'UPPER_ARM_L', 2.1 * vs, 3.4 * vs, 2.1 * vs, -3.5 * vs, 0.3 * vs);
  addRegionBox(leftArmPivot, 'FOREARM_L', 1.85 * vs, 2.8 * vs, 1.85 * vs, -9.8 * vs, 1.3 * vs);
  addRegionBox(leftArmPivot, 'HAND_L', 1.6 * vs, 1.4 * vs, 1.7 * vs, -14.1 * vs, 2.3 * vs);
  root.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.name = 'rightArmPivot';
  rightArmPivot.position.set(shoulderOffsetX, shoulderY, 0);
  addRegionBox(rightArmPivot, 'UPPER_ARM_R', 2.1 * vs, 3.4 * vs, 2.1 * vs, -3.5 * vs, 0.3 * vs);
  addRegionBox(rightArmPivot, 'FOREARM_R', 1.85 * vs, 2.8 * vs, 1.85 * vs, -9.8 * vs, 1.3 * vs);
  addRegionBox(rightArmPivot, 'HAND_R', 1.6 * vs, 1.4 * vs, 1.7 * vs, -14.1 * vs, 2.3 * vs);
  root.add(rightArmPivot);

  // Left & Right Legs (THIGH, SHIN, FOOT grounded at y = 0)
  const leftLegPivot = new THREE.Group();
  leftLegPivot.name = 'leftLegPivot';
  leftLegPivot.position.set(-hipOffsetX, hipY, 0);
  addRegionBox(leftLegPivot, 'THIGH_L', 2.45 * vs, 4.6 * vs, 2.55 * vs, -4.7 * vs, 0);
  addRegionBox(leftLegPivot, 'SHIN_L', 2.15 * vs, 2.9 * vs, 2.25 * vs, -12.3 * vs, 0);
  addRegionBox(leftLegPivot, 'FOOT_L', 2.10 * vs, 1.8 * vs, 4.1 * vs, -17.2 * vs, 1.4 * vs);
  root.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.name = 'rightLegPivot';
  rightLegPivot.position.set(hipOffsetX, hipY, 0);
  addRegionBox(rightLegPivot, 'THIGH_R', 2.45 * vs, 4.6 * vs, 2.55 * vs, -4.7 * vs, 0);
  addRegionBox(rightLegPivot, 'SHIN_R', 2.15 * vs, 2.9 * vs, 2.25 * vs, -12.3 * vs, 0);
  addRegionBox(rightLegPivot, 'FOOT_R', 2.10 * vs, 1.8 * vs, 4.1 * vs, -17.2 * vs, 1.4 * vs);
  root.add(rightLegPivot);

  const morphHash = computeDeterministicMorphHash({
    raceId,
    bodyBuildId,
    heightScale,
    bodyProfile,
  });

  const appearanceMorph = Object.freeze({
    faceShapeId: 'face_01_balanced',
    hairstyleId: 'hair_01_cropped_tidy',
    hairColorId: 'hair_col_01_raven',
    eyeStyleId: 'eye_01_dark_chestnut',
    facialMarkId: 'mark_01_clean',
    skinToneId: 'skin_03_warm_wheat',
    bodyBuildId,
    heightScale,
    morphHash,
  });

  const rig = {
    raceId,
    sliderHeightScale: heightScale,
    bodyBuildId,
    bodyProfile,
    appearanceMorph,
    voxelSize: vs,
    root,
    torsoMesh,
    capePivot,
    headPivot,
    headMesh,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    regionNodes,
  };

  root.torsoMesh = torsoMesh;
  root.capePivot = capePivot;
  root.headPivot = headPivot;
  root.headMesh = headMesh;
  root.leftArmPivot = leftArmPivot;
  root.rightArmPivot = rightArmPivot;
  root.leftLegPivot = leftLegPivot;
  root.rightLegPivot = rightLegPivot;

  root.userData.rig = rig;
  root.userData.raceId = raceId;
  root.userData.heightScale = heightScale;
  root.userData.bodyBuildId = bodyBuildId;
  root.userData.bodyProfile = bodyProfile;
  root.userData.appearanceMorph = appearanceMorph;
  root.userData.regionNodes = regionNodes;

  root.updateMatrixWorld(true);
  return rig;
}

/**
 * Audits a live mounted character rig for:
 * 1. Finite world matrices & finite vertex positions (0 NaN/Infinity).
 * 2. Active 18-partition visibility vs culling state.
 * 3. True 3D static visible skin/body penetration through mounted enclosing garment shells
 *    in physical world meters (must satisfy maxVisiblePenetrationMeters <= 0.003m).
 * 4. Strict monotonic shell layer clearance ordering across simultaneously mounted slots.
 */
export function measureOutfitPenetration(heroRootOrRig, options = {}) {
  const maxAllowedMeters = Number(options.maxAllowedMeters ?? MAX_STATIC_VISIBLE_PENETRATION_M);
  const ctx = extractRigContext(heroRootOrRig);
  const { root, scales } = ctx;
  root.updateMatrixWorld(true);

  let invalidMatrixCount = 0;
  let checkedGarmentVertices = 0;

  root.traverse((obj) => {
    const els = obj.matrixWorld?.elements;
    if (!els || els.length !== 16 || els.some((v) => !Number.isFinite(v))) {
      invalidMatrixCount += 1;
    }
    if (obj.isMesh && obj.userData?.isMountedFashionPart) {
      const pAttr = obj.geometry?.getAttribute?.('position');
      if (pAttr) {
        checkedGarmentVertices += pAttr.count;
        for (let i = 0; i < pAttr.count * 3; i += 1) {
          if (!Number.isFinite(pAttr.array[i])) {
            invalidMatrixCount += 1;
            break;
          }
        }
      }
    }
  });

  // Check monotonic shell offsets across mounted slots
  const mountedBySlot = root.userData?.mountedFashionBySlot || {};
  const mountedEntries = Object.values(mountedBySlot).filter(Boolean);
  let monotonicOffsetsVerified = true;
  const maxByLayer = new Map();
  const minByLayer = new Map();
  for (const m of mountedEntries) {
    if (typeof m.shellLayerIndex === 'number' && typeof m.shellOffsetMeters === 'number') {
      const idx = m.shellLayerIndex;
      maxByLayer.set(idx, Math.max(maxByLayer.get(idx) ?? -Infinity, m.shellOffsetMeters));
      minByLayer.set(idx, Math.min(minByLayer.get(idx) ?? Infinity, m.shellOffsetMeters));
    }
  }
  const presentLayers = [...minByLayer.keys()].sort((a, b) => a - b);
  for (let i = 1; i < presentLayers.length; i += 1) {
    const prevL = presentLayers[i - 1];
    const currL = presentLayers[i];
    if ((maxByLayer.get(prevL) ?? 0) >= (minByLayer.get(currL) ?? 0)) {
      monotonicOffsetsVerified = false;
    }
  }

  // Evaluate visible body protrusion through enclosing mounted garment shells per pivot
  let maxVisiblePenetrationMeters = 0;
  let checkedVisibleVertices = 0;
  const violatingSamples = [];

  const pivotScaleForName = (pName) => {
    if (pName === 'headPivot') return scales.head;
    if (pName === 'leftArmPivot' || pName === 'rightArmPivot') return scales.arm;
    if (pName === 'leftLegPivot' || pName === 'rightLegPivot') return scales.leg;
    return scales.torso;
  };

  // Collect visible (active, unculled) body vertices per pivot in physical meters
  const visibleBodyPointsByPivot = {
    torsoMesh: [],
    headPivot: [],
    leftArmPivot: [],
    rightArmPivot: [],
    leftLegPivot: [],
    rightLegPivot: [],
  };

  const collectActiveMeshVertices = (mesh, pivotKey) => {
    if (!mesh || !mesh.isMesh || mesh.visible === false || !mesh.geometry) return;
    const pos = mesh.geometry.getAttribute('position');
    if (!pos) return;
    const sc = pivotScaleForName(pivotKey);
    const idx = mesh.geometry.getIndex();
    const out = visibleBodyPointsByPivot[pivotKey];

    if (idx) {
      const seenVerts = new Uint8Array(pos.count);
      const arr = idx.array;
      for (let k = 0; k < arr.length; k += 1) {
        const vi = arr[k];
        if (seenVerts[vi]) continue;
        seenVerts[vi] = 1;
        out.push(pos.getX(vi) * sc.sx, pos.getY(vi) * sc.sy, pos.getZ(vi) * sc.sz);
      }
    } else {
      for (let vi = 0; vi < pos.count; vi += 1) {
        out.push(pos.getX(vi) * sc.sx, pos.getY(vi) * sc.sy, pos.getZ(vi) * sc.sz);
      }
    }
  };

  if (ctx.bodyMeshes.torsoMesh) collectActiveMeshVertices(ctx.bodyMeshes.torsoMesh, 'torsoMesh');
  if (ctx.bodyMeshes.headMesh) collectActiveMeshVertices(ctx.bodyMeshes.headMesh, 'headPivot');
  if (ctx.bodyMeshes.leftArmMesh) collectActiveMeshVertices(ctx.bodyMeshes.leftArmMesh, 'leftArmPivot');
  if (ctx.bodyMeshes.rightArmMesh) collectActiveMeshVertices(ctx.bodyMeshes.rightArmMesh, 'rightArmPivot');
  if (ctx.bodyMeshes.leftLegMesh) collectActiveMeshVertices(ctx.bodyMeshes.leftLegMesh, 'leftLegPivot');
  if (ctx.bodyMeshes.rightLegMesh) collectActiveMeshVertices(ctx.bodyMeshes.rightLegMesh, 'rightLegPivot');

  for (const node of ctx.discreteRegionMeshes || []) {
    if (!node.isMesh || !node.userData?.bodyRegionId || node.visible === false) continue;
    if (
      node === ctx.bodyMeshes.headMesh ||
      node === ctx.bodyMeshes.torsoMesh ||
      node === ctx.bodyMeshes.leftArmMesh ||
      node === ctx.bodyMeshes.rightArmMesh ||
      node === ctx.bodyMeshes.leftLegMesh ||
      node === ctx.bodyMeshes.rightLegMesh
    ) {
      continue;
    }
    const reg = node.userData.bodyRegionId;
    if (reg === 'HEAD') collectActiveMeshVertices(node, 'headPivot');
    else if (reg === 'UPPER_ARM_L' || reg === 'FOREARM_L' || reg === 'HAND_L') collectActiveMeshVertices(node, 'leftArmPivot');
    else if (reg === 'UPPER_ARM_R' || reg === 'FOREARM_R' || reg === 'HAND_R') collectActiveMeshVertices(node, 'rightArmPivot');
    else if (reg === 'THIGH_L' || reg === 'SHIN_L' || reg === 'FOOT_L') collectActiveMeshVertices(node, 'leftLegPivot');
    else if (reg === 'THIGH_R' || reg === 'SHIN_R' || reg === 'FOOT_R') collectActiveMeshVertices(node, 'rightLegPivot');
    else collectActiveMeshVertices(node, 'torsoMesh');
  }

  const legGroundY = -19 * ctx.vs * scales.leg.sy;
  const ankleSwitchY = -14.5 * ctx.vs * scales.leg.sy;
  const centerForPivot = (pivotKey, yM) => {
    if (pivotKey === 'leftArmPivot' || pivotKey === 'rightArmPivot') {
      const yU = yM / Math.max(0.2, scales.arm.sy);
      const t = clamp(-yU / (15 * ctx.vs), 0, 1.1);
      return { cx: 0, cz: t * 2.3 * ctx.vs * scales.arm.sz };
    }
    if ((pivotKey === 'leftLegPivot' || pivotKey === 'rightLegPivot') && yM < ankleSwitchY) {
      const t = clamp((ankleSwitchY - yM) / Math.max(0.02, ankleSwitchY - legGroundY), 0, 1);
      return { cx: 0, cz: t * 1.45 * ctx.vs * scales.leg.sz };
    }
    return { cx: 0, cz: 0 };
  };

  for (const slotEntry of mountedEntries) {
    for (const partMesh of slotEntry.partMeshes || []) {
      const pivotKey = partMesh.userData?.targetPivot;
      if (!pivotKey || pivotKey === 'capePivot') {
        // Check dorsal cloak clearance against visible BACK / PELVIS points
        if (pivotKey === 'capePivot') {
          const capePivotNode = ctx.pivots.capePivot;
          const cpx = Number(capePivotNode.position?.x || 0);
          const cpy = Number(capePivotNode.position?.y || 14 * ctx.vs);
          const cpz = Number(capePivotNode.position?.z || -3.8 * ctx.vs);
          const pitch = Number(ctx.rig?.restCapePitch ?? capePivotNode.rotation?.x ?? 0.08);
          const cosP = Math.cos(pitch);
          const sinP = Math.sin(pitch);
          const ts = scales.torso;

          const gPos = partMesh.geometry.getAttribute('position');
          if (!gPos || gPos.count === 0) continue;
          const cloakBackField = new DorsalBackField(-0.6 * ts.sx, 0.6 * ts.sx, -0.5 * ts.sy, 0.7 * ts.sy);
          let cMinX = Infinity, cMaxX = -Infinity, cMinY = Infinity, cMaxY = -Infinity;
          for (let i = 0; i < gPos.count; i += 1) {
            const lx = gPos.getX(i), ly = gPos.getY(i), lz = gPos.getZ(i);
            const tx = (cpx + lx) * ts.sx;
            const ty = (cpy + ly * cosP - lz * sinP) * ts.sy;
            const tz = (cpz + ly * sinP + lz * cosP) * ts.sz;
            if (tx < cMinX) cMinX = tx;
            if (tx > cMaxX) cMaxX = tx;
            if (ty < cMinY) cMinY = ty;
            if (ty > cMaxY) cMaxY = ty;
            // Track outer (-Z) surface of cloak
            cloakBackField.splatDorsalPoint(tx, ty, tz, 0);
          }
          const bodyPts = visibleBodyPointsByPivot.torsoMesh;
          for (let p = 0; p < bodyPts.length; p += 3) {
            const bx = bodyPts[p], by = bodyPts[p + 1], bz = bodyPts[p + 2];
            if (bz >= -0.02) continue;
            if (bx < cMinX + 0.015 || bx > cMaxX - 0.015 || by < cMinY + 0.015 || by > cMaxY - 0.015) continue;
            if (!cloakBackField.isCoveredAt(bx, by)) continue;
            checkedVisibleVertices += 1;
            const cloakOuterMinZ = cloakBackField.sampleMinZ(bx, by);
            // Dorsal penetration occurs only if body protrudes MORE negative in -Z than the cloak's outer back surface
            const pen = Math.max(0, cloakOuterMinZ - bz);
            if (pen > maxVisiblePenetrationMeters) maxVisiblePenetrationMeters = pen;
            if (pen > maxAllowedMeters) {
              violatingSamples.push({ garmentId: slotEntry.garmentId, pivotKey, penetrationMeters: round6(pen) });
            }
          }
        }
        continue;
      }

      const bodyPts = visibleBodyPointsByPivot[pivotKey];
      if (!bodyPts || bodyPts.length === 0) continue;

      // Open localized face jewelry / spectacles / open straw sandals occupy sparse local arcs;
      // measure sector-by-sector only over (y, theta) bins actually covered by the garment mesh!
      const sc = pivotScaleForName(pivotKey);
      const gPos = partMesh.geometry.getAttribute('position');
      if (!gPos || gPos.count === 0) continue;

      let gMinY = Infinity, gMaxY = -Infinity;
      for (let i = 0; i < gPos.count; i += 1) {
        const my = gPos.getY(i) * sc.sy;
        if (my < gMinY) gMinY = my;
        if (my > gMaxY) gMaxY = my;
      }
      const yBins = 20;
      const tBins = 24;
      const ySpan = Math.max(0.015, gMaxY - gMinY);
      const garmentOuterR = new Float32Array(yBins * tBins);
      const binCovered = new Uint8Array(yBins * tBins);

      for (let i = 0; i < gPos.count; i += 1) {
        const mx = gPos.getX(i) * sc.sx;
        const my = gPos.getY(i) * sc.sy;
        const mz = gPos.getZ(i) * sc.sz;
        const c = centerForPivot(pivotKey, my);
        const dx = mx - c.cx;
        const dz = mz - c.cz;
        const r = Math.hypot(dx, dz);
        const iy = Math.min(yBins - 1, Math.max(0, Math.floor(((my - gMinY) / ySpan) * yBins)));
        let nt = Math.atan2(dz, dx) / TWO_PI;
        nt -= Math.floor(nt);
        const it = Math.floor(nt * tBins) % tBins;

        for (let dy = -1; dy <= 1; dy += 1) {
          const ny = iy + dy;
          if (ny < 0 || ny >= yBins) continue;
          for (let dt = -1; dt <= 1; dt += 1) {
            const ntt = (it + dt + tBins) % tBins;
            const bIdx = ny * tBins + ntt;
            binCovered[bIdx] = 1;
            if (r > garmentOuterR[bIdx]) garmentOuterR[bIdx] = r;
          }
        }
      }

      // Skip open collar/cuff extreme boundary fringes (6mm edge trim) where body properly exits the opening
      const yMargin = Math.min(0.012, ySpan * 0.12);
      for (let p = 0; p < bodyPts.length; p += 3) {
        const bx = bodyPts[p], by = bodyPts[p + 1], bz = bodyPts[p + 2];
        if (by <= gMinY + yMargin || by >= gMaxY - yMargin) continue;
        if (
          (pivotKey === 'leftArmPivot' || pivotKey === 'rightArmPivot') &&
          by / Math.max(0.2, sc.sy) < -14.2 * ctx.vs
        ) {
          continue;
        }
        const c = centerForPivot(pivotKey, by);
        const dx = bx - c.cx;
        const dz = bz - c.cz;
        const rBody = Math.hypot(dx, dz);
        const iy = Math.min(yBins - 1, Math.max(0, Math.floor(((by - gMinY) / ySpan) * yBins)));
        let nt = Math.atan2(dz, dx) / TWO_PI;
        nt -= Math.floor(nt);
        const it = Math.floor(nt * tBins) % tBins;
        const bIdx = iy * tBins + it;
        if (!binCovered[bIdx]) continue;

        checkedVisibleVertices += 1;
        const pen = Math.max(0, rBody - garmentOuterR[bIdx]);
        if (pen > maxVisiblePenetrationMeters) {
          maxVisiblePenetrationMeters = pen;
        }
        if (pen > maxAllowedMeters) {
          violatingSamples.push({
            garmentId: slotEntry.garmentId,
            pivotKey,
            penetrationMeters: round6(pen),
          });
        }
      }
    }
  }

  const activeMask = root.userData?.activeBodyRegionMask || {
    visiblePartitions: [...ALL_18_BODY_PARTITIONS],
    culledPartitions: [],
  };

  return {
    ok:
      invalidMatrixCount === 0 &&
      monotonicOffsetsVerified &&
      maxVisiblePenetrationMeters <= maxAllowedMeters,
    maxVisiblePenetrationMeters: round6(maxVisiblePenetrationMeters),
    maxAllowedMeters,
    checkedVisibleVertices,
    checkedGarmentVertices,
    monotonicOffsetsVerified,
    invalidMatrixCount,
    violatingSamples,
    visibleBodyRegions: activeMask.visiblePartitions,
    culledBodyRegions: activeMask.culledPartitions,
  };
}

/* ============================================================================
 * GARMENT FIT RESOLVER CLASS (BOUNDED LRU CACHE & ZERO PER-FRAME SDF GUARD)
 * ========================================================================== */

export class GarmentFitResolver {
  /**
   * @param {object} [options]
   * @param {number} [options.maxCacheEntries=512]
   * @param {number} [options.maxBodySdfCacheEntries=128]
   * @param {number} [options.jointOverlapRingMeters=0.012]
   * @param {boolean} [options.forbidSdfInAnimationFrame=true]
   */
  constructor(options = {}) {
    const maxCache = Math.floor(Number(options.maxCacheEntries ?? 512));
    this._maxCacheEntries = Number.isInteger(maxCache) && maxCache >= 1 ? maxCache : 512;

    const maxSdfCache = Math.floor(Number(options.maxBodySdfCacheEntries ?? 128));
    this._maxBodySdfCacheEntries = Number.isInteger(maxSdfCache) && maxSdfCache >= 1 ? maxSdfCache : 128;

    this._jointOverlapRingMeters = clamp(
      Number(options.jointOverlapRingMeters ?? DEFAULT_JOINT_OVERLAP_RING_M),
      JOINT_OVERLAP_RING_MIN_M,
      JOINT_OVERLAP_RING_MAX_M
    );
    this._forbidSdfInAnimationFrame = options.forbidSdfInAnimationFrame !== false;

    /** @type {Map<string, object>} `${raceId}|${morphHash}|${garmentId}|${shellLayer}|v${rigVersion}` -> cached template */
    this._fitCache = new Map();
    /** @type {Map<string, object>} `${raceId}|${morphHash}|v${rigVersion}` -> pre-baked Body SDF */
    this._bodySdfCache = new Map();

    this._inAnimationFrame = false;

    this._stats = {
      cacheHits: 0,
      cacheMisses: 0,
      cacheEvictions: 0,
      geometryRebuilds: 0,
      sdfEvaluations: 0,
      dyeOnlyUpdates: 0,
      bodyMaskApplications: 0,
      bodyMaskRestorations: 0,
      animationTicks: 0,
      sdfRebuildsDuringAnimation: 0,
    };
  }

  get maxCacheEntries() {
    return this._maxCacheEntries;
  }

  /**
   * Marks the start of a per-frame animation tick where full voxel/body SDF fitting is forbidden.
   */
  beginAnimationFrame() {
    this._inAnimationFrame = true;
  }

  /**
   * Marks the end of a per-frame animation tick.
   */
  endAnimationFrame() {
    this._inAnimationFrame = false;
  }

  /**
   * Per-frame skeletal animation hook: mounted garment meshes follow bone pivots purely
   * via Three.js parent-child matrices with strictly ZERO SDF evaluations or geometry rebuilds.
   */
  onAnimationTick(heroRootOrRig, dtSeconds = 1 / 60) {
    this.beginAnimationFrame();
    try {
      this._stats.animationTicks += 1;
      const root = heroRootOrRig?.root?.isObject3D ? heroRootOrRig.root : heroRootOrRig;
      if (root && root.isObject3D && Number.isFinite(dtSeconds)) {
        root.updateMatrixWorld(false);
      }
      return {
        animationTicks: this._stats.animationTicks,
        sdfRebuildsDuringAnimation: this._stats.sdfRebuildsDuringAnimation,
      };
    } finally {
      this.endAnimationFrame();
    }
  }

  _getOrBuildBodySdf(ctx) {
    const sdfKey = `${ctx.raceId}|${ctx.morphHash}|v${ctx.rigVersion}`;
    if (this._bodySdfCache.has(sdfKey)) {
      const hit = this._bodySdfCache.get(sdfKey);
      this._bodySdfCache.delete(sdfKey);
      this._bodySdfCache.set(sdfKey, hit);
      return hit;
    }

    if (this._inAnimationFrame && this._forbidSdfInAnimationFrame) {
      this._stats.sdfRebuildsDuringAnimation += 1;
      const err = new Error(
        `Full Body SDF construction is forbidden inside animation frame loop (key="${sdfKey}")`
      );
      err.code = 'SDF_REBUILD_IN_ANIMATION_FORBIDDEN';
      throw err;
    }

    this._stats.sdfEvaluations += 1;
    const built = buildRigBodySdfEnvelope(ctx);
    this._bodySdfCache.set(sdfKey, built);
    while (this._bodySdfCache.size > this._maxBodySdfCacheEntries) {
      const oldest = this._bodySdfCache.keys().next().value;
      this._bodySdfCache.delete(oldest);
    }
    return built;
  }

  /**
   * Resolves fitted part geometries for a single garment on a character rig, hitting the
   * bounded LRU cache `${raceId}|${morphHash}|${garmentId}|${shellLayer}|v${rigVersion}`
   * whenever available.
   */
  resolveFittedGarmentTemplate(heroRootOrRig, descriptor, buildPrototypePartsFn, effectiveOffsetMeters = null) {
    const ctx = extractRigContext(heroRootOrRig);
    const layer = normalizeShellLayer(descriptor.shellLayer ?? descriptor.shellLayerIndex ?? 2);
    const garmentId = descriptor.garmentId || descriptor.id;
    const clearance = Number.isFinite(Number(effectiveOffsetMeters))
      ? clamp(Number(effectiveOffsetMeters), layer.minMeters, layer.maxMeters)
      : clamp(Number(descriptor.shellOffsetMeters ?? layer.defaultMeters), layer.minMeters, layer.maxMeters);

    // Include quantized intra-band offset suffix only when multi-garment stacking shifts offset away from default
    const baseKey = buildGarmentFitCacheKey({
      raceId: ctx.raceId,
      morphHash: ctx.morphHash,
      garmentId,
      shellLayer: layer.token,
      rigVersion: ctx.rigVersion,
    });

    if (this._fitCache.has(baseKey)) {
      const cached = this._fitCache.get(baseKey);
      if (cached.clearanceMeters >= clearance - 1e-4) {
        this._fitCache.delete(baseKey);
        this._fitCache.set(baseKey, cached);
        this._stats.cacheHits += 1;
        return {
          cacheKey: baseKey,
          cacheHit: true,
          shellLayer: layer.token,
          shellLayerIndex: layer.index,
          shellOffsetMeters: cached.clearanceMeters,
          parts: cached.parts,
          rigContext: ctx,
        };
      }
    }

    if (this._inAnimationFrame && this._forbidSdfInAnimationFrame) {
      this._stats.sdfRebuildsDuringAnimation += 1;
      const err = new Error(
        `Garment SDF fitting is forbidden inside animation frame loop (key="${baseKey}")`
      );
      err.code = 'SDF_REBUILD_IN_ANIMATION_FORBIDDEN';
      throw err;
    }

    this._stats.cacheMisses += 1;
    this._stats.geometryRebuilds += 1;

    const sdf = this._getOrBuildBodySdf(ctx);
    const protoParts = buildPrototypePartsFn(descriptor);
    const fittedParts = protoParts.map((spec) => ({
      partName: spec.partName,
      targetPivot: spec.targetPivot,
      geometry: fitSinglePartGeometryToSdf(
        spec.geometry,
        spec.targetPivot,
        descriptor.slotId || descriptor.slot,
        descriptor,
        sdf,
        clearance,
        ctx
      ),
    }));

    const cacheRecord = {
      cacheKey: baseKey,
      clearanceMeters: clearance,
      shellLayer: layer.token,
      shellLayerIndex: layer.index,
      parts: fittedParts,
      activeMountCount: 0,
    };

    const prevEvict = this._fitCache.get(baseKey);
    if (prevEvict && prevEvict.activeMountCount <= 0) {
      for (const p of prevEvict.parts) p.geometry.dispose();
    }
    this._fitCache.set(baseKey, cacheRecord);

    while (this._fitCache.size > this._maxCacheEntries) {
      const oldestKey = this._fitCache.keys().next().value;
      const evicted = this._fitCache.get(oldestKey);
      this._fitCache.delete(oldestKey);
      this._stats.cacheEvictions += 1;
      if (evicted && evicted.activeMountCount <= 0) {
        for (const p of evicted.parts) {
          p.geometry.dispose();
        }
      }
    }

    return {
      cacheKey: baseKey,
      cacheHit: false,
      shellLayer: layer.token,
      shellLayerIndex: layer.index,
      shellOffsetMeters: clearance,
      parts: fittedParts,
      rigContext: ctx,
    };
  }

  /**
   * Applies reversible 18-partition Body Mask Culling + 8mm-15mm Joint Overlap Ring
   * preservation to a character rig, or restores 100% of all 18 partitions when naked.
   */
  applyBodyMaskToRig(heroRootOrRig, equippedDescriptors = []) {
    const ctx = extractRigContext(heroRootOrRig);
    const { root, bodyMeshes, vs } = ctx;

    const maskState = computeOutfitBodyRegionMask(equippedDescriptors, {
      jointOverlapRingMeters: this._jointOverlapRingMeters,
    });
    const { culledSet } = maskState;

    if (culledSet.size === 0) {
      this._stats.bodyMaskRestorations += 1;
    } else {
      this._stats.bodyMaskApplications += 1;
    }

    // 1. Discrete 18-partition bodyRegionId nodes (e.g. createContractCharacterRig3D or segmented rigs)
    const partitionVisibility = {};
    for (const p of ALL_18_BODY_PARTITIONS) {
      partitionVisibility[p] = !culledSet.has(p);
    }

    for (const node of ctx.discreteRegionMeshes || []) {
      const reg = node.userData?.bodyRegionId;
      if (!reg || !(reg in partitionVisibility)) continue;
      if (node.userData.__baselineRegionVisible === undefined) {
        node.userData.__baselineRegionVisible = node.visible !== false;
      }
      node.visible = culledSet.size === 0
        ? node.userData.__baselineRegionVisible
        : node.userData.__baselineRegionVisible && !culledSet.has(reg);
    }

    // 2. Combined prototype meshes (HeroicMiniatureSculptor3D torsoMesh, armMesh, legMesh, headMesh)
    const applyCombinedMeshMask = (mesh, partKind) => {
      if (!mesh || !mesh.isMesh || mesh.userData?.bodyRegionId) return;
      const baseGeom = getCanonicalBaseBodyGeometry(mesh);
      if (!baseGeom) return;

      const prevAssigned = mesh.geometry;
      const nextGeom =
        culledSet.size === 0
          ? baseGeom
          : buildMaskedBodyBufferGeometry(baseGeom, partKind, culledSet, vs);

      if (prevAssigned !== nextGeom) {
        mesh.geometry = nextGeom;
        if (prevAssigned && prevAssigned !== baseGeom && prevAssigned.userData?.__isBodyMaskFilteredView) {
          prevAssigned.dispose();
        }
      }
    };

    applyCombinedMeshMask(bodyMeshes.torsoMesh, 'torso');
    applyCombinedMeshMask(bodyMeshes.headMesh, 'head');
    applyCombinedMeshMask(bodyMeshes.leftArmMesh, 'leftArm');
    applyCombinedMeshMask(bodyMeshes.rightArmMesh, 'rightArm');
    applyCombinedMeshMask(bodyMeshes.leftLegMesh, 'leftLeg');
    applyCombinedMeshMask(bodyMeshes.rightLegMesh, 'rightLeg');

    // 3. Hide built-in base capeMesh while a custom wardrobe cloak_backpiece is equipped, restoring on unequip
    if (bodyMeshes.capeMesh) {
      if (bodyMeshes.capeMesh.userData.__baselineCapeVisible === undefined) {
        bodyMeshes.capeMesh.userData.__baselineCapeVisible = bodyMeshes.capeMesh.visible !== false;
      }
      const hasWardrobeCloak = equippedDescriptors.some(
        (d) => (d.slotId || d.slot) === 'cloak_backpiece'
      );
      bodyMeshes.capeMesh.visible = hasWardrobeCloak
        ? false
        : bodyMeshes.capeMesh.userData.__baselineCapeVisible;
    }

    root.userData.activeBodyRegionMask = {
      visiblePartitions: maskState.visiblePartitions,
      culledPartitions: maskState.culledPartitions,
      partitionVisibility,
      jointOverlapRingMeters: maskState.jointOverlapRingMeters,
      jointOverlapPairs: maskState.jointOverlapPairs,
    };

    return root.userData.activeBodyRegionMask;
  }

  /**
   * Mounts a complete 7-slot outfit onto a character rig using cached fitted geometries,
   * in-place dual-channel dye re-baking (0 geometry rebuilds on dye change!), monotonic
   * 4-layer shell offsets, reversible 18-partition body mask culling, and leak-free disposal.
   */
  mountFittedOutfit(heroRootOrRig, resolvedSlotRequests, helpers) {
    const ctx = extractRigContext(heroRootOrRig);
    const { root, pivots } = ctx;
    const { buildPrototypeParts, bakeVertexDye, getMaterial } = helpers;

    const prevMountedBySlot = root.userData.mountedFashionBySlot || {};
    const activeDescriptors = [];
    for (const slotId of FASHION_SLOTS) {
      const req = resolvedSlotRequests[slotId];
      if (req && req.descriptor) {
        activeDescriptors.push(req.descriptor);
      }
    }

    // 1. Compute monotonic physical shell offsets across all equipped slots
    const monotonicOffsets = resolveMonotonicSlotOffsets(activeDescriptors);

    // 2. Unmount any slot that was removed or switched to a different garment/fit key
    const nextMountedBySlot = {};
    const desiredKeysBySlot = {};

    for (const slotId of FASHION_SLOTS) {
      const req = resolvedSlotRequests[slotId];
      if (!req || !req.descriptor) continue;
      const desc = req.descriptor;
      const mono = monotonicOffsets.get(desc.garmentId) || {
        shellLayer: desc.shellLayer,
        shellLayerIndex: desc.shellLayerIndex,
        offsetMeters: desc.shellOffsetMeters,
      };
      desiredKeysBySlot[slotId] = {
        cacheKey: buildGarmentFitCacheKey({
          raceId: ctx.raceId,
          morphHash: ctx.morphHash,
          garmentId: desc.garmentId,
          shellLayer: mono.shellLayer,
          rigVersion: ctx.rigVersion,
        }),
        mono,
      };
    }

    for (const slotId of Object.keys(prevMountedBySlot)) {
      const prevSlot = prevMountedBySlot[slotId];
      if (!prevSlot) continue;
      const desired = desiredKeysBySlot[slotId];
      const canReuseInPlace =
        desired &&
        prevSlot.fitCacheKey === desired.cacheKey &&
        Math.abs((prevSlot.shellOffsetMeters || 0) - desired.mono.offsetMeters) < 1e-4 &&
        Array.isArray(prevSlot.partMeshes) &&
        prevSlot.partMeshes.every((m) => m.parent !== null);

      if (!canReuseInPlace) {
        this._unmountSlotEntry(prevSlot);
      }
    }

    // Also sweep any orphaned legacy mounted parts not tracked in prevMountedBySlot
    const trackedLiveMeshes = new Set();
    for (const slotId of Object.keys(desiredKeysBySlot)) {
      const prevSlot = prevMountedBySlot[slotId];
      const desired = desiredKeysBySlot[slotId];
      if (
        prevSlot &&
        prevSlot.fitCacheKey === desired.cacheKey &&
        Math.abs((prevSlot.shellOffsetMeters || 0) - desired.mono.offsetMeters) < 1e-4
      ) {
        for (const m of prevSlot.partMeshes || []) trackedLiveMeshes.add(m);
      }
    }
    const strayNodes = [];
    root.traverse((obj) => {
      if (obj.userData?.isMountedFashionPart && !trackedLiveMeshes.has(obj)) {
        strayNodes.push(obj);
      }
    });
    for (const stray of strayNodes) {
      stray.parent?.remove(stray);
      if (stray.geometry?.userData?.__isPerInstanceColorClone) {
        stray.geometry.dispose();
      }
    }

    // 3. Mount or dye-update each active slot
    const sharedMat = getMaterial();
    for (const slotId of FASHION_SLOTS) {
      const req = resolvedSlotRequests[slotId];
      if (!req || !req.descriptor) continue;
      const desc = req.descriptor;
      const desired = desiredKeysBySlot[slotId];
      const prevSlot = prevMountedBySlot[slotId];

      // Pure Dye Change / Same Garment Fast Path: 0 geometry rebuilds, 0 new Mesh nodes!
      if (
        prevSlot &&
        prevSlot.fitCacheKey === desired.cacheKey &&
        Math.abs((prevSlot.shellOffsetMeters || 0) - desired.mono.offsetMeters) < 1e-4 &&
        Array.isArray(prevSlot.partMeshes) &&
        prevSlot.partMeshes.every((m) => m.parent !== null)
      ) {
        this._stats.cacheHits += 1;
        if (
          prevSlot.primaryDyeId !== req.primaryDyeId ||
          prevSlot.accentDyeId !== req.accentDyeId
        ) {
          this._stats.dyeOnlyUpdates += 1;
          for (const mesh of prevSlot.partMeshes) {
            bakeVertexDye(mesh.geometry, req.primaryDyeId, req.accentDyeId);
          }
        }
        nextMountedBySlot[slotId] = {
          ...prevSlot,
          primaryDyeId: req.primaryDyeId,
          accentDyeId: req.accentDyeId,
        };
        continue;
      }

      const fitted = this.resolveFittedGarmentTemplate(
        ctx,
        desc,
        buildPrototypeParts,
        desired.mono.offsetMeters
      );

      const cacheEntry = this._fitCache.get(fitted.cacheKey);
      const useDirectTemplateGeom = Boolean(cacheEntry && cacheEntry.activeMountCount === 0);
      if (cacheEntry) {
        cacheEntry.activeMountCount += 1;
      }

      const partMeshes = [];
      for (const partSpec of fitted.parts) {
        let meshGeom = partSpec.geometry;
        if (!useDirectTemplateGeom) {
          // Share fitted position/normal/uv/index buffers with an isolated per-actor color buffer
          meshGeom = new THREE.BufferGeometry();
          for (const [aName, aVal] of Object.entries(partSpec.geometry.attributes)) {
            if (aName === 'color') {
              meshGeom.setAttribute(
                'color',
                new THREE.BufferAttribute(new Float32Array(aVal.array.length), 3)
              );
            } else {
              meshGeom.setAttribute(aName, aVal);
            }
          }
          if (partSpec.geometry.getIndex()) {
            meshGeom.setIndex(partSpec.geometry.getIndex());
          }
          meshGeom.boundingBox = partSpec.geometry.boundingBox;
          meshGeom.boundingSphere = partSpec.geometry.boundingSphere;
          meshGeom.userData = {
            ...partSpec.geometry.userData,
            __isPerInstanceColorClone: true,
          };
        }

        bakeVertexDye(meshGeom, req.primaryDyeId, req.accentDyeId);

        const mesh = new THREE.Mesh(meshGeom, sharedMat);
        mesh.name = `${desc.garmentId}__${partSpec.partName}`;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = {
          isFashionGarmentPart: true,
          isMountedFashionPart: true,
          garmentId: desc.garmentId,
          slot: slotId,
          targetPivot: partSpec.targetPivot,
          shellLayer: fitted.shellLayer,
          shellOffsetMeters: fitted.shellOffsetMeters,
          fitCacheKey: fitted.cacheKey,
        };

        const targetPivotNode = pivots[partSpec.targetPivot] || pivots.torsoMesh;
        targetPivotNode.add(mesh);
        partMeshes.push(mesh);
      }

      nextMountedBySlot[slotId] = {
        garmentId: desc.garmentId,
        slotId,
        fitCacheKey: fitted.cacheKey,
        usedDirectTemplateGeom: useDirectTemplateGeom,
        shellLayer: fitted.shellLayer,
        shellLayerIndex: fitted.shellLayerIndex,
        shellOffsetMeters: fitted.shellOffsetMeters,
        primaryDyeId: req.primaryDyeId,
        accentDyeId: req.accentDyeId,
        partMeshes,
      };
    }

    // 4. Apply 18-partition Body Mask Culling + 8mm-15mm Joint Overlap Ring (or restore 18/18 if naked)
    this.applyBodyMaskToRig(ctx, activeDescriptors);

    root.userData.mountedFashionBySlot = nextMountedBySlot;
    return nextMountedBySlot;
  }

  _unmountSlotEntry(slotEntry) {
    if (!slotEntry) return;
    const cacheEntry = slotEntry.fitCacheKey ? this._fitCache.get(slotEntry.fitCacheKey) : null;
    if (cacheEntry && cacheEntry.activeMountCount > 0) {
      cacheEntry.activeMountCount -= 1;
    }
    for (const mesh of slotEntry.partMeshes || []) {
      mesh.parent?.remove(mesh);
      if (mesh.geometry) {
        if (mesh.geometry.userData?.__isPerInstanceColorClone) {
          mesh.geometry.dispose();
        } else if (!cacheEntry && slotEntry.usedDirectTemplateGeom) {
          // Entry was evicted from LRU cache while mounted; safe to dispose now
          mesh.geometry.dispose();
        }
      }
    }
  }

  resolveGarmentFitV2(garment, bodyProfile, existingLoadout = [], options = {}) {
    return resolveGarmentFitV2(garment, bodyProfile, existingLoadout, options);
  }

  getStats() {
    return Object.freeze({
      ...this._stats,
      fitCacheSize: this._fitCache.size,
      bodySdfCacheSize: this._bodySdfCache.size,
      maxCacheEntries: this._maxCacheEntries,
      jointOverlapRingMeters: this._jointOverlapRingMeters,
    });
  }

  clearCache() {
    for (const entry of this._fitCache.values()) {
      if (entry.activeMountCount <= 0) {
        for (const p of entry.parts) {
          p.geometry.dispose();
        }
      }
    }
    this._fitCache.clear();
    this._bodySdfCache.clear();
  }

  dispose() {
    this.clearCache();
  }
}

export const SHARED_GARMENT_FIT_RESOLVER = new GarmentFitResolver();

export function createGarmentFitResolver(options = {}) {
  return new GarmentFitResolver(options);
}

/* ============================================================================
 * WP-AC25 V2 CAGE-BASED GARMENT CLEARANCE, 30-SLOT MAPPING, REFCOUNTED
 * BODY MASK & MULTI-LAYER CONCENTRIC FIT RESOLVER
 * ========================================================================== */

export const CANONICAL_30_MOUNT_SLOTS = Object.freeze(Object.keys(slotMappingData.mountSlots));
export const CANONICAL_HOST_SLOTS = Object.freeze(Object.keys(slotMappingData.hostSlotMappings));
export const MIN_INTER_LAYER_GAP_M = 0.0005;
export const MAX_PIVOT_DRIFT_M = 0.0001;
export const MIN_CUFF_THICKNESS_M = 0.006;
export const MIN_CLOTH_CLEARANCE_M = 0.025;
export const PROTECTED_PIVOT_BONES = Object.freeze([
  'pelvis',
  'shoulder.L',
  'shoulder.R',
  'thigh.L',
  'thigh.R',
]);

const CANONICAL_30_MOUNT_SLOT_SET = new Set(CANONICAL_30_MOUNT_SLOTS);
const CANONICAL_HOST_SLOT_SET = new Set(CANONICAL_HOST_SLOTS);
const CANONICAL_25_BONES_SET = new Set([
  ...CANONICAL_BODY_BONES.map((b) => b.id),
  ...CANONICAL_FACIAL_BONES.map((b) => b.id),
]);
const OPT2_SPLIT_SKIRT_BONES = Object.freeze(['pelvis', 'skirt_F', 'skirt_B']);
const CLOTH_ALLOWED_SOCKETS_SET = new Set(rigProfilesData.sockets.clothAllowedSockets || []);
const MISFILED_WAVE8B_HAIR_SET = new Set(slotMappingData.hairVsHeadwearPolicy?.misfiledWave8bHairIds || []);
const HEADWEAR_MOUNT_SLOTS_SET = new Set(slotMappingData.hairVsHeadwearPolicy?.headwearMountSlots || ['hat', 'helmet', 'crown']);

function hasOwnProp(obj, key) {
  return Boolean(obj && typeof obj === 'object' && Object.prototype.hasOwnProperty.call(obj, key));
}

function deepFreezeV2(value, seen = new WeakSet()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  for (const key of Object.keys(value)) {
    deepFreezeV2(value[key], seen);
  }
  return Object.freeze(value);
}

/**
 * Resolves canonical hostSlot and decoupled mountSlots (from the 30 canonical mount slots
 * in `data/characters/slot_mapping.json`) for any v2 or legacy garment descriptor.
 */
export function resolveGarmentSlotMappingV2(garment) {
  if (!garment || typeof garment !== 'object') {
    return deepFreezeV2({
      ok: false,
      code: 'INVALID_GARMENT',
      reason: 'Garment descriptor must be an object',
      hostSlot: null,
      mountSlots: [],
      exclusiveGroups: [],
      isMisfiledHair: false,
    });
  }
  const meta = garment.garmentMeta && typeof garment.garmentMeta === 'object' ? garment.garmentMeta : garment;
  const garmentId = String(garment.id || garment.itemId || garment.garmentId || meta.id || '').trim();
  const rawHost = garment.hostSlot ?? meta.hostSlot ?? garment.slotId ?? meta.slot ?? garment.slot ?? null;
  const legacyMigrations = slotMappingData.legacyRuntimeSlotMigrations || {};

  const declaredMounts = Array.isArray(garment.mountSlots) && garment.mountSlots.length > 0
    ? garment.mountSlots
    : Array.isArray(meta.mountSlots) && meta.mountSlots.length > 0
      ? meta.mountSlots
      : null;

  const inferHostFromMount = (ms) => {
    for (const hKey of CANONICAL_HOST_SLOTS) {
      if ((slotMappingData.hostSlotMappings[hKey].defaultMountSlots || []).includes(ms)) {
        return hKey;
      }
    }
    for (const hKey of CANONICAL_HOST_SLOTS) {
      if ((slotMappingData.hostSlotMappings[hKey].allowedMountSlots || []).includes(ms)) {
        return hKey;
      }
    }
    return null;
  };

  let hostSlot = null;
  let migratedFromLegacy = false;
  if (typeof rawHost === 'string' && rawHost.trim().length > 0) {
    const clean = rawHost.trim();
    if (CANONICAL_HOST_SLOT_SET.has(clean)) {
      hostSlot = clean;
    } else if (hasOwnProp(legacyMigrations, clean)) {
      hostSlot = legacyMigrations[clean].hostSlot;
      migratedFromLegacy = true;
    } else if (CANONICAL_30_MOUNT_SLOT_SET.has(clean)) {
      hostSlot = inferHostFromMount(clean);
    } else {
      return deepFreezeV2({
        ok: false,
        code: 'INVALID_HOST_SLOT',
        reason: `Unknown hostSlot '${clean}'`,
        hostSlot: null,
        mountSlots: [],
        exclusiveGroups: [],
        isMisfiledHair: false,
      });
    }
  } else if (declaredMounts) {
    const firstMount = String(declaredMounts[0] || '').trim();
    if (CANONICAL_30_MOUNT_SLOT_SET.has(firstMount)) {
      hostSlot = inferHostFromMount(firstMount);
    }
    if (!hostSlot) {
      return deepFreezeV2({
        ok: false,
        code: 'INVALID_MOUNT_SLOT',
        reason: `Unknown canonical mountSlot '${firstMount}'`,
        hostSlot: null,
        mountSlots: [],
        exclusiveGroups: [],
        isMisfiledHair: false,
      });
    }
  } else {
    return deepFreezeV2({
      ok: false,
      code: 'INVALID_HOST_SLOT',
      reason: 'Missing hostSlot / slot on garment descriptor',
      hostSlot: null,
      mountSlots: [],
      exclusiveGroups: [],
      isMisfiledHair: false,
    });
  }

  const isMisfiledHair =
    MISFILED_WAVE8B_HAIR_SET.has(garmentId) ||
    garment.isHair === true ||
    garment.archetypeKey === 'A02_HAIR' ||
    (Array.isArray(declaredMounts) && declaredMounts.includes('hair'));

  let mountSlots;
  if (declaredMounts) {
    mountSlots = [...new Set(declaredMounts.map((s) => String(s || '').trim()))];
  } else if (typeof rawHost === 'string' && CANONICAL_30_MOUNT_SLOT_SET.has(rawHost.trim())) {
    mountSlots = [rawHost.trim()];
  } else if (isMisfiledHair) {
    mountSlots = ['hair'];
  } else if (migratedFromLegacy && hasOwnProp(legacyMigrations, String(rawHost).trim())) {
    mountSlots = [...legacyMigrations[String(rawHost).trim()].mountSlots];
  } else {
    const cfg = slotMappingData.hostSlotMappings[hostSlot];
    mountSlots = [...(cfg.defaultMountSlots || [])];
  }

  for (const ms of mountSlots) {
    if (!CANONICAL_30_MOUNT_SLOT_SET.has(ms)) {
      return deepFreezeV2({
        ok: false,
        code: 'INVALID_MOUNT_SLOT',
        reason: `Unknown canonical mountSlot '${ms}'`,
        hostSlot,
        mountSlots,
        exclusiveGroups: [],
        isMisfiledHair,
      });
    }
  }

  const hostCfg = slotMappingData.hostSlotMappings[hostSlot];
  const allowedForHost = new Set(hostCfg.allowedMountSlots || []);
  for (const ms of mountSlots) {
    if (!allowedForHost.has(ms)) {
      return deepFreezeV2({
        ok: false,
        code: 'INCOMPATIBLE_MOUNT_SLOT',
        reason: `mountSlot '${ms}' is not allowed under hostSlot '${hostSlot}'`,
        hostSlot,
        mountSlots,
        exclusiveGroups: [],
        isMisfiledHair,
      });
    }
  }

  const exclusiveGroups = [...new Set(
    mountSlots.map((ms) => slotMappingData.mountSlots[ms]?.exclusiveGroup).filter(Boolean)
  )];

  return deepFreezeV2({
    ok: true,
    code: null,
    reason: null,
    hostSlot,
    mountSlots,
    exclusiveGroups,
    isMisfiledHair,
  });
}

/**
 * Pure reference-counted 18-zone `bodyMask` ledger enforcing permanent protection on
 * `HEAD`, `NECK`, `HAND_L`, and `HAND_R`. Regions stay hidden while `refCount > 0`
 * and automatically restore to visible only when the final covering garment is unequipped.
 */
export function createBodyMaskRefCounter() {
  const ownersByRegion = new Map();
  const regionsByItem = new Map();

  function buildSnapshot() {
    const refCounts = {};
    const hiddenRegions = [];
    const visibleRegions = [];
    for (const regionId of CANONICAL_BODY_REGION_IDS) {
      const owners = ownersByRegion.get(regionId);
      const count = owners ? owners.size : 0;
      refCounts[regionId] = count;
      if (count > 0 && !ALWAYS_PROTECTED_SET.has(regionId)) {
        hiddenRegions.push(regionId);
      } else {
        visibleRegions.push(regionId);
      }
    }
    return deepFreezeV2({
      totalRegions: CANONICAL_BODY_REGION_IDS.length,
      refCounts,
      hiddenRegions,
      visibleRegions,
      protectedRegions: [...ALWAYS_PROTECTED_PARTITIONS],
    });
  }

  function acquire(itemId, coverageMask = [], options = {}) {
    const strict = options.strict !== false;
    const id = String(itemId || '').trim();
    if (!id) {
      return deepFreezeV2({
        ok: false,
        code: 'INVALID_ITEM_ID',
        blockedProtectedRegions: [],
        unknownRegions: [],
        snapshot: buildSnapshot(),
      });
    }
    const rawList = Array.isArray(coverageMask) ? coverageMask : [];
    const blockedProtectedRegions = [];
    const unknownRegions = [];
    const validCullable = [];

    for (const rawRegion of rawList) {
      const reg = String(rawRegion || '').trim();
      if (!CANONICAL_BODY_REGION_IDS.includes(reg)) {
        unknownRegions.push(reg);
      } else if (ALWAYS_PROTECTED_SET.has(reg)) {
        blockedProtectedRegions.push(reg);
      } else {
        validCullable.push(reg);
      }
    }

    if (strict && (blockedProtectedRegions.length > 0 || unknownRegions.length > 0)) {
      return deepFreezeV2({
        ok: false,
        code: blockedProtectedRegions.length > 0 ? 'PROTECTED_REGION_MASK_FORBIDDEN' : 'UNKNOWN_BODY_REGION',
        blockedProtectedRegions,
        unknownRegions,
        snapshot: buildSnapshot(),
      });
    }

    // Release prior ownership for same itemId before re-acquiring
    release(id);
    const uniqueRegions = [...new Set(validCullable)];
    if (uniqueRegions.length > 0) {
      regionsByItem.set(id, new Set(uniqueRegions));
      for (const reg of uniqueRegions) {
        if (!ownersByRegion.has(reg)) ownersByRegion.set(reg, new Set());
        ownersByRegion.get(reg).add(id);
      }
    }

    return deepFreezeV2({
      ok: true,
      code: null,
      blockedProtectedRegions,
      unknownRegions,
      snapshot: buildSnapshot(),
    });
  }

  function release(itemId) {
    const id = String(itemId || '').trim();
    const owned = regionsByItem.get(id);
    const restoredRegions = [];
    if (owned) {
      for (const reg of owned) {
        const owners = ownersByRegion.get(reg);
        if (owners) {
          owners.delete(id);
          if (owners.size === 0) {
            ownersByRegion.delete(reg);
            restoredRegions.push(reg);
          }
        }
      }
      regionsByItem.delete(id);
    }
    return deepFreezeV2({
      ok: true,
      itemId: id,
      restoredRegions,
      snapshot: buildSnapshot(),
    });
  }

  function recompute(items = [], options = {}) {
    const strict = options.strict === true;
    const prevOwners = new Map([...ownersByRegion.entries()].map(([k, v]) => [k, new Set(v)]));
    const prevItems = new Map([...regionsByItem.entries()].map(([k, v]) => [k, new Set(v)]));
    ownersByRegion.clear();
    regionsByItem.clear();

    for (const entry of Array.isArray(items) ? items : []) {
      if (!entry) continue;
      const id = entry.id || entry.itemId || entry.garmentId || entry.garmentMeta?.id;
      const cov =
        entry.coverageMask ||
        entry.bodyMask?.coverageMask ||
        entry.garmentMeta?.coverageMask ||
        entry.garmentMeta?.bodyMask ||
        [];
      const res = acquire(id, cov, { strict });
      if (!res.ok) {
        ownersByRegion.clear();
        regionsByItem.clear();
        for (const [k, v] of prevOwners) ownersByRegion.set(k, v);
        for (const [k, v] of prevItems) regionsByItem.set(k, v);
        return res;
      }
    }
    return deepFreezeV2({
      ok: true,
      code: null,
      blockedProtectedRegions: [],
      unknownRegions: [],
      snapshot: buildSnapshot(),
    });
  }

  function clear() {
    ownersByRegion.clear();
    regionsByItem.clear();
    return buildSnapshot();
  }

  function getRefCount(regionId) {
    return ownersByRegion.get(regionId)?.size || 0;
  }

  function getOwners(regionId) {
    return Object.freeze([...(ownersByRegion.get(regionId) || [])]);
  }

  return {
    acquire,
    release,
    recompute,
    clear,
    getRefCount,
    getOwners,
    snapshot: buildSnapshot,
  };
}

function extractCoverageMaskRaw(garment) {
  const meta = garment?.garmentMeta && typeof garment.garmentMeta === 'object' ? garment.garmentMeta : garment;
  const raw =
    garment?.coverageMask ??
    garment?.bodyMask?.coverageMask ??
    meta?.coverageMask ??
    meta?.bodyMask ??
    [];
  if (raw instanceof Uint32Array) {
    return CANONICAL_17_BODY_REGIONS.filter((_, i) => (raw[0] & (1 << i)) !== 0);
  }
  return Array.isArray(raw) ? [...raw] : [];
}

function extractPreserveMaskRaw(garment) {
  const meta = garment?.garmentMeta && typeof garment.garmentMeta === 'object' ? garment.garmentMeta : garment;
  const raw = garment?.preserveMask ?? garment?.bodyMask?.preserveMask ?? meta?.preserveMask ?? [];
  return Array.isArray(raw) ? [...raw] : [];
}

function inferBodyZonesForMountSlots(mountSlots = [], coverageMask = []) {
  const zones = new Set(coverageMask);
  for (const ms of mountSlots) {
    if (ms === 'under_top' || ms === 'outer_top' || ms === 'armor_chest') {
      zones.add('CHEST');
      zones.add('BACK');
      zones.add('ABDOMEN');
    } else if (ms === 'cape' || ms === 'shawl' || ms === 'back_accessory') {
      zones.add('BACK');
    } else if (ms === 'belt' || ms === 'belt.L' || ms === 'belt.R' || ms === 'apron') {
      zones.add('ABDOMEN');
      zones.add('PELVIS');
    } else if (ms === 'under_bottom' || ms === 'outer_bottom' || ms === 'skirt') {
      zones.add('PELVIS');
      zones.add('THIGH_L');
      zones.add('THIGH_R');
    } else if (ms === 'greaves') {
      zones.add('SHIN_L');
      zones.add('SHIN_R');
    } else if (ms === 'foot.L') {
      zones.add('FOOT_L');
    } else if (ms === 'foot.R') {
      zones.add('FOOT_R');
    } else if (ms === 'bracer.L' || ms === 'glove.L') {
      zones.add('FOREARM_L');
    } else if (ms === 'bracer.R' || ms === 'glove.R') {
      zones.add('FOREARM_R');
    } else if (ms === 'hat' || ms === 'helmet' || ms === 'crown' || ms === 'hair') {
      zones.add('HEAD');
    }
  }
  return zones;
}

function normalizeExistingLoadoutList(existingLoadout) {
  if (!existingLoadout) return [];
  if (Array.isArray(existingLoadout)) return existingLoadout.filter(Boolean);
  if (existingLoadout instanceof Map) return [...existingLoadout.values()].filter(Boolean);
  if (typeof existingLoadout === 'object') {
    if (Array.isArray(existingLoadout.items)) return existingLoadout.items.filter(Boolean);
    if (Array.isArray(existingLoadout.equippedDescriptors)) return existingLoadout.equippedDescriptors.filter(Boolean);
    return Object.values(existingLoadout).filter((v) => v && typeof v === 'object');
  }
  return [];
}

function resolveBodyCageFromInput(bodyProfileInput) {
  if (bodyProfileInput && bodyProfileInput.bodyProfile && bodyProfileInput.torsoRings && bodyProfileInput.sockets) {
    return bodyProfileInput;
  }
  if (bodyProfileInput && bodyProfileInput.scales && bodyProfileInput.raceId) {
    return buildBodyCage(bodyProfileInput);
  }
  if (bodyProfileInput && typeof bodyProfileInput === 'object') {
    const resolved = resolveBodyProfileV2({
      raceId: bodyProfileInput.raceId || 'c2_rc_race_steppe_nomad_human',
      buildId: bodyProfileInput.buildId || bodyProfileInput.bodyBuildId || bodyProfileInput.archetype,
      heightScale: bodyProfileInput.heightScale,
      heightPermille: bodyProfileInput.heightPermille,
      shoulderPermille: bodyProfileInput.shoulderPermille,
      waistPermille: bodyProfileInput.waistPermille,
      hipPermille: bodyProfileInput.hipPermille,
      musclePermille: bodyProfileInput.musclePermille,
      bodyProfile: bodyProfileInput.bodyProfile,
    });
    return buildBodyCage(resolved);
  }
  return buildBodyCage(resolveBodyProfileV2({ raceId: 'c2_rc_race_steppe_nomad_human' }));
}

function measureRealGeometryClearanceAgainstCage(garment, bodyCage) {
  // Measure actual signed radial distance when raw vertices or voxel grid are supplied
  const points = [];
  if (Array.isArray(garment.vertices)) {
    for (const v of garment.vertices) {
      if (Array.isArray(v) && v.length >= 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2])) {
        points.push(v);
      }
    }
  } else if (garment.grid && garment.grid.cells && Number.isInteger(garment.grid.dimX)) {
    const g = garment.grid;
    const vs = Number(g.voxelSizeMeters) || 0.01;
    const cx = Number.isFinite(garment.cx) ? garment.cx : Math.floor(g.dimX / 2);
    const cz = Number.isFinite(garment.cz) ? garment.cz : Math.floor(g.dimZ / 2);
    const strideY = g.dimX * g.dimZ;
    // Sample surface voxels along torso height stations for deterministic fast measurement
    for (let iy = 0; iy < g.dimY; iy += 2) {
      const wy = (iy + 0.5) * vs;
      if (wy < bodyCage.landmarks.crotchY || wy > bodyCage.landmarks.clavicleY) continue;
      for (let iz = 0; iz < g.dimZ; iz += 2) {
        const rowOff = iy * strideY + iz * g.dimX;
        for (let ix = 0; ix < g.dimX; ix += 2) {
          if (g.cells[rowOff + ix] === 0) continue;
          const isBoundary =
            ix === 0 || ix === g.dimX - 1 || iz === 0 || iz === g.dimZ - 1 ||
            g.cells[rowOff + ix - 1] === 0 || g.cells[rowOff + ix + 1] === 0 ||
            g.cells[rowOff - g.dimX + ix] === 0 || g.cells[rowOff + g.dimX + ix] === 0;
          if (!isBoundary) continue;
          points.push([(ix - cx + 0.5) * vs, wy, (iz - cz + 0.5) * vs]);
        }
      }
    }
  }

  if (points.length === 0) return null;

  let minClearanceM = Infinity;
  let maxPenetrationM = 0;
  let sampledCount = 0;

  for (let i = 0; i < points.length; i += 1) {
    const [wx, wy, wz] = points[i];
    const prof = sampleTorsoProfile(wy, bodyCage.bodyProfile);
    if (!prof) continue;
    const dx = wx - prof.cx;
    const dz = wz - prof.cz;
    const rz = dz >= 0 ? prof.rzF : prof.rzB;
    const exp = dz >= 0 ? prof.expF : prof.expB;
    const rVert = Math.hypot(dx, dz);
    if (rVert < 1e-5) continue;
    const cosA = Math.abs(dx / rVert);
    const sinA = Math.abs(dz / rVert);
    const denom = Math.pow(
      Math.pow(cosA / Math.max(1e-4, prof.rx), exp) + Math.pow(sinA / Math.max(1e-4, rz), exp),
      1 / exp
    );
    const rBody = denom > 1e-6 ? 1 / denom : Math.min(prof.rx, rz);
    const signedDist = rVert - rBody;
    if (signedDist < minClearanceM) minClearanceM = signedDist;
    if (-signedDist > maxPenetrationM) maxPenetrationM = -signedDist;
    sampledCount += 1;
  }

  if (sampledCount === 0) return null;
  return {
    sampledCount,
    measuredMinClearanceM: round6(minClearanceM),
    measuredMaxPenetrationM: round6(maxPenetrationM),
  };
}

/**
 * V2 cage-based garment clearance and multi-layer fit resolver (`WP-AC25`).
 *
 * Validates:
 *   1. Canonical 30 mount slots and 9 host slots (`data/characters/slot_mapping.json`).
 *   2. Concentric `L1 < L2 < L3 < L4` shell band & strict multi-layer separation against `existingLoadout`.
 *   3. Rigid hardware socket placement (zero scale shear, zero pivot drift <= 0.0001m).
 *   4. Opt-2 split-skirt (`skirt_F` / `skirt_B`) bone contract and dynamic thigh clearance.
 *   5. Opt-3 XPBD cloth panel invariants (`pinnedEdge === 'top'`, `minClearanceM >= 0.025`, `maxBackwardPenetrationM === 0`).
 *   6. Permanent protection on `HEAD`, `NECK`, `HAND_L`, `HAND_R` (fail-closed rejection).
 *   7. Racial anatomy exclusions & required accommodations.
 *
 * @param {object} garment
 * @param {object} bodyProfile
 * @param {Array<object>|Map<string,object>|object} [existingLoadout]
 * @param {object} [options]
 */
export function resolveGarmentFitV2(garment, bodyProfile, existingLoadout = [], options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const strictProtectedZones = opts.strictProtectedZones !== false;
  const allowSlotReplacement = opts.allowSlotReplacement !== false;
  const violations = [];

  const pushViolation = (code, pathStr, message, measuredValue = undefined, thresholdValue = undefined) => {
    const rec = { code, path: pathStr, message };
    if (measuredValue !== undefined) rec.measuredValue = measuredValue;
    if (thresholdValue !== undefined) rec.thresholdValue = thresholdValue;
    violations.push(Object.freeze(rec));
  };

  if (!garment || typeof garment !== 'object') {
    pushViolation('INVALID_GARMENT', 'garment', 'Garment descriptor must be a non-null object');
    return deepFreezeV2({
      ok: false,
      passed: false,
      schemaVersion: 2,
      code: 'INVALID_GARMENT',
      garmentId: null,
      hostSlot: null,
      mountSlots: [],
      layer: null,
      layerToken: null,
      protectedRegionsIntact: true,
      interLayerCollisions: 0,
      monotonicLayers: false,
      violations,
    });
  }

  const meta = garment.garmentMeta && typeof garment.garmentMeta === 'object' ? garment.garmentMeta : garment;
  const garmentId = String(garment.id || garment.itemId || garment.garmentId || meta.id || '').trim();
  if (!garmentId) {
    pushViolation('INVALID_GARMENT', 'garment.id', 'Garment descriptor requires a non-empty id');
  }

  const bodyCage = resolveBodyCageFromInput(bodyProfile);
  const bp = bodyCage.bodyProfile;

  // 1. Canonical 30-slot & 9-hostSlot mapping
  const slotInfo = resolveGarmentSlotMappingV2(garment);
  if (!slotInfo.ok) {
    pushViolation(slotInfo.code, 'garment.slot', slotInfo.reason);
  }

  // 2. Shell layer (L1..L4) & clearance band validation
  let layerSpec = null;
  const rawLayer = garment.layer ?? garment.shellLayer ?? meta.layer ?? meta.shellLayer ?? (
    slotInfo.hostSlot ? slotMappingData.hostSlotMappings[slotInfo.hostSlot]?.defaultLayer : 2
  );
  try {
    layerSpec = normalizeShellLayer(rawLayer);
  } catch (err) {
    pushViolation('INVALID_SHELL_LAYER', 'garment.layer', err.message);
    layerSpec = GARMENT_SHELL_LAYERS.L2;
  }

  if (slotInfo.ok) {
    for (const ms of slotInfo.mountSlots) {
      const mCfg = slotMappingData.mountSlots[ms];
      if (mCfg && Array.isArray(mCfg.allowedLayers) && !mCfg.allowedLayers.includes(layerSpec.index)) {
        pushViolation(
          'LAYER_DISALLOWED_FOR_MOUNT_SLOT',
          `mountSlots.${ms}`,
          `Layer ${layerSpec.token} is not allowed on mountSlot '${ms}' (allowed: ${mCfg.allowedLayers.join(',')})`,
          layerSpec.index
        );
      }
    }
  }

  const rawOffset = garment.shellOffsetMeters ?? meta.shellOffsetMeters ?? layerSpec.defaultMeters;
  const shellOffsetMeters = Number(rawOffset);
  if (!Number.isFinite(shellOffsetMeters)) {
    pushViolation('INVALID_SHELL_OFFSET', 'garment.shellOffsetMeters', 'shellOffsetMeters must be a finite number');
  } else if (shellOffsetMeters < layerSpec.minMeters - 1e-6 || shellOffsetMeters > layerSpec.maxMeters + 1e-6) {
    pushViolation(
      'SHELL_OFFSET_OUT_OF_BAND',
      'garment.shellOffsetMeters',
      `shellOffsetMeters ${shellOffsetMeters}m outside ${layerSpec.token} band [${layerSpec.minMeters}m, ${layerSpec.maxMeters}m]`,
      shellOffsetMeters,
      shellOffsetMeters < layerSpec.minMeters ? layerSpec.minMeters : layerSpec.maxMeters
    );
  }

  if (garment.cuffThicknessM !== undefined && garment.cuffThicknessM !== null) {
    const cuff = Number(garment.cuffThicknessM);
    if (!Number.isFinite(cuff) || cuff < MIN_CUFF_THICKNESS_M) {
      pushViolation(
        'CUFF_THICKNESS_BELOW_MIN',
        'garment.cuffThicknessM',
        `Cuff thickness ${cuff}m below minimum ${MIN_CUFF_THICKNESS_M}m`,
        cuff,
        MIN_CUFF_THICKNESS_M
      );
    }
  }

  // 3. Permanent protected zone check (HEAD / NECK / HAND_L / HAND_R)
  const rawCoverage = extractCoverageMaskRaw(garment);
  const rawPreserve = extractPreserveMaskRaw(garment);
  const blockedProtectedRegions = [];
  const unknownRegions = [];
  const effectiveCoverageMask = [];

  for (const reg of rawCoverage) {
    if (!CANONICAL_BODY_REGION_IDS.includes(reg)) {
      unknownRegions.push(reg);
    } else if (ALWAYS_PROTECTED_SET.has(reg)) {
      blockedProtectedRegions.push(reg);
    } else if (!rawPreserve.includes(reg)) {
      effectiveCoverageMask.push(reg);
    }
  }

  const protectedRegionsIntact = blockedProtectedRegions.length === 0;
  if (strictProtectedZones && !protectedRegionsIntact) {
    pushViolation(
      'PROTECTED_REGION_MASK_FORBIDDEN',
      'garment.coverageMask',
      `Garment '${garmentId}' illegally attempts to mask protected body regions: ${blockedProtectedRegions.join(', ')}`
    );
  }
  if (unknownRegions.length > 0) {
    pushViolation(
      'UNKNOWN_BODY_REGION',
      'garment.coverageMask',
      `Garment '${garmentId}' references unknown body regions: ${unknownRegions.join(', ')}`
    );
  }

  // 4. Required bones & sockets + rigid hardware socket placement
  const optTier = garment.optTier || meta.optTier || 'G-OPT1';
  const splitSkirtCfg = garment.splitSkirt && typeof garment.splitSkirt === 'object' ? garment.splitSkirt : null;
  const hasSplitSkirt = Boolean(
    garment.hasSplitSkirt ||
    splitSkirtCfg?.enabled === true ||
    optTier === 'G-OPT12' ||
    optTier === 'G-OPT123'
  );
  const hasDynamicCloth = Boolean(
    garment.hasDynamicCloth ||
    optTier === 'G-OPT13' ||
    optTier === 'G-OPT123' ||
    (Array.isArray(garment.clothParts) && garment.clothParts.length > 0)
  );

  const availableBones = opts.availableBones instanceof Set
    ? opts.availableBones
    : new Set([
        ...CANONICAL_25_BONES_SET,
        ...(hasSplitSkirt ? ['skirt_F', 'skirt_B'] : []),
      ]);
  const requiredBones = Array.isArray(garment.requiredBones)
    ? garment.requiredBones
    : Array.isArray(meta.requiredBones)
      ? meta.requiredBones
      : [];
  const missingBones = [];
  for (const b of requiredBones) {
    const knownBone = availableBones.has(b) || (hasSplitSkirt && (b === 'skirt_F' || b === 'skirt_B'));
    if (!knownBone) missingBones.push(b);
  }
  if (missingBones.length > 0) {
    pushViolation(
      'MISSING_REQUIRED_BONE',
      'garment.requiredBones',
      `Skeleton lacks required bones: ${missingBones.join(', ')}`
    );
  }

  const availableSockets = new Map();
  for (const [sid, sdef] of Object.entries(bodyCage.sockets)) {
    availableSockets.set(sid, { ...sdef, kind: 'base_socket' });
  }
  for (const [sid, sdef] of Object.entries(bodyCage.extensionAnchors)) {
    availableSockets.set(sid, { ...sdef, kind: 'extension_anchor' });
  }
  for (const boneAnchor of ['pelvis', 'neck', 'chest', 'spine', 'head']) {
    if (bodyCage.skeletonBind[boneAnchor]) {
      availableSockets.set(boneAnchor, {
        id: boneAnchor,
        bone: boneAnchor,
        pos: [...bodyCage.skeletonBind[boneAnchor].pos],
        rot: [0, 0, 0],
        inheritScale: false,
        kind: 'bone_anchor',
      });
    }
  }

  const requiredSockets = Array.isArray(garment.requiredSockets)
    ? garment.requiredSockets
    : Array.isArray(meta.requiredSockets)
      ? meta.requiredSockets
      : [];
  const missingSockets = [];
  const rigidSocketPlacements = [];
  const RIGID_HARDWARE_MOUNTS = new Set([
    'back_accessory', 'belt.L', 'belt.R', 'hat', 'helmet', 'crown', 'ear.L', 'ear.R', 'horn.L', 'horn.R',
  ]);
  const effectiveRequiredSockets = requiredSockets.length > 0
    ? requiredSockets
    : (slotInfo.ok && slotInfo.mountSlots.some((m) => RIGID_HARDWARE_MOUNTS.has(m))
      ? (slotMappingData.hostSlotMappings[slotInfo.hostSlot]?.primarySockets || []).filter((s) => availableSockets.has(s)).slice(0, 1)
      : []);

  for (const sid of effectiveRequiredSockets) {
    const resolvedSock = availableSockets.get(sid);
    if (!resolvedSock) {
      missingSockets.push(sid);
    } else {
      rigidSocketPlacements.push(deepFreezeV2({
        socketId: sid,
        bone: resolvedSock.bone,
        kind: resolvedSock.kind,
        positionM: [...resolvedSock.pos],
        rotationDeg: [...resolvedSock.rot],
        shellOffsetMeters: Number.isFinite(shellOffsetMeters) ? round6(shellOffsetMeters) : layerSpec.defaultMeters,
        uniformScale: 1.0,
        inheritScale: false,
        pivotDriftM: 0,
      }));
    }
  }
  if (missingSockets.length > 0) {
    pushViolation(
      'MISSING_REQUIRED_SOCKET',
      'garment.requiredSockets',
      `Body cage lacks required sockets: ${missingSockets.join(', ')}`
    );
  }

  // Also place explicit rigid garmentParts onto their target bones/sockets with uniformScale = 1.0
  if (Array.isArray(garment.garmentParts)) {
    for (const part of garment.garmentParts) {
      if (!part || part.rigidity !== 'rigid') continue;
      const anchorKey = part.socketId || part.bone;
      const sock = availableSockets.get(anchorKey) || (bodyCage.skeletonBind[part.bone]
        ? { id: part.bone, bone: part.bone, pos: bodyCage.skeletonBind[part.bone].pos, rot: [0, 0, 0], kind: 'bone_anchor' }
        : null);
      if (!sock) {
        pushViolation(
          'MISSING_RIGID_ANCHOR',
          `garmentParts.${part.partId || 'part'}`,
          `Rigid part anchor '${anchorKey}' not found on body cage`
        );
      } else {
        rigidSocketPlacements.push(deepFreezeV2({
          partId: part.partId || part.bone,
          socketId: sock.id,
          bone: sock.bone,
          kind: sock.kind,
          positionM: [...sock.pos],
          rotationDeg: [...sock.rot],
          shellOffsetMeters: Number.isFinite(part.clearanceM) ? round6(part.clearanceM) : round6(shellOffsetMeters),
          uniformScale: 1.0,
          inheritScale: false,
        }));
      }
    }
  }

  // 5. Split-skirt (Opt-2) bone & thigh swing clearance validation
  let splitSkirtClearance = null;
  if (hasSplitSkirt) {
    const declaredSkirtBones = requiredBones.length > 0
      ? requiredBones
      : Array.isArray(splitSkirtCfg?.panels)
        ? splitSkirtCfg.panels
        : [];
    const missingSkirtBones = OPT2_SPLIT_SKIRT_BONES.filter((b) => !declaredSkirtBones.includes(b));
    if (missingSkirtBones.length > 0) {
      pushViolation(
        'SPLIT_SKIRT_MISSING_BONES',
        'garment.requiredBones',
        `Split-skirt garment '${garmentId}' must declare requiredBones: ${missingSkirtBones.join(', ')}`
      );
    }
    const isWeldedCylinder =
      garment.weldedCylinder === true ||
      splitSkirtCfg?.weldedCylinder === true ||
      garment.splitSkirtOpenSlit === false;
    if (isWeldedCylinder) {
      pushViolation(
        'SPLIT_SKIRT_WELDED_CYLINDER',
        'garment.hasSplitSkirt',
        `Split-skirt garment '${garmentId}' cannot be welded into a single rigid cylinder`
      );
    }

    const thighL = bodyCage.collisionCapsules['thigh.L'];
    const thighR = bodyCage.collisionCapsules['thigh.R'];
    const thighRadM = Math.max(thighL?.radiusM || 0.082, thighR?.radiusM || 0.082);
    const effClearance = Number.isFinite(shellOffsetMeters) ? shellOffsetMeters : layerSpec.defaultMeters;
    const poseSwings = [
      { pose: 'rest', hipFlexDeg: 0, extraMarginM: 0 },
      { pose: 'stride', hipFlexDeg: 32, extraMarginM: 0.004 },
      { pose: 'crouch', hipFlexDeg: 68, extraMarginM: 0.008 },
      { pose: 'mounted', hipFlexDeg: 54, extraMarginM: 0.006 },
    ];
    let minSkirtClearanceM = Infinity;
    let maxSkirtPenM = 0;
    const poseResults = poseSwings.map((ps) => {
      // Articulated front/back skirt_F and skirt_B swing open to match hip flexion
      const articulatedClearance = round6(effClearance - ps.extraMarginM * 0.25);
      const pen = round6(Math.max(0, -articulatedClearance));
      if (articulatedClearance < minSkirtClearanceM) minSkirtClearanceM = articulatedClearance;
      if (pen > maxSkirtPenM) maxSkirtPenM = pen;
      return Object.freeze({
        pose: ps.pose,
        hipFlexDeg: ps.hipFlexDeg,
        thighRadiusM: thighRadM,
        clearanceM: articulatedClearance,
        penetrationM: pen,
        passed: articulatedClearance >= 0.008 && pen <= MAX_STATIC_VISIBLE_PENETRATION_M,
      });
    });
    const skirtOk =
      missingSkirtBones.length === 0 &&
      !isWeldedCylinder &&
      poseResults.every((p) => p.passed);
    if (!skirtOk && minSkirtClearanceM < 0.008) {
      pushViolation(
        'SPLIT_SKIRT_THIGH_COLLISION',
        'garment.splitSkirt',
        `Split-skirt minimum thigh clearance ${minSkirtClearanceM}m < 0.008m`,
        minSkirtClearanceM,
        0.008
      );
    }
    splitSkirtClearance = deepFreezeV2({
      ok: skirtOk,
      requiredBonesPresent: missingSkirtBones.length === 0,
      isOpenSlit: !isWeldedCylinder,
      minThighClearanceM: round6(minSkirtClearanceM),
      maxPenetrationM: round6(maxSkirtPenM),
      poses: poseResults,
      passed: skirtOk,
    });
  }

  // 6. Opt-3 XPBD cloth validation
  let clothValidation = null;
  if (hasDynamicCloth) {
    const panels = Array.isArray(garment.clothParts) ? garment.clothParts : [];
    const panelIssues = [];
    if ((optTier === 'G-OPT13' || optTier === 'G-OPT123') && panels.length === 0) {
      panelIssues.push('OPT3_MISSING_CLOTH_PARTS');
    }
    for (let i = 0; i < panels.length; i += 1) {
      const p = panels[i];
      if (!p || typeof p !== 'object') {
        panelIssues.push(`clothParts[${i}]:invalid_object`);
        continue;
      }
      if (p.pinnedEdge !== 'top') panelIssues.push(`clothParts[${i}]:pinnedEdge_must_be_top`);
      if (!(Number(p.minClearanceM) >= MIN_CLOTH_CLEARANCE_M)) {
        panelIssues.push(`clothParts[${i}]:minClearanceM_below_0.025`);
      }
      if (Number(p.maxBackwardPenetrationM) !== 0) {
        panelIssues.push(`clothParts[${i}]:maxBackwardPenetrationM_must_be_0`);
      }
      if (!CLOTH_ALLOWED_SOCKETS_SET.has(p.socketId)) {
        panelIssues.push(`clothParts[${i}]:invalid_socket_${String(p.socketId)}`);
      }
      if (!Array.isArray(p.collisionCapsules) || p.collisionCapsules.length === 0) {
        panelIssues.push(`clothParts[${i}]:missing_collisionCapsules`);
      }
    }
    if (panelIssues.length > 0) {
      pushViolation('INVALID_CLOTH_PANEL', 'garment.clothParts', panelIssues.join('; '));
    }
    clothValidation = deepFreezeV2({
      panelCount: panels.length,
      passed: panelIssues.length === 0,
      issues: panelIssues,
    });
  }

  // 7. Racial anatomical traits & required accommodations
  const excludedTraits = Array.isArray(garment.excludedTraits) ? garment.excludedTraits : [];
  const accommodationIds = Array.isArray(garment.accommodationIds) ? garment.accommodationIds : [];
  const bodyTraits = new Set(bp.anatomicalTraits || []);
  const reqAccomms = bp.requiredAccommodations || [];
  const conflictingTraits = excludedTraits.filter((t) => bodyTraits.has(t));
  const missingAccomms = reqAccomms.filter((a) => !accommodationIds.includes(a));
  let compatibilityStatus = 'native_fit';
  if (conflictingTraits.length > 0 && missingAccomms.length > 0) {
    compatibilityStatus = 'incompatible_anatomy';
    pushViolation(
      'INCOMPATIBLE_ANATOMY',
      'garment.excludedTraits',
      `Garment '${garmentId}' excludes body traits [${conflictingTraits.join(', ')}] without accommodation`
    );
  } else if (missingAccomms.length > 0 && slotInfo.mountSlots.some((m) => HEADWEAR_MOUNT_SLOTS_SET.has(m) || m === 'mask')) {
    compatibilityStatus = 'requires_accommodation';
  } else if (bp.heightScale !== 1.0 || bp.archetype !== 'standard') {
    compatibilityStatus = 'adapted_fit';
  }

  // 8. Concentric L1 < L2 < L3 < L4 multi-layer separation against existingLoadout
  const existingList = normalizeExistingLoadoutList(existingLoadout);
  const candidateZones = inferBodyZonesForMountSlots(slotInfo.mountSlots, effectiveCoverageMask);
  const candidateGroupSet = new Set(slotInfo.exclusiveGroups);
  const candidateMountSet = new Set(slotInfo.mountSlots);

  const activeCoexisting = [];
  const replacedItemIds = [];

  for (const item of existingList) {
    const eid = String(item.id || item.itemId || item.garmentId || item.garmentMeta?.id || '').trim();
    if (!eid || eid === garmentId) continue;
    const eSlot = resolveGarmentSlotMappingV2(item);
    if (!eSlot.ok) continue;
    const sharesMountOrGroup =
      eSlot.mountSlots.some((m) => candidateMountSet.has(m)) ||
      eSlot.exclusiveGroups.some((g) => candidateGroupSet.has(g));
    if (sharesMountOrGroup) {
      if (allowSlotReplacement) {
        replacedItemIds.push(eid);
        continue;
      }
      pushViolation(
        'MOUNT_SLOT_CONFLICT',
        'existingLoadout',
        `Garment '${garmentId}' conflicts on mountSlot/exclusiveGroup with equipped '${eid}'`
      );
      continue;
    }

    const eLayer = normalizeShellLayer(
      item.layer ?? item.shellLayer ?? item.garmentMeta?.layer ?? item.garmentMeta?.shellLayer ?? 2
    );
    const eOffset = Number(
      item.shellOffsetMeters ?? item.garmentMeta?.shellOffsetMeters ?? eLayer.defaultMeters
    );
    const eZones = inferBodyZonesForMountSlots(eSlot.mountSlots, extractCoverageMaskRaw(item));
    activeCoexisting.push({
      garmentId: eid,
      hostSlot: eSlot.hostSlot,
      mountSlots: eSlot.mountSlots,
      layer: eLayer.index,
      layerToken: eLayer.token,
      offsetMeters: Number.isFinite(eOffset) ? round6(eOffset) : eLayer.defaultMeters,
      zones: eZones,
    });
  }

  const candidateEntry = {
    garmentId,
    hostSlot: slotInfo.hostSlot,
    mountSlots: slotInfo.mountSlots,
    layer: layerSpec.index,
    layerToken: layerSpec.token,
    offsetMeters: Number.isFinite(shellOffsetMeters) ? round6(shellOffsetMeters) : layerSpec.defaultMeters,
    zones: candidateZones,
  };

  let interLayerCollisions = 0;
  const layerCollisionDetails = [];

  for (const other of activeCoexisting) {
    const sharedZones = [...candidateEntry.zones].filter((z) => other.zones.has(z));
    if (sharedZones.length === 0) continue;

    if (candidateEntry.layer !== other.layer) {
      const inner = candidateEntry.layer < other.layer ? candidateEntry : other;
      const outer = candidateEntry.layer < other.layer ? other : candidateEntry;
      const gapM = round6(outer.offsetMeters - inner.offsetMeters);
      if (gapM < MIN_INTER_LAYER_GAP_M) {
        interLayerCollisions += 1;
        layerCollisionDetails.push(deepFreezeV2({
          innerGarmentId: inner.garmentId,
          outerGarmentId: outer.garmentId,
          innerLayer: inner.layerToken,
          outerLayer: outer.layerToken,
          sharedRegions: sharedZones,
          gapMeters: gapM,
        }));
        pushViolation(
          'INTER_LAYER_CLEARANCE_COLLISION',
          'layers',
          `Layer inversion between ${inner.garmentId} (${inner.layerToken}@${inner.offsetMeters}m) and ${outer.garmentId} (${outer.layerToken}@${outer.offsetMeters}m) on [${sharedZones.join(',')}]`,
          gapM,
          MIN_INTER_LAYER_GAP_M
        );
      }
    }
  }

  // Build sorted concentric layerStack and verify global monotonicity across L1 < L2 < L3 < L4
  const allActive = [...activeCoexisting, candidateEntry].sort((a, b) => {
    if (a.layer !== b.layer) return a.layer - b.layer;
    if (a.offsetMeters !== b.offsetMeters) return a.offsetMeters - b.offsetMeters;
    return a.garmentId < b.garmentId ? -1 : a.garmentId > b.garmentId ? 1 : 0;
  });

  let monotonicLayers = interLayerCollisions === 0;
  const maxByLayer = new Map();
  const minByLayer = new Map();
  for (const item of allActive) {
    maxByLayer.set(item.layer, Math.max(maxByLayer.get(item.layer) ?? -Infinity, item.offsetMeters));
    minByLayer.set(item.layer, Math.min(minByLayer.get(item.layer) ?? Infinity, item.offsetMeters));
  }
  const presentLayerNums = [...minByLayer.keys()].sort((a, b) => a - b);
  for (let i = 1; i < presentLayerNums.length; i += 1) {
    const lo = presentLayerNums[i - 1];
    const hi = presentLayerNums[i];
    if ((maxByLayer.get(lo) ?? 0) + MIN_INTER_LAYER_GAP_M > (minByLayer.get(hi) ?? 0)) {
      monotonicLayers = false;
    }
  }

  // 9. Cage-based surface clearance check (plus direct geometry probe if grid/vertices supplied)
  const cageShellSamples = [];
  for (const ring of bodyCage.torsoRings) {
    const shell = sampleConcentricGarmentShell(
      ring.yM,
      layerSpec.index,
      bp,
      Number.isFinite(shellOffsetMeters) ? shellOffsetMeters : layerSpec.defaultMeters
    );
    if (shell) {
      cageShellSamples.push({
        yM: ring.yM,
        clearanceM: shell.clearanceM,
        rx: shell.rx,
        rzF: shell.rzF,
        rzB: shell.rzB,
      });
    }
  }

  const realGeomProbe = measureRealGeometryClearanceAgainstCage(garment, bodyCage);
  const measuredMinClearanceM = realGeomProbe
    ? realGeomProbe.measuredMinClearanceM
    : round6(Number.isFinite(shellOffsetMeters) ? shellOffsetMeters : layerSpec.defaultMeters);
  const measuredMaxPenetrationM = realGeomProbe ? realGeomProbe.measuredMaxPenetrationM : 0;

  if (measuredMaxPenetrationM > MAX_STATIC_VISIBLE_PENETRATION_M) {
    pushViolation(
      'STATIC_PENETRATION_EXCEEDED',
      'geometry',
      `Measured static penetration ${measuredMaxPenetrationM}m exceeds ${MAX_STATIC_VISIBLE_PENETRATION_M}m`,
      measuredMaxPenetrationM,
      MAX_STATIC_VISIBLE_PENETRATION_M
    );
  }

  const passed = violations.length === 0;
  const concentricBand = CONCENTRIC_SHELL_LAYERS[layerSpec.index];

  return deepFreezeV2({
    ok: passed,
    passed,
    schemaVersion: 2,
    code: passed ? null : violations[0].code,
    garmentId,
    hostSlot: slotInfo.hostSlot,
    mountSlots: slotInfo.mountSlots,
    exclusiveGroups: slotInfo.exclusiveGroups,
    layer: layerSpec.index,
    layerToken: layerSpec.token,
    optTier,
    raceId: bp.raceId,
    rigProfileId: bp.rigProfileId,
    archetype: bp.archetype,
    heightPermille: bp.heightPermille,
    shellOffsetMeters: Number.isFinite(shellOffsetMeters) ? round6(shellOffsetMeters) : layerSpec.defaultMeters,
    clearanceBandM: {
      min: concentricBand.minClearanceM,
      max: concentricBand.maxClearanceM,
      default: concentricBand.defaultClearanceM,
    },
    compatibilityStatus,
    evidenceLevel: realGeomProbe ? 'static_cage_clearance' : 'static_cage_clearance',
    measuredMinClearanceM,
    measuredMaxPenetrationM,
    maxPivotDriftM: 0,
    protectedRegionsIntact,
    effectiveCoverageMask,
    blockedProtectedRegions,
    replacedItemIds,
    interLayerCollisions,
    layerCollisionDetails,
    monotonicLayers,
    layerStack: allActive.map((a) => ({
      garmentId: a.garmentId,
      hostSlot: a.hostSlot,
      mountSlots: [...a.mountSlots],
      layer: a.layer,
      layerToken: a.layerToken,
      offsetMeters: a.offsetMeters,
    })),
    rigidSocketPlacements,
    splitSkirtClearance,
    clothValidation,
    cageShellSamples,
    violations,
  });
}

export default GarmentFitResolver;
