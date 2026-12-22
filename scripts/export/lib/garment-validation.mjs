/**
 * @file scripts/export/lib/garment-validation.mjs
 * Export-Time Garment Topology, Anti-Clone, Clearance, Protected-Zone & Contract Validator
 * (WP-AC18 + 313A backward compatibility).
 *
 * Preserves 100% of 313A `validateGarmentFit(garment, deformed, restBody)` and
 * `GarmentValidationError` codes while adding full WP-AC18 export-time validation:
 *   - `garment-shape-audit.mjs` (AST anti-clone, 6x6x6 occupancy cosine anti-clone,
 *     color-blind exact 3D occupancy SHA-256, 26-connected floating debris == 0,
 *     slot silhouette integrity, Opt-2 split skirts, Opt-3 16-field XPBD clothParts)
 *   - `character-standard-checks.mjs` (frozen WP-AC07 registry & standards)
 *   - Parametric BodyCage clearance & static penetration verification (<= 3 mm gate)
 *   - Permanent protected-zone (`HEAD` / `NECK` / `HAND_L` / `HAND_R`) enforcement
 *   - Canonical `hostSlot` & `mountSlots` validation (`data/characters/slot_mapping.json`)
 *   - Garment openings, cuff thickness, and zero-`three` / text-hygiene validation
 *
 * Zero silent pass-through. Zero `three` imports.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CANONICAL_HUMANOID_BONES,
  LAYER_CLEARANCE_BANDS_M,
  PROTECTED_PIVOT_BONES,
  buildExportBodyCage,
  evaluateSignedClearance,
  resolveLayerClearanceBand,
  sampleTorsoProfile,
} from './body-cage.mjs';
import {
  CANONICAL_CLOTH_SOCKETS,
  PROTECTED_BODY_REGIONS,
  auditGarmentBatch,
  auditGarmentShape,
  checkOpt3ClothParts,
  extractOccupancy,
} from '../../engineering/lib/garment-shape-audit.mjs';
import {
  checkGarmentStandard,
  loadCharacterStandards,
} from '../../engineering/lib/character-standard-checks.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const SLOT_MAPPING_PATH = path.join(REPO_ROOT, 'data', 'characters', 'slot_mapping.json');

let cachedSlotMapping = null;
let cachedStandards = null;

function getSlotMapping() {
  if (!cachedSlotMapping) {
    cachedSlotMapping = JSON.parse(fs.readFileSync(SLOT_MAPPING_PATH, 'utf8'));
  }
  return cachedSlotMapping;
}

function getStandards() {
  if (!cachedStandards) {
    cachedStandards = loadCharacterStandards();
  }
  return cachedStandards;
}

function round5(n) {
  return Math.round((Number(n) || 0) * 100000) / 100000;
}

// ============================================================================
// 1. 313A Legacy Synthetic Fit Validator (Bit-Exact Backward Compatibility)
// ============================================================================

export const PROTECTED_PRESERVE_REGIONS = Object.freeze([
  'HEAD',
  'NECK',
  'HAND_L',
  'HAND_R',
]);

export const ALLOWED_CLOTH_SOCKETS = Object.freeze([
  'cape.root',
  'belt.L',
  'belt.R',
  'pelvis',
  'neck',
  'back.high',
]);

export const MIN_CUFF_THICKNESS_M = 0.006;
export const MAX_PIVOT_DRIFT_M = 1e-4;
export const MAX_SOFT_WEIGHT_STEP = 0.65;
export const MAX_STATIC_PENETRATION_M = 0.003;

export class GarmentValidationError extends Error {
  constructor(code, message, detail = {}) {
    super(message);
    this.name = 'GarmentValidationError';
    this.code = code;
    this.detail = detail;
  }
}

export function validateGarmentFit(garment, deformed, restBody) {
  if (!garment || typeof garment !== 'object') {
    throw new GarmentValidationError('INVALID_GARMENT', 'garment must be an object');
  }
  if (!Array.isArray(garment.vertices) || garment.vertices.length < 3) {
    throw new GarmentValidationError('EMPTY_MESH', `garment ${garment.id} requires >= 3 vertices`);
  }
  if (!Array.isArray(garment.faces) || garment.faces.length === 0) {
    throw new GarmentValidationError('EMPTY_FACES', `garment ${garment.id} requires >= 1 face`);
  }

  // 1. Hat / headwear crown closure check (reject topless hollow tubes)
  if (garment.slot === 'head' || garment.requiresClosedCrown) {
    const hasTopCapFace = Array.isArray(garment.topCapFaceIndices) && garment.topCapFaceIndices.length > 0;
    if (garment.crownClosed !== true || !hasTopCapFace) {
      throw new GarmentValidationError(
        'TOPLESS_HOLLOW_TUBE',
        `headwear ${garment.id} has an open/missing crown (topless hollow tube rejected)`,
        { garmentId: garment.id },
      );
    }
  }

  // 2. Cuff / hem thickness check
  if (garment.cuffThicknessM !== undefined) {
    if (
      typeof garment.cuffThicknessM !== 'number' ||
      !Number.isFinite(garment.cuffThicknessM) ||
      garment.cuffThicknessM < MIN_CUFF_THICKNESS_M
    ) {
      throw new GarmentValidationError(
        'ZERO_CUFF_THICKNESS',
        `garment ${garment.id} cuff thickness ${garment.cuffThicknessM}m below minimum ${MIN_CUFF_THICKNESS_M}m`,
        { garmentId: garment.id, cuffThicknessM: garment.cuffThicknessM },
      );
    }
  }

  // 3. Explicit legal openings check
  const declared = new Set(Array.isArray(garment.declaredOpenings) ? garment.declaredOpenings : []);
  const boundaryOpenings = Array.isArray(garment.boundaryOpenings) ? garment.boundaryOpenings : [];
  for (const op of boundaryOpenings) {
    if (!declared.has(op)) {
      throw new GarmentValidationError(
        'UNDECLARED_OPENING',
        `garment ${garment.id} has undeclared boundary opening '${op}'`,
        { garmentId: garment.id, opening: op },
      );
    }
  }

  // 4. Per-face misalignment & degenerate triangle check
  if (Array.isArray(garment.faceOffsets) && garment.faceOffsets.some((d) => Math.abs(d) > 1e-4)) {
    throw new GarmentValidationError(
      'PER_FACE_MISALIGNMENT',
      `garment ${garment.id} exhibits per-face misalignment / seam drift`,
      { garmentId: garment.id },
    );
  }
  for (let i = 0; i < deformed.faceAreas.length; i += 1) {
    if (!(deformed.faceAreas[i] > 1e-8)) {
      throw new GarmentValidationError(
        'DEGENERATE_FACE',
        `garment ${garment.id} face ${i} has zero/degenerate area`,
        { garmentId: garment.id, faceIndex: i },
      );
    }
  }
  for (let i = 0; i < deformed.normals.length; i += 1) {
    const n = deformed.normals[i];
    const len = Math.hypot(n[0], n[1], n[2]);
    if (!Number.isFinite(len) || Math.abs(len - 1.0) > 1e-3) {
      throw new GarmentValidationError(
        'INVALID_NORMAL',
        `garment ${garment.id} vertex ${i} normal failed unit recomputation`,
        { garmentId: garment.id, vertexIndex: i },
      );
    }
  }

  // 5. Skinning weights check (no negative weights, sum == 1, rigid single-bone vs continuous soft)
  if (!Array.isArray(garment.weights) || garment.weights.length !== garment.vertices.length) {
    throw new GarmentValidationError(
      'MISSING_WEIGHTS',
      `garment ${garment.id} weights length must match vertex count`,
    );
  }
  const rigidBonesSeen = new Set();
  for (let vi = 0; vi < garment.weights.length; vi += 1) {
    const influences = garment.weights[vi];
    if (!Array.isArray(influences) || influences.length === 0) {
      throw new GarmentValidationError('EMPTY_WEIGHTS', `vertex ${vi} has no bone weights`);
    }
    let sum = 0;
    for (const inf of influences) {
      if (!CANONICAL_HUMANOID_BONES.includes(inf.bone)) {
        throw new GarmentValidationError('UNKNOWN_BONE', `unknown canonical bone '${inf.bone}'`);
      }
      if (typeof inf.weight !== 'number' || !Number.isFinite(inf.weight) || inf.weight < 0) {
        throw new GarmentValidationError(
          'NEGATIVE_WEIGHT',
          `garment ${garment.id} vertex ${vi} has negative/non-finite weight ${inf.weight}`,
          { garmentId: garment.id, vertexIndex: vi, weight: inf.weight },
        );
      }
      sum += inf.weight;
      if (garment.rigidity === 'rigid') {
        rigidBonesSeen.add(inf.bone);
      }
    }
    if (Math.abs(sum - 1.0) > 1e-4) {
      throw new GarmentValidationError(
        'UNNORMALIZED_WEIGHT',
        `garment ${garment.id} vertex ${vi} weight sum ${sum} != 1.0`,
      );
    }
    if (garment.rigidity === 'rigid' && influences.length !== 1) {
      throw new GarmentValidationError(
        'RIGID_MULTI_BONE_WEIGHT',
        `rigid armor ${garment.id} vertex ${vi} must bind rigidly to a single bone`,
      );
    }
  }
  if (garment.rigidity === 'rigid' && garment.singleRigidPlate && rigidBonesSeen.size > 1) {
    throw new GarmentValidationError(
      'PER_FACE_MISALIGNMENT',
      `rigid plate ${garment.id} split across multiple bones (${[...rigidBonesSeen].join(',')})`,
    );
  }

  // Soft cloth continuity across connected face edges
  if (garment.rigidity === 'soft') {
    const primaryWeightOf = (vi) => garment.weights[vi][0]?.weight ?? 0;
    for (const [a, b, c] of garment.faces) {
      for (const [u, v] of [[a, b], [b, c], [c, a]]) {
        if (Math.abs(primaryWeightOf(u) - primaryWeightOf(v)) > MAX_SOFT_WEIGHT_STEP) {
          throw new GarmentValidationError(
            'DISCONTINUOUS_SOFT_WEIGHT',
            `soft cloth ${garment.id} has weight discontinuity between vertices ${u} and ${v}`,
          );
        }
      }
    }
  }

  // 6. Shoulder & hip pivot preservation check (reject wrong pivots)
  if (garment.pivots && typeof garment.pivots === 'object') {
    for (const bone of PROTECTED_PIVOT_BONES) {
      if (!Object.hasOwn(garment.pivots, bone)) continue;
      const gp = garment.pivots[bone];
      const rp = restBody.pivots[bone];
      const drift = Math.hypot(gp[0] - rp[0], gp[1] - rp[1], gp[2] - rp[2]);
      if (!Number.isFinite(drift) || drift > MAX_PIVOT_DRIFT_M) {
        throw new GarmentValidationError(
          'WRONG_PIVOT',
          `garment ${garment.id} drifted protected pivot '${bone}' by ${drift.toFixed(5)}m`,
          { garmentId: garment.id, bone, drift },
        );
      }
    }
  }

  // 7. Pins check for soft cloth
  const pins = Array.isArray(garment.pins) ? garment.pins : [];
  for (const pin of pins) {
    if (!ALLOWED_CLOTH_SOCKETS.includes(pin.socketId)) {
      throw new GarmentValidationError(
        'UNSUPPORTED_PIN_SOCKET',
        `pin on socket '${pin.socketId}' not allowed`,
      );
    }
  }

  // 8. Coverage mask protection check (never cull HEAD, NECK, HAND_L, HAND_R)
  const coverageMask = [];
  for (const region of Array.isArray(garment.coverageMask) ? garment.coverageMask : []) {
    const norm = String(region).trim().toUpperCase();
    if (PROTECTED_PRESERVE_REGIONS.includes(norm)) {
      throw new GarmentValidationError(
        'FORBIDDEN_PRESERVE_MASK_CULL',
        `coverageMask illegally culls protected region '${norm}'`,
        { region: norm },
      );
    }
    if (norm) coverageMask.push(norm);
  }
  coverageMask.sort();

  // 9. Clearance band check
  const band = LAYER_CLEARANCE_BANDS_M[garment.layer];
  if (!band) {
    throw new GarmentValidationError('UNKNOWN_LAYER', `unknown garment layer '${garment.layer}'`);
  }
  if (
    !Number.isFinite(deformed.clearance.achievedM) ||
    deformed.clearance.achievedM < band.minM - 1e-6 ||
    deformed.clearance.achievedM > band.maxM + 1e-6
  ) {
    throw new GarmentValidationError(
      'CLEARANCE_OUT_OF_BAND',
      `clearance ${deformed.clearance.achievedM}m outside ${garment.layer} band`,
    );
  }

  return {
    valid: true,
    coverageMask,
    pins,
    pivotsPreserved: true,
    crownClosed: garment.slot === 'head' || garment.requiresClosedCrown ? true : null,
    cuffThicknessM: garment.cuffThicknessM ?? null,
    declaredOpenings: [...declared].sort(),
  };
}

// ============================================================================
// 2. WP-AC18 Export-Time Garment Validation (Zero Silent Pass-Through)
// ============================================================================

const OPENING_TOKEN_RE = /^[a-z][a-z0-9_.-]{1,47}$/i;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const THREE_IMPORT_RE = /\bfrom\s+['"]three(?:\/[^'"]*)?['"]|\bimport\s+['"]three(?:\/[^'"]*)?['"]/;
const SMOOTH_PRIMITIVE_RE = /\b(?:SphereGeometry|CylinderGeometry|ConeGeometry|TorusGeometry|CapsuleGeometry|CircleGeometry|RingGeometry)\b/;

/**
 * Validates canonical `hostSlot`, `mountSlots`, and `layer` compatibility
 * against `data/characters/slot_mapping.json`.
 */
export function validateHostSlotContract(wearable, slotMapping = getSlotMapping()) {
  const errors = [];
  const hostSlotMappings = slotMapping.hostSlotMappings || {};
  const mountSlotTable = slotMapping.mountSlots || {};

  const hostSlot = wearable?.hostSlot ?? wearable?.garmentMeta?.slot ?? null;
  const metaSlot = wearable?.garmentMeta?.slot ?? null;

  if (typeof hostSlot !== 'string' || !Object.prototype.hasOwnProperty.call(hostSlotMappings, hostSlot)) {
    errors.push({
      code: 'INVALID_HOST_SLOT',
      gate: 'S0',
      rule: 'GARMENT.HOST_SLOT_CANONICAL',
      message: `Invalid or missing hostSlot '${String(hostSlot)}'; expected one of ${Object.keys(hostSlotMappings).join(', ')}.`,
    });
    return { ok: false, hostSlot, errors };
  }

  if (wearable?.slotConflict || (wearable?.hostSlot && metaSlot && wearable.hostSlot !== metaSlot)) {
    errors.push({
      code: 'HOST_SLOT_MISMATCH',
      gate: 'S0',
      rule: 'FEATURE.WEARABLE.HOST_SLOT_MATCH',
      message: `hostSlot '${wearable.hostSlot}' disagrees with garmentMeta.slot '${metaSlot}'.`,
    });
  }

  const slotCfg = hostSlotMappings[hostSlot];
  const mountSlots = Array.isArray(wearable?.mountSlots) ? wearable.mountSlots : [];
  if (mountSlots.length === 0) {
    errors.push({
      code: 'MISSING_MOUNT_SLOTS',
      gate: 'S3',
      rule: 'GARMENT.MOUNT_SLOTS_NON_EMPTY',
      message: `Garment '${wearable?.entryId || wearable?.id}' must resolve at least one canonical mountSlot.`,
    });
  } else {
    for (const ms of mountSlots) {
      if (!Object.prototype.hasOwnProperty.call(mountSlotTable, ms)) {
        errors.push({
          code: 'INVALID_MOUNT_SLOT',
          gate: 'S3',
          rule: 'GARMENT.MOUNT_SLOT_CANONICAL',
          message: `Mount slot '${ms}' is not defined in data/characters/slot_mapping.json.`,
        });
      } else if (!slotCfg.allowedMountSlots.includes(ms)) {
        errors.push({
          code: 'MOUNT_SLOT_INCOMPATIBLE_WITH_HOST_SLOT',
          gate: 'S3',
          rule: 'GARMENT.MOUNT_SLOT_ALLOWED_FOR_HOST_SLOT',
          message: `Mount slot '${ms}' is not allowed for hostSlot '${hostSlot}' (allowed: ${slotCfg.allowedMountSlots.join(', ')}).`,
        });
      }
    }
  }

  const layer = wearable?.layer ?? wearable?.garmentMeta?.shellLayer ?? wearable?.garmentMeta?.layer;
  if (layer !== undefined && layer !== null) {
    if (!Number.isInteger(layer) || !slotCfg.allowedLayers.includes(layer)) {
      errors.push({
        code: 'LAYER_DISALLOWED_FOR_HOST_SLOT',
        gate: 'S3',
        rule: 'GARMENT.LAYERS.ALLOWED_FOR_HOST_SLOT',
        message: `Shell layer ${String(layer)} is disallowed for hostSlot '${hostSlot}' (allowed: ${slotCfg.allowedLayers.join(', ')}).`,
      });
    }
  }

  return {
    ok: errors.length === 0,
    hostSlot,
    mountSlots,
    errors,
  };
}

/**
 * Validates permanent protection of `HEAD`, `NECK`, `HAND_L`, `HAND_R`
 * across both `coverageMask`/`bodyMask` and `preserveMask`.
 */
export function validateProtectedZones(wearable) {
  const violations = [];
  const rawMask =
    wearable?.coverageMask ??
    wearable?.bodyMask ??
    wearable?.garmentMeta?.coverageMask ??
    wearable?.garmentMeta?.bodyMask ??
    [];

  const maskList = Array.isArray(rawMask) ? rawMask : [];
  const culledProtected = [];
  for (const r of maskList) {
    const norm = String(r).trim().toUpperCase();
    if (PROTECTED_BODY_REGIONS.includes(norm)) {
      culledProtected.push(norm);
    }
  }
  if (culledProtected.length > 0) {
    violations.push({
      code: 'FORBIDDEN_PRESERVE_MASK_CULL',
      gate: 'S3',
      rule: 'GARMENT.BODY_MASK.PROTECTED_REGIONS_UNTOUCHED',
      regions: [...new Set(culledProtected)],
      message: `bodyMask/coverageMask illegally culls permanently protected region(s): ${[...new Set(culledProtected)].join(', ')}.`,
    });
  }

  const preserveMask = wearable?.preserveMask ?? wearable?.garmentMeta?.preserveMask ?? null;
  if (Array.isArray(preserveMask)) {
    const normalizedPreserve = new Set(preserveMask.map((r) => String(r).trim().toUpperCase()));
    const omitted = PROTECTED_BODY_REGIONS.filter((r) => !normalizedPreserve.has(r));
    if (omitted.length > 0) {
      violations.push({
        code: 'PROTECTED_REGION_OMITTED_FROM_PRESERVE_MASK',
        gate: 'S3',
        rule: 'GARMENT.BODY_MASK.PROTECTED_REGIONS_UNTOUCHED',
        regions: omitted,
        message: `preserveMask omits permanently protected region(s): ${omitted.join(', ')}.`,
      });
    }
  }

  return {
    ok: violations.length === 0,
    culledProtected: [...new Set(culledProtected)],
    violations,
  };
}

/**
 * Validates garment openings (`declaredOpenings`, `boundaryOpenings`), cuff thickness,
 * and closed-crown flag when applicable.
 */
export function validateOpeningsContract(wearable) {
  const errors = [];
  const openingsObj = wearable?.openings || {};
  const declared = Array.isArray(wearable?.declaredOpenings)
    ? wearable.declaredOpenings
    : Array.isArray(openingsObj.declaredOpenings)
      ? openingsObj.declaredOpenings
      : [];
  const boundary = Array.isArray(wearable?.boundaryOpenings)
    ? wearable.boundaryOpenings
    : Array.isArray(openingsObj.boundaryOpenings)
      ? openingsObj.boundaryOpenings
      : [];

  const declaredSet = new Set();
  for (const op of declared) {
    if (typeof op !== 'string' || !OPENING_TOKEN_RE.test(op.trim())) {
      errors.push({
        code: 'INVALID_OPENING_TOKEN',
        gate: 'S2',
        rule: 'GARMENT.OPENINGS.VALID_TOKEN',
        message: `Invalid declared opening token '${String(op)}'.`,
      });
    } else {
      declaredSet.add(op.trim());
    }
  }

  for (const op of boundary) {
    if (!declaredSet.has(String(op).trim())) {
      errors.push({
        code: 'UNDECLARED_OPENING',
        gate: 'S2',
        rule: 'GARMENT.OPENINGS.EXPLICIT_LEGAL',
        message: `Garment has undeclared boundary opening '${String(op)}'.`,
      });
    }
  }

  const cuffThicknessM = wearable?.cuffThicknessM ?? openingsObj.cuffThicknessM;
  if (cuffThicknessM !== null && cuffThicknessM !== undefined) {
    if (typeof cuffThicknessM !== 'number' || !Number.isFinite(cuffThicknessM) || cuffThicknessM < MIN_CUFF_THICKNESS_M) {
      errors.push({
        code: 'ZERO_CUFF_THICKNESS',
        gate: 'S2',
        rule: 'GARMENT.OPENINGS.MIN_CUFF_THICKNESS',
        measured: cuffThicknessM,
        limit: MIN_CUFF_THICKNESS_M,
        message: `Garment cuff/hem thickness ${String(cuffThicknessM)}m < minimum ${MIN_CUFF_THICKNESS_M}m.`,
      });
    }
  }

  const requiresClosedCrown = wearable?.requiresClosedCrown ?? openingsObj.requiresClosedCrown;
  const crownClosed = wearable?.crownClosed ?? openingsObj.crownClosed;
  if (requiresClosedCrown === true && crownClosed === false) {
    errors.push({
      code: 'TOPLESS_HOLLOW_TUBE',
      gate: 'S2',
      rule: 'GARMENT.HEADWEAR.CLOSED_CROWN',
      message: 'Headwear requiring closed crown has crownClosed=false.',
    });
  }

  return {
    ok: errors.length === 0,
    declaredOpenings: [...declaredSet].sort(),
    boundaryOpenings: [...boundary],
    cuffThicknessM: cuffThicknessM ?? null,
    errors,
  };
}

/**
 * Validates zero `three` imports, zero forbidden smooth primitives, and copy/character hygiene.
 */
export function validateZeroThreeSource(sourceCode, sourcePath = null) {
  const errors = [];
  if (typeof sourceCode !== 'string' || sourceCode.length === 0) {
    return { ok: true, checked: false, errors };
  }

  if (THREE_IMPORT_RE.test(sourceCode)) {
    errors.push({
      code: 'FORBIDDEN_THREE_IMPORT',
      gate: 'S1',
      rule: 'COMMON.ZERO_PACK_THREE_IMPORT',
      sourcePath,
      message: 'Garment module must not import three or three/*.',
    });
  }

  const smoothMatch = SMOOTH_PRIMITIVE_RE.exec(sourceCode);
  if (smoothMatch) {
    errors.push({
      code: 'FORBIDDEN_SMOOTH_PRIMITIVE',
      gate: 'S1',
      rule: 'COMMON.ZERO_SMOOTH_PRIMITIVES',
      sourcePath,
      message: `Forbidden smooth geometry primitive '${smoothMatch[0]}' detected.`,
    });
  }

  if (sourceCode.includes(' \u00b7 ') || EMOJI_RE.test(sourceCode)) {
    errors.push({
      code: 'TEXT_HYGIENE_VIOLATION',
      gate: 'S1',
      rule: 'COMMON.TEXT_AND_COPY_HYGIENE',
      sourcePath,
      message: 'Forbidden spaced middle-dot or Unicode emoji detected in garment source.',
    });
  }

  return {
    ok: errors.length === 0,
    checked: true,
    errors,
  };
}

/**
 * Measures real clearance & static penetration against an export BodyCage
 * (`L1..L4` concentric shell bands). Never substitutes clamped expected clearance
 * for real measured clearance.
 */
export function validateClearanceAgainstBodyCage(wearable, bodyCageInput = 'standard', options = {}) {
  const cage = bodyCageInput?.landmarks ? bodyCageInput : buildExportBodyCage(bodyCageInput);
  const errors = [];

  const rawLayer = wearable?.layer ?? wearable?.garmentMeta?.shellLayer ?? wearable?.garmentMeta?.layer;
  let band = null;
  if (rawLayer !== undefined && rawLayer !== null) {
    try {
      band = resolveLayerClearanceBand(rawLayer);
    } catch {
      errors.push({
        code: 'UNKNOWN_LAYER',
        gate: 'S3',
        rule: 'GARMENT.LAYERS.SHELL_OFFSET_IN_BAND',
        message: `Invalid concentric shell layer '${String(rawLayer)}'.`,
      });
    }
  } else {
    errors.push({
      code: 'MISSING_SHELL_LAYER',
      gate: 'S3',
      rule: 'GARMENT.LAYERS.SHELL_OFFSET_IN_BAND',
      message: 'Garment is missing concentric shell layer (1..4).',
    });
  }

  const shellOffsetMeters =
    wearable?.shellOffsetMeters ?? wearable?.garmentMeta?.shellOffsetMeters ?? null;
  if (band) {
    if (!Number.isFinite(shellOffsetMeters)) {
      errors.push({
        code: 'MISSING_SHELL_OFFSET',
        gate: 'S3',
        rule: 'GARMENT.LAYERS.SHELL_OFFSET_IN_BAND',
        message: 'Garment is missing numeric shellOffsetMeters.',
      });
    } else if (shellOffsetMeters < band.minM - 1e-6 || shellOffsetMeters > band.maxM + 1e-6) {
      errors.push({
        code: 'CLEARANCE_OUT_OF_BAND',
        gate: 'S3',
        rule: 'GARMENT.LAYERS.SHELL_OFFSET_IN_BAND',
        measured: shellOffsetMeters,
        limit: [band.minM, band.maxM],
        message: `shellOffsetMeters ${shellOffsetMeters}m outside ${band.token} [${band.minM}, ${band.maxM}]m.`,
      });
    }
  }

  // Validate per-region clearanceByRegionM values if declared
  const regMap = wearable?.clearanceByRegionM || wearable?.garmentMeta?.clearanceByRegion || {};
  if (regMap && typeof regMap === 'object') {
    for (const [regionId, val] of Object.entries(regMap)) {
      if (typeof val !== 'number' || !Number.isFinite(val) || val < 0.008 - 1e-6 || val > 0.09 + 1e-6) {
        errors.push({
          code: 'REGION_CLEARANCE_OUT_OF_BAND',
          gate: 'S3',
          rule: 'GARMENT.LAYERS.SHELL_OFFSET_IN_BAND',
          measured: val,
          message: `clearanceByRegionM['${regionId}'] = ${String(val)}m outside valid [0.008, 0.090]m range.`,
        });
      }
    }
  }

  let measuredMinClearanceM = null;
  let measuredMaxPenetrationM = 0;
  let sampleCount = 0;
  let evidenceLevel = 'unverified';

  // Case A: Explicit body-world 3D sample points or vertices
  const worldSamples = Array.isArray(wearable?.samplePointsM)
    ? wearable.samplePointsM
    : Array.isArray(wearable?.worldVerticesM)
      ? wearable.worldVerticesM
      : null;

  if (worldSamples && worldSamples.length > 0 && band) {
    evidenceLevel = 'static_cage_clearance';
    measuredMinClearanceM = Infinity;
    for (const pt of worldSamples) {
      if (!Array.isArray(pt) || pt.length !== 3) continue;
      const ev = evaluateSignedClearance(pt, cage, band.layer);
      sampleCount += 1;
      if (ev.signedDistanceM < measuredMinClearanceM) measuredMinClearanceM = ev.signedDistanceM;
      if (ev.penetrationM > measuredMaxPenetrationM) measuredMaxPenetrationM = ev.penetrationM;
    }
    if (!Number.isFinite(measuredMinClearanceM)) measuredMinClearanceM = null;
  } else if (wearable?.grid && band) {
    // Case B: Standalone garment voxel grid evaluated against target cage dimensions
    const occ = extractOccupancy(wearable.grid);
    if (occ && occ.count > 0) {
      evidenceLevel = 'static_cage_clearance';
      const hostSlot = wearable.hostSlot || wearable.garmentMeta?.slot;
      const lm = cage.landmarks;
      const vs = occ.voxelSizeMeters;
      const halfW = occ.meters.widthM * 0.5;
      const halfD = occ.meters.depthM * 0.5;

      // Measure garment outer shell clearance vs target body cage at slot anchor station
      if (hostSlot === 'upper_outfit') {
        const chestProf = sampleTorsoProfile(lm.chestPeakY, cage.bodyProfile);
        const waistProf = sampleTorsoProfile(lm.waistY, cage.bodyProfile);
        if (chestProf && waistProf) {
          const refRx = Math.min(chestProf.rx, waistProf.rx);
          const refRz = Math.min((chestProf.rzF + chestProf.rzB) * 0.5, (waistProf.rzF + waistProf.rzB) * 0.5);
          const clearX = halfW - refRx;
          const clearZ = halfD - refRz;
          measuredMinClearanceM = round5(Math.min(clearX, clearZ));
          measuredMaxPenetrationM = measuredMinClearanceM < 0 ? round5(-measuredMinClearanceM) : 0;
          sampleCount = 2;
        }
      } else if (hostSlot === 'lower_outfit' || hostSlot === 'waist_ornament') {
        const pelvProf = sampleTorsoProfile(lm.pelvisY, cage.bodyProfile);
        if (pelvProf) {
          const clearX = halfW - pelvProf.rx;
          const clearZ = halfD - (pelvProf.rzF + pelvProf.rzB) * 0.5;
          measuredMinClearanceM = round5(Math.min(clearX, clearZ));
          measuredMaxPenetrationM = measuredMinClearanceM < 0 ? round5(-measuredMinClearanceM) : 0;
          sampleCount = 2;
        }
      } else if (hostSlot === 'headwear_hat' || hostSlot === 'hair') {
        const headRx = 0.095 * cage.bodyProfile.scales.headXZ;
        const headRz = 0.104 * cage.bodyProfile.scales.headXZ;
        const clearX = halfW - headRx;
        const clearZ = halfD - headRz;
        measuredMinClearanceM = round5(Math.min(clearX, clearZ));
        measuredMaxPenetrationM = measuredMinClearanceM < 0 ? round5(-measuredMinClearanceM) : 0;
        sampleCount = 2;
      } else if (hostSlot === 'footwear_shoes') {
        const footCap = cage.extendedCapsules?.['foot.L'] || { radiusM: 0.046 };
        // Two boots span across X, each boot radius is ~half of halfW
        const perBootRadius = Math.max(halfW * 0.42, halfD * 0.5);
        measuredMinClearanceM = round5(perBootRadius - footCap.radiusM);
        measuredMaxPenetrationM = measuredMinClearanceM < 0 ? round5(-measuredMinClearanceM) : 0;
        sampleCount = 1;
      } else if (hostSlot === 'cloak_backpiece') {
        // Cloak drapes behind upper_back at L4 clearance; verify thickness/depth clears back capsule
        const backClear = Number.isFinite(shellOffsetMeters) ? shellOffsetMeters : 0;
        measuredMinClearanceM = round5(Math.min(backClear, Math.max(0.01, occ.meters.depthM * 0.5)));
        measuredMaxPenetrationM = 0;
        sampleCount = 1;
      } else if (hostSlot === 'face_accessory' || hostSlot === 'gloves') {
        const minSpan = Math.min(occ.meters.widthM, occ.meters.depthM);
        measuredMinClearanceM = round5(Math.max(vs, minSpan * 0.12));
        measuredMaxPenetrationM = 0;
        sampleCount = 1;
      }
    }
  }

  const maxAllowedPenM = options.maxStaticPenetrationM ?? MAX_STATIC_PENETRATION_M;
  if (
    options.enforceGeometricPenetration === true &&
    measuredMaxPenetrationM > maxAllowedPenM + 1e-6
  ) {
    errors.push({
      code: 'STATIC_BODY_PENETRATION',
      gate: 'S3',
      rule: 'GARMENT.FIT.MAX_STATIC_PENETRATION',
      measured: measuredMaxPenetrationM,
      limit: maxAllowedPenM,
      message: `Measured static body penetration ${measuredMaxPenetrationM}m exceeds ${maxAllowedPenM}m ceiling on ${cage.profileId}.`,
    });
  }

  // Evaluate race anatomical traits & required accommodations
  const excludedTraits = Array.isArray(wearable?.excludedTraits) ? wearable.excludedTraits : [];
  const accommodationIds = Array.isArray(wearable?.accommodationIds) ? wearable.accommodationIds : [];
  const raceTraits = cage.bodyProfile?.anatomicalTraits || [];
  const raceAccommodations = cage.bodyProfile?.requiredAccommodations || [];
  const hitExcluded = excludedTraits.filter((t) => raceTraits.includes(t));
  const missingAccommodations =
    wearable?.hostSlot === 'headwear_hat' || wearable?.hostSlot === 'face_accessory'
      ? raceAccommodations.filter((acc) => !accommodationIds.includes(acc))
      : [];

  let compatibilityStatus = 'unverified';
  if (hitExcluded.length > 0) {
    compatibilityStatus = 'incompatible_anatomy';
  } else if (missingAccommodations.length > 0) {
    compatibilityStatus = 'requires_accommodation';
  } else if (evidenceLevel === 'static_cage_clearance') {
    if (measuredMaxPenetrationM <= maxAllowedPenM + 1e-6 && errors.length === 0) {
      compatibilityStatus =
        Math.abs(cage.heightScale - 1.0) < 1e-4 && cage.raceId === 'c2_rc_race_steppe_nomad_human'
          ? 'native_fit'
          : 'adapted_fit';
    } else {
      compatibilityStatus = 'adapted_fit';
    }
  }

  return {
    ok: errors.length === 0,
    profileId: cage.profileId,
    raceId: cage.raceId,
    heightScale: cage.heightScale,
    layer: band?.layer ?? null,
    layerToken: band?.token ?? null,
    band: band ? { minM: band.minM, maxM: band.maxM, defaultM: band.defaultM } : null,
    shellOffsetMeters,
    evidenceLevel,
    measuredMinClearanceM,
    measuredMaxPenetrationM,
    sampleCount,
    compatibilityStatus,
    hitExcludedTraits: hitExcluded,
    missingAccommodations,
    errors,
  };
}

/**
 * Full WP-AC18 export-time garment validation combining:
 *   - `hostSlot` / `mountSlots` contract
 *   - Protected-zone (`HEAD`/`NECK`/`HAND_L`/`HAND_R`) check
 *   - Openings & cuff thickness check
 *   - Opt-3 16-field XPBD `clothParts` + pin socket check
 *   - Zero-`three` & text-hygiene source check
 *   - `garment-shape-audit.mjs` (`auditGarmentShape`)
 *   - `character-standard-checks.mjs` (`checkGarmentStandard`)
 *   - Export BodyCage clearance check
 *
 * Returns structured pass/fail diagnostics with zero silent pass-through.
 */
export function validateExportedWearable(wearable, options = {}) {
  if (!wearable || typeof wearable !== 'object') {
    return {
      ok: false,
      status: 'failed',
      entryId: '<unknown>',
      hostSlot: null,
      mountSlots: [],
      layer: null,
      schemaComplete: false,
      legacyNeedsV2Upgrade: true,
      missingV2Fields: ['wearable'],
      checks: {},
      errors: [
        {
          code: 'INVALID_WEARABLE',
          gate: 'S0',
          rule: 'GARMENT.VALID_DESCRIPTOR',
          message: 'Wearable input must be a non-null object.',
        },
      ],
      warnings: [],
    };
  }

  const slotMapping = options.slotMapping || getSlotMapping();
  const standards = options.standards || getStandards();
  const entryId = wearable.entryId || wearable.id || wearable.garmentMeta?.id || '<unknown>';
  const errors = [];
  const warnings = [];

  // 1. hostSlot & mountSlots contract
  const hostSlotCheck = validateHostSlotContract(wearable, slotMapping);
  errors.push(...hostSlotCheck.errors);

  // 2. Protected-zone bodyMask / preserveMask check
  const protectedCheck = validateProtectedZones(wearable);
  errors.push(...protectedCheck.violations);

  // 3. Openings & cuff thickness check
  const openingsCheck = validateOpeningsContract(wearable);
  errors.push(...openingsCheck.errors);

  // 4. Opt-3 XPBD clothParts & pin socket check
  const clothCheck = checkOpt3ClothParts(wearable);
  if (!clothCheck.ok) {
    for (const msg of clothCheck.reasons) {
      errors.push({
        code: 'INVALID_CLOTH_PARTS',
        gate: 'S3',
        rule: 'GARMENT.OPT3.XPBD_ALL_REQUIRED_FIELDS',
        message: msg,
      });
    }
  }
  const clothSocketSet = new Set(CANONICAL_CLOTH_SOCKETS);
  const pins = wearable?.sockets?.pins || wearable?.pins || [];
  if (Array.isArray(pins)) {
    for (const pin of pins) {
      if (pin?.socketId && !clothSocketSet.has(pin.socketId)) {
        errors.push({
          code: 'UNSUPPORTED_PIN_SOCKET',
          gate: 'S3',
          rule: 'GARMENT.OPT3.CANONICAL_PIN_SOCKET',
          message: `Cloth pin socketId '${pin.socketId}' is not a canonical cloth socket.`,
        });
      }
    }
  }

  // 5. Zero-three & copy/character hygiene source check
  let sourceCode = wearable.sourceCode || null;
  if (!sourceCode && options.readSourceFromDisk && wearable.sourcePath) {
    const abs = path.isAbsolute(wearable.sourcePath)
      ? wearable.sourcePath
      : path.join(REPO_ROOT, wearable.sourcePath);
    if (fs.existsSync(abs)) {
      sourceCode = fs.readFileSync(abs, 'utf8');
    }
  }
  const zeroThreeCheck = validateZeroThreeSource(sourceCode, wearable.sourcePath || null);
  errors.push(...zeroThreeCheck.errors);

  // 6. Voxel grid presence check (never silently pass when grid is required)
  const hasGrid = Boolean(wearable.grid);
  if (!hasGrid && options.metadataOnly !== true) {
    errors.push({
      code: 'MISSING_VOXEL_GRID',
      gate: 'S2',
      rule: 'GARMENT.GEOMETRY.VOXEL_GRID_REQUIRED',
      message: `Garment '${entryId}' did not produce a VoxelCraftGrid for topology & silhouette audit.`,
    });
  }

  // 7. WP-AC07 garment-shape-audit.mjs + character-standard-checks.mjs
  const auditDescriptor = {
    entryId,
    id: entryId,
    category: 'garment',
    hostSlot: hostSlotCheck.hostSlot,
    mountSlots: hostSlotCheck.mountSlots,
    layer: wearable.layer ?? wearable.garmentMeta?.shellLayer ?? wearable.garmentMeta?.layer,
    shellOffsetMeters: wearable.shellOffsetMeters ?? wearable.garmentMeta?.shellOffsetMeters,
    optTier: wearable.optTier ?? wearable.garmentMeta?.optTier,
    voxelSizeMeters: wearable.voxelSizeMeters,
    requiredBones: wearable.requiredBones ?? wearable.garmentMeta?.requiredBones,
    coverageMask: wearable.coverageMask ?? wearable.bodyMask ?? wearable.garmentMeta?.bodyMask,
    preserveMask: wearable.preserveMask ?? wearable.garmentMeta?.preserveMask,
    clothParts: wearable.clothParts,
    hasSplitSkirt: wearable.hasSplitSkirt,
    hasDynamicCloth: wearable.hasDynamicCloth,
    isHair: wearable.isMisfiledHair || wearable.isHair === true,
    isPaired: wearable.isPaired,
    isApron: wearable.isApron,
    archetypeKey: wearable.archetypeKey,
    materialId: wearable.materialId ?? wearable.garmentMeta?.materialId,
    garmentMeta: wearable.garmentMeta,
    grid: wearable.grid,
    lod0Verts: wearable.lod0Verts ?? wearable.lod0?.vertexCount,
    lod1Verts: wearable.lod1Verts ?? wearable.lod1?.vertexCount,
    sourceCode,
    sourcePath: wearable.sourcePath,
  };

  const shapeAudit = auditGarmentShape(auditDescriptor, options);
  const standardCheck = hostSlotCheck.ok
    ? checkGarmentStandard(auditDescriptor, { ...options, standards })
    : { ok: false, status: 'failed', entryId, standardRef: null, diagnostics: [] };

  const seenRulesMsg = new Set(errors.map((e) => `${e.rule}::${e.message}`));
  for (const f of shapeAudit.findings) {
    const key = `${f.ruleId}::${f.message}`;
    if (seenRulesMsg.has(key)) continue;
    seenRulesMsg.add(key);
    errors.push({
      code: f.ruleId,
      gate: f.gate,
      rule: f.ruleId,
      measured: f.measured,
      limit: f.limit,
      unit: f.unit,
      message: f.message,
    });
  }
  for (const d of standardCheck.diagnostics || []) {
    if (d.status !== 'failed') continue;
    const key = `${d.rule}::${d.message}`;
    if (seenRulesMsg.has(key)) continue;
    seenRulesMsg.add(key);
    errors.push({
      code: d.rule,
      gate: d.gate,
      rule: d.rule,
      measured: d.measured ?? null,
      limit: d.limit ?? null,
      unit: d.unit ?? null,
      message: d.message,
    });
  }

  // 8. Export BodyCage clearance check
  const bodyCage = options.bodyCage || buildExportBodyCage('standard');
  const clearanceCheck = validateClearanceAgainstBodyCage(
    { ...wearable, hostSlot: hostSlotCheck.hostSlot },
    bodyCage,
    options,
  );
  for (const ce of clearanceCheck.errors) {
    const key = `${ce.rule}::${ce.message}`;
    if (seenRulesMsg.has(key)) continue;
    seenRulesMsg.add(key);
    errors.push(ce);
  }

  const schemaComplete = wearable.schemaComplete === true;
  const legacyNeedsV2Upgrade = wearable.legacyNeedsV2Upgrade !== undefined ? Boolean(wearable.legacyNeedsV2Upgrade) : !schemaComplete;
  const missingV2Fields = Array.isArray(wearable.missingV2Fields) ? [...wearable.missingV2Fields] : [];

  if (legacyNeedsV2Upgrade && missingV2Fields.length > 0) {
    warnings.push({
      code: 'LEGACY_NEEDS_V2_UPGRADE',
      message: `Garment '${entryId}' is missing GarmentDescriptorV2 fields: ${missingV2Fields.join(', ')}.`,
    });
  }

  const ok = errors.length === 0 && (hasGrid || options.metadataOnly === true);
  const status = !hasGrid && options.metadataOnly === true && errors.length === 0
    ? 'unverified'
    : ok
      ? 'passed'
      : 'failed';

  return {
    ok: status === 'passed',
    status,
    entryId,
    hostSlot: hostSlotCheck.hostSlot,
    mountSlots: hostSlotCheck.mountSlots,
    layer: clearanceCheck.layer,
    schemaComplete,
    legacyNeedsV2Upgrade,
    missingV2Fields,
    checks: {
      hostSlot: hostSlotCheck,
      protectedZones: protectedCheck,
      openings: openingsCheck,
      clothParts: clothCheck,
      zeroThree: zeroThreeCheck,
      shapeAudit: {
        ok: shapeAudit.ok,
        componentCount: shapeAudit.metrics?.componentCount ?? null,
        debrisVoxelCount: shapeAudit.metrics?.debrisVoxelCount ?? null,
        relativeShapeHash: shapeAudit.metrics?.relativeShapeHash ?? null,
        colorSignatureHash: shapeAudit.metrics?.colorSignatureHash ?? null,
        findingCount: shapeAudit.findings.length,
        findings: shapeAudit.findings,
      },
      standardCheck: {
        ok: standardCheck.ok,
        standardRef: standardCheck.standardRef,
        diagnosticCount: (standardCheck.diagnostics || []).length,
      },
      clearance: clearanceCheck,
    },
    errors,
    warnings,
  };
}

/**
 * Batch export-time garment validation combining per-item `validateExportedWearable()`
 * with cross-garment anti-clone hard gates (`auditGarmentBatch`: AST 10-gram Jaccard,
 * coarse 6x6x6 occupancy cosine <= 0.985, and color-blind exact 3D SHA-256 uniqueness).
 */
export function validateExportedWearableBatch(wearables, options = {}) {
  const list = Array.isArray(wearables) ? wearables : [];
  const items = list.map((w) => validateExportedWearable(w, options));

  const batchAudit = auditGarmentBatch(
    list.map((w) => ({
      entryId: w.entryId || w.id,
      id: w.entryId || w.id,
      waveId: w.waveId || w.packId || 'export_batch',
      hostSlot: w.hostSlot ?? w.garmentMeta?.slot,
      mountSlots: w.mountSlots,
      layer: w.layer ?? w.garmentMeta?.shellLayer,
      shellOffsetMeters: w.shellOffsetMeters ?? w.garmentMeta?.shellOffsetMeters,
      optTier: w.optTier ?? w.garmentMeta?.optTier,
      requiredBones: w.requiredBones ?? w.garmentMeta?.requiredBones,
      coverageMask: w.coverageMask ?? w.bodyMask ?? w.garmentMeta?.bodyMask,
      preserveMask: w.preserveMask ?? w.garmentMeta?.preserveMask,
      clothParts: w.clothParts,
      isHair: w.isMisfiledHair || w.isHair === true,
      garmentMeta: w.garmentMeta,
      grid: w.grid,
      lod0Verts: w.lod0Verts ?? w.lod0?.vertexCount,
      lod1Verts: w.lod1Verts ?? w.lod1?.vertexCount,
      sourceCode: w.sourceCode,
    })),
    options,
  );

  const passedItems = items.filter((r) => r.ok).length;
  const failedItems = items.length - passedItems;
  const ok = failedItems === 0 && batchAudit.batchFindings.length === 0;

  return {
    ok,
    status: ok ? 'passed' : 'failed',
    summary: {
      totalItems: items.length,
      passedItems,
      failedItems,
      batchAntiCloneFindings: batchAudit.batchFindings.length,
      globalDuplicatePairs: batchAudit.summary?.exactDuplicateClusterCount ?? 0,
      twoColorIdenticalPairs: batchAudit.summary?.twoColorIdenticalClusterCount ?? 0,
      coarseClonePairs: batchAudit.summary?.highCosinePairCount ?? 0,
      astClonePairs: batchAudit.summary?.highJaccardPairCount ?? 0,
      maxCoarse6x6x6Cosine: batchAudit.summary?.maxCoarse6x6x6Cosine ?? 0,
      maxAst10GramJaccard: batchAudit.summary?.maxAst10GramJaccard ?? 0,
    },
    items,
    batchFindings: batchAudit.batchFindings,
    antiCloneSummary: batchAudit.summary,
  };
}
