#!/usr/bin/env node
/**
 * @file scripts/engineering/check-complex-plans.mjs
 * Separates three complex-building verification layers (Turn 22 section 3.2, A8):
 * 1. Plan structure (`eng:complex`): pure ComplexPlan JSON validation (no builds).
 * 2. Metadata inventory (`--prototypes`): lazy descriptor match (zero build() calls).
 * 3. Explicit prototype build probe (`--prototypes --build`): real 3-LOD
 *    `PrototypeLibrary.buildModule` and `measureAddress` verification with exact
 *    `--plan ID` / `--module ID` filtering and deterministic cache/buffer release.
 *    Unrun whole-site terrain/spatial checks and independent review stay explicitly
 *    marked `unverified` and never authorize live admission.
 *
 * Exports:
 * - `inspectPlans`: preserved pure structural validator (`tests/turn15-contracts.test.js`,
 *   `tests/turn20-complex-library.test.js`).
 */

import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readComplexPlan, complexCell } from '../../src/world/architecture/ComplexPlan.js';
import { createComplexSite } from '../../src/world/complex/ComplexSite.js';
import { sitePoint } from '../../src/world/complex/SiteFit.js';
import { PrototypeLibrary, reviewComplexCompatibility } from '../../src/world/complex/PrototypeLibrary.js';

const ID_PATTERN = /^[a-z][a-z0-9_]{0,63}$/;
const EPS = 1e-6;
const FACE_NORMALS = Object.freeze({
  '+X': Object.freeze([1, 0, 0]),
  '-X': Object.freeze([-1, 0, 0]),
  '+Y': Object.freeze([0, 1, 0]),
  '-Y': Object.freeze([0, -1, 0]),
  '+Z': Object.freeze([0, 0, 1]),
  '-Z': Object.freeze([0, 0, -1]),
});
const EXTERNAL_ADDRESS_CODES = new Set([
  'missing_terrain',
  'missing_street_terrain',
  'site_survey_unverified',
  'missing_spatial_evidence',
  'missing_spatial_probe',
  'missing_streets',
  'missing_targets',
  'unreachable',
  'no_return',
  'missing_interiors',
  'missing_interior',
  'no_door_crossing',
  'no_street_entry',
]);
const FAILED_COMPAT_REASONS = new Set([
  'verified_failed',
  'digest_mismatch',
  'conflict',
  'stale_measurement',
  'invalid_review',
]);

function compareCodePoint(a, b) {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

function roundMm(value) {
  const n = Math.round(value * 1000) / 1000;
  return n === 0 ? 0 : n;
}

function rotateFace(face, turn) {
  const normal = FACE_NORMALS[face];
  if (!normal) return null;
  if (normal[1] !== 0) return face;
  const r = sitePoint({ at: [0, 0, 0], turn }, normal);
  if (r[0] > 0.5) return '+X';
  if (r[0] < -0.5) return '-X';
  if (r[2] > 0.5) return '+Z';
  return '-Z';
}

function readSingleStringFlag(list, name, { requireId = false } = {}) {
  if (!Array.isArray(list) || list.length === 0) return { ok: true, value: null };
  if (list.length > 1) {
    return {
      ok: false,
      error: 'duplicate_flag',
      flag: `--${name}`,
      message: `Duplicate --${name} flag is not allowed`,
    };
  }
  const raw = list[0];
  if (typeof raw !== 'string' || raw.trim().length === 0 || raw.trim() !== raw) {
    return {
      ok: false,
      error: 'empty_filter',
      flag: `--${name}`,
      message: `--${name} requires a nonempty trimmed value`,
    };
  }
  if (requireId && !ID_PATTERN.test(raw)) {
    return {
      ok: false,
      error: 'invalid_filter_id',
      flag: `--${name}`,
      value: raw,
      message: `--${name} must match an exact plan/module identifier (${ID_PATTERN})`,
    };
  }
  return { ok: true, value: raw };
}

function parseCliArgs(argv) {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      strict: true,
      allowPositionals: false,
      options: {
        file: { type: 'string', multiple: true },
        prototypes: { type: 'boolean', default: false },
        build: { type: 'boolean', default: false },
        plan: { type: 'string', multiple: true },
        module: { type: 'string', multiple: true },
        strict: { type: 'boolean', default: false },
      },
    });
  } catch (error) {
    return {
      ok: false,
      exitCode: 2,
      error: 'invalid_arguments',
      message: error instanceof Error ? error.message : String(error),
    };
  }
  const { values } = parsed;
  const fileRes = readSingleStringFlag(values.file, 'file');
  if (!fileRes.ok) return { ...fileRes, exitCode: 2 };
  const planRes = readSingleStringFlag(values.plan, 'plan', { requireId: true });
  if (!planRes.ok) return { ...planRes, exitCode: 2 };
  const moduleRes = readSingleStringFlag(values.module, 'module', { requireId: true });
  if (!moduleRes.ok) return { ...moduleRes, exitCode: 2 };

  if (values.build && !values.prototypes) {
    return {
      ok: false,
      exitCode: 2,
      error: 'build_requires_prototypes',
      message: '--build requires --prototypes',
    };
  }
  if ((planRes.value !== null || moduleRes.value !== null) && !values.prototypes) {
    return {
      ok: false,
      exitCode: 2,
      error: 'filter_requires_prototypes',
      message: '--plan and --module require --prototypes',
    };
  }
  if (moduleRes.value !== null && planRes.value === null) {
    return {
      ok: false,
      exitCode: 2,
      error: 'module_filter_requires_plan',
      message: '--module requires --plan for exact (planId, revision, moduleId) isolation',
    };
  }
  return {
    ok: true,
    file: fileRes.value,
    prototypes: values.prototypes,
    build: values.build,
    planFilter: planRes.value,
    moduleFilter: moduleRes.value,
    strict: values.strict,
  };
}

function selectScope(plans, structural, planFilter, moduleFilter) {
  const scope = moduleFilter !== null ? 'module' : planFilter !== null ? 'plan' : 'all';
  const availablePlans = plans.map((p) => p.id).sort(compareCodePoint);
  if (planFilter !== null) {
    const idx = plans.findIndex((p) => p.id === planFilter);
    if (idx < 0) {
      return {
        ok: false,
        reason: 'unknown_plan',
        availablePlans,
        selection: {
          scope,
          planId: planFilter,
          moduleId: moduleFilter,
          matchedPlans: 0,
          matchedModules: 0,
        },
      };
    }
    const plan = plans[idx];
    const availableModules = plan.modules.map((m) => m.id).sort(compareCodePoint);
    if (moduleFilter !== null) {
      if (!availableModules.includes(moduleFilter)) {
        return {
          ok: false,
          reason: 'unknown_module',
          planId: planFilter,
          availableModules,
          selection: {
            scope,
            planId: planFilter,
            moduleId: moduleFilter,
            matchedPlans: 1,
            matchedModules: 0,
          },
        };
      }
      return {
        ok: true,
        scope,
        selectedPlans: [{ plan, structural: structural[idx], index: idx }],
        selectedModuleIds: new Map([[plan.id, [moduleFilter]]]),
        selection: {
          scope,
          planId: planFilter,
          moduleId: moduleFilter,
          matchedPlans: 1,
          matchedModules: 1,
        },
      };
    }
    return {
      ok: true,
      scope,
      selectedPlans: [{ plan, structural: structural[idx], index: idx }],
      selectedModuleIds: new Map([[plan.id, availableModules]]),
      selection: {
        scope,
        planId: planFilter,
        moduleId: null,
        matchedPlans: 1,
        matchedModules: availableModules.length,
      },
    };
  }

  const selectedPlans = plans.map((plan, index) => ({ plan, structural: structural[index], index }));
  const selectedModuleIds = new Map();
  let matchedModules = 0;
  for (const plan of plans) {
    const ids = plan.modules.map((m) => m.id).sort(compareCodePoint);
    selectedModuleIds.set(plan.id, ids);
    matchedModules += ids.length;
  }
  if (selectedPlans.length === 0 || matchedModules === 0) {
    return {
      ok: false,
      reason: 'empty_selection',
      availablePlans,
      selection: {
        scope,
        planId: null,
        moduleId: null,
        matchedPlans: selectedPlans.length,
        matchedModules,
      },
    };
  }
  return {
    ok: true,
    scope,
    selectedPlans,
    selectedModuleIds,
    selection: {
      scope,
      planId: null,
      moduleId: null,
      matchedPlans: selectedPlans.length,
      matchedModules,
    },
  };
}

function summarizeIndependentReview(compatibility) {
  if (!compatibility) {
    return {
      status: 'unverified',
      executed: false,
      ok: false,
      reason: 'not_evaluated',
      enabled: [],
      disabled: [],
      gaps: [],
    };
  }
  const hasFailure = compatibility.gaps.some((g) => FAILED_COMPAT_REASONS.has(g.reason));
  const status = compatibility.ok ? 'passed' : hasFailure ? 'failed' : 'unverified';
  return {
    status,
    executed: true,
    ok: compatibility.ok,
    reason: compatibility.reason ?? null,
    enabled: [...compatibility.enabled],
    disabled: [...compatibility.disabled],
    gaps: compatibility.gaps.map((g) => ({ ...g })),
  };
}

function summarizeAdmission({ metadataStatus, moduleBuildStatus, wholeSite, independentReview, releaseStatus, scope }) {
  const blockingReasons = [];
  if (metadataStatus !== 'passed') blockingReasons.push(`metadata_${metadataStatus}`);
  if (scope === 'module') blockingReasons.push('single_module_scope_only');
  if (moduleBuildStatus !== 'passed') blockingReasons.push(`module_build_${moduleBuildStatus}`);
  if (wholeSite.status !== 'passed') blockingReasons.push(`whole_site_${wholeSite.status}`);
  if (independentReview.status !== 'passed') blockingReasons.push(`independent_review_${independentReview.status}`);
  if (releaseStatus !== 'passed') blockingReasons.push(`release_${releaseStatus}`);
  const hasFailed = metadataStatus === 'failed' ||
    moduleBuildStatus === 'failed' ||
    wholeSite.status === 'failed' ||
    independentReview.status === 'failed' ||
    releaseStatus === 'failed';
  const ok = blockingReasons.length === 0;
  return {
    ok,
    status: ok ? 'passed' : hasFailed ? 'failed' : 'unverified',
    reason: blockingReasons[0] ?? null,
    blockingReasons,
  };
}

function findRepresentativeAddress(plan, moduleId) {
  const streetByGroup = new Map();
  for (const s of plan.streets) {
    if (!streetByGroup.has(s.group)) streetByGroup.set(s.group, [...s.index]);
  }
  const candidates = [...plan.groups]
    .filter((g) => g.choices.includes(moduleId))
    .sort((a, b) => compareCodePoint(a.id, b.id));
  if (candidates.length === 0) return null;
  for (const g of candidates) {
    const idx = streetByGroup.get(g.id);
    if (idx) return { group: g.id, index: idx, isStreet: true };
  }
  return { group: candidates[0].id, index: [0, 0, 0], isStreet: false };
}

function firstTouchingIndices(left, right, axis) {
  const tanAxis = axis === 0 ? 2 : 0;
  const iaAxis = left.repeat[axis] - 1;
  const ibAxis = 0;
  for (let ay = 0; ay < left.repeat[1]; ay += 1) {
    const ay0 = left.atM[1] + ay * left.stepM[1];
    const ay1 = ay0 + left.stepM[1];
    for (let by = 0; by < right.repeat[1]; by += 1) {
      const by0 = right.atM[1] + by * right.stepM[1];
      const by1 = by0 + right.stepM[1];
      if (Math.max(ay0, by0) >= Math.min(ay1, by1) - EPS) continue;
      for (let au = 0; au < left.repeat[tanAxis]; au += 1) {
        const au0 = left.atM[tanAxis] + au * left.stepM[tanAxis];
        const au1 = au0 + left.stepM[tanAxis];
        for (let bu = 0; bu < right.repeat[tanAxis]; bu += 1) {
          const bu0 = right.atM[tanAxis] + bu * right.stepM[tanAxis];
          const bu1 = bu0 + right.stepM[tanAxis];
          const uLo = Math.max(au0, bu0);
          const uHi = Math.min(au1, bu1);
          if (uLo >= uHi - EPS) continue;
          const idxA = [0, ay, 0];
          idxA[axis] = iaAxis;
          idxA[tanAxis] = au;
          const idxB = [0, by, 0];
          idxB[axis] = ibAxis;
          idxB[tanAxis] = bu;
          return { idxA, idxB, uLo, uHi, yLo: Math.max(ay0, by0), yHi: Math.min(ay1, by1) };
        }
      }
    }
  }
  return null;
}

function hasFacingPortals(metaA, turnA, posA, metaB, turnB, posB, axis, uLo, uHi, minWidthM) {
  if (!metaA || !metaB) return false;
  const faceA = axis === 0 ? '+X' : '+Z';
  const faceB = axis === 0 ? '-X' : '-Z';
  const tanAxis = axis === 0 ? 2 : 0;
  for (const pA of metaA.portals) {
    if (rotateFace(pA.face, turnA) !== faceA) continue;
    const cA = sitePoint({ at: posA, turn: turnA }, pA.centerM);
    const loA = cA[tanAxis] - pA.widthM * 0.5;
    const hiA = cA[tanAxis] + pA.widthM * 0.5;
    for (const pB of metaB.portals) {
      if (rotateFace(pB.face, turnB) !== faceB) continue;
      const cB = sitePoint({ at: posB, turn: turnB }, pB.centerM);
      const loB = cB[tanAxis] - pB.widthM * 0.5;
      const hiB = cB[tanAxis] + pB.widthM * 0.5;
      const lo = Math.max(loA, loB, uLo);
      const hi = Math.min(hiA, hiB, uHi);
      if (hi - lo >= minWidthM - EPS) return true;
    }
  }
  return false;
}

function findRepresentativeSeamPairs(plan, invByMod, profile) {
  const minWidthM = 2 * profile.radiusM;
  const seen = new Set();
  const pairs = [];
  const opts = { siteId: 'probe', seed: 1 };

  function consider(left, idxA, right, idxB, axis, uLo, uHi) {
    const tanAxis = axis === 0 ? 2 : 0;
    const posA = complexCell(plan, left.id, idxA, opts).position;
    const posB = complexCell(plan, right.id, idxB, opts).position;
    const dyMm = Math.round((posB[1] - posA[1]) * 1000);
    const duMm = Math.round((posB[tanAxis] - posA[tanAxis]) * 1000);
    for (const modA of left.choices) {
      const metaA = invByMod.get(modA);
      for (const modB of right.choices) {
        const metaB = invByMod.get(modB);
        if (!hasFacingPortals(metaA, left.turn, posA, metaB, right.turn, posB, axis, uLo, uHi, minWidthM)) {
          continue;
        }
        const key = JSON.stringify([axis, modA, left.turn, modB, right.turn, dyMm, duMm]);
        if (seen.has(key)) continue;
        seen.add(key);
        pairs.push({
          key,
          axis,
          groupA: left.id,
          indexA: idxA,
          modA,
          turnA: left.turn,
          groupB: right.id,
          indexB: idxB,
          modB,
          turnB: right.turn,
        });
      }
    }
  }

  for (let i = 0; i < plan.groups.length; i += 1) {
    const gA = plan.groups[i];
    for (const axis of [0, 2]) {
      if (gA.repeat[axis] > 1) {
        const tanAxis = axis === 0 ? 2 : 0;
        const idxA = [0, 0, 0];
        const idxB = axis === 0 ? [1, 0, 0] : [0, 0, 1];
        consider(gA, idxA, gA, idxB, axis, gA.atM[tanAxis], gA.atM[tanAxis] + gA.stepM[tanAxis]);
      }
    }
    for (let j = i + 1; j < plan.groups.length; j += 1) {
      const gB = plan.groups[j];
      for (const axis of [0, 2]) {
        let left = null;
        let right = null;
        if (Math.abs(gA.maxM[axis] - gB.atM[axis]) < EPS) {
          left = gA;
          right = gB;
        } else if (Math.abs(gB.maxM[axis] - gA.atM[axis]) < EPS) {
          left = gB;
          right = gA;
        }
        if (!left) continue;
        const touch = firstTouchingIndices(left, right, axis);
        if (touch) consider(left, touch.idxA, right, touch.idxB, axis, touch.uLo, touch.uHi);
      }
    }
  }

  pairs.sort((a, b) => compareCodePoint(a.key, b.key));
  return pairs;
}

function formatLodReport(lodRep, sizeM) {
  if (!lodRep) return null;
  const singleChannel = lodRep.channel ?? null;
  const batchable = lodRep.channels.length === 1;
  return {
    lod: lodRep.lod,
    status: lodRep.status,
    built: lodRep.built,
    hasGrid: lodRep.hasGrid,
    inspectGridCalls: lodRep.inspectGridCalls ?? (lodRep.hasGrid ? 1 : 0),
    inspectGridTags: [...(lodRep.inspectGridTags ?? [])],
    dimensions: {
      expectedSizeM: [...sizeM],
      expectedVoxelSizeMeters: lodRep.expectedVoxelSizeMeters ?? null,
      expectedGridDims: lodRep.expectedGridDims ? [...lodRep.expectedGridDims] : null,
      voxelSizeMeters: lodRep.voxelSizeMeters,
      gridDims: lodRep.gridDims ? [...lodRep.gridDims] : null,
      gridSpanM: lodRep.gridSpanM ? [...lodRep.gridSpanM] : (
        lodRep.gridDims && lodRep.voxelSizeMeters
          ? lodRep.gridDims.map((d) => roundMm(d * lodRep.voxelSizeMeters))
          : null
      ),
      bounds: lodRep.bounds
        ? {
            min: [...lodRep.bounds.min],
            max: [...lodRep.bounds.max],
            extent: [...lodRep.bounds.extent],
          }
        : null,
    },
    budget: {
      source: 'observed',
      scope: 'single_module_lod',
      vertexCount: lodRep.vertexCount,
      triangleCount: lodRep.triangleCount,
      meshCount: lodRep.meshCount ?? 0,
      bufferBytes: lodRep.bufferBytes ?? 0,
      ownedGeometryBytes: lodRep.ownedGeometryBytes ?? 0,
      solidVoxels: lodRep.solidVoxels ?? 0,
    },
    channels: {
      singleChannel,
      channels: [...lodRep.channels],
      materialKeys: [...lodRep.materialKeys],
      batchable,
    },
    connectivity: {
      walkable: lodRep.walkability ? lodRep.walkability.walkable : null,
      surfaceNodes: lodRep.walkability ? lodRep.walkability.surfaceNodes : 0,
      componentCount: lodRep.walkability ? (lodRep.walkability.componentCount ?? 0) : 0,
      portals: lodRep.portals.map((p) => ({ ...p })),
      connectedPairs: lodRep.walkability
        ? lodRep.walkability.semantic.connectedPairs.map((pair) => [...pair])
        : [],
    },
    release: {
      handleDisposed: lodRep.handleDisposed,
      ownedGeometryCreated: lodRep.ownedGeometryCreated ?? false,
    },
    findings: lodRep.findings.map((f) => ({ ...f })),
  };
}

function summarizeModuleBudget(lods) {
  let totalVertices = 0;
  let totalTriangles = 0;
  let totalBufferBytes = 0;
  let maxLodVertices = 0;
  let maxLodTriangles = 0;
  let maxLodBufferBytes = 0;
  for (const l of lods) {
    if (!l) continue;
    totalVertices += l.budget.vertexCount;
    totalTriangles += l.budget.triangleCount;
    totalBufferBytes += l.budget.bufferBytes;
    if (l.budget.vertexCount > maxLodVertices) maxLodVertices = l.budget.vertexCount;
    if (l.budget.triangleCount > maxLodTriangles) maxLodTriangles = l.budget.triangleCount;
    if (l.budget.bufferBytes > maxLodBufferBytes) maxLodBufferBytes = l.budget.bufferBytes;
  }
  return {
    source: 'observed',
    scope: 'single_module_three_lods',
    totalVertices,
    totalTriangles,
    totalBufferBytes,
    maxLodVertices,
    maxLodTriangles,
    maxLodBufferBytes,
  };
}

function summarizeModuleConnectivity(report, lods) {
  const hasAnyGrid = lods.some((l) => l && l.hasGrid);
  if (!hasAnyGrid) {
    return {
      status: report.status === 'failed' ? 'failed' : 'unverified',
      lod0Walkable: null,
      lod0SurfaceNodes: 0,
      lod0ComponentCount: 0,
      lod0ConnectedPairs: [],
      consistentAcrossLods: false,
    };
  }
  const hasMismatch = report.findings.some((f) => f.code === 'lod_walkability_mismatch');
  const hasPortalFail = report.findings.some((f) =>
    f.code === 'portal_blocked' || f.code === 'portal_no_stance' || f.code === 'portal_off_face'
  );
  const hasMissingGrid = report.findings.some((f) => f.code === 'missing_grid' || f.code === 'unknown_grid_cell');
  const status = hasMismatch || hasPortalFail || report.gridStatus === 'failed'
    ? 'failed'
    : hasMissingGrid || report.gridStatus === 'unverified'
      ? 'unverified'
      : 'passed';
  const lod0 = lods[0];
  return {
    status,
    lod0Walkable: lod0 ? lod0.connectivity.walkable : null,
    lod0SurfaceNodes: lod0 ? lod0.connectivity.surfaceNodes : 0,
    lod0ComponentCount: lod0 ? lod0.connectivity.componentCount : 0,
    lod0ConnectedPairs: lod0 ? lod0.connectivity.connectedPairs : [],
    consistentAcrossLods: !hasMismatch && lods.every((l) => l && l.hasGrid),
  };
}

function summarizeModuleChannels(report, lods) {
  const perLod = lods.map((l) => (l ? l.channels.singleChannel : null));
  const singleChannelAllLods = lods.every((l) => l && l.channels.batchable);
  const base = perLod[0];
  const consistentAcrossLods = singleChannelAllLods && base !== null && perLod.every((c) => c === base);
  const hasChannelMismatch = report.findings.some((f) => f.code === 'lod_channel_mismatch');
  const hasMultiChannel = report.findings.some((f) => f.code === 'multi_channel_lod');
  const status = hasChannelMismatch
    ? 'failed'
    : hasMultiChannel || !singleChannelAllLods
      ? 'unverified'
      : 'passed';
  return {
    status,
    channel: base,
    singleChannelAllLods,
    consistentAcrossLods,
    perLod,
  };
}

function runSingleCellAddressProbe(library, site, plan, moduleId, buildReport) {
  if (!site) return { executed: false, reason: 'site_unavailable' };
  const lod0 = buildReport.lods?.[0];
  if (!lod0 || !lod0.hasGrid) return { executed: false, reason: 'missing_lod0_grid' };
  const repAddr = findRepresentativeAddress(plan, moduleId);
  if (!repAddr) return { executed: false, reason: 'unused_in_plan_groups' };
  const res = library.measureAddress({
    site,
    group: repAddr.group,
    index: repAddr.index,
    pin: moduleId,
    lods: [0, 1, 2],
    keepGeometries: true,
  });
  const moduleFindingCodes = new Set(buildReport.findings.map((f) => f.code));
  const internalFindings = res.findings.filter((f) =>
    !EXTERNAL_ADDRESS_CODES.has(f.code) && !moduleFindingCodes.has(f.code)
  );
  const internalStatus = internalFindings.some((f) => f.severity === 'failed')
    ? 'failed'
    : internalFindings.some((f) => f.severity === 'unverified')
      ? 'unverified'
      : 'passed';
  return {
    executed: true,
    address: {
      group: repAddr.group,
      index: repAddr.index,
      cellId: res.cells?.[0] ?? null,
      pin: moduleId,
      isStreet: repAddr.isStreet,
    },
    terrainSupplied: false,
    spatialSupplied: false,
    neighborsIncluded: false,
    status: res.status,
    internalStatus,
    siteSurveyStatus: res.siteSurvey?.status ?? 'unverified',
    spatialStatus: res.spatial?.status ?? 'unverified',
    travelStatus: res.travel?.status ?? 'unverified',
    findings: res.findings.map((f) => ({ ...f })),
  };
}

export function inspectPlans(rows) {
  if (!Array.isArray(rows) || !rows.length) throw TypeError('Expected a nonempty plan list');
  const ids = new Set();
  return rows.map((raw) => {
    const p = readComplexPlan(raw);
    if (ids.has(p.id)) throw Error('Duplicate complex ' + p.id);
    ids.add(p.id);
    const options = { siteId: 'survey', seed: 1 };
    let baseAreaM2 = 0;
    for (const g of p.groups) {
      if (g.atM[1] === p.minM[1]) baseAreaM2 += (g.maxM[0] - g.atM[0]) * (g.maxM[2] - g.atM[2]);
      for (const index of [[0, 0, 0], g.repeat.map((n) => n - 1)]) {
        const cell = complexCell(p, g.id, index, options);
        if (!cell.position.every(Number.isFinite)) throw RangeError('Invalid placement');
      }
    }
    return {
      id: p.id,
      revision: p.revision,
      sizeM: p.sizeM,
      baseAreaM2,
      modules: p.modules.length,
      groups: p.groups.length,
      cells: p.count,
      streets: p.streets.length,
      structure: 'passed',
      geometry: 'unverified',
      routes: 'unverified',
      frameCost: 'unverified',
    };
  });
}

async function inspectPlanPrototypes(rows, { planFilter = null, moduleFilter = null } = {}) {
  const structural = inspectPlans(rows);
  const plans = rows.map(readComplexPlan);
  const sel = selectScope(plans, structural, planFilter, moduleFilter);
  if (!sel.ok) {
    return {
      exitCode: 1,
      payload: {
        ok: false,
        mode: 'read_only_inventory',
        reason: sel.reason,
        selection: sel.selection,
        ...(sel.availablePlans ? { availablePlans: sel.availablePlans } : {}),
        ...(sel.availableModules ? { availableModules: sel.availableModules } : {}),
        builtCount: 0,
        plans: [],
        admission: { ok: false, status: 'failed', reason: sel.reason, blockingReasons: [sel.reason] },
      },
    };
  }

  const library = new PrototypeLibrary();
  try {
    await library.load();
    const inventory = library.inspectPlans(plans);
    const items = sel.selectedPlans.map(({ plan, structural: structRow, index }) => {
      const report = inventory.plans[index];
      const targetIds = new Set(sel.selectedModuleIds.get(plan.id));
      const entries = sel.scope === 'module'
        ? report.modules.filter((m) => targetIds.has(m.moduleId))
        : report.modules;
      const compatibility = reviewComplexCompatibility({
        mode: 'create',
        plan,
        world: { generatorVersion: 1 },
        prototypeLibrary: library,
      });
      const wholeSite = {
        status: 'unverified',
        executed: false,
        reason: 'metadata_only_mode',
      };
      const independentReview = summarizeIndependentReview(compatibility);
      const admission = summarizeAdmission({
        metadataStatus: report.metadataStatus,
        moduleBuildStatus: 'unverified',
        wholeSite,
        independentReview,
        releaseStatus: 'passed',
        scope: sel.scope,
      });
      return {
        ...structRow,
        selection: {
          scope: sel.scope,
          selectedModules: entries.length,
          requiredModules: report.requiredModules,
        },
        planDigest: report.planDigest,
        requiredModules: report.requiredModules,
        matchedModules: report.matchedModules,
        missingModules: report.missingModules,
        mismatchedModules: report.mismatchedModules,
        duplicateModules: report.duplicateModules,
        builtModules: report.builtModules,
        metadataStatus: report.metadataStatus,
        status: report.status,
        geometry: report.geometry,
        grid: report.grid,
        entries,
        findings: report.findings,
        compatibility: {
          ok: compatibility.ok,
          reason: compatibility.reason ?? null,
          enabled: compatibility.enabled,
          disabled: compatibility.disabled,
          gaps: compatibility.gaps,
        },
        wholeSite,
        independentReview,
        admission,
      };
    });
    return {
      exitCode: 0,
      payload: {
        mode: 'read_only_inventory',
        selection: sel.selection,
        totalEntries: inventory.totalEntries,
        builtCount: library.builtCount,
        invalidEntries: inventory.invalidEntries,
        duplicates: inventory.duplicates,
        orphanEntries: inventory.orphanEntries,
        wholeSite: { status: 'unverified', executed: false, reason: 'metadata_only_mode' },
        independentReview: {
          status: items.some((p) => p.independentReview.status === 'failed') ? 'failed' : 'unverified',
          reason: items.find((p) => !p.compatibility.ok)?.compatibility.reason ?? null,
        },
        admission: {
          ok: false,
          status: 'unverified',
          reason: 'metadata_only_mode',
          blockingReasons: ['metadata_only_mode'],
        },
        plans: items,
      },
    };
  } finally {
    library.dispose();
  }
}

async function probePlanPrototypes(rows, { planFilter = null, moduleFilter = null, strict = false } = {}) {
  const structural = inspectPlans(rows);
  const plans = rows.map(readComplexPlan);
  const sel = selectScope(plans, structural, planFilter, moduleFilter);
  if (!sel.ok) {
    return {
      exitCode: 1,
      payload: {
        ok: false,
        mode: 'prototype_build_probe',
        probeStatus: 'failed',
        strict,
        scope: sel.selection.scope,
        selection: sel.selection,
        reason: sel.reason,
        ...(sel.availablePlans ? { availablePlans: sel.availablePlans } : {}),
        ...(sel.availableModules ? { availableModules: sel.availableModules } : {}),
        totalEntries: 0,
        builtCountAfter: 0,
        libraryDisposed: true,
        release: {
          status: 'passed',
          allHandlesDisposed: true,
          builtCountAfter: 0,
          activeGeometriesAfter: 0,
          activeGridsAfter: 0,
          libraryDisposed: true,
        },
        invalidEntries: [],
        duplicates: [],
        orphanEntries: [],
        wholeSite: { status: 'unverified', executed: false, reason: sel.reason },
        independentReview: { status: 'unverified', executed: false, reason: sel.reason },
        admission: { ok: false, status: 'failed', reason: sel.reason, blockingReasons: [sel.reason] },
        plans: [],
        findings: [{ code: sel.reason, subjectId: moduleFilter ?? planFilter ?? 'selection', severity: 'failed' }],
      },
    };
  }

  const library = new PrototypeLibrary();
  let totalEntries = 0;
  let invalidEntries = [];
  let duplicates = [];
  let orphanEntries = [];
  const planReports = [];
  let globalAllHandlesDisposed = true;

  try {
    const loadRes = await library.load();
    if (!loadRes.ok) {
      return {
        exitCode: 1,
        payload: {
          ok: false,
          mode: 'prototype_build_probe',
          probeStatus: 'failed',
          strict,
          scope: sel.scope,
          selection: sel.selection,
          reason: loadRes.reason ?? 'load_failed',
          totalEntries: 0,
          builtCountAfter: library.builtCount,
          libraryDisposed: false,
          admission: { ok: false, status: 'failed', reason: loadRes.reason ?? 'load_failed', blockingReasons: ['load_failed'] },
          plans: [],
        },
      };
    }

    const inventory = library.inspectPlans(plans);
    totalEntries = inventory.totalEntries;
    invalidEntries = [...inventory.invalidEntries];
    duplicates = [...inventory.duplicates];
    orphanEntries = [...inventory.orphanEntries];

    for (const { plan, structural: structRow, index: planIdx } of sel.selectedPlans) {
      const invReport = inventory.plans[planIdx];
      const invByMod = new Map(invReport.modules.map((m) => [m.moduleId, m]));
      const targetModIds = sel.selectedModuleIds.get(plan.id);
      const targetSet = new Set(targetModIds);
      const unselectedModules = invReport.modules
        .map((m) => m.moduleId)
        .filter((id) => !targetSet.has(id));

      const createdSite = createComplexSite({
        plan,
        siteId: 'probe',
        seed: 1,
        transform: { at: [0, 0, 0], turn: 0 },
        protectedAreas: [],
      });
      const site = createdSite.ok ? createdSite.site : null;

      const measurements = new Map();
      const moduleStates = [];
      const pendingRelease = [];
      const seamProbes = [];
      let compatibility = null;
      let releasedModulesCount = 0;

      const releaseTracked = (state) => {
        if (state.released) return;
        const wasCached = library.getCachedBuild(plan.id, plan.revision, state.moduleId) !== null;
        const evicted = library.releaseModule(plan.id, plan.revision, state.moduleId);
        state.released = true;
        state.cacheReleased = wasCached ? evicted : true;
        if (evicted) releasedModulesCount += 1;
      };

      try {
        for (const modId of targetModIds) {
          const metaRow = invByMod.get(modId);
          const buildReport = library.buildModule(plan, modId, {
            lods: [0, 1, 2],
            keepGeometries: true,
            keepGrids: true,
          });
          measurements.set(modId, buildReport);

          const state = {
            moduleId: modId,
            metaRow,
            buildReport,
            ownedGeometriesCreated: 0,
            ownedGeometriesDisposed: 0,
            released: false,
            cacheReleased: !buildReport.cached,
            addressProbe: { executed: false, reason: 'skipped' },
          };

          if (buildReport.lods) {
            for (const lod of [0, 1, 2]) {
              const lr = buildReport.lods[lod];
              if (lr?.ownedGeometryCreated) {
                state.ownedGeometriesCreated += 1;
                const geo = library.getGeometry(plan.id, plan.revision, modId, lod);
                if (geo) {
                  const onDispose = () => {
                    geo.removeEventListener('dispose', onDispose);
                    state.ownedGeometriesDisposed += 1;
                  };
                  geo.addEventListener('dispose', onDispose);
                }
              }
            }
          }

          try {
            if (sel.scope === 'module') {
              state.addressProbe = runSingleCellAddressProbe(library, site, plan, modId, buildReport);
            } else {
              state.addressProbe = { executed: false, reason: 'evaluated_via_plan_seam_probes' };
            }
          } finally {
            if (sel.scope === 'module' || buildReport.status !== 'passed') {
              releaseTracked(state);
            } else {
              pendingRelease.push(state);
            }
          }
          moduleStates.push(state);
        }

        if (sel.scope !== 'module') {
          const seamPairs = findRepresentativeSeamPairs(plan, invByMod, library.profile);
          for (const pair of seamPairs) {
            const repA = measurements.get(pair.modA);
            const repB = measurements.get(pair.modB);
            if (!site || repA?.status !== 'passed' || repB?.status !== 'passed') {
              seamProbes.push({
                axis: pair.axis,
                left: { group: pair.groupA, index: pair.indexA, moduleId: pair.modA, turn: pair.turnA },
                right: { group: pair.groupB, index: pair.indexB, moduleId: pair.modB, turn: pair.turnB },
                executed: false,
                status: 'unverified',
                reason: !site ? 'site_unavailable' : 'module_build_not_passed',
                proofs: [],
                findings: [],
              });
              continue;
            }
            const addr = library.measureAddress({
              site,
              group: pair.groupA,
              index: pair.indexA,
              pin: pair.modA,
              neighbors: [{ group: pair.groupB, index: pair.indexB, pin: pair.modB }],
              lods: [0, 1, 2],
              keepGeometries: true,
            });
            const proofs = (addr.travel?.proofs ?? []).map((p) => ({
              status: p.status,
              edge: p.edge ?? null,
              findings: (p.findings ?? []).map((f) => ({ ...f })),
            }));
            const seamFindings = addr.findings
              .filter((f) => f.code === 'missing_portal_sample' || f.code === 'seam_voxel_size_mismatch')
              .map((f) => ({ ...f }));
            for (const p of proofs) {
              for (const f of p.findings) {
                seamFindings.push({ ...f, severity: p.status === 'failed' ? 'failed' : 'unverified' });
              }
            }
            const probeStatus = proofs.some((p) => p.status === 'failed') ||
                seamFindings.some((f) => f.severity === 'failed')
              ? 'failed'
              : proofs.length === 0 || proofs.some((p) => p.status === 'unverified') || seamFindings.length > 0
                ? 'unverified'
                : 'passed';
            seamProbes.push({
              axis: pair.axis,
              left: { group: pair.groupA, index: pair.indexA, moduleId: pair.modA, turn: pair.turnA },
              right: { group: pair.groupB, index: pair.indexB, moduleId: pair.modB, turn: pair.turnB },
              executed: true,
              status: probeStatus,
              siteSurveyStatus: addr.siteSurvey?.status ?? 'unverified',
              spatialStatus: addr.spatial?.status ?? 'unverified',
              proofs,
              findings: seamFindings,
            });
          }
          if (seamPairs.length === 0 && moduleStates.length === 1 && moduleStates[0].buildReport.status === 'passed') {
            moduleStates[0].addressProbe = runSingleCellAddressProbe(
              library,
              site,
              plan,
              moduleStates[0].moduleId,
              moduleStates[0].buildReport,
            );
          }
        }

        compatibility = reviewComplexCompatibility({
          mode: 'create',
          plan,
          world: { generatorVersion: 1 },
          prototypeLibrary: library,
          measurements,
        });
      } finally {
        for (const state of pendingRelease) releaseTracked(state);
        for (const state of moduleStates) releaseTracked(state);
      }

      const planActiveGeometriesAfter = library.activeGeometryCount;
      const planActiveGridsAfter = library.activeGridCount;
      const planBuiltCountAfter = library.builtCount;
      let planHandlesDisposed = true;
      let planGeomsCreated = 0;
      let planGeomsDisposed = 0;

      const independentReview = summarizeIndependentReview(compatibility);
      const seamStatus = sel.scope === 'module'
        ? 'unverified'
        : seamProbes.length === 0
          ? 'not_applicable'
          : seamProbes.some((p) => p.status === 'failed')
            ? 'failed'
            : seamProbes.some((p) => p.status === 'unverified')
              ? 'unverified'
              : 'passed';

      const passedModules = moduleStates.filter((s) => s.metaRow?.matched && s.buildReport.status === 'passed').length;
      const failedModules = moduleStates.filter((s) => !s.metaRow?.matched || s.buildReport.status === 'failed').length;
      const unverifiedModules = moduleStates.length - passedModules - failedModules;
      const moduleBuildStatus = failedModules > 0 ? 'failed' : unverifiedModules > 0 ? 'unverified' : 'passed';

      const wholeSiteReasons = [];
      if (sel.scope === 'module') {
        wholeSiteReasons.push('not_run_in_single_module_scope');
      } else {
        if (seamStatus === 'failed') wholeSiteReasons.push('seam_failed');
        else if (seamStatus === 'unverified') wholeSiteReasons.push('seam_unverified');
        wholeSiteReasons.push('missing_terrain', 'missing_spatial_evidence', 'representative_pairs_only');
      }
      const wholeSite = {
        status: sel.scope === 'module'
          ? 'unverified'
          : (seamStatus === 'failed' || !createdSite.ok ? 'failed' : 'unverified'),
        executed: sel.scope !== 'module',
        fullPlanCoverage: false,
        reason: wholeSiteReasons[0],
        reasons: wholeSiteReasons,
        seamStatus,
        terrainStatus: 'unverified',
        spatialStatus: 'unverified',
        probedPairs: seamProbes.length,
        findings: seamProbes.flatMap((p) => p.findings),
      };

      const entries = moduleStates.map((state) => {
        const { metaRow, buildReport } = state;
        const rawLods = buildReport.lods ?? [null, null, null];
        const formattedLods = rawLods.map((lr) => formatLodReport(lr, metaRow.sizeM));
        const allHandlesDisposed = rawLods.every((lr) => !lr || !lr.built || lr.handleDisposed === true);
        if (!allHandlesDisposed) {
          planHandlesDisposed = false;
          globalAllHandlesDisposed = false;
        }
        planGeomsCreated += state.ownedGeometriesCreated;
        planGeomsDisposed += state.ownedGeometriesDisposed;
        const geomsMatch = state.ownedGeometriesDisposed === state.ownedGeometriesCreated;
        const modReleaseStatus = allHandlesDisposed && state.cacheReleased && geomsMatch ? 'passed' : 'failed';
        const modMetaStatus = metaRow.matched
          ? 'passed'
          : metaRow.findings.some((f) => f.severity === 'failed')
            ? 'failed'
            : 'incomplete';
        const combinedFindings = [...metaRow.findings, ...buildReport.findings].map((f) => ({ ...f }));
        return {
          moduleId: metaRow.moduleId,
          entryId: metaRow.entryId,
          planId: plan.id,
          revision: plan.revision,
          interfaceId: metaRow.interfaceId,
          sizeM: [...metaRow.sizeM],
          selected: true,
          matched: metaRow.matched,
          metadataStatus: modMetaStatus,
          hasDigest: metaRow.hasDigest,
          digest: metaRow.digest,
          portalCount: metaRow.portalCount,
          portals: metaRow.portals.map((p) => ({ ...p })),
          walkSurfaces: [...metaRow.walkSurfaces],
          built: Boolean(buildReport.lods?.some((l) => l?.built)),
          buildStatus: buildReport.status,
          geometry: buildReport.geometryStatus ?? (buildReport.status === 'failed' ? 'failed' : 'unverified'),
          grid: buildReport.gridStatus ?? (buildReport.status === 'failed' ? 'failed' : 'unverified'),
          reason: buildReport.reason ?? null,
          budget: summarizeModuleBudget(formattedLods),
          channels: summarizeModuleChannels(buildReport, formattedLods),
          connectivity: summarizeModuleConnectivity(buildReport, formattedLods),
          lods: formattedLods,
          addressProbe: state.addressProbe,
          release: {
            status: modReleaseStatus,
            allHandlesDisposed,
            cacheReleased: state.cacheReleased,
            ownedGeometriesCreated: state.ownedGeometriesCreated,
            ownedGeometriesDisposed: state.ownedGeometriesDisposed,
          },
          wholeSite: {
            status: wholeSite.status,
            reason: sel.scope === 'module' ? 'not_run_in_single_module_scope' : wholeSite.reason,
          },
          independentReview: {
            status: independentReview.status,
            reason: independentReview.reason,
          },
          findings: combinedFindings,
        };
      });

      const planRelease = {
        status: planHandlesDisposed &&
          planGeomsDisposed === planGeomsCreated &&
          planActiveGeometriesAfter === 0 &&
          planActiveGridsAfter === 0 &&
          planBuiltCountAfter === 0 &&
          entries.every((e) => e.release.status === 'passed')
          ? 'passed'
          : 'failed',
        allHandlesDisposed: planHandlesDisposed,
        releasedModules: releasedModulesCount,
        ownedGeometriesCreated: planGeomsCreated,
        ownedGeometriesDisposed: planGeomsDisposed,
        activeGeometriesAfter: planActiveGeometriesAfter,
        activeGridsAfter: planActiveGridsAfter,
        builtCountAfter: planBuiltCountAfter,
      };

      const selectedGeometryStatus = entries.some((e) => e.geometry === 'failed')
        ? 'failed'
        : entries.every((e) => e.geometry === 'passed')
          ? 'passed'
          : 'unverified';
      const selectedGridStatus = entries.some((e) => e.grid === 'failed')
        ? 'failed'
        : entries.every((e) => e.grid === 'passed')
          ? 'passed'
          : 'unverified';

      const scopeMetadataOk = sel.scope === 'module'
        ? entries.every((e) => e.matched)
        : invReport.metadataStatus === 'passed';
      const scopeSeamsOk = sel.scope === 'module' || seamStatus === 'passed' || seamStatus === 'not_applicable';
      const scopeModulesOk = entries.length > 0 && entries.every((e) => e.matched && e.buildStatus === 'passed');
      const scopeAddressOk = sel.scope !== 'module' ||
        entries.every((e) => !e.addressProbe.executed || e.addressProbe.internalStatus !== 'failed');
      const planProbeOk = scopeMetadataOk && scopeModulesOk && scopeSeamsOk && scopeAddressOk &&
        planRelease.status === 'passed';
      const planProbeStatus = planProbeOk
        ? 'passed'
        : (failedModules > 0 || seamStatus === 'failed' || planRelease.status === 'failed' ||
            (!scopeMetadataOk && invReport.metadataStatus === 'failed') || !scopeAddressOk)
          ? 'failed'
          : 'unverified';

      const admission = summarizeAdmission({
        metadataStatus: invReport.metadataStatus,
        moduleBuildStatus,
        wholeSite,
        independentReview,
        releaseStatus: planRelease.status,
        scope: sel.scope,
      });

      planReports.push({
        ...structRow,
        planDigest: invReport.planDigest,
        selection: {
          scope: sel.scope,
          planFilter,
          moduleFilter,
          requiredModules: invReport.requiredModules,
          selectedModules: entries.length,
          unselectedModules,
        },
        requiredModules: invReport.requiredModules,
        matchedModules: invReport.matchedModules,
        missingModules: invReport.missingModules,
        mismatchedModules: invReport.mismatchedModules,
        duplicateModules: invReport.duplicateModules,
        metadataStatus: invReport.metadataStatus,
        metadata: {
          status: invReport.metadataStatus,
          requiredModules: invReport.requiredModules,
          matchedModules: invReport.matchedModules,
          missingModules: invReport.missingModules,
          mismatchedModules: invReport.mismatchedModules,
          duplicateModules: invReport.duplicateModules,
          findings: invReport.findings.map((f) => ({ ...f })),
        },
        moduleBuild: {
          status: moduleBuildStatus,
          builtModules: entries.filter((e) => e.built).length,
          passedModules,
          failedModules,
          unverifiedModules,
          geometry: selectedGeometryStatus,
          grid: selectedGridStatus,
        },
        geometry: selectedGeometryStatus,
        grid: selectedGridStatus,
        addressProbes: {
          executed: sel.scope !== 'module' && seamProbes.length > 0,
          mode: sel.scope === 'module' ? 'single_cell' : 'representative_seams',
          count: seamProbes.length,
          seamStatus,
          probes: seamProbes,
        },
        wholeSite,
        independentReview,
        compatibility: {
          ok: compatibility.ok,
          reason: compatibility.reason ?? null,
          enabled: [...compatibility.enabled],
          disabled: [...compatibility.disabled],
          gaps: compatibility.gaps.map((g) => ({ ...g })),
        },
        release: planRelease,
        admission,
        probeStatus: planProbeStatus,
        probeOk: planProbeOk,
        status: admission.status,
        entries,
        findings: entries.flatMap((e) => e.findings),
      });
    }
  } finally {
    library.dispose();
  }

  const builtCountAfter = library.builtCount;
  const activeGeometriesAfter = library.activeGeometryCount;
  const activeGridsAfter = library.activeGridCount;
  const libraryDisposed = library.disposed;
  const topRelease = {
    status: globalAllHandlesDisposed &&
      builtCountAfter === 0 &&
      activeGeometriesAfter === 0 &&
      activeGridsAfter === 0 &&
      libraryDisposed &&
      planReports.every((p) => p.release.status === 'passed')
      ? 'passed'
      : 'failed',
    allHandlesDisposed: globalAllHandlesDisposed,
    builtCountAfter,
    activeGeometriesAfter,
    activeGridsAfter,
    libraryDisposed,
  };

  const selectedPlanIds = new Set(sel.selectedPlans.map((p) => p.plan.id));
  const barrelFindings = [];
  if (sel.scope !== 'module') {
    for (const inv of invalidEntries) {
      barrelFindings.push({ code: 'invalid_entry', subjectId: inv.id, severity: 'failed' });
    }
    for (const dup of duplicates) {
      if (sel.scope === 'plan' && Array.isArray(dup.key) && !selectedPlanIds.has(dup.key[0])) continue;
      barrelFindings.push({
        code: 'duplicate_prototype',
        subjectId: dup.entryId ?? JSON.stringify(dup.key),
        severity: 'failed',
      });
    }
  }
  if (sel.scope === 'all') {
    for (const orph of orphanEntries) {
      barrelFindings.push({ code: 'orphan_entry', subjectId: orph.entryId, severity: 'failed' });
    }
  }
  if (topRelease.status !== 'passed') {
    barrelFindings.push({ code: 'release_incomplete', subjectId: 'prototype_library', severity: 'failed' });
  }

  const topWholeSiteStatus = planReports.some((p) => p.wholeSite.status === 'failed')
    ? 'failed'
    : planReports.every((p) => p.wholeSite.status === 'passed')
      ? 'passed'
      : 'unverified';
  const topReviewStatus = planReports.some((p) => p.independentReview.status === 'failed')
    ? 'failed'
    : planReports.every((p) => p.independentReview.status === 'passed')
      ? 'passed'
      : 'unverified';
  const topBlocking = [...new Set([
    ...barrelFindings.map((f) => f.code),
    ...planReports.flatMap((p) => p.admission.blockingReasons),
  ])];
  const admissionOk = topBlocking.length === 0;
  const topAdmission = {
    ok: admissionOk,
    status: admissionOk
      ? 'passed'
      : (barrelFindings.some((f) => f.severity === 'failed') || planReports.some((p) => p.admission.status === 'failed'))
        ? 'failed'
        : 'unverified',
    reason: topBlocking[0] ?? null,
    blockingReasons: topBlocking,
  };

  const topProbeOk = barrelFindings.length === 0 &&
    topRelease.status === 'passed' &&
    planReports.every((p) => p.probeOk);
  const topProbeStatus = topProbeOk
    ? 'passed'
    : (barrelFindings.some((f) => f.severity === 'failed') ||
        topRelease.status === 'failed' ||
        planReports.some((p) => p.probeStatus === 'failed'))
      ? 'failed'
      : 'unverified';
  const ok = strict ? (topProbeOk && topAdmission.ok) : topProbeOk;
  const firstReason = !topProbeOk
    ? (barrelFindings[0]?.code ?? planReports.find((p) => !p.probeOk)?.entries.find((e) => e.reason)?.reason ??
        planReports.find((p) => !p.probeOk)?.wholeSite.reason ?? topProbeStatus)
    : (strict && !topAdmission.ok ? topAdmission.reason : null);

  return {
    exitCode: ok ? 0 : 1,
    payload: {
      ok,
      mode: 'prototype_build_probe',
      probeStatus: topProbeStatus,
      strict,
      scope: sel.scope,
      selection: sel.selection,
      reason: firstReason,
      totalEntries,
      builtCountAfter,
      libraryDisposed,
      release: topRelease,
      invalidEntries,
      duplicates,
      orphanEntries,
      wholeSite: {
        status: topWholeSiteStatus,
        reason: planReports.find((p) => p.wholeSite.status !== 'passed')?.wholeSite.reason ?? null,
      },
      independentReview: {
        status: topReviewStatus,
        reason: planReports.find((p) => p.independentReview.status !== 'passed')?.independentReview.reason ?? null,
      },
      admission: topAdmission,
      plans: planReports,
      findings: barrelFindings,
    },
  };
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  const cli = parseCliArgs(process.argv.slice(2));
  if (!cli.ok) {
    console.log(JSON.stringify({ ok: false, error: cli.error, message: cli.message, ...(cli.flag ? { flag: cli.flag } : {}), ...(cli.value ? { value: cli.value } : {}) }, null, 2));
    console.error(`[check-complex-plans] ${cli.message}`);
    process.exitCode = cli.exitCode;
  } else {
    const path = cli.file ?? new URL('../../docs/voxel_v3/complex_studies.json', import.meta.url);
    if (!cli.prototypes) {
      const rows = JSON.parse(readFileSync(path, 'utf8'));
      console.log(JSON.stringify(inspectPlans(rows), null, 2));
    } else {
      let rows;
      try {
        rows = JSON.parse(readFileSync(path, 'utf8'));
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        console.log(JSON.stringify({ ok: false, error: 'invalid_plan_file', file: String(path), message: msg }, null, 2));
        console.error(`[check-complex-plans] ${msg}`);
        process.exitCode = 2;
      }
      if (rows !== undefined) {
        try {
          const result = cli.build
            ? await probePlanPrototypes(rows, {
                planFilter: cli.planFilter,
                moduleFilter: cli.moduleFilter,
                strict: cli.strict,
              })
            : await inspectPlanPrototypes(rows, {
                planFilter: cli.planFilter,
                moduleFilter: cli.moduleFilter,
              });
          console.log(JSON.stringify(result.payload, null, 2));
          if (cli.build) {
            process.exitCode = result.exitCode;
          } else {
            const out = result.payload;
            if (result.exitCode !== 0 || (cli.strict && (
              out.invalidEntries.length || out.duplicates.length || out.orphanEntries.length ||
              out.plans.some((p) => p.status !== 'passed' || !p.compatibility.ok)
            ))) {
              process.exitCode = 1;
            }
          }
        } catch (error) {
          const msg = error instanceof Error ? error.message : String(error);
          console.log(JSON.stringify({ ok: false, error: 'invalid_plan_spec', message: msg }, null, 2));
          console.error(`[check-complex-plans] ${msg}`);
          process.exitCode = 2;
        }
      }
    }
  }
}
