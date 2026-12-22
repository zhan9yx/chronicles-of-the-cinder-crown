/**
 * @file tests/motion_library_showcase_wiring.test.mjs
 * Verification suite for V06-WIRE-MOTION-LIBRARY Web Showcase wiring:
 *   1. Byte-identical SHA-256 sync of all 4 Wave-7 JSON files across
 *      data/motion_library/, godot/data/motion_library/, and public/data/motion_library/.
 *   2. Turn24ShowcaseExtensions.js loadMotionLibraryRules() loads all 4 real JSONs
 *      via BOTH Node fs.readFileSync AND browser fetch paths with:
 *      templates === 72, clades === 26, archetypes === 10, romJoints === 20,
 *      usingBuiltinFallback === false.
 *   3. All 72 templates evaluate across 7 representative clades with 0 ROM violations.
 *   4. Clade dignity gating & canonical action panel exposure: dragon (ApexRegal)
 *      strictly blocked from tantrum/preen, goblin allowed tantrum, bird gets
 *      true asymmetric preen_wing_feather on real Three.js bones with 0 ROM violations.
 *   5. Disambiguation rules & strict character hygiene.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  CreaturePoseCrossfader,
  ExtendedCreatureCueDriver,
  ShowcaseAnatomicalStabilizer,
  checkMotionLibraryRomViolations,
  clearMotionLibraryData,
  evaluateMotionLibraryTemplate,
  getCladeShowcaseActions,
  getMotionLibraryState,
  getMotionLibraryTemplates,
  isExtendedEmergentKey,
  isMotionLibraryActionAllowed,
  loadMotionLibraryRules,
  resolveMotionLibraryClade,
} from '../src/dev/showcase/Turn24ShowcaseExtensions.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const FOUR_FILES = [
  'archetypes_10.json',
  'clade_dignity_matrix_26.json',
  'motion_templates_72.json',
  'rom_constraints.json',
];

function sha256File(absPath) {
  return crypto.createHash('sha256').update(fs.readFileSync(absPath)).digest('hex');
}

function buildTestCreatureThreeGroup(isDigitigrade = false) {
  const root = new THREE.Group();
  root.name = 'root';
  const makeBone = (name, parent, x, y, z) => {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  const pelvis = makeBone('pelvis', root, 0, 0.9, 0);
  const spine = makeBone('spine', pelvis, 0, 0.16, 0);
  const torso = makeBone('torso', spine, 0, 0.22, 0);
  const neck = makeBone('neck_0', torso, 0, 0.16, 0.04);
  const head = makeBone('head', neck, 0, 0.14, 0.04);
  makeBone('jaw', head, 0, -0.04, 0.06);
  makeBone('ear_L', head, -0.08, 0.06, 0);
  makeBone('ear_R', head, 0.08, 0.06, 0);
  const armLU = makeBone('arm_L_upper', torso, -0.22, 0.06, 0);
  makeBone('arm_L_lower', armLU, 0, -0.26, 0);
  const armRU = makeBone('arm_R_upper', torso, 0.22, 0.06, 0);
  makeBone('arm_R_lower', armRU, 0, -0.26, 0);
  const kz = isDigitigrade ? -0.05 : 0.05;
  const legLU = makeBone('leg_L_upper', pelvis, -0.12, -0.04, 0);
  const legLL = makeBone('leg_L_lower', legLU, 0, -0.4, kz);
  makeBone('foot_L', legLL, 0, -0.42, -kz);
  const legRU = makeBone('leg_R_upper', pelvis, 0.12, -0.04, 0);
  const legRL = makeBone('leg_R_lower', legRU, 0, -0.4, kz);
  makeBone('foot_R', legRL, 0, -0.42, -kz);
  const wLS = makeBone('wing_L_shoulder', torso, -0.18, 0.06, -0.02);
  const wLI = makeBone('wing_L_inner', wLS, -0.24, 0, -0.04);
  const wLW = makeBone('wing_L_wrist', wLI, -0.22, 0, -0.04);
  makeBone('wing_L_tip', wLW, -0.18, 0, -0.04);
  const wRS = makeBone('wing_R_shoulder', torso, 0.18, 0.06, -0.02);
  const wRI = makeBone('wing_R_inner', wRS, 0.24, 0, -0.04);
  const wRW = makeBone('wing_R_wrist', wRI, 0.22, 0, -0.04);
  makeBone('wing_R_tip', wRW, 0.18, 0, -0.04);
  const tail0 = makeBone('tail_0', pelvis, 0, 0, -0.18);
  makeBone('tail_1', tail0, 0, 0, -0.22);
  makeBone('core', torso, 0, 0, 0);
  // Add a small bounding mesh so Box3 dimensions are well-defined
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.2, 0.5), new THREE.MeshBasicMaterial());
  mesh.position.set(0, 0.6, 0);
  torso.add(mesh);
  return root;
}

test('All 4 Wave-7 JSON files are byte-identical across data/, godot/data/, and public/data/', () => {
  for (const fname of FOUR_FILES) {
    const srcHash = sha256File(path.join(REPO_ROOT, 'data/motion_library', fname));
    const godotHash = sha256File(path.join(REPO_ROOT, 'godot/data/motion_library', fname));
    const publicHash = sha256File(path.join(REPO_ROOT, 'public/data/motion_library', fname));
    assert.equal(godotHash, srcHash, `godot/data/motion_library/${fname} must be byte-identical to data/motion_library/${fname}`);
    assert.equal(publicHash, srcHash, `public/data/motion_library/${fname} must be byte-identical to data/motion_library/${fname}`);
  }
});

test('loadMotionLibraryRules loads all 4 real JSONs via Node fs.readFileSync and browser fetch with usingBuiltinFallback === false', async () => {
  clearMotionLibraryData();
  assert.equal(getMotionLibraryState().usingBuiltinFallback, true);

  // 1. Node fs.readFileSync path (default './data/motion_library')
  const nodeRes = await loadMotionLibraryRules('./data/motion_library');
  assert.equal(nodeRes.loaded, true);
  assert.equal(nodeRes.usingBuiltinFallback, false);
  assert.equal(nodeRes.source, 'data/motion_library');
  assert.equal(nodeRes.templates, 72);
  assert.equal(nodeRes.clades, 26);
  assert.equal(nodeRes.archetypes, 10);
  assert.equal(nodeRes.romJoints, 20);

  const state = getMotionLibraryState();
  assert.equal(state.usingBuiltinFallback, false);
  assert.equal(state.templates, 72);
  assert.equal(state.clades, 26);
  assert.equal(state.archetypes, 10);
  assert.equal(state.romJoints, 20);
  assert.equal(getMotionLibraryTemplates().length, 72);

  // 2. Browser fetch path (Vite / GitHub Pages serving public/data/motion_library/)
  clearMotionLibraryData();
  const origFetch = globalThis.fetch;
  const fetchedUrls = [];
  globalThis.fetch = async (url) => {
    fetchedUrls.push(String(url));
    const fname = path.basename(String(url));
    const abs = path.join(REPO_ROOT, 'public/data/motion_library', fname);
    if (!fs.existsSync(abs)) return { ok: false, status: 404 };
    const text = fs.readFileSync(abs, 'utf8');
    return { ok: true, status: 200, json: async () => JSON.parse(text) };
  };
  try {
    const fetchRes = await loadMotionLibraryRules('http://localhost:5173/data/motion_library');
    assert.equal(fetchRes.loaded, true);
    assert.equal(fetchRes.usingBuiltinFallback, false);
    assert.equal(fetchRes.templates, 72);
    assert.equal(fetchRes.clades, 26);
    assert.equal(fetchRes.archetypes, 10);
    assert.equal(fetchRes.romJoints, 20);
    assert.equal(fetchedUrls.length, 4);
  } finally {
    globalThis.fetch = origFetch;
  }

  // Reload from local path for subsequent tests
  await loadMotionLibraryRules('./data/motion_library');
});

test('All 72 templates evaluate across 7 representative clades with 0 ROM violations', async () => {
  await loadMotionLibraryRules('./data/motion_library');
  const allIds = getMotionLibraryTemplates();
  assert.equal(allIds.length, 72);

  const repClades = [
    ['dragon', 'dragon', 'draconic_winged_apex'],
    ['goblin', 'goblin', 'agile_biped'],
    ['wolf', 'wolf_canid', 'digitigrade_predator'],
    ['bird', 'poultry_waterfowl_songbird', 'avian_percher_and_raptor'],
    ['slime', 'amorphous_slime_elemental', 'amorphous_slime'],
    ['boarfolk', 'horse_cattle_swine', 'ungulate_quadruped'],
    ['quadruped_herbivore', 'deer_cervid', 'ungulate_quadruped'],
  ];

  const phases = [0, 0.25, 0.5, 0.75, 1.0];
  let sampleCount = 0;
  let totalViolations = 0;

  for (const [subject, expectedCladeId, expectedArchId] of repClades) {
    const mlClade = resolveMotionLibraryClade(subject);
    assert.ok(mlClade, `${subject} must resolve to a Wave-7 clade`);
    assert.equal(mlClade.id, expectedCladeId, `${subject} clade mismatch`);
    assert.equal(mlClade.archetype, expectedArchId, `${subject} archetype mismatch`);

    for (const tid of allIds) {
      assert.equal(isExtendedEmergentKey(tid), true, `${tid} must register as extended cue key`);
      for (const u of phases) {
        const res = evaluateMotionLibraryTemplate(tid, 0, {
          archetypeId: expectedArchId,
          normalizedU: u,
          intensity: 1.0,
        });
        assert.ok(res, `Failed to evaluate ${tid} at u=${u}`);
        sampleCount += 1;
        totalViolations += res.romViolations.length;
      }
    }
  }

  assert.equal(sampleCount, 72 * 7 * 5);
  assert.equal(totalViolations, 0, `Expected 0 ROM violations across all 2520 samples, got ${totalViolations}`);
});

test('Showcase clade panel exposes clade-filtered canonical actions, blocks dragon tantrum/preen, and drives asymmetric bird preen with 0 ROM violations', async () => {
  await loadMotionLibraryRules('./data/motion_library');

  // Disambiguation rules from clade_dignity_matrix_26.json
  assert.equal(resolveMotionLibraryClade('mandrake').id, 'botanical_treant_mandrake');
  assert.equal(resolveMotionLibraryClade('giant_crab').id, 'crustacean_crab');
  assert.equal(resolveMotionLibraryClade('skeletal_dragon').id, 'skeleton_undead');
  assert.equal(resolveMotionLibraryClade('clockwork_spider').id, 'construct_golem');

  // Dragon (ApexRegal): strictly blocked from tantrum & preen, exposes canonical draconic actions
  const drakePack = getCladeShowcaseActions('c7_apex_blacksteel_taildrake', []);
  assert.equal(drakePack.usingBuiltinFallback, false);
  assert.equal(drakePack.motionLibraryClade, 'dragon');
  assert.equal(drakePack.dignity, 'ApexRegal');
  const drakeKeys = drakePack.actions.map((a) => a.key);
  assert.equal(drakeKeys.includes('tantrum'), false);
  assert.equal(drakeKeys.includes('tantrum_stomp_flail'), false);
  assert.equal(drakeKeys.includes('preen'), false);
  assert.equal(drakeKeys.includes('preen_wing_feather'), false);
  assert.equal(drakeKeys.includes('draconic_wing_mantle'), true);
  assert.equal(drakeKeys.includes('draconic_smoke_exhale'), true);
  assert.equal(drakeKeys.includes('roost_fold_dragon'), true);
  assert.equal(isMotionLibraryActionAllowed('dragon', 'tantrum_stomp_flail'), false);
  assert.equal(isMotionLibraryActionAllowed('dragon', 'preen_wing_feather'), false);

  const drakeGroup = buildTestCreatureThreeGroup(true);
  const drakeCf = new CreaturePoseCrossfader(drakeGroup, 0.22);
  const drakeDriver = new ExtendedCreatureCueDriver(drakeGroup, drakeCf, 'dragon');
  assert.equal(drakeDriver.apply('tantrum_stomp_flail', 0.3), false, 'dragon driver must block tantrum_stomp_flail');
  assert.equal(drakeDriver.apply('tantrum', 0.3), false, 'dragon driver must block legacy tantrum');
  assert.equal(drakeDriver.apply('preen_wing_feather', 0.3), false, 'dragon driver must block preen_wing_feather');
  assert.equal(drakeDriver.apply('draconic_wing_mantle', 0.6), true, 'dragon driver must animate draconic_wing_mantle');
  assert.equal(drakeDriver.getLastTemplateSample().romViolations.length, 0);
  drakeDriver.dispose();
  drakeCf.dispose();

  // Goblin: allowed tantrum_stomp_flail, blocked preen_wing_feather
  const gobPack = getCladeShowcaseActions('cfam_goblin_camp_scavenger', []);
  assert.equal(gobPack.usingBuiltinFallback, false);
  assert.equal(gobPack.actions.some((a) => a.key === 'tantrum_stomp_flail'), true);
  assert.equal(gobPack.actions.some((a) => a.key === 'preen_wing_feather'), false);

  // Bird: gets true asymmetric preen_wing_feather on Three.js rig with 0 ROM violations
  const birdPack = getCladeShowcaseActions('c4_wildlife_sparrow', []);
  assert.equal(birdPack.usingBuiltinFallback, false);
  assert.equal(birdPack.actions.some((a) => a.key === 'preen_wing_feather'), true);

  const birdGroup = buildTestCreatureThreeGroup(true);
  const birdCf = new CreaturePoseCrossfader(birdGroup, 0.22);
  const birdStab = new ShowcaseAnatomicalStabilizer(birdGroup, 'c4_wildlife_sparrow');
  const birdDriver = new ExtendedCreatureCueDriver(birdGroup, birdCf, 'c4_wildlife_sparrow');
  const wingL = birdGroup.getObjectByName('wing_L_shoulder');
  const wingR = birdGroup.getObjectByName('wing_R_shoulder');
  const neck = birdGroup.getObjectByName('neck_0');
  const jaw = birdGroup.getObjectByName('jaw');
  const rad2deg = 180 / Math.PI;
  let maxAsymDeg = 0;
  let maxNeckYawDeg = 0;
  let maxJawDeg = 0;
  let romViolations = 0;

  for (let i = 0; i <= 25; i += 1) {
    const t = i * 0.1;
    assert.equal(birdDriver.apply('preen_wing_feather', t), true);
    birdStab.stabilize('preen_wing_feather', 0.1, t);
    const dx = (wingL.rotation.x - wingR.rotation.x) * rad2deg;
    const dy = (wingL.rotation.y - wingR.rotation.y) * rad2deg;
    const dz = (wingL.rotation.z - wingR.rotation.z) * rad2deg;
    maxAsymDeg = Math.max(maxAsymDeg, Math.hypot(dx, dy, dz));
    maxNeckYawDeg = Math.max(maxNeckYawDeg, Math.abs(neck.rotation.y * rad2deg));
    maxJawDeg = Math.max(maxJawDeg, Math.abs(jaw.rotation.x * rad2deg));
    const boneAngles = {
      wing_L: { rx: wingL.rotation.x * rad2deg, ry: wingL.rotation.y * rad2deg, rz: wingL.rotation.z * rad2deg },
      wing_R: { rx: wingR.rotation.x * rad2deg, ry: wingR.rotation.y * rad2deg, rz: wingR.rotation.z * rad2deg },
      neck: { rx: neck.rotation.x * rad2deg, ry: neck.rotation.y * rad2deg, rz: neck.rotation.z * rad2deg },
      jaw: { rx: jaw.rotation.x * rad2deg, ry: jaw.rotation.y * rad2deg, rz: jaw.rotation.z * rad2deg },
    };
    romViolations += checkMotionLibraryRomViolations(boneAngles, {
      archetypeId: 'avian_percher_and_raptor',
      isFlight: false,
    }).length;
  }

  assert.ok(maxAsymDeg >= 15, `Bird preen_wing_feather must be asymmetric >= 15 deg (got ${maxAsymDeg.toFixed(2)})`);
  assert.ok(maxNeckYawDeg >= 25, `Bird preen_wing_feather neck must turn >= 25 deg (got ${maxNeckYawDeg.toFixed(2)})`);
  assert.ok(maxJawDeg >= 5, `Bird preen_wing_feather jaw must nibble >= 5 deg (got ${maxJawDeg.toFixed(2)})`);
  assert.equal(romViolations, 0, `Bird preen_wing_feather must have 0 ROM violations (got ${romViolations})`);

  birdDriver.dispose();
  birdStab.dispose();
  birdCf.dispose();
  clearMotionLibraryData();
});

test('Modified and added motion library wiring files adhere to character hygiene', () => {
  const files = [
    'godot/scripts/creature_animator.gd',
    'src/dev/showcase/Turn24ShowcaseExtensions.js',
    'godot/tests/headless_v06_motion_library_wiring.gd',
    'tests/motion_library_showcase_wiring.test.mjs',
  ];
  const emojiRe = /\p{Extended_Pictographic}/u;
  for (const rel of files) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(content.includes(' \u00b7 '), false, `Forbidden spaced middle-dot in ${rel}`);
    assert.equal(emojiRe.test(content), false, `Forbidden emoji in ${rel}`);
  }
});
