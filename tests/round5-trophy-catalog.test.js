import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { buildTrophyCatalog, outputPath, waveVisuals } from '../scripts/export/round5-trophy.mjs';

const readJSON = relative => JSON.parse(readFileSync(new URL(relative, import.meta.url), 'utf8'));
const raw = readFileSync(outputPath, 'utf8');
const catalog = JSON.parse(raw);
const { aliases, species, visuals, recipes } = catalog;
const registry = readJSON('../godot/data/full_catalog_registry.json').entries;
const entries = new Map(registry.map(entry => [entry.id, entry]));
const monsterEntries = registry.filter(e => /_mh_|_deepwell_secret_floors_and_bosses$/.test(e.packId));
const idsOf = category => monsterEntries.filter(e => e.category === category).map(e => e.id).sort();
const resolve = id => species[aliases[id] ?? id];
const byOutput = id => recipes.find(r => r.output.item_id === id);

test('live descriptors regenerate the checked-in Rust and Godot catalog byte for byte', async () => {
  assert.equal(catalog.schema_version, 1);
  assert.doesNotMatch(raw, / \u00b7 |\p{Extended_Pictographic}/u);
  const next = await buildTrophyCatalog();
  assert.ok(raw === JSON.stringify(next, null, 2) + '\n', 'run node scripts/export/round5-trophy.mjs');
});

test('all world species, field variants and wildlife resolve without assigning drops to face studies', () => {
  for (const { id, asset } of readJSON('../src/content/world_registry/20_ecology/species.json')) {
    assert.ok(resolve(id), id);
    if (asset) assert.equal(resolve(id), resolve(asset[1]), id);
  }
  for (const e of registry.filter(e => ['creature', 'fauna'].includes(e.category))) {
    if (['pack_c2_races_classes_builds', 'pack_c7_race_facial_expressions'].includes(e.packId)) {
      assert.equal(resolve(e.id), undefined, e.id);
    } else assert.ok(resolve(e.id), e.id);
  }
  for (const [alias, id] of Object.entries(aliases)) {
    assert.ok(species[id], alias);
    assert.ok(!(alias in species), alias);
  }
  for (const [key, s] of Object.entries(species)) {
    assert.match(s.name, /\p{Script=Han}/u);
    assert.ok(Number.isInteger(s.tier) && s.tier >= 1 && s.tier <= 4, key);
    if (s.asset_id) {
      assert.ok(entries.has(s.asset_id), key);
      assert.equal(resolve(s.asset_id), s, key);
    }
  }
  assert.equal(resolve('cfam_fire_elemental_elite').tier, resolve('fire_elemental').tier + 1);
  assert.equal(resolve('c7_life_longwhisker_catfish').taxonomy, 'fish');
  assert.equal(resolve('c10_amb_nightwood_fireflies').taxonomy, 'insect');
  assert.equal(resolve('c9_dws_mon_mirror_prism_beetle').parts[0].item_id, 'c9_dws_rel_prism_refraction_shell');
  assert.notEqual(resolve('c9_dws_mon_mirror_prism_beetle'), resolve('prism_beetle'));
});

test('each of 70 trophies has one real monster source and at least one matching recipe', () => {
  assert.equal(idsOf('creature').length, 100);
  const trophyIds = idsOf('relic');
  assert.equal(trophyIds.length, 70);
  const parts = idsOf('creature').flatMap(id => resolve(id).parts);
  assert.deepEqual(parts.map(p => p.item_id).sort(), trophyIds);
  assert.ok(parts.every(p => p.quantity === 1));
  const used = new Set(recipes.flatMap(r => r.inputs.map(s => s.item_id)));
  assert.deepEqual(used, new Set([...trophyIds, ...Object.keys(visuals).filter(id => id.startsWith('drop_'))]));
  for (const id of trophyIds) {
    const source = Object.keys(species).find(key => species[key].parts.some(p => p.item_id === id));
    for (const recipe of recipes.filter(r => r.inputs.some(s => s.item_id === id))) {
      assert.ok(recipe.source_species.includes(source), recipe.id);
    }
    if (id.startsWith('c7_apex_') || id.startsWith('c8_end_')) {
      assert.equal(byOutput(id.replace('_part_', '_gear_')).inputs[0].item_id, id);
    }
  }
  const venom = byOutput('c11_mhg_crestlizard_venom_katana');
  assert.deepEqual(venom.source_species, ['venomthorn_crest_lizard', 'venomsac_bellow_toad']);
  assert.deepEqual(venom.inputs.map(s => s.item_id), ['drop_fang_curved_pair', 'drop_gland_venom_vial']);
});

test('64 weapon and 32 armor outputs match the exact pack IDs and wearable slots', () => {
  assert.equal(new Set(recipes.map(r => r.id)).size, recipes.length);
  assert.equal(new Set(recipes.map(r => r.asset_id)).size, recipes.length);
  for (const [kind, category, count] of [['weapon', 'weapon_tool', 64], ['armor', 'garment', 32]]) {
    const outputs = recipes.filter(r => r.kind === kind).map(r => r.asset_id).sort();
    assert.equal(outputs.length, count);
    assert.deepEqual(outputs, idsOf(category));
  }
  for (const r of recipes) {
    const item = entries.get(r.asset_id);
    assert.ok(item, r.id);
    assert.deepEqual(r.output, { item_id: item.id, quantity: 1 });
    assert.equal(visuals[item.id].pack_id, item.packId);
    assert.equal(visuals[item.id].name, r.name);
    assert.equal(r.station, r.kind === 'dish' ? 'cooking' : 'forge');
    assert.equal(r.slot, r.kind === 'armor' ? item.slot : r.kind === 'weapon' ? 'weapon' : '');
    assert.equal(Boolean(r.weapon_class), r.kind === 'weapon');
    assert.ok(r.source_species.length && r.source_species.every(s => species[s]), r.id);
    assert.ok(Number.isInteger(r.effect) && r.effect > 0, r.id);
    assert.ok(r.inputs.length && r.inputs.every(s => Number.isInteger(s.quantity) && s.quantity > 0));
    assert.equal(r.inputs.length, new Set(r.inputs.map(s => s.item_id)).size);
  }
  const bear = resolve('bear');
  assert.equal(bear, resolve('c6_mhe_mossback_bear'));
  assert.deepEqual(bear.parts, byOutput('c6_mhg_shd_mossback_bear_greatshield').inputs);
  assert.deepEqual(resolve('frilldrake').parts, byOutput('c7_apex_gear_redsand_frilldrake').inputs);
  assert.equal(byOutput('c6_mhg_wep_frosthorn_greatsword').weapon_class, 'greatsword');
  assert.equal(byOutput('c6_mhg_arm_frosthorn_helm').resist_element, 'frost');
});

test('ten cooking outputs use all culinary drops and reward higher quality meat', () => {
  const dishes = recipes.filter(r => r.kind === 'dish');
  assert.equal(dishes.length, 10);
  for (const dish of dishes) assert.equal(entries.get(dish.asset_id).category, 'dish_tableware');
  const food = Object.keys(visuals).filter(id => visuals[id].dimension === 'raw_culinary');
  assert.equal(food.length, 10);
  assert.deepEqual(new Set(dishes.flatMap(d => d.inputs.map(s => s.item_id))), new Set(food));
  const healing = suffix => dishes.find(d => d.inputs[0].item_id === 'drop_' + suffix).effect;
  assert.ok(healing('meat_gourmet_roastcut') > healing('meat_prime_marbled'));
  assert.ok(healing('meat_prime_marbled') > healing('meat_raw_cut'));
  assert.ok(healing('fish_prime_steak') > healing('fish_fillet_raw'));
  assert.ok(healing('poultry_whole_bird_raw') > healing('poultry_drumstick_raw'));
});

test('the recipe and the runtime armory agree on the equipped form of every forged weapon', () => {
  const armory = readJSON('../godot/data/armory_v1.json').entries;
  for (const r of recipes.filter(r => r.kind === 'weapon')) {
    const item = armory[r.asset_id];
    assert.ok(item, r.id);
    assert.equal(item.kind, r.weapon_class, r.id);
    assert.equal(item.label, r.name, r.id);
    assert.equal(item.pack_id, visuals[r.asset_id].pack_id, r.id);
    assert.ok(item.combat_set, r.id);
  }
});

test('Wave 28A matches the assigned IDs, dimensions and tiers and requires the right pack for promotion', () => {
  const wave = Object.values(visuals).filter(v => v.dimension);
  assert.equal(wave.length, 35);
  const tuples = wave.map(v => [v.asset_id, v.dimension, v.tier_hint]).sort();
  // Digest of the sorted tuples in wave28a_universal_creature_loot_35_manifest.json.
  assert.equal(createHash('sha256').update(JSON.stringify(tuples)).digest('hex'),
    'a24edf44bd2f17a769278edf56f47f44bc71782e51d0fd5ec6727a6db5d79ea4');
  for (const [id, v] of Object.entries(visuals)) {
    assert.equal(id, v.asset_id);
    assert.match(v.name, /\p{Script=Han}/u);
    assert.equal(v.status, entries.has(id) ? 'catalog' : 'pending');
    if (v.status === 'pending') assert.ok(v.dimension);
  }
  const id = 'drop_meat_raw_cut';
  const newEntry = { id, packId: 'pack_universal_creature_loot_drops', name: '鲜肉', category: 'relic' };
  assert.equal(waveVisuals(new Map())[id].status, 'pending');
  const live = waveVisuals(new Map([[id, newEntry]]));
  assert.equal(live[id].status, 'catalog');
  assert.equal(live[id].name, '鲜肉');
  assert.equal(live.drop_meat_prime_marbled.status, 'pending');
  assert.throws(() => waveVisuals(new Map([[id, { ...newEntry, packId: 'other_pack' }]])), /drop_meat_raw_cut/);
});
