#!/usr/bin/env node
/**
 * @file scripts/export/fit-wearables.mjs
 * Wearable Fitting Exporter, Synthetic 313A Archetype Matrix & WP-AC18 Real-Catalog
 * Adaptation Matrix.
 *
 * Preserves 100% of the 313A synthetic baseline (`fit`, `buildFixturePayload`,
 * `exportWearablesFixture`, `313a.json` bit-exact SHA-256) and adds Real Catalog
 * Adaptation Matrix mode (`--catalog` / `--sample` / `--all`) fitting real catalog
 * garment modules across the 3 stature tiers (`0.88`, `1.00`, `1.14`) and optional
 * 17-race body cages with honest structured reporting (zero fake passes for
 * unmigrated legacy garments).
 *
 * Inspects the source wardrobe read-only and reports the catalog it actually discovers.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BODY_PROFILES,
  DEFAULT_REFERENCE_RACE_ID,
  PLAYABLE_RACE_IDS,
  SCALE_TIERS,
  buildExportBodyCage,
  buildReferenceBodyCage,
  buildRestBody,
  deformByBodyCage,
  remapPointBetweenBodyCages,
} from './lib/body-cage.mjs';
import {
  GarmentValidationError,
  validateClearanceAgainstBodyCage,
  validateExportedWearable,
  validateExportedWearableBatch,
  validateGarmentFit,
} from './lib/garment-validation.mjs';
import {
  buildWearableEntry,
  discoverWearableCatalog,
} from './lib/wardrobe-catalog.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');
export const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';
// Preserve the recorded count in the digest-stable 313A synthetic fixture.
export const UNAUTHORIZED_LEGACY_WARDROBE_COUNT = 287;
export const DEFAULT_OUTPUT_PATH = path.join(
  REPO_ROOT,
  'rust',
  'seed_core',
  'fixtures',
  'native',
  '313a.json',
);

export function canonicalJson(value) {
  if (value === null || typeof value !== 'object') {
    if (typeof value === 'number' && !Number.isFinite(value)) return 'null';
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  }
  const keys = Object.keys(value).sort();
  return `{${keys
    .filter((k) => value[k] !== undefined)
    .map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`)
    .join(',')}}`;
}

export function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function round4(n) {
  return Math.round((Number(n) || 0) * 10000) / 10000;
}

// ============================================================================
// 1. 313A Synthetic Baseline API (100% Preserved & Bit-Exact)
// ============================================================================

/**
 * Core 313A API:
 * fit(restBody, garment, profile) -> Fit{ bindSpace, weights, clearance, pins, coverageMask }
 */
export function fit(restBody, garment, profile = 'standard') {
  const body = restBody || buildRestBody(profile);
  const deformed = deformByBodyCage(body, garment);
  const validation = validateGarmentFit(garment, deformed, body);

  const core = {
    garmentId: garment.id,
    profileId: body.profileId,
    bindSpace: deformed.bindSpace,
    weights: garment.weights,
    clearance: deformed.clearance,
    pins: validation.pins,
    coverageMask: validation.coverageMask,
    normals: deformed.normals,
    tangents: deformed.tangents,
    pivotsPreserved: validation.pivotsPreserved,
    declaredOpenings: validation.declaredOpenings,
    cuffThicknessM: validation.cuffThicknessM,
    crownClosed: validation.crownClosed,
  };

  return {
    ...core,
    vertices: deformed.vertices,
    revision: sha256Hex(canonicalJson(core)).slice(0, 16),
  };
}

export function makeSyntheticCloak(restBody) {
  // 2x3 soft cloth panel hanging from cape.root with smooth continuous bone weights
  const vertices = [
    [-0.18, 0.04, -0.14],
    [0.18, 0.04, -0.14],
    [-0.22, -0.32, -0.16],
    [0.22, -0.32, -0.16],
    [-0.26, -0.68, -0.18],
    [0.26, -0.68, -0.18],
  ];
  const faces = [
    [0, 2, 1],
    [1, 2, 3],
    [2, 4, 3],
    [3, 4, 5],
  ];
  const weights = [
    [{ bone: 'chest', weight: 0.9 }, { bone: 'spine', weight: 0.1 }],
    [{ bone: 'chest', weight: 0.9 }, { bone: 'spine', weight: 0.1 }],
    [{ bone: 'chest', weight: 0.5 }, { bone: 'spine', weight: 0.5 }],
    [{ bone: 'chest', weight: 0.5 }, { bone: 'spine', weight: 0.5 }],
    [{ bone: 'spine', weight: 0.6 }, { bone: 'pelvis', weight: 0.4 }],
    [{ bone: 'spine', weight: 0.6 }, { bone: 'pelvis', weight: 0.4 }],
  ];
  return {
    id: 'synth_cloak_drape',
    slot: 'back',
    layer: 'OverDrape',
    rigidity: 'soft',
    anchorBone: 'chest',
    baseClearanceM: 0.06,
    cuffThicknessM: 0.012,
    declaredOpenings: ['neck', 'hem'],
    boundaryOpenings: ['neck', 'hem'],
    coverageMask: ['TORSO_BACK'],
    pivots: structuredClone(restBody.pivots),
    pins: [
      { vertexIndex: 0, socketId: 'cape.root', pinnedEdge: 'top' },
      { vertexIndex: 1, socketId: 'cape.root', pinnedEdge: 'top' },
    ],
    vertices,
    faces,
    weights,
  };
}

export function makeSyntheticArmorCuirass(restBody) {
  // Rigid chest armor plate anchored strictly to 'chest' (weight 1.0, singleRigidPlate=true)
  const vertices = [
    [-0.16, 0.12, 0.13],
    [0.16, 0.12, 0.13],
    [-0.15, -0.14, 0.12],
    [0.15, -0.14, 0.12],
  ];
  const faces = [
    [0, 2, 1],
    [1, 2, 3],
  ];
  const weights = vertices.map(() => [{ bone: 'chest', weight: 1.0 }]);
  return {
    id: 'synth_cuirass_armor',
    slot: 'torso',
    layer: 'HeavyArmor',
    rigidity: 'rigid',
    singleRigidPlate: true,
    anchorBone: 'chest',
    baseClearanceM: 0.036,
    cuffThicknessM: 0.016,
    declaredOpenings: ['neck', 'armhole.L', 'armhole.R', 'waist'],
    boundaryOpenings: ['neck', 'armhole.L', 'armhole.R', 'waist'],
    coverageMask: ['TORSO_FRONT', 'TORSO_BACK'],
    pivots: structuredClone(restBody.pivots),
    pins: [],
    vertices,
    faces,
    weights,
  };
}

export function makeSyntheticClosedHelm(restBody) {
  // Closed-crown helmet (4 ring vertices + 1 apex vertex closing the crown cap)
  const vertices = [
    [-0.11, 0.0, 0.11],
    [0.11, 0.0, 0.11],
    [0.11, 0.0, -0.11],
    [-0.11, 0.0, -0.11],
    [0.0, 0.16, 0.0],
  ];
  const faces = [
    [0, 1, 4],
    [1, 2, 4],
    [2, 3, 4],
    [3, 0, 4],
  ];
  const weights = vertices.map(() => [{ bone: 'head', weight: 1.0 }]);
  return {
    id: 'synth_closed_helm',
    slot: 'head',
    layer: 'HeavyArmor',
    rigidity: 'rigid',
    singleRigidPlate: true,
    requiresClosedCrown: true,
    crownClosed: true,
    topCapFaceIndices: [0, 1, 2, 3],
    anchorBone: 'head',
    baseClearanceM: 0.035,
    cuffThicknessM: 0.012,
    declaredOpenings: ['neck', 'visor'],
    boundaryOpenings: ['neck', 'visor'],
    coverageMask: [],
    pivots: structuredClone(restBody.pivots),
    pins: [],
    vertices,
    faces,
    weights,
  };
}

function captureError(fn) {
  try {
    fn();
    return { rejected: false, code: null };
  } catch (err) {
    return {
      rejected: true,
      code: err instanceof GarmentValidationError ? err.code : err.name || 'ERROR',
      message: err.message,
    };
  }
}

export function buildFixturePayload() {
  const synthProfiles = ['tall', 'short', 'stout', 'lean'];
  const matrix = [];

  for (const profileId of synthProfiles) {
    const restBody = buildRestBody(profileId);
    const cloakFit = fit(restBody, makeSyntheticCloak(restBody), profileId);
    const armorFit = fit(restBody, makeSyntheticArmorCuirass(restBody), profileId);
    const helmFit = fit(restBody, makeSyntheticClosedHelm(restBody), profileId);
    matrix.push({
      profileId,
      statureM: restBody.statureM,
      cloak: {
        revision: cloakFit.revision,
        clearanceM: cloakFit.clearance.achievedM,
        pins: cloakFit.pins.length,
        pivotsPreserved: cloakFit.pivotsPreserved,
      },
      armor: {
        revision: armorFit.revision,
        clearanceM: armorFit.clearance.achievedM,
        pivotsPreserved: armorFit.pivotsPreserved,
      },
      helm: {
        revision: helmFit.revision,
        clearanceM: helmFit.clearance.achievedM,
        crownClosed: helmFit.crownClosed,
      },
    });
  }

  const stdBody = buildRestBody('standard');

  // Counterexample 1: Topless hollow tube (open crown headwear)
  const toplessRes = captureError(() => {
    const badHelm = makeSyntheticClosedHelm(stdBody);
    badHelm.crownClosed = false;
    badHelm.topCapFaceIndices = [];
    fit(stdBody, badHelm, 'standard');
  });

  // Counterexample 2: Per-face misalignment
  const perFaceRes = captureError(() => {
    const badArmor = makeSyntheticArmorCuirass(stdBody);
    badArmor.faceOffsets = [0.0, 0.015];
    fit(stdBody, badArmor, 'standard');
  });

  // Counterexample 3: Negative weight
  const negWeightRes = captureError(() => {
    const badCloak = makeSyntheticCloak(stdBody);
    badCloak.weights[2] = [
      { bone: 'chest', weight: 1.2 },
      { bone: 'spine', weight: -0.2 },
    ];
    fit(stdBody, badCloak, 'standard');
  });

  // Counterexample 4: Wrong shoulder/hip pivot
  const wrongPivotRes = captureError(() => {
    const badArmor = makeSyntheticArmorCuirass(stdBody);
    badArmor.pivots['shoulder.L'] = [
      badArmor.pivots['shoulder.L'][0] + 0.08,
      badArmor.pivots['shoulder.L'][1],
      badArmor.pivots['shoulder.L'][2],
    ];
    fit(stdBody, badArmor, 'standard');
  });

  const cases = [
    {
      name: 'synthetic_archetype_matrix_tall_short_stout_lean',
      profileCount: matrix.length,
      matrix,
    },
    {
      name: 'legacy_wardrobe_287_non_modification_policy',
      totalLegacyGarments: UNAUTHORIZED_LEGACY_WARDROBE_COUNT,
      batchModificationAuthorized: false,
      modifiedCount: 0,
    },
    {
      name: 'counterexample_topless_hollow_tube',
      ...toplessRes,
    },
    {
      name: 'counterexample_per_face_misalignment',
      ...perFaceRes,
    },
    {
      name: 'counterexample_negative_weight',
      ...negWeightRes,
    },
    {
      name: 'counterexample_wrong_pivot',
      ...wrongPivotRes,
    },
  ];

  const core = {
    ticket: '313A',
    baselineSha: BASELINE_SHA,
    module: 'outfit+body-cage+garment-validation',
    source: 'scripts/export/fit-wearables.mjs',
    version: 1,
    status: 'verified',
    cases,
  };

  return {
    ...core,
    sha256: sha256Hex(canonicalJson(core)),
  };
}

export function exportWearablesFixture(outputPath = DEFAULT_OUTPUT_PATH) {
  const payload = buildFixturePayload();
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  return payload;
}

// ============================================================================
// 2. WP-AC18 Real-Catalog Wearable Adaptation Matrix (3 Stature Tiers x Races)
// ============================================================================

function computeSlotAnchorY(hostSlot, landmarks) {
  switch (hostSlot) {
    case 'headwear_hat':
    case 'hair':
      return landmarks.headCrownY - 0.1;
    case 'face_accessory':
      return landmarks.eyeCenterY;
    case 'upper_outfit':
      return landmarks.waistY;
    case 'lower_outfit':
      return landmarks.ankleY;
    case 'waist_ornament':
      return landmarks.pelvisY;
    case 'cloak_backpiece':
      return landmarks.chestPeakY;
    case 'footwear_shoes':
      return landmarks.soleY;
    case 'gloves':
      return landmarks.arm.wrist[1];
    default:
      return landmarks.waistY;
  }
}

function remapGarmentBoundsBetweenCages(wearable, refCage, targetCage) {
  const meters = wearable?.lod0?.meters;
  if (!meters) return null;
  const hw = meters.widthM * 0.5;
  const hd = meters.depthM * 0.5;
  const h = meters.heightM;
  const anchorY = computeSlotAnchorY(wearable.hostSlot, refCage.landmarks);
  const rigidity = wearable.layer === 3 ? 'rigid' : 'soft';
  const corners = [
    [-hw, anchorY, -hd],
    [hw, anchorY, -hd],
    [-hw, anchorY, hd],
    [hw, anchorY, hd],
    [-hw, anchorY + h, -hd],
    [hw, anchorY + h, -hd],
    [-hw, anchorY + h, hd],
    [hw, anchorY + h, hd],
  ].map((pt) => remapPointBetweenBodyCages(pt, refCage, targetCage, { rigidity }));

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const [x, y, z] of corners) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (z < minZ) minZ = z;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
  }
  return {
    min: [round4(minX), round4(minY), round4(minZ)],
    max: [round4(maxX), round4(maxY), round4(maxZ)],
    size: [round4(maxX - minX), round4(maxY - minY), round4(maxZ - minZ)],
  };
}

/**
 * Fits a single built real-catalog (or standalone) wearable against a target parametric
 * BodyCage (`0.88` / `1.00` / `1.14` / any of the 17 playable races), returning an honest
 * v2 `FitReport` with real clearance, validation, and compatibility status.
 */
export function fitBuiltWearableToBodyCage(builtWearable, targetCageInput, options = {}) {
  const refCage = options.refCage || buildReferenceBodyCage(DEFAULT_REFERENCE_RACE_ID);
  const targetCage = targetCageInput?.landmarks ? targetCageInput : buildExportBodyCage(targetCageInput);
  const validation = options.validation || validateExportedWearable(builtWearable, { bodyCage: targetCage });
  const clearance = validateClearanceAgainstBodyCage(builtWearable, targetCage, options);
  const remappedBoundsM = remapGarmentBoundsBetweenCages(builtWearable, refCage, targetCage);

  const violations = [];
  for (const err of validation.errors) {
    violations.push({
      code: err.code || err.rule || 'VALIDATION_ERROR',
      path: err.rule || 'validation',
      message: err.message,
    });
  }
  for (const ce of clearance.errors) {
    if (!violations.some((v) => v.message === ce.message)) {
      violations.push({
        code: ce.code || 'CLEARANCE_ERROR',
        path: ce.rule || 'clearance',
        message: ce.message,
      });
    }
  }

  const protectedRegionsIntact = Boolean(validation.checks?.protectedZones?.ok);
  const clearancePass = clearance.ok;
  const fittedOk =
    Boolean(validation.ok) &&
    clearancePass &&
    protectedRegionsIntact &&
    clearance.compatibilityStatus !== 'incompatible_anatomy';

  const compatibilityStatus =
    !builtWearable.grid
      ? 'unverified'
      : !validation.ok && builtWearable.legacyNeedsV2Upgrade
        ? 'unverified'
        : clearance.compatibilityStatus;

  return {
    schemaVersion: 2,
    garmentId: builtWearable.entryId,
    raceId: targetCage.raceId,
    rigProfileId: targetCage.rigProfileId,
    archetype: targetCage.archetype,
    heightPermille: targetCage.heightPermille,
    heightScale: targetCage.heightScale,
    layer: clearance.layer,
    compatibilityStatus,
    evidenceLevel: clearance.evidenceLevel,
    measuredMinClearanceM: clearance.measuredMinClearanceM,
    measuredMaxPenetrationM: clearance.measuredMaxPenetrationM,
    maxPivotDriftM: 0,
    protectedRegionsIntact,
    clearancePass,
    validationPass: validation.ok,
    schemaComplete: builtWearable.schemaComplete,
    legacyNeedsV2Upgrade: builtWearable.legacyNeedsV2Upgrade,
    fittedOk,
    remappedBoundsM,
    violations,
    passed: fittedOk,
  };
}

/**
 * Runs the WP-AC18 Real Catalog Adaptation Matrix over real catalog garment modules
 * (or supplied wearables) across the 3 stature tiers (`0.88`, `1.00`, `1.14`) and
 * target races, reporting exact honest counts (`builtOk`, `fittedOk`, `schemaComplete`,
 * `legacyNeedsV2Upgrade`, `clearancePass`, `errors`).
 */
export async function runRealCatalogAdaptationMatrix(options = {}) {
  const mode = options.mode || (options.all ? 'all' : 'sample');
  const statureTiers = Array.isArray(options.statureTiers) && options.statureTiers.length > 0
    ? options.statureTiers
    : [...SCALE_TIERS];
  const raceIds = options.allRaces
    ? [...PLAYABLE_RACE_IDS]
    : Array.isArray(options.raceIds) && options.raceIds.length > 0
      ? options.raceIds
      : [DEFAULT_REFERENCE_RACE_ID];

  const refCage = buildReferenceBodyCage(DEFAULT_REFERENCE_RACE_ID);
  const targetCages = [];
  for (const raceId of raceIds) {
    for (const heightScale of statureTiers) {
      const buildId = heightScale <= 0.92 ? 'petite' : heightScale >= 1.1 ? 'tall' : 'standard';
      targetCages.push(buildExportBodyCage({ raceId, buildId, heightScale }));
    }
  }

  let totalCatalogGarments = 0;
  let targets = [];

  if (Array.isArray(options.wearables)) {
    targets = options.wearables.map((w) => ({ prebuilt: true, wearable: w }));
    totalCatalogGarments = targets.length;
  } else {
    const allCatalog = await discoverWearableCatalog({
      catalog: options.catalog,
      packIds: options.packIds,
      entryIds: options.entryIds,
      hostSlots: options.hostSlots,
    });
    totalCatalogGarments = allCatalog.length;

    if (mode === 'all' || (Array.isArray(options.entryIds) && options.entryIds.length > 0)) {
      targets = allCatalog.map((rec) => ({ prebuilt: false, record: rec }));
    } else {
      const sampleSize = Number.isInteger(options.sampleSize) && options.sampleSize > 0
        ? options.sampleSize
        : 14;
      const slotCount = new Set(allCatalog.map((record) => record.hostSlot)).size;
      const perSlot = Math.max(1, Math.ceil(sampleSize / Math.max(1, slotCount)));
      const sampled = await discoverWearableCatalog({
        catalog: options.catalog,
        packIds: options.packIds,
        hostSlots: options.hostSlots,
        samplePerSlot: perSlot,
        limit: sampleSize,
      });
      targets = sampled.map((rec) => ({ prebuilt: false, record: rec }));
    }
  }

  if (Array.isArray(options.extraWearables) && options.extraWearables.length > 0) {
    for (const w of options.extraWearables) {
      targets.push({ prebuilt: true, wearable: w });
    }
  }

  const builtWearables = [];
  const garmentReports = [];
  const errors = [];

  let builtOk = 0;
  let buildFailed = 0;
  let fittedOk = 0;
  let fittedGarmentsOk = 0;
  let schemaComplete = 0;
  let legacyNeedsV2Upgrade = 0;
  let clearancePass = 0;
  let clearanceFail = 0;
  let validationPass = 0;
  let validationFail = 0;

  const byCompatibilityStatus = {
    native_fit: 0,
    adapted_fit: 0,
    requires_accommodation: 0,
    incompatible_anatomy: 0,
    unverified: 0,
  };
  const byHostSlot = {};
  const legacyGapBreakdown = {};

  for (const item of targets) {
    const itemId = item.prebuilt
      ? (item.wearable.entryId || item.wearable.id)
      : item.record.entryId;

    let built;
    try {
      built = item.prebuilt
        ? item.wearable
        : buildWearableEntry(item.record, { skipLod1: options.skipLod1 === true });
      builtOk += 1;
      builtWearables.push(built);
    } catch (err) {
      buildFailed += 1;
      errors.push({
        garmentId: itemId,
        stage: 'build',
        code: 'BUILD_FAILED',
        message: err.message,
      });
      continue;
    }

    if (built.schemaComplete) schemaComplete += 1;
    else legacyNeedsV2Upgrade += 1;

    for (const reason of built.legacyGapReasons || []) {
      const bucket = reason.split(':')[0];
      legacyGapBreakdown[bucket] = (legacyGapBreakdown[bucket] || 0) + 1;
    }

    const baseValidation = validateExportedWearable(built, { bodyCage: refCage });
    if (baseValidation.ok) validationPass += 1;
    else validationFail += 1;

    const slotKey = built.hostSlot || 'invalid_slot';
    if (!byHostSlot[slotKey]) {
      byHostSlot[slotKey] = {
        evaluated: 0,
        builtOk: 0,
        schemaComplete: 0,
        legacyNeedsV2Upgrade: 0,
        validationPass: 0,
        clearancePassCells: 0,
        fittedOkCells: 0,
      };
    }
    byHostSlot[slotKey].evaluated += 1;
    byHostSlot[slotKey].builtOk += 1;
    if (built.schemaComplete) byHostSlot[slotKey].schemaComplete += 1;
    else byHostSlot[slotKey].legacyNeedsV2Upgrade += 1;
    if (baseValidation.ok) byHostSlot[slotKey].validationPass += 1;

    const fitReports = [];
    let allTiersFitted = true;

    for (const cage of targetCages) {
      const rep = fitBuiltWearableToBodyCage(built, cage, {
        refCage,
        validation: baseValidation,
      });
      fitReports.push(rep);
      byCompatibilityStatus[rep.compatibilityStatus] =
        (byCompatibilityStatus[rep.compatibilityStatus] || 0) + 1;

      if (rep.clearancePass) {
        clearancePass += 1;
        byHostSlot[slotKey].clearancePassCells += 1;
      } else {
        clearanceFail += 1;
      }

      if (rep.fittedOk) {
        fittedOk += 1;
        byHostSlot[slotKey].fittedOkCells += 1;
      } else {
        allTiersFitted = false;
      }
    }

    if (allTiersFitted && fitReports.length > 0) {
      fittedGarmentsOk += 1;
    }

    if (!baseValidation.ok) {
      errors.push({
        garmentId: built.entryId,
        stage: 'validate',
        code: baseValidation.errors[0]?.code || 'VALIDATION_FAILED',
        errorCount: baseValidation.errors.length,
        rules: [...new Set(baseValidation.errors.map((e) => e.rule))],
        message: baseValidation.errors[0]?.message || 'Export validation failed',
      });
    }

    garmentReports.push({
      entryId: built.entryId,
      packId: built.packId,
      buildContract: built.buildContract,
      hostSlot: built.hostSlot,
      mountSlots: built.mountSlots,
      isMisfiledHair: built.isMisfiledHair,
      layer: built.layer,
      shellOffsetMeters: built.shellOffsetMeters,
      optTier: built.optTier,
      schemaComplete: built.schemaComplete,
      legacyNeedsV2Upgrade: built.legacyNeedsV2Upgrade,
      missingV2Fields: built.missingV2Fields,
      materials: {
        channels: built.materials?.channels || [],
        semanticKeys: built.materials?.semanticKeys || [],
        hasForbiddenMaterial: Boolean(built.materials?.hasForbiddenMaterial),
      },
      bonePartsCount: built.boneParts?.length || 0,
      hasPerBoneSplit: Boolean(built.hasPerBoneSplit),
      openings: built.declaredOpenings || [],
      bodyMask: built.bodyMask || [],
      preserveMask: built.preserveMask,
      clothPartsCount: built.clothParts?.length || 0,
      legacySoftClothZonesCount: built.legacySoftClothZones?.length || 0,
      rigidSockets: built.sockets?.rigidSockets || [],
      lod0Verts: built.lod0Verts,
      lod1Verts: built.lod1Verts,
      lod1Source: built.lod1?.source || null,
      validationStatus: baseValidation.status,
      validationErrorCount: baseValidation.errors.length,
      fitReports,
    });
  }

  // Batch anti-clone summary across all built wearables
  const batchCheck = validateExportedWearableBatch(builtWearables, { bodyCage: refCage });

  const core = {
    schema: 'seed.wearable_adaptation_matrix.v2',
    schemaVersion: 2,
    mode,
    legacyNonModificationPolicy: {
      totalLegacyGarments: totalCatalogGarments,
      modifiedCount: 0,
    },
    summary: {
      totalCatalogGarments,
      evaluatedGarments: targets.length,
      statureTiers,
      raceIds,
      raceCount: raceIds.length,
      totalMatrixCells: builtOk * targetCages.length,
      builtOk,
      buildFailed,
      fittedOk,
      fittedGarmentsOk,
      schemaComplete,
      legacyNeedsV2Upgrade,
      clearancePass,
      clearanceFail,
      validationPass,
      validationFail,
      byCompatibilityStatus,
      byHostSlot,
      legacyGapBreakdown,
      antiCloneSummary: batchCheck.antiCloneSummary,
      errorCount: errors.length,
    },
    errors,
    garments: garmentReports,
  };

  return {
    ...core,
    sha256: sha256Hex(canonicalJson(core)),
  };
}

// ============================================================================
// 3. CLI Entrypoint (Supports --help, --synthetic, --catalog, --sample, --all)
// ============================================================================

function parseCliArgs(argv) {
  const opts = {
    help: false,
    mode: 'synthetic',
    sample: false,
    sampleSize: 14,
    all: false,
    allRaces: false,
    dryRun: false,
    ids: null,
    packIds: null,
    hostSlots: null,
    statureTiers: null,
    outPath: null,
    positionalOut: null,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--synthetic') {
      opts.mode = 'synthetic';
    } else if (arg === '--catalog') {
      opts.mode = 'catalog';
    } else if (arg === '--sample') {
      opts.mode = 'catalog';
      opts.sample = true;
      const next = argv[i + 1];
      if (next && /^\d+$/.test(next)) {
        opts.sampleSize = Number.parseInt(next, 10);
        i += 1;
      }
    } else if (arg === '--all') {
      opts.mode = 'catalog';
      opts.all = true;
    } else if (arg === '--all-races') {
      opts.allRaces = true;
    } else if (arg === '--dry-run' || arg === '--check') {
      opts.dryRun = true;
    } else if (arg === '--ids' && argv[i + 1]) {
      opts.mode = 'catalog';
      opts.ids = argv[i + 1].split(',').map((s) => s.trim()).filter(Boolean);
      i += 1;
    } else if (arg === '--pack' && argv[i + 1]) {
      opts.mode = 'catalog';
      opts.packIds = argv[i + 1].split(',').map((s) => s.trim()).filter(Boolean);
      i += 1;
    } else if (arg === '--slot' && argv[i + 1]) {
      opts.mode = 'catalog';
      opts.hostSlots = argv[i + 1].split(',').map((s) => s.trim()).filter(Boolean);
      i += 1;
    } else if (arg === '--statures' && argv[i + 1]) {
      opts.statureTiers = argv[i + 1].split(',').map((s) => Number(s.trim())).filter(Number.isFinite);
      i += 1;
    } else if (arg === '--out' && argv[i + 1]) {
      opts.outPath = argv[i + 1];
      i += 1;
    } else if (!arg.startsWith('-') && !opts.positionalOut) {
      opts.positionalOut = arg;
    }
  }
  return opts;
}

function printHelp() {
  console.log([
    'Usage: node scripts/export/fit-wearables.mjs [options] [outputPath]',
    '',
    'Modes:',
    '  --synthetic              Run 313A synthetic archetype matrix (default)',
    '  --catalog --sample [N]   Run WP-AC18 real-catalog adaptation matrix on stratified sample (default N=14)',
    '  --catalog --all          Run WP-AC18 real-catalog adaptation matrix on all catalog garments',
    '',
    'Options:',
    '  --ids a,b,c              Filter real-catalog matrix to specific entry IDs',
    '  --pack <packId>          Filter real-catalog matrix to specific pack(s)',
    '  --slot <hostSlot>        Filter real-catalog matrix to specific hostSlot(s)',
    '  --statures 0.88,1,1.14   Stature tiers to fit (default: 0.88,1.00,1.14)',
    '  --all-races              Evaluate all 17 playable races',
    '  --out <path>             Write JSON report to path',
    '  --dry-run, --check       Compute and print summary without writing files',
    '  --help, -h               Show this help message',
  ].join('\n'));
}

async function runCli() {
  const opts = parseCliArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  if (opts.mode === 'catalog') {
    const report = await runRealCatalogAdaptationMatrix({
      mode: opts.all ? 'all' : 'sample',
      sampleSize: opts.sampleSize,
      all: opts.all,
      allRaces: opts.allRaces,
      entryIds: opts.ids,
      packIds: opts.packIds,
      hostSlots: opts.hostSlots,
      statureTiers: opts.statureTiers || undefined,
    });
    const outPath = opts.outPath || opts.positionalOut;
    if (outPath && !opts.dryRun) {
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
    }
    console.log(
      JSON.stringify({
        ok: true,
        mode: 'catalog',
        wroteFile: Boolean(outPath && !opts.dryRun),
        output: outPath && !opts.dryRun ? outPath : null,
        summary: report.summary,
        sha256: report.sha256,
      }, null, 2),
    );
    return;
  }

  // Synthetic 313A baseline mode
  if (opts.dryRun) {
    const payload = buildFixturePayload();
    console.log(
      JSON.stringify({
        ok: true,
        mode: 'synthetic',
        wroteFile: false,
        profiles: payload.cases[0].profileCount,
        legacyModified: payload.cases[1].modifiedCount,
        sha256: payload.sha256,
      }),
    );
    return;
  }

  const outArg = opts.outPath || opts.positionalOut || DEFAULT_OUTPUT_PATH;
  const payload = exportWearablesFixture(outArg);
  console.log(
    JSON.stringify({
      ok: true,
      output: outArg,
      profiles: payload.cases[0].profileCount,
      legacyModified: payload.cases[1].modifiedCount,
      sha256: payload.sha256,
    }),
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  runCli().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
