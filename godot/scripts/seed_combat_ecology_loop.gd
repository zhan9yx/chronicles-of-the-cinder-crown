class_name SeedCombatEcologyLoop
extends Node3D

## V04-COMBAT-ECOLOGY: Live Wilds Combat, Emergent BOTW-Style Creature Ecology,
## Orthogonal Rank x Role + Commander Squad AI, Elemental Synergies, Loot-to-Workshop
## Auto-Feed, and 6-Gate Fail-Closed Naming Evolution Loop.
##
## Design guarantees:
## - Clean `attach_to_world(world_root, npc_ecology_runtime, rpg_progression, audio_director, hud)` API.
## - Strict clade & dignity gating: ZERO dragon/apex `tantrum` or herbivore absurd actions.
## - Orthogonal Rank (Fodder/Normal/Elite/Boss) x Role (Warrior/Tank/Mage/Ranger/Assassin/Healer)
##   + Commander overlay squad buffs, flanking vectors, and tactical orders.
## - Tactile 3-hit sword combos with swing arc hit detection, stagger, knockback,
##   hitstop, directional damage popups, and canonical loot drops (`monster_fang`,
##   `slime_core`, `iron_scrap`, `wild_herb`) auto-feeding [I] Inventory & [K] Workshop.
## - Elemental staff synergies: [3] Water Staff -> [4] Fire Staff triggers `water_quench_steam`
##   AoE blind + stagger; wet + frost -> `wet_frost_shatter_freeze`; wet + lightning ->
##   `wet_lightning_electro_chain`; coupled to SeedRpgProgressionV2 & SeedAudioDirector.
## - 6-gate fail-closed [E] Naming Evolution Ritual (`lizardfolk -> dragonkin_warden`,
##   `goblin -> hobgoblin_captain`, `wolf -> tempest_direwolf`) with stat/rank/scale/
##   emissive aura/title upgrades and bit-exact F5/F9 snapshot/restore (0 orphan leaks).
## - M3-08 dual-mode bridge to M3-07 `SeedCombatNode` (`RealTime` <-> `TacticalTurns`):
##   lossless clock switching with a pre/post vitals audit, tactical command staging with
##   AP / path / hit / damage / status / surface-synergy previews, turn queue, and enemy
##   intent telegraphs for all 8 archetypes. Falls back to a deterministic GDScript
##   backend when the GDExtension is not loaded.

signal ecology_state_changed(creature_id: String, clade: String, prev_state: String, next_state: String)
signal squad_command_issued(squad_id: String, commander_id: String, order: String, member_ids: Array)
signal combat_hit_resolved(report: Dictionary)
signal elemental_synergy_resolved(synergy_id: String, target_id: String, report: Dictionary)
signal loot_dropped(creature_id: String, items: Dictionary, gold: int, xp: int)
signal naming_ritual_resolved(result: Dictionary)
signal player_weapon_swapped(prev_weapon: Dictionary, next_weapon: Dictionary)
signal trophy_requested(death_id: String, species_id: String, position: Vector3)
signal weapon_projectile_impact(report: Dictionary)
signal spell_projectile_impact(report: Dictionary)
signal player_defense_resolved(report: Dictionary)
signal combat_clock_switched(from_clock: String, to_clock: String, report: Dictionary)
signal tactical_command_staged(preview: Dictionary)
signal enemy_intents_telegraphed(intents: Array)
signal companion_action_resolved(companion_id: String, report: Dictionary)

const Armory = preload("res://scripts/seed_armory.gd")
const WeaponCombat = preload("res://scripts/seed_weapon_combat.gd")
const Ammunition = preload("res://scripts/seed_ammunition.gd")

const SCHEMA_VERSION: int = 1
const POS_QUANT_MM: float = 1000.0
const HUNT_TARGET_ID: String = "hunt_contract_target"

const VALID_RANKS: Array[String] = ["Fodder", "Normal", "Elite", "Boss"]
const VALID_ROLES: Array[String] = ["Warrior", "Tank", "Mage", "Ranger", "Assassin", "Healer"]

const RANK_CONFIG: Dictionary = {
	"Fodder": {"rank_id": "fodder", "rank_zh": "喽啰", "hp_mul": 0.55, "atk_mul": 0.65, "def_mul": 0.60, "poise": 15.0, "xp": 18, "gold": 8},
	"Normal": {"rank_id": "normal", "rank_zh": "普通", "hp_mul": 1.00, "atk_mul": 1.00, "def_mul": 1.00, "poise": 30.0, "xp": 40, "gold": 20},
	"Elite": {"rank_id": "elite", "rank_zh": "精英", "hp_mul": 2.20, "atk_mul": 1.55, "def_mul": 1.45, "poise": 65.0, "xp": 120, "gold": 55},
	"Boss": {"rank_id": "boss", "rank_zh": "首领", "hp_mul": 5.50, "atk_mul": 2.30, "def_mul": 2.00, "poise": 120.0, "xp": 380, "gold": 140},
}

const ROLE_CONFIG: Dictionary = {
	"Warrior": {"role_id": "warrior", "role_zh": "战士", "hp_mul": 1.10, "atk_mul": 1.20, "def_mul": 1.05, "preferred_range_m": 2.4, "speed_mul": 1.05, "tactic": "frontline_press"},
	"Tank": {"role_id": "tank", "role_zh": "重盾", "hp_mul": 1.55, "atk_mul": 0.85, "def_mul": 1.50, "preferred_range_m": 2.2, "speed_mul": 0.88, "tactic": "shield_wall"},
	"Mage": {"role_id": "mage", "role_zh": "术士", "hp_mul": 0.80, "atk_mul": 1.40, "def_mul": 0.75, "preferred_range_m": 10.0, "speed_mul": 0.95, "tactic": "elemental_barrage"},
	"Ranger": {"role_id": "ranger", "role_zh": "游侠", "hp_mul": 0.90, "atk_mul": 1.25, "def_mul": 0.85, "preferred_range_m": 11.5, "speed_mul": 1.10, "tactic": "kite_volley"},
	"Assassin": {"role_id": "assassin", "role_zh": "刺客", "hp_mul": 0.85, "atk_mul": 1.45, "def_mul": 0.80, "preferred_range_m": 2.5, "speed_mul": 1.32, "tactic": "flank_backline"},
	"Healer": {"role_id": "healer", "role_zh": "祭司", "hp_mul": 0.95, "atk_mul": 0.75, "def_mul": 0.95, "preferred_range_m": 8.5, "speed_mul": 0.96, "tactic": "sustain_squad"},
}

const COMMANDER_AURA_RADIUS_M: float = 24.0
const COMMANDER_ATK_BONUS_PCT: int = 20
const COMMANDER_DEF_BONUS_PCT: int = 15
const COMMANDER_SPEED_BONUS_PCT: int = 18

const SWORD_COMBO_MULTIPLIERS: Array[float] = [1.0, 1.18, 1.42]
const SWORD_COMBO_REACH_M: Array[float] = [4.0, 4.1, 4.6]
const SWORD_COMBO_STUN_S: Array[float] = [0.42, 0.55, 0.95]
const SWORD_COMBO_KB: Array[float] = [4.4, 5.2, 6.8]
const SWORD_COMBO_WINDOW_MS: int = 1600

const WEAPON_CLASS_COMBAT_PROFILES: Dictionary = {
	"1h_sword": {"combat_set_id": "1h_sword", "damage_mult": 1.00, "reach_scale": 1.00, "stun_bonus_s": 0.00, "kb_mult": 1.00, "hitstop_base_s": 0.045, "hitstop_finisher_s": 0.065, "swing_sfx": "sword_swing", "hit_sfx": "hit_impact", "crit_sfx": "hit_crit", "is_ranged": false, "default_item_id": "sword", "label_zh": "单手长剑"},
	"sword_shield": {"combat_set_id": "sword_shield", "damage_mult": 0.94, "reach_scale": 0.96, "stun_bonus_s": 0.14, "kb_mult": 1.15, "hitstop_base_s": 0.048, "hitstop_finisher_s": 0.068, "swing_sfx": "sword_swing", "hit_sfx": "hit_impact", "crit_sfx": "hit_crit", "is_ranged": false, "default_item_id": "sword", "label_zh": "剑盾战技"},
	"2h_greatsword": {"combat_set_id": "2h_greatsword", "damage_mult": 1.38, "reach_scale": 1.24, "stun_bonus_s": 0.22, "kb_mult": 1.38, "hitstop_base_s": 0.062, "hitstop_finisher_s": 0.090, "swing_sfx": "heavy_swing", "hit_sfx": "hit_crit", "crit_sfx": "hit_crit", "is_ranged": false, "default_item_id": "greatsword", "label_zh": "双手大剑"},
	"2h_hammer": {"combat_set_id": "2h_hammer", "damage_mult": 1.44, "reach_scale": 1.14, "stun_bonus_s": 0.42, "kb_mult": 1.52, "hitstop_base_s": 0.072, "hitstop_finisher_s": 0.105, "swing_sfx": "heavy_swing", "hit_sfx": "hit_crush", "crit_sfx": "hit_crit", "is_ranged": false, "default_item_id": "warhammer", "label_zh": "双手重锤"},
	"polearm_spear": {"combat_set_id": "polearm_spear", "damage_mult": 1.14, "reach_scale": 1.42, "stun_bonus_s": 0.12, "kb_mult": 1.18, "hitstop_base_s": 0.050, "hitstop_finisher_s": 0.075, "swing_sfx": "thrust_whoosh", "hit_sfx": "hit_pierce", "crit_sfx": "hit_crit", "is_ranged": false, "default_item_id": "spear", "label_zh": "长柄枪戟"},
	"1h_axe": {"combat_set_id": "1h_axe", "damage_mult": 1.16, "reach_scale": 0.98, "stun_bonus_s": 0.16, "kb_mult": 1.22, "hitstop_base_s": 0.052, "hitstop_finisher_s": 0.078, "swing_sfx": "heavy_swing", "hit_sfx": "hit_impact", "crit_sfx": "hit_crit", "is_ranged": false, "default_item_id": "axe", "label_zh": "单手战斧"},
	"dagger_dual": {"combat_set_id": "dagger_dual", "damage_mult": 0.88, "reach_scale": 0.86, "stun_bonus_s": 0.04, "kb_mult": 0.72, "hitstop_base_s": 0.032, "hitstop_finisher_s": 0.052, "swing_sfx": "dagger_slash", "hit_sfx": "hit_pierce", "crit_sfx": "hit_crit", "is_ranged": false, "default_item_id": "dagger", "label_zh": "双持短匕"},
	"bow_ranged": {"combat_set_id": "bow_ranged", "damage_mult": 1.08, "reach_scale": 3.40, "stun_bonus_s": 0.08, "kb_mult": 0.90, "hitstop_base_s": 0.036, "hitstop_finisher_s": 0.058, "swing_sfx": "bow_release", "hit_sfx": "arrow_thunk", "crit_sfx": "hit_crit", "is_ranged": true, "default_item_id": "bow", "label_zh": "长弓速射"},
	"magic_staff": {"combat_set_id": "magic_staff", "damage_mult": 1.10, "reach_scale": 2.60, "stun_bonus_s": 0.10, "kb_mult": 1.05, "hitstop_base_s": 0.042, "hitstop_finisher_s": 0.064, "swing_sfx": "spell_charge", "hit_sfx": "spell_burst", "crit_sfx": "hit_crit", "is_ranged": true, "default_item_id": "water_staff", "label_zh": "元素法杖"},
	"staff_melee": {"combat_set_id": "staff_melee", "damage_mult": 1.04, "reach_scale": 1.28, "stun_bonus_s": 0.18, "kb_mult": 1.24, "hitstop_base_s": 0.048, "hitstop_finisher_s": 0.070, "swing_sfx": "heavy_swing", "hit_sfx": "hit_crush", "crit_sfx": "hit_crit", "is_ranged": false, "default_item_id": "quarterstaff", "label_zh": "格斗长棍"},
	"magic_wand": {"combat_set_id": "magic_wand", "damage_mult": 0.98, "reach_scale": 2.40, "stun_bonus_s": 0.06, "kb_mult": 0.85, "hitstop_base_s": 0.036, "hitstop_finisher_s": 0.056, "swing_sfx": "spell_arcane", "hit_sfx": "spell_burst", "crit_sfx": "hit_crit", "is_ranged": true, "default_item_id": "wand", "label_zh": "奥术魔杖"},
	"magic_hands": {"combat_set_id": "magic_hands", "damage_mult": 1.02, "reach_scale": 2.20, "stun_bonus_s": 0.08, "kb_mult": 0.95, "hitstop_base_s": 0.038, "hitstop_finisher_s": 0.058, "swing_sfx": "spell_charge", "hit_sfx": "spell_burst", "crit_sfx": "hit_crit", "is_ranged": true, "default_item_id": "arcane_focus", "label_zh": "徒手施法"},
	"hybrid_spellsword": {"combat_set_id": "hybrid_spellsword", "damage_mult": 1.18, "reach_scale": 1.15, "stun_bonus_s": 0.15, "kb_mult": 1.12, "hitstop_base_s": 0.050, "hitstop_finisher_s": 0.076, "swing_sfx": "sword_swing", "hit_sfx": "hit_crit", "crit_sfx": "hit_crit", "is_ranged": false, "default_item_id": "sword", "label_zh": "魔剑双修"},
	"unarmed": {"combat_set_id": "unarmed", "damage_mult": 0.78, "reach_scale": 0.78, "stun_bonus_s": 0.10, "kb_mult": 0.88, "hitstop_base_s": 0.038, "hitstop_finisher_s": 0.060, "swing_sfx": "sword_swing", "hit_sfx": "hit_impact", "crit_sfx": "hit_crit", "is_ranged": false, "default_item_id": "empty", "label_zh": "徒手搏击"},
}

const STEAM_AOE_RADIUS_M: float = 5.5
const STEAM_AOE_BLIND_S: float = 3.0
const STEAM_AOE_STAGGER_S: float = 1.4
const ELECTRO_CHAIN_RADIUS_M: float = 6.5

const CANONICAL_SPELL_SCHOOLS: Array[String] = [
	"fire",
	"frost",
	"lightning",
	"water",
	"arcane",
	"earth",
	"nature",
	"shadow",
	"holy",
]

const SPELL_SCHOOL_ALIASES: Dictionary = {
	"fire": "fire",
	"cinder": "fire",
	"flame": "fire",
	"frost": "frost",
	"ice": "frost",
	"cold": "frost",
	"glacier": "frost",
	"lightning": "lightning",
	"storm": "lightning",
	"thunder": "lightning",
	"shock": "lightning",
	"water": "water",
	"hydro": "water",
	"tidal": "water",
	"arcane": "arcane",
	"force": "arcane",
	"astral": "arcane",
	"earth": "earth",
	"wind": "earth",
	"gale": "earth",
	"stone": "earth",
	"nature": "nature",
	"heal": "nature",
	"poison": "nature",
	"venom": "nature",
	"acid": "nature",
	"shadow": "shadow",
	"necrotic": "shadow",
	"umbral": "shadow",
	"holy": "holy",
	"radiant": "holy",
	"divine": "holy",
}

const SPELL_DELIVERY_TYPES: Array[String] = [
	"projectile",
	"beam_chain",
	"cone",
	"nova",
	"pillar",
	"zone",
	"heal_aura",
]

const SPELL_SCHOOL_SPECS: Dictionary = {
	"fire": {
		"delivery": "projectile",
		"cast_sfx": "spell_fire",
		"impact_sfx": "fire_whoomp",
		"status": "burning",
		"status_ms": 5500,
		"stun_ms": 0,
		"range_m": 13.5,
		"aoe_radius_m": 3.2,
		"speed_mps": 22.0,
		"vfx_route": "flame",
		"delivery_actor": "spell_orb",
	},
	"frost": {
		"delivery": "cone",
		"cast_sfx": "spell_ice",
		"impact_sfx": "ice_crack",
		"status": "chilled",
		"status_ms": 5500,
		"stun_ms": 350,
		"range_m": 11.5,
		"aoe_radius_m": 3.0,
		"speed_mps": 24.0,
		"vfx_route": "ice_shards",
		"delivery_actor": "spell_orb_faceted",
	},
	"lightning": {
		"delivery": "beam_chain",
		"cast_sfx": "spell_lightning",
		"impact_sfx": "zap_crackle",
		"status": "shocked",
		"status_ms": 4000,
		"stun_ms": 300,
		"range_m": 14.5,
		"aoe_radius_m": 6.5,
		"speed_mps": 36.0,
		"vfx_route": "lightning_arc",
		"delivery_actor": "spell_lightning_chain",
	},
	"water": {
		"delivery": "projectile",
		"cast_sfx": "spell_water",
		"impact_sfx": "splash",
		"status": "wet",
		"status_ms": 8000,
		"stun_ms": 0,
		"range_m": 12.5,
		"aoe_radius_m": 3.2,
		"speed_mps": 20.0,
		"vfx_route": "splash",
		"delivery_actor": "spell_orb",
	},
	"arcane": {
		"delivery": "beam_chain",
		"cast_sfx": "spell_arcane",
		"impact_sfx": "spell_burst",
		"status": "arcane_marked",
		"status_ms": 5000,
		"stun_ms": 250,
		"range_m": 14.0,
		"aoe_radius_m": 3.4,
		"speed_mps": 28.0,
		"vfx_route": "spell",
		"delivery_actor": "spell_beam",
	},
	"earth": {
		"delivery": "zone",
		"cast_sfx": "spell_earth",
		"impact_sfx": "hit_crush",
		"status": "sundered",
		"status_ms": 6000,
		"stun_ms": 550,
		"range_m": 12.0,
		"aoe_radius_m": 3.8,
		"speed_mps": 18.0,
		"vfx_route": "dust",
		"delivery_actor": "spell_zone",
	},
	"nature": {
		"delivery": "heal_aura",
		"cast_sfx": "spell_nature",
		"impact_sfx": "heal_chime",
		"status": "poisoned",
		"status_ms": 6000,
		"stun_ms": 250,
		"range_m": 11.5,
		"aoe_radius_m": 4.2,
		"speed_mps": 18.0,
		"vfx_route": "heal_mote",
		"delivery_actor": "spell_nova",
	},
	"shadow": {
		"delivery": "nova",
		"cast_sfx": "spell_shadow",
		"impact_sfx": "spell_burst",
		"status": "cursed",
		"status_ms": 6500,
		"stun_ms": 300,
		"range_m": 12.5,
		"aoe_radius_m": 4.0,
		"speed_mps": 20.0,
		"vfx_route": "spell",
		"delivery_actor": "spell_nova",
	},
	"holy": {
		"delivery": "pillar",
		"cast_sfx": "spell_holy",
		"impact_sfx": "spell_burst",
		"status": "blessed",
		"status_ms": 6000,
		"stun_ms": 450,
		"range_m": 14.0,
		"aoe_radius_m": 3.6,
		"speed_mps": 28.0,
		"vfx_route": "spell",
		"delivery_actor": "spell_pillar",
	},
}

const CANONICAL_LOOT_ITEMS: Array[String] = [
	"monster_fang",
	"slime_core",
	"iron_scrap",
	"wild_herb",
]

const SPECIES_LOOT_TABLES: Dictionary = {
	"wolf": {"monster_fang": 2, "wild_herb": 1},
	"tempest_direwolf": {"monster_fang": 4, "wild_herb": 2},
	"goblin_scavenger": {"iron_scrap": 2, "slime_core": 1},
	"goblin": {"iron_scrap": 2, "slime_core": 1},
	"hobgoblin_captain": {"iron_scrap": 4, "monster_fang": 2},
	"lizardfolk_stalker": {"monster_fang": 2, "slime_core": 1},
	"lizardfolk": {"monster_fang": 2, "slime_core": 1},
	"dragonkin_warden": {"monster_fang": 4, "slime_core": 2},
	"boarfolk": {"monster_fang": 2, "iron_scrap": 1, "wild_herb": 2},
	"boarfolk_tuskguard": {"monster_fang": 4, "iron_scrap": 3, "wild_herb": 2},
	"kobold": {"iron_scrap": 2, "monster_fang": 1},
	"kobold_warren_chief": {"iron_scrap": 4, "monster_fang": 2},
	"orc": {"iron_scrap": 3, "monster_fang": 2},
	"orc_warlord_champion": {"iron_scrap": 5, "monster_fang": 4},
	"spider": {"slime_core": 2, "monster_fang": 1},
	"venomsilk_matriarch": {"slime_core": 4, "monster_fang": 3},
	"dryad": {"wild_herb": 3, "slime_core": 1},
	"sanctum_elder_dryad": {"wild_herb": 5, "slime_core": 3},
	"treant": {"wild_herb": 4, "iron_scrap": 2},
	"ancient_ironbark_treant": {"wild_herb": 6, "iron_scrap": 4},
	"griffin": {"monster_fang": 3, "wild_herb": 2},
	"skycrown_griffin_king": {"monster_fang": 5, "wild_herb": 4},
	"snow_leopard": {"monster_fang": 3, "wild_herb": 1},
	"frostfang_alpha_leopard": {"monster_fang": 5, "wild_herb": 2},
	"wind_sprite": {"slime_core": 2, "wild_herb": 2},
	"zephyr_tempest_archsprite": {"slime_core": 4, "wild_herb": 4},
	"crow": {"wild_herb": 1, "iron_scrap": 1},
	"omen_raven_harbinger": {"wild_herb": 3, "slime_core": 2},
	"amber_royal_slime": {"slime_core": 4, "wild_herb": 3},
	"mossback_bear": {"monster_fang": 3, "wild_herb": 3},
	"slag_golem": {"iron_scrap": 4, "slime_core": 2},
	"frilldrake": {"monster_fang": 5, "slime_core": 3},
	"slime": {"slime_core": 2, "wild_herb": 1},
	"gnoll": {"monster_fang": 3, "iron_scrap": 1},
	"gnoll_hunter": {"monster_fang": 3, "iron_scrap": 1},
	"gnoll_pack_alpha": {"monster_fang": 4, "iron_scrap": 2},
	"skeleton": {"iron_scrap": 2, "slime_core": 1},
	"skeleton_sentry": {"iron_scrap": 2, "slime_core": 1},
	"skeleton_crypt_lord": {"iron_scrap": 4, "slime_core": 3},
	"zombie_shambler": {"slime_core": 2, "wild_herb": 1},
	"crypt_ghoul": {"monster_fang": 2, "slime_core": 2},
	"troll": {"monster_fang": 4, "wild_herb": 3},
	"crag_troll": {"monster_fang": 4, "wild_herb": 3},
	"slag_troll_chief": {"monster_fang": 5, "iron_scrap": 3},
	"ogre": {"monster_fang": 4, "iron_scrap": 3},
	"ogre_brute": {"monster_fang": 4, "iron_scrap": 3},
	"bandit": {"iron_scrap": 2, "wild_herb": 1},
	"bandit_ambusher": {"iron_scrap": 2, "wild_herb": 1},
	"bandit_captain": {"iron_scrap": 4, "wild_herb": 2},
	"cultist_acolyte": {"slime_core": 2, "iron_scrap": 1},
	"cultist_pyromancer": {"slime_core": 3, "iron_scrap": 2},
	"giant_mantis_stalker": {"monster_fang": 3, "slime_core": 2},
	"giant_beetle_brute": {"iron_scrap": 3, "slime_core": 2},
	"deer": {"wild_herb": 2},
	"hare": {"wild_herb": 1},
	"goose": {"wild_herb": 1},
}

const WILDS_WORKSHOP_RECIPES: Array[Dictionary] = [
	{
		"recipe_id": "fang_edged_blade",
		"station_type": "forge_anvil",
		"name_zh": "魔牙锯刃锻造",
		"ingredients": "魔物利牙x2 + 废铁片x2",
		"inputs": {"monster_fang": 2, "iron_scrap": 2},
		"output_item": "fang_edged_blade",
		"output_qty": 1,
		"coin_fee": 0,
		"effect": "斩击破甲+18%",
	},
	{
		"recipe_id": "slime_gel_tonic",
		"station_type": "alchemy_bench",
		"name_zh": "凝胶草药灵液",
		"ingredients": "史莱姆核心x1 + 荒野药草x2",
		"inputs": {"slime_core": 1, "wild_herb": 2},
		"output_item": "slime_gel_tonic",
		"output_qty": 2,
		"coin_fee": 0,
		"effect": "魔力+45 & 生命+35",
	},
	{
		"recipe_id": "scrap_rivet_buckler",
		"station_type": "forge_anvil",
		"name_zh": "铆铁轻盾修补",
		"ingredients": "废铁片x3 + 魔物利牙x1",
		"inputs": {"iron_scrap": 3, "monster_fang": 1},
		"output_item": "scrap_rivet_buckler",
		"output_qty": 1,
		"coin_fee": 0,
		"effect": "防御+8",
	},
	{
		"recipe_id": "wilds_herb_poultice",
		"station_type": "cooking_hearth",
		"name_zh": "荒野草药热敷汤",
		"ingredients": "荒野药草x2",
		"inputs": {"wild_herb": 2},
		"output_item": "wilds_herb_poultice",
		"output_qty": 1,
		"coin_fee": 0,
		"effect": "解除灼烧并恢复生命",
	},
]

const EVOLUTION_PATHS: Dictionary = {
	"lizardfolk": {
		"from_species": "lizardfolk",
		"to_species": "dragonkin_warden",
		"to_family_id": "dragonkin",
		"title_zh": "龙裔守望者",
		"promoted_rank": "Elite",
		"promoted_role": "Tank",
		"is_commander": true,
		"hp_mult": 2.40,
		"atk_mult": 1.85,
		"def_mult": 1.95,
		"scale_mult": 1.38,
		"aura_color": Color(0.96, 0.64, 0.18, 1.0),
		"aura_energy": 2.2,
		"mana_cost": 45,
		"min_authority_tier": 2,
		"required_clearance_m": 2.8,
		"min_bond": 0.60,
	},
	"goblin": {
		"from_species": "goblin",
		"to_species": "hobgoblin_captain",
		"to_family_id": "hobgoblin",
		"title_zh": "大鬼将领",
		"promoted_rank": "Elite",
		"promoted_role": "Warrior",
		"is_commander": true,
		"hp_mult": 2.20,
		"atk_mult": 1.75,
		"def_mult": 1.70,
		"scale_mult": 1.32,
		"aura_color": Color(0.92, 0.34, 0.22, 1.0),
		"aura_energy": 1.9,
		"mana_cost": 35,
		"min_authority_tier": 1,
		"required_clearance_m": 2.4,
		"min_bond": 0.60,
	},
	"wolf": {
		"from_species": "wolf",
		"to_species": "tempest_direwolf",
		"to_family_id": "wolf",
		"title_zh": "岚牙恐狼",
		"promoted_rank": "Elite",
		"promoted_role": "Assassin",
		"is_commander": true,
		"hp_mult": 2.25,
		"atk_mult": 1.90,
		"def_mult": 1.55,
		"scale_mult": 1.35,
		"aura_color": Color(0.32, 0.84, 0.98, 1.0),
		"aura_energy": 2.0,
		"mana_cost": 40,
		"min_authority_tier": 1,
		"required_clearance_m": 2.4,
		"min_bond": 0.60,
	},
	"kobold": {
		"from_species": "kobold",
		"to_species": "kobold_warren_chief",
		"to_family_id": "kobold",
		"to_entry_id": "cfam_kobold_warren_hierarchy",
		"title_zh": "地脉狗头人酋长",
		"promoted_rank": "Elite",
		"promoted_role": "Ranger",
		"is_commander": true,
		"hp_mult": 2.10,
		"atk_mult": 1.72,
		"def_mult": 1.60,
		"scale_mult": 1.28,
		"aura_color": Color(0.95, 0.72, 0.24, 1.0),
		"aura_energy": 1.8,
		"mana_cost": 35,
		"min_authority_tier": 1,
		"required_clearance_m": 2.2,
		"min_bond": 0.60,
	},
	"orc": {
		"from_species": "orc",
		"to_species": "orc_warlord_champion",
		"to_family_id": "orc",
		"to_entry_id": "cfam_orc_warband_hierarchy",
		"title_zh": "铁牙兽人督军",
		"promoted_rank": "Elite",
		"promoted_role": "Warrior",
		"is_commander": true,
		"hp_mult": 2.45,
		"atk_mult": 1.92,
		"def_mult": 1.78,
		"scale_mult": 1.36,
		"aura_color": Color(0.92, 0.28, 0.16, 1.0),
		"aura_energy": 2.1,
		"mana_cost": 45,
		"min_authority_tier": 2,
		"required_clearance_m": 2.8,
		"min_bond": 0.60,
	},
	"boarfolk": {
		"from_species": "boarfolk",
		"to_species": "boarfolk_tuskguard",
		"to_family_id": "boarfolk",
		"to_entry_id": "cfam_boarfolk_elite",
		"title_zh": "铁棘野猪卫长",
		"promoted_rank": "Elite",
		"promoted_role": "Tank",
		"is_commander": true,
		"hp_mult": 2.40,
		"atk_mult": 1.70,
		"def_mult": 1.95,
		"scale_mult": 1.34,
		"aura_color": Color(0.84, 0.52, 0.24, 1.0),
		"aura_energy": 1.9,
		"mana_cost": 40,
		"min_authority_tier": 1,
		"required_clearance_m": 2.6,
		"min_bond": 0.60,
	},
	"slime": {
		"from_species": "slime",
		"to_species": "amber_royal_slime",
		"to_family_id": "slime",
		"to_entry_id": "c2_mon_stalactite_amber_gel_slime",
		"title_zh": "琥珀王冠史莱姆",
		"promoted_rank": "Elite",
		"promoted_role": "Healer",
		"is_commander": true,
		"hp_mult": 2.30,
		"atk_mult": 1.55,
		"def_mult": 1.85,
		"scale_mult": 1.42,
		"aura_color": Color(0.98, 0.78, 0.20, 1.0),
		"aura_energy": 2.0,
		"mana_cost": 35,
		"min_authority_tier": 1,
		"required_clearance_m": 2.2,
		"min_bond": 0.60,
	},
	"spider": {
		"from_species": "spider",
		"to_species": "venomsilk_matriarch",
		"to_family_id": "spider",
		"to_entry_id": "c11_mhb_mon_biolume_venomsilk_spider",
		"title_zh": "毒丝蛛母",
		"promoted_rank": "Elite",
		"promoted_role": "Assassin",
		"is_commander": true,
		"hp_mult": 2.15,
		"atk_mult": 1.88,
		"def_mult": 1.55,
		"scale_mult": 1.36,
		"aura_color": Color(0.42, 0.94, 0.56, 1.0),
		"aura_energy": 2.1,
		"mana_cost": 42,
		"min_authority_tier": 2,
		"required_clearance_m": 2.6,
		"min_bond": 0.60,
	},
	"dryad": {
		"from_species": "dryad",
		"to_species": "sanctum_elder_dryad",
		"to_family_id": "dryad",
		"to_entry_id": "cfam_dryad_elite",
		"title_zh": "圣林古树精",
		"promoted_rank": "Elite",
		"promoted_role": "Healer",
		"is_commander": true,
		"hp_mult": 2.25,
		"atk_mult": 1.65,
		"def_mult": 1.75,
		"scale_mult": 1.32,
		"aura_color": Color(0.36, 0.92, 0.54, 1.0),
		"aura_energy": 2.2,
		"mana_cost": 45,
		"min_authority_tier": 2,
		"required_clearance_m": 2.6,
		"min_bond": 0.60,
	},
	"treant": {
		"from_species": "treant",
		"to_species": "ancient_ironbark_treant",
		"to_family_id": "treant",
		"to_entry_id": "cfam_treant_elite",
		"title_zh": "古铁皮树人",
		"promoted_rank": "Boss",
		"promoted_role": "Tank",
		"is_commander": true,
		"hp_mult": 2.65,
		"atk_mult": 1.85,
		"def_mult": 2.15,
		"scale_mult": 1.45,
		"aura_color": Color(0.45, 0.86, 0.34, 1.0),
		"aura_energy": 2.4,
		"mana_cost": 55,
		"min_authority_tier": 2,
		"required_clearance_m": 3.2,
		"min_bond": 0.65,
	},
	"griffin": {
		"from_species": "griffin",
		"to_species": "skycrown_griffin_king",
		"to_family_id": "griffin",
		"to_entry_id": "cfam_griffin_elite",
		"title_zh": "苍穹狮鹫王",
		"promoted_rank": "Boss",
		"promoted_role": "Warrior",
		"is_commander": true,
		"hp_mult": 2.55,
		"atk_mult": 2.05,
		"def_mult": 1.85,
		"scale_mult": 1.40,
		"aura_color": Color(0.98, 0.86, 0.42, 1.0),
		"aura_energy": 2.4,
		"mana_cost": 55,
		"min_authority_tier": 2,
		"required_clearance_m": 3.2,
		"min_bond": 0.65,
	},
	"snow_leopard": {
		"from_species": "snow_leopard",
		"to_species": "frostfang_alpha_leopard",
		"to_family_id": "snow_leopard",
		"to_entry_id": "cfam_snow_leopard_elite",
		"title_zh": "霜牙雪豹王",
		"promoted_rank": "Elite",
		"promoted_role": "Assassin",
		"is_commander": true,
		"hp_mult": 2.25,
		"atk_mult": 1.98,
		"def_mult": 1.60,
		"scale_mult": 1.34,
		"aura_color": Color(0.56, 0.88, 1.0, 1.0),
		"aura_energy": 2.1,
		"mana_cost": 45,
		"min_authority_tier": 2,
		"required_clearance_m": 2.6,
		"min_bond": 0.60,
	},
	"wind_sprite": {
		"from_species": "wind_sprite",
		"to_species": "zephyr_tempest_archsprite",
		"to_family_id": "wind_sprite",
		"to_entry_id": "cfam_wind_sprite_base",
		"title_zh": "岚风大精灵",
		"promoted_rank": "Elite",
		"promoted_role": "Mage",
		"is_commander": true,
		"hp_mult": 2.10,
		"atk_mult": 2.02,
		"def_mult": 1.65,
		"scale_mult": 1.36,
		"aura_color": Color(0.46, 0.96, 0.86, 1.0),
		"aura_energy": 2.3,
		"mana_cost": 42,
		"min_authority_tier": 1,
		"required_clearance_m": 2.4,
		"min_bond": 0.60,
	},
	"crow": {
		"from_species": "crow",
		"to_species": "omen_raven_harbinger",
		"to_family_id": "crow",
		"to_entry_id": "cfam_crow_base",
		"title_zh": "星兆渡鸦先驱",
		"promoted_rank": "Elite",
		"promoted_role": "Ranger",
		"is_commander": true,
		"hp_mult": 2.05,
		"atk_mult": 1.82,
		"def_mult": 1.55,
		"scale_mult": 1.35,
		"aura_color": Color(0.62, 0.48, 0.98, 1.0),
		"aura_energy": 2.0,
		"mana_cost": 35,
		"min_authority_tier": 1,
		"required_clearance_m": 2.2,
		"min_bond": 0.60,
	},
}

const SPECIES_ALIASES: Dictionary = {
	"lizardfolk_stalker": "lizardfolk",
	"cfam_lizardfolk_stalker": "lizardfolk",
	"cfam_lizardfolk_marsh_stalker": "lizardfolk",
	"lizardfolk": "lizardfolk",
	"goblin_scavenger": "goblin",
	"cfam_goblin_camp_scavenger": "goblin",
	"goblin": "goblin",
	"grey_wolf": "wolf",
	"cfam_wolf_grey_pack": "wolf",
	"c11_mhb_mon_frostfang_tundra_wolf": "wolf",
	"wolf": "wolf",
	"kobold": "kobold",
	"cfam_kobold_tunnel_scout": "kobold",
	"orc": "orc",
	"cfam_orc_camp_raider": "orc",
	"boarfolk": "boarfolk",
	"cfam_boarfolk_base": "boarfolk",
	"cfam_boarfolk_raider": "boarfolk",
	"cfam_boarfolk_shaman": "boarfolk",
	"slime": "slime",
	"cfam_slime_mire_gel": "slime",
	"c2_mon_stalactite_amber_gel_slime": "slime",
	"spider": "spider",
	"cfam_spider_cave_weaver": "spider",
	"c6_mhe_silversilk_spider": "spider",
	"dryad": "dryad",
	"cfam_dryad_base": "dryad",
	"treant": "treant",
	"cfam_treant_base": "treant",
	"griffin": "griffin",
	"cfam_griffin_base": "griffin",
	"snow_leopard": "snow_leopard",
	"cfam_snow_leopard_base": "snow_leopard",
	"wind_sprite": "wind_sprite",
	"cfam_wind_sprite_base": "wind_sprite",
	"crow": "crow",
	"cfam_crow_base": "crow",
}

const COMPANION_STANCES: Array[String] = ["aggressive", "defensive", "support", "hold"]
const MAX_PARTY_COMPANIONS: int = 4

const HERBIVORE_SPECIES: Array[String] = ["deer", "fawn", "hare", "rabbit", "goose", "sheep"]
const PACK_HOSTILE_SPECIES: Array[String] = [
	"wolf", "goblin_scavenger", "goblin", "lizardfolk_stalker", "lizardfolk", "boarfolk",
	"hobgoblin_captain", "tempest_direwolf", "dragonkin_warden", "kobold", "orc", "spider",
	"dryad", "snow_leopard", "gnoll", "gnoll_hunter", "gnoll_lookout", "gnoll_pack_alpha",
	"skeleton", "skeleton_sentry", "skeleton_crypt_lord", "zombie_shambler", "crypt_ghoul",
	"undead", "troll", "crag_troll", "slag_troll_chief", "ogre", "ogre_brute",
	"bandit", "bandit_lookout", "bandit_ambusher", "bandit_captain", "cultist_acolyte",
	"cultist_pyromancer", "cinder_cult", "giant_mantis_stalker", "giant_beetle_brute", "mantis", "insect",
]
const APEX_SPECIES: Array[String] = ["mossback_bear", "bear", "frilldrake", "drake", "dragon", "treant", "griffin"]
const CONSTRUCT_SPECIES: Array[String] = ["slag_golem", "golem", "construct"]

const CAMPFIRE_SPECIES: Array[String] = [
	"goblin_scavenger", "goblin", "goblin_lookout", "goblin_scrap_chief", "goblin_bomber",
	"lizardfolk_stalker", "lizardfolk", "lizardfolk_chief", "lizardfolk_shaman",
	"boarfolk", "orc", "orc_raider", "orc_drummer", "orc_warchief", "orc_shaman",
	"kobold", "kobold_scout", "kobold_overseer", "kobold_shaman",
	"gnoll", "gnoll_hunter", "gnoll_pack_alpha", "troll", "crag_troll", "ogre", "ogre_brute",
	"bandit", "bandit_lookout", "bandit_ambusher", "bandit_captain", "cultist_acolyte", "cultist_pyromancer",
]

const CLOCK_REAL_TIME: String = "real_time"
const CLOCK_TACTICAL: String = "tactical_turns"
const DUAL_HERO_ID: String = "hero"
const TACTICAL_MOVE_METERS_PER_AP: float = 3.0

## Canonical M3-07 archetype ids (`seed_core::combat_tactics::EnemyArchetype::as_str`).
const DUAL_ARCHETYPES: Array[String] = [
	"melee_bruiser", "shield_warden", "ranged_archer", "elemental_caster",
	"skirmisher_mobile", "crowd_controller", "pack_ecology_swarm", "apex_boss",
]

## Design-brief labels accepted as lookup aliases for the canonical archetype ids.
const ARCHETYPE_LABEL_ALIASES: Dictionary = {
	"bruiser": "melee_bruiser",
	"shieldbearer": "shield_warden",
	"archer": "ranged_archer",
	"caster": "elemental_caster",
	"skirmisher": "skirmisher_mobile",
	"flanker": "skirmisher_mobile",
	"controller": "crowd_controller",
	"beast_charger": "pack_ecology_swarm",
	"boss_warden": "apex_boss",
}

## Mirrors `archetype_behavior_profile` (weapons, preferred range band, move step) and
## adds the telegraph vocabulary the HUD shows before each enemy action.
const ARCHETYPE_INTENT_PROFILES: Dictionary = {
	"melee_bruiser": {"primary": "bruiser_cleave", "secondary": "iron_shove", "min_m": 0.0, "max_m": 3.2, "step_m": 3.0, "telegraph": "overhead_cleave"},
	"shield_warden": {"primary": "warden_bash", "secondary": "iron_shove", "min_m": 0.0, "max_m": 2.8, "step_m": 2.4, "telegraph": "guarded_bash"},
	"ranged_archer": {"primary": "longbow_shot", "secondary": "skirmish_fang", "min_m": 5.0, "max_m": 18.0, "step_m": 3.5, "telegraph": "aimed_volley"},
	"elemental_caster": {"primary": "storm_arc", "secondary": "cinder_bolt", "min_m": 4.5, "max_m": 15.0, "step_m": 2.8, "telegraph": "elemental_channel"},
	"skirmisher_mobile": {"primary": "skirmish_fang", "secondary": "longbow_shot", "min_m": 0.0, "max_m": 3.0, "step_m": 4.5, "telegraph": "flank_lunge"},
	"crowd_controller": {"primary": "frost_snare", "secondary": "gale_push", "min_m": 3.5, "max_m": 13.0, "step_m": 3.0, "telegraph": "snare_zone"},
	"pack_ecology_swarm": {"primary": "pack_bite", "secondary": "skirmish_fang", "min_m": 0.0, "max_m": 2.6, "step_m": 4.0, "telegraph": "pack_pounce"},
	"apex_boss": {"primary": "boss_halberd_sweep", "secondary": "boss_cataclysm_slam", "min_m": 0.0, "max_m": 4.5, "step_m": 3.2, "telegraph": "sweeping_arc"},
}

## Shared weapon facts (from `default_archetype_weapons`) used for telegraphs and the fallback.
const DUAL_WEAPON_TABLE: Dictionary = {
	"cinder_blade": {"range_m": 3.2, "ap": 1, "stamina": 14.0, "mana": 0.0, "cooldown_ms": 800, "windup_ms": 200, "projectile": false, "damage": 24.0, "element": "fire"},
	"iron_shove": {"range_m": 3.0, "ap": 1, "stamina": 16.0, "mana": 0.0, "cooldown_ms": 1200, "windup_ms": 180, "projectile": false, "damage": 14.0, "element": "physical"},
	"bruiser_cleave": {"range_m": 3.4, "ap": 2, "stamina": 22.0, "mana": 0.0, "cooldown_ms": 1400, "windup_ms": 350, "projectile": false, "damage": 32.0, "element": "physical"},
	"warden_bash": {"range_m": 2.8, "ap": 1, "stamina": 16.0, "mana": 0.0, "cooldown_ms": 1000, "windup_ms": 220, "projectile": false, "damage": 18.0, "element": "physical"},
	"longbow_shot": {"range_m": 20.0, "ap": 1, "stamina": 12.0, "mana": 0.0, "cooldown_ms": 900, "windup_ms": 220, "projectile": true, "damage": 22.0, "element": "physical"},
	"storm_arc": {"range_m": 16.0, "ap": 2, "stamina": 0.0, "mana": 18.0, "cooldown_ms": 1500, "windup_ms": 360, "projectile": true, "damage": 24.0, "element": "lightning"},
	"cinder_bolt": {"range_m": 16.0, "ap": 1, "stamina": 0.0, "mana": 14.0, "cooldown_ms": 1100, "windup_ms": 280, "projectile": true, "damage": 22.0, "element": "fire"},
	"skirmish_fang": {"range_m": 3.0, "ap": 1, "stamina": 10.0, "mana": 0.0, "cooldown_ms": 600, "windup_ms": 140, "projectile": false, "damage": 19.0, "element": "physical"},
	"frost_snare": {"range_m": 14.0, "ap": 2, "stamina": 0.0, "mana": 16.0, "cooldown_ms": 1300, "windup_ms": 300, "projectile": true, "damage": 18.0, "element": "ice"},
	"gale_push": {"range_m": 12.0, "ap": 1, "stamina": 0.0, "mana": 14.0, "cooldown_ms": 1100, "windup_ms": 200, "projectile": false, "damage": 12.0, "element": "wind"},
	"pack_bite": {"range_m": 2.6, "ap": 1, "stamina": 8.0, "mana": 0.0, "cooldown_ms": 550, "windup_ms": 130, "projectile": false, "damage": 15.0, "element": "physical"},
	"boss_halberd_sweep": {"range_m": 4.5, "ap": 2, "stamina": 22.0, "mana": 0.0, "cooldown_ms": 1400, "windup_ms": 380, "projectile": false, "damage": 36.0, "element": "physical"},
	"boss_cataclysm_slam": {"range_m": 5.0, "ap": 3, "stamina": 28.0, "mana": 15.0, "cooldown_ms": 2200, "windup_ms": 480, "projectile": false, "damage": 46.0, "element": "fire"},
	"boss_cinder_nova": {"range_m": 9.0, "ap": 3, "stamina": 15.0, "mana": 30.0, "cooldown_ms": 2600, "windup_ms": 520, "projectile": false, "damage": 52.0, "element": "fire"},
}

## Element -> status the hit applies (mirrors `resolve_elemental_reaction_full` defaults).
const ELEMENT_STATUS_PREVIEW: Dictionary = {
	"fire": "burning", "lightning": "shocked", "water": "wet", "ice": "chilled",
}

## Player weapon intents (PlayerController.resolve_weapon_combat_intent) -> unified intent.
const PLAYER_INTENT_BRIDGE: Dictionary = {
	"melee_slash": {"kind": "use_weapon", "weapon_id": "cinder_blade"},
	"melee_thrust": {"kind": "use_weapon", "weapon_id": "skirmish_fang"},
	"melee_heavy_smash": {"kind": "use_weapon", "weapon_id": "bruiser_cleave"},
	"bow_draw": {"kind": "local"},
	"bow_release": {"kind": "use_weapon", "weapon_id": "longbow_shot"},
	"crossbow_reload": {"kind": "local"},
	"crossbow_fire": {"kind": "use_weapon", "weapon_id": "longbow_shot"},
	"shield_block": {"kind": "defend", "defense_kind": "guard", "duration_ms": 1200},
	"shield_parry": {"kind": "defend", "defense_kind": "parry", "duration_ms": 180},
	"shield_bash": {"kind": "use_weapon", "weapon_id": "warden_bash"},
	"staff_spellcast": {"kind": "use_weapon", "weapon_id": "cinder_bolt"},
	"dodge_roll": {"kind": "defend", "defense_kind": "dodge", "duration_ms": 280},
}

const CLADE_FORBIDDEN_STATES: Dictionary = {
	"apex": ["tantrum", "frustrated_stomp", "dance", "cackle_taunt", "stotting_flee", "flee_panic", "play_bow"],
	"construct": ["tantrum", "frustrated_stomp", "dance", "graze", "sniff", "stotting_flee", "flee_panic", "play_bow"],
	"herbivore": ["tantrum", "frustrated_stomp", "pack_howl", "wing_mantle", "cackle_taunt", "roar", "bipedal_stand_roar", "combat_lunge", "fire_huddle", "horn_howl_alert"],
	"ethereal": ["tantrum", "frustrated_stomp", "graze", "stotting_flee", "bipedal_stand_roar", "cackle_taunt"],
}

## Canonical species/role incoming status payloads routed into WorldCombatService status chemistry spine.
const SPECIES_ATTACK_STATUS_PROFILES: Dictionary = {
	"wolf": {"status_tag": "bleeding", "element": "physical"},
	"tempest_direwolf": {"status_tag": "shocked", "element": "lightning"},
	"lizardfolk": {"status_tag": "bleeding", "element": "physical"},
	"lizardfolk_stalker": {"status_tag": "bleeding", "element": "physical"},
	"dragonkin_warden": {"status_tag": "burning", "element": "fire"},
	"goblin": {"status_tag": "bleeding", "element": "physical"},
	"goblin_scavenger": {"status_tag": "bleeding", "element": "physical"},
	"hobgoblin_captain": {"status_tag": "grievous_wound", "element": "physical"},
	"orc": {"status_tag": "grievous_wound", "element": "physical"},
	"orc_warlord_champion": {"status_tag": "grievous_wound", "element": "physical"},
	"boarfolk": {"status_tag": "stunned", "element": "physical"},
	"boarfolk_tuskguard": {"status_tag": "stunned", "element": "physical"},
	"gnoll": {"status_tag": "bleeding", "element": "physical"},
	"gnoll_hunter": {"status_tag": "bleeding", "element": "physical"},
	"gnoll_pack_alpha": {"status_tag": "grievous_wound", "element": "physical"},
	"skeleton": {"status_tag": "cursed", "element": "shadow"},
	"skeleton_crypt_lord": {"status_tag": "cursed", "element": "shadow"},
	"zombie_shambler": {"status_tag": "poisoned", "element": "nature"},
	"venomsilk_spider": {"status_tag": "poisoned", "element": "nature", "secondary_status_tag": "webbed"},
	"brood_widow": {"status_tag": "poisoned", "element": "nature", "secondary_status_tag": "webbed"},
	"troll": {"status_tag": "stunned", "element": "physical"},
	"ogre": {"status_tag": "stunned", "element": "physical"},
	"cultist_pyromancer": {"status_tag": "burning", "element": "fire"},
	"kobold": {"status_tag": "bleeding", "element": "physical"},
	"kobold_warren_chief": {"status_tag": "poisoned", "element": "nature"},
	"spider": {"status_tag": "poisoned", "element": "nature", "secondary_status_tag": "webbed"},
	"venomsilk_matriarch": {"status_tag": "poisoned", "element": "nature", "secondary_status_tag": "webbed"},
	"slime": {"status_tag": "poisoned", "element": "nature"},
	"amber_royal_slime": {"status_tag": "poisoned", "element": "nature"},
	"frilldrake": {"status_tag": "burning", "element": "fire"},
	"slag_golem": {"status_tag": "stunned", "element": "physical"},
	"mossback_bear": {"status_tag": "stunned", "element": "physical"},
	"treant": {"status_tag": "stunned", "element": "earth"},
	"ancient_ironbark_treant": {"status_tag": "stunned", "element": "earth"},
	"wind_sprite": {"status_tag": "shocked", "element": "lightning"},
	"zephyr_tempest_archsprite": {"status_tag": "shocked", "element": "lightning"},
	"dryad": {"status_tag": "silenced", "element": "nature"},
	"sanctum_elder_dryad": {"status_tag": "silenced", "element": "nature"},
	"crow": {"status_tag": "silenced", "element": "shadow"},
	"omen_raven_harbinger": {"status_tag": "silenced", "element": "shadow"},
	"snow_leopard": {"status_tag": "bleeding", "element": "frost"},
	"frostfang_alpha_leopard": {"status_tag": "bleeding", "element": "frost"},
	"griffin": {"status_tag": "bleeding", "element": "physical"},
	"skycrown_griffin_king": {"status_tag": "grievous_wound", "element": "physical"},
}

var _world_root: Node = null
var _npc_ecology: Node = null
var _rpg_progression: Node = null
var _audio_director: Node = null
var _hud: Node = null
var _vfx_pool: Node3D = null
var _attached: bool = false
var manage_npc_visuals_stepping: bool = true

var _sim_clock_ms: int = 0
var _hitstop_remaining_s: float = 0.0
var _hitstop_trigger_count: int = 0
var _combo_step: int = 0
var _combo_window_ms: int = 0
var _last_player_pos: Vector3 = Vector3.ZERO
var _last_player_forward: Vector3 = Vector3(0.0, 0.0, -1.0)

var _player_mana: int = 120
var _player_max_mana: int = 120
var _naming_authority_tokens: int = 0
var _naming_authority_tier: int = 0
var _authorized_namers: Dictionary = {"player_hero": true, "npc_guild_master_aldric": true}
var _unit_kinematics: Dictionary = {} # transient smooth vel / flee hysteresis per unit (outside F5/F9 snapshot)
var _scratch_override_patch: Dictionary = {}

var _unit_state: Dictionary = {} # creature_id -> Dictionary
var _squads: Dictionary = {} # squad_id -> Dictionary
var _campfires: Dictionary = {} # campfire_id -> Dictionary
var _loot_inventory: Dictionary = {} # item_id -> int
var _crafted_items: Dictionary = {} # item_id -> int
var _total_gold_earned: int = 0
var _total_xp_earned: int = 0

var _combat_popups: Array[Dictionary] = []
var _synergy_log: Array[Dictionary] = []
var _evolution_history: Array[Dictionary] = []
var _claimed_names: Dictionary = {} # lower_name -> creature_id
var _state_history: Dictionary = {} # creature_id -> Array[String]
var _dignity_violations_blocked: int = 0
var _sfx_dispatched_log: Array[String] = []
var _active_player_weapon: Dictionary = {
	"item_id": "sword",
	"instance_id": "inst_starter_sword",
	"weapon_class": "1h_sword",
	"combat_set_id": "1h_sword",
	"offhand_item_id": "",
	"offhand_instance_id": "",
	"offhand_weapon_class": "",
	"swap_count": 0,
	"last_swap_sim_ms": 0,
}
var _weapon_swap_history: Array[Dictionary] = []
var _weapon_actions := WeaponCombat.new()
var _ammunition := Ammunition.new()
var _weapon_player: Node
var _weapon_viewmodel: Node
var _weapon_hurtboxes: Dictionary = {}
var _creature_death_serials: Dictionary = {}
var _active_spell_projectiles: Array[Dictionary] = []
var _active_spell_zones: Array[Dictionary] = []
var _next_spell_projectile_id: int = 1
var armor_mitigator: Callable
var staff_mana_spender: Callable
var weapon_power: Callable

var _dual_backend: Object = null
var _dual_backend_owned_node: bool = false
var _dual_backend_name: String = ""
var _dual_ms_remainder: float = 0.0
var _staged_commands: Array[Dictionary] = []
var _party_companions: Dictionary = {} # companion_id -> Dictionary (recruited NPCs + named retainers)
var _companion_action_log: Array[Dictionary] = []
var _roster_sync_accum_s: float = 0.0
var _last_synced_ecology_count: int = -1


func _exit_tree() -> void:
	detach_and_cleanup()


func attach_to_world(
	world_root: Node,
	npc_ecology_runtime: Node = null,
	rpg_progression: Node = null,
	audio_director: Node = null,
	hud: Node = null
) -> Dictionary:
	_world_root = world_root
	if _world_root != null and is_instance_valid(_world_root):
		if get_parent() != _world_root:
			if get_parent() != null:
				get_parent().remove_child(self)
			name = "SeedCombatEcologyLoop"
			_world_root.add_child(self)

	_npc_ecology = npc_ecology_runtime
	if _npc_ecology == null and _world_root != null:
		_npc_ecology = _world_root.get_node_or_null("SeedNpcEcologyRuntime")
		if _npc_ecology == null:
			var eco_var: Variant = _world_root.get("_npc_ecology")
			if eco_var is Node and is_instance_valid(eco_var):
				_npc_ecology = eco_var as Node

	_rpg_progression = rpg_progression
	if _rpg_progression == null and _world_root != null:
		_rpg_progression = _world_root.get_node_or_null("SeedRpgProgressionV2")

	_audio_director = audio_director
	if _audio_director == null and _world_root != null:
		_audio_director = _world_root.get_node_or_null("SeedAudioDirector")
		if _audio_director == null:
			var aud_var: Variant = _world_root.get("_audio_director")
			if aud_var is Node and is_instance_valid(aud_var):
				_audio_director = aud_var as Node

	_hud = hud
	if _hud == null and _world_root != null:
		_hud = _world_root.get_node_or_null("SeedHud")

	if _vfx_pool == null and _world_root != null:
		var vp_node: Node = _world_root.get_node_or_null("VfxPool")
		if vp_node is Node3D and is_instance_valid(vp_node):
			_vfx_pool = vp_node as Node3D
		else:
			var vp_var: Variant = _world_root.get("vfx_pool")
			if vp_var is Node3D and is_instance_valid(vp_var):
				_vfx_pool = vp_var as Node3D

	if _rpg_progression != null and is_instance_valid(_rpg_progression):
		var rpg_stats: Dictionary = _rpg_progression.call("compute_hero_stats") as Dictionary if _rpg_progression.has_method("compute_hero_stats") else {}
		if rpg_stats.has("max_mana"):
			_player_max_mana = maxi(60, int(rpg_stats["max_mana"]))
			_player_mana = _player_max_mana

	if _hud != null and is_instance_valid(_hud) and _hud.has_method("register_world_pack_content"):
		var typed_recipes: Array[Dictionary] = []
		for wr: Dictionary in WILDS_WORKSHOP_RECIPES:
			typed_recipes.append(wr.duplicate(true))
		var empty_quests: Array[Dictionary] = []
		_hud.call("register_world_pack_content", "v04_wilds_combat_loot", typed_recipes, empty_quests)

	_attached = true
	if _npc_ecology != null and is_instance_valid(_npc_ecology):
		if _npc_ecology.has_signal("web_snare_triggered") and not _npc_ecology.is_connected("web_snare_triggered", Callable(self, "_on_ecology_web_snare_triggered")):
			_npc_ecology.connect("web_snare_triggered", Callable(self, "_on_ecology_web_snare_triggered"))
		if _npc_ecology.has_signal("monster_lair_unbound") and not _npc_ecology.is_connected("monster_lair_unbound", Callable(self, "_on_ecology_monster_lair_unbound")):
			_npc_ecology.connect("monster_lair_unbound", Callable(self, "_on_ecology_monster_lair_unbound"))
	sync_from_ecology_runtime()
	_sync_inventory_to_world_and_hud()

	return {
		"ok": true,
		"attached": _attached,
		"tracked_creatures": _unit_state.size(),
		"squad_count": _squads.size(),
		"workshop_recipes": WILDS_WORKSHOP_RECIPES.size(),
		"has_ecology_runtime": _npc_ecology != null and is_instance_valid(_npc_ecology),
		"has_rpg_progression": _rpg_progression != null and is_instance_valid(_rpg_progression),
		"has_audio_director": _audio_director != null and is_instance_valid(_audio_director),
		"has_hud": _hud != null and is_instance_valid(_hud),
	}


func bind_vfx_pool(pool: Node3D) -> void:
	_vfx_pool = pool


func detach_and_cleanup() -> void:
	if _npc_ecology != null and is_instance_valid(_npc_ecology):
		if _npc_ecology.has_signal("web_snare_triggered") and _npc_ecology.is_connected("web_snare_triggered", Callable(self, "_on_ecology_web_snare_triggered")):
			_npc_ecology.disconnect("web_snare_triggered", Callable(self, "_on_ecology_web_snare_triggered"))
		if _npc_ecology.has_signal("monster_lair_unbound") and _npc_ecology.is_connected("monster_lair_unbound", Callable(self, "_on_ecology_monster_lair_unbound")):
			_npc_ecology.disconnect("monster_lair_unbound", Callable(self, "_on_ecology_monster_lair_unbound"))
	if _hud != null and is_instance_valid(_hud) and _hud.has_method("unregister_world_pack_content"):
		_hud.call("unregister_world_pack_content", "v04_wilds_combat_loot")
	_unit_state.clear()
	_unit_kinematics.clear()
	_scratch_override_patch.clear()
	_squads.clear()
	_campfires.clear()
	_loot_inventory.clear()
	_crafted_items.clear()
	_combat_popups.clear()
	_synergy_log.clear()
	_evolution_history.clear()
	_claimed_names.clear()
	_state_history.clear()
	_sfx_dispatched_log.clear()
	_weapon_swap_history.clear()
	_weapon_actions = WeaponCombat.new()
	_ammunition.shutdown()
	_ammunition.bind_inventory({})
	for body_v: Variant in _weapon_hurtboxes.values():
		if is_instance_valid(body_v):
			(body_v as Area3D).queue_free()
	_weapon_hurtboxes.clear()
	_creature_death_serials.clear()
	_active_spell_projectiles.clear()
	_active_spell_zones.clear()
	_next_spell_projectile_id = 1
	_party_companions.clear()
	_companion_action_log.clear()
	_weapon_player = null
	_weapon_viewmodel = null
	armor_mitigator = Callable()
	staff_mana_spender = Callable()
	weapon_power = Callable()
	detach_dual_mode_combat()
	_active_player_weapon = {
		"item_id": "sword",
		"instance_id": "inst_starter_sword",
		"weapon_class": "1h_sword",
		"combat_set_id": "1h_sword",
		"offhand_item_id": "",
		"offhand_instance_id": "",
		"offhand_weapon_class": "",
		"swap_count": 0,
		"last_swap_sim_ms": 0,
	}
	_world_root = null
	_npc_ecology = null
	_rpg_progression = null
	_audio_director = null
	_hud = null
	_vfx_pool = null
	_attached = false


# =============================================================================
# 1. Creature Registration, Campfires & Orthogonal Rank x Role + Commander Roster
# =============================================================================

func register_campfire(campfire_id: String, world_pos: Vector3, lit: bool = true) -> void:
	_campfires[campfire_id] = {
		"id": campfire_id,
		"pos": world_pos,
		"lit": lit,
	}


func unregister_campfire(campfire_id: String) -> bool:
	var cid: String = campfire_id.strip_edges()
	if cid.is_empty():
		return false
	return _campfires.erase(cid)


func bind_monster_lair(
	lair_meta: Dictionary,
	hydrator: SeedAssetHydrator = null
) -> Dictionary:
	if _npc_ecology == null or not is_instance_valid(_npc_ecology) or not _npc_ecology.has_method("bind_monster_lair"):
		return {"ok": false, "reason": "missing_npc_ecology_runtime"}
	var res: Dictionary = _npc_ecology.call("bind_monster_lair", lair_meta, hydrator) as Dictionary
	if not bool(res.get("ok", false)):
		return res
	var lid: String = str(res.get("lair_id", ""))
	var fac: String = str(res.get("faction_id", ""))
	if fac in ["goblins", "orcs", "kobolds", "gnolls", "lizardfolk", "trolls_ogres", "bandits_cultists"]:
		register_campfire("lair_hearth_%s" % lid, res.get("hearth_pos", Vector3.ZERO) as Vector3, true)
	sync_from_ecology_runtime()
	if _squads.has(lid):
		var sq: Dictionary = _squads[lid] as Dictionary
		sq["lair_id"] = lid
		sq["faction_id"] = fac
		_squads[lid] = sq
	return res


func unbind_monster_lair(lair_id: String, despawn_members: bool = false) -> Dictionary:
	var lid: String = lair_id.strip_edges()
	if lid.is_empty():
		return {
			"ok": false,
			"lair_id": "",
			"hearth_removed": false,
			"ecology_unbound": false,
		}
	var hearth_removed: bool = unregister_campfire("lair_hearth_%s" % lid)
	var ecology_unbound: bool = false
	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("unbind_monster_lair"):
		ecology_unbound = bool(_npc_ecology.call("unbind_monster_lair", lid, despawn_members))
	return {
		"ok": hearth_removed or ecology_unbound,
		"lair_id": lid,
		"hearth_removed": hearth_removed,
		"ecology_unbound": ecology_unbound,
	}


func sync_from_ecology_runtime() -> int:
	if _npc_ecology == null or not is_instance_valid(_npc_ecology):
		return 0
	var list: Array = []
	if _npc_ecology.has_method("get_live_creatures"):
		list = _npc_ecology.call("get_live_creatures", true) as Array
	elif _npc_ecology.has_method("get_creatures"):
		list = _npc_ecology.call("get_creatures") as Array

	var added: int = 0
	for c_raw: Variant in list:
		if not (c_raw is Dictionary):
			continue
		var c: Dictionary = c_raw as Dictionary
		var cid: String = str(c.get("id", "")).strip_edges()
		if cid.is_empty() or _unit_state.has(cid):
			continue
		_register_unit_from_record(c)
		added += 1
	return added


func spawn_emergent_creature(
	hydrator: SeedAssetHydrator,
	spec: Dictionary
) -> Dictionary:
	var cid: String = str(spec.get("id", "")).strip_edges()
	if cid.is_empty():
		return {"ok": false, "reason": "empty_creature_id"}
	if _npc_ecology == null or not is_instance_valid(_npc_ecology):
		return {"ok": false, "reason": "missing_npc_ecology_runtime"}

	var rank: String = _normalize_rank(str(spec.get("rank", spec.get("rank_id", "Normal"))))
	var role: String = _normalize_role(str(spec.get("role", spec.get("combat_role_id", "Warrior"))))
	var rcfg: Dictionary = RANK_CONFIG[rank] as Dictionary
	var rlcfg: Dictionary = ROLE_CONFIG[role] as Dictionary
	var is_cmd: bool = bool(spec.get("is_commander", false))

	var base_hp: float = float(spec.get("base_hp", 80.0))
	var max_hp: float = float(spec.get("max_hp", snappedf(base_hp * float(rcfg["hp_mul"]) * float(rlcfg["hp_mul"]), 1.0)))
	var atk: float = float(spec.get("atk", snappedf(18.0 * float(rcfg["atk_mul"]) * float(rlcfg["atk_mul"]), 1.0)))
	var def_val: float = float(spec.get("def", snappedf(10.0 * float(rcfg["def_mul"]) * float(rlcfg["def_mul"]), 1.0)))

	var full_spec: Dictionary = spec.duplicate(true)
	full_spec["rank"] = rank
	full_spec["rank_id"] = str(rcfg["rank_id"])
	full_spec["rank_zh"] = str(rcfg["rank_zh"])
	full_spec["role"] = role
	full_spec["combat_role_id"] = str(rlcfg["role_id"])
	full_spec["combat_role_zh"] = str(rlcfg["role_zh"])
	full_spec["is_commander"] = is_cmd
	full_spec["max_hp"] = max_hp
	full_spec["atk"] = atk
	full_spec["def"] = def_val
	if not full_spec.has("gold_drop"):
		full_spec["gold_drop"] = int(rcfg["gold"])
	if not full_spec.has("xp_reward"):
		full_spec["xp_reward"] = int(rcfg["xp"])

	var rec: Dictionary = _npc_ecology.call("register_creature_from_spec", hydrator, full_spec) as Dictionary
	if rec.is_empty():
		return {"ok": false, "reason": "spawn_failed", "creature_id": cid}

	var unit: Dictionary = _register_unit_from_record(rec, full_spec)
	return {"ok": true, "creature_id": cid, "unit": unit.duplicate(true)}


func retire_hunt_target() -> bool:
	if not _unit_state.has(HUNT_TARGET_ID):
		return false
	var u: Dictionary = _unit_state[HUNT_TARGET_ID]
	var squad_id: String = str(u["squad_id"])
	if _squads.has(squad_id):
		var squad: Dictionary = _squads[squad_id]
		(squad["member_ids"] as Array).erase(HUNT_TARGET_ID)
		if str(squad["commander_id"]) == HUNT_TARGET_ID:
			squad["commander_id"] = ""
		if (squad["member_ids"] as Array).is_empty():
			_squads.erase(squad_id)
	var hurtbox: Area3D = _weapon_hurtboxes.get(HUNT_TARGET_ID)
	if is_instance_valid(hurtbox):
		hurtbox.set_deferred("collision_layer", 0)
		hurtbox.queue_free()
	_weapon_hurtboxes.erase(HUNT_TARGET_ID)
	_state_history.erase(HUNT_TARGET_ID)
	_unit_state.erase(HUNT_TARGET_ID)
	return true


func reset_hunt_serial_for_restore() -> void:
	_creature_death_serials.erase(HUNT_TARGET_ID)


func _register_unit_from_record(c: Dictionary, extra_spec: Dictionary = {}) -> Dictionary:
	var cid: String = str(c.get("id", ""))
	var species_id: String = str(extra_spec.get("species_id", c.get("species_id", c.get("family_id", cid)))).strip_edges().to_lower()
	var fam: String = str(c.get("family_id", species_id)).strip_edges().to_lower()
	var clade: String = _infer_clade(species_id, fam, str(c.get("clade", "")))

	var rank: String = _normalize_rank(str(extra_spec.get("rank", c.get("rank", c.get("rank_id", "Normal")))))
	var role: String = _normalize_role(str(extra_spec.get("role", c.get("role", c.get("combat_role_id", "Warrior")))))
	var rcfg: Dictionary = RANK_CONFIG[rank] as Dictionary
	var rlcfg: Dictionary = ROLE_CONFIG[role] as Dictionary
	var is_cmd: bool = bool(extra_spec.get("is_commander", c.get("is_commander", false)))
	var squad_id: String = str(extra_spec.get("squad_id", c.get("squad_id", c.get("pack_group", ""))))

	var max_hp: float = maxf(10.0, float(c.get("max_hp", 80.0)))
	var hp: float = clampf(float(c.get("hp", max_hp)), 0.0, max_hp)
	var atk: float = float(extra_spec.get("atk", c.get("atk", snappedf(18.0 * float(rcfg["atk_mul"]) * float(rlcfg["atk_mul"]), 1.0))))
	var def_val: float = float(extra_spec.get("def", c.get("def", snappedf(10.0 * float(rcfg["def_mul"]) * float(rlcfg["def_mul"]), 1.0))))

	var c_node: Node3D = c.get("node", null) as Node3D
	var home_pos: Vector3 = c.get("home_pos", c_node.position if c_node != null else Vector3.ZERO) as Vector3

	var unit: Dictionary = {
		"id": cid,
		"species_id": species_id,
		"family_id": fam,
		"clade": clade,
		"name_zh": str(c.get("name_zh", cid)),
		"given_name": str(c.get("given_name", "")),
		"title_zh": str(c.get("title_zh", "")),
		"disposition": str(c.get("disposition", "hostile" if clade != "herbivore" and clade != "avian" else "skittish")),
		"rank": rank,
		"rank_id": str(rcfg["rank_id"]),
		"rank_zh": str(rcfg["rank_zh"]),
		"role": role,
		"role_id": str(rlcfg["role_id"]),
		"role_zh": str(rlcfg["role_zh"]),
		"is_commander": is_cmd,
		"squad_id": squad_id,
		"lair_id": str(extra_spec.get("lair_id", c.get("lair_id", c.get("camp_id", "")))),
		"faction_id": str(extra_spec.get("faction_id", c.get("faction_id", ""))),
		"lair_role": str(extra_spec.get("lair_role", c.get("lair_role", ""))),
		"rig_route": str(c.get("rig_route", SeedNpcEcologyRuntime.RIG_ROUTE_BESPOKE_SPECIES)),
		"uses_v7_human_rig": bool(c.get("uses_v7_human_rig", false)),
		"commander_buff_active": false,
		"commander_id": "",
		"tactical_order": str(rlcfg["tactic"]),
		"hp": hp,
		"max_hp": max_hp,
		"atk": atk,
		"def": def_val,
		"effective_atk": atk,
		"effective_def": def_val,
		"poise": float(rcfg["poise"]),
		"max_poise": float(rcfg["poise"]),
		"move_speed": float(c.get("move_speed", 3.0)) * float(rlcfg["speed_mul"]),
		"alert_radius": float(extra_spec.get("alert_radius", 16.0 if clade == "pack_hostile" else (18.0 if clade in ["apex", "construct"] else 12.5))),
		"flee_radius": float(extra_spec.get("flee_radius", 6.5)),
		"sprint_flee_radius": float(extra_spec.get("sprint_flee_radius", 12.0)),
		"attack_range": float(c.get("attack_range", 2.6 if clade == "pack_hostile" else 3.6)),
		"home_pos": home_pos,
		"alive": bool(c.get("alive", true)),
		"yielded": bool(extra_spec.get("yielded", c.get("yielded", false))),
		"defeat_yield_eligible": bool(extra_spec.get("defeat_yield_eligible", false)),
		"bond_level": float(extra_spec.get("bond_level", c.get("bond_level", 0.0))),
		"evolved": bool(c.get("evolved", false)),
		"evolution_stage": int(c.get("evolution_stage", 0)),
		"visual_scale": float(c.get("visual_scale", 1.0)),
		"emissive_aura_color": c.get("emissive_aura_color", Color(0.0, 0.0, 0.0, 0.0)) as Color,
		"emissive_aura_energy": float(c.get("emissive_aura_energy", 0.0)),
		"ecology_state": "graze" if clade == "herbivore" else ("core_hum_idle" if clade == "construct" else "patrol"),
		"active_primitive": str(c.get("active_primitive", "idle")),
		"element_status": str(c.get("element_status", "")),
		"statuses": {},
		"status_timer_ms": int(round(float(c.get("status_timer", 0.0)) * 1000.0)),
		"stun_timer_ms": int(round(float(c.get("stun_timer", 0.0)) * 1000.0)),
		"blind_timer_ms": int(round(float(c.get("blind_timer", 0.0)) * 1000.0)),
		"telegraph_remaining_ms": 0,
		"attack_cooldown_ms": 0,
		"heal_cooldown_ms": 0,
		"horn_cooldown_ms": 0,
		"aggro_timer_ms": 0,
		"flank_angle_deg": 0.0,
		"is_flanking": false,
		"flank_side": 1.0 if (abs(cid.hash()) % 2 == 0) else -1.0,
		"heal_casts": 0,
		"telegraph_strikes": 0,
		"loot_dropped": false,
		"gold_drop": int(c.get("gold_drop", rcfg["gold"])),
		"xp_reward": int(c.get("xp_reward", rcfg["xp"])),
	}
	_unit_state[cid] = unit
	if cid == HUNT_TARGET_ID:
		unit["hunt_serial"] = maxi(0, int(extra_spec.get("hunt_serial", 0)))
	_state_history[cid] = [str(unit["ecology_state"])]
	if c_node != null and str(unit["disposition"]) == "hostile":
		_attach_weapon_hurtbox(cid, c_node, bool(unit["alive"]))

	if not squad_id.is_empty():
		_register_squad_member(squad_id, cid, is_cmd)

	if _rpg_progression != null and is_instance_valid(_rpg_progression) and _rpg_progression.has_method("register_encounter_unit"):
		_rpg_progression.call("register_encounter_unit", cid, species_id, rank, role, is_cmd, 5, 3)

	return unit


func _register_squad_member(squad_id: String, creature_id: String, is_commander: bool) -> void:
	if not _squads.has(squad_id):
		_squads[squad_id] = {
			"squad_id": squad_id,
			"commander_id": "",
			"member_ids": [],
			"alerted": false,
			"rally_timer_ms": 0,
			"active_order": "patrol",
			"orders_issued": 0,
		}
	var sq: Dictionary = _squads[squad_id] as Dictionary
	var members: Array = sq["member_ids"] as Array
	if not members.has(creature_id):
		members.append(creature_id)
	if is_commander:
		sq["commander_id"] = creature_id
	_squads[squad_id] = sq


func get_unit_state(creature_id: String) -> Dictionary:
	if not _unit_state.has(creature_id):
		return {}
	return (_unit_state[creature_id] as Dictionary).duplicate(true)


func get_squad_state(squad_id: String) -> Dictionary:
	if not _squads.has(squad_id):
		return {}
	return (_squads[squad_id] as Dictionary).duplicate(true)


func get_state_history(creature_id: String) -> Array[String]:
	var out: Array[String] = []
	if _state_history.has(creature_id):
		for s: Variant in (_state_history[creature_id] as Array):
			out.append(str(s))
	return out


# =============================================================================
# 2. Emergent BOTW-Style Creature Ecology & Orthogonal Squad Combat Stepper
# =============================================================================

func step_ecology_and_combat(delta: float, context: Dictionary = {}) -> Dictionary:
	var dt: float = clampf(delta, 0.0, 0.1)
	if dt <= 0.0:
		return {"ok": true, "dt": 0.0, "stepped": 0}

	var dt_ms: int = maxi(1, int(round(dt * 1000.0)))
	_sim_clock_ms += dt_ms

	# Periodically adopt newly respawned/streamed ecology creatures and prune decayed corpses.
	_roster_sync_accum_s += dt
	if _roster_sync_accum_s >= 0.5:
		_roster_sync_accum_s = 0.0
		_sync_ecology_roster_delta()

	if _hitstop_remaining_s > 0.0:
		_hitstop_remaining_s = maxf(0.0, _hitstop_remaining_s - dt)
	if _combo_window_ms > 0:
		_combo_window_ms = maxi(0, _combo_window_ms - dt_ms)
		if _combo_window_ms == 0:
			_combo_step = 0

	var player_pos: Vector3 = _vec3_from_variant(context.get("player_pos", _last_player_pos))
	var player_fwd: Vector3 = _vec3_from_variant(context.get("player_forward", _last_player_forward))
	var fwd_xz: Vector3 = Vector3(player_fwd.x, 0.0, player_fwd.z)
	if fwd_xz.length_squared() > 1e-6:
		fwd_xz = fwd_xz.normalized()
	else:
		fwd_xz = Vector3(0.0, 0.0, -1.0)
	_last_player_pos = player_pos
	_last_player_forward = fwd_xz

	var player_sprinting: bool = bool(context.get("player_sprinting", false))
	var ambient_light: float = clampf(float(context.get("ambient_light", 0.78)), 0.0, 1.0)
	var hour_val: float = float(context.get("hour", 12.0))
	var weather_id: String = str(context.get("weather", "clear")).strip_edges().to_lower()
	var is_raining: bool = weather_id in ["rain", "storm", "ash_storm", "snow"]
	var is_night: bool = hour_val < 5.5 or hour_val >= 21.0
	var is_nocturnal_window: bool = hour_val < 6.0 or hour_val >= 19.0

	if context.has("campfire_positions") and context["campfire_positions"] is Array:
		var idx: int = 0
		for cp_raw: Variant in (context["campfire_positions"] as Array):
			register_campfire("ctx_camp_%d" % idx, _vec3_from_variant(cp_raw), true)
			idx += 1

	# 1. Update Squad Commander Auras & Rally Timers
	_refresh_squad_commander_auras(dt_ms)

	# 2. Evaluate Emergent Ecology + Squad Tactical Combat per Unit
	var transitions: Array[Dictionary] = []
	var squad_heals: Array[Dictionary] = []
	var companion_actions: Array[Dictionary] = []
	var stepped_count: int = 0

	var unit_ids: Array = _unit_state.keys()
	unit_ids.sort()
	for uid_raw: Variant in unit_ids:
		var cid: String = str(uid_raw)
		var u: Dictionary = _unit_state[cid] as Dictionary
		if not bool(u.get("alive", true)):
			continue
		var crec: Dictionary = _get_live_creature_record(cid)
		if crec.is_empty():
			continue
		var c_node: Node3D = crec.get("node", null) as Node3D
		if c_node == null or not is_instance_valid(c_node):
			continue

		stepped_count += 1
		_tick_unit_timers(u, dt_ms)
		var attack_cooldown_before: int = int(u["attack_cooldown_ms"])

		var prev_state: String = str(u.get("ecology_state", "patrol"))
		var clade: String = str(u.get("clade", "pack_hostile"))
		var next_state: String = prev_state
		var vel: Vector3 = Vector3.ZERO
		var cur_pos: Vector3 = _get_creature_pos(cid)
		var prev_yaw: float = _get_creature_yaw(cid)
		var desired_yaw: float = prev_yaw
		var has_desired_yaw: bool = false
		var alertness: float = 0.25
		var hostile_glow: bool = false
		var is_flee_motion: bool = false

		var kin: Dictionary = _unit_kinematics.get(cid, {}) as Dictionary
		if kin.is_empty():
			kin = {
				"vel": Vector3.ZERO,
				"flee_commit_dir": Vector3.ZERO,
				"flee_commit_s": 0.0,
				"flee_arc_sign": 1.0 if posmod(abs(cid.hash()), 2) == 0 else -1.0,
			}
			_unit_kinematics[cid] = kin
		kin["flee_commit_s"] = maxf(0.0, float(kin.get("flee_commit_s", 0.0)) - dt)

		var to_player: Vector3 = player_pos - cur_pos
		var horiz_player: Vector3 = Vector3(to_player.x, 0.0, to_player.z)
		var dist_player: float = horiz_player.length()
		var dir_to_player: Vector3 = horiz_player.normalized() if dist_player > 0.05 else Vector3.FORWARD

		var stunned: bool = int(u.get("stun_timer_ms", 0)) > 0
		var blinded: bool = int(u.get("blind_timer_ms", 0)) > 0
		var web_snared: bool = str(u.get("element_status", "")) in ["web_snared", "webbed"] and int(u.get("status_timer_ms", 0)) > 0
		var nocturnal_boost: bool = is_nocturnal_window and SeedNpcEcologyRuntime.is_nocturnal_species(crec)

		if stunned:
			next_state = "stagger"
			u["telegraph_remaining_ms"] = 0
			vel = Vector3.ZERO
			alertness = 0.85
		elif str(u.get("disposition", "")) == "allied" or bool(u.get("yielded", false)):
			if str(u.get("disposition", "")) == "allied":
				var ally_res: Dictionary = _step_allied_retainer_ai(u, cur_pos, player_pos, dt_ms, companion_actions)
				next_state = str(ally_res["state"])
				vel = ally_res["velocity"] as Vector3
				desired_yaw = float(ally_res["facing_yaw"])
				has_desired_yaw = true
				alertness = float(ally_res["alertness"])
			else:
				next_state = "idle"
				alertness = 0.45
				if dist_player > 0.2:
					desired_yaw = atan2(dir_to_player.x, dir_to_player.z)
					has_desired_yaw = true
		elif clade == "herbivore":
			var flee_r: float = float(u["sprint_flee_radius"]) if player_sprinting else float(u["flee_radius"])
			var alert_r: float = float(u["alert_radius"]) + (3.0 if player_sprinting else 0.0)
			var flee_commit_s: float = float(kin.get("flee_commit_s", 0.0))
			if dist_player <= flee_r or (flee_commit_s > 0.0 and dist_player <= flee_r + SeedNpcEcologyRuntime.FLEE_HYSTERESIS_EXIT_PAD_M):
				next_state = "stotting_flee"
				is_flee_motion = true
				var away: Vector3 = -dir_to_player
				var commit_dir: Vector3 = kin.get("flee_commit_dir", Vector3.ZERO) as Vector3
				var arc_sign: float = float(kin.get("flee_arc_sign", 1.0))
				if commit_dir.length_squared() < 0.01:
					commit_dir = away
					kin["flee_commit_s"] = maxf(flee_commit_s, SeedNpcEcologyRuntime.FLEE_MIN_COMMIT_S)
				else:
					var steer_target: Vector3 = away
					if commit_dir.dot(away) < -0.20:
						steer_target = (commit_dir * 0.35 + Vector3(-commit_dir.z * arc_sign, 0.0, commit_dir.x * arc_sign) * 0.85).normalized()
					var cur_a: float = atan2(commit_dir.x, commit_dir.z)
					var tgt_a: float = atan2(steer_target.x, steer_target.z)
					var max_curve: float = minf(1.25, SeedNpcEcologyRuntime.resolve_max_turn_rate_rad_s(crec) * 0.42)
					var next_a: float = SeedNpcEcologyRuntime.step_bounded_yaw(cur_a, tgt_a, max_curve, dt)
					commit_dir = Vector3(sin(next_a), 0.0, cos(next_a))
					if dist_player <= flee_r:
						kin["flee_commit_s"] = maxf(flee_commit_s, 0.65)
				# Gentle lateral leash arc so fleeing herbivores never ping-pong at boundary
				var home_p_h: Vector3 = u["home_pos"] as Vector3
				var max_leash_h: float = maxf(float(crec.get("roam_radius", 14.0)) * 2.4, 24.0)
				var from_h := Vector3(cur_pos.x - home_p_h.x, 0.0, cur_pos.z - home_p_h.z)
				var dist_h: float = from_h.length()
				if dist_h > max_leash_h * SeedNpcEcologyRuntime.LEASH_SOFT_ARC_RATIO:
					var rad_out: Vector3 = from_h / maxf(dist_h, 0.001)
					if commit_dir.dot(rad_out) > -0.05:
						var tan_h := Vector3(-rad_out.z * arc_sign, 0.0, rad_out.x * arc_sign)
						var arc_goal: Vector3 = (tan_h * 0.92 - rad_out * 0.34).normalized()
						var ca2: float = atan2(commit_dir.x, commit_dir.z)
						var aa2: float = atan2(arc_goal.x, arc_goal.z)
						var na2: float = SeedNpcEcologyRuntime.step_bounded_yaw(ca2, aa2, SeedNpcEcologyRuntime.resolve_max_turn_rate_rad_s(crec) * 0.85, dt)
						commit_dir = Vector3(sin(na2), 0.0, cos(na2))
				kin["flee_commit_dir"] = commit_dir
				vel = commit_dir * float(u["move_speed"]) * 1.45
				desired_yaw = atan2(commit_dir.x, commit_dir.z)
				has_desired_yaw = true
				alertness = 0.92
			elif dist_player <= alert_r:
				kin["flee_commit_dir"] = Vector3.ZERO
				next_state = "ear_flick_alert"
				vel = Vector3.ZERO
				desired_yaw = atan2(dir_to_player.x, dir_to_player.z)
				has_desired_yaw = true
				alertness = 0.72
			else:
				kin["flee_commit_dir"] = Vector3.ZERO
				if is_raining or is_night:
					var planner_out: Dictionary = query_creature_ecology_plan(cid, {"hour": hour_val, "weather": weather_id, "is_raining": is_raining, "threat01": 0.0})
					next_state = str(planner_out.get("mapped_state", "seek_shelter_rain" if is_raining else "sleep_rest"))
				else:
					next_state = "graze"
				vel = Vector3.ZERO
				alertness = 0.20
		elif clade == "apex" or clade == "construct":
			var alert_r: float = float(u["alert_radius"]) * (1.20 if nocturnal_boost else 1.0)
			var atk_r: float = float(u["attack_range"])
			var sp: String = str(u["species_id"])
			var is_drake: bool = sp.contains("drake") or sp.contains("dragon")
			var engaged: bool = dist_player <= alert_r or int(u.get("aggro_timer_ms", 0)) > 0

			if engaged:
				hostile_glow = true
				alertness = 0.95
				desired_yaw = atan2(dir_to_player.x, dir_to_player.z)
				has_desired_yaw = true
				var tele_ms: int = int(u.get("telegraph_remaining_ms", 0))
				if blinded:
					next_state = "wing_mantle" if is_drake else "territorial_roar"
					vel = Vector3.ZERO
				elif tele_ms > 0:
					next_state = "telegraph_windup"
					vel = Vector3.ZERO
					var next_tele: int = maxi(0, tele_ms - dt_ms)
					u["telegraph_remaining_ms"] = next_tele
					if next_tele == 0:
						next_state = "combat_lunge"
						u["attack_cooldown_ms"] = 2000
						u["telegraph_strikes"] = int(u.get("telegraph_strikes", 0)) + 1
						vel = dir_to_player * float(u["move_speed"]) * 0.70
				elif dist_player <= atk_r + 1.2:
					if int(u.get("attack_cooldown_ms", 0)) <= 0:
						next_state = "telegraph_windup"
						u["telegraph_remaining_ms"] = 550
						vel = Vector3.ZERO
					else:
						next_state = "wing_mantle" if is_drake else "territorial_roar"
						vel = Vector3.ZERO
				elif dist_player <= alert_r and dist_player > alert_r * 0.65:
					next_state = "wing_mantle" if is_drake else "territorial_roar"
					vel = Vector3.ZERO
				else:
					next_state = "wing_mantle" if (is_drake and (_sim_clock_ms / 1200) % 2 == 0) else "territorial_roar"
					vel = dir_to_player * float(u["move_speed"]) * 0.85
			else:
				if clade == "construct":
					next_state = "core_hum_idle"
				elif is_drake:
					next_state = "patrol"
				else:
					next_state = "patrol"
				vel = Vector3.ZERO
				alertness = 0.28
		else:
			# Pack predators & hostiles: campfire huddle / patrol / scent-sniff -> horn/howl alert -> Rank x Role + Commander squad combat!
			var sq_id: String = str(u.get("squad_id", ""))
			var sq_alerted: bool = _is_squad_alerted(sq_id)
			var alert_r: float = float(u["alert_radius"]) * (1.25 if nocturnal_boost else 1.0)
			var detected: bool = dist_player <= alert_r or int(u.get("aggro_timer_ms", 0)) > 0 or sq_alerted

			if detected:
				u["aggro_timer_ms"] = maxi(int(u.get("aggro_timer_ms", 0)), 8000)
				hostile_glow = true
				alertness = 0.94

				if not sq_alerted and int(u.get("horn_cooldown_ms", 0)) <= 0:
					next_state = "horn_howl_alert"
					u["horn_cooldown_ms"] = 10000
					desired_yaw = atan2(dir_to_player.x, dir_to_player.z)
					has_desired_yaw = true
					vel = Vector3.ZERO
					_alert_squad(sq_id, cid)
				else:
					var tac: Dictionary = _step_squad_role_tactics(u, cur_pos, player_pos, fwd_xz, blinded, squad_heals)
					next_state = str(tac["state"])
					vel = tac["velocity"] as Vector3
					desired_yaw = float(tac["facing_yaw"])
					has_desired_yaw = true
			else:
				var near_camp: Dictionary = _find_nearest_lit_campfire(cur_pos, 9.5)
				if not near_camp.is_empty() and CAMPFIRE_SPECIES.has(str(u["species_id"])):
					next_state = "fire_huddle"
					var to_fire: Vector3 = (near_camp["pos"] as Vector3) - cur_pos
					var h_fire: Vector3 = Vector3(to_fire.x, 0.0, to_fire.z)
					if h_fire.length() > 2.4:
						vel = h_fire.normalized() * float(u["move_speed"]) * 0.45
					else:
						vel = Vector3.ZERO
					if h_fire.length() > 0.15:
						desired_yaw = atan2(h_fire.x, h_fire.z)
						has_desired_yaw = true
					alertness = 0.22
				else:
					var phase_bucket: int = ((_sim_clock_ms / 1800) + abs(cid.hash())) % 2
					if phase_bucket == 0:
						next_state = "sniff"
						vel = Vector3.ZERO
						alertness = 0.36
					else:
						next_state = "patrol"
						var home_p: Vector3 = u["home_pos"] as Vector3
						var pat_r_u: float = 3.5 * (1.45 if nocturnal_boost else 1.0)
						var angle: float = float((_sim_clock_ms / 100 + abs(cid.hash())) % 360) * (PI / 180.0)
						var target_p: Vector3 = home_p + Vector3(cos(angle) * pat_r_u, 0.0, sin(angle) * pat_r_u)
						var to_t: Vector3 = target_p - cur_pos
						var ht: Vector3 = Vector3(to_t.x, 0.0, to_t.z)
						if ht.length() > 0.4:
							var pdir: Vector3 = ht.normalized()
							vel = pdir * float(u["move_speed"]) * (0.62 if nocturnal_boost else 0.48)
							desired_yaw = atan2(pdir.x, pdir.z)
							has_desired_yaw = true
						alertness = 0.30

		# Apply dignity check & state transition
		if not is_state_allowed_for_clade(clade, next_state):
			_dignity_violations_blocked += 1
			next_state = _dignified_fallback_state(clade, str(u["species_id"]))

		# Let SeedNpcEcologyRuntime's unified 9-guild + 9-faction hostile lair ecology own calm
		# wildlife and bound lair garrisons cleanly (ZERO dual-steering tug-of-war!), while
		# syncing lair state & alarm rallies back into SeedCombatEcologyLoop's squad/unit records.
		var unit_lair_id: String = str(u.get("lair_id", crec.get("lair_id", "")))
		if not unit_lair_id.is_empty() and not stunned and str(u.get("disposition", "")) != "allied" and not bool(u.get("yielded", false)):
			var live_m_state: String = str(crec.get("monster_ecology_state", next_state))
			if live_m_state == "monster_alarm_rally" and not _is_squad_alerted(str(u.get("squad_id", unit_lair_id))):
				_alert_squad(str(u.get("squad_id", unit_lair_id)), cid)
			if live_m_state != prev_state and not live_m_state.is_empty():
				u["ecology_state"] = live_m_state
				_record_state_history(cid, live_m_state)
				transitions.append({
					"creature_id": cid,
					"clade": clade,
					"prev_state": prev_state,
					"next_state": live_m_state,
				})
				ecology_state_changed.emit(cid, clade, prev_state, live_m_state)
			u["active_primitive"] = str(crec.get("active_primitive", live_m_state))
			crec["override_ai_ttl_s"] = 0.0
			_unit_state[cid] = u
			continue

		var guild_id_u: String = str(crec.get("ecology_guild", ""))
		var is_specialist_guild: bool = guild_id_u in [
			"fish_school_flock", "dog_companion_life", "cat_playful_stalk",
			"spider_web_ambush", "insect_forage_swarm", "avian_flock_perch", "amphibian_chorus_ambush",
		]
		var combat_owned: bool = (
			stunned
			or blinded
			or hostile_glow
			or str(u.get("disposition", "")) == "allied"
			or bool(u.get("yielded", false))
			or next_state in [
				"stotting_flee", "ear_flick_alert", "fire_huddle", "core_hum_idle",
				"horn_howl_alert", "telegraph_windup", "combat_lunge", "wing_mantle", "territorial_roar",
			]
		)
		var yield_to_guild_ai: bool = (
			not combat_owned
			and ((not manage_npc_visuals_stepping) or is_specialist_guild)
		)
		if yield_to_guild_ai:
			if next_state != prev_state:
				u["ecology_state"] = next_state
				_record_state_history(cid, next_state)
			crec["override_ai_ttl_s"] = 0.0
			_unit_state[cid] = u
			continue

		if web_snared:
			vel *= 0.35

		# Smooth acceleration/deceleration velocity ramp + mass-scaled bounded angular turn rate
		var prev_vel_u: Vector3 = kin.get("vel", Vector3.ZERO) as Vector3
		var prev_xz_u := Vector2(prev_vel_u.x, prev_vel_u.z)
		var des_xz_u := Vector2(vel.x, vel.z)
		var ad_u: Vector2 = SeedNpcEcologyRuntime.resolve_accel_decel_mps2(crec)
		var ramp_u: float = (ad_u.x * 1.65 if is_flee_motion else ad_u.x) if des_xz_u.length_squared() > prev_xz_u.length_squared() else ad_u.y
		var smooth_xz_u: Vector2 = prev_xz_u.move_toward(des_xz_u, ramp_u * dt)
		var smooth_vel_u := Vector3(smooth_xz_u.x, 0.0, smooth_xz_u.y)
		kin["vel"] = smooth_vel_u

		var max_turn_u: float = SeedNpcEcologyRuntime.resolve_max_turn_rate_rad_s(crec)
		if smooth_xz_u.length_squared() > 0.02 and not has_desired_yaw:
			desired_yaw = atan2(smooth_xz_u.x, smooth_xz_u.y)
			has_desired_yaw = true
		var facing_yaw: float = SeedNpcEcologyRuntime.step_bounded_yaw(prev_yaw, desired_yaw, max_turn_u, dt) if has_desired_yaw else prev_yaw
		var yaw_rate_u: float = angle_difference(prev_yaw, facing_yaw) / maxf(dt, 1e-4)

		var next_pos: Vector3 = cur_pos + smooth_vel_u * dt
		next_pos.y = (u["home_pos"] as Vector3).y
		var ground_spd_u: float = Vector2(next_pos.x - cur_pos.x, next_pos.z - cur_pos.z).length() / maxf(dt, 1e-4)

		if next_state != prev_state:
			u["ecology_state"] = next_state
			_record_state_history(cid, next_state)
			transitions.append({
				"creature_id": cid,
				"clade": clade,
				"prev_state": prev_state,
				"next_state": next_state,
			})
			ecology_state_changed.emit(cid, clade, prev_state, next_state)

		var attack_fire_edge: bool = (
			attack_cooldown_before == 0
			and int(u["attack_cooldown_ms"]) > 0
			and (next_state in ["combat_lunge", "draw_bow", "signal"])
		)

		_scratch_override_patch.clear()
		_scratch_override_patch["emergent_state"] = next_state
		if attack_fire_edge:
			_scratch_override_patch["force_cue_restart"] = true
		_scratch_override_patch["position"] = next_pos
		_scratch_override_patch["facing_yaw"] = facing_yaw
		_scratch_override_patch["ground_speed_mps"] = ground_spd_u
		_scratch_override_patch["nominal_speed_mps"] = maxf(0.5, float(u["move_speed"]) * (1.35 if is_flee_motion else 1.0))
		_scratch_override_patch["yaw_rate_rad_s"] = yaw_rate_u
		_scratch_override_patch["override_velocity"] = Vector3.ZERO
		_scratch_override_patch["override_ai_ttl_s"] = 0.25
		_scratch_override_patch["alertness"] = alertness
		_scratch_override_patch["hostile_glow"] = hostile_glow
		_scratch_override_patch["hp"] = float(u["hp"])
		_scratch_override_patch["max_hp"] = float(u["max_hp"])
		_scratch_override_patch["alive"] = bool(u["alive"])
		_scratch_override_patch["element_status"] = str(u["element_status"])
		_scratch_override_patch["status_timer"] = float(int(u["status_timer_ms"])) / 1000.0
		_scratch_override_patch["stun_timer"] = float(int(u["stun_timer_ms"])) / 1000.0
		_scratch_override_patch["blind_timer"] = float(int(u["blind_timer_ms"])) / 1000.0
		_scratch_override_patch["commander_buff_active"] = bool(u["commander_buff_active"])
		_scratch_override_patch["tactical_order"] = str(u["tactical_order"])
		_scratch_override_patch["flank_angle_deg"] = float(u["flank_angle_deg"])
		_scratch_override_patch["is_commander"] = bool(u["is_commander"])

		var ov_res: Dictionary = _npc_ecology.call("apply_creature_state_override", cid, _scratch_override_patch) as Dictionary
		u["active_primitive"] = str(ov_res.get("active_primitive", next_state))
		_unit_state[cid] = u
		if attack_fire_edge:
			_route_creature_strike(u, cur_pos, player_pos, fwd_xz)

	# Step recruited non-creature party companions (e.g., guild/capital NPC companions)
	_step_recruited_party_companions(dt, dt_ms, player_pos, companion_actions)

	# Advance underlying CreatureAnimator + Option B eye shaders only when standalone
	# (when mounted inside SeedWorldMain, SeedWorldMain invokes _npc_ecology.step_visuals() ONCE per frame).
	var should_step_visuals: bool = manage_npc_visuals_stepping and not bool(context.get("skip_npc_visuals", false))
	if should_step_visuals and _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("step_visuals"):
		_npc_ecology.call("step_visuals", dt, {"ambient_light": ambient_light, "hour": hour_val, "weather": weather_id}, player_pos)

	if _rpg_progression != null and is_instance_valid(_rpg_progression) and _rpg_progression.has_method("step_rpg"):
		_rpg_progression.call("step_rpg", dt)

	return {
		"ok": true,
		"sim_clock_ms": _sim_clock_ms,
		"stepped_count": stepped_count,
		"transitions": transitions,
		"squad_heals": squad_heals,
		"companion_actions": companion_actions,
		"dignity_violations_blocked": _dignity_violations_blocked,
	}


func _refresh_squad_commander_auras(dt_ms: int) -> void:
	for sq_id_raw: Variant in _squads.keys():
		var sq_id: String = str(sq_id_raw)
		var sq: Dictionary = _squads[sq_id] as Dictionary
		sq["rally_timer_ms"] = maxi(0, int(sq.get("rally_timer_ms", 0)) - dt_ms)
		if int(sq["rally_timer_ms"]) == 0:
			sq["alerted"] = false

		var cmd_id: String = str(sq.get("commander_id", ""))
		var cmd_alive: bool = false
		var cmd_pos: Vector3 = Vector3.ZERO
		if not cmd_id.is_empty() and _unit_state.has(cmd_id):
			var cu: Dictionary = _unit_state[cmd_id] as Dictionary
			if bool(cu.get("alive", false)):
				var cn: Node3D = _get_creature_node(cmd_id)
				if cn != null:
					cmd_alive = true
					cmd_pos = cn.position

		var members: Array = sq.get("member_ids", []) as Array
		var has_assassin: bool = false
		var has_tank: bool = false
		var has_wounded: bool = false
		var alive_members: Array[String] = []
		for mid_raw: Variant in members:
			var mid: String = str(mid_raw)
			if not _unit_state.has(mid):
				continue
			var mu: Dictionary = _unit_state[mid] as Dictionary
			if not bool(mu.get("alive", false)):
				continue
			alive_members.append(mid)
			var role: String = str(mu.get("role", "Warrior"))
			if role == "Assassin":
				has_assassin = true
			elif role == "Tank":
				has_tank = true
			if float(mu["hp"]) < float(mu["max_hp"]) * 0.78:
				has_wounded = true

		var order: String = "patrol"
		if bool(sq.get("alerted", false)):
			if cmd_alive:
				if has_wounded:
					order = "sustain_and_focus"
				elif has_assassin and has_tank:
					order = "anvil_and_flank"
				elif has_assassin:
					order = "flank_and_press"
				elif has_tank:
					order = "shield_wall"
				else:
					order = "focus_target"
			else:
				order = "leaderless_skirmish"

		var prev_order: String = str(sq.get("active_order", "patrol"))
		sq["active_order"] = order
		if cmd_alive and order != prev_order and order != "patrol":
			sq["orders_issued"] = int(sq.get("orders_issued", 0)) + 1
			squad_command_issued.emit(sq_id, cmd_id, order, alive_members)

		for mid_raw: Variant in members:
			var mid: String = str(mid_raw)
			if not _unit_state.has(mid):
				continue
			var mu: Dictionary = _unit_state[mid] as Dictionary
			var buffed: bool = false
			if cmd_alive and bool(mu.get("alive", false)):
				var mn: Node3D = _get_creature_node(mid)
				if mn != null and mn.position.distance_to(cmd_pos) <= COMMANDER_AURA_RADIUS_M:
					buffed = true
			mu["commander_buff_active"] = buffed
			mu["commander_id"] = cmd_id if buffed else ""
			mu["tactical_order"] = order
			var atk_mult: float = 1.0 + (float(COMMANDER_ATK_BONUS_PCT) / 100.0 if buffed else 0.0)
			var def_mult: float = 1.0 + (float(COMMANDER_DEF_BONUS_PCT) / 100.0 if buffed else 0.0)
			mu["effective_atk"] = snappedf(float(mu["atk"]) * atk_mult, 0.1)
			mu["effective_def"] = snappedf(float(mu["def"]) * def_mult, 0.1)
			_unit_state[mid] = mu

		_squads[sq_id] = sq


func _step_squad_role_tactics(
	u: Dictionary,
	pos: Vector3,
	player_pos: Vector3,
	player_fwd_xz: Vector3,
	blinded: bool,
	squad_heals_out: Array[Dictionary]
) -> Dictionary:
	var role: String = str(u.get("role", "Warrior"))
	var rank: String = str(u.get("rank", "Normal"))
	var buff_speed: float = 1.0 + (float(COMMANDER_SPEED_BONUS_PCT) / 100.0 if bool(u.get("commander_buff_active", false)) else 0.0)
	var eff_speed: float = float(u["move_speed"]) * buff_speed * (0.35 if blinded else 1.0)
	var to_p: Vector3 = player_pos - pos
	var hp_xz: Vector3 = Vector3(to_p.x, 0.0, to_p.z)
	var dist_p: float = hp_xz.length()
	var dir_p: Vector3 = hp_xz.normalized() if dist_p > 0.05 else Vector3.FORWARD
	var atk_r: float = float(u["attack_range"])

	# Leaderless wounded Fodder retreats if Commander fell
	if rank == "Fodder" and not bool(u.get("commander_buff_active", false)) and float(u["hp"]) < float(u["max_hp"]) * 0.40:
		var away: Vector3 = -dir_p
		return {"state": "run", "velocity": away * eff_speed * 1.15, "facing_yaw": atan2(away.x, away.z)}

	if blinded:
		return {"state": "patrol", "velocity": Vector3.ZERO, "facing_yaw": atan2(-dir_p.x, -dir_p.z)}

	match role:
		"Assassin":
			# Compute flanking destination behind/lateral to player's facing vector
			var side: float = float(u.get("flank_side", 1.0))
			var right_xz: Vector3 = Vector3(-player_fwd_xz.z, 0.0, player_fwd_xz.x).normalized()
			var flank_offset: Vector3 = (-player_fwd_xz * 0.72 + right_xz * side * 0.69).normalized() * 2.3
			var flank_target: Vector3 = player_pos + flank_offset
			var to_flank: Vector3 = flank_target - pos
			var hf: Vector3 = Vector3(to_flank.x, 0.0, to_flank.z)

			var from_player: Vector3 = Vector3(pos.x - player_pos.x, 0.0, pos.z - player_pos.z)
			var from_p_dir: Vector3 = from_player.normalized() if from_player.length() > 0.05 else -player_fwd_xz
			var flank_dot: float = clampf(player_fwd_xz.dot(from_p_dir), -1.0, 1.0)
			var flank_deg: float = rad_to_deg(acos(flank_dot))
			u["flank_angle_deg"] = snappedf(flank_deg, 0.1)
			u["is_flanking"] = flank_deg >= 85.0

			if dist_p <= atk_r + 0.5 and bool(u["is_flanking"]) and int(u.get("attack_cooldown_ms", 0)) <= 0:
				u["attack_cooldown_ms"] = 1450
				return {"state": "combat_lunge", "velocity": dir_p * eff_speed * 0.6, "facing_yaw": atan2(dir_p.x, dir_p.z)}
			if hf.length() > 0.55:
				var fdir: Vector3 = hf.normalized()
				return {"state": "prowl", "velocity": fdir * eff_speed * 1.18, "facing_yaw": atan2(fdir.x, fdir.z)}
			if int(u.get("attack_cooldown_ms", 0)) <= 0 and dist_p <= atk_r + 0.55:
				u["attack_cooldown_ms"] = 1450
				return {"state": "combat_lunge", "velocity": Vector3.ZERO, "facing_yaw": atan2(dir_p.x, dir_p.z)}
			return {"state": "prowl", "velocity": Vector3.ZERO, "facing_yaw": atan2(dir_p.x, dir_p.z)}

		"Tank":
			# Hold shield line directly in front of player
			var guard_pt: Vector3 = player_pos + player_fwd_xz * 2.3
			var to_g: Vector3 = guard_pt - pos
			var hg: Vector3 = Vector3(to_g.x, 0.0, to_g.z)
			if hg.length() > 0.7:
				var gdir: Vector3 = hg.normalized()
				return {"state": "walk", "velocity": gdir * eff_speed, "facing_yaw": atan2(dir_p.x, dir_p.z)}
			if int(u.get("attack_cooldown_ms", 0)) <= 0 and dist_p <= atk_r + 0.4:
				u["attack_cooldown_ms"] = 2100
				return {"state": "combat_lunge", "velocity": Vector3.ZERO, "facing_yaw": atan2(dir_p.x, dir_p.z)}
			return {"state": "guard_shield", "velocity": Vector3.ZERO, "facing_yaw": atan2(dir_p.x, dir_p.z)}

		"Healer":
			# Scan squad for wounded ally and heal when off cooldown
			var sq_id: String = str(u.get("squad_id", ""))
			if int(u.get("heal_cooldown_ms", 0)) <= 0 and _squads.has(sq_id):
				var best_ally_id: String = ""
				var lowest_ratio: float = 0.78
				for mid_raw: Variant in ((_squads[sq_id] as Dictionary).get("member_ids", []) as Array):
					var mid: String = str(mid_raw)
					if not _unit_state.has(mid):
						continue
					var au: Dictionary = _unit_state[mid] as Dictionary
					if not bool(au.get("alive", false)):
						continue
					var ratio: float = float(au["hp"]) / maxf(1.0, float(au["max_hp"]))
					if ratio < lowest_ratio:
						lowest_ratio = ratio
						best_ally_id = mid
				if not best_ally_id.is_empty():
					var target_u: Dictionary = _unit_state[best_ally_id] as Dictionary
					var heal_amt: float = snappedf(float(target_u["max_hp"]) * 0.22, 1.0)
					target_u["hp"] = minf(float(target_u["max_hp"]), float(target_u["hp"]) + heal_amt)
					_unit_state[best_ally_id] = target_u
					if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("apply_creature_state_override"):
						_npc_ecology.call("apply_creature_state_override", best_ally_id, {"hp": float(target_u["hp"])})
					u["heal_cooldown_ms"] = 4500
					u["heal_casts"] = int(u.get("heal_casts", 0)) + 1
					squad_heals_out.append({
						"healer_id": str(u["id"]),
						"target_id": best_ally_id,
						"heal_amount": heal_amt,
						"target_hp": float(target_u["hp"]),
					})
					if _hud != null and is_instance_valid(_hud) and _hud.has_method("spawn_world_popup"):
						var tn: Node3D = _get_creature_node(best_ally_id)
						if tn != null:
							_hud.call("spawn_world_popup", tn.position + Vector3(0.0, 1.6, 0.0), "+%d" % int(round(heal_amt)), Color(0.45, 0.96, 0.56, 1.0), 1.1)
			# Maintain backline distance 7.5..10.5m
			if dist_p < 6.5:
				var back: Vector3 = -dir_p
				return {"state": "backstep", "velocity": back * eff_speed * 0.90, "facing_yaw": atan2(dir_p.x, dir_p.z)}
			return {"state": "signal", "velocity": Vector3.ZERO, "facing_yaw": atan2(dir_p.x, dir_p.z)}

		"Ranger":
			if dist_p < 7.0:
				var back: Vector3 = -dir_p
				return {"state": "backstep", "velocity": back * eff_speed, "facing_yaw": atan2(dir_p.x, dir_p.z)}
			if dist_p > 13.5:
				return {"state": "trot", "velocity": dir_p * eff_speed, "facing_yaw": atan2(dir_p.x, dir_p.z)}
			if int(u.get("attack_cooldown_ms", 0)) <= 0:
				u["attack_cooldown_ms"] = 2000
			return {"state": "draw_bow", "velocity": Vector3.ZERO, "facing_yaw": atan2(dir_p.x, dir_p.z)}

		"Mage":
			if dist_p < 6.5:
				var back: Vector3 = -dir_p
				return {"state": "backstep", "velocity": back * eff_speed * 0.9, "facing_yaw": atan2(dir_p.x, dir_p.z)}
			if dist_p > 12.5:
				return {"state": "walk", "velocity": dir_p * eff_speed * 0.9, "facing_yaw": atan2(dir_p.x, dir_p.z)}
			if int(u.get("attack_cooldown_ms", 0)) <= 0:
				u["attack_cooldown_ms"] = 2200
			return {"state": "signal", "velocity": Vector3.ZERO, "facing_yaw": atan2(dir_p.x, dir_p.z)}

		_:
			# Warrior frontline pressure
			if dist_p <= atk_r:
				if int(u.get("attack_cooldown_ms", 0)) <= 0:
					u["attack_cooldown_ms"] = 1650
					return {"state": "combat_lunge", "velocity": Vector3.ZERO, "facing_yaw": atan2(dir_p.x, dir_p.z)}
				return {"state": "prowl", "velocity": Vector3.ZERO, "facing_yaw": atan2(dir_p.x, dir_p.z)}
			return {"state": "run", "velocity": dir_p * eff_speed * 1.12, "facing_yaw": atan2(dir_p.x, dir_p.z)}


func _alert_squad(squad_id: String, caller_id: String) -> void:
	if squad_id.is_empty() or not _squads.has(squad_id):
		return
	var sq: Dictionary = _squads[squad_id] as Dictionary
	sq["alerted"] = true
	sq["rally_timer_ms"] = 12000
	sq["alert_caller_id"] = caller_id
	_squads[squad_id] = sq
	if _npc_ecology != null and is_instance_valid(_npc_ecology):
		if _npc_ecology.has_method("get_monster_lair_state"):
			var lm: Dictionary = _npc_ecology.call("get_monster_lair_state", squad_id) as Dictionary
			if not lm.is_empty() and not bool(lm.get("alarm_active", false)) and _npc_ecology.has_method("_propagate_lair_alarm"):
				_npc_ecology.call("_propagate_lair_alarm", squad_id, caller_id, _last_player_pos)
	for mid_raw: Variant in (sq.get("member_ids", []) as Array):
		var mid: String = str(mid_raw)
		if _unit_state.has(mid):
			var mu: Dictionary = _unit_state[mid] as Dictionary
			mu["aggro_timer_ms"] = maxi(int(mu.get("aggro_timer_ms", 0)), 10000)
			_unit_state[mid] = mu


func _is_squad_alerted(squad_id: String) -> bool:
	if squad_id.is_empty() or not _squads.has(squad_id):
		return false
	return bool((_squads[squad_id] as Dictionary).get("alerted", false))


func _find_nearest_lit_campfire(pos: Vector3, max_dist: float) -> Dictionary:
	var best_d: float = max_dist
	var best: Dictionary = {}
	for cid_raw: Variant in _campfires.keys():
		var cf: Dictionary = _campfires[cid_raw] as Dictionary
		if not bool(cf.get("lit", false)):
			continue
		var d: float = pos.distance_to(cf["pos"] as Vector3)
		if d <= best_d:
			best_d = d
			best = cf
	return best


# =============================================================================
# 3. Clade Dignity Gating & Audit API
# =============================================================================

func is_state_allowed_for_clade(clade: String, state_name: String) -> bool:
	var nc: String = clade.strip_edges().to_lower()
	var ns: String = state_name.strip_edges().to_lower()
	if CLADE_FORBIDDEN_STATES.has(nc):
		if (CLADE_FORBIDDEN_STATES[nc] as Array).has(ns):
			return false
	return true


func try_force_creature_action(creature_id: String, action_name: String) -> Dictionary:
	if not _unit_state.has(creature_id):
		return {"ok": false, "reason": "unknown_creature", "creature_id": creature_id}
	var u: Dictionary = _unit_state[creature_id] as Dictionary
	var clade: String = str(u.get("clade", "pack_hostile"))
	if not is_state_allowed_for_clade(clade, action_name):
		_dignity_violations_blocked += 1
		return {
			"ok": false,
			"reason": "dignity_gate_rejected",
			"creature_id": creature_id,
			"clade": clade,
			"rejected_action": action_name,
		}
	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("apply_creature_state_override"):
		var ov: Dictionary = _npc_ecology.call("apply_creature_state_override", creature_id, {
			"emergent_state": action_name,
			"strict_dignity_reject": true,
		}) as Dictionary
		if not bool(ov.get("ok", false)):
			_dignity_violations_blocked += 1
			return ov
		u["ecology_state"] = str(ov.get("emergent_state", action_name))
		u["active_primitive"] = str(ov.get("active_primitive", action_name))
		_unit_state[creature_id] = u
		_record_state_history(creature_id, str(u["ecology_state"]))
		return ov
	return {"ok": true, "creature_id": creature_id, "emergent_state": action_name}


func audit_clade_dignity() -> Dictionary:
	var violations: Array[Dictionary] = []
	for cid_raw: Variant in _unit_state.keys():
		var cid: String = str(cid_raw)
		var u: Dictionary = _unit_state[cid] as Dictionary
		var clade: String = str(u.get("clade", ""))
		var hist: Array = _state_history.get(cid, []) as Array
		for st_raw: Variant in hist:
			var st: String = str(st_raw)
			if not is_state_allowed_for_clade(clade, st):
				violations.append({"creature_id": cid, "clade": clade, "state": st})
		var act_p: String = str(u.get("active_primitive", ""))
		if not is_state_allowed_for_clade(clade, act_p):
			violations.append({"creature_id": cid, "clade": clade, "primitive": act_p})
	return {
		"ok": violations.is_empty(),
		"violation_count": violations.size(),
		"violations": violations,
		"blocked_attempts": _dignity_violations_blocked,
	}


func _dignified_fallback_state(clade: String, species_id: String) -> String:
	if clade == "apex":
		return "wing_mantle" if (species_id.contains("drake") or species_id.contains("dragon")) else "territorial_roar"
	if clade == "construct":
		return "hydraulic_brace"
	if clade == "herbivore":
		return "ear_flick_alert"
	return "patrol"


# =============================================================================
# 4. Tactile Melee Combos ([1]), Mid-Combat Weapon Swap (WP-AC30), Elemental Staff Synergies & Loot
# =============================================================================

static func resolve_weapon_combat_profile(
	weapon_class_or_item: String,
	offhand_class: String = ""
) -> Dictionary:
	var raw_w: String = weapon_class_or_item.strip_edges().to_lower()
	var raw_o: String = offhand_class.strip_edges().to_lower()
	var catalog: Dictionary = Armory.profile(raw_w)
	if not catalog.is_empty():
		raw_w = str(catalog.get("combat_set", ""))
		if raw_w.is_empty():
			return {}
	if str(Armory.profile(raw_o).get("kind", "")) == "shield":
		raw_o = "shield"
	if WEAPON_CLASS_COMBAT_PROFILES.has(raw_w):
		var exact: Dictionary = (WEAPON_CLASS_COMBAT_PROFILES[raw_w] as Dictionary).duplicate(true)
		if raw_w == "1h_sword":
			if raw_o.contains("shield") or raw_o.contains("buckler"):
				return (WEAPON_CLASS_COMBAT_PROFILES["sword_shield"] as Dictionary).duplicate(true)
			if raw_o.contains("wand") or raw_o.contains("magic") or raw_o.contains("focus") or raw_o.contains("spell"):
				return (WEAPON_CLASS_COMBAT_PROFILES["hybrid_spellsword"] as Dictionary).duplicate(true)
		return exact

	var resolved_id: String = ""
	if raw_w.is_empty() or raw_w == "empty" or raw_w == "none" or raw_w == "fist" or raw_w == "bare":
		resolved_id = "unarmed"
	elif raw_w.contains("greatsword") or raw_w.contains("claymore") or raw_w.contains("zweihander") or raw_w == "2h_sword":
		resolved_id = "2h_greatsword"
	elif raw_w.contains("hammer") or raw_w.contains("maul") or raw_w.contains("mace_2h") or raw_w.contains("warhammer"):
		resolved_id = "2h_hammer"
	elif raw_w.contains("spear") or raw_w.contains("halberd") or raw_w.contains("glaive") or raw_w.contains("lance") or raw_w.contains("polearm"):
		resolved_id = "polearm_spear"
	elif raw_w.contains("dagger") or raw_w.contains("knife") or raw_w.contains("dual"):
		resolved_id = "dagger_dual"
	elif raw_w.contains("axe") or raw_w.contains("hatchet") or raw_w.contains("pickaxe"):
		resolved_id = "1h_axe"
	elif raw_w.contains("shield") or raw_w.contains("buckler"):
		resolved_id = "sword_shield"
	elif raw_w.contains("bow") or raw_w.contains("crossbow") or raw_w.contains("longbow"):
		resolved_id = "bow_ranged"
	elif raw_w.contains("quarterstaff") or raw_w.contains("bo_staff") or raw_w == "staff_melee":
		resolved_id = "staff_melee"
	elif raw_w.contains("wand") or raw_w.contains("scepter"):
		resolved_id = "magic_wand"
	elif raw_w.contains("staff"):
		resolved_id = "magic_staff"
	elif raw_w.contains("arcane") or raw_w.contains("spell") or raw_w.contains("focus") or raw_w.contains("magic_hand"):
		resolved_id = "magic_hands"
	elif raw_w.contains("spellsword") or raw_w.contains("hybrid"):
		resolved_id = "hybrid_spellsword"
	elif raw_w.contains("sword") or raw_w.contains("blade") or raw_w.contains("saber") or raw_w.contains("rapier"):
		if raw_o.contains("shield") or raw_o.contains("buckler"):
			resolved_id = "sword_shield"
		elif raw_o.contains("wand") or raw_o.contains("magic") or raw_o.contains("focus") or raw_o.contains("spell"):
			resolved_id = "hybrid_spellsword"
		else:
			resolved_id = "1h_sword"
	else:
		return {}

	return (WEAPON_CLASS_COMBAT_PROFILES[resolved_id] as Dictionary).duplicate(true)


func get_active_player_weapon_state() -> Dictionary:
	var out: Dictionary = _active_player_weapon.duplicate(true)
	var cset: String = str(out.get("combat_set_id", "1h_sword"))
	out["profile"] = (WEAPON_CLASS_COMBAT_PROFILES.get(cset, {}) as Dictionary).duplicate(true)
	out["kind"] = _active_weapon_kind()
	return out


func get_weapon_swap_history() -> Array[Dictionary]:
	return _weapon_swap_history.duplicate(true)


func configure_weapon_actions(ammo_inventory: Dictionary, player_node: Node = null, viewmodel: Node = null) -> void:
	_ammunition.bind_inventory(ammo_inventory)
	_weapon_player = player_node
	_weapon_viewmodel = viewmodel if is_instance_valid(viewmodel) else player_node


func get_weapon_action_state() -> Dictionary:
	var kind: String = _active_weapon_kind()
	var ammo_id: String = Ammunition.BOLT if kind == "crossbow" else (Ammunition.ARROW if kind == "bow" else "")
	var loaded: bool = kind == "crossbow" and _weapon_actions.loaded_instances.has(_active_weapon_instance())
	var state: String = "idle"
	if _weapon_actions.reload_s > 0.0:
		state = "reloading"
	elif _weapon_actions.drawing:
		state = "drawing"
	elif _weapon_actions.guarding:
		state = "guarding"
	elif _weapon_actions.aim_held:
		state = "aiming"
	return {
		"kind": kind, "state": state, "ammo_id": ammo_id, "ammo_count": _ammunition.count(ammo_id),
		"loaded": loaded, "draw_fraction": _weapon_actions.charge(), "guarding": _weapon_actions.guarding,
		"parry_remaining_s": _weapon_actions.parry_s, "reload_remaining_s": _weapon_actions.reload_s,
		"recovery_s": _weapon_actions.recovery_s, "projectile_count": _ammunition.active_count(),
		"spell_projectile_count": _active_spell_projectiles.size(),
		"spell_zone_count": _active_spell_zones.size(),
	}


func get_active_spell_projectiles() -> Array[Dictionary]:
	return _active_spell_projectiles.duplicate(true)


func get_active_spell_zones() -> Array[Dictionary]:
	return _active_spell_zones.duplicate(true)


func step_weapon_actions(delta: float) -> Array[Dictionary]:
	var dt: float = clampf(delta, 0.0, 0.10)
	if dt <= 0.0:
		return []
	if _weapon_actions.step(dt):
		_weapon_actions.reload_s = 0.0
		if _active_weapon_kind() == "crossbow" and _ammunition.consume(Ammunition.BOLT):
			_weapon_actions.loaded_instances[_active_weapon_instance()] = true
			_play_weapon_visual("reload")
			_play_sfx("ui_click", _last_player_pos)
		else:
			_play_weapon_visual("cancel")
	elif _weapon_actions.reload_s > 0.0:
		_play_weapon_visual("reload", 1.0 - _weapon_actions.reload_s / WeaponCombat.CROSSBOW_RELOAD_S)
	elif _weapon_actions.drawing:
		_play_weapon_visual("draw", _weapon_actions.charge())
	var reports: Array[Dictionary] = []
	for impact: Dictionary in _ammunition.step(self, dt, _weapon_player):
		reports.append(_resolve_projectile_impact(impact))
	var spell_reports: Array[Dictionary] = _step_spell_projectiles(dt)
	for sr: Dictionary in spell_reports:
		reports.append(sr)
	_step_spell_zones(dt)
	return reports


func sync_weapon_action_visuals() -> void:
	if _active_weapon_kind() != "crossbow":
		return
	if _weapon_actions.reload_s > 0.0:
		_play_weapon_visual("reload", 1.0 - _weapon_actions.reload_s / WeaponCombat.CROSSBOW_RELOAD_S)
	elif _weapon_actions.loaded_instances.has(_active_weapon_instance()):
		_play_weapon_visual("reload")
	else:
		_play_weapon_visual("unload")


func handle_weapon_action(
	action: String, origin: Vector3, forward: Vector3, player_node: Node = null, avatar_rig: AvatarRig = null
) -> Dictionary:
	var actor: Node = player_node if is_instance_valid(player_node) else _weapon_player
	var kind: String = _active_weapon_kind()
	if action == "cancel":
		_weapon_actions.cancel()
		_play_weapon_visual("cancel")
		sync_weapon_action_visuals()
		return {"ok": true, "action": "cancel"}
	if action == "alternate_release":
		if _weapon_actions.guarding:
			_weapon_actions.set_guard(false)
			_play_weapon_visual("guard", 0.0)
		if _weapon_actions.aim_held:
			_weapon_actions.aim_held = false
			_play_weapon_visual("aim", 0.0)
		return {"ok": true, "action": "alternate_release"}
	if action == "alternate_press":
		if _has_combat_shield():
			if _weapon_actions.recovery_s > 0.0:
				return {"ok": false, "reason": "weapon_recovery"}
			if not _weapon_actions.guarding:
				_weapon_actions.set_guard(true)
				_play_weapon_visual("guard")
				_play_sfx("shield_raise", origin)
			return {"ok": true, "action": "guard"}
		if kind in ["bow", "crossbow", "staff", "wand"]:
			_weapon_actions.aim_held = true
			_play_weapon_visual("aim")
			return {"ok": true, "action": "aim"}
		action = "heavy"
	if action == "primary_release":
		if kind == "bow" and _weapon_actions.drawing:
			return _release_bow(origin, forward)
		return {"ok": true, "action": "primary_release"}
	if action not in ["primary_press", "reload", "heavy", "thrust", "bash"]:
		return {"ok": false, "reason": "unknown_weapon_action"}
	if kind in ["tool", "instrument"]:
		return {"ok": false, "reason": "noncombat_item"}
	if _weapon_actions.recovery_s > 0.0:
		return {"ok": false, "reason": "weapon_recovery", "remaining_s": _weapon_actions.recovery_s}
	if action == "reload":
		return _start_crossbow_reload() if kind == "crossbow" else {"ok": false, "reason": "weapon_cannot_reload"}
	if kind == "bow":
		if _ammunition.count(Ammunition.ARROW) < 1:
			return {"ok": false, "reason": "no_ammo", "ammo_id": Ammunition.ARROW, "ammo_count": 0}
		if not _weapon_actions.drawing:
			_weapon_actions.drawing = true
			_weapon_actions.draw_s = 0.0
			_play_weapon_visual("draw", 0.0)
			_play_sfx("bow_creak", origin)
		return {"ok": true, "action": "bow_draw"}
	if kind == "crossbow":
		if not _weapon_actions.loaded_instances.has(_active_weapon_instance()):
			return _start_crossbow_reload()
		return _launch_projectile(Ammunition.BOLT, origin, forward, 68.0, 1.45)
	if kind in ["staff", "wand"]:
		return _cast_equipped_staff(origin, forward, actor)
	if action == "bash" and not _has_combat_shield():
		return {"ok": false, "reason": "no_shield"}
	var combat_set: String = str(_active_player_weapon["combat_set_id"])
	var request: String = "bash" if kind == "shield" or _weapon_actions.guarding else action
	var move: Dictionary = WeaponCombat.melee_move(combat_set, request, kind)
	_weapon_actions.recovery_s = float(move["recovery"])
	_weapon_actions.parry_s = 0.0
	_play_weapon_visual(str(move["action"]))
	return perform_weapon_attack(origin, forward, actor, avatar_rig, -1, move)


func _active_weapon_kind() -> String:
	var item_id: String = str(_active_player_weapon.get("item_id", "sword"))
	var catalog: Dictionary = Armory.profile(item_id)
	if not catalog.is_empty():
		if str(catalog.get("combat_set", "")) == "staff_melee":
			return "melee"
		return str(catalog.get("kind", "melee"))
	match str(_active_player_weapon.get("combat_set_id", "1h_sword")):
		"bow_ranged":
			var item_class: String = str(_active_player_weapon.get("weapon_class", ""))
			return "crossbow" if item_id.contains("crossbow") or item_class.contains("crossbow") else "bow"
		"magic_staff", "magic_hands":
			return "staff"
		"magic_wand":
			return "wand"
		"sword_shield":
			return "shield" if item_id.contains("shield") or item_id.contains("buckler") else "melee"
	return "melee"


func _active_weapon_instance() -> String:
	return str(_active_player_weapon["instance_id"])


func _has_combat_shield() -> bool:
	var combat_set: String = str(_active_player_weapon["combat_set_id"])
	if combat_set == "sword_shield":
		return true
	if combat_set not in ["1h_sword", "1h_axe", "unarmed"]:
		return false
	var off_item: String = str(_active_player_weapon["offhand_item_id"])
	var off_class: String = str(_active_player_weapon["offhand_weapon_class"])
	return off_class == "shield" or str(Armory.profile(off_item).get("kind", "")) == "shield"


func _play_weapon_visual(action: String, amount: float = 1.0) -> void:
	if is_instance_valid(_weapon_viewmodel) and _weapon_viewmodel.has_method("play_catalog_action"):
		_weapon_viewmodel.call("play_catalog_action", action, amount)


func _equipped_weapon_power() -> float:
	return maxf(0.0, float(weapon_power.call())) if weapon_power.is_valid() else 0.0


func _start_crossbow_reload() -> Dictionary:
	if _weapon_actions.loaded_instances.has(_active_weapon_instance()):
		return {"ok": false, "reason": "crossbow_loaded"}
	if _weapon_actions.reload_s > 0.0:
		return {"ok": false, "reason": "crossbow_reloading", "remaining_s": _weapon_actions.reload_s}
	if _ammunition.count(Ammunition.BOLT) < 1:
		return {"ok": false, "reason": "no_ammo", "ammo_id": Ammunition.BOLT, "ammo_count": 0}
	_weapon_actions.reload_s = WeaponCombat.CROSSBOW_RELOAD_S
	_play_weapon_visual("reload", 0.0)
	_play_sfx("crossbow_crank", _last_player_pos)
	return {"ok": true, "action": "crossbow_reload", "reload_s": WeaponCombat.CROSSBOW_RELOAD_S}


func _release_bow(origin: Vector3, forward: Vector3) -> Dictionary:
	var shot_charge: float = _weapon_actions.charge()
	var draw_s: float = _weapon_actions.draw_s
	_weapon_actions.drawing = false
	_weapon_actions.draw_s = 0.0
	if draw_s < WeaponCombat.BOW_MIN_DRAW_S:
		_play_weapon_visual("cancel")
		if _weapon_actions.aim_held:
			_play_weapon_visual("aim")
		return {"ok": false, "reason": "bow_draw_too_short"}
	var report: Dictionary = _launch_projectile(
		Ammunition.ARROW, origin, forward, lerpf(16.0, 51.0, shot_charge), lerpf(0.50, 1.18, shot_charge)
	)
	if not bool(report["ok"]):
		_play_weapon_visual("cancel")
		if _weapon_actions.aim_held:
			_play_weapon_visual("aim")
	report["charge"] = shot_charge
	return report


func _launch_projectile(
	item: String, origin: Vector3, forward: Vector3, speed: float, power: float
) -> Dictionary:
	if not origin.is_finite() or not forward.is_finite() or forward.is_zero_approx():
		return {"ok": false, "reason": "invalid_weapon_aim"}
	if not _ammunition.can_launch(self):
		return {"ok": false, "reason": "projectile_unavailable"}
	var is_bolt: bool = item == Ammunition.BOLT
	if is_bolt:
		_weapon_actions.loaded_instances.erase(_active_weapon_instance())
	elif not _ammunition.consume(item):
		return {"ok": false, "reason": "no_ammo", "ammo_id": item, "ammo_count": 0}
	var damage: float = (22.0 + _resolve_hero_atk() * 0.55 + _equipped_weapon_power()) * power
	var projectile_id: int = _ammunition.launch(self, item, origin, forward.normalized() * speed, damage, _active_player_weapon)
	_weapon_actions.recovery_s = 0.28 if is_bolt else 0.19
	_play_weapon_visual("fire" if is_bolt else "release")
	_play_sfx("crossbow_snap" if is_bolt else "bow_release", origin)
	if _vfx_pool != null and is_instance_valid(_vfx_pool) and _vfx_pool.has_method("spawn_combat_actor"):
		_vfx_pool.call("spawn_combat_actor", "bolt_streak" if is_bolt else "bow_trail", origin, forward.normalized(), {
			"length": clampf(speed * 0.16, 4.0, 12.0),
			"element": "martial",
			"vfx_tier": 1,
		})
	return {
		"ok": true, "action": "crossbow_fire" if is_bolt else "bow_release",
		"projectile_id": projectile_id, "ammo_id": item, "speed_mps": speed, "hit_count": 0,
		"recovery_s": _weapon_actions.recovery_s,
	}


func _cast_equipped_staff(origin: Vector3, forward: Vector3, actor: Node) -> Dictionary:
	if not origin.is_finite() or not forward.is_finite() or forward.is_zero_approx():
		return {"ok": false, "reason": "invalid_weapon_aim"}
	var item_id: String = str(_active_player_weapon["item_id"])
	var catalog: Dictionary = Armory.profile(item_id)
	var raw_elem: String = str(catalog.get("element", "")).strip_edges().to_lower()
	var element: String = str(SPELL_SCHOOL_ALIASES.get(raw_elem, ""))
	if element.is_empty():
		match item_id:
			"water_staff", "c9_wpn_tidalshell_nautilus_staff":
				element = "water"
			"fire_staff", "c6_mhg_wep_magmacore_staff":
				element = "fire"
			"ice_staff", "frost_staff", "c9_wpn_azurecluster_geode_staff":
				element = "frost"
			"lightning_staff", "c6_mhg_wep_lantern_shark_staff":
				element = "lightning"
			"c11_mhg_burrower_amethyst_staff":
				element = "earth"
			"c4_mf_wep_jade_pestle_censer_wand":
				element = "nature"
			"c6_mhg_wep_gloomglow_medusa_staff":
				element = "shadow"
			"c9_wpn_silvermirror_moonwood_staff", "c3_as_wep_meteoric_silver_quarterstaff":
				element = "holy"
			_:
				element = "arcane"
	var spell_delivery: String = str(catalog.get("spell_delivery", "")).strip_edges().to_lower()
	var is_wand: bool = _active_weapon_kind() == "wand"
	var cost: int = 9 if is_wand else 14
	if staff_mana_spender.is_valid():
		if not bool(staff_mana_spender.call(cost)):
			return {"ok": false, "reason": "low_mana"}
	else:
		var mana: int = get_player_mana()
		if mana < cost:
			return {"ok": false, "reason": "low_mana"}
		set_player_mana(mana - cost)
	_weapon_actions.recovery_s = 0.27 if is_wand else 0.42
	_play_weapon_visual("cast")
	var cast_end: Vector3 = origin + forward.normalized() * (13.0 if is_wand else 17.0)
	var contact: Dictionary = Ammunition.trace(self, origin, cast_end, actor)
	var target_ids: Array[String] = []
	if not contact.is_empty():
		cast_end = contact["position"]
		var body: Object = contact["collider"]
		if is_instance_valid(body) and body.has_meta("weapon_target_id"):
			target_ids.append(str(body.get_meta("weapon_target_id")))
	var cast_meta: Dictionary = {
		"spell_delivery": spell_delivery,
		"cast_point": cast_end,
		"item_id": item_id,
		"is_wand": is_wand,
		"raw_element": raw_elem if not raw_elem.is_empty() else element,
	}
	var report: Dictionary = cast_elemental_staff(element, origin, forward, actor, target_ids, _equipped_weapon_power(), cast_meta)
	report["cast_point"] = cast_end
	report["mana_cost"] = cost
	report["recovery_s"] = _weapon_actions.recovery_s
	return report


func _attach_weapon_hurtbox(creature_id: String, creature: Node3D, alive: bool) -> void:
	var box := Area3D.new()
	box.name = "WeaponHurtbox"
	box.set_meta("weapon_target_id", creature_id)
	box.collision_layer = Ammunition.CREATURE_HURTBOX_LAYER if alive else 0
	box.collision_mask = 0
	box.monitoring = false
	box.monitorable = false
	box.input_ray_pickable = false
	var height: float = clampf(float(creature.get_meta("body_height_m", 1.35)), 0.25, 16.0)
	var length: float = clampf(float(creature.get_meta("body_length_m", 0.75)), 0.25, 20.0)
	var biped: bool = str(creature.get_meta("archetype", "")) == "biped"
	var shape := BoxShape3D.new()
	shape.size = Vector3(
		maxf(0.24, height * (0.45 if biped else 0.64)),
		height * 0.92,
		maxf(0.26, minf(length, height * 0.55)) if biped else length * 0.82
	)
	var collision := CollisionShape3D.new()
	collision.shape = shape
	box.add_child(collision)
	box.position.y = height * 0.51
	creature.add_child(box)
	_weapon_hurtboxes[creature_id] = box


func _sync_weapon_hurtbox(u: Dictionary) -> void:
	var box: Area3D = _weapon_hurtboxes.get(str(u["id"]))
	if is_instance_valid(box):
		var active: bool = bool(u["alive"]) and str(u["disposition"]) == "hostile"
		box.set_deferred("collision_layer", Ammunition.CREATURE_HURTBOX_LAYER if active else 0)


func _weapon_melee_targets(origin: Vector3, forward: Vector3, move: Dictionary, actor: Node) -> Array[String]:
	var candidates: Array[Dictionary] = []
	for cid: String in _unit_state:
		var u: Dictionary = _unit_state[cid]
		if not bool(u["alive"]) or str(u["disposition"]) != "hostile":
			continue
		var c_node: Node3D = _get_creature_node(cid)
		if c_node == null:
			continue
		var c_pos: Vector3 = _get_creature_pos(cid)
		var horiz := Vector3(c_pos.x - origin.x, 0.0, c_pos.z - origin.z)
		var distance: float = horiz.length()
		if distance > float(move["reach"]) or (distance > 0.05 and forward.dot(horiz / distance) < float(move["min_dot"])):
			continue
		var height: float = float(c_node.get_meta("body_height_m", 1.35))
		if origin.y > c_pos.y + height + 0.62 or origin.y < c_pos.y - 0.62:
			continue
		var contact := Vector3(c_pos.x, clampf(origin.y, c_pos.y + 0.07, c_pos.y + height * 0.94), c_pos.z)
		if not Ammunition.trace(self, origin, contact, actor, false).is_empty():
			continue
		candidates.append({"id": cid, "distance": distance})
	candidates.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return a["id"] < b["id"] if a["distance"] == b["distance"] else a["distance"] < b["distance"]
	)
	var targets: Array[String] = []
	for i: int in range(mini(candidates.size(), int(move["max_targets"]))):
		targets.append(str(candidates[i]["id"]))
	return targets


func _apply_weapon_wound(
	u: Dictionary, damage: float, stun_s: float, pos: Vector3, push: Vector3, knockback: Vector3
) -> Dictionary:
	var id: String = str(u["id"])
	var hp: float = maxf(0.0, float(u["hp"]) - damage)
	u["hp"] = hp
	u["aggro_timer_ms"] = maxi(int(u["aggro_timer_ms"]), 10000)
	u["stun_timer_ms"] = maxi(int(u["stun_timer_ms"]), roundi(stun_s * 1000.0))
	u["telegraph_remaining_ms"] = 0
	var defeated: bool = hp <= 0.0
	var yielded: bool = false
	if defeated:
		u["alive"] = false
	elif _can_yield_for_naming(u):
		u["defeat_yield_eligible"] = true
		u["yielded"] = true
		yielded = true
	_unit_state[id] = u
	var pushed: Vector3 = pos + push
	pushed.y = (u["home_pos"] as Vector3).y
	_push_combat_state_to_ecology(u, pushed, knockback, "death" if defeated else "stagger", not defeated)
	var loot: Dictionary = _grant_creature_loot(u, pos) if defeated else {}
	return {"hp_remaining": hp, "defeated": defeated, "yielded": yielded, "loot": loot}


func _can_yield_for_naming(u: Dictionary) -> bool:
	return (
		str(u["id"]) != HUNT_TARGET_ID and float(u["hp"]) <= float(u["max_hp"]) * 0.30
		and not bool(u["evolved"]) and _is_evolvable_species(str(u["species_id"]))
	)


func _resolve_projectile_impact(impact: Dictionary) -> Dictionary:
	var cid: String = str(impact["creature_id"])
	var u: Dictionary = _unit_state.get(cid, {})
	var point: Vector3 = impact["position"]
	var report: Dictionary = impact.duplicate()
	report.erase("damage")
	report["ok"] = true
	report["action"] = "projectile_impact"
	report["hit_kind"] = "world" if cid.is_empty() else "creature"
	report["hit_count"] = 0
	report["hits"] = []
	report["defeated_ids"] = []
	report["loot_events"] = []
	if not u.is_empty() and bool(u["alive"]) and str(u["disposition"]) == "hostile":
		var bolt: bool = str(impact["ammo_id"]) == Ammunition.BOLT
		var dir: Vector3 = impact["direction"]
		var horizontal := Vector3(dir.x, 0.0, dir.z).normalized()
		var eff_def: float = float(u.get("effective_def", u.get("def", 10.0)))
		var damage: float = maxf(2.0, snappedf(float(impact["damage"]) - eff_def * (0.14 if bolt else 0.22), 0.1))
		var stun: float = 0.46 if bolt else 0.25
		var wound: Dictionary = _apply_weapon_wound(u, damage, stun, _get_creature_pos(cid), horizontal * 0.13, horizontal * 2.5)
		report["hit_count"] = 1
		report["damage"] = damage
		report["hits"] = [{
			"creature_id": cid, "name_zh": str(u["name_zh"]), "damage": damage, "stagger_s": stun,
			"hp_remaining": wound["hp_remaining"], "max_hp": float(u["max_hp"]), "defeated": wound["defeated"],
		}]
		if bool(wound["defeated"]):
			report["defeated_ids"] = [cid]
			report["loot_events"] = [wound["loot"]]
		if _vfx_pool != null and is_instance_valid(_vfx_pool):
			var hit_cnode: Node3D = _get_creature_node(cid)
			if hit_cnode != null and _vfx_pool.has_method("flash_target_hit"):
				_vfx_pool.call("flash_target_hit", hit_cnode, Color(1.0, 0.94, 0.72, 1.0), 0.09)
			if _vfx_pool.has_method("spawn_mundane_impact"):
				_vfx_pool.call("spawn_mundane_impact", "flesh", point, -horizontal, horizontal, 0.82)
			elif _vfx_pool.has_method("spawn_combat_actor"):
				_vfx_pool.call("spawn_combat_actor", "hitspark_star", point, horizontal, {"element": "martial", "vfx_tier": 1, "radius": 0.56})
		_emit_directional_popup(point, "-%d" % roundi(damage), Vector3.UP, Color(1.0, 0.95, 0.82), 1.1, false, _weapon_player)
		combat_hit_resolved.emit(report)
	var impact_is_bolt: bool = str(impact.get("ammo_id", "")) == Ammunition.BOLT
	_play_sfx("bolt_thunk" if impact_is_bolt else "arrow_thunk", point)
	weapon_projectile_impact.emit(report)
	return report


func _resolve_creature_attack_profile(attacker_id: String, strike_meta: Dictionary = {}) -> Dictionary:
	var u: Dictionary = _unit_state.get(attacker_id, {}) as Dictionary
	var sp: String = str(strike_meta.get("species_id", u.get("species_id", ""))).strip_edges().to_lower()
	var role: String = str(strike_meta.get("role", u.get("role", "Warrior")))
	var base_prof: Dictionary = {}
	if SPECIES_ATTACK_STATUS_PROFILES.has(sp):
		base_prof = (SPECIES_ATTACK_STATUS_PROFILES[sp] as Dictionary).duplicate()
	else:
		var canon: String = _canonical_species_key(sp)
		if SPECIES_ATTACK_STATUS_PROFILES.has(canon):
			base_prof = (SPECIES_ATTACK_STATUS_PROFILES[canon] as Dictionary).duplicate()
	var status_tag: String = str(strike_meta.get("status_tag", base_prof.get("status_tag", "")))
	var secondary_tag: String = str(strike_meta.get("secondary_status_tag", base_prof.get("secondary_status_tag", "")))
	var attack_elem: String = str(strike_meta.get("element", base_prof.get("element", "physical")))
	if status_tag.is_empty():
		match role:
			"Mage":
				status_tag = "shocked"
				attack_elem = "lightning"
			"Assassin":
				status_tag = "bleeding"
			"Tank":
				status_tag = "stunned"
			_:
				status_tag = "bleeding"
	return {
		"species_id": sp,
		"role": role,
		"status_tag": status_tag,
		"secondary_status_tag": secondary_tag,
		"element": attack_elem,
		"is_ranged": bool(strike_meta.get("is_ranged", role in ["Ranger", "Mage"])),
	}


func set_guard_stance(raised: bool) -> void:
	_weapon_actions.set_guard(raised)


func is_guard_stance_active() -> bool:
	return _weapon_actions.guarding


func _route_creature_strike(u: Dictionary, attacker_pos: Vector3, player_pos: Vector3, forward: Vector3) -> void:
	var actor: Node = _weapon_player
	if not is_instance_valid(actor) and _world_root != null and is_instance_valid(_world_root):
		var wp: Variant = _world_root.get("player")
		if wp is Node and is_instance_valid(wp):
			actor = wp as Node
	if not is_instance_valid(actor) or str(u["disposition"]) != "hostile":
		return
	var role: String = str(u.get("role", "Warrior"))
	var is_ranged: bool = role in ["Ranger", "Mage"]
	var attack_delta: Vector3 = attacker_pos - player_pos
	var range_xz: float = Vector2(attack_delta.x, attack_delta.z).length()
	var max_reach: float = 14.0 if is_ranged else (float(u["attack_range"]) + 0.55)
	if range_xz > max_reach or absf(attack_delta.y) > (3.2 if is_ranged else 1.85):
		return
	var chest := Vector3(0.0, 0.85, 0.0)
	if not Ammunition.trace(self, attacker_pos + chest, player_pos + chest, actor, false).is_empty():
		return
	var prof: Dictionary = _resolve_creature_attack_profile(str(u["id"]), {"is_ranged": is_ranged})
	resolve_incoming_weapon_hit(str(u["id"]), float(u["effective_atk"]), attacker_pos, player_pos, forward, actor, prof)


func resolve_incoming_weapon_hit(
	attacker_id: String, damage: float, attacker_pos: Vector3, player_pos: Vector3,
	player_forward: Vector3, player_node: Node = null, strike_meta: Dictionary = {}
) -> Dictionary:
	var actor: Node = player_node if is_instance_valid(player_node) else _weapon_player
	if not is_instance_valid(actor) and _world_root != null and is_instance_valid(_world_root):
		var wp: Variant = _world_root.get("player")
		if wp is Node and is_instance_valid(wp):
			actor = wp as Node
	if not is_instance_valid(actor) or not actor.has_method("apply_damage") or damage <= 0.0:
		return {"ok": false, "reason": "invalid_incoming_attack"}
	var prof: Dictionary = _resolve_creature_attack_profile(attacker_id, strike_meta)
	if actor.has_method("is_invulnerable") and bool(actor.call("is_invulnerable")):
		var evade_report: Dictionary = {
			"ok": true,
			"attacker_id": attacker_id,
			"outcome": "evaded",
			"damage": 0.0,
			"raw_damage": damage,
			"stamina_cost": 0.0,
			"status_tag": "",
			"attack_element": str(prof["element"]),
			"attacker_species": str(prof["species_id"]),
			"attacker_pos": attacker_pos,
			"player_pos": player_pos,
			"player_forward": player_forward,
		}
		player_defense_resolved.emit(evade_report)
		return evade_report
	var stamina: float = INF
	if actor.has_method("get_vitals"):
		var vitals: Dictionary = actor.call("get_vitals")
		stamina = float(vitals.get("stamina", INF))
	var shield_dur: float = 1.0
	if _world_root != null and is_instance_valid(_world_root) and _world_root.has_method("get_combat_service"):
		var csvc: Variant = _world_root.call("get_combat_service")
		if csvc != null and csvc.has_method("get_equipment_durability"):
			shield_dur = float(csvc.call("get_equipment_durability", "shield"))
	var report: Dictionary = _weapon_actions.shield_result(damage, attacker_pos - player_pos, player_forward, stamina, shield_dur)
	var outcome: String = str(report["outcome"])
	var stamina_cost: float = float(report["stamina_cost"])
	if stamina_cost > 0.0 and actor.has_method("restore_vitals"):
		actor.call("restore_vitals", 0.0, -stamina_cost)
	if outcome == "guard_break":
		_play_weapon_visual("guard", 0.0)
	elif outcome == "parry":
		_play_sfx("parry_ring", player_pos)
		if _vfx_pool != null and is_instance_valid(_vfx_pool) and _vfx_pool.has_method("spawn_combat_actor"):
			_vfx_pool.call("spawn_combat_actor", "parry_dome", player_pos + Vector3(0.0, 1.05, 0.0), player_forward, {"element": "parry", "radius": 1.15})
	elif outcome == "block":
		_play_sfx("shield_block", player_pos)
	if outcome == "parry":
		_play_weapon_visual("parry")
		var u: Dictionary = _unit_state.get(attacker_id, {})
		if not u.is_empty() and bool(u["alive"]):
			u["stun_timer_ms"] = maxi(int(u["stun_timer_ms"]), 1150)
			u["telegraph_remaining_ms"] = 0
			_unit_state[attacker_id] = u
			_push_combat_state_to_ecology(u, _get_creature_pos(attacker_id), Vector3.ZERO, "stagger", true)
	var applied_damage: float = float(report["damage"])
	if applied_damage > 0.0 and armor_mitigator.is_valid():
		applied_damage = clampf(float(armor_mitigator.call(applied_damage)), 0.0, applied_damage)
	if applied_damage > 0.0:
		actor.call("apply_damage", applied_damage)
	var apply_status_tag: String = ""
	var apply_secondary_tag: String = ""
	if outcome in ["hit", "guard_break"]:
		apply_status_tag = str(prof["status_tag"])
		apply_secondary_tag = str(prof["secondary_status_tag"])
	elif outcome == "block" and str(prof["element"]) in ["fire", "lightning", "frost", "water", "nature"]:
		apply_status_tag = str(prof["status_tag"])
	report["ok"] = true
	report["attacker_id"] = attacker_id
	report["damage"] = applied_damage
	report["raw_damage"] = damage
	report["status_tag"] = apply_status_tag
	report["secondary_status_tag"] = apply_secondary_tag
	report["attack_element"] = str(prof["element"])
	report["attacker_species"] = str(prof["species_id"])
	report["attacker_pos"] = attacker_pos
	report["player_pos"] = player_pos
	report["player_forward"] = player_forward
	player_defense_resolved.emit(report)
	return report


func swap_player_weapon_mid_combat(
	weapon_spec: Dictionary,
	player_node: Node = null,
	avatar_rig: AvatarRig = null,
	wardrobe_sync: Node = null
) -> Dictionary:
	if weapon_spec.is_empty():
		return {
			"ok": false,
			"code": "empty_weapon_spec",
			"error": "Cannot swap mid-combat weapon with empty specification",
			"active_weapon": get_active_player_weapon_state(),
		}

	var item_id: String = str(weapon_spec.get("item_id", weapon_spec.get("itemId", weapon_spec.get("asset_id", "")))).strip_edges()
	var instance_id: String = str(weapon_spec.get("instance_id", weapon_spec.get("itemInstanceId", ""))).strip_edges()
	var req_class: String = str(weapon_spec.get("weapon_class", weapon_spec.get("weaponClass", weapon_spec.get("combat_set_id", "")))).strip_edges()
	var off_item: String = str(weapon_spec.get("offhand_item_id", weapon_spec.get("offhandItemId", ""))).strip_edges()
	var off_inst: String = str(weapon_spec.get("offhand_instance_id", weapon_spec.get("offhandInstanceId", ""))).strip_edges()
	var off_class: String = str(weapon_spec.get("offhand_weapon_class", weapon_spec.get("offhandWeaponClass", ""))).strip_edges()

	var catalog_profile: Dictionary = Armory.profile(item_id)
	var off_catalog: Dictionary = Armory.profile(off_item)
	var lookup_key: String = str(catalog_profile.get("combat_set", req_class if not req_class.is_empty() else item_id))
	var shield_class: String = "shield" if str(off_catalog.get("kind", "")) == "shield" else (off_class if not off_class.is_empty() else off_item)
	var noncombat: bool = not catalog_profile.is_empty() and lookup_key.is_empty()
	var profile: Dictionary = {} if noncombat else resolve_weapon_combat_profile(lookup_key, shield_class)
	if profile.is_empty() and not noncombat:
		return {
			"ok": false,
			"code": "unsupported_weapon_class",
			"error": "Unrecognized weapon class or item '%s'" % lookup_key,
			"active_weapon": get_active_player_weapon_state(),
		}

	var combat_set_id: String = str(profile.get("combat_set_id", ""))
	if item_id.is_empty():
		item_id = str(profile.get("default_item_id", "sword"))
	if instance_id.is_empty():
		instance_id = "inst_%s_%d" % [item_id if noncombat else combat_set_id, int(_active_player_weapon.get("swap_count", 0)) + 1]
	if str(off_catalog.get("kind", "")) == "shield" and off_class.is_empty():
		off_class = "shield"

	var prev_state: Dictionary = _active_player_weapon.duplicate(true)
	if instance_id != str(prev_state.get("instance_id", "")) or off_inst != str(prev_state.get("offhand_instance_id", "")) or item_id != str(prev_state.get("item_id", "")) or off_item != str(prev_state.get("offhand_item_id", "")):
		_weapon_actions.cancel()
		_play_weapon_visual("cancel")
	var next_swap_count: int = int(prev_state.get("swap_count", 0)) + 1
	var next_state: Dictionary = {
		"item_id": item_id,
		"instance_id": instance_id,
		"weapon_class": req_class if catalog_profile.is_empty() and not req_class.is_empty() else combat_set_id,
		"combat_set_id": combat_set_id,
		"offhand_item_id": off_item,
		"offhand_instance_id": off_inst,
		"offhand_weapon_class": off_class,
		"swap_count": next_swap_count,
		"last_swap_sim_ms": _sim_clock_ms,
	}
	_active_player_weapon = next_state

	# Reset melee combo step cleanly on weapon class swap unless explicitly kept
	if str(prev_state.get("combat_set_id", "")) != combat_set_id and not bool(weapon_spec.get("keep_combo_step", false)):
		_combo_step = 0
		_combo_window_ms = 0

	# Sync 1P viewmodel + 3P weapon grip sockets via SeedWardrobe1pSync or PlayerController
	var wardrobe_res: Dictionary = {}
	if wardrobe_sync != null and is_instance_valid(wardrobe_sync) and wardrobe_sync.has_method("equip_weapon_instance"):
		var wr_v: Variant = wardrobe_sync.call(
			"equip_weapon_instance",
			item_id,
			instance_id,
			combat_set_id,
			off_item,
			off_inst,
			off_class
		)
		if wr_v is Dictionary:
			wardrobe_res = (wr_v as Dictionary).duplicate(true)
	elif player_node != null and is_instance_valid(player_node) and player_node.has_method("set_held_equipment_instance"):
		player_node.call(
			"set_held_equipment_instance",
			item_id,
			instance_id,
			combat_set_id,
			off_item,
			off_inst,
			off_class
		)

	# Route weapon-class Motion v2 combat pose directly onto AvatarRig when bound
	var rig_pose: Dictionary = {}
	var motion_v2_applied: bool = false
	if avatar_rig != null and is_instance_valid(avatar_rig) and not combat_set_id.is_empty():
		var pose_t: float = maxf(0.18, fmod(float(_sim_clock_ms) * 0.001, 1.0))
		rig_pose = avatar_rig.apply_combat_set_v2(combat_set_id, pose_t, {
			"weapon_class": combat_set_id,
			"item_id": item_id,
			"offhand_item_id": off_item,
			"swap_mid_combat": true,
		})
		motion_v2_applied = bool(rig_pose.get("ok", false))
	sync_weapon_action_visuals()

	var sfx_pos: Vector3 = _last_player_pos
	if player_node is Node3D and is_instance_valid(player_node):
		sfx_pos = (player_node as Node3D).global_position
	_play_sfx("ui_click", sfx_pos)

	var hist_entry: Dictionary = {
		"swap_index": next_swap_count,
		"sim_clock_ms": _sim_clock_ms,
		"from_combat_set": str(prev_state.get("combat_set_id", "1h_sword")),
		"to_combat_set": combat_set_id,
		"item_id": item_id,
		"instance_id": instance_id,
	}
	_weapon_swap_history.append(hist_entry)
	while _weapon_swap_history.size() > 32:
		_weapon_swap_history.remove_at(0)

	player_weapon_swapped.emit(prev_state, next_state.duplicate(true))
	return {
		"ok": true,
		"prev_weapon": prev_state,
		"active_weapon": get_active_player_weapon_state(),
		"combat_set_id": combat_set_id,
		"weapon_class": str(next_state["weapon_class"]),
		"item_id": item_id,
		"instance_id": instance_id,
		"offhand_item_id": off_item,
		"profile": profile,
		"motion_v2_applied": motion_v2_applied,
		"rig_combat_set_id": str(rig_pose.get("combat_set_id", "")),
		"rig_pivots_intact": bool(rig_pose.get("pivots_intact", true)),
		"wardrobe_sync": wardrobe_res,
		"swap_count": next_swap_count,
	}


func perform_weapon_attack(
	origin: Vector3,
	forward: Vector3,
	player_node: Node = null,
	avatar_rig: AvatarRig = null,
	combo_step_override: int = -1,
	move: Dictionary = {}
) -> Dictionary:
	var kind: String = _active_weapon_kind()
	if move.is_empty() and kind in ["bow", "crossbow", "staff", "wand", "shield", "tool", "instrument"]:
		return handle_weapon_action("primary_press", origin, forward, player_node, avatar_rig)
	var report: Dictionary = perform_sword_combo(origin, forward, player_node, combo_step_override, move)
	if avatar_rig != null and is_instance_valid(avatar_rig):
		var cset: String = str(_active_player_weapon.get("combat_set_id", "1h_sword"))
		var pose_t: float = 0.25 + float(maxi(0, int(report.get("combo_step", 1)) - 1)) * 0.22
		var rig_pose: Dictionary = avatar_rig.apply_combat_set_v2(cset, pose_t, {
			"weapon_class": cset,
			"technique": str(move.get("action", "light")),
			"combo_step": int(report.get("combo_step", 1)),
			"hit_count": int(report.get("hit_count", 0)),
		})
		report["rig_combat_set_id"] = str(rig_pose.get("combat_set_id", cset))
		report["rig_pose_ok"] = bool(rig_pose.get("ok", false))
		report["rig_pivots_intact"] = bool(rig_pose.get("pivots_intact", false))
	return report


func perform_sword_combo(
	origin: Vector3,
	forward: Vector3,
	player_node: Node = null,
	combo_step_override: int = -1,
	move: Dictionary = {}
) -> Dictionary:
	var fwd_xz: Vector3 = Vector3(forward.x, 0.0, forward.z)
	if fwd_xz.length_squared() > 1e-6:
		fwd_xz = fwd_xz.normalized()
	else:
		fwd_xz = Vector3(0.0, 0.0, -1.0)

	if combo_step_override >= 1 and combo_step_override <= 3:
		_combo_step = combo_step_override
	elif _combo_window_ms > 0:
		_combo_step = (_combo_step % 3) + 1
	else:
		_combo_step = 1
	_combo_window_ms = SWORD_COMBO_WINDOW_MS

	var active_cset: String = str(_active_player_weapon.get("combat_set_id", "1h_sword"))
	var w_profile: Dictionary = WEAPON_CLASS_COMBAT_PROFILES.get(active_cset, WEAPON_CLASS_COMBAT_PROFILES["1h_sword"]) as Dictionary
	var w_dmg_mult: float = float(w_profile.get("damage_mult", 1.0))
	var w_reach_scale: float = float(w_profile.get("reach_scale", 1.0))
	var w_stun_bonus: float = float(w_profile.get("stun_bonus_s", 0.0))
	var w_kb_mult: float = float(w_profile.get("kb_mult", 1.0))
	var w_hitstop_base: float = float(w_profile.get("hitstop_base_s", 0.045))
	var w_hitstop_fin: float = float(w_profile.get("hitstop_finisher_s", 0.065))
	var w_swing_sfx: String = str(w_profile.get("swing_sfx", "sword_swing"))
	var w_hit_sfx: String = str(w_profile.get("hit_sfx", "hit_impact"))
	var w_crit_sfx: String = str(w_profile.get("crit_sfx", "hit_crit"))

	var step_idx: int = clampi(_combo_step - 1, 0, 2)
	var combo_mult: float = SWORD_COMBO_MULTIPLIERS[step_idx]
	var reach_m: float = float(move.get("reach", SWORD_COMBO_REACH_M[step_idx] * w_reach_scale))
	var base_stun_s: float = SWORD_COMBO_STUN_S[step_idx] + w_stun_bonus + float(move.get("stun_bonus", 0.0))
	var kb_mag: float = SWORD_COMBO_KB[step_idx] * w_kb_mult
	var is_finisher: bool = (_combo_step == 3)

	var atk: float = 22.0 + _resolve_hero_atk() * 0.55
	if not move.is_empty():
		atk += _equipped_weapon_power()
	var base_dmg: float = atk * combo_mult * w_dmg_mult * float(move.get("damage_scale", 1.0))

	_play_sfx("guard_clang" if str(move.get("action", "")) == "bash" else w_swing_sfx, origin)

	var hits: Array[Dictionary] = []
	var defeated_ids: Array[String] = []
	var loot_events: Array[Dictionary] = []
	var reactions: Array[String] = []
	var popups_emitted: Array[Dictionary] = []

	var unit_ids: Array = _unit_state.keys()
	unit_ids.sort()
	if not move.is_empty():
		unit_ids = _weapon_melee_targets(origin, fwd_xz, move, player_node)
	for uid_raw: Variant in unit_ids:
		var cid: String = str(uid_raw)
		var u: Dictionary = _unit_state[cid] as Dictionary
		if not bool(u.get("alive", true)):
			continue
		if str(u.get("disposition", "passive")) != "hostile":
			continue
		var c_node: Node3D = _get_creature_node(cid)
		if c_node == null:
			continue

		var c_pos: Vector3 = _get_creature_pos(cid)
		var delta_v: Vector3 = c_pos - origin
		var horiz: Vector3 = Vector3(delta_v.x, 0.0, delta_v.z)
		var dist: float = horiz.length()
		if dist > reach_m:
			continue
		var dir_xz: Vector3 = horiz.normalized() if dist > 0.05 else fwd_xz
		if move.is_empty() and dist > 1.5 and fwd_xz.dot(dir_xz) < 0.35:
			continue

		var reaction: String = ""
		var react_mult: float = 1.0
		if str(u.get("element_status", "")) == "frozen":
			reaction = "shatter"
			react_mult = 1.40
			u["element_status"] = ""
			u["status_timer_ms"] = 0
			reactions.append("shatter")

		var eff_def: float = float(u.get("effective_def", u.get("def", 10.0)))
		var final_dmg: float = maxf(2.0, snappedf(base_dmg * react_mult - eff_def * float(move.get("def_scale", 0.25)), 0.1))
		var stun_s: float = base_stun_s + (0.55 if reaction == "shatter" else 0.0)
		var kb_vec: Vector3 = dir_xz * kb_mag
		var push_distance: float = float(move.get("push", 0.45 if is_finisher else 0.22))
		var wound: Dictionary = _apply_weapon_wound(u, final_dmg, stun_s, c_pos, dir_xz * push_distance, kb_vec)
		var defeated: bool = bool(wound["defeated"])
		if defeated:
			defeated_ids.append(cid)
			loot_events.append(wound["loot"])

		var pop_dir: Vector3 = (dir_xz + Vector3(0.0, 0.8, 0.0)).normalized()
		var pop_pos: Vector3 = c_pos + Vector3(0.0, 1.45, 0.0) + dir_xz * 0.35
		var pop_txt: String = "-%d%s" % [int(round(final_dmg)), "!" if is_finisher else ""]
		var pop_rec: Dictionary = _emit_directional_popup(
			pop_pos,
			pop_txt,
			pop_dir,
			Color(1.0, 0.86, 0.38, 1.0) if is_finisher else Color(1.0, 0.95, 0.82, 1.0),
			1.35 if is_finisher else 1.10,
			is_finisher or not reaction.is_empty(),
			player_node
		)
		popups_emitted.append(pop_rec)
		if _vfx_pool != null and is_instance_valid(_vfx_pool):
			if _vfx_pool.has_method("flash_target_hit"):
				_vfx_pool.call("flash_target_hit", c_node, Color(1.0, 0.94, 0.72, 1.0), 0.09)
			var impact_tier: int = 2 if is_finisher else 1
			if impact_tier == 1 and _vfx_pool.has_method("spawn_mundane_impact"):
				_vfx_pool.call("spawn_mundane_impact", "flesh", c_pos + Vector3(0.0, 1.05, 0.0), -dir_xz, dir_xz, 0.85)
			elif _vfx_pool.has_method("spawn_combat_actor"):
				_vfx_pool.call("spawn_combat_actor", "hitspark_star", c_pos + Vector3(0.0, 1.05, 0.0), dir_xz, {"element": "martial", "vfx_tier": impact_tier, "radius": 0.95 if is_finisher else 0.72})
		if reaction == "shatter":
			_play_sfx("ice_shatter", c_node.position)
			popups_emitted.append(_emit_directional_popup(pop_pos + Vector3(0.0, 0.45, 0.0), "SHATTER!", Vector3.UP, Color(0.62, 0.94, 1.0, 1.0), 1.45, true, player_node))

		hits.append({
			"creature_id": cid,
			"name_zh": str(u["name_zh"]),
			"combo_step": _combo_step,
			"damage": final_dmg,
			"stagger_s": stun_s,
			"knockback_vec": kb_vec,
			"reaction": reaction,
			"hp_remaining": wound["hp_remaining"],
			"max_hp": float(u["max_hp"]),
			"defeated": defeated,
			"yielded": wound["yielded"],
			"commander_buff_active": bool(u["commander_buff_active"]),
		})

	var hitstop_s: float = 0.0
	if not hits.is_empty():
		hitstop_s = w_hitstop_fin if (is_finisher or not reactions.is_empty()) else w_hitstop_base
		_trigger_hitstop(hitstop_s, is_finisher or w_dmg_mult >= 1.30, fwd_xz, player_node)
		_play_sfx(w_crit_sfx if (is_finisher or not reactions.is_empty()) else w_hit_sfx, origin + fwd_xz * 2.2)

	var report: Dictionary = {
		"ok": true,
		"action": str(move.get("action", "sword_combo")),
		"combat_set_id": active_cset,
		"weapon_class": str(_active_player_weapon.get("weapon_class", active_cset)),
		"weapon_item_id": str(_active_player_weapon.get("item_id", "sword")),
		"weapon_instance_id": str(_active_player_weapon.get("instance_id", "")),
		"weapon_damage_mult": w_dmg_mult,
		"weapon_reach_m": reach_m,
		"combo_step": _combo_step,
		"combo_mult": combo_mult,
		"hit_count": hits.size(),
		"hits": hits,
		"defeated_ids": defeated_ids,
		"reactions": reactions,
		"loot_events": loot_events,
		"hitstop_s": hitstop_s,
		"recovery_s": float(move.get("recovery", 0.0)),
		"popups": popups_emitted,
	}
	combat_hit_resolved.emit(report)
	return report


## Multi-stage elemental staff / spell cast supporting ALL 9 canonical magic schools
## (fire, frost/ice, lightning, water, arcane/force, earth/wind/gale, nature/heal/poison/venom,
## shadow/necrotic, holy/radiant) across 7 delivery forms (projectile, beam_chain, cone, nova,
## pillar, zone, heal_aura). Accepts BOTH:
##   - Legacy signature: cast_elemental_staff(element, origin, forward, player_node, target_ids, bonus_power, cast_meta)
##   - Contract signature: cast_elemental_staff(origin, forward, element, cast_meta)
func cast_elemental_staff(
	arg0: Variant,
	arg1: Variant,
	arg2: Variant,
	arg3: Variant = null,
	arg4: Variant = null,
	arg5: Variant = 0.0,
	arg6: Variant = null
) -> Dictionary:
	var element: String = ""
	var origin: Vector3 = Vector3.ZERO
	var forward: Vector3 = Vector3(0.0, 0.0, -1.0)
	var player_node: Node = null
	var target_ids: Variant = null
	var bonus_power: float = 0.0
	var cast_meta: Dictionary = {}

	if arg0 is Vector3:
		# Contract signature: (origin: Vector3, forward: Vector3, element: String, cast_meta: Dictionary = {})
		origin = arg0 as Vector3
		forward = (arg1 as Vector3) if (arg1 is Vector3) else Vector3(0.0, 0.0, -1.0)
		element = str(arg2)
		if arg3 is Dictionary:
			cast_meta = (arg3 as Dictionary).duplicate()
		elif arg3 is Node:
			player_node = arg3 as Node
			if arg4 is Dictionary:
				cast_meta = (arg4 as Dictionary).duplicate()
		if cast_meta.has("player_node") and cast_meta["player_node"] is Node:
			player_node = cast_meta["player_node"] as Node
		if cast_meta.has("target_ids"):
			target_ids = cast_meta["target_ids"]
		if cast_meta.has("bonus_power"):
			bonus_power = float(cast_meta["bonus_power"])
	else:
		# Legacy signature: (element: String, origin: Vector3, forward: Vector3, player_node, target_ids, bonus_power, cast_meta)
		element = str(arg0)
		origin = (arg1 as Vector3) if (arg1 is Vector3) else Vector3.ZERO
		forward = (arg2 as Vector3) if (arg2 is Vector3) else Vector3(0.0, 0.0, -1.0)
		if arg3 is Node:
			player_node = arg3 as Node
		elif arg3 is Dictionary:
			cast_meta = (arg3 as Dictionary).duplicate()
		if arg4 is Dictionary:
			cast_meta = (arg4 as Dictionary).duplicate()
		else:
			target_ids = arg4
		bonus_power = float(arg5) if (arg5 is int or arg5 is float) else 0.0
		if arg6 is Dictionary:
			cast_meta = (arg6 as Dictionary).duplicate()

	var raw_elem: String = str(cast_meta.get("raw_element", element)).strip_edges().to_lower()
	var norm_elem: String = str(SPELL_SCHOOL_ALIASES.get(element.strip_edges().to_lower(), ""))
	if norm_elem.is_empty():
		return {"ok": false, "reason": "unsupported_element", "element": element}

	var school_spec: Dictionary = SPELL_SCHOOL_SPECS[norm_elem] as Dictionary
	var delivery: String = str(cast_meta.get("spell_delivery", cast_meta.get("delivery", ""))).strip_edges().to_lower()
	if delivery.is_empty():
		var d_actor: String = str(cast_meta.get("delivery_actor", "")).strip_edges().to_lower()
		match d_actor:
			"spell_orb":
				delivery = "projectile"
			"spell_beam", "spell_lightning_chain":
				delivery = "beam_chain"
			"spell_cone", "spell_orb_faceted":
				delivery = "cone"
			"spell_nova":
				delivery = "nova"
			"spell_pillar":
				delivery = "pillar"
			"spell_zone":
				delivery = "zone"
	if delivery.is_empty() or not SPELL_DELIVERY_TYPES.has(delivery):
		if raw_elem in ["heal", "mend", "rejuvenate"]:
			delivery = "heal_aura"
		elif raw_elem in ["wind", "gale"]:
			delivery = "cone"
		elif raw_elem in ["poison", "venom", "acid"]:
			delivery = "zone"
		else:
			delivery = str(school_spec.get("delivery", "projectile"))

	var fwd_dir: Vector3 = forward.normalized() if (forward.is_finite() and forward.length_squared() > 1e-6) else Vector3(0.0, 0.0, -1.0)
	var fwd_xz: Vector3 = Vector3(fwd_dir.x, 0.0, fwd_dir.z)
	if fwd_xz.length_squared() > 1e-6:
		fwd_xz = fwd_xz.normalized()
	else:
		fwd_xz = Vector3(0.0, 0.0, -1.0)

	var presentation_handled: bool = bool(cast_meta.get("presentation_handled", false))
	var cast_sfx: String = "heal_chime" if (norm_elem == "nature" and delivery == "heal_aura") else str(school_spec.get("cast_sfx", "spell_arcane"))
	if not presentation_handled:
		_play_sfx(cast_sfx, origin)

	var hero_mag: float = _resolve_hero_mag()
	var base_dmg: float = 20.0 + hero_mag * 0.65 + bonus_power
	var max_range: float = float(cast_meta.get("range_m", school_spec.get("range_m", 11.5)))
	var aoe_radius: float = float(cast_meta.get("aoe_radius_m", school_spec.get("aoe_radius_m", 3.5)))
	var cast_point: Vector3 = origin + fwd_xz * minf(max_range, 8.5)
	if cast_meta.has("cast_point") and cast_meta["cast_point"] is Vector3:
		cast_point = cast_meta["cast_point"] as Vector3
	elif cast_meta.has("hit_point") and cast_meta["hit_point"] is Vector3:
		cast_point = cast_meta["hit_point"] as Vector3
	var vfx_school: String = raw_elem if raw_elem in ["wind", "gale", "heal", "poison", "venom"] else norm_elem

	var stages: Array[Dictionary] = [
		{"stage": "charge", "actor_kind": "spell_sigil", "element": vfx_school, "origin": origin},
		{"stage": "delivery", "delivery": delivery, "actor_kind": _actor_kind_for_delivery(delivery, norm_elem), "element": vfx_school, "origin": origin, "target": cast_point},
		{"stage": "detonation", "vfx_route": str(school_spec.get("vfx_route", "spell")), "element": vfx_school, "position": cast_point},
	]

	# Optional deferred traveling projectile mode: advances deterministically in step_weapon_actions(delta)
	if bool(cast_meta.get("deferred_projectile", false)):
		var speed_mps: float = maxf(4.0, float(cast_meta.get("speed_mps", school_spec.get("speed_mps", 20.0))))
		var proj_id: int = _next_spell_projectile_id
		_next_spell_projectile_id += 1
		var ttl_s: float = clampf(max_range / speed_mps, 0.20, 3.0)
		var proj: Dictionary = {
			"id": proj_id,
			"element": norm_elem,
			"raw_element": vfx_school,
			"delivery": delivery,
			"position": origin,
			"velocity": fwd_dir * speed_mps,
			"forward": fwd_xz,
			"remaining_s": ttl_s,
			"aoe_radius_m": aoe_radius,
			"base_damage": base_dmg,
			"hit_radius_m": float(cast_meta.get("hit_radius_m", 0.95)),
		}
		_active_spell_projectiles.append(proj)
		if not presentation_handled:
			_emit_spell_vfx(vfx_school, norm_elem, delivery, origin, fwd_dir, cast_point, [], aoe_radius)
		return {
			"ok": true,
			"action": "elemental_staff",
			"element": norm_elem,
			"raw_element": vfx_school,
			"delivery": delivery,
			"in_flight": true,
			"projectile_id": proj_id,
			"stages": stages,
			"presentation_emitted": not presentation_handled,
			"hit_count": 0,
			"hits": [],
			"synergies": [],
			"steam_aoe_targets": [],
			"chain_aoe_targets": [],
			"defeated_ids": [],
			"loot_events": [],
			"hitstop_s": 0.0,
			"popups": [],
		}

	var healed_ids: Array[String] = []
	var healed_amount: float = 0.0
	if delivery == "heal_aura" or raw_elem == "heal":
		healed_amount = snappedf(18.0 + hero_mag * 0.55 + bonus_power * 0.5, 0.1)
		var heal_actor: Node = player_node if is_instance_valid(player_node) else _weapon_player
		if heal_actor != null and is_instance_valid(heal_actor) and heal_actor.has_method("restore_vitals"):
			heal_actor.call("restore_vitals", healed_amount, 0.0)
			healed_ids.append("player_hero")
		for comp_id_raw: Variant in _party_companions.keys():
			var comp_id: String = str(comp_id_raw)
			if _unit_state.has(comp_id):
				var cu: Dictionary = _unit_state[comp_id] as Dictionary
				if bool(cu.get("alive", true)):
					cu["hp"] = minf(float(cu["max_hp"]), float(cu["hp"]) + healed_amount)
					if str(cu.get("element_status", "")) in ["burning", "poisoned", "cursed"]:
						cu["element_status"] = ""
						cu["status_timer_ms"] = 0
					_unit_state[comp_id] = cu
					healed_ids.append(comp_id)

	var detonate_res: Dictionary = _resolve_spell_detonation(
		norm_elem,
		vfx_school,
		delivery,
		origin,
		fwd_xz,
		cast_point,
		base_dmg,
		max_range,
		aoe_radius,
		player_node,
		target_ids
	)
	var chain_pts: Array[Vector3] = detonate_res.get("chain_points", []) as Array[Vector3]
	if not presentation_handled:
		_emit_spell_vfx(vfx_school, norm_elem, delivery, origin, fwd_dir, cast_point, chain_pts, aoe_radius)

	# Register persistent ground zone when casting zone delivery (earth tremors / poison slick / consecration)
	if delivery == "zone" and bool(cast_meta.get("spawn_zone", true)):
		var zone_id: int = _next_spell_projectile_id
		_next_spell_projectile_id += 1
		_active_spell_zones.append({
			"id": zone_id,
			"element": norm_elem,
			"raw_element": vfx_school,
			"position": cast_point,
			"radius_m": aoe_radius,
			"remaining_ms": int(round(float(cast_meta.get("zone_duration_s", 3.5)) * 1000.0)),
			"tick_accum_ms": 0,
			"tick_damage": snappedf(base_dmg * 0.22, 0.1),
		})

	var report: Dictionary = {
		"ok": true,
		"action": "elemental_staff",
		"element": norm_elem,
		"raw_element": vfx_school,
		"delivery": delivery,
		"in_flight": false,
		"stages": stages,
		"presentation_emitted": not presentation_handled,
		"hit_count": (detonate_res["hits"] as Array).size(),
		"hits": detonate_res["hits"],
		"synergies": detonate_res["synergies"],
		"steam_aoe_targets": detonate_res["steam_aoe_targets"],
		"chain_aoe_targets": detonate_res["chain_aoe_targets"],
		"healed_ids": healed_ids,
		"healed_amount": healed_amount,
		"defeated_ids": detonate_res["defeated_ids"],
		"loot_events": detonate_res["loot_events"],
		"hitstop_s": float(detonate_res["hitstop_s"]),
		"popups": detonate_res["popups"],
	}
	combat_hit_resolved.emit(report)
	return report


func _actor_kind_for_delivery(delivery: String, norm_elem: String) -> String:
	match delivery:
		"beam_chain":
			return "spell_lightning_chain" if norm_elem == "lightning" else "spell_beam"
		"cone":
			return "spell_orb_faceted" if norm_elem == "frost" else "spell_cone"
		"nova", "heal_aura":
			return "spell_nova"
		"pillar":
			return "spell_pillar"
		"zone":
			return "spell_zone"
		_:
			return "spell_orb"


func _emit_spell_vfx(
	vfx_school: String,
	norm_elem: String,
	delivery: String,
	origin: Vector3,
	forward: Vector3,
	cast_point: Vector3,
	chain_points: Array[Vector3],
	aoe_radius: float
) -> void:
	if _vfx_pool == null or not is_instance_valid(_vfx_pool):
		return
	var school_spec: Dictionary = SPELL_SCHOOL_SPECS.get(norm_elem, SPELL_SCHOOL_SPECS["arcane"]) as Dictionary
	if _vfx_pool.has_method("spawn_combat_actor"):
		# Stage 1: Cast rune sigil under caster (Tier-3 SPELL hierarchy)
		_vfx_pool.call("spawn_combat_actor", "spell_sigil", Vector3(origin.x, maxf(0.02, origin.y - 0.9), origin.z), forward, {
			"element": vfx_school,
			"radius": 1.15,
			"vfx_tier": 3,
		})
		# Stage 2: Delivery 3D actor (orb / beam / lightning chain / cone / nova / pillar / zone)
		var delivery_actor: String = _actor_kind_for_delivery(delivery, norm_elem)
		var d_meta: Dictionary = {
			"element": vfx_school,
			"target_pos": cast_point,
			"radius": aoe_radius if delivery in ["nova", "zone", "heal_aura"] else 0.42,
			"faceted": norm_elem == "frost",
			"vfx_tier": 3,
		}
		if delivery_actor == "spell_lightning_chain" and chain_points.size() >= 2:
			d_meta["chain_points"] = chain_points
		var spawn_pos: Vector3 = cast_point if delivery in ["pillar", "zone"] else origin
		_vfx_pool.call("spawn_combat_actor", delivery_actor, spawn_pos, forward, d_meta)
		# Stage 4: Secondary ground scorch / frost-rim / spark-shower linger aftermath
		_vfx_pool.call("spawn_combat_actor", "spell_aftermath", Vector3(cast_point.x, maxf(0.02, cast_point.y), cast_point.z), forward, {
			"element": vfx_school,
			"radius": maxf(1.25, aoe_radius * 0.65),
			"vfx_tier": 3,
		})

	if _vfx_pool.has_method("spawn_styled_effect"):
		# Stage 3: Styled GPUParticles3D detonation burst (custom ShaderMaterial, zero ParticleProcessMaterial)
		var vfx_route: String = str(school_spec.get("vfx_route", "spell"))
		_vfx_pool.call("spawn_styled_effect", vfx_route, {"element": vfx_school}, cast_point, Vector3.UP, forward * 2.8, 1.35, 90, -1)


func _resolve_spell_detonation(
	norm_elem: String,
	vfx_school: String,
	delivery: String,
	origin: Vector3,
	fwd_xz: Vector3,
	impact_point: Vector3,
	base_dmg: float,
	max_range: float,
	aoe_radius: float,
	player_node: Node,
	target_ids: Variant = null
) -> Dictionary:
	var school_spec: Dictionary = SPELL_SCHOOL_SPECS.get(norm_elem, SPELL_SCHOOL_SPECS["arcane"]) as Dictionary
	var hits: Array[Dictionary] = []
	var synergies: Array[String] = []
	var steam_aoe_targets: Array[String] = []
	var chain_aoe_targets: Array[String] = []
	var defeated_ids: Array[String] = []
	var loot_events: Array[Dictionary] = []
	var popups_emitted: Array[Dictionary] = []
	var chain_points: Array[Vector3] = [origin]

	# Collect primary targets according to delivery geometry
	var primary_ids: Array[String] = []
	var unit_ids: Array = _unit_state.keys() if target_ids == null else target_ids
	if target_ids == null:
		unit_ids.sort()
	for uid_raw: Variant in unit_ids:
		var cid: String = str(uid_raw)
		var u: Dictionary = _unit_state.get(cid, {})
		if u.is_empty():
			continue
		if not bool(u.get("alive", true)) or str(u.get("disposition", "passive")) != "hostile":
			continue
		var c_node: Node3D = _get_creature_node(cid)
		if c_node == null:
			continue
		if target_ids != null:
			primary_ids.append(cid)
			continue
		if delivery in ["nova", "heal_aura"]:
			if c_node.position.distance_to(origin) <= maxf(aoe_radius, 4.5):
				primary_ids.append(cid)
			continue
		if delivery in ["pillar", "zone"]:
			var d_center: float = c_node.position.distance_to(impact_point)
			var dv_p: Vector3 = c_node.position - origin
			var dist_p: float = Vector3(dv_p.x, 0.0, dv_p.z).length()
			if d_center <= aoe_radius or (dist_p <= max_range and (dist_p <= 2.2 or fwd_xz.dot(Vector3(dv_p.x, 0.0, dv_p.z).normalized()) >= 0.35)):
				primary_ids.append(cid)
			continue
		var dv: Vector3 = c_node.position - origin
		var horiz: Vector3 = Vector3(dv.x, 0.0, dv.z)
		var dist: float = horiz.length()
		if dist > max_range:
			continue
		var dir_xz: Vector3 = horiz.normalized() if dist > 0.05 else fwd_xz
		var min_cone_dot: float = 0.25 if delivery == "cone" else 0.35
		if dist > 2.2 and fwd_xz.dot(dir_xz) < min_cone_dot:
			continue
		primary_ids.append(cid)

	for cid: String in primary_ids:
		var u: Dictionary = _unit_state[cid] as Dictionary
		if not bool(u.get("alive", true)):
			continue
		var c_node: Node3D = _get_creature_node(cid)
		if c_node == null:
			continue
		chain_points.append(c_node.position + Vector3(0.0, 1.0, 0.0))

		var existing: String = str(u.get("element_status", "")).strip_edges().to_lower()
		var unit_statuses: Dictionary = u.get("statuses", {}) as Dictionary
		if not existing.is_empty() and not unit_statuses.has(existing):
			unit_statuses[existing] = maxi(1000, int(u.get("status_timer_ms", 0)))
		var synergy_id: String = ""
		var chemistry_reaction_id: String = ""
		var mult: float = 1.0
		var next_status: String = existing
		var status_ms: int = int(u.get("status_timer_ms", 0))
		var stun_ms: int = 0
		var blind_ms: int = 0
		var is_golem: bool = str(u.get("clade", "")) == "construct" or str(u.get("species_id", "")).contains("golem")
		var has_wet: bool = existing == "wet" or unit_statuses.has("wet") or unit_statuses.has("soaked")
		var has_burning: bool = existing == "burning" or unit_statuses.has("burning")
		var has_shocked: bool = existing == "shocked" or unit_statuses.has("shocked")
		var has_oiled: bool = existing == "oiled" or unit_statuses.has("oiled")
		var has_poisoned: bool = existing == "poisoned" or unit_statuses.has("poisoned")
		var has_frozen: bool = existing == "frozen" or unit_statuses.has("frozen")
		var has_chilled: bool = existing == "chilled" or unit_statuses.has("chilled")

		if (has_wet and norm_elem == "fire") or (has_burning and norm_elem == "water"):
			synergy_id = "water_quench_steam"
			chemistry_reaction_id = "steam_extinguish"
			mult = 1.55
			next_status = "steamed"
			status_ms = 3000
			stun_ms = int(round(STEAM_AOE_STAGGER_S * 1000.0))
			blind_ms = int(round(STEAM_AOE_BLIND_S * 1000.0))
			unit_statuses.erase("wet")
			unit_statuses.erase("burning")
		elif has_wet and norm_elem == "frost":
			synergy_id = "wet_frost_shatter_freeze"
			chemistry_reaction_id = "flash_freeze"
			mult = 1.60
			next_status = "frozen"
			status_ms = 3800
			stun_ms = 2600
			unit_statuses.erase("wet")
		elif (has_wet and norm_elem == "lightning") or (has_shocked and norm_elem == "water"):
			synergy_id = "wet_lightning_electro_chain"
			chemistry_reaction_id = "chain_arc"
			mult = 1.75
			next_status = "shocked"
			status_ms = 3000
			stun_ms = 1200
		elif has_oiled and norm_elem == "fire":
			synergy_id = "toxic_ignition"
			chemistry_reaction_id = "flare_burst"
			mult = 1.85
			next_status = "burning"
			status_ms = 6000
			stun_ms = 900
			unit_statuses.erase("oiled")
		elif has_poisoned and norm_elem == "fire":
			synergy_id = "toxic_ignition"
			chemistry_reaction_id = "flare_burst"
			mult = 1.65
			next_status = "burning"
			status_ms = 4500
			stun_ms = 900
			unit_statuses.erase("poisoned")
		elif (has_frozen or has_chilled) and norm_elem == "fire":
			synergy_id = "melt_wet"
			chemistry_reaction_id = "melt_wet"
			mult = 1.50
			next_status = "wet"
			status_ms = 4500
			stun_ms = 350
			unit_statuses.erase("frozen")
			unit_statuses.erase("chilled")
		elif (has_frozen or has_chilled) and norm_elem == "earth":
			synergy_id = "seismic_shatter"
			chemistry_reaction_id = "shatter_bonus"
			mult = 1.50
			next_status = "sundered"
			status_ms = 4500
			stun_ms = 1400
			unit_statuses.erase("frozen")
		elif (existing == "cursed" and norm_elem == "holy") or (existing == "blessed" and norm_elem == "shadow"):
			synergy_id = "eclipse_rupture"
			chemistry_reaction_id = "eclipse_rupture"
			mult = 1.60
			next_status = ""
			status_ms = 0
			stun_ms = 1100
		elif existing == "arcane_marked" and norm_elem != "arcane":
			synergy_id = "arcane_detonation"
			chemistry_reaction_id = "arcane_detonation"
			mult = 1.35
			next_status = str(school_spec.get("status", ""))
			status_ms = int(school_spec.get("status_ms", 4500))
			stun_ms = 650
		elif norm_elem == "water":
			next_status = "wet"
			status_ms = 8000
			if is_golem:
				synergy_id = "thermal_shock"
				chemistry_reaction_id = "steam_extinguish"
				mult = 1.35
				stun_ms = 750
		else:
			next_status = str(school_spec.get("status", ""))
			status_ms = int(school_spec.get("status_ms", 5000))
			stun_ms = int(school_spec.get("stun_ms", 0))

		if not next_status.is_empty() and status_ms > 0:
			unit_statuses[next_status] = status_ms
		u["statuses"] = unit_statuses

		var final_dmg: float = maxf(2.0, snappedf(base_dmg * mult, 0.1))
		var next_hp: float = maxf(0.0, float(u["hp"]) - final_dmg)
		u["hp"] = next_hp
		u["element_status"] = next_status
		u["status_timer_ms"] = status_ms
		u["stun_timer_ms"] = maxi(int(u.get("stun_timer_ms", 0)), stun_ms)
		u["blind_timer_ms"] = maxi(int(u.get("blind_timer_ms", 0)), blind_ms)
		u["aggro_timer_ms"] = maxi(int(u.get("aggro_timer_ms", 0)), 10000)

		var defeated: bool = next_hp <= 0.0
		if defeated:
			u["alive"] = false
			defeated_ids.append(cid)
		elif _can_yield_for_naming(u):
			u["defeat_yield_eligible"] = true
			u["yielded"] = true

		_unit_state[cid] = u
		var kb_dir: Vector3 = Vector3(c_node.position.x - origin.x, 0.0, c_node.position.z - origin.z)
		kb_dir = kb_dir.normalized() if kb_dir.length() > 0.05 else fwd_xz
		var kb_mag: float = 5.2 if (vfx_school in ["wind", "gale"] or norm_elem == "earth") else 3.2
		_push_combat_state_to_ecology(u, c_node.position, kb_dir * kb_mag, "death" if defeated else ("stagger" if stun_ms > 0 else "hit_flinch"), not defeated)
		if defeated:
			loot_events.append(_grant_creature_loot(u, c_node.position))

		var pop_pos: Vector3 = c_node.position + Vector3(0.0, 1.5, 0.0)
		if _vfx_pool != null and is_instance_valid(_vfx_pool):
			if _vfx_pool.has_method("flash_target_hit"):
				_vfx_pool.call("flash_target_hit", c_node, _color_for_element(norm_elem), 0.09)
			if _vfx_pool.has_method("spawn_combat_actor"):
				_vfx_pool.call("spawn_combat_actor", "hitspark_star", c_node.position + Vector3(0.0, 1.05, 0.0), kb_dir, {"element": vfx_school, "radius": 0.85})
		popups_emitted.append(_emit_directional_popup(pop_pos, "-%d" % int(round(final_dmg)), kb_dir, _color_for_element(norm_elem), 1.25 if not synergy_id.is_empty() else 1.1, not synergy_id.is_empty(), player_node))

		if not synergy_id.is_empty():
			synergies.append(synergy_id)
			_mirror_synergy_to_rpg(synergy_id, cid, int(round(final_dmg)), norm_elem)
			var syn_record: Dictionary = {
				"synergy_id": synergy_id,
				"primary_target_id": cid,
				"damage": final_dmg,
				"blind_s": float(blind_ms) / 1000.0,
				"stagger_s": float(stun_ms) / 1000.0,
			}
			_synergy_log.append(syn_record)
			elemental_synergy_resolved.emit(synergy_id, cid, syn_record)

			if synergy_id == "water_quench_steam":
				_play_sfx("steam_hiss", c_node.position)
				_play_sfx("hit_crit", c_node.position)
				popups_emitted.append(_emit_directional_popup(pop_pos + Vector3(0.0, 0.5, 0.0), "STEAM QUENCH! [BLIND]", Vector3.UP, Color(1.0, 0.86, 0.34, 1.0), 1.48, true, player_node))
				steam_aoe_targets.append(cid)
				var aoe_hits: Array[String] = _apply_steam_aoe_around(cid, c_node.position, snappedf(base_dmg * 0.65, 0.1), defeated_ids, loot_events, player_node)
				for aid: String in aoe_hits:
					if not steam_aoe_targets.has(aid):
						steam_aoe_targets.append(aid)
			elif synergy_id == "wet_frost_shatter_freeze":
				_play_sfx("ice_shatter", c_node.position)
				_play_sfx("hit_crit", c_node.position)
				popups_emitted.append(_emit_directional_popup(pop_pos + Vector3(0.0, 0.5, 0.0), "SHATTER FREEZE!", Vector3.UP, Color(0.56, 0.92, 1.0, 1.0), 1.45, true, player_node))
			elif synergy_id == "wet_lightning_electro_chain":
				_play_sfx("zap_crackle", c_node.position)
				_play_sfx("hit_crit", c_node.position)
				popups_emitted.append(_emit_directional_popup(pop_pos + Vector3(0.0, 0.5, 0.0), "ELECTRO CHAIN!", Vector3.UP, Color(0.76, 0.82, 1.0, 1.0), 1.45, true, player_node))
				var chain_hits: Array[String] = _apply_electro_chain_around(cid, c_node.position, snappedf(base_dmg * 0.70, 0.1), defeated_ids, loot_events)
				for ch_id: String in chain_hits:
					if not chain_aoe_targets.has(ch_id):
						chain_aoe_targets.append(ch_id)
					var ch_n: Node3D = _get_creature_node(ch_id)
					if ch_n != null:
						chain_points.append(ch_n.position + Vector3(0.0, 1.0, 0.0))
			elif synergy_id == "toxic_ignition":
				_play_sfx("fire_whoomp", c_node.position)
				_play_sfx("hit_crit", c_node.position)
				popups_emitted.append(_emit_directional_popup(pop_pos + Vector3(0.0, 0.5, 0.0), "TOXIC IGNITION!", Vector3.UP, Color(0.95, 0.76, 0.24, 1.0), 1.45, true, player_node))
			elif synergy_id == "seismic_shatter":
				_play_sfx("ice_crack", c_node.position)
				_play_sfx("hit_crush", c_node.position)
				popups_emitted.append(_emit_directional_popup(pop_pos + Vector3(0.0, 0.5, 0.0), "SEISMIC SHATTER!", Vector3.UP, Color(0.92, 0.82, 0.52, 1.0), 1.45, true, player_node))
			elif synergy_id in ["eclipse_rupture", "arcane_detonation"]:
				_play_sfx("spell_burst", c_node.position)
				_play_sfx("hit_crit", c_node.position)
				popups_emitted.append(_emit_directional_popup(pop_pos + Vector3(0.0, 0.5, 0.0), synergy_id.to_upper().replace("_", " ") + "!", Vector3.UP, Color(0.94, 0.80, 1.0, 1.0), 1.45, true, player_node))

		hits.append({
			"creature_id": cid,
			"name_zh": str(u["name_zh"]),
			"element": norm_elem,
			"damage": final_dmg,
			"synergy": synergy_id,
			"chemistry_reaction": chemistry_reaction_id,
			"element_status": str(u["element_status"]),
			"statuses": (u.get("statuses", {}) as Dictionary).keys(),
			"blind_s": float(int(u["blind_timer_ms"])) / 1000.0,
			"stagger_s": float(int(u["stun_timer_ms"])) / 1000.0,
			"hp_remaining": next_hp,
			"defeated": defeated,
		})

	var hitstop_s: float = 0.0
	if not synergies.is_empty():
		hitstop_s = 0.055
		_trigger_hitstop(hitstop_s, true, fwd_xz, player_node)
	elif not hits.is_empty():
		var impact_sfx: String = str(school_spec.get("impact_sfx", "spell_burst"))
		_play_sfx(impact_sfx, origin + fwd_xz * 3.0)

	return {
		"hits": hits,
		"synergies": synergies,
		"steam_aoe_targets": steam_aoe_targets,
		"chain_aoe_targets": chain_aoe_targets,
		"defeated_ids": defeated_ids,
		"loot_events": loot_events,
		"hitstop_s": hitstop_s,
		"popups": popups_emitted,
		"chain_points": chain_points,
	}


func _step_spell_projectiles(dt: float) -> Array[Dictionary]:
	if _active_spell_projectiles.is_empty():
		return []
	var reports: Array[Dictionary] = []
	var survivors: Array[Dictionary] = []
	for proj: Dictionary in _active_spell_projectiles:
		var pos: Vector3 = proj["position"] as Vector3
		var vel: Vector3 = proj["velocity"] as Vector3
		var next_pos: Vector3 = pos + vel * dt
		var rem_s: float = float(proj["remaining_s"]) - dt
		var hit_radius: float = float(proj.get("hit_radius_m", 0.95))
		var hit_cid: String = ""
		var hit_world: bool = false
		var impact_pos: Vector3 = next_pos

		# Deterministic swept segment check against living hostiles
		var seg: Vector3 = next_pos - pos
		var seg_len_sq: float = maxf(seg.length_squared(), 1e-6)
		var uids: Array = _unit_state.keys()
		uids.sort()
		var best_t: float = 2.0
		for uid_raw: Variant in uids:
			var cid: String = str(uid_raw)
			var u: Dictionary = _unit_state[cid] as Dictionary
			if not bool(u.get("alive", true)) or str(u.get("disposition", "passive")) != "hostile":
				continue
			var c_pos: Vector3 = _get_creature_pos(cid) + Vector3(0.0, 0.85, 0.0)
			var t_proj: float = clampf((c_pos - pos).dot(seg) / seg_len_sq, 0.0, 1.0)
			var closest: Vector3 = pos + seg * t_proj
			if closest.distance_to(c_pos) <= hit_radius and t_proj < best_t:
				best_t = t_proj
				hit_cid = cid
				impact_pos = closest

		if hit_cid.is_empty():
			var trace_hit: Dictionary = Ammunition.trace(self, pos, next_pos, _weapon_player, false)
			if not trace_hit.is_empty():
				hit_world = true
				impact_pos = trace_hit["position"] as Vector3

		if not hit_cid.is_empty() or hit_world or rem_s <= 0.0:
			var norm_elem: String = str(proj["element"])
			var vfx_school: String = str(proj.get("raw_element", norm_elem))
			var delivery: String = str(proj.get("delivery", "projectile"))
			var fwd_xz: Vector3 = proj["forward"] as Vector3
			var aoe_r: float = float(proj.get("aoe_radius_m", 3.2))
			var base_dmg: float = float(proj.get("base_damage", 24.0))
			var target_list: Array[String] = []
			if not hit_cid.is_empty():
				target_list.append(hit_cid)
			for uid_raw: Variant in uids:
				var cid2: String = str(uid_raw)
				if cid2 == hit_cid:
					continue
				var u2: Dictionary = _unit_state[cid2] as Dictionary
				if bool(u2.get("alive", true)) and str(u2.get("disposition", "passive")) == "hostile":
					if _get_creature_pos(cid2).distance_to(impact_pos) <= aoe_r:
						target_list.append(cid2)
			var det: Dictionary = _resolve_spell_detonation(
				norm_elem,
				vfx_school,
				delivery,
				pos,
				fwd_xz,
				impact_pos,
				base_dmg,
				aoe_r,
				aoe_r,
				_weapon_player,
				target_list
			)
			if _vfx_pool != null and is_instance_valid(_vfx_pool) and _vfx_pool.has_method("spawn_styled_effect"):
				var sp_spec: Dictionary = SPELL_SCHOOL_SPECS.get(norm_elem, SPELL_SCHOOL_SPECS["arcane"]) as Dictionary
				_vfx_pool.call("spawn_styled_effect", str(sp_spec.get("vfx_route", "spell")), {"element": vfx_school}, impact_pos, Vector3.UP, fwd_xz * 2.5, 1.5, 95, -1)
			var rep: Dictionary = {
				"ok": true,
				"action": "spell_projectile_impact",
				"projectile_id": int(proj["id"]),
				"element": norm_elem,
				"delivery": delivery,
				"hit_kind": "creature" if not hit_cid.is_empty() else ("world" if hit_world else "expired"),
				"creature_id": hit_cid,
				"position": impact_pos,
				"hit_count": (det["hits"] as Array).size(),
				"hits": det["hits"],
				"synergies": det["synergies"],
				"defeated_ids": det["defeated_ids"],
				"loot_events": det["loot_events"],
			}
			spell_projectile_impact.emit(rep)
			combat_hit_resolved.emit(rep)
			reports.append(rep)
		else:
			proj["position"] = next_pos
			proj["remaining_s"] = rem_s
			survivors.append(proj)
	_active_spell_projectiles = survivors
	return reports


func _step_spell_zones(dt: float) -> void:
	if _active_spell_zones.is_empty():
		return
	var dt_ms: int = int(round(dt * 1000.0))
	var survivors: Array[Dictionary] = []
	for z: Dictionary in _active_spell_zones:
		var rem_ms: int = int(z["remaining_ms"]) - dt_ms
		if rem_ms <= 0:
			continue
		var accum_ms: int = int(z["tick_accum_ms"]) + dt_ms
		if accum_ms >= 1000:
			accum_ms -= 1000
			var z_pos: Vector3 = z["position"] as Vector3
			var z_rad: float = float(z["radius_m"])
			var z_dmg: float = float(z["tick_damage"])
			var z_elem: String = str(z["element"])
			var z_spec: Dictionary = SPELL_SCHOOL_SPECS.get(z_elem, SPELL_SCHOOL_SPECS["earth"]) as Dictionary
			var uids: Array = _unit_state.keys()
			uids.sort()
			for uid_raw: Variant in uids:
				var cid: String = str(uid_raw)
				var u: Dictionary = _unit_state[cid] as Dictionary
				if not bool(u.get("alive", true)) or str(u.get("disposition", "passive")) != "hostile":
					continue
				if _get_creature_pos(cid).distance_to(z_pos) <= z_rad:
					u["element_status"] = str(z_spec.get("status", "sundered"))
					u["status_timer_ms"] = maxi(int(u.get("status_timer_ms", 0)), 2200)
					_apply_weapon_wound(u, z_dmg, 0.15, _get_creature_pos(cid), Vector3.ZERO, Vector3.ZERO)
		z["remaining_ms"] = rem_ms
		z["tick_accum_ms"] = accum_ms
		survivors.append(z)
	_active_spell_zones = survivors


func _apply_steam_aoe_around(
	source_id: String,
	center: Vector3,
	aoe_dmg: float,
	defeated_ids: Array[String],
	loot_events: Array[Dictionary],
	player_node: Node
) -> Array[String]:
	var affected: Array[String] = []
	var uids: Array = _unit_state.keys()
	uids.sort()
	for uid_raw: Variant in uids:
		var cid: String = str(uid_raw)
		if cid == source_id:
			continue
		var u: Dictionary = _unit_state[cid] as Dictionary
		if not bool(u.get("alive", true)) or str(u.get("disposition", "passive")) != "hostile":
			continue
		var c_node: Node3D = _get_creature_node(cid)
		if c_node == null:
			continue
		if c_node.position.distance_to(center) > STEAM_AOE_RADIUS_M:
			continue

		var next_hp: float = maxf(0.0, float(u["hp"]) - aoe_dmg)
		u["hp"] = next_hp
		u["element_status"] = "steamed"
		u["status_timer_ms"] = 2500
		u["blind_timer_ms"] = maxi(int(u.get("blind_timer_ms", 0)), int(round(STEAM_AOE_BLIND_S * 1000.0)))
		u["stun_timer_ms"] = maxi(int(u.get("stun_timer_ms", 0)), int(round(STEAM_AOE_STAGGER_S * 1000.0)))
		var defeated: bool = next_hp <= 0.0
		if defeated:
			u["alive"] = false
			defeated_ids.append(cid)
		_unit_state[cid] = u
		_push_combat_state_to_ecology(u, c_node.position, Vector3.ZERO, "death" if defeated else "stagger", not defeated)
		if defeated:
			loot_events.append(_grant_creature_loot(u, c_node.position))
		_emit_directional_popup(c_node.position + Vector3(0.0, 1.5, 0.0), "BLIND -%d" % int(round(aoe_dmg)), Vector3.UP, Color(0.96, 0.90, 0.56, 1.0), 1.15, true, player_node)
		affected.append(cid)
	return affected


func _apply_electro_chain_around(
	source_id: String,
	center: Vector3,
	chain_dmg: float,
	defeated_ids: Array[String],
	loot_events: Array[Dictionary]
) -> Array[String]:
	var affected: Array[String] = []
	var uids: Array = _unit_state.keys()
	uids.sort()
	for uid_raw: Variant in uids:
		var cid: String = str(uid_raw)
		if cid == source_id:
			continue
		var u: Dictionary = _unit_state[cid] as Dictionary
		if not bool(u.get("alive", true)) or str(u.get("disposition", "passive")) != "hostile":
			continue
		var c_node: Node3D = _get_creature_node(cid)
		if c_node == null or c_node.position.distance_to(center) > ELECTRO_CHAIN_RADIUS_M:
			continue
		var next_hp: float = maxf(0.0, float(u["hp"]) - chain_dmg)
		u["hp"] = next_hp
		u["element_status"] = "shocked"
		u["status_timer_ms"] = 2800
		u["stun_timer_ms"] = maxi(int(u.get("stun_timer_ms", 0)), 900)
		var defeated: bool = next_hp <= 0.0
		if defeated:
			u["alive"] = false
			defeated_ids.append(cid)
		_unit_state[cid] = u
		_push_combat_state_to_ecology(u, c_node.position, Vector3.ZERO, "death" if defeated else "stagger", not defeated)
		if defeated:
			loot_events.append(_grant_creature_loot(u, c_node.position))
		affected.append(cid)
	return affected


func _grant_creature_loot(u: Dictionary, drop_pos: Vector3) -> Dictionary:
	if bool(u.get("loot_dropped", false)):
		return {"creature_id": str(u["id"]), "items": {}, "gold": 0, "xp": 0}
	u["loot_dropped"] = true
	_sync_weapon_hurtbox(u)

	var cid: String = str(u["id"])
	var death_serial: int = int(_creature_death_serials.get(cid, 0))
	var hunt_serial: int = int(u.get("hunt_serial", 0)) if cid == HUNT_TARGET_ID else 0
	if hunt_serial > 0 and hunt_serial <= death_serial:
		return {"creature_id": cid, "items": {}, "gold": 0, "xp": 0}
	var serial: int = hunt_serial if hunt_serial > 0 else death_serial + 1
	_creature_death_serials[cid] = serial
	var death_id: String = "%s:%d" % [cid, serial]
	var sp: String = str(u.get("species_id", "")).strip_edges().to_lower()
	var items: Dictionary = {}
	if SPECIES_LOOT_TABLES.has(sp):
		items = (SPECIES_LOOT_TABLES[sp] as Dictionary).duplicate(true)
	else:
		var canon_sp: String = _canonical_species_key(sp)
		if SPECIES_LOOT_TABLES.has(canon_sp):
			items = (SPECIES_LOOT_TABLES[canon_sp] as Dictionary).duplicate(true)
		else:
			items = {"monster_fang": 1, "iron_scrap": 1}

	var gold: int = int(u.get("gold_drop", 20))
	var xp: int = int(u.get("xp_reward", 40))
	_total_gold_earned += gold
	_total_xp_earned += xp

	for item_raw: Variant in items.keys():
		var item_id: String = str(item_raw)
		var qty: int = int(items[item_raw])
		if qty <= 0:
			continue
		_loot_inventory[item_id] = int(_loot_inventory.get(item_id, 0)) + qty
	_loot_inventory["copper"] = int(_loot_inventory.get("copper", 0)) + gold

	# Auto-feed [I] Inventory & [K] Workshop recipe feedstocks via exact deltas (no maxi resurrection!)
	_credit_world_inventory_delta(items, gold)
	_sync_inventory_to_world_and_hud()

	if _rpg_progression != null and is_instance_valid(_rpg_progression) and _rpg_progression.has_method("award_sub_profession_xp"):
		_rpg_progression.call("award_sub_profession_xp", maxi(10, xp / 2))

	_play_sfx("coin_clink", drop_pos)
	if _hud != null and is_instance_valid(_hud) and _hud.has_method("spawn_world_popup"):
		var parts: PackedStringArray = PackedStringArray()
		for k_raw: Variant in items.keys():
			parts.append("+%d %s" % [int(items[k_raw]), str(k_raw)])
		_hud.call("spawn_world_popup", drop_pos + Vector3(0.0, 1.9, 0.0), " ".join(parts), Color(1.0, 0.88, 0.36, 1.0), 1.12)

	loot_dropped.emit(cid, items.duplicate(true), gold, xp)
	trophy_requested.emit(death_id, sp, drop_pos)
	return {
		"creature_id": cid,
		"death_id": death_id,
		"species_id": sp,
		"items": items.duplicate(true),
		"gold": gold,
		"xp": xp,
	}


func get_inventory() -> Dictionary:
	return _loot_inventory.duplicate(true)


func get_workshop_recipes() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for r: Dictionary in WILDS_WORKSHOP_RECIPES:
		var rec: Dictionary = r.duplicate(true)
		rec["can_craft"] = can_craft_wilds_recipe(str(r["recipe_id"]))
		out.append(rec)
	return out


func can_craft_wilds_recipe(recipe_id: String) -> bool:
	for r: Dictionary in WILDS_WORKSHOP_RECIPES:
		if str(r["recipe_id"]) == recipe_id:
			var inputs: Dictionary = r.get("inputs", {}) as Dictionary
			for k_raw: Variant in inputs.keys():
				if int(_loot_inventory.get(str(k_raw), 0)) < int(inputs[k_raw]):
					return false
			return true
	return false


func craft_wilds_recipe(recipe_id: String) -> Dictionary:
	for r: Dictionary in WILDS_WORKSHOP_RECIPES:
		if str(r["recipe_id"]) != recipe_id:
			continue
		var inputs: Dictionary = r.get("inputs", {}) as Dictionary
		for k_raw: Variant in inputs.keys():
			var ik: String = str(k_raw)
			if int(_loot_inventory.get(ik, 0)) < int(inputs[k_raw]):
				return {"ok": false, "reason": "insufficient_materials", "missing_item": ik}
		for k_raw: Variant in inputs.keys():
			var ik: String = str(k_raw)
			_loot_inventory[ik] = int(_loot_inventory.get(ik, 0)) - int(inputs[k_raw])
		var out_item: String = str(r["output_item"])
		var out_qty: int = int(r["output_qty"])
		_crafted_items[out_item] = int(_crafted_items.get(out_item, 0)) + out_qty
		_loot_inventory[out_item] = int(_loot_inventory.get(out_item, 0)) + out_qty
		_play_sfx("craft_anvil", _last_player_pos)
		_sync_inventory_to_world_and_hud()
		return {"ok": true, "recipe_id": recipe_id, "output_item": out_item, "output_qty": out_qty}
	return {"ok": false, "reason": "unknown_recipe", "recipe_id": recipe_id}


func _credit_world_inventory_delta(items: Dictionary, gold: int) -> void:
	if _world_root == null or not is_instance_valid(_world_root):
		return
	var w_inv: Variant = _world_root.get("_inventory")
	if not (w_inv is Dictionary):
		return
	var wd: Dictionary = w_inv as Dictionary
	for k_raw: Variant in items.keys():
		var ik: String = str(k_raw)
		var qty: int = int(items[k_raw])
		if qty <= 0:
			continue
		wd[ik] = int(wd.get(ik, 0)) + qty
		if ik == "wild_herb":
			wd["herbs"] = int(wd.get("herbs", 0)) + qty
		elif ik == "iron_scrap":
			wd["iron_ore"] = int(wd.get("iron_ore", 0)) + qty
		elif ik == "slime_core":
			wd["ember_shards"] = int(wd.get("ember_shards", 0)) + qty
	if gold > 0:
		wd["copper"] = int(wd.get("copper", 0)) + gold


func _sync_inventory_to_world_and_hud() -> void:
	var hud_inv: Dictionary = _loot_inventory.duplicate(true)
	if _world_root != null and is_instance_valid(_world_root):
		var w_inv: Variant = _world_root.get("_inventory")
		if w_inv is Dictionary:
			hud_inv = (w_inv as Dictionary).duplicate(true)
	else:
		# Standalone test bridge without SeedWorldMain host
		hud_inv["herbs"] = int(hud_inv.get("herbs", 0)) + int(_loot_inventory.get("wild_herb", 0))
		hud_inv["iron_ore"] = int(hud_inv.get("iron_ore", 0)) + int(_loot_inventory.get("iron_scrap", 0))
		hud_inv["ember_shards"] = int(hud_inv.get("ember_shards", 0)) + int(_loot_inventory.get("slime_core", 0))

	if _hud != null and is_instance_valid(_hud) and _hud.has_method("update_inventory"):
		_hud.call("update_inventory", hud_inv, 0)


# =============================================================================
# 5. Live [E] 6-Gate Fail-Closed Naming Evolution Ritual
# =============================================================================

func grant_naming_authority(tokens: int = 1, authority_tier: int = 2, namer_id: String = "player_hero") -> void:
	_naming_authority_tokens = maxi(0, _naming_authority_tokens + tokens)
	_naming_authority_tier = maxi(_naming_authority_tier, authority_tier)
	if not namer_id.strip_edges().is_empty():
		_authorized_namers[namer_id.strip_edges()] = true


func set_naming_authority(tokens: int, authority_tier: int) -> void:
	_naming_authority_tokens = maxi(0, tokens)
	_naming_authority_tier = maxi(0, authority_tier)


func set_player_mana(mana_val: int) -> void:
	_player_mana = clampi(mana_val, 0, maxi(_player_max_mana, mana_val))
	if _rpg_progression != null and is_instance_valid(_rpg_progression):
		_rpg_progression.set("_mana", _player_mana)


func get_player_mana() -> int:
	if _rpg_progression != null and is_instance_valid(_rpg_progression):
		var m_var: Variant = _rpg_progression.get("_mana")
		if m_var != null:
			_player_mana = int(m_var)
	return _player_mana


func set_creature_bond(creature_id: String, bond_level: float, yielded: bool = false) -> bool:
	if creature_id == HUNT_TARGET_ID:
		return false
	if not _unit_state.has(creature_id):
		return false
	var u: Dictionary = _unit_state[creature_id] as Dictionary
	u["bond_level"] = clampf(bond_level, 0.0, 1.0)
	if yielded:
		u["yielded"] = true
		u["defeat_yield_eligible"] = true
	_unit_state[creature_id] = u
	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("apply_creature_state_override"):
		_npc_ecology.call("apply_creature_state_override", creature_id, {
			"bond_level": float(u["bond_level"]),
			"yielded": bool(u["yielded"]),
			"defeat_yield_eligible": bool(u["defeat_yield_eligible"]),
		})
	return true


func preview_naming_ritual(
	creature_id: String,
	given_name: String,
	ritual_ctx: Dictionary = {}
) -> Dictionary:
	var passed_gates: Array[String] = []

	# Gate 1: Target exists, alive, not yet evolved, and species has canonical evolution lineage
	if creature_id == HUNT_TARGET_ID:
		return {"ok": false, "failed_gate": "gate_1_species_evolvable", "reason": "active_hunt_target", "passed_gates": passed_gates}
	if not _unit_state.has(creature_id):
		return {"ok": false, "failed_gate": "gate_1_species_evolvable", "reason": "unknown_creature", "passed_gates": passed_gates}
	var u: Dictionary = _unit_state[creature_id] as Dictionary
	if not bool(u.get("alive", false)):
		return {"ok": false, "failed_gate": "gate_1_species_evolvable", "reason": "creature_not_alive", "passed_gates": passed_gates}
	if bool(u.get("evolved", false)):
		return {"ok": false, "failed_gate": "gate_1_species_evolvable", "reason": "already_evolved", "passed_gates": passed_gates}
	var canon_sp: String = _canonical_species_key(str(u.get("species_id", "")))
	if not EVOLUTION_PATHS.has(canon_sp):
		return {"ok": false, "failed_gate": "gate_1_species_evolvable", "reason": "species_not_evolvable", "species_id": str(u.get("species_id", "")), "passed_gates": passed_gates}
	var path: Dictionary = EVOLUTION_PATHS[canon_sp] as Dictionary
	passed_gates.append("gate_1_species_evolvable")

	# Gate 2: Valid, unique true name (2..24 chars, zero ' \u00b7 ', zero emoji)
	var clean_name: String = given_name.strip_edges()
	if clean_name.length() < 2 or clean_name.length() > 24:
		return {"ok": false, "failed_gate": "gate_2_valid_given_name", "reason": "invalid_name_length", "passed_gates": passed_gates}
	if clean_name.contains(" \u00b7 ") or _contains_disallowed_symbol(clean_name):
		return {"ok": false, "failed_gate": "gate_2_valid_given_name", "reason": "invalid_name_characters", "passed_gates": passed_gates}
	var lower_name: String = clean_name.to_lower()
	if _claimed_names.has(lower_name) and str(_claimed_names[lower_name]) != creature_id:
		return {"ok": false, "failed_gate": "gate_2_valid_given_name", "reason": "name_already_claimed", "passed_gates": passed_gates}
	passed_gates.append("gate_2_valid_given_name")

	# Gate 3: Bond / Defeat-Yield eligibility
	var bond_val: float = float(u.get("bond_level", 0.0))
	var yielded: bool = bool(u.get("yielded", false)) or bool(u.get("defeat_yield_eligible", false))
	var min_bond: float = float(path.get("min_bond", 0.60))
	if bond_val < min_bond and not yielded:
		return {
			"ok": false,
			"failed_gate": "gate_3_bond_or_defeat_yield",
			"reason": "insufficient_bond_or_yield",
			"bond_level": bond_val,
			"required_bond": min_bond,
			"passed_gates": passed_gates,
		}
	passed_gates.append("gate_3_bond_or_defeat_yield")

	# Gate 4: Naming authority token, tier & authorized namer
	var namer_id: String = str(ritual_ctx.get("namer_id", "player_hero")).strip_edges()
	var tokens_avail: int = int(ritual_ctx.get("naming_authority_tokens", _naming_authority_tokens))
	var tier_avail: int = int(ritual_ctx.get("naming_authority_tier", _naming_authority_tier))
	var req_tier: int = int(path.get("min_authority_tier", 1))
	if not _authorized_namers.has(namer_id):
		return {"ok": false, "failed_gate": "gate_4_naming_authority_token", "reason": "unauthorized_namer", "namer_id": namer_id, "passed_gates": passed_gates}
	if tokens_avail < 1:
		return {"ok": false, "failed_gate": "gate_4_naming_authority_token", "reason": "missing_naming_authority_token", "passed_gates": passed_gates}
	if tier_avail < req_tier:
		return {"ok": false, "failed_gate": "gate_4_naming_authority_token", "reason": "authority_tier_too_low", "tier": tier_avail, "required_tier": req_tier, "passed_gates": passed_gates}
	passed_gates.append("gate_4_naming_authority_token")

	# Gate 5: Player Mana cost
	var cur_mana: int = int(ritual_ctx.get("player_mana", get_player_mana()))
	var mana_cost: int = int(path.get("mana_cost", 35))
	if cur_mana < mana_cost:
		return {
			"ok": false,
			"failed_gate": "gate_5_mana_cost",
			"reason": "insufficient_mana",
			"mana": cur_mana,
			"mana_cost": mana_cost,
			"passed_gates": passed_gates,
		}
	passed_gates.append("gate_5_mana_cost")

	# Gate 6: Proximity (<= 5.0m) & habitat/body-scale clearance
	var max_dist_m: float = float(ritual_ctx.get("max_distance_m", 5.0))
	var c_node: Node3D = _get_creature_node(creature_id)
	var dist_m: float = 0.0
	if ritual_ctx.has("distance_m"):
		dist_m = float(ritual_ctx["distance_m"])
	elif c_node != null and (ritual_ctx.has("player_pos") or _last_player_pos != Vector3.ZERO):
		var p_pos: Vector3 = _vec3_from_variant(ritual_ctx.get("player_pos", _last_player_pos))
		dist_m = c_node.position.distance_to(p_pos)
	if dist_m > max_dist_m:
		return {
			"ok": false,
			"failed_gate": "gate_6_proximity_and_clearance",
			"reason": "target_out_of_ritual_range",
			"distance_m": snappedf(dist_m, 0.01),
			"max_distance_m": max_dist_m,
			"passed_gates": passed_gates,
		}
	var avail_clear: float = float(ritual_ctx.get("available_clearance_m", 4.5))
	var req_clear: float = float(path.get("required_clearance_m", 2.4))
	if avail_clear < req_clear:
		return {
			"ok": false,
			"failed_gate": "gate_6_proximity_and_clearance",
			"reason": "insufficient_clearance",
			"available_clearance_m": avail_clear,
			"required_clearance_m": req_clear,
			"passed_gates": passed_gates,
		}
	passed_gates.append("gate_6_proximity_and_clearance")

	return {
		"ok": true,
		"creature_id": creature_id,
		"from_species": str(u["species_id"]),
		"to_species": str(path["to_species"]),
		"given_name": clean_name,
		"namer_id": namer_id,
		"mana_cost": mana_cost,
		"path": path.duplicate(true),
		"passed_gates": passed_gates,
		"gate_count": passed_gates.size(),
	}


func perform_naming_ritual(
	creature_id: String,
	given_name: String,
	ritual_ctx: Dictionary = {}
) -> Dictionary:
	var preview: Dictionary = preview_naming_ritual(creature_id, given_name, ritual_ctx)
	if not bool(preview.get("ok", false)):
		_play_sfx("ui_error", _last_player_pos)
		naming_ritual_resolved.emit(preview)
		return preview

	# All 6 gates passed -> atomic commit!
	var path: Dictionary = preview["path"] as Dictionary
	var clean_name: String = str(preview["given_name"])
	var mana_cost: int = int(preview["mana_cost"])
	var namer_id: String = str(preview["namer_id"])

	var cur_mana: int = get_player_mana()
	set_player_mana(maxi(0, cur_mana - mana_cost))
	if not ritual_ctx.has("naming_authority_tokens"):
		_naming_authority_tokens = maxi(0, _naming_authority_tokens - 1)

	var u: Dictionary = _unit_state[creature_id] as Dictionary
	var prev_species: String = str(u["species_id"])
	var to_species: String = str(path["to_species"])
	var to_rank: String = str(path["promoted_rank"])
	var to_role: String = str(path["promoted_role"])
	var rcfg: Dictionary = RANK_CONFIG[to_rank] as Dictionary
	var rlcfg: Dictionary = ROLE_CONFIG[to_role] as Dictionary

	var new_max_hp: float = snappedf(float(u["max_hp"]) * float(path["hp_mult"]), 1.0)
	var new_atk: float = snappedf(float(u["atk"]) * float(path["atk_mult"]), 1.0)
	var new_def: float = snappedf(float(u["def"]) * float(path["def_mult"]), 1.0)
	var new_scale: float = float(path["scale_mult"])
	var aura_col: Color = path["aura_color"] as Color
	var aura_energy: float = float(path["aura_energy"])
	var title_zh: String = str(path["title_zh"])
	var display_name: String = "%s「%s」" % [title_zh, clean_name]

	u["species_id"] = to_species
	u["family_id"] = str(path["to_family_id"])
	u["given_name"] = clean_name
	u["title_zh"] = title_zh
	u["name_zh"] = display_name
	u["rank"] = to_rank
	u["rank_id"] = str(rcfg["rank_id"])
	u["rank_zh"] = str(rcfg["rank_zh"])
	u["role"] = to_role
	u["role_id"] = str(rlcfg["role_id"])
	u["role_zh"] = str(rlcfg["role_zh"])
	u["is_commander"] = bool(path["is_commander"])
	u["max_hp"] = new_max_hp
	u["hp"] = new_max_hp
	u["atk"] = new_atk
	u["def"] = new_def
	u["effective_atk"] = new_atk
	u["effective_def"] = new_def
	u["disposition"] = "allied"
	u["evolved"] = true
	u["evolution_stage"] = int(u.get("evolution_stage", 0)) + 1
	u["visual_scale"] = new_scale
	u["emissive_aura_color"] = aura_col
	u["emissive_aura_energy"] = aura_energy
	u["ecology_state"] = "idle"
	_unit_state[creature_id] = u
	_sync_weapon_hurtbox(u)
	_claimed_names[clean_name.to_lower()] = creature_id

	var sq_id: String = str(u.get("squad_id", ""))
	if not sq_id.is_empty() and bool(u["is_commander"]):
		_register_squad_member(sq_id, creature_id, true)

	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("apply_creature_state_override"):
		_npc_ecology.call("apply_creature_state_override", creature_id, {
			"species_id": to_species,
			"family_id": str(u["family_id"]),
			"name_zh": display_name,
			"given_name": clean_name,
			"title_zh": title_zh,
			"rank": to_rank,
			"rank_id": str(u["rank_id"]),
			"rank_zh": str(u["rank_zh"]),
			"role": to_role,
			"combat_role_id": str(u["role_id"]),
			"combat_role_zh": str(u["role_zh"]),
			"is_commander": bool(u["is_commander"]),
			"disposition": "allied",
			"hp": new_max_hp,
			"max_hp": new_max_hp,
			"atk": new_atk,
			"def": new_def,
			"evolved": true,
			"evolution_stage": int(u["evolution_stage"]),
			"visual_scale": new_scale,
			"emissive_aura_color": aura_col,
			"emissive_aura_energy": aura_energy,
			"emergent_state": "idle",
		})

	if _rpg_progression != null and is_instance_valid(_rpg_progression):
		if _rpg_progression.has_method("register_encounter_unit"):
			_rpg_progression.call("register_encounter_unit", creature_id, to_species, to_rank, to_role, bool(u["is_commander"]), 8, 5)
		if _rpg_progression.has_signal("evolution_committed"):
			_rpg_progression.emit_signal("evolution_committed", creature_id, to_species, clean_name)

	var c_node: Node3D = _get_creature_node(creature_id)
	var fx_pos: Vector3 = c_node.position if c_node != null else _last_player_pos
	# Auto-enlist evolved named retainer into active party companion roster
	register_party_companion({
		"id": creature_id,
		"name_zh": display_name,
		"role": to_role,
		"rank": to_rank,
		"species_id": to_species,
		"source": "named_retainer",
		"stance": "defensive",
		"hp": new_max_hp,
		"max_hp": new_max_hp,
		"atk": new_atk,
		"def": new_def,
		"pos": fx_pos,
		"is_evolved_retainer": true,
	})
	_play_sfx("evolution_fanfare", fx_pos)
	if _hud != null and is_instance_valid(_hud):
		if _hud.has_method("show_toast"):
			_hud.call("show_toast", "真名演化达成: %s (%s/%s)" % [display_name, str(u["rank_zh"]), str(u["role_zh"])], 3.2)
		if _hud.has_method("spawn_world_popup"):
			_hud.call("spawn_world_popup", fx_pos + Vector3(0.0, 2.2, 0.0), "EVOLVED! %s" % clean_name, aura_col, 1.55)

	var record: Dictionary = {
		"creature_id": creature_id,
		"from_species": prev_species,
		"to_species": to_species,
		"given_name": clean_name,
		"title_zh": title_zh,
		"namer_id": namer_id,
		"rank": to_rank,
		"role": to_role,
		"visual_scale_x1000": int(round(new_scale * 1000.0)),
		"aura_hex": aura_col.to_html(false),
		"mana_spent": int(mana_cost),
		"sim_clock_ms": int(_sim_clock_ms),
	}
	_evolution_history.append(record)

	var result: Dictionary = {
		"ok": true,
		"creature_id": creature_id,
		"from_species": prev_species,
		"to_species": to_species,
		"given_name": clean_name,
		"title_zh": title_zh,
		"name_zh": display_name,
		"rank": to_rank,
		"role": to_role,
		"is_commander": bool(u["is_commander"]),
		"max_hp": new_max_hp,
		"atk": new_atk,
		"def": new_def,
		"visual_scale": new_scale,
		"emissive_aura_color_hex": aura_col.to_html(false),
		"emissive_aura_energy": aura_energy,
		"mana_remaining": get_player_mana(),
		"tokens_remaining": _naming_authority_tokens,
		"passed_gates": preview["passed_gates"],
		"gate_count": 6,
		"record": record,
	}
	naming_ritual_resolved.emit(result)
	return result


func try_interact_e_naming(
	player_pos: Vector3,
	forward: Vector3,
	given_name: String = "",
	ritual_ctx: Dictionary = {}
) -> Dictionary:
	var best_id: String = ""
	var best_dist: float = 5.0
	var fwd_xz: Vector3 = Vector3(forward.x, 0.0, forward.z)
	fwd_xz = fwd_xz.normalized() if fwd_xz.length_squared() > 1e-6 else Vector3(0.0, 0.0, -1.0)

	var uids: Array = _unit_state.keys()
	uids.sort()
	for uid_raw: Variant in uids:
		var cid: String = str(uid_raw)
		if cid == HUNT_TARGET_ID:
			continue
		var u: Dictionary = _unit_state[cid] as Dictionary
		if not bool(u.get("alive", false)) or bool(u.get("evolved", false)):
			continue
		if not _is_evolvable_species(str(u["species_id"])):
			continue
		var cn: Node3D = _get_creature_node(cid)
		if cn == null:
			continue
		var d: float = cn.position.distance_to(player_pos)
		if d <= best_dist:
			var dvec: Vector3 = Vector3(cn.position.x - player_pos.x, 0.0, cn.position.z - player_pos.z)
			if d <= 2.0 or (dvec.length() > 0.05 and fwd_xz.dot(dvec.normalized()) >= 0.0):
				best_dist = d
				best_id = cid

	if best_id.is_empty():
		return {"ok": false, "reason": "no_evolvable_creature_in_range"}

	var ctx: Dictionary = ritual_ctx.duplicate(true)
	ctx["player_pos"] = player_pos
	ctx["distance_m"] = best_dist
	if given_name.strip_edges().is_empty():
		var preview: Dictionary = preview_naming_ritual(best_id, "TempCheck", ctx)
		return {
			"ok": true,
			"mode": "prompt",
			"creature_id": best_id,
			"prompt_text": "[E] 举行真名授名演化仪式 (%s)" % str((_unit_state[best_id] as Dictionary).get("name_zh", best_id)),
			"ready": bool(preview.get("ok", false)),
			"preview": preview,
		}
	return perform_naming_ritual(best_id, given_name, ctx)


# =============================================================================
# 6. Bit-Exact F5/F9 Snapshot & Restore
# =============================================================================

func export_snapshot() -> Dictionary:
	var units_snap: Array[Dictionary] = []
	var uids: Array = _unit_state.keys()
	uids.sort()
	for uid_raw: Variant in uids:
		var cid: String = str(uid_raw)
		var u: Dictionary = _unit_state[cid] as Dictionary
		var pos_v: Vector3 = _get_creature_pos(cid)
		var yaw_mrad: int = int(round(_get_creature_yaw(cid) * 1000.0))
		var aura_c: Color = u.get("emissive_aura_color", Color(0.0, 0.0, 0.0, 0.0)) as Color
		units_snap.append({
			"id": cid,
			"species_id": str(u["species_id"]),
			"family_id": str(u["family_id"]),
			"clade": str(u["clade"]),
			"name_zh": str(u["name_zh"]),
			"given_name": str(u["given_name"]),
			"title_zh": str(u["title_zh"]),
			"disposition": str(u["disposition"]),
			"rank": str(u["rank"]),
			"rank_id": str(u["rank_id"]),
			"rank_zh": str(u["rank_zh"]),
			"role": str(u["role"]),
			"role_id": str(u["role_id"]),
			"role_zh": str(u["role_zh"]),
			"is_commander": bool(u["is_commander"]),
			"squad_id": str(u["squad_id"]),
			"commander_buff_active": bool(u["commander_buff_active"]),
			"tactical_order": str(u["tactical_order"]),
			"hp_x10": int(round(float(u["hp"]) * 10.0)),
			"max_hp_x10": int(round(float(u["max_hp"]) * 10.0)),
			"atk_x10": int(round(float(u["atk"]) * 10.0)),
			"def_x10": int(round(float(u["def"]) * 10.0)),
			"alive": bool(u["alive"]),
			"yielded": bool(u["yielded"]),
			"defeat_yield_eligible": bool(u["defeat_yield_eligible"]),
			"bond_x1000": int(round(float(u["bond_level"]) * 1000.0)),
			"evolved": bool(u["evolved"]),
			"evolution_stage": int(u["evolution_stage"]),
			"visual_scale_x1000": int(round(float(u["visual_scale"]) * 1000.0)),
			"aura_rgba": [
				clampi(int(round(aura_c.r * 255.0)), 0, 255),
				clampi(int(round(aura_c.g * 255.0)), 0, 255),
				clampi(int(round(aura_c.b * 255.0)), 0, 255),
				clampi(int(round(aura_c.a * 255.0)), 0, 255),
			],
			"aura_energy_x100": int(round(float(u["emissive_aura_energy"]) * 100.0)),
			"ecology_state": str(u["ecology_state"]),
			"active_primitive": str(u["active_primitive"]),
			"element_status": str(u["element_status"]),
			"status_timer_ms": int(u["status_timer_ms"]),
			"stun_timer_ms": int(u["stun_timer_ms"]),
			"blind_timer_ms": int(u["blind_timer_ms"]),
			"aggro_timer_ms": int(u["aggro_timer_ms"]),
			"loot_dropped": bool(u["loot_dropped"]),
			"hunt_serial": int(u.get("hunt_serial", 0)),
			"pos_mm": [
				int(round(pos_v.x * POS_QUANT_MM)),
				int(round(pos_v.y * POS_QUANT_MM)),
				int(round(pos_v.z * POS_QUANT_MM)),
			],
			"yaw_mrad": yaw_mrad,
		})

	var squads_snap: Array[Dictionary] = []
	var sq_ids: Array = _squads.keys()
	sq_ids.sort()
	for sid_raw: Variant in sq_ids:
		var sq: Dictionary = _squads[sid_raw] as Dictionary
		var sorted_m: Array = (sq.get("member_ids", []) as Array).duplicate()
		sorted_m.sort()
		squads_snap.append({
			"squad_id": str(sq["squad_id"]),
			"commander_id": str(sq.get("commander_id", "")),
			"member_ids": sorted_m,
			"alerted": bool(sq.get("alerted", false)),
			"rally_timer_ms": int(sq.get("rally_timer_ms", 0)),
			"active_order": str(sq.get("active_order", "patrol")),
			"orders_issued": int(sq.get("orders_issued", 0)),
		})

	var inv_sorted: Dictionary = {}
	var ikeys: Array = _loot_inventory.keys()
	ikeys.sort()
	for ik_raw: Variant in ikeys:
		inv_sorted[str(ik_raw)] = int(_loot_inventory[ik_raw])

	var claimed_sorted: Dictionary = {}
	var ckeys: Array = _claimed_names.keys()
	ckeys.sort()
	for ck_raw: Variant in ckeys:
		claimed_sorted[str(ck_raw)] = str(_claimed_names[ck_raw])

	var evo_hist_snap: Array[Dictionary] = []
	for er: Dictionary in _evolution_history:
		evo_hist_snap.append({
			"creature_id": str(er.get("creature_id", "")),
			"from_species": str(er.get("from_species", "")),
			"to_species": str(er.get("to_species", "")),
			"given_name": str(er.get("given_name", "")),
			"title_zh": str(er.get("title_zh", "")),
			"namer_id": str(er.get("namer_id", "")),
			"rank": str(er.get("rank", "")),
			"role": str(er.get("role", "")),
			"visual_scale_x1000": int(er.get("visual_scale_x1000", 1000)),
			"aura_hex": str(er.get("aura_hex", "")),
			"mana_spent": int(er.get("mana_spent", 0)),
			"sim_clock_ms": int(er.get("sim_clock_ms", 0)),
		})

	var spell_proj_snap: Array[Dictionary] = []
	for sp: Dictionary in _active_spell_projectiles:
		var sp_pos: Vector3 = sp["position"] as Vector3
		var sp_vel: Vector3 = sp["velocity"] as Vector3
		var sp_fwd: Vector3 = sp["forward"] as Vector3
		spell_proj_snap.append({
			"id": int(sp["id"]),
			"element": str(sp["element"]),
			"raw_element": str(sp.get("raw_element", sp["element"])),
			"delivery": str(sp.get("delivery", "projectile")),
			"pos_mm": [int(round(sp_pos.x * POS_QUANT_MM)), int(round(sp_pos.y * POS_QUANT_MM)), int(round(sp_pos.z * POS_QUANT_MM))],
			"vel_mm": [int(round(sp_vel.x * POS_QUANT_MM)), int(round(sp_vel.y * POS_QUANT_MM)), int(round(sp_vel.z * POS_QUANT_MM))],
			"fwd_mm": [int(round(sp_fwd.x * POS_QUANT_MM)), int(round(sp_fwd.y * POS_QUANT_MM)), int(round(sp_fwd.z * POS_QUANT_MM))],
			"remaining_ms": int(round(float(sp["remaining_s"]) * 1000.0)),
			"aoe_mm": int(round(float(sp.get("aoe_radius_m", 3.2)) * POS_QUANT_MM)),
			"hit_r_mm": int(round(float(sp.get("hit_radius_m", 0.95)) * POS_QUANT_MM)),
			"base_dmg_x10": int(round(float(sp.get("base_damage", 24.0)) * 10.0)),
		})
	var spell_zone_snap: Array[Dictionary] = []
	for sz: Dictionary in _active_spell_zones:
		var sz_pos: Vector3 = sz["position"] as Vector3
		spell_zone_snap.append({
			"id": int(sz["id"]),
			"element": str(sz["element"]),
			"raw_element": str(sz.get("raw_element", sz["element"])),
			"pos_mm": [int(round(sz_pos.x * POS_QUANT_MM)), int(round(sz_pos.y * POS_QUANT_MM)), int(round(sz_pos.z * POS_QUANT_MM))],
			"radius_mm": int(round(float(sz["radius_m"]) * POS_QUANT_MM)),
			"remaining_ms": int(sz["remaining_ms"]),
			"tick_accum_ms": int(sz["tick_accum_ms"]),
			"tick_dmg_x10": int(round(float(sz["tick_damage"]) * 10.0)),
		})

	return {
		"schema_version": SCHEMA_VERSION,
		"sim_clock_ms": _sim_clock_ms,
		"combo_step": _combo_step,
		"combo_window_ms": _combo_window_ms,
		"player_mana": get_player_mana(),
		"player_max_mana": _player_max_mana,
		"naming_authority_tokens": _naming_authority_tokens,
		"naming_authority_tier": _naming_authority_tier,
		"total_gold_earned": _total_gold_earned,
		"total_xp_earned": _total_xp_earned,
		"loot_inventory": inv_sorted,
		"claimed_names": claimed_sorted,
		"evolution_history": evo_hist_snap,
		"squads": squads_snap,
		"units": units_snap,
		"weapon_actions": _weapon_actions.export_snapshot(),
		"ammunition": _ammunition.export_snapshot(),
		"spell_projectiles": spell_proj_snap,
		"spell_zones": spell_zone_snap,
		"next_spell_projectile_id": _next_spell_projectile_id,
		"creature_death_serials": _creature_death_serials.duplicate(),
		"active_player_weapon": {
			"item_id": str(_active_player_weapon.get("item_id", "sword")),
			"instance_id": str(_active_player_weapon.get("instance_id", "inst_starter_sword")),
			"weapon_class": str(_active_player_weapon.get("weapon_class", "1h_sword")),
			"combat_set_id": str(_active_player_weapon.get("combat_set_id", "1h_sword")),
			"offhand_item_id": str(_active_player_weapon.get("offhand_item_id", "")),
			"offhand_instance_id": str(_active_player_weapon.get("offhand_instance_id", "")),
			"offhand_weapon_class": str(_active_player_weapon.get("offhand_weapon_class", "")),
			"swap_count": int(_active_player_weapon.get("swap_count", 0)),
			"last_swap_sim_ms": int(_active_player_weapon.get("last_swap_sim_ms", 0)),
		},
		"party_companions": _export_party_companions_snapshot(),
	}


func export_snapshot_json() -> String:
	return JSON.stringify(export_snapshot(), "", true)


func compute_snapshot_sha256() -> String:
	return export_snapshot_json().sha256_text()


func import_snapshot_json(json_str: String) -> bool:
	var parsed: Variant = JSON.parse_string(json_str)
	if not (parsed is Dictionary):
		return false
	return import_snapshot(parsed as Dictionary)


func _on_ecology_web_snare_triggered(snare_info: Dictionary) -> void:
	var tid: String = str(snare_info.get("target_id", ""))
	if not tid.is_empty() and _unit_state.has(tid):
		var tu: Dictionary = _unit_state[tid] as Dictionary
		tu["element_status"] = "web_snared"
		var dur_ms: int = int(round(float(snare_info.get("duration_s", 3.0)) * 1000.0))
		tu["status_timer_ms"] = maxi(int(tu.get("status_timer_ms", 0)), dur_ms)
		_unit_state[tid] = tu


func _on_ecology_monster_lair_unbound(lair_id: String, _despawn_members: bool = false) -> void:
	var lid: String = lair_id.strip_edges()
	if not lid.is_empty():
		unregister_campfire("lair_hearth_%s" % lid)


func import_snapshot(data: Dictionary) -> bool:
	if int(data.get("schema_version", 0)) != SCHEMA_VERSION:
		return false
	_unit_kinematics.clear()

	_sim_clock_ms = int(data.get("sim_clock_ms", 0))
	_combo_step = int(data.get("combo_step", 0))
	_combo_window_ms = int(data.get("combo_window_ms", 0))
	_player_max_mana = int(data.get("player_max_mana", 120))
	set_player_mana(int(data.get("player_mana", _player_max_mana)))
	_naming_authority_tokens = int(data.get("naming_authority_tokens", 0))
	_naming_authority_tier = int(data.get("naming_authority_tier", 0))
	_total_gold_earned = int(data.get("total_gold_earned", 0))
	_total_xp_earned = int(data.get("total_xp_earned", 0))

	_loot_inventory.clear()
	var inv_raw: Variant = data.get("loot_inventory", {})
	if inv_raw is Dictionary:
		for ik_raw: Variant in (inv_raw as Dictionary).keys():
			_loot_inventory[str(ik_raw)] = int((inv_raw as Dictionary)[ik_raw])

	_claimed_names.clear()
	var cn_raw: Variant = data.get("claimed_names", {})
	if cn_raw is Dictionary:
		for ck_raw: Variant in (cn_raw as Dictionary).keys():
			_claimed_names[str(ck_raw)] = str((cn_raw as Dictionary)[ck_raw])

	_evolution_history.clear()
	var eh_raw: Variant = data.get("evolution_history", [])
	if eh_raw is Array:
		for e_raw: Variant in (eh_raw as Array):
			if e_raw is Dictionary:
				var ed: Dictionary = e_raw as Dictionary
				_evolution_history.append({
					"creature_id": str(ed.get("creature_id", "")),
					"from_species": str(ed.get("from_species", "")),
					"to_species": str(ed.get("to_species", "")),
					"given_name": str(ed.get("given_name", "")),
					"title_zh": str(ed.get("title_zh", "")),
					"namer_id": str(ed.get("namer_id", "")),
					"rank": str(ed.get("rank", "")),
					"role": str(ed.get("role", "")),
					"visual_scale_x1000": int(ed.get("visual_scale_x1000", 1000)),
					"aura_hex": str(ed.get("aura_hex", "")),
					"mana_spent": int(ed.get("mana_spent", 0)),
					"sim_clock_ms": int(ed.get("sim_clock_ms", 0)),
				})

	_squads.clear()
	var sq_raw: Variant = data.get("squads", [])
	if sq_raw is Array:
		for s_raw: Variant in (sq_raw as Array):
			if s_raw is Dictionary:
				var sd: Dictionary = (s_raw as Dictionary).duplicate(true)
				_squads[str(sd.get("squad_id", ""))] = sd

	var units_raw: Variant = data.get("units", [])
	if units_raw is Array:
		for u_raw: Variant in (units_raw as Array):
			if not (u_raw is Dictionary):
				continue
			var us: Dictionary = u_raw as Dictionary
			var cid: String = str(us.get("id", ""))
			if cid.is_empty() or not _unit_state.has(cid):
				continue
			var u: Dictionary = _unit_state[cid] as Dictionary
			u["species_id"] = str(us.get("species_id", u["species_id"]))
			u["family_id"] = str(us.get("family_id", u["family_id"]))
			u["clade"] = str(us.get("clade", u["clade"]))
			u["name_zh"] = str(us.get("name_zh", u["name_zh"]))
			u["given_name"] = str(us.get("given_name", ""))
			u["title_zh"] = str(us.get("title_zh", ""))
			u["disposition"] = str(us.get("disposition", u["disposition"]))
			u["rank"] = str(us.get("rank", u["rank"]))
			u["rank_id"] = str(us.get("rank_id", u["rank_id"]))
			u["rank_zh"] = str(us.get("rank_zh", u["rank_zh"]))
			u["role"] = str(us.get("role", u["role"]))
			u["role_id"] = str(us.get("role_id", u["role_id"]))
			u["role_zh"] = str(us.get("role_zh", u["role_zh"]))
			u["is_commander"] = bool(us.get("is_commander", false))
			u["squad_id"] = str(us.get("squad_id", ""))
			u["commander_buff_active"] = bool(us.get("commander_buff_active", false))
			u["tactical_order"] = str(us.get("tactical_order", "patrol"))
			u["hp"] = float(int(us.get("hp_x10", 0))) / 10.0
			u["max_hp"] = float(int(us.get("max_hp_x10", 100))) / 10.0
			u["atk"] = float(int(us.get("atk_x10", 180))) / 10.0
			u["def"] = float(int(us.get("def_x10", 100))) / 10.0
			var r_buff: bool = bool(u["commander_buff_active"])
			u["effective_atk"] = snappedf(float(u["atk"]) * (1.0 + (float(COMMANDER_ATK_BONUS_PCT) / 100.0 if r_buff else 0.0)), 0.1)
			u["effective_def"] = snappedf(float(u["def"]) * (1.0 + (float(COMMANDER_DEF_BONUS_PCT) / 100.0 if r_buff else 0.0)), 0.1)
			u["alive"] = bool(us.get("alive", true))
			u["yielded"] = bool(us.get("yielded", false))
			u["defeat_yield_eligible"] = bool(us.get("defeat_yield_eligible", false))
			u["bond_level"] = float(int(us.get("bond_x1000", 0))) / 1000.0
			u["evolved"] = bool(us.get("evolved", false))
			u["evolution_stage"] = int(us.get("evolution_stage", 0))
			u["visual_scale"] = float(int(us.get("visual_scale_x1000", 1000))) / 1000.0
			var rgba_raw: Variant = us.get("aura_rgba", [0, 0, 0, 0])
			if rgba_raw is Array and (rgba_raw as Array).size() >= 4:
				var ra: Array = rgba_raw as Array
				u["emissive_aura_color"] = Color(
					float(int(ra[0])) / 255.0,
					float(int(ra[1])) / 255.0,
					float(int(ra[2])) / 255.0,
					float(int(ra[3])) / 255.0
				)
			else:
				u["emissive_aura_color"] = Color(0.0, 0.0, 0.0, 0.0)
			u["emissive_aura_energy"] = float(int(us.get("aura_energy_x100", 0))) / 100.0
			u["ecology_state"] = str(us.get("ecology_state", "patrol"))
			u["active_primitive"] = str(us.get("active_primitive", "idle"))
			u["element_status"] = str(us.get("element_status", ""))
			u["status_timer_ms"] = int(us.get("status_timer_ms", 0))
			u["stun_timer_ms"] = int(us.get("stun_timer_ms", 0))
			u["blind_timer_ms"] = int(us.get("blind_timer_ms", 0))
			u["aggro_timer_ms"] = int(us.get("aggro_timer_ms", 0))
			u["loot_dropped"] = bool(us.get("loot_dropped", false))
			if cid == HUNT_TARGET_ID:
				u["hunt_serial"] = int(us.get("hunt_serial", u.get("hunt_serial", 0)))

			var p_arr: Array = us.get("pos_mm", [0, 0, 0]) as Array
			var r_pos: Vector3 = Vector3(
				float(int(p_arr[0])) / POS_QUANT_MM,
				float(int(p_arr[1])) / POS_QUANT_MM,
				float(int(p_arr[2])) / POS_QUANT_MM
			)
			var r_yaw: float = float(int(us.get("yaw_mrad", 0))) / 1000.0
			_unit_state[cid] = u
			_sync_weapon_hurtbox(u)

			if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("apply_creature_state_override"):
				_npc_ecology.call("apply_creature_state_override", cid, {
					"species_id": str(u["species_id"]),
					"family_id": str(u["family_id"]),
					"name_zh": str(u["name_zh"]),
					"given_name": str(u["given_name"]),
					"title_zh": str(u["title_zh"]),
					"disposition": str(u["disposition"]),
					"rank": str(u["rank"]),
					"rank_id": str(u["rank_id"]),
					"rank_zh": str(u["rank_zh"]),
					"role": str(u["role"]),
					"combat_role_id": str(u["role_id"]),
					"combat_role_zh": str(u["role_zh"]),
					"is_commander": bool(u["is_commander"]),
					"hp": float(u["hp"]),
					"max_hp": float(u["max_hp"]),
					"atk": float(u["atk"]),
					"def": float(u["def"]),
					"alive": bool(u["alive"]),
					"yielded": bool(u["yielded"]),
					"defeat_yield_eligible": bool(u["defeat_yield_eligible"]),
					"bond_level": float(u["bond_level"]),
					"evolved": bool(u["evolved"]),
					"evolution_stage": int(u["evolution_stage"]),
					"visual_scale": float(u["visual_scale"]),
					"emissive_aura_color": u["emissive_aura_color"],
					"emissive_aura_energy": float(u["emissive_aura_energy"]),
					"emergent_state": str(u["ecology_state"]),
					"element_status": str(u["element_status"]),
					"status_timer": float(int(u["status_timer_ms"])) / 1000.0,
					"stun_timer": float(int(u["stun_timer_ms"])) / 1000.0,
					"blind_timer": float(int(u["blind_timer_ms"])) / 1000.0,
					"position": r_pos,
					"facing_yaw": r_yaw,
				})

	var apw_raw: Variant = data.get("active_player_weapon", null)
	if apw_raw is Dictionary:
		var apw: Dictionary = apw_raw as Dictionary
		var restored_cset: String = str(apw.get("combat_set_id", "1h_sword"))
		var catalog: Dictionary = Armory.profile(str(apw.get("item_id", "")))
		var catalog_noncombat: bool = not catalog.is_empty() and str(catalog.get("combat_set", "")).is_empty()
		if not WEAPON_CLASS_COMBAT_PROFILES.has(restored_cset) and not (catalog_noncombat and restored_cset.is_empty()):
			restored_cset = "1h_sword"
		_active_player_weapon = {
			"item_id": str(apw.get("item_id", "sword")),
			"instance_id": str(apw.get("instance_id", "inst_starter_sword")),
			"weapon_class": str(apw.get("weapon_class", restored_cset)),
			"combat_set_id": restored_cset,
			"offhand_item_id": str(apw.get("offhand_item_id", "")),
			"offhand_instance_id": str(apw.get("offhand_instance_id", "")),
			"offhand_weapon_class": str(apw.get("offhand_weapon_class", "")),
			"swap_count": int(apw.get("swap_count", 0)),
			"last_swap_sim_ms": int(apw.get("last_swap_sim_ms", 0)),
		}
	else:
		_active_player_weapon = {
			"item_id": "sword",
			"instance_id": "inst_starter_sword",
			"weapon_class": "1h_sword",
			"combat_set_id": "1h_sword",
			"offhand_item_id": "",
			"offhand_instance_id": "",
			"offhand_weapon_class": "",
			"swap_count": 0,
			"last_swap_sim_ms": 0,
		}

	var actions: Variant = data.get("weapon_actions", {})
	_weapon_actions.import_snapshot(actions if actions is Dictionary else {})
	var ammo: Variant = data.get("ammunition", {})
	_ammunition.import_snapshot(self, ammo if ammo is Dictionary else {})
	_active_spell_projectiles.clear()
	var sp_raw: Variant = data.get("spell_projectiles", [])
	if sp_raw is Array:
		for item_raw: Variant in (sp_raw as Array):
			if not (item_raw is Dictionary):
				continue
			var sd: Dictionary = item_raw as Dictionary
			var pm: Array = sd.get("pos_mm", [0, 0, 0]) as Array
			var vm: Array = sd.get("vel_mm", [0, 0, -1000]) as Array
			var fm: Array = sd.get("fwd_mm", [0, 0, -1000]) as Array
			_active_spell_projectiles.append({
				"id": int(sd.get("id", 0)),
				"element": str(sd.get("element", "arcane")),
				"raw_element": str(sd.get("raw_element", sd.get("element", "arcane"))),
				"delivery": str(sd.get("delivery", "projectile")),
				"position": Vector3(float(int(pm[0])) / POS_QUANT_MM, float(int(pm[1])) / POS_QUANT_MM, float(int(pm[2])) / POS_QUANT_MM),
				"velocity": Vector3(float(int(vm[0])) / POS_QUANT_MM, float(int(vm[1])) / POS_QUANT_MM, float(int(vm[2])) / POS_QUANT_MM),
				"forward": Vector3(float(int(fm[0])) / POS_QUANT_MM, float(int(fm[1])) / POS_QUANT_MM, float(int(fm[2])) / POS_QUANT_MM),
				"remaining_s": float(int(sd.get("remaining_ms", 0))) / 1000.0,
				"aoe_radius_m": float(int(sd.get("aoe_mm", 3200))) / POS_QUANT_MM,
				"hit_radius_m": float(int(sd.get("hit_r_mm", 950))) / POS_QUANT_MM,
				"base_damage": float(int(sd.get("base_dmg_x10", 240))) / 10.0,
			})
	_active_spell_zones.clear()
	var sz_raw: Variant = data.get("spell_zones", [])
	if sz_raw is Array:
		for z_raw: Variant in (sz_raw as Array):
			if not (z_raw is Dictionary):
				continue
			var zd: Dictionary = z_raw as Dictionary
			var zpm: Array = zd.get("pos_mm", [0, 0, 0]) as Array
			_active_spell_zones.append({
				"id": int(zd.get("id", 0)),
				"element": str(zd.get("element", "earth")),
				"raw_element": str(zd.get("raw_element", zd.get("element", "earth"))),
				"position": Vector3(float(int(zpm[0])) / POS_QUANT_MM, float(int(zpm[1])) / POS_QUANT_MM, float(int(zpm[2])) / POS_QUANT_MM),
				"radius_m": float(int(zd.get("radius_mm", 3500))) / POS_QUANT_MM,
				"remaining_ms": int(zd.get("remaining_ms", 0)),
				"tick_accum_ms": int(zd.get("tick_accum_ms", 0)),
				"tick_damage": float(int(zd.get("tick_dmg_x10", 50))) / 10.0,
			})
	_next_spell_projectile_id = maxi(1, int(data.get("next_spell_projectile_id", 1)))
	var death_serials: Variant = data.get("creature_death_serials", {})
	_creature_death_serials.clear()
	if death_serials is Dictionary:
		for id: String in death_serials:
			var serial: int = int(death_serials[id])
			if serial > 0:
				_creature_death_serials[id] = serial
	_import_party_companions_snapshot(data.get("party_companions", []))
	_play_weapon_visual("cancel")
	sync_weapon_action_visuals()
	_sync_inventory_to_world_and_hud()
	return true


# =============================================================================
# 7. Diagnostics & Internal Helpers
# =============================================================================

func get_diagnostics() -> Dictionary:
	return {
		"attached": _attached,
		"sim_clock_ms": _sim_clock_ms,
		"tracked_creatures": _unit_state.size(),
		"squad_count": _squads.size(),
		"campfire_count": _campfires.size(),
		"combo_step": _combo_step,
		"hitstop_remaining_s": _hitstop_remaining_s,
		"hitstop_trigger_count": _hitstop_trigger_count,
		"combat_popup_count": _combat_popups.size(),
		"synergy_count": _synergy_log.size(),
		"evolution_count": _evolution_history.size(),
		"evolution_path_count": EVOLUTION_PATHS.size(),
		"party_companion_count": _party_companions.size(),
		"companion_action_count": _companion_action_log.size(),
		"dignity_violations_blocked": _dignity_violations_blocked,
		"total_gold_earned": _total_gold_earned,
		"total_xp_earned": _total_xp_earned,
		"sfx_dispatched_count": _sfx_dispatched_log.size(),
		"loot_inventory": _loot_inventory.duplicate(true),
		"active_player_weapon": get_active_player_weapon_state(),
		"weapon_action_state": get_weapon_action_state(),
		"weapon_swap_count": int(_active_player_weapon.get("swap_count", 0)),
	}


func get_combat_popups() -> Array[Dictionary]:
	return _combat_popups.duplicate(true)


func get_sfx_dispatched_log() -> Array[String]:
	return _sfx_dispatched_log.duplicate()


func _sync_ecology_roster_delta() -> void:
	if _npc_ecology == null or not is_instance_valid(_npc_ecology):
		return
	var list: Array = []
	if _npc_ecology.has_method("get_live_creatures"):
		list = _npc_ecology.call("get_live_creatures", true) as Array
	elif _npc_ecology.has_method("get_creatures"):
		list = _npc_ecology.call("get_creatures") as Array
	var cur_count: int = list.size()
	var live_ids: Dictionary = {}
	for c_raw: Variant in list:
		if not (c_raw is Dictionary):
			continue
		var c: Dictionary = c_raw as Dictionary
		var cid: String = str(c.get("id", "")).strip_edges()
		if cid.is_empty():
			continue
		live_ids[cid] = true
		if not _unit_state.has(cid):
			_register_unit_from_record(c)
	if cur_count != _last_synced_ecology_count:
		_last_synced_ecology_count = cur_count
		var stale: Array[String] = []
		for uid_raw: Variant in _unit_state:
			var uid: String = str(uid_raw)
			if not live_ids.has(uid):
				var u_stale: Dictionary = _unit_state[uid] as Dictionary
				if not bool(u_stale.get("alive", true)):
					stale.append(uid)
		for sid: String in stale:
			_unit_state.erase(sid)
			_state_history.erase(sid)


func _tick_unit_timers(u: Dictionary, dt_ms: int) -> void:
	for k: String in ["status_timer_ms", "stun_timer_ms", "blind_timer_ms", "attack_cooldown_ms", "heal_cooldown_ms", "horn_cooldown_ms", "aggro_timer_ms"]:
		var v: int = int(u.get(k, 0))
		if v > 0:
			var next_v: int = maxi(0, v - dt_ms)
			u[k] = next_v
			if k == "status_timer_ms" and next_v == 0:
				u["element_status"] = ""
	var st_map: Variant = u.get("statuses", null)
	if st_map is Dictionary and not (st_map as Dictionary).is_empty():
		var sd: Dictionary = st_map as Dictionary
		var expired_st: Array[String] = []
		for sk_raw: Variant in sd:
			var sk: String = str(sk_raw)
			var rem: int = maxi(0, int(sd[sk]) - dt_ms)
			if rem == 0:
				expired_st.append(sk)
			else:
				sd[sk] = rem
		for ek: String in expired_st:
			sd.erase(ek)


func _push_combat_state_to_ecology(
	u: Dictionary,
	pos: Vector3,
	kb_vel: Vector3,
	anim_state: String,
	force_cue_restart: bool = false
) -> void:
	if _npc_ecology == null or not is_instance_valid(_npc_ecology) or not _npc_ecology.has_method("apply_creature_state_override"):
		return
	var cid: String = str(u["id"])
	_npc_ecology.call("apply_creature_state_override", cid, {
		"hp": float(u["hp"]),
		"max_hp": float(u["max_hp"]),
		"alive": bool(u["alive"]),
		"yielded": bool(u["yielded"]),
		"defeat_yield_eligible": bool(u["defeat_yield_eligible"]),
		"element_status": str(u["element_status"]),
		"status_timer": float(int(u["status_timer_ms"])) / 1000.0,
		"stun_timer": float(int(u["stun_timer_ms"])) / 1000.0,
		"blind_timer": float(int(u["blind_timer_ms"])) / 1000.0,
		"knockback_vel": kb_vel,
		"position": pos,
		"emergent_state": anim_state,
		"force_cue_restart": force_cue_restart,
		"override_ai_ttl_s": 0.25,
	})
	# Ensure defeated creatures cleanly enter SeedNpcEcologyRuntime corpse decay -> ecological respawn!
	if not bool(u["alive"]) and _npc_ecology.has_method("get_creature_by_id"):
		var live_c: Variant = _npc_ecology.call("get_creature_by_id", cid)
		if live_c is Dictionary and not (live_c as Dictionary).is_empty():
			var cd: Dictionary = live_c as Dictionary
			if not cd.has("corpse_decay_remaining_s"):
				var tuning: Dictionary = _npc_ecology.call("get_ecology_tuning") as Dictionary if _npc_ecology.has_method("get_ecology_tuning") else {}
				cd["corpse_decay_remaining_s"] = maxf(0.0, float(cd.get("corpse_despawn_s", tuning.get("corpse_despawn_s", 25.0))))
				cd["respawn_cooldown_remaining_s"] = maxf(0.0, float(cd.get("respawn_cooldown_s", tuning.get("default_respawn_cooldown_s", 90.0))))
				cd["corpse_decayed"] = false
				if not cd.has("respawn_eligible"):
					cd["respawn_eligible"] = (cid != HUNT_TARGET_ID)


func _trigger_hitstop(duration_s: float, heavy: bool, forward: Vector3, player_node: Node) -> void:
	_hitstop_remaining_s = maxf(_hitstop_remaining_s, duration_s)
	_hitstop_trigger_count += 1
	if player_node != null and is_instance_valid(player_node) and player_node.has_method("trigger_impact_hitstop"):
		player_node.call("trigger_impact_hitstop", duration_s, 0.28 if heavy else 0.16, 4.5 if heavy else 2.8, forward)


func _emit_directional_popup(
	world_pos: Vector3,
	text_val: String,
	direction: Vector3,
	color_val: Color,
	scale_mult: float,
	is_crit: bool,
	player_node: Node
) -> Dictionary:
	var rec: Dictionary = {
		"text": text_val,
		"world_pos": world_pos,
		"direction": direction,
		"color": color_val,
		"scale": scale_mult,
		"is_crit": is_crit,
		"sim_clock_ms": _sim_clock_ms,
	}
	_combat_popups.append(rec)
	while _combat_popups.size() > 48:
		_combat_popups.remove_at(0)

	if _hud != null and is_instance_valid(_hud) and _hud.has_method("spawn_world_popup"):
		var cam: Camera3D = null
		if player_node != null and is_instance_valid(player_node):
			var cam_var: Variant = player_node.get("camera")
			if cam_var is Camera3D:
				cam = cam_var as Camera3D
		_hud.call("spawn_world_popup", world_pos, text_val, color_val, scale_mult, cam)
	return rec


func _mirror_synergy_to_rpg(synergy_id: String, target_id: String, bonus_dmg: int, norm_elem: String) -> void:
	if _rpg_progression == null or not is_instance_valid(_rpg_progression):
		return
	if _rpg_progression.has_signal("elemental_synergy_triggered"):
		_rpg_progression.emit_signal("elemental_synergy_triggered", synergy_id, target_id, bonus_dmg)
	if _rpg_progression.has_method("award_sub_profession_xp"):
		_rpg_progression.call("award_sub_profession_xp", 18)
	if _rpg_progression.has_method("get_encounter_unit"):
		var eu: Dictionary = _rpg_progression.call("get_encounter_unit", target_id) as Dictionary
		if not eu.is_empty() and _rpg_progression.has_method("cast_skill"):
			var sk_id: String = "ember_flare" if norm_elem == "fire" else ("frost_lance" if norm_elem == "frost" else ("storm_arc" if norm_elem == "lightning" else "water_jet"))
			_rpg_progression.call("cast_skill", sk_id, target_id)


func _play_sfx(cue_id: String, world_pos: Vector3) -> void:
	_sfx_dispatched_log.append(cue_id)
	if _audio_director != null and is_instance_valid(_audio_director) and _audio_director.has_method("play_sfx"):
		_audio_director.call("play_sfx", cue_id, world_pos, 0.06)


func _resolve_hero_atk() -> float:
	if _rpg_progression != null and is_instance_valid(_rpg_progression) and _rpg_progression.has_method("compute_hero_stats"):
		var st: Dictionary = _rpg_progression.call("compute_hero_stats") as Dictionary
		return float(st.get("atk", 28))
	return 28.0


func _resolve_hero_mag() -> float:
	if _rpg_progression != null and is_instance_valid(_rpg_progression) and _rpg_progression.has_method("compute_hero_stats"):
		var st: Dictionary = _rpg_progression.call("compute_hero_stats") as Dictionary
		return float(st.get("mag", 24))
	return 24.0


func _get_live_creature_record(creature_id: String) -> Dictionary:
	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("get_creature_by_id"):
		return _npc_ecology.call("get_creature_by_id", creature_id) as Dictionary
	return {}


func _get_creature_node(creature_id: String) -> Node3D:
	var rec: Dictionary = _get_live_creature_record(creature_id)
	var n: Variant = rec.get("node", null)
	if n is Node3D and is_instance_valid(n):
		return n as Node3D
	return null


func _get_creature_pos(creature_id: String) -> Vector3:
	var rec: Dictionary = _get_live_creature_record(creature_id)
	if rec.has("world_pos"):
		return rec["world_pos"] as Vector3
	var n: Node3D = _get_creature_node(creature_id)
	if n != null:
		return n.position
	if _unit_state.has(creature_id):
		return (_unit_state[creature_id] as Dictionary).get("home_pos", Vector3.ZERO) as Vector3
	return Vector3.ZERO


func _get_creature_yaw(creature_id: String) -> float:
	var rec: Dictionary = _get_live_creature_record(creature_id)
	if rec.has("facing_yaw"):
		return float(rec["facing_yaw"])
	var n: Node3D = _get_creature_node(creature_id)
	return n.rotation.y if n != null else 0.0


func _infer_clade(species_id: String, family_id: String, explicit_clade: String) -> String:
	if not explicit_clade.strip_edges().is_empty():
		return explicit_clade.strip_edges().to_lower()
	var s: String = species_id.strip_edges().to_lower()
	var f: String = family_id.strip_edges().to_lower()
	if CONSTRUCT_SPECIES.has(s) or CONSTRUCT_SPECIES.has(f) or s.contains("golem") or f.contains("golem"):
		return "construct"
	if APEX_SPECIES.has(s) or APEX_SPECIES.has(f) or s.contains("drake") or s.contains("dragon") or s.contains("bear"):
		return "apex"
	if HERBIVORE_SPECIES.has(s) or HERBIVORE_SPECIES.has(f) or s.contains("deer") or s.contains("hare") or s.contains("goose") or s.contains("sheep"):
		return "herbivore"
	if PACK_HOSTILE_SPECIES.has(s) or PACK_HOSTILE_SPECIES.has(f) or s.contains("wolf") or s.contains("goblin") or s.contains("lizard") or s.contains("boar"):
		return "pack_hostile"
	return "pack_hostile"


func _canonical_species_key(species_id: String) -> String:
	var s: String = species_id.strip_edges().to_lower()
	if SPECIES_ALIASES.has(s):
		return str(SPECIES_ALIASES[s])
	if EVOLUTION_PATHS.has(s):
		return s
	var tokens: PackedStringArray = s.split("_", false)
	for k_raw: Variant in EVOLUTION_PATHS.keys():
		var k: String = str(k_raw)
		if k.contains("_"):
			if s.contains(k):
				return k
		elif tokens.has(k):
			return k
	return s


func _is_evolvable_species(species_id: String) -> bool:
	return EVOLUTION_PATHS.has(_canonical_species_key(species_id))


func _normalize_rank(raw: String) -> String:
	var clean: String = raw.strip_edges().to_lower()
	match clean:
		"fodder":
			return "Fodder"
		"elite":
			return "Elite"
		"boss":
			return "Boss"
		_:
			return "Normal"


func _normalize_role(raw: String) -> String:
	var clean: String = raw.strip_edges().to_lower()
	match clean:
		"tank", "sentry", "guard":
			return "Tank"
		"mage", "shaman":
			return "Mage"
		"ranger", "archer", "scout":
			return "Ranger"
		"assassin", "raider", "stalker":
			return "Assassin"
		"healer", "priest", "medic":
			return "Healer"
		_:
			return "Warrior"


func _color_for_element(elem: String) -> Color:
	match str(SPELL_SCHOOL_ALIASES.get(elem.strip_edges().to_lower(), elem.strip_edges().to_lower())):
		"fire":
			return Color(1.0, 0.46, 0.20, 1.0)
		"water":
			return Color(0.32, 0.78, 1.0, 1.0)
		"frost":
			return Color(0.58, 0.92, 1.0, 1.0)
		"lightning":
			return Color(0.76, 0.80, 1.0, 1.0)
		"arcane":
			return Color(0.76, 0.52, 1.0, 1.0)
		"earth":
			return Color(0.84, 0.72, 0.40, 1.0)
		"nature":
			return Color(0.38, 0.92, 0.56, 1.0)
		"shadow":
			return Color(0.62, 0.36, 0.92, 1.0)
		"holy":
			return Color(1.0, 0.88, 0.42, 1.0)
		_:
			return Color(1.0, 0.94, 0.74, 1.0)


func _record_state_history(creature_id: String, st: String) -> void:
	if not _state_history.has(creature_id):
		_state_history[creature_id] = []
	var arr: Array = _state_history[creature_id] as Array
	arr.append(st)
	while arr.size() > 64:
		arr.remove_at(0)
	_state_history[creature_id] = arr


func _contains_disallowed_symbol(txt: String) -> bool:
	for i: int in range(txt.length()):
		var cp: int = txt.unicode_at(i)
		if cp >= 0x1F300 and cp <= 0x1FAFF:
			return true
		if cp >= 0x2600 and cp <= 0x27BF:
			return true
	return false


func _vec3_from_variant(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	if raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		return Vector3(float(d.get("x", 0.0)), float(d.get("y", 0.0)), float(d.get("z", 0.0)))
	return Vector3.ZERO



# =============================================================================
# M3-08 Dual-Mode Bridge: RealTime <-> TacticalTurns over M3-07 SeedCombatNode
# =============================================================================

## Bind the unified combat backend. Pass an existing `SeedCombatNode` (or any object with the
## same methods), or leave null to instantiate the GDExtension class, falling back to the
## deterministic GDScript backend when `libseed_gdext` is not loaded.
func attach_dual_mode_combat(combat_node: Object = null, allow_fallback: bool = true) -> Dictionary:
	detach_dual_mode_combat()
	if combat_node != null and is_instance_valid(combat_node):
		_dual_backend = combat_node
		_dual_backend_name = combat_node.get_class() if combat_node.get_class() == "SeedCombatNode" else "external"
	elif ClassDB.class_exists(&"SeedCombatNode") and ClassDB.can_instantiate(&"SeedCombatNode"):
		var node: Object = ClassDB.instantiate(&"SeedCombatNode")
		if node is Node:
			(node as Node).name = "SeedCombatNode"
			add_child(node as Node)
			_dual_backend_owned_node = true
		_dual_backend = node
		_dual_backend_name = "SeedCombatNode"
	elif allow_fallback:
		_dual_backend = DualModeFallback.new()
		_dual_backend_name = "gdscript_fallback"
	else:
		return {"ok": false, "code": "backend_unavailable"}
	return {"ok": true, "backend": _dual_backend_name}


func detach_dual_mode_combat() -> void:
	# Deferred free: detach also runs from _exit_tree, where removing children is unsafe.
	if _dual_backend_owned_node and is_instance_valid(_dual_backend) and _dual_backend is Node:
		(_dual_backend as Node).queue_free()
	_dual_backend = null
	_dual_backend_owned_node = false
	_dual_backend_name = ""
	_dual_ms_remainder = 0.0
	_staged_commands.clear()


func has_dual_mode_backend() -> bool:
	return _dual_backend != null and is_instance_valid(_dual_backend)


func get_dual_mode_backend_name() -> String:
	return _dual_backend_name


func start_dual_mode_encounter(seed_val: int, tactical: bool = false) -> Dictionary:
	if not has_dual_mode_backend():
		attach_dual_mode_combat()
	_dual_ms_remainder = 0.0
	_staged_commands.clear()
	return _dual_call("start_dual_mode_encounter", [seed_val, tactical])


func get_active_combat_clock() -> String:
	if not has_dual_mode_backend():
		return CLOCK_REAL_TIME
	return str(_dual_backend.call("get_active_clock"))


func is_tactical_clock() -> bool:
	return get_active_combat_clock() == CLOCK_TACTICAL


## Switch the shared combat clock and audit that nothing was duplicated, lost or moved:
## combatant set, HP / stamina / mana / AP, positions, cooldowns, statuses and sim time are
## compared before and after. Staged tactical commands are dropped on leaving tactics.
func set_combat_clock(target_clock: String) -> Dictionary:
	if not has_dual_mode_backend():
		return {"ok": false, "code": "no_backend"}
	var before: Dictionary = _dual_audit_digest()
	var receipt: Dictionary = _dual_call("switch_combat_clock", [target_clock])
	if not bool(receipt.get("ok", false)):
		return receipt
	var after: Dictionary = _dual_audit_digest()
	var drift: Array[String] = []
	for key: String in ["combatant_ids", "vitals", "positions", "cooldowns", "statuses", "sim_ms"]:
		if before.get(key) != after.get(key):
			drift.append(key)
	var from_clock: String = str(receipt.get("from", ""))
	var to_clock: String = str(receipt.get("to", receipt.get("active_clock", "")))
	if to_clock != CLOCK_TACTICAL:
		_staged_commands.clear()
	_dual_ms_remainder = 0.0
	var report: Dictionary = {
		"ok": true,
		"from": from_clock,
		"to": to_clock,
		"switched": bool(receipt.get("switched", from_clock != to_clock)),
		"lossless": drift.is_empty(),
		"drift": drift,
		"combatant_count": (after.get("combatant_ids", []) as Array).size(),
		"receipt": receipt,
	}
	combat_clock_switched.emit(from_clock, to_clock, report)
	return report


func toggle_combat_clock() -> Dictionary:
	return set_combat_clock(CLOCK_REAL_TIME if is_tactical_clock() else CLOCK_TACTICAL)


## Advance the shared simulation in RealTime only; TacticalTurns stays paused between commands.
## Whole milliseconds are forwarded and the fractional remainder carried, so variable frame
## deltas sum to the same sim time.
func step_dual_combat(delta: float) -> Dictionary:
	if not has_dual_mode_backend():
		return {"ok": false, "code": "no_backend"}
	if is_tactical_clock():
		return {"ok": true, "paused": true, "events": []}
	_dual_ms_remainder += maxf(0.0, delta) * 1000.0
	var whole_ms: int = int(floor(_dual_ms_remainder))
	if whole_ms <= 0:
		return {"ok": true, "paused": false, "events": []}
	_dual_ms_remainder -= float(whole_ms)
	return _dual_call("step_dual_combat_ms", [whole_ms])


## Submit a raw unified intent dictionary (`submit_action_dict` schema).
func submit_dual_intent(intent: Dictionary) -> Dictionary:
	return _dual_call("submit_action_dict", [intent])


## Translate a PlayerController weapon intent into the unified combat pipeline.
func submit_player_intent(intent_id: String, target_id: String = "", actor_id: String = DUAL_HERO_ID) -> Dictionary:
	var bridge: Dictionary = PLAYER_INTENT_BRIDGE.get(intent_id, {})
	if bridge.is_empty():
		return {"ok": false, "code": "unknown_intent", "intent_id": intent_id}
	var kind: String = str(bridge["kind"])
	if kind == "local":
		return {"ok": true, "local_only": true, "intent_id": intent_id}
	var intent: Dictionary = {"actor_id": actor_id, "kind": kind}
	if kind == "use_weapon":
		if target_id.is_empty():
			return {"ok": false, "code": "missing_target", "intent_id": intent_id}
		intent["weapon_id"] = bridge["weapon_id"]
		intent["target_id"] = target_id
	else:
		intent["defense_kind"] = bridge["defense_kind"]
		intent["duration_ms"] = bridge["duration_ms"]
	var receipt: Dictionary = submit_dual_intent(intent)
	receipt["intent_id"] = intent_id
	return receipt


func capture_dual_combat_state() -> String:
	if not has_dual_mode_backend():
		return ""
	return str(_dual_backend.call("capture_combat_state_json"))


func restore_dual_combat_state(snapshot_json: String) -> Dictionary:
	_staged_commands.clear()
	_dual_ms_remainder = 0.0
	return _dual_call("restore_combat_state_json", [snapshot_json])


## Compact per-combatant view of the shared state (HUD and tests; not per-frame).
func get_dual_combat_summary() -> Dictionary:
	var state: Dictionary = _dual_state()
	if state.is_empty():
		return {"ok": false, "code": "no_active_encounter"}
	var units: Dictionary = {}
	var combatants: Dictionary = state.get("combatants", {})
	for id: Variant in combatants:
		var c: Dictionary = combatants[id]
		units[str(id)] = {
			"team": int(c.get("team", 0)),
			"archetype": str(c.get("archetype", "")) if c.get("archetype") != null else "",
			"hp": float(c.get("hp", 0.0)),
			"max_hp": float(c.get("max_hp", 0.0)),
			"stamina": float(c.get("stamina", 0.0)),
			"mana": float(c.get("mana", 0.0)),
			"action_points": int(c.get("action_points", 0)),
			"max_action_points": int(c.get("max_action_points", 0)),
			"position": _vec3_from_variant(c.get("position", [])),
			"cooldowns_ms": (c.get("cooldowns_ms", {}) as Dictionary).duplicate(),
			"alive": bool(c.get("alive", false)),
		}
	var statuses: Array = (state.get("status_store", {}) as Dictionary).get("instances", [])
	return {
		"ok": true,
		"encounter_id": str(state.get("encounter_id", "")),
		"active_clock": str(state.get("active_clock", "")),
		"sim_ms": int(state.get("sim_ms", 0)),
		"mode_switches": int(state.get("mode_switches", 0)),
		"status_count": statuses.size(),
		"combatants": units,
	}


## Initiative queue for the tactical HUD.
func get_turn_queue() -> Dictionary:
	var state: Dictionary = _dual_state()
	if state.is_empty():
		return {"ok": false, "code": "no_active_encounter"}
	var combatants: Dictionary = state.get("combatants", {})
	var order: Array[Dictionary] = []
	for id_raw: Variant in state.get("turn_order", []):
		var id: String = str(id_raw)
		var c: Dictionary = combatants.get(id, {})
		order.append({
			"actor_id": id,
			"team": int(c.get("team", 0)),
			"archetype": str(c.get("archetype", "")) if c.get("archetype") != null else "",
			"hp": float(c.get("hp", 0.0)),
			"action_points": int(c.get("action_points", 0)),
			"alive": bool(c.get("alive", false)),
		})
	var idx: int = int(state.get("active_turn_index", 0))
	return {
		"ok": true,
		"round": int(state.get("round_number", 1)),
		"active_index": idx,
		"active_actor": order[idx]["actor_id"] if idx >= 0 and idx < order.size() else "",
		"order": order,
	}


## Reachable movement radius this turn (remaining AP x metres per AP).
func get_movement_range(actor_id: String = DUAL_HERO_ID) -> Dictionary:
	var state: Dictionary = _dual_state()
	var c: Dictionary = (state.get("combatants", {}) as Dictionary).get(actor_id, {})
	if c.is_empty():
		return {"ok": false, "code": "unknown_actor"}
	var ap: int = int(c.get("action_points", 0))
	return {
		"ok": true,
		"actor_id": actor_id,
		"origin": _vec3_from_variant(c.get("position", [])),
		"action_points": ap,
		"meters_per_ap": TACTICAL_MOVE_METERS_PER_AP,
		"max_move_m": float(ap) * TACTICAL_MOVE_METERS_PER_AP,
	}


## Authoritative preview plus the status the hit would apply and the environment synergy.
func preview_tactical_command(
	actor_id: String,
	weapon_id: String = "",
	target_id: String = "",
	move_destination: Variant = null
) -> Dictionary:
	var req: Dictionary = {"actor_id": actor_id}
	if not weapon_id.is_empty():
		req["weapon_id"] = weapon_id
	if not target_id.is_empty():
		req["target_id"] = target_id
	if move_destination is Vector3:
		var v: Vector3 = move_destination as Vector3
		req["move_destination"] = [v.x, v.y, v.z]
	var preview: Dictionary = _dual_call("get_tactical_preview", [req])
	if not bool(preview.get("ok", false)):
		return preview
	var element: String = str((DUAL_WEAPON_TABLE.get(weapon_id, {}) as Dictionary).get("element", ""))
	var reaction: Variant = preview.get("elemental_reaction_preview")
	preview["element"] = element
	preview["status_preview"] = str(ELEMENT_STATUS_PREVIEW.get(element, ""))
	preview["recovery_wait_ms"] = get_actor_recovery_wait_ms(actor_id)
	preview["environment_synergy"] = {
		"reaction": str(reaction) if reaction != null else "",
		"surface_chain": preview.get("surface_chain_preview", []),
		"destructible_cover": preview.get("destructible_cover_ids", []),
		"ledge_hazard": bool(preview.get("ledge_hazard_preview", false)),
		"high_ground": bool(preview.get("has_high_ground", false)),
	}
	return preview


## Preview a command and queue it for commit when it can execute this turn.
func stage_tactical_command(
	actor_id: String,
	weapon_id: String = "",
	target_id: String = "",
	move_destination: Variant = null
) -> Dictionary:
	var preview: Dictionary = preview_tactical_command(actor_id, weapon_id, target_id, move_destination)
	var staged: bool = bool(preview.get("can_execute", false)) and is_tactical_clock()
	preview["staged"] = staged
	if staged:
		_staged_commands.append({
			"actor_id": actor_id,
			"weapon_id": weapon_id,
			"target_id": target_id,
			"move_destination": move_destination,
			"total_ap_cost": int(preview.get("total_ap_cost", 0)),
		})
		tactical_command_staged.emit(preview)
	return preview


func get_staged_commands() -> Array[Dictionary]:
	return _staged_commands.duplicate(true)


func clear_staged_commands() -> void:
	_staged_commands.clear()


## Commit staged commands in order (move first, then the weapon action of each command).
func commit_staged_commands() -> Dictionary:
	var receipts: Array[Dictionary] = []
	var all_ok: bool = true
	for cmd: Dictionary in _staged_commands:
		var actor: String = str(cmd["actor_id"])
		var dest: Variant = cmd.get("move_destination")
		settle_actor_recovery(actor)
		if dest is Vector3:
			var v: Vector3 = dest as Vector3
			var mv: Dictionary = submit_dual_intent({"actor_id": actor, "kind": "move_to", "destination": [v.x, v.y, v.z]})
			receipts.append(mv)
			all_ok = all_ok and bool(mv.get("ok", false))
		if not str(cmd["weapon_id"]).is_empty():
			settle_actor_recovery(actor)
			var atk: Dictionary = submit_dual_intent({
				"actor_id": actor, "kind": "use_weapon",
				"weapon_id": cmd["weapon_id"], "target_id": cmd["target_id"],
			})
			receipts.append(atk)
			all_ok = all_ok and bool(atk.get("ok", false))
	_staged_commands.clear()
	return {"ok": all_ok, "receipts": receipts}


## Telegraph what every living enemy intends next against `target_id`: attack with its
## primary (or ready secondary) weapon when in range, otherwise advance or kite.
func get_enemy_intents(target_id: String = DUAL_HERO_ID) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var state: Dictionary = _dual_state()
	var combatants: Dictionary = state.get("combatants", {})
	var tgt: Dictionary = combatants.get(target_id, {})
	if tgt.is_empty():
		return out
	var tgt_pos: Vector3 = _vec3_from_variant(tgt.get("position", []))
	var tgt_team: int = int(tgt.get("team", 0))
	for id_raw: Variant in state.get("turn_order", combatants.keys()):
		var id: String = str(id_raw)
		var c: Dictionary = combatants.get(id, {})
		if c.is_empty() or not bool(c.get("alive", false)) or int(c.get("team", 0)) == tgt_team:
			continue
		var archetype: String = resolve_archetype_id(str(c.get("archetype", "")) if c.get("archetype") != null else "")
		var prof: Dictionary = ARCHETYPE_INTENT_PROFILES.get(archetype, {})
		if prof.is_empty():
			continue
		var pos: Vector3 = _vec3_from_variant(c.get("position", []))
		var dist: float = pos.distance_to(tgt_pos)
		var cds: Dictionary = c.get("cooldowns_ms", {})
		var weapon_id: String = str(prof["primary"])
		if int(cds.get(weapon_id, 0)) > 0 and int(cds.get(str(prof["secondary"]), 0)) <= 0:
			weapon_id = str(prof["secondary"])
		var w: Dictionary = DUAL_WEAPON_TABLE.get(weapon_id, {})
		var reach: float = float(w.get("range_m", prof["max_m"]))
		var intent_kind: String = "attack"
		var dest: Vector3 = pos
		if dist < float(prof["min_m"]):
			intent_kind = "retreat"
			dest = pos + (pos - tgt_pos).normalized() * float(prof["step_m"])
		elif dist > reach:
			intent_kind = "advance"
			var close_m: float = minf(float(prof["step_m"]), maxf(0.0, dist - reach * 0.8))
			dest = pos + (tgt_pos - pos).normalized() * close_m
		out.append({
			"actor_id": id,
			"archetype": archetype,
			"intent_kind": intent_kind,
			"telegraph": str(prof["telegraph"]),
			"weapon_id": weapon_id,
			"target_id": target_id,
			"position": pos,
			"destination": dest,
			"distance_m": dist,
			"range_m": reach,
			"windup_ms": int(w.get("windup_ms", 0)),
			"element": str(w.get("element", "physical")),
			"base_damage": float(w.get("damage", 0.0)),
			"projectile": bool(w.get("projectile", false)),
		})
	enemy_intents_telegraphed.emit(out)
	return out


## Post enemy intents as CombatFeedback telegraph markers. Returns markers posted.
func telegraph_enemy_intents(feedback: Object, target_id: String = DUAL_HERO_ID) -> int:
	if feedback == null or not feedback.has_method("post_telegraph"):
		return 0
	var posted: int = 0
	for it: Dictionary in get_enemy_intents(target_id):
		var marker_pos: Vector3 = it["destination"] if it["intent_kind"] != "attack" else it["position"]
		var slot: int = int(feedback.call(
			"post_telegraph", it["actor_id"], it["archetype"], it["intent_kind"], marker_pos,
			maxi(int(it["windup_ms"]), 400), float(it["range_m"]), it["target_id"], it["weapon_id"]
		))
		if slot >= 0:
			posted += 1
	return posted


## Play enemy turns in TacticalTurns until it is a player-team actor's turn again. Each enemy
## acts on its telegraphed intent, then ends its turn.
func resolve_enemy_turns(max_turns: int = 16, player_team: int = 0) -> Array[Dictionary]:
	var turn_log: Array[Dictionary] = []
	for i: int in maxi(0, max_turns):
		if not is_tactical_clock():
			break
		var queue: Dictionary = get_turn_queue()
		var active: String = str(queue.get("active_actor", ""))
		var order: Array = queue.get("order", [])
		var idx: int = int(queue.get("active_index", 0))
		if active.is_empty() or idx >= order.size() or int((order[idx] as Dictionary)["team"]) == player_team:
			break
		var acted: Dictionary = {}
		settle_actor_recovery(active)
		for it: Dictionary in get_enemy_intents():
			if it["actor_id"] != active:
				continue
			if it["intent_kind"] == "attack":
				acted = submit_dual_intent({"actor_id": active, "kind": "use_weapon", "weapon_id": it["weapon_id"], "target_id": it["target_id"]})
			else:
				var d: Vector3 = it["destination"]
				acted = submit_dual_intent({"actor_id": active, "kind": "move_to", "destination": [d.x, d.y, d.z]})
			break
		var ended: Dictionary = submit_dual_intent({"actor_id": active, "kind": "end_turn"})
		turn_log.append({"actor_id": active, "action": acted, "end_turn_ok": bool(ended.get("ok", false))})
		if not bool(ended.get("ok", false)):
			break
	return turn_log


## Forward unified combat events into CombatFeedback: elemental reactions and applied or
## expired statuses drive the wet / shock / burn / freeze hooks. Returns events routed.
func route_dual_events_to_feedback(events: Array, feedback: Object) -> int:
	if feedback == null:
		return 0
	var routed: int = 0
	for ev_raw: Variant in events:
		if not (ev_raw is Dictionary):
			continue
		var kind: Dictionary = (ev_raw as Dictionary).get("kind", {}) if (ev_raw as Dictionary).get("kind") is Dictionary else {}
		var ek: String = str(kind.get("event_kind", ""))
		var target: String = str(kind.get("target_id", kind.get("actor_id", "")))
		if ek == "action_resolved":
			var reaction: Variant = kind.get("elemental_reaction")
			if reaction != null and feedback.has_method("notify_elemental_reaction"):
				feedback.call("notify_elemental_reaction", str(reaction), target)
				routed += 1
			var applied: Variant = kind.get("applied_status_id")
			if applied != null and feedback.has_method("set_status_feedback"):
				feedback.call("set_status_feedback", target, str(applied), true)
				routed += 1
		elif ek == "status_expired" and feedback.has_method("set_status_feedback"):
			feedback.call("set_status_feedback", target, str(kind.get("status_id", "")), false)
			routed += 1
	return routed


## Milliseconds until `actor_id` finishes its in-flight action (windup + active + recovery).
func get_actor_recovery_wait_ms(actor_id: String) -> int:
	var state: Dictionary = _dual_state()
	var sim_ms: int = int(state.get("sim_ms", 0))
	var busy_until: int = sim_ms
	var actions: Variant = (state.get("timeline", {}) as Dictionary).get("actions", {})
	if actions is Dictionary:
		for a: Variant in (actions as Dictionary).values():
			var act: Dictionary = a
			if str(act.get("actor_id", "")) == actor_id and act.get("cancelled_reason") == null:
				busy_until = maxi(busy_until, int(act.get("end_ms", 0)))
	return busy_until - sim_ms


## TacticalTurns pauses sim time, so an action started in RealTime (or earlier this turn)
## would keep its actor busy forever. Before that actor commits, advance the paused clock by
## exactly its remaining recovery; cooldowns and statuses tick for that real elapsed time.
func settle_actor_recovery(actor_id: String) -> int:
	if not is_tactical_clock():
		return 0
	var wait_ms: int = get_actor_recovery_wait_ms(actor_id)
	if wait_ms > 0:
		_dual_call("step_dual_combat_ms", [wait_ms])
	return wait_ms


static func resolve_archetype_id(label: String) -> String:
	var key: String = label.strip_edges().to_lower()
	if DUAL_ARCHETYPES.has(key):
		return key
	return str(ARCHETYPE_LABEL_ALIASES.get(key, ""))


func _dual_call(method: String, args: Array) -> Dictionary:
	if not has_dual_mode_backend():
		return {"ok": false, "code": "no_backend"}
	var res: Variant = _dual_backend.callv(method, args)
	return (res as Dictionary) if res is Dictionary else {"ok": false, "code": "invalid_backend_result"}


func _dual_state() -> Dictionary:
	var raw: String = capture_dual_combat_state()
	if raw.is_empty():
		return {}
	var parsed: Variant = JSON.parse_string(raw)
	if not (parsed is Dictionary) or not (parsed as Dictionary).has("combatants"):
		return {}
	return parsed as Dictionary


func _dual_audit_digest() -> Dictionary:
	var state: Dictionary = _dual_state()
	var ids: Array = (state.get("combatants", {}) as Dictionary).keys()
	ids.sort()
	var vitals: Array = []
	var positions: Array = []
	var cooldowns: Array = []
	for id: Variant in ids:
		var c: Dictionary = state["combatants"][id]
		vitals.append([c.get("hp"), c.get("max_hp"), c.get("stamina"), c.get("mana"), c.get("poise"), c.get("alive")])
		positions.append(c.get("position"))
		cooldowns.append(JSON.stringify(c.get("cooldowns_ms", {}), "", true))
	return {
		"combatant_ids": ids,
		"vitals": vitals,
		"positions": positions,
		"cooldowns": cooldowns,
		"statuses": JSON.stringify(state.get("status_store", {}), "", true),
		"sim_ms": state.get("sim_ms", 0),
	}


# =============================================================================
# 9. Ecology Planner Query Bridge, Evolution Roster & Companion Party Combat AI
# =============================================================================

func get_evolution_paths() -> Dictionary:
	return EVOLUTION_PATHS.duplicate(true)


func get_supported_evolution_species() -> Array[String]:
	var out: Array[String] = []
	for k: Variant in EVOLUTION_PATHS.keys():
		out.append(str(k))
	out.sort()
	return out


func query_creature_ecology_plan(creature_id: String, env_ctx: Dictionary = {}) -> Dictionary:
	var crec: Dictionary = _get_live_creature_record(creature_id)
	if crec.is_empty():
		var u: Dictionary = _unit_state.get(creature_id, {}) as Dictionary
		if u.is_empty():
			return {"ok": false, "reason": "unknown_creature"}
		crec = {
			"id": creature_id,
			"family_id": str(u.get("family_id", "wolf")),
			"species_id": str(u.get("species_id", "wolf")),
			"clade": str(u.get("clade", "pack_hostile")),
			"nocturnal": bool(u.get("nocturnal", false)),
		}
	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("evaluate_ecology_planner"):
		var res: Variant = _npc_ecology.call("evaluate_ecology_planner", crec, env_ctx)
		if res is Dictionary:
			return res as Dictionary
	var weather_s: String = str(env_ctx.get("weather", "clear")).to_lower()
	var is_rain: bool = bool(env_ctx.get("is_raining", weather_s in ["rain", "storm", "ash_storm", "snow"]))
	var hour_v: float = float(env_ctx.get("hour", 12.0))
	var state_fb: String = "seek_shelter_rain" if is_rain else ("sleep_rest" if (hour_v < 5.5 or hour_v >= 21.0) else "patrol")
	return {"ok": true, "actor_id": creature_id, "backend": "loop_fallback", "intent": state_fb, "mapped_state": state_fb}


func register_party_companion(spec: Dictionary) -> Dictionary:
	var cid: String = str(spec.get("id", spec.get("companion_id", ""))).strip_edges()
	if cid.is_empty():
		return {"ok": false, "reason": "missing_companion_id"}
	if not _party_companions.has(cid) and _party_companions.size() >= MAX_PARTY_COMPANIONS:
		return {"ok": false, "reason": "party_full", "max_companions": MAX_PARTY_COMPANIONS}
	var role: String = str(spec.get("role", "Warrior"))
	if not VALID_ROLES.has(role):
		role = "Warrior"
	var rank: String = str(spec.get("rank", "Normal"))
	if not VALID_RANKS.has(rank):
		rank = "Normal"
	var stance: String = str(spec.get("stance", "defensive")).strip_edges().to_lower()
	if not COMPANION_STANCES.has(stance):
		stance = "defensive"
	var pos: Vector3 = _vec3_from_variant(spec.get("pos", _last_player_pos + Vector3(2.0, 0.0, 1.5)))
	var max_hp: float = maxf(25.0, float(spec.get("max_hp", 110.0)))
	var hp: float = clampf(float(spec.get("hp", max_hp)), 0.0, max_hp)
	var rec: Dictionary = {
		"id": cid,
		"name_zh": str(spec.get("name_zh", cid)),
		"role": role,
		"rank": rank,
		"species_id": str(spec.get("species_id", "companion_humanoid")),
		"source": str(spec.get("source", "recruited_npc")),
		"stance": stance,
		"hp": hp,
		"max_hp": max_hp,
		"atk": maxf(8.0, float(spec.get("atk", 24.0))),
		"def": maxf(4.0, float(spec.get("def", 12.0))),
		"move_speed": maxf(2.4, float(spec.get("move_speed", 4.0))),
		"pos": pos,
		"hold_pos": _vec3_from_variant(spec.get("hold_pos", pos)),
		"attack_cooldown_ms": 0,
		"heal_cooldown_ms": 0,
		"assist_strikes": int(spec.get("assist_strikes", 0)),
		"heals_performed": int(spec.get("heals_performed", 0)),
		"alive": hp > 0.0,
		"is_evolved_retainer": bool(spec.get("is_evolved_retainer", false)),
		"target_id": "",
	}
	_party_companions[cid] = rec
	return {"ok": true, "companion": rec.duplicate(true), "party_companion_count": _party_companions.size()}


func dismiss_party_companion(companion_id: String) -> bool:
	return _party_companions.erase(companion_id.strip_edges())


func set_companion_stance(companion_id: String, stance: String, hold_pos: Vector3 = Vector3.ZERO) -> Dictionary:
	var norm_stance: String = stance.strip_edges().to_lower()
	if not COMPANION_STANCES.has(norm_stance):
		return {"ok": false, "reason": "invalid_stance", "valid_stances": COMPANION_STANCES.duplicate()}
	var updated: Array[String] = []
	var target_all: bool = companion_id.strip_edges().to_lower() == "all"
	for cid_v: Variant in _party_companions.keys():
		var cid: String = str(cid_v)
		if not target_all and cid != companion_id:
			continue
		var comp: Dictionary = _party_companions[cid] as Dictionary
		comp["stance"] = norm_stance
		if norm_stance == "hold":
			comp["hold_pos"] = hold_pos if hold_pos != Vector3.ZERO else (comp["pos"] as Vector3)
		_party_companions[cid] = comp
		updated.append(cid)
	if updated.is_empty():
		return {"ok": false, "reason": "unknown_companion", "companion_id": companion_id}
	return {"ok": true, "stance": norm_stance, "updated_ids": updated}


func get_party_companions() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var ids: Array = _party_companions.keys()
	ids.sort()
	for cid_v: Variant in ids:
		out.append((_party_companions[str(cid_v)] as Dictionary).duplicate(true))
	return out


func _find_companion_hostile_target(comp_pos: Vector3, player_pos: Vector3, stance: String, hold_pos: Vector3) -> Dictionary:
	var max_engage_from_comp: float = 16.0 if stance == "aggressive" else (11.0 if stance == "support" else (3.8 if stance == "hold" else 10.0))
	var max_engage_from_player: float = 18.0 if stance == "aggressive" else (12.0 if stance == "support" else (999.0 if stance == "hold" else 9.0))
	var best: Dictionary = {}
	var best_score: float = INF
	var ids: Array = _unit_state.keys()
	ids.sort()
	for uid_v: Variant in ids:
		var uid: String = str(uid_v)
		var enemy: Dictionary = _unit_state[uid] as Dictionary
		if not bool(enemy.get("alive", false)) or str(enemy.get("disposition", "")) != "hostile" or bool(enemy.get("yielded", false)):
			continue
		var epos: Vector3 = _get_creature_pos(uid)
		var d_comp: float = Vector2(epos.x - comp_pos.x, epos.z - comp_pos.z).length()
		var d_player: float = Vector2(epos.x - player_pos.x, epos.z - player_pos.z).length()
		if stance == "hold":
			if Vector2(epos.x - hold_pos.x, epos.z - hold_pos.z).length() > max_engage_from_comp:
				continue
		elif d_comp > max_engage_from_comp and d_player > max_engage_from_player:
			continue
		var score: float = d_player * 0.65 + d_comp * 0.35
		if score < best_score:
			best_score = score
			best = {"id": uid, "unit": enemy, "pos": epos, "dist_comp": d_comp, "dist_player": d_player}
	return best


func _try_companion_heal_player(comp: Dictionary, comp_pos: Vector3, actions_out: Array[Dictionary]) -> bool:
	if int(comp.get("heal_cooldown_ms", 0)) > 0:
		return false
	var role: String = str(comp.get("role", "Warrior"))
	var stance: String = str(comp.get("stance", "defensive"))
	if role != "Healer" and stance != "support":
		return false
	var p_node: Node = _weapon_player
	if p_node == null and _world_root != null and is_instance_valid(_world_root):
		var pv: Variant = _world_root.get("player")
		if pv is Node and is_instance_valid(pv):
			p_node = pv as Node
	var needs_heal: bool = false
	if p_node != null and p_node.has_method("get_vitals"):
		var vit: Dictionary = p_node.call("get_vitals") as Dictionary
		var cur_hp: float = float(vit.get("hp", 100.0))
		var max_hp: float = maxf(1.0, float(vit.get("max_hp", 100.0)))
		if cur_hp < max_hp * 0.80:
			needs_heal = true
			var heal_amt: float = 22.0 if role == "Healer" else 14.0
			if p_node.has_method("restore_vitals"):
				p_node.call("restore_vitals", heal_amt, 8.0)
			comp["heal_cooldown_ms"] = 4500
			comp["heals_performed"] = int(comp.get("heals_performed", 0)) + 1
			var rec: Dictionary = {
				"companion_id": str(comp["id"]),
				"action": "heal_player",
				"amount": heal_amt,
				"stance": stance,
				"sim_clock_ms": _sim_clock_ms,
			}
			actions_out.append(rec)
			_companion_action_log.append(rec)
			companion_action_resolved.emit(str(comp["id"]), rec)
			_emit_directional_popup(comp_pos + Vector3(0.0, 2.0, 0.0), "+%d HP" % roundi(heal_amt), Vector3.UP, Color(0.38, 0.96, 0.56, 1.0), 1.15, false, p_node)
	return needs_heal


func _execute_companion_strike(comp: Dictionary, comp_pos: Vector3, target_info: Dictionary, actions_out: Array[Dictionary]) -> Dictionary:
	var tid: String = str(target_info["id"])
	var enemy: Dictionary = target_info["unit"] as Dictionary
	var epos: Vector3 = target_info["pos"] as Vector3
	var role: String = str(comp.get("role", "Warrior"))
	var base_atk: float = float(comp.get("atk", 24.0))
	var eff_def: float = float(enemy.get("effective_def", enemy.get("def", 8.0)))
	var role_mult: float = 1.18 if (role == "Assassin" or role == "Mage") else (0.90 if role == "Tank" else 1.0)
	var dmg: float = maxf(4.0, snappedf(base_atk * role_mult - eff_def * 0.25, 0.1))
	var horiz: Vector3 = Vector3(epos.x - comp_pos.x, 0.0, epos.z - comp_pos.z)
	var dir: Vector3 = horiz.normalized() if horiz.length() > 0.05 else Vector3.FORWARD
	var wound: Dictionary = _apply_weapon_wound(enemy, dmg, 0.35, epos, dir * 0.14, dir * 2.4)
	comp["attack_cooldown_ms"] = 1400 if role == "Assassin" else 1850
	comp["assist_strikes"] = int(comp.get("assist_strikes", 0)) + 1
	comp["target_id"] = tid
	var report: Dictionary = {
		"companion_id": str(comp["id"]),
		"name_zh": str(comp.get("name_zh", comp["id"])),
		"action": "companion_strike",
		"role": role,
		"stance": str(comp.get("stance", "defensive")),
		"target_id": tid,
		"damage": dmg,
		"hp_remaining": float(wound["hp_remaining"]),
		"defeated": bool(wound["defeated"]),
		"sim_clock_ms": _sim_clock_ms,
	}
	actions_out.append(report)
	_companion_action_log.append(report)
	companion_action_resolved.emit(str(comp["id"]), report)
	_emit_directional_popup(epos + Vector3(0.0, 1.9, 0.0), "-%d" % roundi(dmg), dir, Color(0.55, 0.90, 1.0, 1.0), 1.05, false, _weapon_player)
	return report


func _step_allied_retainer_ai(
	u: Dictionary,
	cur_pos: Vector3,
	player_pos: Vector3,
	dt_ms: int,
	actions_out: Array[Dictionary]
) -> Dictionary:
	var cid: String = str(u["id"])
	var comp: Dictionary = _party_companions.get(cid, {}) as Dictionary
	if comp.is_empty():
		var reg: Dictionary = register_party_companion({
			"id": cid,
			"name_zh": str(u.get("name_zh", cid)),
			"role": str(u.get("role", "Warrior")),
			"rank": str(u.get("rank", "Elite")),
			"species_id": str(u.get("species_id", "wolf")),
			"source": "named_retainer",
			"stance": "defensive",
			"hp": float(u.get("hp", 100.0)),
			"max_hp": float(u.get("max_hp", 100.0)),
			"atk": float(u.get("atk", 28.0)),
			"def": float(u.get("def", 14.0)),
			"pos": cur_pos,
			"is_evolved_retainer": true,
		})
		comp = reg.get("companion", {}) as Dictionary
	if not comp.is_empty():
		comp["pos"] = cur_pos
		comp["hp"] = float(u.get("hp", comp["hp"]))
		comp["attack_cooldown_ms"] = maxi(0, int(comp.get("attack_cooldown_ms", 0)) - dt_ms)
		comp["heal_cooldown_ms"] = maxi(0, int(comp.get("heal_cooldown_ms", 0)) - dt_ms)
		var stance: String = str(comp.get("stance", "defensive"))
		var role: String = str(comp.get("role", "Warrior"))
		var hold_p: Vector3 = comp.get("hold_pos", cur_pos) as Vector3
		var speed: float = maxf(2.4, float(u.get("move_speed", 3.6)))

		if _try_companion_heal_player(comp, cur_pos, actions_out):
			_party_companions[cid] = comp
			return {"state": "horn_howl_alert", "velocity": Vector3.ZERO, "facing_yaw": atan2(player_pos.x - cur_pos.x, player_pos.z - cur_pos.z), "alertness": 0.85}

		var tgt: Dictionary = _find_companion_hostile_target(cur_pos, player_pos, stance, hold_p)
		if not tgt.is_empty():
			var epos: Vector3 = tgt["pos"] as Vector3
			var to_e: Vector3 = Vector3(epos.x - cur_pos.x, 0.0, epos.z - cur_pos.z)
			var dist_e: float = to_e.length()
			var dir_e: Vector3 = to_e.normalized() if dist_e > 0.05 else Vector3.FORWARD
			var pref_range: float = 8.5 if (role == "Ranger" or role == "Mage" or role == "Healer") else 2.8
			if dist_e <= pref_range + 0.6:
				if int(comp["attack_cooldown_ms"]) <= 0:
					_execute_companion_strike(comp, cur_pos, tgt, actions_out)
					_party_companions[cid] = comp
					return {"state": "combat_lunge", "velocity": Vector3.ZERO, "facing_yaw": atan2(dir_e.x, dir_e.z), "alertness": 0.95}
				_party_companions[cid] = comp
				return {"state": "patrol", "velocity": Vector3.ZERO, "facing_yaw": atan2(dir_e.x, dir_e.z), "alertness": 0.85}
			if stance != "hold":
				_party_companions[cid] = comp
				return {"state": "patrol", "velocity": dir_e * speed * 1.10, "facing_yaw": atan2(dir_e.x, dir_e.z), "alertness": 0.92}

		_party_companions[cid] = comp
		if stance == "hold":
			var to_h: Vector3 = Vector3(hold_p.x - cur_pos.x, 0.0, hold_p.z - cur_pos.z)
			if to_h.length() > 0.6:
				var hd: Vector3 = to_h.normalized()
				return {"state": "patrol", "velocity": hd * speed * 0.75, "facing_yaw": atan2(hd.x, hd.z), "alertness": 0.48}
			return {"state": "idle", "velocity": Vector3.ZERO, "facing_yaw": _get_creature_yaw(cid), "alertness": 0.45}

	var to_p: Vector3 = Vector3(player_pos.x - cur_pos.x, 0.0, player_pos.z - cur_pos.z)
	var dist_p: float = to_p.length()
	var dir_p: Vector3 = to_p.normalized() if dist_p > 0.05 else Vector3.FORWARD
	if dist_p > 4.5:
		return {"state": "patrol", "velocity": dir_p * float(u.get("move_speed", 3.4)) * 0.85, "facing_yaw": atan2(dir_p.x, dir_p.z), "alertness": 0.45}
	return {"state": "idle", "velocity": Vector3.ZERO, "facing_yaw": atan2(dir_p.x, dir_p.z) if dist_p > 0.2 else _get_creature_yaw(cid), "alertness": 0.45}


func _step_recruited_party_companions(dt: float, dt_ms: int, player_pos: Vector3, actions_out: Array[Dictionary]) -> void:
	var cids: Array = _party_companions.keys()
	cids.sort()
	var idx: int = 0
	for cid_v: Variant in cids:
		var cid: String = str(cid_v)
		if _unit_state.has(cid):
			# Already stepped via _step_allied_retainer_ai inside the unit loop
			idx += 1
			continue
		var comp: Dictionary = _party_companions[cid] as Dictionary
		if not bool(comp.get("alive", true)):
			idx += 1
			continue
		comp["attack_cooldown_ms"] = maxi(0, int(comp.get("attack_cooldown_ms", 0)) - dt_ms)
		comp["heal_cooldown_ms"] = maxi(0, int(comp.get("heal_cooldown_ms", 0)) - dt_ms)
		var cur_pos: Vector3 = comp.get("pos", player_pos) as Vector3
		var stance: String = str(comp.get("stance", "defensive"))
		var role: String = str(comp.get("role", "Warrior"))
		var hold_p: Vector3 = comp.get("hold_pos", cur_pos) as Vector3
		var speed: float = float(comp.get("move_speed", 4.0))

		if _try_companion_heal_player(comp, cur_pos, actions_out):
			_party_companions[cid] = comp
			idx += 1
			continue

		var tgt: Dictionary = _find_companion_hostile_target(cur_pos, player_pos, stance, hold_p)
		if not tgt.is_empty():
			var epos: Vector3 = tgt["pos"] as Vector3
			var to_e: Vector3 = Vector3(epos.x - cur_pos.x, 0.0, epos.z - cur_pos.z)
			var dist_e: float = to_e.length()
			var pref_range: float = 9.0 if (role == "Ranger" or role == "Mage" or role == "Healer") else 3.0
			if dist_e <= pref_range + 0.6:
				if int(comp["attack_cooldown_ms"]) <= 0:
					_execute_companion_strike(comp, cur_pos, tgt, actions_out)
			elif stance != "hold" and dist_e > 0.05:
				cur_pos += to_e.normalized() * speed * dt
				comp["pos"] = cur_pos
		else:
			var angle: float = float(idx + 1) * (PI * 0.55)
			var goal: Vector3 = hold_p if stance == "hold" else (player_pos + Vector3(cos(angle) * 2.8, 0.0, sin(angle) * 2.8))
			var to_g: Vector3 = Vector3(goal.x - cur_pos.x, 0.0, goal.z - cur_pos.z)
			if to_g.length() > 0.4:
				cur_pos += to_g.normalized() * minf(to_g.length(), speed * dt)
				comp["pos"] = cur_pos
		_party_companions[cid] = comp
		idx += 1


func resolve_companion_tactical_turns(target_id_override: String = "") -> Array[Dictionary]:
	var results: Array[Dictionary] = []
	var cids: Array = _party_companions.keys()
	cids.sort()
	for cid_v: Variant in cids:
		var cid: String = str(cid_v)
		var comp: Dictionary = _party_companions[cid] as Dictionary
		if not bool(comp.get("alive", true)):
			continue
		var cur_pos: Vector3 = _get_creature_pos(cid) if _unit_state.has(cid) else (comp.get("pos", _last_player_pos) as Vector3)
		var stance: String = str(comp.get("stance", "defensive"))
		comp["heal_cooldown_ms"] = 0
		if _try_companion_heal_player(comp, cur_pos, results):
			_party_companions[cid] = comp
			continue

		var tgt: Dictionary = {}
		if not target_id_override.is_empty() and _unit_state.has(target_id_override):
			var eu: Dictionary = _unit_state[target_id_override] as Dictionary
			if bool(eu.get("alive", false)) and str(eu.get("disposition", "")) == "hostile":
				var ep: Vector3 = _get_creature_pos(target_id_override)
				tgt = {"id": target_id_override, "unit": eu, "pos": ep, "dist_comp": cur_pos.distance_to(ep), "dist_player": _last_player_pos.distance_to(ep)}
		if tgt.is_empty():
			tgt = _find_companion_hostile_target(cur_pos, _last_player_pos, stance, comp.get("hold_pos", cur_pos) as Vector3)
		if not tgt.is_empty():
			comp["attack_cooldown_ms"] = 0
			_execute_companion_strike(comp, cur_pos, tgt, results)
		else:
			var guard_rec: Dictionary = {
				"companion_id": cid,
				"name_zh": str(comp.get("name_zh", cid)),
				"action": "tactical_guard",
				"stance": stance,
				"sim_clock_ms": _sim_clock_ms,
			}
			results.append(guard_rec)
			companion_action_resolved.emit(cid, guard_rec)
		_party_companions[cid] = comp
	return results


func _export_party_companions_snapshot() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var cids: Array = _party_companions.keys()
	cids.sort()
	for cid_v: Variant in cids:
		var cid: String = str(cid_v)
		var c: Dictionary = _party_companions[cid] as Dictionary
		var p: Vector3 = c.get("pos", Vector3.ZERO) as Vector3
		var hp_p: Vector3 = c.get("hold_pos", p) as Vector3
		out.append({
			"id": cid,
			"name_zh": str(c.get("name_zh", cid)),
			"role": str(c.get("role", "Warrior")),
			"rank": str(c.get("rank", "Normal")),
			"species_id": str(c.get("species_id", "companion_humanoid")),
			"source": str(c.get("source", "recruited_npc")),
			"stance": str(c.get("stance", "defensive")),
			"hp_x10": int(round(float(c.get("hp", 100.0)) * 10.0)),
			"max_hp_x10": int(round(float(c.get("max_hp", 100.0)) * 10.0)),
			"atk_x10": int(round(float(c.get("atk", 24.0)) * 10.0)),
			"def_x10": int(round(float(c.get("def", 12.0)) * 10.0)),
			"pos_mm": [int(round(p.x * POS_QUANT_MM)), int(round(p.y * POS_QUANT_MM)), int(round(p.z * POS_QUANT_MM))],
			"hold_pos_mm": [int(round(hp_p.x * POS_QUANT_MM)), int(round(hp_p.y * POS_QUANT_MM)), int(round(hp_p.z * POS_QUANT_MM))],
			"assist_strikes": int(c.get("assist_strikes", 0)),
			"heals_performed": int(c.get("heals_performed", 0)),
			"alive": bool(c.get("alive", true)),
			"is_evolved_retainer": bool(c.get("is_evolved_retainer", false)),
		})
	return out


func _import_party_companions_snapshot(raw_list: Variant) -> void:
	_party_companions.clear()
	if not (raw_list is Array):
		return
	for item_v: Variant in (raw_list as Array):
		if not (item_v is Dictionary):
			continue
		var cs: Dictionary = item_v as Dictionary
		var cid: String = str(cs.get("id", "")).strip_edges()
		if cid.is_empty():
			continue
		var p_arr: Array = cs.get("pos_mm", [0, 0, 0]) as Array
		var h_arr: Array = cs.get("hold_pos_mm", p_arr) as Array
		var pos := Vector3(
			float(int(p_arr[0])) / POS_QUANT_MM if p_arr.size() >= 3 else 0.0,
			float(int(p_arr[1])) / POS_QUANT_MM if p_arr.size() >= 3 else 0.0,
			float(int(p_arr[2])) / POS_QUANT_MM if p_arr.size() >= 3 else 0.0
		)
		var hold_pos := Vector3(
			float(int(h_arr[0])) / POS_QUANT_MM if h_arr.size() >= 3 else pos.x,
			float(int(h_arr[1])) / POS_QUANT_MM if h_arr.size() >= 3 else pos.y,
			float(int(h_arr[2])) / POS_QUANT_MM if h_arr.size() >= 3 else pos.z
		)
		register_party_companion({
			"id": cid,
			"name_zh": str(cs.get("name_zh", cid)),
			"role": str(cs.get("role", "Warrior")),
			"rank": str(cs.get("rank", "Normal")),
			"species_id": str(cs.get("species_id", "companion_humanoid")),
			"source": str(cs.get("source", "recruited_npc")),
			"stance": str(cs.get("stance", "defensive")),
			"hp": float(int(cs.get("hp_x10", 1000))) / 10.0,
			"max_hp": float(int(cs.get("max_hp_x10", 1000))) / 10.0,
			"atk": float(int(cs.get("atk_x10", 240))) / 10.0,
			"def": float(int(cs.get("def_x10", 120))) / 10.0,
			"pos": pos,
			"hold_pos": hold_pos,
			"assist_strikes": int(cs.get("assist_strikes", 0)),
			"heals_performed": int(cs.get("heals_performed", 0)),
			"is_evolved_retainer": bool(cs.get("is_evolved_retainer", false)),
		})


## Deterministic GDScript stand-in for `SeedCombatNode` used when the GDExtension is not
## loaded (unit harness, CI without a Rust build). Same method names, result keys and
## showcase roster; simplified damage and hit rules.
class DualModeFallback extends RefCounted:
	const ROSTER: Array = [
		["bruiser_1", "melee_bruiser", Vector3(2.5, 2.0, 0.0), 150.0, 26.0, 10.0],
		["warden_1", "shield_warden", Vector3(2.8, 2.0, 1.5), 175.0, 18.0, 18.0],
		["archer_1", "ranged_archer", Vector3(10.0, 2.0, 0.0), 90.0, 22.0, 6.0],
		["caster_1", "elemental_caster", Vector3(9.0, 0.0, -2.0), 85.0, 25.0, 5.0],
		["skirmisher_1", "skirmisher_mobile", Vector3(3.0, 2.0, -2.0), 95.0, 23.0, 7.0],
		["controller_1", "crowd_controller", Vector3(8.0, 0.0, 2.5), 100.0, 19.0, 7.0],
		["swarm_1", "pack_ecology_swarm", Vector3(2.2, 2.0, -1.2), 55.0, 16.0, 4.0],
		["apex_boss_1", "apex_boss", Vector3(11.0, 0.0, 0.0), 420.0, 32.0, 14.0],
	]
	const STATUS_DURATION_MS: int = 3000

	var _state: Dictionary = {}
	var _rng := RandomNumberGenerator.new()

	func start_dual_mode_encounter(seed_val: int, tactical: bool) -> Dictionary:
		_rng.seed = seed_val
		var combatants: Dictionary = {}
		var order: Array = ["hero"]
		combatants["hero"] = _unit("hero", 0, null, Vector3(0.0, 2.0, 0.0), 260.0, 28.0, 12.0)
		for row: Array in ROSTER:
			combatants[row[0]] = _unit(row[0], 1, row[1], row[2], row[3], row[4], row[5])
			order.append(row[0])
		_state = {
			"encounter_id": "m3_showcase_%d" % seed_val,
			"active": true,
			"active_clock": "tactical_turns" if tactical else "real_time",
			"sim_ms": 0,
			"turn_order": order,
			"active_turn_index": 0,
			"round_number": 1,
			"mode_switches": 0,
			"total_actions": 0,
			"combatants": combatants,
			"status_store": {"instances": []},
			"pending": [],
		}
		return {"ok": true, "encounter_id": _state["encounter_id"], "active_clock": _state["active_clock"], "combatant_count": combatants.size()}

	func get_active_clock() -> String:
		return str(_state.get("active_clock", "real_time"))

	func switch_combat_clock(label: String) -> Dictionary:
		if _state.is_empty():
			return {"ok": false, "code": "no_active_encounter"}
		var from: String = get_active_clock()
		var to: String = label.strip_edges().to_lower()
		if to == "toggle":
			to = "real_time" if from == "tactical_turns" else "tactical_turns"
		if to not in ["real_time", "tactical_turns"]:
			return {"ok": false, "code": "invalid_clock"}
		var switched: bool = from != to
		if switched:
			_state["active_clock"] = to
			_state["mode_switches"] = int(_state["mode_switches"]) + 1
			if to == "tactical_turns":
				var cur: Dictionary = _current_actor()
				if not cur.is_empty() and not bool(cur["alive"]):
					_advance_turn()
		var cds: int = 0
		for c: Dictionary in (_state["combatants"] as Dictionary).values():
			cds += (c["cooldowns_ms"] as Dictionary).size()
		return {
			"ok": true, "from": from, "to": to, "active_clock": to, "switched": switched,
			"sim_ms": _state["sim_ms"], "mode_switches": _state["mode_switches"],
			"preserved_cooldowns": cds, "preserved_projectiles": 0, "preserved_windups": (_state["pending"] as Array).size(),
			"preserved_statuses": (_state["status_store"]["instances"] as Array).size(),
			"settled_actions_count": _state["total_actions"],
		}

	func submit_action_dict(intent: Dictionary) -> Dictionary:
		if _state.is_empty():
			return {"ok": false, "code": "no_active_encounter"}
		var actor_id: String = str(intent.get("actor_id", "")).strip_edges()
		var actor: Dictionary = (_state["combatants"] as Dictionary).get(actor_id, {})
		if actor.is_empty():
			return {"ok": false, "code": "action_rejected", "error": "unknown actor"}
		var clock_req: String = str(intent.get("clock", ""))
		if not clock_req.is_empty() and clock_req != get_active_clock():
			switch_combat_clock(clock_req)
		var tactical: bool = get_active_clock() == "tactical_turns"
		if tactical and str(_current_actor().get("actor_id", "")) != actor_id:
			return {"ok": false, "code": "action_rejected", "error": "actor '%s' cannot act out of turn" % actor_id}
		var receipt: Dictionary = {
			"ok": true, "action_id": null, "actor_id": actor_id, "clock": get_active_clock(),
			"sim_ms": _state["sim_ms"], "impact_at_ms": null, "settled_immediately": true,
			"ap_spent": 0, "stamina_spent": 0.0, "mana_spent": 0.0, "damage_dealt": 0.0,
			"ledge_fall_damage": 0.0, "elemental_reaction": null, "surface_chain_patches": [],
			"destroyed_covers": [], "target_defeated": false, "loot_dropped": [], "events": [],
		}
		match str(intent.get("kind", "use_weapon")):
			"use_weapon", "attack", "skill":
				var wid: String = str(intent.get("weapon_id", ""))
				var w: Dictionary = SeedCombatEcologyLoop.DUAL_WEAPON_TABLE.get(wid, {})
				var target: Dictionary = (_state["combatants"] as Dictionary).get(str(intent.get("target_id", "")), {})
				if w.is_empty() or target.is_empty() or not bool(target["alive"]):
					return {"ok": false, "code": "action_rejected", "error": "invalid weapon or target"}
				if int((actor["cooldowns_ms"] as Dictionary).get(wid, 0)) > 0:
					return {"ok": false, "code": "action_rejected", "error": "weapon on cooldown"}
				if tactical and int(actor["action_points"]) < int(w["ap"]):
					return {"ok": false, "code": "action_rejected", "error": "insufficient ap"}
				if _pos(actor).distance_to(_pos(target)) > float(w["range_m"]) + 0.5:
					return {"ok": false, "code": "action_rejected", "error": "out of range"}
				if tactical:
					actor["action_points"] = int(actor["action_points"]) - int(w["ap"])
					receipt["ap_spent"] = int(w["ap"])
				actor["stamina"] = maxf(0.0, float(actor["stamina"]) - float(w["stamina"]))
				actor["mana"] = maxf(0.0, float(actor["mana"]) - float(w["mana"]))
				actor["cooldowns_ms"][wid] = int(w["cooldown_ms"])
				_state["total_actions"] = int(_state["total_actions"]) + 1
				receipt["action_id"] = _state["total_actions"]
				receipt["stamina_spent"] = float(w["stamina"])
				receipt["mana_spent"] = float(w["mana"])
				receipt["impact_at_ms"] = int(_state["sim_ms"]) + int(w["windup_ms"])
				var pending: Dictionary = {"action_id": receipt["action_id"], "actor_id": actor_id, "target_id": target["actor_id"], "weapon_id": wid, "impact_at_ms": receipt["impact_at_ms"]}
				if tactical:
					var resolved: Dictionary = _resolve_hit(pending)
					receipt["damage_dealt"] = resolved["damage"]
					receipt["target_defeated"] = resolved["defeated"]
					receipt["events"] = resolved["events"]
				else:
					receipt["settled_immediately"] = false
					(_state["pending"] as Array).append(pending)
			"move_to", "move":
				var dest: Vector3 = _vec(intent.get("destination", []))
				var cost: int = _move_ap(_pos(actor).distance_to(dest))
				if tactical:
					if int(actor["action_points"]) < cost:
						return {"ok": false, "code": "action_rejected", "error": "insufficient ap"}
					actor["action_points"] = int(actor["action_points"]) - cost
					receipt["ap_spent"] = cost
				actor["position"] = [dest.x, dest.y, dest.z]
			"defend", "guard", "parry", "dodge":
				actor["active_defense"] = {"kind": str(intent.get("defense_kind", "guard")), "end_ms": int(_state["sim_ms"]) + int(intent.get("duration_ms", 1200))}
			"end_turn":
				if tactical:
					_advance_turn()
			_:
				return {"ok": false, "code": "invalid_intent", "error": "unsupported intent kind"}
		return receipt

	func get_tactical_preview(req: Dictionary) -> Dictionary:
		if _state.is_empty():
			return {"ok": false, "code": "no_active_encounter"}
		var actor_id: String = str(req.get("actor_id", ""))
		var actor: Dictionary = (_state["combatants"] as Dictionary).get(actor_id, {})
		var p: Dictionary = {
			"ok": true, "actor_id": actor_id, "target_id": req.get("target_id"), "weapon_id": req.get("weapon_id"),
			"clock": get_active_clock(), "can_execute": false, "block_reason": null, "path_waypoints": [],
			"movement_distance_m": 0.0, "movement_ap_cost": 0, "action_ap_cost": 0, "total_ap_cost": 0,
			"stamina_cost": 0.0, "mana_cost": 0.0, "expected_hit_chance01": 0.0, "expected_crit_chance01": 0.0,
			"expected_damage_min": 0.0, "expected_damage_max": 0.0, "cover_kind": "None", "elevation_diff_m": 0.0,
			"has_high_ground": false, "elemental_reaction_preview": null, "surface_chain_preview": [],
			"ledge_hazard_preview": false, "predicted_fall_damage": 0.0, "destructible_cover_ids": [],
			"windup_ms": 0, "projectile_flight_ms": 0,
		}
		if actor.is_empty():
			p["block_reason"] = "unknown_actor"
			return p
		var origin: Vector3 = _pos(actor)
		var eff: Vector3 = origin
		if req.has("move_destination"):
			eff = _vec(req["move_destination"])
			p["path_waypoints"] = [[origin.x, origin.y, origin.z], [(origin.x + eff.x) * 0.5, (origin.y + eff.y) * 0.5, (origin.z + eff.z) * 0.5], [eff.x, eff.y, eff.z]]
			p["movement_distance_m"] = origin.distance_to(eff)
			p["movement_ap_cost"] = _move_ap(origin.distance_to(eff))
		else:
			p["path_waypoints"] = [[origin.x, origin.y, origin.z]]
		p["total_ap_cost"] = p["movement_ap_cost"]
		if get_active_clock() == "tactical_turns" and str(_current_actor().get("actor_id", "")) != actor_id:
			p["block_reason"] = "not_actors_turn"
			return p
		var wid: String = str(req.get("weapon_id", ""))
		if wid.is_empty():
			p["can_execute"] = get_active_clock() != "tactical_turns" or int(actor["action_points"]) >= int(p["total_ap_cost"])
			p["block_reason"] = null if p["can_execute"] else "insufficient_ap"
			return p
		var w: Dictionary = SeedCombatEcologyLoop.DUAL_WEAPON_TABLE.get(wid, {})
		if w.is_empty():
			p["block_reason"] = "unknown_weapon"
			return p
		p["action_ap_cost"] = int(w["ap"])
		p["total_ap_cost"] = int(p["movement_ap_cost"]) + int(w["ap"])
		p["stamina_cost"] = float(w["stamina"])
		p["mana_cost"] = float(w["mana"])
		p["windup_ms"] = int(w["windup_ms"])
		p["projectile_flight_ms"] = 400 if bool(w["projectile"]) else 0
		var target: Dictionary = (_state["combatants"] as Dictionary).get(str(req.get("target_id", "")), {})
		if target.is_empty():
			p["block_reason"] = "missing_target"
			return p
		if not bool(target["alive"]):
			p["block_reason"] = "target_dead"
			return p
		var elev: float = eff.y - _pos(target).y
		p["elevation_diff_m"] = elev
		p["has_high_ground"] = elev >= 1.5
		p["expected_hit_chance01"] = clampf(_hit_chance(target) + (0.08 if elev >= 1.5 else 0.0), 0.05, 0.99)
		p["expected_crit_chance01"] = float(actor["crit_chance01"])
		var dmg: float = _damage(w, actor, target)
		p["expected_damage_min"] = dmg
		p["expected_damage_max"] = dmg * 1.5
		if str(w["element"]) == "lightning" and _has_status(str(target["actor_id"]), "wet"):
			p["elemental_reaction_preview"] = "electro_charged"
		elif str(w["element"]) == "fire" and _has_status(str(target["actor_id"]), "chilled"):
			p["elemental_reaction_preview"] = "melt"
		if eff.distance_to(_pos(target)) > float(w["range_m"]) + 0.5:
			p["block_reason"] = "out_of_range"
		elif get_active_clock() == "tactical_turns" and int(actor["action_points"]) < int(p["total_ap_cost"]):
			p["block_reason"] = "insufficient_ap"
		else:
			p["can_execute"] = true
		return p

	func step_dual_combat_ms(delta_ms: int) -> Dictionary:
		if _state.is_empty():
			return {"ok": false, "code": "no_active_encounter"}
		var dt: int = maxi(0, delta_ms)
		var events: Array = []
		for c: Dictionary in (_state["combatants"] as Dictionary).values():
			var cds: Dictionary = c["cooldowns_ms"]
			for k: Variant in cds.keys():
				var rem: int = int(cds[k]) - dt
				if rem <= 0:
					cds.erase(k)
				else:
					cds[k] = rem
		var kept: Array = []
		for inst: Dictionary in _state["status_store"]["instances"]:
			inst["remaining_ms"] = int(inst["remaining_ms"]) - dt
			if int(inst["remaining_ms"]) > 0:
				kept.append(inst)
			else:
				events.append({"seq": 0, "sim_ms": _state["sim_ms"], "clock": get_active_clock(), "kind": {"event_kind": "status_expired", "actor_id": inst["target"], "status_id": inst["status_id"]}})
		_state["status_store"]["instances"] = kept
		_state["sim_ms"] = int(_state["sim_ms"]) + dt
		var waiting: Array = []
		for pending: Dictionary in _state["pending"]:
			if int(pending["impact_at_ms"]) <= int(_state["sim_ms"]):
				events.append_array(_resolve_hit(pending)["events"])
			else:
				waiting.append(pending)
		_state["pending"] = waiting
		return {"ok": true, "sim_ms": _state["sim_ms"], "active_clock": get_active_clock(), "events": events}

	func capture_combat_state_json() -> String:
		if _state.is_empty():
			return "{}"
		var snap: Dictionary = _state.duplicate(true)
		snap["rng_state"] = str(_rng.state)
		snap["rng_seed"] = str(_rng.seed)
		return JSON.stringify(snap, "", true)

	func restore_combat_state_json(raw: String) -> Dictionary:
		var parsed: Variant = JSON.parse_string(raw)
		if not (parsed is Dictionary) or not (parsed as Dictionary).has("combatants"):
			return {"ok": false, "code": "invalid_snapshot_json"}
		var d: Dictionary = parsed as Dictionary
		_rng.seed = int(str(d.get("rng_seed", "0")))
		_rng.state = int(str(d.get("rng_state", "0")))
		d.erase("rng_seed")
		d.erase("rng_state")
		for c: Dictionary in (d["combatants"] as Dictionary).values():
			c["team"] = int(c["team"])
			c["action_points"] = int(c["action_points"])
			var cds: Dictionary = c["cooldowns_ms"]
			for k: Variant in cds.keys():
				cds[k] = int(cds[k])
		for key: String in ["sim_ms", "active_turn_index", "round_number", "mode_switches", "total_actions"]:
			d[key] = int(d[key])
		for pending: Dictionary in d.get("pending", []):
			pending["impact_at_ms"] = int(pending["impact_at_ms"])
			pending["action_id"] = int(pending["action_id"])
		_state = d
		return {"ok": true, "encounter_id": _state["encounter_id"], "active_clock": _state["active_clock"], "sim_ms": _state["sim_ms"], "mode_switches": _state["mode_switches"]}

	func _unit(id: String, team: int, archetype: Variant, pos: Vector3, hp: float, atk: float, def: float) -> Dictionary:
		return {
			"actor_id": id, "team": team, "archetype": archetype, "hp": hp, "max_hp": hp,
			"stamina": 100.0, "max_stamina": 100.0, "mana": 80.0, "max_mana": 80.0,
			"action_points": 4, "max_action_points": 4, "poise": 60.0, "max_poise": 60.0,
			"attack_power": atk, "defense": def, "crit_chance01": 0.15,
			"position": [pos.x, pos.y, pos.z], "cooldowns_ms": {}, "active_defense": null, "alive": true,
		}

	func _current_actor() -> Dictionary:
		var order: Array = _state.get("turn_order", [])
		var idx: int = int(_state.get("active_turn_index", 0))
		if idx < 0 or idx >= order.size():
			return {}
		return (_state["combatants"] as Dictionary).get(str(order[idx]), {})

	func _advance_turn() -> void:
		var order: Array = _state["turn_order"]
		for i: int in order.size():
			var idx: int = int(_state["active_turn_index"]) + 1
			if idx >= order.size():
				idx = 0
				_state["round_number"] = int(_state["round_number"]) + 1
			_state["active_turn_index"] = idx
			var nxt: Dictionary = _current_actor()
			if bool(nxt.get("alive", false)):
				nxt["action_points"] = int(nxt["max_action_points"])
				return

	func _resolve_hit(pending: Dictionary) -> Dictionary:
		var out: Dictionary = {"damage": 0.0, "defeated": false, "events": []}
		var w: Dictionary = SeedCombatEcologyLoop.DUAL_WEAPON_TABLE[pending["weapon_id"]]
		var actor: Dictionary = (_state["combatants"] as Dictionary).get(pending["actor_id"], {})
		var target: Dictionary = (_state["combatants"] as Dictionary).get(pending["target_id"], {})
		if actor.is_empty() or target.is_empty() or not bool(target["alive"]) or _rng.randf() > _hit_chance(target):
			return out
		var dmg: float = _damage(w, actor, target)
		target["hp"] = maxf(0.0, float(target["hp"]) - dmg)
		target["alive"] = float(target["hp"]) > 0.0
		var status_id: String = str(SeedCombatEcologyLoop.ELEMENT_STATUS_PREVIEW.get(str(w["element"]), ""))
		if not status_id.is_empty():
			(_state["status_store"]["instances"] as Array).append({"status_id": status_id, "target": target["actor_id"], "remaining_ms": STATUS_DURATION_MS})
		out["damage"] = dmg
		out["defeated"] = not bool(target["alive"])
		out["events"] = [{"seq": pending["action_id"], "sim_ms": _state["sim_ms"], "clock": get_active_clock(), "kind": {
			"event_kind": "action_resolved", "actor_id": pending["actor_id"], "target_id": target["actor_id"], "weapon_id": pending["weapon_id"],
			"damage_dealt": dmg, "elemental_reaction": null, "applied_status_id": status_id if not status_id.is_empty() else null,
		}}]
		return out

	func _has_status(actor_id: String, status_id: String) -> bool:
		for inst: Dictionary in _state["status_store"]["instances"]:
			if inst["target"] == actor_id and inst["status_id"] == status_id:
				return true
		return false

	func _hit_chance(target: Dictionary) -> float:
		return clampf(0.95 - float(target["defense"]) * 0.01, 0.5, 0.95)

	func _damage(w: Dictionary, actor: Dictionary, target: Dictionary) -> float:
		return maxf(1.0, float(w["damage"]) + float(actor["attack_power"]) * 0.5 - float(target["defense"]) * 0.5)

	func _move_ap(dist: float) -> int:
		if dist <= 0.05:
			return 0
		return maxi(1, int(ceil(dist / SeedCombatEcologyLoop.TACTICAL_MOVE_METERS_PER_AP)))

	func _pos(c: Dictionary) -> Vector3:
		return _vec(c.get("position", []))

	func _vec(raw: Variant) -> Vector3:
		if raw is Vector3:
			return raw as Vector3
		if raw is Array and (raw as Array).size() >= 3:
			return Vector3(float(raw[0]), float(raw[1]), float(raw[2]))
		return Vector3.ZERO
