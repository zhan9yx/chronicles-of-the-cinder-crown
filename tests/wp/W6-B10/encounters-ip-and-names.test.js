import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { resolveTerm } from '../../../src/i18n/index.js';
import * as EncountersModule from '../../../src/systems/LogHorizonEncountersAndWorldEvents.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const TARGET_REL_PATH = 'src/systems/LogHorizonEncountersAndWorldEvents.js';
const TARGET_ABS_PATH = path.join(REPO_ROOT, TARGET_REL_PATH);

const BASELINE_98_EXPORTS = [
  'AbandonedDwarvenQuarryPitArena',
  'AbyssalChainMonolithSanctumArena',
  'AlchemicalCrystalExcavationArena',
  'AlpineBlizzardMammothShrineArena',
  'BOSS_BODY_SCALE_CLASSES',
  'BanditPalisadeFortletArena',
  'CANONICAL_FACTION_RELATIONS',
  'CAUSAL_TERRAIN_DOMAINS',
  'CHOICE_APPROACH_TYPES',
  'CONTINENTAL_ENCOUNTER_HALF_EXTENT_M',
  'CoastalCliffBeaconSiegeArena',
  'CoastalShipwreckCorsairCoveArena',
  'ENCOUNTER_ARENA_ASSIGNMENTS',
  'ENCOUNTER_CATEGORIES',
  'ENCOUNTER_SPATIAL_EXCLUSION_ZONES',
  'ENCOUNTER_VOXEL_SIZE',
  'EclipseBrokenBridgeDullahanArena',
  'EncounterSeededRNG',
  'GRIM_ATMOSPHERE_PROFILES',
  'GUILD_RANK_ORDER',
  'GlacialTitanAmphitheaterArena',
  'HOSTILE_FACTIONS_CATALOG',
  'HOSTILE_SUBDIVIDED_UNIT_ROSTER',
  'ISEKAI_RESOLUTION_PATH_TYPES',
  'LabyrinthThresholdIronpotCampArena',
  'LakesideSunkenTempleCausewayArena',
  'LogHorizonEncounterDirector',
  'MIN_LARGE_ARENA_PAIRWISE_DIST_M',
  'MIN_MEDIUM_SMALL_ARENA_PAIRWISE_DIST_M',
  'ManaAuroraHexagramAstrolabeArena',
  'MerchantCrossroadPavilionArena',
  'NEUTRAL_FACTION_ENCOUNTER_PROFILES',
  'OVERSKILLS_CATALOG',
  'OrcishHighwayTollAmbushArena',
  'OwlPeddlerBlindboxBazaarArena',
  'PetrifiedGorgeMirrorDuelArena',
  'PlateauNomadYurtCaravanseraiArena',
  'R1_09_SAGA_THREAD_REGISTRY',
  'RiverFordStoneCausewayArena',
  'RuinedAqueductPillarsAmbushArena',
  'RunicMenhirStonehengeArena',
  'SEASONS',
  'SEASON_LABELS_ZH',
  'SETTLEMENT_DEFAULTS',
  'SETTLEMENT_PROSPERITY_TIERS',
  'ScorchedDragonImpactCraterArena',
  'ShatteredImperialColosseumArena',
  'ShrineSpringGrottoArena',
  'SiegeTrenchAndBallistaArena',
  'SlimeAqueductSluiceGateArena',
  'SpringSakuraDryadTeahouseArena',
  'SunkenCloisterRuinsArena',
  'TollgateMimicCustomsStageArena',
  'UndeadGraveyardCryptGateArena',
  'V18_ISEKAI_WORLD_EVENTS',
  'V18_ISEKAI_WORLD_EVENTS_BY_ID',
  'V18_NEW_ISEKAI_WORLD_EVENTS',
  'V19_CIVIC_AND_ROYAL_EVENTS_6',
  'V19_DYNAMIC_WORLD_EVENTS_18',
  'V19_DYNAMIC_WORLD_EVENTS_BY_ID',
  'V19_PELAGIC_MARITIME_EVENTS_6',
  'V19_SUBTERRANEAN_ECOLOGY_EVENTS_6',
  'VolcanicLavaSpanTitanArena',
  'VolcanicObsidianSacrificeAltarArena',
  'WORLD_ARENA_ARCHETYPES',
  'WORLD_ARENA_BY_ID',
  'WORLD_ARENA_CLASSES',
  'WORLD_ARENA_LIST',
  'WORLD_ARENA_SCALE_TIERS',
  'WORLD_ARENA_TIER_SPECS',
  'WORLD_ENCOUNTERS_BY_ID',
  'WORLD_ENCOUNTERS_CATALOG',
  'WayfarerCampfireRingArena',
  'WorldArenaArchetypeBase',
  'bindEncounterMacroWorld',
  'buildCentralFocalBeacon3D',
  'buildDynamicExclusionZonesFromMacroWorld',
  'buildEncounterBeacon3DMesh',
  'buildWorldArena3D',
  'calibrateEncountersWithMacroWorld',
  'compareEncounterGuildRanks',
  'computePartyTrueSightAppraisalBonus',
  'computeRequiredArenaPairwiseDistance',
  'computeRequiredZoneCenterDistance',
  'createLogHorizonEncounterDirector',
  'default',
  'ensureEncountersCalibrated',
  'evaluateIncomingSagaResonance',
  'getEncountersCalibratedSeed',
  'isEncounterCausallyEligibleAtContext',
  'normalizeEncounterGuildRank',
  'resolveEncounterChoice',
  'resolveProsperityTier',
  'resolveWorldEventChoice',
  'sanitizeEncounterBeaconWorldPos',
  'selectWorldArenaForEncounter',
  'solveCausalArenaSiteOnMacroWorld',
  'spawnProceduralWorldArena3D',
];

function countCjk(text) {
  return (String(text || '').match(/[\u4e00-\u9fff]/g) || []).length;
}

test('W6-B10c: check-copy-and-ip scan on LogHorizonEncountersAndWorldEvents.js yields 0 errors and 0 warnings', () => {
  const source = fs.readFileSync(TARGET_ABS_PATH, 'utf8');
  const findings = scanSourceForCopyAndIp(source, TARGET_REL_PATH);
  const errors = findings.filter((f) => f.severity === 'error');
  const warnings = findings.filter((f) => f.severity === 'warn');

  assert.equal(errors.length, 0, `Expected 0 IP/jargon errors, got: ${JSON.stringify(errors)}`);
  assert.equal(warnings.length, 0, `Expected 0 bloated-name warnings, got: ${JSON.stringify(warnings)}`);
  assert.equal(/\p{Extended_Pictographic}/u.test(source), false, 'Must contain 0 Unicode Emoji');
  assert.equal(source.includes(' \u00b7 '), false, 'Must contain 0 spaced middle-dots');
});

test('W6-B10c: canonical lexicon alignment via resolveTerm and synonym module exports', () => {
  const bindings = EncountersModule.REGIONAL_AFFAIRS_LEXICON_BINDINGS;
  assert.ok(bindings, 'REGIONAL_AFFAIRS_LEXICON_BINDINGS must be exported');

  assert.equal(bindings.systemNameZh, resolveTerm('system.regional_affairs'));
  assert.equal(bindings.systemNameZh, '地方见闻');
  assert.equal(bindings.bettaZh, resolveTerm('npc.betta_elm'));
  assert.equal(bindings.bettaZh, '贝妲');
  assert.equal(bindings.southQuayGuildZh, resolveTerm('guild.south_quay'));
  assert.equal(bindings.southQuayGuildZh, '南码头商会');
  assert.equal(bindings.coinclamZh, resolveTerm('fauna.coinclam'));
  assert.equal(bindings.coinclamZh, '铜钱蚌');
  assert.equal(bindings.reedhornZh, resolveTerm('mount.reedhorn'));
  assert.equal(bindings.reedhornZh, '苇角鹿');
  assert.equal(bindings.underlandCookingZh, resolveTerm('system.underland_cooking'));
  assert.equal(bindings.underlandCookingZh, '地下料理');
  assert.equal(bindings.veinsilverZh, resolveTerm('material.veinsilver'));
  assert.equal(bindings.veinsilverZh, '青纹银');
  assert.equal(bindings.deepwellZh, resolveTerm('landmark.deepwell'));
  assert.equal(bindings.deepwellZh, '深井');
  assert.equal(bindings.bellbackZh, resolveTerm('boss.bellback'));
  assert.equal(bindings.bellbackZh, '钟背猪');
  assert.equal(bindings.glassrayZh, resolveTerm('boss.glassray'));
  assert.equal(bindings.glassrayZh, '玻璃鳐');
  assert.equal(bindings.ridgeCrabZh, resolveTerm('boss.ridge_crab'));
  assert.equal(bindings.ridgeCrabZh, '搬山蟹');
  assert.equal(bindings.longbayCoastZh, resolveTerm('region.longbay_coast'));
  assert.equal(bindings.dawncrestZh, resolveTerm('city.dawncrest'));
  assert.equal(bindings.clifferryFolkZh, resolveTerm('race.clifferry_folk'));
  assert.equal(bindings.clifferryCityZh, resolveTerm('city.clifferry'));
  assert.equal(bindings.dreammothZh, resolveTerm('creature.dreammoth'));
  assert.equal(bindings.glassbackZh, resolveTerm('creature.glassback'));
  assert.equal(bindings.underlandsZh, resolveTerm('region.underlands'));
  assert.equal(bindings.orenZh, resolveTerm('npc.oren_hale'));
  assert.equal(bindings.ottoZh, resolveTerm('npc.otto_renn'));
  assert.equal(bindings.franZh, resolveTerm('npc.fran_maret'));
  assert.equal(bindings.rudaZh, resolveTerm('npc.ruda_pell'));
  assert.equal(bindings.pennZh, resolveTerm('npc.penn_alder'));

  for (const sym of BASELINE_98_EXPORTS) {
    assert.ok(sym in EncountersModule, `Missing baseline export: ${sym}`);
  }
  assert.equal(
    EncountersModule.RegionalAffairsEncountersAndWorldEvents,
    EncountersModule.LogHorizonEncounterDirector
  );
  assert.equal(
    EncountersModule.RegionalAffairsEncounterDirector,
    EncountersModule.LogHorizonEncounterDirector
  );
  assert.equal(EncountersModule.default, EncountersModule.LogHorizonEncounterDirector);
  assert.equal(typeof EncountersModule.createRegionalAffairsEncounterDirector, 'function');
  const aliasDirector = EncountersModule.createRegionalAffairsEncounterDirector({
    seed: 20261213,
    autoSpawnStarterEncounters: false,
  });
  assert.ok(aliasDirector instanceof EncountersModule.RegionalAffairsEncountersAndWorldEvents);
});

test('W6-B10c: all arena, encounter, world-event, and choice display names are concise 4..10 CJK short names', () => {
  const {
    WORLD_ARENA_LIST,
    WORLD_ENCOUNTERS_CATALOG,
    V18_ISEKAI_WORLD_EVENTS,
    V19_DYNAMIC_WORLD_EVENTS_18,
  } = EncountersModule;

  assert.ok(WORLD_ARENA_LIST.length >= 32, 'Must preserve all 32 WorldArenaArchetypeBase arenas');
  for (const arena of WORLD_ARENA_LIST) {
    const len = countCjk(arena.nameZh);
    assert.ok(
      len >= 4 && len <= 10,
      `Arena ${arena.id} nameZh "${arena.nameZh}" has ${len} CJK chars (expected 4..10)`
    );
  }

  assert.ok(WORLD_ENCOUNTERS_CATALOG.length >= 90, 'Must preserve full encounters catalog');
  for (const enc of WORLD_ENCOUNTERS_CATALOG) {
    const titleLen = countCjk(enc.titleZh);
    assert.ok(
      titleLen >= 4 && titleLen <= 10,
      `Encounter ${enc.id} titleZh "${enc.titleZh}" has ${titleLen} CJK chars (expected 4..10)`
    );
    assert.ok(
      String(enc.subtitleZh || enc.summaryZh || enc.narrative || '').length > 0,
      `Encounter ${enc.id} must retain detailed description/narrative fields`
    );
    for (const choice of enc.choices || []) {
      const choiceLen = countCjk(choice.labelZh);
      assert.ok(
        choiceLen >= 4 && choiceLen <= 10,
        `Encounter ${enc.id} choice ${choice.id} labelZh "${choice.labelZh}" has ${choiceLen} CJK chars (expected 4..10)`
      );
    }
  }

  for (const evt of [...V18_ISEKAI_WORLD_EVENTS, ...V19_DYNAMIC_WORLD_EVENTS_18]) {
    const titleLen = countCjk(evt.titleZh);
    assert.ok(
      titleLen >= 4 && titleLen <= 10,
      `WorldEvent ${evt.id} titleZh "${evt.titleZh}" has ${titleLen} CJK chars (expected 4..10)`
    );
    for (const choice of evt.choices || []) {
      const choiceLen = countCjk(choice.labelZh);
      assert.ok(
        choiceLen >= 4 && choiceLen <= 10,
        `WorldEvent ${evt.id} choice ${choice.id} labelZh "${choice.labelZh}" has ${choiceLen} CJK chars (expected 4..10)`
      );
    }
  }

  // Verify every exact nameZh / titleZh / labelZh string literal in source is <= 10 CJK
  const source = fs.readFileSync(TARGET_ABS_PATH, 'utf8');
  const exactFieldRe = /(?:^|[^a-zA-Z0-9_])(?:"?(?:nameZh|titleZh|labelZh)"?)\s*:\s*(['"`])((?:\\.|(?!\1)[^\\\r\n])*)\1/g;
  let match;
  let checkedLiterals = 0;
  while ((match = exactFieldRe.exec(source)) !== null) {
    checkedLiterals += 1;
    const len = countCjk(match[2]);
    assert.ok(
      len <= 10,
      `Source literal "${match[2]}" has ${len} CJK chars (must be <= 10, well under 18 warn threshold)`
    );
  }
  assert.ok(checkedLiterals >= 800, `Expected >= 800 checked literals, got ${checkedLiterals}`);
});

test('W6-B10c: WorldArenaArchetypeBase query, spatial calibration, 3D mesh construction, and encounter resolution work intact', () => {
  const {
    WorldArenaArchetypeBase,
    WORLD_ARENA_LIST,
    WORLD_ARENA_BY_ID,
    WORLD_ENCOUNTERS_CATALOG,
    ensureEncountersCalibrated,
    selectWorldArenaForEncounter,
    buildWorldArena3D,
    buildEncounterBeacon3DMesh,
    resolveEncounterChoice,
    createRegionalAffairsEncounterDirector,
  } = EncountersModule;

  ensureEncountersCalibrated();

  assert.ok(WORLD_ARENA_BY_ID instanceof Map, 'WORLD_ARENA_BY_ID must remain a Map');
  for (const arena of WORLD_ARENA_LIST) {
    assert.ok(
      arena instanceof WorldArenaArchetypeBase,
      `Arena ${arena.id} must extend WorldArenaArchetypeBase`
    );
    assert.equal(WORLD_ARENA_BY_ID.get(arena.id), arena);
  }

  const sampleEncounter = WORLD_ENCOUNTERS_CATALOG[0];
  assert.ok(Number.isFinite(sampleEncounter.worldPos?.x) && Number.isFinite(sampleEncounter.worldPos?.z));

  const selectedArena = selectWorldArenaForEncounter(sampleEncounter);
  assert.ok(selectedArena instanceof WorldArenaArchetypeBase);

  const builtArena = buildWorldArena3D(selectedArena.id, null, {
    seed: 20261213,
    encounter: sampleEncounter,
  });
  const arenaRoot = builtArena?.group || builtArena;
  assert.ok(arenaRoot && arenaRoot.isObject3D, 'buildWorldArena3D must build a valid THREE.Object3D');
  assert.ok(arenaRoot.children.length > 0, '3D arena root must contain micro-voxel geometry children');

  const beaconMesh = buildEncounterBeacon3DMesh(sampleEncounter, null, { beaconOnly: true });
  const beaconRoot = beaconMesh?.group || beaconMesh;
  assert.ok(beaconRoot && beaconRoot.isObject3D, 'buildEncounterBeacon3DMesh must return a THREE.Object3D');

  const firstChoice = sampleEncounter.choices[0];
  const outcome = resolveEncounterChoice(sampleEncounter.id, firstChoice.id, {
    guildRank: 'A',
    gold: 5000,
    skills: { cooking: 10, diplomacy: 10, tactics: 10, alchemy: 10 },
    inventory: [],
  });
  assert.ok(outcome && typeof outcome === 'object', 'resolveEncounterChoice must return a structured outcome');

  const director = createRegionalAffairsEncounterDirector({ seed: 20261213 });
  assert.ok(director, 'createRegionalAffairsEncounterDirector must instantiate director');
});
