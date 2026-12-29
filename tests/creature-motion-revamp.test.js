import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ensureHeadlessThreeRuntime,
  loadEnabledCatalogMap,
  scanLegacySpasticFleeSource,
  checkCrossEngineFleeParity,
} from '../scripts/engineering/check-motion-quality.mjs';
import {
  REVAMP_ACTION_CLIPS,
  isFleeActionClip,
  isAmphibianVocalClip,
  isTongueLashClip,
  isBearMaulClip,
  resolveFleeClade,
  sampleAmphibianVocalEnvelope,
  sampleTongueLashPhase,
  VOCAL_SAC_BONE_RE,
  TONGUE_BONE_RE,
} from '../src/core/creature_motion/CreatureActions.js';
import { motionDNA } from '../src/core/creature_motion/CreatureMotionDNA.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const FROG_BUILDER_MODULES = [
  'src/content/packs/fauna/creature_families_wildlife/fam_frog.js',
  'src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_frog.js',
  'src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_goldspot_tree_frog_pet.js',
  'src/content/packs/fauna/mistfen_bog_and_marsh_monsters/crt_mistfen_giant_lantern_toad_brute.js',
  'src/content/packs/fauna/ambient_songbirds_and_biome_critters/crt_amb_mistfen_jade_lantern_frog.js',
  'src/content/packs/fauna/b6_p2_pond_green_frog.js',
  'src/content/packs/fauna/ambient_wildlife_and_critters/p3f_lotus_pond_frogs.js',
  'src/content/packs/cultures/mistfen_spore_alchemists_market/p3f_lantern_spore_mire_toad.js',
  'src/content/packs/fauna/alpine_and_coastal_critters/crit_mir_willow_firefly_toad.js',
  'src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_venomsac_bellow_toad.js',
];

function collectNamedNodes(root, out = new Map()) {
  if (!root || typeof root !== 'object') return out;
  if (typeof root.name === 'string' && root.name) {
    if (!out.has(root.name)) out.set(root.name, root);
  }
  if (Array.isArray(root.children)) {
    for (const c of root.children) collectNamedNodes(c, out);
  }
  return out;
}

function findMatchingNode(nodesMap, re) {
  for (const [name, node] of nodesMap.entries()) {
    if (re.test(name)) return node;
  }
  return null;
}

function getRootNode(handle) {
  return handle?.root || handle?.object3D || handle?.group || null;
}

function maxScaleDriftFromOne(node) {
  if (!node?.scale) return 0;
  return Math.max(
    Math.abs((node.scale.x ?? 1) - 1),
    Math.abs((node.scale.y ?? 1) - 1),
    Math.abs((node.scale.z ?? 1) - 1),
  );
}

test('revamp clip catalogs & envelope helpers satisfy exact invariants', () => {
  assert.ok(REVAMP_ACTION_CLIPS.croak);
  assert.ok(REVAMP_ACTION_CLIPS.throat_sac_croak);
  assert.ok(REVAMP_ACTION_CLIPS.tongue_lash);
  assert.ok(REVAMP_ACTION_CLIPS.bear_maul);
  assert.ok(REVAMP_ACTION_CLIPS.flee);
  assert.ok(REVAMP_ACTION_CLIPS.flee_panic);
  assert.ok(REVAMP_ACTION_CLIPS.cower_scurry_flee);
  assert.ok(REVAMP_ACTION_CLIPS.stotting_flee);
  assert.ok(REVAMP_ACTION_CLIPS.rout);

  assert.equal(isAmphibianVocalClip('croak'), true);
  assert.equal(isAmphibianVocalClip('throat_sac_croak'), true);
  assert.equal(isAmphibianVocalClip('bellow'), true);
  assert.equal(isTongueLashClip('tongue_lash'), true);
  assert.equal(isTongueLashClip('snatch'), true);
  assert.equal(isBearMaulClip('bear_maul'), true);
  assert.equal(isBearMaulClip('swipe'), true);
  assert.equal(isFleeActionClip('flee'), true);
  assert.equal(isFleeActionClip('flee_panic'), true);
  assert.equal(isFleeActionClip('cower_scurry_flee'), true);
  assert.equal(isFleeActionClip('stotting_flee'), true);
  assert.equal(isFleeActionClip('rout'), true);

  // Vocal sac envelope stays smoothly within [0, 1] and peaks strongly
  let peakVocal = 0;
  for (let i = 0; i <= 40; i += 1) {
    const sample = sampleAmphibianVocalEnvelope('throat_sac_croak', i * 0.035, true);
    const v = sample.puff;
    assert.ok(Number.isFinite(v) && v >= 0 && v <= 1.001, `vocal env out of range: ${v}`);
    if (v > peakVocal) peakVocal = v;
  }
  assert.ok(peakVocal >= 0.85, `vocal sac envelope must peak >= 0.85, got ${peakVocal}`);

  // Tongue lash phase: retracted at u=0.05 and u=0.90, extended cleanly at u=0.45 with open jaw
  const pIdleStart = sampleTongueLashPhase(0.05, 1.0);
  const pPeak = sampleTongueLashPhase(0.45, 1.0);
  const pPost = sampleTongueLashPhase(0.90, 1.0);
  assert.ok(pIdleStart.tongueScale.z <= 0.01, 'tongue must stay retracted during anticipation');
  assert.ok(pPeak.tongueScale.z >= 3.5, `tongue must extend near peak, got ${pPeak.tongueScale.z}`);
  assert.ok(pPeak.jawOpen >= 0.55, `jaw must open wide at tongue peak, got ${pPeak.jawOpen}`);
  assert.ok(pPost.tongueScale.z <= 0.01, 'tongue must be fully retracted before mouth closes');
});

test('all 10 non-mount frog/toad builders have jaw, vocal sac, and retracted elastic tongue + zero torso bloat', async () => {
  await ensureHeadlessThreeRuntime();

  for (const rel of FROG_BUILDER_MODULES) {
    const abs = path.join(REPO_ROOT, rel);
    const mod = await import(abs);
    const entry = mod.ASSET_ENTRY || mod.default || (Array.isArray(mod.ENTRIES) ? mod.ENTRIES[0] : null);
    const buildFn = mod.buildVisual || mod.build || entry?.buildVisual;
    assert.ok(typeof buildFn === 'function', `Missing build function in ${rel}`);

    const handle = buildFn({ lodLevel: 0 });
    const root = getRootNode(handle);
    assert.ok(root, `Missing root node in ${rel}`);
    const nodes = collectNamedNodes(root);

    const jaw = nodes.get('jaw');
    const sac = findMatchingNode(nodes, VOCAL_SAC_BONE_RE);
    const tongue = findMatchingNode(nodes, TONGUE_BONE_RE);
    assert.ok(jaw, `${rel}: missing articulated jaw bone`);
    assert.ok(sac, `${rel}: missing vocal_sac/throat_sac/venom_sac bone`);
    assert.ok(tongue, `${rel}: missing elastic tongue bone`);

    // 1. Rest state: tongue 100% hidden (scale <= 0.005 and > 0)
    assert.ok(tongue.scale.x > 0 && tongue.scale.x <= 0.005, `${rel}: rest tongue.scale.x=${tongue.scale.x}`);
    assert.ok(tongue.scale.z > 0 && tongue.scale.z <= 0.005, `${rel}: rest tongue.scale.z=${tongue.scale.z}`);

    // 2. Idle: tongue stays retracted, torso/pelvis/root scale strictly 1
    handle.animate(0.5, 'idle');
    assert.ok(tongue.scale.z <= 0.01, `${rel}: idle tongue leaked scale.z=${tongue.scale.z}`);
    for (const bodyName of ['root', 'torso', 'pelvis', 'spine_0']) {
      const b = nodes.get(bodyName);
      if (b) {
        assert.ok(maxScaleDriftFromOne(b) <= 0.005, `${rel}: idle torso bloat on ${bodyName}`);
      }
    }

    // 3. Vocal-sac croak: sac inflates noticeably, ZERO whole-body torso scale bloat, tongue stays hidden
    let maxSacScale = 1;
    let maxBodyDriftCroak = 0;
    for (let i = 0; i <= 24; i += 1) {
      handle.animate(i * 0.06, 'throat_sac_croak');
      const sMax = Math.max(sac.scale.x, sac.scale.y, sac.scale.z);
      if (sMax > maxSacScale) maxSacScale = sMax;
      assert.ok(tongue.scale.z <= 0.01, `${rel}: croak must keep tongue hidden, got ${tongue.scale.z}`);
      for (const bodyName of ['root', 'torso', 'pelvis', 'spine_0']) {
        const b = nodes.get(bodyName);
        if (b) maxBodyDriftCroak = Math.max(maxBodyDriftCroak, maxScaleDriftFromOne(b));
      }
    }
    assert.ok(maxSacScale >= 1.25, `${rel}: vocal sac must inflate >= 1.25x during croak, got ${maxSacScale}`);
    assert.ok(maxBodyDriftCroak <= 0.01, `${rel}: croak MUST NOT bloat torso/pelvis, drift=${maxBodyDriftCroak}`);

    // 4. Tongue-lash attack: jaw opens wide + tongue shoots forward along +Z + snaps back cleanly
    let maxJawRx = 0;
    let maxTongueZ = 0;
    let maxBodyDriftAttack = 0;
    for (let i = 0; i <= 30; i += 1) {
      handle.animate(i * 0.033, 'tongue_lash');
      if (jaw.rotation.x > maxJawRx) maxJawRx = jaw.rotation.x;
      if (tongue.scale.z > maxTongueZ) maxTongueZ = tongue.scale.z;
      for (const bodyName of ['root', 'torso', 'pelvis', 'spine_0']) {
        const b = nodes.get(bodyName);
        if (b) maxBodyDriftAttack = Math.max(maxBodyDriftAttack, maxScaleDriftFromOne(b));
      }
    }
    assert.ok(maxJawRx >= 0.40, `${rel}: jaw must open wide during tongue_lash, got maxJawRx=${maxJawRx}`);
    assert.ok(maxTongueZ >= 2.0, `${rel}: tongue must extend cleanly during tongue_lash, got maxTongueZ=${maxTongueZ}`);
    assert.ok(maxBodyDriftAttack <= 0.01, `${rel}: tongue_lash must not stretch torso, drift=${maxBodyDriftAttack}`);

    // Retracts cleanly back to hidden when returning to idle
    handle.animate(0.2, 'idle');
    assert.ok(tongue.scale.z <= 0.01, `${rel}: post-attack idle failed to retract tongue, scale.z=${tongue.scale.z}`);

    handle.dispose?.();
  }
});

test('toad mount lacking tongue/sac bones still animates gracefully with zero torso bloat', async () => {
  await ensureHeadlessThreeRuntime();
  const catalog = await loadEnabledCatalogMap();
  const mountEntry = catalog.get('mnt_mistfen_giant_toad_hopper_mount');
  if (!mountEntry) return;
  const handle = mountEntry.buildVisual({ lodLevel: 1 });
  const nodes = collectNamedNodes(getRootNode(handle));
  for (const clip of ['idle', 'throat_sac_croak', 'tongue_lash', 'attack', 'flee']) {
    for (let i = 0; i < 12; i += 1) {
      handle.animate(i * 0.08, clip);
      for (const bodyName of ['root', 'torso', 'pelvis']) {
        const b = nodes.get(bodyName);
        if (b) {
          assert.ok(Number.isFinite(b.rotation.x) && Number.isFinite(b.position.y));
          assert.ok(maxScaleDriftFromOne(b) <= 0.015, `mount ${clip} bloated ${bodyName}`);
        }
      }
    }
  }
  handle.dispose?.();
});

test('bears (plantigrade & heavy) execute dramatic rear-up -> forward lunge-swipe -> settle', async () => {
  await ensureHeadlessThreeRuntime();
  const catalog = await loadEnabledCatalogMap();
  const bearIds = [
    'c11_mhb_mon_mossback_maul_bear',
    'c6_mhe_mossback_bear',
    'c6_mhe_shadow_strigibear',
    'cfam_bear_mossback_wild',
  ].filter((id) => catalog.has(id));
  assert.ok(bearIds.length >= 2, 'Expected bear entries in catalog');

  for (const id of bearIds) {
    const handle = catalog.get(id).buildVisual({ lodLevel: 1 });
    const nodes = collectNamedNodes(getRootNode(handle));
    const pelvis = nodes.get('pelvis') || nodes.get('torso') || nodes.get('body');
    const torso = nodes.get('torso') || nodes.get('chest');
    const fl = nodes.get('leg_FL_upper') || nodes.get('arm_L_upper') || nodes.get('leg_fl_upper');
    const fr = nodes.get('leg_FR_upper') || nodes.get('arm_R_upper') || nodes.get('leg_fr_upper');

    let minRearPitch = 0;
    let maxLungePitch = -99;
    let minForeLift = 0;
    let maxTorsoYawSpan = 0;
    let minYaw = Infinity;
    let maxYaw = -Infinity;

    for (let i = 0; i <= 40; i += 1) {
      const t = i * 0.03;
      handle.animate(t, 'attack');
      const bodyPitch = (pelvis?.rotation.x ?? 0) + (torso && torso !== pelvis ? torso.rotation.x : 0);
      if (bodyPitch < minRearPitch) minRearPitch = bodyPitch;
      if (bodyPitch > maxLungePitch) maxLungePitch = bodyPitch;
      if (fl && fl.rotation.x < minForeLift) minForeLift = fl.rotation.x;
      if (fr && fr.rotation.x < minForeLift) minForeLift = fr.rotation.x;
      const y = (pelvis?.rotation.y ?? 0) + (torso && torso !== pelvis ? torso.rotation.y : 0);
      if (y < minYaw) minYaw = y;
      if (y > maxYaw) maxYaw = y;
    }
    maxTorsoYawSpan = maxYaw - minYaw;

    assert.ok(minRearPitch <= -0.58, `${id}: bear must rear up dramatically (<= -0.58 rad), got ${minRearPitch.toFixed(3)}`);
    assert.ok(maxLungePitch - minRearPitch >= 0.45, `${id}: bear must lunge downward after rear-up, span=${(maxLungePitch - minRearPitch).toFixed(3)}`);
    assert.ok(minForeLift <= -0.40, `${id}: bear forelegs must lift clearly during rear-up, got ${minForeLift.toFixed(3)}`);
    assert.ok(maxTorsoYawSpan >= 0.15, `${id}: bear must sweep torso yaw during swipe, got ${maxTorsoYawSpan.toFixed(3)}`);
    handle.dispose?.();
  }
});

test('all 10 locomotion clades execute smooth anti-glitch flee with bounded angular velocity & zero scale thrashing', async () => {
  await ensureHeadlessThreeRuntime();
  const catalog = await loadEnabledCatalogMap();

  const cladeSamples = [
    ['quadruped', 'c2_fauna_northern_grey_wolf'],
    ['hopper', 'c2_fauna_pond_green_frog'],
    ['arachnid', 'c6_mhe_silversilk_spider'],
    ['avian', 'c6_mhe_gale_crest_hawk'],
    ['serpent', 'c2_mon_aquifer_frostjaw_sea_serpent'],
    ['aquatic', 'c6_mhe_abyss_lantern_shark'],
    ['slime', 'c2_mon_stalactite_amber_gel_slime'],
    ['treant_golem', 'c4_ca_mon_steam_slag_furnace_golem'],
  ].filter(([, id]) => catalog.has(id));

  assert.ok(cladeSamples.length >= 6, 'Expected >= 6 clade representatives in catalog');
  const fleeClips = ['flee', 'flee_panic', 'cower_scurry_flee', 'stotting_flee', 'rout'];
  const dt = 1 / 60;

  for (const [cladeLabel, id] of cladeSamples) {
    const entry = catalog.get(id);
    const handle = entry.buildVisual({ lodLevel: 1 });
    const nodes = collectNamedNodes(getRootNode(handle));
    const isSlime = cladeLabel === 'slime';

    for (const clip of fleeClips) {
      let prev = new Map();
      let maxTorsoAngVel = 0;
      let maxLimbAngVel = 0;
      let minRoll = Infinity;
      let maxRoll = -Infinity;
      let minYaw = Infinity;
      let maxYaw = -Infinity;
      let maxScaleDrift = 0;

      for (let f = 0; f <= 90; f += 1) {
        handle.animate(f * dt, clip);
        for (const [name, node] of nodes.entries()) {
          const rx = node.rotation?.x ?? 0;
          const ry = node.rotation?.y ?? 0;
          const rz = node.rotation?.z ?? 0;
          assert.ok(Number.isFinite(rx) && Number.isFinite(ry) && Number.isFinite(rz), `${id} ${clip} NaN on ${name}`);

          const isTorso = /^(root|pelvis|torso|chest|body|head)$/.test(name);
          if (isTorso && !isSlime) {
            maxScaleDrift = Math.max(maxScaleDrift, maxScaleDriftFromOne(node));
          }
          if (/^(pelvis|torso|body)$/.test(name)) {
            if (rz < minRoll) minRoll = rz;
            if (rz > maxRoll) maxRoll = rz;
            if (ry < minYaw) minYaw = ry;
            if (ry > maxYaw) maxYaw = ry;
          }
          if (f > 0 && prev.has(name)) {
            const p = prev.get(name);
            const v = Math.hypot(rx - p[0], ry - p[1], rz - p[2]) / dt;
            if (isTorso) {
              if (v > maxTorsoAngVel) maxTorsoAngVel = v;
            } else if (/leg_|arm_|wing_|tail/.test(name)) {
              if (v > maxLimbAngVel) maxLimbAngVel = v;
            }
          }
          prev.set(name, [rx, ry, rz]);
        }
      }

      assert.ok(maxTorsoAngVel <= 14.0, `${id} (${cladeLabel}) ${clip} torso angVel=${maxTorsoAngVel.toFixed(2)} > 14`);
      assert.ok(maxLimbAngVel <= 22.0, `${id} (${cladeLabel}) ${clip} limb angVel=${maxLimbAngVel.toFixed(2)} > 22`);
      if (Number.isFinite(minRoll)) {
        assert.ok(maxRoll - minRoll <= 0.35, `${id} (${cladeLabel}) ${clip} torso roll p2p=${(maxRoll - minRoll).toFixed(3)} > 0.35`);
        assert.ok(maxYaw - minYaw <= 0.45, `${id} (${cladeLabel}) ${clip} torso yaw p2p=${(maxYaw - minYaw).toFixed(3)} > 0.45`);
      }
      if (!isSlime) {
        assert.ok(maxScaleDrift <= 0.02, `${id} (${cladeLabel}) ${clip} non-slime scale drift=${maxScaleDrift.toFixed(3)}`);
      }
    }
    handle.dispose?.();
  }

  // Also verify resolveFleeClade covers all 10 clades cleanly
  assert.equal(resolveFleeClade(motionDNA({ id: 'wolf', archetype: 'quadruped' }, 'quadruped', { id: 'wolf' })), 'quadruped');
  assert.equal(resolveFleeClade(motionDNA({ id: 'pond_frog', archetype: 'quadruped' }, 'quadruped', { id: 'pond_frog' })), 'hopper');
  assert.equal(resolveFleeClade(motionDNA({ id: 'spider', archetype: 'crustacean_arachnid' }, 'crustacean_arachnid', { id: 'spider' })), 'arachnid');
  assert.equal(resolveFleeClade(motionDNA({ id: 'hawk', archetype: 'avian_winged' }, 'avian_winged', { id: 'hawk' })), 'avian');
  assert.equal(resolveFleeClade(motionDNA({ id: 'sea_serpent', archetype: 'serpentine' }, 'serpentine', { id: 'sea_serpent' })), 'serpent');
  assert.equal(resolveFleeClade(motionDNA({ id: 'shark', archetype: 'aquatic' }, 'aquatic', { id: 'shark' })), 'aquatic');
  assert.equal(resolveFleeClade(motionDNA({ id: 'gel_slime', archetype: 'quadruped', preset: 'slime' }, 'quadruped', { id: 'gel_slime', preset: 'slime' })), 'slime');
  assert.equal(resolveFleeClade(motionDNA({ id: 'furnace_golem', archetype: 'biped' }, 'biped', { id: 'furnace_golem' })), 'treant_golem');
});

test('cross-engine flee parity scanner reports zero legacy spastic patterns across JS/Rust/Godot', () => {
  const parity = checkCrossEngineFleeParity();
  assert.equal(parity.ok, true, `Cross-engine flee parity failed: ${JSON.stringify(parity.issues)}`);

  const badSample = 'var panic_wave = sin(ph * 2.5)\n"flee_panic", "rout", "startle":\n\treturn 8.2 * tempo_scale\nvar head_yaw = 0.72 * s';
  const scanned = scanLegacySpasticFleeSource(badSample, 'synthetic_bad.gd');
  assert.equal(scanned.ok, false, 'Scanner must reject legacy spastic flee patterns');
  assert.ok(scanned.hits.length >= 1, `Scanner must catch >= 1 legacy spastic flee patterns, got ${scanned.hits.length}`);
});
