/**
 * @file scripts/engineering/lib/character-standard-checks.mjs
 * Frozen Humanoid, Garment, Modular Appearance Component & Wave-8B Delivery Scope
 * Verification Library (WP-AC07).
 *
 * Consumes:
 *   - data/asset_standards/{registry,common,release_scope,humanoids,garments,components}.v1.json
 *   - data/characters/{rig_profiles,slot_mapping}.json
 *   - src/content/packs/shared/FacialExpressionContract.js
 *   - scripts/engineering/lib/asset-standard-registry.mjs
 *   - scripts/engineering/lib/garment-shape-audit.mjs
 *
 * Emits unified diagnostic records adhering strictly to passed / failed / unverified / blocked.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_REPO_ROOT,
  DEFAULT_STANDARDS_DIR,
  createDiagnosticRecord,
  getReleaseScopeForWave,
  loadAssetStandardRegistry,
  tryResolveStandard,
} from './asset-standard-registry.mjs';
import {
  PROTECTED_BODY_REGIONS,
  analyzeConnectedComponents26,
  auditGarmentBatch,
  auditGarmentShape,
  checkHairSilhouetteAndPattern,
  extractOccupancy,
} from './garment-shape-audit.mjs';
import {
  CANONICAL_HUMANOID_BONES,
  EXPRESSION_MATERIAL_CHANNELS,
  validateExpressionSpec,
} from '../../../src/content/packs/shared/FacialExpressionContract.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_CHARACTERS_DIR = path.join(DEFAULT_REPO_ROOT, 'data', 'characters');

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function isFiniteNumber(v) {
  return typeof v === 'number' && Number.isFinite(v);
}

function deepFreeze(value, seen = new WeakSet()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  for (const key of Object.keys(value)) deepFreeze(value[key], seen);
  return Object.freeze(value);
}

function hexToSrgbLuminance(hexStr) {
  if (typeof hexStr !== 'string') return null;
  const clean = hexStr.trim().replace(/^#|^0x/i, '');
  if (!/^[0-9a-f]{6}$/i.test(clean)) return null;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

/**
 * Loads all WP-AC07 frozen standards + Wave 0 registry + Wave 0 character contracts.
 */
export function loadCharacterStandards(options = {}) {
  const standardsDir = options.standardsDir || DEFAULT_STANDARDS_DIR;
  const charactersDir = options.charactersDir || DEFAULT_CHARACTERS_DIR;

  const registry = loadAssetStandardRegistry({ dir: standardsDir });
  const humanoids = readJson(path.join(standardsDir, 'humanoids.v1.json'));
  const garments = readJson(path.join(standardsDir, 'garments.v1.json'));
  const components = readJson(path.join(standardsDir, 'components.v1.json'));
  const rigProfiles = readJson(path.join(charactersDir, 'rig_profiles.json'));
  const slotMapping = readJson(path.join(charactersDir, 'slot_mapping.json'));

  return deepFreeze({
    registry,
    humanoids,
    garments,
    components,
    rigProfiles,
    slotMapping,
  });
}

function checkCrossEngineSourceHygiene(sourceCode, entryId, standardRef, sourcePath, diagnostics) {
  if (typeof sourceCode !== 'string' || sourceCode.length === 0) return;

  if (/\bfrom\s+['"]three(?:\/[^'"]*)?['"]|\bimport\s+['"]three(?:\/[^'"]*)?['"]/.test(sourceCode)) {
    diagnostics.push(
      createDiagnosticRecord({
        entryId,
        standard: standardRef,
        gate: 'S1',
        rule: 'COMMON.ZERO_PACK_THREE_IMPORT',
        severity: 'error',
        sourcePath,
        status: 'failed',
        message: 'Pack source code must not import three or three/*.',
      })
    );
  }

  const smoothRe = /\b(?:SphereGeometry|CylinderGeometry|ConeGeometry|TorusGeometry|CapsuleGeometry|CircleGeometry|RingGeometry)\b/;
  const smoothMatch = smoothRe.exec(sourceCode);
  if (smoothMatch) {
    diagnostics.push(
      createDiagnosticRecord({
        entryId,
        standard: standardRef,
        gate: 'S1',
        rule: 'COMMON.ZERO_SMOOTH_PRIMITIVES',
        severity: 'error',
        sourcePath,
        status: 'failed',
        message: `Forbidden smooth Three.js primitive '${smoothMatch[0]}' detected.`,
      })
    );
  }

  if (sourceCode.includes(' \u00b7 ') || /\p{Extended_Pictographic}/u.test(sourceCode)) {
    diagnostics.push(
      createDiagnosticRecord({
        entryId,
        standard: standardRef,
        gate: 'S1',
        rule: 'COMMON.TEXT_AND_COPY_HYGIENE',
        severity: 'error',
        sourcePath,
        status: 'failed',
        message: 'Forbidden spaced middle-dot or Unicode emoji detected.',
      })
    );
  }
}

/**
 * Measures anatomical metrics (stature, neck width at 1.46m / 83% height, crotch
 * clearance, torso depth, eye_cornea/eyelid_skin presence, connected components)
 * directly from a VoxelCraftGrid when explicit anatomyMetrics are omitted.
 */
export function measureHumanoidGridAnatomy(gridInput) {
  const occ = extractOccupancy(gridInput);
  if (!occ || occ.count === 0) return null;
  const { minX, maxX, minY, maxY, minZ, maxZ, dx, dy, dz } = occ.bbox;
  const vs = occ.voxelSizeMeters;
  const statureM = dy * vs;
  const cx = Math.round((minX + maxX) * 0.5);

  // Measure neck width around 83% of height (1.46m on 1.76m ref)
  const neckY = Math.min(maxY, minY + Math.round(dy * 0.83));
  let neckMinX = occ.dimX, neckMaxX = -1;
  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      if (occ.isSolid(x, neckY, z)) {
        if (x < neckMinX) neckMinX = x;
        if (x > neckMaxX) neckMaxX = x;
      }
    }
  }
  const neckWidthM = neckMaxX >= neckMinX ? (neckMaxX - neckMinX + 1) * vs : 0;

  // Measure crotch clearance: lowest Y in [30%..65%] height where centerline x=cx is solid
  const legScanMinY = minY + Math.floor(dy * 0.2);
  const legScanMaxY = minY + Math.floor(dy * 0.65);
  let crotchY = legScanMaxY;
  for (let y = legScanMinY; y <= legScanMaxY; y += 1) {
    let centerSolid = false;
    for (let z = minZ; z <= maxZ; z += 1) {
      if (occ.isSolid(cx, y, z)) {
        centerSolid = true;
        break;
      }
    }
    if (centerSolid) {
      crotchY = y;
      break;
    }
  }
  const crotchClearanceM = (crotchY - minY) * vs;

  // Measure torso depth across chest/pelvis zone [52%..78%] height
  const torsoY0 = minY + Math.floor(dy * 0.52);
  const torsoY1 = minY + Math.floor(dy * 0.78);
  let tMinZ = occ.dimZ, tMaxZ = -1;
  for (let y = torsoY0; y <= torsoY1; y += 1) {
    for (let z = minZ; z <= maxZ; z += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        if (occ.isSolid(x, y, z)) {
          if (z < tMinZ) tMinZ = z;
          if (z > tMaxZ) tMaxZ = z;
        }
      }
    }
  }
  const torsoDepthM = tMaxZ >= tMinZ ? (tMaxZ - tMinZ + 1) * vs : dz * vs;

  // Count eye_cornea / eyelid_skin / skin_living voxels
  const matCounts = {};
  for (let i = 0; i < occ.count; i += 1) {
    const id = occ.getMatId(occ.coords[i * 3], occ.coords[i * 3 + 1], occ.coords[i * 3 + 2]);
    const key = occ.materialKeys[id - 1] || `mat_${id}`;
    matCounts[key] = (matCounts[key] || 0) + 1;
  }

  const comp = analyzeConnectedComponents26(occ);

  return {
    voxelSizeMeters: vs,
    statureMeters: round4(statureM),
    widthMeters: round4(dx * vs),
    depthMeters: round4(dz * vs),
    neckWidthMeters: round4(neckWidthM),
    crotchClearanceMeters: round4(crotchClearanceM),
    torsoDepthMeters: round4(torsoDepthM),
    connectedComponents: comp.componentCount,
    eyeCorneaVoxels: matCounts.eye_cornea || 0,
    eyelidSkinVoxels: matCounts.eyelid_skin || 0,
    skinLivingVoxels: matCounts.skin_living || 0,
    materialCounts: matCounts,
  };
}

/**
 * Validates a Humanoid body, head, or NPC against frozen humanoids.v1.json,
 * ReusableHumanoidAnatomyCore metrics, Rev C3 4x2 Option B eyes, expressionSpec v1,
 * 20+5 bones, 9+8 sockets, and 18-zone protected bodyMask.
 */
export function checkHumanoidStandard(subject, options = {}) {
  const bundle = options.standards || loadCharacterStandards(options);
  const { registry, humanoids } = bundle;
  const entryId = subject?.entryId || subject?.id || '<unknown>';
  const sourcePath = subject?.sourcePath || null;
  const diagnostics = [];

  const resolved = tryResolveStandard(
    {
      entryId,
      category: subject?.category,
      standardId: subject?.standardId,
      standardVersion: subject?.standardVersion,
      features: subject?.features,
      rigProfile: subject?.rigProfile,
    },
    registry
  );

  if (!resolved.ok) {
    for (const err of resolved.errors) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: subject?.standardId || null,
          gate: 'S0',
          rule: `REGISTRY.${err.code}`,
          severity: 'error',
          sourcePath,
          status: 'failed',
          message: err.message,
        })
      );
    }
    return { ok: false, status: 'failed', entryId, standardRef: null, diagnostics };
  }

  const std = resolved.standard;
  const stdRef = std.standardRef;
  const isHeadOnly = std.standardId === 'humanoid.head';
  const isBareBody = std.standardId === 'humanoid.body';
  const core = humanoids.anatomyCoreContract;
  const revC3 = humanoids.revC3HeadAndEyes;

  checkCrossEngineSourceHygiene(subject?.sourceCode, entryId, stdRef, sourcePath, diagnostics);

  // Voxel precision ceiling & LOD0 vertices
  const measuredGrid = subject?.grid ? measureHumanoidGridAnatomy(subject.grid) : null;
  const anatomy = {
    ...(measuredGrid || {}),
    ...(isPlainObject(subject?.anatomyMetrics) ? subject.anatomyMetrics : {}),
  };

  const vs = subject?.voxelSizeMeters ?? anatomy.voxelSizeMeters;
  if (isFiniteNumber(vs)) {
    if (vs > std.maxVoxelSizeMeters + 1e-9 || vs < std.minVoxelSizeMeters - 1e-9) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S2',
          rule: 'HUMANOID.VOXEL_SIZE_MAX',
          severity: 'error',
          measured: vs,
          limit: std.maxVoxelSizeMeters,
          unit: 'm',
          sourcePath,
          status: 'failed',
          message: `Humanoid voxelSizeMeters ${vs}m exceeds frozen ceiling ${std.maxVoxelSizeMeters}m.`,
        })
      );
    }
  }

  if (isFiniteNumber(subject?.lod0Vertices) && isFiniteNumber(std.maxVerticesLod0)) {
    if (subject.lod0Vertices > std.maxVerticesLod0) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S2',
          rule: std.standardId === 'humanoid.npc.tier_b' ? 'HUMANOID.NPC.TIER_B_BUDGET' : 'HUMANOID.NPC.TIER_C_BUDGET',
          severity: 'error',
          measured: subject.lod0Vertices,
          limit: std.maxVerticesLod0,
          unit: 'count',
          sourcePath,
          status: 'failed',
          message: `LOD0 vertices ${subject.lod0Vertices} exceeds cap ${std.maxVerticesLod0}.`,
        })
      );
    }
  }

  // Only the host may opt a calibrated adult body into the new visual brief.
  // Never infer the chin from the dressed AABB or trust a declared ratio alone.
  const calibration = options.adultCalibration;
  const nonStandard = subject?.raceSizeTier === 'small' || subject?.raceStoutOverride === true;
  if (calibration !== undefined) {
    const { soleYM, chinYM, headCrownYM, headRatio } = anatomy;
    const baseline = calibration?.baselineStatureM;
    const landmarksValid = [soleYM, chinYM, headCrownYM].every(isFiniteNumber) &&
      soleYM < chinYM && chinYM < headCrownYM;
    const stature = landmarksValid ? headCrownYM - soleYM : NaN;
    const ratio = landmarksValid ? stature / (headCrownYM - chinYM) : NaN;
    const valid = calibration?.profile === 'adult_78_80_v1' && !isHeadOnly && !nonStandard &&
      [baseline, vs, ratio].every(isFiniteNumber) && baseline > 0 && vs > 0 &&
      (!measuredGrid || Math.abs(measuredGrid.voxelSizeMeters - vs) < 1e-9) &&
      Math.abs(stature - baseline) <= vs / 2 + 1e-9 &&
      (headRatio === undefined || (isFiniteNumber(headRatio) && Math.abs(headRatio - ratio) <= 0.005 + 1e-9)) &&
      ratio >= 7.8 - 1e-9 && ratio <= 8.0 + 1e-9;
    if (!valid) {
      diagnostics.push(createDiagnosticRecord({
        entryId, standard: stdRef, gate: 'S2',
        rule: 'HUMANOID.ANATOMY.ADULT_CALIBRATION', severity: 'error',
        measured: isFiniteNumber(ratio) ? ratio : null, unit: 'ratio',
        sourcePath, status: 'failed',
        message: 'Expected adult_78_80_v1 on a standard adult body, ordered sole/chin/crown landmarks, unchanged stature within half a voxel and a consistent 7.8 to 8.0 head ratio.',
      }));
    }
  }

  // ReusableHumanoidAnatomyCore proportions (for body & full NPCs)
  if (!isHeadOnly) {
    const isNonStandardStatureRace = nonStandard;

    if (calibration === undefined && isFiniteNumber(anatomy.headRatio)) {
      const minRatio = isNonStandardStatureRace ? core.headRatio.smallRaceMin : core.headRatio.min;
      if (anatomy.headRatio < minRatio || anatomy.headRatio > core.headRatio.max) {
        diagnostics.push(
          createDiagnosticRecord({
            entryId,
            standard: stdRef,
            gate: 'S2',
            rule: 'HUMANOID.ANATOMY.HEAD_RATIO_RANGE',
            severity: 'error',
            measured: anatomy.headRatio,
            limit: core.headRatio.target,
            unit: 'ratio',
            sourcePath,
            status: 'failed',
            message: `Head-to-body ratio ${anatomy.headRatio} outside allowed [${minRatio}, ${core.headRatio.max}] (target ${core.headRatio.target}).`,
          })
        );
      }
    }

    if (isFiniteNumber(anatomy.neckWidthMeters)) {
      if (
        anatomy.neckWidthMeters > core.sculptedNeck.maxWidthMeters + 1e-6 ||
        anatomy.neckWidthMeters < core.sculptedNeck.minWidthMeters - 1e-6
      ) {
        diagnostics.push(
          createDiagnosticRecord({
            entryId,
            standard: stdRef,
            gate: 'S2',
            rule: 'HUMANOID.ANATOMY.SCULPTED_NECK_MAX',
            severity: 'error',
            measured: anatomy.neckWidthMeters,
            limit: core.sculptedNeck.maxWidthMeters,
            unit: 'm',
            sourcePath,
            status: 'failed',
            message: `Neck width ${anatomy.neckWidthMeters}m violates sculpted neck bound [${core.sculptedNeck.minWidthMeters}, ${core.sculptedNeck.maxWidthMeters}]m (swallowed neck rejected).`,
          })
        );
      }
    }

    if (isFiniteNumber(anatomy.crotchClearanceMeters) && !isNonStandardStatureRace) {
      if (anatomy.crotchClearanceMeters < core.anatomicalCrotch.minClearanceMeters - 1e-6) {
        diagnostics.push(
          createDiagnosticRecord({
            entryId,
            standard: stdRef,
            gate: 'S2',
            rule: 'HUMANOID.ANATOMY.CROTCH_CLEARANCE_MIN',
            severity: 'error',
            measured: anatomy.crotchClearanceMeters,
            limit: core.anatomicalCrotch.minClearanceMeters,
            unit: 'm',
            sourcePath,
            status: 'failed',
            message: `Crotch clearance ${anatomy.crotchClearanceMeters}m < minimum ${core.anatomicalCrotch.minClearanceMeters}m (diaper crotch rejected).`,
          })
        );
      }
    }

    if (isFiniteNumber(anatomy.torsoDepthMeters) && !isNonStandardStatureRace) {
      if (anatomy.torsoDepthMeters < core.torsoDepth.minDepthMeters - 1e-6) {
        diagnostics.push(
          createDiagnosticRecord({
            entryId,
            standard: stdRef,
            gate: 'S2',
            rule: 'HUMANOID.ANATOMY.TORSO_DEPTH_MIN',
            severity: 'error',
            measured: anatomy.torsoDepthMeters,
            limit: core.torsoDepth.minDepthMeters,
            unit: 'm',
            sourcePath,
            status: 'failed',
            message: `Torso front-to-back depth ${anatomy.torsoDepthMeters}m < minimum ${core.torsoDepth.minDepthMeters}m (flat cardboard torso rejected).`,
          })
        );
      }
    }

    if (isFiniteNumber(anatomy.connectedComponents) && anatomy.connectedComponents !== 1) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S2',
          rule: 'HUMANOID.ANATOMY.ZERO_FLOATING_DEBRIS',
          severity: 'error',
          measured: anatomy.connectedComponents,
          limit: 1,
          unit: 'count',
          sourcePath,
          status: 'failed',
          message: `Humanoid base has ${anatomy.connectedComponents} 26-connected components (expected 1 with zero floating voxels).`,
        })
      );
    }

    if (isBareBody && (subject?.hardWeldedOuterCloak === true || subject?.hardWeldedWeapon === true)) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S3',
          rule: 'HUMANOID.ANATOMY.BARE_UNDER_TUNIC_NO_WELDED_GEAR',
          severity: 'error',
          sourcePath,
          status: 'failed',
          message: 'Playable humanoid bare base must not hard-weld outer cloaks or weapons.',
        })
      );
    }
  }

  // HeadModule seam checks
  if (isHeadOnly) {
    if (!subject?.neckSeamRing || !subject?.hairlineAnchor) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S3',
          rule: 'HUMANOID.HEAD.NECK_SEAM',
          severity: 'error',
          sourcePath,
          status: 'failed',
          message: 'Standalone humanoid.head must expose standard neckSeamRing and hairlineAnchor.',
        })
      );
    }
  }

  // Rev C3 dual-exponent cheeks & 4x2 Option B eyes
  if (isPlainObject(subject?.headCraft)) {
    const hc = subject.headCraft;
    if (isFiniteNumber(hc.midfaceExpFront)) {
      const [lo, hi] = revC3.dualExponentCheeks.midfaceExpFrontRange;
      if (hc.midfaceExpFront < lo || hc.midfaceExpFront > hi) {
        diagnostics.push(
          createDiagnosticRecord({
            entryId,
            standard: stdRef,
            gate: 'S2',
            rule: 'HUMANOID.REV_C3.DUAL_EXPONENT_CHEEKS',
            severity: 'error',
            measured: hc.midfaceExpFront,
            limit: 3.55,
            unit: 'exponent',
            sourcePath,
            status: 'failed',
            message: `Rev C3 midface expFront ${hc.midfaceExpFront} outside full-cheek band [${lo}, ${hi}].`,
          })
        );
      }
    }
    if (hc.closedBlinkIrisLeakVoxels > 0) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S4',
          rule: 'FEATURE.REV_C3_FACE.ZERO_CLOSED_IRIS_LEAK',
          severity: 'error',
          measured: hc.closedBlinkIrisLeakVoxels,
          limit: 0,
          unit: 'voxels',
          sourcePath,
          status: 'failed',
          message: `Closed blink shutter leaks ${hc.closedBlinkIrisLeakVoxels} iris voxel(s); zero leak required.`,
        })
      );
    }
    if (hc.hasDarkGoggleFrame === true || hc.hasExteriorPinkGumBleed === true || hc.hasDetachedBoxJaw === true) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S2',
          rule: 'HUMANOID.REV_C3.ORAL_AND_GOGGLE_BAN',
          severity: 'error',
          sourcePath,
          status: 'failed',
          message: 'Rev C3 oral/goggle hygiene violated (BAN #1 gum bleed, BAN #2 dark goggle frame, or detached box jaw).',
        })
      );
    }
  }

  // Eye sockets & Option B 4x2 verification
  if (Array.isArray(subject?.eyeSockets)) {
    if (subject.eyeSockets.length !== 2) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S2',
          rule: 'HUMANOID.REV_C3.OPTION_B_4X2_EYES',
          severity: 'error',
          measured: subject.eyeSockets.length,
          limit: 2,
          unit: 'count',
          sourcePath,
          status: 'failed',
          message: `Humanoid requires exactly 2 Option B eyeSockets (L and R), got ${subject.eyeSockets.length}.`,
        })
      );
    }
    for (const sock of subject.eyeSockets) {
      if (sock?.recessDepthV !== 1 || sock?.eyeWidthV !== 4 || sock?.eyeHeightV !== 2) {
        diagnostics.push(
          createDiagnosticRecord({
            entryId,
            standard: stdRef,
            gate: 'S2',
            rule: 'HUMANOID.REV_C3.OPTION_B_4X2_EYES',
            severity: 'error',
            measured: `${sock?.eyeWidthV}x${sock?.eyeHeightV}@d=${sock?.recessDepthV}`,
            limit: '4x2@d=1',
            sourcePath,
            status: 'failed',
            message: `Eye socket '${sock?.id}' violates Rev C3 4x2 recessDepthV=1 Option B geometry.`,
          })
        );
      }
      if (typeof sock?.irisHex === 'string') {
        const lum = hexToSrgbLuminance(sock.irisHex);
        if (lum !== null && lum < revC3.optionBEyes.irisMinRelativeLuminance) {
          diagnostics.push(
            createDiagnosticRecord({
              entryId,
              standard: stdRef,
              gate: 'S2',
              rule: 'HUMANOID.REV_C3.OPTION_B_4X2_EYES',
              severity: 'error',
              measured: round4(lum),
              limit: revC3.optionBEyes.irisMinRelativeLuminance,
              unit: 'luminance',
              sourcePath,
              status: 'failed',
              message: `Eye socket '${sock?.id}' irisHex '${sock.irisHex}' luminance ${round4(lum)} < ${revC3.optionBEyes.irisMinRelativeLuminance} (dead black eyes forbidden).`,
            })
          );
        }
      }
    }
  } else {
    diagnostics.push(
      createDiagnosticRecord({
        entryId,
        standard: stdRef,
        gate: 'S2',
        rule: 'HUMANOID.REV_C3.OPTION_B_4X2_EYES',
        severity: 'error',
        sourcePath,
        status: 'failed',
        message: 'Humanoid missing required eyeSockets[] declaration.',
      })
    );
  }

  // Real carved eye_cornea & eyelid_skin voxels check when grid is present
  if (measuredGrid) {
    if (measuredGrid.eyeCorneaVoxels === 0 || measuredGrid.eyelidSkinVoxels === 0) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S2',
          rule: 'FEATURE.OPTION_B_EYES.REAL_CORNEA_VOXELS',
          severity: 'error',
          measured: `cornea=${measuredGrid.eyeCorneaVoxels},eyelid=${measuredGrid.eyelidSkinVoxels}`,
          limit: '>=1 each',
          sourcePath,
          status: 'failed',
          message: 'Dummy metadata-only eyes rejected: voxel grid must contain real carved eye_cornea (30) and eyelid_skin (31) voxels.',
        })
      );
    }
  }

  // Material channel ID table parity check (30/31/32)
  if (isPlainObject(subject?.materialChannelIds)) {
    const ch = subject.materialChannelIds;
    if (
      ch.eye_cornea !== EXPRESSION_MATERIAL_CHANNELS.eyeCornea.id ||
      ch.eyelid_skin !== EXPRESSION_MATERIAL_CHANNELS.eyelidSkin.id ||
      ch.skin_living !== EXPRESSION_MATERIAL_CHANNELS.livingSkin.id
    ) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S1',
          rule: 'HUMANOID.REV_C3.SKIN_MATERIAL_CHANNELS',
          severity: 'error',
          sourcePath,
          status: 'failed',
          message: 'Material channel IDs must lock eye_cornea=30, eyelid_skin=31, skin_living=32.',
        })
      );
    }
  }

  // expressionSpec v1 validation
  if (subject?.expressionSpec) {
    const exprCheck = validateExpressionSpec(subject.expressionSpec);
    if (!exprCheck.ok) {
      for (const err of exprCheck.errors) {
        diagnostics.push(
          createDiagnosticRecord({
            entryId,
            standard: stdRef,
            gate: 'S3',
            rule: 'FEATURE.EXPRESSION_SPEC.VALID_V1',
            severity: 'error',
            sourcePath,
            status: 'failed',
            message: `expressionSpec violation [${err.code}]: ${err.message}`,
          })
        );
      }
    }
  } else {
    diagnostics.push(
      createDiagnosticRecord({
        entryId,
        standard: stdRef,
        gate: 'S3',
        rule: 'FEATURE.EXPRESSION_SPEC.VALID_V1',
        severity: 'error',
        sourcePath,
        status: 'failed',
        message: 'Humanoid missing required pure-data expressionSpec v1.',
      })
    );
  }

  // 20+5 bones check (for full humanoid body/NPC)
  if (!isHeadOnly && Array.isArray(subject?.bones)) {
    const boneSet = new Set(subject.bones);
    const requiredBones = [...CANONICAL_HUMANOID_BONES.body, ...CANONICAL_HUMANOID_BONES.facial];
    const missing = requiredBones.filter((b) => !boneSet.has(b));
    if (missing.length > 0) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S3',
          rule: 'HUMANOID.RIG.BONES_20_PLUS_5',
          severity: 'error',
          measured: requiredBones.length - missing.length,
          limit: requiredBones.length,
          unit: 'count',
          sourcePath,
          status: 'failed',
          message: `Humanoid rig missing canonical 20+5 bones: ${missing.join(', ')}.`,
        })
      );
    }
  }

  // 9 base sockets check
  if (!isHeadOnly && Array.isArray(subject?.sockets)) {
    const sockSet = new Set(subject.sockets);
    const missingBase = humanoids.rigAndMaskContract.baseSockets.filter((s) => !sockSet.has(s));
    if (missingBase.length > 0) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S3',
          rule: 'HUMANOID.RIG.SOCKETS_9_PLUS_8',
          severity: 'error',
          measured: 9 - missingBase.length,
          limit: 9,
          unit: 'count',
          sourcePath,
          status: 'failed',
          message: `Humanoid rig missing canonical base sockets: ${missingBase.join(', ')}.`,
        })
      );
    }
  }

  // 18 bodyMask regions + 4 protected zones check
  if (!isHeadOnly && Array.isArray(subject?.bodyRegions)) {
    const regionSet = new Set(subject.bodyRegions);
    const missingReg = humanoids.rigAndMaskContract.bodyRegions.filter((r) => !regionSet.has(r));
    if (missingReg.length > 0) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S3',
          rule: 'HUMANOID.BODY_MASK.PROTECTED_4_ZONES',
          severity: 'error',
          measured: regionSet.size,
          limit: 18,
          unit: 'count',
          sourcePath,
          status: 'failed',
          message: `Humanoid bodyRegions missing canonical 18-zone partition(s): ${missingReg.join(', ')}.`,
        })
      );
    }
  }
  if (Array.isArray(subject?.culledRegions)) {
    const badCull = subject.culledRegions.filter((r) => PROTECTED_BODY_REGIONS.includes(r));
    if (badCull.length > 0) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S3',
          rule: 'HUMANOID.BODY_MASK.PROTECTED_4_ZONES',
          severity: 'error',
          sourcePath,
          status: 'failed',
          message: `Permanently protected regions cannot be culled: ${badCull.join(', ')}.`,
        })
      );
    }
  }

  const ok = diagnostics.length === 0;
  return {
    ok,
    status: ok ? 'passed' : 'failed',
    entryId,
    standardRef: stdRef,
    measuredAnatomy: anatomy,
    diagnostics,
  };
}

/**
 * Validates a modular swappable appearance component across all 6 contracts:
 * face, hair, eyebrow, beard, ear_horn, tattoo_scar.
 */
export function checkModularComponentStandard(subject, options = {}) {
  const bundle = options.standards || loadCharacterStandards(options);
  const { registry, components } = bundle;
  const entryId = subject?.entryId || subject?.id || '<unknown>';
  const sourcePath = subject?.sourcePath || null;
  const componentType = subject?.componentType || null;
  const diagnostics = [];

  const contract = componentType ? components.modularComponentContracts[componentType] : null;
  if (!contract) {
    diagnostics.push(
      createDiagnosticRecord({
        entryId,
        standard: subject?.standardId || null,
        gate: 'S0',
        rule: 'COMPONENT.UNKNOWN_TYPE',
        severity: 'error',
        sourcePath,
        status: 'failed',
        message: `Unknown modular componentType '${componentType}'; must be one of ${Object.keys(components.modularComponentContracts).join(', ')}.`,
      })
    );
    return { ok: false, status: 'failed', entryId, standardRef: null, diagnostics };
  }

  const resolved = tryResolveStandard(
    {
      entryId,
      category: subject?.category || contract.ownerCategory,
      standardId: subject?.standardId || contract.linkedStandardId,
      standardVersion: subject?.standardVersion,
      features: subject?.features,
      rigProfile: subject?.rigProfile,
    },
    registry
  );

  if (!resolved.ok) {
    for (const err of resolved.errors) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: contract.linkedStandardId,
          gate: 'S0',
          rule: `REGISTRY.${err.code}`,
          severity: 'error',
          sourcePath,
          status: 'failed',
          message: err.message,
        })
      );
    }
    return { ok: false, status: 'failed', entryId, standardRef: null, diagnostics };
  }

  const stdRef = resolved.standard.standardRef;
  checkCrossEngineSourceHygiene(subject?.sourceCode, entryId, stdRef, sourcePath, diagnostics);

  // Per-instance palette isolation check
  if (!Array.isArray(subject?.paletteSlots) || subject.paletteSlots.length === 0) {
    diagnostics.push(
      createDiagnosticRecord({
        entryId,
        standard: stdRef,
        gate: 'S4',
        rule: 'COMPONENT.PALETTE.PER_INSTANCE_ISOLATION',
        severity: 'error',
        sourcePath,
        status: 'failed',
        message: `Modular component '${entryId}' must declare non-empty paletteSlots for per-instance isolation.`,
      })
    );
  }
  if (subject?.mutatesSharedBaseMesh === true || subject?.swapsFullHeadMesh === true) {
    diagnostics.push(
      createDiagnosticRecord({
        entryId,
        standard: stdRef,
        gate: 'S3',
        rule: 'COMPONENT.SWAP.NO_FULL_HEAD_SWAP_FOR_COLOR_OR_BLINK',
        severity: 'error',
        sourcePath,
        status: 'failed',
        message: 'Modular component swaps must never mutate shared base meshes or swap an entire head mesh for color/blink/marks.',
      })
    );
  }

  const occ = subject?.grid ? extractOccupancy(subject.grid) : null;

  if (componentType === 'face') {
    const headCheck = checkHumanoidStandard(
      { ...subject, category: 'humanoid_head', standardId: 'humanoid.head' },
      { standards: bundle }
    );
    diagnostics.push(...headCheck.diagnostics);
  } else if (componentType === 'hair') {
    if (subject?.anchorId !== 'head.scalp') {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S3',
          rule: 'COMPONENT.HAIR.SCALP_BOUNDARY',
          severity: 'error',
          sourcePath,
          status: 'failed',
          message: `Hair component anchorId must be 'head.scalp', got '${subject?.anchorId}'.`,
        })
      );
    }
    const variants = Array.isArray(subject?.hairVariants) ? subject.hairVariants : [];
    const missingVariants = contract.requiredRenderVariants.filter((v) => !variants.includes(v));
    if (missingVariants.length > 0) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S3',
          rule: 'COMPONENT.HAIR.COEXISTENCE_4_VARIANTS',
          severity: 'error',
          sourcePath,
          status: 'failed',
          message: `Hair component missing coexistence render variants: ${missingVariants.join(', ')}.`,
        })
      );
    }
    if (subject?.mutatesRecipeHairstyleIdOnHatEquip === true) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S3',
          rule: 'COMPONENT.HAIR.COEXISTENCE_4_VARIANTS',
          severity: 'error',
          sourcePath,
          status: 'failed',
          message: 'Equipping headwear must never mutate saved recipe hairstyleId.',
        })
      );
    }
    if (occ) {
      const comp = analyzeConnectedComponents26(occ);
      const hairCheck = checkHairSilhouetteAndPattern(occ, { ...subject, isHair: true });
      if (comp.componentCount !== 1 || !hairCheck.ok) {
        diagnostics.push(
          createDiagnosticRecord({
            entryId,
            standard: stdRef,
            gate: 'S2',
            rule: 'COMPONENT.HAIR.NO_WAFFLE_CHECKERBOARD_DEBRIS',
            severity: 'error',
            measured: comp.componentCount,
            limit: 1,
            sourcePath,
            status: 'failed',
            message: [
              comp.componentCount !== 1 ? `Hair has ${comp.componentCount} disconnected components (expected 1).` : null,
              ...hairCheck.reasons,
            ].filter(Boolean).join(' '),
          })
        );
      }
    }
  } else if (componentType === 'eyebrow') {
    const bones = Array.isArray(subject?.anchorBones) ? subject.anchorBones : [];
    if (!bones.includes('brow.L') || !bones.includes('brow.R')) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S3',
          rule: 'COMPONENT.BROW.BONE_BINDING',
          severity: 'error',
          sourcePath,
          status: 'failed',
          message: 'Eyebrow component must bind to both brow.L and brow.R.',
        })
      );
    }
    if (isFiniteNumber(subject?.maxAdjacentDy) && subject.maxAdjacentDy > 1) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S2',
          rule: 'COMPONENT.BROW.ADJACENT_DY_LE_1',
          severity: 'error',
          measured: subject.maxAdjacentDy,
          limit: 1,
          unit: 'voxel',
          sourcePath,
          status: 'failed',
          message: `Eyebrow adjacent column delta-Y ${subject.maxAdjacentDy} > 1 (floating brow bricks forbidden).`,
        })
      );
    }
    if (isFiniteNumber(subject?.reliefZ) && (subject.reliefZ < 0 || subject.reliefZ > 2)) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S2',
          rule: 'COMPONENT.BROW.MAX_RELIEF_Z_2V',
          severity: 'error',
          measured: subject.reliefZ,
          limit: 2,
          unit: 'voxel',
          sourcePath,
          status: 'failed',
          message: `Eyebrow reliefZ ${subject.reliefZ} out of allowed [0, 2] voxel range.`,
        })
      );
    }
  } else if (componentType === 'beard') {
    if (subject?.anchorId !== 'head.beard') {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S3',
          rule: 'COMPONENT.BEARD.DUAL_BINDING',
          severity: 'error',
          sourcePath,
          status: 'failed',
          message: `Beard anchorId must be 'head.beard', got '${subject?.anchorId}'.`,
        })
      );
    }
    const jw = subject?.jawWeightBinding;
    const sum = isPlainObject(jw) && isFiniteNumber(jw.head) && isFiniteNumber(jw.jaw) ? jw.head + jw.jaw : null;
    if (sum === null || Math.abs(sum - 1) > 0.001 || jw.jaw < 0.1 || jw.head < 0) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S3',
          rule: 'COMPONENT.BEARD.JAW_WEIGHT_SPLIT_VALID',
          severity: 'error',
          measured: sum,
          limit: 1,
          sourcePath,
          status: 'failed',
          message: 'Beard jawWeightBinding must specify non-negative head + jaw weights summing to 1.0 with jaw >= 0.1.',
        })
      );
    }
  } else if (componentType === 'ear_horn') {
    const anchors = Array.isArray(subject?.anchors)
      ? subject.anchors
      : subject?.anchorId
        ? [subject.anchorId]
        : [];
    const invalidAnchors = anchors.filter((a) => !contract.allowedAnchors.includes(a));
    if (anchors.length === 0 || invalidAnchors.length > 0) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S3',
          rule: 'COMPONENT.EAR_HORN.BILATERAL_ANCHORS_AND_ACCOMMODATION',
          severity: 'error',
          sourcePath,
          status: 'failed',
          message: `Invalid or missing ear_horn anchor(s): ${invalidAnchors.join(', ') || '<none>'}.`,
        })
      );
    }
    if (
      !subject?.speciesTopology ||
      !Array.isArray(subject?.accommodationTags) ||
      subject.accommodationTags.length === 0
    ) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S3',
          rule: 'COMPONENT.EAR_HORN.BILATERAL_ANCHORS_AND_ACCOMMODATION',
          severity: 'error',
          sourcePath,
          status: 'failed',
          message: 'ear_horn species part must declare speciesTopology and at least one wearable accommodationTag.',
        })
      );
    }
  } else if (componentType === 'tattoo_scar') {
    if (!contract.allowedAnchors.includes(subject?.anchorId)) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S1',
          rule: 'COMPONENT.TATTOO_SCAR.VALID_SURFACE_ANCHOR',
          severity: 'error',
          sourcePath,
          status: 'failed',
          message: `tattoo_scar anchorId '${subject?.anchorId}' is not an allowed surface anchor.`,
        })
      );
    }
    if (!contract.allowedKinds.includes(subject?.kind)) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S1',
          rule: 'COMPONENT.TATTOO_SCAR.VALID_SURFACE_ANCHOR',
          severity: 'error',
          sourcePath,
          status: 'failed',
          message: `tattoo_scar kind '${subject?.kind}' must be one of ${contract.allowedKinds.join(', ')}.`,
        })
      );
    }
    if (!contract.allowedSurfaceMaskModes.includes(subject?.surfaceMaskMode)) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId,
          standard: stdRef,
          gate: 'S1',
          rule: 'COMPONENT.TATTOO_SCAR.VALID_SURFACE_ANCHOR',
          severity: 'error',
          sourcePath,
          status: 'failed',
          message: `tattoo_scar surfaceMaskMode '${subject?.surfaceMaskMode}' must be local_uv_overlay or voxel_surface_semantic_mask.`,
        })
      );
    }
  }

  const ok = diagnostics.length === 0;
  return {
    ok,
    status: ok ? 'passed' : 'failed',
    entryId,
    componentType,
    standardRef: stdRef,
    diagnostics,
  };
}

/**
 * Validates a single garment against both the frozen registry standard and the
 * brutal garment-shape-audit.mjs rules.
 */
export function checkGarmentStandard(descriptor, options = {}) {
  const bundle = options.standards || loadCharacterStandards(options);
  const { registry } = bundle;
  const entryId = descriptor?.entryId || descriptor?.id || descriptor?.garmentMeta?.id || '<unknown>';
  const sourcePath = descriptor?.sourcePath || null;
  const diagnostics = [];

  const hostSlot = descriptor?.hostSlot || descriptor?.garmentMeta?.slot;
  const isExtensionSlot = hostSlot === 'gloves' || hostSlot === 'hair';

  let stdRef = null;
  if (!isExtensionSlot) {
    const resolved = tryResolveStandard(
      {
        entryId,
        category: descriptor?.category || 'garment',
        standardId: descriptor?.standardId,
        standardVersion: descriptor?.standardVersion,
        hostSlot,
        garmentMeta: descriptor?.garmentMeta,
        optTier: descriptor?.optTier || descriptor?.garmentMeta?.optTier,
        features: descriptor?.features,
        rigProfile: descriptor?.rigProfile,
      },
      registry
    );

    if (!resolved.ok) {
      for (const err of resolved.errors) {
        diagnostics.push(
          createDiagnosticRecord({
            entryId,
            standard: descriptor?.standardId || null,
            gate: 'S0',
            rule: `REGISTRY.${err.code}`,
            severity: 'error',
            sourcePath,
            status: 'failed',
            message: err.message,
          })
        );
      }
      return { ok: false, status: 'failed', entryId, standardRef: null, diagnostics, shapeAudit: null };
    }
    stdRef = resolved.standard.standardRef;
  } else {
    stdRef = hostSlot === 'hair' ? 'component.hair@1.0.0' : 'garment.upper@1.0.0';
  }

  checkCrossEngineSourceHygiene(descriptor?.sourceCode, entryId, stdRef, sourcePath, diagnostics);

  const shapeAudit = auditGarmentShape(descriptor, options);
  for (const f of shapeAudit.findings) {
    diagnostics.push(
      createDiagnosticRecord({
        entryId: f.entryId,
        standard: stdRef,
        gate: f.gate,
        rule: f.ruleId,
        severity: f.severity,
        measured: f.measured,
        limit: f.limit,
        unit: f.unit,
        sourcePath,
        status: 'failed',
        message: f.message,
      })
    );
  }

  const ok = diagnostics.length === 0;
  return {
    ok,
    status: ok ? 'passed' : 'failed',
    entryId,
    standardRef: stdRef,
    diagnostics,
    shapeAudit,
  };
}

/**
 * Validates a full wave or multi-wave garment batch with both per-garment standard
 * checks AND cross-garment anti-clone hard gates.
 */
export function checkGarmentBatchStandard(descriptors, options = {}) {
  const bundle = options.standards || loadCharacterStandards(options);
  const items = Array.isArray(descriptors) ? descriptors : [];
  const diagnostics = [];

  for (const desc of items) {
    const single = checkGarmentStandard(desc, { ...options, standards: bundle });
    // Keep only non-shapeAudit registry/hygiene errors here so we do not duplicate shapeAudit findings
    for (const d of single.diagnostics) {
      if (d.rule.startsWith('REGISTRY.') || d.rule.startsWith('COMMON.')) {
        diagnostics.push(d);
      }
    }
  }

  const batchAudit = auditGarmentBatch(items, options);
  for (const f of batchAudit.allFindings) {
    diagnostics.push(
      createDiagnosticRecord({
        entryId: f.entryId,
        standard: 'garments.v1@1.0.0',
        gate: f.gate,
        rule: f.ruleId,
        severity: f.severity,
        measured: f.measured,
        limit: f.limit,
        unit: f.unit,
        status: 'failed',
        message: f.message,
      })
    );
  }

  const ok = diagnostics.length === 0;
  return {
    ok,
    status: ok ? 'passed' : 'failed',
    summary: batchAudit.summary,
    diagnostics,
    batchAudit,
  };
}

/**
 * Verifies the Wave-8B expected 287-garment distribution across release_scope.v1.json,
 * slot_mapping.json, and garments.v1.json, enforcing that actual delivery remains
 * strictly `unverified` (never `passed`) until a real verified delivery passes all
 * 5 anti-clone and topology gates.
 */
export function verifyWave8bExpectedDistribution(options = {}) {
  const bundle = options.standards || loadCharacterStandards(options);
  const { registry, garments, slotMapping } = bundle;
  const waveScope = getReleaseScopeForWave('Wave-8B', registry);
  const gScope = garments.wave8bDeliveryScope;
  const smDist = slotMapping.wave8bDistribution;
  const diagnostics = [];

  if (!waveScope || !gScope || !smDist) {
    diagnostics.push(
      createDiagnosticRecord({
        entryId: 'Wave-8B',
        standard: 'garments.v1@1.0.0',
        gate: 'S0',
        rule: 'GARMENT.WAVE8B.UNVERIFIED_UNTIL_DELIVERY_AUDITED',
        severity: 'error',
        status: 'blocked',
        message: 'Missing Wave-8B scope definition across release_scope, garments.v1, or slot_mapping.',
      })
    );
    return {
      contractConsistent: false,
      deliveryStatus: 'blocked',
      expectedTotal: 0,
      diagnostics,
    };
  }

  const expectedByHostSlot = {
    upper_outfit: 78,
    cloak_backpiece: 64,
    headwear_hat: 49,
    lower_outfit: 41,
    waist_ornament: 24,
    face_accessory: 19,
    footwear_shoes: 12,
  };
  const expectedByOptTier = {
    'G-OPT1': 133,
    'G-OPT12': 71,
    'G-OPT13': 82,
    'G-OPT123': 1,
  };

  const errors = [];
  const sumSlots = (obj) => Object.values(obj).reduce((a, b) => a + b, 0);

  if (waveScope.totalGarments !== 287 || gScope.expectedTotal !== 287 || smDist.totalGarments !== 287) {
    errors.push('Wave-8B totalGarments mismatch against locked 287 contract.');
  }
  if (
    sumSlots(waveScope.contract.hostSlotCounts) !== 287 ||
    sumSlots(gScope.expectedByHostSlot) !== 287 ||
    sumSlots(smDist.byHostSlot) !== 287
  ) {
    errors.push('Wave-8B hostSlot sum does not equal 287.');
  }

  for (const [slot, count] of Object.entries(expectedByHostSlot)) {
    if (
      waveScope.contract.hostSlotCounts[slot] !== count ||
      gScope.expectedByHostSlot[slot] !== count ||
      smDist.byHostSlot[slot] !== count
    ) {
      errors.push(`Wave-8B hostSlot '${slot}' count disagrees with locked ${count}.`);
    }
  }
  for (const [tier, count] of Object.entries(expectedByOptTier)) {
    if (
      waveScope.contract.optTierCounts[tier] !== count ||
      gScope.expectedByOptTier[tier] !== count ||
      smDist.byOptTier[tier] !== count
    ) {
      errors.push(`Wave-8B optTier '${tier}' count disagrees with locked ${count}.`);
    }
  }

  if (
    waveScope.contract.splitSkirtCount !== 72 ||
    gScope.expectedSplitSkirtCount !== 72 ||
    smDist.totalSplitSkirtCount !== 72
  ) {
    errors.push('Wave-8B splitSkirtCount does not equal 72 (71 G-OPT12 + 1 G-OPT123).');
  }
  if (
    waveScope.contract.xpbdClothCount !== 83 ||
    gScope.expectedXpbdClothCount !== 83 ||
    smDist.totalDynamicClothCount !== 83
  ) {
    errors.push('Wave-8B xpbdClothCount does not equal 83 (82 G-OPT13 + 1 G-OPT123).');
  }
  if (
    waveScope.contract.hairstylesWithinHeadwearHatCount !== 16 ||
    gScope.expectedHeadwearMisfiledHairCount !== 16 ||
    smDist.headwearMisfiledHairCount !== 16
  ) {
    errors.push('Wave-8B misfiled hairstyle count inside headwear_hat does not equal 16.');
  }

  // Delivery status MUST stay 'unverified' unless an actual audited 287-garment delivery is supplied
  const deliveredBatch = options.deliveredBatch || null;
  let deliveryStatus = 'unverified';

  if (errors.length > 0) {
    deliveryStatus = 'failed';
    for (const msg of errors) {
      diagnostics.push(
        createDiagnosticRecord({
          entryId: 'Wave-8B',
          standard: 'garments.v1@1.0.0',
          gate: 'S0',
          rule: 'GARMENT.WAVE8B.UNVERIFIED_UNTIL_DELIVERY_AUDITED',
          severity: 'error',
          status: 'failed',
          message: msg,
        })
      );
    }
  } else if (!deliveredBatch) {
    deliveryStatus =
      waveScope.intakeVerificationStatus === 'unverified' &&
      gScope.intakeVerificationStatus === 'unverified'
        ? 'unverified'
        : 'failed';
    diagnostics.push(
      createDiagnosticRecord({
        entryId: 'Wave-8B',
        standard: 'garments.v1@1.0.0',
        gate: 'S0',
        rule: 'GARMENT.WAVE8B.UNVERIFIED_UNTIL_DELIVERY_AUDITED',
        severity: 'info',
        measured: 0,
        limit: 287,
        unit: 'garments',
        status: deliveryStatus,
        message: 'Wave-8B expected 287-garment contract is consistent; delivery remains unverified until clean re-delivery passes all 5 hard gates.',
      })
    );
  } else {
    const batchResult = checkGarmentBatchStandard(deliveredBatch, { ...options, standards: bundle });
    if (deliveredBatch.length !== 287 || !batchResult.ok) {
      deliveryStatus = 'failed';
      diagnostics.push(...batchResult.diagnostics);
      if (deliveredBatch.length !== 287) {
        diagnostics.push(
          createDiagnosticRecord({
            entryId: 'Wave-8B',
            standard: 'garments.v1@1.0.0',
            gate: 'S0',
            rule: 'GARMENT.WAVE8B.UNVERIFIED_UNTIL_DELIVERY_AUDITED',
            severity: 'error',
            measured: deliveredBatch.length,
            limit: 287,
            unit: 'garments',
            status: 'failed',
            message: `Wave-8B delivery contains ${deliveredBatch.length} garments; exact 287 required.`,
          })
        );
      }
    } else {
      deliveryStatus = 'passed';
    }
  }

  return {
    contractConsistent: errors.length === 0,
    deliveryStatus,
    expectedTotal: 287,
    expectedByHostSlot,
    expectedByOptTier,
    expectedSplitSkirtCount: 72,
    expectedXpbdClothCount: 83,
    expectedMisfiledHairCount: 16,
    crossRaceBaseMatrix: 287 * 17,
    crossRaceFullMatrix: 287 * 17 * 3,
    errors,
    diagnostics,
  };
}
