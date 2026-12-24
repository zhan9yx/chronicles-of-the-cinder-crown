import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { DYNAMIC_VERIFICATION_POSES_10 } from '../scripts/export/wardrobe/bind-fit.mjs';
import {
  MOTION_POSE_LIBRARY,
  PARITY_CASES,
  PARITY_FIXTURE_PATH,
  POSE_IDS,
  POSE_LIBRARY_PATH,
  SOLVER,
  THRESHOLDS,
  VERDICTS_PATH,
  buildVerdictSnapshot,
  buildWearableBodyRig,
  buildWearableClothPanel,
  computeRestBaseline,
  eulerMatrix,
  evaluate10PoseClearance,
  evaluatePoseSweep,
  loadClothMotionQueue,
  poseBodyRig,
  rootOffsetAt,
  runWardrobeMotionGate,
} from '../scripts/engineering/check-wardrobe-motion.mjs';

const REPO_ROOT = resolve(new URL('..', import.meta.url).pathname);
const FIXTURE = JSON.parse(readFileSync(PARITY_FIXTURE_PATH, 'utf8'));
const SNAPSHOT = JSON.parse(readFileSync(VERDICTS_PATH, 'utf8'));
const CAGE = FIXTURE.cases[0].cage;

function fixturePanel(c, rig) {
  const cells = c.cells.map(([x, y, z, cl, b]) => ({ x, y, z, cloth: cl === 1, bone: c.bone_names[b] }));
  return buildWearableClothPanel(cells, rig, { pinnedEdge: c.pin_top_edge ? 'top' : 'none', id: c.item_id });
}

/** Procedural back-arc cape (1 cm cells, clear of the arm sweep), optionally with a chest-skinned rigid apron over the thighs. */
function referenceCapeCells(rig, rigidApron) {
  const chest = rig.bones.chest;
  const r = Math.max(chest.rzB, chest.rx) + 0.03;
  const top = Math.floor(chest.yMax / 0.01);
  const cells = [];
  for (let y = top - 70; y <= top; y++) {
    for (let k = 0; k <= 40; k++) {
      const a = Math.PI * (0.2 + 0.6 * (k / 40));
      cells.push({ x: Math.floor((-r * Math.cos(a)) / 0.01), y, z: Math.floor((rig.chestCenterZ - r * Math.sin(a)) / 0.01), cloth: true, bone: 'chest' });
    }
  }
  if (rigidApron) {
    const thigh = rig.bones['thigh.L'];
    const y0 = Math.trunc(thigh.end[1] / 0.01) + 6;
    const z = Math.floor((thigh.origin[2] + Math.max(thigh.rzF, 0.06) + 0.03) / 0.01);
    for (let y = y0; y < y0 + 18; y++) for (let x = -14; x <= 14; x++) cells.push({ x, y, z, cloth: false, bone: 'chest' });
  }
  return cells;
}

test('M3-03 pose library is a frozen 10-pose sweep with honest M3-01 coverage aliases', () => {
  assert.equal(MOTION_POSE_LIBRARY.schema, 'wardrobe_motion_poses_v1');
  assert.deepEqual(POSE_IDS, [
    'idle', 'walk_stride', 'sprint_lean', 'crouch_stealth', 'jump_apex',
    'two_hand_overhead_swing', 'bow_draw_twist', 'shield_block_brace', 'sit_bench', 'wind_gust_back',
  ]);
  const parents = MOTION_POSE_LIBRARY.boneParents;
  for (const pose of MOTION_POSE_LIBRARY.poses) {
    for (const bone of Object.keys(pose.rotationsDeg)) assert.ok(bone in parents, `${pose.id} rotates unknown bone ${bone}`);
    assert.ok(pose.blendS > 0 && pose.holdS >= 0);
  }
  for (const b of MOTION_POSE_LIBRARY.pinBones) assert.ok(b in parents);
  const aliases = MOTION_POSE_LIBRARY.poses.map(p => p.m301DeclaredPose).filter(Boolean);
  assert.equal(new Set(aliases).size, aliases.length, 'aliases are 1:1');
  for (const a of aliases) assert.ok(DYNAMIC_VERIFICATION_POSES_10.includes(a), a);
  const uncovered = DYNAMIC_VERIFICATION_POSES_10.filter(p => !aliases.includes(p));
  assert.deepEqual(uncovered, MOTION_POSE_LIBRARY.m301DeclaredPosesUncovered);
  assert.ok(THRESHOLDS.maxPenetrationMm > 0 && THRESHOLDS.maxPenetrationMm <= 5);
  assert.ok(SOLVER.torsoFilletRatio > 0 && SOLVER.torsoFilletRatio < 1);
});

test('M3-03 Euler convention and forward kinematics', () => {
  const r = eulerMatrix(30, 0, 0);
  // Hanging limb (0,-1,0) swings backward (-Z) on positive rx.
  assert.ok(-r[7] < -0.45, 'positive rx swings a downward limb backward');
  const m = eulerMatrix(20, -35, 70);
  for (let i = 0; i < 3; i++) {
    const row = [m[i * 3], m[i * 3 + 1], m[i * 3 + 2]];
    assert.ok(Math.abs(Math.hypot(...row) - 1) < 1e-12);
  }
  const rig = buildWearableBodyRig(CAGE);
  assert.equal(rig.colliders.length, 21, 'five torso + two trapezius + fourteen limb colliders');
  assert.equal(rig.colliders.find(c => c.label === 'head').kind, 'ellipsoid');
  const idle = MOTION_POSE_LIBRARY.poses[0];
  const off = rootOffsetAt(rig, idle, 0, 0);
  assert.ok(Math.abs(off[1]) < 1e-9, 'idle is already grounded');
  const posed = poseBodyRig(rig, idle, 0, off);
  for (const [name, bt] of Object.entries(posed)) {
    for (let k = 0; k < 3; k++) assert.ok(Math.abs(bt.T[k] - bt.O[k]) < 1e-9, `${name} bind origin`);
  }
  const jump = MOTION_POSE_LIBRARY.poses.find(p => p.id === 'jump_apex');
  const v0 = Math.sqrt(2 * 9.81 * jump.airborneApexM);
  assert.ok(Math.abs(rootOffsetAt(rig, jump, 1, v0 / 9.81)[1] - jump.airborneApexM) < 1e-9, 'ballistic apex height');
});

test('M3-03 parity fixture is fresh against the JS solver (Rust mirrors the same numbers)', () => {
  assert.equal(FIXTURE.schema, 'cloth_motion_parity_fixture_v1');
  assert.deepEqual(FIXTURE.cases.map(c => [c.item_id, c.race_id]), PARITY_CASES.map(c => [...c]));
  for (const c of FIXTURE.cases) {
    const rig = buildWearableBodyRig(c.cage);
    const panel = fixturePanel(c, rig);
    assert.deepEqual(panel.stats, c.expected.panel_stats, `${c.item_id} panel stats`);
    for (let i = 0; i < panel.rest.length; i++) assert.equal(panel.pinned[i] === 1, panel.tetherPin[i] < 0);
    assert.deepEqual(JSON.parse(JSON.stringify(evaluate10PoseClearance(panel, rig))), c.expected.report, `${c.item_id} report`);
  }
  assert.equal(FIXTURE.cases[0].expected.report.passed, true);
  assert.equal(FIXTURE.cases[1].expected.report.passed, false);
});

test('M3-03 sweep separates a clean cape from a genuinely clipping rigid apron', () => {
  const rig = buildWearableBodyRig(CAGE);
  const cape = buildWearableClothPanel(referenceCapeCells(rig, false), rig, { id: 'ref_cape' });
  const idle = evaluatePoseSweep(cape, rig, MOTION_POSE_LIBRARY.poses[0], computeRestBaseline(cape, rig));
  assert.equal(idle.passed, true, JSON.stringify(idle));
  const apron = buildWearableClothPanel(referenceCapeCells(rig, true), rig, { id: 'ref_apron' });
  assert.ok(apron.stats.rigidSamples > 0);
  const crouch = evaluatePoseSweep(apron, rig, MOTION_POSE_LIBRARY.poses.find(p => p.id === 'crouch_stealth'), computeRestBaseline(apron, rig));
  assert.equal(crouch.passed, false);
  assert.ok(crouch.rigid_penetration_mm > THRESHOLDS.maxPenetrationMm);
  assert.match(crouch.failure_reason, /^rigid_part_clip:thigh\./);
});

test('M3-03 committed verdict snapshot covers all 64 cloth_motion_unverified items honestly', () => {
  const { ids } = loadClothMotionQueue();
  assert.equal(ids.length, 64);
  assert.deepEqual(Object.keys(SNAPSHOT.items).sort(), ids);
  assert.equal(SNAPSHOT.pose_library_sha256, createHash('sha256').update(readFileSync(POSE_LIBRARY_PATH)).digest('hex'));
  assert.deepEqual(SNAPSHOT.poses, POSE_IDS);
  for (const [id, row] of Object.entries(SNAPSHOT.items)) {
    const failRaces = Object.keys(row.fail);
    for (const r of row.verified_races) assert.ok(!failRaces.includes(r), `${id}/${r} both passed and failed`);
    const expected = failRaces.length === 0 ? 'motion_verified_pass' : row.verified_races.length === 0 ? 'motion_clip_fail' : 'motion_partial_pass';
    assert.equal(row.verdict, expected, id);
    for (const rows of Object.values(row.fail)) {
      assert.ok(rows.length > 0);
      for (const entry of rows) {
        const [pose, reason, mm] = entry.split('|');
        assert.ok(POSE_IDS.includes(pose));
        if (/^(body_penetration|rigid_part_clip):/.test(reason)) assert.ok(Number(mm) > THRESHOLDS.maxPenetrationMm, `${id} ${entry} is a real clip`);
      }
    }
  }
});

test('M3-03 live gate reproduces the committed verdicts for the fixture items', async () => {
  const only = [...new Set(PARITY_CASES.map(c => c[0]))];
  const report = await runWardrobeMotionGate({ only, workers: 2 });
  assert.deepEqual(report.integrityIssues, []);
  const snap = buildVerdictSnapshot(report.items);
  for (const id of only) assert.deepEqual(snap.items[id], SNAPSHOT.items[id], id);
  for (const it of report.items) {
    for (const race of Object.values(it.races)) {
      assert.equal(race.poses.length, 10);
      assert.equal(race.fit_reproduced, true);
    }
  }
});

test('M3-03 CLI --json --only emits a structured report', () => {
  const out = execFileSync(process.execPath, [
    resolve(REPO_ROOT, 'scripts/engineering/check-wardrobe-motion.mjs'), '--json', '--no-report', '--workers', '1',
    '--only', PARITY_CASES[0][0],
  ], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const report = JSON.parse(out);
  assert.equal(report.schema, 'cloth_motion_report_v1');
  assert.equal(report.items.length, 1);
  assert.equal(report.summary.clothMotionUnverifiedItems, 1);
  assert.deepEqual(report.strictErrors, []);
  const item = report.items[0];
  assert.ok(item.motion_verified_races.includes(PARITY_CASES[0][1]));
});
