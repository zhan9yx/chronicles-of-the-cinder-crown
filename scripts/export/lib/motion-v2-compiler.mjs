/**
 * @file scripts/export/lib/motion-v2-compiler.mjs
 * WP-AC08: Unified Motion Library v2 Compiler (Single Source of Truth for JS & Godot).
 *
 * Reads canonical `data/motion_library/*.json` (v1 inputs, read-only) plus
 * `data/motion_library/v2/*.json` (v2 authoritative contracts and optional Wave 2
 * profile extensions), strictly validates cross-engine invariants, normalizes all
 * units to meters / milliseconds / radians / unit local XYZW quaternions, and emits
 * ONE deterministic, SHA-256-sealed `motion_program.v2.json` written identically to
 * `godot/data/motion_library/motion_program.v2.json` and
 * `public/data/motion_library/motion_program.v2.json`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DEG_TO_RAD,
  MOTION_PROGRAM_COMPILER_VERSION,
  MOTION_PROGRAM_CONTRACT_ID,
  MOTION_V2_CANONICAL_UNITS,
  MOTION_V2_DIAGNOSTIC_CODES,
  MOTION_V2_SCHEMA_VERSION,
  MotionCompileError,
  QUADRUPED_TOPOLOGY_IDS,
  ROM_BOUND_TOLERANCE_RAD,
  canonicalJson,
  createMotionDiagnostic,
  eulerXyzToQuaternion,
  formatCanonicalProgramJson,
  roundFixed,
  sha256Hex,
  sortDiagnostics,
  sortKeysDeep,
  validateActivityMappingContract,
  validateJointAliasesContract,
  validateLayerMasksContract,
  validateMotionProgramIntegrity,
  validateRigTopologiesContract,
  validateRomConstraintsContract,
} from './motion-contract.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../..');
export const DEFAULT_MOTION_SOURCE_DIR = path.join(REPO_ROOT, 'data', 'motion_library');
export const DEFAULT_GODOT_PROGRAM_PATH = path.join(
  REPO_ROOT,
  'godot',
  'data',
  'motion_library',
  'motion_program.v2.json'
);
export const DEFAULT_PUBLIC_PROGRAM_PATH = path.join(
  REPO_ROOT,
  'public',
  'data',
  'motion_library',
  'motion_program.v2.json'
);

const REQUIRED_V1_FILES = Object.freeze([
  ['archetypes', 'archetypes_10.json'],
  ['clades', 'clade_dignity_matrix_26.json'],
  ['rom', 'rom_constraints.json'],
  ['templatesV1', 'motion_templates_72.json'],
]);

const REQUIRED_V2_FILES = Object.freeze([
  ['rigTopologies', 'v2/rig_topologies.json'],
  ['jointAliases', 'v2/joint_aliases.json'],
  ['layerMasks', 'v2/layer_masks.json'],
  ['activityMapping', 'v2/activity_mapping.json'],
]);

const OPTIONAL_V2_EXTENSION_FILES = Object.freeze([
  ['speciesProfiles', 'v2/species_profiles.json'],
  ['postureProfiles', 'v2/posture_profiles.json'],
  ['gaitProfiles', 'v2/gait_profiles.json'],
  ['combatSets', 'v2/combat_sets.json'],
  ['templatesV2Doc', 'v2/templates_v2.json'],
]);

const BIPED_LEG_CHANNEL_SET = new Set([
  'leg_L',
  'leg_R',
  'knee_L',
  'knee_R',
  'foot_L',
  'foot_R',
  'leg_L_upper',
  'leg_R_upper',
  'leg_L_lower',
  'leg_R_lower',
  'thigh.L',
  'thigh.R',
  'shin.L',
  'shin.R',
  'foot.L',
  'foot.R',
]);

const BIPED_ARM_CHANNEL_SET = new Set([
  'arm_L',
  'arm_R',
  'forearm_L',
  'forearm_R',
  'upperArm.L',
  'upperArm.R',
  'forearm.L',
  'forearm.R',
  'shoulder.L',
  'shoulder.R',
  'hand.L',
  'hand.R',
]);

const ROTATION_PROPS = new Set(['rx', 'ry', 'rz']);
const TRANSLATION_PROPS = new Set(['tx', 'ty', 'tz']);
const SCALE_PROPS = new Set(['sx', 'sy', 'sz']);
const ALL_TRACK_PROPS = new Set(['rx', 'ry', 'rz', 'tx', 'ty', 'tz', 'sx', 'sy', 'sz']);
const QUADRUPED_SET = new Set(QUADRUPED_TOPOLOGY_IDS);

function readJsonWithDigest(absPath) {
  const raw = fs.readFileSync(absPath, 'utf8');
  return {
    data: JSON.parse(raw),
    sha256: sha256Hex(raw),
  };
}

/**
 * Loads all canonical v1 and v2 motion source files plus any present optional v2 extensions.
 */
export function loadMotionSourceBundle(sourceDir = DEFAULT_MOTION_SOURCE_DIR) {
  const root = path.resolve(sourceDir);
  const inputDigests = {};
  const loaded = {
    optionalProfiles: {},
    v2Templates: [],
    optionalV2ExtensionsLoaded: [],
  };

  for (const [key, rel] of [...REQUIRED_V1_FILES, ...REQUIRED_V2_FILES]) {
    const abs = path.join(root, rel);
    if (!fs.existsSync(abs)) {
      throw new MotionCompileError(`Missing required canonical motion input '${rel}'`, {
        errors: [
          createMotionDiagnostic({
            code: MOTION_V2_DIAGNOSTIC_CODES.SCHEMA_VERSION_MISMATCH,
            source: rel,
            subject: 'source_bundle',
            message: `required input file '${rel}' does not exist under '${root}'`,
          }),
        ],
      });
    }
    const { data, sha256 } = readJsonWithDigest(abs);
    loaded[key] = data;
    inputDigests[rel] = sha256;
  }

  for (const [key, rel] of OPTIONAL_V2_EXTENSION_FILES) {
    const abs = path.join(root, rel);
    if (!fs.existsSync(abs)) continue;
    const { data, sha256 } = readJsonWithDigest(abs);
    inputDigests[rel] = sha256;
    loaded.optionalV2ExtensionsLoaded.push(rel);
    if (key === 'templatesV2Doc') {
      loaded.v2Templates = Array.isArray(data?.templates) ? data.templates : [];
    } else {
      loaded.optionalProfiles[key] = data;
    }
  }

  loaded.optionalV2ExtensionsLoaded.sort();
  loaded.inputDigests = sortKeysDeep(inputDigests);
  return loaded;
}

function interpolateTrack(kfs, phase) {
  if (!Array.isArray(kfs) || kfs.length === 0) return 0;
  if (phase <= kfs[0][0]) return kfs[0][1];
  const last = kfs[kfs.length - 1];
  if (phase >= last[0]) return last[1];
  for (let i = 0; i < kfs.length - 1; i += 1) {
    const [u0, v0] = kfs[i];
    const [u1, v1] = kfs[i + 1];
    if (phase >= u0 && phase <= u1) {
      const span = u1 - u0;
      if (span <= 1e-9) return v1;
      const t = (phase - u0) / span;
      return v0 + (v1 - v0) * t;
    }
  }
  return last[1];
}

function bakeChannelQuaternions(tracks) {
  const phaseSet = new Set();
  for (const axis of ['rx', 'ry', 'rz']) {
    for (const kf of tracks[axis] ?? []) {
      phaseSet.add(kf[0]);
    }
  }
  if (phaseSet.size === 0) return [];
  const phases = [...phaseSet].sort((a, b) => a - b);
  return phases.map((u) => {
    const rx = interpolateTrack(tracks.rx, u);
    const ry = interpolateTrack(tracks.ry, u);
    const rz = interpolateTrack(tracks.rz, u);
    return [u, eulerXyzToQuaternion(rx, ry, rz)];
  });
}

function mirrorTracksSagittal(tracks) {
  const mirrored = {};
  for (const prop of Object.keys(tracks).sort()) {
    const flipSign = prop === 'ry' || prop === 'rz' || prop === 'tx' ? -1 : 1;
    mirrored[prop] = tracks[prop].map(([u, val]) => [u, roundFixed(val * flipSign, 6)]);
  }
  return mirrored;
}

function inferLayerIdForTemplate(template, linkedActivities) {
  if (typeof template.layerId === 'string' && template.layerId.trim()) {
    return template.layerId.trim();
  }
  if (linkedActivities.length > 0) {
    return linkedActivities[0].layerId;
  }
  const cat = String(template.category ?? '').toLowerCase();
  if (cat.includes('rest') || cat.includes('posture') || cat.includes('sleep')) {
    return 'posture_rest';
  }
  if (cat.includes('magic')) return 'upper_combat_magic';
  if (cat.includes('combat')) return 'full_body_combat';
  return 'base_locomotion';
}

function getRomAxisRange(romSpec, axis, side) {
  if (!romSpec) return null;
  if (axis === 'rz') {
    if (side === 'left' && Array.isArray(romSpec.rzL)) return romSpec.rzL;
    if (side === 'right' && Array.isArray(romSpec.rzR)) return romSpec.rzR;
    if (Array.isArray(romSpec.rz)) return romSpec.rz;
    if (Array.isArray(romSpec.rzFlight)) return romSpec.rzFlight;
    if (Array.isArray(romSpec.rzIdle)) return romSpec.rzIdle;
    return null;
  }
  return Array.isArray(romSpec[axis]) ? romSpec[axis] : null;
}

function buildEffectiveRomRangeForTemplate({
  romKey,
  side,
  axis,
  origin,
  rawChannelName,
  legacyArchetypes,
  compiledRom,
}) {
  const effectiveRomKey =
    origin === 'v1_legacy' && (rawChannelName === 'knee_L' || rawChannelName === 'knee_R')
      ? 'leg_lower_plantigrade'
      : romKey;

  const ranges = [];
  const baseRange = getRomAxisRange(compiledRom.joints[effectiveRomKey], axis, side);
  if (baseRange) ranges.push(baseRange);

  for (const archId of legacyArchetypes) {
    const ov = compiledRom.perLegacyArchetypeOverrides[archId]?.[effectiveRomKey];
    const ovRange = getRomAxisRange(ov, axis, side);
    if (ovRange) ranges.push(ovRange);
  }

  if (ranges.length === 0) return null;
  return [
    Math.min(...ranges.map((r) => r[0])),
    Math.max(...ranges.map((r) => r[1])),
  ];
}

function limbFlexionAxisName(flexionAxis) {
  if (!Array.isArray(flexionAxis) || flexionAxis.length !== 3) return null;
  const ax = Math.abs(flexionAxis[0]);
  const ay = Math.abs(flexionAxis[1]);
  const az = Math.abs(flexionAxis[2]);
  if (ax > 0.9 && ay < 0.1 && az < 0.1) return 'rx';
  if (ay > 0.9 && ax < 0.1 && az < 0.1) return 'ry';
  if (az > 0.9 && ax < 0.1 && ay < 0.1) return 'rz';
  return null;
}

function buildTopologyRomOverrides(compiledRom, rigTopologies) {
  const byTopology = {};
  for (const topo of rigTopologies.topologies) {
    const merged = {};
    for (const archId of topo.legacyArchetypes ?? []) {
      const ovMap = compiledRom.perLegacyArchetypeOverrides[archId];
      if (!ovMap) continue;
      for (const [romKey, spec] of Object.entries(ovMap)) {
        if (!merged[romKey]) {
          merged[romKey] = sortKeysDeep(spec);
        }
      }
    }
    byTopology[topo.id] = sortKeysDeep(merged);
  }
  return sortKeysDeep(byTopology);
}

function buildArchetypeProfilesInRadians(archetypesDoc, rigTopologies) {
  return (archetypesDoc.archetypes ?? []).map((arch) => {
    const mappedTopologies = [...(rigTopologies.legacyArchetypeToTopologies[arch.id] ?? [])].sort();
    const out = {
      id: arch.id,
      index: arch.index,
      displayName: arch.displayName,
      legacyPreset: arch.legacyPreset ?? null,
      mappedTopologies,
      contacts: [...(arch.contacts ?? [])],
      examples: [...(arch.examples ?? [])],
      clearance: sortKeysDeep(arch.clearance ?? {}),
    };
    if (arch.id === 'ungulate_quadruped') {
      out.bendSignByPairAuthoritative = { fore: 1, hind: -1 };
      out.legacyBendSignSuperseded = true;
    } else if (typeof arch.bendSign === 'number') {
      out.bendSign = arch.bendSign;
    }
    if (arch.volumePreservation) {
      out.volumePreservation = sortKeysDeep(arch.volumePreservation);
    }
    return out;
  });
}

function buildCladeTaxonomy(cladesDoc, rigTopologies) {
  return (cladesDoc.clades ?? [])
    .map((clade) => ({
      id: clade.id,
      legacyArchetype: clade.archetype,
      topology: rigTopologies.legacyCladeToTopology[clade.id],
      intelligenceTier: clade.intelligenceTier,
      dignityTier: clade.dignityTier,
      priority: clade.priority,
      whitelist: [...(clade.whitelist ?? [])].sort(),
      hardBan: [...(clade.hardBan ?? [])].sort(),
    }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

function compileSingleTemplate(rawTemplate, ctx) {
  const {
    origin,
    libraryUnits,
    rigTopologies,
    topoById,
    jointIndex,
    compiledRom,
    cladesDoc,
    activityMapping,
    layerById,
    strictLegacy,
    errors,
    warnings,
    legacyMigrationDiagnostics,
  } = ctx;

  const C = MOTION_V2_DIAGNOSTIC_CODES;
  const source =
    origin === 'v1_legacy'
      ? 'data/motion_library/motion_templates_72.json'
      : 'data/motion_library/v2/templates_v2.json';
  const id = String(rawTemplate?.id ?? '').trim();
  const subject = `template:${id || '<unnamed>'}`;

  if (!id) {
    errors.push(createMotionDiagnostic({
      code: C.INVALID_KEYFRAME_TRACK,
      source,
      subject,
      field: 'id',
      message: 'template entry is missing a non-empty string id',
    }));
    return null;
  }

  // 1. Validate units (deg vs rad, s vs ms, m)
  const declaredAngleUnit = rawTemplate.units?.angle ?? libraryUnits?.angle;
  const declaredDistanceUnit = rawTemplate.units?.distance ?? libraryUnits?.distance;
  const declaredTimeUnit = rawTemplate.units?.time ?? libraryUnits?.time;

  if (origin === 'v2_authoritative') {
    if (!['radian', 'rad'].includes(declaredAngleUnit)) {
      errors.push(createMotionDiagnostic({
        code: C.UNIT_MISMATCH,
        source,
        subject,
        field: 'units.angle',
        message: `v2 template '${id}' must use radian angles, got '${declaredAngleUnit}'`,
        details: { expected: 'radian', actual: declaredAngleUnit ?? null },
      }));
    }
    if (declaredDistanceUnit && !['meter', 'm'].includes(declaredDistanceUnit)) {
      errors.push(createMotionDiagnostic({
        code: C.UNIT_MISMATCH,
        source,
        subject,
        field: 'units.distance',
        message: `v2 template '${id}' must use meter distance, got '${declaredDistanceUnit}'`,
      }));
    }
    if (declaredTimeUnit && declaredTimeUnit !== 'ms') {
      errors.push(createMotionDiagnostic({
        code: C.UNIT_MISMATCH,
        source,
        subject,
        field: 'units.time',
        message: `v2 template '${id}' must use ms time unit, got '${declaredTimeUnit}'`,
      }));
    }
  } else {
    if (!['deg', 'rad', 'radian'].includes(declaredAngleUnit)) {
      errors.push(createMotionDiagnostic({
        code: C.UNIT_MISMATCH,
        source,
        subject,
        field: 'units.angle',
        message: `v1 template '${id}' has unsupported angle unit '${declaredAngleUnit}'`,
      }));
    } else if (
      rawTemplate.units?.angle &&
      libraryUnits?.angle &&
      rawTemplate.units.angle !== libraryUnits.angle
    ) {
      errors.push(createMotionDiagnostic({
        code: C.UNIT_MISMATCH,
        source,
        subject,
        field: 'units.angle',
        message: `template '${id}' angle unit '${rawTemplate.units.angle}' contradicts library unit '${libraryUnits.angle}'`,
      }));
    }
  }

  const angleUnitIsDeg = declaredAngleUnit === 'deg';

  // Duration normalization to integer ms
  let durationMs = null;
  if (typeof rawTemplate.durationMs === 'number') {
    if (!Number.isFinite(rawTemplate.durationMs) || rawTemplate.durationMs <= 0) {
      errors.push(createMotionDiagnostic({
        code: C.INVALID_KEYFRAME_TRACK,
        source,
        subject,
        field: 'durationMs',
        message: `template '${id}' durationMs must be finite and > 0`,
      }));
    } else {
      durationMs = Math.round(rawTemplate.durationMs);
    }
  } else if (typeof rawTemplate.durationSec === 'number') {
    if (origin === 'v2_authoritative') {
      errors.push(createMotionDiagnostic({
        code: C.UNIT_MISMATCH,
        source,
        subject,
        field: 'durationSec',
        message: `v2 template '${id}' uses durationSec instead of canonical durationMs`,
      }));
    }
    if (!Number.isFinite(rawTemplate.durationSec) || rawTemplate.durationSec <= 0) {
      errors.push(createMotionDiagnostic({
        code: C.INVALID_KEYFRAME_TRACK,
        source,
        subject,
        field: 'durationSec',
        message: `template '${id}' durationSec must be finite and > 0`,
      }));
    } else {
      durationMs = Math.round(rawTemplate.durationSec * 1000);
    }
  } else {
    errors.push(createMotionDiagnostic({
      code: C.INVALID_KEYFRAME_TRACK,
      source,
      subject,
      field: 'durationMs',
      message: `template '${id}' is missing durationMs/durationSec`,
    }));
  }

  // 2. Resolve target topologies & legacy archetypes
  const legacyArchetypes = Array.isArray(rawTemplate.archetypes)
    ? [...new Set(rawTemplate.archetypes)].sort()
    : [];
  const coarseTopologySet = new Set();

  if (Array.isArray(rawTemplate.allowedTopologies) || Array.isArray(rawTemplate.topologies)) {
    const rawTopos = rawTemplate.allowedTopologies ?? rawTemplate.topologies;
    for (const topoId of rawTopos) {
      if (!topoById.has(topoId)) {
        errors.push(createMotionDiagnostic({
          code: C.UNKNOWN_TOPOLOGY,
          source,
          subject,
          field: 'allowedTopologies',
          message: `template '${id}' references unknown topology '${topoId}'`,
        }));
      } else {
        coarseTopologySet.add(topoId);
      }
    }
  } else {
    for (const archId of legacyArchetypes) {
      const mapped = rigTopologies.legacyArchetypeToTopologies[archId];
      if (!Array.isArray(mapped) || mapped.length === 0) {
        errors.push(createMotionDiagnostic({
          code: C.UNKNOWN_TOPOLOGY,
          source,
          subject,
          field: 'archetypes',
          message: `template '${id}' references unknown legacy archetype '${archId}'`,
        }));
      } else {
        for (const topoId of mapped) coarseTopologySet.add(topoId);
      }
    }
  }

  // Refine v1 coarse archetype-to-topology expansion using clade whitelists and v2 activity routes
  // so coarse archetype buckets (e.g. digitigrade_predator -> aquatic) never leak into disallowed species.
  const allowedTopologySet = new Set();
  if (origin === 'v1_legacy' && coarseTopologySet.size > 0) {
    const cladeToTopos = new Map();
    for (const topo of rigTopologies.topologies ?? []) {
      for (const cid of topo.legacyCladeIds ?? []) {
        if (!cladeToTopos.has(cid)) cladeToTopos.set(cid, new Set());
        cladeToTopos.get(cid).add(topo.id);
      }
    }
    for (const clade of cladesDoc.clades ?? []) {
      if ((clade.whitelist ?? []).includes(id) && !(clade.hardBan ?? []).includes(id)) {
        const cTopos = cladeToTopos.get(clade.id) ?? new Set([rigTopologies.legacyCladeToTopology[clade.id]]);
        for (const tp of cTopos) {
          if (coarseTopologySet.has(tp)) allowedTopologySet.add(tp);
        }
      }
    }
    for (const route of activityMapping.legacyActivityRoutes ?? []) {
      if (route.legacyName === id) {
        for (const tp of Object.keys(route.byTopology ?? {})) {
          if (topoById.has(tp)) allowedTopologySet.add(tp);
        }
      }
    }
    for (const act of activityMapping.activities ?? []) {
      if (act.activityId === id || (act.legacyAliases ?? []).includes(id)) {
        for (const tp of act.allowedTopologies ?? []) {
          if (coarseTopologySet.has(tp)) allowedTopologySet.add(tp);
        }
      }
    }
    if (allowedTopologySet.size === 0) {
      for (const tp of coarseTopologySet) allowedTopologySet.add(tp);
    }
  } else {
    for (const tp of coarseTopologySet) allowedTopologySet.add(tp);
  }

  const allowedTopologies = [...allowedTopologySet].sort();
  if (allowedTopologies.length === 0) {
    errors.push(createMotionDiagnostic({
      code: C.UNREACHABLE_TEMPLATE,
      source,
      subject,
      field: 'allowedTopologies',
      message: `template '${id}' resolves to zero valid rig topologies`,
    }));
  }

  // Validate explicit channelAliases / boneRemaps on the template against forbidden collapses
  const templateRemaps = rawTemplate.channelAliases ?? rawTemplate.boneRemaps ?? null;
  if (templateRemaps && typeof templateRemaps === 'object') {
    for (const [alias, target] of Object.entries(templateRemaps)) {
      for (const topoId of allowedTopologies) {
        const violated = jointIndex.checkForbiddenCollapse(alias, target, topoId);
        if (violated) {
          errors.push(createMotionDiagnostic({
            code: C.FORBIDDEN_ALIAS_COLLAPSE,
            source,
            subject,
            field: `channelAliases.${alias}`,
            message: `template '${id}' declares forbidden alias collapse '${alias}' -> '${target}' on '${topoId}': ${violated.reason}`,
            details: { ruleId: violated.id, alias, target, topology: topoId },
          }));
        }
      }
    }
  }

  // Validate declared layerId if present
  if (rawTemplate.layerId && !layerById.has(rawTemplate.layerId)) {
    errors.push(createMotionDiagnostic({
      code: C.INVALID_ACTIVITY_RULE,
      source,
      subject,
      field: 'layerId',
      message: `template '${id}' references unknown layerId '${rawTemplate.layerId}'`,
    }));
  }

  // 3. Resolve linked v2 activities & clade reachability
  const linkedActivities = [];
  const linkedActivityIds = new Set();
  const explicitActivityId = rawTemplate.activityId ?? null;

  for (const route of activityMapping.legacyActivityRoutes ?? []) {
    if (route.legacyName === id) {
      for (const [topoId, actId] of Object.entries(route.byTopology ?? {})) {
        if (allowedTopologySet.has(topoId)) {
          const act = activityMapping.activities.find((a) => a.activityId === actId);
          if (act && !linkedActivityIds.has(act.activityId)) {
            linkedActivityIds.add(act.activityId);
            linkedActivities.push(act);
          }
        }
      }
    }
  }
  for (const act of activityMapping.activities ?? []) {
    const idMatches =
      act.activityId === id ||
      (explicitActivityId && act.activityId === explicitActivityId) ||
      (act.legacyAliases ?? []).includes(id);
    if (!idMatches) continue;
    const topoIntersects = act.allowedTopologies.some((t) => allowedTopologySet.has(t));
    if (topoIntersects && !linkedActivityIds.has(act.activityId)) {
      linkedActivityIds.add(act.activityId);
      linkedActivities.push(act);
    }
  }

  const reachableClades = [];
  for (const clade of cladesDoc.clades ?? []) {
    if ((clade.whitelist ?? []).includes(id) && !(clade.hardBan ?? []).includes(id)) {
      const cladeTopo = rigTopologies.legacyCladeToTopology[clade.id];
      if (legacyArchetypes.includes(clade.archetype) || allowedTopologySet.has(cladeTopo)) {
        reachableClades.push(clade.id);
      }
    }
  }
  reachableClades.sort();

  if (reachableClades.length === 0 && linkedActivities.length === 0) {
    errors.push(createMotionDiagnostic({
      code: C.UNREACHABLE_TEMPLATE,
      source,
      subject,
      field: 'id',
      message: `template '${id}' is unreachable (not whitelisted by any compatible clade and not routed/aliased by any v2 activity)`,
      details: { allowedTopologies, legacyArchetypes },
    }));
  }

  // 4. Parse channels, detect bone name collisions, normalize units, check forbidden collapses
  const rawChannels = rawTemplate.channels;
  if (!rawChannels || typeof rawChannels !== 'object' || Object.keys(rawChannels).length === 0) {
    errors.push(createMotionDiagnostic({
      code: C.INVALID_KEYFRAME_TRACK,
      source,
      subject,
      field: 'channels',
      message: `template '${id}' must define at least one bone channel`,
    }));
    return null;
  }

  const templateMigrationIssues = [];
  const quarantinedTopologySet = new Set();
  const compiledChannels = new Map(); // canonicalBone -> entry
  const seenGlobalSourceByCanon = new Map();
  const seenPerTopo = new Map(); // topoId -> Map(topoCanon -> rawName)
  for (const topoId of allowedTopologies) {
    seenPerTopo.set(topoId, new Map());
  }

  const rawChannelNames = Object.keys(rawChannels).sort();
  let quadrupedCollapseBlocked = false;

  const pushLegacyOrError = (diag) => {
    if (origin === 'v2_authoritative' || strictLegacy) {
      errors.push({ ...diag, severity: 'error' });
    } else {
      const mig = { ...diag, severity: 'migration' };
      legacyMigrationDiagnostics.push(mig);
      templateMigrationIssues.push(mig);
    }
  };

  for (const rawName of rawChannelNames) {
    const rawPropMap = rawChannels[rawName];
    if (!rawPropMap || typeof rawPropMap !== 'object') {
      errors.push(createMotionDiagnostic({
        code: C.INVALID_KEYFRAME_TRACK,
        source,
        subject,
        field: `channels.${rawName}`,
        message: `channel '${rawName}' on template '${id}' must be an object of property tracks`,
      }));
      continue;
    }

    // Validate & convert raw tracks
    const normalizedTracks = {};
    for (const prop of Object.keys(rawPropMap).sort()) {
      if (!ALL_TRACK_PROPS.has(prop)) {
        errors.push(createMotionDiagnostic({
          code: C.INVALID_KEYFRAME_TRACK,
          source,
          subject,
          field: `channels.${rawName}.${prop}`,
          message: `unknown channel track property '${prop}' on '${id}.${rawName}'`,
        }));
        continue;
      }
      const kfs = rawPropMap[prop];
      if (!Array.isArray(kfs) || kfs.length === 0) {
        errors.push(createMotionDiagnostic({
          code: C.INVALID_KEYFRAME_TRACK,
          source,
          subject,
          field: `channels.${rawName}.${prop}`,
          message: `empty or non-array keyframe track '${id}.${rawName}.${prop}'`,
        }));
        continue;
      }
      let prevPhase = -1;
      const convertedKfs = [];
      for (let i = 0; i < kfs.length; i += 1) {
        const pair = kfs[i];
        if (
          !Array.isArray(pair) ||
          pair.length !== 2 ||
          typeof pair[0] !== 'number' ||
          typeof pair[1] !== 'number' ||
          !Number.isFinite(pair[0]) ||
          !Number.isFinite(pair[1])
        ) {
          errors.push(createMotionDiagnostic({
            code: C.INVALID_KEYFRAME_TRACK,
            source,
            subject,
            field: `channels.${rawName}.${prop}[${i}]`,
            message: `keyframe must be finite [phase, value] pair on '${id}.${rawName}.${prop}[${i}]'`,
          }));
          continue;
        }
        const [u, rawVal] = pair;
        if (u < 0 || u > 1 || u < prevPhase) {
          errors.push(createMotionDiagnostic({
            code: C.INVALID_KEYFRAME_TRACK,
            source,
            subject,
            field: `channels.${rawName}.${prop}[${i}]`,
            message: `non-monotonic or out-of-range phase ${u} (prev=${prevPhase}) on '${id}.${rawName}.${prop}'`,
          }));
          continue;
        }
        prevPhase = u;

        if (SCALE_PROPS.has(prop) && rawVal <= 0) {
          errors.push(createMotionDiagnostic({
            code: C.INVALID_KEYFRAME_TRACK,
            source,
            subject,
            field: `channels.${rawName}.${prop}[${i}]`,
            message: `scale value ${rawVal} must be > 0 on '${id}.${rawName}.${prop}'`,
          }));
          continue;
        }

        if (ROTATION_PROPS.has(prop)) {
          if (!angleUnitIsDeg && Math.abs(rawVal) > 2 * Math.PI + 1e-3) {
            errors.push(createMotionDiagnostic({
              code: C.UNIT_MISMATCH,
              source,
              subject,
              field: `channels.${rawName}.${prop}[${i}]`,
              message: `rotation value ${rawVal} exceeds 2*pi in radian template '${id}.${rawName}.${prop}' (likely degree/radian mismatch)`,
              details: { value: rawVal, declaredAngleUnit },
            }));
          }
          const radVal = angleUnitIsDeg ? roundFixed(rawVal * DEG_TO_RAD, 6) : roundFixed(rawVal, 6);
          convertedKfs.push([roundFixed(u, 6), radVal]);
        } else {
          convertedKfs.push([roundFixed(u, 6), roundFixed(rawVal, 6)]);
        }
      }
      normalizedTracks[prop] = convertedKfs;
    }

    // Special legacy v1 bare 'ear' expansion to bilateral ear_L / ear_R
    if (rawName === 'ear') {
      if (origin === 'v2_authoritative') {
        errors.push(createMotionDiagnostic({
          code: C.UNKNOWN_JOINT,
          source,
          subject,
          field: 'channels.ear',
          message: `v2 template '${id}' uses ambiguous bare 'ear' channel; declare explicit 'ear_L' and 'ear_R'`,
        }));
        continue;
      }
      if (Object.hasOwn(rawChannels, 'ear_L') || Object.hasOwn(rawChannels, 'ear_R')) {
        errors.push(createMotionDiagnostic({
          code: C.BONE_NAME_COLLISION,
          source,
          subject,
          field: 'channels.ear',
          message: `template '${id}' defines both legacy 'ear' and explicit 'ear_L'/'ear_R'`,
        }));
        continue;
      }
      const leftTracks = mirrorTracksSagittal(normalizedTracks);
      const rightTracks = normalizedTracks;
      for (const [earBone, earTracks] of [
        ['ear_L', leftTracks],
        ['ear_R', rightTracks],
      ]) {
        const spec = jointIndex.canonicalByName.get(earBone);
        compiledChannels.set(earBone, {
          canonicalBone: earBone,
          sourceChannel: 'ear',
          romKey: spec.romKey,
          side: spec.side,
          mirrorPartner: spec.mirrorPartner,
          bendSignScaled: false,
          synthesizedMirror: earBone === 'ear_L',
          tracks: earTracks,
          localQuaternions: bakeChannelQuaternions(earTracks),
        });
      }
      const earDiag = createMotionDiagnostic({
        code: C.LEGACY_UNMAPPED_EAR_CHANNEL,
        severity: 'migration',
        source,
        subject,
        field: 'channels.ear',
        message: `legacy v1 bare 'ear' channel on '${id}' expanded to canonical bilateral 'ear_L' and 'ear_R'`,
      });
      legacyMigrationDiagnostics.push(earDiag);
      templateMigrationIssues.push(earDiag);
      continue;
    }

    const globalCanon = jointIndex.resolveGlobal(rawName);
    if (!globalCanon) {
      errors.push(createMotionDiagnostic({
        code: C.UNKNOWN_JOINT,
        source,
        subject,
        field: `channels.${rawName}`,
        message: `template '${id}' references unknown joint channel '${rawName}'`,
      }));
      continue;
    }

    // Bone name collision check globally within the template
    if (seenGlobalSourceByCanon.has(globalCanon)) {
      errors.push(createMotionDiagnostic({
        code: C.BONE_NAME_COLLISION,
        source,
        subject,
        field: `channels.${rawName}`,
        message: `bone name collision in template '${id}': '${seenGlobalSourceByCanon.get(globalCanon)}' and '${rawName}' both resolve to '${globalCanon}'`,
        details: {
          firstChannel: seenGlobalSourceByCanon.get(globalCanon),
          secondChannel: rawName,
          canonicalBone: globalCanon,
        },
      }));
      continue;
    }
    seenGlobalSourceByCanon.set(globalCanon, rawName);

    // Per-topology bone name collision & forbidden alias collapse check
    for (const topoId of allowedTopologies) {
      const topoCanon = jointIndex.resolveForTopology(rawName, topoId) ?? globalCanon;
      const topoSeen = seenPerTopo.get(topoId);
      if (topoSeen.has(topoCanon) && topoSeen.get(topoCanon) !== rawName) {
        errors.push(createMotionDiagnostic({
          code: C.BONE_NAME_COLLISION,
          source,
          subject,
          field: `channels.${rawName}`,
          message: `bone name collision on topology '${topoId}' in template '${id}': '${topoSeen.get(topoCanon)}' and '${rawName}' both resolve to '${topoCanon}'`,
          details: {
            topology: topoId,
            firstChannel: topoSeen.get(topoCanon),
            secondChannel: rawName,
            canonicalBone: topoCanon,
          },
        }));
      } else {
        topoSeen.set(topoCanon, rawName);
      }

      const violated = jointIndex.checkForbiddenCollapse(rawName, topoCanon, topoId);
      if (violated) {
        errors.push(createMotionDiagnostic({
          code: C.FORBIDDEN_ALIAS_COLLAPSE,
          source,
          subject,
          field: `channels.${rawName}`,
          message: `forbidden alias collapse '${rawName}' -> '${topoCanon}' on topology '${topoId}': ${violated.reason}`,
          details: { ruleId: violated.id, rawChannel: rawName, target: topoCanon, topology: topoId },
        }));
      }
    }

    const jointSpec = jointIndex.canonicalByName.get(globalCanon);
    const isLegacyKnee = origin === 'v1_legacy' && (rawName === 'knee_L' || rawName === 'knee_R');

    compiledChannels.set(globalCanon, {
      canonicalBone: globalCanon,
      sourceChannel: rawName,
      romKey: jointSpec.romKey,
      side: jointSpec.side,
      mirrorPartner: jointSpec.mirrorPartner,
      bendSignScaled: isLegacyKnee,
      synthesizedMirror: false,
      tracks: normalizedTracks,
      localQuaternions: bakeChannelQuaternions(normalizedTracks),
    });
  }

  // 5. Quadruped biped-channel collapse detection
  const quadrupedTopos = allowedTopologies.filter((t) => QUADRUPED_SET.has(t));
  if (quadrupedTopos.length > 0) {
    const offendingBipedLegs = rawChannelNames.filter((n) => BIPED_LEG_CHANNEL_SET.has(n));
    const offendingBipedArms = rawChannelNames.filter((n) => BIPED_ARM_CHANNEL_SET.has(n));
    if (offendingBipedLegs.length > 0 || offendingBipedArms.length > 0) {
      quadrupedCollapseBlocked = true;
      for (const qt of quadrupedTopos) quarantinedTopologySet.add(qt);
      pushLegacyOrError(createMotionDiagnostic({
        code: C.FORBIDDEN_ALIAS_COLLAPSE,
        source,
        subject,
        field: 'channels',
        message: `template '${id}' targets quadruped topologies [${quadrupedTopos.join(', ')}] while authoring biped channels [${[...offendingBipedLegs, ...offendingBipedArms].join(', ')}] (collapsing quadruped FL/FR/BL/BR onto biped leg_L/R or arm_L/R is forbidden)`,
        details: {
          quadrupedTopologies: quadrupedTopos,
          offendingBipedLegs,
          offendingBipedArms,
        },
      }));
    }
  }

  // 6. Ambiguous unilateral missing channels & symmetryPolicy handling
  const symmetryPolicy = rawTemplate.symmetryPolicy ?? null;
  let bilateralPolicy = 'bilateral_complete';
  const missingPartners = [];

  for (const [canonBone, entry] of [...compiledChannels.entries()]) {
    const partner = entry.mirrorPartner;
    if (!partner) continue;
    if (!compiledChannels.has(partner)) {
      missingPartners.push({ present: canonBone, missing: partner, side: entry.side });
    }
  }

  if (missingPartners.length > 0) {
    const anyRequiresBilateral = linkedActivities.some((a) => a.requiresBilateralSymmetry === true);

    if (origin === 'v2_authoritative' && symmetryPolicy === 'mirror_from_left') {
      const invalidSides = missingPartners.filter((m) => m.side !== 'left');
      if (invalidSides.length > 0) {
        errors.push(createMotionDiagnostic({
          code: C.AMBIGUOUS_UNILATERAL_CHANNEL,
          source,
          subject,
          field: 'symmetryPolicy',
          message: `template '${id}' declares symmetryPolicy='mirror_from_left' but has unilateral right-side channels [${invalidSides.map((m) => m.present).join(', ')}]`,
          details: { invalidSides },
        }));
      } else {
        for (const m of missingPartners) {
          const srcEntry = compiledChannels.get(m.present);
          const partnerSpec = jointIndex.canonicalByName.get(m.missing);
          const mirroredTracks = mirrorTracksSagittal(srcEntry.tracks);
          compiledChannels.set(m.missing, {
            canonicalBone: m.missing,
            sourceChannel: `mirrored:${srcEntry.sourceChannel}`,
            romKey: partnerSpec.romKey,
            side: partnerSpec.side,
            mirrorPartner: partnerSpec.mirrorPartner,
            bendSignScaled: srcEntry.bendSignScaled,
            synthesizedMirror: true,
            tracks: mirroredTracks,
            localQuaternions: bakeChannelQuaternions(mirroredTracks),
          });
        }
        bilateralPolicy = 'mirrored_from_left';
      }
    } else if (origin === 'v2_authoritative' && symmetryPolicy === 'mirror_from_right') {
      const invalidSides = missingPartners.filter((m) => m.side !== 'right');
      if (invalidSides.length > 0) {
        errors.push(createMotionDiagnostic({
          code: C.AMBIGUOUS_UNILATERAL_CHANNEL,
          source,
          subject,
          field: 'symmetryPolicy',
          message: `template '${id}' declares symmetryPolicy='mirror_from_right' but has unilateral left-side channels [${invalidSides.map((m) => m.present).join(', ')}]`,
          details: { invalidSides },
        }));
      } else {
        for (const m of missingPartners) {
          const srcEntry = compiledChannels.get(m.present);
          const partnerSpec = jointIndex.canonicalByName.get(m.missing);
          const mirroredTracks = mirrorTracksSagittal(srcEntry.tracks);
          compiledChannels.set(m.missing, {
            canonicalBone: m.missing,
            sourceChannel: `mirrored:${srcEntry.sourceChannel}`,
            romKey: partnerSpec.romKey,
            side: partnerSpec.side,
            mirrorPartner: partnerSpec.mirrorPartner,
            bendSignScaled: srcEntry.bendSignScaled,
            synthesizedMirror: true,
            tracks: mirroredTracks,
            localQuaternions: bakeChannelQuaternions(mirroredTracks),
          });
        }
        bilateralPolicy = 'mirrored_from_right';
      }
    } else if (
      origin === 'v2_authoritative' &&
      symmetryPolicy === 'explicit_asymmetric' &&
      typeof rawTemplate.asymmetricReason === 'string' &&
      rawTemplate.asymmetricReason.trim().length > 0 &&
      !anyRequiresBilateral
    ) {
      bilateralPolicy = 'explicit_asymmetric';
    } else {
      bilateralPolicy = 'legacy_unilateral_incomplete';
      pushLegacyOrError(createMotionDiagnostic({
        code: C.AMBIGUOUS_UNILATERAL_CHANNEL,
        source,
        subject,
        field: 'channels',
        message: `template '${id}' omits bilateral partner channels [${missingPartners.map((m) => m.missing).join(', ')}] for [${missingPartners.map((m) => m.present).join(', ')}] without valid symmetryPolicy`,
        details: {
          missingPartners,
          declaredSymmetryPolicy: symmetryPolicy,
          activityRequiresBilateralSymmetry: anyRequiresBilateral,
        },
      }));
    }
  }

  // 7. Missing distal foot / required contact chain bones for linked activities
  for (const act of linkedActivities) {
    const reqFootBones = (act.requiredBones ?? []).filter((b) => /^foot[._]/.test(b));
    if (reqFootBones.length === 0) continue;
    const animatesAnyLeg = [...compiledChannels.keys()].some((b) =>
      /^(?:leg_|thigh\.|shin\.)/.test(b)
    );
    if (!animatesAnyLeg) continue;
    const missingFeet = reqFootBones.filter((footBone) => {
      if (compiledChannels.has(footBone)) return false;
      // Check if mapped via topology-scoped alias for any allowed topology of this activity
      for (const topoId of act.allowedTopologies) {
        if (!allowedTopologySet.has(topoId)) continue;
        for (const entry of compiledChannels.values()) {
          const resolved = jointIndex.resolveForTopology(entry.sourceChannel, topoId);
          if (resolved === footBone) return false;
        }
      }
      return true;
    });
    if (missingFeet.length > 0) {
      pushLegacyOrError(createMotionDiagnostic({
        code: C.MISSING_REQUIRED_CONTACT_CHAIN,
        source,
        subject,
        field: 'channels',
        message: `template '${id}' (linked to activity '${act.activityId}') animates legs while omitting required distal foot channels [${missingFeet.join(', ')}]`,
        details: { activityId: act.activityId, missingFootBones: missingFeet },
      }));
    }
  }

  // 8. ROM bounds & v2 topology bendSign flexion validation (runs AFTER symmetry synthesis too!)
  for (const [canonBone, entry] of [...compiledChannels.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    for (const axis of ['rx', 'ry', 'rz']) {
      const track = entry.tracks[axis];
      if (!track || track.length === 0) continue;

      const vals = track.map((kf) => kf[1]);
      const minVal = Math.min(...vals);
      const maxVal = Math.max(...vals);

      const effectiveRange = buildEffectiveRomRangeForTemplate({
        romKey: entry.romKey,
        side: entry.side,
        axis,
        origin,
        rawChannelName: entry.sourceChannel,
        legacyArchetypes,
        compiledRom,
      });

      if (effectiveRange) {
        if (
          minVal < effectiveRange[0] - ROM_BOUND_TOLERANCE_RAD ||
          maxVal > effectiveRange[1] + ROM_BOUND_TOLERANCE_RAD
        ) {
          errors.push(createMotionDiagnostic({
            code: C.ILLEGAL_ROM_OUT_OF_BOUNDS,
            source,
            subject,
            field: `channels.${canonBone}.${axis}`,
            message: `channel '${canonBone}.${axis}' range [${minVal}, ${maxVal}] rad exceeds ROM limit [${effectiveRange[0]}, ${effectiveRange[1]}] rad on template '${id}'`,
            details: {
              bone: canonBone,
              romKey: entry.romKey,
              axis,
              measuredRangeRad: [minVal, maxVal],
              allowedRangeRad: effectiveRange,
            },
          }));
        }
      }

      // For v2 authoritative templates, strictly enforce topology limb bendSign flexionRangeRad
      if (origin === 'v2_authoritative') {
        for (const topoId of allowedTopologies) {
          const topo = topoById.get(topoId);
          if (!topo) continue;
          const topoBone = jointIndex.resolveForTopology(canonBone, topoId) ?? canonBone;
          for (const limb of topo.limbs ?? []) {
            if (limb.bones?.[1] !== topoBone) continue;
            const flexAxis = limbFlexionAxisName(limb.flexionAxis);
            if (flexAxis !== axis) continue;
            const [lo, hi] = limb.flexionRangeRad;
            if (minVal < lo - ROM_BOUND_TOLERANCE_RAD || maxVal > hi + ROM_BOUND_TOLERANCE_RAD) {
              errors.push(createMotionDiagnostic({
                code: C.ILLEGAL_ROM_OUT_OF_BOUNDS,
                source,
                subject,
                field: `channels.${canonBone}.${axis}`,
                message: `v2 channel '${canonBone}.${axis}' [${minVal}, ${maxVal}] rad violates ${topoId}.${limb.id} bendSign=${limb.bendSign} flexionRangeRad [${lo}, ${hi}]`,
                details: {
                  topology: topoId,
                  limbId: limb.id,
                  bendSign: limb.bendSign,
                  measuredRangeRad: [minVal, maxVal],
                  flexionRangeRad: [lo, hi],
                },
              }));
            }
          }
        }
      }
    }
  }

  // Build deterministic channel map + topology-scoped channel bindings
  const channelsObj = {};
  for (const key of [...compiledChannels.keys()].sort()) {
    channelsObj[key] = compiledChannels.get(key);
  }

  const topologyChannelBindings = {};
  for (const topoId of allowedTopologies) {
    if (quarantinedTopologySet.has(topoId)) continue;
    const binding = {};
    for (const canonBone of Object.keys(channelsObj)) {
      const targetBone = jointIndex.resolveForTopology(canonBone, topoId) ?? canonBone;
      if (targetBone !== canonBone) {
        binding[canonBone] = targetBone;
      }
    }
    if (Object.keys(binding).length > 0) {
      topologyChannelBindings[topoId] = binding;
    }
  }

  const quarantinedTopologies = [...quarantinedTopologySet].sort();
  let migrationStatus = origin === 'v2_authoritative' ? 'v2_clean' : 'legacy_clean';
  if (origin === 'v1_legacy') {
    if (bilateralPolicy === 'legacy_unilateral_incomplete' || quadrupedCollapseBlocked) {
      migrationStatus = 'requires_v2_replacement';
    } else if (templateMigrationIssues.length > 0) {
      migrationStatus = 'legacy_migrated_with_notes';
    }
  }

  return {
    id,
    origin,
    category: String(rawTemplate.category ?? 'uncategorized'),
    migrationStatus,
    v2ActivityIds: [...linkedActivityIds].sort(),
    allowedTopologies,
    quarantinedTopologies,
    quadrupedCollapseBlocked,
    legacyArchetypes,
    dignityTiers: Array.isArray(rawTemplate.dignityTiers) ? [...rawTemplate.dignityTiers].sort() : [],
    cladeWhitelistCount: reachableClades.length,
    reachableClades,
    durationMs: durationMs ?? 0,
    loop: Boolean(rawTemplate.loop),
    dutyFactor: typeof rawTemplate.dutyFactor === 'number' ? roundFixed(rawTemplate.dutyFactor, 4) : null,
    layerId: inferLayerIdForTemplate(rawTemplate, linkedActivities),
    bilateralPolicy,
    kneeSignConvention:
      origin === 'v1_legacy'
        ? 'positive_flexion_magnitude_apply_bendsign'
        : 'signed_local_radian',
    channels: channelsObj,
    topologyChannelBindings,
    migrationIssues: sortDiagnostics(templateMigrationIssues),
  };
}

/**
 * Compiles v1 + v2 motion library sources into ONE deterministic cross-engine `MotionProgramV2`.
 */
export function compileMotionProgram(options = {}) {
  const repoRoot = options.repoRoot ? path.resolve(options.repoRoot) : REPO_ROOT;
  const sourceDir = options.sourceDir
    ? path.resolve(options.sourceDir)
    : path.join(repoRoot, 'data', 'motion_library');
  const strictLegacy = Boolean(options.strictLegacy);
  const throwOnError = options.throwOnError !== false;

  const bundle = options.inputs
    ? {
        archetypes: options.inputs.archetypes,
        clades: options.inputs.clades,
        rom: options.inputs.rom,
        templatesV1: options.inputs.templatesV1,
        rigTopologies: options.inputs.rigTopologies,
        jointAliases: options.inputs.jointAliases,
        layerMasks: options.inputs.layerMasks,
        activityMapping: options.inputs.activityMapping,
        v2Templates: Array.isArray(options.inputs.v2Templates) ? options.inputs.v2Templates : [],
        optionalProfiles: options.inputs.optionalProfiles ?? {},
        optionalV2ExtensionsLoaded: options.inputs.optionalV2ExtensionsLoaded ?? [],
        inputDigests: options.inputs.inputDigests ?? {},
      }
    : loadMotionSourceBundle(sourceDir);

  const errors = [];
  const warnings = [];
  const legacyMigrationDiagnostics = [];
  const C = MOTION_V2_DIAGNOSTIC_CODES;

  // Step 1: Validate v1 library unit headers
  const checkV1UnitHeader = (doc, fileLabel) => {
    if (!doc || typeof doc !== 'object') {
      errors.push(createMotionDiagnostic({
        code: C.SCHEMA_VERSION_MISMATCH,
        source: `data/motion_library/${fileLabel}`,
        subject: fileLabel,
        message: `${fileLabel} must be a JSON object`,
      }));
      return;
    }
    if (doc.schemaVersion !== 1) {
      errors.push(createMotionDiagnostic({
        code: C.SCHEMA_VERSION_MISMATCH,
        source: `data/motion_library/${fileLabel}`,
        subject: fileLabel,
        field: 'schemaVersion',
        message: `expected v1 schemaVersion 1 in ${fileLabel}, got ${doc.schemaVersion}`,
      }));
    }
    if (doc.units?.angle && !['deg', 'rad', 'radian'].includes(doc.units.angle)) {
      errors.push(createMotionDiagnostic({
        code: C.UNIT_MISMATCH,
        source: `data/motion_library/${fileLabel}`,
        subject: fileLabel,
        field: 'units.angle',
        message: `unsupported angle unit '${doc.units.angle}' in ${fileLabel}`,
      }));
    }
    if (
      doc.unitConventions?.angles &&
      doc.units?.angle &&
      doc.unitConventions.angles !== doc.units.angle
    ) {
      errors.push(createMotionDiagnostic({
        code: C.UNIT_MISMATCH,
        source: `data/motion_library/${fileLabel}`,
        subject: fileLabel,
        field: 'unitConventions.angles',
        message: `unitConventions.angles '${doc.unitConventions.angles}' contradicts units.angle '${doc.units.angle}' in ${fileLabel}`,
      }));
    }
  };

  checkV1UnitHeader(bundle.archetypes, 'archetypes_10.json');
  checkV1UnitHeader(bundle.clades, 'clade_dignity_matrix_26.json');
  checkV1UnitHeader(bundle.templatesV1, 'motion_templates_72.json');

  // Step 2: Validate ROM constraints contract
  const romResult = validateRomConstraintsContract(bundle.rom);
  errors.push(...romResult.errors);
  warnings.push(...romResult.warnings);

  // Step 3: Validate v2 Rig Topologies contract
  const topoResult = validateRigTopologiesContract(
    bundle.rigTopologies,
    bundle.archetypes,
    bundle.clades
  );
  errors.push(...topoResult.errors);
  warnings.push(...topoResult.warnings);
  legacyMigrationDiagnostics.push(...topoResult.migrationDiagnostics);

  // Step 4: Validate v2 Joint Aliases contract & build lookup index
  const aliasResult = validateJointAliasesContract(
    bundle.jointAliases,
    bundle.rigTopologies,
    bundle.rom
  );
  errors.push(...aliasResult.errors);
  warnings.push(...aliasResult.warnings);

  // Step 5: Validate v2 Layer Masks contract
  const layerResult = validateLayerMasksContract(bundle.layerMasks, aliasResult.index);
  errors.push(...layerResult.errors);
  warnings.push(...layerResult.warnings);

  // Step 6: Validate v2 Activity Mapping contract
  const actResult = validateActivityMappingContract(
    bundle.activityMapping,
    bundle.rigTopologies,
    bundle.layerMasks,
    aliasResult.index
  );
  errors.push(...actResult.errors);
  warnings.push(...actResult.warnings);

  // Step 7: Compile and validate all templates (v1 legacy + any v2 authoritative templates)
  const compiledTemplates = [];
  const seenTemplateIds = new Set();

  if (aliasResult.index && romResult.compiledRom && bundle.rigTopologies?.topologies) {
    const topoById = new Map(bundle.rigTopologies.topologies.map((t) => [t.id, t]));
    const layerById = new Map((bundle.layerMasks?.layers ?? []).map((l) => [l.id, l]));

    const v1List = Array.isArray(bundle.templatesV1?.templates) ? bundle.templatesV1.templates : [];
    const v2List = Array.isArray(bundle.v2Templates) ? bundle.v2Templates : [];

    const compileBatch = (list, origin, libraryUnits) => {
      for (const rawTpl of list) {
        const tplId = String(rawTpl?.id ?? '').trim();
        if (tplId && seenTemplateIds.has(tplId)) {
          errors.push(createMotionDiagnostic({
            code: C.DUPLICATE_IDENTIFIER,
            source: origin === 'v1_legacy' ? 'motion_templates_72.json' : 'v2/templates_v2.json',
            subject: `template:${tplId}`,
            field: 'id',
            message: `duplicate template id '${tplId}'`,
          }));
          continue;
        }
        if (tplId) seenTemplateIds.add(tplId);

        const compiled = compileSingleTemplate(rawTpl, {
          origin,
          libraryUnits,
          rigTopologies: bundle.rigTopologies,
          topoById,
          jointIndex: aliasResult.index,
          compiledRom: romResult.compiledRom,
          cladesDoc: bundle.clades,
          activityMapping: bundle.activityMapping,
          layerById,
          strictLegacy,
          errors,
          warnings,
          legacyMigrationDiagnostics,
        });
        if (compiled) compiledTemplates.push(compiled);
      }
    };

    compileBatch(v1List, 'v1_legacy', bundle.templatesV1?.units ?? { angle: 'deg', distance: 'm', time: 's' });
    compileBatch(v2List, 'v2_authoritative', { angle: 'radian', distance: 'meter', time: 'ms' });
  }

  // Check clade whitelist references exist in compiled template set
  for (const clade of bundle.clades?.clades ?? []) {
    for (const tplId of clade.whitelist ?? []) {
      if (!seenTemplateIds.has(tplId)) {
        errors.push(createMotionDiagnostic({
          code: C.UNREACHABLE_TEMPLATE,
          source: 'data/motion_library/clade_dignity_matrix_26.json',
          subject: `clade:${clade.id}`,
          field: 'whitelist',
          message: `clade '${clade.id}' whitelists unknown template '${tplId}'`,
        }));
      }
    }
  }

  const sortedErrors = sortDiagnostics(errors);
  const sortedWarnings = sortDiagnostics(warnings);
  const sortedMigrations = sortDiagnostics(legacyMigrationDiagnostics);

  if (sortedErrors.length > 0) {
    if (throwOnError) {
      throw new MotionCompileError(
        `Motion Library v2 compilation failed with ${sortedErrors.length} error(s): ${sortedErrors
          .slice(0, 5)
          .map((e) => `${e.code}(${e.subject})`)
          .join(', ')}`,
        {
          errors: sortedErrors,
          warnings: sortedWarnings,
          legacyMigrationDiagnostics: sortedMigrations,
        }
      );
    }
    return {
      ok: false,
      program: null,
      serializedJson: null,
      programDigest: null,
      errors: sortedErrors,
      warnings: sortedWarnings,
      legacyMigrationDiagnostics: sortedMigrations,
      stats: null,
    };
  }

  compiledTemplates.sort((a, b) => a.id.localeCompare(b.id));

  // Build compiled reverse alias lookup index
  const globalAliasToCanonical = {};
  for (const [alias, canon] of [...aliasResult.index.globalAliasExact.entries()].sort((a, b) =>
    a[0].localeCompare(b[0])
  )) {
    globalAliasToCanonical[alias] = canon;
  }

  // Build per-topology ROM overrides in radians
  const compiledRomWithTopologyOverrides = {
    ...romResult.compiledRom,
    perTopologyOverrides: buildTopologyRomOverrides(romResult.compiledRom, bundle.rigTopologies),
  };

  // Precompute activity fallback chains & bound template IDs
  const activityById = new Map(bundle.activityMapping.activities.map((a) => [a.activityId, a]));
  const templatesByActivity = new Map();
  for (const tpl of compiledTemplates) {
    for (const actId of tpl.v2ActivityIds) {
      if (!templatesByActivity.has(actId)) templatesByActivity.set(actId, []);
      templatesByActivity.get(actId).push(tpl.id);
    }
  }
  const compiledActivityIndex = {};
  for (const act of [...bundle.activityMapping.activities].sort((a, b) =>
    a.activityId.localeCompare(b.activityId)
  )) {
    const fallbackChain = [];
    let cur = act.approvedFallback ?? null;
    while (cur) {
      fallbackChain.push(cur);
      cur = activityById.get(cur)?.approvedFallback ?? null;
    }
    compiledActivityIndex[act.activityId] = {
      layerId: act.layerId,
      category: act.category,
      restIntent: act.restIntent ?? null,
      allowedTopologies: [...act.allowedTopologies].sort(),
      fallbackChain,
      boundTemplateIds: [...(templatesByActivity.get(act.activityId) ?? [])].sort(),
    };
  }

  const templatesRequiringV2Migration = compiledTemplates.filter(
    (t) => t.migrationStatus === 'requires_v2_replacement'
  ).length;
  const templatesV2Count = compiledTemplates.filter((t) => t.origin === 'v2_authoritative').length;
  const templatesLegacyCount = compiledTemplates.filter((t) => t.origin === 'v1_legacy').length;

  const speciesActionClips = Array.isArray(bundle.activityMapping.speciesActionClips)
    ? [...bundle.activityMapping.speciesActionClips].sort((a, b) => a.clipId.localeCompare(b.clipId))
    : [];

  const stats = {
    topologyCount: bundle.rigTopologies.topologies.length,
    rustCladeCount: Object.keys(bundle.rigTopologies.rustCladeToTopology).length,
    legacyCladeCount: bundle.clades.clades.length,
    legacyArchetypeCount: bundle.archetypes.archetypes.length,
    canonicalJointCount: bundle.jointAliases.canonicalJoints.length,
    layerCount: bundle.layerMasks.layers.length,
    commitStageCount: bundle.layerMasks.poseCommitOrder.length,
    activityCount: bundle.activityMapping.activities.length,
    speciesActionClipCount: speciesActionClips.length,
    romJointCount: Object.keys(compiledRomWithTopologyOverrides.joints).length,
    templatesTotal: compiledTemplates.length,
    templatesLegacy: templatesLegacyCount,
    templatesV2: templatesV2Count,
    templatesRequiringV2Migration,
    reachableTemplateCount: compiledTemplates.length,
    unreachableTemplateCount: 0,
    errorCount: 0,
    warningCount: sortedWarnings.length,
    migrationCount: sortedMigrations.length,
  };

  const coreProgram = sortKeysDeep({
    schemaVersion: MOTION_V2_SCHEMA_VERSION,
    contractId: MOTION_PROGRAM_CONTRACT_ID,
    compilerVersion: MOTION_PROGRAM_COMPILER_VERSION,
    units: MOTION_V2_CANONICAL_UNITS,
    coordinateSystem: bundle.rigTopologies.coordinateSystem,
    sourceManifest: {
      canonicalRoot: 'data/motion_library',
      inputs: bundle.inputDigests,
      optionalV2ExtensionsLoaded: bundle.optionalV2ExtensionsLoaded,
    },
    mappings: {
      rustCladeToTopology: bundle.rigTopologies.rustCladeToTopology,
      legacyCladeToTopology: bundle.rigTopologies.legacyCladeToTopology,
      legacyArchetypeToTopologies: bundle.rigTopologies.legacyArchetypeToTopologies,
      speciesTopologyOverrides: bundle.rigTopologies.speciesTopologyOverrides,
      legacyActivityRoutes: bundle.activityMapping.legacyActivityRoutes,
      globalAliasToCanonical,
    },
    rigTopologies: bundle.rigTopologies,
    jointAliases: bundle.jointAliases,
    layerMasks: bundle.layerMasks,
    activityMapping: bundle.activityMapping,
    activityIndex: compiledActivityIndex,
    speciesActionClips,
    romConstraints: compiledRomWithTopologyOverrides,
    cladeTaxonomy: buildCladeTaxonomy(bundle.clades, bundle.rigTopologies),
    cladeDisambiguationRules: bundle.clades.disambiguationRules ?? [],
    archetypeProfiles: buildArchetypeProfilesInRadians(bundle.archetypes, bundle.rigTopologies),
    templates: compiledTemplates,
    optionalProfiles: bundle.optionalProfiles,
    diagnostics: {
      summary: stats,
      warnings: sortedWarnings,
      legacyMigrationDiagnostics: sortedMigrations,
    },
  });

  const programDigest = sha256Hex(canonicalJson(coreProgram));
  const program = {
    ...coreProgram,
    programDigest,
  };

  const serializedJson = `${formatCanonicalProgramJson(program)}\n`;

  return {
    ok: true,
    program,
    serializedJson,
    programDigest,
    errors: sortedErrors,
    warnings: sortedWarnings,
    legacyMigrationDiagnostics: sortedMigrations,
    stats,
  };
}

/**
 * Writes the exact same byte-identical compiled `motion_program.v2.json` to both
 * Godot and JS Showcase output paths.
 */
export function writeCompiledMotionProgram(compileResult, options = {}) {
  const godotOut = path.resolve(options.godotOut ?? DEFAULT_GODOT_PROGRAM_PATH);
  const publicOut = path.resolve(options.publicOut ?? DEFAULT_PUBLIC_PROGRAM_PATH);
  const bytes = Buffer.from(compileResult.serializedJson, 'utf8');

  for (const targetPath of [godotOut, publicOut]) {
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, bytes);
  }

  return {
    godotOut,
    publicOut,
    bytesWritten: bytes.length,
    fileSha256: sha256Hex(compileResult.serializedJson),
    programDigest: compileResult.programDigest,
  };
}

/**
 * Verifies BOTH on-disk `motion_program.v2.json` copies exist, pass embedded SHA-256
 * integrity verification, are 100% byte-identical to each other, and match a fresh
 * deterministic compile from canonical `data/motion_library/`.
 */
export function checkCompiledMotionProgram(options = {}) {
  const godotOut = path.resolve(options.godotOut ?? DEFAULT_GODOT_PROGRAM_PATH);
  const publicOut = path.resolve(options.publicOut ?? DEFAULT_PUBLIC_PROGRAM_PATH);
  const C = MOTION_V2_DIAGNOSTIC_CODES;
  const issues = [];

  const fresh = compileMotionProgram({
    ...options,
    throwOnError: false,
  });

  if (!fresh.ok) {
    return {
      ok: false,
      freshDigest: null,
      freshFileSha256: null,
      godotDigest: null,
      publicDigest: null,
      godotBytes: 0,
      publicBytes: 0,
      issues: fresh.errors,
    };
  }

  const freshBuf = Buffer.from(fresh.serializedJson, 'utf8');
  const freshFileSha256 = sha256Hex(fresh.serializedJson);

  const inspectCopy = (label, filePath) => {
    if (!fs.existsSync(filePath)) {
      issues.push(createMotionDiagnostic({
        code: C.PROGRAM_MIRROR_DRIFT,
        source: filePath,
        subject: `copy:${label}`,
        message: `compiled motion program missing at '${filePath}'`,
      }));
      return { buf: null, parsed: null, digest: null, fileSha256: null };
    }
    const buf = fs.readFileSync(filePath);
    const text = buf.toString('utf8');
    const fileSha256 = sha256Hex(text);
    let parsed = null;
    try {
      parsed = JSON.parse(text);
    } catch (err) {
      issues.push(createMotionDiagnostic({
        code: C.PROGRAM_MIRROR_DRIFT,
        source: filePath,
        subject: `copy:${label}`,
        message: `invalid JSON in '${filePath}': ${err.message}`,
      }));
      return { buf, parsed: null, digest: null, fileSha256 };
    }

    const integrity = validateMotionProgramIntegrity(parsed);
    if (!integrity.ok) {
      for (const e of integrity.errors) {
        issues.push({ ...e, source: filePath, subject: `copy:${label}` });
      }
    }

    if (Buffer.compare(buf, freshBuf) !== 0) {
      issues.push(createMotionDiagnostic({
        code: C.PROGRAM_MIRROR_DRIFT,
        source: filePath,
        subject: `copy:${label}`,
        message: `on-disk '${label}' copy drifted from fresh compile (on-disk sha256=${fileSha256}, fresh sha256=${freshFileSha256})`,
        details: {
          onDiskFileSha256: fileSha256,
          freshFileSha256,
          onDiskProgramDigest: parsed?.programDigest ?? null,
          freshProgramDigest: fresh.programDigest,
        },
      }));
    }

    return { buf, parsed, digest: parsed?.programDigest ?? null, fileSha256 };
  };

  const godotCopy = inspectCopy('godot', godotOut);
  const publicCopy = inspectCopy('public', publicOut);

  if (godotCopy.buf && publicCopy.buf && Buffer.compare(godotCopy.buf, publicCopy.buf) !== 0) {
    issues.push(createMotionDiagnostic({
      code: C.PROGRAM_MIRROR_DRIFT,
      source: 'mirror_parity',
      subject: 'godot_vs_public',
      message: `godot and public motion_program.v2.json copies are NOT byte-identical (godot=${godotCopy.fileSha256}, public=${publicCopy.fileSha256})`,
      details: {
        godotFileSha256: godotCopy.fileSha256,
        publicFileSha256: publicCopy.fileSha256,
      },
    }));
  }

  return {
    ok: issues.length === 0,
    freshDigest: fresh.programDigest,
    freshFileSha256,
    godotDigest: godotCopy.digest,
    publicDigest: publicCopy.digest,
    godotBytes: godotCopy.buf?.length ?? 0,
    publicBytes: publicCopy.buf?.length ?? 0,
    stats: fresh.stats,
    issues: sortDiagnostics(issues),
  };
}
