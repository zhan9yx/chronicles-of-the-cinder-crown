/**
 * @file tests/motion-weapon-class-and-item1-fixes.test.js
 * Verification suite for Wave 3C-1:
 *   1. MotionClassification avian vs perch aquatic ordering fix.
 *   2. turn24CladeCatalog plant vs bovine/cervine vine-suffix guard.
 *   3. turn24CueDriver hydraulic_brace and gel_breathe_pulse live oscillation.
 *   4. cfam_troll_base native clip 3D bone delta (matching cfam_troll_elite).
 *   5. data/motion_library/v2/combat_sets.json mirror byte-parity, 7 monster
 *      weapon-class variants, strict joint limits, and in-memory V2 compilation.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import { packSources, readDescriptor } from '../src/core/asset_runtime/PackSources.js';
import { classifyMotionSpecies } from '../src/core/creature_motion/MotionClassification.js';
import {
  CreaturePoseCrossfader,
  ExtendedCreatureCueDriver,
  ShowcaseAnatomicalStabilizer,
  getCladeShowcaseActions,
  loadMotionLibraryRules,
  resolveCreatureClade,
} from '../src/dev/showcase/Turn24ShowcaseExtensions.js';
import { ShowcaseSoftIkRig } from '../src/dev/showcase/ShowcaseSoftIk.js';
import { convertHandleToThreeGroup } from '../src/dev/assetViewerApp.js';
import { previewTiming } from '../src/dev/MotionPreview.js';
import { compileMotionProgram } from '../scripts/export/lib/motion-v2-compiler.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const SPACED_MIDDOT_RE = new RegExp(' \\u00b7 ');
const EMOJI_RE = /\p{Extended_Pictographic}/gu;

const EXPECTED_MONSTER_WEAPON_VARIANTS = [
  'goblin_shiv_flurry',
  'orc_greataxe_cleave',
  'kobold_pick_thrust',
  'boarfolk_spear_charge',
  'skeleton_halberd_sweep',
  'drow_crossbow_snap',
  'troll_greatclub_overhead',
];

const EXPECTED_PHASES = [
  'windup',
  'active',
  'release',
  'recovery',
  'cancel_window',
  'interrupted',
];

let cachedEntries = null;
async function getCatalogEntriesById() {
  if (cachedEntries) return cachedEntries;
  await loadMotionLibraryRules('./data/motion_library');
  const map = new Map();
  for (const rec of packSources()) {
    const pack = await readDescriptor(rec);
    for (const entry of pack.entries || []) {
      map.set(entry.id, entry);
    }
  }
  cachedEntries = map;
  return map;
}

function measureCueDeltas(rootGroup, driver, cueKey, frames = 24, dt = 0.05) {
  const nodes = [];
  rootGroup.traverse((node) => {
    if (node !== rootGroup && !node.isMesh && node.name) nodes.push(node);
  });
  driver.apply(cueKey, 0);
  const rest0 = nodes.map((n) => ({
    rx: n.rotation.x,
    ry: n.rotation.y,
    rz: n.rotation.z,
    px: n.position.x,
    py: n.position.y,
    pz: n.position.z,
    sx: n.scale.x,
    sy: n.scale.y,
    sz: n.scale.z,
  }));
  let maxPosRotDelta = 0;
  let maxScaleDelta = 0;
  let minKneeLeft = Infinity;
  let minKneeRight = Infinity;
  let maxElbowLeft = -Infinity;
  let maxElbowRight = -Infinity;
  let hasNan = false;

  for (let f = 0; f < frames; f += 1) {
    driver.apply(cueKey, f * dt);
    for (let i = 0; i < nodes.length; i += 1) {
      const n = nodes[i];
      const r0 = rest0[i];
      if (
        !Number.isFinite(n.rotation.x) ||
        !Number.isFinite(n.rotation.y) ||
        !Number.isFinite(n.rotation.z) ||
        !Number.isFinite(n.position.x) ||
        !Number.isFinite(n.position.y) ||
        !Number.isFinite(n.position.z) ||
        !Number.isFinite(n.scale.x) ||
        !Number.isFinite(n.scale.y) ||
        !Number.isFinite(n.scale.z)
      ) {
        hasNan = true;
      }
      const dPR = Math.max(
        Math.abs(n.rotation.x - r0.rx),
        Math.abs(n.rotation.y - r0.ry),
        Math.abs(n.rotation.z - r0.rz),
        Math.abs(n.position.x - r0.px),
        Math.abs(n.position.y - r0.py),
        Math.abs(n.position.z - r0.pz)
      );
      const dS = Math.max(
        Math.abs(n.scale.x - r0.sx),
        Math.abs(n.scale.y - r0.sy),
        Math.abs(n.scale.z - r0.sz)
      );
      if (dPR > maxPosRotDelta) maxPosRotDelta = dPR;
      if (dS > maxScaleDelta) maxScaleDelta = dS;
      const name = n.name.toLowerCase();
      if (name === 'leg_l_lower' || name === 'shin.l') minKneeLeft = Math.min(minKneeLeft, n.rotation.x);
      if (name === 'leg_r_lower' || name === 'shin.r') minKneeRight = Math.min(minKneeRight, n.rotation.x);
      if (name === 'arm_l_lower' || name === 'forearm.l') maxElbowLeft = Math.max(maxElbowLeft, n.rotation.x);
      if (name === 'arm_r_lower' || name === 'forearm.r') maxElbowRight = Math.max(maxElbowRight, n.rotation.x);
    }
  }
  return {
    maxPosRotDelta,
    maxScaleDelta,
    minKneeLeft,
    minKneeRight,
    maxElbowLeft,
    maxElbowRight,
    hasNan,
  };
}

test('MotionClassification classifies perched birds as avian and keeps real perch fish aquatic', () => {
  assert.equal(classifyMotionSpecies(['c5_pet_perch_crested_parakeet']), 'avian');
  assert.equal(
    classifyMotionSpecies(['c5_pet_perch_crested_parakeet'], { clade: 'poultry_waterfowl_songbird' }),
    'avian'
  );
  assert.equal(classifyMotionSpecies(['c3_sk_furn_carved_eagle_falcon_perch_chest']), 'avian');
  assert.equal(classifyMotionSpecies(['c10_alp_crow_perch_weathered_crag']), 'avian');
  assert.equal(classifyMotionSpecies(['perch_owl_companion']), 'avian');
  assert.equal(classifyMotionSpecies(['finch_perch_toy']), 'avian');

  assert.equal(classifyMotionSpecies(['river_perch']), 'aquatic');
  assert.equal(classifyMotionSpecies(['yellow_perch']), 'aquatic');
  assert.equal(classifyMotionSpecies(['perch']), 'aquatic');
  assert.equal(classifyMotionSpecies(['rainbow_trout']), 'aquatic');
  assert.equal(classifyMotionSpecies(['golden_carp']), 'aquatic');
});

test('turn24CladeCatalog classifies aurochs and stag as ungulates rather than plant while preserving botanical clades', async () => {
  const entries = await getCatalogEntriesById();

  const aurochs = entries.get('c6_mhe_redhorn_aurochs');
  assert.ok(aurochs, 'c6_mhe_redhorn_aurochs must exist in catalog');
  assert.equal(resolveCreatureClade({ entry: aurochs }), 'horse_cattle');
  const aurochsActions = getCladeShowcaseActions({ entry: aurochs }, []).actions.map((a) => a.key);
  for (const forbidden of ['root_tendril_slam', 'canopy_rustle', 'root_anchor_sway', 'spore_shriek_pulse']) {
    assert.equal(aurochsActions.includes(forbidden), false, `aurochs must not receive ${forbidden}`);
  }

  const stag = entries.get('c6_mhe_frosthorn_stag');
  assert.ok(stag, 'c6_mhe_frosthorn_stag must exist in catalog');
  assert.equal(resolveCreatureClade({ entry: stag }), 'deer');

  assert.equal(resolveCreatureClade({ id: 'divine_knight_guard' }), 'humanoid');
  assert.equal(resolveCreatureClade({ id: 'ravine_wolf_alpha' }), 'wolf');

  for (const plantId of [
    'cfam_treant_base',
    'cfam_dryad_base',
    'c2_mon_shrieking_abyss_mandrake',
    'cfam_man_eating_plant_base',
    'c2_mon_sporelight_walking_myconid_guard',
  ]) {
    const entry = entries.get(plantId);
    assert.ok(entry, `${plantId} must exist in catalog`);
    assert.equal(resolveCreatureClade({ entry }), 'plant', `${plantId} must remain plant`);
  }
});

test('hydraulic_brace and gel_breathe_pulse produce clean anatomically safe non-zero bone deltas', async () => {
  const entries = await getCatalogEntriesById();

  // hydraulic_brace on furnace golem construct
  const golemEntry = entries.get('c4_ca_mon_steam_slag_furnace_golem');
  assert.ok(golemEntry, 'golem entry must exist');
  const golemHandle = golemEntry.buildVisual({ lodLevel: 1 });
  const golemCv = convertHandleToThreeGroup(golemHandle, false, 1, golemEntry);
  const golemCf = new CreaturePoseCrossfader(golemCv.group);
  const golemDriver = new ExtendedCreatureCueDriver(golemCv.group, golemCf, { entry: golemEntry, handle: golemHandle });
  try {
    const res = measureCueDeltas(golemCv.group, golemDriver, 'hydraulic_brace');
    assert.equal(res.hasNan, false);
    assert.ok(res.maxPosRotDelta > 0.02, `expected hydraulic_brace delta > 0.02, got ${res.maxPosRotDelta}`);
    assert.ok(res.minKneeLeft >= 0, `expected non-negative left knee, got ${res.minKneeLeft}`);
    assert.ok(res.minKneeRight >= 0, `expected non-negative right knee, got ${res.minKneeRight}`);
    assert.ok(res.maxElbowLeft <= 0.02, `expected safe left elbow <= 0.02, got ${res.maxElbowLeft}`);
    assert.ok(res.maxElbowRight <= 0.02, `expected safe right elbow <= 0.02, got ${res.maxElbowRight}`);
  } finally {
    golemDriver.dispose();
    golemCf.dispose();
    golemCv.dispose();
    golemHandle.dispose();
  }

  // gel_breathe_pulse on slime with core/crest AND elemental without core/crest
  for (const slimeId of ['cfam_slime_mire_gel', 'cfam_fire_elemental_base', 'cfam_ice_elemental_base']) {
    const entry = entries.get(slimeId);
    assert.ok(entry, `${slimeId} must exist`);
    const handle = entry.buildVisual({ lodLevel: 1 });
    const cv = convertHandleToThreeGroup(handle, false, 1, entry);
    const cf = new CreaturePoseCrossfader(cv.group);
    const driver = new ExtendedCreatureCueDriver(cv.group, cf, { entry, handle });
    try {
      const res = measureCueDeltas(cv.group, driver, 'gel_breathe_pulse');
      assert.equal(res.hasNan, false);
      assert.ok(res.maxPosRotDelta > 0.01, `${slimeId} gel_breathe_pulse pos/rot delta=${res.maxPosRotDelta}`);
      assert.ok(res.maxScaleDelta > 0.05, `${slimeId} gel_breathe_pulse scale delta=${res.maxScaleDelta}`);
    } finally {
      driver.dispose();
      cf.dispose();
      cv.dispose();
      handle.dispose();
    }
  }

  // Synthetic body-only slime rig (no torso, core, or crest bone)
  const root = new THREE.Group();
  root.name = 'root';
  const body = new THREE.Group();
  body.name = 'body';
  body.position.set(0, 0.3, 0);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), new THREE.MeshBasicMaterial());
  body.add(mesh);
  root.add(body);
  const cf = new CreaturePoseCrossfader(root);
  const driver = new ExtendedCreatureCueDriver(root, cf, { id: 'synthetic_slime' });
  try {
    const res = measureCueDeltas(root, driver, 'gel_breathe_pulse');
    assert.equal(res.hasNan, false);
    assert.ok(res.maxPosRotDelta > 0.005, `body-only slime pos/rot delta=${res.maxPosRotDelta}`);
    assert.ok(res.maxScaleDelta > 0.05, `body-only slime scale delta=${res.maxScaleDelta}`);
    assert.ok(body.position.y >= 0.3 - 1e-6, `body-only slime must not sink below rest height`);
  } finally {
    driver.dispose();
    cf.dispose();
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
});

test('cfam_troll_base native clips produce > 0 live 3D bone delta and preserve pack hygiene', async () => {
  const trollSrc = fs.readFileSync(
    path.join(REPO_ROOT, 'src/content/packs/fauna/creature_families_expansion/fam_troll_base.js'),
    'utf8'
  );
  const codeOnly = trollSrc.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  assert.equal(/_apply[A-Za-z0-9_]*BotwClip/.test(codeOnly), false);
  assert.equal(/\bHIGH_TIER_VARIANTS\b/.test(codeOnly), false);
  assert.equal(/from\s+['"]three['"]/.test(codeOnly), false);
  assert.equal(/\bmatte_voxel\b/.test(codeOnly), false);

  const entries = await getCatalogEntriesById();
  const entry = entries.get('cfam_troll_base');
  assert.ok(entry, 'cfam_troll_base must exist');
  const handle = entry.buildVisual({ lodLevel: 1 });
  const cv = convertHandleToThreeGroup(handle, false, 1, entry);
  const cf = new CreaturePoseCrossfader(cv.group);
  const stab = new ShowcaseAnatomicalStabilizer(cv.group, { entry, handle });
  const softIk = new ShowcaseSoftIkRig(cv.group, { entry, handle });
  try {
    const bones = [];
    cv.group.traverse((n) => {
      if (n !== cv.group && !n.isMesh && n.name) bones.push(n);
    });
    for (const clip of ['walk', 'run', 'prowl', 'backstep', 'attack', 'attack_stomp', 'attack_bite']) {
      for (const withSync of [false, true]) {
        cf.restoreRestPose();
        let first = null;
        let maxDelta = 0;
        let minKnee = Infinity;
        for (let f = 0; f < 24; f += 1) {
          const t = f * 0.05;
          handle.animate(t, clip, previewTiming(handle, clip, t));
          if (withSync) cv.syncPose();
          stab.stabilize(clip, 0.05, t);
          softIk.applySoftIk(cv.group, t, clip, 0.05, 0, { drivenByCueDriver: false });
          const snap = bones.map((b) => [b.rotation.x, b.rotation.y, b.rotation.z, b.position.x, b.position.y, b.position.z]);
          if (!first) {
            first = snap;
          } else {
            for (let i = 0; i < bones.length; i += 1) {
              for (let k = 0; k < 6; k += 1) {
                assert.ok(Number.isFinite(snap[i][k]), `NaN on cfam_troll_base ${clip} ${bones[i].name}`);
                const d = Math.abs(snap[i][k] - first[i][k]);
                if (d > maxDelta) maxDelta = d;
              }
            }
          }
          const ll = cv.group.getObjectByName('leg_L_lower');
          const rl = cv.group.getObjectByName('leg_R_lower');
          if (ll) minKnee = Math.min(minKnee, ll.rotation.x);
          if (rl) minKnee = Math.min(minKnee, rl.rotation.x);
        }
        const minExpected = withSync ? 0.30 : 1e-4;
        assert.ok(
          maxDelta > minExpected,
          `cfam_troll_base ${clip} (sync=${withSync}) expected live 3D delta > ${minExpected}, got ${maxDelta}`
        );
        assert.ok(minKnee >= -1e-4, `cfam_troll_base ${clip} (sync=${withSync}) knee inversion ${minKnee}`);
      }
    }

    // Kernel overlay motionState must still work cleanly on idle + startle
    handle.clearOverlays();
    handle.animate(1.0, 'idle');
    handle.animate(1.0, 'idle', { overlays: [{ key: 'startle', phase: 'hold', u: 0.5, weight: 1 }] });
    assert.equal(handle.motionState?.composition?.applied?.[0]?.key, 'startle');
  } finally {
    softIk.dispose();
    stab.dispose();
    cf.dispose();
    cv.dispose();
    handle.dispose();
  }
});

test('combat_sets.json mirror is byte-identical, preserves 14 canonical sets, adds 7 valid monster variants, and compiles cleanly', () => {
  const srcPath = path.join(REPO_ROOT, 'data/motion_library/v2/combat_sets.json');
  const mirrorPath = path.join(REPO_ROOT, 'godot/data/motion_library/v2/combat_sets.json');
  const srcBytes = fs.readFileSync(srcPath);
  const mirrorBytes = fs.readFileSync(mirrorPath);

  assert.equal(srcBytes.equals(mirrorBytes), true, 'combat_sets.json and godot mirror must be byte-identical');
  const srcSha = crypto.createHash('sha256').update(srcBytes).digest('hex');
  const dstSha = crypto.createHash('sha256').update(mirrorBytes).digest('hex');
  assert.equal(srcSha, dstSha);

  const srcText = srcBytes.toString('utf8');
  assert.equal(SPACED_MIDDOT_RE.test(srcText), false, 'combat_sets.json must contain zero spaced middots');
  const emojiMatches = (srcText.match(EMOJI_RE) || []).filter((ch) => {
    const cp = ch.codePointAt(0);
    return cp !== 0x00a9 && cp !== 0x00ae && cp !== 0x2122;
  });
  assert.equal(emojiMatches.length, 0, `combat_sets.json must contain zero emoji, found ${emojiMatches.join('')}`);

  const doc = JSON.parse(srcText);
  assert.equal(doc.combatSets.length, 14, 'must preserve exactly 14 canonical combatSets');
  assert.equal(doc.bodyScaleProfiles.length, 6, 'must preserve all 6 bodyScaleProfiles');
  assert.ok(Array.isArray(doc.monsterWeaponVariants), 'must expose monsterWeaponVariants array');

  const combatSetIds = new Set(doc.combatSets.map((c) => c.setId));
  const bodyScaleIds = new Set(doc.bodyScaleProfiles.map((b) => b.id));
  const variantById = new Map(doc.monsterWeaponVariants.map((v) => [v.variantId, v]));

  assert.equal(doc.monsterWeaponVariants.length, EXPECTED_MONSTER_WEAPON_VARIANTS.length);
  for (const id of EXPECTED_MONSTER_WEAPON_VARIANTS) {
    const v = variantById.get(id);
    assert.ok(v, `missing monsterWeaponVariant ${id}`);
    assert.equal(v.setId, id);
    assert.ok(combatSetIds.has(v.baseCombatSetId), `${id} baseCombatSetId invalid: ${v.baseCombatSetId}`);
    assert.ok(bodyScaleIds.has(v.bodyScaleProfileId), `${id} bodyScaleProfileId invalid: ${v.bodyScaleProfileId}`);
    assert.ok(v.cadenceScale > 0 && v.cadenceScale < 2.0);
    assert.ok(v.timingDefaultsMs.windupMs > 0);
    assert.ok(v.timingDefaultsMs.activeMs > 0);
    assert.ok(v.timingDefaultsMs.recoveryMs > 0);
    assert.ok(v.timingDefaultsMs.cancelAfterMs >= v.timingDefaultsMs.windupMs + v.timingDefaultsMs.activeMs);
    assert.equal(v.phaseEvents.length, 5);

    for (const phase of EXPECTED_PHASES) {
      const kf = v.phaseKeyframes[phase];
      assert.ok(kf && typeof kf === 'object', `${id} missing phase ${phase}`);
      for (const [bone, vec] of Object.entries(kf)) {
        assert.equal(vec.length, 3, `${id}.${phase}.${bone} must be [rx, ry, rz]`);
        for (const angle of vec) assert.ok(Number.isFinite(angle), `non-finite angle in ${id}.${phase}.${bone}`);
        if (bone === 'forearm.L' || bone === 'forearm.R') {
          assert.ok(vec[0] <= 0, `${id}.${phase}.${bone} hyperextended elbow rx=${vec[0]}`);
        }
        if (bone === 'shin.L' || bone === 'shin.R') {
          assert.ok(vec[0] >= 0, `${id}.${phase}.${bone} backward knee rx=${vec[0]}`);
        }
      }
    }
  }

  // Authentic cadence hierarchy: agile goblin < kobold < boarfolk < orc < colossal troll
  assert.ok(
    variantById.get('goblin_shiv_flurry').timingDefaultsMs.windupMs <
      variantById.get('kobold_pick_thrust').timingDefaultsMs.windupMs
  );
  assert.ok(
    variantById.get('kobold_pick_thrust').timingDefaultsMs.windupMs <
      variantById.get('boarfolk_spear_charge').timingDefaultsMs.windupMs
  );
  assert.ok(
    variantById.get('boarfolk_spear_charge').timingDefaultsMs.windupMs <
      variantById.get('orc_greataxe_cleave').timingDefaultsMs.windupMs
  );
  assert.ok(
    variantById.get('orc_greataxe_cleave').timingDefaultsMs.windupMs <
      variantById.get('troll_greatclub_overhead').timingDefaultsMs.windupMs
  );

  // In-memory V2 compilation check (without mutating public/ or godot/ compiled snapshot)
  const compiled = compileMotionProgram({ throwOnError: false });
  assert.equal(compiled.ok, true, `compileMotionProgram failed: ${JSON.stringify(compiled.errors || [])}`);
  assert.equal(compiled.errors.length, 0);
});
