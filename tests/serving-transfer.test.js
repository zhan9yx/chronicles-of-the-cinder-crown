import test from 'node:test';
import assert from 'node:assert/strict';
import { readMealBinding } from '../src/domain/dining/MealBinding.js';
import { commitServing, servingKey } from '../src/domain/dining/ServingTransfer.js';

const spec = {version:1,foodItemId:'fish',recipeId:'roast',portions:2,returnItemId:'plate'};
const catalog = {hasItem:id => ['fish','plate'].includes(id),hasRecipe:id => id === 'roast'};
const binding = readMealBinding(spec,catalog);
const command = {actorId:'ada',commandId:'first',dishUid:'dinner',expectedRevision:0};

test('serving declarations require registered keys, exact fields and distinct returnable vessels', () => {
  assert.ok(Object.isFrozen(binding));
  assert.deepEqual(binding,spec);
  for (const change of [{version:2},{recipeId:'?'},{foodItemId:'?'},{returnItemId:'fish'},
    {returnItemId:'missing'},{returnItemId:null},{portions:0},{portions:Number.MAX_SAFE_INTEGER+1},
    {portions:1.2},{effect:() => assert.fail()}]) assert.throws(() => readMealBinding({...spec,...change},catalog));
  assert.throws(() => readMealBinding(spec,{}));
  const payload = {...spec};
  Object.defineProperty(payload,'recipeId',{get() { assert.fail('getter invoked'); }});
  assert.throws(() => readMealBinding(payload,catalog),TypeError);
});

test('two diners, retries, final plate and a restored receipt index share one commit point', () => {
  const state = {dishUid:'dinner',revision:0,remaining:2,receipts:new Map()};
  let full = true, effects = 0, returns = 0;
  const transact = plan => {
    if (plan.returnItemId && full) return {ok:false,reason:'inventory_full'};
    assert.ok(Object.isFrozen(plan.command));
    effects++;
    if (plan.returnItemId) returns++;
    state.revision = plan.revision;
    state.remaining = plan.remainingAfter;
    const receipt = {revision:plan.revision,returnItemId:plan.returnItemId};
    state.receipts.set(servingKey(plan.command),{command:plan.command,receipt});
    return {ok:true,receipt};
  };
  const take = changes => commitServing({binding,state,command:{...command,...changes},transact});
  assert.equal(take().receipt.returnItemId,null);
  assert.equal(take({expectedRevision:1}).reason,'command_conflict');
  assert.equal(take({dishUid:'other'}).reason,'command_conflict');
  const last = {actorId:'bob',expectedRevision:1};
  assert.equal(take(last).reason,'inventory_full');
  assert.equal(state.remaining,1);
  full = false;
  const final = take(last);
  assert.equal(final.receipt.returnItemId,'plate');
  assert.equal(take({commandId:'race',expectedRevision:1}).reason,'revision_conflict');
  state.receipts = structuredClone([...state.receipts.values()]);
  assert.deepEqual(take(last).receipt,final.receipt);
  assert.equal(take().idempotentReplay,true);
  assert.equal(take({commandId:'after',expectedRevision:2}).reason,'dish_empty');
  assert.deepEqual([effects,returns],[2,1]);
});

test('invalid arguments and missing inventory never publish a plan', () => {
  const state = Object.freeze({dishUid:'dinner',revision:0,remaining:2,receipts:[]});
  const args = {binding,state,command,transact:() => assert.fail()};
  for (const change of [{dishUid:'other'},{commandId:' '},{expectedRevision:'0'},{expectedRevision:-1},
    {actorId:null},{returnItemId:'free_plate'}])
    assert.equal(commitServing({...args,command:{...command,...change}}).ok,false);
  assert.equal(commitServing({...args,state:{...state,remaining:3}}).ok,false);
  assert.equal(commitServing({...args,transact:null}).ok,false);
  assert.equal(commitServing({...args,transact:() => ({ok:false,reason:'no_stock'})}).reason,'no_stock');
  assert.deepEqual(state.receipts,[]);
});
