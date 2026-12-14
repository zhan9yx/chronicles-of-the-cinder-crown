/**
 * @file src/ui/PolychromeIconLibrary.js
 * WP-04-04 Track 1 Heraldic SVG Glyph Compatibility Bridge & Filter-Free Icon Router.
 *
 * Bridges 100% of historical PolychromeIconLibrary exports, chrome keys, skill/spell keys,
 * class/polity badges, weather/sky sigils, crafting station keys, and category icons to
 * GLOBAL_GLYPH_REGISTRY (<svg><symbol>/<use href="#cc-glyph-..."/></svg>) with:
 * - Zero <filter> / feGaussianBlur blurs;
 * - Zero unapproved <linearGradient> / <radialGradient> DOM bloat;
 * - Zero embedded base64 bitmap <image> tags;
 * - Zero bulk runtime voxel icon rasterization;
 * - Zero Unicode emoji and zero spaced middle-dots;
 * - 100% preservation of all historical exported symbols and call signatures.
 */

import { resolveTerm } from '../i18n/index.js';
import {
  VOXEL_ICON_CATALOG,
  VOXEL_ICON_IDS,
  resolveItemOrDishToVoxelIconId,
} from './VoxelIsometricIconRenderer.js';
import {
  GLOBAL_GLYPH_REGISTRY,
  GLOBAL_GLYPH_SPRITE_SHEET,
  renderGlyphDataUrl,
  renderGlyphSvg,
  toGlyphIconRef,
} from './glyphs/index.js';

const CHROME_KEY_TO_CUSTOM_VOXEL = Object.freeze({
  icon_close: 'chrome_voxel_close',
  close: 'chrome_voxel_close',
  x: 'chrome_voxel_close',
  icon_chevron_down: 'chrome_voxel_chevron_down',
  chevron_down: 'chrome_voxel_chevron_down',
  chevron: 'chrome_voxel_chevron_down',
  icon_rotate_l: 'chrome_voxel_rotate_l',
  rotate_l: 'chrome_voxel_rotate_l',
  cam_left: 'chrome_voxel_rotate_l',
  icon_rotate_r: 'chrome_voxel_rotate_r',
  rotate_r: 'chrome_voxel_rotate_r',
  cam_right: 'chrome_voxel_rotate_r',
  icon_recenter: 'chrome_voxel_recenter',
  recenter: 'chrome_voxel_recenter',
  home: 'chrome_voxel_recenter',
  icon_sound: 'chrome_voxel_sound',
  sound: 'chrome_voxel_sound',
  audio_on: 'chrome_voxel_sound',
  icon_mute: 'chrome_voxel_mute',
  mute: 'chrome_voxel_mute',
  audio_off: 'chrome_voxel_mute',
  icon_link: 'chrome_voxel_link',
  link: 'chrome_voxel_link',
  share: 'chrome_voxel_link',
  icon_telemetry: 'chrome_voxel_telemetry',
  telemetry: 'chrome_voxel_telemetry',
  fps: 'chrome_voxel_telemetry',
  icon_arbitrage_up: 'chrome_voxel_arbitrage_up',
  arbitrage_up: 'chrome_voxel_arbitrage_up',
  trend_up: 'chrome_voxel_arbitrage_up',
  icon_arbitrage_low: 'chrome_voxel_arbitrage_low',
  arbitrage_low: 'chrome_voxel_arbitrage_low',
  trend_down: 'chrome_voxel_arbitrage_low',
});

const ISEKAI_44_TO_VOXEL_ID = Object.freeze({
  icon_monster_azure_core_slime: 'ing_slime_jelly_core',
  icon_monster_walking_mushroom: 'ing_walking_mushroom',
  icon_monster_hermit_mimic: 'ing_mimic_giant_crab_claw',
  icon_monster_screaming_mandrake: 'ing_screaming_mandrake_root',
  icon_monster_living_armor: 'arm_plate_cuirass',
  icon_monster_cockatrice: 'ing_cockatrice_plump_poultry',
  icon_monster_abyssal_red_dragon: 'pet_crimson_wyvern',
  icon_monster_almiraj: 'food_almiraj_caramel_pudding',
  icon_tripod_iron_hotpot: 'food_scorpion_mushroom_hotpot',
  icon_dish_boiled_mimic_claw: 'food_boiled_mimic_claw_platter',
  icon_dish_roast_dragon_steak: 'food_roast_red_dragon_steak',
  icon_adamantine_wok_shield: 'arm_adamantine_wok_shield',
  icon_guild_rank_f: 'item_guild_plaque_f',
  icon_guild_rank_e: 'item_guild_plaque_e',
  icon_guild_rank_d: 'item_guild_plaque_d',
  icon_guild_rank_c: 'item_guild_plaque_c',
  icon_guild_rank_b: 'item_guild_plaque_b',
  icon_guild_rank_a: 'item_guild_plaque_a',
  icon_guild_rank_s: 'item_guild_plaque_s',
  icon_guild_rank_ss: 'item_guild_plaque_ss',
  icon_guild_rank_sss: 'item_guild_plaque_sss',
  icon_guild_metal_dogtag_set: 'item_guild_plaque_a',
  icon_true_eye_appraisal_orb: 'arm_true_eye_gold_monocle',
  icon_dimensional_storage_pouch: 'item_dimensional_bag',
  icon_hexagram_summoning_array: 'item_hexagram_mana_core',
  icon_silver_mirror_aegis_shield: 'arm_silver_mirror_aegis',
  icon_beeswax_earmuffs: 'arm_muffled_plush_earmuffs',
  icon_hoshino_silver_pocketwatch: 'tool_silver_pocketwatch',
  icon_chilchuck_piton_lockpicks: 'tool_lockpick_piton_kit',
  icon_wormwood_incense_censer: 'ing_wormwood_incense_bundle',
  icon_sky_01_clear_radiant: 'hud_seasons_sun_wheel',
  icon_sky_02_spring_sakura: 'hud_spell_healing_lotus',
  icon_sky_03_sunshower_rainbow: 'item_potion_sapphire_blue',
  icon_sky_04_monsoon_downpour: 'tool_watering_can',
  icon_sky_05_thunder_tempest: 'hud_spell_lightning',
  icon_sky_06_autumn_maple_gale: 'ing_ancient_sunflower_head',
  icon_sky_07_spirit_valley_fog: 'tool_storm_oil_lantern',
  icon_sky_08_summer_fireflies: 'tool_storm_oil_lantern',
  icon_sky_09_winter_snow_flurry: 'hud_spell_ice_crystal',
  icon_sky_10_alpine_blizzard: 'hud_spell_ice_crystal',
  icon_sky_11_volcanic_cinder_ash: 'hud_spell_fireball',
  icon_sky_12_mana_aurora_spore: 'hud_astrolabe_deduction',
  icon_sky_13_crimson_solar_eclipse: 'hud_crown_sovereign',
  icon_sky_14_starfall_meteor_shower: 'hud_spell_arcane_burst'
});

export const ISEKAI_POLYCHROME_ICON_IDS = Object.freeze(Object.keys(ISEKAI_44_TO_VOXEL_ID));



export const ISEKAI_POLYCHROME_ICON_ALIASES = Object.freeze({
  azure_core_slime: 'icon_monster_azure_core_slime',
  slime_core: 'icon_monster_azure_core_slime',
  walking_mushroom: 'icon_monster_walking_mushroom',
  walking_mushroom_cap: 'icon_monster_walking_mushroom',
  hermit_mimic: 'icon_monster_hermit_mimic',
  mimic_crab: 'icon_monster_hermit_mimic',
  screaming_mandrake: 'icon_monster_screaming_mandrake',
  mandrake_root: 'icon_monster_screaming_mandrake',
  living_armor: 'icon_monster_living_armor',
  cockatrice: 'icon_monster_cockatrice',
  abyssal_red_dragon: 'icon_monster_abyssal_red_dragon',
  red_dragon: 'icon_monster_abyssal_red_dragon',
  almiraj: 'icon_monster_almiraj',
  horned_rabbit: 'icon_monster_almiraj',
  tripod_hotpot: 'icon_tripod_iron_hotpot',
  monster_hotpot: 'icon_tripod_iron_hotpot',
  boiled_mimic_claw: 'icon_dish_boiled_mimic_claw',
  roast_dragon_steak: 'icon_dish_roast_dragon_steak',
  adamantine_wok_shield: 'icon_adamantine_wok_shield',
  senshi_wok_shield: 'icon_adamantine_wok_shield',
  guild_plate_f: 'icon_guild_rank_f',
  guild_plate_e: 'icon_guild_rank_e',
  guild_plate_d: 'icon_guild_rank_d',
  guild_plate_c: 'icon_guild_rank_c',
  guild_plate_b: 'icon_guild_rank_b',
  guild_plate_a: 'icon_guild_rank_a',
  guild_plate_s: 'icon_guild_rank_s',
  guild_plate_ss: 'icon_guild_rank_ss',
  guild_plate_sss: 'icon_guild_rank_sss',
  guild_dogtag: 'icon_guild_metal_dogtag_set',
  appraisal_orb: 'icon_true_eye_appraisal_orb',
  true_eye_monocle: 'icon_true_eye_appraisal_orb',
  item_box: 'icon_dimensional_storage_pouch',
  dimensional_bag: 'icon_dimensional_storage_pouch',
  summoning_hexagram: 'icon_hexagram_summoning_array',
  silver_mirror_shield: 'icon_silver_mirror_aegis_shield',
  mirror_aegis: 'icon_silver_mirror_aegis_shield',
  muffled_earmuffs: 'icon_beeswax_earmuffs',
  beeswax_earmuffs: 'icon_beeswax_earmuffs',
  silver_pocketwatch: 'icon_hoshino_silver_pocketwatch',
  hoshino_pocketwatch: 'icon_hoshino_silver_pocketwatch',
  piton_lockpicks: 'icon_chilchuck_piton_lockpicks',
  wormwood_incense: 'icon_wormwood_incense_censer',
  sky_clear_radiant: 'icon_sky_01_clear_radiant',
  sky_spring_sakura: 'icon_sky_02_spring_sakura',
  sky_sunshower_rainbow: 'icon_sky_03_sunshower_rainbow',
  sky_monsoon_downpour: 'icon_sky_04_monsoon_downpour',
  sky_thunder_tempest: 'icon_sky_05_thunder_tempest',
  sky_autumn_maple_gale: 'icon_sky_06_autumn_maple_gale',
  sky_spirit_valley_fog: 'icon_sky_07_spirit_valley_fog',
  sky_summer_fireflies: 'icon_sky_08_summer_fireflies',
  sky_winter_snow_flurry: 'icon_sky_09_winter_snow_flurry',
  sky_alpine_blizzard: 'icon_sky_10_alpine_blizzard',
  sky_volcanic_cinder_ash: 'icon_sky_11_volcanic_cinder_ash',
  sky_mana_aurora_spore: 'icon_sky_12_mana_aurora_spore',
  sky_crimson_solar_eclipse: 'icon_sky_13_crimson_solar_eclipse',
  sky_starfall_meteor_shower: 'icon_sky_14_starfall_meteor_shower'
});

/* ============================================================================
 * 3. EXPLICIT V19 FULL-GAME ITEM, DISH, WEAPON, TOOL, PET, SHIP & UI ROUTING
 * ============================================================================ */

const ABILITY_AND_SPELL_TO_VOXEL_ID = Object.freeze({
  // 48 Historical Baked Skill Keys
  melee_slash: 'wpn_longsword',
  flame_cleave: 'wpn_greatsword',
  ranged_bow: 'wpn_longbow',
  twin_daggers: 'wpn_dagger_twin',
  shield_bash: 'arm_heraldic_iron_round_shield',
  gauntlet_shove: 'hud_gauntlet_shove',
  winged_jump: 'arm_traveler_leather_boots',
  sprint_dash: 'hud_boot_sprint_dash',
  stealth_hood: 'hud_stealth_cloak_shadow',
  divine_smite: 'hud_spell_divine_smite',
  healing_potion: 'item_potion_ruby_red',
  alchemist_bomb: 'item_alchemist_fire_bomb',
  thieves_tools: 'tool_lockpick_piton_kit',
  campfire_rest: 'hud_campfire_rest',
  fishing_rod: 'tool_bamboo_fishing_rod',
  cooking_cauldron: 'food_scorpion_mushroom_hotpot',
  spell_fireball: 'hud_spell_fireball',
  spell_magic_missile: 'hud_spell_arcane_burst',
  spell_lightning: 'hud_spell_lightning',
  spell_ice_cone: 'hud_spell_ice_crystal',
  spell_sacred_flame: 'wpn_holy_censer_mace',
  spell_healing_lotus: 'hud_spell_healing_lotus',
  spell_eldritch_blast: 'item_hexagram_mana_core',
  spell_arcane_shield: 'hud_defend_aegis_shield',
  spell_misty_step: 'arm_travel_cloak_brooch',
  spell_spirit_guardians: 'hud_attack_crossed_swords',
  spell_shatter: 'wpn_lute_instrument',
  spell_hunters_mark: 'hud_eye_perception',
  spell_necromancy: 'hud_spell_necromancy_skull',
  spell_entangle: 'hud_spell_nature_vines',
  mount_griffon_call: 'pet_royal_griffon',
  labyrinth_portal: 'hud_labyrinth_stone_gate',
  sys_guild_scroll: 'item_wax_sealed_scroll',
  sys_trade_scales: 'tool_merchant_balance_scales',
  sys_homestead_barn: 'furn_homestead_red_barn',
  sys_seasons_wheel: 'hud_seasons_sun_wheel',
  sys_alchemy_flask: 'item_potion_emerald_green',
  sys_rune_stone: 'item_d20_icosahedron_die',
  sys_treasure_chest: 'furn_ironbound_treasure_chest',
  sys_chronicle_tome: 'hud_chronicle_codex',
  sys_turn_hourglass: 'tool_hourglass_timer',
  sys_camp_tent: 'tool_camping_tent',
  sys_world_compass: 'tool_brass_compass',
  sys_mercenary_banner: 'hud_party_banner',
  sys_golden_fish: 'ing_golden_imperial_koi',
  sys_banquet_platter: 'food_hundred_monster_royal_feast',
  sys_winter_frost: 'hud_spell_ice_crystal',
  sys_overskill_scroll: 'hud_world_map_scroll',

  // Martial & Weapon Actions
  basic_melee: 'wpn_longsword',
  melee_strike: 'wpn_longsword',
  staff_strike: 'wpn_quarterstaff',
  weapon_bond: 'wpn_longsword',
  pommel_strike: 'wpn_longsword',
  precision_attack: 'wpn_rapier',
  lacerate: 'wpn_scimitar',
  blade_flourish: 'wpn_rapier',
  extra_attack_passive: 'hud_attack_crossed_swords',
  improved_extra_attack_3x: 'hud_attack_crossed_swords',
  indomitable_passive: 'arm_tower_kite_shield',
  cleave_strike: 'wpn_greatsword',
  cleave: 'wpn_greatsword',
  menacing_strike: 'wpn_battleaxe',
  colossus_slayer_strike: 'wpn_halberd',
  barbarian_rage: 'wpn_battleaxe',
  rage: 'wpn_battleaxe',
  reckless_attack: 'wpn_battleaxe',
  frenzied_strike: 'wpn_maul',
  brutal_critical_passive: 'wpn_battleaxe',
  wildheart_bear_roar: 'hud_gauntlet_shove',
  duergar_enlarge: 'arm_plate_cuirass',
  basic_ranged: 'wpn_longbow',
  ranged_shot: 'wpn_longbow',
  pinning_shot: 'wpn_shortbow',
  ensnaring_strike: 'wpn_longbow',
  hail_of_thorns: 'wpn_quiver_arrows',
  sneak_attack: 'wpn_dagger_twin',
  assassinate_ambush: 'wpn_dagger_twin',
  gloom_dread_ambusher: 'wpn_dagger_twin',
  cloud_of_daggers: 'wpn_dagger_twin',
  poison_coating_passive: 'item_potion_emerald_green',
  stones_endurance: 'arm_tower_kite_shield',
  aura_of_protection_pulse: 'arm_silver_mirror_aegis',
  act_shove: 'hud_gauntlet_shove',
  shove: 'hud_gauntlet_shove',
  shove_maneuver: 'hud_gauntlet_shove',
  flurry_of_blows: 'arm_gauntlet_gloves',
  stunning_strike: 'arm_gauntlet_gloves',
  act_jump: 'arm_traveler_leather_boots',
  jump: 'arm_traveler_leather_boots',
  jump_maneuver: 'arm_traveler_leather_boots',
  gith_psionic_jump: 'arm_traveler_leather_boots',
  feather_fall: 'arm_travel_cloak_brooch',
  tempestuous_flight: 'arm_travel_cloak_brooch',
  owlbear_crushing_flight: 'pet_royal_griffon',
  act_dash: 'hud_boot_sprint_dash',
  dash: 'hud_boot_sprint_dash',
  dash_action: 'hud_boot_sprint_dash',
  step_of_the_wind: 'hud_boot_sprint_dash',
  haste: 'hud_boot_sprint_dash',
  act_disengage: 'arm_traveler_leather_boots',
  disengage: 'arm_traveler_leather_boots',
  disengage_action: 'arm_traveler_leather_boots',
  evasion_passive: 'arm_traveler_leather_boots',
  act_hide: 'hud_stealth_cloak_shadow',
  hide: 'hud_stealth_cloak_shadow',
  hide_action: 'hud_stealth_cloak_shadow',
  cunning_action: 'arm_ranger_hood',
  invisibility: 'hud_stealth_cloak_shadow',
  duergar_invisibility: 'hud_stealth_cloak_shadow',
  shadow_step: 'hud_stealth_cloak_shadow',
  darkness: 'hud_stealth_cloak_shadow',
  drow_darkness: 'hud_stealth_cloak_shadow',
  uncanny_dodge_passive: 'arm_ranger_hood',
  act_dip: 'item_alchemist_fire_bomb',
  dip: 'item_alchemist_fire_bomb',
  dip_weapon: 'item_alchemist_fire_bomb',

  // Paladin & Divine
  sacred_weapon: 'hud_spell_divine_smite',
  zariel_wrathful_smite: 'hud_spell_divine_smite',
  spiritual_weapon: 'wpn_warhammer',
  vow_of_enmity: 'wpn_holy_censer_mace',

  // Fire & Pyromancy
  fireball: 'hud_spell_fireball',
  fireball_bolt: 'hud_spell_fireball',
  sculpt_spells_fireball: 'hud_spell_fireball',
  fire_bolt: 'hud_spell_fireball',
  burning_hands: 'hud_spell_fireball',
  scorching_ray: 'hud_spell_fireball',
  produce_flame: 'tool_torch_lit',
  flaming_sphere: 'hud_spell_fireball',
  wall_of_fire: 'hud_spell_fireball',
  heat_metal: 'furn_blacksmith_iron_anvil',
  hellish_rebuke: 'hud_spell_fireball',
  flame_strike: 'hud_spell_fireball',
  dragon_breath_fire: 'hud_spell_fireball',
  dragon_breath: 'hud_spell_fireball',

  // Arcane, Force & Metamagic
  magic_missile: 'hud_spell_arcane_burst',
  chromatic_orb: 'hud_spell_arcane_burst',
  metamagic_twinned: 'hud_spell_arcane_burst',
  metamagic_quickened: 'hud_spell_arcane_burst',
  glyph_of_warding: 'item_hexagram_mana_core',

  // Lightning & Storm
  lightning_bolt: 'hud_spell_lightning',
  lightning_arc: 'hud_spell_lightning',
  chain_lightning: 'hud_spell_lightning',
  call_lightning: 'hud_spell_lightning',
  shocking_grasp: 'hud_spell_lightning',
  witch_bolt: 'hud_spell_lightning',
  thunderwave: 'hud_spell_lightning',
  tempest_destructive_wrath: 'hud_spell_lightning',
  dragon_breath_lightning: 'hud_spell_lightning',

  // Frost & Cryomancy
  cone_of_cold: 'hud_spell_ice_crystal',
  ice_storm: 'hud_spell_ice_crystal',
  ray_of_frost: 'hud_spell_ice_crystal',
  armor_of_agathys: 'hud_spell_ice_crystal',
  sleet_storm: 'hud_spell_ice_crystal',
  slow: 'tool_hourglass_timer',
  dragon_breath_cold: 'hud_spell_ice_crystal',

  // Radiant, Divine & Cleric
  sacred_flame: 'wpn_holy_censer_mace',
  guiding_bolt: 'hud_spell_divine_smite',
  sunbeam: 'hud_seasons_sun_wheel',
  radiance_of_the_dawn: 'hud_seasons_sun_wheel',
  warding_flare: 'arm_amulet_sun_medallion',
  bless: 'arm_amulet_sun_medallion',
  guidance: 'arm_amulet_sun_medallion',
  thaumaturgy: 'wpn_holy_censer_mace',
  moonbeam: 'hud_astrolabe_deduction',
  faerie_fire: 'hud_spell_arcane_burst',
  drow_faerie_fire: 'hud_spell_arcane_burst',
  aasimar_radiant_soul: 'hud_spell_divine_smite',
  spirit_guardians: 'hud_attack_crossed_swords',

  // Healing & Restoration
  healing_word: 'hud_spell_healing_lotus',
  cure_wounds: 'hud_spell_healing_lotus',
  mass_healing_word: 'hud_spell_healing_lotus',
  natural_recovery: 'ing_moonpetal_healing_herb',
  lesser_restoration: 'hud_spell_healing_lotus',
  aid: 'hud_defend_aegis_shield',
  revivify: 'arm_amulet_sun_medallion',
  lay_on_hands: 'hud_spell_healing_lotus',
  aasimar_healing_hands: 'hud_spell_healing_lotus',
  act_second_wind: 'item_potion_ruby_red',
  second_wind: 'item_potion_ruby_red',
  wholeness_of_body: 'hud_spell_healing_lotus',
  act_action_surge: 'tool_hourglass_timer',
  action_surge: 'tool_hourglass_timer',

  // Eldritch, Bardic & Enchantment
  eldritch_blast: 'item_hexagram_mana_core',
  dark_ones_blessing_blast: 'item_hexagram_mana_core',
  hex: 'hud_spell_necromancy_skull',
  hunger_of_hadar: 'hud_spell_necromancy_skull',
  arms_of_hadar: 'hud_spell_necromancy_skull',
  shatter: 'wpn_lute_instrument',
  vicious_mockery: 'wpn_lute_instrument',
  dissonant_whispers: 'wpn_lute_instrument',
  bardic_inspiration: 'wpn_lute_instrument',
  cutting_words: 'wpn_lute_instrument',
  hypnotic_pattern: 'hud_astrolabe_deduction',
  sleep: 'hud_campfire_rest',
  calm_emotions: 'hud_spell_healing_lotus',
  hold_person: 'arm_iron_greaves_boots',
  command_halt: 'hud_crown_sovereign',
  silence: 'arm_muffled_plush_earmuffs',

  // Abjuration & Teleportation
  shield_reaction: 'hud_defend_aegis_shield',
  shield_spell: 'hud_defend_aegis_shield',
  arcane_ward: 'hud_defend_aegis_shield',
  mage_armor: 'arm_archmage_robe',
  blade_ward: 'arm_heraldic_iron_round_shield',
  counterspell: 'hud_defend_aegis_shield',
  sanctuary: 'arm_silver_mirror_aegis',
  mirror_image: 'arm_silver_mirror_aegis',
  misty_step: 'arm_travel_cloak_brooch',

  // Ranger, Druid & Nature
  hunters_mark: 'hud_eye_perception',
  mortal_reminder_gaze: 'hud_eye_perception',
  blindness: 'hud_eye_perception',
  wild_shape_owlbear: 'pet_royal_griffon',
  wild_shape_direwolf: 'pet_hound_dog',
  wild_shape_wolf: 'pet_hound_dog',
  wild_shape_dismiss: 'wpn_druid_living_staff',
  entangle: 'hud_spell_nature_vines',
  thorn_whip: 'hud_spell_nature_vines',
  spike_growth: 'hud_spell_nature_vines',
  web: 'hud_spell_nature_vines',
  grease: 'item_alchemist_fire_bomb',
  poison_spray: 'item_potion_emerald_green',
  acid_splash: 'item_potion_emerald_green',

  // Necromancy & Curses
  chill_touch: 'hud_spell_necromancy_skull',
  inflict_wounds: 'hud_spell_necromancy_skull',
  vampiric_touch: 'hud_spell_necromancy_skull',
  bane: 'hud_spell_necromancy_skull',
  fear: 'hud_spell_necromancy_skull',

  // Consumables, Lockpicks, Rest & Overskills
  potion_heal: 'item_potion_ruby_red',
  itm_potion_heal: 'item_potion_ruby_red',
  potion_of_healing: 'item_potion_ruby_red',
  potion_of_greater_healing: 'item_potion_ruby_red',
  potion_of_superior_healing_v10: 'item_potion_ruby_red',
  potion_of_supreme_healing_v10: 'item_potion_ruby_red',
  potion_speed: 'item_potion_sapphire_blue',
  potion_of_speed: 'item_potion_sapphire_blue',
  potion_of_haste_v10: 'item_potion_sapphire_blue',
  potion_strength: 'item_potion_emerald_green',
  elixir_of_hill_giant_strength: 'item_potion_emerald_green',
  elixir_giant_strength_v10: 'item_potion_emerald_green',
  alchemist_fire: 'item_alchemist_fire_bomb',
  alchemist_fire_flask: 'item_alchemist_fire_bomb',
  itm_alchemist_fire_flask: 'item_alchemist_fire_bomb',
  itm_sapper_blast_satchel: 'item_alchemist_fire_bomb',
  itm_alembic_frost_vial: 'item_potion_sapphire_blue',
  lockpick: 'tool_lockpick_piton_kit',
  disarm_trap: 'tool_lockpick_piton_kit',
  reliable_talent_passive: 'tool_lockpick_piton_kit',
  short_rest: 'hud_campfire_rest',
  long_rest: 'tool_camping_tent',
  scroll: 'item_wax_sealed_scroll',
  scroll_speak_with_dead: 'item_wax_sealed_scroll',
  overskill_iaido_azure_star_slash: 'wpn_katana',
  overskill_hawkeye_horizon_snipe: 'wpn_longbow',
  overskill_earth_grace_harvest_chant: 'ing_golden_wheat_sheaf',
  overskill_castle_of_stone_bulwark: 'arm_tower_kite_shield',
  overskill_full_control_encounter: 'hud_astrolabe_deduction',
  overskill_supply_clan_armament_override: 'furn_oak_shop_counter'
});

const UI_AND_SYSTEM_KEY_TO_VOXEL_ID = Object.freeze({
  // Labyrinth, Mounts & Homestead
  icon_labyrinth_gate: 'hud_labyrinth_stone_gate',
  labyrinth: 'hud_labyrinth_stone_gate',
  labyrinth_gate: 'hud_labyrinth_stone_gate',
  icon_transfer_crystal: 'item_hexagram_mana_core',
  icon_anti_crystal: 'item_hexagram_mana_core',
  icon_safe_haven: 'hud_campfire_rest',
  icon_boss_throne_door: 'hud_boss_throne_doors',
  icon_sao_boss_crown: 'hud_crown_sovereign',
  icon_trap_blade: 'tool_lockpick_piton_kit',

  icon_mount_griffon: 'pet_royal_griffon',
  mount: 'pet_royal_griffon',
  griffon: 'pet_royal_griffon',
  icon_mount_pegasus: 'pet_armored_warhorse',
  icon_mount_wyvern: 'pet_crimson_wyvern',
  icon_mount_drake: 'pet_crimson_wyvern',
  icon_mount_warhorse: 'pet_armored_warhorse',
  icon_mount_chocobo: 'pet_golden_chocobo',
  icon_mount_direwolf: 'pet_hound_dog',
  icon_mount_ram: 'pet_fluffy_sheep',
  icon_altimeter: 'tool_nautical_sextant',

  icon_homestead_barn: 'furn_homestead_red_barn',
  homestead: 'furn_homestead_red_barn',
  barn: 'furn_homestead_red_barn',
  farm: 'furn_homestead_red_barn',
  icon_watering_can: 'tool_watering_can',
  icon_fertilizer_warmstone: 'item_warmstone_fertilizer',
  icon_crop_wheat: 'ing_golden_wheat_sheaf',
  icon_crop_potato: 'ing_ravencrown_potato_sack',
  icon_crop_tomato: 'ing_crimson_tomato_cluster',
  icon_crop_pumpkin: 'ing_harvest_honey_pumpkin',
  icon_crop_strawberry: 'ing_dawn_strawberry_basket',
  icon_crop_hops: 'ing_golden_wheat_sheaf',
  icon_crop_grape: 'ing_purple_grape_cluster',
  icon_crop_chili: 'ing_salamander_fire_chili',
  icon_crop_sunflower: 'ing_ancient_sunflower_head',
  icon_livestock_sheep: 'pet_fluffy_sheep',
  icon_livestock_cow: 'pet_dairy_cow',
  icon_livestock_hen: 'ing_cockatrice_plump_poultry',
  icon_livestock_pig: 'ing_starfall_black_truffle',
  icon_livestock_alpaca: 'pet_fluffy_sheep',
  icon_livestock_beehive: 'ing_amber_honey_jar',
  icon_livestock_donkey: 'pet_armored_warhorse',
  icon_heart_bond: 'item_pet_taming_jerky',

  // Guild, Round Table, Diplomacy & Ranks
  icon_round_table: 'hud_astrolabe_deduction',
  round_table: 'hud_astrolabe_deduction',
  icon_overskill_star: 'item_wax_sealed_scroll',
  overskill: 'item_wax_sealed_scroll',
  icon_encounter_scroll: 'item_wax_sealed_scroll',
  encounter: 'item_wax_sealed_scroll',
  icon_kingdom_banner: 'hud_party_banner',
  kingdom: 'hud_party_banner',
  icon_guild_crest: 'item_guild_plaque_s',
  guild: 'item_guild_plaque_s',
  guild_crest: 'item_guild_plaque_s',
  icon_wax_seal: 'item_wax_sealed_scroll',
  icon_wax_seal_gold: 'hud_save_wax_tablet',
  icon_license_card: 'item_guild_plaque_a',
  icon_mercenary: 'hud_party_banner',
  mercenary: 'hud_party_banner',
  icon_expedition: 'tool_brass_compass',
  icon_leaderboard: 'hud_crown_sovereign',
  guild_rank_f: 'item_guild_plaque_f',
  guild_rank_e: 'item_guild_plaque_e',
  guild_rank_d: 'item_guild_plaque_d',
  guild_rank_c: 'item_guild_plaque_c',
  guild_rank_b: 'item_guild_plaque_b',
  guild_rank_a: 'item_guild_plaque_a',
  guild_rank_s: 'item_guild_plaque_s',
  guild_rank_ss: 'item_guild_plaque_ss',
  guild_rank_sss: 'item_guild_plaque_sss',

  // Trade, Economy, Maritime & Premises
  icon_trade_scale: 'tool_merchant_balance_scales',
  trade: 'tool_merchant_balance_scales',
  trade_scale: 'tool_merchant_balance_scales',
  icon_coin: 'item_gold_coin_pouch',
  coin: 'item_gold_coin_pouch',
  gold: 'item_gold_coin_pouch',
  merchant: 'furn_oak_shop_counter',
  icon_trade_crate: 'furn_wooden_crate_cargo',
  icon_trade_firewine: 'food_oak_ale_tankard',
  icon_trade_pearl: 'ing_pearl_clam_shell',
  icon_trade_spice: 'ing_spice_salt_cellar',
  icon_caravan_wagon: 'furn_caravan_covered_wagon',
  icon_shop_counter: 'furn_oak_shop_counter',
  icon_for_rent: 'furn_for_rent_wooden_sign',
  icon_ship_helm: 'ship_wooden_helm_wheel',
  icon_ship_anchor: 'ship_iron_anchor',
  icon_lighthouse: 'ship_harbor_lighthouse',

  // Cooking, Dishes, Ingredients & Fishing
  icon_cauldron: 'food_scorpion_mushroom_hotpot',
  cauldron: 'food_scorpion_mushroom_hotpot',
  cooking: 'furn_cooking_iron_hearth',
  utensil_cast_iron_pot: 'furn_cooking_iron_hearth',
  utensil_charcoal_grill: 'food_grilled_fish_skewer',
  utensil_stone_oven: 'furn_stone_hearth_fireplace',
  utensil_copper_skillet: 'food_roast_red_dragon_steak',
  icon_tech_grill: 'food_grilled_fish_skewer',
  icon_tech_bake: 'food_artisan_crusty_bread_loaf',
  icon_banquet_cloche: 'food_hundred_monster_royal_feast',
  banquet: 'food_hundred_monster_royal_feast',
  icon_meal_buff: 'food_roast_red_dragon_steak',
  icon_dish_stew: 'food_mandrake_cockatrice_stew',
  icon_dish_grill_fish: 'food_grilled_fish_skewer',
  icon_dish_truffle_soup: 'food_dryad_pumpkin_potage',
  icon_dish_secret: 'food_hundred_monster_royal_feast',
  icon_dish_dubious: 'food_charred_mystery_stew',
  icon_ing_meat: 'ing_dragon_marbled_raw_meat',
  icon_ing_truffle: 'ing_starfall_black_truffle',
  icon_ing_cheese: 'food_aged_cheese_platter',
  icon_ing_herb: 'ing_moonpetal_healing_herb',

  icon_fishing_rod: 'tool_bamboo_fishing_rod',
  fishing: 'tool_bamboo_fishing_rod',
  icon_bobber: 'tool_fishing_bobber',
  icon_fish_king: 'ing_golden_imperial_koi',
  icon_golden_shoal: 'ing_golden_imperial_koi',
  icon_crown_size: 'hud_crown_sovereign',
  icon_fish_trout: 'ing_emerald_rainbow_trout',
  icon_fish_carp: 'ing_golden_imperial_koi',
  icon_fish_salmon: 'ing_silver_scale_bass',
  icon_fish_eel: 'ing_abyssal_eel_raw',
  icon_bait_worm: 'tool_fishing_bobber',
  icon_bait_shrimp: 'ing_blue_estuary_prawn',
  icon_bait_spore: 'ing_walking_mushroom',
  icon_bait_dough: 'ing_flour_linen_sack',
  icon_tackle_spinner: 'tool_fishing_bobber',
  icon_tackle_goldhook: 'tool_bamboo_fishing_rod',

  // Map, Deduction, Inventory, Books, Weather & HUD
  icon_map: 'hud_world_map_scroll',
  map: 'hud_world_map_scroll',
  icon_compass: 'tool_brass_compass',
  compass: 'tool_brass_compass',
  icon_deduction: 'hud_astrolabe_deduction',
  deduction: 'hud_astrolabe_deduction',
  astrolabe: 'hud_astrolabe_deduction',
  clue: 'arm_true_eye_gold_monocle',
  icon_pack: 'hud_backpack_knapsack',
  pack: 'hud_backpack_knapsack',
  bag: 'hud_backpack_knapsack',
  inventory: 'hud_backpack_knapsack',
  icon_treasure_chest: 'furn_ironbound_treasure_chest',
  icon_medal: 'arm_amulet_sun_medallion',
  medal: 'arm_amulet_sun_medallion',
  feat: 'arm_amulet_sun_medallion',
  achievement: 'hud_crown_sovereign',
  icon_book: 'hud_chronicle_codex',
  book: 'hud_chronicle_codex',
  lore: 'hud_chronicle_codex',
  icon_scroll: 'item_wax_sealed_scroll',
  journal: 'hud_chronicle_codex',
  codex: 'hud_chronicle_codex',
  icon_save: 'hud_save_wax_tablet',
  save: 'hud_save_wax_tablet',
  icon_gear: 'hud_gear_settings',
  gear: 'hud_gear_settings',
  settings: 'hud_gear_settings',

  icon_weather: 'hud_seasons_sun_wheel',
  weather: 'hud_seasons_sun_wheel',
  time_weather: 'hud_seasons_sun_wheel',
  icon_sun: 'hud_seasons_sun_wheel',
  icon_season_spring: 'hud_spell_healing_lotus',
  icon_season_summer: 'hud_seasons_sun_wheel',
  icon_season_autumn: 'ing_ancient_sunflower_head',
  icon_season_winter: 'hud_spell_ice_crystal',
  winter: 'hud_spell_ice_crystal',
  icon_weather_clear: 'hud_seasons_sun_wheel',
  icon_weather_sakura: 'hud_spell_healing_lotus',
  icon_weather_fireflies: 'tool_storm_oil_lantern',
  icon_weather_maple: 'ing_ancient_sunflower_head',
  icon_weather_rain: 'tool_watering_can',
  icon_weather_thunderstorm: 'hud_spell_lightning',
  icon_weather_snow: 'hud_spell_ice_crystal',
  icon_weather_blizzard: 'hud_spell_ice_crystal',
  icon_weather_cinder: 'hud_spell_fireball',

  icon_camp: 'tool_camping_tent',
  camp: 'tool_camping_tent',
  rest: 'hud_campfire_rest',
  icon_hourglass: 'tool_hourglass_timer',
  hourglass: 'tool_hourglass_timer',
  icon_alchemy_flask: 'tool_alchemy_mortar_pestle',
  alchemy: 'tool_alchemy_mortar_pestle',
  icon_potion: 'item_potion_ruby_red',
  potion: 'item_potion_ruby_red',
  icon_runestone: 'item_hexagram_mana_core',
  runestone: 'item_hexagram_mana_core',
  rune: 'item_hexagram_mana_core',
  icon_runestone_fire: 'hud_spell_fireball',
  icon_anvil: 'furn_blacksmith_iron_anvil',
  anvil: 'furn_blacksmith_iron_anvil',
  smithy: 'furn_blacksmith_iron_anvil',
  forge: 'furn_blacksmith_iron_anvil',

  // Combat, Classes, Races & Equipment Archetypes
  icon_sword: 'wpn_longsword',
  sword: 'wpn_longsword',
  icon_bow: 'wpn_longbow',
  bow: 'wpn_longbow',
  icon_shield: 'arm_heraldic_iron_round_shield',
  shield: 'arm_heraldic_iron_round_shield',
  icon_poise_shield: 'arm_tower_kite_shield',
  icon_poise_break: 'wpn_warhammer',
  icon_fireball: 'hud_spell_fireball',
  icon_frost: 'hud_spell_ice_crystal',
  icon_lightning: 'hud_spell_lightning',
  icon_eldritch: 'item_hexagram_mana_core',
  icon_heal: 'hud_spell_healing_lotus',
  icon_boot: 'hud_boot_sprint_dash',
  icon_shove: 'hud_gauntlet_shove',
  icon_dip: 'item_alchemist_fire_bomb',
  icon_jump: 'arm_traveler_leather_boots',
  icon_misty: 'arm_travel_cloak_brooch',
  icon_dash: 'hud_boot_sprint_dash',
  icon_disengage: 'arm_traveler_leather_boots',
  icon_hide: 'hud_stealth_cloak_shadow',
  icon_eye: 'hud_eye_perception',
  icon_target: 'hud_eye_perception',
  icon_skull: 'hud_spell_necromancy_skull',
  icon_chalice: 'food_chilled_slime_nectar_goblet',
  icon_crown: 'hud_crown_sovereign',
  icon_d20: 'item_d20_icosahedron_die',
  icon_slime_emerald: 'ing_slime_jelly_core',
  icon_slime_metal_king: 'ing_slime_jelly_core',

  class_fighter: 'wpn_longsword',
  class_wizard: 'wpn_archmage_staff',
  class_ranger: 'wpn_longbow',
  class_cleric: 'wpn_holy_censer_mace',
  class_rogue: 'wpn_dagger_twin',
  class_warlock: 'wpn_grimoire_tome',
  class_paladin: 'arm_tower_kite_shield',
  class_barbarian: 'wpn_battleaxe',
  class_bard: 'wpn_lute_instrument',
  class_druid: 'wpn_druid_living_staff',
  class_monk: 'arm_gauntlet_gloves',
  class_sorcerer: 'hud_spell_fireball',

  race_human: 'hud_party_banner',
  race_elf: 'wpn_longbow',
  race_half_elf: 'tool_brass_compass',
  race_dwarf: 'furn_blacksmith_iron_anvil',
  race_tiefling: 'hud_spell_fireball',
  race_dragonborn: 'wpn_greatsword',
  race_half_orc: 'wpn_battleaxe',
  race_halfling: 'food_artisan_crusty_bread_loaf',
  race_gnome: 'tool_brass_spyglass',
  race_drow: 'wpn_dagger_twin',
  race_githyanki: 'wpn_greatsword',
  race_aasimar: 'hud_spell_divine_smite',
  race_goliath: 'wpn_maul',

  item_armor_plate: 'arm_plate_cuirass',
  item_armor_leather: 'arm_leather_brigandine',
  item_armor_robe: 'arm_archmage_robe',
  item_mace: 'wpn_mace_flanged',
  item_staff: 'wpn_archmage_staff',
  item_crossbow: 'wpn_heavy_crossbow',
  item_amulet: 'arm_amulet_sun_medallion',
  item_ring: 'arm_signet_ruby_ring',
  item_cloak: 'arm_travel_cloak_brooch',
  item_ingot: 'furn_blacksmith_iron_anvil',
  item_bomb: 'item_alchemist_fire_bomb'
});

/* V19 Round-2 & Full-World Exact Item/Dish/Weapon/Tool/Pet/Ship/Furnishing Overrides */
const V19_DOMAIN_ITEM_TO_VOXEL_ID = Object.freeze({
  // --- A. V19 18 Realistic Cold Weapons & Off-Hand Practical Gear ---
  duelist_rapier: 'wpn_rapier',
  boarding_cutlass: 'wpn_scimitar',
  steel_halberd: 'wpn_halberd',
  spiked_flail: 'wpn_flail',
  woodsman_broadaxe: 'wpn_battleaxe',
  bec_de_corbin: 'wpn_warhammer',
  boar_hunting_spear: 'wpn_spear',
  throwing_hatchet: 'wpn_handaxe',
  oak_quarterstaff: 'wpn_quarterstaff',
  mariner_dirk: 'wpn_dagger_twin',
  hand_crossbow: 'wpn_hand_crossbow',
  shepherd_sling: 'tool_grappling_hook_rope',
  yew_hunting_bow: 'wpn_longbow',
  iron_rimmed_buckler: 'arm_wooden_buckler',
  pavise_tower_shield: 'arm_tower_kite_shield',
  storm_oil_lantern: 'tool_storm_oil_lantern',
  pitch_pine_torch: 'tool_torch_lit',
  bamboo_angler_rod: 'tool_bamboo_fishing_rod',

  // Signature V18/V19 Weapon Blueprints
  slime_core_alchemical_staff: 'wpn_archmage_staff',
  living_armor_mollusk_halberd: 'wpn_halberd',
  dullahan_twilight_spine_blade: 'wpn_greatsword',
  hoshino_astrolabe_rapier: 'wpn_rapier',
  mimic_chitin_heavy_crossbow: 'wpn_heavy_crossbow',
  barometz_vine_thorn_whip_blade: 'wpn_scimitar',
  mandrake_resonance_earmuff_mace: 'wpn_holy_censer_mace',
  wpn_flamberge_greatsword: 'wpn_greatsword',
  wpn_crimson_nodachi: 'wpn_katana',
  wpn_silver_rapier: 'wpn_rapier',
  wpn_crescent_greataxe: 'wpn_battleaxe',
  wpn_knight_halberd: 'wpn_halberd',
  wpn_elven_glaive: 'wpn_glaive',
  wpn_gear_crossbow: 'wpn_heavy_crossbow',
  wpn_flanged_mace_flail: 'wpn_flail',
  wpn_dragon_crystal_staff: 'wpn_archmage_staff',
  wpn_sapphire_wand: 'wpn_arcane_wand',
  wpn_dwarven_tower_shield: 'arm_tower_kite_shield',

  // --- B. V19 30 Practical Field, Nautical, Medical, Pet & Shop Tools ---
  refined_iron_pickaxe: 'tool_iron_pickaxe',
  two_man_felling_saw: 'tool_two_man_felling_saw',
  curved_reaping_sickle: 'tool_curved_harvest_sickle',
  fine_mesh_bug_net: 'tool_bug_catching_net',
  hunter_spring_snare_trap: 'tool_blacksmith_tongs_hammer',
  grappling_hemp_rope_coil: 'tool_grappling_hook_rope',
  double_grit_bluestone_whetstone: 'tool_whetstone_block',
  anti_rust_blade_oil: 'alch_antirust_honing_oil',
  carpenter_roofing_toolbox: 'tool_blacksmith_tongs_hammer',
  brass_monocular_spyglass: 'tool_brass_spyglass',
  marine_brass_sextant: 'tool_nautical_sextant',
  magnetic_needle_compass: 'tool_brass_compass',
  shipwright_pitch_caulking_kit: 'mat_pine_resin_black_pitch_pail',
  pickled_lemon_antiscurvy_cask: 'furn_oak_ale_barrel',
  freshwater_oak_keg: 'furn_oak_ale_barrel',
  coarse_hemp_sailcloth_roll: 'item_linen_bandage_roll',
  linen_hemostatic_bandage: 'item_linen_bandage_roll',
  hundred_herb_poultice: 'tool_alchemy_mortar_pestle',
  bamboo_charcoal_antidote_powder: 'item_potion_emerald_green',
  mugwort_insect_repellent_sachet: 'ing_wormwood_incense_bundle',
  oilcloth_camping_tent_roll: 'tool_camping_tent',
  flint_and_steel_tinderbox: 'tool_torch_lit',
  empty_glass_apothecary_vial: 'glass_clear_apothecary_vials',
  dried_beef_pet_bait_jerky: 'item_pet_taming_jerky',
  smoked_salmon_cat_treats: 'food_salmon_sashimi_platter',
  woven_bamboo_fish_creel: 'ing_wicker_egg_basket',
  camphor_moistureproof_chest: 'furn_ironbound_treasure_chest',
  shopfront_crimson_pennant_cloth: 'hud_party_banner',
  wax_sealed_blank_contract_parchment: 'item_wax_sealed_scroll',
  brass_merchant_abacus: 'tool_brass_merchant_abacus',

  // --- C. 32 Neutral Enclave Field Utility Gadgets ---
  prop_nomad_fermented_kumis_skin: 'food_oak_ale_tankard',
  prop_nomad_falcon_bone_whistle: 'pet_hunting_falcon',
  prop_bactrian_persian_heavy_saddle: 'relic_leather_horse_saddle',
  prop_nomad_windhorse_prayer_charm: 'arm_amulet_sun_medallion',
  prop_nomad_felt_windbreak_screen: 'tool_camping_tent',
  prop_druid_livingwood_healing_salve: 'tool_alchemy_mortar_pestle',
  prop_druid_beast_affinity_pinecone_sachet: 'ing_wormwood_incense_bundle',
  prop_druid_ancient_oakbark_talisman: 'arm_amulet_sun_medallion',
  prop_druid_firefly_biolum_lantern: 'tool_storm_oil_lantern',
  prop_druid_dewdrop_revival_nectar: 'food_chilled_slime_nectar_goblet',
  prop_monastery_cloudmist_zen_tea: 'ing_aged_puerh_tea_brick',
  prop_monastery_bronze_calming_bell: 'relic_silver_ward_bell',
  prop_monastery_brass_astrolabe_compass: 'tool_brass_compass',
  prop_monastery_handcopied_sutra_scroll: 'item_wax_sealed_scroll',
  prop_monastery_incense_ward_censer: 'ing_wormwood_incense_bundle',
  prop_alchemist_salamander_antivenom_elixir: 'item_potion_emerald_green',
  prop_alchemist_copper_portable_alembic: 'furn_alchemy_distiller_table',
  prop_alchemist_glowspore_mist_disperser: 'item_potion_sapphire_blue',
  prop_alchemist_camphor_insect_oil: 'item_potion_emerald_green',
  prop_alchemist_frostfire_tempering_vial: 'item_alchemist_fire_bomb',
  prop_clockwork_geologist_pickhammer: 'tool_iron_pickaxe',
  prop_clockwork_brass_folding_spyglass: 'tool_brass_spyglass',
  prop_clockwork_mithril_gear_repair_kit: 'tool_blacksmith_tongs_hammer',
  prop_clockwork_golem_core_shard: 'item_hexagram_mana_core',
  prop_clockwork_spring_grappling_winch: 'tool_grappling_hook_rope',
  prop_league_six_realms_taxfree_writ: 'item_wax_sealed_scroll',
  prop_camp_folding_canvas_pavilion: 'tool_camping_tent',
  prop_camp_castiron_tripod_cauldron: 'food_scorpion_mushroom_hotpot',
  prop_tack_forged_steel_horseshoes: 'furn_blacksmith_iron_anvil',
  prop_league_waterproof_oilcloth_tarpaulin: 'tool_camping_tent',
  prop_camp_flint_stormproof_tinderbox: 'tool_torch_lit',
  prop_league_caravan_signal_flare_tube: 'item_alchemist_fire_bomb',

  // --- D. V19 42 Leasable Premises Furnishings ---
  oak_cashier_abacus_counter: 'furn_oak_shop_counter',
  tavern_oak_bartender_bar: 'furn_oak_shop_counter',
  ironbound_strongbox_ledger_desk: 'furn_oak_shop_counter',
  apothecary_herb_drawer_counter: 'furn_stocked_wooden_shelf',
  harbor_maritime_tally_counter: 'furn_oak_shop_counter',
  three_tier_pine_goods_shelf: 'furn_stocked_wooden_shelf',
  hundred_arms_oak_weapon_rack: 'furn_hundred_arms_weapon_rack',
  alchemist_glass_potion_cabinet: 'furn_stocked_wooden_shelf',
  crushed_ice_fresh_fish_trough: 'ing_silver_scale_bass',
  woven_wicker_produce_stand: 'furn_stocked_wooden_shelf',
  gourmet_warm_stone_dish_counter: 'furn_cooking_iron_hearth',
  blacksmith_bellows_anvil_forge: 'furn_blacksmith_iron_anvil',
  alchemist_copper_distillation_bench: 'furn_alchemy_distiller_table',
  cast_iron_double_wok_hearth: 'furn_cooking_iron_hearth',
  dwarven_oak_ale_ferment_tun: 'furn_oak_ale_barrel',
  stone_quern_flour_prep_table: 'ing_flour_linen_sack',
  underdark_spore_drying_brazier_rack: 'furn_drying_meat_fish_rack',
  four_poster_velvet_canopy_bed: 'furn_cozy_wooden_bed',
  campaign_timber_cot_bed: 'furn_cozy_wooden_bed',
  double_door_cedar_wardrobe: 'furn_bookshelf_library',
  riveted_ironbound_storage_chest: 'furn_ironbound_treasure_chest',
  scholar_walnut_bookshelf: 'furn_bookshelf_library',
  square_oak_tavern_dining_table: 'furn_dining_table_chair',
  long_pine_caravan_feast_table: 'furn_dining_table_chair',
  sturdy_plank_long_bench: 'furn_dining_table_chair',
  carved_highback_oak_chair: 'furn_dining_table_chair',
  round_barrel_tasting_high_table: 'furn_oak_ale_barrel',
  wrought_iron_amber_wall_sconce: 'prop_wrought_iron_wall_chandelier',
  wagon_wheel_candle_chandelier: 'prop_wrought_iron_wall_chandelier',
  auspicious_gilded_shop_door_lantern: 'tool_storm_oil_lantern',
  brass_alchemist_desk_oil_lamp: 'tool_storm_oil_lantern',
  biolum_crystal_mushroom_lantern: 'ing_walking_mushroom',
  crimson_gold_brocade_floor_rug: 'prop_crimson_brocade_floor_rug',
  carved_cedar_folding_screen: 'prop_carved_cedar_folding_screen',
  terracotta_potted_fern_bonsai: 'prop_terracotta_fern_bonsai_pot',
  wall_mounted_sword_coast_sea_chart: 'hud_world_map_scroll',
  mounted_red_dragon_horn_trophy: 'prop_mounted_dragon_horn_trophy',
  hearthstone_brick_fireplace_mantel: 'furn_stone_hearth_fireplace',
  sisal_cat_scratching_post_nest: 'prop_two_tier_log_cat_climb_tower',
  hunter_hound_plaid_cushion_bowl: 'pet_hound_dog',
  tamed_slime_ceramic_dew_basin: 'ing_slime_jelly_core',
  perched_messenger_owl_timber_stand: 'pet_hunting_falcon',

  // --- E. V19 Maritime Vessels, Specialty Cargoes & Pelagic Fish ---
  coastal_wooden_skiff: 'ship_river_rowboat',
  lateen_merchant_cutter: 'ship_lateen_sloop',
  twin_mast_armed_caravel: 'ship_brigantine_galleon',
  dwarven_steam_paddle_barge: 'ship_steam_paddlewheeler',
  maritime_rainbow_sea_pearl: 'ing_pearl_clam_shell',
  maritime_brine_gilded_spice_chest: 'furn_ironbound_treasure_chest',
  item_ancient_nautical_star_chart: 'hud_world_map_scroll',
  maritime_smuggler_ambergris_cask: 'pelagic_ambergris_oak_cask',
  maritime_volcanic_brimstone_crystal: 'item_hexagram_mana_core',
  maritime_albatross_guano_sack: 'item_warmstone_fertilizer',
  maritime_moonstone_astrolabe_shard: 'hud_astrolabe_deduction',
  harbor_morningstar_spiced_ale_cask: 'furn_oak_ale_barrel',
  harbor_emerald_resin_caulk_crate: 'furn_wooden_crate_cargo',
  harbor_salted_herring_ration_barrel: 'furn_oak_ale_barrel',
  harbor_dwarven_boiler_ingot_crate: 'furn_wooden_crate_cargo',
  harbor_westmarch_tarred_cordage_bale: 'tool_grappling_hook_rope',
  harbor_smoked_whale_oil_lantern_case: 'tool_storm_oil_lantern',
  pelagic_bluefin_tuna: 'mat_pelagic_bluefin_tuna',
  pelagic_silver_swordfish: 'mat_pelagic_silver_swordfish',
  pelagic_abyssal_giant_octopus: 'ing_kraken_tentacle_cut',

  // --- F. V19 Pet Species, Pet Foods & Pet Gifts ---
  pastoral_hound: 'pet_hound_dog',
  tabby_housecat: 'pet_tabby_cat',
  woodland_red_fox: 'pet_crimson_fox',
  hunting_falcon: 'pet_hunting_falcon',
  tawny_owl: 'pet_hunting_falcon',
  moss_box_turtle: 'pet_moss_rock_turtle',
  masked_ferret: 'pet_river_otter',
  harbor_otter: 'pet_river_otter',
  mini_walking_shroom: 'ing_walking_mushroom',
  pet_jerky: 'item_pet_taming_jerky',
  fresh_minnow: 'ing_silver_scale_bass',
  dried_fish_fillet: 'food_grilled_fish_skewer',
  sweet_forest_berry: 'ing_dawn_strawberry_basket',
  tender_watercress: 'ing_moonpetal_healing_herb',
  harbor_clam_meat: 'ing_pearl_clam_shell',
  rotted_oak_humus: 'item_warmstone_fertilizer',
  shiny_river_pebble: 'item_hexagram_mana_core',
  rare_dew_herb: 'ing_moonpetal_healing_herb',
  truffle_clod: 'ing_starfall_black_truffle',
  lost_brass_key: 'item_ornate_brass_key',
  crevice_silver_coin: 'item_gold_coin_pouch',
  fresh_silver_trout: 'ing_emerald_rainbow_trout',

  // --- G. 28 Dungeon-Meshi Monster Cuisine + 65 Regional Culinary Recipes ---
  dm_recipe_01_scorpion_walking_mushroom_slime_hotpot: 'food_scorpion_mushroom_hotpot',
  dm_recipe_02_boiled_mimic_crab_legs_garlic_butter: 'food_boiled_mimic_claw_platter',
  dm_recipe_03_garlic_flash_fried_living_armor_mollusk: 'food_living_armor_garlic_stirfry',
  dm_recipe_04_mandrake_cockatrice_thick_stew: 'food_mandrake_cockatrice_stew',
  dm_recipe_05_barometz_roast_chop_golden_apple_jam: 'food_barometz_lamb_chop',
  dm_recipe_06_abyssal_red_dragon_roast_feast_dwarven_ale: 'food_roast_red_dragon_steak',
  dm_recipe_07_chilled_slime_jelly_honey_nectar: 'food_chilled_slime_nectar_goblet',
  dm_recipe_08_monster_offal_sausage_platter_dungeon_pancake: 'food_monster_sausage_pancake',
  dm_recipe_09_exorcism_holy_spice_wraith_ward_veggie_soup: 'food_wraith_exorcism_herb_soup',
  dm_recipe_10_mandrake_giant_bat_crispy_tempura: 'food_mandrake_bat_tempura',
  dm_recipe_11_golem_garden_cabbage_stir_fried_mushroom_feet: 'food_golem_garden_herb_salad',
  dm_recipe_12_treasure_bug_coin_roe_blini_platter: 'food_treasure_bug_roe_blini',
  dm_recipe_13_dryad_flower_bud_orc_cheese_gratin: 'food_dryad_cheese_gratin',
  dm_recipe_14_kabayaki_giant_parasite_wild_rice_don: 'food_kabayaki_eel_rice_don',
  dm_recipe_15_kelpie_kelp_mane_simmered_brisket_pot: 'food_kelpie_brisket_kelp_pot',
  dm_recipe_16_almiraj_herb_cutlet_golden_curry: 'food_golden_curry_cutlet_plate',
  dm_recipe_17_hippogriff_keel_dumpling_clear_broth: 'food_hippogriff_dumpling_broth',
  dm_recipe_18_griffon_marbled_sirloin_berry_reduction: 'food_griffon_marbled_sirloin',
  dm_recipe_19_minotaur_milk_golden_apple_bread_pudding: 'food_minotaur_apple_bread_pudding',
  dm_recipe_20_basilisk_double_yolk_thick_tamagoyaki: 'food_basilisk_thick_tamagoyaki',
  dm_recipe_21_salamander_fat_garlic_focaccia_toast: 'food_salamander_garlic_focaccia',
  dm_recipe_22_ice_golem_shaved_ice_beetle_honey_parfait: 'food_shaved_ice_honey_parfait',
  dm_recipe_23_orc_aged_cheese_monster_meat_hearth_pizza: 'food_orc_cheese_hearth_pizza',
  dm_recipe_24_undine_mana_spring_kraken_sucker_stew: 'food_undine_tentacle_ragout',
  dm_recipe_25_harpy_giant_egg_stone_oven_souffle: 'food_harpy_oven_souffle',
  dm_recipe_26_minotaur_aged_ribeye_truffle_skillet: 'food_roast_red_dragon_steak',
  dm_recipe_27_walking_mushroom_stuffed_mimic_crab_roe_bake: 'food_butter_shroom_foot_pot',
  dm_recipe_28_abyssal_labyrinth_full_monster_roundtable_hotpot: 'food_hundred_monster_royal_feast',

  recipe_01_pan_seared_trout_lemongrass: 'food_grilled_fish_skewer',
  recipe_02_copperanvil_ale_braised_boar_ribs: 'food_barometz_lamb_chop',
  recipe_03_greyhaven_cream_snow_crab_bisque: 'food_nightmare_clam_chowder',
  recipe_04_starfall_truffle_seared_venison: 'food_griffon_marbled_sirloin',
  recipe_05_sunken_bell_glow_seafood_paella: 'food_abyssal_eel_claypot_rice',
  recipe_06_cinder_crown_emperor_sashimi_boat: 'food_salmon_sashimi_platter',
  recipe_07_salted_charcoal_sweetfish_skewer: 'food_grilled_fish_skewer',
  recipe_08_mill_fisherman_potato_chowder: 'food_nightmare_clam_chowder',
  recipe_09_greyhaven_crispy_prawn_tempura: 'food_mandrake_bat_tempura',
  recipe_10_garlic_butter_blue_prawns: 'food_boiled_mimic_claw_platter',
  recipe_11_honey_glazed_roast_salmon: 'food_salmon_sashimi_platter',
  recipe_12_ironscale_sturgeon_steak_pie: 'food_wyvern_highland_meat_pie',
  recipe_13_copperanvil_magma_snapper_hotpot: 'food_salamander_chili_pot',
  recipe_14_frostridge_crystal_taimen_carpaccio: 'food_salmon_sashimi_platter',
  recipe_15_abbey_kabayaki_glow_eel_rice: 'food_kabayaki_eel_rice_don',
  recipe_16_emerald_moonlight_koi_clear_soup: 'food_hippogriff_dumpling_broth',
  recipe_17_dwarven_bacon_cheese_potato_gratin: 'food_dryad_cheese_gratin',
  recipe_18_oak_barrel_roast_chicken_herbs: 'food_crispy_roast_whole_chicken',
  recipe_19_frostridge_bison_chili_goulash: 'food_salamander_chili_pot',
  recipe_20_dungeon_basilisk_steak_wellington: 'food_wyvern_highland_meat_pie',
  recipe_21_goldensheaf_berry_honey_pancakes: 'food_honey_butter_pancakes',
  recipe_22_hunter_venison_berry_reduction: 'food_griffon_marbled_sirloin',
  recipe_23_myconid_cream_glow_morel_soup: 'food_butter_shroom_foot_pot',
  recipe_24_blackwake_spicy_calamari_rings: 'food_mandrake_bat_tempura',
  recipe_25_crowncrag_cheese_onion_french_soup: 'food_blue_cheese_fondue',
  recipe_26_dwarven_ale_cheese_fondue: 'food_blue_cheese_fondue',
  recipe_27_silverwatch_knight_surf_and_turf: 'food_roast_red_dragon_steak',
  recipe_28_crab_and_truffle_risotto: 'food_red_dragon_cheese_risotto',
  recipe_29_cinder_spicy_boar_skewers: 'food_kelpie_meat_skewers',
  recipe_30_travertine_onsen_poached_salmon_rice: 'food_kabayaki_eel_rice_don',
  recipe_31_druid_honey_herb_glazed_root_roast: 'food_golem_garden_herb_salad',
  recipe_32_chicken_and_morel_cream_stew: 'food_mandrake_cockatrice_stew',
  recipe_33_smuggler_dark_ale_steamed_crab: 'food_boiled_mimic_claw_platter',
  recipe_34_basilisk_spicy_iron_pot_stew: 'food_salamander_chili_pot',
  recipe_35_astral_koi_truffle_consomme: 'food_wraith_exorcism_herb_soup',
  recipe_36_legendary_four_seas_dragon_cauldron: 'food_hundred_monster_royal_feast',
  recipe_37_aincrad_ragout_rabbit_stew: 'food_mandrake_cockatrice_stew',
  recipe_38_crescent_alliance_crispy_prawn_burger: 'food_layered_wheat_sandwich',
  recipe_39_sakura_strawberry_whipped_cream_cake: 'food_almiraj_caramel_pudding',
  recipe_40_stone_oven_egg_milk_souffle_pancake: 'food_honey_butter_pancakes',
  recipe_41_honey_pumpkin_velvet_soup_garlic_toast: 'food_dryad_pumpkin_potage',
  recipe_42_charcoal_frostcrown_taimen_steak: 'food_grilled_fish_skewer',
  recipe_43_thunder_spicy_mapo_slime_tofu: 'food_salamander_chili_pot',
  recipe_44_royal_mulled_wine_venison_feast: 'food_roast_red_dragon_steak',
  recipe_45_sakura_trout_spring_shoot_clear_pot: 'food_hippogriff_dumpling_broth',
  recipe_46_autumn_golden_crab_roe_tofu_pot: 'food_boiled_mimic_claw_platter',
  recipe_47_crimson_tomato_beef_brisket_pot: 'food_kelpie_brisket_kelp_pot',
  recipe_48_charcoal_hops_lamb_chops: 'food_barometz_lamb_chop',
  recipe_49_charcoal_butter_sweet_corn_skewers: 'food_kelpie_meat_skewers',
  recipe_50_charcoal_sunbass_chili_lime_grill: 'food_grilled_fish_skewer',
  recipe_51_charcoal_smelt_crispy_skewer_platter: 'food_grilled_fish_skewer',
  recipe_52_stone_oven_pumpkin_cinnamon_pie: 'food_man_eating_plant_tart',
  recipe_53_stone_oven_tomato_curd_focaccia: 'food_salamander_garlic_focaccia',
  recipe_54_stone_oven_royal_grape_mint_tart: 'food_man_eating_plant_tart',
  recipe_55_stone_oven_asuna_teriyaki_mayo_sandwich: 'food_layered_wheat_sandwich',
  recipe_56_stone_oven_aurora_lava_custard_brulee: 'food_almiraj_caramel_pudding',
  recipe_57_fruitwood_honey_oat_carrot_mount_ration: 'ing_muddy_carrot_bunch',
  recipe_58_highland_yak_ghee_anti_frost_miasma_soup: 'food_dryad_pumpkin_potage',
  recipe_59_geothermal_steamed_sulfur_crab_pot: 'food_boiled_mimic_claw_platter',
  recipe_60_pelagic_seared_bluefin_lobster_voyage_platter: 'food_boiled_mimic_claw_platter',
  recipe_61_copper_skillet_crisp_silver_pomfret_apple: 'food_salmon_sashimi_platter',
  recipe_62_nomad_mare_cheese_truffle_flatbread: 'food_salamander_garlic_focaccia',
  recipe_63_cloudpeak_tea_poached_newt_gelatin_broth: 'food_chilled_slime_nectar_goblet',
  recipe_64_charcoal_grilled_bay_lobster_mare_cheese: 'food_boiled_mimic_claw_platter',
  recipe_65_copper_skillet_golden_roe_black_truffle: 'food_treasure_bug_roe_blini',

  // --- H. All 98 Cooking & Monster Culinary Raw Ingredients ---
  ing_rainbow_trout_fillet: 'ing_emerald_rainbow_trout',
  ing_stream_sweetfish: 'ing_silver_scale_bass',
  ing_sturgeon_iron_cut: 'ing_silver_scale_bass',
  ing_greyhaven_salmon: 'food_salmon_sashimi_platter',
  ing_blue_claw_prawn: 'ing_blue_estuary_prawn',
  ing_snow_crab_leg: 'ing_heavy_armor_golden_crab',
  ing_abbey_glow_eel: 'ing_abyssal_eel_raw',
  ing_lantern_squid_mantle: 'ing_kraken_tentacle_cut',
  ing_magma_red_snapper: 'ing_golden_imperial_koi',
  ing_frostridge_crystal_taimen: 'ing_emerald_rainbow_trout',
  ing_moonlight_astral_fillet: 'ing_golden_imperial_koi',
  ing_emperor_golden_roe_belly: 'ing_golden_imperial_koi',
  ing_wild_boar_ribs: 'ing_dragon_marbled_raw_meat',
  ing_highland_venison_loin: 'ing_dragon_marbled_raw_meat',
  ing_plump_fowl_thigh: 'ing_cockatrice_plump_poultry',
  ing_frost_bison_brisket: 'ing_dragon_marbled_raw_meat',
  ing_basilisk_tenderloin: 'ing_dragon_marbled_raw_meat',
  ing_smoked_dwarf_bacon: 'ing_dragon_marbled_raw_meat',
  ing_goldensheaf_flour: 'ing_flour_linen_sack',
  ing_sunken_marsh_wild_rice: 'ing_wild_fragrant_rice_sack',
  ing_highland_potato: 'ing_ravencrown_potato_sack',
  ing_sweet_onion_garlic: 'ing_windmill_garlic_onion',
  ing_lemongrass_rosemary: 'ing_moonpetal_healing_herb',
  ing_starfall_black_truffle: 'ing_starfall_black_truffle',
  ing_myconid_glow_morel: 'ing_walking_mushroom',
  ing_emerald_wild_berry: 'ing_dawn_strawberry_basket',
  ing_fresh_cream_butter: 'ing_aged_butter_wheel',
  ing_aged_goat_cheese: 'food_aged_cheese_platter',
  ing_copperanvil_dark_ale: 'food_oak_ale_tankard',
  ing_greyhaven_sea_salt: 'ing_spice_salt_cellar',
  ing_cinder_chili_pepper: 'ing_salamander_fire_chili',
  ing_golden_wild_honey: 'ing_amber_honey_jar',
  ing_fresh_farm_milk: 'ing_ceramic_milk_jug',
  ing_golden_hen_egg: 'ing_wicker_egg_basket',
  ing_crimson_tomato: 'ing_crimson_tomato_cluster',
  ing_honey_pumpkin: 'ing_harvest_honey_pumpkin',
  ing_emerald_strawberry: 'ing_dawn_strawberry_basket',
  ing_copperanvil_hops: 'ing_golden_wheat_sheaf',
  ing_cinder_hot_chili: 'ing_salamander_fire_chili',
  ing_frost_mint: 'ing_moonpetal_healing_herb',
  ing_royal_grape: 'ing_purple_grape_cluster',
  ing_meadow_rabbit_meat: 'ing_cockatrice_plump_poultry',
  ing_highland_mutton_chop: 'ing_dragon_marbled_raw_meat',
  ing_spring_crispy_carrot: 'ing_muddy_carrot_bunch',
  ing_golden_sweet_corn: 'ing_golden_sweet_corn_cob',
  ing_jade_slime_tofu: 'ing_spring_water_tofu_plate',
  ing_highland_wool_cheese_curd: 'food_aged_cheese_platter',
  ing_sunflower_golden_oil: 'ing_amber_honey_jar',
  ing_bluefin_tuna_toro: 'mat_pelagic_bluefin_tuna',
  ing_deepsea_giant_lobster: 'ing_abyssal_crimson_lobster',
  ing_silver_pomfret_whole: 'ing_silver_scale_bass',
  ing_plateau_finescale_salmon: 'ing_emerald_rainbow_trout',
  ing_volcanic_sulfur_crab: 'ing_heavy_armor_golden_crab',
  ing_goldenspike_oats: 'ing_golden_wheat_sheaf',
  ing_homestead_red_apple: 'ing_homestead_red_apple',
  ing_highland_yak_ghee: 'ing_aged_butter_wheel',
  ing_chile_fermented_mare_cheese: 'food_aged_cheese_platter',
  ing_forest_rooted_black_truffle: 'ing_starfall_black_truffle',
  ing_cloudpeak_alpine_mist_tea: 'ing_moonpetal_healing_herb',
  ing_marsh_spirit_newt_gelatin: 'ing_slime_jelly_core',
  ing_bay_giant_claw_lobster_tail: 'ing_abyssal_crimson_lobster',
  ing_beaver_creek_golden_roe: 'food_treasure_bug_roe_blini',

  walking_mushroom_cap: 'ing_walking_mushroom',
  walking_mushroom_foot: 'ing_walking_mushroom',
  dried_slime_gel_strips: 'ing_slime_jelly_core',
  slime_digestive_vinegar: 'ing_slime_jelly_core',
  giant_scorpion_white_meat: 'ing_mimic_giant_crab_claw',
  mimic_crab_claw_meat: 'ing_mimic_giant_crab_claw',
  living_armor_colony_mollusk: 'ing_pearl_clam_shell',
  mandrake_tuber_root: 'ing_screaming_mandrake_root',
  cockatrice_thigh_cut: 'ing_cockatrice_plump_poultry',
  cockatrice_stone_egg: 'ing_wicker_egg_basket',
  barometz_fruit_flesh: 'ing_barometz_melon_pod',
  red_dragon_tail_marbled_steak: 'ing_dragon_marbled_raw_meat',
  kelpie_brisket: 'ing_dragon_marbled_raw_meat',
  kelpie_kelp_mane: 'ing_moonpetal_healing_herb',
  almiraj_tenderloin: 'ing_cockatrice_plump_poultry',
  dungeon_beetle_honey_sac: 'ing_amber_honey_jar',
  orc_fermented_cheese: 'food_aged_cheese_platter',
  golden_village_sun_apple: 'ing_golden_sun_apple',
  basilisk_breast_cut: 'ing_cockatrice_plump_poultry',
  basilisk_rich_yolk_egg: 'ing_wicker_egg_basket',
  treasure_bug_coin_pearl_roe: 'food_treasure_bug_roe_blini',
  bicorn_offal_and_casing: 'ing_dragon_marbled_raw_meat',
  dryad_sweet_bud_flower: 'ing_ancient_sunflower_head',
  dryad_pollen_nectar_gourd: 'ing_harvest_honey_pumpkin',
  golem_field_mana_cabbage: 'ing_emerald_sweet_cabbage',
  giant_bat_wing_fillet: 'ing_cockatrice_plump_poultry',
  harpy_golden_egg: 'ing_wicker_egg_basket',
  minotaur_aged_ribeye: 'ing_dragon_marbled_raw_meat',
  minotaur_cream_milk: 'ing_ceramic_milk_jug',
  giant_parasite_kabayaki_fillet: 'ing_abyssal_eel_raw',
  kraken_tentacle_sucker_slice: 'ing_kraken_tentacle_cut',
  undine_pure_mana_spring_water: 'item_potion_sapphire_blue',
  hippogriff_keel_breast: 'ing_cockatrice_plump_poultry',
  griffon_marbled_sirloin: 'ing_dragon_marbled_raw_meat',
  flame_salamander_belly_fat: 'ing_dragon_marbled_raw_meat',
  ice_golem_shaved_rime_crystal: 'hud_spell_ice_crystal',

  // --- I. 44 Trade Commodities, 25 Homestead Crops, 8 Livestock, Baits & Fish ---
  comm_refined_cold_iron_ingot: 'ingot_cast_pig_iron',
  comm_dwarven_firewine: 'food_oak_ale_tankard',
  comm_raw_mithral_ore: 'ore_deepwell_mithril',
  comm_sea_salt_smoked_salmon: 'food_salmon_sashimi_platter',
  comm_mist_pearl_oyster: 'ing_pearl_clam_shell',
  comm_crimson_spice_pepper: 'ing_salamander_fire_chili',
  comm_moonpetal_spirit_herb: 'ing_moonpetal_healing_herb',
  comm_millennial_oak_honey: 'ing_amber_honey_jar',
  comm_goldenspike_wheat_flour: 'ing_flour_linen_sack',
  comm_aged_ewe_cheese: 'food_aged_cheese_platter',
  comm_fresh_sweet_cream: 'ing_ceramic_milk_jug',
  comm_underdark_black_truffle: 'ing_starfall_black_truffle',
  comm_frostspine_cured_venison: 'ing_dragon_marbled_raw_meat',
  comm_mountain_rainbow_trout_crate: 'ing_emerald_rainbow_trout',
  comm_coal_forge_coke: 'fuel_anthracite_coal',
  comm_waterwheel_oak_timber: 'mat_seasoned_oak_plank_bundle',
  comm_ravencrown_velvet_brocade: 'hud_party_banner',
  comm_royal_mint_bullion_bond: 'item_wax_sealed_scroll',
  comm_silverwatch_blessed_munitions: 'arm_silver_mirror_aegis',
  comm_inquisitor_warding_incense: 'ing_wormwood_incense_bundle',
  comm_starfall_astral_crystal: 'item_hexagram_mana_core',
  comm_vellum_arcane_ink_set: 'hud_chronicle_codex',
  comm_luminescent_healing_spore_sac: 'ing_walking_mushroom',
  comm_echo_amber_fungus: 'ing_red_cap_toadstool',
  comm_forbidden_magitech_scroll: 'item_wax_sealed_scroll',
  comm_uncharted_sunken_treasure_map: 'hud_world_map_scroll',
  comm_abyssal_quicksilver_solvent: 'item_potion_sapphire_blue',
  comm_sunfire_saffron_bale: 'ing_spice_salt_cellar',
  comm_sun_dried_seasalt_pearl_cask: 'ing_pearl_clam_shell',
  comm_abyssal_deepsea_fish_oil: 'furn_oak_ale_barrel',
  comm_volcanic_obsidian_manacrystal: 'mineral_obsidian_shard',
  comm_caldera_sulfur_blackpowder: 'alch_black_powder_sapper_charge',
  comm_plateau_yak_cashmere_rug: 'prop_crimson_brocade_floor_rug',
  comm_highland_cave_aged_yak_cheese: 'food_aged_cheese_platter',
  comm_snowpeak_icecrystal_lotus: 'hud_spell_healing_lotus',
  comm_canal_port_glazed_porcelain: 'ing_ceramic_milk_jug',
  comm_emerald_slime_purifying_gel: 'ing_slime_jelly_core',
  comm_moonlight_wormwood_herb: 'ing_wormwood_incense_bundle',
  comm_labyrinth_5f_sun_golden_fruit: 'ing_golden_sun_apple',
  comm_grum_fermented_blue_cheese: 'food_blue_cheese_fondue',
  comm_copperanvil_quicksilver_sand: 'ing_spice_salt_cellar',
  comm_cockatrice_amber_core_crystal: 'item_hexagram_mana_core',
  comm_labyrinth_raw_manacore_ore: 'item_hexagram_mana_core',
  comm_geothermal_quench_flux_salt: 'ing_spice_salt_cellar',

  crop_goldenspike_wheat: 'ing_golden_wheat_sheaf',
  crop_ravencrown_potato: 'ing_ravencrown_potato_sack',
  crop_emerald_crimson_tomato: 'ing_crimson_tomato_cluster',
  crop_harvest_honey_pumpkin: 'ing_harvest_honey_pumpkin',
  crop_lemongrass_rosemary: 'ing_moonpetal_healing_herb',
  crop_dawn_emerald_strawberry: 'ing_dawn_strawberry_basket',
  crop_windmill_onion_garlic: 'ing_windmill_garlic_onion',
  crop_copperanvil_strong_hops: 'ing_golden_wheat_sheaf',
  crop_moonpetal_healing_herb: 'ing_moonpetal_healing_herb',
  crop_starfall_glow_morel: 'ing_walking_mushroom',
  crop_cindercrown_fire_chili: 'ing_salamander_fire_chili',
  crop_edelweiss_ice_mint: 'ing_moonpetal_healing_herb',
  crop_ancient_oak_sunflower: 'ing_ancient_sunflower_head',
  crop_reed_wild_fragrant_rice: 'ing_wild_fragrant_rice_sack',
  crop_royal_purple_grapevine: 'ing_purple_grape_cluster',
  crop_golden_mandrake: 'ing_screaming_mandrake_root',
  crop_crispy_sweet_carrot: 'ing_muddy_carrot_bunch',
  crop_homestead_red_apple: 'ing_homestead_red_apple',
  crop_goldenspike_oats: 'ing_golden_wheat_sheaf',
  crop_walking_mushroom_log: 'ing_walking_mushroom',
  crop_muffled_sweet_mandrake: 'ing_screaming_mandrake_root',
  crop_golden_country_sun_apple_dwarf: 'ing_golden_sun_apple',
  crop_barometz_lamb_melon_vine: 'ing_barometz_melon_pod',
  crop_moonlight_wormwood_herb: 'ing_wormwood_incense_bundle',
  crop_mana_berry_luminescent: 'ing_dawn_strawberry_basket',

  livestock_fluffy_sheep: 'pet_fluffy_sheep',
  livestock_spotted_dairy_cow: 'pet_dairy_cow',
  livestock_golden_hen: 'pet_golden_laying_hen',
  livestock_truffle_piglet: 'ing_starfall_black_truffle',
  livestock_highland_alpaca: 'pet_fluffy_sheep',
  livestock_oak_beehive: 'drop_wild_honeycomb_beeswax',
  livestock_pasture_slime: 'ing_slime_jelly_core',
  livestock_pack_donkey: 'pet_armored_warhorse',

  bait_earthworm: 'tool_fishing_bobber',
  bait_river_shrimp_lure: 'ing_blue_estuary_prawn',
  bait_glow_spore: 'ing_walking_mushroom',
  bait_dwarven_malt_dough: 'ing_flour_linen_sack',
  tackle_mithril_spinner: 'tool_fishing_bobber',
  tackle_dragonscale_gold_hook: 'tool_bamboo_fishing_rod',
  fish_treasure_sunken_smuggler_ironbox: 'furn_ironbound_treasure_chest',
  fish_treasure_wax_sealed_drift_bottle: 'item_wax_sealed_scroll',

  // --- J. V19 Wave 5: 12 Musical Instruments & 36 Bardic Songs ---
  oak_lute: 'inst_oak_lute',
  elven_gilded_harp: 'inst_elven_gilded_harp',
  bamboo_transverse_flute: 'inst_bamboo_transverse_flute',
  highland_plaid_bagpipe: 'inst_highland_plaid_bagpipe',
  steppe_morin_khuur: 'inst_steppe_morin_khuur',
  tavern_spruce_fiddle: 'inst_tavern_spruce_fiddle',
  sailor_button_accordion: 'inst_sailor_button_accordion',
  pearwood_pipa: 'inst_pearwood_pipa',
  brass_hunting_horn: 'inst_brass_hunting_horn',
  sheepskin_tambourine: 'inst_sheepskin_tambourine',
  pocket_silver_harmonica: 'inst_pocket_silver_harmonica',
  crystal_glockenspiel: 'inst_crystal_glockenspiel',
  song_01_millwheel_waltz: 'score_tavern_folk_scroll',
  song_02_three_mugs_dark_rye: 'score_tavern_folk_scroll',
  song_03_copper_anvil_sparks: 'score_tavern_folk_scroll',
  song_04_bakery_morning_hearth: 'score_tavern_folk_scroll',
  song_05_landlady_red_apron: 'score_tavern_folk_scroll',
  song_06_cobblestone_rain_dance: 'score_tavern_folk_scroll',
  song_07_peddler_rattling_bell: 'score_tavern_folk_scroll',
  song_08_old_miller_fat_cat: 'score_tavern_folk_scroll',
  song_09_lantern_bridge_nightfair: 'score_tavern_folk_scroll',
  song_10_roast_goose_golden_crust: 'score_tavern_folk_scroll',
  song_11_haul_the_staysail: 'score_maritime_shanty_scroll',
  song_12_whitegull_lighthouse_pa: 'score_maritime_shanty_scroll',
  song_13_leviathan_south_sea_leap: 'score_maritime_shanty_scroll',
  song_14_rum_and_compass_needle: 'score_maritime_shanty_scroll',
  song_15_weigh_anchor_at_dawn: 'score_maritime_shanty_scroll',
  song_16_coral_reef_mermaid_mist: 'score_maritime_shanty_scroll',
  song_17_salt_crust_on_the_rigging: 'score_maritime_shanty_scroll',
  song_18_harbor_lights_homeward: 'score_maritime_shanty_scroll',
  song_19_emerald_bough_moon_harp: 'score_pastoral_ballad_scroll',
  song_20_chile_steppe_horse_song: 'score_pastoral_ballad_scroll',
  song_21_spring_sakura_traveler: 'score_pastoral_ballad_scroll',
  song_22_alpine_shepherd_flute: 'score_pastoral_ballad_scroll',
  song_23_northern_pine_snowfall: 'score_pastoral_ballad_scroll',
  song_24_golden_wheat_wind_wave: 'score_pastoral_ballad_scroll',
  song_25_bamboo_brook_tea_smoke: 'score_pastoral_ballad_scroll',
  song_26_highland_heather_march: 'score_pastoral_ballad_scroll',
  song_27_firefly_reed_ferry: 'score_pastoral_ballad_scroll',
  song_28_border_watchfire_homesick: 'score_pastoral_ballad_scroll',
  song_29_golden_ladle_exiled_chef: 'score_ancient_epic_tome_score',
  song_30_sunken_golden_realm_lullaby: 'score_ancient_epic_tome_score',
  song_31_dark_river_lantern_shroom: 'score_ancient_epic_tome_score',
  song_32_cinder_crown_dawn_epic: 'score_ancient_epic_tome_score',
  song_33_six_strata_cauldron_steam: 'score_ancient_epic_tome_score',
  song_34_star_crystal_cavern_chime: 'score_ancient_epic_tome_score',
  song_35_crimson_eclipse_watch: 'score_ancient_epic_tome_score',
  song_36_old_guild_oak_table_oath: 'score_ancient_epic_tome_score',

  // --- K. V19 Wave 5: 24 Mineral Veins, Pickaxes, 32 Potions/Oils, 34 Reagents & 42 Critter Drops ---
  vein_cuprite_copper: 'ore_cuprite_copper',
  vein_cassiterite_tin: 'ore_cassiterite_tin',
  vein_hematite_iron: 'ore_hematite_iron',
  vein_galena_sphalerite: 'ore_galena_sphalerite',
  vein_native_silver: 'ore_native_silver',
  vein_auriferous_quartz_gold: 'ore_gold_quartz',
  vein_deepwell_mithril: 'ore_deepwell_mithril',
  vein_mantle_orichalcum: 'ore_mantle_orichalcum',
  vein_anthracite_coal: 'fuel_anthracite_coal',
  vein_limestone_flux: 'flux_limestone_chunk',
  vein_quartz_silica_sand: 'mineral_quartz_silica_sand',
  vein_native_brimstone_sulfur: 'mineral_native_sulfur',
  vein_cavern_saltpeter_frost: 'mineral_saltpeter_frost',
  vein_halite_rock_salt: 'mineral_halite_rock_salt',
  vein_obsidian_glass_seam: 'mineral_obsidian_shard',
  vein_borax_evaporite: 'flux_borax_crystal',
  vein_malachite_green: 'pigment_ore_malachite',
  vein_lapis_lazuli_blue: 'pigment_ore_lapis_lazuli',
  vein_cinnabar_vermilion: 'pigment_ore_cinnabar',
  vein_ochre_nodule: 'pigment_ore_red_ochre',
  vein_amethyst_geode: 'gem_amethyst_crystal',
  vein_fluorite_noctilucent: 'gem_fluorite_glow',
  vein_imperial_topaz: 'gem_topaz_amber',
  vein_chalk_calcite: 'pigment_ore_white_chalk',
  bronze_pickaxe: 'pick_bronze_pickaxe',
  iron_pickaxe: 'tool_iron_pickaxe',
  steel_pickaxe: 'pick_steel_pickaxe',
  mithril_pickaxe: 'pick_mithril_pickaxe',
  bellows_crucible: 'forge_bellows_crucible',
  alembic_retort: 'alch_swan_neck_alembic_retort',
  potion_styptic_healing_draught: 'alch_styptic_healing_draught',
  potion_greater_herbal_restorative: 'alch_herbal_restorative_dew',
  potion_antidote_miasma_draught: 'alch_antidote_miasma_draught',
  potion_nightvision_glow_eyedrops: 'alch_nightvision_glow_eyedrops',
  potion_frostward_warming_decoction: 'alch_frostward_warming_decoction',
  potion_underwater_breath_pill: 'alch_underwater_breath_pills',
  potion_insect_beast_repellent_balm: 'alch_repellent_beeswax_balm',
  potion_peppermint_wakeful_smelling_salts: 'alch_peppermint_smelling_salts',
  potion_soothing_burn_unguent: 'alch_soothing_burn_unguent',
  potion_featherfall_wind_draught: 'alch_featherfall_wind_draught',
  potion_steadfast_stomach_digestif: 'alch_antidote_miasma_draught',
  potion_stonefoot_traction_resin: 'alch_repellent_beeswax_balm',
  potion_calm_spore_incense_drop: 'alch_underwater_breath_pills',
  potion_coagulant_field_powder: 'alch_coagulant_golden_powder',
  potion_labyrinth_damp_ward_tea: 'alch_frostward_warming_decoction',
  potion_keen_ear_owl_tincture: 'alch_nightvision_glow_eyedrops',
  potion_sea_sickness_ginger_lozenge: 'alch_coagulant_golden_powder',
  potion_throat_clear_singer_syrup: 'alch_herbal_restorative_dew',
  potion_muscle_relief_arnica_liniment: 'alch_soothing_burn_unguent',
  potion_pet_wound_gentle_balm: 'alch_soothing_burn_unguent',
  tactical_silver_exorcism_blade_oil: 'alch_silver_exorcism_blade_oil',
  tactical_antirust_honing_oil: 'alch_antirust_honing_oil',
  tactical_pine_resin_fire_flask: 'alch_pine_resin_fire_flask',
  tactical_deepwell_black_powder_charge: 'alch_black_powder_sapper_charge',
  tactical_magnesium_signal_flare: 'alch_magnesium_signal_flare',
  tactical_smoke_escape_pellet: 'alch_smoke_escape_pellet',
  tactical_toad_venom_edge_coating: 'alch_toad_venom_edge_paste',
  tactical_chalk_grip_climber_pouch: 'alch_climber_chalk_pouch',
  tactical_sticky_pitch_caltrop_pot: 'alch_pine_resin_fire_flask',
  tactical_corrosive_rust_solvent: 'alch_antidote_miasma_draught',
  tactical_waterproof_beeswax_bowstring: 'alch_repellent_beeswax_balm',
  tactical_phosphor_trail_chalk: 'gem_fluorite_glow',
  empty_glass_vial: 'glass_clear_apothecary_vials',
  ceramic_dye_jar: 'dye_madder_crimson',

  firefly_dew_vial: 'drop_firefly_dew_vial',
  wild_forest_honey_jar: 'ing_amber_honey_jar',
  pure_golden_beeswax: 'drop_wild_honeycomb_beeswax',
  rare_sunbloom_flower_seed: 'ing_ancient_sunflower_head',
  shiny_lucky_copper_coins: 'item_gold_coin_pouch',
  auspicious_brocade_koi_scale: 'drop_brocade_koi_gold_scale',
  shed_calico_whisker_charm: 'drop_calico_whisker_lucky_charm',
  granary_rescued_grain_pouch: 'ing_flour_linen_sack',
  wave_polished_nacre_shell: 'drop_wave_polished_nacre_shell',
  soft_lambswool_tuft: 'mat_plush_beast_pelt_fleece',
  iridescent_wing_scale_dust: 'drop_iridescent_wing_scale_dust',
  wayfinder_luminescent_resin: 'drop_firefly_dew_vial',
  marsh_toad_antidote_dew: 'drop_marsh_toad_antidote_dew',
  shed_lizard_medicinal_tail: 'drop_shed_lizard_medicinal_tail',
  spiral_tidal_conch_shell: 'drop_spiral_tidal_conch_shell',
  sweet_crab_claw_meat: 'drop_coconut_crab_giant_claw',
  oak_stag_chitin_horn: 'drop_oak_stag_beetle_horn',
  fermented_oak_amber_sap: 'drop_amber_midge_resin_drop',
  sweet_blind_river_shrimp: 'drop_blind_river_white_shrimp',
  wild_hazelnut_and_truffle_crumb: 'ing_starfall_black_truffle',
  shed_painted_terrapin_scute: 'drop_painted_terrapin_scute',
  alpine_snow_ginseng_rootlet: 'drop_alpine_snow_ginseng_root',
  golden_sea_urchin_roe: 'drop_golden_sea_urchin_roe',
  calcified_reef_star_mineral: 'drop_calcified_reef_starfish',
  gnawed_stolen_grain_sacklet: 'ing_wild_fragrant_rice_sack',
  coarse_rat_pelt_scrap: 'item_pet_taming_jerky',
  rat_incisor_bone_needle: 'tool_lockpick_piton_kit',
  resilient_bramble_heartwood_core: 'wpn_druid_living_staff',
  bitter_thorn_hemostatic_sap: 'alch_styptic_healing_draught',
  filched_copper_coin_pouch: 'item_gold_coin_pouch',
  lockpick_bent_iron_wire: 'tool_lockpick_piton_kit',
  high_purity_iron_ore_sand: 'ore_hematite_iron',
  ferric_chitin_carapace: 'drop_ferric_chitin_carapace',
  miasma_midge_amber_resin_drop: 'drop_amber_midge_resin_drop',
  bog_reed_pollen_dust: 'alch_coagulant_golden_powder',
  redtail_scorpion_venom_sac: 'drop_redtail_scorpion_venom_sac',
  crimson_scorpion_pincer_shell: 'ing_mimic_giant_crab_claw',
  purified_ancient_bone_meal: 'alch_climber_chalk_pouch',
  tarnished_grave_copper_obol: 'item_gold_coin_pouch',
  prime_plump_coconut_crab_meat: 'drop_coconut_crab_giant_claw',
  heavy_coconut_crab_carapace: 'drop_coconut_crab_giant_claw',
  warm_fire_flint_crystal_core: 'drop_warm_fire_flint_core',

  // --- L. V19 Wave 5: Civic Buildings, Homestead Facilities & New Crops/Livestock ---
  royal_bastion_prison_dungeon: 'civic_royal_prison_iron_gate',
  grand_domed_auction_house: 'civic_auction_golden_gavel',
  silk_brocade_fashion_boutique: 'civic_fashion_boutique_mannequin',
  master_luthier_instrument_conservatory: 'civic_luthier_conservatory_crest',
  grand_three_story_banquet_restaurant: 'civic_banquet_three_story_tower',
  weapon_and_armory_guild_shop: 'furn_blacksmith_iron_anvil',
  timber_stone_building_material_yard: 'civic_timber_stone_material_yard',
  blooming_florist_and_herb_garden_shop: 'civic_florist_garden_flower_cart',
  companion_pet_and_feed_emporium: 'pet_hound_dog',
  artisan_furniture_carpentry_hall: 'furn_oak_shop_counter',
  regional_coaching_post_and_stables: 'civic_coaching_post_stables',
  rustic_village_barter_stall_and_well: 'civic_village_well_barter_stall',

  windmill_grist_tower: 'fac_windmill_grist_tower',
  wrought_iron_glass_greenhouse: 'fac_wrought_iron_glass_greenhouse',
  apiary_grapevine_pergola: 'fac_apiary_grapevine_pergola',
  stone_cheese_wine_cellar: 'fac_stone_cheese_wine_cellar',
  espalier_orchard_cider_press: 'fac_orchard_oak_cider_press',
  artisan_hearth_bakehouse: 'furn_cooking_iron_hearth',
  homestead_stable_fodder_paddock: 'civic_coaching_post_stables',

  crop_cabernet_wine_grape: 'ing_purple_grape_cluster',
  crop_riesling_ice_grape: 'ing_purple_grape_cluster',
  crop_brewers_two_row_barley: 'ing_golden_wheat_sheaf',
  crop_silverstream_flax: 'mat_retted_flax_tow_bundle',
  crop_sunlit_cloud_cotton: 'crop_cloud_cotton_boll',
  crop_crimson_madder_dye: 'crop_dye_madder_woad_basket',
  crop_indigo_woad_dye: 'crop_dye_madder_woad_basket',
  crop_marigold_gold_dye: 'florist_golden_marigold_bouquet',
  crop_lavender_violet_dye: 'florist_lavender_herb_bundle',
  crop_cloudpeak_mist_tea: 'crop_cloudpeak_tea_leaves',
  crop_astragalus_clover_legume: 'ing_moonpetal_healing_herb',
  crop_emerald_sweet_pea: 'ing_emerald_sweet_cabbage',
  crop_emerald_crisp_cabbage: 'ing_emerald_sweet_cabbage',
  livestock_alpine_dairy_goat: 'pet_alpine_dairy_goat',

  // --- M. V19 Wave 5: All 140 7-Slot Boutique Fashion Garments ---
  hat_sunspire_velvet_cavalier: 'fash_hat_plumed_cavalier',
  hat_sunspire_auric_laurel_coronet: 'fash_hat_elven_silverleaf_wreath',
  hat_sunspire_chamberlain_beret: 'fash_hat_plumed_cavalier',
  hat_elven_silverleaf_wreath: 'fash_hat_elven_silverleaf_wreath',
  hat_elven_canopy_stalker_hood: 'fash_hat_astrolabe_spire_hat',
  hat_elven_reed_mist_kasa: 'fash_hat_bamboo_rain_kasa',
  hat_dwarf_runebrass_guild_cap: 'fash_hat_plumed_cavalier',
  hat_dwarf_feast_horned_coronet: 'fash_hat_elven_silverleaf_wreath',
  hat_maritime_admiral_tricorn: 'fash_hat_admiral_tricorn',
  hat_maritime_storm_bosun_tricorn: 'fash_hat_admiral_tricorn',
  hat_maritime_sailor_striped_cap: 'fash_hat_plumed_cavalier',
  hat_nomad_sable_ushanka: 'fash_hat_nomad_sable_ushanka',
  hat_nomad_snowfox_winter_cap: 'fash_hat_nomad_sable_ushanka',
  hat_troupe_plumage_cavalier: 'fash_hat_plumed_cavalier',
  hat_troupe_harlequin_velvet_cap: 'fash_hat_plumed_cavalier',
  hat_academy_astrolabe_spire_hat: 'fash_hat_astrolabe_spire_hat',
  hat_academy_novice_cowl: 'fash_hat_astrolabe_spire_hat',
  hat_common_bamboo_rain_kasa: 'fash_hat_bamboo_rain_kasa',
  hat_common_patched_linen_hood: 'fash_hat_astrolabe_spire_hat',
  hat_common_baker_flat_cap: 'fash_hat_plumed_cavalier',
  face_sunspire_noble_gold_monocle: 'fash_face_noble_gold_monocle',
  face_sunspire_opera_gilded_mask: 'fash_face_velvet_opera_mask',
  face_sunspire_ruby_drop_earring: 'fash_face_noble_gold_monocle',
  face_elven_dewdrop_leaf_earring: 'fash_face_noble_gold_monocle',
  face_elven_mist_silk_veil: 'fash_face_embroidered_silk_veil',
  face_dwarf_furnace_brass_goggles: 'fash_face_brass_furnace_goggles',
  face_dwarf_appraiser_loupe_monocle: 'fash_face_noble_gold_monocle',
  face_maritime_squall_salt_goggles: 'fash_face_brass_furnace_goggles',
  face_maritime_pearl_compass_earring: 'fash_face_noble_gold_monocle',
  face_nomad_sandstorm_veil: 'fash_face_embroidered_silk_veil',
  face_nomad_falconer_turquoise_earring: 'fash_face_noble_gold_monocle',
  face_nomad_glacier_snow_goggles: 'fash_face_brass_furnace_goggles',
  face_troupe_phantom_velvet_mask: 'fash_face_velvet_opera_mask',
  face_troupe_rose_lace_veil: 'fash_face_embroidered_silk_veil',
  face_academy_silver_round_glasses: 'fash_face_scholar_round_glasses',
  face_academy_astrolabe_monocle: 'fash_face_noble_gold_monocle',
  face_academy_alchemist_fume_goggles: 'fash_face_brass_furnace_goggles',
  face_common_tortoiseshell_glasses: 'fash_face_scholar_round_glasses',
  face_common_linen_dust_kerchief: 'fash_face_embroidered_silk_veil',
  face_common_copper_hoop_earring: 'fash_face_noble_gold_monocle',
  upper_sunspire_velvet_tailcoat: 'fash_upper_royal_velvet_tailcoat',
  upper_sunspire_duelist_doublet: 'fash_upper_royal_velvet_tailcoat',
  upper_sunspire_crimson_court_vest: 'fash_upper_tavern_bartender_vest',
  upper_elven_leafvein_embroidered_tunic: 'fash_upper_elven_leafvein_tunic',
  upper_elven_warden_capelet_coat: 'fash_upper_elven_leafvein_tunic',
  upper_dwarf_master_smith_apron: 'fash_upper_blacksmith_leather_apron',
  upper_dwarf_guildhall_banquet_doublet: 'fash_upper_royal_velvet_tailcoat',
  upper_maritime_captain_tailcoat: 'fash_upper_royal_velvet_tailcoat',
  upper_maritime_sailor_striped_shirt: 'fash_upper_sailor_striped_shirt',
  upper_maritime_squall_capelet_reefer: 'fash_upper_sailor_striped_shirt',
  upper_nomad_sable_collar_deel: 'fash_upper_nomad_sable_deel',
  upper_nomad_steppe_falconer_jacket: 'fash_upper_nomad_sable_deel',
  upper_troupe_troubadour_tailcoat: 'fash_upper_royal_velvet_tailcoat',
  upper_troupe_acrobat_slashed_doublet: 'fash_upper_royal_velvet_tailcoat',
  upper_academy_star_uniform_tunic: 'fash_upper_elven_leafvein_tunic',
  upper_academy_herbology_capelet_smock: 'fash_upper_elven_leafvein_tunic',
  upper_common_tavern_bartender_vest: 'fash_upper_tavern_bartender_vest',
  upper_common_patchwork_hemp_smock: 'fash_upper_blacksmith_leather_apron',
  upper_common_ranger_leather_capelet: 'fash_upper_elven_leafvein_tunic',
  upper_common_weathered_ronin_tunic: 'fash_upper_elven_leafvein_tunic',
  lower_sunspire_court_riding_breeches: 'fash_lower_royal_riding_breeches',
  lower_sunspire_velvet_pleated_skirt: 'fash_lower_velvet_pleated_skirt',
  lower_elven_glade_pleated_skirt: 'fash_lower_velvet_pleated_skirt',
  lower_elven_strider_breeches: 'fash_lower_royal_riding_breeches',
  lower_elven_lily_wrap_culottes: 'fash_lower_velvet_pleated_skirt',
  lower_dwarf_forge_kneepad_trousers: 'fash_lower_forge_kneepad_trousers',
  lower_dwarf_thane_pleated_kilt: 'fash_lower_dwarf_plaid_kilt',
  lower_maritime_sailor_wide_pants: 'fash_lower_forge_kneepad_trousers',
  lower_maritime_captain_breeches: 'fash_lower_royal_riding_breeches',
  lower_maritime_dockwright_kneepad_pants: 'fash_lower_forge_kneepad_trousers',
  lower_nomad_suede_riding_chaps: 'fash_lower_royal_riding_breeches',
  lower_nomad_festival_pleated_skirt: 'fash_lower_velvet_pleated_skirt',
  lower_troupe_stage_striped_breeches: 'fash_lower_royal_riding_breeches',
  lower_troupe_dancer_layered_skirt: 'fash_lower_velvet_pleated_skirt',
  lower_academy_pleated_uniform_skirt: 'fash_lower_velvet_pleated_skirt',
  lower_academy_scholar_tailored_slacks: 'fash_lower_royal_riding_breeches',
  lower_common_patched_rolled_hemp_pants: 'fash_lower_forge_kneepad_trousers',
  lower_common_carpenter_kneepad_pants: 'fash_lower_forge_kneepad_trousers',
  lower_common_country_linen_skirt: 'fash_lower_velvet_pleated_skirt',
  lower_common_mudstained_wayfarer_pants: 'fash_lower_forge_kneepad_trousers',
  shoe_sunspire_cavalier_riding_boots: 'fash_shoe_cavalier_cuffed_boots',
  shoe_sunspire_court_buckle_brogues: 'fash_shoe_court_buckle_brogues',
  shoe_elven_deerskin_leaf_boots: 'fash_shoe_cavalier_cuffed_boots',
  shoe_elven_vine_woven_sandals: 'fash_shoe_straw_woven_sandals',
  shoe_dwarf_steeltoe_riveted_boots: 'fash_shoe_steeltoe_riveted_boots',
  shoe_dwarf_guildmaster_brogues: 'fash_shoe_court_buckle_brogues',
  shoe_maritime_captain_cuffed_sea_boots: 'fash_shoe_cavalier_cuffed_boots',
  shoe_maritime_deckhand_rope_sandals: 'fash_shoe_straw_woven_sandals',
  shoe_maritime_harbor_riveted_waders: 'fash_shoe_steeltoe_riveted_boots',
  shoe_nomad_felt_lined_riding_boots: 'fash_shoe_nomad_cloudtip_boots',
  shoe_nomad_steppe_suede_ankle_boots: 'fash_shoe_cavalier_cuffed_boots',
  shoe_troupe_velvet_ribbon_brogues: 'fash_shoe_court_buckle_brogues',
  shoe_troupe_fencer_cuffed_boots: 'fash_shoe_cavalier_cuffed_boots',
  shoe_academy_silver_buckle_loafers: 'fash_shoe_court_buckle_brogues',
  shoe_academy_field_expedition_boots: 'fash_shoe_cavalier_cuffed_boots',
  shoe_common_straw_wayfarer_sandals: 'fash_shoe_straw_woven_sandals',
  shoe_common_deerskin_walker_boots: 'fash_shoe_cavalier_cuffed_boots',
  shoe_common_mason_hobnail_boots: 'fash_shoe_steeltoe_riveted_boots',
  shoe_common_patched_canvas_shoes: 'fash_shoe_straw_woven_sandals',
  shoe_common_merchant_clean_brogues: 'fash_shoe_court_buckle_brogues',
  cloak_sunspire_heraldic_swallowtail: 'fash_upper_royal_velvet_tailcoat',
  cloak_sunspire_ermine_winter_greatcape: 'fash_cloak_ermine_winter_greatcape',
  cloak_elven_leaf_mantle_short_cloak: 'fash_cloak_swallowtail_heraldic_cape',
  cloak_elven_apothecary_herb_basket: 'fash_cloak_herbalist_bamboo_basket',
  cloak_elven_moonlight_swallowtail: 'fash_cloak_swallowtail_heraldic_cape',
  cloak_dwarf_bearfur_thane_greatcape: 'fash_cloak_ermine_winter_greatcape',
  cloak_dwarf_prospector_ore_basket: 'fash_cloak_prospector_ore_creel',
  cloak_maritime_admiral_storm_cape: 'fash_cloak_swallowtail_heraldic_cape',
  cloak_maritime_watch_short_oilcape: 'fash_cloak_swallowtail_heraldic_cape',
  cloak_nomad_wolffur_blizzard_greatcape: 'fash_cloak_ermine_winter_greatcape',
  cloak_nomad_horseman_short_mantle: 'fash_cloak_swallowtail_heraldic_cape',
  cloak_troupe_bard_lute_shawl: 'fash_cloak_bard_lute_cape',
  cloak_troupe_ballad_crimson_lute_cape: 'fash_cloak_bard_lute_cape',
  cloak_academy_stargazer_swallowtail: 'fash_cloak_swallowtail_heraldic_cape',
  cloak_academy_prefect_short_cape: 'fash_cloak_swallowtail_heraldic_cape',
  cloak_common_herbalist_bamboo_creel: 'fash_cloak_herbalist_bamboo_basket',
  cloak_common_wayfarer_short_cloak: 'fash_cloak_swallowtail_heraldic_cape',
  cloak_common_patchwork_rain_poncho: 'fash_cloak_swallowtail_heraldic_cape',
  cloak_common_shepherd_fleece_greatcape: 'fash_cloak_ermine_winter_greatcape',
  cloak_common_street_busker_lute_wrap: 'fash_cloak_bard_lute_cape',
  waist_sunspire_heraldic_brass_belt: 'fash_waist_rum_pewter_flask_belt',
  waist_sunspire_royal_jade_tassel: 'fash_waist_jade_sword_tassel',
  waist_elven_fragrant_herb_sachet: 'fash_waist_embroidered_herb_sachet',
  waist_elven_celadon_jade_pendant: 'fash_waist_jade_sword_tassel',
  waist_dwarf_master_tool_holster: 'fash_waist_alchemist_vial_holster',
  waist_dwarf_darkale_pewter_flask: 'fash_waist_rum_pewter_flask_belt',
  waist_dwarf_gold_abacus_ledger_belt: 'fash_waist_brass_abacus_pendant',
  waist_maritime_anchor_buckle_belt: 'fash_waist_rum_pewter_flask_belt',
  waist_maritime_rum_hip_flask: 'fash_waist_rum_pewter_flask_belt',
  waist_nomad_kumis_silver_flask: 'fash_waist_rum_pewter_flask_belt',
  waist_nomad_steppe_spice_sachet: 'fash_waist_embroidered_herb_sachet',
  waist_troupe_rose_perfume_sachet: 'fash_waist_embroidered_herb_sachet',
  waist_troupe_duelist_sword_tassel: 'fash_waist_jade_sword_tassel',
  waist_academy_astrolabe_scroll_belt: 'fash_waist_jade_sword_tassel',
  waist_academy_alchemist_vial_holster: 'fash_waist_alchemist_vial_holster',
  waist_common_shopkeeper_abacus_pendant: 'fash_waist_brass_abacus_pendant',
  waist_common_brass_buckle_leather_belt: 'fash_waist_rum_pewter_flask_belt',
  waist_common_mugwort_mosquito_sachet: 'fash_waist_embroidered_herb_sachet',
  waist_common_wayfarer_tin_water_flask: 'fash_waist_rum_pewter_flask_belt',
  waist_common_carpenter_plier_holster: 'fash_waist_alchemist_vial_holster',

  // --- N. V19 Wave 6~9: Pelagic 8-Island Curios, Shipyard/Renovation Materials & Specialized Props ---
  pelagic_three_year_sea_wind_spruce_soundboard: 'pelagic_spruce_soundboard_plank',
  salvaged_unidentified_pelagic_barnacle_relic: 'pelagic_barnacle_shipwreck_coffer',
  pelagic_grey_ambergris_wax_cask: 'pelagic_ambergris_oak_cask',
  pelagic_porous_volcanic_pumice_stone: 'pelagic_volcanic_pumice_block',
  pelagic_astral_silver_string_filament: 'pelagic_astral_silver_string_spool',
  pelagic_whalebone_luthier_bridge_blank: 'pelagic_whalebone_bridge_blank',
  pelagic_seasoned_white_ash_shipwright_timber: 'mat_white_ash_ship_timber_log',
  pelagic_pine_resin_black_pitch_pail: 'mat_pine_resin_black_pitch_pail',
  seasoned_oak_plank_bundle: 'mat_seasoned_oak_plank_bundle',
  chamfered_granite_ashlar_pallet: 'mat_chamfered_granite_ashlar_pallet',
  kiln_fired_blue_grey_roof_tiles: 'mat_kiln_blue_grey_roof_tile_stack',
  retted_flax_long_tow_bundle: 'mat_retted_flax_tow_bundle',
  tanned_deerskin_and_yak_hide_roll: 'mat_tanned_deerskin_yak_hide_roll',
  tarred_oakum_ship_caulking_pack: 'mat_tarred_oakum_caulk_pack',
  albatross_wind_pinion_and_chalk_box: 'mat_albatross_pinion_chalk_box',
  tempered_skylight_glass_frame: 'mat_tempered_skylight_glass_frame',
  cedar_heartwood_beam_stack: 'mat_cedar_heartwood_beam_stack',
  black_iron_firebrick_furnace_fitting_crate: 'mat_black_iron_firebrick_crate',
  kiln_hardwood_charcoal_sack: 'mat_hardwood_charcoal_sack',

  tailor_dress_mannequin: 'prop_tailor_dress_mannequin_stand',
  stone_indigo_dye_vat: 'prop_stone_indigo_dye_vat',
  five_color_flower_barrel: 'prop_three_tier_cedar_flower_buckets',
  oak_hall_coat_rack: 'prop_oak_hall_coat_hat_rack',
  corner_bard_lute_stage: 'inst_oak_lute',
  blast_bellows_smelting_furnace: 'prop_blast_bellows_smelting_furnace',

  royal_auction_velvet_gavel_rostrum: 'prop_gilded_auction_gavel_block',
  citadel_jail_wall_shackle_rack: 'prop_iron_manacles_shackle_set',
  jailer_warden_ledger_wooden_desk: 'furn_oak_shop_counter',
  tailor_draped_wooden_dress_mannequin: 'prop_tailor_dress_mannequin_stand',
  multicolor_silk_satin_drying_rack: 'furn_drying_meat_fish_rack',
  luthier_multi_instrument_wall_rack: 'inst_oak_lute',
  carved_walnut_sheet_music_stand: 'score_ancient_epic_tome_score',
  florist_three_tier_cedar_flower_bucket_rack: 'prop_three_tier_cedar_flower_buckets',
  florist_copper_watering_can_potting_table: 'tool_watering_can',
  pet_shop_two_tier_log_cat_climb_tower: 'prop_two_tier_log_cat_climb_tower',
  pet_shop_brass_hoop_bird_perch_stand: 'pet_hunting_falcon',
  coaching_inn_timetable_wooden_board: 'furn_for_rent_wooden_sign',
  post_station_saddle_and_fodder_rack: 'relic_leather_horse_saddle',
  building_supply_chamfered_ashlar_sample_bench: 'mat_chamfered_granite_ashlar_pallet',
  cabinetmaker_long_planing_bench_with_curls: 'tool_two_man_felling_saw',
  grand_restaurant_bamboo_steamer_and_wine_cabinet: 'dish_bamboo_double_steamer_xiaolongbao',
  chipped_patched_rough_wood_low_table: 'prop_patched_rough_wood_low_table',
  straw_burlap_floor_sleeping_mat: 'prop_straw_burlap_sleeping_mat',
  cracked_clay_tile_mud_hearth_stove: 'prop_cracked_mud_hearth_stove',
  roof_leak_catching_old_wooden_tub: 'prop_leaky_roof_old_wooden_tub',
  hemp_lashed_broken_leg_wooden_stool: 'prop_patched_rough_wood_low_table',
  crooked_drying_corn_and_chili_wooden_rack: 'prop_drying_corn_chili_rack',
  coarse_stoneware_pickled_vegetable_jar: 'prop_coarse_stoneware_pickle_jar',
  patched_burlap_doorway_curtain: 'prop_straw_burlap_sleeping_mat',

  chipped_leaky_hooped_barrel: 'prop_leaky_roof_old_wooden_tub',
  leaning_broken_rung_ladder: 'furn_wooden_crate_cargo',
  patched_burlap_grain_sack_pile: 'ing_flour_linen_sack',
  mossy_shattered_amphora_shards: 'flux_limestone_chunk',
  broken_tilted_wooden_wheelbarrow: 'furn_wooden_crate_cargo',
  salted_dried_fish_bamboo_aframe: 'furn_drying_meat_fish_rack',
  cobwebbed_rotted_timber_crate: 'furn_wooden_crate_cargo',
  mud_rut_plank_duckboards: 'prop_patched_rough_wood_low_table',
  brass_twin_pan_scale_and_abacus: 'tool_brass_merchant_abacus',
  peddler_shoulder_pole_pots_sandals: 'furn_wooden_crate_cargo',
  steaming_blacksmith_quench_tub: 'prop_leaky_roof_old_wooden_tub',
  treadle_sandstone_grindstone_frame: 'tool_whetstone_block',
  apothecary_stone_mortar_pestle_stand: 'tool_alchemy_mortar_pestle',
  herbal_bamboo_winnowing_drying_trays: 'ing_moonpetal_healing_herb',
  tavern_daily_hot_soup_chalkboard_sign: 'furn_for_rent_wooden_sign',
  spiral_coiled_hemp_hawser_bollard: 'tool_grappling_hook_rope',
  rusted_barnacle_heavy_iron_anchor: 'ship_iron_anchor',
  stacked_bamboo_crab_trap_pots: 'ing_heavy_armor_golden_crab',
  iced_silver_fish_wooden_crate: 'ing_silver_scale_bass',
  captain_brass_divider_sea_chart_table: 'prop_pulley_drafting_workbench',
  stormproof_mast_bronze_ship_bell: 'relic_silver_ward_bell',
  cushioned_wicker_pet_dog_bed: 'furn_cozy_wooden_bed',
  two_tier_cat_tree_and_ceramic_twin_bowls: 'prop_two_tier_log_cat_climb_tower',
  fireplace_brass_split_firewood_holder: 'furn_stone_hearth_fireplace',
  dried_herb_bouquet_kitchen_ceiling_beam: 'ing_moonpetal_healing_herb',
  handwoven_geometric_wool_warm_rug: 'prop_crimson_brocade_floor_rug',
  heirloom_oak_curved_rocking_chair: 'furn_dining_table_chair',
  bedside_warm_glow_brass_candlestick: 'prop_wrought_iron_wall_chandelier'
});

/* Exact Chinese Display-Name Lookup so callers passing generic iconKey ('icon_crown' / 'icon_pack')
 * alongside `{ name: item.name }` still resolve to the exact bespoke 3D micro-voxel model! */
const EXACT_NAME_ZH_TO_VOXEL_ID = Object.freeze({
  护手细刺剑: 'wpn_rapier',
  水手新月弯刀: 'wpn_scimitar',
  重装长柄战戟: 'wpn_halberd',
  铁刺链枷: 'wpn_flail',
  双刃伐木战斧: 'wpn_battleaxe',
  破甲鹤嘴锤: 'wpn_warhammer',
  猎人分叉野猪矛: 'wpn_spear',
  短柄投掷手斧: 'wpn_handaxe',
  橡木齐眉棍: 'wpn_quarterstaff',
  水手登船短剑: 'wpn_dagger_twin',
  轻便单手手弩: 'wpn_hand_crossbow',
  牧羊人皮革投石索: 'tool_grappling_hook_rope',
  加固紫衫复合猎弓: 'wpn_longbow',
  包铁圆木盾: 'arm_wooden_buckler',
  重步兵塔盾: 'arm_tower_kite_shield',
  防风提灯副手: 'tool_storm_oil_lantern',
  探险火把副手: 'tool_torch_lit',
  老渔夫精竹钓竿: 'tool_bamboo_fishing_rod',

  精铁矿镐: 'tool_iron_pickaxe',
  双人伐木锯: 'tool_two_man_felling_saw',
  割草弯镰: 'tool_curved_harvest_sickle',
  细纱捕虫网: 'tool_bug_catching_net',
  猎人弹簧捕兽夹: 'tool_blacksmith_tongs_hammer',
  飞爪麻绳卷: 'tool_grappling_hook_rope',
  双层青石磨刀石: 'tool_whetstone_block',
  防锈剑油: 'alch_antirust_honing_oil',
  木工修屋工具箱: 'tool_blacksmith_tongs_hammer',
  黄铜单筒望远镜: 'tool_brass_spyglass',
  航海黄铜六分仪: 'tool_nautical_sextant',
  磁针罗盘: 'tool_brass_compass',
  船工沥青修补锤包: 'mat_pine_resin_black_pitch_pail',
  防败血腌柠檬干桶: 'furn_oak_ale_barrel',
  淡水橡木小桶: 'furn_oak_ale_barrel',
  粗麻补帆布: 'item_linen_bandage_roll',
  亚麻止血绷带: 'item_linen_bandage_roll',
  百草跌打膏: 'tool_alchemy_mortar_pestle',
  竹炭解毒散: 'item_potion_emerald_green',
  艾草驱虫香囊: 'ing_wormwood_incense_bundle',
  防雨油布露营帐篷卷: 'tool_camping_tent',
  燧石火镰匣: 'tool_torch_lit',
  空玻璃药瓶: 'glass_clear_apothecary_vials',
  风干牛肉宠物诱饵干: 'item_pet_taming_jerky',
  三文鱼猫零食: 'food_salmon_sashimi_platter',
  精编竹鱼篓: 'ing_wicker_egg_basket',
  樟木防潮储物匣: 'furn_ironbound_treasure_chest',
  店招红绸幌子布: 'hud_party_banner',
  封蜡空白契约纸: 'item_wax_sealed_scroll',
  黄铜算盘: 'tool_brass_merchant_abacus',

  田园猎犬: 'pet_hound_dog',
  虎斑家猫: 'pet_tabby_cat',
  林间赤狐: 'pet_crimson_fox',
  巡林猎隼: 'pet_hunting_falcon',
  灰林猫头鹰: 'pet_hunting_falcon',
  青苔小岩龟: 'pet_moss_rock_turtle',
  灰耳雪貂: 'pet_river_otter',
  海港水獭: 'pet_river_otter',
  小走路菇: 'ing_walking_mushroom',

  近岸双桨木舢板: 'ship_river_rowboat',
  单桅三角帆轻快商船: 'ship_lateen_sloop',
  双桅武装卡拉维尔远洋帆船: 'ship_brigantine_galleon',
  铜砧矮人铁甲明轮蒸汽船: 'ship_steam_paddlewheeler',
  远洋蓝鳍金枪鱼: 'mat_pelagic_bluefin_tuna',
  银吻长剑鱼: 'mat_pelagic_silver_swordfish',
  深海巨型章鱼: 'ing_kraken_tentacle_cut',

  橡木算盘收银柜台: 'furn_oak_shop_counter',
  临河酒保橡木长吧台: 'furn_oak_shop_counter',
  铁箍账房钱箱核账桌: 'furn_oak_shop_counter',
  百子柜抓药称量台: 'furn_stocked_wooden_shelf',
  船坞货运签押高柜: 'furn_oak_shop_counter',
  三层松木百货货架: 'furn_stocked_wooden_shelf',
  百兵橡木立式挂架: 'furn_hundred_arms_weapon_rack',
  药剂琉璃多格陈列柜: 'furn_stocked_wooden_shelf',
  碎冰鲜鱼杉木冰槽: 'ing_silver_scale_bass',
  斜倾柳编农产果蔬摊架: 'furn_stocked_wooden_shelf',
  温玉保温熟食展示台: 'furn_cooking_iron_hearth',
  铁匠双风箱红炉铁砧台: 'furn_blacksmith_iron_anvil',
  炼金紫铜曲颈蒸馏台: 'alch_swan_neck_alembic_retort',
  铸铁双灶三脚猛火灶台: 'furn_cooking_iron_hearth',
  矮人橡木麦酒发酵大桶架: 'furn_oak_ale_barrel',
  青石磨盘揉面案板台: 'ing_flour_linen_sack',
  暗河菌菇烘烤去毒炭架: 'furn_drying_meat_fish_rack',
  四柱雕花天鹅绒软床: 'furn_cozy_wooden_bed',
  行军厚毡单人木床: 'furn_cozy_wooden_bed',
  双开门香柏木大衣柜: 'furn_bookshelf_library',
  铆钉铁箍储物大箱: 'furn_ironbound_treasure_chest',
  胡桃木藏书卷轴高架: 'furn_bookshelf_library',
  橡木四方食客餐桌: 'furn_dining_table_chair',
  车马行松木长宴桌: 'furn_dining_table_chair',
  厚板榫卯长条木凳: 'furn_dining_table_chair',
  雕花靠背橡木单椅: 'furn_dining_table_chair',
  酒桶立式品酒圆几: 'furn_oak_ale_barrel',
  锻铁琥珀暖光壁灯: 'prop_wrought_iron_wall_chandelier',
  八烛车轮铁艺吊灯: 'prop_wrought_iron_wall_chandelier',
  招财鎏金铺面门灯: 'tool_storm_oil_lantern',
  黄铜星盘台式油灯: 'tool_storm_oil_lantern',
  暗河荧光晶蕈落地灯: 'ing_walking_mushroom',
  绯金几何织锦大地毯: 'prop_crimson_brocade_floor_rug',
  透雕松鹤四折木屏风: 'prop_carved_cedar_folding_screen',
  红陶盆栽翠蕨常青树: 'prop_terracotta_fern_bonsai_pot',
  墙挂长湾南洋羊皮海图: 'hud_world_map_scroll',
  墙挂长湾海岸南洋羊皮海图: 'hud_world_map_scroll',
  墙挂四国南洋羊皮海图: 'hud_world_map_scroll',
  壁挂迷宫炎龙角猎奇勋牌: 'prop_mounted_dragon_horn_trophy',
  青砖暖炉壁炉架: 'furn_stone_hearth_fireplace',
  剑麻猫抓柱与绒布猫窝: 'prop_two_tier_log_cat_climb_tower',
  猎犬格纹软垫与双铜食盆: 'pet_hound_dog',
  家养净水史莱姆青瓷露盆: 'ing_slime_jelly_core',
  信使雪鸮栖木铜铃架: 'pet_hunting_falcon',
  三年海风云杉音板木纹板: 'pelagic_spruce_soundboard_plank',
  藤壶包裹的沉船古遗物匣: 'pelagic_barnacle_shipwreck_coffer',
  灰琥珀龙涎香木桶: 'pelagic_ambergris_oak_cask',
  蜂窝多孔火山浮石: 'pelagic_volcanic_pumice_block',
  星辉银弦线轴: 'pelagic_astral_silver_string_spool',
  鲸骨琴码坯: 'pelagic_whalebone_bridge_blank',
  白蜡修船原木: 'mat_white_ash_ship_timber_log',
  松脂黑沥青提桶: 'mat_pine_resin_black_pitch_pail',
  风干橡木板材捆: 'mat_seasoned_oak_plank_bundle',
  切角花岗条石托盘: 'mat_chamfered_granite_ashlar_pallet',
  青灰窑烧屋瓦摞: 'mat_kiln_blue_grey_roof_tile_stack',
  亚麻长绒束: 'mat_retted_flax_tow_bundle',
  鞣制鹿皮与牦牛皮卷: 'mat_tanned_deerskin_yak_hide_roll',
  鎏金拍卖小木槌: 'prop_gilded_auction_gavel_block',
  王城牢狱铁钥匙串: 'prop_royal_prison_iron_keyring',
  通缉悬赏令卷轴: 'prop_wanted_bounty_poster_scroll',
  立裁礼服小木人模特: 'prop_tailor_dress_mannequin_stand',
  锦绣立裁试衣木人台: 'prop_tailor_dress_mannequin_stand',
  青石草木染布大染缸: 'prop_stone_indigo_dye_vat',
  五彩鲜花阶梯木花桶架: 'prop_three_tier_cedar_flower_buckets',
  三层鲜花杉木桶: 'prop_three_tier_cedar_flower_buckets',
  玄关橡木铜钩衣帽架: 'prop_oak_hall_coat_hat_rack',
  酒肆角落驻唱琴师木台: 'inst_oak_lute',
  自购青石鼓风炼矿高炉: 'prop_blast_bellows_smelting_furnace',
  双层原木猫爬架: 'prop_two_tier_log_cat_climb_tower',
  粗陶咸菜坛: 'prop_coarse_stoneware_pickle_jar',
  补丁粗木矮桌: 'prop_patched_rough_wood_low_table',
  缺角补丁粗木矮桌: 'prop_patched_rough_wood_low_table',
  折叠工坊秘籍画册: 'prop_folding_artisan_codex_album'
});

const CATEGORY_TO_VOXEL_ID = Object.freeze({
  food: 'food_scorpion_mushroom_hotpot',
  dish: 'food_roast_red_dragon_steak',
  cooking: 'furn_cooking_iron_hearth',
  culinary: 'food_hundred_monster_royal_feast',
  ingredient: 'ing_walking_mushroom',
  fish: 'ing_emerald_rainbow_trout',
  fishing: 'tool_bamboo_fishing_rod',
  bait: 'tool_fishing_bobber',
  crop: 'ing_golden_wheat_sheaf',
  livestock: 'pet_dairy_cow',
  homestead: 'furn_homestead_red_barn',
  weapon: 'wpn_longsword',
  mainhand: 'wpn_longsword',
  offhand: 'arm_heraldic_iron_round_shield',
  armor: 'arm_plate_cuirass',
  shield: 'arm_tower_kite_shield',
  helmet: 'arm_knight_greathelm',
  boots: 'arm_iron_greaves_boots',
  gloves: 'arm_gauntlet_gloves',
  ring: 'arm_signet_ruby_ring',
  amulet: 'arm_amulet_sun_medallion',
  cloak: 'arm_travel_cloak_brooch',
  tool: 'tool_iron_pickaxe',
  practical_tool: 'tool_iron_pickaxe',
  potion: 'item_potion_ruby_red',
  alchemy: 'tool_alchemy_mortar_pestle',
  consumable: 'item_potion_ruby_red',
  scroll: 'item_wax_sealed_scroll',
  relic: 'arm_true_eye_gold_monocle',
  trade: 'tool_merchant_balance_scales',
  commodity: 'furn_wooden_crate_cargo',
  trade_commodity: 'furn_wooden_crate_cargo',
  maritime: 'ship_brigantine_galleon',
  ship: 'ship_brigantine_galleon',
  vessel: 'ship_lateen_sloop',
  cargo: 'ship_cargo_bale_net',
  pet: 'pet_hound_dog',
  pet_companion: 'pet_tabby_cat',
  mount: 'pet_royal_griffon',
  furnishing: 'furn_oak_shop_counter',
  counter_bar: 'furn_oak_shop_counter',
  display_rack: 'furn_stocked_wooden_shelf',
  artisan_station: 'furn_blacksmith_iron_anvil',
  bed_storage: 'furn_cozy_wooden_bed',
  table_seating: 'furn_dining_table_chair',
  warm_lighting: 'tool_storm_oil_lantern',
  carpet_decor: 'furn_stone_hearth_fireplace',
  premises: 'furn_for_rent_wooden_sign',
  lease: 'furn_for_rent_wooden_sign',
  guild: 'item_guild_plaque_s',
  guild_rank: 'item_guild_plaque_s',
  labyrinth: 'hud_labyrinth_stone_gate',
  spell: 'hud_spell_arcane_burst',
  combat: 'hud_attack_crossed_swords',
  feat: 'arm_amulet_sun_medallion',
  achievement: 'hud_crown_sovereign',
  faction: 'hud_party_banner',
  class: 'wpn_longsword',
  subclass: 'wpn_rapier',
  race: 'hud_party_banner',
  subrace: 'tool_brass_compass',
  weather: 'hud_seasons_sun_wheel',
  season: 'hud_seasons_sun_wheel',
  chronicle: 'hud_chronicle_codex',
  book: 'hud_chronicle_codex',
  save: 'hud_save_wax_tablet',
  settings: 'hud_gear_settings',
  tableware: 'vessel_blue_white_soup_bowl',
  tableware_vessel: 'vessel_blue_white_soup_bowl',
  drinkware: 'vessel_chased_silver_wine_goblet',
  beverage: 'drink_golden_wheat_witbier_tankard',
  ales_and_beers: 'drink_stout_dark_oak_tankard',
  fruit_and_grape_wines: 'drink_cabernet_red_silver_goblet',
  spirits_and_mead: 'drink_amber_mead_horn_goblet',
  teas_and_non_alcoholic: 'drink_alpine_green_tea_zisha_set',
  fashion: 'fash_upper_royal_velvet_tailcoat',
  headwear_hat: 'fash_hat_plumed_cavalier',
  face_accessory: 'fash_face_noble_gold_monocle',
  upper_outfit: 'fash_upper_royal_velvet_tailcoat',
  lower_outfit: 'fash_lower_royal_riding_breeches',
  footwear_shoes: 'fash_shoe_cavalier_cuffed_boots',
  cloak_backpiece: 'fash_cloak_swallowtail_heraldic_cape',
  waist_ornament: 'fash_waist_embroidered_herb_sachet',
  dye: 'dye_madder_crimson',
  garment_dye: 'dye_madder_crimson',
  bouquet: 'florist_crimson_rose_bouquet',
  florist: 'civic_florist_garden_flower_cart',
  instrument: 'inst_oak_lute',
  musical_instrument: 'inst_oak_lute',
  song: 'score_tavern_folk_scroll',
  music_score: 'score_tavern_folk_scroll',
  ore: 'ore_gold_quartz',
  mineral_vein: 'ore_cuprite_copper',
  metallurgy: 'ingot_folded_fine_steel',
  ingot: 'ingot_fine_gold',
  blade_oil: 'alch_silver_exorcism_blade_oil',
  tactical_alchemy: 'alch_pine_resin_fire_flask',
  critter: 'drop_firefly_dew_vial',
  critter_drop: 'drop_golden_sea_urchin_roe',
  civic_building: 'civic_auction_golden_gavel',
  auction: 'civic_auction_golden_gavel',
  prison: 'civic_royal_prison_iron_gate',
  coaching_post: 'civic_coaching_post_stables',
  monster_core: 'item_hexagram_mana_core',
  spatial_storage: 'item_dimensional_bag',
  unidentified_relic: 'pelagic_barnacle_shipwreck_coffer',
  maritime_specialty_cargo: 'pelagic_ambergris_oak_cask',
  civic_ware_materials: 'mat_seasoned_oak_plank_bundle',
  civic_ware_auction: 'prop_gilded_auction_gavel_block',
  civic_ware_prison: 'prop_royal_prison_iron_keyring',
  civic_ware_florist: 'prop_three_tier_cedar_flower_buckets',
  civic_ware_boutique: 'prop_tailor_dress_mannequin_stand',
  civic_ware_luthier: 'inst_oak_lute',
  civic_ware_banquet: 'dish_three_tier_silver_afternoon_tea',
  civic_ware_carpentry: 'furn_oak_shop_counter',
  civic_ware_pets: 'prop_two_tier_log_cat_climb_tower',
  civic_ware_post: 'prop_stagecoach_express_ticket',
  fauna_leatherworking: 'mat_tanned_deerskin_yak_hide_roll',
  fauna_fletching: 'mat_iridescent_bird_pinion',
  fauna_crafting_bone: 'mat_curved_horn_antler_tusk',
  fauna_crafting_wood: 'mat_seasoned_oak_plank_bundle',
  fauna_engineering_and_smithing: 'ingot_folded_fine_steel',
  fauna_alchemy: 'drop_marsh_toad_antidote_dew',
  fauna_alchemy_rare: 'alch_antidote_miasma_draught',
  fauna_alchemy_and_enchanting: 'item_hexagram_mana_core',
  cross_recipe_material: 'ing_spice_salt_cellar'
});

const MASTER_EXACT_KEY_MAP = Object.freeze({
  ...ISEKAI_44_TO_VOXEL_ID,
  ...Object.fromEntries(
    Object.entries(ISEKAI_POLYCHROME_ICON_ALIASES).map(([alias, canonical]) => [
      alias,
      ISEKAI_44_TO_VOXEL_ID[canonical] || 'hud_crown_sovereign'
    ])
  ),
  ...ABILITY_AND_SPELL_TO_VOXEL_ID,
  ...UI_AND_SYSTEM_KEY_TO_VOXEL_ID,
  ...V19_DOMAIN_ITEM_TO_VOXEL_ID
});

const GENERIC_PLACEHOLDER_KEYS = new Set([
  'icon_crown',
  'icon_pack',
  'icon_sword',
  'icon_anvil',
  'icon_bow',
  'icon_shield',
  'icon_d20',
  'icon_potion',
  'icon_fireball',
  'icon_scroll',
  'icon_heal',
  'icon_eye',
  'icon_frost',
  'icon_eldritch',
  'icon_misty',
  'icon_coin',
  'icon_medal',
  'icon_dish_stew',
  'pack',
  'bag',
  'sword',
  'shield',
  'potion',
  'scroll',
  'crown',
  'item'
]);

function normalizeDisplayNameZh(rawName) {
  return resolveTerm(String(rawName || ''))
    .trim()
    .replace(/^[《【「\[（(]+|[》】」\])）]+$/g, '')
    .trim();
}

function lookupDirectKey(rawKey) {
  if (!rawKey) return null;
  const k = String(rawKey).trim().toLowerCase();
  if (!k) return null;
  if (CHROME_KEY_TO_CUSTOM_VOXEL[k]) return CHROME_KEY_TO_CUSTOM_VOXEL[k];
  if (VOXEL_ICON_CATALOG[k]) return k;
  if (MASTER_EXACT_KEY_MAP[k]) return MASTER_EXACT_KEY_MAP[k];
  const stripped = k.replace(/^(?:itm_|item_|eq_|wpn_|arm_|icon_|concentrated_)/, '');
  if (stripped && stripped !== k) {
    if (VOXEL_ICON_CATALOG[stripped]) return stripped;
    if (MASTER_EXACT_KEY_MAP[stripped]) return MASTER_EXACT_KEY_MAP[stripped];
  }
  if (k.startsWith('seed_') || k.startsWith('spore_') || k.startsWith('sapling_')) {
    const asCrop = 'crop_' + k.replace(/^(?:seed_|spore_|sapling_)/, '');
    if (VOXEL_ICON_CATALOG[asCrop]) return asCrop;
    if (MASTER_EXACT_KEY_MAP[asCrop]) return MASTER_EXACT_KEY_MAP[asCrop];
  }
  return null;
}

function matchGuildRankPlaque(text) {
  const rk = String(text || '').trim().toUpperCase();
  if (!rk) return 'item_guild_plaque_f';
  if (rk.includes('SSS')) return 'item_guild_plaque_sss';
  if (rk.includes('SS')) return 'item_guild_plaque_ss';
  if (rk.startsWith('S') || rk.includes('RANK_S')) return 'item_guild_plaque_s';
  if (rk.startsWith('A') || rk.includes('RANK_A')) return 'item_guild_plaque_a';
  if (rk.startsWith('B') || rk.includes('RANK_B')) return 'item_guild_plaque_b';
  if (rk.startsWith('C') || rk.includes('RANK_C')) return 'item_guild_plaque_c';
  if (rk.startsWith('D') || rk.includes('RANK_D')) return 'item_guild_plaque_d';
  if (rk.startsWith('E') || rk.includes('RANK_E')) return 'item_guild_plaque_e';
  return 'item_guild_plaque_f';
}

/**
 * Deterministic V19 Semantic Router:
 * Prioritizes specific entity IDs and Chinese display names over generic placeholder `obj.icon`
 * values (such as 'icon_crown' or 'icon_pack'), guaranteeing bespoke 3D micro-voxel icons.
 */
export function resolvePolychromeVoxelIconId(iconKeyOrObj = 'icon_crown', context = {}) {
  const isObj = iconKeyOrObj !== null && typeof iconKeyOrObj === 'object';
  const rawRef = isObj && iconKeyOrObj.rawSourceRef && typeof iconKeyOrObj.rawSourceRef === 'object'
    ? iconKeyOrObj.rawSourceRef
    : null;
  const cat = String(
    (isObj ? iconKeyOrObj.category || iconKeyOrObj.domainCategory || rawRef?.category : '') ||
      context?.category ||
      context?.domainCategory ||
      ''
  )
    .trim()
    .toLowerCase();

  if (cat === 'guild_rank') {
    return matchGuildRankPlaque(
      (isObj ? iconKeyOrObj.id || iconKeyOrObj.rank : '') || context?.id || context?.name || iconKeyOrObj
    );
  }

  // 1. Check specific entity/item/dish/recipe/species/furnishing IDs FIRST
  const candidateIds = [
    isObj ? iconKeyOrObj.voxelIconId : null,
    rawRef ? rawRef.voxelIconId : null,
    isObj ? iconKeyOrObj.id : null,
    rawRef ? rawRef.id : null,
    rawRef ? rawRef.garmentId : null,
    rawRef ? rawRef.dyeId : null,
    rawRef ? rawRef.instrumentId : null,
    rawRef ? rawRef.dishId : null,
    rawRef ? rawRef.recipeId : null,
    isObj ? iconKeyOrObj.itemId : null,
    isObj ? iconKeyOrObj.garmentId : null,
    isObj ? iconKeyOrObj.dyeId : null,
    isObj ? iconKeyOrObj.instrumentId : null,
    isObj ? iconKeyOrObj.songId : null,
    isObj ? iconKeyOrObj.primaryOreId : null,
    isObj ? iconKeyOrObj.oreId : null,
    isObj ? iconKeyOrObj.veinId : null,
    isObj ? iconKeyOrObj.dropId : null,
    isObj ? iconKeyOrObj.buildingId : null,
    isObj ? iconKeyOrObj.facilityId : null,
    isObj ? iconKeyOrObj.dishId : null,
    isObj ? iconKeyOrObj.recipeId : null,
    isObj ? iconKeyOrObj.blueprintId : null,
    isObj ? iconKeyOrObj.speciesId : null,
    isObj ? iconKeyOrObj.furnishingId : null,
    isObj ? iconKeyOrObj.cropId : null,
    isObj ? iconKeyOrObj.fishId : null,
    isObj ? iconKeyOrObj.abilityId : null,
    isObj ? iconKeyOrObj.spellId : null,
    context?.voxelIconId,
    context?.id,
    context?.itemId,
    context?.garmentId,
    context?.dyeId,
    context?.instrumentId,
    context?.dishId,
    context?.recipeId
  ];

  for (const cid of candidateIds) {
    const hit = lookupDirectKey(cid);
    if (hit) return hit;
  }

  // 2. Check exact Chinese display name BEFORE generic placeholder icon keys
  const candidateNames = [
    isObj ? iconKeyOrObj.nameZh : null,
    isObj ? iconKeyOrObj.name : null,
    isObj ? iconKeyOrObj.titleZh : null,
    isObj ? iconKeyOrObj.shortNameZh : null,
    context?.nameZh,
    context?.name,
    context?.title,
    !isObj ? iconKeyOrObj : null
  ];

  for (const nm of candidateNames) {
    const cleanZh = normalizeDisplayNameZh(nm);
    if (cleanZh && EXACT_NAME_ZH_TO_VOXEL_ID[cleanZh]) {
      return EXACT_NAME_ZH_TO_VOXEL_ID[cleanZh];
    }
  }

  // 3. Check primary iconKey if it is NOT a generic placeholder (or if no rich name/id context exists)
  const rawIconKey = String(
    (isObj ? iconKeyOrObj.icon || iconKeyOrObj.iconKey || iconKeyOrObj.oilIconKey : iconKeyOrObj) || ''
  )
    .trim()
    .toLowerCase();

  const hasRichEntityHint = Boolean(
    candidateIds.some(Boolean) ||
      [
        isObj ? iconKeyOrObj.nameZh || iconKeyOrObj.name || iconKeyOrObj.titleZh : null,
        context?.nameZh,
        context?.name
      ].some(Boolean)
  );

  const isLegacyFashionPlaceholder = Boolean(
    isObj &&
      iconKeyOrObj.slot &&
      rawIconKey.startsWith('arm_') &&
      /^(?:headwear_hat|face_accessory|upper_outfit|lower_outfit|footwear_shoes|cloak_backpiece|waist_ornament)$/.test(
        String(iconKeyOrObj.slot)
      )
  );
  if (rawIconKey && !isLegacyFashionPlaceholder && (!GENERIC_PLACEHOLDER_KEYS.has(rawIconKey) || !hasRichEntityHint)) {
    const directHit = lookupDirectKey(rawIconKey);
    if (directHit) return directHit;
  }

  // 4. Delegate rich item/dish/weapon/tool/pet/ship/furnishing semantics to VoxelIsometricIconRenderer
  if (hasRichEntityHint || (rawIconKey && !GENERIC_PLACEHOLDER_KEYS.has(rawIconKey))) {
    const semanticPayload = {
      id:
        (isObj &&
          (iconKeyOrObj.id ||
            iconKeyOrObj.itemId ||
            iconKeyOrObj.garmentId ||
            iconKeyOrObj.dyeId ||
            iconKeyOrObj.instrumentId ||
            iconKeyOrObj.oreId ||
            iconKeyOrObj.recipeId ||
            iconKeyOrObj.dishId)) ||
        context?.id ||
        context?.itemId ||
        (!GENERIC_PLACEHOLDER_KEYS.has(rawIconKey) ? rawIconKey : ''),
      nameZh:
        normalizeDisplayNameZh(
          (isObj && (iconKeyOrObj.nameZh || iconKeyOrObj.name || iconKeyOrObj.titleZh)) ||
            context?.nameZh ||
            context?.name ||
            ''
        ),
      domainCategory: isObj ? iconKeyOrObj.domainCategory || '' : context?.domainCategory || '',
      primarySubsystem: isObj ? iconKeyOrObj.primarySubsystem || '' : context?.primarySubsystem || '',
      subCategory: (isObj ? iconKeyOrObj.subCategory || rawRef?.subCategory : '') || context?.subCategory || '',
      slot: (isObj ? iconKeyOrObj.slot || rawRef?.slot : '') || context?.slot || '',
      vesselId:
        (isObj
          ? iconKeyOrObj.vesselId || iconKeyOrObj.defaultVesselId || rawRef?.vesselId || rawRef?.defaultVesselId
          : '') ||
        context?.vesselId ||
        '',
      category: cat || (isObj ? iconKeyOrObj.slot || rawRef?.slot || iconKeyOrObj.type || '' : context?.slot || ''),
      rawSourceRef: rawRef
    };
    const resolvedVoxelId = resolveItemOrDishToVoxelIconId(semanticPayload);
    const idLow = String(semanticPayload.id || '').toLowerCase();
    if (
      resolvedVoxelId &&
      VOXEL_ICON_CATALOG[resolvedVoxelId] &&
      (resolvedVoxelId !== 'item_dimensional_bag' ||
        idLow.includes('bag') ||
        idLow.includes('pouch') ||
        idLow.includes('spatial') ||
        idLow.includes('storage') ||
        semanticPayload.nameZh.includes('袋') ||
        semanticPayload.nameZh.includes('包') ||
        semanticPayload.nameZh.includes('囊'))
    ) {
      return resolvedVoxelId;
    }
  }

  // 5. Fallback to direct iconKey, category default, or sovereign crown
  const fallbackDirect = lookupDirectKey(rawIconKey);
  if (fallbackDirect) return fallbackDirect;
  if (cat && CATEGORY_TO_VOXEL_ID[cat]) return CATEGORY_TO_VOXEL_ID[cat];
  const slotKey = String((isObj ? iconKeyOrObj.slot : '') || context?.slot || '').trim().toLowerCase();
  if (slotKey && CATEGORY_TO_VOXEL_ID[slotKey]) return CATEGORY_TO_VOXEL_ID[slotKey];
  return 'hud_crown_sovereign';
}

/**
 * Returns the 64x64 (or requested resolution) 3D isometric voxel PNG DataURL (`data:image/png;base64,...`).
 */

/* ============================================================================
 * 4. TRACK 1 HERALDIC SVG GLYPH SEMANTIC BRIDGE (ZERO FILTER / ZERO BITMAP)
 * ============================================================================ */

const EXPLICIT_LEGACY_TO_GLYPH_ID = Object.freeze({
  // Chrome & Navigation
  chrome_voxel_close: 'ui.close',
  chrome_voxel_chevron_down: 'ui.chevron_down',
  chrome_voxel_rotate_l: 'ui.rotate_left',
  chrome_voxel_rotate_r: 'ui.rotate_right',
  chrome_voxel_recenter: 'ui.recenter',
  chrome_voxel_sound: 'sys.sound_on',
  chrome_voxel_mute: 'sys.sound_mute',
  chrome_voxel_link: 'sys.link_share',
  chrome_voxel_telemetry: 'sys.telemetry',
  chrome_voxel_arbitrage_up: 'economy.arbitrage_trend',
  chrome_voxel_arbitrage_low: 'economy.arbitrage_trend',

  // Six abilities, classes & polities
  str: 'ability.str',
  dex: 'ability.dex',
  con: 'ability.con',
  int: 'ability.int',
  wis: 'ability.wis',
  cha: 'ability.cha',
  class_fighter: 'class.fighter',
  class_wizard: 'class.wizard',
  class_ranger: 'class.ranger',
  class_cleric: 'class.cleric',
  class_rogue: 'class.rogue',
  class_warlock: 'class.warlock',
  class_paladin: 'class.paladin',
  class_barbarian: 'class.barbarian',
  class_bard: 'class.bard',
  class_druid: 'class.druid',
  class_monk: 'class.monk',
  class_sorcerer: 'class.sorcerer',
  class_artificer: 'class.artificer',
  kingdom_morningstar: 'polity.morningstar',
  kingdom_copperanvil: 'polity.copperanvil',
  kingdom_emerald_bough: 'polity.emerald_bough',
  kingdom_ironthorn: 'polity.ironthorn',
});

function inferGlyphIdFromSemanticToken(token, categoryHint = '') {
  const k = String(token || '').trim().toLowerCase();
  if (!k) return 'ability.cha';

  const direct = GLOBAL_GLYPH_REGISTRY.resolveGlyphId(k);
  if (direct) return direct;
  if (EXPLICIT_LEGACY_TO_GLYPH_ID[k]) return EXPLICIT_LEGACY_TO_GLYPH_ID[k];

  // Guild rank plaques F ~ SSS
  if (k.includes('plaque_sss') || k.endsWith('_sss')) return 'rank.guild_sss';
  if (k.includes('plaque_ss') || k.endsWith('_ss')) return 'rank.guild_ss';
  if (k.includes('plaque_s') || k.endsWith('rank_s')) return 'rank.guild_s';
  if (k.includes('plaque_a') || k.endsWith('rank_a')) return 'rank.guild_a';
  if (k.includes('plaque_b') || k.endsWith('rank_b')) return 'rank.guild_b';
  if (k.includes('plaque_c') || k.endsWith('rank_c')) return 'rank.guild_c';
  if (k.includes('plaque_d') || k.endsWith('rank_d')) return 'rank.guild_d';
  if (k.includes('plaque_e') || k.endsWith('rank_e')) return 'rank.guild_e';
  if (k.includes('plaque_f') || k.endsWith('rank_f')) return 'rank.guild_f';

  // Prefix & domain family routing across all 540+ voxel catalog IDs
  if (k.startsWith('wpn_')) {
    if (k.includes('bow') || k.includes('crossbow') || k.includes('quiver')) return 'combat.ranged_attack';
    if (k.includes('lute') || k.includes('harp') || k.includes('flute')) return 'craft.music';
    if (k.includes('staff') || k.includes('wand') || k.includes('grimoire')) return 'class.wizard';
    if (k.includes('dagger')) return 'class.rogue';
    if (k.includes('axe') || k.includes('maul')) return 'class.barbarian';
    if (k.includes('censer')) return 'class.cleric';
    return 'tab.weapons';
  }
  if (k.startsWith('arm_')) {
    if (k.includes('shield') || k.includes('buckler') || k.includes('aegis')) return 'combat.reaction';
    if (k.includes('boot') || k.includes('greave')) return 'combat.move';
    if (k.includes('hood') || k.includes('cloak')) return 'combat.hide';
    if (k.includes('monocle')) return 'ability.wis';
    if (k.includes('amulet') || k.includes('medallion')) return 'status.blessed';
    if (k.includes('ring')) return 'tab.keys_relics';
    if (k.includes('robe')) return 'tab.wardrobe';
    return 'tab.armor';
  }
  if (k.startsWith('fash_') || k.startsWith('dye_')) return 'tab.wardrobe';
  if (k.startsWith('food_') || k.startsWith('dish_') || k.startsWith('drink_') || k.startsWith('vessel_')) {
    return 'tab.culinary';
  }
  if (k.startsWith('ing_') || k.startsWith('crop_') || k.startsWith('florist_')) {
    if (k.includes('fish') || k.includes('trout') || k.includes('koi') || k.includes('bass') || k.includes('eel') || k.includes('prawn') || k.includes('crab') || k.includes('clam')) {
      return 'craft.fishing';
    }
    if (k.includes('wheat') || k.includes('pumpkin') || k.includes('potato') || k.includes('tomato') || k.includes('strawberry') || k.includes('grape') || k.includes('sunflower') || k.includes('flour')) {
      return 'craft.farming';
    }
    if (k.includes('herb') || k.includes('mandrake') || k.includes('incense') || k.includes('slime')) {
      return 'craft.alchemy';
    }
    return 'tab.materials';
  }
  if (k.startsWith('alch_') || k.includes('potion') || k.includes('elixir') || k.includes('alembic')) {
    return k.includes('potion') || k.includes('elixir') ? 'tab.consumables' : 'craft.alchemy';
  }
  if (k.startsWith('ore_') || k.startsWith('ingot_') || k.startsWith('mat_') || k.startsWith('drop_') || k.startsWith('pelagic_')) {
    if (k.includes('tuna') || k.includes('swordfish')) return 'craft.fishing';
    return 'tab.materials';
  }
  if (k.startsWith('inst_') || k.startsWith('score_')) return 'craft.music';
  if (k.startsWith('ship_')) {
    if (k.includes('helm') || k.includes('wheel')) return 'craft.ship_helm';
    if (k.includes('lighthouse')) return 'polity.free_harbor';
    return 'craft.seafaring';
  }
  if (k.startsWith('furn_') || k.startsWith('prop_') || k.startsWith('civic_')) {
    if (k.includes('anvil') || k.includes('furnace') || k.includes('smelt')) return 'craft.smithing';
    if (k.includes('hearth') || k.includes('oven') || k.includes('cooking')) return 'craft.cooking';
    if (k.includes('barn')) return 'craft.farming';
    if (k.includes('chest') || k.includes('coffer') || k.includes('coin')) return 'tab.valuables';
    if (k.includes('gavel') || k.includes('auction') || k.includes('crate') || k.includes('wagon')) return 'economy.trade_scales';
    if (k.includes('counter') || k.includes('rent') || k.includes('shop')) return 'craft.shopkeeping';
    if (k.includes('book') || k.includes('codex')) return 'ui.journal';
    if (k.includes('scroll') || k.includes('poster') || k.includes('ticket')) return 'ui.quest_scroll';
    if (k.includes('key')) return 'tab.keys_relics';
    return 'craft.carpentry';
  }
  if (k.startsWith('tool_')) {
    if (k.includes('fishing') || k.includes('bobber')) return 'craft.fishing';
    if (k.includes('compass') || k.includes('sextant') || k.includes('spyglass')) return 'ui.compass';
    if (k.includes('hourglass') || k.includes('pocketwatch')) return 'combat.turn_hourglass';
    if (k.includes('tent')) return 'combat.long_rest';
    if (k.includes('scale')) return 'economy.trade_scales';
    if (k.includes('lockpick')) return 'tab.keys_relics';
    if (k.includes('alchemy') || k.includes('mortar')) return 'craft.alchemy';
    if (k.includes('watering') || k.includes('sickle')) return 'craft.farming';
    if (k.includes('saw')) return 'craft.carpentry';
    return 'craft.smithing';
  }
  if (k.startsWith('pet_')) {
    return 'input.pad_north';
  }
  if (k.startsWith('item_')) {
    if (k.includes('scroll')) return 'ui.quest_scroll';
    if (k.includes('d20')) return 'dice.d20';
    if (k.includes('bag') || k.includes('pouch') && !k.includes('coin')) return 'ui.inventory';
    if (k.includes('coin')) return 'tab.valuables';
    if (k.includes('hexagram')) return 'combat.spell';
    return 'tab.consumables';
  }

  if (categoryHint) {
    const byCat = GLOBAL_GLYPH_REGISTRY.resolveGlyphId(categoryHint);
    if (byCat) return byCat;
  }

  return 'ability.cha';
}

/**
 * Resolves any historical PolychromeIconLibrary key, item/ability object, or canonical glyph ID
 * into an authoritative Track 1 GlyphRegistry ID.
 */
export function resolvePolychromeGlyphId(iconKeyOrObj = 'icon_crown', context = {}) {
  if (typeof iconKeyOrObj === 'string') {
    const trimmed = iconKeyOrObj.trim();
    const directGlyph = GLOBAL_GLYPH_REGISTRY.resolveGlyphId(trimmed);
    if (directGlyph) return directGlyph;
    if (EXPLICIT_LEGACY_TO_GLYPH_ID[trimmed.toLowerCase()]) {
      return EXPLICIT_LEGACY_TO_GLYPH_ID[trimmed.toLowerCase()];
    }
  } else if (iconKeyOrObj && typeof iconKeyOrObj === 'object') {
    if (iconKeyOrObj.glyphId && GLOBAL_GLYPH_REGISTRY.hasGlyph(iconKeyOrObj.glyphId)) {
      return GLOBAL_GLYPH_REGISTRY.resolveGlyphId(iconKeyOrObj.glyphId);
    }
    if (iconKeyOrObj.icon?.track === 'glyph' && GLOBAL_GLYPH_REGISTRY.hasGlyph(iconKeyOrObj.icon.glyphId)) {
      return GLOBAL_GLYPH_REGISTRY.resolveGlyphId(iconKeyOrObj.icon.glyphId);
    }
  }

  const catHint = String(
    (iconKeyOrObj && typeof iconKeyOrObj === 'object'
      ? iconKeyOrObj.category || iconKeyOrObj.domainCategory || iconKeyOrObj.slot
      : '') ||
      context?.category ||
      context?.domainCategory ||
      context?.slot ||
      ''
  )
    .trim()
    .toLowerCase();

  const voxelId = resolvePolychromeVoxelIconId(iconKeyOrObj, context);
  return inferGlyphIdFromSemanticToken(voxelId, catHint);
}

/**
 * Resolves a UI.d.ts IconRef ({ track: 'glyph', glyphId, viewBox, labelKey } or { track: 'atlas', assetId }).
 */
export function resolvePolychromeIconRef(iconKeyOrObj = 'icon_crown', context = {}) {
  if (context?.preferTrack === 'atlas') {
    const assetId = resolvePolychromeVoxelIconId(iconKeyOrObj, context);
    return {
      track: 'atlas',
      assetId,
    };
  }
  const glyphId = resolvePolychromeGlyphId(iconKeyOrObj, context);
  return (
    toGlyphIconRef(glyphId) || {
      track: 'glyph',
      glyphId: 'ability.cha',
      viewBox: 24,
      labelKey: 'glyph.ability.cha',
    }
  );
}

/**
 * Returns a pure-vector SVG DataURL (data:image/svg+xml;utf8,...) with zero runtime bitmap rasterization.
 */
export function getPolychromeIconDataUrl(iconKeyOrObj = 'icon_crown', sizePx = 64, context = {}) {
  const glyphId = resolvePolychromeGlyphId(iconKeyOrObj, context);
  return renderGlyphDataUrl(glyphId, {
    size: Math.max(16, Math.round(Number(sizePx) || 32)),
    color: context?.color || '#e5d3a1',
  });
}

/**
 * Legacy compatibility URI resolver returning a crisp pure-vector SVG DataURL.
 */
export function resolveBakedOilIconUri(iconKeyOrAction, context = {}) {
  return getPolychromeIconDataUrl(iconKeyOrAction, 32, context);
}

function unpackSizeAndOptions(sizeOrOpts, defaultSize, extraClassArg = '', optionsArg = {}) {
  if (sizeOrOpts !== null && typeof sizeOrOpts === 'object') {
    const px = Math.max(12, Math.round(Number(sizeOrOpts.size ?? sizeOrOpts.sizePx) || defaultSize));
    const cls = [sizeOrOpts.extraClass, sizeOrOpts.className, extraClassArg].filter(Boolean).join(' ').trim();
    return { px, extraClass: cls, opts: sizeOrOpts };
  }
  const px = Math.max(12, Math.round(Number(sizeOrOpts) || defaultSize));
  const cls = [extraClassArg, optionsArg?.extraClass, optionsArg?.className].filter(Boolean).join(' ').trim();
  return { px, extraClass: cls, opts: optionsArg || {} };
}

/**
 * Renders the hidden master SVG <symbol> sprite sheet for single-injection DOM reuse.
 * Eliminates all legacy <filter> / feGaussianBlur and <linearGradient> defs.
 */
export function renderPolychromeMasterDefsSvg() {
  return GLOBAL_GLYPH_SPRITE_SHEET.renderSpriteSheetSvg();
}

/**
 * Primary Track 1 SVG heraldic glyph renderer (<svg><use href="#cc-glyph-..."/></svg>).
 */
export function getPolychromeSvgIcon(iconKey = 'icon_crown', sizePx = 24, options = {}) {
  const { px, extraClass, opts } = unpackSizeAndOptions(sizePx, 24, '', options);
  const voxelId = resolvePolychromeVoxelIconId(iconKey, opts);
  const glyphId = resolvePolychromeGlyphId(iconKey, opts);
  const rawKey = typeof iconKey === 'string' ? iconKey : iconKey?.id || iconKey?.icon || glyphId;

  return renderGlyphSvg(glyphId, {
    size: px,
    className: ['polychrome-icon', 'crpg-polychrome-ui-icon', 'crpg-svg-icon', extraClass]
      .filter(Boolean)
      .join(' '),
    title: opts?.title || '',
    ariaLabel: opts?.ariaLabel || opts?.alt || '',
    inline: opts?.inline === true || opts?.useSprite === false,
    nonScalingStroke: opts?.nonScalingStroke === true,
    color: opts?.color,
    dataAttrs: {
      'icon-key': rawKey,
      'voxel-icon': voxelId,
    },
  });
}

export function renderPolychromeIcon(iconKey = 'icon_crown', sizePx = 24, extraClass = '', options = {}) {
  const { px, extraClass: mergedClass, opts } = unpackSizeAndOptions(sizePx, 24, extraClass, options);
  return getPolychromeSvgIcon(iconKey, px, { ...opts, extraClass: mergedClass });
}

export function getCategoryPolychromeIcon(categoryKey = 'item', sizePx = 24, extraClass = '') {
  const cat = String(categoryKey || '').trim().toLowerCase();
  const glyphId = resolvePolychromeGlyphId(cat, { category: cat });
  return getPolychromeSvgIcon(glyphId, sizePx, { category: cat, extraClass });
}

export function renderPolychromeUiIcon(iconKey = 'icon_crown', size = 22, context = {}) {
  return getPolychromeSvgIcon(iconKey, size, context || {});
}

export function renderIsekaiPolychromeIconSvg(iconId, size = 24, extraClass = '') {
  const { px, extraClass: cls, opts } = unpackSizeAndOptions(size, 24, extraClass, {});
  const voxelId = resolvePolychromeVoxelIconId(iconId, opts);
  const glyphId = resolvePolychromeGlyphId(iconId, opts);
  const safeId = typeof iconId === 'string' ? iconId : iconId?.id || glyphId;

  return renderGlyphSvg(glyphId, {
    size: px,
    className: [
      'polychrome-icon',
      'crpg-svg-icon',
      'crpg-polychrome-ui-icon',
      'crpg-isekai-polychrome-icon',
      cls,
    ]
      .filter(Boolean)
      .join(' '),
    inline: opts?.inline === true,
    dataAttrs: {
      'icon-id': safeId,
      'voxel-icon': voxelId,
    },
  });
}

export function renderAbilityMedallionSvg(abilityOrId, size = 32, options = {}) {
  const { px, extraClass: cls, opts } = unpackSizeAndOptions(size, 32, '', options);
  const voxelId = resolvePolychromeVoxelIconId(abilityOrId, opts);
  const glyphId = resolvePolychromeGlyphId(abilityOrId, opts);

  return renderGlyphSvg(glyphId, {
    size: px,
    className: [
      'polychrome-icon',
      'crpg-svg-icon',
      'crpg-ability-medallion',
      'crpg-baked-oil-medallion',
      cls,
    ]
      .filter(Boolean)
      .join(' '),
    inline: opts?.inline === true,
    dataAttrs: {
      'oil-key': voxelId,
      'voxel-icon': voxelId,
    },
  });
}

/* ============================================================================
 * 5. INTROSPECTION REGISTRIES (PURE VECTOR <use> & GLYPH DATA-URI GETTERS)
 * ============================================================================ */

const _isekaiVectorIconsCompat = {};
for (const iconId of Object.keys(ISEKAI_44_TO_VOXEL_ID)) {
  Object.defineProperty(_isekaiVectorIconsCompat, iconId, {
    enumerable: true,
    configurable: false,
    get() {
      const glyphId = resolvePolychromeGlyphId(iconId);
      const glyph = GLOBAL_GLYPH_REGISTRY.getGlyph(glyphId, { warnOnMissing: false });
      return `<use href="#${glyph ? glyph.spriteSymbolId : 'cc-glyph-ability-cha'}"/>`;
    },
  });
}
export const ISEKAI_POLYCHROME_VECTOR_ICONS = Object.freeze(_isekaiVectorIconsCompat);

const _abilityMedallionsTarget = {};
for (const [abilityKey, voxelId] of Object.entries(ABILITY_AND_SPELL_TO_VOXEL_ID)) {
  const glyphId = inferGlyphIdFromSemanticToken(abilityKey) || inferGlyphIdFromSemanticToken(voxelId);
  const entry = {
    oilKey: abilityKey,
    voxelId,
    glyphId,
    label: VOXEL_ICON_CATALOG[voxelId]?.nameZh || abilityKey,
    filter: null,
    mark: null,
  };
  Object.defineProperty(entry, 'uri', {
    enumerable: true,
    get() {
      return renderGlyphDataUrl(glyphId, { size: 32 });
    },
  });
  _abilityMedallionsTarget[abilityKey] = Object.freeze(entry);
}
export const ABILITY_MEDALLIONS = Object.freeze(_abilityMedallionsTarget);

const _uiPolychromeBadgesTarget = {};
const allBadgeSourceEntries = {
  ...UI_AND_SYSTEM_KEY_TO_VOXEL_ID,
  ...CHROME_KEY_TO_CUSTOM_VOXEL,
  ...ISEKAI_44_TO_VOXEL_ID,
  ...V19_DOMAIN_ITEM_TO_VOXEL_ID,
};
for (const badgeKey of Object.keys(allBadgeSourceEntries)) {
  Object.defineProperty(_uiPolychromeBadgesTarget, badgeKey, {
    enumerable: true,
    configurable: false,
    get() {
      const glyphId = resolvePolychromeGlyphId(badgeKey);
      const glyph = GLOBAL_GLYPH_REGISTRY.getGlyph(glyphId, { warnOnMissing: false });
      return `<use href="#${glyph ? glyph.spriteSymbolId : 'cc-glyph-ability-cha'}"/>`;
    },
  });
}
export const UI_POLYCHROME_BADGES = Object.freeze(_uiPolychromeBadgesTarget);

export const POLYCHROME_REGISTERED_ICON_KEYS = Object.freeze(
  Array.from(
    new Set([
      ...GLOBAL_GLYPH_REGISTRY.listGlyphIds(),
      ...VOXEL_ICON_IDS,
      ...Object.keys(CHROME_KEY_TO_CUSTOM_VOXEL),
      ...Object.keys(ISEKAI_44_TO_VOXEL_ID),
      ...Object.keys(ISEKAI_POLYCHROME_ICON_ALIASES),
      ...Object.keys(ABILITY_AND_SPELL_TO_VOXEL_ID),
      ...Object.keys(UI_AND_SYSTEM_KEY_TO_VOXEL_ID),
      ...Object.keys(V19_DOMAIN_ITEM_TO_VOXEL_ID),
    ])
  )
);

export { ABILITY_MEDALLIONS as ABILITY_VOXEL_MEDALLIONS };

export default {
  renderPolychromeMasterDefsSvg,
  resolveBakedOilIconUri,
  resolvePolychromeVoxelIconId,
  resolvePolychromeGlyphId,
  resolvePolychromeIconRef,
  getPolychromeIconDataUrl,
  getPolychromeSvgIcon,
  renderPolychromeIcon,
  getCategoryPolychromeIcon,
  renderAbilityMedallionSvg,
  renderPolychromeUiIcon,
  ABILITY_MEDALLIONS,
  UI_POLYCHROME_BADGES,
  POLYCHROME_REGISTERED_ICON_KEYS,
  ISEKAI_POLYCHROME_VECTOR_ICONS,
  ISEKAI_POLYCHROME_ICON_IDS,
  ISEKAI_POLYCHROME_ICON_ALIASES,
  renderIsekaiPolychromeIconSvg,
};
