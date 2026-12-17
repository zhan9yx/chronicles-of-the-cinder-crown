// The clock and the expiry belong to the food, never to a mesh or an eater.
// Duration uses world seconds. Dish temperature and nutrition have separate lifetimes.
import { compileStatuses } from '../world/StatusEffects.js';

const profiles = Object.freeze({
  warm: Object.freeze({kind:'warm', durationSec:1200, thresholdC:26, effect:'steam'}),
  chilled: Object.freeze({kind:'chilled', durationSec:900, thresholdC:18, effect:'mist'}),
});

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const KIND_TO_EFFECT = Object.freeze({ warm: 'food.warm', chilled: 'food.chilled' });
const EFFECT_TO_KIND = Object.freeze({ 'food.warm': 'warm', 'food.chilled': 'chilled' });
const EMPTY_SAMPLE = Object.freeze({ kind: null, remainingSec: 0, effect: null, intensity: 0 });
const PROJECTION_KEY = JSON.stringify(['thermal', 'item', 'projection']);
const PROJECTION_SUBJECT = Object.freeze({
  key: PROJECTION_KEY,
  kind: 'item',
  tags: Object.freeze([]),
  values: Object.freeze({}),
});

export const foodThermalEffects = Object.freeze([
  Object.freeze({
    id: 'food.warm',
    targets: Object.freeze(['item']),
    unit: 'gameSec',
    policy: 'refresh',
    maxStacks: 1,
    modifiers: Object.freeze([]),
    tags: Object.freeze(['warm']),
  }),
  Object.freeze({
    id: 'food.chilled',
    targets: Object.freeze(['item']),
    unit: 'gameSec',
    policy: 'refresh',
    maxStacks: 1,
    modifiers: Object.freeze([]),
    tags: Object.freeze(['chilled']),
  }),
]);

const compiledFoodThermal = compileStatuses(foodThermalEffects);

function readThermalRecord(status) {
  if (status === null || typeof status !== 'object' || Array.isArray(status)) return null;
  const proto = Object.getPrototypeOf(status);
  if (proto !== Object.prototype && proto !== null) return null;
  const keys = Reflect.ownKeys(status);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string' || DANGEROUS_KEYS.has(key)) return null;
    const desc = Object.getOwnPropertyDescriptor(status, key);
    if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) return null;
  }
  const kindDesc = Object.getOwnPropertyDescriptor(status, 'kind');
  const startDesc = Object.getOwnPropertyDescriptor(status, 'startedAtGameSec');
  if (!kindDesc || !startDesc) return null;
  const kind = kindDesc.value;
  const startedAtGameSec = startDesc.value;
  if (typeof kind !== 'string' || !Object.hasOwn(profiles, kind)) return null;
  if (typeof startedAtGameSec !== 'number' || !Number.isFinite(startedAtGameSec) || startedAtGameSec < 0) return null;
  const normalizedStart = startedAtGameSec === 0 ? 0 : startedAtGameSec;
  return { kind, startedAtGameSec: normalizedStart, exactKeys: keys.length === 2 };
}

function queryThermalStatus(status, gameSec, entry) {
  const parsed = readThermalRecord(status);
  if (!parsed) return null;
  if (typeof gameSec !== 'number' || !Number.isFinite(gameSec) || gameSec < 0) return null;
  const { kind, startedAtGameSec, exactKeys } = parsed;
  const nowSec = gameSec === 0 ? 0 : gameSec;
  if (nowSec < startedAtGameSec) return null;
  if (entry !== undefined && mealThermalProfile(entry)?.kind !== kind) return null;
  const expiresAt = startedAtGameSec + profiles[kind].durationSec;
  if (!Number.isFinite(expiresAt)) return null;
  const row = {
    targetKey: PROJECTION_KEY,
    effectId: KIND_TO_EFFECT[kind],
    sourceKey: PROJECTION_KEY,
    stacks: 1,
    expiresAt,
  };
  const projection = compiledFoodThermal.query(PROJECTION_SUBJECT, [row], { gameSec: nowSec });
  if (projection?.ok === false || projection.active.length === 0) return null;
  return { kind, startedAtGameSec, exactKeys, projection };
}

export function projectMealTemperature(projection, ambientC) {
  if (!projection || projection.ok === false || !Array.isArray(projection.active)) {
    return { ...EMPTY_SAMPLE };
  }
  let chosen = null;
  let chosenKind = null;
  for (let i = 0; i < projection.active.length; i += 1) {
    const item = projection.active[i];
    const kind = item && typeof item.effectId === 'string' && Object.hasOwn(EFFECT_TO_KIND, item.effectId)
      ? EFFECT_TO_KIND[item.effectId] : null;
    if (!kind || typeof item.remainingSec !== 'number' || !Number.isFinite(item.remainingSec) ||
        item.remainingSec <= 0) continue;
    if (!chosen || item.remainingSec > chosen.remainingSec) {
      chosen = item;
      chosenKind = kind;
    }
  }
  if (!chosen || !chosenKind) return { ...EMPTY_SAMPLE };
  const { durationSec, thresholdC, effect } = profiles[chosenKind];
  const remainingSec = chosen.remainingSec;
  const contrast = Number.isFinite(ambientC)
    ? (chosenKind === 'warm' ? thresholdC - ambientC : ambientC - thresholdC) : 0;
  const lifeRatio = Math.min(1, remainingSec / durationSec);
  const intensity = Math.min(1, Math.max(0, contrast) / 12) * Math.sqrt(lifeRatio);
  return { kind: chosenKind, remainingSec, effect: intensity > 0 ? effect : null, intensity };
}

// Serving temperature cannot be inferred from the stove, the colour or the name.
// In particular the cold jelly is boiled and the sashimi recipe lists a grill.
const chilled = new Set([
  'c2_dish_goblet_chilled_slime_berry_parfait', 'c2_dish_slate_frostserpent_sashimi_boat',
  'recipe_06_cinder_crown_emperor_sashimi_boat', 'recipe_14_frostridge_crystal_taimen_carpaccio',
  'dm_recipe_07_chilled_slime_jelly_honey_nectar', 'dm_recipe_22_ice_golem_shaved_ice_beetle_honey_parfait',
  'v19_snack_33_chilled_pomelo_mango_nectar', 'v19_tea_11_chilled_hawthorn_smoked_plum_brew',
  'v19_tea_19_ice_drip_cold_brew_black_coffee', 'v19_tea_20_pandan_coconut_cooling_milk',
  'v19_spirit_32_abyss_chill_daiginjo_sake',
]);
const warm = new Set([
  'c2_dish_ironplate_spicy_salamander_loin', 'c2_dish_feast_greyharbor_seafood_paella_pan',
  'c2_dish_wok_garlic_living_armor_stirfry', 'c2_dish_copperpot_mandrake_cream_stew',
  'c2_dish_shellbowl_steamed_mimic_crab_roe', 'c2_dish_skillet_seared_myconid_steak',
  'c2_dish_casserole_mistfen_lotus_duck_soup',
  'recipe_36_legendary_four_seas_dragon_cauldron', 'dm_recipe_28_abyssal_labyrinth_full_monster_roundtable_hotpot',
]);
const hotCategories = new Set([
  'pan_seared', 'hearth_stew', 'guild_soup', 'camp_skillet', 'campfire_grill', 'charcoal_grill',
  'copper_skillet', 'open_flame_skewer_roast', 'bamboo_steam',
]);

export function mealThermalProfile(entry) {
  if (chilled.has(entry?.id)) return profiles.chilled;
  if (warm.has(entry?.id) || hotCategories.has(entry?.category) ||
      (entry?.isHot === true && entry.subCategory !== 'legacy_culinary_93')) return profiles.warm;
  return null;
}

export function startMealTemperature(entry, gameSec) {
  const profile = mealThermalProfile(entry);
  return profile && Number.isFinite(gameSec) && gameSec >= 0
    ? Object.freeze({kind:profile.kind, startedAtGameSec:gameSec === 0 ? 0 : gameSec}) : null;
}

// Keep only a known, unexpired status. Missing data (including pre-thermal saves)
// is room-temperature food. Moving between inventories must never reheat it.
// Expiry is delegated to StatusEffects.query using the food.warm / food.chilled rows.
export function activeMealTemperature(status, gameSec, entry) {
  const queried = queryThermalStatus(status, gameSec, entry);
  if (!queried) return null;
  const { kind, startedAtGameSec, exactKeys } = queried;
  return exactKeys && Object.isFrozen(status) ? status : Object.freeze({kind, startedAtGameSec});
}

export function sampleMealTemperature(status, gameSec, ambientC) {
  const queried = queryThermalStatus(status, gameSec);
  if (!queried) return { ...EMPTY_SAMPLE };
  return projectMealTemperature(queried.projection, ambientC);
}

// Single raw-thermal travel mapping shared by MealProjection.projectMealEffects and
// kept exported for existing callers until src/main.js and legacy thermal tests migrate.
// Do not call this as a second fallback decision path when authoritative status is absent.
export function mealTravelEffect(status, gameSec, ambientC) {
  const active = activeMealTemperature(status, gameSec);
  if (active?.kind === 'warm') return 'warmth';
  if (active?.kind === 'chilled' && Number.isFinite(ambientC) && ambientC > profiles.warm.thresholdC)
    return 'heat_relief';
  return null;
}
