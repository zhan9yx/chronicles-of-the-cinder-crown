/**
 * @file tests/wp/W8-B7-07/crystal-skill-modification-and-22-ultimates.test.js
 * Wave 8 Track B Round B7 (W8-B7-07) Verification Suite:
 * - Aether Prism (星髓棱晶) 1-3 Socket Skill Modification Engine
 * - 3 Dimensions: element_shift (8 elements), shape_morph (4 shapes + <=2 bounce energy conservation),
 *   and mechanic_link (depth <= 1 sub-links)
 * - Max link/trigger depth <= 2 anti-recursion & V19_ANTI_INFLATION_CAPS clamping
 * - WorldLootAvailability integration (T0/T1 100% universal; T2-T4 worldSeed partial subset + tradeable_future)
 * - Active-only Resonance Gauge (0 AFK/idle gain) & All 22/22 Class Resonance Ultimates via real CombatService
 * - Strict text hygiene & copyright IP redlines (0 FF terms, 0 Emoji, 0 spaced middle dots)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  validateCommandResult,
  validateDomainEvent,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { computeWorldLootOverlapMetrics } from '../../../src/core/WorldLootAvailability.js';
import { CLASS_SPECS } from '../../../src/content/packs/races_classes/classSpecs.js';
import { V19_ANTI_INFLATION_CAPS } from '../../../src/rules/CombatMathAndAffixLootV10.js';
import {
  BG3CombatEngine,
  DiceRoller,
  createCharacter,
  hasCondition,
} from '../../../src/rules/DnD5eCombatAndSpells.js';
import * as CombatDomainIndex from '../../../src/domain/combat/index.js';
import {
  AETHER_PRISM_CATALOG,
  CANONICAL_CLASS_IDS_22,
  CLASS_ULTIMATE_SKILLS_22,
  CombatService,
  MAX_MECHANIC_SUBLINK_DEPTH,
  MAX_PRISM_LINK_DEPTH,
  MAX_RICOCHET_BOUNCES,
  PRISM_ELEMENT_SHIFT_TYPES,
  PRISM_SHAPE_MORPH_TYPES,
  RESONANCE_GAUGE_MAX,
  clampPrismModifiersToV19Caps,
  compileModifiedSkill,
  configureEquipmentPrismSockets,
  createCombatService,
  createCrystalSkillModificationService,
  executeCrystalModifiedSkill,
  getClassUltimateSkill,
  getResonanceGauge,
  isPrismAvailableInWorld,
  partitionConservedEnergy,
  recordTacticalResonanceEvent,
  resolveAvailablePrismsForWorld,
  resolveBoundedPrismLinkChain,
  resolveCanonicalClassId,
} from '../../../src/domain/combat/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function buildTestUnit({
  id,
  name,
  classId = 'fighter',
  faction = 'party',
  level = 5,
  position = { x: 0, y: 0, z: 0 },
  hp = 60,
  maxHp = 60,
  spellcastingAbility = null,
}) {
  const coreFallbackClass = [
    'fighter',
    'paladin',
    'barbarian',
    'ranger',
    'rogue',
    'cleric',
    'druid',
    'wizard',
    'sorcerer',
    'warlock',
    'bard',
    'monk',
  ].includes(classId)
    ? classId
    : 'fighter';

  const unit = createCharacter({
    id,
    name,
    raceId: 'human',
    classId: coreFallbackClass,
    level,
    faction,
    position: { ...position },
    abilities: { STR: 16, DEX: 16, CON: 16, INT: 16, WIS: 16, CHA: 16 },
  });

  unit.classId = classId;
  unit.classLevels = { [classId]: level };
  unit.hp = hp;
  unit.maxHp = maxHp;
  unit.action = 1;
  unit.bonusAction = 1;
  unit.reaction = 1;
  unit.position = { ...position };
  if (spellcastingAbility) {
    unit.spellcastingAbility = spellcastingAbility;
  }
  unit.classResources = {
    ...(unit.classResources || {}),
    resonanceGauge: 0,
  };
  return unit;
}

function buildEncounterCombatService(units, surfaces = [], seed = 20261214) {
  const roller = new DiceRoller(seed);
  const engine = new BG3CombatEngine({ roller });
  const service = createCombatService({
    engine,
    enforceTurnOrder: false,
    requireInCombatForMove: false,
  });
  service.startEncounter(units, surfaces);
  return { service, engine, roller };
}

test('W8-B7-07.1: Combat domain index export preservation, text hygiene & strict IP safety', () => {
  const requiredLegacyExports = [
    'CombatService',
    'createCombatService',
    'TurnProgressionCoordinator',
    'createTurnProgressionCoordinator',
    'TURN_PHASES',
    'TURN_ADVANCE_CODES',
    'formatCanonicalTurnId',
    'BG3CombatEngine',
    'TacticalCombatEngine',
    'METERS_PER_TACTICAL_CELL',
    'FEET_PER_TACTICAL_CELL',
    'METERS_PER_FOOT',
    'metersToTacticalFeet',
    'tacticalFeetToMeters',
    'metersToTacticalCells',
    'tacticalCellsToMeters',
    'syncCombatantMovementBudget',
  ];
  for (const key of requiredLegacyExports) {
    assert.ok(
      Object.prototype.hasOwnProperty.call(CombatDomainIndex, key),
      `Missing legacy export on src/domain/combat/index.js: ${key}`
    );
  }
  assert.equal(CombatDomainIndex.CombatService, CombatService);

  const touchedFiles = [
    'src/domain/combat/CrystalSkillModificationService.js',
    'src/domain/combat/index.js',
    'tests/wp/W8-B7-07/crystal-skill-modification-and-22-ultimates.test.js',
  ];
  const forbiddenIpPattern = new RegExp(
    [
      'Mat' + 'eria',
      '\u9b54\u6676\u77f3',
      'Limit\\s*Break',
      '\u6781\u9650\u6280',
      'Fir' + 'aga',
      'Blizz' + 'aga',
      'Thund' + 'aga',
      'Baha' + 'mut',
      'Eor' + 'zea',
      'Cho' + 'cobo',
      '\u9646\u884c\u9e1f',
      '\\bMith' + 'ril\\b',
    ].join('|'),
    'i'
  );

  for (const rel of touchedFiles) {
    const abs = path.join(REPO_ROOT, rel);
    const src = fs.readFileSync(abs, 'utf8');
    const hygiene = validateTextHygiene(src, rel);
    assert.equal(hygiene.ok, true, `${rel} failed validateTextHygiene: ${JSON.stringify(hygiene.errors)}`);
    if (!rel.endsWith('.test.js')) {
      assert.equal(
        forbiddenIpPattern.test(src),
        false,
        `${rel} contains forbidden copyrighted IP terminology`
      );
    }
  }

  for (const prism of AETHER_PRISM_CATALOG) {
    assert.equal(validateTextHygiene(prism.nameZh, prism.prismId).ok, true);
    assert.equal(validateTextHygiene(prism.loreZh, prism.prismId).ok, true);
    assert.ok(prism.nameZh.length <= 8, `Prism nameZh too long: ${prism.nameZh}`);
  }
  for (const ult of CLASS_ULTIMATE_SKILLS_22) {
    assert.equal(validateTextHygiene(ult.nameZh, ult.id).ok, true);
    assert.equal(validateTextHygiene(ult.descriptionZh, ult.id).ok, true);
    assert.ok(ult.nameZh.length <= 8, `Ultimate nameZh too long: ${ult.nameZh}`);
  }
});

test('W8-B7-07.2: 1-3 Prism Socket validation & WorldLootAvailability T0/T1 100% vs T2-T4 partial world subset', () => {
  const catalogElements = new Set(
    AETHER_PRISM_CATALOG.filter((p) => p.dimension === 'element_shift').map((p) => p.element)
  );
  for (const elem of PRISM_ELEMENT_SHIFT_TYPES) {
    assert.ok(catalogElements.has(elem), `Missing element_shift prism for ${elem}`);
  }
  const catalogShapes = new Set(
    AETHER_PRISM_CATALOG.filter((p) => p.dimension === 'shape_morph').map((p) => p.shape)
  );
  for (const shp of PRISM_SHAPE_MORPH_TYPES) {
    assert.ok(catalogShapes.has(shp), `Missing shape_morph prism for ${shp}`);
  }

  for (const prism of AETHER_PRISM_CATALOG) {
    assert.equal(prism.tradeEligibility, 'tradeable_future', `${prism.prismId} must be tradeable_future`);
  }

  for (const eqType of ['weapon', 'holy_relic', 'arcane_focus']) {
    const valid3 = configureEquipmentPrismSockets(
      { equipmentId: `eq_${eqType}`, equipmentType: eqType, socketCapacity: 3 },
      ['prism_elem_fire_t0', 'prism_shape_ricochet_t1', 'prism_link_poise_shield_t1']
    );
    assert.equal(valid3.ok, true);
    assert.equal(valid3.socketsUsed, 3);
    assert.equal(valid3.sockets[0].role, 'primary');
    assert.equal(valid3.sockets[1].role, 'auxiliary');
    assert.equal(valid3.sockets[2].role, 'auxiliary');
  }

  assert.equal(
    configureEquipmentPrismSockets({ equipmentType: 'weapon', socketCapacity: 4 }, []).ok,
    false
  );
  assert.equal(
    configureEquipmentPrismSockets(
      { equipmentType: 'weapon', socketCapacity: 2 },
      ['prism_elem_fire_t0', 'prism_shape_cleave_t0', 'prism_link_parry_pulse_t1']
    ).ok,
    false
  );
  assert.equal(
    configureEquipmentPrismSockets(
      { equipmentType: 'arcane_focus', socketCapacity: 2 },
      ['prism_elem_fire_t0', 'prism_elem_fire_t0']
    ).ok,
    false
  );
  assert.equal(
    configureEquipmentPrismSockets({ equipmentType: 'boots_armor', socketCapacity: 1 }, []).ok,
    false
  );

  const totalByTier = { T0: 0, T1: 0, T2: 0, T3: 0, T4: 0 };
  for (const p of AETHER_PRISM_CATALOG) {
    totalByTier[p.tierCode] += 1;
  }

  const worldA = resolveAvailablePrismsForWorld({ worldSeed: 'cinder_seed_alpha_901' });
  const worldB = resolveAvailablePrismsForWorld({ worldSeed: 'cinder_seed_beta_2077' });
  const worldAReplay = resolveAvailablePrismsForWorld({ worldSeed: 'cinder_seed_alpha_901' });

  assert.deepEqual(worldA.availablePrismIds, worldAReplay.availablePrismIds);
  assert.equal(worldA.isChecklistExposedToPlayer, false);

  assert.equal(worldA.byTier.T0.length, totalByTier.T0);
  assert.equal(worldA.byTier.T1.length, totalByTier.T1);
  assert.equal(worldB.byTier.T0.length, totalByTier.T0);
  assert.equal(worldB.byTier.T1.length, totalByTier.T1);

  for (const tier of ['T2', 'T3', 'T4']) {
    assert.ok(worldA.byTier[tier].length >= 1, `${tier} must have >= 1 prism in worldA`);
    assert.ok(
      worldA.byTier[tier].length < totalByTier[tier],
      `${tier} must be a strict partial subset (< ${totalByTier[tier]}) in worldA`
    );
    assert.ok(worldB.byTier[tier].length >= 1);
    assert.ok(worldB.byTier[tier].length < totalByTier[tier]);
  }

  const overlap = computeWorldLootOverlapMetrics(worldA.availability, worldB.availability);
  assert.equal(overlap.sameRarePool, false, 'Distinct world seeds must differ in rare T2-T4 prism subsets');
  for (const meta of Object.values(worldA.tradeMetadataById)) {
    assert.equal(meta.tradeEligibility, 'tradeable_future');
  }

  const missingRareInA = AETHER_PRISM_CATALOG.find(
    (p) => p.rarityTier >= 2 && !isPrismAvailableInWorld(worldA, p.prismId)
  );
  assert.ok(missingRareInA, 'Expected at least one T2-T4 prism excluded from worldA');
  const blockedLoadout = configureEquipmentPrismSockets(
    { equipmentType: 'arcane_focus', socketCapacity: 2 },
    ['prism_elem_fire_t0', missingRareInA.prismId],
    { worldAvailability: worldA.availability }
  );
  assert.equal(blockedLoadout.ok, false);
  assert.equal(blockedLoadout.errors[0].code, 'PRISM_NOT_IN_WORLD_SUBSET');
});

test('W8-B7-07.3: Anti-recursion max link depth <= 2 & V19_ANTI_INFLATION_CAPS clamping', () => {
  const cyclicPrismA = {
    prismId: 'prism_custom_cycle_a',
    dimension: 'element_shift',
    element: 'fire',
    linkedTriggers: [],
  };
  const cyclicPrismB = {
    prismId: 'prism_custom_cycle_b',
    dimension: 'mechanic_link',
    mechanicId: 'parry_counter_pulse',
    linkedTriggers: [],
  };
  const cyclicPrismC = {
    prismId: 'prism_custom_cycle_c',
    dimension: 'mechanic_link',
    mechanicId: 'elemental_mark_detonate',
    linkedTriggers: [],
  };
  cyclicPrismA.linkedTriggers = [cyclicPrismB];
  cyclicPrismB.linkedTriggers = [cyclicPrismC, cyclicPrismA];
  cyclicPrismC.linkedTriggers = [cyclicPrismA];

  const chainRes = resolveBoundedPrismLinkChain([{ prism: cyclicPrismA }]);
  assert.ok(
    chainRes.maxDepthReached <= MAX_PRISM_LINK_DEPTH,
    `Depth exceeded ${MAX_PRISM_LINK_DEPTH}: ${chainRes.maxDepthReached}`
  );
  for (const step of chainRes.steps) {
    assert.ok(step.depth <= MAX_PRISM_LINK_DEPTH);
    assert.ok(step.sublinkDepth <= MAX_MECHANIC_SUBLINK_DEPTH);
  }
  assert.equal(chainRes.recursionHalted, true);
  assert.equal(
    chainRes.steps.some((s) => s.prismId === 'prism_custom_cycle_c'),
    false,
    'Depth-3 sublink prism must be pruned by MAX_PRISM_LINK_DEPTH = 2'
  );

  const clamped = clampPrismModifiersToV19Caps(
    {
      attackBonus: 99,
      singleSourceAttackBonus: 99,
      damageBonus: 99,
      singleSourceDamageBonus: 99,
      acBonus: 99,
      spellDcBonus: 99,
      critChanceBonusPct: 99,
      poiseBreakBonus: 250,
    },
    { basePoiseDamage: 30 }
  );
  assert.equal(clamped.wasClamped, true);
  assert.equal(clamped.attackBonus, V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeAttackBonus);
  assert.equal(clamped.damageBonus, V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeDamageBonus);
  assert.equal(clamped.acBonus, V19_ANTI_INFLATION_CAPS.maxShieldAndCoreAcBonus);
  assert.equal(clamped.spellDcBonus, V19_ANTI_INFLATION_CAPS.maxWeaponSpellDcBonus);
  assert.equal(clamped.critChanceBonusPct, V19_ANTI_INFLATION_CAPS.maxCritChanceBonusPct);
  assert.equal(clamped.poiseBreakTotal, V19_ANTI_INFLATION_CAPS.maxPoiseBreakTotal);
});

test('W8-B7-07.4: Element shift (all 8 elements), surface interactions & shape morphs (cleave, line, ring, <=2 bounce energy-conserved ricochet)', () => {
  const elementPrismByType = {
    fire: 'prism_elem_fire_t0',
    cold: 'prism_elem_cold_t0',
    lightning: 'prism_elem_lightning_t0',
    thunder: 'prism_elem_thunder_t1',
    radiant: 'prism_elem_radiant_t1',
    necrotic: 'prism_elem_necrotic_t1',
    acid: 'prism_elem_acid_t1',
    force: 'prism_elem_force_t2',
  };
  for (const [elemKey, pid] of Object.entries(elementPrismByType)) {
    const comp = compileModifiedSkill('basic_melee', [pid]);
    assert.equal(comp.ok, true);
    assert.equal(comp.elementShift.element, elemKey);
    assert.equal(
      comp.compiledSkill.damageType.toLowerCase(),
      elemKey,
      `Expected damageType to shift to ${elemKey}`
    );
  }

  // Real CombatService execution: Fire element_shift on Magic Missile ignites Grease surface
  {
    const wizard = buildTestUnit({
      id: 'hero_wiz',
      name: '星陨学者',
      classId: 'wizard',
      faction: 'party',
      position: { x: 0, y: 0, z: 0 },
      spellcastingAbility: 'INT',
    });
    wizard.spellSlots = { 1: 4, 2: 3, 3: 2 };
    const foe = buildTestUnit({
      id: 'foe_raider',
      name: '劫掠狂徒',
      classId: 'barbarian',
      faction: 'hostile',
      position: { x: 0, y: 0, z: 5 },
      hp: 80,
      maxHp: 80,
    });
    foe.ac = 8;
    const { service, engine } = buildEncounterCombatService(
      [wizard, foe],
      [{ id: 'surf_grease_1', type: 'grease', x: 0, y: 0, z: 5, radius: 3.0, turnsRemaining: 4 }]
    );

    const res = executeCrystalModifiedSkill(service, {
      actorId: 'hero_wiz',
      actionId: 'magic_missile',
      targetId: 'foe_raider',
      prisms: ['prism_elem_fire_t0', 'prism_link_mark_detonate_t2'],
    });
    assert.equal(res.ok, true);
    assert.ok(res.totalDamage > 0);
    assert.ok(
      res.damageRolls.every((r) => r.damageType === 'Fire'),
      `Expected all shifted damageRolls to be Fire, got ${JSON.stringify(res.damageRolls)}`
    );
    assert.ok(
      engine.surfaces.some((s) => s.type === 'fire' || s.type === 'raging_fire'),
      'Expected Fire-shifted skill to ignite grease/spawn fire surface'
    );
    assert.equal(hasCondition(foe, 'aether_prism_mark'), true);
    assert.equal(res.crystalBridge.linkDepthReached <= MAX_PRISM_LINK_DEPTH, true);
  }

  // Ricochet Chain Energy Conservation & <= 2 Bounces
  for (const budget of [1, 7, 19, 28, 45, 100]) {
    const shares3 = partitionConservedEnergy(budget, [0.55, 0.27, 0.18]);
    assert.equal(shares3.reduce((a, b) => a + b, 0), budget, '3-target ricochet must conserve 100% raw energy');
    assert.ok(shares3[0] <= budget, 'Primary share must never exceed single-target budget');

    const shares1 = partitionConservedEnergy(budget, [1.0]);
    assert.equal(shares1[0], budget, 'Isolated 1-target ricochet must equal base budget without inflation');
  }

  const runRicochetScenario = (enemyCount, prisms) => {
    const caster = buildTestUnit({
      id: 'hero_sorc',
      name: '烬脉术士',
      classId: 'sorcerer',
      faction: 'party',
      position: { x: 0, y: 0, z: 0 },
      spellcastingAbility: 'CHA',
    });
    const enemies = [];
    for (let i = 0; i < enemyCount; i += 1) {
      const e = buildTestUnit({
        id: `foe_${i}`,
        name: `灰鳞斥候${i + 1}`,
        classId: 'fighter',
        faction: 'hostile',
        position: { x: i * 2.0, y: 0, z: 5.0 },
        hp: 100,
        maxHp: 100,
      });
      e.ac = 5;
      enemies.push(e);
    }
    const { service, engine } = buildEncounterCombatService([caster, ...enemies], [], 884801);
    // Align action-time DiceRoller seed after initiative rolls so 1v1 and 1v4 compare the identical roll
    engine.roller = new DiceRoller(424242);
    return executeCrystalModifiedSkill(service, {
      actorId: 'hero_sorc',
      actionId: 'fire_bolt',
      targetId: 'foe_0',
      prisms,
    });
  };

  const baseline1v1 = runRicochetScenario(1, []);
  const ricochet1v1 = runRicochetScenario(1, ['prism_shape_ricochet_t1']);
  const ricochetCluster4 = runRicochetScenario(4, ['prism_shape_ricochet_t1']);

  assert.equal(baseline1v1.ok, true);
  assert.equal(ricochet1v1.ok, true);
  assert.equal(ricochetCluster4.ok, true);

  assert.equal(
    ricochet1v1.totalDamage,
    baseline1v1.totalDamage,
    'Ricochet on 1 isolated target must not inflate single-target damage'
  );
  assert.equal(ricochet1v1.crystalBridge.ricochetBounces.length, 0);

  assert.equal(ricochetCluster4.crystalBridge.ricochetBounces.length, MAX_RICOCHET_BOUNCES);
  assert.equal(ricochetCluster4.crystalBridge.shapeTargetsHit.length, 1 + MAX_RICOCHET_BOUNCES);
  assert.equal(new Set(ricochetCluster4.crystalBridge.shapeTargetsHit).size, 3);

  const rawBase = baseline1v1.damageRolls[0].rawTotal;
  assert.equal(ricochetCluster4.crystalBridge.conservedRawEnergyBudget, rawBase);
  assert.equal(
    ricochetCluster4.crystalBridge.allocatedEnergyShares.reduce((a, b) => a + b, 0),
    rawBase
  );

  // Cleave Arc & Piercing Line directional geometry
  {
    const fighter = buildTestUnit({
      id: 'hero_ftr',
      name: '铜砧剑士',
      classId: 'fighter',
      faction: 'party',
      position: { x: 0, y: 0, z: 0 },
    });
    const frontA = buildTestUnit({
      id: 'foe_front_a',
      name: '前排盾兵甲',
      faction: 'hostile',
      position: { x: 0, y: 0, z: 2.0 },
    });
    const frontB = buildTestUnit({
      id: 'foe_front_b',
      name: '前排盾兵乙',
      faction: 'hostile',
      position: { x: 1.2, y: 0, z: 2.0 },
    });
    const behindC = buildTestUnit({
      id: 'foe_behind_c',
      name: '背后潜伏者',
      faction: 'hostile',
      position: { x: 0, y: 0, z: -2.2 },
    });
    frontA.ac = 5;
    frontB.ac = 5;
    behindC.ac = 5;

    const { service, engine } = buildEncounterCombatService([fighter, frontA, frontB, behindC], [], 7701);
    engine.roller = new DiceRoller(424242);
    const cleaveRes = executeCrystalModifiedSkill(service, {
      actorId: 'hero_ftr',
      actionId: 'basic_melee',
      targetId: 'foe_front_a',
      prisms: ['prism_shape_cleave_t0', 'prism_link_poise_shield_t1'],
    });
    assert.equal(cleaveRes.ok, true);
    assert.ok(cleaveRes.targetIds.includes('foe_front_a'));
    assert.ok(cleaveRes.targetIds.includes('foe_front_b'));
    assert.equal(
      cleaveRes.targetIds.includes('foe_behind_c'),
      false,
      'Enemy behind caster must not be hit by frontal cleave_arc'
    );
    assert.ok(fighter.tempHp >= 5, 'poise_break_shield mechanic_link must grant caster tempHp');
  }

  {
    const ranger = buildTestUnit({
      id: 'hero_rng',
      name: '翠环射手',
      classId: 'ranger',
      faction: 'party',
      position: { x: 0, y: 0, z: 0 },
    });
    const line1 = buildTestUnit({
      id: 'foe_line_1',
      name: '纵列前锋',
      faction: 'hostile',
      position: { x: 0, y: 0, z: 3.0 },
    });
    const line2 = buildTestUnit({
      id: 'foe_line_2',
      name: '纵列后卫',
      faction: 'hostile',
      position: { x: 0.2, y: 0, z: 6.5 },
    });
    const flankOffAxis = buildTestUnit({
      id: 'foe_flank',
      name: '侧翼游兵',
      faction: 'hostile',
      position: { x: 5.0, y: 0, z: 3.0 },
    });
    line1.ac = 5;
    line2.ac = 5;
    flankOffAxis.ac = 5;

    const { service, engine } = buildEncounterCombatService([ranger, line1, line2, flankOffAxis], [], 7702);
    engine.roller = new DiceRoller(424242);
    const lineRes = executeCrystalModifiedSkill(service, {
      actorId: 'hero_rng',
      actionId: 'basic_ranged',
      targetId: 'foe_line_1',
      prisms: ['prism_shape_line_t1'],
    });
    assert.equal(lineRes.ok, true);
    assert.ok(lineRes.targetIds.includes('foe_line_1'));
    assert.ok(lineRes.targetIds.includes('foe_line_2'));
    assert.equal(lineRes.targetIds.includes('foe_flank'), false);
  }
});

test('W8-B7-07.5: Active-only Resonance Gauge & all 22/22 Class Resonance Ultimates via real CombatService', () => {
  assert.equal(CANONICAL_CLASS_IDS_22.length, 22);
  assert.equal(new Set(CANONICAL_CLASS_IDS_22).size, 22);
  assert.equal(CLASS_ULTIMATE_SKILLS_22.length, 22);
  assert.equal(new Set(CLASS_ULTIMATE_SKILLS_22.map((u) => u.id)).size, 22);

  for (const spec of CLASS_SPECS) {
    const resolved = resolveCanonicalClassId(spec.id);
    assert.ok(resolved, `CLASS_SPECS entry ${spec.id} must resolve to a canonical classId`);
    assert.ok(getClassUltimateSkill(spec.id), `CLASS_SPECS entry ${spec.id} must map to an Ultimate`);
  }

  const sampleHero = buildTestUnit({ id: 'hero_gauge', name: '测试勇者', classId: 'paladin' });
  for (const passiveEvt of [
    'idle_tick',
    'afk_wait',
    'turn_pass',
    'wait',
    'out_of_combat_regen',
    'camp_idle',
    'time_tick',
  ]) {
    const r = recordTacticalResonanceEvent(sampleHero, passiveEvt, { inCombat: true });
    assert.equal(r.rejectedPassive, true);
    assert.equal(r.delta, 0);
    assert.equal(getResonanceGauge(sampleHero), 0);
  }
  assert.equal(
    recordTacticalResonanceEvent(sampleHero, 'weakness_hit', { inCombat: false }).delta,
    0
  );

  recordTacticalResonanceEvent(sampleHero, 'weakness_hit', { inCombat: true, isCrit: true });
  recordTacticalResonanceEvent(sampleHero, 'poise_break', { inCombat: true });
  recordTacticalResonanceEvent(sampleHero, 'parry_counter', { inCombat: true });
  const ready = recordTacticalResonanceEvent(sampleHero, 'ally_shield_or_heal', { inCombat: true });
  assert.equal(ready.currentGauge, RESONANCE_GAUGE_MAX);
  assert.equal(ready.readyForUltimate, true);

  for (let idx = 0; idx < CANONICAL_CLASS_IDS_22.length; idx += 1) {
    const classId = CANONICAL_CLASS_IDS_22[idx];
    const ultDef = getClassUltimateSkill(classId);
    assert.ok(ultDef, `Missing ultimate definition for ${classId}`);

    const hero = buildTestUnit({
      id: `hero_${classId}`,
      name: `${ultDef.classNameZh}代表`,
      classId,
      faction: 'party',
      position: { x: 0, y: 0, z: 0 },
      hp: 42,
      maxHp: 65,
    });
    const woundedAlly = buildTestUnit({
      id: `ally_${classId}`,
      name: '同行战友',
      classId: 'fighter',
      faction: 'party',
      position: { x: 1.5, y: 0, z: 1.0 },
      hp: 25,
      maxHp: 60,
    });
    const enemyPrimary = buildTestUnit({
      id: `foe_a_${classId}`,
      name: '深渊铁卫甲',
      classId: 'fighter',
      faction: 'hostile',
      position: { x: 0, y: 0, z: 3.2 },
      hp: 95,
      maxHp: 95,
    });
    const enemySecondary = buildTestUnit({
      id: `foe_b_${classId}`,
      name: '深渊铁卫乙',
      classId: 'fighter',
      faction: 'hostile',
      position: { x: 1.8, y: 0, z: 3.4 },
      hp: 95,
      maxHp: 95,
    });

    const { service } = buildEncounterCombatService(
      [hero, woundedAlly, enemyPrimary, enemySecondary],
      [],
      9000 + idx
    );
    const modService = createCrystalSkillModificationService({
      combatService: service,
      worldSeed: 'cinder_b7_test_world',
    });

    const premature = modService.executeUltimate({
      actorId: hero.id,
      targetId: enemyPrimary.id,
    });
    assert.equal(premature.ok, false, `${classId} Ultimate must fail when resonanceGauge < 100`);
    assert.equal(premature.code, 'INSUFFICIENT_CLASS_RESOURCE');
    assert.equal(hero.action, 1, 'Failed Ultimate cast must not deduct action budget');

    modService.recordResonanceEvent(hero.id, 'poise_break', { inCombat: true });
    modService.recordResonanceEvent(hero.id, 'weakness_hit', { inCombat: true, isCrit: true });
    modService.recordResonanceEvent(hero.id, 'parry_counter', { inCombat: true });
    modService.recordResonanceEvent(hero.id, 'surface_combo', { inCombat: true });
    assert.equal(modService.getResonanceGauge(hero.id), 100);

    const baseCast = modService.executeUltimate({
      actorId: hero.id,
      targetId: ultDef.attackType === 'heal' ? woundedAlly.id : enemyPrimary.id,
      targetPoint: ultDef.attackType === 'heal' ? { ...hero.position } : { ...enemyPrimary.position },
    });
    assert.equal(baseCast.ok, true, `${classId} base Ultimate failed: ${baseCast.reason}`);
    assert.equal(baseCast.consumedResourceKey, 'resonanceGauge');
    assert.equal(baseCast.consumedResourceAmount, 100);
    assert.equal(modService.getResonanceGauge(hero.id), 0);
    assert.equal(
      baseCast.crystalBridge.cinematicPlayback.presentationMode,
      'full_signature_cinematic'
    );

    if (ultDef.attackType === 'heal') {
      assert.ok(baseCast.totalHealing > 0, `${classId} healing Ultimate must restore HP`);
    } else {
      assert.ok(baseCast.totalDamage > 0, `${classId} offensive Ultimate must deal bounded damage`);
    }

    const cmdEnvelope = service.toCommandResult(`cmd_ult_${classId}`, baseCast);
    assert.equal(validateCommandResult(cmdEnvelope).ok, true);
    for (const ev of baseCast.events) {
      assert.equal(validateDomainEvent(ev).ok, true);
    }

    hero.action = 1;
    hero.classResources.resonanceGauge = 100;
    const equipRes = modService.equipActorPrismSockets(
      hero.id,
      { equipmentId: `relic_${classId}`, equipmentType: 'holy_relic', socketCapacity: 3 },
      ['prism_elem_radiant_t1', 'prism_shape_ring_t1', 'prism_link_poise_shield_t1']
    );
    assert.equal(equipRes.ok, true);

    const prismCast = modService.executeUltimate({
      actorId: hero.id,
      targetId: ultDef.attackType === 'heal' ? woundedAlly.id : enemyPrimary.id,
      targetPoint: ultDef.attackType === 'heal' ? { ...hero.position } : { ...enemyPrimary.position },
    });
    assert.equal(prismCast.ok, true, `${classId} prism-modified Ultimate failed: ${prismCast.reason}`);
    assert.equal(prismCast.crystalBridge.elementShift.damageType, 'Radiant');
    assert.equal(prismCast.crystalBridge.shapeMorph.shape, 'ring_pulse');
    assert.equal(
      prismCast.crystalBridge.cinematicPlayback.presentationMode,
      'auto_simplified_repeat'
    );
    assert.equal(prismCast.crystalBridge.linkDepthReached <= MAX_PRISM_LINK_DEPTH, true);

    modService.dispose();
  }
});
