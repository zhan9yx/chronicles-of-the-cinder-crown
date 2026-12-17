import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as professionCatalogModule from '../src/domain/professions/ProfessionCatalog.js';
import { professionCatalog } from '../src/domain/professions/ProfessionCatalog.js';
import { CRAFT_PROFESSIONS_CATALOG } from '../src/domain/population/HouseholdGraphGenerator.js';
import { decisionSelf } from '../src/ai/ActorDisposition.js';
import { NPC_LIFE_OCCUPATION_CATALOG } from '../src/systems/HiddenAffinityAndNpcLifeAI.js';
import {
  PREMISES_STAFF_ROLES_LIST,
  V19_SPECIALIST_STAFF_ROLES_CATALOG,
} from '../src/systems/LeasablePremisesAndShopkeeping3D.js';
import { PRODUCTION_DOMAINS } from '../src/domain/economy/ProductionService.js';
import { DEFAULT_REWARD_DEFINITIONS } from '../src/core/RewardCatalog.js';
import { worldLayers, worldRegistry } from '../src/content/world_registry/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function extractUnexportedObjectKeys(relPath, constName) {
  const source = fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
  const lines = source.split(/\r?\n/);
  const startIdx = lines.findIndex((line) => line.includes(`const ${constName} = Object.freeze({`));
  assert.ok(startIdx >= 0, `Could not locate ${constName} in ${relPath}`);
  let depth = 0;
  let started = false;
  const keys = [];
  for (let i = startIdx; i < lines.length; i += 1) {
    const line = lines[i];
    if (depth === 1) {
      const match = line.match(/^\s{2}([a-z][a-z0-9_]*)\s*:\s*Object\.freeze\(/);
      if (match) keys.push(match[1]);
    }
    for (const ch of line) {
      if (ch === '{') {
        depth += 1;
        started = true;
      } else if (ch === '}') {
        depth -= 1;
      }
    }
    if (started && depth === 0) break;
  }
  return keys;
}

function collectRealSixSourceSnapshot() {
  const household = Object.keys(CRAFT_PROFESSIONS_CATALOG);
  const actorDisposition = extractUnexportedObjectKeys(
    'src/ai/ActorDisposition.js',
    'PROFESSION_PROFILES'
  );
  const npcLifeOccupation = Object.keys(NPC_LIFE_OCCUPATION_CATALOG);
  const premisesStaffRole = PREMISES_STAFF_ROLES_LIST.map((role) => role.id);
  const productionDomain = [...PRODUCTION_DOMAINS];
  const rewardCatalog = [
    ...new Set(
      DEFAULT_REWARD_DEFINITIONS.filter(
        (def) => def.category === 'skill_art' && typeof def.skillSpec?.professionId === 'string'
      ).map((def) => def.skillSpec.professionId.trim())
    ),
  ];

  return {
    household,
    actor_disposition: actorDisposition,
    npc_life_occupation: npcLifeOccupation,
    premises_staff_role: premisesStaffRole,
    production_domain: productionDomain,
    reward_catalog: rewardCatalog,
  };
}

function assertDeeplyFrozen(value, seen = new Set(), label = 'root') {
  if (value === null || typeof value !== 'object') return;
  if (seen.has(value)) return;
  seen.add(value);
  assert.equal(Object.isFrozen(value), true, `${label} must be frozen`);
  for (const key of Object.keys(value)) {
    assertDeeplyFrozen(value[key], seen, `${label}.${key}`);
  }
}

test('ProfessionCatalog exports only professionCatalog, is pure data, and keeps seven world layers', () => {
  assert.deepEqual(Object.keys(professionCatalogModule), ['professionCatalog']);

  const catalogSrc = fs.readFileSync(
    path.join(REPO_ROOT, 'src/domain/professions/ProfessionCatalog.js'),
    'utf8'
  );
  const withoutComments = catalogSrc
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');
  assert.equal(/\bimport\s/.test(withoutComments), false, 'Must not contain static imports');
  assert.equal(/\bimport\s*\(/.test(withoutComments), false, 'Must not contain dynamic imports');
  assert.equal(/\brequire\s*\(/.test(withoutComments), false, 'Must not contain require calls');

  const registryDir = path.join(REPO_ROOT, 'src/content/world_registry');
  const registryFiles = fs
    .readdirSync(registryDir, { recursive: true })
    .filter((entry) => String(entry).endsWith('.json'))
    .map((entry) => String(entry).split(path.sep).join('/'))
    .sort();
  assert.deepEqual(registryFiles, [
    '00_foundation/common.json',
    '10_habitats/terrain.json',
    '20_ecology/species.json',
    '30_goods/materials.json',
    '30_goods/supplies.json',
    '40_local/places.json',
    '40_local/quests.json',
  ]);
});

test('professionCatalog is deeply frozen and rejects mutation', () => {
  assertDeeplyFrozen(professionCatalog);
  assert.throws(() => {
    professionCatalog.version = 2;
  }, TypeError);
  assert.throws(() => {
    professionCatalog.activatableIds.push('smithing');
  }, TypeError);
  assert.throws(() => {
    professionCatalog.professions.cooking.activatable = false;
  }, TypeError);
  const retired = professionCatalog.resolve({ source: 'household', id: 'retired_tailor' });
  assert.throws(() => {
    retired.qualification.canOccupyWorkplace = true;
  }, TypeError);
  const cook = professionCatalog.resolve({ source: 'premises_staff_role', id: 'cook' });
  assert.throws(() => {
    cook.qualification.requiredProfessions.push('baking');
  }, TypeError);
});

test('auditSources reconciles every entry across all six real repository tables with zero drift', () => {
  const actual = collectRealSixSourceSnapshot();

  assert.equal(actual.household.length, 18);
  assert.equal(actual.actor_disposition.length, 20);
  // Plan section 4.1 cites 16 from research doc 05; the real b110dd5 table holds 30 entries.
  assert.equal(actual.npc_life_occupation.length, 30);
  assert.equal(actual.premises_staff_role.length, 6);
  assert.equal(actual.production_domain.length, 6);
  assert.equal(actual.reward_catalog.length, 5);

  // Cross-check unexported ActorDisposition profiles against live decisionSelf baselines.
  const neutral = decisionSelf({ base: { id: 'probe_neutral', kind: 'actor', worldId: 'local' } });
  assert.equal(typeof neutral.key, 'string');
  for (const probeId of ['guard', 'merchant', 'blacksmith']) {
    const withProf = decisionSelf({
      base: { id: `probe_${probeId}`, kind: 'actor', worldId: 'local', professionId: probeId },
    });
    assert.equal(typeof withProf.key, 'string');
    assert.notDeepEqual(withProf.values, neutral.values);
  }
  const unknownBaseline = decisionSelf({
    base: {
      id: 'probe_unknown',
      kind: 'actor',
      worldId: 'local',
      professionId: 'not_a_real_profile',
    },
  });
  assert.deepEqual(unknownBaseline.values, neutral.values);

  const report = professionCatalog.auditSources(actual);
  assert.equal(
    report.ok,
    true,
    `Source drift detected. Unmapped: ${JSON.stringify(report.unmappedIds)}, Stale: ${JSON.stringify(report.staleIds)}, Errors: ${JSON.stringify(report.errors)}`
  );
  assert.equal(report.totalUnmapped, 0);
  assert.equal(report.totalStale, 0);
  assert.deepEqual(report.unmappedIds, []);
  assert.deepEqual(report.staleIds, []);
  assert.deepEqual(report.errors, []);

  // Verify all five declared entry kinds appear across the real catalog.
  const seenKinds = new Set();
  let totalEntries = 0;
  for (const source of professionCatalog.sources) {
    const rows = professionCatalog.listEntries(source);
    assert.ok(Array.isArray(rows));
    totalEntries += rows.length;
    for (const row of rows) {
      seenKinds.add(row.kind);
    }
  }
  assert.equal(totalEntries, 85);
  assert.deepEqual([...seenKinds].sort(), [...professionCatalog.kinds]);

  // Verify ambiguous and pending_review listings match catalog expectations.
  assert.deepEqual(report.bySource.npc_life_occupation.pendingReview, [
    'florist_dyer',
    'luthier_apprentice',
    'old_net_mender',
    'stone_mason_yardman',
  ]);
  assert.deepEqual(report.bySource.premises_staff_role.ambiguous, ['artisan']);
  assert.deepEqual(report.bySource.production_domain.pendingReview, ['crafting', 'farming']);
  assert.deepEqual(report.bySource.reward_catalog.ambiguous, ['masonry_farming']);
});

test('auditSources names every unmapped, stale, duplicate, and invalid source ID', () => {
  const actual = collectRealSixSourceSnapshot();
  const specialistRoles = Object.keys(V19_SPECIALIST_STAFF_ROLES_CATALOG).sort();
  assert.deepEqual(specialistRoles, ['bard', 'carpenter', 'tailor_florist']);

  const drifted = {
    ...actual,
    household: actual.household.filter((id) => id !== 'miller').concat(['ghost_weaver']),
    premises_staff_role: [...actual.premises_staff_role, ...specialistRoles],
  };
  const report = professionCatalog.auditSources(drifted);
  assert.equal(report.ok, false);
  assert.equal(report.totalUnmapped, 4);
  assert.equal(report.totalStale, 1);
  assert.deepEqual(report.bySource.household.unmapped, ['ghost_weaver']);
  assert.deepEqual(report.bySource.household.stale, ['miller']);
  assert.deepEqual(report.bySource.premises_staff_role.unmapped, [
    'bard',
    'carpenter',
    'tailor_florist',
  ]);
  assert.deepEqual(
    report.unmappedIds.map((item) => `${item.source}:${item.id}`),
    [
      'household:ghost_weaver',
      'premises_staff_role:bard',
      'premises_staff_role:carpenter',
      'premises_staff_role:tailor_florist',
    ]
  );

  // Missing source, unknown source, duplicate ID, invalid ID, non-array, non-plain snapshot.
  assert.equal(professionCatalog.auditSources(null).ok, false);
  assert.equal(professionCatalog.auditSources([]).ok, false);
  const badSnapshot = {
    ...actual,
    extra_table: ['foo'],
    household: [...actual.household, 'miller', ' bad_space '],
    reward_catalog: 'not_an_array',
  };
  delete badSnapshot.production_domain;
  const badReport = professionCatalog.auditSources(badSnapshot);
  assert.equal(badReport.ok, false);
  const reasons = new Set(badReport.errors.map((e) => e.reason));
  assert.ok(reasons.has('unknown_source'));
  assert.ok(reasons.has('missing_source'));
  assert.ok(reasons.has('duplicate_source_id'));
  assert.ok(reasons.has('invalid_source_id'));
  assert.ok(reasons.has('source_ids_not_array'));
});

test('validateRegistry verifies all roleRefs against real world_registry and rejects missing or wrong-kind cards', () => {
  const viaRegistry = professionCatalog.validateRegistry(worldRegistry);
  assert.equal(viaRegistry.ok, true, JSON.stringify(viaRegistry.errors));
  assert.deepEqual(viaRegistry.errors, []);
  assert.ok(viaRegistry.checkedRefs > 0);
  assert.deepEqual(viaRegistry.uniqueRoleRefs, [
    'alchemist',
    'bard',
    'carpenter',
    'farmer',
    'fisher',
    'herbalist',
    'hunter',
    'innkeeper',
    'miner',
    'peddler',
    'smith',
    'tailor',
  ]);
  for (const ref of viaRegistry.uniqueRoleRefs) {
    const card = worldRegistry.get(ref);
    assert.ok(card && card.id === ref && card.kind === 'role', `Invalid role card ${ref}`);
  }

  const viaArray = professionCatalog.validateRegistry(worldLayers.common);
  assert.equal(viaArray.ok, true);

  // Missing role card.
  const withoutTailor = worldLayers.common.filter((c) => c.id !== 'tailor');
  const missingRes = professionCatalog.validateRegistry(withoutTailor);
  assert.equal(missingRes.ok, false);
  assert.ok(missingRes.errors.some((e) => e.roleRef === 'tailor' && e.reason === 'missing_role_card'));

  // Wrong card kind (e.g. group instead of role).
  const wrongKind = structuredClone(worldLayers.common).map((c) =>
    c.id === 'smith' ? { ...c, kind: 'group' } : c
  );
  const wrongKindRes = professionCatalog.validateRegistry(wrongKind);
  assert.equal(wrongKindRes.ok, false);
  assert.ok(
    wrongKindRes.errors.some(
      (e) => e.roleRef === 'smith' && e.reason === 'invalid_role_card_kind' && e.actualKind === 'group'
    )
  );

  // Alias/ID mismatch on custom registry getter.
  const mismatchRes = professionCatalog.validateRegistry({
    get(id) {
      if (id === 'tailor') return { id: 'aliased_tailor', kind: 'role' };
      return worldRegistry.get(id);
    },
  });
  assert.equal(mismatchRes.ok, false);
  assert.ok(
    mismatchRes.errors.some(
      (e) => e.roleRef === 'tailor' && e.reason === 'role_card_id_mismatch'
    )
  );

  // Duplicate ID and invalid inputs.
  const dupRes = professionCatalog.validateRegistry([
    ...worldLayers.common,
    { id: 'tailor', kind: 'role' },
  ]);
  assert.equal(dupRes.ok, false);
  assert.ok(dupRes.errors.some((e) => e.reason === 'duplicate_registry_card_id'));

  for (const bad of [null, undefined, 'bad', 42, {}]) {
    const res = professionCatalog.validateRegistry(bad);
    assert.equal(res.ok, false);
    assert.equal(res.errors[0].reason, 'invalid_registry');
  }
});

test('first-batch activatable and live-progress professions follow section 4.1 strictly', () => {
  assert.deepEqual(professionCatalog.activatableIds, [
    'cooking',
    'farming',
    'fishing',
    'tailoring',
  ]);
  assert.deepEqual(professionCatalog.liveProgressIds, ['cooking', 'farming', 'fishing']);

  const activatableList = professionCatalog.listProfessions({ activatableOnly: true });
  assert.deepEqual(
    activatableList.map((p) => p.id),
    ['cooking', 'farming', 'fishing', 'tailoring']
  );

  const tailoring = professionCatalog.getProfession('tailoring');
  assert.equal(tailoring.activatable, true);
  assert.equal(tailoring.hasLiveProgress, false);
  assert.equal(tailoring.acceptsProductionXp, false);
  assert.equal(tailoring.progressSource, 'reward_or_resident_identity');

  const cooking = professionCatalog.getProfession('cooking');
  assert.equal(cooking.roleRef, null);
  assert.equal(cooking.hasLiveProgress, true);

  for (const prof of professionCatalog.listProfessions()) {
    if (!professionCatalog.activatableIds.includes(prof.id)) {
      assert.equal(prof.activatable, false);
      assert.equal(prof.hasLiveProgress, false);
      assert.equal(prof.acceptsProductionXp, false);
      assert.equal(prof.progressSource, 'none');
      assert.equal(professionCatalog.isActivatable(prof.id), false);
    } else {
      assert.equal(professionCatalog.isActivatable(prof.id), true);
    }
  }

  assert.equal(professionCatalog.getProfession('unknown'), null);
  assert.equal(professionCatalog.getProfession(' cooking '), null);
  assert.equal(professionCatalog.getProfession('__proto__'), null);
  assert.equal(professionCatalog.listEntries('unknown_source'), null);
  assert.equal(professionCatalog.listProfessions({ activatableOnly: 'yes' }), null);
  assert.equal(professionCatalog.listProfessions({ extra: true }), null);
  assert.equal(professionCatalog.listProfessions([]), null);
});

test('reference exemplars: retired vs apprentice tailor, staff roles, disposition baselines, and innkeeper separation', () => {
  // Retired and apprentice tailors share tailoring craft while keeping seniority and workplace slot distinct.
  const retired = professionCatalog.resolve({ source: 'household', id: 'retired_tailor' });
  const apprentice = professionCatalog.resolve({ source: 'household', id: 'apprentice_tailor' });
  assert.equal(retired.ok, true);
  assert.equal(retired.kind, 'seniority');
  assert.equal(retired.professionId, 'tailoring');
  assert.equal(retired.roleRef, 'tailor');
  assert.equal(retired.legacyId, 'retired_tailor');
  assert.equal(retired.qualification.seniority, 'retired');
  assert.equal(retired.qualification.grantsCraftSkill, true);
  assert.equal(retired.qualification.canAdviseCraft, true);
  assert.equal(retired.qualification.canOccupyWorkplace, false);
  assert.equal(retired.qualification.grantsHiringRight, false);

  assert.equal(apprentice.ok, true);
  assert.equal(apprentice.kind, 'seniority');
  assert.equal(apprentice.professionId, 'tailoring');
  assert.equal(apprentice.roleRef, 'tailor');
  assert.equal(apprentice.legacyId, 'apprentice_tailor');
  assert.equal(apprentice.qualification.seniority, 'apprentice');
  assert.equal(apprentice.qualification.grantsCraftSkill, true);
  assert.equal(apprentice.qualification.canAdviseCraft, true);
  assert.equal(apprentice.qualification.canOccupyWorkplace, true);

  // Staff roles never auto-grant crafting or hiring rights.
  for (const role of PREMISES_STAFF_ROLES_LIST) {
    const res = professionCatalog.resolve({ source: 'premises_staff_role', id: role.id });
    assert.equal(res.ok, true);
    assert.equal(res.kind, 'role_only');
    assert.equal(res.professionId, null);
    assert.equal(res.qualification.grantsCraftSkill, false);
    assert.equal(res.qualification.grantsHiringRight, false);
    assert.equal(res.qualification.requiresOnDuty, true);
  }
  const cookRole = professionCatalog.resolve({ source: 'premises_staff_role', id: 'cook' });
  assert.deepEqual(cookRole.qualification.requiredProfessions, ['cooking']);
  assert.equal(cookRole.roleRef, null);
  const clerkRole = professionCatalog.resolve({ source: 'premises_staff_role', id: 'clerk' });
  assert.deepEqual(clerkRole.qualification.requiredProfessions, []);
  const artisanRole = professionCatalog.resolve({ source: 'premises_staff_role', id: 'artisan' });
  assert.equal(artisanRole.ambiguous, true);
  assert.deepEqual(artisanRole.qualification.candidateProfessions, ['smithing', 'alchemy']);

  // ActorDisposition baselines remain strictly legacy_only with zero craft or hiring inference.
  const hhSmith = professionCatalog.resolve({ source: 'household', id: 'blacksmith' });
  const dispSmith = professionCatalog.resolve({ source: 'actor_disposition', id: 'blacksmith' });
  assert.equal(hhSmith.kind, 'exact');
  assert.equal(hhSmith.professionId, 'smithing');
  assert.equal(hhSmith.qualification.grantsCraftSkill, true);
  assert.equal(dispSmith.kind, 'legacy_only');
  assert.equal(dispSmith.professionId, null);
  assert.equal(dispSmith.qualification.grantsCraftSkill, false);
  for (const extraId of ['guard', 'merchant', 'retired_tailor']) {
    const disp = professionCatalog.resolve({ source: 'actor_disposition', id: extraId });
    assert.equal(disp.ok, true);
    assert.equal(disp.kind, 'legacy_only');
    assert.equal(disp.professionId, null);
    assert.equal(disp.qualification.grantsCraftSkill, false);
    assert.equal(disp.qualification.grantsHiringRight, false);
  }

  // Innkeeper never substitutes for cook; tavern posts do not grant cooking.
  const tavernKeeper = professionCatalog.resolve({ source: 'household', id: 'tavern_keeper' });
  assert.equal(tavernKeeper.kind, 'role_only');
  assert.equal(tavernKeeper.professionId, null);
  assert.equal(tavernKeeper.roleRef, 'innkeeper');
  const tavernLandlady = professionCatalog.resolve({
    source: 'npc_life_occupation',
    id: 'tavern_landlady',
  });
  assert.equal(tavernLandlady.kind, 'role_only');
  assert.equal(tavernLandlady.professionId, null);
  assert.equal(tavernLandlady.roleRef, 'innkeeper');
  const geoCook = professionCatalog.resolve({
    source: 'npc_life_occupation',
    id: 'subterranean_geothermal_cook',
  });
  assert.equal(geoCook.kind, 'exact');
  assert.equal(geoCook.professionId, 'cooking');
  assert.equal(geoCook.roleRef, null);

  // NPC life occupations: clerk post, seniority, legacy-only, ambiguous.
  const apothecaryClerk = professionCatalog.resolve({
    source: 'npc_life_occupation',
    id: 'apothecary_alchemist_clerk',
  });
  assert.equal(apothecaryClerk.kind, 'role_only');
  assert.equal(apothecaryClerk.professionId, null);
  assert.equal(apothecaryClerk.qualification.grantsCraftSkill, false);

  const herbalistGranny = professionCatalog.resolve({
    source: 'npc_life_occupation',
    id: 'herbalist_granny',
  });
  assert.equal(herbalistGranny.kind, 'seniority');
  assert.equal(herbalistGranny.professionId, 'herbalism');
  assert.equal(herbalistGranny.qualification.seniority, 'elder');

  const urchin = professionCatalog.resolve({
    source: 'npc_life_occupation',
    id: 'street_urchin_child',
  });
  assert.equal(urchin.kind, 'legacy_only');
  assert.equal(urchin.professionId, null);

  const oldNetMender = professionCatalog.resolve({
    source: 'npc_life_occupation',
    id: 'old_net_mender',
  });
  assert.equal(oldNetMender.kind, 'pending_review');
  assert.equal(oldNetMender.professionId, null);
  assert.equal(oldNetMender.ambiguous, true);
  assert.equal(oldNetMender.legacyId, 'old_net_mender');
});

test('production_domain separates shared farming/fishing, husbandry, crafting, and registered stations', () => {
  // Verify registered default station IDs match actual life system defaults.
  const fishCookSrc = fs.readFileSync(
    path.join(REPO_ROOT, 'src/systems/FishingAndCookingSystem.js'),
    'utf8'
  );
  const farmSrc = fs.readFileSync(
    path.join(REPO_ROOT, 'src/systems/FarmingAndHusbandry3D.js'),
    'utf8'
  );
  assert.ok(fishCookSrc.includes("'station_fishing_waterside'"));
  assert.ok(fishCookSrc.includes("'station_campfire_hearth'"));
  assert.ok(farmSrc.includes("'station_homestead_farm'"));

  // Bare farming and crafting require disambiguation.
  const bareFarming = professionCatalog.resolve({ source: 'production_domain', id: 'farming' });
  assert.equal(bareFarming.ok, true);
  assert.equal(bareFarming.kind, 'pending_review');
  assert.equal(bareFarming.professionId, null);
  assert.equal(bareFarming.ambiguous, true);

  const bareCrafting = professionCatalog.resolve({ source: 'production_domain', id: 'crafting' });
  assert.equal(bareCrafting.ok, true);
  assert.equal(bareCrafting.kind, 'pending_review');
  assert.equal(bareCrafting.professionId, null);
  assert.equal(bareCrafting.ambiguous, true);

  // Fishing station borrows farming domain but resolves to fishing.
  for (const query of [
    { source: 'production_domain', id: 'farming', stationId: 'station_fishing_waterside' },
    { source: 'production_domain', id: 'farming', operation: 'fish_catch' },
    {
      source: 'production_domain',
      id: 'farming',
      operation: 'fishing',
      stationId: 'station_fishing_waterside',
    },
  ]) {
    const res = professionCatalog.resolve(query);
    assert.equal(res.ok, true);
    assert.equal(res.kind, 'exact');
    assert.equal(res.professionId, 'fishing');
    assert.equal(res.roleRef, 'fisher');
    assert.equal(res.qualification.acceptsProductionXp, true);
  }

  // Crop harvest and husbandry both resolve to farming.
  for (const query of [
    { source: 'production_domain', id: 'farming', stationId: 'station_homestead_farm' },
    { source: 'production_domain', id: 'farming', operation: 'crop_harvest' },
    {
      source: 'production_domain',
      id: 'farming',
      operation: 'husbandry_harvest',
      stationId: 'station_homestead_farm',
    },
    {
      source: 'production_domain',
      id: 'farming',
      operation: 'farm_produce',
      stationId: 'station_custom_plot_07',
    },
  ]) {
    const res = professionCatalog.resolve(query);
    assert.equal(res.ok, true);
    assert.equal(res.kind, 'exact');
    assert.equal(res.professionId, 'farming');
    assert.equal(res.roleRef, 'farmer');
    assert.equal(res.qualification.acceptsProductionXp, true);
  }

  // Unregistered station without operation on ambiguous domain remains pending_review.
  const unregFarm = professionCatalog.resolve({
    source: 'production_domain',
    id: 'farming',
    stationId: 'station_custom_plot_07',
  });
  assert.equal(unregFarm.ok, true);
  assert.equal(unregFarm.kind, 'pending_review');
  assert.equal(unregFarm.professionId, null);
  assert.equal(unregFarm.reason, 'unregistered_station_requires_operation');

  // Cooking resolves cleanly with or without registered hearth station.
  const cook = professionCatalog.resolve({
    source: 'production_domain',
    id: 'cooking',
    operation: 'cook_dish',
    stationId: 'station_campfire_hearth',
  });
  assert.equal(cook.ok, true);
  assert.equal(cook.professionId, 'cooking');
  assert.equal(cook.roleRef, null);
  assert.equal(cook.qualification.acceptsProductionXp, true);

  // Tailoring and unwired domains do not fabricate production XP.
  const tailorOp = professionCatalog.resolve({
    source: 'production_domain',
    id: 'crafting',
    operation: 'sew_garment',
  });
  assert.equal(tailorOp.ok, true);
  assert.equal(tailorOp.professionId, 'tailoring');
  assert.equal(tailorOp.activatable, true);
  assert.equal(tailorOp.qualification.acceptsProductionXp, false);

  for (const query of [
    { source: 'production_domain', id: 'mining' },
    { source: 'production_domain', id: 'metallurgy', operation: 'smelt_ore' },
    { source: 'production_domain', id: 'alchemy', operation: 'brew_potion' },
    { source: 'production_domain', id: 'crafting', operation: 'anvil_forge' },
  ]) {
    const res = professionCatalog.resolve(query);
    assert.equal(res.ok, true);
    assert.equal(res.activatable, false);
    assert.equal(res.qualification.acceptsProductionXp, false);
  }
});

test('reward_catalog preserves compound and non-life keys without splitting and avoids auto-activation', () => {
  const grantSrc = fs.readFileSync(
    path.join(REPO_ROOT, 'src/domain/rewards/RewardGrantService.js'),
    'utf8'
  );
  assert.ok(grantSrc.includes('definition.skillSpec?.professionId'));

  for (const id of ['cooking', 'farming', 'tailoring']) {
    const res = professionCatalog.resolve({ source: 'reward_catalog', id });
    assert.equal(res.ok, true);
    assert.equal(res.kind, 'exact');
    assert.equal(res.professionId, id);
    assert.equal(res.qualification.autoActivate, false);
    assert.equal(res.qualification.grantsMasteryOnly, true);
    assert.equal(res.qualification.unlocksQualification, true);
    assert.equal(res.qualification.splitIntoMultiple, false);
  }

  const compound = professionCatalog.resolve({ source: 'reward_catalog', id: 'masonry_farming' });
  assert.equal(compound.ok, true);
  assert.equal(compound.kind, 'legacy_only');
  assert.equal(compound.professionId, null);
  assert.equal(compound.ambiguous, true);
  assert.equal(compound.qualification.isCompoundKey, true);
  assert.equal(compound.qualification.preservedKey, 'masonry_farming');
  assert.equal(compound.qualification.splitIntoMultiple, false);
  assert.equal(compound.qualification.unlocksQualification, false);

  const martial = professionCatalog.resolve({ source: 'reward_catalog', id: 'martial' });
  assert.equal(martial.ok, true);
  assert.equal(martial.kind, 'legacy_only');
  assert.equal(martial.professionId, null);
  assert.equal(martial.ambiguous, false);
  assert.equal(martial.qualification.isNonLifeKey, true);
  assert.equal(martial.qualification.preservedKey, 'martial');
  assert.equal(martial.qualification.splitIntoMultiple, false);
  assert.equal(martial.qualification.unlocksQualification, false);

  const missingReward = professionCatalog.resolve({ source: 'reward_catalog', id: 'fishing' });
  assert.equal(missingReward.ok, false);
  assert.equal(missingReward.reason, 'unmapped_id');
});

test('resolve rejects guessing, mismatched operations/stations, and malformed or unsafe queries', () => {
  const cases = [
    [null, 'invalid_query'],
    [undefined, 'invalid_query'],
    [[], 'invalid_query'],
    ['household:miller', 'invalid_query'],
    [new Date(), 'invalid_query'],
    [JSON.parse('{"__proto__":{"polluted":true},"source":"household","id":"miller"}'), 'invalid_query'],
    [Object.defineProperty({}, 'source', { get: () => 'household', enumerable: true }), 'invalid_query'],
    [Object.defineProperty({ source: 'household', id: 'miller' }, 'hidden', { get: () => 1 }), 'invalid_query'],
    [{ source: 'household', id: 'miller', [Symbol('x')]: 1 }, 'invalid_query'],
    [{ source: 'household', id: 'miller', extra: true }, 'unknown_query_key'],
    [{ source: 'unknown', id: 'miller' }, 'unknown_source'],
    [{ source: ' household ', id: 'miller' }, 'unknown_source'],
    [{ source: 'HOUSEHOLD', id: 'miller' }, 'unknown_source'],
    [{ source: 'household', id: '' }, 'invalid_id'],
    [{ source: 'household', id: ' miller ' }, 'invalid_id'],
    [{ source: 'household', id: 123 }, 'invalid_id'],
    [{ source: 'household', id: '__proto__' }, 'invalid_id'],
    [{ source: 'household', id: 'constructor' }, 'invalid_id'],
    [{ source: 'household', id: 'prototype' }, 'invalid_id'],
    [{ source: 'household', id: 'toString' }, 'unmapped_id'],
    [{ source: 'household', id: 'hasOwnProperty' }, 'unmapped_id'],
    [{ source: 'household', id: '老裁缝' }, 'unmapped_id'],
    [{ source: 'household', id: 'tailor' }, 'unmapped_id'],
    [{ source: 'household', id: 'MILLER' }, 'unmapped_id'],
    [{ source: 'npc_life_occupation', id: '渔夫' }, 'unmapped_id'],
    [{ source: 'npc_life_occupation', id: 'alchemy' }, 'unmapped_id'],
    [{ source: 'premises_staff_role', id: 'bard' }, 'unmapped_id'],
    [{ source: 'household', id: 'miller', operation: 'milling' }, 'operation_not_supported_for_source'],
    [
      { source: 'household', id: 'miller', stationId: 'station_campfire_hearth' },
      'station_not_supported_for_source',
    ],
    [{ source: 'production_domain', id: 'cooking', operation: ' ' }, 'invalid_operation'],
    [{ source: 'production_domain', id: 'cooking', stationId: ' ' }, 'invalid_station_id'],
    [{ source: 'production_domain', id: 'cooking', operation: 'fish_catch' }, 'operation_domain_mismatch'],
    [{ source: 'production_domain', id: 'cooking', operation: 'invented_op' }, 'unknown_operation'],
    [
      { source: 'production_domain', id: 'cooking', stationId: 'station_fishing_waterside' },
      'station_domain_mismatch',
    ],
    [
      {
        source: 'production_domain',
        id: 'farming',
        operation: 'crop_harvest',
        stationId: 'station_fishing_waterside',
      },
      'operation_station_conflict',
    ],
    [
      {
        source: 'production_domain',
        id: 'farming',
        operation: 'fish_catch',
        stationId: 'station_homestead_farm',
      },
      'operation_station_conflict',
    ],
  ];

  for (const [query, expectedReason] of cases) {
    const res = professionCatalog.resolve(query);
    assert.equal(res.ok, false, `Expected failure (${expectedReason})`);
    assert.equal(res.professionId, null);
    assert.equal(res.kind, null);
    assert.equal(res.reason, expectedReason);
    assert.equal(Object.isFrozen(res), true);
  }
});

test('both WP-21D files contain zero spaced middle dots and zero emoji', () => {
  const emojiPattern = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
  const spacedDotPattern = /\s\u00b7|\u00b7\s/;
  for (const rel of [
    'src/domain/professions/ProfessionCatalog.js',
    'tests/turn21-profession-catalog.test.js',
  ]) {
    const text = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(emojiPattern.test(text), false, `${rel} contains emoji`);
    assert.equal(spacedDotPattern.test(text), false, `${rel} contains spaced middle dot`);
  }
});
