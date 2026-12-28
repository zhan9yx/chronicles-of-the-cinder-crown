/**
 * @file src/world/complex/PrototypeLibrary.js
 * Rejectable, lazy adapter binding ComplexPlan modules to the 22 complex prototype
 * descriptors in `src/content/packs/complex_prototypes/index.js` (Turn 20 section 3.7).
 *
 * Guarantees:
 * - Zero static import of `complex_prototypes/index.js`; loaded dynamically only on
 *   explicit `PrototypeLibrary.prototype.load()`.
 * - Zero eager `build()` calls during import, `load()`, `inspectPlan()`, `inspectPlans()`,
 *   or `reviewComplexCompatibility()`.
 * - Strict `(planId, revision, moduleId)` identity isolation (modules sharing a name
 *   across plans, such as `stair`, can never be substituted for one another).
 * - Never fabricates source digests, review digests, reviewers, voxel grids, or
 *   exterior terrain. Missing or failing evidence stays blocked (`unverified` / `failed`).
 * - Delegates capability and review verification to `WorldCompatibility.reviewSeed`
 *   with `supported.requireVerified: true`, hex digest, and independent reviewer.
 * - Uses `SpatialEvidence.parsePlacementTransform` and optional `createSweepProbe`
 *   for revision-scoped placement verification.
 * - Tracks every owned `THREE.BufferGeometry` and disposes idempotently on release.
 *
 * Exports and production consumers:
 * - `PrototypeLibrary`: `src/app/ComplexWorld.js`, `scripts/engineering/check-complex-plans.mjs`
 * - `reviewComplexCompatibility`: `src/app/ComplexWorld.js`, `scripts/engineering/check-complex-plans.mjs`
 */

import * as THREE from 'three';
import { readComplexPlan } from '../architecture/ComplexPlan.js';
import { walkSurface } from '../architecture/WalkSurface.js';
import { reviewSeed } from '../generation/WorldCompatibility.js';
import { computeCanonicalStateHash } from '../../network/WireProtocol.js';
import { copyVoxelGeometry, resolveMaterialChannel } from '../../core/asset_runtime/SpecialMaterialChannels.js';
import { VoxelCraftGrid } from '../../core/VoxelCraftKernel.js';
import { parsePlacementTransform } from '../../app/SpatialEvidence.js';
import { sitePoint } from './SiteFit.js';
import { cellBounds } from './BoundaryPairs.js';
import { createComplexSite } from './ComplexSite.js';
import { endpointKey, walkProfile } from './PortalProof.js';

const ACCESSOR = Symbol('prototype_accessor');
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const ID_PATTERN = /^[a-z][a-z0-9_]{0,63}$/;
const HEX64_PATTERN = /^[0-9a-f]{64}$/;
const LOD_LEVELS = Object.freeze([0, 1, 2]);
const EXPECTED_LOD_VOXEL_SIZE_M = Object.freeze([0.1, 0.2, 0.25]);
const MAX_ENTRIES = 1024;
const MAX_PORTALS = 64;
const MAX_MESH_DEPTH = 16;
const SIZE_TOL_M = 1e-3;
const EPS = 1e-9;

const FACE_SPECS = Object.freeze({
  '+X': Object.freeze({ axis: 0, sign: 1, normal: Object.freeze([1, 0, 0]), slug: 'px' }),
  '-X': Object.freeze({ axis: 0, sign: -1, normal: Object.freeze([-1, 0, 0]), slug: 'nx' }),
  '+Y': Object.freeze({ axis: 1, sign: 1, normal: Object.freeze([0, 1, 0]), slug: 'py' }),
  '-Y': Object.freeze({ axis: 1, sign: -1, normal: Object.freeze([0, -1, 0]), slug: 'ny' }),
  '+Z': Object.freeze({ axis: 2, sign: 1, normal: Object.freeze([0, 0, 1]), slug: 'pz' }),
  '-Z': Object.freeze({ axis: 2, sign: -1, normal: Object.freeze([0, 0, -1]), slug: 'nz' }),
});

const SUPPORTED_FORWARD_KEYS = Object.freeze([
  'generatorVersions',
  'hubTopologyVersions',
  'locationVersions',
  'layoutVersions',
  'plantProfileVersions',
  'rarityPlanVersions',
  'protocolVersions',
  'wireVersions',
  'rulesetId',
  'rulesetIds',
  'rulesetHash',
  'rulesetHashes',
  'gameplayManifestHash',
  'gameplayManifestHashes',
  'visualManifestHash',
  'visualManifestHashes',
  'worldModes',
  'worldPresetIds',
  'presets',
  'combinations',
  'allowCosmeticFallback',
  'includeFeatureRegistryDefaults',
  'trustedReviewers',
]);

const VALID_REVIEW_STATUSES = new Set(['verified', 'passed', 'failed', 'untested']);
const NON_GEOMETRY_FINDING_CODES = new Set([
  'missing_grid',
  'invalid_grid',
  'unknown_grid_cell',
  'lod_walkability_mismatch',
  'voxel_step_exceeds_capsule_max',
  'invalid_digest',
  'unexpected_grid_tag',
  'duplicate_grid_inspection',
  'grid_mutated_after_inspect',
  'portal_blocked',
  'portal_no_stance',
]);
const GRID_FINDING_CODES = new Set([
  'missing_grid',
  'invalid_grid',
  'empty_grid',
  'unknown_grid_cell',
  'grid_size_mismatch',
  'grid_size_not_divisible',
  'lod_voxel_size_mismatch',
  'voxel_size_exceeds_kernel_clamp',
  'voxel_step_exceeds_capsule_max',
  'unexpected_grid_tag',
  'duplicate_grid_inspection',
  'grid_mutated_after_inspect',
  'mesh_grid_voxel_size_mismatch',
  'mesh_grid_solid_mismatch',
  'lod_walkability_mismatch',
  'portal_off_face',
  'portal_blocked',
  'portal_no_stance',
  'missing_lod',
]);

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function compareCodePoint(a, b) {
  if (a === b) return 0;
  let i = 0;
  while (i < a.length && i < b.length) {
    const ca = a.codePointAt(i);
    const cb = b.codePointAt(i);
    if (ca !== cb) return ca < cb ? -1 : 1;
    i += ca > 0xffff ? 2 : 1;
  }
  return a.length < b.length ? -1 : 1;
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function hasDangerousOwnKey(obj) {
  if (!obj || typeof obj !== 'object') return false;
  const keys = Reflect.ownKeys(obj);
  for (let i = 0; i < keys.length; i += 1) {
    if (typeof keys[i] === 'string' && DANGEROUS_KEYS.has(keys[i])) return true;
  }
  return false;
}

function readOwnData(obj, key) {
  if (!obj || typeof obj !== 'object' || DANGEROUS_KEYS.has(key)) return undefined;
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return undefined;
  if (!hasOwn(desc, 'value')) return ACCESSOR;
  return desc.enumerable ? desc.value : undefined;
}

function readDenseArray(raw, maxLen) {
  if (!Array.isArray(raw) || raw.length > maxLen) return null;
  const out = new Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(raw, i);
    if (!desc || !hasOwn(desc, 'value') || !desc.enumerable) return null;
    out[i] = desc.value;
  }
  return out;
}

function isPositiveSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function isNonEmptyId(value, maxLen = 128) {
  return typeof value === 'string' && value.length > 0 && value.length <= maxLen &&
    value.trim() === value && !/\s/.test(value);
}

function isHex64(value) {
  return typeof value === 'string' && HEX64_PATTERN.test(value);
}

function roundMm(value) {
  const n = Math.round(value * 1000) / 1000;
  return n === 0 ? 0 : n;
}

function readVec3(raw, positiveOnly = false) {
  const arr = readDenseArray(raw, 3);
  if (!arr || arr.length !== 3) return null;
  for (let i = 0; i < 3; i += 1) {
    const v = arr[i];
    if (typeof v !== 'number' || !Number.isFinite(v)) return null;
    if (positiveOnly && v <= 0) return null;
  }
  return Object.freeze([arr[0] === 0 ? 0 : arr[0], arr[1] === 0 ? 0 : arr[1], arr[2] === 0 ? 0 : arr[2]]);
}

function sameSizeMm(a, b) {
  return a && b && a.length === 3 && b.length === 3 &&
    Math.round(a[0] * 1000) === Math.round(b[0] * 1000) &&
    Math.round(a[1] * 1000) === Math.round(b[1] * 1000) &&
    Math.round(a[2] * 1000) === Math.round(b[2] * 1000);
}

function computeExpectedGridDims(sizeM, voxelSizeMeters) {
  if (
    !Array.isArray(sizeM) || sizeM.length !== 3 ||
    typeof voxelSizeMeters !== 'number' || !Number.isFinite(voxelSizeMeters) || voxelSizeMeters <= 0
  ) {
    return null;
  }
  const vsMm = Math.round(voxelSizeMeters * 1000);
  if (vsMm <= 0 || Math.abs(voxelSizeMeters * 1000 - vsMm) > 1e-6) return null;
  const dims = new Array(3);
  for (let i = 0; i < 3; i += 1) {
    const sizeMm = Math.round(sizeM[i] * 1000);
    if (sizeMm <= 0 || sizeMm % vsMm !== 0) return null;
    dims[i] = sizeMm / vsMm;
  }
  return Object.freeze(dims);
}

function gridMatchesSnapshot(grid, snap) {
  if (!grid || !snap || typeof grid.isSolid !== 'function') {
    return { ok: false, error: 'invalid_grid_reference' };
  }
  if (
    grid.dimX !== snap.dimX ||
    grid.dimY !== snap.dimY ||
    grid.dimZ !== snap.dimZ ||
    typeof grid.voxelSizeMeters !== 'number' ||
    !Number.isFinite(grid.voxelSizeMeters) ||
    Math.abs(grid.voxelSizeMeters - snap.voxelSizeMeters) > EPS
  ) {
    return { ok: false, mutated: true };
  }
  try {
    for (let y = 0; y < snap.dimY; y += 1) {
      for (let z = 0; z < snap.dimZ; z += 1) {
        for (let x = 0; x < snap.dimX; x += 1) {
          const cur = grid.isSolid(x, y, z) ? 1 : 0;
          if (cur !== snap.isSolid(x, y, z)) {
            return { ok: false, mutated: true };
          }
        }
      }
    }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
  return { ok: true, mutated: false };
}

function measureArrayBuffersBytes(arrays) {
  const seen = new Set();
  let bytes = 0;
  for (let i = 0; i < arrays.length; i += 1) {
    const arr = arrays[i];
    if (!arr) continue;
    const buf = arr.buffer;
    if (!buf) {
      if (Array.isArray(arr)) bytes += arr.length * 4;
      continue;
    }
    if (!seen.has(buf)) {
      seen.add(buf);
      bytes += buf.byteLength;
    }
  }
  return bytes;
}

function measureGeometryBytes(geo) {
  if (!geo || typeof geo !== 'object') return 0;
  const arrays = [];
  if (geo.attributes && typeof geo.attributes === 'object') {
    for (const attr of Object.values(geo.attributes)) {
      if (attr?.array) arrays.push(attr.array);
    }
  }
  if (geo.index?.array) arrays.push(geo.index.array);
  return measureArrayBuffersBytes(arrays);
}

function moduleKey(planId, revision, moduleId) {
  return JSON.stringify([planId, revision, moduleId]);
}

function planCapabilityId(planId) {
  return `complex.${planId}`;
}

function moduleCapabilityId(planId, moduleId) {
  return `complex.${planId}.${moduleId}`;
}

function makeFinding(code, subjectId, severity = 'unverified', extra = null) {
  const row = {
    code,
    subjectId: String(subjectId ?? 'complex'),
    severity,
  };
  if (extra && extra.lod !== undefined) row.lod = extra.lod;
  if (extra && extra.detail !== undefined) row.detail = extra.detail;
  if (extra && extra.measured !== undefined) row.measured = extra.measured;
  return Object.freeze(row);
}

function sortFindings(findings) {
  const copy = [...findings];
  copy.sort((a, b) => {
    if (a.severity !== b.severity) return a.severity === 'failed' ? -1 : 1;
    const c1 = compareCodePoint(a.subjectId, b.subjectId);
    if (c1 !== 0) return c1;
    const c2 = compareCodePoint(a.code, b.code);
    if (c2 !== 0) return c2;
    const la = a.lod === undefined ? -1 : a.lod;
    const lb = b.lod === undefined ? -1 : b.lod;
    if (la !== lb) return la - lb;
    return compareCodePoint(String(a.detail ?? ''), String(b.detail ?? ''));
  });
  return Object.freeze(copy);
}

function statusFromFindings(findings) {
  let unverified = false;
  for (let i = 0; i < findings.length; i += 1) {
    if (findings[i].severity === 'failed') return 'failed';
    if (findings[i].severity === 'unverified') unverified = true;
  }
  return unverified ? 'unverified' : 'passed';
}

function resolvePlan(planOrSpec) {
  if (
    planOrSpec &&
    typeof planOrSpec === 'object' &&
    Object.isFrozen(planOrSpec) &&
    !hasDangerousOwnKey(planOrSpec) &&
    readOwnData(planOrSpec, 'version') === 1 &&
    Number.isSafeInteger(readOwnData(planOrSpec, 'count')) &&
    Array.isArray(readOwnData(planOrSpec, 'modules')) &&
    Array.isArray(readOwnData(planOrSpec, 'groups')) &&
    Array.isArray(readOwnData(planOrSpec, 'streets')) &&
    Array.isArray(readOwnData(planOrSpec, 'minM')) &&
    Array.isArray(readOwnData(planOrSpec, 'maxM')) &&
    Array.isArray(readOwnData(planOrSpec, 'sizeM')) &&
    ID_PATTERN.test(String(readOwnData(planOrSpec, 'id') ?? '')) &&
    isPositiveSafeInt(readOwnData(planOrSpec, 'revision'))
  ) {
    return planOrSpec;
  }
  return readComplexPlan(planOrSpec);
}

function normalizeTurn(yawRad) {
  const turns = Math.round(yawRad / (Math.PI / 2));
  return ((turns % 4) + 4) % 4;
}

function faceKeyForVector(vec) {
  if (vec[0] > 0.5) return '+X';
  if (vec[0] < -0.5) return '-X';
  if (vec[1] > 0.5) return '+Y';
  if (vec[1] < -0.5) return '-Y';
  if (vec[2] > 0.5) return '+Z';
  return '-Z';
}

function rotateFace(face, turn) {
  const spec = FACE_SPECS[face];
  if (!spec) return null;
  if (spec.axis === 1) return face;
  const rotated = sitePoint({ at: [0, 0, 0], turn }, spec.normal);
  return faceKeyForVector(rotated);
}

function assignPortalKeys(portals) {
  const counts = new Map();
  const sorted = [...portals].sort((a, b) =>
    compareCodePoint(a.face, b.face) ||
    compareCodePoint(a.role, b.role) ||
    a.centerM[0] - b.centerM[0] ||
    a.centerM[1] - b.centerM[1] ||
    a.centerM[2] - b.centerM[2]
  );
  return Object.freeze(sorted.map((p) => {
    const base = `${p.face}:${p.role}`;
    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    const key = seen === 0 ? base : `${base}#${seen}`;
    return Object.freeze({ ...p, key });
  }));
}

function validateEntryDescriptor(raw, index) {
  const fallbackId = `entry[${index}]`;
  const findings = [];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, id: fallbackId, findings: [makeFinding('invalid_entry', fallbackId, 'failed')] };
  }
  if (hasDangerousOwnKey(raw)) {
    return { ok: false, id: fallbackId, findings: [makeFinding('dangerous_property', fallbackId, 'failed')] };
  }
  const ownKeys = Reflect.ownKeys(raw);
  for (let i = 0; i < ownKeys.length; i += 1) {
    const k = ownKeys[i];
    if (typeof k !== 'string') {
      findings.push(makeFinding('invalid_entry', fallbackId, 'failed', { detail: 'symbol_key' }));
      break;
    }
    const desc = Object.getOwnPropertyDescriptor(raw, k);
    if (desc && !hasOwn(desc, 'value')) {
      return { ok: false, id: fallbackId, findings: [makeFinding('accessor_property', fallbackId, 'failed', { detail: k })] };
    }
  }
  const id = readOwnData(raw, 'id');
  const subjectId = isNonEmptyId(id) ? id : fallbackId;
  if (!isNonEmptyId(id)) {
    findings.push(makeFinding('invalid_entry_id', subjectId, 'failed'));
  }
  const build = readOwnData(raw, 'build');
  if (typeof build !== 'function') {
    findings.push(makeFinding('missing_build', subjectId, 'failed'));
  }
  const rawMeta = readOwnData(raw, 'complexMeta');
  if (rawMeta === ACCESSOR) {
    findings.push(makeFinding('accessor_property', subjectId, 'failed', { detail: 'complexMeta' }));
  } else if (!isPlainRecord(rawMeta)) {
    findings.push(makeFinding('missing_complex_meta', subjectId, 'failed'));
  }
  if (findings.length > 0) {
    return { ok: false, id: subjectId, findings: sortFindings(findings) };
  }
  if (hasDangerousOwnKey(rawMeta)) {
    return { ok: false, id: subjectId, findings: [makeFinding('dangerous_property', subjectId, 'failed', { detail: 'complexMeta' })] };
  }
  for (const k of Reflect.ownKeys(rawMeta)) {
    if (typeof k !== 'string') {
      return { ok: false, id: subjectId, findings: [makeFinding('invalid_complex_meta', subjectId, 'failed', { detail: 'symbol_key' })] };
    }
    const desc = Object.getOwnPropertyDescriptor(rawMeta, k);
    if (desc && !hasOwn(desc, 'value')) {
      return { ok: false, id: subjectId, findings: [makeFinding('accessor_property', subjectId, 'failed', { detail: `complexMeta.${k}` })] };
    }
  }

  const planId = readOwnData(rawMeta, 'planId');
  const revision = readOwnData(rawMeta, 'revision');
  const moduleId = readOwnData(rawMeta, 'moduleId');
  const interfaceId = readOwnData(rawMeta, 'interfaceId');
  const rawSize = readOwnData(rawMeta, 'sizeM');
  const sizeM = readVec3(rawSize, true);

  if (typeof planId !== 'string' || !ID_PATTERN.test(planId)) {
    findings.push(makeFinding('invalid_complex_meta', subjectId, 'failed', { detail: 'planId' }));
  }
  if (!isPositiveSafeInt(revision)) {
    findings.push(makeFinding('invalid_complex_meta', subjectId, 'failed', { detail: 'revision' }));
  }
  if (typeof moduleId !== 'string' || !ID_PATTERN.test(moduleId)) {
    findings.push(makeFinding('invalid_complex_meta', subjectId, 'failed', { detail: 'moduleId' }));
  }
  if (typeof interfaceId !== 'string' || !ID_PATTERN.test(interfaceId)) {
    findings.push(makeFinding('invalid_complex_meta', subjectId, 'failed', { detail: 'interfaceId' }));
  }
  if (!sizeM || !sizeM.every((v) => Math.abs(v) <= 1e6 && Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-6 && roundMm(v) > 0)) {
    findings.push(makeFinding('invalid_complex_meta', subjectId, 'failed', { detail: 'sizeM' }));
  }

  const rawPortals = readOwnData(rawMeta, 'portals');
  const portals = [];
  if (rawPortals !== undefined) {
    const list = readDenseArray(rawPortals, MAX_PORTALS);
    if (!list) {
      findings.push(makeFinding('invalid_portal_meta', subjectId, 'failed'));
    } else {
      for (let i = 0; i < list.length; i += 1) {
        const p = list[i];
        if (!isPlainRecord(p) || hasDangerousOwnKey(p)) {
          findings.push(makeFinding('invalid_portal_meta', subjectId, 'failed', { detail: `portal[${i}]` }));
          continue;
        }
        const face = readOwnData(p, 'face');
        const centerM = readVec3(readOwnData(p, 'centerM'), false);
        const widthM = readOwnData(p, 'widthM');
        const heightM = readOwnData(p, 'heightM');
        const role = readOwnData(p, 'role');
        if (
          face === ACCESSOR || widthM === ACCESSOR || heightM === ACCESSOR || role === ACCESSOR ||
          typeof face !== 'string' || !hasOwn(FACE_SPECS, face) ||
          !centerM ||
          typeof widthM !== 'number' || !Number.isFinite(widthM) || widthM <= 0 ||
          typeof heightM !== 'number' || !Number.isFinite(heightM) || heightM <= 0 ||
          typeof role !== 'string' || role.trim().length === 0 || role.length > 64
        ) {
          findings.push(makeFinding('invalid_portal_meta', subjectId, 'failed', { detail: `portal[${i}]` }));
          continue;
        }
        portals.push(Object.freeze({ face, centerM, widthM, heightM, role: role.trim() }));
      }
    }
  }

  const rawWalkSurfaces = readOwnData(rawMeta, 'walkSurfaces');
  const walkSurfaces = [];
  if (rawWalkSurfaces !== undefined) {
    const list = readDenseArray(rawWalkSurfaces, MAX_PORTALS);
    if (!list || !list.every((s) => typeof s === 'string' && s.trim().length > 0 && s.length <= 128)) {
      findings.push(makeFinding('invalid_complex_meta', subjectId, 'failed', { detail: 'walkSurfaces' }));
    } else {
      for (const s of list) walkSurfaces.push(s.trim());
    }
  }

  if (findings.length > 0) {
    return { ok: false, id: subjectId, findings: sortFindings(findings) };
  }

  const meta = Object.freeze({
    planId,
    revision,
    moduleId,
    interfaceId,
    sizeM: Object.freeze(sizeM.map(roundMm)),
    portals: assignPortalKeys(portals),
    walkSurfaces: Object.freeze(walkSurfaces),
  });
  return { ok: true, id: subjectId, entry: raw, build, meta, findings: Object.freeze([]) };
}

function parseDigestMap(raw) {
  const map = new Map();
  if (raw === undefined || raw === null) return map;
  if (raw instanceof Map) {
    for (const [k, v] of raw.entries()) {
      if (typeof k !== 'string' || !k.length || !isHex64(v)) {
        throw new TypeError('Invalid prototype digest entry');
      }
      map.set(k, v);
    }
    return map;
  }
  if (!isPlainRecord(raw) || hasDangerousOwnKey(raw)) {
    throw new TypeError('Invalid prototype digests map');
  }
  for (const k of Object.keys(raw).sort(compareCodePoint)) {
    const v = readOwnData(raw, k);
    if (v === ACCESSOR || !isHex64(v)) {
      throw new TypeError(`Invalid prototype digest for ${k}`);
    }
    map.set(k, v);
  }
  return map;
}

function snapshotGrid(grid) {
  const { dimX, dimY, dimZ, voxelSizeMeters } = grid ?? {};
  if (
    !isPositiveSafeInt(dimX) || !isPositiveSafeInt(dimY) || !isPositiveSafeInt(dimZ) ||
    dimX * dimY * dimZ > 16777216 ||
    typeof voxelSizeMeters !== 'number' || !Number.isFinite(voxelSizeMeters) || voxelSizeMeters <= 0 ||
    typeof grid.isSolid !== 'function'
  ) {
    return null;
  }
  const total = dimX * dimY * dimZ;
  const solid = new Uint8Array(total);
  const strideY = dimX * dimZ;
  let minVX = dimX;
  let minVY = dimY;
  let minVZ = dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  let solidVoxels = 0;

  for (let y = 0; y < dimY; y += 1) {
    const baseY = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const baseZ = baseY + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        const val = grid.isSolid(x, y, z);
        if (val) {
          solid[baseZ + x] = 1;
          solidVoxels += 1;
          if (x < minVX) minVX = x;
          if (y < minVY) minVY = y;
          if (z < minVZ) minVZ = z;
          if (x > maxVX) maxVX = x;
          if (y > maxVY) maxVY = y;
          if (z > maxVZ) maxVZ = z;
        }
      }
    }
  }

  const vs = voxelSizeMeters;
  const origin = solidVoxels > 0
    ? Object.freeze([
        -((minVX + maxVX + 1) * 0.5) * vs,
        -(minVY * vs),
        -((minVZ + maxVZ + 1) * 0.5) * vs,
      ])
    : Object.freeze([-(dimX * 0.5) * vs, 0, -(dimZ * 0.5) * vs]);

  return Object.freeze({
    dimX,
    dimY,
    dimZ,
    voxelSizeMeters: vs,
    solidVoxels,
    origin,
    tightBounds: solidVoxels > 0
      ? Object.freeze({
          min: Object.freeze([minVX, minVY, minVZ]),
          max: Object.freeze([maxVX, maxVY, maxVZ]),
        })
      : null,
    isSolid(x, y, z) {
      if (x < 0 || x >= dimX || y < 0 || y >= dimY || z < 0 || z >= dimZ) return 0;
      return solid[y * strideY + z * dimX + x];
    },
  });
}

function collectMeshBuckets(node, out, depth, seen) {
  if (!node || typeof node !== 'object' || depth > MAX_MESH_DEPTH || seen.has(node)) return;
  seen.add(node);
  const geom = node.geometry;
  if (node.isMesh && geom && geom.attributes?.position?.array) {
    const pos = geom.attributes.position.array;
    const count = geom.attributes.position.count ?? Math.floor(pos.length / 3);
    if (count > 0) {
      const materialKey = typeof node.materialKey === 'string' && node.materialKey.trim()
        ? node.materialKey.trim()
        : typeof node.sharedMaterialKey === 'string' && node.sharedMaterialKey.trim()
          ? node.sharedMaterialKey.trim()
          : 'opaque_voxel';
      out.push({
        materialKey,
        channel: resolveMaterialChannel(materialKey),
        isBufferGeometry: Boolean(geom.isBufferGeometry),
        rawGeometry: geom.isBufferGeometry ? geom : null,
        positions: pos,
        normals: geom.attributes.normal?.array ?? null,
        colors: geom.attributes.color?.array ?? null,
        indices: geom.index?.array ?? null,
        vertexCount: count,
      });
    }
  }
  const children = node.children;
  if (Array.isArray(children)) {
    for (let i = 0; i < children.length; i += 1) {
      collectMeshBuckets(children[i], out, depth + 1, seen);
    }
  }
}

function computeMeshBounds(buckets) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  let totalVertices = 0;
  let totalTriangles = 0;
  let nonFinite = false;

  const arrays = [];
  for (let i = 0; i < buckets.length; i += 1) {
    const b = buckets[i];
    arrays.push(b.positions, b.normals, b.colors, b.indices);
    const pos = b.positions;
    const len = b.vertexCount * 3;
    totalVertices += b.vertexCount;
    totalTriangles += b.indices ? Math.floor(b.indices.length / 3) : Math.floor(b.vertexCount / 3);
    for (let j = 0; j < len; j += 3) {
      const x = pos[j];
      const y = pos[j + 1];
      const z = pos[j + 2];
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
        nonFinite = true;
        continue;
      }
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (z < minZ) minZ = z;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      if (z > maxZ) maxZ = z;
    }
  }
  return {
    totalVertices,
    totalTriangles,
    bufferBytes: measureArrayBuffersBytes(arrays),
    nonFinite,
    min: totalVertices > 0 && !nonFinite ? Object.freeze([minX, minY, minZ]) : null,
    max: totalVertices > 0 && !nonFinite ? Object.freeze([maxX, maxY, maxZ]) : null,
  };
}

function buildOwnedGeometry(buckets) {
  if (buckets.length === 0) return null;
  if (buckets.length === 1) {
    const b = buckets[0];
    const geo = copyVoxelGeometry(b.rawGeometry ?? b);
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    return geo;
  }
  let totalVerts = 0;
  let totalIndices = 0;
  let hasNormals = true;
  let hasColors = true;
  for (let i = 0; i < buckets.length; i += 1) {
    const b = buckets[i];
    totalVerts += b.vertexCount;
    totalIndices += b.indices ? b.indices.length : b.vertexCount;
    if (!b.normals || b.normals.length < b.vertexCount * 3) hasNormals = false;
    if (!b.colors || b.colors.length < b.vertexCount * 3) hasColors = false;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = hasNormals ? new Float32Array(totalVerts * 3) : null;
  const colors = hasColors ? new Float32Array(totalVerts * 3) : null;
  const indices = totalVerts > 65535 ? new Uint32Array(totalIndices) : new Uint16Array(totalIndices);

  let vOffset = 0;
  let iOffset = 0;
  for (let i = 0; i < buckets.length; i += 1) {
    const b = buckets[i];
    const n3 = b.vertexCount * 3;
    positions.set(b.positions.subarray ? b.positions.subarray(0, n3) : b.positions.slice(0, n3), vOffset * 3);
    if (normals) {
      normals.set(b.normals.subarray ? b.normals.subarray(0, n3) : b.normals.slice(0, n3), vOffset * 3);
    }
    if (colors) {
      colors.set(b.colors.subarray ? b.colors.subarray(0, n3) : b.colors.slice(0, n3), vOffset * 3);
    }
    if (b.indices) {
      for (let k = 0; k < b.indices.length; k += 1) {
        indices[iOffset + k] = b.indices[k] + vOffset;
      }
      iOffset += b.indices.length;
    } else {
      for (let k = 0; k < b.vertexCount; k += 1) {
        indices[iOffset + k] = k + vOffset;
      }
      iOffset += b.vertexCount;
    }
    vOffset += b.vertexCount;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  if (normals) geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  else geo.computeVertexNormals();
  if (colors) geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

function computeComponents(surface) {
  const comp = new Int32Array(surface.size).fill(-1);
  const queue = new Int32Array(surface.size);
  let nextId = 0;
  for (let start = 0; start < surface.size; start += 1) {
    if (comp[start] >= 0) continue;
    const id = nextId++;
    comp[start] = id;
    let head = 0;
    let tail = 0;
    queue[tail++] = start;
    while (head < tail) {
      const u = queue[head++];
      for (let d = 0; d < 4; d += 1) {
        const v = surface.neighbor(u, d);
        if (v >= 0 && comp[v] < 0) {
          comp[v] = id;
          queue[tail++] = v;
        }
      }
    }
  }
  return { comp, count: nextId };
}

function measurePortalOnGrid(portal, snap, surface, comp, sizeM, profile) {
  const spec = FACE_SPECS[portal.face];
  const vs = snap.voxelSizeMeters;
  const [ox, oy, oz] = snap.origin;
  const expectedPlane = spec.axis === 1
    ? (spec.sign > 0 ? sizeM[1] : 0)
    : spec.sign * (sizeM[spec.axis] * 0.5);
  const offFace = Math.abs(portal.centerM[spec.axis] - expectedPlane) > SIZE_TOL_M;

  if (spec.axis === 1) {
    const yIdx = spec.sign > 0 ? snap.dimY - 1 : 0;
    const half = portal.widthM * 0.5;
    const x0 = Math.max(0, Math.floor((portal.centerM[0] - half - ox) / vs + EPS));
    const x1 = Math.min(snap.dimX - 1, Math.ceil((portal.centerM[0] + half - ox) / vs - EPS) - 1);
    const z0 = Math.max(0, Math.floor((portal.centerM[2] - half - oz) / vs + EPS));
    const z1 = Math.min(snap.dimZ - 1, Math.ceil((portal.centerM[2] + half - oz) / vs - EPS) - 1);
    let openCells = 0;
    let totalCells = 0;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        totalCells += 1;
        if (!snap.isSolid(x, yIdx, z)) openCells += 1;
      }
    }
    const minArea = Math.pow(2 * profile.radiusM, 2);
    const openAreaM2 = roundMm(openCells * vs * vs);
    return {
      key: portal.key,
      face: portal.face,
      role: portal.role,
      vertical: true,
      offFace,
      extendsOutsideCellY: true,
      extendsAboveCellY: spec.sign > 0,
      requiresNeighborCell: true,
      openWidthM: openCells > 0 ? roundMm(Math.sqrt(openCells) * vs) : 0,
      openAreaM2,
      totalCells,
      openCells,
      open: openAreaM2 >= minArea - EPS,
      hasStance: false,
      floorYs: Object.freeze([]),
      anchorAt: null,
      componentIds: new Set(),
    };
  }

  const tanAxis = spec.axis === 0 ? 2 : 0;
  const tanOrigin = spec.axis === 0 ? oz : ox;
  const tanDim = spec.axis === 0 ? snap.dimZ : snap.dimX;
  const normDim = spec.axis === 0 ? snap.dimX : snap.dimZ;
  const faceIdx = spec.sign > 0 ? normDim - 1 : 0;

  const uMin = Math.max(0, Math.floor((portal.centerM[tanAxis] - portal.widthM * 0.5 - tanOrigin) / vs + EPS));
  const uMax = Math.min(tanDim - 1, Math.ceil((portal.centerM[tanAxis] + portal.widthM * 0.5 - tanOrigin) / vs - EPS) - 1);
  const winBottomM = portal.centerM[1] - portal.heightM * 0.5;
  const winTopM = portal.centerM[1] + portal.heightM * 0.5;
  const extendsAboveCellY = winTopM > sizeM[1] + SIZE_TOL_M ||
    portal.centerM[1] >= sizeM[1] - SIZE_TOL_M;
  const extendsOutsideCellY = winBottomM < -SIZE_TOL_M || extendsAboveCellY;

  let curRun = 0;
  let maxRun = 0;
  let totalOpenCols = 0;
  let maxClearHeightM = 0;
  const floorYs = new Set();

  for (let u = uMin; u <= uMax; u += 1) {
    let airRun = 0;
    let bestAir = 0;
    for (let y = 0; y < snap.dimY; y += 1) {
      const x = spec.axis === 0 ? faceIdx : u;
      const z = spec.axis === 0 ? u : faceIdx;
      const solidHere = snap.isSolid(x, y, z);
      if (!solidHere) {
        airRun += 1;
        if (airRun > bestAir) bestAir = airRun;
        if (y > 0 && snap.isSolid(x, y - 1, z)) {
          floorYs.add(roundMm(oy + y * vs));
        }
      } else {
        airRun = 0;
      }
    }
    const clearM = bestAir * vs;
    if (clearM > maxClearHeightM) maxClearHeightM = clearM;
    if (clearM >= profile.heightM - EPS) {
      totalOpenCols += 1;
      curRun += 1;
      if (curRun > maxRun) maxRun = curRun;
    } else {
      curRun = 0;
    }
  }

  const openWidthM = roundMm(maxRun * vs);
  const open = openWidthM >= 2 * profile.radiusM - EPS;

  const margin = Math.max(1, Math.ceil(profile.radiusM / vs - EPS));
  const maxStepIn = margin + (vs < 0.15 - EPS ? 1 : 0);
  const floorList = [...floorYs].sort((a, b) => a - b);
  const componentIds = new Set();
  let bestAnchor = null;
  let bestScore = Infinity;

  if (surface && surface.size > 0) {
    for (let step = margin; step <= maxStepIn; step += 1) {
      const nIdx = spec.sign > 0 ? normDim - 1 - step : step;
      if (nIdx < 0 || nIdx >= normDim) continue;
      for (let u = uMin; u <= uMax; u += 1) {
        const x = spec.axis === 0 ? nIdx : u;
        const z = spec.axis === 0 ? u : nIdx;
        for (let y = 1; y < snap.dimY; y += 1) {
          const node = surface.locate([x, y, z]);
          if (node < 0) continue;
          const pt = surface.at(node);
          if (floorList.length > 0 && !floorList.some((fy) => Math.abs(pt[1] - fy) <= profile.maxStepM + EPS)) {
            continue;
          }
          componentIds.add(comp[node]);
          const distCenter = Math.abs(pt[tanAxis] - portal.centerM[tanAxis]);
          const distFace = (step - margin) * vs;
          const score = distFace * 4 + distCenter + Math.abs(pt[1] - Math.max(0, winBottomM)) * 0.25;
          if (score < bestScore) {
            bestScore = score;
            bestAnchor = Object.freeze([...pt]);
          }
        }
      }
    }
  }

  return {
    key: portal.key,
    face: portal.face,
    role: portal.role,
    vertical: false,
    offFace,
    extendsOutsideCellY,
    extendsAboveCellY,
    requiresNeighborCell: extendsOutsideCellY,
    openWidthM,
    totalOpenWidthM: roundMm(totalOpenCols * vs),
    clearHeightM: roundMm(maxClearHeightM),
    open,
    hasStance: componentIds.size > 0,
    floorYs: Object.freeze([...floorYs].sort((a, b) => a - b)),
    anchorAt: bestAnchor,
    componentIds,
  };
}

function summarizeWalkability(portalResults, surface, componentCount = 0) {
  const portals = [];
  const connectedSet = new Set();
  for (let i = 0; i < portalResults.length; i += 1) {
    const a = portalResults[i];
    portals.push(Object.freeze({
      key: a.key,
      face: a.face,
      role: a.role,
      open: a.open,
      hasStance: a.hasStance,
      extendsOutsideCellY: a.extendsOutsideCellY,
    }));
    if (a.componentIds.size === 0) continue;
    for (let j = i + 1; j < portalResults.length; j += 1) {
      const b = portalResults[j];
      let shared = false;
      for (const c of a.componentIds) {
        if (b.componentIds.has(c)) {
          shared = true;
          break;
        }
      }
      if (shared) {
        const pair = [a.key, b.key].sort(compareCodePoint);
        connectedSet.add(JSON.stringify(pair));
      }
    }
  }
  const connectedPairs = Object.freeze(
    [...connectedSet].sort(compareCodePoint).map((s) => Object.freeze(JSON.parse(s)))
  );
  return Object.freeze({
    walkable: Boolean(surface && surface.size > 0),
    surfaceNodes: surface ? surface.size : 0,
    componentCount: surface ? componentCount : 0,
    semantic: Object.freeze({
      walkable: Boolean(surface && surface.size > 0),
      portals: Object.freeze(portals),
      connectedPairs,
    }),
  });
}

function compareSemantics(base, other, lod, subjectId, findings) {
  if (base.walkable !== other.walkable) {
    findings.push(makeFinding('lod_walkability_mismatch', subjectId, 'failed', {
      lod,
      detail: 'walkable',
      measured: { lod, comparedTo: 0, expected: base.walkable, actual: other.walkable },
    }));
  }
  const byKey = new Map(other.portals.map((p) => [p.key, p]));
  for (let i = 0; i < base.portals.length; i += 1) {
    const a = base.portals[i];
    const b = byKey.get(a.key);
    if (!b) {
      findings.push(makeFinding('lod_walkability_mismatch', subjectId, 'failed', {
        lod,
        detail: `missing_portal:${a.key}`,
        measured: { lod, comparedTo: 0, portal: a.key },
      }));
      continue;
    }
    if (a.open !== b.open) {
      findings.push(makeFinding('lod_walkability_mismatch', subjectId, 'failed', {
        lod,
        detail: `portal_open:${a.key}`,
        measured: { lod, comparedTo: 0, portal: a.key, expected: a.open, actual: b.open },
      }));
    }
    if (a.hasStance !== b.hasStance) {
      findings.push(makeFinding('lod_walkability_mismatch', subjectId, 'failed', {
        lod,
        detail: `portal_stance:${a.key}`,
        measured: { lod, comparedTo: 0, portal: a.key, expected: a.hasStance, actual: b.hasStance },
      }));
    }
  }
  const basePairs = JSON.stringify(base.connectedPairs);
  const otherPairs = JSON.stringify(other.connectedPairs);
  if (basePairs !== otherPairs) {
    findings.push(makeFinding('lod_walkability_mismatch', subjectId, 'failed', {
      lod,
      detail: 'connected_portals',
      measured: { lod, comparedTo: 0, expected: base.connectedPairs, actual: other.connectedPairs },
    }));
  }
}

function makeEmptyLodReport(lod, expectedVs, expectedGridDims, captured, findings) {
  return Object.freeze({
    lod,
    status: 'failed',
    built: false,
    hasGrid: false,
    inspectGridCalls: captured.length,
    inspectGridTags: Object.freeze(captured.map((c) => c.tag)),
    expectedVoxelSizeMeters: expectedVs,
    expectedGridDims,
    vertexCount: 0,
    triangleCount: 0,
    meshCount: 0,
    bufferBytes: 0,
    ownedGeometryBytes: 0,
    ownedGeometryCreated: false,
    solidVoxels: 0,
    channel: null,
    channels: Object.freeze([]),
    materialKeys: Object.freeze([]),
    bounds: null,
    voxelSizeMeters: null,
    gridDims: null,
    gridSpanM: null,
    walkability: null,
    portals: Object.freeze([]),
    handleDisposed: false,
    findings: sortFindings(findings),
  });
}

function buildSingleLod(record, planModule, lod, profile, keepGeometries, keepGrids) {
  const subjectId = `${planModule.id}`;
  const findings = [];
  const captured = [];
  const expectedVs = EXPECTED_LOD_VOXEL_SIZE_M[lod] ?? null;
  const expectedGridDims = computeExpectedGridDims(planModule.sizeM, expectedVs);
  let handle;
  try {
    handle = record.build({
      lod,
      lodLevel: lod,
      inspectGrid(grid, tag) {
        const tagLabel = typeof tag === 'string' ? tag : 'unknown';
        let snap = null;
        let snapError = null;
        try {
          snap = snapshotGrid(grid);
        } catch (error) {
          snapError = error instanceof Error ? error.message : String(error);
        }
        captured.push({ grid, tag: tagLabel, snap, snapError });
      },
    });
  } catch (error) {
    findings.push(makeFinding('build_threw', subjectId, 'failed', {
      lod,
      detail: error instanceof Error ? error.message : String(error),
    }));
    return {
      report: makeEmptyLodReport(lod, expectedVs, expectedGridDims, captured, findings),
      geometry: null,
      gridSnapshot: null,
      dynamic: undefined,
      findings,
    };
  }

  if (!handle || typeof handle !== 'object') {
    findings.push(makeFinding('invalid_handle', subjectId, 'failed', { lod }));
    return {
      report: makeEmptyLodReport(lod, expectedVs, expectedGridDims, captured, findings),
      geometry: null,
      gridSnapshot: null,
      dynamic: undefined,
      findings,
    };
  }

  const tags = Object.freeze(captured.map((c) => c.tag));
  let snap = null;
  let walkability = null;
  let portalReports = [];
  let voxelSizeMeters = null;
  let gridDims = null;
  let gridSpanM = null;
  let meshStats = { totalVertices: 0, totalTriangles: 0, bufferBytes: 0, nonFinite: false, min: null, max: null };
  let meshCount = 0;
  let materialKeys = Object.freeze([]);
  let channels = Object.freeze([]);
  let singleChannel = null;
  let bounds = null;
  let geometry = null;
  let ownedGeometryBytes = 0;
  let dynamic;
  let handleDisposed = false;

  try {
    if (captured.length === 0) {
      findings.push(makeFinding('missing_grid', subjectId, 'unverified', {
        lod,
        detail: 'build did not call options.inspectGrid',
      }));
    } else {
      const rootCalls = captured.filter((c) => c.tag === 'root');
      if (rootCalls.length === 0) {
        findings.push(makeFinding('unexpected_grid_tag', subjectId, 'failed', {
          lod,
          detail: 'expected inspectGrid tag root',
          measured: { tags },
        }));
      }
      if (captured.length > 1) {
        findings.push(makeFinding('duplicate_grid_inspection', subjectId, 'failed', {
          lod,
          detail: 'expected exactly one inspectGrid(g, root) call',
          measured: { count: captured.length, rootCount: rootCalls.length, tags },
        }));
      }
      const primary = captured.find((c) => c.tag === 'root' || c.tag === `lod${lod}`) ?? captured[0];
      snap = primary.snap;
      if (!snap) {
        findings.push(makeFinding('invalid_grid', subjectId, 'failed', {
          lod,
          ...(primary.snapError ? { detail: primary.snapError } : {}),
        }));
      } else {
        const unchanged = gridMatchesSnapshot(primary.grid, snap);
        if (!unchanged.ok) {
          if (unchanged.mutated) {
            findings.push(makeFinding('grid_mutated_after_inspect', subjectId, 'failed', {
              lod,
              detail: 'grid changed after inspectGrid callback',
            }));
          } else {
            findings.push(makeFinding('invalid_grid', subjectId, 'failed', {
              lod,
              detail: unchanged.error,
            }));
          }
        }
        voxelSizeMeters = snap.voxelSizeMeters;
        gridDims = Object.freeze([snap.dimX, snap.dimY, snap.dimZ]);
        const probeGrid = new VoxelCraftGrid(2, 2, 2, { voxelSizeMeters: snap.voxelSizeMeters });
        const clampedVs = probeGrid.voxelSizeMeters;
        gridSpanM = Object.freeze([
          roundMm(snap.dimX * snap.voxelSizeMeters),
          roundMm(snap.dimY * snap.voxelSizeMeters),
          roundMm(snap.dimZ * snap.voxelSizeMeters),
        ]);
        if (Math.abs(clampedVs - snap.voxelSizeMeters) > EPS) {
          const clampedSpanM = Object.freeze([
            roundMm(snap.dimX * clampedVs),
            roundMm(snap.dimY * clampedVs),
            roundMm(snap.dimZ * clampedVs),
          ]);
          findings.push(makeFinding('voxel_size_exceeds_kernel_clamp', subjectId, 'failed', {
            lod,
            detail: `voxelSizeMeters ${snap.voxelSizeMeters} clamped to ${clampedVs} by VoxelCraftGrid constructor`,
            measured: {
              voxelSizeMeters: snap.voxelSizeMeters,
              kernelClampedM: clampedVs,
              gridDims,
              gridSpanM,
              clampedSpanM,
            },
          }));
        }
        if (expectedVs !== null && Math.abs(snap.voxelSizeMeters - expectedVs) > EPS) {
          findings.push(makeFinding('lod_voxel_size_mismatch', subjectId, 'failed', {
            lod,
            detail: `LOD ${lod} expects ${expectedVs} m voxel size`,
            measured: { lod, expectedM: expectedVs, actualM: snap.voxelSizeMeters },
          }));
        }
        if (expectedVs !== null && expectedGridDims === null) {
          findings.push(makeFinding('grid_size_not_divisible', subjectId, 'failed', {
            lod,
            detail: `sizeM is not evenly divisible by ${expectedVs} m`,
            measured: { sizeM: planModule.sizeM, voxelSizeMeters: expectedVs },
          }));
        }
        if (!sameSizeMm(gridSpanM, planModule.sizeM)) {
          findings.push(makeFinding('grid_size_mismatch', subjectId, 'failed', {
            lod,
            measured: { expectedM: planModule.sizeM, actualM: gridSpanM },
          }));
        }
        if (snap.voxelSizeMeters > profile.maxStepM + EPS) {
          findings.push(makeFinding('voxel_step_exceeds_capsule_max', subjectId, 'unverified', {
            lod,
            measured: { voxelSizeMeters: snap.voxelSizeMeters, maxStepM: profile.maxStepM },
          }));
        }
        if (snap.solidVoxels === 0) {
          findings.push(makeFinding('empty_grid', subjectId, 'failed', { lod }));
        } else {
          const localGrid = {
            origin: [...snap.origin],
            dimX: snap.dimX,
            dimY: snap.dimY,
            dimZ: snap.dimZ,
            cellM: snap.voxelSizeMeters,
            solid: snap.isSolid,
          };
          const surface = walkSurface(localGrid, profile);
          if (surface.status === 'unverified') {
            findings.push(makeFinding('unknown_grid_cell', subjectId, 'unverified', { lod }));
          } else {
            const { comp, count: componentCount } = computeComponents(surface);
            const rawPortals = record.meta.portals.map((p) =>
              measurePortalOnGrid(p, snap, surface, comp, planModule.sizeM, profile)
            );
            for (let i = 0; i < rawPortals.length; i += 1) {
              const pr = rawPortals[i];
              if (pr.offFace) {
                findings.push(makeFinding('portal_off_face', subjectId, 'failed', {
                  lod,
                  detail: pr.key,
                }));
              }
              if (!pr.vertical && !pr.extendsAboveCellY) {
                if (!pr.open) {
                  findings.push(makeFinding('portal_blocked', subjectId, 'failed', {
                    lod,
                    detail: pr.key,
                    measured: {
                      openWidthM: pr.openWidthM,
                      requiredWidthM: roundMm(2 * profile.radiusM),
                      clearHeightM: pr.clearHeightM,
                      requiredHeightM: roundMm(profile.heightM),
                    },
                  }));
                } else if (!pr.hasStance) {
                  findings.push(makeFinding('portal_no_stance', subjectId, 'failed', {
                    lod,
                    detail: pr.key,
                    measured: {
                      floorYs: pr.floorYs,
                      maxStepM: roundMm(profile.maxStepM),
                    },
                  }));
                }
              }
            }
            walkability = summarizeWalkability(rawPortals, surface, componentCount);
            portalReports = rawPortals.map((pr) => Object.freeze({
              key: pr.key,
              face: pr.face,
              role: pr.role,
              vertical: pr.vertical,
              offFace: pr.offFace,
              extendsOutsideCellY: pr.extendsOutsideCellY,
              extendsAboveCellY: pr.extendsAboveCellY,
              requiresNeighborCell: pr.requiresNeighborCell,
              openWidthM: pr.openWidthM,
              open: pr.open,
              hasStance: pr.hasStance,
              floorYs: pr.floorYs,
              anchorAt: pr.anchorAt,
              ...(pr.clearHeightM !== undefined ? { clearHeightM: pr.clearHeightM } : {}),
              ...(pr.openAreaM2 !== undefined ? { openAreaM2: pr.openAreaM2 } : {}),
            }));
          }
        }
        const hStats = handle.stats;
        if (hStats && typeof hStats === 'object') {
          if (
            typeof hStats.voxelSizeMeters === 'number' &&
            Number.isFinite(hStats.voxelSizeMeters) &&
            Math.abs(hStats.voxelSizeMeters - snap.voxelSizeMeters) > EPS
          ) {
            findings.push(makeFinding('mesh_grid_voxel_size_mismatch', subjectId, 'failed', {
              lod,
              measured: { gridM: snap.voxelSizeMeters, meshM: hStats.voxelSizeMeters },
            }));
          }
          if (
            typeof hStats.solidVoxels === 'number' &&
            Number.isSafeInteger(hStats.solidVoxels) &&
            hStats.solidVoxels !== snap.solidVoxels
          ) {
            findings.push(makeFinding('mesh_grid_solid_mismatch', subjectId, 'failed', {
              lod,
              measured: { gridSolid: snap.solidVoxels, meshSolid: hStats.solidVoxels },
            }));
          }
        }
      }
    }

    const buckets = [];
    collectMeshBuckets(handle.object3D, buckets, 0, new Set());
    meshCount = buckets.length;
    meshStats = computeMeshBounds(buckets);
    materialKeys = Object.freeze([...new Set(buckets.map((b) => b.materialKey))].sort(compareCodePoint));
    channels = Object.freeze([...new Set(buckets.map((b) => b.channel))].sort(compareCodePoint));
    singleChannel = channels.length === 1 ? channels[0] : null;

    if (meshStats.nonFinite) {
      findings.push(makeFinding('non_finite_geometry', subjectId, 'failed', { lod }));
    } else if (meshStats.totalVertices === 0 || meshStats.totalTriangles === 0) {
      findings.push(makeFinding('empty_geometry', subjectId, 'failed', { lod }));
    } else {
      const min = meshStats.min;
      const max = meshStats.max;
      const extent = Object.freeze([roundMm(max[0] - min[0]), roundMm(max[1] - min[1]), roundMm(max[2] - min[2])]);
      bounds = Object.freeze({
        min: Object.freeze(min.map(roundMm)),
        max: Object.freeze(max.map(roundMm)),
        extent,
      });
      if (!sameSizeMm(extent, planModule.sizeM)) {
        const code = extent.some((v, i) => v > planModule.sizeM[i] + SIZE_TOL_M)
          ? 'geometry_exceeds_size'
          : 'geometry_size_mismatch';
        findings.push(makeFinding(code, subjectId, 'failed', {
          lod,
          measured: { expectedM: planModule.sizeM, actualM: extent },
        }));
      }
      const centerX = (min[0] + max[0]) * 0.5;
      const centerZ = (min[2] + max[2]) * 0.5;
      if (Math.abs(min[1]) > SIZE_TOL_M || Math.abs(centerX) > SIZE_TOL_M || Math.abs(centerZ) > SIZE_TOL_M) {
        findings.push(makeFinding('pivot_offset_mismatch', subjectId, 'failed', {
          lod,
          measured: { min: bounds.min, centerXZ: [roundMm(centerX), roundMm(centerZ)] },
        }));
      }
      const hb = handle.bounds;
      if (hb?.min && hb?.max) {
        const hMin = [hb.min.x, hb.min.y, hb.min.z];
        const hMax = [hb.max.x, hb.max.y, hb.max.z];
        if (
          hMin.some((v, i) => !Number.isFinite(v) || Math.abs(v - min[i]) > SIZE_TOL_M) ||
          hMax.some((v, i) => !Number.isFinite(v) || Math.abs(v - max[i]) > SIZE_TOL_M)
        ) {
          findings.push(makeFinding('bounds_mismatch_with_geometry', subjectId, 'failed', {
            lod,
            measured: { reported: { min: hMin, max: hMax }, actual: { min: bounds.min, max: bounds.max } },
          }));
        }
      }
    }

    if (channels.length > 1) {
      findings.push(makeFinding('multi_channel_lod', subjectId, 'unverified', {
        lod,
        detail: 'BatchPlan requires one material channel per LOD level',
        measured: { channels, materialKeys },
      }));
    }

    if (keepGeometries && singleChannel && meshStats.totalVertices > 0 && !meshStats.nonFinite) {
      geometry = buildOwnedGeometry(buckets);
      ownedGeometryBytes = measureGeometryBytes(geometry);
    }

    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
      const names = [];
      for (let i = 0; i < handle.kineticParts.length; i += 1) {
        const part = handle.kineticParts[i];
        if (typeof part === 'string' && part.trim()) names.push(part.trim());
        else if (part && typeof part.name === 'string' && part.name.trim()) names.push(part.name.trim());
      }
      if (names.length > 0) dynamic = Object.freeze(names.sort(compareCodePoint));
    }
  } catch (error) {
    if (geometry) {
      geometry.dispose();
      geometry = null;
      ownedGeometryBytes = 0;
    }
    findings.push(makeFinding('inspect_threw', subjectId, 'failed', {
      lod,
      detail: error instanceof Error ? error.message : String(error),
    }));
  } finally {
    if (typeof handle.dispose === 'function') {
      try {
        handle.dispose();
        handleDisposed = Boolean(handle.isDisposed?.() ?? handle.disposed ?? true);
        if (!handleDisposed) {
          findings.push(makeFinding('dispose_incomplete', subjectId, 'failed', { lod }));
        }
      } catch (error) {
        handleDisposed = false;
        findings.push(makeFinding('dispose_threw', subjectId, 'failed', {
          lod,
          detail: error instanceof Error ? error.message : String(error),
        }));
      }
    } else {
      findings.push(makeFinding('missing_dispose', subjectId, 'unverified', { lod }));
    }
  }

  const sortedFindings = sortFindings(findings);
  return {
    report: Object.freeze({
      lod,
      status: statusFromFindings(sortedFindings),
      built: true,
      hasGrid: snap !== null,
      inspectGridCalls: captured.length,
      inspectGridTags: tags,
      expectedVoxelSizeMeters: expectedVs,
      expectedGridDims,
      vertexCount: meshStats.totalVertices,
      triangleCount: meshStats.totalTriangles,
      meshCount,
      bufferBytes: meshStats.bufferBytes,
      ownedGeometryBytes,
      ownedGeometryCreated: geometry !== null,
      solidVoxels: snap ? snap.solidVoxels : 0,
      channel: singleChannel,
      channels,
      materialKeys,
      bounds,
      voxelSizeMeters,
      gridDims,
      gridSpanM,
      walkability,
      portals: Object.freeze(portalReports),
      handleDisposed,
      findings: sortedFindings,
    }),
    geometry,
    gridSnapshot: keepGrids ? snap : null,
    dynamic,
    findings: sortedFindings,
  };
}

function disposeCachedEntry(entry) {
  if (!entry || entry.disposed) return;
  entry.disposed = true;
  for (let i = 0; i < entry.geometries.length; i += 1) {
    const geo = entry.geometries[i];
    if (geo) geo.dispose();
    entry.geometries[i] = null;
  }
  entry.grids.length = 0;
}

function sampleLocalFromWorld(worldPos, wCell, snap, invTurn) {
  const dx = worldPos[0] - wCell.position[0];
  const dy = worldPos[1] - wCell.position[1];
  const dz = worldPos[2] - wCell.position[2];
  const local = sitePoint({ at: [0, 0, 0], turn: invTurn }, [dx, dy, dz]);
  const vs = snap.voxelSizeMeters;
  const lx = Math.floor((local[0] - snap.origin[0]) / vs);
  const ly = Math.floor((local[1] - snap.origin[1]) / vs);
  const lz = Math.floor((local[2] - snap.origin[2]) / vs);
  if (lx < 0 || lx >= snap.dimX || ly < 0 || ly >= snap.dimY || lz < 0 || lz >= snap.dimZ) return undefined;
  return snap.isSolid(lx, ly, lz);
}

function worldGridBox(wCell, snap, turn) {
  const vs = snap.voxelSizeMeters;
  const c0 = sitePoint({ at: wCell.position, turn }, snap.origin);
  const c1 = sitePoint({ at: wCell.position, turn }, [
    snap.origin[0] + snap.dimX * vs,
    snap.origin[1] + snap.dimY * vs,
    snap.origin[2] + snap.dimZ * vs,
  ]);
  return {
    minM: [roundMm(Math.min(c0[0], c1[0])), roundMm(Math.min(c0[1], c1[1])), roundMm(Math.min(c0[2], c1[2]))],
    maxM: [roundMm(Math.max(c0[0], c1[0])), roundMm(Math.max(c0[1], c1[1])), roundMm(Math.max(c0[2], c1[2]))],
  };
}

function portalSweepBoxLocal(portal, sizeM, profile) {
  const spec = FACE_SPECS[portal.face];
  if (spec.axis === 1) {
    const half = Math.max(profile.radiusM, portal.widthM * 0.5 - 0.05);
    const y0 = Math.max(0.05, portal.centerM[1] - 0.15);
    const y1 = Math.min(sizeM[1] - 0.05, portal.centerM[1] + 0.15);
    if (y0 > y1) return null;
    return {
      min: [portal.centerM[0] - half, y0, portal.centerM[2] - half],
      max: [portal.centerM[0] + half, y1, portal.centerM[2] + half],
    };
  }
  const halfTan = Math.max(profile.radiusM, portal.widthM * 0.5 - 0.05);
  const halfNorm = profile.radiusM;
  const y0 = Math.max(0.1, portal.centerM[1] - portal.heightM * 0.5);
  const y1 = Math.min(sizeM[1] - 0.05, portal.centerM[1] + portal.heightM * 0.5);
  if (y0 > y1) return null;
  if (spec.axis === 0) {
    return {
      min: [portal.centerM[0] - halfNorm, y0, portal.centerM[2] - halfTan],
      max: [portal.centerM[0] + halfNorm, y1, portal.centerM[2] + halfTan],
    };
  }
  return {
    min: [portal.centerM[0] - halfTan, y0, portal.centerM[2] - halfNorm],
    max: [portal.centerM[0] + halfTan, y1, portal.centerM[2] + halfNorm],
  };
}

function assignRoomPortNames(portals, isStreetCell) {
  const slugCounts = new Map();
  let streetAssigned = false;
  return portals.map((p) => {
    if (isStreetCell && p.role === 'street' && !streetAssigned) {
      streetAssigned = true;
      return { portal: p, port: 'street' };
    }
    const base = `${p.role}_${FACE_SPECS[p.face].slug}`;
    const seen = slugCounts.get(base) ?? 0;
    slugCounts.set(base, seen + 1);
    return { portal: p, port: seen === 0 ? base : `${base}_${seen}` };
  });
}

function findSeamStance(ws, pair, sideSign, centerU, halfWidth, cellM, spanV = null, vWindow = null) {
  const tanAxis = pair.axis === 0 ? 2 : 0;
  const normCoord = sideSign > 0 ? pair.atM - 0.5 * cellM : pair.atM + 0.5 * cellM;
  const uStart = centerU - halfWidth;
  const uEnd = centerU + halfWidth;
  const yCeiling = spanV && vWindow
    ? Math.min(spanV[1], vWindow[1])
    : spanV
      ? spanV[1]
      : vWindow
        ? vWindow[1]
        : Infinity;
  let best = null;
  let bestScore = Infinity;
  const maxSteps = Math.max(1, Math.ceil((uEnd - uStart) / cellM));
  for (let i = 0; i <= maxSteps; i += 1) {
    const u = Math.min(uEnd, uStart + i * cellM);
    const probe = [0, 0, 0];
    probe[pair.axis] = normCoord;
    probe[tanAxis] = u;
    for (let y = 1; y < 128; y += 1) {
      probe[1] = ws.origin[1] + y * cellM;
      if (spanV && (probe[1] < spanV[0] - EPS || probe[1] > yCeiling + EPS)) continue;
      const node = ws.locate(ws.toCell(probe));
      if (node < 0) continue;
      const at = ws.at(node);
      if (spanV && (at[1] < spanV[0] - EPS || at[1] > yCeiling + EPS)) continue;
      const d = Math.abs(at[tanAxis] - centerU);
      const vPenalty = vWindow ? Math.max(0, vWindow[0] - at[1], at[1] - vWindow[1]) : 0;
      const score = d + vPenalty;
      if (score < bestScore) {
        bestScore = score;
        best = Object.freeze({ node, at: Object.freeze([...at]) });
      }
    }
  }
  return best;
}

function normalizeReviewStatus(raw) {
  if (raw === 'unverified') return 'untested';
  if (VALID_REVIEW_STATUSES.has(raw)) return raw;
  return null;
}

function defaultLoadEntries() {
  return import('../../content/packs/complex_prototypes/index.js')
    .then((mod) => mod.COMPLEX_PROTOTYPE_ENTRIES);
}

function copyPlainWorld(raw) {
  if (raw === undefined) return { ok: true, value: {} };
  if (!isPlainRecord(raw) || hasDangerousOwnKey(raw)) return { ok: false, reason: 'invalid_world' };
  const out = {};
  for (const k of Reflect.ownKeys(raw)) {
    if (typeof k !== 'string') return { ok: false, reason: 'invalid_world' };
    const desc = Object.getOwnPropertyDescriptor(raw, k);
    if (!desc || !hasOwn(desc, 'value') || !desc.enumerable) return { ok: false, reason: 'invalid_world' };
    out[k] = desc.value;
  }
  return { ok: true, value: out };
}

function readReviewRecord(raw) {
  if (!isPlainRecord(raw) || hasDangerousOwnKey(raw)) return null;
  const status = readOwnData(raw, 'status');
  const digest = readOwnData(raw, 'digest') ?? readOwnData(raw, 'reviewDigest');
  const reviewer = readOwnData(raw, 'reviewer');
  const author = readOwnData(raw, 'author');
  const version = readOwnData(raw, 'version');
  const findings = readOwnData(raw, 'findings');
  const selfReported = readOwnData(raw, 'selfReported');
  if (
    status === ACCESSOR || digest === ACCESSOR || reviewer === ACCESSOR ||
    author === ACCESSOR || version === ACCESSOR || findings === ACCESSOR || selfReported === ACCESSOR
  ) {
    return null;
  }
  const normalized = normalizeReviewStatus(status);
  if (!normalized) return null;
  const out = { status: normalized };
  if (typeof digest === 'string') out.digest = digest;
  if (typeof reviewer === 'string') out.reviewer = reviewer;
  if (typeof author === 'string') out.author = author;
  if (version !== undefined) out.version = version;
  if (Array.isArray(findings)) out.findings = [...findings];
  if (typeof selfReported === 'boolean') out.selfReported = selfReported;
  return out;
}

/**
 * Lazily loads, matches, builds, measures, and releases complex building prototypes.
 * Never imports the prototype barrel or builds any module until explicitly requested.
 */
export class PrototypeLibrary {
  #loader;
  #loadPromise = null;
  #loaded = false;
  #disposed = false;
  #entries = [];
  #byEntryId = new Map();
  #byKey = new Map();
  #duplicateKeys = new Map();
  #duplicateEntryIds = new Map();
  #invalidEntries = [];
  #digests;
  #profile;
  #maxCachedModules;
  #cache = new Map();
  #liveGeometries = new Set();

  constructor(options = {}) {
    if (!isPlainRecord(options) || hasDangerousOwnKey(options)) {
      throw new TypeError('Invalid PrototypeLibrary options');
    }
    const loadEntries = readOwnData(options, 'loadEntries');
    const entries = readOwnData(options, 'entries');
    const digests = readOwnData(options, 'digests');
    const profile = readOwnData(options, 'profile');
    const maxCached = readOwnData(options, 'maxCachedModules');
    if (
      loadEntries === ACCESSOR || entries === ACCESSOR || digests === ACCESSOR ||
      profile === ACCESSOR || maxCached === ACCESSOR
    ) {
      throw new TypeError('Invalid PrototypeLibrary accessor option');
    }
    if (loadEntries !== undefined && typeof loadEntries !== 'function') {
      throw new TypeError('Expected loadEntries function');
    }
    if (maxCached !== undefined && !isPositiveSafeInt(maxCached)) {
      throw new TypeError('Expected positive integer maxCachedModules');
    }
    this.#loader = loadEntries ?? defaultLoadEntries;
    this.#digests = parseDigestMap(digests);
    this.#profile = walkProfile(profile);
    this.#maxCachedModules = maxCached ?? 64;
    if (entries !== undefined) {
      this.#indexEntries(entries);
    }
  }

  get loaded() { return this.#loaded; }
  get disposed() { return this.#disposed; }
  get entryCount() { return this.#entries.length; }
  get builtCount() { return this.#cache.size; }
  get activeGeometryCount() { return this.#liveGeometries.size; }
  get activeGridCount() {
    let count = 0;
    for (const cached of this.#cache.values()) {
      if (cached.disposed) continue;
      for (let i = 0; i < cached.grids.length; i += 1) {
        if (cached.grids[i]) count += 1;
      }
    }
    return count;
  }
  get profile() { return Object.freeze({ ...this.#profile }); }

  #trackGeometry(geo) {
    if (!geo) return;
    const onDispose = () => {
      geo.removeEventListener('dispose', onDispose);
      this.#liveGeometries.delete(geo);
    };
    this.#liveGeometries.add(geo);
    geo.addEventListener('dispose', onDispose);
  }

  #indexEntries(rawEntries) {
    const list = readDenseArray(rawEntries, MAX_ENTRIES);
    if (!list) {
      throw new TypeError('Expected prototype entries array');
    }
    this.#entries = [];
    this.#byEntryId.clear();
    this.#byKey.clear();
    this.#duplicateKeys.clear();
    this.#duplicateEntryIds.clear();
    this.#invalidEntries = [];

    for (let i = 0; i < list.length; i += 1) {
      const checked = validateEntryDescriptor(list[i], i);
      if (!checked.ok) {
        this.#invalidEntries.push(Object.freeze({ index: i, id: checked.id, findings: checked.findings }));
        continue;
      }
      this.#entries.push(checked);
      const prevById = this.#byEntryId.get(checked.id);
      if (prevById) {
        const dup = this.#duplicateEntryIds.get(checked.id) ?? [prevById.id];
        dup.push(checked.id);
        this.#duplicateEntryIds.set(checked.id, dup);
      } else {
        this.#byEntryId.set(checked.id, checked);
      }
      const key = moduleKey(checked.meta.planId, checked.meta.revision, checked.meta.moduleId);
      const prevByKey = this.#byKey.get(key);
      if (prevByKey) {
        const dup = this.#duplicateKeys.get(key) ?? [prevByKey.id];
        dup.push(checked.id);
        this.#duplicateKeys.set(key, dup);
      } else {
        this.#byKey.set(key, checked);
      }
    }
    this.#loaded = true;
  }

  async load() {
    if (this.#disposed) return Object.freeze({ ok: false, reason: 'disposed' });
    if (this.#loaded) {
      return Object.freeze({
        ok: true,
        count: this.#entries.length,
        invalid: this.#invalidEntries.length,
        duplicates: this.#duplicateKeys.size + this.#duplicateEntryIds.size,
      });
    }
    if (!this.#loadPromise) {
      this.#loadPromise = Promise.resolve(this.#loader());
    }
    let rawEntries;
    try {
      rawEntries = await this.#loadPromise;
    } finally {
      this.#loadPromise = null;
    }
    if (this.#disposed) return Object.freeze({ ok: false, reason: 'disposed' });
    this.#indexEntries(rawEntries);
    return Object.freeze({
      ok: true,
      count: this.#entries.length,
      invalid: this.#invalidEntries.length,
      duplicates: this.#duplicateKeys.size + this.#duplicateEntryIds.size,
    });
  }

  #resolveDigest(planId, revision, moduleId, entryId) {
    const key = moduleKey(planId, revision, moduleId);
    if (this.#digests.has(key)) return this.#digests.get(key);
    const slash = `${planId}/${moduleId}`;
    if (this.#digests.has(slash)) return this.#digests.get(slash);
    if (entryId && this.#digests.has(entryId)) return this.#digests.get(entryId);
    return null;
  }

  #foreignCandidates(planId, revision, moduleId) {
    const out = [];
    for (let i = 0; i < this.#entries.length; i += 1) {
      const rec = this.#entries[i];
      if (rec.meta.moduleId !== moduleId) continue;
      if (rec.meta.planId === planId && rec.meta.revision === revision) continue;
      out.push(Object.freeze({
        entryId: rec.id,
        planId: rec.meta.planId,
        revision: rec.meta.revision,
        interfaceId: rec.meta.interfaceId,
      }));
    }
    out.sort((a, b) => compareCodePoint(a.entryId, b.entryId));
    return Object.freeze(out);
  }

  getEntry(planId, revision, moduleId) {
    if (this.#disposed) {
      return Object.freeze({ ok: false, reason: 'disposed', entry: null, meta: null, digest: null, findings: Object.freeze([]) });
    }
    if (!this.#loaded) {
      return Object.freeze({ ok: false, reason: 'not_loaded', entry: null, meta: null, digest: null, findings: Object.freeze([]) });
    }
    if (typeof planId !== 'string' || !ID_PATTERN.test(planId) || !isPositiveSafeInt(revision) ||
        typeof moduleId !== 'string' || !ID_PATTERN.test(moduleId)) {
      throw new TypeError('Expected (planId, revision, moduleId) lookup coordinates');
    }
    const key = moduleKey(planId, revision, moduleId);
    if (this.#duplicateKeys.has(key)) {
      const ids = Object.freeze([...this.#duplicateKeys.get(key)].sort(compareCodePoint));
      return Object.freeze({
        ok: false,
        reason: 'duplicate_prototype',
        entry: null,
        meta: null,
        digest: null,
        findings: Object.freeze([makeFinding('duplicate_prototype', moduleId, 'failed', { measured: { entryIds: ids } })]),
      });
    }
    const rec = this.#byKey.get(key);
    if (!rec) {
      const foreign = this.#foreignCandidates(planId, revision, moduleId);
      return Object.freeze({
        ok: false,
        reason: 'missing_prototype',
        entry: null,
        meta: null,
        digest: null,
        findings: Object.freeze([makeFinding('missing_prototype', moduleId, 'unverified', {
          ...(foreign.length > 0 ? { detail: 'foreign_plan_or_revision_only', measured: { foreignCandidates: foreign } } : {}),
        })]),
      });
    }
    if (this.#duplicateEntryIds.has(rec.id)) {
      return Object.freeze({
        ok: false,
        reason: 'duplicate_entry_id',
        entry: null,
        meta: null,
        digest: null,
        findings: Object.freeze([makeFinding('duplicate_entry_id', moduleId, 'failed', { detail: rec.id })]),
      });
    }
    const digest = this.#resolveDigest(planId, revision, moduleId, rec.id);
    return Object.freeze({
      ok: true,
      reason: null,
      id: rec.id,
      entry: rec.entry,
      meta: rec.meta,
      digest,
      findings: Object.freeze([]),
    });
  }

  getCachedBuild(planId, revision, moduleId) {
    const cached = this.#cache.get(moduleKey(planId, revision, moduleId));
    return cached && !cached.disposed ? cached.report : null;
  }

  inspectPlan(planOrSpec) {
    const plan = resolvePlan(planOrSpec);
    const planDigest = computeCanonicalStateHash(plan);
    if (this.#disposed || !this.#loaded) {
      const reason = this.#disposed ? 'disposed' : 'not_loaded';
      return Object.freeze({
        planId: plan.id,
        revision: plan.revision,
        planDigest,
        requiredModules: plan.modules.length,
        matchedModules: 0,
        missingModules: plan.modules.length,
        mismatchedModules: 0,
        duplicateModules: 0,
        builtModules: 0,
        metadataStatus: 'incomplete',
        status: 'unverified',
        geometry: 'unverified',
        grid: 'unverified',
        modules: Object.freeze([]),
        findings: Object.freeze([makeFinding(reason, plan.id, 'unverified')]),
      });
    }

    const findings = [];
    const streetModuleIds = new Set();
    for (const s of plan.streets) {
      const grp = plan.groups.find((g) => g.id === s.group);
      if (grp) {
        for (const ch of grp.choices) streetModuleIds.add(ch);
      }
    }

    const sortedModules = [...plan.modules].sort((a, b) => compareCodePoint(a.id, b.id));
    const expectedIds = new Set(sortedModules.map((m) => m.id));
    let matchedModules = 0;
    let missingModules = 0;
    let mismatchedModules = 0;
    let duplicateModules = 0;
    let builtModules = 0;
    const moduleRows = [];

    for (let i = 0; i < sortedModules.length; i += 1) {
      const m = sortedModules[i];
      const hit = this.getEntry(plan.id, plan.revision, m.id);
      const modFindings = [];
      let matched = false;
      if (!hit.ok) {
        if (hit.reason === 'missing_prototype') missingModules += 1;
        else duplicateModules += 1;
        modFindings.push(...hit.findings);
      } else {
        let mismatch = false;
        if (hit.meta.interfaceId !== m.interfaceId) {
          mismatch = true;
          modFindings.push(makeFinding('interface_mismatch', m.id, 'failed', {
            measured: { expected: m.interfaceId, actual: hit.meta.interfaceId },
          }));
        }
        if (!sameSizeMm(hit.meta.sizeM, m.sizeM)) {
          mismatch = true;
          modFindings.push(makeFinding('size_mismatch', m.id, 'failed', {
            measured: { expectedM: m.sizeM, actualM: hit.meta.sizeM },
          }));
        }
        if (streetModuleIds.has(m.id) && !hit.meta.portals.some((p) => p.role === 'street')) {
          modFindings.push(makeFinding('missing_declared_street_portal', m.id, 'unverified'));
        }
        if (mismatch) {
          mismatchedModules += 1;
        } else {
          matched = true;
          matchedModules += 1;
        }
      }

      const cached = this.#cache.get(moduleKey(plan.id, plan.revision, m.id));
      const built = Boolean(cached && !cached.disposed);
      if (built) builtModules += 1;

      const sortedModFindings = sortFindings(modFindings);
      findings.push(...sortedModFindings);
      moduleRows.push(Object.freeze({
        moduleId: m.id,
        interfaceId: m.interfaceId,
        sizeM: m.sizeM,
        entryId: hit.ok ? hit.id : null,
        matched,
        hasDigest: Boolean(hit.ok && hit.digest),
        digest: hit.ok ? hit.digest : null,
        portalCount: hit.ok ? hit.meta.portals.length : 0,
        portals: hit.ok ? hit.meta.portals : Object.freeze([]),
        walkSurfaces: hit.ok ? hit.meta.walkSurfaces : Object.freeze([]),
        built,
        buildStatus: built ? cached.report.status : 'unverified',
        geometry: built ? cached.report.geometryStatus : 'unverified',
        grid: built ? cached.report.gridStatus : 'unverified',
        findings: sortedModFindings,
      }));
    }

    for (let i = 0; i < this.#entries.length; i += 1) {
      const rec = this.#entries[i];
      if (rec.meta.planId === plan.id && rec.meta.revision === plan.revision && !expectedIds.has(rec.meta.moduleId)) {
        findings.push(makeFinding('unexpected_prototype', rec.meta.moduleId, 'failed', { detail: rec.id }));
      }
    }

    const sortedFindings = sortFindings(findings);
    const hasMetaFailure = sortedFindings.some((f) => f.severity === 'failed');
    const metadataStatus = hasMetaFailure
      ? 'failed'
      : matchedModules === sortedModules.length && sortedFindings.length === 0
        ? 'passed'
        : 'incomplete';
    const allBuiltPassed = builtModules === sortedModules.length &&
      moduleRows.every((r) => r.matched && r.built && r.buildStatus === 'passed');
    const anyBuildFailed = moduleRows.some((r) => r.built && r.buildStatus === 'failed');
    const status = hasMetaFailure || anyBuildFailed
      ? 'failed'
      : allBuiltPassed && metadataStatus === 'passed'
        ? 'passed'
        : 'unverified';

    return Object.freeze({
      planId: plan.id,
      revision: plan.revision,
      planDigest,
      requiredModules: sortedModules.length,
      matchedModules,
      missingModules,
      mismatchedModules,
      duplicateModules,
      builtModules,
      metadataStatus,
      status,
      geometry: builtModules === sortedModules.length
        ? (moduleRows.some((r) => r.geometry === 'failed') ? 'failed' : moduleRows.every((r) => r.geometry === 'passed') ? 'passed' : 'unverified')
        : 'unverified',
      grid: builtModules === sortedModules.length
        ? (moduleRows.some((r) => r.grid === 'failed') ? 'failed' : moduleRows.every((r) => r.grid === 'passed') ? 'passed' : 'unverified')
        : 'unverified',
      modules: Object.freeze(moduleRows),
      findings: sortedFindings,
    });
  }

  inspectPlans(specs) {
    if (!Array.isArray(specs) || specs.length === 0) {
      throw new TypeError('Expected nonempty plan list');
    }
    const reports = [];
    const matchedEntryIds = new Set();
    const seenPlanIds = new Set();
    for (let i = 0; i < specs.length; i += 1) {
      const plan = resolvePlan(specs[i]);
      if (seenPlanIds.has(plan.id)) {
        throw new Error(`Duplicate complex ${plan.id}`);
      }
      seenPlanIds.add(plan.id);
      const report = this.inspectPlan(plan);
      for (const m of report.modules) {
        if (m.entryId && m.matched) matchedEntryIds.add(m.entryId);
      }
      reports.push(report);
    }
    const orphanEntries = [];
    for (let i = 0; i < this.#entries.length; i += 1) {
      const rec = this.#entries[i];
      if (!matchedEntryIds.has(rec.id)) {
        orphanEntries.push(Object.freeze({
          entryId: rec.id,
          planId: rec.meta.planId,
          revision: rec.meta.revision,
          moduleId: rec.meta.moduleId,
        }));
      }
    }
    orphanEntries.sort((a, b) => compareCodePoint(a.entryId, b.entryId));
    const duplicates = [];
    for (const [k, ids] of this.#duplicateKeys.entries()) {
      duplicates.push(Object.freeze({ key: JSON.parse(k), entryIds: Object.freeze([...ids].sort(compareCodePoint)) }));
    }
    for (const [id, ids] of this.#duplicateEntryIds.entries()) {
      duplicates.push(Object.freeze({ entryId: id, count: ids.length }));
    }
    return Object.freeze({
      totalEntries: this.#entries.length,
      builtCount: this.#cache.size,
      invalidEntries: Object.freeze([...this.#invalidEntries]),
      duplicates: Object.freeze(duplicates),
      orphanEntries: Object.freeze(orphanEntries),
      plans: Object.freeze(reports),
    });
  }

  buildModule(planOrSpec, moduleId, options = {}) {
    if (this.#disposed) {
      return Object.freeze({ ok: false, status: 'failed', reason: 'disposed', findings: Object.freeze([]) });
    }
    if (!this.#loaded) {
      return Object.freeze({ ok: false, status: 'unverified', reason: 'not_loaded', findings: Object.freeze([]) });
    }
    if (!isPlainRecord(options) || hasDangerousOwnKey(options)) {
      throw new TypeError('Invalid buildModule options');
    }
    const plan = resolvePlan(planOrSpec);
    const planModule = plan.modules.find((m) => m.id === moduleId);
    if (!planModule) {
      const findings = Object.freeze([makeFinding('unknown_plan_module', String(moduleId), 'failed')]);
      return Object.freeze({ ok: false, status: 'failed', reason: 'unknown_plan_module', planId: plan.id, revision: plan.revision, moduleId: String(moduleId), findings });
    }

    const hit = this.getEntry(plan.id, plan.revision, moduleId);
    if (!hit.ok) {
      return Object.freeze({
        ok: false,
        status: statusFromFindings(hit.findings),
        reason: hit.reason,
        planId: plan.id,
        revision: plan.revision,
        moduleId,
        findings: hit.findings,
      });
    }
    const metaFindings = [];
    if (hit.meta.interfaceId !== planModule.interfaceId) {
      metaFindings.push(makeFinding('interface_mismatch', moduleId, 'failed', {
        measured: { expected: planModule.interfaceId, actual: hit.meta.interfaceId },
      }));
    }
    if (!sameSizeMm(hit.meta.sizeM, planModule.sizeM)) {
      metaFindings.push(makeFinding('size_mismatch', moduleId, 'failed', {
        measured: { expectedM: planModule.sizeM, actualM: hit.meta.sizeM },
      }));
    }
    if (metaFindings.length > 0) {
      const sorted = sortFindings(metaFindings);
      return Object.freeze({
        ok: false,
        status: 'failed',
        reason: sorted[0].code,
        planId: plan.id,
        revision: plan.revision,
        moduleId,
        entryId: hit.id,
        findings: sorted,
      });
    }

    const optLods = readOwnData(options, 'lods');
    const optKeepGeometries = readOwnData(options, 'keepGeometries');
    const optKeepGrids = readOwnData(options, 'keepGrids');
    const optForceRebuild = readOwnData(options, 'forceRebuild');
    const optProfile = readOwnData(options, 'profile');
    const optDigest = readOwnData(options, 'digest');
    const optCacheFailed = readOwnData(options, 'cacheFailed');
    if (
      optLods === ACCESSOR || optKeepGeometries === ACCESSOR || optKeepGrids === ACCESSOR ||
      optForceRebuild === ACCESSOR || optProfile === ACCESSOR || optDigest === ACCESSOR ||
      optCacheFailed === ACCESSOR
    ) {
      throw new TypeError('Invalid buildModule accessor option');
    }
    if (optCacheFailed !== undefined && typeof optCacheFailed !== 'boolean') {
      throw new TypeError('Expected boolean cacheFailed option');
    }
    const rawLods = optLods === undefined ? LOD_LEVELS : readDenseArray(optLods, 3);
    if (!rawLods || rawLods.length === 0 || !rawLods.every((l) => l === 0 || l === 1 || l === 2) ||
        new Set(rawLods).size !== rawLods.length) {
      throw new TypeError('Invalid lods list');
    }
    const requestedLods = [...rawLods].sort((a, b) => a - b);
    const keepGeometries = optKeepGeometries !== false;
    const keepGrids = optKeepGrids !== false;
    const forceRebuild = optForceRebuild === true;
    const cacheFailed = optCacheFailed !== false;
    const profile = optProfile ? walkProfile(optProfile) : this.#profile;
    const profileKey = JSON.stringify([profile.radiusM, profile.heightM, profile.maxStepM]);

    const suppliedDigest = optDigest !== undefined ? optDigest : hit.digest;
    const digestValid = suppliedDigest !== null && suppliedDigest !== undefined && isHex64(suppliedDigest);
    const digest = digestValid ? suppliedDigest : null;

    const key = moduleKey(plan.id, plan.revision, moduleId);
    const existing = this.#cache.get(key);
    if (existing && !existing.disposed && !forceRebuild &&
        existing.profileKey === profileKey &&
        (cacheFailed || existing.report.status === 'passed') &&
        JSON.stringify(existing.requestedLods) === JSON.stringify(requestedLods) &&
        existing.report.digest === digest &&
        (!keepGeometries || existing.keptGeometries) &&
        (!keepGrids || existing.keptGrids)) {
      return existing.report;
    }
    if (existing) {
      disposeCachedEntry(existing);
      this.#cache.delete(key);
    }

    const rec = this.#byKey.get(key);
    const findings = [];
    const lodReports = [null, null, null];
    const geometries = [null, null, null];
    const grids = [null, null, null];
    const dynamics = [undefined, undefined, undefined];

    try {
      for (let i = 0; i < requestedLods.length; i += 1) {
        const lod = requestedLods[i];
        const built = buildSingleLod(rec, planModule, lod, profile, keepGeometries, keepGrids);
        if (built.geometry) this.#trackGeometry(built.geometry);
        lodReports[lod] = built.report;
        geometries[lod] = built.geometry;
        grids[lod] = built.gridSnapshot;
        dynamics[lod] = built.dynamic;
        findings.push(...built.findings);
      }

      for (const lod of LOD_LEVELS) {
        if (!lodReports[lod]) {
          findings.push(makeFinding('missing_lod', moduleId, 'unverified', { lod }));
        }
      }

      const base = lodReports[0];
      if (base && base.built) {
        for (const lod of [1, 2]) {
          const cur = lodReports[lod];
          if (!cur || !cur.built) continue;
          if (base.channel && cur.channel && base.channel !== cur.channel) {
            findings.push(makeFinding('lod_channel_mismatch', moduleId, 'failed', {
              lod,
              measured: { lod, comparedTo: 0, expected: base.channel, actual: cur.channel },
            }));
          }
          if (base.walkability && cur.walkability) {
            compareSemantics(base.walkability.semantic, cur.walkability.semantic, lod, moduleId, findings);
          }
        }
      }

      if (optDigest !== undefined && !digestValid) {
        findings.push(makeFinding('invalid_digest', moduleId, 'failed'));
      }
    } catch (error) {
      for (let i = 0; i < geometries.length; i += 1) {
        if (geometries[i]) geometries[i].dispose();
        geometries[i] = null;
      }
      grids.length = 0;
      throw error;
    }

    const sortedFindings = sortFindings(findings);
    const geomFindings = sortedFindings.filter((f) => !NON_GEOMETRY_FINDING_CODES.has(f.code));
    const gridFindings = sortedFindings.filter((f) => GRID_FINDING_CODES.has(f.code));
    const status = statusFromFindings(sortedFindings);
    const willCache = cacheFailed || status === 'passed';
    const report = Object.freeze({
      ok: status === 'passed',
      status,
      reason: sortedFindings.length > 0 ? sortedFindings[0].code : null,
      cached: willCache,
      planId: plan.id,
      revision: plan.revision,
      moduleId,
      interfaceId: planModule.interfaceId,
      sizeM: planModule.sizeM,
      entryId: hit.id,
      digest,
      channel: lodReports[0]?.channel ?? null,
      geometryStatus: statusFromFindings(geomFindings),
      gridStatus: statusFromFindings(gridFindings),
      lods: Object.freeze(lodReports),
      findings: sortedFindings,
    });

    if (!willCache) {
      for (let i = 0; i < geometries.length; i += 1) {
        if (geometries[i]) geometries[i].dispose();
        geometries[i] = null;
      }
      grids.length = 0;
      return report;
    }

    while (this.#cache.size >= this.#maxCachedModules) {
      const oldestKey = this.#cache.keys().next().value;
      const oldest = this.#cache.get(oldestKey);
      disposeCachedEntry(oldest);
      this.#cache.delete(oldestKey);
    }
    this.#cache.set(key, {
      key,
      report,
      profileKey,
      requestedLods,
      keptGeometries: keepGeometries,
      keptGrids: keepGrids,
      geometries,
      grids,
      dynamics,
      disposed: false,
    });
    return report;
  }

  getGeometry(planId, revision, moduleId, lod) {
    const cached = this.#cache.get(moduleKey(planId, revision, moduleId));
    if (!cached || cached.disposed || ![0, 1, 2].includes(lod)) return null;
    return cached.geometries[lod] ?? null;
  }

  toRenderLibrary(planOrSpec, options = {}) {
    const plan = resolvePlan(planOrSpec);
    const requireDigest = options.requireDigest !== false;
    const requireVerified = options.requireVerified === true;
    const library = new Map();
    const missing = [];
    const rejected = [];
    const findings = [];

    if (this.#disposed || !this.#loaded) {
      const code = this.#disposed ? 'disposed' : 'not_loaded';
      return Object.freeze({
        ok: false,
        library,
        missing: Object.freeze(plan.modules.map((m) => m.id).sort(compareCodePoint)),
        rejected: Object.freeze([]),
        findings: Object.freeze([makeFinding(code, plan.id, 'unverified')]),
      });
    }

    const sorted = [...plan.modules].sort((a, b) => compareCodePoint(a.id, b.id));
    for (let i = 0; i < sorted.length; i += 1) {
      const m = sorted[i];
      const key = moduleKey(plan.id, plan.revision, m.id);
      const cached = this.#cache.get(key);
      if (!cached || cached.disposed) {
        missing.push(m.id);
        findings.push(makeFinding('module_not_built', m.id, 'unverified'));
        continue;
      }
      const rep = cached.report;
      if (requireVerified && rep.status !== 'passed') {
        rejected.push(m.id);
        findings.push(makeFinding('module_unverified', m.id, rep.status === 'failed' ? 'failed' : 'unverified', {
          detail: rep.reason,
        }));
        continue;
      }
      if (requireDigest && !isHex64(rep.digest)) {
        rejected.push(m.id);
        findings.push(makeFinding('missing_source_digest', m.id, 'unverified'));
        continue;
      }
      const levels = [];
      let levelsOk = true;
      for (const lod of LOD_LEVELS) {
        const geo = cached.geometries[lod];
        const lodRep = rep.lods[lod];
        if (!geo || !geo.attributes?.position?.count || !lodRep?.channel) {
          levelsOk = false;
          findings.push(makeFinding('incomplete_render_lod', m.id, 'unverified', { lod }));
          break;
        }
        const entry = {
          geometry: geo,
          channel: lodRep.channel,
          ...(rep.digest ? { digest: rep.digest } : {}),
          ...(cached.dynamics[lod] ? { dynamic: [...cached.dynamics[lod]] } : {}),
        };
        levels.push(Object.freeze(entry));
      }
      if (!levelsOk) {
        rejected.push(m.id);
        continue;
      }
      library.set(m.id, Object.freeze(levels));
    }

    const sortedFindings = sortFindings(findings);
    return Object.freeze({
      ok: missing.length === 0 && rejected.length === 0 && library.size === sorted.length,
      library,
      missing: Object.freeze(missing),
      rejected: Object.freeze(rejected),
      findings: sortedFindings,
    });
  }

  measureAddress(options = {}) {
    if (!isPlainRecord(options) || hasDangerousOwnKey(options)) {
      throw new TypeError('Invalid measureAddress options');
    }
    if (this.#disposed || !this.#loaded) {
      const reason = this.#disposed ? 'disposed' : 'not_loaded';
      return Object.freeze({ ok: false, status: 'unverified', reason, findings: Object.freeze([makeFinding(reason, 'address', 'unverified')]) });
    }
    let site = options.site;
    if (!site) {
      const plan = resolvePlan(options.plan);
      const created = createComplexSite({
        plan,
        siteId: options.siteId ?? 'measure',
        seed: options.seed ?? 1,
        transform: options.transform ?? { at: [0, 0, 0], turn: 0 },
        sample: options.sample,
        protectedAreas: options.protectedAreas ?? [],
      });
      if (!created.ok) {
        return Object.freeze({
          ok: false,
          status: 'failed',
          reason: created.reason,
          siteSurvey: created.survey ?? null,
          findings: Object.freeze([makeFinding(created.reason, options.siteId ?? plan.id, 'failed')]),
        });
      }
      site = created.site;
    }

    const profile = options.profile ? walkProfile(options.profile) : this.#profile;
    const lods = options.lods ?? LOD_LEVELS;
    const sample = typeof options.sample === 'function' ? options.sample : null;
    const spatialEvidence = options.spatialEvidence ?? null;
    const domainId = options.domainId ?? 0;
    const floorId = options.floorId ?? 0;
    const ignoreOwnerIds = options.ignoreOwnerIds;
    const ignoreColliderIds = options.ignoreColliderIds;

    const rawAddresses = [{ group: options.group, index: options.index, pin: options.pin }];
    if (Array.isArray(options.neighbors)) {
      for (const n of options.neighbors) rawAddresses.push(n);
    }

    const beforeSnapshot = options.site ? site.snapshot() : null;
    try {
    const findings = [];
    const cells = [];
    const seenCellIds = new Set();
    for (let i = 0; i < rawAddresses.length; i += 1) {
      const addr = rawAddresses[i];
      let cell = site.get(addr.group, addr.index);
      if (addr.pin !== undefined && cell.module !== addr.pin) {
        const prevChange = site.snapshot().changes.find((c) =>
          c.group === addr.group && c.index[0] === addr.index[0] && c.index[1] === addr.index[1] && c.index[2] === addr.index[2]
        );
        const applied = site.apply({ group: addr.group, index: addr.index, pin: addr.pin, revision: (prevChange?.revision ?? 0) + 1 });
        if (!applied.ok) {
          findings.push(makeFinding('invalid_pin', cell.id, 'failed', { detail: applied.reason }));
        } else {
          cell = site.get(addr.group, addr.index);
        }
      }
      if (!seenCellIds.has(cell.id)) {
        seenCellIds.add(cell.id);
        cells.push(cell);
      }
    }

    const keepGeometries = options.keepGeometries !== false;
    const moduleReports = new Map();
    for (let i = 0; i < cells.length; i += 1) {
      const modId = cells[i].module;
      if (!moduleReports.has(modId)) {
        const rep = this.buildModule(site.plan, modId, { lods, profile, keepGeometries, keepGrids: true });
        moduleReports.set(modId, rep);
        for (const f of rep.findings) {
          findings.push(makeFinding(f.code, `${cells[i].id}:${modId}`, f.severity, {
            lod: f.lod,
            detail: f.detail,
            measured: f.measured,
          }));
        }
      }
    }

    const cellInfos = [];
    const spatialChecks = [];
    let spatialRevision = null;
    const streetSet = new Set(site.streets);

    for (let i = 0; i < cells.length; i += 1) {
      const cell = cells[i];
      const wCell = site.worldCell(cell);
      const turn = normalizeTurn(wCell.yaw);
      const invTurn = (4 - turn) % 4;
      const planMod = site.plan.modules.find((m) => m.id === cell.module);
      const cached = this.#cache.get(moduleKey(site.plan.id, site.plan.revision, cell.module));
      const snap0 = cached && !cached.disposed ? cached.grids[0] : null;
      const rec = this.#byKey.get(moduleKey(site.plan.id, site.plan.revision, cell.module));
      const portals = rec ? rec.meta.portals : Object.freeze([]);
      const isStreetCell = streetSet.has(endpointKey(cell.id, 'street'));
      const namedPortals = assignRoomPortNames(portals, isStreetCell);

      const placement = parsePlacementTransform({
        position: wCell.position,
        yaw: wCell.yaw,
        scale: 1,
        domainId,
        floorId,
        ...(ignoreOwnerIds !== undefined ? { ignoreOwnerIds } : {}),
        ...(ignoreColliderIds !== undefined ? { ignoreColliderIds } : {}),
      });
      if (!placement.present || !placement.valid) {
        findings.push(makeFinding('invalid_placement_transform', cell.id, 'failed', {
          detail: placement.reason,
        }));
      } else if (spatialEvidence) {
        if (typeof spatialEvidence.createSweepProbe !== 'function') {
          findings.push(makeFinding('invalid_spatial_evidence', cell.id, 'failed'));
        } else {
          const probeEntry = spatialEvidence.createSweepProbe(placement);
          if (!probeEntry) {
            findings.push(makeFinding('missing_spatial_probe', cell.id, 'unverified'));
          } else {
            if (spatialRevision === null) spatialRevision = probeEntry.revision;
            else if (spatialRevision !== probeEntry.revision) {
              findings.push(makeFinding('spatial_revision_changed', cell.id, 'unverified'));
            }
            for (const np of namedPortals) {
              if (FACE_SPECS[np.portal.face].axis === 1) continue;
              const box = portalSweepBoxLocal(np.portal, planMod.sizeM, profile);
              if (!box) continue;
              const hit = probeEntry.probe({ ...box, id: `${cell.id}:${np.port}` });
              spatialChecks.push(Object.freeze({
                cellId: cell.id,
                port: np.port,
                revision: probeEntry.revision,
                result: hit === false ? 'clear' : hit === true ? 'blocked' : 'unverified',
              }));
              if (hit === true) {
                findings.push(makeFinding('spatial_sweep_blocked', cell.id, 'failed', { detail: np.port }));
              } else if (hit === null) {
                findings.push(makeFinding('spatial_sweep_unverified', cell.id, 'unverified', { detail: np.port }));
              }
            }
            if (typeof spatialEvidence.getRevision === 'function' &&
                spatialEvidence.getRevision() !== probeEntry.revision) {
              findings.push(makeFinding('spatial_revision_changed', cell.id, 'unverified'));
            }
          }
        }
      }

      cellInfos.push({ cell, wCell, turn, invTurn, snap0, portals, namedPortals, isStreetCell, bounds: cellBounds(wCell) });
    }

    const pairs = site.boundaries(cells);
    const infoById = new Map(cellInfos.map((ci) => [ci.cell.id, ci]));
    const seamSurfaces = new Map();
    const interiors = [];
    const portalProofInputs = [];
    const derivedTargets = [];

    for (let i = 0; i < cellInfos.length; i += 1) {
      const info = cellInfos[i];
      const { cell, wCell, turn, invTurn, snap0, namedPortals, isStreetCell } = info;
      if (!snap0) {
        findings.push(makeFinding('missing_grid', cell.id, 'unverified', { lod: 0, detail: cell.module }));
        continue;
      }
      const vs = snap0.voxelSizeMeters;
      const baseBox = worldGridBox(wCell, snap0, turn);
      const padMin = [0, 0, 0];
      const padMax = [0, 0, 0];

      const adjacentInfos = [];
      for (const pair of pairs) {
        if (pair.a !== cell.id && pair.b !== cell.id) continue;
        const otherId = pair.a === cell.id ? pair.b : pair.a;
        const other = infoById.get(otherId);
        if (!other || !other.snap0) continue;
        if (Math.abs(other.snap0.voxelSizeMeters - vs) > EPS) {
          findings.push(makeFinding('seam_voxel_size_mismatch', cell.id, 'unverified', {
            detail: otherId,
            measured: { self: vs, other: other.snap0.voxelSizeMeters },
          }));
          continue;
        }
        const gutterM = (Math.ceil(profile.radiusM / vs) + 2) * vs;
        const sign = pair.a === cell.id ? 1 : -1;
        if (sign > 0) padMax[pair.axis] = Math.max(padMax[pair.axis], gutterM);
        else padMin[pair.axis] = Math.max(padMin[pair.axis], gutterM);
        adjacentInfos.push(other);
      }

      const streetFaces = new Set();
      if (isStreetCell) {
        if (!sample) {
          findings.push(makeFinding('missing_street_terrain', cell.id, 'unverified'));
        } else {
          const gutterM = Math.ceil((2 * profile.radiusM + 0.8) / vs) * vs;
          padMin[1] = Math.max(padMin[1], vs);
          for (const np of namedPortals) {
            if (np.port !== 'street') continue;
            const wFace = rotateFace(np.portal.face, turn);
            const spec = FACE_SPECS[wFace];
            if (spec && spec.axis !== 1) {
              streetFaces.add(wFace);
              if (spec.sign > 0) padMax[spec.axis] = Math.max(padMax[spec.axis], gutterM);
              else padMin[spec.axis] = Math.max(padMin[spec.axis], gutterM);
            }
          }
        }
      }

      const origin = [
        baseBox.minM[0] - padMin[0],
        baseBox.minM[1] - padMin[1],
        baseBox.minM[2] - padMin[2],
      ];
      const dimX = Math.round((baseBox.maxM[0] + padMax[0] - origin[0]) / vs);
      const dimY = Math.round((baseBox.maxM[1] + padMax[1] - origin[1]) / vs);
      const dimZ = Math.round((baseBox.maxM[2] + padMax[2] - origin[2]) / vs);

      const grid = {
        origin,
        dimX,
        dimY,
        dimZ,
        cellM: vs,
        solid(wx, wy, wz) {
          const wp = [origin[0] + (wx + 0.5) * vs, origin[1] + (wy + 0.5) * vs, origin[2] + (wz + 0.5) * vs];
          const selfVal = sampleLocalFromWorld(wp, wCell, snap0, invTurn);
          if (selfVal !== undefined) return selfVal;
          for (let k = 0; k < adjacentInfos.length; k += 1) {
            const adj = adjacentInfos[k];
            const adjVal = sampleLocalFromWorld(wp, adj.wCell, adj.snap0, adj.invTurn);
            if (adjVal !== undefined) return adjVal;
          }
          if (padMin[1] > 0 && wp[1] < baseBox.minM[1]) {
            const inFootprint = wp[0] >= baseBox.minM[0] && wp[0] <= baseBox.maxM[0] &&
              wp[2] >= baseBox.minM[2] && wp[2] <= baseBox.maxM[2];
            if (inFootprint) return 1;
          }
          if (sample && streetFaces.size > 0) {
            let inCollar = false;
            for (const f of streetFaces) {
              const s = FACE_SPECS[f];
              const beyond = s.sign > 0 ? wp[s.axis] >= baseBox.maxM[s.axis] : wp[s.axis] <= baseBox.minM[s.axis];
              const tanAxis = s.axis === 0 ? 2 : 0;
              if (beyond && wp[tanAxis] >= baseBox.minM[tanAxis] && wp[tanAxis] <= baseBox.maxM[tanAxis]) {
                inCollar = true;
                break;
              }
            }
            if (inCollar) {
              const ground = sample(wp[0], wp[2]);
              if (!ground || !Number.isFinite(ground.heightM) ||
                  !(ground.waterY === null || Number.isFinite(ground.waterY)) ||
                  typeof ground.material !== 'string' || !ground.material.trim()) {
                return null;
              }
              if (ground.waterY !== null && ground.waterY > ground.heightM) return 1;
              return wp[1] <= ground.heightM ? 1 : 0;
            }
          }
          return 0;
        },
      };

      const ws = walkSurface(grid, profile);
      if (ws.status === 'unverified') {
        findings.push(makeFinding('unknown_cell', cell.id, 'unverified'));
        continue;
      }
      seamSurfaces.set(cell.id, { ws, grid, vs });
    }

    const usedSeamAnchors = new Map();
    for (const pair of pairs) {
      if (pair.axis === 1) continue;
      const infoA = infoById.get(pair.a);
      const infoB = infoById.get(pair.b);
      const surfA = seamSurfaces.get(pair.a);
      const surfB = seamSurfaces.get(pair.b);
      if (!infoA || !infoB || !surfA || !surfB || Math.abs(surfA.vs - surfB.vs) > EPS) continue;
      const faceA = pair.axis === 0 ? '+X' : '+Z';
      const faceB = pair.axis === 0 ? '-X' : '-Z';
      const tanAxis = pair.axis === 0 ? 2 : 0;
      // BoundaryPairs orders pair.spanM by `[0, 1, 2].filter(k => k !== pair.axis)`:
      // axis 0 (+X/-X) -> spanM = [Y, Z]; axis 2 (+Z/-Z) -> spanM = [X, Y].
      const spanU = pair.axis === 0 ? pair.spanM[1] : pair.spanM[0];
      const spanV = pair.axis === 0 ? pair.spanM[0] : pair.spanM[1];

      const portsA = infoA.namedPortals.filter((np) => rotateFace(np.portal.face, infoA.turn) === faceA);
      const portsB = infoB.namedPortals.filter((np) => rotateFace(np.portal.face, infoB.turn) === faceB);
      for (const npA of portsA) {
        const wCenterA = sitePoint({ at: infoA.wCell.position, turn: infoA.turn }, npA.portal.centerM);
        const loA = wCenterA[tanAxis] - npA.portal.widthM * 0.5;
        const hiA = wCenterA[tanAxis] + npA.portal.widthM * 0.5;
        const vLoA = wCenterA[1] - npA.portal.heightM * 0.5;
        const vHiA = wCenterA[1] + npA.portal.heightM * 0.5;
        for (const npB of portsB) {
          const wCenterB = sitePoint({ at: infoB.wCell.position, turn: infoB.turn }, npB.portal.centerM);
          const loB = wCenterB[tanAxis] - npB.portal.widthM * 0.5;
          const hiB = wCenterB[tanAxis] + npB.portal.widthM * 0.5;
          const lo = Math.max(loA, loB, spanU[0]);
          const hi = Math.min(hiA, hiB, spanU[1]);
          if (hi - lo < 2 * profile.radiusM - EPS) continue;
          const vLoB = wCenterB[1] - npB.portal.heightM * 0.5;
          const vHiB = wCenterB[1] + npB.portal.heightM * 0.5;
          const vLo = Math.max(vLoA, vLoB, spanV[0]);
          const vHi = Math.min(vHiA, vHiB, spanV[1]);
          if (vHi - vLo <= EPS) continue;
          const midU = (lo + hi) * 0.5;
          const halfW = (hi - lo) * 0.5;
          const vWindow = [vLo, vHi];
          const stA = findSeamStance(surfA.ws, pair, 1, midU, halfW, surfA.vs, spanV, vWindow);
          const stB = findSeamStance(surfB.ws, pair, -1, midU, halfW, surfB.vs, spanV, vWindow);
          if (!stA || !stB) {
            findings.push(makeFinding('missing_portal_sample', pair.a, 'unverified', {
              detail: `${npA.port}<->${npB.port}`,
            }));
            continue;
          }
          const footA = [0, stA.at[1], 0];
          footA[pair.axis] = pair.atM;
          footA[tanAxis] = wCenterA[tanAxis];
          const footB = [0, stB.at[1], 0];
          footB[pair.axis] = pair.atM;
          footB[tanAxis] = wCenterB[tanAxis];
          const keyA = endpointKey(pair.a, npA.port);
          const keyB = endpointKey(pair.b, npB.port);
          if (usedSeamAnchors.has(keyA) || usedSeamAnchors.has(keyB)) continue;
          usedSeamAnchors.set(keyA, stA.at);
          usedSeamAnchors.set(keyB, stB.at);
          portalProofInputs.push({
            left: {
              cellId: pair.a,
              port: npA.port,
              at: footA,
              normal: [...FACE_SPECS[faceA].normal],
              widthM: npA.portal.widthM,
              clearHeightM: npA.portal.heightM,
              open: true,
              walkCells: [[...stA.at]],
            },
            right: {
              cellId: pair.b,
              port: npB.port,
              at: footB,
              normal: [...FACE_SPECS[faceB].normal],
              widthM: npB.portal.widthM,
              clearHeightM: npB.portal.heightM,
              open: true,
              walkCells: [[...stB.at]],
            },
          });
        }
      }
    }

    for (let i = 0; i < cellInfos.length; i += 1) {
      const info = cellInfos[i];
      const surfEntry = seamSurfaces.get(info.cell.id);
      if (!surfEntry) continue;
      const { ws, grid, vs } = surfEntry;
      const modRep = moduleReports.get(info.cell.module);
      const lod0Rep = modRep?.lods?.[0];
      const ports = [];
      for (const np of info.namedPortals) {
        const epKey = endpointKey(info.cell.id, np.port);
        if (usedSeamAnchors.has(epKey)) {
          ports.push({ port: np.port, at: [...usedSeamAnchors.get(epKey)] });
          continue;
        }
        if (np.port === 'street') {
          if (sample) {
            const wFace = rotateFace(np.portal.face, info.turn);
            const spec = FACE_SPECS[wFace];
            const wCenter = sitePoint({ at: info.wCell.position, turn: info.turn }, np.portal.centerM);
            const offset = profile.radiusM + 0.35;
            const ground = sample(wCenter[0] + spec.normal[0] * offset, wCenter[2] + spec.normal[2] * offset);
            if (ground && Number.isFinite(ground.heightM)) {
              const snappedY = Math.round(ground.heightM / vs) * vs;
              const at = [
                wCenter[0] + spec.normal[0] * offset,
                snappedY,
                wCenter[2] + spec.normal[2] * offset,
              ];
              const node = ws.locate(ws.toCell(at));
              if (node >= 0) {
                ports.push({ port: 'street', at: [...ws.at(node)] });
              } else {
                findings.push(makeFinding('invalid_street_stance', info.cell.id, 'failed', { detail: np.portal.key }));
              }
            }
          }
          continue;
        }
        const localPr = lod0Rep?.portals?.find((p) => p.key === np.portal.key);
        if (localPr && localPr.anchorAt) {
          const wAt = sitePoint({ at: info.wCell.position, turn: info.turn }, localPr.anchorAt);
          const node = ws.locate(ws.toCell(wAt));
          if (node >= 0) {
            ports.push({ port: np.port, at: [...ws.at(node)] });
            if (np.port !== 'street') derivedTargets.push(epKey);
          }
        }
      }
      if (ports.length > 0) {
        interiors.push({ cellId: info.cell.id, grid, ports });
      }
    }

    const targets = Array.isArray(options.targets) ? [...options.targets] : [...new Set(derivedTargets)].sort(compareCodePoint);
    let travel = null;
    if (interiors.length > 0) {
      travel = site.travel({
        cells,
        interiors,
        portals: portalProofInputs,
        targets,
        closed: options.closed ?? [],
        profile,
      });
      if (travel.status !== 'passed') {
        const sev = travel.status === 'failed' ? 'failed' : 'unverified';
        for (const f of travel.findings) {
          findings.push(makeFinding(f.code, f.subjectId ?? site.siteId, sev, {
            ...(f.measured ? { measured: f.measured } : {}),
          }));
        }
      }
    } else {
      findings.push(makeFinding('missing_interiors', site.siteId, 'unverified'));
    }

    if (site.survey.status !== 'passed') {
      findings.push(makeFinding('site_survey_' + site.survey.status, site.siteId, site.survey.status === 'failed' ? 'failed' : 'unverified'));
    }

    const spatial = spatialEvidence
      ? Object.freeze({
          status: spatialChecks.some((c) => c.result === 'blocked')
            ? 'failed'
            : spatialChecks.length === 0 || spatialChecks.some((c) => c.result === 'unverified') ||
                findings.some((f) => f.code === 'missing_spatial_probe' || f.code === 'spatial_revision_changed')
              ? 'unverified'
              : 'passed',
          revision: spatialRevision,
          checks: Object.freeze(spatialChecks),
        })
      : Object.freeze({ status: 'unverified', reason: 'missing_spatial_evidence', revision: null, checks: Object.freeze([]) });

    const sortedFindings = sortFindings(findings);
    const status = statusFromFindings(sortedFindings);
    return Object.freeze({
      ok: status === 'passed',
      status,
      reason: sortedFindings.length > 0 ? sortedFindings[0].code : null,
      planId: site.plan.id,
      revision: site.plan.revision,
      siteId: site.siteId,
      cells: Object.freeze(cells.map((c) => c.id)),
      modules: Object.freeze(Object.fromEntries([...moduleReports.entries()].sort((a, b) => compareCodePoint(a[0], b[0])))),
      travel,
      siteSurvey: site.survey,
      spatial,
      findings: sortedFindings,
    });
    } finally {
      if (beforeSnapshot) site.restore(beforeSnapshot);
    }
  }

  releaseModule(planId, revision, moduleId) {
    const key = moduleKey(planId, revision, moduleId);
    const cached = this.#cache.get(key);
    if (!cached) return false;
    disposeCachedEntry(cached);
    this.#cache.delete(key);
    return true;
  }

  dispose() {
    if (this.#disposed) return;
    this.#disposed = true;
    for (const cached of this.#cache.values()) {
      disposeCachedEntry(cached);
    }
    this.#cache.clear();
    this.#entries = [];
    this.#byEntryId.clear();
    this.#byKey.clear();
    this.#duplicateKeys.clear();
    this.#duplicateEntryIds.clear();
    this.#invalidEntries = [];
    this.#loaded = false;
  }
}

/**
 * Evaluates a complex plan and its modules through `WorldCompatibility.reviewSeed`
 * with `supported.requireVerified: true`, per-module hex digests, and independent reviewers.
 * Never fabricates reviewers, digests, generator versions, or passed statuses.
 */
export function reviewComplexCompatibility(input) {
  if (!isPlainRecord(input) || hasDangerousOwnKey(input)) {
    return Object.freeze({
      ok: false,
      enabled: Object.freeze([]),
      disabled: Object.freeze([]),
      gaps: Object.freeze([]),
      reason: 'invalid_input',
      seedReview: null,
    });
  }
  const mode = input.mode ?? 'restore';
  let plan;
  try {
    plan = resolvePlan(input.plan);
  } catch {
    return Object.freeze({
      ok: false,
      enabled: Object.freeze([]),
      disabled: Object.freeze([]),
      gaps: Object.freeze([]),
      reason: 'invalid_plan',
      seedReview: null,
    });
  }
  const planDigest = computeCanonicalStateHash(plan);
  const siteId = typeof input.siteId === 'string' && input.siteId.trim() ? input.siteId.trim() : null;
  const planCap = planCapabilityId(plan.id);
  const extraGaps = [];

  const worldCopy = copyPlainWorld(input.world);
  if (!worldCopy.ok) {
    return Object.freeze({
      ok: false,
      mode,
      planId: plan.id,
      revision: plan.revision,
      planDigest,
      enabled: Object.freeze([]),
      disabled: Object.freeze([]),
      gaps: Object.freeze([Object.freeze({ module: 'world', path: Object.freeze(['world']), reason: worldCopy.reason, blocking: true })]),
      reason: worldCopy.reason,
      seedReview: null,
    });
  }
  const worldPayload = worldCopy.value;
  if (hasOwn(worldPayload, 'layoutVersion') && worldPayload.layoutVersion !== plan.revision) {
    worldPayload.worldDescriptor = { layoutVersion: plan.revision };
  } else {
    worldPayload.layoutVersion = plan.revision;
  }

  const rawSupported = input.supported;
  const supportedPayload = { requireVerified: true, reviews: {} };
  const callerReviews = {};
  if (rawSupported !== undefined) {
    if (!isPlainRecord(rawSupported) || hasDangerousOwnKey(rawSupported)) {
      return Object.freeze({
        ok: false,
        mode,
        planId: plan.id,
        revision: plan.revision,
        planDigest,
        enabled: Object.freeze([]),
        disabled: Object.freeze([]),
        gaps: Object.freeze([Object.freeze({ module: planCap, path: Object.freeze([planCap]), reason: 'invalid_supported', blocking: true })]),
        reason: 'invalid_supported',
        seedReview: null,
      });
    }
    for (const k of SUPPORTED_FORWARD_KEYS) {
      if (!hasOwn(rawSupported, k)) continue;
      const val = readOwnData(rawSupported, k);
      if (val === ACCESSOR) {
        return Object.freeze({
          ok: false,
          mode,
          planId: plan.id,
          revision: plan.revision,
          planDigest,
          enabled: Object.freeze([]),
          disabled: Object.freeze([]),
          gaps: Object.freeze([Object.freeze({ module: planCap, path: Object.freeze([planCap]), reason: 'invalid_supported', blocking: true })]),
          reason: 'invalid_supported',
          seedReview: null,
        });
      }
      if (val !== undefined) supportedPayload[k] = val;
    }
    const rawRevMap = readOwnData(rawSupported, 'reviews');
    if (rawRevMap === ACCESSOR || (rawRevMap !== undefined && (!isPlainRecord(rawRevMap) || hasDangerousOwnKey(rawRevMap)))) {
      return Object.freeze({
        ok: false,
        mode,
        planId: plan.id,
        revision: plan.revision,
        planDigest,
        enabled: Object.freeze([]),
        disabled: Object.freeze([]),
        gaps: Object.freeze([Object.freeze({ module: planCap, path: Object.freeze([planCap]), reason: 'invalid_supported', blocking: true })]),
        reason: 'invalid_supported',
        seedReview: null,
      });
    }
    if (rawRevMap) {
      for (const id of Object.keys(rawRevMap).sort(compareCodePoint)) {
        const rec = readReviewRecord(readOwnData(rawRevMap, id));
        if (rec) callerReviews[id] = rec;
      }
    }
  }

  const rawReview = input.review;
  let reviewRecord = isPlainRecord(rawReview) && !hasDangerousOwnKey(rawReview) ? rawReview : null;
  if (rawReview !== undefined && rawReview !== null && !reviewRecord) {
    extraGaps.push(Object.freeze({
      module: planCap,
      path: Object.freeze([planCap]),
      reason: 'invalid_review',
      blocking: true,
    }));
  } else if (reviewRecord) {
    const reviewKeys = [
      'planId', 'revision', 'planDigest', 'siteId', 'digests',
      'findings', 'status', 'reviewDigest', 'reviewer', 'author', 'selfReported',
    ];
    if (reviewKeys.some((k) => readOwnData(reviewRecord, k) === ACCESSOR)) {
      reviewRecord = null;
      extraGaps.push(Object.freeze({
        module: planCap,
        path: Object.freeze([planCap]),
        reason: 'invalid_review',
        blocking: true,
        detail: 'accessor_property',
      }));
    }
  }
  const reviewPlanMatches = Boolean(
    reviewRecord &&
    readOwnData(reviewRecord, 'planId') === plan.id &&
    readOwnData(reviewRecord, 'revision') === plan.revision &&
    readOwnData(reviewRecord, 'planDigest') === planDigest &&
    (!siteId || readOwnData(reviewRecord, 'siteId') === siteId)
  );
  if (reviewRecord && !reviewPlanMatches) {
    extraGaps.push(Object.freeze({
      module: planCap,
      path: Object.freeze([planCap]),
      reason: 'conflict',
      blocking: true,
      detail: 'review_plan_or_site_mismatch',
    }));
  }

  const protoLib = input.prototypeLibrary instanceof PrototypeLibrary ? input.prototypeLibrary : null;
  const mapLib = input.library instanceof Map ? input.library : null;
  const measurements = input.measurements instanceof Map
    ? input.measurements
    : isPlainRecord(input.measurements)
      ? new Map(Object.entries(input.measurements))
      : null;

  let inspection = null;
  if (protoLib) {
    if (protoLib.disposed || !protoLib.loaded) {
      extraGaps.push(Object.freeze({
        module: planCap,
        path: Object.freeze([planCap]),
        reason: protoLib.disposed ? 'disposed' : 'not_loaded',
        blocking: true,
      }));
    } else {
      inspection = protoLib.inspectPlan(plan);
    }
  }
  const inspectedByMod = inspection ? new Map(inspection.modules.map((r) => [r.moduleId, r])) : null;

  const sortedModules = [...plan.modules].sort((a, b) => compareCodePoint(a.id, b.id));
  const requirements = [];
  const available = [];
  const reviewDigests = reviewRecord ? readOwnData(reviewRecord, 'digests') : null;
  const reviewFindings = reviewRecord ? readOwnData(reviewRecord, 'findings') : null;
  const reviewStatus = reviewRecord ? normalizeReviewStatus(readOwnData(reviewRecord, 'status')) : null;
  const reviewDigest = reviewRecord ? readOwnData(reviewRecord, 'reviewDigest') : null;
  const reviewer = reviewRecord ? readOwnData(reviewRecord, 'reviewer') : null;
  const author = reviewRecord ? readOwnData(reviewRecord, 'author') : null;
  const reviewSelfReported = reviewRecord ? readOwnData(reviewRecord, 'selfReported') : undefined;

  let anyLocalBlock = false;
  for (let i = 0; i < sortedModules.length; i += 1) {
    const m = sortedModules[i];
    const modCap = moduleCapabilityId(plan.id, m.id);
    const callerModReview = hasOwn(callerReviews, modCap) ? callerReviews[modCap] : null;
    const modDigests = reviewDigests && isPlainRecord(reviewDigests) ? readOwnData(reviewDigests, m.id) : null;
    const reviewHexDigest = Array.isArray(modDigests) && modDigests.length === 3 &&
      isHex64(modDigests[0]) && modDigests[0] === modDigests[1] && modDigests[1] === modDigests[2]
      ? modDigests[0]
      : undefined;
    const expectedDigest = reviewHexDigest ??
      (callerModReview && isHex64(callerModReview.digest) ? callerModReview.digest : undefined);

    requirements.push({
      id: modCap,
      version: plan.revision,
      optional: false,
      kind: 'content',
      requireVerified: true,
      ...(expectedDigest ? { digest: expectedDigest } : {}),
    });

    const rawMeas = measurements?.get(m.id) ?? (protoLib ? protoLib.getCachedBuild(plan.id, plan.revision, m.id) : null);
    const row = protoLib ? inspectedByMod?.get(m.id) : null;
    let meas = rawMeas;
    let staleMeasurement = false;
    if (rawMeas && typeof rawMeas === 'object') {
      const mPlanId = readOwnData(rawMeas, 'planId');
      const mRevision = readOwnData(rawMeas, 'revision');
      const mModuleId = readOwnData(rawMeas, 'moduleId');
      const mDigest = readOwnData(rawMeas, 'digest');
      const mStatus = readOwnData(rawMeas, 'status');
      if (
        mPlanId === ACCESSOR || mRevision === ACCESSOR || mModuleId === ACCESSOR ||
        mDigest === ACCESSOR || mStatus === ACCESSOR ||
        (mPlanId !== undefined && mPlanId !== plan.id) ||
        (mRevision !== undefined && mRevision !== plan.revision) ||
        (mModuleId !== undefined && mModuleId !== m.id) ||
        (row?.digest && mDigest !== undefined && mDigest !== null && mDigest !== row.digest)
      ) {
        staleMeasurement = true;
        meas = null;
        anyLocalBlock = true;
        extraGaps.push(Object.freeze({
          module: modCap,
          path: Object.freeze([modCap]),
          reason: 'stale_measurement',
          blocking: true,
        }));
      }
    }
    const localFailed = Boolean(meas && meas.status === 'failed');
    const localPassed = Boolean(meas && meas.status === 'passed');

    let present = false;
    let availDigest;
    if (protoLib) {
      if (row && row.matched) {
        present = true;
        const candidate = meas?.digest ?? row.digest;
        if (isHex64(candidate)) availDigest = candidate;
      }
      if (localFailed || !localPassed) anyLocalBlock = true;
    } else if (mapLib) {
      const levels = mapLib.get(m.id);
      if (
        Array.isArray(levels) && levels.length === 3 &&
        [0, 1, 2].every((l) => isHex64(levels[l]?.digest) && levels[l].digest === levels[0].digest &&
          typeof levels[l].channel === 'string' && levels[l].channel.trim().length > 0 &&
          (levels[l].geometry?.attributes?.position?.count > 0 || levels[l].dynamic === true))
      ) {
        present = true;
        availDigest = levels[0].digest;
      }
      if (localFailed) anyLocalBlock = true;
    }

    if (!present) continue;

    available.push({
      id: modCap,
      version: plan.revision,
      kind: 'content',
      described: true,
      ...(availDigest ? { digest: availDigest } : {}),
      ...(localFailed ? { status: 'failed' } : !localPassed && protoLib ? { status: 'untested' } : {}),
    });

    if (staleMeasurement || localFailed) {
      // Never allow an external review to mask a stale or failing local build/measurement.
      continue;
    }
    if (protoLib && !localPassed) {
      // Unbuilt or unverified prototype (e.g. missing_grid) cannot be promoted by an external receipt.
      continue;
    }
    if (callerModReview) {
      supportedPayload.reviews[modCap] = callerModReview;
    } else if (reviewPlanMatches && reviewStatus && expectedDigest) {
      supportedPayload.reviews[modCap] = {
        status: reviewStatus,
        digest: expectedDigest,
        ...(typeof reviewer === 'string' ? { reviewer } : {}),
        ...(typeof author === 'string' ? { author } : {}),
        ...(reviewSelfReported === true ? { selfReported: true } : {}),
        version: plan.revision,
        ...(Array.isArray(reviewFindings) ? { findings: [...reviewFindings] } : {}),
      };
    }
  }

  requirements.push({
    id: planCap,
    version: plan.revision,
    requires: sortedModules.map((m) => moduleCapabilityId(plan.id, m.id)),
    optional: false,
    kind: 'content',
    requireVerified: true,
    digest: planDigest,
  });

  available.push({
    id: planCap,
    version: plan.revision,
    kind: 'content',
    described: true,
    ...(reviewRecord
      ? (isHex64(readOwnData(reviewRecord, 'planDigest')) ? { digest: readOwnData(reviewRecord, 'planDigest') } : {})
      : { digest: planDigest }),
  });

  if (!anyLocalBlock) {
    if (hasOwn(callerReviews, planCap)) {
      supportedPayload.reviews[planCap] = callerReviews[planCap];
    } else if (reviewPlanMatches && reviewStatus) {
      supportedPayload.reviews[planCap] = {
        status: reviewStatus,
        ...(typeof reviewDigest === 'string' ? { digest: reviewDigest } : {}),
        ...(typeof reviewer === 'string' ? { reviewer } : {}),
        ...(typeof author === 'string' ? { author } : {}),
        ...(reviewSelfReported === true ? { selfReported: true } : {}),
        version: plan.revision,
        ...(Array.isArray(reviewFindings) ? { findings: [...reviewFindings] } : {}),
      };
    }
  }

  const seedReview = reviewSeed({
    mode,
    world: worldPayload,
    supported: supportedPayload,
    requirements,
    available,
  });

  const gaps = Object.freeze([...seedReview.gaps, ...extraGaps]);
  const ok = seedReview.ok && extraGaps.every((g) => !g.blocking);
  return Object.freeze({
    ok,
    mode,
    planId: plan.id,
    revision: plan.revision,
    planDigest,
    ...(siteId ? { siteId } : {}),
    enabled: seedReview.enabled,
    disabled: seedReview.disabled,
    gaps,
    ...(ok ? {} : { reason: seedReview.reason ?? extraGaps[0]?.reason ?? 'incompatible' }),
    seedReview,
  });
}
