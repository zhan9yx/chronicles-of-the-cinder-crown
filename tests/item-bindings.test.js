import test from 'node:test';
import assert from 'node:assert/strict';
import { worldRegistry } from '../src/content/world_registry/index.js';
import { compileAssetRoutes, indexPackEntries } from '../src/core/asset_runtime/AssetRoutes.js';
import { packSources, selectSources, readDescriptor } from '../src/core/asset_runtime/PackSources.js';
import { itemSpec } from '../src/core/authoring/PortDeclarations.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { toSessionInventory, toCharacterInventory } from '../src/domain/inventory/CharacterInventory.js';
import { compileItemBindings } from '../src/domain/inventory/bindings/ItemBindings.js';
import { sourceCoverage } from '../src/domain/inventory/bindings/SourceCoverage.js';
import { sourcesFor } from '../src/domain/world/WorldSources.js';
import { readAtomicSpec, fitItem } from '../src/world/interaction/AtomicSpec.js';
import { rackExample } from '../src/world/interaction/AtomicTemplates.js';
import { AtomicTransfer } from '../src/world/interaction/AtomicTransfer.js';

const pair = { packId: 'pack_goods', assetId: 'coil' };
const binding = (itemId, cardId = itemId) => ({ itemId, cardId, ...pair });
const buildVisual = () => assert.fail('A catalog query must not build a model');
const model = () => ({ id: pair.assetId, buildVisual, ...rackExample().prop });

function catalog(registry = worldRegistry, entries = [model()], packId = pair.packId) {
  const index = indexPackEntries(packId, entries);
  return {
    routes: compileAssetRoutes([{ packId, entries }]), registry,
    entryFor: (pack, asset) => pack === packId ? index.get(asset) : null,
    hasItem: () => true,
  };
}

// Restrict the real catalog for isolated checks. Synthetic rows also exercise
// incomplete drafts and cycles that createWorldRegistry rejects at startup.
function registryOf(...rows) {
  const cards = rows.map(row => typeof row === 'string' ? worldRegistry.get(row) : row);
  const index = new Map(cards.map(card => [card.id, card]));
  return { all: () => [...cards], get: id => index.get(id) };
}

function audit(registry, rows, queries = {}) {
  const bindings = compileItemBindings(rows, catalog(registry));
  return sourceCoverage({ bindings, registry, hasRecipe: () => false, hasVendor: () => false, ...queries });
}

test('one physical model serves distinct item IDs with a stable, immutable reverse index', () => {
  const entry = model(), deps = catalog(worldRegistry, [entry]);
  const rows = [binding('rope_z', 'rope'), binding('cord', 'hemp'), binding('rope_a', 'rope')];
  const expected = readAtomicSpec(entry).item;
  let reads = 0;
  const bindings = compileItemBindings(rows, {
    ...deps, entryFor(pack, asset) { reads++; return deps.entryFor(pack, asset); },
  });
  const { lookupItem, visualFor, itemsForCard } = bindings;
  assert.deepEqual(Object.keys(bindings).sort(), ['itemsForCard', 'lookupItem', 'visualFor']);
  assert.deepEqual(itemsForCard('rope'), ['rope_a', 'rope_z']);
  assert.deepEqual(itemsForCard('hemp'), ['cord']);
  assert.deepEqual(compileItemBindings(rows.toReversed(), deps).itemsForCard('rope'), itemsForCard('rope'));
  entry.atomicSpec.item.tags[0] = 'changed';
  rows[0].assetId = 'changed';
  for (const id of ['rope_a', 'rope_z', 'cord']) {
    assert.deepEqual(visualFor(id), pair);
    assert.deepEqual(lookupItem(id), expected);
  }
  assert.equal(reads, 1);
  assert.throws(() => { visualFor('cord').assetId = 'other'; }, TypeError);
  assert.throws(() => lookupItem('rope_a').mounts[0].at.push(1), TypeError);
  assert.throws(() => itemsForCard('rope').pop(), TypeError);
  for (const key of ['rope', 'coil', 'constructor', ' rope_z', null]) {
    assert.equal(visualFor(key), null);
    assert.equal(lookupItem(key), null);
  }
  assert.deepEqual(itemsForCard('unknown'), []);
});

test('startup rejects duplicate, unregistered, aliased and non-goods definitions without partial publication', () => {
  const row = binding('coil_item', 'rope'), deps = catalog();
  const compile = (rows, overrides) => compileItemBindings(rows, { ...deps, ...overrides });
  assert.throws(() => compile([row, row]), /Duplicate/);
  assert.throws(() => compile([row, { ...row, cardId: 'hemp' }]), /Duplicate/);
  assert.throws(() => compile([row], { hasItem: () => false }), /Unregistered/);
  assert.throws(() => compile([row], { hasItem: async () => true }), /Unregistered/);
  assert.throws(() => compile([], { entryFor: null }), TypeError);
  assert.throws(() => compile(null), TypeError);
  for (const cardId of ['no_card', 'sand_crab', 'molt', worldRegistry.get('rope').nameZh, '肉干'])
    assert.throws(() => compile([row, binding('other', cardId)]), /goods card/);
  for (const change of [{ itemId: '' }, { itemId: ' bad' }, { cardId: 1 }, { packId: null },
    { assetId: undefined }, { assetId: ' ' }, { price: 2 }, { instanceId: 'x' }, { tags: ['stock'] }])
    assert.throws(() => compile([{ ...row, ...change }]), TypeError);
  assert.deepEqual(compile([row]).itemsForCard('rope'), ['coil_item']);
  assert.deepEqual(compile([]).itemsForCard('rope'), []);
});

test('wrong pack, missing geometry, gallery data, host and card mismatch cannot supply items', () => {
  const row = binding('rope');
  const entries = [
    model(), { id: 'empty' }, { id: 'story', category: 'narrative', buildVisual },
    { id: 'weather', category: 'weather_curtain', buildVisual },
    { id: 'rack', buildVisual, ...rackExample().rack },
    { id: 'animal', buildVisual, creatureFamily: { id: 'hare' } },
  ];
  const deps = catalog(worldRegistry, entries);
  const compile = change => compileItemBindings([{ ...row, ...change }], deps);
  assert.throws(() => compile({ packId: 'other' }), /physical asset/);
  assert.throws(() => compile({ cardId: 'salted_meat' }), /Card asset/);
  for (const assetId of ['absent', 'empty', 'story', 'weather'])
    assert.throws(() => compile({ assetId }), /physical asset/);
  for (const assetId of ['rack', 'animal'])
    assert.throws(() => compile({ assetId }), /Incompatible/);
});

test('descriptor identity and AtomicSpec are rechecked against a previously compiled route', () => {
  const deps = catalog(), row = binding('rope');
  const bind = entry => compileItemBindings([row], { ...deps, entryFor: () => entry });
  for (const entry of [null, { ...model(), assetId: 'other' }, { ...model(), packId: 'other' },
    { ...model(), buildVisual: undefined }, { ...model(), category: 'narrative' }])
    assert.throws(() => bind(entry), /Descriptor/);
  assert.throws(() => bind({ ...model(), creatureFamily: { id: 'hare' } }), /Incompatible/);
  assert.throws(() => bind({ ...model(), atomicSpec: itemSpec(['bad tag']) }), /atomicSpec/);
  assert.throws(() => bind({ ...model(), atomicSpec: undefined }), /Incompatible/);
  const legacy = { id: 'coil', name: 'display long_gear', tags: ['long_gear'], buildVisual };
  const old = catalog(worldRegistry, [legacy]);
  assert.throws(() => compileItemBindings([row], { ...old, entryFor: model }), /Incompatible/);
  const bindings = compileItemBindings([row], old);
  assert.deepEqual(bindings.visualFor('rope'), pair);
  assert.equal(bindings.lookupItem('rope'), null);
});

test('an explicit tag-only item fits storage without gaining a display mount', () => {
  const entry = { assetId: 'coil', buildVisual, atomicSpec: itemSpec(['fiber']) };
  const { lookupItem } = compileItemBindings([binding('rope')], catalog(worldRegistry, [entry]));
  const item = lookupItem('rope');
  assert.deepEqual(item, readAtomicSpec(entry).item);
  assert.equal(fitItem({ kind: 'storage', accepts: ['fiber'] }, item).ok, true);
  assert.equal(fitItem({ kind: 'display', accepts: ['fiber'] }, item).reason, 'mount');
});

test('a real legacy descriptor retains its exact visual and an independent vendor path', async () => {
  const [packId, assetId] = worldRegistry.get('salted_meat').asset;
  const pack = await readDescriptor(selectSources(packSources(), packId)[0]);
  const row = { itemId: 'travel_food', cardId: 'salted_meat', packId, assetId };
  const bindings = compileItemBindings([row], catalog(worldRegistry, pack.entries, packId));
  const report = sourceCoverage({
    bindings, registry: worldRegistry, hasRecipe: () => false,
    hasVendor: (vendor, id) => vendor === 'innkeeper' && id === 'travel_food',
  });
  assert.equal(bindings.lookupItem('travel_food'), null);
  assert.equal(report.resolved.length, 1);
  const [food] = report.resolved;
  assert.deepEqual(food.visual, { packId, assetId });
  assert.equal(food.legacyOnly, true);
  assert.deepEqual(food.sources.map(s => s.via), ['trade']);
  assert.deepEqual(food.gaps.map(g => g.reason), ['recipe']);
  assert.ok(report.missing.every(r => r.reason === 'registration'));
});

test('model and registration gaps stay distinct from ingredient provenance', () => {
  const registry = registryOf('rope', 'hemp', 'river', 'torch');
  const fiber = { ...binding('fiber', 'hemp'), packId: null, assetId: null };
  const rows = [fiber, binding('rope')];
  const bindings = compileItemBindings(rows, catalog(registry));
  assert.equal(bindings.lookupItem('fiber'), null);
  assert.equal(bindings.visualFor('fiber'), null);
  assert.deepEqual(bindings.itemsForCard('hemp'), ['fiber']);
  const result = audit(registry, rows, { hasRecipe: () => true });
  assert.deepEqual(result.missing.map(r => [r.cardId, r.itemId, r.reason]),
    [['hemp', 'fiber', 'model'], ['torch', null, 'registration']]);
  assert.deepEqual(result.resolved.map(r => r.itemId), ['rope']);
  assert.equal(result.missing[0].sources[0].via, 'gather');
  assert.equal(result.resolved[0].legacyOnly, false);
});

test('one complete recipe requires every registered, reachable ingredient and the exact recipe', () => {
  const registry = registryOf('silver_oil', 'silver', 'smith', 'gel', 'slime', 'marsh');
  const rows = [binding('oil', 'silver_oil'), binding('metal', 'silver'), binding('gel')];
  const query = { via: 'craft', from: ['silver', 'gel'] };
  assert.deepEqual(sourcesFor({ ...query, from: ['silver'] }, registry), []);
  assert.deepEqual(sourcesFor(query, registry).map(r => r.id), ['silver_oil']);
  const hasRecipe = (id, from) => {
    assert.equal(id, 'oil');
    assert.deepEqual(from, query.from);
    return true;
  };
  const hasVendor = (vendor, item) => vendor === 'smith' && item === 'metal';
  const missing = audit(registry, rows, { hasRecipe }).missing;
  assert.deepEqual(missing.map(r => r.reason), ['vendor', 'ingredient']);
  assert.deepEqual(missing[1].gaps[0].needs, ['silver']);
  const unbound = audit(registry, rows.slice(0, 2), { hasRecipe, hasVendor });
  assert.deepEqual(unbound.missing.map(r => r.reason), ['registration', 'ingredient']);
  assert.deepEqual(unbound.missing[1].gaps[0].needs, ['gel']);
  assert.equal(audit(registry, rows, { hasVendor }).missing[0].reason, 'recipe');
  assert.deepEqual(audit(registry, rows, { hasRecipe, hasVendor }).missing, []);
});

test('trade and craft are alternatives per item, even when the card and model are shared', () => {
  const registry = registryOf('iron_ingot', 'ore', 'coal', 'smith', 'mine');
  const rows = [binding('fine', 'iron_ingot'), binding('plain', 'iron_ingot'),
    binding('unavailable', 'iron_ingot'), binding('ore'), binding('coal')];
  const result = audit(registry, rows, {
    hasVendor: (vendor, id) => vendor === 'smith' && id === 'plain',
    hasRecipe: (id, from) => id === 'fine' && from.join() === 'ore,coal',
  });
  const ingots = result.resolved.filter(r => r.cardId === 'iron_ingot');
  assert.deepEqual(ingots.map(r => [r.itemId, r.sources[0].via, r.gaps[0].reason]),
    [['fine', 'craft', 'vendor'], ['plain', 'trade', 'recipe']]);
  assert.equal(result.missing.length, 1);
  assert.equal(result.missing[0].itemId, 'unavailable');
  assert.deepEqual(result.missing[0].gaps.map(g => g.reason), ['recipe', 'vendor']);
});

test('partial ingredients from two alternatives never combine into a recipe', () => {
  const craft = (...from) => ({ via: 'craft', from });
  const card = { id: 'ink', kind: 'material', sources: [craft('coal', 'resin'), craft('herb', 'silver')] };
  const registry = registryOf(card, 'coal', 'mine', 'resin', 'herb', 'grove', 'silver', 'smith');
  const rows = ['ink', 'coal', 'resin', 'herb', 'silver'].map(id => binding(id));
  const options = { hasRecipe: () => true };
  const blocked = audit(registry, rows, options).missing.find(r => r.itemId === 'ink');
  assert.deepEqual(blocked.gaps.map(g => g.needs), [['resin'], ['silver']]);
  const open = audit(registry, rows, { ...options, hasVendor: () => true });
  assert.deepEqual(open.resolved.find(r => r.itemId === 'ink').sources, [card.sources[1]]);
});

test('drop coverage preserves every real event constraint and rejects broken rule and habitat references', () => {
  const card = worldRegistry.get('salt_shell');
  const refs = ['sand_crab', 'salt_pool', 'grove', 'molt', 'dry_spell', 'low_tide'];
  const registry = registryOf(card, ...refs);
  const rows = [binding('salt_shell')];
  const [source] = audit(registry, rows).resolved[0].sources;
  assert.deepEqual(source, card.sources[0]);
  assert.deepEqual(sourcesFor(source, registry), [card]);
  for (const edit of [{ conditions: ['dry_spell'] }, { conditions: ['low_tide'] },
    { where: 'grove' }, { event: 'harvest' }])
    assert.deepEqual(sourcesFor({ ...source, ...edit }, registry), []);
  for (const [edit, reason] of [[{ where: 'grove' }, 'habitat'], [{ event: 'grove' }, 'event'],
    [{ conditions: ['low_tide', 'unknown'] }, 'condition'], [{ from: ['grove'] }, 'habitat']]) {
    const draft = registryOf({ ...card, sources: [{ ...source, ...edit }] }, ...refs);
    assert.equal(audit(draft, rows).missing[0].reason, reason);
  }
});

test('closed cycles cannot supply themselves, an external offer unlocks the chain in any order', () => {
  const goods = (id, ...from) => ({ id, kind: 'item', sources: [{ via: 'craft', from }] });
  const cards = [goods('a', 'b'), goods('b', 'c'), goods('c', 'a'), goods('self', 'self'), 'smith'];
  const rows = ['a', 'b', 'c', 'self'].map(id => binding(id));
  const options = { hasRecipe: () => true, hasVendor: () => true };
  const closed = audit(registryOf(...cards), rows, options);
  assert.deepEqual(closed.resolved, []);
  assert.deepEqual(closed.missing.map(r => r.gaps[0].needs), [['b'], ['c'], ['a'], ['self']]);
  cards[2].sources.push({ via: 'trade', from: ['smith'] });
  const before = structuredClone(cards);
  const open = audit(registryOf(...cards), rows, options);
  assert.deepEqual(open.resolved.map(r => r.itemId), ['a', 'b', 'c']);
  assert.deepEqual(open.missing.map(r => r.itemId), ['self']);
  assert.deepEqual(open, audit(registryOf(...cards.toReversed()), rows.toReversed(), options));
  assert.deepEqual(cards, before);
});

test('scene and reward references alone grant nothing, and absent sources stay visible', () => {
  const registry = registryOf('falcon', 'stone_loaf', 'guild_seal', 'guild', 'tide',
    { id: 'blank', kind: 'item' }, { id: 'unknown', kind: 'material', sources: [{ via: 'gift', from: ['guild'] }] });
  const rows = ['falcon', 'stone_loaf', 'guild_seal', 'blank', 'unknown'].map(id => binding(id));
  const result = audit(registry, rows);
  assert.deepEqual(result.resolved.map(r => r.itemId), ['guild_seal']);
  assert.deepEqual(result.missing.map(r => [r.cardId, r.reason]), [
    ['blank', 'source'], ['falcon', 'reference_only'], ['stone_loaf', 'reference_only'], ['unknown', 'source'],
  ]);
  assert.throws(() => sourceCoverage({ registry, bindings: {} }), TypeError);
});

test('an actual port round trip retains instance identity, durability, dye and metadata across replay and reload', () => {
  const { lookupItem } = compileItemBindings([binding('cord', 'rope'), binding('twine', 'hemp')], catalog());
  const original = [{ id: 'cord', instanceId: 'dyed_7', quantity: 1, durability: 37,
    metadata: { dyeChannels: { main: 'indigo' }, quality: 'fine', affixIds: ['woven'] } }];
  const before = structuredClone(original);
  const inventory = new InventoryService();
  inventory.ensureActor('owner', toSessionInventory(original));
  const port = new AtomicTransfer({ inventory, lookupItem, authorize: cmd => cmd.actorId === 'owner' });
  const release = port.bind('shop', rackExample().rack);
  const put = { actorId: 'owner', hostId: 'shop', portId: 'left', verb: 'place', quantity: 1,
    itemId: 'cord', instanceId: 'dyed_7', sequence: 1, commandId: 'put', expectedRevision: 0 };
  assert.equal(port.execute({ ...put, itemId: 'twine' }).ok, false);
  assert.equal(port.execute(put).ok, true);
  assert.equal(port.execute(put).replay, true);
  assert.deepEqual(port.inspect('shop', 'left').items, before);
  const take = { ...put, verb: 'take', sequence: 2, commandId: 'take', expectedRevision: 1 };
  assert.equal(port.execute(take).ok, true);
  release();
  const restored = new InventoryService();
  restored.restore(JSON.parse(JSON.stringify(inventory.serialize())));
  assert.equal(restored.getRevision(), 2);
  assert.deepEqual(toCharacterInventory(restored.getInventory('owner'), original), before);
  assert.deepEqual(original, before);
});

test('a split portable lot retains only its original owner identity and still obeys single-instance validation', () => {
  const lot = { id: 'rope', quantity: 5, instanceId: 'lot_1', metadata: { quality: 'fine' } };
  const inventory = new InventoryService({ defaultMaxStackSize: 2 });
  const slots = inventory.ensureActor('first', toSessionInventory([lot]));
  const before = inventory.serialize();
  const bindings = compileItemBindings([binding('rope')], catalog());
  for (const slot of slots) assert.deepEqual(bindings.visualFor(slot.id), pair);
  assert.deepEqual(slots.map(slot => slot.quantity), [2, 2, 1]);
  assert.deepEqual(toCharacterInventory(slots, [lot]), [lot]);
  assert.deepEqual(inventory.serialize(), before);
  assert.throws(() => toSessionInventory([{ ...lot, durability: 1 }]), /Invalid portable stack/);
  assert.throws(() => inventory.ensureActor('invalid', [lot]), /quantity/);
  const request = { fromActorId: 'first', toActorId: 'second', items: [{ id: 'rope', quantity: 1 }], commandId: 'move' };
  assert.ok(inventory.transfer(request).ok);
  assert.ok(inventory.transfer(request).idempotentReplay);
  assert.deepEqual(toCharacterInventory(inventory.getInventory('first'), [lot]), [{ ...lot, quantity: 4 }]);
  assert.deepEqual(toCharacterInventory(inventory.getInventory('second')), [
    { id: 'rope', quantity: 1, metadata: { quality: 'fine' } },
  ]);
});
