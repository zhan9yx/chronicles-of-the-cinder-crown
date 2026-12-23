#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  REPO_ROOT, ensureCatalogShimChain, extractPackEntries, sanitizeRegistryString,
} from './build-full-catalog-registry.mjs';
import {
  monsterGroups, commonGroups, wildlifeGroups, encounterAliases, forgeAliases,
  genericForgeInputs, reinforcements, fittings, cooking, wave28a,
} from './round5-trophy-sources.mjs';

export const outputPath = path.join(REPO_ROOT, 'godot/data/trophy_catalog_v1.json');
const registryPath = path.join(REPO_ROOT, 'src/content/world_registry/20_ecology/species.json');
const monsterPacks = new Set([
  'pack_c6_mh_monster_ecology_parts', 'pack_c6_mh_monster_forged_gear',
  'pack_c7_mh_apex_monsters_and_gear', 'pack_c8_mh_subspecies_and_endgame_gear',
  'pack_c9_deepwell_secret_floors_and_bosses',
  'pack_c11_mh_ecosystem_mid_tier_beasts', 'pack_c11_mh_mid_tier_forged_arsenal',
]);
const sorted = object => Object.fromEntries(Object.keys(object).sort().map(k => [k, object[k]]));
const stack = (item_id, quantity = 1) => ({ item_id, quantity });
const displayName = entry => sanitizeRegistryString(entry.name || entry.nameZh || entry.id);
const byId = (a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0;

export function waveVisuals(entries) {
  const result = {};
  for (const [dimension, items] of Object.entries(wave28a)) {
    for (const [suffix, label] of Object.entries(items)) {
      const [tier_hint, name] = label.split(' ');
      const asset_id = 'drop_' + suffix;
      const entry = entries.get(asset_id);
      if (entry) {
        assert.equal(entry.packId, 'pack_universal_creature_loot_drops', asset_id);
        assert.equal(entry.category, 'relic', asset_id);
      }
      result[asset_id] = {
        asset_id, name: entry ? displayName(entry) : name, status: entry ? 'catalog' : 'pending',
        dimension, tier_hint,
      };
    }
  }
  return result;
}

function ecology(entries, monsters, world) {
  const species = {};
  const aliases = {};
  function alias(from, to) {
    if (from === to) return;
    assert(from && species[to] && !species[from], 'Unresolved species alias ' + from + ' -> ' + to);
    assert(!aliases[from] || aliases[from] === to, 'Ambiguous species ' + from);
    aliases[from] = to;
  }
  function add(id, taxonomy, tier, element, entry, name) {
    assert(!aliases[id] && !species[id], 'Duplicate species ' + id);
    assert(tier >= 1 && tier <= 4, 'Invalid tier for ' + id);
    species[id] = {
      name: name || displayName(entry), asset_id: entry?.id || '', taxonomy, tier, element, parts: [],
    };
    if (entry) alias(entry.id, id);
  }
  const affinities = new Map();
  for (const [taxonomy, groups] of Object.entries(monsterGroups)) {
    for (const token of groups.join(' ').split(' ')) {
      const [id, element = 'neutral'] = token.split('/');
      assert(!affinities.has(id), 'Duplicate affinity ' + id);
      affinities.set(id, { taxonomy, element });
    }
  }
  for (const e of monsters.filter(e => e.category === 'creature')) {
    const slug = e.ecologyMeta?.monsterSlug || e.apexEcologyMeta?.apexFamilySlug
      || e.subspeciesEcologyMeta?.endgameSpeciesSlug || e.id.replace(/^(c9_dws_mon_|c11_mhb_mon_)/, '');
    assert(affinities.has(slug), 'Missing ecology for ' + e.id);
    const { taxonomy, element } = affinities.get(slug);
    const tier = e.ecologyMeta ? { C: 1, B: 2, A: 3 }[e.ecologyMeta.threatRank]
      : e.apexEcologyMeta || e.subspeciesEcologyMeta ? 4 : e.packId.startsWith('pack_c9_') ? 3 : 2;
    add(slug, taxonomy, tier, element, e);
  }
  assert.equal(Object.keys(species).length, affinities.size);
  for (const e of monsters.filter(e => e.category === 'relic')) {
    const slug = e.partMeta?.monsterSlug || e.breakablePartMeta?.apexFamilySlug
      || e.rarePartMeta?.endgameSpeciesSlug || aliases[e.sourceMonsterId];
    assert(species[slug], 'Missing trophy origin ' + e.id);
    species[slug].parts.push(stack(e.id));
  }
  const registry = new Map(world.map(e => [e.id, e]));
  const labels = { goose: '白鹅', slag_golem: '熔渣蒸汽铁魔像', tempest_direwolf: '风暴巨狼', hobgoblin_captain: '大地精队长' };
  for (const [taxonomy, tier, group] of commonGroups) {
    for (const token of group.split(' ')) {
      const [id, element = 'neutral'] = token.split('/');
      const row = registry.get(id);
      assert(row || labels[id], 'Unrecognized world species ' + id);
      add(id, taxonomy, tier, element, entries.get(row?.asset?.[1]), row?.nameZh || labels[id]);
    }
  }
  for (const { id, asset } of world) {
    if (!species[id]) alias(id, aliases[asset?.[1]] || asset?.[1]);
  }
  for (const [from, to] of Object.entries({ ...encounterAliases, ...forgeAliases })) {
    const target = aliases[to] || to;
    alias(from, target);
    if (entries.has(from) && !species[target].asset_id) species[target].asset_id = from;
  }
  for (const [taxonomy, tier, group] of wildlifeGroups) {
    for (const token of group.split(' ')) {
      const [id, element = 'neutral'] = token.split('/');
      assert(entries.has(id), 'Unknown wildlife entry ' + id);
      add(id, taxonomy, tier, element, entries.get(id));
    }
  }
  for (const entry of entries.values()) {
    if (entry.packId === 'pack_fauna_creature_families_wildlife') {
      alias(entry.id, entry.id.replace(/^c4_wildlife_/, ''));
    } else if (entry.packId === 'pack_fauna_creature_families_expansion') {
      const slug = entry.id.replace(/^cfam_/, '').replace(/_(base|elite)$/, '');
      if (entry.tags.includes('elite')) {
        const source = species[slug];
        add(entry.id, source.taxonomy, Math.min(4, source.tier + 1), source.element, entry);
      } else {
        alias(entry.id, slug);
        if (!species[slug].asset_id) species[slug].asset_id = entry.id;
      }
    }
  }
  return { species: sorted(species), aliases: sorted(aliases) };
}

function forge(e, species, classify) {
  const meta = e.apexForgeMeta || e.endgameForgeMeta || e.monsterForgeMeta;
  const slugs = meta.materialMonsterSlugs || [meta.sourceMonsterSlug || meta.apexFamilySlug || meta.endgameSpeciesSlug];
  const sources = slugs.map(slug => forgeAliases[slug] || slug);
  if (reinforcements[e.id]) sources.push(reinforcements[e.id]);
  const armor = e.category === 'garment';
  const origin = species[sources[0]];
  const counts = new Map();
  for (const slug of sources) {
    const source = species[slug];
    assert(source, 'Unknown forge source ' + slug + ' for ' + e.id);
    let item = source.parts[0]?.item_id;
    if (!item) {
      assert(genericForgeInputs[slug], 'No generic material for ' + slug);
      const useHide = armor && ['ironmane_splitwood_boar', 'frostfang_tundra_wolf'].includes(slug);
      item = 'drop_' + (useHide ? 'pelt_thick_fur_roll' : genericForgeInputs[slug]);
    }
    counts.set(item, (counts.get(item) || 0) + 1);
  }
  if (meta.sourcePartId) assert(counts.has(meta.sourcePartId), 'Mismatched forge part for ' + e.id);
  if (fittings[e.id]) {
    const [part, source] = fittings[e.id];
    if (source) sources.push(source);
    counts.set('drop_' + part, 1);
  }
  return {
    id: 'forge_' + e.id, station: 'forge', kind: armor ? 'armor' : 'weapon',
    name: displayName(e), asset_id: e.id, output: stack(e.id),
    inputs: Array.from(counts, ([id, n]) => stack(id, n)), source_species: sources,
    weapon_class: armor ? '' : classify(e).kind, slot: armor ? e.slot : 'weapon',
    effect: armor ? 2 + 2 * origin.tier : 4 + 3 * origin.tier,
    ...(armor && origin.element !== 'neutral' ? { resist_element: origin.element } : {}),
  };
}

export async function buildTrophyCatalog() {
  ensureCatalogShimChain();
  const { loadAssetCatalog } = await import('../engineering/lib/asset-catalog.mjs');
  const { classifyArmoryEntry } = await import('./round5-armory.mjs');
  const { descriptors } = await loadAssetCatalog();
  const entries = new Map();
  for (const descriptor of descriptors) {
    const packId = (descriptor.pack ?? descriptor).packId;
    for (const e of extractPackEntries(descriptor)) {
      assert(!entries.has(e.id), 'Duplicate asset ' + e.id);
      entries.set(e.id, { ...e, packId });
    }
  }
  const monsters = [...entries.values()].filter(e => monsterPacks.has(e.packId)).sort(byId);
  const world = JSON.parse(readFileSync(registryPath, 'utf8'));
  const { species, aliases } = ecology(entries, monsters, world);
  const visuals = waveVisuals(entries);
  const materials = new Set(Object.keys(visuals));
  const recipes = [];
  function register(e) {
    visuals[e.id] = { asset_id: e.id, name: displayName(e), status: 'catalog', pack_id: e.packId };
  }
  for (const e of monsters) {
    if (e.category === 'relic') {
      register(e);
      materials.add(e.id);
    }
    if (e.category === 'weapon_tool' || e.category === 'garment') {
      register(e);
      recipes.push(forge(e, species, classifyArmoryEntry));
    }
  }
  for (const [id, effect, inputs, source_species] of cooking) {
    const e = entries.get(id);
    assert.equal(e?.category, 'dish_tableware', id);
    register(e);
    recipes.push({
      id: 'cook_' + id, station: 'cooking', kind: 'dish', name: displayName(e), asset_id: id,
      output: stack(id), inputs: inputs.map(k => stack('drop_' + k)), source_species,
      weapon_class: '', slot: '', effect,
    });
  }
  const used = new Set();
  for (const recipe of recipes) {
    for (const slug of recipe.source_species) assert(species[slug], 'Missing source ' + slug);
    for (const { item_id } of recipe.inputs) {
      assert(materials.has(item_id), 'Undeclared material ' + item_id);
      used.add(item_id);
    }
  }
  for (const item of materials) assert(used.has(item), 'Unused material ' + item);
  return { schema_version: 1, species, aliases, visuals: sorted(visuals), recipes: recipes.sort(byId) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const catalog = await buildTrophyCatalog();
  const serialized = JSON.stringify(catalog, null, 2) + '\n';
  if (process.argv.includes('--check')) {
    assert.equal(readFileSync(outputPath, 'utf8') === serialized, true, 'Regenerate trophy_catalog_v1.json');
  } else writeFileSync(outputPath, serialized);
  console.log(Object.keys(catalog.species).length, 'species,', catalog.recipes.length, 'recipes');
}
