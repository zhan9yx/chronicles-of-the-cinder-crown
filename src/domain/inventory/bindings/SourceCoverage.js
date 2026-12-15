// Check possible producers only. Preserve the full WorldSources query so that
// the host can still require the actual event, habitat and every condition.
function sourceGap(source, cards, itemId, hasRecipe, hasVendor) {
  const { via, from, where, event, conditions = [] } = source;
  if (!Array.isArray(from) || !from.length || (via !== 'craft' && from.length !== 1) ||
      new Set(from).size !== from.length) return 'source';
  if (!Array.isArray(conditions) || conditions.some(id => cards.get(id)?.kind !== 'rule'))
    return 'condition';
  if (via !== 'drop' && (where !== undefined || event !== undefined)) return 'source';

  const origin = cards.get(from[0]);
  switch (via) {
    case 'drop':
      if (event !== undefined && cards.get(event)?.kind !== 'rule') return 'event';
      if (origin?.kind !== 'creature' || cards.get(where)?.kind !== 'habitat' ||
          !Array.isArray(origin.habitats) || !origin.habitats.includes(where)) return 'habitat';
      return null;
    case 'gather':
      return origin?.kind === 'habitat' ? null : 'habitat';
    case 'issue':
      return ['role', 'group'].includes(origin?.kind) ? null : 'registration';
    case 'trade':
      if (!['role', 'place'].includes(origin?.kind)) return 'registration';
      return hasVendor(origin.id, itemId, source) === true ? null : 'vendor';
    case 'craft':
      if (from.some(id => !['item', 'material'].includes(cards.get(id)?.kind))) return 'registration';
      return hasRecipe(itemId, from, source) === true ? null : 'recipe';
    case 'scene':
    case 'reward':
      // These links need quest-specific evidence outside the goods registry.
      return 'reference_only';
    default:
      return 'source';
  }
}

// An alternative can seed a cycle. A recipe can never seed itself. Propagate
// only from registered goods, independently of the availability of a visual.
function reachableCards(rows) {
  const reached = new Set();
  let previous;
  do {
    previous = reached.size;
    for (const { cardId, paths } of rows) {
      if (reached.has(cardId)) continue;
      if (paths.some(({ source, reason }) => !reason &&
          (source.via !== 'craft' || source.from.every(id => reached.has(id)))))
        reached.add(cardId);
    }
  } while (reached.size !== previous);
  return reached;
}

/**
 * hasRecipe(outputItemId, ingredientCardIds, source) checks one whole recipe.
 * hasVendor(vendorCardId, itemId, source) checks the specific offer. Both are
 * read-only catalog queries. A working alternative retains its other gaps.
 * This report replaces ad hoc provenance checks only. WorldSources.sourcesFor
 * still matches live events and the existing services own all settlements.
 */
export function sourceCoverage({ bindings, registry, hasRecipe, hasVendor }) {
  if (typeof registry?.all !== 'function' || typeof bindings?.itemsForCard !== 'function' ||
      typeof bindings.lookupItem !== 'function' || typeof bindings.visualFor !== 'function' ||
      typeof hasRecipe !== 'function' || typeof hasVendor !== 'function')
    throw TypeError('Invalid source coverage inputs');

  const cards = new Map(registry.all().map(card => [card.id, card]));
  const rows = [];
  for (const cardId of [...cards.keys()].sort()) {
    const card = cards.get(cardId);
    if (!['material', 'item', 'prop'].includes(card.kind)) continue;
    const ids = bindings.itemsForCard(cardId);
    if (!ids.length) rows.push({ cardId, itemId: null, paths: [] });
    for (const itemId of ids) {
      const paths = (card.sources ?? []).map(source => ({
        source, reason: sourceGap(source, cards, itemId, hasRecipe, hasVendor),
      }));
      rows.push({ cardId, itemId, paths });
    }
  }

  const reached = reachableCards(rows);
  const resolved = [], missing = [];
  for (const { cardId, itemId, paths } of rows) {
    if (itemId === null) {
      missing.push({ cardId, itemId, reason: 'registration' });
      continue;
    }
    const sources = [], gaps = [];
    for (const { source, reason } of paths) {
      if (reason) {
        gaps.push({ reason, source });
        continue;
      }
      const needs = source.via === 'craft' ? source.from.filter(id => !reached.has(id)) : [];
      if (needs.length) gaps.push({ reason: 'ingredient', source, needs });
      else sources.push(source);
    }
    const visual = bindings.visualFor(itemId);
    const row = { cardId, itemId, visual, legacyOnly: !bindings.lookupItem(itemId), sources, gaps };
    if (!visual) missing.push({ ...row, reason: 'model' });
    else if (!sources.length) missing.push({ ...row, reason: gaps.length === 1 ? gaps[0].reason : 'source' });
    else resolved.push(row);
  }
  return { resolved, missing };
}
