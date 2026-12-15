import { replacementSystem } from '../../../core/asset_runtime/WorldAssetPolicy.js';
import { readAtomicSpec } from '../../../world/interaction/AtomicSpec.js';

const fields = ['itemId', 'cardId', 'packId', 'assetId'];
const validId = id => typeof id === 'string' && id.length > 0 && id.trim() === id;
const empty = Object.freeze([]);

function readModel(packId, assetId, routes, entryFor) {
  const route = routes.exact(packId, assetId, 'world');
  if (route?.packId !== packId || route.assetId !== assetId)
    throw Error('Unknown physical asset ' + packId + '/' + assetId);

  const entry = entryFor(packId, assetId);
  if ((entry?.assetId ?? entry?.id) !== assetId || typeof entry.buildVisual !== 'function' ||
      (entry.packId !== undefined && entry.packId !== packId) || replacementSystem(packId, entry))
    throw Error('Descriptor mismatch ' + packId + '/' + assetId);

  const spec = readAtomicSpec(entry);
  if (spec?.ports || route.uses.includes('host') ||
      entry.creatureFamily !== undefined || route.uses.includes('family') ||
      route.uses.includes('item') !== !!spec?.item)
    throw Error('Incompatible item declaration ' + assetId);
  return { visual: Object.freeze({ packId, assetId }), item: spec?.item ?? null };
}

/**
 * Compile catalog identities once, before binding any hosts. hasItem checks the
 * definition catalog, never a player's current balance. A null pair explicitly
 * retains a stock record without a model. An invalid pair never falls back.
 * Pass lookupItem to AtomicTransfer and visualFor to the display builder.
 * Discard the index with that catalog. No instances or handles are retained.
 */
export function compileItemBindings(rows, { routes, registry, entryFor, hasItem }) {
  if (!Array.isArray(rows) || typeof routes?.exact !== 'function' || typeof registry?.get !== 'function' ||
      typeof entryFor !== 'function' || typeof hasItem !== 'function')
    throw TypeError('Invalid item binding inputs');

  const byItem = new Map(), byCard = new Map(), models = new Map();
  for (const row of rows) {
    if (!row || Object.getPrototypeOf(row) !== Object.prototype ||
        Object.keys(row).length !== fields.length || !fields.every(key => Object.hasOwn(row, key)))
      throw TypeError('Invalid item binding record');
    const { itemId, cardId, packId, assetId } = row;
    const noModel = packId === null && assetId === null;
    if (!validId(itemId) || itemId.length > 256 || !validId(cardId) ||
        (!noModel && (!validId(packId) || !validId(assetId))))
      throw TypeError('Invalid item binding identity');
    if (byItem.has(itemId)) throw Error('Duplicate item binding ' + itemId);
    if (hasItem(itemId) !== true) throw Error('Unregistered inventory item ' + itemId);

    // WorldRegistry.get also accepts names and aliases. Only canonical IDs bind.
    const card = registry.get(cardId);
    if (card?.id !== cardId || !['material', 'item', 'prop'].includes(card.kind))
      throw Error('Unknown goods card ' + cardId);
    if (card.asset && (card.asset[0] !== packId || card.asset[1] !== assetId))
      throw Error('Card asset mismatch ' + cardId);

    if (!noModel) {
      const key = JSON.stringify([packId, assetId]);
      if (!models.has(key)) models.set(key, readModel(packId, assetId, routes, entryFor));
      byItem.set(itemId, models.get(key));
    } else {
      byItem.set(itemId, null);
    }
    if (!byCard.has(cardId)) byCard.set(cardId, []);
    byCard.get(cardId).push(itemId);
  }
  for (const ids of byCard.values()) Object.freeze(ids.sort());
  return Object.freeze({
    lookupItem: itemId => byItem.get(itemId)?.item ?? null,
    visualFor: itemId => byItem.get(itemId)?.visual ?? null,
    itemsForCard: cardId => byCard.get(cardId) ?? empty,
  });
}
