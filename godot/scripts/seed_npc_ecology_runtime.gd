class_name SeedNpcEcologyRuntime
extends Node3D

signal ecology_vfx_event(event: Dictionary)
signal spider_web_anchored(web_info: Dictionary)
signal web_snare_triggered(snare_info: Dictionary)
signal monster_lair_unbound(lair_id: String, despawn_members: bool)

## Living Voxel NPC & Option B Creature Ecology Runtime for the True-Scale Capital
## and Outer Wilderness.
##
## Features:
## - Hydrates real exported voxel NPCs (Blacksmith, Guild Master, Harbor Merchant,
##   Mill Overseer, Town Guards - ZERO CapsuleMesh or BoxMesh humans) with
##   CreatureAnimator, WearableFitter, Option B eye shaders, dialogue, quests,
##   trade, and crafting hooks.
## - Hydrates real exported Option B creatures & monsters across authentic ecology
##   zones (town crows/doves/swallows; meadow sheep/deer/fawn/fox; outer wilds
##   goblin scavengers & grey wolf pack; frontier ruins mossback bear, steam slag
##   golem & redsand frilldrake) with spatial steering, clade activity cycling,
##   nocturnal eye glow/blink, combat aggro, elemental reactions, and loot drops.
## - Zero static Seed*Node type annotations (untyped runtime_node bridge).

const AssetIds = preload("res://scripts/seed_asset_id.gd")
const OutfitLOD = preload("res://scripts/seed_npc_outfit_lod.gd")
const NpcPopulation = preload("res://scripts/npc_population/npc_population_runtime.gd")
const SeedArmoryScript = preload("res://scripts/seed_armory.gd")
const SeedFpGripScript = preload("res://scripts/seed_fp_grip.gd")
const BIOME_RULES_DATA_PATH: String = "res://data/full_catalog_biome_rules.json"
const ECOLOGY_SPAWN_POOLS_DATA_PATH: String = "res://data/worldgen/ecology_spawn_pools.v1.json"
const NPC_DEMOGRAPHIC_RULES_DATA_PATH: String = "res://data/characters/npc_demographic_rules.v1.json"
const MIN_GLB_HEADER_BYTES: int = 20

const ALL_ECOLOGY_GUILDS: Array[String] = [
	"fish_school_flock",
	"dog_companion_life",
	"cat_playful_stalk",
	"spider_web_ambush",
	"insect_forage_swarm",
	"avian_flock_perch",
	"herd_graze_sentinel",
	"pack_flank_hunt",
	"amphibian_chorus_ambush",
]

const SUPPORTED_ECOLOGY_HABITS: Array[String] = [
	"patrol",
	"forage",
	"rest",
	"alert",
	"flee",
	"pack_call",
]

# Distance LOD, animation throttling, and shadow-culling thresholds (WP-PERF-B)
const NPC_CLOTH_NEAR_DIST_M: float = OutfitLOD.NEAR_M
const NPC_CLOTH_SLEEP_DIST_M: float = OutfitLOD.MID_M
const ACTOR_SHADOW_CULL_DIST_M: float = 35.0
const ACTOR_SHADOW_CULL_HYSTERESIS_M: float = 2.0
const ACTOR_TINY_SHADOW_DIM_M: float = 0.35
const DISTANT_ANIM_THROTTLE_DIST_M: float = 35.0
const DISTANT_ANIM_STEP_INTERVAL_S: float = 0.10
const VERY_FAR_ANIM_DIST_M: float = 85.0
const VERY_FAR_ANIM_STEP_INTERVAL_S: float = 0.25

# Distance-banded creature AI cadence (WP-PERF-5 / RTX 4060 CPU Budget):
# Near (<=35m or actively in combat/targeted): 60 Hz; Mid (35..90m): 15 Hz staggered; Far (>90m): 2 Hz.
const CREATURE_AI_NEAR_DIST_M: float = 35.0
const CREATURE_AI_FAR_DIST_M: float = 90.0
const CREATURE_AI_MID_INTERVAL_S: float = 1.0 / 15.0
const CREATURE_AI_FAR_INTERVAL_S: float = 0.5
const CREATURE_AI_MID_STAGGER_SLOTS: int = 4
const CREATURE_AI_FAR_STAGGER_SLOTS: int = 30

# Anti-jitter steering & hysteresis flee constants
const FLEE_HYSTERESIS_EXIT_PAD_M: float = 3.5
const FLEE_MIN_COMMIT_S: float = 1.8
const LEASH_SOFT_ARC_RATIO: float = 0.80

const EMERGENT_ANIM_STATES: Dictionary = {
	"graze": {"primitive": "graze", "channel": "forage", "loop_mode": "loop", "intensity": 0.62, "habit": "forage"},
	"forage": {"primitive": "graze", "channel": "forage", "loop_mode": "loop", "intensity": 0.64, "habit": "forage"},
	"drink": {"primitive": "drink", "channel": "forage", "loop_mode": "loop", "intensity": 0.56, "habit": "forage"},
	"herd_drink": {"primitive": "drink", "channel": "forage", "loop_mode": "loop", "intensity": 0.56, "habit": "forage"},
	"ear_flick_alert": {"primitive": "grazing_alert", "channel": "head_look", "loop_mode": "loop", "intensity": 0.72, "habit": "alert"},
	"sniff": {"primitive": "sniff", "channel": "head_look", "loop_mode": "loop", "intensity": 0.72, "habit": "forage"},
	"sniff_loot": {"primitive": "sniff", "channel": "head_look", "loop_mode": "loop", "intensity": 0.76, "habit": "forage"},
	"fire_huddle": {"primitive": "huddle", "channel": "environment", "loop_mode": "loop", "intensity": 0.68, "habit": "rest"},
	"gather_by_fire": {"primitive": "huddle", "channel": "environment", "loop_mode": "loop", "intensity": 0.70, "habit": "rest"},
	"warm_self": {"primitive": "huddle", "channel": "environment", "loop_mode": "loop", "intensity": 0.65, "habit": "rest"},
	"seek_shelter_rain": {"primitive": "huddle", "channel": "environment", "loop_mode": "loop", "intensity": 0.74, "habit": "rest"},
	"sleep_rest": {"primitive": "sleep", "channel": "posture", "loop_mode": "loop", "intensity": 0.42, "habit": "rest"},
	"night_bed_down": {"primitive": "sleep", "channel": "posture", "loop_mode": "loop", "intensity": 0.36, "habit": "rest"},
	"sunbathe": {"primitive": "idle", "channel": "posture", "loop_mode": "loop", "intensity": 0.48, "habit": "rest"},
	"groom_shake_water": {"primitive": "preen", "channel": "posture", "loop_mode": "loop", "intensity": 0.66, "habit": "rest"},
	"greet_ally": {"primitive": "listen", "channel": "social", "loop_mode": "loop", "intensity": 0.64, "habit": "rest"},
	"quarrel": {"primitive": "scan", "channel": "social", "loop_mode": "loop", "intensity": 0.80, "habit": "alert"},
	"haul_cargo": {"primitive": "walk", "channel": "locomotion", "loop_mode": "loop", "intensity": 0.68, "habit": "patrol"},
	"hover_drift": {"primitive": "idle", "channel": "posture", "loop_mode": "loop", "intensity": 0.64, "habit": "patrol"},
	"stotting_flee": {"primitive": "stotting_flee", "channel": "locomotion", "loop_mode": "loop", "intensity": 0.94, "habit": "flee"},
	"wing_mantle": {"primitive": "wing_mantle", "channel": "posture", "loop_mode": "loop", "intensity": 0.92, "habit": "alert"},
	"territorial_roar": {"primitive": "roar", "channel": "jaw", "loop_mode": "once", "intensity": 0.96, "habit": "pack_call"},
	"combat_lunge": {"primitive": "attack", "channel": "combat", "loop_mode": "once", "intensity": 0.96, "habit": "alert"},
	"bear_rear_telegraph": {"primitive": "bear_rear_roar", "channel": "combat", "loop_mode": "once", "intensity": 0.96, "habit": "alert"},
	"bear_swipe_strike": {"primitive": "bear_maul", "channel": "combat", "loop_mode": "once", "intensity": 0.98, "habit": "alert"},
	"predator_stalk": {"primitive": "wolf_snarl_stalk", "channel": "locomotion", "loop_mode": "loop", "intensity": 0.82, "habit": "alert"},
	"feed_at_kill": {"primitive": "corpse_feast", "channel": "forage", "loop_mode": "loop", "intensity": 0.70, "habit": "forage"},
	"treasure_dig": {"primitive": "dig", "channel": "forage", "loop_mode": "loop", "intensity": 0.76, "habit": "forage"},
	"horn_howl_alert": {"primitive": "pack_howl", "channel": "social", "loop_mode": "once", "intensity": 0.94, "habit": "pack_call"},
	"telegraph_windup": {"primitive": "charge", "channel": "combat", "loop_mode": "once", "intensity": 0.92, "habit": "alert"},
	"core_hum_idle": {"primitive": "core_hum_idle", "channel": "posture", "loop_mode": "loop", "intensity": 0.55, "habit": "rest"},
	"hydraulic_brace": {"primitive": "hydraulic_brace", "channel": "posture", "loop_mode": "loop", "intensity": 0.88, "habit": "alert"},
	"patrol": {"primitive": "walk", "channel": "locomotion", "loop_mode": "loop", "intensity": 0.62, "habit": "patrol"},
	"venom_sting": {"primitive": "venom_sting", "channel": "combat", "loop_mode": "once", "intensity": 0.94, "habit": "alert"},
	"venom_spit": {"primitive": "venom_spit", "channel": "combat", "loop_mode": "once", "intensity": 0.92, "habit": "alert"},
	"poison_spray": {"primitive": "poison_spray", "channel": "combat", "loop_mode": "once", "intensity": 0.94, "habit": "alert"},
	"silk_shoot": {"primitive": "silk_shoot", "channel": "combat", "loop_mode": "once", "intensity": 0.90, "habit": "alert"},
	"web_weave": {"primitive": "web_weave", "channel": "posture", "loop_mode": "loop", "intensity": 0.72, "habit": "forage"},
	"sniff_treasure": {"primitive": "sniff_treasure", "channel": "head_look", "loop_mode": "loop", "intensity": 0.80, "habit": "forage"},
	"circle_play": {"primitive": "circle_play", "channel": "locomotion", "loop_mode": "loop", "intensity": 0.82, "habit": "patrol"},
	"stalk_chase": {"primitive": "stalk_chase", "channel": "locomotion", "loop_mode": "loop", "intensity": 0.84, "habit": "alert"},
	"groom_stretch": {"primitive": "groom_stretch", "channel": "posture", "loop_mode": "loop", "intensity": 0.58, "habit": "rest"},
	"flock_dart": {"primitive": "flock_dart", "channel": "locomotion", "loop_mode": "loop", "intensity": 0.86, "habit": "flee"},
	"perch_peck": {"primitive": "perch_peck", "channel": "forage", "loop_mode": "loop", "intensity": 0.66, "habit": "forage"},
	"breath_channel": {"primitive": "breath_channel", "channel": "combat", "loop_mode": "once", "intensity": 0.98, "habit": "alert"},
	"pack_howl": {"primitive": "pack_howl", "channel": "social", "loop_mode": "once", "intensity": 0.94, "habit": "pack_call"},
	"spore_burst": {"primitive": "spore_burst", "channel": "combat", "loop_mode": "once", "intensity": 0.95, "habit": "alert"},
	# ORCH-ETA-3: Live Hostile Monster Ecology Cues (All 9 Hostile Factions)
	"monster_sentry_scan": {"primitive": "monster_sentry_scan", "channel": "social", "loop_mode": "loop", "intensity": 0.72, "habit": "alert"},
	"monster_campfire_gather": {"primitive": "monster_campfire_gather", "channel": "environment", "loop_mode": "loop", "intensity": 0.70, "habit": "rest"},
	"monster_campfire_feast": {"primitive": "monster_campfire_gather", "channel": "forage", "loop_mode": "loop", "intensity": 0.74, "habit": "forage"},
	"monster_camp_idle": {"primitive": "campfire_banter", "channel": "social", "loop_mode": "loop", "intensity": 0.66, "habit": "rest"},
	"monster_sleep_offshift": {"primitive": "sleep", "channel": "posture", "loop_mode": "loop", "intensity": 0.38, "habit": "rest"},
	"monster_alarm_horn": {"primitive": "monster_alarm_horn", "channel": "social", "loop_mode": "once", "intensity": 0.96, "habit": "pack_call"},
	"monster_alarm_rally": {"primitive": "monster_alarm_horn", "channel": "social", "loop_mode": "once", "intensity": 0.96, "habit": "pack_call"},
	"monster_ambush_crouch": {"primitive": "monster_ambush_crouch", "channel": "posture", "loop_mode": "loop", "intensity": 0.78, "habit": "alert"},
	"monster_wetland_ambush": {"primitive": "monster_ambush_crouch", "channel": "posture", "loop_mode": "loop", "intensity": 0.80, "habit": "alert"},
	"monster_web_ambush": {"primitive": "monster_ambush_crouch", "channel": "posture", "loop_mode": "loop", "intensity": 0.80, "habit": "alert"},
	"monster_raid_march": {"primitive": "monster_raid_march", "channel": "locomotion", "loop_mode": "loop", "intensity": 0.76, "habit": "patrol"},
	"monster_raid_patrol": {"primitive": "monster_raid_march", "channel": "locomotion", "loop_mode": "loop", "intensity": 0.76, "habit": "patrol"},
	"nocturnal_undead_surge": {"primitive": "monster_raid_march", "channel": "locomotion", "loop_mode": "loop", "intensity": 0.88, "habit": "patrol"},
	"undead_daytime_dormant": {"primitive": "sleep", "channel": "posture", "loop_mode": "loop", "intensity": 0.30, "habit": "rest"},
	"monster_war_drum_challenge": {"primitive": "chest_beat_roar", "channel": "social", "loop_mode": "once", "intensity": 0.95, "habit": "pack_call"},
	"lizardfolk_ambush_burst": {"primitive": "lizard_swim_ambush", "channel": "combat", "loop_mode": "once", "intensity": 0.96, "habit": "alert"},
	"monster_venom_lunge": {"primitive": "venom_sting", "channel": "combat", "loop_mode": "once", "intensity": 0.95, "habit": "alert"},
	"monster_wildlife_hunt": {"primitive": "wolf_snarl_stalk", "channel": "locomotion", "loop_mode": "loop", "intensity": 0.86, "habit": "alert"},
	"monster_commander_flee": {"primitive": "run", "channel": "locomotion", "loop_mode": "loop", "intensity": 0.92, "habit": "flee"},
	"monster_camp_rally": {"primitive": "monster_alarm_horn", "channel": "social", "loop_mode": "once", "intensity": 0.92, "habit": "pack_call"},
}

## Strict 2026-12-30 Species Boundary Policy: ALL demihuman & monstrous creatures
## strictly use bespoke species creature rigs (NEVER V7 human-rig assembly).
const RIG_ROUTE_BESPOKE_SPECIES: String = "bespoke_species_rig"
const RIG_ROUTE_V7_HUMAN: String = "v7_human_rig"
const BESPOKE_MONSTER_SPECIES_TOKENS: Array[String] = [
	"goblin", "hobgoblin", "orc", "kobold", "gnoll", "lizardfolk", "dragonborn",
	"dragonkin", "werewolf", "troll", "ogre", "undead", "skeleton", "zombie",
	"ghoul", "ghost", "wraith", "vampire", "spider", "arachnid", "scorpion",
	"mantis", "beetle", "antfolk", "boarfolk", "goatman", "minotaur", "harpy",
	"centaur", "dryad", "treant", "golem", "slime", "drake", "dragon", "myconid",
	"beastkin", "wolfkin", "catfolk", "drow", "cultist", "cinder_cult", "bandit",
]

## Canonical 9 Hostile Monster Factions spanning all 27 monster lairs.
const HOSTILE_MONSTER_FACTIONS: Array[String] = [
	"goblins",
	"orcs",
	"kobolds",
	"gnolls",
	"lizardfolk",
	"undead",
	"giant_spiders_insects",
	"trolls_ogres",
	"bandits_cultists",
]

const LAIR_FACTION_ALIASES: Dictionary = {
	"goblin": "goblins",
	"goblins": "goblins",
	"goblin_warren_camp": "goblins",
	"goblin_raiders": "goblins",
	"goblin_watchtower_camp": "goblins",
	"orc": "orcs",
	"orcs": "orcs",
	"orc_warband_fort": "orcs",
	"orc_warband": "orcs",
	"kobold": "kobolds",
	"kobolds": "kobolds",
	"kobold_mine_burrow": "kobolds",
	"kobold_warren": "kobolds",
	"gnoll": "gnolls",
	"gnolls": "gnolls",
	"gnoll_hunting_pack": "gnolls",
	"wild_beast_den": "gnolls",
	"boarfolk": "gnolls",
	"lizardfolk": "lizardfolk",
	"lizardfolk_marsh_camp": "lizardfolk",
	"undead": "undead",
	"skeleton": "undead",
	"skeletons": "undead",
	"zombie": "undead",
	"ghoul": "undead",
	"undead_crypt_barrow": "undead",
	"spider": "giant_spiders_insects",
	"spiders": "giant_spiders_insects",
	"insect": "giant_spiders_insects",
	"insects": "giant_spiders_insects",
	"giant_spiders_insects": "giant_spiders_insects",
	"spider_webbed_hollow": "giant_spiders_insects",
	"troll": "trolls_ogres",
	"ogre": "trolls_ogres",
	"trolls_ogres": "trolls_ogres",
	"troll_ogre_crag": "trolls_ogres",
	"ancient_ruin_outpost": "trolls_ogres",
	"bandit": "bandits_cultists",
	"bandits": "bandits_cultists",
	"cultist": "bandits_cultists",
	"cultists": "bandits_cultists",
	"cinder_cult": "bandits_cultists",
	"cinder_abyss_cult": "bandits_cultists",
	"bandits_cultists": "bandits_cultists",
	"bandit_hideout": "bandits_cultists",
}

const HOSTILE_FACTION_PROFILES: Dictionary = {
	"goblins": {
		"faction_id": "goblins",
		"template_faction_id": "goblin_warren_camp",
		"family_id": "goblin",
		"behavior_mode": "pack_swarm_skittish",
		"nocturnal_mode": "diurnal_camp",
		"alarm_cue": "monster_alarm_horn",
		"default_roster": [
			{"species": "goblin_lookout", "role": "lookout", "lair_role": "sentry", "tier": "T1", "rank_id": "normal"},
			{"species": "goblin_scrap_chief", "role": "chief", "lair_role": "hearth", "tier": "T2", "rank_id": "elite", "is_commander": true},
			{"species": "goblin_scavenger", "role": "scavenger", "lair_role": "patrol", "tier": "T1", "rank_id": "fodder"},
			{"species": "goblin_bomber", "role": "fire_bomber", "lair_role": "patrol", "tier": "T2", "rank_id": "normal"},
		],
	},
	"orcs": {
		"faction_id": "orcs",
		"template_faction_id": "orc_warband_fort",
		"family_id": "orc",
		"behavior_mode": "war_drum_charge",
		"nocturnal_mode": "diurnal_camp",
		"alarm_cue": "monster_alarm_horn",
		"default_roster": [
			{"species": "orc_drummer", "role": "drummer", "lair_role": "sentry", "tier": "T2", "rank_id": "normal"},
			{"species": "orc_warchief", "role": "chief", "lair_role": "hearth", "tier": "T3", "rank_id": "elite", "is_commander": true},
			{"species": "orc_raider", "role": "grunt", "lair_role": "patrol", "tier": "T2", "rank_id": "normal"},
			{"species": "orc_shaman", "role": "shaman", "lair_role": "hearth", "tier": "T2", "rank_id": "normal"},
		],
	},
	"kobolds": {
		"faction_id": "kobolds",
		"template_faction_id": "kobold_mine_burrow",
		"family_id": "kobold",
		"behavior_mode": "pack_swarm_skittish",
		"nocturnal_mode": "diurnal_camp",
		"alarm_cue": "monster_alarm_horn",
		"default_roster": [
			{"species": "kobold_scout", "role": "lookout", "lair_role": "sentry", "tier": "T1", "rank_id": "normal"},
			{"species": "kobold_overseer", "role": "chief", "lair_role": "hearth", "tier": "T2", "rank_id": "elite", "is_commander": true},
			{"species": "kobold_sapper", "role": "sapper", "lair_role": "patrol", "tier": "T2", "rank_id": "normal"},
			{"species": "kobold_shaman", "role": "shaman", "lair_role": "hearth", "tier": "T2", "rank_id": "normal"},
		],
	},
	"gnolls": {
		"faction_id": "gnolls",
		"template_faction_id": "wild_beast_den",
		"family_id": "gnoll",
		"behavior_mode": "territorial_wildlife_hunt",
		"nocturnal_mode": "crepuscular_predator",
		"alarm_cue": "pack_howl",
		"default_roster": [
			{"species": "gnoll_lookout", "role": "lookout", "lair_role": "sentry", "tier": "T1", "rank_id": "normal"},
			{"species": "gnoll_pack_alpha", "role": "alpha", "lair_role": "hearth", "tier": "T2", "rank_id": "elite", "is_commander": true},
			{"species": "gnoll_hunter", "role": "scout", "lair_role": "patrol", "tier": "T1", "rank_id": "normal"},
			{"species": "gnoll_hunter", "role": "ambusher", "lair_role": "patrol", "tier": "T1", "rank_id": "normal"},
		],
	},
	"lizardfolk": {
		"faction_id": "lizardfolk",
		"template_faction_id": "lizardfolk_marsh_camp",
		"family_id": "lizardfolk",
		"behavior_mode": "wetland_reed_ambush",
		"nocturnal_mode": "diurnal_camp",
		"alarm_cue": "monster_alarm_horn",
		"default_roster": [
			{"species": "lizardfolk_stalker", "role": "ambusher", "lair_role": "sentry", "tier": "T1", "rank_id": "normal"},
			{"species": "lizardfolk_chief", "role": "chief", "lair_role": "hearth", "tier": "T2", "rank_id": "elite", "is_commander": true},
			{"species": "lizardfolk_skirmisher", "role": "scout", "lair_role": "patrol", "tier": "T2", "rank_id": "normal"},
			{"species": "lizardfolk_shaman", "role": "shaman", "lair_role": "hearth", "tier": "T2", "rank_id": "normal"},
		],
	},
	"undead": {
		"faction_id": "undead",
		"template_faction_id": "undead_crypt_barrow",
		"family_id": "skeleton",
		"behavior_mode": "nocturnal_crypt_surge",
		"nocturnal_mode": "nocturnal_crypt",
		"alarm_cue": "monster_alarm_horn",
		"default_roster": [
			{"species": "skeleton_sentry", "role": "sentry", "lair_role": "sentry", "tier": "T1", "rank_id": "normal"},
			{"species": "skeleton_crypt_lord", "role": "chief", "lair_role": "hearth", "tier": "T3", "rank_id": "elite", "is_commander": true},
			{"species": "zombie_shambler", "role": "grunt", "lair_role": "patrol", "tier": "T1", "rank_id": "normal"},
			{"species": "crypt_ghoul", "role": "scout", "lair_role": "patrol", "tier": "T2", "rank_id": "normal"},
		],
	},
	"giant_spiders_insects": {
		"faction_id": "giant_spiders_insects",
		"template_faction_id": "spider_webbed_hollow",
		"family_id": "spider",
		"behavior_mode": "web_tether_ambush",
		"nocturnal_mode": "nocturnal_hollow",
		"alarm_cue": "spider_threat_rear",
		"default_roster": [
			{"species": "venomsilk_spider", "role": "ambusher", "lair_role": "sentry", "tier": "T1", "rank_id": "normal"},
			{"species": "brood_widow", "role": "den_mother", "lair_role": "hearth", "tier": "T2", "rank_id": "elite", "is_commander": true},
			{"species": "giant_mantis_stalker", "role": "scout", "lair_role": "patrol", "tier": "T2", "rank_id": "normal"},
			{"species": "giant_beetle_brute", "role": "grunt", "lair_role": "patrol", "tier": "T2", "rank_id": "normal"},
		],
	},
	"trolls_ogres": {
		"faction_id": "trolls_ogres",
		"template_faction_id": "ancient_ruin_outpost",
		"family_id": "troll",
		"behavior_mode": "war_drum_charge",
		"nocturnal_mode": "diurnal_camp",
		"alarm_cue": "chest_beat_roar",
		"default_roster": [
			{"species": "crag_troll", "role": "sentry", "lair_role": "sentry", "tier": "T2", "rank_id": "normal"},
			{"species": "slag_troll_chief", "role": "chief", "lair_role": "hearth", "tier": "T3", "rank_id": "elite", "is_commander": true},
			{"species": "ogre_brute", "role": "grunt", "lair_role": "patrol", "tier": "T2", "rank_id": "normal"},
		],
	},
	"bandits_cultists": {
		"faction_id": "bandits_cultists",
		"template_faction_id": "bandit_hideout",
		"family_id": "bandit",
		"behavior_mode": "disciplined_camp_ambush",
		"nocturnal_mode": "diurnal_camp",
		"alarm_cue": "monster_alarm_horn",
		"default_roster": [
			{"species": "bandit_lookout", "role": "lookout", "lair_role": "sentry", "tier": "T1", "rank_id": "normal"},
			{"species": "bandit_captain", "role": "chief", "lair_role": "hearth", "tier": "T3", "rank_id": "elite", "is_commander": true},
			{"species": "bandit_ambusher", "role": "ambusher", "lair_role": "patrol", "tier": "T2", "rank_id": "normal"},
			{"species": "cultist_pyromancer", "role": "shaman", "lair_role": "hearth", "tier": "T2", "rank_id": "normal"},
		],
	},
}

const MAX_ACTIVE_WEB_ANCHORS: int = 24
const MAX_VFX_EVENT_QUEUE: int = 128
const GUILD_VFX_EVENTS: Array[String] = [
	"venom_sting",
	"venom_spit",
	"poison_spray",
	"silk_shoot",
	"web_weave",
	"spore_burst",
	"breath_channel",
]

const CLADE_FORBIDDEN_ACTIONS: Dictionary = {
	"apex": ["tantrum", "frustrated_stomp", "dance", "cackle_taunt", "stotting_flee", "flee_panic", "play_bow"],
	"construct": ["tantrum", "frustrated_stomp", "dance", "graze", "sniff", "stotting_flee", "flee_panic", "play_bow"],
	"herbivore": ["tantrum", "frustrated_stomp", "pack_howl", "wing_mantle", "cackle_taunt", "roar", "bipedal_stand_roar", "combat_lunge", "canid_lunge_bite", "bear_maul", "fire_huddle"],
	"ethereal": ["tantrum", "frustrated_stomp", "graze", "stotting_flee", "bipedal_stand_roar", "bear_maul", "cackle_taunt"],
}

const CLADE_PERSONALITY_PROFILES: Dictionary = {
	"herbivore": {"aggression": 0.12, "curiosity": 0.52, "sociability": 0.68, "intelligence": 0.35, "courage": 0.22, "fire_fearing": true, "aquatic": false},
	"avian": {"aggression": 0.18, "curiosity": 0.72, "sociability": 0.62, "intelligence": 0.56, "courage": 0.30, "fire_fearing": true, "aquatic": false},
	"ethereal": {"aggression": 0.25, "curiosity": 0.82, "sociability": 0.45, "intelligence": 0.78, "courage": 0.68, "fire_fearing": false, "aquatic": false},
	"pack_hostile": {"aggression": 0.76, "curiosity": 0.54, "sociability": 0.72, "intelligence": 0.52, "courage": 0.66, "fire_fearing": false, "aquatic": false},
	"apex": {"aggression": 0.88, "curiosity": 0.42, "sociability": 0.20, "intelligence": 0.64, "courage": 0.92, "fire_fearing": false, "aquatic": false},
	"construct": {"aggression": 0.62, "curiosity": 0.25, "sociability": 0.10, "intelligence": 0.48, "courage": 0.98, "fire_fearing": false, "aquatic": false},
}

## Authoritative 35-species monster AI doctrines live in Rust `seed_core::ecology_ai`
## and are queried through `SeedNpcAgentNode` (zero duplicated GDScript AI tables).

## Verified armory_v1.json weapon profiles for all 16 humanoid/semi-humanoid monster families
## across progression tiers T0..T3. Offhand IDs populate left-hand shields/dual blades.
const MONSTER_ROLE_WEAPON_PROFILES: Dictionary = {
	"goblin": {
		"T0": {"weapon_id": "mra_goblin_t1_jagged_shiv", "combat_set": "dagger_dual", "offhand_weapon_id": ""},
		"T1": {"weapon_id": "mra_goblin_t1_jagged_shiv", "combat_set": "dagger_dual", "offhand_weapon_id": ""},
		"T2": {"weapon_id": "mra_goblin_t2_rust_choppa", "combat_set": "1h_axe", "offhand_weapon_id": ""},
		"T3": {"weapon_id": "mra_goblin_t3_skull_shaman_staff", "combat_set": "magic_staff", "offhand_weapon_id": ""},
	},
	"kobold": {
		"T0": {"weapon_id": "mra_kobold_t1_mining_pick_spear", "combat_set": "polearm_spear", "offhand_weapon_id": ""},
		"T1": {"weapon_id": "mra_kobold_t1_mining_pick_spear", "combat_set": "polearm_spear", "offhand_weapon_id": ""},
		"T2": {"weapon_id": "mra_kobold_t2_candle_fuse_crossbow", "combat_set": "bow_ranged", "offhand_weapon_id": ""},
		"T3": {"weapon_id": "mra_kobold_t3_geode_sapper_maul", "combat_set": "2h_hammer", "offhand_weapon_id": ""},
	},
	"orc": {
		"T0": {"weapon_id": "mra_orc_t1_notched_cleaver", "combat_set": "1h_sword", "offhand_weapon_id": ""},
		"T1": {"weapon_id": "mra_orc_t1_notched_cleaver", "combat_set": "1h_sword", "offhand_weapon_id": ""},
		"T2": {"weapon_id": "mra_orc_t2_ironjaw_battleaxe", "combat_set": "1h_axe", "offhand_weapon_id": ""},
		"T3": {"weapon_id": "mra_orc_t3_redfang_warchief_greataxe", "combat_set": "2h_greatsword", "offhand_weapon_id": ""},
	},
	"boarfolk": {
		"T0": {"weapon_id": "mra_boarfolk_t1_tusk_club", "combat_set": "1h_axe", "offhand_weapon_id": ""},
		"T1": {"weapon_id": "mra_boarfolk_t1_tusk_club", "combat_set": "1h_axe", "offhand_weapon_id": ""},
		"T2": {"weapon_id": "c6_mhg_wep_obsidian_boar_warhammer", "combat_set": "2h_hammer", "offhand_weapon_id": ""},
		"T3": {"weapon_id": "mra_boarfolk_t3_ironbound_boar_spear", "combat_set": "polearm_spear", "offhand_weapon_id": ""},
	},
	"skeleton": {
		"T0": {"weapon_id": "mra_skeleton_t1_corroded_gladius", "combat_set": "1h_sword", "offhand_weapon_id": ""},
		"T1": {"weapon_id": "mra_skeleton_t1_corroded_gladius", "combat_set": "1h_sword", "offhand_weapon_id": ""},
		"T2": {"weapon_id": "mra_skeleton_t2_bellbronze_halberd", "combat_set": "polearm_spear", "offhand_weapon_id": ""},
		"T3": {"weapon_id": "mra_skeleton_t3_crypt_warden_greatsword", "combat_set": "2h_greatsword", "offhand_weapon_id": ""},
	},
	"lizardfolk": {
		"T0": {"weapon_id": "mra_lizardfolk_t1_reed_bone_harpoon", "combat_set": "polearm_spear", "offhand_weapon_id": ""},
		"T1": {"weapon_id": "mra_lizardfolk_t1_reed_bone_harpoon", "combat_set": "polearm_spear", "offhand_weapon_id": ""},
		"T2": {"weapon_id": "mra_lizardfolk_t2_obsidian_macuahuitl", "combat_set": "1h_sword", "offhand_weapon_id": ""},
		"T3": {"weapon_id": "c11_mhg_crestlizard_venom_katana", "combat_set": "2h_greatsword", "offhand_weapon_id": "c11_mhg_coralspine_turtle_towershield"},
	},
	"bandit": {
		"T0": {"weapon_id": "mra_pirate_t1_boarding_cutlass", "combat_set": "1h_sword", "offhand_weapon_id": ""},
		"T1": {"weapon_id": "mra_pirate_t1_boarding_cutlass", "combat_set": "sword_shield", "offhand_weapon_id": "mra_pirate_t2_barnacle_buckler"},
		"T2": {"weapon_id": "rga_blacksail_boarding_greataxe", "combat_set": "2h_greatsword", "offhand_weapon_id": ""},
		"T3": {"weapon_id": "c9_wpn_dawn_giltridge_longsword", "combat_set": "sword_shield", "offhand_weapon_id": "c9_wpn_redanvil_riveted_pavise"},
	},
	"ogre": {
		"T0": {"weapon_id": "c3_pi_wep_obsidian_tooth_shark_paddle_club", "combat_set": "2h_hammer", "offhand_weapon_id": ""},
		"T1": {"weapon_id": "c6_mhg_wep_cragback_warhammer", "combat_set": "2h_hammer", "offhand_weapon_id": ""},
		"T2": {"weapon_id": "mra_ogre_t2_ironbanded_tree_maul", "combat_set": "2h_hammer", "offhand_weapon_id": ""},
		"T3": {"weapon_id": "c9_wpn_cragbone_siege_greatmaul", "combat_set": "2h_hammer", "offhand_weapon_id": ""},
	},
	"troll": {
		"T0": {"weapon_id": "c6_mhg_wep_snow_ape_bone_hammer", "combat_set": "2h_hammer", "offhand_weapon_id": ""},
		"T1": {"weapon_id": "c11_mhg_mossbear_paw_greatmaul", "combat_set": "2h_hammer", "offhand_weapon_id": ""},
		"T2": {"weapon_id": "c11_mhg_frostshell_armadillo_shieldmaul", "combat_set": "2h_hammer", "offhand_weapon_id": ""},
		"T3": {"weapon_id": "mra_troll_t3_mammoth_rib_greatclub", "combat_set": "2h_hammer", "offhand_weapon_id": ""},
	},
	"goatman": {
		"T0": {"weapon_id": "c9_wpn_verdigris_cragcleave_axe", "combat_set": "1h_axe", "offhand_weapon_id": ""},
		"T1": {"weapon_id": "c3_it_wep_blackiron_bearded_halberd", "combat_set": "polearm_spear", "offhand_weapon_id": ""},
		"T2": {"weapon_id": "c6_mhg_wep_redhorn_aurochs_greatsword", "combat_set": "2h_greatsword", "offhand_weapon_id": ""},
		"T3": {"weapon_id": "c9_wpn_rediron_flamegrain_halberd", "combat_set": "polearm_spear", "offhand_weapon_id": ""},
	},
	"dragonkin": {
		"T0": {"weapon_id": "c9_wpn_redbronze_smelt_greatsword", "combat_set": "2h_greatsword", "offhand_weapon_id": ""},
		"T1": {"weapon_id": "c11_mhg_flamethroat_salamander_lance", "combat_set": "polearm_spear", "offhand_weapon_id": ""},
		"T2": {"weapon_id": "c6_mhg_wep_redscale_katana", "combat_set": "2h_greatsword", "offhand_weapon_id": ""},
		"T3": {"weapon_id": "c7_apex_gear_blacksteel_taildrake", "combat_set": "2h_greatsword", "offhand_weapon_id": ""},
	},
	"vampire": {
		"T0": {"weapon_id": "c9_wpn_verdant_hollow_rapierblade", "combat_set": "1h_sword", "offhand_weapon_id": ""},
		"T1": {"weapon_id": "c9_wpn_obsidian_rift_cleaver", "combat_set": "1h_sword", "offhand_weapon_id": ""},
		"T2": {"weapon_id": "c11_mhg_sickletail_scorpion_saber", "combat_set": "2h_greatsword", "offhand_weapon_id": ""},
		"T3": {"weapon_id": "c6_mhg_wep_gloomglow_medusa_staff", "combat_set": "magic_staff", "offhand_weapon_id": ""},
	},
	"antfolk": {
		"T0": {"weapon_id": "c9_wpn_silvermoon_birch_spear", "combat_set": "polearm_spear", "offhand_weapon_id": ""},
		"T1": {"weapon_id": "c6_mhg_wep_sand_scorpion_lance", "combat_set": "polearm_spear", "offhand_weapon_id": ""},
		"T2": {"weapon_id": "c6_mhg_wep_goldhorn_drill_lance", "combat_set": "polearm_spear", "offhand_weapon_id": ""},
		"T3": {"weapon_id": "c11_mhg_goldscale_python_spinesword", "combat_set": "2h_greatsword", "offhand_weapon_id": ""},
	},
	"drow": {
		"T0": {"weapon_id": "mra_drow_t2_venom_curved_sabre", "combat_set": "1h_sword", "offhand_weapon_id": ""},
		"T1": {"weapon_id": "mra_drow_t2_venom_curved_sabre", "combat_set": "1h_sword", "offhand_weapon_id": ""},
		"T2": {"weapon_id": "rga_underdark_drow_twin_daggers", "combat_set": "dagger_dual", "offhand_weapon_id": ""},
		"T3": {"weapon_id": "mra_drow_t3_spidersilk_hand_crossbow", "combat_set": "bow_ranged", "offhand_weapon_id": ""},
	},
	"cinder_cult": {
		"T0": {"weapon_id": "mra_cult_t2_cinder_ritual_dagger", "combat_set": "dagger_dual", "offhand_weapon_id": ""},
		"T1": {"weapon_id": "mra_cult_t2_cinder_ritual_dagger", "combat_set": "dagger_dual", "offhand_weapon_id": ""},
		"T2": {"weapon_id": "mra_cult_t3_cracked_crown_censer_staff", "combat_set": "magic_staff", "offhand_weapon_id": ""},
		"T3": {"weapon_id": "arc_wep_runestone_basalt_greatstaff", "combat_set": "magic_staff", "offhand_weapon_id": ""},
	},
	"gnoll": {
		"T0": {"weapon_id": "mra_boarfolk_t1_tusk_club", "combat_set": "1h_axe", "offhand_weapon_id": ""},
		"T1": {"weapon_id": "mra_orc_t1_notched_cleaver", "combat_set": "1h_sword", "offhand_weapon_id": ""},
		"T2": {"weapon_id": "mra_orc_t2_ironjaw_battleaxe", "combat_set": "1h_axe", "offhand_weapon_id": ""},
		"T3": {"weapon_id": "mra_boarfolk_t3_ironbound_boar_spear", "combat_set": "polearm_spear", "offhand_weapon_id": ""},
	},
	"blacksail_pirate": {
		"T0": {"weapon_id": "mra_pirate_t1_boarding_cutlass", "combat_set": "1h_sword", "offhand_weapon_id": ""},
		"T1": {"weapon_id": "mra_pirate_t1_boarding_cutlass", "combat_set": "sword_shield", "offhand_weapon_id": "mra_pirate_t2_barnacle_buckler"},
		"T2": {"weapon_id": "rga_blacksail_boarding_greataxe", "combat_set": "2h_greatsword", "offhand_weapon_id": ""},
		"T3": {"weapon_id": "rga_blacksail_boarding_greataxe", "combat_set": "2h_greatsword", "offhand_weapon_id": ""},
	},
}

const CAMP_ROLE_SPECIAL_WEAPONS: Dictionary = {
	"shaman": {
		"T0": {"weapon_id": "mra_goblin_t3_skull_shaman_staff", "combat_set": "magic_staff"},
		"T1": {"weapon_id": "rga_mistfen_willow_druid_staff", "combat_set": "magic_staff"},
		"T2": {"weapon_id": "mra_cult_t3_cracked_crown_censer_staff", "combat_set": "magic_staff"},
		"T3": {"weapon_id": "arc_wep_glacier_prism_staff", "combat_set": "magic_staff"},
	},
	"archer": {
		"T0": {"weapon_id": "c2_wep_emeraldbough_heartwood_longbow", "combat_set": "bow_ranged"},
		"T1": {"weapon_id": "mra_kobold_t2_candle_fuse_crossbow", "combat_set": "bow_ranged"},
		"T2": {"weapon_id": "mra_drow_t3_spidersilk_hand_crossbow", "combat_set": "bow_ranged"},
		"T3": {"weapon_id": "rga_steppe_khan_compound_bow", "combat_set": "bow_ranged"},
	},
}

## Verified armory_v1.json T4 legendary boss-forged weapons keyed by boss archetype ID.
const LEGENDARY_BOSS_WEAPONS: Dictionary = {
	"cinder_magma_behemoth_crab": {
		"weapon_id": "lgd_wep_magmacore_crusher_warhammer",
		"combat_set": "2h_hammer",
		"boss_source_id": "cfam_cinder_magma_behemoth_crab",
		"tier": "T4_legendary",
	},
	"mire_lantern_bog_stalker": {
		"weapon_id": "lgd_wep_bog_lantern_halberd",
		"combat_set": "polearm_spear",
		"boss_source_id": "cfam_mire_lantern_bog_stalker",
		"tier": "T4_legendary",
	},
	"sandstone_dune_scorpion_king": {
		"weapon_id": "lgd_wep_dune_scorpion_glaive",
		"combat_set": "polearm_spear",
		"boss_source_id": "cfam_sandstone_dune_scorpion_king",
		"tier": "T4_legendary",
	},
	"frostspine_glacier_yeti_alpha": {
		"weapon_id": "lgd_wep_frostspine_glacier_greatsword",
		"combat_set": "2h_greatsword",
		"boss_source_id": "cfam_frostspine_glacier_yeti_alpha",
		"tier": "T4_legendary",
	},
	"cinder_abyss_sovereign": {
		"weapon_id": "lgd_wep_cinder_crown_claymore",
		"combat_set": "2h_greatsword",
		"boss_source_id": "boss_cinder_abyss_cracked_throne",
		"tier": "T4_legendary",
	},
	"drow_matron_weaver": {
		"weapon_id": "lgd_wep_drow_matron_web_longbow",
		"combat_set": "bow_ranged",
		"boss_source_id": "cfam_drow_matron_weaver",
		"tier": "T4_legendary",
	},
}

## Verified armory_v1.json Wave 11A-2 regional ranged specialist loadouts.
const REGIONAL_RANGED_LOADOUTS: Dictionary = {
	"silverwoods_warden_archer": {
		"weapon_id": "rng_silverwoods_starbough_longbow",
		"combat_set": "bow_ranged",
		"offhand_weapon_id": "",
		"faction": "concord_emerald_bough",
		"region": "silverwoods",
		"tier": "T3",
	},
	"copperanvil_arbalestier": {
		"weapon_id": "rng_copperanvil_geared_heavy_arbalest",
		"combat_set": "bow_ranged",
		"offhand_weapon_id": "",
		"faction": "commonwealth_copperanvil",
		"region": "copperanvil",
		"tier": "T3",
	},
	"steppe_horse_archer": {
		"weapon_id": "rng_steppe_composite_horse_bow",
		"combat_set": "bow_ranged",
		"offhand_weapon_id": "",
		"faction": "neutral_steppe_nomad_khanate",
		"region": "steppe",
		"tier": "T2",
	},
	"blacksail_corsair_gunner": {
		"weapon_id": "rng_blacksail_flintlock_boarding_blunderbuss",
		"combat_set": "bow_ranged",
		"offhand_weapon_id": "",
		"faction": "black_sail_brotherhood",
		"region": "blacksail",
		"tier": "T2",
	},
	"drow_crossbow_raider": {
		"weapon_id": "rng_drow_hand_spider_crossbow",
		"combat_set": "bow_ranged",
		"offhand_weapon_id": "shd_drow_chitin_crescent_targe",
		"faction": "underdark_drow_enclave",
		"region": "underdark",
		"tier": "T3",
	},
	"ironthorn_frost_skirmisher": {
		"weapon_id": "rng_ironthorn_barbed_frost_javelin",
		"combat_set": "polearm_spear",
		"offhand_weapon_id": "",
		"faction": "marches_ironthorn",
		"region": "ironthorn",
		"tier": "T2",
	},
}

## Verified armory_v1.json Wave 12 regional champion and elite faction loadouts.
const REGIONAL_CHAMPION_LOADOUTS: Dictionary = {
	"morningstar_dawn_paladin": {
		"weapon_id": "hvy_morningstar_dawnbreaker_claymore",
		"combat_set": "2h_greatsword",
		"secondary_weapon_id": "pol_morningstar_sunblade_halberd",
		"sidearm_weapon_id": "bld_morningstar_gilded_parrying_dagger",
		"offhand_weapon_id": "",
		"faction": "kingdom_morningstar",
		"region": "morningstar",
		"tier": "T3",
	},
	"copperanvil_ironbreaker": {
		"weapon_id": "hvy_copperanvil_furnace_greatmaul",
		"combat_set": "2h_hammer",
		"secondary_weapon_id": "pol_copperanvil_runic_forge_bardiche",
		"sidearm_weapon_id": "bld_copperanvil_runic_masterwork_dirk",
		"offhand_weapon_id": "",
		"faction": "commonwealth_copperanvil",
		"region": "copperanvil",
		"tier": "T3",
	},
	"silverwoods_emerald_warden": {
		"weapon_id": "pol_silverwoods_moonleaf_glaive",
		"combat_set": "polearm_spear",
		"secondary_weapon_id": "hvy_silverwoods_heartwood_warstaff_maul",
		"sidearm_weapon_id": "bld_silverwoods_twin_vine_leafblade",
		"offhand_weapon_id": "",
		"faction": "concord_emerald_bough",
		"region": "silverwoods",
		"tier": "T3",
	},
	"blacksail_boarding_captain": {
		"weapon_id": "bld_blacksail_basket_boarding_cutlass",
		"combat_set": "1h_sword",
		"secondary_weapon_id": "pol_blacksail_boarding_harpoon_pike",
		"offhand_weapon_id": "shd_blacksail_studded_buckler_and_hook",
		"faction": "black_sail_brotherhood",
		"region": "blacksail",
		"tier": "T2",
	},
	"ironthorn_frost_halberdier": {
		"weapon_id": "pol_ironthorn_glacial_partisan_spear",
		"combat_set": "polearm_spear",
		"secondary_weapon_id": "hvy_ironthorn_glacier_cleaver_greataxe",
		"offhand_weapon_id": "",
		"faction": "marches_ironthorn",
		"region": "ironthorn",
		"tier": "T3",
	},
	"drow_assassin_matron": {
		"weapon_id": "bld_drow_serpentine_venom_kris",
		"combat_set": "dagger_dual",
		"secondary_weapon_id": "pol_drow_obsidian_trident_scourge",
		"offhand_weapon_id": "",
		"faction": "underdark_drow_enclave",
		"region": "underdark",
		"tier": "T3",
	},
	"cinder_abyss_executioner": {
		"weapon_id": "hvy_cinder_obsidian_executioner_blade",
		"combat_set": "2h_greatsword",
		"secondary_weapon_id": "",
		"offhand_weapon_id": "",
		"faction": "cinder_abyss_cult",
		"region": "cinder_abyss",
		"tier": "T3",
	},
	"steppe_khanate_lancer": {
		"weapon_id": "hvy_steppe_nomad_curved_nodachi_saber",
		"combat_set": "2h_greatsword",
		"secondary_weapon_id": "bld_desert_curved_sun_scimitar",
		"offhand_weapon_id": "",
		"faction": "neutral_steppe_nomad_khanate",
		"region": "steppe",
		"tier": "T3",
	},
}

## Verified armory_v1.json Wave 13D-1 regional NPC, scholar, cultist, and delver off-hand relic loadouts.
const REGIONAL_OFFHAND_RELIC_LOADOUTS: Dictionary = {
	"morningstar_gatewatch_scout": {
		"weapon_id": "c9_wpn_dawn_giltridge_longsword",
		"combat_set": "1h_sword",
		"offhand_weapon_id": "off_morningstar_dawn_storm_lantern",
		"faction": "kingdom_morningstar",
		"region": "morningstar",
		"tier": "T2",
	},
	"sunken_bell_quarantine_friar": {
		"weapon_id": "rga_mistfen_abbey_bell_flail",
		"combat_set": "1h_axe",
		"offhand_weapon_id": "off_sunken_bell_plague_censer",
		"faction": "sunken_bell_order",
		"region": "mistfen_sunken_bell",
		"tier": "T3",
	},
	"silver_spire_astromancer": {
		"weapon_id": "arc_wep_astral_orrery_scepter",
		"combat_set": "magic_wand",
		"offhand_weapon_id": "off_silver_spire_astral_armillary_orb",
		"faction": "silver_spire_academy",
		"region": "silver_spire",
		"tier": "T3",
	},
	"silverwoods_circle_druid": {
		"weapon_id": "bld_silverwoods_twin_vine_leafblade",
		"combat_set": "1h_sword",
		"offhand_weapon_id": "off_emeraldbough_spirit_bloom_totem",
		"faction": "concord_emerald_bough",
		"region": "silverwoods",
		"tier": "T3",
	},
	"copperanvil_tunnel_delver": {
		"weapon_id": "bld_copperanvil_runic_masterwork_dirk",
		"combat_set": "dagger_dual",
		"offhand_weapon_id": "off_copperanvil_deepdelve_miners_lamp",
		"faction": "commonwealth_copperanvil",
		"region": "copperanvil",
		"tier": "T2",
	},
	"drow_ritual_arcanist": {
		"weapon_id": "arc_wep_void_obsidian_wand",
		"combat_set": "magic_wand",
		"offhand_weapon_id": "off_drow_abyssal_soul_chalice",
		"faction": "underdark_drow_enclave",
		"region": "underdark",
		"tier": "T3",
	},
	"cinder_cult_ritualist": {
		"weapon_id": "mra_cult_t2_cinder_ritual_dagger",
		"combat_set": "dagger_dual",
		"offhand_weapon_id": "off_drow_abyssal_soul_chalice",
		"faction": "cinder_abyss_cult",
		"region": "cinder_abyss",
		"tier": "T2",
	},
}

## Verified armory_v1.json Wave 14C-2 regional exotic martial weapon and flail loadouts.
const REGIONAL_EXOTIC_MARTIAL_LOADOUTS: Dictionary = {
	"morningstar_crusader_paladin": {
		"weapon_id": "wpn_morningstar_sunburst_flail",
		"combat_set": "1h_axe",
		"offhand_weapon_id": "shd_morningstar_suncrest_heater_shield",
		"faction": "kingdom_morningstar",
		"region": "morningstar",
		"tier": "T3",
	},
	"copperanvil_ironbreaker_captain": {
		"weapon_id": "wpn_copperanvil_runed_war_pick",
		"combat_set": "2h_hammer",
		"offhand_weapon_id": "",
		"faction": "commonwealth_copperanvil",
		"region": "copperanvil",
		"tier": "T3",
	},
	"ironthorn_trench_vanguard": {
		"weapon_id": "wpn_ironthorn_spiked_morningstar",
		"combat_set": "1h_axe",
		"offhand_weapon_id": "rga_frostgate_glacier_tower_shield",
		"faction": "marches_ironthorn",
		"region": "ironthorn",
		"tier": "T3",
	},
	"emerald_bough_gale_dancer": {
		"weapon_id": "wpn_emerald_moonleaf_war_chakram",
		"combat_set": "1h_axe",
		"offhand_weapon_id": "",
		"faction": "concord_emerald_bough",
		"region": "silverwoods",
		"tier": "T3",
	},
	"sunspire_citadel_duelist": {
		"weapon_id": "wpn_sunspire_gilded_katar_blade",
		"combat_set": "dagger_dual",
		"offhand_weapon_id": "",
		"faction": "sunspire_sultanate",
		"region": "sunspire_desert",
		"tier": "T3",
	},
	"deepwell_rift_warden": {
		"weapon_id": "wpn_deepwell_amethyst_runeblade",
		"combat_set": "1h_sword",
		"offhand_weapon_id": "",
		"faction": "deepwell_underdark_cavern",
		"region": "deepwell_underdark",
		"tier": "T3",
	},
}

## Verified armory_v1.json Wave 15B-3 faction war-horn and rallying battle-standard commander loadouts.
const REGIONAL_BANNER_COMMANDER_LOADOUTS: Dictionary = {
	"morningstar_vanguard_herald": {
		"weapon_id": "std_morningstar_sunburst_warhorn",
		"combat_set": "",
		"offhand_weapon_id": "shd_morningstar_suncrest_heater_shield",
		"faction": "kingdom_morningstar",
		"region": "morningstar",
		"tier": "T3",
	},
	"ironthorn_march_horn_blower": {
		"weapon_id": "std_ironthorn_frost_ram_warhorn",
		"combat_set": "",
		"offhand_weapon_id": "rga_frostgate_glacier_tower_shield",
		"faction": "marches_ironthorn",
		"region": "ironthorn",
		"tier": "T3",
	},
	"copperanvil_shieldwall_trumpeter": {
		"weapon_id": "std_copperanvil_bronze_signal_trumpet",
		"combat_set": "",
		"offhand_weapon_id": "shd_copperanvil_riveted_tower_bulwark",
		"faction": "commonwealth_copperanvil",
		"region": "copperanvil",
		"tier": "T3",
	},
	"silverwoods_glade_standard_bearer": {
		"weapon_id": "std_silverwoods_living_antler_standard",
		"combat_set": "polearm_spear",
		"offhand_weapon_id": "",
		"faction": "concord_emerald_bough",
		"region": "silverwoods",
		"tier": "T3",
	},
	"sunspire_emirate_captain": {
		"weapon_id": "std_sunspire_crescent_horse_tail_tugh",
		"combat_set": "polearm_spear",
		"offhand_weapon_id": "",
		"faction": "sunspire_sultanate",
		"region": "sunspire_desert",
		"tier": "T3",
	},
	"greyharbor_flagship_ensign": {
		"weapon_id": "std_greyharbor_admiralty_ensign_pike",
		"combat_set": "polearm_spear",
		"offhand_weapon_id": "",
		"faction": "kingdom_greyharbor_south",
		"region": "greyharbor",
		"tier": "T3",
	},
}

## Verified armory_v1.json Wave 16C-3 cultural skirmisher throwing axes and parrying blades.
const REGIONAL_SKIRMISHER_LOADOUTS: Dictionary = {
	"ironthorn_frost_skirmisher": {
		"weapon_id": "skm_ironthorn_frost_francisca_axe",
		"combat_set": "1h_axe",
		"offhand_weapon_id": "",
		"faction": "marches_ironthorn",
		"region": "ironthorn",
		"tier": "T3",
	},
	"silverwoods_glade_shadow": {
		"weapon_id": "skm_silverwoods_leafguard_sai_blade",
		"combat_set": "dagger_dual",
		"offhand_weapon_id": "",
		"faction": "concord_emerald_bough",
		"region": "silverwoods",
		"tier": "T3",
	},
	"sunspire_dune_assassin": {
		"weapon_id": "skm_sunspire_curved_jambiya_dagger",
		"combat_set": "dagger_dual",
		"offhand_weapon_id": "",
		"faction": "sunspire_sultanate",
		"region": "sunspire_desert",
		"tier": "T3",
	},
	"copperanvil_tunnel_ranger": {
		"weapon_id": "skm_copperanvil_runed_miners_hatchet",
		"combat_set": "1h_axe",
		"offhand_weapon_id": "off_copperanvil_deepdelve_miners_lamp",
		"faction": "commonwealth_copperanvil",
		"region": "copperanvil",
		"tier": "T3",
	},
	"greyharbor_marine_corsair": {
		"weapon_id": "skm_greyharbor_boarding_parrying_dirk",
		"combat_set": "dagger_dual",
		"offhand_weapon_id": "c5_wt_shd_greyharbor_compass_brass_buckler",
		"faction": "kingdom_greyharbor_south",
		"region": "greyharbor",
		"tier": "T3",
	},
	"morningstar_court_duelist": {
		"weapon_id": "skm_morningstar_sunburst_main_gauche",
		"combat_set": "dagger_dual",
		"offhand_weapon_id": "",
		"faction": "kingdom_morningstar",
		"region": "morningstar",
		"tier": "T3",
	},
}

## Verified armory_v1.json Wave 16E-4 elemental spell-school grimoire and arcane focus loadouts.
const REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS: Dictionary = {
	"cinder_cult_pyromancer": {
		"weapon_id": "arc_wep_pyroclasm_ember_wand",
		"combat_set": "magic_wand",
		"offhand_weapon_id": "grm_cinder_pyromancy_ember_codex",
		"spell_school": "fire",
		"faction": "cinder_abyss_cult",
		"region": "cinder_abyss",
		"tier": "T3",
	},
	"frostpeak_rime_weaver": {
		"weapon_id": "arc_wep_glacier_prism_staff",
		"combat_set": "magic_staff",
		"offhand_weapon_id": "grm_frostpeak_cryomancy_rime_tome",
		"spell_school": "frost",
		"faction": "marches_ironthorn",
		"region": "frostpeak",
		"tier": "T3",
	},
	"copperanvil_storm_artificer": {
		"weapon_id": "arc_wep_tempest_copper_coil_staff",
		"combat_set": "magic_staff",
		"offhand_weapon_id": "grm_copperanvil_stormcall_coil_folio",
		"spell_school": "lightning",
		"faction": "commonwealth_copperanvil",
		"region": "copperanvil",
		"tier": "T3",
	},
	"silverwoods_archdruid": {
		"weapon_id": "arc_wep_emerald_briar_heart_staff",
		"combat_set": "magic_staff",
		"offhand_weapon_id": "grm_silverwoods_verdant_bloom_codex",
		"spell_school": "nature",
		"faction": "concord_emerald_bough",
		"region": "silverwoods",
		"tier": "T3",
	},
	"drow_eclipse_arcanist": {
		"weapon_id": "arc_wep_void_obsidian_wand",
		"combat_set": "magic_wand",
		"offhand_weapon_id": "grm_drow_umbral_eclipse_grimoire",
		"spell_school": "shadow",
		"faction": "underdark_drow_enclave",
		"region": "underdark",
		"tier": "T3",
	},
	"silver_spire_archmage": {
		"weapon_id": "arc_wep_astral_orrery_scepter",
		"combat_set": "magic_wand",
		"offhand_weapon_id": "grm_silver_spire_astral_starchart_folio",
		"spell_school": "arcane",
		"faction": "silver_spire_academy",
		"region": "silver_spire",
		"tier": "T3",
	},
}

## Verified armory_v1.json Wave 17D-4 cultural 1H longswords, sabers, and rapiers loadouts.
const REGIONAL_SWORD_LOADOUTS: Dictionary = {
	"morningstar_dawnbreaker_knight": {
		"weapon_id": "swd_morningstar_dawnbreaker_arming_sword",
		"combat_set": "1h_sword",
		"offhand_weapon_id": "shd_morningstar_suncrest_heater_shield",
		"faction": "kingdom_morningstar",
		"region": "morningstar",
		"tier": "T3",
	},
	"ironthorn_frostbite_warden": {
		"weapon_id": "swd_ironthorn_frostbite_broadsword",
		"combat_set": "1h_sword",
		"offhand_weapon_id": "rga_frostgate_glacier_tower_shield",
		"faction": "marches_ironthorn",
		"region": "ironthorn",
		"tier": "T3",
	},
	"copperanvil_gladius_legionnaire": {
		"weapon_id": "swd_copperanvil_runed_shortsword_gladius",
		"combat_set": "1h_sword",
		"offhand_weapon_id": "shd_copperanvil_riveted_tower_bulwark",
		"faction": "commonwealth_copperanvil",
		"region": "copperanvil",
		"tier": "T2",
	},
	"sunspire_crescent_cavalier": {
		"weapon_id": "swd_sunspire_crescent_shamshir_saber",
		"combat_set": "1h_sword",
		"offhand_weapon_id": "",
		"faction": "sunspire_sultanate",
		"region": "sunspire_desert",
		"tier": "T4",
	},
	"silverwoods_moonleaf_duelist": {
		"weapon_id": "swd_silverwoods_moonleaf_estoc_rapier",
		"combat_set": "1h_sword",
		"offhand_weapon_id": "",
		"faction": "concord_emerald_bough",
		"region": "silverwoods",
		"tier": "T4",
	},
	"greyharbor_admiral_captain": {
		"weapon_id": "swd_greyharbor_admiral_basket_cutlass",
		"combat_set": "1h_sword",
		"offhand_weapon_id": "c5_wt_shd_greyharbor_compass_brass_buckler",
		"faction": "kingdom_greyharbor_south",
		"region": "greyharbor",
		"tier": "T3",
	},
}

## Verified armory_v1.json Wave 17D-2 cultural 1H maces, warhammers, scepters, and war-clubs loadouts.
const REGIONAL_MACE_LOADOUTS: Dictionary = {
	"morningstar_sun_paladin": {
		"weapon_id": "mce_morningstar_sunburst_flanged_mace",
		"combat_set": "1h_axe",
		"offhand_weapon_id": "shd_morningstar_suncrest_heater_shield",
		"faction": "kingdom_morningstar",
		"region": "morningstar",
		"tier": "T3",
	},
	"ironthorn_glacier_warden": {
		"weapon_id": "mce_ironthorn_glacier_spiked_morningstar",
		"combat_set": "1h_axe",
		"offhand_weapon_id": "rga_frostgate_glacier_tower_shield",
		"faction": "marches_ironthorn",
		"region": "ironthorn",
		"tier": "T3",
	},
	"copperanvil_hearth_breaker": {
		"weapon_id": "mce_copperanvil_runed_forge_warhammer",
		"combat_set": "1h_axe",
		"offhand_weapon_id": "shd_copperanvil_riveted_tower_bulwark",
		"faction": "commonwealth_copperanvil",
		"region": "copperanvil",
		"tier": "T3",
	},
	"sunspire_solar_vizier": {
		"weapon_id": "mce_sunspire_solar_lotus_scepter",
		"combat_set": "1h_axe",
		"offhand_weapon_id": "",
		"faction": "sunspire_sultanate",
		"region": "sunspire_desert",
		"tier": "T4",
	},
	"silverwoods_thorn_druid": {
		"weapon_id": "mce_silverwoods_ironwood_druid_shillelagh",
		"combat_set": "1h_axe",
		"offhand_weapon_id": "off_emeraldbough_spirit_bloom_totem",
		"faction": "concord_emerald_bough",
		"region": "silverwoods",
		"tier": "T3",
	},
	"greyharbor_deck_bosun": {
		"weapon_id": "mce_greyharbor_boarding_belaying_maul",
		"combat_set": "1h_axe",
		"offhand_weapon_id": "c5_wt_shd_greyharbor_compass_brass_buckler",
		"faction": "kingdom_greyharbor_south",
		"region": "greyharbor",
		"tier": "T2",
	},
}

const CAMP_SPECIES_TO_CATALOG: Dictionary = {
	"goblin_scavenger": {"entry_id": "cfam_goblin_camp_scavenger", "family_id": "goblin", "archetype": "biped", "max_hp": 58.0, "name_zh": "营地拾荒哥布林"},
	"goblin_lookout": {"entry_id": "cfam_goblin_camp_scavenger", "family_id": "goblin", "archetype": "biped", "max_hp": 68.0, "name_zh": "哥布林瞭望哨"},
	"goblin_bomber": {"entry_id": "cfam_goblin_elite_hierarchy", "family_id": "goblin", "archetype": "biped", "max_hp": 96.0, "name_zh": "哥布林掷火手"},
	"goblin_scrap_chief": {"entry_id": "cfam_goblin_elite_hierarchy", "family_id": "goblin", "archetype": "biped", "max_hp": 148.0, "name_zh": "哥布林废铁酋长"},
	"kobold_scout": {"entry_id": "cfam_kobold_tunnel_scout", "family_id": "kobold", "archetype": "biped", "max_hp": 60.0, "name_zh": "狗头人坑道斥候"},
	"kobold_sapper": {"entry_id": "cfam_kobold_warren_hierarchy", "family_id": "kobold", "archetype": "biped", "max_hp": 92.0, "name_zh": "狗头人爆破手"},
	"kobold_shaman": {"entry_id": "cfam_kobold_warren_hierarchy", "family_id": "kobold", "archetype": "biped", "max_hp": 102.0, "name_zh": "狗头人萨满"},
	"kobold_overseer": {"entry_id": "cfam_kobold_warren_hierarchy", "family_id": "kobold", "archetype": "biped", "max_hp": 156.0, "name_zh": "狗头人督军"},
	"orc_raider": {"entry_id": "cfam_orc_camp_raider", "family_id": "orc", "archetype": "biped", "max_hp": 108.0, "name_zh": "兽人劫掠者"},
	"orc_drummer": {"entry_id": "cfam_orc_warband_hierarchy", "family_id": "orc", "archetype": "biped", "max_hp": 135.0, "name_zh": "兽人战鼓手"},
	"orc_shaman": {"entry_id": "cfam_orc_warband_hierarchy", "family_id": "orc", "archetype": "biped", "max_hp": 128.0, "name_zh": "兽人萨满"},
	"orc_warchief": {"entry_id": "cfam_orc_warband_hierarchy", "family_id": "orc", "archetype": "biped", "max_hp": 210.0, "name_zh": "兽人战团酋长"},
	"bandit_ambusher": {"entry_id": "cfam_bandit_base", "family_id": "bandit", "archetype": "biped", "max_hp": 72.0, "name_zh": "伏击劫匪"},
	"bandit_lookout": {"entry_id": "cfam_bandit_base", "family_id": "bandit", "archetype": "biped", "max_hp": 78.0, "name_zh": "劫匪瞭望哨"},
	"bandit_sapper": {"entry_id": "cfam_bandit_elite", "family_id": "bandit", "archetype": "biped", "max_hp": 112.0, "name_zh": "劫匪破袭手"},
	"bandit_captain": {"entry_id": "cfam_bandit_elite", "family_id": "bandit", "archetype": "biped", "max_hp": 165.0, "name_zh": "劫匪头目"},
	"boarfolk_grunt": {"entry_id": "cfam_boarfolk_base", "family_id": "boarfolk", "archetype": "biped", "max_hp": 88.0, "name_zh": "野猪人战士"},
	"boarfolk_scout": {"entry_id": "cfam_boarfolk_base", "family_id": "boarfolk", "archetype": "biped", "max_hp": 94.0, "name_zh": "野猪人斥候"},
	"boarfolk_brute": {"entry_id": "cfam_boarfolk_elite", "family_id": "boarfolk", "archetype": "biped", "max_hp": 142.0, "name_zh": "野猪人重卫"},
	"boarfolk_shaman": {"entry_id": "cfam_boarfolk_elite", "family_id": "boarfolk", "archetype": "biped", "max_hp": 124.0, "name_zh": "野猪人祭司"},
	"boarfolk_chief": {"entry_id": "cfam_boarfolk_elite", "family_id": "boarfolk", "archetype": "biped", "max_hp": 188.0, "name_zh": "野猪人族长"},
	"lizardfolk_stalker": {"entry_id": "cfam_lizardfolk_marsh_stalker", "family_id": "lizardfolk", "archetype": "biped", "max_hp": 86.0, "name_zh": "蜥蜴人潜行者"},
	"lizardfolk_skirmisher": {"entry_id": "cfam_lizardfolk_marsh_stalker", "family_id": "lizardfolk", "archetype": "biped", "max_hp": 96.0, "name_zh": "蜥蜴人矛兵"},
	"lizardfolk_shaman": {"entry_id": "cfam_lizardfolk_marsh_hierarchy", "family_id": "lizardfolk", "archetype": "biped", "max_hp": 126.0, "name_zh": "蜥蜴人沼泽祭司"},
	"lizardfolk_chief": {"entry_id": "cfam_lizardfolk_marsh_hierarchy", "family_id": "lizardfolk", "archetype": "biped", "max_hp": 182.0, "name_zh": "蜥蜴人首领"},
	"zombie_shambler": {"entry_id": "cfam_zombie_crypt_shambler", "family_id": "skeleton", "archetype": "biped", "max_hp": 74.0, "name_zh": "地穴腐尸"},
	"skeleton_sentry": {"entry_id": "cfam_skeleton_crypt_warden", "family_id": "skeleton", "archetype": "biped", "max_hp": 84.0, "name_zh": "骸骨墓哨"},
	"skeleton_warden": {"entry_id": "cfam_skeleton_crypt_warden", "family_id": "skeleton", "archetype": "biped", "max_hp": 132.0, "name_zh": "骸骨守陵卫"},
	"skeleton_crypt_lord": {"entry_id": "cfam_skeleton_crypt_warden", "family_id": "skeleton", "archetype": "biped", "max_hp": 196.0, "name_zh": "沉墓骸骨领主"},
	"drow_sentry": {"entry_id": "cfam_vampire_base", "family_id": "vampire", "archetype": "biped", "max_hp": 96.0, "name_zh": "暗精灵哨兵"},
	"drow_scout": {"entry_id": "cfam_vampire_base", "family_id": "vampire", "archetype": "biped", "max_hp": 102.0, "name_zh": "暗精灵暗哨"},
	"drow_assassin": {"entry_id": "cfam_vampire_elite", "family_id": "vampire", "archetype": "biped", "max_hp": 144.0, "name_zh": "暗精灵刺客"},
	"drow_weaver": {"entry_id": "cfam_vampire_elite", "family_id": "vampire", "archetype": "biped", "max_hp": 138.0, "name_zh": "暗精灵蛛语师"},
	"drow_matron_captain": {"entry_id": "cfam_vampire_elite", "family_id": "vampire", "archetype": "biped", "max_hp": 212.0, "name_zh": "暗精灵守望队长"},
	"tundra_wolf": {"entry_id": "cfam_wolf_grey_pack", "family_id": "wolf", "archetype": "quadruped", "max_hp": 72.0, "name_zh": "冻原狼"},
	"grey_wolf": {"entry_id": "cfam_wolf_grey_pack", "family_id": "wolf", "archetype": "quadruped", "max_hp": 68.0, "name_zh": "荒野灰狼"},
	"frost_wolf_alpha": {"entry_id": "cfam_wolf_grey_pack", "family_id": "wolf", "archetype": "quadruped", "max_hp": 145.0, "name_zh": "霜骨狼王"},
	"venomsilk_spider": {"entry_id": "cfam_spider_cave_weaver", "family_id": "spider", "archetype": "crustacean_arachnid", "max_hp": 74.0, "name_zh": "毒丝洞蛛"},
	"biolume_spider": {"entry_id": "cfam_spider_cave_weaver", "family_id": "spider", "archetype": "crustacean_arachnid", "max_hp": 96.0, "name_zh": "荧光织网蛛"},
	"brood_widow": {"entry_id": "cfam_spider_cave_weaver", "family_id": "spider", "archetype": "crustacean_arachnid", "max_hp": 158.0, "name_zh": "巢穴毒寡妇"},
	"crag_troll": {"entry_id": "cfam_troll_base", "family_id": "troll", "archetype": "biped", "max_hp": 152.0, "name_zh": "岩隙巨魔"},
	"ogre_brute": {"entry_id": "cfam_ogre_crag_brute", "family_id": "ogre", "archetype": "biped", "max_hp": 178.0, "name_zh": "岩坡食人魔"},
	"slag_troll_chief": {"entry_id": "cfam_troll_elite", "family_id": "troll", "archetype": "biped", "max_hp": 236.0, "name_zh": "熔渣巨魔酋长"},
	"gnoll_lookout": {"entry_id": "cfam_werewolf_base", "family_id": "gnoll", "archetype": "biped", "max_hp": 84.0, "name_zh": "豺狼人哨兵"},
	"gnoll_hunter": {"entry_id": "cfam_werewolf_base", "family_id": "gnoll", "archetype": "biped", "max_hp": 96.0, "name_zh": "豺狼人荒野猎手"},
	"gnoll_pack_alpha": {"entry_id": "cfam_werewolf_elite", "family_id": "gnoll", "archetype": "biped", "max_hp": 168.0, "name_zh": "豺狼人狼群头领"},
	"crypt_ghoul": {"entry_id": "cfam_ghoul_base", "family_id": "skeleton", "archetype": "biped", "max_hp": 92.0, "name_zh": "古墓食尸鬼"},
	"crypt_ghost": {"entry_id": "cfam_ghost_base", "family_id": "skeleton", "archetype": "floating_ethereal", "max_hp": 88.0, "name_zh": "古冢怨灵"},
	"giant_mantis_stalker": {"entry_id": "c11_mhb_mon_mistwood_mimic_mantis", "family_id": "mantis", "archetype": "crustacean_arachnid", "max_hp": 106.0, "name_zh": "雾林镰螳"},
	"giant_beetle_brute": {"entry_id": "c11_mhb_mon_crystalback_burrow_beetle", "family_id": "insect", "archetype": "crustacean_arachnid", "max_hp": 128.0, "name_zh": "晶背掘地巨甲虫"},
	"cultist_acolyte": {"entry_id": "cfam_bandit_base", "family_id": "cinder_cult", "archetype": "biped", "max_hp": 78.0, "name_zh": "余烬教徒"},
	"cultist_pyromancer": {"entry_id": "cfam_bandit_elite", "family_id": "cinder_cult", "archetype": "biped", "max_hp": 118.0, "name_zh": "余烬火祭司"},
}

const BIOME_DANGER_BASELINES: Dictionary = {
	"coastal_bay": 1,
	"coastal_saltmarsh_harbor": 1,
	"wildflower_meadow": 1,
	"dawncrest_alluvial_farmland": 1,
	"postroad_verge": 1,
	"river_and_coast_water": 1,
	"alluvial": 1,
	"whispering_forest": 2,
	"birch_sunlit_grove": 2,
	"ancient_dense_pinewood": 3,
	"marsh_fen": 2,
	"mistfen_willow_mire": 2,
	"mist_marsh": 2,
	"windward_meadows": 2,
	"eastmere_lowlands": 2,
	"silverwoods": 2,
	"eastmere_woods": 2,
	"highland_steppe": 3,
	"steppe_windgrass_plateau": 3,
	"highland_windswept_larch": 3,
	"wind_grassland": 3,
	"windscar_prairie": 3,
	"terracotta_canyon": 3,
	"amber_canyon_badlands": 3,
	"red_mesa": 3,
	"copper_uplands": 3,
	"basalt_gorge": 4,
	"cinder_charred_thicket": 4,
	"alpine_snowpeak": 4,
	"alpine_frost_ridge": 4,
	"snow_divide": 4,
	"white_horn_foothills": 4,
	"white_horn_range": 5,
	"deepwell": 5,
	"deepwell_subterranean": 5,
	"subterranean_delve": 4,
	"underdark_mycelium_cavern": 5,
	"deepwell_salt_karst_darkriver": 5,
}

static var _danger_tier_weights_loaded: bool = false
static var _danger_tier_weights_cache: Dictionary = {}
static var _ecology_spawn_pools_loaded: bool = false
static var _ecology_spawn_pools_doc: Dictionary = {}
static var _ecology_macro_pools_cache: Dictionary = {}
static var _hostile_mob_profiles_loaded: bool = false
static var _hostile_mob_profiles_cache: Dictionary = {}
static var _hostile_mob_ecology_index: Dictionary = {}


static func clear_static_cache() -> void:
	_danger_tier_weights_loaded = false
	_danger_tier_weights_cache.clear()
	_ecology_spawn_pools_loaded = false
	_ecology_spawn_pools_doc.clear()
	_ecology_macro_pools_cache.clear()
	_hostile_mob_profiles_loaded = false
	_hostile_mob_profiles_cache.clear()
	_hostile_mob_ecology_index.clear()


## All 13 continental biome belts from world_atlas_v1.json plus coastal Freeport bay.
const BIOME_BELT_SPECS: Array[Dictionary] = [
	{"id": "red_mesa", "name_zh": "赤岩台地", "biome_id": "terracotta_canyon", "center": Vector3(-3862.0, 108.0, -1465.0), "width_m": 1400.0},
	{"id": "wind_grassland", "name_zh": "苍风高原", "biome_id": "highland_steppe", "center": Vector3(-3797.0, 118.0, -2787.0), "width_m": 1530.0},
	{"id": "snow_divide", "name_zh": "霜脊雪线", "biome_id": "alpine_snowpeak", "center": Vector3(-198.0, 202.0, -4752.0), "width_m": 1590.0},
	{"id": "silverwoods", "name_zh": "银镜林海", "biome_id": "whispering_forest", "center": Vector3(3558.0, 48.0, -2242.0), "width_m": 1600.0},
	{"id": "mist_marsh", "name_zh": "迷雾草泽", "biome_id": "marsh_fen", "center": Vector3(1797.0, 14.0, -103.0), "width_m": 660.0},
	{"id": "alluvial", "name_zh": "晨辉平原", "biome_id": "wildflower_meadow", "center": Vector3(3387.0, 18.0, 630.0), "width_m": 1470.0},
	{"id": "windward_meadows", "name_zh": "迎风草甸", "biome_id": "wildflower_meadow", "center": Vector3(-1750.0, 34.0, -637.0), "width_m": 990.0},
	{"id": "copper_uplands", "name_zh": "铜泉丘陵", "biome_id": "terracotta_canyon", "center": Vector3(-6932.0, 138.0, -3246.0), "width_m": 2050.0},
	{"id": "windscar_prairie", "name_zh": "风痕草原", "biome_id": "highland_steppe", "center": Vector3(-7262.0, 132.0, -4505.0), "width_m": 2350.0},
	{"id": "white_horn_foothills", "name_zh": "白角山麓", "biome_id": "highland_steppe", "center": Vector3(-3396.0, 194.0, -8206.0), "width_m": 2060.0},
	{"id": "white_horn_range", "name_zh": "白角群峰", "biome_id": "alpine_snowpeak", "center": Vector3(-1396.0, 248.0, -8342.0), "width_m": 2250.0},
	{"id": "eastmere_woods", "name_zh": "东丘林地", "biome_id": "whispering_forest", "center": Vector3(7136.0, 108.0, -3152.0), "width_m": 2240.0},
	{"id": "eastmere_lowlands", "name_zh": "东丘草谷", "biome_id": "wildflower_meadow", "center": Vector3(7512.0, 62.0, -1548.0), "width_m": 1880.0},
]

## Authoritative 12 canonical sub-biome + postroad_verge + river_and_coast_water +
## subterranean_delve spawn pools are loaded from res://data/worldgen/ecology_spawn_pools.v1.json
## (SSOT mirrored from data/worldgen/ecology_spawn_pools.v1.json).

## Deprecated legacy single-garment lookup kept only for backwards metadata queries;
## live NPC spawning routes exclusively through NpcAppearancePresenter (WP-AC28)
## with zero hardcoded chancellor surcoat defaults on general citizens.
const ROLE_DEFAULT_WEARABLES: Dictionary = {
	"blacksmith": {"entry_id": "c3_ca_garment_runesmith_leather_apron_coat", "slot": "torso"},
	"mill_overseer": {"entry_id": "c2_ward_upper_copperanvil_riveted_forgecoat", "slot": "torso"},
	"harbor_merchant": {"entry_id": "c3_gh_garment_corsair_admiral_sea_coat", "slot": "torso"},
	"guild_master": {"entry_id": "c2_ward_upper_morningstar_brocade_doublet", "slot": "torso"},
	"town_guard": {"entry_id": "c2_ward_cloak_morningstar_heraldic_halfcape", "slot": "cape"},
}

const NPC_DIALOGUE_PROFILES: Dictionary = {
	"blacksmith": {
		"interact_kind": "blacksmith_npc",
		"hint": "按 E 与铁匠交谈 / 锻造",
		"quest": {
			"id": "quest_hydro_quench_sample",
			"title": "淬火油槽与水车试炼",
			"objective": "向磨坊石槽注水并向铁匠布伦汇报水压",
			"reward_gold": 60,
		},
		"lines": [
			"铜砧铁匠布伦: 炉火正旺! 提桶去水车槽接满清水, 倒进我身旁的淬火槽试试手感。",
			"铜砧铁匠布伦: 矿渣淬火讲究水温与流速, 磨坊水车转稳了, 锻锤才够力道。",
			"铜砧铁匠布伦: 若你在城外废墟遇到熔渣魔像, 用水魔法降温再重击最有效!",
		],
		"trade_offers": [
			{"item_id": "iron_ingot", "name_zh": "精炼铁锭", "price_gold": 12},
			{"item_id": "quench_oil_flask", "name_zh": "玄武岩淬火油", "price_gold": 18},
		],
		"craft_recipes": [
			{"recipe_id": "craft_copperanvil_hammer", "name_zh": "铜砧符文战锤强化", "cost_gold": 35},
			{"recipe_id": "craft_tempered_blade", "name_zh": "水淬长剑开刃", "cost_gold": 25},
		],
	},
	"mill_overseer": {
		"interact_kind": "npc",
		"hint": "按 E 询问水车磨坊运转",
		"quest": {
			"id": "quest_sluice_waterwheel_test",
			"title": "引水渠闸门与水轮转矩校验",
			"objective": "开启引水闸门并验证下峡谷水车稳定输出功率",
			"reward_gold": 50,
		},
		"lines": [
			"磨坊总监托马斯: 上城高位蓄水池沿西峡谷引水渠直泻而下, 推动这排九米大水轮。",
			"磨坊总监托马斯: 旁边放着一只空橡木水桶, 按 Q 接水、E 提桶、R 倾倒进干石槽试试吧!",
			"磨坊总监托马斯: 闸门合上时水轮会按真实阻尼停转, 绝不虚转一圈。",
		],
		"trade_offers": [
			{"item_id": "pi_item_wooden_bucket", "name_zh": "备用铁箍木桶", "price_gold": 8},
			{"item_id": "mill_flour_sack", "name_zh": "水磨小麦粉", "price_gold": 6},
		],
		"craft_recipes": [
			{"recipe_id": "craft_greased_gear", "name_zh": "水轮黄铜齿轮保养", "cost_gold": 15},
		],
	},
	"harbor_merchant": {
		"interact_kind": "shop_counter",
		"hint": "按 E 与海商交易",
		"quest": {
			"id": "quest_harbor_customs_manifest",
			"title": "港埠货栈关税清单",
			"objective": "从码头核验货单并送往市集掌柜台",
			"reward_gold": 45,
		},
		"lines": [
			"灰港海商塞琳: 刚过双拱海门的商船卸下了新一批香料、冻原毛皮与炼金器皿。",
			"灰港海商塞琳: 若手里有城外荒野魔物的战利品, 我按港埠公价高价收购!",
			"灰港海商塞琳: 顺着跨港三拱桥往上走, 就能直抵市集广场和工匠行会台地。",
		],
		"trade_offers": [
			{"item_id": "healing_tonic", "name_zh": "草药回复药剂", "price_gold": 15},
			{"item_id": "frost_vial", "name_zh": "寒霜炼金瓶", "price_gold": 22},
			{"item_id": "ember_oil", "name_zh": "余烬火油瓶", "price_gold": 22},
		],
		"craft_recipes": [],
	},
	"guild_master": {
		"interact_kind": "quest_giver",
		"hint": "按 E 接取行会悬赏委托",
		"quest": {
			"id": "quest_frontier_wilds_bounty",
			"title": "城外荒野清剿与生态调查",
			"objective": "经西城门前往荒野营地, 击退哥布林拾荒者与灰狼群",
			"reward_gold": 120,
		},
		"lines": [
			"行会大掌柜奥德里克: 欢迎来到中城工匠总行会! 城内六层台地皆由仪仗大阶梯贯通。",
			"行会大掌柜奥德里克: 最近西门外荒野聚起哥布林营地与狼群, 深处遗迹甚至现身了赤砂扇颈龙。",
			"行会大掌柜奥德里克: 带好水火冰元素卷轴, 触发冻结与蒸发反应能事半功倍。",
		],
		"trade_offers": [
			{"item_id": "guild_gate_pass", "name_zh": "内城夜禁通行符", "price_gold": 40},
		],
		"craft_recipes": [
			{"recipe_id": "craft_guild_sigil", "name_zh": "行会徽章印记", "cost_gold": 30},
		],
	},
	"town_guard": {
		"interact_kind": "npc",
		"hint": "按 E 询问城防与治安",
		"quest": {},
		"lines": [
			"城防卫兵: 港湾海门与内城瓮城运转正常, 请留意水渠边缘与高台护栏。",
			"城防卫兵: 出西城门便是草甸牧场与荒野营地, 夜间野兽瞳光会格外显眼, 多加小心。",
		],
		"trade_offers": [],
		"craft_recipes": [],
	},
}

var _npcs_root: Node3D = null
var _creatures_root: Node3D = null
var _runtime_node: Object = null
var _subsystem_hub: Node = null
var _world_seed: int = NpcAppearancePresenter.DEFAULT_WORLD_SEED
var _appearance_presenter: NpcAppearancePresenter = NpcAppearancePresenter.new()
var _world_interactables: Array = []
var hunt_support_height: Callable
var ground_height_sampler: Callable
var water_surface_sampler: Callable
var _lair_floor_sampler: Callable = Callable()
var _terrain_streamer_ref: Node = null
var _world_stream_ref: Node = null
var _last_sim_hour: float = 12.0
var _last_sim_weather: String = "clear"
var _active_quality_tier: String = "High"
var _cached_hydrator: SeedAssetHydrator = null

var _npcs: Array[Dictionary] = []
var _npc_index: Dictionary = {}
var _creatures: Array[Dictionary] = []
var _creature_index: Dictionary = {}
var _runtime_cmd_seq: int = 0
var _sim_clock: float = 0.0
var _dignity_blocks_total: int = 0
var _population: NpcPopulation = null
var _rust_npc_agent: Node = null # untyped SeedNpcAgentNode (zero static GDExt type)
var _rust_npc_agent_backend: String = "gdscript_fallback"
var _streamed_biome_creatures: Dictionary = {} # creature_id -> Dictionary{belt_id, biome_id, sub_biome_id, spawn_pos, cell_key}
var _web_anchors_root: Node3D = null
var _active_web_anchors: Array[Dictionary] = []
var _vfx_event_queue: Array[Dictionary] = []
var _guild_tick_seq: int = 0
var _guild_step_counts: Dictionary = {}
var _last_player_pos: Vector3 = Vector3.ZERO
var _has_last_player_pos: bool = false
var _scratch_species_ai_ctx: Dictionary = {}
var _scratch_species_payload: Dictionary = {}
var _scratch_planner_ctx: Dictionary = {}
var _scratch_guild_stimuli: Dictionary = {}
var _scratch_dead_eye_state: Dictionary = {
	"blink_closed": 1.0,
	"night_glow": 0.0,
	"pupil_dilation": 0.25,
	"iris_tint": Color(0.5, 0.5, 0.5, 1.0),
	"catchlight_gain": 0.0,
}
var _creature_cadence_stats: Dictionary = {
	"near_steps": 0,
	"mid_steps": 0,
	"mid_skipped": 0,
	"far_steps": 0,
	"far_skipped": 0,
	"scratch_ctx_reuses": 0,
}
var _pending_respawn_queue: Array[Dictionary] = []
var _cell_respawn_cooldowns: Dictionary = {}
var _camp_respawn_cooldowns: Dictionary = {}
var _respawn_stats: Dictionary = {
	"kills": 0,
	"corpses_decayed": 0,
	"respawns_completed": 0,
	"respawns_deferred_distance": 0,
	"respawns_deferred_cap": 0,
}
var _camp_runtime_meta: Dictionary = {}
var _camp_coord_accum_s: float = 0.0
var _scratch_camp_groups: Dictionary = {}
var _scratch_camp_payload: Dictionary = {}
var _scratch_camp_members: Array = []
var _scratch_lair_step_out: Dictionary = {
	"handled": true,
	"primitive": "idle",
	"velocity": Vector3.ZERO,
	"habit": "rest",
	"alertness": 0.25,
	"hostile_glow": false,
	"look_target": null,
	"is_flee_motion": false,
}
var _scratch_decayed_ids: Array[String] = []
var _scratch_prey_indices: PackedInt32Array = PackedInt32Array()
var _scratch_predator_indices: PackedInt32Array = PackedInt32Array()
var _scratch_insect_indices: PackedInt32Array = PackedInt32Array()
var _scratch_critter_indices: PackedInt32Array = PackedInt32Array()
var _scratch_carcass_positions: Array[Vector3] = []
var _scratch_herd_centers: Dictionary = {}
var _scratch_herd_counts: Dictionary = {}
var _scratch_herd_threat_pos: Dictionary = {}
var _scratch_herd_leader_pos: Dictionary = {}
var _scratch_herd_leader_vel: Dictionary = {}
var _scratch_guild_eligible: Array[Dictionary] = []
var _scratch_guild_actors_payload: Array = []
var _scratch_guild_actor_map: Dictionary = {}
var _scratch_guild_counts: Dictionary = {}
var _scratch_guild_role_cursor: Dictionary = {}
var _scratch_guild_stim_payload: Dictionary = {}
var _scratch_guild_driven_ids: Dictionary = {}
var _guild_planner_accum_s: float = 0.066
var _spatial_scratch_dirty: bool = false
var _web_snare_events: Array[Dictionary] = []
var _camp_coord_stats: Dictionary = {
	"evaluations": 0,
	"rust_calls": 0,
	"fallback_calls": 0,
	"orders_applied": 0,
	"camps_active": 0,
}
var _monster_predation_events: Array[Dictionary] = []
var _monster_ecology_stats: Dictionary = {
	"alarm_rallies": 0,
	"woken_from_sleep": 0,
	"undead_nocturnal_surges": 0,
	"war_drum_challenges": 0,
	"lizardfolk_ambush_bursts": 0,
	"spider_venom_lunges": 0,
	"wildlife_predation_triggers": 0,
	"commander_fall_routs": 0,
	"v7_human_rig_violations": 0,
}


func set_ground_height_sampler(sampler: Callable) -> void:
	ground_height_sampler = sampler


func set_water_surface_sampler(sampler: Callable) -> void:
	water_surface_sampler = sampler


func set_lair_floor_sampler(fn: Callable) -> void:
	if _lair_floor_sampler == fn:
		return
	_lair_floor_sampler = fn
	if _lair_floor_sampler.is_valid() and not _creatures.is_empty():
		reground_all_creatures(true)


func bind_terrain_sources(terrain_streamer: Node, world_stream: Node = null) -> void:
	if _terrain_streamer_ref == terrain_streamer and _world_stream_ref == world_stream:
		return
	_terrain_streamer_ref = terrain_streamer
	_world_stream_ref = world_stream
	if has_ground_sampler() and not _creatures.is_empty():
		reground_all_creatures(true)


func set_environment_context(hour: float, weather: String, quality_tier: String = "") -> void:
	if is_finite(hour):
		_last_sim_hour = fposmod(hour, 24.0)
	var clean_w: String = weather.strip_edges().to_lower()
	if not clean_w.is_empty():
		_last_sim_weather = clean_w
	var clean_q: String = quality_tier.strip_edges()
	if not clean_q.is_empty():
		_active_quality_tier = clean_q


func has_ground_sampler() -> bool:
	return (
		ground_height_sampler.is_valid()
		or (_terrain_streamer_ref != null and is_instance_valid(_terrain_streamer_ref))
		or (_world_stream_ref != null and is_instance_valid(_world_stream_ref))
	)


func sample_ground_y(x: float, z: float, fallback_y: float = 0.0, allow_raycast: bool = true) -> float:
	var safe_fb: float = fallback_y if is_finite(fallback_y) else 0.0
	if not is_finite(x) or not is_finite(z):
		return safe_fb
	var terrain_y: float = safe_fb
	var resolved: bool = false
	if ground_height_sampler.is_valid():
		var sampled_v: Variant = ground_height_sampler.call(x, z)
		if sampled_v is float or sampled_v is int:
			var sy: float = float(sampled_v)
			if is_finite(sy):
				terrain_y = sy
				resolved = true
	if not resolved and _terrain_streamer_ref != null and is_instance_valid(_terrain_streamer_ref):
		if _terrain_streamer_ref.has_method("sample_biome_and_height"):
			var sb_v: Variant = _terrain_streamer_ref.call("sample_biome_and_height", Vector3(x, safe_fb, z))
			if sb_v is Dictionary:
				var sb: Dictionary = sb_v as Dictionary
				var is_v5_relief: bool = bool(sb.get("relief_v5", false))
				if not is_v5_relief and bool(sb.get("in_capital_bounds", false)) and _world_stream_ref != null and is_instance_valid(_world_stream_ref) and _world_stream_ref.has_method("get_ground_height_at"):
					var cap_v: Variant = _world_stream_ref.call("get_ground_height_at", Vector2(x, z))
					if (cap_v is float or cap_v is int) and is_finite(float(cap_v)):
						terrain_y = float(cap_v)
						resolved = true
				if not resolved and bool(sb.get("ok", false)):
					var hy: float = float(sb.get("height_m", NAN))
					if is_finite(hy):
						terrain_y = hy
						resolved = true
	if not resolved and _world_stream_ref != null and is_instance_valid(_world_stream_ref) and _world_stream_ref.has_method("get_ground_height_at"):
		var ws_v: Variant = _world_stream_ref.call("get_ground_height_at", Vector2(x, z))
		if (ws_v is float or ws_v is int) and is_finite(float(ws_v)):
			terrain_y = float(ws_v)
			resolved = true
	if not resolved and allow_raycast and is_inside_tree():
		var w3d: World3D = get_world_3d()
		if w3d != null and w3d.direct_space_state != null:
			var query := PhysicsRayQueryParameters3D.create(
				Vector3(x, safe_fb + 48.0, z),
				Vector3(x, safe_fb - 96.0, z)
			)
			query.collide_with_areas = false
			query.collide_with_bodies = true
			var hit: Dictionary = w3d.direct_space_state.intersect_ray(query)
			if not hit.is_empty():
				var hp: Vector3 = hit.get("position", Vector3(x, safe_fb, z)) as Vector3
				if hp.is_finite():
					terrain_y = hp.y
					resolved = true
	if _lair_floor_sampler.is_valid():
		var lf_v: Variant = _lair_floor_sampler.call(x, z)
		if lf_v is Dictionary and bool((lf_v as Dictionary).get("found", false)):
			var lf_y: float = float((lf_v as Dictionary).get("y", terrain_y))
			if is_finite(lf_y):
				return maxf(terrain_y, lf_y) if resolved else lf_y
	return terrain_y


func _accumulate_visual_bounds_local(node: Node, parent_xform: Transform3D, state: Dictionary) -> void:
	if node == null or not is_instance_valid(node):
		return
	var nname: String = str(node.name)
	if nname.contains("Decal") or nname.contains("HpBar") or nname.contains("ShadowProxy") or nname.contains("AuraRing"):
		return
	var local_xform: Transform3D = parent_xform
	if node is Node3D:
		var n3: Node3D = node as Node3D
		if not n3.visible:
			return
		local_xform = parent_xform * n3.transform
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null:
			var local_box: AABB = mi.mesh.get_aabb()
			if local_box.size.length_squared() > 1e-7:
				var world_box: AABB = local_xform * local_box
				if not bool(state["has_any"]):
					state["aabb"] = world_box
					state["has_any"] = true
				else:
					state["aabb"] = (state["aabb"] as AABB).merge(world_box)
	for child: Node in node.get_children():
		_accumulate_visual_bounds_local(child, local_xform, state)


func _compute_creature_ground_offset_y(node: Node3D, hres: Dictionary) -> float:
	var scale_y: float = absf(node.scale.y) if (node != null and is_instance_valid(node)) else 1.0
	var min_y: float = NAN
	if node != null and is_instance_valid(node):
		var st: Dictionary = {"has_any": false, "aabb": AABB()}
		for child: Node in node.get_children():
			_accumulate_visual_bounds_local(child, Transform3D.IDENTITY, st)
		if bool(st["has_any"]):
			var vis_aabb: AABB = st["aabb"] as AABB
			if is_finite(vis_aabb.position.y):
				min_y = vis_aabb.position.y
	if not is_finite(min_y):
		var bounds_v: Variant = hres.get("bounds", null)
		if bounds_v is AABB and (bounds_v as AABB).size.length_squared() > 1e-7:
			min_y = (bounds_v as AABB).position.y
	if not is_finite(min_y):
		var meta_v: Variant = hres.get("meta", null)
		if meta_v is Dictionary:
			var b_v: Variant = (meta_v as Dictionary).get("bounds", null)
			if b_v is Dictionary:
				var mn_v: Variant = (b_v as Dictionary).get("min", null)
				if mn_v is Array and (mn_v as Array).size() >= 2:
					min_y = float((mn_v as Array)[1])
	if not is_finite(min_y) or min_y > -0.004:
		return 0.0
	return maxf(0.0, -min_y * scale_y)


func _creature_ground_offset_y(c: Dictionary, c_node: Node3D = null) -> float:
	var base_off: float = float(c.get("base_ground_offset_y", -1.0))
	if base_off >= 0.0:
		var sy: float = absf(c_node.scale.y) if (c_node != null and is_instance_valid(c_node)) else float(c.get("visual_scale", 1.0))
		return maxf(0.0, base_off * sy)
	return maxf(0.0, float(c.get("ground_offset_y", 0.0)))


func _reground_creature_record(c: Dictionary, update_home_y: bool = false) -> bool:
	if not bool(c.get("alive", true)):
		return false
	if str(c.get("id", "")) == "hunt_contract_target" or bool(c.get("preserve_exact_pos", false)):
		return false
	if not has_ground_sampler() and not _lair_floor_sampler.is_valid():
		return false
	var c_node: Node3D = c.get("node", null) as Node3D
	if c_node == null or not is_instance_valid(c_node):
		return false
	var cur_pos: Vector3 = c.get("world_pos", c_node.position) as Vector3
	var home_pos: Vector3 = c.get("home_pos", cur_pos) as Vector3
	var dom_g: String = resolve_creature_habitat_domain(c)
	var guild_id: String = str(c.get("ecology_guild", ""))
	var ground_off: float = _creature_ground_offset_y(c, c_node)
	var target_y: float = cur_pos.y
	if dom_g == "air":
		var gy_a: float = sample_ground_y(cur_pos.x, cur_pos.z, float(c.get("home_ground_y", home_pos.y)), true)
		if not _is_active_airborne_flight_state(c):
			target_y = gy_a + ground_off
		else:
			var alt_a: float = clampf(float(c.get("flight_altitude_m", get_ecology_tuning().get("default_flight_altitude_m", 4.2))), 1.2, 7.5)
			target_y = gy_a + alt_a
		if update_home_y and is_finite(gy_a):
			c["home_ground_y"] = gy_a
	elif dom_g == "water" or guild_id == "fish_school_flock":
		var bed_y: float = sample_ground_y(cur_pos.x, cur_pos.z, home_pos.y - 2.0, true)
		var surf_y: float = sample_water_surface_y(cur_pos.x, cur_pos.z, float(get_ecology_tuning().get("default_water_surface_y_m", 0.0)))
		var min_y: float = bed_y + 0.25
		var max_y: float = surf_y - 0.25
		target_y = clampf(cur_pos.y, min_y, max_y) if min_y <= max_y else max_y
	else:
		target_y = sample_ground_y(cur_pos.x, cur_pos.z, home_pos.y, true) + ground_off
	if not is_finite(target_y):
		return false
	var next_p := Vector3(cur_pos.x, target_y, cur_pos.z)
	c["world_pos"] = next_p
	if update_home_y:
		c["home_pos"] = Vector3(home_pos.x, target_y, home_pos.z)
	c["_reground_timer_s"] = 0.0
	c_node.position = next_p
	var anim: Variant = c.get("animator", null)
	if anim != null and is_instance_valid(anim):
		anim.set("_base_root_pos", next_p)
	return true


func reground_all_creatures(update_home_y: bool = true) -> int:
	var count: int = 0
	for c: Dictionary in _creatures:
		if _reground_creature_record(c, update_home_y):
			count += 1
	return count


func sample_water_surface_y(x: float, z: float, fallback_y: float = 0.0) -> float:
	var tuning: Dictionary = get_ecology_tuning()
	var safe_fb: float = fallback_y if is_finite(fallback_y) else float(tuning.get("default_water_surface_y_m", 0.0))
	if not is_finite(x) or not is_finite(z):
		return safe_fb
	if water_surface_sampler.is_valid():
		var sampled_v: Variant = water_surface_sampler.call(x, z)
		if (sampled_v is float or sampled_v is int) and is_finite(float(sampled_v)):
			return float(sampled_v)
	if _terrain_streamer_ref != null and is_instance_valid(_terrain_streamer_ref) and _terrain_streamer_ref.has_method("sample_biome_and_height"):
		var sb_v: Variant = _terrain_streamer_ref.call("sample_biome_and_height", Vector3(x, safe_fb, z))
		if sb_v is Dictionary and bool((sb_v as Dictionary).get("ok", false)):
			var wy: float = float((sb_v as Dictionary).get("water_surface_y_m", NAN))
			if is_finite(wy):
				return wy
	return safe_fb


func resolve_creature_habitat_domain(spec_or_rec: Dictionary) -> String:
	var explicit: String = str(spec_or_rec.get("habitat_domain", "")).strip_edges().to_lower()
	if explicit in ["land", "water", "air", "subterranean"]:
		return explicit
	var guild_s: String = str(spec_or_rec.get("ecology_guild", "")).strip_edges().to_lower()
	if guild_s == "fish_school_flock":
		return "water"
	var arch_s: String = str(spec_or_rec.get("archetype", "")).strip_edges().to_lower()
	if guild_s == "avian_flock_perch" or arch_s == "avian_winged" or arch_s == "floating_ethereal":
		return "air"
	return "land"


static func _is_flight_primitive_name(prim: String) -> bool:
	var p: String = prim.strip_edges().to_lower()
	return p in [
		"fly_flap",
		"fly_glide",
		"fly",
		"flock_dart",
		"takeoff",
		"takeoff_thrust",
		"land",
		"land_flare",
		"soar_hover_intimidate",
		"raptor_talon_dive",
		"bat_swoop_dive",
		"bank",
		"dive",
	]


static func _is_active_airborne_flight_state(c: Dictionary) -> bool:
	var arch_s: String = str(c.get("archetype", "")).strip_edges().to_lower()
	if arch_s == "floating_ethereal":
		return true
	var state_id: String = str(c.get("guild_state_id", "")).strip_edges().to_lower()
	var kin_prim: String = str(c.get("_kinematics_primitive", "")).strip_edges().to_lower()
	var prim: String = kin_prim if not kin_prim.is_empty() else str(c.get("active_primitive", c.get("initial_primitive", ""))).strip_edges().to_lower()
	if state_id in ["perch_peck", "seek_shelter_rain", "night_bed_down", "diurnal_roost_rest", "sleep_rest", "herd_rest", "idle", "roost", "grounded_forage"]:
		return false
	if prim in ["idle", "sleep", "sleep_rest", "deep_sleep", "nod_off", "peck", "perch_peck", "preen", "huddle", "walk", "run", "trot", "prowl", "hop", "graze", "drink", "ruminate", "sit", "lie_down", "crouch", "hang", "roost_fold", "groom_stretch", "sunbathe"]:
		return false
	if _is_flight_primitive_name(prim):
		return true
	if state_id in [
		"sky_flock_wheel",
		"swoop_to_perch",
		"startle_flush",
		"flock_regroup",
		"raptor_swoop_hunt",
		"raptor_swoop_strike",
		"nocturnal_flight_prowl",
		"seek_shelter_rain_move",
		"swarm_scatter",
		"swarm_regroup",
		"flower_hop",
		"forage_hover",
		"nest_venom_defense",
	]:
		return true
	var guild_s: String = str(c.get("ecology_guild", "")).strip_edges().to_lower()
	if guild_s == "insect_forage_swarm" and prim in ["forage", "venom_sting", "venom_spit", "poison_spray"]:
		return true
	return false


func resolve_habitat_position(pos: Vector3, spec_or_rec: Dictionary, is_spawn: bool = false) -> Vector3:
	var domain: String = resolve_creature_habitat_domain(spec_or_rec)
	var tuning: Dictionary = get_ecology_tuning()
	var allow_ray: bool = is_spawn or has_ground_sampler()
	var ground_y: float = sample_ground_y(pos.x, pos.z, pos.y, allow_ray)
	if domain == "air":
		var default_alt: float = float(tuning.get("default_flight_altitude_m", 4.2))
		var flight_alt: float = clampf(float(spec_or_rec.get("flight_altitude_m", default_alt)), 0.8, 7.5)
		if is_spawn:
			var explicit_init: String = str(spec_or_rec.get("initial_primitive", "")).strip_edges().to_lower()
			var arch_sp: String = str(spec_or_rec.get("archetype", "")).strip_edges().to_lower()
			if not explicit_init.is_empty() and arch_sp != "floating_ethereal" and not _is_flight_primitive_name(explicit_init):
				return Vector3(pos.x, ground_y, pos.z)
			return Vector3(pos.x, ground_y + flight_alt, pos.z)
		if not _is_active_airborne_flight_state(spec_or_rec):
			return Vector3(pos.x, ground_y, pos.z)
		return Vector3(pos.x, ground_y + flight_alt, pos.z)
	if domain == "water":
		var water_y: float = sample_water_surface_y(pos.x, pos.z, float(tuning.get("default_water_surface_y_m", 0.0)))
		var swim_depth: float = maxf(0.35, float(spec_or_rec.get("swim_depth_m", tuning.get("default_swim_depth_m", 1.2))))
		var desired_y: float = water_y - swim_depth
		var min_bed_y: float = ground_y + 0.25
		var max_surf_y: float = water_y - 0.25
		if min_bed_y <= max_surf_y:
			desired_y = clampf(desired_y, min_bed_y, max_surf_y)
		else:
			desired_y = max_surf_y
		return Vector3(pos.x, desired_y, pos.z)
	return Vector3(pos.x, ground_y, pos.z)


func get_pending_respawn_queue() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for item: Dictionary in _pending_respawn_queue:
		out.append(item.duplicate(true))
	return out


func get_respawn_stats() -> Dictionary:
	return _respawn_stats.duplicate(true)


func get_camp_coordination_stats() -> Dictionary:
	return _camp_coord_stats.duplicate(true)


func get_guild_step_counts() -> Dictionary:
	return _guild_step_counts.duplicate(true)


func reset_guild_step_counts() -> void:
	_guild_step_counts.clear()


func get_creature_cadence_stats() -> Dictionary:
	return _creature_cadence_stats.duplicate(true)


func reset_creature_cadence_stats() -> void:
	_creature_cadence_stats["near_steps"] = 0
	_creature_cadence_stats["mid_steps"] = 0
	_creature_cadence_stats["mid_skipped"] = 0
	_creature_cadence_stats["far_steps"] = 0
	_creature_cadence_stats["far_skipped"] = 0
	_creature_cadence_stats["scratch_ctx_reuses"] = 0


func _exit_tree() -> void:
	clear_actors()


func set_world_seed(world_seed: int) -> void:
	if world_seed > 0:
		_world_seed = world_seed
		if _appearance_presenter != null:
			_appearance_presenter.set_world_seed(_world_seed)


func get_world_seed() -> int:
	return _world_seed


func export_npc_outfits() -> Dictionary:
	return get_appearance_presenter().export_npc_outfits()


func restore_npc_outfits(data: Dictionary) -> bool:
	var presenter := get_appearance_presenter()
	var previous: Dictionary = presenter.export_npc_outfits().assignments
	if not presenter.restore_npc_outfits(data):
		return false
	if _npcs.is_empty():
		return true
	# F9 also runs in a populated scene. Leave unaffected rigs, interaction
	# targets, quest progress and simulation nodes in place.
	var specs: Array = []
	for npc: Dictionary in _npcs:
		specs.append(npc._spawn_spec)
	var identities := presenter.resolve_settlement_identities(specs, _world_seed)
	var assignments: Dictionary = presenter.export_npc_outfits().assignments
	var ok := true
	for npc: Dictionary in _npcs:
		if previous.get(npc.id) == assignments.get(npc.id):
			# The character adapter can have already rebound the same outfit
			# to a fresh rig, invalidating cached cloth and shadow references.
			if is_instance_valid(npc.avatar_rig) and npc.get("_cached_rig_id") != npc.avatar_rig.get_instance_id():
				refresh_npc_visual_caches(npc.id)
			continue
		var identity: Dictionary = identities[npc.id]
		var node: Node3D = npc.node
		OutfitLOD.invalidate(npc)
		var recolored: Dictionary = previous.get(npc.id, {}).duplicate()
		recolored["dye_palette_id"] = identity.dye_palette_id
		if recolored == assignments[npc.id] and presenter.restore_npc_dye(npc.id, identity):
			npc.appearance_identity = identity
			npc.visual_signature = node.get_meta("visual_signature", identity.visual_signature)
			continue
		if npc.entry_id != identity.race_id or npc.appearance_identity.candidate_index != identity.candidate_index:
			var replacement := _spawn_npc(npc._hydrator, npc._spawn_spec, {}, identity, true)
			if replacement.is_empty():
				ok = false
				continue
			replacement.node.transform = node.transform
			replacement.dialogue_step = npc.dialogue_step
			replacement.quest_offered = npc.quest_offered
			node.free()
			npc.merge(replacement, true)
			continue
		var projection := presenter.project_npc_actor(npc.id, node, identity, {"restore_projection": true})
		npc.appearance_identity = identity
		npc.avatar_rig = projection.get("avatar_rig")
		npc.wearable_fitter = projection.get("wearable_fitter")
		npc.character_assembler = projection.get("assembler")
		npc.wearable_count = projection.get("mounted_count", 0)
		npc.outfitted = npc.wearable_count > 0
		npc.visual_signature = projection.get("visual_signature", "")
		npc.has_chancellor_surcoat = projection.get("has_chancellor_surcoat", false)
		if not projection.get("mount_errors", []).is_empty():
			ok = false
		_refresh_actor_render_caches(npc)
	return ok


## M3-05 crowd: a seeded resident population tiered across 3 simulation and
## 4 presentation levels. Hand-placed actors above stay authoritative.
func spawn_npc_population(count: int = 1000, options: Dictionary = {}) -> Dictionary:
	if options.has("world_seed"):
		set_world_seed(int(options["world_seed"]))
	clear_npc_population()
	_population = NpcPopulation.new()
	_population.name = "NpcPopulation"
	add_child(_population)
	if not _population.setup(_world_seed, count, options):
		clear_npc_population()
		return {"ok": false, "reason": "invalid_population_request"}
	return {"ok": true, "summary": _population.get_summary()}


func get_npc_population() -> NpcPopulation:
	return _population if _population != null and is_instance_valid(_population) else null


func set_npc_population_quality(level: String) -> bool:
	var population := get_npc_population()
	return population != null and population.set_quality(level)


func export_npc_population() -> Dictionary:
	var population := get_npc_population()
	return population.export_snapshot() if population != null else {}


func restore_npc_population(data: Dictionary) -> bool:
	if data.is_empty():
		clear_npc_population()
		return true
	if get_npc_population() == null:
		_population = NpcPopulation.new()
		_population.name = "NpcPopulation"
		add_child(_population)
	return _population.restore_snapshot(data)


func clear_npc_population() -> void:
	if _population != null and is_instance_valid(_population):
		_population.teardown()
		if _population.get_parent() == self:
			remove_child(_population)
		_population.free()
	_population = null


func bind_subsystem_hub(subsystem_hub: Node, sync_existing: bool = true) -> Dictionary:
	_subsystem_hub = subsystem_hub
	if _appearance_presenter == null:
		_appearance_presenter = NpcAppearancePresenter.new()
	_appearance_presenter.set_world_seed(_world_seed)
	return _appearance_presenter.bind_subsystem_hub(subsystem_hub, sync_existing)


func get_appearance_presenter() -> NpcAppearancePresenter:
	if _appearance_presenter == null:
		_appearance_presenter = NpcAppearancePresenter.new()
		_appearance_presenter.configure(_world_seed, _subsystem_hub)
	return _appearance_presenter


func get_npc_by_id(npc_id: String) -> Dictionary:
	var clean: String = npc_id.strip_edges()
	if clean.is_empty():
		return {}
	if _npc_index.has(clean):
		return _npc_index[clean] as Dictionary
	for npc: Dictionary in _npcs:
		if str(npc.get("id", "")) == clean:
			_npc_index[clean] = npc
			return npc
	return {}


func refresh_npc_visual_caches(npc_id: String) -> void:
	var npc := get_npc_by_id(npc_id)
	if not npc.is_empty():
		OutfitLOD.invalidate(npc)
		_refresh_actor_render_caches(npc)


func on_npc_equipment_event(
	npc_id: String,
	event_type: String,
	payload: Dictionary = {}
) -> Dictionary:
	var presenter: NpcAppearancePresenter = get_appearance_presenter()
	var res: Dictionary = presenter.on_npc_equipment_event(npc_id, event_type, payload)
	if bool(res.get("ok", false)) and _npc_index.has(npc_id):
		var npc_rec: Dictionary = _npc_index[npc_id] as Dictionary
		var summary: Dictionary = presenter.get_npc_loadout_summary(npc_id)
		var m_cnt: int = int(summary.get("mounted_count", 0))
		npc_rec["outfitted"] = m_cnt >= 1
		npc_rec["wearable_count"] = m_cnt
		npc_rec["visual_signature"] = str(summary.get("visual_signature", ""))
		npc_rec["appearance_identity"] = presenter.get_resolved_identity(npc_id)
		npc_rec["has_chancellor_surcoat"] = bool(summary.get("has_chancellor_surcoat", false))
		OutfitLOD.invalidate(npc_rec)
		_refresh_actor_render_caches(npc_rec)
	return res


func spawn_npc_crowd(
	hydrator: SeedAssetHydrator,
	crowd_specs: Array,
	options: Dictionary = {}
) -> Dictionary:
	if options.has("world_seed"):
		set_world_seed(int(options["world_seed"]))
	if options.has("subsystem_hub") and options["subsystem_hub"] is Node:
		bind_subsystem_hub(options["subsystem_hub"] as Node, false)
	if _npcs_root == null or not is_instance_valid(_npcs_root):
		_npcs_root = Node3D.new()
		_npcs_root.name = "LivingVoxelNpcs"
		add_child(_npcs_root)

	var effective_hydrator: SeedAssetHydrator = hydrator if hydrator != null else (_cached_hydrator if _cached_hydrator != null else SeedAssetHydrator.new())
	_cached_hydrator = effective_hydrator
	var presenter: NpcAppearancePresenter = get_appearance_presenter()
	presenter.configure(_world_seed, _subsystem_hub)

	var resolved_map: Dictionary = presenter.resolve_settlement_identities(crowd_specs, _world_seed)
	var hydrated_stats: Dictionary = {"catalog": 0, "m1_samples": 0, "spike": 0, "fallback": 0}
	var spawned: Array[Dictionary] = []

	for spec_raw: Variant in crowd_specs:
		if not (spec_raw is Dictionary):
			continue
		var spec: Dictionary = spec_raw as Dictionary
		var nid: String = str(spec.get("stable_npc_id", spec.get("id", ""))).strip_edges()
		var resolved_id: Dictionary = resolved_map.get(nid, {}) as Dictionary
		var npc_rec: Dictionary = _spawn_npc(effective_hydrator, spec, hydrated_stats, resolved_id)
		if not npc_rec.is_empty():
			_npcs.append(npc_rec)
			_npc_index[str(npc_rec.get("id", ""))] = npc_rec
			spawned.append(npc_rec)

	return {
		"ok": true,
		"spawned_count": spawned.size(),
		"npcs": spawned,
		"hydrated_stats": hydrated_stats,
		"diversity_report": presenter.get_crowd_diversity_report(),
	}


func clear_actors() -> void:
	clear_npc_population()
	clear_streamed_biome_creatures()
	clear_web_anchors()
	_vfx_event_queue.clear()
	_guild_tick_seq = 0
	_guild_step_counts.clear()
	_last_player_pos = Vector3.ZERO
	_has_last_player_pos = false
	_pending_respawn_queue.clear()
	_cell_respawn_cooldowns.clear()
	_camp_respawn_cooldowns.clear()
	_camp_runtime_meta.clear()
	_camp_coord_accum_s = 0.0
	_scratch_camp_groups.clear()
	_scratch_camp_payload.clear()
	_scratch_camp_members.clear()
	_scratch_guild_stimuli.clear()
	_scratch_prey_indices.clear()
	_scratch_predator_indices.clear()
	_scratch_insect_indices.clear()
	_scratch_critter_indices.clear()
	_scratch_carcass_positions.clear()
	_scratch_herd_centers.clear()
	_scratch_herd_counts.clear()
	_scratch_herd_threat_pos.clear()
	_scratch_herd_leader_pos.clear()
	_scratch_herd_leader_vel.clear()
	_scratch_guild_eligible.clear()
	_scratch_guild_actors_payload.clear()
	_scratch_guild_actor_map.clear()
	_scratch_guild_counts.clear()
	_scratch_guild_role_cursor.clear()
	_scratch_guild_stim_payload.clear()
	_scratch_guild_driven_ids.clear()
	_spatial_scratch_dirty = false
	_web_snare_events.clear()
	_monster_predation_events.clear()
	for mk: String in _monster_ecology_stats.keys():
		_monster_ecology_stats[mk] = 0
	_cached_hydrator = null
	if _rust_npc_agent != null and is_instance_valid(_rust_npc_agent):
		if _rust_npc_agent.get_parent() == self:
			remove_child(_rust_npc_agent)
		_rust_npc_agent.free()
	_rust_npc_agent = null
	_rust_npc_agent_backend = "gdscript_fallback"
	if _appearance_presenter != null:
		_appearance_presenter.teardown_all()
	for root_node: Node3D in [_npcs_root, _creatures_root]:
		if root_node != null and is_instance_valid(root_node):
			if root_node.get_parent() == self:
				remove_child(root_node)
			root_node.free()
	_npcs_root = null
	_creatures_root = null
	_npcs.clear()
	_npc_index.clear()
	_creatures.clear()
	_creature_index.clear()
	_world_interactables.clear()
	_runtime_node = null
	_dignity_blocks_total = 0


func get_npcs() -> Array[Dictionary]:
	return _npcs


func get_creatures() -> Array[Dictionary]:
	return _creatures


func get_live_creatures(include_defeated: bool = false) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for c: Dictionary in _creatures:
		var c_node: Variant = c.get("node", null)
		if not (c_node is Node3D) or not is_instance_valid(c_node):
			continue
		if include_defeated or bool(c.get("alive", true)):
			out.append(c)
	return out


func get_creature_by_id(creature_id: String) -> Dictionary:
	var cid: String = creature_id.strip_edges()
	if cid.is_empty():
		return {}
	if _creature_index.has(cid):
		return _creature_index[cid] as Dictionary
	for c: Dictionary in _creatures:
		if str(c.get("id", "")) == cid:
			_creature_index[cid] = c
			return c
	return {}


func register_creature_from_spec(
	hydrator: SeedAssetHydrator,
	spec: Dictionary
) -> Dictionary:
	var cid: String = str(spec.get("id", "")).strip_edges()
	if cid.is_empty():
		return {}
	if _creature_index.has(cid):
		return _creature_index[cid] as Dictionary
	if _creatures_root == null or not is_instance_valid(_creatures_root):
		_creatures_root = Node3D.new()
		_creatures_root.name = "OptionBEcologyCreatures"
		add_child(_creatures_root)
	var effective_hydrator: SeedAssetHydrator = hydrator if hydrator != null else (_cached_hydrator if _cached_hydrator != null else SeedAssetHydrator.new())
	_cached_hydrator = effective_hydrator
	var stats: Dictionary = {"catalog": 0, "m1_samples": 0, "spike": 0, "fallback": 0}
	var crec: Dictionary = _spawn_creature(effective_hydrator, spec, stats)
	if not crec.is_empty():
		_creatures.append(crec)
		_creature_index[cid] = crec
	return crec


## Only the contract owner's single reserved slot can be retired this way.
## Pending loot is owned separately by the trophy ledger.
func retire_hunt_target() -> void:
	const TARGET := "hunt_contract_target"
	var actor: Dictionary = _creature_index.get(TARGET, {})
	if actor.is_empty():
		return
	_creature_index.erase(TARGET)
	_creatures.erase(actor)
	var model := actor.get("node") as Node3D
	if is_instance_valid(model):
		model.free()


func classify_creature_clade(c: Dictionary) -> String:
	var explicit: String = str(c.get("clade", "")).strip_edges().to_lower()
	if not explicit.is_empty():
		return explicit
	var fam: String = str(c.get("family_id", "")).strip_edges().to_lower()
	var eid: String = str(c.get("entry_id", "")).strip_edges().to_lower()
	var sp: String = str(c.get("species_id", fam)).strip_edges().to_lower()
	var combined: String = "%s %s %s" % [fam, sp, eid]
	if combined.contains("golem") or combined.contains("construct") or combined.contains("automaton") or combined.contains("colossus") or combined.contains("gargoyle"):
		return "construct"
	if combined.contains("wind_sprite") or combined.contains("sprite") or combined.contains("elemental") or combined.contains("ghost") or combined.contains("medusa") or combined.contains("firefl"):
		return "ethereal"
	if combined.contains("frilldrake") or combined.contains("drake") or combined.contains("dragon") or combined.contains("wyvern") or combined.contains("bear") or combined.contains("mossback") or combined.contains("mammoth") or combined.contains("sabertooth") or combined.contains("tyrant") or combined.contains("behemoth") or combined.contains("chimera") or combined.contains("hydra") or combined.contains("wendigo") or combined.contains("griffin") or combined.contains("treant") or combined.contains("scorpking") or combined.contains("sandwyrm"):
		return "apex"
	if combined.contains("crow") or combined.contains("dove") or combined.contains("swallow") or combined.contains("sparrow") or combined.contains("seagull") or combined.contains("egret") or combined.contains("crane") or combined.contains("owl") or combined.contains("ptarmigan") or combined.contains("woodpecker") or combined.contains("songbird") or combined.contains("macaw") or combined.contains("falcon") or combined.contains("harpy") or combined.contains("hawk") or combined.contains("eagle") or combined.contains("vulture"):
		return "avian"
	if combined.contains("deer") or combined.contains("fawn") or combined.contains("elk") or combined.contains("hare") or combined.contains("rabbit") or combined.contains("goose") or combined.contains("sheep") or combined.contains("goat") or combined.contains("horse") or combined.contains("mustang") or combined.contains("camel") or combined.contains("cattle") or combined.contains("cow") or combined.contains("ox") or combined.contains("yak") or combined.contains("marmot") or combined.contains("hedgehog") or combined.contains("squirrel") or combined.contains("otter") or combined.contains("terrapin") or combined.contains("butterfl"):
		return "herbivore"
	if combined.contains("wolf") or combined.contains("goblin") or combined.contains("lizardfolk") or combined.contains("dragonkin") or combined.contains("boarfolk") or combined.contains("hobgoblin") or combined.contains("fox") or combined.contains("slime") or combined.contains("kobold") or combined.contains("orc") or combined.contains("antfolk") or combined.contains("goatman") or combined.contains("bandit") or combined.contains("cult") or combined.contains("ogre") or combined.contains("troll") or combined.contains("werewolf") or combined.contains("gnoll") or combined.contains("spider") or combined.contains("scorpion") or combined.contains("mantis") or combined.contains("beetle") or combined.contains("skeleton") or combined.contains("zombie") or combined.contains("ghoul") or combined.contains("undead") or combined.contains("dryad") or combined.contains("leopard") or combined.contains("lion"):
		return "pack_hostile"
	return "pack_hostile" if str(c.get("disposition", "passive")) == "hostile" else "herbivore"


func is_action_allowed_for_clade(clade: String, action_or_primitive: String) -> bool:
	var norm_clade: String = clade.strip_edges().to_lower()
	var norm_act: String = action_or_primitive.strip_edges().to_lower()
	if norm_act.is_empty():
		return true
	if CLADE_FORBIDDEN_ACTIONS.has(norm_clade):
		var forbidden: Array = CLADE_FORBIDDEN_ACTIONS[norm_clade] as Array
		if forbidden.has(norm_act):
			return false
	return true


func resolve_emergent_animator_cue(c: Dictionary, state_name: String) -> Dictionary:
	var norm: String = state_name.strip_edges().to_lower()
	var clade: String = classify_creature_clade(c)
	var fam: String = str(c.get("family_id", "")).strip_edges().to_lower()
	var sp: String = str(c.get("species_id", fam)).strip_edges().to_lower()
	var combined: String = "%s %s" % [fam, sp]

	if not is_action_allowed_for_clade(clade, norm):
		_dignity_blocks_total += 1
		c["dignity_blocked_count"] = int(c.get("dignity_blocked_count", 0)) + 1
		var fallback_state: String = "wing_mantle" if (combined.contains("drake") or combined.contains("dragon")) else (
			"hydraulic_brace" if clade == "construct" else (
				"hover_drift" if clade == "ethereal" else (
					"territorial_roar" if clade == "apex" else "ear_flick_alert"
				)
			)
		)
		var fb_cue: Dictionary = resolve_emergent_animator_cue(c, fallback_state)
		fb_cue["dignity_rejected"] = true
		fb_cue["rejected_action"] = norm
		return fb_cue

	var prim: String = norm
	var channel: String = "posture"
	var loop_mode: String = "loop"
	var intensity: float = 0.72
	var habit: String = _classify_habit_from_primitive(norm)

	if EMERGENT_ANIM_STATES.has(norm):
		var cfg: Dictionary = EMERGENT_ANIM_STATES[norm] as Dictionary
		prim = str(cfg["primitive"])
		channel = str(cfg["channel"])
		loop_mode = str(cfg["loop_mode"])
		intensity = float(cfg["intensity"])
		habit = str(cfg["habit"])

	# Species-appropriate emergent primitive refinement
	match norm:
		"graze", "forage":
			if combined.contains("goose") or clade == "avian":
				prim = "peck"
			elif clade == "ethereal":
				prim = "idle"
			else:
				prim = "graze"
		"drink", "herd_drink":
			if clade == "avian":
				prim = "peck"
			elif clade == "ethereal":
				prim = "idle"
			else:
				prim = "drink"
		"ear_flick_alert":
			if combined.contains("goose") or clade == "avian" or clade == "ethereal":
				prim = "listen"
			else:
				prim = "grazing_alert"
		"stotting_flee":
			prim = "stotting_flee"
		"fire_huddle", "gather_by_fire", "warm_self", "seek_shelter_rain":
			prim = "huddle"
		"sleep_rest", "night_bed_down":
			prim = "sleep"
			habit = "rest"
		"feed_at_kill":
			prim = "corpse_feast"
			habit = "forage"
		"treasure_dig":
			prim = "dig"
			habit = "forage"
		"predator_stalk":
			if combined.contains("leopard") or combined.contains("panther") or combined.contains("lion") or combined.contains("tiger") or combined.contains("cat"):
				prim = "stalk_chase"
			elif combined.contains("wolf") or combined.contains("direwolf") or combined.contains("fox"):
				prim = "wolf_snarl_stalk"
			else:
				prim = "prowl"
		"groom_shake_water":
			prim = "preen" if clade == "avian" else "idle"
		"hover_drift":
			prim = "idle"
		"sniff", "sniff_loot":
			prim = "sniff"
		"wing_mantle":
			if combined.contains("drake") or combined.contains("dragon") or str(c.get("archetype", "")) == "avian_winged":
				prim = "wing_mantle"
			else:
				prim = "bipedal_stand_roar" if combined.contains("bear") else "hydraulic_brace"
		"territorial_roar":
			if combined.contains("bear") or combined.contains("mossback"):
				prim = "bipedal_stand_roar"
				channel = "full_body"
			elif clade == "construct" or combined.contains("golem"):
				prim = "hydraulic_brace"
				channel = "posture"
			else:
				prim = "roar"
				channel = "jaw"
		"horn_howl_alert":
			if combined.contains("wolf") or combined.contains("direwolf"):
				prim = "pack_howl"
			elif combined.contains("goblin") or combined.contains("hobgoblin"):
				prim = "cackle_taunt"
			else:
				prim = "horn"
		"telegraph_windup", "bear_rear_telegraph":
			if combined.contains("bear") or combined.contains("mossback"):
				prim = "bear_rear_roar"
			elif combined.contains("drake") or combined.contains("dragon"):
				prim = "neck_coil_intimidate"
			elif clade == "construct" or combined.contains("golem"):
				prim = "gear_vent_steam"
			else:
				prim = "charge"
		"combat_lunge", "bear_swipe_strike":
			prim = "bear_maul" if (combined.contains("bear") or combined.contains("mossback")) else "attack"
			channel = "combat"
			loop_mode = "once"
		"throat_sac_croak", "croak":
			prim = "throat_sac_croak"
			channel = "social"
			loop_mode = "loop"
			intensity = 1.0
			habit = "pack_call"
		"tongue_lash":
			prim = "tongue_lash"
			channel = "combat"
			loop_mode = "loop"
			intensity = 1.0
			habit = "alert"
		"monster_sentry_scan":
			prim = "monster_sentry_scan"
			channel = "social"
			loop_mode = "loop"
			intensity = 0.72
			habit = "alert"
		"monster_campfire_gather", "monster_campfire_feast":
			prim = "monster_campfire_gather"
			channel = "environment"
			loop_mode = "loop"
			intensity = 0.72
			habit = "forage" if norm == "monster_campfire_feast" else "rest"
		"monster_camp_idle":
			prim = "campfire_banter" if str(c.get("archetype", "biped")) == "biped" else "monster_campfire_gather"
			channel = "social"
			loop_mode = "loop"
			intensity = 0.66
			habit = "rest"
		"monster_sleep_offshift", "undead_daytime_dormant":
			prim = "sleep"
			channel = "posture"
			loop_mode = "loop"
			intensity = 0.36
			habit = "rest"
		"monster_alarm_horn", "monster_alarm_rally", "monster_camp_rally":
			if combined.contains("wolf") or combined.contains("gnoll") or combined.contains("werewolf"):
				prim = "pack_howl"
			elif combined.contains("spider"):
				prim = "spider_threat_rear"
			else:
				prim = "monster_alarm_horn"
			channel = "social"
			loop_mode = "once"
			intensity = 0.96
			habit = "pack_call"
		"monster_ambush_crouch", "monster_wetland_ambush", "monster_web_ambush":
			prim = "monster_ambush_crouch"
			channel = "posture"
			loop_mode = "loop"
			intensity = 0.80
			habit = "alert"
		"monster_raid_march", "monster_raid_patrol", "nocturnal_undead_surge":
			prim = "monster_raid_march"
			channel = "locomotion"
			loop_mode = "loop"
			intensity = 0.80
			habit = "patrol"
		"monster_war_drum_challenge":
			prim = "celebrate_beat" if str(c.get("camp_role", "")) == "drummer" else "chest_beat_roar"
			channel = "social"
			loop_mode = "once"
			intensity = 0.95
			habit = "pack_call"
		"lizardfolk_ambush_burst":
			prim = "lizard_swim_ambush"
			channel = "combat"
			loop_mode = "once"
			intensity = 0.96
			habit = "alert"
		"monster_venom_lunge":
			prim = "venom_sting"
			channel = "combat"
			loop_mode = "once"
			intensity = 0.95
			habit = "alert"
		"monster_wildlife_hunt":
			prim = "wolf_snarl_stalk"
			channel = "locomotion"
			loop_mode = "loop"
			intensity = 0.86
			habit = "alert"
		"monster_commander_flee":
			prim = "run"
			channel = "locomotion"
			loop_mode = "loop"
			intensity = 0.92
			habit = "flee"

	return {
		"ok": true,
		"dignity_rejected": false,
		"emergent_state": norm,
		"primitive": prim,
		"channel": channel,
		"loop_mode": loop_mode,
		"intensity": intensity,
		"habit": habit,
		"clade": clade,
	}


# ==============================================================================
# Rust SeedNpcAgentNode Ecology Utility Planner & 13-Biome Wildlife Streamer
# ==============================================================================

func ensure_rust_npc_agent() -> Node:
	if _rust_npc_agent != null and is_instance_valid(_rust_npc_agent):
		return _rust_npc_agent
	if ClassDB.class_exists(&"SeedNpcAgentNode") and ClassDB.can_instantiate(&"SeedNpcAgentNode"):
		var inst: Variant = ClassDB.instantiate(&"SeedNpcAgentNode")
		if inst is Node:
			_rust_npc_agent = inst as Node
			_rust_npc_agent.name = "SeedNpcAgentNode"
			add_child(_rust_npc_agent)
			_rust_npc_agent_backend = "SeedNpcAgentNode"
			if _runtime_node != null and is_instance_valid(_runtime_node) and _rust_npc_agent.has_method("bind_runtime_epoch"):
				var ep: int = int(_runtime_node.call("get_epoch")) if _runtime_node.has_method("get_epoch") else 1
				var rv: int = int(_runtime_node.call("get_revision")) if _runtime_node.has_method("get_revision") else 0
				_rust_npc_agent.call("bind_runtime_epoch", ep, rv)
			return _rust_npc_agent
	_rust_npc_agent_backend = "gdscript_fallback"
	return null


func get_rust_npc_agent_backend() -> String:
	ensure_rust_npc_agent()
	return _rust_npc_agent_backend


static func _camel_to_snake_intent(raw_intent: String) -> String:
	var s: String = raw_intent.strip_edges()
	if s.is_empty():
		return "patrol"
	if s.contains("_") or s == s.to_lower():
		return s.to_lower()
	var out: String = ""
	for i: int in range(s.length()):
		var ch: String = s.substr(i, 1)
		var lower_ch: String = ch.to_lower()
		if ch != lower_ch and i > 0:
			out += "_"
		out += lower_ch
	return out


func evaluate_ecology_planner(c: Dictionary, env_ctx: Dictionary = {}) -> Dictionary:
	var cid: String = str(c.get("id", "actor_0"))
	var fam: String = str(c.get("family_id", "wolf"))
	var clade: String = classify_creature_clade(c)
	var prof: Dictionary = CLADE_PERSONALITY_PROFILES.get(clade, CLADE_PERSONALITY_PROFILES["pack_hostile"]) as Dictionary
	var hour_val: float = fposmod(float(env_ctx.get("hour", 12.0)), 24.0)
	var day_phase01: float = clampf(hour_val / 24.0, 0.0, 1.0)
	var weather_s: String = str(env_ctx.get("weather", "clear")).strip_edges().to_lower()
	var is_raining: bool = bool(env_ctx.get("is_raining", weather_s in ["rain", "storm", "ash_storm", "snow"]))
	var nearby_fire: bool = bool(env_ctx.get("nearby_fire", false))
	var tick_val: int = int(env_ctx.get("tick", int(round(_sim_clock * 20.0))))
	var seed_off: int = int(c.get("seed", 1))
	var hunger01: float = clampf(float(env_ctx.get("hunger01", 0.28 + 0.36 * (0.5 + 0.5 * sin(_sim_clock * 0.15 + float(seed_off))))), 0.0, 1.0)
	var thirst01: float = clampf(float(env_ctx.get("thirst01", 0.22 + 0.28 * (0.5 + 0.5 * cos(_sim_clock * 0.11 + float(seed_off))))), 0.0, 1.0)
	var threat01: float = clampf(float(env_ctx.get("threat01", 0.0)), 0.0, 1.0)
	var nocturnal: bool = bool(c.get("nocturnal", false))
	var is_daytime: bool = hour_val >= 6.0 and hour_val < 20.0

	var agent: Node = ensure_rust_npc_agent()
	var intent_snake: String = "patrol"
	var score: float = 0.0
	var reason_tags: Array = []
	var action_cue: Dictionary = {}
	var backend: String = "gdscript_fallback"

	if agent != null and agent.has_method("configure_agent") and agent.has_method("decide_ecology_json"):
		agent.call(
			"configure_agent",
			cid,
			fam,
			float(prof["aggression"]),
			float(prof["curiosity"]),
			float(prof["sociability"]),
			float(prof["intelligence"])
		)
		var dec_raw: String = str(agent.call(
			"decide_ecology_json",
			tick_val,
			day_phase01,
			is_raining,
			nearby_fire,
			hunger01,
			thirst01,
			threat01
		))
		var dec_parsed: Variant = JSON.parse_string(dec_raw)
		if dec_parsed is Dictionary and not (dec_parsed as Dictionary).is_empty():
			var d: Dictionary = dec_parsed as Dictionary
			intent_snake = _camel_to_snake_intent(str(d.get("intent", "Patrol")))
			score = float(d.get("score", 0.0))
			if d.get("reason_tags", null) is Array:
				reason_tags = (d["reason_tags"] as Array).duplicate()
			backend = "SeedNpcAgentNode"
			if agent.has_method("resolve_action_cue_json"):
				var cue_raw: String = str(agent.call("resolve_action_cue_json", intent_snake, seed_off))
				var cue_parsed: Variant = JSON.parse_string(cue_raw)
				if cue_parsed is Dictionary:
					action_cue = cue_parsed as Dictionary

	if backend != "SeedNpcAgentNode":
		# Minimal pure-GDScript headless fallback when native SeedNpcAgentNode is unloaded.
		if threat01 >= 0.50 or (nearby_fire and bool(prof.get("fire_fearing", false))):
			intent_snake = "flee"
			score = 0.90
		elif is_raining and not bool(prof.get("aquatic", false)):
			intent_snake = "seek_shelter_rain"
			score = 0.85
			reason_tags.append("rain")
		elif hunger01 >= 0.65:
			intent_snake = "forage"
			score = 0.65
		else:
			intent_snake = "patrol"
			score = 0.45

	var mapped_state: String = intent_snake
	match intent_snake:
		"flee":
			mapped_state = "stotting_flee" if clade == "herbivore" else ("hover_drift" if clade == "ethereal" else "patrol")
		"sound_alarm_howl":
			mapped_state = "territorial_roar" if clade == "apex" else ("hydraulic_brace" if clade == "construct" else "horn_howl_alert")
		"gather_by_fire", "warm_self":
			mapped_state = "fire_huddle" if clade != "herbivore" and clade != "construct" else ("core_hum_idle" if clade == "construct" else "ear_flick_alert")
		"forage", "drink":
			mapped_state = "graze" if clade == "herbivore" or clade == "avian" else ("core_hum_idle" if clade == "construct" else "sniff")
		"seek_shelter_rain":
			mapped_state = "core_hum_idle" if clade == "construct" else "seek_shelter_rain"

	var cue: Dictionary = resolve_emergent_animator_cue(c, mapped_state)
	var decision: Dictionary = {
		"ok": true,
		"actor_id": cid,
		"clade": clade,
		"backend": backend,
		"intent": intent_snake,
		"mapped_state": str(cue["emergent_state"]),
		"primitive": str(cue["primitive"]),
		"habit": str(cue["habit"]),
		"score": score,
		"reason_tags": reason_tags,
		"action_cue": action_cue,
		"dignity_rejected": bool(cue.get("dignity_rejected", false)),
	}
	c["last_ecology_decision"] = decision
	c["ecology_planner_backend"] = backend
	return decision


func resolve_species_doctrine_id(c: Dictionary) -> String:
	var agent: Node = ensure_rust_npc_agent()
	for key: String in ["species_doctrine_id", "entry_id", "species_id", "family_id"]:
		var raw: String = str(c.get(key, "")).strip_edges().to_lower()
		if raw.is_empty():
			continue
		if agent != null and agent.has_method("resolve_species_doctrine_id"):
			var resolved: String = str(agent.call("resolve_species_doctrine_id", raw))
			if not resolved.is_empty():
				return resolved
		else:
			return raw
	return ""


func get_species_ai_doctrine(c_or_id: Variant) -> Dictionary:
	var key: String = ""
	if c_or_id is String:
		key = (c_or_id as String).strip_edges().to_lower()
	elif c_or_id is Dictionary:
		key = resolve_species_doctrine_id(c_or_id as Dictionary)
	if key.is_empty():
		return {}
	var agent: Node = ensure_rust_npc_agent()
	if agent != null and agent.has_method("species_ai_doctrine_json"):
		var raw_doc: String = str(agent.call("species_ai_doctrine_json", key))
		var parsed: Variant = JSON.parse_string(raw_doc)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			return parsed as Dictionary
		return {}
	return {
		"ok": true,
		"species_id": key,
		"fallback_clip": "prowl",
		"fearless": false,
		"alert_radius_m": 32.0,
		"backend": "gdscript_minimal_fallback",
	}


func evaluate_species_monster_ai(c: Dictionary, env_ctx: Dictionary = {}) -> Dictionary:
	var doc_id: String = resolve_species_doctrine_id(c)
	if doc_id.is_empty():
		return {"ok": false, "species_id": "", "behavior": "none"}
	var max_hp: float = maxf(1.0, float(c.get("max_hp", 100.0)))
	var payload: Dictionary = _scratch_species_payload
	payload.clear()
	for k: Variant in env_ctx:
		payload[k] = env_ctx[k]
	if not payload.has("hp_ratio"):
		payload["hp_ratio"] = clampf(float(c.get("hp", max_hp)) / max_hp, 0.0, 1.0)
	if not payload.has("pack_count"):
		payload["pack_count"] = maxi(1, int(c.get("pack_count", 1)))
	if not payload.has("tick"):
		payload["tick"] = int(round(_sim_clock * 20.0))

	var agent: Node = ensure_rust_npc_agent()
	if agent != null and agent.has_method("decide_species_behavior_json"):
		var raw_res: String = str(agent.call("decide_species_behavior_json", doc_id, JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw_res)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			var out: Dictionary = parsed as Dictionary
			out["backend"] = "SeedNpcAgentNode"
			c["species_ai_decision"] = out
			return out
		return {"ok": false, "species_id": doc_id, "behavior": "none"}

	# Minimal headless fallback only when native SeedNpcAgentNode is unloaded.
	var fallback_out: Dictionary = {
		"ok": true,
		"backend": "gdscript_minimal_fallback",
		"species_id": doc_id,
		"behavior": "patrol_territory",
		"clip": "prowl",
		"fallback_clip": "prowl",
		"habit": "patrol",
		"alert_radius_m": 32.0,
		"fearless": false,
		"rally_allies": false,
		"triggers_split": false,
		"triggers_regen": false,
		"regen_blocked_by_fire": false,
		"aversion_retreat": false,
		"knockback": false,
		"disorient": false,
		"bleed": false,
		"parley_ransom": false,
		"swarm_courage": false,
		"frenzy": false,
		"cautious": false,
		"reason": "rust_agent_unavailable",
	}
	c["species_ai_decision"] = fallback_out
	return fallback_out


func evaluate_camp_life_ai(c: Dictionary, camp_ctx: Dictionary = {}) -> Dictionary:
	var agent: Node = ensure_rust_npc_agent()
	var payload: Dictionary = camp_ctx.duplicate(true)
	if not payload.has("family_id"):
		payload["family_id"] = str(c.get("family_id", c.get("species_id", "goblin")))
	if not payload.has("tick"):
		payload["tick"] = int(round(_sim_clock * 20.0))
	if agent != null and agent.has_method("decide_camp_life_json"):
		var raw_res: String = str(agent.call("decide_camp_life_json", JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw_res)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			var out: Dictionary = parsed as Dictionary
			out["backend"] = "SeedNpcAgentNode"
			c["camp_life_decision"] = out
			return out
	return {
		"ok": true,
		"backend": "gdscript_minimal_fallback",
		"intent": "patrol",
		"camp_alert_emission": 0,
		"startled_wake": false,
	}


static func get_ecology_spawn_pools_config() -> Dictionary:
	if not _ecology_spawn_pools_loaded:
		_ecology_spawn_pools_loaded = true
		var candidates: Array[String] = [
			ECOLOGY_SPAWN_POOLS_DATA_PATH,
			"res://../data/worldgen/ecology_spawn_pools.v1.json",
		]
		for p: String in candidates:
			if FileAccess.file_exists(p):
				var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(p))
				if parsed is Dictionary and (parsed as Dictionary).get("pools") is Dictionary:
					_ecology_spawn_pools_doc = (parsed as Dictionary).duplicate(true)
					break
	return _ecology_spawn_pools_doc


static func get_ecology_spawn_pools() -> Dictionary:
	var doc: Dictionary = get_ecology_spawn_pools_config()
	var pools_v: Variant = doc.get("pools", {})
	if pools_v is Dictionary:
		return (pools_v as Dictionary).duplicate(true)
	return {}


static func get_ecology_tuning() -> Dictionary:
	var doc: Dictionary = get_ecology_spawn_pools_config()
	var tuning_v: Variant = doc.get("tuning", {})
	if tuning_v is Dictionary:
		return tuning_v as Dictionary
	return {}


static func get_hostile_mob_profiles() -> Dictionary:
	if not _hostile_mob_profiles_loaded:
		_hostile_mob_profiles_loaded = true
		_hostile_mob_profiles_cache.clear()
		_hostile_mob_ecology_index.clear()
		var candidates: Array[String] = [
			NPC_DEMOGRAPHIC_RULES_DATA_PATH,
			"res://../data/characters/npc_demographic_rules.v1.json",
		]
		for p: String in candidates:
			if FileAccess.file_exists(p):
				var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(p))
				if parsed is Dictionary and (parsed as Dictionary).get("hostile_mob_profiles") is Dictionary:
					var raw_map: Dictionary = (parsed as Dictionary)["hostile_mob_profiles"] as Dictionary
					for fk_v: Variant in raw_map.keys():
						var fk: String = str(fk_v).strip_edges().to_lower()
						var entry_v: Variant = raw_map[fk_v]
						if not fk.is_empty() and entry_v is Dictionary:
							var copy: Dictionary = (entry_v as Dictionary).duplicate(true)
							_hostile_mob_profiles_cache[fk] = copy
							var eco_id: String = str(copy.get("ecology_faction_id", "")).strip_edges().to_lower()
							if not eco_id.is_empty():
								_hostile_mob_ecology_index[eco_id] = fk
					break
	return _hostile_mob_profiles_cache.duplicate(true)


static func list_hostile_mob_profile_ids() -> Array[String]:
	var all_profs: Dictionary = get_hostile_mob_profiles()
	var out: Array[String] = []
	for k_v: Variant in all_profs.keys():
		out.append(str(k_v))
	out.sort()
	return out


## Resolves the authoritative SSOT hostile mob profile for any lair or ecology faction ID.
## Strictly fails closed to `creature_bespoke` / `allow_v7_human_rig=false` for all non-human factions.
static func get_hostile_mob_profile_for_faction(faction_id: String) -> Dictionary:
	if not _hostile_mob_profiles_loaded:
		get_hostile_mob_profiles()
	var clean: String = faction_id.strip_edges().to_lower()
	var resolved_key: String = ""
	if _hostile_mob_profiles_cache.has(clean):
		resolved_key = clean
	elif _hostile_mob_ecology_index.has(clean):
		resolved_key = str(_hostile_mob_ecology_index[clean])
	else:
		var eco_norm: String = normalize_hostile_faction_id(clean)
		if _hostile_mob_ecology_index.has(eco_norm):
			resolved_key = str(_hostile_mob_ecology_index[eco_norm])
	if resolved_key.is_empty() or not _hostile_mob_profiles_cache.has(resolved_key):
		return {}
	var out: Dictionary = (_hostile_mob_profiles_cache[resolved_key] as Dictionary).duplicate(true)
	if resolved_key != "bandit_hideout":
		out["rig_domain"] = "creature_bespoke"
		out["allow_v7_human_rig"] = false
		out["allowed_races"] = []
	return out


static func get_quality_tier_cap(quality_tier: String) -> int:
	var tuning: Dictionary = get_ecology_tuning()
	var caps_v: Variant = tuning.get("quality_tier_caps", {})
	if caps_v is Dictionary:
		var caps: Dictionary = caps_v as Dictionary
		if caps.has(quality_tier):
			return maxi(1, int(caps[quality_tier]))
		return maxi(1, int(caps.get("High", 24)))
	match quality_tier:
		"Low":
			return 12
		"Medium":
			return 18
		"Ultra":
			return 36
		_:
			return 24


func get_biome_ecology_pools() -> Dictionary:
	if _ecology_macro_pools_cache.is_empty():
		var doc: Dictionary = get_ecology_spawn_pools_config()
		var pools: Dictionary = doc.get("pools", {}) as Dictionary
		var macro_map: Dictionary = doc.get("macro_biome_to_sub_biomes", {}) as Dictionary
		for macro_id_v: Variant in macro_map.keys():
			var macro_id: String = str(macro_id_v)
			var sub_list: Array = macro_map[macro_id_v] as Array
			var merged: Array = []
			var seen: Dictionary = {}
			for sb_v: Variant in sub_list:
				var sb_id: String = str(sb_v)
				var sb_pool: Array = pools.get(sb_id, []) as Array
				for entry_v: Variant in sb_pool:
					if not (entry_v is Dictionary):
						continue
					var ed: Dictionary = entry_v as Dictionary
					var eid: String = str(ed.get("entry_id", ""))
					if eid.is_empty() or seen.has(eid):
						continue
					seen[eid] = true
					merged.append(ed.duplicate(true))
			_ecology_macro_pools_cache[macro_id] = merged
	return _ecology_macro_pools_cache.duplicate(true)


static func resolve_sub_biome_for_id(belt_or_biome_id: String) -> String:
	var clean: String = belt_or_biome_id.strip_edges().to_lower()
	var doc: Dictionary = get_ecology_spawn_pools_config()
	var pools: Dictionary = doc.get("pools", {}) as Dictionary
	if pools.has(clean):
		return clean
	var belt_map: Dictionary = doc.get("belt_to_sub_biome", {}) as Dictionary
	if belt_map.has(clean):
		var mapped: String = str(belt_map[clean])
		if pools.has(mapped):
			return mapped
	var extra_aliases: Dictionary = doc.get("extra_aliases", {}) as Dictionary
	if extra_aliases.has(clean):
		var mapped_alias: String = str(extra_aliases[clean])
		if pools.has(mapped_alias):
			return mapped_alias
	var macro_map: Dictionary = doc.get("macro_biome_to_sub_biomes", {}) as Dictionary
	if macro_map.has(clean):
		var sub_list: Array = macro_map[clean] as Array
		if not sub_list.is_empty():
			var first_sb: String = str(sub_list[0])
			if pools.has(first_sb):
				return first_sb
	for b: Dictionary in BIOME_BELT_SPECS:
		if str(b["id"]) == clean:
			var bid: String = str(b["biome_id"])
			if belt_map.has(bid) and pools.has(str(belt_map[bid])):
				return str(belt_map[bid])
			if macro_map.has(bid):
				var ml: Array = macro_map[bid] as Array
				if not ml.is_empty() and pools.has(str(ml[0])):
					return str(ml[0])
			break
	if pools.has("dawncrest_alluvial_farmland"):
		return "dawncrest_alluvial_farmland"
	for k: Variant in pools.keys():
		return str(k)
	return ""


static func get_spawn_pool_for_biome(belt_or_biome_id: String) -> Array:
	var clean: String = belt_or_biome_id.strip_edges().to_lower()
	var doc: Dictionary = get_ecology_spawn_pools_config()
	var pools: Dictionary = doc.get("pools", {}) as Dictionary
	if pools.has(clean):
		return pools[clean] as Array
	var belt_map: Dictionary = doc.get("belt_to_sub_biome", {}) as Dictionary
	if belt_map.has(clean) and pools.has(str(belt_map[clean])):
		return pools[str(belt_map[clean])] as Array
	var extra_aliases: Dictionary = doc.get("extra_aliases", {}) as Dictionary
	if extra_aliases.has(clean) and pools.has(str(extra_aliases[clean])):
		return pools[str(extra_aliases[clean])] as Array
	var macro_map: Dictionary = doc.get("macro_biome_to_sub_biomes", {}) as Dictionary
	if macro_map.has(clean):
		var merged: Array = []
		var seen: Dictionary = {}
		for sb_v: Variant in (macro_map[clean] as Array):
			var sb_pool: Array = pools.get(str(sb_v), []) as Array
			for entry_v: Variant in sb_pool:
				if entry_v is Dictionary:
					var eid: String = str((entry_v as Dictionary).get("entry_id", ""))
					if not eid.is_empty() and not seen.has(eid):
						seen[eid] = true
						merged.append(entry_v)
		if not merged.is_empty():
			return merged
	var sb: String = resolve_sub_biome_for_id(clean)
	return pools.get(sb, []) as Array


func get_biome_belt_specs() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for b: Dictionary in BIOME_BELT_SPECS:
		out.append(b.duplicate(true))
	return out


func resolve_biome_belt_at(world_pos: Vector3) -> Dictionary:
	var p2 := Vector2(world_pos.x, world_pos.z)
	if p2.distance_to(Vector2(0.0, -520.0)) <= 680.0:
		return {"id": "freeport_coast", "name_zh": "灰帆湾岸", "biome_id": "coastal_bay", "sub_biome_id": "coastal_saltmarsh_harbor", "center": Vector3(0.0, 34.0, -520.0), "width_m": 680.0}
	var best: Dictionary = BIOME_BELT_SPECS[0]
	var best_dist: float = INF
	for b: Dictionary in BIOME_BELT_SPECS:
		var c: Vector3 = b["center"] as Vector3
		var d: float = p2.distance_to(Vector2(c.x, c.z))
		if d < best_dist:
			best_dist = d
			best = b
	var out: Dictionary = best.duplicate(true)
	out["sub_biome_id"] = resolve_sub_biome_for_id(str(best["id"]))
	out["distance_m"] = snappedf(best_dist, 0.1)
	return out


static func get_danger_tier_weights() -> Dictionary:
	if not _danger_tier_weights_loaded:
		_danger_tier_weights_loaded = true
		if FileAccess.file_exists(BIOME_RULES_DATA_PATH):
			var raw: Variant = JSON.parse_string(FileAccess.get_file_as_string(BIOME_RULES_DATA_PATH))
			if raw is Dictionary and (raw as Dictionary).get("danger_tier_weights") is Dictionary:
				_danger_tier_weights_cache = ((raw as Dictionary)["danger_tier_weights"] as Dictionary).duplicate(true)
	return _danger_tier_weights_cache


func resolve_biome_danger_tier(biome_id: String, world_pos: Vector3) -> int:
	var base_tier: int = int(BIOME_DANGER_BASELINES.get(biome_id, 2))
	var dist_m: float = Vector2(world_pos.x, world_pos.z).length()
	if dist_m >= 4500.0:
		base_tier += 2
	elif dist_m >= 2200.0:
		base_tier += 1
	elif dist_m < 800.0:
		base_tier -= 1
	return clampi(base_tier, 0, 5)


static func _normalize_ecology_weather(raw_weather: String) -> String:
	var w: String = raw_weather.strip_edges().to_lower()
	match w:
		"heavy_rain", "drizzle", "shower":
			return "rain"
		"thunderstorm", "ash_storm", "gale":
			return "storm"
		"blizzard", "frost", "sleet":
			return "snow"
		"overcast", "fog", "mist", "cloudy", "":
			return "clear"
		_:
			return w


static func compute_spawn_entry_weight(
	item: Dictionary,
	danger_tier: int,
	hour: float = 12.0,
	weather: String = "clear"
) -> float:
	var weights_table: Dictionary = get_danger_tier_weights()
	var tier_cfg: Dictionary = weights_table.get(str(clampi(danger_tier, 0, 5)), {}) as Dictionary
	var cat_w: Dictionary = tier_cfg.get("category_weights", {}) as Dictionary
	var hostile_w: float = float(cat_w.get("creature", 0.5))
	var fauna_w: float = maxf(0.05, float(cat_w.get("fauna", 0.35)))
	var disp: String = str(item.get("disposition", "passive"))
	var rnk: String = str(item.get("rank", "Normal")).to_lower()
	var base_w: float = maxf(0.05, float(item.get("weight", 1.0)))
	var w: float = base_w * (hostile_w if disp == "hostile" else fauna_w)
	if danger_tier >= 4 and rnk in ["elite", "boss"]:
		w *= 2.2
	elif danger_tier == 3 and rnk == "elite":
		w *= 1.5
	elif danger_tier <= 1 and rnk == "boss":
		w *= 0.05
	elif danger_tier <= 0 and disp == "hostile":
		w *= 0.05

	var tuning: Dictionary = get_ecology_tuning()
	var tod_cfg: Dictionary = tuning.get("time_of_day_weights", {}) as Dictionary
	var h: float = fposmod(hour if is_finite(hour) else 12.0, 24.0)
	var night_start: float = float(tod_cfg.get("night_start_hour", 20.0))
	var night_end: float = float(tod_cfg.get("night_end_hour", 5.0))
	var noon_start: float = float(tod_cfg.get("high_noon_start_hour", 10.0))
	var noon_end: float = float(tod_cfg.get("high_noon_end_hour", 16.0))
	var day_start: float = float(tod_cfg.get("day_start_hour", 7.0))
	var day_end: float = float(tod_cfg.get("day_end_hour", 18.0))
	var dawn_start: float = float(tod_cfg.get("dawn_start_hour", 5.0))
	var dawn_end: float = float(tod_cfg.get("dawn_end_hour", 8.0))
	var dusk_start: float = float(tod_cfg.get("dusk_start_hour", 17.5))
	var dusk_end: float = float(tod_cfg.get("dusk_end_hour", 20.5))

	var is_night: bool = h >= night_start or h < night_end
	var is_high_noon: bool = h >= noon_start and h <= noon_end
	var is_day: bool = h >= day_start and h <= day_end
	var is_crepuscular: bool = (h >= dawn_start and h < dawn_end) or (h >= dusk_start and h < dusk_end)

	var time_win: String = str(item.get("time_window", "")).strip_edges().to_lower()
	if time_win.is_empty():
		time_win = "nocturnal" if bool(item.get("nocturnal", false)) else "any"
	match time_win:
		"nocturnal":
			if is_night:
				w *= float(tod_cfg.get("nocturnal_night_mult", 3.4))
			elif is_high_noon:
				w *= float(tod_cfg.get("nocturnal_high_noon_mult", 0.04))
			elif is_day:
				w *= float(tod_cfg.get("nocturnal_day_mult", 0.14))
			else:
				w *= float(tod_cfg.get("nocturnal_twilight_mult", 1.2))
		"diurnal":
			if is_high_noon:
				w *= float(tod_cfg.get("diurnal_high_noon_mult", 2.9))
			elif is_day:
				w *= float(tod_cfg.get("diurnal_day_mult", 2.4))
			elif is_night:
				w *= float(tod_cfg.get("diurnal_night_mult", 0.16))
			else:
				w *= float(tod_cfg.get("diurnal_twilight_mult", 0.85))
		"crepuscular":
			if is_crepuscular:
				w *= float(tod_cfg.get("crepuscular_peak_mult", 2.7))
			else:
				w *= float(tod_cfg.get("crepuscular_offpeak_mult", 0.55))

	var w_cfg: Dictionary = tuning.get("weather_weights", {}) as Dictionary
	var norm_w: String = _normalize_ecology_weather(weather)
	var w_aff: String = str(item.get("weather_affinity", "any")).strip_edges().to_lower()
	if w_aff != "any" and not w_aff.is_empty():
		if w_aff == norm_w:
			w *= float(w_cfg.get("affinity_match_mult", 2.8))
		elif (norm_w == "storm" and w_aff == "rain") or (norm_w == "rain" and w_aff == "storm"):
			w *= float(w_cfg.get("affinity_related_mult", 1.75))
		else:
			w *= float(w_cfg.get("affinity_mismatch_mult", 0.45))

	var fam_l: String = ("%s %s %s" % [str(item.get("family_id", "")), str(item.get("entry_id", "")), str(item.get("clade", ""))]).to_lower()
	var is_amphibian: bool = fam_l.contains("frog") or fam_l.contains("toad") or fam_l.contains("newt") or fam_l.contains("salamander") or fam_l.contains("olm")
	var is_elemental: bool = str(item.get("clade", "")).to_lower() == "ethereal" or fam_l.contains("elemental") or fam_l.contains("sprite")
	if norm_w in ["rain", "storm"] and is_amphibian:
		w *= float(w_cfg.get("rain_amphibian_mult", 2.5))
	if norm_w == "storm" and is_elemental:
		w *= float(w_cfg.get("storm_elemental_mult", 2.3))
	if norm_w == "snow" and w_aff == "snow":
		w *= float(w_cfg.get("snow_cold_adapted_mult", 2.4))
	if norm_w == "storm" and w_aff == "clear" and disp != "hostile":
		w *= float(w_cfg.get("adverse_weather_shelter_mult", 0.4))

	return maxf(0.005, w)


static func _ecology_weighted_pick(
	pool: Array,
	danger_tier: int,
	roll: int,
	hour: float = 12.0,
	weather: String = "clear"
) -> Dictionary:
	if pool.is_empty():
		return {}
	var total_w: float = 0.0
	var scored: Array[float] = []
	for item_v: Variant in pool:
		var item: Dictionary = item_v as Dictionary
		var w: float = compute_spawn_entry_weight(item, danger_tier, hour, weather)
		scored.append(w)
		total_w += w
	var target: float = (float(posmod(roll, 10000)) / 10000.0) * total_w
	var accum: float = 0.0
	for idx: int in range(pool.size()):
		accum += scored[idx]
		if target <= accum:
			return (pool[idx] as Dictionary).duplicate(true)
	return (pool[pool.size() - 1] as Dictionary).duplicate(true)


static func _danger_weighted_pick(pool: Array, danger_tier: int, roll: int) -> Dictionary:
	return _ecology_weighted_pick(pool, danger_tier, roll, 12.0, "clear")


static func _normalize_weapon_tier(raw_tier: String) -> String:
	var t: String = raw_tier.strip_edges().to_lower()
	if t in ["t3", "boss", "alpha", "lord", "chief", "commander", "captain"]:
		return "T3"
	if t in ["t2", "elite", "shaman", "drummer", "fire_bomber", "sapper", "den_mother"]:
		return "T2"
	if t in ["t1", "normal", "lookout", "sentry", "horn_blower", "archer", "scout"]:
		return "T1"
	return "T0"


static func resolve_monster_weapon_profile(species_or_family: String, rank_or_tier: String = "T0", role: String = "") -> Dictionary:
	var fam_key: String = species_or_family.strip_edges().to_lower()
	if REGIONAL_RANGED_LOADOUTS.has(fam_key):
		return (REGIONAL_RANGED_LOADOUTS[fam_key] as Dictionary).duplicate(true)
	if REGIONAL_CHAMPION_LOADOUTS.has(fam_key):
		return (REGIONAL_CHAMPION_LOADOUTS[fam_key] as Dictionary).duplicate(true)
	if REGIONAL_OFFHAND_RELIC_LOADOUTS.has(fam_key):
		return (REGIONAL_OFFHAND_RELIC_LOADOUTS[fam_key] as Dictionary).duplicate(true)
	if REGIONAL_EXOTIC_MARTIAL_LOADOUTS.has(fam_key):
		return (REGIONAL_EXOTIC_MARTIAL_LOADOUTS[fam_key] as Dictionary).duplicate(true)
	if REGIONAL_BANNER_COMMANDER_LOADOUTS.has(fam_key):
		return (REGIONAL_BANNER_COMMANDER_LOADOUTS[fam_key] as Dictionary).duplicate(true)
	if REGIONAL_SKIRMISHER_LOADOUTS.has(fam_key):
		return (REGIONAL_SKIRMISHER_LOADOUTS[fam_key] as Dictionary).duplicate(true)
	if REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS.has(fam_key):
		return (REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS[fam_key] as Dictionary).duplicate(true)
	if REGIONAL_SWORD_LOADOUTS.has(fam_key):
		return (REGIONAL_SWORD_LOADOUTS[fam_key] as Dictionary).duplicate(true)
	if REGIONAL_MACE_LOADOUTS.has(fam_key):
		return (REGIONAL_MACE_LOADOUTS[fam_key] as Dictionary).duplicate(true)
	var matched_fam: String = ""
	if MONSTER_ROLE_WEAPON_PROFILES.has(fam_key):
		matched_fam = fam_key
	else:
		for candidate: String in MONSTER_ROLE_WEAPON_PROFILES.keys():
			if fam_key.contains(candidate):
				matched_fam = candidate
				break
	if matched_fam.is_empty():
		return {"weapon_id": "", "combat_set": "", "offhand_weapon_id": "", "tier": "T0"}
	var tier_key: String = _normalize_weapon_tier(rank_or_tier if not rank_or_tier.is_empty() else role)
	var role_l: String = role.strip_edges().to_lower()
	if CAMP_ROLE_SPECIAL_WEAPONS.has(role_l):
		var sp_map: Dictionary = CAMP_ROLE_SPECIAL_WEAPONS[role_l] as Dictionary
		var sp_rec: Dictionary = sp_map.get(tier_key, sp_map.get("T1", {})) as Dictionary
		var sp_wid: String = str(sp_rec.get("weapon_id", ""))
		if not sp_wid.is_empty() and not SeedArmoryScript.profile(sp_wid).is_empty():
			return {
				"weapon_id": sp_wid,
				"combat_set": str(sp_rec.get("combat_set", "")),
				"offhand_weapon_id": "",
				"tier": tier_key,
			}
	var fam_table: Dictionary = MONSTER_ROLE_WEAPON_PROFILES[matched_fam] as Dictionary
	var wrec: Dictionary = fam_table.get(tier_key, fam_table.get("T0", {})) as Dictionary
	return {
		"weapon_id": str(wrec.get("weapon_id", "")),
		"combat_set": str(wrec.get("combat_set", "")),
		"offhand_weapon_id": str(wrec.get("offhand_weapon_id", "")),
		"tier": tier_key,
	}


static func resolve_legendary_boss_weapon(boss_id: String) -> Dictionary:
	var key: String = boss_id.strip_edges().to_lower()
	if key.is_empty():
		return {}
	if LEGENDARY_BOSS_WEAPONS.has(key):
		return (LEGENDARY_BOSS_WEAPONS[key] as Dictionary).duplicate(true)
	for arch_key: String in LEGENDARY_BOSS_WEAPONS.keys():
		var rec: Dictionary = LEGENDARY_BOSS_WEAPONS[arch_key] as Dictionary
		var src_id: String = str(rec.get("boss_source_id", "")).to_lower()
		if key == src_id or key.contains(arch_key) or (not src_id.is_empty() and key.contains(src_id)):
			return rec.duplicate(true)
	return {}


static func resolve_regional_ranged_loadout(archetype_or_faction: String) -> Dictionary:
	var key: String = archetype_or_faction.strip_edges().to_lower()
	if key.is_empty():
		return {}
	if REGIONAL_RANGED_LOADOUTS.has(key):
		return (REGIONAL_RANGED_LOADOUTS[key] as Dictionary).duplicate(true)
	for arch_key: String in REGIONAL_RANGED_LOADOUTS.keys():
		var rec: Dictionary = REGIONAL_RANGED_LOADOUTS[arch_key] as Dictionary
		var faction_id: String = str(rec.get("faction", "")).to_lower()
		var region_id: String = str(rec.get("region", "")).to_lower()
		if key.contains(arch_key) or (not faction_id.is_empty() and key.contains(faction_id)) or (not region_id.is_empty() and key.contains(region_id)):
			return rec.duplicate(true)
	if key.contains("underdark") or key.contains("drow"):
		return (REGIONAL_RANGED_LOADOUTS["drow_crossbow_raider"] as Dictionary).duplicate(true)
	if key.contains("pirate") or key.contains("corsair") or key.contains("greyharbor"):
		return (REGIONAL_RANGED_LOADOUTS["blacksail_corsair_gunner"] as Dictionary).duplicate(true)
	if key.contains("dwarf") or key.contains("arbalest"):
		return (REGIONAL_RANGED_LOADOUTS["copperanvil_arbalestier"] as Dictionary).duplicate(true)
	if key.contains("nomad") or key.contains("khan"):
		return (REGIONAL_RANGED_LOADOUTS["steppe_horse_archer"] as Dictionary).duplicate(true)
	if key.contains("alpine") or key.contains("frost") or key.contains("javelin"):
		return (REGIONAL_RANGED_LOADOUTS["ironthorn_frost_skirmisher"] as Dictionary).duplicate(true)
	if key.contains("elf") or key.contains("emerald_bough"):
		return (REGIONAL_RANGED_LOADOUTS["silverwoods_warden_archer"] as Dictionary).duplicate(true)
	return {}


static func resolve_regional_champion_loadout(archetype: String) -> Dictionary:
	var key: String = archetype.strip_edges().to_lower()
	if key.is_empty():
		return {}
	if REGIONAL_CHAMPION_LOADOUTS.has(key):
		return (REGIONAL_CHAMPION_LOADOUTS[key] as Dictionary).duplicate(true)
	for arch_key: String in REGIONAL_CHAMPION_LOADOUTS.keys():
		var rec: Dictionary = REGIONAL_CHAMPION_LOADOUTS[arch_key] as Dictionary
		var faction_id: String = str(rec.get("faction", "")).to_lower()
		var region_id: String = str(rec.get("region", "")).to_lower()
		if key.contains(arch_key) or (not faction_id.is_empty() and key.contains(faction_id)) or (not region_id.is_empty() and key.contains(region_id)):
			return rec.duplicate(true)
	if key.contains("cinder") or key.contains("abyss") or key.contains("executioner"):
		return (REGIONAL_CHAMPION_LOADOUTS["cinder_abyss_executioner"] as Dictionary).duplicate(true)
	if key.contains("drow") or key.contains("underdark") or key.contains("assassin"):
		return (REGIONAL_CHAMPION_LOADOUTS["drow_assassin_matron"] as Dictionary).duplicate(true)
	if key.contains("blacksail") or key.contains("pirate") or key.contains("corsair"):
		return (REGIONAL_CHAMPION_LOADOUTS["blacksail_boarding_captain"] as Dictionary).duplicate(true)
	if key.contains("copperanvil") or key.contains("dwarf") or key.contains("ironbreaker"):
		return (REGIONAL_CHAMPION_LOADOUTS["copperanvil_ironbreaker"] as Dictionary).duplicate(true)
	if key.contains("ironthorn") or key.contains("frost") or key.contains("halberdier"):
		return (REGIONAL_CHAMPION_LOADOUTS["ironthorn_frost_halberdier"] as Dictionary).duplicate(true)
	if key.contains("steppe") or key.contains("desert") or key.contains("khan"):
		return (REGIONAL_CHAMPION_LOADOUTS["steppe_khanate_lancer"] as Dictionary).duplicate(true)
	if key.contains("silverwoods") or key.contains("emerald_bough") or key.contains("elf"):
		return (REGIONAL_CHAMPION_LOADOUTS["silverwoods_emerald_warden"] as Dictionary).duplicate(true)
	if key.contains("morningstar") or key.contains("paladin") or key.contains("dawn"):
		return (REGIONAL_CHAMPION_LOADOUTS["morningstar_dawn_paladin"] as Dictionary).duplicate(true)
	return {}


static func resolve_regional_offhand_relic_loadout(archetype_or_faction: String) -> Dictionary:
	var key: String = archetype_or_faction.strip_edges().to_lower()
	if key.is_empty():
		return {}
	if REGIONAL_OFFHAND_RELIC_LOADOUTS.has(key):
		return (REGIONAL_OFFHAND_RELIC_LOADOUTS[key] as Dictionary).duplicate(true)
	for arch_key: String in REGIONAL_OFFHAND_RELIC_LOADOUTS.keys():
		var rec: Dictionary = REGIONAL_OFFHAND_RELIC_LOADOUTS[arch_key] as Dictionary
		var faction_id: String = str(rec.get("faction", "")).to_lower()
		var region_id: String = str(rec.get("region", "")).to_lower()
		if key.contains(arch_key) or (not faction_id.is_empty() and key.contains(faction_id)) or (not region_id.is_empty() and key.contains(region_id)):
			return rec.duplicate(true)
	if key.contains("sunken_bell") or key.contains("mistfen") or key.contains("friar") or key.contains("censer"):
		return (REGIONAL_OFFHAND_RELIC_LOADOUTS["sunken_bell_quarantine_friar"] as Dictionary).duplicate(true)
	if key.contains("silver_spire") or key.contains("astromancer") or key.contains("scholar") or key.contains("astral") or key.contains("armillary"):
		return (REGIONAL_OFFHAND_RELIC_LOADOUTS["silver_spire_astromancer"] as Dictionary).duplicate(true)
	if key.contains("silverwoods") or key.contains("emerald_bough") or key.contains("druid") or key.contains("totem"):
		return (REGIONAL_OFFHAND_RELIC_LOADOUTS["silverwoods_circle_druid"] as Dictionary).duplicate(true)
	if key.contains("copperanvil") or key.contains("dwarf") or key.contains("delver") or key.contains("miner") or key.contains("lamp"):
		return (REGIONAL_OFFHAND_RELIC_LOADOUTS["copperanvil_tunnel_delver"] as Dictionary).duplicate(true)
	if key.contains("cinder") or key.contains("cultist") or key.contains("cult"):
		return (REGIONAL_OFFHAND_RELIC_LOADOUTS["cinder_cult_ritualist"] as Dictionary).duplicate(true)
	if key.contains("drow") or key.contains("underdark") or key.contains("arcanist") or key.contains("chalice"):
		return (REGIONAL_OFFHAND_RELIC_LOADOUTS["drow_ritual_arcanist"] as Dictionary).duplicate(true)
	if key.contains("morningstar") or key.contains("gatewatch") or key.contains("scout") or key.contains("lantern"):
		return (REGIONAL_OFFHAND_RELIC_LOADOUTS["morningstar_gatewatch_scout"] as Dictionary).duplicate(true)
	return {}


static func resolve_regional_exotic_loadout(archetype: String) -> Dictionary:
	var key: String = archetype.strip_edges().to_lower()
	if key.is_empty():
		return {}
	if REGIONAL_EXOTIC_MARTIAL_LOADOUTS.has(key):
		return (REGIONAL_EXOTIC_MARTIAL_LOADOUTS[key] as Dictionary).duplicate(true)
	if key.contains("ironthorn") or key.contains("spiked_morningstar") or key.contains("trench") or key.contains("vanguard"):
		return (REGIONAL_EXOTIC_MARTIAL_LOADOUTS["ironthorn_trench_vanguard"] as Dictionary).duplicate(true)
	for arch_key: String in REGIONAL_EXOTIC_MARTIAL_LOADOUTS.keys():
		var rec: Dictionary = REGIONAL_EXOTIC_MARTIAL_LOADOUTS[arch_key] as Dictionary
		var faction_id: String = str(rec.get("faction", "")).to_lower()
		var region_id: String = str(rec.get("region", "")).to_lower()
		if key.contains(arch_key) or (not faction_id.is_empty() and key.contains(faction_id)) or (not region_id.is_empty() and key.contains(region_id)):
			return rec.duplicate(true)
	if key.contains("copperanvil") or key.contains("dwarf") or key.contains("war_pick") or key.contains("warpick") or key.contains("ironbreaker"):
		return (REGIONAL_EXOTIC_MARTIAL_LOADOUTS["copperanvil_ironbreaker_captain"] as Dictionary).duplicate(true)
	if key.contains("silverwoods") or key.contains("emerald_bough") or key.contains("chakram") or key.contains("moonleaf") or key.contains("gale_dancer") or key.contains("elf"):
		return (REGIONAL_EXOTIC_MARTIAL_LOADOUTS["emerald_bough_gale_dancer"] as Dictionary).duplicate(true)
	if key.contains("sunspire") or key.contains("sultanate") or key.contains("desert") or key.contains("katar") or key.contains("duelist"):
		return (REGIONAL_EXOTIC_MARTIAL_LOADOUTS["sunspire_citadel_duelist"] as Dictionary).duplicate(true)
	if key.contains("deepwell") or key.contains("underdark") or key.contains("drow") or key.contains("amethyst") or key.contains("runeblade") or key.contains("rift_warden"):
		return (REGIONAL_EXOTIC_MARTIAL_LOADOUTS["deepwell_rift_warden"] as Dictionary).duplicate(true)
	if key.contains("morningstar") or key.contains("crusader") or key.contains("paladin") or key.contains("flail") or key.contains("sunburst"):
		return (REGIONAL_EXOTIC_MARTIAL_LOADOUTS["morningstar_crusader_paladin"] as Dictionary).duplicate(true)
	return {}


static func resolve_regional_banner_commander_loadout(archetype: String) -> Dictionary:
	var key: String = archetype.strip_edges().to_lower()
	if key.is_empty():
		return {}
	if REGIONAL_BANNER_COMMANDER_LOADOUTS.has(key):
		return (REGIONAL_BANNER_COMMANDER_LOADOUTS[key] as Dictionary).duplicate(true)
	if key.contains("ironthorn") or key.contains("frost_ram") or key.contains("ram_warhorn") or key.contains("horn_blower"):
		return (REGIONAL_BANNER_COMMANDER_LOADOUTS["ironthorn_march_horn_blower"] as Dictionary).duplicate(true)
	for arch_key: String in REGIONAL_BANNER_COMMANDER_LOADOUTS.keys():
		var rec: Dictionary = REGIONAL_BANNER_COMMANDER_LOADOUTS[arch_key] as Dictionary
		var faction_id: String = str(rec.get("faction", "")).to_lower()
		var region_id: String = str(rec.get("region", "")).to_lower()
		if key.contains(arch_key) or (not faction_id.is_empty() and key.contains(faction_id)) or (not region_id.is_empty() and key.contains(region_id)):
			return rec.duplicate(true)
	if key.contains("copperanvil") or key.contains("dwarf") or key.contains("signal_trumpet") or key.contains("trumpeter") or key.contains("shieldwall"):
		return (REGIONAL_BANNER_COMMANDER_LOADOUTS["copperanvil_shieldwall_trumpeter"] as Dictionary).duplicate(true)
	if key.contains("silverwoods") or key.contains("emerald_bough") or key.contains("antler") or key.contains("glade") or key.contains("elf"):
		return (REGIONAL_BANNER_COMMANDER_LOADOUTS["silverwoods_glade_standard_bearer"] as Dictionary).duplicate(true)
	if key.contains("sunspire") or key.contains("sultanate") or key.contains("desert") or key.contains("tugh") or key.contains("horse_tail") or key.contains("emirate"):
		return (REGIONAL_BANNER_COMMANDER_LOADOUTS["sunspire_emirate_captain"] as Dictionary).duplicate(true)
	if key.contains("greyharbor") or key.contains("admiralty") or key.contains("ensign_pike") or key.contains("ensign") or key.contains("flagship"):
		return (REGIONAL_BANNER_COMMANDER_LOADOUTS["greyharbor_flagship_ensign"] as Dictionary).duplicate(true)
	if key.contains("morningstar") or key.contains("sunburst_warhorn") or key.contains("oliphant") or key.contains("warhorn") or key.contains("herald"):
		return (REGIONAL_BANNER_COMMANDER_LOADOUTS["morningstar_vanguard_herald"] as Dictionary).duplicate(true)
	return {}


static func resolve_regional_skirmisher_loadout(archetype: String) -> Dictionary:
	var key: String = archetype.strip_edges().to_lower()
	if key.is_empty():
		return {}
	if REGIONAL_SKIRMISHER_LOADOUTS.has(key):
		return (REGIONAL_SKIRMISHER_LOADOUTS[key] as Dictionary).duplicate(true)
	if key.contains("ironthorn") or key.contains("francisca") or key.contains("throwing_axe"):
		return (REGIONAL_SKIRMISHER_LOADOUTS["ironthorn_frost_skirmisher"] as Dictionary).duplicate(true)
	for arch_key: String in REGIONAL_SKIRMISHER_LOADOUTS.keys():
		var rec: Dictionary = REGIONAL_SKIRMISHER_LOADOUTS[arch_key] as Dictionary
		var faction_id: String = str(rec.get("faction", "")).to_lower()
		var region_id: String = str(rec.get("region", "")).to_lower()
		if key.contains(arch_key) or (not faction_id.is_empty() and key.contains(faction_id)) or (not region_id.is_empty() and key.contains(region_id)):
			return rec.duplicate(true)
	if key.contains("silverwoods") or key.contains("emerald_bough") or key.contains("sai_blade") or key.contains("leafguard") or key.contains("glade_shadow"):
		return (REGIONAL_SKIRMISHER_LOADOUTS["silverwoods_glade_shadow"] as Dictionary).duplicate(true)
	if key.contains("sunspire") or key.contains("sultanate") or key.contains("jambiya") or key.contains("dune_assassin"):
		return (REGIONAL_SKIRMISHER_LOADOUTS["sunspire_dune_assassin"] as Dictionary).duplicate(true)
	if key.contains("copperanvil") or key.contains("dwarf") or key.contains("miners_hatchet") or key.contains("tunnel_ranger"):
		return (REGIONAL_SKIRMISHER_LOADOUTS["copperanvil_tunnel_ranger"] as Dictionary).duplicate(true)
	if key.contains("greyharbor") or key.contains("boarding_dirk") or key.contains("parrying_dirk") or key.contains("corsair") or key.contains("naval"):
		return (REGIONAL_SKIRMISHER_LOADOUTS["greyharbor_marine_corsair"] as Dictionary).duplicate(true)
	if key.contains("morningstar") or key.contains("main_gauche") or key.contains("court_duelist") or key.contains("duelist"):
		return (REGIONAL_SKIRMISHER_LOADOUTS["morningstar_court_duelist"] as Dictionary).duplicate(true)
	return {}


static func resolve_regional_elemental_grimoire_loadout(school_or_archetype: String) -> Dictionary:
	var key: String = school_or_archetype.strip_edges().to_lower()
	if key.is_empty():
		return {}
	if REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS.has(key):
		return (REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS[key] as Dictionary).duplicate(true)
	for arch_key: String in REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS.keys():
		var rec: Dictionary = REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS[arch_key] as Dictionary
		var school_id: String = str(rec.get("spell_school", "")).to_lower()
		var faction_id: String = str(rec.get("faction", "")).to_lower()
		var region_id: String = str(rec.get("region", "")).to_lower()
		if key == school_id or key.contains(arch_key) or (not faction_id.is_empty() and key.contains(faction_id)) or (not region_id.is_empty() and key.contains(region_id)):
			return rec.duplicate(true)
	if key.contains("fire") or key.contains("pyromancy") or key.contains("pyromancer") or key.contains("ember_codex") or key.contains("cinder"):
		return (REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS["cinder_cult_pyromancer"] as Dictionary).duplicate(true)
	if key.contains("frost") or key.contains("cryomancy") or key.contains("rime_tome") or key.contains("rime_weaver") or key.contains("ironthorn"):
		return (REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS["frostpeak_rime_weaver"] as Dictionary).duplicate(true)
	if key.contains("lightning") or key.contains("stormcall") or key.contains("coil_folio") or key.contains("storm_artificer") or key.contains("copperanvil") or key.contains("dwarf"):
		return (REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS["copperanvil_storm_artificer"] as Dictionary).duplicate(true)
	if key.contains("nature") or key.contains("verdant") or key.contains("bloom_codex") or key.contains("archdruid") or key.contains("druid") or key.contains("silverwoods") or key.contains("emerald_bough"):
		return (REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS["silverwoods_archdruid"] as Dictionary).duplicate(true)
	if key.contains("shadow") or key.contains("umbral") or key.contains("eclipse") or key.contains("drow") or key.contains("underdark"):
		return (REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS["drow_eclipse_arcanist"] as Dictionary).duplicate(true)
	if key.contains("arcane") or key.contains("astral") or key.contains("starchart") or key.contains("silver_spire") or key.contains("archmage"):
		return (REGIONAL_ELEMENTAL_GRIMOIRE_LOADOUTS["silver_spire_archmage"] as Dictionary).duplicate(true)
	return {}


static func resolve_regional_sword_loadout(archetype: String) -> Dictionary:
	var key: String = archetype.strip_edges().to_lower()
	if key.is_empty():
		return {}
	if REGIONAL_SWORD_LOADOUTS.has(key):
		return (REGIONAL_SWORD_LOADOUTS[key] as Dictionary).duplicate(true)
	if key.contains("ironthorn") or key.contains("frostbite") or key.contains("broadsword") or key.contains("antler_quillon"):
		return (REGIONAL_SWORD_LOADOUTS["ironthorn_frostbite_warden"] as Dictionary).duplicate(true)
	for arch_key: String in REGIONAL_SWORD_LOADOUTS.keys():
		var rec: Dictionary = REGIONAL_SWORD_LOADOUTS[arch_key] as Dictionary
		var faction_id: String = str(rec.get("faction", "")).to_lower()
		var region_id: String = str(rec.get("region", "")).to_lower()
		if key.contains(arch_key) or (not faction_id.is_empty() and key.contains(faction_id)) or (not region_id.is_empty() and key.contains(region_id)):
			return rec.duplicate(true)
	if key.contains("copperanvil") or key.contains("dwarf") or key.contains("gladius") or key.contains("shortsword") or key.contains("leaf_blade"):
		return (REGIONAL_SWORD_LOADOUTS["copperanvil_gladius_legionnaire"] as Dictionary).duplicate(true)
	if key.contains("sunspire") or key.contains("sultanate") or key.contains("shamshir") or key.contains("saber") or key.contains("cavalier") or key.contains("desert"):
		return (REGIONAL_SWORD_LOADOUTS["sunspire_crescent_cavalier"] as Dictionary).duplicate(true)
	if key.contains("silverwoods") or key.contains("emerald_bough") or key.contains("estoc") or key.contains("rapier") or key.contains("moonleaf") or key.contains("elf"):
		return (REGIONAL_SWORD_LOADOUTS["silverwoods_moonleaf_duelist"] as Dictionary).duplicate(true)
	if key.contains("greyharbor") or key.contains("admiral") or key.contains("basket_cutlass") or key.contains("cutlass") or key.contains("sailor") or key.contains("naval"):
		return (REGIONAL_SWORD_LOADOUTS["greyharbor_admiral_captain"] as Dictionary).duplicate(true)
	if key.contains("morningstar") or key.contains("dawnbreaker") or key.contains("arming_sword") or key.contains("sunburst"):
		return (REGIONAL_SWORD_LOADOUTS["morningstar_dawnbreaker_knight"] as Dictionary).duplicate(true)
	return {}


static func resolve_regional_mace_loadout(archetype: String) -> Dictionary:
	var key: String = archetype.strip_edges().to_lower()
	if key.is_empty():
		return {}
	if REGIONAL_MACE_LOADOUTS.has(key):
		return (REGIONAL_MACE_LOADOUTS[key] as Dictionary).duplicate(true)
	if key.contains("ironthorn") or key.contains("glacier_spiked") or key.contains("glacier_warden") or key.contains("glacier_morningstar") or key.contains("spiked_morningstar"):
		return (REGIONAL_MACE_LOADOUTS["ironthorn_glacier_warden"] as Dictionary).duplicate(true)
	for arch_key: String in REGIONAL_MACE_LOADOUTS.keys():
		var rec: Dictionary = REGIONAL_MACE_LOADOUTS[arch_key] as Dictionary
		var faction_id: String = str(rec.get("faction", "")).to_lower()
		var region_id: String = str(rec.get("region", "")).to_lower()
		if key.contains(arch_key) or (not faction_id.is_empty() and key.contains(faction_id)) or (not region_id.is_empty() and key.contains(region_id)):
			return rec.duplicate(true)
	if key.contains("copperanvil") or key.contains("dwarf") or key.contains("forge_warhammer") or key.contains("crowbeak") or key.contains("hearth_breaker") or key.contains("warhammer"):
		return (REGIONAL_MACE_LOADOUTS["copperanvil_hearth_breaker"] as Dictionary).duplicate(true)
	if key.contains("sunspire") or key.contains("sultanate") or key.contains("solar_lotus") or key.contains("lotus_scepter") or key.contains("solar_vizier") or key.contains("scepter") or key.contains("desert"):
		return (REGIONAL_MACE_LOADOUTS["sunspire_solar_vizier"] as Dictionary).duplicate(true)
	if key.contains("silverwoods") or key.contains("emerald_bough") or key.contains("shillelagh") or key.contains("ironwood") or key.contains("thorn_druid") or key.contains("druid") or key.contains("elf"):
		return (REGIONAL_MACE_LOADOUTS["silverwoods_thorn_druid"] as Dictionary).duplicate(true)
	if key.contains("greyharbor") or key.contains("belaying_maul") or key.contains("belaying") or key.contains("boarding_maul") or key.contains("deck_bosun") or key.contains("bosun") or key.contains("sailor") or key.contains("naval"):
		return (REGIONAL_MACE_LOADOUTS["greyharbor_deck_bosun"] as Dictionary).duplicate(true)
	if key.contains("morningstar") or key.contains("flanged_mace") or key.contains("sun_paladin") or key.contains("sunburst_flanged") or key.contains("paladin") or key.contains("mace"):
		return (REGIONAL_MACE_LOADOUTS["morningstar_sun_paladin"] as Dictionary).duplicate(true)
	return {}


func _find_or_create_monster_weapon_socket(actor_node: Node3D, side: String = "R") -> Node3D:
	var socket_name: String = "MonsterWeaponSocket_%s" % side
	var existing: Node = actor_node.find_child(socket_name, true, false)
	if existing is Node3D and is_instance_valid(existing):
		return existing as Node3D
	var skels: Array[Node] = actor_node.find_children("*", "Skeleton3D", true, false)
	if not skels.is_empty() and skels[0] is Skeleton3D:
		var skel: Skeleton3D = skels[0] as Skeleton3D
		var candidates: Array[String] = []
		if side == "R":
			candidates = ["hand.R", "RightHand", "Hand_R", "hand_r", "weapon_r", "wrist_r", "chest"]
		else:
			candidates = ["hand.L", "LeftHand", "Hand_L", "hand_l", "weapon_l", "wrist_l", "chest"]
		for bn: String in candidates:
			if skel.find_bone(bn) >= 0:
				var att := BoneAttachment3D.new()
				att.name = socket_name
				att.bone_name = bn
				skel.add_child(att)
				return att
	var fallback_names: Array[String] = []
	if side == "R":
		fallback_names = ["WeaponSocket_R", "Hand_R", "hand_r", "right_arm", "arm_r"]
	else:
		fallback_names = ["WeaponSocket_L", "Hand_L", "hand_l", "left_arm", "arm_l"]
	for fn: String in fallback_names:
		var found: Node = actor_node.find_child(fn, true, false)
		if found is Node3D and is_instance_valid(found):
			var anchor := Node3D.new()
			anchor.name = socket_name
			(found as Node3D).add_child(anchor)
			return anchor
	var anchor_fb := Node3D.new()
	anchor_fb.name = socket_name
	anchor_fb.position = Vector3(0.32 if side == "R" else -0.32, 0.92, 0.18)
	actor_node.add_child(anchor_fb)
	return anchor_fb


func _instantiate_armory_weapon_node(profile: Dictionary, secondary: bool = false) -> Dictionary:
	var glb_path: String = str(profile.get("glb_path", ""))
	var grip_v: Vector3 = SeedFpGripScript.vec3(profile.get("secondary_m" if secondary else "grip_m"), Vector3.ZERO)
	var axis_v: Vector3 = SeedFpGripScript.vec3(profile.get("secondary_axis_m" if secondary else "axis_m", profile.get("axis_m")), Vector3.UP)
	var face_v: Vector3 = SeedFpGripScript.vec3(profile.get("secondary_face_m" if secondary else "face_m", profile.get("face_m")), Vector3.BACK)
	var tip_raw: Variant = profile.get("secondary_tip_m" if secondary else "tip_m", [])
	var tip_v: Vector3 = SeedFpGripScript.vec3(tip_raw, Vector3.ZERO) if (tip_raw is Array and (tip_raw as Array).size() >= 3) else Vector3.ZERO
	var loaded_node: Node3D = null
	var source_tag: String = "headless_stub"
	if not glb_path.is_empty() and FileAccess.file_exists(glb_path):
		var raw_bytes: PackedByteArray = FileAccess.get_file_as_bytes(glb_path)
		if raw_bytes.size() >= MIN_GLB_HEADER_BYTES:
			var doc := GLTFDocument.new()
			var state := GLTFState.new()
			var base_dir: String = ProjectSettings.globalize_path(glb_path.get_base_dir())
			if doc.append_from_buffer(raw_bytes, base_dir, state) == OK:
				var generated: Node = doc.generate_scene(state)
				if generated is Node3D:
					loaded_node = generated as Node3D
					source_tag = "armory_glb"
				elif generated != null:
					generated.free()
	if loaded_node == null:
		loaded_node = Node3D.new()
		loaded_node.set_meta("headless_stub", true)
	loaded_node.name = "ArmoryWeapon_%s%s" % [str(profile.get("id", "weapon")), "_L" if secondary else "_R"]
	var basis: Basis = SeedFpGripScript.axes_basis(axis_v, face_v).inverse()
	loaded_node.transform = SeedFpGripScript.at_contact(basis, grip_v, Vector3.ZERO)
	loaded_node.set_meta("weapon_id", str(profile.get("id", "")))
	loaded_node.set_meta("glb_path", glb_path)
	loaded_node.set_meta("grip_m", grip_v)
	loaded_node.set_meta("tip_m", tip_v)
	loaded_node.set_meta("axis_m", axis_v)
	loaded_node.set_meta("combat_set", str(profile.get("combat_set", "")))
	loaded_node.set_meta("weapon_source", source_tag)
	return {
		"node": loaded_node,
		"source": source_tag,
		"grip_m": grip_v,
		"tip_m": tip_v,
		"axis_m": axis_v,
		"glb_path": glb_path,
	}


func mount_actor_weapon(
	actor_node: Node3D,
	weapon_id: String,
	combat_set: String = "",
	offhand_weapon_id: String = ""
) -> Dictionary:
	if actor_node == null or not is_instance_valid(actor_node):
		return {"ok": false, "reason": "invalid_actor_node"}
	var clean_id: String = weapon_id.strip_edges()
	if clean_id.is_empty():
		return {"ok": false, "reason": "empty_weapon_id"}
	var profile: Dictionary = SeedArmoryScript.profile(clean_id)
	if profile.is_empty():
		return {"ok": false, "reason": "unknown_armory_weapon", "weapon_id": clean_id}
	var eff_combat_set: String = combat_set.strip_edges()
	if eff_combat_set.is_empty():
		eff_combat_set = str(profile.get("combat_set", ""))
	var primary_side: String = "L" if str(profile.get("primary_side", "right")) == "left" else "R"
	var sock_main: Node3D = _find_or_create_monster_weapon_socket(actor_node, primary_side)
	for ch: Node in sock_main.get_children():
		if ch.name.begins_with("ArmoryWeapon_"):
			sock_main.remove_child(ch)
			ch.free()
	var main_inst: Dictionary = _instantiate_armory_weapon_node(profile, false)
	var main_node: Node3D = main_inst["node"] as Node3D
	sock_main.add_child(main_node)

	var offhand_mounted: String = ""
	var offhand_node: Node3D = null
	var other_side: String = "R" if primary_side == "L" else "L"
	if str(profile.get("kind", "")) == "dual_blades" and (profile.get("secondary_m", []) as Array).size() >= 3:
		var sock_off: Node3D = _find_or_create_monster_weapon_socket(actor_node, other_side)
		for ch: Node in sock_off.get_children():
			if ch.name.begins_with("ArmoryWeapon_"):
				sock_off.remove_child(ch)
				ch.free()
		var sec_inst: Dictionary = _instantiate_armory_weapon_node(profile, true)
		offhand_node = sec_inst["node"] as Node3D
		sock_off.add_child(offhand_node)
		offhand_mounted = clean_id
	elif not offhand_weapon_id.strip_edges().is_empty():
		var off_prof: Dictionary = SeedArmoryScript.profile(offhand_weapon_id.strip_edges())
		if not off_prof.is_empty():
			var sock_shd: Node3D = _find_or_create_monster_weapon_socket(actor_node, other_side)
			for ch: Node in sock_shd.get_children():
				if ch.name.begins_with("ArmoryWeapon_"):
					sock_shd.remove_child(ch)
					ch.free()
			var shd_inst: Dictionary = _instantiate_armory_weapon_node(off_prof, false)
			offhand_node = shd_inst["node"] as Node3D
			sock_shd.add_child(offhand_node)
			offhand_mounted = str(off_prof.get("id", ""))

	actor_node.set_meta("weapon_id", clean_id)
	actor_node.set_meta("offhand_weapon_id", offhand_mounted)
	actor_node.set_meta("combat_set", eff_combat_set)
	actor_node.set_meta("grip_m", main_inst["grip_m"])
	actor_node.set_meta("tip_m", main_inst["tip_m"])
	actor_node.set_meta("weapon_axis_m", main_inst["axis_m"])
	actor_node.set_meta("weapon_glb_path", main_inst["glb_path"])
	actor_node.set_meta("weapon_source", main_inst["source"])

	var anim_v: Variant = actor_node.get_meta("animator", null)
	if anim_v != null and is_instance_valid(anim_v) and anim_v is Object:
		(anim_v as Object).set_meta("active_combat_set", eff_combat_set)
		(anim_v as Object).set_meta("active_weapon_id", clean_id)
		(anim_v as Object).set_meta("active_offhand_weapon_id", offhand_mounted)

	return {
		"ok": true,
		"weapon_id": clean_id,
		"offhand_weapon_id": offhand_mounted,
		"combat_set": eff_combat_set,
		"glb_path": str(main_inst["glb_path"]),
		"grip_m": main_inst["grip_m"],
		"tip_m": main_inst["tip_m"],
		"source": str(main_inst["source"]),
		"node": main_node,
		"offhand_node": offhand_node,
	}


func spawn_camp_roster_member(
	camp_meta: Dictionary,
	member_spec: Dictionary,
	hydrator: SeedAssetHydrator = null
) -> Dictionary:
	var camp_id: String = str(camp_meta.get("camp_id", "")).strip_edges()
	var actor_id: String = str(member_spec.get("actor_id", "")).strip_edges()
	if actor_id.is_empty():
		return {}
	var sp_tok: String = str(member_spec.get("species", "goblin_scavenger"))
	var cat_info: Dictionary = CAMP_SPECIES_TO_CATALOG.get(sp_tok, CAMP_SPECIES_TO_CATALOG["goblin_scavenger"]) as Dictionary
	var camp_role: String = str(member_spec.get("role", "grunt"))
	var tier_str: String = str(member_spec.get("tier", "T0"))
	var danger_tier: int = int(camp_meta.get("danger_tier", 2))
	var lair_tier: String = str(camp_meta.get("lair_tier", "T2_camp"))
	var fam_id: String = str(cat_info.get("family_id", "goblin"))
	var wp_req: String = str(member_spec.get("weapon_id", ""))
	var cs_req: String = str(member_spec.get("combat_set", ""))
	var wp_res: Dictionary = resolve_monster_weapon_profile(fam_id, tier_str, camp_role)
	if wp_req.is_empty():
		wp_req = str(wp_res.get("weapon_id", ""))
	if cs_req.is_empty():
		cs_req = str(wp_res.get("combat_set", ""))
	var off_req: String = str(member_spec.get("offhand_weapon_id", ""))
	if off_req.is_empty() and cs_req == "sword_shield":
		off_req = str(wp_res.get("offhand_weapon_id", ""))
	var anchor_pos: Vector3 = _vec3_from_variant(member_spec.get("anchor_pos", camp_meta.get("center", Vector3.ZERO)))
	var camp_domain: String = str(camp_meta.get("habitat_domain", "land")).strip_edges().to_lower()
	anchor_pos = resolve_habitat_position(anchor_pos, {"habitat_domain": camp_domain, "archetype": str(cat_info.get("archetype", "biped"))}, true)
	var hp_scale: float = 1.0 + float(maxi(0, danger_tier - 1)) * 0.14
	var rank_id: String = str(member_spec.get("rank_id", "normal"))
	var camp_biome_id: String = str(camp_meta.get("biome_id", "wildflower_meadow"))
	var camp_sub_biome_id: String = str(camp_meta.get("sub_biome_id", resolve_sub_biome_for_id(camp_biome_id)))
	var camp_respawn_cd: float = float(camp_meta.get("respawn_cooldown_s", get_ecology_tuning().get("default_respawn_cooldown_s", 90.0)))
	var faction_norm: String = normalize_hostile_faction_id(str(camp_meta.get("faction_id", camp_meta.get("faction", fam_id))), fam_id)
	var ssot_mob_prof: Dictionary = get_hostile_mob_profile_for_faction(str(camp_meta.get("hostile_mob_profile_id", faction_norm)))
	var ssot_profile_id: String = str(ssot_mob_prof.get("faction_id", ""))
	var ssot_rig_domain: String = str(ssot_mob_prof.get("rig_domain", "creature_bespoke"))
	var ssot_allow_v7: bool = bool(ssot_mob_prof.get("allow_v7_human_rig", false)) and ssot_profile_id == "bandit_hideout"
	if not ssot_allow_v7:
		ssot_rig_domain = "creature_bespoke"
	var lair_role_norm: String = _normalize_lair_garrison_role(str(member_spec.get("lair_role", camp_role)))
	var lair_center_v: Vector3 = _vec3_from_variant(camp_meta.get("lair_center", camp_meta.get("center", anchor_pos)))
	var hearth_pos_v: Vector3 = _vec3_from_variant(camp_meta.get("hearth_pos", camp_meta.get("campfire_pos", lair_center_v)))
	var patrol_route_v: Array = member_spec.get("patrol_route", camp_meta.get("patrol_route", [])) as Array if (member_spec.get("patrol_route", camp_meta.get("patrol_route", [])) is Array) else []
	var is_noct_camp: bool = str(camp_meta.get("diurnal_type", "diurnal")) == "nocturnal" or faction_norm in ["undead", "giant_spiders_insects"]
	var spec: Dictionary = {
		"id": actor_id,
		"entry_id": str(cat_info.get("entry_id", "cfam_goblin_camp_scavenger")),
		"name_zh": str(cat_info.get("name_zh", sp_tok)),
		"zone": camp_id,
		"biome_id": camp_biome_id,
		"sub_biome_id": camp_sub_biome_id,
		"habitat_domain": camp_domain,
		"family_id": fam_id,
		"species_id": sp_tok,
		"archetype": str(cat_info.get("archetype", "biped")),
		"disposition": "hostile",
		"nocturnal": is_noct_camp,
		"time_window": "nocturnal" if is_noct_camp else "any",
		"respawn_cooldown_s": camp_respawn_cd,
		"rank_id": rank_id,
		"rank": rank_id.capitalize(),
		"combat_role_id": camp_role,
		"camp_id": camp_id,
		"lair_id": camp_id,
		"faction_id": faction_norm,
		"hostile_mob_profile_id": ssot_profile_id,
		"rig_domain": ssot_rig_domain,
		"allow_v7_human_rig": ssot_allow_v7,
		"progression_contract": str(ssot_mob_prof.get("progression_contract", "SeedRpgProgressionV2")),
		"lair_center": lair_center_v,
		"hearth_pos": hearth_pos_v,
		"lair_role": lair_role_norm,
		"patrol_route": patrol_route_v,
		"camp_role": camp_role,
		"lair_tier": lair_tier,
		"danger_tier": danger_tier,
		"weapon_id": wp_req,
		"offhand_weapon_id": off_req,
		"combat_set": cs_req,
		"is_commander": bool(member_spec.get("is_commander", camp_role in ["chief", "alpha", "lord", "captain", "den_mother"])),
		"pack_group": camp_id,
		"can_pack_call": camp_role in ["horn_blower", "drummer", "chief", "alpha", "lookout", "sentry"] or lair_role_norm == "sentry",
		"pack_call_primitive": "monster_alarm_horn" if camp_role in ["horn_blower", "lookout", "sentry"] else ("celebrate_beat" if camp_role == "drummer" else "pack_howl"),
		"pos": anchor_pos,
		"roam_radius": maxf(8.0, float(camp_meta.get("footprint_radius_m", 16.0)) * 0.85),
		"aggro_radius": maxf(18.0, float(camp_meta.get("alarm_radius_m", 46.0)) * 0.55),
		"move_speed": 3.5 if fam_id in ["goblin", "kobold", "wolf", "gnoll"] else 2.9,
		"max_hp": snappedf(float(cat_info.get("max_hp", 75.0)) * hp_scale, 1.0),
		"atk": snappedf(14.0 + float(danger_tier) * 4.5 + (8.0 if rank_id in ["elite", "boss"] else 0.0), 0.5),
		"eco_primitives": ["monster_sentry_scan", "monster_campfire_gather", "monster_raid_march", "prowl", "idle"],
		"initial_primitive": "monster_sentry_scan" if lair_role_norm == "sentry" else ("monster_campfire_gather" if lair_role_norm == "hearth" else "monster_raid_march"),
		"_camp_meta_ref": camp_meta.duplicate(true),
		"_camp_member_spec": member_spec.duplicate(true),
	}
	var rec: Dictionary = register_creature_from_spec(hydrator, spec)
	if not rec.is_empty() and not camp_id.is_empty():
		var camp_center: Vector3 = resolve_habitat_position(lair_center_v, {"habitat_domain": camp_domain}, true)
		var tier_num: int = _parse_lair_tier_number(lair_tier, int(camp_meta.get("lair_tier_num", 0)))
		if not _camp_runtime_meta.has(camp_id):
			_camp_runtime_meta[camp_id] = {
				"camp_id": camp_id,
				"lair_id": camp_id,
				"faction_id": faction_norm,
				"species_id": fam_id,
				"lair_tier": tier_num,
				"center": camp_center,
				"lair_center": camp_center,
				"hearth_pos": hearth_pos_v,
				"alarm_radius_m": maxf(24.0, float(camp_meta.get("alarm_radius_m", 46.0))),
				"footprint_radius_m": maxf(12.0, float(camp_meta.get("footprint_radius_m", 18.0))),
				"weapon_rack_pos": _vec3_from_variant(camp_meta.get("weapon_rack_pos", camp_center + Vector3(2.0, 0.0, 0.0))),
				"burrow_entry_pos": _vec3_from_variant(camp_meta.get("burrow_entry_pos", camp_center + Vector3(-2.5, 0.0, 0.0))),
				"water_edge_pos": _vec3_from_variant(camp_meta.get("water_edge_pos", camp_center + Vector3(6.0, 0.0, 4.0))),
				"web_hollow_pos": _vec3_from_variant(camp_meta.get("web_hollow_pos", camp_center + Vector3(-4.0, 0.0, 3.0))),
				"patrol_anchors_world": (camp_meta.get("patrol_anchors_world", []) as Array).duplicate(true) if camp_meta.get("patrol_anchors_world", null) is Array else [],
				"patrol_route": patrol_route_v.duplicate(true),
				"state": str(camp_meta.get("state", "calm_routine")),
				"alarm_active": false,
				"alarm_timer_s": 0.0,
				"alarm_origin": camp_center,
				"alarm_caller_id": "",
				"alarm_rally_count": 0,
				"commander_id": actor_id if bool(rec.get("is_commander", false)) else "",
				"commander_alive": bool(rec.get("is_commander", false)),
				"member_ids": [actor_id],
				"elapsed_alarm_s": 0.0,
				"initial_member_count": 1,
				"last_decision": {},
			}
		else:
			var cm: Dictionary = _camp_runtime_meta[camp_id] as Dictionary
			cm["initial_member_count"] = maxi(int(cm.get("initial_member_count", 0)) + 1, 1)
			var mids: Array = cm.get("member_ids", []) as Array
			if not mids.has(actor_id):
				mids.append(actor_id)
				cm["member_ids"] = mids
			if bool(rec.get("is_commander", false)):
				cm["commander_id"] = actor_id
				cm["commander_alive"] = true
	return rec


static func is_bespoke_monster_species(spec_or_id: Variant) -> bool:
	var tokens: PackedStringArray = PackedStringArray()
	if spec_or_id is String:
		tokens.append((spec_or_id as String).strip_edges().to_lower())
	elif spec_or_id is Dictionary:
		var d: Dictionary = spec_or_id as Dictionary
		if str(d.get("disposition", "")).strip_edges().to_lower() == "hostile":
			return true
		for k: String in ["species_id", "family_id", "entry_id", "faction_id", "race_id", "id"]:
			var v: String = str(d.get(k, "")).strip_edges().to_lower()
			if not v.is_empty():
				tokens.append(v)
	var joined: String = " ".join(tokens)
	if joined.is_empty():
		return false
	for seg: String in joined.replace("-", "_").replace(" ", "_").split("_", false):
		if seg == "orc" or seg == "orcs" or seg == "imp" or seg == "imps":
			if not joined.contains("half_orc") and not joined.contains("halforc"):
				return true
	for tok: String in BESPOKE_MONSTER_SPECIES_TOKENS:
		if tok == "orc":
			continue
		if joined.contains(tok):
			return true
	return false


static func resolve_monster_rig_route(spec_or_id: Variant) -> String:
	return RIG_ROUTE_BESPOKE_SPECIES if is_bespoke_monster_species(spec_or_id) else RIG_ROUTE_V7_HUMAN


static func normalize_hostile_faction_id(raw_faction: String, fallback_species: String = "") -> String:
	var clean: String = raw_faction.strip_edges().to_lower()
	if LAIR_FACTION_ALIASES.has(clean):
		return str(LAIR_FACTION_ALIASES[clean])
	for k: String in LAIR_FACTION_ALIASES.keys():
		if not clean.is_empty() and clean.contains(k):
			return str(LAIR_FACTION_ALIASES[k])
	var fb: String = fallback_species.strip_edges().to_lower()
	if LAIR_FACTION_ALIASES.has(fb):
		return str(LAIR_FACTION_ALIASES[fb])
	for k2: String in LAIR_FACTION_ALIASES.keys():
		if not fb.is_empty() and fb.contains(k2):
			return str(LAIR_FACTION_ALIASES[k2])
	return "goblins"


static func _normalize_lair_garrison_role(raw_role: String) -> String:
	var r: String = raw_role.strip_edges().to_lower()
	if r in ["sentry", "lookout", "horn_blower", "drummer", "watch", "gate_guard", "ambusher"]:
		return "sentry"
	if r in ["hearth", "chief", "alpha", "shaman", "den_mother", "lord", "captain", "campfire", "cook", "rest"]:
		return "hearth"
	return "patrol"


func bind_monster_lair(
	lair_meta: Dictionary,
	hydrator: SeedAssetHydrator = null
) -> Dictionary:
	var lair_id: String = str(lair_meta.get("lair_id", lair_meta.get("camp_id", ""))).strip_edges()
	if lair_id.is_empty():
		return {"ok": false, "error": "empty_lair_id"}
	if hydrator != null:
		_cached_hydrator = hydrator
	var eff_hyd: SeedAssetHydrator = hydrator if hydrator != null else (_cached_hydrator if _cached_hydrator != null else SeedAssetHydrator.new())
	_cached_hydrator = eff_hyd

	var raw_fac: String = str(lair_meta.get("faction_id", lair_meta.get("lair_faction_id", lair_meta.get("faction", "goblins"))))
	var faction_id: String = normalize_hostile_faction_id(raw_fac, str(lair_meta.get("species_id", "")))
	var profile: Dictionary = HOSTILE_FACTION_PROFILES.get(faction_id, HOSTILE_FACTION_PROFILES["goblins"]) as Dictionary
	var ssot_mob_prof: Dictionary = get_hostile_mob_profile_for_faction(raw_fac if not raw_fac.strip_edges().is_empty() else faction_id)
	var ssot_profile_id: String = str(ssot_mob_prof.get("faction_id", str(profile.get("template_faction_id", raw_fac))))
	var ssot_allow_v7: bool = bool(ssot_mob_prof.get("allow_v7_human_rig", false)) and ssot_profile_id == "bandit_hideout"
	var ssot_rig_domain: String = str(ssot_mob_prof.get("rig_domain", "creature_bespoke")) if ssot_allow_v7 else "creature_bespoke"
	var lair_center: Vector3 = _vec3_from_variant(lair_meta.get("lair_center", lair_meta.get("center", Vector3.ZERO)))
	var footprint_r: float = maxf(12.0, float(lair_meta.get("footprint_radius_m", 18.0)))
	var alarm_r: float = maxf(24.0, float(lair_meta.get("alarm_radius_m", 38.0)))
	var hearth_pos: Vector3 = _vec3_from_variant(lair_meta.get("hearth_pos", lair_meta.get("campfire_pos", lair_center)))
	var water_edge_pos: Vector3 = _vec3_from_variant(lair_meta.get("water_edge_pos", lair_center + Vector3(footprint_r * 0.55, 0.0, footprint_r * 0.35)))
	var web_hollow_pos: Vector3 = _vec3_from_variant(lair_meta.get("web_hollow_pos", lair_center + Vector3(-footprint_r * 0.45, 0.0, footprint_r * 0.35)))

	# Normalize patrol_anchors_world prioritizing graded_world_pos on the camp terrace floor.
	var patrol_anchors_norm: Array[Dictionary] = []
	var patrol_route: Array[Vector3] = []
	var raw_anchors: Variant = lair_meta.get("patrol_anchors_world", [])
	if raw_anchors is Array:
		for pa_v: Variant in (raw_anchors as Array):
			if not (pa_v is Dictionary):
				continue
			var pa: Dictionary = (pa_v as Dictionary).duplicate(true)
			var anchor_pos: Vector3 = _vec3_from_variant(pa.get("graded_world_pos", pa.get("world_pos", lair_center)))
			pa["graded_world_pos"] = anchor_pos
			patrol_anchors_norm.append(pa)
			patrol_route.append(anchor_pos)
	var raw_route: Variant = lair_meta.get("patrol_route", [])
	if raw_route is Array and not (raw_route as Array).is_empty():
		patrol_route.clear()
		for wp_v: Variant in (raw_route as Array):
			patrol_route.append(_vec3_from_variant(wp_v))
	if patrol_route.size() < 3:
		for k_wp: int in range(4):
			var ang: float = TAU * float(k_wp) / 4.0 + 0.35
			patrol_route.append(lair_center + Vector3(cos(ang) * (footprint_r * 0.85), 0.0, sin(ang) * (footprint_r * 0.85)))

	var tier_num: int = _parse_lair_tier_number(lair_meta.get("lair_tier", "T2_camp"), int(lair_meta.get("lair_tier_num", 0)))
	var lair_state: Dictionary = {
		"camp_id": lair_id,
		"lair_id": lair_id,
		"faction_id": faction_id,
		"hostile_mob_profile_id": ssot_profile_id,
		"rig_domain": ssot_rig_domain,
		"allow_v7_human_rig": ssot_allow_v7,
		"camp_behavior_profile": str(ssot_mob_prof.get("camp_behavior_profile", str(profile.get("behavior_mode", "pack_swarm_skittish")))),
		"alarm_horn_enabled": bool(ssot_mob_prof.get("alarm_horn_enabled", true)),
		"night_activity_bias": str(ssot_mob_prof.get("night_activity_bias", "diurnal")),
		"progression_contract": str(ssot_mob_prof.get("progression_contract", "SeedRpgProgressionV2")),
		"template_faction_id": str(profile.get("template_faction_id", raw_fac)),
		"behavior_mode": str(profile.get("behavior_mode", "pack_swarm_skittish")),
		"nocturnal_mode": str(profile.get("nocturnal_mode", "diurnal_camp")),
		"alarm_cue": str(profile.get("alarm_cue", "monster_alarm_horn")),
		"species_id": str(profile.get("family_id", "goblin")),
		"lair_tier": tier_num,
		"danger_tier": int(lair_meta.get("danger_tier", 2)),
		"biome_id": str(lair_meta.get("biome_id", "wildflower_meadow")),
		"center": lair_center,
		"lair_center": lair_center,
		"hearth_pos": hearth_pos,
		"water_edge_pos": water_edge_pos,
		"web_hollow_pos": web_hollow_pos,
		"footprint_radius_m": footprint_r,
		"alarm_radius_m": alarm_r,
		"weapon_rack_pos": _vec3_from_variant(lair_meta.get("weapon_rack_pos", lair_center + Vector3(2.2, 0.0, 0.0))),
		"burrow_entry_pos": _vec3_from_variant(lair_meta.get("burrow_entry_pos", lair_center + Vector3(-2.5, 0.0, 0.0))),
		"patrol_anchors_world": patrol_anchors_norm,
		"patrol_route": patrol_route,
		"state": "calm_routine",
		"alarm_active": false,
		"alarm_timer_s": 0.0,
		"alarm_origin": lair_center,
		"alarm_caller_id": "",
		"alarm_rally_count": 0,
		"commander_id": "",
		"commander_alive": false,
		"member_ids": [],
		"elapsed_alarm_s": 0.0,
		"initial_member_count": 0,
		"last_decision": {},
	}
	_camp_runtime_meta[lair_id] = lair_state
	_spatial_scratch_dirty = true

	var spawned_ids: Array[String] = []
	var should_spawn: bool = bool(lair_meta.get("spawn_garrison", true))
	if should_spawn:
		var roster_in: Array = []
		if lair_meta.get("roster", null) is Array and not (lair_meta["roster"] as Array).is_empty():
			roster_in = lair_meta["roster"] as Array
		elif ssot_mob_prof.get("squad_roles", null) is Array and not (ssot_mob_prof["squad_roles"] as Array).is_empty():
			for sr_v: Variant in (ssot_mob_prof["squad_roles"] as Array):
				if sr_v is Dictionary:
					var sr: Dictionary = sr_v as Dictionary
					var sp_tok_s: String = str(sr.get("species_token", ""))
					if not sp_tok_s.is_empty() and CAMP_SPECIES_TO_CATALOG.has(sp_tok_s):
						var w_list: Array = sr.get("weapon_ids", []) as Array
						roster_in.append({
							"species": sp_tok_s,
							"role": str(sr.get("role", "raider")),
							"lair_role": str(sr.get("lair_role", "patrol")),
							"tier": "T2" if bool(sr.get("is_commander", false)) else "T1",
							"rank_id": "elite" if bool(sr.get("is_commander", false)) else "normal",
							"weapon_id": str(w_list[0]) if not w_list.is_empty() else "",
							"offhand_weapon_id": str(w_list[1]) if w_list.size() > 1 else "",
							"is_commander": bool(sr.get("is_commander", false)),
						})
		if roster_in.is_empty():
			roster_in = profile.get("default_roster", []) as Array
		var camp_spawn_meta: Dictionary = lair_meta.duplicate(true)
		camp_spawn_meta["camp_id"] = lair_id
		camp_spawn_meta["lair_id"] = lair_id
		camp_spawn_meta["faction_id"] = faction_id
		camp_spawn_meta["hostile_mob_profile_id"] = ssot_profile_id
		camp_spawn_meta["center"] = lair_center
		camp_spawn_meta["lair_center"] = lair_center
		camp_spawn_meta["hearth_pos"] = hearth_pos
		camp_spawn_meta["water_edge_pos"] = water_edge_pos
		camp_spawn_meta["web_hollow_pos"] = web_hollow_pos
		camp_spawn_meta["footprint_radius_m"] = footprint_r
		camp_spawn_meta["alarm_radius_m"] = alarm_r
		camp_spawn_meta["patrol_anchors_world"] = patrol_anchors_norm
		camp_spawn_meta["patrol_route"] = patrol_route

		for idx: int in range(roster_in.size()):
			var r_v: Variant = roster_in[idx]
			if not (r_v is Dictionary):
				continue
			var m_spec: Dictionary = (r_v as Dictionary).duplicate(true)
			var m_role_raw: String = str(m_spec.get("role", "grunt"))
			var lair_role: String = _normalize_lair_garrison_role(str(m_spec.get("lair_role", m_role_raw)))
			m_spec["lair_role"] = lair_role
			if not m_spec.has("actor_id") or str(m_spec["actor_id"]).strip_edges().is_empty():
				m_spec["actor_id"] = "%s_%s_%02d" % [lair_id, lair_role, idx]
			if not m_spec.has("anchor_pos"):
				if lair_role == "sentry" and not patrol_anchors_norm.is_empty():
					var pa_sel: Dictionary = patrol_anchors_norm[idx % patrol_anchors_norm.size()]
					m_spec["anchor_pos"] = pa_sel.get("graded_world_pos", lair_center + Vector3(0.0, 0.0, footprint_r * 0.65))
				elif lair_role == "hearth":
					var h_ang: float = float(idx) * 1.45
					m_spec["anchor_pos"] = hearth_pos + Vector3(cos(h_ang) * 2.2, 0.0, sin(h_ang) * 2.2)
				else:
					m_spec["anchor_pos"] = patrol_route[idx % patrol_route.size()]
			if faction_id == "lizardfolk" and lair_role == "sentry" and not (r_v as Dictionary).has("anchor_pos"):
				m_spec["anchor_pos"] = water_edge_pos
			elif faction_id == "giant_spiders_insects" and lair_role == "sentry" and not (r_v as Dictionary).has("anchor_pos"):
				m_spec["anchor_pos"] = web_hollow_pos
			var rec: Dictionary = spawn_camp_roster_member(camp_spawn_meta, m_spec, eff_hyd)
			if not rec.is_empty():
				spawned_ids.append(str(rec["id"]))

	# Re-ground lair garrison and nearby resting creatures onto active lair earthworks
	if has_ground_sampler() or _lair_floor_sampler.is_valid():
		var reground_r: float = footprint_r + 16.0
		var center_xz := Vector2(lair_center.x, lair_center.z)
		for c_near: Dictionary in _creatures:
			if str(c_near.get("lair_id", "")) == lair_id:
				_reground_creature_record(c_near, true)
			else:
				var cp_v: Variant = c_near.get("world_pos", null)
				if cp_v is Vector3 and Vector2((cp_v as Vector3).x, (cp_v as Vector3).z).distance_to(center_xz) <= reground_r:
					_reground_creature_record(c_near, true)

	return {
		"ok": true,
		"lair_id": lair_id,
		"faction_id": faction_id,
		"hostile_mob_profile_id": ssot_profile_id,
		"rig_domain": ssot_rig_domain,
		"allow_v7_human_rig": ssot_allow_v7,
		"member_ids": spawned_ids,
		"member_count": spawned_ids.size(),
		"patrol_route_count": patrol_route.size(),
		"hearth_pos": hearth_pos,
		"lair_center": lair_center,
	}


func attach_monster_to_lair(
	creature_id: String,
	lair_id: String,
	lair_role: String = "",
	anchor_pos: Variant = null
) -> bool:
	var cid: String = creature_id.strip_edges()
	var lid: String = lair_id.strip_edges()
	if cid.is_empty() or lid.is_empty() or not _creature_index.has(cid) or not _camp_runtime_meta.has(lid):
		return false
	var rec: Dictionary = _creature_index[cid] as Dictionary
	var lmeta: Dictionary = _camp_runtime_meta[lid] as Dictionary
	var eff_role: String = _normalize_lair_garrison_role(lair_role if not lair_role.is_empty() else str(rec.get("lair_role", rec.get("camp_role", "patrol"))))
	rec["camp_id"] = lid
	rec["lair_id"] = lid
	rec["faction_id"] = str(lmeta.get("faction_id", normalize_hostile_faction_id(str(rec.get("family_id", "")))))
	rec["lair_center"] = lmeta.get("lair_center", lmeta.get("center", Vector3.ZERO))
	rec["hearth_pos"] = lmeta.get("hearth_pos", rec["lair_center"])
	rec["lair_role"] = eff_role
	rec["patrol_route"] = (lmeta.get("patrol_route", []) as Array).duplicate(true)
	rec["pack_group"] = lid
	if anchor_pos != null:
		var ap: Vector3 = _vec3_from_variant(anchor_pos)
		rec["home_pos"] = ap
		rec["world_pos"] = ap
		var n: Node3D = rec.get("node", null) as Node3D
		if n != null and is_instance_valid(n):
			n.position = ap
		var l_anim: Variant = rec.get("animator", null)
		if l_anim != null and is_instance_valid(l_anim):
			l_anim.set("_base_root_pos", ap)
	var mids: Array = lmeta.get("member_ids", []) as Array
	if not mids.has(cid):
		mids.append(cid)
		lmeta["member_ids"] = mids
		lmeta["initial_member_count"] = maxi(int(lmeta.get("initial_member_count", 0)), mids.size())
	if bool(rec.get("is_commander", false)):
		lmeta["commander_id"] = cid
		lmeta["commander_alive"] = bool(rec.get("alive", true))
	var rn: Node3D = rec.get("node", null) as Node3D
	if rn != null and is_instance_valid(rn):
		rn.set_meta("lair_id", lid)
		rn.set_meta("faction_id", str(rec["faction_id"]))
		rn.set_meta("lair_role", eff_role)
	return true


func _prune_web_anchors_for_actor(actor_id: String) -> int:
	var aid: String = actor_id.strip_edges()
	if aid.is_empty() or _active_web_anchors.is_empty():
		return 0
	var removed: int = 0
	for idx: int in range(_active_web_anchors.size() - 1, -1, -1):
		var rec: Dictionary = _active_web_anchors[idx]
		if str(rec.get("actor_id", "")) != aid:
			continue
		var node_v: Variant = rec.get("node", null)
		if node_v is Node and is_instance_valid(node_v):
			var n: Node = node_v as Node
			if n.get_parent() != null:
				n.get_parent().remove_child(n)
			n.free()
		_active_web_anchors.remove_at(idx)
		removed += 1
	return removed


func unbind_monster_lair(lair_id: String, despawn_members: bool = false) -> bool:
	var lid: String = lair_id.strip_edges()
	if lid.is_empty() or not _camp_runtime_meta.has(lid):
		return false
	var lmeta: Dictionary = _camp_runtime_meta[lid] as Dictionary
	var mids: Array = (lmeta.get("member_ids", []) as Array).duplicate()
	if despawn_members:
		for mid_v: Variant in mids:
			var mid_s: String = str(mid_v)
			_prune_web_anchors_for_actor(mid_s)
			despawn_camp_roster_member(mid_s)
	else:
		for mid_v: Variant in mids:
			var mid_s: String = str(mid_v)
			if not _creature_index.has(mid_s):
				continue
			var mrec: Dictionary = _creature_index[mid_s] as Dictionary
			mrec["lair_id"] = ""
			mrec["camp_id"] = ""
			mrec["lair_role"] = ""
			mrec["camp_role"] = ""
			var mnode: Node3D = mrec.get("node", null) as Node3D
			if mnode != null and is_instance_valid(mnode):
				mnode.set_meta("lair_id", "")
				mnode.set_meta("camp_id", "")
				mnode.set_meta("lair_role", "")
				mnode.set_meta("camp_role", "")
	_camp_runtime_meta.erase(lid)
	_spatial_scratch_dirty = true
	monster_lair_unbound.emit(lid, despawn_members)
	return true


func get_monster_lair_state(lair_id: String) -> Dictionary:
	var lid: String = lair_id.strip_edges()
	if not _camp_runtime_meta.has(lid):
		return {}
	return (_camp_runtime_meta[lid] as Dictionary).duplicate(true)


func get_bound_monster_lairs() -> Dictionary:
	var out: Dictionary = {}
	for k_v: Variant in _camp_runtime_meta.keys():
		out[str(k_v)] = (_camp_runtime_meta[k_v] as Dictionary).duplicate(true)
	return out


func drain_monster_predation_events() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for ev: Dictionary in _monster_predation_events:
		out.append(ev.duplicate(true))
	_monster_predation_events.clear()
	return out


func get_monster_ecology_telemetry() -> Dictionary:
	var faction_counts: Dictionary = {}
	var role_counts: Dictionary = {"sentry": 0, "hearth": 0, "patrol": 0}
	var v7_violations: int = 0
	var bespoke_rig_count: int = 0
	for c: Dictionary in _creatures:
		if str(c.get("disposition", "passive")) != "hostile":
			continue
		var fac: String = str(c.get("faction_id", ""))
		if not fac.is_empty():
			faction_counts[fac] = int(faction_counts.get(fac, 0)) + 1
		var lr: String = str(c.get("lair_role", ""))
		if role_counts.has(lr):
			role_counts[lr] = int(role_counts[lr]) + 1
		if bool(c.get("uses_v7_human_rig", false)) or str(c.get("rig_route", RIG_ROUTE_BESPOKE_SPECIES)) != RIG_ROUTE_BESPOKE_SPECIES:
			v7_violations += 1
		else:
			bespoke_rig_count += 1
	_monster_ecology_stats["v7_human_rig_violations"] = v7_violations
	var res: Dictionary = _monster_ecology_stats.duplicate(true)
	res["bound_lair_count"] = _camp_runtime_meta.size()
	res["faction_counts"] = faction_counts
	res["role_counts"] = role_counts
	res["bespoke_monster_rig_count"] = bespoke_rig_count
	res["predation_event_count"] = _monster_predation_events.size()
	return res


static func _parse_lair_tier_number(lair_tier_raw: Variant, explicit_num: int = 0) -> int:
	if explicit_num >= 1 and explicit_num <= 3:
		return explicit_num
	if lair_tier_raw is int or lair_tier_raw is float:
		return clampi(int(lair_tier_raw), 1, 3)
	var s: String = str(lair_tier_raw).strip_edges().to_lower()
	if s.contains("3") or s.contains("stronghold") or s.contains("citadel") or s.contains("fortress"):
		return 3
	if s.contains("2") or s.contains("camp") or s.contains("warren"):
		return 2
	return 1


func despawn_camp_roster_member(actor_id: String) -> bool:
	var cid: String = actor_id.strip_edges()
	if cid.is_empty() or not _creature_index.has(cid):
		return false
	var rec: Dictionary = _creature_index[cid] as Dictionary
	_creature_index.erase(cid)
	_creatures.erase(rec)
	_streamed_biome_creatures.erase(cid)
	_prune_web_anchors_for_actor(cid)
	_spatial_scratch_dirty = true
	var node: Variant = rec.get("node", null)
	if node is Node and is_instance_valid(node):
		var n: Node = node as Node
		if n.get_parent() != null:
			n.get_parent().remove_child(n)
		n.free()
	return true


func spawn_biome_belt_encounter(
	hydrator: SeedAssetHydrator,
	belt_id: String,
	anchor_pos: Vector3,
	count: int = 3,
	seed_offset: int = 0,
	hour: float = -1.0,
	weather: String = ""
) -> Array[Dictionary]:
	if hydrator != null:
		_cached_hydrator = hydrator
	var clean_belt: String = belt_id.strip_edges().to_lower()
	var biome_id: String = "wildflower_meadow"
	var sub_biome_id: String = resolve_sub_biome_for_id(clean_belt)
	if clean_belt == "freeport_coast":
		biome_id = "coastal_bay"
	elif get_ecology_spawn_pools().has(clean_belt):
		biome_id = clean_belt
	else:
		for b: Dictionary in BIOME_BELT_SPECS:
			if str(b["id"]) == clean_belt:
				biome_id = str(b["biome_id"])
				break
		if biome_id == "wildflower_meadow" and BIOME_DANGER_BASELINES.has(clean_belt):
			biome_id = clean_belt
	var pool: Array = get_spawn_pool_for_biome(clean_belt)
	if pool.is_empty():
		pool = get_spawn_pool_for_biome(sub_biome_id)
	if pool.is_empty():
		return []
	var eff_hour: float = _last_sim_hour if hour < 0.0 else fposmod(hour, 24.0)
	var eff_weather: String = _last_sim_weather if weather.strip_edges().is_empty() else weather.strip_edges().to_lower()
	var danger_tier: int = resolve_biome_danger_tier(sub_biome_id if BIOME_DANGER_BASELINES.has(sub_biome_id) else biome_id, anchor_pos)
	var spawned: Array[Dictionary] = []
	var want: int = clampi(count, 1, 8)
	var cell_key: String = "%s|%d" % [belt_id, seed_offset]
	var i: int = 0
	var pack_idx: int = 0
	while i < want:
		var h_key: String = "%d|%s|%d|%d|%.1f|%s" % [_world_seed, belt_id, seed_offset, pack_idx, floor(eff_hour), eff_weather]
		var roll: int = h_key.sha256_text().left(8).hex_to_int()
		var base_tpl: Dictionary = _ecology_weighted_pick(pool, danger_tier, roll, eff_hour, eff_weather)
		if base_tpl.is_empty():
			base_tpl = (pool[posmod(roll, pool.size())] as Dictionary).duplicate(true)
		var pack_bounds_v: Variant = base_tpl.get("pack_size", [1, 1])
		var p_min: int = 1
		var p_max: int = 1
		if pack_bounds_v is Array and (pack_bounds_v as Array).size() >= 2:
			p_min = maxi(1, int((pack_bounds_v as Array)[0]))
			p_max = maxi(p_min, int((pack_bounds_v as Array)[1]))
		var pack_want: int = p_min + (posmod(roll * 7, p_max - p_min + 1) if p_max > p_min else 0)
		var pack_count: int = mini(pack_want, want - i)
		var pack_angle: float = float(posmod(roll * 37, 360)) * (PI / 180.0)
		var pack_radius: float = 4.0 + float(posmod(roll * 13, 18))
		var pack_center := Vector3(anchor_pos.x + cos(pack_angle) * pack_radius, anchor_pos.y, anchor_pos.z + sin(pack_angle) * pack_radius)
		for m: int in range(pack_count):
			var tpl: Dictionary = base_tpl.duplicate(true)
			var cid: String = "biome_%s_%02d_%02d" % [belt_id, seed_offset, i]
			if _creature_index.has(cid):
				spawned.append(_creature_index[cid] as Dictionary)
				i += 1
				continue
			var m_ang: float = pack_angle + float(m) * (TAU / float(maxi(pack_count, 1)))
			var m_rad: float = 0.0 if m == 0 else (1.8 + float(m) * 0.9)
			var raw_pos := Vector3(pack_center.x + cos(m_ang) * m_rad, anchor_pos.y, pack_center.z + sin(m_ang) * m_rad)
			var pos: Vector3 = resolve_habitat_position(raw_pos, tpl, true)
			tpl["id"] = cid
			tpl["zone"] = belt_id
			tpl["belt_id"] = belt_id
			tpl["biome_id"] = biome_id
			tpl["sub_biome_id"] = sub_biome_id
			tpl["danger_tier"] = danger_tier
			tpl["pos"] = pos
			tpl["roam_radius"] = 18.0
			tpl["move_speed"] = 3.2 if str(tpl.get("disposition", "passive")) == "hostile" else 2.2
			tpl["pack_group"] = "belt_%s_%d_%d" % [belt_id, seed_offset, pack_idx]
			tpl["pack_count"] = pack_count
			tpl["cell_key"] = cell_key
			tpl["cell_seed"] = seed_offset
			tpl["was_streamed"] = true
			tpl["nocturnal"] = str(tpl.get("time_window", "any")).to_lower() == "nocturnal" or bool(tpl.get("nocturnal", false))
			var wp: Dictionary = resolve_monster_weapon_profile(str(tpl.get("family_id", "")), str(tpl.get("rank", "Normal")), str(tpl.get("role", "")))
			if not str(wp.get("weapon_id", "")).is_empty():
				tpl["weapon_id"] = str(wp["weapon_id"])
				tpl["combat_set"] = str(wp["combat_set"])
				tpl["offhand_weapon_id"] = str(wp["offhand_weapon_id"])
			var rec: Dictionary = register_creature_from_spec(hydrator, tpl)
			if not rec.is_empty():
				_streamed_biome_creatures[cid] = {
					"belt_id": belt_id,
					"biome_id": biome_id,
					"sub_biome_id": sub_biome_id,
					"danger_tier": danger_tier,
					"spawn_pos": pos,
					"cell_key": cell_key,
				}
				spawned.append(rec)
			i += 1
		pack_idx += 1
	return spawned


func update_biome_ecology_streaming(
	hydrator: SeedAssetHydrator,
	player_pos: Vector3,
	quality_tier: String = "High",
	spawn_radius_m: float = 280.0,
	despawn_radius_m: float = 460.0,
	hour: float = -1.0,
	weather: String = ""
) -> Dictionary:
	if not player_pos.is_finite():
		return {"ok": false, "reason": "invalid_player_pos"}
	if hydrator != null:
		_cached_hydrator = hydrator
	if not quality_tier.strip_edges().is_empty():
		_active_quality_tier = quality_tier
	var eff_hour: float = _last_sim_hour if hour < 0.0 else fposmod(hour, 24.0)
	var eff_weather: String = _last_sim_weather if weather.strip_edges().is_empty() else weather.strip_edges().to_lower()
	var p2 := Vector2(player_pos.x, player_pos.z)
	var despawned: int = 0
	for cid_v: Variant in _streamed_biome_creatures.keys():
		var cid: String = str(cid_v)
		var meta: Dictionary = _streamed_biome_creatures[cid] as Dictionary
		var sp: Vector3 = meta.get("spawn_pos", Vector3.ZERO) as Vector3
		var rec: Dictionary = _creature_index.get(cid, {}) as Dictionary
		if rec.has("world_pos") and rec["world_pos"] is Vector3:
			sp = rec["world_pos"] as Vector3
		if p2.distance_to(Vector2(sp.x, sp.z)) > despawn_radius_m:
			_despawn_streamed_biome_creature(cid)
			despawned += 1

	var belt: Dictionary = resolve_biome_belt_at(player_pos)
	var belt_id: String = str(belt.get("id", "freeport_coast"))
	var sub_biome_id: String = str(belt.get("sub_biome_id", resolve_sub_biome_for_id(belt_id)))
	var budget: int = get_quality_tier_cap(quality_tier)
	var spawned_now: int = 0
	# Only stream regional biome fauna outside core Freeport terrace (where the 14 canonical actors live)
	if belt_id != "freeport_coast" and _streamed_biome_creatures.size() < budget:
		var cell_x: int = int(floor(player_pos.x / 220.0))
		var cell_z: int = int(floor(player_pos.z / 220.0))
		var cell_seed: int = abs((cell_x * 73856093) ^ (cell_z * 19349663)) % 997
		var cell_key: String = "%s|%d" % [belt_id, cell_seed]
		var cd_ready: float = float(_cell_respawn_cooldowns.get(cell_key, -1.0))
		if cd_ready <= _sim_clock:
			var ax: float = player_pos.x + 24.0
			var az: float = player_pos.z - 24.0
			var ay: float = sample_ground_y(ax, az, player_pos.y, true)
			var anchor := Vector3(ax, ay, az)
			var room: int = mini(3, budget - _streamed_biome_creatures.size())
			if room > 0 and p2.distance_to(Vector2(anchor.x, anchor.z)) <= spawn_radius_m:
				var batch: Array[Dictionary] = spawn_biome_belt_encounter(hydrator, belt_id, anchor, room, cell_seed, eff_hour, eff_weather)
				spawned_now = batch.size()

	return {
		"ok": true,
		"active_belt_id": belt_id,
		"active_biome_id": str(belt.get("biome_id", "coastal_bay")),
		"active_sub_biome_id": sub_biome_id,
		"hour": eff_hour,
		"weather": eff_weather,
		"streamed_active": _streamed_biome_creatures.size(),
		"budget": budget,
		"spawned_now": spawned_now,
		"despawned_now": despawned,
	}


func _despawn_streamed_biome_creature(cid: String) -> void:
	_streamed_biome_creatures.erase(cid)
	var rec: Dictionary = _creature_index.get(cid, {}) as Dictionary
	if rec.is_empty():
		return
	_creature_index.erase(cid)
	_creatures.erase(rec)
	var node: Variant = rec.get("node", null)
	if node is Node and is_instance_valid(node):
		var n: Node = node as Node
		if n.get_parent() != null:
			n.get_parent().remove_child(n)
		n.free()


func clear_streamed_biome_creatures() -> int:
	var ids: Array = _streamed_biome_creatures.keys()
	for cid_v: Variant in ids:
		_despawn_streamed_biome_creature(str(cid_v))
	return ids.size()


func _supported_hunt_position(c: Dictionary, requested: Vector3) -> Vector3:
	var home: Vector3 = c["home_pos"]
	var current: Vector3 = c["world_pos"]
	var offset := Vector2(requested.x - home.x, requested.z - home.z).limit_length(float(c["roam_radius"]))
	# Match the millimetre resolution used by the combat snapshot, including
	# at discontinuities in the relief and on the edge of a wet cell.
	var x := roundf((home.x + offset.x) * 1000.0) / 1000.0
	var z := roundf((home.z + offset.y) * 1000.0) / 1000.0
	if not hunt_support_height.is_valid() or (is_equal_approx(x, current.x) and is_equal_approx(z, current.z)):
		return current
	var y: float = hunt_support_height.call(x, z, home.y, c["zone"])
	return Vector3(x, y, z) if is_finite(y) else current


func apply_creature_state_override(creature_id: String, state_patch: Dictionary) -> Dictionary:
	var c: Dictionary = get_creature_by_id(creature_id)
	if c.is_empty():
		return {"ok": false, "reason": "unknown_creature", "creature_id": creature_id}

	var c_node: Node3D = c.get("node", null) as Node3D
	var anim: CreatureAnimator = c.get("animator", null) as CreatureAnimator
	var clade: String = classify_creature_clade(c)
	c["clade"] = clade

	var dignity_rejected: bool = false
	var rejected_action: String = ""

	# 1. Direct state fields (stats, rank/role, evolution, timers, AI override TTL)
	for scalar_key: String in [
		"species_id", "family_id", "name_zh", "given_name", "title_zh",
		"disposition", "rank", "rank_id", "rank_zh",
		"role", "combat_role_id", "combat_role_zh",
		"squad_id", "pack_group", "element_status", "tactical_order",
	]:
		if state_patch.has(scalar_key):
			c[scalar_key] = str(state_patch[scalar_key])

	for num_key: String in [
		"hp", "max_hp", "atk", "def", "move_speed", "status_timer",
		"stun_timer", "blind_timer", "bond_level", "alertness",
		"override_ai_ttl_s", "visual_scale", "emissive_aura_energy",
		"telegraph_remaining_s", "flank_angle_deg", "evolution_stage",
	]:
		if state_patch.has(num_key):
			c[num_key] = float(state_patch[num_key]) if num_key != "evolution_stage" else int(state_patch[num_key])

	for bool_key: String in [
		"alive", "yielded", "defeat_yield_eligible", "is_commander",
		"commander_buff_active", "hostile_glow", "evolved", "looted",
	]:
		if state_patch.has(bool_key):
			c[bool_key] = bool(state_patch[bool_key])

	if state_patch.has("knockback_vel"):
		c["knockback_vel"] = _vec3_from_variant(state_patch["knockback_vel"])
	if state_patch.has("override_velocity"):
		c["override_velocity"] = _vec3_from_variant(state_patch["override_velocity"])
	if state_patch.has("position"):
		var new_p: Vector3 = _vec3_from_variant(state_patch["position"])
		if creature_id == "hunt_contract_target":
			# Keep pursuit and knockback within the selected habitat, including
			# the much smaller wading area of a shoreline contract.
			new_p = _supported_hunt_position(c, new_p)
		c["world_pos"] = new_p
		if c_node != null and is_instance_valid(c_node):
			c_node.position = new_p
		if anim != null and is_instance_valid(anim):
			anim.set("_base_root_pos", new_p)
	if state_patch.has("facing_yaw"):
		var new_y: float = float(state_patch["facing_yaw"])
		c["facing_yaw"] = new_y
		if c_node != null and is_instance_valid(c_node):
			c_node.rotation.y = new_y
		if anim != null and is_instance_valid(anim):
			anim.set("_base_root_rot", Vector3(0.0, new_y, 0.0))
	if state_patch.has("ground_speed_mps"):
		var g_spd: float = maxf(0.0, float(state_patch["ground_speed_mps"]))
		var nom_spd: float = float(state_patch.get("nominal_speed_mps", float(c.get("move_speed", 2.4))))
		var y_rate: float = float(state_patch.get("yaw_rate_rad_s", 0.0))
		c["actual_ground_speed_mps"] = g_spd
		c["last_yaw_rate_rad_s"] = y_rate
		if anim != null and is_instance_valid(anim):
			anim.set_locomotion_kinematics(g_spd, nom_spd, y_rate)

	# 2. Emergent animation state hook into CreatureAnimator (strict clade/dignity gated!)
	var prev_prim_before: String = str(c.get("active_primitive", "idle"))
	var applied_prim: String = prev_prim_before
	var applied_state: String = str(c.get("emergent_state", applied_prim))
	var requested_anim: String = ""
	if state_patch.has("emergent_state"):
		requested_anim = str(state_patch["emergent_state"])
	elif state_patch.has("animation_state"):
		requested_anim = str(state_patch["animation_state"])
	elif state_patch.has("primitive"):
		requested_anim = str(state_patch["primitive"])

	if not requested_anim.strip_edges().is_empty():
		var cue_res: Dictionary = resolve_emergent_animator_cue(c, requested_anim)
		dignity_rejected = bool(cue_res.get("dignity_rejected", false))
		rejected_action = str(cue_res.get("rejected_action", ""))
		var strict_reject: bool = bool(state_patch.get("strict_dignity_reject", false))
		if dignity_rejected and strict_reject:
			return {
				"ok": false,
				"reason": "dignity_gate_rejected",
				"creature_id": creature_id,
				"clade": clade,
				"rejected_action": rejected_action,
				"active_primitive": applied_prim,
			}
		applied_prim = str(cue_res["primitive"])
		applied_state = str(cue_res["emergent_state"])
		c["emergent_state"] = applied_state
		c["active_primitive"] = applied_prim
		c["last_cue_channel"] = str(cue_res["channel"])
		if not state_patch.has("ecology_habit"):
			c["ecology_habit"] = str(cue_res["habit"])
		if anim != null and is_instance_valid(anim):
			var needs_cue_switch: bool = (applied_prim != prev_prim_before) or bool(state_patch.get("force_cue_restart", false)) or str(anim.get_active_cue().get("primitive", "")) != applied_prim
			if needs_cue_switch:
				anim.transition_to_cue({
					"primitive": applied_prim,
					"channel": str(cue_res["channel"]),
					"intensity": float(cue_res["intensity"]),
					"loop_mode": str(cue_res["loop_mode"]),
					"variant_seed": int(c.get("seed", 1)),
				}, float(state_patch.get("blend_sec", 0.16)))

	if state_patch.has("ecology_habit"):
		c["ecology_habit"] = str(state_patch["ecology_habit"])

	# 3. Visual scale, emissive evolution aura, node metadata & Label3D sync
	if c_node != null and is_instance_valid(c_node):
		if state_patch.has("visual_scale"):
			var sc: float = clampf(float(state_patch["visual_scale"]), 0.25, 4.0)
			c["visual_scale"] = sc
			c_node.scale = Vector3.ONE * sc
			var base_off_sc: float = float(c.get("base_ground_offset_y", -1.0))
			if base_off_sc >= 0.0:
				var next_off_sc: float = maxf(0.0, base_off_sc * sc)
				c["ground_offset_y"] = next_off_sc
				c_node.set_meta("ground_offset_y", next_off_sc)

		if state_patch.has("emissive_aura_color") or state_patch.has("emissive_aura_energy"):
			var aura_col: Color = state_patch.get("emissive_aura_color", c.get("emissive_aura_color", Color(0.95, 0.65, 0.20, 1.0))) as Color
			var aura_energy: float = float(state_patch.get("emissive_aura_energy", c.get("emissive_aura_energy", 0.0)))
			c["emissive_aura_color"] = aura_col
			c["emissive_aura_energy"] = aura_energy
			_apply_creature_emissive_aura(c, aura_col, aura_energy)

		c_node.set_meta("clade", clade)
		c_node.set_meta("emergent_state", str(c.get("emergent_state", "")))
		c_node.set_meta("active_primitive", applied_prim)
		c_node.set_meta("ecology_habit", str(c.get("ecology_habit", "patrol")))
		c_node.set_meta("rank_id", str(c.get("rank_id", "normal")))
		c_node.set_meta("rank_zh", str(c.get("rank_zh", "普通")))
		c_node.set_meta("combat_role_id", str(c.get("combat_role_id", "warrior")))
		c_node.set_meta("combat_role_zh", str(c.get("combat_role_zh", "战士")))
		c_node.set_meta("is_commander", bool(c.get("is_commander", false)))
		c_node.set_meta("evolved", bool(c.get("evolved", false)))
		c_node.set_meta("given_name", str(c.get("given_name", "")))
		c_node.set_meta("species_id", str(c.get("species_id", c.get("family_id", ""))))

	if anim != null and is_instance_valid(anim) and (state_patch.has("family_id") or state_patch.has("alertness")):
		anim.set_creature_context(
			str(c.get("family_id", "wolf")),
			0.75,
			clampf(float(c.get("alertness", 0.35)), 0.0, 1.0)
		)

	_update_creature_hp_label(c)

	return {
		"ok": true,
		"creature_id": creature_id,
		"clade": clade,
		"emergent_state": applied_state,
		"active_primitive": applied_prim,
		"ecology_habit": str(c.get("ecology_habit", "patrol")),
		"dignity_rejected": dignity_rejected,
		"rejected_action": rejected_action,
	}


func _apply_creature_emissive_aura(c: Dictionary, aura_col: Color, aura_energy: float) -> void:
	var c_node: Node3D = c.get("node", null) as Node3D
	if c_node == null or not is_instance_valid(c_node):
		return
	var existing_aura: Node = c_node.get_node_or_null("EvolutionAuraRing")
	if aura_energy <= 0.01:
		if existing_aura != null and is_instance_valid(existing_aura):
			c_node.remove_child(existing_aura)
			existing_aura.free()
		c_node.set_meta("emissive_aura_active", false)
		return

	var ring: MeshInstance3D = existing_aura as MeshInstance3D
	if ring == null:
		ring = MeshInstance3D.new()
		ring.name = "EvolutionAuraRing"
		var torus := TorusMesh.new()
		torus.inner_radius = 0.52
		torus.outer_radius = 0.72
		torus.rings = 16
		torus.ring_segments = 10
		ring.mesh = torus
		ring.position = Vector3(0.0, 0.08, 0.0)
		ring.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		c_node.add_child(ring)

	var mat := StandardMaterial3D.new()
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mat.albedo_color = Color(aura_col.r, aura_col.g, aura_col.b, 0.85)
	mat.emission_enabled = true
	mat.emission = aura_col
	mat.emission_energy_multiplier = clampf(aura_energy, 0.5, 4.0)
	mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	ring.material_override = mat
	c_node.set_meta("emissive_aura_active", true)
	c_node.set_meta("emissive_aura_color_hex", aura_col.to_html(false))


func get_ecology_summary() -> Dictionary:
	var outfitted_npcs: int = 0
	for npc: Dictionary in _npcs:
		var is_outfitted: bool = bool(npc.get("outfitted", false))
		var assembler: CharacterAssembler = npc.get("character_assembler", null) as CharacterAssembler
		if assembler != null and is_instance_valid(assembler) and assembler.get_mounted_records().size() >= 1:
			is_outfitted = true
		var fitter: WearableFitter = npc.get("wearable_fitter", null) as WearableFitter
		if fitter != null and is_instance_valid(fitter):
			if fitter.get_fitted_count() >= 1 or int(fitter.get_v2_mounted_summary().get("mounted_count", 0)) >= 1:
				is_outfitted = true
		if is_outfitted:
			outfitted_npcs += 1

	var habit_counts: Dictionary = {}
	var rank_counts: Dictionary = {}
	var role_counts: Dictionary = {}
	for c: Dictionary in _creatures:
		var hab: String = str(c.get("ecology_habit", "patrol"))
		var rzh: String = str(c.get("rank_zh", "普通"))
		var rrole: String = str(c.get("combat_role_zh", "哨兵"))
		habit_counts[hab] = int(habit_counts.get(hab, 0)) + 1
		rank_counts[rzh] = int(rank_counts.get(rzh, 0)) + 1
		role_counts[rrole] = int(role_counts.get(rrole, 0)) + 1

	var pool_species_set: Dictionary = {}
	var all_pools: Dictionary = get_ecology_spawn_pools()
	for b_pool_v: Variant in all_pools.values():
		if b_pool_v is Array:
			for entry_v: Variant in (b_pool_v as Array):
				if entry_v is Dictionary:
					pool_species_set[str((entry_v as Dictionary).get("entry_id", ""))] = true

	return {
		"npc_count": _npcs.size(),
		"outfitted_npc_count": outfitted_npcs,
		"creature_count": _creatures.size(),
		"streamed_biome_creature_count": _streamed_biome_creatures.size(),
		"active_web_anchor_count": _active_web_anchors.size(),
		"pending_vfx_event_count": _vfx_event_queue.size(),
		"pending_respawn_count": _pending_respawn_queue.size(),
		"ecology_pool_count": all_pools.size(),
		"biome_belt_count": BIOME_BELT_SPECS.size(),
		"biome_pool_species_count": pool_species_set.size(),
		"ecology_planner_backend": _rust_npc_agent_backend,
		"supported_habits": SUPPORTED_ECOLOGY_HABITS.duplicate(),
		"guild_step_counts": _guild_step_counts.duplicate(true),
		"camp_coord_stats": _camp_coord_stats.duplicate(true),
		"respawn_stats": _respawn_stats.duplicate(true),
		"habit_counts": habit_counts,
		"rank_counts": rank_counts,
		"role_counts": role_counts,
		"appearance_diversity": _appearance_presenter.get_crowd_diversity_report() if _appearance_presenter != null else {},
		"population": get_npc_population().get_summary() if get_npc_population() != null else {},
	}


func populate_world(
	hydrator: SeedAssetHydrator,
	runtime_node: Object,
	world_layout: Dictionary
) -> Dictionary:
	clear_actors()

	var effective_hydrator: SeedAssetHydrator = hydrator if hydrator != null else (_cached_hydrator if _cached_hydrator != null else SeedAssetHydrator.new())
	_cached_hydrator = effective_hydrator
	_runtime_node = runtime_node
	_world_interactables = (world_layout.get("interactables", []) as Array).duplicate(false)
	if world_layout.has("world_seed"):
		set_world_seed(int(world_layout["world_seed"]))
	if world_layout.has("subsystem_hub") and world_layout["subsystem_hub"] is Node:
		_subsystem_hub = world_layout["subsystem_hub"] as Node

	var presenter: NpcAppearancePresenter = get_appearance_presenter()
	presenter.configure(_world_seed, _subsystem_hub)

	_npcs_root = Node3D.new()
	_npcs_root.name = "LivingVoxelNpcs"
	add_child(_npcs_root)

	_creatures_root = Node3D.new()
	_creatures_root.name = "OptionBEcologyCreatures"
	add_child(_creatures_root)

	var hydrated_stats: Dictionary = {"catalog": 0, "m1_samples": 0, "spike": 0, "fallback": 0}

	# 1. Spawn Authoritative Modular NPCs via NpcAppearancePresenter (ZERO hardcoded surcoat clones!)
	var npc_specs: Array = _resolve_npc_specs(world_layout)
	var resolved_identities: Dictionary = presenter.resolve_settlement_identities(npc_specs, _world_seed)
	for spec_raw: Variant in npc_specs:
		if not (spec_raw is Dictionary):
			continue
		var spec: Dictionary = spec_raw as Dictionary
		var stable_id: String = str(spec.get("stable_npc_id", spec.get("id", ""))).strip_edges()
		var resolved_id: Dictionary = resolved_identities.get(stable_id, {}) as Dictionary
		var npc_rec: Dictionary = _spawn_npc(effective_hydrator, spec, hydrated_stats, resolved_id)
		if not npc_rec.is_empty():
			_npcs.append(npc_rec)
			_npc_index[str(npc_rec.get("id", ""))] = npc_rec

	# 2. Spawn Real Exported Option B Creatures & Monsters across authentic ecology zones
	var creature_specs: Array = _build_ecology_roster(world_layout)
	var hostile_count: int = 0
	var passive_count: int = 0
	for cspec_raw: Variant in creature_specs:
		if not (cspec_raw is Dictionary):
			continue
		var cspec: Dictionary = cspec_raw as Dictionary
		var crec: Dictionary = _spawn_creature(effective_hydrator, cspec, hydrated_stats)
		if not crec.is_empty():
			_creatures.append(crec)
			_creature_index[str(crec.get("id", ""))] = crec
			if str(crec.get("disposition", "passive")) == "hostile":
				hostile_count += 1
			else:
				passive_count += 1

	return {
		"ok": true,
		"npcs": _npcs,
		"creatures": _creatures,
		"npc_count": _npcs.size(),
		"creature_count": _creatures.size(),
		"hostile_count": hostile_count,
		"passive_count": passive_count,
		"hydrated_stats": hydrated_stats,
	}


func step_visuals(delta: float, sim_state: Dictionary, player_pos: Vector3) -> void:
	var dt: float = clampf(delta, 0.0, 0.1)
	if dt <= 0.0:
		return
	_sim_clock += dt

	var ambient_light: float = _resolve_ambient_light(sim_state)
	var wind_vec: Vector3 = _resolve_wind_vector(sim_state)
	if get_npc_population() != null:
		_population.step(dt, player_pos, wind_vec)

	# 1. Step Living Voxel NPCs (idle breathing, turn-to-player, Option B eye blink, camera-distance LOD cloth)
	for npc: Dictionary in _npcs:
		var n_node: Node3D = npc.get("node", null) as Node3D
		if n_node == null or not is_instance_valid(n_node):
			continue

		var to_player: Vector3 = player_pos - n_node.position
		var dist_3d: float = to_player.length()
		var outfit_lod := OutfitLOD.update(npc, dist_3d)
		if outfit_lod == OutfitLOD.Band.CULLED:
			continue
		# Throttle the whole visual update, including the assembler. Keep the
		# simulation/interaction node live regardless of the visual distance.
		var step_dt := dt
		if outfit_lod != OutfitLOD.Band.NEAR and npc._anim_stepped_once:
			npc._anim_accum += dt
			var interval := 1.0 / 20.0 if outfit_lod == OutfitLOD.Band.MID else DISTANT_ANIM_STEP_INTERVAL_S
			if npc._anim_accum < interval:
				continue
			step_dt = minf(npc._anim_accum, 0.1)
			npc._anim_accum = 0.0
		npc._anim_stepped_once = true
		var horiz: Vector3 = Vector3(to_player.x, 0.0, to_player.z)
		var dist: float = horiz.length()

		_update_actor_distance_shadows(npc, dist_3d)

		var target_yaw: float = float(npc.get("home_yaw", 0.0))
		var alertness: float = 0.18
		if dist < 7.5 and dist > 0.2:
			target_yaw = atan2(horiz.x, horiz.z)
			alertness = 0.55
		var curr_yaw: float = n_node.rotation.y
		if absf(angle_difference(curr_yaw, target_yaw)) > 0.002:
			n_node.rotation.y = lerp_angle(curr_yaw, target_yaw, clampf(step_dt * 4.5, 0.0, 1.0))

		var anim: CreatureAnimator = npc.get("animator", null) as CreatureAnimator
		if anim != null and is_instance_valid(anim):
			anim.set("_base_root_pos", n_node.position)
			anim.set("_base_root_rot", Vector3(0.0, n_node.rotation.y, 0.0))
			anim.set_creature_context(str(npc.get("family_id", "human")), ambient_light, alertness)
			anim.step_animation(step_dt)
			if outfit_lod == OutfitLOD.Band.NEAR:
				_sync_eye_materials(npc, anim.get_eye_state(), ambient_light, false)

		if outfit_lod >= OutfitLOD.Band.FAR:
			continue
		# set_camera_distance also releases the previous sleep override.
		var cloth_rigs_raw: Variant = npc.get("_cloth_rigs", null)
		if cloth_rigs_raw is Array:
			for cr_v: Variant in (cloth_rigs_raw as Array):
				if cr_v is ClothRig and is_instance_valid(cr_v):
					(cr_v as ClothRig).set_camera_distance(dist_3d)

		var fitter: WearableFitter = npc.get("wearable_fitter", null) as WearableFitter
		var assembler: CharacterAssembler = npc.get("character_assembler", null) as CharacterAssembler
		if assembler != null and is_instance_valid(assembler):
			assembler.step(step_dt, Vector3.ZERO, wind_vec)
		elif fitter != null and is_instance_valid(fitter):
			fitter.step_secondary_motion(step_dt, Vector3.ZERO, wind_vec)

	# 2. Step Option B Creatures & Monsters (distance-banded 60/15/2Hz cadence, zero-GC scratch AI ctx,
	#    anti-jitter bounded steering, emergent food-web & 9-guild ecology, pack-call, collective camp
	#    coordination, sloped terrain grounding, corpse decay/respawn, Option B eyes)
	var fresh_pack_alerts: Dictionary = {}
	var sim_hour: float = fposmod(float(sim_state.get("hour", _last_sim_hour)), 24.0)
	var sim_weather: String = str(sim_state.get("weather", _last_sim_weather)).to_lower()
	_last_sim_hour = sim_hour
	if not sim_weather.is_empty():
		_last_sim_weather = sim_weather
	if sim_state.has("quality_tier") and not str(sim_state["quality_tier"]).strip_edges().is_empty():
		_active_quality_tier = str(sim_state["quality_tier"])
	var sim_is_raining_hostile: bool = sim_weather in ["rain", "storm", "heavy_rain"]
	var sim_is_raining_planner: bool = sim_weather in ["rain", "storm", "ash_storm", "snow"]
	var sim_is_night_deep: bool = sim_hour < 5.5 or sim_hour >= 21.0
	var sim_is_nocturnal_window: bool = sim_hour < 6.0 or sim_hour >= 19.0
	var enable_guild_ai: bool = bool(sim_state.get("enable_guild_ai", true))
	var guild_replan_due: bool = false
	if enable_guild_ai:
		_guild_planner_accum_s += dt
		if _guild_planner_accum_s >= 0.066:
			_guild_planner_accum_s = fmod(_guild_planner_accum_s, 0.066)
			guild_replan_due = true

	# Throttled collective monster camp coordination (~1.0s cadence, zero work when no camps exist)
	if not _camp_runtime_meta.is_empty():
		_tick_monster_lair_runtime_states(dt)
		step_collective_camp_coordination(dt, sim_state, player_pos, false)

	if (guild_replan_due or _spatial_scratch_dirty) and not _creatures.is_empty():
		_rebuild_ecology_spatial_scratch(sim_hour, sim_is_raining_hostile)
	_scratch_guild_driven_ids.clear()
	_scratch_decayed_ids.clear()
	for c_idx: int in range(_creatures.size()):
		var c: Dictionary = _creatures[c_idx]
		var c_node: Node3D = c.get("node", null) as Node3D
		if c_node == null or not is_instance_valid(c_node):
			continue
		var anim: CreatureAnimator = c.get("animator", null) as CreatureAnimator
		var alive: bool = bool(c.get("alive", true))

		var to_player: Vector3 = player_pos - c_node.position
		var dist_3d_c: float = to_player.length()
		var horiz_player: Vector3 = Vector3(to_player.x, 0.0, to_player.z)
		var dist_player: float = horiz_player.length()

		if not alive:
			if anim != null and is_instance_valid(anim):
				if dist_3d_c <= CREATURE_AI_NEAR_DIST_M or not bool(c.get("_dead_anim_settled", false)):
					anim.step_animation(dt)
					if dist_3d_c <= CREATURE_AI_NEAR_DIST_M:
						_sync_eye_materials(c, _scratch_dead_eye_state, ambient_light, false)
					else:
						c["_dead_anim_settled"] = true
			if not bool(c.get("corpse_decayed", false)):
				var default_decay: float = float(get_ecology_tuning().get("corpse_despawn_s", 25.0))
				var decay_rem: float = maxf(0.0, float(c.get("corpse_decay_remaining_s", default_decay)) - dt)
				c["corpse_decay_remaining_s"] = decay_rem
				var cd_rem: float = maxf(0.0, float(c.get("respawn_cooldown_remaining_s", float(c.get("respawn_cooldown_s", get_ecology_tuning().get("default_respawn_cooldown_s", 90.0))))) - dt)
				c["respawn_cooldown_remaining_s"] = cd_rem
				if decay_rem <= 0.0:
					_scratch_decayed_ids.append(str(c.get("id", "")))
			continue

		var disp: String = str(c.get("disposition", "passive"))
		var nocturnal_boost: bool = sim_is_nocturnal_window and is_nocturnal_species(c)
		c["nocturnal_boost_active"] = nocturnal_boost
		var base_roam_r: float = float(c.get("roam_radius", 10.0))
		var eff_roam_r: float = base_roam_r * (1.45 if nocturnal_boost else 1.0)
		c["effective_patrol_radius_m"] = eff_roam_r
		var aggro_r: float = float(c.get("aggro_radius", 18.0)) * (1.25 if nocturnal_boost else 1.0)
		var alert_r: float = aggro_r * 1.35
		var in_active_combat: bool = (
			bool(c.get("in_combat", false))
			or bool(c.get("is_targeted", false))
			or bool(c.get("targeted", false))
			or bool(c.get("combat_engaged", false))
			or bool(c.get("hostile_glow", false))
			or float(c.get("override_ai_ttl_s", 0.0)) > 0.0
			or float(c.get("pack_call_timer", 0.0)) > 0.0
			or float(c.get("pack_alert_timer", 0.0)) > 0.0
			or float(c.get("stun_timer", 0.0)) > 0.0
			or float(c.get("status_timer", 0.0)) > 0.0
			or (c.get("knockback_vel", Vector3.ZERO) as Vector3).length_squared() > 1e-4
			or (disp == "hostile" and dist_player <= alert_r)
		)

		var ai_band: int = 0
		if not in_active_combat:
			if dist_3d_c > CREATURE_AI_FAR_DIST_M:
				ai_band = 2
			elif dist_3d_c >= CREATURE_AI_NEAR_DIST_M:
				ai_band = 1

		var step_dt: float = dt
		var prev_band: int = int(c.get("_ai_cadence_band", -1))
		var ai_stepped_once: bool = bool(c.get("_ai_stepped_once", false))
		if ai_band == 0:
			var carried_dt: float = float(c.get("_ai_elapsed_dt", 0.0))
			if carried_dt > 0.0:
				step_dt = minf(dt + carried_dt, 0.25)
				c["_ai_elapsed_dt"] = 0.0
			c["_ai_cadence_accum"] = 0.0
			c["_ai_cadence_band"] = 0
			_creature_cadence_stats["near_steps"] = int(_creature_cadence_stats["near_steps"]) + 1
		else:
			var cadence_interval: float = CREATURE_AI_MID_INTERVAL_S if ai_band == 1 else CREATURE_AI_FAR_INTERVAL_S
			var stagger_slots: int = CREATURE_AI_MID_STAGGER_SLOTS if ai_band == 1 else CREATURE_AI_FAR_STAGGER_SLOTS
			if not ai_stepped_once:
				c["_ai_cadence_band"] = ai_band
				c["_ai_cadence_accum"] = float(posmod(c_idx, stagger_slots)) * (cadence_interval / float(stagger_slots))
				c["_ai_elapsed_dt"] = 0.0
				if ai_band == 1:
					_creature_cadence_stats["mid_steps"] = int(_creature_cadence_stats["mid_steps"]) + 1
				else:
					_creature_cadence_stats["far_steps"] = int(_creature_cadence_stats["far_steps"]) + 1
			else:
				var phase: float = float(c.get("_ai_cadence_accum", 0.0))
				if prev_band != ai_band:
					phase = float(posmod(c_idx, stagger_slots)) * (cadence_interval / float(stagger_slots))
					c["_ai_cadence_band"] = ai_band
				var elapsed: float = float(c.get("_ai_elapsed_dt", 0.0)) + dt
				phase += dt
				if phase + 1e-5 < cadence_interval:
					c["_ai_cadence_accum"] = phase
					c["_ai_elapsed_dt"] = elapsed
					c["_ai_stepped_this_frame"] = false
					if ai_band == 1:
						_creature_cadence_stats["mid_skipped"] = int(_creature_cadence_stats["mid_skipped"]) + 1
					else:
						_creature_cadence_stats["far_skipped"] = int(_creature_cadence_stats["far_skipped"]) + 1
					continue
				step_dt = minf(elapsed, 0.55)
				c["_ai_elapsed_dt"] = 0.0
				var next_phase: float = phase - cadence_interval
				if next_phase < 0.0:
					next_phase = 0.0
				elif next_phase >= cadence_interval:
					next_phase = fmod(next_phase, cadence_interval)
				c["_ai_cadence_accum"] = next_phase
				if ai_band == 1:
					_creature_cadence_stats["mid_steps"] = int(_creature_cadence_stats["mid_steps"]) + 1
				else:
					_creature_cadence_stats["far_steps"] = int(_creature_cadence_stats["far_steps"]) + 1
		c["_ai_stepped_once"] = true
		c["_ai_stepped_this_frame"] = true
		c["_ai_step_count"] = int(c.get("_ai_step_count", 0)) + 1
		c["_last_step_dt"] = step_dt
		c["_last_ai_band"] = ai_band
		c["_last_dist_3d"] = dist_3d_c

		# Decay elemental status & process burn DoT
		var status_timer: float = float(c.get("status_timer", 0.0))
		var status_name: String = str(c.get("element_status", ""))
		if status_timer > 0.0:
			status_timer = maxf(0.0, status_timer - step_dt)
			c["status_timer"] = status_timer
			if status_name == "burning":
				var burn_hp: float = maxf(0.0, float(c.get("hp", 0.0)) - 4.0 * step_dt)
				c["hp"] = burn_hp
				_update_creature_hp_label(c)
				if burn_hp <= 0.0:
					_kill_creature(c)
					continue
			if status_timer <= 0.0:
				c["element_status"] = ""
				status_name = ""
				_update_creature_hp_label(c)

		# Stun / freeze / blind lock, flee commitment & pack-call timers
		var stun_timer: float = maxf(0.0, float(c.get("stun_timer", 0.0)) - step_dt)
		c["stun_timer"] = stun_timer
		var blind_timer: float = maxf(0.0, float(c.get("blind_timer", 0.0)) - step_dt)
		c["blind_timer"] = blind_timer
		var override_ttl: float = maxf(0.0, float(c.get("override_ai_ttl_s", 0.0)) - step_dt)
		c["override_ai_ttl_s"] = override_ttl
		var pack_call_cd: float = maxf(0.0, float(c.get("pack_call_cooldown", 0.0)) - step_dt)
		c["pack_call_cooldown"] = pack_call_cd
		var pack_call_active: float = maxf(0.0, float(c.get("pack_call_timer", 0.0)) - step_dt)
		c["pack_call_timer"] = pack_call_active
		var pack_alert_timer: float = maxf(0.0, float(c.get("pack_alert_timer", 0.0)) - step_dt)
		c["pack_alert_timer"] = pack_alert_timer
		var camp_order_ttl: float = maxf(0.0, float(c.get("camp_order_ttl_s", 0.0)) - step_dt)
		c["camp_order_ttl_s"] = camp_order_ttl
		var flee_commit_t: float = maxf(0.0, float(c.get("flee_commit_timer_s", 0.0)) - step_dt)
		c["flee_commit_timer_s"] = flee_commit_t
		if float(c.get("feed_timer_s", 0.0)) > 0.0:
			c["feed_timer_s"] = maxf(0.0, float(c.get("feed_timer_s", 0.0)) - step_dt)
		if float(c.get("herd_alert_timer", 0.0)) > 0.0:
			c["herd_alert_timer"] = maxf(0.0, float(c.get("herd_alert_timer", 0.0)) - step_dt)

		_update_actor_distance_shadows(c, dist_3d_c)

		# Unified single-owner steering: when enable_guild_ai is active and creature is NOT in
		# player-combat / camp-order / external-override / stunned lock, defer to step_living_ecosystem_guilds()
		# so zero creatures suffer dual-steering tug-of-war or double animation stepping!
		var cid_s: String = str(c.get("id", ""))
		var has_lair_binding: bool = not str(c.get("lair_id", c.get("camp_id", ""))).is_empty()
		var player_hostile_engaged: bool = (
			disp == "hostile"
			and (
				bool(c.get("in_combat", false))
				or dist_player <= aggro_r
				or pack_alert_timer > 0.0
				or pack_call_active > 0.0
			)
		)
		var defer_to_guild: bool = (
			enable_guild_ai
			and cid_s != "hunt_contract_target"
			and override_ttl <= 0.0
			and stun_timer <= 0.0
			and camp_order_ttl <= 0.0
			and not has_lair_binding
			and not bool(c.get("in_combat", false))
			and not player_hostile_engaged
			and not is_undead_or_bat_species(c)
		)
		if defer_to_guild:
			c["_deferred_to_guild_ai"] = true
			_scratch_guild_driven_ids[cid_s] = true
			continue
		c["_deferred_to_guild_ai"] = false

		var home_pos: Vector3 = c.get("home_pos", c_node.position) as Vector3
		var roam_r: float = eff_roam_r
		var speed: float = float(c.get("move_speed", 2.2)) * (1.18 if nocturnal_boost else 1.0)
		var alertness: float = float(c.get("alertness", 0.20))
		var hostile_glow: bool = bool(c.get("hostile_glow", false))
		var desired_prim: String = str(c.get("active_primitive", "idle"))
		var desired_vel: Vector3 = Vector3.ZERO
		var next_habit: String = str(c.get("ecology_habit", "patrol"))
		var look_target: Variant = null
		var is_flee_motion: bool = false

		var hp_ratio: float = float(c.get("hp", 50.0)) / maxf(float(c.get("max_hp", 50.0)), 1.0)
		var rank_id: String = str(c.get("rank_id", "normal"))
		var pack_group: String = str(c.get("pack_group", ""))
		var clade: String = classify_creature_clade(c)

		if override_ttl > 0.0:
			desired_vel = c.get("override_velocity", Vector3.ZERO) as Vector3
			if stun_timer > 0.0:
				desired_prim = "stagger"
				desired_vel = Vector3.ZERO
				next_habit = "alert"
		elif stun_timer > 0.0:
			desired_prim = "stagger"
			desired_vel = Vector3.ZERO
			next_habit = "alert"
		elif disp == "hostile":
			var lair_id_c: String = str(c.get("lair_id", c.get("camp_id", ""))).strip_edges()
			var handled_by_lair_eco: bool = false
			if not lair_id_c.is_empty():
				var lair_res: Dictionary = _step_hostile_monster_ecology(
					c, c_node, lair_id_c, player_pos, horiz_player, dist_player,
					home_pos, roam_r, aggro_r, alert_r, speed, hp_ratio,
					sim_hour, sim_is_nocturnal_window, sim_is_raining_hostile, step_dt, fresh_pack_alerts
				)
				if bool(lair_res.get("handled", false)):
					handled_by_lair_eco = true
					desired_prim = str(lair_res.get("primitive", desired_prim))
					desired_vel = lair_res.get("velocity", Vector3.ZERO) as Vector3
					next_habit = str(lair_res.get("habit", next_habit))
					alertness = float(lair_res.get("alertness", alertness))
					hostile_glow = bool(lair_res.get("hostile_glow", hostile_glow))
					look_target = lair_res.get("look_target", null)
					is_flee_motion = bool(lair_res.get("is_flee_motion", false))
			if not handled_by_lair_eco:
				var atk_r: float = float(c.get("attack_range", 2.6))
				var atk_cd: float = maxf(0.0, float(c.get("attack_cooldown", 0.0)) - step_dt)
				c["attack_cooldown"] = atk_cd
				var pack_called_in: bool = pack_alert_timer > 0.0

				var sp_doc_id: String = resolve_species_doctrine_id(c)
				var sp_doc: Dictionary = get_species_ai_doctrine(sp_doc_id) if not sp_doc_id.is_empty() else {}
				var sp_fearless: bool = bool(sp_doc.get("fearless", false))
				var sp_ai: Dictionary = {}
				if not sp_doc_id.is_empty():
					var fire_hit_age: float = _sim_clock - float(c.get("last_fire_hit_clock", -999.0))
					_scratch_species_ai_ctx.clear()
					_scratch_species_ai_ctx["hp_ratio"] = hp_ratio
					_scratch_species_ai_ctx["target_distance_m"] = dist_player if dist_player <= alert_r else -1.0
					_scratch_species_ai_ctx["hour"] = sim_hour
					_scratch_species_ai_ctx["is_raining"] = sim_is_raining_hostile
					_scratch_species_ai_ctx["pack_count"] = maxi(1, int(c.get("pack_count", 2 if not pack_group.is_empty() else 1)))
					_scratch_species_ai_ctx["has_rallied"] = pack_call_cd > 0.0
					_scratch_species_ai_ctx["has_warned"] = bool(c.get("has_warned", false))
					_scratch_species_ai_ctx["fire_nearby"] = bool(c.get("nearby_fire", false))
					_scratch_species_ai_ctx["torch_nearby"] = bool(c.get("nearby_torch", false))
					_scratch_species_ai_ctx["salt_nearby"] = bool(c.get("nearby_salt", false))
					_scratch_species_ai_ctx["bright_flash"] = bool(c.get("bright_flash", false))
					_scratch_species_ai_ctx["recent_fire_hit_sec"] = fire_hit_age
					_scratch_species_ai_ctx["in_water_or_marsh"] = bool(c.get("in_water", false))
					_scratch_species_ai_ctx["in_puddle"] = bool(c.get("in_puddle", false))
					_scratch_species_ai_ctx["on_ceiling_or_web"] = bool(c.get("on_web", false))
					_scratch_species_ai_ctx["has_high_ground"] = bool(c.get("has_high_ground", false))
					_scratch_species_ai_ctx["has_fallen_corpse"] = bool(c.get("fallen_corpse_nearby", false))
					_scratch_species_ai_ctx["is_lookout"] = str(c.get("camp_role", "")) in ["lookout", "horn_blower", "scout"]
					_scratch_species_ai_ctx["camp_alarmed"] = pack_called_in
					_creature_cadence_stats["scratch_ctx_reuses"] = int(_creature_cadence_stats["scratch_ctx_reuses"]) + 1
					sp_ai = evaluate_species_monster_ai(c, _scratch_species_ai_ctx)

				if bool(sp_ai.get("aversion_retreat", false)) or (not sp_fearless and rank_id == "normal" and clade != "apex" and clade != "construct" and hp_ratio <= 0.25 and dist_player <= aggro_r):
					# Smooth hysteresis flee (zero 180-deg flip-flop or instant yaw snap)
					alertness = 0.90
					next_habit = "flee"
					is_flee_motion = true
					desired_prim = str(sp_ai.get("clip", "run")) if bool(sp_ai.get("aversion_retreat", false)) else "run"
					desired_vel = _compute_hysteresis_flee_velocity(c, c_node.position, player_pos, home_pos, roam_r, speed * 1.25, step_dt)
				elif bool(sp_ai.get("triggers_regen", false)) or bool(sp_ai.get("triggers_split", false)):
					alertness = 0.94
					hostile_glow = true
					next_habit = "alert"
					desired_prim = str(sp_ai.get("clip", "special"))
					desired_vel = Vector3.ZERO
				elif pack_call_active > 0.0:
					alertness = 0.96
					hostile_glow = true
					next_habit = "pack_call"
					desired_prim = str(c.get("pack_call_primitive", "pack_howl"))
					desired_vel = Vector3.ZERO
					if dist_player > 0.15:
						look_target = player_pos
				elif (dist_player <= aggro_r or pack_called_in) and c_node.position.distance_to(home_pos) < roam_r * 2.2:
					alertness = 0.92
					hostile_glow = true
					if (bool(c.get("can_pack_call", false)) or bool(sp_ai.get("rally_allies", false))) and pack_call_cd <= 0.0 and dist_player > atk_r * 1.4:
						c["pack_call_timer"] = 1.4
						c["pack_call_cooldown"] = 10.0
						next_habit = "pack_call"
						desired_prim = str(sp_ai.get("clip", str(c.get("pack_call_primitive", "pack_howl")))) if bool(sp_ai.get("rally_allies", false)) else str(c.get("pack_call_primitive", "pack_howl"))
						desired_vel = Vector3.ZERO
						look_target = player_pos
						if not pack_group.is_empty():
							fresh_pack_alerts[pack_group] = c_node.position
					elif dist_player <= atk_r:
						next_habit = "alert"
						var bear_tele_rem: float = maxf(0.0, float(c.get("bear_telegraph_s", 0.0)) - step_dt)
						c["bear_telegraph_s"] = bear_tele_rem
						if is_bear_species(c):
							if bear_tele_rem > 0.0:
								desired_prim = "bear_rear_roar"
							elif bool(c.get("bear_telegraph_pending", false)):
								c["bear_telegraph_pending"] = false
								desired_prim = "bear_maul"
								c["attack_cooldown"] = float(c.get("attack_interval", 1.8))
								c["last_attack_tick"] = int(_sim_clock * 60.0)
							elif atk_cd <= 0.0:
								c["bear_telegraph_s"] = 0.50
								c["bear_telegraph_pending"] = true
								desired_prim = "bear_rear_roar"
							else:
								desired_prim = "prowl"
						elif atk_cd <= 0.0:
							desired_prim = str(sp_ai.get("clip", "attack")) if not sp_ai.is_empty() else "attack"
							c["attack_cooldown"] = float(c.get("attack_interval", 1.8))
							c["last_attack_tick"] = int(_sim_clock * 60.0)
						else:
							desired_prim = "prowl"
						desired_vel = Vector3.ZERO
						if dist_player > 0.15:
							look_target = player_pos
					else:
						next_habit = "alert"
						var sp_beh: String = str(sp_ai.get("behavior", ""))
						desired_prim = str(sp_ai.get("clip", "run")) if (not sp_ai.is_empty() and not sp_beh.is_empty() and sp_beh != "patrol_territory") else ("run" if dist_player > atk_r * 1.8 else "prowl")
						if sp_beh in ["bear_territorial_rear_roar", "spider_threat_rear", "dragonkin_territorial_intimidate", "griffin_wing_mantle_warn"]:
							c["has_warned"] = true
						var chase_dir: Vector3 = horiz_player.normalized() if dist_player > 0.05 else Vector3.FORWARD
						desired_vel = chase_dir * speed * (1.25 if desired_prim == "run" else 0.72)
						look_target = player_pos
				elif camp_order_ttl > 0.0 and c.has("camp_order_target_pos") and dist_player > atk_r:
					var camp_tgt: Vector3 = c["camp_order_target_pos"] as Vector3
					var to_slot := Vector3(camp_tgt.x - c_node.position.x, 0.0, camp_tgt.z - c_node.position.z)
					var slot_dist: float = to_slot.length()
					var ord_kind: String = str(c.get("camp_order_kind", ""))
					var ord_clip: String = str(c.get("camp_order_clip", "prowl"))
					alertness = 0.86 if ord_kind in ["flank_pincer_slot", "wedge_slot", "kite_slot", "horn_alarm_rally", "grab_weapon_rack"] else 0.52
					hostile_glow = ord_kind in ["flank_pincer_slot", "wedge_slot", "kite_slot", "horn_alarm_rally"]
					next_habit = "flee" if ord_kind == "retreat_burrow" else ("pack_call" if ord_kind == "horn_alarm_rally" else ("alert" if hostile_glow else "patrol"))
					is_flee_motion = (ord_kind == "retreat_burrow")
					if slot_dist > 0.85:
						var slot_dir: Vector3 = to_slot / slot_dist
						var spd_mult: float = 1.15 if (ord_kind == "retreat_burrow" or hostile_glow) else 0.65
						desired_vel = slot_dir * speed * spd_mult
						desired_prim = "run" if spd_mult >= 1.0 else "walk"
					else:
						desired_vel = Vector3.ZERO
						desired_prim = ord_clip if not ord_clip.is_empty() else "scan"
						if dist_player > 0.15 and dist_player <= alert_r * 1.4:
							look_target = player_pos
				elif dist_player <= alert_r:
					alertness = 0.74
					next_habit = "alert"
					desired_prim = str(sp_ai.get("clip", str(c.get("alert_primitive", "scan")))) if not sp_ai.is_empty() else str(c.get("alert_primitive", "scan"))
					desired_vel = Vector3.ZERO
					if dist_player > 0.15:
						look_target = player_pos
				else:
					var patrol_out: Dictionary = _step_ecology_patrol(c, c_node, home_pos, roam_r, speed * (0.72 if nocturnal_boost else 0.55), step_dt)
					desired_prim = str(patrol_out["primitive"])
					desired_vel = patrol_out["velocity"] as Vector3
					next_habit = str(patrol_out["habit"])
		elif disp == "skittish" and (dist_player < 6.5 or (flee_commit_t > 0.0 and dist_player < 6.5 + FLEE_HYSTERESIS_EXIT_PAD_M)):
			alertness = 0.85
			next_habit = "flee"
			is_flee_motion = true
			desired_prim = "stotting_flee" if clade == "herbivore" else "run"
			desired_vel = _compute_hysteresis_flee_velocity(c, c_node.position, player_pos, home_pos, roam_r, speed * 1.35, step_dt)
		elif disp == "skittish" and dist_player < 11.0:
			c["flee_commit_dir"] = Vector3.ZERO
			alertness = 0.64
			next_habit = "alert"
			desired_prim = "grazing_alert" if clade == "herbivore" else "listen"
			desired_vel = Vector3.ZERO
			if dist_player > 0.15:
				look_target = player_pos
		else:
			c["flee_commit_dir"] = Vector3.ZERO
			if sim_is_raining_hostile and is_diurnal_shelter_species(c):
				var sh_pos: Vector3 = _resolve_shelter_position(c, null)
				var to_sh := Vector3(sh_pos.x - c_node.position.x, 0.0, sh_pos.z - c_node.position.z)
				if to_sh.length() > 1.2:
					desired_prim = "walk"
					desired_vel = to_sh.normalized() * speed * 0.68
					next_habit = "patrol"
				else:
					desired_prim = "huddle"
					desired_vel = Vector3.ZERO
					next_habit = "rest"
			elif sim_is_night_deep and is_diurnal_shelter_species(c):
				desired_prim = "sleep"
				desired_vel = Vector3.ZERO
				next_habit = "rest"
			else:
				var planner_cd: float = maxf(0.0, float(c.get("_planner_timer", 0.0)) - step_dt)
				if planner_cd <= 0.0:
					c["_planner_timer"] = 1.25
					_scratch_planner_ctx.clear()
					_scratch_planner_ctx["hour"] = sim_hour
					_scratch_planner_ctx["weather"] = sim_weather
					_scratch_planner_ctx["is_raining"] = sim_is_raining_planner
					_scratch_planner_ctx["nearby_fire"] = bool(c.get("nearby_fire", false))
					_scratch_planner_ctx["threat01"] = 0.0
					var plan: Dictionary = evaluate_ecology_planner(c, _scratch_planner_ctx)
					var p_intent: String = str(plan.get("intent", "patrol"))
					if p_intent in ["seek_shelter_rain", "sleep_rest", "groom_shake_water", "gather_by_fire", "warm_self", "sunbathe"]:
						desired_prim = str(plan.get("primitive", "idle"))
						desired_vel = Vector3.ZERO
						next_habit = str(plan.get("habit", "rest"))
						c["_planner_hold_prim"] = desired_prim
						c["_planner_hold_habit"] = next_habit
					else:
						c["_planner_hold_prim"] = ""
				else:
					c["_planner_timer"] = planner_cd

				var hold_prim: String = str(c.get("_planner_hold_prim", ""))
				if not hold_prim.is_empty():
					desired_prim = hold_prim
					desired_vel = Vector3.ZERO
					next_habit = str(c.get("_planner_hold_habit", "rest"))
				else:
					var eco_out: Dictionary = _step_ecology_patrol(c, c_node, home_pos, roam_r, speed * (0.72 if nocturnal_boost else 0.45), step_dt)
					desired_prim = str(eco_out["primitive"])
					desired_vel = eco_out["velocity"] as Vector3
					next_habit = str(eco_out["habit"])

		# Final clade dignity safeguard before driving CreatureAnimator
		if not is_action_allowed_for_clade(clade, desired_prim):
			var safe_cue: Dictionary = resolve_emergent_animator_cue(c, desired_prim)
			desired_prim = str(safe_cue["primitive"])

		c["ecology_habit"] = next_habit
		c_node.set_meta("ecology_habit", next_habit)

		# Apply smooth acceleration/deceleration + bounded turn-rate + terrain grounding
		if override_ttl > 0.0:
			var base_pos_ov: Vector3 = c.get("world_pos", c_node.position) as Vector3
			var kb_vel_ov: Vector3 = c.get("knockback_vel", Vector3.ZERO) as Vector3
			var tot_ov: Vector3 = desired_vel + kb_vel_ov
			if tot_ov.length_squared() > 1e-6:
				var next_pos_ov: Vector3 = base_pos_ov + Vector3(tot_ov.x, 0.0, tot_ov.z) * step_dt
				if cid_s == "hunt_contract_target":
					next_pos_ov = _supported_hunt_position(c, next_pos_ov)
				else:
					next_pos_ov.y = sample_ground_y(next_pos_ov.x, next_pos_ov.z, home_pos.y, has_ground_sampler()) + _creature_ground_offset_y(c, c_node)
				base_pos_ov = next_pos_ov
			c["world_pos"] = base_pos_ov
			c_node.position = base_pos_ov
			if anim != null and is_instance_valid(anim):
				anim.set("_base_root_pos", base_pos_ov)
			c["knockback_vel"] = kb_vel_ov.lerp(Vector3.ZERO, clampf(step_dt * 7.5, 0.0, 1.0))
		else:
			c["_kinematics_primitive"] = desired_prim
			_apply_smooth_kinematics_step(c, c_node, desired_vel, look_target, step_dt, is_flee_motion, cid_s != "hunt_contract_target")

		var base_pos: Vector3 = c.get("world_pos", c_node.position) as Vector3
		var base_yaw: float = float(c.get("facing_yaw", c_node.rotation.y))

		if anim != null and is_instance_valid(anim):
			var prev_prim: String = str(c.get("active_primitive", "idle"))
			var prim_changed: bool = (desired_prim != prev_prim)
			if prim_changed:
				c["active_primitive"] = desired_prim
				var cue_chan: String = "combat" if desired_prim in ["attack", "bear_maul", "bear_rear_roar", "lizard_swim_ambush", "venom_sting", "venom_spit", "silk_shoot", "shamble_lunge", "charge"] else (
					"social" if next_habit == "pack_call" or desired_prim in ["monster_sentry_scan", "monster_alarm_horn", "campfire_banter", "celebrate_beat", "chest_beat_roar", "bandit_whistle_signal"] else (
						"forage" if desired_prim in ["graze", "peck", "forage", "ruminate", "drink", "dig", "corpse_feast", "roast_food"] else (
							"head_look" if desired_prim in ["sniff", "grazing_alert", "listen"] else (
								"environment" if desired_prim in ["huddle", "monster_campfire_gather", "warm_fire"] else (
									"locomotion" if desired_prim in ["walk", "run", "prowl", "trot", "stotting_flee", "wolf_snarl_stalk", "stalk_chase", "monster_raid_march"] else "posture"
								)
							)
						)
					)
				)
				var cue_payload: Dictionary = {
					"primitive": desired_prim,
					"channel": cue_chan,
					"intensity": 0.92 if desired_prim in ["attack", "bear_maul", "bear_rear_roar", "run", "stotting_flee", "wing_mantle", "monster_alarm_horn", "lizard_swim_ambush", "venom_sting", "chest_beat_roar", "celebrate_beat", "charge"] or next_habit == "pack_call" else 0.68,
					"loop_mode": "once" if desired_prim in ["attack", "bear_maul", "bear_rear_roar", "monster_alarm_horn", "lizard_swim_ambush", "venom_sting", "silk_shoot", "chest_beat_roar"] else "loop",
					"variant_seed": int(c.get("seed", 1)),
				}
				var active_cs: String = str(c.get("combat_set", ""))
				if desired_prim == "attack" and not active_cs.is_empty():
					cue_payload["combat_set"] = active_cs
					cue_payload["weapon_id"] = str(c.get("weapon_id", ""))
				anim.transition_to_cue(cue_payload, 0.18)

			var should_step_c_anim: bool = true
			var c_anim_dt: float = minf(step_dt, 0.1)
			if ai_band == 2 and not prim_changed and bool(c.get("_anim_stepped_once", false)):
				should_step_c_anim = false
			elif ai_band == 0 and not prim_changed and dist_3d_c > DISTANT_ANIM_THROTTLE_DIST_M and bool(c.get("_anim_stepped_once", false)):
				var c_accum: float = float(c.get("_anim_accum", 0.0)) + step_dt
				var c_interval: float = VERY_FAR_ANIM_STEP_INTERVAL_S if dist_3d_c > VERY_FAR_ANIM_DIST_M else DISTANT_ANIM_STEP_INTERVAL_S
				if c_accum < c_interval:
					c["_anim_accum"] = c_accum
					should_step_c_anim = false
				else:
					c["_anim_accum"] = 0.0
					c_anim_dt = minf(c_accum, 0.1)
			else:
				c["_anim_accum"] = 0.0

			if should_step_c_anim:
				c["_anim_stepped_once"] = true
				anim.set("_base_root_pos", base_pos)
				anim.set("_base_root_rot", Vector3(0.0, base_yaw, 0.0))
				anim.set_creature_context(str(c.get("family_id", "wolf")), ambient_light, alertness)
				anim.step_animation(c_anim_dt)
				_harvest_animator_vfx_events(c, anim, base_pos, base_yaw)
				if ai_band == 0:
					var eye_st: Dictionary = anim.get_eye_state()
					c["last_eye_state"] = eye_st
					_sync_eye_materials(c, eye_st, ambient_light, hostile_glow or nocturnal_boost)

		# Record guild step telemetry for active guild-affiliated creatures stepped directly in
		# step_visuals() (e.g., player-engaged hostiles), avoiding double-counting deferred actors.
		if enable_guild_ai and cid_s != "hunt_contract_target" and override_ttl <= 0.0 and stun_timer <= 0.0 and not is_undead_or_bat_species(c):
			var active_guild_id: String = str(c.get("ecology_guild", "")).strip_edges()
			if active_guild_id.is_empty():
				active_guild_id = classify_creature_ecology_guild(c)
			if not active_guild_id.is_empty():
				_guild_step_counts[active_guild_id] = int(_guild_step_counts.get(active_guild_id, 0)) + 1

	# Propagate pack_call rally alerts to nearby packmates within 28m
	if not fresh_pack_alerts.is_empty():
		for ally: Dictionary in _creatures:
			if not bool(ally.get("alive", true)):
				continue
			var pg: String = str(ally.get("pack_group", ""))
			if not fresh_pack_alerts.has(pg):
				continue
			var a_node: Node3D = ally.get("node", null) as Node3D
			if a_node == null or not is_instance_valid(a_node):
				continue
			var call_origin: Vector3 = fresh_pack_alerts[pg] as Vector3
			if a_node.position.distance_to(call_origin) <= 28.0:
				ally["pack_alert_timer"] = maxf(float(ally.get("pack_alert_timer", 0.0)), 6.0)

	# 2b. Finalize decayed corpses & advance time-/distance-gated ecological respawns
	if not _scratch_decayed_ids.is_empty() or not _pending_respawn_queue.is_empty():
		_step_corpse_decay_and_respawns(dt, sim_state, player_pos)

	# 3. Step Living Ecosystem 9-Guild AI (ALL 9/9 guilds active cleanly in one unified pass!)
	var player_speed_est: float = 0.0
	if _has_last_player_pos and dt > 1e-4:
		player_speed_est = (player_pos - _last_player_pos).length() / dt
	_last_player_pos = player_pos
	_has_last_player_pos = true

	if enable_guild_ai and not _scratch_guild_driven_ids.is_empty():
		if guild_replan_due:
			_scratch_guild_stimuli.clear()
			var custom_stim_raw: Variant = sim_state.get("guild_stimuli", null)
			if custom_stim_raw is Dictionary:
				var cs: Dictionary = custom_stim_raw as Dictionary
				for k_v: Variant in cs.keys():
					_scratch_guild_stimuli[k_v] = cs[k_v]
			if not _scratch_guild_stimuli.has("day_phase01"):
				_scratch_guild_stimuli["day_phase01"] = clampf(sim_hour / 24.0, 0.0, 1.0)
			if not _scratch_guild_stimuli.has("hour"):
				_scratch_guild_stimuli["hour"] = sim_hour
			if not _scratch_guild_stimuli.has("is_raining"):
				_scratch_guild_stimuli["is_raining"] = sim_weather in ["rain", "storm", "heavy_rain"]
			if not _scratch_guild_stimuli.has("ambient_light"):
				_scratch_guild_stimuli["ambient_light"] = ambient_light
			if not _scratch_guild_stimuli.has("player_pos"):
				_scratch_guild_stimuli["player_pos"] = player_pos
			if not _scratch_guild_stimuli.has("player_speed"):
				_scratch_guild_stimuli["player_speed"] = float(sim_state.get("player_speed", player_speed_est))
			if not _scratch_guild_stimuli.has("player_splashing"):
				_scratch_guild_stimuli["player_splashing"] = bool(sim_state.get("player_splashing", false))
			_scratch_guild_stimuli["_called_from_step_visuals"] = true
			_scratch_guild_stimuli["_visual_pass_filter"] = true
			step_living_ecosystem_guilds(dt, _scratch_guild_stimuli)
		else:
			_step_cached_guild_kinematics_pass(dt, ambient_light)


func _count_living_creatures() -> int:
	var n: int = 0
	for c: Dictionary in _creatures:
		if bool(c.get("alive", true)) and str(c.get("id", "")) != "hunt_contract_target":
			n += 1
	return n


func _step_corpse_decay_and_respawns(dt: float, sim_state: Dictionary, player_pos: Vector3) -> void:
	var tuning: Dictionary = get_ecology_tuning()
	# 1. Advance already-pending respawn cooldowns BEFORE enqueuing newly decayed corpses
	#    (avoids double-decrementing dt on the decay frame)
	if not _pending_respawn_queue.is_empty():
		var min_viewer_dist: float = float(sim_state.get("min_respawn_viewer_dist_m", tuning.get("min_respawn_viewer_dist_m", 45.0)))
		var q_tier: String = str(sim_state.get("quality_tier", _active_quality_tier))
		var tier_cap: int = get_quality_tier_cap(q_tier)
		var p2 := Vector2(player_pos.x, player_pos.z)

		for idx: int in range(_pending_respawn_queue.size() - 1, -1, -1):
			var slot: Dictionary = _pending_respawn_queue[idx]
			var cd_rem: float = maxf(0.0, float(slot.get("cooldown_remaining_s", 0.0)) - dt)
			slot["cooldown_remaining_s"] = cd_rem
			if cd_rem > 0.0:
				continue
			var home_p: Vector3 = slot.get("home_pos", Vector3.ZERO) as Vector3
			if p2.distance_to(Vector2(home_p.x, home_p.z)) < min_viewer_dist:
				_respawn_stats["respawns_deferred_distance"] = int(_respawn_stats["respawns_deferred_distance"]) + 1
				continue
			var is_streamed: bool = bool(slot.get("was_streamed", false))
			var cur_count: int = _streamed_biome_creatures.size() if is_streamed else _count_living_creatures()
			if cur_count >= tier_cap:
				_respawn_stats["respawns_deferred_cap"] = int(_respawn_stats["respawns_deferred_cap"]) + 1
				continue

			var hyd: SeedAssetHydrator = _cached_hydrator if _cached_hydrator != null else SeedAssetHydrator.new()
			_cached_hydrator = hyd
			var respawned_ok: bool = false
			var camp_id: String = str(slot.get("camp_id", ""))
			if not camp_id.is_empty() and slot.has("camp_meta") and slot.has("camp_member_spec"):
				var cm: Dictionary = slot["camp_meta"] as Dictionary
				var ms: Dictionary = (slot["camp_member_spec"] as Dictionary).duplicate(true)
				ms["anchor_pos"] = home_p
				var crec: Dictionary = spawn_camp_roster_member(cm, ms, hyd)
				if not crec.is_empty():
					crec["respawn_generation"] = int(slot.get("respawn_generation", 1))
					respawned_ok = true
			else:
				var target_pool: String = str(slot.get("sub_biome_id", slot.get("belt_id", "dawncrest_alluvial_farmland")))
				if not get_ecology_spawn_pools().has(target_pool):
					target_pool = resolve_sub_biome_for_id(str(slot.get("belt_id", "dawncrest_alluvial_farmland")))
				var next_gen: int = int(slot.get("respawn_generation", 1))
				var next_seed: int = int(slot.get("cell_seed", 0)) + next_gen * 131
				var grounded_anchor := Vector3(home_p.x, sample_ground_y(home_p.x, home_p.z, home_p.y, true), home_p.z)
				var batch: Array[Dictionary] = spawn_biome_belt_encounter(hyd, target_pool, grounded_anchor, 1, next_seed, _last_sim_hour, _last_sim_weather)
				if not batch.is_empty():
					var fresh: Dictionary = batch[0]
					fresh["respawn_generation"] = next_gen
					fresh["cell_key"] = str(slot.get("cell_key", ""))
					if not is_streamed:
						_streamed_biome_creatures.erase(str(fresh.get("id", "")))
						fresh["was_streamed"] = false
					respawned_ok = true
			if respawned_ok:
				_pending_respawn_queue.remove_at(idx)
				_respawn_stats["respawns_completed"] = int(_respawn_stats["respawns_completed"]) + 1

	# 2. Recycle newly decayed corpses cleanly (zero orphan nodes) and enqueue respawn slots
	for cid: String in _scratch_decayed_ids:
		if cid.is_empty() or not _creature_index.has(cid):
			continue
		var c: Dictionary = _creature_index[cid] as Dictionary
		if bool(c.get("alive", true)) or bool(c.get("corpse_decayed", false)):
			continue
		c["corpse_decayed"] = true
		_respawn_stats["corpses_decayed"] = int(_respawn_stats["corpses_decayed"]) + 1
		var was_streamed: bool = _streamed_biome_creatures.has(cid) or bool(c.get("was_streamed", false))
		var stream_meta: Dictionary = _streamed_biome_creatures.get(cid, {}) as Dictionary
		if bool(c.get("respawn_eligible", cid != "hunt_contract_target")):
			var rem_cd: float = maxf(0.0, float(c.get("respawn_cooldown_remaining_s", 0.0)))
			var belt_id: String = str(stream_meta.get("belt_id", c.get("belt_id", c.get("zone", "dawncrest_alluvial_farmland"))))
			var biome_id: String = str(stream_meta.get("biome_id", c.get("biome_id", "wildflower_meadow")))
			var sub_biome_id: String = str(stream_meta.get("sub_biome_id", c.get("sub_biome_id", resolve_sub_biome_for_id(belt_id))))
			var camp_id: String = str(c.get("camp_id", ""))
			var cell_key: String = str(stream_meta.get("cell_key", c.get("cell_key", "%s|%d" % [belt_id, int(c.get("cell_seed", 0))])))
			var ready_clock: float = _sim_clock + rem_cd
			if not cell_key.is_empty():
				_cell_respawn_cooldowns[cell_key] = maxf(float(_cell_respawn_cooldowns.get(cell_key, 0.0)), ready_clock)
			if not camp_id.is_empty():
				_camp_respawn_cooldowns[camp_id] = maxf(float(_camp_respawn_cooldowns.get(camp_id, 0.0)), ready_clock)
			var slot: Dictionary = {
				"original_id": cid,
				"belt_id": belt_id,
				"biome_id": biome_id,
				"sub_biome_id": sub_biome_id,
				"zone": str(c.get("zone", belt_id)),
				"camp_id": camp_id,
				"home_pos": c.get("home_pos", c.get("world_pos", Vector3.ZERO)) as Vector3,
				"was_streamed": was_streamed,
				"cell_key": cell_key,
				"cell_seed": int(c.get("cell_seed", 0)),
				"cooldown_remaining_s": rem_cd,
				"respawn_generation": int(c.get("respawn_generation", 0)) + 1,
				"roam_radius": float(c.get("roam_radius", 16.0)),
			}
			if c.has("_camp_meta_ref") and c.has("_camp_member_spec"):
				slot["camp_meta"] = (c["_camp_meta_ref"] as Dictionary).duplicate(true)
				slot["camp_member_spec"] = (c["_camp_member_spec"] as Dictionary).duplicate(true)
			_pending_respawn_queue.append(slot)
		_streamed_biome_creatures.erase(cid)
		_creature_index.erase(cid)
		_creatures.erase(c)
		var c_node: Variant = c.get("node", null)
		if c_node is Node and is_instance_valid(c_node):
			var n: Node = c_node as Node
			if n.get_parent() != null:
				n.get_parent().remove_child(n)
			n.free()
	_scratch_decayed_ids.clear()


func step_collective_camp_coordination(
	delta: float,
	sim_state: Dictionary,
	player_pos: Vector3,
	force: bool = false
) -> Dictionary:
	var cadence_s: float = maxf(0.1, float(get_ecology_tuning().get("camp_coordination_cadence_s", 1.0)))
	_camp_coord_accum_s += maxf(0.0, delta)
	if not force and _camp_coord_accum_s < cadence_s:
		return {"ok": true, "skipped": true, "camps_evaluated": 0, "orders_applied": 0}
	_camp_coord_accum_s = 0.0

	_scratch_camp_groups.clear()
	for c: Dictionary in _creatures:
		if not bool(c.get("alive", true)):
			continue
		var cid_camp: String = str(c.get("camp_id", "")).strip_edges()
		if cid_camp.is_empty():
			continue
		var c_node: Node3D = c.get("node", null) as Node3D
		if c_node == null or not is_instance_valid(c_node):
			continue
		if not _scratch_camp_groups.has(cid_camp):
			_scratch_camp_groups[cid_camp] = []
		(_scratch_camp_groups[cid_camp] as Array).append(c)

	if _scratch_camp_groups.is_empty():
		_camp_coord_stats["camps_active"] = 0
		return {"ok": true, "camps_evaluated": 0, "orders_applied": 0, "decisions": {}}

	var sim_hour: float = fposmod(float(sim_state.get("hour", _last_sim_hour)), 24.0)
	var sim_weather: String = str(sim_state.get("weather", _last_sim_weather)).to_lower()
	var is_raining: bool = sim_weather in ["rain", "storm", "heavy_rain"]
	var agent: Node = ensure_rust_npc_agent()
	var can_rust: bool = agent != null and agent.has_method("decide_camp_collective_json")
	var camps_evaluated: int = 0
	var orders_applied: int = 0
	var decisions_by_camp: Dictionary = {}

	for camp_id_v: Variant in _scratch_camp_groups.keys():
		var camp_id: String = str(camp_id_v)
		var members: Array = _scratch_camp_groups[camp_id_v] as Array
		if members.is_empty():
			continue
		var meta: Dictionary = _camp_runtime_meta.get(camp_id, {}) as Dictionary
		var center: Vector3 = meta.get("center", (members[0] as Dictionary).get("home_pos", Vector3.ZERO)) as Vector3
		var alarm_r: float = float(meta.get("alarm_radius_m", 46.0))
		var lair_tier: int = clampi(int(meta.get("lair_tier", 2)), 1, 3)
		var camp_species: String = str(meta.get("species_id", (members[0] as Dictionary).get("family_id", "goblin")))
		var camp_state: String = str(meta.get("state", "calm_routine"))
		var init_count: int = maxi(int(meta.get("initial_member_count", members.size())), members.size())

		var intruder_in_range: bool = Vector2(player_pos.x - center.x, player_pos.z - center.z).length() <= alarm_r
		if intruder_in_range:
			meta["elapsed_alarm_s"] = float(meta.get("elapsed_alarm_s", 0.0)) + cadence_s
		else:
			meta["elapsed_alarm_s"] = maxf(0.0, float(meta.get("elapsed_alarm_s", 0.0)) - cadence_s * 0.5)
			if float(meta["elapsed_alarm_s"]) <= 0.01:
				camp_state = "calm_routine"

		var has_alpha_role: bool = false
		var alpha_alive: bool = false
		_scratch_camp_members.clear()
		var member_by_id: Dictionary = {}
		for m_v: Variant in members:
			var m: Dictionary = m_v as Dictionary
			var aid: String = str(m.get("id", ""))
			var m_node: Node3D = m["node"] as Node3D
			var m_role: String = str(m.get("camp_role", "grunt"))
			if m_role in ["chief", "alpha", "lord", "captain"] or bool(m.get("is_commander", false)):
				has_alpha_role = true
				alpha_alive = true
			var max_hp: float = maxf(1.0, float(m.get("max_hp", 60.0)))
			var hp_r: float = clampf(float(m.get("hp", max_hp)) / max_hp, 0.0, 1.0)
			_scratch_camp_members.append({
				"actor_id": aid,
				"species_id": str(m.get("family_id", camp_species)),
				"role": m_role,
				"hp_ratio": hp_r,
				"pos": _vec3_to_arr(m_node.position),
				"has_weapon": not str(m.get("weapon_id", "")).is_empty(),
			})
			member_by_id[aid] = m
		if not has_alpha_role:
			alpha_alive = members.size() >= maxi(1, int(ceil(float(init_count) * 0.45)))

		var nearby_ids: Array = []
		var nearby_dists: Dictionary = {}
		var relay_range: float = 130.0 if lair_tier >= 3 else (90.0 if lair_tier == 2 else 0.0)
		if relay_range > 0.0:
			for other_id_v: Variant in _camp_runtime_meta.keys():
				var other_id: String = str(other_id_v)
				if other_id == camp_id:
					continue
				var other_c: Vector3 = (_camp_runtime_meta[other_id] as Dictionary).get("center", Vector3.ZERO) as Vector3
				var od: float = center.distance_to(other_c)
				if od <= relay_range:
					nearby_ids.append(other_id)
					nearby_dists[other_id] = od

		var ssot_camp_prof: Dictionary = get_hostile_mob_profile_for_faction(str(meta.get("hostile_mob_profile_id", meta.get("faction_id", camp_species))))
		_scratch_camp_payload.clear()
		_scratch_camp_payload["camp_id"] = camp_id
		_scratch_camp_payload["camp_species_id"] = camp_species
		_scratch_camp_payload["hostile_mob_profile_id"] = str(ssot_camp_prof.get("faction_id", meta.get("hostile_mob_profile_id", "")))
		_scratch_camp_payload["camp_behavior_profile"] = str(ssot_camp_prof.get("camp_behavior_profile", meta.get("camp_behavior_profile", "")))
		_scratch_camp_payload["alarm_horn_enabled"] = bool(ssot_camp_prof.get("alarm_horn_enabled", meta.get("alarm_horn_enabled", true)))
		_scratch_camp_payload["night_activity_bias"] = str(ssot_camp_prof.get("night_activity_bias", meta.get("night_activity_bias", "diurnal")))
		_scratch_camp_payload["rig_domain"] = str(ssot_camp_prof.get("rig_domain", meta.get("rig_domain", "creature_bespoke")))
		_scratch_camp_payload["lair_tier"] = lair_tier
		_scratch_camp_payload["camp_state"] = camp_state
		_scratch_camp_payload["members"] = _scratch_camp_members
		_scratch_camp_payload["initial_member_count"] = init_count
		_scratch_camp_payload["intruder_pos"] = _vec3_to_arr(player_pos) if intruder_in_range else null
		_scratch_camp_payload["alpha_alive"] = alpha_alive
		_scratch_camp_payload["weapon_rack_pos"] = _vec3_to_arr(meta.get("weapon_rack_pos", center + Vector3(2.0, 0.0, 0.0)) as Vector3)
		_scratch_camp_payload["burrow_entry_pos"] = _vec3_to_arr(meta.get("burrow_entry_pos", center + Vector3(-2.5, 0.0, 0.0)) as Vector3)
		_scratch_camp_payload["nearby_camp_ids"] = nearby_ids
		_scratch_camp_payload["nearby_camp_distances_m"] = nearby_dists
		_scratch_camp_payload["alarm_relay_range_m"] = relay_range
		_scratch_camp_payload["time_of_day_h"] = sim_hour
		_scratch_camp_payload["weather_rain"] = is_raining
		_scratch_camp_payload["elapsed_alarm_s"] = float(meta.get("elapsed_alarm_s", 0.0))

		var decision: Dictionary = {}
		if can_rust:
			var raw_reply: String = str(agent.call("decide_camp_collective_json", JSON.stringify(_scratch_camp_payload)))
			var parsed: Variant = JSON.parse_string(raw_reply)
			if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
				decision = parsed as Dictionary
				decision["backend"] = "SeedNpcAgentNode"
				_camp_coord_stats["rust_calls"] = int(_camp_coord_stats["rust_calls"]) + 1
		if decision.is_empty():
			var fb_orders: Array = []
			var next_st: String = "coordinated_engage" if intruder_in_range else "calm_routine"
			for rm_v: Variant in _scratch_camp_members:
				var rm: Dictionary = rm_v as Dictionary
				fb_orders.append({
					"actor_id": str(rm["actor_id"]),
					"role": str(rm["role"]),
					"intent": "point_and_taunt" if intruder_in_range else "patrol",
					"order_kind": "flank_pincer_slot" if intruder_in_range else "camp_routine_idle",
					"target_pos": _vec3_to_arr(player_pos) if intruder_in_range else rm["pos"],
					"formation_slot_index": null,
					"support_target_actor_id": null,
					"species_clip": "run" if intruder_in_range else "prowl",
					"reason": "gdscript_minimal_fallback",
				})
			decision = {
				"ok": true,
				"backend": "gdscript_minimal_fallback",
				"camp_id": camp_id,
				"lair_tier": lair_tier,
				"camp_state": next_st,
				"member_orders": fb_orders,
				"relay_alarm_to_camps": [],
				"spawn_burrow_reinforcements": 0,
				"formation_kind": "flank_pincer" if intruder_in_range else "camp_routine",
				"raid_pressure_delta": 0.25 if intruder_in_range else 0.0,
			}
			_camp_coord_stats["fallback_calls"] = int(_camp_coord_stats["fallback_calls"]) + 1

		meta["state"] = str(decision.get("camp_state", camp_state))
		meta["formation_kind"] = str(decision.get("formation_kind", "camp_routine"))
		meta["last_decision"] = decision
		_camp_runtime_meta[camp_id] = meta
		decisions_by_camp[camp_id] = decision
		camps_evaluated += 1

		# Relay alarm to neighboring camps if instructed by Rust coordinator
		for relay_cid_v: Variant in (decision.get("relay_alarm_to_camps", []) as Array):
			var relay_cid: String = str(relay_cid_v)
			if _camp_runtime_meta.has(relay_cid):
				var r_meta: Dictionary = _camp_runtime_meta[relay_cid] as Dictionary
				if str(r_meta.get("state", "calm_routine")) == "calm_routine":
					r_meta["state"] = "horn_alarm_rally"

		for ord_v: Variant in (decision.get("member_orders", []) as Array):
			if not (ord_v is Dictionary):
				continue
			var ord: Dictionary = ord_v as Dictionary
			var aid: String = str(ord.get("actor_id", ""))
			if not member_by_id.has(aid):
				continue
			var m_rec: Dictionary = member_by_id[aid] as Dictionary
			var tgt_raw: Vector3 = _vec3_from_variant(ord.get("target_pos", m_rec.get("world_pos", center)))
			tgt_raw.y = sample_ground_y(tgt_raw.x, tgt_raw.z, tgt_raw.y, has_ground_sampler())
			m_rec["camp_state"] = str(decision.get("camp_state", camp_state))
			m_rec["camp_order_kind"] = str(ord.get("order_kind", ""))
			m_rec["camp_order_intent"] = str(ord.get("intent", "patrol"))
			m_rec["camp_order_target_pos"] = tgt_raw
			m_rec["camp_formation_slot_index"] = ord.get("formation_slot_index", null)
			m_rec["camp_order_clip"] = str(ord.get("species_clip", "prowl"))
			m_rec["tactical_order"] = str(ord.get("order_kind", ""))
			m_rec["camp_order_ttl_s"] = cadence_s * 1.35
			orders_applied += 1

	_camp_coord_stats["evaluations"] = int(_camp_coord_stats["evaluations"]) + 1
	_camp_coord_stats["orders_applied"] = int(_camp_coord_stats["orders_applied"]) + orders_applied
	_camp_coord_stats["camps_active"] = camps_evaluated
	return {
		"ok": true,
		"camps_evaluated": camps_evaluated,
		"orders_applied": orders_applied,
		"decisions": decisions_by_camp,
	}


func interact_nearest(player_pos: Vector3, forward: Vector3, max_dist: float = 4.0) -> Dictionary:
	var fwd_xz: Vector3 = Vector3(forward.x, 0.0, forward.z)
	if fwd_xz.length_squared() > 1e-6:
		fwd_xz = fwd_xz.normalized()
	else:
		fwd_xz = Vector3(0.0, 0.0, -1.0)

	var best_score: float = INF
	var best_kind: String = ""
	var best_item: Dictionary = {}
	var best_dist: float = INF

	# 1. Check Living Voxel NPCs
	for npc: Dictionary in _npcs:
		var n_node: Node3D = npc.get("node", null) as Node3D
		if n_node == null or not is_instance_valid(n_node):
			continue
		var dvec: Vector3 = n_node.position - player_pos
		var dist: float = dvec.length()
		if dist > max_dist:
			continue
		var dir_xz: Vector3 = Vector3(dvec.x, 0.0, dvec.z)
		var align: float = fwd_xz.dot(dir_xz.normalized()) if dir_xz.length_squared() > 1e-5 else 1.0
		if dist > 2.2 and align < -0.15:
			continue
		var score: float = dist - align * 0.85
		if score < best_score:
			best_score = score
			best_kind = "npc"
			best_item = npc
			best_dist = dist

	# 2. Check Defeated Lootable Creatures
	for c: Dictionary in _creatures:
		if bool(c.get("alive", true)) or bool(c.get("looted", false)):
			continue
		var c_node: Node3D = c.get("node", null) as Node3D
		if c_node == null or not is_instance_valid(c_node):
			continue
		var dist: float = c_node.position.distance_to(player_pos)
		if dist > max_dist:
			continue
		var score: float = dist + 0.15
		if score < best_score:
			best_score = score
			best_kind = "loot"
			best_item = c
			best_dist = dist

	# 3. Check World Interactables (troughs, wooden bucket, anvil, workbench, chests)
	for it_raw: Variant in _world_interactables:
		if not (it_raw is Dictionary):
			continue
		var it: Dictionary = it_raw as Dictionary
		var wpos: Vector3 = it.get("world_position", Vector3.ZERO) as Vector3
		var dist: float = wpos.distance_to(player_pos)
		if dist > max_dist:
			continue
		var score: float = dist + 0.35
		if score < best_score:
			best_score = score
			best_kind = "world_prop"
			best_item = it
			best_dist = dist

	if best_kind.is_empty():
		return {
			"ok": false,
			"reason": "no_target_in_range",
			"max_dist": max_dist,
		}

	if best_kind == "npc":
		var role: String = str(best_item.get("role", "town_guard"))
		var profile: Dictionary = NPC_DIALOGUE_PROFILES.get(role, NPC_DIALOGUE_PROFILES["town_guard"]) as Dictionary
		var lines: Array = profile.get("lines", []) as Array
		var step_idx: int = int(best_item.get("dialogue_step", 0))
		var line: String = str(lines[step_idx % maxi(lines.size(), 1)]) if not lines.is_empty() else "..."
		best_item["dialogue_step"] = step_idx + 1

		var quest: Dictionary = (profile.get("quest", {}) as Dictionary).duplicate(true)
		var rt_receipt: Dictionary = {}
		if not quest.is_empty() and not bool(best_item.get("quest_offered", false)):
			best_item["quest_offered"] = true
			rt_receipt = _submit_runtime_command("accept_quest", {"quest_id": str(quest.get("id", "quest_npc"))})
		else:
			rt_receipt = _submit_runtime_command("query_summary", {})

		return {
			"ok": true,
			"kind": "npc",
			"target_id": str(best_item.get("id", "")),
			"npc_id": str(best_item.get("id", "")),
			"name_zh": str(best_item.get("name_zh", "")),
			"name_en": str(best_item.get("name_en", "")),
			"role": role,
			"district": str(best_item.get("district", "")),
			"dialogue_line": line,
			"dialogue_step": step_idx,
			"quest": quest,
			"trade_offers": (profile.get("trade_offers", []) as Array).duplicate(true),
			"craft_recipes": (profile.get("craft_recipes", []) as Array).duplicate(true),
			"distance_m": snappedf(best_dist, 0.01),
			"runtime_synced": bool(rt_receipt.get("synced", false)),
			"runtime_receipt": rt_receipt,
		}

	if best_kind == "loot":
		best_item["looted"] = true
		var loot_items: Array = (best_item.get("loot_table", []) as Array).duplicate(true)
		var gold_gain: int = int(best_item.get("gold_drop", 15))
		var xp_gain: int = int(best_item.get("xp_reward", 25))
		var rt_receipt: Dictionary = _submit_runtime_command("query_summary", {})
		return {
			"ok": true,
			"kind": "loot",
			"target_id": str(best_item.get("id", "")),
			"name_zh": str(best_item.get("name_zh", "")),
			"loot_items": loot_items,
			"gold_gain": gold_gain,
			"xp_gain": xp_gain,
			"distance_m": snappedf(best_dist, 0.01),
			"runtime_synced": bool(rt_receipt.get("synced", false)),
			"runtime_receipt": rt_receipt,
		}

	var rt_prop_receipt: Dictionary = _submit_runtime_command("query_summary", {})
	return {
		"ok": true,
		"kind": str(best_item.get("interactable_kind", "generic")),
		"target_id": str(best_item.get("interactable_id", "")),
		"label": str(best_item.get("interactable_label", "")),
		"hint": str(best_item.get("interactable_hint", "")),
		"world_position": best_item.get("world_position", Vector3.ZERO),
		"distance_m": snappedf(best_dist, 0.01),
		"runtime_synced": bool(rt_prop_receipt.get("synced", false)),
		"runtime_receipt": rt_prop_receipt,
	}


func apply_player_attack(
	origin: Vector3,
	forward: Vector3,
	damage: float,
	element: String = "physical"
) -> Dictionary:
	var norm_elem: String = element.strip_edges().to_lower()
	if norm_elem.is_empty():
		norm_elem = "physical"
	var base_dmg: float = maxf(damage, 1.0)
	var fwd_xz: Vector3 = Vector3(forward.x, 0.0, forward.z)
	if fwd_xz.length_squared() > 1e-6:
		fwd_xz = fwd_xz.normalized()
	else:
		fwd_xz = Vector3(0.0, 0.0, -1.0)

	var max_range: float = 8.5 if norm_elem in ["water", "fire", "ice"] else 5.2
	var hits: Array = []
	var defeated_ids: Array[String] = []
	var reactions: Array[String] = []
	var loot_drops: Array = []
	var any_runtime_synced: bool = false

	for c: Dictionary in _creatures:
		if not bool(c.get("alive", true)):
			continue
		if str(c.get("disposition", "passive")) != "hostile":
			continue
		var c_node: Node3D = c.get("node", null) as Node3D
		if c_node == null or not is_instance_valid(c_node):
			continue

		var delta_vec: Vector3 = c_node.position - origin
		var horiz: Vector3 = Vector3(delta_vec.x, 0.0, delta_vec.z)
		var dist: float = horiz.length()
		if dist > max_range:
			continue
		var dir_xz: Vector3 = horiz.normalized() if dist > 1e-4 else fwd_xz
		if dist > 2.2 and fwd_xz.dot(dir_xz) < 0.25:
			continue

		var reaction_res: Dictionary = _resolve_elemental_reaction(c, norm_elem)
		var mult: float = float(reaction_res.get("multiplier", 1.0))
		var reaction_name: String = str(reaction_res.get("reaction", ""))
		var final_dmg: float = snappedf(base_dmg * mult, 0.1)

		var next_hp: float = maxf(0.0, float(c.get("hp", 50.0)) - final_dmg)
		c["hp"] = next_hp
		c["element_status"] = str(reaction_res.get("next_status", c.get("element_status", "")))
		c["status_timer"] = float(reaction_res.get("status_duration", c.get("status_timer", 0.0)))
		if float(reaction_res.get("stun_sec", 0.0)) > 0.0:
			c["stun_timer"] = maxf(float(c.get("stun_timer", 0.0)), float(reaction_res["stun_sec"]))

		var kb_strength: float = 4.2 if norm_elem == "physical" else 3.2
		c["knockback_vel"] = dir_xz * kb_strength

		if not reaction_name.is_empty():
			reactions.append(reaction_name)

		var defeated: bool = next_hp <= 0.0
		if defeated:
			var drop: Dictionary = _kill_creature(c)
			defeated_ids.append(str(c.get("id", "")))
			loot_drops.append(drop)
		else:
			var anim: CreatureAnimator = c.get("animator", null) as CreatureAnimator
			if anim != null and is_instance_valid(anim):
				var react_prim: String = "stagger" if float(c.get("stun_timer", 0.0)) > 0.0 else "hit_flinch"
				c["active_primitive"] = react_prim
				anim.transition_to_cue({
					"primitive": react_prim,
					"channel": "combat",
					"intensity": 0.95,
					"loop_mode": "once",
					"variant_seed": int(c.get("seed", 1)),
				}, 0.08)
			_update_creature_hp_label(c)

		var status_to_sync: String = str(c.get("element_status", ""))
		if not status_to_sync.is_empty():
			var rt_res: Dictionary = _submit_runtime_command("apply_status", {
				"target": str(c.get("id", "")),
				"status": status_to_sync,
				"duration_ticks": 300,
			})
			if bool(rt_res.get("synced", false)):
				any_runtime_synced = true

		hits.append({
			"creature_id": str(c.get("id", "")),
			"name_zh": str(c.get("name_zh", "")),
			"damage": final_dmg,
			"element": norm_elem,
			"reaction": reaction_name,
			"element_status": str(c.get("element_status", "")),
			"hp_remaining": next_hp,
			"max_hp": float(c.get("max_hp", 50.0)),
			"defeated": defeated,
			"distance_m": snappedf(dist, 0.01),
		})

	return {
		"ok": true,
		"hit_count": hits.size(),
		"hits": hits,
		"defeated_ids": defeated_ids,
		"reactions": reactions,
		"loot_drops": loot_drops,
		"element": norm_elem,
		"runtime_synced": any_runtime_synced,
	}


func _resolve_elemental_reaction(c: Dictionary, incoming: String) -> Dictionary:
	var existing: String = str(c.get("element_status", "")).strip_edges().to_lower()
	var is_steam_golem: bool = str(c.get("entry_id", "")).contains("golem")

	if existing == "wet" and incoming == "ice":
		return {"reaction": "freeze", "multiplier": 1.45, "next_status": "frozen", "status_duration": 3.5, "stun_sec": 2.4}
	if existing == "wet" and incoming == "fire":
		return {"reaction": "vaporize_steam", "multiplier": 1.50, "next_status": "steamed", "status_duration": 2.0, "stun_sec": 0.4}
	if existing == "burning" and incoming == "water":
		return {"reaction": "vaporize_steam", "multiplier": 1.50, "next_status": "steamed", "status_duration": 2.0, "stun_sec": 0.4}
	if (existing == "frozen" or existing == "chilled") and incoming == "fire":
		return {"reaction": "melt", "multiplier": 1.60, "next_status": "wet", "status_duration": 4.0, "stun_sec": 0.3}
	if existing == "frozen" and incoming == "physical":
		return {"reaction": "shatter", "multiplier": 1.40, "next_status": "", "status_duration": 0.0, "stun_sec": 0.8}

	match incoming:
		"water":
			return {
				"reaction": "thermal_shock" if is_steam_golem else "",
				"multiplier": 1.35 if is_steam_golem else 1.0,
				"next_status": "wet",
				"status_duration": 6.0,
				"stun_sec": 0.6 if is_steam_golem else 0.0,
			}
		"fire":
			return {"reaction": "", "multiplier": 1.0, "next_status": "burning", "status_duration": 5.0, "stun_sec": 0.0}
		"ice":
			return {"reaction": "", "multiplier": 1.0, "next_status": "chilled", "status_duration": 5.5, "stun_sec": 0.25}
		_:
			return {"reaction": "", "multiplier": 1.0, "next_status": existing, "status_duration": float(c.get("status_timer", 0.0)), "stun_sec": 0.0}


func _kill_creature(c: Dictionary) -> Dictionary:
	var tuning: Dictionary = get_ecology_tuning()
	var corpse_s: float = maxf(0.0, float(c.get("corpse_despawn_s", tuning.get("corpse_despawn_s", 25.0))))
	var respawn_cd_s: float = maxf(0.0, float(c.get("respawn_cooldown_s", tuning.get("default_respawn_cooldown_s", 90.0))))
	c["alive"] = false
	c["hp"] = 0.0
	c["active_primitive"] = "death"
	c["death_clock_s"] = _sim_clock
	c["corpse_decay_remaining_s"] = corpse_s
	c["respawn_cooldown_remaining_s"] = respawn_cd_s
	c["corpse_decayed"] = false
	if not c.has("respawn_eligible"):
		c["respawn_eligible"] = str(c.get("id", "")) != "hunt_contract_target"
	_respawn_stats["kills"] = int(_respawn_stats["kills"]) + 1
	var anim: CreatureAnimator = c.get("animator", null) as CreatureAnimator
	if anim != null and is_instance_valid(anim):
		anim.transition_to_cue({
			"primitive": "death",
			"channel": "full_body",
			"intensity": 1.0,
			"loop_mode": "hold",
			"variant_seed": int(c.get("seed", 1)),
		}, 0.12)
	_update_creature_hp_label(c)
	return {
		"creature_id": str(c.get("id", "")),
		"name_zh": str(c.get("name_zh", "")),
		"loot_items": (c.get("loot_table", []) as Array).duplicate(true),
		"gold_drop": int(c.get("gold_drop", 15)),
		"xp_reward": int(c.get("xp_reward", 25)),
	}


func _spawn_npc(
	hydrator: SeedAssetHydrator,
	spec: Dictionary,
	hydrated_stats: Dictionary,
	pre_resolved_identity: Dictionary = {},
	restore_projection: bool = false
) -> Dictionary:
	var npc_id: String = str(spec.get("stable_npc_id", spec.get("id", "npc_0"))).strip_edges()
	var presenter: NpcAppearancePresenter = get_appearance_presenter()
	var identity: Dictionary = pre_resolved_identity
	if identity.is_empty():
		var spec_copy: Dictionary = spec.duplicate(true)
		spec_copy["id"] = npc_id
		identity = presenter.resolve_npc_identity(spec_copy, _world_seed, 0)

	var entry_id: String = str(identity.get("race_id", spec.get("entry_id", "c2_rc_race_morningstar_human")))
	var role: String = str(spec.get("role", identity.get("role", "town_guard")))
	var pos: Vector3 = _vec3_from_variant(spec.get("pos", Vector3.ZERO))
	var yaw: float = deg_to_rad(float(spec.get("rot_y_deg", 0.0)))
	var xform: Transform3D = Transform3D(Basis(Vector3.UP, yaw), pos)

	var profile: Dictionary = NPC_DIALOGUE_PROFILES.get(role, NPC_DIALOGUE_PROFILES["town_guard"]) as Dictionary
	var is_compact_race: bool = entry_id.contains("dwarf") or entry_id.contains("halfling") or entry_id.contains("gnome")
	var lateral_scale := clampf(0.5 + float(identity.get("shoulder_permille", 1000)) / 2000.0, 0.85, 1.18)
	var hres: Dictionary = hydrator.hydrate_asset(
		entry_id,
		_npcs_root,
		xform,
		{
			"node_name": npc_id,
			"visual_scale": Vector3(lateral_scale, float(identity.get("height_scale", 1.0)), lateral_scale),
			"as_creature": true,
			"family_id": "dwarf" if entry_id.contains("dwarf") else "human",
			"archetype": "biped",
			"fallback_size": Vector3(0.68, 1.48 if is_compact_race else 1.75, 0.50),
			"wearables": [],
			"collision": false,
			"interactable_id": npc_id,
			"interactable_kind": str(profile.get("interact_kind", "npc")),
			"interactable_label": str(spec.get("name_zh", npc_id)),
			"interactable_hint": str(profile.get("hint", "按 E 对话")),
		}
	)
	var src: String = str(hres.get("hydrated_from", "fallback"))
	hydrated_stats[src] = int(hydrated_stats.get(src, 0)) + 1

	var node: Node3D = hres.get("node", null) as Node3D
	if node == null:
		return {}

	# Hydrator adds the exported visual first, before the animator and physics.
	# Keep its handle so a fitted body can replace only the rendered geometry.
	if node.get_child_count() > 0 and node.get_child(0) is Node3D:
		node.set_meta("npc_exported_visual", node.get_child(0))

	# Project authoritative modular v2 appearance & real layered equipment via NpcAppearancePresenter
	var proj: Dictionary = presenter.project_npc_actor(npc_id, node, identity, {"restore_projection": restore_projection})
	var avatar_rig_res: AvatarRig = proj.get("avatar_rig", null) as AvatarRig
	var assembler_res: CharacterAssembler = proj.get("assembler", null) as CharacterAssembler
	var fitter_res: WearableFitter = proj.get("wearable_fitter", hres.get("wearable_fitter", null)) as WearableFitter
	var mounted_cnt: int = int(proj.get("mounted_count", 0))
	if mounted_cnt <= 0 and fitter_res != null and is_instance_valid(fitter_res):
		mounted_cnt = maxi(fitter_res.get_fitted_count(), int(fitter_res.get_v2_mounted_summary().get("mounted_count", 0)))

	# Add Jolt interaction collider (no visual mesh) for InteractionRay detection
	var ibody: StaticBody3D = StaticBody3D.new()
	ibody.name = "NpcInteractCollider"
	ibody.set_meta("interactable_id", npc_id)
	ibody.set_meta("interactable_kind", str(profile.get("interact_kind", "npc")))
	ibody.set_meta("interactable_label", str(spec.get("name_zh", npc_id)))
	ibody.set_meta("interactable_hint", str(profile.get("hint", "按 E 对话")))
	var icol: CollisionShape3D = CollisionShape3D.new()
	var cap: CapsuleShape3D = CapsuleShape3D.new()
	cap.radius = 0.36
	cap.height = 1.65
	icol.shape = cap
	icol.position = Vector3(0.0, 0.85, 0.0)
	ibody.add_child(icol)
	node.add_child(ibody)

	node.set_meta("npc_role", role)
	node.set_meta("outfitted", mounted_cnt >= 1)

	var npc_rec: Dictionary = {
		"id": npc_id,
		"_spawn_spec": spec.duplicate(true),
		"_hydrator": hydrator,
		"entry_id": entry_id,
		"role": role,
		"culture_id": str(identity.get("culture_id", "freeport")),
		"is_named_npc": bool(identity.get("is_named_npc", false)),
		"pinned_signature_items": (identity.get("pinned_signature_items", []) as Array).duplicate(true),
		"name_zh": str(spec.get("name_zh", npc_id)),
		"name_en": str(spec.get("name_en", npc_id)),
		"district": str(spec.get("district", "")),
		"family_id": "dwarf" if entry_id.contains("dwarf") else "human",
		"hydrated_from": src,
		"node": node,
		"animator": hres.get("animator", null),
		"avatar_rig": avatar_rig_res,
		"character_assembler": assembler_res,
		"wearable_fitter": fitter_res,
		"appearance_identity": identity,
		"visual_signature": str(proj.get("visual_signature", identity.get("visual_signature", ""))),
		"has_chancellor_surcoat": bool(proj.get("has_chancellor_surcoat", false)),
		"outfitted": mounted_cnt >= 1,
		"wearable_count": mounted_cnt,
		"eye_materials": hres.get("eye_materials", []),
		"home_pos": pos,
		"home_yaw": yaw,
		"dialogue_step": 0,
		"quest_offered": false,
		"_anim_accum": 0.0,
		"_anim_stepped_once": false,
		"_shadow_culled_state": -1,
		"_cloth_rigs": [],
		"_macro_shadow_meshes": [],
	}
	_refresh_actor_render_caches(npc_rec)
	return npc_rec


func _spawn_creature(
	hydrator: SeedAssetHydrator,
	spec: Dictionary,
	hydrated_stats: Dictionary
) -> Dictionary:
	var cid: String = str(spec.get("id", "creature_0"))
	var entry_id: String = AssetIds.resolve_canonical_asset_id(str(spec.get("entry_id", "cfam_wolf_grey_pack")))
	var pos: Vector3 = _vec3_from_variant(spec.get("pos", Vector3.ZERO))
	var raw_dom: String = str(spec.get("habitat_domain", "")).strip_edges().to_lower()
	var spawn_domain: String = raw_dom if not raw_dom.is_empty() else resolve_creature_habitat_domain(spec)
	var spawn_ground_y: float = sample_ground_y(pos.x, pos.z, pos.y, true) if has_ground_sampler() else pos.y
	if has_ground_sampler() and not bool(spec.get("preserve_exact_pos", false)) and cid != "hunt_contract_target":
		pos = resolve_habitat_position(pos, spec, true)
	var yaw: float = deg_to_rad(float(spec.get("rot_y_deg", 0.0)))
	var xform: Transform3D = Transform3D(Basis(Vector3.UP, yaw), pos)

	var default_init_prim: String = "idle"
	if spawn_domain == "air" and str(spec.get("archetype", "")).strip_edges().to_lower() != "floating_ethereal":
		default_init_prim = "fly_flap"
	var init_prim_s: String = str(spec.get("initial_primitive", default_init_prim))

	var options := {
		"node_name": cid,
		"as_creature": true,
		"family_id": str(spec.get("family_id", entry_id)),
		"attack_style": str(spec.get("attack_style", "")),
		"fallback_size": _vec3_from_variant(spec.get("fallback_size", Vector3(0.9, 0.95, 1.4))),
		"collision": false,
		"initial_primitive": init_prim_s,
	}
	if cid == "hunt_contract_target":
		# Let the formal sidecar supply the actual rig, including fish and birds.
		options["forbid_temp_fallback"] = true
	else:
		options["archetype"] = str(spec.get("archetype", "quadruped"))
	var hres: Dictionary = hydrator.hydrate_asset(entry_id, _creatures_root, xform, options)
	var src: String = str(hres.get("hydrated_from", "fallback"))
	hydrated_stats[src] = int(hydrated_stats.get(src, 0)) + 1

	var node: Node3D = hres.get("node", null) as Node3D
	if node == null:
		return {}
	if cid == "hunt_contract_target" and (src != "catalog" or bool(hres.get("fallback_resolved", false))):
		node.free()
		return {}

	var ground_offset_y: float = _compute_creature_ground_offset_y(node, hres)
	var base_ground_offset_y: float = ground_offset_y / maxf(absf(node.scale.y), 1e-4)
	var preserve_exact: bool = bool(spec.get("preserve_exact_pos", false))
	var spawned_grounded_air: bool = (
		spawn_domain == "air"
		and str(spec.get("archetype", "")).strip_edges().to_lower() != "floating_ethereal"
		and not _is_flight_primitive_name(init_prim_s)
	)
	if ground_offset_y > 0.0 and ((spawn_domain != "air" and spawn_domain != "water") or spawned_grounded_air) and not preserve_exact and cid != "hunt_contract_target":
		pos.y += ground_offset_y
		node.position = pos
	var spawn_anim: Variant = hres.get("animator", null)
	if spawn_anim != null and is_instance_valid(spawn_anim):
		spawn_anim.set("_base_root_pos", node.position)
		spawn_anim.set("_base_root_rot", Vector3(0.0, yaw, 0.0))
	node.set_meta("ground_offset_y", ground_offset_y)

	var max_hp: float = float(spec.get("max_hp", 60.0))
	var disp: String = str(spec.get("disposition", "passive"))
	var hp_label: Label3D = null
	if disp == "hostile":
		var bounds: AABB = hres.get("bounds", AABB(Vector3(-0.5, 0.0, -0.5), Vector3(1.0, 1.2, 1.0))) as AABB
		hp_label = Label3D.new()
		hp_label.name = "HostileHpBar"
		hp_label.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		hp_label.font_size = 24
		hp_label.pixel_size = 0.008
		hp_label.position = Vector3(0.0, maxf(bounds.position.y + bounds.size.y, 1.0) + 0.42, 0.0)
		hp_label.modulate = Color(1.0, 0.88, 0.80, 1.0)
		node.add_child(hp_label)

	var rank_id: String = str(spec.get("rank_id", "normal"))
	var rank_zh: String = str(spec.get("rank_zh", "普通"))
	var combat_role_id: String = str(spec.get("combat_role_id", "sentry"))
	var combat_role_zh: String = str(spec.get("combat_role_zh", "哨兵"))
	var initial_habit: String = str(spec.get("initial_habit", "patrol"))
	var pack_group: String = str(spec.get("pack_group", ""))

	node.set_meta("rank_id", rank_id)
	node.set_meta("rank_zh", rank_zh)
	node.set_meta("combat_role_id", combat_role_id)
	node.set_meta("combat_role_zh", combat_role_zh)
	node.set_meta("ecology_habit", initial_habit)
	node.set_meta("pack_group", pack_group)

	var rec: Dictionary = {
		"id": cid,
		"entry_id": entry_id,
		"species_id": AssetIds.resolve_canonical_asset_id(str(spec.get("species_id", spec.get("family_id", entry_id)))),
		"name_zh": str(spec.get("name_zh", cid)),
		"given_name": str(spec.get("given_name", "")),
		"title_zh": str(spec.get("title_zh", "")),
		"zone": str(spec.get("zone", "meadow")),
		"family_id": str(spec.get("family_id", entry_id)),
		"clade": str(spec.get("clade", "")),
		"archetype": str(node.get_meta("archetype", spec.get("archetype", "quadruped"))),
		"disposition": disp,
		"nocturnal": bool(spec.get("nocturnal", false)),
		"rank": str(spec.get("rank", rank_id.capitalize())),
		"rank_id": rank_id,
		"rank_zh": rank_zh,
		"role": str(spec.get("role", combat_role_id.capitalize())),
		"combat_role_id": combat_role_id,
		"combat_role_zh": combat_role_zh,
		"is_commander": bool(spec.get("is_commander", false)),
		"commander_buff_active": false,
		"squad_id": str(spec.get("squad_id", pack_group)),
		"ecology_habit": initial_habit,
		"emergent_state": init_prim_s,
		"pack_group": pack_group,
		"can_pack_call": bool(spec.get("can_pack_call", false)),
		"pack_call_primitive": str(spec.get("pack_call_primitive", "pack_howl")),
		"alert_primitive": str(spec.get("alert_primitive", "scan")),
		"pack_call_cooldown": 0.0,
		"pack_call_timer": 0.0,
		"pack_alert_timer": 0.0,
		"hydrated_from": src,
		"node": node,
		"animator": hres.get("animator", null),
		"eye_materials": hres.get("eye_materials", []),
		"hp_label": hp_label,
		"home_pos": pos,
		"home_ground_y": spawn_ground_y,
		"world_pos": pos,
		"ground_offset_y": ground_offset_y,
		"base_ground_offset_y": base_ground_offset_y,
		"preserve_exact_pos": preserve_exact,
		"_reground_timer_s": -1.0,
		"facing_yaw": yaw,
		"roam_radius": float(spec.get("roam_radius", 12.0)),
		"move_speed": float(spec.get("move_speed", 2.2)),
		"aggro_radius": float(spec.get("aggro_radius", 18.0)),
		"attack_range": float(spec.get("attack_range", 2.6)),
		"attack_interval": float(spec.get("attack_interval", 1.8)),
		"attack_cooldown": 0.0,
		"hp": max_hp,
		"max_hp": max_hp,
		"atk": float(spec.get("atk", 18.0)),
		"def": float(spec.get("def", 10.0)),
		"alive": true,
		"looted": false,
		"yielded": bool(spec.get("yielded", false)),
		"defeat_yield_eligible": false,
		"bond_level": float(spec.get("bond_level", 0.0)),
		"evolved": false,
		"evolution_stage": 0,
		"visual_scale": 1.0,
		"emissive_aura_color": Color(0.0, 0.0, 0.0, 0.0),
		"emissive_aura_energy": 0.0,
		"element_status": "",
		"status_timer": 0.0,
		"stun_timer": 0.0,
		"blind_timer": 0.0,
		"override_ai_ttl_s": 0.0,
		"override_velocity": Vector3.ZERO,
		"alertness": 0.20,
		"hostile_glow": false,
		"dignity_blocked_count": 0,
		"knockback_vel": Vector3.ZERO,
		"loot_table": spec.get("loot_table", []),
		"gold_drop": int(spec.get("gold_drop", 18)),
		"xp_reward": int(spec.get("xp_reward", 30)),
		"eco_primitives": spec.get("eco_primitives", ["idle", "walk"]),
		"active_primitive": init_prim_s,
		"ai_timer": float(abs(cid.hash()) % 17) * 0.25,
		"wander_target": pos,
		"seed": abs(cid.hash()) % 97,
		"last_eye_state": {},
		"_anim_accum": 0.0,
		"_anim_stepped_once": false,
		"_shadow_culled_state": -1,
		"_cloth_rigs": [],
		"_macro_shadow_meshes": [],
	}
	var tuning_spawn: Dictionary = get_ecology_tuning()
	rec["clade"] = classify_creature_clade(rec)
	rec["camp_id"] = str(spec.get("camp_id", spec.get("lair_id", "")))
	rec["lair_id"] = str(spec.get("lair_id", rec["camp_id"]))
	rec["camp_role"] = str(spec.get("camp_role", ""))
	rec["lair_role"] = _normalize_lair_garrison_role(str(spec.get("lair_role", rec["camp_role"]))) if not str(rec["lair_id"]).is_empty() else str(spec.get("lair_role", ""))
	rec["faction_id"] = normalize_hostile_faction_id(str(spec.get("faction_id", "")), str(rec["family_id"])) if (disp == "hostile" or not str(spec.get("faction_id", "")).is_empty()) else ""
	rec["lair_center"] = _vec3_from_variant(spec.get("lair_center", pos))
	rec["hearth_pos"] = _vec3_from_variant(spec.get("hearth_pos", rec["lair_center"]))
	var raw_pr_sp: Variant = spec.get("patrol_route", [])
	var pr_sp: Array[Vector3] = []
	if raw_pr_sp is Array:
		for wp_v: Variant in (raw_pr_sp as Array):
			pr_sp.append(_vec3_from_variant(wp_v))
	rec["patrol_route"] = pr_sp
	rec["patrol_wp_index"] = abs(cid.hash()) % maxi(1, pr_sp.size())
	rec["monster_ecology_state"] = str(spec.get("initial_primitive", "idle"))
	rec["woken_by_alarm"] = false
	rec["undead_emerged"] = false
	rec["war_drum_challenged"] = false
	rec["war_drum_timer_s"] = 0.0
	rec["rig_route"] = RIG_ROUTE_BESPOKE_SPECIES
	rec["uses_v7_human_rig"] = false
	rec["lair_tier"] = str(spec.get("lair_tier", ""))
	rec["danger_tier"] = int(spec.get("danger_tier", 1))
	rec["biome_id"] = str(spec.get("biome_id", ""))
	rec["sub_biome_id"] = str(spec.get("sub_biome_id", ""))
	rec["belt_id"] = str(spec.get("belt_id", spec.get("zone", "")))
	rec["habitat_domain"] = str(spec.get("habitat_domain", resolve_creature_habitat_domain(spec)))
	rec["time_window"] = str(spec.get("time_window", "nocturnal" if bool(spec.get("nocturnal", false)) else "any"))
	rec["weather_affinity"] = str(spec.get("weather_affinity", "any"))
	rec["respawn_cooldown_s"] = float(spec.get("respawn_cooldown_s", tuning_spawn.get("default_respawn_cooldown_s", 90.0)))
	rec["corpse_despawn_s"] = float(spec.get("corpse_despawn_s", tuning_spawn.get("corpse_despawn_s", 25.0)))
	rec["respawn_eligible"] = bool(spec.get("respawn_eligible", cid != "hunt_contract_target"))
	rec["respawn_generation"] = int(spec.get("respawn_generation", 0))
	rec["was_streamed"] = bool(spec.get("was_streamed", false))
	rec["cell_key"] = str(spec.get("cell_key", ""))
	rec["cell_seed"] = int(spec.get("cell_seed", 0))
	rec["camp_order_ttl_s"] = 0.0
	if spec.has("flight_altitude_m"):
		rec["flight_altitude_m"] = float(spec["flight_altitude_m"])
	if spec.has("swim_depth_m"):
		rec["swim_depth_m"] = float(spec["swim_depth_m"])
	if spec.has("_camp_meta_ref"):
		rec["_camp_meta_ref"] = spec["_camp_meta_ref"]
	if spec.has("_camp_member_spec"):
		rec["_camp_member_spec"] = spec["_camp_member_spec"]
	rec["ecology_guild"] = classify_creature_ecology_guild(rec)
	node.set_meta("clade", str(rec["clade"]))
	node.set_meta("ecology_guild", str(rec["ecology_guild"]))
	node.set_meta("habitat_domain", str(rec["habitat_domain"]))
	node.set_meta("is_commander", bool(rec["is_commander"]))
	node.set_meta("evolved", false)
	node.set_meta("rig_route", RIG_ROUTE_BESPOKE_SPECIES)
	node.set_meta("uses_v7_human_rig", false)
	if not str(rec["camp_id"]).is_empty():
		node.set_meta("camp_id", str(rec["camp_id"]))
		node.set_meta("lair_id", str(rec["lair_id"]))
		node.set_meta("faction_id", str(rec["faction_id"]))
		node.set_meta("lair_role", str(rec["lair_role"]))
		node.set_meta("camp_role", str(rec["camp_role"]))
		node.set_meta("lair_tier", str(rec["lair_tier"]))
	var anim_obj: Variant = rec.get("animator", null)
	if anim_obj != null:
		node.set_meta("animator", anim_obj)
	var req_weapon_id: String = str(spec.get("weapon_id", "")).strip_edges()
	var req_combat_set: String = str(spec.get("combat_set", "")).strip_edges()
	var req_offhand_id: String = str(spec.get("offhand_weapon_id", "")).strip_edges()
	if req_weapon_id.is_empty() and disp == "hostile":
		var wp_auto: Dictionary = resolve_monster_weapon_profile(str(rec["family_id"]), str(spec.get("rank_id", spec.get("rank", "T0"))), str(rec["camp_role"]))
		req_weapon_id = str(wp_auto.get("weapon_id", ""))
		if req_combat_set.is_empty():
			req_combat_set = str(wp_auto.get("combat_set", ""))
		if req_offhand_id.is_empty():
			req_offhand_id = str(wp_auto.get("offhand_weapon_id", ""))
	var w_mount: Dictionary = {}
	if not req_weapon_id.is_empty():
		w_mount = mount_actor_weapon(node, req_weapon_id, req_combat_set, req_offhand_id)
	rec["weapon_id"] = str(w_mount.get("weapon_id", req_weapon_id))
	rec["offhand_weapon_id"] = str(w_mount.get("offhand_weapon_id", req_offhand_id))
	rec["combat_set"] = str(w_mount.get("combat_set", req_combat_set))
	rec["weapon_mount"] = w_mount
	_update_creature_hp_label(rec)
	_refresh_actor_render_caches(rec)
	_spatial_scratch_dirty = true
	return rec


func _refresh_actor_render_caches(actor: Dictionary) -> void:
	var root_n: Node3D = actor.get("node", null) as Node3D
	var cloth_rigs: Array = []
	var macro_meshes: Array = []
	if root_n != null and is_instance_valid(root_n):
		var stack: Array[Node] = [root_n]
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if cur is ClothRig:
				var cr: ClothRig = cur as ClothRig
				cr.auto_distance_lod_enabled = true
				cr.near_lod_distance_m = NPC_CLOTH_NEAR_DIST_M
				cr.far_lod_distance_m = NPC_CLOTH_SLEEP_DIST_M
				cr.diagnostics_enabled = false
				cloth_rigs.append(cr)
				var cmi: MeshInstance3D = cr.get_cloth_mesh_instance()
				if cmi != null and is_instance_valid(cmi):
					cmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			elif cur is MeshInstance3D:
				var mi: MeshInstance3D = cur as MeshInstance3D
				if _is_tiny_or_accessory_shadow_mesh(mi):
					mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
				else:
					macro_meshes.append(mi)
			for ch: Node in cur.get_children():
				stack.append(ch)
	actor["_cloth_rigs"] = cloth_rigs
	actor["_macro_shadow_meshes"] = macro_meshes
	actor["_shadow_culled_state"] = -1
	if is_instance_valid(actor.get("avatar_rig")):
		actor["_cached_rig_id"] = actor.avatar_rig.get_instance_id()


func _is_tiny_or_accessory_shadow_mesh(mi: MeshInstance3D) -> bool:
	if mi == null or not is_instance_valid(mi):
		return true
	var parent_n: Node = mi.get_parent()
	if parent_n is ClothRig:
		return true
	var n_low: String = mi.name.to_lower()
	for kw: String in [
		"eye", "cornea", "pupil", "iris", "eyelid", "brow",
		"clothmesh", "ribbon", "scarf", "tassel", "buckle",
		"badge", "ear_", "aura", "finial", "feather", "plume", "collar", "cuff", "hem",
	]:
		if n_low.contains(kw):
			return true
	if mi.has_meta("cloth_panel_id"):
		return true
	if mi.mesh != null:
		var aabb_sz: Vector3 = mi.mesh.get_aabb().size
		var sc: Vector3 = mi.scale.abs()
		var max_dim: float = maxf(aabb_sz.x * sc.x, maxf(aabb_sz.y * sc.y, aabb_sz.z * sc.z))
		if max_dim < ACTOR_TINY_SHADOW_DIM_M:
			return true
	return false


func _update_actor_distance_shadows(actor: Dictionary, dist_3d: float) -> void:
	var prev_state: int = int(actor.get("_shadow_culled_state", -1))
	var want_culled: bool
	if prev_state < 0:
		want_culled = dist_3d > ACTOR_SHADOW_CULL_DIST_M
	elif prev_state == 0:
		want_culled = dist_3d > (ACTOR_SHADOW_CULL_DIST_M + ACTOR_SHADOW_CULL_HYSTERESIS_M)
	else:
		want_culled = dist_3d >= (ACTOR_SHADOW_CULL_DIST_M - ACTOR_SHADOW_CULL_HYSTERESIS_M)
	var next_state: int = 1 if want_culled else 0
	if next_state == prev_state:
		return
	var target_mode: GeometryInstance3D.ShadowCastingSetting = (
		GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		if want_culled
		else GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	)
	var macro_raw: Variant = actor.get("_macro_shadow_meshes", [])
	if macro_raw is Array:
		for m_v: Variant in (macro_raw as Array):
			if m_v is MeshInstance3D and is_instance_valid(m_v):
				(m_v as MeshInstance3D).cast_shadow = target_mode
	actor["_shadow_culled_state"] = next_state


func _step_ecology_patrol(
	c: Dictionary,
	c_node: Node3D,
	home_pos: Vector3,
	roam_r: float,
	walk_speed: float,
	dt: float
) -> Dictionary:
	var timer: float = float(c.get("ai_timer", 0.0)) - dt
	var prims: Array = c.get("eco_primitives", ["idle", "walk"]) as Array
	var cur_prim: String = str(c.get("active_primitive", "idle"))
	var target: Vector3 = c.get("wander_target", home_pos) as Vector3

	if timer <= 0.0:
		var seed_v: int = int(c.get("seed", 1)) + int(_sim_clock * 3.0)
		var next_idx: int = posmod(seed_v, maxi(prims.size(), 1))
		cur_prim = str(prims[next_idx]) if not prims.is_empty() else "idle"
		var angle: float = float(posmod(seed_v * 53, 360)) * (PI / 180.0)
		var rad: float = roam_r * (0.25 + 0.65 * (float(posmod(seed_v * 29, 100)) / 100.0))
		target = home_pos + Vector3(cos(angle) * rad, 0.0, sin(angle) * rad)
		c["wander_target"] = target
		c["ai_timer"] = 2.4 + float(posmod(seed_v * 11, 25)) * 0.1
	else:
		c["ai_timer"] = timer

	var habit: String = _classify_habit_from_primitive(cur_prim)
	if cur_prim in ["walk", "trot", "prowl", "hop"]:
		var delta_t: Vector3 = target - c_node.position
		var horiz: Vector3 = Vector3(delta_t.x, 0.0, delta_t.z)
		if horiz.length() > 0.6:
			var dir: Vector3 = horiz.normalized()
			return {"primitive": cur_prim, "velocity": dir * walk_speed, "habit": "patrol"}
		return {"primitive": "idle", "velocity": Vector3.ZERO, "habit": "rest"}

	return {"primitive": cur_prim, "velocity": Vector3.ZERO, "habit": habit}


# ==============================================================================
# Anti-Jitter Smooth Steering, Mass-Scaled Turn Bounds & Living Food-Web Helpers
# ==============================================================================

static func _species_haystack(c_or_spec: Dictionary) -> String:
	var s1: String = str(c_or_spec.get("species_id", "")).strip_edges()
	var s2: String = str(c_or_spec.get("family_id", "")).strip_edges()
	var s3: String = str(c_or_spec.get("entry_id", "")).strip_edges()
	var s4: String = str(c_or_spec.get("asset_id", "")).strip_edges()
	if not s1.is_empty() or not s2.is_empty() or not s3.is_empty() or not s4.is_empty():
		return ("%s %s %s %s" % [s1, s2, s3, s4]).to_lower()
	return str(c_or_spec.get("id", "")).to_lower()


static func resolve_max_turn_rate_rad_s(c_or_spec: Dictionary) -> float:
	if c_or_spec.has("max_turn_rad_per_s"):
		return clampf(float(c_or_spec["max_turn_rad_per_s"]), 0.8, 7.0)
	var hay: String = _species_haystack(c_or_spec)
	var base_rate: float = 3.0
	if hay.contains("rabbit") or hay.contains("hare") or hay.contains("squirrel") or hay.contains("marmot"):
		base_rate = 5.5
	elif hay.contains("frog") or hay.contains("toad") or hay.contains("sparrow") or hay.contains("dove") or hay.contains("swallow") or hay.contains("crow") or hay.contains("bird") or hay.contains("fish") or hay.contains("trout") or hay.contains("salmon") or hay.contains("carp") or hay.contains("bee") or hay.contains("wasp") or hay.contains("butterfly") or hay.contains("insect") or hay.contains("spider") or hay.contains("bat"):
		base_rate = 5.2
	elif hay.contains("golem") or hay.contains("treant") or hay.contains("colossus") or hay.contains("dragon") or hay.contains("drake") or hay.contains("wyvern") or hay.contains("behemoth") or hay.contains("mammoth") or hay.contains("ogre") or hay.contains("troll"):
		base_rate = 1.45
	elif hay.contains("bear") or hay.contains("mossback") or hay.contains("elephant") or hay.contains("ox") or hay.contains("cattle") or hay.contains("cow") or hay.contains("bull") or hay.contains("yak") or hay.contains("bison") or hay.contains("buffalo") or hay.contains("rhino"):
		base_rate = 1.6
	elif hay.contains("cat") or hay.contains("kitten") or hay.contains("fox") or hay.contains("dog") or hay.contains("puppy") or hay.contains("shepherd") or hay.contains("goblin") or hay.contains("kobold"):
		base_rate = 4.4
	elif hay.contains("wolf") or hay.contains("direwolf") or hay.contains("lion") or hay.contains("panther") or hay.contains("leopard") or hay.contains("tiger") or hay.contains("hyena") or hay.contains("hawk") or hay.contains("eagle") or hay.contains("falcon"):
		base_rate = 3.6
	elif hay.contains("deer") or hay.contains("fawn") or hay.contains("elk") or hay.contains("horse") or hay.contains("mustang") or hay.contains("pony"):
		base_rate = 3.0
	elif hay.contains("sheep") or hay.contains("goat") or hay.contains("alpaca") or hay.contains("boar") or hay.contains("orc") or hay.contains("bandit") or hay.contains("lizard"):
		base_rate = 2.8
	else:
		var arch: String = str(c_or_spec.get("archetype", "quadruped")).to_lower()
		if arch in ["avian_winged", "aquatic"]:
			base_rate = 4.8
		elif arch == "crustacean_arachnid":
			base_rate = 4.6
	var vis_sc: float = clampf(float(c_or_spec.get("visual_scale", 1.0)), 0.75, 2.2)
	return clampf(base_rate / sqrt(vis_sc), 1.1, 6.2)


static func resolve_accel_decel_mps2(c_or_spec: Dictionary) -> Vector2:
	var turn_rate: float = resolve_max_turn_rate_rad_s(c_or_spec)
	if turn_rate >= 4.8:
		return Vector2(14.0, 22.0)
	if turn_rate >= 3.3:
		return Vector2(11.5, 18.5)
	if turn_rate >= 2.4:
		return Vector2(9.2, 16.0)
	return Vector2(5.2, 9.5)


static func step_bounded_yaw(current_yaw: float, target_yaw: float, max_turn_rad_s: float, dt: float) -> float:
	if dt <= 0.0:
		return current_yaw
	var diff: float = angle_difference(current_yaw, target_yaw)
	if absf(diff) < 0.012:
		return current_yaw
	var max_step: float = maxf(0.05, max_turn_rad_s) * dt
	var damped_step: float = diff * clampf(dt * 8.0, 0.08, 1.0)
	var clamped: float = clampf(damped_step, -max_step, max_step)
	return wrapf(current_yaw + clamped, -PI, PI)


static func is_nocturnal_species(c_or_spec: Dictionary) -> bool:
	if bool(c_or_spec.get("nocturnal", false)):
		return true
	if str(c_or_spec.get("time_window", "")).to_lower() == "nocturnal":
		return true
	var hay: String = _species_haystack(c_or_spec)
	for tok: String in ["wolf", "direwolf", "panther", "leopard", "fox", "spider", "owl", "bat", "skeleton", "undead", "vampire", "ghost", "zombie", "wraith", "firefly", "moth", "frog", "toad"]:
		if hay.contains(tok):
			return true
	return false


static func is_undead_or_bat_species(c_or_spec: Dictionary) -> bool:
	var hay: String = _species_haystack(c_or_spec)
	for tok: String in ["skeleton", "undead", "vampire", "ghost", "zombie", "ghoul", "wraith", "bat", "giantbat"]:
		if hay.contains(tok):
			return true
	return false


static func is_bear_species(c_or_spec: Dictionary) -> bool:
	var hay: String = _species_haystack(c_or_spec)
	return hay.contains("bear") or hay.contains("mossback") or hay.contains("owlbear")


static func is_predator_species(c_or_spec: Dictionary) -> bool:
	var guild_s: String = str(c_or_spec.get("ecology_guild", "")).to_lower()
	if guild_s == "pack_flank_hunt":
		return true
	if str(c_or_spec.get("faction_id", "")).to_lower() == "gnolls":
		return true
	var hay: String = _species_haystack(c_or_spec)
	if hay.contains("dog") or hay.contains("puppy") or hay.contains("shepherd") or hay.contains("calico") or hay.contains("tabby") or hay.contains("mouser"):
		return false
	for tok: String in ["wolf", "direwolf", "gnoll", "werewolf", "lion", "panther", "leopard", "tiger", "bear", "mossback", "hyena", "warg", "hawk", "eagle", "falcon", "griffin", "raptor"]:
		if hay.contains(tok):
			return true
	return false


static func is_diurnal_shelter_species(c_or_spec: Dictionary) -> bool:
	if is_undead_or_bat_species(c_or_spec):
		return false
	var clade_s: String = str(c_or_spec.get("clade", "")).to_lower()
	if clade_s in ["construct", "ethereal"]:
		return false
	var g_s: String = str(c_or_spec.get("ecology_guild", "")).to_lower()
	if g_s in ["fish_school_flock", "amphibian_chorus_ambush", "spider_web_ambush", "insect_forage_swarm"]:
		return false
	if is_nocturnal_species(c_or_spec) and g_s != "dog_companion_life" and g_s != "cat_playful_stalk":
		return false
	if g_s in ["herd_graze_sentinel", "dog_companion_life", "cat_playful_stalk", "avian_flock_perch"]:
		return true
	var hay: String = _species_haystack(c_or_spec)
	for tok: String in ["deer", "fawn", "elk", "cattle", "cow", "ox", "sheep", "horse", "pony", "goat", "alpaca", "rabbit", "hare", "dog", "cat", "sparrow", "dove", "swallow", "crow", "goose"]:
		if hay.contains(tok):
			return true
	return false


func _resolve_shelter_position(c: Dictionary, shelter_nodes_raw: Variant) -> Vector3:
	var home_p: Vector3 = c.get("home_pos", c.get("world_pos", Vector3.ZERO)) as Vector3
	var cur_p: Vector3 = c.get("world_pos", home_p) as Vector3
	var seed_v: int = int(c.get("seed", 1))
	var role_i: int = int(c.get("guild_role_index", posmod(seed_v, 6)))
	var slot_ang: float = float(posmod(role_i * 53 + seed_v * 17, 360)) * (PI / 180.0)
	var slot_off := Vector3(cos(slot_ang) * 0.85, 0.0, sin(slot_ang) * 0.85)
	var best_p: Vector3 = Vector3.ZERO
	var best_d2: float = 1e12
	if shelter_nodes_raw is Array and not (shelter_nodes_raw as Array).is_empty():
		for s_v: Variant in (shelter_nodes_raw as Array):
			var sp: Vector3 = _vec3_from_variant(s_v)
			var d2: float = Vector2(sp.x - cur_p.x, sp.z - cur_p.z).length_squared()
			if d2 < best_d2:
				best_d2 = d2
				best_p = sp
		if best_d2 < 1e11:
			# Gentle canopy/ledge spacing so huddled herd peers never stack on the same point
			return best_p + slot_off * 0.45
	if c.has("shelter_pos"):
		return _vec3_from_variant(c["shelter_pos"])
	var ang: float = float(posmod(seed_v * 47, 360)) * (PI / 180.0)
	var canopy_pos := home_p + Vector3(cos(ang) * 3.2, 0.0, sin(ang) * 3.2) + slot_off * 0.35
	c["shelter_pos"] = canopy_pos
	return canopy_pos


func _compute_hysteresis_flee_velocity(
	c: Dictionary,
	cur_pos: Vector3,
	threat_pos: Vector3,
	home_pos: Vector3,
	roam_r: float,
	flee_speed: float,
	dt: float
) -> Vector3:
	var raw_away := Vector3(cur_pos.x - threat_pos.x, 0.0, cur_pos.z - threat_pos.z)
	var away_dir: Vector3 = raw_away.normalized() if raw_away.length_squared() > 1e-4 else Vector3(1.0, 0.0, 0.0)
	var commit_dir: Vector3 = c.get("flee_commit_dir", Vector3.ZERO) as Vector3
	var arc_sign: float = float(c.get("flee_arc_sign", 0.0))
	if absf(arc_sign) < 0.5:
		arc_sign = 1.0 if posmod(int(c.get("seed", 1)), 2) == 0 else -1.0
		c["flee_arc_sign"] = arc_sign

	if commit_dir.length_squared() < 0.01:
		var fan_rad: float = (float(posmod(int(c.get("seed", 1)), 9)) - 4.0) * 0.055
		var ca: float = cos(fan_rad)
		var sa: float = sin(fan_rad)
		commit_dir = Vector3(away_dir.x * ca - away_dir.z * sa, 0.0, away_dir.x * sa + away_dir.z * ca).normalized()
		c["flee_commit_timer_s"] = maxf(float(c.get("flee_commit_timer_s", 0.0)), FLEE_MIN_COMMIT_S)
	else:
		commit_dir = Vector3(commit_dir.x, 0.0, commit_dir.z).normalized()
		var target_dir: Vector3 = away_dir
		if commit_dir.dot(away_dir) < -0.20:
			# Threat got directly ahead: bank smoothly sideways along persistent arc_sign (ZERO 180-deg flip!)
			var lateral := Vector3(-commit_dir.z * arc_sign, 0.0, commit_dir.x * arc_sign)
			target_dir = (commit_dir * 0.35 + lateral * 0.85).normalized()
		var max_turn_curve: float = minf(1.25, resolve_max_turn_rate_rad_s(c) * 0.42) * maxf(dt, 0.0)
		var cur_a: float = atan2(commit_dir.x, commit_dir.z)
		var tgt_a: float = atan2(target_dir.x, target_dir.z)
		var next_a: float = step_bounded_yaw(cur_a, tgt_a, max_turn_curve / maxf(dt, 1e-4), dt)
		commit_dir = Vector3(sin(next_a), 0.0, cos(next_a))
		c["flee_commit_timer_s"] = maxf(float(c.get("flee_commit_timer_s", 0.0)), 0.45)

	# Smooth lateral boundary-deflection arc before hitting max_leash (zero wall slamming or 180-deg ping-pong!)
	var max_leash: float = maxf(roam_r * 2.4, 24.0)
	var from_home := Vector3(cur_pos.x - home_pos.x, 0.0, cur_pos.z - home_pos.z)
	var dist_home: float = from_home.length()
	var soft_r: float = max_leash * LEASH_SOFT_ARC_RATIO
	if dist_home > soft_r:
		var radial_out: Vector3 = from_home / maxf(dist_home, 0.001)
		if commit_dir.dot(radial_out) > -0.05:
			var tangent := Vector3(-radial_out.z * arc_sign, 0.0, radial_out.x * arc_sign)
			var arc_goal: Vector3 = (tangent * 0.92 - radial_out * 0.34).normalized()
			var edge_w: float = clampf((dist_home - soft_r) / maxf(max_leash - soft_r, 1.0), 0.0, 1.0)
			var cur_a2: float = atan2(commit_dir.x, commit_dir.z)
			var arc_a: float = atan2(arc_goal.x, arc_goal.z)
			var curve_rate: float = resolve_max_turn_rate_rad_s(c) * lerpf(0.45, 0.95, edge_w)
			var steered_a: float = step_bounded_yaw(cur_a2, arc_a, curve_rate, dt)
			commit_dir = Vector3(sin(steered_a), 0.0, cos(steered_a))

	c["flee_commit_dir"] = commit_dir
	return commit_dir * flee_speed


func _apply_smooth_kinematics_step(
	c: Dictionary,
	c_node: Node3D,
	desired_vel: Vector3,
	look_target: Variant,
	dt: float,
	is_fleeing: bool,
	enforce_leash: bool = true
) -> void:
	var eff_dt: float = maxf(dt, 1e-4)
	var cur_pos: Vector3 = c.get("world_pos", c_node.position) as Vector3
	var home_pos: Vector3 = c.get("home_pos", cur_pos) as Vector3
	var roam_r: float = float(c.get("effective_patrol_radius_m", c.get("roam_radius", 16.0)))
	var guild_id: String = str(c.get("ecology_guild", ""))

	# Web-snare movement slow (real ecological status effect)
	var speed_scale: float = 1.0
	if str(c.get("element_status", "")) == "web_snared" and float(c.get("status_timer", 0.0)) > 0.0:
		speed_scale = 0.35
	var scaled_desired: Vector3 = desired_vel * speed_scale

	# Smooth horizontal acceleration / deceleration velocity ramp
	var cur_vel: Vector3 = c.get("actual_velocity", c.get("guild_velocity", Vector3.ZERO)) as Vector3
	var cur_xz := Vector2(cur_vel.x, cur_vel.z)
	var des_xz := Vector2(scaled_desired.x, scaled_desired.z)
	var ad: Vector2 = resolve_accel_decel_mps2(c)
	var ramp_rate: float = ad.x if des_xz.length_squared() > cur_xz.length_squared() else ad.y
	var next_xz: Vector2 = cur_xz.move_toward(des_xz, ramp_rate * eff_dt)
	var next_vy: float = lerpf(cur_vel.y, scaled_desired.y, clampf(eff_dt * 6.5, 0.0, 1.0))
	var smooth_vel := Vector3(next_xz.x, next_vy, next_xz.y)

	# Bounded angular turn rate (mass/size scaled, zero instant 180-deg flip!)
	var prev_yaw: float = float(c.get("facing_yaw", c_node.rotation.y))
	var max_turn: float = resolve_max_turn_rate_rad_s(c)
	var has_target_yaw: bool = false
	var target_yaw: float = prev_yaw
	if next_xz.length_squared() > 0.02:
		target_yaw = atan2(next_xz.x, next_xz.y)
		has_target_yaw = true
	elif look_target != null:
		var lt: Vector3 = _vec3_from_variant(look_target)
		var to_lt := Vector2(lt.x - cur_pos.x, lt.z - cur_pos.z)
		if to_lt.length_squared() > 0.01:
			target_yaw = atan2(to_lt.x, to_lt.y)
			has_target_yaw = true
	var next_yaw: float = step_bounded_yaw(prev_yaw, target_yaw, max_turn, eff_dt) if has_target_yaw else prev_yaw
	var yaw_rate: float = angle_difference(prev_yaw, next_yaw) / eff_dt

	var kb_vel: Vector3 = c.get("knockback_vel", Vector3.ZERO) as Vector3
	var total_vel: Vector3 = smooth_vel + kb_vel
	var next_pos: Vector3 = cur_pos
	var ground_off: float = _creature_ground_offset_y(c, c_node)
	var ground_hint_y: float = cur_pos.y if is_finite(cur_pos.y) else home_pos.y
	var dom_g: String = resolve_creature_habitat_domain(c)
	var st_id: String = str(c.get("guild_state_id", ""))
	if total_vel.length_squared() > 1e-6:
		next_pos = cur_pos + total_vel * eff_dt
		if str(c.get("id", "")) == "hunt_contract_target":
			next_pos = _supported_hunt_position(c, next_pos)
		else:
			if enforce_leash and guild_id != "dog_companion_life":
				var max_leash: float = maxf(roam_r * 2.4, 24.0)
				var off_xz := Vector2(next_pos.x - home_pos.x, next_pos.z - home_pos.z)
				if off_xz.length() > max_leash:
					off_xz = off_xz.normalized() * max_leash
					next_pos.x = home_pos.x + off_xz.x
					next_pos.z = home_pos.z + off_xz.y
			if dom_g == "air":
				if has_ground_sampler() or _lair_floor_sampler.is_valid():
					var gy_a: float = sample_ground_y(next_pos.x, next_pos.z, float(c.get("home_ground_y", home_pos.y)), true)
					if not _is_active_airborne_flight_state(c):
						next_pos.y = gy_a + ground_off
					else:
						var alt_a: float = clampf(float(c.get("flight_altitude_m", get_ecology_tuning().get("default_flight_altitude_m", 4.2))), 1.2, 7.5)
						var max_alt_a: float = maxf(alt_a + 2.2, 7.5)
						var min_alt_a: float = maxf(0.8, alt_a * 0.45)
						next_pos.y = clampf(next_pos.y, gy_a + min_alt_a, gy_a + max_alt_a) if absf(smooth_vel.y) >= 0.05 else (gy_a + alt_a)
			elif dom_g == "water" or guild_id == "fish_school_flock":
				if has_ground_sampler() or water_surface_sampler.is_valid():
					var bed_y: float = sample_ground_y(next_pos.x, next_pos.z, home_pos.y - 2.0, true)
					var surf_y: float = sample_water_surface_y(next_pos.x, next_pos.z, float(get_ecology_tuning().get("default_water_surface_y_m", 0.0)))
					var min_y: float = bed_y + 0.25
					var max_y: float = surf_y - 0.25
					next_pos.y = clampf(next_pos.y, min_y, max_y) if min_y <= max_y else max_y
			else:
				next_pos.y = sample_ground_y(next_pos.x, next_pos.z, ground_hint_y, has_ground_sampler()) + ground_off
		c["_reground_timer_s"] = 0.0
	elif (has_ground_sampler() or _lair_floor_sampler.is_valid()) and str(c.get("id", "")) != "hunt_contract_target" and not bool(c.get("preserve_exact_pos", false)):
		var rg_t: float = float(c.get("_reground_timer_s", -1.0))
		var rg_interval: float = 0.45 + float(int(c.get("seed", 0)) % 7) * 0.05
		var force_air_ground: bool = (dom_g == "air" and not _is_active_airborne_flight_state(c))
		if rg_t < 0.0 or rg_t >= rg_interval or force_air_ground:
			if dom_g == "air":
				var gy_s: float = sample_ground_y(next_pos.x, next_pos.z, float(c.get("home_ground_y", home_pos.y)), true)
				if not _is_active_airborne_flight_state(c):
					next_pos.y = gy_s + ground_off
				else:
					var alt_s: float = clampf(float(c.get("flight_altitude_m", get_ecology_tuning().get("default_flight_altitude_m", 4.2))), 1.2, 7.5)
					next_pos.y = gy_s + alt_s
			elif dom_g == "water" or guild_id == "fish_school_flock":
				var bed_s: float = sample_ground_y(next_pos.x, next_pos.z, home_pos.y - 2.0, true)
				var surf_s: float = sample_water_surface_y(next_pos.x, next_pos.z, float(get_ecology_tuning().get("default_water_surface_y_m", 0.0)))
				var min_ys: float = bed_s + 0.25
				var max_ys: float = surf_s - 0.25
				next_pos.y = clampf(next_pos.y, min_ys, max_ys) if min_ys <= max_ys else max_ys
			else:
				next_pos.y = sample_ground_y(next_pos.x, next_pos.z, ground_hint_y, true) + ground_off
				if absf(next_pos.y - home_pos.y) > 0.25 and Vector2(next_pos.x - home_pos.x, next_pos.z - home_pos.z).length_squared() <= 4.0:
					c["home_pos"] = Vector3(home_pos.x, next_pos.y, home_pos.z)
			c["_reground_timer_s"] = 0.0
		else:
			c["_reground_timer_s"] = rg_t + eff_dt

	var achieved_ground_speed: float = Vector2(next_pos.x - cur_pos.x, next_pos.z - cur_pos.z).length() / eff_dt
	c["actual_velocity"] = smooth_vel
	c["guild_velocity"] = smooth_vel
	c["actual_ground_speed_mps"] = achieved_ground_speed
	c["last_yaw_rate_rad_s"] = yaw_rate
	c["world_pos"] = next_pos
	c["facing_yaw"] = next_yaw
	c["knockback_vel"] = kb_vel.lerp(Vector3.ZERO, clampf(eff_dt * 7.5, 0.0, 1.0))
	c_node.position = next_pos
	c_node.rotation.y = next_yaw

	var anim: CreatureAnimator = c.get("animator", null) as CreatureAnimator
	if anim != null and is_instance_valid(anim):
		anim.set("_base_root_pos", next_pos)
		anim.set("_base_root_rot", Vector3(0.0, next_yaw, 0.0))
		var nom_spd: float = maxf(0.5, float(c.get("move_speed", 2.4)) * (1.30 if is_fleeing else 1.0))
		anim.set_locomotion_kinematics(achieved_ground_speed, nom_spd, yaw_rate)


func get_web_snare_events() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for ev: Dictionary in _web_snare_events:
		out.append(ev.duplicate(true))
	return out


func drain_web_snare_events() -> Array[Dictionary]:
	var out: Array[Dictionary] = get_web_snare_events()
	_web_snare_events.clear()
	return out


func _trigger_spider_web_snare(spider_rec: Dictionary, spider_pos: Vector3, target_pos: Vector3, target_rec: Dictionary = {}) -> void:
	var sid: String = str(spider_rec.get("id", ""))
	var tid: String = str(target_rec.get("id", "player")) if not target_rec.is_empty() else "player"
	if not target_rec.is_empty():
		target_rec["element_status"] = "web_snared"
		target_rec["status_timer"] = maxf(float(target_rec.get("status_timer", 0.0)), 3.0)
	spider_rec["last_web_snare_target_id"] = tid
	spider_rec["last_web_snare_clock"] = _sim_clock
	var payload: Dictionary = {
		"spider_id": sid,
		"target_id": tid,
		"status_tag": "web_snared",
		"duration_s": 3.0,
		"slow_mult": 0.35,
		"origin": spider_pos,
		"target_pos": target_pos,
		"timestamp": _sim_clock,
	}
	_web_snare_events.append(payload)
	while _web_snare_events.size() > 64:
		_web_snare_events.pop_front()
	web_snare_triggered.emit(payload.duplicate(true))


func _rebuild_ecology_spatial_scratch(_sim_hour: float, _is_raining: bool) -> void:
	_spatial_scratch_dirty = false
	_scratch_prey_indices.clear()
	_scratch_predator_indices.clear()
	_scratch_insect_indices.clear()
	_scratch_critter_indices.clear()
	_scratch_carcass_positions.clear()
	_scratch_herd_centers.clear()
	_scratch_herd_counts.clear()
	_scratch_herd_threat_pos.clear()
	_scratch_herd_leader_pos.clear()
	_scratch_herd_leader_vel.clear()

	for i: int in range(_creatures.size()):
		var c: Dictionary = _creatures[i]
		var c_node: Node3D = c.get("node", null) as Node3D
		if c_node == null or not is_instance_valid(c_node):
			continue
		var pos_c: Vector3 = c.get("world_pos", c_node.position) as Vector3
		if not bool(c.get("alive", true)):
			if not bool(c.get("corpse_decayed", false)):
				_scratch_carcass_positions.append(pos_c)
			continue
		var g_id: String = classify_creature_ecology_guild(c)
		if g_id == "herd_graze_sentinel":
			_scratch_prey_indices.append(i)
			var h_key: String = str(c.get("pack_group", ""))
			if h_key.is_empty():
				h_key = "herd_default"
			_scratch_herd_centers[h_key] = (_scratch_herd_centers.get(h_key, Vector3.ZERO) as Vector3) + pos_c
			var cur_cnt: int = int(_scratch_herd_counts.get(h_key, 0))
			_scratch_herd_counts[h_key] = cur_cnt + 1
			if cur_cnt == 0:
				_scratch_herd_leader_pos[h_key] = pos_c
				_scratch_herd_leader_vel[h_key] = c.get("actual_velocity", Vector3.ZERO) as Vector3
			if float(c.get("herd_alert_timer", 0.0)) > 0.0 or float(c.get("scatter_timer_s", 0.0)) > 0.0:
				var tp_v: Variant = c.get("_last_threat_pos", null)
				if tp_v is Vector3:
					_scratch_herd_threat_pos[h_key] = tp_v
			var hay_p: String = _species_haystack(c)
			if hay_p.contains("rabbit") or hay_p.contains("hare") or hay_p.contains("squirrel") or hay_p.contains("mouse") or hay_p.contains("rat"):
				_scratch_critter_indices.append(i)
		elif g_id == "insect_forage_swarm":
			_scratch_insect_indices.append(i)
			_scratch_critter_indices.append(i)
		elif g_id == "avian_flock_perch":
			if is_predator_species(c):
				_scratch_predator_indices.append(i)
			else:
				_scratch_critter_indices.append(i)
		elif g_id == "pack_flank_hunt" or is_predator_species(c):
			_scratch_predator_indices.append(i)

	for h_k_v: Variant in _scratch_herd_centers.keys():
		var cnt: int = maxi(1, int(_scratch_herd_counts.get(h_k_v, 1)))
		_scratch_herd_centers[h_k_v] = (_scratch_herd_centers[h_k_v] as Vector3) / float(cnt)


func _enrich_guild_directive_for_living_world(
	c: Dictionary,
	d: Dictionary,
	stim_payload: Dictionary,
	eff_dt: float,
	sim_hour: float,
	is_raining: bool,
	is_night_deep: bool,
	is_nocturnal_window: bool
) -> void:
	var guild_id: String = str(d.get("guild", c.get("ecology_guild", "herd_graze_sentinel")))
	var state_id: String = str(d.get("state_id", "idle"))
	var c_node: Node3D = c.get("node", null) as Node3D
	if c_node == null or not is_instance_valid(c_node):
		return
	var cur_pos: Vector3 = c.get("world_pos", c_node.position) as Vector3
	var home_pos: Vector3 = c.get("home_pos", cur_pos) as Vector3
	var base_roam: float = float(c.get("roam_radius", 16.0))
	var is_noct_sp: bool = is_nocturnal_species(c)
	var nocturnal_boost: bool = is_nocturnal_window and is_noct_sp
	c["nocturnal_boost_active"] = nocturnal_boost
	var is_crepuscular: bool = (sim_hour >= 5.25 and sim_hour < 7.5) or (sim_hour >= 17.75 and sim_hour < 20.5)
	c["diurnal_phase"] = (
		"nocturnal_active" if nocturnal_boost else (
			"night_rest" if (is_night_deep and is_diurnal_shelter_species(c)) else (
				"crepuscular_handoff" if is_crepuscular else (
					"day_roost" if (is_noct_sp and sim_hour >= 9.0 and sim_hour <= 16.0) else "day_active"
				)
			)
		)
	)
	c["sheltered_from_rain"] = false
	var roam_r: float = base_roam * (1.45 if nocturnal_boost else 1.0)
	c["effective_patrol_radius_m"] = roam_r
	var speed: float = float(c.get("move_speed", 2.4)) * (1.18 if nocturnal_boost else 1.0)
	var player_pos: Vector3 = _vec3_from_variant(stim_payload.get("player_pos", Vector3(100.0, 0.0, 100.0)))
	var player_speed: float = float(stim_payload.get("player_speed", 0.0))
	var shelter_nodes_raw: Variant = stim_payload.get("shelter_nodes", null)
	var has_water: bool = stim_payload.has("nearby_water_pos") and stim_payload["nearby_water_pos"] != null
	var water_pos: Vector3 = _vec3_from_variant(stim_payload["nearby_water_pos"]) if has_water else Vector3.ZERO
	var tick_val: int = int(stim_payload.get("tick", _guild_tick_seq))
	var seed_v: int = int(c.get("seed", 1))

	match guild_id:
		"herd_graze_sentinel":
			var h_key: String = str(c.get("pack_group", ""))
			if h_key.is_empty():
				h_key = "herd_default"
			var herd_center: Vector3 = _scratch_herd_centers.get(h_key, home_pos) as Vector3
			var threat_src: Variant = null
			# Check live predator proximity first (real food-web detection!)
			var near_pred_d2: float = 17.0 * 17.0
			for p_idx: int in _scratch_predator_indices:
				var pr: Dictionary = _creatures[p_idx]
				var pn: Node3D = pr.get("node", null) as Node3D
				if pn == null or not is_instance_valid(pn):
					continue
				var pp: Vector3 = pr.get("world_pos", pn.position) as Vector3
				var d2: float = Vector2(pp.x - cur_pos.x, pp.z - cur_pos.z).length_squared()
				if d2 < near_pred_d2:
					near_pred_d2 = d2
					threat_src = pp
			if threat_src == null and _scratch_herd_threat_pos.has(h_key):
				threat_src = _scratch_herd_threat_pos[h_key]
			if threat_src == null and state_id == "herd_escape":
				var cand_tp: Vector3 = _vec3_from_variant(stim_payload["threat_pos"]) if (stim_payload.has("threat_pos") and stim_payload["threat_pos"] != null) else player_pos
				var cand_d: float = Vector2(cand_tp.x - cur_pos.x, cand_tp.z - cur_pos.z).length()
				if cand_d <= 18.0 or float(stim_payload.get("threat_level01", 0.0)) >= 0.45:
					threat_src = cand_tp
				else:
					# Prevent Rust's cross-continent global herd alert from panicking distant calm herds
					state_id = "herd_graze"
					d["state_id"] = "herd_graze"
					d["animation_clip"] = "graze"
					d["desired_velocity"] = [0.0, 0.0, 0.0]
					d["next_scatter_timer_s"] = 0.0
			var flee_commit_rem: float = float(c.get("flee_commit_timer_s", 0.0))
			if threat_src == null and flee_commit_rem > 0.0:
				var prev_tp: Variant = c.get("_last_threat_pos", null)
				if prev_tp is Vector3 and cur_pos.distance_to(prev_tp as Vector3) < 17.5:
					threat_src = prev_tp

			if threat_src != null:
				var t_vec: Vector3 = threat_src as Vector3
				c["_last_threat_pos"] = t_vec
				c["herd_alert_timer"] = maxf(float(c.get("herd_alert_timer", 0.0)), 2.6)
				_scratch_herd_threat_pos[h_key] = t_vec
				var flee_v: Vector3 = _compute_hysteresis_flee_velocity(c, cur_pos, t_vec, home_pos, roam_r, maxf(speed * 1.38, 3.8), eff_dt)
				d["state_id"] = "herd_escape"
				d["animation_clip"] = "stotting_flee"
				d["desired_velocity"] = _vec3_to_arr(flee_v)
				d["move_target"] = _vec3_to_arr(cur_pos + flee_v * 1.5)
				d["look_target"] = _vec3_to_arr(cur_pos + flee_v * 2.0)
				d["signal_tag"] = "herd_flee_propagated"
				d["next_scatter_timer_s"] = maxf(float(d.get("next_scatter_timer_s", 0.0)), 2.6)
			elif is_raining and is_diurnal_shelter_species(c):
				c["flee_commit_dir"] = Vector3.ZERO
				var sh_p: Vector3 = _resolve_shelter_position(c, shelter_nodes_raw)
				var to_sh := Vector3(sh_p.x - cur_pos.x, 0.0, sh_p.z - cur_pos.z)
				if to_sh.length() > 1.35:
					d["state_id"] = "seek_shelter_rain_move"
					d["animation_clip"] = "walk"
					d["desired_velocity"] = _vec3_to_arr(to_sh.normalized() * speed * 0.72)
					d["move_target"] = _vec3_to_arr(sh_p)
					d["look_target"] = _vec3_to_arr(sh_p)
					d["signal_tag"] = "rain_shelter_seek"
				else:
					c["sheltered_from_rain"] = true
					d["state_id"] = "seek_shelter_rain"
					d["animation_clip"] = "huddle"
					d["desired_velocity"] = [0.0, 0.0, 0.0]
					d["move_target"] = _vec3_to_arr(sh_p)
					d["signal_tag"] = "rain_sheltered"
			elif is_night_deep and is_diurnal_shelter_species(c):
				c["flee_commit_dir"] = Vector3.ZERO
				var to_bed := Vector3(herd_center.x - cur_pos.x, 0.0, herd_center.z - cur_pos.z)
				if to_bed.length() > 4.2:
					d["state_id"] = "night_bed_approach"
					d["animation_clip"] = "walk"
					d["desired_velocity"] = _vec3_to_arr(to_bed.normalized() * speed * 0.55)
					d["move_target"] = _vec3_to_arr(herd_center)
				else:
					d["state_id"] = "night_bed_down"
					d["animation_clip"] = "sleep"
					d["desired_velocity"] = [0.0, 0.0, 0.0]
					d["move_target"] = _vec3_to_arr(cur_pos)
					d["signal_tag"] = "diurnal_night_rest"
			else:
				c["flee_commit_dir"] = Vector3.ZERO
				var water_d: float = Vector2(water_pos.x - cur_pos.x, water_pos.z - cur_pos.z).length() if has_water else 999.0
				var drink_phase: bool = has_water and water_d <= 18.0 and (bool(stim_payload.get("force_herd_drink", false)) or ((int(_sim_clock / 7.0) + seed_v) % 5 == 0))
				if drink_phase:
					if water_d > 2.2:
						var to_w := Vector3(water_pos.x - cur_pos.x, 0.0, water_pos.z - cur_pos.z).normalized()
						d["state_id"] = "herd_drink_approach"
						d["animation_clip"] = "walk"
						d["desired_velocity"] = _vec3_to_arr(to_w * speed * 0.60)
						d["move_target"] = _vec3_to_arr(water_pos)
						d["look_target"] = _vec3_to_arr(water_pos)
					else:
						d["state_id"] = "herd_drink"
						d["animation_clip"] = "drink"
						d["desired_velocity"] = [0.0, 0.0, 0.0]
						d["look_target"] = _vec3_to_arr(water_pos)
						d["signal_tag"] = "water_edge_drink"
				elif state_id == "herd_graze":
					# Shared leader figure-8 pasture drift + follower spacing + grazing/resting sub-phases
					var drift_cycle: int = (tick_val / 10) % 4
					var leader_ang: float = float(tick_val) * 0.015 + float(abs(h_key.hash()) % 628) * 0.01
					var drift_r: float = minf(roam_r * 0.55, 7.5)
					var drift_pt := home_pos + Vector3(cos(leader_ang) * drift_r, 0.0, sin(leader_ang * 2.0) * (drift_r * 0.58))
					var role_idx_h: int = int(c.get("guild_role_index", 0))
					var leader_p: Vector3 = _scratch_herd_leader_pos.get(h_key, herd_center) as Vector3
					var leader_v: Vector3 = _scratch_herd_leader_vel.get(h_key, Vector3.ZERO) as Vector3
					var target_pt: Vector3 = drift_pt
					if role_idx_h > 0:
						# Staggered trailing-flank formation behind herd leader (natural spacing, zero clumping)
						var form_ang: float = leader_ang + PI + (float(role_idx_h) - 1.5) * 0.85
						var form_dist: float = 2.4 + float(role_idx_h % 3) * 0.9
						var formation_pt := leader_p + Vector3(cos(form_ang) * form_dist, 0.0, sin(form_ang) * form_dist)
						target_pt = formation_pt * 0.55 + herd_center * 0.25 + drift_pt * 0.20
					var to_t := Vector3(target_pt.x - cur_pos.x, 0.0, target_pt.z - cur_pos.z)
					var sep_push := Vector3.ZERO
					var cid_self: String = str(c.get("id", ""))
					for pi: int in _scratch_prey_indices:
						var peer: Dictionary = _creatures[pi]
						if str(peer.get("id", "")) == cid_self:
							continue
						var p_hk: String = str(peer.get("pack_group", ""))
						if p_hk.is_empty():
							p_hk = "herd_default"
						if p_hk != h_key:
							continue
						var pn_h: Node3D = peer.get("node", null) as Node3D
						if pn_h == null or not is_instance_valid(pn_h):
							continue
						var pp_h: Vector3 = peer.get("world_pos", pn_h.position) as Vector3
						var away_p := Vector3(cur_pos.x - pp_h.x, 0.0, cur_pos.z - pp_h.z)
						var dp_len: float = away_p.length()
						if dp_len > 0.01 and dp_len < 2.2:
							sep_push += (away_p / dp_len) * (2.2 - dp_len) * 0.72
					if drift_cycle == 0 and (to_t.length() > 1.5 or sep_push.length_squared() > 0.09):
						var align_v := Vector3(leader_v.x, 0.0, leader_v.z) * (0.28 if role_idx_h > 0 else 0.0)
						var steer_h := (to_t.normalized() if to_t.length() > 0.25 else Vector3.ZERO) + sep_push + align_v
						var steer_dir: Vector3 = steer_h.normalized() if steer_h.length_squared() > 0.01 else Vector3.ZERO
						d["state_id"] = "herd_leader_drift"
						d["animation_clip"] = "walk"
						d["desired_velocity"] = _vec3_to_arr(steer_dir * speed * 0.48)
						d["move_target"] = _vec3_to_arr(target_pt)
						d["signal_tag"] = "shared_leader_drift"
					elif drift_cycle == 3 and ((role_idx_h + seed_v) % 3 == 0):
						# Calm midday ruminate / chew rest sub-phase while peers graze & watch
						d["state_id"] = "herd_rest"
						d["animation_clip"] = "ruminate"
						d["desired_velocity"] = [0.0, 0.0, 0.0]
						d["move_target"] = _vec3_to_arr(cur_pos)
						d["signal_tag"] = "herd_midday_rest"

		"avian_flock_perch":
			var prev_sc_a: float = float(c.get("scatter_timer_s", 0.0))
			var next_sc_a: float = float(d.get("next_scatter_timer_s", 0.0))
			var dom_av: String = resolve_creature_habitat_domain(c)
			if dom_av != "air":
				# Ground/wading birds (cranes, egrets, mallards, gulls, geese, crows, ptarmigans, etc.)
				# forage, wade, and flee strictly on terrain — never wheeling or flapping mid-air.
				if is_raining and is_diurnal_shelter_species(c):
					var sh_lg: Vector3 = _resolve_shelter_position(c, shelter_nodes_raw)
					var to_sh_lg := Vector3(sh_lg.x - cur_pos.x, 0.0, sh_lg.z - cur_pos.z)
					if to_sh_lg.length() > 1.3:
						d["state_id"] = "seek_shelter_rain_move"
						d["animation_clip"] = "walk"
						d["desired_velocity"] = _vec3_to_arr(to_sh_lg.normalized() * minf(speed * 0.85, 2.2))
						d["move_target"] = _vec3_to_arr(Vector3(sh_lg.x, cur_pos.y, sh_lg.z))
					else:
						c["sheltered_from_rain"] = true
						d["state_id"] = "seek_shelter_rain"
						d["animation_clip"] = "huddle"
						d["desired_velocity"] = [0.0, 0.0, 0.0]
						d["signal_tag"] = "eaves_rain_shelter"
				elif is_night_deep and is_diurnal_shelter_species(c):
					d["state_id"] = "night_bed_down"
					d["animation_clip"] = "sleep"
					d["desired_velocity"] = [0.0, 0.0, 0.0]
					d["signal_tag"] = "diurnal_roost_sleep"
				elif state_id == "startle_flush":
					var fl_src_g: Vector3 = _vec3_from_variant(stim_payload["threat_pos"]) if (stim_payload.has("threat_pos") and stim_payload["threat_pos"] != null) else player_pos
					var away_g: Vector3 = _compute_hysteresis_flee_velocity(c, cur_pos, fl_src_g, home_pos, roam_r, maxf(speed * 1.35, 3.0), eff_dt)
					d["animation_clip"] = "run"
					d["desired_velocity"] = _vec3_to_arr(Vector3(away_g.x, 0.0, away_g.z))
					d["move_target"] = _vec3_to_arr(Vector3(cur_pos.x + away_g.x, cur_pos.y, cur_pos.z + away_g.z))
				elif state_id != "perch_peck":
					var role_av: int = int(c.get("guild_role_index", 0))
					var wade_cycle: int = int((tick_val / 45) + role_av + seed_v) % 3
					if wade_cycle == 0:
						var w_ang: float = float(tick_val) * 0.025 + float(role_av) * 1.2 + float(seed_v) * 0.37
						var w_r: float = clampf(roam_r * 0.42, 2.0, 6.5)
						var w_tgt := Vector3(home_pos.x + cos(w_ang) * w_r, cur_pos.y, home_pos.z + sin(w_ang) * w_r)
						var to_w := Vector3(w_tgt.x - cur_pos.x, 0.0, w_tgt.z - cur_pos.z)
						if to_w.length() > 0.9:
							d["state_id"] = "grounded_forage"
							d["animation_clip"] = "walk"
							d["desired_velocity"] = _vec3_to_arr(to_w.normalized() * clampf(speed * 0.52, 0.8, 1.6))
							d["move_target"] = _vec3_to_arr(w_tgt)
							d["look_target"] = _vec3_to_arr(w_tgt)
							d["signal_tag"] = "ground_wade"
						else:
							d["state_id"] = "perch_peck"
							d["animation_clip"] = "perch_peck"
							d["desired_velocity"] = [0.0, 0.0, 0.0]
							d["signal_tag"] = "ground_peck"
					else:
						d["state_id"] = "perch_peck"
						d["animation_clip"] = "perch_peck"
						d["desired_velocity"] = [0.0, 0.0, 0.0]
						d["signal_tag"] = "ground_peck"
				elif prev_sc_a > 0.0 and next_sc_a <= 0.01:
					c["flee_commit_dir"] = Vector3.ZERO
			elif is_undead_or_bat_species(c) or _species_haystack(c).contains("owl"):
				if is_nocturnal_window:
					var dv_n: Vector3 = _vec3_from_variant(d.get("desired_velocity", Vector3.ZERO))
					d["state_id"] = "nocturnal_flight_prowl"
					d["animation_clip"] = "fly_flap"
					d["desired_velocity"] = _vec3_to_arr(dv_n * 1.22 if dv_n.length_squared() > 0.04 else Vector3(cos(float(tick_val) * 0.08 + float(seed_v)), 0.0, sin(float(tick_val) * 0.08 + float(seed_v))) * speed * 1.15)
					d["signal_tag"] = "nocturnal_flight_surge"
				elif sim_hour >= 8.5 and sim_hour <= 16.5:
					# Nocturnal bats & owls roost quietly during bright midday
					var is_bat_sp: bool = _species_haystack(c).contains("bat")
					d["state_id"] = "diurnal_roost_rest"
					d["animation_clip"] = "hang" if is_bat_sp else "sleep"
					d["desired_velocity"] = [0.0, 0.0, 0.0]
					d["signal_tag"] = "nocturnal_day_roost"
			elif is_predator_species(c):
				# Raptors (hawk/eagle/falcon/griffin) circle overhead and swoop on small ground critters
				var best_r_d2: float = 22.0 * 22.0
				var best_r_p: Vector3 = Vector3.ZERO
				var best_r_rec: Dictionary = {}
				for cr_i: int in _scratch_critter_indices:
					var cr_rec: Dictionary = _creatures[cr_i]
					if str(cr_rec.get("id", "")) == str(c.get("id", "")):
						continue
					var cr_n: Node3D = cr_rec.get("node", null) as Node3D
					if cr_n == null or not is_instance_valid(cr_n):
						continue
					var cp_r: Vector3 = cr_rec.get("world_pos", cr_n.position) as Vector3
					var d2_r: float = Vector2(cp_r.x - cur_pos.x, cp_r.z - cur_pos.z).length_squared()
					if d2_r < best_r_d2:
						best_r_d2 = d2_r
						best_r_p = cp_r
						best_r_rec = cr_rec
				if not best_r_rec.is_empty():
					var d_r: float = sqrt(best_r_d2)
					var to_r := best_r_p - cur_pos
					var dir_r: Vector3 = to_r.normalized() if to_r.length_squared() > 0.04 else Vector3.FORWARD
					d["move_target"] = _vec3_to_arr(best_r_p)
					d["look_target"] = _vec3_to_arr(best_r_p)
					if d_r <= 3.0:
						d["state_id"] = "raptor_swoop_strike"
						d["animation_clip"] = "attack"
						d["desired_velocity"] = _vec3_to_arr(Vector3(dir_r.x * 4.4, 0.8, dir_r.z * 4.4))
						d["signal_tag"] = "raptor_strike"
						best_r_rec["herd_alert_timer"] = maxf(float(best_r_rec.get("herd_alert_timer", 0.0)), 2.2)
						best_r_rec["_last_threat_pos"] = cur_pos
					else:
						d["state_id"] = "raptor_swoop_hunt"
						d["animation_clip"] = "fly_flap"
						d["desired_velocity"] = _vec3_to_arr(Vector3(dir_r.x * 5.2, clampf((best_r_p.y + 1.2) - cur_pos.y, -2.2, 1.5), dir_r.z * 5.2))
						d["signal_tag"] = "raptor_dive"
			elif state_id == "startle_flush":
				var fl_src: Vector3 = _vec3_from_variant(stim_payload["threat_pos"]) if (stim_payload.has("threat_pos") and stim_payload["threat_pos"] != null) else player_pos
				var dist_fl: float = Vector2(cur_pos.x - fl_src.x, cur_pos.z - fl_src.z).length()
				var reg_alt: float = clampf(float(c.get("flight_altitude_m", get_ecology_tuning().get("default_flight_altitude_m", 4.2))), 1.2, 7.5)
				var home_gy_a: float = sample_ground_y(home_pos.x, home_pos.z, float(c.get("home_ground_y", home_pos.y)), has_ground_sampler()) if has_ground_sampler() else float(c.get("home_ground_y", home_pos.y))
				var reg_y: float = home_gy_a + reg_alt
				if next_sc_a <= 1.35 and dist_fl > 5.8:
					var to_h_a := Vector3(home_pos.x - cur_pos.x, reg_y - cur_pos.y, home_pos.z - cur_pos.z)
					var reg_v: Vector3 = to_h_a.normalized() * 3.4 if to_h_a.length_squared() > 0.04 else Vector3.ZERO
					d["state_id"] = "flock_regroup"
					d["animation_clip"] = "fly_flap"
					d["desired_velocity"] = _vec3_to_arr(reg_v)
					d["move_target"] = _vec3_to_arr(Vector3(home_pos.x, reg_y, home_pos.z))
					d["signal_tag"] = "flock_regrouping"
				else:
					var cur_gy_fl: float = sample_ground_y(cur_pos.x, cur_pos.z, home_gy_a, has_ground_sampler()) if has_ground_sampler() else home_gy_a
					var max_fl_y: float = cur_gy_fl + maxf(reg_alt + 2.0, 6.5)
					var fl_vy: float = clampf(max_fl_y - cur_pos.y, -1.2, 2.2) if cur_pos.y < max_fl_y else clampf(max_fl_y - cur_pos.y, -1.5, 0.0)
					var away_xz: Vector3 = _compute_hysteresis_flee_velocity(c, cur_pos, fl_src, home_pos, roam_r, 4.6, eff_dt)
					d["desired_velocity"] = _vec3_to_arr(Vector3(away_xz.x, fl_vy, away_xz.z))
			elif is_raining and is_diurnal_shelter_species(c):
				var sh_b: Vector3 = _resolve_shelter_position(c, shelter_nodes_raw)
				var to_sh_b := Vector3(sh_b.x - cur_pos.x, 0.0, sh_b.z - cur_pos.z)
				if to_sh_b.length() > 1.3:
					d["state_id"] = "seek_shelter_rain_move"
					d["animation_clip"] = "fly_flap"
					d["desired_velocity"] = _vec3_to_arr(to_sh_b.normalized() * 3.2)
					d["move_target"] = _vec3_to_arr(sh_b)
				else:
					c["sheltered_from_rain"] = true
					d["state_id"] = "seek_shelter_rain"
					d["animation_clip"] = "huddle"
					d["desired_velocity"] = [0.0, 0.0, 0.0]
					d["signal_tag"] = "eaves_rain_shelter"
			elif is_night_deep and is_diurnal_shelter_species(c):
				d["state_id"] = "night_bed_down"
				d["animation_clip"] = "sleep"
				d["desired_velocity"] = [0.0, 0.0, 0.0]
				d["signal_tag"] = "diurnal_roost_sleep"
			elif prev_sc_a > 0.0 and next_sc_a <= 0.01:
				c["flee_commit_dir"] = Vector3.ZERO

		"insect_forage_swarm":
			var is_ven_ins: bool = bool(c.get("is_venomous", false))
			if not is_ven_ins or state_id != "nest_venom_defense":
				var dp_i: float = Vector2(cur_pos.x - player_pos.x, cur_pos.z - player_pos.z).length()
				var prev_sc_i: float = float(c.get("scatter_timer_s", 0.0))
				if dp_i <= 5.0 and player_speed >= 2.2:
					var away_i: Vector3 = _compute_hysteresis_flee_velocity(c, cur_pos, player_pos, home_pos, roam_r, 3.8, eff_dt)
					d["state_id"] = "swarm_scatter"
					d["animation_clip"] = "flock_dart"
					d["desired_velocity"] = _vec3_to_arr(Vector3(away_i.x, 0.6, away_i.z))
					d["next_scatter_timer_s"] = maxf(prev_sc_i, 2.4)
					d["signal_tag"] = "swarm_scatter"
				elif prev_sc_i > 0.0:
					var next_sc_i: float = maxf(0.0, prev_sc_i - eff_dt)
					d["next_scatter_timer_s"] = next_sc_i
					if next_sc_i <= 1.2:
						var to_h_i := home_pos - cur_pos
						d["state_id"] = "swarm_regroup"
						d["animation_clip"] = "flock_dart"
						d["desired_velocity"] = _vec3_to_arr(to_h_i.normalized() * 2.4 if to_h_i.length_squared() > 0.04 else Vector3.ZERO)
						d["signal_tag"] = "swarm_regrouping"
					else:
						var away_i2: Vector3 = _compute_hysteresis_flee_velocity(c, cur_pos, player_pos, home_pos, roam_r, 3.0, eff_dt)
						d["state_id"] = "swarm_scatter"
						d["animation_clip"] = "flock_dart"
						d["desired_velocity"] = _vec3_to_arr(away_i2)

		"pack_flank_hunt":
			var hp_r_p: float = float(c.get("hp", 60.0)) / maxf(1.0, float(c.get("max_hp", 60.0)))
			var feed_rem: float = float(c.get("feed_timer_s", 0.0))
			if hp_r_p < 0.30:
				var th_p: Vector3 = _vec3_from_variant(stim_payload["threat_pos"]) if (stim_payload.has("threat_pos") and stim_payload["threat_pos"] != null) else player_pos
				var ret_v: Vector3 = _compute_hysteresis_flee_velocity(c, cur_pos, th_p, home_pos, roam_r, speed * 1.25, eff_dt)
				d["state_id"] = "wounded_retreat"
				d["animation_clip"] = "flee"
				d["desired_velocity"] = _vec3_to_arr(ret_v)
			else:
				# 1) Feeding-at-kill recovery state (after downing prey or finding fresh carcass)
				if feed_rem <= 0.0 and not _scratch_carcass_positions.is_empty():
					for cp: Vector3 in _scratch_carcass_positions:
						if Vector2(cp.x - cur_pos.x, cp.z - cur_pos.z).length_squared() <= 10.0 * 10.0:
							c["feed_timer_s"] = 4.5
							c["feed_target_pos"] = cp
							feed_rem = 4.5
							break
				if feed_rem > 0.0:
					var fp: Vector3 = c.get("feed_target_pos", cur_pos) as Vector3
					var to_fp := Vector3(fp.x - cur_pos.x, 0.0, fp.z - cur_pos.z)
					if to_fp.length() > 1.35:
						d["state_id"] = "approach_kill"
						d["animation_clip"] = "walk"
						d["desired_velocity"] = _vec3_to_arr(to_fp.normalized() * speed * 0.65)
						d["move_target"] = _vec3_to_arr(fp)
						d["look_target"] = _vec3_to_arr(fp)
					else:
						c["hp"] = minf(float(c.get("max_hp", 60.0)), float(c.get("hp", 60.0)) + 4.0 * eff_dt)
						c["energy01"] = minf(1.0, float(c.get("energy01", 0.7)) + 0.12 * eff_dt)
						d["state_id"] = "feed_at_kill"
						d["animation_clip"] = "corpse_feast"
						d["desired_velocity"] = [0.0, 0.0, 0.0]
						d["look_target"] = _vec3_to_arr(fp)
						d["signal_tag"] = "feeding_recovery"
				else:
					# 2) Live Predator-Prey Food Web (stalk -> pack flank chase -> bear upright rear-and-swipe / kill -> feed!)
					var hunt_detect_r: float = 34.0 if nocturnal_boost else 26.0
					var best_prey_idx: int = -1
					var best_prey_d2: float = hunt_detect_r * hunt_detect_r
					for prey_i: int in _scratch_prey_indices:
						var pr_rec: Dictionary = _creatures[prey_i]
						var pr_node: Node3D = pr_rec.get("node", null) as Node3D
						if pr_node == null or not is_instance_valid(pr_node):
							continue
						var pp_v: Vector3 = pr_rec.get("world_pos", pr_node.position) as Vector3
						var d2: float = Vector2(pp_v.x - cur_pos.x, pp_v.z - cur_pos.z).length_squared()
						if d2 < best_prey_d2:
							best_prey_d2 = d2
							best_prey_idx = prey_i

					if best_prey_idx >= 0:
						var prey_rec: Dictionary = _creatures[best_prey_idx]
						var prey_p: Vector3 = prey_rec.get("world_pos", (prey_rec["node"] as Node3D).position) as Vector3
						var d_prey: float = sqrt(best_prey_d2)
						var to_prey := Vector3(prey_p.x - cur_pos.x, 0.0, prey_p.z - cur_pos.z)
						var dir_prey: Vector3 = to_prey / maxf(d_prey, 0.001)
						c["hunt_target_id"] = str(prey_rec.get("id", ""))
						if d_prey > 11.0:
							# Crouching stalk approach
							var stalk_clip: String = "stalk_chase" if (_species_haystack(c).contains("panther") or _species_haystack(c).contains("leopard") or _species_haystack(c).contains("lion")) else "wolf_snarl_stalk"
							d["state_id"] = "predator_stalk"
							d["animation_clip"] = stalk_clip
							d["desired_velocity"] = _vec3_to_arr(dir_prey * speed * 0.62)
							d["move_target"] = _vec3_to_arr(prey_p)
							d["look_target"] = _vec3_to_arr(prey_p)
							d["signal_tag"] = "crouch_stalk_prey"
						elif d_prey > 2.8:
							# Coordinated pack-flank chase burst
							var role_p: int = int(c.get("guild_role_index", 0))
							var flank_ang: float = (float(role_p % 3) - 1.0) * 0.55
							var ca_f: float = cos(flank_ang)
							var sa_f: float = sin(flank_ang)
							var flank_dir := Vector3(dir_prey.x * ca_f - dir_prey.z * sa_f, 0.0, dir_prey.x * sa_f + dir_prey.z * ca_f)
							var chase_pt: Vector3 = prey_p - flank_dir * 1.4
							var to_ch := Vector3(chase_pt.x - cur_pos.x, 0.0, chase_pt.z - cur_pos.z)
							var ch_dir: Vector3 = to_ch.normalized() if to_ch.length_squared() > 0.04 else dir_prey
							d["state_id"] = "pack_flank_chase"
							d["animation_clip"] = "run"
							d["desired_velocity"] = _vec3_to_arr(ch_dir * speed * 1.28)
							d["move_target"] = _vec3_to_arr(chase_pt)
							d["look_target"] = _vec3_to_arr(prey_p)
							d["signal_tag"] = "pack_flank_burst"
							# Alert prey herd when predator breaks cover
							prey_rec["herd_alert_timer"] = maxf(float(prey_rec.get("herd_alert_timer", 0.0)), 2.5)
							prey_rec["_last_threat_pos"] = cur_pos
						else:
							# Close strike: bears use upright rear-and-swipe telegraph; pack predators lunge-bite!
							var atk_cd_p: float = maxf(0.0, float(c.get("attack_cooldown", 0.0)) - eff_dt)
							c["attack_cooldown"] = atk_cd_p
							if is_bear_species(c):
								var tele_rem: float = maxf(0.0, float(c.get("bear_telegraph_s", 0.0)) - eff_dt)
								c["bear_telegraph_s"] = tele_rem
								if tele_rem > 0.0:
									d["state_id"] = "bear_rear_telegraph"
									d["animation_clip"] = "bear_rear_roar"
									d["desired_velocity"] = [0.0, 0.0, 0.0]
									d["look_target"] = _vec3_to_arr(prey_p)
									d["signal_tag"] = "bear_upright_rear"
								elif bool(c.get("bear_telegraph_pending", false)):
									c["bear_telegraph_pending"] = false
									c["attack_cooldown"] = 1.8
									d["state_id"] = "bear_swipe_strike"
									d["animation_clip"] = "bear_maul"
									d["desired_velocity"] = _vec3_to_arr(dir_prey * speed * 0.45)
									d["look_target"] = _vec3_to_arr(prey_p)
									d["signal_tag"] = "bear_swipe"
									_apply_predator_hunt_strike(c, prey_rec, prey_p)
								elif atk_cd_p <= 0.0:
									c["bear_telegraph_s"] = 0.45
									c["bear_telegraph_pending"] = true
									d["state_id"] = "bear_rear_telegraph"
									d["animation_clip"] = "bear_rear_roar"
									d["desired_velocity"] = [0.0, 0.0, 0.0]
									d["look_target"] = _vec3_to_arr(prey_p)
									d["signal_tag"] = "bear_upright_rear"
								else:
									d["state_id"] = "predator_stalk"
									d["animation_clip"] = "prowl"
									d["desired_velocity"] = [0.0, 0.0, 0.0]
									d["look_target"] = _vec3_to_arr(prey_p)
							else:
								d["state_id"] = "predator_strike"
								d["animation_clip"] = "attack"
								d["desired_velocity"] = _vec3_to_arr(dir_prey * speed * 0.50)
								d["look_target"] = _vec3_to_arr(prey_p)
								d["signal_tag"] = "predator_catch"
								if atk_cd_p <= 0.0:
									c["attack_cooldown"] = 1.4
									_apply_predator_hunt_strike(c, prey_rec, prey_p)
					elif state_id == "pack_patrol" and nocturnal_boost:
						# Widen nocturnal territorial patrol range & velocity
						var pat_a: float = float(tick_val) * 0.03 + float(seed_v) * 0.2
						var pat_r: float = minf(roam_r * 0.65, 11.0)
						var pat_pt := home_pos + Vector3(cos(pat_a) * pat_r, 0.0, sin(pat_a) * pat_r)
						var to_pat := Vector3(pat_pt.x - cur_pos.x, 0.0, pat_pt.z - cur_pos.z)
						d["move_target"] = _vec3_to_arr(pat_pt)
						d["desired_velocity"] = _vec3_to_arr(to_pat.normalized() * speed * 0.82 if to_pat.length_squared() > 0.25 else Vector3.ZERO)
						d["signal_tag"] = "nocturnal_patrol_surge"
					elif state_id == "pack_patrol" and is_noct_sp and not is_undead_or_bat_species(c) and sim_hour >= 10.0 and sim_hour <= 15.0:
						# Calm nocturnal wolves/panthers rest quietly in midday shade when no prey is nearby
						d["state_id"] = "midday_den_rest"
						d["animation_clip"] = "lie_down"
						d["desired_velocity"] = [0.0, 0.0, 0.0]
						d["signal_tag"] = "nocturnal_midday_den_rest"

		"dog_companion_life":
			if state_id == "treasure_point":
				var pt_t: float = float(c.get("_treasure_point_time_s", 0.0)) + eff_dt
				c["_treasure_point_time_s"] = pt_t
				# Keep sniff_treasure for the initial 1.8s (preserving Phase A sniff checks), then dig treasure marker!
				if pt_t >= 1.80:
					d["state_id"] = "treasure_dig"
					d["animation_clip"] = "dig"
					d["desired_velocity"] = [0.0, 0.0, 0.0]
					d["signal_tag"] = "treasure_digging"
					d["vfx_event"] = "treasure_dig"
			else:
				c["_treasure_point_time_s"] = 0.0
				var dog_owner_d: float = Vector2(player_pos.x - cur_pos.x, player_pos.z - cur_pos.z).length()
				if is_raining and player_speed < 0.4 and (state_id in ["companion_idle", "happy_circle"] or (state_id == "follow_owner" and dog_owner_d <= 14.0)):
					var sh_d: Vector3 = _resolve_shelter_position(c, shelter_nodes_raw)
					var to_sh_d := Vector3(sh_d.x - cur_pos.x, 0.0, sh_d.z - cur_pos.z)
					if to_sh_d.length() > 1.3:
						d["state_id"] = "seek_shelter_rain_move"
						d["animation_clip"] = "trot"
						d["desired_velocity"] = _vec3_to_arr(to_sh_d.normalized() * speed * 0.85)
						d["move_target"] = _vec3_to_arr(sh_d)
					else:
						d["state_id"] = "seek_shelter_rain"
						d["animation_clip"] = "huddle"
						d["desired_velocity"] = [0.0, 0.0, 0.0]
				elif is_night_deep and player_speed < 0.4 and (state_id in ["companion_idle", "happy_circle"] or (state_id == "follow_owner" and dog_owner_d <= 14.0)):
					d["state_id"] = "night_bed_down"
					d["animation_clip"] = "sleep"
					d["desired_velocity"] = [0.0, 0.0, 0.0]
					d["signal_tag"] = "domestic_night_bed"

		"cat_playful_stalk":
			if state_id != "avoid_water" and state_id != "playful_stalk" and state_id != "playful_pounce":
				# Auto-detect nearby live small critters (insects, small birds, rabbits) in open world!
				if not is_raining and not is_night_deep:
					var best_cr_d2: float = 10.0 * 10.0
					var best_cr_p: Vector3 = Vector3.ZERO
					var found_cr: bool = false
					for cr_i: int in _scratch_critter_indices:
						var cr_rec: Dictionary = _creatures[cr_i]
						var cr_node: Node3D = cr_rec.get("node", null) as Node3D
						if cr_node == null or not is_instance_valid(cr_node):
							continue
						var cp_v: Vector3 = cr_rec.get("world_pos", cr_node.position) as Vector3
						var d2: float = Vector2(cp_v.x - cur_pos.x, cp_v.z - cur_pos.z).length_squared()
						if d2 < best_cr_d2:
							best_cr_d2 = d2
							best_cr_p = cp_v
							found_cr = true
					if found_cr:
						var dc_cr: float = sqrt(best_cr_d2)
						var dir_cr := Vector3(best_cr_p.x - cur_pos.x, 0.0, best_cr_p.z - cur_pos.z).normalized() if dc_cr > 0.05 else Vector3.FORWARD
						if dc_cr <= 2.4:
							d["state_id"] = "playful_pounce"
							d["animation_clip"] = "attack_pounce"
							d["desired_velocity"] = _vec3_to_arr(dir_cr * 4.2)
							d["move_target"] = _vec3_to_arr(best_cr_p)
							d["look_target"] = _vec3_to_arr(best_cr_p)
							d["signal_tag"] = "pounce_critter"
						else:
							d["state_id"] = "playful_stalk"
							d["animation_clip"] = "stalk_chase"
							d["desired_velocity"] = _vec3_to_arr(dir_cr * 1.45)
							d["move_target"] = _vec3_to_arr(best_cr_p)
							d["look_target"] = _vec3_to_arr(best_cr_p)
							d["signal_tag"] = "stalk_critter"
				elif is_raining and state_id in ["cat_prowl", "seek_sun_ledge", "groom_stretch", "sunbathe"]:
					var sh_c: Vector3 = _resolve_shelter_position(c, shelter_nodes_raw)
					var to_sh_c := Vector3(sh_c.x - cur_pos.x, 0.0, sh_c.z - cur_pos.z)
					if to_sh_c.length() > 1.3:
						d["state_id"] = "seek_dry_shelter"
						d["animation_clip"] = "trot"
						d["desired_velocity"] = _vec3_to_arr(to_sh_c.normalized() * 2.8)
						d["move_target"] = _vec3_to_arr(sh_c)
					else:
						d["state_id"] = "seek_shelter_rain"
						d["animation_clip"] = "groom_stretch"
						d["desired_velocity"] = [0.0, 0.0, 0.0]
				elif is_night_deep and not is_predator_species(c) and state_id in ["cat_prowl", "groom_stretch", "sunbathe"]:
					d["state_id"] = "night_bed_down"
					d["animation_clip"] = "sleep"
					d["desired_velocity"] = [0.0, 0.0, 0.0]
					d["signal_tag"] = "domestic_night_bed"

		"amphibian_chorus_ambush":
			if state_id in ["shoreline_rest", "shoreline_chorus"]:
				# Auto-detect live nearby insect actors for open-world tongue-lash ambush!
				var best_in_d2: float = 4.0 * 4.0
				var best_in_p: Vector3 = Vector3.ZERO
				var found_in: bool = false
				for in_i: int in _scratch_insect_indices:
					var in_rec: Dictionary = _creatures[in_i]
					var in_node: Node3D = in_rec.get("node", null) as Node3D
					if in_node == null or not is_instance_valid(in_node):
						continue
					var ip_v: Vector3 = in_rec.get("world_pos", in_node.position) as Vector3
					var d2: float = Vector2(ip_v.x - cur_pos.x, ip_v.z - cur_pos.z).length_squared()
					if d2 < best_in_d2:
						best_in_d2 = d2
						best_in_p = ip_v
						found_in = true
				if found_in:
					var d_in: float = sqrt(best_in_d2)
					d["look_target"] = _vec3_to_arr(best_in_p)
					if d_in <= 2.4:
						d["state_id"] = "amphibian_strike"
						d["animation_clip"] = "tongue_lash"
						d["desired_velocity"] = [0.0, 0.0, 0.0]
						d["signal_tag"] = "tongue_strike_insect"
					else:
						d["state_id"] = "motionless_stalk"
						d["animation_clip"] = "idle"
						d["desired_velocity"] = [0.0, 0.0, 0.0]

		"spider_web_ambush":
			if state_id == "web_ambush_wait" and bool(c.get("has_web_anchor", false)):
				# Also detect live nearby prey/critters entering the spider's silk ambush radius!
				var best_sp_d2: float = 7.5 * 7.5
				var best_sp_rec: Dictionary = {}
				var best_sp_p: Vector3 = Vector3.ZERO
				for prey_i: int in _scratch_prey_indices:
					var pr_r: Dictionary = _creatures[prey_i]
					var pr_n: Node3D = pr_r.get("node", null) as Node3D
					if pr_n == null or not is_instance_valid(pr_n):
						continue
					var pp_s: Vector3 = pr_r.get("world_pos", pr_n.position) as Vector3
					var d2: float = Vector2(pp_s.x - cur_pos.x, pp_s.z - cur_pos.z).length_squared()
					if d2 < best_sp_d2:
						best_sp_d2 = d2
						best_sp_rec = pr_r
						best_sp_p = pp_s
				if not best_sp_rec.is_empty():
					var d_sp: float = sqrt(best_sp_d2)
					var dir_sp := Vector3(best_sp_p.x - cur_pos.x, 0.0, best_sp_p.z - cur_pos.z).normalized() if d_sp > 0.05 else Vector3.FORWARD
					d["move_target"] = _vec3_to_arr(best_sp_p)
					d["look_target"] = _vec3_to_arr(best_sp_p)
					if d_sp > 2.6:
						d["state_id"] = "silk_snare"
						d["animation_clip"] = "silk_shoot"
						d["vfx_event"] = "silk_shoot"
						d["desired_velocity"] = _vec3_to_arr(dir_sp * 1.6)
						d["signal_tag"] = "silk_snared"
						c["_snare_target_ref"] = best_sp_rec
					else:
						d["state_id"] = "venom_strike"
						d["animation_clip"] = "venom_sting"
						d["vfx_event"] = "venom_sting"
						d["desired_velocity"] = _vec3_to_arr(dir_sp * 2.6)
						d["signal_tag"] = "venom_strike"


func _apply_predator_hunt_strike(predator_rec: Dictionary, prey_rec: Dictionary, prey_pos: Vector3) -> void:
	if not bool(prey_rec.get("alive", true)):
		return
	var dmg: float = maxf(18.0, float(predator_rec.get("atk", 26.0)))
	var rem_hp: float = maxf(0.0, float(prey_rec.get("hp", 40.0)) - dmg)
	prey_rec["hp"] = rem_hp
	if rem_hp <= 0.0:
		_kill_creature(prey_rec)
		predator_rec["feed_timer_s"] = 5.0
		predator_rec["feed_target_pos"] = prey_pos
		predator_rec["kills_count"] = int(predator_rec.get("kills_count", 0)) + 1


func _classify_habit_from_primitive(prim: String) -> String:
	var p: String = prim.strip_edges().to_lower()
	if p in ["walk", "trot", "prowl", "hop", "circle_play", "fly_flap", "monster_raid_march", "monster_raid_patrol", "nocturnal_undead_surge"]:
		return "patrol"
	if p in ["graze", "peck", "sniff", "forage", "ruminate", "sniff_treasure", "perch_peck", "web_weave", "roast_food", "monster_campfire_feast"]:
		return "forage"
	if p in ["pack_howl", "horn", "roar", "bipedal_stand_roar", "cackle_taunt", "territorial_roar", "horn_howl_alert", "throat_sac_croak", "monster_alarm_horn", "monster_alarm_rally", "monster_war_drum_challenge", "chest_beat_roar", "celebrate_beat", "bandit_whistle_signal", "monster_camp_rally"]:
		return "pack_call"
	if p in [
		"listen", "scan", "brace", "grazing_alert", "ear_flick_alert", "wing_mantle",
		"hydraulic_brace", "gear_vent_steam", "combat_lunge", "attack", "charge", "telegraph_windup",
		"venom_sting", "venom_spit", "poison_spray", "silk_shoot", "stalk_chase",
		"breath_channel", "spore_burst", "attack_pounce", "tongue_lash",
		"monster_sentry_scan", "monster_ambush_crouch", "monster_wetland_ambush",
		"monster_web_ambush", "lizardfolk_ambush_burst", "lizard_swim_ambush",
		"monster_venom_lunge", "monster_wildlife_hunt", "shamble_lunge",
	]:
		return "alert"
	if p in ["run", "flee", "flee_panic", "stotting_flee", "flock_dart", "monster_commander_flee"]:
		return "flee"
	return "rest"


# ==============================================================================
# ORCH-ETA-3: Live Hostile Monster Ecology Stepper (All 9 Hostile Factions)
# ==============================================================================

func _tick_monster_lair_runtime_states(dt: float) -> void:
	for lid_v: Variant in _camp_runtime_meta.keys():
		var lmeta: Dictionary = _camp_runtime_meta[lid_v] as Dictionary
		var rem: float = maxf(0.0, float(lmeta.get("alarm_timer_s", 0.0)) - dt)
		lmeta["alarm_timer_s"] = rem
		if rem <= 0.0:
			lmeta["alarm_active"] = false
			if str(lmeta.get("state", "calm_routine")) == "horn_alarm_rally":
				lmeta["state"] = "calm_routine"
		var cmd_id: String = str(lmeta.get("commander_id", ""))
		if not cmd_id.is_empty():
			var cmd_rec: Dictionary = _creature_index.get(cmd_id, {}) as Dictionary
			lmeta["commander_alive"] = not cmd_rec.is_empty() and bool(cmd_rec.get("alive", false))


func _propagate_lair_alarm(lair_id: String, caller_id: String, threat_pos: Vector3) -> int:
	if not _camp_runtime_meta.has(lair_id):
		return 0
	var lmeta: Dictionary = _camp_runtime_meta[lair_id] as Dictionary
	var was_alarmed: bool = bool(lmeta.get("alarm_active", false))
	lmeta["alarm_active"] = true
	lmeta["alarm_timer_s"] = maxf(float(lmeta.get("alarm_timer_s", 0.0)), 12.0)
	lmeta["alarm_origin"] = threat_pos
	lmeta["alarm_caller_id"] = caller_id
	lmeta["state"] = "horn_alarm_rally"
	if not was_alarmed:
		lmeta["alarm_rally_count"] = int(lmeta.get("alarm_rally_count", 0)) + 1
		_monster_ecology_stats["alarm_rallies"] = int(_monster_ecology_stats["alarm_rallies"]) + 1
	var notified: int = 0
	var member_ids: Array = lmeta.get("member_ids", []) as Array
	for mid_v: Variant in member_ids:
		var mid: String = str(mid_v)
		if not _creature_index.has(mid):
			continue
		var ally: Dictionary = _creature_index[mid] as Dictionary
		if not bool(ally.get("alive", true)):
			continue
		if str(ally.get("monster_ecology_state", "")) == "monster_sleep_offshift":
			ally["woken_by_alarm"] = true
			_monster_ecology_stats["woken_from_sleep"] = int(_monster_ecology_stats["woken_from_sleep"]) + 1
		ally["pack_alert_timer"] = maxf(float(ally.get("pack_alert_timer", 0.0)), 10.0)
		ally["lair_alarm_target"] = threat_pos
		if mid != caller_id:
			ally["monster_ecology_state"] = "monster_alarm_rally"
		notified += 1
	return notified


func _pack_lair_step(
	c: Dictionary,
	c_node: Node3D,
	eco_state: String,
	prim: String,
	vel: Vector3,
	habit: String,
	alertness: float,
	hostile_glow: bool,
	look_target: Variant = null,
	is_flee: bool = false
) -> Dictionary:
	if str(c.get("monster_ecology_state", "")) != eco_state:
		c["monster_ecology_state"] = eco_state
		c_node.set_meta("monster_ecology_state", eco_state)
	_scratch_lair_step_out["handled"] = true
	_scratch_lair_step_out["primitive"] = prim
	_scratch_lair_step_out["velocity"] = vel
	_scratch_lair_step_out["habit"] = habit
	_scratch_lair_step_out["alertness"] = alertness
	_scratch_lair_step_out["hostile_glow"] = hostile_glow
	_scratch_lair_step_out["look_target"] = look_target
	_scratch_lair_step_out["is_flee_motion"] = is_flee
	return _scratch_lair_step_out


func _step_hostile_monster_ecology(
	c: Dictionary,
	c_node: Node3D,
	lair_id: String,
	player_pos: Vector3,
	horiz_player: Vector3,
	dist_player: float,
	home_pos: Vector3,
	roam_r: float,
	aggro_r: float,
	alert_r: float,
	speed: float,
	hp_ratio: float,
	sim_hour: float,
	is_nocturnal_window: bool,
	is_raining: bool,
	step_dt: float,
	fresh_pack_alerts: Dictionary
) -> Dictionary:
	var lmeta: Dictionary = _camp_runtime_meta.get(lair_id, {}) as Dictionary
	var faction_id: String = str(c.get("faction_id", lmeta.get("faction_id", normalize_hostile_faction_id(str(c.get("family_id", ""))))))
	c["faction_id"] = faction_id
	var lair_role: String = str(c.get("lair_role", _normalize_lair_garrison_role(str(c.get("camp_role", "patrol")))))
	c["lair_role"] = lair_role
	var lair_center: Vector3 = c.get("lair_center", lmeta.get("lair_center", home_pos)) as Vector3
	var hearth_pos: Vector3 = c.get("hearth_pos", lmeta.get("hearth_pos", lair_center)) as Vector3
	var cur_pos: Vector3 = c_node.position
	var cid: String = str(c.get("id", ""))
	var atk_r: float = float(c.get("attack_range", 2.6))
	var atk_cd: float = maxf(0.0, float(c.get("attack_cooldown", 0.0)) - step_dt)
	c["attack_cooldown"] = atk_cd
	var alarm_active: bool = bool(lmeta.get("alarm_active", false)) or float(c.get("pack_alert_timer", 0.0)) > 0.0
	var alarm_origin: Vector3 = lmeta.get("alarm_origin", player_pos) as Vector3
	var cmd_id: String = str(lmeta.get("commander_id", ""))
	var has_cmd_slot: bool = not cmd_id.is_empty()
	var cmd_alive: bool = bool(lmeta.get("commander_alive", true)) if has_cmd_slot else true
	var is_cmd: bool = bool(c.get("is_commander", false)) or cid == cmd_id
	var dir_to_player: Vector3 = horiz_player.normalized() if dist_player > 0.05 else Vector3.FORWARD
	var pack_call_cd: float = float(c.get("pack_call_cooldown", 0.0))
	var pack_call_active: float = float(c.get("pack_call_timer", 0.0))

	# -------------------------------------------------------------------------
	# 1. Undead / Skeletons: daytime crypt dormancy vs nocturnal dusk/night surge
	# -------------------------------------------------------------------------
	if faction_id == "undead":
		var is_undead_night: bool = sim_hour >= 18.5 or sim_hour < 6.5
		if not is_undead_night and not alarm_active and dist_player > maxf(4.5, aggro_r * 0.35):
			c["undead_emerged"] = false
			return _pack_lair_step(c, c_node, "undead_daytime_dormant", "sleep", Vector3.ZERO, "rest", 0.12, false, null, false)
		if is_undead_night:
			if not bool(c.get("undead_emerged", false)):
				c["undead_emerged"] = true
				_monster_ecology_stats["undead_nocturnal_surges"] = int(_monster_ecology_stats["undead_nocturnal_surges"]) + 1
			c["effective_patrol_radius_m"] = roam_r * 1.50
			aggro_r *= 1.30
			alert_r *= 1.30

	# -------------------------------------------------------------------------
	# 2. Goblins / Kobolds: skittish flee when commander falls & rally near camp
	# -------------------------------------------------------------------------
	if faction_id in ["goblins", "kobolds"] and has_cmd_slot and not cmd_alive and not is_cmd and (dist_player <= alert_r or alarm_active):
		var to_camp := Vector3(lair_center.x - cur_pos.x, 0.0, lair_center.z - cur_pos.z)
		var dist_camp: float = to_camp.length()
		if dist_camp > 6.5:
			if str(c.get("monster_ecology_state", "")) != "monster_commander_flee":
				_monster_ecology_stats["commander_fall_routs"] = int(_monster_ecology_stats["commander_fall_routs"]) + 1
			var camp_dir: Vector3 = to_camp / maxf(dist_camp, 0.001)
			var flee_v: Vector3 = _compute_hysteresis_flee_velocity(c, cur_pos, player_pos, lair_center, roam_r, speed * 1.25, step_dt)
			var blended: Vector3 = (flee_v.normalized() * 0.45 + camp_dir * 0.55).normalized() * speed * 1.22
			return _pack_lair_step(c, c_node, "monster_commander_flee", "run", blended, "flee", 0.94, false, lair_center, true)
		return _pack_lair_step(c, c_node, "monster_camp_rally", "monster_alarm_horn", Vector3.ZERO, "pack_call", 0.92, true, player_pos, false)

	# -------------------------------------------------------------------------
	# 3. Active Horn / Howl Alarm Callout & Lair-Wide Rally Propagation
	# -------------------------------------------------------------------------
	if pack_call_active > 0.0:
		var alarm_cue: String = str(lmeta.get("alarm_cue", "monster_alarm_horn"))
		return _pack_lair_step(c, c_node, "monster_alarm_rally", alarm_cue, Vector3.ZERO, "pack_call", 0.98, true, player_pos, false)

	if dist_player <= alert_r and lair_role == "sentry" and not alarm_active and pack_call_cd <= 0.0 and faction_id != "lizardfolk" and faction_id != "giant_spiders_insects":
		c["pack_call_timer"] = 1.15
		c["pack_call_cooldown"] = 10.0
		_propagate_lair_alarm(lair_id, cid, player_pos)
		fresh_pack_alerts[lair_id] = cur_pos
		var alarm_cue_s: String = str(lmeta.get("alarm_cue", "monster_alarm_horn"))
		return _pack_lair_step(c, c_node, "monster_alarm_rally", alarm_cue_s, Vector3.ZERO, "pack_call", 0.98, true, player_pos, false)

	# -------------------------------------------------------------------------
	# 4. Lizardfolk: Wetland/Reed Stillness Ambush -> Explosive Ambush Burst
	# -------------------------------------------------------------------------
	if faction_id == "lizardfolk":
		var ambush_trigger_r: float = 10.5
		if dist_player <= ambush_trigger_r or alarm_active:
			if str(c.get("monster_ecology_state", "")) == "monster_wetland_ambush":
				_monster_ecology_stats["lizardfolk_ambush_bursts"] = int(_monster_ecology_stats["lizardfolk_ambush_bursts"]) + 1
			if not alarm_active:
				_propagate_lair_alarm(lair_id, cid, player_pos)
			var burst_vel: Vector3 = dir_to_player * speed * 1.42 if dist_player > atk_r else Vector3.ZERO
			return _pack_lair_step(c, c_node, "lizardfolk_ambush_burst", "lizard_swim_ambush" if dist_player <= atk_r * 2.2 else "run", burst_vel, "alert", 0.96, true, player_pos, false)
		elif lair_role == "sentry":
			var water_pt: Vector3 = lmeta.get("water_edge_pos", home_pos) as Vector3
			var to_w := Vector3(water_pt.x - cur_pos.x, 0.0, water_pt.z - cur_pos.z)
			if to_w.length() > 3.5:
				return _pack_lair_step(c, c_node, "monster_raid_patrol", "monster_raid_march", to_w.normalized() * speed * 0.62, "patrol", 0.48, false, water_pt, false)
			return _pack_lair_step(c, c_node, "monster_wetland_ambush", "monster_ambush_crouch", Vector3.ZERO, "alert", 0.56, false, water_pt + Vector3(0.0, 0.0, 4.0), false)

	# -------------------------------------------------------------------------
	# 5. Giant Spiders / Insects: Web-Tether Ambush + Venom Lunge
	# -------------------------------------------------------------------------
	if faction_id == "giant_spiders_insects":
		var is_spider_unit: bool = str(c.get("family_id", "")) == "spider"
		if is_spider_unit and not bool(c.get("has_web_anchor", false)):
			var web_pt: Vector3 = lmeta.get("web_hollow_pos", home_pos) as Vector3
			_spawn_spider_web_anchor(cid, cur_pos if cur_pos.distance_to(web_pt) < 6.0 else web_pt)
			c["has_web_anchor"] = true
		var web_trigger_r: float = 9.5
		if dist_player <= web_trigger_r or alarm_active:
			if str(c.get("monster_ecology_state", "")) != "monster_venom_lunge":
				_monster_ecology_stats["spider_venom_lunges"] = int(_monster_ecology_stats["spider_venom_lunges"]) + 1
			if is_spider_unit and dist_player > atk_r and dist_player <= web_trigger_r:
				if _sim_clock - float(c.get("last_web_snare_clock", -99.0)) >= 3.5:
					_trigger_spider_web_snare(c, cur_pos, player_pos, {})
				_emit_guild_vfx_event(cid, "spider_web_ambush", "silk_shoot", cur_pos, dir_to_player, player_pos, 1.0)
				return _pack_lair_step(c, c_node, "monster_venom_lunge", "silk_shoot", dir_to_player * speed * 0.72, "alert", 0.96, true, player_pos, false)
			_emit_guild_vfx_event(cid, "spider_web_ambush", "venom_sting", cur_pos, dir_to_player, player_pos, 1.0)
			return _pack_lair_step(c, c_node, "monster_venom_lunge", "venom_sting" if dist_player <= atk_r + 1.2 else "run", dir_to_player * speed * 1.15 if dist_player > atk_r else Vector3.ZERO, "alert", 0.96, true, player_pos, false)
		elif lair_role == "sentry":
			return _pack_lair_step(c, c_node, "monster_web_ambush", "monster_ambush_crouch", Vector3.ZERO, "alert", 0.58, is_nocturnal_window, lair_center, false)

	# -------------------------------------------------------------------------
	# 6. Orcs / Trolls / Ogres: Territorial War-Drumming / Chest-Beat Challenge -> Heavy Charge
	# -------------------------------------------------------------------------
	if faction_id in ["orcs", "trolls_ogres"] and (dist_player <= aggro_r or alarm_active):
		var wd_rem: float = maxf(0.0, float(c.get("war_drum_timer_s", 0.0)) - step_dt)
		c["war_drum_timer_s"] = wd_rem
		if not bool(c.get("war_drum_challenged", false)):
			c["war_drum_challenged"] = true
			c["war_drum_timer_s"] = 0.85
			_monster_ecology_stats["war_drum_challenges"] = int(_monster_ecology_stats["war_drum_challenges"]) + 1
			if not alarm_active:
				_propagate_lair_alarm(lair_id, cid, player_pos)
			var drum_prim: String = "celebrate_beat" if (faction_id == "orcs" and str(c.get("camp_role", "")) == "drummer") else "chest_beat_roar"
			return _pack_lair_step(c, c_node, "monster_war_drum_challenge", drum_prim, Vector3.ZERO, "pack_call", 0.96, true, player_pos, false)
		if wd_rem > 0.0:
			var drum_prim2: String = "celebrate_beat" if (faction_id == "orcs" and str(c.get("camp_role", "")) == "drummer") else "chest_beat_roar"
			return _pack_lair_step(c, c_node, "monster_war_drum_challenge", drum_prim2, Vector3.ZERO, "pack_call", 0.96, true, player_pos, false)
		if faction_id == "trolls_ogres" and str(c.get("family_id", "")) == "troll" and hp_ratio < 0.50 and (_sim_clock - float(c.get("last_fire_hit_clock", -999.0))) > 6.0:
			c["hp"] = minf(float(c.get("max_hp", 150.0)), float(c.get("hp", 75.0)) + 6.0 * step_dt)
			return _pack_lair_step(c, c_node, "troll_regen_crouch", "troll_regen_crouch", Vector3.ZERO, "rest", 0.88, true, player_pos, false)
		return _pack_lair_step(c, c_node, "monster_heavy_charge", "attack" if dist_player <= atk_r else "charge", dir_to_player * speed * 1.32 if dist_player > atk_r else Vector3.ZERO, "alert", 0.96, true, player_pos, false)

	# -------------------------------------------------------------------------
	# 7. Gnolls / Predators: Monster-vs-Wildlife Territorial Hunting (Food Chain!)
	# -------------------------------------------------------------------------
	if faction_id == "gnolls" and dist_player > aggro_r and not alarm_active:
		var feed_rem: float = float(c.get("feed_timer_s", 0.0))
		if feed_rem > 0.0:
			var fp: Vector3 = c.get("feed_target_pos", cur_pos) as Vector3
			return _pack_lair_step(c, c_node, "feed_at_kill", "corpse_feast", Vector3.ZERO, "forage", 0.45, false, fp, false)
		var best_prey_i: int = -1
		var best_prey_d2: float = 36.0 * 36.0
		for pi: int in _scratch_prey_indices:
			if pi < 0 or pi >= _creatures.size():
				continue
			var pr: Dictionary = _creatures[pi]
			if not bool(pr.get("alive", true)):
				continue
			var pn: Node3D = pr.get("node", null) as Node3D
			if pn == null or not is_instance_valid(pn):
				continue
			var pp: Vector3 = pr.get("world_pos", pn.position) as Vector3
			var d2: float = Vector2(pp.x - cur_pos.x, pp.z - cur_pos.z).length_squared()
			if d2 < best_prey_d2:
				best_prey_d2 = d2
				best_prey_i = pi
		if best_prey_i >= 0:
			var prey_rec: Dictionary = _creatures[best_prey_i]
			var prey_id: String = str(prey_rec.get("id", ""))
			var prey_p: Vector3 = prey_rec.get("world_pos", (prey_rec["node"] as Node3D).position) as Vector3
			var d_prey: float = sqrt(best_prey_d2)
			var dir_prey := Vector3(prey_p.x - cur_pos.x, 0.0, prey_p.z - cur_pos.z) / maxf(d_prey, 0.001)
			if str(c.get("monster_ecology_state", "")) != "monster_wildlife_hunt":
				_monster_ecology_stats["wildlife_predation_triggers"] = int(_monster_ecology_stats["wildlife_predation_triggers"]) + 1
				_monster_predation_events.append({
					"hunter_id": cid,
					"faction_id": faction_id,
					"prey_id": prey_id,
					"prey_species": str(prey_rec.get("species_id", prey_rec.get("family_id", ""))),
					"distance_m": snappedf(d_prey, 0.01),
					"timestamp": _sim_clock,
				})
				while _monster_predation_events.size() > 64:
					_monster_predation_events.pop_front()
			c["hunt_target_id"] = prey_id
			if d_prey <= 16.0:
				prey_rec["herd_alert_timer"] = maxf(float(prey_rec.get("herd_alert_timer", 0.0)), 2.8)
				prey_rec["_last_threat_pos"] = cur_pos
			if d_prey <= 2.8:
				if atk_cd <= 0.0:
					c["attack_cooldown"] = 1.4
					_apply_predator_hunt_strike(c, prey_rec, prey_p)
				return _pack_lair_step(c, c_node, "monster_wildlife_hunt", "attack", dir_prey * speed * 0.55, "alert", 0.92, true, prey_p, false)
			var hunt_prim: String = "wolf_snarl_stalk" if d_prey > 10.0 else "run"
			var hunt_spd: float = speed * (0.78 if d_prey > 10.0 else 1.28)
			return _pack_lair_step(c, c_node, "monster_wildlife_hunt", hunt_prim, dir_prey * hunt_spd, "alert", 0.88, true, prey_p, false)

	# -------------------------------------------------------------------------
	# 8. Alarmed / Engaged Combat Rally Formation
	# -------------------------------------------------------------------------
	if dist_player <= aggro_r or alarm_active:
		var target_p: Vector3 = player_pos if dist_player <= alert_r * 1.4 else alarm_origin
		var to_tgt := Vector3(target_p.x - cur_pos.x, 0.0, target_p.z - cur_pos.z)
		var d_tgt: float = to_tgt.length()
		var dir_tgt: Vector3 = to_tgt / maxf(d_tgt, 0.001)
		if not alarm_active:
			_propagate_lair_alarm(lair_id, cid, target_p)
		if d_tgt <= atk_r:
			var strike_prim: String = "shamble_lunge" if faction_id == "undead" else "attack"
			if atk_cd <= 0.0:
				c["attack_cooldown"] = float(c.get("attack_interval", 1.8))
			else:
				strike_prim = "prowl"
			return _pack_lair_step(c, c_node, "combat_engage", strike_prim, Vector3.ZERO, "alert", 0.96, true, target_p, false)
		var move_dir: Vector3 = dir_tgt
		if faction_id in ["goblins", "kobolds", "gnolls"]:
			var side_s: float = 1.0 if posmod(int(c.get("seed", 1)), 2) == 0 else -1.0
			var lat := Vector3(-dir_tgt.z * side_s, 0.0, dir_tgt.x * side_s)
			move_dir = (dir_tgt * 0.78 + lat * 0.42).normalized()
		var eng_st: String = "monster_alarm_rally" if alarm_active and dist_player > aggro_r else "pack_swarm_flank"
		return _pack_lair_step(c, c_node, eng_st, "run" if d_tgt > atk_r * 1.8 else "prowl", move_dir * speed * 1.18, "alert", 0.94, true, target_p, false)

	# -------------------------------------------------------------------------
	# 9. Calm Living Lair Garrison Schedules (Sentry / Hearth / Raid Patrol)
	# -------------------------------------------------------------------------
	c["war_drum_challenged"] = false
	if faction_id == "undead":
		var route_u: Array = c.get("patrol_route", lmeta.get("patrol_route", [])) as Array
		var wp_u: Vector3 = _advance_lair_patrol_waypoint(c, cur_pos, route_u, lair_center, roam_r * 1.45)
		var to_u := Vector3(wp_u.x - cur_pos.x, 0.0, wp_u.z - cur_pos.z)
		var dir_u: Vector3 = to_u.normalized() if to_u.length_squared() > 0.04 else Vector3.FORWARD
		return _pack_lair_step(c, c_node, "nocturnal_undead_surge", "monster_raid_march", dir_u * speed * 0.78, "patrol", 0.72, true, wp_u, false)

	if lair_role == "sentry":
		var to_post := Vector3(home_pos.x - cur_pos.x, 0.0, home_pos.z - cur_pos.z)
		if to_post.length() > 1.6:
			return _pack_lair_step(c, c_node, "monster_raid_patrol", "monster_raid_march", to_post.normalized() * speed * 0.58, "patrol", 0.52, false, home_pos, false)
		var outward := Vector3(home_pos.x - lair_center.x, 0.0, home_pos.z - lair_center.z)
		var scan_look: Vector3 = home_pos + (outward.normalized() * 8.0 if outward.length_squared() > 0.1 else Vector3(0.0, 0.0, 8.0))
		return _pack_lair_step(c, c_node, "monster_sentry_scan", "monster_sentry_scan", Vector3.ZERO, "alert", 0.58, false, scan_look, false)

	if lair_role == "hearth":
		var is_offshift_sleep: bool = (sim_hour >= 22.0 or sim_hour < 5.0) and not (faction_id in ["undead", "giant_spiders_insects"])
		if is_offshift_sleep and not bool(c.get("woken_by_alarm", false)):
			return _pack_lair_step(c, c_node, "monster_sleep_offshift", "sleep", Vector3.ZERO, "rest", 0.12, false, hearth_pos, false)
		var to_h := Vector3(hearth_pos.x - cur_pos.x, 0.0, hearth_pos.z - cur_pos.z)
		if to_h.length() > 3.6:
			return _pack_lair_step(c, c_node, "monster_camp_idle", "walk", to_h.normalized() * speed * 0.52, "patrol", 0.28, false, hearth_pos, false)
		var hearth_cycle: int = (int(_sim_clock / 5.5) + int(c.get("seed", 1))) % 3
		if is_raining:
			return _pack_lair_step(c, c_node, "monster_camp_idle", "monster_campfire_gather", Vector3.ZERO, "rest", 0.26, false, hearth_pos, false)
		var h_state: String = "monster_campfire_feast" if hearth_cycle != 2 else "monster_camp_idle"
		var h_prim: String = "monster_campfire_gather" if hearth_cycle != 2 else "campfire_banter"
		return _pack_lair_step(c, c_node, h_state, h_prim, Vector3.ZERO, "forage" if hearth_cycle != 2 else "rest", 0.25, false, hearth_pos, false)

	# Outward Raiding & Foraging Patrol Squad
	var route_p: Array = c.get("patrol_route", lmeta.get("patrol_route", [])) as Array
	var wp_p: Vector3 = _advance_lair_patrol_waypoint(c, cur_pos, route_p, lair_center, roam_r)
	var to_wp := Vector3(wp_p.x - cur_pos.x, 0.0, wp_p.z - cur_pos.z)
	var dir_wp: Vector3 = to_wp.normalized() if to_wp.length_squared() > 0.04 else Vector3.FORWARD
	return _pack_lair_step(c, c_node, "monster_raid_patrol", "monster_raid_march", dir_wp * speed * (0.76 if is_nocturnal_window else 0.64), "patrol", 0.44, false, wp_p, false)


func _advance_lair_patrol_waypoint(
	c: Dictionary,
	cur_pos: Vector3,
	route: Array,
	lair_center: Vector3,
	roam_r: float
) -> Vector3:
	if not route.is_empty():
		var idx: int = posmod(int(c.get("patrol_wp_index", 0)), route.size())
		var wp: Vector3 = _vec3_from_variant(route[idx])
		if Vector2(wp.x - cur_pos.x, wp.z - cur_pos.z).length() <= 1.8:
			idx = (idx + 1) % route.size()
			c["patrol_wp_index"] = idx
			wp = _vec3_from_variant(route[idx])
		return wp
	var ang: float = _sim_clock * 0.25 + float(int(c.get("seed", 1)) % 31) * 0.2
	return lair_center + Vector3(cos(ang) * roam_r * 0.85, 0.0, sin(ang) * roam_r * 0.85)


# ==============================================================================
# Track #8 Wave 2: Living Ecosystem 9-Guild AI, Spider Web Anchors & VFX Hooks
# ==============================================================================

func classify_creature_ecology_guild(c: Dictionary) -> String:
	var explicit: String = str(c.get("ecology_guild", "")).strip_edges().to_lower()
	if explicit in [
		"fish_school_flock",
		"dog_companion_life",
		"cat_playful_stalk",
		"spider_web_ambush",
		"insect_forage_swarm",
		"avian_flock_perch",
		"herd_graze_sentinel",
		"pack_flank_hunt",
		"amphibian_chorus_ambush",
	]:
		return explicit

	var species_key: String = str(c.get("species_id", c.get("family_id", c.get("entry_id", "")))).strip_edges()
	var hay_g: String = _species_haystack(c)
	if hay_g.contains("bear") or hay_g.contains("mossback") or hay_g.contains("owlbear"):
		c["ecology_guild"] = "pack_flank_hunt"
		return "pack_flank_hunt"
	if (hay_g.contains("panther") or hay_g.contains("tiger") or hay_g.contains("cougar")) and str(c.get("disposition", "")).to_lower() == "hostile":
		c["ecology_guild"] = "pack_flank_hunt"
		return "pack_flank_hunt"
	if hay_g.contains("bat") or hay_g.contains("giantbat"):
		c["ecology_guild"] = "avian_flock_perch"
		return "avian_flock_perch"
	var tags: Array[String] = []
	var raw_tags: Variant = c.get("tags", null)
	if raw_tags is Array:
		for t_v: Variant in (raw_tags as Array):
			var ts: String = str(t_v).strip_edges()
			if not ts.is_empty():
				tags.append(ts)
	for extra_key: String in ["family_id", "entry_id", "clade", "disposition", "archetype"]:
		var ev: String = str(c.get(extra_key, "")).strip_edges()
		if not ev.is_empty():
			tags.append(ev)

	var agent: Node = ensure_rust_npc_agent()
	if agent != null and agent.has_method("classify_ecology_guild"):
		var resolved: String = str(agent.call("classify_ecology_guild", species_key, JSON.stringify(tags))).strip_edges().to_lower()
		if not resolved.is_empty():
			c["ecology_guild"] = resolved
			return resolved

	var fallback_guild: String = _classify_guild_gdscript_fallback(species_key, tags)
	c["ecology_guild"] = fallback_guild
	return fallback_guild


static func _classify_guild_gdscript_fallback(species_key: String, tags: Array) -> String:
	var parts: PackedStringArray = PackedStringArray()
	parts.append(species_key.to_lower())
	for t_v: Variant in tags:
		parts.append(str(t_v).to_lower())
	var joined: String = " ".join(parts)
	var toks: Dictionary = {}
	var norm: String = joined.replace("_", " ").replace("-", " ").replace("/", " ").replace(".", " ")
	for tok: String in norm.split(" ", false):
		toks[tok] = true

	for k: String in ["fish_school_flock", "dog_companion_life", "cat_playful_stalk", "spider_web_ambush", "insect_forage_swarm", "avian_flock_perch", "herd_graze_sentinel", "pack_flank_hunt", "amphibian_chorus_ambush"]:
		if joined.contains(k):
			return k
	for k: String in ["fish", "carp", "trout", "salmon", "koi", "tuna", "bass", "pike", "cod", "minnow", "catfish", "goldfish", "sardine", "herring", "mackerel", "eel", "shark"]:
		if toks.has(k) or joined.contains("fish") or joined.contains("salmon") or joined.contains("trout") or joined.contains("carp"):
			return "fish_school_flock"
	for k: String in ["spider", "tarantula", "silversilk", "orbweaver", "widow", "webspinner"]:
		if toks.has(k) or joined.contains(k):
			return "spider_web_ambush"
	for k: String in ["frog", "toad", "amphibian", "bullfrog", "treefrog", "newt", "salamander"]:
		if toks.has(k) or joined.contains(k):
			return "amphibian_chorus_ambush"
	for k: String in ["wasp", "bee", "bees", "hornet", "scorpion", "insect", "pollinator", "mantis", "beetle", "butterfly", "firefly", "dragonfly", "antfolk"]:
		if toks.has(k) or joined.contains(k):
			return "insect_forage_swarm"
	if toks.has("arachnid") or joined.contains("arachnid"):
		return "spider_web_ambush"
	var is_comp: bool = toks.has("companion") or toks.has("pet") or toks.has("tamed") or toks.has("loyal")
	for k: String in ["dog", "puppy", "pup", "shepherd", "retriever", "corgi", "shiba", "terrier", "mastiff", "collie", "beagle", "spaniel", "husky"]:
		if toks.has(k):
			return "dog_companion_life"
	if is_comp and (toks.has("hound") or toks.has("canid")):
		return "dog_companion_life"
	for k: String in ["cat", "kitten", "kitty", "feline", "tabby", "calico", "lynx", "panther", "leopard", "tiger", "ocelot", "caracal", "mouser"]:
		if toks.has(k):
			return "cat_playful_stalk"
	for k: String in ["sparrow", "dove", "doves", "pigeon", "crow", "raven", "hawk", "eagle", "falcon", "crane", "egret", "owl", "swallow", "swallows", "seagull", "bird", "avian", "macaw", "goose"]:
		if toks.has(k) or joined.contains("sparrow") or joined.contains("dove") or joined.contains("crow") or joined.contains("hawk"):
			return "avian_flock_perch"
	for k: String in ["wolf", "wolves", "direwolf", "lion", "hyena", "hound", "hounds", "jackal", "warg", "coyote", "fox"]:
		if toks.has(k) or joined.contains("wolf") or joined.contains("lion") or joined.contains("hyena"):
			return "pack_flank_hunt"
	return "herd_graze_sentinel"


func drain_vfx_events() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for ev: Dictionary in _vfx_event_queue:
		out.append(ev.duplicate(true))
	_vfx_event_queue.clear()
	return out


func get_active_web_anchors() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for rec: Dictionary in _active_web_anchors:
		var node_v: Variant = rec.get("node", null)
		var valid: bool = node_v is Node3D and is_instance_valid(node_v)
		out.append({
			"id": str(rec.get("id", "")),
			"actor_id": str(rec.get("actor_id", "")),
			"position": rec.get("position", Vector3.ZERO),
			"radius_m": float(rec.get("radius_m", 1.35)),
			"timestamp": float(rec.get("timestamp", 0.0)),
			"valid": valid,
		})
	return out


func clear_web_anchors() -> void:
	for rec: Dictionary in _active_web_anchors:
		var node_v: Variant = rec.get("node", null)
		if node_v is Node and is_instance_valid(node_v):
			var n: Node = node_v as Node
			if n.get_parent() != null:
				n.get_parent().remove_child(n)
			n.free()
	_active_web_anchors.clear()
	if _web_anchors_root != null and is_instance_valid(_web_anchors_root):
		if _web_anchors_root.get_parent() == self:
			remove_child(_web_anchors_root)
		_web_anchors_root.free()
	_web_anchors_root = null
	for c: Dictionary in _creatures:
		c["has_web_anchor"] = false


func _emit_guild_vfx_event(
	actor_id: String,
	guild: String,
	vfx_event: String,
	origin: Vector3,
	direction: Vector3,
	target_pos: Vector3,
	intensity: float = 1.0
) -> void:
	var clean_ev: String = vfx_event.strip_edges().to_lower()
	if clean_ev.is_empty():
		return
	var dir_n: Vector3 = direction.normalized() if direction.length_squared() > 1e-6 else Vector3.FORWARD
	var payload: Dictionary = {
		"actor_id": actor_id,
		"guild": guild,
		"vfx_event": clean_ev,
		"origin": origin,
		"direction": dir_n,
		"target_pos": target_pos,
		"intensity": clampf(intensity, 0.1, 2.0),
		"timestamp": _sim_clock,
	}
	_vfx_event_queue.append(payload)
	while _vfx_event_queue.size() > MAX_VFX_EVENT_QUEUE:
		_vfx_event_queue.pop_front()
	ecology_vfx_event.emit(payload.duplicate(true))


func _harvest_animator_vfx_events(
	c: Dictionary,
	anim: CreatureAnimator,
	origin: Vector3,
	facing_yaw: float
) -> void:
	if anim == null or not is_instance_valid(anim):
		return
	var actor_id: String = str(c.get("id", ""))
	var guild: String = str(c.get("ecology_guild", ""))
	if guild.is_empty():
		guild = classify_creature_ecology_guild(c)
	var fwd: Vector3 = Vector3(sin(facing_yaw), 0.0, cos(facing_yaw))

	var anim_events: Array = []
	if anim.has_method("drain_vfx_events"):
		var drained: Variant = anim.call("drain_vfx_events")
		if drained is Array:
			anim_events = drained as Array
	elif anim.has_method("consume_vfx_events"):
		var consumed: Variant = anim.call("consume_vfx_events")
		if consumed is Array:
			anim_events = consumed as Array
	elif anim.has_method("get_active_vfx_event"):
		var single_ev: Variant = anim.call("get_active_vfx_event")
		if single_ev is String and not (single_ev as String).is_empty():
			var prev_ev: String = str(c.get("_last_anim_vfx_ev", ""))
			if single_ev != prev_ev:
				c["_last_anim_vfx_ev"] = single_ev
				anim_events.append(single_ev)
		elif single_ev is Dictionary and not (single_ev as Dictionary).is_empty():
			anim_events.append(single_ev)
		else:
			c["_last_anim_vfx_ev"] = ""

	for ev_v: Variant in anim_events:
		if ev_v is String:
			var ev_name: String = (ev_v as String).strip_edges().to_lower()
			if not ev_name.is_empty():
				_emit_guild_vfx_event(actor_id, guild, ev_name, origin, fwd, origin + fwd * 3.0, 1.0)
		elif ev_v is Dictionary:
			var ed: Dictionary = ev_v as Dictionary
			var ev_name: String = str(ed.get("vfx_event", ed.get("event", ed.get("name", "")))).strip_edges().to_lower()
			if not ev_name.is_empty():
				var ev_origin: Vector3 = _vec3_from_variant(ed.get("origin", origin))
				var ev_dir: Vector3 = _vec3_from_variant(ed.get("direction", fwd))
				var ev_tgt: Vector3 = _vec3_from_variant(ed.get("target_pos", ev_origin + ev_dir * 3.0))
				var ev_int: float = float(ed.get("intensity", 1.0))
				_emit_guild_vfx_event(actor_id, guild, ev_name, ev_origin, ev_dir, ev_tgt, ev_int)


func _spawn_spider_web_anchor(actor_id: String, anchor_pos: Vector3) -> Dictionary:
	for existing: Dictionary in _active_web_anchors:
		if str(existing.get("actor_id", "")) == actor_id:
			var ep: Vector3 = existing.get("position", Vector3.ZERO) as Vector3
			if ep.distance_to(anchor_pos) <= 1.5:
				return existing

	if _web_anchors_root == null or not is_instance_valid(_web_anchors_root):
		_web_anchors_root = Node3D.new()
		_web_anchors_root.name = "SpiderWebAnchors"
		add_child(_web_anchors_root)

	while _active_web_anchors.size() >= MAX_ACTIVE_WEB_ANCHORS:
		var oldest: Dictionary = _active_web_anchors.pop_front() as Dictionary
		var old_n: Variant = oldest.get("node", null)
		if old_n is Node and is_instance_valid(old_n):
			var n: Node = old_n as Node
			if n.get_parent() != null:
				n.get_parent().remove_child(n)
			n.free()

	var radius: float = 1.35
	var spokes: int = 8
	var rings: int = 4
	var verts: PackedVector3Array = PackedVector3Array()

	# Radial silk anchor spokes
	for s: int in range(spokes):
		var a: float = TAU * float(s) / float(spokes)
		var outer := Vector3(cos(a) * radius, 0.14, sin(a) * radius)
		verts.append(Vector3(0.0, 0.08, 0.0))
		verts.append(outer)

	# Concentric spiral capture rings
	for r_idx: int in range(1, rings + 1):
		var r0: float = radius * (float(r_idx) / float(rings))
		var r1: float = radius * (float(r_idx) + 0.18) / float(rings)
		r1 = minf(r1, radius)
		for s: int in range(spokes):
			var a0: float = TAU * float(s) / float(spokes)
			var a1: float = TAU * float(s + 1) / float(spokes)
			var frac0: float = float(s) / float(spokes)
			var frac1: float = float(s + 1) / float(spokes)
			var rad_a: float = lerpf(r0, r1, frac0)
			var rad_b: float = lerpf(r0, r1, frac1)
			var y_h: float = 0.08 + 0.06 * (float(r_idx) / float(rings))
			verts.append(Vector3(cos(a0) * rad_a, y_h, sin(a0) * rad_a))
			verts.append(Vector3(cos(a1) * rad_b, y_h, sin(a1) * rad_b))

	var arr_mesh := ArrayMesh.new()
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = verts
	arr_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_LINES, arrays)

	var mat := StandardMaterial3D.new()
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mat.albedo_color = Color(0.92, 0.94, 0.98, 0.62)
	mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mat.cull_mode = BaseMaterial3D.CULL_DISABLED

	var web_id: String = "spider_web_%s_%d" % [actor_id, _guild_tick_seq]
	var mi := MeshInstance3D.new()
	mi.name = web_id
	mi.mesh = arr_mesh
	mi.material_override = mat
	mi.position = anchor_pos
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.set_meta("actor_id", actor_id)
	mi.set_meta("anchor_pos", anchor_pos)
	mi.set_meta("web_radius_m", radius)
	_web_anchors_root.add_child(mi)

	var rec: Dictionary = {
		"id": web_id,
		"actor_id": actor_id,
		"position": anchor_pos,
		"radius_m": radius,
		"timestamp": _sim_clock,
		"node": mi,
	}
	_active_web_anchors.append(rec)
	spider_web_anchored.emit({
		"id": web_id,
		"actor_id": actor_id,
		"position": anchor_pos,
		"radius_m": radius,
		"timestamp": _sim_clock,
	})
	return rec


static func _vec3_to_arr(v: Vector3) -> Array:
	return [v.x, v.y, v.z]


func _vec3_list_to_arr(raw: Variant) -> Array:
	var out: Array = []
	if raw is Array:
		for item: Variant in (raw as Array):
			out.append(_vec3_to_arr(_vec3_from_variant(item)))
	return out


func step_living_ecosystem_guilds(delta: float, stimuli: Dictionary = {}) -> Dictionary:
	var dt: float = clampf(delta, 0.001, 0.25)
	_guild_tick_seq += 1
	var called_from_step_visuals: bool = bool(stimuli.get("_called_from_step_visuals", false))
	var visual_pass_filter: bool = bool(stimuli.get("_visual_pass_filter", false))
	var filter_ids: Array = stimuli.get("actor_ids", []) as Array if stimuli.get("actor_ids", null) is Array else []
	var stim_player_pos: Vector3 = _vec3_from_variant(stimuli.get("player_pos", Vector3(100.0, 0.0, 100.0)))
	var day_phase01: float = clampf(float(stimuli.get("day_phase01", _last_sim_hour / 24.0)), 0.0, 1.0)
	var sim_hour: float = fposmod(float(stimuli.get("hour", day_phase01 * 24.0)), 24.0)
	var is_raining: bool = bool(stimuli.get("is_raining", false))
	var is_night_deep: bool = sim_hour < 5.5 or sim_hour >= 21.0
	var is_nocturnal_window: bool = sim_hour < 6.0 or sim_hour >= 19.0
	var ambient_light: float = clampf(float(stimuli.get("ambient_light", _resolve_ambient_light({"hour": sim_hour}))), 0.0, 1.0)

	if not called_from_step_visuals and not _creatures.is_empty():
		_rebuild_ecology_spatial_scratch(sim_hour, is_raining)

	_scratch_guild_counts.clear()
	_scratch_guild_eligible.clear()
	for c: Dictionary in _creatures:
		if not bool(c.get("alive", true)):
			continue
		var cid: String = str(c.get("id", ""))
		if cid == "hunt_contract_target":
			continue
		if not filter_ids.is_empty() and not filter_ids.has(cid):
			continue
		if float(c.get("override_ai_ttl_s", 0.0)) > 0.0 or float(c.get("stun_timer", 0.0)) > 0.0:
			continue
		var c_node: Node3D = c.get("node", null) as Node3D
		if c_node == null or not is_instance_valid(c_node):
			continue
		if called_from_step_visuals:
			if visual_pass_filter and not _scratch_guild_driven_ids.has(cid):
				continue
			if not bool(c.get("_ai_stepped_this_frame", true)):
				continue
			if bool(c.get("in_combat", false)) or float(c.get("camp_order_ttl_s", 0.0)) > 0.0:
				continue
			if str(c.get("disposition", "passive")) == "hostile":
				var atk_r: float = float(c.get("attack_range", 2.6))
				var dp_xz: float = Vector2(stim_player_pos.x - c_node.position.x, stim_player_pos.z - c_node.position.z).length()
				if dp_xz <= atk_r:
					continue
		var guild_id: String = classify_creature_ecology_guild(c)
		_scratch_guild_counts[guild_id] = int(_scratch_guild_counts.get(guild_id, 0)) + 1
		_scratch_guild_eligible.append(c)

	if _scratch_guild_eligible.is_empty():
		return {
			"ok": true,
			"tick": int(stimuli.get("tick", _guild_tick_seq)),
			"backend": _rust_npc_agent_backend,
			"directives": [],
			"school_cohesion01": 0.0,
			"active_scatter_count": 0,
			"web_anchors_requested": 0,
		}

	_scratch_guild_role_cursor.clear()
	_scratch_guild_actors_payload.clear()
	_scratch_guild_actor_map.clear()
	for c: Dictionary in _scratch_guild_eligible:
		var cid: String = str(c.get("id", ""))
		var g_id: String = str(c.get("ecology_guild", classify_creature_ecology_guild(c)))
		var role_idx: int = int(c.get("guild_role_index", _scratch_guild_role_cursor.get(g_id, 0)))
		c["guild_role_index"] = role_idx
		_scratch_guild_role_cursor[g_id] = int(_scratch_guild_role_cursor.get(g_id, 0)) + 1
		var c_node: Node3D = c["node"] as Node3D
		var pos_v: Vector3 = c.get("world_pos", c_node.position) as Vector3
		var home_v: Vector3 = c.get("home_pos", c.get("home", pos_v)) as Vector3
		if not c.has("home_pos"):
			c["home_pos"] = home_v
		# Pass terrain ground height for aerial guild actors so Rust flight offsets (+4.2/+5.8m)
		# are computed relative to ground_y instead of double-stacking onto an already-elevated home_pos.y.
		var home_for_guild: Vector3 = home_v
		if resolve_creature_habitat_domain(c) == "air":
			var gy_home_p: float = sample_ground_y(home_v.x, home_v.z, float(c.get("home_ground_y", home_v.y)), true) if has_ground_sampler() else float(c.get("home_ground_y", home_v.y))
			home_for_guild = Vector3(home_v.x, gy_home_p, home_v.z)
		var vel_v: Vector3 = c.get("actual_velocity", c.get("guild_velocity", Vector3.ZERO)) as Vector3
		var max_hp: float = maxf(1.0, float(c.get("max_hp", 60.0)))
		var hp_r: float = clampf(float(c.get("hp", max_hp)) / max_hp, 0.0, 1.0)
		var fam_l: String = _species_haystack(c)
		var is_ven: bool = bool(c.get("is_venomous", fam_l.contains("venom") or fam_l.contains("poison") or fam_l.contains("wasp") or fam_l.contains("scorpion") or fam_l.contains("hornet") or fam_l.contains("spider")))
		_scratch_guild_actors_payload.append({
			"id": cid,
			"guild": g_id,
			"pos": _vec3_to_arr(pos_v),
			"vel": _vec3_to_arr(vel_v),
			"home_pos": _vec3_to_arr(home_for_guild),
			"hp_ratio": hp_r,
			"energy01": clampf(float(c.get("energy01", 0.85)), 0.0, 1.0),
			"has_web_anchor": bool(c.get("has_web_anchor", false)),
			"scatter_timer_s": maxf(0.0, float(c.get("scatter_timer_s", 0.0))),
			"role_index": role_idx,
			"pack_size": maxi(1, int(_scratch_guild_counts.get(g_id, 1))),
			"is_venomous": is_ven,
		})
		_scratch_guild_actor_map[cid] = c

	var tick_val: int = int(stimuli.get("tick", _guild_tick_seq))
	_scratch_guild_stim_payload.clear()
	_scratch_guild_stim_payload["tick"] = tick_val
	_scratch_guild_stim_payload["dt_sec"] = dt
	_scratch_guild_stim_payload["day_phase01"] = day_phase01
	_scratch_guild_stim_payload["is_raining"] = is_raining
	_scratch_guild_stim_payload["player_pos"] = _vec3_to_arr(stim_player_pos)
	_scratch_guild_stim_payload["player_speed"] = maxf(0.0, float(stimuli.get("player_speed", 0.0)))
	_scratch_guild_stim_payload["player_splashing"] = bool(stimuli.get("player_splashing", false))
	_scratch_guild_stim_payload["treasure_nodes"] = _vec3_list_to_arr(stimuli.get("treasure_nodes", []))
	_scratch_guild_stim_payload["moving_chase_targets"] = _vec3_list_to_arr(stimuli.get("moving_chase_targets", []))
	_scratch_guild_stim_payload["flower_or_perch_nodes"] = _vec3_list_to_arr(stimuli.get("flower_or_perch_nodes", []))
	_scratch_guild_stim_payload["threat_level01"] = clampf(float(stimuli.get("threat_level01", 0.0)), 0.0, 1.0)
	if stimuli.has("shelter_nodes") and stimuli["shelter_nodes"] != null:
		_scratch_guild_stim_payload["shelter_nodes"] = stimuli["shelter_nodes"]
	if stimuli.has("force_herd_drink"):
		_scratch_guild_stim_payload["force_herd_drink"] = bool(stimuli["force_herd_drink"])
	if stimuli.has("nearby_fire_pos") and stimuli["nearby_fire_pos"] != null:
		_scratch_guild_stim_payload["nearby_fire_pos"] = _vec3_to_arr(_vec3_from_variant(stimuli["nearby_fire_pos"]))
	if stimuli.has("nearby_water_pos") and stimuli["nearby_water_pos"] != null:
		_scratch_guild_stim_payload["nearby_water_pos"] = _vec3_to_arr(_vec3_from_variant(stimuli["nearby_water_pos"]))
	if stimuli.has("threat_pos") and stimuli["threat_pos"] != null:
		_scratch_guild_stim_payload["threat_pos"] = _vec3_to_arr(_vec3_from_variant(stimuli["threat_pos"]))
	if stimuli.has("insect_prey_pos") and stimuli["insect_prey_pos"] != null:
		_scratch_guild_stim_payload["insect_prey_pos"] = _vec3_to_arr(_vec3_from_variant(stimuli["insect_prey_pos"]))

	var report: Dictionary = {}
	var backend: String = "gdscript_fallback"
	var agent: Node = ensure_rust_npc_agent()
	if agent != null and agent.has_method("step_living_ecosystem_guilds_json"):
		var raw_reply: String = str(agent.call(
			"step_living_ecosystem_guilds_json",
			JSON.stringify(_scratch_guild_actors_payload),
			JSON.stringify(_scratch_guild_stim_payload)
		))
		var parsed: Variant = JSON.parse_string(raw_reply)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			report = parsed as Dictionary
			backend = "SeedNpcAgentNode"

	if report.is_empty():
		report = _step_living_ecosystem_guilds_gdscript_fallback(_scratch_guild_actors_payload, _scratch_guild_stim_payload)

	var directives_raw: Variant = report.get("directives", [])
	var directives: Array = directives_raw as Array if directives_raw is Array else []
	var active_scatter_total: int = int(report.get("active_scatter_count", 0))
	for d_v: Variant in directives:
		if not (d_v is Dictionary):
			continue
		var d: Dictionary = d_v as Dictionary
		var aid: String = str(d.get("actor_id", ""))
		if not _scratch_guild_actor_map.has(aid):
			continue
		var c: Dictionary = _scratch_guild_actor_map[aid] as Dictionary
		var c_node: Node3D = c.get("node", null) as Node3D
		if c_node == null or not is_instance_valid(c_node):
			continue
		var eff_dt: float = float(c.get("_last_step_dt", dt)) if called_from_step_visuals else dt

		# Enrich directive with live open-world predator-prey food-web, herd drift/drink/alert,
		# scatter-regroup, nocturnal activity shift, rain sheltering, and spider/frog/pet interactions!
		_enrich_guild_directive_for_living_world(c, d, _scratch_guild_stim_payload, eff_dt, sim_hour, is_raining, is_night_deep, is_nocturnal_window)

		var guild_id: String = str(d.get("guild", c.get("ecology_guild", "herd_graze_sentinel")))
		var state_id: String = str(d.get("state_id", "idle"))
		var desired_clip: String = str(d.get("animation_clip", "idle"))
		var desired_vel: Vector3 = _vec3_from_variant(d.get("desired_velocity", Vector3.ZERO))
		var move_tgt: Vector3 = _vec3_from_variant(d.get("move_target", c_node.position))
		var look_raw: Variant = d.get("look_target", null)
		var look_tgt: Vector3 = _vec3_from_variant(look_raw) if look_raw != null else move_tgt
		var is_flee_dir: bool = (
			state_id in ["herd_escape", "splash_scatter", "startle_flush", "swarm_scatter", "wounded_retreat", "splash_dive_escape", "avoid_water"]
			or desired_clip in ["stotting_flee", "flee", "flee_panic"]
		)
		if is_flee_dir and float(d.get("next_scatter_timer_s", 0.0)) > 0.0:
			active_scatter_total = maxi(active_scatter_total, 1)

		c["guild_state_id"] = state_id
		c["guild_signal_tag"] = str(d.get("signal_tag", "")) if d.get("signal_tag", null) != null else ""
		c["guild_cohesion01"] = float(d.get("cohesion_metric01", 1.0))
		c["scatter_timer_s"] = maxf(0.0, float(d.get("next_scatter_timer_s", 0.0)))
		c["_cached_guild_vel"] = desired_vel
		c["_cached_guild_look"] = look_tgt
		c["_cached_guild_flee"] = is_flee_dir
		c["_cached_guild_id"] = guild_id
		c_node.set_meta("ecology_guild", guild_id)
		c_node.set_meta("guild_state_id", state_id)

		# Smooth anti-jitter velocity ramp, bounded turn rate, leash arc & speed-coupled animator!
		c["_kinematics_primitive"] = desired_clip
		_apply_smooth_kinematics_step(c, c_node, desired_vel, look_tgt, eff_dt, is_flee_dir, guild_id != "dog_companion_life")
		var next_pos: Vector3 = c.get("world_pos", c_node.position) as Vector3
		var next_yaw: float = float(c.get("facing_yaw", c_node.rotation.y))

		_guild_step_counts[guild_id] = int(_guild_step_counts.get(guild_id, 0)) + 1

		# Clade-dignity gated live CreatureAnimator playback (strictly ONCE per frame, zero phase resets!)
		var cue: Dictionary
		if str(c.get("_cached_cue_clip", "")) == desired_clip and c.get("_cached_cue_dict", null) is Dictionary:
			cue = c["_cached_cue_dict"] as Dictionary
		else:
			cue = resolve_emergent_animator_cue(c, desired_clip)
			c["_cached_cue_clip"] = desired_clip
			c["_cached_cue_dict"] = cue
		var safe_prim: String = str(cue.get("primitive", desired_clip))
		var safe_habit: String = str(cue.get("habit", _classify_habit_from_primitive(safe_prim)))
		c["ecology_habit"] = safe_habit
		c["emergent_state"] = str(cue.get("emergent_state", desired_clip))
		c_node.set_meta("ecology_habit", safe_habit)
		var anim: CreatureAnimator = c.get("animator", null) as CreatureAnimator
		if anim != null and is_instance_valid(anim):
			var prev_prim: String = str(c.get("active_primitive", "idle"))
			var prim_changed: bool = (safe_prim != prev_prim)
			if prim_changed:
				c["active_primitive"] = safe_prim
				anim.transition_to_cue({
					"primitive": safe_prim,
					"channel": str(cue.get("channel", "posture")),
					"intensity": float(cue.get("intensity", 0.76)),
					"loop_mode": str(cue.get("loop_mode", "loop")),
					"variant_seed": int(c.get("seed", 1)),
				}, 0.16)
			anim.set("_base_root_pos", next_pos)
			anim.set("_base_root_rot", Vector3(0.0, next_yaw, 0.0))

			var should_step_anim: bool = true
			var c_anim_dt: float = minf(eff_dt, 0.1)
			if called_from_step_visuals:
				var ai_band_g: int = int(c.get("_last_ai_band", 0))
				var dist_3d_g: float = float(c.get("_last_dist_3d", 0.0))
				if ai_band_g == 2 and not prim_changed and bool(c.get("_anim_stepped_once", false)):
					should_step_anim = false
				elif ai_band_g == 0 and not prim_changed and dist_3d_g > DISTANT_ANIM_THROTTLE_DIST_M and bool(c.get("_anim_stepped_once", false)):
					var g_accum: float = float(c.get("_anim_accum", 0.0)) + eff_dt
					var g_int: float = VERY_FAR_ANIM_STEP_INTERVAL_S if dist_3d_g > VERY_FAR_ANIM_DIST_M else DISTANT_ANIM_STEP_INTERVAL_S
					if g_accum < g_int:
						c["_anim_accum"] = g_accum
						should_step_anim = false
					else:
						c["_anim_accum"] = 0.0
						c_anim_dt = minf(g_accum, 0.1)
				else:
					c["_anim_accum"] = 0.0
			if should_step_anim:
				c["_anim_stepped_once"] = true
				var g_alert: float = 0.88 if is_flee_dir or state_id in ["predator_stalk", "pack_flank_chase", "bear_rear_telegraph", "bear_swipe_strike", "silk_snare", "venom_strike", "alert_bark"] else (0.14 if state_id == "night_bed_down" else 0.32)
				anim.set_creature_context(str(c.get("family_id", "wolf")), ambient_light, g_alert)
				anim.step_animation(c_anim_dt)
				_harvest_animator_vfx_events(c, anim, next_pos, next_yaw)
				if called_from_step_visuals and int(c.get("_last_ai_band", 0)) == 0:
					var eye_st_g: Dictionary = anim.get_eye_state()
					c["last_eye_state"] = eye_st_g
					_sync_eye_materials(c, eye_st_g, ambient_light, bool(c.get("nocturnal_boost_active", false)))

		# Spider Web-Trap Placement
		var web_raw: Variant = d.get("spawn_web_anchor", null)
		if web_raw != null:
			var anchor_v: Vector3 = _vec3_from_variant(web_raw)
			_spawn_spider_web_anchor(aid, anchor_v)
			c["has_web_anchor"] = true

		# Spider Silk-Lunge & Web-Snare Status Trigger
		if guild_id == "spider_web_ambush" and (state_id == "silk_snare" or desired_clip == "silk_shoot"):
			var snare_tgt_v: Variant = c.get("_snare_target_ref", null)
			var snare_tgt: Dictionary = snare_tgt_v as Dictionary if snare_tgt_v is Dictionary else {}
			c.erase("_snare_target_ref")
			_trigger_spider_web_snare(c, next_pos, look_tgt, snare_tgt)

		# VFX Hook Emission
		var vfx_raw: Variant = d.get("vfx_event", null)
		if vfx_raw != null:
			var vfx_name: String = str(vfx_raw).strip_edges().to_lower()
			if not vfx_name.is_empty():
				var dir_v: Vector3 = look_tgt - next_pos
				if dir_v.length_squared() < 1e-4:
					dir_v = Vector3(sin(next_yaw), 0.0, cos(next_yaw))
				_emit_guild_vfx_event(aid, guild_id, vfx_name, next_pos, dir_v, look_tgt, 1.0)

	report["ok"] = true
	report["backend"] = backend
	report["active_scatter_count"] = active_scatter_total
	return report


func _step_cached_guild_kinematics_pass(dt: float, ambient_light: float) -> void:
	# Zero-GC, zero-FFI 60 Hz smooth kinematic + CreatureAnimator interpolation pass
	# between 15 Hz Rust/GDScript guild planner evaluations (keeps RTX 4060 budget well under 2.0 ms).
	for c: Dictionary in _creatures:
		if not bool(c.get("alive", true)):
			continue
		var cid: String = str(c.get("id", ""))
		if not _scratch_guild_driven_ids.has(cid):
			continue
		var c_node: Node3D = c.get("node", null) as Node3D
		if c_node == null or not is_instance_valid(c_node):
			continue
		var eff_dt: float = float(c.get("_last_step_dt", dt))
		var desired_vel: Vector3 = c.get("_cached_guild_vel", Vector3.ZERO) as Vector3
		var look_tgt: Vector3 = c.get("_cached_guild_look", c_node.position) as Vector3
		var is_flee_dir: bool = bool(c.get("_cached_guild_flee", false))
		var guild_id: String = str(c.get("_cached_guild_id", c.get("ecology_guild", "")))
		_apply_smooth_kinematics_step(c, c_node, desired_vel, look_tgt, eff_dt, is_flee_dir, guild_id != "dog_companion_life")
		var next_pos: Vector3 = c.get("world_pos", c_node.position) as Vector3
		var next_yaw: float = float(c.get("facing_yaw", c_node.rotation.y))

		var anim: CreatureAnimator = c.get("animator", null) as CreatureAnimator
		if anim != null and is_instance_valid(anim):
			var ai_band_g: int = int(c.get("_last_ai_band", 0))
			var dist_3d_g: float = float(c.get("_last_dist_3d", 0.0))
			var should_step_anim: bool = true
			var c_anim_dt: float = minf(eff_dt, 0.1)
			if ai_band_g == 2 and bool(c.get("_anim_stepped_once", false)):
				should_step_anim = false
			elif ai_band_g == 0 and dist_3d_g > DISTANT_ANIM_THROTTLE_DIST_M and bool(c.get("_anim_stepped_once", false)):
				var g_accum: float = float(c.get("_anim_accum", 0.0)) + eff_dt
				var g_int: float = VERY_FAR_ANIM_STEP_INTERVAL_S if dist_3d_g > VERY_FAR_ANIM_DIST_M else DISTANT_ANIM_STEP_INTERVAL_S
				if g_accum < g_int:
					c["_anim_accum"] = g_accum
					should_step_anim = false
				else:
					c["_anim_accum"] = 0.0
					c_anim_dt = minf(g_accum, 0.1)
			else:
				c["_anim_accum"] = 0.0
			if should_step_anim:
				c["_anim_stepped_once"] = true
				anim.set("_base_root_pos", next_pos)
				anim.set("_base_root_rot", Vector3(0.0, next_yaw, 0.0))
				anim.step_animation(c_anim_dt)
				if ai_band_g == 0:
					var eye_st_g: Dictionary = anim.get_eye_state()
					c["last_eye_state"] = eye_st_g
					_sync_eye_materials(c, eye_st_g, ambient_light, bool(c.get("nocturnal_boost_active", false)))


func _step_living_ecosystem_guilds_gdscript_fallback(
	actors_payload: Array,
	stim_payload: Dictionary
) -> Dictionary:
	# Minimal deterministic headless fallback when native SeedNpcAgentNode is unloaded.
	var tick_val: int = int(stim_payload.get("tick", _guild_tick_seq))
	var dt: float = maxf(0.001, float(stim_payload.get("dt_sec", 0.05)))
	var player_pos: Vector3 = _vec3_from_variant(stim_payload.get("player_pos", Vector3(100.0, 0.0, 100.0)))
	var player_speed: float = float(stim_payload.get("player_speed", 0.0))
	var player_splashing: bool = bool(stim_payload.get("player_splashing", false))
	var is_raining: bool = bool(stim_payload.get("is_raining", false))
	var day_phase: float = float(stim_payload.get("day_phase01", 0.5))
	var has_threat: bool = stim_payload.has("threat_pos") and stim_payload["threat_pos"] != null
	var threat_pos: Vector3 = _vec3_from_variant(stim_payload["threat_pos"]) if has_threat else Vector3.ZERO
	var has_water: bool = stim_payload.has("nearby_water_pos") and stim_payload["nearby_water_pos"] != null
	var water_pos: Vector3 = _vec3_from_variant(stim_payload["nearby_water_pos"]) if has_water else Vector3.ZERO
	var has_fire: bool = stim_payload.has("nearby_fire_pos") and stim_payload["nearby_fire_pos"] != null
	var fire_pos: Vector3 = _vec3_from_variant(stim_payload["nearby_fire_pos"]) if has_fire else Vector3.ZERO
	var has_bug: bool = stim_payload.has("insect_prey_pos") and stim_payload["insect_prey_pos"] != null
	var bug_pos: Vector3 = _vec3_from_variant(stim_payload["insect_prey_pos"]) if has_bug else Vector3.ZERO
	var treasures: Array = stim_payload.get("treasure_nodes", []) as Array
	var chases: Array = stim_payload.get("moving_chase_targets", []) as Array
	var perches: Array = stim_payload.get("flower_or_perch_nodes", []) as Array

	var directives: Array = []
	var active_scatter: int = 0
	var web_reqs: int = 0
	for a_v: Variant in actors_payload:
		var a: Dictionary = a_v as Dictionary
		var aid: String = str(a.get("id", ""))
		var g: String = str(a.get("guild", "herd_graze_sentinel"))
		var pos: Vector3 = _vec3_from_variant(a.get("pos", Vector3.ZERO))
		var home: Vector3 = _vec3_from_variant(a.get("home_pos", pos))
		var hp_r: float = float(a.get("hp_ratio", 1.0))
		var energy: float = float(a.get("energy01", 0.8))
		var has_web: bool = bool(a.get("has_web_anchor", false))
		var prev_sc: float = float(a.get("scatter_timer_s", 0.0))
		var role_idx: int = int(a.get("role_index", 0))
		var pack_sz: int = maxi(1, int(a.get("pack_size", 1)))
		var is_ven: bool = bool(a.get("is_venomous", false))

		var state_id: String = "idle"
		var clip: String = "idle"
		var move_tgt: Vector3 = home
		var vel: Vector3 = Vector3.ZERO
		var look_tgt: Variant = null
		var vfx_ev: Variant = null
		var web_anchor: Variant = null
		var sig: Variant = null
		var next_sc: float = 0.0

		match g:
			"fish_school_flock":
				var dp: float = Vector2(pos.x - player_pos.x, pos.z - player_pos.z).length()
				if dp < 6.5 and (player_splashing or player_speed > 1.6):
					var away := Vector3(pos.x - player_pos.x, 0.0, pos.z - player_pos.z)
					away = away.normalized() if away.length_squared() > 1e-4 else Vector3.RIGHT
					state_id = "splash_scatter"
					clip = "flock_dart"
					vel = away * 4.4
					move_tgt = pos + away * 6.0
					next_sc = maxf(2.8, prev_sc)
					sig = "splash_scatter"
				elif prev_sc > 0.0:
					next_sc = maxf(0.0, prev_sc - dt)
					state_id = "school_regroup" if next_sc <= 1.2 else "splash_scatter"
					clip = "flock_dart"
					var to_h := (home - pos)
					vel = (to_h.normalized() * 2.6) if to_h.length_squared() > 1e-4 else Vector3.ZERO
					move_tgt = home
				else:
					state_id = "boids_schooling"
					clip = "flock_dart"
					var ang: float = float(tick_val) * 0.04 + float(role_idx) * 0.35
					var orbit_pt: Vector3 = home + Vector3(cos(ang) * 3.0, 0.0, sin(ang) * 3.0)
					var coh := Vector3.ZERO
					var sep := Vector3.ZERO
					var align_v := Vector3.ZERO
					var n_peers: int = 0
					for peer_v: Variant in actors_payload:
						var p_d: Dictionary = peer_v as Dictionary
						if str(p_d.get("guild", "")) != "fish_school_flock" or str(p_d.get("id", "")) == aid:
							continue
						var pp_f: Vector3 = _vec3_from_variant(p_d.get("pos", Vector3.ZERO))
						var pv_f: Vector3 = _vec3_from_variant(p_d.get("vel", Vector3.ZERO))
						var diff_f := pos - pp_f
						var dist_f: float = diff_f.length()
						if dist_f < 8.0:
							coh += pp_f
							align_v += pv_f
							n_peers += 1
							if dist_f > 0.01 and dist_f < 1.35:
								sep += (diff_f / dist_f) * (1.35 - dist_f) * 2.2
					var steer_f: Vector3 = (orbit_pt - pos) * 0.55
					if n_peers > 0:
						steer_f += ((coh / float(n_peers)) - pos) * 0.45 + (align_v / float(n_peers)) * 0.35 + sep
					move_tgt = pos + steer_f
					vel = steer_f.normalized() * 2.0 if steer_f.length_squared() > 1e-4 else Vector3.RIGHT * 1.8
			"dog_companion_life":
				var dp: float = pos.distance_to(player_pos)
				if has_threat and pos.distance_to(threat_pos) <= 12.0:
					state_id = "alert_bark"
					clip = "roar"
					look_tgt = _vec3_to_arr(threat_pos)
					sig = "threat_alert_bark"
				elif not treasures.is_empty():
					var tpos: Vector3 = _vec3_from_variant(treasures[0])
					if pos.distance_to(tpos) <= 14.0:
						state_id = "treasure_point" if pos.distance_to(tpos) <= 1.8 else "treasure_approach"
						clip = "sniff_treasure"
						move_tgt = tpos
						look_tgt = _vec3_to_arr(tpos)
						sig = "treasure_found" if pos.distance_to(tpos) <= 1.8 else "treasure_scent"
						if pos.distance_to(tpos) > 1.8:
							vel = (tpos - pos).normalized() * 3.2
				elif dp > 4.5 or (player_speed > 0.6 and dp > 2.2):
					state_id = "follow_owner"
					clip = "trot"
					move_tgt = player_pos
					vel = (player_pos - pos).normalized() * maxf(2.6, player_speed * 1.15)
				elif has_fire and pos.distance_to(fire_pos) <= 8.0 and (energy < 0.45 or is_raining):
					state_id = "hearth_rest"
					clip = "sleep_rest" if energy < 0.30 else "groom_stretch"
					look_tgt = _vec3_to_arr(fire_pos)
				else:
					state_id = "happy_circle"
					clip = "circle_play"
					var ang: float = atan2(pos.z - player_pos.z, pos.x - player_pos.x) + 0.35
					move_tgt = player_pos + Vector3(cos(ang) * 2.4, 0.0, sin(ang) * 2.4)
					vel = (move_tgt - pos).normalized() * 3.0 if move_tgt.distance_to(pos) > 0.1 else Vector3.RIGHT * 3.0
			"cat_playful_stalk":
				if has_water and pos.distance_to(water_pos) < 2.2:
					var away := (pos - water_pos)
					away.y = 0.0
					away = away.normalized() if away.length_squared() > 1e-4 else Vector3.RIGHT
					state_id = "avoid_water"
					clip = "flee"
					vel = away * 3.0
					move_tgt = pos + away * 3.0
				elif not chases.is_empty():
					var ct: Vector3 = _vec3_from_variant(chases[0])
					var dc: float = pos.distance_to(ct)
					if dc <= 10.0:
						state_id = "playful_pounce" if dc <= 2.4 else "playful_stalk"
						clip = "attack_pounce" if dc <= 2.4 else "stalk_chase"
						move_tgt = ct
						look_tgt = _vec3_to_arr(ct)
						vel = (ct - pos).normalized() * (4.2 if dc <= 2.4 else 1.45)
				else:
					state_id = "groom_stretch"
					clip = "groom_stretch" if ((tick_val / 40) + role_idx) % 2 == 0 else "sunbathe"
			"spider_web_ambush":
				if not has_web:
					var anchor: Vector3 = home + Vector3(0.8, 0.0, 0.8)
					var best_pd2: float = 25.0 * 25.0
					for p_raw: Variant in perches:
						var pp_s: Vector3 = _vec3_from_variant(p_raw)
						var pd2: float = pp_s.distance_squared_to(home)
						if pd2 < best_pd2:
							best_pd2 = pd2
							anchor = pp_s
					if pos.distance_to(anchor) <= 1.0:
						state_id = "weave_web"
						clip = "web_weave"
						vfx_ev = "web_weave"
						web_anchor = _vec3_to_arr(anchor)
						sig = "web_anchored"
					else:
						state_id = "move_to_web_site"
						clip = "prowl"
						move_tgt = anchor
						vel = (anchor - pos).normalized() * 2.2
				else:
					var tgt: Vector3 = threat_pos if (has_threat and pos.distance_to(threat_pos) <= 7.5) else player_pos
					var dtgt: float = pos.distance_to(tgt)
					if dtgt <= 7.5:
						if dtgt > 2.6:
							state_id = "silk_snare"
							clip = "silk_shoot"
							vfx_ev = "silk_shoot"
						else:
							state_id = "venom_strike"
							clip = "venom_spit" if (is_ven and dtgt > 1.5) else "venom_sting"
							vfx_ev = clip
						move_tgt = tgt
						look_tgt = _vec3_to_arr(tgt)
						vel = (tgt - pos).normalized() * 2.0
					else:
						state_id = "web_ambush_wait"
						clip = "idle"
			"insect_forage_swarm":
				var intr: Vector3 = threat_pos if (has_threat and home.distance_to(threat_pos) <= 6.5) else player_pos
				if home.distance_to(intr) <= 6.5:
					var sk: String = "venom_sting" if pos.distance_to(intr) <= 2.4 else ("poison_spray" if (is_ven and role_idx % 2 == 1) else "venom_spit")
					state_id = "nest_venom_defense"
					clip = sk
					vfx_ev = sk
					move_tgt = intr
					look_tgt = _vec3_to_arr(intr)
					vel = (intr - pos).normalized() * 3.8
				elif not perches.is_empty():
					var fl: Vector3 = _vec3_from_variant(perches[((tick_val / 30) + role_idx) % perches.size()])
					state_id = "flower_forage" if pos.distance_to(fl) <= 0.9 else "flower_hop"
					clip = "forage" if pos.distance_to(fl) <= 0.9 else "flock_dart"
					move_tgt = fl
					if pos.distance_to(fl) > 0.9:
						vel = (fl - pos).normalized() * 2.6
				else:
					state_id = "forage_hover"
					clip = "forage"
			"avian_flock_perch":
				if (pos.distance_to(player_pos) <= 5.5 and player_speed >= 2.2) or prev_sc > 0.0:
					var away := (pos - player_pos)
					away.y = 0.0
					away = away.normalized() if away.length_squared() > 1e-4 else Vector3.RIGHT
					state_id = "startle_flush"
					clip = "flee"
					var esc_y: float = home.y + 5.8
					var esc_vy: float = clampf(esc_y - pos.y, -1.5, 2.6)
					vel = Vector3(away.x * 4.8, esc_vy, away.z * 4.8)
					next_sc = maxf(3.0, prev_sc) if pos.distance_to(player_pos) <= 5.5 else maxf(0.0, prev_sc - dt)
				elif not perches.is_empty() and ((tick_val / 60) % 2 == 0):
					var p_node: Vector3 = _vec3_from_variant(perches[role_idx % perches.size()])
					state_id = "perch_peck" if pos.distance_to(p_node) <= 1.1 else "swoop_to_perch"
					clip = "perch_peck" if pos.distance_to(p_node) <= 1.1 else "fly_flap"
					move_tgt = p_node
					if pos.distance_to(p_node) > 1.1:
						vel = (p_node - pos).normalized() * 3.6
				else:
					state_id = "sky_flock_wheel"
					clip = "flock_dart"
					var ang: float = float(tick_val) * 0.06 + float(role_idx) * 0.4
					move_tgt = home + Vector3(cos(ang) * 8.0, 4.2, sin(ang) * 8.0)
					vel = (move_tgt - pos).normalized() * 4.0 if move_tgt.distance_to(pos) > 0.2 else Vector3.RIGHT * 4.0
			"herd_graze_sentinel":
				if (has_threat and pos.distance_to(threat_pos) <= 14.0) or prev_sc > 0.0:
					var src: Vector3 = threat_pos if has_threat else player_pos
					var away := (pos - src)
					away.y = 0.0
					away = away.normalized() if away.length_squared() > 1e-4 else Vector3.RIGHT
					state_id = "herd_escape"
					clip = "stotting_flee"
					vel = away * 4.4
					next_sc = maxf(3.2, prev_sc) if has_threat else maxf(0.0, prev_sc - dt)
				elif (role_idx % pack_sz) == ((tick_val / 50) % pack_sz):
					state_id = "sentinel_watch"
					clip = "ear_flick_alert"
				else:
					state_id = "herd_graze"
					clip = "graze"
			"pack_flank_hunt":
				var prey: Vector3 = threat_pos if has_threat else player_pos
				var dist_prey: float = pos.distance_to(prey)
				if hp_r < 0.30:
					state_id = "wounded_retreat"
					clip = "flee"
					vel = (home - prey).normalized() * 4.2 if home.distance_to(prey) > 0.1 else Vector3.BACK * 4.2
				elif dist_prey > 22.0 and not has_threat:
					state_id = "pack_patrol"
					clip = "prowl"
					var pat_ang: float = float(tick_val) * 0.03 + float(role_idx) * 0.8
					var pat_pt: Vector3 = home + Vector3(cos(pat_ang) * 5.0, 0.0, sin(pat_ang) * 5.0)
					move_tgt = pat_pt
					look_tgt = _vec3_to_arr(pat_pt)
					if pos.distance_to(pat_pt) > 0.6:
						vel = (pat_pt - pos).normalized() * 1.8
				elif role_idx == 0 and dist_prey <= 18.0 and dist_prey > 7.0 and (tick_val % 40) < 6:
					state_id = "alpha_rally_howl"
					clip = "pack_howl"
					look_tgt = _vec3_to_arr(prey)
				else:
					var theta: float = TAU * float(role_idx) / float(pack_sz)
					var slot: Vector3 = prey + Vector3(cos(theta) * 4.0, 0.0, sin(theta) * 4.0)
					state_id = "flank_encircle"
					clip = "run" if pos.distance_to(slot) > 1.2 else "prowl"
					move_tgt = slot
					look_tgt = _vec3_to_arr(prey)
					if pos.distance_to(slot) > 0.5:
						vel = (slot - pos).normalized() * 3.8
			"amphibian_chorus_ambush":
				if (has_threat and pos.distance_to(threat_pos) <= 4.0) or pos.distance_to(player_pos) <= 3.2:
					var esc: Vector3 = water_pos if has_water else (pos + Vector3(3.0, 0.0, 0.0))
					state_id = "splash_dive_escape"
					clip = "flee"
					move_tgt = esc
					vel = (esc - pos).normalized() * 3.8 if esc.distance_to(pos) > 0.1 else Vector3.RIGHT * 3.8
					next_sc = 2.0
				elif has_bug and pos.distance_to(bug_pos) <= 3.5:
					if pos.distance_to(bug_pos) <= 2.2:
						state_id = "amphibian_strike"
						clip = ("spore_burst" if role_idx % 2 == 1 else "venom_spit") if is_ven else "tongue_lash"
						if is_ven:
							vfx_ev = clip
						look_tgt = _vec3_to_arr(bug_pos)
					else:
						state_id = "motionless_stalk"
						clip = "idle"
						look_tgt = _vec3_to_arr(bug_pos)
				elif day_phase >= 0.72 or day_phase < 0.25 or is_raining:
					state_id = "shoreline_chorus"
					clip = "throat_sac_croak"
					sig = "chorus_phase_%d" % ((tick_val + role_idx * 3) % 4)
				else:
					state_id = "shoreline_rest"
					clip = "idle"

		if next_sc > 0.0 or state_id.contains("scatter") or state_id.contains("flush") or state_id.contains("escape"):
			active_scatter += 1
		if web_anchor != null:
			web_reqs += 1
		directives.append({
			"actor_id": aid,
			"guild": g,
			"state_id": state_id,
			"animation_clip": clip,
			"move_target": _vec3_to_arr(move_tgt),
			"desired_velocity": _vec3_to_arr(vel),
			"look_target": look_tgt,
			"vfx_event": vfx_ev,
			"spawn_web_anchor": web_anchor,
			"signal_tag": sig,
			"next_scatter_timer_s": next_sc,
			"cohesion_metric01": 0.85,
		})

	return {
		"ok": true,
		"tick": tick_val,
		"directives": directives,
		"school_cohesion01": 0.85,
		"active_scatter_count": active_scatter,
		"web_anchors_requested": web_reqs,
	}


func _sync_eye_materials(
	actor: Dictionary,
	eye_state: Dictionary,
	ambient_light: float,
	force_hostile: bool
) -> void:
	var mats_raw: Variant = actor.get("eye_materials", [])
	if not (mats_raw is Array):
		return
	var blink: float = float(eye_state.get("blink_closed", 0.0))
	var dilation: float = float(eye_state.get("pupil_dilation", 0.5))
	var tint: Color = eye_state.get("iris_tint", Color(0.86, 0.88, 0.84, 1.0)) as Color
	var glow: float = float(eye_state.get("night_glow", 0.0))
	var catchlight: float = float(eye_state.get("catchlight_gain", 0.92))

	var darkness: float = 1.0 - clampf(ambient_light, 0.0, 1.0)
	if bool(actor.get("nocturnal", false)) and darkness > 0.45:
		glow = maxf(glow, 0.65 * darkness * (1.0 - blink))
		tint = Color(0.95, 0.78, 0.26, 1.0)
	if force_hostile:
		glow = maxf(glow, 0.38 * (1.0 - blink))
		tint = Color(0.98, 0.24, 0.16, 1.0)

	var shutter_step: int = int(round(clampf(blink, 0.0, 1.0) * 4.0))
	for m_raw: Variant in (mats_raw as Array):
		if m_raw is ShaderMaterial and is_instance_valid(m_raw):
			var sm: ShaderMaterial = m_raw as ShaderMaterial
			sm.set_shader_parameter("eye_blink_closed", blink)
			sm.set_shader_parameter("eye_shutter_step", shutter_step)
			sm.set_shader_parameter("eye_pupil_dilation", dilation)
			sm.set_shader_parameter("eye_tint_color", tint)
			sm.set_shader_parameter("eye_night_glow", glow)
			sm.set_shader_parameter("eye_catchlight_gain", catchlight)


func _update_creature_hp_label(c: Dictionary) -> void:
	var lbl: Label3D = c.get("hp_label", null) as Label3D
	if lbl == null or not is_instance_valid(lbl):
		if bool(c.get("evolved", false)) or str(c.get("disposition", "passive")) == "hostile":
			var c_node: Node3D = c.get("node", null) as Node3D
			if c_node != null and is_instance_valid(c_node):
				lbl = Label3D.new()
				lbl.name = "HostileHpBar"
				lbl.billboard = BaseMaterial3D.BILLBOARD_ENABLED
				lbl.font_size = 24
				lbl.pixel_size = 0.008
				lbl.position = Vector3(0.0, 1.8, 0.0)
				lbl.modulate = Color(1.0, 0.88, 0.80, 1.0)
				c_node.add_child(lbl)
				c["hp_label"] = lbl
		else:
			return
	if lbl == null or not is_instance_valid(lbl):
		return
	var name_zh: String = str(c.get("name_zh", ""))
	var rank_zh: String = str(c.get("rank_zh", "普通"))
	var role_zh: String = str(c.get("combat_role_zh", "战士"))
	var cmd_tag: String = " [统领]" if bool(c.get("is_commander", false)) else ""
	if not bool(c.get("alive", true)):
		lbl.text = "[%s/%s]%s %s [可拾取战利品]" % [rank_zh, role_zh, cmd_tag, name_zh]
		lbl.modulate = Color(0.95, 0.86, 0.42, 1.0)
		return
	var tags: PackedStringArray = PackedStringArray()
	var status: String = str(c.get("element_status", ""))
	if not status.is_empty():
		tags.append(status.to_upper())
	if float(c.get("blind_timer", 0.0)) > 0.0:
		tags.append("BLIND")
	if bool(c.get("yielded", false)) and not bool(c.get("evolved", false)):
		tags.append("YIELDED")
	if bool(c.get("evolved", false)):
		tags.append("NAMED")
		lbl.modulate = Color(1.0, 0.90, 0.52, 1.0)
	var tag: String = " [%s]" % "/".join(tags) if not tags.is_empty() else ""
	lbl.text = "[%s/%s]%s %s %.0f/%.0f%s" % [rank_zh, role_zh, cmd_tag, name_zh, float(c.get("hp", 0.0)), float(c.get("max_hp", 1.0)), tag]


func _resolve_npc_specs(world_layout: Dictionary) -> Array:
	var layout_npcs: Variant = world_layout.get("npc_stations", null)
	if layout_npcs is Array and not (layout_npcs as Array).is_empty():
		return layout_npcs as Array

	var spawns: Dictionary = world_layout.get("district_spawns", {}) as Dictionary
	var mill_p: Vector3 = _vec3_from_variant(spawns.get("hydro_mill", Vector3(-324.0, 34.0, -468.0)))
	var harbor_p: Vector3 = _vec3_from_variant(spawns.get("harbor_quay", Vector3(-198.0, 2.0, -186.0)))
	var market_p: Vector3 = _vec3_from_variant(spawns.get("market_plaza", Vector3(68.0, 12.0, -440.0)))
	var guild_p: Vector3 = _vec3_from_variant(spawns.get("guild_terrace", Vector3(-16.0, 42.0, -640.0)))
	var citadel_p: Vector3 = _vec3_from_variant(spawns.get("citadel_crown", Vector3(344.0, 136.0, -1066.0)))

	return [
		{"id": "npc_blacksmith_bren", "is_named_npc": true, "culture_id": "copperanvil", "role": "blacksmith", "name_zh": "铜砧铁匠布伦", "name_en": "Bren the Smith", "entry_id": "c2_rc_race_copperanvil_shield_dwarf", "wearable_id": "c3_ca_garment_runesmith_leather_apron_coat", "wearable_slot": "torso", "district": "hydro_mill", "pos": mill_p + Vector3(40.0, 0.0, -25.5), "rot_y_deg": 145.0},
		{"id": "npc_mill_overseer_tomas", "is_named_npc": true, "culture_id": "freeport", "role": "mill_overseer", "name_zh": "磨坊总监托马斯", "name_en": "Overseer Tomas", "entry_id": "c2_rc_race_clockwork_rock_gnome", "wearable_id": "c2_ward_upper_copperanvil_riveted_forgecoat", "wearable_slot": "torso", "district": "hydro_mill", "pos": mill_p + Vector3(12.0, 0.0, -11.0), "rot_y_deg": -35.0},
		{"id": "npc_harbor_merchant_selene", "is_named_npc": true, "culture_id": "freeport", "role": "harbor_merchant", "name_zh": "灰港海商塞琳", "name_en": "Merchant Selene", "entry_id": "c2_rc_race_rivervale_lightfoot_halfling", "wearable_id": "c3_gh_garment_corsair_admiral_sea_coat", "wearable_slot": "torso", "district": "harbor_quay", "pos": harbor_p + Vector3(4.0, 0.0, 8.0), "rot_y_deg": 180.0},
		{"id": "npc_guild_master_aldric", "is_named_npc": true, "culture_id": "morningstar", "role": "guild_master", "name_zh": "行会大掌柜奥德里克", "name_en": "Guild Master Aldric", "entry_id": "c2_rc_race_morningstar_human", "wearable_id": "c3_ms_garment_suncrest_chancellor_surcoat", "wearable_slot": "torso", "district": "guild_terrace", "pos": guild_p + Vector3(6.0, 0.0, 6.0), "rot_y_deg": -115.0},
		{"id": "npc_guard_harbor_01", "is_named_npc": true, "culture_id": "freeport", "role": "town_guard", "name_zh": "港门卫队长卡斯", "name_en": "Guard Captain Cass", "entry_id": "c2_rc_race_ironthorn_half_orc", "wearable_id": "c2_ward_cloak_morningstar_heraldic_halfcape", "wearable_slot": "cape", "district": "harbor_quay", "pos": harbor_p + Vector3(-2.0, 0.0, -8.0), "rot_y_deg": 60.0},
		{"id": "npc_guard_market_02", "is_named_npc": true, "culture_id": "freeport", "role": "town_guard", "name_zh": "市集巡城卫兵琳", "name_en": "Market Watch Lin", "entry_id": "c2_rc_race_dawn_aasimar", "wearable_id": "c2_ward_cloak_morningstar_heraldic_halfcape", "wearable_slot": "cape", "district": "market_plaza", "pos": market_p + Vector3(4.0, 0.0, 6.0), "rot_y_deg": -25.0},
		{"id": "npc_guard_citadel_03", "is_named_npc": true, "culture_id": "freeport", "role": "town_guard", "name_zh": "上城禁卫雷恩", "name_en": "Citadel Sentinel Raine", "entry_id": "c2_rc_race_morningstar_human", "wearable_id": "c2_ward_cloak_morningstar_heraldic_halfcape", "wearable_slot": "cape", "district": "citadel_crown", "pos": citadel_p + Vector3(-10.0, 0.0, 2.0), "rot_y_deg": 165.0},
	]


func _build_ecology_roster(world_layout: Dictionary) -> Array:
	var anchors: Dictionary = world_layout.get("wilds_anchors", {}) as Dictionary
	var p_birds_market: Vector3 = _anchor_pos(anchors, "town_birds_market", Vector3(74.0, 12.0, -424.0))
	var p_birds_mill: Vector3 = _anchor_pos(anchors, "town_birds_mill", Vector3(-304.0, 34.0, -488.0))
	var p_birds_harbor: Vector3 = _anchor_pos(anchors, "town_birds_harbor", Vector3(-190.0, 2.0, -166.0))
	var p_meadow: Vector3 = _anchor_pos(anchors, "meadow_pasture", Vector3(-716.0, 34.0, -548.0))
	var p_goblin: Vector3 = _anchor_pos(anchors, "goblin_camp", Vector3(-808.0, 34.0, -648.0))
	var p_wolf: Vector3 = _anchor_pos(anchors, "wolf_pack_ridge", Vector3(-828.0, 34.0, -708.0))
	var p_bear: Vector3 = _anchor_pos(anchors, "frontier_ruins_bear", Vector3(-848.0, 36.0, -792.0))
	var p_golem: Vector3 = _anchor_pos(anchors, "frontier_ruins_golem", Vector3(-876.0, 36.0, -836.0))
	var p_drake: Vector3 = _anchor_pos(anchors, "frontier_ruins_drake", Vector3(-906.0, 36.0, -864.0))

	return [
		# Town avian ecology (crows, street doves, eave swallows — perched/foraging on ground & eaves)
		{"id": "eco_crow_mill_01", "entry_id": "cfam_crow_base", "name_zh": "磨坊屋檐乌鸦", "zone": "town_avian", "family_id": "sparrow", "habitat_domain": "land", "archetype": "avian_winged", "disposition": "passive", "nocturnal": false, "rank_id": "normal", "rank_zh": "普通", "combat_role_id": "sentry", "combat_role_zh": "哨兵", "pack_group": "town_flock", "initial_habit": "rest", "pos": p_birds_mill + Vector3(2.0, 0.0, -2.0), "roam_radius": 7.0, "move_speed": 1.6, "fallback_size": Vector3(0.32, 0.34, 0.42), "eco_primitives": ["idle", "preen", "peck", "hop"], "initial_primitive": "preen"},
		{"id": "eco_doves_market_01", "entry_id": "c10_amb_plaza_white_doves", "name_zh": "广场白鸽", "zone": "town_avian", "family_id": "sparrow", "habitat_domain": "land", "archetype": "avian_winged", "disposition": "passive", "nocturnal": false, "rank_id": "normal", "rank_zh": "普通", "combat_role_id": "sentry", "combat_role_zh": "哨兵", "pack_group": "town_flock", "initial_habit": "forage", "pos": p_birds_market, "roam_radius": 9.0, "move_speed": 1.5, "fallback_size": Vector3(0.30, 0.28, 0.36), "eco_primitives": ["peck", "hop", "preen", "idle"], "initial_primitive": "peck"},
		{"id": "eco_swallows_harbor_01", "entry_id": "c10_amb_eave_house_swallows", "name_zh": "港檐家燕", "zone": "town_avian", "family_id": "sparrow", "habitat_domain": "land", "archetype": "avian_winged", "disposition": "passive", "nocturnal": false, "rank_id": "normal", "rank_zh": "普通", "combat_role_id": "sentry", "combat_role_zh": "哨兵", "pack_group": "town_flock", "initial_habit": "rest", "pos": p_birds_harbor, "roam_radius": 10.0, "move_speed": 1.8, "fallback_size": Vector3(0.24, 0.22, 0.30), "eco_primitives": ["preen", "fan", "idle", "hop"], "initial_primitive": "idle"},

		# Domestic companions, harbor fish school, shoreline amphibians, meadow pollinators & wooded web-weaver (ALL 9/9 guilds live!)
		{"id": "eco_dog_mill_01", "entry_id": "c2_pet_border_shepherd_dog", "name_zh": "磨坊牧羊犬", "zone": "town_companion", "family_id": "dog", "species_id": "dog", "ecology_guild": "dog_companion_life", "archetype": "quadruped", "disposition": "passive", "nocturnal": false, "rank_id": "normal", "rank_zh": "普通", "combat_role_id": "sentry", "combat_role_zh": "哨兵", "pack_group": "town_companions", "initial_habit": "patrol", "pos": p_birds_mill + Vector3(-5.0, 0.0, 4.0), "roam_radius": 14.0, "move_speed": 2.9, "fallback_size": Vector3(0.42, 0.64, 0.96), "eco_primitives": ["sniff_treasure", "circle_play", "trot", "idle"], "initial_primitive": "idle"},
		{"id": "eco_cat_market_01", "entry_id": "c2_pet_calico_mouser_cat", "name_zh": "市集三花捕鼠猫", "zone": "town_companion", "family_id": "cat", "species_id": "cat", "ecology_guild": "cat_playful_stalk", "archetype": "quadruped", "disposition": "passive", "nocturnal": false, "rank_id": "normal", "rank_zh": "普通", "combat_role_id": "sentry", "combat_role_zh": "哨兵", "pack_group": "town_companions", "initial_habit": "rest", "pos": p_birds_market + Vector3(-4.0, 0.0, 3.0), "roam_radius": 12.0, "move_speed": 2.6, "fallback_size": Vector3(0.28, 0.34, 0.62), "eco_primitives": ["groom_stretch", "stalk_chase", "prowl", "idle"], "initial_primitive": "groom_stretch"},
		{"id": "eco_trout_harbor_01", "entry_id": "c7_life_redspot_brook_trout", "name_zh": "港湾赤斑溪鳟", "zone": "harbor_water", "family_id": "fish", "species_id": "trout", "ecology_guild": "fish_school_flock", "habitat_domain": "water", "archetype": "aquatic", "disposition": "passive", "nocturnal": false, "rank_id": "normal", "rank_zh": "普通", "combat_role_id": "sentry", "combat_role_zh": "哨兵", "pack_group": "harbor_school", "initial_habit": "patrol", "pos": p_birds_harbor + Vector3(6.0, -0.6, 5.0), "roam_radius": 12.0, "move_speed": 2.2, "fallback_size": Vector3(0.18, 0.20, 0.48), "eco_primitives": ["flock_dart", "swim"], "initial_primitive": "flock_dart"},
		{"id": "eco_trout_harbor_02", "entry_id": "c7_life_redspot_brook_trout", "name_zh": "港湾游群溪鳟", "zone": "harbor_water", "family_id": "fish", "species_id": "trout", "ecology_guild": "fish_school_flock", "habitat_domain": "water", "archetype": "aquatic", "disposition": "passive", "nocturnal": false, "rank_id": "normal", "rank_zh": "普通", "combat_role_id": "sentry", "combat_role_zh": "哨兵", "pack_group": "harbor_school", "initial_habit": "patrol", "pos": p_birds_harbor + Vector3(7.4, -0.6, 5.8), "roam_radius": 12.0, "move_speed": 2.2, "fallback_size": Vector3(0.18, 0.20, 0.48), "eco_primitives": ["flock_dart", "swim"], "initial_primitive": "flock_dart"},
		{"id": "eco_frog_shore_01", "entry_id": "c2_fauna_pond_green_frog", "name_zh": "水岸青蛙", "zone": "harbor_shore", "family_id": "frog", "species_id": "frog", "ecology_guild": "amphibian_chorus_ambush", "archetype": "quadruped", "attack_style": "tongue_snap", "disposition": "passive", "nocturnal": true, "rank_id": "normal", "rank_zh": "普通", "combat_role_id": "sentry", "combat_role_zh": "哨兵", "pack_group": "shore_chorus", "initial_habit": "rest", "pos": p_birds_harbor + Vector3(-5.0, 0.0, 4.0), "roam_radius": 8.0, "move_speed": 1.8, "fallback_size": Vector3(0.24, 0.22, 0.28), "eco_primitives": ["throat_sac_croak", "idle"], "initial_primitive": "idle"},
		{"id": "eco_bees_meadow_01", "entry_id": "c8_rnch_nectar_honeybee_cluster", "name_zh": "花甸采蜜蜂群", "zone": "meadow", "family_id": "insect", "species_id": "bee", "ecology_guild": "insect_forage_swarm", "archetype": "crustacean_arachnid", "disposition": "passive", "nocturnal": false, "rank_id": "normal", "rank_zh": "普通", "combat_role_id": "sentry", "combat_role_zh": "哨兵", "pack_group": "meadow_swarm", "is_venomous": true, "initial_habit": "forage", "pos": p_meadow + Vector3(3.0, 0.6, 5.0), "roam_radius": 10.0, "move_speed": 2.4, "fallback_size": Vector3(0.32, 0.24, 0.32), "eco_primitives": ["forage", "flock_dart"], "initial_primitive": "forage"},
		{"id": "eco_spider_hollow_01", "entry_id": "c6_mhe_silversilk_spider", "name_zh": "林穴银丝织蛛", "zone": "outer_wilds", "family_id": "spider", "species_id": "spider", "ecology_guild": "spider_web_ambush", "archetype": "crustacean_arachnid", "attack_style": "spider_fang_stab", "disposition": "passive", "nocturnal": true, "rank_id": "normal", "rank_zh": "普通", "combat_role_id": "raider", "combat_role_zh": "掠夺者", "pack_group": "wooded_hollow_web", "is_venomous": true, "initial_habit": "forage", "pos": p_wolf + Vector3(14.0, 0.0, 10.0), "roam_radius": 12.0, "move_speed": 2.6, "fallback_size": Vector3(0.74, 0.48, 0.88), "eco_primitives": ["web_weave", "prowl", "idle"], "initial_primitive": "prowl"},

		# Outer meadow passive wildlife (highland sheep, sika deer, glade fawn, red fox)
		{"id": "eco_sheep_meadow_01", "entry_id": "c2_fauna_highland_wool_sheep", "name_zh": "高地绵羊", "zone": "meadow", "family_id": "sheep", "archetype": "quadruped", "disposition": "passive", "nocturnal": false, "rank_id": "normal", "rank_zh": "普通", "combat_role_id": "sentry", "combat_role_zh": "哨兵", "pack_group": "meadow_herd", "initial_habit": "forage", "pos": p_meadow + Vector3(-6.0, 0.0, 4.0), "roam_radius": 16.0, "move_speed": 1.7, "fallback_size": Vector3(0.65, 0.92, 1.25), "eco_primitives": ["graze", "ruminate", "walk", "idle"], "initial_primitive": "graze"},
		{"id": "eco_deer_meadow_01", "entry_id": "c2_fauna_forest_sika_deer", "name_zh": "林间梅花鹿", "zone": "meadow", "family_id": "deer", "archetype": "quadruped", "disposition": "skittish", "nocturnal": false, "rank_id": "normal", "rank_zh": "普通", "combat_role_id": "sentry", "combat_role_zh": "哨兵", "pack_group": "meadow_herd", "initial_habit": "alert", "pos": p_meadow + Vector3(8.0, 0.0, -5.0), "roam_radius": 20.0, "move_speed": 2.9, "fallback_size": Vector3(0.58, 1.38, 1.48), "eco_primitives": ["graze", "listen", "walk", "idle"], "initial_primitive": "idle"},
		{"id": "eco_fawn_meadow_01", "entry_id": "c4_eb_pet_emerald_glade_fawn", "name_zh": "翠林梅花幼鹿", "zone": "meadow", "family_id": "deer", "archetype": "quadruped", "disposition": "skittish", "nocturnal": false, "rank_id": "normal", "rank_zh": "普通", "combat_role_id": "sentry", "combat_role_zh": "哨兵", "pack_group": "meadow_herd", "initial_habit": "patrol", "pos": p_meadow + Vector3(10.5, 0.0, -3.5), "roam_radius": 14.0, "move_speed": 2.6, "fallback_size": Vector3(0.42, 0.86, 0.96), "eco_primitives": ["hop", "graze", "idle", "walk"], "initial_primitive": "hop"},
		{"id": "eco_fox_meadow_01", "entry_id": "c4_wildlife_red_fox", "name_zh": "林缘红狐", "zone": "meadow", "family_id": "fox", "archetype": "quadruped", "disposition": "skittish", "nocturnal": true, "rank_id": "normal", "rank_zh": "普通", "combat_role_id": "raider", "combat_role_zh": "掠夺者", "pack_group": "meadow_fox", "initial_habit": "forage", "pos": p_meadow + Vector3(-12.0, 0.0, -10.0), "roam_radius": 18.0, "move_speed": 3.1, "fallback_size": Vector3(0.38, 0.56, 0.98), "eco_primitives": ["sniff", "prowl", "trot", "idle"], "initial_primitive": "sniff"},

		# Outer wilds hostile camp & wolf pack (real GLBs present in m1_samples + catalog!)
		{"id": "wild_goblin_scav_01", "entry_id": "cfam_goblin_camp_scavenger", "name_zh": "林墟拾荒哥布林", "zone": "outer_wilds", "family_id": "goblin", "archetype": "biped", "attack_style": "nimble_stab", "disposition": "hostile", "nocturnal": false, "rank_id": "normal", "rank_zh": "普通", "combat_role_id": "raider", "combat_role_zh": "掠夺者", "pack_group": "goblin_camp", "can_pack_call": true, "pack_call_primitive": "cackle_taunt", "alert_primitive": "scan", "initial_habit": "patrol", "pos": p_goblin + Vector3(-3.0, 0.0, 2.0), "roam_radius": 14.0, "move_speed": 3.2, "aggro_radius": 16.0, "attack_range": 2.3, "max_hp": 55.0, "fallback_size": Vector3(0.63, 1.12, 0.42), "eco_primitives": ["idle", "prowl", "cackle_taunt", "walk"], "initial_primitive": "prowl", "loot_table": ["goblin_scrap_dagger", "rusty_gear_buckle"], "gold_drop": 18, "xp_reward": 35},
		{"id": "wild_goblin_scav_02", "entry_id": "cfam_goblin_camp_scavenger", "name_zh": "营地斥候哥布林", "zone": "outer_wilds", "family_id": "goblin", "archetype": "biped", "attack_style": "nimble_stab", "disposition": "hostile", "nocturnal": false, "rank_id": "normal", "rank_zh": "普通", "combat_role_id": "sentry", "combat_role_zh": "哨兵", "pack_group": "goblin_camp", "can_pack_call": true, "pack_call_primitive": "cackle_taunt", "alert_primitive": "listen", "initial_habit": "patrol", "pos": p_goblin + Vector3(4.5, 0.0, -3.5), "roam_radius": 14.0, "move_speed": 3.2, "aggro_radius": 16.0, "attack_range": 2.3, "max_hp": 55.0, "fallback_size": Vector3(0.63, 1.12, 0.42), "eco_primitives": ["idle", "walk", "sniff", "cackle_taunt"], "initial_primitive": "idle", "loot_table": ["goblin_coin_pouch", "flint_shard"], "gold_drop": 20, "xp_reward": 35},
		{"id": "wild_wolf_alpha_01", "entry_id": "cfam_wolf_grey_pack", "name_zh": "林缘灰狼头狼", "zone": "outer_wilds", "family_id": "wolf", "archetype": "quadruped", "attack_style": "canid_lunge_bite", "disposition": "hostile", "nocturnal": true, "rank_id": "elite", "rank_zh": "精英", "combat_role_id": "raider", "combat_role_zh": "掠夺者", "pack_group": "wolf_pack", "can_pack_call": true, "pack_call_primitive": "pack_howl", "alert_primitive": "listen", "initial_habit": "patrol", "pos": p_wolf + Vector3(-4.0, 0.0, 2.0), "roam_radius": 18.0, "move_speed": 4.0, "aggro_radius": 20.0, "attack_range": 2.5, "max_hp": 75.0, "fallback_size": Vector3(0.44, 0.95, 1.72), "eco_primitives": ["prowl", "pack_howl", "trot", "idle"], "initial_primitive": "prowl", "loot_table": ["grey_wolf_pelt", "wolf_fang"], "gold_drop": 24, "xp_reward": 48},
		{"id": "wild_wolf_pack_02", "entry_id": "cfam_wolf_grey_pack", "name_zh": "林缘灰狼猎手", "zone": "outer_wilds", "family_id": "wolf", "archetype": "quadruped", "attack_style": "canid_lunge_bite", "disposition": "hostile", "nocturnal": true, "rank_id": "normal", "rank_zh": "普通", "combat_role_id": "raider", "combat_role_zh": "掠夺者", "pack_group": "wolf_pack", "can_pack_call": false, "alert_primitive": "sniff", "initial_habit": "patrol", "pos": p_wolf + Vector3(5.0, 0.0, -4.0), "roam_radius": 18.0, "move_speed": 3.9, "aggro_radius": 20.0, "attack_range": 2.5, "max_hp": 65.0, "fallback_size": Vector3(0.44, 0.95, 1.72), "eco_primitives": ["walk", "sniff", "prowl", "idle"], "initial_primitive": "walk", "loot_table": ["grey_wolf_pelt"], "gold_drop": 20, "xp_reward": 42},

		# Frontier ruins elite & apex monsters (mossback bear, steam slag golem, redsand frilldrake)
		{"id": "ruin_mossback_bear_01", "entry_id": "c6_mhe_mossback_bear", "name_zh": "苔背岩熊", "zone": "frontier_ruins", "family_id": "bear", "archetype": "quadruped", "attack_style": "bear_maul", "disposition": "hostile", "nocturnal": false, "rank_id": "elite", "rank_zh": "精英", "combat_role_id": "warrior", "combat_role_zh": "战士", "pack_group": "ruins_bear", "can_pack_call": true, "pack_call_primitive": "bipedal_stand_roar", "alert_primitive": "bipedal_stand_roar", "initial_habit": "forage", "pos": p_bear, "roam_radius": 16.0, "move_speed": 3.1, "aggro_radius": 18.0, "attack_range": 3.2, "max_hp": 150.0, "fallback_size": Vector3(1.35, 1.65, 2.35), "eco_primitives": ["idle", "walk", "bipedal_stand_roar", "forage"], "initial_primitive": "idle", "loot_table": ["mossback_hide", "ancient_amber_resin"], "gold_drop": 55, "xp_reward": 95},
		{"id": "ruin_slag_golem_01", "entry_id": "c4_ca_mon_steam_slag_furnace_golem", "name_zh": "熔渣蒸汽铁魔像", "zone": "frontier_ruins", "family_id": "ogre", "species_id": "slag_golem", "clade": "construct", "archetype": "biped", "attack_style": "club_overhead", "disposition": "hostile", "nocturnal": true, "rank_id": "elite", "rank_zh": "精英", "combat_role_id": "sentry", "combat_role_zh": "哨兵", "pack_group": "ruins_golem", "can_pack_call": false, "alert_primitive": "hydraulic_brace", "initial_habit": "patrol", "pos": p_golem, "roam_radius": 12.0, "move_speed": 2.1, "aggro_radius": 18.0, "attack_range": 3.5, "max_hp": 210.0, "fallback_size": Vector3(1.65, 2.85, 1.35), "eco_primitives": ["core_hum_idle", "walk", "hydraulic_brace"], "initial_primitive": "core_hum_idle", "loot_table": ["slag_furnace_core", "brass_pressure_valve"], "gold_drop": 85, "xp_reward": 140},
		{"id": "ruin_redsand_drake_01", "entry_id": "c7_apex_redsand_frilldrake", "name_zh": "赤砂扇颈龙", "zone": "frontier_ruins", "family_id": "drake", "species_id": "frilldrake", "clade": "apex", "archetype": "quadruped", "attack_style": "tail_whip", "disposition": "hostile", "nocturnal": true, "rank_id": "boss", "rank_zh": "首领", "combat_role_id": "warrior", "combat_role_zh": "战士", "pack_group": "ruins_apex", "can_pack_call": true, "pack_call_primitive": "roar", "alert_primitive": "wing_mantle", "initial_habit": "patrol", "pos": p_drake, "roam_radius": 22.0, "move_speed": 3.8, "aggro_radius": 24.0, "attack_range": 4.0, "max_hp": 260.0, "fallback_size": Vector3(1.80, 1.95, 3.60), "eco_primitives": ["idle", "prowl", "wing_mantle", "roar", "trot"], "initial_primitive": "prowl", "loot_table": ["redsand_frill_crest", "drake_heat_scale"], "gold_drop": 130, "xp_reward": 220},
	]


func _anchor_pos(anchors: Dictionary, key: String, fallback: Vector3) -> Vector3:
	if anchors.has(key):
		var entry: Variant = anchors[key]
		if entry is Vector3:
			return entry as Vector3
		if entry is Dictionary:
			return _vec3_from_variant((entry as Dictionary).get("pos", fallback))
	return fallback


func _resolve_ambient_light(sim_state: Dictionary) -> float:
	if sim_state.has("ambient_light"):
		return clampf(float(sim_state["ambient_light"]), 0.0, 1.0)
	if bool(sim_state.get("is_night", false)):
		return 0.10
	if sim_state.has("hour"):
		var h: float = fmod(float(sim_state["hour"]), 24.0)
		if h < 5.5 or h >= 20.5:
			return 0.10
		if h < 7.5:
			return lerpf(0.10, 0.85, (h - 5.5) / 2.0)
		if h >= 18.5:
			return lerpf(0.85, 0.10, (h - 18.5) / 2.0)
		return 0.85
	return 0.78


func _resolve_wind_vector(sim_state: Dictionary) -> Vector3:
	var w_raw: Variant = sim_state.get("wind", null)
	if w_raw is Vector3:
		return w_raw as Vector3
	if w_raw is Array and (w_raw as Array).size() >= 3:
		var a: Array = w_raw as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return Vector3(0.6, 0.0, -1.2)


func _submit_runtime_command(kind: String, body: Dictionary) -> Dictionary:
	if _runtime_node == null or not is_instance_valid(_runtime_node):
		return {"synced": false, "reason": "no_runtime_node"}

	_runtime_cmd_seq += 1
	var cmd_id: String = "npc_eco_%d_%s" % [_runtime_cmd_seq, kind]

	if _runtime_node.has_method("submit") and _runtime_node.has_method("get_lifecycle_state"):
		var lc: String = str(_runtime_node.call("get_lifecycle_state"))
		if lc == "Running":
			var epoch_v: int = int(_runtime_node.call("get_epoch")) if _runtime_node.has_method("get_epoch") else 1
			var world_v: String = str(_runtime_node.call("get_world_id")) if _runtime_node.has_method("get_world_id") else "default"
			var envelope: Dictionary = {
				"v": 1,
				"scope": {"epoch": epoch_v, "world": world_v},
				"commandId": cmd_id,
				"kind": kind,
				"body": body,
			}
			var raw_bytes: PackedByteArray = JSON.stringify(envelope).to_utf8_buffer()
			var reply_str: String = str(_runtime_node.call("submit", raw_bytes))
			var parsed: Variant = JSON.parse_string(reply_str)
			if parsed is Dictionary:
				var d: Dictionary = parsed as Dictionary
				return {"synced": bool(d.get("ok", false)), "reply": d}

	if _runtime_node.has_method("dispatch_command_json"):
		var legacy: Dictionary = body.duplicate(true)
		legacy["cmd"] = kind
		var reply_str: String = str(_runtime_node.call("dispatch_command_json", JSON.stringify(legacy)))
		var parsed: Variant = JSON.parse_string(reply_str)
		if parsed is Dictionary:
			var d: Dictionary = parsed as Dictionary
			return {"synced": bool(d.get("ok", false)), "reply": d}

	return {"synced": false, "reason": "runtime_not_running"}


func _vec3_from_variant(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 3:
			return Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
	elif raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		return Vector3(float(d.get("x", 0.0)), float(d.get("y", 0.0)), float(d.get("z", 0.0)))
	return Vector3.ZERO
