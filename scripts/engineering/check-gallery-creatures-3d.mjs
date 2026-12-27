#!/usr/bin/env node
/**
 * @file scripts/engineering/check-gallery-creatures-3d.mjs
 * Full 408-Creature Gallery Action Roster & Real 3D Kinematic Sweep.
 *
 * Modes:
 *   node scripts/engineering/check-gallery-creatures-3d.mjs [--all] [--json]
 *   node scripts/engineering/check-gallery-creatures-3d.mjs --sample <N> [--json]
 *   node scripts/engineering/check-gallery-creatures-3d.mjs --entry <id> [--entry <id2>] [--json]
 *   node scripts/engineering/check-gallery-creatures-3d.mjs --lod <0|1>
 *   node scripts/engineering/check-gallery-creatures-3d.mjs --help
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { packSources, readDescriptor } from '../../src/core/asset_runtime/PackSources.js';
import {
  inferMotionTopology,
  parseMotionProgramV2,
  resolveMotionV2,
} from '../../src/core/creature_motion/MotionProgramRuntime.js';
import {
  CreaturePoseCrossfader,
  ExtendedCreatureCueDriver,
  ShowcaseAnatomicalStabilizer,
  classifyActionGroup,
  deduplicateCanonicalActions,
  getCladeShowcaseActions,
  loadMotionLibraryRules,
  resolveCanonicalTemplateId,
  resolveCreatureClade,
  resolveCreatureDignity,
  resolveMotionLibraryClade,
  resolveSemanticSlot,
} from '../../src/dev/showcase/Turn24ShowcaseExtensions.js';
import { MotionStageV2 } from '../../src/dev/showcase/MotionStageV2.js';
import { ShowcaseSoftIkRig } from '../../src/dev/showcase/ShowcaseSoftIk.js';
import { convertHandleToThreeGroup } from '../../src/dev/assetViewerApp.js';
import { previewClips, previewTiming } from '../../src/dev/MotionPreview.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');

const TARGET_CATEGORIES = new Set(['creature', 'fauna', 'pet']);
const HINGE_LIMB_JOINT_RE = /^(?:leg_[a-z0-9]+_lower|shin\.|foot\.|forearm\.|arm_[a-z0-9]+_lower|hand\.)/i;
const BALL_LIMB_JOINT_RE = /^(?:leg_[a-z0-9]+_upper|thigh\.|upperarm\.|arm_[a-z0-9]+_upper)/i;
const PASSIVE_ACTION_RE =
  /^(?:idle|doze|sleep|standing_doze|guard_stand|freeze_alert|alert|core_hum|core_swirl|fin_hover|root_anchor|power_down|dormant|loaf_settle|sun_bask|sunbeam_bask|curl_sleep|head_tuck|roost_fold|sit_haunch|canopy_rustle|ruminate|ear_flick|tail_swish|smoke_exhale|sand_burrow)/i;

const THRESHOLDS = Object.freeze({
  maxLimbRotRad: 2.15,
  maxBallLimbRotRad: 2.65,
  maxFrameDeltaRad: 0.95,
  minGroundYM: -0.18,
  frozenMotionEps: 1e-4,
  sampleDt: 0.05,
  sampleFrames: 24,
});

const LEAK_RULES = Object.freeze([
  {
    name: 'bovid_swine_leak',
    match: (r) => {
      const s = [r.id, r.familyId, r.species, r.nameEn].join(' ').toLowerCase();
      return (
        /(?:^|[^a-z0-9])(?:cow|ox|oxen|bull|sheep|goat|yak|camel|dromedary|alpaca|llama|bighorn|ram|ewe|cattle|buffalo|bison|lamb|aurochs)(?:$|[^a-z0-9])/.test(s) &&
        !/(?:^|[^a-z0-9])(?:goatman|boar|wildboar|pig|piglet|hog|swine|warthog|tusker|minotaur|bullfrog)(?:$|[^a-z0-9])/.test(s)
      );
    },
    forbid: ['forage_snout_root', 'tusk_gore_upward', 'snout_root_soil', 'tusk_gore', 'mud_wallow_roll', 'boar_mud_wallow', 'tusk_scrape'],
  },
  {
    name: 'equine_leak',
    match: (r) => {
      const s = [r.id, r.familyId, r.species, r.nameEn].join(' ').toLowerCase();
      return (
        /(?:^|[^a-z0-9])(?:horse|steed|destrier|pony|warhorse|mare|stallion|donkey|burro|mule|mustang)(?:$|[^a-z0-9])/.test(s) &&
        !/(?:^|[^a-z0-9])(?:seahorse|centaur)(?:$|[^a-z0-9])/.test(s)
      );
    },
    forbid: [
      'forage_snout_root',
      'tusk_gore_upward',
      'snout_root_soil',
      'tusk_gore',
      'mud_wallow_roll',
      'boar_mud_wallow',
      'tusk_scrape',
      'ruminate_cud_chew',
      'antler_clash_charge',
      'horn_sweep_charge',
    ],
  },
  {
    name: 'swine_ruminant_leak',
    match: (r) => {
      const s = [r.id, r.familyId, r.species, r.nameEn].join(' ').toLowerCase();
      return (
        /(?:^|[^a-z0-9])(?:boar|wildboar|pig|piglet|hog|swine|warthog|tusker)(?:$|[^a-z0-9])/.test(s) &&
        !/(?:^|[^a-z0-9])(?:boarfolk|pigeon)(?:$|[^a-z0-9])/.test(s)
      );
    },
    forbid: ['ruminate_cud_chew', 'antler_clash_charge', 'stotting_flee_leap', 'graze_head_low', 'grazing_alert_snap'],
  },
  {
    name: 'proboscidean_leak',
    match: (r) => r.mlClade === 'megafauna_proboscidean',
    forbid: ['ruminate_cud_chew', 'rear_double_kick', 'tusk_gore_upward', 'forage_snout_root', 'snout_root_soil', 'gallop_bound', 'antler_clash_charge'],
  },
  {
    name: 'slime_leak',
    match: (r) => r.mlClade === 'amorphous_slime_elemental',
    forbid: [
      'spore_shriek_pulse',
      'swim_cruise',
      'swim_burst_dart',
      'fly_flap',
      'fly_glide',
      'takeoff_thrust',
      'graze_head_low',
      'ruminate_cud_chew',
      'forage_snout_root',
      'tusk_gore_upward',
      'antler_clash_charge',
      'preen_wing_feather',
    ],
  },
  {
    name: 'wingless_arthropod_leak',
    match: (r) => {
      const s = [r.id, r.familyId, r.species, r.nameEn].join(' ').toLowerCase();
      return (
        (r.mlClade === 'arachnid_insect' || r.mlClade === 'crustacean_crab') &&
        !/(?:^|[^a-z0-9])(?:wasp|bee|honeybee|hornet|moth|butterfly|dragonfly|fly|mosquito|gnat|locust|cicada|firefly|winged|mantis)(?:$|[^a-z0-9])/.test(s)
      );
    },
    forbid: ['fly_flap', 'fly_glide', 'takeoff_thrust', 'land_flare', 'soar_hover_intimidate', 'raptor_talon_dive', 'preen_wing_feather', 'ruminate_cud_chew', 'forage_snout_root'],
  },
  {
    name: 'carnivore_leak',
    match: (r) => ['wolf_canid', 'cat_felid', 'bear_ursid', 'mustelid_otter'].includes(r.mlClade),
    forbid: ['ruminate_cud_chew', 'antler_clash_charge', 'forage_snout_root', 'snout_root_soil', 'tusk_gore_upward', 'stotting_flee_leap', 'preen_wing_feather', 'fly_flap'],
  },
  {
    name: 'aquatic_non_glider_leak',
    match: (r) => {
      const s = [r.id, r.familyId, r.species, r.nameEn].join(' ').toLowerCase();
      return (
        r.mlClade === 'aquatic_swimmer' &&
        !/(?:glider|galewing|wingsand|magstorm|flying)/i.test(s)
      );
    },
    forbid: ['graze_head_low', 'ruminate_cud_chew', 'forage_snout_root', 'tusk_gore_upward', 'antler_clash_charge', 'fly_flap', 'fly_glide', 'takeoff_thrust', 'preen_wing_feather', 'sit_haunch_rest'],
  },
  {
    name: 'undead_construct_leak',
    match: (r) => ['skeleton_undead', 'construct_golem'].includes(r.mlClade),
    forbid: ['ruminate_cud_chew', 'forage_snout_root', 'drink_lap_water', 'tantrum_stomp_flail', 'celebrate_camp_dance', 'cower_scurry_flee', 'preen_wing_feather', 'groom_paw_lick', 'nibble_hold_food'],
  },
  {
    name: 'humanoid_animal_leak',
    match: (r) => r.mlClade === 'humanoid',
    forbid: ['ruminate_cud_chew', 'graze_head_low', 'forage_snout_root', 'preen_wing_feather', 'web_weave_abdomen', 'lateral_scuttle', 'serpentine_slither', 'antler_clash_charge', 'stotting_flee_leap', 'hiss_arch_back', 'tantrum_stomp_flail'],
  },
  {
    name: 'avian_leak',
    match: (r) => r.mlClade === 'bird_raptor' || r.mlClade === 'poultry_waterfowl_songbird',
    forbid: ['gallop_bound', 'forage_snout_root', 'snout_root_soil', 'ruminate_cud_chew', 'antler_clash_charge', 'tusk_gore_upward', 'pack_howl_sky', 'hiss_arch_back'],
  },
  {
    name: 'herp_leak',
    match: (r) => ['lizardfolk_reptile', 'draconic_wyrm_serpent', 'chelonian_turtle', 'amphibian_frog'].includes(r.mlClade),
    forbid: ['gallop_bound', 'antler_clash_charge', 'ruminate_cud_chew', 'forage_snout_root', 'tusk_gore_upward', 'preen_wing_feather', 'pack_howl_sky', 'hiss_arch_back'],
  },
  {
    name: 'dragon_leak',
    match: (r) => r.mlClade === 'dragon',
    forbid: ['tantrum_stomp_flail', 'celebrate_camp_dance', 'cower_scurry_flee', 'preen_wing_feather', 'ruminate_cud_chew', 'forage_snout_root', 'antler_clash_charge'],
  },
  {
    name: 'botanical_leak',
    match: (r) => r.mlClade === 'botanical_treant_mandrake',
    forbid: ['fly_flap', 'preen_wing_feather', 'ruminate_cud_chew', 'forage_snout_root', 'tusk_gore_upward', 'antler_clash_charge', 'draconic_wing_mantle', 'draconic_breath_charge', 'tantrum_stomp_flail', 'celebrate_camp_dance'],
  },
  {
    name: 'rodent_leak',
    match: (r) => r.mlClade === 'rodent_lagomorph',
    forbid: ['ruminate_cud_chew', 'forage_snout_root', 'tusk_gore_upward', 'antler_clash_charge', 'preen_wing_feather', 'chest_beat_roar', 'draconic_breath_charge'],
  },
]);

const USAGE = [
  'Usage: node scripts/engineering/check-gallery-creatures-3d.mjs [options]',
  '  --all                Audit all 408 gallery creatures (default)',
  '  --sample <N>         Deterministically sample N creatures across categories',
  '  --entry <id>         Audit specific entry ID(s) (repeatable)',
  '  --lod <0|1>          LOD level for builds (default: 1)',
  '  --frames <N>         Frames per action at dt=0.05s (default: 24)',
  '  --json               Emit JSON report to stdout',
  '  --help               Print usage and exit 0',
].join('\n');

function wrapAngleDelta(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return Math.abs(d);
}

function round3(v) {
  return Number.isFinite(v) ? Math.round(v * 1000) / 1000 : 0;
}

function collectCanonicalUiActions(entry, handle, mp) {
  const subj = handle ? { entry, handle } : { entry };
  const plan = handle ? previewClips(handle, { motionProgram: mp }) : { primary: [], extra: [] };
  const rawNative = [...plan.primary, ...plan.extra].map((c) => c.key).filter(Boolean);
  const cp = getCladeShowcaseActions(subj, rawNative);
  const cByKey = new Map(cp.actions.map((a) => [a.key, a]));
  const cands = [];
  for (const [arr, layer] of [
    [plan.primary, 'primary'],
    [plan.extra, 'extra'],
  ]) {
    for (const c of arr) {
      const ok = cp.overrides.get(c.key);
      const cok = ok ? resolveCanonicalTemplateId(ok) : null;
      const resolvedV2 = resolveMotionV2(mp, {
        activity: c.key,
        assetId: entry.id,
        speciesId: entry.speciesId ?? handle?.speciesId,
        preset: handle?.resolvedMotionFit?.preset ?? handle?.motionFit?.preset ?? entry.motionFit?.preset,
        archetype: handle?.archetype ?? handle?.motionProfile?.archetype ?? entry.motionProfile?.archetype,
        speciesTaxonomy: entry.speciesTaxonomy ?? handle?.speciesTaxonomy,
      });
      const canPromote = Boolean(ok) && resolvedV2.route !== 'v2';
      const matched = canPromote
        ? cByKey.get(ok) ??
          (cok ? cByKey.get(cok) : null) ??
          cp.canonicalActions.find((a) => a.key === ok || a.key === cok) ??
          null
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

function measureMinWorldY(group) {
  group.updateMatrixWorld(true);
  let minY = Infinity;
  let found = false;
  group.traverse((n) => {
    if (!n.isMesh || !n.visible || !n.geometry?.attributes?.position) return;
    const pos = n.geometry.attributes.position;
    const arr = pos.array;
    const stride = pos.itemSize || 3;
    const e = n.matrixWorld?.elements;
    if (!e) return;
    const step = arr.length > 900 ? Math.max(1, Math.floor(arr.length / stride / 240)) * stride : stride;
    for (let i = 0; i + 2 < arr.length; i += step) {
      const y = e[1] * arr[i] + e[5] * arr[i + 1] + e[9] * arr[i + 2] + e[13];
      if (Number.isFinite(y) && y < minY) {
        minY = y;
        found = true;
      }
    }
  });
  return found ? minY : 0;
}

function pickRepresentativeSample(items, sampleCount) {
  if (sampleCount >= items.length) return items;
  const result = [];
  const step = items.length / sampleCount;
  for (let i = 0; i < sampleCount; i += 1) {
    result.push(items[Math.min(items.length - 1, Math.floor(i * step))]);
  }
  return result;
}

function collectBoneNodes(rootGroup) {
  const nodes = [];
  rootGroup.traverse((n) => {
    if (n === rootGroup || n.isMesh || !n.name) return;
    if (n.userData?.isTurn24EyeNode || n.name === 'posture_gauge') return;
    nodes.push(n);
  });
  return nodes;
}

async function main() {
  const { values } = parseArgs({
    options: {
      all: { type: 'boolean', default: false },
      sample: { type: 'string' },
      entry: { type: 'string', multiple: true },
      lod: { type: 'string', default: '1' },
      frames: { type: 'string', default: String(THRESHOLDS.sampleFrames) },
      json: { type: 'boolean', default: false },
      help: { type: 'boolean', default: false },
    },
    strict: true,
    allowPositionals: false,
  });

  if (values.help) {
    process.stdout.write(`${USAGE}\n`);
    return;
  }

  const lodLevel = Number(values.lod) === 0 ? 0 : 1;
  const sampleFrames = Math.max(4, Math.min(80, Number.parseInt(values.frames, 10) || THRESHOLDS.sampleFrames));
  const tStart = Date.now();

  const mp = parseMotionProgramV2(
    fs.readFileSync(path.join(REPO_ROOT, 'public/data/motion_library/motion_program.v2.json'), 'utf8')
  );
  await loadMotionLibraryRules('./data/motion_library');

  const allItems = [];
  for (const rec of packSources()) {
    const pack = await readDescriptor(rec);
    for (const e of pack.entries || []) {
      const cat = e.category || e.domain || pack.domain || 'unknown';
      if (TARGET_CATEGORIES.has(cat)) {
        allItems.push({ rec, packId: rec.packId, category: cat, entry: e });
      }
    }
  }

  let selected = allItems;
  if (values.entry && values.entry.length > 0) {
    const want = new Set(values.entry);
    selected = allItems.filter((it) => want.has(it.entry.id));
  } else if (values.sample !== undefined) {
    const n = Math.max(1, Number.parseInt(values.sample, 10) || 12);
    selected = pickRepresentativeSample(allItems, n);
  }

  const roster = {
    totalCatalogGalleryCreatures: allItems.length,
    audited: selected.length,
    byCategory: {},
    byTopology: {},
    metaNullTopo: [],
    rigNullTopo: [],
    duplicateLabels: [],
    duplicateIds: [],
    over16Actions: [],
    leaks: [],
  };

  const kinematics = {
    buildable: 0,
    staticNoRig: 0,
    buildErrors: [],
    actionsSampled: 0,
    framesSampled: 0,
    nanEvents: [],
    jackknifeEvents: [],
    snapEvents: [],
    groundSinkEvents: [],
    frozenActiveEvents: [],
    byRoute: {},
    byTopology: {},
  };

  const ensureTopoStats = (topoKey) => {
    const k = topoKey || 'null';
    if (!kinematics.byTopology[k]) {
      kinematics.byTopology[k] = {
        creatures: 0,
        actions: 0,
        nan: 0,
        jackknife: 0,
        snap: 0,
        groundSink: 0,
        frozenActive: 0,
      };
    }
    return kinematics.byTopology[k];
  };

  for (const item of selected) {
    const { entry, category, packId } = item;
    roster.byCategory[category] = (roster.byCategory[category] || 0) + 1;

    const metaTopo = inferMotionTopology(mp, {
      assetId: entry.id,
      speciesId: entry.speciesId,
      preset: entry.motionFit?.preset ?? entry.anatomicalPreset,
      archetype: entry.motionProfile?.archetype ?? entry.archetype,
      speciesTaxonomy: entry.speciesTaxonomy,
      clade: entry.motionProfile?.clade,
    });
    if (!metaTopo) roster.metaNullTopo.push({ id: entry.id, packId });

    let handle = null;
    try {
      if (typeof entry.buildVisual === 'function') {
        handle = entry.buildVisual({ lodLevel });
      } else if (typeof entry.build === 'function') {
        handle = entry.build({ lodLevel });
      }
    } catch (err) {
      kinematics.buildErrors.push({ id: entry.id, error: String(err?.message || err) });
      continue;
    }

    let cv = null;
    let cf = null;
    let stab = null;
    let softIk = null;
    let driver = null;
    let stage = null;

    try {
      const boneNames = Object.keys(handle?.joints || {});
      const rigTopo = inferMotionTopology(mp, {
        assetId: entry.id,
        speciesId: entry.speciesId ?? handle?.speciesId,
        preset:
          handle?.resolvedMotionFit?.preset ??
          handle?.motionFit?.preset ??
          entry.motionFit?.preset ??
          handle?.anatomicalPreset ??
          entry.anatomicalPreset,
        archetype:
          handle?.archetype ??
          handle?.motionProfile?.archetype ??
          entry.motionProfile?.archetype ??
          entry.archetype,
        speciesTaxonomy: entry.speciesTaxonomy ?? handle?.speciesTaxonomy,
        clade: handle?.motionProfile?.clade,
        boneNames,
      });
      if (!rigTopo) roster.rigNullTopo.push({ id: entry.id, packId });
      roster.byTopology[rigTopo ?? 'null'] = (roster.byTopology[rigTopo ?? 'null'] || 0) + 1;

      const subj = handle ? { entry, handle } : { entry };
      const mlClade = resolveMotionLibraryClade(subj)?.id || null;
      const t24Clade = resolveCreatureClade(subj);
      const dignity = resolveCreatureDignity(subj);
      const { actions } = collectCanonicalUiActions(entry, handle, mp);

      if (actions.length > 16) {
        roster.over16Actions.push({ id: entry.id, count: actions.length });
      }
      const seenLabels = new Set();
      const seenIds = new Set();
      for (const act of actions) {
        const lbl = String(act.label || '').trim();
        if (seenLabels.has(lbl)) roster.duplicateLabels.push({ id: entry.id, label: lbl, key: act.key });
        if (seenIds.has(act.key)) roster.duplicateIds.push({ id: entry.id, key: act.key });
        seenLabels.add(lbl);
        seenIds.add(act.key);
      }

      const metaProbe = {
        id: entry.id,
        familyId: entry.familyId || entry.creatureMeta?.familyId || '',
        species: entry.creatureMeta?.species || '',
        nameEn: entry.nameEn || entry.name || '',
        mlClade,
        t24Clade,
        dignity,
        topo: rigTopo,
      };
      const keySet = new Set(actions.map((a) => a.key));
      for (const rule of LEAK_RULES) {
        if (!rule.match(metaProbe)) continue;
        const bad = rule.forbid.filter((f) => keySet.has(f));
        if (bad.length > 0) {
          roster.leaks.push({ rule: rule.name, id: entry.id, mlClade, topo: rigTopo, actions: bad });
        }
      }

      const hasSkeleton = boneNames.length > 0 && typeof handle?.animate === 'function';
      if (!hasSkeleton) {
        kinematics.staticNoRig += 1;
        continue;
      }

      // Build real 3D rig and run live kinematic sweep
      cv = convertHandleToThreeGroup(handle, false, lodLevel, entry);
      cf = new CreaturePoseCrossfader(cv.group);
      stab = new ShowcaseAnatomicalStabilizer(cv.group, subj);
      softIk = new ShowcaseSoftIkRig(cv.group, subj);
      driver = new ExtendedCreatureCueDriver(cv.group, cf, subj);
      stage = new MotionStageV2({
        program: mp,
        rootGroup: cv.group,
        handle,
        subject: subj,
        legacyHooks: { stabilizer: stab, softIkRig: softIk, crossfader: cf, cueDriver: driver },
      });

      kinematics.buildable += 1;
      const topoStats = ensureTopoStats(rigTopo);
      topoStats.creatures += 1;
      const bones = collectBoneNodes(cv.group);
      const isFaceSheet = entry.id.startsWith('c7_face_');

      for (const act of actions) {
        kinematics.actionsSampled += 1;
        topoStats.actions += 1;

        cf.restoreRestPose();
        const setRes = stage.setClip(act.key);
        const isV2 = setRes?.route === 'v2';
        const routeName = isV2
          ? 'v2'
          : act.isExtended && !act.fromSpeciesActionClip
            ? 'cue_driver'
            : 'native_soft_ik';
        kinematics.byRoute[routeName] = (kinematics.byRoute[routeName] || 0) + 1;

        let prevRot = null;
        let firstRot = null;
        let firstPos = null;
        let maxMotionDelta = 0;
        let worstLimbRot = 0;
        let worstLimbBone = '';
        let worstSnap = 0;
        let worstSnapBone = '';
        let worstSnapFrame = -1;
        let minGroundY = Infinity;
        let actionNanBone = '';
        let actionNanFrame = -1;

        for (let f = 0; f < sampleFrames; f += 1) {
          const t = f * THRESHOLDS.sampleDt;
          kinematics.framesSampled += 1;

          const tickRes = stage.tick(THRESHOLDS.sampleDt);
          if (tickRes?.route !== 'v2') {
            if (act.isExtended && !act.fromSpeciesActionClip) {
              driver.apply(act.key, t);
            } else {
              handle.animate(t, act.key, previewTiming(handle, act.key, t));
            }
            stab.stabilize(act.key, THRESHOLDS.sampleDt, t);
            softIk.applySoftIk(cv.group, t, act.key, THRESHOLDS.sampleDt, 0, {
              drivenByCueDriver: Boolean(act.isExtended && !act.fromSpeciesActionClip),
            });
          }

          cv.group.updateMatrixWorld(true);
          const curRot = new Float64Array(bones.length * 3);
          const curPos = new Float64Array(bones.length * 3);

          for (let b = 0; b < bones.length; b += 1) {
            const n = bones[b];
            const rx = n.rotation.x;
            const ry = n.rotation.y;
            const rz = n.rotation.z;
            const px = n.position.x;
            const py = n.position.y;
            const pz = n.position.z;

            if (
              !Number.isFinite(rx) ||
              !Number.isFinite(ry) ||
              !Number.isFinite(rz) ||
              !Number.isFinite(px) ||
              !Number.isFinite(py) ||
              !Number.isFinite(pz)
            ) {
              if (!actionNanBone) {
                actionNanBone = n.name;
                actionNanFrame = f;
              }
              continue;
            }

            const off = b * 3;
            curRot[off] = rx;
            curRot[off + 1] = ry;
            curRot[off + 2] = rz;
            curPos[off] = px;
            curPos[off + 1] = py;
            curPos[off + 2] = pz;

            if (HINGE_LIMB_JOINT_RE.test(n.name)) {
              const mag = Math.max(Math.abs(rx), Math.abs(ry), Math.abs(rz));
              if (mag > worstLimbRot) {
                worstLimbRot = mag;
                worstLimbBone = n.name;
              }
            } else if (BALL_LIMB_JOINT_RE.test(n.name)) {
              const mag = Math.max(Math.abs(rx), Math.abs(ry), Math.abs(rz));
              if (mag > THRESHOLDS.maxBallLimbRotRad && mag > worstLimbRot) {
                worstLimbRot = mag;
                worstLimbBone = n.name;
              }
            }

            if (prevRot) {
              const d = Math.max(
                wrapAngleDelta(rx, prevRot[off]),
                wrapAngleDelta(ry, prevRot[off + 1]),
                wrapAngleDelta(rz, prevRot[off + 2])
              );
              // Ignore frame 0 -> 1 initial transition snap; measure smooth cycle frames >= 2
              if (f >= 2 && d > worstSnap) {
                worstSnap = d;
                worstSnapBone = n.name;
                worstSnapFrame = f;
              }
            }

            if (firstRot) {
              const m = Math.max(
                Math.abs(rx - firstRot[off]),
                Math.abs(ry - firstRot[off + 1]),
                Math.abs(rz - firstRot[off + 2]),
                Math.abs(px - firstPos[off]),
                Math.abs(py - firstPos[off + 1]),
                Math.abs(pz - firstPos[off + 2])
              );
              if (m > maxMotionDelta) maxMotionDelta = m;
            }
          }

          if (!isFaceSheet) {
            const gy = measureMinWorldY(cv.group);
            if (gy < minGroundY) minGroundY = gy;
          }

          if (!firstRot) {
            firstRot = curRot;
            firstPos = curPos;
          }
          prevRot = curRot;
        }

        if (actionNanBone) {
          topoStats.nan += 1;
          kinematics.nanEvents.push({
            id: entry.id,
            topo: rigTopo,
            action: act.key,
            route: routeName,
            bone: actionNanBone,
            frame: actionNanFrame,
          });
        }
        if (worstLimbRot > THRESHOLDS.maxLimbRotRad) {
          topoStats.jackknife += 1;
          kinematics.jackknifeEvents.push({
            id: entry.id,
            topo: rigTopo,
            action: act.key,
            route: routeName,
            bone: worstLimbBone,
            maxRotRad: round3(worstLimbRot),
          });
        }
        if (worstSnap > THRESHOLDS.maxFrameDeltaRad) {
          topoStats.snap += 1;
          kinematics.snapEvents.push({
            id: entry.id,
            topo: rigTopo,
            action: act.key,
            route: routeName,
            bone: worstSnapBone,
            frame: worstSnapFrame,
            maxDeltaRad: round3(worstSnap),
          });
        }
        if (!isFaceSheet && Number.isFinite(minGroundY) && minGroundY < THRESHOLDS.minGroundYM) {
          topoStats.groundSink += 1;
          kinematics.groundSinkEvents.push({
            id: entry.id,
            topo: rigTopo,
            action: act.key,
            route: routeName,
            minY: round3(minGroundY),
          });
        }
        if (!PASSIVE_ACTION_RE.test(act.key) && maxMotionDelta < THRESHOLDS.frozenMotionEps) {
          topoStats.frozenActive += 1;
          kinematics.frozenActiveEvents.push({
            id: entry.id,
            topo: rigTopo,
            action: act.key,
            route: routeName,
            maxMotionDelta: round3(maxMotionDelta),
          });
        }
      }
    } catch (err) {
      kinematics.buildErrors.push({ id: entry.id, error: String(err?.message || err) });
    } finally {
      stage?.dispose?.();
      driver?.dispose?.();
      softIk?.dispose?.();
      stab?.dispose?.();
      cf?.dispose?.();
      cv?.dispose?.();
      handle?.dispose?.();
    }
  }

  const durationMs = Date.now() - tStart;
  const rosterOk =
    roster.metaNullTopo.length === 0 &&
    roster.rigNullTopo.length === 0 &&
    roster.duplicateLabels.length === 0 &&
    roster.duplicateIds.length === 0 &&
    roster.over16Actions.length === 0 &&
    roster.leaks.length === 0;
  const nanOk = kinematics.nanEvents.length === 0 && kinematics.buildErrors.length === 0;

  const report = {
    ok: rosterOk && nanOk,
    durationMs,
    lodLevel,
    sampleFrames,
    thresholds: THRESHOLDS,
    roster: {
      totalCatalogGalleryCreatures: roster.totalCatalogGalleryCreatures,
      audited: roster.audited,
      byCategory: roster.byCategory,
      byTopology: roster.byTopology,
      metaNullTopoCount: roster.metaNullTopo.length,
      rigNullTopoCount: roster.rigNullTopo.length,
      duplicateLabelCount: roster.duplicateLabels.length,
      duplicateIdCount: roster.duplicateIds.length,
      over16ActionCount: roster.over16Actions.length,
      leakCount: roster.leaks.length,
      metaNullTopo: roster.metaNullTopo,
      rigNullTopo: roster.rigNullTopo,
      duplicateLabels: roster.duplicateLabels,
      duplicateIds: roster.duplicateIds,
      over16Actions: roster.over16Actions,
      leaks: roster.leaks,
    },
    kinematics: {
      buildable: kinematics.buildable,
      staticNoRig: kinematics.staticNoRig,
      buildErrorCount: kinematics.buildErrors.length,
      actionsSampled: kinematics.actionsSampled,
      framesSampled: kinematics.framesSampled,
      byRoute: kinematics.byRoute,
      byTopology: kinematics.byTopology,
      nanCount: kinematics.nanEvents.length,
      jackknifeCount: kinematics.jackknifeEvents.length,
      snapCount: kinematics.snapEvents.length,
      groundSinkCount: kinematics.groundSinkEvents.length,
      frozenActiveCount: kinematics.frozenActiveEvents.length,
      buildErrors: kinematics.buildErrors,
      nanEvents: kinematics.nanEvents,
      jackknifeEvents: kinematics.jackknifeEvents,
      snapEvents: kinematics.snapEvents,
      groundSinkEvents: kinematics.groundSinkEvents,
      frozenActiveEvents: kinematics.frozenActiveEvents,
    },
  };

  if (values.json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } else {
    const lines = [
      `=== 408-Creature Gallery 3D Kinematic Sweep (${durationMs} ms) ===`,
      `Catalog: ${roster.audited}/${roster.totalCatalogGalleryCreatures} audited | buildable=${kinematics.buildable} staticNoRig=${kinematics.staticNoRig} buildErrors=${kinematics.buildErrors.length}`,
      `Roster: metaNullTopo=${roster.metaNullTopo.length} rigNullTopo=${roster.rigNullTopo.length} dupLabels=${roster.duplicateLabels.length} dupIds=${roster.duplicateIds.length} over16=${roster.over16Actions.length} leaks=${roster.leaks.length}`,
      `Kinematics: actions=${kinematics.actionsSampled} frames=${kinematics.framesSampled} routes=${JSON.stringify(kinematics.byRoute)}`,
      `Defects: nan=${kinematics.nanEvents.length} jackknife(>2.15rad)=${kinematics.jackknifeEvents.length} snap(>0.95rad)=${kinematics.snapEvents.length} groundSink(<-0.18m)=${kinematics.groundSinkEvents.length} frozenActive=${kinematics.frozenActiveEvents.length}`,
    ];
    if (roster.leaks.length > 0) {
      lines.push('--- LEAKS ---');
      for (const l of roster.leaks.slice(0, 30)) {
        lines.push(`  [${l.rule}] ${l.id} (${l.mlClade}/${l.topo}): ${l.actions.join(', ')}`);
      }
    }
    if (kinematics.buildErrors.length > 0) {
      lines.push('--- BUILD ERRORS ---');
      for (const e of kinematics.buildErrors.slice(0, 20)) {
        lines.push(`  ${e.id}: ${e.error}`);
      }
    }
    if (kinematics.nanEvents.length > 0) {
      lines.push('--- NAN EVENTS ---');
      for (const e of kinematics.nanEvents.slice(0, 20)) {
        lines.push(`  ${e.id} ${e.action} (${e.route}) bone=${e.bone} f=${e.frame}`);
      }
    }
    if (kinematics.jackknifeEvents.length > 0) {
      lines.push(`--- JACKKNIFE TOP 25 (of ${kinematics.jackknifeEvents.length}) ---`);
      const top = [...kinematics.jackknifeEvents].sort((a, b) => b.maxRotRad - a.maxRotRad).slice(0, 25);
      for (const e of top) {
        lines.push(`  ${e.id} ${e.action} (${e.route}/${e.topo}) bone=${e.bone} maxRot=${e.maxRotRad}`);
      }
    }
    if (kinematics.snapEvents.length > 0) {
      lines.push(`--- SNAP TOP 25 (of ${kinematics.snapEvents.length}) ---`);
      const top = [...kinematics.snapEvents].sort((a, b) => b.maxDeltaRad - a.maxDeltaRad).slice(0, 25);
      for (const e of top) {
        lines.push(`  ${e.id} ${e.action} (${e.route}/${e.topo}) bone=${e.bone} f=${e.frame} d=${e.maxDeltaRad}`);
      }
    }
    if (kinematics.groundSinkEvents.length > 0) {
      lines.push(`--- GROUND SINK TOP 25 (of ${kinematics.groundSinkEvents.length}) ---`);
      const top = [...kinematics.groundSinkEvents].sort((a, b) => a.minY - b.minY).slice(0, 25);
      for (const e of top) {
        lines.push(`  ${e.id} ${e.action} (${e.route}/${e.topo}) minY=${e.minY}`);
      }
    }
    if (kinematics.frozenActiveEvents.length > 0) {
      lines.push(`--- FROZEN ACTIVE SAMPLE 25 (of ${kinematics.frozenActiveEvents.length}) ---`);
      for (const e of kinematics.frozenActiveEvents.slice(0, 25)) {
        lines.push(`  ${e.id} ${e.action} (${e.route}/${e.topo})`);
      }
    }
    process.stdout.write(`${lines.join('\n')}\n`);
  }

  process.exitCode = report.ok ? 0 : 1;
}

main().catch((err) => {
  process.stderr.write(`${err?.stack || err}\n`);
  process.exitCode = 1;
});
