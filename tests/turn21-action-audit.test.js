import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { families } from '../src/ai/ecology/FamilyCatalog.js';
import {
  auditCreatureActions,
  formatCreatureActionReport,
} from '../scripts/engineering/lib/creature-actions.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const CLI_PATH = path.join(REPO_ROOT, 'scripts/engineering/check-creature-actions.mjs');

const BASE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'graze',
  'sleep',
  'death',
  'hit_flinch',
  'stagger',
]);
const SAMPLE_FIT = Object.freeze({ version: 1, preset: 'canid', contacts: [], anchors: [] });

function runCli(args) {
  try {
    const stdout = execFileSync(process.execPath, [CLI_PATH, ...args], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 30000,
    });
    return { status: 0, stdout, stderr: '' };
  } catch (err) {
    return {
      status: err.status ?? 1,
      stdout: String(err.stdout ?? ''),
      stderr: String(err.stderr ?? ''),
    };
  }
}

function makeJoint(name, parentId, y = 0) {
  return {
    name,
    parentId,
    pivotLocal: { x: 0, y, z: 0 },
    position: { x: 0, y, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: name === 'root' ? [] : [{ positions: new Float32Array([0, 0, 0]) }],
    isBone: true,
  };
}

function makeMockHandle(opts = {}) {
  const {
    id = 'c2_test_beast',
    archetype = 'quadruped',
    special = 'graze',
    availableActions = BASE_ACTIONS,
    variants = { clips: [] },
    withEars = true,
    duplicateEars = false,
    emptyPose = false,
    nonFinitePose = false,
    moveRoot = false,
    throwAnimate = false,
    throwBindMotion = false,
    mutateSourceOnClone = false,
    emptyClonePose = false,
    confirmDispose = true,
    oral = null,
    limitsDiagnostics = [],
    motionFit = SAMPLE_FIT,
    log = null,
    lodLevel = 0,
    legacyWrappers,
  } = opts;
  const sharedEar = makeJoint('ear_L', 'head', 0.1);
  const joints = {
    root: makeJoint('root', null, 0),
    torso: makeJoint('torso', 'root', 0.4),
    head: makeJoint('head', 'torso', 0.3),
    jaw: makeJoint('jaw', 'head', -0.05),
    ...(duplicateEars
      ? { ear_L: sharedEar, ear_R: sharedEar }
      : withEars
        ? { ear_L: makeJoint('ear_L', 'head', 0.1), ear_R: makeJoint('ear_R', 'head', 0.1) }
        : {}),
    leg_FL_upper: makeJoint('leg_FL_upper', 'torso', -0.1),
    leg_FL_lower: makeJoint('leg_FL_lower', 'leg_FL_upper', -0.2),
    leg_FR_upper: makeJoint('leg_FR_upper', 'torso', -0.1),
    leg_FR_lower: makeJoint('leg_FR_lower', 'leg_FR_upper', -0.2),
    leg_BL_upper: makeJoint('leg_BL_upper', 'torso', -0.1),
    leg_BL_lower: makeJoint('leg_BL_lower', 'leg_BL_upper', -0.2),
    leg_BR_upper: makeJoint('leg_BR_upper', 'torso', -0.1),
    leg_BR_lower: makeJoint('leg_BR_lower', 'leg_BR_upper', -0.2),
  };
  let disposed = false;
  if (log) log.push(`build:${lodLevel}`);
  const pose = (target, t, clip, isEmpty) => {
    const list = Array.isArray(target) ? target : Object.values(target);
    for (let i = 0; i < list.length; i += 1) {
      const n = list[i];
      if (n.name === 'root') {
        if (moveRoot && !Array.isArray(target)) n.position.y = 0.25;
        continue;
      }
      if (isEmpty) {
        n.rotation.x = 0;
        n.rotation.y = 0;
        n.rotation.z = 0;
        continue;
      }
      if (nonFinitePose && !Array.isArray(target) && n.name === 'head') {
        n.rotation.x = Number.NaN;
        continue;
      }
      const amp = clip === 'run' ? 0.5 : clip === 'walk' ? 0.25 : clip === 'attack' ? 0.4 : clip === 'alert' ? 0.22 : 0.1;
      n.rotation.x = amp * Math.sin(2.3 * t + i * 0.35 + 0.25);
      n.rotation.y = amp * 0.2 * Math.cos(1.6 * t + i * 0.15);
    }
  };
  return {
    assetId: id,
    archetype,
    special,
    lodStep: lodLevel === 0 ? 1 : 2,
    stats: { voxelSizeMeters: 0.02 * (lodLevel + 1) },
    clips: ['idle', 'walk', 'run', 'attack', special],
    availableActions: [...availableActions],
    variants,
    joints,
    motionFit,
    fitted: Boolean(motionFit),
    motionState: motionFit
      ? {
          residuals: [{ id: 'FL', distanceM: 0.0012, normalM: 0.0004, tangentM: 0.0003, angleRad: 0.001 }],
          forage: { reachable: true, residualM: 0.0031, anchorId: 'muzzle' },
        }
      : undefined,
    oral,
    limitsDiagnostics,
    ...(legacyWrappers !== undefined ? { legacyWrappers } : {}),
    get disposed() {
      return disposed;
    },
    animate(t, clip = 'idle') {
      if (throwAnimate) throw new Error('boom_animate');
      pose(joints, t, clip, emptyPose);
      return true;
    },
    bindMotion() {
      if (throwBindMotion) throw new Error('boom_bind');
      const cloneNodes = Object.values(joints).map((n) => ({
        ...n,
        pivotLocal: { ...n.pivotLocal },
        position: { ...n.pivotLocal },
        rotation: { x: 0, y: 0, z: 0 },
      }));
      return {
        handle: { joints: cloneNodes },
        update(t, clip = 'idle') {
          pose(cloneNodes, t, clip, emptyClonePose);
          if (mutateSourceOnClone) joints.head.rotation.x += 0.35;
          return true;
        },
        dispose() {
          if (log) log.push(`clone_dispose:${lodLevel}`);
        },
      };
    },
    dispose() {
      if (confirmDispose) disposed = true;
      if (log) log.push(`dispose:${lodLevel}`);
    },
  };
}

function makeHarness({ packs, sources = {}, provenance = {} }) {
  const records = Object.entries(packs).map(([packId, cfg]) => ({
    packId,
    domain: cfg.domain ?? 'fauna',
    enabled: cfg.enabled !== false,
    modulePath: cfg.modulePath ?? `./${packId}/index.js`,
    baseClassesUsed: cfg.baseClassesUsed ?? ['ArticulatedCreatureSculptBase'],
  }));
  const loadedPacks = [];
  return {
    loadedPacks,
    options: {
      records,
      gitHead: 'test-head',
      provenanceByEntryId: provenance,
      readDescriptor: async (rec) => {
        loadedPacks.push(rec.packId);
        return { packId: rec.packId, domain: rec.domain, entries: packs[rec.packId]?.entries ?? [] };
      },
      loadCatalog: async (recs, reader) => {
        const descriptors = [];
        for (const r of recs) descriptors.push(await reader(r));
        return { descriptors };
      },
      readSourceFile: (_abs, rel) => (rel && Object.prototype.hasOwnProperty.call(sources, rel) ? sources[rel] : null),
    },
  };
}

function makeEntry(id, overrides = {}) {
  return {
    id,
    name: `Creature ${id}`,
    category: 'creature',
    baseClass: 'ArticulatedCreatureSculptBase',
    motionProfile: { archetype: 'quadruped', strideHz: 1.4 },
    motionFit: SAMPLE_FIT,
    availableActions: [...BASE_ACTIONS],
    createInstance: () => ({ id }),
    buildVisual: ({ lodLevel }) => makeMockHandle({ id, lodLevel }),
    ...overrides,
  };
}

test('CLI default usage, --help, --self-check, and invalid flag rejection', () => {
  const bare = runCli([]);
  assert.equal(bare.status, 2);
  assert.match(bare.stdout, /Usage: node scripts\/engineering\/check-creature-actions\.mjs/);
  assert.equal(bare.stderr, '');

  const help = runCli(['--help']);
  assert.equal(help.status, 0);
  assert.match(help.stdout, /--self-check/);
  assert.match(help.stdout, /--assigned/);

  const selfCheck = runCli(['--self-check', '--json']);
  assert.equal(selfCheck.status, 0);
  const parsed = JSON.parse(selfCheck.stdout);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.failed, 0);
  assert.ok(parsed.passed >= 10);

  const bareProbe = runCli(['--probe', '--json']);
  assert.equal(bareProbe.status, 2);
  assert.equal(JSON.parse(bareProbe.stdout).reason, 'probe_requires_scope');

  const conflict = runCli(['--entry', 'cfam_goblin_camp_scavenger', '--inventory', '--json']);
  assert.equal(conflict.status, 2);
  assert.equal(JSON.parse(conflict.stdout).reason, 'conflicting_modes');

  const selfWithScope = runCli(['--self-check', '--probe', '--json']);
  assert.equal(selfWithScope.status, 2);
  assert.equal(JSON.parse(selfWithScope.stdout).reason, 'self_check_disallows_scope_flags');

  const assignedWithPack = runCli(['--assigned', 'foo.json', '--pack', 'pack_a', '--json']);
  assert.equal(assignedWithPack.status, 2);
  assert.equal(JSON.parse(assignedWithPack.stdout).reason, 'pack_flag_disallowed_with_assigned');

  const positional = runCli(['extra_arg', '--json']);
  assert.equal(positional.status, 2);
  assert.equal(JSON.parse(positional.stdout).reason, 'unexpected_positional_arguments');

  const unknownFlag = runCli(['--not-a-flag', '--json']);
  assert.equal(unknownFlag.status, 2);
  assert.equal(JSON.parse(unknownFlag.stdout).reason, 'invalid_args');

  const badLods = runCli(['--entry', 'c2_a', '--lods', '2', '--json']);
  assert.equal(badLods.status, 2);
  assert.equal(JSON.parse(badLods.stdout).reason, 'invalid_lods');

  const badTimes = runCli(['--entry', 'c2_a', '--sample-times=-1', '--json']);
  assert.equal(badTimes.status, 2);
  assert.equal(JSON.parse(badTimes.stdout).reason, 'invalid_sample_times');
});

test('Rejects filename-as-ID, duplicates, packId drift, dangerous keys, empty scope, and non-creatures', async () => {
  const { options } = makeHarness({
    packs: {
      pack_a: {
        entries: [
          makeEntry('c2_alpha'),
          { id: 'c2_house', name: 'House', category: 'building', baseClass: 'CivicBuildingBase', buildVisual: () => ({}) },
        ],
      },
      pack_b: { entries: [makeEntry('c2_beta')] },
      pack_empty: { entries: [] },
    },
  });

  for (const badId of [
    'b6_p2_skeleton_crypt_warden.js',
    'b6_p2_skeleton_crypt_warden',
    'fam_goblin_base',
    'p3f_calico_mouser_cat.js',
    'src/content/packs/fauna/index.js',
    'mastercraftPart1',
    'cfam_boarfolk_base.js',
  ]) {
    const res = await auditCreatureActions({ ...options, mode: 'entry', entryIds: [badId] });
    assert.equal(res.exitCode, 2, `expected exit 2 for ${badId}`);
    assert.ok(res.listErrors.some((e) => e.code === 'filename_as_id'), `expected filename_as_id for ${badId}`);
  }

  const dupEntry = await auditCreatureActions({ ...options, mode: 'entry', entryIds: ['c2_alpha', 'c2_alpha'] });
  assert.equal(dupEntry.exitCode, 2);
  assert.ok(dupEntry.listErrors.some((e) => e.code === 'duplicate_requested_entry'));

  const dupAssigned = await auditCreatureActions({
    ...options,
    mode: 'assigned',
    assigned: [
      { packId: 'pack_a', entryId: 'c2_alpha' },
      { packId: 'pack_b', entryId: 'c2_alpha' },
    ],
  });
  assert.equal(dupAssigned.exitCode, 2);
  assert.ok(dupAssigned.listErrors.some((e) => e.code === 'duplicate_assigned_entry'));

  const missingPackField = await auditCreatureActions({
    ...options,
    mode: 'assigned',
    assigned: ['c2_alpha'],
  });
  assert.equal(missingPackField.exitCode, 2);

  const emptyAssigned = await auditCreatureActions({ ...options, mode: 'assigned', assigned: [] });
  assert.equal(emptyAssigned.exitCode, 2);
  assert.ok(emptyAssigned.listErrors.some((e) => e.code === 'empty_scope'));

  const dangerous = JSON.parse('{"entries":[{"packId":"pack_a","entryId":"c2_alpha"}],"__proto__":{"polluted":true}}');
  const dangerRes = await auditCreatureActions({ ...options, mode: 'assigned', assigned: dangerous });
  assert.equal(dangerRes.exitCode, 2);
  assert.ok(dangerRes.listErrors.some((e) => e.code === 'dangerous_key'));

  const drift = await auditCreatureActions({
    ...options,
    mode: 'assigned',
    assigned: [{ packId: 'pack_a', entryId: 'c2_beta' }],
  });
  assert.equal(drift.exitCode, 1);
  assert.ok(drift.listErrors.some((e) => e.code === 'pack_id_drift' && e.actualPackId === 'pack_b'));

  const unknown = await auditCreatureActions({ ...options, mode: 'entry', entryIds: ['c2_nonexistent'], packId: 'pack_a' });
  assert.equal(unknown.exitCode, 1);
  assert.ok(unknown.listErrors.some((e) => e.code === 'unknown_entry'));

  const nonCreature = await auditCreatureActions({ ...options, mode: 'entry', entryIds: ['c2_house'], packId: 'pack_a' });
  assert.equal(nonCreature.exitCode, 1);
  assert.ok(nonCreature.listErrors.some((e) => e.code === 'not_a_creature'));

  const emptyInv = await auditCreatureActions({ ...options, mode: 'inventory', packId: 'pack_empty' });
  assert.equal(emptyInv.exitCode, 1);
  assert.equal(emptyInv.ok, false);
  assert.ok(emptyInv.listErrors.some((e) => e.code === 'empty_scope'));
});

test('Override deduplication counts once and audits winning source only; sequential probe disposes on throw', async () => {
  const lifecycle = [];
  const { options, loadedPacks } = makeHarness({
    packs: {
      pack_a: {
        entries: [
          makeEntry('c2_overridden', {
            budgetVariant: { availableActions: BASE_ACTIONS },
            buildVisual: ({ lodLevel }) => makeMockHandle({ id: 'c2_overridden', lodLevel, log: lifecycle }),
          }),
          makeEntry('c2_throws_animate', {
            buildVisual: ({ lodLevel }) => makeMockHandle({ id: 'c2_throws_animate', lodLevel, throwAnimate: true, log: lifecycle }),
          }),
          makeEntry('c2_bad_dispose', {
            buildVisual: ({ lodLevel }) => makeMockHandle({ id: 'c2_bad_dispose', lodLevel, confirmDispose: false }),
          }),
          makeEntry('c2_no_build', { buildVisual: undefined }),
        ],
      },
      pack_untouched: { entries: [makeEntry('c2_other')] },
    },
    sources: {
      'src/content/packs/pack_a/fam_old.js':
        "const mouth = oralSculpt(p, {});\nmouth.upper(loft);\n",
      'src/content/packs/pack_a/b6_p2_new.js': [
        "import { oralSculpt } from './o.js';",
        `export const AVAILABLE_ACTIONS = Object.freeze(${JSON.stringify(BASE_ACTIONS)});`,
        'const mouth = oralSculpt(p, {});',
        '// mouth.upper(loft) in a comment must be ignored',
        'const note = "mouth.lower(draw, {}) in a string must be ignored";',
        'loft(p, 0, 10, mouth.upper);',
        'const c = mouth.lower(x, y, z, v, u, depth);',
      ].join('\n'),
    },
    provenance: {
      c2_overridden: {
        baseSource: 'src/content/packs/pack_a/fam_old.js',
        finalSource: 'src/content/packs/pack_a/b6_p2_new.js',
        overrideChain: ['src/content/packs/pack_a/fam_old.js', 'src/content/packs/pack_a/b6_p2_new.js'],
      },
    },
  });

  const staticOnly = await auditCreatureActions({
    ...options,
    mode: 'entry',
    entryIds: ['c2_overridden'],
    packId: 'pack_a',
    probe: false,
  });
  assert.equal(staticOnly.ok, true);
  assert.equal(staticOnly.summary.totalEntries, 1);
  assert.equal(staticOnly.summary.collapsedOverrideSources, 1);
  assert.equal(staticOnly.entries[0].provenance.deduplicatedSourceCount, 2);
  assert.deepEqual(staticOnly.entries[0].findings, []);
  assert.deepEqual(lifecycle, []);
  assert.deepEqual(loadedPacks, ['pack_a']);

  const probed = await auditCreatureActions({
    ...options,
    mode: 'entry',
    entryIds: ['c2_overridden'],
    packId: 'pack_a',
    probe: true,
  });
  assert.equal(probed.ok, true);
  assert.deepEqual(lifecycle, [
    'build:0',
    'clone_dispose:0',
    'dispose:0',
    'build:1',
    'clone_dispose:1',
    'dispose:1',
  ]);
  const walkSample = probed.entries[0].evidence.probe.lods[0].sampledClips.find((s) => s.clip === 'walk');
  assert.equal(walkSample.anchorResiduals.status, 'measured');
  assert.equal(walkSample.anchorResiduals.values.maxSupportDistanceM, 0.0012);

  lifecycle.length = 0;
  const threw = await auditCreatureActions({
    ...options,
    mode: 'entry',
    entryIds: ['c2_throws_animate'],
    packId: 'pack_a',
    probe: true,
  });
  assert.equal(threw.ok, false);
  assert.ok(threw.entries[0].findings.some((f) => f.code === 'animate_threw'));
  assert.ok(lifecycle.includes('dispose:0'));
  assert.ok(lifecycle.includes('dispose:1'));

  const badDisp = await auditCreatureActions({
    ...options,
    mode: 'entry',
    entryIds: ['c2_bad_dispose'],
    packId: 'pack_a',
    probe: true,
    lods: [0],
  });
  assert.equal(badDisp.ok, false);
  assert.ok(badDisp.entries[0].findings.some((f) => f.code === 'dispose_not_confirmed'));

  const noBuild = await auditCreatureActions({
    ...options,
    mode: 'entry',
    entryIds: ['c2_no_build'],
    packId: 'pack_a',
    probe: true,
  });
  assert.equal(noBuild.ok, false);
  assert.ok(noBuild.entries[0].findings.some((f) => f.code === 'probe_not_built'));
});

test('Detects empty pose, non-finite pose, root move, duplicate bilateral ears, empty clone, and variant stripping', async () => {
  const { options } = makeHarness({
    packs: {
      pack_a: {
        entries: [
          makeEntry('c2_empty', { buildVisual: ({ lodLevel }) => makeMockHandle({ id: 'c2_empty', lodLevel, emptyPose: true }) }),
          makeEntry('c2_nan', { buildVisual: ({ lodLevel }) => makeMockHandle({ id: 'c2_nan', lodLevel, nonFinitePose: true }) }),
          makeEntry('c2_root', { buildVisual: ({ lodLevel }) => makeMockHandle({ id: 'c2_root', lodLevel, moveRoot: true }) }),
          makeEntry('c2_dupears', { buildVisual: ({ lodLevel }) => makeMockHandle({ id: 'c2_dupears', lodLevel, duplicateEars: true }) }),
          makeEntry('c2_emptyclone', { buildVisual: ({ lodLevel }) => makeMockHandle({ id: 'c2_emptyclone', lodLevel, emptyClonePose: true }) }),
          makeEntry('c2_stripped', {
            buildVisual: ({ lodLevel }) => makeMockHandle({
              id: 'c2_stripped',
              lodLevel,
              variants: { hearing: 'deer', clips: ['alert'] },
              availableActions: BASE_ACTIONS,
            }),
          }),
          makeEntry('c2_conflict_limits', {
            buildVisual: ({ lodLevel }) => makeMockHandle({
              id: 'c2_conflict_limits',
              lodLevel,
              limitsDiagnostics: [{ scope: 'limits', target: 'head', reason: 'conflicting_joint_limits', detail: 'conflict' }],
            }),
          }),
          makeEntry('c2_family_missing', {
            motionProfile: { archetype: 'biped', strideHz: 1.4 },
            creatureFamily: { version: 1, id: 'skeleton', ranks: ['common'], forms: ['base'], looks: [] },
            availableActions: families.byCard.skeleton.availableActions.filter((k) => k !== 'attack_charge'),
            budgetVariant: { availableActions: [...families.byCard.skeleton.availableActions] },
            buildVisual: ({ lodLevel }) => makeMockHandle({
              id: 'c2_family_missing',
              lodLevel,
              archetype: 'biped',
              special: 'roar',
              availableActions: families.byCard.skeleton.availableActions.filter((k) => k !== 'attack_charge'),
            }),
          }),
        ],
      },
    },
    sources: {
      'src/content/packs/pack_a/b6_p2_stripped.js':
        `export const AVAILABLE_ACTIONS = Object.freeze(${JSON.stringify([...BASE_ACTIONS, 'alert', 'attack_thrust'])});\n`,
    },
    provenance: {
      c2_stripped: { finalSource: 'src/content/packs/pack_a/b6_p2_stripped.js' },
    },
  });

  const checkOne = async (id, expectedCode, expectedBucket) => {
    const res = await auditCreatureActions({ ...options, mode: 'entry', entryIds: [id], packId: 'pack_a', probe: true, lods: [0] });
    assert.equal(res.exitCode, 1, `${id} should fail`);
    const hit = res.entries[0].findings.find((f) => f.code === expectedCode);
    assert.ok(hit, `${id} missing ${expectedCode}; got ${res.entries[0].findings.map((f) => f.code).join(',')}`);
    if (expectedBucket) assert.equal(hit.bucket, expectedBucket);
    return res;
  };

  await checkOne('c2_empty', 'empty_pose', 'core_driver');
  await checkOne('c2_nan', 'non_finite_pose', 'core_driver');
  await checkOne('c2_root', 'root_moved_during_pose', 'core_driver');
  const de = await checkOne('c2_dupears', 'duplicate_bilateral_ears', 'asset_rework');
  assert.equal(de.entries[0].ears.status, 'duplicate_bilateral_ears');
  await checkOne('c2_emptyclone', 'clone_empty_pose', 'core_driver');
  const st = await checkOne('c2_stripped', 'stripped_variant', 'core_driver');
  assert.ok(st.entries[0].findings.some((f) => f.code === 'stripped_variant_or_conditional'));
  await checkOne('c2_conflict_limits', 'conflicting_joint_limits', 'calibration');
  const fm = await checkOne('c2_family_missing', 'missing_required_base_clip', 'calibration');
  assert.equal(fm.entries[0].findings.find((f) => f.code === 'missing_required_base_clip').wasInBudgetVariant, true);
});

test('Inventory mode deduplicates cross-pack collisions and separates non-creature motion counts and cohorts', async () => {
  const { options } = makeHarness({
    packs: {
      pack_a: {
        entries: [
          makeEntry('c2_one'),
          makeEntry('c2_dup'),
          {
            id: 'c2_relic_moving',
            name: 'Relic',
            category: 'artifact',
            baseClass: 'IsekaiRelicAndGuildArtifactBase',
            motionProfile: { archetype: 'floating_ethereal' },
            availableActions: ['idle'],
            buildVisual: () => ({}),
          },
        ],
      },
      pack_b: { entries: [makeEntry('c2_dup')] },
      pack_fauna_creature_families_expansion: {
        enabled: false,
        entries: [makeEntry('cfam_exp_one')],
      },
    },
  });

  const inv = await auditCreatureActions({ ...options, mode: 'inventory', includeDisabled: true });
  assert.equal(inv.exitCode, 1);
  assert.equal(inv.summary.totalEntries, 3);
  assert.equal(inv.summary.nonCreatureMotionCount, 1);
  assert.equal(inv.summary.cohorts.enabledLegacy, 2);
  assert.equal(inv.summary.cohorts.expansion, 1);
  assert.ok(inv.listErrors.some((e) => e.code === 'duplicate_catalog_entry' && e.entryId === 'c2_dup'));
  assert.equal(inv.baseline.snapshotStatus, 'missing_baseline_snapshot');
});

test('Deterministic sorting, --baseline diff, --baseline-snapshot, and stdout-only --assigned CLI flow', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 't21-action-audit-'));
  try {
    const assignedFile = path.join(tmpDir, 'assigned.json');
    fs.writeFileSync(
      assignedFile,
      JSON.stringify({
        waveId: 'test-wave',
        entries: [
          { packId: 'pack_fauna_creature_families_core', entryId: 'cfam_slime_mire_gel' },
          { packId: 'pack_fauna_creature_families_core', entryId: 'cfam_goblin_elite_hierarchy' },
          { packId: 'pack_fauna_creature_families_core', entryId: 'cfam_skeleton_crypt_warden' },
        ],
      }),
      'utf8'
    );

    const run1 = runCli(['--assigned', assignedFile, '--json']);
    const run2 = runCli(['--assigned', assignedFile, '--json']);
    assert.equal(run1.status, 1);
    assert.equal(run1.stderr, '');
    assert.equal(run1.stdout, run2.stdout, 'JSON output must be byte-deterministic');

    const report = JSON.parse(run1.stdout);
    assert.equal(report.summary.loadedPackCount, 1);
    assert.equal(report.summary.totalEntries, 3);
    assert.equal(report.summary.collapsedOverrideSources, 3);
    assert.deepEqual(
      report.entries.map((e) => e.entryId),
      ['cfam_goblin_elite_hierarchy', 'cfam_skeleton_crypt_warden', 'cfam_slime_mire_gel']
    );

    const goblin = report.entries[0];
    assert.equal(goblin.provenance.baseSource, 'src/content/packs/fauna/creature_families_core/fam_goblin_elite.js');
    assert.equal(goblin.provenance.finalSource, 'src/content/packs/fauna/creature_families_core/b6_p2_goblin_elite_hierarchy.js');
    assert.equal(goblin.provenance.overridden, true);

    const skeleton = report.entries[1];
    assert.ok(skeleton.findings.some((f) => f.code === 'missing_required_base_clip' && f.target === 'attack_charge'));

    const slime = report.entries[2];
    assert.ok(slime.findings.some((f) => f.code === 'missing_required_base_clip' && f.target === 'graze'));

    // Save baseline report with an extra prior finding on goblin and an extra removed ID, then diff.
    const baselinePath = path.join(tmpDir, 'baseline.json');
    const prior = structuredClone(report);
    prior.entries[0].findings.push({
      code: 'reversed_oral_call',
      severity: 'error',
      bucket: 'asset_rework',
      target: 'mouth.upper',
      lod: null,
      detail: 'synthetic prior defect',
    });
    prior.entries[0].status = 'failed';
    prior.entries.push({ entryId: 'c2_removed_legacy', status: 'passed', findings: [] });
    fs.writeFileSync(baselinePath, JSON.stringify(prior), 'utf8');

    const snapPath = path.join(tmpDir, 'snapshot.json');
    fs.writeFileSync(snapPath, JSON.stringify({ ids: ['cfam_goblin_elite_hierarchy', 'cfam_skeleton_crypt_warden', 'cfam_slime_mire_gel'] }), 'utf8');

    const diffRun = runCli(['--assigned', assignedFile, '--baseline', baselinePath, '--baseline-snapshot', snapPath, '--json']);
    assert.equal(diffRun.status, 1);
    const diffReport = JSON.parse(diffRun.stdout);
    assert.equal(diffReport.baseline.snapshotStatus, 'exact_match');
    assert.deepEqual(diffReport.diff.removedIds, ['c2_removed_legacy']);
    assert.deepEqual(diffReport.diff.retestedIds, ['cfam_goblin_elite_hierarchy', 'cfam_skeleton_crypt_warden', 'cfam_slime_mire_gel']);
    assert.ok(diffReport.diff.fixedFindings.some((f) => f.entryId === 'cfam_goblin_elite_hierarchy' && f.code === 'reversed_oral_call'));
    assert.ok(diffReport.diff.statusChanges.some((s) => s.entryId === 'cfam_goblin_elite_hierarchy' && s.from === 'failed' && s.to === 'passed'));

    const text = formatCreatureActionReport(diffReport);
    assert.match(text, /diff \|/);
    assert.match(text, /snapshot \| expected=3 matched=3 missing=0 added=0/);
    assert.equal(/\s\u00b7|\u00b7\s/.test(text), false);

    // Drift detection via --assigned on real catalog
    const driftFile = path.join(tmpDir, 'drift.json');
    fs.writeFileSync(driftFile, JSON.stringify([{ packId: 'pack_fauna_creature_families_core', entryId: 'c2_pet_calico_mouser_cat' }]), 'utf8');
    const driftRun = runCli(['--assigned', driftFile, '--json']);
    assert.equal(driftRun.status, 1);
    const driftReport = JSON.parse(driftRun.stdout);
    assert.ok(driftReport.listErrors.some((e) => e.code === 'pack_id_drift' && e.actualPackId === 'pack_c2_pets_companions'));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Real catalog static and targeted probe diagnostics (oral, jointLimits, bindMotion, ears, disabled expansion)', async () => {
  // 1-arg reversed oral (p3f) & jointLimits
  const pets = await auditCreatureActions({
    mode: 'entry',
    entryIds: ['c2_pet_calico_mouser_cat', 'c5_pet_courtyard_yellow_hound'],
    packId: 'pack_c2_pets_companions',
    probe: false,
  });
  assert.equal(pets.exitCode, 1);
  assert.equal(pets.summary.loadedPackCount, 1);
  const cat = pets.entries.find((e) => e.entryId === 'c2_pet_calico_mouser_cat');
  assert.deepEqual(cat.findings.filter((f) => f.code === 'reversed_oral_call').map((f) => f.line).sort((a, b) => a - b), [298, 317]);
  const hound = pets.entries.find((e) => e.entryId === 'c5_pet_courtyard_yellow_hound');
  assert.ok(hound.findings.some((f) => f.code === 'deprecated_joint_limits' && f.line === 298));

  // 2-arg reversed oral (b6_p2)
  const drake = await auditCreatureActions({
    mode: 'entry',
    entryIds: ['c11_mhb_mon_windblade_horned_drake'],
    probe: false,
  });
  assert.equal(drake.exitCode, 1);
  assert.equal(drake.summary.loadedPackCount, 1);
  assert.deepEqual(
    drake.entries[0].findings.filter((f) => f.code === 'reversed_oral_call').map((f) => f.line).sort((a, b) => a - b),
    [398, 448]
  );

  // Disabled expansion pack vs explicit --include-disabled --probe
  const disabled = await auditCreatureActions({ mode: 'entry', entryIds: ['cfam_boarfolk_base'], probe: false });
  assert.equal(disabled.exitCode, 1);
  assert.equal(disabled.summary.loadedPackCount, 0);
  assert.equal(disabled.entries[0].packLoaded, false);
  assert.equal(disabled.entries[0].ears.status, 'unverified');
  assert.equal(disabled.entries[0].ears.reason, 'pack_not_loaded');
  assert.match(formatCreatureActionReport(disabled), /family=unloaded/);

  const exp = await auditCreatureActions({
    mode: 'entry',
    entryIds: ['cfam_boarfolk_base', 'cfam_ghost_base'],
    includeDisabled: true,
    probe: true,
    lods: [0, 1],
  });
  assert.equal(exp.exitCode, 0);
  const boar = exp.entries.find((e) => e.entryId === 'cfam_boarfolk_base');
  assert.equal(boar.packEnabled, false);
  assert.equal(boar.cohort, 'expansion');
  assert.equal(boar.family.id, 'boarfolk');
  assert.equal(boar.family.matchedReachableCount, 6);
  assert.equal(boar.family.totalFamilyReachableCount, 26);
  assert.equal(boar.ears.status, 'present');
  assert.equal(boar.evidence.probe.lods[0].disposedConfirmed, true);
  assert.equal(boar.evidence.probe.lods[1].disposedConfirmed, true);
  assert.ok(boar.evidence.probe.lods[0].signaturePrimitives.some((s) => s.primitive === 'sniff' && s.status === 'supported'));
  assert.ok(boar.evidence.probe.lods[0].signaturePrimitives.some((s) => s.primitive === 'claim' && s.status === 'context_required'));

  const ghost = exp.entries.find((e) => e.entryId === 'cfam_ghost_base');
  assert.equal(ghost.ears.status, 'missing_independent_ears');
  assert.ok(ghost.findings.some((f) => f.code === 'oral_tip_before_back'));

  // Spotted deer (alert preserved + measured residuals), pond frog (non-family, earless -> no false rework), hedgehog & goat (bindMotion bug)
  const fauna = await auditCreatureActions({
    mode: 'entry',
    entryIds: ['c5_fau_forest_spotted_deer', 'c2_fauna_pond_green_frog', 'c5_fau_thicket_hedgehog'],
    packId: 'pack_c2_fauna_natural_wildlife',
    probe: true,
    lods: [1],
  });
  assert.equal(fauna.exitCode, 1);
  const deer = fauna.entries.find((e) => e.entryId === 'c5_fau_forest_spotted_deer');
  assert.equal(deer.status, 'passed');
  assert.equal(deer.ears.status, 'present');
  assert.ok(deer.evidence.probe.lods[0].actionsDiff.variantClips.includes('alert'));
  assert.deepEqual(deer.evidence.probe.lods[0].actionsDiff.strippedVariants, []);
  const deerGraze = deer.evidence.probe.lods[0].sampledClips.find((s) => s.clip === 'graze');
  assert.equal(deerGraze.anchorResiduals.status, 'measured');
  assert.equal(typeof deerGraze.anchorResiduals.values.forage_residualM, 'number');

  const frog = fauna.entries.find((e) => e.entryId === 'c2_fauna_pond_green_frog');
  assert.equal(frog.family, null);
  assert.equal(frog.status, 'passed');
  assert.equal(frog.ears.status, 'missing_independent_ears');
  assert.equal(frog.primaryBucket, null);

  const hedgehog = fauna.entries.find((e) => e.entryId === 'c5_fau_thicket_hedgehog');
  assert.equal(hedgehog.status, 'failed');
  assert.ok(hedgehog.findings.some((f) => f.code === 'bind_motion_uses_source_joints' && f.line === 308));
  assert.ok(hedgehog.findings.some((f) => f.code === 'clone_mutated_source_joints' && f.lod === 1));
  assert.equal(hedgehog.findings.some((f) => f.code === 'unproven_legacy_wrapper' && f.target === 'curl'), false);

  const goat = await auditCreatureActions({
    mode: 'entry',
    entryIds: ['c5_fau_cliff_mountain_goat'],
    packId: 'pack_c2_fauna_natural_wildlife',
    probe: false,
  });
  assert.equal(goat.exitCode, 1);
  assert.ok(goat.entries[0].findings.some((f) => f.code === 'bind_motion_uses_source_joints' && f.line === 343));
});

test('WP-22O: CLI consumes packs/index.js proof, resolveAppendages, and samples literal special fifth slot', async () => {
  const libSrc = fs.readFileSync(path.join(REPO_ROOT, 'scripts/engineering/lib/creature-actions.mjs'), 'utf8');
  assert.match(libSrc, /from '\.\.\/\.\.\/\.\.\/src\/content\/packs\/index\.js'/);
  assert.match(libSrc, /from '\.\.\/\.\.\/\.\.\/src\/core\/creature_motion\/AppendageChains\.js'/);
  assert.equal(libSrc.includes('phase2Wire.js'), false, 'CLI lib must consume public packs/index.js barrel');

  const makeCrabJoints = (opts = {}) => {
    const shared = opts.sharedRef ? makeJoint('pincer_L_base', 'torso', 0.1) : null;
    return {
      root: makeJoint('root', null, 0),
      torso: makeJoint('torso', 'root', 0.4),
      head: makeJoint('head', 'torso', 0.3),
      pincer_L_base: shared ?? { ...makeJoint('pincer_L_base', 'torso', 0.1), ...(opts.emptyL ? { empty: true } : {}) },
      pincer_L_tip: makeJoint('pincer_L_tip', 'pincer_L_base', 0.1),
      pincer_R_base: shared ?? makeJoint('pincer_R_base', 'torso', 0.1),
      pincer_R_tip: makeJoint('pincer_R_tip', 'pincer_R_base', 0.1),
      antenna_L: makeJoint('antenna_L', 'head', 0.1),
      antenna_R: makeJoint('antenna_R', 'head', 0.1),
    };
  };

  const makeCrabHandle = (id, opts = {}) => {
    const base = makeMockHandle({
      id,
      archetype: 'crustacean_arachnid',
      special: 'scuttle',
      availableActions: ['idle', 'walk', 'run', 'attack', 'special', 'signal'],
      withEars: false,
      motionFit: null,
    });
    const joints = makeCrabJoints(opts);
    return Object.assign(base, {
      joints,
      implementations: ['base', 'social'],
      ...(opts.chains !== undefined ? { chains: opts.chains } : {}),
      ...(opts.appendageChains !== undefined ? { appendageChains: opts.appendageChains } : {}),
      animate(t, clip = 'idle') {
        const list = Object.values(joints);
        for (let i = 0; i < list.length; i += 1) {
          if (list[i].name === 'root') continue;
          const amp = clip === 'run' ? 0.5 : clip === 'walk' ? 0.3 : clip === 'attack' ? 0.4 : clip === 'scuttle' ? 0.35 : 0.1;
          list[i].rotation.x = amp * Math.sin(2 * t + i * 0.3 + 0.2);
        }
        return true;
      },
      bindMotion: undefined,
    });
  };

  const makeSpecialHandle = (id, archetype, { special = 'special', emptySpecial = false, availableActions = ['idle', 'walk', 'run', 'attack', 'special'] } = {}) => {
    const base = makeMockHandle({
      id,
      archetype,
      special,
      availableActions,
      withEars: false,
      motionFit: null,
    });
    return Object.assign(base, {
      animate(t, clip = 'idle') {
        const list = Object.values(base.joints);
        for (let i = 0; i < list.length; i += 1) {
          if (list[i].name === 'root') continue;
          if (emptySpecial && clip === 'special') {
            list[i].rotation.x = 0;
            list[i].rotation.y = 0;
            list[i].rotation.z = 0;
            continue;
          }
          const amp = clip === 'special' ? 0.42 : clip === 'run' ? 0.5 : clip === 'walk' ? 0.25 : clip === 'attack' ? 0.35 : 0.1;
          list[i].rotation.x = amp * Math.sin(2.1 * t + i * 0.25 + 0.3);
        }
        return true;
      },
      bindMotion: undefined,
    });
  };

  const { options } = makeHarness({
    packs: {
      pack_o: {
        entries: [
          makeEntry('c2_crab_ok', {
            motionProfile: { archetype: 'crustacean_arachnid', strideHz: 1.5 },
            motionFit: null,
            availableActions: ['idle', 'walk', 'run', 'attack', 'special'],
            buildVisual: () => makeCrabHandle('c2_crab_ok'),
          }),
          makeEntry('c2_crab_bool', {
            motionProfile: { archetype: 'crustacean_arachnid', strideHz: 1.5 },
            motionFit: null,
            availableActions: ['idle', 'walk', 'run', 'attack', 'special'],
            buildVisual: () => makeCrabHandle('c2_crab_bool', { chains: { appendages: true } }),
          }),
          makeEntry('c2_crab_mismatch', {
            motionProfile: { archetype: 'crustacean_arachnid', strideHz: 1.5 },
            motionFit: null,
            availableActions: ['idle', 'walk', 'run', 'attack', 'special'],
            buildVisual: () => makeCrabHandle('c2_crab_mismatch', {
              chains: { appendages: ['antenna_L'] },
              appendageChains: [['antenna_L'], ['antenna_R']],
            }),
          }),
          makeEntry('c2_crab_empty', {
            motionProfile: { archetype: 'crustacean_arachnid', strideHz: 1.5 },
            motionFit: null,
            availableActions: ['idle', 'walk', 'run', 'attack', 'special'],
            buildVisual: () => makeCrabHandle('c2_crab_empty', {
              emptyL: true,
              chains: { appendages: ['pincer_L_base', 'pincer_L_tip'] },
            }),
          }),
          makeEntry('c2_crab_shared', {
            motionProfile: { archetype: 'crustacean_arachnid', strideHz: 1.5 },
            motionFit: null,
            availableActions: ['idle', 'walk', 'run', 'attack', 'special'],
            buildVisual: () => makeCrabHandle('c2_crab_shared', {
              sharedRef: true,
              chains: { appendages: ['pincer_L_base', 'pincer_R_base'] },
              appendageChains: [['pincer_L_base'], ['pincer_R_base']],
            }),
          }),
          makeEntry('c2_serp_ok', {
            motionProfile: { archetype: 'serpentine', strideHz: 1.2 },
            motionFit: null,
            availableActions: ['idle', 'walk', 'run', 'attack', 'special'],
            buildVisual: () => makeSpecialHandle('c2_serp_ok', 'serpentine'),
          }),
          makeEntry('c2_float_empty', {
            motionProfile: { archetype: 'floating_ethereal', strideHz: 1.2 },
            motionFit: null,
            availableActions: ['idle', 'walk', 'run', 'attack', 'special'],
            buildVisual: () => makeSpecialHandle('c2_float_empty', 'floating_ethereal', { emptySpecial: true }),
          }),
          makeEntry('c2_float_spoof_pulse', {
            motionProfile: { archetype: 'floating_ethereal', strideHz: 1.2 },
            motionFit: null,
            availableActions: ['idle', 'walk', 'run', 'attack', 'special'],
            buildVisual: () => makeSpecialHandle('c2_float_spoof_pulse', 'floating_ethereal', { special: 'pulse' }),
          }),
        ],
      },
    },
  });

  const okRes = await auditCreatureActions({ ...options, mode: 'entry', entryIds: ['c2_crab_ok'], packId: 'pack_o', probe: true, lods: [0] });
  assert.equal(okRes.exitCode, 0, JSON.stringify(okRes.entries[0].findings));
  const okLod = okRes.entries[0].evidence.probe.lods[0];
  assert.equal(okLod.appendages.ok, true);
  assert.ok(okLod.actionsDiff.previewPlayable.includes('signal'));

  for (const [id, expectedCode] of [
    ['c2_crab_bool', 'invalid_chain'],
    ['c2_crab_mismatch', 'coverage_mismatch'],
    ['c2_crab_empty', 'empty_bone'],
    ['c2_crab_shared', 'duplicate_bone'],
  ]) {
    const res = await auditCreatureActions({ ...options, mode: 'entry', entryIds: [id], packId: 'pack_o', probe: true, lods: [0] });
    assert.equal(res.exitCode, 1, `${id} must fail`);
    const lod = res.entries[0].evidence.probe.lods[0];
    assert.equal(lod.appendages.ok, false, `${id} appendage proof must fail`);
    assert.equal(lod.appendages.reason, expectedCode, `${id} expected ${expectedCode}`);
    assert.equal(lod.actionsDiff.previewPlayable.includes('signal'), false, `${id} must reject signal`);
    assert.ok(res.entries[0].findings.some((f) => f.code === expectedCode && f.target === 'appendages'));
  }

  const serpRes = await auditCreatureActions({ ...options, mode: 'entry', entryIds: ['c2_serp_ok'], packId: 'pack_o', probe: true, lods: [0] });
  assert.equal(serpRes.exitCode, 0, JSON.stringify(serpRes.entries[0].findings));
  const serpSample = serpRes.entries[0].evidence.probe.lods[0].sampledClips.find((s) => s.clip === 'special');
  assert.ok(serpSample, 'serpentine special fifth slot must be sampled');
  assert.equal(serpSample.emptyPose, false);

  const emptyRes = await auditCreatureActions({ ...options, mode: 'entry', entryIds: ['c2_float_empty'], packId: 'pack_o', probe: true, lods: [0] });
  assert.equal(emptyRes.exitCode, 1);
  assert.ok(emptyRes.entries[0].findings.some((f) => f.code === 'empty_pose' && f.target === 'special'));

  const spoofRes = await auditCreatureActions({ ...options, mode: 'entry', entryIds: ['c2_float_spoof_pulse'], packId: 'pack_o', probe: true, lods: [0] });
  assert.ok(spoofRes.entries[0].findings.some((f) => f.code === 'unproven_legacy_wrapper' && f.target === 'pulse'));
});
