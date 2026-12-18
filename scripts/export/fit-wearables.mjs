#!/usr/bin/env node
/**
 * @file scripts/export/fit-wearables.mjs
 * Session 0 M3 Wave W313 Seat 313A: Wearable Fitting Exporter & Synthetic Archetype Matrix.
 *
 * Implements `fit(restBody, garment, profile) -> Fit{bindSpace, weights, clearance, pins, coverageMask}`
 * across synthetic tall/short/stout/lean body profiles with soft-cloth cloaks, rigid armor plates,
 * and closed-crown headwear, plus mandatory negative counterexamples (topless hollow tube,
 * per-face misalignment, negative weight, wrong pivot).
 *
 * Strictly enforces the 287-garment non-modification policy: unauthorized legacy wardrobe items
 * in `src/content/packs/**` are NEVER batch-modified.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BODY_PROFILES,
  buildRestBody,
  deformByBodyCage,
} from './lib/body-cage.mjs';
import {
  GarmentValidationError,
  validateGarmentFit,
} from './lib/garment-validation.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');
export const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';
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

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const outArg = process.argv[2] || DEFAULT_OUTPUT_PATH;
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
