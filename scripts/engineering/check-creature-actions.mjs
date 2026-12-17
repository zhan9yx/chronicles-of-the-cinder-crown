#!/usr/bin/env node
/**
 * @file scripts/engineering/check-creature-actions.mjs
 * Read-only CLI for diagnosing Turn 21 creature action coverage and gaps by real
 * catalog entry.id (docs/TURN21_EVOLUTION_ACTIONS_AND_SUBCLASS_PLAN.md sections 6 & 8.2).
 *
 * Guarantees:
 * - Strictly read-only: writes reports only to stdout; never writes files, mutates packs,
 *   edits annotations, or picks ad-hoc backlog entries.
 * - Default (no mode flag) prints usage and exits 2 without scanning the catalog.
 * - `--probe` requires an explicit scope (`--entry`, `--assigned`, or `--inventory`);
 *   builds LOD0/1 sequentially, samples poses, and disposes every handle and clone driver.
 * - Rejects duplicates, packId drift, unknown/disabled packs (unless `--include-disabled`),
 *   filenames passed as IDs, dangerous JSON keys, missing required capabilities, empty sets,
 *   and probe-requested-but-unbuilt entries with non-zero exit codes.
 * - Exit codes:
 *     0: `--help`, passing `--self-check`, or passing audit
 *     1: audit failure (missing capability, static/runtime defect, drift, missing/unknown ID,
 *        disabled pack, probe not built, or empty resulting set)
 *     2: invalid CLI arguments, missing/conflicting mode, `--probe` without scope, unreadable
 *        or malformed JSON input, duplicate requested IDs, or filename-as-ID
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import {
  auditCreatureActions,
  formatCreatureActionReport,
} from './lib/creature-actions.mjs';

const DEFAULT_MAX_BYTES = 8 * 1024 * 1024;
const VALID_MODES = ['self-check', 'entry', 'assigned', 'inventory'];

const USAGE = [
  'Usage: node scripts/engineering/check-creature-actions.mjs [options]',
  '  --self-check                 Run deterministic in-memory self-check (no catalog scan)',
  '  --entry <id>                 Audit a single creature by exact catalog entry.id (repeatable)',
  '  --pack <packId>              Optional exact packId filter for --entry or --inventory',
  '  --assigned <file>            Audit an explicit host JSON list of { packId, entryId } pairs',
  '  --inventory                  Audit all creatures in the catalog (no mesh builds unless --probe)',
  '  --probe                      Explicitly build LOD0/1 sequentially, sample, and dispose',
  '                               (requires --entry, --assigned, or --inventory)',
  '  --include-disabled           Allow reading disabled manifest packs (marked disabled in report)',
  '  --lods <list>                Comma-separated LOD levels from 0,1 (default: 0,1)',
  '  --sample-times <list>        Comma-separated finite seconds >= 0 (default: 0,0.25,0.65)',
  '  --baseline <file>            Compare against a prior check-creature-actions JSON report',
  '  --baseline-snapshot <file>   Compare entry IDs against a frozen baseline ID snapshot JSON',
  '  --max-bytes <n>              Maximum input JSON byte length (default: 8388608)',
  '  --json                       Emit deterministic JSON report to stdout',
  '  --help                       Show this help text and exit 0',
].join('\n');

function emitStdout(payload, asJson) {
  if (asJson) {
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  } else if (typeof payload === 'string') {
    process.stdout.write(`${payload}\n`);
  } else {
    process.stdout.write(`${formatCreatureActionReport(payload)}\n`);
  }
}

function readJsonFile(filePath, label, maxBytes) {
  if (typeof filePath !== 'string' || filePath.trim().length === 0 || filePath.includes('\0')) {
    return { ok: false, reason: `${label}_invalid_path`, file: String(filePath ?? '') };
  }
  const abs = path.resolve(filePath);
  let stat;
  try {
    stat = fs.statSync(abs);
  } catch {
    return { ok: false, reason: `${label}_not_found`, file: filePath };
  }
  if (!stat.isFile()) {
    return { ok: false, reason: `${label}_not_file`, file: filePath };
  }
  if (stat.size > maxBytes) {
    return { ok: false, reason: `${label}_too_large`, file: filePath, bytes: stat.size, maxBytes };
  }
  let text;
  try {
    text = fs.readFileSync(abs, 'utf8');
  } catch (err) {
    return {
      ok: false,
      reason: `${label}_read_failed`,
      file: filePath,
      error: err instanceof Error ? err.message : String(err),
    };
  }
  try {
    return { ok: true, data: JSON.parse(text) };
  } catch (err) {
    return {
      ok: false,
      reason: `${label}_invalid_json`,
      file: filePath,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

function parsePositiveIntFlag(raw, name) {
  if (raw === undefined) return { ok: true, value: undefined };
  if (typeof raw !== 'string' || !/^[1-9][0-9]*$/.test(raw.trim())) {
    return { ok: false, reason: `invalid_${name}`, value: String(raw) };
  }
  const num = Number(raw.trim());
  if (!Number.isSafeInteger(num) || num < 1) {
    return { ok: false, reason: `invalid_${name}`, value: String(raw) };
  }
  return { ok: true, value: num };
}

function parseLodsFlag(raw) {
  if (raw === undefined) return { ok: true, value: undefined };
  const parts = String(raw).split(',').map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return { ok: false, reason: 'invalid_lods', value: String(raw) };
  const out = [];
  for (let i = 0; i < parts.length; i += 1) {
    if (parts[i] !== '0' && parts[i] !== '1') {
      return { ok: false, reason: 'invalid_lods', value: String(raw) };
    }
    out.push(Number(parts[i]));
  }
  return { ok: true, value: out };
}

function parseSampleTimesFlag(raw) {
  if (raw === undefined) return { ok: true, value: undefined };
  const parts = String(raw).split(',').map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0 || parts.length > 32) {
    return { ok: false, reason: 'invalid_sample_times', value: String(raw) };
  }
  const out = [];
  for (let i = 0; i < parts.length; i += 1) {
    const n = Number(parts[i]);
    if (!Number.isFinite(n) || n < 0) {
      return { ok: false, reason: 'invalid_sample_times', value: String(raw) };
    }
    out.push(n);
  }
  return { ok: true, value: out };
}

function makeFixtureJoint(name, parentId, pivotY = 0) {
  return {
    name,
    parentId,
    pivotLocal: { x: 0, y: pivotY, z: 0 },
    position: { x: 0, y: pivotY, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: name === 'root' ? [] : [{ positions: new Float32Array([0, 0, 0]) }],
    isBone: true,
  };
}

function makeFixtureHandle(opts = {}) {
  const {
    id = 'c2_fix_creature',
    archetype = 'quadruped',
    special = 'graze',
    availableActions = ['idle', 'walk', 'run', 'attack', 'special', 'graze', 'sleep', 'death', 'hit_flinch', 'stagger'],
    variants = { clips: [] },
    withEars = true,
    emptyPose = false,
    mutateSourceOnClone = false,
    oral = null,
    legacyWrappers,
    actionAliases,
    limitsDiagnostics = [],
    motionFit = null,
  } = opts;
  const joints = {
    root: makeFixtureJoint('root', null, 0),
    torso: makeFixtureJoint('torso', 'root', 0.4),
    head: makeFixtureJoint('head', 'torso', 0.3),
    jaw: makeFixtureJoint('jaw', 'head', -0.05),
    ...(withEars
      ? {
          ear_L: makeFixtureJoint('ear_L', 'head', 0.1),
          ear_R: makeFixtureJoint('ear_R', 'head', 0.1),
        }
      : {}),
    leg_FL_upper: makeFixtureJoint('leg_FL_upper', 'torso', -0.1),
    leg_FL_lower: makeFixtureJoint('leg_FL_lower', 'leg_FL_upper', -0.2),
    leg_FR_upper: makeFixtureJoint('leg_FR_upper', 'torso', -0.1),
    leg_FR_lower: makeFixtureJoint('leg_FR_lower', 'leg_FR_upper', -0.2),
    leg_BL_upper: makeFixtureJoint('leg_BL_upper', 'torso', -0.1),
    leg_BL_lower: makeFixtureJoint('leg_BL_lower', 'leg_BL_upper', -0.2),
    leg_BR_upper: makeFixtureJoint('leg_BR_upper', 'torso', -0.1),
    leg_BR_lower: makeFixtureJoint('leg_BR_lower', 'leg_BR_upper', -0.2),
  };
  let disposed = false;
  const poseNodes = (targetJoints, t, clip) => {
    const list = Array.isArray(targetJoints) ? targetJoints : Object.values(targetJoints);
    for (let i = 0; i < list.length; i += 1) {
      const n = list[i];
      if (n.name === 'root') continue;
      if (emptyPose) {
        n.rotation.x = 0;
        n.rotation.y = 0;
        n.rotation.z = 0;
        continue;
      }
      const scale = clip === 'run' ? 0.55 : clip === 'walk' ? 0.3 : clip === 'attack' ? 0.45 : clip === 'alert' ? 0.25 : 0.08;
      n.rotation.x = scale * Math.sin(2.5 * t + i * 0.4 + 0.3);
      n.rotation.y = scale * 0.3 * Math.cos(1.7 * t + i * 0.2);
    }
  };
  const handle = {
    assetId: id,
    archetype,
    special,
    lodStep: 1,
    stats: { voxelSizeMeters: 0.02 },
    clips: ['idle', 'walk', 'run', 'attack', special],
    availableActions: [...availableActions],
    variants,
    joints,
    motionFit,
    fitted: Boolean(motionFit),
    motionState: motionFit ? { forage: { residualM: 0.002 }, supports: [{ residualM: 0.001 }] } : undefined,
    oral,
    limitsDiagnostics,
    ...(legacyWrappers !== undefined ? { legacyWrappers } : {}),
    ...(actionAliases !== undefined ? { actionAliases } : {}),
    get disposed() {
      return disposed;
    },
    animate(t, clip = 'idle') {
      if (disposed) return false;
      poseNodes(joints, t, clip);
      return true;
    },
    bindMotion() {
      const cloneNodes = Object.values(joints).map((n) => ({
        ...n,
        pivotLocal: { ...n.pivotLocal },
        position: { ...n.pivotLocal },
        rotation: { x: 0, y: 0, z: 0 },
      }));
      return {
        handle: { joints: cloneNodes },
        update(t, clip = 'idle') {
          poseNodes(cloneNodes, t, clip);
          if (mutateSourceOnClone) {
            joints.head.rotation.x += 0.42;
          }
          return true;
        },
        dispose() {},
      };
    },
    dispose() {
      disposed = true;
    },
  };
  return handle;
}

async function runSelfCheck() {
  const checks = [];
  const check = (name, ok, detail) => {
    checks.push({ name, ok: Boolean(ok), detail });
  };

  const baseActions = ['idle', 'walk', 'run', 'attack', 'special', 'graze', 'sleep', 'death', 'hit_flinch', 'stagger'];
  const fit = { version: 1, preset: 'canid', contacts: [], anchors: [] };
  const sources = new Map([
    [
      'src/content/packs/fix/fam_legacy_bad.js',
      "import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';\nconst mouth = oralSculpt(p, {});\nmouth.upper(loft);\n",
    ],
    [
      'src/content/packs/fix/b6_p2_clean_override.js',
      `import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';\nexport const AVAILABLE_ACTIONS = Object.freeze(${JSON.stringify(baseActions)});\nconst mouth = oralSculpt(p, {});\nloft(p, 0, 10, mouth.upper);\n`,
    ],
    [
      'src/content/packs/fix/p3f_reversed_oral.js',
      "import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';\nconst mouth = oralSculpt(p, {});\nmouth.upper(loft);\nmouth.lower(draw, { skin: () => 1 });\nconst opts = { jointLimits: {} };\n",
    ],
    [
      'src/content/packs/fix/b6_p2_stripped_variant.js',
      `export const AVAILABLE_ACTIONS = Object.freeze(${JSON.stringify([...baseActions, 'alert'])});\n`,
    ],
    [
      'src/content/packs/fix/b6_p2_bad_clone.js',
      "function wrap(handle, baseBind) {\n  handle.bindMotion = function (g, d, id) {\n    const driver = baseBind(g, d, id);\n    driver.update = (t, c, p) => { overlay(handle.joints, t); };\n    return driver;\n  };\n}\n",
    ],
  ]);

  let disposeCount = 0;
  const fixtureEntries = {
    pack_fix_enabled: [
      {
        id: 'c2_fix_clean_overridden',
        name: 'Clean Override Creature',
        category: 'creature',
        baseClass: 'ArticulatedCreatureSculptBase',
        motionProfile: { archetype: 'quadruped', strideHz: 1.5 },
        motionFit: fit,
        availableActions: baseActions,
        budgetVariant: { availableActions: baseActions },
        createInstance: () => ({ id: 'c2_fix_clean_overridden' }),
        buildVisual: () => {
          const h = makeFixtureHandle({ id: 'c2_fix_clean_overridden', motionFit: fit, withEars: true });
          const orig = h.dispose.bind(h);
          h.dispose = () => {
            disposeCount += 1;
            orig();
          };
          return h;
        },
      },
      {
        id: 'c2_fix_no_ears',
        name: 'Earless Creature',
        category: 'creature',
        baseClass: 'ArticulatedCreatureSculptBase',
        motionProfile: { archetype: 'quadruped', strideHz: 1.4 },
        motionFit: fit,
        availableActions: baseActions,
        createInstance: () => ({ id: 'c2_fix_no_ears' }),
        buildVisual: () => makeFixtureHandle({ id: 'c2_fix_no_ears', motionFit: fit, withEars: false }),
      },
      {
        id: 'c2_fix_reversed_oral',
        name: 'Reversed Oral Creature',
        category: 'creature',
        baseClass: 'ArticulatedCreatureSculptBase',
        motionProfile: { archetype: 'quadruped', strideHz: 1.4 },
        availableActions: baseActions,
        createInstance: () => ({ id: 'c2_fix_reversed_oral' }),
        buildVisual: () => makeFixtureHandle({
          id: 'c2_fix_reversed_oral',
          oral: { back: 10, tip: 20, reversedCalls: [{ method: 'upper', argType: 'function' }], condyle: null },
        }),
      },
      {
        id: 'c2_fix_stripped_variant',
        name: 'Stripped Variant Creature',
        category: 'creature',
        baseClass: 'ArticulatedCreatureSculptBase',
        motionProfile: { archetype: 'quadruped', strideHz: 1.4 },
        motionFit: fit,
        availableActions: baseActions,
        createInstance: () => ({ id: 'c2_fix_stripped_variant' }),
        buildVisual: () => makeFixtureHandle({
          id: 'c2_fix_stripped_variant',
          motionFit: fit,
          variants: { hearing: 'deer', clips: ['alert'] },
          availableActions: baseActions,
        }),
      },
      {
        id: 'c2_fix_empty_pose',
        name: 'Empty Pose Creature',
        category: 'creature',
        baseClass: 'ArticulatedCreatureSculptBase',
        motionProfile: { archetype: 'quadruped', strideHz: 1.4 },
        motionFit: fit,
        availableActions: baseActions,
        createInstance: () => ({ id: 'c2_fix_empty_pose' }),
        buildVisual: () => makeFixtureHandle({ id: 'c2_fix_empty_pose', motionFit: fit, emptyPose: true }),
      },
      {
        id: 'c2_fix_bad_clone',
        name: 'Bad Clone Creature',
        category: 'creature',
        baseClass: 'ArticulatedCreatureSculptBase',
        motionProfile: { archetype: 'quadruped', strideHz: 1.4 },
        motionFit: fit,
        availableActions: baseActions,
        createInstance: () => ({ id: 'c2_fix_bad_clone' }),
        buildVisual: () => makeFixtureHandle({ id: 'c2_fix_bad_clone', motionFit: fit, mutateSourceOnClone: true }),
      },
      {
        id: 'c2_fix_unproven_wrapper',
        name: 'Unproven Wrapper Creature',
        category: 'creature',
        baseClass: 'ArticulatedCreatureSculptBase',
        motionProfile: { archetype: 'quadruped', strideHz: 1.4 },
        motionFit: fit,
        availableActions: [...baseActions, 'curl'],
        createInstance: () => ({ id: 'c2_fix_unproven_wrapper' }),
        buildVisual: () => makeFixtureHandle({ id: 'c2_fix_unproven_wrapper', motionFit: fit, availableActions: [...baseActions, 'curl'] }),
      },
    ],
    pack_fix_other: [
      {
        id: 'c2_fix_other_creature',
        name: 'Other Pack Creature',
        category: 'creature',
        baseClass: 'ArticulatedCreatureSculptBase',
        motionProfile: { archetype: 'quadruped', strideHz: 1.4 },
        motionFit: fit,
        availableActions: baseActions,
        createInstance: () => ({ id: 'c2_fix_other_creature' }),
        buildVisual: () => makeFixtureHandle({ id: 'c2_fix_other_creature', motionFit: fit }),
      },
    ],
    pack_fix_disabled: [],
  };

  const records = [
    { packId: 'pack_fix_enabled', domain: 'fauna', enabled: true, modulePath: './fix/index.js', baseClassesUsed: ['ArticulatedCreatureSculptBase'] },
    { packId: 'pack_fix_other', domain: 'fauna', enabled: true, modulePath: './fix_other/index.js', baseClassesUsed: ['ArticulatedCreatureSculptBase'] },
    { packId: 'pack_fix_disabled', domain: 'fauna', enabled: false, modulePath: './fix_disabled/index.js', baseClassesUsed: ['ArticulatedCreatureSculptBase'] },
  ];

  const provenanceByEntryId = {
    c2_fix_clean_overridden: {
      baseSource: 'src/content/packs/fix/fam_legacy_bad.js',
      finalSource: 'src/content/packs/fix/b6_p2_clean_override.js',
      overrideChain: ['src/content/packs/fix/fam_legacy_bad.js', 'src/content/packs/fix/b6_p2_clean_override.js'],
      overridden: true,
    },
    c2_fix_reversed_oral: { finalSource: 'src/content/packs/fix/p3f_reversed_oral.js' },
    c2_fix_stripped_variant: { finalSource: 'src/content/packs/fix/b6_p2_stripped_variant.js' },
    c2_fix_bad_clone: { finalSource: 'src/content/packs/fix/b6_p2_bad_clone.js' },
  };

  const common = {
    records,
    gitHead: 'self-check',
    provenanceByEntryId,
    readDescriptor: async (rec) => ({ packId: rec.packId, domain: rec.domain, entries: fixtureEntries[rec.packId] ?? [] }),
    loadCatalog: async (recs, reader) => {
      const descriptors = [];
      for (const r of recs) descriptors.push(await reader(r));
      return { descriptors };
    },
    readSourceFile: (_abs, rel) => (rel && sources.has(rel) ? sources.get(rel) : null),
  };

  // 1. Clean overridden entry deduplicated and probed with disposal
  const cleanProbe = await auditCreatureActions({ ...common, mode: 'entry', entryIds: ['c2_fix_clean_overridden'], probe: true });
  check(
    'override_dedup_and_probe_dispose',
    cleanProbe.ok && cleanProbe.summary.totalEntries === 1 && cleanProbe.summary.collapsedOverrideSources === 1 && disposeCount === 2
      && cleanProbe.entries[0].ears.status === 'present'
      && !cleanProbe.entries[0].findings.some((f) => f.code === 'reversed_oral_call'),
    `status=${cleanProbe.status} entries=${cleanProbe.summary.totalEntries} collapsed=${cleanProbe.summary.collapsedOverrideSources} disposed=${disposeCount}`
  );

  // 2. Unprobed entry marks runtime as unverified without building meshes
  const prevDispose = disposeCount;
  const cleanStatic = await auditCreatureActions({ ...common, mode: 'entry', entryIds: ['c2_fix_clean_overridden'], probe: false });
  check(
    'no_probe_skips_mesh_build',
    cleanStatic.ok && disposeCount === prevDispose && cleanStatic.entries[0].evidence.probe.status === 'unverified'
      && cleanStatic.entries[0].ears.reason === 'not_probed'
      && cleanStatic.baseline.snapshotStatus === 'missing_baseline_snapshot',
    `probe=${cleanStatic.entries[0]?.evidence?.probe?.status ?? 'missing'} snapshot=${cleanStatic.baseline.snapshotStatus}`
  );

  // 3. Reversed oral (1-arg loft + 2-arg draw + runtime) and jointLimits typo
  const rev = await auditCreatureActions({ ...common, mode: 'entry', entryIds: ['c2_fix_reversed_oral'], probe: true });
  const revCodes = (rev.entries[0]?.findings ?? []).map((f) => f.code);
  check(
    'reversed_oral_and_joint_limits',
    !rev.ok && revCodes.filter((c) => c === 'reversed_oral_call').length === 2
      && revCodes.includes('runtime_reversed_oral_call')
      && revCodes.includes('deprecated_joint_limits')
      && revCodes.includes('missing_motion_fit'),
    `codes=${[...new Set(revCodes)].sort().join(',')}`
  );

  // 4. Variant stripping
  const strip = await auditCreatureActions({ ...common, mode: 'entry', entryIds: ['c2_fix_stripped_variant'], probe: true });
  const stripCodes = (strip.entries[0]?.findings ?? []).map((f) => f.code);
  check(
    'variant_stripping_detected',
    !strip.ok && stripCodes.includes('stripped_variant_or_conditional') && stripCodes.includes('stripped_variant'),
    `codes=${[...new Set(stripCodes)].sort().join(',')}`
  );

  // 5. Empty pose
  const empty = await auditCreatureActions({ ...common, mode: 'entry', entryIds: ['c2_fix_empty_pose'], probe: true });
  check(
    'empty_pose_detected',
    !empty.ok && empty.entries[0].findings.some((f) => f.code === 'empty_pose'),
    `status=${empty.status}`
  );

  // 6. Clone bindMotion mutation (static + runtime)
  const clone = await auditCreatureActions({ ...common, mode: 'entry', entryIds: ['c2_fix_bad_clone'], probe: true });
  const cloneCodes = (clone.entries[0]?.findings ?? []).map((f) => f.code);
  check(
    'clone_source_mutation_detected',
    !clone.ok && cloneCodes.includes('bind_motion_uses_source_joints') && cloneCodes.includes('clone_mutated_source_joints'),
    `codes=${[...new Set(cloneCodes)].sort().join(',')}`
  );

  // 7. Unloaded disabled pack vs missing independent ears (distinct labels)
  const unloaded = await auditCreatureActions({
    ...common,
    mode: 'assigned',
    assigned: [{ packId: 'pack_fix_disabled', entryId: 'c2_fix_disabled_creature' }],
    probe: true,
  });
  const earless = await auditCreatureActions({ ...common, mode: 'entry', entryIds: ['c2_fix_no_ears'], probe: true });
  check(
    'unloaded_vs_missing_ears_distinct',
    !unloaded.ok && unloaded.entries[0].packLoaded === false
      && unloaded.entries[0].ears.status === 'unverified' && unloaded.entries[0].ears.reason === 'pack_not_loaded'
      && unloaded.entries[0].findings.some((f) => f.code === 'disabled_pack')
      && unloaded.entries[0].findings.some((f) => f.code === 'probe_not_built')
      && earless.entries[0].packLoaded === true && earless.entries[0].ears.status === 'missing_independent_ears'
      && earless.entries[0].findings.some((f) => f.code === 'missing_independent_ears'),
    `unloadedEars=${unloaded.entries[0]?.ears?.status ?? 'missing'}:${unloaded.entries[0]?.ears?.reason ?? 'missing'} earless=${earless.entries[0]?.ears?.status ?? 'missing'}`
  );

  // 8. Unproven legacy wrapper stays unverified (never forged)
  const wrap = await auditCreatureActions({ ...common, mode: 'entry', entryIds: ['c2_fix_unproven_wrapper'], probe: true });
  check(
    'unproven_wrapper_not_forged',
    wrap.entries[0].findings.some((f) => f.code === 'unproven_legacy_wrapper')
      && wrap.entries[0].unverified.some((u) => u.code === 'unproven_legacy_wrapper'),
    `unverified=${wrap.entries[0].unverified.map((u) => u.code).join(',')}`
  );

  // 9. Reject filename-as-ID, duplicate, packId drift, empty scope, probe without scope
  const fname = await auditCreatureActions({ ...common, mode: 'entry', entryIds: ['b6_p2_skeleton_crypt_warden.js'] });
  const dup = await auditCreatureActions({
    ...common,
    mode: 'assigned',
    assigned: [
      { packId: 'pack_fix_enabled', entryId: 'c2_fix_clean_overridden' },
      { packId: 'pack_fix_enabled', entryId: 'c2_fix_clean_overridden' },
    ],
  });
  const drift = await auditCreatureActions({
    ...common,
    mode: 'assigned',
    assigned: [{ packId: 'pack_fix_enabled', entryId: 'c2_fix_other_creature' }],
  });
  const emptyAssigned = await auditCreatureActions({ ...common, mode: 'assigned', assigned: [] });
  const bareProbe = await auditCreatureActions({ ...common, mode: undefined, probe: true });
  check(
    'reject_filename_dup_drift_empty_probe',
    fname.exitCode === 2 && fname.listErrors.some((e) => e.code === 'filename_as_id')
      && dup.exitCode === 2 && dup.listErrors.some((e) => e.code === 'duplicate_assigned_entry')
      && drift.exitCode === 1 && drift.listErrors.some((e) => e.code === 'pack_id_drift' && e.actualPackId === 'pack_fix_other')
      && emptyAssigned.exitCode === 2 && emptyAssigned.listErrors.some((e) => e.code === 'empty_scope')
      && bareProbe.exitCode === 2 && bareProbe.listErrors.some((e) => e.code === 'probe_requires_scope'),
    `fname=${fname.exitCode} dup=${dup.exitCode} drift=${drift.exitCode} empty=${emptyAssigned.exitCode} probe=${bareProbe.exitCode}`
  );

  // 10. Baseline diff (re-verification of original IDs) & snapshot comparison
  const diffed = await auditCreatureActions({
    ...common,
    mode: 'entry',
    entryIds: ['c2_fix_clean_overridden'],
    baselineReport: { ...cleanStatic, entries: [{ ...cleanStatic.entries[0], status: 'failed', findings: [{ code: 'reversed_oral_call', lod: null, target: 'mouth.upper', bucket: 'asset_rework' }] }] },
    baselineSnapshot: ['c2_fix_clean_overridden', 'c2_fix_missing_from_scope'],
  });
  check(
    'baseline_diff_and_snapshot',
    diffed.diff !== null
      && diffed.diff.retestedIds.length === 1
      && diffed.diff.fixedFindings.some((f) => f.code === 'reversed_oral_call')
      && diffed.baseline.snapshotStatus === 'diff_detected'
      && diffed.baseline.snapshot.missingIds.includes('c2_fix_missing_from_scope'),
    `fixed=${diffed.diff?.fixedFindings.length} snap=${diffed.baseline.snapshotStatus}`
  );

  const formatted = formatCreatureActionReport(cleanProbe);
  check(
    'format_report_clean_and_deterministic',
    typeof formatted === 'string' && formatted.includes('c2_fix_clean_overridden')
      && formatted === formatCreatureActionReport(cleanProbe)
      && !/\s\u00b7|\u00b7\s/.test(formatted),
    `len=${formatted.length}`
  );

  const passed = checks.filter((c) => c.ok).length;
  const failed = checks.length - passed;
  return {
    tool: 'check-creature-actions',
    mode: 'self-check',
    ok: failed === 0,
    status: failed === 0 ? 'passed' : 'failed',
    exitCode: failed === 0 ? 0 : 1,
    passed,
    failed,
    total: checks.length,
    checks,
  };
}

async function main() {
  const argv = process.argv.slice(2);
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      strict: true,
      allowPositionals: true,
      options: {
        'self-check': { type: 'boolean' },
        entry: { type: 'string', multiple: true },
        pack: { type: 'string' },
        assigned: { type: 'string' },
        inventory: { type: 'boolean' },
        probe: { type: 'boolean' },
        'include-disabled': { type: 'boolean' },
        lods: { type: 'string' },
        'sample-times': { type: 'string' },
        baseline: { type: 'string' },
        'baseline-snapshot': { type: 'string' },
        'max-bytes': { type: 'string' },
        json: { type: 'boolean' },
        help: { type: 'boolean' },
      },
    });
  } catch (err) {
    const asJson = argv.includes('--json');
    const msg = err instanceof Error ? err.message : String(err);
    emitStdout(
      asJson ? { ok: false, tool: 'check-creature-actions', status: 'invalid_input', reason: 'invalid_args', detail: msg } : `Error: ${msg}\n${USAGE}`,
      asJson
    );
    process.exitCode = 2;
    return;
  }

  const { values, positionals } = parsed;
  const asJson = values.json === true;

  if (values.help === true) {
    emitStdout(asJson ? { ok: true, tool: 'check-creature-actions', mode: 'usage', usage: USAGE } : USAGE, asJson);
    process.exitCode = 0;
    return;
  }

  if (positionals.length > 0) {
    emitStdout(
      asJson
        ? { ok: false, tool: 'check-creature-actions', status: 'invalid_input', reason: 'unexpected_positional_arguments', positionals }
        : `Error: unexpected positional arguments: ${positionals.join(', ')}\n${USAGE}`,
      asJson
    );
    process.exitCode = 2;
    return;
  }

  const hasSelf = values['self-check'] === true;
  const hasEntry = Array.isArray(values.entry) && values.entry.length > 0;
  const hasAssigned = values.assigned !== undefined;
  const hasInventory = values.inventory === true;
  const probe = values.probe === true;
  const activeModes = [
    hasSelf ? VALID_MODES[0] : null,
    hasEntry ? VALID_MODES[1] : null,
    hasAssigned ? VALID_MODES[2] : null,
    hasInventory ? VALID_MODES[3] : null,
  ].filter(Boolean);

  if (activeModes.length === 0) {
    const reason = probe ? 'probe_requires_scope' : 'missing_mode';
    emitStdout(
      asJson
        ? { ok: false, tool: 'check-creature-actions', status: 'invalid_input', reason, usage: USAGE }
        : (probe ? `Error: --probe requires --entry, --assigned, or --inventory\n${USAGE}` : USAGE),
      asJson
    );
    process.exitCode = 2;
    return;
  }

  if (activeModes.length > 1) {
    emitStdout(
      asJson
        ? { ok: false, tool: 'check-creature-actions', status: 'invalid_input', reason: 'conflicting_modes', modes: activeModes }
        : `Error: conflicting modes (${activeModes.join(', ')}); choose exactly one\n${USAGE}`,
      asJson
    );
    process.exitCode = 2;
    return;
  }

  if (hasSelf) {
    if (probe || values.pack || values.baseline || values['baseline-snapshot'] || values['include-disabled']) {
      emitStdout(
        asJson
          ? { ok: false, tool: 'check-creature-actions', status: 'invalid_input', reason: 'self_check_disallows_scope_flags' }
          : `Error: --self-check runs isolated fixtures and cannot be combined with scope flags\n${USAGE}`,
        asJson
      );
      process.exitCode = 2;
      return;
    }
    const result = await runSelfCheck();
    if (asJson) {
      emitStdout(result, true);
    } else {
      const lines = [
        `creature-actions self-check | status=${result.status} passed=${result.passed}/${result.total}`,
        ...result.checks.map((c) => `  [${c.ok ? 'PASS' : 'FAIL'}] ${c.name} | ${c.detail}`),
      ];
      emitStdout(lines.join('\n'), false);
    }
    process.exitCode = result.exitCode;
    return;
  }

  if (hasAssigned && values.pack !== undefined) {
    emitStdout(
      asJson
        ? { ok: false, tool: 'check-creature-actions', status: 'invalid_input', reason: 'pack_flag_disallowed_with_assigned' }
        : `Error: --pack cannot be combined with --assigned (each assigned row specifies its own packId)\n${USAGE}`,
      asJson
    );
    process.exitCode = 2;
    return;
  }

  const maxBytesR = parsePositiveIntFlag(values['max-bytes'], 'max_bytes');
  if (!maxBytesR.ok) {
    emitStdout(asJson ? { ok: false, status: 'invalid_input', ...maxBytesR } : `Error: ${maxBytesR.reason}`, asJson);
    process.exitCode = 2;
    return;
  }
  const maxBytes = maxBytesR.value ?? DEFAULT_MAX_BYTES;

  const lodsR = parseLodsFlag(values.lods);
  if (!lodsR.ok) {
    emitStdout(asJson ? { ok: false, status: 'invalid_input', ...lodsR } : `Error: ${lodsR.reason}`, asJson);
    process.exitCode = 2;
    return;
  }

  const timesR = parseSampleTimesFlag(values['sample-times']);
  if (!timesR.ok) {
    emitStdout(asJson ? { ok: false, status: 'invalid_input', ...timesR } : `Error: ${timesR.reason}`, asJson);
    process.exitCode = 2;
    return;
  }

  let assignedData;
  if (hasAssigned) {
    const loaded = readJsonFile(values.assigned, 'assigned', maxBytes);
    if (!loaded.ok) {
      emitStdout(asJson ? { ok: false, status: 'invalid_input', ...loaded } : `Error: ${loaded.reason} (${loaded.file})`, asJson);
      process.exitCode = 2;
      return;
    }
    assignedData = loaded.data;
  }

  let baselineReport = null;
  if (values.baseline !== undefined) {
    const loaded = readJsonFile(values.baseline, 'baseline', maxBytes);
    if (!loaded.ok) {
      emitStdout(asJson ? { ok: false, status: 'invalid_input', ...loaded } : `Error: ${loaded.reason} (${loaded.file})`, asJson);
      process.exitCode = 2;
      return;
    }
    baselineReport = loaded.data;
  }

  let baselineSnapshot = null;
  if (values['baseline-snapshot'] !== undefined) {
    const loaded = readJsonFile(values['baseline-snapshot'], 'baseline_snapshot', maxBytes);
    if (!loaded.ok) {
      emitStdout(asJson ? { ok: false, status: 'invalid_input', ...loaded } : `Error: ${loaded.reason} (${loaded.file})`, asJson);
      process.exitCode = 2;
      return;
    }
    baselineSnapshot = loaded.data;
  }

  const report = await auditCreatureActions({
    mode: activeModes[0],
    entryIds: values.entry,
    packId: values.pack ?? null,
    assigned: assignedData,
    probe,
    includeDisabled: values['include-disabled'] === true,
    lods: lodsR.value,
    sampleTimes: timesR.value,
    baselineReport,
    baselineSnapshot,
  });

  emitStdout(report, asJson);
  process.exitCode = report.exitCode;
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  await main();
}
