/**
 * @file tests/wp/W6-B6/birthplace-17races-8origins-3seeds.test.js
 * Comprehensive automated verification suite for Wave 6 W6-B6:
 * - 3 distinct seeds x 17 playable races x 8 origins (408 combinations) + Underlands subraces
 *   (drow, duergar, deep_gnome) and lexicon aliases (firbolg, tabaxi)
 * - 100% SpawnSafetyValidator compliance (dry land above sea level, gentle slope, outside 5
 *   hostile dark faction domains, outside sunken labyrinth shafts)
 * - 0% funneled into legacy hardcoded Mill Gorge (0,0) / (-5.4, 4.6) 45m radius
 * - Authentic cultural dispersion across Four Realms, Clifferry Coast, Saltlamp Seven-River Vales,
 *   Southbay Ports, Galesteppe Nomad Camp, and Underlands Threshold Gate
 * - 'random_anywhere' free-roam mode & 'custom_homeland' cross-culture choice
 * - Zero-edit src/main.js penetration (`const snap = draft.getSnapshot(); CharacterFactory.create(snap.character)`)
 *   and SaveEnvelope.extensions.startingRegionContext contract validation
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  validateCharacterRecord,
  validateSaveEnvelope,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { EXPANDED_PLAYABLE_RACES } from '../../../src/rules/expansions/PlayableRacesAndMorphs.js';
import { ORIGIN_BACKGROUNDS_8 } from '../../../src/systems/CharacterCreationAndFaceMorph3D.js';
import { SEA_LEVEL_Y, getSharedMacroWorldGraph } from '../../../src/world/MacroWorldGraph.js';
import { CampaignDraft } from '../../../src/app/CampaignDraft.js';
import { CampaignFactory, CharacterFactory } from '../../../src/app/CampaignFactory.js';
import {
  BIRTH_MODES,
  HOMELAND_CATALOG,
  MILL_GORGE_EXCLUSION_RADIUS_M,
  previewHomelandChoice,
  resolveBirthplace,
  validateSpawnCandidate,
  validateStartingRegionContext,
} from '../../../src/worldgen/birth/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

const THREE_SEEDS = Object.freeze([
  'CINDER-1001-CROWN',
  'CINDER-4096-ANVIL',
  'CINDER-8848-VERDANT',
]);

test('T(W6-B6)-1: 3 seeds x 17 playable races x 8 origins (408 combinations) + Underlands subraces 100% pass SpawnSafetyValidator with 0% Mill Gorge funnel', () => {
  const raceIds = Object.keys(EXPANDED_PLAYABLE_RACES);
  assert.equal(raceIds.length, 17, 'Expected all 17 playable races in EXPANDED_PLAYABLE_RACES');
  assert.equal(ORIGIN_BACKGROUNDS_8.length, 8, 'Expected all 8 canonical origins');
  assert.ok(HOMELAND_CATALOG.filter((h) => h.allowInRecommended).length >= 10);

  let totalChecked = 0;
  let millGorgeHits = 0;
  const homelandHitCounts = new Map();
  const distinctSettlementsUsed = new Set();

  for (const seed of THREE_SEEDS) {
    const graph = getSharedMacroWorldGraph(seed);

    for (const raceId of raceIds) {
      for (const origin of ORIGIN_BACKGROUNDS_8) {
        const res = resolveBirthplace({
          seed,
          raceId,
          originId: origin.id,
          birthMode: 'recommended_homeland',
        });

        totalChecked += 1;
        homelandHitCounts.set(res.homelandId, (homelandHitCounts.get(res.homelandId) || 0) + 1);
        distinctSettlementsUsed.add(`${seed}:${res.startingRegionContext.settlementId}`);

        // 1. Hard physical & Lv.1 safety verification against live MacroWorldGraph
        assert.equal(
          res.safetyReport.ok,
          true,
          `Safety failed for (${seed}, ${raceId}, ${origin.id}): ${JSON.stringify(res.safetyReport)}`
        );
        const independentSafety = validateSpawnCandidate(
          graph,
          res.spawnWorldPos.x,
          res.spawnWorldPos.z
        );
        assert.equal(independentSafety.ok, true);
        assert.ok(res.spawnWorldPos.y > SEA_LEVEL_Y + 0.4);

        // 2. Strictly 0% in legacy (0,0) / (-5.4, 4.6) Mill Gorge 45m funnel
        const distToMillGorge = Math.hypot(res.spawnWorldPos.x, res.spawnWorldPos.z);
        const distToLegacyFallback = Math.hypot(
          res.spawnWorldPos.x - -5.4,
          res.spawnWorldPos.z - 4.6
        );
        if (distToMillGorge < MILL_GORGE_EXCLUSION_RADIUS_M || distToLegacyFallback < 20) {
          millGorgeHits += 1;
        }
        assert.ok(
          distToMillGorge >= MILL_GORGE_EXCLUSION_RADIUS_M,
          `(${seed}, ${raceId}, ${origin.id}) landed inside Mill Gorge exclusion zone: (${res.spawnWorldPos.x}, ${res.spawnWorldPos.z})`
        );

        // 3. Valid StartingRegionContext & 2-3 grounded Lv.1 starting opportunities
        const ctxCheck = validateStartingRegionContext(res.startingRegionContext);
        assert.equal(ctxCheck.ok, true, JSON.stringify(ctxCheck.errors));
        assert.ok(
          res.startingRegionContext.startingOpportunities.length >= 2 &&
            res.startingRegionContext.startingOpportunities.length <= 3
        );
      }
    }

    // 4. Verify cultural homeland routing for iconic lineages & subraces on this seed
    const dwarfSmith = resolveBirthplace({
      seed,
      raceId: 'dwarf',
      originId: 'origin_smith_apprentice',
    });
    assert.equal(dwarfSmith.homelandId, 'homeland_copperanvil_forge');

    const elfScout = resolveBirthplace({
      seed,
      raceId: 'elf',
      subraceId: 'wood_elf',
      originId: 'origin_woodland_scout',
    });
    assert.equal(elfScout.homelandId, 'homeland_emeraldbough_glade');

    const halfOrcHunter = resolveBirthplace({
      seed,
      raceId: 'half_orc',
      originId: 'origin_border_hunter',
    });
    assert.equal(halfOrcHunter.homelandId, 'homeland_ironthorn_march');

    const goliathHunter = resolveBirthplace({
      seed,
      raceId: 'goliath',
      originId: 'origin_border_hunter',
    });
    assert.equal(goliathHunter.homelandId, 'homeland_ironthorn_march');

    const humanScholar = resolveBirthplace({
      seed,
      raceId: 'human',
      originId: 'origin_street_urchin',
    });
    assert.equal(humanScholar.homelandId, 'homeland_morningstar_capital');

    const clifferryFolk = resolveBirthplace({
      seed,
      raceId: 'githyanki',
      originId: 'origin_south_sea_sailor',
    });
    assert.equal(clifferryFolk.homelandId, 'homeland_clifferry_coast');

    const lampborn = resolveBirthplace({
      seed,
      raceId: 'aasimar',
      originId: 'origin_fallen_scholar',
    });
    assert.equal(lampborn.homelandId, 'homeland_saltlamp_vales');

    const catfolkTrader = resolveBirthplace({
      seed,
      raceId: 'beastkin_ambercat_scout',
      originId: 'origin_caravan_clerk',
    });
    assert.equal(catfolkTrader.homelandId, 'homeland_southbay_freeport');

    // Underlands subraces (drow, duergar, deep_gnome) + woodland_giant/firbolg & tabaxi aliases
    for (const [rId, subId] of [
      ['elf', 'drow'],
      ['dwarf', 'duergar'],
      ['gnome', 'deep_gnome'],
    ]) {
      const underRes = resolveBirthplace({
        seed,
        raceId: rId,
        subraceId: subId,
        originId: 'origin_caravan_clerk',
      });
      assert.equal(underRes.homelandId, 'homeland_underlands_gate');
      assert.equal(underRes.safetyReport.ok, true);
    }

    const firbolgRes = resolveBirthplace({
      seed,
      raceId: 'firbolg',
      originId: 'origin_wandering_herbalist',
    });
    assert.equal(firbolgRes.homelandId, 'homeland_emeraldbough_glade');
    assert.equal(firbolgRes.safetyReport.ok, true);

    const tabaxiRes = resolveBirthplace({
      seed,
      raceId: 'tabaxi',
      originId: 'origin_south_sea_sailor',
    });
    assert.equal(tabaxiRes.homelandId, 'homeland_southbay_freeport');
    assert.equal(tabaxiRes.safetyReport.ok, true);
  }

  assert.equal(totalChecked, 408);
  assert.equal(millGorgeHits, 0);
  // Confirm wide dispersion across at least 9 cultural homelands and 18+ seed-settlement pairs
  assert.ok(homelandHitCounts.size >= 9, `Expected >= 9 active homelands, got ${homelandHitCounts.size}`);
  assert.ok(distinctSettlementsUsed.size >= 18);
});

test('T(W6-B6)-2: random_anywhere free-roam mode & custom_homeland cross-culture choice are deterministic, safe, and free of Mill Gorge funnel', () => {
  const seed = THREE_SEEDS[0];
  const graph = getSharedMacroWorldGraph(seed);
  const randomSettlements = new Set();

  for (const raceId of Object.keys(EXPANDED_PLAYABLE_RACES)) {
    for (const origin of ORIGIN_BACKGROUNDS_8.slice(0, 3)) {
      const resA = resolveBirthplace({
        seed,
        raceId,
        originId: origin.id,
        birthMode: 'random_anywhere',
      });
      const resB = resolveBirthplace({
        seed,
        raceId,
        originId: origin.id,
        birthMode: 'random_anywhere',
      });

      // Deterministic for identical inputs
      assert.deepEqual(resA.spawnWorldPos, resB.spawnWorldPos);
      assert.equal(resA.startingRegionContext.settlementId, resB.startingRegionContext.settlementId);
      assert.equal(resA.startingRegionContext.birthMode, 'random_anywhere');

      // Safe & outside Mill Gorge
      assert.equal(
        validateSpawnCandidate(graph, resA.spawnWorldPos.x, resA.spawnWorldPos.z).ok,
        true
      );
      assert.ok(Math.hypot(resA.spawnWorldPos.x, resA.spawnWorldPos.z) >= MILL_GORGE_EXCLUSION_RADIUS_M);
      randomSettlements.add(resA.startingRegionContext.settlementId);
    }
  }

  // Random free-roam spreads across many distinct settlements across the continent
  assert.ok(
    randomSettlements.size >= 10,
    `Expected random_anywhere to span >= 10 distinct settlements, got ${randomSettlements.size}`
  );

  // Cross-cultural custom_homeland: an Elf raised in Copperanvil mountain forge town
  const elfInCopperanvil = resolveBirthplace({
    seed,
    raceId: 'elf',
    originId: 'origin_smith_apprentice',
    birthMode: 'custom_homeland',
    homelandId: 'homeland_copperanvil_forge',
  });
  assert.equal(elfInCopperanvil.homelandId, 'homeland_copperanvil_forge');
  assert.equal(elfInCopperanvil.startingRegionContext.birthMode, 'custom_homeland');
  assert.equal(elfInCopperanvil.safetyReport.ok, true);

  // Explicit opt-in custom_homeland for homeland_mill_gorge_inn is the ONLY path permitted near Mill Gorge
  const explicitMillGorge = resolveBirthplace({
    seed,
    raceId: 'human',
    originId: 'origin_border_hunter',
    birthMode: 'custom_homeland',
    homelandId: 'homeland_mill_gorge_inn',
  });
  assert.equal(explicitMillGorge.homelandId, 'homeland_mill_gorge_inn');
  assert.equal(explicitMillGorge.safetyReport.ok, true);
});

test('T(W6-B6)-3: CampaignDraft + CharacterFactory.create(snap.character) main.js path penetrates seed without options.seed & persists StartingRegionContext in SaveEnvelope', () => {
  const draft = new CampaignDraft({
    seed: THREE_SEEDS[1],
    difficultyId: 'tactical',
  });

  // Default birthMode is recommended_homeland, homelandId is null
  assert.equal(draft.character.birthMode, 'recommended_homeland');
  assert.equal(draft.character.homelandId, null);

  // Step 1: Dwarf
  draft.updateStep1RaceAndBody({ raceId: 'dwarf', subraceId: 'shield_dwarf' });

  // Instant UI preview runs without building a new MacroWorldGraph
  const t0 = performance.now();
  const preview = draft.getBirthplacePreview();
  const previewElapsedMs = performance.now() - t0;
  assert.ok(previewElapsedMs < 25, `Expected instant UI preview (<25ms), took ${previewElapsedMs}ms`);
  assert.equal(preview.recommendedHomelandId, 'homeland_copperanvil_forge');
  assert.deepEqual(preview.availableBirthModes, BIRTH_MODES);
  assert.ok(preview.selectableHomelands.length >= 10);

  // Step 4: Set custom_homeland -> Southbay Freeport, navigate back & forth 4 -> 1 -> 4 losslessly
  draft.goToStep(4);
  draft.updateStep4OriginAndIdentity({
    originId: 'origin_south_sea_sailor',
    birthMode: 'custom_homeland',
    homelandId: 'homeland_southbay_freeport',
    name: '海砧巴林',
  });
  assert.equal(draft.validateStep(4).ok, true);

  draft.prevStep();
  draft.prevStep();
  draft.prevStep();
  assert.equal(draft.currentStep, 1);
  draft.goToStep(4);
  assert.equal(draft.character.birthMode, 'custom_homeland');
  assert.equal(draft.character.homelandId, 'homeland_southbay_freeport');
  assert.equal(draft.character.name, '海砧巴林');

  // Switch back to recommended_homeland via setBirthMode -> homelandId resets to null, Copperanvil active!
  draft.setBirthMode('recommended_homeland');
  assert.equal(draft.character.birthMode, 'recommended_homeland');
  assert.equal(draft.character.homelandId, null);

  // Simulate exact src/main.js:4130-4135 path:
  //   const snap = draft.getSnapshot();
  //   const rec = CharacterFactory.create(snap.character, charOpts);  // NO options.seed passed!
  const snap = draft.getSnapshot();
  const recFromMainPath = CharacterFactory.create(snap.character);
  assert.equal(validateCharacterRecord(recFromMainPath).ok, true);

  const expectedCopperanvil = resolveBirthplace({
    seed: THREE_SEEDS[1],
    raceId: snap.character.raceId,
    subraceId: snap.character.subraceId,
    classId: snap.character.classId,
    originId: snap.character.originId,
    allegianceFactionId: snap.character.allegianceFactionId,
    birthMode: 'recommended_homeland',
  });

  // Exact match with real seed-driven Copperanvil coordinates, NOT (0, 12), (-5.4, 4.6), or static (460, 18, -390)!
  assert.deepEqual(recFromMainPath.spawnWorldPos, expectedCopperanvil.spawnWorldPos);
  assert.notDeepEqual(recFromMainPath.spawnWorldPos, { x: 0, y: 4.5, z: 12 });
  assert.notDeepEqual(recFromMainPath.spawnWorldPos, { x: -5.4, y: 0, z: 4.6 });
  assert.notDeepEqual(recFromMainPath.spawnWorldPos, { x: 460, y: 18, z: -390 });

  // Verify changing seed on CampaignDraft produces a different seed-driven coordinate when finalized
  const draftSeed2 = draft.clone();
  draftSeed2.setSeed(THREE_SEEDS[2]);
  const recSeed2 = CharacterFactory.create(draftSeed2.getSnapshot().character);
  assert.equal(validateCharacterRecord(recSeed2).ok, true);
  assert.ok(Math.hypot(recSeed2.spawnWorldPos.x, recSeed2.spawnWorldPos.z) >= MILL_GORGE_EXCLUSION_RADIUS_M);

  // Verify CampaignFactory.create writes regionId, regionName, and SaveEnvelope.extensions.startingRegionContext
  const campaign = CampaignFactory.create(snap);
  assert.equal(validateSaveEnvelope(campaign.initialSaveEnvelope).ok, true);
  assert.equal(campaign.regionId, expectedCopperanvil.startingRegionContext.regionId);
  assert.equal(campaign.regionName, expectedCopperanvil.startingRegionContext.settlementNameZh);
  assert.equal(campaign.initialSaveEnvelope.world.regionId, campaign.regionId);
  assert.equal(campaign.initialSaveEnvelope.world.regionName, campaign.regionName);

  const persistedCtx = campaign.initialSaveEnvelope.extensions.startingRegionContext;
  assert.ok(persistedCtx, 'SaveEnvelope.extensions.startingRegionContext must be persisted');
  assert.equal(validateStartingRegionContext(persistedCtx).ok, true);
  assert.equal(persistedCtx.homelandId, 'homeland_copperanvil_forge');
  assert.deepEqual(persistedCtx.spawnWorldPos, campaign.character.spawnWorldPos);
});

test('T(W6-B6)-4: All W6-B6 source, test, and handoff files uphold 0 Unicode Emojis and 0 spaced middle dots', () => {
  const relFiles = [
    'src/worldgen/birth/HomelandRegistry.js',
    'src/worldgen/birth/SpawnSafetyValidator.js',
    'src/worldgen/birth/StartingOpportunityGenerator.js',
    'src/worldgen/birth/StartingRegionContext.js',
    'src/worldgen/birth/BirthplaceResolver.js',
    'src/worldgen/birth/index.js',
    'src/app/CampaignDraft.js',
    'src/app/CampaignFactory.js',
    'tests/wp/W6-B6/birthplace-17races-8origins-3seeds.test.js',
  ];

  const handoffAbs = path.join(REPO_ROOT, 'docs/engineering/handoffs/W6-B6.md');
  if (fs.existsSync(handoffAbs)) {
    relFiles.push('docs/engineering/handoffs/W6-B6.md');
  }

  for (const rel of relFiles) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const check = validateTextHygiene(content, rel);
    assert.equal(
      check.ok,
      true,
      `Text hygiene violation in ${rel}: ${JSON.stringify(check.errors)}`
    );
  }

  // Also ensure previewHomelandChoice output passes text hygiene across all 10 primary homelands
  for (const homeland of HOMELAND_CATALOG) {
    const prev = previewHomelandChoice({
      birthMode: 'custom_homeland',
      homelandId: homeland.homelandId,
    });
    assert.equal(validateTextHygiene(prev, homeland.homelandId).ok, true);
  }
});
