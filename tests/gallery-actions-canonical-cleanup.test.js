/**
 * @file tests/gallery-actions-canonical-cleanup.test.js
 * Comprehensive regression suite verifying:
 *   1. Topology & clade fixes across 16 real creatures (swine_bear boars, humanoid boarfolk/dragonkin,
 *      skeleton != construct, obsidian boar bendSign consistency).
 *   2. Anatomical trait gating & sub-clade rules (zero cross-species leaks across boar, bear,
 *      proboscidean, spider, dragonkin, slime, dragon).
 *   3. Single 3-level canonical deduplication (canonicalActionId, semanticSlot, labelZh),
 *      compact button budgets (<= 16 when ML72 hydrated), 4 semantic UI groups, and utility row.
 *   4. Async hydration listeners deterministically rebuild #preview-controls and StageActionBar.
 *   5. Quadruped V2 gait alias parity (walk_cycle/trot_diagonal/run_sprint/gallop_bound),
 *      zero biped lockstep pacing fallback, and CreatureVocabulary <-> MotionProgramRuntime sync.
 *   6. Obsidian boar kinematic limits (zero NaN, zero backward knees, sternal rest < 1.5 rad,
 *      smooth tusk_gore_upward, zero 2.05 rad jackknife bends).
 *   7. Strict repo hygiene across touched files.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  ACTION_GROUP_LABELS_ZH,
  ACTION_GROUP_ORDER,
  CreaturePoseCrossfader,
  ExtendedCreatureCueDriver,
  ShowcaseAnatomicalStabilizer,
  classifyActionGroup,
  clearMotionLibraryData,
  deduplicateCanonicalActions,
  getCladeShowcaseActions,
  loadMotionLibraryRules,
  resolveCanonicalTemplateId,
  resolveCreatureClade,
  resolveCreatureDignity,
  resolveMotionLibraryClade,
  resolveSemanticSlot,
} from '../src/dev/showcase/Turn24ShowcaseExtensions.js';
import {
  MotionStageV2,
  clearRegisteredMotionProgramV2,
  registerMotionProgramV2,
} from '../src/dev/showcase/MotionStageV2.js';
import { ShowcaseSoftIkRig } from '../src/dev/showcase/ShowcaseSoftIk.js';
import { StageActionBarController } from '../src/dev/showcase/StageActionBar.js';
import { AssetMuseumViewer, convertHandleToThreeGroup } from '../src/dev/assetViewerApp.js';
import { previewClips, previewTiming } from '../src/dev/MotionPreview.js';
import {
  V2_MIGRATED_ACTIVITIES,
  inferMotionTopology,
  parseMotionProgramV2,
  resolveMotionV2,
} from '../src/core/creature_motion/MotionProgramRuntime.js';
import { creatureVocabulary } from '../src/core/creature_motion/CreatureVocabulary.js';
import { packSources, readDescriptor } from '../src/core/asset_runtime/PackSources.js';
import {
  MOTION_FIT as OBSIDIAN_BOAR_FIT,
  MOTION_PROFILE as OBSIDIAN_BOAR_PROFILE,
} from '../src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_obsidian_boar.js';
import {
  MOTION_PROFILE as WILD_BOAR_PROFILE,
} from '../src/content/packs/fauna/creature_families_core/fam_boar_wild.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function makeFakeEl(tag = 'div') {
  const classes = new Set();
  const attrs = new Map();
  return {
    tagName: tag.toUpperCase(),
    children: [],
    style: {},
    dataset: {},
    textContent: '',
    title: '',
    hidden: false,
    className: '',
    classList: {
      toggle(cls, force) {
        const next = force === undefined ? !classes.has(cls) : Boolean(force);
        if (next) classes.add(cls);
        else classes.delete(cls);
        return next;
      },
      contains(cls) {
        return classes.has(cls);
      },
      add(cls) { classes.add(cls); },
      remove(cls) { classes.delete(cls); },
    },
    setAttribute(k, v) { attrs.set(k, String(v)); },
    getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
    removeAttribute(k) { attrs.delete(k); },
    appendChild(child) { this.children.push(child); return child; },
    replaceChildren(...nodes) { this.children = [...nodes]; },
    get childElementCount() { return this.children.length; },
    click() { if (typeof this.onclick === 'function') this.onclick(); },
    addEventListener() {},
    removeEventListener() {},
    remove() {},
  };
}

function collectCanonicalUiActions(entry, handle, mp) {
  const subj = { entry, handle };
  const plan = previewClips(handle, { motionProgram: mp });
  const rawNative = [...plan.primary, ...plan.extra].map((c) => c.key).filter(Boolean);
  const cp = getCladeShowcaseActions(subj, rawNative);
  const cByKey = new Map(cp.actions.map((a) => [a.key, a]));
  const cands = [];
  for (const [arr, layer] of [[plan.primary, 'primary'], [plan.extra, 'extra']]) {
    for (const c of arr) {
      const ok = cp.overrides.get(c.key);
      const cok = ok ? resolveCanonicalTemplateId(ok) : null;
      const resolvedV2 = resolveMotionV2(mp, {
        activity: c.key,
        assetId: entry.id,
        speciesId: entry.speciesId ?? handle.speciesId,
        preset: handle.resolvedMotionFit?.preset ?? handle.motionFit?.preset ?? entry.motionFit?.preset,
        archetype: handle.archetype ?? handle.motionProfile?.archetype ?? entry.motionProfile?.archetype,
        speciesTaxonomy: entry.speciesTaxonomy ?? handle.speciesTaxonomy,
      });
      const canPromote = Boolean(ok) && resolvedV2.route !== 'v2';
      const matched = canPromote
        ? (cByKey.get(ok) ??
          (cok ? cByKey.get(cok) : null) ??
          cp.canonicalActions.find((a) => a.key === ok || a.key === cok) ??
          null)
        : null;
      if (matched) {
        cands.push({
          ...matched,
          sourceLayer: layer,
          isExtended: true,
          group: classifyActionGroup(matched.key, matched),
        });
      } else {
        cands.push({
          ...c,
          sourceLayer: layer,
          isExtended: false,
          group: classifyActionGroup(c.key, c),
        });
      }
    }
  }
  for (const ext of cp.actions) {
    cands.push({
      ...ext,
      sourceLayer: ext.fromSpeciesActionClip ? 'species' : ext.fromMotionLibrary ? 'ml72' : 'turn24',
      isExtended: !ext.fromSpeciesActionClip,
      group: ext.group || classifyActionGroup(ext.key, ext),
    });
  }
  return { cp, actions: deduplicateCanonicalActions(cands, { maxCount: 16 }) };
}

async function loadEntriesById(ids) {
  const want = new Set(ids);
  const found = new Map();
  for (const rec of packSources()) {
    if (found.size === want.size) break;
    const pack = await readDescriptor(rec);
    for (const e of pack.entries || []) {
      if (want.has(e.id)) found.set(e.id, e);
    }
  }
  return found;
}

test('CreatureVocabulary.v2MigratedActions.canonical stays 100% synced with MotionProgramRuntime', () => {
  assert.deepEqual(
    [...creatureVocabulary.v2MigratedActions.canonical],
    [...V2_MIGRATED_ACTIVITIES]
  );
  for (const gaitAlias of ['walk_cycle', 'trot_diagonal', 'run_sprint', 'gallop_bound']) {
    assert.equal(
      creatureVocabulary.isV2MigratedAction(gaitAlias, { topology: 'swine_bear' }),
      true,
      `Expected ${gaitAlias} to be recognized as V2 quadruped gait in CreatureVocabulary`
    );
  }
});

test('Obsidian boar MOTION_PROFILE.bendSign matches fam_boar_wild while preserving MOTION_FIT.bendSign', () => {
  assert.equal(OBSIDIAN_BOAR_PROFILE.bendSign, WILD_BOAR_PROFILE.bendSign);
  assert.equal(OBSIDIAN_BOAR_PROFILE.bendSign, -1);
  assert.deepEqual(OBSIDIAN_BOAR_FIT.bendSign, { FL: 1, FR: 1, BL: -1, BR: -1 });
});

test('16 representative creatures resolve exact topology, dignity, zero duplicates, <= 16 actions, and zero cross-species leaks', async () => {
  const mp = parseMotionProgramV2(
    fs.readFileSync(path.join(REPO_ROOT, 'public/data/motion_library/motion_program.v2.json'), 'utf8')
  );
  await loadMotionLibraryRules('./data/motion_library');

  const specs = [
    { id: 'c6_mhe_obsidian_boar', topo: 'swine_bear', dignity: 'WildPredator', forbid: ['ruminate_cud_chew', 'antler_clash_charge', 'stotting_flee_leap'] },
    { id: 'cfam_boar_bramble_wild', topo: 'swine_bear', dignity: 'WildPredator', forbid: ['ruminate_cud_chew', 'antler_clash_charge', 'stotting_flee_leap'] },
    { id: 'c2_fauna_bramble_wild_boar', topo: 'swine_bear', forbid: ['ruminate_cud_chew', 'antler_clash_charge', 'stotting_flee_leap'] },
    { id: 'c11_mhb_mon_ironmane_splitwood_boar', topo: 'swine_bear', dignity: 'WildPredator', forbid: ['ruminate_cud_chew', 'antler_clash_charge', 'stotting_flee_leap'] },
    { id: 'cfam_boarfolk_base', topo: 'humanoid', mlClade: 'humanoid', forbid: ['ruminate_cud_chew', 'antler_clash_charge', 'stotting_flee_leap'] },
    { id: 'cfam_wolf_grey_pack', topo: 'canid_felid', mlClade: 'wolf_canid', forbid: ['ruminate_cud_chew', 'fly_flap'] },
    { id: 'cfam_goblin_camp_scavenger', topo: 'humanoid', mlClade: 'goblin', forbid: ['preen_wing_feather', 'fly_flap'] },
    { id: 'cfam_spider_cave_weaver', topo: 'arachnid', mlClade: 'arachnid_insect', forbid: ['fly_flap', 'fly_glide', 'takeoff_thrust'] },
    { id: 'cfam_dragonkin_base', topo: 'humanoid', mlClade: 'humanoid', forbid: ['hiss_arch_back', 'loot_rummage', 'celebrate_camp_dance'] },
    { id: 'cfam_harpy_base', topo: 'avian', mlClade: 'bird_raptor', forbid: ['ruminate_cud_chew'] },
    { id: 'c2_fauna_forest_sika_deer', topo: 'ruminant', mlClade: 'deer_cervid', forbid: ['forage_snout_root', 'fly_flap'] },
    { id: 'c8_end_frostbone_archmammoth', topo: 'swine_bear', mlClade: 'megafauna_proboscidean', dignity: 'ApexRegal', forbid: ['ruminate_cud_chew', 'rear_double_kick', 'tusk_gore_upward', 'forage_snout_root'] },
    { id: 'cfam_skeleton_crypt_warden', topo: 'humanoid', t24Clade: 'skeleton', mlClade: 'skeleton_undead', dignity: 'MindlessUndead', forbid: ['celebrate_camp_dance', 'tantrum_stomp_flail'] },
    { id: 'cfam_slime_mire_gel', topo: 'slime_amorphous', mlClade: 'amorphous_slime_elemental', forbid: ['spore_shriek_pulse', 'swim_cruise', 'fly_flap'] },
    { id: 'c7_apex_frostwing_icedrake', topo: 'winged_drake', mlClade: 'dragon', dignity: 'ApexRegal', forbid: ['tantrum_stomp_flail', 'preen_wing_feather', 'ruminate_cud_chew'] },
    { id: 'cfam_bear_mossback_wild', topo: 'swine_bear', mlClade: 'bear_ursid', forbid: ['forage_snout_root', 'snout_root_soil', 'ruminate_cud_chew'] },
  ];

  const entries = await loadEntriesById(specs.map((s) => s.id));
  assert.equal(entries.size, specs.length, 'All 16 benchmark creatures must load');

  for (const spec of specs) {
    const entry = entries.get(spec.id);
    const handle = entry.buildVisual({ lodLevel: 1 });
    try {
      const subj = { entry, handle };
      const topo = inferMotionTopology(mp, {
        assetId: entry.id,
        speciesId: entry.speciesId ?? handle.speciesId,
        preset: handle.resolvedMotionFit?.preset ?? handle.motionFit?.preset ?? entry.motionFit?.preset ?? handle.anatomicalPreset ?? entry.anatomicalPreset,
        archetype: handle.archetype ?? handle.motionProfile?.archetype ?? entry.motionProfile?.archetype ?? entry.archetype,
        speciesTaxonomy: entry.speciesTaxonomy ?? handle.speciesTaxonomy,
        clade: handle.motionProfile?.clade,
        boneNames: Object.keys(handle.joints || {}),
      });
      assert.equal(topo, spec.topo, `${spec.id} topology mismatch`);
      if (spec.t24Clade) assert.equal(resolveCreatureClade(subj), spec.t24Clade, `${spec.id} t24 clade mismatch`);
      if (spec.mlClade) assert.equal(resolveMotionLibraryClade(subj)?.id, spec.mlClade, `${spec.id} ML clade mismatch`);
      if (spec.dignity) assert.equal(resolveCreatureDignity(subj), spec.dignity, `${spec.id} dignity mismatch`);

      const { actions } = collectCanonicalUiActions(entry, handle, mp);
      assert.ok(actions.length >= 10 && actions.length <= 16, `${spec.id} expected 10..16 actions, got ${actions.length}`);

      const seenCanon = new Set();
      const seenSlot = new Set();
      const seenLabel = new Set();
      for (const act of actions) {
        const canon = resolveCanonicalTemplateId(act.key);
        const slot = resolveSemanticSlot(act.key);
        const lbl = String(act.label || '').trim();
        assert.equal(seenCanon.has(canon), false, `${spec.id} duplicate canonicalActionId ${canon} (${act.key})`);
        assert.equal(seenSlot.has(slot), false, `${spec.id} duplicate semanticSlot ${slot} (${act.key})`);
        assert.equal(seenLabel.has(lbl), false, `${spec.id} duplicate labelZh ${lbl} (${act.key})`);
        seenCanon.add(canon);
        seenSlot.add(slot);
        seenLabel.add(lbl);
        assert.equal(spec.forbid.includes(act.key), false, `${spec.id} leaked forbidden action ${act.key}`);
        assert.equal(spec.forbid.includes(canon), false, `${spec.id} leaked forbidden canonical action ${canon}`);
        assert.ok(ACTION_GROUP_ORDER.includes(act.group), `${spec.id} action ${act.key} missing valid group`);
      }
    } finally {
      handle.dispose?.();
    }
  }
});

test('Obsidian boar V2 gait alias parity, zero lockstep pacing, sternal rest, and smooth kinematics', async () => {
  const mp = parseMotionProgramV2(
    fs.readFileSync(path.join(REPO_ROOT, 'public/data/motion_library/motion_program.v2.json'), 'utf8')
  );
  await loadMotionLibraryRules('./data/motion_library');

  const entries = await loadEntriesById(['c6_mhe_obsidian_boar']);
  const boarEntry = entries.get('c6_mhe_obsidian_boar');
  const handle = boarEntry.buildVisual({ lodLevel: 1 });
  const cv = convertHandleToThreeGroup(handle, false, 1, boarEntry);
  const subj = { entry: boarEntry, handle };
  const cf = new CreaturePoseCrossfader(cv.group);
  const stab = new ShowcaseAnatomicalStabilizer(cv.group, subj);
  const softIk = new ShowcaseSoftIkRig(cv.group, subj);
  const driver = new ExtendedCreatureCueDriver(cv.group, cf, subj);
  const stage = new MotionStageV2({
    program: mp,
    rootGroup: cv.group,
    handle,
    subject: subj,
    legacyHooks: { stabilizer: stab, softIkRig: softIk, crossfader: cf, cueDriver: driver },
  });

  try {
    // 1. All 4 quadruped gait aliases route directly to V2 quadruped gaits
    for (const gaitAlias of ['walk_cycle', 'trot_diagonal', 'run_sprint', 'gallop_bound']) {
      const r = stage.setClip(gaitAlias);
      assert.equal(r.route, 'v2', `${gaitAlias} must route to V2 on boar`);
      assert.equal(r.kind, 'gait', `${gaitAlias} must resolve as V2 gait`);
    }

    // 2. Direct _applyMotionLibraryTemplate NEVER copies biped leg_L/leg_R onto quadruped FL+BL
    cf.restoreRestPose();
    const fl = cv.group.getObjectByName('leg_FL_upper');
    const bl = cv.group.getObjectByName('leg_BL_upper');
    const restFl = fl.rotation.x;
    const restBl = bl.rotation.x;
    driver.apply('walk_cycle', 0.25);
    assert.equal(Math.abs(fl.rotation.x - restFl) < 1e-4, true, 'biped walk_cycle must not rotate quadruped FL in lockstep');
    assert.equal(Math.abs(bl.rotation.x - restBl) < 1e-4, true, 'biped walk_cycle must not rotate quadruped BL in lockstep');

    // 3. Full kinematic check across every displayed canonical action on obsidian boar
    const { actions } = collectCanonicalUiActions(boarEntry, handle, mp);
    assert.equal(actions.some((a) => a.key === 'attack'), false, 'generic attack must promote to tusk_gore_upward');
    assert.equal(actions.some((a) => a.key === 'tusk_gore_upward'), true, 'obsidian boar must expose tusk_gore_upward');

    for (const act of actions) {
      cf.restoreRestPose();
      stage.setClip(act.key);
      let maxRot = 0;
      for (let i = 0; i < 40; i += 1) {
        const t = i * 0.05;
        const res = stage.tick(0.05);
        if (res?.route !== 'v2') {
          if (act.isExtended && !act.fromSpeciesActionClip) driver.apply(act.key, t);
          else handle.animate(t, act.key, previewTiming(handle, act.key, t));
          stab.stabilize(act.key, 0.05, t);
          softIk.applySoftIk(cv.group, t, act.key, 0.05, 0, {
            drivenByCueDriver: Boolean(act.isExtended && !act.fromSpeciesActionClip),
          });
        }
        cv.group.traverse((n) => {
          if (n === cv.group || n.isMesh || !n.name) return;
          assert.equal(Number.isFinite(n.rotation.x) && Number.isFinite(n.rotation.y) && Number.isFinite(n.rotation.z), true, `${act.key} NaN on ${n.name}`);
          if (/^leg_(FL|FR)_lower$/.test(n.name)) {
            assert.ok(n.rotation.x >= -0.05, `${act.key} front carpus inverted on ${n.name}: ${n.rotation.x}`);
            assert.ok(n.rotation.x <= 1.60, `${act.key} front carpus over-bent on ${n.name}: ${n.rotation.x}`);
          }
          if (/^leg_(BL|BR)_lower$/.test(n.name)) {
            assert.ok(n.rotation.x <= 0.08, `${act.key} hind hock inverted on ${n.name}: ${n.rotation.x}`);
            assert.ok(n.rotation.x >= -1.60, `${act.key} hind hock over-bent on ${n.name}: ${n.rotation.x}`);
          }
          maxRot = Math.max(maxRot, Math.abs(n.rotation.x), Math.abs(n.rotation.y), Math.abs(n.rotation.z));
        });
      }
      if (act.key === 'sleep') {
        assert.ok(maxRot < 1.55, `boar sleep must use sternal rest (< 1.55 rad), not ruminant fold (got ${maxRot.toFixed(3)})`);
      }
    }
  } finally {
    stage.dispose();
    driver.dispose();
    softIk.dispose();
    stab.dispose();
    cf.dispose();
    cv.dispose();
    handle.dispose?.();
  }
});

test('Async hydration deterministically rebuilds grouped #preview-controls and StageActionBar', async () => {
  clearRegisteredMotionProgramV2();
  clearMotionLibraryData();

  const entries = await loadEntriesById(['c6_mhe_obsidian_boar']);
  const boarEntry = entries.get('c6_mhe_obsidian_boar');
  const handle = boarEntry.buildVisual({ lodLevel: 1 });
  const cv = convertHandleToThreeGroup(handle, false, 1, boarEntry);

  const controls = makeFakeEl('div');
  const origDoc = globalThis.document;
  globalThis.document = {
    getElementById: (id) => (id === 'preview-controls' ? controls : null),
    createElement: (tag) => makeFakeEl(tag),
    querySelectorAll: () => [],
  };
  const stageBar = new StageActionBarController();
  const viewer = Object.assign(Object.create(AssetMuseumViewer.prototype), {
    currentItem: { entry: boarEntry, packId: 'pack_c6_mh_monster_ecology_parts', domain: 'monsters' },
    activeBuiltHandle: handle,
    activeConverted: cv,
    lightPresetIdx: 0,
    paused: false,
    autoSpin: false,
    _isHidden: false,
    _contextLost: false,
    turntableGroup: new THREE.Group(),
    scene: new THREE.Scene(),
    camera: new THREE.PerspectiveCamera(),
    target: new THREE.Vector3(),
    hemiLight: new THREE.HemisphereLight(),
    sunLight: new THREE.DirectionalLight(),
    rimLight: new THREE.DirectionalLight(),
    renderer: { toneMappingExposure: 1, render() {} },
    stageActionBar: stageBar,
    requestRender() {},
  });
  viewer._installMotionHydrationListeners();

  try {
    // 1. Cold start (neither V2 nor ML72 loaded yet)
    viewer._configurePreview(handle, false);
    assert.ok(controls.classList.contains('is-grouped'));
    assert.ok(controls.children.some((el) => el.className === 'preview-utility-row'));

    // 2. Late async hydration of BOTH MotionProgramV2 and Wave-7 ML72 JSONs triggers clean rebuild
    registerMotionProgramV2(
      fs.readFileSync(path.join(REPO_ROOT, 'public/data/motion_library/motion_program.v2.json'), 'utf8')
    );
    await loadMotionLibraryRules('./data/motion_library');

    const groupDivs = controls.children.filter((el) => el.className === 'preview-action-group');
    assert.equal(groupDivs.length, 4, 'Hydrated creature UI must show all 4 semantic groups');
    assert.deepEqual(
      groupDivs.map((g) => g.dataset.actionGroup),
      [...ACTION_GROUP_ORDER]
    );
    assert.deepEqual(
      groupDivs.map((g) => g.children[0].textContent),
      ACTION_GROUP_ORDER.map((k) => ACTION_GROUP_LABELS_ZH[k])
    );

    const items = stageBar.state.items;
    assert.ok(items.length >= 10 && items.length <= 16, `Hydrated boar must expose 10..16 actions (got ${items.length})`);
    const labels = items.map((i) => i.label);
    assert.equal(new Set(labels).size, labels.length, 'Hydrated StageActionBar must have 0 duplicate labels');
    assert.equal(items.some((i) => i.clipKey === 'tusk_gore_upward'), true);
    assert.equal(items.some((i) => i.clipKey === 'ruminate_cud_chew'), false);
    assert.equal(items.some((i) => i.clipKey === 'antler_clash_charge'), false);
  } finally {
    viewer.dispose();
    cv.dispose();
    handle.dispose?.();
    if (origDoc === undefined) delete globalThis.document;
    else globalThis.document = origDoc;
  }
});

test('Full 408-creature catalog passes topology, deduplication, budget, and cross-species leak gates', async () => {
  const mp = parseMotionProgramV2(
    fs.readFileSync(path.join(REPO_ROOT, 'public/data/motion_library/motion_program.v2.json'), 'utf8')
  );
  await loadMotionLibraryRules('./data/motion_library');

  const targetCats = new Set(['creature', 'fauna', 'pet']);
  const items = [];
  for (const rec of packSources()) {
    const pack = await readDescriptor(rec);
    for (const e of pack.entries || []) {
      const cat = e.category || e.domain || pack.domain || 'unknown';
      if (targetCats.has(cat)) items.push({ entry: e, cat, packId: rec.packId });
    }
  }
  assert.equal(items.length, 408, 'Expected all 408 gallery creatures (creature + fauna + pet)');

  const leakRules = [
    {
      name: 'bovid_swine_leak',
      match: (s) =>
        /(?:^|[^a-z0-9])(?:cow|ox|oxen|bull|sheep|goat|yak|camel|dromedary|alpaca|llama|bighorn|ram|ewe|cattle|buffalo|bison|lamb|aurochs)(?:$|[^a-z0-9])/.test(s) &&
        !/(?:^|[^a-z0-9])(?:goatman|boar|wildboar|pig|piglet|hog|swine|warthog|tusker|minotaur|bullfrog)(?:$|[^a-z0-9])/.test(s),
      forbid: ['forage_snout_root', 'tusk_gore_upward', 'snout_root_soil', 'tusk_gore', 'mud_wallow_roll', 'boar_mud_wallow', 'tusk_scrape'],
    },
    {
      name: 'equine_leak',
      match: (s) =>
        /(?:^|[^a-z0-9])(?:horse|steed|destrier|pony|warhorse|mare|stallion|donkey|burro|mule|mustang)(?:$|[^a-z0-9])/.test(s) &&
        !/(?:^|[^a-z0-9])(?:seahorse|centaur)(?:$|[^a-z0-9])/.test(s),
      forbid: ['forage_snout_root', 'tusk_gore_upward', 'snout_root_soil', 'tusk_gore', 'mud_wallow_roll', 'ruminate_cud_chew', 'antler_clash_charge', 'horn_sweep_charge'],
    },
    {
      name: 'swine_ruminant_leak',
      match: (s) =>
        /(?:^|[^a-z0-9])(?:boar|wildboar|pig|piglet|hog|swine|warthog|tusker)(?:$|[^a-z0-9])/.test(s) &&
        !/(?:^|[^a-z0-9])(?:boarfolk|pigeon)(?:$|[^a-z0-9])/.test(s),
      forbid: ['ruminate_cud_chew', 'antler_clash_charge', 'stotting_flee_leap', 'graze_head_low', 'grazing_alert_snap'],
    },
    {
      name: 'slime_leak',
      match: (_s, clade) => clade === 'amorphous_slime_elemental',
      forbid: ['spore_shriek_pulse', 'swim_cruise', 'swim_burst_dart', 'fly_flap', 'fly_glide', 'takeoff_thrust', 'graze_head_low', 'ruminate_cud_chew', 'forage_snout_root', 'tusk_gore_upward'],
    },
    {
      name: 'wingless_arthropod_leak',
      match: (s, clade) =>
        (clade === 'arachnid_insect' || clade === 'crustacean_crab') &&
        !/(?:^|[^a-z0-9])(?:wasp|bee|honeybee|hornet|moth|butterfly|dragonfly|fly|mosquito|gnat|locust|cicada|firefly|winged|mantis)(?:$|[^a-z0-9])/.test(s),
      forbid: ['fly_flap', 'fly_glide', 'takeoff_thrust', 'land_flare', 'soar_hover_intimidate', 'raptor_talon_dive', 'preen_wing_feather', 'ruminate_cud_chew'],
    },
    {
      name: 'aquatic_non_glider_leak',
      match: (s, clade) => clade === 'aquatic_swimmer' && !/(?:glider|galewing|wingsand|magstorm|flying)/i.test(s),
      forbid: ['graze_head_low', 'ruminate_cud_chew', 'forage_snout_root', 'tusk_gore_upward', 'antler_clash_charge', 'fly_flap', 'fly_glide', 'takeoff_thrust', 'preen_wing_feather'],
    },
    {
      name: 'carnivore_leak',
      match: (_s, clade) => ['wolf_canid', 'cat_felid', 'bear_ursid', 'mustelid_otter'].includes(clade),
      forbid: ['ruminate_cud_chew', 'antler_clash_charge', 'forage_snout_root', 'snout_root_soil', 'tusk_gore_upward', 'stotting_flee_leap', 'preen_wing_feather', 'fly_flap'],
    },
    {
      name: 'proboscidean_leak',
      match: (_s, clade) => clade === 'megafauna_proboscidean',
      forbid: ['ruminate_cud_chew', 'rear_double_kick', 'tusk_gore_upward', 'forage_snout_root', 'snout_root_soil', 'gallop_bound', 'antler_clash_charge'],
    },
    {
      name: 'undead_construct_leak',
      match: (_s, clade) => ['skeleton_undead', 'construct_golem'].includes(clade),
      forbid: ['ruminate_cud_chew', 'forage_snout_root', 'drink_lap_water', 'tantrum_stomp_flail', 'celebrate_camp_dance', 'cower_scurry_flee', 'preen_wing_feather'],
    },
    {
      name: 'humanoid_animal_leak',
      match: (_s, clade) => clade === 'humanoid',
      forbid: ['ruminate_cud_chew', 'graze_head_low', 'forage_snout_root', 'preen_wing_feather', 'web_weave_abdomen', 'lateral_scuttle', 'serpentine_slither', 'antler_clash_charge', 'hiss_arch_back', 'tantrum_stomp_flail'],
    },
    {
      name: 'avian_leak',
      match: (_s, clade) => clade === 'bird_raptor' || clade === 'poultry_waterfowl_songbird',
      forbid: ['gallop_bound', 'forage_snout_root', 'snout_root_soil', 'ruminate_cud_chew', 'antler_clash_charge', 'tusk_gore_upward', 'pack_howl_sky', 'hiss_arch_back'],
    },
    {
      name: 'herp_leak',
      match: (_s, clade) => ['lizardfolk_reptile', 'draconic_wyrm_serpent', 'chelonian_turtle', 'amphibian_frog'].includes(clade),
      forbid: ['gallop_bound', 'antler_clash_charge', 'ruminate_cud_chew', 'forage_snout_root', 'tusk_gore_upward', 'preen_wing_feather', 'pack_howl_sky', 'hiss_arch_back'],
    },
    {
      name: 'dragon_leak',
      match: (_s, clade) => clade === 'dragon',
      forbid: ['tantrum_stomp_flail', 'celebrate_camp_dance', 'cower_scurry_flee', 'preen_wing_feather', 'ruminate_cud_chew', 'forage_snout_root', 'antler_clash_charge'],
    },
    {
      name: 'botanical_leak',
      match: (_s, clade) => clade === 'botanical_treant_mandrake',
      forbid: ['fly_flap', 'preen_wing_feather', 'ruminate_cud_chew', 'forage_snout_root', 'tusk_gore_upward', 'antler_clash_charge', 'draconic_wing_mantle', 'draconic_breath_charge'],
    },
  ];

  for (const { entry } of items) {
    const topo = inferMotionTopology(mp, {
      assetId: entry.id,
      speciesId: entry.speciesId,
      preset: entry.motionFit?.preset ?? entry.anatomicalPreset,
      archetype: entry.motionProfile?.archetype ?? entry.archetype,
      speciesTaxonomy: entry.speciesTaxonomy,
      clade: entry.motionProfile?.clade,
    });
    assert.ok(topo !== null, `${entry.id} must resolve to a non-null topology from metadata`);

    const mlClade = resolveMotionLibraryClade({ entry })?.id || null;
    const cp = getCladeShowcaseActions({ entry }, []);
    const actions = deduplicateCanonicalActions(
      cp.actions.map((ext) => ({
        ...ext,
        sourceLayer: ext.fromSpeciesActionClip ? 'species' : ext.fromMotionLibrary ? 'ml72' : 'turn24',
        isExtended: !ext.fromSpeciesActionClip,
        group: ext.group || classifyActionGroup(ext.key, ext),
      })),
      { maxCount: 16 }
    );
    assert.ok(actions.length <= 16, `${entry.id} exceeded 16 action budget (${actions.length})`);

    const seenLabels = new Set();
    const seenIds = new Set();
    for (const act of actions) {
      const lbl = String(act.label || '').trim();
      assert.equal(seenLabels.has(lbl), false, `${entry.id} duplicate labelZh ${lbl}`);
      assert.equal(seenIds.has(act.key), false, `${entry.id} duplicate action id ${act.key}`);
      seenLabels.add(lbl);
      seenIds.add(act.key);
    }

    const probe = [entry.id, entry.familyId || entry.creatureMeta?.familyId || '', entry.creatureMeta?.species || '', entry.nameEn || entry.name || '']
      .join(' ')
      .toLowerCase();
    for (const rule of leakRules) {
      if (!rule.match(probe, mlClade)) continue;
      for (const forbidden of rule.forbid) {
        assert.equal(seenIds.has(forbidden), false, `[${rule.name}] ${entry.id} leaked ${forbidden}`);
      }
    }
  }
});

test('Kinematic sanity across all 11 canonical topologies, unprofiled birds, combat aliases, and Soft-IK transitions', async () => {
  const mp = parseMotionProgramV2(
    fs.readFileSync(path.join(REPO_ROOT, 'public/data/motion_library/motion_program.v2.json'), 'utf8')
  );
  await loadMotionLibraryRules('./data/motion_library');

  const reps = [
    { id: 'cfam_goblin_camp_scavenger', topo: 'humanoid', clips: ['walk', 'overhead_heavy_smash', 'slash_horizontal', 'nimble_double_stab'] },
    { id: 'c5_fau_wetland_grey_crane', topo: 'avian', clips: ['idle', 'walk', 'sleep'] },
    { id: 'c3_sk_fauna_steppe_wild_mustang', topo: 'equine', clips: ['walk', 'gallop', 'sleep'] },
    { id: 'c2_fauna_highland_wool_sheep', topo: 'ruminant', clips: ['walk', 'gallop', 'sleep'] },
    { id: 'cfam_wolf_grey_pack', topo: 'canid_felid', clips: ['walk', 'run', 'sleep'] },
    { id: 'c2_fauna_bramble_wild_boar', topo: 'swine_bear', clips: ['walk', 'sleep'] },
    { id: 'c7_apex_frostwing_icedrake', topo: 'winged_drake', clips: ['walk', 'sleep'] },
    { id: 'c6_mhe_sandstone_boa', topo: 'serpentine', clips: ['idle', 'sleep'] },
    { id: 'c2_fauna_pond_green_frog', topo: 'aquatic', clips: ['backstep', 'swim'] },
    { id: 'cfam_spider_cave_weaver', topo: 'arachnid', clips: ['idle', 'scuttle'] },
    { id: 'cfam_slime_mire_gel', topo: 'slime_amorphous', clips: ['idle', 'sleep'] },
  ];

  const entries = await loadEntriesById(reps.map((r) => r.id));
  assert.equal(entries.size, reps.length, 'All 11 topology representatives must load');

  for (const rep of reps) {
    const entry = entries.get(rep.id);
    const handle = entry.buildVisual({ lodLevel: 1 });
    const cv = convertHandleToThreeGroup(handle, false, 1, entry);
    const subj = { entry, handle };
    const cf = new CreaturePoseCrossfader(cv.group);
    const stab = new ShowcaseAnatomicalStabilizer(cv.group, subj);
    const softIk = new ShowcaseSoftIkRig(cv.group, subj);
    const driver = new ExtendedCreatureCueDriver(cv.group, cf, subj);
    const stage = new MotionStageV2({
      program: mp,
      rootGroup: cv.group,
      handle,
      subject: subj,
      legacyHooks: { stabilizer: stab, softIkRig: softIk, crossfader: cf, cueDriver: driver },
    });

    try {
      assert.equal(stage.topology, rep.topo, `${rep.id} stage topology mismatch`);
      for (const clip of rep.clips) {
        cf.restoreRestPose();
        const setRes = stage.setClip(clip);
        if (rep.topo === 'humanoid' && ['overhead_heavy_smash', 'slash_horizontal', 'nimble_double_stab'].includes(clip)) {
          assert.equal(setRes.ok, true, `${rep.id} ${clip} must animate with default preview equipment`);
        }
        let prevFl = null;
        for (let f = 0; f < 24; f += 1) {
          const t = f * 0.05;
          const tickRes = stage.tick(0.05);
          if (tickRes?.route !== 'v2') {
            handle.animate(t, clip, previewTiming(handle, clip, t));
            stab.stabilize(clip, 0.05, t);
            softIk.applySoftIk(cv.group, t, clip, 0.05, 0);
          }
          cv.group.traverse((n) => {
            if (n === cv.group || n.isMesh || !n.name) return;
            assert.equal(
              Number.isFinite(n.rotation.x) && Number.isFinite(n.rotation.y) && Number.isFinite(n.rotation.z),
              true,
              `${rep.id} ${clip} NaN on ${n.name}`
            );
            if (rep.id === 'c2_fauna_highland_wool_sheep' && clip === 'sleep' && /^leg_(FL|FR)_lower$/.test(n.name)) {
              assert.ok(n.rotation.x >= 0 && n.rotation.x <= 1.86, `${rep.id} sleep carpus out of ROM: ${n.rotation.x}`);
            }
          });
          if (rep.id === 'c2_fauna_pond_green_frog' && clip === 'backstep') {
            const fl = cv.group.getObjectByName('leg_FL_lower');
            if (fl && prevFl !== null && f >= 2) {
              assert.ok(Math.abs(fl.rotation.x - prevFl) < 0.95, `frog backstep leg_FL_lower snapped: ${prevFl} -> ${fl.rotation.x}`);
            }
            if (fl) prevFl = fl.rotation.x;
          }
        }
      }
    } finally {
      stage.dispose();
      driver.dispose();
      softIk.dispose();
      stab.dispose();
      cf.dispose();
      cv.dispose();
      handle.dispose?.();
    }
  }
});

test('All modified files satisfy strict character, CSS, and pack-import hygiene', () => {
  const files = [
    'src/core/creature_motion/MotionProgramRuntime.js',
    'src/core/creature_motion/CreatureVocabulary.js',
    'src/dev/showcase/Turn24ShowcaseExtensions.js',
    'src/dev/showcase/ShowcaseSoftIk.js',
    'src/dev/showcase/MotionStageV2.js',
    'src/dev/showcase/StageActionBar.js',
    'src/dev/assetViewerApp.js',
    'src/dev/showcase/liquidGlass.css',
    'src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_obsidian_boar.js',
    'data/motion_library/v2/rig_topologies.json',
    'data/motion_library/clade_dignity_matrix_26.json',
    'scripts/engineering/check-gallery-creatures-3d.mjs',
    'tests/gallery-actions-canonical-cleanup.test.js',
  ];
  const emojiRe = /\p{Extended_Pictographic}/u;
  for (const rel of files) {
    const text = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(text.includes(' \u00b7 '), false, `Forbidden spaced middle-dot in ${rel}`);
    assert.equal(emojiRe.test(text), false, `Forbidden emoji in ${rel}`);
    if (rel.endsWith('.css')) {
      assert.equal(/!important/i.test(text), false, `Forbidden !important in ${rel}`);
      const stripped = text.replace(/\/\*[\s\S]*?\*\//g, '');
      assert.equal((stripped.match(/\{/g) || []).length, (stripped.match(/\}/g) || []).length, `Unbalanced braces in ${rel}`);
    }
    if (rel.startsWith('src/content/packs/')) {
      assert.equal(/from\s+['"]three['"]/.test(text), false, `Forbidden three import in ${rel}`);
    }
  }
});
