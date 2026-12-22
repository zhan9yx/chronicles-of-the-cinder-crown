import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  MOTION_PROGRAM_CONTRACT_ID,
  MOTION_V2_DIAGNOSTIC_CODES,
  MOTION_V2_SCHEMA_VERSION,
  MotionCompileError,
  eulerXyzToQuaternion,
  validateMotionProgramIntegrity,
} from '../scripts/export/lib/motion-contract.mjs';
import {
  DEFAULT_GODOT_PROGRAM_PATH,
  DEFAULT_MOTION_SOURCE_DIR,
  DEFAULT_PUBLIC_PROGRAM_PATH,
  REPO_ROOT,
  checkCompiledMotionProgram,
  compileMotionProgram,
  loadMotionSourceBundle,
  writeCompiledMotionProgram,
} from '../scripts/export/lib/motion-v2-compiler.mjs';
import { runCompileMotionProgramCli } from '../scripts/export/compile-motion-program.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLI_PATH = path.join(REPO_ROOT, 'scripts', 'export', 'compile-motion-program.mjs');

function cloneInputs() {
  const loaded = loadMotionSourceBundle(DEFAULT_MOTION_SOURCE_DIR);
  return structuredClone({
    archetypes: loaded.archetypes,
    clades: loaded.clades,
    rom: loaded.rom,
    templatesV1: loaded.templatesV1,
    rigTopologies: loaded.rigTopologies,
    jointAliases: loaded.jointAliases,
    layerMasks: loaded.layerMasks,
    activityMapping: loaded.activityMapping,
    v2Templates: loaded.v2Templates,
    optionalProfiles: loaded.optionalProfiles,
    optionalV2ExtensionsLoaded: loaded.optionalV2ExtensionsLoaded,
    inputDigests: loaded.inputDigests,
  });
}

function makeValidV2AvianRestTemplate(overrides = {}) {
  return {
    id: 'avian_tucked_rest',
    activityId: 'avian_tucked_rest',
    category: 'posture_rest',
    allowedTopologies: ['avian'],
    units: { angle: 'radian', distance: 'meter', time: 'ms' },
    durationMs: 2400,
    loop: true,
    layerId: 'posture_rest',
    channels: {
      pelvis: { ty: [[0, -0.09], [0.5, -0.095], [1, -0.09]] },
      torso: { rx: [[0, 0.14], [0.5, 0.16], [1, 0.14]] },
      neck: { rx: [[0, -0.18], [0.5, -0.2], [1, -0.18]] },
      head: { rx: [[0, 0.12], [0.5, 0.14], [1, 0.12]] },
      leg_L_upper: { rx: [[0, 0.45], [1, 0.45]] },
      leg_R_upper: { rx: [[0, 0.45], [1, 0.45]] },
      leg_L_lower: { rx: [[0, -1.45], [1, -1.45]] },
      leg_R_lower: { rx: [[0, -1.45], [1, -1.45]] },
      foot_L: { rx: [[0, 0.2], [1, 0.2]] },
      foot_R: { rx: [[0, 0.2], [1, 0.2]] },
    },
    ...overrides,
  };
}

function makeValidV2QuadrupedGallopTemplate(overrides = {}) {
  return {
    id: 'quadruped_gallop_transverse',
    activityId: 'quadruped_gallop_transverse',
    category: 'locomotion',
    allowedTopologies: ['equine', 'ruminant'],
    units: { angle: 'radian', distance: 'meter', time: 'ms' },
    durationMs: 520,
    loop: true,
    layerId: 'base_locomotion',
    channels: {
      pelvis: { ty: [[0, -0.03], [0.5, 0.04], [1, -0.03]] },
      spine: { rx: [[0, -0.12], [0.5, 0.12], [1, -0.12]] },
      torso: { rx: [[0, -0.1], [0.5, 0.1], [1, -0.1]] },
      leg_FL_upper: { rx: [[0, -0.5], [0.5, 0.3], [1, -0.5]] },
      leg_FR_upper: { rx: [[0, -0.4], [0.5, 0.35], [1, -0.4]] },
      leg_FL_lower: { rx: [[0, 0.2], [0.5, 1.1], [1, 0.2]] },
      leg_FR_lower: { rx: [[0, 0.25], [0.5, 1.05], [1, 0.25]] },
      foot_FL: { rx: [[0, -0.15], [0.5, 0.2], [1, -0.15]] },
      foot_FR: { rx: [[0, -0.15], [0.5, 0.2], [1, -0.15]] },
      leg_BL_upper: { rx: [[0, 0.35], [0.5, -0.45], [1, 0.35]] },
      leg_BR_upper: { rx: [[0, 0.3], [0.5, -0.4], [1, 0.3]] },
      leg_BL_lower: { rx: [[0, -0.3], [0.5, -1.1], [1, -0.3]] },
      leg_BR_lower: { rx: [[0, -0.35], [0.5, -1.05], [1, -0.35]] },
      foot_BL: { rx: [[0, -0.1], [0.5, 0.25], [1, -0.1]] },
      foot_BR: { rx: [[0, -0.1], [0.5, 0.25], [1, -0.1]] },
    },
    ...overrides,
  };
}

function makeValidV2HumanoidWalkTemplate(overrides = {}) {
  return {
    id: 'humanoid_walk',
    activityId: 'humanoid_walk',
    category: 'locomotion',
    allowedTopologies: ['humanoid'],
    units: { angle: 'radian', distance: 'meter', time: 'ms' },
    durationMs: 1050,
    loop: true,
    layerId: 'base_locomotion',
    channels: {
      pelvis: { ty: [[0, -0.02], [0.5, 0.02], [1, -0.02]] },
      spine: { ry: [[0, -0.08], [0.5, 0.08], [1, -0.08]] },
      chest: { ry: [[0, 0.1], [0.5, -0.1], [1, 0.1]] },
      upperArm_L_placeholder: undefined,
      'upperArm.L': { rx: [[0, 0.3], [0.5, -0.3], [1, 0.3]] },
      'upperArm.R': { rx: [[0, -0.3], [0.5, 0.3], [1, -0.3]] },
      'forearm.L': { rx: [[0, -0.35], [0.5, -0.2], [1, -0.35]] },
      'forearm.R': { rx: [[0, -0.2], [0.5, -0.35], [1, -0.2]] },
      'thigh.L': { rx: [[0, -0.4], [0.5, 0.3], [1, -0.4]] },
      'thigh.R': { rx: [[0, 0.3], [0.5, -0.4], [1, 0.3]] },
      'shin.L': { rx: [[0, 0.2], [0.5, 0.9], [1, 0.2]] },
      'shin.R': { rx: [[0, 0.9], [0.5, 0.2], [1, 0.9]] },
      'foot.L': { rx: [[0, -0.15], [0.5, 0.15], [1, -0.15]] },
      'foot.R': { rx: [[0, 0.15], [0.5, -0.15], [1, 0.15]] },
    },
    ...overrides,
  };
}

function cleanChannels(tpl) {
  const next = { ...tpl, channels: { ...tpl.channels } };
  for (const [k, v] of Object.entries(next.channels)) {
    if (v === undefined) delete next.channels[k];
  }
  return next;
}

test('determinism and byte-identical parity between godot and public motion_program.v2.json + --check CLI', () => {
  const first = compileMotionProgram({ repoRoot: REPO_ROOT });
  const second = compileMotionProgram({ repoRoot: REPO_ROOT });

  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  assert.equal(first.programDigest, second.programDigest);
  assert.equal(first.serializedJson, second.serializedJson);

  assert.equal(fs.existsSync(DEFAULT_GODOT_PROGRAM_PATH), true);
  assert.equal(fs.existsSync(DEFAULT_PUBLIC_PROGRAM_PATH), true);

  const godotBuf = fs.readFileSync(DEFAULT_GODOT_PROGRAM_PATH);
  const publicBuf = fs.readFileSync(DEFAULT_PUBLIC_PROGRAM_PATH);
  assert.equal(Buffer.compare(godotBuf, publicBuf), 0, 'godot and public outputs must be byte-identical');
  assert.equal(
    Buffer.compare(godotBuf, Buffer.from(first.serializedJson, 'utf8')),
    0,
    'on-disk output must match fresh compilation byte-for-byte'
  );

  const parsedGodot = JSON.parse(godotBuf.toString('utf8'));
  const integrity = validateMotionProgramIntegrity(parsedGodot);
  assert.equal(integrity.ok, true);
  assert.equal(integrity.computedDigest, first.programDigest);

  const check = checkCompiledMotionProgram({ repoRoot: REPO_ROOT });
  assert.equal(check.ok, true);
  assert.equal(check.issues.length, 0);
  assert.equal(check.godotDigest, check.publicDigest);
  assert.equal(check.godotBytes, check.publicBytes);

  // CLI --check must exit 0 cleanly
  const cliOut = execFileSync(process.execPath, [CLI_PATH, '--check'], { encoding: 'utf8' });
  const cliJson = JSON.parse(cliOut);
  assert.equal(cliJson.ok, true);
  assert.equal(cliJson.mode, 'check');
  assert.equal(cliJson.programDigest, first.programDigest);
});

test('compiled motion_program.v2.json enforces unified units, mappings, topology refinement, and unit local quaternions', () => {
  const { program, stats } = compileMotionProgram({ repoRoot: REPO_ROOT });

  assert.equal(program.schemaVersion, MOTION_V2_SCHEMA_VERSION);
  assert.equal(program.contractId, MOTION_PROGRAM_CONTRACT_ID);
  assert.deepEqual(program.units, {
    angle: 'radian',
    distance: 'meter',
    eulerFallbackOrder: 'XYZ',
    phase: 'normalized_0_1',
    rotationRepresentation: 'local_quaternion_xyzw',
    scale: 'ratio',
    time: 'ms',
  });
  assert.equal(program.coordinateSystem.handedness, 'right_handed');
  assert.equal(program.coordinateSystem.upAxis, '+Y');
  assert.equal(program.coordinateSystem.forwardAxis, '+Z');
  assert.equal(program.coordinateSystem.bendSignLaw.lateralMirrorSignL, -1);

  assert.equal(stats.topologyCount, 11);
  assert.equal(stats.rustCladeCount, 17);
  assert.equal(stats.legacyCladeCount, 26);
  assert.equal(stats.legacyArchetypeCount, 10);
  assert.equal(stats.layerCount, 10);
  assert.equal(stats.commitStageCount, 10);
  assert.equal(stats.romJointCount, 20);
  assert.equal(stats.templatesTotal, 72);
  assert.equal(stats.reachableTemplateCount, 72);
  assert.equal(stats.unreachableTemplateCount, 0);
  assert.equal(stats.errorCount, 0);

  // Verify eulerXyzToQuaternion algebraic parity q_x * q_y * q_z
  const qmul = (a, b) => [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
  assert.deepEqual(eulerXyzToQuaternion(0, 0, 0), [0, 0, 0, 1]);
  const [rx, ry, rz] = [-0.6, 0.35, -0.45];
  const expectedQ = qmul(
    qmul([Math.sin(rx / 2), 0, 0, Math.cos(rx / 2)], [0, Math.sin(ry / 2), 0, Math.cos(ry / 2)]),
    [0, 0, Math.sin(rz / 2), Math.cos(rz / 2)]
  );
  const actualQ = eulerXyzToQuaternion(rx, ry, rz);
  for (let i = 0; i < 4; i += 1) {
    assert.ok(Math.abs(actualQ[i] - expectedQ[i]) < 1e-5);
  }

  // Every compiled template has integer durationMs > 0 and unit-norm local quaternions
  let quatSamples = 0;
  for (const tpl of program.templates) {
    assert.ok(Number.isInteger(tpl.durationMs) && tpl.durationMs > 0, `${tpl.id} durationMs invalid`);
    for (const [bone, ch] of Object.entries(tpl.channels)) {
      for (const [phase, q] of ch.localQuaternions) {
        assert.ok(phase >= 0 && phase <= 1, `${tpl.id}.${bone} phase out of range`);
        assert.equal(q.length, 4);
        const norm = Math.hypot(q[0], q[1], q[2], q[3]);
        assert.ok(Math.abs(norm - 1.0) <= 1e-3, `${tpl.id}.${bone} non-unit quat norm=${norm}`);
        quatSamples += 1;
      }
    }
  }
  assert.ok(quatSamples > 5000, `expected thousands of baked quaternion samples, got ${quatSamples}`);

  // Verify clade-refined allowedTopologies prevent coarse archetype leakage
  const gallop = program.templates.find((t) => t.id === 'gallop_bound');
  assert.deepEqual(gallop.allowedTopologies, ['canid_felid', 'equine', 'ruminant', 'swine_bear']);
  const slash = program.templates.find((t) => t.id === 'slash_horizontal');
  assert.deepEqual(slash.allowedTopologies, ['humanoid']);
});

test('flags known v1 legacy defects cleanly as structured migration diagnostics and promotes them under strictLegacy', () => {
  const res = compileMotionProgram({ repoRoot: REPO_ROOT });
  const C = MOTION_V2_DIAGNOSTIC_CODES;

  // 1. head_tuck_perch_sleep omits leg_R/knee_R and foot_L/foot_R
  const perch = res.program.templates.find((t) => t.id === 'head_tuck_perch_sleep');
  assert.equal(perch.bilateralPolicy, 'legacy_unilateral_incomplete');
  assert.equal(perch.migrationStatus, 'requires_v2_replacement');
  const perchUni = perch.migrationIssues.find((d) => d.code === C.AMBIGUOUS_UNILATERAL_CHANNEL);
  assert.ok(perchUni, 'head_tuck_perch_sleep must emit AMBIGUOUS_UNILATERAL_CHANNEL');
  const missingPartnerNames = perchUni.details.missingPartners.map((m) => m.missing).sort();
  assert.deepEqual(missingPartnerNames, ['leg_R_lower', 'leg_R_upper']);
  const perchFeet = perch.migrationIssues.find((d) => d.code === C.MISSING_REQUIRED_CONTACT_CHAIN);
  assert.ok(perchFeet, 'head_tuck_perch_sleep must emit MISSING_REQUIRED_CONTACT_CHAIN for feet');
  assert.deepEqual([...perchFeet.details.missingFootBones].sort(), ['foot_L', 'foot_R']);

  // 2. groom_paw_lick omits arm_R/forearm_R
  const groom = res.program.templates.find((t) => t.id === 'groom_paw_lick');
  assert.equal(groom.bilateralPolicy, 'legacy_unilateral_incomplete');
  assert.ok(groom.migrationIssues.some((d) => d.code === C.AMBIGUOUS_UNILATERAL_CHANNEL));

  // 3. gallop_bound blocks biped-to-quadruped alias collapse
  const gallop = res.program.templates.find((t) => t.id === 'gallop_bound');
  assert.equal(gallop.quadrupedCollapseBlocked, true);
  assert.deepEqual(gallop.quarantinedTopologies, ['canid_felid', 'equine', 'ruminant', 'swine_bear']);
  assert.ok(gallop.migrationIssues.some((d) => d.code === C.FORBIDDEN_ALIAS_COLLAPSE));

  // 4. archetypes_10 inverted ungulate bendSign contradiction logged cleanly
  const bendDiag = res.legacyMigrationDiagnostics.find((d) => d.code === C.LEGACY_BENDSIGN_CONTRADICTION);
  assert.ok(bendDiag);
  assert.deepEqual(bendDiag.details.authoritativeBendSignByPair, { fore: 1, hind: -1 });

  // 5. legacy bare ear channel expanded to ear_L and ear_R
  const idle = res.program.templates.find((t) => t.id === 'idle_alert');
  assert.ok(idle.channels.ear_L && idle.channels.ear_R);
  assert.ok(idle.migrationIssues.some((d) => d.code === C.LEGACY_UNMAPPED_EAR_CHANNEL));

  // 6. strictLegacy mode promotes v1 legacy migration defects to hard errors
  const strict = compileMotionProgram({
    repoRoot: REPO_ROOT,
    strictLegacy: true,
    throwOnError: false,
  });
  assert.equal(strict.ok, false);
  assert.ok(strict.errors.some((e) => e.code === C.AMBIGUOUS_UNILATERAL_CHANNEL));
  assert.ok(strict.errors.some((e) => e.code === C.FORBIDDEN_ALIAS_COLLAPSE));
  assert.ok(strict.errors.some((e) => e.code === C.MISSING_REQUIRED_CONTACT_CHAIN));
});

test('hard-rejects ambiguous unilateral missing channels in v2 templates while allowing explicit symmetry mirroring', () => {
  const C = MOTION_V2_DIAGNOSTIC_CODES;

  // 1. v2 template omitting leg_R_upper/leg_R_lower/foot_R without symmetryPolicy -> HARD REJECT
  const badInputs = cloneInputs();
  const uniTpl = makeValidV2AvianRestTemplate({ id: 'v2_avian_unilateral_bad' });
  delete uniTpl.channels.leg_R_upper;
  delete uniTpl.channels.leg_R_lower;
  delete uniTpl.channels.foot_R;
  badInputs.v2Templates = [uniTpl];

  assert.throws(
    () => compileMotionProgram({ inputs: badInputs }),
    (err) =>
      err instanceof MotionCompileError &&
      err.errors.some((e) => e.code === C.AMBIGUOUS_UNILATERAL_CHANNEL && e.subject === 'template:v2_avian_unilateral_bad')
  );

  // 2. v2 template declaring symmetryPolicy='mirror_from_left' compiles cleanly and synthesizes mirrored right channels
  const mirrorInputs = cloneInputs();
  const mirrorTpl = makeValidV2AvianRestTemplate({
    id: 'v2_avian_mirrored_ok',
    symmetryPolicy: 'mirror_from_left',
  });
  mirrorTpl.channels.leg_L_upper = {
    rx: [[0, 0.45], [1, 0.45]],
    ry: [[0, 0.1], [1, 0.1]],
    rz: [[0, -0.12], [1, -0.12]],
  };
  delete mirrorTpl.channels.leg_R_upper;
  delete mirrorTpl.channels.leg_R_lower;
  delete mirrorTpl.channels.foot_R;
  mirrorInputs.v2Templates = [mirrorTpl];

  const okRes = compileMotionProgram({ inputs: mirrorInputs });
  assert.equal(okRes.ok, true);
  const compiled = okRes.program.templates.find((t) => t.id === 'v2_avian_mirrored_ok');
  assert.equal(compiled.bilateralPolicy, 'mirrored_from_left');
  assert.equal(compiled.channels.leg_R_upper.synthesizedMirror, true);
  assert.equal(compiled.channels.leg_R_upper.tracks.rx[0][1], 0.45);
  assert.equal(compiled.channels.leg_R_upper.tracks.ry[0][1], -0.1);
  assert.equal(compiled.channels.leg_R_upper.tracks.rz[0][1], 0.12);
  assert.equal(compiled.channels.leg_R_lower.synthesizedMirror, true);
  assert.equal(compiled.channels.foot_R.synthesizedMirror, true);

  // 3. explicit_asymmetric is STILL rejected when linked activity has requiresBilateralSymmetry === true
  const asymInputs = cloneInputs();
  const asymTpl = makeValidV2AvianRestTemplate({
    id: 'v2_avian_illegal_asym',
    symmetryPolicy: 'explicit_asymmetric',
    asymmetricReason: 'trying to bypass bilateral rest symmetry',
  });
  delete asymTpl.channels.leg_R_upper;
  asymInputs.v2Templates = [asymTpl];
  const asymRes = compileMotionProgram({ inputs: asymInputs, throwOnError: false });
  assert.equal(asymRes.ok, false);
  assert.ok(asymRes.errors.some((e) => e.code === C.AMBIGUOUS_UNILATERAL_CHANNEL));

  // 4. v2 template animating avian legs while omitting foot_L/foot_R -> HARD REJECT
  const noFootInputs = cloneInputs();
  const noFootTpl = makeValidV2AvianRestTemplate({ id: 'v2_avian_no_feet' });
  delete noFootTpl.channels.foot_L;
  delete noFootTpl.channels.foot_R;
  noFootInputs.v2Templates = [noFootTpl];
  const noFootRes = compileMotionProgram({ inputs: noFootInputs, throwOnError: false });
  assert.equal(noFootRes.ok, false);
  assert.ok(noFootRes.errors.some((e) => e.code === C.MISSING_REQUIRED_CONTACT_CHAIN));
});

test('hard-rejects forbidden joint alias collapses and disallowed anchor aliases', () => {
  const C = MOTION_V2_DIAGNOSTIC_CODES;

  // 1. joint_aliases.json quadruped FL -> biped knee_L collapse
  const collapseAliasInputs = cloneInputs();
  collapseAliasInputs.jointAliases.topologyScopedAliases.ruminant.leg_FL_lower = 'leg_L_lower';
  const r1 = compileMotionProgram({ inputs: collapseAliasInputs, throwOnError: false });
  assert.equal(r1.ok, false);
  assert.ok(r1.errors.some((e) => e.code === C.FORBIDDEN_ALIAS_COLLAPSE));

  // 2. joint_aliases.json biped arm driving quadruped foreleg
  const armCollapseInputs = cloneInputs();
  armCollapseInputs.jointAliases.topologyScopedAliases.equine.arm_L = 'leg_FL_upper';
  const r2 = compileMotionProgram({ inputs: armCollapseInputs, throwOnError: false });
  assert.equal(r2.ok, false);
  assert.ok(r2.errors.some((e) => e.code === C.FORBIDDEN_ALIAS_COLLAPSE));

  // 3. saddle -> seat anchor alias
  const anchorInputs = cloneInputs();
  anchorInputs.jointAliases.anchorAliases.saddle = 'seat';
  const r3 = compileMotionProgram({ inputs: anchorInputs, throwOnError: false });
  assert.equal(r3.ok, false);
  assert.ok(r3.errors.some((e) => e.code === C.DISALLOWED_ANCHOR_ALIAS));

  // 4. v2 quadruped template authoring biped leg_L/leg_R channels
  const quadTplInputs = cloneInputs();
  const badQuad = makeValidV2QuadrupedGallopTemplate({ id: 'v2_quad_biped_collapse' });
  badQuad.channels.leg_L = { rx: [[0, -0.3], [1, 0.3]] };
  badQuad.channels.leg_R = { rx: [[0, 0.3], [1, -0.3]] };
  quadTplInputs.v2Templates = [badQuad];
  const r4 = compileMotionProgram({ inputs: quadTplInputs, throwOnError: false });
  assert.equal(r4.ok, false);
  assert.ok(r4.errors.some((e) => e.code === C.FORBIDDEN_ALIAS_COLLAPSE));

  // 5. v2 template with explicit forbidden channelAliases remap
  const remapInputs = cloneInputs();
  const badRemap = makeValidV2QuadrupedGallopTemplate({
    id: 'v2_quad_explicit_remap',
    channelAliases: { leg_BL_lower: 'knee_L' },
  });
  remapInputs.v2Templates = [badRemap];
  const r5 = compileMotionProgram({ inputs: remapInputs, throwOnError: false });
  assert.equal(r5.ok, false);
  assert.ok(r5.errors.some((e) => e.code === C.FORBIDDEN_ALIAS_COLLAPSE));
});

test('hard-rejects bone name collisions in alias tables, topologies, and templates', () => {
  const C = MOTION_V2_DIAGNOSTIC_CODES;

  // 1. Duplicate canonicalName in joint_aliases.json
  const dupCanon = cloneInputs();
  dupCanon.jointAliases.canonicalJoints.push(structuredClone(dupCanon.jointAliases.canonicalJoints[0]));
  const r1 = compileMotionProgram({ inputs: dupCanon, throwOnError: false });
  assert.equal(r1.ok, false);
  assert.ok(r1.errors.some((e) => e.code === C.BONE_NAME_COLLISION));

  // 2. Two distinct canonical joints claiming the same alias
  const dupAlias = cloneInputs();
  dupAlias.jointAliases.canonicalJoints[0].aliases.push('Pelvis');
  const r2 = compileMotionProgram({ inputs: dupAlias, throwOnError: false });
  assert.equal(r2.ok, false);
  assert.ok(r2.errors.some((e) => e.code === C.BONE_NAME_COLLISION));

  // 3. Template defining both 'torso' and 'chest' on humanoid (collide via topologyScopedAliases)
  const scopedCollision = cloneInputs();
  const badHuman = cleanChannels(makeValidV2HumanoidWalkTemplate({ id: 'v2_human_torso_chest_collide' }));
  badHuman.channels.torso = { rx: [[0, 0.05], [1, 0.05]] };
  scopedCollision.v2Templates = [badHuman];
  const r3 = compileMotionProgram({ inputs: scopedCollision, throwOnError: false });
  assert.equal(r3.ok, false);
  assert.ok(r3.errors.some((e) => e.code === C.BONE_NAME_COLLISION));

  // 4. Template defining both 'hoof_FL' and 'foot_FL' on equine
  const hoofCollision = cloneInputs();
  const badEquine = makeValidV2QuadrupedGallopTemplate({ id: 'v2_equine_hoof_foot_collide' });
  badEquine.channels.hoof_FL = { rx: [[0, 0.1], [1, 0.1]] };
  hoofCollision.v2Templates = [badEquine];
  const r4 = compileMotionProgram({ inputs: hoofCollision, throwOnError: false });
  assert.equal(r4.ok, false);
  assert.ok(r4.errors.some((e) => e.code === C.BONE_NAME_COLLISION));

  // 5. Topology overlapping requiredBones and optionalBones
  const overlapTopo = cloneInputs();
  overlapTopo.rigTopologies.topologies[0].optionalBones.push('pelvis');
  const r5 = compileMotionProgram({ inputs: overlapTopo, throwOnError: false });
  assert.equal(r5.ok, false);
  assert.ok(r5.errors.some((e) => e.code === C.BONE_NAME_COLLISION));
});

test('hard-rejects illegal ROM out-of-bounds and bendSign polarity violations', () => {
  const C = MOTION_V2_DIAGNOSTIC_CODES;

  // 1. Valid v2 templates across avian, quadruped, and humanoid compile cleanly
  const validAll = cloneInputs();
  validAll.v2Templates = [
    makeValidV2AvianRestTemplate({ id: 'v2_avian_clean' }),
    makeValidV2QuadrupedGallopTemplate({ id: 'v2_quad_clean' }),
    cleanChannels(makeValidV2HumanoidWalkTemplate({ id: 'v2_human_clean' })),
  ];
  assert.equal(compileMotionProgram({ inputs: validAll }).ok, true);

  // 2. Head yaw out of ROM bounds (1.8 rad > 0.4538 rad)
  const headOob = cloneInputs();
  const badHead = makeValidV2AvianRestTemplate({ id: 'v2_head_oob' });
  badHead.channels.head = { ry: [[0, 0], [0.5, 1.8], [1, 0]] };
  headOob.v2Templates = [badHead];
  const r1 = compileMotionProgram({ inputs: headOob, throwOnError: false });
  assert.equal(r1.ok, false);
  assert.ok(r1.errors.some((e) => e.code === C.ILLEGAL_ROM_OUT_OF_BOUNDS));

  // 3. Humanoid knee backward hyperextension (shin.L.rx < 0)
  const badKneeInputs = cloneInputs();
  const badKnee = cleanChannels(makeValidV2HumanoidWalkTemplate({ id: 'v2_human_bad_knee' }));
  badKnee.channels['shin.L'] = { rx: [[0, -0.5], [1, -0.5]] };
  badKneeInputs.v2Templates = [badKnee];
  const r2 = compileMotionProgram({ inputs: badKneeInputs, throwOnError: false });
  assert.equal(r2.ok, false);
  assert.ok(r2.errors.some((e) => e.code === C.ILLEGAL_ROM_OUT_OF_BOUNDS));

  // 4. Humanoid elbow backward bend (forearm.R.rx > 0)
  const badElbowInputs = cloneInputs();
  const badElbow = cleanChannels(makeValidV2HumanoidWalkTemplate({ id: 'v2_human_bad_elbow' }));
  badElbow.channels['forearm.R'] = { rx: [[0, 0.45], [1, 0.45]] };
  badElbowInputs.v2Templates = [badElbow];
  const r3 = compileMotionProgram({ inputs: badElbowInputs, throwOnError: false });
  assert.equal(r3.ok, false);
  assert.ok(r3.errors.some((e) => e.code === C.ILLEGAL_ROM_OUT_OF_BOUNDS));

  // 5. Avian intertarsal joint forward-bending inversion (leg_L_lower.rx > 0)
  const badAvianInputs = cloneInputs();
  const badAvian = makeValidV2AvianRestTemplate({ id: 'v2_avian_inverted_knee' });
  badAvian.channels.leg_L_lower = { rx: [[0, 0.7], [1, 0.7]] };
  badAvian.channels.leg_R_lower = { rx: [[0, 0.7], [1, 0.7]] };
  badAvianInputs.v2Templates = [badAvian];
  const r4 = compileMotionProgram({ inputs: badAvianInputs, throwOnError: false });
  assert.equal(r4.ok, false);
  assert.ok(r4.errors.some((e) => e.code === C.ILLEGAL_ROM_OUT_OF_BOUNDS));

  // 6. Quadruped foreleg carpus inverted (< 0) and hindleg hock inverted (> 0)
  const badQuadInputs = cloneInputs();
  const badQuad = makeValidV2QuadrupedGallopTemplate({ id: 'v2_quad_inverted_joints' });
  badQuad.channels.leg_FL_lower = { rx: [[0, -0.4], [1, -0.4]] };
  badQuad.channels.leg_BL_lower = { rx: [[0, 0.4], [1, 0.4]] };
  badQuadInputs.v2Templates = [badQuad];
  const r5 = compileMotionProgram({ inputs: badQuadInputs, throwOnError: false });
  assert.equal(r5.ok, false);
  assert.ok(r5.errors.some((e) => e.code === C.ILLEGAL_ROM_OUT_OF_BOUNDS && e.field === 'channels.leg_FL_lower.rx'));
  assert.ok(r5.errors.some((e) => e.code === C.ILLEGAL_ROM_OUT_OF_BOUNDS && e.field === 'channels.leg_BL_lower.rx'));

  // 7. Corrupted rom_constraints.json (min > max)
  const badRomInputs = cloneInputs();
  badRomInputs.rom.joints.neck.rx = [25, -25];
  const r6 = compileMotionProgram({ inputs: badRomInputs, throwOnError: false });
  assert.equal(r6.ok, false);
  assert.ok(r6.errors.some((e) => e.code === C.ILLEGAL_ROM_OUT_OF_BOUNDS));
});

test('hard-rejects unit mismatches (deg vs rad, s vs ms, and ROM deg/rad discrepancies)', () => {
  const C = MOTION_V2_DIAGNOSTIC_CODES;

  // 1. rig_topologies.json angle unit set to 'deg' instead of 'radian'
  const badTopoUnit = cloneInputs();
  badTopoUnit.rigTopologies.units.angle = 'deg';
  const r1 = compileMotionProgram({ inputs: badTopoUnit, throwOnError: false });
  assert.equal(r1.ok, false);
  assert.ok(r1.errors.some((e) => e.code === C.UNIT_MISMATCH));

  // 2. rom_constraints.json deg vs rad inconsistency
  const badRomRad = cloneInputs();
  badRomRad.rom.joints.head.rad.ry = [-0.9, 0.9];
  const r2 = compileMotionProgram({ inputs: badRomRad, throwOnError: false });
  assert.equal(r2.ok, false);
  assert.ok(r2.errors.some((e) => e.code === C.ROM_UNIT_INCONSISTENCY));

  // 3. v2 template declaring angle unit 'deg'
  const degV2Inputs = cloneInputs();
  degV2Inputs.v2Templates = [
    makeValidV2AvianRestTemplate({
      id: 'v2_deg_unit_bad',
      units: { angle: 'deg', distance: 'meter', time: 'ms' },
    }),
  ];
  const r3 = compileMotionProgram({ inputs: degV2Inputs, throwOnError: false });
  assert.equal(r3.ok, false);
  assert.ok(r3.errors.some((e) => e.code === C.UNIT_MISMATCH));

  // 4. v2 template authoring degree-scale angle (45) while claiming radians
  const degValV2Inputs = cloneInputs();
  const degValTpl = makeValidV2AvianRestTemplate({ id: 'v2_deg_value_in_rad_bad' });
  degValTpl.channels.head = { rx: [[0, 45], [1, 45]] };
  degValV2Inputs.v2Templates = [degValTpl];
  const r4 = compileMotionProgram({ inputs: degValV2Inputs, throwOnError: false });
  assert.equal(r4.ok, false);
  assert.ok(r4.errors.some((e) => e.code === C.UNIT_MISMATCH));
  assert.ok(r4.errors.some((e) => e.code === C.ILLEGAL_ROM_OUT_OF_BOUNDS));

  // 5. v2 template using durationSec instead of durationMs
  const secV2Inputs = cloneInputs();
  const secTpl = makeValidV2AvianRestTemplate({ id: 'v2_sec_duration_bad' });
  delete secTpl.durationMs;
  secTpl.durationSec = 2.4;
  secV2Inputs.v2Templates = [secTpl];
  const r5 = compileMotionProgram({ inputs: secV2Inputs, throwOnError: false });
  assert.equal(r5.ok, false);
  assert.ok(r5.errors.some((e) => e.code === C.UNIT_MISMATCH));
});

test('hard-rejects unreachable templates, fallback cycles, and unguarded layer priority conflicts', () => {
  const C = MOTION_V2_DIAGNOSTIC_CODES;

  // 1. Orphan v1 template not in any clade whitelist or v2 activity
  const orphanV1 = cloneInputs();
  orphanV1.templatesV1.templates.push({
    id: 'orphan_unreachable_v1',
    category: 'ecology_rest',
    archetypes: ['agile_biped'],
    dignityTiers: ['MischievousSocial'],
    durationSec: 1.5,
    loop: true,
    channels: { pelvis: { ty: [[0, 0], [1, 0]] } },
  });
  const r1 = compileMotionProgram({ inputs: orphanV1, throwOnError: false });
  assert.equal(r1.ok, false);
  assert.ok(r1.errors.some((e) => e.code === C.UNREACHABLE_TEMPLATE && e.subject === 'template:orphan_unreachable_v1'));

  // 2. Orphan v2 template with unregistered activityId
  const orphanV2 = cloneInputs();
  orphanV2.v2Templates = [
    makeValidV2AvianRestTemplate({
      id: 'orphan_unreachable_v2',
      activityId: 'nonexistent_activity',
    }),
  ];
  const r2 = compileMotionProgram({ inputs: orphanV2, throwOnError: false });
  assert.equal(r2.ok, false);
  assert.ok(r2.errors.some((e) => e.code === C.UNREACHABLE_TEMPLATE && e.subject === 'template:orphan_unreachable_v2'));

  // 3. Template whitelisted by a clade that also hard-bans it (zero effective reachability)
  const bannedOnly = cloneInputs();
  bannedOnly.templatesV1.templates.push({
    id: 'hard_banned_only_v1',
    category: 'ecology_rest',
    archetypes: ['agile_biped'],
    dignityTiers: ['MischievousSocial'],
    durationSec: 1.2,
    loop: true,
    channels: { pelvis: { ty: [[0, 0], [1, 0]] } },
  });
  bannedOnly.clades.clades[0].whitelist.push('hard_banned_only_v1');
  bannedOnly.clades.clades[0].hardBan.push('hard_banned_only_v1');
  const r3 = compileMotionProgram({ inputs: bannedOnly, throwOnError: false });
  assert.equal(r3.ok, false);
  assert.ok(r3.errors.some((e) => e.code === C.UNREACHABLE_TEMPLATE && e.subject === 'template:hard_banned_only_v1'));

  // 4. Activity fallback cycle
  const cycleInputs = cloneInputs();
  const tuck = cycleInputs.activityMapping.activities.find((a) => a.activityId === 'avian_tucked_rest');
  tuck.approvedFallback = 'avian_perch_sleep';
  const r4 = compileMotionProgram({ inputs: cycleInputs, throwOnError: false });
  assert.equal(r4.ok, false);
  assert.ok(r4.errors.some((e) => e.code === C.INVALID_ACTIVITY_RULE && e.message.includes('cycle')));

  // 5. Unguarded same-priority replace layer overlap
  const layerConflict = cloneInputs();
  const weaponLayer = layerConflict.layerMasks.layers.find((l) => l.id === 'upper_combat_weapon');
  weaponLayer.mutuallyExclusiveWith = [];
  const r5 = compileMotionProgram({ inputs: layerConflict, throwOnError: false });
  assert.equal(r5.ok, false);
  assert.ok(r5.errors.some((e) => e.code === C.LAYER_PRIORITY_CONFLICT));
});

test('--check detects 1-byte drift, mirror mismatch, missing files, and tampered programDigest', () => {
  const C = MOTION_V2_DIAGNOSTIC_CODES;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'motion-v2-check-'));
  try {
    const tmpGodot = path.join(tmpDir, 'godot', 'motion_program.v2.json');
    const tmpPublic = path.join(tmpDir, 'public', 'motion_program.v2.json');

    const compiled = compileMotionProgram({ repoRoot: REPO_ROOT });
    writeCompiledMotionProgram(compiled, { godotOut: tmpGodot, publicOut: tmpPublic });

    // Clean check passes via both API and CLI helper
    const okCheck = checkCompiledMotionProgram({
      sourceDir: DEFAULT_MOTION_SOURCE_DIR,
      godotOut: tmpGodot,
      publicOut: tmpPublic,
    });
    assert.equal(okCheck.ok, true);
    const cliOk = runCompileMotionProgramCli(['--check', '--godot-out', tmpGodot, '--public-out', tmpPublic]);
    assert.equal(cliOk.exitCode, 0);

    // Tamper 1 byte in Godot copy -> must fail --check
    const tampered = compiled.serializedJson.replace('"compilerVersion": "2.0.0"', '"compilerVersion": "2.0.1"');
    fs.writeFileSync(tmpGodot, tampered, 'utf8');
    const driftCheck = checkCompiledMotionProgram({
      sourceDir: DEFAULT_MOTION_SOURCE_DIR,
      godotOut: tmpGodot,
      publicOut: tmpPublic,
    });
    assert.equal(driftCheck.ok, false);
    assert.ok(driftCheck.issues.some((i) => i.code === C.PROGRAM_DIGEST_MISMATCH));
    assert.ok(driftCheck.issues.some((i) => i.code === C.PROGRAM_MIRROR_DRIFT));

    const cliDrift = runCompileMotionProgramCli(['--check', '--godot-out', tmpGodot, '--public-out', tmpPublic]);
    assert.equal(cliDrift.exitCode, 1);

    // Tampered programDigest alone fails validateMotionProgramIntegrity
    const badDigestObj = structuredClone(compiled.program);
    badDigestObj.programDigest = '0'.repeat(64);
    const digestCheck = validateMotionProgramIntegrity(badDigestObj);
    assert.equal(digestCheck.ok, false);
    assert.ok(digestCheck.errors.some((e) => e.code === C.PROGRAM_DIGEST_MISMATCH));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('all 6 WP-AC08 write-locked files enforce zero middle-dot spacing, zero emoji, and zero three imports', () => {
  const lockedFiles = [
    'scripts/export/compile-motion-program.mjs',
    'scripts/export/lib/motion-v2-compiler.mjs',
    'scripts/export/lib/motion-contract.mjs',
    'godot/data/motion_library/motion_program.v2.json',
    'public/data/motion_library/motion_program.v2.json',
    'tests/motion-v2-compiler.test.js',
  ];
  const badMiddleDot = ' \u00b7 ';
  const emojiRe = /\p{Extended_Pictographic}/u;
  const threeImportRe = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;

  for (const rel of lockedFiles) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(content.includes(badMiddleDot), false, `disallowed middle-dot separator in ${rel}`);
    assert.equal(emojiRe.test(content), false, `disallowed emoji character in ${rel}`);
    if (rel.endsWith('.mjs') || rel.endsWith('.js')) {
      assert.equal(threeImportRe.test(content), false, `disallowed three import in ${rel}`);
    }
  }
});
