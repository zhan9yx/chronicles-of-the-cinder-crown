import test from 'node:test';
import assert from 'node:assert/strict';
import { WorldClock } from '../src/time/WorldClock.js';
import { compileStatuses } from '../src/domain/world/StatusEffects.js';
import { readFrame, subject, subjectKey } from '../src/domain/world/WorldContext.js';
import { commitServing, recordServing } from '../src/domain/dining/ServingTransfer.js';
import { consumptionEdits, mealEffects, servingFact } from '../src/domain/dining/MealEffects.js';
import * as ThermalStatus from '../src/domain/dining/ThermalStatus.js';
import * as MealProjection from '../src/domain/dining/MealProjection.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { CULINARY_RECIPES, CookingSystemV10 } from '../src/systems/FishingAndCookingSystem.js';
import {
  applyMealBuffToUnitV10,
  evaluateUnitV10CombatModifiers,
} from '../src/rules/CombatMathAndAffixLootV10.js';

const { projectMealEffects } = MealProjection;
const {
  activeMealTemperature,
  mealThermalProfile,
  mealTravelEffect,
  sampleMealTemperature,
  startMealTemperature,
} = ThermalStatus;

const WORLD_ID = 'world_turn22_meal_001';
const OTHER_WORLD_ID = 'world_turn22_meal_999';
const SOUP_RECIPE = 'recipe_29_cinder_spicy_boar_skewers';
const TROUT_RECIPE = 'recipe_01_pan_seared_trout_lemongrass';
const JELLY_RECIPE = 'dm_recipe_07_chilled_slime_jelly_honey_nectar';
const HOT_ASSET = 'c2_dish_ironplate_spicy_salamander_loin';
const COLD_ASSET = 'c2_dish_goblet_chilled_slime_berry_parfait';

const clone = (v) => JSON.parse(JSON.stringify(v));

function assertDeepFrozen(value, seen = new Set()) {
  if (value === null || typeof value !== 'object' || seen.has(value)) return;
  seen.add(value);
  assert.equal(Object.isFrozen(value), true, `expected frozen object: ${JSON.stringify(value)}`);
  for (const key of Reflect.ownKeys(value)) {
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (desc && Object.hasOwn(desc, 'value')) {
      assertDeepFrozen(desc.value, seen);
    }
  }
}

function makeReceipt({
  actorId = 'ada',
  commandId = 'cmd_1',
  dishUid = 'inst_soup_0001',
  recipeId = SOUP_RECIPE,
  tableId = 'hearth',
  portions = 1,
  returnItemId = null,
} = {}) {
  const state = {
    dishUid,
    tableId,
    binding: { recipeId, returnItemId },
    remaining: portions,
    revision: 0,
    commands: [],
  };
  return recordServing(state, { actorId, commandId, dishUid, expectedRevision: 0 }, new Map());
}

function makeBuff(overrides = {}) {
  return {
    recipeId: SOUP_RECIPE,
    dishName: '炭火辣烤野猪串',
    buffSummaryZh: '全队攻击与暴击提升',
    utensilId: 'charcoal_grill',
    category: 'hearth_stew',
    qualityTier: 'FINE',
    isThreeCourseBanquet: false,
    isGreatSuccess: false,
    untilLongRest: false,
    remainingLongRests: 1,
    remainingBattles: 3,
    durationGameSeconds: 3600,
    remainingGameSeconds: 3600,
    appliedAtGameSec: 400,
    expiresAtGameSec: 4000,
    thermalStatus: startMealTemperature({ id: HOT_ASSET }, 100),
    effects: {
      tempHp: 12,
      allAttackBonus: 2,
      weaponDamageFlat: 3,
      critChancePct: 4,
      companionLinkCritBonusPct: 3,
      poiseBreakPct: 20,
      spellSaveDcBonus: 1,
      acBonus: 1,
      moveSpeedMeters: 0.5,
      initiativeBonus: 1,
      saveBonuses: { con: 1, wis: 2 },
      skillBonuses: { perception: 3, survival: 2 },
      resistances: ['fire'],
    },
    activeCompanionReactions: [
      { companionId: 'comp_1', companionName: '林恩', affinityGained: 6, linkCritBonusPct: 3 },
    ],
    ...overrides,
  };
}

function makeActorStatus({
  worldId = WORLD_ID,
  actorId = 'ada',
  tags = ['actor', 'warmth'],
  values = { coldExposure: 5, heatExposure: 0 },
  active = [
    {
      targetKey: subjectKey({ worldId, kind: 'actor', id: actorId }),
      effectId: 'actor.warmth',
      sourceKey: subjectKey({ worldId, kind: 'item', id: 'inst_soup_0001' }),
      stacks: 1,
      expiresAt: 1600,
      unit: 'gameSec',
      remainingSec: 1200,
    },
  ],
  gameSec = 400,
} = {}) {
  return Object.freeze({
    key: subjectKey({ worldId, kind: 'actor', id: actorId }),
    kind: 'actor',
    tags: Object.freeze([...tags]),
    values: Object.freeze({ ...values }),
    active: Object.freeze(active.map((r) => Object.freeze({ ...r }))),
    gameSec,
  });
}

test('export surface stays within budget and preserves all ThermalStatus queries and previews', () => {
  assert.deepEqual(Object.keys(MealProjection).sort(), ['projectMealEffects']);
  assert.deepEqual(Object.keys(ThermalStatus).sort(), [
    'activeMealTemperature',
    'foodThermalEffects',
    'mealThermalProfile',
    'mealTravelEffect',
    'projectMealTemperature',
    'sampleMealTemperature',
    'startMealTemperature',
  ]);
  const warm = startMealTemperature({ id: HOT_ASSET }, 10);
  const chilled = startMealTemperature({ id: COLD_ASSET }, 10);
  assert.equal(mealThermalProfile({ id: HOT_ASSET }).durationSec, 1200);
  assert.equal(mealThermalProfile({ id: COLD_ASSET }).durationSec, 900);
  assert.equal(activeMealTemperature(warm, 1209)?.kind, 'warm');
  assert.equal(activeMealTemperature(warm, 1210), null);
  assert.equal(sampleMealTemperature(warm, 100, 5).effect, 'steam');
  assert.equal(mealTravelEffect(warm, 100, 5), 'warmth');
  assert.equal(mealTravelEffect(chilled, 100, 26), null);
  assert.equal(mealTravelEffect(chilled, 100, 27), 'heat_relief');
});

test('reference exemplar: hot soup expires at exact second, legacy keeps saved remaining, actor switch is isolated', (t) => {
  const clock = new WorldClock({ totalGameSeconds: 100 });
  t.after(() => clock.dispose());
  const rawThermal = startMealTemperature({ id: HOT_ASSET }, clock.getTotalGameSeconds());
  assert.equal(rawThermal.startedAtGameSec, 100);

  clock.advanceBy(300, 'exploration'); // t = 400
  const receipt = makeReceipt({ actorId: 'ada', commandId: 'eat_1', dishUid: 'inst_soup_0001' });
  const frame400 = readFrame({ worldId: WORLD_ID, authority: 'solo', clock: clock.asReadonly(), tick: 1, simMs: 0 });
  const foodSub = subject({ worldId: WORLD_ID, kind: 'item', id: 'inst_soup_0001', tags: ['food'], values: {} });
  const adaSub = subject({ worldId: WORLD_ID, kind: 'actor', id: 'ada', tags: ['actor'], values: { coldExposure: 10 } });
  const bobSub = subject({ worldId: WORLD_ID, kind: 'actor', id: 'bob', tags: ['actor'], values: { coldExposure: 10 } });

  const fact = servingFact(receipt, { frame: frame400, food: foodSub, actor: adaSub, actorId: 'ada', status: rawThermal });
  assert.equal(fact.type, 'meal.consumed');
  const statuses = compileStatuses(mealEffects);
  const reduced = statuses.reduce([], consumptionEdits(fact), frame400);
  assert.equal(reduced.ok, true);
  const rows = reduced.rows;
  const buff = makeBuff({ thermalStatus: rawThermal, appliedAtGameSec: 400, expiresAtGameSec: 4000 });
  const buffSnapshot = clone(buff);

  // Eater-side actor.warmth expires at t = 1600 (400 + 1200).
  const at1599 = projectMealEffects({
    receipt,
    activeMealBuff: buff,
    status: { key: adaSub.key, kind: 'actor', ...statuses.query(adaSub, rows, { gameSec: 1599 }), gameSec: 1599 },
    gameSec: 1599,
    authority: 'solo',
    actorId: 'ada',
    worldId: WORLD_ID,
  });
  assert.equal(at1599.source, 'committed');
  assert.equal(at1599.reason, null);
  assert.equal(at1599.travel, 'warmth');
  assert.equal(at1599.hud.thermalRemainingSec, 1);
  assert.equal(at1599.hud.remainingGameSeconds, 2401);
  assert.equal(at1599.combat.attackBonus, 2);
  assertDeepFrozen(at1599);
  assert.deepEqual(clone(buff), buffSnapshot);

  // Exact expiry second t = 1600: travel becomes strictly false, never null and never falls back to stale buff.thermalStatus.
  const at1600 = projectMealEffects({
    receipt,
    activeMealBuff: buff,
    status: { key: adaSub.key, kind: 'actor', ...statuses.query(adaSub, rows, { gameSec: 1600 }), gameSec: 1600 },
    gameSec: 1600,
    authority: 'solo',
    actorId: 'ada',
    worldId: WORLD_ID,
  });
  assert.equal(at1600.source, 'committed');
  assert.strictEqual(at1600.travel, false);
  assert.equal(at1600.hud.thermalStatus, null);
  assert.equal(at1600.hud.thermalRemainingSec, null);
  assert.equal(at1600.hud.remainingGameSeconds, 2400);

  // Raw dish thermal expires at exact t = 1300 (100 + 1200) and stays active at 1299.
  assert.equal(
    projectMealEffects({ receipt, activeMealBuff: buff, status: rawThermal, gameSec: 1299, authority: 'solo' }).travel,
    'warmth'
  );
  assert.strictEqual(
    projectMealEffects({ receipt, activeMealBuff: buff, status: rawThermal, gameSec: 1300, authority: 'solo' }).travel,
    false
  );

  // Legacy local solo save preserves saved remaining time without synthesizing a receipt or consumption record.
  const legacySaveBuff = makeBuff({
    recipeId: 'dish_hearth_venison_stew',
    dishName: '旧档鹿肉炖锅',
    appliedAtGameSec: undefined,
    expiresAtGameSec: undefined,
    durationGameSeconds: 3600,
    remainingGameSeconds: 1800,
    thermalStatus: null,
  });
  const legacyProj = projectMealEffects({
    receipt: null,
    activeMealBuff: legacySaveBuff,
    status: undefined,
    gameSec: 9000,
    authority: 'solo',
    legacy: { eligible: true, noReceipt: true, actorId: 'ada', source: 'save_load', saveVersion: 14 },
    actorId: 'ada',
  });
  assert.equal(legacyProj.source, 'legacy');
  assert.equal(legacyProj.reason, null);
  assert.equal(legacyProj.hud.isLegacy, true);
  assert.equal(legacyProj.hud.remainingGameSeconds, 1800);
  assert.equal(legacyProj.hud.dishUid, null);
  assert.equal(legacyProj.hud.returnItemId, null);
  assert.equal(Object.hasOwn(legacyProj, 'receipt'), false);
  assert.equal(Object.hasOwn(legacyProj.hud, 'commandId'), false);
  assert.strictEqual(legacyProj.travel, false);
  assertDeepFrozen(legacyProj);

  // Legacy save with savedAtGameSec ticks down deterministically and expires at the exact second.
  const legacyTicking = { eligible: true, savedAtGameSec: 1000, actorId: 'ada' };
  assert.equal(
    projectMealEffects({ activeMealBuff: legacySaveBuff, gameSec: 2799, authority: 'solo', legacy: legacyTicking, actorId: 'ada' }).hud.remainingGameSeconds,
    1
  );
  const legacyExpired = projectMealEffects({
    activeMealBuff: legacySaveBuff,
    gameSec: 2800,
    authority: 'solo',
    legacy: legacyTicking,
    actorId: 'ada',
  });
  assert.equal(legacyExpired.source, 'expired');
  assert.equal(legacyExpired.reason, 'expired_time');
  assert.equal(legacyExpired.combat, null);
  assert.strictEqual(legacyExpired.travel, false);
  assert.equal(legacyExpired.hud, null);

  // Older legacy save using remainingSeconds and no effects displays remaining time without inventing combat stats.
  const minimalLegacy = projectMealEffects({
    activeMealBuff: { recipeId: 'dish_hearth_venison_stew', remainingSeconds: 1800 },
    gameSec: 50,
    authority: 'solo',
    legacy: true,
  });
  assert.equal(minimalLegacy.source, 'legacy');
  assert.equal(minimalLegacy.combat, null);
  assert.equal(minimalLegacy.hud.remainingGameSeconds, 1800);
  assert.strictEqual(minimalLegacy.travel, false);

  // Character switch: bob never inherits ada's committed meal, status, or legacy meal.
  assert.equal(
    projectMealEffects({ receipt, activeMealBuff: buff, status: rawThermal, gameSec: 500, authority: 'solo', actorId: 'bob' }).reason,
    'actor_mismatch'
  );
  assert.equal(
    projectMealEffects({ receipt, activeMealBuff: buff, status: makeActorStatus({ actorId: 'bob', gameSec: 500 }), gameSec: 500, authority: 'solo' }).reason,
    'actor_mismatch'
  );
  // Unkeyed StatusEffects.query still rejects when active row targetKey belongs to ada and caller asks for bob.
  const adaQueryOnly = statuses.query(adaSub, rows, { gameSec: 500 });
  assert.equal(
    projectMealEffects({ status: adaQueryOnly, gameSec: 500, authority: 'solo', actorId: 'bob' }).reason,
    'actor_mismatch'
  );
  assert.equal(
    projectMealEffects({ status: statuses.query(bobSub, rows, { gameSec: 500 }), gameSec: 500, authority: 'solo', actorId: 'bob' }).source,
    'none'
  );
  assert.equal(
    projectMealEffects({ activeMealBuff: legacySaveBuff, gameSec: 1200, authority: 'solo', legacy: legacyTicking, actorId: 'bob' }).reason,
    'actor_mismatch'
  );
});

test('chilled heat relief, pause preservation, boundary clocks, and independent lifetimes', (t) => {
  const clock = new WorldClock({ totalGameSeconds: 200 });
  t.after(() => clock.dispose());
  const chilled = startMealTemperature({ id: COLD_ASSET }, 200);
  const receipt = makeReceipt({ actorId: 'ada', commandId: 'cold_1', dishUid: 'inst_jelly_01', recipeId: JELLY_RECIPE });
  const buff = makeBuff({ recipeId: JELLY_RECIPE, appliedAtGameSec: 200, expiresAtGameSec: 800, durationGameSeconds: 600, remainingGameSeconds: 600, thermalStatus: chilled });

  // Pause keeps gameSec fixed so buff and chill stay active.
  const pause = clock.acquirePause('modal', 'menu');
  clock.tick(3600);
  const pausedRes = projectMealEffects({ receipt, activeMealBuff: buff, status: chilled, gameSec: clock.getTotalGameSeconds(), authority: 'solo', ambientC: 32 });
  assert.equal(pausedRes.travel, 'heat_relief');
  assert.equal(pausedRes.hud.thermalRemainingSec, 900);
  pause.release();

  // Threshold matches ThermalStatus.mealTravelEffect (ambientC <= 26 -> false).
  assert.strictEqual(
    projectMealEffects({ receipt, activeMealBuff: buff, status: chilled, gameSec: 200, authority: 'solo', ambientC: 26 }).travel,
    false
  );
  assert.strictEqual(
    projectMealEffects({ receipt, activeMealBuff: buff, status: chilled, gameSec: 200, authority: 'solo' }).travel,
    false
  );

  // Chilled expires at exact 1100 (200 + 900) for thermal-only projection.
  assert.equal(
    projectMealEffects({ receipt, activeMealBuff: null, status: chilled, gameSec: 1099, authority: 'solo', ambientC: 35 }).travel,
    'heat_relief'
  );
  const chilledExp = projectMealEffects({ receipt, activeMealBuff: null, status: chilled, gameSec: 1100, authority: 'solo', ambientC: 35 });
  assert.equal(chilledExp.source, 'expired');
  assert.equal(chilledExp.reason, 'expired_thermal');
  assert.strictEqual(chilledExp.travel, false);

  // Actor status heat_relief respects heatExposure > 0.
  const actorReliefRow = [{
    targetKey: subjectKey({ worldId: WORLD_ID, kind: 'actor', id: 'ada' }),
    effectId: 'actor.heat_relief',
    sourceKey: subjectKey({ worldId: WORLD_ID, kind: 'item', id: 'inst_jelly_01' }),
    stacks: 1,
    expiresAt: 1100,
    unit: 'gameSec',
    remainingSec: 600,
  }];
  assert.strictEqual(
    projectMealEffects({
      receipt,
      activeMealBuff: buff,
      status: makeActorStatus({ tags: ['actor', 'heat_relief'], values: { heatExposure: 0 }, active: actorReliefRow, gameSec: 500 }),
      gameSec: 500,
      authority: 'solo',
    }).travel,
    false
  );
  assert.equal(
    projectMealEffects({
      receipt,
      activeMealBuff: buff,
      status: makeActorStatus({ tags: ['actor', 'heat_relief'], values: { heatExposure: 4 }, active: actorReliefRow, gameSec: 500 }),
      gameSec: 500,
      authority: 'solo',
    }).travel,
    'heat_relief'
  );

  // Independent lifetimes: expired buff + raw thermal -> expired; expired buff + active actor.warmth -> travel only.
  const expBuffRaw = projectMealEffects({ receipt, activeMealBuff: buff, status: chilled, gameSec: 800, authority: 'solo', ambientC: 35 });
  assert.equal(expBuffRaw.source, 'expired');
  assert.equal(expBuffRaw.reason, 'expired_time');
  assert.strictEqual(expBuffRaw.travel, false);

  const expBuffActor = projectMealEffects({
    receipt,
    activeMealBuff: buff,
    status: makeActorStatus({
      tags: ['actor', 'heat_relief'],
      values: { heatExposure: 5 },
      active: [{ ...actorReliefRow[0], remainingSec: 300 }],
      gameSec: 800,
    }),
    gameSec: 800,
    authority: 'solo',
  });
  assert.equal(expBuffActor.source, 'committed');
  assert.equal(expBuffActor.combat, null);
  assert.equal(expBuffActor.hud, null);
  assert.equal(expBuffActor.travel, 'heat_relief');

  // Negative zero gameSec normalizes cleanly.
  const zeroReceipt = makeReceipt({ actorId: 'ada', commandId: 'z1', dishUid: 'inst_z_1' });
  const zeroBuff = makeBuff({ appliedAtGameSec: 0, expiresAtGameSec: 600, durationGameSeconds: 600, remainingGameSeconds: 600, thermalStatus: null });
  const zeroRes = projectMealEffects({ receipt: zeroReceipt, activeMealBuff: zeroBuff, gameSec: -0, authority: 'solo' });
  assert.equal(zeroRes.source, 'committed');
  assert.equal(Object.is(zeroRes.hud.appliedAtGameSec, 0), true);
  assert.equal(zeroRes.hud.remainingGameSeconds, 600);
});

test('missing proof, preview, replay refresh refusal, and never downgrading a bad receipt to legacy', () => {
  const receipt = makeReceipt({ actorId: 'ada', commandId: 'c_replay', dishUid: 'inst_r_1' });
  const buff = makeBuff({ appliedAtGameSec: 400, expiresAtGameSec: 1000, durationGameSeconds: 600, remainingGameSeconds: 600 });
  const rawThermal = startMealTemperature({ id: HOT_ASSET }, 100);

  // Clean empty input -> none.
  const empty = projectMealEffects({ gameSec: 500, authority: 'solo' });
  assert.deepEqual(empty, { source: 'none', reason: null, combat: null, travel: false, hud: null });

  // Missing proof on buff or raw dish thermal.
  assert.equal(projectMealEffects({ activeMealBuff: buff, gameSec: 500, authority: 'solo' }).reason, 'missing_proof');
  assert.equal(projectMealEffects({ status: rawThermal, gameSec: 500, authority: 'solo' }).reason, 'missing_proof');
  assert.equal(projectMealEffects({ activeMealBuff: buff, legacy: { eligible: false }, gameSec: 500, authority: 'solo' }).reason, 'missing_proof');

  // Preview rejected in all positions.
  assert.equal(projectMealEffects({ receipt, activeMealBuff: buff, preview: true, gameSec: 500, authority: 'solo' }).reason, 'preview_not_committed');
  assert.equal(projectMealEffects({ receipt: { ok: true, preview: true, receipt }, activeMealBuff: buff, gameSec: 500, authority: 'solo' }).reason, 'preview_not_committed');
  assert.equal(projectMealEffects({ receipt, activeMealBuff: makeBuff({ preview: true }), gameSec: 500, authority: 'solo' }).reason, 'preview_not_committed');
  assert.equal(projectMealEffects({ receipt, activeMealBuff: makeBuff({ isPreview: true }), gameSec: 500, authority: 'solo' }).reason, 'preview_not_committed');
  assert.equal(projectMealEffects({ activeMealBuff: buff, legacy: { eligible: true, source: 'preview' }, gameSec: 500, authority: 'solo' }).reason, 'preview_not_committed');

  // Failed, replayed, or malformed receipts are rejected even when legacy is true.
  const replayCases = [
    { ok: false, reason: 'denied' },
    { ok: true, idempotentReplay: true, receipt },
    { ok: true, replay: true, receipt },
    { ...receipt, idempotentReplay: true },
    { ...receipt, replay: true },
    { ok: true, idempotentReplay: 'yes', receipt },
  ];
  for (const bad of replayCases) {
    const res = projectMealEffects({ receipt: bad, activeMealBuff: buff, legacy: true, gameSec: 500, authority: 'solo' });
    assert.equal(res.source, 'invalid');
    assert.equal(res.combat, null);
    assert.strictEqual(res.travel, false);
    assert.equal(res.hud, null);
  }
  assert.equal(projectMealEffects({ receipt: { ok: false, reason: 'denied' }, activeMealBuff: buff, legacy: true, gameSec: 500, authority: 'solo' }).reason, 'unsuccessful_receipt');
  assert.equal(projectMealEffects({ receipt: { ok: true, idempotentReplay: true, receipt }, activeMealBuff: buff, legacy: true, gameSec: 500, authority: 'solo' }).reason, 'idempotent_replay');
  assert.equal(projectMealEffects({ receipt: { ok: true, replay: true, receipt }, activeMealBuff: buff, legacy: true, gameSec: 500, authority: 'solo' }).reason, 'idempotent_replay');

  // Real commitServing replay wrapper is rejected.
  const binding = { version: 1, foodItemId: 'dish_soup', recipeId: SOUP_RECIPE, portions: 1 };
  const cmd = { actorId: 'ada', commandId: 'cs_1', dishUid: 'inst_cs_1', expectedRevision: 0 };
  const commitState = { dishUid: 'inst_cs_1', tableId: 'oak', binding, remaining: 1, revision: 0, commands: [], receipts: new Map() };
  const first = commitServing({
    binding,
    command: cmd,
    state: commitState,
    transact: (plan) => ({ ok: true, receipt: recordServing(commitState, plan.command, commitState.receipts) }),
  });
  const second = commitServing({ binding, command: cmd, state: commitState, transact: () => assert.fail('must replay') });
  assert.equal(projectMealEffects({ receipt: first, activeMealBuff: buff, gameSec: 500, authority: 'solo' }).source, 'committed');
  assert.equal(projectMealEffects({ receipt: second, activeMealBuff: buff, gameSec: 500, authority: 'solo' }).reason, 'idempotent_replay');

  // Corrupted receipts never downgrade to legacy.
  for (const bad of [{}, [], 'corrupt', 42, { ...receipt, revision: 0 }, { ...receipt, remaining: -1 }, { ...receipt, extra: 1 }]) {
    const res = projectMealEffects({ receipt: bad, activeMealBuff: buff, legacy: true, gameSec: 500, authority: 'solo' });
    assert.equal(res.source, 'invalid');
    assert.equal(res.reason, 'invalid_receipt');
  }
  assert.equal(
    projectMealEffects({ receipt: { ...receipt, dishUid: SOUP_RECIPE }, activeMealBuff: buff, legacy: true, gameSec: 500, authority: 'solo' }).reason,
    'asset_id_not_instance_id'
  );

  // Re-projecting the same first-commit receipt never refreshes remaining time or resurrects expired buff.
  const t500 = projectMealEffects({ receipt, activeMealBuff: buff, gameSec: 500, authority: 'solo' });
  const t900 = projectMealEffects({ receipt, activeMealBuff: buff, gameSec: 900, authority: 'solo' });
  const t1000 = projectMealEffects({ receipt, activeMealBuff: buff, legacy: true, gameSec: 1000, authority: 'solo' });
  assert.equal(t500.hud.remainingGameSeconds, 500);
  assert.equal(t900.hud.remainingGameSeconds, 100);
  assert.equal(t1000.source, 'expired');
  assert.equal(t1000.reason, 'expired_time');

  // Valid receipt + legacy: true stays committed (never labelled legacy).
  assert.equal(projectMealEffects({ receipt, activeMealBuff: buff, legacy: true, gameSec: 500, authority: 'solo' }).source, 'committed');
});

test('battles, long rest, companions, skills, utensils, and V10 combat math integration', () => {
  const receipt = makeReceipt({ actorId: 'ada', commandId: 'v10_1', dishUid: 'inst_v10_1', returnItemId: 'vessel_clay_bowl' });
  const buff = makeBuff({ isGreatSuccess: true });
  const proj = projectMealEffects({ receipt, activeMealBuff: buff, gameSec: 500, authority: 'solo' });

  assert.equal(proj.source, 'committed');
  assert.equal(proj.combat.utensilId, 'charcoal_grill');
  assert.equal(proj.hud.utensilId, 'charcoal_grill');
  assert.equal(proj.hud.returnItemId, 'vessel_clay_bowl');
  assert.equal(proj.combat.tempHp, 12);
  assert.equal(proj.combat.attackBonus, 2);
  assert.equal(proj.combat.damageBonus, 3);
  assert.equal(proj.combat.baseCritChancePct, 4);
  assert.equal(proj.combat.companionLinkCritBonusPct, 3);
  assert.equal(proj.combat.critChancePct, 7);
  assert.equal(proj.combat.poiseBreakPct, 20);
  assert.equal(proj.combat.poiseDamageBonus, 5);
  assert.equal(proj.combat.spellAttackBonus, 2);
  assert.equal(proj.combat.spellDcBonus, 1);
  assert.equal(proj.combat.saveBonus, 2);
  assert.deepEqual(proj.combat.saveBonuses, { con: 1, wis: 2 });
  assert.deepEqual(proj.combat.skillBonuses, { perception: 3, survival: 2 });
  assert.deepEqual(proj.combat.resistances, ['fire']);
  assert.equal(proj.combat.activeCompanionReactions.length, 1);
  assert.equal(proj.combat.remainingBattles, 3);
  assert.equal(proj.combat.remainingLongRests, 1);
  assert.equal(proj.combat.untilLongRest, false);
  assertDeepFrozen(proj);

  // Feeds directly into V10 combat helpers without mutation or throwing on frozen payload.
  const unit = { id: 'ada', baseAC: 12, abilities: { DEX: 12 }, tempHp: 0 };
  applyMealBuffToUnitV10(unit, proj.combat);
  assert.equal(unit.tempHp, 12);
  const mods = evaluateUnitV10CombatModifiers(unit);
  assert.equal(mods.meal.active, true);
  assert.equal(mods.meal.attackBonus, 2);
  assert.equal(mods.meal.damageBonus, 3);

  // Low crit meal exposes exact critChancePct so downstream clears stale mealCritBonusPct.
  const lowCrit = projectMealEffects({
    receipt,
    activeMealBuff: makeBuff({ effects: { critChancePct: 2, companionLinkCritBonusPct: 0 } }),
    gameSec: 500,
    authority: 'solo',
  });
  assert.equal(lowCrit.combat.critChancePct, 2);

  // Battle-count expiry vs untilLongRest semantics.
  assert.equal(
    projectMealEffects({ receipt, activeMealBuff: makeBuff({ untilLongRest: false, remainingBattles: 1 }), gameSec: 500, authority: 'solo' }).source,
    'committed'
  );
  const zeroBattles = projectMealEffects({
    receipt,
    activeMealBuff: makeBuff({ untilLongRest: false, remainingBattles: 0 }),
    gameSec: 500,
    authority: 'solo',
  });
  assert.equal(zeroBattles.source, 'expired');
  assert.equal(zeroBattles.reason, 'expired_battles');

  // untilLongRest: true survives remainingBattles === 0 while remainingLongRests > 0.
  assert.equal(
    projectMealEffects({
      receipt,
      activeMealBuff: makeBuff({ untilLongRest: true, remainingBattles: 0, remainingLongRests: 1 }),
      gameSec: 500,
      authority: 'solo',
    }).source,
    'committed'
  );

  // Long rest expiry clears both untilLongRest: true and false.
  for (const untilLongRest of [true, false]) {
    const rested = projectMealEffects({
      receipt,
      activeMealBuff: makeBuff({ untilLongRest, remainingLongRests: 0, remainingBattles: 5 }),
      gameSec: 500,
      authority: 'solo',
    });
    assert.equal(rested.source, 'expired');
    assert.equal(rested.reason, 'expired_long_rest');
  }

  // Long-rest-only meal (no durationGameSeconds/expiresAtGameSec) remains valid until long rest.
  const restOnly = projectMealEffects({
    receipt,
    activeMealBuff: {
      recipeId: SOUP_RECIPE,
      dishName: '酒馆晚宴',
      untilLongRest: true,
      remainingLongRests: 1,
      effects: { allAttackBonus: 1 },
    },
    gameSec: 500,
    authority: 'solo',
  });
  assert.equal(restOnly.source, 'committed');
  assert.equal(restOnly.hud.remainingGameSeconds, null);
  assert.equal(restOnly.combat.attackBonus, 1);

  // Mutating original input after projection does not affect returned projection.
  const mutableBuff = makeBuff();
  const snap = projectMealEffects({ receipt, activeMealBuff: mutableBuff, gameSec: 500, authority: 'solo' });
  mutableBuff.effects.resistances.push('cold');
  mutableBuff.effects.skillBonuses.perception = 99;
  assert.deepEqual(snap.combat.resistances, ['fire']);
  assert.equal(snap.combat.skillBonuses.perception, 3);
});

test('three-course banquet receipt matching and anti-forgery guards', () => {
  const courses = [
    { uid: 'd_1', instanceId: 'inst_c_1', recipeId: TROUT_RECIPE, name: '前菜' },
    { uid: 'd_2', instanceId: 'inst_c_2', recipeId: SOUP_RECIPE, name: '主菜' },
    { uid: 'd_3', instanceId: 'inst_c_3', recipeId: JELLY_RECIPE, name: '甜点' },
  ];
  const banquetBuff = makeBuff({
    recipeId: 'banquet_three_course_symphony',
    dishName: '三道式全席盛宴',
    isThreeCourseBanquet: true,
    untilLongRest: true,
    remainingLongRests: 2,
    courses,
  });
  const r1 = makeReceipt({ actorId: 'ada', commandId: 'b1', dishUid: 'inst_c_1', recipeId: TROUT_RECIPE });
  const r2 = makeReceipt({ actorId: 'ada', commandId: 'b2', dishUid: 'inst_c_2', recipeId: SOUP_RECIPE });
  const r3 = makeReceipt({ actorId: 'ada', commandId: 'b3', dishUid: 'inst_c_3', recipeId: JELLY_RECIPE });

  // Order-independent 3-receipt match succeeds.
  const ok = projectMealEffects({ receipt: [r3, r1, r2], activeMealBuff: banquetBuff, gameSec: 500, authority: 'solo' });
  assert.equal(ok.source, 'committed');
  assert.equal(ok.hud.isThreeCourseBanquet, true);
  assert.equal(ok.hud.courses.length, 3);
  assertDeepFrozen(ok);

  // Single consolidated banquet receipt also succeeds.
  const singleBanquet = makeReceipt({ actorId: 'ada', commandId: 'ball', dishUid: 'inst_banq_1', recipeId: 'banquet_three_course_symphony' });
  assert.equal(projectMealEffects({ receipt: singleBanquet, activeMealBuff: banquetBuff, gameSec: 500, authority: 'solo' }).source, 'committed');

  // One appetizer receipt cannot unlock a 3-course banquet.
  assert.equal(projectMealEffects({ receipt: r1, activeMealBuff: banquetBuff, gameSec: 500, authority: 'solo' }).reason, 'recipe_mismatch');
  // Partial, duplicate, mixed-actor, or wrong-count arrays are rejected.
  assert.equal(projectMealEffects({ receipt: [r1, r2], activeMealBuff: banquetBuff, gameSec: 500, authority: 'solo' }).reason, 'receipt_mismatch');
  assert.equal(projectMealEffects({ receipt: [r1, r1, r3], activeMealBuff: banquetBuff, gameSec: 500, authority: 'solo' }).reason, 'duplicate_receipt');
  const r2Bob = makeReceipt({ actorId: 'bob', commandId: 'b2b', dishUid: 'inst_c_2', recipeId: SOUP_RECIPE });
  assert.equal(projectMealEffects({ receipt: [r1, r2Bob, r3], activeMealBuff: banquetBuff, gameSec: 500, authority: 'solo' }).reason, 'actor_mismatch');
  // Multi-receipt array rejected on single-dish buff.
  assert.equal(projectMealEffects({ receipt: [r1, r2], activeMealBuff: makeBuff({ recipeId: TROUT_RECIPE }), gameSec: 500, authority: 'solo' }).reason, 'receipt_mismatch');
});

test('authority matrix (solo, host, guest) and cross-world isolation', () => {
  const receipt = makeReceipt({ actorId: 'ada', commandId: 'auth_1', dishUid: 'inst_a_1' });
  const buff = makeBuff();
  const rawThermal = startMealTemperature({ id: HOT_ASSET }, 100);
  const beaKey = subjectKey({ worldId: WORLD_ID, kind: 'actor', id: 'bea' });
  const guestWarmView = Object.freeze({ key: beaKey, tags: Object.freeze(['actor', 'warmth']), values: Object.freeze({ coldExposure: 5 }) });
  const guestPlainView = Object.freeze({ key: beaKey, tags: Object.freeze(['actor']), values: Object.freeze({ coldExposure: 10 }) });

  // Host allows committed receipts, forbids legacy local fallback.
  assert.equal(projectMealEffects({ receipt, activeMealBuff: buff, gameSec: 500, authority: 'host' }).source, 'committed');
  assert.equal(projectMealEffects({ activeMealBuff: buff, legacy: true, gameSec: 500, authority: 'host' }).reason, 'legacy_requires_solo');

  // Guest rejects receipts, local buffs, legacy, raw dish thermal, and unkeyed statuses.
  assert.equal(projectMealEffects({ receipt, gameSec: 500, authority: 'guest' }).reason, 'guest_authority');
  assert.equal(projectMealEffects({ activeMealBuff: buff, gameSec: 500, authority: 'guest' }).reason, 'guest_authority');
  assert.equal(projectMealEffects({ legacy: true, gameSec: 500, authority: 'guest' }).reason, 'legacy_requires_solo');
  assert.equal(projectMealEffects({ status: rawThermal, gameSec: 500, authority: 'guest' }).reason, 'guest_authority');
  assert.equal(projectMealEffects({ status: { tags: ['warmth'], values: {} }, gameSec: 500, authority: 'guest' }).reason, 'invalid_status');

  // Guest reads canonical keyed host-replicated actor view only for matching actor & world.
  const gWarm = projectMealEffects({ status: guestWarmView, gameSec: 500, authority: 'guest', actorId: 'bea', worldId: WORLD_ID });
  assert.deepEqual(gWarm, { source: 'committed', reason: null, combat: null, travel: 'warmth', hud: null });
  const gPlain = projectMealEffects({ status: guestPlainView, gameSec: 500, authority: 'guest', actorId: 'bea', worldId: WORLD_ID });
  assert.deepEqual(gPlain, { source: 'none', reason: null, combat: null, travel: false, hud: null });
  assert.equal(projectMealEffects({ status: guestWarmView, gameSec: 500, authority: 'guest', actorId: 'ada', worldId: WORLD_ID }).reason, 'actor_mismatch');
  assert.equal(projectMealEffects({ status: guestWarmView, gameSec: 500, authority: 'guest', actorId: 'bea', worldId: OTHER_WORLD_ID }).reason, 'world_mismatch');

  // Cross-world sourceKey inside active row and item-kind status key rejected.
  const crossSourceStatus = makeActorStatus({
    gameSec: 500,
    active: [{
      targetKey: subjectKey({ worldId: WORLD_ID, kind: 'actor', id: 'ada' }),
      effectId: 'actor.warmth',
      sourceKey: subjectKey({ worldId: OTHER_WORLD_ID, kind: 'item', id: 'inst_x' }),
      stacks: 1,
      expiresAt: 1600,
    }],
  });
  assert.equal(projectMealEffects({ status: crossSourceStatus, gameSec: 500, authority: 'solo' }).reason, 'world_mismatch');
  const itemKeyStatus = { key: subjectKey({ worldId: WORLD_ID, kind: 'item', id: 'inst_x' }), tags: ['warm'], values: {} };
  assert.equal(projectMealEffects({ status: itemKeyStatus, gameSec: 500, authority: 'solo' }).reason, 'invalid_status');

  // Missing or unknown authority rejected.
  assert.equal(projectMealEffects({ gameSec: 500 }).reason, 'invalid_authority');
  assert.equal(projectMealEffects({ gameSec: 500, authority: 'admin' }).reason, 'invalid_authority');
});

test('stale status, tag spoofing, legacy thermal fallback rules, and bad-save/getter/poisoning guards', () => {
  const receipt = makeReceipt({ actorId: 'ada', commandId: 'guard_1', dishUid: 'inst_g_1' });
  const buff = makeBuff();
  const warm = startMealTemperature({ id: HOT_ASSET }, 100);

  // Stale status.gameSec !== gameSec rejected; expired row in active overrides tag; empty active overrides spoofed tag.
  assert.equal(
    projectMealEffects({ receipt, activeMealBuff: buff, status: makeActorStatus({ gameSec: 499 }), gameSec: 500, authority: 'solo' }).reason,
    'stale_status'
  );
  const expiredRowNoGameSec = {
    key: subjectKey({ worldId: WORLD_ID, kind: 'actor', id: 'ada' }),
    tags: ['actor', 'warmth'],
    values: {},
    active: [{
      targetKey: subjectKey({ worldId: WORLD_ID, kind: 'actor', id: 'ada' }),
      effectId: 'actor.warmth',
      sourceKey: subjectKey({ worldId: WORLD_ID, kind: 'item', id: 'inst_g_1' }),
      stacks: 1,
      expiresAt: 500,
    }],
  };
  assert.strictEqual(
    projectMealEffects({ receipt, activeMealBuff: buff, status: expiredRowNoGameSec, gameSec: 500, authority: 'solo' }).travel,
    false
  );
  const spoofedTagEmptyActive = makeActorStatus({ tags: ['actor', 'warmth'], active: [], gameSec: 500 });
  assert.strictEqual(
    projectMealEffects({ receipt, activeMealBuff: buff, status: spoofedTagEmptyActive, gameSec: 500, authority: 'solo' }).travel,
    false
  );
  // Unkeyed status without active rejected even on solo.
  assert.equal(projectMealEffects({ status: { tags: ['warmth'], values: {} }, gameSec: 500, authority: 'solo' }).reason, 'invalid_status');

  // Committed mode never reads activeMealBuff.thermalStatus when status is omitted or null.
  assert.strictEqual(projectMealEffects({ receipt, activeMealBuff: buff, gameSec: 500, authority: 'solo' }).travel, false);
  assert.strictEqual(projectMealEffects({ receipt, activeMealBuff: buff, status: null, gameSec: 500, authority: 'solo' }).travel, false);

  // Legacy mode reads embedded thermalStatus only when status is omitted, not when status is null or actor status.
  assert.equal(projectMealEffects({ activeMealBuff: buff, legacy: true, gameSec: 500, authority: 'solo' }).travel, 'warmth');
  assert.strictEqual(projectMealEffects({ activeMealBuff: buff, legacy: true, gameSec: 1300, authority: 'solo' }).travel, false);
  assert.strictEqual(projectMealEffects({ activeMealBuff: buff, status: null, legacy: true, gameSec: 500, authority: 'solo' }).travel, false);
  assert.strictEqual(projectMealEffects({ activeMealBuff: buff, status: makeActorStatus({ tags: ['actor'], active: [], gameSec: 500 }), legacy: true, gameSec: 500, authority: 'solo' }).travel, false);

  // Reheated raw dish thermal (startedAtGameSec > appliedAtGameSec) rejected; future thermal without buff is inactive.
  assert.equal(
    projectMealEffects({ receipt, activeMealBuff: buff, status: { kind: 'warm', startedAtGameSec: 450 }, gameSec: 500, authority: 'solo' }).reason,
    'invalid_status'
  );
  assert.strictEqual(
    projectMealEffects({ receipt, activeMealBuff: null, status: { kind: 'warm', startedAtGameSec: 600 }, gameSec: 500, authority: 'solo' }).travel,
    false
  );

  // Clock before applied or save rejected.
  assert.equal(projectMealEffects({ receipt, activeMealBuff: buff, gameSec: 399, authority: 'solo' }).reason, 'clock_before_applied');
  assert.equal(
    projectMealEffects({
      activeMealBuff: makeBuff({ appliedAtGameSec: undefined, expiresAtGameSec: undefined, remainingGameSeconds: 500 }),
      legacy: { eligible: true, savedAtGameSec: 600 },
      gameSec: 599,
      authority: 'solo',
    }).reason,
    'clock_before_save'
  );

  // Recipe and dish mismatches between receipt and buff.
  assert.equal(projectMealEffects({ receipt, activeMealBuff: makeBuff({ recipeId: TROUT_RECIPE }), gameSec: 500, authority: 'solo' }).reason, 'recipe_mismatch');
  assert.equal(projectMealEffects({ receipt, activeMealBuff: makeBuff({ dishUid: 'inst_other' }), gameSec: 500, authority: 'solo' }).reason, 'dish_mismatch');
  assert.equal(projectMealEffects({ receipt, activeMealBuff: makeBuff({ instanceId: 'inst_other' }), gameSec: 500, authority: 'solo' }).reason, 'dish_mismatch');

  // Non-plain, unknown key, dangerous key, symbol key, and invalid primitive inputs.
  for (const bad of [null, undefined, [], 'str', new Date()]) {
    assert.equal(projectMealEffects(bad).reason, 'invalid_input');
  }
  assert.equal(projectMealEffects({ gameSec: 500, authority: 'solo', extra: 1 }).reason, 'unknown_field');
  assert.equal(projectMealEffects({ gameSec: -1, authority: 'solo' }).reason, 'invalid_game_sec');
  assert.equal(projectMealEffects({ gameSec: Number.NaN, authority: 'solo' }).reason, 'invalid_game_sec');
  assert.equal(projectMealEffects({ gameSec: Number.POSITIVE_INFINITY, authority: 'solo' }).reason, 'invalid_game_sec');
  assert.equal(projectMealEffects({ gameSec: 500, authority: 'solo', ambientC: '30' }).reason, 'invalid_ambient_c');
  assert.equal(projectMealEffects({ gameSec: 500, authority: 'solo', [Symbol('x')]: 1 }).reason, 'invalid_input');

  const protoPoison = { gameSec: 500, authority: 'solo' };
  Object.defineProperty(protoPoison, '__proto__', { enumerable: true, value: { polluted: true } });
  assert.equal(projectMealEffects(protoPoison).reason, 'invalid_input');

  // Invalid legacy shapes.
  for (const badLegacy of ['yes', 1, [], {}, { eligible: 'true' }, { eligible: true, noReceipt: false }, { eligible: true, extra: 1 }]) {
    assert.equal(projectMealEffects({ gameSec: 500, authority: 'solo', legacy: badLegacy }).reason, 'invalid_legacy');
  }

  // Corrupt buff saves.
  const circularBuff = makeBuff();
  circularBuff.self = circularBuff;
  const badBuffs = [
    makeBuff({ remainingGameSeconds: -1 }),
    makeBuff({ durationGameSeconds: 100, remainingGameSeconds: 200 }),
    makeBuff({ appliedAtGameSec: 500, expiresAtGameSec: 400 }),
    makeBuff({ remainingBattles: 1.5 }),
    makeBuff({ remainingLongRests: 0.5 }),
    makeBuff({ isDubious: true }),
    makeBuff({ dishName: 123 }),
    makeBuff({ effects: { allAttackBonus: Number.NaN } }),
    makeBuff({ effects: { allAttackBonus: '2' } }),
    makeBuff({ effects: 'bad' }),
    makeBuff({ thermalStatus: { kind: 'warm', startedAtGameSec: 1e308 } }),
    makeBuff({ thermalStatus: { kind: 'warm', startedAtGameSec: Number.MAX_VALUE } }),
    makeBuff({ thermalStatus: { kind: 'warm', startedAtGameSec: 0, extra: 1 } }),
    { recipeId: SOUP_RECIPE, effects: { allAttackBonus: 1 } }, // no lifetime at all
    circularBuff,
  ];
  for (let i = 0; i < badBuffs.length; i += 1) {
    assert.equal(
      projectMealEffects({ receipt, activeMealBuff: badBuffs[i], gameSec: 500, authority: 'solo' }).reason,
      'invalid_buff',
      `badBuffs[${i}]`
    );
  }

  // Duration precision loss at extreme gameSec and exhausted remainingGameSeconds with future expiresAtGameSec.
  assert.equal(
    projectMealEffects({
      receipt,
      activeMealBuff: makeBuff({ appliedAtGameSec: 1e308, durationGameSeconds: 3600, remainingGameSeconds: 3600, expiresAtGameSec: undefined, thermalStatus: null }),
      gameSec: 1e308,
      authority: 'solo',
    }).reason,
    'invalid_buff'
  );
  const exhausted = projectMealEffects({
    receipt,
    activeMealBuff: makeBuff({ remainingGameSeconds: 0, expiresAtGameSec: 4000 }),
    gameSec: 500,
    authority: 'solo',
  });
  assert.equal(exhausted.source, 'expired');
  assert.equal(exhausted.reason, 'expired_time');

  // Invalid actor status wrappers and tampered active rows.
  assert.equal(projectMealEffects({ status: { ok: false, reason: 'disposed' }, gameSec: 500, authority: 'solo' }).reason, 'invalid_status');
  assert.equal(
    projectMealEffects({
      status: { key: subjectKey({ worldId: WORLD_ID, kind: 'actor', id: 'ada' }), tags: ['warmth'], values: {}, active: undefined },
      gameSec: 500,
      authority: 'solo',
    }).reason,
    'invalid_status'
  );
  assert.equal(
    projectMealEffects({
      status: makeActorStatus({
        gameSec: 500,
        active: [{
          targetKey: subjectKey({ worldId: WORLD_ID, kind: 'actor', id: 'bob' }),
          effectId: 'actor.warmth',
          sourceKey: subjectKey({ worldId: WORLD_ID, kind: 'item', id: 'inst_g_1' }),
          stacks: 1,
          expiresAt: 1600,
        }],
      }),
      gameSec: 500,
      authority: 'solo',
    }).reason,
    'invalid_status'
  );
  assert.equal(
    projectMealEffects({
      status: makeActorStatus({
        gameSec: 500,
        active: [{
          targetKey: subjectKey({ worldId: WORLD_ID, kind: 'actor', id: 'ada' }),
          effectId: 'actor.warmth',
          sourceKey: subjectKey({ worldId: WORLD_ID, kind: 'item', id: 'inst_g_1' }),
          stacks: 1,
          expiresAt: 600,
          remainingSec: 9999,
        }],
      }),
      gameSec: 500,
      authority: 'solo',
    }).reason,
    'invalid_status'
  );

  // Accessors / getters are never invoked anywhere in input, receipt, buff, status, or legacy.
  const trap = (obj, prop) => {
    Object.defineProperty(obj, prop, {
      enumerable: true,
      get() {
        assert.fail(`getter invoked on ${prop}`);
      },
    });
    return obj;
  };
  assert.equal(projectMealEffects(trap({ gameSec: 500, authority: 'solo' }, 'receipt')).source, 'invalid');
  assert.equal(projectMealEffects({ receipt: trap({ ...receipt }, 'commandId'), activeMealBuff: buff, gameSec: 500, authority: 'solo' }).reason, 'invalid_receipt');
  assert.equal(projectMealEffects({ receipt, activeMealBuff: trap(makeBuff(), 'dishName'), gameSec: 500, authority: 'solo' }).reason, 'invalid_buff');
  const nestedGetterBuff = makeBuff();
  trap(nestedGetterBuff.effects, 'tempHp');
  assert.equal(projectMealEffects({ receipt, activeMealBuff: nestedGetterBuff, gameSec: 500, authority: 'solo' }).reason, 'invalid_buff');
  assert.equal(projectMealEffects({ receipt, activeMealBuff: buff, status: trap({ ...warm }, 'kind'), gameSec: 500, authority: 'solo' }).reason, 'invalid_status');
  assert.equal(projectMealEffects({ activeMealBuff: buff, legacy: trap({}, 'eligible'), gameSec: 500, authority: 'solo' }).reason, 'invalid_legacy');
});

test('real CookingSystemV10 consumeMeal output projects cleanly and rejects replay wrapper', (t) => {
  const clock = new WorldClock({ totalGameSeconds: 100 });
  const inventory = new InventoryService({ defaultMaxSlots: 12 });
  inventory.ensureActor('ada', []);
  const cooking = new CookingSystemV10({ worldClock: clock, inventoryService: inventory, actorId: 'ada' });
  t.after(() => {
    cooking.dispose();
    inventory.dispose();
    clock.dispose();
  });

  const recipe = CULINARY_RECIPES.find((r) => r.id === TROUT_RECIPE);
  assert.ok(recipe);
  cooking.unlockedRecipes.add(recipe.id);
  for (const ingId of recipe.ingredients) {
    assert.equal(inventory.addItems('ada', [{ itemId: ingId, quantity: 1 }]).ok, true);
  }
  const cooked = cooking.cookByRecipe(recipe.id, { forcedD20: 14, disableMasteryProc: true });
  assert.equal(cooked.ok, true, cooked.reason);

  clock.advanceBy(200, 'exploration'); // t = 300
  const ate = cooking.consumeMeal(cooked.dish.uid, { actorId: 'ada', commandId: 'real_eat_1' });
  assert.equal(ate.ok, true, ate.reason);
  assert.ok(ate.receipt);

  const proj = projectMealEffects({
    receipt: ate.receipt,
    activeMealBuff: ate.activeMealBuff,
    status: ate.activeMealBuff.thermalStatus,
    gameSec: clock.getTotalGameSeconds(),
    authority: 'solo',
    actorId: 'ada',
  });
  assert.equal(proj.source, 'committed');
  assert.equal(proj.travel, 'warmth');
  assert.equal(proj.hud.thermalRemainingSec, 1000);
  assert.ok(proj.combat);
  assertDeepFrozen(proj);

  // Replay wrapper from CookingSystemV10 is rejected and cannot refresh thermal.
  const replay = cooking.consumeMeal(cooked.dish.uid, { actorId: 'ada', commandId: 'real_eat_1' });
  assert.equal(replay.idempotentReplay, true);
  assert.equal(
    projectMealEffects({ receipt: replay, activeMealBuff: ate.activeMealBuff, gameSec: 300, authority: 'solo' }).reason,
    'idempotent_replay'
  );

  // Advance to exact dish thermal expiry (100 + 1200 = 1300).
  clock.advanceBy(1000, 'exploration');
  const cooled = projectMealEffects({
    receipt: ate.receipt,
    activeMealBuff: ate.activeMealBuff,
    status: ate.activeMealBuff.thermalStatus,
    gameSec: clock.getTotalGameSeconds(),
    authority: 'solo',
    actorId: 'ada',
  });
  assert.equal(cooled.source, 'committed');
  assert.strictEqual(cooled.travel, false);
  assert.equal(cooled.hud.thermalStatus, null);
});
