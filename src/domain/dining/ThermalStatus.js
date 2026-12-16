// The clock and the expiry belong to the food, never to a mesh or an eater.
// Duration uses world seconds. Dish temperature and nutrition have separate lifetimes.
const profiles = Object.freeze({
  warm: Object.freeze({kind:'warm', durationSec:1200, thresholdC:26, effect:'steam'}),
  chilled: Object.freeze({kind:'chilled', durationSec:900, thresholdC:18, effect:'mist'}),
});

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
    ? Object.freeze({kind:profile.kind, startedAtGameSec:gameSec}) : null;
}

// Keep only a known, unexpired status. Missing data (including pre-thermal saves)
// is room-temperature food. Moving between inventories must never reheat it.
export function activeMealTemperature(status, gameSec, entry) {
  if (typeof status?.kind !== 'string' || !Object.hasOwn(profiles, status.kind)) return null;
  const {kind, startedAtGameSec} = status;
  if (!Number.isFinite(startedAtGameSec) || startedAtGameSec < 0 || !Number.isFinite(gameSec) ||
      gameSec < startedAtGameSec || gameSec - startedAtGameSec >= profiles[kind].durationSec ||
      (entry !== undefined && mealThermalProfile(entry)?.kind !== kind)) return null;
  return Object.isFrozen(status) ? status : Object.freeze({kind, startedAtGameSec});
}

export function sampleMealTemperature(status, gameSec, ambientC) {
  const active = activeMealTemperature(status, gameSec);
  if (!active) return {kind:null, remainingSec:0, effect:null, intensity:0};
  const {kind, startedAtGameSec} = active;
  const {durationSec, thresholdC, effect} = profiles[kind];
  const remainingSec = durationSec - (gameSec - startedAtGameSec);
  const contrast = Number.isFinite(ambientC)
    ? (kind === 'warm' ? thresholdC - ambientC : ambientC - thresholdC) : 0;
  const intensity = Math.min(1, Math.max(0, contrast) / 12) * Math.sqrt(remainingSec / durationSec);
  return {kind, remainingSec, effect:intensity > 0 ? effect : null, intensity};
}

export function mealTravelEffect(status, gameSec, ambientC) {
  const active = activeMealTemperature(status, gameSec);
  if (active?.kind === 'warm') return 'warmth';
  if (active?.kind === 'chilled' && Number.isFinite(ambientC) && ambientC > profiles.warm.thresholdC)
    return 'heat_relief';
  return null;
}
