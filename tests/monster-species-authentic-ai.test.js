import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  SPECIES_AUTHENTIC_CLIPS,
  actionNames,
  allActionNames,
} from '../src/core/creature_motion/CreatureActions.js';
import {
  SPECIES,
  SPECIES_AI_DOCTRINES,
  evaluateSpeciesBehavior,
  getSpeciesDoctrine,
  resolveSpeciesClip,
  validateSpecies,
} from '../src/ai/ecology/SpeciesEcology.js';
import { hostileDefinitions } from '../src/ai/ecology/families/HostileFamilies.js';
import { wildDefinitions } from '../src/ai/ecology/families/WildFamilies.js';
import * as expansionMod from '../src/ai/ecology/families/ExpansionFamilies.js';
import { expansionDefinitions } from '../src/ai/ecology/families/ExpansionFamilies.js';
import * as activityMatrixMod from '../src/ai/ecology/families/ActivityMatrix.js';
import * as moveRepertoireMod from '../src/ai/ecology/MoveRepertoire.js';
import { MOVE_MATRIX, listLegalMoves, selectMove } from '../src/ai/ecology/MoveRepertoire.js';
import * as tacticsMod from '../src/ai/ecology/MonsterTactics.js';
import { assignRoles, decideMonster } from '../src/ai/ecology/MonsterTactics.js';
import * as campSimMod from '../src/ai/ecology/CampSimulation.js';
import { CampSimulation } from '../src/ai/ecology/CampSimulation.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { rollCamp } from '../src/ai/ecology/VariantSpawner.js';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const readText = rel => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');

const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const STATIC_GDEXT_TYPE_RE =
  /(?::\s*|->\s*|as\s+)(Seed(?:Runtime|WorldGen|Save|QuestRuntime|FluidExchange|TerrainEdits|Settlement|NpcAgent|SubsystemHub|Combat|CharacterMotion)Node)\b/;

const EXPECTED_DOCTRINE_SPECIES = Object.freeze([
  'wolf',
  'bear',
  'wild_boar',
  'slime',
  'cave_spider',
  'giant_bat',
  'lizardfolk',
  'zombie',
  'ghoul',
  'ogre',
  'troll',
  'bandit',
  'giant_rat',
  'goatman',
  'werewolf',
]);

const LOCKED_EXPANSION_STATIC_IDLES = Object.freeze([
  'fire_elemental.brace',
  'ghost.avoid_light',
  'griffin.threat_display',
  'ice_elemental.avoid_heat',
  'treant.listen',
]);

const ALL_CLIPS = Object.freeze(Object.keys(allActionNames));
const pos = (x = 0, z = 0, y = 0) => ({ x, y, z });

function makeActor(speciesId, overrides = {}) {
  return {
    actorId: `${speciesId}_1`,
    speciesId,
    pos: pos(0, 0),
    alive: true,
    hpRatio: 1,
    int: 6,
    role: 'DPS',
    parts: ['arm_l', 'arm_r', 'jaw', 'claw', 'leg', 'tail', 'wing', 'throat', 'core'],
    brokenParts: [],
    equippedIds: [],
    availableActions: [...ALL_CLIPS],
    ...overrides,
  };
}

function makeTarget(x = 6, overrides = {}) {
  return {
    actorId: 'hero',
    pos: pos(x, 0),
    alive: true,
    hpRatio: 1,
    ...overrides,
  };
}

function makeFrame(phase = 'noon', tick = 10) {
  return {
    tick,
    simMs: tick * 50,
    dtMs: 50,
    revision: 1,
    date: { day: 1, phase },
    weather: 'clear',
  };
}

test('1. Zero lazy idle fallbacks across HostileFamilies, WildFamilies, and ExpansionFamilies', () => {
  // Export budgets remain strictly unchanged.
  assert.deepEqual(Object.keys(expansionMod).sort(), ['buildExpansionFamilies', 'expansionDefinitions']);
  assert.deepEqual(Object.keys(activityMatrixMod), ['activityMatrix']);
  assert.deepEqual(Object.keys(moveRepertoireMod).sort(), ['MOVE_MATRIX', 'catalogLoadout', 'listLegalMoves', 'selectMove']);
  assert.deepEqual(Object.keys(tacticsMod).sort(), ['assignRoles', 'buildFoodCandidates', 'decideMonster', 'resolveMonsterSelf']);
  assert.deepEqual(Object.keys(campSimMod).sort(), ['CampSimulation']);

  // HostileFamilies candidate specs (orc, kobold, zombie, ogre) -> 0 idle fallbacks.
  const hostileCandidateIdles = [];
  for (const row of hostileDefinitions) {
    assert.deepEqual(validateSpecies(row.spec), [], `${row.key} validateSpecies`);
    if (Object.hasOwn(SPECIES, row.spec.speciesId)) continue;
    for (const [act, clip] of Object.entries(row.spec.animationMap)) {
      assert.ok(Object.hasOwn(actionNames, clip), `HostileFamilies ${row.key}.${act} invalid clip ${clip}`);
      if (clip === 'idle') hostileCandidateIdles.push(`${row.key}.${act}`);
    }
  }
  assert.deepEqual(hostileCandidateIdles, [], 'HostileFamilies must have 0 lazy idle fallbacks');

  // WildFamilies routine specs (11 wild families) -> 0 idle fallbacks.
  const wildRoutineIdles = [];
  for (const row of wildDefinitions) {
    assert.deepEqual(validateSpecies(row.spec), [], `${row.key} validateSpecies`);
    if (Object.hasOwn(SPECIES, row.spec.speciesId)) continue;
    for (const [act, clip] of Object.entries(row.spec.animationMap)) {
      assert.ok(Object.hasOwn(actionNames, clip), `WildFamilies ${row.key}.${act} invalid clip ${clip}`);
      if (clip === 'idle') wildRoutineIdles.push(`${row.key}.${act}`);
    }
  }
  assert.deepEqual(wildRoutineIdles, [], 'WildFamilies must have 0 lazy idle fallbacks');

  // ExpansionFamilies (21 families) -> only the 5 test-asserted static reactions remain idle in animationMap,
  // and each of those 5 has a non-idle clip in speciesClipMap.
  const expIdles = [];
  for (const row of expansionDefinitions) {
    assert.deepEqual(validateSpecies(row.spec), [], `${row.key} validateSpecies`);
    for (const [act, clip] of Object.entries(row.spec.animationMap)) {
      assert.ok(Object.hasOwn(actionNames, clip), `ExpansionFamilies ${row.key}.${act} invalid clip ${clip}`);
      if (clip === 'idle') {
        expIdles.push(`${row.key}.${act}`);
        const resolved = resolveSpeciesClip(row.spec, act);
        assert.notEqual(resolved, 'idle', `${row.key}.${act} must resolve non-idle in speciesClipMap`);
        assert.ok(Object.hasOwn(allActionNames, resolved));
      }
    }
  }
  assert.deepEqual(expIdles.sort(), [...LOCKED_EXPANSION_STATIC_IDLES].sort());
});

test('2. All 15 species AI doctrines are deeply frozen, alias-resolved, and use 100% registered clips', () => {
  assert.equal(Object.isFrozen(SPECIES_AI_DOCTRINES), true);
  assert.deepEqual(Object.keys(SPECIES_AI_DOCTRINES).sort(), [...EXPECTED_DOCTRINE_SPECIES].sort());

  const usedSpeciesClips = new Set();
  for (const id of EXPECTED_DOCTRINE_SPECIES) {
    const doc = SPECIES_AI_DOCTRINES[id];
    assert.equal(Object.isFrozen(doc), true);
    assert.equal(getSpeciesDoctrine(id), doc);
    assert.ok(doc.signatureClips.length >= 3, `${id} needs >= 3 signatureClips`);
    for (const clip of doc.signatureClips) {
      assert.ok(Object.hasOwn(allActionNames, clip), `${id} unregistered signatureClip ${clip}`);
      assert.notEqual(clip, 'idle');
      if (Object.hasOwn(SPECIES_AUTHENTIC_CLIPS, clip)) usedSpeciesClips.add(clip);
    }
    for (const [act, clip] of Object.entries(doc.activityClips)) {
      assert.ok(Object.hasOwn(allActionNames, clip), `${id}.${act} unregistered clip ${clip}`);
      assert.notEqual(clip, 'idle', `${id}.${act} must not use idle`);
      if (Object.hasOwn(SPECIES_AUTHENTIC_CLIPS, clip)) usedSpeciesClips.add(clip);
    }
  }

  // All 17 W8-3 species-authentic clips are wired into the 15 species AI doctrines.
  assert.deepEqual(
    [...usedSpeciesClips].sort(),
    Object.keys(SPECIES_AUTHENTIC_CLIPS).sort(),
    'All 17 W8-3 SPECIES_AUTHENTIC_CLIPS must be wired into species AI doctrines'
  );

  // Alias lookups
  assert.equal(getSpeciesDoctrine('mossback_bear')?.speciesId, 'bear');
  assert.equal(getSpeciesDoctrine('mire_slime')?.speciesId, 'slime');
  assert.equal(getSpeciesDoctrine('lizardfolk_stalker')?.speciesId, 'lizardfolk');
  assert.equal(getSpeciesDoctrine('cfam_giant_rat_elite')?.speciesId, 'giant_rat');
  assert.equal(getSpeciesDoctrine(SPECIES.mossback_bear)?.speciesId, 'bear');
});

test('3. Wolf, Bear, Wild Boar, and Slime species doctrines behave deterministically in MonsterTactics', () => {
  // --- WOLF ---
  const wolf = makeActor('wolf');
  const wolfRally = decideMonster(wolf, {
    frame: makeFrame('dusk'),
    target: makeTarget(10),
    packCount: 3,
    packRallied: false,
  });
  assert.equal(wolfRally.behaviorId, 'wolf_pack_howl_rally');
  assert.equal(wolfRally.habit, 'pack_howl');
  assert.equal(wolfRally.rallyAllies, true);

  const wolfFlank = decideMonster(wolf, {
    frame: makeFrame('dusk'),
    target: makeTarget(7),
    packCount: 3,
    packRallied: true,
    positions: { flank: pos(5, 4) },
  });
  assert.equal(wolfFlank.behaviorId, 'wolf_encircle_flank');
  assert.equal(wolfFlank.clip, 'wolf_snarl_stalk');

  const wolfScent = decideMonster(wolf, {
    frame: makeFrame('dawn'),
    scentTrail: pos(8, -2),
  });
  assert.equal(wolfScent.behaviorId, 'wolf_scent_track');
  assert.equal(wolfScent.clip, 'wolf_snarl_stalk');

  const wolfRetreat = decideMonster(makeActor('wolf', { hpRatio: 0.30 }), {
    frame: makeFrame('dusk'),
    target: makeTarget(6),
    alphaAlive: false,
    packCount: 2,
    escape: pos(-12, 0),
  });
  assert.equal(wolfRetreat.behaviorId, 'wolf_alpha_fall_retreat');
  assert.equal(wolfRetreat.clip, 'run');

  // --- BEAR ---
  const bear = makeActor('bear');
  const bearWarn = decideMonster(bear, {
    frame: makeFrame('morning'),
    target: makeTarget(9),
    hasWarned: false,
  });
  assert.equal(bearWarn.behaviorId, 'bear_territorial_rear_roar');
  assert.equal(bearWarn.clip, 'bear_rear_roar');
  assert.equal(bearWarn.rallyAllies, false);

  const bearForage = decideMonster(bear, {
    frame: makeFrame('dusk'),
    berryNear: true,
  });
  assert.equal(bearForage.behaviorId, 'bear_river_berry_forage');
  assert.equal(bearForage.clip, 'graze');

  // --- WILD BOAR ---
  const boar = makeActor('wild_boar');
  const boarWallow = decideMonster(boar, { frame: makeFrame('afternoon'), mudNear: true });
  assert.equal(boarWallow.behaviorId, 'boar_mud_wallow');
  assert.equal(boarWallow.clip, 'boar_mud_wallow');

  const boarRoot = decideMonster(boar, { frame: makeFrame('dusk'), soilNear: true });
  assert.equal(boarRoot.behaviorId, 'boar_snout_root_soil');
  assert.equal(boarRoot.habit, 'snout_root_soil');

  const boarCharge = decideMonster(boar, {
    frame: makeFrame('dusk'),
    target: makeTarget(5),
    pigletsNear: true,
  });
  assert.equal(boarCharge.behaviorId, 'boar_tusk_charge');
  assert.equal(boarCharge.clip, 'attack_charge');
  assert.equal(boarCharge.knockback, true);

  // --- SLIME ---
  const slimeSplit = decideMonster(makeActor('slime', { hpRatio: 0.35 }), {
    frame: makeFrame('noon'),
    target: makeTarget(4),
  });
  assert.equal(slimeSplit.behaviorId, 'slime_split_pulse');
  assert.equal(slimeSplit.clip, 'slime_split_pulse');
  assert.equal(slimeSplit.triggersSplit, true);

  const slimeSalt = decideMonster(makeActor('slime'), {
    frame: makeFrame('noon'),
    saltNear: true,
    escape: pos(-6, 0),
  });
  assert.equal(slimeSalt.behaviorId, 'slime_fire_salt_retreat');
  assert.equal(slimeSalt.aversionRetreat, true);

  const slimeAbsorb = decideMonster(makeActor('slime'), {
    frame: makeFrame('noon'),
    scavengeItem: { id: 'apple', pos: pos(2, 0) },
  });
  assert.equal(slimeAbsorb.behaviorId, 'slime_scavenge_absorb');
  assert.equal(slimeAbsorb.clip, 'slime_absorb');

  const slimeAmbush = decideMonster(makeActor('slime'), {
    frame: makeFrame('noon'),
    target: makeTarget(3),
    inPuddle: true,
  });
  assert.equal(slimeAmbush.behaviorId, 'slime_puddle_ambush');
  assert.equal(slimeAmbush.clip, 'slime_absorb');
});

test('4. Cave Spider, Giant Bat, Lizardfolk, and Undead (Zombie & Ghoul) doctrines behave deterministically', () => {
  // --- CAVE SPIDER ---
  const spider = makeActor('cave_spider');
  const spiderWeave = decideMonster(spider, { frame: makeFrame('night') });
  assert.equal(spiderWeave.behaviorId, 'spider_web_weave');
  assert.equal(spiderWeave.habit, 'web_weave');

  const spiderDrop = decideMonster(spider, {
    frame: makeFrame('night'),
    target: makeTarget(5),
    onCeiling: true,
  });
  assert.equal(spiderDrop.behaviorId, 'spider_web_drop');
  assert.equal(spiderDrop.clip, 'spider_web_drop');

  const spiderRear = decideMonster(spider, {
    frame: makeFrame('night'),
    target: makeTarget(4),
    hasWarned: false,
  });
  assert.equal(spiderRear.behaviorId, 'spider_threat_rear');
  assert.equal(spiderRear.clip, 'spider_threat_rear');

  const spiderTorch = decideMonster(spider, {
    frame: makeFrame('night'),
    target: makeTarget(3),
    torchNear: true,
    escape: pos(-8, 0),
  });
  assert.equal(spiderTorch.behaviorId, 'spider_fire_retreat');
  assert.equal(spiderTorch.aversionRetreat, true);

  // --- GIANT BAT ---
  const bat = makeActor('giant_bat');
  const batRoost = decideMonster(bat, { frame: makeFrame('noon') });
  assert.equal(batRoost.behaviorId, 'bat_roost_fold');
  assert.equal(batRoost.habit, 'roost_fold');

  const batScreech = decideMonster(bat, {
    frame: makeFrame('night'),
    target: makeTarget(8),
    targetDisoriented: false,
  });
  assert.equal(batScreech.behaviorId, 'bat_echo_screech');
  assert.equal(batScreech.clip, 'bat_echo_screech');
  assert.equal(batScreech.disorient, true);

  const batSwoop = decideMonster(bat, {
    frame: makeFrame('night'),
    target: makeTarget(5),
    targetDisoriented: true,
  });
  assert.equal(batSwoop.behaviorId, 'bat_swoop_dive');
  assert.equal(batSwoop.clip, 'bat_swoop_dive');

  const batFlash = decideMonster(bat, {
    frame: makeFrame('night'),
    target: makeTarget(5),
    brightFlash: true,
    escape: pos(-10, 0),
  });
  assert.equal(batFlash.behaviorId, 'bat_flash_scatter');
  assert.equal(batFlash.aversionRetreat, true);

  // --- LIZARDFOLK ---
  const lizard = makeActor('lizardfolk');
  const lizardBask = decideMonster(lizard, { frame: makeFrame('noon'), flatRockNear: true });
  assert.equal(lizardBask.behaviorId, 'lizard_sun_bask_flat');
  assert.equal(lizardBask.habit, 'sun_bask_flat');

  const lizardSwim = decideMonster(lizard, {
    frame: makeFrame('dusk'),
    target: makeTarget(6),
    inMarsh: true,
  });
  assert.equal(lizardSwim.behaviorId, 'lizard_swim_ambush');
  assert.equal(lizardSwim.clip, 'lizard_swim_ambush');

  const lizardTail = decideMonster(lizard, {
    frame: makeFrame('dusk'),
    target: makeTarget(2),
  });
  assert.equal(lizardTail.behaviorId, 'lizard_tail_lash_disengage');
  assert.equal(lizardTail.clip, 'attack_tail_sweep');
  assert.equal(lizardTail.habit, 'tail_lash');

  // --- ZOMBIE & GHOUL ---
  for (const sp of ['zombie', 'ghoul']) {
    const doc = getSpeciesDoctrine(sp);
    assert.equal(doc.fearless, true);
    assert.equal(doc.needsFood, false);
    assert.equal(doc.needsSleep, false);

    const lunge = decideMonster(makeActor(sp, { hpRatio: 0.1 }), {
      frame: makeFrame('night'),
      target: makeTarget(3),
      morale: 0,
      casualtyRatio: 0.9,
      escape: pos(-10, 0),
    });
    assert.equal(lunge.behaviorId, 'undead_shamble_lunge');
    assert.equal(lunge.clip, 'shamble_lunge');
    assert.equal(lunge.moraleBreakImmune, true);

    const feast = decideMonster(makeActor(sp), {
      frame: makeFrame('night'),
      fallenActorPos: pos(4, 1),
    });
    assert.equal(feast.behaviorId, 'undead_corpse_feast');
    assert.equal(feast.clip, 'corpse_feast');
  }
});

test('5. Ogre, Troll (fire-blocked regen), Bandit, Giant Rat, Goatman, and Werewolf doctrines', () => {
  // --- OGRE & TROLL ---
  const ogreBoulder = decideMonster(makeActor('ogre'), {
    frame: makeFrame('dusk'),
    target: makeTarget(9),
  });
  assert.equal(ogreBoulder.behaviorId, 'brute_boulder_heave');
  assert.equal(ogreBoulder.clip, 'boulder_heave');

  const trollRegen = decideMonster(makeActor('troll', { hpRatio: 0.30 }), {
    frame: makeFrame('night'),
    target: makeTarget(8),
  });
  assert.equal(trollRegen.behaviorId, 'troll_regen_crouch');
  assert.equal(trollRegen.clip, 'troll_regen_crouch');
  assert.equal(trollRegen.triggersRegen, true);
  assert.equal(trollRegen.regenBlockedByFire, false);

  const trollFireBlocked = decideMonster(makeActor('troll', { hpRatio: 0.30 }), {
    frame: makeFrame('night'),
    target: makeTarget(8),
    secSinceFireHit: 2.5,
  });
  assert.equal(trollFireBlocked.behaviorId, 'brute_boulder_heave');
  assert.equal(trollFireBlocked.triggersRegen, false);
  assert.equal(trollFireBlocked.regenBlockedByFire, true);

  // --- BANDIT ---
  const banditWhistle = decideMonster(makeActor('bandit'), {
    frame: makeFrame('morning'),
    target: makeTarget(14),
    isLookout: true,
    campAlarmed: false,
  });
  assert.equal(banditWhistle.behaviorId, 'bandit_whistle_signal');
  assert.equal(banditWhistle.clip, 'bandit_whistle_signal');
  assert.equal(banditWhistle.rallyAllies, true);

  const banditRansom = decideMonster(makeActor('bandit'), {
    frame: makeFrame('morning'),
    target: makeTarget(7),
    packCount: 3,
    enemyCount: 1,
    roadblockParley: true,
  });
  assert.equal(banditRansom.behaviorId, 'bandit_parley_ransom');
  assert.equal(banditRansom.parleyRansom, true);

  const banditLootRetreat = decideMonster(makeActor('bandit'), {
    frame: makeFrame('morning'),
    target: makeTarget(7),
    packCount: 2,
    enemyCount: 4,
    hasLoot: true,
    escape: pos(-14, 0),
  });
  assert.equal(banditLootRetreat.behaviorId, 'bandit_loot_steal_retreat');
  assert.equal(banditLootRetreat.clip, 'run');

  // --- GIANT RAT ---
  const ratRaid = decideMonster(makeActor('giant_rat'), {
    frame: makeFrame('night'),
    foodNear: { pos: pos(4, 2) },
  });
  assert.equal(ratRaid.behaviorId, 'rat_burrow_scurry_raid');
  assert.equal(ratRaid.clip, 'rat_burrow_scurry');

  const ratSwarm = decideMonster(makeActor('giant_rat'), {
    frame: makeFrame('night'),
    target: makeTarget(3),
    packCount: 4,
  });
  assert.equal(ratSwarm.behaviorId, 'rat_pack_swarm_attack');
  assert.equal(ratSwarm.swarmCourage, true);

  const ratIsolated = decideMonster(makeActor('giant_rat'), {
    frame: makeFrame('night'),
    target: makeTarget(3),
    packCount: 1,
    escape: pos(-8, 0),
  });
  assert.equal(ratIsolated.behaviorId, 'rat_isolated_panic_scatter');
  assert.equal(ratIsolated.clip, 'rat_burrow_scurry');
  assert.equal(ratIsolated.aversionRetreat, true);

  // --- GOATMAN ---
  const goatmanRam = decideMonster(makeActor('goatman'), {
    frame: makeFrame('dusk'),
    target: makeTarget(6),
    hasHighGround: true,
  });
  assert.equal(goatmanRam.behaviorId, 'goatman_cliff_ram_butt');
  assert.equal(goatmanRam.clip, 'goatman_ram_butt');
  assert.equal(goatmanRam.knockback, true);

  const goatmanHorn = decideMonster(makeActor('goatman'), {
    frame: makeFrame('dusk'),
    target: makeTarget(12),
    ramSpent: true,
    packCount: 3,
    hornRallied: false,
  });
  assert.equal(goatmanHorn.behaviorId, 'goatman_herd_horn_rally');
  assert.equal(goatmanHorn.rallyAllies, true);

  // --- WEREWOLF ---
  const wwHowl = decideMonster(makeActor('werewolf'), {
    frame: makeFrame('midnight'),
    isMoonlight: true,
    target: makeTarget(10),
    frenzyHowled: false,
  });
  assert.equal(wwHowl.behaviorId, 'werewolf_lunar_howl_frenzy');
  assert.equal(wwHowl.frenzy, true);
  assert.equal(wwHowl.rallyAllies, true);

  const wwPounce = decideMonster(makeActor('werewolf'), {
    frame: makeFrame('night'),
    target: makeTarget(5),
    frenzyHowled: true,
  });
  assert.equal(wwPounce.behaviorId, 'werewolf_bleed_pounce');
  assert.equal(wwPounce.frenzy, true);
  assert.equal(wwPounce.bleed, true);
  assert.equal(wwPounce.clip, 'attack_pounce');

  const wwDaylight = decideMonster(makeActor('werewolf'), {
    frame: makeFrame('noon'),
    isNight: false,
    isMoonlight: false,
    target: makeTarget(10),
  });
  assert.equal(wwDaylight.behaviorId, 'werewolf_daylight_cautious_stalk');
  assert.equal(wwDaylight.clip, 'wolf_snarl_stalk');
  assert.equal(wwDaylight.frenzy, false);
  assert.equal(wwDaylight.cautious, true);

  // Graceful fallback to 31-key base clip when actor only lists legacy 31-key availableActions.
  const legacyOnlyTroll = makeActor('troll', {
    hpRatio: 0.30,
    availableActions: ['idle', 'walk', 'run', 'sleep', 'attack_stomp', 'roar'],
  });
  const fbRegen = decideMonster(legacyOnlyTroll, { frame: makeFrame('night'), target: makeTarget(8) });
  assert.equal(fbRegen.behaviorId, 'troll_regen_crouch');
  assert.equal(fbRegen.clip, 'sleep');
});

test('6. MoveRepertoire, assignRoles, and CampSimulation integrate species doctrines cleanly', () => {
  // assignRoles respects species doctrine preferred roles when no explicit role overrides.
  const roles = assignRoles([
    makeActor('ogre', { actorId: 'a_ogre', role: 'DPS' }),
    makeActor('wolf', { actorId: 'b_wolf', role: 'DPS' }),
    makeActor('bandit', { actorId: 'c_bandit', role: 'DPS' }),
    makeActor('slime', { actorId: 'd_slime', role: 'DPS' }),
  ]);
  assert.equal(roles.a_ogre, 'pin');
  assert.equal(roles.b_wolf, 'flank');
  assert.equal(roles.c_bandit, 'cover');
  assert.equal(roles.d_slime, 'sapper');

  // MoveRepertoire accepts species-authentic clips & scores species-preferred moves cleanly.
  const boulderMove = {
    skillId: 'ogre_boulder_heave',
    archetype: 'charge',
    weaponClass: 'unarmed',
    requiredParts: ['arm_r'],
    minM: 4,
    maxM: 14,
    clip: 'boulder_heave',
    score: 1,
  };
  const ogre = makeActor('ogre', { weaponClasses: ['unarmed'], knownActions: ['basic_melee'] });
  const legal = listLegalMoves({
    actor: ogre,
    target: makeTarget(8),
    moves: [boulderMove],
    ready: () => true,
  });
  assert.equal(legal.length, 1);
  assert.equal(legal[0].clip, 'boulder_heave');

  const closeLizard = makeActor('lizardfolk', {
    weaponClasses: ['tail', 'bite'],
    knownActions: ['basic_melee'],
    equippedIds: [],
  });
  const picked = selectMove({
    actor: closeLizard,
    target: makeTarget(2.0),
    moves: [...MOVE_MATRIX.tail, ...MOVE_MATRIX.bite],
    ready: () => true,
  });
  assert.equal(picked?.skillId, 'tail_sweep');

  // CampSimulation exposes speciesDoctrineFor() on mounted expansion bandit camp.
  const banditSpec = families.expansion.camps.bandit;
  const spawn = {
    regionId: 'road',
    campId: 'bandit_gate',
    biomeId: banditSpec.biomes[0],
    capacity: 2,
    ring: 'R2',
    allowedTiers: [0, 1],
    center: pos(0, 0),
    radiusM: 20,
    anchors: [
      { id: 'lookout', kind: 'lookout', slots: 2, pos: pos(2, 0) },
      { id: 'route', kind: 'route', slots: 2, pos: pos(5, 0) },
      { id: 'fire', kind: 'fire', slots: 4, pos: pos(0, 2) },
    ],
  };
  const roster = rollCamp(spawn, { roll: () => 0.3, species: banditSpec });
  const sim = new CampSimulation({
    roll: () => 0.3,
    species: families.expansion.camps,
    cues: true,
    observe: () => [],
  });
  sim.mount(spawn, roster);
  const doc = sim.speciesDoctrineFor(roster.actors[0].actorId);
  assert.equal(doc?.speciesId, 'bandit');
  assert.ok(doc?.signatureClips.includes('bandit_whistle_signal'));
  sim.dispose();
});

test('7. Cross-stack JS <-> Rust <-> Godot parity and GDScript hygiene verification', () => {
  const rustSrc = readText('rust/seed_core/src/world_life.rs');
  const gdEco = readText('godot/scripts/seed_npc_ecology_runtime.gd');
  const gdSoc = readText('godot/scripts/world_services/world_society_service.gd');

  for (const [rel, src] of [
    ['godot/scripts/seed_npc_ecology_runtime.gd', gdEco],
    ['godot/scripts/world_services/world_society_service.gd', gdSoc],
  ]) {
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `${rel} must not contain spaced middots`);
    assert.equal(EMOJI_RE.test(src), false, `${rel} must not contain Unicode emoji`);
    assert.equal(STATIC_GDEXT_TYPE_RE.test(src), false, `${rel} must not use static GDExt types`);
  }

  for (const sp of EXPECTED_DOCTRINE_SPECIES) {
    assert.ok(rustSrc.includes(`"${sp}"`), `Rust world_life.rs missing species ${sp}`);
    assert.ok(gdEco.includes(`"${sp}":`), `Godot seed_npc_ecology_runtime.gd missing doctrine ${sp}`);
  }

  for (const clip of Object.keys(SPECIES_AUTHENTIC_CLIPS)) {
    assert.ok(rustSrc.includes(`"${clip}"`), `Rust world_life.rs missing species clip ${clip}`);
    assert.ok(gdEco.includes(`"${clip}"`), `Godot seed_npc_ecology_runtime.gd missing species clip ${clip}`);
  }

  assert.ok(gdEco.includes('func evaluate_species_monster_ai('));
  assert.ok(gdEco.includes('func resolve_species_doctrine_id('));
  assert.ok(gdSoc.includes('const CAMP_SPECIES_DOCTRINES: Dictionary'));
  assert.ok(gdSoc.includes('func get_camp_species_doctrine('));
  assert.ok(gdSoc.includes('"bandit_whistle_signal"'));
  assert.ok(gdSoc.includes('"wolf_snarl_stalk"'));
  assert.ok(gdSoc.includes('"spider_web_drop"'));
  assert.ok(gdSoc.includes('"troll_regen_crouch"'));
});
