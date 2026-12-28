import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import * as THREE from 'three';
import {
  EXTENDED_CREATURE_CLIPS,
  SPECIES_AUTHENTIC_CLIPS,
  actionNames,
  allActionNames,
  extendedActionNames,
} from '../src/core/creature_motion/CreatureActions.js';
import { FamilyVisuals } from '../src/core/creature_motion/FamilyVisuals.js';
import {
  SPECIES,
  SPECIES_AI_DOCTRINES,
  SPECIES_DOCTRINE_CLIP_FALLBACKS,
  evaluateSpeciesBehavior,
  getSpeciesDoctrine,
  isKnownDoctrineClip,
  resolveSpeciesClip,
  validateSpecies,
} from '../src/ai/ecology/SpeciesEcology.js';
import { hostileDefinitions } from '../src/ai/ecology/families/HostileFamilies.js';
import { wildDefinitions } from '../src/ai/ecology/families/WildFamilies.js';
import { expansionDefinitions } from '../src/ai/ecology/families/ExpansionFamilies.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import * as moveRepMod from '../src/ai/ecology/MoveRepertoire.js';
import { MOVE_MATRIX, selectMove } from '../src/ai/ecology/MoveRepertoire.js';
import * as tacticsMod from '../src/ai/ecology/MonsterTactics.js';
import { assignRoles, decideMonster } from '../src/ai/ecology/MonsterTactics.js';
import * as campSimMod from '../src/ai/ecology/CampSimulation.js';
import { CampSimulation } from '../src/ai/ecology/CampSimulation.js';
import { appearance, rollCamp } from '../src/ai/ecology/VariantSpawner.js';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const readText = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');

const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const STATIC_GDEXT_TYPE_RE =
  /(?::\s*|->\s*|as\s+)(Seed(?:Runtime|WorldGen|Save|QuestRuntime|FluidExchange|TerrainEdits|Settlement|NpcAgent|SubsystemHub|Combat|CharacterMotion)Node)\b/;

const EXPECTED_DOCTRINE_SPECIES_35 = Object.freeze([
  // 15 Original Wave 9 Wild & Camp Doctrines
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
  // 5 Wave 5 Camp Races
  'goblin',
  'kobold',
  'orc',
  'boarfolk',
  'skeleton',
  // 14 Expansion & Elemental Families
  'antfolk',
  'dragonkin',
  'dryad',
  'ghost',
  'griffin',
  'harpy',
  'man_eating_plant',
  'snow_leopard',
  'treant',
  'vampire',
  'wind_sprite',
  'crow',
  'fire_elemental',
  'ice_elemental',
  // 35th Standalone Spider Family (covering Silversilk, Biolume Venomsilk, Umbral Scythe)
  'silversilk_spider',
]);

// Locked Turn 21 expansion stimulus tests that must keep 'idle' in animationMap
// while carrying non-idle clips in speciesClipMap.
const LOCKED_EXPANSION_STATIC_IDLES = new Set([
  'fire_elemental:brace',
  'ghost:avoid_light',
  'griffin:threat_display',
  'ice_elemental:avoid_heat',
  'treant:listen',
]);

const ALL_CLIPS = Object.freeze(Object.keys(extendedActionNames));
const pos = (x = 0, z = 0, y = 0) => ({ x, y, z });

function makeFrame(phase = 'night', patch = {}) {
  return {
    tick: 100,
    simMs: 5000,
    dtMs: 50,
    revision: 7,
    date: { day: 1, phase },
    weather: 'clear',
    ...patch,
  };
}

function makeActor(speciesId, patch = {}) {
  return {
    actorId: `${speciesId}_01`,
    speciesId,
    pos: pos(0, 0),
    alive: true,
    hpRatio: 1.0,
    int: 6,
    parts: ['jaw', 'claw', 'tail', 'arm_l', 'arm_r', 'wing', 'throat', 'leg'],
    brokenParts: [],
    equippedIds: [],
    availableActions: [...ALL_CLIPS],
    ...patch,
  };
}

function makeTarget(distX = 6, patch = {}) {
  return {
    actorId: 'hero',
    pos: pos(distX, 0),
    alive: true,
    hpRatio: 1.0,
    ...patch,
  };
}

test('1. Export budgets preserved and idle fallbacks eliminated across Hostile, Wild, and Expansion families', () => {
  assert.deepEqual(Object.keys(campSimMod).sort(), ['CampSimulation']);
  assert.deepEqual(Object.keys(tacticsMod).sort(), ['assignRoles', 'buildFoodCandidates', 'decideMonster', 'resolveMonsterSelf']);
  assert.deepEqual(Object.keys(moveRepMod).sort(), ['MOVE_MATRIX', 'catalogLoadout', 'listLegalMoves', 'selectMove']);

  // HostileFamilies: valid species, bound doctrine, non-idle speciesClipMap overrides
  for (const row of hostileDefinitions) {
    assert.deepEqual(validateSpecies(row.spec), [], `${row.key} validateSpecies`);
    const doc = getSpeciesDoctrine(row.spec);
    assert.ok(doc, `HostileFamilies ${row.key} must resolve a species doctrine`);
    for (const [act, clip] of Object.entries(row.spec.speciesClipMap ?? {})) {
      assert.notEqual(clip, 'idle', `HostileFamilies ${row.key}.${act} speciesClipMap must not be idle`);
      assert.ok(isKnownDoctrineClip(clip), `HostileFamilies ${row.key}.${act} known clip ${clip}`);
    }
  }

  // WildFamilies: valid species and non-idle speciesClipMap overrides
  for (const row of wildDefinitions) {
    assert.deepEqual(validateSpecies(row.spec), [], `${row.key} validateSpecies`);
    for (const [act, clip] of Object.entries(row.spec.speciesClipMap ?? {})) {
      assert.notEqual(clip, 'idle', `WildFamilies ${row.key}.${act} speciesClipMap must not be idle`);
      assert.ok(isKnownDoctrineClip(clip) || clip === 'web_weave', `WildFamilies ${row.key}.${act} known clip ${clip}`);
    }
  }

  // ExpansionFamilies: 0 idle entries except the 5 locked Turn 21 stimulus reactions,
  // each of which has a non-idle clip in speciesClipMap, and every expansion family binds a doctrine.
  let expansionIdleCount = 0;
  for (const row of expansionDefinitions) {
    assert.deepEqual(validateSpecies(row.spec), [], `${row.key} validateSpecies`);
    const doc = getSpeciesDoctrine(row.spec);
    assert.ok(doc, `ExpansionFamilies ${row.key} must resolve a species doctrine`);
    for (const [act, clip] of Object.entries(row.spec.animationMap)) {
      if (clip === 'idle') {
        expansionIdleCount += 1;
        assert.ok(LOCKED_EXPANSION_STATIC_IDLES.has(`${row.key}:${act}`), `Unexpected idle in ExpansionFamilies ${row.key}.${act}`);
        const resolved = resolveSpeciesClip(row.spec, act);
        assert.notEqual(resolved, 'idle', `${row.key}.${act} must resolve non-idle in speciesClipMap`);
      }
    }
  }
  assert.equal(expansionIdleCount, LOCKED_EXPANSION_STATIC_IDLES.size);
});

test('2. All 35 species doctrines are frozen, alias-resolved, and strictly use compiled CreatureActions clips (39/39 EXTENDED_CREATURE_CLIPS covered)', () => {
  assert.equal(Object.isFrozen(SPECIES_AI_DOCTRINES), true);
  assert.deepEqual(Object.keys(SPECIES_AI_DOCTRINES).sort(), [...EXPECTED_DOCTRINE_SPECIES_35].sort());

  const usedExtendedClips = new Set();
  for (const id of EXPECTED_DOCTRINE_SPECIES_35) {
    const doc = SPECIES_AI_DOCTRINES[id];
    assert.ok(doc, `Missing doctrine ${id}`);
    assert.equal(getSpeciesDoctrine(id), doc);
    assert.ok(Array.isArray(doc.signatureClips) && doc.signatureClips.length >= 2);
    for (const clip of doc.signatureClips) {
      assert.ok(
        Object.hasOwn(EXTENDED_CREATURE_CLIPS, clip) || Object.hasOwn(actionNames, clip),
        `${id} signatureClip ${clip} must exist in EXTENDED_CREATURE_CLIPS or actionNames`
      );
      assert.notEqual(clip, 'idle');
      if (Object.hasOwn(EXTENDED_CREATURE_CLIPS, clip)) usedExtendedClips.add(clip);
    }
    for (const [act, clip] of Object.entries(doc.activityClips)) {
      assert.ok(
        Object.hasOwn(EXTENDED_CREATURE_CLIPS, clip) || Object.hasOwn(actionNames, clip),
        `${id}.activityClips.${act} (${clip}) must exist in EXTENDED_CREATURE_CLIPS or actionNames`
      );
      if (Object.hasOwn(EXTENDED_CREATURE_CLIPS, clip)) usedExtendedClips.add(clip);
    }
    for (const alias of doc.aliases) {
      assert.equal(getSpeciesDoctrine(alias), doc, `Alias ${alias} did not resolve to ${id}`);
    }
  }

  // Every single one of the 39 compiled EXTENDED_CREATURE_CLIPS (17 species + 10 BotW + 12 expansion)
  // is actively wired into SPECIES_AI_DOCTRINES with zero uncompiled clip strings.
  assert.deepEqual(
    [...usedExtendedClips].sort(),
    Object.keys(EXTENDED_CREATURE_CLIPS).sort(),
    'All 39 compiled EXTENDED_CREATURE_CLIPS must be wired into SPECIES_AI_DOCTRINES'
  );

  // All 4 spider species in the repo resolve cleanly to official spider doctrines
  assert.equal(getSpeciesDoctrine('cave_spider').speciesId, 'cave_spider');
  assert.equal(getSpeciesDoctrine('silversilk_spider').speciesId, 'silversilk_spider');
  assert.equal(getSpeciesDoctrine('biolume_venomsilk_spider').speciesId, 'silversilk_spider');
  assert.equal(getSpeciesDoctrine('venomsilk_spider').speciesId, 'silversilk_spider');
  assert.equal(getSpeciesDoctrine('umbral_scythe_spider').speciesId, 'silversilk_spider');
  assert.equal(getSpeciesDoctrine('c6_mhe_silversilk_spider').speciesId, 'silversilk_spider');
  assert.equal(getSpeciesDoctrine('c11_mhb_mon_biolume_venomsilk_spider').speciesId, 'silversilk_spider');

  // Legacy species specs resolve directly
  assert.equal(getSpeciesDoctrine(SPECIES.goblin_scavenger).speciesId, 'goblin');
  assert.equal(getSpeciesDoctrine(SPECIES.skeleton_warden).speciesId, 'skeleton');
  assert.equal(getSpeciesDoctrine(SPECIES.mossback_bear).speciesId, 'bear');
  assert.equal(getSpeciesDoctrine(SPECIES.mire_slime).speciesId, 'slime');
  assert.equal(getSpeciesDoctrine(SPECIES.lizardfolk_stalker).speciesId, 'lizardfolk');
  assert.equal(getSpeciesDoctrine('cfam_giant_rat_elite').speciesId, 'giant_rat');
});

test('3. Original 15 wild & camp species preserve authentic behaviors in decideMonster', () => {
  // Wolf
  const wolf = makeActor('wolf');
  const wolfRally = decideMonster(wolf, {
    frame: makeFrame('dusk'),
    target: makeTarget(10),
    packCount: 3,
    hasRallied: false,
  });
  assert.equal(wolfRally.behaviorId, 'wolf_pack_howl_rally');
  assert.equal(wolfRally.rallyAllies, true);

  const wolfFlank = decideMonster(wolf, {
    frame: makeFrame('dusk'),
    target: makeTarget(6),
    packCount: 3,
    packRallied: true,
    positions: { flank: pos(4, 4) },
  });
  assert.equal(wolfFlank.behaviorId, 'wolf_encircle_flank');
  assert.equal(wolfFlank.clip, 'wolf_snarl_stalk');

  const wolfRetreat = decideMonster(makeActor('wolf', { hpRatio: 0.30 }), {
    frame: makeFrame('night'),
    target: makeTarget(5),
    alphaAlive: false,
    escape: pos(-10, 0),
  });
  assert.equal(wolfRetreat.behaviorId, 'wolf_alpha_fall_retreat');

  // Bear
  const bearWarn = decideMonster(makeActor('mossback_bear'), {
    frame: makeFrame('night'),
    target: makeTarget(9),
    hasWarned: false,
  });
  assert.equal(bearWarn.behaviorId, 'bear_territorial_rear_roar');
  assert.equal(bearWarn.clip, 'bear_rear_roar');

  // Wild Boar
  const boarWallow = decideMonster(makeActor('wild_boar'), { frame: makeFrame('afternoon'), mudNear: true });
  assert.equal(boarWallow.clip, 'boar_mud_wallow');
  const boarCharge = decideMonster(makeActor('wild_boar'), {
    frame: makeFrame('night'),
    target: makeTarget(5),
    cornered: true,
  });
  assert.equal(boarCharge.behaviorId, 'boar_tusk_charge');
  assert.equal(boarCharge.knockback, true);

  // Slime
  const slimeSplit = decideMonster(makeActor('slime', { hpRatio: 0.35 }), {
    frame: makeFrame('night'),
    target: makeTarget(4),
    canSplit: true,
  });
  assert.equal(slimeSplit.triggersSplit, true);
  assert.equal(slimeSplit.clip, 'slime_split_pulse');

  const slimeSalt = decideMonster(makeActor('slime'), {
    frame: makeFrame('night'),
    saltNear: true,
    escape: pos(-6, 0),
  });
  assert.equal(slimeSalt.aversionRetreat, true);

  // Cave Spider & Silversilk Spider (all 4 spider species)
  for (const sp of ['cave_spider', 'silversilk_spider', 'biolume_venomsilk_spider', 'umbral_scythe_spider']) {
    const spiderDrop = decideMonster(makeActor(sp), {
      frame: makeFrame('night'),
      target: makeTarget(5),
      onCeiling: true,
      ambushSpent: false,
    });
    assert.equal(spiderDrop.behaviorId, 'spider_web_drop');
    assert.equal(spiderDrop.clip, 'spider_web_drop');

    const spiderRear = decideMonster(makeActor(sp), {
      frame: makeFrame('night'),
      target: makeTarget(4),
      hasWarned: false,
    });
    assert.equal(spiderRear.clip, 'spider_threat_rear');

    const spiderTorch = decideMonster(makeActor(sp), {
      frame: makeFrame('night'),
      target: makeTarget(3),
      torchNear: true,
      escape: pos(-8, 0),
    });
    assert.equal(spiderTorch.aversionRetreat, true);
  }

  // Giant Bat
  const batScreech = decideMonster(makeActor('giant_bat'), {
    frame: makeFrame('night'),
    target: makeTarget(8),
    targetDisoriented: false,
  });
  assert.equal(batScreech.clip, 'bat_echo_screech');
  assert.equal(batScreech.disorient, true);

  // Lizardfolk
  const lizardSwim = decideMonster(makeActor('lizardfolk_stalker'), {
    frame: makeFrame('dusk'),
    target: makeTarget(5),
    inWater: true,
  });
  assert.equal(lizardSwim.clip, 'lizard_swim_ambush');

  // Undead (Zombie & Ghoul)
  for (const sp of ['zombie', 'ghoul']) {
    const lunge = decideMonster(makeActor(sp, { hpRatio: 0.1 }), {
      frame: makeFrame('midnight'),
      target: makeTarget(3),
      morale: 0,
    });
    assert.equal(lunge.clip, 'shamble_lunge');
    assert.equal(lunge.moraleBreakImmune, true);
  }

  // Ogre & Troll
  const trollRegen = decideMonster(makeActor('troll', { hpRatio: 0.30 }), {
    frame: makeFrame('night'),
    target: makeTarget(8),
    secSinceFireHit: null,
  });
  assert.equal(trollRegen.clip, 'troll_regen_crouch');
  assert.equal(trollRegen.triggersRegen, true);

  const trollFireBlocked = decideMonster(makeActor('troll', { hpRatio: 0.30 }), {
    frame: makeFrame('night'),
    target: makeTarget(8),
    secSinceFireHit: 3.0,
  });
  assert.equal(trollFireBlocked.regenBlockedByFire, true);
  assert.equal(trollFireBlocked.clip, 'boulder_heave');

  // Bandit, Giant Rat, Goatman, Werewolf
  const banditWhistle = decideMonster(makeActor('bandit'), {
    frame: makeFrame('morning'),
    target: makeTarget(12),
    isLookout: true,
    campAlarmed: false,
  });
  assert.equal(banditWhistle.clip, 'bandit_whistle_signal');

  const ratSwarm = decideMonster(makeActor('giant_rat'), {
    frame: makeFrame('night'),
    target: makeTarget(3),
    packCount: 4,
  });
  assert.equal(ratSwarm.swarmCourage, true);

  const goatmanRam = decideMonster(makeActor('goatman'), {
    frame: makeFrame('dusk'),
    target: makeTarget(6),
    hasHighGround: true,
  });
  assert.equal(goatmanRam.clip, 'goatman_ram_butt');

  const wwHowl = decideMonster(makeActor('werewolf'), {
    frame: makeFrame('midnight'),
    isMoonlight: true,
    target: makeTarget(10),
    hasRallied: false,
  });
  assert.equal(wwHowl.frenzy, true);
  assert.equal(wwHowl.clip, 'werewolf_moon_howl');
});

test('4. Wave 5 camp races (goblin, kobold, orc, boarfolk, skeleton) execute authentic doctrines', () => {
  // Goblin
  const gobHorn = decideMonster(makeActor('goblin'), {
    frame: makeFrame('morning'),
    target: makeTarget(10),
    isLookout: true,
    hasHorn: true,
  });
  assert.equal(gobHorn.behaviorId, 'goblin_alarm_horn');
  assert.equal(gobHorn.clip, 'blow_alarm_horn');
  assert.equal(gobHorn.rallyAllies, true);

  const gobRoast = decideMonster(makeActor('goblin'), {
    frame: makeFrame('dusk'),
    campfireNear: true,
    foodNear: true,
  });
  assert.equal(gobRoast.behaviorId, 'goblin_campfire_roast');
  assert.equal(gobRoast.clip, 'roast_food');

  const gobRain = decideMonster(makeActor('goblin'), {
    frame: makeFrame('afternoon', { weather: 'rain' }),
    isRaining: true,
  });
  assert.equal(gobRain.clip, 'cower_rain');

  const gobChiefDead = decideMonster(makeActor('goblin'), {
    frame: makeFrame('morning'),
    target: makeTarget(6),
    alphaAlive: false,
    escape: pos(-10, 0),
  });
  assert.equal(gobChiefDead.behaviorId, 'goblin_chief_fall_flee');
  assert.equal(gobChiefDead.aversionRetreat, true);

  // Kobold
  const kobFire = decideMonster(makeActor('kobold'), {
    frame: makeFrame('night'),
    target: makeTarget(5),
    torchNear: true,
    escape: pos(-8, 0),
  });
  assert.equal(kobFire.behaviorId, 'kobold_fire_lantern_retreat');
  assert.equal(kobFire.aversionRetreat, true);

  const kobFlank = decideMonster(makeActor('kobold'), {
    frame: makeFrame('night'),
    target: makeTarget(5),
    packCount: 3,
    campAlarmed: true,
  });
  assert.equal(kobFlank.behaviorId, 'kobold_pack_flank');
  assert.equal(kobFlank.swarmCourage, true);

  // Orc
  const orcWin = decideMonster(makeActor('orc'), {
    frame: makeFrame('dusk'),
    victoryAchieved: true,
  });
  assert.equal(orcWin.clip, 'celebrate_beat');

  const orcCharge = decideMonster(makeActor('orc'), {
    frame: makeFrame('morning'),
    target: makeTarget(4),
    hasRallied: true,
  });
  assert.equal(orcCharge.behaviorId, 'orc_frontal_charge');
  assert.equal(orcCharge.clip, 'attack_charge');

  // Boarfolk
  const bfBerserk = decideMonster(makeActor('boarfolk', { hpRatio: 0.42 }), {
    frame: makeFrame('morning'),
    target: makeTarget(4),
  });
  assert.equal(bfBerserk.behaviorId, 'boarfolk_berserk_charge');
  assert.equal(bfBerserk.frenzy, true);

  // Skeleton
  const skelHold = decideMonster(makeActor('skeleton'), {
    frame: makeFrame('midnight'),
    target: makeTarget(4),
    morale: 0,
    nearChokepoint: true,
  });
  assert.equal(skelHold.behaviorId, 'skeleton_chokepoint_hold');
  assert.equal(skelHold.moraleBreakImmune, true);
});

test('5. All 14 expansion & elemental families execute distinct authentic behaviors with compiled clips', () => {
  const antSnap = decideMonster(makeActor('antfolk'), { frame: makeFrame('morning'), target: makeTarget(3), packCount: 3 });
  assert.equal(antSnap.behaviorId, 'antfolk_mandible_rally');
  assert.equal(antSnap.clip, 'antfolk_mandible_rally');

  const dkFlare = decideMonster(makeActor('dragonkin'), { frame: makeFrame('noon'), target: makeTarget(5), hasWarned: true });
  assert.equal(dkFlare.behaviorId, 'dragonkin_flame_roar');
  assert.equal(dkFlare.clip, 'dragonkin_flame_roar');

  const dryadFire = decideMonster(makeActor('dryad'), { frame: makeFrame('morning'), fireNear: true, escape: pos(-9, 0) });
  assert.equal(dryadFire.behaviorId, 'dryad_fire_panic');
  assert.equal(dryadFire.aversionRetreat, true);
  const dryadVine = decideMonster(makeActor('dryad'), { frame: makeFrame('morning'), target: makeTarget(6) });
  assert.equal(dryadVine.clip, 'dryad_vine_bloom');

  const ghostLight = decideMonster(makeActor('ghost'), { frame: makeFrame('night'), brightFlash: true, escape: pos(-6, 0) });
  assert.equal(ghostLight.behaviorId, 'ghost_light_recoil');
  const ghostWail = decideMonster(makeActor('ghost'), { frame: makeFrame('midnight'), target: makeTarget(5) });
  assert.equal(ghostWail.clip, 'ghost_phase_wail');

  const grifWarn = decideMonster(makeActor('griffin'), { frame: makeFrame('noon'), target: makeTarget(8), hasWarned: false });
  assert.equal(grifWarn.clip, 'roar');
  const grifRend = decideMonster(makeActor('griffin'), { frame: makeFrame('noon'), target: makeTarget(4), hasWarned: true });
  assert.equal(grifRend.clip, 'griffin_sky_pounce');

  const harpyKite = decideMonster(makeActor('harpy'), { frame: makeFrame('noon'), target: makeTarget(4), packCount: 1, escape: pos(-7, 0) });
  assert.equal(harpyKite.behaviorId, 'harpy_solo_kite');
  const harpyDive = decideMonster(makeActor('harpy'), { frame: makeFrame('noon'), target: makeTarget(6), packCount: 3 });
  assert.equal(harpyDive.clip, 'harpy_shriek_gust');

  const plantLure = decideMonster(makeActor('man_eating_plant'), { frame: makeFrame('noon'), target: makeTarget(9) });
  assert.equal(plantLure.behaviorId, 'plant_rooted_lure');
  const plantSnap = decideMonster(makeActor('man_eating_plant'), { frame: makeFrame('noon'), target: makeTarget(3) });
  assert.equal(plantSnap.clip, 'plant_tendril_snap');

  const leoPounce = decideMonster(makeActor('snow_leopard'), { frame: makeFrame('dusk'), target: makeTarget(8), hasHighGround: true });
  assert.equal(leoPounce.clip, 'leopard_stalk_pounce');

  const treantFire = decideMonster(makeActor('treant'), { frame: makeFrame('morning'), fireNear: true, escape: pos(-5, 0) });
  assert.equal(treantFire.behaviorId, 'treant_fire_aversion');
  const treantStomp = decideMonster(makeActor('treant'), { frame: makeFrame('morning'), target: makeTarget(4) });
  assert.equal(treantStomp.clip, 'treant_root_slam');

  const vampDawn = decideMonster(makeActor('vampire'), { frame: makeFrame('dawn'), inSunlight: true, escape: pos(-10, 0) });
  assert.equal(vampDawn.behaviorId, 'vampire_dawn_shelter_retreat');
  const vampBlink = decideMonster(makeActor('vampire'), { frame: makeFrame('midnight'), target: makeTarget(5) });
  assert.equal(vampBlink.clip, 'vampire_cape_stalk');

  const wsGale = decideMonster(makeActor('wind_sprite'), { frame: makeFrame('noon'), target: makeTarget(3) });
  assert.equal(wsGale.clip, 'elemental_core_surge');
  assert.equal(wsGale.knockback, true);

  const crowAlarm = decideMonster(makeActor('crow'), { frame: makeFrame('morning'), target: makeTarget(10) });
  assert.equal(crowAlarm.clip, 'harpy_shriek_gust');
  assert.equal(crowAlarm.rallyAllies, true);

  const feRain = decideMonster(makeActor('fire_elemental'), { frame: makeFrame('noon', { weather: 'rain' }), isRaining: true, escape: pos(-6, 0) });
  assert.equal(feRain.behaviorId, 'fire_elemental_water_hiss_recoil');
  const feBurst = decideMonster(makeActor('fire_elemental'), { frame: makeFrame('noon'), target: makeTarget(4) });
  assert.equal(feBurst.clip, 'elemental_core_surge');

  const ieHeat = decideMonster(makeActor('ice_elemental'), { frame: makeFrame('noon'), heatNear: true, escape: pos(-6, 0) });
  assert.equal(ieHeat.behaviorId, 'ice_elemental_heat_recoil');
  const ieRing = decideMonster(makeActor('ice_elemental'), { frame: makeFrame('noon'), target: makeTarget(4) });
  assert.equal(ieRing.clip, 'elemental_core_surge');
  assert.equal(ieRing.disorient, true);
});

test('6. Graceful clip fallback to base 31-key actions, FamilyVisuals.animate accepts all 39 compiled clips, and CampSimulation integration', (t) => {
  // Actor with only 31 base clips gracefully falls back from expansion/species clips
  const legacyOnlyAnt = makeActor('antfolk', {
    availableActions: ['idle', 'walk', 'run', 'attack', 'attack_bite', 'roar'],
  });
  const fbAnt = decideMonster(legacyOnlyAnt, { frame: makeFrame('morning'), target: makeTarget(3) });
  assert.equal(fbAnt.clip, 'roar');

  const legacyOnlyTroll = makeActor('troll', {
    hpRatio: 0.30,
    availableActions: ['idle', 'walk', 'run', 'attack', 'attack_stomp', 'sleep', 'roar'],
  });
  const fbRegen = decideMonster(legacyOnlyTroll, { frame: makeFrame('night'), target: makeTarget(8) });
  assert.equal(fbRegen.clip, 'sleep');

  // resolveSpeciesClip falls back gracefully when restricted to base actions
  assert.equal(
    resolveSpeciesClip('dragonkin', 'flame_roar', ['idle', 'walk', 'roar', 'attack_breath']),
    'attack_breath'
  );

  // FamilyVisuals.animate accepts ALL 39 compiled EXTENDED_CREATURE_CLIPS without throwing RangeError
  const gobSpec = families.camps.goblin_scavenger;
  const gobApp = appearance('gob/fv', gobSpec.speciesId, gobSpec.biomes[0], 0, 'beef0001', []);
  const gobEntry = {
    id: 'gob_fv_extended_test',
    creatureFamily: { version: 1, id: 'goblin', ranks: [...gobSpec.family.ranks], forms: [...gobSpec.family.forms] },
    motionProfile: { archetype: 'biped' },
    availableActions: [...gobSpec.availableActions],
  };
  const fv = new FamilyVisuals({
    resolveEntry: () => gobEntry,
    build: () => {
      const group = new THREE.Group();
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.0, 0.5), new THREE.MeshBasicMaterial());
      group.add(mesh);
      return {
        object3D: group,
        group,
        archetype: 'biped',
        availableActions: [...gobSpec.availableActions],
        animate: () => true,
        dispose: () => {},
      };
    },
  });
  const mounted = fv.mount(gobSpec, gobApp, 0);
  t.after(() => mounted.dispose());
  for (const clip of Object.keys(EXTENDED_CREATURE_CLIPS)) {
    assert.equal(mounted.animate(0.25, clip), true, `FamilyVisuals.animate must accept compiled clip ${clip}`);
    assert.equal(mounted.group.userData.clip, clip, `FamilyVisuals group.userData.clip must record ${clip}`);
  }
  assert.throws(
    () => mounted.animate(0.25, 'uncompiled_bogus_clip_xyz'),
    RangeError,
    'FamilyVisuals.animate must still reject unknown clips with RangeError'
  );

  // MoveRepertoire prefers close tail sweep for lizardfolk and breath for dragonkin
  const lizardClose = selectMove({
    actor: makeActor('lizardfolk', { parts: ['tail', 'arm_l', 'arm_r'], equippedIds: ['c2_wep_emeraldbough_heartwood_longbow'] }),
    target: makeTarget(2.0),
    moves: MOVE_MATRIX,
    ready: () => true,
  });
  assert.equal(lizardClose?.archetype, 'sweep');

  // assignRoles honors preferred roles for diverse species
  const assigned = assignRoles(
    [
      makeActor('bandit', { actorId: 'b1' }),
      makeActor('bear', { actorId: 'm1' }),
      makeActor('kobold', { actorId: 'k1' }),
    ],
    []
  );
  assert.equal(assigned.b1, 'cover');
  assert.equal(assigned.m1, 'pin');
  assert.equal(assigned.k1, 'sapper');

  // CampSimulation.speciesDoctrineFor resolves camp actor doctrines cleanly
  const spec = families.expansion.camps.bandit;
  const spawn = {
    regionId: 'outer',
    campId: 'bandit_roadblock',
    biomeId: spec.biomes[0],
    capacity: 2,
    ring: 'R2',
    allowedTiers: [0, 1],
    center: pos(),
    radiusM: 20,
    anchors: [
      { id: 'lookout', kind: 'lookout', slots: 2, pos: pos(2, 0) },
      { id: 'fire', kind: 'fire', slots: 4, pos: pos(0, 2) },
    ],
  };
  const roll = (k) => (Array.from(k).reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 1) % 1000) / 1000;
  const roster = rollCamp(spawn, { species: spec, roll });
  const sim = new CampSimulation({ roll, species: families.expansion.camps });
  sim.mount(spawn, roster);
  assert.equal(sim.speciesDoctrineFor(roster.actors[0].actorId).speciesId, 'bandit');
  sim.dispose();

  // Direct evaluateSpeciesBehavior smoke check across all 35 species verifying every emitted clip
  // exists directly in EXTENDED_CREATURE_CLIPS or actionNames (zero uncompiled clip strings).
  for (const id of EXPECTED_DOCTRINE_SPECIES_35) {
    const out = evaluateSpeciesBehavior(makeActor(id), {
      frame: makeFrame('night'),
      target: makeTarget(2.5),
      packCount: 4,
      cornered: true,
      inPuddle: true,
    });
    assert.ok(out && typeof out.behaviorId === 'string', `${id} must emit an active target behavior`);
    assert.ok(
      Object.hasOwn(EXTENDED_CREATURE_CLIPS, out.clip) || Object.hasOwn(actionNames, out.clip),
      `${id} emitted uncompiled clip ${out.clip}`
    );
    assert.ok(
      Object.hasOwn(actionNames, out.fallbackClip),
      `${id} fallbackClip ${out.fallbackClip} must be in base actionNames`
    );
  }
});

test('7. Cross-layer Rust (ecology_ai.rs + npc_agent_node.rs) & Godot thin-delegation parity and hygiene', () => {
  const worldLifeRs = readText('rust/seed_core/src/world_life.rs');
  const ecologyAiRs = readText('rust/seed_core/src/ecology_ai.rs');
  const npcAgentRs = readText('rust/seed_gdext/src/npc_agent_node.rs');
  const gdEco = readText('godot/scripts/seed_npc_ecology_runtime.gd');
  const gdSoc = readText('godot/scripts/world_services/world_society_service.gd');

  // 1. world_life.rs MUST contain ZERO misplaced monster AI code
  assert.equal(/WildMonsterSpecies|SPECIES_AI_DOCTRINES|decide_wild_monster_behavior/.test(worldLifeRs), false);

  // 2. ecology_ai.rs hosts all 35 species integrated with EcologyPlanner
  assert.ok(ecologyAiRs.includes('pub enum WildMonsterSpecies'));
  assert.ok(ecologyAiRs.includes('pub const ALL_WILD_MONSTER_SPECIES: [WildMonsterSpecies; 35]'));
  assert.ok(ecologyAiRs.includes('pub fn decide_species_behavior('));
  for (const sp of EXPECTED_DOCTRINE_SPECIES_35) {
    assert.ok(ecologyAiRs.includes(`"${sp}"`), `Rust ecology_ai.rs missing species ${sp}`);
  }

  // 3. SeedNpcAgentNode exposes all 4 Rust AI bridge methods
  for (const fn of [
    'pub fn decide_camp_life_json(',
    'pub fn decide_species_behavior_json(',
    'pub fn species_ai_doctrine_json(',
    'pub fn resolve_species_doctrine_id(',
  ]) {
    assert.ok(npcAgentRs.includes(fn), `npc_agent_node.rs missing ${fn}`);
  }

  // 4. Godot scripts eliminated duplicated GDScript AI tables & delegate to Rust SeedNpcAgentNode
  assert.equal(gdEco.includes('const SPECIES_AI_DOCTRINES'), false, 'seed_npc_ecology_runtime.gd must not duplicate SPECIES_AI_DOCTRINES');
  assert.equal(gdEco.includes('const SPECIES_DOCTRINE_ALIASES'), false, 'seed_npc_ecology_runtime.gd must not duplicate SPECIES_DOCTRINE_ALIASES');
  assert.ok(gdEco.includes('decide_species_behavior_json'), 'seed_npc_ecology_runtime.gd must delegate to decide_species_behavior_json');
  assert.ok(gdEco.includes('decide_camp_life_json'), 'seed_npc_ecology_runtime.gd must delegate to decide_camp_life_json');
  assert.ok(gdEco.includes('species_ai_doctrine_json'), 'seed_npc_ecology_runtime.gd must delegate to species_ai_doctrine_json');

  assert.equal(gdSoc.includes('const CAMP_SPECIES_DOCTRINES'), false, 'world_society_service.gd must not duplicate CAMP_SPECIES_DOCTRINES');
  assert.ok(gdSoc.includes('decide_camp_life_json'), 'world_society_service.gd must delegate to decide_camp_life_json');
  assert.ok(gdSoc.includes('decide_species_behavior_json'), 'world_society_service.gd must delegate to decide_species_behavior_json');
  assert.ok(gdSoc.includes('species_ai_doctrine_json'), 'world_society_service.gd must delegate to species_ai_doctrine_json');

  // 5. Hygiene & zero static GDExtension type annotations
  for (const [name, src] of [
    ['seed_npc_ecology_runtime.gd', gdEco],
    ['world_society_service.gd', gdSoc],
  ]) {
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `${name} must contain zero spaced middots`);
    assert.equal(EMOJI_RE.test(src), false, `${name} must contain zero Unicode emoji`);
    assert.equal(STATIC_GDEXT_TYPE_RE.test(src), false, `${name} must not use static Seed*Node type annotations`);
  }
});
