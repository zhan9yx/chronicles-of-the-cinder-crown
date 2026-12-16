import { isMealId, plainMealData } from './MealBinding.js';
import { servingFact } from './MealEffects.js';

const fields = new Set(['actorId','commandId','dishUid','expectedRevision']);
const count = n => Number.isSafeInteger(n) && n >= 0;
const fail = reason => ({ok:false,reason});

export function servingKey({actorId,commandId}) {
  return JSON.stringify([actorId,commandId]);
}

export function validServingCommand(command) {
  return plainMealData(command,fields) && isMealId(command.actorId) && isMealId(command.commandId) &&
    isMealId(command.dishUid) && count(command.expectedRevision);
}

// Restore the command history in commit order. Derive counters from the same
// receipts instead of accepting another independently editable portion count.
export function restoreServings(saved,readBinding) {
  const dishes = new Map(), receipts = new Map();
  if (saved === undefined) return {dishes,receipts};
  if (!Array.isArray(saved)) throw TypeError('Invalid serving history');
  for (const row of saved) {
    const {dishUid,ownerId,tableId,dish,commands} = row;
    const binding = readBinding(row.binding);
    if (![dishUid,ownerId,tableId].every(isMealId) || dishes.has(dishUid) ||
        !Array.isArray(commands) || !commands.length || commands.length > binding.portions ||
        commands.length !== row.revision ||
        dish?.uid !== dishUid || dish.itemId !== binding.foodItemId || dish.recipeId !== binding.recipeId)
      throw TypeError('Invalid saved dish');
    const state = {dishUid,ownerId,tableId,dish:structuredClone(dish),binding,
      remaining:binding.portions,revision:0,commands:[]};
    for (const raw of commands) {
      if (!validServingCommand(raw) || raw.dishUid !== dishUid || raw.expectedRevision !== state.revision ||
          receipts.has(servingKey(raw))) throw TypeError('Invalid saved serving command');
      recordServing(state,Object.freeze({...raw}),receipts);
    }
    dishes.set(dishUid,state);
  }
  return {dishes,receipts};
}

export function recordServing(state,command,receipts) {
  const {binding} = state;
  const remaining = state.remaining - 1, revision = state.revision + 1;
  const receipt = Object.freeze({actorId:command.actorId,commandId:command.commandId,
    dishUid:state.dishUid,recipeId:binding.recipeId,tableId:state.tableId ?? null,remaining,revision,
    returnItemId:remaining === 0 ? binding.returnItemId ?? null : null});
  state.commands.push(command);
  state.remaining = remaining;
  state.revision = revision;
  receipts.set(servingKey(command),{command,receipt});
  return receipt;
}

// The actor/command index is shared across dishes, including empty plates.
// Only the host transaction publishes the receipt alongside the effect.
// Optional onFact(fact) runs only on a successful first commit when factContext
// supplies a valid WorldContext adapter; subscriber errors never roll back state.
export function commitServing({binding,command,state,transact,onFact,factContext} = {}) {
  if (!validServingCommand(command)) return fail('invalid_command');
  const {actorId,commandId,dishUid,expectedRevision} = command;
  const receipts = state?.receipts, key = servingKey(command);
  if (!(receipts instanceof Map) && !Array.isArray(receipts)) return fail('missing_receipts');
  const previous = receipts instanceof Map ? receipts.get(key) :
    receipts.find(row => row?.command?.actorId === actorId && row.command.commandId === commandId);
  if (previous) {
    const old = previous.command;
    if (!validServingCommand(old) || servingKey(old) !== key || old.dishUid !== dishUid ||
        old.expectedRevision !== expectedRevision || previous.receipt == null) return fail('command_conflict');
    return {ok:true,receipt:previous.receipt,idempotentReplay:true};
  }
  if (state.dishUid !== dishUid) return fail('wrong_dish');
  if (!binding || binding.version !== 1 || !isMealId(binding.foodItemId) || !isMealId(binding.recipeId) ||
      !count(binding.portions) || !binding.portions ||
      (binding.returnItemId !== undefined && (!isMealId(binding.returnItemId) ||
        binding.foodItemId === binding.returnItemId))) return fail('invalid_binding');
  if (expectedRevision !== state.revision) return fail('revision_conflict');
  if (!count(state.remaining) || state.remaining > binding.portions || !count(state.revision+1))
    return fail('invalid_state');
  if (state.remaining === 0) return fail('dish_empty');
  if (typeof transact !== 'function') return fail('missing_transaction');
  const remainingAfter = state.remaining-1;
  const plan = Object.freeze({
    command:Object.freeze({actorId,commandId,dishUid,expectedRevision}),
    recipeId:binding.recipeId,foodItemId:binding.foodItemId,remainingAfter,
    returnItemId:remainingAfter === 0 ? binding.returnItemId ?? null : null,
    revision:state.revision+1,
  });
  const result = transact(plan);
  if (result?.ok === true && result.receipt != null) {
    if (result.idempotentReplay !== true && typeof onFact === 'function' && factContext != null) {
      let factFailed = false;
      try {
        const ctx = typeof factContext === 'function' ? factContext(result.receipt, plan) : factContext;
        if (ctx != null) {
          const fact = servingFact(result, ctx);
          if (fact && fact.ok !== false) {
            onFact(fact);
          }
        }
      } catch {
        factFailed = true;
      }
      if (factFailed) return {...result, projectionFailed:true};
    }
    return result;
  }
  return result?.ok === false && result.reason ? result : fail('transaction_failed');
}
