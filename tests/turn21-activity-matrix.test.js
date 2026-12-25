import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import * as matrixModule from '../src/ai/ecology/families/ActivityMatrix.js';
import { activityMatrix } from '../src/ai/ecology/families/ActivityMatrix.js';
import { domesticDefinitions } from '../src/ai/ecology/families/DomesticFamilies.js';
import { hostileDefinitions } from '../src/ai/ecology/families/HostileFamilies.js';
import { wildDefinitions } from '../src/ai/ecology/families/WildFamilies.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { actionNames } from '../src/core/creature_motion/CreatureActions.js';
import { variantNames } from '../src/core/creature_motion/MotionVariants.js';
import { CANONICAL_DAY_PHASES } from '../src/time/CalendarRules.js';

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const MATRIX_PATH = path.join(REPO_ROOT, 'src/ai/ecology/families/ActivityMatrix.js');
const SPECIES_PATH = path.join(REPO_ROOT, 'src/content/world_registry/20_ecology/species.json');
const EXPANSION_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/creature_families_expansion');

const LEGACY_DEFS = [...hostileDefinitions, ...wildDefinitions, ...domesticDefinitions];
const LEGACY_BY_CARD = new Map(LEGACY_DEFS.map((d) => [d.key, d]));

const PRIMITIVES_43 = new Set([
  // L perception
  'look', 'scan', 'listen', 'sniff',
  // L social
  'speak', 'nod', 'offer', 'claim', 'yield',
  // L watch & tool
  'signal', 'horn', 'check', 'parley', 'glance',
  // M feeding
  'sip', 'chew', 'ruminate', 'peck', 'root',
  // M rest & emotion
  'wake', 'settle', 'bask', 'groom', 'scratch', 'startle', 'relax',
  // M group & work
  'brace', 'huddle', 'pull', 'unload', 'refuse', 'nest',
  // M special postures
  'hop', 'dig', 'shed', 'weave', 'hang', 'fan', 'coil', 'drift', 'turn',
  // N equipment
  'draw_bow', 'guard_shield',
]);

const CONDITIONAL_6 = new Set(['trot', 'gallop', 'crouch', 'sit', 'lie_down', 'preen']);
const VALID_PHASES = new Set(CANONICAL_DAY_PHASES);
const VALID_SOCIAL = new Set(['camp', 'pack', 'herd', 'solitary', 'colony', 'domestic']);
const VALID_GROUPS = new Set(['camp', 'wild', 'domestic']);
const VALID_TRIGGER_KINDS = new Set([
  'schedule', 'watch', 'weather', 'social', 'duty', 'stimulus', 'bond', 'equipment', 'legacy_map',
]);

const ALLOWED_REQUIRES = new Set([
  // Anatomy & chains
  'head', 'neck', 'jaw', 'mouth', 'muzzle', 'beak', 'bill', 'ear_pair', 'torso', 'spine',
  'back', 'chest', 'tail', 'tail_chain', 'segment_chain', 'core', 'shell_chain', 'root_anchor',
  'arm_chain', 'arm_r_chain', 'arm_l_chain', 'free_hand', 'free_hand_r', 'shoulder_chain',
  'paw_chain', 'pincer_chain', 'hind_leg_chain', 'quadruped_legs', 'biped_legs', 'hoof_chain',
  'foot_chain', 'articulated_legs', 'wing_chain', 'branch_arm', 'spinneret', 'tendril_chain',
  'throat',
  // Evidence & capabilities
  'eats', 'hearing_binding', 'foot_grounding', 'flight_capable', 'swim_capable', 'grounded',
  'open_sky_or_space', 'non_hostile_visitor', 'molt_ready', 'claimed_share',
  'authorized_parley', 'authorized_signal', 'authorized_work', 'owner_bound',
  'caretaker_reachable', 'visible_peer', 'visible_target', 'visible_visitor', 'visible_relic',
  'visible_food', 'visible_item', 'visible_tell', 'audio_source', 'vibration_source',
  'track_evidence', 'heat_source', 'cold_source', 'light_source', 'cub_present',
  'herd_neighbor', 'pack_neighbor', 'flock_member', 'public_route', 'escape_route',
  // Surfaces, anchors & props
  'support_surface', 'walkable_surface', 'diggable_surface', 'mud_surface', 'water_surface',
  'shallows_surface', 'deep_water', 'perch_surface', 'ceiling_surface', 'cliff_surface',
  'tree_trunk', 'rock_surface', 'sand_surface', 'shade_surface', 'browse_foliage',
  'landing_point', 'watch_post', 'food_store', 'fire_anchor', 'alcove_anchor', 'reeds_anchor',
  'reinforce_anchor', 'route_anchor', 'den_anchor', 'meadow_anchor', 'burrow_anchor',
  'grass_anchor', 'brush_anchor', 'ground_anchor', 'bank_anchor', 'current_anchor',
  'salt_pool_anchor', 'ore_anchor', 'vent_anchor', 'web_anchor', 'exit_anchor', 'trail_anchor',
  'granary_anchor', 'loft_anchor', 'pasture_anchor', 'verge_anchor', 'field_anchor',
  'trough_anchor', 'slope_anchor', 'nest_anchor', 'shelter_anchor',
  'bell_prop', 'horn_prop', 'saddle_prop', 'yoke_prop', 'cargo_prop',
  'bow_equipped', 'shield_equipped',
]);

const ALLOWED_EXITS = new Set([
  'alarm_sent', 'anchor_lost', 'damage', 'despawn', 'dismounted', 'entered_water',
  'equipment_lost', 'expired', 'fire_extinguished', 'form_change', 'interrupted',
  'limb_broken', 'owner_disconnected', 'parley_closed', 'peer_left', 'phase_change',
  'shift_ended', 'source_lost', 'suspicion_raised', 'target_lost', 'weather_cleared',
  'work_stopped',
]);

// Exact 51-row contract (30 legacy + 21 expansion):
// familyId -> [cohort, group, social, routine0Primitive, routine1Primitive, reaction0Primitive]
const EXPECTED_51 = {
  // §6.1 Legacy 30
  goblin: ['legacy', 'camp', 'camp', 'speak', 'nod', 'offer'],
  skeleton: ['legacy', 'camp', 'camp', 'wake', 'scan', 'signal'],
  lizardfolk: ['legacy', 'camp', 'camp', 'bask', 'settle', 'parley'],
  orc: ['legacy', 'camp', 'camp', 'signal', 'claim', 'brace'],
  kobold: ['legacy', 'camp', 'camp', 'check', 'listen', 'sniff'],
  zombie: ['legacy', 'camp', 'camp', 'scan', 'settle', 'turn'],
  ogre: ['legacy', 'camp', 'camp', 'sniff', 'claim', 'chew'],
  wolf: ['legacy', 'wild', 'pack', 'sniff', 'sip', 'glance'],
  bear: ['legacy', 'wild', 'solitary', 'scratch', 'sip', 'brace'],
  wild_boar: ['legacy', 'wild', 'herd', 'root', 'settle', 'startle'],
  deer: ['legacy', 'wild', 'herd', 'chew', 'sip', 'listen'],
  hare: ['legacy', 'wild', 'solitary', 'settle', 'chew', 'listen'],
  red_fox: ['legacy', 'wild', 'solitary', 'sniff', 'listen', 'glance'],
  sparrow: ['legacy', 'wild', 'herd', 'settle', 'peck', 'fan'],
  frog: ['legacy', 'wild', 'solitary', 'settle', 'peck', 'hop'],
  brook_fish: ['legacy', 'wild', 'herd', 'turn', 'peck', 'turn'],
  sand_crab: ['legacy', 'wild', 'colony', 'dig', 'shed', 'brace'],
  slime: ['legacy', 'wild', 'colony', 'drift', 'huddle', 'brace'],
  cave_spider: ['legacy', 'wild', 'solitary', 'weave', 'settle', 'turn'],
  giant_bat: ['legacy', 'wild', 'colony', 'hang', 'fan', 'turn'],
  hound: ['legacy', 'domestic', 'domestic', 'sniff', 'listen', 'relax'],
  cat: ['legacy', 'domestic', 'domestic', 'groom', 'bask', 'listen'],
  horse: ['legacy', 'domestic', 'domestic', 'chew', 'trot', 'brace'],
  donkey: ['legacy', 'domestic', 'domestic', 'pull', 'unload', 'refuse'],
  cattle: ['legacy', 'domestic', 'domestic', 'ruminate', 'pull', 'sip'],
  sheep: ['legacy', 'domestic', 'domestic', 'chew', 'huddle', 'startle'],
  goat: ['legacy', 'domestic', 'domestic', 'look', 'chew', 'yield'],
  pig: ['legacy', 'domestic', 'domestic', 'root', 'settle', 'yield'],
  chicken: ['legacy', 'domestic', 'domestic', 'dig', 'nest', 'fan'],
  duck: ['legacy', 'domestic', 'domestic', 'peck', 'nest', 'huddle'],
  // §6.2 Expansion 21 (19 base+elite pairs + 2 base-only wild families)
  antfolk: ['expansion', 'wild', 'colony', 'dig', 'signal', 'brace'],
  bandit: ['expansion', 'camp', 'camp', 'scan', 'offer', 'glance'],
  boarfolk: ['expansion', 'camp', 'camp', 'sniff', 'claim', 'startle'],
  crow: ['expansion', 'wild', 'herd', 'peck', 'preen', 'look'],
  dragonkin: ['expansion', 'camp', 'camp', 'bask', 'signal', 'parley'],
  dryad: ['expansion', 'wild', 'solitary', 'wake', 'look', 'nod'],
  fire_elemental: ['expansion', 'wild', 'solitary', 'drift', 'bask', 'brace'],
  ghost: ['expansion', 'wild', 'solitary', 'drift', 'glance', 'turn'],
  ghoul: ['expansion', 'wild', 'pack', 'sniff', 'chew', 'startle'],
  giant_rat: ['expansion', 'wild', 'colony', 'chew', 'dig', 'startle'],
  goatman: ['expansion', 'camp', 'camp', 'check', 'scan', 'horn'],
  griffin: ['expansion', 'wild', 'solitary', 'nest', 'groom', 'fan'],
  harpy: ['expansion', 'wild', 'pack', 'settle', 'preen', 'look'],
  ice_elemental: ['expansion', 'wild', 'solitary', 'drift', 'settle', 'turn'],
  man_eating_plant: ['expansion', 'wild', 'solitary', 'coil', 'bask', 'brace'],
  snow_leopard: ['expansion', 'wild', 'solitary', 'sniff', 'settle', 'scan'],
  treant: ['expansion', 'wild', 'solitary', 'settle', 'wake', 'listen'],
  troll: ['expansion', 'wild', 'solitary', 'scratch', 'sniff', 'startle'],
  vampire: ['expansion', 'camp', 'camp', 'settle', 'speak', 'brace'],
  werewolf: ['expansion', 'wild', 'pack', 'sniff', 'yield', 'signal'],
  wind_sprite: ['expansion', 'wild', 'solitary', 'drift', 'glance', 'nod'],
};

function assertDeepPureFrozen(value, at = 'activityMatrix') {
  assert.notEqual(value, undefined, `${at} must not be undefined`);
  assert.notEqual(typeof value, 'function', `${at} must be pure data`);
  assert.notEqual(typeof value, 'symbol', `${at} must not be symbol`);
  if (typeof value === 'number') {
    assert.ok(Number.isFinite(value), `${at} must be finite`);
    return;
  }
  if (value === null || typeof value !== 'object') return;
  assert.ok(Object.isFrozen(value), `${at} must be frozen`);
  if (Array.isArray(value)) {
    value.forEach((item, idx) => assertDeepPureFrozen(item, `${at}[${idx}]`));
    return;
  }
  assert.equal(Object.getPrototypeOf(value), Object.prototype, `${at} must be a plain object`);
  for (const key of Object.keys(value)) {
    assert.ok(!['__proto__', 'constructor', 'prototype'].includes(key), `${at} dangerous key ${key}`);
    assertDeepPureFrozen(value[key], `${at}.${key}`);
  }
}

function readExpansionMeta(familyId) {
  const parseFile = (file) => {
    const txt = fs.readFileSync(file, 'utf8');
    const mpBlock = txt.match(/(?:MOTION_PROFILE|motionProfile)\s*[:=][\s\S]{0,400}?archetype\s*:\s*['"]([^'"]+)['"]/);
    const arch = mpBlock?.[1] ?? txt.match(/archetype\s*:\s*['"]([^'"]+)['"]/)?.[1] ?? null;
    const raw = txt.match(/AVAILABLE_ACTIONS\s*=\s*(?:Object\.freeze\s*\(\s*)?\[([^\]]+)\]/)?.[1] ?? '';
    const actions = new Set(raw.split(',').map((s) => s.replace(/['"\s]/g, '')).filter(Boolean));
    return { arch, actions };
  };
  const basePath = path.join(EXPANSION_DIR, `fam_${familyId}_base.js`);
  const singlePath = path.join(EXPANSION_DIR, `fam_${familyId}.js`);
  const elitePath = path.join(EXPANSION_DIR, `fam_${familyId}_elite.js`);
  const base = parseFile(fs.existsSync(basePath) ? basePath : singlePath);
  const elite = fs.existsSync(elitePath) ? parseFile(elitePath) : null;
  const common = elite
    ? new Set([...base.actions].filter((a) => elite.actions.has(a)))
    : new Set([...base.actions]);
  const union = elite
    ? new Set([...base.actions, ...elite.actions])
    : new Set([...base.actions]);
  return { base, elite, common, union };
}

function readSpeciesCards() {
  const raw = JSON.parse(fs.readFileSync(SPECIES_PATH, 'utf8'));
  const list = Array.isArray(raw) ? raw : (raw.entries ?? raw.cards ?? Object.values(raw));
  return new Map(list.map((c) => [c.id, c]));
}

function entryDiscriminator(item) {
  const t = item.trigger;
  return `${item.activity}|${t.role ?? t.stimulus ?? t.event ?? t.duty ?? t.kind ?? ''}`;
}

test('exports only activityMatrix as zero-import, deeply frozen pure data', () => {
  assert.deepEqual(Object.keys(matrixModule), ['activityMatrix']);
  const source = fs.readFileSync(MATRIX_PATH, 'utf8');
  assert.equal(/^\s*import\s/m.test(source), false, 'ActivityMatrix.js must not have static imports');
  assert.equal(/^\s*export\s+[\s\S]*?\sfrom\s/m.test(source), false, 'ActivityMatrix.js must not re-export');
  assert.equal(/\bimport\s*\(/.test(source), false, 'ActivityMatrix.js must not dynamically import');

  assertDeepPureFrozen(activityMatrix);
  assert.deepEqual(JSON.parse(JSON.stringify(activityMatrix)), activityMatrix);

  assert.throws(() => { activityMatrix.injected = {}; }, TypeError);
  assert.throws(() => { activityMatrix.goblin.social = 'pack'; }, TypeError);
  assert.throws(() => { activityMatrix.goblin.routines.push({}); }, TypeError);
  assert.throws(() => { activityMatrix.goblin.routines[0].requires.push('fake'); }, TypeError);
  assert.throws(() => { activityMatrix.goblin.routines[0].fallback.reason = 'mutated'; }, TypeError);
  assert.throws(() => { activityMatrix.goblin.routines[0].exit.on.push('mutated'); }, TypeError);
});

test('enumerates exact 51 world_registry creature card IDs matching §6.1 and §6.2', () => {
  const keys = Object.keys(activityMatrix);
  const expectedKeys = Object.keys(EXPECTED_51);
  assert.equal(keys.length, 51);
  assert.deepEqual([...keys].sort(), [...expectedKeys].sort());

  const cards = readSpeciesCards();
  let expansionCamps = 0;
  let expansionWild = 0;

  for (const [id, [cohort, group, social, r0, r1, rx0]] of Object.entries(EXPECTED_51)) {
    const card = cards.get(id);
    assert.ok(card && card.kind === 'creature', `missing creature card ${id}`);
    const row = activityMatrix[id];
    assert.equal(row.version, 1);
    assert.equal(row.familyId, id);
    assert.equal(row.cohort, cohort, `${id} cohort`);
    assert.equal(row.group, group, `${id} group`);
    assert.equal(row.social, social, `${id} social`);
    assert.ok(VALID_GROUPS.has(row.group));
    assert.ok(VALID_SOCIAL.has(row.social));
    assert.ok(Array.isArray(row.routines) && row.routines.length >= 2, `${id} routines`);
    assert.ok(Array.isArray(row.reactions) && row.reactions.length >= 1, `${id} reactions`);

    const sigRoutines = row.routines.filter((e) => e.signature);
    const sigReactions = row.reactions.filter((e) => e.signature);
    assert.equal(sigRoutines.length, 2, `${id} must have 2 signature routines`);
    assert.equal(sigReactions.length, 1, `${id} must have 1 signature reaction`);
    assert.equal(row.routines[0].signature, true);
    assert.equal(row.routines[1].signature, true);
    assert.equal(row.reactions[0].signature, true);
    assert.notEqual(row.routines[0].primitive, row.routines[1].primitive, `${id} signature routines must differ`);
    assert.equal(row.routines[0].primitive, r0, `${id} routine[0] primitive`);
    assert.equal(row.routines[1].primitive, r1, `${id} routine[1] primitive`);
    assert.equal(row.reactions[0].primitive, rx0, `${id} reaction[0] primitive`);

    if (cohort === 'legacy') {
      const def = LEGACY_BY_CARD.get(id);
      const profile = families.byCard[id];
      assert.ok(def && profile, `legacy profile ${id}`);
      assert.equal(row.speciesId, def.spec.speciesId, `${id} speciesId`);
      assert.equal(row.social, def.definition.social, `${id} legacy social`);
      assert.equal(row.archetype, def.definition.archetype, `${id} legacy archetype`);
      assert.equal(row.speciesId, profile.speciesId);
    } else {
      assert.equal(row.speciesId, id);
      const meta = readExpansionMeta(id);
      assert.equal(row.archetype, meta.base.arch, `${id} base archetype`);
      if (meta.elite) assert.equal(row.archetype, meta.elite.arch, `${id} elite archetype`);
      if (group === 'camp') expansionCamps += 1;
      else expansionWild += 1;
    }
  }
  assert.equal(expansionCamps, 5);
  assert.equal(expansionWild, 16);
});

test('covers all 86 unique activities and 370 (family, activity) pairs of legacy animationMap with exact schedules', () => {
  const uniqueActivities = new Set();
  let totalPairs = 0;

  for (const def of LEGACY_DEFS) {
    const id = def.key;
    const spec = def.spec;
    const row = activityMatrix[id];
    const allEntries = [...row.routines, ...row.reactions];

    for (const [act, clip] of Object.entries(spec.animationMap)) {
      uniqueActivities.add(act);
      totalPairs += 1;
      const matches = allEntries.filter((e) => e.activity === act);
      assert.ok(matches.length >= 1, `missing (${id}, ${act}) from legacy animationMap`);
      for (const m of matches) {
        assert.equal(m.legacyClip, clip, `(${id}, ${act}) legacyClip mismatch`);
      }
    }

    for (const e of allEntries) {
      if (e.legacyClip !== null) {
        assert.ok(Object.hasOwn(spec.animationMap, e.activity), `unexpected legacyClip on (${id}, ${e.activity})`);
        assert.equal(e.legacyClip, spec.animationMap[e.activity]);
      } else {
        assert.equal(Object.hasOwn(spec.animationMap, e.activity), false, `missing legacyClip on (${id}, ${e.activity})`);
      }
    }

    // Verify phaseSlots exact phase union and anchor coverage.
    const expectedPhases = new Map();
    const expectedAnchors = new Map();
    for (const [phase, [act, primary, fallback]] of Object.entries(spec.phaseSlots)) {
      (expectedPhases.get(act) ?? expectedPhases.set(act, new Set()).get(act)).add(phase);
      const aset = expectedAnchors.get(act) ?? expectedAnchors.set(act, new Set()).get(act);
      aset.add(primary);
      aset.add(fallback);
    }
    for (const [act, phases] of expectedPhases.entries()) {
      const scheduled = row.routines.filter((e) => e.activity === act && e.scheduled);
      assert.ok(scheduled.length >= 1, `${id}.${act} must be marked scheduled in routines`);
      const actualPhases = new Set(scheduled.flatMap((e) => e.trigger.phases ?? []));
      assert.deepEqual([...actualPhases].sort(), [...phases].sort(), `${id}.${act} phases`);
      const actualAnchors = new Set(scheduled.flatMap((e) => [e.anchor.primary, ...e.anchor.fallbacks].filter(Boolean)));
      for (const kind of expectedAnchors.get(act)) {
        assert.ok(actualAnchors.has(kind), `${id}.${act} missing scheduled anchor ${kind}`);
      }
    }

    // Verify watch slot coverage.
    const [watchAct, watchPrimary, watchFallback] = spec.watch;
    const watchEntries = row.routines.filter((e) => e.activity === watchAct && e.scheduled && e.trigger.kind === 'watch');
    assert.ok(watchEntries.length >= 1, `${id} missing watch entry for ${watchAct}`);
    const watchAnchors = new Set(watchEntries.flatMap((e) => [e.anchor.primary, ...e.anchor.fallbacks].filter(Boolean)));
    assert.ok(watchAnchors.has(watchPrimary), `${id} watch missing ${watchPrimary}`);
    assert.ok(watchAnchors.has(watchFallback), `${id} watch missing ${watchFallback}`);

    // Verify weatherOverrides coverage.
    for (const [wx, act] of Object.entries(spec.weatherOverrides)) {
      const covered = row.routines.some((e) => e.activity === act && e.scheduled && (e.trigger.weather ?? []).includes(wx));
      assert.ok(covered, `${id} weather override ${wx} -> ${act} not covered in scheduled routines`);
    }
  }

  assert.equal(uniqueActivities.size, 86);
  assert.equal(totalPairs, 370);
});

test('validates vocabulary, clips, closed token sets, uniqueness, and non-looping fallbacks across all 51 families', () => {
  const usedPrimitives = new Set();

  for (const [id, row] of Object.entries(activityMatrix)) {
    const legacySpec = LEGACY_BY_CARD.get(id)?.spec ?? null;
    const expMeta = legacySpec ? null : readExpansionMeta(id);
    const available = legacySpec ? new Set(legacySpec.availableActions) : expMeta.common;
    const unionAvail = legacySpec ? available : expMeta.union;

    const seenR = new Set();
    const seenRx = new Set();

    for (const [section, list, seen] of [['routines', row.routines, seenR], ['reactions', row.reactions, seenRx]]) {
      for (const item of list) {
        const tag = `${id}.${section}[${item.activity}]`;
        const disc = entryDiscriminator(item);
        assert.equal(seen.has(disc), false, `duplicate entry key ${disc} in ${id}.${section}`);
        seen.add(disc);

        assert.ok(Object.hasOwn(actionNames, item.baseClip), `${tag} invalid baseClip ${item.baseClip}`);
        if (item.mode === 'base_only') {
          assert.equal(item.primitive, null, `${tag} base_only must have null primitive`);
          assert.notEqual(item.baseClip, 'idle', `${tag} must not use base_only idle as filler`);
        } else if (item.mode === 'conditional') {
          assert.ok(CONDITIONAL_6.has(item.primitive), `${tag} invalid conditional ${item.primitive}`);
        } else if (item.mode === 'overlay') {
          assert.ok(PRIMITIVES_43.has(item.primitive), `${tag} invalid primitive ${item.primitive}`);
          usedPrimitives.add(item.primitive);
        } else {
          assert.fail(`${tag} invalid mode ${item.mode}`);
        }

        if (item.variant !== null) {
          assert.ok(Object.hasOwn(variantNames, item.variant), `${tag} invalid variant ${item.variant}`);
        }

        // Trigger validation
        assert.ok(VALID_TRIGGER_KINDS.has(item.trigger.kind), `${tag} invalid trigger kind ${item.trigger.kind}`);
        if (item.trigger.phases) {
          assert.ok(item.trigger.phases.length > 0, `${tag} empty phases`);
          for (const ph of item.trigger.phases) assert.ok(VALID_PHASES.has(ph), `${tag} invalid phase ${ph}`);
        }
        if (item.trigger.conditional === true) {
          assert.ok(typeof item.trigger.proxy === 'string' && item.trigger.proxy.length > 0, `${tag} conditional trigger needs proxy`);
        }

        // Requires closed set, sorted and unique
        assert.ok(Array.isArray(item.requires));
        assert.deepEqual(item.requires, [...new Set(item.requires)].sort(), `${tag} requires must be sorted/unique`);
        for (const req of item.requires) assert.ok(ALLOWED_REQUIRES.has(req), `${tag} unknown requires token ${req}`);

        // Fallback & alternatives validation
        const f = item.fallback;
        assert.ok(Object.hasOwn(actionNames, f.baseClip), `${tag} invalid fallback baseClip ${f.baseClip}`);
        assert.ok(typeof f.reason === 'string' && f.reason.length > 0, `${tag} missing fallback reason`);
        if (f.primitive !== null) {
          assert.ok(PRIMITIVES_43.has(f.primitive) || CONDITIONAL_6.has(f.primitive), `${tag} invalid fallback primitive ${f.primitive}`);
          assert.notEqual(f.primitive, item.primitive, `${tag} fallback primitive must not self-loop`);
        }
        for (const a of f.alternatives) {
          assert.ok(typeof a.when === 'string' && a.when.length > 0);
          assert.ok(Object.hasOwn(actionNames, a.baseClip), `${tag} invalid alt baseClip ${a.baseClip}`);
          if (a.primitive !== null) {
            assert.ok(PRIMITIVES_43.has(a.primitive) || CONDITIONAL_6.has(a.primitive));
          }
          assert.ok(available.has(a.baseClip), `${tag} alt baseClip ${a.baseClip} unavailable`);
        }

        // Playable clip checks against actual species/model declarations
        const hasCommonAlt = f.alternatives.some((a) => available.has(a.baseClip));
        if (legacySpec) {
          assert.ok(available.has(item.baseClip), `${tag} baseClip ${item.baseClip} not in ${id}.availableActions`);
          assert.ok(available.has(f.baseClip), `${tag} fallback.baseClip ${f.baseClip} not in ${id}.availableActions`);
          assert.ok(available.has(item.exit.to), `${tag} exit.to ${item.exit.to} not in ${id}.availableActions`);
        } else {
          assert.ok(unionAvail.has(item.baseClip), `${tag} baseClip ${item.baseClip} absent from both expansion tiers`);
          assert.ok(available.has(item.baseClip) || hasCommonAlt, `${tag} baseClip ${item.baseClip} not in common expansion actions and lacks common alt`);
          assert.ok(available.has(f.baseClip) || (unionAvail.has(f.baseClip) && hasCommonAlt), `${tag} fallback.baseClip ${f.baseClip} lacks common fallback alt`);
          assert.ok(available.has(item.exit.to), `${tag} exit.to ${item.exit.to} not in common expansion actions`);
        }

        // Exit validation
        assert.ok(Object.hasOwn(actionNames, item.exit.to), `${tag} invalid exit.to ${item.exit.to}`);
        assert.equal(typeof item.exit.resetPose, 'boolean');
        assert.ok(item.exit.on.includes('interrupted') && item.exit.on.includes('despawn'), `${tag} exit must include interrupted/despawn`);
        assert.deepEqual(item.exit.on, [...new Set(item.exit.on)].sort(), `${tag} exit.on must be sorted/unique`);
        for (const ev of item.exit.on) assert.ok(ALLOWED_EXITS.has(ev), `${tag} unknown exit token ${ev}`);
      }
    }
  }

  assert.deepEqual([...usedPrimitives].sort(), [...PRIMITIVES_43].sort(), 'all 43 §5.1 primitives must be used');
});

test('enforces anatomical, capability, and domain invariants', () => {
  // dragonkin must never infer wings from horns
  for (const e of [...activityMatrix.dragonkin.routines, ...activityMatrix.dragonkin.reactions]) {
    assert.equal(e.requires.includes('wing_chain'), false, `dragonkin.${e.activity} must not require wing_chain`);
  }

  // fire_elemental and ice_elemental must not assume sleep
  for (const id of ['fire_elemental', 'ice_elemental']) {
    for (const e of [...activityMatrix[id].routines, ...activityMatrix[id].reactions]) {
      assert.notEqual(e.baseClip, 'sleep', `${id}.${e.activity} must not use sleep`);
      assert.notEqual(e.fallback.baseClip, 'sleep');
      assert.notEqual(e.exit.to, 'sleep');
    }
  }

  // man_eating_plant is root-fixed
  for (const e of [...activityMatrix.man_eating_plant.routines, ...activityMatrix.man_eating_plant.reactions]) {
    assert.ok(e.requires.includes('root_anchor'), `man_eating_plant.${e.activity} must require root_anchor`);
    assert.ok(!['walk', 'run'].includes(e.baseClip), `man_eating_plant.${e.activity} must not locomote`);
  }

  // frog land jump -> hop with settle fallback and entered_water exit
  const frogJump = activityMatrix.frog.reactions.find((e) => e.activity === 'jump');
  assert.ok(frogJump);
  assert.equal(frogJump.legacyClip, 'swim');
  assert.equal(frogJump.baseClip, 'idle');
  assert.equal(frogJump.primitive, 'hop');
  assert.equal(frogJump.fallback.primitive, 'settle');
  assert.ok(frogJump.exit.on.includes('entered_water'));

  // brook_fish veer overlays turn on swim
  const fishVeer = activityMatrix.brook_fish.reactions.find((e) => e.activity === 'veer');
  assert.equal(fishVeer.baseClip, 'swim');
  assert.equal(fishVeer.primitive, 'turn');

  // conditional actions
  assert.equal(activityMatrix.horse.routines[1].mode, 'conditional');
  assert.equal(activityMatrix.harpy.routines[1].mode, 'conditional');

  // goblin chat does not roar
  const goblinSpeaker = activityMatrix.goblin.routines.find((e) => e.activity === 'chat' && e.trigger.role === 'speaker');
  const goblinListener = activityMatrix.goblin.routines.find((e) => e.activity === 'chat' && e.trigger.role === 'listener');
  assert.equal(goblinSpeaker.baseClip, 'idle');
  assert.equal(goblinSpeaker.primitive, 'speak');
  assert.equal(goblinListener.baseClip, 'idle');
  assert.equal(goblinListener.primitive, 'nod');

  // bow_draw fallback never substitutes basic attack
  for (const row of Object.values(activityMatrix)) {
    const bow = row.reactions.find((e) => e.activity === 'bow_draw');
    if (bow) {
      assert.equal(bow.primitive, 'draw_bow');
      assert.notEqual(bow.fallback.baseClip, 'attack', `${row.familyId} bow_draw fallback must not attack`);
    }
  }

  // families without parley/signal capability omit active parley/horn
  for (const id of ['skeleton', 'zombie', 'ogre']) {
    assert.equal(activityMatrix[id].reactions.some((e) => e.activity === 'parley' || e.activity === 'parley_tell'), false);
  }
  for (const id of ['zombie', 'ogre']) {
    assert.equal(activityMatrix[id].reactions.some((e) => e.activity === 'horn' || e.activity === 'dispatch'), false);
  }

  // harpy flight fallback has an explicit common idle alternative while fam_harpy_base lacks fly_flap
  assert.equal(activityMatrix.harpy.routines[0].fallback.baseClip, 'fly_flap');
  assert.ok(activityMatrix.harpy.routines[0].fallback.alternatives.some((a) => a.baseClip === 'idle'));
});

test('reference exemplar: same sound stimulus diverges across deer, wolf, and camp guards with distinct fallbacks', () => {
  const soundOf = (id) => activityMatrix[id].reactions.find((e) => e.trigger.kind === 'stimulus' && e.trigger.stimulus === 'sound');
  const deerSound = soundOf('deer');
  const wolfSound = soundOf('wolf');
  const goblinSound = soundOf('goblin');
  const skeletonSound = soundOf('skeleton');
  const zombieSound = soundOf('zombie');

  assert.equal(deerSound.primitive, 'listen');
  assert.equal(deerSound.fallback.primitive, 'look');
  assert.ok(deerSound.fallback.alternatives.some((a) => a.when === 'source_lost' && a.primitive === 'scan'));

  assert.equal(wolfSound.primitive, 'sniff');
  assert.equal(wolfSound.fallback.primitive, 'scan');
  assert.equal(wolfSound.fallback.reason, 'trail_lost');

  assert.equal(goblinSound.primitive, 'glance');
  assert.equal(goblinSound.fallback.primitive, 'scan');

  assert.equal(skeletonSound.primitive, 'signal');
  assert.equal(skeletonSound.fallback.primitive, 'look');

  assert.equal(zombieSound.primitive, 'turn');
  assert.equal(zombieSound.fallback.primitive, null);
  assert.equal(zombieSound.fallback.baseClip, 'idle');

  // Same activity name across families yields distinct primitives
  const findAct = (id, act) => [...activityMatrix[id].routines, ...activityMatrix[id].reactions].find((e) => e.activity === act);
  assert.notEqual(findAct('bear', 'scratch').primitive, findAct('chicken', 'scratch').primitive);
  assert.notEqual(findAct('deer', 'guard').primitive, findAct('skeleton', 'guard').primitive);
  assert.notEqual(findAct('man_eating_plant', 'rest').primitive, findAct('sparrow', 'rest').primitive);
  for (const [id, row] of Object.entries(activityMatrix)) {
    const sounds = row.reactions.filter((e) => e.trigger.kind === 'stimulus' && e.trigger.stimulus === 'sound');
    assert.equal(sounds.length, 1, `${id} must have exactly one sound reaction`);
    const edges = new Map();
    for (const e of [...row.routines, ...row.reactions]) {
      if (e.primitive && e.fallback.primitive) {
        (edges.get(e.primitive) ?? edges.set(e.primitive, new Set()).get(e.primitive)).add(e.fallback.primitive);
      }
    }
    const color = new Map();
    const visit = (u, stack) => {
      color.set(u, 1);
      for (const v of edges.get(u) ?? []) {
        assert.notEqual(color.get(v), 1, `${id} fallback cycle: ${[...stack.slice(stack.indexOf(v)), v].join(' -> ')}`);
        if (!color.get(v)) visit(v, [...stack, v]);
      }
      color.set(u, 2);
    };
    for (const u of edges.keys()) if (!color.get(u)) visit(u, [u]);
  }
});

test('rejects unknown card IDs, behavior species IDs, filenames, and prototype keys via Object.hasOwn', () => {
  for (const bad of ['nonexistent_beast', 'goblin_scavenger', 'lizardfolk_stalker', 'mossback_bear', 'mire_slime', 'fam_goblin_base', 'toString', '__proto__', 'constructor', 'version', '']) {
    assert.equal(Object.hasOwn(activityMatrix, bad), false, `should not own ${bad}`);
  }
});
