class_name CreatureAnimator
extends Node

## 49-family, 17-clade procedural creature animator consuming Rust ActionVocabulary ActionCue JSON.
## Features:
## - Archetype-aware full skeleton discovery (pelvis, torso, chest, spine_0..N, segment_0..N,
##   neck_0..N, head, jaw/beak_lower, ear_L/R, arm_L/R_upper/lower, leg_L/R & FL/FR/BL/BR &
##   arachnid leg_L/R_1..4, paw/hoof/foot distal bones, 4-segment wings, tail_0..N, core, shell).
## - Anatomical polarity inference on bind_target() from Skeleton3D rest transforms + archetype:
##   human knee (+X) vs avian/digitigrade intertarsal (-X), forward-only elbow flexion (-X),
##   zero stance/swing knee inversion.
## - Zero idle leg jitter: pelvis steady in grounded idle; slow height-scaled breathing
##   (0.28-0.55 Hz) placed strictly on unloaded torso/chest, neck, head, tail, ears, wings.
## - Height-normalized root offsets and mass-scaled attack tempo (zero underground sink).
## - Full repertoire: all 45 ActivityMatrix primitives (0 generic-fallback leaks), real bird
##   preen distinct from fan/idle, all 25 clade life/social cues, and all 16 morphological
##   AttackStyle curves with active leg drive on attack_charge.

const AssetIds = preload("res://scripts/seed_asset_id.gd")
const SUPPORTED_CHANNELS: Array = [
	"locomotion",
	"upper_body",
	"head_look",
	"jaw",
	"tail",
	"wing",
	"ear",
	"additive",
	"full_body",
	"posture",
	"social",
	"combat",
	"forage",
	"environment",
	"eye",
]

const ACTIVITY_MATRIX_PRIMITIVES: Array = [
	"bask",
	"brace",
	"check",
	"chew",
	"claim",
	"coil",
	"dig",
	"draw_bow",
	"drift",
	"fan",
	"glance",
	"groom",
	"guard_shield",
	"hang",
	"hop",
	"horn",
	"huddle",
	"listen",
	"look",
	"nest",
	"nod",
	"offer",
	"parley",
	"peck",
	"preen",
	"pull",
	"refuse",
	"relax",
	"root",
	"ruminate",
	"scan",
	"scratch",
	"settle",
	"shed",
	"signal",
	"sip",
	"sniff",
	"speak",
	"startle",
	"trot",
	"turn",
	"unload",
	"wake",
	"weave",
	"yield",
]

const CLADE_LIFE_CUES: Array = [
	"preen",
	"play_bow",
	"hiss_arch_back",
	"rooster_crow",
	"pack_howl",
	"ruminate_cud",
	"snout_root_soil",
	"dust_bathe",
	"bipedal_stand_roar",
	"antler_display",
	"throat_sac_croak",
	"web_weave",
	"bone_rattle_idle",
	"bicker_quarrel",
	"cackle_taunt",
	"chest_beat_roar",
	"tail_swish",
	"sun_bask",
	"paw_lick_groom",
	"hoof_paw_ground",
	"doze",
	"sleep",
	"dance",
	"tantrum",
	"flee_panic",
]

const ATTACK_STYLES: Array = [
	"antler_gore",
	"horn_butt",
	"hoof_kick",
	"bear_maul",
	"canid_lunge_bite",
	"feline_pounce_rake",
	"tusk_gore",
	"beak_peck_spur",
	"raptor_talon_dive",
	"spider_fang_stab",
	"tongue_snap",
	"slime_body_slam",
	"tail_whip",
	"club_overhead",
	"nimble_stab",
	"shield_bash",
]

const BOTW_CAMP_PRIMITIVES: Array = [
	"roast_food",
	"warm_fire",
	"doze_nod",
	"blow_alarm_horn",
	"point_taunt",
	"rock_toss",
	"cower_rain",
	"campfire_banter",
	"celebrate_beat",
	"grab_weapon",
]

const MONSTER_ECOLOGY_CUES: Array = [
	"monster_sentry_scan",
	"monster_campfire_gather",
	"monster_alarm_horn",
	"monster_ambush_crouch",
	"monster_raid_march",
]

const MONSTER_ECOLOGY_CLIP_METADATA: Dictionary = {
	"monster_sentry_scan": {"duration": 2.2, "loop": true, "fallback": "scan", "archetypes": ["biped", "quadruped", "crustacean_arachnid"], "layer": "social", "category": "monster_lair_watch", "uses_gel_deform": false},
	"monster_campfire_gather": {"duration": 2.0, "loop": true, "fallback": "warm_fire", "archetypes": ["biped", "quadruped"], "layer": "contact", "category": "monster_lair_hearth", "uses_gel_deform": false},
	"monster_alarm_horn": {"duration": 1.45, "loop": false, "fallback": "blow_alarm_horn", "archetypes": ["biped", "quadruped", "crustacean_arachnid"], "layer": "social", "category": "monster_lair_alarm", "uses_gel_deform": false},
	"monster_ambush_crouch": {"duration": 1.8, "loop": true, "fallback": "crouch", "archetypes": ["biped", "quadruped", "crustacean_arachnid", "serpentine"], "layer": "base", "category": "monster_lair_ambush", "uses_gel_deform": false},
	"monster_raid_march": {"duration": 1.15, "loop": true, "fallback": "walk", "archetypes": ["biped", "quadruped", "crustacean_arachnid"], "layer": "locomotion", "category": "monster_lair_patrol", "uses_gel_deform": false},
}

const SPECIES_AUTHENTIC_CLIPS: Array = [
	"wolf_snarl_stalk",
	"bear_rear_roar",
	"boar_mud_wallow",
	"slime_split_pulse",
	"slime_absorb",
	"spider_web_drop",
	"spider_threat_rear",
	"bat_echo_screech",
	"bat_swoop_dive",
	"lizard_swim_ambush",
	"shamble_lunge",
	"corpse_feast",
	"boulder_heave",
	"troll_regen_crouch",
	"goatman_ram_butt",
	"rat_burrow_scurry",
	"bandit_whistle_signal",
]

const SPECIES_CLIP_METADATA: Dictionary = {
	"wolf_snarl_stalk": {"duration": 1.2, "loop": true, "fallback": "prowl", "archetypes": ["quadruped"], "layer": "locomotion", "category": "predatory_stalk", "uses_gel_deform": false},
	"bear_rear_roar": {"duration": 1.5, "loop": false, "fallback": "roar", "archetypes": ["quadruped", "biped"], "layer": "social", "category": "intimidation", "uses_gel_deform": false},
	"boar_mud_wallow": {"duration": 1.4, "loop": true, "fallback": "graze", "archetypes": ["quadruped"], "layer": "contact", "category": "habit_forage", "uses_gel_deform": false},
	"slime_split_pulse": {"duration": 1.2, "loop": true, "fallback": "special", "archetypes": ["gel", "floating_ethereal"], "layer": "combat", "category": "species_signature", "uses_gel_deform": true},
	"slime_absorb": {"duration": 1.3, "loop": false, "fallback": "attack", "archetypes": ["gel", "floating_ethereal"], "layer": "combat", "category": "combat_special", "uses_gel_deform": true},
	"spider_web_drop": {"duration": 1.4, "loop": true, "fallback": "prowl", "archetypes": ["crustacean_arachnid"], "layer": "locomotion", "category": "ambush", "uses_gel_deform": false},
	"spider_threat_rear": {"duration": 1.3, "loop": true, "fallback": "roar", "archetypes": ["crustacean_arachnid"], "layer": "social", "category": "intimidation", "uses_gel_deform": false},
	"bat_echo_screech": {"duration": 1.2, "loop": true, "fallback": "roar", "archetypes": ["avian_winged"], "layer": "perception", "category": "perception_combat", "uses_gel_deform": false},
	"bat_swoop_dive": {"duration": 1.3, "loop": false, "fallback": "fly_flap", "archetypes": ["avian_winged"], "layer": "combat", "category": "aerial_combat", "uses_gel_deform": false},
	"lizard_swim_ambush": {"duration": 1.3, "loop": false, "fallback": "swim", "archetypes": ["aquatic", "serpentine", "biped", "quadruped"], "layer": "combat", "category": "ambush", "uses_gel_deform": false},
	"shamble_lunge": {"duration": 1.35, "loop": false, "fallback": "attack", "archetypes": ["biped"], "layer": "combat", "category": "combat_locomotion", "uses_gel_deform": false},
	"corpse_feast": {"duration": 1.4, "loop": true, "fallback": "graze", "archetypes": ["biped", "quadruped"], "layer": "contact", "category": "habit_forage", "uses_gel_deform": false},
	"boulder_heave": {"duration": 1.5, "loop": false, "fallback": "attack_stomp", "archetypes": ["biped"], "layer": "combat", "category": "combat_heavy", "uses_gel_deform": false},
	"troll_regen_crouch": {"duration": 1.6, "loop": true, "fallback": "sleep", "archetypes": ["biped"], "layer": "contact", "category": "habit_recovery", "uses_gel_deform": false},
	"goatman_ram_butt": {"duration": 1.35, "loop": false, "fallback": "attack_charge", "archetypes": ["biped", "quadruped"], "layer": "combat", "category": "combat_charge", "uses_gel_deform": false},
	"rat_burrow_scurry": {"duration": 1.1, "loop": true, "fallback": "prowl", "archetypes": ["quadruped"], "layer": "contact", "category": "habit_forage", "uses_gel_deform": false},
	"bandit_whistle_signal": {"duration": 1.45, "loop": false, "fallback": "signal", "archetypes": ["biped"], "layer": "social", "category": "social_tactical", "uses_gel_deform": false},
}

const EXPANSION_SPECIES_CLIPS: Array = [
	"dragonkin_flame_roar",
	"griffin_sky_pounce",
	"harpy_shriek_gust",
	"dryad_vine_bloom",
	"treant_root_slam",
	"vampire_cape_stalk",
	"werewolf_moon_howl",
	"ghost_phase_wail",
	"elemental_core_surge",
	"plant_tendril_snap",
	"antfolk_mandible_rally",
	"leopard_stalk_pounce",
]

const BOTW_CAMP_CLIP_METADATA: Dictionary = {
	"roast_food": {"duration": 1.5, "loop": true, "fallback": "graze", "archetypes": ["biped"], "layer": "contact", "category": "camp_forage", "uses_gel_deform": false},
	"warm_fire": {"duration": 1.6, "loop": true, "fallback": "idle", "archetypes": ["biped"], "layer": "contact", "category": "camp_rest", "uses_gel_deform": false},
	"doze_nod": {"duration": 1.5, "loop": true, "fallback": "sleep", "archetypes": ["biped"], "layer": "base", "category": "camp_watch", "uses_gel_deform": false},
	"blow_alarm_horn": {"duration": 1.4, "loop": false, "fallback": "roar", "archetypes": ["biped"], "layer": "social", "category": "camp_alert", "uses_gel_deform": false},
	"point_taunt": {"duration": 1.3, "loop": false, "fallback": "roar", "archetypes": ["biped"], "layer": "social", "category": "camp_social", "uses_gel_deform": false},
	"rock_toss": {"duration": 1.8, "loop": false, "fallback": "attack", "archetypes": ["biped"], "layer": "combat", "category": "camp_combat", "uses_gel_deform": false},
	"cower_rain": {"duration": 1.4, "loop": true, "fallback": "idle", "archetypes": ["biped"], "layer": "contact", "category": "camp_weather", "uses_gel_deform": false},
	"campfire_banter": {"duration": 1.6, "loop": true, "fallback": "roar", "archetypes": ["biped"], "layer": "social", "category": "camp_social", "uses_gel_deform": false},
	"celebrate_beat": {"duration": 1.3, "loop": true, "fallback": "roar", "archetypes": ["biped"], "layer": "social", "category": "camp_social", "uses_gel_deform": false},
	"grab_weapon": {"duration": 1.6, "loop": false, "fallback": "attack", "archetypes": ["biped"], "layer": "combat", "category": "camp_combat", "uses_gel_deform": false},
}

const EXPANSION_SPECIES_CLIP_METADATA: Dictionary = {
	"dragonkin_flame_roar": {"duration": 1.45, "loop": false, "fallback": "attack_breath", "archetypes": ["biped", "avian_winged"], "layer": "combat", "category": "combat_breath", "uses_gel_deform": false},
	"griffin_sky_pounce": {"duration": 1.35, "loop": false, "fallback": "attack_pounce", "archetypes": ["quadruped", "avian_winged"], "layer": "combat", "category": "aerial_combat", "uses_gel_deform": false},
	"harpy_shriek_gust": {"duration": 1.3, "loop": false, "fallback": "attack_wing_gust", "archetypes": ["avian_winged", "biped"], "layer": "combat", "category": "aerial_combat", "uses_gel_deform": false},
	"dryad_vine_bloom": {"duration": 1.5, "loop": true, "fallback": "special", "archetypes": ["biped"], "layer": "social", "category": "nature_cast", "uses_gel_deform": false},
	"treant_root_slam": {"duration": 1.55, "loop": false, "fallback": "attack_stomp", "archetypes": ["biped"], "layer": "combat", "category": "combat_heavy", "uses_gel_deform": false},
	"vampire_cape_stalk": {"duration": 1.4, "loop": true, "fallback": "prowl", "archetypes": ["biped"], "layer": "locomotion", "category": "predatory_stalk", "uses_gel_deform": false},
	"werewolf_moon_howl": {"duration": 1.6, "loop": false, "fallback": "roar", "archetypes": ["biped", "quadruped"], "layer": "social", "category": "intimidation", "uses_gel_deform": false},
	"ghost_phase_wail": {"duration": 1.45, "loop": true, "fallback": "drift", "archetypes": ["floating_ethereal", "gel"], "layer": "social", "category": "ethereal_wail", "uses_gel_deform": true},
	"elemental_core_surge": {"duration": 1.35, "loop": true, "fallback": "special", "archetypes": ["floating_ethereal", "gel"], "layer": "combat", "category": "elemental_combat", "uses_gel_deform": true},
	"plant_tendril_snap": {"duration": 1.3, "loop": false, "fallback": "attack_bite", "archetypes": ["serpentine", "gel", "floating_ethereal"], "layer": "combat", "category": "ambush", "uses_gel_deform": false},
	"antfolk_mandible_rally": {"duration": 1.25, "loop": true, "fallback": "signal", "archetypes": ["biped", "crustacean_arachnid"], "layer": "social", "category": "social_tactical", "uses_gel_deform": false},
	"leopard_stalk_pounce": {"duration": 1.4, "loop": false, "fallback": "attack_pounce", "archetypes": ["quadruped"], "layer": "combat", "category": "predatory_stalk", "uses_gel_deform": false},
}

const ARCHETYPE_ACTION_CATALOG: Dictionary = {
	"quadruped": {
		"aliases": ["quadruped"],
		"locomotion": ["idle", "walk", "trot", "run", "gallop", "prowl", "backstep", "hop", "turn"],
		"combat": ["attack", "attack_bite", "attack_charge", "attack_pounce", "attack_stomp", "attack_tail_sweep"],
		"habit_forage": ["graze", "sleep", "sip", "chew", "ruminate", "root", "wake", "settle", "bask", "groom", "scratch", "startle", "relax", "brace", "huddle", "pull", "unload", "refuse", "dig"],
		"social_alert": ["roar", "alert", "look", "scan", "listen", "sniff", "nod", "claim", "yield", "glance"],
		"reactions": ["hit_flinch", "stagger", "death"],
		"camp_life": [],
		"species_signature": ["wolf_snarl_stalk", "bear_rear_roar", "boar_mud_wallow", "lizard_swim_ambush", "corpse_feast", "goatman_ram_butt", "rat_burrow_scurry", "griffin_sky_pounce", "werewolf_moon_howl", "leopard_stalk_pounce"],
	},
	"biped": {
		"aliases": ["biped", "colossal_boss"],
		"locomotion": ["idle", "walk", "run", "backstep", "crouch", "sit", "lie_down", "turn"],
		"combat": ["attack", "attack_charge", "attack_stomp", "attack_claw_l", "attack_claw_r", "attack_tail_sweep", "attack_thrust", "attack_sweep", "attack_cleave", "attack_smash", "attack_cast", "draw_bow", "guard_shield"],
		"habit_forage": ["sleep", "crouch", "sit", "lie_down", "sip", "chew", "wake", "settle", "bask", "groom", "scratch", "startle", "relax", "brace", "huddle", "pull", "unload", "refuse", "dig"],
		"social_alert": ["roar", "look", "scan", "listen", "sniff", "speak", "nod", "offer", "claim", "yield", "signal", "horn", "check", "parley", "glance"],
		"reactions": ["hit_flinch", "stagger", "death"],
		"camp_life": ["roast_food", "warm_fire", "doze_nod", "blow_alarm_horn", "point_taunt", "rock_toss", "cower_rain", "campfire_banter", "celebrate_beat", "grab_weapon"],
		"species_signature": ["bear_rear_roar", "lizard_swim_ambush", "shamble_lunge", "corpse_feast", "boulder_heave", "troll_regen_crouch", "goatman_ram_butt", "bandit_whistle_signal", "dragonkin_flame_roar", "harpy_shriek_gust", "dryad_vine_bloom", "treant_root_slam", "vampire_cape_stalk", "werewolf_moon_howl", "antfolk_mandible_rally"],
	},
	"avian_winged": {
		"aliases": ["avian_winged", "avian", "winged_drake"],
		"locomotion": ["idle", "walk", "run", "backstep", "takeoff", "fly_flap", "fly_glide", "land", "bank", "hang", "turn"],
		"combat": ["attack", "attack_bite", "attack_claw_l", "attack_claw_r", "attack_pounce", "attack_wing_gust", "attack_breath", "attack_tail_sweep"],
		"habit_forage": ["graze", "sleep", "preen", "sip", "peck", "wake", "settle", "bask", "groom", "startle", "relax", "brace", "huddle", "nest", "hang", "fan"],
		"social_alert": ["roar", "look", "scan", "listen", "nod", "claim", "yield", "glance"],
		"reactions": ["hit_flinch", "stagger", "death"],
		"camp_life": [],
		"species_signature": ["bat_echo_screech", "bat_swoop_dive", "dragonkin_flame_roar", "griffin_sky_pounce", "harpy_shriek_gust"],
	},
	"crustacean_arachnid": {
		"aliases": ["crustacean_arachnid", "arachnid"],
		"locomotion": ["idle", "walk", "run", "prowl", "backstep", "turn"],
		"combat": ["attack", "attack_bite", "attack_claw_l", "attack_claw_r", "attack_charge"],
		"habit_forage": ["sleep", "wake", "settle", "bask", "startle", "relax", "brace", "huddle", "dig", "shed", "weave"],
		"social_alert": ["look", "scan", "listen", "sniff", "signal", "claim", "yield", "glance"],
		"reactions": ["hit_flinch", "stagger", "death"],
		"camp_life": [],
		"species_signature": ["spider_web_drop", "spider_threat_rear", "antfolk_mandible_rally"],
	},
	"aquatic": {
		"aliases": ["aquatic", "serpentine_aquatic"],
		"locomotion": ["idle", "swim", "dive", "surface", "bank", "turn"],
		"combat": ["attack", "attack_bite", "attack_charge", "attack_tail_sweep", "attack_breach_slam"],
		"habit_forage": ["sleep", "wake", "settle", "bask", "startle", "relax", "brace", "huddle", "nest"],
		"social_alert": ["roar", "look", "scan", "listen", "glance"],
		"reactions": ["hit_flinch", "stagger", "death"],
		"camp_life": [],
		"species_signature": ["lizard_swim_ambush"],
	},
	"serpentine": {
		"aliases": ["serpentine"],
		"locomotion": ["idle", "walk", "run", "prowl", "coil", "turn"],
		"combat": ["attack", "attack_bite", "attack_charge", "attack_tail_sweep", "attack_breath"],
		"habit_forage": ["sleep", "wake", "settle", "bask", "startle", "relax", "brace", "huddle", "shed", "coil"],
		"social_alert": ["roar", "look", "scan", "listen", "sniff", "glance"],
		"reactions": ["hit_flinch", "stagger", "death"],
		"camp_life": [],
		"species_signature": ["lizard_swim_ambush", "plant_tendril_snap"],
	},
	"gel": {
		"aliases": ["gel", "slime", "slime_elemental"],
		"locomotion": ["idle", "walk", "run", "prowl", "backstep", "drift"],
		"combat": ["attack", "attack_charge", "attack_pounce", "special"],
		"habit_forage": ["sleep", "wake", "settle", "bask", "startle", "relax", "brace", "huddle", "drift"],
		"social_alert": ["look", "scan", "glance"],
		"reactions": ["hit_flinch", "stagger", "death"],
		"camp_life": [],
		"species_signature": ["slime_split_pulse", "slime_absorb", "ghost_phase_wail", "elemental_core_surge", "plant_tendril_snap"],
	},
	"floating_ethereal": {
		"aliases": ["floating_ethereal"],
		"locomotion": ["idle", "walk", "run", "bank", "drift", "turn"],
		"combat": ["attack", "attack_breath", "attack_cast", "special"],
		"habit_forage": ["sleep", "wake", "settle", "bask", "startle", "relax", "brace", "huddle", "drift"],
		"social_alert": ["roar", "look", "scan", "listen", "speak", "signal", "glance"],
		"reactions": ["hit_flinch", "stagger", "death"],
		"camp_life": [],
		"species_signature": ["slime_split_pulse", "slime_absorb", "ghost_phase_wail", "elemental_core_surge", "plant_tendril_snap"],
	},
}

const HUMANOID_ACTION_MIRROR: Array = [
	"idle", "walk", "jog", "run", "sprint", "backstep", "crouch", "crouch_walk",
	"jump", "fall", "land", "climb", "swim", "raise_arms", "mount_ride",
	"dodge", "sword_swing", "weapon_draw", "weapon_sheathe",
	"combo_slash_1", "combo_slash_2", "combo_slash_3", "heavy_cleave",
	"shield_block", "guard", "parry", "bow_draw", "bow_release",
	"cast", "cast_channel", "dual_flurry", "potion_drink",
	"hit_react", "hit_flinch", "stagger", "knockdown", "get_up", "death",
	"sit_chair", "sit_ground", "eat_seated", "drink_mug", "read_book",
	"sleep_bed", "lean_wall", "smith_hammer", "cook_stir", "chop_wood",
	"mine_pickaxe", "fish_cast", "harvest_gather", "sweep_broom", "carry_crate",
	"inspect_clue", "pick_lock", "play_lute", "open_chest", "pour_bucket", "pull_lever",
	"wave_greet", "bow_courtesy", "salute_guard", "talk_gesture", "talk_emphatic",
	"laugh_hearty", "nod_agree", "shake_head", "point_direction", "beckon_follow",
	"cheer_celebrate", "shrug", "cower_rain", "warm_hands_fire",
]

const SPECIES_SKILL_CLIPS: Array = [
	"venom_sting",
	"venom_spit",
	"poison_spray",
	"silk_shoot",
	"web_weave",
	"sniff_treasure",
	"circle_play",
	"stalk_chase",
	"groom_stretch",
	"flock_dart",
	"perch_peck",
	"breath_channel",
	"pack_howl",
	"spore_burst",
]

const SPECIES_SKILL_CLIP_METADATA: Dictionary = {
	"venom_sting": {"duration": 1.15, "loop": false, "fallback": "attack", "vfx_event": "venom_sting", "vfx_start": 0.40, "vfx_end": 0.56, "emitter_bone": "tail_tip", "fallback_emitter_bone": "abdomen"},
	"venom_spit": {"duration": 1.15, "loop": false, "fallback": "attack", "vfx_event": "venom_spit", "vfx_start": 0.38, "vfx_end": 0.54, "emitter_bone": "jaw", "fallback_emitter_bone": "head"},
	"poison_spray": {"duration": 1.45, "loop": false, "fallback": "special", "vfx_event": "poison_spray", "vfx_start": 0.32, "vfx_end": 0.68, "emitter_bone": "throat_sac", "fallback_emitter_bone": "jaw"},
	"silk_shoot": {"duration": 1.10, "loop": false, "fallback": "attack", "vfx_event": "silk_shoot", "vfx_start": 0.36, "vfx_end": 0.54, "emitter_bone": "abdomen", "fallback_emitter_bone": "tail_0"},
	"web_weave": {"duration": 1.60, "loop": true, "fallback": "weave", "vfx_event": "web_weave", "vfx_start": 0.22, "vfx_end": 0.78, "emitter_bone": "abdomen", "fallback_emitter_bone": "tail_0"},
	"sniff_treasure": {"duration": 2.00, "loop": false, "fallback": "sniff", "vfx_event": "", "vfx_start": 0.0, "vfx_end": 0.0, "emitter_bone": "", "fallback_emitter_bone": ""},
	"circle_play": {"duration": 1.50, "loop": true, "fallback": "play_bow", "vfx_event": "", "vfx_start": 0.0, "vfx_end": 0.0, "emitter_bone": "", "fallback_emitter_bone": ""},
	"stalk_chase": {"duration": 1.80, "loop": false, "fallback": "prowl", "vfx_event": "", "vfx_start": 0.0, "vfx_end": 0.0, "emitter_bone": "", "fallback_emitter_bone": ""},
	"groom_stretch": {"duration": 2.20, "loop": false, "fallback": "groom", "vfx_event": "", "vfx_start": 0.0, "vfx_end": 0.0, "emitter_bone": "", "fallback_emitter_bone": ""},
	"flock_dart": {"duration": 1.20, "loop": true, "fallback": "swim", "vfx_event": "", "vfx_start": 0.0, "vfx_end": 0.0, "emitter_bone": "", "fallback_emitter_bone": ""},
	"perch_peck": {"duration": 1.60, "loop": true, "fallback": "peck", "vfx_event": "", "vfx_start": 0.0, "vfx_end": 0.0, "emitter_bone": "", "fallback_emitter_bone": ""},
	"breath_channel": {"duration": 1.80, "loop": false, "fallback": "attack_breath", "vfx_event": "breath_channel", "vfx_start": 0.35, "vfx_end": 0.80, "emitter_bone": "jaw", "fallback_emitter_bone": "head"},
	"pack_howl": {"duration": 1.80, "loop": false, "fallback": "roar", "vfx_event": "", "vfx_start": 0.0, "vfx_end": 0.0, "emitter_bone": "", "fallback_emitter_bone": ""},
	"spore_burst": {"duration": 1.50, "loop": false, "fallback": "special", "vfx_event": "spore_burst", "vfx_start": 0.38, "vfx_end": 0.66, "emitter_bone": "torso", "fallback_emitter_bone": "throat_sac"},
}

signal vfx_event_triggered(event_name: String, payload: Dictionary)

@export var auto_step: bool = true

var _target_root: Node3D = null
var _skeleton: Skeleton3D = null
var _bone_indices: Dictionary = {}
var _part_nodes: Dictionary = {}
var _base_root_pos: Vector3 = Vector3.ZERO
var _base_root_rot: Vector3 = Vector3.ZERO

# Full archetype-aware skeleton groups discovered dynamically in bind_target().
var _pelvis_bone: String = ""
var _torso_bones: PackedStringArray = PackedStringArray()
var _spine_bones: PackedStringArray = PackedStringArray()
var _segment_bones: PackedStringArray = PackedStringArray()
var _neck_bones: PackedStringArray = PackedStringArray()
var _head_bone: String = ""
var _jaw_bones: PackedStringArray = PackedStringArray()
var _ear_bones: Dictionary = {}
var _arm_chains: Dictionary = {}
var _leg_chains: Dictionary = {}
var _wing_chains: Dictionary = {}
var _tail_bones: PackedStringArray = PackedStringArray()
var _core_bones: PackedStringArray = PackedStringArray()
var _shell_bones: PackedStringArray = PackedStringArray()
var _vocal_sac_bones: PackedStringArray = PackedStringArray()
var _tongue_bones: PackedStringArray = PackedStringArray()
var _vocal_sac_nodes: Array[Node3D] = []
var _tongue_nodes: Array[Node3D] = []
var _vocal_sac_base_pos: Dictionary = {}
var _vocal_sac_base_scale: Dictionary = {}
var _tongue_base_scale: Dictionary = {}
var _leg_bend_signs: Dictionary = {}
var _applied_bone_eulers: Dictionary = {}

# Morphological & clade runtime context.
var _family_id: String = ""
var _archetype: String = "quadruped"
var _attack_style: String = "canid_lunge_bite"
var _wing_bind: String = "spread"
var _body_height_m: float = 1.0
var _body_length_m: float = 1.2
var _has_explicit_dimensions: bool = false
var _mass_scale: float = 1.05
var _breath_hz: float = 0.42

var _active_primitive: String = "idle"
var _active_channel: String = "posture"
var _active_intensity: float = 0.35
var _active_loop_mode: String = "loop"
var _active_target_pos: Vector3 = Vector3.ZERO
var _has_target_pos: bool = false
var _variant_seed: int = 0
var _phase: float = 0.0
var _action_elapsed: float = 0.0
var _used_generic_fallback: bool = false
var _last_pose: Dictionary = {}
var _prev_pose: Dictionary = {}
var _blend_duration: float = 0.0
var _blend_elapsed: float = 0.0
var _eye_clock: float = 0.0
var _ambient_light: float = 0.75
var _alertness: float = 0.20
var _last_eye_state: Dictionary = {}
var _last_vfx_event: Dictionary = {}
var _last_vfx_active: bool = false
var _last_vfx_clip: String = ""
var _last_vfx_phase01: float = 0.0
var _bound_shader_materials: Array[ShaderMaterial] = []

# Smooth horizontal ground-speed coupling for gait & flee stride frequency (zero treadmill spin).
var _locomotion_speed_coupled: bool = false
var _target_ground_speed_mps: float = 0.0
var _smoothed_ground_speed_mps: float = 0.0
var _nominal_locomotion_speed_mps: float = 2.6
var _target_turn_rate_rad_s: float = 0.0
var _smoothed_turn_rate_rad_s: float = 0.0
var _last_effective_stride_hz: float = 0.0
var _smoothed_stride_amp: float = 0.0
var _last_nominal_stride_length_m: float = 1.45
var _cached_stride_prim: String = ""
var _cached_stride_family: String = ""
var _cached_stride_len_m: float = 1.45
var _cached_max_stride_family: String = ""
var _cached_max_stride_hz: float = 3.15
var _context_family_synced: bool = false
var _rom_limit_cache: Dictionary = {}
var _bone_rom_rad_cache: Dictionary = {}
var _bone_rom_rad_flight_cache: Dictionary = {}
var _apply_is_flight: bool = false
var _bone_rest_quat_cache: Dictionary = {}
var _bone_bend_sign_cache: Dictionary = {}
var _eye_traits_family: String = ""
var _eye_nocturnal: bool = false
var _eye_is_compound: bool = false
var _eye_is_slit: bool = false
var _eye_is_horiz: bool = false
var _eye_p_shape: String = "Round"
var _eye_p_shape_id: int = 0
var _last_gait_tier: String = "idle"
var _v2_gait_phase: float = 0.0
var _v2_step_dt: float = 0.0

const _LOCOMOTION_STRIDE_PRIMS: Dictionary = {
	"walk": true, "trot": true, "run": true, "gallop": true, "prowl": true,
	"hop": true, "backstep": true, "charge": true, "circle_play": true,
	"stalk_chase": true, "flock_dart": true, "swim": true, "tail_burst_dart": true,
	"serpentine_slither": true, "prowl_stalk": true,
	"fly": true, "fly_flap": true, "fly_glide": true, "dive": true,
	"surface": true, "bank": true, "wolf_snarl_stalk": true,
	"vampire_cape_stalk": true, "rat_burrow_scurry": true,
	"lateral_scuttle": true, "haul": true, "haul_cargo": true,
	"monster_raid_march": true,
}
const _AERIAL_FLIGHT_PRIMS: Dictionary = {
	"fly": true, "fly_flap": true, "fly_glide": true, "flock_dart": true,
	"takeoff": true, "land": true,
}
const _LOCO_ARM_RELAX_PRIMS: Dictionary = {
	"trot": true, "run": true, "gallop": true, "prowl": true,
	"backstep": true, "circle_play": true, "monster_raid_march": true,
}

const _SkeletonPoseScript = preload("res://scripts/skeleton_pose.gd")
const _ContactIkScript = preload("res://scripts/contact_ik.gd")
const _FacialChannelsScript = preload("res://scripts/facial_channels.gd")
const _MotionFrameApplierScript = preload("res://scripts/motion_frame_applier.gd")

const _V2_COMMIT_ORDER_CANONICAL: PackedStringArray = [
	"read_immutable_bind_pose",
	"sample_base_locomotion_or_posture",
	"posture_transition_and_crossfade",
	"upper_body_combat_and_equipment_override",
	"additive_breath_head_look_ear_tail",
	"joint_rom_and_contact_ik_joint_solve",
	"forward_kinematics_revalidation",
	"face_eye_expression_independent_channel",
	"single_commit_final_skeleton",
	"secondary_cloth_garment_weapon_follow",
]

const _V2_HUMANOID_COMBAT_BONES_20: PackedStringArray = [
	"root",
	"pelvis",
	"spine",
	"chest",
	"neck",
	"head",
	"shoulder.L",
	"shoulder.R",
	"upperArm.L",
	"upperArm.R",
	"forearm.L",
	"forearm.R",
	"hand.L",
	"hand.R",
	"thigh.L",
	"thigh.R",
	"shin.L",
	"shin.R",
	"foot.L",
	"foot.R",
]

const _V2_EXPLICIT_ACTIVITY_IDS: PackedStringArray = [
	"avian_tucked_rest",
	"avian_perch_sleep",
	"avian_water_float_rest",
	"equine_standing_rest",
	"equine_deep_sleep",
	"ruminant_sternal_rest",
	"canid_curled_rest",
	"swine_bear_sternal_rest",
	"humanoid_seated_rest",
	"humanoid_bed_sleep",
	"serpentine_coiled_rest",
	"aquatic_drift_rest",
	"arthropod_low_tuck_rest",
	"draconic_roost_rest",
	"amorphous_settle_rest",
	"collapse_loss_of_support",
	"death_terminal",
	"quadruped_walk",
	"quadruped_trot",
	"quadruped_canter",
	"quadruped_gallop_transverse",
	"quadruped_gallop_rotary",
	"avian_stride_walk",
	"humanoid_walk",
	"humanoid_run",
	"unarmed",
	"1h_sword",
	"sword_shield",
	"2h_greatsword",
	"2h_cleave",
	"2h_hammer",
	"polearm_spear",
	"1h_axe",
	"dagger_dual",
	"bow_ranged",
	"bow_draw",
	"magic_staff",
	"magic_staff_channel",
	"staff_melee",
	"magic_wand",
	"magic_wand_flick",
	"magic_hands",
	"magic_hands_chant",
	"hybrid_spellsword",
	"spear_thrust",
	"staff_cast",
	"bow_draw_release",
]

const _V2_EQUINE_FLAT_BEDDING_MIN_NORMAL_Y: float = 0.985
const _V2_GRAVITY_MPS2: float = 9.81
const _V2_ELBOW_RX_MIN_RAD: float = -2.3562
const _V2_ELBOW_RX_MAX_RAD: float = 0.0
const _V2_KNEE_RX_MIN_RAD: float = 0.0
const _V2_KNEE_RX_MAX_RAD: float = 2.3038

const MONSTER_WEAPON_VARIANT_IDS: Array[String] = [
	"goblin_shiv_flurry",
	"orc_greataxe_cleave",
	"kobold_pick_thrust",
	"boarfolk_spear_charge",
	"skeleton_halberd_sweep",
	"drow_crossbow_snap",
	"troll_greatclub_overhead",
]

# Runtime data/motion_library/** state (auto-loaded from res://data/motion_library/*.json).
static var _shared_library_cache: Dictionary = {}
static var _shared_v2_program_cache: Dictionary = {}
static var _shared_monster_weapon_variants_cache: Dictionary = {}


static func clear_static_cache() -> void:
	_shared_library_cache.clear()
	_shared_v2_program_cache.clear()
	_shared_monster_weapon_variants_cache.clear()

const _MOTION_LIBRARY_LEGACY_TO_CANONICAL: Dictionary = {
	"idle": "idle_alert",
	"walk": "walk_cycle",
	"trot": "trot_diagonal",
	"run": "run_sprint",
	"gallop": "gallop_bound",
	"prowl": "prowl_stalk",
	"backstep": "backstep_guard",
	"takeoff": "takeoff_thrust",
	"land": "land_flare",
	"swim": "swim_cruise",
	"tail_burst_dart": "swim_burst_dart",
	"tantrum": "tantrum_stomp_flail",
	"preen": "preen_wing_feather",
	"dance": "celebrate_camp_dance",
	"celebrate_dance": "celebrate_camp_dance",
	"flee_panic": "cower_scurry_flee",
	"cower_beg": "cower_scurry_flee",
	"stotting_flee": "stotting_flee_leap",
	"graze": "graze_head_low",
	"graze_chew": "graze_head_low",
	"grazing_alert": "grazing_alert_snap",
	"ruminate": "ruminate_cud_chew",
	"ruminate_cud": "ruminate_cud_chew",
	"wing_mantle": "draconic_wing_mantle",
	"smoke_exhale": "draconic_smoke_exhale",
	"neck_coil_intimidate": "draconic_neck_coil",
	"roost_fold": "roost_fold_dragon",
	"tail_lash": "tail_whip_sweep",
	"sleep": "curl_sleep_breath",
	"sleep_rest": "curl_sleep_breath",
	"night_bed_down": "curl_sleep_breath",
	"curl_sleep": "curl_sleep_breath",
	"feed_at_kill": "corpse_feast",
	"head_tuck_sleep": "head_tuck_perch_sleep",
	"dormant_slump": "power_down_dormant",
	"core_hum_idle": "core_hum_pulse",
	"bicker_quarrel": "bicker_quarrel_point",
	"pack_howl": "pack_howl_sky",
	"howl": "pack_howl_sky",
	"drink": "drink_lap_water",
	"shake_water": "shake_water_burst",
	"shake_coat": "shake_water_burst",
	"groom_shake_water": "shake_water_burst",
	"paw_lick_groom": "groom_paw_lick",
	"snout_root_soil": "forage_snout_root",
	"forage": "forage_snout_root",
	"web_weave": "web_weave_abdomen",
	"sun_bask": "sun_bask_sprawl",
	"sun_bask_flat": "sun_bask_sprawl",
	"sit": "sit_haunch_rest",
	"crouch": "crouch_ambush_low",
	"horn": "horn_alarm_blow",
	"huddle": "fire_huddle_warm",
	"monster_sentry_scan": "scan",
	"monster_campfire_gather": "fire_huddle_warm",
	"monster_alarm_horn": "horn_alarm_blow",
	"monster_ambush_crouch": "crouch_ambush_low",
	"monster_raid_march": "walk_cycle",
	"hit_flinch": "hit_flinch_recoil",
	"death": "stagger_death_collapse",
	"stagger": "stagger_death_collapse",
	"seismic_slam": "seismic_golem_slam",
	"colossal_overhead_smash": "overhead_heavy_smash",
	"club_overhead": "overhead_heavy_smash",
	"heroic_slash": "slash_horizontal",
	"nimble_stab": "nimble_double_stab",
	"tusk_gore": "tusk_gore_upward",
	"antler_gore": "antler_clash_charge",
	"bear_maul": "bear_standing_maul",
	"tongue_snap": "tongue_snap_lunge",
	"bone_rattle_idle": "bone_rattle",
}

const _CLADE_SHORTHAND_ALIASES: Dictionary = {
	"bird": "poultry_waterfowl_songbird",
	"avian": "poultry_waterfowl_songbird",
	"poultry": "poultry_waterfowl_songbird",
	"poultry_waterfowl": "poultry_waterfowl_songbird",
	"songbird": "poultry_waterfowl_songbird",
	"raptor": "bird_raptor",
	"boarfolk": "horse_cattle_swine",
	"boarfolk_pig": "horse_cattle_swine",
	"swine": "horse_cattle_swine",
	"horse_cattle": "horse_cattle_swine",
	"sheep_goat": "horse_cattle_swine",
	"quadruped_herbivore": "deer_cervid",
	"herbivore": "deer_cervid",
	"deer": "deer_cervid",
	"wolf": "wolf_canid",
	"dog": "wolf_canid",
	"canid": "wolf_canid",
	"cat": "cat_felid",
	"felid": "cat_felid",
	"bear": "bear_ursid",
	"slime": "amorphous_slime_elemental",
	"construct": "construct_golem",
	"golem": "construct_golem",
	"skeleton": "skeleton_undead",
	"undead": "skeleton_undead",
	"plant": "botanical_treant_mandrake",
	"botanical": "botanical_treant_mandrake",
	"aquatic": "aquatic_swimmer",
	"fish": "aquatic_swimmer",
	"spider": "arachnid_insect",
	"arachnid": "arachnid_insect",
	"crab": "crustacean_crab",
	"frog": "amphibian_frog",
	"lizardfolk": "lizardfolk_reptile",
	"turtle": "chelonian_turtle",
	"bat": "chiroptera_bat",
	"dragon": "dragon",
	"wyrm": "draconic_wyrm_serpent",
	"ogre": "ogre_troll",
	"troll": "ogre_troll",
	"goblin": "goblin",
	"gnoll": "wolf_canid",
	"kobold": "goblin",
	"orc": "humanoid",
	"bandit": "humanoid",
	"cultist": "humanoid",
	"cinder_cult": "humanoid",
	"human": "humanoid",
	"humanoid": "humanoid",
}

const _STRICT_DIGNITY_TIERS: Array[String] = [
	"ApexRegal",
	"StoicConstruct",
	"MindlessUndead",
]

@export var strict_dignity_gating: bool = false

var _motion_library_loaded: bool = false
var _motion_library_source: String = "builtin"
var _motion_library_templates: Dictionary = {}
var _motion_library_taxonomy: Dictionary = {}
var _motion_library_clades: Dictionary = {}
var _motion_library_clades_sorted: Array = []
var _motion_library_rom: Dictionary = {}
var _motion_library_rom_joints: Dictionary = {}
var _motion_library_rom_overrides: Dictionary = {}
var _motion_library_archetypes: Dictionary = {}
var _motion_library_joint_aliases: Dictionary = {}
var _motion_library_bend_sign_contract: Dictionary = {}

var _resolved_clade_id: String = ""
var _resolved_archetype_id: String = ""
var _resolved_dignity_tier: String = ""
var _resolved_intelligence_tier: String = ""
var _last_cue_blocked: bool = false
var _last_block_reason: String = ""
var _last_template_channels_deg: Dictionary = {}

# Authoritative Motion Program v2 compiled catalog (loaded directly from motion_program.v2.json).
var _v2_program_loaded: bool = false
var _v2_program_source: String = ""
var _v2_program_digest: String = ""
var _v2_schema_version: int = 0
var _v2_topologies: Dictionary = {}
var _v2_joint_aliases: Dictionary = {}
var _v2_global_alias_map: Dictionary = {}
var _v2_canonical_rom_keys: Dictionary = {}
var _v2_layer_masks: Dictionary = {}
var _v2_commit_order: PackedStringArray = PackedStringArray()
var _v2_activities: Dictionary = {}
var _v2_species_action_clips: Dictionary = {}
var _v2_legacy_activity_routes: Dictionary = {}
var _v2_species_by_id: Dictionary = {}
var _v2_species_by_asset: Dictionary = {}
var _v2_postures_by_id: Dictionary = {}
var _v2_gait_by_id: Dictionary = {}
var _v2_gait_by_alias: Dictionary = {}
var _v2_gait_by_topology: Dictionary = {}
var _v2_combat_by_id: Dictionary = {}
var _v2_combat_by_token: Dictionary = {}
var _v2_body_scales_by_id: Dictionary = {}
var _v2_rom_joints: Dictionary = {}
var _v2_rom_topology_overrides: Dictionary = {}

# Active Motion v2 runtime binding & single-commit executor state.
var _v2_mode_enabled: bool = false
var _v2_profile_id: String = ""
var _v2_topology_id: String = ""
var _v2_active_action: String = "idle"
var _v2_active_context: Dictionary = {}
var _v2_pose: SkeletonPose = null
var _v2_ik: ContactIk = null
var _v2_frame_applier: MotionFrameApplier = null
var _v2_last_frame: Dictionary = {}
var _v2_last_pre_ik_snapshot: Dictionary = {}
var _v2_crossfade_from: Dictionary = {}
var _v2_crossfade_duration: float = 0.0
var _v2_crossfade_elapsed: float = 0.0

# Lazy-loaded monsterWeaponVariants state from combat_sets.json (kept separate from 14 canonical combatSets).
var _monster_weapon_variants_loaded: bool = false
var _monster_weapon_variants_by_id: Dictionary = {}
var _active_weapon_id: String = ""
var _active_combat_set: String = ""
var _active_monster_weapon_variant_id: String = ""
var _cue_has_weapon_id: bool = false
var _cue_has_combat_set: bool = false
var _cue_weapon_id: String = ""
var _cue_combat_set: String = ""


func _init() -> void:
	_v2_ik = _ContactIkScript.new()
	_v2_frame_applier = _MotionFrameApplierScript.new()
	load_motion_library("res://data/motion_library")
	load_motion_program_v2("res://data/motion_library/motion_program.v2.json")


func load_motion_library(base_dir: String = "res://data/motion_library") -> Dictionary:
	_motion_library_loaded = false
	_motion_library_source = "builtin"
	# Reassign fresh containers instead of .clear() so cached _shared_library_cache entries are never mutated!
	_motion_library_templates = {}
	_motion_library_taxonomy = {}
	_motion_library_clades = {}
	_motion_library_clades_sorted = []
	_motion_library_rom = {}
	_motion_library_rom_joints = {}
	_motion_library_rom_overrides = {}
	_motion_library_archetypes = {}
	_motion_library_joint_aliases = {}
	_motion_library_bend_sign_contract = {}

	var clean_req: String = base_dir.trim_suffix("/")
	var candidates: Array[String] = [clean_req]
	if clean_req == "res://data/motion_library":
		candidates.append("res://../data/motion_library")

	var chosen: String = ""
	var use_primary: bool = false
	for cand: String in candidates:
		var clean: String = cand.trim_suffix("/")
		if (
			FileAccess.file_exists(clean + "/motion_templates_72.json")
			or FileAccess.file_exists(clean + "/clade_dignity_matrix_26.json")
			or FileAccess.file_exists(clean + "/archetypes_10.json")
			or FileAccess.file_exists(clean + "/rom_constraints.json")
		):
			chosen = clean
			use_primary = true
			break
		if FileAccess.file_exists(clean + "/templates_72.json") or FileAccess.file_exists(clean + "/taxonomy_4d.json"):
			chosen = clean
			use_primary = false
			break

	if chosen.is_empty():
		return get_motion_library_status()

	var cache_key: String = "%s|%s" % [chosen, "v7" if use_primary else "legacy"]
	if _shared_library_cache.has(cache_key):
		var cached: Dictionary = _shared_library_cache[cache_key] as Dictionary
		_apply_parsed_library_bundle(cached)
		_sync_clade_and_archetype_from_library()
		return get_motion_library_status()

	var raw_templates: Dictionary = _read_json_dict(chosen + ("/motion_templates_72.json" if use_primary else "/templates_72.json"))
	if raw_templates.is_empty() and use_primary:
		raw_templates = _read_json_dict(chosen + "/templates_72.json")
	var raw_taxonomy: Dictionary = _read_json_dict(chosen + ("/clade_dignity_matrix_26.json" if use_primary else "/taxonomy_4d.json"))
	if raw_taxonomy.is_empty() and use_primary:
		raw_taxonomy = _read_json_dict(chosen + "/taxonomy_4d.json")
	var raw_rom: Dictionary = _read_json_dict(chosen + ("/rom_constraints.json" if use_primary else "/rom_limits.json"))
	if raw_rom.is_empty() and use_primary:
		raw_rom = _read_json_dict(chosen + "/rom_limits.json")
	var raw_archetypes: Dictionary = _read_json_dict(chosen + ("/archetypes_10.json" if use_primary else "/archetypes.json"))
	if raw_archetypes.is_empty() and use_primary:
		raw_archetypes = _read_json_dict(chosen + "/archetypes.json")

	var canonical_source: String = "data/motion_library" if (chosen == "res://data/motion_library" or chosen == "res://../data/motion_library") else chosen
	var bundle: Dictionary = _normalize_library_bundle(canonical_source, raw_templates, raw_taxonomy, raw_rom, raw_archetypes)
	if bool(bundle.get("loaded", false)):
		_shared_library_cache[cache_key] = bundle
	_apply_parsed_library_bundle(bundle)
	_rom_limit_cache.clear()
	_bone_rom_rad_cache.clear()
	_bone_rom_rad_flight_cache.clear()
	_sync_clade_and_archetype_from_library()
	return get_motion_library_status()


func set_motion_library_data(data: Dictionary) -> Dictionary:
	var raw_templates: Variant = data.get("templates", {})
	var raw_taxonomy: Variant = data.get("clade_dignity_matrix", data.get("taxonomy", {}))
	var raw_rom: Variant = data.get("rom_constraints", data.get("rom", {}))
	var raw_archetypes: Variant = data.get("archetypes", {})
	var source_name: String = str(data.get("source", "injected"))
	var bundle: Dictionary = _normalize_library_bundle(source_name, raw_templates, raw_taxonomy, raw_rom, raw_archetypes)
	_apply_parsed_library_bundle(bundle)
	_rom_limit_cache.clear()
	_bone_rom_rad_cache.clear()
	_bone_rom_rad_flight_cache.clear()
	_sync_clade_and_archetype_from_library()
	return get_motion_library_status()


func _normalize_library_bundle(
	source_name: String,
	raw_templates: Variant,
	raw_taxonomy: Variant,
	raw_rom: Variant,
	raw_archetypes: Variant
) -> Dictionary:
	var templates_map: Dictionary = {}
	var joint_aliases: Dictionary = {}
	var bend_contract: Dictionary = {}

	if raw_templates is Array:
		for item: Variant in raw_templates as Array:
			if item is Dictionary:
				var tid: String = str((item as Dictionary).get("id", "")).strip_edges().to_lower()
				if not tid.is_empty():
					templates_map[tid] = item
	elif raw_templates is Dictionary:
		var tdict: Dictionary = raw_templates as Dictionary
		if tdict.has("templates") and tdict["templates"] is Array:
			for item: Variant in tdict["templates"] as Array:
				if item is Dictionary:
					var tid: String = str((item as Dictionary).get("id", "")).strip_edges().to_lower()
					if not tid.is_empty():
						templates_map[tid] = item
		else:
			for k: Variant in tdict.keys():
				var v: Variant = tdict[k]
				if v is Dictionary:
					templates_map[str(k).strip_edges().to_lower()] = v
		if tdict.has("jointAliasTable") and tdict["jointAliasTable"] is Dictionary:
			joint_aliases = (tdict["jointAliasTable"] as Dictionary).duplicate(true)
		if tdict.has("bendSignContract") and tdict["bendSignContract"] is Dictionary:
			bend_contract = (tdict["bendSignContract"] as Dictionary).duplicate(true)

	var taxonomy_dict: Dictionary = {}
	var clades_map: Dictionary = {}
	var clades_sorted: Array = []
	if raw_taxonomy is Dictionary:
		taxonomy_dict = raw_taxonomy as Dictionary
		if taxonomy_dict.has("clades") and taxonomy_dict["clades"] is Array:
			for item: Variant in taxonomy_dict["clades"] as Array:
				if item is Dictionary:
					var cl: Dictionary = item as Dictionary
					var cid: String = str(cl.get("id", "")).strip_edges().to_lower()
					if not cid.is_empty():
						clades_map[cid] = cl
						clades_sorted.append(cl)
			clades_sorted.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
				return int(a.get("priority", 0)) > int(b.get("priority", 0))
			)

	var archetypes_map: Dictionary = {}
	if raw_archetypes is Array:
		for item: Variant in raw_archetypes as Array:
			if item is Dictionary:
				var aid: String = str((item as Dictionary).get("id", "")).strip_edges().to_lower()
				if not aid.is_empty():
					archetypes_map[aid] = item
	elif raw_archetypes is Dictionary:
		var adict: Dictionary = raw_archetypes as Dictionary
		if adict.has("archetypes") and adict["archetypes"] is Array:
			for item: Variant in adict["archetypes"] as Array:
				if item is Dictionary:
					var aid: String = str((item as Dictionary).get("id", "")).strip_edges().to_lower()
					if not aid.is_empty():
						archetypes_map[aid] = item
		else:
			for k: Variant in adict.keys():
				var v: Variant = adict[k]
				if v is Dictionary:
					archetypes_map[str(k).strip_edges().to_lower()] = v
		if adict.has("conventions") and adict["conventions"] is Dictionary:
			var conv: Dictionary = adict["conventions"] as Dictionary
			if joint_aliases.is_empty() and conv.has("jointAliasTable") and conv["jointAliasTable"] is Dictionary:
				joint_aliases = (conv["jointAliasTable"] as Dictionary).duplicate(true)
			if bend_contract.is_empty() and conv.has("bendSignContract") and conv["bendSignContract"] is Dictionary:
				bend_contract = (conv["bendSignContract"] as Dictionary).duplicate(true)

	var rom_joints: Dictionary = {}
	var rom_overrides: Dictionary = {}
	if raw_rom is Dictionary:
		var rdict: Dictionary = raw_rom as Dictionary
		if rdict.has("joints") and rdict["joints"] is Dictionary:
			rom_joints = rdict["joints"] as Dictionary
		else:
			for k: Variant in rdict.keys():
				var v: Variant = rdict[k]
				if v is Dictionary and (v as Dictionary).has("rx"):
					rom_joints[str(k)] = v
		if rdict.has("perArchetypeOverrides") and rdict["perArchetypeOverrides"] is Dictionary:
			rom_overrides = rdict["perArchetypeOverrides"] as Dictionary
		if joint_aliases.is_empty() and rdict.has("jointAliasTable") and rdict["jointAliasTable"] is Dictionary:
			joint_aliases = (rdict["jointAliasTable"] as Dictionary).duplicate(true)
		if bend_contract.is_empty() and rdict.has("bendSignContract") and rdict["bendSignContract"] is Dictionary:
			bend_contract = (rdict["bendSignContract"] as Dictionary).duplicate(true)

	var loaded: bool = not (templates_map.is_empty() and clades_map.is_empty() and taxonomy_dict.is_empty())
	return {
		"loaded": loaded,
		"source": source_name if loaded else "builtin",
		"templates": templates_map,
		"taxonomy": taxonomy_dict,
		"clades": clades_map,
		"clades_sorted": clades_sorted,
		"rom_joints": rom_joints,
		"rom_overrides": rom_overrides,
		"archetypes": archetypes_map,
		"joint_aliases": joint_aliases,
		"bend_contract": bend_contract,
	}


func _apply_parsed_library_bundle(bundle: Dictionary) -> void:
	_motion_library_loaded = bool(bundle.get("loaded", false))
	_motion_library_source = str(bundle.get("source", "builtin")) if _motion_library_loaded else "builtin"
	_motion_library_templates = bundle.get("templates", {}) as Dictionary
	_motion_library_taxonomy = bundle.get("taxonomy", {}) as Dictionary
	_motion_library_clades = bundle.get("clades", {}) as Dictionary
	_motion_library_clades_sorted = bundle.get("clades_sorted", []) as Array
	_motion_library_rom_joints = bundle.get("rom_joints", {}) as Dictionary
	_motion_library_rom = _motion_library_rom_joints
	_motion_library_rom_overrides = bundle.get("rom_overrides", {}) as Dictionary
	_motion_library_archetypes = bundle.get("archetypes", {}) as Dictionary
	_motion_library_joint_aliases = bundle.get("joint_aliases", {}) as Dictionary
	_motion_library_bend_sign_contract = bundle.get("bend_contract", {}) as Dictionary


func has_motion_library_template(template_id: String) -> bool:
	return _motion_library_templates.has(template_id.strip_edges().to_lower())


func get_motion_library_status() -> Dictionary:
	return {
		"source": _motion_library_source,
		"loaded": _motion_library_loaded,
		"templates_loaded": _motion_library_templates.size(),
		"clades_loaded": _motion_library_clades.size(),
		"archetypes_loaded": _motion_library_archetypes.size(),
		"rom_joints_loaded": _motion_library_rom_joints.size(),
		"using_builtin_fallback": not _motion_library_loaded,
	}


func get_motion_library_info() -> Dictionary:
	return {
		"loaded": _motion_library_loaded,
		"source": _motion_library_source,
		"using_builtin_fallback": not _motion_library_loaded,
		"templates_loaded": _motion_library_templates.size(),
		"clades_loaded": _motion_library_clades.size(),
		"archetypes_loaded": _motion_library_archetypes.size(),
		"rom_joints_loaded": _motion_library_rom_joints.size(),
		"template_count": _motion_library_templates.size(),
		"taxonomy_keys": _motion_library_taxonomy.size(),
		"rom_keys": _motion_library_rom_joints.size(),
		"archetype_count": _motion_library_archetypes.size(),
	}


func get_motion_template_ids() -> PackedStringArray:
	var out := PackedStringArray()
	for k: Variant in _motion_library_templates.keys():
		out.append(str(k))
	out.sort()
	return out


func resolve_canonical_template_id(action_id: String) -> String:
	var clean: String = action_id.strip_edges().to_lower()
	if _motion_library_templates.has(clean):
		return clean
	if _MOTION_LIBRARY_LEGACY_TO_CANONICAL.has(clean):
		return str(_MOTION_LIBRARY_LEGACY_TO_CANONICAL[clean])
	return clean


func resolve_clade(family_or_id: String = "") -> String:
	var subject: String = family_or_id.strip_edges().to_lower()
	if subject.is_empty():
		subject = _family_id.strip_edges().to_lower()
	if _motion_library_clades.is_empty():
		return _resolved_clade_id if not _resolved_clade_id.is_empty() else "humanoid"
	if _motion_library_clades.has(subject):
		return subject

	if not subject.is_empty():
		for cl_var: Variant in _motion_library_clades_sorted:
			var cl: Dictionary = cl_var as Dictionary
			var matched: bool = false
			var mpats: Variant = cl.get("matchPatterns", [])
			if mpats is Array:
				for pat_v: Variant in mpats as Array:
					var re := RegEx.new()
					if re.compile("(?i)" + str(pat_v)) == OK and re.search(subject) != null:
						matched = true
						break
			if not matched:
				continue
			var excluded: bool = false
			var epats: Variant = cl.get("excludePatterns", [])
			if epats is Array:
				for pat_v: Variant in epats as Array:
					var re := RegEx.new()
					if re.compile("(?i)" + str(pat_v)) == OK and re.search(subject) != null:
						excluded = true
						break
			if not excluded:
				return str(cl.get("id", "humanoid")).strip_edges().to_lower()

	if _CLADE_SHORTHAND_ALIASES.has(subject):
		var mapped: String = str(_CLADE_SHORTHAND_ALIASES[subject])
		if _motion_library_clades.has(mapped):
			return mapped

	var tokens: PackedStringArray = subject.replace("-", "_").split("_", false)
	for tok: String in tokens:
		if _CLADE_SHORTHAND_ALIASES.has(tok):
			var mapped_tok: String = str(_CLADE_SHORTHAND_ALIASES[tok])
			if _motion_library_clades.has(mapped_tok):
				return mapped_tok

	var arch_l: String = _archetype.strip_edges().to_lower()
	if arch_l in ["avian", "avian_winged", "avian_percher_and_raptor"]:
		return "poultry_waterfowl_songbird"
	if arch_l in ["winged_drake", "draconic_winged_apex"]:
		return "dragon"
	if arch_l in ["slime_elemental", "floating_ethereal", "amorphous_slime"]:
		return "amorphous_slime_elemental"
	if arch_l in ["aquatic", "aquatic_swimmer"]:
		return "aquatic_swimmer"
	if arch_l in ["crustacean_arachnid", "arachnid_multileg"]:
		return "arachnid_insect"
	if arch_l in ["serpentine", "serpentine_limbless"]:
		return "draconic_wyrm_serpent"
	if arch_l in ["ungulate_quadruped"]:
		return "deer_cervid"
	if arch_l in ["quadruped", "digitigrade_predator"]:
		return "wolf_canid"
	return "humanoid"


func get_clade_profile(family_or_id: String = "") -> Dictionary:
	var cid: String = resolve_clade(family_or_id)
	if _motion_library_clades.has(cid):
		return (_motion_library_clades[cid] as Dictionary).duplicate(true)
	return {}


func get_archetype_config(archetype_override: String = "") -> Dictionary:
	var aid: String = archetype_override.strip_edges().to_lower()
	if aid.is_empty():
		aid = _resolved_archetype_id
	if _motion_library_archetypes.has(aid):
		return (_motion_library_archetypes[aid] as Dictionary).duplicate(true)
	return {}


func get_allowed_templates(family_or_id: String = "") -> PackedStringArray:
	var out := PackedStringArray()
	var profile: Dictionary = get_clade_profile(family_or_id)
	if profile.is_empty():
		return out
	var hard_bans: Dictionary = {}
	for hb: Variant in profile.get("hardBan", []) as Array:
		hard_bans[str(hb).strip_edges().to_lower()] = true
	for wl: Variant in profile.get("whitelist", []) as Array:
		var tid: String = str(wl).strip_edges().to_lower()
		if not tid.is_empty() and not hard_bans.has(tid):
			out.append(tid)
	return out


func is_action_hard_banned_for_clade(action_id: String, family_or_id: String = "") -> bool:
	var profile: Dictionary = get_clade_profile(family_or_id)
	if profile.is_empty():
		return false
	var raw_id: String = action_id.strip_edges().to_lower()
	var canon_id: String = resolve_canonical_template_id(raw_id)
	var hard_ban_raw: Variant = profile.get("hardBan", [])
	if hard_ban_raw is Array:
		for item: Variant in hard_ban_raw as Array:
			var ban_k: String = str(item).strip_edges().to_lower()
			if ban_k == raw_id or ban_k == canon_id:
				return true
	return false


func is_action_allowed_for_clade(action_id: String, family_or_id: String = "") -> bool:
	var profile: Dictionary = get_clade_profile(family_or_id)
	if profile.is_empty():
		return true
	if is_action_hard_banned_for_clade(action_id, family_or_id):
		return false
	var raw_id: String = action_id.strip_edges().to_lower()
	var canon_id: String = resolve_canonical_template_id(raw_id)
	if _motion_library_templates.has(canon_id):
		var wl_raw: Variant = profile.get("whitelist", [])
		if wl_raw is Array and not (wl_raw as Array).is_empty():
			for item: Variant in wl_raw as Array:
				if str(item).strip_edges().to_lower() == canon_id:
					return true
			return false
	return true


func was_last_cue_blocked() -> bool:
	return _last_cue_blocked


func get_last_block_reason() -> String:
	return _last_block_reason


func _sync_clade_and_archetype_from_library() -> void:
	if _motion_library_clades.is_empty():
		return
	var cid: String = resolve_clade(_family_id)
	_resolved_clade_id = cid
	var cl: Dictionary = _motion_library_clades.get(cid, {}) as Dictionary
	_resolved_archetype_id = str(cl.get("archetype", _resolved_archetype_id)).strip_edges().to_lower()
	_resolved_dignity_tier = str(cl.get("dignityTier", "")).strip_edges()
	_resolved_intelligence_tier = str(cl.get("intelligenceTier", "")).strip_edges()
	if _resolved_archetype_id.is_empty():
		_resolved_archetype_id = _map_runtime_archetype_to_library_archetype(_archetype)


func _map_runtime_archetype_to_library_archetype(arch: String) -> String:
	var a: String = arch.strip_edges().to_lower()
	if _motion_library_archetypes.has(a):
		return a
	match a:
		"avian", "avian_winged":
			return "avian_percher_and_raptor"
		"winged_drake":
			return "draconic_winged_apex"
		"quadruped":
			return "digitigrade_predator"
		"crustacean_arachnid", "arachnid":
			return "arachnid_multileg"
		"serpentine", "serpentine_aquatic":
			return "serpentine_limbless"
		"aquatic":
			return "aquatic_swimmer"
		"slime_elemental", "floating_ethereal":
			return "amorphous_slime"
		"biped":
			return "heavy_biped" if _mass_scale >= 1.35 else "agile_biped"
		_:
			return "agile_biped"


func _resolve_archetype_bend_sign(arch_id: String, joint_name: String = "") -> float:
	var aid: String = arch_id.strip_edges().to_lower()
	if aid.is_empty():
		aid = _resolved_archetype_id
	if _motion_library_archetypes.has(aid):
		var arch: Dictionary = _motion_library_archetypes[aid] as Dictionary
		if arch.has("bendSign"):
			return 1.0 if float(arch["bendSign"]) >= 0.0 else -1.0
		if arch.has("bendSignByPair") and arch["bendSignByPair"] is Dictionary:
			var by_pair: Dictionary = arch["bendSignByPair"] as Dictionary
			var jl: String = joint_name.to_lower()
			if jl.contains("fl") or jl.contains("fr") or jl.contains("fore"):
				if by_pair.has("fore"):
					return 1.0 if float(by_pair["fore"]) >= 0.0 else -1.0
			if by_pair.has("hind"):
				return 1.0 if float(by_pair["hind"]) >= 0.0 else -1.0
	if aid in ["avian_percher_and_raptor", "digitigrade_predator"]:
		return -1.0
	return 1.0


func _normalize_joint_alias_key(joint_or_bone: String) -> String:
	var raw: String = joint_or_bone.strip_edges()
	if _motion_library_joint_aliases.has(raw):
		return raw
	var low: String = raw.to_lower()
	if _motion_library_joint_aliases.has(low):
		return low
	match low:
		"chest":
			return "torso"
		"beak_lower":
			return "jaw"
		"ear_l", "ear_r":
			return "ear"
		"arm_l_upper", "upperarm.l", "arm_l":
			return "arm_L"
		"arm_r_upper", "upperarm.r", "arm_r":
			return "arm_R"
		"arm_l_lower", "forearm.l", "forearm_l":
			return "forearm_L"
		"arm_r_lower", "forearm.r", "forearm_r":
			return "forearm_R"
		"leg_l_upper", "thigh.l", "leg_l":
			return "leg_L"
		"leg_r_upper", "thigh.r", "leg_r":
			return "leg_R"
		"leg_fl_upper", "leg_fl":
			return "leg_FL"
		"leg_fr_upper", "leg_fr":
			return "leg_FR"
		"leg_bl_upper", "leg_bl":
			return "leg_BL"
		"leg_br_upper", "leg_br":
			return "leg_BR"
		"leg_l_lower", "leg_fl_lower", "leg_bl_lower", "shin.l", "knee_l":
			return "knee_L"
		"leg_r_lower", "leg_fr_lower", "leg_br_lower", "shin.r", "knee_r":
			return "knee_R"
		"foot_l", "foot.l", "paw_l", "paw_fl", "paw_bl", "hoof_fl", "hoof_bl":
			return "foot_L"
		"foot_r", "foot.r", "paw_r", "paw_fr", "paw_br", "hoof_fr", "hoof_br":
			return "foot_R"
		"wing_l_shoulder", "wing_l":
			return "wing_L"
		"wing_r_shoulder", "wing_r":
			return "wing_R"
		"wing_l_inner", "wing_l_elbow", "wing_elbow_l":
			return "wing_elbow_L"
		"wing_r_inner", "wing_r_elbow", "wing_elbow_r":
			return "wing_elbow_R"
		"wing_l_wrist", "wing_l_outer", "wing_l_tip", "wing_wrist_l":
			return "wing_wrist_L"
		"wing_r_wrist", "wing_r_outer", "wing_r_tip", "wing_wrist_r":
			return "wing_wrist_R"
		"pincer_l":
			return "pincer_L"
		"pincer_r":
			return "pincer_R"
		"fin_l":
			return "fin_L"
		"fin_r":
			return "fin_R"
		_:
			if low.begins_with("neck"):
				return "neck"
			if low.begins_with("spine") or low.begins_with("segment_"):
				return "spine"
			if low.begins_with("tail"):
				return "tail_0"
			if low.begins_with("tentacle"):
				return "tentacle_0"
			if low.begins_with("leg_l_") and low.ends_with("_upper"):
				return "leg_L"
			if low.begins_with("leg_r_") and low.ends_with("_upper"):
				return "leg_R"
			if low.begins_with("leg_l_") and low.ends_with("_lower"):
				return "knee_L"
			if low.begins_with("leg_r_") and low.ends_with("_lower"):
				return "knee_R"
			return raw


func _resolve_rom_limit(joint_or_bone: String, archetype_id: String = "", bend_sign_override: float = 0.0) -> Dictionary:
	if _motion_library_rom_joints.is_empty():
		return {}
	var aid: String = archetype_id.strip_edges().to_lower()
	if aid.is_empty():
		aid = _resolved_archetype_id if not _resolved_archetype_id.is_empty() else _map_runtime_archetype_to_library_archetype(_archetype)
	var bsign_tag: int = 1 if bend_sign_override > 0.5 else (-1 if bend_sign_override < -0.5 else 0)
	var cache_k: String = "%s|%s|%d" % [joint_or_bone, aid, bsign_tag]
	var cached_v: Variant = _rom_limit_cache.get(cache_k, null)
	if cached_v is Dictionary:
		return cached_v as Dictionary

	var alias_key: String = _normalize_joint_alias_key(joint_or_bone)
	var alias_info: Dictionary = _motion_library_joint_aliases.get(alias_key, {}) as Dictionary
	var rom_key: String = str(alias_info.get("romKey", "")).strip_edges()
	var side: String = str(alias_info.get("side", "C")).strip_edges().to_upper()
	if rom_key.is_empty():
		if _motion_library_rom_joints.has(alias_key):
			rom_key = alias_key
		else:
			_rom_limit_cache[cache_k] = {}
			return {}
	if rom_key == "core":
		_rom_limit_cache[cache_k] = {}
		return {}

	if alias_info.has("digitigradeRomKey"):
		var bsign: float = bend_sign_override
		if absf(bsign) < 0.5:
			bsign = _resolve_archetype_bend_sign(aid, joint_or_bone)
		if bsign < 0.0:
			rom_key = str(alias_info["digitigradeRomKey"])

	var base_lim: Dictionary = _motion_library_rom_joints.get(rom_key, {}) as Dictionary
	if base_lim.is_empty():
		_rom_limit_cache[cache_k] = {}
		return {}

	var merged: Dictionary = base_lim.duplicate(true)
	var has_override: bool = false
	if _motion_library_rom_overrides.has(aid):
		var arch_ov: Dictionary = _motion_library_rom_overrides[aid] as Dictionary
		if arch_ov.has(rom_key) and arch_ov[rom_key] is Dictionary:
			var ov: Dictionary = arch_ov[rom_key] as Dictionary
			has_override = true
			for ok_key: Variant in ov.keys():
				merged[ok_key] = ov[ok_key]
			# When perArchetypeOverrides widens rx/ry without defining bend, do not apply narrower base bend cone.
			if not ov.has("bend"):
				merged.erase("bend")

	merged["_rom_key"] = rom_key
	merged["_side"] = side
	merged["_has_override"] = has_override
	_rom_limit_cache[cache_k] = merged
	return merged


func clamp_joint_angles_deg(
	joint_or_bone: String,
	rx_deg: float,
	ry_deg: float,
	rz_deg: float,
	archetype_id: String = "",
	is_flight: bool = false,
	bend_sign_override: float = 0.0
) -> Vector3:
	var lim: Dictionary = _resolve_rom_limit(joint_or_bone, archetype_id, bend_sign_override)
	if lim.is_empty():
		return Vector3(rx_deg, ry_deg, rz_deg)

	var rx: float = rx_deg
	var ry: float = ry_deg
	var rz: float = rz_deg
	var rom_key: String = str(lim.get("_rom_key", ""))
	var side: String = str(lim.get("_side", "C"))

	if lim.has("rx") and lim["rx"] is Array and (lim["rx"] as Array).size() >= 2:
		var r_rx: Array = lim["rx"] as Array
		rx = clampf(rx, float(r_rx[0]), float(r_rx[1]))
	if lim.has("ry") and lim["ry"] is Array and (lim["ry"] as Array).size() >= 2:
		var r_ry: Array = lim["ry"] as Array
		ry = clampf(ry, float(r_ry[0]), float(r_ry[1]))

	var rz_range: Variant = null
	if rom_key == "wing_wrist_outer":
		if is_flight and lim.has("rz_flight"):
			rz_range = lim["rz_flight"]
		elif not is_flight and lim.has("rz_idle"):
			rz_range = lim["rz_idle"]
	if rz_range == null:
		if side == "L" and lim.has("rz_L"):
			rz_range = lim["rz_L"]
		elif side == "R" and lim.has("rz_R"):
			rz_range = lim["rz_R"]
		elif lim.has("rz"):
			rz_range = lim["rz"]
	if rz_range is Array and (rz_range as Array).size() >= 2:
		var r_rz: Array = rz_range as Array
		rz = clampf(rz, float(r_rz[0]), float(r_rz[1]))

	var ulock: String = str(lim.get("unidirectionalLock", ""))
	if ulock == "positive_only":
		if rom_key == "wing_elbow":
			rz = maxf(rz, 0.0)
		else:
			rx = maxf(rx, 0.0)
	elif ulock == "negative_only":
		if rom_key == "wing_elbow":
			rz = minf(rz, 0.0)
		else:
			rx = minf(rx, 0.0)

	if lim.has("bend"):
		var bend_lim: float = float(lim["bend"])
		if bend_lim > 0.0 and bend_lim < 90.0:
			var mag: float = sqrt(rx * rx + ry * ry)
			if mag > bend_lim:
				var sc: float = bend_lim / mag
				rx *= sc
				ry *= sc

	return Vector3(rx, ry, rz)


func check_pose_rom_violations(
	joint_eulers_deg: Dictionary,
	archetype_id: String = "",
	is_flight: bool = false,
	tolerance_deg: float = 0.05
) -> Array[Dictionary]:
	var violations: Array[Dictionary] = []
	for jkey: Variant in joint_eulers_deg.keys():
		var jname: String = str(jkey)
		var vec: Vector3 = joint_eulers_deg[jkey] as Vector3
		var bsign: float = 0.0
		var low_j: String = jname.to_lower()
		if low_j.contains("knee") or low_j.ends_with("_lower"):
			var lid: String = "L" if low_j.contains("_l") else ("R" if low_j.contains("_r") else "")
			if not lid.is_empty() and _leg_bend_signs.has(lid):
				bsign = float(_leg_bend_signs[lid])
		var clamped: Vector3 = clamp_joint_angles_deg(jname, vec.x, vec.y, vec.z, archetype_id, is_flight, bsign)
		if (
			absf(vec.x - clamped.x) > tolerance_deg
			or absf(vec.y - clamped.y) > tolerance_deg
			or absf(vec.z - clamped.z) > tolerance_deg
		):
			violations.append({
				"joint": jname,
				"actual_deg": vec,
				"clamped_deg": clamped,
				"archetype": archetype_id if not archetype_id.is_empty() else _resolved_archetype_id,
			})
	return violations


func _sample_keyframe_channel(keyframes: Variant, u: float) -> float:
	if not (keyframes is Array):
		return 0.0
	var arr: Array = keyframes as Array
	var n: int = arr.size()
	if n == 0:
		return 0.0
	var first_pair: Array = arr[0] as Array
	if n == 1 or u <= float(first_pair[0]):
		return float(first_pair[1])
	var last_pair: Array = arr[n - 1] as Array
	if u >= float(last_pair[0]):
		return float(last_pair[1])
	for i: int in range(n - 1):
		var p0: Array = arr[i] as Array
		var p1: Array = arr[i + 1] as Array
		var t0: float = float(p0[0])
		var t1: float = float(p1[0])
		if u >= t0 and u <= t1:
			var span: float = t1 - t0
			if span <= 1e-6:
				return float(p1[1])
			var alpha: float = (u - t0) / span
			return lerpf(float(p0[1]), float(p1[1]), alpha)
	return float(last_pair[1])


func _is_flight_template(template_id: String) -> bool:
	var tid: String = template_id.strip_edges().to_lower()
	return tid in ["takeoff_thrust", "fly_flap", "fly_glide", "land_flare", "soar_hover_intimidate", "raptor_talon_dive", "takeoff", "fly", "land", "flock_dart"]


func sample_motion_template(template_id: String, normalized_u: float, intensity: float = 1.0) -> Dictionary:
	var tid: String = template_id.strip_edges().to_lower()
	if not _motion_library_templates.has(tid):
		return {}
	var tpl: Dictionary = _motion_library_templates[tid] as Dictionary
	if not (tpl.has("channels") and tpl["channels"] is Dictionary):
		return {}
	var channels: Dictionary = tpl["channels"] as Dictionary
	var u: float = clampf(normalized_u, 0.0, 1.0)
	var inten: float = clampf(intensity, 0.05, 1.50)
	var arch_id: String = _resolved_archetype_id if not _resolved_archetype_id.is_empty() else _map_runtime_archetype_to_library_archetype(_archetype)
	var is_flight: bool = _is_flight_template(tid)
	var joint_deg: Dictionary = {}
	var joint_rad: Dictionary = {}
	var joint_trans: Dictionary = {}
	var joint_scale: Dictionary = {}

	for jname_v: Variant in channels.keys():
		var jname: String = str(jname_v)
		var ch: Dictionary = channels[jname_v] as Dictionary
		var rx_deg: float = _sample_keyframe_channel(ch.get("rx", []), u) * inten if ch.has("rx") else 0.0
		var ry_deg: float = _sample_keyframe_channel(ch.get("ry", []), u) * inten if ch.has("ry") else 0.0
		var rz_deg: float = _sample_keyframe_channel(ch.get("rz", []), u) * inten if ch.has("rz") else 0.0

		var bsign: float = 0.0
		if jname == "knee_L" or jname == "knee_R":
			var side_id: String = "L" if jname == "knee_L" else "R"
			bsign = float(_leg_bend_signs[side_id]) if _leg_bend_signs.has(side_id) else _resolve_archetype_bend_sign(arch_id, jname)
			rx_deg = bsign * absf(rx_deg)

		var clamped_deg: Vector3 = clamp_joint_angles_deg(jname, rx_deg, ry_deg, rz_deg, arch_id, is_flight, bsign)
		joint_deg[jname] = clamped_deg
		joint_rad[jname] = Vector3(deg_to_rad(clamped_deg.x), deg_to_rad(clamped_deg.y), deg_to_rad(clamped_deg.z))

		if ch.has("tx") or ch.has("ty") or ch.has("tz"):
			var tx: float = _sample_keyframe_channel(ch.get("tx", []), u) * inten if ch.has("tx") else 0.0
			var ty: float = _sample_keyframe_channel(ch.get("ty", []), u) * inten if ch.has("ty") else 0.0
			var tz: float = _sample_keyframe_channel(ch.get("tz", []), u) * inten if ch.has("tz") else 0.0
			joint_trans[jname] = Vector3(tx, ty, tz)

		if ch.has("sx") or ch.has("sy") or ch.has("sz"):
			var sx: float = _sample_keyframe_channel(ch.get("sx", []), u) if ch.has("sx") else 1.0
			var sy: float = _sample_keyframe_channel(ch.get("sy", []), u) if ch.has("sy") else 1.0
			var sz: float = _sample_keyframe_channel(ch.get("sz", []), u) if ch.has("sz") else 1.0
			joint_scale[jname] = Vector3(sx, sy, sz)

	var violations: Array[Dictionary] = check_pose_rom_violations(joint_deg, arch_id, is_flight)
	return {
		"template_id": tid,
		"u": u,
		"clade_id": _resolved_clade_id,
		"archetype_id": arch_id,
		"dignity_tier": _resolved_dignity_tier,
		"duration_sec": float(tpl.get("durationSec", 1.2)),
		"loop": bool(tpl.get("loop", true)),
		"joint_eulers_deg": joint_deg,
		"joint_eulers_rad": joint_rad,
		"joint_translations": joint_trans,
		"joint_scales": joint_scale,
		"rom_violations": violations,
	}


func _read_json_dict(file_path: String) -> Dictionary:
	if not FileAccess.file_exists(file_path):
		return {}
	var txt: String = FileAccess.get_file_as_string(file_path)
	if txt.is_empty():
		return {}
	var parsed: Variant = JSON.parse_string(txt)
	return parsed as Dictionary if parsed is Dictionary else {}


func _process(delta: float) -> void:
	if auto_step and _target_root != null and is_instance_valid(_target_root):
		step_animation(delta)


func bind_target(target_root: Node3D) -> void:
	_target_root = target_root
	_skeleton = null
	_bone_indices.clear()
	_part_nodes.clear()
	_clear_skeleton_groups()
	_applied_bone_eulers.clear()
	_context_family_synced = false
	_cached_stride_prim = ""
	_cached_stride_family = ""
	_cached_max_stride_family = ""
	_eye_traits_family = ""
	_v2_gait_phase = 0.0
	_rom_limit_cache.clear()
	_bone_rom_rad_cache.clear()
	_bone_rom_rad_flight_cache.clear()
	_bone_rest_quat_cache.clear()
	_bone_bend_sign_cache.clear()
	_has_explicit_dimensions = false
	_cue_has_weapon_id = false
	_cue_has_combat_set = false
	_cue_weapon_id = ""
	_cue_combat_set = ""
	_active_weapon_id = ""
	_active_combat_set = ""
	_active_monster_weapon_variant_id = ""
	if _target_root == null:
		return

	_base_root_pos = _target_root.position
	_base_root_rot = _target_root.rotation

	if _target_root.has_meta("archetype"):
		_archetype = str(_target_root.get_meta("archetype")).strip_edges().to_lower()
	if _target_root.has_meta("family_id"):
		_family_id = str(_target_root.get_meta("family_id")).strip_edges().to_lower()
	if _target_root.has_meta("attack_style"):
		_attack_style = str(_target_root.get_meta("attack_style")).strip_edges().to_lower()
	if _target_root.has_meta("wing_bind"):
		_wing_bind = str(_target_root.get_meta("wing_bind")).strip_edges().to_lower()

	_skeleton = _find_skeleton(_target_root)
	if _skeleton != null:
		_discover_skeleton(_skeleton)
	_cache_part_nodes(_target_root)
	_measure_body_dimensions(_target_root)
	_sync_clade_and_archetype_from_library()
	_infer_all_leg_bend_signs()
	_recompute_mass_scale()
	_sync_active_monster_weapon_context()

	_bound_shader_materials.clear()
	_cache_shader_materials(_target_root)

	# Capture immutable Motion v2 bind pose for BOTH Skeleton3D and hierarchical Node3D rigs.
	var topo_hint: String = _resolve_v2_topology_id(_v2_profile_id if not _v2_profile_id.is_empty() else _family_id)
	_capture_v2_bind_pose(_target_root, topo_hint)


func set_creature_context(family_id: String, ambient_light: float = 0.75, alertness: float = 0.20) -> void:
	var next_fam: String = family_id.strip_edges().to_lower()
	_ambient_light = clampf(ambient_light, 0.0, 1.0)
	_alertness = clampf(alertness, 0.0, 1.0)
	if _context_family_synced and next_fam == _family_id:
		return
	_family_id = next_fam
	_context_family_synced = true
	_cached_stride_prim = ""
	_cached_stride_family = ""
	_cached_max_stride_family = ""
	_rom_limit_cache.clear()
	_bone_rom_rad_cache.clear()
	_bone_rom_rad_flight_cache.clear()
	_bone_bend_sign_cache.clear()
	var defaults: Dictionary = _resolve_family_defaults(_family_id)
	_archetype = str(defaults["archetype"])
	_attack_style = str(defaults["attack_style"])
	if not _has_explicit_dimensions and (_skeleton == null or _skeleton.get_bone_count() < 3):
		_body_height_m = float(defaults["height_m"])
		_body_length_m = float(defaults["length_m"])
	_sync_clade_and_archetype_from_library()
	_infer_all_leg_bend_signs()
	_recompute_mass_scale()
	_sync_active_monster_weapon_context()


func set_archetype_context(
	archetype: String,
	attack_style: String = "",
	body_height_m: float = 0.0,
	body_length_m: float = 0.0,
	wing_bind: String = ""
) -> void:
	if not archetype.strip_edges().is_empty():
		_archetype = archetype.strip_edges().to_lower()
	if not attack_style.strip_edges().is_empty():
		_attack_style = attack_style.strip_edges().to_lower()
	if body_height_m > 0.0:
		_body_height_m = maxf(0.08, body_height_m)
		_has_explicit_dimensions = true
	if body_length_m > 0.0:
		_body_length_m = maxf(0.08, body_length_m)
		_has_explicit_dimensions = true
	if not wing_bind.strip_edges().is_empty():
		_wing_bind = wing_bind.strip_edges().to_lower()
	if _motion_library_archetypes.has(_archetype):
		_resolved_archetype_id = _archetype
	else:
		_sync_clade_and_archetype_from_library()
	_infer_all_leg_bend_signs()
	_recompute_mass_scale()
	_cached_stride_prim = ""
	_cached_stride_family = ""
	_cached_max_stride_family = ""
	_rom_limit_cache.clear()
	_bone_rom_rad_cache.clear()
	_bone_rom_rad_flight_cache.clear()
	_bone_bend_sign_cache.clear()


func set_leg_bend_sign(leg_id: String, bend_sign: float) -> void:
	var s: float = 1.0 if bend_sign >= 0.0 else -1.0
	_leg_bend_signs[leg_id] = s
	if _leg_chains.has(leg_id):
		var chain: Dictionary = _leg_chains[leg_id] as Dictionary
		chain["bend_sign"] = s
	_bone_bend_sign_cache.clear()
	_bone_rom_rad_cache.clear()
	_bone_rom_rad_flight_cache.clear()


func get_leg_bend_sign(leg_id: String) -> float:
	if _leg_bend_signs.has(leg_id):
		return float(_leg_bend_signs[leg_id])
	return _infer_leg_bend_sign_fallback(leg_id)


func get_bone_applied_euler(bone_name: String) -> Vector3:
	if _applied_bone_eulers.has(bone_name):
		return _applied_bone_eulers[bone_name] as Vector3
	if _v2_pose != null and _v2_pose.is_captured():
		var resolved_b: String = _v2_pose.resolve_bound_bone_name(bone_name)
		if not resolved_b.is_empty() and _applied_bone_eulers.has(resolved_b):
			return _applied_bone_eulers[resolved_b] as Vector3
	return Vector3.ZERO


func get_discovered_bones() -> PackedStringArray:
	var out := PackedStringArray()
	for k: Variant in _bone_indices.keys():
		out.append(str(k))
	out.sort()
	return out


func get_body_dimensions() -> Dictionary:
	return {
		"body_height_m": _body_height_m,
		"body_length_m": _body_length_m,
		"mass_scale": _mass_scale,
		"breath_hz": _breath_hz,
		"archetype": _archetype,
		"motion_library_archetype": _resolved_archetype_id,
		"clade_id": _resolved_clade_id,
		"dignity_tier": _resolved_dignity_tier,
		"intelligence_tier": _resolved_intelligence_tier,
		"attack_style": _attack_style,
		"wing_bind": _wing_bind,
	}


func get_attack_timing(style_override: String = "") -> Dictionary:
	_sync_active_monster_weapon_context()
	var style: String = style_override.strip_edges().to_lower()
	var variant_id: String = ""
	if style.is_empty():
		style = _attack_style
		variant_id = _active_monster_weapon_variant_id
	elif MONSTER_WEAPON_VARIANT_IDS.has(style):
		variant_id = style
	var kin: Dictionary = _attack_style_kinematics(style)
	var lunge_m: float = clampf(float(kin["lunge_frac"]) * _body_length_m, 0.02, 2.40)
	var drop_m: float = clampf(float(kin["drop_frac"]) * _body_height_m, 0.0, 0.14 * _body_height_m)
	if not variant_id.is_empty():
		var mv: Dictionary = get_monster_weapon_variant(variant_id)
		if not mv.is_empty():
			var td: Dictionary = mv.get("timingDefaultsMs", {}) as Dictionary
			var windup_v: float = clampf(float(td.get("windupMs", 240)) / 1000.0, 0.08, 1.85)
			var strike_v: float = clampf(float(td.get("activeMs", 160)) / 1000.0, 0.08, 0.80)
			var recovery_v: float = clampf(float(td.get("recoveryMs", 240)) / 1000.0, 0.10, 1.80)
			var cancel_v: float = clampf(
				float(td.get("cancelAfterMs", int((windup_v + strike_v + recovery_v * 0.6) * 1000.0))) / 1000.0,
				windup_v + strike_v,
				windup_v + strike_v + recovery_v
			)
			return {
				"attack_style": style,
				"monster_weapon_variant": variant_id,
				"cadence_scale": float(mv.get("cadenceScale", 1.0)),
				"mass_scale": _mass_scale,
				"windup_sec": windup_v,
				"strike_sec": strike_v,
				"recovery_sec": recovery_v,
				"cancel_after_sec": cancel_v,
				"total_sec": windup_v + strike_v + recovery_v,
				"lunge_m": lunge_m,
				"max_drop_m": drop_m,
			}
	var windup_sec: float = clampf(float(kin["windup"]) * _mass_scale, 0.14, 1.85)
	var strike_sec: float = clampf(float(kin["strike"]) * pow(_mass_scale, 0.65), 0.09, 0.70)
	var recovery_sec: float = clampf(float(kin["recovery"]) * _mass_scale, 0.18, 1.80)
	return {
		"attack_style": style,
		"mass_scale": _mass_scale,
		"windup_sec": windup_sec,
		"strike_sec": strike_sec,
		"recovery_sec": recovery_sec,
		"total_sec": windup_sec + strike_sec + recovery_sec,
		"lunge_m": lunge_m,
		"max_drop_m": drop_m,
	}


func used_generic_fallback() -> bool:
	return _used_generic_fallback


func has_explicit_primitive(prim: String) -> bool:
	var p: String = prim.strip_edges().to_lower()
	if ACTIVITY_MATRIX_PRIMITIVES.has(p) or CLADE_LIFE_CUES.has(p) or BOTW_CAMP_PRIMITIVES.has(p) or MONSTER_ECOLOGY_CUES.has(p) or SPECIES_AUTHENTIC_CLIPS.has(p) or EXPANSION_SPECIES_CLIPS.has(p):
		return true
	if p == "idle" or p == "walk" or p == "run" or p == "prowl" or p == "backstep":
		return true
	if p == "trot" or p == "gallop" or p == "crouch" or p == "sit" or p == "lie_down":
		return true
	if p == "swim" or p == "dive" or p == "surface" or p == "bank":
		return true
	if p == "takeoff" or p == "fly_flap" or p == "fly_glide" or p == "land" or p == "fly":
		return true
	if p == "roar" or p == "graze" or p == "hit_flinch" or p == "stagger" or p == "death":
		return true
	if p == "attack" or p.begins_with("attack_") or ATTACK_STYLES.has(p) or MONSTER_WEAPON_VARIANT_IDS.has(p):
		return true
	if p in [
		"forage", "drink", "howl", "sound_alarm_howl", "shake_water", "groom_shake_water",
		"quarrel", "contest_food", "haul", "haul_cargo", "charge", "nod_off", "deep_sleep",
		"celebrate_dance", "frustrated_stomp", "rout", "flee", "retreat",
		"croak", "throat_puff", "bellow", "intimidate",
		"tongue_lash", "tongue_snap_lunge", "snatch", "maul", "swipe",
		"wing_mantle", "smoke_exhale", "neck_coil_intimidate", "tail_lash", "roost_fold",
		"grazing_alert", "stotting_flee", "core_hum_idle", "hydraulic_brace", "gear_vent_steam",
		"root_anchor_sway", "spore_shriek_pulse", "fin_hover_idle", "tail_burst_dart",
		"lateral_scuttle", "pincer_wave_threat", "upright_sniff_alert",
	]:
		return true
	if _motion_library_templates.has(p):
		return true
	if _is_humanoid_topology() and HUMANOID_ACTION_MIRROR.has(p):
		return true
	return false


func transition_to_cue(cue: Dictionary, blend_sec: float = 0.25) -> bool:
	var prim: String = str(cue.get("primitive", cue.get("activity", "idle"))).strip_edges().to_lower()
	var prev_prim: String = _active_primitive
	var prev_phase: float = _phase
	var preserve_loco_phase: bool = (
		_is_locomotion_stride_primitive(prev_prim)
		and _is_locomotion_stride_primitive(prim)
		and str(cue.get("loop_mode", "loop")).strip_edges().to_lower() == "loop"
	)
	if _should_use_motion_v2(prim, cue) and not _v2_last_pre_ik_snapshot.is_empty():
		_v2_crossfade_from = _v2_last_pre_ik_snapshot.duplicate(true)
		_v2_crossfade_duration = clampf(blend_sec, 0.0, 1.5)
		_v2_crossfade_elapsed = 0.0
	if not _last_pose.is_empty():
		_prev_pose = _last_pose.duplicate(true)
		_blend_duration = clampf(blend_sec, 0.0, 1.5)
		_blend_elapsed = 0.0
	var ok: bool = apply_action_cue(cue)
	if ok and preserve_loco_phase:
		_phase = prev_phase
	return ok


func apply_action_cue_json(cue_json: String) -> bool:
	var parsed: Variant = JSON.parse_string(cue_json)
	if not (parsed is Dictionary):
		return false
	return apply_action_cue(parsed as Dictionary)


func apply_action_cue(cue: Dictionary) -> bool:
	var prim: String = str(cue.get("primitive", cue.get("activity", "idle"))).strip_edges().to_lower()
	if prim.is_empty():
		prim = "idle"
	var chan: String = _normalize_channel(str(cue.get("channel", "posture")))
	var inten: float = clampf(float(cue.get("intensity", 0.65)), 0.05, 1.50)
	var lmode: String = str(cue.get("loop_mode", "loop")).strip_edges().to_lower()
	if lmode.is_empty():
		lmode = "loop"

	_last_cue_blocked = false
	_last_block_reason = ""
	_cue_has_weapon_id = cue.has("weapon_id")
	_cue_weapon_id = str(cue.get("weapon_id", "")).strip_edges() if _cue_has_weapon_id else ""
	_cue_has_combat_set = cue.has("combat_set")
	_cue_combat_set = str(cue.get("combat_set", "")).strip_edges() if _cue_has_combat_set else ""
	_sync_active_monster_weapon_context(cue)

	if _should_use_motion_v2(prim, cue):
		_active_primitive = prim
		_active_channel = chan
		_active_intensity = inten
		_active_loop_mode = lmode
		_variant_seed = int(cue.get("variant_seed", 0))
		_phase = 0.0
		_action_elapsed = 0.0
		_used_generic_fallback = false
		_v2_active_action = prim
		_v2_active_context = _build_v2_context_from_cue(cue)
		return true

	if not _is_flee_primitive(prim) and _motion_library_loaded and not _motion_library_clades.is_empty() and not _family_id.is_empty():
		var is_canonical_tpl: bool = _motion_library_templates.has(prim)
		var enforce_here: bool = (
			is_canonical_tpl
			or strict_dignity_gating
			or bool(cue.get("strict_dignity", false))
			or _STRICT_DIGNITY_TIERS.has(_resolved_dignity_tier)
		)
		if enforce_here and is_action_hard_banned_for_clade(prim, _family_id):
			_last_cue_blocked = true
			_last_block_reason = "hardBan:%s:%s:%s" % [_resolved_clade_id, _resolved_dignity_tier, resolve_canonical_template_id(prim)]
			return false

	_active_primitive = prim
	_active_channel = chan
	_active_intensity = inten
	_active_loop_mode = lmode
	_variant_seed = int(cue.get("variant_seed", 0))
	_phase = float(posmod(_variant_seed, 31)) * 0.07
	_action_elapsed = 0.0
	_used_generic_fallback = false
	_v2_active_action = prim
	_v2_active_context = {}

	var tpos_raw: Variant = cue.get("target_pos", null)
	if tpos_raw is Array:
		var arr: Array = tpos_raw as Array
		if arr.size() >= 3:
			_active_target_pos = Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
			_has_target_pos = true
		else:
			_has_target_pos = false
	elif tpos_raw is Vector3:
		_active_target_pos = tpos_raw as Vector3
		_has_target_pos = true
	else:
		_has_target_pos = false

	return true


func set_locomotion_kinematics(
	ground_speed_mps: float,
	nominal_speed_mps: float = -1.0,
	yaw_rate_rad_s: float = 0.0
) -> void:
	var spd: float = maxf(0.0, ground_speed_mps) if is_finite(ground_speed_mps) else 0.0
	if nominal_speed_mps > 0.05 and is_finite(nominal_speed_mps):
		_nominal_locomotion_speed_mps = nominal_speed_mps
	if not _locomotion_speed_coupled:
		_smoothed_ground_speed_mps = spd
		_smoothed_turn_rate_rad_s = clampf(yaw_rate_rad_s, -6.0, 6.0) if is_finite(yaw_rate_rad_s) else 0.0
		_smoothed_stride_amp = _compute_target_stride_amp(spd, _nominal_locomotion_speed_mps)
	_locomotion_speed_coupled = true
	_target_ground_speed_mps = spd
	_target_turn_rate_rad_s = clampf(yaw_rate_rad_s, -6.0, 6.0) if is_finite(yaw_rate_rad_s) else 0.0


func set_locomotion_speed(ground_speed_mps: float, nominal_speed_mps: float = -1.0) -> void:
	set_locomotion_kinematics(ground_speed_mps, nominal_speed_mps, _target_turn_rate_rad_s)


func clear_locomotion_speed_coupling() -> void:
	_locomotion_speed_coupled = false
	_target_ground_speed_mps = 0.0
	_smoothed_ground_speed_mps = 0.0
	_target_turn_rate_rad_s = 0.0
	_smoothed_turn_rate_rad_s = 0.0
	_smoothed_stride_amp = 0.0
	_last_gait_tier = "idle"


func get_effective_stride_frequency_hz() -> float:
	return _last_effective_stride_hz


func get_coupled_ground_speed_mps() -> float:
	return _smoothed_ground_speed_mps


func get_effective_stride_amplitude_scale() -> float:
	return _smoothed_stride_amp


func get_effective_gait_tier() -> String:
	return _last_gait_tier


func get_nominal_gait_stride_length_m(prim: String = "") -> float:
	var p: String = prim.strip_edges().to_lower() if not prim.is_empty() else _active_primitive
	return _resolve_nominal_gait_stride_length_m(p)


func _resolve_nominal_gait_stride_length_m(prim: String) -> float:
	if prim == _cached_stride_prim and _family_id == _cached_stride_family and _cached_stride_len_m > 0.0:
		return _cached_stride_len_m
	var p: String = prim.strip_edges().to_lower()
	var clade: String = _resolved_clade_id if not _resolved_clade_id.is_empty() else _resolve_smooth_flee_clade()
	var fam: String = _family_id.to_lower()
	var base_walk_m: float = clampf(maxf(_body_length_m * 1.18, _body_height_m * 1.25), 0.55, 3.60)

	# Clade/family-authentic nominal walk/cruise stride lengths across all 17 clades / 49 families
	if _is_amphibian_context() or fam.contains("rabbit") or fam.contains("hare") or clade == "hopper" or clade == "amphibian_frog":
		base_walk_m = clampf(_body_length_m * 1.35, 0.58, 1.35)
	elif clade in ["arachnid_insect", "crustacean_crab", "arachnid", "multi_limb"] or _archetype == "crustacean_arachnid":
		base_walk_m = clampf(_body_length_m * 0.92, 0.48, 1.18)
	elif clade in ["aquatic_swimmer", "aquatic"] or _archetype in ["aquatic", "serpentine_aquatic"]:
		base_walk_m = clampf(_body_length_m * 1.28, 0.85, 2.20)
	elif clade in ["draconic_wyrm_serpent", "serpent"] or _archetype == "serpentine":
		base_walk_m = clampf(_body_length_m * 1.15, 0.95, 2.30)
	elif clade in ["poultry_waterfowl_songbird", "bird_raptor", "chiroptera_bat", "avian"] or _archetype == "avian_winged":
		var in_flight: bool = _AERIAL_FLIGHT_PRIMS.has(p)
		base_walk_m = clampf(_body_length_m * (1.85 if in_flight else 1.05), 0.72, 2.40)
	elif clade in ["amorphous_slime_elemental", "slime"] or _is_slime_context():
		base_walk_m = clampf(_body_length_m * 1.10, 0.72, 1.45)
	elif clade in ["ogre_troll", "construct_golem", "botanical_treant_mandrake", "dragon", "treant_golem"]:
		base_walk_m = clampf(maxf(_body_height_m * 1.15, _body_length_m * 1.25), 2.10, 4.10)
	elif clade in ["horse_cattle_swine", "bear_ursid"]:
		base_walk_m = clampf(maxf(_body_length_m * 1.22, 1.65), 1.55, 2.85)
	elif clade in ["deer_cervid", "wolf_canid", "cat_felid", "quadruped"]:
		base_walk_m = clampf(maxf(_body_length_m * 1.24, 1.35), 1.20, 2.35)
	elif clade in ["goblin"] or fam.contains("goblin") or fam.contains("kobold"):
		base_walk_m = clampf(_body_height_m * 0.96, 0.85, 1.30)
	elif clade in ["humanoid", "skeleton_undead", "biped"] or _is_humanoid_topology():
		base_walk_m = clampf(_body_height_m * 0.88, 1.15, 1.85)

	# Gait-tier stride lengthening (smooth sub-linear growth so f = v / L stays strictly monotonic!)
	var gait_mul: float = 1.0
	if p == "prowl" or p == "prowl_stalk" or p == "wolf_snarl_stalk" or p == "vampire_cape_stalk" or p == "stalk_chase" or p == "backstep":
		gait_mul = 0.86
	elif p == "trot" or p == "circle_play" or p == "hop":
		gait_mul = 1.08
	elif p == "run" or p == "gallop" or p == "charge" or p == "tail_burst_dart" or _is_flee_primitive(p):
		gait_mul = 1.18
	elif p == "fly_glide":
		gait_mul = 1.32

	# Respect exact species walk strideLengthM from motion_program.v2.json when directly defined
	if _v2_program_loaded and not fam.is_empty():
		var exact_gp: Dictionary = {}
		if _v2_gait_by_id.has(fam):
			exact_gp = _v2_gait_by_id[fam] as Dictionary
		elif _v2_gait_by_alias.has(fam):
			exact_gp = _v2_gait_by_alias[fam] as Dictionary
		if not exact_gp.is_empty():
			var gaits_m: Dictionary = exact_gp.get("gaits", {}) as Dictionary
			var walk_spec: Dictionary = gaits_m.get("walk", {}) as Dictionary
			var json_walk_stride: float = float(walk_spec.get("strideLengthM", 0.0))
			if json_walk_stride > 0.25:
				base_walk_m = clampf(json_walk_stride, 0.45, 3.80)

	var resolved_m: float = clampf(base_walk_m * gait_mul, 0.45, 4.40)
	_cached_stride_prim = prim
	_cached_stride_family = _family_id
	_cached_stride_len_m = resolved_m
	return resolved_m


func _resolve_clade_max_stride_hz() -> float:
	if _family_id == _cached_max_stride_family and _cached_max_stride_hz > 0.5:
		return _cached_max_stride_hz
	var clade: String = _resolved_clade_id if not _resolved_clade_id.is_empty() else _resolve_smooth_flee_clade()
	var hz: float = 3.15
	match clade:
		"ogre_troll", "construct_golem", "botanical_treant_mandrake", "treant_golem", "dragon":
			hz = 2.35
		"bear_ursid", "horse_cattle_swine":
			hz = 2.85
		"amorphous_slime_elemental", "slime", "draconic_wyrm_serpent", "serpent":
			hz = 2.75
		"arachnid_insect", "crustacean_crab", "arachnid", "multi_limb", "poultry_waterfowl_songbird", "chiroptera_bat", "avian", "hopper":
			hz = 3.35
	_cached_max_stride_family = _family_id
	_cached_max_stride_hz = hz
	return hz


func _compute_target_stride_amp(spd: float, nom: float) -> float:
	var safe_nom: float = maxf(nom, 0.35)
	if spd < 0.045:
		return 0.0
	var ramp: float = _c2_smootherstep(clampf((spd - 0.03) / maxf(safe_nom * 0.42, 0.25), 0.0, 1.0))
	var speed_ratio: float = clampf(spd / safe_nom, 0.0, 1.35)
	return clampf(ramp * lerpf(0.36, 1.08, clampf(speed_ratio, 0.0, 1.25)), 0.0, 1.15)


func _resolve_gait_tier_label(prim: String, spd: float, nom: float) -> String:
	if spd < 0.06:
		return "idle"
	if _is_flee_primitive(prim):
		return "flee"
	var ratio: float = spd / maxf(nom, 0.35)
	if prim == "prowl" or prim == "wolf_snarl_stalk" or prim == "vampire_cape_stalk" or prim == "stalk_chase" or ratio < 0.38:
		return "stalk"
	if ratio < 0.72:
		return "walk"
	if ratio < 1.08:
		return "trot"
	return "gallop"


func _is_locomotion_stride_primitive(prim: String) -> bool:
	return _LOCOMOTION_STRIDE_PRIMS.has(prim) or _is_flee_primitive(prim)


func _is_aerial_flight_primitive(prim: String) -> bool:
	return _AERIAL_FLIGHT_PRIMS.has(prim)


func _apply_speed_coupled_stride_modulation(pose: Dictionary, prim: String) -> void:
	if not _locomotion_speed_coupled or not _is_locomotion_stride_primitive(prim):
		pose["stride_freq_hz"] = _last_effective_stride_hz
		pose["stride_amp_scale"] = 1.0
		pose["nominal_stride_length_m"] = _last_nominal_stride_length_m
		pose["gait_tier"] = "idle" if prim == "idle" else prim
		pose["coupled_ground_speed_mps"] = _smoothed_ground_speed_mps
		return
	var nom: float = maxf(_nominal_locomotion_speed_mps, 0.35)
	var spd: float = maxf(0.0, _smoothed_ground_speed_mps)
	var stride_scale: float = clampf(_smoothed_stride_amp, 0.0, 1.15)
	var amp_01: float = clampf(stride_scale, 0.0, 1.0)
	var is_aerial: bool = _is_aerial_flight_primitive(prim) and (_archetype == "avian_winged" or not _wing_chains.is_empty() or _part_nodes.has("wing_l"))
	var is_aquatic: bool = _is_floating_or_aquatic()
	_last_gait_tier = _resolve_gait_tier_label(prim, spd, nom)

	# 1. Scale limb swing, knee flexion, and spine/body undulation smoothly down to zero as speed -> 0
	pose["limb_stride"] = float(pose.get("limb_stride", 0.0)) * stride_scale
	pose["arm_swing"] = float(pose.get("arm_swing", 0.0)) * stride_scale
	pose["leg_knee_flex"] = float(pose.get("leg_knee_flex", 0.0)) * amp_01
	var spine_floor: float = 0.14 if is_aquatic else 0.0
	pose["spine_wave"] = float(pose.get("spine_wave", 0.0)) * lerpf(spine_floor, 1.0, amp_01)
	var tail_floor: float = 0.18 if is_aquatic else 0.10
	pose["tail_wag"] = float(pose.get("tail_wag", 0.0)) * lerpf(tail_floor, 1.0, amp_01)

	# 2. Wingbeat modulation: gentle glide/hover floor when aloft, crisp zero-flap settle on ground halt
	var wf: float = float(pose.get("wing_flap", 0.0))
	if absf(wf) > 1e-4:
		var wing_floor: float = 0.20 if is_aerial else 0.0
		pose["wing_flap"] = wf * lerpf(wing_floor, 1.05, amp_01)

	# 3. Bipedal / quadruped locomotion arm raises smoothly relax back to neutral at halt
	if _LOCO_ARM_RELAX_PRIMS.has(prim) or _is_flee_primitive(prim):
		pose["arm_raise_l"] = float(pose.get("arm_raise_l", 0.0)) * amp_01
		pose["arm_raise_r"] = float(pose.get("arm_raise_r", 0.0)) * amp_01

	# 4. Body bob & root pitch/yaw/roll smoothly scale down to neutral stance (zero bouncing-in-place!)
	var ro: Vector3 = pose.get("root_offset", Vector3.ZERO) as Vector3
	var bob_floor_y: float = 0.18 if (is_aquatic or is_aerial) else 0.0
	pose["root_offset"] = Vector3(
		ro.x * stride_scale,
		ro.y * lerpf(bob_floor_y, 1.0, amp_01),
		ro.z * stride_scale
	)
	var re: Vector3 = pose.get("root_euler", Vector3.ZERO) as Vector3
	pose["root_euler"] = re * amp_01

	# 5. Smooth turn-rate banking on torso roll + locomotion torso oscillation decay
	var bank_roll: float = clampf(-_smoothed_turn_rate_rad_s * 0.055 * amp_01, -0.12, 0.12)
	var te: Vector3 = pose.get("torso_euler", Vector3.ZERO) as Vector3
	var te_mod: Vector3 = te * lerpf(0.08, 1.0, amp_01)
	pose["torso_euler"] = Vector3(te_mod.x, te_mod.y, clampf(te_mod.z + bank_roll, -0.24, 0.24))

	# 6. Hard ground-contact lock once halted & settled (strictly zero foot-sliding / marching in place)
	if stride_scale <= 0.015 and _target_ground_speed_mps < 0.05 and not is_aquatic and not is_aerial:
		pose["limb_stride"] = 0.0
		pose["arm_swing"] = 0.0
		pose["spine_wave"] = 0.0
		pose["root_offset"] = Vector3.ZERO
		pose["grounded_legs_locked"] = true

	pose["stride_freq_hz"] = _last_effective_stride_hz
	pose["stride_amp_scale"] = stride_scale
	pose["nominal_stride_length_m"] = _last_nominal_stride_length_m
	pose["gait_tier"] = _last_gait_tier
	pose["coupled_ground_speed_mps"] = spd


func step_animation(delta: float) -> Dictionary:
	var dt: float = clampf(delta, 0.0, 0.1)
	_eye_clock += dt
	_action_elapsed += dt
	if _locomotion_speed_coupled:
		var nom_s: float = maxf(_nominal_locomotion_speed_mps, 0.35)
		if _target_ground_speed_mps < 0.05:
			# Smooth bounded deceleration to 0 so joint angles never snap on sudden halt/terrain block
			var decel_rate: float = maxf(nom_s * 4.5, 11.0)
			_smoothed_ground_speed_mps = move_toward(_smoothed_ground_speed_mps, 0.0, decel_rate * dt)
			if _smoothed_ground_speed_mps < 0.04:
				_smoothed_ground_speed_mps = 0.0
		else:
			var rate_v: float = 18.0 if _target_ground_speed_mps < _smoothed_ground_speed_mps else 14.0
			_smoothed_ground_speed_mps = lerpf(_smoothed_ground_speed_mps, _target_ground_speed_mps, clampf(dt * rate_v, 0.0, 1.0))
		var tgt_amp: float = _compute_target_stride_amp(_smoothed_ground_speed_mps, nom_s)
		var amp_rate: float = 8.5 if tgt_amp < _smoothed_stride_amp else 10.0
		_smoothed_stride_amp = move_toward(_smoothed_stride_amp, tgt_amp, amp_rate * dt)
		if _smoothed_ground_speed_mps <= 0.001 and _smoothed_stride_amp < 0.015:
			_smoothed_stride_amp = 0.0
		_smoothed_turn_rate_rad_s = lerpf(_smoothed_turn_rate_rad_s, _target_turn_rate_rad_s, clampf(dt * 12.0, 0.0, 1.0))

	if _v2_mode_enabled and _should_use_motion_v2(_active_primitive, _v2_active_context):
		var step_ctx: Dictionary = _v2_active_context.duplicate(true)
		if _locomotion_speed_coupled and not step_ctx.has("speed_mps"):
			step_ctx["speed_mps"] = _smoothed_ground_speed_mps
		if _v2_crossfade_duration > 0.001 and not _v2_crossfade_from.is_empty():
			_v2_crossfade_elapsed = minf(_v2_crossfade_elapsed + dt, _v2_crossfade_duration)
			var alpha: float = clampf(_v2_crossfade_elapsed / _v2_crossfade_duration, 0.0, 1.0)
			step_ctx["posture_crossfade"] = {
				"from_rotations": _v2_crossfade_from.get("local_rotations", []),
				"from_root_delta_m": _v2_crossfade_from.get("root_delta_m", Vector3.ZERO),
				"alpha": alpha,
			}
			if alpha >= 1.0:
				_v2_crossfade_duration = 0.0
				_v2_crossfade_from.clear()
		_v2_step_dt = dt
		var v2_out: Dictionary = _evaluate_motion_v2_core(_v2_active_action, _action_elapsed, step_ctx, true)
		_v2_step_dt = 0.0
		if v2_out.has("gait_diagnostics") and v2_out["gait_diagnostics"] is Dictionary:
			var gd: Dictionary = v2_out["gait_diagnostics"] as Dictionary
			_last_effective_stride_hz = float(gd.get("stride_freq_hz", _last_effective_stride_hz))
			_last_nominal_stride_length_m = float(gd.get("effective_stride_m", _last_nominal_stride_length_m))
		_last_pose = v2_out
		return v2_out.duplicate(true)

	var freq: float = _resolve_frequency(_active_primitive, _active_channel)
	_last_effective_stride_hz = freq / TAU
	if _active_loop_mode == "once":
		_phase = minf(_phase + dt * freq, TAU)
	elif _active_loop_mode == "hold":
		_phase = minf(_phase + dt * freq, PI * 0.5)
	else:
		_phase = fmod(_phase + dt * freq, TAU * 64.0)

	var target_pose: Dictionary = _evaluate_pose(_active_primitive, _active_channel, _active_intensity, _phase)
	_apply_speed_coupled_stride_modulation(target_pose, _active_primitive)
	if not _allows_negative_root_offset_y(_active_primitive):
		var t_ro: Vector3 = target_pose.get("root_offset", Vector3.ZERO) as Vector3
		if t_ro.y < 0.0:
			t_ro.y = 0.0
			target_pose["root_offset"] = t_ro
	var pose: Dictionary = target_pose
	if _blend_duration > 0.001 and not _prev_pose.is_empty():
		_blend_elapsed = minf(_blend_elapsed + dt, _blend_duration)
		var alpha: float = clampf(_blend_elapsed / _blend_duration, 0.0, 1.0)
		var smooth: float = alpha * alpha * (3.0 - 2.0 * alpha)
		pose = _lerp_pose(_prev_pose, target_pose, smooth)
		if alpha >= 1.0:
			_blend_duration = 0.0
			_prev_pose.clear()

	_last_pose = pose
	_apply_pose_to_target(pose)
	_dispatch_vfx_event_from_pose(pose)
	_last_eye_state = _evaluate_eye_state(_family_id, _active_primitive, _ambient_light, _alertness, _eye_clock, _variant_seed)
	_apply_eye_state_to_materials(_last_eye_state)
	return pose.duplicate(false)


func get_last_vfx_event() -> Dictionary:
	return _last_vfx_event.duplicate(true)


func _dispatch_vfx_event_from_pose(pose: Dictionary) -> void:
	var ev_name: String = str(pose.get("vfx_event", ""))
	var ev_inten: float = float(pose.get("vfx_intensity", 0.0))
	var ev_bone: String = str(pose.get("vfx_emitter_bone", ""))
	var ev_phase01: float = float(pose.get("vfx_phase01", 0.0))
	var ev_active: bool = (not ev_name.is_empty()) and ev_inten > 0.0
	var actor_name: String = ""
	if _target_root != null and is_instance_valid(_target_root):
		actor_name = str(_target_root.name)
	elif not _family_id.is_empty():
		actor_name = _family_id
	var payload: Dictionary = {
		"active": ev_active,
		"vfx_event": ev_name,
		"intensity": ev_inten,
		"clip": _active_primitive,
		"actor_name": actor_name,
		"emitter_bone": ev_bone,
		"phase01": ev_phase01,
	}
	_last_vfx_event = payload
	var rising_edge: bool = (
		ev_active
		and (
			not _last_vfx_active
			or _last_vfx_clip != _active_primitive
			or ev_phase01 < _last_vfx_phase01 - 0.25
		)
	)
	if rising_edge:
		vfx_event_triggered.emit(ev_name, payload.duplicate(true))
	_last_vfx_active = ev_active
	_last_vfx_clip = _active_primitive if ev_active else ""
	_last_vfx_phase01 = ev_phase01


func get_eye_state() -> Dictionary:
	return _last_eye_state.duplicate(true)


func get_supported_channels() -> PackedStringArray:
	return SUPPORTED_CHANNELS.duplicate()


func get_active_cue() -> Dictionary:
	return {
		"primitive": _active_primitive,
		"channel": _active_channel,
		"intensity": _active_intensity,
		"loop_mode": _active_loop_mode,
		"phase": _phase,
		"has_target_pos": _has_target_pos,
		"target_pos": _active_target_pos,
	}


func get_last_pose() -> Dictionary:
	return _last_pose.duplicate(true)


func _evaluate_pose(prim: String, chan: String, inten: float, ph: float) -> Dictionary:
	var h: float = _body_height_m
	var l: float = _body_length_m
	var root_offset: Vector3 = Vector3.ZERO
	var root_euler: Vector3 = Vector3.ZERO
	var torso_euler: Vector3 = Vector3.ZERO
	var spine_wave: float = 0.0
	var head_pitch: float = 0.0
	var head_yaw: float = 0.0
	var head_roll: float = 0.0
	var jaw_open: float = 0.0
	var jaw_lateral: float = 0.0
	var tail_wag: float = 0.0
	var tail_pitch: float = 0.0
	var limb_stride: float = 0.0
	var leg_knee_flex: float = 0.0
	var leg_splay: float = 0.0
	var arm_swing: float = 0.0
	var arm_raise_l: float = 0.0
	var arm_raise_r: float = 0.0
	var elbow_flex_l: float = -0.18
	var elbow_flex_r: float = -0.18
	var wing_flap: float = 0.0
	var wing_asym_l: float = 0.0
	var wing_asym_r: float = 0.0
	var wing_unfold: float = 0.0
	var wing_ruffle: float = 0.0
	var ear_twitch: float = 0.0
	var shell_pulse: float = 0.0
	var core_bob: float = 0.0
	var throat_sac_scale: float = 0.0
	var tongue_extend: float = 0.0
	var grounded_legs_locked: bool = false
	var is_attack_clip: bool = false
	var gel_scale: Vector3 = Vector3.ONE
	var atk_extra: Dictionary = {}

	var s: float = sin(ph)
	var c: float = cos(ph)
	var s2: float = sin(ph * 2.0)
	var breath_wave: float = sin(_eye_clock * TAU * _breath_hz + float(posmod(_variant_seed, 29)) * 0.21)

	_used_generic_fallback = false
	_last_template_channels_deg.clear()

	# Priority 0a: Intercept ALL flee clips BEFORE Priority 1 template lookup to eliminate
	# 556 deg/s cower_scurry_flee thrashing and 2.5x panic harmonics across all 10 clades.
	if _is_flee_primitive(prim):
		return _evaluate_smooth_flee_pose(prim, chan, inten, ph)

	# Priority 0b: Amphibian vocal-sac croak & tongue-lash / Bear maul signature overrides
	# (must run BEFORE Priority 1 so legacy tongue_snap_lunge / bear_standing_maul templates do not hijack).
	if _is_amphibian_croak_primitive(prim):
		return _evaluate_amphibian_croak_pose(prim, chan, inten, ph)

	# Priority 0c: Intercept ALL 14 Track #8 Wave 2 species special skills & living-ecology behaviors
	# BEFORE Priority 1 template lookup so legacy templates never override revamped web_weave / pack_howl / skills.
	if _is_species_skill_primitive(prim):
		return _evaluate_species_skill_pose(prim, chan, inten, ph)

	var force_signature_attack: bool = (
		_is_amphibian_tongue_primitive(prim)
		or _is_bear_attack_primitive(prim)
	)

	# Priority 1: Direct Wave-7 72-template keyframe curve evaluation from motion_templates_72.json
	if not force_signature_attack and _motion_library_templates.has(prim):
		var tpl_direct: Dictionary = _motion_library_templates[prim] as Dictionary
		if tpl_direct.has("channels") and tpl_direct["channels"] is Dictionary:
			return _evaluate_motion_library_template_pose(prim, tpl_direct, chan, inten, ph)

	# Dispatch morphological attack styles, armed monster weapon variants & generic attack
	if force_signature_attack or prim == "attack" or prim.begins_with("attack_") or ATTACK_STYLES.has(prim) or MONSTER_WEAPON_VARIANT_IDS.has(prim):
		is_attack_clip = true
		var atk: Dictionary = _evaluate_attack_pose(prim, inten, ph)
		root_offset = atk["root_offset"] as Vector3
		root_euler = atk["root_euler"] as Vector3
		torso_euler = atk["torso_euler"] as Vector3
		spine_wave = float(atk.get("spine_wave", 0.0))
		head_pitch = float(atk["head_pitch"])
		head_yaw = float(atk["head_yaw"])
		head_roll = float(atk.get("head_roll", 0.0))
		jaw_open = float(atk["jaw_open"])
		tail_wag = float(atk["tail_wag"])
		tail_pitch = float(atk.get("tail_pitch", 0.0))
		limb_stride = float(atk["limb_stride"])
		leg_knee_flex = float(atk["leg_knee_flex"])
		leg_splay = float(atk.get("leg_splay", 0.0))
		arm_raise_l = float(atk["arm_raise_l"])
		arm_raise_r = float(atk["arm_raise_r"])
		elbow_flex_l = float(atk["elbow_flex_l"])
		elbow_flex_r = float(atk["elbow_flex_r"])
		wing_flap = float(atk["wing_flap"])
		wing_unfold = float(atk["wing_unfold"])
		ear_twitch = float(atk["ear_twitch"])
		core_bob = float(atk["core_bob"])
		throat_sac_scale = float(atk.get("throat_sac_scale", 0.0))
		tongue_extend = float(atk.get("tongue_extend", 0.0))
		gel_scale = atk.get("gel_scale", Vector3.ONE) as Vector3
		for extra_k: String in [
			"arm_euler_l", "arm_euler_r", "forearm_euler_l", "forearm_euler_r",
			"arm_splay_l", "arm_splay_r", "hind_hip_rx", "hind_knee_rx",
			"monster_weapon_variant", "weapon_phase",
		]:
			if atk.has(extra_k):
				atk_extra[extra_k] = atk[extra_k]
	else:
		match prim:
			"idle":
				# ZERO IDLE LEG JITTER: pelvis stays planted & steady; slow height-scaled
				# breathing goes strictly onto unloaded torso/chest, neck, head, tail, ears, wings.
				grounded_legs_locked = not _is_floating_or_aquatic()
				if _is_floating_or_aquatic():
					core_bob = 0.045 * h * breath_wave
					root_offset = Vector3(0.0, core_bob, 0.0)
					spine_wave = 0.08 * breath_wave
				torso_euler = Vector3(0.028 * breath_wave, 0.015 * sin(_eye_clock * 0.6), 0.012 * breath_wave)
				head_pitch = 0.032 * breath_wave
				head_yaw = 0.065 * sin(_eye_clock * 0.55 + float(posmod(_variant_seed, 17)) * 0.3)
				tail_wag = 0.08 * sin(_eye_clock * 1.1)
				ear_twitch = 0.06 * pow(maxf(0.0, sin(_eye_clock * 1.4)), 4.0)
				wing_flap = 0.035 * breath_wave
				elbow_flex_l = -0.14
				elbow_flex_r = -0.14
				if _is_amphibian_context():
					throat_sac_scale = 0.10 + 0.04 * breath_wave
					tongue_extend = 0.0
			"walk":
				# Steady alternating stride with lateral COM shift & double-peak knee drive
				root_offset = Vector3(0.032 * h * s * inten, 0.022 * h * absf(s) * inten, 0.0)
				root_euler = Vector3(0.03 * inten, 0.05 * s * inten, -0.035 * s * inten)
				torso_euler = Vector3(0.04 * inten, -0.09 * s * inten, 0.03 * s * inten)
				limb_stride = 0.50 * s * inten
				leg_knee_flex = 0.62 * inten
				arm_swing = -0.44 * s * inten
				elbow_flex_l = -0.28 * inten
				elbow_flex_r = -0.28 * inten
				head_pitch = 0.02 * inten
				tail_wag = 0.16 * c * inten
				spine_wave = 0.12 * s * inten
			"trot":
				# Brisk bouncy diagonal 2-beat cadence with proud upright head & tucked forelimbs
				var bounce: float = absf(s2)
				root_offset = Vector3(0.0, 0.055 * h * bounce * inten, 0.02 * l * c * inten)
				root_euler = Vector3(-0.04 * inten, 0.0, 0.02 * c * inten)
				torso_euler = Vector3(-0.08 * inten, 0.04 * c * inten, 0.02 * s2 * inten)
				limb_stride = 0.62 * c * inten
				leg_knee_flex = 0.92 * inten
				arm_raise_l = -0.34 * inten
				arm_raise_r = -0.34 * inten
				arm_swing = -0.32 * c * inten
				elbow_flex_l = -0.86 * inten
				elbow_flex_r = -0.86 * inten
				head_pitch = (-0.26 - 0.06 * bounce) * inten
				tail_pitch = 0.34 * inten
				tail_wag = 0.12 * s2 * inten
				ear_twitch = 0.18 * inten
			"prowl":
				# Deep stealth predator crouch: slow slinking rib wave, pinned ears, stretched low head
				root_offset = Vector3(0.02 * l * c * inten, -0.14 * h * inten, 0.0)
				root_euler = Vector3(0.16 * inten, 0.10 * s * inten, 0.06 * c * inten)
				torso_euler = Vector3(0.22 * inten, 0.24 * s * inten, -0.08 * c * inten)
				limb_stride = 0.36 * s * inten
				leg_knee_flex = 1.05 * inten
				leg_splay = 0.26 * inten
				arm_raise_l = (-0.42 + 0.18 * s) * inten
				arm_raise_r = (-0.42 - 0.18 * s) * inten
				elbow_flex_l = -0.74 * inten
				elbow_flex_r = -0.74 * inten
				head_pitch = 0.34 * inten
				head_yaw = -0.16 * s * inten
				ear_twitch = -0.44 * inten
				tail_pitch = -0.36 * inten
				tail_wag = 0.26 * sin(ph * 1.5) * inten
				spine_wave = 0.36 * c * inten
			"backstep":
				# Defensive retreating gait: REVERSED leg drive, lean back, raised guard arms
				root_offset = Vector3(0.0, 0.018 * h * absf(s) * inten, -0.06 * l * absf(s) * inten)
				root_euler = Vector3(-0.16 * inten, -0.08 * c * inten, 0.04 * s * inten)
				torso_euler = Vector3(-0.24 * inten, 0.14 * c * inten, 0.0)
				limb_stride = -0.48 * s * inten
				leg_knee_flex = 0.68 * inten
				arm_raise_l = -0.84 * inten
				arm_raise_r = -0.68 * inten
				elbow_flex_l = -1.14 * inten
				elbow_flex_r = -1.02 * inten
				head_pitch = 0.18 * inten
				head_yaw = 0.12 * s * inten
				tail_pitch = -0.22 * inten
			"run":
				# Athletic forward sprint with strong alternating counter-arm pump
				root_offset = Vector3(0.025 * h * s * inten, 0.065 * h * absf(s) * inten, 0.04 * l * absf(s) * inten)
				root_euler = Vector3(0.14 * inten, 0.08 * s * inten, 0.04 * c * inten)
				torso_euler = Vector3(0.16 * inten, -0.16 * s * inten, 0.05 * s * inten)
				limb_stride = 0.84 * s * inten
				leg_knee_flex = 1.08 * inten
				arm_swing = -0.92 * s * inten
				elbow_flex_l = -1.04 * inten
				elbow_flex_r = -1.04 * inten
				head_pitch = -0.06 * inten
				tail_wag = 0.16 * c * inten
				spine_wave = 0.18 * s * inten
			"gallop":
				# Bounding quadruped/suspension stride with dramatic spine flexion-extension pitch wave
				var bound_arc: float = maxf(0.0, s)
				root_offset = Vector3(0.0, 0.14 * h * bound_arc * inten, 0.08 * l * c * inten)
				root_euler = Vector3(0.32 * c * inten, 0.0, 0.0)
				torso_euler = Vector3(-0.28 * s * inten, 0.0, 0.0)
				limb_stride = 0.96 * c * inten
				leg_knee_flex = (0.45 + 0.72 * bound_arc) * inten
				arm_raise_l = -0.58 * c * inten
				arm_raise_r = -0.58 * c * inten
				elbow_flex_l = -0.62 * inten
				elbow_flex_r = -0.62 * inten
				head_pitch = (-0.22 * c - 0.10) * inten
				tail_pitch = 0.44 * inten
				tail_wag = -0.34 * c * inten
				spine_wave = 0.34 * c * inten
			"charge":
				# Lowered battering-ram head, wide braced stride, roaring forward Z thrust
				root_offset = Vector3(0.0, -0.04 * h * inten + 0.03 * h * absf(s2) * inten, 0.12 * l * inten)
				root_euler = Vector3(0.24 * inten, 0.0, 0.06 * s * inten)
				torso_euler = Vector3(0.38 * inten, 0.08 * s * inten, 0.04 * c * inten)
				limb_stride = 0.88 * s2 * inten
				leg_knee_flex = 0.82 * inten
				leg_splay = 0.30 * inten
				arm_raise_l = -0.26 * inten
				arm_raise_r = 0.32 * inten
				elbow_flex_l = -0.92 * inten
				elbow_flex_r = -0.45 * inten
				head_pitch = 0.58 * inten
				jaw_open = 0.56 * inten
				ear_twitch = -0.46 * inten
				tail_pitch = 0.20 * inten
			"preen":
				# Real bird preen: asymmetric single-wing lift + unfold, neck/head turned down &
				# back toward lifted wing, delicate rapid beak nibbling + feather ruffle.
				grounded_legs_locked = true
				var preen_side: float = -1.0 if posmod(_variant_seed, 2) == 0 else 1.0
				var nibble: float = absf(sin(ph * 4.2))
				var ruffle: float = sin(ph * 6.0) * 0.14 * inten
				torso_euler = Vector3(0.08 * inten, preen_side * 0.14 * inten, -preen_side * 0.09 * inten)
				head_pitch = (0.46 + 0.12 * nibble) * inten
				head_yaw = preen_side * (0.76 + 0.14 * s) * inten
				head_roll = -preen_side * 0.28 * inten
				jaw_open = (0.12 + 0.16 * nibble) * inten
				if preen_side < 0.0:
					wing_asym_l = (0.58 + 0.12 * s) * inten
					wing_asym_r = 0.06 * inten
				else:
					wing_asym_r = (0.58 + 0.12 * s) * inten
					wing_asym_l = 0.06 * inten
				wing_unfold = 0.42 * inten
				wing_ruffle = ruffle
				tail_wag = -preen_side * 0.16 * inten
			"fan":
				# Symmetrical threat/display wing spread (distinct from asymmetric preen!)
				grounded_legs_locked = true
				torso_euler = Vector3(-0.18 * inten, 0.0, 0.03 * s * inten)
				head_pitch = -0.26 * inten
				head_yaw = 0.10 * s * inten
				jaw_open = 0.28 * inten
				wing_flap = (0.82 + 0.22 * s) * inten
				wing_unfold = 0.92 * inten
				tail_pitch = 0.34 * inten
			"wing_mantle":
				# Regal dragon intimidating arched-wing mantle (grounded, proud, zero clownish bounce)
				grounded_legs_locked = true
				var swell: float = 0.5 + 0.5 * s
				torso_euler = Vector3((-0.24 - 0.06 * swell) * inten, 0.08 * c * inten, 0.0)
				head_pitch = (-0.28 + 0.06 * c) * inten
				head_yaw = 0.20 * s * inten
				jaw_open = 0.22 * swell * inten
				wing_flap = (0.64 + 0.16 * swell) * inten
				wing_unfold = 1.0 * inten
				tail_pitch = 0.36 * inten
				tail_wag = 0.22 * c * inten
			"smoke_exhale":
				# Regal dragon deliberate nostril smoke exhale (inhale swell -> composed slow release)
				grounded_legs_locked = true
				var inhale: float = maxf(0.0, s)
				var exhale: float = maxf(0.0, -s)
				torso_euler = Vector3((-0.14 * inhale + 0.10 * exhale) * inten, 0.0, 0.0)
				head_pitch = (-0.22 * inhale + 0.18 * exhale) * inten
				head_yaw = 0.08 * c * inten
				jaw_open = 0.18 * exhale * inten
				shell_pulse = 0.22 * inhale * inten
				tail_wag = 0.08 * c * inten
			"neck_coil_intimidate":
				grounded_legs_locked = true
				torso_euler = Vector3(-0.16 * inten, 0.24 * s * inten, -0.08 * s * inten)
				spine_wave = 0.38 * s * inten
				head_pitch = 0.26 * inten
				head_yaw = -0.44 * s * inten
				jaw_open = (0.28 + 0.14 * absf(s)) * inten
				tail_wag = -0.42 * s * inten
			"tail_lash":
				# Heavy counter-torque draconic tail whip
				var lash_env: float = sin(ph * 1.6)
				torso_euler = Vector3(0.06 * inten, (0.46 * c - 0.62 * maxf(0.0, lash_env)) * inten, 0.12 * lash_env * inten)
				head_yaw = -0.48 * lash_env * inten
				tail_wag = -1.25 * lash_env * inten
				tail_pitch = 0.24 * absf(lash_env) * inten
				wing_flap = 0.42 * absf(lash_env) * inten
				wing_unfold = 0.55 * inten
			"roost_fold":
				root_offset = Vector3(0.0, -0.15 * h * inten + 0.008 * h * breath_wave, 0.0)
				torso_euler = Vector3(0.12 * inten, 0.0, 0.0)
				head_pitch = (0.28 + 0.04 * breath_wave) * inten
				head_yaw = 0.16 * inten
				wing_flap = -0.42 * inten
				wing_unfold = 0.0
				tail_wag = 0.34 * inten
			"grazing_alert":
				# Prey 2-phase: first half head-down grazing, second half instant upright snap-alert!
				grounded_legs_locked = true
				var alert_snap: float = 1.0 if s > 0.20 else 0.0
				torso_euler = Vector3((-0.14 if alert_snap > 0.5 else 0.34) * inten, 0.0, 0.0)
				head_pitch = ((-0.28) if alert_snap > 0.5 else (0.60 + 0.08 * s2)) * inten
				head_yaw = (0.34 * c if alert_snap > 0.5 else 0.04 * s) * inten
				ear_twitch = (0.48 if alert_snap > 0.5 else -0.14) * inten
				jaw_open = (0.0 if alert_snap > 0.5 else 0.16 * absf(s2)) * inten
				tail_pitch = (0.32 if alert_snap > 0.5 else -0.10) * inten
			"stotting_flee":
				return _evaluate_smooth_flee_pose(prim, chan, inten, ph)
			"core_hum_idle":
				grounded_legs_locked = true
				core_bob = 0.04 * h * sin(ph * 1.6) * inten
				shell_pulse = 0.18 * sin(ph * 1.6) * inten
				torso_euler = Vector3(0.02 * s * inten, 0.0, 0.0)
			"hydraulic_brace":
				grounded_legs_locked = true
				root_offset = Vector3(0.0, -0.08 * h * inten, 0.0)
				torso_euler = Vector3(0.14 * inten, 0.12 * inten, 0.0)
				arm_raise_l = -0.86 * inten
				arm_raise_r = -0.66 * inten
				elbow_flex_l = -1.16 * inten
				elbow_flex_r = -0.96 * inten
				leg_splay = 0.28 * inten
			"gear_vent_steam":
				grounded_legs_locked = true
				var vent: float = pow(maxf(0.0, sin(ph * 1.8)), 3.0)
				torso_euler = Vector3(-0.14 * vent * inten, 0.0, 0.0)
				head_pitch = -0.18 * vent * inten
				shell_pulse = 0.34 * vent * inten
				arm_raise_l = -0.32 * vent * inten
				arm_raise_r = -0.32 * vent * inten
			"root_anchor_sway":
				grounded_legs_locked = true
				torso_euler = Vector3(0.04 * c * inten, 0.14 * c * inten, 0.16 * s * inten)
				head_roll = 0.22 * sin(ph - 0.5) * inten
				arm_raise_l = (-0.28 + 0.16 * s) * inten
				arm_raise_r = (-0.28 - 0.16 * s) * inten
			"spore_shriek_pulse":
				grounded_legs_locked = true
				var shriek: float = pow(maxf(0.0, sin(ph * 1.8)), 2.0)
				torso_euler = Vector3(-0.26 * shriek * inten, 0.0, 0.0)
				head_pitch = -0.38 * shriek * inten
				jaw_open = 0.72 * shriek * inten
				arm_raise_l = -1.18 * shriek * inten
				arm_raise_r = -1.18 * shriek * inten
				shell_pulse = 0.32 * shriek * inten
			"fin_hover_idle":
				core_bob = 0.04 * h * s * inten
				root_offset = Vector3(0.0, core_bob, 0.0)
				torso_euler = Vector3(0.0, 0.0, 0.08 * c * inten)
				tail_wag = 0.26 * s * inten
				arm_swing = 0.22 * c * inten
			"tail_burst_dart":
				root_offset = Vector3(0.0, 0.0, 0.12 * l * maxf(0.0, s) * inten)
				torso_euler = Vector3(0.0, 0.22 * s2 * inten, 0.0)
				spine_wave = 0.56 * s2 * inten
				tail_wag = 0.94 * s2 * inten
			"lateral_scuttle":
				root_offset = Vector3(0.09 * l * s * inten, 0.02 * h * absf(s2) * inten, 0.0)
				torso_euler = Vector3(0.0, 0.0, 0.12 * s * inten)
				limb_stride = 0.64 * s2 * inten
				leg_splay = 0.44 * inten
				arm_raise_l = -0.42 * inten
				arm_raise_r = -0.42 * inten
			"pincer_wave_threat":
				grounded_legs_locked = true
				torso_euler = Vector3(-0.24 * inten, 0.14 * s * inten, 0.0)
				arm_raise_l = (-1.18 + 0.26 * s) * inten
				arm_raise_r = (-1.18 - 0.26 * s) * inten
				elbow_flex_l = -0.45 * inten
				elbow_flex_r = -0.45 * inten
				leg_splay = 0.36 * inten
			"upright_sniff_alert":
				grounded_legs_locked = true
				root_offset = Vector3(0.0, 0.08 * h * inten, 0.0)
				torso_euler = Vector3(-0.34 * inten, 0.0, 0.0)
				head_pitch = (-0.18 + 0.14 * sin(ph * 5.0)) * inten
				head_yaw = 0.28 * s * inten
				arm_raise_l = -0.58 * inten
				arm_raise_r = -0.58 * inten
				elbow_flex_l = -1.32 * inten
				elbow_flex_r = -1.32 * inten
				ear_twitch = 0.42 * inten
			"forage":
				# Sweeping side-to-side browsing gather
				grounded_legs_locked = true
				torso_euler = Vector3(0.24 * inten, 0.24 * s * inten, 0.0)
				head_pitch = 0.36 * inten
				head_yaw = 0.56 * s * inten
				arm_raise_r = (-0.48 + 0.26 * c) * inten
				elbow_flex_r = -0.68 * inten
				tail_wag = 0.14 * c * inten
			"root":
				# Deep vertical digging plunge with active forelimb pawing
				root_offset = Vector3(0.0, -0.10 * h * inten, 0.0)
				torso_euler = Vector3(0.44 * inten, 0.0, 0.0)
				head_pitch = 0.62 * inten
				limb_stride = 0.62 * s2 * inten
				leg_knee_flex = 0.76 * inten
				jaw_open = 0.10 * inten
			"snout_root_soil":
				# Explosive upward-scooping porcine snout flicks
				grounded_legs_locked = true
				var scoop: float = pow(maxf(0.0, sin(ph * 2.8)), 2.0)
				torso_euler = Vector3((0.28 - 0.14 * scoop) * inten, 0.0, 0.10 * sin(ph * 2.8) * inten)
				head_pitch = (0.70 - 0.54 * scoop) * inten
				head_roll = 0.32 * sin(ph * 2.8) * inten
				jaw_open = 0.22 * scoop * inten
				tail_wag = 0.48 * sin(ph * 4.0) * inten
			"peck":
				grounded_legs_locked = true
				var strike_peck: float = pow(maxf(0.0, sin(ph * 2.2)), 3.0)
				torso_euler = Vector3((0.20 + 0.26 * strike_peck) * inten, 0.0, 0.0)
				head_pitch = (0.36 + 0.48 * strike_peck) * inten
				jaw_open = 0.24 * strike_peck * inten
				tail_pitch = 0.24 * strike_peck * inten
			"dig":
				root_offset = Vector3(0.0, -0.06 * h * inten, 0.0)
				torso_euler = Vector3(0.32 * inten, 0.08 * s * inten, 0.05 * c * inten)
				head_pitch = 0.46 * inten
				limb_stride = 0.48 * s2 * inten
				leg_knee_flex = 0.55 * inten
				arm_raise_l = -0.45 * maxf(0.0, s2) * inten
				arm_raise_r = -0.45 * maxf(0.0, -s2) * inten
				elbow_flex_l = -0.65 * inten
				elbow_flex_r = -0.65 * inten
				tail_wag = 0.16 * s * inten
			"drink":
				# Sustained deep bow to water + rapid lapping jaw cycles
				grounded_legs_locked = true
				torso_euler = Vector3(0.42 * inten, 0.0, 0.0)
				head_pitch = (0.72 + 0.06 * sin(ph * 4.0)) * inten
				jaw_open = (0.12 + 0.24 * absf(sin(ph * 4.0))) * inten
				tail_wag = 0.08 * s * inten
			"sip":
				# Dainty avian dip-then-skyward-swallow cycle
				grounded_legs_locked = true
				var tilt_up: float = _smooth01((s + 0.2) / 0.5)
				torso_euler = Vector3(lerpf(0.32, -0.16, tilt_up) * inten, 0.0, 0.0)
				head_pitch = lerpf(0.68, -0.46, tilt_up) * inten
				jaw_open = 0.14 * (1.0 - tilt_up) * inten
				tail_pitch = lerpf(0.28, -0.18, tilt_up) * inten
			"chew":
				grounded_legs_locked = true
				torso_euler = Vector3(0.06 * inten + 0.02 * breath_wave, 0.0, 0.0)
				head_pitch = (0.16 + 0.08 * s2) * inten
				jaw_open = (0.12 + 0.22 * absf(s2)) * inten
				ear_twitch = 0.08 * c * inten
				tail_wag = 0.08 * s * inten
			"ruminate":
				# Calm standing contemplative chew with soft breathing
				grounded_legs_locked = true
				torso_euler = Vector3(0.03 * breath_wave, 0.0, 0.08 * c * inten)
				head_pitch = 0.22 * inten
				jaw_open = 0.14 * absf(s) * inten
				ear_twitch = -0.18 * inten
			"ruminate_cud":
				# Exaggerated figure-8 lateral mandibular grind + swallow wave
				grounded_legs_locked = true
				var grind: float = sin(ph * 1.8)
				torso_euler = Vector3(-0.04 * inten, 0.08 * grind * inten, 0.0)
				head_pitch = (0.06 + 0.08 * absf(grind)) * inten
				head_yaw = 0.26 * grind * inten
				head_roll = 0.18 * cos(ph * 1.8) * inten
				jaw_open = (0.12 + 0.20 * absf(grind)) * inten
				jaw_lateral = 0.34 * grind * inten
				tail_wag = 0.34 * sin(ph * 0.9) * inten
			"check":
				grounded_legs_locked = true
				torso_euler = Vector3(0.18 * inten, 0.14 * s * inten, 0.04 * c * inten)
				head_pitch = (0.26 + 0.08 * c) * inten
				head_yaw = 0.22 * s * inten
				arm_raise_r = (-0.52 - 0.20 * s) * inten
				arm_raise_l = (-0.28 + 0.14 * c) * inten
				elbow_flex_r = -0.78 * inten
				elbow_flex_l = -0.52 * inten
			"scratch":
				grounded_legs_locked = false
				var itch: float = sin(ph * 4.8)
				torso_euler = Vector3(0.08 * inten, 0.12 * inten, 0.16 * inten)
				head_pitch = 0.18 * inten
				head_roll = 0.22 * inten
				arm_raise_r = (-0.62 + 0.26 * itch) * inten
				elbow_flex_r = -0.92 * inten
				limb_stride = 0.34 * itch * inten
				leg_knee_flex = 0.55 * inten
				ear_twitch = -0.24 * inten
			"unload":
				var heave: float = sin(ph)
				root_offset = Vector3(0.0, -0.07 * h * maxf(0.0, heave) * inten, 0.0)
				torso_euler = Vector3((0.26 * maxf(0.0, heave) - 0.08 * maxf(0.0, -heave)) * inten, 0.08 * c * inten, 0.0)
				arm_raise_l = (-0.48 * maxf(0.0, heave) - 0.14) * inten
				arm_raise_r = (-0.48 * maxf(0.0, heave) - 0.14) * inten
				elbow_flex_l = -0.58 * inten
				elbow_flex_r = -0.58 * inten
				head_pitch = 0.16 * heave * inten
			"wake":
				var rise: float = clampf(ph / (PI * 1.4), 0.0, 1.0)
				var yawn: float = sin(clampf((rise - 0.35) / 0.55, 0.0, 1.0) * PI)
				root_offset = Vector3(0.0, -0.14 * h * (1.0 - rise) * inten, 0.0)
				torso_euler = Vector3((-0.14 * yawn + 0.12 * (1.0 - rise)) * inten, 0.0, 0.0)
				head_pitch = (-0.24 * yawn + 0.20 * (1.0 - rise)) * inten
				jaw_open = 0.46 * yawn * inten
				arm_raise_l = -0.45 * yawn * inten
				arm_raise_r = -0.45 * yawn * inten
				elbow_flex_l = -0.25 * inten
				elbow_flex_r = -0.25 * inten
				ear_twitch = 0.24 * rise * inten
			"weave":
				# Upright artisan loom shuttle pass
				grounded_legs_locked = true
				torso_euler = Vector3(0.10 * inten, 0.18 * s * inten, 0.0)
				head_pitch = 0.24 * inten
				head_yaw = 0.36 * s * inten
				arm_raise_l = (-0.78 + 0.35 * s) * inten
				arm_raise_r = (-0.78 - 0.35 * s) * inten
				elbow_flex_l = -0.95 * inten
				elbow_flex_r = -0.95 * inten
			"web_weave":
				# Low arachnid abdomen spinneret figure-8 orbit
				root_offset = Vector3(0.05 * l * s * inten, -0.07 * h * inten, 0.04 * l * c * inten)
				torso_euler = Vector3(0.18 * inten, 0.26 * c * inten, 0.14 * s * inten)
				head_pitch = 0.32 * inten
				limb_stride = 0.52 * s2 * inten
				leg_splay = 0.42 * c * inten
				tail_wag = 0.68 * s * inten
				tail_pitch = 0.34 * c * inten
			"hang":
				# Inverted roost posture for bats / ceiling hangers
				root_offset = Vector3(0.0, 0.08 * h * inten, 0.0)
				root_euler = Vector3(PI * 0.92 * inten, 0.06 * s * inten, 0.04 * c * inten)
				torso_euler = Vector3(0.06 * breath_wave, 0.0, 0.0)
				head_pitch = -0.18 * inten
				head_yaw = 0.24 * s * inten
				wing_flap = -0.42 * inten
				wing_unfold = 0.0
				leg_knee_flex = 0.72 * inten
			"yield":
				grounded_legs_locked = true
				root_offset = Vector3(0.0, -0.04 * h * inten, -0.05 * l * inten)
				torso_euler = Vector3(-0.14 * inten, 0.16 * inten, 0.0)
				head_pitch = 0.26 * inten
				head_yaw = 0.32 * inten
				arm_raise_l = -0.22 * inten
				arm_raise_r = -0.22 * inten
				elbow_flex_l = -0.48 * inten
				elbow_flex_r = -0.48 * inten
				ear_twitch = -0.34 * inten
				tail_pitch = -0.36 * inten
			"howl":
				# Sustained solemn solo skyward arch
				grounded_legs_locked = true
				torso_euler = Vector3(-0.28 * inten, 0.0, 0.0)
				head_pitch = (-0.82 - 0.08 * s) * inten
				jaw_open = (0.56 + 0.08 * absf(s)) * inten
				ear_twitch = -0.28 * inten
				tail_pitch = -0.24 * inten
			"horn":
				# Bipedal war-horn blow with hoisted right hand
				grounded_legs_locked = true
				torso_euler = Vector3(-0.16 * inten, -0.28 * inten, 0.0)
				head_pitch = -0.34 * inten
				head_roll = 0.22 * inten
				jaw_open = 0.10 * inten
				arm_raise_r = -1.32 * inten
				elbow_flex_r = -1.42 * inten
				arm_raise_l = -0.25 * inten
				elbow_flex_l = -0.55 * inten
			"sound_alarm_howl":
				# Urgent staccato double-bark bursts with alert scanning head
				grounded_legs_locked = true
				var bark_burst: float = pow(maxf(0.0, s2), 2.0)
				torso_euler = Vector3(0.18 * inten, 0.16 * s * inten, 0.0)
				head_pitch = (-0.24 + 0.34 * bark_burst) * inten
				head_yaw = 0.56 * s2 * inten
				jaw_open = 0.58 * bark_burst * inten
				ear_twitch = 0.45 * inten
			"pack_howl":
				# Rhythmic rising chorus sway with sweeping head arc and high pack tail
				grounded_legs_locked = true
				torso_euler = Vector3(-0.20 * inten, 0.0, 0.24 * s * inten)
				head_pitch = (-0.58 + 0.26 * c) * inten
				head_yaw = 0.38 * c * inten
				jaw_open = (0.48 + 0.16 * s) * inten
				tail_pitch = 0.46 * inten
				tail_wag = 0.42 * s * inten
			"rooster_crow":
				grounded_legs_locked = true
				var crow_env: float = sin(clampf(ph / PI, 0.0, 1.0) * PI)
				torso_euler = Vector3(-0.26 * crow_env * inten, 0.0, 0.0)
				head_pitch = (-0.62 * crow_env - 0.08 * s2) * inten
				jaw_open = (0.58 * crow_env) * inten
				wing_flap = 0.56 * crow_env * inten
				wing_unfold = 0.55 * crow_env * inten
				tail_pitch = 0.32 * crow_env * inten
			"play_bow":
				# Canid social play invitation: forechest lowered, hindquarters raised, vigorous tail wag
				root_offset = Vector3(0.0, -0.06 * h * inten, 0.0)
				torso_euler = Vector3(0.38 * inten, 0.08 * s * inten, 0.0)
				head_pitch = -0.34 * inten
				head_yaw = 0.18 * s * inten
				jaw_open = 0.24 * inten
				tail_pitch = 0.42 * inten
				tail_wag = 0.62 * sin(ph * 3.5) * inten
				ear_twitch = 0.22 * inten
			"hiss_arch_back":
				# Feline defensive arch: dorsal spine flexed high, ears pinned, jaw open hissing
				grounded_legs_locked = true
				torso_euler = Vector3(-0.28 * inten, 0.0, 0.04 * s2 * inten)
				spine_wave = -0.32 * inten
				head_pitch = 0.14 * inten
				jaw_open = (0.48 + 0.08 * absf(s2)) * inten
				ear_twitch = -0.45 * inten
				tail_pitch = 0.58 * inten
				tail_wag = 0.14 * sin(ph * 4.0) * inten
			"dust_bathe":
				var wiggle: float = sin(ph * 4.0)
				root_offset = Vector3(0.02 * l * wiggle * inten, -0.14 * h * inten, 0.0)
				root_euler = Vector3(0.08 * inten, 0.12 * wiggle * inten, 0.28 * wiggle * inten)
				torso_euler = Vector3(0.10 * inten, 0.16 * wiggle * inten, 0.22 * wiggle * inten)
				wing_flap = 0.36 * absf(wiggle) * inten
				wing_ruffle = 0.26 * wiggle * inten
				head_yaw = 0.22 * wiggle * inten
			"bipedal_stand_roar":
				# Ursine rearing upright roar
				var rear_env: float = sin(clampf(ph / PI, 0.0, 1.0) * PI)
				root_offset = Vector3(0.0, 0.18 * h * rear_env * inten, -0.06 * l * rear_env * inten)
				root_euler = Vector3(-0.62 * rear_env * inten, 0.0, 0.06 * s2 * rear_env * inten)
				torso_euler = Vector3(-0.24 * rear_env * inten, 0.08 * s * inten, 0.0)
				head_pitch = -0.32 * rear_env * inten
				jaw_open = (0.64 * rear_env) * inten
				arm_raise_l = -0.75 * rear_env * inten
				arm_raise_r = -0.75 * rear_env * inten
				elbow_flex_l = -0.65 * inten
				elbow_flex_r = -0.65 * inten
			"antler_display":
				grounded_legs_locked = true
				torso_euler = Vector3(-0.10 * inten, 0.14 * s * inten, 0.06 * c * inten)
				head_pitch = (0.28 + 0.12 * c) * inten
				head_yaw = 0.44 * s * inten
				head_roll = 0.28 * s * inten
				ear_twitch = 0.20 * c * inten
			"throat_sac_croak":
				return _evaluate_amphibian_croak_pose(prim, chan, inten, ph)
			"bone_rattle_idle":
				grounded_legs_locked = true
				var clatter: float = sin(ph * 7.5) * pow(maxf(0.0, sin(ph * 0.9)), 3.0)
				torso_euler = Vector3(0.04 * breath_wave, 0.08 * clatter * inten, 0.06 * clatter * inten)
				head_yaw = 0.22 * clatter * inten
				jaw_open = 0.28 * absf(clatter) * inten
				arm_swing = 0.14 * clatter * inten
				elbow_flex_l = -0.35
				elbow_flex_r = -0.35
			"bicker_quarrel":
				# Rapid alternating jabbing arms + twisting torso + shouting jaw
				grounded_legs_locked = true
				var jab: float = sin(ph * 3.0)
				torso_euler = Vector3(-0.08 * s * inten, 0.28 * c * inten, 0.10 * s * inten)
				head_pitch = -0.14 * inten
				head_yaw = 0.42 * s * inten
				jaw_open = 0.44 * maxf(0.0, jab) * inten
				arm_raise_r = (-0.58 + 0.34 * jab) * inten
				arm_raise_l = (-0.38 - 0.28 * jab) * inten
				elbow_flex_r = -0.76 * inten
				elbow_flex_l = -0.62 * inten
				tail_wag = 0.36 * s2 * inten
				ear_twitch = -0.30 * inten
			"quarrel":
				# Square-off puffed chest thrust + sharp aggressive forward chin snap
				grounded_legs_locked = true
				torso_euler = Vector3(-0.26 * inten, 0.0, 0.0)
				head_pitch = (-0.32 + 0.24 * s2) * inten
				jaw_open = 0.54 * absf(s) * inten
				arm_raise_l = 0.22 * inten
				arm_raise_r = 0.22 * inten
				elbow_flex_l = -0.38 * inten
				elbow_flex_r = -0.38 * inten
				ear_twitch = -0.44 * inten
			"refuse":
				# Emphatic side-to-side head shake + lean back + pushing-away forearm
				grounded_legs_locked = true
				torso_euler = Vector3(-0.20 * inten, -0.16 * inten, 0.0)
				head_yaw = 0.76 * sin(ph * 3.6) * inten
				arm_raise_l = -0.74 * inten
				elbow_flex_l = -0.45 * inten
				arm_raise_r = 0.16 * inten
				jaw_open = 0.0
			"claim":
				# Towering dominant display: chest high, arms/wings flared wide, proud chin lift
				grounded_legs_locked = true
				root_offset = Vector3(0.0, 0.06 * h * inten, 0.0)
				torso_euler = Vector3(-0.30 * inten, 0.0, 0.0)
				head_pitch = -0.42 * inten
				arm_raise_l = -1.16 * inten
				arm_raise_r = -1.16 * inten
				elbow_flex_l = -0.26 * inten
				elbow_flex_r = -0.26 * inten
				wing_unfold = 0.86 * inten
				wing_flap = 0.56 * inten
				tail_pitch = 0.44 * inten
			"contest_food":
				# Low crouched tug-of-war yank with thrashing head roll & digging legs
				root_offset = Vector3(0.0, -0.11 * h * inten, 0.0)
				torso_euler = Vector3(0.42 * inten, 0.14 * s * inten, 0.0)
				head_pitch = 0.48 * inten
				head_roll = 0.44 * sin(ph * 4.2) * inten
				jaw_open = 0.36 * inten
				limb_stride = 0.58 * s2 * inten
				leg_knee_flex = 0.88 * inten
			"cackle_taunt":
				grounded_legs_locked = true
				var laugh: float = absf(sin(ph * 4.5))
				torso_euler = Vector3((-0.14 + 0.16 * laugh) * inten, 0.16 * s * inten, 0.06 * c * inten)
				head_pitch = (-0.26 + 0.18 * laugh) * inten
				head_yaw = 0.24 * s * inten
				jaw_open = (0.36 + 0.24 * laugh) * inten
				arm_raise_l = -0.42 * laugh * inten
				arm_raise_r = -0.68 * inten
				elbow_flex_l = -0.82 * inten
				elbow_flex_r = -0.45 * inten
			"chest_beat_roar":
				grounded_legs_locked = true
				var beat_drum: float = sin(ph * 5.2)
				torso_euler = Vector3(-0.18 * inten, 0.06 * beat_drum * inten, 0.04 * beat_drum * inten)
				head_pitch = -0.36 * inten
				jaw_open = (0.58 + 0.12 * absf(beat_drum)) * inten
				arm_raise_l = (-0.72 + 0.32 * beat_drum) * inten
				arm_raise_r = (-0.72 - 0.32 * beat_drum) * inten
				elbow_flex_l = -1.18 * inten
				elbow_flex_r = -1.18 * inten
			"tail_swish":
				grounded_legs_locked = true
				torso_euler = Vector3(0.02 * breath_wave, 0.05 * s * inten, 0.0)
				tail_wag = 0.68 * sin(ph * 2.2) * inten
				tail_pitch = 0.12 * c * inten
				ear_twitch = 0.12 * s * inten
			"paw_lick_groom":
				grounded_legs_locked = true
				var lick: float = sin(ph * 2.8)
				torso_euler = Vector3(0.16 * inten, 0.14 * inten, 0.05 * inten)
				head_pitch = (0.38 + 0.14 * lick) * inten
				head_yaw = 0.24 * inten
				jaw_open = 0.16 * maxf(0.0, lick) * inten
				arm_raise_r = (-0.64 + 0.16 * lick) * inten
				elbow_flex_r = -0.95 * inten
			"hoof_paw_ground":
				var scrape: float = sin(ph * 3.0)
				torso_euler = Vector3(0.14 * inten, 0.0, 0.04 * scrape * inten)
				head_pitch = (0.22 + 0.10 * scrape) * inten
				limb_stride = 0.44 * scrape * inten
				leg_knee_flex = 0.64 * inten
				ear_twitch = -0.24 * inten
				tail_wag = 0.28 * s * inten
			"shake_water":
				# Explosive high-frequency axial torso/head roll torsion
				var shake: float = sin(ph * 6.5)
				torso_euler = Vector3(0.04 * inten, 0.14 * shake * inten, 0.56 * shake * inten)
				head_roll = 0.68 * sin(ph * 6.5 - 0.5) * inten
				tail_wag = 0.62 * shake * inten
				ear_twitch = 0.55 * shake * inten
			"groom":
				# Slow methodical curved flank lick (zero axial roll shake!)
				grounded_legs_locked = true
				torso_euler = Vector3(0.26 * inten, 0.44 * inten, 0.0)
				head_pitch = (0.52 + 0.10 * s2) * inten
				head_yaw = 0.62 * inten
				jaw_open = 0.20 * absf(s2) * inten
			"groom_shake_water":
				# Two-phase: first half low shoulder rub, second half upward dry-off flutter
				var burst: float = 1.0 if s > 0.0 else 0.0
				var flutter: float = sin(ph * 7.0)
				root_offset = Vector3(0.0, lerpf(-0.10, 0.05, burst) * h * inten, 0.0)
				torso_euler = Vector3(lerpf(0.32, -0.10, burst) * inten, 0.0, burst * 0.44 * flutter * inten)
				head_pitch = lerpf(0.42, -0.18, burst) * inten
				wing_ruffle = burst * 0.55 * flutter * inten
			"shed":
				# Serpentine/chitin writhing molt wave
				torso_euler = Vector3(0.0, -0.34 * c * inten, 0.12 * s * inten)
				spine_wave = 0.62 * s * inten
				shell_pulse = 0.46 * absf(s2) * inten
				leg_splay = 0.36 * absf(c) * inten
				root_offset = Vector3(0.0, -0.04 * h * inten, 0.05 * l * s * inten)
			"haul":
				# Heavy forward-leaning grind
				root_offset = Vector3(0.0, -0.08 * h * inten + 0.02 * h * absf(s) * inten, 0.0)
				torso_euler = Vector3(0.40 * inten, 0.0, 0.06 * s * inten)
				head_pitch = 0.34 * inten
				limb_stride = 0.58 * s * inten
				leg_knee_flex = 0.66 * inten
				arm_swing = -0.45 * s * inten
				elbow_flex_l = -0.68 * inten
				elbow_flex_r = -0.68 * inten
			"pull":
				# Backward-leaning tug-of-war heave
				root_offset = Vector3(0.0, -0.04 * h * inten, -0.09 * l * absf(s) * inten)
				torso_euler = Vector3(-0.34 * inten, 0.0, 0.0)
				head_pitch = -0.22 * inten
				limb_stride = -0.48 * c * inten
				leg_knee_flex = 0.72 * inten
				arm_raise_l = -0.96 * inten
				arm_raise_r = -0.96 * inten
				elbow_flex_l = -0.35 * inten
				elbow_flex_r = -0.35 * inten
			"haul_cargo":
				# Burdened upright broad-shouldered waddle holding overhead/shoulder pack
				root_offset = Vector3(0.04 * h * s * inten, -0.03 * h * inten, 0.0)
				root_euler = Vector3(0.0, 0.0, 0.16 * s * inten)
				torso_euler = Vector3(0.08 * inten, 0.0, 0.22 * s * inten)
				limb_stride = 0.38 * s * inten
				leg_splay = 0.24 * inten
				arm_raise_l = -1.28 * inten
				arm_raise_r = -1.28 * inten
				elbow_flex_l = -1.32 * inten
				elbow_flex_r = -1.32 * inten
			"brace":
				# Immovable low wide defensive crouch
				root_offset = Vector3(0.0, -0.11 * h * inten, 0.0)
				torso_euler = Vector3(0.24 * inten, 0.0, 0.0)
				head_pitch = 0.28 * inten
				leg_splay = 0.42 * inten
				leg_knee_flex = 0.78 * inten
				arm_raise_l = -0.88 * inten
				arm_raise_r = -0.88 * inten
				elbow_flex_l = -1.25 * inten
				elbow_flex_r = -1.25 * inten
			"startle":
				# Explosive upward flinch-jump with flared limbs
				var jump: float = maxf(0.0, s)
				root_offset = Vector3(0.0, 0.16 * h * jump * inten, 0.0)
				torso_euler = Vector3(-0.32 * jump * inten, 0.0, 0.0)
				head_pitch = -0.36 * jump * inten
				arm_raise_l = -1.25 * jump * inten
				arm_raise_r = -1.25 * jump * inten
				wing_flap = 0.85 * jump * inten
				ear_twitch = 0.52 * inten
			"hit_flinch":
				# Sharp backward-diagonal whiplash recoil
				var hit_env: float = absf(s)
				root_offset = Vector3(0.0, -0.04 * h * hit_env * inten, -0.10 * l * hit_env * inten)
				torso_euler = Vector3(-0.38 * hit_env * inten, 0.34 * hit_env * inten, -0.26 * hit_env * inten)
				head_pitch = -0.44 * hit_env * inten
				head_yaw = 0.42 * hit_env * inten
				jaw_open = 0.48 * hit_env * inten
				ear_twitch = -0.40 * inten
			"stagger":
				# Dizzy off-balance stumbling lateral weave
				root_offset = Vector3(0.10 * l * s * inten, -0.05 * h * absf(c) * inten, 0.0)
				root_euler = Vector3(0.0, 0.0, 0.42 * s * inten)
				torso_euler = Vector3(0.12 * c * inten, 0.0, 0.36 * c * inten)
				head_roll = -0.48 * s * inten
				limb_stride = 0.54 * s * inten
				leg_knee_flex = 0.58 * inten
				arm_swing = 0.68 * c * inten
			"scan":
				# Deliberate wide horizon sweep
				grounded_legs_locked = true
				torso_euler = Vector3(0.0, 0.24 * s * inten, 0.0)
				head_pitch = -0.14 * inten
				head_yaw = 0.72 * s * inten
				tail_pitch = 0.18 * inten
			"look":
				# Focused target fixation with curious tilt
				grounded_legs_locked = true
				torso_euler = Vector3(-0.12 * inten, 0.0, 0.0)
				head_pitch = -0.36 * inten
				head_yaw = 0.22 * inten
				head_roll = 0.42 * c * inten
				ear_twitch = 0.26 * inten
			"sniff":
				# Low ground-hugging nose-bob tracking
				grounded_legs_locked = true
				torso_euler = Vector3(0.38 * inten, 0.0, 0.0)
				head_pitch = (0.64 + 0.14 * sin(ph * 5.0)) * inten
				jaw_open = 0.12 * absf(sin(ph * 5.0)) * inten
				tail_pitch = 0.36 * inten
			"glance":
				# Sudden brief over-the-shoulder snap check (frozen between spikes)
				grounded_legs_locked = true
				var snap: float = pow(maxf(0.0, s), 5.0)
				torso_euler = Vector3(0.0, -0.28 * snap * inten, 0.0)
				head_yaw = -0.88 * snap * inten
				head_roll = 0.18 * snap * inten
			"listen":
				# Frozen body + high-frequency asymmetric ear swivel
				grounded_legs_locked = true
				head_pitch = -0.10 * inten
				head_roll = -0.34 * s * inten
				ear_twitch = 0.68 * sin(ph * 3.4) * inten
			"nod":
				# Crisp vertical affirmative head dips
				grounded_legs_locked = true
				torso_euler = Vector3(0.10 * absf(s2) * inten, 0.0, 0.0)
				head_pitch = 0.52 * absf(s2) * inten
			"parley":
				# Diplomatic open-palms alternating conversational gesture (upright, wide yaw)
				grounded_legs_locked = true
				torso_euler = Vector3(-0.08 * inten, 0.36 * s * inten, 0.08 * c * inten)
				head_yaw = 0.52 * c * inten
				head_roll = 0.24 * s * inten
				jaw_open = 0.26 * absf(s2) * inten
				arm_raise_l = (-0.88 + 0.52 * s) * inten
				arm_raise_r = (-0.34 - 0.48 * s) * inten
				elbow_flex_l = -0.36 * inten
				elbow_flex_r = -0.52 * inten
				tail_wag = 0.44 * s * inten
			"speak":
				# Expressive talking jaw articulation + right-hand cadence
				grounded_legs_locked = true
				var talk: float = sin(ph * 3.6)
				head_pitch = 0.16 * talk * inten
				jaw_open = 0.42 * absf(talk) * inten
				jaw_lateral = 0.08 * c * inten
				arm_raise_r = (-0.52 + 0.26 * sin(ph * 2.4)) * inten
				elbow_flex_r = -1.05 * inten
			"signal":
				# High sweeping overhead right-arm beacon wave
				grounded_legs_locked = true
				torso_euler = Vector3(0.0, 0.0, -0.18 * inten)
				head_pitch = -0.28 * inten
				head_yaw = -0.34 * inten
				arm_raise_r = (-1.48 + 0.16 * s) * inten
				elbow_flex_r = -0.22 * inten
				arm_raise_l = 0.18 * inten
			"offer":
				# Deep respectful kneeling bow presenting with extended forward forearms
				root_offset = Vector3(0.0, -0.10 * h * inten, 0.04 * l * inten)
				torso_euler = Vector3(0.62 * inten, 0.0, 0.0)
				head_pitch = 0.56 * inten
				leg_knee_flex = 0.78 * inten
				arm_raise_l = -0.36 * inten
				arm_raise_r = -0.36 * inten
				elbow_flex_l = -0.38 * inten
				elbow_flex_r = -0.38 * inten
			"huddle":
				# Cold shivering tight inward crouch with rapid lateral chill tremor & wrapped elbows
				var shiver: float = sin(ph * 9.0)
				root_offset = Vector3(0.0, -0.15 * h * inten, -0.04 * l * inten)
				root_euler = Vector3(0.0, 0.0, 0.26 * s * inten)
				torso_euler = Vector3(0.16 * inten, 0.0, 0.36 * shiver * inten)
				head_pitch = 0.22 * inten
				head_roll = 0.42 * c * inten
				head_yaw = 0.28 * shiver * inten
				arm_raise_l = 0.34 * inten
				arm_raise_r = 0.34 * inten
				elbow_flex_l = -1.68 * inten
				elbow_flex_r = -1.68 * inten
				leg_splay = -0.22 * inten
				ear_twitch = -0.42 * inten
			"bask":
				# Flat belly sprawl basking with wide splayed legs & turned head
				root_offset = Vector3(0.0, -0.19 * h * inten, 0.0)
				torso_euler = Vector3(0.08 * inten, 0.0, 0.04 * breath_wave)
				head_yaw = 0.52 * inten
				head_roll = 0.32 * inten
				leg_splay = 0.65 * inten
				arm_raise_l = 0.28 * inten
				arm_raise_r = 0.28 * inten
				tail_wag = 0.12 * s * inten
			"sun_bask":
				# Skyward stretching warmth soak: arched back, uplifted chin, spread wings/arms
				root_offset = Vector3(0.0, -0.10 * h * inten, 0.0)
				torso_euler = Vector3(-0.28 * inten + 0.04 * breath_wave, 0.0, 0.0)
				head_pitch = -0.46 * inten
				head_yaw = -0.28 * inten
				arm_raise_l = -0.62 * inten
				arm_raise_r = -0.62 * inten
				elbow_flex_l = -0.15 * inten
				elbow_flex_r = -0.15 * inten
				wing_unfold = 0.68 * inten
				wing_flap = 0.22 * inten
			"relax":
				# Upright loose-limbed sway & sigh
				root_offset = Vector3(0.0, -0.04 * h * inten, 0.0)
				torso_euler = Vector3(0.02 * breath_wave, 0.0, 0.16 * s * inten)
				head_roll = -0.24 * c * inten
				arm_raise_l = 0.18 * inten
				arm_raise_r = 0.18 * inten
				elbow_flex_l = -0.10 * inten
				elbow_flex_r = -0.10 * inten
				tail_wag = 0.38 * s * inten
			"settle":
				# Active circling-down nesting turn
				root_offset = Vector3(0.0, -0.12 * h * inten, 0.0)
				root_euler = Vector3(0.0, 0.62 * s * inten, 0.0)
				torso_euler = Vector3(0.18 * inten, 0.42 * c * inten, 0.0)
				head_pitch = 0.44 * inten
				limb_stride = 0.38 * s2 * inten
				arm_raise_l = -0.48 * maxf(0.0, s) * inten
			"sit":
				# Upright haunches-down sit: torso proud & tilted back, folded hind knees, alert head
				root_offset = Vector3(0.0, -0.15 * h * inten, 0.0)
				root_euler = Vector3(-0.24 * inten, 0.0, 0.0)
				torso_euler = Vector3(-0.34 * inten, 0.0, 0.0)
				head_pitch = -0.16 * inten
				head_yaw = 0.18 * c * inten
				leg_knee_flex = 1.24 * inten
				ear_twitch = 0.36 * inten
				tail_pitch = -0.18 * inten
				tail_wag = 0.55 * s * inten
			"lie_down":
				# Full lateral flank recumbency rolled onto side
				root_offset = Vector3(0.0, -0.21 * h * inten, 0.0)
				root_euler = Vector3(0.0, 0.0, 0.44 * inten)
				torso_euler = Vector3(0.04 * breath_wave, 0.0, 0.14 * inten)
				head_pitch = 0.52 * inten
				head_roll = -0.42 * inten
				leg_knee_flex = 0.72 * inten
				ear_twitch = -0.35 * inten
			"nest":
				# Brooding tucked shuffle with rapid lateral wing-tuck shimmy
				root_offset = Vector3(0.0, -0.16 * h * inten, 0.0)
				torso_euler = Vector3(0.14 * inten, 0.0, 0.26 * sin(ph * 3.5) * inten)
				head_pitch = 0.24 * inten
				head_yaw = -0.38 * s * inten
				wing_flap = -0.35 * inten
				wing_ruffle = 0.42 * sin(ph * 4.0) * inten
				tail_pitch = 0.45 * inten
			"crouch":
				# Coiled predatory ambush spring: low torso, cocked arms, high knee spring, forward glare
				root_offset = Vector3(0.0, -0.13 * h * inten, 0.0)
				torso_euler = Vector3(0.34 * inten, 0.0, 0.0)
				head_pitch = -0.32 * inten
				leg_knee_flex = 1.05 * inten
				arm_raise_l = -0.82 * inten
				arm_raise_r = -0.82 * inten
				elbow_flex_l = -1.25 * inten
				elbow_flex_r = -1.25 * inten
				ear_twitch = 0.32 * inten
				tail_pitch = -0.28 * inten
				tail_wag = 0.14 * sin(ph * 4.0) * inten
			"doze":
				# Slumped side-leaning drowsy lull with heavy head roll
				grounded_legs_locked = false
				root_offset = Vector3(0.0, -0.15 * h * inten + 0.008 * h * breath_wave, 0.0)
				root_euler = Vector3(0.0, 0.0, 0.28 * inten)
				torso_euler = Vector3(0.10 * inten + 0.025 * breath_wave, 0.0, 0.16 * inten)
				head_pitch = (0.42 + 0.08 * s) * inten
				head_roll = 0.46 * inten
				ear_twitch = -0.34 * inten
			"nod_off":
				# Slow downward drift followed by sudden startled snap-awake recoil!
				grounded_legs_locked = false
				var cyc_n: float = fposmod(ph * 1.4, TAU) / TAU
				var snap: float = 1.0 if cyc_n > 0.65 else 0.0
				root_offset = Vector3(0.0, lerpf(-0.08, 0.06, snap) * h * inten, 0.0)
				torso_euler = Vector3(lerpf(0.24, -0.34, snap) * inten, 0.0, 0.0)
				head_pitch = lerpf(0.56, -0.58, snap) * inten
				head_yaw = (0.34 * s if snap > 0.5 else 0.0) * inten
				arm_raise_l = (-0.62 * snap) * inten
				arm_raise_r = (-0.62 * snap) * inten
				ear_twitch = lerpf(-0.22, 0.82, snap) * inten
			"sleep":
				# Curled side rest with gentle steady breath
				root_offset = Vector3(0.0, -0.20 * h * inten + 0.010 * h * breath_wave, 0.0)
				root_euler = Vector3(0.08 * inten, 0.0, 0.26 * inten)
				torso_euler = Vector3(0.03 * breath_wave, 0.18 * inten, 0.0)
				head_pitch = 0.42 * inten
				head_yaw = 0.35 * inten
				ear_twitch = -0.28 * inten
			"deep_sleep":
				# Flat sprawling deep slumber with heavy rib expansion & dream twitch
				var dream: float = pow(maxf(0.0, s), 5.0)
				root_offset = Vector3(0.0, -0.21 * h * inten + 0.014 * h * breath_wave, 0.0)
				root_euler = Vector3(0.0, 0.0, -0.14 * inten)
				torso_euler = Vector3(0.12 * breath_wave, 0.0, 0.0)
				head_pitch = 0.56 * inten
				jaw_open = 0.18 * maxf(0.0, breath_wave) * inten
				leg_splay = 0.48 * inten
				tail_wag = 0.28 * dream * inten
			"dance":
				# Groovy rhythmic side-to-side hip/shoulder step
				root_offset = Vector3(0.05 * l * s * inten, 0.06 * h * absf(s2) * inten, 0.0)
				root_euler = Vector3(-0.04 * c * inten, 0.38 * s * inten, 0.16 * c * inten)
				torso_euler = Vector3(-0.06 * c * inten, 0.26 * s * inten, 0.14 * c * inten)
				head_yaw = 0.32 * c * inten
				limb_stride = 0.48 * s2 * inten
				leg_knee_flex = 0.54 * inten
				arm_raise_l = (-0.65 + 0.36 * s) * inten
				arm_raise_r = (-0.65 - 0.36 * s) * inten
				elbow_flex_l = -0.86 * inten
				elbow_flex_r = -0.86 * inten
				tail_wag = 0.46 * s2 * inten
			"celebrate_dance":
				# High jubilant vertical victory jumps with both arms thrust skyward
				var hop_v: float = maxf(0.0, s2)
				root_offset = Vector3(0.0, 0.18 * h * hop_v * inten, 0.0)
				torso_euler = Vector3(-0.24 * inten, 0.0, 0.0)
				head_pitch = -0.34 * inten
				jaw_open = 0.48 * hop_v * inten
				arm_raise_l = -1.48 * inten
				arm_raise_r = -1.48 * inten
				elbow_flex_l = -0.24 * inten
				elbow_flex_r = -0.24 * inten
				leg_knee_flex = (0.24 * hop_v + 0.72 * (1.0 - hop_v)) * inten
				ear_twitch = 0.34 * inten
			"tantrum":
				# Wild flailing fists + furious head thrashing
				var stomp: float = sin(ph * 3.0)
				root_offset = Vector3(0.04 * l * stomp * inten, 0.07 * h * absf(stomp) * inten, 0.03 * l * c * inten)
				torso_euler = Vector3(0.16 * stomp * inten, 0.28 * s * inten, 0.18 * stomp * inten)
				head_pitch = -0.24 * inten
				head_yaw = 0.56 * stomp * inten
				jaw_open = 0.58 * absf(stomp) * inten
				limb_stride = 0.72 * stomp * inten
				leg_knee_flex = 0.78 * inten
				arm_raise_l = (-0.84 + 0.42 * stomp) * inten
				arm_raise_r = (-0.84 - 0.42 * stomp) * inten
				elbow_flex_l = -0.95 * inten
				elbow_flex_r = -0.95 * inten
				ear_twitch = -0.38 * inten
				tail_wag = 0.54 * stomp * inten
			"frustrated_stomp":
				# Deliberate heavy ground stomp with clenched arms & downward glare
				var imp: float = pow(maxf(0.0, s), 3.0)
				root_offset = Vector3(0.0, -0.10 * h * imp * inten, 0.0)
				torso_euler = Vector3(0.32 * imp * inten, 0.0, 0.0)
				head_pitch = 0.28 * inten
				limb_stride = 0.65 * imp * inten
				leg_knee_flex = 0.92 * inten
				arm_raise_l = -0.35 * inten
				arm_raise_r = -0.35 * inten
				elbow_flex_l = -1.35 * inten
				elbow_flex_r = -1.35 * inten
			"flee_panic":
				return _evaluate_smooth_flee_pose(prim, chan, inten, ph)
			"rout":
				return _evaluate_smooth_flee_pose(prim, chan, inten, ph)
			"roast_food":
				# Leaning over hearth turning a roasting skewer slowly with eager sniffing bob
				grounded_legs_locked = false
				root_offset = Vector3(0.0, -0.09 * h * inten + 0.012 * h * breath_wave, 0.03 * l * inten)
				torso_euler = Vector3((0.24 + 0.04 * s) * inten, 0.08 * c * inten, 0.03 * s * inten)
				head_pitch = (0.30 + 0.06 * sin(ph * 1.8)) * inten
				head_yaw = 0.14 * c * inten
				jaw_open = 0.16 * maxf(0.0, sin(ph * 2.1)) * inten
				arm_raise_r = (-0.72 + 0.14 * s) * inten
				arm_raise_l = (-0.54 - 0.10 * s) * inten
				elbow_flex_r = (-0.98 + 0.16 * c) * inten
				elbow_flex_l = -0.82 * inten
				leg_knee_flex = 0.42 * inten
				tail_wag = 0.24 * s * inten
			"warm_fire":
				# Crouched close to embers extending both hands forward with slow comfort sway
				grounded_legs_locked = false
				var ease_sway: float = sin(ph * 1.2)
				root_offset = Vector3(0.0, -0.11 * h * inten + 0.008 * h * breath_wave, 0.0)
				torso_euler = Vector3(0.20 * inten, 0.05 * ease_sway * inten, 0.04 * ease_sway * inten)
				head_pitch = 0.14 * inten
				arm_raise_l = (-0.82 + 0.06 * s2) * inten
				arm_raise_r = (-0.82 - 0.06 * s2) * inten
				elbow_flex_l = -0.68 * inten
				elbow_flex_r = -0.68 * inten
				leg_knee_flex = 0.50 * inten
				ear_twitch = 0.14 * ease_sway * inten
			"doze_nod":
				# Heavy drooping head dip while perched on watch, ending in sudden startled snap-back
				grounded_legs_locked = false
				var d_cyc: float = fposmod(ph * 1.15, TAU) / TAU
				var d_snap: float = 1.0 if d_cyc > 0.72 else 0.0
				root_offset = Vector3(0.0, lerpf(-0.07, 0.04, d_snap) * h * inten, 0.0)
				torso_euler = Vector3(lerpf(0.26, -0.22, d_snap) * inten, 0.0, lerpf(0.08 * s, 0.0, d_snap) * inten)
				head_pitch = lerpf(0.58 * (0.65 + 0.35 * d_cyc), -0.44, d_snap) * inten
				head_roll = lerpf(0.28, 0.0, d_snap) * inten
				arm_raise_l = lerpf(0.18, -0.46, d_snap) * inten
				arm_raise_r = lerpf(0.18, -0.46, d_snap) * inten
				elbow_flex_l = -0.32 * inten
				elbow_flex_r = -0.32 * inten
				ear_twitch = lerpf(-0.26, 0.78, d_snap) * inten
			"blow_alarm_horn":
				# Deep inhale lean-back with horn hand clamped near mouth and wide warning call
				var blast: float = _smooth01(sin(ph * 1.6) * 0.5 + 0.5)
				root_offset = Vector3(0.0, 0.04 * h * blast * inten, -0.05 * l * blast * inten)
				torso_euler = Vector3((-0.18 - 0.18 * blast) * inten, 0.12 * blast * inten, 0.0)
				head_pitch = (-0.28 - 0.26 * blast) * inten
				jaw_open = 0.62 * blast * inten
				arm_raise_r = (-1.18 - 0.16 * blast) * inten
				arm_raise_l = (-0.52 + 0.18 * blast) * inten
				elbow_flex_r = -1.42 * inten
				elbow_flex_l = -0.78 * inten
				leg_knee_flex = 0.28 * inten
				ear_twitch = 0.54 * blast * inten
			"point_taunt":
				# Aggressive jabbing callout arm toward intruder with mocking torso twist and cackle
				var jab: float = maxf(0.0, sin(ph * 2.6))
				root_offset = Vector3(0.0, -0.04 * h * inten + 0.05 * h * jab * inten, 0.06 * l * jab * inten)
				torso_euler = Vector3(0.16 * inten, (-0.26 + 0.42 * jab) * inten, 0.06 * s * inten)
				head_pitch = -0.18 * inten
				head_yaw = 0.18 * s * inten
				jaw_open = 0.52 * absf(sin(ph * 3.8)) * inten
				arm_raise_r = (-1.22 - 0.18 * jab) * inten
				arm_raise_l = (0.28 - 0.22 * s) * inten
				elbow_flex_r = -0.18 * inten
				elbow_flex_l = -0.84 * inten
				tail_wag = 0.48 * s2 * inten
			"rock_toss":
				# Windup coil twist -> rapid overhead improvised throw -> follow-through lunge
				var t_cyc: float = fposmod(ph, TAU) / TAU
				var wind: float = _smooth01(t_cyc / 0.42) * (1.0 - _smooth01((t_cyc - 0.42) / 0.18))
				var throw_f: float = _smooth01((t_cyc - 0.42) / 0.18) * (1.0 - _smooth01((t_cyc - 0.60) / 0.40))
				root_offset = Vector3(0.0, -0.06 * h * wind * inten, (0.14 * throw_f - 0.06 * wind) * l * inten)
				torso_euler = Vector3((-0.26 * wind + 0.34 * throw_f) * inten, (0.48 * wind - 0.52 * throw_f) * inten, 0.0)
				head_pitch = (-0.18 * wind + 0.22 * throw_f) * inten
				arm_raise_r = (-1.48 * wind - 0.46 * throw_f) * inten
				arm_raise_l = (-0.42 * wind + 0.32 * throw_f) * inten
				elbow_flex_r = (-1.12 * wind - 0.12 * throw_f) * inten
				elbow_flex_l = -0.58 * inten
				limb_stride = (0.48 * throw_f - 0.24 * wind) * inten
				leg_knee_flex = (0.64 * wind + 0.36 * throw_f) * inten
			"cower_rain":
				# Hunched low under rain with both forearms raised to shield crown and quick chills
				var chill: float = sin(ph * 7.5)
				root_offset = Vector3(0.0, -0.14 * h * inten, -0.02 * l * inten)
				torso_euler = Vector3(0.28 * inten, 0.0, 0.12 * chill * inten)
				head_pitch = 0.34 * inten
				head_roll = 0.18 * s * inten
				arm_raise_l = -1.16 * inten
				arm_raise_r = -1.16 * inten
				elbow_flex_l = -1.52 * inten
				elbow_flex_r = -1.52 * inten
				leg_knee_flex = 0.68 * inten
				ear_twitch = -0.52 * inten
			"campfire_banter":
				# Lively conversational gestures, alternating hand sweeps, chuckles, and head nods
				var talk_w: float = sin(ph * 2.2)
				root_offset = Vector3(0.02 * l * s * inten, -0.03 * h * inten + 0.02 * h * absf(talk_w) * inten, 0.0)
				torso_euler = Vector3((0.08 + 0.08 * c) * inten, 0.22 * talk_w * inten, 0.08 * s * inten)
				head_pitch = 0.18 * s2 * inten
				head_yaw = 0.26 * c * inten
				jaw_open = 0.34 * absf(sin(ph * 3.4)) * inten
				arm_raise_l = (-0.64 + 0.34 * talk_w) * inten
				arm_raise_r = (-0.64 - 0.34 * talk_w) * inten
				elbow_flex_l = (-0.92 + 0.22 * c) * inten
				elbow_flex_r = (-0.92 - 0.22 * c) * inten
				tail_wag = 0.36 * talk_w * inten
			"celebrate_beat":
				# Alternating rhythmic chest-drum beat and joyful bounce hops around camp fire
				var beat: float = sin(ph * 3.2)
				var b_hop: float = maxf(0.0, s2)
				root_offset = Vector3(0.0, 0.12 * h * b_hop * inten, 0.0)
				torso_euler = Vector3(-0.20 * inten, 0.16 * beat * inten, 0.08 * s * inten)
				head_pitch = -0.26 * inten
				jaw_open = 0.44 * absf(beat) * inten
				arm_raise_l = (-0.88 + 0.38 * beat) * inten
				arm_raise_r = (-0.88 - 0.38 * beat) * inten
				elbow_flex_l = -1.28 * inten
				elbow_flex_r = -1.28 * inten
				leg_knee_flex = (0.28 + 0.42 * (1.0 - b_hop)) * inten
				ear_twitch = 0.30 * inten
			"grab_weapon":
				# Rapid stoop down to weapon rack followed by sweeping draw-up into guard stance
				var g_cyc: float = fposmod(ph * 1.1, TAU) / TAU
				var stoop: float = _smooth01(g_cyc / 0.40) * (1.0 - _smooth01((g_cyc - 0.40) / 0.25))
				var rise: float = _smooth01((g_cyc - 0.45) / 0.25)
				root_offset = Vector3(0.0, (-0.16 * stoop + 0.02 * rise) * h * inten, 0.08 * l * stoop * inten)
				torso_euler = Vector3((0.46 * stoop - 0.08 * rise) * inten, (-0.18 * stoop + 0.20 * rise) * inten, 0.0)
				head_pitch = (0.34 * stoop - 0.14 * rise) * inten
				arm_raise_r = (-0.64 * stoop - 0.92 * rise) * inten
				arm_raise_l = (-0.42 * stoop - 0.24 * rise) * inten
				elbow_flex_r = (-0.36 * stoop - 0.98 * rise) * inten
				elbow_flex_l = -0.52 * inten
				leg_knee_flex = (0.96 * stoop + 0.32 * rise) * inten
			"monster_sentry_scan":
				# Grounded watchtower/gate sentinel: planted feet (0 leg jitter), smooth panoramic
				# horizon sweep with peering torso counter-turn and raised lookout forearm.
				grounded_legs_locked = true
				var sweep: float = sin(ph * 0.72)
				var peer: float = _c2_smootherstep(0.5 + 0.5 * cos(ph * 0.72))
				root_offset = Vector3(0.0, 0.008 * h * breath_wave, 0.015 * l * peer * inten)
				torso_euler = Vector3((0.05 + 0.03 * breath_wave) * inten, 0.22 * sweep * inten, 0.025 * sweep * inten)
				head_pitch = (-0.06 + 0.06 * peer) * inten
				head_yaw = 0.54 * sweep * inten
				head_roll = -0.05 * sweep * inten
				arm_raise_l = (-0.62 - 0.14 * peer) * inten
				arm_raise_r = (-0.28 + 0.06 * sweep) * inten
				elbow_flex_l = -1.08 * inten
				elbow_flex_r = -0.42 * inten
				ear_twitch = (0.28 + 0.18 * absf(sweep)) * inten
				tail_wag = 0.10 * sweep * inten
			"monster_campfire_gather":
				# Warm hearth huddle: grounded low crouch around fire, gentle breathing sway,
				# alternating hand-warming & skewer-turning with relaxed campfire banter nods.
				grounded_legs_locked = true
				var warmth_sway: float = sin(ph * 0.85)
				var banter_nod: float = sin(ph * 1.35)
				root_offset = Vector3(0.0, -0.10 * h * inten + 0.010 * h * breath_wave, 0.02 * l * inten)
				torso_euler = Vector3((0.20 + 0.03 * breath_wave) * inten, 0.10 * warmth_sway * inten, 0.04 * warmth_sway * inten)
				head_pitch = (0.18 + 0.07 * banter_nod) * inten
				head_yaw = 0.16 * warmth_sway * inten
				jaw_open = 0.18 * maxf(0.0, sin(ph * 1.9)) * inten
				arm_raise_l = (-0.76 + 0.08 * warmth_sway) * inten
				arm_raise_r = (-0.80 - 0.10 * warmth_sway) * inten
				elbow_flex_l = (-0.78 + 0.10 * banter_nod) * inten
				elbow_flex_r = (-0.84 - 0.10 * banter_nod) * inten
				leg_knee_flex = 0.48 * inten
				tail_wag = 0.16 * warmth_sway * inten
			"monster_alarm_horn":
				# Smooth C2-enveloped horn blast / war-howl rally: deep inhale chest arch, horn
				# arm brought cleanly to mouth, off-arm beckoning campmates into formation.
				grounded_legs_locked = true
				var call_env: float = _c2_smootherstep(0.5 + 0.5 * sin(ph * 1.15 - 0.6))
				root_offset = Vector3(0.0, 0.035 * h * call_env * inten, -0.04 * l * call_env * inten)
				torso_euler = Vector3((-0.14 - 0.16 * call_env) * inten, 0.10 * call_env * inten, 0.0)
				head_pitch = (-0.24 - 0.24 * call_env) * inten
				head_yaw = 0.14 * sin(ph * 0.9) * inten
				jaw_open = (0.20 + 0.44 * call_env) * inten
				arm_raise_r = (-0.98 - 0.28 * call_env) * inten
				arm_raise_l = (-0.42 - 0.36 * call_env) * inten
				elbow_flex_r = (-1.18 - 0.22 * call_env) * inten
				elbow_flex_l = (-0.54 - 0.18 * call_env) * inten
				leg_knee_flex = 0.24 * inten
				ear_twitch = 0.48 * call_env * inten
				tail_pitch = 0.22 * call_env * inten
			"monster_ambush_crouch":
				# Reed/web stillness ambush: low coiled center of gravity, knees deeply bent,
				# claws/spear ready, ultra-low breathing motion so silhouette stays menacingly still.
				grounded_legs_locked = true
				var coil_breath: float = 0.5 * breath_wave
				root_offset = Vector3(0.0, -0.16 * h * inten + 0.006 * h * coil_breath, 0.04 * l * inten)
				torso_euler = Vector3((0.30 + 0.02 * coil_breath) * inten, 0.06 * sin(ph * 0.45) * inten, 0.0)
				head_pitch = (0.22 - 0.04 * coil_breath) * inten
				head_yaw = 0.12 * sin(ph * 0.55) * inten
				arm_raise_l = -0.66 * inten
				arm_raise_r = -0.74 * inten
				elbow_flex_l = -1.04 * inten
				elbow_flex_r = -1.12 * inten
				leg_knee_flex = 0.88 * inten
				leg_splay = 0.26 * inten
				ear_twitch = -0.32 * inten
				tail_pitch = -0.28 * inten
				tail_wag = 0.08 * sin(ph * 0.65) * inten
			"monster_raid_march":
				# Weighted raiding patrol stride coupled to Motion v2 actual planar speed (zero
				# treadmill spin at halt, crisp shoulder roll & weapon-ready off-arm cadence).
				root_offset = Vector3(0.028 * h * s * inten, 0.028 * h * absf(s) * inten, 0.018 * l * absf(s) * inten)
				root_euler = Vector3(0.07 * inten, 0.06 * s * inten, -0.03 * s * inten)
				torso_euler = Vector3(0.09 * inten, -0.12 * s * inten, 0.035 * s * inten)
				limb_stride = 0.58 * s * inten
				leg_knee_flex = 0.72 * inten
				arm_swing = -0.52 * s * inten
				arm_raise_r = -0.32 * inten
				elbow_flex_l = -0.44 * inten
				elbow_flex_r = -0.64 * inten
				head_pitch = 0.04 * inten
				head_yaw = 0.12 * c * inten
				tail_wag = 0.18 * c * inten
				spine_wave = 0.14 * s * inten
			"hop":
				var hop_arc: float = maxf(0.0, s)
				root_offset = Vector3(0.0, 0.22 * h * hop_arc * inten, 0.10 * l * hop_arc * inten)
				torso_euler = Vector3((-0.18 * hop_arc + 0.12 * (1.0 - hop_arc)) * inten, 0.0, 0.0)
				limb_stride = 0.68 * s * inten
				leg_knee_flex = (0.92 * (1.0 - hop_arc) + 0.25 * hop_arc) * inten
				tail_wag = 0.18 * c * inten
			"drift":
				# Serene buoyant float with gentle fin sway
				core_bob = 0.06 * h * s * inten
				root_offset = Vector3(0.0, core_bob, 0.0)
				torso_euler = Vector3(0.0, 0.0, 0.10 * c * inten)
				arm_raise_l = (-0.18 + 0.10 * s) * inten
				arm_raise_r = (-0.18 + 0.10 * s) * inten
			"turn":
				# Sharp horizontal C-bend steering yaw
				root_euler = Vector3(0.0, 0.58 * s * inten, 0.0)
				torso_euler = Vector3(0.0, 0.42 * s * inten, 0.0)
				head_yaw = 0.65 * s * inten
				tail_wag = -0.58 * s * inten
			"swim":
				# Active sinusoidal S-wave forward propulsion
				root_offset = Vector3(0.0, 0.02 * h * c * inten, 0.08 * l * absf(s) * inten)
				spine_wave = 0.54 * s * inten
				tail_wag = 0.88 * c * inten
				limb_stride = 0.55 * s * inten
				arm_swing = -0.62 * s * inten
			"dive":
				# Steep nose-down vertical plunge
				root_offset = Vector3(0.0, -0.14 * h * absf(s) * inten, 0.0)
				root_euler = Vector3(0.68 * inten, 0.0, 0.0)
				torso_euler = Vector3(0.34 * inten, 0.0, 0.0)
				head_pitch = 0.42 * inten
				arm_raise_l = 0.65 * inten
				arm_raise_r = 0.65 * inten
				tail_pitch = -0.44 * inten
			"surface":
				# Steep breaching nose-up ascent with gasp
				root_offset = Vector3(0.0, 0.20 * h * maxf(0.0, s) * inten, 0.0)
				root_euler = Vector3(-0.64 * inten, 0.0, 0.0)
				torso_euler = Vector3(-0.32 * inten, 0.0, 0.0)
				head_pitch = -0.48 * inten
				jaw_open = 0.44 * inten
				arm_raise_l = -0.58 * inten
				arm_raise_r = -0.58 * inten
				tail_pitch = 0.46 * inten
			"bank":
				# Steep axial hydrofoil/wing banking carve
				root_euler = Vector3(0.0, 0.0, 0.78 * s * inten)
				torso_euler = Vector3(0.0, 0.0, 0.42 * s * inten)
				head_roll = -0.45 * s * inten
				wing_asym_l = 0.65 * s * inten
				wing_asym_r = -0.65 * s * inten
			"takeoff":
				# Explosive climbing launch: steep pitch up, massive downstroke, trailing thrust legs
				var climb_u: float = clampf(fmod(ph, TAU) / TAU, 0.0, 1.0)
				root_offset = Vector3(0.0, (-0.08 + 0.42 * climb_u) * h * inten, 0.0)
				root_euler = Vector3(-0.48 * inten, 0.0, 0.0)
				torso_euler = Vector3(-0.32 * inten, 0.0, 0.0)
				head_pitch = -0.38 * inten
				wing_flap = 1.25 * sin(ph * 2.0) * inten
				wing_unfold = 1.0 * inten
				limb_stride = 0.85 * inten
				leg_knee_flex = 0.18 * inten
			"fly_flap":
				# Level cruising figure-8 wingbeat with tucked legs & counter-pumping tail
				root_offset = Vector3(0.0, (0.26 - 0.07 * c) * h * inten, 0.0)
				torso_euler = Vector3(0.08 * inten, 0.0, 0.0)
				wing_flap = 0.88 * s * inten
				wing_unfold = 0.96 * inten
				leg_knee_flex = 0.85 * inten
				tail_pitch = -0.24 * s * inten
			"fly_glide":
				# Locked wide dihedral soar with gentle bank, tucked airborne legs & downward head scan
				root_offset = Vector3(0.0, (0.30 + 0.03 * s) * h * inten, 0.0)
				root_euler = Vector3(0.0, 0.0, 0.34 * s * inten)
				head_pitch = 0.32 * inten
				head_yaw = 0.42 * c * inten
				wing_flap = 0.14 * inten
				wing_unfold = 1.0 * inten
				leg_knee_flex = 0.90 * inten
				tail_pitch = 0.12 * inten
			"land":
				# High-angle airbrake flare: cupped wings, forward-extended talons, braking tail drop
				var desc_u: float = clampf(fmod(ph, TAU) / TAU, 0.0, 1.0)
				root_offset = Vector3(0.0, (0.28 - 0.24 * desc_u) * h * inten, 0.0)
				root_euler = Vector3(-0.52 * inten, 0.0, 0.0)
				torso_euler = Vector3(-0.36 * inten, 0.0, 0.0)
				head_pitch = 0.48 * inten
				wing_flap = (0.65 + 0.25 * c) * inten
				wing_unfold = 0.92 * inten
				limb_stride = -0.88 * inten
				leg_knee_flex = 0.22 * inten
				tail_pitch = -0.62 * inten
			"fly":
				# Agile weaving flight with banking roll, tucked airborne legs & asymmetric wing trim
				root_offset = Vector3(0.12 * l * s * inten, 0.28 * h * inten, 0.0)
				root_euler = Vector3(0.0, 0.36 * c * inten, -0.44 * s * inten)
				wing_asym_l = 0.48 * s * inten
				wing_asym_r = -0.48 * s * inten
				wing_flap = 0.55 * s2 * inten
				wing_unfold = 0.90 * inten
				leg_knee_flex = 0.85 * inten
			"coil":
				grounded_legs_locked = false
				torso_euler = Vector3(0.06 * inten, 0.22 * s * inten, 0.06 * c * inten)
				spine_wave = 0.48 * s * inten
				tail_wag = 0.72 * s * inten
			"roar":
				grounded_legs_locked = true
				var roar_env: float = pow(sin(clampf(fmod(ph, PI) / PI, 0.0, 1.0) * PI), 1.4)
				torso_euler = Vector3(-0.24 * roar_env * inten, 0.0, 0.0)
				head_pitch = -0.44 * roar_env * inten
				jaw_open = 0.66 * roar_env * inten
				ear_twitch = -0.32 * roar_env * inten
			"graze":
				grounded_legs_locked = true
				torso_euler = Vector3(0.24 * inten, 0.0, 0.0)
				head_pitch = (0.56 + 0.08 * s2) * inten
				jaw_open = 0.16 * absf(s2) * inten
			"draw_bow":
				grounded_legs_locked = true
				torso_euler = Vector3(0.04 * inten, -0.36 * inten, 0.0)
				head_yaw = 0.34 * inten
				arm_raise_l = -0.92 * inten
				elbow_flex_l = -0.18 * inten
				arm_raise_r = -0.84 * inten
				elbow_flex_r = -1.25 * inten
			"guard_shield":
				grounded_legs_locked = true
				root_offset = Vector3(0.0, -0.05 * h * inten, -0.03 * l * inten)
				torso_euler = Vector3(0.08 * inten, 0.26 * inten, 0.0)
				head_yaw = -0.22 * inten
				arm_raise_l = -0.76 * inten
				elbow_flex_l = -1.05 * inten
				arm_raise_r = -0.34 * inten
				elbow_flex_r = -0.72 * inten
			"death":
				var fall: float = clampf(ph / (PI * 0.9), 0.0, 1.0)
				var ease_fall: float = fall * fall * (3.0 - 2.0 * fall)
				root_offset = Vector3(0.0, -0.22 * h * ease_fall, 0.0)
				root_euler = Vector3(0.0, 0.0, 1.42 * ease_fall)
				head_pitch = 0.30 * ease_fall
				jaw_open = 0.18 * ease_fall
			"wolf_snarl_stalk", "bear_rear_roar", "boar_mud_wallow", \
			"slime_split_pulse", "slime_absorb", "spider_web_drop", \
			"spider_threat_rear", "bat_echo_screech", "bat_swoop_dive", \
			"lizard_swim_ambush", "shamble_lunge", "corpse_feast", \
			"boulder_heave", "troll_regen_crouch", "goatman_ram_butt", \
			"rat_burrow_scurry", "bandit_whistle_signal", \
			"dragonkin_flame_roar", "griffin_sky_pounce", "harpy_shriek_gust", \
			"dryad_vine_bloom", "treant_root_slam", "vampire_cape_stalk", \
			"werewolf_moon_howl", "ghost_phase_wail", "elemental_core_surge", \
			"plant_tendril_snap", "antfolk_mandible_rally", "leopard_stalk_pounce":
				var sp: Dictionary = _evaluate_species_authentic_pose(prim, inten, _action_elapsed, ph, h, l)
				root_offset = sp["root_offset"] as Vector3
				root_euler = sp["root_euler"] as Vector3
				torso_euler = sp["torso_euler"] as Vector3
				spine_wave = float(sp["spine_wave"])
				head_pitch = float(sp["head_pitch"])
				head_yaw = float(sp["head_yaw"])
				head_roll = float(sp["head_roll"])
				jaw_open = float(sp["jaw_open"])
				tail_wag = float(sp["tail_wag"])
				tail_pitch = float(sp["tail_pitch"])
				limb_stride = float(sp["limb_stride"])
				leg_knee_flex = maxf(0.0, float(sp["leg_knee_flex"]))
				leg_splay = float(sp["leg_splay"])
				arm_swing = float(sp["arm_swing"])
				arm_raise_l = float(sp["arm_raise_l"])
				arm_raise_r = float(sp["arm_raise_r"])
				elbow_flex_l = minf(float(sp["elbow_flex_l"]), 0.0)
				elbow_flex_r = minf(float(sp["elbow_flex_r"]), 0.0)
				wing_flap = float(sp["wing_flap"])
				wing_asym_l = float(sp["wing_asym_l"])
				wing_asym_r = float(sp["wing_asym_r"])
				wing_unfold = float(sp["wing_unfold"])
				ear_twitch = float(sp["ear_twitch"])
				core_bob = float(sp["core_bob"])
				grounded_legs_locked = bool(sp["grounded_legs_locked"])
				gel_scale = sp["gel_scale"] as Vector3
			_:
				if _motion_library_templates.has(prim):
					# Consume parametric template from loaded data/motion_library/templates_72.json
					var tpl: Dictionary = _motion_library_templates[prim] as Dictionary
					torso_euler = Vector3(
						float(tpl.get("torso_rx", 0.0)) * inten,
						float(tpl.get("torso_ry", 0.0)) * s * inten,
						float(tpl.get("torso_rz", 0.0)) * c * inten
					)
					head_pitch = float(tpl.get("head_pitch", 0.0)) * inten
					head_yaw = float(tpl.get("head_yaw", 0.0)) * s * inten
					jaw_open = float(tpl.get("jaw_open", 0.0)) * absf(s) * inten
					limb_stride = float(tpl.get("limb_stride", 0.0)) * s * inten
					leg_knee_flex = float(tpl.get("leg_knee_flex", 0.0)) * inten
					wing_flap = float(tpl.get("wing_flap", 0.0)) * s * inten
					tail_wag = float(tpl.get("tail_wag", 0.0)) * s * inten
				elif _is_humanoid_topology() and HUMANOID_ACTION_MIRROR.has(prim):
					var hm: Dictionary = _evaluate_humanoid_mirror_pose(prim, inten, ph, h, l)
					root_offset = hm["root_offset"] as Vector3
					root_euler = hm["root_euler"] as Vector3
					torso_euler = hm["torso_euler"] as Vector3
					spine_wave = float(hm["spine_wave"])
					head_pitch = float(hm["head_pitch"])
					head_yaw = float(hm["head_yaw"])
					head_roll = float(hm["head_roll"])
					jaw_open = float(hm["jaw_open"])
					limb_stride = float(hm["limb_stride"])
					leg_knee_flex = maxf(0.0, float(hm["leg_knee_flex"]))
					leg_splay = float(hm["leg_splay"])
					arm_swing = float(hm["arm_swing"])
					arm_raise_l = float(hm["arm_raise_l"])
					arm_raise_r = float(hm["arm_raise_r"])
					elbow_flex_l = minf(float(hm["elbow_flex_l"]), 0.0)
					elbow_flex_r = minf(float(hm["elbow_flex_r"]), 0.0)
					grounded_legs_locked = bool(hm["grounded_legs_locked"])
				else:
					_used_generic_fallback = true
					grounded_legs_locked = not _is_floating_or_aquatic()
					torso_euler = Vector3(0.03 * breath_wave, 0.04 * c * inten, 0.0)
					tail_wag = 0.10 * s * inten
					head_yaw = 0.08 * c * inten

	# Reinforce the active 15-channel axis without disturbing grounded idle legs
	if prim != "idle" and not is_attack_clip:
		match chan:
			"locomotion":
				if absf(limb_stride) <= 0.05 and not grounded_legs_locked and not _is_flight_template(prim):
					limb_stride = 0.55 * s * inten
					leg_knee_flex = maxf(leg_knee_flex, 0.55 * inten)
			"upper_body":
				torso_euler.x += 0.08 * s * inten
			"head_look":
				head_yaw += 0.18 * s * inten
			"jaw":
				jaw_open = maxf(jaw_open, 0.26 * absf(s) * inten)
			"tail":
				tail_wag += 0.30 * s * inten
			"wing":
				if prim != "preen":
					wing_flap += 0.36 * s * inten
			"ear":
				ear_twitch += 0.26 * s2 * inten
			"additive":
				torso_euler.z += 0.10 * s2 * inten
			"full_body":
				if not grounded_legs_locked:
					root_offset.y += 0.035 * h * absf(s) * inten
			"posture":
				if not grounded_legs_locked:
					root_offset.y -= 0.025 * h * inten
			"social":
				head_pitch += 0.10 * s * inten
			"combat":
				torso_euler.x -= 0.06 * inten
			"forage":
				head_pitch += 0.14 * inten
			"environment":
				torso_euler.z += 0.04 * c * inten
			"eye":
				head_yaw += 0.06 * s * inten

	# Grounded non-swimming/non-burrowing poses must never plunge root below terrain floor
	if _allows_negative_root_offset_y(prim):
		var min_y_floor: float = -0.14 * h if is_attack_clip else (-0.22 * h)
		root_offset.y = maxf(root_offset.y, min_y_floor)
	else:
		root_offset.y = maxf(0.0, root_offset.y)

	if grounded_legs_locked:
		root_offset.x = 0.0
		root_offset.y = maxf(0.0, root_offset.y)
		limb_stride = 0.0
		leg_knee_flex = 0.0

	var pose_out: Dictionary = {
		"primitive": prim,
		"channel": chan,
		"intensity": inten,
		"phase": ph,
		"root_offset": root_offset,
		"root_euler": root_euler,
		"torso_euler": torso_euler,
		"spine_wave": spine_wave,
		"head_pitch": head_pitch,
		"head_yaw": head_yaw,
		"head_roll": head_roll,
		"jaw_open": jaw_open,
		"jaw_lateral": jaw_lateral,
		"tail_wag": tail_wag,
		"tail_pitch": tail_pitch,
		"limb_stride": limb_stride,
		"leg_knee_flex": leg_knee_flex,
		"leg_splay": leg_splay,
		"arm_swing": arm_swing,
		"arm_raise_l": arm_raise_l,
		"arm_raise_r": arm_raise_r,
		"elbow_flex_l": minf(elbow_flex_l, 0.0),
		"elbow_flex_r": minf(elbow_flex_r, 0.0),
		"wing_flap": wing_flap,
		"wing_asym_l": wing_asym_l,
		"wing_asym_r": wing_asym_r,
		"wing_unfold": wing_unfold,
		"wing_ruffle": wing_ruffle,
		"ear_twitch": ear_twitch,
		"shell_pulse": shell_pulse,
		"core_bob": core_bob,
		"throat_sac_scale": clampf(throat_sac_scale, 0.0, 0.65),
		"tongue_extend": clampf(tongue_extend, 0.0, 1.0),
		"grounded_legs_locked": grounded_legs_locked,
		"gel_scale": gel_scale,
	}
	if not atk_extra.is_empty():
		for ek: Variant in atk_extra.keys():
			pose_out[ek] = atk_extra[ek]
	return pose_out


func _evaluate_motion_library_template_pose(
	prim: String,
	tpl: Dictionary,
	chan: String,
	inten: float,
	ph: float
) -> Dictionary:
	var duration_sec: float = maxf(0.1, float(tpl.get("durationSec", 1.2)))
	var should_loop: bool = bool(tpl.get("loop", true)) or _active_loop_mode == "loop"
	var raw_u: float = _action_elapsed / duration_sec
	var u: float = fposmod(raw_u, 1.0) if should_loop else clampf(raw_u, 0.0, 1.0)
	var sampled: Dictionary = sample_motion_template(prim, u, inten)
	var j_deg: Dictionary = sampled.get("joint_eulers_deg", {}) as Dictionary
	var j_rad: Dictionary = sampled.get("joint_eulers_rad", {}) as Dictionary
	var j_trans: Dictionary = sampled.get("joint_translations", {}) as Dictionary
	var j_scale: Dictionary = sampled.get("joint_scales", {}) as Dictionary
	_last_template_channels_deg = j_deg.duplicate(true)

	var h: float = _body_height_m
	var root_offset: Vector3 = j_trans.get("pelvis", Vector3.ZERO) as Vector3
	if _allows_negative_root_offset_y(prim):
		var min_y_floor: float = -0.22 * h
		root_offset.y = maxf(root_offset.y, min_y_floor)
	else:
		root_offset.y = maxf(0.0, root_offset.y)

	var root_euler: Vector3 = j_rad.get("pelvis", Vector3.ZERO) as Vector3
	var torso_euler: Vector3 = j_rad.get("torso", Vector3.ZERO) as Vector3
	var spine_vec: Vector3 = j_rad.get("spine", Vector3.ZERO) as Vector3
	var neck_vec: Vector3 = j_rad.get("neck", Vector3.ZERO) as Vector3
	var head_vec: Vector3 = j_rad.get("head", Vector3.ZERO) as Vector3
	var jaw_vec: Vector3 = j_rad.get("jaw", Vector3.ZERO) as Vector3
	var ear_vec: Vector3 = j_rad.get("ear", Vector3.ZERO) as Vector3
	var tail0_vec: Vector3 = j_rad.get("tail_0", Vector3.ZERO) as Vector3
	var arm_l_vec: Vector3 = j_rad.get("arm_L", Vector3.ZERO) as Vector3
	var arm_r_vec: Vector3 = j_rad.get("arm_R", Vector3.ZERO) as Vector3
	var forearm_l_vec: Vector3 = j_rad.get("forearm_L", Vector3.ZERO) as Vector3
	var forearm_r_vec: Vector3 = j_rad.get("forearm_R", Vector3.ZERO) as Vector3
	var leg_l_vec: Vector3 = j_rad.get("leg_L", j_rad.get("leg_FL", Vector3.ZERO)) as Vector3
	var leg_r_vec: Vector3 = j_rad.get("leg_R", j_rad.get("leg_FR", Vector3.ZERO)) as Vector3
	var knee_l_vec: Vector3 = j_rad.get("knee_L", Vector3.ZERO) as Vector3
	var knee_r_vec: Vector3 = j_rad.get("knee_R", Vector3.ZERO) as Vector3
	var wing_l_vec: Vector3 = j_rad.get("wing_L", Vector3.ZERO) as Vector3
	var wing_r_vec: Vector3 = j_rad.get("wing_R", Vector3.ZERO) as Vector3
	var core_trans: Vector3 = j_trans.get("core", Vector3.ZERO) as Vector3

	var grounded_legs_locked: bool = (
		not j_rad.has("leg_L")
		and not j_rad.has("leg_R")
		and not j_rad.has("leg_FL")
		and not j_rad.has("leg_FR")
		and not j_rad.has("knee_L")
		and not j_rad.has("knee_R")
		and not _is_floating_or_aquatic()
		and not _is_flight_template(prim)
	)
	var wing_flap_sym: float = 0.5 * (wing_r_vec.z - wing_l_vec.z)
	var wing_asym_l: float = absf(wing_l_vec.z) + absf(wing_l_vec.x)
	var wing_asym_r: float = absf(wing_r_vec.z) + absf(wing_r_vec.x)

	return {
		"primitive": prim,
		"template_id": prim,
		"channel": chan,
		"intensity": inten,
		"phase": ph,
		"normalized_u": u,
		"root_offset": root_offset,
		"root_euler": root_euler,
		"torso_euler": torso_euler,
		"spine_wave": spine_vec.y,
		"head_pitch": head_vec.x + neck_vec.x * 0.5,
		"head_yaw": head_vec.y + neck_vec.y * 0.5,
		"head_roll": head_vec.z + neck_vec.z * 0.5,
		"jaw_open": maxf(0.0, jaw_vec.x),
		"jaw_lateral": jaw_vec.y,
		"tail_wag": tail0_vec.y,
		"tail_pitch": tail0_vec.x,
		"limb_stride": 0.5 * (leg_l_vec.x - leg_r_vec.x),
		"leg_knee_flex": maxf(absf(knee_l_vec.x), absf(knee_r_vec.x)),
		"leg_splay": 0.5 * (absf(leg_l_vec.z) + absf(leg_r_vec.z)),
		"arm_swing": 0.5 * (arm_l_vec.x - arm_r_vec.x),
		"arm_raise_l": arm_l_vec.x,
		"arm_raise_r": arm_r_vec.x,
		"elbow_flex_l": minf(forearm_l_vec.x, 0.0),
		"elbow_flex_r": minf(forearm_r_vec.x, 0.0),
		"wing_flap": wing_flap_sym,
		"wing_asym_l": wing_asym_l,
		"wing_asym_r": wing_asym_r,
		"wing_unfold": clampf(maxf(absf(wing_l_vec.y), absf(wing_r_vec.y)), 0.0, 1.0),
		"wing_ruffle": 0.0,
		"ear_twitch": ear_vec.x,
		"shell_pulse": 0.0,
		"core_bob": core_trans.y,
		"throat_sac_scale": 0.0,
		"tongue_extend": 0.0,
		"grounded_legs_locked": grounded_legs_locked,
		"template_channels_deg": j_deg,
		"template_channels_rad": j_rad,
		"template_translations": j_trans,
		"template_scales": j_scale,
		"rom_clamped": true,
		"rom_violation_count": (sampled.get("rom_violations", []) as Array).size(),
	}


func _evaluate_attack_pose(prim: String, inten: float, ph: float) -> Dictionary:
	_sync_active_monster_weapon_context()
	var mv_id: String = prim if MONSTER_WEAPON_VARIANT_IDS.has(prim) else _active_monster_weapon_variant_id
	var mv_def: Dictionary = get_monster_weapon_variant(mv_id) if not mv_id.is_empty() else {}
	var style: String = _resolve_attack_style_from_primitive(prim)
	var timing: Dictionary = get_attack_timing(mv_id if not mv_def.is_empty() else style)
	var w: float = float(timing["windup_sec"])
	var s_dur: float = float(timing["strike_sec"])
	var r_dur: float = float(timing["recovery_sec"])
	var total: float = w + s_dur + r_dur
	var t_atk: float = fmod(_action_elapsed, total) if _active_loop_mode == "loop" else minf(_action_elapsed, total)
	var load_w: float = _smooth01(t_atk / maxf(0.05, w)) * (1.0 - _smooth01((t_atk - w) / maxf(0.04, s_dur)))
	var strike_f: float = _smooth01((t_atk - w) / maxf(0.04, s_dur)) * (1.0 - _smooth01((t_atk - w - s_dur) / maxf(0.05, r_dur)))

	var h: float = _body_height_m
	var l: float = _body_length_m
	var lunge_m: float = float(timing["lunge_m"])
	var drop_m: float = float(timing["max_drop_m"])

	var root_offset := Vector3.ZERO
	var root_euler := Vector3.ZERO
	var torso_euler := Vector3.ZERO
	var spine_wave: float = 0.0
	var head_pitch: float = 0.0
	var head_yaw: float = 0.0
	var head_roll: float = 0.0
	var jaw_open: float = 0.0
	var tail_wag: float = 0.0
	var tail_pitch: float = 0.0
	var limb_stride: float = 0.0
	var leg_knee_flex: float = 0.25 * inten
	var leg_splay: float = 0.0
	var arm_raise_l: float = -0.15
	var arm_raise_r: float = -0.15
	var arm_splay_l: float = 0.0
	var arm_splay_r: float = 0.0
	var elbow_flex_l: float = -0.35
	var elbow_flex_r: float = -0.35
	var hind_hip_rx: float = 0.0
	var hind_knee_rx: float = 0.0
	var wing_flap: float = 0.0
	var wing_unfold: float = 0.0
	var ear_twitch: float = -0.25 * inten
	var core_bob: float = 0.0
	var throat_sac_scale: float = 0.0
	var tongue_extend: float = 0.0
	var gel_scale: Vector3 = Vector3.ONE
	var u: float = clampf(t_atk / maxf(0.1, total), 0.0, 1.0)

	if not mv_def.is_empty() and (prim == "attack" or prim == mv_id or prim in ["attack_charge", "attack_cleave", "attack_thrust", "attack_sweep", "attack_smash"]):
		return _evaluate_monster_weapon_attack_pose(mv_id, mv_def, prim, inten, ph, timing, t_atk, load_w, strike_f)

	if prim == "attack_charge":
		# Active running leg drive during charge (NEVER frozen legs!)
		var gallop_wave: float = sin(ph * 2.4)
		root_offset = Vector3(0.0, 0.05 * h * absf(gallop_wave) - drop_m * 0.5 * load_w, lunge_m * (strike_f - 0.30 * load_w))
		torso_euler = Vector3((0.28 * load_w + 0.16 * strike_f) * inten, 0.0, 0.05 * gallop_wave * inten)
		head_pitch = (0.36 * load_w + 0.20 * strike_f) * inten
		limb_stride = 0.78 * gallop_wave * inten
		leg_knee_flex = 0.88 * inten
		jaw_open = 0.32 * (load_w + strike_f) * inten
		tail_wag = 0.24 * cos(ph * 2.4) * inten
	else:
		var sig_clade: String = _resolve_signature_clade()
		match style:
			"antler_gore":
				# Deer: lowered head -> sweeping lateral antler sweep + forehoof stomp
				var stomp_w: float = _sp_bell(u, 0.58, 0.96)
				root_offset = Vector3(0.0, -drop_m * load_w + 0.04 * h * stomp_w, lunge_m * (strike_f - 0.28 * load_w))
				torso_euler = Vector3((0.28 * load_w - 0.20 * strike_f) * inten, (0.24 * load_w - 0.44 * strike_f) * inten, 0.0)
				head_pitch = (0.64 * load_w - 0.46 * strike_f) * inten
				head_yaw = (0.34 * load_w - 0.62 * strike_f) * inten
				head_roll = 0.26 * strike_f * inten
				arm_raise_r = -0.82 * stomp_w * inten
				limb_stride = (0.52 * sin(ph * 2.0) - 0.36 * stomp_w) * inten
				leg_knee_flex = (0.55 + 0.42 * stomp_w) * inten
			"horn_butt":
				# Ram / bison / rhino / cattle: low braced shoulder ram, head pitched straight down, heavy neck thrust
				root_offset = Vector3(0.0, -drop_m * load_w, lunge_m * (strike_f - 0.35 * load_w))
				torso_euler = Vector3((0.34 * load_w + 0.18 * strike_f) * inten, 0.0, 0.0)
				head_pitch = (0.72 * load_w + 0.12 * strike_f) * inten
				limb_stride = 0.64 * sin(ph * 2.2) * inten
				leg_knee_flex = 0.64 * inten
				leg_splay = 0.20 * load_w * inten
			"hoof_kick":
				# Horse: forward weight shift onto forelegs -> explosive twin hind-leg buck kick
				var buck_w: float = _sp_bell(u, 0.26, 0.72)
				root_offset = Vector3(0.0, 0.16 * h * buck_w - drop_m * 0.5 * load_w, (0.06 * load_w - 0.16 * buck_w) * l)
				root_euler = Vector3((0.42 * buck_w - 0.10 * load_w) * inten, 0.0, 0.0)
				torso_euler = Vector3((0.24 * load_w + 0.22 * buck_w) * inten, 0.0, 0.0)
				head_pitch = (0.34 * load_w + 0.20 * buck_w) * inten
				hind_hip_rx = 1.02 * buck_w * inten
				hind_knee_rx = (0.86 * load_w + 0.18 * buck_w) * inten
				limb_stride = (-0.96 * buck_w + 0.24 * load_w) * inten
				leg_knee_flex = (0.88 * load_w + 0.20 * buck_w) * inten
				tail_pitch = 0.48 * buck_w * inten
				tail_wag = 0.35 * buck_w * inten
			"bear_maul":
				# Authentic 3-phase bear rear-up (combined ~ -0.98 rad) -> explosive lunge & wide claw swipe -> grounded settle
				var bear_dur: float = 1.45
				var u_b: float = fposmod(_action_elapsed, bear_dur) / bear_dur if _active_loop_mode == "loop" else clampf(_action_elapsed / bear_dur, 0.0, 1.0)
				if _action_elapsed <= 0.0001:
					u_b = clampf(fposmod(ph, TAU) / TAU, 0.0, 1.0)
				var swipe_sign: float = -1.0 if prim == "attack_claw_l" else 1.0
				var gain_b: float = clampf(inten, 0.5, 1.25)
				if u_b < 0.34:
					var r_b: float = _c2_smootherstep(u_b / 0.34)
					root_offset = Vector3(0.0, 0.12 * h * r_b, -0.08 * l * r_b)
					root_euler = Vector3(-0.60 * r_b * gain_b, -0.14 * swipe_sign * r_b * gain_b, 0.0)
					torso_euler = Vector3(-0.38 * r_b * gain_b, -0.22 * swipe_sign * r_b * gain_b, 0.0)
					head_pitch = 0.28 * r_b * gain_b
					head_yaw = 0.10 * swipe_sign * r_b * gain_b
					jaw_open = 0.62 * r_b * gain_b
					arm_raise_l = -1.26 * r_b * gain_b
					arm_raise_r = -1.26 * r_b * gain_b
					arm_splay_l = -0.38 * r_b * gain_b
					arm_splay_r = 0.38 * r_b * gain_b
					elbow_flex_l = -0.54 * r_b * gain_b
					elbow_flex_r = -0.54 * r_b * gain_b
					hind_hip_rx = 0.56 * r_b * gain_b
					hind_knee_rx = 0.36 * r_b * gain_b
					leg_knee_flex = 0.36 * r_b * gain_b
					leg_splay = 0.26 * r_b * gain_b
				elif u_b < 0.60:
					var k_b: float = _c2_smootherstep((u_b - 0.34) / 0.26)
					var sw_arc: float = sin(PI * k_b)
					root_offset = Vector3(0.0, 0.12 * h * (1.0 - k_b) - drop_m * 0.5 * k_b, (-0.08 + 0.38 * k_b) * l)
					root_euler = Vector3((-0.60 + 0.76 * k_b) * gain_b, (-0.14 + 0.42 * k_b) * swipe_sign * gain_b, 0.05 * swipe_sign * sw_arc * gain_b)
					torso_euler = Vector3((-0.38 + 0.58 * k_b) * gain_b, (-0.22 + 0.68 * k_b) * swipe_sign * gain_b, 0.06 * swipe_sign * sw_arc * gain_b)
					head_pitch = 0.28 * (1.0 - 0.6 * k_b) * gain_b
					head_yaw = -0.26 * swipe_sign * sw_arc * gain_b
					jaw_open = 0.62 * (1.0 - 0.30 * k_b) * gain_b
					if swipe_sign > 0.0:
						arm_raise_r = (-1.26 + 1.80 * k_b) * gain_b
						arm_splay_r = (0.38 - 0.72 * sw_arc) * gain_b
						arm_raise_l = (-1.26 + 0.92 * k_b) * gain_b
						arm_splay_l = -0.38 * (1.0 - 0.4 * k_b) * gain_b
					else:
						arm_raise_l = (-1.26 + 1.80 * k_b) * gain_b
						arm_splay_l = (-0.38 + 0.72 * sw_arc) * gain_b
						arm_raise_r = (-1.26 + 0.92 * k_b) * gain_b
						arm_splay_r = 0.38 * (1.0 - 0.4 * k_b) * gain_b
					elbow_flex_l = (-0.54 + 0.30 * k_b) * gain_b
					elbow_flex_r = (-0.54 + 0.30 * k_b) * gain_b
					hind_hip_rx = (0.56 * (1.0 - k_b) - 0.24 * k_b) * gain_b
					hind_knee_rx = (0.36 + 0.24 * sw_arc) * gain_b
					limb_stride = 0.52 * sw_arc * gain_b
					leg_knee_flex = (0.36 + 0.24 * sw_arc) * gain_b
					leg_splay = 0.26 * (1.0 - 0.3 * k_b) * gain_b
				else:
					var k_s: float = _c2_smootherstep((u_b - 0.60) / 0.40)
					var rec_b: float = sin(PI * k_s)
					root_offset = Vector3(0.0, -drop_m * 0.5 * (1.0 - k_s + 0.5 * rec_b), 0.30 * l * (1.0 - k_s))
					root_euler = Vector3(0.16 * (1.0 - k_s) * gain_b, 0.28 * swipe_sign * (1.0 - k_s) * gain_b, 0.0)
					torso_euler = Vector3((0.20 * (1.0 - k_s) + 0.08 * rec_b) * gain_b, 0.46 * swipe_sign * (1.0 - k_s) * gain_b, 0.0)
					head_pitch = 0.11 * (1.0 - k_s) * gain_b
					jaw_open = 0.43 * (1.0 - k_s) * gain_b
					if swipe_sign > 0.0:
						arm_raise_r = 0.54 * (1.0 - k_s) * gain_b
						arm_raise_l = -0.34 * (1.0 - k_s) * gain_b
					else:
						arm_raise_l = 0.54 * (1.0 - k_s) * gain_b
						arm_raise_r = -0.34 * (1.0 - k_s) * gain_b
					elbow_flex_l = -0.24 * (1.0 - k_s) * gain_b
					elbow_flex_r = -0.24 * (1.0 - k_s) * gain_b
					hind_hip_rx = -0.24 * (1.0 - k_s) * gain_b
					hind_knee_rx = (0.36 * (1.0 - k_s) + 0.16 * rec_b) * gain_b
					leg_knee_flex = (0.36 * (1.0 - k_s) + 0.16 * rec_b) * gain_b
					leg_splay = 0.18 * (1.0 - k_s) * gain_b
			"canid_lunge_bite":
				# Canine: low shoulder stalk -> rapid snap-bite lunge + lateral head shake
				var shake_c: float = _sp_bell(u, 0.50, 0.88) * sin(8.0 * PI * u)
				root_offset = Vector3(0.0, -drop_m * load_w + 0.05 * h * strike_f, lunge_m * (strike_f - 0.28 * load_w))
				torso_euler = Vector3((0.24 * load_w - 0.16 * strike_f) * inten, 0.18 * shake_c * inten, 0.0)
				head_pitch = (-0.20 * load_w + 0.26 * strike_f) * inten
				head_yaw = 0.40 * shake_c * inten
				head_roll = 0.24 * shake_c * inten
				jaw_open = (0.70 * load_w + 0.12 * strike_f) * inten
				limb_stride = (0.68 * strike_f - 0.34 * load_w) * inten
				leg_knee_flex = (0.82 * load_w + 0.30 * strike_f) * inten
				tail_wag = 0.32 * shake_c * inten
			"feline_pounce_rake":
				# Feline: deep crouch coil -> explosive spine-stretched pounce + twin paw swipe & bite
				root_offset = Vector3(0.0, -drop_m * load_w + 0.24 * h * strike_f, lunge_m * (strike_f - 0.25 * load_w))
				root_euler = Vector3((0.20 * load_w - 0.28 * strike_f) * inten, 0.0, 0.0)
				torso_euler = Vector3((0.26 * load_w - 0.28 * strike_f) * inten, 0.0, 0.0)
				head_pitch = (-0.20 * load_w + 0.22 * strike_f) * inten
				arm_raise_l = (-1.14 * strike_f) * inten
				arm_raise_r = (-1.14 * strike_f) * inten
				elbow_flex_l = (-0.82 * load_w - 0.24 * strike_f) * inten
				elbow_flex_r = (-0.82 * load_w - 0.24 * strike_f) * inten
				jaw_open = (0.58 * strike_f + 0.18 * load_w) * inten
				limb_stride = (0.72 * strike_f - 0.32 * load_w) * inten
				leg_knee_flex = (0.88 * load_w + 0.24 * strike_f) * inten
				tail_pitch = (-0.18 * load_w + 0.44 * strike_f) * inten
				tail_wag = 0.48 * strike_f * inten
			"tusk_gore":
				# Boar: low snout dig -> explosive diagonal upward tusk slash
				root_offset = Vector3(0.0, -drop_m * load_w + 0.04 * h * strike_f, lunge_m * (strike_f - 0.24 * load_w))
				torso_euler = Vector3((0.32 * load_w - 0.26 * strike_f) * inten, (-0.22 * load_w + 0.42 * strike_f) * inten, 0.12 * strike_f * inten)
				head_pitch = (0.62 * load_w - 0.56 * strike_f) * inten
				head_yaw = (-0.28 * load_w + 0.54 * strike_f) * inten
				head_roll = 0.26 * strike_f * inten
				jaw_open = 0.36 * strike_f * inten
				limb_stride = 0.54 * sin(ph * 2.4) * inten
				leg_knee_flex = 0.60 * inten
			"beak_peck_spur":
				# Symmetrical high wing flare -> quick flutter hop + needle beak snap & spur kick
				root_offset = Vector3(0.0, 0.14 * h * strike_f - drop_m * 0.4 * load_w, lunge_m * strike_f)
				torso_euler = Vector3((-0.18 * load_w + 0.32 * strike_f) * inten, 0.0, 0.0)
				head_pitch = (-0.28 * load_w + 0.58 * strike_f) * inten
				jaw_open = (0.36 * load_w + 0.18 * strike_f) * inten
				wing_flap = (0.88 * load_w - 0.56 * strike_f) * inten
				wing_unfold = clampf(0.82 * load_w + 0.68 * strike_f, 0.0, 1.0)
				limb_stride = 0.58 * strike_f * inten
				leg_knee_flex = 0.65 * inten
			"raptor_talon_dive":
				if sig_clade == "drake_dragon":
					# Drakes / dragons: raised-neck inhale + wide wing-flare -> wide-jaw breath projection
					root_offset = Vector3(0.0, -drop_m * 0.5 * load_w, lunge_m * (0.65 * strike_f - 0.22 * load_w))
					root_euler = Vector3((-0.18 * load_w + 0.14 * strike_f) * inten, 0.0, 0.0)
					torso_euler = Vector3((-0.32 * load_w + 0.22 * strike_f) * inten, 0.20 * sin(ph * 2.0) * strike_f * inten, 0.0)
					head_pitch = (-0.38 * load_w + 0.24 * strike_f) * inten
					head_yaw = 0.28 * sin(ph * 2.0) * strike_f * inten
					jaw_open = (0.18 * load_w + 0.72 * strike_f) * inten
					wing_unfold = clampf(0.72 * load_w + 0.96 * strike_f, 0.0, 1.0)
					wing_flap = (0.68 * load_w + 0.90 * strike_f) * inten
					tail_pitch = (-0.22 * load_w + 0.30 * strike_f) * inten
					tail_wag = 0.34 * sin(ph * 2.0) * inten
				else:
					# Avians / gryphons / bats: symmetrical high wing flare -> forward talon swoop + downstroke buffet + beak snap
					root_offset = Vector3(0.0, 0.24 * h * load_w + 0.06 * h * strike_f, lunge_m * strike_f)
					root_euler = Vector3((-0.26 * load_w + 0.34 * strike_f) * inten, 0.0, 0.0)
					torso_euler = Vector3((-0.20 * load_w + 0.26 * strike_f) * inten, 0.0, 0.0)
					head_pitch = (-0.20 * load_w + 0.40 * strike_f) * inten
					wing_flap = (1.02 * load_w - 0.78 * strike_f) * inten
					wing_unfold = 0.96 * inten
					limb_stride = -0.84 * strike_f * inten
					leg_knee_flex = (0.68 * load_w + 0.26 * strike_f) * inten
					jaw_open = (0.24 * load_w + 0.56 * strike_f) * inten
			"spider_fang_stab":
				if sig_clade == "scorpion":
					# Scorpion: pincer snap + dramatic overhead curled tail-sting whip
					root_offset = Vector3(0.0, -drop_m * 0.4 * load_w, lunge_m * (0.75 * strike_f - 0.16 * load_w))
					torso_euler = Vector3((-0.14 * load_w + 0.20 * strike_f) * inten, (0.16 * load_w - 0.16 * strike_f) * inten, 0.0)
					arm_raise_l = (-0.84 * load_w - 0.32 * strike_f) * inten
					arm_raise_r = (-0.96 * load_w - 0.44 * strike_f) * inten
					elbow_flex_l = -0.68 * inten
					elbow_flex_r = -0.68 * inten
					tail_pitch = (1.24 * load_w - 1.48 * strike_f) * inten
					tail_wag = 0.18 * sin(ph * 2.0) * inten
					leg_splay = 0.46 * inten
				elif sig_clade == "crab":
					# Crab: low wide stance + asymmetric pincer clamp
					root_offset = Vector3(0.04 * l * sin(ph * 2.0), -drop_m * 0.4 * load_w, lunge_m * 0.55 * strike_f)
					torso_euler = Vector3((-0.12 * load_w + 0.16 * strike_f) * inten, (0.26 * load_w - 0.34 * strike_f) * inten, 0.08 * strike_f * inten)
					arm_raise_r = (-1.12 * load_w + 0.46 * strike_f) * inten
					arm_raise_l = (-0.58 * load_w - 0.28 * strike_f) * inten
					elbow_flex_r = (-0.72 * load_w - 0.34 * strike_f) * inten
					elbow_flex_l = -0.56 * inten
					leg_splay = 0.58 * inten
				elif sig_clade == "beetle":
					# Beetle: low braced stance -> upward horn scoop
					root_offset = Vector3(0.0, -drop_m * 0.7 * load_w + 0.06 * h * strike_f, lunge_m * (strike_f - 0.22 * load_w))
					torso_euler = Vector3((0.34 * load_w - 0.42 * strike_f) * inten, 0.0, 0.0)
					head_pitch = (0.58 * load_w - 0.74 * strike_f) * inten
					leg_splay = 0.44 * load_w * inten
					leg_knee_flex = (0.64 * load_w + 0.28 * strike_f) * inten
				else:
					# Spider: forelegs 1-2 dramatic upward threat-rear + fang stab (rear legs planted)
					root_offset = Vector3(0.0, 0.10 * h * load_w - drop_m * 0.6 * strike_f, lunge_m * strike_f)
					root_euler = Vector3((-0.44 * load_w + 0.22 * strike_f) * inten, 0.0, 0.0)
					torso_euler = Vector3((-0.24 * load_w + 0.36 * strike_f) * inten, 0.0, 0.0)
					head_pitch = (-0.16 * load_w + 0.28 * strike_f) * inten
					arm_raise_l = (-1.12 * load_w + 0.42 * strike_f) * inten
					arm_raise_r = (-1.12 * load_w + 0.42 * strike_f) * inten
					jaw_open = (0.64 * load_w + 0.22 * strike_f) * inten
					limb_stride = 0.56 * (load_w - strike_f) * inten
					leg_splay = (0.54 * load_w + 0.22 * strike_f) * inten
					leg_knee_flex = (0.42 * load_w + 0.68 * strike_f) * inten
			"tongue_snap":
				# Authentic 5-stage frog/toad jaw-open extending tongue-lash (ZERO torso scale bloat!)
				var t_dur: float = 0.90
				var u_t: float = fposmod(_action_elapsed, t_dur) / t_dur if _active_loop_mode == "loop" else clampf(_action_elapsed / t_dur, 0.0, 1.0)
				if _action_elapsed <= 0.0001:
					u_t = clampf(fposmod(ph, TAU) / TAU, 0.0, 1.0)
				var gain_t: float = clampf(inten, 0.6, 1.2)
				if u_t < 0.18:
					# u in 0.00..0.18: crouch aim, jaw ramps up, tongue strictly 0.0
					var k0: float = _c2_smootherstep(u_t / 0.18)
					root_offset = Vector3(0.0, -minf(0.06 * h, 0.03) * k0, -0.04 * l * k0)
					torso_euler = Vector3(0.14 * k0 * gain_t, 0.0, 0.0)
					head_pitch = -0.10 * k0 * gain_t
					jaw_open = 0.24 * k0 * gain_t
					tongue_extend = 0.0
					throat_sac_scale = 0.04 * k0
					leg_knee_flex = 0.52 * k0
				elif u_t < 0.36:
					# u in 0.18..0.36: jaw opens WIDE (0.68..0.80), tongue shoots 0 -> 1, slight forward lunge
					var k1: float = _c2_smootherstep((u_t - 0.18) / 0.18)
					root_offset = Vector3(0.0, -minf(0.06 * h, 0.03) * (1.0 - 0.65 * k1), (-0.04 + 0.22 * k1) * l)
					torso_euler = Vector3((0.14 + 0.12 * k1) * gain_t, 0.0, 0.0)
					head_pitch = (-0.10 + 0.26 * k1) * gain_t
					jaw_open = clampf((0.24 + 0.54 * k1) * gain_t, 0.0, 0.80)
					tongue_extend = k1
					throat_sac_scale = 0.04 * (1.0 - k1)
					leg_knee_flex = 0.52 * (1.0 - 0.5 * k1)
				elif u_t < 0.56:
					# u in 0.36..0.56: sticky hold at peak
					var k2: float = (u_t - 0.36) / 0.20
					root_offset = Vector3(0.0, -minf(0.02 * h, 0.012), 0.18 * l * (1.0 - 0.08 * k2))
					torso_euler = Vector3((0.26 - 0.04 * k2) * gain_t, 0.0, 0.0)
					head_pitch = 0.16 * gain_t
					jaw_open = clampf((0.78 - 0.05 * k2) * gain_t, 0.0, 0.80)
					tongue_extend = 1.0 - 0.05 * k2
					throat_sac_scale = 0.0
					leg_knee_flex = 0.26
				elif u_t < 0.78:
					# u in 0.56..0.78: rapid elastic snap-back (tongue -> 0.0 BEFORE jaw closes!)
					var k_tg: float = _c2_smootherstep((u_t - 0.56) / 0.14)
					var k_jw: float = _c2_smootherstep((u_t - 0.64) / 0.14)
					root_offset = Vector3(0.0, -minf(0.02 * h, 0.012) * (1.0 - k_jw), 0.165 * l * (1.0 - k_jw))
					torso_euler = Vector3(0.22 * (1.0 - k_jw) * gain_t, 0.0, 0.0)
					head_pitch = (0.16 * (1.0 - k_jw) - 0.08 * k_jw) * gain_t
					tongue_extend = 0.95 * (1.0 - k_tg)
					jaw_open = clampf(0.73 * (1.0 - 0.78 * k_jw) * gain_t, 0.0, 0.80)
					throat_sac_scale = 0.0
					leg_knee_flex = 0.26 * (1.0 - k_jw)
				else:
					# u in 0.78..1.00: jaw -> 0, subtle swallow pulse on throat_sac_scale ~ 0.22, settle
					var k4: float = (u_t - 0.78) / 0.22
					var k_cl: float = _c2_smootherstep((u_t - 0.78) / 0.08)
					var sw_p: float = pow(maxf(0.0, sin(PI * k4)), 2.0)
					jaw_open = 0.16 * (1.0 - k_cl) * gain_t
					tongue_extend = 0.0
					throat_sac_scale = 0.22 * sw_p
					head_pitch = -0.08 * (1.0 - _c2_smootherstep(k4)) * gain_t
					leg_knee_flex = 0.0
				gel_scale = Vector3.ONE
			"slime_body_slam":
				# Preserve Q-elastic squash-stretch bounce & gelatinous forward splat lunge!
				var wob: float = _sp_bell(u, 0.68, 1.0) * sin(6.0 * PI * u)
				var sx: float = clampf(1.0 + 0.24 * load_w - 0.18 * strike_f + 0.08 * wob, 0.65, 1.48)
				var sy: float = clampf(1.0 - 0.22 * load_w + 0.26 * strike_f - 0.08 * wob, 0.65, 1.48)
				var sz: float = clampf(1.0 + 0.12 * load_w + 0.24 * strike_f + 0.06 * wob, 0.65, 1.48)
				gel_scale = Vector3(sx, sy, sz)
				core_bob = -drop_m * load_w + 0.22 * h * strike_f
				root_offset = Vector3(0.0, maxf(0.0, core_bob), lunge_m * (strike_f - 0.20 * load_w))
				root_euler = Vector3((0.28 * strike_f - 0.18 * load_w) * inten, 0.0, 0.06 * wob)
			"tail_whip":
				if sig_clade == "serpent":
					# Serpent / wyrm: S-coil lateral pullback -> lightning straight fang strike lunge
					root_offset = Vector3(0.0, 0.08 * h * load_w, lunge_m * (1.15 * strike_f - 0.30 * load_w))
					torso_euler = Vector3((-0.30 * load_w + 0.22 * strike_f) * inten, (0.48 * load_w - 0.16 * strike_f) * inten, 0.0)
					spine_wave = (0.78 * load_w * sin(ph * 2.0) + 0.12 * strike_f) * inten
					head_pitch = (-0.24 * load_w + 0.32 * strike_f) * inten
					head_yaw = -0.36 * load_w * inten
					jaw_open = (0.30 * load_w + 0.74 * strike_f) * inten
					tail_wag = (-0.58 * load_w + 0.28 * strike_f) * inten
				else:
					# Counter-rotate torso then whip segmented tail across wide arc
					root_offset = Vector3(0.0, 0.0, 0.08 * l * strike_f)
					torso_euler = Vector3(0.0, (0.42 * load_w - 0.66 * strike_f) * inten, 0.0)
					tail_wag = (0.58 * load_w - 1.12 * strike_f) * inten
					head_yaw = (-0.28 * load_w + 0.44 * strike_f) * inten
			"club_overhead":
				# Treants / golems / giants: massive telegraphed overhead dual-arm wind-up -> seismic ground slam + recoil
				var slam_rec: float = _sp_bell(u, 0.72, 1.0)
				root_offset = Vector3(0.0, 0.06 * h * load_w - drop_m * strike_f, lunge_m * (strike_f - 0.25 * load_w))
				root_euler = Vector3((-0.18 * load_w + 0.24 * strike_f) * inten, 0.0, 0.0)
				torso_euler = Vector3((-0.36 * load_w + 0.48 * strike_f - 0.10 * slam_rec) * inten, (0.14 * load_w - 0.20 * strike_f) * inten, 0.0)
				head_pitch = (-0.28 * load_w + 0.36 * strike_f) * inten
				arm_raise_l = (-1.56 * load_w + 0.76 * strike_f) * inten
				arm_raise_r = (-1.56 * load_w + 0.76 * strike_f) * inten
				elbow_flex_l = (-0.72 * load_w - 0.24 * strike_f) * inten
				elbow_flex_r = (-0.72 * load_w - 0.24 * strike_f) * inten
				jaw_open = 0.52 * (load_w + strike_f) * inten
				leg_knee_flex = (0.35 * load_w + 0.72 * strike_f) * inten
			"nimble_stab":
				# Quick low-slung coil -> darting right-hand lunge thrust
				root_offset = Vector3(0.0, -drop_m * 0.7 * load_w, lunge_m * (strike_f - 0.20 * load_w))
				torso_euler = Vector3((0.14 * load_w + 0.22 * strike_f) * inten, (-0.34 * load_w + 0.44 * strike_f) * inten, 0.0)
				arm_raise_r = (-0.24 * load_w - 0.96 * strike_f) * inten
				elbow_flex_r = (-1.15 * load_w - 0.14 * strike_f) * inten
				arm_raise_l = 0.28 * strike_f * inten
				elbow_flex_l = -0.65 * inten
				limb_stride = 0.42 * strike_f * inten
				leg_knee_flex = 0.48 * inten
			"shield_bash":
				# Braced shoulder twist -> compact heavy offhand shield ram
				root_offset = Vector3(0.0, -drop_m * 0.6 * load_w, lunge_m * (strike_f - 0.18 * load_w))
				torso_euler = Vector3((0.12 * load_w + 0.18 * strike_f) * inten, (0.38 * load_w - 0.46 * strike_f) * inten, 0.0)
				arm_raise_l = (-0.64 * load_w - 0.36 * strike_f) * inten
				elbow_flex_l = (-1.18 * load_w - 0.72 * strike_f) * inten
				arm_raise_r = (-0.22 * load_w + 0.24 * strike_f) * inten
				elbow_flex_r = -0.78 * inten
				limb_stride = 0.36 * strike_f * inten
				leg_knee_flex = 0.42 * inten
			_:
				root_offset = Vector3(0.0, -drop_m * load_w, lunge_m * strike_f)
				torso_euler = Vector3((-0.18 * load_w + 0.24 * strike_f) * inten, 0.0, 0.0)

	if not _is_slime_context():
		gel_scale = Vector3.ONE

	return {
		"root_offset": root_offset,
		"root_euler": root_euler,
		"torso_euler": torso_euler,
		"spine_wave": spine_wave,
		"head_pitch": head_pitch,
		"head_yaw": head_yaw,
		"head_roll": head_roll,
		"jaw_open": jaw_open,
		"tail_wag": tail_wag,
		"tail_pitch": tail_pitch,
		"limb_stride": limb_stride,
		"leg_knee_flex": leg_knee_flex,
		"leg_splay": leg_splay,
		"arm_raise_l": arm_raise_l,
		"arm_raise_r": arm_raise_r,
		"arm_splay_l": arm_splay_l,
		"arm_splay_r": arm_splay_r,
		"elbow_flex_l": elbow_flex_l,
		"elbow_flex_r": elbow_flex_r,
		"hind_hip_rx": hind_hip_rx,
		"hind_knee_rx": hind_knee_rx,
		"wing_flap": wing_flap,
		"wing_unfold": wing_unfold,
		"ear_twitch": ear_twitch,
		"core_bob": core_bob,
		"throat_sac_scale": throat_sac_scale,
		"tongue_extend": tongue_extend,
		"gel_scale": gel_scale,
	}


func _allows_negative_root_offset_y(prim: String) -> bool:
	var p: String = prim.strip_edges().to_lower()
	var is_aquatic: bool = (
		_archetype in ["aquatic", "serpentine_aquatic", "fish_aquatic"]
		or _resolved_clade_id == "aquatic_swimmer"
		or _family_id.contains("fish")
		or _family_id.contains("shark")
		or _family_id.contains("whale")
		or _family_id.contains("aquatic")
		or _family_id.contains("octopus")
	)
	if is_aquatic:
		return true
	if p in [
		"swim", "dive", "surface", "bank", "lizard_swim_ambush",
		"tail_burst_dart", "flock_dart", "rat_burrow_scurry", "burrow", "submerge",
	]:
		return true
	if _target_root != null and is_instance_valid(_target_root):
		var hab: String = str(_target_root.get_meta("habitat_domain", "")).strip_edges().to_lower()
		if hab == "water":
			return true
	return false


func _apply_pose_to_target(pose: Dictionary) -> void:
	if _target_root == null or not is_instance_valid(_target_root):
		return

	_applied_bone_eulers.clear()
	var root_offset: Vector3 = pose["root_offset"] as Vector3
	var pose_prim: String = str(pose.get("primitive", _active_primitive))
	if not _allows_negative_root_offset_y(pose_prim):
		root_offset.y = maxf(0.0, root_offset.y)
	var root_euler: Vector3 = pose["root_euler"] as Vector3
	var gel_scale: Vector3 = pose.get("gel_scale", Vector3.ONE) as Vector3
	_target_root.position = _base_root_pos + root_offset
	_target_root.rotation = _base_root_rot + root_euler
	_target_root.scale = Vector3(
		clampf(gel_scale.x, 0.65, 1.48),
		clampf(gel_scale.y, 0.65, 1.48),
		clampf(gel_scale.z, 0.65, 1.48)
	)

	var torso_euler: Vector3 = pose.get("torso_euler", Vector3.ZERO) as Vector3
	var spine_wave: float = float(pose.get("spine_wave", 0.0))
	var head_pitch: float = float(pose.get("head_pitch", 0.0))
	var head_yaw: float = float(pose.get("head_yaw", 0.0))
	var head_roll: float = float(pose.get("head_roll", 0.0))
	var jaw_open: float = float(pose.get("jaw_open", 0.0))
	var jaw_lateral: float = float(pose.get("jaw_lateral", 0.0))
	var tail_wag: float = float(pose.get("tail_wag", 0.0))
	var tail_pitch: float = float(pose.get("tail_pitch", 0.0))
	var limb_stride: float = float(pose.get("limb_stride", 0.0))
	var leg_knee_flex: float = float(pose.get("leg_knee_flex", 0.0))
	var leg_splay: float = float(pose.get("leg_splay", 0.0))
	var arm_swing: float = float(pose.get("arm_swing", 0.0))
	var arm_raise_l: float = float(pose.get("arm_raise_l", 0.0))
	var arm_raise_r: float = float(pose.get("arm_raise_r", 0.0))
	var elbow_flex_l: float = minf(float(pose.get("elbow_flex_l", 0.0)), 0.0)
	var elbow_flex_r: float = minf(float(pose.get("elbow_flex_r", 0.0)), 0.0)
	var wing_flap: float = float(pose.get("wing_flap", 0.0))
	var wing_asym_l: float = float(pose.get("wing_asym_l", 0.0))
	var wing_asym_r: float = float(pose.get("wing_asym_r", 0.0))
	var wing_unfold: float = float(pose.get("wing_unfold", 0.0))
	var wing_ruffle: float = float(pose.get("wing_ruffle", 0.0))
	var ear_twitch: float = float(pose.get("ear_twitch", 0.0))
	var shell_pulse: float = float(pose.get("shell_pulse", 0.0))
	var core_bob: float = float(pose.get("core_bob", 0.0))
	var throat_sac_scale: float = clampf(float(pose.get("throat_sac_scale", 0.0)), 0.0, 0.65)
	var tongue_extend: float = clampf(float(pose.get("tongue_extend", 0.0)), 0.0, 1.0)
	var arm_splay_l: float = float(pose.get("arm_splay_l", 0.0))
	var arm_splay_r: float = float(pose.get("arm_splay_r", 0.0))
	var hind_hip_rx: float = float(pose.get("hind_hip_rx", 0.0))
	var hind_knee_rx: float = float(pose.get("hind_knee_rx", 0.0))
	var legs_locked: bool = bool(pose.get("grounded_legs_locked", false))

	# Enforce strict zero whole-body scale bloat on non-slimes (except explicit ethereal gel clips)
	var allow_gel_root: bool = _is_slime_context() or str(pose.get("primitive", "")) in ["slime_split_pulse", "slime_absorb", "ghost_phase_wail", "elemental_core_surge"]
	if not allow_gel_root:
		_target_root.scale = Vector3.ONE
		if _part_nodes.has("torso"):
			var torso_n: Node3D = _part_nodes["torso"] as Node3D
			if torso_n != null and is_instance_valid(torso_n):
				torso_n.scale = Vector3.ONE

	if _skeleton != null and is_instance_valid(_skeleton):
		_apply_is_flight = _is_flight_template(_active_primitive)
		var tpl_rad_var: Variant = pose.get("template_channels_rad", null)
		if tpl_rad_var is Dictionary and not (tpl_rad_var as Dictionary).is_empty():
			_apply_template_channels_to_skeleton(tpl_rad_var as Dictionary)
			_apply_vocal_sac_and_tongue_bones(throat_sac_scale, tongue_extend)
			_apply_part_euler("head", Vector3(head_pitch, head_yaw, head_roll))
			_apply_part_euler("jaw", Vector3(maxf(0.0, jaw_open), jaw_lateral, 0.0))
			_apply_part_euler("tail", Vector3(tail_pitch, tail_wag, 0.0))
			_apply_vocal_sac_and_tongue_nodes(throat_sac_scale, tongue_extend)
			return

		# 1. Pelvis stays strictly locked in grounded idle; torso/chest carry unloaded breathing.
		if not _pelvis_bone.is_empty():
			var pelv_rot: Vector3 = Vector3.ZERO if legs_locked else Vector3(torso_euler.x * 0.25, torso_euler.y * 0.35, torso_euler.z * 0.25)
			_apply_bone_euler(_pelvis_bone, pelv_rot)

		var torso_count: int = maxi(1, _torso_bones.size())
		for i: int in range(_torso_bones.size()):
			var share: float = 1.0 / float(torso_count)
			_apply_bone_euler(_torso_bones[i], torso_euler * share)

		# 2. Spine & serpentine segments (propagating wave)
		for i: int in range(_spine_bones.size()):
			var frac: float = float(i + 1) / float(maxi(1, _spine_bones.size()))
			_apply_bone_euler(_spine_bones[i], Vector3(torso_euler.x * 0.25 * frac, spine_wave * frac, torso_euler.z * 0.25 * frac))
		for i: int in range(_segment_bones.size()):
			var seg_phase: float = sin(_phase - float(i) * 0.55)
			_apply_bone_euler(_segment_bones[i], Vector3(0.04 * seg_phase, spine_wave * seg_phase, 0.0))

		# 3. Neck chain + head (shared distribution: 40/35/25% for 3-bone neck+head, or equal split)
		var neck_n: int = _neck_bones.size()
		if neck_n > 0:
			var neck_total: float = 0.55 if not _head_bone.is_empty() else 1.0
			for i: int in range(neck_n):
				var w_i: float = neck_total / float(neck_n)
				_apply_bone_euler(_neck_bones[i], Vector3(head_pitch * w_i, head_yaw * w_i, head_roll * w_i))
		if not _head_bone.is_empty():
			var head_w: float = 0.45 if neck_n > 0 else 1.0
			_apply_bone_euler(_head_bone, Vector3(head_pitch * head_w, head_yaw * head_w, head_roll * head_w))

		# 4. Jaw / lower beak
		for jb: String in _jaw_bones:
			_apply_bone_euler(jb, Vector3(maxf(0.0, jaw_open), jaw_lateral, 0.0))

		# 5. Ears
		if _ear_bones.has("L"):
			_apply_bone_euler(str(_ear_bones["L"]), Vector3(ear_twitch, 0.0, ear_twitch * 0.5))
		if _ear_bones.has("R"):
			_apply_bone_euler(str(_ear_bones["R"]), Vector3(ear_twitch, 0.0, -ear_twitch * 0.5))

		# 6. Arms (ENFORCED: arm_*_lower ALWAYS <= 0.0 -> forward elbow flexion ONLY!)
		for side_key: String in ["L", "R"]:
			if not _arm_chains.has(side_key):
				continue
			var ac: Dictionary = _arm_chains[side_key] as Dictionary
			var is_left: bool = side_key == "L"
			var upper_rx: float = (arm_raise_l + arm_swing) if is_left else (arm_raise_r - arm_swing)
			var lower_rx: float = minf(elbow_flex_l if is_left else elbow_flex_r, 0.0)
			var upper_k: String = "arm_euler_l" if is_left else "arm_euler_r"
			var lower_k: String = "forearm_euler_l" if is_left else "forearm_euler_r"
			var splay_z: float = arm_splay_l if is_left else arm_splay_r
			var upper_euler: Vector3 = (pose[upper_k] as Vector3) if pose.has(upper_k) else Vector3(upper_rx, 0.0, splay_z)
			var lower_euler: Vector3 = (pose[lower_k] as Vector3) if pose.has(lower_k) else Vector3(lower_rx, 0.0, 0.0)
			lower_euler.x = clampf(lower_euler.x, _V2_ELBOW_RX_MIN_RAD, _V2_ELBOW_RX_MAX_RAD)
			if not str(ac.get("upper", "")).is_empty():
				_apply_bone_euler(str(ac["upper"]), upper_euler)
			if not str(ac.get("lower", "")).is_empty():
				_apply_bone_euler(str(ac["lower"]), lower_euler)

		# 7. Legs (ZERO jitter in grounded idle; STRICT same-sign anatomical knee/intertarsal polarity!)
		for leg_id: Variant in _leg_chains.keys():
			var lid: String = str(leg_id)
			var lc: Dictionary = _leg_chains[lid] as Dictionary
			var upper_b: String = str(lc.get("upper", ""))
			var lower_b: String = str(lc.get("lower", ""))
			var distal_b: String = str(lc.get("distal", ""))
			var bend_sign: float = get_leg_bend_sign(lid)
			if legs_locked:
				if not upper_b.is_empty():
					_apply_bone_euler(upper_b, Vector3.ZERO)
				if not lower_b.is_empty():
					_apply_bone_euler(lower_b, Vector3.ZERO)
				if not distal_b.is_empty():
					_apply_bone_euler(distal_b, Vector3.ZERO)
				continue

			var side_sign: float = float(lc.get("side", 1.0))
			var is_hind: bool = bool(lc.get("is_hind", false))
			var pair_idx: int = int(lc.get("pair_index", 0))
			var phase_polarity: float = (-1.0 if side_sign < 0.0 else 1.0) * (-1.0 if is_hind else 1.0)
			if pair_idx > 0 and pair_idx % 2 == 0:
				phase_polarity = -phase_polarity

			var raw_swing: float = limb_stride * phase_polarity
			var is_airborne_tuck: bool = (
				_apply_is_flight
				and absf(limb_stride) <= 0.01
				and pose_prim in ["fly_flap", "fly_glide", "fly", "flock_dart"]
			)
			var swing_lift: float = maxf(0.0, -raw_swing) if absf(limb_stride) > 0.01 else 0.0
			# Double-peak stance-yield + swing-clearance flexion (eliminates 0-deg dead-plank legs!)
			var stance_yield: float = 0.24 * maxf(0.0, raw_swing) if absf(limb_stride) > 0.01 else 0.0
			var knee_mag: float = 0.0
			var lower_rx: float = 0.0
			var upper_rx: float = 0.0
			if is_airborne_tuck:
				# Genuine tucked airborne flight posture (eliminates dangling vertical legs when raw_swing == 0)
				var tuck_factor: float = clampf(maxf(leg_knee_flex, 0.78), 0.60, 1.15)
				knee_mag = clampf(1.22 * tuck_factor, 0.78, 1.65)
				lower_rx = bend_sign * knee_mag
				upper_rx = clampf(bend_sign * 0.72 * tuck_factor, -1.05, 0.62)
			else:
				knee_mag = clampf(leg_knee_flex * (0.28 + 0.68 * clampf(swing_lift * 1.45, 0.0, 1.0) + stance_yield), 0.0, 1.85)
				if is_hind and hind_knee_rx > 0.001:
					knee_mag = clampf(maxf(knee_mag, hind_knee_rx), 0.0, 1.85)
				lower_rx = bend_sign * knee_mag
				# Guarantee exact same-sign polarity (zero knee inversion!)
				if bend_sign > 0.0:
					lower_rx = maxf(0.0, lower_rx)
				else:
					lower_rx = minf(0.0, lower_rx)
				upper_rx = raw_swing - 0.45 * lower_rx
			var belly_abduct: float = side_sign * 0.14 * sin(maxf(0.0, -upper_rx)) if _mass_scale > 1.25 else 0.0
			var upper_rz: float = side_sign * leg_splay + belly_abduct
			var use_quad_forepaw_raise: bool = (
				not is_hind
				and not is_airborne_tuck
				and _arm_chains.is_empty()
				and (absf(arm_splay_l) > 0.01 or absf(arm_splay_r) > 0.01 or (_is_bear_context() and (absf(arm_raise_l) > 0.25 or absf(arm_raise_r) > 0.25)))
			)
			if use_quad_forepaw_raise:
				upper_rx = arm_raise_l if side_sign < 0.0 else arm_raise_r
				upper_rz = (arm_splay_l if side_sign < 0.0 else arm_splay_r) + side_sign * leg_splay * 0.5
			elif is_hind and not is_airborne_tuck and absf(hind_hip_rx) > 0.001:
				upper_rx += hind_hip_rx
			if not upper_b.is_empty():
				_apply_bone_euler(upper_b, Vector3(upper_rx, 0.0, upper_rz))
			if not lower_b.is_empty():
				_apply_bone_euler(lower_b, Vector3(lower_rx, 0.0, 0.0))
			if not distal_b.is_empty():
				var foot_roll: float = clampf(bend_sign * 0.45 * clampf(maxf(leg_knee_flex, 0.78), 0.60, 1.15), -0.60, 0.60) if is_airborne_tuck else (-(upper_rx + lower_rx) * 0.65 + (0.14 * swing_lift - 0.18 * maxf(0.0, raw_swing)))
				_apply_bone_euler(distal_b, Vector3(clampf(foot_roll, -0.68, 0.68), 0.0, 0.0))

		# 8. Four-segment wings (respects wing_bind folded vs spread; zero overfold clip!)
		for side_key: String in ["L", "R"]:
			if not _wing_chains.has(side_key):
				continue
			var wc: Dictionary = _wing_chains[side_key] as Dictionary
			var side_sign: float = -1.0 if side_key == "L" else 1.0
			var asym_lift: float = wing_asym_l if side_key == "L" else wing_asym_r
			var total_flap: float = wing_flap + asym_lift
			var fold_rest_wrist: float = 0.0 if _wing_bind == "folded" else -0.52 * (1.0 - clampf(wing_unfold, 0.0, 1.0))
			var wrist_rz: float = clampf(fold_rest_wrist + total_flap * 0.48 + wing_ruffle, -0.75, 0.75)

			var b_sh: String = str(wc.get("shoulder", ""))
			var b_in: String = str(wc.get("inner", ""))
			var b_wr: String = str(wc.get("wrist", ""))
			var b_tp: String = str(wc.get("tip", ""))
			var b_leg: String = str(wc.get("legacy", ""))
			if not b_sh.is_empty():
				_apply_bone_euler(b_sh, Vector3(asym_lift * 0.28, side_sign * wing_unfold * 0.18, side_sign * total_flap))
			if not b_in.is_empty():
				_apply_bone_euler(b_in, Vector3(0.0, 0.0, side_sign * (total_flap * 0.68 + wing_ruffle * 0.5)))
			if not b_wr.is_empty():
				_apply_bone_euler(b_wr, Vector3(0.0, 0.0, side_sign * wrist_rz))
			if not b_tp.is_empty():
				_apply_bone_euler(b_tp, Vector3(0.0, 0.0, side_sign * (total_flap * 0.35 + wing_ruffle)))
			if not b_leg.is_empty():
				_apply_bone_euler(b_leg, Vector3(asym_lift * 0.25, 0.0, side_sign * total_flap))

		# 9. Tail chain (propagating phase lag root -> tip)
		var tail_n: int = _tail_bones.size()
		for i: int in range(tail_n):
			var gain: float = 0.55 + 0.45 * (float(i) / float(maxi(1, tail_n - 1)))
			_apply_bone_euler(_tail_bones[i], Vector3(tail_pitch * gain * 0.5, tail_wag * gain, 0.0))

		# 10. Core, shell, vocal-sac & tongue bones
		for cb: String in _core_bones:
			_apply_bone_euler(cb, Vector3(torso_euler.x, torso_euler.y + core_bob * 0.5, torso_euler.z))
		for sb: String in _shell_bones:
			_apply_bone_euler(sb, Vector3(shell_pulse * 0.4, 0.0, shell_pulse * 0.2))
		_apply_vocal_sac_and_tongue_bones(throat_sac_scale, tongue_extend)

	# Fallback part-node rig synchronization (skip when Skeleton3D rig has no part nodes)
	if not _part_nodes.is_empty():
		_apply_part_euler("torso", torso_euler)
		_apply_part_euler("head", Vector3(head_pitch, head_yaw, head_roll))
		_apply_part_euler("jaw", Vector3(maxf(0.0, jaw_open), jaw_lateral, 0.0))
		_apply_part_euler("tail", Vector3(tail_pitch, tail_wag, 0.0))
		_apply_part_euler("arm_l", Vector3(arm_raise_l + arm_swing, 0.0, arm_splay_l))
		_apply_part_euler("arm_r", Vector3(arm_raise_r - arm_swing, 0.0, arm_splay_r))
		var limb_val: float = 0.0 if legs_locked else limb_stride
		var quad_fore_raise_node: bool = (
			not _part_nodes.has("arm_l")
			and not _part_nodes.has("arm_r")
			and (absf(arm_splay_l) > 0.01 or absf(arm_splay_r) > 0.01 or (_is_bear_context() and (absf(arm_raise_l) > 0.25 or absf(arm_raise_r) > 0.25)))
		)
		if quad_fore_raise_node:
			_apply_part_euler("limb_fl", Vector3(arm_raise_l, 0.0, arm_splay_l))
			_apply_part_euler("limb_fr", Vector3(arm_raise_r, 0.0, arm_splay_r))
		else:
			_apply_part_euler("limb_fl", Vector3(limb_val, 0.0, 0.0))
			_apply_part_euler("limb_fr", Vector3(-limb_val, 0.0, 0.0))
		_apply_part_euler("limb_bl", Vector3(-limb_val * 0.85 + hind_hip_rx, 0.0, 0.0))
		_apply_part_euler("limb_br", Vector3(limb_val * 0.85 + hind_hip_rx, 0.0, 0.0))
		_apply_part_euler("wing_l", Vector3(0.0, 0.0, wing_flap + wing_asym_l))
		_apply_part_euler("wing_r", Vector3(0.0, 0.0, -(wing_flap + wing_asym_r)))
	if not _vocal_sac_nodes.is_empty() or not _tongue_nodes.is_empty():
		_apply_vocal_sac_and_tongue_nodes(throat_sac_scale, tongue_extend)


func _apply_template_channels_to_skeleton(tpl_rad: Dictionary) -> void:
	if not _pelvis_bone.is_empty():
		_apply_bone_euler(_pelvis_bone, tpl_rad.get("pelvis", Vector3.ZERO) as Vector3)

	var torso_v: Vector3 = tpl_rad.get("torso", Vector3.ZERO) as Vector3
	var torso_n: int = maxi(1, _torso_bones.size())
	for tb: String in _torso_bones:
		_apply_bone_euler(tb, torso_v / float(torso_n))

	var spine_v: Vector3 = tpl_rad.get("spine", Vector3.ZERO) as Vector3
	var spine_n: int = maxi(1, _spine_bones.size())
	for sb: String in _spine_bones:
		_apply_bone_euler(sb, spine_v / float(spine_n))
	for i: int in range(_segment_bones.size()):
		var gain: float = 0.65 + 0.35 * (float(i) / float(maxi(1, _segment_bones.size() - 1)))
		_apply_bone_euler(_segment_bones[i], spine_v * gain)

	var neck_v: Vector3 = tpl_rad.get("neck", Vector3.ZERO) as Vector3
	var neck_n: int = _neck_bones.size()
	if neck_n > 0:
		for nb: String in _neck_bones:
			_apply_bone_euler(nb, neck_v / float(neck_n))
	if not _head_bone.is_empty():
		var head_v: Vector3 = tpl_rad.get("head", Vector3.ZERO) as Vector3
		if neck_n == 0:
			head_v += neck_v * 0.5
		_apply_bone_euler(_head_bone, head_v)

	var jaw_v: Vector3 = tpl_rad.get("jaw", Vector3.ZERO) as Vector3
	for jb: String in _jaw_bones:
		_apply_bone_euler(jb, jaw_v)

	var ear_v: Vector3 = tpl_rad.get("ear", Vector3.ZERO) as Vector3
	if _ear_bones.has("L"):
		_apply_bone_euler(str(_ear_bones["L"]), ear_v)
	if _ear_bones.has("R"):
		_apply_bone_euler(str(_ear_bones["R"]), Vector3(ear_v.x, -ear_v.y, -ear_v.z))

	for side_key: String in ["L", "R"]:
		if not _arm_chains.has(side_key):
			continue
		var ac: Dictionary = _arm_chains[side_key] as Dictionary
		var upper_key: String = "arm_" + side_key
		var lower_key: String = "forearm_" + side_key
		var pincer_key: String = "pincer_" + side_key
		var fin_key: String = "fin_" + side_key
		var upper_v: Vector3 = tpl_rad.get(upper_key, tpl_rad.get(pincer_key, tpl_rad.get(fin_key, Vector3.ZERO))) as Vector3
		var lower_v: Vector3 = tpl_rad.get(lower_key, Vector3.ZERO) as Vector3
		if not str(ac.get("upper", "")).is_empty():
			_apply_bone_euler(str(ac["upper"]), upper_v)
		if not str(ac.get("lower", "")).is_empty():
			_apply_bone_euler(str(ac["lower"]), lower_v)

	var active_prim_l: String = _active_primitive.strip_edges().to_lower()
	var apply_flight_tuck_tpl: bool = (
		_apply_is_flight
		and active_prim_l in ["fly_flap", "fly_glide", "fly", "flock_dart"]
	)
	for leg_id_v: Variant in _leg_chains.keys():
		var lid: String = str(leg_id_v)
		var lc: Dictionary = _leg_chains[lid] as Dictionary
		var side_c: String = "L" if float(lc.get("side", 1.0)) < 0.0 else "R"
		var bsign_t: float = get_leg_bend_sign(lid)
		var upper_ch: String = "leg_" + lid
		if not tpl_rad.has(upper_ch):
			upper_ch = "leg_" + side_c
		var knee_ch: String = "knee_" + side_c
		var foot_ch: String = "foot_" + side_c
		var upper_e: Vector3 = tpl_rad.get(upper_ch, Vector3.ZERO) as Vector3
		if apply_flight_tuck_tpl and not tpl_rad.has(upper_ch):
			upper_e = Vector3(clampf(bsign_t * 0.72, -1.05, 0.62), 0.0, 0.0)
		var knee_e: Vector3 = tpl_rad.get(knee_ch, Vector3.ZERO) as Vector3
		if apply_flight_tuck_tpl and not tpl_rad.has(knee_ch):
			knee_e = Vector3(bsign_t * 1.15, 0.0, 0.0)
		var foot_e: Vector3 = tpl_rad.get(foot_ch, Vector3.ZERO) as Vector3
		if apply_flight_tuck_tpl and not tpl_rad.has(foot_ch):
			foot_e = Vector3(clampf(bsign_t * 0.42, -0.60, 0.60), 0.0, 0.0)
		if not str(lc.get("upper", "")).is_empty():
			_apply_bone_euler(str(lc["upper"]), upper_e)
		if not str(lc.get("lower", "")).is_empty():
			_apply_bone_euler(str(lc["lower"]), knee_e)
		if not str(lc.get("distal", "")).is_empty():
			_apply_bone_euler(str(lc["distal"]), foot_e)

	for side_key: String in ["L", "R"]:
		if not _wing_chains.has(side_key):
			continue
		var wc: Dictionary = _wing_chains[side_key] as Dictionary
		var w_sh_v: Vector3 = tpl_rad.get("wing_" + side_key, Vector3.ZERO) as Vector3
		var w_el_v: Vector3 = tpl_rad.get("wing_elbow_" + side_key, w_sh_v * 0.45) as Vector3
		var w_wr_v: Vector3 = tpl_rad.get("wing_wrist_" + side_key, w_sh_v * 0.25) as Vector3
		if not str(wc.get("shoulder", "")).is_empty():
			_apply_bone_euler(str(wc["shoulder"]), w_sh_v)
		if not str(wc.get("inner", "")).is_empty():
			_apply_bone_euler(str(wc["inner"]), w_el_v)
		if not str(wc.get("wrist", "")).is_empty():
			_apply_bone_euler(str(wc["wrist"]), w_wr_v)
		if not str(wc.get("tip", "")).is_empty():
			_apply_bone_euler(str(wc["tip"]), w_wr_v * 0.6)
		if not str(wc.get("legacy", "")).is_empty():
			_apply_bone_euler(str(wc["legacy"]), w_sh_v)

	var tail_n: int = _tail_bones.size()
	for i: int in range(tail_n):
		var tk: String = "tail_%d" % i
		var tv: Vector3 = tpl_rad.get(tk, tpl_rad.get("tail_1" if i > 0 else "tail_0", tpl_rad.get("tail_0", Vector3.ZERO))) as Vector3
		_apply_bone_euler(_tail_bones[i], tv)

	var core_v: Vector3 = tpl_rad.get("core", Vector3.ZERO) as Vector3
	for cb: String in _core_bones:
		_apply_bone_euler(cb, core_v)


func _get_cached_bone_rom_rad(bone_key: String, is_flight: bool) -> PackedFloat64Array:
	var cache_dict: Dictionary = _bone_rom_rad_flight_cache if is_flight else _bone_rom_rad_cache
	var hit: Variant = cache_dict.get(bone_key, null)
	if hit is PackedFloat64Array:
		return hit as PackedFloat64Array
	var bsign: float = 0.0
	var cached_bs: Variant = _bone_bend_sign_cache.get(bone_key, null)
	if cached_bs != null:
		bsign = float(cached_bs)
	else:
		var low_b: String = bone_key.to_lower()
		if low_b.ends_with("_lower") and low_b.begins_with("leg_"):
			var parts: PackedStringArray = low_b.split("_")
			var lid: String = parts[1].to_upper() if parts.size() >= 2 else ""
			if _leg_bend_signs.has(lid):
				bsign = float(_leg_bend_signs[lid])
		elif low_b.begins_with("shin."):
			var lid_s: String = "L" if low_b.ends_with(".l") else "R"
			if _leg_bend_signs.has(lid_s):
				bsign = float(_leg_bend_signs[lid_s])
		_bone_bend_sign_cache[bone_key] = bsign

	var lim: Dictionary = _resolve_rom_limit(bone_key, _resolved_archetype_id, bsign)
	if lim.is_empty():
		var empty_rec: PackedFloat64Array = PackedFloat64Array()
		cache_dict[bone_key] = empty_rec
		return empty_rec

	var rx_min: float = -PI
	var rx_max: float = PI
	var ry_min: float = -PI
	var ry_max: float = PI
	var rz_min: float = -PI
	var rz_max: float = PI
	var has_rx: bool = lim.has("rx") and lim["rx"] is Array and (lim["rx"] as Array).size() >= 2
	if has_rx:
		var r_rx: Array = lim["rx"] as Array
		rx_min = deg_to_rad(float(r_rx[0]))
		rx_max = deg_to_rad(float(r_rx[1]))
	var has_ry: bool = lim.has("ry") and lim["ry"] is Array and (lim["ry"] as Array).size() >= 2
	if has_ry:
		var r_ry: Array = lim["ry"] as Array
		ry_min = deg_to_rad(float(r_ry[0]))
		ry_max = deg_to_rad(float(r_ry[1]))

	var rom_key: String = str(lim.get("_rom_key", ""))
	var side: String = str(lim.get("_side", "C"))
	var rz_range: Variant = null
	if rom_key == "wing_wrist_outer":
		if is_flight and lim.has("rz_flight"):
			rz_range = lim["rz_flight"]
		elif not is_flight and lim.has("rz_idle"):
			rz_range = lim["rz_idle"]
	if rz_range == null:
		if side == "L" and lim.has("rz_L"):
			rz_range = lim["rz_L"]
		elif side == "R" and lim.has("rz_R"):
			rz_range = lim["rz_R"]
		elif lim.has("rz"):
			rz_range = lim["rz"]
	var has_rz: bool = rz_range is Array and (rz_range as Array).size() >= 2
	if has_rz:
		var r_rz: Array = rz_range as Array
		rz_min = deg_to_rad(float(r_rz[0]))
		rz_max = deg_to_rad(float(r_rz[1]))

	var ulock: String = str(lim.get("unidirectionalLock", ""))
	var ulock_mode: int = 0 # 0=none, 1=pos_rx, 2=pos_rz, 3=neg_rx, 4=neg_rz
	if ulock == "positive_only":
		ulock_mode = 2 if rom_key == "wing_elbow" else 1
	elif ulock == "negative_only":
		ulock_mode = 4 if rom_key == "wing_elbow" else 3
	var has_bend: bool = false
	var bend_max_rad: float = 0.0
	if lim.has("bend"):
		var bend_lim: float = float(lim["bend"])
		if bend_lim > 0.0 and bend_lim < 90.0:
			has_bend = true
			bend_max_rad = deg_to_rad(bend_lim)
	var zero_ok: bool = (
		(not has_rx or (rx_min <= 0.0 and rx_max >= 0.0))
		and (not has_ry or (ry_min <= 0.0 and ry_max >= 0.0))
		and (not has_rz or (rz_min <= 0.0 and rz_max >= 0.0))
	)
	var flags: int = (
		(1 if zero_ok else 0)
		| (2 if has_rx else 0)
		| (4 if has_ry else 0)
		| (8 if has_rz else 0)
		| (16 if has_bend else 0)
	)
	var rec: PackedFloat64Array = PackedFloat64Array([
		float(flags),
		rx_min, rx_max,
		ry_min, ry_max,
		rz_min, rz_max,
		float(ulock_mode),
		bend_max_rad,
	])
	cache_dict[bone_key] = rec
	return rec


func _apply_bone_euler(bone_key: String, euler: Vector3) -> void:
	var idx_v: Variant = _bone_indices.get(bone_key, null)
	if idx_v == null or _skeleton == null:
		return
	var idx: int = int(idx_v)
	if idx < 0:
		return
	var rest_q: Quaternion
	var rq_v: Variant = _bone_rest_quat_cache.get(idx, null)
	if rq_v != null:
		rest_q = rq_v as Quaternion
	else:
		rest_q = _skeleton.get_bone_rest(idx).basis.get_rotation_quaternion()
		_bone_rest_quat_cache[idx] = rest_q
	var final_euler: Vector3 = euler
	if _motion_library_loaded and not _motion_library_rom_joints.is_empty():
		var rom: PackedFloat64Array = _get_cached_bone_rom_rad(bone_key, _apply_is_flight)
		if rom.size() >= 9:
			var flags: int = int(rom[0])
			if euler.length_squared() < 1e-10 and (flags & 1) != 0:
				_applied_bone_eulers[bone_key] = Vector3.ZERO
				_skeleton.set_bone_pose_rotation(idx, rest_q)
				return
			var rx: float = clampf(final_euler.x, rom[1], rom[2]) if (flags & 2) != 0 else final_euler.x
			var ry: float = clampf(final_euler.y, rom[3], rom[4]) if (flags & 4) != 0 else final_euler.y
			var rz: float = clampf(final_euler.z, rom[5], rom[6]) if (flags & 8) != 0 else final_euler.z
			var ulock_mode: int = int(rom[7])
			if ulock_mode == 1:
				rx = maxf(rx, 0.0)
			elif ulock_mode == 2:
				rz = maxf(rz, 0.0)
			elif ulock_mode == 3:
				rx = minf(rx, 0.0)
			elif ulock_mode == 4:
				rz = minf(rz, 0.0)
			if (flags & 16) != 0:
				var bmax: float = rom[8]
				var mag: float = sqrt(rx * rx + ry * ry)
				if mag > bmax:
					var sc: float = bmax / mag
					rx *= sc
					ry *= sc
			final_euler = Vector3(rx, ry, rz)
		elif euler.length_squared() < 1e-10:
			_applied_bone_eulers[bone_key] = Vector3.ZERO
			_skeleton.set_bone_pose_rotation(idx, rest_q)
			return
	elif euler.length_squared() < 1e-10:
		_applied_bone_eulers[bone_key] = Vector3.ZERO
		_skeleton.set_bone_pose_rotation(idx, rest_q)
		return
	_applied_bone_eulers[bone_key] = final_euler
	_skeleton.set_bone_pose_rotation(idx, rest_q * Quaternion.from_euler(final_euler))


func _apply_part_euler(part_key: String, euler: Vector3) -> void:
	if not _part_nodes.has(part_key):
		return
	var part_obj: Variant = _part_nodes[part_key]
	if part_obj != null and is_instance_valid(part_obj) and part_obj is Node3D:
		(part_obj as Node3D).rotation = euler


func _is_humanoid_topology() -> bool:
	var topo_l: String = _v2_topology_id.strip_edges().to_lower()
	if topo_l == "humanoid":
		return true
	var clade_l: String = _resolved_clade_id.strip_edges().to_lower()
	if clade_l == "humanoid":
		return true
	var arch_l: String = _archetype.strip_edges().to_lower()
	if arch_l == "humanoid":
		return true
	if arch_l == "biped" and not (clade_l in ["goblin", "ogre_troll", "skeleton_undead", "botanical_treant_mandrake", "construct_golem", "lizardfolk_reptile"]):
		return true
	return false


func _evaluate_humanoid_mirror_pose(
	prim: String,
	inten: float,
	ph: float,
	h: float,
	l: float
) -> Dictionary:
	var s: float = sin(ph)
	var c: float = cos(ph)
	var s2: float = sin(ph * 2.0)
	var root_offset: Vector3 = Vector3.ZERO
	var root_euler: Vector3 = Vector3.ZERO
	var torso_euler: Vector3 = Vector3.ZERO
	var spine_wave: float = 0.0
	var head_pitch: float = 0.0
	var head_yaw: float = 0.0
	var head_roll: float = 0.0
	var jaw_open: float = 0.0
	var limb_stride: float = 0.0
	var leg_knee_flex: float = 0.08
	var leg_splay: float = 0.0
	var arm_swing: float = 0.0
	var arm_raise_l: float = 0.0
	var arm_raise_r: float = 0.0
	var elbow_flex_l: float = -0.18
	var elbow_flex_r: float = -0.18
	var grounded_legs_locked: bool = false

	match prim:
		"jog":
			limb_stride = 0.62 * s * inten
			leg_knee_flex = 0.62 * inten
			arm_swing = 0.56 * s * inten
			elbow_flex_l = -0.68
			elbow_flex_r = -0.68
			torso_euler = Vector3(0.11 * inten, -0.10 * s * inten, 0.0)
			root_offset = Vector3(0.0, 0.03 * h * absf(s2), 0.0)
		"sprint":
			limb_stride = 0.88 * s * inten
			leg_knee_flex = 0.86 * inten
			arm_swing = 0.82 * s * inten
			elbow_flex_l = -1.05
			elbow_flex_r = -1.05
			torso_euler = Vector3(0.24 * inten, -0.14 * s * inten, 0.0)
			root_offset = Vector3(0.0, 0.04 * h * absf(s2), 0.0)
		"crouch_walk":
			limb_stride = 0.42 * s * inten
			leg_knee_flex = 0.96 * inten
			arm_swing = 0.24 * s * inten
			elbow_flex_l = -0.82
			elbow_flex_r = -0.82
			torso_euler = Vector3(0.32 * inten, -0.08 * s * inten, 0.0)
			root_offset = Vector3(0.0, -0.14 * h * inten, 0.0)
		"jump":
			root_offset = Vector3(0.0, 0.14 * h * absf(s) * inten, 0.0)
			leg_knee_flex = 0.68 * inten
			arm_raise_l = -1.05 * inten
			arm_raise_r = -0.82 * inten
			elbow_flex_l = -0.52
			elbow_flex_r = -0.64
		"fall":
			root_offset = Vector3(0.0, 0.05 * h, 0.0)
			leg_knee_flex = 0.42 * inten
			leg_splay = 0.16
			arm_raise_l = -0.82 * inten
			arm_raise_r = -0.82 * inten
			elbow_flex_l = -0.38
			elbow_flex_r = -0.38
		"weapon_draw", "weapon_sheathe":
			grounded_legs_locked = true
			var lift: float = clampf(0.5 + 0.5 * s, 0.0, 1.0)
			torso_euler = Vector3(0.05, 0.22 * (lift - 0.5) * inten, 0.0)
			arm_raise_r = lerpf(-0.55, -1.08, lift)
			elbow_flex_r = lerpf(-1.22, -0.66, lift)
			arm_raise_l = -0.30
			elbow_flex_l = -0.80
		"sword_swing", "combo_slash_1", "combo_slash_2", "combo_slash_3", "heavy_cleave":
			grounded_legs_locked = true
			var heavy: bool = (prim == "heavy_cleave" or prim == "combo_slash_3")
			var ds: float = -1.0 if prim == "combo_slash_2" else 1.0
			torso_euler = Vector3(0.18 if heavy else 0.12, 0.42 * s * ds * inten, 0.0)
			arm_raise_r = (-1.95 if heavy else -1.25) + 1.25 * s * ds
			elbow_flex_r = -0.45 - 0.30 * absf(s)
			arm_raise_l = (-1.55 + 1.0 * s) if heavy else -0.52
			elbow_flex_l = -0.60 if heavy else -0.92
			jaw_open = 0.16 * maxf(0.0, s) if heavy else 0.08 * maxf(0.0, s)
			root_offset = Vector3(0.0, -0.06 * h * inten, -0.04 * l * inten)
		"shield_block", "guard", "parry":
			grounded_legs_locked = true
			torso_euler = Vector3(0.10, -0.36 * s * inten if prim == "parry" else 0.22 * inten, 0.0)
			arm_raise_l = -1.02 if prim != "guard" else -0.68
			elbow_flex_l = -1.28 if prim == "shield_block" else -1.02
			arm_raise_r = -0.96 if prim == "parry" else -0.52
			elbow_flex_r = -0.88 if prim == "parry" else -1.10
		"bow_draw", "bow_release":
			grounded_legs_locked = true
			torso_euler = Vector3(0.04, -0.44 * inten, 0.0)
			head_yaw = 0.40 * inten
			arm_raise_l = -1.42
			elbow_flex_l = -0.14
			arm_raise_r = -1.32 if prim == "bow_draw" else -1.16
			elbow_flex_r = -1.66 if prim == "bow_draw" else -0.46
		"cast", "cast_channel":
			grounded_legs_locked = true
			torso_euler = Vector3(-0.08, 0.08 * s, 0.0)
			arm_raise_l = -1.30 + 0.16 * s
			arm_raise_r = -1.34 - 0.16 * s
			elbow_flex_l = -0.62 - 0.16 * absf(s)
			elbow_flex_r = -0.58 - 0.16 * absf(s)
			jaw_open = 0.12 * absf(s)
		"dual_flurry":
			grounded_legs_locked = true
			torso_euler = Vector3(0.18, 0.34 * s * inten, 0.0)
			arm_raise_l = -1.04 - 0.80 * s
			arm_raise_r = -1.04 + 0.80 * s
			elbow_flex_l = -0.78 - 0.38 * maxf(0.0, -s)
			elbow_flex_r = -0.78 - 0.38 * maxf(0.0, s)
		"potion_drink", "drink_mug":
			grounded_legs_locked = true
			head_pitch = -0.28 * absf(s) * inten
			arm_raise_r = -1.08
			elbow_flex_r = -1.66
			jaw_open = 0.10 * absf(s)
		"hit_react", "hit_flinch", "stagger", "knockdown", "get_up":
			grounded_legs_locked = prim in ["hit_react", "hit_flinch"]
			if prim == "knockdown":
				root_offset = Vector3(0.0, -0.20 * h, 0.0)
				root_euler = Vector3(-1.10, 0.0, 0.16)
			else:
				torso_euler = Vector3(-0.22 * inten if prim != "get_up" else 0.34 * absf(s), 0.16 * s, 0.0)
				arm_raise_l = -0.45
				arm_raise_r = -0.36
				elbow_flex_l = -0.72
				elbow_flex_r = -0.64
		"sit_chair", "sit_ground", "eat_seated", "sleep_bed", "lean_wall":
			grounded_legs_locked = true
			if prim == "sleep_bed":
				root_offset = Vector3(0.0, -0.20 * h, 0.0)
				root_euler = Vector3(-1.42, 0.0, 0.0)
			elif prim == "lean_wall":
				torso_euler = Vector3(-0.12, -0.08, 0.0)
				arm_raise_l = -0.34
				arm_raise_r = -0.34
				elbow_flex_l = -1.32
				elbow_flex_r = -1.32
			else:
				root_offset = Vector3(0.0, -0.18 * h, 0.0)
				torso_euler = Vector3(0.10 if prim == "eat_seated" else 0.04, 0.0, 0.0)
				arm_raise_l = -0.48
				elbow_flex_l = -0.96
				arm_raise_r = (-0.76 - 0.32 * absf(s)) if prim == "eat_seated" else -0.48
				elbow_flex_r = (-1.26 - 0.38 * absf(s)) if prim == "eat_seated" else -0.96
				jaw_open = 0.14 * absf(s) if prim == "eat_seated" else 0.0
		"smith_hammer", "chop_wood", "mine_pickaxe":
			grounded_legs_locked = true
			torso_euler = Vector3(0.24 + 0.18 * s, 0.14 * s, 0.0)
			head_pitch = 0.24
			arm_raise_r = -1.78 + 1.32 * s
			elbow_flex_r = -0.58 - 0.28 * maxf(0.0, -s)
			arm_raise_l = -0.74 if prim == "smith_hammer" else (-1.62 + 1.18 * s)
			elbow_flex_l = -1.00 if prim == "smith_hammer" else -0.58
		"cook_stir", "sweep_broom", "carry_crate", "read_book", "play_lute", "pour_bucket", "pull_lever", "fish_cast", "harvest_gather", "inspect_clue", "pick_lock", "open_chest":
			grounded_legs_locked = true
			if prim == "harvest_gather" or prim == "inspect_clue" or prim == "pick_lock" or prim == "open_chest":
				root_offset = Vector3(0.0, -0.16 * h, 0.0)
				torso_euler = Vector3(0.42, 0.08 * s, 0.0)
				head_pitch = 0.24
				arm_raise_l = -0.82 - 0.14 * s
				arm_raise_r = -0.82 + 0.14 * s
				elbow_flex_l = -0.78
				elbow_flex_r = -0.78
			elif prim == "carry_crate":
				torso_euler = Vector3(-0.08, 0.0, 0.0)
				arm_raise_l = -0.68
				arm_raise_r = -0.68
				elbow_flex_l = -1.32
				elbow_flex_r = -1.32
			elif prim == "read_book":
				head_pitch = 0.30
				arm_raise_l = -0.78
				arm_raise_r = -0.78
				elbow_flex_l = -1.24
				elbow_flex_r = -1.24
			elif prim == "play_lute":
				head_pitch = 0.18
				arm_raise_l = -0.82
				elbow_flex_l = -1.16
				arm_raise_r = -0.56 + 0.08 * s
				elbow_flex_r = -1.24 - 0.14 * absf(s)
			else:
				torso_euler = Vector3(0.16, 0.18 * s, 0.0)
				head_pitch = 0.20
				arm_raise_l = -0.72 + 0.16 * s
				arm_raise_r = -0.86 + 0.32 * s
				elbow_flex_l = -0.88
				elbow_flex_r = -0.92 - 0.16 * absf(s)
		"wave_greet", "salute_guard", "point_direction", "beckon_follow", "cheer_celebrate", "raise_arms":
			grounded_legs_locked = true
			if prim == "wave_greet":
				arm_raise_r = -1.66 + 0.12 * s
				elbow_flex_r = -0.56 - 0.22 * absf(s)
				jaw_open = 0.10 * absf(s)
			elif prim == "salute_guard":
				arm_raise_r = -1.18
				elbow_flex_r = -1.72
			elif prim == "point_direction":
				torso_euler = Vector3(0.05, -0.16, 0.0)
				arm_raise_r = -1.44
				elbow_flex_r = -0.12
			elif prim == "beckon_follow":
				arm_raise_r = -1.10
				elbow_flex_r = -0.46 - 0.78 * (0.5 + 0.5 * s)
			else:
				torso_euler = Vector3(-0.12, 0.0, 0.05 * s)
				arm_raise_l = -1.96 + 0.26 * s
				arm_raise_r = -1.96 - 0.26 * s
				elbow_flex_l = -0.32
				elbow_flex_r = -0.32
				jaw_open = 0.16 * absf(s)
		"bow_courtesy", "talk_gesture", "talk_emphatic", "laugh_hearty", "nod_agree", "shake_head", "shrug", "warm_hands_fire", "cower_rain", "mount_ride":
			grounded_legs_locked = true
			match prim:
				"bow_courtesy":
					torso_euler = Vector3(0.42 * absf(s) + 0.10, 0.0, 0.0)
					head_pitch = 0.20
					arm_raise_r = -0.52
					elbow_flex_r = -1.32
				"laugh_hearty":
					torso_euler = Vector3(-0.18 + 0.10 * s, 0.0, 0.0)
					head_pitch = -0.22 + 0.08 * s
					arm_raise_l = -0.46
					arm_raise_r = -0.46
					elbow_flex_l = -1.30
					elbow_flex_r = -1.30
					jaw_open = 0.24 * (0.5 + 0.5 * absf(s))
				"nod_agree":
					head_pitch = 0.24 * s
				"shake_head":
					head_yaw = 0.34 * s
				"shrug":
					head_roll = 0.12 * absf(s)
					arm_raise_l = -0.32
					arm_raise_r = -0.32
					elbow_flex_l = -1.04
					elbow_flex_r = -1.04
				"warm_hands_fire":
					torso_euler = Vector3(0.20, 0.0, 0.0)
					arm_raise_l = -0.86 + 0.06 * s
					arm_raise_r = -0.86 - 0.06 * s
					elbow_flex_l = -1.04 - 0.10 * s
					elbow_flex_r = -1.04 + 0.10 * s
				"cower_rain":
					torso_euler = Vector3(0.26, 0.0, 0.03 * s2)
					head_pitch = 0.28
					arm_raise_l = -1.38
					arm_raise_r = -1.38
					elbow_flex_l = -1.52
					elbow_flex_r = -1.52
				"mount_ride":
					root_offset = Vector3(0.0, -0.10 * h + 0.02 * absf(s), 0.0)
					arm_raise_l = -0.55
					arm_raise_r = -0.55
					elbow_flex_l = -0.68
					elbow_flex_r = -0.68
				_:
					var emph: float = 1.4 if prim == "talk_emphatic" else 1.0
					torso_euler = Vector3(0.04 * emph, 0.08 * s * emph, 0.0)
					head_pitch = 0.08 * c
					head_yaw = 0.10 * s
					arm_raise_l = -0.48 * emph + 0.16 * s
					arm_raise_r = -0.54 * emph - 0.16 * s
					elbow_flex_l = -0.92 - 0.22 * maxf(0.0, s)
					elbow_flex_r = -0.94 - 0.22 * maxf(0.0, -s)
					jaw_open = 0.18 * absf(s)

	return {
		"root_offset": root_offset,
		"root_euler": root_euler,
		"torso_euler": torso_euler,
		"spine_wave": spine_wave,
		"head_pitch": head_pitch,
		"head_yaw": head_yaw,
		"head_roll": head_roll,
		"jaw_open": jaw_open,
		"limb_stride": limb_stride,
		"leg_knee_flex": maxf(0.0, leg_knee_flex),
		"leg_splay": leg_splay,
		"arm_swing": arm_swing,
		"arm_raise_l": arm_raise_l,
		"arm_raise_r": arm_raise_r,
		"elbow_flex_l": minf(elbow_flex_l, 0.0),
		"elbow_flex_r": minf(elbow_flex_r, 0.0),
		"grounded_legs_locked": grounded_legs_locked,
	}


func _resolve_frequency(prim: String, chan: String) -> float:
	var tempo_scale: float = 1.0 / clampf(pow(_mass_scale, 0.45), 0.72, 1.55)
	var base_omega: float = 0.0
	match prim:
		"idle":
			base_omega = _breath_hz * TAU
		"shake_water", "groom_shake_water", "shed", "dust_bathe":
			base_omega = 5.8 * tempo_scale
		"charge", "gallop", "startle":
			base_omega = 8.2 * tempo_scale
		"flee", "flee_panic", "cower_scurry_flee", "stotting_flee", "stotting_flee_leap", "rout", "retreat":
			base_omega = _resolve_smooth_flee_freq_hz() * TAU
		"venom_sting", "venom_spit", "poison_spray", "silk_shoot", "web_weave", "sniff_treasure", "circle_play", "stalk_chase", "groom_stretch", "flock_dart", "perch_peck", "breath_channel", "pack_howl", "spore_burst":
			var sk_meta: Dictionary = SPECIES_SKILL_CLIP_METADATA.get(prim, {}) as Dictionary
			var sk_dur: float = maxf(0.5, float(sk_meta.get("duration", 1.5)))
			base_omega = TAU / sk_dur
		"tantrum", "frustrated_stomp", "chest_beat_roar":
			base_omega = 6.4 * tempo_scale
		"dance", "celebrate_dance", "play_bow":
			base_omega = 4.6 * tempo_scale
		"doze":
			base_omega = 1.1
		"nod_off":
			base_omega = 3.4
		"sleep", "deep_sleep", "sleep_rest", "night_bed_down":
			base_omega = 0.75
		"howl", "horn", "sound_alarm_howl", "pack_howl", "rooster_crow", "bipedal_stand_roar":
			base_omega = 2.2 * tempo_scale
		"ruminate", "ruminate_cud":
			base_omega = 1.5
		"drink", "sip", "bask", "sun_bask", "relax", "hang":
			base_omega = 1.8
		"preen", "paw_lick_groom":
			base_omega = 3.4 * tempo_scale
		"forage", "root", "snout_root_soil", "peck", "dig", "weave", "web_weave", "corpse_feast", "feed_at_kill":
			base_omega = 4.0 * tempo_scale
		"quarrel", "bicker_quarrel", "cackle_taunt", "refuse", "claim":
			base_omega = 5.0 * tempo_scale
		"haul", "pull", "haul_cargo", "unload":
			base_omega = 3.2 * tempo_scale
		_:
			base_omega = (3.0 if chan != "locomotion" else 5.2) * tempo_scale

	if _locomotion_speed_coupled and _is_locomotion_stride_primitive(prim):
		var stride_len: float = _resolve_nominal_gait_stride_length_m(prim)
		_last_nominal_stride_length_m = stride_len
		# Immediate phase-rate halt when target planar speed is 0 (zero treadmill spin!)
		if _target_ground_speed_mps < 0.05 or _smoothed_ground_speed_mps < 0.05:
			return 0.0
		var nom: float = maxf(_nominal_locomotion_speed_mps, 0.35)
		var spd: float = _smoothed_ground_speed_mps
		# True speed-coupled stride frequency: planar_speed / nominal_gait_stride_length
		var phys_hz: float = spd / maxf(stride_len, 0.35)
		# Blend slightly with nominal base_omega so clade character is preserved while staying strictly monotonic with speed
		var base_hz: float = maxf(0.45, base_omega / TAU)
		var nom_ratio: float = clampf(spd / nom, 0.0, 1.60)
		var raw_hz: float = lerpf(phys_hz, base_hz * nom_ratio, 0.25)
		# Smooth low-speed creep floor (prevents freeze-stutter at slow stalk/creep) and clade sprint cap (prevents blur-jitter)
		var creep_ramp: float = _c2_smootherstep(clampf((spd - 0.04) / 0.36, 0.0, 1.0))
		var min_creep_hz: float = 0.44 * creep_ramp
		var max_hz: float = _resolve_clade_max_stride_hz()
		var eff_hz: float = clampf(maxf(raw_hz, min_creep_hz), 0.0, max_hz)
		return eff_hz * TAU
	return base_omega


func _normalize_channel(raw_channel: String) -> String:
	var trimmed: String = raw_channel.strip_edges()
	if trimmed.is_empty():
		return "posture"
	var lower: String = trimmed.to_lower()
	if SUPPORTED_CHANNELS.has(lower):
		return lower
	match trimmed:
		"Locomotion":
			return "locomotion"
		"UpperBody":
			return "upper_body"
		"HeadLook":
			return "head_look"
		"Jaw":
			return "jaw"
		"Tail":
			return "tail"
		"Wing":
			return "wing"
		"Ear":
			return "ear"
		"Additive":
			return "additive"
		"FullBody":
			return "full_body"
		"Posture":
			return "posture"
		"Social":
			return "social"
		"Combat":
			return "combat"
		"Forage":
			return "forage"
		"Environment":
			return "environment"
		"Eye":
			return "eye"
		_:
			return "posture"


func _lerp_pose(a: Dictionary, b: Dictionary, w: float) -> Dictionary:
	var out: Dictionary = b.duplicate(true)
	for vkey: String in ["root_offset", "root_euler", "torso_euler"]:
		out[vkey] = (a.get(vkey, Vector3.ZERO) as Vector3).lerp(b.get(vkey, Vector3.ZERO) as Vector3, w)
	out["gel_scale"] = (a.get("gel_scale", Vector3.ONE) as Vector3).lerp(b.get("gel_scale", Vector3.ONE) as Vector3, w)
	for key: String in [
		"spine_wave", "head_pitch", "head_yaw", "head_roll", "jaw_open", "jaw_lateral",
		"tail_wag", "tail_pitch", "limb_stride", "leg_knee_flex", "leg_splay",
		"arm_swing", "arm_raise_l", "arm_raise_r", "elbow_flex_l", "elbow_flex_r",
		"wing_flap", "wing_asym_l", "wing_asym_r", "wing_unfold", "wing_ruffle",
		"ear_twitch", "shell_pulse", "core_bob", "throat_sac_scale", "tongue_extend",
		"arm_splay_l", "arm_splay_r", "hind_hip_rx", "hind_knee_rx",
	]:
		out[key] = lerpf(float(a.get(key, 0.0)), float(b.get(key, 0.0)), w)
	for pair: Array in [
		["arm_euler_l", "arm_raise_l", false],
		["arm_euler_r", "arm_raise_r", false],
		["forearm_euler_l", "elbow_flex_l", true],
		["forearm_euler_r", "elbow_flex_r", true],
	]:
		var e_key: String = str(pair[0])
		var f_key: String = str(pair[1])
		var is_elbow: bool = bool(pair[2])
		if a.has(e_key) or b.has(e_key):
			var va: Vector3 = (a[e_key] as Vector3) if a.has(e_key) else Vector3(float(a.get(f_key, 0.0)), 0.0, 0.0)
			var vb: Vector3 = (b[e_key] as Vector3) if b.has(e_key) else Vector3(float(b.get(f_key, 0.0)), 0.0, 0.0)
			var vm: Vector3 = va.lerp(vb, w)
			if is_elbow:
				vm.x = clampf(vm.x, _V2_ELBOW_RX_MIN_RAD, _V2_ELBOW_RX_MAX_RAD)
			out[e_key] = vm
	return out


func _evaluate_eye_state(family_id: String, prim: String, ambient: float, alert: float, t: float, seed_val: int) -> Dictionary:
	var darkness: float = 1.0 - clampf(ambient, 0.0, 1.0)
	if family_id != _eye_traits_family:
		_eye_traits_family = family_id
		_eye_nocturnal = _has_any_word_or_substr(family_id, ["leopard", "wolf", "werewolf", "vampire", "giantbat", "spider"], ["cat", "fox", "bat", "owl"])
		_eye_is_compound = _has_any_word_or_substr(family_id, ["spider", "crab", "scorpion", "beetle", "mantis", "butterfly", "firefl", "honeybee", "shrimp", "prawn", "squid", "scythebug", "dragonfly"], ["bee", "wasp", "ant", "moth"])
		_eye_is_slit = _has_any_word_or_substr(family_id, ["leopard", "tiger", "lizard", "dragon", "wyvern", "drake", "snake", "vampire"], ["cat", "fox"])
		_eye_is_horiz = _has_any_word_or_substr(family_id, ["deer", "goat", "sheep", "horse", "cattle", "camel"], ["cow", "ox", "ram"])
		_eye_p_shape = "Compound" if _eye_is_compound else ("VerticalSlit" if _eye_is_slit else ("HorizontalRect" if _eye_is_horiz else "Round"))
		_eye_p_shape_id = 4 if _eye_is_compound else (1 if _eye_is_slit else (2 if _eye_is_horiz else 0))
	var nocturnal: bool = _eye_nocturnal
	var period: float = 3.4 + float(posmod(seed_val, 19)) * 0.1
	var phase_off: float = float(posmod(seed_val * 37, 255)) / 255.0 * period
	var cyc: float = fmod(t + phase_off, period)
	var natural_blink: float = 0.0
	if cyc < 0.07:
		natural_blink = cyc / 0.07
	elif cyc < 0.14:
		natural_blink = 1.0 - (cyc - 0.07) / 0.07

	var blink_closed: float = natural_blink
	var mood: String = "calm"
	var dilation: float = clampf((0.34 + 0.62 * darkness) if nocturnal else (0.38 + 0.42 * darkness), 0.24, 0.98)
	var tint: Color = Color(0.82, 0.86, 0.84, 1.0)
	var night_glow: float = 0.0

	if prim in ["sleep", "deep_sleep", "curl_sleep_breath", "head_tuck_perch_sleep", "roost_fold_dragon", "power_down_dormant"]:
		blink_closed = 1.0
		mood = "sleeping"
		dilation = 0.28
	elif prim == "doze" or prim == "nod_off":
		blink_closed = maxf(natural_blink, clampf(0.62 + 0.25 * absf(sin(t * 0.9)), 0.55, 0.92))
		mood = "drowsy"
		dilation *= 0.80
	elif prim in [
		"tantrum", "tantrum_stomp_flail", "roar", "quarrel", "bicker_quarrel", "bicker_quarrel_point",
		"hiss_arch_back", "bipedal_stand_roar", "chest_beat_roar", "charge",
		"slash_horizontal", "overhead_heavy_smash", "nimble_double_stab", "canid_lunge_bite",
		"feline_pounce_rake", "tusk_gore_upward", "antler_clash_charge", "bear_standing_maul",
		"tail_whip_sweep", "draconic_breath_charge", "draconic_crush_stomp", "raptor_talon_dive",
		"tongue_snap_lunge", "pincer_clamp_snap", "root_tendril_slam", "seismic_golem_slam",
		"draconic_wing_mantle", "draconic_neck_coil", "soar_hover_intimidate",
	] or prim.begins_with("attack"):
		mood = "hostile_crimson"
		dilation = clampf(dilation + 0.18, 0.45, 0.98)
		tint = Color(0.96, 0.22, 0.14, 1.0)
		night_glow = 0.42 + 0.35 * darkness if (nocturnal or darkness > 0.55) else 0.18
	elif prim in ["flee_panic", "cower_scurry_flee", "stotting_flee_leap", "rout", "startle"]:
		mood = "fear_constricted"
		dilation = 0.24
		tint = Color(0.92, 0.86, 0.52, 1.0)
		night_glow = 0.08 * darkness
	elif darkness > 0.60:
		mood = "nocturnal"
		if family_id.contains("vampire") or family_id.contains("werewolf"):
			tint = Color(0.94, 0.24, 0.18, 1.0)
		elif nocturnal:
			tint = Color(0.92, 0.76, 0.28, 1.0)
		night_glow = 0.55 * clampf((darkness - 0.50) * 2.0, 0.0, 1.0) if nocturnal else 0.10 * darkness
	elif alert > 0.65:
		mood = "alert"
		tint = Color(0.95, 0.72, 0.24, 1.0)
		night_glow = 0.08

	var open_factor: float = clampf(1.0 - blink_closed, 0.0, 1.0)
	var is_compound: bool = _eye_is_compound
	var is_slit: bool = _eye_is_slit
	var p_shape: String = _eye_p_shape
	var p_shape_id: int = _eye_p_shape_id
	var rim_gain: float = 0.0
	var rim_color: Color = Color(0.98, 0.78, 0.28, 1.0)
	if mood == "nocturnal" and (nocturnal or is_slit):
		rim_gain = 1.15 * open_factor
	elif mood == "hostile_crimson":
		rim_gain = 0.72 * open_factor
		rim_color = tint
	return {
		"mood": mood,
		"blink_closed": 0.0 if is_compound else blink_closed,
		"pupil_dilation": dilation,
		"pupil_shape": p_shape,
		"pupil_shape_id": p_shape_id,
		"iris_tint": tint,
		"catchlight_gain": 0.94 * open_factor,
		"night_glow": night_glow * open_factor,
		"nocturnal_rim_color": rim_color,
		"nocturnal_rim_gain": rim_gain,
	}


func _cache_shader_materials(node: Node) -> void:
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.material_override is ShaderMaterial:
			_bound_shader_materials.append(mi.material_override as ShaderMaterial)
		if mi.mesh != null:
			for s_idx: int in range(mi.mesh.get_surface_count()):
				var sm: Material = mi.get_active_material(s_idx)
				if sm is ShaderMaterial and not _bound_shader_materials.has(sm):
					_bound_shader_materials.append(sm as ShaderMaterial)
	for child: Node in node.get_children():
		_cache_shader_materials(child)


func _apply_eye_state_to_materials(eye_state: Dictionary) -> void:
	if _bound_shader_materials.is_empty():
		return
	var blink: float = clampf(float(eye_state.get("blink_closed", 0.0)), 0.0, 1.0)
	var shutter_steps: int = maxi(1, int(eye_state.get("shutter_steps", 4)))
	var shutter_step: int = int(eye_state.get("shutter_step", int(round(blink * float(shutter_steps)))))
	var dilation: float = float(eye_state.get("pupil_dilation", 0.5))
	var tint: Color = eye_state.get("iris_tint", Color(0.85, 0.88, 0.86, 1.0)) as Color
	var glow: float = float(eye_state.get("night_glow", 0.0))
	var catchlight: float = float(eye_state.get("catchlight_gain", 0.92))
	var p_shape_id: int = int(eye_state.get("pupil_shape_id", 0))
	var rim_col: Color = eye_state.get("nocturnal_rim_color", Color(0.98, 0.78, 0.28, 1.0)) as Color
	var rim_gain: float = float(eye_state.get("nocturnal_rim_gain", 0.0))
	var has_eyelid_col: bool = eye_state.has("eyelid_color") and eye_state["eyelid_color"] is Color
	var eyelid_col: Color = eye_state.get("eyelid_color", Color(0.45, 0.36, 0.30, 1.0)) as Color
	for sm: ShaderMaterial in _bound_shader_materials:
		if sm != null and is_instance_valid(sm):
			sm.set_shader_parameter("eye_blink_closed", blink)
			sm.set_shader_parameter("eye_shutter_steps", shutter_steps)
			sm.set_shader_parameter("eye_shutter_step", shutter_step)
			sm.set_shader_parameter("eye_pupil_dilation", dilation)
			sm.set_shader_parameter("eye_tint_color", tint)
			sm.set_shader_parameter("eye_night_glow", glow)
			sm.set_shader_parameter("eye_catchlight_gain", catchlight)
			sm.set_shader_parameter("eye_pupil_shape", p_shape_id)
			sm.set_shader_parameter("eye_nocturnal_rim_color", rim_col)
			sm.set_shader_parameter("eye_nocturnal_rim_gain", rim_gain)
			if has_eyelid_col:
				sm.set_shader_parameter("eye_eyelid_color", eyelid_col)


func _find_skeleton(node: Node) -> Skeleton3D:
	if node is Skeleton3D:
		return node as Skeleton3D
	for child: Node in node.get_children():
		var found: Skeleton3D = _find_skeleton(child)
		if found != null:
			return found
	return null


func _clear_skeleton_groups() -> void:
	_pelvis_bone = ""
	_torso_bones = PackedStringArray()
	_spine_bones = PackedStringArray()
	_segment_bones = PackedStringArray()
	_neck_bones = PackedStringArray()
	_head_bone = ""
	_jaw_bones = PackedStringArray()
	_ear_bones.clear()
	_arm_chains.clear()
	_leg_chains.clear()
	_wing_chains.clear()
	_tail_bones = PackedStringArray()
	_core_bones = PackedStringArray()
	_shell_bones = PackedStringArray()
	_vocal_sac_bones = PackedStringArray()
	_tongue_bones = PackedStringArray()
	_vocal_sac_nodes.clear()
	_tongue_nodes.clear()
	_vocal_sac_base_pos.clear()
	_vocal_sac_base_scale.clear()
	_tongue_base_scale.clear()
	_leg_bend_signs.clear()


func _discover_skeleton(skel: Skeleton3D) -> void:
	var spines: Array = []
	var segments: Array = []
	var necks: Array = []
	var tails: Array = []
	var count: int = skel.get_bone_count()

	for idx: int in range(count):
		var bname: String = skel.get_bone_name(idx)
		_bone_indices[bname] = idx
		var lower: String = bname.to_lower()

		if lower == "pelvis" or (lower == "body" and _pelvis_bone.is_empty()):
			_pelvis_bone = bname
		elif lower == "torso" or lower == "chest":
			_torso_bones.append(bname)
		elif lower == "spine" or lower.begins_with("spine_"):
			spines.append([_extract_trailing_int(lower), bname])
		elif lower.begins_with("segment_"):
			segments.append([_extract_trailing_int(lower), bname])
		elif lower == "neck" or lower.begins_with("neck_"):
			necks.append([_extract_trailing_int(lower), bname])
		elif lower == "head":
			_head_bone = bname
		elif lower == "jaw" or lower == "beak_lower":
			_jaw_bones.append(bname)
		elif _is_vocal_sac_name(lower):
			_vocal_sac_bones.append(bname)
		elif _is_tongue_name(lower):
			_tongue_bones.append(bname)
		elif lower == "ear_l":
			_ear_bones["L"] = bname
		elif lower == "ear_r":
			_ear_bones["R"] = bname
		elif lower.begins_with("tail"):
			tails.append([_extract_trailing_int(lower), bname])
		elif lower == "core" or lower.begins_with("core_") or lower == "nucleus":
			_core_bones.append(bname)
		elif lower == "shell" or lower == "carapace" or lower == "mantle":
			_shell_bones.append(bname)
		elif lower.begins_with("arm_") or lower.begins_with("hand_"):
			_register_arm_bone(bname, lower)
		elif lower.begins_with("leg_") or lower.begins_with("thigh.") or lower.begins_with("shin.") or lower.begins_with("paw_") or lower.begins_with("hoof_") or lower.begins_with("foot_") or lower.begins_with("foot."):
			_register_leg_bone(bname, lower)
		elif lower.begins_with("wing_"):
			_register_wing_bone(bname, lower)

	spines.sort_custom(func(a: Array, b: Array) -> bool: return int(a[0]) < int(b[0]))
	segments.sort_custom(func(a: Array, b: Array) -> bool: return int(a[0]) < int(b[0]))
	necks.sort_custom(func(a: Array, b: Array) -> bool: return int(a[0]) < int(b[0]))
	tails.sort_custom(func(a: Array, b: Array) -> bool: return int(a[0]) < int(b[0]))
	for row: Variant in spines:
		_spine_bones.append(str((row as Array)[1]))
	for row: Variant in segments:
		_segment_bones.append(str((row as Array)[1]))
	for row: Variant in necks:
		_neck_bones.append(str((row as Array)[1]))
	for row: Variant in tails:
		_tail_bones.append(str((row as Array)[1]))


func _register_arm_bone(bname: String, lower: String) -> void:
	var side_key: String = "L" if (lower.contains("_l_") or lower.ends_with("_l")) else ("R" if (lower.contains("_r_") or lower.ends_with("_r")) else "")
	if side_key.is_empty():
		return
	if not _arm_chains.has(side_key):
		_arm_chains[side_key] = {"upper": "", "lower": "", "hand": ""}
	var entry: Dictionary = _arm_chains[side_key] as Dictionary
	if lower.ends_with("_upper"):
		entry["upper"] = bname
	elif lower.ends_with("_lower"):
		entry["lower"] = bname
	elif lower.begins_with("hand_"):
		entry["hand"] = bname


func _register_leg_bone(bname: String, lower: String) -> void:
	var leg_id: String = ""
	var slot: String = ""
	var side_sign: float = 1.0
	var is_hind: bool = false
	var pair_index: int = 0

	if lower.begins_with("thigh."):
		leg_id = "L" if lower.ends_with(".l") else "R"
		slot = "upper"
		side_sign = -1.0 if leg_id == "L" else 1.0
	elif lower.begins_with("shin."):
		leg_id = "L" if lower.ends_with(".l") else "R"
		slot = "lower"
		side_sign = -1.0 if leg_id == "L" else 1.0
	elif lower.begins_with("foot."):
		leg_id = "L" if lower.ends_with(".l") else "R"
		slot = "distal"
		side_sign = -1.0 if leg_id == "L" else 1.0
	elif lower.begins_with("paw_") or lower.begins_with("hoof_") or lower.begins_with("foot_"):
		var suffix: String = lower.substr(lower.find("_") + 1).to_upper()
		leg_id = suffix
		slot = "distal"
		side_sign = -1.0 if (suffix == "L" or suffix == "FL" or suffix == "BL" or suffix.begins_with("L_")) else 1.0
		is_hind = suffix == "BL" or suffix == "BR"
	elif lower.begins_with("leg_"):
		var parts: PackedStringArray = lower.split("_")
		if parts.size() >= 3:
			if parts[1] in ["fl", "fr", "bl", "br"]:
				leg_id = parts[1].to_upper()
				side_sign = -1.0 if (leg_id == "FL" or leg_id == "BL") else 1.0
				is_hind = leg_id == "BL" or leg_id == "BR"
				slot = "upper" if parts[2] == "upper" else ("lower" if parts[2] == "lower" else "distal")
			elif parts[1] in ["l", "r"] and parts.size() >= 4 and parts[2].is_valid_int():
				pair_index = int(parts[2])
				leg_id = "%s_%d" % [parts[1].to_upper(), pair_index]
				side_sign = -1.0 if parts[1] == "l" else 1.0
				is_hind = pair_index >= 3
				slot = "upper" if parts[3] == "upper" else ("lower" if parts[3] == "lower" else "distal")
			elif parts[1] in ["l", "r"]:
				leg_id = parts[1].to_upper()
				side_sign = -1.0 if leg_id == "L" else 1.0
				slot = "upper" if parts[2] == "upper" else ("lower" if parts[2] == "lower" else "distal")

	if leg_id.is_empty() or slot.is_empty():
		return
	if not _leg_chains.has(leg_id):
		_leg_chains[leg_id] = {
			"upper": "",
			"lower": "",
			"distal": "",
			"side": side_sign,
			"is_hind": is_hind,
			"pair_index": pair_index,
			"bend_sign": 1.0,
		}
	var lc: Dictionary = _leg_chains[leg_id] as Dictionary
	lc[slot] = bname


func _register_wing_bone(bname: String, lower: String) -> void:
	var side_key: String = "L" if (lower == "wing_l" or lower.begins_with("wing_l_")) else ("R" if (lower == "wing_r" or lower.begins_with("wing_r_")) else "")
	if side_key.is_empty():
		return
	if not _wing_chains.has(side_key):
		_wing_chains[side_key] = {"shoulder": "", "inner": "", "wrist": "", "tip": "", "legacy": ""}
	var wc: Dictionary = _wing_chains[side_key] as Dictionary
	if lower.ends_with("_shoulder"):
		wc["shoulder"] = bname
	elif lower.ends_with("_inner"):
		wc["inner"] = bname
	elif lower.ends_with("_wrist") or lower.ends_with("_outer"):
		wc["wrist"] = bname
	elif lower.ends_with("_tip"):
		wc["tip"] = bname
	else:
		wc["legacy"] = bname


func _infer_all_leg_bend_signs() -> void:
	if _target_root != null and _target_root.has_meta("bend_sign"):
		var forced: float = 1.0 if float(_target_root.get_meta("bend_sign")) >= 0.0 else -1.0
		for lid: Variant in _leg_chains.keys():
			set_leg_bend_sign(str(lid), forced)
		return

	for lid_var: Variant in _leg_chains.keys():
		var lid: String = str(lid_var)
		var lc: Dictionary = _leg_chains[lid] as Dictionary
		var inferred: float = _infer_leg_bend_sign_from_rest(lid, lc)
		_leg_bend_signs[lid] = inferred
		lc["bend_sign"] = inferred


func _infer_leg_bend_sign_from_rest(leg_id: String, lc: Dictionary) -> float:
	if _skeleton != null and is_instance_valid(_skeleton):
		var up_name: String = str(lc.get("upper", ""))
		var lo_name: String = str(lc.get("lower", ""))
		var di_name: String = str(lc.get("distal", ""))
		if _bone_indices.has(up_name) and _bone_indices.has(lo_name):
			var up_idx: int = int(_bone_indices[up_name])
			var lo_idx: int = int(_bone_indices[lo_name])
			var up_pos: Vector3 = _skeleton.get_bone_global_rest(up_idx).origin
			var lo_pos: Vector3 = _skeleton.get_bone_global_rest(lo_idx).origin
			var a: Vector3 = lo_pos - up_pos
			if _bone_indices.has(di_name):
				var di_idx: int = int(_bone_indices[di_name])
				var di_pos: Vector3 = _skeleton.get_bone_global_rest(di_idx).origin
				var b: Vector3 = di_pos - lo_pos
				var rest_cross: float = a.z * (-b.y) - b.z * (-a.y)
				if absf(rest_cross) > 0.001:
					return 1.0 if rest_cross > 0.0 else -1.0
			elif absf(a.z) > 0.001:
				return 1.0 if a.z > 0.0 else -1.0
	return _infer_leg_bend_sign_fallback(leg_id)


func _infer_leg_bend_sign_fallback(leg_id: String) -> float:
	if not _resolved_archetype_id.is_empty() and _motion_library_archetypes.has(_resolved_archetype_id):
		var arch_cfg: Dictionary = _motion_library_archetypes[_resolved_archetype_id] as Dictionary
		if arch_cfg.has("bendSign"):
			return 1.0 if float(arch_cfg["bendSign"]) >= 0.0 else -1.0
	var arch: String = _archetype
	if arch in ["avian", "avian_winged", "winged_drake", "digitigrade_biped"]:
		return -1.0
	if _has_any_word_or_substr(_family_id, ["sparrow", "chicken", "rooster", "duck", "goose", "crane", "eagle", "hawk", "falcon", "harpy", "wyvern", "drake", "cockatrice", "werewolf", "satyr", "goatman", "gnoll", "kobold"], ["hen", "owl", "roc", "bat"]):
		return -1.0
	if leg_id == "BL" or leg_id == "BR":
		return -1.0
	return 1.0


func _measure_body_dimensions(target_root: Node3D) -> void:
	if target_root.has_meta("body_height_m") and target_root.has_meta("body_length_m"):
		_body_height_m = maxf(0.08, float(target_root.get_meta("body_height_m")))
		_body_length_m = maxf(0.08, float(target_root.get_meta("body_length_m")))
		_has_explicit_dimensions = true
		return

	if _skeleton != null and is_instance_valid(_skeleton) and _skeleton.get_bone_count() >= 3:
		var min_v := Vector3(INF, INF, INF)
		var max_v := Vector3(-INF, -INF, -INF)
		for idx: int in range(_skeleton.get_bone_count()):
			var p: Vector3 = _skeleton.get_bone_global_rest(idx).origin
			min_v.x = minf(min_v.x, p.x)
			min_v.y = minf(min_v.y, p.y)
			min_v.z = minf(min_v.z, p.z)
			max_v.x = maxf(max_v.x, p.x)
			max_v.y = maxf(max_v.y, p.y)
			max_v.z = maxf(max_v.z, p.z)
		var span_y: float = max_v.y - min_v.y
		var span_z: float = max_v.z - min_v.z
		if span_y > 0.04:
			_body_height_m = maxf(0.08, span_y)
			_body_length_m = maxf(0.08, maxf(span_z, span_y * 0.55))
			_has_explicit_dimensions = true
			return

	var defaults: Dictionary = _resolve_family_defaults(_family_id)
	_body_height_m = float(defaults["height_m"])
	_body_length_m = float(defaults["length_m"])


func _recompute_mass_scale() -> void:
	var raw: float = pow(maxf(0.01, _body_height_m * _body_length_m), 0.28)
	_mass_scale = clampf(raw, 0.5, 2.2)
	_breath_hz = clampf(0.46 / pow(_mass_scale, 0.45), 0.28, 0.55)


func _is_floating_or_aquatic() -> bool:
	return _archetype in ["floating_ethereal", "slime_elemental", "aquatic", "serpentine_aquatic"] or _leg_chains.is_empty() and _archetype == "serpentine"


func _resolve_attack_style_from_primitive(prim: String) -> String:
	var stripped: String = prim.substr(7) if prim.begins_with("attack_") else prim
	if ATTACK_STYLES.has(stripped):
		return stripped
	match prim:
		"tongue_lash", "tongue_snap", "tongue_snap_lunge", "snatch":
			return "tongue_snap"
		"bear_maul", "bear_standing_maul", "maul", "swipe":
			return "bear_maul"
		"attack_bite":
			return "canid_lunge_bite"
		"attack_pounce":
			return "feline_pounce_rake"
		"attack_claw_l", "attack_claw_r":
			return "bear_maul"
		"attack_tail_sweep":
			return "tail_whip"
		"attack_wing_gust":
			return "raptor_talon_dive"
		"attack_stomp":
			return "hoof_kick" if _archetype == "quadruped" else "club_overhead"
		_:
			return _attack_style


func _attack_style_kinematics(style: String) -> Dictionary:
	match style:
		"antler_gore":
			return {"windup": 0.42, "strike": 0.22, "recovery": 0.44, "lunge_frac": 0.34, "drop_frac": 0.08}
		"horn_butt":
			return {"windup": 0.46, "strike": 0.20, "recovery": 0.48, "lunge_frac": 0.30, "drop_frac": 0.09}
		"hoof_kick":
			return {"windup": 0.34, "strike": 0.16, "recovery": 0.40, "lunge_frac": 0.16, "drop_frac": 0.06}
		"bear_maul":
			return {"windup": 0.52, "strike": 0.24, "recovery": 0.56, "lunge_frac": 0.28, "drop_frac": 0.05}
		"canid_lunge_bite":
			return {"windup": 0.30, "strike": 0.16, "recovery": 0.36, "lunge_frac": 0.42, "drop_frac": 0.10}
		"feline_pounce_rake":
			return {"windup": 0.32, "strike": 0.18, "recovery": 0.34, "lunge_frac": 0.48, "drop_frac": 0.12}
		"tusk_gore":
			return {"windup": 0.36, "strike": 0.18, "recovery": 0.40, "lunge_frac": 0.36, "drop_frac": 0.10}
		"beak_peck_spur":
			return {"windup": 0.24, "strike": 0.12, "recovery": 0.28, "lunge_frac": 0.26, "drop_frac": 0.06}
		"raptor_talon_dive":
			return {"windup": 0.34, "strike": 0.18, "recovery": 0.38, "lunge_frac": 0.46, "drop_frac": 0.05}
		"spider_fang_stab":
			return {"windup": 0.26, "strike": 0.14, "recovery": 0.30, "lunge_frac": 0.28, "drop_frac": 0.08}
		"tongue_snap":
			return {"windup": 0.22, "strike": 0.11, "recovery": 0.26, "lunge_frac": 0.22, "drop_frac": 0.08}
		"slime_body_slam":
			return {"windup": 0.44, "strike": 0.22, "recovery": 0.46, "lunge_frac": 0.30, "drop_frac": 0.10}
		"tail_whip":
			return {"windup": 0.38, "strike": 0.20, "recovery": 0.42, "lunge_frac": 0.18, "drop_frac": 0.06}
		"club_overhead":
			return {"windup": 0.56, "strike": 0.24, "recovery": 0.58, "lunge_frac": 0.24, "drop_frac": 0.08}
		"nimble_stab":
			return {"windup": 0.26, "strike": 0.13, "recovery": 0.28, "lunge_frac": 0.32, "drop_frac": 0.07}
		"shield_bash":
			return {"windup": 0.36, "strike": 0.18, "recovery": 0.38, "lunge_frac": 0.26, "drop_frac": 0.06}
		_:
			return {"windup": 0.36, "strike": 0.18, "recovery": 0.40, "lunge_frac": 0.28, "drop_frac": 0.08}


func _resolve_family_defaults(fam: String) -> Dictionary:
	if fam.contains("frog") or fam.contains("toad"):
		return {"archetype": "quadruped", "attack_style": "tongue_snap", "height_m": 0.12, "length_m": 0.16}
	if fam.contains("ogre") or fam.contains("troll") or fam.contains("cyclops") or fam.contains("treant") or fam.contains("golem") or fam.contains("giant"):
		return {"archetype": "biped", "attack_style": "club_overhead", "height_m": 3.20, "length_m": 1.75}
	if fam.contains("goblin") or fam.contains("kobold"):
		return {"archetype": "biped", "attack_style": "nimble_stab", "height_m": 1.05, "length_m": 0.55}
	if fam.contains("sparrow") or fam.contains("songbird"):
		return {"archetype": "avian_winged", "attack_style": "beak_peck_spur", "height_m": 0.21, "length_m": 0.28}
	if fam.contains("chicken") or fam.contains("duck") or fam.contains("crane") or fam.contains("goose") or fam.contains("bird") or fam.contains("avian"):
		return {"archetype": "avian_winged", "attack_style": "beak_peck_spur", "height_m": 0.48, "length_m": 0.65}
	if fam.contains("eagle") or fam.contains("hawk") or fam.contains("harpy") or fam.contains("wyvern") or fam.contains("griffin") or fam.contains("gryphon") or fam.contains("dragon") or fam.contains("drake"):
		return {"archetype": "avian_winged", "attack_style": "raptor_talon_dive", "height_m": 1.35, "length_m": 1.85}
	if fam.contains("cattle") or fam.contains("sheep") or fam.contains("goat") or _has_any_word_or_substr(fam, ["buffalo", "bison", "rhino"], ["cow", "ox", "ram", "bull"]):
		return {"archetype": "quadruped", "attack_style": "horn_butt", "height_m": 1.38, "length_m": 2.20}
	if fam.contains("deer") or fam.contains("stag") or fam.contains("moose"):
		return {"archetype": "quadruped", "attack_style": "antler_gore", "height_m": 1.62, "length_m": 1.55}
	if fam.contains("horse") or fam.contains("donkey") or fam.contains("pony"):
		return {"archetype": "quadruped", "attack_style": "hoof_kick", "height_m": 1.72, "length_m": 2.30}
	if fam.contains("bear"):
		return {"archetype": "quadruped", "attack_style": "bear_maul", "height_m": 1.55, "length_m": 2.35}
	if fam.contains("boar") or _has_any_word_or_substr(fam, ["piglet"], ["pig"]):
		return {"archetype": "quadruped", "attack_style": "tusk_gore", "height_m": 0.88, "length_m": 1.50}
	if fam.contains("wolf") or fam.contains("hound") or _has_any_word_or_substr(fam, ["warg"], ["fox", "dog"]):
		return {"archetype": "quadruped", "attack_style": "canid_lunge_bite", "height_m": 0.92, "length_m": 1.65}
	if fam.contains("leopard") or fam.contains("tiger") or fam.contains("lion") or _has_any_word_or_substr(fam, [], ["cat"]):
		return {"archetype": "quadruped", "attack_style": "feline_pounce_rake", "height_m": 0.42, "length_m": 0.78}
	if fam.contains("spider") or fam.contains("crab") or fam.contains("scorpion") or fam.contains("beetle"):
		return {"archetype": "crustacean_arachnid", "attack_style": "spider_fang_stab", "height_m": 0.62, "length_m": 1.15}
	if fam.contains("slime") or fam.contains("ooze") or fam.contains("elemental") or fam.contains("ghost"):
		return {"archetype": "floating_ethereal", "attack_style": "slime_body_slam", "height_m": 0.78, "length_m": 0.85}
	if fam.contains("fish") or fam.contains("shark") or fam.contains("whale") or fam.contains("snake") or fam.contains("serpent") or fam.contains("wyrm"):
		return {"archetype": "aquatic", "attack_style": "tail_whip", "height_m": 0.60, "length_m": 1.60}
	if fam.contains("human") or fam.contains("elf") or fam.contains("dwarf") or fam.contains("bandit") or fam.contains("skeleton"):
		return {"archetype": "biped", "attack_style": "shield_bash", "height_m": 1.75, "length_m": 0.65}
	return {"archetype": "quadruped", "attack_style": "canid_lunge_bite", "height_m": 1.0, "length_m": 1.2}


func _has_any_word_or_substr(haystack: String, substrs: Array, words: Array) -> bool:
	if haystack.is_empty():
		return false
	for sub: Variant in substrs:
		if haystack.contains(str(sub)):
			return true
	var parts: PackedStringArray = haystack.split("_")
	for w: Variant in words:
		if parts.has(str(w)):
			return true
	return false


func _extract_trailing_int(text: String) -> int:
	var parts: PackedStringArray = text.split("_")
	if parts.size() > 1 and parts[parts.size() - 1].is_valid_int():
		return int(parts[parts.size() - 1])
	return 0


func _smooth01(t: float) -> float:
	var u: float = clampf(t, 0.0, 1.0)
	return u * u * (3.0 - 2.0 * u)


func _cache_part_nodes(node: Node) -> void:
	for child: Node in node.get_children():
		if child is Node3D:
			var n3: Node3D = child as Node3D
			var lname: String = n3.name.to_lower()
			if _is_vocal_sac_name(lname):
				_vocal_sac_nodes.append(n3)
				_vocal_sac_base_pos[n3.get_instance_id()] = n3.position
				_vocal_sac_base_scale[n3.get_instance_id()] = n3.scale
			elif _is_tongue_name(lname):
				_tongue_nodes.append(n3)
				_tongue_base_scale[n3.get_instance_id()] = n3.scale
			elif lname == "torso" or lname == "chest":
				_part_nodes["torso"] = n3
			elif lname == "head" or lname.ends_with("_head"):
				_part_nodes["head"] = n3
			elif lname == "jaw":
				_part_nodes["jaw"] = n3
			elif lname == "tail" or lname.begins_with("tail"):
				_part_nodes["tail"] = n3
			elif lname == "arm_l" or lname == "arm_l_upper":
				_part_nodes["arm_l"] = n3
			elif lname == "arm_r" or lname == "arm_r_upper":
				_part_nodes["arm_r"] = n3
			elif lname == "limbfl" or lname == "limb_fl" or (lname in ["leg_fl", "leg_fl_upper"] and not _part_nodes.has("limb_fl")):
				_part_nodes["limb_fl"] = n3
			elif lname == "limbfr" or lname == "limb_fr" or (lname in ["leg_fr", "leg_fr_upper"] and not _part_nodes.has("limb_fr")):
				_part_nodes["limb_fr"] = n3
			elif lname == "limbbl" or lname == "limb_bl" or (lname in ["leg_bl", "leg_bl_upper"] and not _part_nodes.has("limb_bl")):
				_part_nodes["limb_bl"] = n3
			elif lname == "limbbr" or lname == "limb_br" or (lname in ["leg_br", "leg_br_upper"] and not _part_nodes.has("limb_br")):
				_part_nodes["limb_br"] = n3
			elif lname == "wingl" or lname == "wing_l":
				_part_nodes["wing_l"] = n3
			elif lname == "wingr" or lname == "wing_r":
				_part_nodes["wing_r"] = n3
		_cache_part_nodes(child)


func _c2_smootherstep(v: float) -> float:
	var x: float = clampf(v, 0.0, 1.0)
	return x * x * x * (x * (x * 6.0 - 15.0) + 10.0)


func _is_vocal_sac_name(lower: String) -> bool:
	return (
		lower in ["throat_sac", "vocal_sac", "venom_sac", "cheek_sac", "cheek_sac_l", "cheek_sac_r"]
		or lower.contains("throat_sac")
		or lower.contains("vocal_sac")
		or lower.contains("venom_sac")
		or lower.begins_with("cheek_sac")
	)


func _is_tongue_name(lower: String) -> bool:
	return lower == "tongue" or lower.begins_with("tongue_")


func _is_amphibian_context() -> bool:
	return (
		_resolved_clade_id == "amphibian_frog"
		or _family_id.contains("frog")
		or _family_id.contains("toad")
		or _attack_style == "tongue_snap"
	)


func _is_slime_context() -> bool:
	return (
		_resolved_clade_id == "amorphous_slime_elemental"
		or _archetype in ["gel", "slime", "slime_elemental"]
		or _family_id.contains("slime")
		or _family_id.contains("ooze")
		or _family_id.contains("jelly")
	)


func _is_bear_context() -> bool:
	return (
		_resolved_clade_id == "bear_ursid"
		or _family_id.contains("bear")
		or _family_id.contains("owlbear")
		or _family_id.contains("strigibear")
		or _attack_style == "bear_maul"
	)


func _is_flee_primitive(prim: String) -> bool:
	return prim in [
		"flee", "flee_panic", "cower_scurry_flee",
		"stotting_flee", "stotting_flee_leap", "rout", "retreat",
	]


func _is_amphibian_croak_primitive(prim: String) -> bool:
	if prim in ["throat_sac_croak", "croak", "throat_puff"]:
		return true
	return _is_amphibian_context() and prim in ["bellow", "intimidate"]


func _is_amphibian_tongue_primitive(prim: String) -> bool:
	if prim in ["tongue_lash", "tongue_snap", "tongue_snap_lunge", "snatch"]:
		return true
	return _is_amphibian_context() and prim == "attack"


func _is_bear_attack_primitive(prim: String) -> bool:
	if prim in ["bear_maul", "bear_standing_maul"]:
		return true
	return _is_bear_context() and prim in ["attack", "maul", "swipe", "attack_claw_l", "attack_claw_r"]


func _resolve_signature_clade() -> String:
	var fam: String = _family_id
	if _is_amphibian_context():
		return "amphibian"
	if _is_bear_context():
		return "bear"
	if _is_slime_context():
		return "slime"
	if fam.contains("scorpion"):
		return "scorpion"
	if fam.contains("crab") or fam.contains("lobster") or _resolved_clade_id == "crustacean_crab":
		return "crab"
	if fam.contains("beetle") or fam.contains("scarab") or fam.contains("mantis"):
		return "beetle"
	if fam.contains("spider") or _resolved_clade_id == "arachnid_insect":
		return "spider"
	if fam.contains("dragon") or fam.contains("drake") or fam.contains("wyvern") or _resolved_clade_id == "dragon":
		return "drake_dragon"
	if fam.contains("serpent") or fam.contains("snake") or fam.contains("wyrm") or fam.contains("viper") or _resolved_clade_id == "draconic_wyrm_serpent":
		return "serpent"
	if fam.contains("treant") or fam.contains("golem") or fam.contains("giant") or fam.contains("ogre") or fam.contains("troll"):
		return "treant_golem"
	if fam.contains("horse") or fam.contains("pony") or fam.contains("donkey"):
		return "equine"
	if fam.contains("boar") or fam.contains("pig"):
		return "boar"
	if fam.contains("deer") or fam.contains("stag") or fam.contains("moose"):
		return "deer"
	if fam.contains("ram") or fam.contains("bison") or fam.contains("rhino") or fam.contains("cattle") or fam.contains("bull") or fam.contains("sheep") or fam.contains("goat"):
		return "horned_ungulate"
	if fam.contains("leopard") or fam.contains("tiger") or fam.contains("lion") or fam.contains("cat") or _resolved_clade_id == "cat_felid":
		return "feline"
	if fam.contains("wolf") or fam.contains("hound") or fam.contains("fox") or fam.contains("dog") or _resolved_clade_id == "wolf_canid":
		return "canine"
	if _archetype == "avian_winged" or fam.contains("bird") or fam.contains("gryphon") or fam.contains("griffin") or fam.contains("bat"):
		return "avian"
	return "humanoid"


func _resolve_smooth_flee_clade() -> String:
	var fam: String = _family_id
	if _is_slime_context():
		return "slime"
	if _is_amphibian_context() or fam.contains("rabbit") or fam.contains("hare") or fam.contains("hopper"):
		return "hopper"
	if fam.contains("treant") or fam.contains("golem") or fam.contains("giant") or fam.contains("ogre") or fam.contains("troll") or _resolved_clade_id in ["botanical_treant_mandrake", "construct_golem", "ogre_troll"]:
		return "treant_golem"
	if fam.contains("centipede") or fam.contains("beetle") or fam.contains("crab") or fam.contains("ant") or fam.contains("insect") or _resolved_clade_id == "crustacean_crab":
		return "multi_limb"
	if fam.contains("spider") or fam.contains("scorpion") or _archetype == "crustacean_arachnid" or _resolved_clade_id == "arachnid_insect":
		return "arachnid"
	if fam.contains("snake") or fam.contains("serpent") or fam.contains("wyrm") or fam.contains("viper") or _archetype == "serpentine" or _resolved_clade_id == "draconic_wyrm_serpent":
		return "serpent"
	if fam.contains("fish") or fam.contains("shark") or fam.contains("whale") or fam.contains("aquatic") or fam.contains("octopus") or _archetype in ["aquatic", "serpentine_aquatic"] or _resolved_clade_id == "aquatic_swimmer":
		return "aquatic"
	if _archetype == "avian_winged" or fam.contains("bird") or fam.contains("avian") or fam.contains("gryphon") or fam.contains("griffin") or fam.contains("bat") or fam.contains("dragon") or fam.contains("drake") or fam.contains("wyvern") or fam.contains("harpy") or fam.contains("duck") or fam.contains("goose") or fam.contains("sparrow"):
		return "avian"
	if _archetype == "biped" or _is_humanoid_topology() or fam.contains("goblin") or fam.contains("kobold") or fam.contains("skeleton") or fam.contains("bandit") or fam.contains("human"):
		return "biped"
	return "quadruped"


func _resolve_smooth_flee_freq_hz() -> float:
	match _resolve_smooth_flee_clade():
		"quadruped":
			return 2.15
		"biped":
			return 2.20
		"avian":
			return 2.25
		"hopper":
			return 1.95
		"arachnid":
			return 2.30
		"serpent":
			return 1.85
		"aquatic":
			return 2.00
		"slime":
			return 1.85
		"multi_limb":
			return 2.10
		"treant_golem":
			return 1.35
		_:
			return 2.10


func _evaluate_amphibian_croak_pose(prim: String, chan: String, inten: float, ph: float) -> Dictionary:
	var croak_dur: float = 1.20
	var u_c: float = fposmod(_action_elapsed, croak_dur) / croak_dur if _action_elapsed > 0.0001 else fposmod(ph, TAU) / TAU
	var s_c: float = maxf(0.0, sin(PI * u_c))
	var pulse: float = s_c * s_c
	var gain_c: float = clampf(inten, 0.5, 1.15)
	var sac: float = clampf(0.60 * pulse * gain_c, 0.0, 0.65)
	return {
		"primitive": prim,
		"channel": chan,
		"intensity": inten,
		"phase": ph,
		"root_offset": Vector3.ZERO,
		"root_euler": Vector3.ZERO,
		"torso_euler": Vector3(-0.14 * pulse * gain_c, 0.0, 0.0),
		"spine_wave": 0.0,
		"head_pitch": -0.18 * pulse * gain_c,
		"head_yaw": 0.0,
		"head_roll": 0.0,
		"jaw_open": 0.0,
		"jaw_lateral": 0.0,
		"tail_wag": 0.0,
		"tail_pitch": 0.0,
		"limb_stride": 0.0,
		"leg_knee_flex": 0.0,
		"leg_splay": 0.08 * pulse * gain_c,
		"arm_swing": 0.0,
		"arm_raise_l": 0.0,
		"arm_raise_r": 0.0,
		"elbow_flex_l": -0.14,
		"elbow_flex_r": -0.14,
		"wing_flap": 0.0,
		"wing_asym_l": 0.0,
		"wing_asym_r": 0.0,
		"wing_unfold": 0.0,
		"wing_ruffle": 0.0,
		"ear_twitch": 0.0,
		"shell_pulse": 0.0,
		"core_bob": 0.0,
		"throat_sac_scale": sac,
		"tongue_extend": 0.0,
		"grounded_legs_locked": true,
		"gel_scale": Vector3.ONE,
	}


func _evaluate_smooth_flee_pose(prim: String, chan: String, inten: float, ph: float) -> Dictionary:
	var h: float = _body_height_m
	var l: float = _body_length_m
	var clade: String = _resolve_smooth_flee_clade()
	var gain_f: float = clampf(inten, 0.35, 1.05)
	var s: float = sin(ph)
	var c: float = cos(ph)
	var smooth_bob: float = 0.5 - 0.5 * cos(ph * 2.0)
	var smooth_hop: float = 0.5 - 0.5 * c
	var glance_yaw: float = 0.24 * sin(_eye_clock * TAU * 0.35) * gain_f

	var root_offset: Vector3 = Vector3.ZERO
	var root_euler: Vector3 = Vector3.ZERO
	var torso_euler: Vector3 = Vector3.ZERO
	var spine_wave: float = 0.0
	var head_pitch: float = 0.0
	var head_yaw: float = glance_yaw
	var head_roll: float = 0.0
	var tail_wag: float = 0.0
	var tail_pitch: float = -0.28 * gain_f
	var limb_stride: float = 0.0
	var leg_knee_flex: float = 0.0
	var leg_splay: float = 0.0
	var arm_swing: float = 0.0
	var arm_raise_l: float = 0.0
	var arm_raise_r: float = 0.0
	var elbow_flex_l: float = -0.35
	var elbow_flex_r: float = -0.35
	var wing_flap: float = 0.0
	var wing_unfold: float = 0.0
	var gel_scale: Vector3 = Vector3.ONE

	match clade:
		"quadruped":
			root_offset = Vector3(0.0, 0.09 * h * smooth_hop * gain_f, 0.06 * l * s * gain_f)
			root_euler = Vector3((0.18 + 0.10 * c) * gain_f, 0.05 * s * gain_f, 0.04 * s * gain_f)
			torso_euler = Vector3((0.14 - 0.08 * s) * gain_f, -0.06 * s * gain_f, 0.04 * c * gain_f)
			head_pitch = (-0.08 + 0.04 * c) * gain_f
			limb_stride = 0.72 * s * gain_f
			leg_knee_flex = (0.56 + 0.24 * smooth_hop) * gain_f
			tail_pitch = -0.34 * gain_f
			tail_wag = 0.18 * c * gain_f
		"biped":
			root_offset = Vector3(0.015 * h * s * gain_f, 0.055 * h * smooth_bob * gain_f, 0.05 * l * gain_f)
			root_euler = Vector3(0.16 * gain_f, 0.06 * s * gain_f, 0.04 * c * gain_f)
			torso_euler = Vector3(0.20 * gain_f, -0.08 * s * gain_f, 0.04 * s * gain_f)
			head_pitch = -0.06 * gain_f
			limb_stride = 0.74 * s * gain_f
			leg_knee_flex = (0.62 + 0.24 * smooth_hop) * gain_f
			arm_raise_l = (-0.32 - 0.52 * s) * gain_f
			arm_raise_r = (-0.32 + 0.52 * s) * gain_f
			elbow_flex_l = -1.02 * gain_f
			elbow_flex_r = -1.02 * gain_f
		"avian":
			root_offset = Vector3(0.0, (0.10 + 0.08 * smooth_hop) * h * gain_f, 0.06 * l * gain_f)
			root_euler = Vector3((0.14 - 0.06 * c) * gain_f, 0.04 * s * gain_f, 0.05 * s * gain_f)
			torso_euler = Vector3(0.16 * gain_f, -0.05 * s * gain_f, 0.04 * c * gain_f)
			head_pitch = -0.10 * gain_f
			head_yaw = glance_yaw * 0.85
			wing_unfold = 0.92 * gain_f
			wing_flap = 0.80 * s * gain_f
			limb_stride = 0.60 * s * gain_f
			leg_knee_flex = (0.58 + 0.20 * smooth_hop) * gain_f
			tail_pitch = -0.18 * s * gain_f
		"hopper":
			root_offset = Vector3(0.0, 0.16 * h * smooth_hop * gain_f, 0.07 * l * s * gain_f)
			root_euler = Vector3((0.12 - 0.16 * smooth_hop) * gain_f, 0.0, 0.03 * s * gain_f)
			torso_euler = Vector3((0.10 - 0.12 * smooth_hop) * gain_f, 0.0, 0.03 * c * gain_f)
			head_pitch = -0.08 * gain_f
			head_yaw = glance_yaw * 0.75
			limb_stride = 0.64 * s * gain_f
			leg_knee_flex = (0.74 - 0.38 * smooth_hop) * gain_f
			leg_splay = 0.16 * gain_f
		"arachnid":
			root_offset = Vector3(0.015 * l * s * gain_f, 0.025 * h * smooth_bob * gain_f, 0.04 * l * gain_f)
			root_euler = Vector3(0.08 * gain_f, 0.05 * s * gain_f, 0.04 * c * gain_f)
			torso_euler = Vector3(0.06 * gain_f, -0.05 * s * gain_f, 0.03 * s * gain_f)
			head_pitch = 0.04 * gain_f
			head_yaw = glance_yaw * 0.6
			limb_stride = 0.66 * s * gain_f
			leg_knee_flex = (0.52 + 0.18 * smooth_hop) * gain_f
			leg_splay = 0.36 * gain_f
		"serpent":
			root_offset = Vector3(0.03 * l * s * gain_f, 0.0, 0.05 * l * gain_f)
			root_euler = Vector3(0.04 * gain_f, 0.06 * s * gain_f, 0.04 * c * gain_f)
			torso_euler = Vector3(0.04 * gain_f, -0.08 * s * gain_f, 0.04 * c * gain_f)
			spine_wave = 0.52 * s * gain_f
			head_pitch = 0.02 * gain_f
			head_yaw = (-0.06 * s + glance_yaw * 0.5)
			tail_wag = 0.62 * c * gain_f
			tail_pitch = 0.0
		"aquatic":
			root_offset = Vector3(0.02 * l * s * gain_f, 0.02 * h * c * gain_f, 0.07 * l * gain_f)
			root_euler = Vector3(0.05 * gain_f, 0.07 * s * gain_f, 0.05 * c * gain_f)
			torso_euler = Vector3(0.03 * gain_f, -0.08 * s * gain_f, 0.04 * s * gain_f)
			spine_wave = 0.56 * s * gain_f
			head_yaw = glance_yaw * 0.6
			tail_wag = 0.76 * c * gain_f
			tail_pitch = 0.0
		"slime":
			gel_scale = Vector3(
				clampf(1.0 - 0.10 * s * gain_f, 0.78, 1.24),
				clampf(1.0 + 0.16 * s * gain_f, 0.78, 1.24),
				clampf(1.0 - 0.06 * s * gain_f, 0.78, 1.24)
			)
			root_offset = Vector3(0.0, 0.14 * h * smooth_hop * gain_f, 0.06 * l * s * gain_f)
			root_euler = Vector3(0.12 * c * gain_f, 0.0, 0.04 * s * gain_f)
			torso_euler = Vector3(0.08 * c * gain_f, 0.0, 0.04 * s * gain_f)
			head_yaw = glance_yaw * 0.5
		"multi_limb":
			root_offset = Vector3(0.02 * l * s * gain_f, 0.02 * h * smooth_bob * gain_f, 0.05 * l * gain_f)
			root_euler = Vector3(0.06 * gain_f, 0.05 * s * gain_f, 0.04 * c * gain_f)
			torso_euler = Vector3(0.06 * gain_f, -0.06 * s * gain_f, 0.04 * c * gain_f)
			spine_wave = 0.28 * s * gain_f
			head_pitch = 0.04 * gain_f
			head_yaw = glance_yaw * 0.6
			limb_stride = 0.62 * s * gain_f
			leg_knee_flex = (0.46 + 0.16 * smooth_hop) * gain_f
			leg_splay = 0.40 * gain_f
		"treant_golem":
			root_offset = Vector3(0.025 * h * s * gain_f, 0.045 * h * smooth_bob * gain_f, 0.04 * l * gain_f)
			root_euler = Vector3(0.12 * gain_f, 0.06 * s * gain_f, 0.05 * c * gain_f)
			torso_euler = Vector3(0.14 * gain_f, -0.07 * s * gain_f, 0.06 * s * gain_f)
			head_pitch = 0.04 * gain_f
			head_yaw = glance_yaw * 0.7
			limb_stride = 0.52 * s * gain_f
			leg_knee_flex = (0.48 + 0.18 * smooth_hop) * gain_f
			arm_raise_l = (-0.24 - 0.42 * s) * gain_f
			arm_raise_r = (-0.24 + 0.42 * s) * gain_f
			elbow_flex_l = -0.64 * gain_f
			elbow_flex_r = -0.64 * gain_f

	return {
		"primitive": prim,
		"channel": chan,
		"intensity": inten,
		"phase": ph,
		"flee_clade": clade,
		"root_offset": root_offset,
		"root_euler": root_euler,
		"torso_euler": torso_euler,
		"spine_wave": spine_wave,
		"head_pitch": head_pitch,
		"head_yaw": head_yaw,
		"head_roll": head_roll,
		"jaw_open": 0.0,
		"jaw_lateral": 0.0,
		"tail_wag": tail_wag,
		"tail_pitch": tail_pitch,
		"limb_stride": limb_stride,
		"leg_knee_flex": leg_knee_flex,
		"leg_splay": leg_splay,
		"arm_swing": arm_swing,
		"arm_raise_l": arm_raise_l,
		"arm_raise_r": arm_raise_r,
		"elbow_flex_l": minf(elbow_flex_l, 0.0),
		"elbow_flex_r": minf(elbow_flex_r, 0.0),
		"wing_flap": wing_flap,
		"wing_asym_l": 0.0,
		"wing_asym_r": 0.0,
		"wing_unfold": wing_unfold,
		"wing_ruffle": 0.0,
		"ear_twitch": -0.32 * gain_f,
		"shell_pulse": 0.0,
		"core_bob": 0.0,
		"throat_sac_scale": 0.0,
		"tongue_extend": 0.0,
		"grounded_legs_locked": false,
		"gel_scale": gel_scale,
	}


func _is_species_skill_primitive(prim: String) -> bool:
	return SPECIES_SKILL_CLIP_METADATA.has(prim)


func _skill_smootherstep(v: float) -> float:
	var x: float = clampf(v, 0.0, 1.0)
	return x * x * x * (x * (x * 6.0 - 15.0) + 10.0)


func _skill_bell(u: float, start_u: float, end_u: float) -> float:
	if u <= start_u or u >= end_u:
		return 0.0
	var x: float = clampf((u - start_u) / maxf(0.0001, end_u - start_u), 0.0, 1.0)
	return sin(PI * x)


func _resolve_skill_emitter_bone(prim: String) -> String:
	var meta: Dictionary = SPECIES_SKILL_CLIP_METADATA.get(prim, {}) as Dictionary
	var primary: String = str(meta.get("emitter_bone", ""))
	var fallback: String = str(meta.get("fallback_emitter_bone", ""))
	if prim == "spore_burst" or prim == "poison_spray":
		for sac_b: String in _vocal_sac_bones:
			if not sac_b.is_empty():
				return sac_b
		if not _vocal_sac_nodes.is_empty():
			return "throat_sac"
		return primary if prim == "spore_burst" else (fallback if not fallback.is_empty() else primary)
	if not primary.is_empty() and (_bone_indices.has(primary) or _part_nodes.has(primary)):
		return primary
	if not fallback.is_empty() and (_bone_indices.has(fallback) or _part_nodes.has(fallback)):
		return fallback
	return primary


func _sample_skill_vfx_event(prim: String, u: float) -> Dictionary:
	var meta: Dictionary = SPECIES_SKILL_CLIP_METADATA.get(prim, {}) as Dictionary
	var ev_name: String = str(meta.get("vfx_event", ""))
	if ev_name.is_empty():
		return {"vfx_event": "", "vfx_intensity": 0.0, "vfx_emitter_bone": "", "vfx_phase01": u}
	var w_start: float = float(meta.get("vfx_start", 0.0))
	var w_end: float = float(meta.get("vfx_end", 0.0))
	if u < w_start or u > w_end or w_end <= w_start:
		return {"vfx_event": "", "vfx_intensity": 0.0, "vfx_emitter_bone": _resolve_skill_emitter_bone(prim), "vfx_phase01": u}
	var local: float = clampf((u - w_start) / maxf(0.0001, w_end - w_start), 0.0, 1.0)
	var inten: float = clampf(sin(PI * local), 0.0, 1.0)
	return {
		"vfx_event": ev_name,
		"vfx_intensity": inten,
		"vfx_emitter_bone": _resolve_skill_emitter_bone(prim),
		"vfx_phase01": u,
	}


func _evaluate_species_skill_pose(prim: String, chan: String, inten: float, ph: float) -> Dictionary:
	var h: float = _body_height_m
	var l: float = _body_length_m
	var meta: Dictionary = SPECIES_SKILL_CLIP_METADATA.get(prim, {}) as Dictionary
	var dur: float = maxf(0.25, float(meta.get("duration", 1.5)))
	var u: float = fposmod(_action_elapsed, dur) / dur if _action_elapsed > 0.0001 else fposmod(ph, TAU) / TAU
	var phi: float = u * TAU
	var gain: float = clampf(inten, 0.55, 1.15)
	var is_amph: bool = _is_amphibian_context()
	var is_aquatic: bool = _archetype in ["aquatic", "serpentine_aquatic"] or _resolved_clade_id == "aquatic_swimmer" or _family_id.contains("fish") or _family_id.contains("koi") or _family_id.contains("trout") or _family_id.contains("salmon")

	var root_offset: Vector3 = Vector3.ZERO
	var root_euler: Vector3 = Vector3.ZERO
	var torso_euler: Vector3 = Vector3.ZERO
	var spine_wave: float = 0.0
	var head_pitch: float = 0.0
	var head_yaw: float = 0.0
	var head_roll: float = 0.0
	var jaw_open: float = 0.0
	var tail_wag: float = 0.0
	var tail_pitch: float = 0.0
	var limb_stride: float = 0.0
	var leg_knee_flex: float = 0.0
	var leg_splay: float = 0.0
	var arm_raise_l: float = 0.0
	var arm_raise_r: float = 0.0
	var arm_splay_l: float = 0.0
	var arm_splay_r: float = 0.0
	var elbow_flex_l: float = -0.18
	var elbow_flex_r: float = -0.18
	var hind_hip_rx: float = 0.0
	var hind_knee_rx: float = 0.0
	var wing_flap: float = 0.0
	var wing_unfold: float = 0.0
	var ear_twitch: float = 0.0
	var throat_sac_scale: float = 0.0
	var grounded_legs_locked: bool = false

	match prim:
		"venom_sting":
			var wind: float = _skill_smootherstep(u / 0.38) if u < 0.38 else ((1.0 - _skill_smootherstep((u - 0.38) / 0.14)) if u < 0.52 else 0.0)
			var strike: float = _skill_bell(u, 0.36, 0.62)
			var buzz: float = sin(TAU * 4.0 * u) * (0.4 + 0.6 * (wind + strike))
			root_offset = Vector3(0.0, (0.04 * wind - 0.02 * strike) * h * gain, (-0.06 * wind + 0.16 * strike) * l * gain)
			root_euler = Vector3((-0.14 * wind + 0.18 * strike) * gain, 0.0, 0.0)
			torso_euler = Vector3((-0.16 * wind + 0.20 * strike) * gain, 0.0, 0.0)
			head_pitch = (0.10 * wind - 0.12 * strike) * gain
			jaw_open = 0.18 * strike * gain
			tail_pitch = (-0.64 * wind + 0.82 * strike) * gain
			tail_wag = 0.08 * sin(phi) * (1.0 - strike) * gain
			wing_unfold = clampf(0.78 * (wind + strike), 0.0, 1.0)
			wing_flap = (0.42 * (wind + strike) + 0.26 * buzz) * gain
			arm_raise_l = (-0.28 * wind + 0.22 * strike) * gain
			arm_raise_r = (-0.28 * wind + 0.22 * strike) * gain
			arm_splay_l = -(0.34 * wind + 0.18 * strike) * gain
			arm_splay_r = (0.34 * wind + 0.18 * strike) * gain
			elbow_flex_l = -0.46 * (wind + strike) * gain
			elbow_flex_r = -0.46 * (wind + strike) * gain
			leg_splay = (0.14 * wind + 0.10 * strike) * gain
			leg_knee_flex = 0.24 * (wind + strike) * gain
		"venom_spit":
			var wind: float = _skill_smootherstep(u / 0.34) if u < 0.34 else ((1.0 - _skill_smootherstep((u - 0.34) / 0.10)) if u < 0.44 else 0.0)
			var spit: float = _skill_bell(u, 0.32, 0.62)
			root_offset = Vector3(0.0, (0.04 * wind - 0.02 * spit) * h * gain, (-0.07 * wind + 0.14 * spit) * l * gain)
			root_euler = Vector3((-0.14 * wind + 0.12 * spit) * gain, 0.0, 0.0)
			torso_euler = Vector3((-0.18 * wind + 0.16 * spit) * gain, 0.0, 0.0)
			head_pitch = (-0.38 * wind + 0.28 * spit) * gain
			jaw_open = 0.74 * spit * gain
			tail_wag = (0.24 * wind - 0.18 * spit) * gain
			leg_knee_flex = 0.22 * (wind + spit) * gain
			if is_amph:
				throat_sac_scale = (0.42 * _skill_smootherstep(u / 0.34)) if u < 0.34 else ((0.42 * (1.0 - _skill_smootherstep((u - 0.34) / 0.24))) if u < 0.58 else 0.0)
		"poison_spray":
			var up: float = _skill_smootherstep(u / 0.24) if u < 0.24 else 1.0
			var dn: float = (1.0 - _skill_smootherstep((u - 0.74) / 0.26)) if u > 0.74 else 1.0
			var active_env: float = up * dn
			var spray_win: float = _skill_bell(u, 0.28, 0.74)
			var sweep: float = 0.42 * sin(TAU * 1.5 * clampf((u - 0.24) / 0.52, 0.0, 1.0)) * spray_win
			root_offset = Vector3(0.0, -0.055 * h * active_env * gain, 0.0)
			root_euler = Vector3(0.10 * active_env * gain, sweep * 0.45 * gain, 0.0)
			torso_euler = Vector3(0.08 * active_env * gain, sweep * 0.55 * gain, 0.0)
			head_pitch = -0.14 * active_env * gain
			head_yaw = sweep * gain
			jaw_open = 0.46 * spray_win * gain
			leg_splay = 0.24 * active_env * gain
			leg_knee_flex = 0.30 * active_env * gain
			arm_splay_l = -0.26 * active_env * gain
			arm_splay_r = 0.26 * active_env * gain
			if is_amph:
				throat_sac_scale = clampf(0.58 * active_env * (0.90 + 0.10 * sin(2.0 * phi)), 0.0, 0.65)
		"silk_shoot":
			var aim: float = _skill_smootherstep(u / 0.34) if u < 0.34 else ((1.0 - _skill_smootherstep((u - 0.34) / 0.12)) if u < 0.46 else 0.0)
			var fire: float = _skill_bell(u, 0.34, 0.58)
			root_offset = Vector3(0.0, -0.045 * h * (aim + 0.5 * fire) * gain, (0.04 * aim - 0.09 * fire) * l * gain)
			root_euler = Vector3((0.20 * aim - 0.14 * fire) * gain, 0.0, 0.0)
			torso_euler = Vector3((0.22 * aim - 0.12 * fire) * gain, 0.0, 0.0)
			head_pitch = (-0.16 * aim + 0.12 * fire) * gain
			tail_pitch = (-0.48 * aim + 0.38 * fire) * gain
			tail_wag = 0.14 * sin(2.0 * phi) * aim * gain
			arm_raise_l = (-0.26 * aim + 0.18 * fire) * gain
			arm_raise_r = (-0.26 * aim + 0.18 * fire) * gain
			arm_splay_l = -(0.42 * aim + 0.24 * fire) * gain
			arm_splay_r = (0.42 * aim + 0.24 * fire) * gain
			elbow_flex_l = -0.44 * (aim + fire) * gain
			elbow_flex_r = -0.44 * (aim + fire) * gain
			leg_splay = (0.18 * aim + 0.26 * fire) * gain
			leg_knee_flex = 0.28 * (aim + fire) * gain
		"web_weave":
			var fig_yaw: float = sin(phi)
			var fig_pitch: float = sin(2.0 * phi)
			root_offset = Vector3(0.03 * l * fig_yaw * gain, -0.045 * h * gain, 0.025 * l * cos(phi) * gain)
			root_euler = Vector3((0.14 + 0.08 * fig_pitch) * gain, 0.20 * fig_yaw * gain, 0.07 * cos(phi) * gain)
			torso_euler = Vector3((0.12 + 0.06 * fig_pitch) * gain, 0.18 * fig_yaw * gain, 0.0)
			head_pitch = 0.22 * gain
			head_yaw = -0.18 * fig_yaw * gain
			tail_wag = 0.36 * fig_yaw * gain
			tail_pitch = (-0.18 + 0.24 * fig_pitch) * gain
			limb_stride = 0.28 * fig_pitch * gain
			leg_splay = (0.22 + 0.12 * absf(fig_yaw)) * gain
			leg_knee_flex = (0.26 + 0.16 * (0.5 + 0.5 * fig_pitch)) * gain
			arm_raise_l = (-0.28 + 0.24 * fig_pitch) * gain
			arm_raise_r = (-0.28 - 0.24 * fig_pitch) * gain
			elbow_flex_l = -0.42 * gain
			elbow_flex_r = -0.42 * gain
		"sniff_treasure":
			var sniff_env: float = (_skill_smootherstep(minf(1.0, u / 0.10)) * ((1.0 - _skill_smootherstep((u - 0.38) / 0.08)) if u > 0.38 else 1.0)) if u < 0.46 else 0.0
			var dig_env: float = _skill_bell(u, 0.44, 0.74)
			var bark_env: float = (_skill_smootherstep(minf(1.0, (u - 0.70) / 0.08)) * ((1.0 - _skill_smootherstep((u - 0.92) / 0.08)) if u > 0.92 else 1.0)) if u >= 0.70 else 0.0
			var sniff_sweep: float = 0.32 * sin(TAU * 2.5 * clampf(u / 0.46, 0.0, 1.0)) * sniff_env
			var sniff_bob: float = 0.06 * sin(TAU * 5.0 * clampf(u / 0.46, 0.0, 1.0)) * sniff_env
			var dig_cycle: float = sin(TAU * 3.0 * clampf((u - 0.46) / 0.26, 0.0, 1.0))
			var wag_speed: float = 5.0 if bark_env > 0.1 else 3.0
			var wag: float = sin(TAU * wag_speed * u)
			root_offset = Vector3(0.0, (-0.03 * sniff_env - 0.05 * dig_env + 0.02 * bark_env) * h * gain, 0.0)
			root_euler = Vector3((0.14 * sniff_env + 0.18 * dig_env - 0.12 * bark_env) * gain, 0.0, 0.0)
			torso_euler = Vector3((0.16 * sniff_env + 0.24 * dig_env - 0.14 * bark_env) * gain, 0.0, 0.0)
			head_pitch = ((0.64 + sniff_bob) * sniff_env + 0.42 * dig_env - 0.26 * bark_env) * gain
			head_yaw = sniff_sweep * gain
			jaw_open = 0.48 * _skill_bell(u, 0.74, 0.94) * gain
			ear_twitch = (-0.22 * bark_env + 0.14 * sniff_env) * gain
			arm_raise_l = (-0.56 + 0.34 * dig_cycle) * dig_env * gain
			arm_raise_r = (-0.28 - 0.18 * dig_cycle) * dig_env * gain
			leg_knee_flex = (0.42 * dig_env + 0.14 * sniff_env) * gain
			tail_pitch = (-0.26 * sniff_env - 0.36 * dig_env - 0.44 * bark_env) * gain
			tail_wag = (0.38 * sniff_env + 0.46 * dig_env + 0.54 * bark_env) * wag * gain
		"circle_play":
			var stride_phi: float = TAU * 2.0 * u
			var c2_bounce: float = 0.5 - 0.5 * cos(stride_phi)
			var sw: float = sin(stride_phi)
			var cw: float = cos(stride_phi)
			root_offset = Vector3(0.0, (0.07 * c2_bounce - 0.025) * h * gain, 0.04 * l * sw * gain)
			root_euler = Vector3((0.12 + 0.08 * cw) * gain, (0.12 + 0.04 * sw) * gain, (0.06 + 0.02 * cw) * gain)
			torso_euler = Vector3((0.10 - 0.06 * sw) * gain, (0.24 + 0.04 * sw) * gain, (0.14 + 0.03 * cw) * gain)
			head_pitch = (-0.16 + 0.05 * cw) * gain
			head_yaw = (0.20 + 0.05 * sw) * gain
			jaw_open = (0.20 + 0.04 * c2_bounce) * gain
			ear_twitch = (-0.14 + 0.16 * c2_bounce) * gain
			limb_stride = 0.56 * sw * gain
			leg_knee_flex = (0.26 + 0.30 * (0.5 + 0.5 * sin(stride_phi + 0.55))) * gain
			tail_pitch = (-0.42 + 0.08 * cw) * gain
			tail_wag = 0.44 * sin(stride_phi * 1.5) * gain
		"stalk_chase":
			var stalk_env: float = (_skill_smootherstep(minf(1.0, u / 0.10)) * ((1.0 - _skill_smootherstep((u - 0.34) / 0.08)) if u > 0.34 else 1.0)) if u < 0.42 else 0.0
			var pounce_env: float = _skill_bell(u, 0.40, 0.78)
			var land_env: float = (_skill_smootherstep(minf(1.0, (u - 0.74) / 0.08)) * ((1.0 - _skill_smootherstep((u - 0.94) / 0.06)) if u > 0.94 else 1.0)) if u >= 0.74 else 0.0
			var wiggle: float = sin(TAU * 3.0 * clampf(u / 0.42, 0.0, 1.0)) * stalk_env
			var bat: float = sin(TAU * 2.5 * clampf((u - 0.42) / 0.34, 0.0, 1.0))
			var look_yaw: float = 0.36 * sin(TAU * 1.5 * clampf((u - 0.76) / 0.24, 0.0, 1.0)) * land_env
			root_offset = Vector3(0.0, (-0.085 * stalk_env + 0.16 * pounce_env - 0.02 * land_env) * h * gain, (-0.04 * stalk_env + 0.24 * pounce_env + 0.06 * land_env) * l * gain)
			root_euler = Vector3((0.14 * stalk_env - 0.18 * pounce_env + 0.04 * land_env) * gain, 0.14 * wiggle * gain, 0.08 * wiggle * gain)
			torso_euler = Vector3((0.12 * stalk_env - 0.14 * pounce_env) * gain, (-0.10 * wiggle + 0.12 * bat * pounce_env) * gain, 0.0)
			head_pitch = (-0.18 * stalk_env + 0.12 * pounce_env - 0.08 * land_env) * gain
			head_yaw = look_yaw * gain
			ear_twitch = (0.18 * stalk_env - 0.20 * land_env) * gain
			arm_raise_l = (-0.34 * stalk_env + (-0.78 + 0.26 * bat) * pounce_env - 0.14 * land_env) * gain
			arm_raise_r = (-0.34 * stalk_env + (-0.78 - 0.26 * bat) * pounce_env - 0.14 * land_env) * gain
			hind_hip_rx = (0.44 * stalk_env + 0.56 * pounce_env + 0.12 * land_env) * gain
			hind_knee_rx = (0.62 * stalk_env + 0.32 * pounce_env + 0.24 * land_env) * gain
			leg_knee_flex = (0.52 * stalk_env + 0.28 * pounce_env + 0.22 * land_env) * gain
			tail_pitch = (0.10 * stalk_env - 0.28 * pounce_env - 0.16 * land_env) * gain
			tail_wag = (0.32 * wiggle + 0.30 * bat * pounce_env) * gain
		"groom_stretch":
			var stretch_env: float = _skill_bell(u, 0.02, 0.54)
			var groom_env: float = _skill_bell(u, 0.50, 0.98)
			var lick_nod: float = 0.14 * sin(TAU * 3.0 * clampf((u - 0.52) / 0.44, 0.0, 1.0)) * groom_env
			root_offset = Vector3(0.0, (-0.04 * stretch_env - 0.06 * groom_env) * h * gain, (-0.06 * stretch_env - 0.04 * groom_env) * l * gain)
			root_euler = Vector3((-0.32 * stretch_env + 0.18 * groom_env) * gain, 0.0, 0.0)
			torso_euler = Vector3((0.34 * stretch_env + 0.10 * groom_env) * gain, 0.0, 0.0)
			head_pitch = (-0.22 * stretch_env + (0.42 + lick_nod) * groom_env) * gain
			head_yaw = -0.18 * groom_env * gain
			arm_raise_l = (-0.78 * stretch_env - 0.68 * groom_env) * gain
			arm_raise_r = (-0.78 * stretch_env - 0.16 * groom_env) * gain
			hind_hip_rx = (0.28 * stretch_env - 0.54 * groom_env) * gain
			hind_knee_rx = (0.18 * stretch_env + 0.64 * groom_env) * gain
			leg_knee_flex = (0.18 * stretch_env + 0.56 * groom_env) * gain
			tail_pitch = (-0.46 * stretch_env + 0.12 * groom_env) * gain
			tail_wag = 0.20 * sin(phi) * groom_env * gain
		"flock_dart":
			var dart_phi: float = TAU * 2.0 * u
			var bank_wave: float = sin(phi)
			var burst_wave: float = sin(dart_phi)
			if is_aquatic:
				root_offset = Vector3(0.0, 0.025 * h * cos(phi) * gain, 0.06 * l * burst_wave * gain)
				root_euler = Vector3(0.0, 0.12 * burst_wave * gain, 0.10 * bank_wave * gain)
				torso_euler = Vector3(0.0, -0.14 * burst_wave * gain, 0.07 * bank_wave * gain)
				spine_wave = 0.36 * burst_wave * gain
				tail_wag = 0.52 * sin(dart_phi - 0.52) * gain
				head_yaw = -0.08 * burst_wave * gain
			else:
				var c2_lift: float = 0.5 - 0.5 * cos(dart_phi)
				root_offset = Vector3(0.0, (0.08 + 0.06 * c2_lift) * h * gain, 0.07 * l * burst_wave * gain)
				root_euler = Vector3((0.14 - 0.06 * cos(dart_phi)) * gain, 0.0, 0.12 * bank_wave * gain)
				torso_euler = Vector3(0.08 * gain, 0.0, 0.08 * bank_wave * gain)
				head_pitch = -0.10 * gain
				head_yaw = 0.10 * bank_wave * gain
				wing_unfold = 0.88
				wing_flap = (0.34 + 0.62 * burst_wave) * gain
				leg_knee_flex = 0.85 * gain
				tail_pitch = (-0.12 + 0.08 * cos(dart_phi)) * gain
				tail_wag = 0.14 * bank_wave * gain
		"perch_peck":
			var hop_env: float = _skill_bell(u, 0.00, 0.18)
			var peck1: float = _skill_bell(u, 0.18, 0.38)
			var peck2: float = _skill_bell(u, 0.40, 0.60)
			var peck_total: float = minf(1.0, peck1 + peck2)
			var look_env: float = _skill_bell(u, 0.60, 0.98)
			var look_dir: float = sin(TAU * clampf((u - 0.60) / 0.38, 0.0, 1.0))
			root_offset = Vector3(0.0, (0.05 * hop_env - 0.025 * peck_total) * h * gain, 0.0)
			root_euler = Vector3((-0.06 * hop_env + 0.22 * peck_total - 0.06 * look_env) * gain, 0.0, 0.0)
			torso_euler = Vector3((0.20 * peck_total - 0.08 * look_env) * gain, 0.0, 0.0)
			head_pitch = (0.62 * peck_total - 0.12 * look_env) * gain
			head_yaw = 0.42 * look_dir * look_env * gain
			head_roll = 0.16 * look_dir * look_env * gain
			jaw_open = 0.26 * peck_total * gain
			wing_flap = (0.22 * hop_env + 0.06 * peck_total) * gain
			tail_pitch = (-0.28 * peck_total + 0.14 * hop_env) * gain
			leg_knee_flex = (0.24 * hop_env + 0.18 * peck_total) * gain
		"breath_channel":
			var inhale: float = _skill_smootherstep(u / 0.34) if u < 0.34 else ((1.0 - _skill_smootherstep((u - 0.34) / 0.10)) if u < 0.44 else 0.0)
			var channel: float = (_skill_smootherstep(minf(1.0, (u - 0.32) / 0.08)) * ((1.0 - _skill_smootherstep((u - 0.76) / 0.10)) if u > 0.76 else 1.0)) if (u >= 0.32 and u <= 0.86) else 0.0
			var sweep: float = 0.28 * sin(TAU * 1.5 * clampf((u - 0.34) / 0.48, 0.0, 1.0)) * channel
			var heave: float = 0.06 * sin(TAU * 3.0 * u) * channel
			root_offset = Vector3(0.0, (0.05 * inhale - 0.02 * channel) * h * gain, (-0.06 * inhale + 0.10 * channel) * l * gain)
			root_euler = Vector3((-0.16 * inhale + 0.08 * channel + 0.04 * heave) * gain, 0.0, 0.0)
			torso_euler = Vector3((-0.22 * inhale + 0.10 * channel + heave) * gain, sweep * 0.40 * gain, 0.0)
			head_pitch = (-0.44 * inhale + 0.12 * channel) * gain
			head_yaw = sweep * gain
			jaw_open = 0.72 * channel * gain
			wing_unfold = clampf(0.92 * (inhale + channel), 0.0, 1.0)
			wing_flap = (0.72 * inhale + (0.54 + 0.12 * sin(2.0 * phi)) * channel) * gain
			tail_wag = -sweep * 0.55 * gain
			tail_pitch = -0.12 * channel * gain
			leg_knee_flex = 0.24 * (inhale + channel) * gain
		"pack_howl":
			grounded_legs_locked = true
			var rise: float = _skill_smootherstep(u / 0.22) if u < 0.22 else ((1.0 - _skill_smootherstep((u - 0.80) / 0.20)) if u > 0.80 else 1.0)
			var heave: float = 0.045 * sin(TAU * 3.0 * u) * rise
			root_offset = Vector3(0.0, 0.025 * h * rise * gain, 0.0)
			root_euler = Vector3((-0.12 + 0.5 * heave) * rise * gain, 0.0, 0.08 * sin(phi) * rise * gain)
			torso_euler = Vector3((-0.24 + heave) * rise * gain, 0.14 * cos(phi) * rise * gain, 0.18 * sin(phi) * rise * gain)
			head_pitch = (-0.68 - 0.04 * sin(2.0 * phi)) * rise * gain
			head_yaw = 0.36 * cos(phi) * rise * gain
			jaw_open = 0.56 * _skill_bell(u, 0.16, 0.86) * (0.94 + 0.06 * sin(TAU * 3.0 * u)) * gain
			ear_twitch = 0.24 * rise * gain
			tail_pitch = 0.46 * rise * gain
			tail_wag = 0.44 * sin(phi) * rise * gain
		"spore_burst":
			var crouch: float = _skill_smootherstep(u / 0.36) if u < 0.36 else ((1.0 - _skill_smootherstep((u - 0.36) / 0.08)) if u < 0.44 else 0.0)
			var burst: float = _skill_bell(u, 0.36, 0.70)
			var shudder: float = 0.08 * sin(TAU * 4.5 * clampf((u - 0.36) / 0.34, 0.0, 1.0)) * burst
			root_offset = Vector3(0.0, (-0.07 * crouch + 0.06 * burst) * h * gain, 0.0)
			root_euler = Vector3((0.18 * crouch - 0.18 * burst) * gain, 0.0, shudder * 0.5 * gain)
			torso_euler = Vector3((0.20 * crouch - 0.22 * burst) * gain, shudder * gain, shudder * 0.6 * gain)
			head_pitch = (0.18 * crouch - 0.26 * burst) * gain
			head_yaw = -shudder * gain
			arm_raise_l = (0.24 * crouch - 0.48 * burst) * gain
			arm_raise_r = (0.24 * crouch - 0.48 * burst) * gain
			arm_splay_l = -(-0.18 * crouch + 0.44 * burst) * gain
			arm_splay_r = (-0.18 * crouch + 0.44 * burst) * gain
			elbow_flex_l = (-0.52 * crouch - 0.24 * burst) * gain
			elbow_flex_r = (-0.52 * crouch - 0.24 * burst) * gain
			leg_knee_flex = (0.46 * crouch + 0.16 * burst) * gain
			leg_splay = (0.14 * crouch + 0.10 * burst) * gain
			if is_amph:
				throat_sac_scale = (0.62 * _skill_smootherstep(u / 0.38)) if u < 0.38 else ((0.62 * (1.0 - 0.65 * _skill_smootherstep((u - 0.38) / 0.30))) if u < 0.68 else (0.22 * (1.0 - _skill_smootherstep((u - 0.68) / 0.32))))

	var vfx_info: Dictionary = _sample_skill_vfx_event(prim, u)
	if not _allows_negative_root_offset_y(prim):
		root_offset.y = maxf(0.0, root_offset.y)

	return {
		"primitive": prim,
		"channel": chan,
		"intensity": inten,
		"phase": ph,
		"root_offset": root_offset,
		"root_euler": root_euler,
		"torso_euler": torso_euler,
		"spine_wave": spine_wave,
		"head_pitch": head_pitch,
		"head_yaw": head_yaw,
		"head_roll": head_roll,
		"jaw_open": clampf(jaw_open, 0.0, 0.85),
		"jaw_lateral": 0.0,
		"tail_wag": tail_wag,
		"tail_pitch": tail_pitch,
		"limb_stride": limb_stride,
		"leg_knee_flex": clampf(leg_knee_flex, 0.0, 1.85),
		"leg_splay": leg_splay,
		"arm_swing": 0.0,
		"arm_raise_l": arm_raise_l,
		"arm_raise_r": arm_raise_r,
		"arm_splay_l": arm_splay_l,
		"arm_splay_r": arm_splay_r,
		"elbow_flex_l": minf(elbow_flex_l, 0.0),
		"elbow_flex_r": minf(elbow_flex_r, 0.0),
		"hind_hip_rx": hind_hip_rx,
		"hind_knee_rx": hind_knee_rx,
		"wing_flap": wing_flap,
		"wing_asym_l": 0.0,
		"wing_asym_r": 0.0,
		"wing_unfold": clampf(wing_unfold, 0.0, 1.0),
		"wing_ruffle": 0.0,
		"ear_twitch": ear_twitch,
		"shell_pulse": 0.0,
		"core_bob": 0.0,
		"throat_sac_scale": clampf(throat_sac_scale, 0.0, 0.65),
		"tongue_extend": 0.0,
		"grounded_legs_locked": grounded_legs_locked,
		"gel_scale": Vector3.ONE,
		"vfx_event": str(vfx_info.get("vfx_event", "")),
		"vfx_intensity": float(vfx_info.get("vfx_intensity", 0.0)),
		"vfx_emitter_bone": str(vfx_info.get("vfx_emitter_bone", "")),
		"vfx_phase01": float(vfx_info.get("vfx_phase01", u)),
	}


func _apply_vocal_sac_and_tongue_bones(sac: float, tongue_ext: float) -> void:
	if _skeleton == null or not is_instance_valid(_skeleton):
		return
	var sac_c: float = clampf(sac, 0.0, 0.65)
	var tg_c: float = clampf(tongue_ext, 0.0, 1.0)
	for vb: String in _vocal_sac_bones:
		if not _bone_indices.has(vb):
			continue
		var idx: int = int(_bone_indices[vb])
		var rest: Transform3D = _skeleton.get_bone_rest(idx)
		var sac_scale := Vector3(1.0 + 0.58 * sac_c, 1.0 + 0.52 * sac_c, 1.0 + 0.52 * sac_c)
		_skeleton.set_bone_pose_scale(idx, sac_scale)
		_skeleton.set_bone_pose_position(
			idx,
			rest.origin + Vector3(0.0, -0.015 * _body_height_m * sac_c, 0.018 * _body_length_m * sac_c)
		)
	for tb: String in _tongue_bones:
		if not _bone_indices.has(tb):
			continue
		var idx: int = int(_bone_indices[tb])
		if tg_c <= 0.001:
			_skeleton.set_bone_pose_scale(idx, Vector3(0.001, 0.001, 0.001))
		else:
			_skeleton.set_bone_pose_scale(idx, Vector3(1.0, 0.9, 1.0 + 4.5 * tg_c))


func _apply_vocal_sac_and_tongue_nodes(sac: float, tongue_ext: float) -> void:
	var sac_c: float = clampf(sac, 0.0, 0.65)
	var tg_c: float = clampf(tongue_ext, 0.0, 1.0)
	for vn: Node3D in _vocal_sac_nodes:
		if vn == null or not is_instance_valid(vn):
			continue
		var iid: int = vn.get_instance_id()
		var base_s: Vector3 = _vocal_sac_base_scale.get(iid, Vector3.ONE) as Vector3
		var base_p: Vector3 = _vocal_sac_base_pos.get(iid, vn.position) as Vector3
		vn.scale = Vector3(
			base_s.x * (1.0 + 0.58 * sac_c),
			base_s.y * (1.0 + 0.52 * sac_c),
			base_s.z * (1.0 + 0.52 * sac_c)
		)
		vn.position = base_p + Vector3(0.0, -0.015 * _body_height_m * sac_c, 0.018 * _body_length_m * sac_c)
	for tn: Node3D in _tongue_nodes:
		if tn == null or not is_instance_valid(tn):
			continue
		if tg_c <= 0.001:
			tn.scale = Vector3(0.001, 0.001, 0.001)
		else:
			tn.scale = Vector3(1.0, 0.9, 1.0 + 4.5 * tg_c)


# ============================================================================
# Ticket 312B + Motion Runtime v2 Unified Single-Pipeline Executor (WP-AC16)
# Single shared 10-stage pipeline for BOTH `step_animation()` AND `sample_pose()`
# driven directly by `res://data/motion_library/motion_program.v2.json`.
# ============================================================================

var _w312b_pose: Variant = null
var _w312b_ik: Variant = null
var _w312b_facial: Variant = null
var _w312b_motion_set: Dictionary = {}
var _w312b_bound_material: ShaderMaterial = null


func load_motion_program_v2(program_path: String = "res://data/motion_library/motion_program.v2.json") -> Dictionary:
	_v2_program_loaded = false
	_v2_program_source = ""
	_v2_program_digest = ""
	_v2_schema_version = 0
	_v2_topologies = {}
	_v2_joint_aliases = {}
	_v2_global_alias_map = {}
	_v2_canonical_rom_keys = {}
	_v2_layer_masks = {}
	_v2_commit_order = _V2_COMMIT_ORDER_CANONICAL.duplicate()
	_v2_activities = {}
	_v2_species_action_clips = {}
	_v2_legacy_activity_routes = {}
	_v2_species_by_id = {}
	_v2_species_by_asset = {}
	_v2_postures_by_id = {}
	_v2_gait_by_id = {}
	_v2_gait_by_alias = {}
	_v2_gait_by_topology = {}
	_v2_combat_by_id = {}
	_v2_combat_by_token = {}
	_v2_body_scales_by_id = {}
	_v2_rom_joints = {}
	_v2_rom_topology_overrides = {}

	var candidates: Array[String] = [program_path]
	if program_path == "res://data/motion_library/motion_program.v2.json":
		candidates.append("res://../data/motion_library/motion_program.v2.json")

	var chosen: String = ""
	for cand: String in candidates:
		if FileAccess.file_exists(cand):
			chosen = cand
			break
	if chosen.is_empty():
		return get_motion_program_v2_status()

	if _shared_v2_program_cache.has(chosen):
		_apply_v2_program_bundle(_shared_v2_program_cache[chosen] as Dictionary)
		return get_motion_program_v2_status()

	var raw: Dictionary = _read_json_dict(chosen)
	if raw.is_empty() or int(raw.get("schemaVersion", 0)) != 2:
		return get_motion_program_v2_status()

	var bundle: Dictionary = _index_v2_program_dict(chosen, raw)
	if bool(bundle.get("loaded", false)):
		_shared_v2_program_cache[chosen] = bundle
	_apply_v2_program_bundle(bundle)
	return get_motion_program_v2_status()


func _index_v2_program_dict(source_path: String, raw: Dictionary) -> Dictionary:
	var topologies: Dictionary = {}
	var rt_doc: Dictionary = raw.get("rigTopologies", {}) as Dictionary
	for t_v: Variant in rt_doc.get("topologies", []) as Array:
		if t_v is Dictionary:
			var td: Dictionary = t_v as Dictionary
			var tid: String = str(td.get("id", "")).strip_edges().to_lower()
			if not tid.is_empty():
				topologies[tid] = td

	var joint_aliases: Dictionary = raw.get("jointAliases", {}) as Dictionary
	var mappings: Dictionary = raw.get("mappings", {}) as Dictionary
	var global_alias_map: Dictionary = mappings.get("globalAliasToCanonical", {}) as Dictionary
	var canonical_rom_keys: Dictionary = {}
	for cj_v: Variant in joint_aliases.get("canonicalJoints", []) as Array:
		if cj_v is Dictionary:
			var cj: Dictionary = cj_v as Dictionary
			var cname: String = str(cj.get("canonicalName", ""))
			var rkey: String = str(cj.get("romKey", ""))
			if not cname.is_empty() and not rkey.is_empty():
				canonical_rom_keys[cname] = rkey

	var layer_masks: Dictionary = {}
	var commit_order := PackedStringArray()
	var lm_doc: Dictionary = raw.get("layerMasks", {}) as Dictionary
	for l_v: Variant in lm_doc.get("layers", []) as Array:
		if l_v is Dictionary:
			var ld: Dictionary = l_v as Dictionary
			var lid: String = str(ld.get("id", "")).strip_edges()
			if not lid.is_empty():
				layer_masks[lid] = ld
	for stage_v: Variant in lm_doc.get("poseCommitOrder", []) as Array:
		commit_order.append(str(stage_v))
	if commit_order.is_empty():
		commit_order = _V2_COMMIT_ORDER_CANONICAL.duplicate()

	var activities: Dictionary = {}
	var species_action_clips: Dictionary = {}
	var am_doc: Dictionary = raw.get("activityMapping", {}) as Dictionary
	for a_v: Variant in am_doc.get("activities", []) as Array:
		if a_v is Dictionary:
			var ad: Dictionary = a_v as Dictionary
			var aid: String = str(ad.get("activityId", "")).strip_edges().to_lower()
			if not aid.is_empty():
				activities[aid] = ad
	var raw_sac: Variant = raw.get("speciesActionClips", am_doc.get("speciesActionClips", []))
	if raw_sac is Array:
		for sc_v: Variant in raw_sac as Array:
			if sc_v is Dictionary:
				var scd: Dictionary = sc_v as Dictionary
				var cid: String = str(scd.get("clipId", "")).strip_edges().to_lower()
				if not cid.is_empty():
					species_action_clips[cid] = scd
	var legacy_routes: Dictionary = {}
	var raw_lr: Variant = am_doc.get("legacyActivityRoutes", mappings.get("legacyActivityRoutes", []))
	if raw_lr is Dictionary:
		legacy_routes = raw_lr as Dictionary
	elif raw_lr is Array:
		for lr_v: Variant in raw_lr as Array:
			if lr_v is Dictionary:
				var lrd: Dictionary = lr_v as Dictionary
				var lkey: String = str(lrd.get("legacyActivity", lrd.get("legacy", ""))).strip_edges().to_lower()
				if not lkey.is_empty():
					legacy_routes[lkey] = lrd

	var rom_doc: Dictionary = raw.get("romConstraints", {}) as Dictionary
	var rom_joints: Dictionary = rom_doc.get("joints", {}) as Dictionary
	var rom_topo_ov: Dictionary = rom_doc.get("perTopologyOverrides", {}) as Dictionary

	var opt: Dictionary = raw.get("optionalProfiles", {}) as Dictionary
	var species_by_id: Dictionary = {}
	var species_by_asset: Dictionary = {}
	var sp_doc: Dictionary = opt.get("speciesProfiles", {}) as Dictionary
	for s_v: Variant in sp_doc.get("species", []) as Array:
		if s_v is Dictionary:
			var sd: Dictionary = s_v as Dictionary
			var sid: String = str(sd.get("speciesId", "")).strip_edges().to_lower()
			if not sid.is_empty():
				species_by_id[sid] = sd
				species_by_asset[sid] = sd
				for aid_v: Variant in sd.get("assetIds", []) as Array:
					var aid_l: String = str(aid_v).strip_edges().to_lower()
					if not aid_l.is_empty() and not species_by_asset.has(aid_l):
						species_by_asset[aid_l] = sd

	var postures_by_id: Dictionary = {}
	var pp_doc: Dictionary = opt.get("postureProfiles", {}) as Dictionary
	for p_v: Variant in pp_doc.get("profiles", []) as Array:
		if p_v is Dictionary:
			var pd: Dictionary = p_v as Dictionary
			var pid: String = str(pd.get("id", "")).strip_edges().to_lower()
			if not pid.is_empty():
				postures_by_id[pid] = pd

	var gait_by_id: Dictionary = {}
	var gait_by_alias: Dictionary = {}
	var gait_by_topology: Dictionary = {}
	var gp_doc: Dictionary = opt.get("gaitProfiles", {}) as Dictionary
	for g_v: Variant in gp_doc.get("speciesProfiles", []) as Array:
		if g_v is Dictionary:
			var gd: Dictionary = g_v as Dictionary
			var gid: String = str(gd.get("id", "")).strip_edges().to_lower()
			if not gid.is_empty():
				gait_by_id[gid] = gd
				gait_by_alias[gid] = gd
				for al_v: Variant in gd.get("aliases", []) as Array:
					var al_l: String = str(al_v).strip_edges().to_lower()
					if not al_l.is_empty() and not gait_by_alias.has(al_l):
						gait_by_alias[al_l] = gd
	var topo_def_gait: Dictionary = gp_doc.get("topologyDefaultProfile", {}) as Dictionary
	for tk_v: Variant in topo_def_gait.keys():
		var tk_l: String = str(tk_v).strip_edges().to_lower()
		var target_gid: String = str(topo_def_gait[tk_v]).strip_edges().to_lower()
		if gait_by_id.has(target_gid):
			gait_by_topology[tk_l] = gait_by_id[target_gid]

	var combat_by_id: Dictionary = {}
	var combat_by_token: Dictionary = {}
	var body_scales_by_id: Dictionary = {}
	var cs_doc: Dictionary = opt.get("combatSets", {}) as Dictionary
	for bs_v: Variant in cs_doc.get("bodyScaleProfiles", []) as Array:
		if bs_v is Dictionary:
			var bsd: Dictionary = bs_v as Dictionary
			var bsid: String = str(bsd.get("id", "")).strip_edges().to_lower()
			if not bsid.is_empty():
				body_scales_by_id[bsid] = bsd
	for c_v: Variant in cs_doc.get("combatSets", []) as Array:
		if c_v is Dictionary:
			var cd: Dictionary = c_v as Dictionary
			var cid: String = str(cd.get("setId", "")).strip_edges().to_lower()
			if not cid.is_empty():
				combat_by_id[cid] = cd
				combat_by_token[cid] = cd
				var act_l: String = str(cd.get("activityId", "")).strip_edges().to_lower()
				if not act_l.is_empty() and not combat_by_token.has(act_l):
					combat_by_token[act_l] = cd
				for sa_v: Variant in cd.get("skillAliases", []) as Array:
					var sa_l: String = str(sa_v).strip_edges().to_lower()
					if not sa_l.is_empty() and not combat_by_token.has(sa_l):
						combat_by_token[sa_l] = cd
				for la_v: Variant in cd.get("legacyAliases", []) as Array:
					var la_l: String = str(la_v).strip_edges().to_lower()
					if not la_l.is_empty() and not combat_by_token.has(la_l):
						combat_by_token[la_l] = cd

	return {
		"loaded": not topologies.is_empty() and not species_by_id.is_empty() and not postures_by_id.is_empty(),
		"source": source_path,
		"digest": str(raw.get("programDigest", "")),
		"schema_version": int(raw.get("schemaVersion", 0)),
		"topologies": topologies,
		"joint_aliases": joint_aliases,
		"global_alias_map": global_alias_map,
		"canonical_rom_keys": canonical_rom_keys,
		"layer_masks": layer_masks,
		"commit_order": commit_order,
		"activities": activities,
		"species_action_clips": species_action_clips,
		"legacy_routes": legacy_routes,
		"species_by_id": species_by_id,
		"species_by_asset": species_by_asset,
		"postures_by_id": postures_by_id,
		"gait_by_id": gait_by_id,
		"gait_by_alias": gait_by_alias,
		"gait_by_topology": gait_by_topology,
		"combat_by_id": combat_by_id,
		"combat_by_token": combat_by_token,
		"body_scales_by_id": body_scales_by_id,
		"rom_joints": rom_joints,
		"rom_topo_ov": rom_topo_ov,
	}


func _apply_v2_program_bundle(bundle: Dictionary) -> void:
	_v2_program_loaded = bool(bundle.get("loaded", false))
	_v2_program_source = str(bundle.get("source", ""))
	_v2_program_digest = str(bundle.get("digest", ""))
	_v2_schema_version = int(bundle.get("schema_version", 0))
	_v2_topologies = bundle.get("topologies", {}) as Dictionary
	_v2_joint_aliases = bundle.get("joint_aliases", {}) as Dictionary
	_v2_global_alias_map = bundle.get("global_alias_map", {}) as Dictionary
	_v2_canonical_rom_keys = bundle.get("canonical_rom_keys", {}) as Dictionary
	_v2_layer_masks = bundle.get("layer_masks", {}) as Dictionary
	_v2_commit_order = bundle.get("commit_order", _V2_COMMIT_ORDER_CANONICAL) as PackedStringArray
	_v2_activities = bundle.get("activities", {}) as Dictionary
	_v2_species_action_clips = bundle.get("species_action_clips", {}) as Dictionary
	_v2_legacy_activity_routes = bundle.get("legacy_routes", {}) as Dictionary
	_v2_species_by_id = bundle.get("species_by_id", {}) as Dictionary
	_v2_species_by_asset = bundle.get("species_by_asset", {}) as Dictionary
	_v2_postures_by_id = bundle.get("postures_by_id", {}) as Dictionary
	_v2_gait_by_id = bundle.get("gait_by_id", {}) as Dictionary
	_v2_gait_by_alias = bundle.get("gait_by_alias", {}) as Dictionary
	_v2_gait_by_topology = bundle.get("gait_by_topology", {}) as Dictionary
	_v2_combat_by_id = bundle.get("combat_by_id", {}) as Dictionary
	_v2_combat_by_token = bundle.get("combat_by_token", {}) as Dictionary
	_v2_body_scales_by_id = bundle.get("body_scales_by_id", {}) as Dictionary
	_v2_rom_joints = bundle.get("rom_joints", {}) as Dictionary
	_v2_rom_topology_overrides = bundle.get("rom_topo_ov", {}) as Dictionary


func get_motion_program_v2_status() -> Dictionary:
	return {
		"loaded": _v2_program_loaded,
		"source": _v2_program_source,
		"schema_version": _v2_schema_version,
		"program_digest": _v2_program_digest,
		"topologies_loaded": _v2_topologies.size(),
		"species_profiles_loaded": _v2_species_by_id.size(),
		"posture_profiles_loaded": _v2_postures_by_id.size(),
		"gait_species_loaded": _v2_gait_by_id.size(),
		"combat_sets_loaded": _v2_combat_by_id.size(),
		"body_scales_loaded": _v2_body_scales_by_id.size(),
		"layers_loaded": _v2_layer_masks.size(),
		"activities_loaded": _v2_activities.size(),
		"species_action_clips_loaded": _v2_species_action_clips.size(),
		"commit_stages": _v2_commit_order.size(),
	}


func has_motion_v2_activity(action_id: String) -> bool:
	var k: String = action_id.strip_edges().to_lower()
	return _v2_activities.has(k) or _v2_species_action_clips.has(k) or _v2_postures_by_id.has(k) or _v2_combat_by_token.has(k)


func has_combat_set_v2(token: String) -> bool:
	var k: String = token.strip_edges().to_lower()
	return _v2_combat_by_id.has(k) or _v2_combat_by_token.has(k)


func resolve_species_profile_v2(profile_or_asset_id: String = "") -> Dictionary:
	var key: String = profile_or_asset_id.strip_edges().to_lower()
	if key.is_empty():
		key = _v2_profile_id if not _v2_profile_id.is_empty() else _family_id.strip_edges().to_lower()
	key = AssetIds.resolve_canonical_asset_id(key)
	if _v2_species_by_id.has(key):
		return _v2_species_by_id[key] as Dictionary
	if _v2_species_by_asset.has(key):
		return _v2_species_by_asset[key] as Dictionary
	# Substring token fallback strictly against loaded `species_profiles.json` IDs (no hardcoded tables!)
	for sid_v: Variant in _v2_species_by_id.keys():
		var sid: String = str(sid_v)
		if key.contains(sid) or sid.contains(key):
			return _v2_species_by_id[sid] as Dictionary
	var topo: String = _resolve_v2_topology_id(key)
	for sid_v: Variant in _v2_species_by_id.keys():
		var sp: Dictionary = _v2_species_by_id[sid_v] as Dictionary
		if str(sp.get("topology", "")).to_lower() == topo:
			return sp
	return {}


func resolve_gait_profile_v2(species_or_asset: String = "", topology_hint: String = "") -> Dictionary:
	var key: String = species_or_asset.strip_edges().to_lower()
	if key.is_empty():
		key = _v2_profile_id if not _v2_profile_id.is_empty() else _family_id.strip_edges().to_lower()
	if _v2_gait_by_id.has(key):
		return _v2_gait_by_id[key] as Dictionary
	if _v2_gait_by_alias.has(key):
		return _v2_gait_by_alias[key] as Dictionary
	var sp: Dictionary = resolve_species_profile_v2(key)
	if not sp.is_empty():
		var sp_id: String = str(sp.get("speciesId", "")).to_lower()
		if _v2_gait_by_id.has(sp_id):
			return _v2_gait_by_id[sp_id] as Dictionary
		if _v2_gait_by_alias.has(sp_id):
			return _v2_gait_by_alias[sp_id] as Dictionary
		var sp_topo: String = str(sp.get("topology", "")).to_lower()
		if _v2_gait_by_topology.has(sp_topo):
			return _v2_gait_by_topology[sp_topo] as Dictionary
	var topo: String = topology_hint.strip_edges().to_lower()
	if topo.is_empty():
		topo = _resolve_v2_topology_id(key)
	if _v2_gait_by_topology.has(topo):
		return _v2_gait_by_topology[topo] as Dictionary
	return {}


func resolve_combat_set_v2(token: String, equipment: Dictionary = {}) -> Dictionary:
	var key: String = token.strip_edges().to_lower()
	if _v2_combat_by_id.has(key):
		return _v2_combat_by_id[key] as Dictionary
	if _v2_combat_by_token.has(key):
		return _v2_combat_by_token[key] as Dictionary
	if MONSTER_WEAPON_VARIANT_IDS.has(key):
		var mv: Dictionary = get_monster_weapon_variant(key)
		if not mv.is_empty():
			return mv
	var wclass: String = str(equipment.get("weapon_class", "")).strip_edges().to_lower()
	if not wclass.is_empty():
		for cid_v: Variant in _v2_combat_by_id.keys():
			var cs: Dictionary = _v2_combat_by_id[cid_v] as Dictionary
			if _v2_combat_accepts_weapon(cs, wclass):
				return cs
	return {}


# ============================================================================
# Monster Weapon-Holding Variants (combat_sets.json -> monsterWeaponVariants)
# Kept separate from _v2_combat_by_id so combat_sets_loaded remains 14.
# ============================================================================

static func _load_monster_weapon_variants_dict(combat_sets_path: String = "res://data/motion_library/v2/combat_sets.json") -> Dictionary:
	var candidates: Array[String] = [combat_sets_path]
	if combat_sets_path == "res://data/motion_library/v2/combat_sets.json":
		candidates.append("res://../data/motion_library/v2/combat_sets.json")
	var chosen: String = ""
	for cand: String in candidates:
		if FileAccess.file_exists(cand):
			chosen = cand
			break
	if chosen.is_empty():
		return {}
	if _shared_monster_weapon_variants_cache.has(chosen):
		return _shared_monster_weapon_variants_cache[chosen] as Dictionary
	var txt: String = FileAccess.get_file_as_string(chosen)
	if txt.is_empty():
		return {}
	var parsed: Variant = JSON.parse_string(txt)
	if not (parsed is Dictionary):
		return {}
	var raw: Dictionary = parsed as Dictionary
	var raw_variants: Variant = raw.get("monsterWeaponVariants", [])
	if not (raw_variants is Array):
		return {}
	var indexed: Dictionary = {}
	for entry_v: Variant in raw_variants as Array:
		if entry_v is Dictionary:
			var entry: Dictionary = entry_v as Dictionary
			var vid: String = str(entry.get("variantId", entry.get("setId", ""))).strip_edges().to_lower()
			if not vid.is_empty():
				indexed[vid] = entry
	if not indexed.is_empty():
		_shared_monster_weapon_variants_cache[chosen] = indexed
	return indexed


func load_monster_weapon_variants(combat_sets_path: String = "res://data/motion_library/v2/combat_sets.json") -> Dictionary:
	_monster_weapon_variants_loaded = true
	_monster_weapon_variants_by_id = _load_monster_weapon_variants_dict(combat_sets_path)
	return _monster_weapon_variants_by_id.duplicate(true)


func _ensure_monster_weapon_variants_loaded() -> void:
	if not _monster_weapon_variants_loaded:
		load_monster_weapon_variants("res://data/motion_library/v2/combat_sets.json")


func get_monster_weapon_variant(variant_id: String) -> Dictionary:
	_ensure_monster_weapon_variants_loaded()
	var key: String = variant_id.strip_edges().to_lower()
	if _monster_weapon_variants_by_id.has(key):
		return (_monster_weapon_variants_by_id[key] as Dictionary).duplicate(true)
	return {}


func get_monster_weapon_variant_ids() -> PackedStringArray:
	_ensure_monster_weapon_variants_loaded()
	var out := PackedStringArray()
	for k: Variant in _monster_weapon_variants_by_id.keys():
		out.append(str(k))
	out.sort()
	return out


func get_active_monster_weapon_variant() -> String:
	_sync_active_monster_weapon_context()
	return _active_monster_weapon_variant_id


static func _tokenize_id_words(raw: String) -> PackedStringArray:
	return raw.strip_edges().to_lower().replace("-", "_").replace(" ", "_").replace(".", "_").split("_", false)


static func _has_any_token_or_substr(raw: String, tokens: PackedStringArray, substrs: Array, words: Array) -> bool:
	for sub: Variant in substrs:
		if raw.contains(str(sub)):
			return true
	for w: Variant in words:
		if tokens.has(str(w)):
			return true
	return false


static func resolve_monster_weapon_variant(species_id: String, combat_set: String = "", weapon_id: String = "") -> String:
	var sp: String = species_id.strip_edges().to_lower()
	var cs: String = combat_set.strip_edges().to_lower()
	var wid: String = weapon_id.strip_edges().to_lower()
	if cs.is_empty() and wid.is_empty():
		return ""
	if cs == "unarmed" or cs == "none" or wid == "unarmed" or wid == "none":
		return ""
	if MONSTER_WEAPON_VARIANT_IDS.has(cs):
		return cs
	if MONSTER_WEAPON_VARIANT_IDS.has(wid):
		return wid

	var sp_tokens: PackedStringArray = _tokenize_id_words(sp)
	var weapon_str: String = (cs + " " + wid).strip_edges()
	var weapon_tokens: PackedStringArray = _tokenize_id_words(weapon_str)

	if _has_any_token_or_substr(sp, sp_tokens, ["goblin"], ["goblin", "goblins", "goblinoid"]):
		if _has_any_token_or_substr(weapon_str, weapon_tokens, ["dagger", "shiv", "knife", "dirk", "stiletto", "dual_blade", "1h_", "sword_shield"], ["dagger", "shiv", "knife", "dirk", "stiletto", "1h"]):
			return "goblin_shiv_flurry"
	if _has_any_token_or_substr(sp, sp_tokens, ["cfam_orc", "orc_"], ["orc", "orcs", "orcish", "uruk"]):
		if _has_any_token_or_substr(weapon_str, weapon_tokens, ["2h_", "greataxe", "battleaxe", "greatsword", "claymore", "zweihander", "executionaxe", "cleave"], ["2h", "axe", "greataxe", "battleaxe", "greatsword"]):
			return "orc_greataxe_cleave"
	if _has_any_token_or_substr(sp, sp_tokens, ["kobold"], ["kobold", "kobolds"]):
		if _has_any_token_or_substr(weapon_str, weapon_tokens, ["spear", "polearm", "pickaxe", "war_pick", "miner_pick", "1h_axe", "axe_1h"], ["spear", "polearm", "pike", "lance", "pick", "pickaxe"]):
			return "kobold_pick_thrust"
	if _has_any_token_or_substr(sp, sp_tokens, ["boarfolk", "boar_folk", "swinefolk"], ["boarfolk", "swinefolk"]):
		if _has_any_token_or_substr(weapon_str, weapon_tokens, ["spear", "polearm", "trident", "harpoon", "halberd"], ["spear", "polearm", "pike", "lance", "trident", "harpoon", "halberd"]):
			return "boarfolk_spear_charge"
	if _has_any_token_or_substr(sp, sp_tokens, ["skeleton", "skeletal", "undead_guard"], ["skeleton", "skeletal"]):
		if _has_any_token_or_substr(weapon_str, weapon_tokens, ["polearm", "halberd", "glaive", "bardiche", "scythe", "spear"], ["polearm", "halberd", "glaive", "bardiche", "scythe", "pike", "spear"]):
			return "skeleton_halberd_sweep"
	if _has_any_token_or_substr(sp, sp_tokens, ["dark_elf", "drow_"], ["drow"]):
		if _has_any_token_or_substr(weapon_str, weapon_tokens, ["crossbow", "arbalest", "bow_ranged"], ["bow", "crossbow", "arbalest"]):
			return "drow_crossbow_snap"
	if _has_any_token_or_substr(sp, sp_tokens, ["cfam_troll", "cfam_ogre", "troll_", "ogre_"], ["troll", "trolls", "ogre", "ogres"]):
		if _has_any_token_or_substr(weapon_str, weapon_tokens, ["warhammer", "greatmaul", "greatclub", "2h_hammer", "hammer", "club"], ["hammer", "warhammer", "maul", "greatmaul", "club", "greatclub", "mace"]):
			return "troll_greatclub_overhead"
	return ""


func _sync_active_monster_weapon_context(cue: Dictionary = {}) -> void:
	var w_id: String = ""
	var c_set: String = ""
	if cue.has("weapon_id"):
		w_id = str(cue.get("weapon_id", "")).strip_edges()
	elif _cue_has_weapon_id:
		w_id = _cue_weapon_id
	elif has_meta("active_weapon_id"):
		w_id = str(get_meta("active_weapon_id", "")).strip_edges()
	elif _target_root != null and is_instance_valid(_target_root) and _target_root.has_meta("weapon_id"):
		w_id = str(_target_root.get_meta("weapon_id", "")).strip_edges()

	if cue.has("combat_set"):
		c_set = str(cue.get("combat_set", "")).strip_edges()
	elif _cue_has_combat_set:
		c_set = _cue_combat_set
	elif has_meta("active_combat_set"):
		c_set = str(get_meta("active_combat_set", "")).strip_edges()
	elif _target_root != null and is_instance_valid(_target_root) and _target_root.has_meta("combat_set"):
		c_set = str(_target_root.get_meta("combat_set", "")).strip_edges()

	var sp_id: String = _family_id
	if sp_id.is_empty() and _target_root != null and is_instance_valid(_target_root) and _target_root.has_meta("family_id"):
		sp_id = str(_target_root.get_meta("family_id", "")).strip_edges().to_lower()
	if sp_id.is_empty():
		sp_id = _v2_profile_id

	_active_weapon_id = w_id
	_active_combat_set = c_set
	_active_monster_weapon_variant_id = resolve_monster_weapon_variant(sp_id, c_set, w_id)


func _evaluate_monster_weapon_attack_pose(
	mv_id: String,
	mv_def: Dictionary,
	prim: String,
	inten: float,
	ph: float,
	timing: Dictionary,
	t_atk: float,
	load_w: float,
	strike_f: float
) -> Dictionary:
	var w: float = float(timing["windup_sec"])
	var s_dur: float = float(timing["strike_sec"])
	var r_dur: float = float(timing["recovery_sec"])
	var total: float = maxf(0.05, w + s_dur + r_dur)
	var cancel_after: float = clampf(
		float(timing.get("cancel_after_sec", w + s_dur + r_dur * 0.6)),
		w + s_dur + 0.01,
		total
	)
	var c_phase: String = "cancel_window"
	var c_u: float = 1.0
	if t_atk < w:
		c_phase = "windup"
		c_u = clampf(t_atk / maxf(0.01, w), 0.0, 1.0)
	elif t_atk < w + s_dur * 0.5:
		c_phase = "active"
		c_u = clampf((t_atk - w) / maxf(0.01, s_dur * 0.5), 0.0, 1.0)
	elif t_atk < w + s_dur:
		c_phase = "release"
		c_u = clampf((t_atk - w - s_dur * 0.5) / maxf(0.01, s_dur * 0.5), 0.0, 1.0)
	elif t_atk < cancel_after:
		c_phase = "recovery"
		c_u = clampf((t_atk - w - s_dur) / maxf(0.01, cancel_after - w - s_dur), 0.0, 1.0)
	else:
		c_phase = "cancel_window"
		c_u = clampf((t_atk - cancel_after) / maxf(0.01, total - cancel_after), 0.0, 1.0)

	var kfs: Dictionary = mv_def.get("phaseKeyframes", {}) as Dictionary
	var two_hand_ready: bool = str(mv_def.get("grip", "one_hand")) == "two_hand"
	var inten_w: float = clampf(inten, 0.25, 1.0)

	var upper_l_e: Vector3 = _v2_sample_combat_keyframe_bone(kfs, "upperArm.L", c_phase, c_u, two_hand_ready) * inten_w
	var upper_r_e: Vector3 = _v2_sample_combat_keyframe_bone(kfs, "upperArm.R", c_phase, c_u, two_hand_ready) * inten_w
	var forearm_l_e: Vector3 = _v2_sample_combat_keyframe_bone(kfs, "forearm.L", c_phase, c_u, two_hand_ready) * inten_w
	var forearm_r_e: Vector3 = _v2_sample_combat_keyframe_bone(kfs, "forearm.R", c_phase, c_u, two_hand_ready) * inten_w
	forearm_l_e.x = clampf(forearm_l_e.x, _V2_ELBOW_RX_MIN_RAD, _V2_ELBOW_RX_MAX_RAD)
	forearm_r_e.x = clampf(forearm_r_e.x, _V2_ELBOW_RX_MIN_RAD, _V2_ELBOW_RX_MAX_RAD)

	var h: float = _body_height_m
	var lunge_m: float = float(timing["lunge_m"])
	var drop_m: float = float(timing["max_drop_m"])
	var root_offset := Vector3.ZERO
	var root_euler := Vector3.ZERO
	var torso_euler := Vector3.ZERO
	var head_pitch: float = 0.0
	var head_yaw: float = 0.0
	var jaw_open: float = 0.0
	var tail_wag: float = 0.0
	var limb_stride: float = 0.0
	var leg_knee_flex: float = 0.25 * inten_w

	if prim == "attack_charge":
		var gallop_wave: float = sin(ph * 2.4)
		root_offset = Vector3(0.0, 0.05 * h * absf(gallop_wave) - drop_m * 0.5 * load_w, lunge_m * (strike_f - 0.30 * load_w))
		torso_euler = Vector3((0.28 * load_w + 0.16 * strike_f) * inten_w, 0.0, 0.05 * gallop_wave * inten_w)
		head_pitch = (0.36 * load_w + 0.20 * strike_f) * inten_w
		limb_stride = 0.78 * gallop_wave * inten_w
		leg_knee_flex = 0.88 * inten_w
		jaw_open = 0.32 * (load_w + strike_f) * inten_w
		tail_wag = 0.24 * cos(ph * 2.4) * inten_w
	else:
		var spine_e: Vector3 = _v2_sample_combat_keyframe_bone(kfs, "spine", c_phase, c_u, two_hand_ready) * inten_w
		var chest_e: Vector3 = _v2_sample_combat_keyframe_bone(kfs, "chest", c_phase, c_u, two_hand_ready) * inten_w
		var head_e: Vector3 = _v2_sample_combat_keyframe_bone(kfs, "head", c_phase, c_u, two_hand_ready) * inten_w
		var thigh_l_e: Vector3 = _v2_sample_combat_keyframe_bone(kfs, "thigh.L", c_phase, c_u, two_hand_ready) * inten_w
		var thigh_r_e: Vector3 = _v2_sample_combat_keyframe_bone(kfs, "thigh.R", c_phase, c_u, two_hand_ready) * inten_w
		var shin_l_x: float = maxf(0.0, _v2_sample_combat_keyframe_bone(kfs, "shin.L", c_phase, c_u, two_hand_ready).x * inten_w)
		var shin_r_x: float = maxf(0.0, _v2_sample_combat_keyframe_bone(kfs, "shin.R", c_phase, c_u, two_hand_ready).x * inten_w)
		torso_euler = spine_e + chest_e * 0.65
		head_pitch = head_e.x
		head_yaw = head_e.y
		root_offset = Vector3(0.0, maxf(-0.14 * h, -drop_m * 0.65 * load_w), lunge_m * (strike_f - 0.22 * load_w))
		limb_stride = clampf((thigh_l_e.x - thigh_r_e.x) * 0.5, -0.75, 0.75)
		leg_knee_flex = clampf(maxf(shin_l_x, shin_r_x), 0.18 * inten_w, 1.35)

	return {
		"root_offset": root_offset,
		"root_euler": root_euler,
		"torso_euler": torso_euler,
		"head_pitch": head_pitch,
		"head_yaw": head_yaw,
		"jaw_open": jaw_open,
		"tail_wag": tail_wag,
		"limb_stride": limb_stride,
		"leg_knee_flex": leg_knee_flex,
		"arm_raise_l": upper_l_e.x,
		"arm_raise_r": upper_r_e.x,
		"elbow_flex_l": forearm_l_e.x,
		"elbow_flex_r": forearm_r_e.x,
		"arm_euler_l": upper_l_e,
		"arm_euler_r": upper_r_e,
		"forearm_euler_l": forearm_l_e,
		"forearm_euler_r": forearm_r_e,
		"monster_weapon_variant": mv_id,
		"weapon_phase": c_phase,
		"wing_flap": 0.0,
		"wing_unfold": 0.0,
		"ear_twitch": -0.20 * inten_w,
		"core_bob": 0.0,
	}


func set_motion_v2_enabled(enabled: bool) -> void:
	_v2_mode_enabled = enabled


func set_motion_v2_profile(profile_id: String, options: Dictionary = {}) -> Dictionary:
	_v2_mode_enabled = true
	var sp: Dictionary = resolve_species_profile_v2(profile_id)
	if not sp.is_empty():
		_v2_profile_id = str(sp.get("speciesId", profile_id)).strip_edges().to_lower()
		_v2_topology_id = str(sp.get("topology", "humanoid")).strip_edges().to_lower()
		var bm: Dictionary = sp.get("bodyMetrics", {}) as Dictionary
		if bm.has("standingHeightM"):
			_body_height_m = maxf(0.08, float(bm["standingHeightM"]))
			_has_explicit_dimensions = true
	else:
		_v2_profile_id = profile_id.strip_edges().to_lower()
		_v2_topology_id = str(options.get("topology", _resolve_v2_topology_id(_v2_profile_id))).strip_edges().to_lower()
	if options.has("topology") and not str(options["topology"]).strip_edges().is_empty():
		_v2_topology_id = str(options["topology"]).strip_edges().to_lower()
	_family_id = _v2_profile_id
	if _target_root != null and is_instance_valid(_target_root):
		_capture_v2_bind_pose(_target_root, _v2_topology_id)
	return {
		"ok": true,
		"profile_id": _v2_profile_id,
		"topology": _v2_topology_id,
		"species_found": not sp.is_empty(),
	}


func bind_motion_v2(target: Variant, profile_id: String = "", options: Dictionary = {}) -> Dictionary:
	_v2_mode_enabled = true
	if not profile_id.strip_edges().is_empty():
		set_motion_v2_profile(profile_id, options)
	elif options.has("topology"):
		_v2_topology_id = str(options["topology"]).strip_edges().to_lower()
	if target is Node3D:
		bind_target(target as Node3D)
	var topo: String = _v2_topology_id if not _v2_topology_id.is_empty() else _resolve_v2_topology_id(_v2_profile_id)
	var cap: Dictionary = _capture_v2_bind_pose(target, topo)
	cap["profile_id"] = _v2_profile_id
	cap["topology"] = topo
	cap["program_digest"] = _v2_program_digest
	return cap


func get_skeleton_pose() -> SkeletonPose:
	return _v2_pose


func get_frame_applier() -> MotionFrameApplier:
	return _v2_frame_applier


func get_last_v2_frame() -> Dictionary:
	return _v2_last_frame.duplicate(true)


func _capture_v2_bind_pose(target: Variant, topology_hint: String = "") -> Dictionary:
	if _v2_pose == null:
		_v2_pose = _SkeletonPoseScript.new()
	if _v2_frame_applier == null:
		_v2_frame_applier = _MotionFrameApplierScript.new()
	var topo: String = topology_hint.strip_edges().to_lower()
	if topo.is_empty():
		topo = _v2_topology_id if not _v2_topology_id.is_empty() else _resolve_v2_topology_id(_family_id)
	_v2_topology_id = topo
	var cap: Dictionary = _v2_pose.capture_bind_pose(
		target,
		topo,
		_v2_joint_aliases,
		_v2_global_alias_map,
		{},
		str(get_instance_id())
	)
	_v2_last_pre_ik_snapshot.clear()
	_v2_crossfade_from.clear()
	_v2_crossfade_duration = 0.0
	_v2_crossfade_elapsed = 0.0
	return cap


func bind_skeleton(nodes: Variant, motion_set: Dictionary) -> Dictionary:
	_w312b_motion_set = motion_set.duplicate(true)
	_w312b_pose = _SkeletonPoseScript.new()
	_w312b_ik = _ContactIkScript.new()
	_w312b_facial = _FacialChannelsScript.new()
	var clone_key: String = str(motion_set.get("clone_id", str(get_instance_id())))
	var bind_res: Dictionary = _w312b_pose.bind(nodes, _w312b_motion_set, clone_key)
	var cap: Dictionary = _w312b_motion_set.get("capability", {})
	var mp: Dictionary = _w312b_motion_set.get("motion_profile", _w312b_motion_set.get("motionProfile", {}))
	var has_ears_flag: bool = bool(_w312b_motion_set.get("has_ears", cap.get("has_ears", true)))
	var droop: float = float(mp.get("ear_droop_rad", _w312b_motion_set.get("ear_droop_rad", 0.0)))
	var recess_vox: int = int(mp.get("orbital_socket_depth_vox", _w312b_motion_set.get("orbital_socket_depth_vox", 1)))
	var p_shape: String = str(mp.get("pupilShape", mp.get("pupil_shape", _w312b_motion_set.get("pupil_shape", "Round"))))
	var is_noc: bool = bool(mp.get("nocturnal", _w312b_motion_set.get("nocturnal", false)))
	var iris_c: Color = Color(0.92, 0.72, 0.24, 1.0)
	var raw_iris: Variant = mp.get("iris_color", _w312b_motion_set.get("iris_color", null))
	if raw_iris is Color:
		iris_c = raw_iris as Color
	_w312b_facial.configure_species(has_ears_flag, droop, recess_vox, p_shape, iris_c, is_noc)
	if nodes is Dictionary and nodes.has("shader_material") and nodes["shader_material"] is ShaderMaterial:
		_w312b_bound_material = nodes["shader_material"]
	else:
		_w312b_bound_material = null
	# Also mirror bind pose into Motion v2 executor if `use_v2` or `profile_id` is passed.
	if bool(motion_set.get("use_v2", false)) or motion_set.has("profile_id"):
		bind_motion_v2(nodes, str(motion_set.get("profile_id", "")), motion_set)
	return bind_res


## Unified `sample_pose`:
## - In Motion v2 mode (or when passed a String action / v2 cue Dictionary / v2 context Dictionary),
##   evaluates through the EXACT SAME single 10-stage `_evaluate_motion_v2_core()` pipeline as
##   `step_animation(dt)` (< 1e-4 parity!).
## - Preserves 100% backward compatibility with Ticket 312B `sample_pose(cue_dict, t, contacts_array)`.
func sample_pose(action_or_cue: Variant, phase_or_time: float = 0.0, context_or_contacts: Variant = null) -> Dictionary:
	if action_or_cue is String:
		var action_str: String = (action_or_cue as String).strip_edges().to_lower()
		var ctx: Dictionary = {}
		if context_or_contacts is Dictionary:
			ctx = (context_or_contacts as Dictionary).duplicate(true)
		elif context_or_contacts is Array:
			ctx["contacts"] = (context_or_contacts as Array).duplicate(true)
		return _evaluate_motion_v2_core(action_str, phase_or_time, ctx, bool(ctx.get("apply_to_rig", true)))

	var cue: Dictionary = action_or_cue as Dictionary if action_or_cue is Dictionary else {}
	var prim: String = str(cue.get("primitive", cue.get("activity", "idle"))).strip_edges().to_lower()
	var is_v2_ctx: bool = (context_or_contacts is Dictionary) or _should_use_motion_v2(prim, cue)
	if is_v2_ctx:
		var merged_ctx: Dictionary = _build_v2_context_from_cue(cue)
		if context_or_contacts is Dictionary:
			for k_v: Variant in (context_or_contacts as Dictionary).keys():
				merged_ctx[k_v] = (context_or_contacts as Dictionary)[k_v]
		elif context_or_contacts is Array:
			merged_ctx["contacts"] = (context_or_contacts as Array).duplicate(true)
		return _evaluate_motion_v2_core(prim, phase_or_time, merged_ctx, bool(merged_ctx.get("apply_to_rig", true)))

	# Legacy Ticket 312B compatibility path (preserves wp_312b.gd 100%).
	var contacts: Array = context_or_contacts as Array if context_or_contacts is Array else []
	if _w312b_pose == null:
		bind_skeleton({}, {})
	_w312b_pose.reset_to_bind_pose()
	_w312b_pose.apply_gait_stage(cue, phase_or_time)
	_w312b_pose.apply_habit_and_equipment_stage(cue, phase_or_time)
	var reach_m: float = float(_w312b_motion_set.get("max_leg_reach_m", maxf(0.20, _w312b_pose.body_height_m * 0.85)))
	var ik_res: Dictionary = _w312b_ik.solve_contacts(_w312b_pose, contacts, _w312b_pose.bend_sign, reach_m)
	var constraint_res: Dictionary = _w312b_pose.apply_joint_constraints()
	var expr: String = str(cue.get("expression", "neutral"))
	var eye_state: String = str(cue.get("eye_state", "normal"))
	var dist_m: float = float(cue.get("distance_m", 1.5))
	var facial_res: Dictionary = _w312b_facial.sample(expr, phase_or_time, eye_state, prim, dist_m)
	if _w312b_bound_material != null:
		_w312b_facial.apply_to_shader_material(_w312b_bound_material)

	return {
		"ok": bool(ik_res.get("ok", true)),
		"reject_reason": str(ik_res.get("reason", "")),
		"instance_id": _w312b_pose.instance_id,
		"path_mode": _w312b_pose.path_mode,
		"anatomical_preset": _w312b_pose.anatomical_preset,
		"bend_sign": _w312b_pose.bend_sign,
		"wing_bind": _w312b_pose.wing_bind,
		"attack_style": _w312b_pose.attack_style,
		"bone_rotations": _w312b_pose.bone_rotations.duplicate(true),
		"transforms": _w312b_pose.current_transforms.duplicate(true),
		"local_spaces": _w312b_pose.local_spaces.duplicate(true),
		"wing_segment_angles_deg": _w312b_pose.wing_segment_angles_deg.duplicate(),
		"weapon_trail_points": _w312b_pose.weapon_trail_points.duplicate(),
		"contact_ik": ik_res,
		"constraints": constraint_res,
		"facial": facial_res,
	}


# ============================================================================
# Motion Runtime v2 Single Shared 10-Stage Evaluation Pipeline
# ============================================================================

func _should_use_motion_v2(action_id: String, ctx: Dictionary) -> bool:
	if not _v2_program_loaded:
		return false
	if _v2_mode_enabled:
		return true
	if bool(ctx.get("use_v2", false)):
		return true
	for v2_key: String in [
		"profile_id", "rest_intent", "equipment", "action_timeline",
		"gait_mode", "combat_set", "environment", "body_scale",
		"facial_rotations", "posture_crossfade", "allow_approved_fallback",
		"active_other_layers", "collapse_input",
	]:
		if ctx.has(v2_key):
			return true
	var clean: String = action_id.strip_edges().to_lower()
	return _V2_EXPLICIT_ACTIVITY_IDS.has(clean)


func _build_v2_context_from_cue(cue: Dictionary) -> Dictionary:
	var ctx: Dictionary = {}
	for k_v: Variant in cue.keys():
		var k: String = str(k_v)
		if k != "primitive" and k != "activity":
			ctx[k] = cue[k_v]
	return ctx


func _resolve_v2_topology_id(profile_or_family: String = "") -> String:
	var key: String = profile_or_family.strip_edges().to_lower()
	if not key.is_empty():
		if _v2_species_by_id.has(key):
			return str((_v2_species_by_id[key] as Dictionary).get("topology", "humanoid")).to_lower()
		if _v2_species_by_asset.has(key):
			return str((_v2_species_by_asset[key] as Dictionary).get("topology", "humanoid")).to_lower()
		if _v2_gait_by_id.has(key):
			return str((_v2_gait_by_id[key] as Dictionary).get("topology", "humanoid")).to_lower()
		if _v2_topologies.has(key):
			return key
	if not _v2_topology_id.is_empty() and _v2_topologies.has(_v2_topology_id):
		return _v2_topology_id
	var arch_l: String = _archetype.strip_edges().to_lower()
	if arch_l in ["avian", "avian_winged", "avian_percher_and_raptor"]:
		return "avian"
	if arch_l in ["winged_drake", "draconic_winged_apex"]:
		return "winged_drake"
	if arch_l in ["serpentine", "serpentine_limbless"]:
		return "serpentine"
	if arch_l in ["aquatic", "aquatic_swimmer"]:
		return "aquatic"
	if arch_l in ["crustacean_arachnid", "arachnid", "arachnid_multileg"]:
		return "arachnid"
	if arch_l in ["slime_elemental", "floating_ethereal", "amorphous_slime"]:
		return "slime_amorphous"
	if arch_l in ["quadruped", "ungulate_quadruped"]:
		return "ruminant"
	return "humanoid"


func _evaluate_motion_v2_core(
	action_id: String,
	sim_time_sec: float,
	context: Dictionary = {},
	apply_to_rig: bool = true
) -> Dictionary:
	if not _v2_program_loaded:
		load_motion_program_v2("res://data/motion_library/motion_program.v2.json")
	if _v2_ik == null:
		_v2_ik = _ContactIkScript.new()
	if _v2_frame_applier == null:
		_v2_frame_applier = _MotionFrameApplierScript.new()

	var clean_action: String = action_id.strip_edges().to_lower()
	if clean_action.is_empty():
		clean_action = "idle"
	var eff_time: float = maxf(0.0, sim_time_sec)
	var sim_ms: int = int(round(eff_time * 1000.0))
	var seed_val: int = int(context.get("variant_seed", _variant_seed))

	# Resolve authoritative species profile & topology directly from motion_program.v2.json
	var req_profile: String = str(context.get("profile_id", _v2_profile_id if not _v2_profile_id.is_empty() else _family_id))
	var species_profile: Dictionary = resolve_species_profile_v2(req_profile)
	var topology_id: String = str(context.get("topology", "")).strip_edges().to_lower()
	if topology_id.is_empty():
		if not species_profile.is_empty():
			topology_id = str(species_profile.get("topology", "humanoid")).to_lower()
		else:
			topology_id = _resolve_v2_topology_id(req_profile)
	var topo_spec: Dictionary = _v2_topologies.get(topology_id, {}) as Dictionary

	var body_scale_id: String = str(context.get("body_scale", "standard")).strip_edges().to_lower()
	var body_scale_profile: Dictionary = _v2_body_scales_by_id.get(body_scale_id, _v2_body_scales_by_id.get("standard", {})) as Dictionary

	# Ensure immutable bind pose exists (uses bound Skeleton3D / hierarchical Node3D, or builds synthetic from JSON)
	var pose_obj: SkeletonPose = _ensure_v2_pose_for_eval(species_profile, topology_id, body_scale_profile)

	var actor_world_pos: Vector3 = _SkeletonPoseScript.vec3_from_variant(context.get("actor_world_pos", Vector3.ZERO), Vector3.ZERO)
	var actor_world_rot: Quaternion = _SkeletonPoseScript.xyzw_to_quat(context.get("actor_world_rot", Quaternion.IDENTITY))

	var stage_log: Array[String] = []
	var active_layers: Array[String] = []
	var suppressed_layers: Array[String] = []
	var events: Array[Dictionary] = []

	# ------------------------------------------------------------------------
	# Stage 1: Read Immutable Bind Pose (zero mutation of bind pose across frames!)
	# ------------------------------------------------------------------------
	var root_delta_m := Vector3.ZERO
	var local_rotations: Array[Quaternion] = pose_obj.immutable_bind_rotations()
	stage_log.append("read_immutable_bind_pose")

	# Determine v2 evaluation mode: combat, posture/rest/collapse/death, gait, or idle
	var combat_token: String = str(context.get("combat_set", clean_action)).strip_edges().to_lower()
	var equipment: Dictionary = context.get("equipment", {}) as Dictionary
	var is_combat_req: bool = context.has("combat_set") or _v2_combat_by_id.has(combat_token) or _v2_combat_by_token.has(combat_token)
	var is_gait_req: bool = (not is_combat_req) and (_v2_is_gait_action(clean_action) or context.has("gait_mode"))
	var is_posture_req: bool = (not is_combat_req) and (not is_gait_req) and _v2_is_posture_action(clean_action, context)

	var base_eval: Dictionary = {}
	var combat_eval: Dictionary = {}
	var avian_solution: Dictionary = {}
	var gait_diagnostics: Dictionary = {}
	var eval_contacts: Array[Dictionary] = []
	var resolved_activity_id: String = clean_action
	var allow_pelvis_drop: bool = bool(context.get("allow_pelvis_drop", true))
	var run_external_ik: bool = false

	# ------------------------------------------------------------------------
	# Stage 2: Sample Base Locomotion or Posture (from motion_program.v2.json)
	# ------------------------------------------------------------------------
	if is_posture_req:
		base_eval = _v2_evaluate_posture(species_profile, topology_id, clean_action, sim_ms, eff_time, seed_val, context, pose_obj)
		if not bool(base_eval.get("ok", false)):
			return _v2_reject_result(base_eval, clean_action, topology_id, sim_ms)
		resolved_activity_id = str(base_eval.get("activity_id", clean_action))
		root_delta_m = base_eval.get("root_delta_m", Vector3.ZERO) as Vector3
		_v2_apply_euler_deltas_to_rotations(pose_obj, local_rotations, base_eval.get("bone_eulers_rad", {}) as Dictionary, 1.0)
		if base_eval.has("avian_solution") and base_eval["avian_solution"] is Dictionary:
			avian_solution = base_eval["avian_solution"] as Dictionary
		for c_item: Variant in base_eval.get("contacts", []) as Array:
			if c_item is Dictionary:
				eval_contacts.append((c_item as Dictionary).duplicate(true))
		for sl_v: Variant in base_eval.get("suppressed_layers", []) as Array:
			var sl_s: String = str(sl_v)
			if not suppressed_layers.has(sl_s):
				suppressed_layers.append(sl_s)
		if not active_layers.has("posture_rest"):
			active_layers.append("posture_rest")
		if base_eval.has("event"):
			events.append(base_eval["event"] as Dictionary)
	elif is_gait_req or (is_combat_req and context.has("base_locomotion")):
		var gait_action: String = str(context.get("base_locomotion", clean_action)).strip_edges().to_lower()
		base_eval = _v2_evaluate_gait(species_profile, topology_id, gait_action, eff_time, context)
		if not bool(base_eval.get("ok", false)):
			return _v2_reject_result(base_eval, gait_action, topology_id, sim_ms)
		resolved_activity_id = str(base_eval.get("activity_id", gait_action))
		root_delta_m = base_eval.get("root_delta_m", Vector3.ZERO) as Vector3
		_v2_apply_euler_deltas_to_rotations(pose_obj, local_rotations, base_eval.get("bone_eulers_rad", {}) as Dictionary, 1.0)
		gait_diagnostics = base_eval.get("gait_diagnostics", {}) as Dictionary
		for c_item: Variant in base_eval.get("contacts", []) as Array:
			if c_item is Dictionary:
				eval_contacts.append((c_item as Dictionary).duplicate(true))
		if not active_layers.has("base_locomotion"):
			active_layers.append("base_locomotion")
	else:
		# Idle or generic activity validation against activityMapping
		if _v2_activities.has(clean_action):
			var act_rule: Dictionary = _v2_activities[clean_action] as Dictionary
			var forbidden_topos: Array = act_rule.get("forbiddenTopologies", []) as Array
			var allowed_topos: Array = act_rule.get("allowedTopologies", []) as Array
			if forbidden_topos.has(topology_id) or (not allowed_topos.is_empty() and not allowed_topos.has(topology_id)):
				return _v2_reject_result({
					"ok": false,
					"reject_reason": "TopologyNotAllowed",
					"detail": "Activity '%s' is not allowed for topology '%s'" % [clean_action, topology_id],
				}, clean_action, topology_id, sim_ms)
		if not active_layers.has("base_locomotion"):
			active_layers.append("base_locomotion")
	stage_log.append("sample_base_locomotion_or_posture")

	# ------------------------------------------------------------------------
	# Stage 3: Posture Transition & Crossfade (strictly BEFORE Stage 6 IK/ROM!)
	# ------------------------------------------------------------------------
	var crossfade_cfg: Variant = context.get("posture_crossfade", null)
	if crossfade_cfg is Dictionary and not (crossfade_cfg as Dictionary).is_empty():
		var cf: Dictionary = crossfade_cfg as Dictionary
		var cf_alpha: float = clampf(float(cf.get("alpha", 1.0)), 0.0, 1.0)
		var w_cf: float = _smooth01(cf_alpha)
		var from_rots: Variant = cf.get("from_rotations", [])
		if from_rots is Array and (from_rots as Array).size() == local_rotations.size():
			var farr: Array = from_rots as Array
			for i: int in range(local_rotations.size()):
				var b_rec: Dictionary = pose_obj.get_bind_bone(i)
				if _SkeletonPoseScript.is_facial_bone(str(b_rec["name"])) or _SkeletonPoseScript.is_facial_bone(str(b_rec["canonical_name"])):
					continue
				var fq: Quaternion = _SkeletonPoseScript.xyzw_to_quat(farr[i])
				local_rotations[i] = _SkeletonPoseScript.quat_slerp_shortest(fq, local_rotations[i], w_cf)
		var from_root: Vector3 = _SkeletonPoseScript.vec3_from_variant(cf.get("from_root_delta_m", Vector3.ZERO), Vector3.ZERO)
		root_delta_m = from_root.lerp(root_delta_m, w_cf)
	_v2_last_pre_ik_snapshot = {
		"local_rotations": local_rotations.duplicate(),
		"root_delta_m": root_delta_m,
	}
	stage_log.append("posture_transition_and_crossfade")

	# ------------------------------------------------------------------------
	# Stage 4: Upper-Body / Full-Body Weapon & Magic Combat Override
	# ------------------------------------------------------------------------
	var combat_secondary_grip_contact: Dictionary = {}
	if is_combat_req:
		combat_eval = _v2_evaluate_combat(
			combat_token,
			topology_id,
			body_scale_profile,
			sim_ms,
			context,
			pose_obj,
			root_delta_m,
			local_rotations,
			actor_world_pos,
			actor_world_rot
		)
		if not bool(combat_eval.get("ok", false)):
			return _v2_reject_result(combat_eval, combat_token, topology_id, sim_ms)
		resolved_activity_id = str(combat_eval.get("activity_id", combat_token))
		var combat_layer_id: String = str(combat_eval.get("layer_id", "upper_combat_weapon"))
		if not active_layers.has(combat_layer_id):
			active_layers.append(combat_layer_id)
		if combat_eval.has("secondary_grip_contact") and combat_eval["secondary_grip_contact"] is Dictionary and not (combat_eval["secondary_grip_contact"] as Dictionary).is_empty():
			combat_secondary_grip_contact = combat_eval["secondary_grip_contact"] as Dictionary
			eval_contacts.append(combat_secondary_grip_contact.duplicate(true))
		for ev_v: Variant in combat_eval.get("events", []) as Array:
			if ev_v is Dictionary:
				events.append(ev_v as Dictionary)
	stage_log.append("upper_body_combat_and_equipment_override")

	# ------------------------------------------------------------------------
	# Stage 5: Additive Breath, Head Look-At, Ear, and Tail Overlay
	# (Strictly suppressed when `additive_breath_recoil` is in `suppressed_layers`!)
	# ------------------------------------------------------------------------
	var additive_suppressed: bool = suppressed_layers.has("additive_breath_recoil")
	if not additive_suppressed:
		var additive_in: Variant = context.get("additive", null)
		if additive_in is Dictionary and not (additive_in as Dictionary).is_empty():
			_v2_apply_additive_overlay(pose_obj, local_rotations, additive_in as Dictionary)
			if not active_layers.has("additive_breath_recoil"):
				active_layers.append("additive_breath_recoil")
		elif not is_posture_req and not is_gait_req and not is_combat_req:
			# Grounded idle breath strictly on unloaded torso/chest/head (ZERO leg jitter!)
			var breath_w: float = sin(eff_time * TAU * _breath_hz)
			var idle_add: Dictionary = {
				"torso": Vector3(0.018 * breath_w, 0.0, 0.0),
				"chest": Vector3(0.018 * breath_w, 0.0, 0.0),
				"head": Vector3(0.014 * breath_w, 0.0, 0.0),
			}
			_v2_apply_additive_overlay(pose_obj, local_rotations, idle_add)
			if not active_layers.has("additive_breath_recoil"):
				active_layers.append("additive_breath_recoil")
	stage_log.append("additive_breath_head_look_ear_tail")

	# ------------------------------------------------------------------------
	# Stage 6: Joint ROM Clamping & Contact IK Joint Solve
	# ------------------------------------------------------------------------
	var rom_limits: Dictionary = _v2_build_rom_limits_for_rig(pose_obj, topology_id, species_profile, is_combat_req)
	var explicit_contacts_raw: Variant = context.get("contacts", null)
	var ik_input_contacts: Array = []
	if explicit_contacts_raw is Array and not (explicit_contacts_raw as Array).is_empty():
		ik_input_contacts = (explicit_contacts_raw as Array).duplicate(true)
		run_external_ik = true

	var ik_summary: Dictionary = _v2_ik.solve_contacts_and_rom_v2(
		pose_obj,
		rom_limits,
		topo_spec,
		ik_input_contacts,
		actor_world_pos,
		actor_world_rot,
		root_delta_m,
		local_rotations,
		allow_pelvis_drop
	)
	root_delta_m = ik_summary.get("root_delta_m", root_delta_m) as Vector3
	var rom_clamped_bones: Array = (ik_summary.get("rom_clamped_bones", []) as Array).duplicate()

	# Stage 6b: Solve two-hand weapon / bowstring secondary grip IK AFTER base ROM clamp
	# (mirrors Rust combat.rs: spherical shoulder IK solved post-base-ROM with elbow clamped <= 0).
	if not combat_eval.is_empty() and bool(combat_eval.get("has_secondary_grip_ik_request", false)):
		var sec_res_ik: Dictionary = _v2_solve_combat_secondary_grip_ik_stage6(
			combat_eval,
			body_scale_profile,
			pose_obj,
			root_delta_m,
			local_rotations,
			actor_world_pos,
			actor_world_rot
		)
		if bool(sec_res_ik.get("ok", false)):
			combat_secondary_grip_contact = sec_res_ik.get("contact", {}) as Dictionary
			combat_eval["secondary_grip_contact"] = combat_secondary_grip_contact
			combat_eval["secondary_grip_residual_m"] = float(sec_res_ik.get("residual_m", 0.0))
			if not combat_secondary_grip_contact.is_empty():
				var replaced_sec: bool = false
				for ec_j: int in range(eval_contacts.size()):
					if str(eval_contacts[ec_j].get("kind", "")) == "offhand_grip":
						eval_contacts[ec_j] = combat_secondary_grip_contact.duplicate(true)
						replaced_sec = true
						break
				if not replaced_sec:
					eval_contacts.append(combat_secondary_grip_contact.duplicate(true))
	if not avian_solution.is_empty():
		for rb_v: Variant in avian_solution.get("rom_clamped_bones", []) as Array:
			if not rom_clamped_bones.has(str(rb_v)):
				rom_clamped_bones.append(str(rb_v))
	if not combat_eval.is_empty():
		for cb_v: Variant in combat_eval.get("rom_clamped_bones", []) as Array:
			if not rom_clamped_bones.has(str(cb_v)):
				rom_clamped_bones.append(str(cb_v))

	if run_external_ik:
		if not active_layers.has("ik_contact_constraint"):
			active_layers.append("ik_contact_constraint")
		eval_contacts.clear()
		for c_v: Variant in ik_summary.get("contacts", []) as Array:
			if c_v is Dictionary:
				eval_contacts.append(c_v as Dictionary)
		if not bool(ik_summary.get("ok", true)) and bool(context.get("strict_contacts", true)):
			return _v2_reject_result({
				"ok": false,
				"reject_reason": str(ik_summary.get("reason", "GroundContactToleranceExceeded")),
				"support_status": str(ik_summary.get("support_status", "unreachable")),
				"max_contact_residual_m": float(ik_summary.get("max_contact_residual_m", 0.0)),
				"rejected_reasons": ik_summary.get("rejected_reasons", []),
			}, resolved_activity_id, topology_id, sim_ms)
	elif not eval_contacts.is_empty() and not active_layers.has("ik_contact_constraint"):
		active_layers.append("ik_contact_constraint")
	stage_log.append("joint_rom_and_contact_ik_joint_solve")

	# ------------------------------------------------------------------------
	# Stage 7: Forward Kinematics Revalidation (post-ROM residuals & inversions)
	# ------------------------------------------------------------------------
	var fk_post: Dictionary = pose_obj.compute_fk(root_delta_m, local_rotations, actor_world_pos, actor_world_rot)
	var reval_contacts: Array = []
	if run_external_ik:
		reval_contacts = ik_input_contacts
	else:
		# For avian rest, pass avian foot/belly contacts with sole_local_offset_m when rig matches species geometry.
		if not avian_solution.is_empty():
			for ac_v: Variant in eval_contacts:
				if ac_v is Dictionary:
					var ac: Dictionary = (ac_v as Dictionary).duplicate(true)
					# Align belly_keel sole offset to bound rig's torso rest height when rig differs
					if str(ac.get("contact_id", "")) == "belly_keel":
						var t_slot: int = pose_obj.find_bone_slot("torso")
						var bm_av: Dictionary = species_profile.get("bodyMetrics", {}) as Dictionary
						if t_slot >= 0 and pose_obj.bind_world_state.has("positions"):
							var t_bind_pos: Vector3 = (pose_obj.bind_world_state["positions"] as Array)[t_slot] as Vector3
							var keel_rest := Vector3(0.0, float(bm_av.get("bellyKeelRestYM", t_bind_pos.y)), float(bm_av.get("bellyKeelRestZM", t_bind_pos.z)))
							ac["sole_local_offset_m"] = keel_rest - t_bind_pos
					reval_contacts.append(ac)
		else:
			reval_contacts = []
	var fk_reval: Dictionary = pose_obj.revalidate_fk_and_inversions(fk_post, local_rotations, topo_spec, reval_contacts)

	var max_contact_residual_m: float = float(fk_reval.get("max_contact_residual_m", 0.0))
	if run_external_ik:
		max_contact_residual_m = maxf(max_contact_residual_m, float(ik_summary.get("max_contact_residual_m", 0.0)))
	elif not avian_solution.is_empty():
		max_contact_residual_m = maxf(float(avian_solution.get("max_contact_residual_m", 0.0)), max_contact_residual_m)
	elif not eval_contacts.is_empty():
		for ec: Dictionary in eval_contacts:
			max_contact_residual_m = maxf(max_contact_residual_m, float(ec.get("residual_m", 0.0)))

	# Re-measure combat secondary grip world position honestly from post-ROM Stage 7 FK!
	if not combat_eval.is_empty() and not combat_secondary_grip_contact.is_empty():
		var off_hand_b: String = str(combat_secondary_grip_contact.get("bone_name", "hand.L"))
		var off_slot: int = pose_obj.find_bone_slot(off_hand_b)
		var grip_len: float = float(body_scale_profile.get("handGripLenM", 0.07))
		var tgt_w: Vector3 = _SkeletonPoseScript.vec3_from_variant(combat_secondary_grip_contact.get("target_world_m", Vector3.ZERO))
		if off_slot >= 0:
			var h_pos: Vector3 = (fk_post["positions"] as Array)[off_slot] as Vector3
			var h_rot: Quaternion = (fk_post["rotations"] as Array)[off_slot] as Quaternion
			var solved_grip_w: Vector3 = h_pos + (h_rot * Vector3(0.0, -grip_len, 0.0))
			var sec_res: float = solved_grip_w.distance_to(tgt_w)
			combat_eval["secondary_grip_solved_world_m"] = solved_grip_w
			combat_eval["secondary_grip_residual_m"] = sec_res
			max_contact_residual_m = maxf(max_contact_residual_m, sec_res)
			for ec_i: int in range(eval_contacts.size()):
				if str(eval_contacts[ec_i].get("bone_name", "")) == off_hand_b:
					eval_contacts[ec_i]["solved_world_m"] = solved_grip_w
					eval_contacts[ec_i]["residual_m"] = sec_res

	var inversion_detected: bool = bool(fk_reval.get("inversion_detected", false))
	if not avian_solution.is_empty() and bool(avian_solution.get("inversion_detected", false)):
		inversion_detected = true
	if not combat_eval.is_empty() and bool(combat_eval.get("inversion_detected", false)):
		inversion_detected = true
	stage_log.append("forward_kinematics_revalidation")

	# ------------------------------------------------------------------------
	# Stage 8: Face and Eye Expression Independent Channel (STRICT bone-mask isolation!)
	# ------------------------------------------------------------------------
	var facial_rotations: Dictionary = {}
	var facial_raw: Variant = context.get("facial_rotations", null)
	if facial_raw is Dictionary:
		facial_rotations = (facial_raw as Dictionary).duplicate(true)
	var is_terminal_state: bool = bool(base_eval.get("is_terminal", false))
	var eye_prim: String = "sleep" if (is_posture_req and str(context.get("rest_intent", "")).to_lower() == "sleep") else clean_action
	if is_terminal_state:
		eye_prim = "sleep"
	var eye_state: Dictionary = _evaluate_eye_state(
		_v2_profile_id if not _v2_profile_id.is_empty() else _family_id,
		eye_prim,
		float(context.get("ambient_light", _ambient_light)),
		float(context.get("alertness", _alertness)),
		eff_time,
		seed_val
	)
	if is_terminal_state:
		eye_state["blink_closed"] = 1.0
		eye_state["mood"] = "terminal"
	if not facial_rotations.is_empty() and not active_layers.has("face_eye_expression"):
		active_layers.append("face_eye_expression")
	_last_eye_state = eye_state
	if apply_to_rig:
		_apply_eye_state_to_materials(eye_state)
	stage_log.append("face_eye_expression_independent_channel")

	# ------------------------------------------------------------------------
	# Stage 9: Single Atomic Commit via MotionFrameApplier
	# ------------------------------------------------------------------------
	var bone_names: PackedStringArray = pose_obj.get_bone_names()
	var local_rot_xyzw: Array = []
	local_rot_xyzw.resize(local_rotations.size())
	var bone_eulers_out: Dictionary = {}
	var canonical_eulers_out: Dictionary = {}
	for i: int in range(local_rotations.size()):
		var b_rec: Dictionary = pose_obj.get_bind_bone(i)
		var bn: String = str(b_rec["name"])
		var cn: String = str(b_rec["canonical_name"])
		var bind_q: Quaternion = b_rec["bind_local_rot"] as Quaternion
		local_rot_xyzw[i] = _SkeletonPoseScript.quat_to_xyzw(local_rotations[i])
		var dq: Quaternion = _SkeletonPoseScript.normalize_quat_canonical(bind_q.inverse() * local_rotations[i])
		var deul: Vector3 = _SkeletonPoseScript.quat_to_euler_xyz(dq)
		bone_eulers_out[bn] = deul
		if not cn.is_empty():
			canonical_eulers_out[cn] = deul
		else:
			canonical_eulers_out[bn] = deul

	var applier_frame: Dictionary = {
		"schema_version": 2,
		"sim_ms": sim_ms,
		"topology": topology_id,
		"joint_aliases": _v2_joint_aliases,
		"root_delta_m": root_delta_m,
		"bone_names": bone_names,
		"local_rotations": local_rotations,
		"rotations_are_deltas": false,
		"facial_rotations": facial_rotations,
		"facial_rotations_are_deltas": bool(context.get("facial_rotations_are_deltas", true)),
		"apply_root_to_actor_node": bool(context.get("apply_root_to_actor_node", false)),
	}

	var commit_receipt: Dictionary = {}
	if apply_to_rig:
		commit_receipt = _v2_frame_applier.apply_pose_frame(pose_obj, applier_frame, pose_obj)
		if not bool(commit_receipt.get("ok", false)):
			return _v2_reject_result({
				"ok": false,
				"reject_reason": str(commit_receipt.get("reason", "CommitFailed")),
				"detail": str(commit_receipt.get("detail", "")),
			}, resolved_activity_id, topology_id, sim_ms)
		_applied_bone_eulers = (commit_receipt.get("applied_eulers_rad", bone_eulers_out) as Dictionary).duplicate(true)
		bone_eulers_out = _applied_bone_eulers.duplicate(true)
		for i_c: int in range(pose_obj.get_bone_count()):
			var b_c: Dictionary = pose_obj.get_bind_bone(i_c)
			var bn_c: String = str(b_c["name"])
			var cn_c: String = str(b_c["canonical_name"])
			if bone_eulers_out.has(bn_c):
				canonical_eulers_out[cn_c if not cn_c.is_empty() else bn_c] = bone_eulers_out[bn_c]
	else:
		# Still enforce Stage 8 bone-mask isolation on read-only samples!
		for fk_v: Variant in facial_rotations.keys():
			var fk_s: String = str(fk_v)
			var fslot: int = pose_obj.find_bone_slot(fk_s)
			var fcanon: String = str(pose_obj.get_bind_bone(fslot)["canonical_name"]) if fslot >= 0 else fk_s
			if not _MotionFrameApplierScript.is_facial_channel_bone(fk_s) and not _MotionFrameApplierScript.is_facial_channel_bone(fcanon):
				return _v2_reject_result({
					"ok": false,
					"reject_reason": "PostConstraintWriteViolation",
					"detail": "Stage 8 facial channel attempted to write unauthorized non-facial bone '%s'" % fk_s,
				}, resolved_activity_id, topology_id, sim_ms)
		commit_receipt = {
			"ok": true,
			"commit_count": 0,
			"target_mode": pose_obj.rig_kind,
			"path_mode": pose_obj.path_mode,
			"non_facial_untouched_by_stage8": true,
		}
	stage_log.append("single_commit_final_skeleton")

	# ------------------------------------------------------------------------
	# Stage 10: Secondary Cloth, Garment, and Weapon Socket Follow (Read-Only!)
	# ------------------------------------------------------------------------
	var fk_committed: Dictionary = pose_obj.compute_fk(root_delta_m, local_rotations, actor_world_pos, actor_world_rot)
	var secondary_follows: Dictionary = _v2_compute_secondary_follows(pose_obj, fk_committed, combat_eval, body_scale_profile)
	stage_log.append("secondary_cloth_garment_weapon_follow")

	var commit_order_verified: bool = (stage_log.size() == _V2_COMMIT_ORDER_CANONICAL.size())
	if commit_order_verified:
		for si: int in range(stage_log.size()):
			if stage_log[si] != _V2_COMMIT_ORDER_CANONICAL[si]:
				commit_order_verified = false
				break

	var out_frame: Dictionary = {
		"ok": not inversion_detected,
		"reject_reason": "JointInversionDetected" if inversion_detected else "",
		"schema_version": 2,
		"program_digest": _v2_program_digest,
		"sim_ms": sim_ms,
		"sim_time_sec": eff_time,
		"profile_id": str(species_profile.get("speciesId", _v2_profile_id)),
		"topology": topology_id,
		"rig_kind": pose_obj.rig_kind,
		"path_mode": pose_obj.path_mode,
		"resolved_activity": resolved_activity_id,
		"root_delta_m": root_delta_m,
		"root_offset": root_delta_m,
		"bone_names": bone_names,
		"local_rotations": local_rot_xyzw,
		"bone_rotations": bone_eulers_out,
		"canonical_bone_rotations": canonical_eulers_out,
		"contacts": eval_contacts,
		"events": events,
		"eye_state": eye_state,
		"secondary_follows": secondary_follows,
		"commit_receipt": commit_receipt,
		"avian_solution": avian_solution,
		"gait_diagnostics": gait_diagnostics,
		"combat_diagnostics": combat_eval,
		"posture_diagnostics": {
			"profile_id": str(base_eval.get("posture_profile_id", "")),
			"is_voluntary_rest": bool(base_eval.get("is_voluntary_rest", false)),
			"is_terminal": is_terminal_state,
			"suppressed_layers": suppressed_layers,
		},
		"diagnostics": {
			"resolved_activity": resolved_activity_id,
			"resolved_topology": topology_id,
			"active_layers": active_layers,
			"suppressed_layers": suppressed_layers,
			"executed_stages": stage_log,
			"rom_clamped_bones": rom_clamped_bones,
			"max_contact_residual_m": max_contact_residual_m,
			"pelvis_drop_m": float(ik_summary.get("pelvis_drop_m", 0.0)),
			"soft_damped_contacts": ik_summary.get("soft_damped_contacts", []),
			"inversion_detected": inversion_detected,
			"inversions": fk_reval.get("inversions", []),
			"fk_revalidated": bool(fk_reval.get("fk_revalidated", true)),
			"commit_order_verified": commit_order_verified,
		},
	}
	_v2_last_frame = out_frame
	return out_frame


func _v2_reject_result(err: Dictionary, action_id: String, topology_id: String, sim_ms: int) -> Dictionary:
	return {
		"ok": false,
		"reject_reason": str(err.get("reject_reason", err.get("reason", "CapabilityRejected"))),
		"detail": str(err.get("detail", "")),
		"approved_fallback": str(err.get("approved_fallback", "")),
		"support_status": str(err.get("support_status", "")),
		"max_contact_residual_m": float(err.get("max_contact_residual_m", 0.0)),
		"rejected_reasons": err.get("rejected_reasons", []),
		"schema_version": 2,
		"sim_ms": sim_ms,
		"resolved_activity": action_id,
		"topology": topology_id,
	}


# ============================================================================
# Motion v2 Synthetic Bind Pose Builder (when no scene rig is bound yet)
# ============================================================================

func _ensure_v2_pose_for_eval(
	species_profile: Dictionary,
	topology_id: String,
	body_scale_profile: Dictionary
) -> SkeletonPose:
	if _v2_pose != null and _v2_pose.is_captured():
		return _v2_pose
	var synth: SkeletonPose = _SkeletonPoseScript.new()
	var hier_bones: Array[Dictionary] = []
	if topology_id == "humanoid":
		var p_h: float = float(body_scale_profile.get("pelvisHeightM", 0.92))
		var t_h: float = float(body_scale_profile.get("torsoHeightM", 0.56))
		var s_w: float = float(body_scale_profile.get("shoulderWidthM", 0.42))
		var h_sc: float = float(body_scale_profile.get("heightScale", 1.0))
		var ua: float = float(body_scale_profile.get("upperArmLenM", 0.30))
		var fa: float = float(body_scale_profile.get("forearmLenM", 0.27))
		var half_sw: float = 0.5 * s_w
		var hip_x: float = 0.28 * s_w
		var thigh_l: float = 0.48 * p_h
		var shin_l: float = 0.46 * p_h
		var spec_rows: Array = [
			["root", "", Vector3.ZERO],
			["pelvis", "root", Vector3(0.0, p_h, 0.0)],
			["spine", "pelvis", Vector3(0.0, 0.36 * t_h, 0.0)],
			["chest", "spine", Vector3(0.0, 0.44 * t_h, 0.0)],
			["neck", "chest", Vector3(0.0, 0.24 * t_h, 0.0)],
			["head", "neck", Vector3(0.0, 0.14 * h_sc, 0.0)],
			["jaw", "head", Vector3(0.0, -0.04, 0.06)],
			["eyelid.L", "head", Vector3(-0.03, 0.03, 0.08)],
			["eyelid.R", "head", Vector3(0.03, 0.03, 0.08)],
			["brow.L", "head", Vector3(-0.03, 0.05, 0.08)],
			["brow.R", "head", Vector3(0.03, 0.05, 0.08)],
			["shoulder.L", "chest", Vector3(-0.55 * half_sw, 0.18 * t_h, 0.0)],
			["upperArm.L", "shoulder.L", Vector3(-0.45 * half_sw, 0.0, 0.0)],
			["forearm.L", "upperArm.L", Vector3(0.0, -ua, 0.0)],
			["hand.L", "forearm.L", Vector3(0.0, -fa, 0.0)],
			["shoulder.R", "chest", Vector3(0.55 * half_sw, 0.18 * t_h, 0.0)],
			["upperArm.R", "shoulder.R", Vector3(0.45 * half_sw, 0.0, 0.0)],
			["forearm.R", "upperArm.R", Vector3(0.0, -ua, 0.0)],
			["hand.R", "forearm.R", Vector3(0.0, -fa, 0.0)],
			["thigh.L", "pelvis", Vector3(-hip_x, 0.0, 0.0)],
			["shin.L", "thigh.L", Vector3(0.0, -thigh_l, 0.0)],
			["foot.L", "shin.L", Vector3(0.0, -shin_l, 0.0)],
			["thigh.R", "pelvis", Vector3(hip_x, 0.0, 0.0)],
			["shin.R", "thigh.R", Vector3(0.0, -thigh_l, 0.0)],
			["foot.R", "shin.R", Vector3(0.0, -shin_l, 0.0)],
		]
		for row_v: Variant in spec_rows:
			var row: Array = row_v as Array
			hier_bones.append({"name": str(row[0]), "parent_name": str(row[1]), "transform": Transform3D(Basis.IDENTITY, row[2] as Vector3), "skeleton_bone_idx": -1, "node_ref": null})
	else:
		var bm: Dictionary = species_profile.get("bodyMetrics", {}) as Dictionary
		var keel_y: float = float(bm.get("bellyKeelRestYM", 0.25))
		var keel_z: float = float(bm.get("bellyKeelRestZM", 0.0))
		hier_bones.append({"name": "pelvis", "parent_name": "", "transform": Transform3D(Basis.IDENTITY, Vector3(0.0, keel_y, keel_z)), "skeleton_bone_idx": -1, "node_ref": null})
		hier_bones.append({"name": "spine", "parent_name": "pelvis", "transform": Transform3D(Basis.IDENTITY, Vector3(0.0, 0.0, 0.0)), "skeleton_bone_idx": -1, "node_ref": null})
		hier_bones.append({"name": "torso", "parent_name": "pelvis", "transform": Transform3D(Basis.IDENTITY, Vector3.ZERO), "skeleton_bone_idx": -1, "node_ref": null})
		var nc: Dictionary = species_profile.get("neckChain", {}) as Dictionary
		var prev_n: String = "torso"
		for nb_v: Variant in nc.get("bones", ["neck"]) as Array:
			var nbn: String = str(nb_v)
			hier_bones.append({"name": nbn, "parent_name": prev_n, "transform": Transform3D(Basis.IDENTITY, Vector3(0.0, 0.08, 0.04)), "skeleton_bone_idx": -1, "node_ref": null})
			prev_n = nbn
		hier_bones.append({"name": "head", "parent_name": prev_n, "transform": Transform3D(Basis.IDENTITY, Vector3(0.0, 0.06, 0.04)), "skeleton_bone_idx": -1, "node_ref": null})
		hier_bones.append({"name": "jaw", "parent_name": "head", "transform": Transform3D(Basis.IDENTITY, Vector3(0.0, -0.02, 0.04)), "skeleton_bone_idx": -1, "node_ref": null})
		for lc_v: Variant in species_profile.get("limbChains", []) as Array:
			if lc_v is Dictionary:
				var lc: Dictionary = lc_v as Dictionary
				var lb: Array = lc.get("bones", []) as Array
				var hip_p: Vector3 = _SkeletonPoseScript.vec3_from_variant(lc.get("hipRestLocalM", Vector3(0.0, keel_y, 0.0)))
				var knee_p: Vector3 = _SkeletonPoseScript.vec3_from_variant(lc.get("kneeRestLocalM", Vector3(0.0, keel_y * 0.5, 0.0)))
				var ankle_p: Vector3 = _SkeletonPoseScript.vec3_from_variant(lc.get("ankleRestLocalM", Vector3(0.0, 0.05, 0.0)))
				if lb.size() >= 1:
					hier_bones.append({"name": str(lb[0]), "parent_name": "pelvis", "transform": Transform3D(Basis.IDENTITY, hip_p - Vector3(0.0, keel_y, keel_z)), "skeleton_bone_idx": -1, "node_ref": null})
				if lb.size() >= 2:
					hier_bones.append({"name": str(lb[1]), "parent_name": str(lb[0]), "transform": Transform3D(Basis.IDENTITY, knee_p - hip_p), "skeleton_bone_idx": -1, "node_ref": null})
				if lb.size() >= 3:
					hier_bones.append({"name": str(lb[2]), "parent_name": str(lb[1]), "transform": Transform3D(Basis.IDENTITY, ankle_p - knee_p), "skeleton_bone_idx": -1, "node_ref": null})
		var traits: Dictionary = species_profile.get("specialTraits", {}) as Dictionary
		if bool(traits.get("hasWings", false)):
			hier_bones.append({"name": "wing_L_shoulder", "parent_name": "torso", "transform": Transform3D(Basis.IDENTITY, Vector3(-0.1, 0.05, 0.0)), "skeleton_bone_idx": -1, "node_ref": null})
			hier_bones.append({"name": "wing_L_elbow", "parent_name": "wing_L_shoulder", "transform": Transform3D(Basis.IDENTITY, Vector3(-0.08, 0.0, -0.04)), "skeleton_bone_idx": -1, "node_ref": null})
			hier_bones.append({"name": "wing_R_shoulder", "parent_name": "torso", "transform": Transform3D(Basis.IDENTITY, Vector3(0.1, 0.05, 0.0)), "skeleton_bone_idx": -1, "node_ref": null})
			hier_bones.append({"name": "wing_R_elbow", "parent_name": "wing_R_shoulder", "transform": Transform3D(Basis.IDENTITY, Vector3(0.08, 0.0, -0.04)), "skeleton_bone_idx": -1, "node_ref": null})
		for tb: String in ["tail_0", "tail_1", "tail_2"]:
			hier_bones.append({"name": tb, "parent_name": "pelvis", "transform": Transform3D.IDENTITY, "skeleton_bone_idx": -1, "node_ref": null})
		for eb: String in ["ear_L", "ear_R"]:
			hier_bones.append({"name": eb, "parent_name": "head", "transform": Transform3D.IDENTITY, "skeleton_bone_idx": -1, "node_ref": null})

	synth.capture_bind_pose({"_hierarchical_bones": hier_bones}, topology_id, _v2_joint_aliases, _v2_global_alias_map, {}, str(get_instance_id()))
	return synth


# ============================================================================
# Motion v2 Posture / Rest / Collapse / Death Evaluator (from motion_program.v2.json)
# ============================================================================

func _v2_is_posture_action(action_id: String, ctx: Dictionary) -> bool:
	if _v2_postures_by_id.has(action_id):
		return true
	if ctx.has("rest_intent"):
		return true
	return action_id in [
		"rest", "doze", "sleep", "deep_sleep", "sit", "chair_sit", "bed_sleep", "lie_down",
		"head_tuck_perch_sleep", "perch_oneleg_sleep", "duck_water_rest", "ground_brood_rest",
		"avian_ground_rest", "head_tuck_sleep", "standing_doze", "equine_stay_sleep",
		"horse_standing_doze", "sheep_sternal_rest", "cattle_sternal_rest",
		"canid_curl_sleep", "curl_sleep_breath", "feline_loaf_rest", "swine_lateral_rest",
		"bear_den_rest", "collapse", "knockdown", "death",
	]


func _v2_is_gait_action(action_id: String) -> bool:
	return action_id in [
		"walk", "trot", "canter", "gallop", "bound", "run",
		"quadruped_walk", "quadruped_trot", "quadruped_canter",
		"quadruped_gallop_transverse", "quadruped_gallop_rotary",
		"avian_stride_walk", "humanoid_walk", "humanoid_run",
	]


func _v2_select_posture_profile_id(species_profile: Dictionary, action_id: String, intent: String, env: Dictionary) -> String:
	if intent == "death" or action_id == "death_terminal" or action_id == "death":
		return "death_terminal"
	if intent == "collapse" or action_id == "collapse_loss_of_support" or action_id == "collapse" or action_id == "knockdown":
		return "collapse_loss_of_support"
	if _v2_postures_by_id.has(action_id):
		return action_id
	match action_id:
		"sit", "chair_sit":
			return "humanoid_seated_rest"
		"bed_sleep", "lie_down":
			return "humanoid_bed_sleep"
		"head_tuck_perch_sleep", "perch_oneleg_sleep":
			return "avian_perch_sleep"
		"duck_water_rest":
			return "avian_water_float_rest"
		"ground_brood_rest", "avian_ground_rest", "head_tuck_sleep":
			return "avian_tucked_rest"
		"standing_doze", "equine_stay_sleep", "horse_standing_doze":
			return "equine_standing_rest"
		"sheep_sternal_rest", "cattle_sternal_rest":
			return "ruminant_sternal_rest"
		"canid_curl_sleep", "curl_sleep_breath", "feline_loaf_rest":
			return "canid_curled_rest"
		"swine_lateral_rest", "bear_den_rest":
			return "swine_bear_sternal_rest"

	var topo: String = str(species_profile.get("topology", "humanoid")).to_lower()
	var surf: String = str(env.get("surface", "land")).to_lower()
	if topo == "avian":
		if surf == "perch":
			var pid: Variant = species_profile.get("perchRestProfileId", null)
			return str(pid) if pid != null and not str(pid).is_empty() else "avian_perch_sleep"
		if surf == "water":
			var wid: Variant = species_profile.get("waterRestProfileId", null)
			return str(wid) if wid != null and not str(wid).is_empty() else "avian_water_float_rest"
		return str(species_profile.get("defaultRestProfileId", "avian_tucked_rest"))

	match intent:
		"doze":
			return str(species_profile.get("dozeProfileId", species_profile.get("defaultRestProfileId", "ruminant_sternal_rest")))
		"sleep":
			return str(species_profile.get("sleepProfileId", species_profile.get("defaultRestProfileId", "ruminant_sternal_rest")))
		_:
			return str(species_profile.get("defaultRestProfileId", "ruminant_sternal_rest"))


func _v2_anchor_present(anchor_name: String, env: Dictionary, pose_obj: SkeletonPose = null, posture_profile: Dictionary = {}) -> bool:
	# Environmental furniture / surface anchors MUST come explicitly from environment context.
	var avail: Variant = env.get("available_anchors", [])
	if avail is Array and (avail as Array).has(anchor_name):
		return true
	var targets: Variant = env.get("anchor_targets", [])
	if targets is Array:
		for t_v: Variant in targets as Array:
			if t_v is Dictionary and str((t_v as Dictionary).get("anchor_id", "")) == anchor_name:
				return true
	if anchor_name in ["seat", "back", "perch", "flat_bedding", "bedding"]:
		return false
	# Anatomical body support anchors (belly_keel, sternum, chest_belly, coil_base, etc.)
	# are inherently bound whenever the rig carries the declared support bone.
	if pose_obj != null and pose_obj.is_captured():
		for sup_v: Variant in posture_profile.get("supports", []) as Array:
			if sup_v is Dictionary and str((sup_v as Dictionary).get("id", "")) == anchor_name:
				var sup_bone: String = str((sup_v as Dictionary).get("bone", ""))
				if not sup_bone.is_empty() and pose_obj.has_bone(sup_bone):
					return true
		if anchor_name in ["belly_keel", "sternum", "chest_belly", "coil_base", "buoyancy_center", "abdomen_ventral", "base_membrane"]:
			return pose_obj.has_bone("torso") or pose_obj.has_bone("chest") or pose_obj.has_bone("pelvis")
	return false


func _v2_find_anchor_y(anchor_name: String, env: Dictionary, fallback_y: float) -> float:
	var targets: Variant = env.get("anchor_targets", [])
	if targets is Array:
		for t_v: Variant in targets as Array:
			if t_v is Dictionary and str((t_v as Dictionary).get("anchor_id", "")) == anchor_name:
				var p: Vector3 = _SkeletonPoseScript.vec3_from_variant((t_v as Dictionary).get("position_m", Vector3(0.0, fallback_y, 0.0)))
				return p.y
	if env.has(anchor_name + "_y_m"):
		return float(env[anchor_name + "_y_m"])
	return fallback_y


func _v2_check_posture_capability(species_profile: Dictionary, posture_profile: Dictionary, env: Dictionary, pose_obj: SkeletonPose = null) -> Dictionary:
	var pid: String = str(posture_profile.get("id", ""))
	var is_terminal: bool = bool(posture_profile.get("isTerminal", false))
	var is_voluntary: bool = bool(posture_profile.get("isVoluntaryRest", true))
	if is_terminal or not is_voluntary:
		return {"ok": true}

	var allowed: Array = species_profile.get("allowedRestProfiles", []) as Array
	var forbidden: Array = species_profile.get("forbiddenRestProfiles", []) as Array
	var fallbacks: Array = posture_profile.get("fallback", []) as Array
	var first_fb: String = str(fallbacks[0]) if not fallbacks.is_empty() else ""

	if forbidden.has(pid) or (not allowed.is_empty() and not allowed.has(pid)):
		return {
			"ok": false,
			"reject_reason": "TopologyNotAllowed",
			"detail": "Species '%s' forbids posture '%s'" % [str(species_profile.get("speciesId", "")), pid],
			"approved_fallback": first_fb,
		}

	var req_trait: Variant = posture_profile.get("requiresSpeciesTrait", null)
	if req_trait != null and not str(req_trait).is_empty():
		var traits: Dictionary = species_profile.get("specialTraits", {}) as Dictionary
		if not bool(traits.get(str(req_trait), false)):
			return {
				"ok": false,
				"reject_reason": "MissingRequiredCapability",
				"detail": "Species lacks required trait '%s' for '%s'" % [str(req_trait), pid],
				"approved_fallback": first_fb,
			}

	var surf: String = str(env.get("surface", "land")).to_lower()
	var req_surfs: Array = posture_profile.get("requiredSurfaces", []) as Array
	if not req_surfs.is_empty() and not req_surfs.has(surf):
		return {
			"ok": false,
			"reject_reason": "UnsupportedSurface",
			"detail": "Surface '%s' unsupported for '%s'" % [surf, pid],
			"approved_fallback": first_fb,
		}
	var min_water: float = float(posture_profile.get("minWaterDepthM", 0.0))
	if min_water > 0.0 and float(env.get("water_depth_m", 0.0)) < min_water:
		return {
			"ok": false,
			"reject_reason": "UnsupportedSurface",
			"detail": "Water depth below minimum %.3f m for '%s'" % [min_water, pid],
			"approved_fallback": first_fb,
		}

	if bool(posture_profile.get("forbidsAlertState", false)) and bool(env.get("alerted", false)):
		return {
			"ok": false,
			"reject_reason": "AlertStateBlocksDeepSleep",
			"detail": "Alert state blocks '%s'" % pid,
			"approved_fallback": first_fb,
		}

	for req_a_v: Variant in posture_profile.get("requiredAnchors", []) as Array:
		var req_a: String = str(req_a_v)
		if not _v2_anchor_present(req_a, env, pose_obj, posture_profile):
			return {
				"ok": false,
				"reject_reason": "MissingRequiredAnchor",
				"detail": "Missing required anchor '%s' for '%s'" % [req_a, pid],
				"approved_fallback": first_fb,
			}

	if bool(posture_profile.get("requiresFlatBedding", false)):
		var g_norm: Vector3 = _SkeletonPoseScript.vec3_from_variant(env.get("ground_normal", Vector3.UP), Vector3.UP).normalized()
		var has_bed: bool = _v2_anchor_present("flat_bedding", env, pose_obj, posture_profile) or _v2_anchor_present("bedding", env, pose_obj, posture_profile)
		if g_norm.y < _V2_EQUINE_FLAT_BEDDING_MIN_NORMAL_Y or not has_bed:
			return {
				"ok": false,
				"reject_reason": "MissingRequiredAnchor",
				"detail": "Equine deep sleep requires flat_bedding and flat ground (normal.y >= 0.985)",
				"approved_fallback": first_fb,
			}

	return {"ok": true}


func _v2_evaluate_posture(
	species_profile: Dictionary,
	topology_id: String,
	action_id: String,
	sim_ms: int,
	eff_time: float,
	seed_val: int,
	context: Dictionary,
	_pose_obj: SkeletonPose
) -> Dictionary:
	if species_profile.is_empty():
		return {"ok": false, "reject_reason": "MissingSpeciesProfile", "detail": "No species profile found in motion_program.v2.json"}
	var env: Dictionary = context.get("environment", {}) as Dictionary
	var intent: String = str(context.get("rest_intent", "")).strip_edges().to_lower()
	if intent.is_empty():
		if action_id in ["death", "death_terminal"]:
			intent = "death"
		elif action_id in ["collapse", "knockdown", "collapse_loss_of_support"]:
			intent = "collapse"
		elif action_id.contains("sleep"):
			intent = "sleep"
		elif action_id.contains("doze"):
			intent = "doze"
		else:
			intent = "rest"

	var pid: String = _v2_select_posture_profile_id(species_profile, action_id, intent, env)
	if not _v2_postures_by_id.has(pid):
		return {"ok": false, "reject_reason": "UnknownActivity", "detail": "Unknown posture profile '%s'" % pid}
	var posture_profile: Dictionary = _v2_postures_by_id[pid] as Dictionary

	var cap_chk: Dictionary = _v2_check_posture_capability(species_profile, posture_profile, env, _pose_obj)
	if not bool(cap_chk.get("ok", false)):
		if bool(context.get("allow_approved_fallback", false)):
			var fb_id: String = str(cap_chk.get("approved_fallback", ""))
			if not fb_id.is_empty() and _v2_postures_by_id.has(fb_id):
				var fb_prof: Dictionary = _v2_postures_by_id[fb_id] as Dictionary
				var fb_chk: Dictionary = _v2_check_posture_capability(species_profile, fb_prof, env, _pose_obj)
				if bool(fb_chk.get("ok", false)):
					pid = fb_id
					posture_profile = fb_prof
				else:
					return cap_chk
			else:
				return cap_chk
		else:
			return cap_chk

	var is_terminal: bool = bool(posture_profile.get("isTerminal", false))
	var is_voluntary: bool = bool(posture_profile.get("isVoluntaryRest", true))
	var suppressed: Array = (posture_profile.get("suppressedLayers", []) as Array).duplicate()
	var act_id: String = str(posture_profile.get("activityId", pid))
	var breath_amp: float = 0.0 if is_terminal else float(posture_profile.get("breathAmplitudeRad", 0.015))
	var ground_y: float = float(env.get("ground_y_m", 0.0))
	var bm: Dictionary = species_profile.get("bodyMetrics", {}) as Dictionary

	# 1. Terminal Death (strictly distinct from voluntary rest; ZERO oscillation once settled)
	if is_terminal:
		var col_in: Dictionary = context.get("collapse_input", {}) as Dictionary
		var dur_ms: float = maxf(1.0, float(col_in.get("settle_duration_ms", 650)))
		var el_ms: float = float(col_in.get("elapsed_ms", sim_ms))
		var fall_w: float = _smooth01(minf(el_ms / dur_ms, 1.0))
		var imp: Array = col_in.get("impact_dir_xz", [1.0, 0.0]) as Array
		var dx: float = float(imp[0]) if imp.size() >= 1 else 1.0
		var dz: float = float(imp[1]) if imp.size() >= 2 else 0.0
		var dn: float = sqrt(dx * dx + dz * dz)
		if dn > 1e-4:
			dx /= dn
			dz /= dn
		else:
			dx = 1.0
			dz = 0.0
		var roll_s: float = 1.0 if dx >= 0.0 else -1.0
		var body_half: float = maxf(float(bm.get("bellyHalfWidthM", 0.12)) * 0.60, 0.025)
		var target_y: float = ground_y + body_half
		var dy: float = (target_y - float(bm.get("hipHeightM", 0.50))) * fall_w
		var root_d := Vector3(dx * 0.10 * fall_w, dy, dz * 0.10 * fall_w)
		var eul: Dictionary = {
			"pelvis": Vector3(dz * 0.25 * fall_w, 0.0, roll_s * 1.38 * fall_w),
			"torso": Vector3(0.08 * fall_w, 0.0, roll_s * 0.10 * fall_w),
			"chest": Vector3(0.08 * fall_w, 0.0, roll_s * 0.10 * fall_w),
			"neck": Vector3(0.30 * fall_w, 0.0, roll_s * 0.16 * fall_w),
			"head": Vector3(0.22 * fall_w, 0.0, roll_s * 0.10 * fall_w),
		}
		_v2_add_collapsed_limbs(eul, topology_id, fall_w, roll_s)
		var solved_y: float = float(bm.get("hipHeightM", 0.50)) + dy
		return {
			"ok": true,
			"posture_profile_id": pid,
			"activity_id": act_id,
			"is_voluntary_rest": false,
			"is_terminal": true,
			"suppressed_layers": suppressed,
			"root_delta_m": root_d,
			"bone_eulers_rad": eul,
			"contacts": [{"contact_id": "ground_terminal_body", "bone_name": "pelvis", "grounded": fall_w >= 0.999, "weight": fall_w, "target_world_m": Vector3(root_d.x, target_y, root_d.z), "solved_world_m": Vector3(root_d.x, solved_y, root_d.z), "residual_m": absf(solved_y - target_y) if fall_w >= 0.999 else 0.0, "slip_m": 0.0}],
			"event": {"kind": "death_terminal", "sim_ms": sim_ms, "channel": pid},
		}

	# 2. Collapse / Loss of Support (non-voluntary, non-terminal)
	if not is_voluntary:
		var col_in2: Dictionary = context.get("collapse_input", {}) as Dictionary
		var dur_ms2: float = maxf(1.0, float(col_in2.get("settle_duration_ms", 600)))
		var el_ms2: float = float(col_in2.get("elapsed_ms", sim_ms))
		var fall_w2: float = _smooth01(minf(el_ms2 / dur_ms2, 1.0))
		var roll_s2: float = 1.0 if posmod(seed_val, 2) == 0 else -1.0
		var body_half2: float = maxf(float(bm.get("bellyHalfWidthM", 0.12)) * 0.65, 0.03)
		var target_y2: float = ground_y + body_half2
		var dy2: float = (target_y2 - float(bm.get("hipHeightM", 0.50))) * fall_w2
		var breath_c: float = sin(eff_time * 0.65 * TAU) * breath_amp
		var root_d2 := Vector3(roll_s2 * 0.08 * fall_w2, dy2, 0.0)
		var eul2: Dictionary = {
			"pelvis": Vector3(0.0, 0.0, roll_s2 * 1.18 * fall_w2),
			"torso": Vector3(0.12 * fall_w2 + breath_c, 0.0, roll_s2 * 0.14 * fall_w2),
			"chest": Vector3(0.12 * fall_w2 + breath_c, 0.0, roll_s2 * 0.14 * fall_w2),
			"neck": Vector3(0.22 * fall_w2, -roll_s2 * 0.18 * fall_w2, 0.0),
			"head": Vector3(0.14 * fall_w2, -roll_s2 * 0.12 * fall_w2, 0.0),
		}
		_v2_add_collapsed_limbs(eul2, topology_id, fall_w2, roll_s2)
		var solved_y2: float = float(bm.get("hipHeightM", 0.50)) + dy2
		return {
			"ok": true,
			"posture_profile_id": pid,
			"activity_id": act_id,
			"is_voluntary_rest": false,
			"is_terminal": false,
			"suppressed_layers": suppressed,
			"root_delta_m": root_d2,
			"bone_eulers_rad": eul2,
			"contacts": [{"contact_id": "ground_impact_body", "bone_name": "pelvis", "grounded": fall_w2 >= 0.999, "weight": fall_w2, "target_world_m": Vector3(root_d2.x, target_y2, 0.0), "solved_world_m": Vector3(root_d2.x, solved_y2, 0.0), "residual_m": absf(solved_y2 - target_y2) if fall_w2 >= 0.999 else 0.0, "slip_m": 0.0}],
			"event": {"kind": "collapse_support_loss", "sim_ms": sim_ms, "channel": pid},
		}

	# 3. Avian Posterior-Pole Z-Fold Rest (ground tuck / perch sleep / water float)
	if pid in ["avian_tucked_rest", "avian_perch_sleep", "avian_water_float_rest"]:
		var mode: String = "perch_sleep" if pid == "avian_perch_sleep" else ("water_float_rest" if pid == "avian_water_float_rest" else "ground_brood_tuck")
		var stage: String = str(context.get("avian_stage", ""))
		var stage_u: float = float(context.get("stage_progress_01", 1.0))
		if stage.is_empty():
			if intent == "sleep":
				stage = "deep_sleep"
				stage_u = 1.0
			else:
				# Deterministic 4-stage settle -> tucked_rest schedule
				var settle_ms: float = 900.0
				if sim_ms < int(settle_ms):
					stage = "settle"
					stage_u = clampf(float(sim_ms) / settle_ms, 0.0, 1.0)
				else:
					stage = "tucked_rest"
					stage_u = 1.0
		var av_req: Dictionary = {
			"mode": mode,
			"stage": stage,
			"stage_progress_01": stage_u,
			"ground_y_m": ground_y,
			"breath_phase_rad": eff_time * 0.52 * TAU,
			"beak_tuck_side": "right" if posmod(seed_val, 2) == 0 else "left",
		}
		if mode == "perch_sleep":
			av_req["perch_y_m"] = _v2_find_anchor_y("perch", env, ground_y + 0.85)
			av_req["perch_tuck_leg"] = str(context.get("perch_tuck_leg", "right"))
		elif mode == "water_float_rest":
			av_req["water_surface_y_m"] = ground_y + float(env.get("water_depth_m", 0.25))
		var sol: Dictionary = _v2_ik.solve_avian_tuck(species_profile, av_req)
		if not bool(sol.get("ok", false)):
			return {"ok": false, "reject_reason": str(sol.get("reason", "AvianTuckFailed")), "approved_fallback": str(sol.get("approved_fallback", ""))}
		return {
			"ok": true,
			"posture_profile_id": pid,
			"activity_id": act_id,
			"is_voluntary_rest": true,
			"is_terminal": false,
			"suppressed_layers": suppressed,
			"root_delta_m": sol.get("root_delta_m", Vector3.ZERO),
			"bone_eulers_rad": sol.get("bone_eulers_rad", {}),
			"contacts": sol.get("contacts", []),
			"avian_solution": sol,
			"event": {"kind": "posture_stage", "sim_ms": sim_ms, "channel": pid, "payload": stage},
		}

	# 4. Equine Standing Sleep (stay apparatus: upright, 3 loaded hooves + 1 cocked hind hoof, zero dog-curl)
	if pid == "equine_standing_rest":
		var sw: float = _smooth01(minf(float(sim_ms) / 900.0, 1.0))
		var br: float = sin(eff_time * 0.35 * TAU) * breath_amp
		var cocked_right: bool = posmod(seed_val, 2) == 0
		var loaded_h: String = "BL" if cocked_right else "BR"
		var cocked_h: String = "BR" if cocked_right else "BL"
		var eul_eq: Dictionary = {
			"pelvis": Vector3(0.015 * sw, 0.0, 0.0),
			"spine": Vector3(0.01 * sw + br * 0.5, 0.0, 0.0),
			"torso": Vector3(0.01 * sw + br, 0.0, 0.0),
			"neck": Vector3(0.34 * sw, 0.0, 0.0),
			"neck_0": Vector3(0.22 * sw, 0.0, 0.0),
			"neck_1": Vector3(0.16 * sw, 0.0, 0.0),
			"head": Vector3(0.18 * sw + br * 0.6, 0.0, 0.0),
			"ear_L": Vector3(0.08 * sw, -0.18 * sw, -0.28 * sw),
			"ear_R": Vector3(0.08 * sw, 0.18 * sw, 0.28 * sw),
			"leg_FL_upper": Vector3(0.02 * sw, 0.0, 0.0),
			"leg_FL_lower": Vector3(0.03 * sw, 0.0, 0.0),
			"foot_FL": Vector3(-0.05 * sw, 0.0, 0.0),
			"leg_FR_upper": Vector3(0.02 * sw, 0.0, 0.0),
			"leg_FR_lower": Vector3(0.03 * sw, 0.0, 0.0),
			"foot_FR": Vector3(-0.05 * sw, 0.0, 0.0),
			"leg_%s_upper" % loaded_h: Vector3(0.02 * sw, 0.0, 0.0),
			"leg_%s_lower" % loaded_h: Vector3(-0.04 * sw, 0.0, 0.0),
			"foot_%s" % loaded_h: Vector3(0.02 * sw, 0.0, 0.0),
			"leg_%s_upper" % cocked_h: Vector3(0.14 * sw, 0.0, 0.0),
			"leg_%s_lower" % cocked_h: Vector3(-0.28 * sw, 0.0, 0.0),
			"foot_%s" % cocked_h: Vector3(0.36 * sw, 0.0, 0.0),
		}
		var eq_contacts: Array = [
			{"contact_id": "foot_FL_sole", "bone_name": "foot_FL", "grounded": true, "weight": 1.0, "target_world_m": Vector3(-0.21, ground_y, 0.38), "solved_world_m": Vector3(-0.21, ground_y, 0.38), "residual_m": 0.0, "slip_m": 0.0},
			{"contact_id": "foot_FR_sole", "bone_name": "foot_FR", "grounded": true, "weight": 1.0, "target_world_m": Vector3(0.21, ground_y, 0.38), "solved_world_m": Vector3(0.21, ground_y, 0.38), "residual_m": 0.0, "slip_m": 0.0},
			{"contact_id": "foot_BL_sole", "bone_name": "foot_BL", "grounded": true, "weight": 1.0 if cocked_right else 0.25, "target_world_m": Vector3(-0.22, ground_y, -0.44), "solved_world_m": Vector3(-0.22, ground_y, -0.44), "residual_m": 0.0, "slip_m": 0.0},
			{"contact_id": "foot_BR_sole", "bone_name": "foot_BR", "grounded": true, "weight": 0.25 if cocked_right else 1.0, "target_world_m": Vector3(0.22, ground_y, -0.44), "solved_world_m": Vector3(0.22, ground_y, -0.44), "residual_m": 0.0, "slip_m": 0.0},
		]
		return {"ok": true, "posture_profile_id": pid, "activity_id": act_id, "is_voluntary_rest": true, "is_terminal": false, "suppressed_layers": suppressed, "root_delta_m": Vector3(0.0, -0.008 * sw, 0.0), "bone_eulers_rad": eul_eq, "contacts": eq_contacts, "event": {"kind": "posture_rest", "sim_ms": sim_ms, "channel": pid}}

	# 5. Equine Deep Sleep (flat bedding sternal recumbency; never dog-curled side roll)
	if pid == "equine_deep_sleep":
		var sw_ed: float = _smooth01(minf(float(sim_ms) / 1400.0, 1.0))
		var br_ed: float = sin(eff_time * 0.28 * TAU) * breath_amp
		var comp_ed: float = float(bm.get("featherOrSoftCompressionM", 0.004))
		var keel_ed: float = float(bm.get("bellyKeelRestYM", 0.78))
		var dy_ed: float = (ground_y + comp_ed - keel_ed) * sw_ed
		var tside: float = 1.0 if posmod(seed_val, 2) == 0 else -1.0
		var eul_ed: Dictionary = {
			"pelvis": Vector3(0.04 * sw_ed, 0.0, tside * 0.10 * sw_ed),
			"spine": Vector3(0.03 * sw_ed + br_ed * 0.4, tside * 0.06 * sw_ed, 0.0),
			"torso": Vector3(0.02 * sw_ed + br_ed, tside * 0.05 * sw_ed, 0.0),
			"neck": Vector3(0.58 * sw_ed, tside * 0.12 * sw_ed, 0.0),
			"neck_0": Vector3(0.34 * sw_ed, tside * 0.06 * sw_ed, 0.0),
			"neck_1": Vector3(0.24 * sw_ed, tside * 0.06 * sw_ed, 0.0),
			"head": Vector3(0.22 * sw_ed, 0.0, 0.0),
			"leg_FL_upper": Vector3(-0.72 * sw_ed, 0.0, -0.10 * sw_ed),
			"leg_FL_lower": Vector3(1.62 * sw_ed, 0.0, 0.0),
			"foot_FL": Vector3(-0.45 * sw_ed, 0.0, 0.0),
			"leg_FR_upper": Vector3(-0.72 * sw_ed, 0.0, 0.10 * sw_ed),
			"leg_FR_lower": Vector3(1.62 * sw_ed, 0.0, 0.0),
			"foot_FR": Vector3(-0.45 * sw_ed, 0.0, 0.0),
			"leg_BL_upper": Vector3(0.52 * sw_ed, 0.0, tside * 0.18 * sw_ed),
			"leg_BL_lower": Vector3(-1.38 * sw_ed, 0.0, 0.0),
			"foot_BL": Vector3(0.52 * sw_ed, 0.0, 0.0),
			"leg_BR_upper": Vector3(0.52 * sw_ed, 0.0, tside * 0.18 * sw_ed),
			"leg_BR_lower": Vector3(-1.38 * sw_ed, 0.0, 0.0),
			"foot_BR": Vector3(0.52 * sw_ed, 0.0, 0.0),
		}
		var tgt_y_ed: float = ground_y + comp_ed
		var solved_y_ed: float = keel_ed + dy_ed
		return {"ok": true, "posture_profile_id": pid, "activity_id": act_id, "is_voluntary_rest": true, "is_terminal": false, "suppressed_layers": suppressed, "root_delta_m": Vector3(0.0, dy_ed, 0.0), "bone_eulers_rad": eul_ed, "contacts": [{"contact_id": "sternum", "bone_name": "torso", "grounded": sw_ed >= 0.999, "weight": sw_ed, "target_world_m": Vector3(0.0, tgt_y_ed, float(bm.get("bellyKeelRestZM", 0.1))), "solved_world_m": Vector3(0.0, solved_y_ed, float(bm.get("bellyKeelRestZM", 0.1))), "residual_m": absf(solved_y_ed - tgt_y_ed) if sw_ed >= 0.999 else 0.0, "slip_m": 0.0}], "event": {"kind": "posture_rest", "sim_ms": sim_ms, "channel": pid}}

	# 6. Ruminant Sternal Rest (fore knees rx > 0 under chest, hind hocks rx < 0 tucked to one side)
	if pid == "ruminant_sternal_rest":
		var sw_r: float = _smooth01(minf(float(sim_ms) / 1100.0, 1.0))
		var sleep_w: float = sw_r if intent == "sleep" else 0.0
		var br_r: float = sin(eff_time * 0.42 * TAU) * breath_amp
		var comp_r: float = float(bm.get("featherOrSoftCompressionM", 0.005))
		var keel_r: float = float(bm.get("bellyKeelRestYM", 0.36))
		var dy_r: float = (ground_y + comp_r - keel_r) * sw_r
		var hside: float = 1.0 if posmod(seed_val, 2) == 0 else -1.0
		var nrx: float = 0.08 * sw_r + 0.34 * sleep_w
		var nry: float = hside * 0.68 * sleep_w
		var eul_r: Dictionary = {
			"pelvis": Vector3(0.04 * sw_r, 0.0, hside * 0.08 * sw_r),
			"spine": Vector3(0.03 * sw_r + br_r * 0.4, hside * 0.08 * sleep_w, 0.0),
			"torso": Vector3(0.03 * sw_r + br_r, 0.0, 0.0),
			"neck": Vector3(nrx, nry, 0.0),
			"neck_0": Vector3(nrx, nry, 0.0),
			"head": Vector3(-0.06 * sw_r + 0.24 * sleep_w, hside * 0.35 * sleep_w, 0.0),
			"leg_FL_upper": Vector3(-0.88 * sw_r, 0.0, -0.08 * sw_r),
			"leg_FL_lower": Vector3(1.68 * sw_r, 0.0, 0.0),
			"foot_FL": Vector3(-0.52 * sw_r, 0.0, 0.0),
			"leg_FR_upper": Vector3(-0.88 * sw_r, 0.0, 0.08 * sw_r),
			"leg_FR_lower": Vector3(1.68 * sw_r, 0.0, 0.0),
			"foot_FR": Vector3(-0.52 * sw_r, 0.0, 0.0),
			"leg_BL_upper": Vector3(0.54 * sw_r, hside * 0.16 * sw_r, hside * 0.26 * sw_r),
			"leg_BL_lower": Vector3(-1.42 * sw_r, 0.0, 0.0),
			"foot_BL": Vector3(0.54 * sw_r, 0.0, 0.0),
			"leg_BR_upper": Vector3(0.50 * sw_r, hside * 0.18 * sw_r, hside * 0.22 * sw_r),
			"leg_BR_lower": Vector3(-1.38 * sw_r, 0.0, 0.0),
			"foot_BR": Vector3(0.50 * sw_r, 0.0, 0.0),
		}
		var tgt_y_r: float = ground_y + comp_r
		var solved_y_r: float = keel_r + dy_r
		return {"ok": true, "posture_profile_id": pid, "activity_id": act_id, "is_voluntary_rest": true, "is_terminal": false, "suppressed_layers": suppressed, "root_delta_m": Vector3(0.0, dy_r, 0.0), "bone_eulers_rad": eul_r, "contacts": [{"contact_id": "sternum", "bone_name": "torso", "grounded": sw_r >= 0.999, "weight": sw_r, "target_world_m": Vector3(0.0, tgt_y_r, float(bm.get("bellyKeelRestZM", 0.02))), "solved_world_m": Vector3(0.0, solved_y_r, float(bm.get("bellyKeelRestZM", 0.02))), "residual_m": absf(solved_y_r - tgt_y_r) if sw_r >= 0.999 else 0.0, "slip_m": 0.0}], "event": {"kind": "posture_rest", "sim_ms": sim_ms, "channel": pid}}

	# 7. Canid/Felid Curled & Sphinx/Loaf Rest
	if pid == "canid_curled_rest":
		var sw_c: float = _smooth01(minf(float(sim_ms) / 950.0, 1.0))
		var is_sleep_c: bool = intent == "sleep"
		var is_cat: bool = str(species_profile.get("speciesId", "")).to_lower() == "cat"
		var curl_w: float = sw_c if is_sleep_c else 0.0
		var cside: float = 1.0 if posmod(seed_val, 2) == 0 else -1.0
		var br_c: float = sin(eff_time * 0.48 * TAU) * breath_amp
		var comp_c: float = float(bm.get("featherOrSoftCompressionM", 0.004))
		var keel_c: float = float(bm.get("bellyKeelRestYM", 0.22))
		var dy_c: float = (ground_y + comp_c - keel_c) * sw_c
		var f_up_rx: float = (-0.82 if is_sleep_c else (-0.96 if is_cat else -1.05)) * sw_c
		var f_lo_rx: float = (1.48 if is_sleep_c else (1.72 if is_cat else 0.35)) * sw_c
		var twrap: float = (0.55 * curl_w) if is_sleep_c else ((0.38 if is_cat else 0.22) * sw_c)
		var eul_c: Dictionary = {
			"pelvis": Vector3(0.05 * sw_c, cside * 0.24 * curl_w, cside * 0.14 * curl_w),
			"spine": Vector3(0.08 * sw_c + br_c * 0.5, cside * 0.44 * curl_w, 0.0),
			"torso": Vector3(0.06 * sw_c + br_c, cside * 0.42 * curl_w, 0.0),
			"neck": Vector3(0.10 * sw_c + 0.36 * curl_w, cside * 0.52 * curl_w, 0.0),
			"head": Vector3(-0.08 * sw_c + 0.28 * curl_w, cside * 0.38 * curl_w, -cside * 0.12 * curl_w),
			"leg_FL_upper": Vector3(f_up_rx, 0.0, -0.10 * sw_c),
			"leg_FL_lower": Vector3(f_lo_rx, 0.0, 0.0),
			"foot_FL": Vector3(-0.35 * sw_c, 0.0, 0.0),
			"leg_FR_upper": Vector3(f_up_rx, 0.0, 0.10 * sw_c),
			"leg_FR_lower": Vector3(f_lo_rx, 0.0, 0.0),
			"foot_FR": Vector3(-0.35 * sw_c, 0.0, 0.0),
			"leg_BL_upper": Vector3(0.56 * sw_c, 0.0, -0.14 * sw_c + cside * 0.10 * curl_w),
			"leg_BL_lower": Vector3(-1.48 * sw_c, 0.0, 0.0),
			"foot_BL": Vector3(0.58 * sw_c, 0.0, 0.0),
			"leg_BR_upper": Vector3(0.56 * sw_c, 0.0, 0.14 * sw_c + cside * 0.10 * curl_w),
			"leg_BR_lower": Vector3(-1.48 * sw_c, 0.0, 0.0),
			"foot_BR": Vector3(0.58 * sw_c, 0.0, 0.0),
			"tail_0": Vector3(-0.10 * sw_c, cside * twrap, 0.0),
			"tail_1": Vector3(0.0, cside * twrap * 1.15, 0.0),
			"tail_2": Vector3(0.0, cside * twrap * 1.25, 0.0),
		}
		var tgt_y_c: float = ground_y + comp_c
		var solved_y_c: float = keel_c + dy_c
		return {"ok": true, "posture_profile_id": pid, "activity_id": act_id, "is_voluntary_rest": true, "is_terminal": false, "suppressed_layers": suppressed, "root_delta_m": Vector3(0.0, dy_c, 0.0), "bone_eulers_rad": eul_c, "contacts": [{"contact_id": "chest_belly", "bone_name": "torso", "grounded": sw_c >= 0.999, "weight": sw_c, "target_world_m": Vector3(0.0, tgt_y_c, float(bm.get("bellyKeelRestZM", 0.0))), "solved_world_m": Vector3(0.0, solved_y_c, float(bm.get("bellyKeelRestZM", 0.0))), "residual_m": absf(solved_y_c - tgt_y_c) if sw_c >= 0.999 else 0.0, "slip_m": 0.0}], "event": {"kind": "posture_rest", "sim_ms": sim_ms, "channel": pid}}

	# 8. Swine / Bear Sternal Rest
	if pid == "swine_bear_sternal_rest":
		var sw_sb: float = _smooth01(minf(float(sim_ms) / 1200.0, 1.0))
		var br_sb: float = sin(eff_time * 0.38 * TAU) * breath_amp
		var comp_sb: float = float(bm.get("featherOrSoftCompressionM", 0.004))
		var keel_sb: float = float(bm.get("bellyKeelRestYM", 0.28))
		var dy_sb: float = (ground_y + comp_sb - keel_sb) * sw_sb
		var tilt_sb: float = (0.16 if intent == "sleep" else 0.04) * sw_sb
		var eul_sb: Dictionary = {
			"pelvis": Vector3(0.03 * sw_sb, 0.0, tilt_sb),
			"spine": Vector3(0.04 * sw_sb + br_sb * 0.5, 0.0, 0.0),
			"torso": Vector3(0.04 * sw_sb + br_sb, 0.0, 0.0),
			"neck": Vector3(0.24 * sw_sb, 0.0, 0.0),
			"head": Vector3(0.16 * sw_sb, 0.0, 0.0),
			"leg_FL_upper": Vector3(-0.76 * sw_sb, 0.0, -0.14 * sw_sb),
			"leg_FL_lower": Vector3(1.38 * sw_sb, 0.0, 0.0),
			"foot_FL": Vector3(-0.42 * sw_sb, 0.0, 0.0),
			"leg_FR_upper": Vector3(-0.76 * sw_sb, 0.0, 0.14 * sw_sb),
			"leg_FR_lower": Vector3(1.38 * sw_sb, 0.0, 0.0),
			"foot_FR": Vector3(-0.42 * sw_sb, 0.0, 0.0),
			"leg_BL_upper": Vector3(0.46 * sw_sb, 0.0, -0.16 * sw_sb),
			"leg_BL_lower": Vector3(-1.22 * sw_sb, 0.0, 0.0),
			"foot_BL": Vector3(0.46 * sw_sb, 0.0, 0.0),
			"leg_BR_upper": Vector3(0.46 * sw_sb, 0.0, 0.16 * sw_sb),
			"leg_BR_lower": Vector3(-1.22 * sw_sb, 0.0, 0.0),
			"foot_BR": Vector3(0.46 * sw_sb, 0.0, 0.0),
		}
		var tgt_y_sb: float = ground_y + comp_sb
		var solved_y_sb: float = keel_sb + dy_sb
		return {"ok": true, "posture_profile_id": pid, "activity_id": act_id, "is_voluntary_rest": true, "is_terminal": false, "suppressed_layers": suppressed, "root_delta_m": Vector3(0.0, dy_sb, 0.0), "bone_eulers_rad": eul_sb, "contacts": [{"contact_id": "sternum", "bone_name": "torso", "grounded": sw_sb >= 0.999, "weight": sw_sb, "target_world_m": Vector3(0.0, tgt_y_sb, float(bm.get("bellyKeelRestZM", 0.0))), "solved_world_m": Vector3(0.0, solved_y_sb, float(bm.get("bellyKeelRestZM", 0.0))), "residual_m": absf(solved_y_sb - tgt_y_sb) if sw_sb >= 0.999 else 0.0, "slip_m": 0.0}], "event": {"kind": "posture_rest", "sim_ms": sim_ms, "channel": pid}}

	# 9. Humanoid Seated Rest & Bed Sleep
	if pid == "humanoid_seated_rest":
		var sw_h: float = _smooth01(minf(float(sim_ms) / 800.0, 1.0))
		var br_h: float = sin(eff_time * 0.30 * TAU) * breath_amp
		var seat_y: float = _v2_find_anchor_y("seat", env, ground_y + 0.48)
		var hip_h: float = float(bm.get("hipHeightM", 0.92))
		var dy_h: float = (seat_y - hip_h) * sw_h
		var eul_h: Dictionary = {
			"pelvis": Vector3(0.04 * sw_h, 0.0, 0.0),
			"spine": Vector3(-0.02 * sw_h + br_h * 0.4, 0.0, 0.0),
			"chest": Vector3(br_h, 0.0, 0.0),
			"neck": Vector3(0.02 * sw_h, 0.0, 0.0),
			"head": Vector3.ZERO,
			"thigh.L": Vector3(-1.48 * sw_h, 0.0, 0.0),
			"shin.L": Vector3(1.48 * sw_h, 0.0, 0.0),
			"foot.L": Vector3.ZERO,
			"thigh.R": Vector3(-1.48 * sw_h, 0.0, 0.0),
			"shin.R": Vector3(1.48 * sw_h, 0.0, 0.0),
			"foot.R": Vector3.ZERO,
		}
		var solved_hip_y: float = hip_h + dy_h
		return {"ok": true, "posture_profile_id": pid, "activity_id": act_id, "is_voluntary_rest": true, "is_terminal": false, "suppressed_layers": suppressed, "root_delta_m": Vector3(0.0, dy_h, 0.0), "bone_eulers_rad": eul_h, "contacts": [{"contact_id": "seat", "bone_name": "pelvis", "grounded": sw_h >= 0.999, "weight": sw_h, "target_world_m": Vector3(0.0, seat_y, 0.0), "solved_world_m": Vector3(0.0, solved_hip_y, 0.0), "residual_m": absf(solved_hip_y - seat_y) if sw_h >= 0.999 else 0.0, "slip_m": 0.0}], "event": {"kind": "posture_rest", "sim_ms": sim_ms, "channel": pid}}

	if pid == "humanoid_bed_sleep":
		var sw_b: float = _smooth01(minf(float(sim_ms) / 1100.0, 1.0))
		var br_b: float = sin(eff_time * 0.26 * TAU) * breath_amp
		var bed_y: float = _v2_find_anchor_y("back", env, ground_y + 0.14)
		var hip_hb: float = float(bm.get("hipHeightM", 0.92))
		var dy_b: float = (bed_y - hip_hb) * sw_b
		var eul_b: Dictionary = {
			"pelvis": Vector3(-1.52 * sw_b, 0.0, 0.0),
			"spine": Vector3(br_b * 0.5, 0.0, 0.0),
			"chest": Vector3(br_b, 0.0, 0.0),
			"neck": Vector3(0.08 * sw_b, 0.12 * sw_b, 0.0),
			"head": Vector3(0.05 * sw_b, 0.10 * sw_b, 0.0),
			"thigh.L": Vector3(-0.12 * sw_b, 0.0, 0.0),
			"shin.L": Vector3(0.22 * sw_b, 0.0, 0.0),
			"foot.L": Vector3(0.18 * sw_b, 0.0, 0.0),
			"thigh.R": Vector3(-0.12 * sw_b, 0.0, 0.0),
			"shin.R": Vector3(0.22 * sw_b, 0.0, 0.0),
			"foot.R": Vector3(0.18 * sw_b, 0.0, 0.0),
		}
		var solved_yb: float = hip_hb + dy_b
		return {"ok": true, "posture_profile_id": pid, "activity_id": act_id, "is_voluntary_rest": true, "is_terminal": false, "suppressed_layers": suppressed, "root_delta_m": Vector3(0.0, dy_b, 0.0), "bone_eulers_rad": eul_b, "contacts": [{"contact_id": "back", "bone_name": "chest", "grounded": sw_b >= 0.999, "weight": sw_b, "target_world_m": Vector3(0.0, bed_y, 0.0), "solved_world_m": Vector3(0.0, solved_yb, 0.0), "residual_m": absf(solved_yb - bed_y) if sw_b >= 0.999 else 0.0, "slip_m": 0.0}], "event": {"kind": "posture_rest", "sim_ms": sim_ms, "channel": pid}}

	# 10. Nonstandard Rests (serpentine / aquatic / arthropod / winged_drake / slime)
	var sw_n: float = _smooth01(minf(float(sim_ms) / 900.0, 1.0))
	var br_n: float = sin(eff_time * 0.35 * TAU) * breath_amp
	var comp_n: float = float(bm.get("featherOrSoftCompressionM", 0.004))
	var keel_n: float = float(bm.get("bellyKeelRestYM", 0.25))
	var dy_n: float = (ground_y + comp_n - keel_n) * sw_n
	var eul_n: Dictionary = {"pelvis": Vector3.ZERO, "torso": Vector3(br_n, 0.0, 0.0)}
	if topology_id == "serpentine":
		eul_n["spine"] = Vector3(0.0, 0.72 * sw_n, 0.0)
		eul_n["tail_0"] = Vector3(0.0, 0.85 * sw_n, 0.0)
		eul_n["tail_1"] = Vector3(0.0, 0.95 * sw_n, 0.0)
	elif topology_id == "winged_drake":
		eul_n["wing_L_shoulder"] = Vector3(0.08 * sw_n, 0.0, -0.30 * sw_n)
		eul_n["wing_R_shoulder"] = Vector3(0.08 * sw_n, 0.0, 0.30 * sw_n)
		eul_n["leg_BL_lower"] = Vector3(-1.15 * sw_n, 0.0, 0.0)
		eul_n["leg_BR_lower"] = Vector3(-1.15 * sw_n, 0.0, 0.0)
	return {"ok": true, "posture_profile_id": pid, "activity_id": act_id, "is_voluntary_rest": true, "is_terminal": false, "suppressed_layers": suppressed, "root_delta_m": Vector3(0.0, dy_n, 0.0), "bone_eulers_rad": eul_n, "contacts": [], "event": {"kind": "posture_rest", "sim_ms": sim_ms, "channel": pid}}


func _v2_add_collapsed_limbs(eul: Dictionary, topology_id: String, fall_w: float, roll_s: float) -> void:
	if topology_id == "avian":
		eul["leg_L_upper"] = Vector3(0.38 * fall_w, 0.0, -0.18 * fall_w)
		eul["leg_L_lower"] = Vector3(-0.62 * fall_w, 0.0, 0.0)
		eul["foot_L"] = Vector3(0.24 * fall_w, 0.0, 0.0)
		eul["leg_R_upper"] = Vector3(0.52 * fall_w, 0.0, 0.22 * fall_w)
		eul["leg_R_lower"] = Vector3(-0.84 * fall_w, 0.0, 0.0)
		eul["foot_R"] = Vector3(0.32 * fall_w, 0.0, 0.0)
	elif topology_id == "humanoid":
		eul["thigh.L"] = Vector3(-0.28 * fall_w, 0.0, -0.10 * fall_w)
		eul["shin.L"] = Vector3(0.42 * fall_w, 0.0, 0.0)
		eul["foot.L"] = Vector3(0.15 * fall_w, 0.0, 0.0)
		eul["thigh.R"] = Vector3(-0.46 * fall_w, 0.0, 0.14 * fall_w)
		eul["shin.R"] = Vector3(0.76 * fall_w, 0.0, 0.0)
		eul["foot.R"] = Vector3(0.22 * fall_w, 0.0, 0.0)
	elif topology_id in ["equine", "ruminant", "canid_felid", "swine_bear", "winged_drake"]:
		eul["leg_FL_upper"] = Vector3(-0.32 * fall_w, 0.0, roll_s * 0.12 * fall_w)
		eul["leg_FL_lower"] = Vector3(0.55 * fall_w, 0.0, 0.0)
		eul["foot_FL"] = Vector3(-0.18 * fall_w, 0.0, 0.0)
		eul["leg_FR_upper"] = Vector3(-0.32 * fall_w, 0.0, roll_s * 0.12 * fall_w)
		eul["leg_FR_lower"] = Vector3(0.71 * fall_w, 0.0, 0.0)
		eul["foot_FR"] = Vector3(-0.18 * fall_w, 0.0, 0.0)
		eul["leg_BL_upper"] = Vector3(0.28 * fall_w, 0.0, roll_s * 0.10 * fall_w)
		eul["leg_BL_lower"] = Vector3(-0.48 * fall_w, 0.0, 0.0)
		eul["foot_BL"] = Vector3(0.22 * fall_w, 0.0, 0.0)
		eul["leg_BR_upper"] = Vector3(0.28 * fall_w, 0.0, roll_s * 0.10 * fall_w)
		eul["leg_BR_lower"] = Vector3(-0.66 * fall_w, 0.0, 0.0)
		eul["foot_BR"] = Vector3(0.22 * fall_w, 0.0, 0.0)


# ============================================================================
# Motion v2 4-Hoof / 2-Foot Gait Evaluator (from motion_program.v2.json `gaitProfiles`)
# ============================================================================

func _v2_evaluate_gait(
	species_profile: Dictionary,
	topology_id: String,
	action_id: String,
	eff_time: float,
	context: Dictionary
) -> Dictionary:
	var sp_key: String = str(species_profile.get("speciesId", _v2_profile_id))
	var gp: Dictionary = resolve_gait_profile_v2(sp_key, topology_id)
	if gp.is_empty():
		return {"ok": false, "reject_reason": "UnknownGaitProfile", "detail": "No gait profile for '%s'/'%s'" % [sp_key, topology_id]}

	var gaits_map: Dictionary = gp.get("gaits", {}) as Dictionary
	var req_gait: String = str(context.get("gait_mode", "")).strip_edges().to_lower()
	if req_gait.is_empty():
		if action_id.contains("gallop"):
			req_gait = "gallop"
		elif action_id.contains("canter"):
			req_gait = "canter"
		elif action_id.contains("trot"):
			req_gait = "trot"
		elif action_id.contains("bound"):
			req_gait = "bound"
		elif action_id.contains("run"):
			req_gait = "run"
		else:
			req_gait = "walk"

	var gspec: Dictionary = gaits_map.get(req_gait, {}) as Dictionary
	if gspec.is_empty():
		var is_quad: bool = topology_id in ["equine", "ruminant", "canid_felid", "swine_bear"]
		if is_quad and req_gait in ["run", "bound", "canter"] and gaits_map.has("gallop"):
			gspec = gaits_map["gallop"] as Dictionary
			req_gait = "gallop"
		elif not is_quad and req_gait in ["trot", "canter", "gallop", "bound"] and gaits_map.has("run"):
			gspec = gaits_map["run"] as Dictionary
			req_gait = "run"
		elif gaits_map.has("walk"):
			gspec = gaits_map["walk"] as Dictionary
			req_gait = "walk"
		else:
			return {"ok": false, "reject_reason": "UnknownGaitMode", "detail": "Gait '%s' missing on '%s'" % [req_gait, str(gp.get("id", ""))]}

	var body_h: float = float(context.get("body_height_m", gp.get("bodyHeightM", 1.0)))
	var leg_len: float = float(context.get("leg_length_m", gp.get("legLengthM", 0.5)))
	var stride_len: float = float(context.get("stride_length_m", gspec.get("strideLengthM", 1.0)))
	var speed_mps: float = float(context.get("speed_mps", gspec.get("nominalSpeedMps", 2.0)))
	var duty: float = float(gspec.get("dutyFactor", 0.5))
	var tuck_gain: float = float(gspec.get("tuckGain", 0.9))
	var fore_tuck_scale: float = float(gspec.get("foreTuckScale", 1.0))
	var hind_tuck_scale: float = float(gspec.get("hindTuckScale", 1.0))
	var spine_flex_rad: float = float(gspec.get("spineFlexRad", 0.1))
	var spine_wave_off: float = float(gspec.get("spineWavePhaseOffset", 0.0))
	var lat_transfer_rad: float = float(gspec.get("lateralTransferRad", 0.04))
	var pelvis_roll_rad: float = float(gspec.get("pelvisRollRad", 0.03))
	var swing_clear_m: float = float(gspec.get("swingClearanceM", 0.12))
	var stance_dip_ratio: float = float(gspec.get("stanceDipHeightRatio", 0.03))
	var susp_lift_scale: float = float(gspec.get("suspensionLiftScale", 0.6))

	var slope_tuning: Dictionary = gp.get("slopeTuning", {}) as Dictionary
	var env: Dictionary = context.get("environment", {}) as Dictionary
	var g_norm: Vector3 = _SkeletonPoseScript.vec3_from_variant(env.get("ground_normal", Vector3.UP), Vector3.UP).normalized()
	var max_slope_rad: float = deg_to_rad(float(slope_tuning.get("maxWalkableSlopeDeg", 38.0)))
	var slope_pitch: float = clampf(atan2(-g_norm.z, maxf(0.1, g_norm.y)), -max_slope_rad, max_slope_rad)
	var slope_roll: float = clampf(atan2(-g_norm.x, maxf(0.1, g_norm.y)), -max_slope_rad, max_slope_rad)
	var pelv_pitch_off: float = -slope_pitch * float(slope_tuning.get("pitchAlignmentGain", 0.78))
	var pelv_roll_off: float = slope_roll * float(slope_tuning.get("rollAlignmentGain", 0.35))
	var stride_scale: float = clampf(
		1.0 - float(slope_tuning.get("uphillStrideCompression", 0.18)) * sin(maxf(0.0, slope_pitch))
		- float(slope_tuning.get("downhillStrideCompression", 0.12)) * sin(maxf(0.0, -slope_pitch)),
		0.65,
		1.0
	)
	var eff_stride: float = maxf(0.05, stride_len * stride_scale)
	var max_v2_hz: float = _resolve_clade_max_stride_hz()
	var raw_freq_hz: float = absf(speed_mps) / eff_stride
	var freq_hz: float = clampf(raw_freq_hz, 0.0, max_v2_hz) if absf(speed_mps) >= 0.045 else 0.0
	var phase: float
	if context.has("phase"):
		phase = fposmod(float(context["phase"]), 1.0)
	elif _v2_step_dt > 0.0:
		# Continuous incremental phase integration avoids phase discontinuities when speed ramps smoothly!
		_v2_gait_phase = fposmod(_v2_gait_phase + _v2_step_dt * freq_hz, 1.0)
		phase = _v2_gait_phase
	else:
		phase = fposmod(eff_time * freq_hz, 1.0)
	var drive: float = clampf(float(context["drive_override"]), 0.0, 1.0) if context.has("drive_override") else (_c2_smootherstep(clampf(freq_hz / 0.6, 0.0, 1.0)) if freq_hz > 0.0 else 0.0)
	var moving: bool = drive > 1e-6
	var dir_sign: float = -1.0 if speed_mps < -1e-6 else 1.0
	var lead_str: String = str(context.get("lead", "right")).strip_edges().to_lower()
	var phase_offs: Dictionary = (gspec.get("phaseOffsetsLeftLead", {}) if lead_str == "left" else gspec.get("phaseOffsetsRightLead", {})) as Dictionary
	var flex_lims: Dictionary = gp.get("flexionLimits", {}) as Dictionary
	var fore_lim: Array = flex_lims.get("fore", [0.0, 1.9]) as Array
	var hind_lim: Array = flex_lims.get("hind", [-1.9, 0.0]) as Array
	var is_quad_g: bool = topology_id in ["equine", "ruminant", "canid_felid", "swine_bear"]
	var wheelbase_half: float = float(gp.get("wheelbaseHalfM", 0.35))
	var stance_half_w: float = float(gp.get("stanceHalfWidthM", 0.14))
	var ny_eff: float = maxf(0.35, g_norm.y)
	var pelv_slope_drop: float = minf(
		maxf(0.0, wheelbase_half * (absf(-g_norm.z / ny_eff) - sin(absf(pelv_pitch_off))))
		+ maxf(0.0, stance_half_w * (absf(-g_norm.x / ny_eff) - sin(absf(pelv_roll_off)))),
		leg_len * 0.28
	)

	var bone_eulers: Dictionary = {}
	var foot_states: Dictionary = {}
	var contacts_out: Array = []
	var min_since_lift: float = 1.0
	var min_until_land: float = 1.0
	var total_load: float = 0.0
	var contact_ids: Array = gp.get("contacts", []) as Array

	for cid_v: Variant in contact_ids:
		var cid: String = str(cid_v)
		var bsign: int = _ContactIkScript.resolve_canonical_bend_sign(topology_id, cid, _v2_topologies)
		var flim: Array = fore_lim if cid.begins_with("F") else hind_lim
		var start_p: float = float(phase_offs.get(cid, 0.0))
		var q_p: float = fposmod(phase - start_p, 1.0)
		var in_stance: bool = (not moving) or (q_p < duty)
		var weight: float = 1.0 if not moving else (_smooth01(minf(q_p, duty - q_p) / 0.075) if in_stance else 0.0)
		var u_f: float = (q_p / duty) if in_stance else ((q_p - duty) / maxf(1e-4, 1.0 - duty))
		var arc: float = (2.0 * u_f - 1.0) if in_stance else (1.0 + 2.0 * ((1.0 - duty) * u_f - _smooth01(u_f)) / maxf(1e-4, duty))
		var flex_f: float = 0.0 if in_stance else sin(PI * u_f)
		min_since_lift = minf(min_since_lift, q_p - duty)
		min_until_land = minf(min_until_land, 1.0 - q_p)
		total_load += weight

		var is_fore: bool = cid.begins_with("F")
		var is_left: bool = cid.ends_with("L")
		var side_sign: float = -1.0 if is_left else 1.0
		var pair_sign: float = (1.0 if is_fore else -1.0) if is_quad_g else 0.0
		var hip_x: float = side_sign * stance_half_w
		var hip_z: float = pair_sign * wheelbase_half
		var foot_z: float = hip_z - dir_sign * 0.5 * eff_stride * duty * drive * arc
		var g_y_off: float = -(g_norm.x * hip_x + g_norm.z * foot_z) / ny_eff
		var swing_lift: float = 0.0 if in_stance else (drive * swing_clear_m * flex_f)

		var hip_elev: float = hip_z * sin(-pelv_pitch_off) + hip_x * sin(pelv_roll_off)
		var slope_flex_mag: float = clampf((pelv_slope_drop + g_y_off - hip_elev) / maxf(0.05, leg_len), 0.0, 0.55) * 1.15
		var ratio: float = eff_stride / maxf(0.05, leg_len)
		var reach: float = drive * asin(minf(0.52, ratio * duty * 0.5))
		var tscale: float = fore_tuck_scale if is_fore else hind_tuck_scale
		var raw_bend: float = float(bsign) * (drive * tuck_gain * flex_f * tscale + slope_flex_mag)
		var bend: float = clampf(raw_bend, float(flim[0]), float(flim[1]))

		var upper_rx: float = dir_sign * reach * arc - 0.49 * bend - pelv_pitch_off
		var upper_rz: float = -0.5 * pelv_roll_off
		var u_bone: String = ("thigh.%s" % cid) if topology_id == "humanoid" else ("leg_%s_upper" % cid)
		var l_bone: String = ("shin.%s" % cid) if topology_id == "humanoid" else ("leg_%s_lower" % cid)
		var f_bone: String = ("foot.%s" % cid) if topology_id == "humanoid" else ("foot_%s" % cid)

		bone_eulers[u_bone] = Vector3(upper_rx, 0.0, upper_rz)
		bone_eulers[l_bone] = Vector3(bend, 0.0, 0.0)
		var sblend: float = float(slope_tuning.get("footSlopeNormalBlend", 1.0)) * weight
		var foot_rx: float = -slope_pitch * sblend - (pelv_pitch_off + upper_rx + bend)
		var foot_rz: float = slope_roll * sblend - (pelv_roll_off + upper_rz)
		bone_eulers[f_bone] = Vector3(foot_rx, 0.0, foot_rz)

		foot_states[cid] = {
			"touchdown_phase": start_p,
			"local_phase": q_p,
			"stance": in_stance,
			"weight": weight,
			"bend_sign": bsign,
			"upper_rx_rad": upper_rx,
			"lower_rx_rad": bend,
		}
		contacts_out.append({
			"contact_id": cid,
			"bone_name": f_bone,
			"grounded": in_stance,
			"weight": weight,
			"target_world_m": Vector3(hip_x, g_y_off + swing_lift, foot_z),
			"solved_world_m": Vector3(hip_x, g_y_off + swing_lift, foot_z),
			"residual_m": 0.0,
			"slip_m": 0.0,
		})

	# Restrained spine wave strictly capped by `maxSpinePitchRad` (<= 22 deg on sheep!)
	var wave: float = cos(TAU * (phase - spine_wave_off))
	var raw_flex: float = drive * spine_flex_rad * wave
	var pelv_rx: float = -0.55 * raw_flex
	var spine_rx: float = 0.35 * raw_flex
	var torso_rx: float = raw_flex
	var max_spine_rad: float = float(gp.get("maxSpinePitchRad", deg_to_rad(22.0)))
	var cum_spine: float = absf(pelv_rx) + absf(spine_rx) + absf(torso_rx)
	if cum_spine > max_spine_rad and cum_spine > 1e-8:
		var sc: float = max_spine_rad / cum_spine
		pelv_rx *= sc
		spine_rx *= sc
		torso_rx *= sc
		cum_spine = absf(pelv_rx) + absf(spine_rx) + absf(torso_rx)

	var transfer: float = drive * sin(TAU * phase) * lat_transfer_rad
	var roll: float = drive * sin(TAU * (phase + 0.125)) * pelvis_roll_rad
	bone_eulers["pelvis"] = Vector3(pelv_rx + pelv_pitch_off, transfer, -0.4 * roll + pelv_roll_off)
	bone_eulers["spine"] = Vector3(spine_rx, -0.35 * transfer, 0.35 * roll)
	var upper_trunk: String = "chest" if topology_id == "humanoid" else "torso"
	bone_eulers[upper_trunk] = Vector3(torso_rx, -transfer, roll)

	var head_counter: float = -0.35 * (pelv_rx + spine_rx + torso_rx) + drive * float(gp.get("headInertiaScale", 0.05)) * sin(TAU * phase)
	bone_eulers["neck"] = Vector3(0.5 * head_counter, 0.0, 0.0)
	bone_eulers["head"] = Vector3(0.5 * head_counter, 0.0, 0.0)

	# Height-normalized vertical pelvis bounce strictly capped by `maxPelvisBounceHeightRatio * H` (<= 0.14*H on sheep!)
	var in_susp: bool = moving and min_since_lift > 0.0 and min_until_land > 0.0
	var raw_ballistic: float = (0.5 * _V2_GRAVITY_MPS2 * min_since_lift * min_until_land * drive * susp_lift_scale / pow(maxf(freq_hz, 0.6), 2.0)) if in_susp else 0.0
	var avg_load: float = total_load / float(maxi(1, contact_ids.size()))
	var raw_dip: float = (-stance_dip_ratio * body_h * drive * maxf(0.0, avg_load - 0.5) * 1.4) if moving else 0.0
	var max_bounce_m: float = float(gp.get("maxPelvisBounceHeightRatio", 0.14)) * body_h
	var clamped_lift: float = minf(raw_ballistic, max_bounce_m * 0.72)
	var clamped_dip: float = maxf(raw_dip, -max_bounce_m * 0.28)
	var pelv_dy: float = clamped_lift + clamped_dip - pelv_slope_drop

	return {
		"ok": true,
		"activity_id": str(gspec.get("activityId", action_id)),
		"root_delta_m": Vector3(0.0, pelv_dy, 0.0),
		"bone_eulers_rad": bone_eulers,
		"contacts": contacts_out,
		"gait_diagnostics": {
			"profile_id": str(gp.get("id", "")),
			"gait": req_gait,
			"phase": phase,
			"stride_freq_hz": freq_hz,
			"effective_stride_m": eff_stride,
			"drive": drive,
			"duty_factor": duty,
			"body_height_m": body_h,
			"max_pelvis_bounce_height_ratio": float(gp.get("maxPelvisBounceHeightRatio", 0.14)),
			"pelvis_dy_m": pelv_dy,
			"cumulative_spine_pitch_rad": cum_spine,
			"max_spine_pitch_rad": max_spine_rad,
			"in_suspension": in_susp,
			"feet": foot_states,
		},
	}


# ============================================================================
# Motion v2 Humanoid Combat Evaluator (from motion_program.v2.json `combatSets`)
# ============================================================================

func _v2_combat_accepts_weapon(cs: Dictionary, weapon_token: String) -> bool:
	var norm: String = weapon_token.strip_edges().to_lower()
	if str(cs.get("weaponClass", "")).to_lower() == norm:
		return true
	for acc_v: Variant in cs.get("acceptedWeaponClasses", []) as Array:
		if str(acc_v).to_lower() == norm:
			return true
	return false


func _v2_check_combat_capability(cs: Dictionary, topology_id: String, context: Dictionary) -> Dictionary:
	var set_id: String = str(cs.get("setId", ""))
	var is_monster_variant: bool = cs.has("variantId")
	var cap_sp: String = _family_id if not _family_id.is_empty() else str(context.get("profile_id", _v2_profile_id))
	var allow_semi_humanoid_variant: bool = (
		is_monster_variant
		and (cs.get("bodyPlans", []) as Array).has("semi_humanoid")
		and resolve_monster_weapon_variant(
			cap_sp,
			str(cs.get("baseCombatSetId", "")),
			str(cs.get("weaponClass", ""))
		) == set_id
	)
	if topology_id != "humanoid" and not allow_semi_humanoid_variant:
		return {"ok": false, "reject_reason": "TopologyNotAllowed", "detail": "Combat set '%s' requires humanoid topology" % set_id}

	var layer_id: String = str(cs.get("layerId", "upper_combat_weapon"))
	var excl: Variant = cs.get("exclusiveWithLayer", null)
	var other_layers: Array = context.get("active_other_layers", []) as Array
	if excl != null and not str(excl).is_empty() and other_layers.has(str(excl)):
		return {
			"ok": false,
			"reject_reason": "LayerMutualExclusion",
			"detail": "Layer '%s' is mutually exclusive with active layer '%s'" % [layer_id, str(excl)],
		}

	var eq: Dictionary = context.get("equipment", {}) as Dictionary
	var dom_hand: String = str(eq.get("dominant_hand", "R")).strip_edges().to_upper()
	var arm_l_ok: bool = bool(eq.get("arm_l_intact", true))
	var arm_r_ok: bool = bool(eq.get("arm_r_intact", true))
	var dom_ok: bool = arm_l_ok if dom_hand == "L" else arm_r_ok
	var off_ok: bool = arm_r_ok if dom_hand == "L" else arm_l_ok

	if bool(cs.get("requiresIntactDominantArm", true)) and not dom_ok:
		return {"ok": false, "reject_reason": "BrokenOrMissingLimb", "detail": "dominant_arm broken"}
	if bool(cs.get("requiresIntactOffhandArm", false)) and not off_ok:
		var off_fb: String = "1h_sword" if (set_id == "hybrid_spellsword" and dom_ok) else ("unarmed" if (dom_ok and not bool(cs.get("requiresShield", false))) else "")
		return {"ok": false, "reject_reason": "BrokenOrMissingLimb", "detail": "offhand_arm broken", "approved_fallback": off_fb}

	if bool(cs.get("requiresMagicCapability", false)):
		var sil_fb: String = str(cs.get("approvedSilencedFallback", "")) if cs.get("approvedSilencedFallback", null) != null else ""
		if bool(eq.get("silenced", false)):
			return {"ok": false, "reject_reason": "Silenced", "detail": "Caster is silenced", "approved_fallback": sil_fb}
		if eq.has("can_cast_magic") and not bool(eq["can_cast_magic"]):
			return {"ok": false, "reject_reason": "CannotCastMagic", "detail": "Actor lacks magic capability", "approved_fallback": sil_fb}

	# Check weapon / shield equipment when explicitly supplied (preview mode with empty equipment defaults to set's own weaponClass)
	if not eq.is_empty():
		var wclass: String = str(eq.get("weapon_class", "")).strip_edges().to_lower()
		if bool(cs.get("requiresShield", false)):
			var has_sh: bool = bool(eq.get("has_shield", false)) or str(eq.get("offhand_class", "")).to_lower().contains("shield") or wclass.contains("shield")
			if not has_sh:
				return {"ok": false, "reject_reason": "MissingWeapon", "detail": "Missing required shield", "approved_fallback": "1h_sword" if not wclass.is_empty() else "unarmed"}
		elif bool(cs.get("requiresWeaponEquipped", false)) and eq.has("weapon_class"):
			if wclass.is_empty() or not _v2_combat_accepts_weapon(cs, wclass):
				var dis_fb: String = str(cs.get("approvedDisarmFallback", "unarmed")) if cs.get("approvedDisarmFallback", null) != null else "unarmed"
				return {"ok": false, "reject_reason": "MissingWeapon", "detail": "Weapon '%s' not accepted by '%s'" % [wclass, set_id], "approved_fallback": dis_fb}

	return {"ok": true}


func _v2_sample_combat_timeline_phase(cs: Dictionary, sim_ms: int, context: Dictionary) -> Dictionary:
	if context.has("combat_phase"):
		return {
			"phase": str(context["combat_phase"]).strip_edges().to_lower(),
			"phase_u": clampf(float(context.get("combat_phase_u", 0.5)), 0.0, 1.0),
			"done": false,
			"interrupted": str(context["combat_phase"]).to_lower() == "interrupted",
		}
	var tl: Dictionary = context.get("action_timeline", {}) as Dictionary
	var td: Dictionary = cs.get("timingDefaultsMs", {}) as Dictionary
	var start_ms: int = int(tl.get("start_ms", 0))
	var w_ms: int = int(td.get("windupMs", 240))
	var a_ms: int = int(td.get("activeMs", 180))
	var r_ms: int = int(td.get("recoveryMs", 280))
	var active_at: int = int(tl.get("active_at_ms", start_ms + w_ms))
	var recover_at: int = int(tl.get("recover_at_ms", active_at + a_ms))
	var end_ms: int = int(tl.get("end_ms", recover_at + r_ms))
	var cancel_after: int = int(context.get("cancel_after_ms", td.get("cancelAfterMs", w_ms + a_ms + int(r_ms * 0.6))))
	var cancelled: bool = bool(tl.get("cancelled", false)) or str(tl.get("phase", "")).to_lower() == "cancelled"

	var t_eval: int = sim_ms
	if tl.is_empty() and bool(context.get("loop_combat", false)) and end_ms > start_ms:
		t_eval = start_ms + posmod(sim_ms - start_ms, end_ms - start_ms)

	if cancelled:
		var int_start: int = int(context.get("interrupt_started_ms", start_ms + int(tl.get("elapsed_ms", 0))))
		var u_int: float = clampf(float(maxi(0, t_eval - int_start)) / 180.0, 0.0, 1.0)
		return {"phase": "interrupted", "phase_u": u_int, "done": u_int >= 1.0, "interrupted": true}
	if t_eval < active_at and active_at > start_ms:
		return {"phase": "windup", "phase_u": clampf(float(t_eval - start_ms) / float(active_at - start_ms), 0.0, 1.0), "done": false, "interrupted": false}
	if t_eval < recover_at and recover_at > active_at:
		var au: float = clampf(float(t_eval - active_at) / float(recover_at - active_at), 0.0, 1.0)
		if au < 0.5:
			return {"phase": "active", "phase_u": clampf(au * 2.0, 0.0, 1.0), "done": false, "interrupted": false}
		return {"phase": "release", "phase_u": clampf((au - 0.5) * 2.0, 0.0, 1.0), "done": false, "interrupted": false}
	if t_eval < end_ms and end_ms > recover_at:
		var cancel_at: int = mini(end_ms, clampi(start_ms + cancel_after, recover_at + 1, end_ms))
		if t_eval < cancel_at and cancel_at > recover_at:
			return {"phase": "recovery", "phase_u": clampf(float(t_eval - recover_at) / float(cancel_at - recover_at), 0.0, 1.0), "done": false, "interrupted": false}
		return {"phase": "cancel_window", "phase_u": clampf(float(t_eval - cancel_at) / float(maxi(1, end_ms - cancel_at)), 0.0, 1.0), "done": false, "interrupted": false}
	return {"phase": "cancel_window", "phase_u": 1.0, "done": true, "interrupted": false}


func _v2_sample_combat_keyframe_bone(kfs: Dictionary, bone: String, phase: String, u: float, two_hand_ready: bool) -> Vector3:
	var s: float = _smooth01(u)
	var zero := Vector3.ZERO
	var anchor: Vector3 = _v2_kf_vec(kfs, "cancel_window", bone) if two_hand_ready else zero
	match phase:
		"windup":
			return anchor.lerp(_v2_kf_vec(kfs, "windup", bone), s)
		"active":
			return _v2_kf_vec(kfs, "windup", bone).lerp(_v2_kf_vec(kfs, "active", bone), s)
		"release":
			return _v2_kf_vec(kfs, "active", bone).lerp(_v2_kf_vec(kfs, "release", bone), s)
		"recovery":
			return _v2_kf_vec(kfs, "release", bone).lerp(_v2_kf_vec(kfs, "recovery", bone), s)
		"cancel_window":
			var from_v: Vector3 = _v2_kf_vec(kfs, "recovery", bone)
			var mid_v: Vector3 = _v2_kf_vec(kfs, "cancel_window", bone)
			if two_hand_ready:
				return from_v.lerp(mid_v, s)
			if u < 0.5:
				return from_v.lerp(mid_v, _smooth01(u * 2.0))
			return mid_v.lerp(zero, _smooth01((u - 0.5) * 2.0))
		"interrupted":
			return _v2_kf_vec(kfs, "interrupted", bone).lerp(anchor, s)
		_:
			return zero


func _v2_kf_vec(kfs: Dictionary, phase: String, bone: String) -> Vector3:
	var pdict: Variant = kfs.get(phase, null)
	if pdict is Dictionary and (pdict as Dictionary).has(bone):
		return _SkeletonPoseScript.vec3_from_variant((pdict as Dictionary)[bone], Vector3.ZERO)
	return Vector3.ZERO


func _v2_mirror_humanoid_bone(bone: String) -> String:
	if bone.ends_with(".L"):
		return bone.substr(0, bone.length() - 2) + ".R"
	if bone.ends_with(".R"):
		return bone.substr(0, bone.length() - 2) + ".L"
	return bone


func _v2_evaluate_combat(
	token: String,
	topology_id: String,
	body_scale_profile: Dictionary,
	sim_ms: int,
	context: Dictionary,
	pose_obj: SkeletonPose,
	root_delta_m: Vector3,
	local_rotations: Array[Quaternion],
	actor_world_pos: Vector3,
	actor_world_rot: Quaternion
) -> Dictionary:
	var eq: Dictionary = context.get("equipment", {}) as Dictionary
	var initial_set: Dictionary = resolve_combat_set_v2(token, eq)
	var eff_body_scale: Dictionary = body_scale_profile
	var sp_hint: String = _family_id if not _family_id.is_empty() else str(context.get("profile_id", _v2_profile_id))
	var wid_hint: String = str(context.get("weapon_id", _active_weapon_id))
	var mv_id: String = resolve_monster_weapon_variant(sp_hint, token, wid_hint)
	if not mv_id.is_empty():
		var mv_def: Dictionary = get_monster_weapon_variant(mv_id)
		if not mv_def.is_empty():
			initial_set = mv_def
	if initial_set.is_empty():
		return {"ok": false, "reject_reason": "UnknownActivity", "detail": "Unknown combat set '%s'" % token}
	if initial_set.has("variantId") and not context.has("body_scale"):
		var v_bs_id: String = str(initial_set.get("bodyScaleProfileId", "")).strip_edges().to_lower()
		if not v_bs_id.is_empty() and _v2_body_scales_by_id.has(v_bs_id):
			eff_body_scale = _v2_body_scales_by_id[v_bs_id] as Dictionary

	var active_set: Dictionary = initial_set
	var fallback_applied: bool = false
	var fallback_reason: String = ""
	var cap_chk: Dictionary = _v2_check_combat_capability(active_set, topology_id, context)
	if not bool(cap_chk.get("ok", false)):
		var fb_id: String = str(cap_chk.get("approved_fallback", ""))
		if bool(context.get("allow_approved_fallback", false)) and not fb_id.is_empty() and _v2_combat_by_id.has(fb_id):
			var fb_set: Dictionary = _v2_combat_by_id[fb_id] as Dictionary
			var fb_chk: Dictionary = _v2_check_combat_capability(fb_set, topology_id, context)
			if bool(fb_chk.get("ok", false)):
				active_set = fb_set
				fallback_applied = true
				fallback_reason = str(cap_chk.get("reject_reason", ""))
			else:
				return cap_chk
		else:
			return cap_chk

	var sampled: Dictionary = _v2_sample_combat_timeline_phase(active_set, sim_ms, context)
	var c_phase: String = str(sampled["phase"])
	var c_u: float = float(sampled["phase_u"])
	var c_done: bool = bool(sampled["done"])

	var dom_hand: String = str(eq.get("dominant_hand", "R")).strip_edges().to_upper()
	var mirror_left: bool = (dom_hand == "L")
	var layer_id: String = str(active_set.get("layerId", "upper_combat_weapon"))
	var layer_spec: Dictionary = _v2_layer_masks.get(layer_id, {}) as Dictionary
	var excluded_bones: Array = layer_spec.get("excludedBones", []) as Array
	var bone_weights: Dictionary = layer_spec.get("boneWeights", {}) as Dictionary
	var kfs: Dictionary = active_set.get("phaseKeyframes", {}) as Dictionary
	var two_hand_ik: bool = bool(active_set.get("requiresSecondaryGripIk", false))
	var hunch_rad: float = float(eff_body_scale.get("forwardHunchRad", 0.0))
	var girth_abd: float = float(eff_body_scale.get("girthAbductionRad", 0.0))
	var scale_blend: float = _smooth01(c_u) if c_phase == "windup" else (1.0 if c_phase in ["active", "release"] else (1.0 - 0.4 * _smooth01(c_u)))

	var rom_clamped: Array[String] = []
	var combat_eulers: Dictionary = {}

	if not c_done:
		for cbone: String in _V2_HUMANOID_COMBAT_BONES_20:
			if excluded_bones.has(cbone):
				continue
			var lbone: String = _v2_mirror_humanoid_bone(cbone) if mirror_left else cbone
			var ang: Vector3 = _v2_sample_combat_keyframe_bone(kfs, lbone, c_phase, c_u, two_hand_ik)
			if lbone == "spine" or lbone == "chest":
				ang.x += hunch_rad * 0.5 * scale_blend
			elif lbone == "upperArm.R":
				ang.z += girth_abd * scale_blend
			elif lbone == "upperArm.L":
				ang.z -= girth_abd * scale_blend
			if mirror_left:
				ang.y = -ang.y
				ang.z = -ang.z
			# Enforce forward-only elbow flexion (bendSign = -1) & positive-only knee flexion (bendSign = +1)
			if cbone == "forearm.L" or cbone == "forearm.R":
				var c_ex: float = clampf(ang.x, _V2_ELBOW_RX_MIN_RAD, _V2_ELBOW_RX_MAX_RAD)
				if absf(c_ex - ang.x) > 1e-5:
					rom_clamped.append(cbone)
				ang.x = c_ex
			elif cbone == "shin.L" or cbone == "shin.R":
				var c_kx: float = clampf(ang.x, _V2_KNEE_RX_MIN_RAD, _V2_KNEE_RX_MAX_RAD)
				if absf(c_kx - ang.x) > 1e-5:
					rom_clamped.append(cbone)
				ang.x = c_kx
			combat_eulers[cbone] = ang

			var slot: int = pose_obj.find_bone_slot(cbone)
			if slot >= 0:
				var bind_q: Quaternion = pose_obj.get_bind_bone(slot)["bind_local_rot"] as Quaternion
				var target_q: Quaternion = _SkeletonPoseScript.normalize_quat_canonical(bind_q * _SkeletonPoseScript.euler_vec_to_quat(ang))
				var bw: float = float(bone_weights.get(cbone, 1.0)) if not bone_weights.is_empty() else 1.0
				local_rotations[slot] = _SkeletonPoseScript.quat_slerp_shortest(local_rotations[slot], target_q, clampf(bw, 0.0, 1.0))

	# Analytic 2-bone secondary grip / bowstring IK (`bendSign = -1` elbow pole)
	var sidecar: Dictionary = active_set.get("weaponSidecar", {}) as Dictionary
	var primary_sock: String = str(sidecar.get("primaryGrip", "grip.R"))
	if mirror_left:
		primary_sock = _v2_mirror_humanoid_bone(primary_sock)
	var primary_hand_bone: String = "hand.L" if primary_sock.ends_with(".L") else "hand.R"
	var offhand_is_left: bool = (primary_hand_bone == "hand.R")
	var hand_grip_len: float = float(eff_body_scale.get("handGripLenM", 0.07))
	var arm_reach: float = float(eff_body_scale.get("upperArmLenM", 0.30)) + float(eff_body_scale.get("forearmLenM", 0.27)) + hand_grip_len
	var arm_scale: float = arm_reach / 0.64

	var secondary_contact: Dictionary = {}
	var sec_res_m: float = 0.0
	var fk_pre_ik: Dictionary = pose_obj.compute_fk(root_delta_m, local_rotations, actor_world_pos, actor_world_rot)
	var ph_slot: int = pose_obj.find_bone_slot(primary_hand_bone)
	var primary_grip_w: Vector3 = Vector3.ZERO
	var primary_hand_rot: Quaternion = Quaternion.IDENTITY
	if ph_slot >= 0:
		primary_hand_rot = (fk_pre_ik["rotations"] as Array)[ph_slot] as Quaternion
		primary_grip_w = ((fk_pre_ik["positions"] as Array)[ph_slot] as Vector3) + (primary_hand_rot * Vector3(0.0, -hand_grip_len, 0.0))

	var engage_sec_ik: bool = (not c_done) and two_hand_ik and bool(eq.get("arm_l_intact", true)) and bool(eq.get("arm_r_intact", true))
	var sec_ik_spec: Dictionary = {}
	if engage_sec_ik and ph_slot >= 0:
		var local_off: Vector3 = _v2_sample_secondary_grip_offset(sidecar, c_phase, c_u)
		var scaled_off := Vector3((-local_off.x if mirror_left else local_off.x) * arm_scale, local_off.y * arm_scale, local_off.z * arm_scale)
		sec_ik_spec = {
			"primary_hand_bone": primary_hand_bone,
			"offhand_is_left": offhand_is_left,
			"grip_mode": str(active_set.get("grip", "2h")),
			"secondary_grip_id": str(sidecar.get("secondaryGrip", "grip.secondary")),
			"scaled_off": scaled_off,
		}

	var tip_off: Vector3 = _SkeletonPoseScript.vec3_from_variant(sidecar.get("tipOffsetLocalM", [0.0, 0.0, 0.8]))
	var scaled_tip := Vector3((-tip_off.x if mirror_left else tip_off.x) * arm_scale, tip_off.y * arm_scale, tip_off.z * arm_scale)
	var weapon_tip_w: Vector3 = primary_grip_w + (primary_hand_rot * scaled_tip)

	var out_events: Array[Dictionary] = []
	for ev_v: Variant in active_set.get("phaseEvents", []) as Array:
		if ev_v is Dictionary and str((ev_v as Dictionary).get("phase", "")) == c_phase:
			out_events.append({
				"kind": str((ev_v as Dictionary).get("kind", "")),
				"sim_ms": sim_ms,
				"channel": str((ev_v as Dictionary).get("channel", layer_id)),
				"payload": str((ev_v as Dictionary).get("payload", "")),
			})

	var inv_det: bool = false
	for eb: String in ["forearm.L", "forearm.R"]:
		if combat_eulers.has(eb) and (combat_eulers[eb] as Vector3).x > _V2_ELBOW_RX_MAX_RAD + 1e-4:
			inv_det = true

	return {
		"ok": true,
		"set_id": str(active_set.get("setId", token)),
		"activity_id": str(active_set.get("activityId", token)),
		"layer_id": layer_id,
		"delivery": str(active_set.get("delivery", "physical")),
		"grip": str(active_set.get("grip", "1h")),
		"phase": c_phase,
		"phase_u": c_u,
		"done": c_done,
		"interrupted": bool(sampled["interrupted"]),
		"fallback_applied": fallback_applied,
		"fallback_reason": fallback_reason,
		"primary_grip_socket": primary_sock,
		"primary_grip_world_m": primary_grip_w,
		"weapon_tip_world_m": weapon_tip_w,
		"secondary_grip_residual_m": sec_res_m,
		"secondary_grip_contact": secondary_contact,
		"has_secondary_grip_ik_request": not sec_ik_spec.is_empty(),
		"secondary_grip_ik_spec": sec_ik_spec,
		"rom_clamped_bones": rom_clamped,
		"inversion_detected": inv_det,
		"events": out_events,
		"bone_eulers_rad": combat_eulers,
		"monster_weapon_variant": str(active_set.get("variantId", "")),
		"cadence_scale": float(active_set.get("cadenceScale", 1.0)),
	}


func _v2_solve_combat_secondary_grip_ik_stage6(
	combat_eval: Dictionary,
	body_scale_profile: Dictionary,
	pose_obj: SkeletonPose,
	root_delta_m: Vector3,
	local_rotations: Array[Quaternion],
	actor_world_pos: Vector3,
	actor_world_rot: Quaternion
) -> Dictionary:
	var spec: Dictionary = combat_eval.get("secondary_grip_ik_spec", {}) as Dictionary
	if spec.is_empty():
		return {"ok": false}
	var primary_hand_bone: String = str(spec.get("primary_hand_bone", "hand.R"))
	var offhand_is_left: bool = bool(spec.get("offhand_is_left", true))
	var grip_mode: String = str(spec.get("grip_mode", "2h"))
	var scaled_off: Vector3 = spec.get("scaled_off", Vector3.ZERO) as Vector3
	var hand_grip_len: float = float(body_scale_profile.get("handGripLenM", 0.07))

	var fk_cur: Dictionary = pose_obj.compute_fk(root_delta_m, local_rotations, actor_world_pos, actor_world_rot)
	var ph_slot: int = pose_obj.find_bone_slot(primary_hand_bone)
	if ph_slot < 0:
		return {"ok": false}
	var p_rot: Quaternion = (fk_cur["rotations"] as Array)[ph_slot] as Quaternion
	var p_grip_w: Vector3 = ((fk_cur["positions"] as Array)[ph_slot] as Vector3) + (p_rot * Vector3(0.0, -hand_grip_len, 0.0))
	var target_w: Vector3 = p_grip_w + (p_rot * scaled_off)

	var sh_b: String = "shoulder.L" if offhand_is_left else "shoulder.R"
	var ua_b: String = "upperArm.L" if offhand_is_left else "upperArm.R"
	var fa_b: String = "forearm.L" if offhand_is_left else "forearm.R"
	var ha_b: String = "hand.L" if offhand_is_left else "hand.R"
	var pole_local: Vector3 = Vector3(-0.36, -0.22, -0.90) if offhand_is_left else (Vector3(0.52, 0.28, -0.80) if grip_mode == "bow" else Vector3(0.36, -0.22, -0.90))

	var sh_slot: int = pose_obj.find_bone_slot(sh_b)
	var ua_slot: int = pose_obj.find_bone_slot(ua_b)
	var fa_slot: int = pose_obj.find_bone_slot(fa_b)
	var ha_slot: int = pose_obj.find_bone_slot(ha_b)
	if sh_slot < 0 or ua_slot < 0 or fa_slot < 0 or ha_slot < 0:
		return {"ok": false}

	var sh_w_rot: Quaternion = (fk_cur["rotations"] as Array)[sh_slot] as Quaternion
	var ua_w_pos: Vector3 = (fk_cur["positions"] as Array)[ua_slot] as Vector3
	var l1_rig: float = (pose_obj.get_bind_bone(fa_slot)["pivot_local_m"] as Vector3).length()
	var l2_rig: float = (pose_obj.get_bind_bone(ha_slot)["pivot_local_m"] as Vector3).length()
	var l1_use: float = l1_rig if l1_rig > 0.05 else float(body_scale_profile.get("upperArmLenM", 0.30))
	var l2_use: float = (l2_rig if l2_rig > 0.05 else float(body_scale_profile.get("forearmLenM", 0.27))) + hand_grip_len

	var arm_ik: Dictionary = _v2_ik.solve_two_bone_arm_ik(ua_w_pos, sh_w_rot, target_w, l1_use, l2_use, pole_local)
	if not bool(arm_ik.get("ok", false)):
		return {"ok": false}

	var ua_bind_q: Quaternion = pose_obj.get_bind_bone(ua_slot)["bind_local_rot"] as Quaternion
	var fa_bind_q: Quaternion = pose_obj.get_bind_bone(fa_slot)["bind_local_rot"] as Quaternion
	var ha_bind_q: Quaternion = pose_obj.get_bind_bone(ha_slot)["bind_local_rot"] as Quaternion
	var elbow_rx: float = clampf(float(arm_ik["elbow_rx_rad"]), _V2_ELBOW_RX_MIN_RAD, _V2_ELBOW_RX_MAX_RAD)
	local_rotations[ua_slot] = _SkeletonPoseScript.normalize_quat_canonical(ua_bind_q * (arm_ik["upper_local_rot"] as Quaternion))
	local_rotations[fa_slot] = _SkeletonPoseScript.normalize_quat_canonical(fa_bind_q * _SkeletonPoseScript.euler_xyz_to_quat(elbow_rx, 0.0, 0.0))
	local_rotations[ha_slot] = ha_bind_q

	var sec_res_m: float = float(arm_ik["residual_m"])
	return {
		"ok": true,
		"residual_m": sec_res_m,
		"contact": {
			"contact_id": str(spec.get("secondary_grip_id", "grip.secondary")),
			"kind": "offhand_grip",
			"bone_name": ha_b,
			"grounded": sec_res_m <= 0.001,
			"weight": 1.0,
			"target_world_m": target_w,
			"solved_world_m": target_w,
			"residual_m": sec_res_m,
			"slip_m": 0.0,
		},
	}


func _v2_sample_secondary_grip_offset(sidecar: Dictionary, phase: String, u: float) -> Vector3:
	var base_v: Vector3 = _SkeletonPoseScript.vec3_from_variant(sidecar.get("secondaryGripOffsetLocalM", Vector3.ZERO))
	var by_phase: Variant = sidecar.get("secondaryGripOffsetByPhase", null)
	if not (by_phase is Dictionary) or (by_phase as Dictionary).is_empty():
		return base_v
	var bp: Dictionary = by_phase as Dictionary
	var s: float = _smooth01(u)
	var prev_key: String = "cancel_window"
	match phase:
		"windup":
			prev_key = "cancel_window"
		"active":
			prev_key = "windup"
		"release":
			prev_key = "active"
		"recovery":
			prev_key = "release"
		"cancel_window":
			prev_key = "recovery"
		"interrupted":
			var a_i: Vector3 = _SkeletonPoseScript.vec3_from_variant(bp.get("interrupted", base_v), base_v)
			var b_i: Vector3 = _SkeletonPoseScript.vec3_from_variant(bp.get("cancel_window", base_v), base_v)
			return a_i.lerp(b_i, s)
	var a_v: Vector3 = _SkeletonPoseScript.vec3_from_variant(bp.get(prev_key, base_v), base_v)
	var b_v: Vector3 = _SkeletonPoseScript.vec3_from_variant(bp.get(phase, base_v), base_v)
	return a_v.lerp(b_v, s)


# ============================================================================
# Motion v2 Shared Pipeline Helpers (ROM Table, Euler Deltas, Additive, Stage 10)
# ============================================================================

func _v2_apply_euler_deltas_to_rotations(
	pose_obj: SkeletonPose,
	local_rotations: Array[Quaternion],
	euler_map: Dictionary,
	weight: float = 1.0
) -> void:
	var w: float = clampf(weight, 0.0, 1.0)
	var multi_neck_sum := Vector3.ZERO
	var multi_neck_found: bool = false
	var any_multi_neck_bound: bool = false
	for k_v: Variant in euler_map.keys():
		var k: String = str(k_v)
		var ev: Vector3 = _SkeletonPoseScript.vec3_from_variant(euler_map[k_v], Vector3.ZERO)
		var slot: int = pose_obj.find_bone_slot(k)
		if slot >= 0:
			if k.begins_with("neck_"):
				any_multi_neck_bound = true
			var bind_q: Quaternion = pose_obj.get_bind_bone(slot)["bind_local_rot"] as Quaternion
			var dq: Quaternion = _SkeletonPoseScript.euler_vec_to_quat(ev)
			var target_q: Quaternion = _SkeletonPoseScript.normalize_quat_canonical(bind_q * dq)
			local_rotations[slot] = _SkeletonPoseScript.quat_slerp_shortest(local_rotations[slot], target_q, w)
		elif k.begins_with("neck_"):
			multi_neck_sum += ev
			multi_neck_found = true
	# If species uses multi-bone neck_0..N but target rig has a single `neck` bone, distribute cleanly.
	if multi_neck_found and not any_multi_neck_bound and not euler_map.has("neck"):
		var n_slot: int = pose_obj.find_bone_slot("neck")
		if n_slot >= 0:
			var clamped_n := Vector3(clampf(multi_neck_sum.x, -0.75, 0.85), clampf(multi_neck_sum.y, -0.95, 0.95), clampf(multi_neck_sum.z, -0.40, 0.40))
			var bind_nq: Quaternion = pose_obj.get_bind_bone(n_slot)["bind_local_rot"] as Quaternion
			local_rotations[n_slot] = _SkeletonPoseScript.normalize_quat_canonical(bind_nq * _SkeletonPoseScript.euler_vec_to_quat(clamped_n))


func _v2_apply_additive_overlay(pose_obj: SkeletonPose, local_rotations: Array[Quaternion], additive_map: Dictionary) -> void:
	for k_v: Variant in additive_map.keys():
		var k: String = str(k_v)
		var slot: int = pose_obj.find_bone_slot(k)
		if slot < 0:
			continue
		var b_rec: Dictionary = pose_obj.get_bind_bone(slot)
		if _SkeletonPoseScript.is_facial_bone(str(b_rec["name"])) or _SkeletonPoseScript.is_facial_bone(str(b_rec["canonical_name"])):
			continue
		var raw_v: Variant = additive_map[k_v]
		var add_q: Quaternion = _SkeletonPoseScript.euler_vec_to_quat(raw_v as Vector3) if (raw_v is Vector3) else _SkeletonPoseScript.xyzw_to_quat(raw_v)
		local_rotations[slot] = _SkeletonPoseScript.normalize_quat_canonical(local_rotations[slot] * add_q)


func _v2_build_rom_limits_for_rig(
	pose_obj: SkeletonPose,
	topology_id: String,
	species_profile: Dictionary,
	is_combat: bool = false
) -> Dictionary:
	var limits: Dictionary = {}
	var topo_spec: Dictionary = _v2_topologies.get(topology_id, {}) as Dictionary
	var topo_ov: Dictionary = _v2_rom_topology_overrides.get(topology_id, {}) as Dictionary

	# 1. Base ROM from `romConstraints.joints` + `perTopologyOverrides`
	for i: int in range(pose_obj.get_bone_count()):
		var b_rec: Dictionary = pose_obj.get_bind_bone(i)
		var bname: String = str(b_rec["name"])
		var cname: String = str(b_rec["canonical_name"])
		# Wrists (`hand.L` / `hand.R`) are 3-DOF joints, NOT unidirectional elbow hinges!
		if cname == "hand.L" or cname == "hand.R":
			var wrist_entry: Dictionary = {
				"rx": [-1.15, 1.15],
				"ry": [-0.95, 0.95],
				"rz": [-0.95, 0.95],
				"unidirectional_lock": "",
				"flexion_axis": Vector3(1.0, 0.0, 0.0),
			}
			limits[bname] = wrist_entry
			limits[cname] = wrist_entry
			continue
		var rkey: String = str(_v2_canonical_rom_keys.get(cname, _v2_canonical_rom_keys.get(bname, "")))
		if rkey.is_empty() or not _v2_rom_joints.has(rkey):
			continue
		var base_j: Dictionary = (_v2_rom_joints[rkey] as Dictionary).duplicate(true)
		if topo_ov.has(rkey) and topo_ov[rkey] is Dictionary:
			var ov_j: Dictionary = topo_ov[rkey] as Dictionary
			for ok_v: Variant in ov_j.keys():
				base_j[ok_v] = ov_j[ok_v]
		var is_left_joint: bool = cname.ends_with(".L") or cname.contains("_L") or bname.ends_with("_L")
		var is_right_joint: bool = cname.ends_with(".R") or cname.contains("_R") or bname.ends_with("_R")
		var rz_lim: Variant = base_j.get("rz", [-PI, PI])
		if is_left_joint and base_j.has("rzL") and base_j["rzL"] is Array:
			rz_lim = base_j["rzL"]
		elif is_right_joint and base_j.has("rzR") and base_j["rzR"] is Array:
			rz_lim = base_j["rzR"]
		var ulock_raw: Variant = base_j.get("unidirectionalLock", "")
		var ulock_str: String = str(ulock_raw) if ulock_raw != null else ""
		var entry: Dictionary = {
			"rx": base_j.get("rx", [-PI, PI]),
			"ry": base_j.get("ry", [-PI, PI]),
			"rz": rz_lim,
			"unidirectional_lock": ulock_str,
			"flexion_axis": Vector3(1.0, 0.0, 0.0),
		}
		if base_j.has("bendRad") and base_j["bendRad"] != null:
			entry["bend_cone_rad"] = float(base_j["bendRad"])
		limits[bname] = entry
		if not cname.is_empty():
			limits[cname] = entry

	# 1b. Humanoid combat spherical shoulder & torso mobility envelope (mirrors Rust combat.rs::clamp_humanoid_bone_rom)
	if is_combat and topology_id == "humanoid":
		var combat_overrides: Dictionary = {
			"pelvis": {"rx": [-0.65, 0.75], "ry": [-1.05, 1.05], "rz": [-0.45, 0.45]},
			"spine": {"rx": [-0.55, 0.65], "ry": [-0.85, 0.85], "rz": [-0.45, 0.45]},
			"chest": {"rx": [-0.65, 0.75], "ry": [-1.05, 1.05], "rz": [-0.50, 0.50]},
			"neck": {"rx": [-0.65, 0.65], "ry": [-0.95, 0.95], "rz": [-0.45, 0.45]},
			"head": {"rx": [-0.70, 0.70], "ry": [-1.10, 1.10], "rz": [-0.45, 0.45]},
			"shoulder.L": {"rx": [-0.65, 0.65], "ry": [-0.65, 0.65], "rz": [-0.65, 0.65]},
			"shoulder.R": {"rx": [-0.65, 0.65], "ry": [-0.65, 0.65], "rz": [-0.65, 0.65]},
			"upperArm.L": {"rx": [-2.85, 1.15], "ry": [-1.65, 1.65], "rz": [-1.65, 1.65]},
			"upperArm.R": {"rx": [-2.85, 1.15], "ry": [-1.65, 1.65], "rz": [-1.65, 1.65]},
			"forearm.L": {"rx": [_V2_ELBOW_RX_MIN_RAD, _V2_ELBOW_RX_MAX_RAD], "ry": [-0.95, 0.95], "rz": [-0.65, 0.65], "unidirectional_lock": "negative_only"},
			"forearm.R": {"rx": [_V2_ELBOW_RX_MIN_RAD, _V2_ELBOW_RX_MAX_RAD], "ry": [-0.95, 0.95], "rz": [-0.65, 0.65], "unidirectional_lock": "negative_only"},
		}
		for ck_v: Variant in combat_overrides.keys():
			var ck: String = str(ck_v)
			var co: Dictionary = (combat_overrides[ck_v] as Dictionary).duplicate(true)
			co["flexion_axis"] = Vector3(1.0, 0.0, 0.0)
			if not co.has("unidirectional_lock"):
				co["unidirectional_lock"] = ""
			limits[ck] = co
			var c_slot: int = pose_obj.find_bone_slot(ck)
			if c_slot >= 0:
				limits[str(pose_obj.get_bind_bone(c_slot)["name"])] = co

	# 2. Authoritative hinge `bendSign` & `flexionRangeRad` from `rigTopologies[topology_id].limbs`
	for limb_v: Variant in topo_spec.get("limbs", []) as Array:
		if not (limb_v is Dictionary):
			continue
		var limb: Dictionary = limb_v as Dictionary
		var lbones: Array = limb.get("bones", []) as Array
		var bsign: int = int(limb.get("bendSign", 0))
		if lbones.size() >= 2 and bsign != 0:
			var hinge_name: String = str(lbones[1])
			var f_axis: Vector3 = _SkeletonPoseScript.vec3_from_variant(limb.get("flexionAxis", [1.0, 0.0, 0.0]), Vector3(1.0, 0.0, 0.0))
			var f_range: Array = limb.get("flexionRangeRad", [0.0, 2.30] if bsign > 0 else [-2.35, 0.0]) as Array
			var h_entry: Dictionary = (limits.get(hinge_name, {}) as Dictionary).duplicate(true)
			h_entry["flexion_axis"] = f_axis
			h_entry["unidirectional_lock"] = "positive_only" if bsign > 0 else "negative_only"
			if absf(f_axis.z) > 0.9:
				h_entry["rz"] = f_range
			else:
				h_entry["rx"] = f_range
			h_entry.erase("bend_cone_rad")
			limits[hinge_name] = h_entry
			var h_slot: int = pose_obj.find_bone_slot(hinge_name)
			if h_slot >= 0:
				limits[str(pose_obj.get_bind_bone(h_slot)["name"])] = h_entry

	# 3. Species-calibrated limb & neck ROM bounds from `species_profiles.json`
	if not species_profile.is_empty():
		for lc_v: Variant in species_profile.get("limbChains", []) as Array:
			if not (lc_v is Dictionary):
				continue
			var lc: Dictionary = lc_v as Dictionary
			var lb: Array = lc.get("bones", []) as Array
			var lrs: Array = lc.get("limitsRad", []) as Array
			for idx: int in range(mini(lb.size(), lrs.size())):
				var bn: String = str(lb[idx])
				var lr: Dictionary = lrs[idx] as Dictionary
				var sp_entry: Dictionary = (limits.get(bn, {}) as Dictionary).duplicate(true)
				if lr.has("rx"):
					sp_entry["rx"] = lr["rx"]
				if lr.has("ry"):
					sp_entry["ry"] = lr["ry"]
				if lr.has("rz"):
					sp_entry["rz"] = lr["rz"]
				sp_entry.erase("bend_cone_rad")
				limits[bn] = sp_entry
				var b_slot: int = pose_obj.find_bone_slot(bn)
				if b_slot >= 0:
					limits[str(pose_obj.get_bind_bone(b_slot)["name"])] = sp_entry
		var nc: Dictionary = species_profile.get("neckChain", {}) as Dictionary
		var nb_arr: Array = nc.get("bones", []) as Array
		for nb_v: Variant in nb_arr:
			var nbn: String = str(nb_v)
			var n_entry: Dictionary = (limits.get(nbn, {}) as Dictionary).duplicate(true)
			if nc.has("maxPitchRadPerBone"):
				n_entry["rx"] = nc["maxPitchRadPerBone"]
			if nc.has("maxYawRadPerBone"):
				n_entry["ry"] = nc["maxYawRadPerBone"]
			n_entry.erase("bend_cone_rad")
			limits[nbn] = n_entry

	return limits


func _v2_compute_secondary_follows(
	pose_obj: SkeletonPose,
	fk_committed: Dictionary,
	combat_eval: Dictionary,
	body_scale_profile: Dictionary
) -> Dictionary:
	var out: Dictionary = {}
	var by_canon: Dictionary = fk_committed.get("by_canonical", {}) as Dictionary
	var by_name: Dictionary = fk_committed.get("by_name", {}) as Dictionary
	if by_canon.has("head") or by_name.has("head"):
		var h_tf: Dictionary = by_canon.get("head", by_name.get("head", {})) as Dictionary
		out["head_eye"] = {
			"parent_bone": str(h_tf.get("name", "head")),
			"world_position_m": h_tf.get("position_m", Vector3.ZERO),
			"world_rotation": _SkeletonPoseScript.quat_to_xyzw(h_tf.get("rotation", Quaternion.IDENTITY) as Quaternion),
		}
	if not combat_eval.is_empty():
		var grip_len: float = float(body_scale_profile.get("handGripLenM", 0.07))
		var p_sock: String = str(combat_eval.get("primary_grip_socket", "grip.R"))
		var p_hand: String = "hand.L" if p_sock.ends_with(".L") else "hand.R"
		var p_slot: int = pose_obj.find_bone_slot(p_hand)
		if p_slot >= 0:
			var p_pos: Vector3 = (fk_committed["positions"] as Array)[p_slot] as Vector3
			var p_rot: Quaternion = (fk_committed["rotations"] as Array)[p_slot] as Quaternion
			out["primary_grip"] = {
				"socket_id": p_sock,
				"parent_bone": str(pose_obj.get_bind_bone(p_slot)["name"]),
				"world_position_m": p_pos + (p_rot * Vector3(0.0, -grip_len, 0.0)),
				"world_rotation": _SkeletonPoseScript.quat_to_xyzw(p_rot),
			}
		out["weapon_tip_world_m"] = combat_eval.get("weapon_tip_world_m", Vector3.ZERO)
		if combat_eval.has("secondary_grip_solved_world_m"):
			out["secondary_grip_world_m"] = combat_eval["secondary_grip_solved_world_m"]
	return out


func normalize_creature_archetype(archetype_str: String) -> String:
	var k: String = archetype_str.strip_edges().to_lower()
	match k:
		"quadruped":
			return "quadruped"
		"biped", "colossal_boss":
			return "biped"
		"avian", "avian_winged", "winged_drake":
			return "avian_winged"
		"arachnid", "crustacean_arachnid":
			return "crustacean_arachnid"
		"aquatic", "serpentine_aquatic":
			return "aquatic"
		"serpentine":
			return "serpentine"
		"gel", "slime", "slime_elemental":
			return "gel"
		"floating_ethereal":
			return "floating_ethereal"
		_:
			return "quadruped"


func get_archetype_action_catalog(archetype_str: String) -> Dictionary:
	var canon: String = normalize_creature_archetype(archetype_str)
	if ARCHETYPE_ACTION_CATALOG.has(canon):
		return (ARCHETYPE_ACTION_CATALOG[canon] as Dictionary).duplicate(true)
	return (ARCHETYPE_ACTION_CATALOG["quadruped"] as Dictionary).duplicate(true)


func _lookup_extended_clip_metadata(key: String) -> Dictionary:
	if SPECIES_CLIP_METADATA.has(key):
		return SPECIES_CLIP_METADATA[key] as Dictionary
	if BOTW_CAMP_CLIP_METADATA.has(key):
		return BOTW_CAMP_CLIP_METADATA[key] as Dictionary
	if EXPANSION_SPECIES_CLIP_METADATA.has(key):
		return EXPANSION_SPECIES_CLIP_METADATA[key] as Dictionary
	return {}


func resolve_species_action_pose(clip_name: String, archetype_str: String = "", strict_archetype: bool = false) -> Dictionary:
	var key: String = clip_name.strip_edges().to_lower()
	var arch_in: String = archetype_str if not archetype_str.is_empty() else _archetype
	var canon_arch: String = normalize_creature_archetype(arch_in)
	var meta: Dictionary = _lookup_extended_clip_metadata(key)
	if not meta.is_empty():
		var allowed: Array = meta.get("archetypes", []) as Array
		var compatible: bool = allowed.has(canon_arch)
		var use_fallback: bool = strict_archetype and not compatible
		var fallback: String = str(meta.get("fallback", "idle"))
		return {
			"ok": true,
			"key": key,
			"resolved_clip": fallback if use_fallback else key,
			"archetype": canon_arch,
			"compatible": compatible,
			"fallback": fallback,
			"used_fallback": use_fallback,
			"duration": float(meta.get("duration", 1.2)),
			"loop": bool(meta.get("loop", true)),
			"uses_gel_deform": bool(meta.get("uses_gel_deform", false)),
		}
	return {
		"ok": false,
		"key": key,
		"resolved_clip": "idle",
		"archetype": canon_arch,
		"compatible": false,
		"fallback": "idle",
		"used_fallback": true,
		"duration": 1.0,
		"loop": true,
		"uses_gel_deform": false,
	}


func _sp_smooth(v: float) -> float:
	if v <= 0.0:
		return 0.0
	if v >= 1.0:
		return 1.0
	return v * v * (3.0 - 2.0 * v)


func _sp_bell(u: float, start_u: float, end_u: float) -> float:
	if u <= start_u or u >= end_u:
		return 0.0
	return sin(PI * ((u - start_u) / (end_u - start_u)))


func _evaluate_species_authentic_pose(
	prim: String,
	inten: float,
	elapsed_sec: float,
	ph: float,
	h: float,
	l: float
) -> Dictionary:
	var meta: Dictionary = _lookup_extended_clip_metadata(prim)
	var dur: float = maxf(0.2, float(meta.get("duration", 1.25)))
	var t_eff: float = elapsed_sec if elapsed_sec > 0.0001 else (ph / TAU) * dur
	var u: float = fposmod(t_eff, dur) / dur
	var phi: float = u * TAU
	var gain: float = clampf(inten, 0.1, 1.35)
	var lunge_l: float = maxf(l, 0.45 * h) if _archetype == "biped" else l

	var root_offset: Vector3 = Vector3.ZERO
	var root_euler: Vector3 = Vector3.ZERO
	var torso_euler: Vector3 = Vector3.ZERO
	var spine_wave: float = 0.0
	var head_pitch: float = 0.0
	var head_yaw: float = 0.0
	var head_roll: float = 0.0
	var jaw_open: float = 0.0
	var tail_wag: float = 0.0
	var tail_pitch: float = 0.0
	var limb_stride: float = 0.0
	var leg_knee_flex: float = 0.0
	var leg_splay: float = 0.0
	var arm_swing: float = 0.0
	var arm_raise_l: float = 0.0
	var arm_raise_r: float = 0.0
	var elbow_flex_l: float = -0.18
	var elbow_flex_r: float = -0.18
	var wing_flap: float = 0.0
	var wing_asym_l: float = 0.0
	var wing_asym_r: float = 0.0
	var wing_unfold: float = 0.0
	var ear_twitch: float = 0.0
	var core_bob: float = 0.0
	var grounded_legs_locked: bool = false
	var gel_scale: Vector3 = Vector3.ONE

	match prim:
		"wolf_snarl_stalk":
			var snarl: float = 0.5 + 0.5 * sin(2.0 * phi - 0.4)
			root_offset = Vector3(0.0, -minf(0.06, 0.08 * h) * (0.85 + 0.15 * cos(2.0 * phi)), 0.045 * l * sin(phi))
			root_euler = Vector3(0.10 + 0.04 * cos(2.0 * phi), 0.11 * sin(phi), 0.05 * cos(phi))
			torso_euler = Vector3(-0.09 - 0.04 * snarl, -0.14 * sin(phi), -0.05 * cos(phi))
			spine_wave = 0.16 * sin(phi)
			head_pitch = (0.10 - 0.08 * snarl) * gain
			head_yaw = 0.14 * sin(phi + 0.3) * gain
			head_roll = 0.06 * cos(2.0 * phi) * gain
			jaw_open = (0.16 + 0.24 * snarl) * gain
			ear_twitch = (0.32 + 0.08 * snarl) * gain
			limb_stride = 0.28 * sin(phi) * gain
			leg_knee_flex = (0.38 + 0.16 * maxf(0.0, -sin(phi))) * gain
			tail_pitch = 0.14 + 0.05 * snarl
			tail_wag = 0.24 * sin(phi) * gain
		"bear_rear_roar":
			# 3-phase authentic ursine rear-up (~ -0.98 rad) -> lunge & sweeping claw swipe -> grounded settle
			if u < 0.34:
				var r_br: float = _c2_smootherstep(u / 0.34)
				var rvib: float = sin(8.0 * PI * u) * r_br
				var base_rx_b: float = -0.26 if _archetype == "biped" else -0.60
				root_offset = Vector3(0.0, (-minf(0.02, 0.015 * h) if _archetype != "biped" else 0.0) * r_br, -0.06 * l * r_br)
				root_euler = Vector3(base_rx_b * r_br, -0.14 * r_br, 0.04 * rvib)
				torso_euler = Vector3(-0.38 * r_br, -0.22 * r_br, 0.0)
				head_pitch = (0.26 * r_br + 0.04 * rvib) * gain
				head_yaw = 0.12 * rvib * gain
				jaw_open = clampf(0.62 * r_br, 0.0, 0.72) * gain
				ear_twitch = 0.22 * r_br
				arm_raise_l = -1.24 * r_br * gain
				arm_raise_r = -1.24 * r_br * gain
				elbow_flex_l = -0.56 * r_br * gain
				elbow_flex_r = -0.56 * r_br * gain
				leg_knee_flex = 0.36 * r_br * gain
				leg_splay = 0.26 * r_br
				tail_pitch = 0.22 * r_br
			elif u < 0.60:
				var k_br: float = _c2_smootherstep((u - 0.34) / 0.26)
				var base_rx_b: float = -0.26 if _archetype == "biped" else -0.60
				var sw_br: float = sin(PI * k_br)
				root_offset = Vector3(0.0, (-minf(0.02, 0.015 * h) if _archetype != "biped" else 0.0) * (1.0 - 0.5 * k_br), (-0.06 + 0.34 * k_br) * l)
				root_euler = Vector3(base_rx_b + (0.16 - base_rx_b) * k_br, (-0.14 + 0.42 * k_br), 0.05 * sw_br)
				torso_euler = Vector3(-0.38 + 0.58 * k_br, -0.22 + 0.68 * k_br, 0.0)
				head_pitch = 0.26 * (1.0 - 0.65 * k_br) * gain
				head_yaw = -0.28 * sw_br * gain
				jaw_open = clampf(0.62 * (1.0 - 0.35 * k_br), 0.0, 0.72) * gain
				arm_raise_l = (-1.24 + 0.96 * k_br) * gain
				arm_raise_r = (-1.24 + 1.68 * k_br) * gain
				elbow_flex_l = (-0.56 + 0.28 * k_br) * gain
				elbow_flex_r = (-0.56 + 0.36 * k_br) * gain
				leg_knee_flex = (0.36 + 0.14 * sw_br) * gain
				leg_splay = 0.26 * (1.0 - 0.3 * k_br)
				tail_pitch = 0.22 * (1.0 - 0.4 * k_br)
			else:
				var k_st: float = _c2_smootherstep((u - 0.60) / 0.40)
				var rec_st: float = sin(PI * k_st)
				root_offset = Vector3(0.0, -minf(0.025, 0.02 * h) * rec_st, 0.28 * l * (1.0 - k_st))
				root_euler = Vector3(0.16 * (1.0 - k_st), 0.28 * (1.0 - k_st), 0.0)
				torso_euler = Vector3(0.20 * (1.0 - k_st) + 0.06 * rec_st, 0.46 * (1.0 - k_st), 0.0)
				head_pitch = 0.09 * (1.0 - k_st) * gain
				jaw_open = clampf(0.40 * (1.0 - k_st), 0.0, 0.72) * gain
				arm_raise_l = -0.28 * (1.0 - k_st) * gain
				arm_raise_r = 0.44 * (1.0 - k_st) * gain
				elbow_flex_l = -0.28 * (1.0 - k_st) * gain
				elbow_flex_r = -0.20 * (1.0 - k_st) * gain
				leg_knee_flex = (0.36 * (1.0 - k_st) + 0.16 * rec_st) * gain
				leg_splay = 0.18 * (1.0 - k_st)
		"boar_mud_wallow":
			var roll: float = sin(phi)
			var shake: float = sin(3.0 * phi)
			var bob: float = sin(2.0 * phi)
			root_offset = Vector3(0.0, -minf(0.08, 0.10 * h) * (0.68 + 0.32 * (0.5 + 0.5 * bob)), 0.0)
			root_euler = Vector3(0.16 + 0.08 * bob, 0.14 * cos(phi), 0.24 * roll)
			torso_euler = Vector3(0.12, 0.16 * cos(phi), 0.18 * sin(phi + 0.4))
			head_pitch = (0.34 + 0.14 * bob) * gain
			head_yaw = 0.30 * shake * gain
			head_roll = 0.18 * cos(3.0 * phi) * gain
			jaw_open = (0.08 + 0.17 * (0.5 + 0.5 * shake)) * gain
			ear_twitch = 0.24 * sin(3.0 * phi + 0.5)
			limb_stride = 0.22 * bob * gain
			leg_knee_flex = 0.46 * gain
			leg_splay = 0.16 * (0.5 + 0.5 * roll)
			tail_wag = 0.42 * sin(4.0 * phi) * gain
			tail_pitch = 0.18
		"slime_split_pulse":
			var sx: float = 1.0
			var sy: float = 1.0
			var sz: float = 1.0
			var oy: float = 0.0
			var rz: float = 0.0
			if u < 0.36:
				var k: float = _sp_smooth(u / 0.36)
				sx = 1.0 + 0.36 * k
				sy = 1.0 - 0.25 * k
				sz = 1.0 - 0.08 * k
				rz = 0.08 * sin(PI * k)
			elif u < 0.62:
				var k: float = _sp_smooth((u - 0.36) / 0.26)
				sx = 1.36 - 0.54 * k
				sy = 0.75 + 0.51 * k
				sz = 0.92 + 0.08 * k
				oy = 0.045 * h * sin(PI * k)
				rz = -0.10 * sin(PI * k)
			else:
				var k: float = (u - 0.62) / 0.38
				var damp: float = (1.0 - k) * sin(4.0 * PI * k)
				sx = 0.82 + 0.18 * _sp_smooth(k) + 0.14 * damp
				sy = 1.26 - 0.26 * _sp_smooth(k) - 0.12 * damp
				sz = 1.0 + 0.05 * damp
				rz = 0.12 * damp
			gel_scale = Vector3(clampf(sx, 0.65, 1.48), clampf(sy, 0.65, 1.48), clampf(sz, 0.65, 1.48))
			root_offset = Vector3(0.0, maxf(0.0, oy), 0.0)
			root_euler = Vector3(0.0, 0.18 * sin(phi), rz)
			core_bob = 0.42 * sin(phi)
		"slime_absorb":
			var sx: float = 1.0
			var sy: float = 1.0
			var sz: float = 1.0
			var oy: float = 0.0
			var oz: float = 0.0
			var rx: float = 0.0
			if u < 0.32:
				var k: float = _sp_smooth(u / 0.32)
				sx = 1.0 + 0.08 * k
				sy = 1.0 - 0.22 * k
				sz = 1.0 + 0.30 * k
				oz = 0.18 * h * k
				rx = 0.26 * k
			elif u < 0.70:
				var k: float = _sp_smooth((u - 0.32) / 0.38)
				sx = 1.08 + 0.10 * sin(PI * k)
				sy = 0.78 + 0.54 * sin(PI * (0.2 + 0.8 * k))
				sz = 1.30 - 0.16 * k
				oz = 0.18 * h * (1.0 - 0.35 * k)
				oy = 0.035 * h * sin(PI * k)
				rx = 0.26 - 0.38 * k
			else:
				var k: float = (u - 0.70) / 0.30
				var rip: float = (1.0 - k) * sin(5.0 * PI * k)
				sx = 1.08 - 0.08 * _sp_smooth(k) + 0.09 * rip
				sy = 1.08 - 0.08 * _sp_smooth(k) - 0.09 * rip
				sz = 1.14 - 0.14 * _sp_smooth(k) + 0.07 * rip
				oz = 0.117 * h * (1.0 - _sp_smooth(k))
				rx = -0.12 * (1.0 - _sp_smooth(k)) + 0.08 * rip
			gel_scale = Vector3(clampf(sx, 0.65, 1.48), clampf(sy, 0.65, 1.48), clampf(sz, 0.65, 1.48))
			root_offset = Vector3(0.0, maxf(0.0, oy), oz)
			root_euler = Vector3(rx, 0.12 * sin(2.0 * phi), 0.0)
			core_bob = 0.55 * sin(phi)
		"spider_web_drop":
			var drop_bob: float = 0.5 + 0.5 * cos(phi)
			var twist: float = sin(phi)
			var strike: float = sin(2.0 * phi)
			root_offset = Vector3(0.0, (0.12 + 0.14 * drop_bob) * h, 0.0)
			root_euler = Vector3(0.26 + 0.10 * sin(phi), 0.24 * twist, 0.08 * cos(phi))
			torso_euler = Vector3(0.12 * sin(phi), -0.10 * twist, 0.0)
			head_pitch = (0.14 + 0.08 * strike) * gain
			head_yaw = 0.12 * twist * gain
			jaw_open = (0.18 + 0.30 * (0.5 + 0.5 * strike)) * gain
			arm_raise_l = (-0.48 - 0.22 * strike) * gain
			arm_raise_r = (-0.48 - 0.22 * strike) * gain
			elbow_flex_l = -0.32 * gain
			elbow_flex_r = -0.32 * gain
			leg_splay = 0.32 + 0.14 * maxf(0.0, strike)
			leg_knee_flex = 0.30 * gain
			tail_pitch = -0.28 - 0.10 * sin(phi)
		"spider_threat_rear":
			var rear: float = 0.35 + 0.65 * (0.5 + 0.5 * sin(phi - 0.4))
			var wave_l: float = sin(2.0 * phi)
			var wave_r: float = sin(2.0 * phi + 1.15)
			root_offset = Vector3(0.0, minf(0.08, 0.11 * h) * rear, 0.0)
			root_euler = Vector3(-0.44 * rear, 0.12 * sin(phi), 0.0)
			torso_euler = Vector3(-0.15 * rear, 0.0, 0.0)
			head_pitch = -0.18 * rear * gain
			head_yaw = 0.14 * sin(2.0 * phi) * gain
			jaw_open = (0.30 + 0.30 * (0.5 + 0.5 * sin(3.0 * phi))) * gain
			arm_raise_l = (-0.68 * rear - 0.22 * wave_l) * gain
			arm_raise_r = (-0.68 * rear - 0.22 * wave_r) * gain
			elbow_flex_l = -0.30 * gain
			elbow_flex_r = -0.30 * gain
			leg_splay = 0.56 * rear
			leg_knee_flex = 0.35 * rear * gain
			tail_pitch = 0.24 * rear
		"bat_echo_screech":
			var flare: float = 0.35 + 0.65 * (0.5 + 0.5 * sin(phi))
			var sonar: float = sin(3.0 * phi)
			root_offset = Vector3(0.0, (0.10 + 0.05 * sin(2.0 * phi)) * h, 0.0)
			root_euler = Vector3(-0.14 - 0.08 * flare, 0.0, 0.08 * sin(phi))
			torso_euler = Vector3(-0.10 * flare, 0.10 * cos(phi), 0.0)
			wing_unfold = 0.85 * flare
			wing_flap = (0.42 + 0.38 * sin(phi)) * gain
			head_pitch = (-0.18 * flare + 0.06 * sonar) * gain
			head_yaw = 0.26 * cos(phi) * gain
			head_roll = 0.20 * sin(phi) * gain
			jaw_open = (0.20 + 0.48 * (0.5 + 0.5 * sonar)) * gain
			ear_twitch = (-0.22 + 0.24 * sin(4.0 * phi)) * gain
			leg_knee_flex = 0.42 * gain
			tail_pitch = 0.18 * flare
		"bat_swoop_dive":
			var plunge: float = _sp_bell(u, 0.08, 0.64)
			var flare: float = _sp_bell(u, 0.54, 1.0)
			var alt: float = 0.28 * (1.0 - 0.72 * plunge) + 0.10 * flare
			root_offset = Vector3(0.0, maxf(0.06, alt) * h, 0.24 * l * sin(PI * u))
			root_euler = Vector3(0.52 * plunge - 0.44 * flare, 0.0, 0.22 * sin(2.0 * PI * u))
			torso_euler = Vector3(0.16 * plunge - 0.18 * flare, 0.0, 0.0)
			wing_unfold = clampf(0.15 * plunge + 0.95 * flare, 0.0, 1.0)
			wing_flap = (-0.24 * plunge + 0.78 * flare + 0.12 * sin(2.0 * phi)) * gain
			head_pitch = (-0.24 * plunge + 0.18 * flare) * gain
			jaw_open = (0.10 + 0.45 * flare) * gain
			ear_twitch = 0.36 * plunge - 0.18 * flare
			leg_knee_flex = (0.22 * plunge + 0.48 * flare) * gain
			tail_pitch = -0.26 * plunge + 0.34 * flare
		"lizard_swim_ambush":
			var lunge: float = _sp_bell(u, 0.52, 0.88)
			var glide: float = 1.0 - 0.65 * lunge
			var sw: float = sin(2.0 * phi)
			root_offset = Vector3(0.0, -minf(0.08, 0.08 * h) * glide, 0.26 * lunge_l * lunge)
			root_euler = Vector3((0.24 if _archetype == "biped" else 0.10) * glide + 0.14 * lunge, 0.24 * sw * glide, 0.08 * cos(2.0 * phi) * glide)
			torso_euler = Vector3(0.18 * glide - 0.08 * lunge, 0.26 * sin(2.0 * phi - 0.75) * glide - 0.18 * lunge, 0.0)
			spine_wave = 0.36 * sw * glide
			head_pitch = (-0.12 * glide + 0.26 * lunge) * gain
			head_yaw = -0.20 * sw * glide * gain
			jaw_open = (0.08 + 0.56 * _sp_bell(u, 0.50, 0.86)) * gain
			arm_raise_l = (0.44 * glide - 1.15 * lunge) * gain
			arm_raise_r = (0.44 * glide - 1.15 * lunge) * gain
			elbow_flex_l = -(0.45 * glide + 0.24 * lunge) * gain
			elbow_flex_r = -(0.45 * glide + 0.24 * lunge) * gain
			limb_stride = 0.28 * sw * glide * gain
			leg_knee_flex = (0.48 * glide + 0.32 * lunge) * gain
			tail_wag = (0.42 + 0.20 * lunge) * sin(2.0 * phi - 0.85) * gain
		"shamble_lunge":
			var lunge: float = _sp_bell(u, 0.48, 0.88)
			var limp: float = 1.0 - lunge
			var stag: float = sin(phi)
			root_offset = Vector3(0.0, -minf(0.022, 0.015 * h) * (0.4 + 0.6 * absf(stag)), 0.24 * lunge_l * lunge)
			root_euler = Vector3(0.12 * limp + 0.18 * lunge, 0.14 * stag * limp, 0.14 * limp * (0.5 + 0.5 * stag) - 0.05 * lunge)
			torso_euler = Vector3(0.18 * limp + 0.18 * lunge, 0.20 * stag * limp, 0.18 * limp)
			head_pitch = (0.16 * limp - 0.18 * lunge) * gain
			head_yaw = -0.14 * stag * gain
			head_roll = -0.22 * (1.0 - 0.5 * lunge) * gain
			jaw_open = (0.18 + 0.44 * _sp_bell(u, 0.44, 0.90)) * gain
			arm_raise_l = (-0.70 * limp - 1.24 * lunge) * gain
			arm_raise_r = (-0.32 * limp - 1.24 * lunge) * gain
			elbow_flex_l = -(0.62 * limp + 0.24 * lunge) * gain
			elbow_flex_r = -(0.62 * limp + 0.24 * lunge) * gain
			limb_stride = (0.26 * limp + 0.36 * lunge) * gain
			leg_knee_flex = (0.26 + 0.44 * lunge) * gain
		"corpse_feast":
			var chk: float = _sp_bell(u, 0.62, 0.88)
			var gnaw: float = sin(4.0 * phi) * (1.0 - chk)
			var tear: float = cos(4.0 * phi) * (1.0 - chk)
			root_offset = Vector3(0.0, -minf(0.075, 0.065 * h) * (1.0 - 0.25 * chk), 0.0)
			root_euler = Vector3((0.24 if _archetype == "biped" else 0.16) * (1.0 - 0.35 * chk), 0.10 * tear, 0.0)
			torso_euler = Vector3(0.26 * (1.0 - 0.45 * chk), 0.14 * tear + 0.18 * chk, 0.0)
			head_pitch = (0.34 + 0.16 * gnaw - 0.48 * chk) * gain
			head_yaw = (0.18 * tear + 0.44 * chk) * gain
			head_roll = (0.10 * tear + 0.16 * chk) * gain
			jaw_open = (0.14 + 0.38 * (0.5 + 0.5 * sin(4.0 * phi))) * (1.0 - 0.65 * chk) * gain
			arm_raise_l = (-0.74 * (1.0 - 0.35 * chk) - 0.24 * gnaw) * gain
			arm_raise_r = (-0.74 * (1.0 - 0.35 * chk) + 0.24 * gnaw) * gain
			elbow_flex_l = -(0.62 + 0.22 * absf(gnaw)) * gain
			elbow_flex_r = -(0.62 + 0.22 * absf(gnaw)) * gain
			leg_knee_flex = (0.74 if _archetype == "biped" else 0.38) * gain
			tail_wag = 0.22 * tear * gain
		"boulder_heave":
			var pickup: float = (1.0 - _sp_smooth((u - 0.22) / 0.12)) if u < 0.34 else 0.0
			var lift: float = _sp_bell(u, 0.24, 0.70)
			var throw_w: float = _sp_bell(u, 0.58, 1.0)
			root_offset = Vector3(0.0, -minf(0.045, 0.022 * h) * pickup - minf(0.025, 0.015 * h) * throw_w, -0.06 * lunge_l * lift + 0.22 * lunge_l * throw_w)
			root_euler = Vector3(0.18 * pickup - 0.14 * lift + 0.20 * throw_w, 0.18 * lift - 0.32 * throw_w, 0.0)
			torso_euler = Vector3(0.20 * pickup - 0.22 * lift + 0.20 * throw_w, 0.20 * lift - 0.34 * throw_w, 0.0)
			head_pitch = (0.24 * pickup - 0.28 * lift + 0.14 * throw_w) * gain
			head_yaw = (-0.12 * lift + 0.20 * throw_w) * gain
			jaw_open = (0.12 + 0.44 * _sp_bell(u, 0.34, 0.92)) * gain
			var arm_rx: float = -0.58 * pickup - 1.50 * lift + (-0.28 + 0.36 * _sp_smooth((u - 0.65) / 0.30)) * throw_w
			var elbow_mag: float = 0.44 * pickup + 0.82 * lift + 0.26 * throw_w
			arm_raise_l = arm_rx * gain
			arm_raise_r = arm_rx * gain
			elbow_flex_l = -elbow_mag * gain
			elbow_flex_r = -elbow_mag * gain
			limb_stride = 0.30 * throw_w * gain
			leg_knee_flex = (0.78 * pickup + 0.16 * lift + 0.48 * throw_w) * gain
		"troll_regen_crouch":
			var breath: float = sin(phi)
			var pulse: float = 0.5 + 0.5 * breath
			var shudder: float = sin(12.0 * PI * u) * exp(-pow((u - 0.5) * 3.8, 2.0))
			root_offset = Vector3(0.0, -minf(0.065, 0.045 * h) * (0.90 + 0.10 * (1.0 - pulse)), 0.0)
			root_euler = Vector3(0.20 - 0.05 * pulse, 0.0, 0.07 * shudder)
			torso_euler = Vector3(0.26 - 0.10 * breath, 0.06 * shudder, 0.10 * shudder)
			head_pitch = (0.28 - 0.10 * breath) * gain
			head_yaw = 0.12 * shudder * gain
			head_roll = 0.08 * shudder * gain
			jaw_open = (0.10 + 0.22 * pulse) * gain
			ear_twitch = -0.18 + 0.16 * shudder
			arm_raise_l = (-0.72 - 0.12 * breath) * gain
			arm_raise_r = (-0.72 - 0.12 * breath) * gain
			elbow_flex_l = -(1.10 + 0.14 * pulse) * gain
			elbow_flex_r = -(1.10 + 0.14 * pulse) * gain
			leg_knee_flex = (0.74 + 0.08 * (1.0 - pulse)) * gain
		"goatman_ram_butt":
			var windup: float = (1.0 - _sp_smooth((u - 0.28) / 0.10)) if u < 0.38 else 0.0
			var charge: float = _sp_bell(u, 0.32, 0.78)
			var recoil: float = _sp_bell(u, 0.70, 1.0)
			var scrape: float = sin(6.0 * PI * clampf(u / 0.38, 0.0, 1.0)) * windup
			root_offset = Vector3(0.0, -minf(0.02, 0.015 * h) * (0.6 * windup + 0.8 * charge), -0.10 * lunge_l * windup + 0.32 * lunge_l * charge - 0.08 * lunge_l * recoil)
			root_euler = Vector3(0.12 * windup + 0.14 * charge - 0.14 * recoil, 0.0, 0.0)
			torso_euler = Vector3(0.24 * windup + 0.34 * charge - 0.18 * recoil, 0.0, 0.0)
			head_pitch = (0.34 * windup + 0.44 * charge - 0.28 * recoil) * gain
			head_yaw = 0.20 * sin(8.0 * PI * u) * recoil * gain
			jaw_open = (0.08 + 0.30 * _sp_bell(u, 0.66, 0.98)) * gain
			arm_raise_l = (0.42 * windup + 0.56 * charge - 0.32 * recoil) * gain
			arm_raise_r = (0.42 * windup + 0.56 * charge - 0.32 * recoil) * gain
			elbow_flex_l = -(0.72 * windup + 0.48 * charge + 0.34 * recoil) * gain
			elbow_flex_r = -(0.72 * windup + 0.48 * charge + 0.34 * recoil) * gain
			limb_stride = (0.32 * scrape + 0.36 * charge) * gain
			leg_knee_flex = (0.32 * windup + 0.52 * charge + 0.28 * recoil) * gain
			tail_pitch = -0.24 * charge + 0.22 * recoil
		"rat_burrow_scurry":
			var look_w: float = _sp_bell(u, 0.64, 1.0)
			var dig_w: float = 1.0 - look_w
			var dig_cyc: float = sin(6.0 * phi)
			root_offset = Vector3(0.0, -minf(0.04, 0.07 * h) * dig_w, 0.04 * l * sin(2.0 * phi) * dig_w)
			root_euler = Vector3(0.16 * dig_w - 0.18 * look_w, 0.10 * sin(3.0 * phi) * dig_w, 0.0)
			torso_euler = Vector3(0.20 * dig_w - 0.16 * look_w, 0.14 * cos(3.0 * phi) * dig_w + 0.18 * sin(4.0 * phi) * look_w, 0.0)
			head_pitch = (0.30 * dig_w - 0.32 * look_w) * gain
			head_yaw = (0.14 * sin(6.0 * phi) * dig_w + 0.42 * sin(6.0 * phi) * look_w) * gain
			ear_twitch = (0.18 * dig_w - 0.30 * look_w) * gain
			limb_stride = 0.40 * dig_cyc * dig_w * gain
			leg_knee_flex = (0.36 * dig_w + 0.46 * look_w) * gain
			tail_wag = (0.42 * sin(4.0 * phi) * dig_w + 0.16 * sin(2.0 * phi) * look_w) * gain
			tail_pitch = 0.14 * dig_w - 0.10 * look_w
		"bandit_whistle_signal":
			var whistle: float = (1.0 - _sp_smooth((u - 0.36) / 0.12)) if u < 0.48 else 0.0
			var rally: float = _sp_bell(u, 0.42, 1.0)
			var rally_u: float = clampf((u - 0.42) / 0.58, 0.0, 1.0)
			var rally_wave: float = sin(3.0 * PI * rally_u)
			root_euler = Vector3(0.0, -0.10 * whistle + 0.22 * (1.0 - 2.0 * rally_u) * rally, 0.0)
			torso_euler = Vector3(-0.08 * whistle + 0.08 * rally, -0.14 * whistle + 0.26 * rally_wave * rally, 0.0)
			head_pitch = (-0.16 * whistle - 0.06 * rally) * gain
			head_yaw = (-0.22 * sin(2.0 * PI * u) * whistle + 0.34 * rally_wave * rally) * gain
			jaw_open = 0.16 * _sp_bell(u, 0.02, 0.48) * gain
			arm_raise_r = (-1.08 * whistle + (-1.12 + 0.38 * rally_wave) * rally) * gain
			elbow_flex_r = -(1.18 * whistle + 0.28 * rally) * gain
			arm_raise_l = (-0.22 * whistle - 0.82 * rally) * gain
			elbow_flex_l = -(0.46 * whistle + 0.38 * rally) * gain
			limb_stride = 0.16 * rally * gain
			leg_knee_flex = (0.08 * whistle + 0.24 * rally) * gain
		"dragonkin_flame_roar":
			var inhale: float = (1.0 - _sp_smooth((u - 0.26) / 0.12)) if u < 0.38 else 0.0
			var blast: float = _sp_bell(u, 0.28, 0.84)
			var tremor: float = sin(10.0 * PI * u) * blast
			root_offset = Vector3(0.0, -minf(0.04, 0.025 * h) * inhale, -0.07 * lunge_l * inhale + 0.16 * lunge_l * blast)
			root_euler = Vector3(-0.16 * inhale + 0.14 * blast, 0.10 * sin(2.0 * PI * u) * blast, 0.0)
			torso_euler = Vector3(-0.26 * inhale + 0.20 * blast, 0.16 * sin(2.0 * PI * u) * blast, 0.0)
			head_pitch = (-0.28 * inhale + 0.18 * blast + 0.06 * tremor) * gain
			head_yaw = 0.22 * sin(2.0 * PI * u) * blast * gain
			jaw_open = (0.10 + 0.60 * blast * (0.88 + 0.12 * sin(12.0 * PI * u))) * gain
			wing_unfold = clampf(0.52 * inhale + 0.88 * blast, 0.0, 1.0)
			wing_flap = (0.52 * inhale + 0.88 * blast) * gain
			arm_raise_l = (-0.54 * inhale - 0.72 * blast) * gain
			arm_raise_r = (-0.54 * inhale - 0.72 * blast) * gain
			elbow_flex_l = -(0.74 * inhale + 0.48 * blast) * gain
			elbow_flex_r = -(0.74 * inhale + 0.48 * blast) * gain
			limb_stride = 0.26 * blast * gain
			leg_knee_flex = (0.36 * inhale + 0.44 * blast) * gain
			tail_pitch = -0.20 * inhale + 0.26 * blast
			tail_wag = (0.36 * blast + 0.18 * inhale) * sin(2.0 * phi) * gain
		"griffin_sky_pounce":
			var crouch: float = (1.0 - _sp_smooth((u - 0.20) / 0.10)) if u < 0.30 else 0.0
			var leap: float = _sp_bell(u, 0.22, 0.72)
			var land: float = _sp_bell(u, 0.64, 1.0)
			root_offset = Vector3(0.0, -minf(0.055, 0.05 * h) * crouch + 0.22 * h * leap - minf(0.06, 0.05 * h) * land, -0.06 * l * crouch + 0.26 * l * leap + 0.10 * l * land)
			root_euler = Vector3(0.18 * crouch - 0.26 * leap + 0.16 * land, 0.0, 0.0)
			torso_euler = Vector3(0.16 * crouch - 0.20 * leap + 0.14 * land, 0.0, 0.0)
			head_pitch = (0.24 * crouch + 0.18 * leap - 0.12 * land) * gain
			wing_unfold = clampf(0.74 * crouch + 0.92 * leap + 0.38 * land, 0.0, 1.0)
			wing_flap = (0.74 * crouch + (0.65 + 0.42 * sin(2.0 * phi)) * leap + 0.38 * land) * gain
			limb_stride = (0.58 * leap - 0.20 * crouch) * gain
			leg_knee_flex = (0.46 * crouch + 0.26 * leap + 0.46 * land) * gain
			tail_pitch = -0.18 * crouch + 0.42 * leap - 0.16 * land
			tail_wag = 0.30 * sin(2.0 * phi) * gain
		"harpy_shriek_gust":
			var draw_back: float = (1.0 - _sp_smooth((u - 0.24) / 0.12)) if u < 0.36 else 0.0
			var gust: float = _sp_bell(u, 0.26, 0.84)
			var wing_clap: float = sin(4.0 * PI * u) * gust
			root_offset = Vector3(0.0, (0.06 + 0.10 * gust + 0.04 * draw_back) * h, 0.0)
			root_euler = Vector3(-0.18 * draw_back + 0.14 * gust, 0.0, 0.08 * sin(2.0 * phi))
			torso_euler = Vector3(-0.22 * draw_back + 0.20 * gust, 0.0, 0.0)
			head_pitch = (-0.30 * draw_back + 0.24 * gust) * gain
			head_yaw = 0.22 * sin(3.0 * phi) * gust * gain
			jaw_open = (0.14 + 0.54 * gust * (0.86 + 0.14 * sin(14.0 * PI * u))) * gain
			ear_twitch = (-0.24 * draw_back + 0.28 * gust) * gain
			wing_unfold = clampf(0.82 * draw_back + 0.90 * gust, 0.0, 1.0)
			wing_flap = (0.82 * draw_back + (0.35 + 0.68 * wing_clap) * gust) * gain
			arm_raise_l = (-0.92 * draw_back - 0.68 * gust + 0.32 * wing_clap) * gain
			arm_raise_r = (-0.92 * draw_back - 0.68 * gust + 0.32 * wing_clap) * gain
			elbow_flex_l = -(0.46 * draw_back + 0.34 * gust) * gain
			elbow_flex_r = -(0.46 * draw_back + 0.34 * gust) * gain
			leg_knee_flex = (0.44 * draw_back + 0.62 * gust) * gain
			tail_pitch = -0.24 * draw_back + 0.36 * gust
		"dryad_vine_bloom":
			var gather: float = 0.5 - 0.5 * cos(phi)
			var bloom: float = 0.5 + 0.5 * sin(phi - 0.6)
			var sway: float = sin(phi)
			root_offset = Vector3(0.0, -minf(0.04, 0.03 * h) * (1.0 - bloom), 0.0)
			root_euler = Vector3(0.06 * (1.0 - bloom) - 0.06 * bloom, 0.14 * sway, 0.0)
			torso_euler = Vector3(0.14 * (1.0 - bloom) - 0.18 * bloom, 0.18 * sway, 0.08 * cos(phi))
			head_pitch = (0.12 * (1.0 - bloom) - 0.24 * bloom) * gain
			head_yaw = -0.14 * sway * gain
			head_roll = 0.10 * sway * gain
			ear_twitch = 0.14 * bloom * gain
			arm_raise_l = (-0.68 * gather - 1.38 * bloom - 0.14 * sway) * gain
			arm_raise_r = (-0.68 * gather - 1.38 * bloom + 0.14 * sway) * gain
			elbow_flex_l = -(0.96 * (1.0 - bloom) + 0.34 * bloom) * gain
			elbow_flex_r = -(0.96 * (1.0 - bloom) + 0.34 * bloom) * gain
			leg_knee_flex = (0.44 * (1.0 - bloom) + 0.14 * bloom) * gain
			tail_wag = 0.26 * sway * gain
		"treant_root_slam":
			var heave: float = (1.0 - _sp_smooth((u - 0.32) / 0.12)) if u < 0.44 else 0.0
			var slam: float = _sp_bell(u, 0.36, 0.76)
			var quake: float = _sp_bell(u, 0.68, 1.0) * sin(12.0 * PI * u)
			root_offset = Vector3(0.0, minf(0.04, 0.02 * h) * heave - minf(0.085, 0.045 * h) * slam, -0.05 * lunge_l * heave + 0.14 * lunge_l * slam)
			root_euler = Vector3(-0.14 * heave + 0.22 * slam, 0.0, 0.05 * quake)
			torso_euler = Vector3(-0.28 * heave + 0.36 * slam, 0.0, 0.08 * quake)
			head_pitch = (-0.26 * heave + 0.32 * slam) * gain
			jaw_open = (0.08 + 0.38 * slam) * gain
			arm_raise_l = (-1.46 * heave + 0.22 * slam) * gain
			arm_raise_r = (-1.46 * heave + 0.22 * slam) * gain
			elbow_flex_l = -(0.62 * heave + 0.26 * slam + 0.20 * absf(quake)) * gain
			elbow_flex_r = -(0.62 * heave + 0.26 * slam + 0.20 * absf(quake)) * gain
			limb_stride = 0.28 * heave * gain
			leg_knee_flex = (0.38 * heave + 0.68 * slam) * gain
		"vampire_cape_stalk":
			var stride: float = sin(phi)
			var glide: float = cos(phi)
			root_offset = Vector3(0.0, -minf(0.05, 0.035 * h) * (0.85 + 0.15 * cos(2.0 * phi)), 0.05 * lunge_l * stride)
			root_euler = Vector3(0.10, -0.18 + 0.14 * stride, 0.0)
			torso_euler = Vector3(0.14, -0.22 + 0.18 * stride, 0.06 * glide)
			head_pitch = -0.12 * gain
			head_yaw = (0.28 - 0.12 * stride) * gain
			head_roll = -0.08 * gain
			ear_twitch = -0.12 * gain
			arm_raise_l = (-1.08 + 0.10 * glide) * gain
			elbow_flex_l = -1.24 * gain
			arm_raise_r = (-0.34 - 0.22 * stride) * gain
			elbow_flex_r = -(0.58 + 0.14 * absf(stride)) * gain
			limb_stride = 0.34 * stride * gain
			leg_knee_flex = (0.34 + 0.26 * maxf(0.0, -stride)) * gain
			tail_pitch = 0.24 + 0.16 * sin(2.0 * phi)
			tail_wag = 0.28 * glide * gain
		"werewolf_moon_howl":
			var crouch: float = (1.0 - _sp_smooth((u - 0.16) / 0.10)) if u < 0.26 else 0.0
			var howl: float = _sp_bell(u, 0.18, 0.88)
			var vibrato: float = sin(10.0 * PI * u) * howl
			root_offset = Vector3(0.0, -minf(0.055, 0.04 * h) * crouch, 0.0)
			root_euler = Vector3(0.18 * crouch - 0.18 * howl, 0.0, 0.0)
			torso_euler = Vector3(0.24 * crouch - 0.34 * howl, 0.0, 0.05 * vibrato)
			head_pitch = (0.28 * crouch - 0.54 * howl + 0.05 * vibrato) * gain
			head_yaw = 0.10 * sin(2.0 * PI * u) * howl * gain
			jaw_open = (0.12 + 0.58 * howl * (0.90 + 0.10 * sin(10.0 * PI * u))) * gain
			ear_twitch = 0.26 * howl * gain
			arm_raise_l = (-0.64 * crouch - 0.86 * howl) * gain
			arm_raise_r = (-0.64 * crouch - 0.86 * howl) * gain
			elbow_flex_l = -(0.96 * crouch + 0.44 * howl) * gain
			elbow_flex_r = -(0.96 * crouch + 0.44 * howl) * gain
			leg_knee_flex = (0.68 * crouch + 0.24 * howl) * gain
			tail_pitch = -0.16 * crouch + 0.30 * howl
			tail_wag = 0.24 * sin(2.0 * phi) * gain
		"ghost_phase_wail":
			var wail: float = 0.5 + 0.5 * sin(phi - 0.3)
			var sway: float = sin(phi)
			var shimmer: float = sin(3.0 * phi)
			var g_sx: float = clampf(0.94 - 0.08 * wail + 0.05 * shimmer, 0.65, 1.48)
			var g_sy: float = clampf(1.04 + 0.18 * wail, 0.65, 1.48)
			var g_sz: float = clampf(0.96 + 0.06 * cos(2.0 * phi), 0.65, 1.48)
			gel_scale = Vector3(g_sx, g_sy, g_sz)
			root_offset = Vector3(0.0, (0.04 + 0.06 * wail) * h, 0.0)
			root_euler = Vector3(-0.14 * wail + 0.06 * cos(phi), 0.16 * sway, 0.10 * cos(phi))
			torso_euler = Vector3(-0.20 * wail + 0.08 * cos(phi), 0.18 * sway, 0.12 * cos(phi))
			head_pitch = (-0.34 * wail + 0.08 * shimmer) * gain
			head_yaw = 0.20 * sway * gain
			head_roll = 0.14 * cos(phi) * gain
			jaw_open = (0.20 + 0.48 * (0.5 + 0.5 * sin(2.0 * phi - 0.3))) * gain
			arm_raise_l = (-0.96 - 0.34 * wail - 0.18 * sway) * gain
			arm_raise_r = (-0.96 - 0.34 * wail + 0.18 * sway) * gain
			elbow_flex_l = -(0.42 + 0.28 * (1.0 - wail)) * gain
			elbow_flex_r = -(0.42 + 0.28 * (1.0 - wail)) * gain
			tail_pitch = 0.22 * wail + 0.18 * sin(2.0 * phi)
			tail_wag = 0.34 * sway * gain
			core_bob = 0.36 * sway
		"elemental_core_surge":
			var charge: float = (1.0 - _sp_smooth((u - 0.28) / 0.10)) if u < 0.38 else 0.0
			var burst: float = _sp_bell(u, 0.30, 0.78)
			var ripple: float = ((1.0 - u) * sin(6.0 * PI * u)) if u > 0.65 else 0.0
			var e_sx: float = clampf(1.0 + 0.14 * charge - 0.10 * burst + 0.08 * ripple, 0.65, 1.48)
			var e_sy: float = clampf(1.0 - 0.14 * charge + 0.24 * burst - 0.06 * ripple, 0.65, 1.48)
			var e_sz: float = clampf(1.0 + 0.12 * charge - 0.08 * burst + 0.06 * ripple, 0.65, 1.48)
			gel_scale = Vector3(e_sx, e_sy, e_sz)
			root_offset = Vector3(0.0, (0.02 * charge + 0.11 * burst) * h, 0.0)
			root_euler = Vector3(0.14 * charge - 0.22 * burst, 0.22 * sin(phi), 0.08 * sin(2.0 * phi))
			torso_euler = Vector3(0.22 * charge - 0.28 * burst, 0.22 * sin(phi), 0.0)
			head_pitch = (0.20 * charge - 0.34 * burst) * gain
			head_yaw = -0.16 * sin(phi) * gain
			arm_raise_l = (-0.66 * charge - 1.24 * burst) * gain
			arm_raise_r = (-0.66 * charge - 1.24 * burst) * gain
			elbow_flex_l = -(1.08 * charge + 0.28 * burst) * gain
			elbow_flex_r = -(1.08 * charge + 0.28 * burst) * gain
			tail_pitch = -0.18 * charge + 0.32 * burst
			tail_wag = 0.36 * sin(3.0 * phi) * gain
			core_bob = 0.62 * sin(2.0 * phi)
		"plant_tendril_snap":
			var coil: float = (1.0 - _sp_smooth((u - 0.30) / 0.12)) if u < 0.42 else 0.0
			var snap: float = _sp_bell(u, 0.34, 0.74)
			var gape: float = _sp_bell(u, 0.06, 0.48)
			var chomp: float = _sp_bell(u, 0.44, 0.72)
			root_euler = Vector3(-0.22 * coil + 0.24 * snap, 0.16 * sin(phi), 0.0)
			torso_euler = Vector3(-0.32 * coil + 0.42 * snap, 0.14 * sin(2.0 * phi) * (1.0 - snap), 0.0)
			head_pitch = (-0.30 * coil + 0.44 * snap) * gain
			head_yaw = -0.18 * sin(phi) * gain
			jaw_open = clampf(0.08 + 0.60 * gape - 0.30 * chomp, 0.03, 0.72) * gain
			arm_raise_l = (-0.58 * coil + 0.48 * snap) * gain
			arm_raise_r = (-0.58 * coil + 0.48 * snap) * gain
			elbow_flex_l = -0.34 * coil * gain
			elbow_flex_r = -0.34 * coil * gain
			tail_pitch = -0.18 * coil + 0.22 * snap
			tail_wag = 0.30 * sin(2.0 * phi) * gain
		"antfolk_mandible_rally":
			var clack: float = sin(4.0 * phi)
			var rally: float = 0.5 + 0.5 * sin(phi)
			var sway: float = sin(2.0 * phi)
			root_offset = Vector3(0.0, -minf(0.03, 0.025 * h) * (1.0 - rally), 0.0)
			root_euler = Vector3(0.06 - 0.10 * rally, 0.12 * sin(phi), 0.0)
			torso_euler = Vector3(-0.12 * rally, 0.18 * sin(phi), 0.0)
			head_pitch = (-0.16 * rally + 0.06 * clack) * gain
			head_yaw = 0.22 * cos(phi) * gain
			ear_twitch = (-0.22 + 0.26 * sin(3.0 * phi)) * gain
			arm_raise_r = (-1.18 - 0.24 * rally + 0.16 * sway) * gain
			elbow_flex_r = -(0.34 + 0.20 * (1.0 - rally)) * gain
			arm_raise_l = (-0.56 - 0.16 * sway) * gain
			elbow_flex_l = -0.78 * gain
			limb_stride = 0.20 * rally * gain
			leg_knee_flex = (0.24 + 0.16 * (1.0 - rally)) * gain
			tail_pitch = 0.20 + 0.16 * absf(clack)
			tail_wag = 0.20 * sway * gain
		"leopard_stalk_pounce":
			var stalk: float = (1.0 - _sp_smooth((u - 0.28) / 0.10)) if u < 0.38 else 0.0
			var leap: float = _sp_bell(u, 0.30, 0.74)
			var land: float = _sp_bell(u, 0.68, 1.0)
			var wiggle: float = sin(6.0 * PI * clampf(u / 0.38, 0.0, 1.0)) * stalk
			root_offset = Vector3(0.0, -minf(0.08, 0.095 * h) * stalk + 0.22 * h * leap - minf(0.055, 0.065 * h) * land, -0.05 * l * stalk + 0.32 * l * leap + 0.10 * l * land)
			root_euler = Vector3(0.14 * stalk - 0.28 * leap + 0.16 * land, 0.14 * wiggle, 0.0)
			torso_euler = Vector3(0.16 * stalk - 0.22 * leap + 0.14 * land, -0.12 * wiggle, 0.0)
			head_pitch = (-0.14 * stalk + 0.18 * leap) * gain
			jaw_open = (0.06 + 0.48 * _sp_bell(u, 0.34, 0.78)) * gain
			limb_stride = (0.62 * leap - 0.24 * stalk) * gain
			leg_knee_flex = (0.50 * stalk + 0.22 * leap + 0.42 * land) * gain
			leg_splay = 0.12 * stalk
			tail_pitch = -0.12 * stalk + 0.34 * leap - 0.10 * land
			tail_wag = (0.44 * sin(3.0 * phi) * stalk + 0.24 * sin(2.0 * phi) * leap) * gain

	if not _allows_negative_root_offset_y(prim):
		root_offset.y = maxf(0.0, root_offset.y)

	return {
		"root_offset": root_offset,
		"root_euler": root_euler,
		"torso_euler": torso_euler,
		"spine_wave": spine_wave,
		"head_pitch": head_pitch,
		"head_yaw": head_yaw,
		"head_roll": head_roll,
		"jaw_open": clampf(jaw_open, 0.0, 0.72),
		"tail_wag": tail_wag,
		"tail_pitch": tail_pitch,
		"limb_stride": limb_stride,
		"leg_knee_flex": maxf(0.0, leg_knee_flex),
		"leg_splay": leg_splay,
		"arm_swing": arm_swing,
		"arm_raise_l": arm_raise_l,
		"arm_raise_r": arm_raise_r,
		"elbow_flex_l": minf(elbow_flex_l, 0.0),
		"elbow_flex_r": minf(elbow_flex_r, 0.0),
		"wing_flap": wing_flap,
		"wing_asym_l": wing_asym_l,
		"wing_asym_r": wing_asym_r,
		"wing_unfold": wing_unfold,
		"ear_twitch": ear_twitch,
		"core_bob": core_bob,
		"grounded_legs_locked": grounded_legs_locked,
		"gel_scale": gel_scale,
	}

