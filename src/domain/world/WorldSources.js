import { worldRegistry } from '../../content/world_registry/index.js';

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason, extra) => Object.freeze(extra ? { ok: false, reason, ...extra } : { ok: false, reason });
const isId = value => typeof value === 'string' && value.length > 0 && value.trim() === value;
const isPlainRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value) &&
  [Object.prototype, null].includes(Object.getPrototypeOf(value));
const ownField = (row, key) => Object.getOwnPropertyDescriptor(row, key)?.value;

function readIdList(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype ||
      Reflect.ownKeys(value).length !== value.length + 1) return null;
  const out = [];
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value') || !isId(desc.value)) return null;
    out.push(desc.value);
  }
  return out;
}

function compareCodePoint(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Deterministic inventory commandId for a world-yield credit belonging to (actorId, eventId). */
export function yieldCommandId(actorId, eventId) {
  return 'world_yield_' + JSON.stringify([actorId, eventId]);
}

// Reverse index for encounter drops, harvests, vendors, recipes and narrative evidence.
// Multiple routes are alternatives. Every ingredient within a recipe is required.
export function sourcesFor({via,from,where,event='harvest',conditions=[]},registry=worldRegistry) {
  if (!Array.isArray(from) || !from.length || !Array.isArray(conditions)) return [];
  const available=new Set(from), flags=new Set(conditions);
  return registry.all().filter(row=>row.sources?.some(source=>
    source.via===via && source.from.every(key=>available.has(key)) &&
    (via!=='drop' || (where===source.where && event===(source.event??'harvest'))) &&
    (source.conditions??[]).every(flag=>flags.has(flag))));
}

function checkCardOrigin(card, { via, fromSet, where, event, condSet }) {
  let missing = null;
  for (const source of card.sources ?? []) {
    if (source.via !== via) continue;
    if (!source.from.every(key => fromSet.has(key))) continue;
    if (via === 'drop' && (where !== source.where || event !== (source.event ?? 'harvest'))) continue;
    const unmet = (source.conditions ?? []).filter(flag => !condSet.has(flag)).sort(compareCodePoint);
    if (unmet.length === 0) return { ok: true };
    if (missing === null || unmet.length < missing.length) missing = unmet;
  }
  return missing ? { ok: false, missingConditions: Object.freeze(missing) } : null;
}

/**
 * Verifies a gathered or dropped world-yield claim against canonical registry cards,
 * source origin/habitat/event constraints, required conditions, and optional ItemBindings.
 * Read-only and getter-safe; never mutates inventory or matches cards by display alias.
 */
export function verifyYieldSource(query, options = {}) {
  if (!isPlainRecord(query)) return fail('invalid_source');
  const registry = isPlainRecord(options) && options.registry ? options.registry : worldRegistry;
  if (typeof registry?.all !== 'function' || typeof registry?.get !== 'function') return fail('invalid_registry');
  const itemsForCard = isPlainRecord(options) && typeof options.itemsForCard === 'function'
    ? options.itemsForCard : null;

  const via = ownField(query, 'via');
  if (via !== 'gather' && via !== 'drop') return fail('invalid_source');
  const from = readIdList(ownField(query, 'from'));
  if (!from || from.length !== 1) return fail('no_matching_source');
  const rawConditions = hasOwn(query, 'conditions') ? ownField(query, 'conditions') : [];
  const conditions = rawConditions === undefined ? [] : readIdList(rawConditions);
  if (!conditions) return fail('invalid_source');

  const rawWhere = ownField(query, 'where');
  const rawEvent = ownField(query, 'event');
  let where;
  let event = 'harvest';
  if (via === 'gather') {
    if (rawWhere !== undefined || rawEvent !== undefined) return fail('invalid_source');
  } else {
    if (!isId(rawWhere)) return fail('no_matching_source');
    where = rawWhere;
    if (rawEvent !== undefined) {
      if (!isId(rawEvent)) return fail('invalid_source');
      event = rawEvent;
    }
  }

  const rawCardId = ownField(query, 'cardId');
  const rawItemId = ownField(query, 'itemId');
  if (rawCardId !== undefined && !isId(rawCardId)) return fail('invalid_source');
  if (rawItemId !== undefined && !isId(rawItemId)) return fail('invalid_source');
  if (rawCardId === undefined && rawItemId === undefined) return fail('invalid_source');

  const check = { via, fromSet: new Set(from), where, event, condSet: new Set(conditions) };
  if (rawCardId !== undefined) {
    const card = registry.get(rawCardId);
    if (!card || card.id !== rawCardId) return fail('unknown_source_card');
    if (rawItemId !== undefined) {
      if (itemsForCard) {
        const bound = itemsForCard(card.id);
        if (!Array.isArray(bound) || !bound.includes(rawItemId)) return fail('unbound_source', { cardId: card.id });
      } else if (rawItemId !== card.id) {
        return fail('unbound_source', { cardId: card.id });
      }
    }
    const status = checkCardOrigin(card, check);
    if (status?.ok) return Object.freeze({ ok: true, cardId: card.id, itemId: rawItemId ?? card.id });
    if (status) {
      return fail('source_conditions_unmet', { cardId: card.id, missingConditions: status.missingConditions });
    }
    return fail('no_matching_source', { cardId: card.id });
  }

  let candidates;
  if (itemsForCard) {
    candidates = registry.all().filter(row => {
      const bound = itemsForCard(row.id);
      return Array.isArray(bound) && bound.includes(rawItemId);
    });
    if (!candidates.length) return fail('unbound_source');
  } else {
    const card = registry.get(rawItemId);
    if (!card || card.id !== rawItemId) return fail('unknown_source_card');
    candidates = [card];
  }

  const matched = [];
  let bestUnmet = null;
  for (const card of candidates) {
    const status = checkCardOrigin(card, check);
    if (status?.ok) matched.push(card.id);
    else if (status && (!bestUnmet || status.missingConditions.length < bestUnmet.missingConditions.length)) {
      bestUnmet = { cardId: card.id, missingConditions: status.missingConditions };
    }
  }
  if (matched.length === 1) return Object.freeze({ ok: true, cardId: matched[0], itemId: rawItemId });
  if (matched.length > 1) return fail('ambiguous_source');
  if (bestUnmet) return fail('source_conditions_unmet', bestUnmet);
  return fail('no_matching_source');
}

// Called by an authoritative encounter after resolving the event, never by dialogue text.
// A single receipt commits the entire yield. Prices, crafting and quest rewards retain their owners.
export function collectWorldYield(inventory,actorId,event) {
  const {eventId,via,from}=event;
  if (!inventory.hasActor(actorId) || !['drop','gather'].includes(via) ||
      typeof eventId!=='string' || !eventId.trim() || !Array.isArray(from) || from.length!==1)
    throw Error('Invalid world yield');
  const items=sourcesFor(event).map(row=>({id:row.id,quantity:1}));
  if (!items.length) return {ok:false,reason:'no_matching_source'};
  return inventory.addItems(actorId,items,{commandId:yieldCommandId(actorId,eventId)});
}
