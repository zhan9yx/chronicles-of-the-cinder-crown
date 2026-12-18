/**
 * @file scripts/export/lib/garment-validation.mjs
 * Session 0 M3 Wave W313 Seat 313A: Garment Topology, Weight, Pivot & Anti-Clipping Validation.
 *
 * Enforces:
 * - Hat crown closed (rejects topless hollow tubes)
 * - Cuff thickness >= MIN_CUFF_THICKNESS_M
 * - Explicit legal openings (rejects undeclared openings)
 * - Zero per-face misalignment / zero degenerate triangles
 * - Zero negative weights and unit normalized skinning weights (rigid single-bone vs continuous soft cloth)
 * - Shoulder & hip pivot preservation (rejects wrong/drifted pivots)
 * - Coverage mask never culls protected regions (HEAD, NECK, HAND_L, HAND_R)
 */

import {
  CANONICAL_HUMANOID_BONES,
  LAYER_CLEARANCE_BANDS_M,
  PROTECTED_PIVOT_BONES,
} from './body-cage.mjs';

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
