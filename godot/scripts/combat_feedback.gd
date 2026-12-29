class_name CombatFeedback
extends Node

## Authoritative combat feedback dispatcher (Blueprint §3.4 310B).
##
## Guarantees:
## - SFX, camera shake, and skill trails ONLY consume published action sequence numbers.
## - Unpublished or non-positive action_seq calls fail closed with "UnpublishedActionSeq".
## - Deduplicates duplicate triggers for the same (action_seq, channel).
## - Tracks input-to-feedback latency in milliseconds for live telemetry.
##
## M3-08 dual-mode tactile layer (data-only, zero nodes, zero RIDs):
## - Hit-stop scheduler (max-merge, capped) with a frame time-scale readout.
## - Directional recoil impulse that decays in place without per-frame allocation.
## - Weapon intent swing/impact cues (slash, thrust, heavy smash, bow draw/release,
##   crossbow reload/fire, shield block/parry, staff spellcast, dodge roll).
## - Fixed-capacity enemy telegraph marker pool styled per M3-07 archetype.
## - Elemental reaction hooks normalized to wet / shock / burn / freeze families.
## - Status-driven per-target feedback profiles.

signal hit_stop_started(duration_s: float, source: String)
signal elemental_feedback(family: String, target_id: String, profile: Dictionary)
signal status_proc_feedback(status_id: String, target_id: String, profile: Dictionary)
signal telegraph_posted(actor_id: String, archetype: String, intent_kind: String)

const HIT_STOP_MAX_S: float = 0.12
const HIT_STOP_TIME_SCALE: float = 0.05
const RECOIL_DECAY_PER_S: float = 14.0
const RECOIL_MAX: float = 1.5
const TELEGRAPH_POOL_CAPACITY: int = 16

const WEAPON_INTENT_CUES: Dictionary = {
	"melee_slash": {"swing_cue": "sword_swing", "impact_cue": "hit_impact", "shake": 0.22, "hitstop_s": 0.045, "recoil": 0.30},
	"melee_thrust": {"swing_cue": "thrust_whoosh", "impact_cue": "hit_pierce", "shake": 0.16, "hitstop_s": 0.040, "recoil": 0.22},
	"melee_heavy_smash": {"swing_cue": "heavy_swing", "impact_cue": "hit_crush", "shake": 0.48, "hitstop_s": 0.085, "recoil": 0.70},
	"bow_draw": {"swing_cue": "bow_creak", "impact_cue": "", "shake": 0.0, "hitstop_s": 0.0, "recoil": 0.0},
	"bow_release": {"swing_cue": "bow_release", "impact_cue": "arrow_thunk", "shake": 0.10, "hitstop_s": 0.036, "recoil": 0.18},
	"crossbow_reload": {"swing_cue": "crossbow_crank", "impact_cue": "", "shake": 0.0, "hitstop_s": 0.0, "recoil": 0.0},
	"crossbow_fire": {"swing_cue": "crossbow_snap", "impact_cue": "bolt_thunk", "shake": 0.20, "hitstop_s": 0.042, "recoil": 0.42},
	"shield_block": {"swing_cue": "shield_raise", "impact_cue": "shield_block", "shake": 0.26, "hitstop_s": 0.050, "recoil": 0.55},
	"shield_parry": {"swing_cue": "shield_raise", "impact_cue": "parry_ring", "shake": 0.34, "hitstop_s": 0.070, "recoil": 0.25},
	"staff_spellcast": {"swing_cue": "spell_charge", "impact_cue": "spell_burst", "shake": 0.18, "hitstop_s": 0.038, "recoil": 0.12},
	"dodge_roll": {"swing_cue": "dodge_whoosh", "impact_cue": "", "shake": 0.10, "hitstop_s": 0.0, "recoil": 0.0},
}

const ELEMENTAL_FAMILY_ALIASES: Dictionary = {
	"wet": "wet", "water": "wet", "vaporize_dampen": "wet", "extinguish": "wet", "steam_extinguish": "wet", "steam": "wet",
	"shock": "shock", "shocked": "shock", "lightning": "shock", "electric": "shock", "electro_charged": "shock",
	"burn": "burn", "burning": "burn", "fire": "burn", "oil_ignition": "burn", "oil_ignition_chain": "burn", "melt": "burn",
	"freeze": "freeze", "frozen": "freeze", "chilled": "freeze", "ice": "freeze", "frost": "freeze", "flash_freeze_surface": "freeze", "melt_surface": "freeze",
}

const ELEMENTAL_FAMILY_PROFILES: Dictionary = {
	"wet": {"tint": Color(0.36, 0.62, 0.95, 1.0), "pulse_hz": 0.8, "shake": 0.0, "cue_id": "splash", "priority": 1},
	"shock": {"tint": Color(0.82, 0.86, 1.0, 1.0), "pulse_hz": 9.0, "shake": 0.18, "cue_id": "zap_crackle", "priority": 3},
	"burn": {"tint": Color(1.0, 0.48, 0.16, 1.0), "pulse_hz": 3.2, "shake": 0.08, "cue_id": "fire_whoomp", "priority": 4},
	"freeze": {"tint": Color(0.70, 0.92, 1.0, 1.0), "pulse_hz": 0.4, "shake": 0.12, "cue_id": "ice_crack", "priority": 2},
}

## Incoming enemy hit feedback profiles (kept strictly separate from locked 11-key WEAPON_INTENT_CUES).
const INCOMING_HIT_PROFILES: Dictionary = {
	"hit": {
		"cue_id": "hit_impact",
		"shake": 0.34,
		"hitstop_s": 0.048,
		"recoil": 0.48,
		"fov_kick_deg": -2.4,
		"actor_kind": "hitspark_star",
		"route_kind": "hit_impact",
		"color": Color(0.96, 0.24, 0.20, 1.0),
	},
	"block": {
		"cue_id": "shield_block",
		"shake": 0.26,
		"hitstop_s": 0.050,
		"recoil": 0.55,
		"fov_kick_deg": 1.6,
		"actor_kind": "parry_dome",
		"route_kind": "sparks",
		"color": Color(0.86, 0.90, 1.0, 1.0),
	},
	"parry": {
		"cue_id": "parry_ring",
		"shake": 0.38,
		"hitstop_s": 0.085,
		"recoil": 0.26,
		"fov_kick_deg": 3.4,
		"actor_kind": "parry_dome",
		"route_kind": "sparks",
		"color": Color(1.0, 0.92, 0.42, 1.0),
	},
	"guard_break": {
		"cue_id": "hit_crush",
		"shake": 0.52,
		"hitstop_s": 0.082,
		"recoil": 0.72,
		"fov_kick_deg": -3.8,
		"actor_kind": "parry_dome",
		"route_kind": "sparks",
		"color": Color(1.0, 0.36, 0.22, 1.0),
	},
	"evaded": {
		"cue_id": "dodge_whoosh",
		"shake": 0.06,
		"hitstop_s": 0.0,
		"recoil": 0.0,
		"fov_kick_deg": 1.2,
		"actor_kind": "",
		"route_kind": "",
		"color": Color(0.68, 0.92, 1.0, 1.0),
	},
}

## Status-proc tactile feedback profiles across physical, venom, control & thermal ailments.
const STATUS_PROC_PROFILES: Dictionary = {
	"bleeding": {"tint": Color(0.86, 0.14, 0.16, 1.0), "shake": 0.12, "cue_id": "hit_pierce", "priority": 3},
	"grievous_wound": {"tint": Color(0.72, 0.08, 0.12, 1.0), "shake": 0.20, "cue_id": "hit_crit", "priority": 4},
	"poisoned": {"tint": Color(0.36, 0.84, 0.28, 1.0), "shake": 0.08, "cue_id": "splash", "priority": 3},
	"envenomed": {"tint": Color(0.24, 0.78, 0.22, 1.0), "shake": 0.14, "cue_id": "splash", "priority": 4},
	"shocked": {"tint": Color(0.82, 0.88, 1.0, 1.0), "shake": 0.18, "cue_id": "zap_crackle", "priority": 3},
	"burning": {"tint": Color(1.0, 0.48, 0.16, 1.0), "shake": 0.10, "cue_id": "fire_whoomp", "priority": 4},
	"webbed": {"tint": Color(0.86, 0.88, 0.82, 1.0), "shake": 0.06, "cue_id": "splash", "priority": 2},
	"stunned": {"tint": Color(1.0, 0.86, 0.34, 1.0), "shake": 0.26, "cue_id": "hit_crush", "priority": 4},
	"silenced": {"tint": Color(0.66, 0.44, 0.94, 1.0), "shake": 0.10, "cue_id": "spell_burst", "priority": 3},
	"scalded": {"tint": Color(1.0, 0.42, 0.26, 1.0), "shake": 0.16, "cue_id": "steam_hiss", "priority": 3},
	"overheated": {"tint": Color(1.0, 0.56, 0.22, 1.0), "shake": 0.06, "cue_id": "fire_whoomp", "priority": 2},
	"chilled": {"tint": Color(0.62, 0.88, 1.0, 1.0), "shake": 0.08, "cue_id": "ice_crack", "priority": 2},
	"frozen": {"tint": Color(0.70, 0.94, 1.0, 1.0), "shake": 0.18, "cue_id": "ice_crack", "priority": 4},
	"wet": {"tint": Color(0.36, 0.62, 0.95, 1.0), "shake": 0.0, "cue_id": "splash", "priority": 1},
}

const ARCHETYPE_TELEGRAPH_STYLES: Dictionary = {
	"melee_bruiser": {"shape": "cone", "color": Color(0.95, 0.38, 0.20, 1.0)},
	"shield_warden": {"shape": "arc", "color": Color(0.80, 0.78, 0.60, 1.0)},
	"ranged_archer": {"shape": "line", "color": Color(0.95, 0.85, 0.30, 1.0)},
	"elemental_caster": {"shape": "circle", "color": Color(0.55, 0.45, 1.0, 1.0)},
	"skirmisher_mobile": {"shape": "dash", "color": Color(0.40, 0.95, 0.60, 1.0)},
	"crowd_controller": {"shape": "ring", "color": Color(0.40, 0.80, 1.0, 1.0)},
	"pack_ecology_swarm": {"shape": "pounce", "color": Color(0.85, 0.55, 0.30, 1.0)},
	"apex_boss": {"shape": "zone", "color": Color(1.0, 0.18, 0.12, 1.0)},
}

## Extended physical weapon game-feel profiles across all 14 combat styles (12+ physical classes).
## Kept strictly separate from WEAPON_INTENT_CUES (which stays locked at 11 canonical cues).
const WEAPON_STYLE_PROFILES: Dictionary = {
	"1h_sword": {
		"style_id": "1h_sword",
		"intent_id": "melee_slash",
		"actor_kind": "slash_arc",
		"finisher_actor": "slash_arc",
		"combo_steps": 3,
		"arc_deg": 112.0,
		"hitstop_s": 0.045,
		"finisher_hitstop_s": 0.068,
		"shake": 0.22,
		"finisher_shake": 0.34,
		"fov_kick_deg": 2.2,
		"recoil": 0.30,
		"swing_sfx": "sword_swing",
		"impact_sfx": "hit_impact",
		"finisher_sfx": "hit_crit",
		"route_kind": "sparks",
		"color": Color(1.0, 0.88, 0.48, 1.0),
	},
	"sword_shield": {
		"style_id": "sword_shield",
		"intent_id": "shield_parry",
		"actor_kind": "slash_arc",
		"finisher_actor": "shield_bash",
		"bash_actor": "shield_bash",
		"parry_actor": "parry_dome",
		"combo_steps": 3,
		"arc_deg": 105.0,
		"hitstop_s": 0.048,
		"finisher_hitstop_s": 0.072,
		"parry_hitstop_s": 0.085,
		"bash_hitstop_s": 0.062,
		"shake": 0.26,
		"finisher_shake": 0.36,
		"parry_shake": 0.38,
		"fov_kick_deg": 2.4,
		"recoil": 0.36,
		"swing_sfx": "sword_swing",
		"impact_sfx": "hit_impact",
		"finisher_sfx": "hit_crit",
		"guard_sfx": "shield_raise",
		"block_sfx": "shield_block",
		"parry_sfx": "parry_ring",
		"route_kind": "sparks",
		"color": Color(1.0, 0.90, 0.42, 1.0),
	},
	"2h_greatsword": {
		"style_id": "2h_greatsword",
		"intent_id": "melee_heavy_smash",
		"actor_kind": "heavy_cleave",
		"finisher_actor": "overhead_slam",
		"combo_steps": 3,
		"arc_deg": 160.0,
		"hitstop_s": 0.065,
		"finisher_hitstop_s": 0.092,
		"shake": 0.42,
		"finisher_shake": 0.56,
		"fov_kick_deg": 4.0,
		"recoil": 0.62,
		"swing_sfx": "heavy_swing",
		"impact_sfx": "hit_crush",
		"finisher_sfx": "hit_crush",
		"route_kind": "hit_impact",
		"color": Color(1.0, 0.72, 0.28, 1.0),
	},
	"2h_hammer": {
		"style_id": "2h_hammer",
		"intent_id": "melee_heavy_smash",
		"actor_kind": "overhead_slam",
		"finisher_actor": "overhead_slam",
		"combo_steps": 3,
		"arc_deg": 95.0,
		"hitstop_s": 0.095,
		"finisher_hitstop_s": 0.110,
		"shake": 0.56,
		"finisher_shake": 0.68,
		"fov_kick_deg": 5.2,
		"recoil": 0.78,
		"swing_sfx": "heavy_swing",
		"impact_sfx": "hit_crush",
		"finisher_sfx": "hit_crush",
		"route_kind": "dust",
		"color": Color(0.98, 0.64, 0.24, 1.0),
	},
	"polearm_spear": {
		"style_id": "polearm_spear",
		"intent_id": "melee_thrust",
		"actor_kind": "thrust_lance",
		"finisher_actor": "thrust_lance",
		"combo_steps": 3,
		"arc_deg": 36.0,
		"hitstop_s": 0.042,
		"finisher_hitstop_s": 0.064,
		"shake": 0.20,
		"finisher_shake": 0.30,
		"fov_kick_deg": 2.8,
		"recoil": 0.24,
		"swing_sfx": "thrust_whoosh",
		"impact_sfx": "hit_pierce",
		"finisher_sfx": "hit_pierce",
		"route_kind": "sparks",
		"color": Color(0.86, 0.94, 1.0, 1.0),
	},
	"1h_axe": {
		"style_id": "1h_axe",
		"intent_id": "melee_heavy_smash",
		"actor_kind": "heavy_cleave",
		"finisher_actor": "overhead_slam",
		"combo_steps": 3,
		"arc_deg": 98.0,
		"hitstop_s": 0.056,
		"finisher_hitstop_s": 0.082,
		"shake": 0.34,
		"finisher_shake": 0.46,
		"fov_kick_deg": 3.0,
		"recoil": 0.48,
		"swing_sfx": "heavy_swing",
		"impact_sfx": "hit_crush",
		"finisher_sfx": "hit_crush",
		"route_kind": "hit_impact",
		"color": Color(1.0, 0.76, 0.34, 1.0),
	},
	"1h_mace": {
		"style_id": "1h_mace",
		"intent_id": "melee_heavy_smash",
		"actor_kind": "overhead_slam",
		"finisher_actor": "overhead_slam",
		"combo_steps": 3,
		"arc_deg": 86.0,
		"hitstop_s": 0.064,
		"finisher_hitstop_s": 0.088,
		"shake": 0.40,
		"finisher_shake": 0.52,
		"fov_kick_deg": 3.4,
		"recoil": 0.54,
		"swing_sfx": "heavy_swing",
		"impact_sfx": "hit_crush",
		"finisher_sfx": "hit_crush",
		"route_kind": "dust",
		"color": Color(0.95, 0.74, 0.38, 1.0),
	},
	"whip": {
		"style_id": "whip",
		"intent_id": "melee_slash",
		"actor_kind": "slash_arc",
		"finisher_actor": "heavy_cleave",
		"combo_steps": 3,
		"arc_deg": 135.0,
		"hitstop_s": 0.036,
		"finisher_hitstop_s": 0.058,
		"shake": 0.18,
		"finisher_shake": 0.28,
		"fov_kick_deg": 2.0,
		"recoil": 0.18,
		"swing_sfx": "thrust_whoosh",
		"impact_sfx": "hit_impact",
		"finisher_sfx": "hit_crit",
		"route_kind": "sparks",
		"color": Color(0.92, 0.80, 0.58, 1.0),
	},
	"dagger_dual": {
		"style_id": "dagger_dual",
		"intent_id": "melee_thrust",
		"actor_kind": "dual_flurry_x",
		"finisher_actor": "dual_flurry_x",
		"combo_steps": 4,
		"arc_deg": 78.0,
		"hitstop_s": 0.030,
		"finisher_hitstop_s": 0.052,
		"shake": 0.14,
		"finisher_shake": 0.26,
		"fov_kick_deg": 1.8,
		"recoil": 0.16,
		"swing_sfx": "dagger_slash",
		"impact_sfx": "hit_pierce",
		"finisher_sfx": "hit_crit",
		"route_kind": "sparks",
		"color": Color(0.88, 0.94, 1.0, 1.0),
	},
	"bow_ranged": {
		"style_id": "bow_ranged",
		"intent_id": "bow_release",
		"actor_kind": "bow_trail",
		"finisher_actor": "bow_trail",
		"combo_steps": 1,
		"arc_deg": 12.0,
		"hitstop_s": 0.036,
		"finisher_hitstop_s": 0.048,
		"shake": 0.12,
		"finisher_shake": 0.18,
		"draw_fov_delta_deg": -6.0,
		"fov_kick_deg": 4.0,
		"recoil": 0.20,
		"draw_sfx": "bow_creak",
		"swing_sfx": "bow_release",
		"impact_sfx": "arrow_thunk",
		"finisher_sfx": "arrow_thunk",
		"route_kind": "sparks",
		"color": Color(0.92, 0.96, 1.0, 1.0),
	},
	"crossbow": {
		"style_id": "crossbow",
		"intent_id": "crossbow_fire",
		"actor_kind": "bolt_streak",
		"finisher_actor": "bolt_streak",
		"combo_steps": 1,
		"arc_deg": 8.0,
		"hitstop_s": 0.044,
		"finisher_hitstop_s": 0.056,
		"shake": 0.24,
		"finisher_shake": 0.30,
		"fov_kick_deg": 3.2,
		"recoil": 0.44,
		"reload_sfx": "crossbow_crank",
		"swing_sfx": "crossbow_snap",
		"impact_sfx": "bolt_thunk",
		"finisher_sfx": "bolt_thunk",
		"route_kind": "sparks",
		"color": Color(1.0, 0.86, 0.52, 1.0),
	},
	"staff_melee": {
		"style_id": "staff_melee",
		"intent_id": "melee_slash",
		"actor_kind": "slash_arc",
		"finisher_actor": "heavy_cleave",
		"combo_steps": 3,
		"arc_deg": 128.0,
		"hitstop_s": 0.048,
		"finisher_hitstop_s": 0.070,
		"shake": 0.26,
		"finisher_shake": 0.36,
		"fov_kick_deg": 2.5,
		"recoil": 0.34,
		"swing_sfx": "thrust_whoosh",
		"impact_sfx": "hit_impact",
		"finisher_sfx": "hit_crush",
		"route_kind": "dust",
		"color": Color(0.84, 0.74, 0.52, 1.0),
	},
	"unarmed": {
		"style_id": "unarmed",
		"intent_id": "melee_slash",
		"actor_kind": "slash_arc",
		"finisher_actor": "shield_bash",
		"combo_steps": 3,
		"arc_deg": 68.0,
		"hitstop_s": 0.038,
		"finisher_hitstop_s": 0.060,
		"shake": 0.18,
		"finisher_shake": 0.30,
		"fov_kick_deg": 1.8,
		"recoil": 0.24,
		"swing_sfx": "dagger_slash",
		"impact_sfx": "hit_impact",
		"finisher_sfx": "hit_crush",
		"route_kind": "dust",
		"color": Color(0.96, 0.90, 0.78, 1.0),
	},
	"hybrid_spellsword": {
		"style_id": "hybrid_spellsword",
		"intent_id": "melee_slash",
		"actor_kind": "slash_arc",
		"finisher_actor": "heavy_cleave",
		"combo_steps": 3,
		"arc_deg": 124.0,
		"hitstop_s": 0.052,
		"finisher_hitstop_s": 0.078,
		"shake": 0.28,
		"finisher_shake": 0.42,
		"fov_kick_deg": 3.0,
		"recoil": 0.34,
		"swing_sfx": "sword_swing",
		"impact_sfx": "spell_burst",
		"finisher_sfx": "hit_crit",
		"route_kind": "spell",
		"color": Color(0.56, 0.84, 1.0, 1.0),
	},
}

const MONSTER_WEAPON_VARIANT_STYLE_MAP: Dictionary = {
	"goblin_shiv_flurry": "dagger_dual",
	"orc_greataxe_cleave": "2h_greatsword",
	"kobold_pick_thrust": "polearm_spear",
	"boarfolk_spear_charge": "polearm_spear",
	"skeleton_halberd_sweep": "polearm_spear",
	"drow_crossbow_snap": "bow_ranged",
	"troll_greatclub_overhead": "2h_hammer",
}

const SPELL_SCHOOL_ALIASES: Dictionary = {
	"fire": "fire", "ignite": "fire", "cinder": "fire", "flame": "fire",
	"frost": "frost", "ice": "frost", "freeze": "frost", "cold": "frost",
	"lightning": "lightning", "electric": "lightning", "shock": "lightning", "storm": "lightning",
	"water": "water", "hydro": "water", "tidal": "water", "splash": "water",
	"arcane": "arcane", "mana": "arcane", "force": "arcane", "wind": "arcane",
	"earth": "earth", "stone": "earth", "quake": "earth", "geo": "earth",
	"nature": "nature", "heal": "nature", "life": "nature", "mend": "nature", "thorn": "nature",
	"shadow": "shadow", "dark": "shadow", "void": "shadow", "curse": "shadow", "necrotic": "shadow",
	"holy": "holy", "radiant": "holy", "light": "holy", "smite": "holy", "sanctify": "holy",
}

## 9 canonical spell school presentation profiles (4-phase charge -> delivery -> detonation -> aftermath).
## Kept strictly separate from ELEMENTAL_FAMILY_PROFILES (4 reaction families).
const SPELL_SCHOOL_PROFILES: Dictionary = {
	"fire": {
		"school_id": "fire",
		"label_zh": "烬焰火术",
		"charge_actor": "spell_sigil",
		"delivery_actor": "spell_orb",
		"detonation_actor": "spell_nova",
		"aftermath_actor": "spell_aftermath",
		"sigil_motif": "solar_hexagram",
		"light_energy": 4.6,
		"aftermath_duration_s": 1.8,
		"route_kind": "flame",
		"charge_sfx": "spell_charge",
		"cast_sfx": "spell_fire",
		"detonation_sfx": "fire_whoomp",
		"color": Color(1.0, 0.44, 0.14, 1.0),
		"accent_color": Color(1.0, 0.82, 0.28, 1.0),
		"fov_kick_deg": 3.2,
		"shake": 0.24,
		"hitstop_s": 0.045,
		"mana_cost": 14.0,
		"damage": 30.0,
	},
	"frost": {
		"school_id": "frost",
		"label_zh": "霜晶冰术",
		"charge_actor": "spell_sigil",
		"delivery_actor": "spell_orb_faceted",
		"detonation_actor": "spell_nova",
		"aftermath_actor": "spell_aftermath",
		"sigil_motif": "six_fold_star",
		"light_energy": 3.5,
		"aftermath_duration_s": 1.6,
		"route_kind": "ice_shards",
		"charge_sfx": "spell_charge",
		"cast_sfx": "spell_ice",
		"detonation_sfx": "ice_crack",
		"color": Color(0.58, 0.92, 1.0, 1.0),
		"accent_color": Color(0.84, 0.97, 1.0, 1.0),
		"fov_kick_deg": 2.8,
		"shake": 0.20,
		"hitstop_s": 0.048,
		"mana_cost": 14.0,
		"damage": 24.0,
	},
	"lightning": {
		"school_id": "lightning",
		"label_zh": "雷弧电术",
		"charge_actor": "spell_sigil",
		"delivery_actor": "spell_lightning_chain",
		"detonation_actor": "spell_lightning_chain",
		"aftermath_actor": "spell_aftermath",
		"sigil_motif": "storm_octagram",
		"light_energy": 5.4,
		"aftermath_duration_s": 1.3,
		"route_kind": "spell",
		"charge_sfx": "spell_charge",
		"cast_sfx": "spell_lightning",
		"detonation_sfx": "zap_crackle",
		"color": Color(0.76, 0.86, 1.0, 1.0),
		"accent_color": Color(0.96, 0.98, 1.0, 1.0),
		"fov_kick_deg": 3.6,
		"shake": 0.28,
		"hitstop_s": 0.052,
		"mana_cost": 16.0,
		"damage": 28.0,
	},
	"water": {
		"school_id": "water",
		"label_zh": "涌泉水术",
		"charge_actor": "spell_sigil",
		"delivery_actor": "spell_orb",
		"detonation_actor": "spell_zone",
		"aftermath_actor": "spell_aftermath",
		"sigil_motif": "tidal_spiral",
		"light_energy": 2.8,
		"aftermath_duration_s": 1.5,
		"route_kind": "splash",
		"charge_sfx": "spell_charge",
		"cast_sfx": "spell_water",
		"detonation_sfx": "splash",
		"color": Color(0.24, 0.72, 1.0, 1.0),
		"accent_color": Color(0.76, 0.94, 1.0, 1.0),
		"fov_kick_deg": 2.4,
		"shake": 0.16,
		"hitstop_s": 0.036,
		"mana_cost": 12.0,
		"damage": 20.0,
	},
	"arcane": {
		"school_id": "arcane",
		"label_zh": "星辉奥术",
		"charge_actor": "spell_sigil",
		"delivery_actor": "spell_beam",
		"detonation_actor": "spell_nova",
		"aftermath_actor": "spell_aftermath",
		"sigil_motif": "celestial_astrolabe",
		"light_energy": 4.2,
		"aftermath_duration_s": 1.5,
		"route_kind": "spell",
		"charge_sfx": "spell_charge",
		"cast_sfx": "spell_arcane",
		"detonation_sfx": "spell_burst",
		"color": Color(0.68, 0.46, 1.0, 1.0),
		"accent_color": Color(0.88, 0.76, 1.0, 1.0),
		"fov_kick_deg": 3.0,
		"shake": 0.22,
		"hitstop_s": 0.042,
		"mana_cost": 15.0,
		"damage": 26.0,
	},
	"earth": {
		"school_id": "earth",
		"label_zh": "岩脉地术",
		"charge_actor": "spell_sigil",
		"delivery_actor": "spell_pillar",
		"detonation_actor": "overhead_slam",
		"aftermath_actor": "spell_aftermath",
		"sigil_motif": "seismic_crag",
		"light_energy": 2.6,
		"aftermath_duration_s": 1.9,
		"route_kind": "dust",
		"charge_sfx": "spell_charge",
		"cast_sfx": "spell_earth",
		"detonation_sfx": "hit_crush",
		"color": Color(0.78, 0.58, 0.32, 1.0),
		"accent_color": Color(0.95, 0.78, 0.46, 1.0),
		"fov_kick_deg": 4.2,
		"shake": 0.44,
		"hitstop_s": 0.072,
		"mana_cost": 15.0,
		"damage": 30.0,
	},
	"nature": {
		"school_id": "nature",
		"label_zh": "青林愈术",
		"charge_actor": "spell_sigil",
		"delivery_actor": "spell_zone",
		"detonation_actor": "spell_zone",
		"aftermath_actor": "spell_aftermath",
		"sigil_motif": "sacred_mandala",
		"light_energy": 3.4,
		"aftermath_duration_s": 1.7,
		"route_kind": "spell",
		"charge_sfx": "spell_charge",
		"cast_sfx": "spell_nature",
		"detonation_sfx": "heal_chime",
		"color": Color(0.34, 0.88, 0.48, 1.0),
		"accent_color": Color(0.84, 1.0, 0.68, 1.0),
		"fov_kick_deg": 1.6,
		"shake": 0.08,
		"hitstop_s": 0.0,
		"mana_cost": 14.0,
		"damage": 14.0,
	},
	"shadow": {
		"school_id": "shadow",
		"label_zh": "幽影暗术",
		"charge_actor": "spell_sigil",
		"delivery_actor": "spell_nova",
		"detonation_actor": "spell_zone",
		"aftermath_actor": "spell_aftermath",
		"sigil_motif": "fractured_eclipse",
		"light_energy": 3.8,
		"aftermath_duration_s": 1.8,
		"route_kind": "spell",
		"charge_sfx": "spell_charge",
		"cast_sfx": "spell_shadow",
		"detonation_sfx": "spell_burst",
		"color": Color(0.46, 0.22, 0.74, 1.0),
		"accent_color": Color(0.80, 0.42, 0.96, 1.0),
		"fov_kick_deg": 2.6,
		"shake": 0.24,
		"hitstop_s": 0.044,
		"mana_cost": 15.0,
		"damage": 26.0,
	},
	"holy": {
		"school_id": "holy",
		"label_zh": "圣辉光术",
		"charge_actor": "spell_sigil",
		"delivery_actor": "spell_pillar",
		"detonation_actor": "spell_nova",
		"aftermath_actor": "spell_aftermath",
		"sigil_motif": "cathedral_mandala",
		"light_energy": 4.8,
		"aftermath_duration_s": 1.6,
		"route_kind": "spell",
		"charge_sfx": "spell_charge",
		"cast_sfx": "spell_holy",
		"detonation_sfx": "spell_burst",
		"color": Color(1.0, 0.92, 0.56, 1.0),
		"accent_color": Color(1.0, 0.98, 0.84, 1.0),
		"fov_kick_deg": 3.0,
		"shake": 0.24,
		"hitstop_s": 0.050,
		"mana_cost": 16.0,
		"damage": 28.0,
	},
}

var _published_actions: Dictionary = {}
var _consumed_channels: Dictionary = {}
var _feedback_log: Array[Dictionary] = []
var last_input_to_feedback_ms: int = 0
var rejected_count: int = 0

signal feedback_dispatched(event: Dictionary)
signal feedback_rejected(action_seq: int, channel: String, reason: String)


func publish_action(action_seq: int, meta: Dictionary = {}) -> bool:
	if action_seq <= 0:
		return false
	_published_actions[action_seq] = meta.duplicate(true)
	return true


func is_action_published(action_seq: int) -> bool:
	return action_seq > 0 and _published_actions.has(action_seq)


func trigger_sfx(
	action_seq: int,
	cue_id: String,
	input_timestamp_ms: int = 0,
	feedback_timestamp_ms: int = 0
) -> Dictionary:
	return _dispatch(action_seq, "sfx", {"cue_id": cue_id}, input_timestamp_ms, feedback_timestamp_ms)


func trigger_shake(
	action_seq: int,
	intensity: float,
	duration_ms: int,
	input_timestamp_ms: int = 0,
	feedback_timestamp_ms: int = 0
) -> Dictionary:
	return _dispatch(
		action_seq,
		"shake",
		{
			"intensity": clampf(intensity, 0.0, 2.0),
			"duration_ms": maxi(0, duration_ms),
		},
		input_timestamp_ms,
		feedback_timestamp_ms
	)


func trigger_skill_trail(
	action_seq: int,
	skill_id: String,
	origin: Vector3,
	target: Vector3,
	input_timestamp_ms: int = 0,
	feedback_timestamp_ms: int = 0
) -> Dictionary:
	return _dispatch(
		action_seq,
		"skill_trail",
		{
			"skill_id": skill_id,
			"origin": origin,
			"target": target,
		},
		input_timestamp_ms,
		feedback_timestamp_ms
	)


func _dispatch(
	action_seq: int,
	channel: String,
	payload: Dictionary,
	input_timestamp_ms: int,
	feedback_timestamp_ms: int
) -> Dictionary:
	if not is_action_published(action_seq):
		rejected_count += 1
		feedback_rejected.emit(action_seq, channel, "UnpublishedActionSeq")
		return {
			"ok": false,
			"reason": "UnpublishedActionSeq",
			"action_seq": action_seq,
			"channel": channel,
		}

	var dedup_key: String = "%d:%s" % [action_seq, channel]
	if _consumed_channels.has(dedup_key):
		return {
			"ok": false,
			"reason": "DuplicateFeedbackForActionSeq",
			"action_seq": action_seq,
			"channel": channel,
		}

	_consumed_channels[dedup_key] = true
	var latency_ms: int = maxi(0, feedback_timestamp_ms - input_timestamp_ms) if feedback_timestamp_ms >= input_timestamp_ms else 0
	last_input_to_feedback_ms = latency_ms

	var record: Dictionary = {
		"ok": true,
		"action_seq": action_seq,
		"channel": channel,
		"payload": payload,
		"latency_ms": latency_ms,
	}
	_feedback_log.append(record)
	feedback_dispatched.emit(record)
	return record


func get_feedback_log() -> Array[Dictionary]:
	return _feedback_log.duplicate(true)


func clear_state() -> void:
	_published_actions.clear()
	_consumed_channels.clear()
	_feedback_log.clear()
	last_input_to_feedback_ms = 0
	rejected_count = 0
	_hit_stop_remaining_s = 0.0
	_hit_stop_count = 0
	_recoil = Vector3.ZERO
	for slot: Dictionary in _telegraph_pool:
		slot["active"] = false
		slot["remaining_ms"] = 0
	_elemental_hooks.clear()
	_status_feedback.clear()


# =============================================================================
# M3-08 Hit-Stop Scheduler, Recoil, Weapon Cues, Telegraphs, Elemental & Status
# =============================================================================

var _hit_stop_remaining_s: float = 0.0
var _hit_stop_count: int = 0
var _recoil: Vector3 = Vector3.ZERO
var _telegraph_pool: Array[Dictionary] = _build_telegraph_pool()
var _elemental_hooks: Dictionary = {} # family -> Array[Callable]
var _status_feedback: Dictionary = {} # target_id -> {status_id: family}


static func _build_telegraph_pool() -> Array[Dictionary]:
	var pool: Array[Dictionary] = []
	for i: int in TELEGRAPH_POOL_CAPACITY:
		pool.append({
			"active": false, "actor_id": "", "archetype": "", "intent_kind": "", "weapon_id": "",
			"target_id": "", "position": Vector3.ZERO, "radius_m": 0.0, "windup_ms": 0,
			"remaining_ms": 0, "shape": "circle", "color": Color.WHITE,
		})
	return pool


## Schedule a hit-stop freeze; overlapping requests keep the longest remaining window.
func schedule_hit_stop(duration_s: float, source: String = "") -> float:
	var dur: float = clampf(duration_s, 0.0, HIT_STOP_MAX_S)
	if dur <= 0.0:
		return _hit_stop_remaining_s
	if dur > _hit_stop_remaining_s:
		_hit_stop_remaining_s = dur
	_hit_stop_count += 1
	hit_stop_started.emit(dur, source)
	return _hit_stop_remaining_s


func is_hit_stopped() -> bool:
	return _hit_stop_remaining_s > 0.0


func get_hit_stop_remaining() -> float:
	return _hit_stop_remaining_s


func get_hit_stop_count() -> int:
	return _hit_stop_count


## Add a directional recoil impulse (world space); magnitudes accumulate up to RECOIL_MAX.
func push_recoil(world_dir: Vector3, strength: float) -> Vector3:
	if world_dir.length_squared() <= 1e-6 or strength <= 0.0:
		return _recoil
	_recoil += world_dir.normalized() * strength
	if _recoil.length() > RECOIL_MAX:
		_recoil = _recoil.normalized() * RECOIL_MAX
	return _recoil


func get_recoil_offset() -> Vector3:
	return _recoil


## Advance hit-stop, recoil and telegraph timers in place. Returns the frame time scale
## (HIT_STOP_TIME_SCALE while frozen, otherwise 1.0). Allocates nothing.
func step(delta: float) -> float:
	var dt: float = maxf(0.0, delta)
	var scale: float = 1.0
	if _hit_stop_remaining_s > 0.0:
		scale = HIT_STOP_TIME_SCALE
		_hit_stop_remaining_s = maxf(0.0, _hit_stop_remaining_s - dt)
	if _recoil != Vector3.ZERO:
		_recoil = _recoil * maxf(0.0, 1.0 - RECOIL_DECAY_PER_S * dt)
		if _recoil.length_squared() < 1e-6:
			_recoil = Vector3.ZERO
	var dt_ms: int = int(round(dt * 1000.0))
	for slot: Dictionary in _telegraph_pool:
		if not slot["active"]:
			continue
		var rem: int = int(slot["remaining_ms"]) - dt_ms
		slot["remaining_ms"] = maxi(0, rem)
		if rem <= 0:
			slot["active"] = false
	return scale


## Play a weapon intent cue gated on a published action_seq. `phase` is "swing" or "impact".
## Impact also schedules hit-stop, camera shake and recoil along `world_dir`.
func play_weapon_intent(
	action_seq: int,
	intent_id: String,
	phase: String,
	world_dir: Vector3 = Vector3.ZERO,
	input_timestamp_ms: int = 0,
	feedback_timestamp_ms: int = 0
) -> Dictionary:
	var cue: Dictionary = WEAPON_INTENT_CUES.get(intent_id, {})
	if cue.is_empty():
		return {"ok": false, "reason": "UnknownWeaponIntent", "intent_id": intent_id}
	if phase == "swing":
		var swing_id: String = str(cue["swing_cue"])
		return _dispatch(action_seq, "sfx_swing", {"cue_id": swing_id, "intent_id": intent_id}, input_timestamp_ms, feedback_timestamp_ms)
	if phase != "impact":
		return {"ok": false, "reason": "UnknownCuePhase", "phase": phase}
	var impact_id: String = str(cue["impact_cue"])
	if impact_id.is_empty():
		return {"ok": false, "reason": "IntentHasNoImpact", "intent_id": intent_id}
	var res: Dictionary = _dispatch(action_seq, "sfx_impact", {"cue_id": impact_id, "intent_id": intent_id}, input_timestamp_ms, feedback_timestamp_ms)
	if not bool(res.get("ok", false)):
		return res
	var shake: float = float(cue["shake"])
	if shake > 0.0:
		_dispatch(action_seq, "shake_impact", {"intensity": shake, "duration_ms": 90}, input_timestamp_ms, feedback_timestamp_ms)
	schedule_hit_stop(float(cue["hitstop_s"]), intent_id)
	push_recoil(world_dir, float(cue["recoil"]))
	return res


static func normalize_weapon_style(raw: String) -> String:
	var key: String = raw.strip_edges().to_lower()
	if WEAPON_STYLE_PROFILES.has(key):
		return key
	if key.contains("crossbow"):
		return "crossbow"
	if key.contains("bow"):
		return "bow_ranged"
	if key.contains("hammer") or key.contains("maul") or key.contains("pick"):
		return "2h_hammer"
	if key.contains("greatsword") or key.contains("greataxe") or key.contains("claymore") or key.contains("zweihander"):
		return "2h_greatsword"
	if key.contains("spear") or key.contains("polearm") or key.contains("halberd") or key.contains("lance") or key.contains("glaive"):
		return "polearm_spear"
	if key.contains("dagger") or key.contains("dual_blade") or key.contains("knife"):
		return "dagger_dual"
	if key.contains("whip") or key.contains("lash"):
		return "whip"
	if key.contains("mace") or key.contains("flail") or key.contains("club"):
		return "1h_mace"
	if key.contains("axe") or key.contains("hatchet"):
		return "1h_axe"
	if key.contains("shield") or key.contains("buckler"):
		return "sword_shield"
	if key.contains("spellsword") or key.contains("runeblade") or key.contains("hybrid"):
		return "hybrid_spellsword"
	if key.contains("quarterstaff") or key.contains("staff_melee"):
		return "staff_melee"
	if key.contains("unarmed") or key.contains("fist") or key.contains("empty"):
		return "unarmed"
	return "1h_sword"


static func resolve_monster_weapon_cue_style(variant_id: String, weapon_id: String = "") -> String:
	var vkey: String = variant_id.strip_edges().to_lower()
	if MONSTER_WEAPON_VARIANT_STYLE_MAP.has(vkey):
		return str(MONSTER_WEAPON_VARIANT_STYLE_MAP[vkey])
	var wkey: String = weapon_id.strip_edges().to_lower()
	if wkey.is_empty():
		return ""
	if MONSTER_WEAPON_VARIANT_STYLE_MAP.has(wkey):
		return str(MONSTER_WEAPON_VARIANT_STYLE_MAP[wkey])
	return normalize_weapon_style(wkey)


static func get_weapon_style_profile(style_id: String) -> Dictionary:
	var norm: String = normalize_weapon_style(style_id)
	return (WEAPON_STYLE_PROFILES[norm] as Dictionary).duplicate(true)


static func normalize_spell_school(raw: String) -> String:
	return str(SPELL_SCHOOL_ALIASES.get(raw.strip_edges().to_lower(), ""))


static func get_spell_school_profile(school_id: String) -> Dictionary:
	var norm: String = normalize_spell_school(school_id)
	if norm.is_empty():
		return {}
	return (SPELL_SCHOOL_PROFILES[norm] as Dictionary).duplicate(true)


static func resolve_vfx_tier(meta: Dictionary, default_tier: int = 2) -> int:
	var raw: Variant = meta.get("vfx_tier", meta.get("tier", default_tier))
	if raw is int or raw is float:
		return clampi(int(raw), 1, 3)
	var tok: String = str(raw).strip_edges().to_lower()
	if tok in ["grounded_basic", "grounded", "basic", "tier1", "tier_1", "1", "cantrip", "light"]:
		return 1
	if tok in ["adventurer_skill", "adventurer", "skill", "tier2", "tier_2", "2", "standard"]:
		return 2
	if tok in ["epic_super_tier", "epic", "super", "super_tier", "ultimate", "tier3", "tier_3", "3", "grand"]:
		return 3
	return clampi(default_tier, 1, 3)


## Dispatch differentiated physical weapon feel through the canonical published action_seq spine.
## `phase`: "swing" | "impact" | "parry" | "block" | "bash" | "draw" | "release" | "reload".
func play_weapon_style(
	action_seq: int,
	style_id: String,
	phase: String,
	meta: Dictionary = {},
	input_timestamp_ms: int = 0,
	feedback_timestamp_ms: int = 0
) -> Dictionary:
	var norm_phase: String = phase.strip_edges().to_lower()
	var channel: String = "weapon_" + norm_phase
	if not is_action_published(action_seq):
		return _dispatch(action_seq, channel, {}, input_timestamp_ms, feedback_timestamp_ms)
	if not (norm_phase in ["swing", "impact", "parry", "block", "bash", "draw", "release", "reload"]):
		return {"ok": false, "reason": "UnknownWeaponPhase", "phase": phase}

	var norm_style: String = normalize_weapon_style(style_id)
	var prof: Dictionary = WEAPON_STYLE_PROFILES[norm_style] as Dictionary
	var combo_step: int = maxi(1, int(meta.get("combo_step", 1)))
	var max_steps: int = maxi(1, int(prof.get("combo_steps", 3)))
	var is_finisher: bool = bool(meta.get("is_finisher", combo_step >= max_steps and max_steps > 1))
	var actor_kind: String = str(prof.get("actor_kind", "slash_arc"))
	var cue_id: String = str(prof.get("swing_sfx", "sword_swing"))
	var shake: float = float(prof.get("shake", 0.22))
	var hitstop_s: float = 0.0
	var recoil: float = 0.0
	var fov_kick: float = float(prof.get("fov_kick_deg", 2.0))

	match norm_phase:
		"swing":
			if is_finisher:
				actor_kind = str(prof.get("finisher_actor", actor_kind))
			shake *= 0.35
		"impact":
			if is_finisher:
				actor_kind = str(prof.get("finisher_actor", actor_kind))
			cue_id = str(prof.get("finisher_sfx", prof.get("impact_sfx", "hit_impact"))) if is_finisher else str(prof.get("impact_sfx", "hit_impact"))
			shake = float(prof.get("finisher_shake", shake)) if is_finisher else shake
			hitstop_s = float(prof.get("finisher_hitstop_s", prof.get("hitstop_s", 0.045))) if is_finisher else float(prof.get("hitstop_s", 0.045))
			recoil = float(prof.get("recoil", 0.30)) * (1.25 if is_finisher else 1.0)
		"parry":
			actor_kind = str(prof.get("parry_actor", "parry_dome"))
			cue_id = str(prof.get("parry_sfx", "parry_ring"))
			shake = float(prof.get("parry_shake", 0.38))
			hitstop_s = float(prof.get("parry_hitstop_s", 0.085))
			recoil = 0.28
			fov_kick = 3.4
		"block":
			actor_kind = "parry_dome"
			cue_id = str(prof.get("block_sfx", "shield_block"))
			shake = 0.26
			hitstop_s = 0.050
			recoil = 0.55
			fov_kick = 1.6
		"bash":
			actor_kind = str(prof.get("bash_actor", "shield_bash"))
			cue_id = str(prof.get("block_sfx", "shield_block"))
			shake = 0.34
			hitstop_s = float(prof.get("bash_hitstop_s", 0.062))
			recoil = 0.45
			fov_kick = 2.6
		"draw":
			actor_kind = ""
			cue_id = str(prof.get("draw_sfx", "bow_creak"))
			shake = 0.0
			fov_kick = 0.0
		"release":
			actor_kind = str(prof.get("actor_kind", "bow_trail"))
			cue_id = str(prof.get("swing_sfx", "bow_release"))
			shake = float(prof.get("shake", 0.12))
			recoil = float(prof.get("recoil", 0.20))
			fov_kick = float(prof.get("fov_kick_deg", 4.0))
		"reload":
			actor_kind = ""
			cue_id = str(prof.get("reload_sfx", "crossbow_crank"))
			shake = 0.0
			fov_kick = 0.0

	if meta.has("actor_kind") and not str(meta["actor_kind"]).is_empty():
		actor_kind = str(meta["actor_kind"])

	var default_w_tier: int = 2 if (is_finisher or norm_phase in ["parry", "bash"]) else 1
	var vfx_tier: int = resolve_vfx_tier(meta, default_w_tier)

	var payload: Dictionary = {
		"style_id": norm_style,
		"phase": norm_phase,
		"actor_kind": actor_kind,
		"vfx_tier": vfx_tier,
		"cue_id": cue_id,
		"route_kind": str(prof.get("route_kind", "sparks")),
		"combo_step": combo_step,
		"combo_steps": max_steps,
		"is_finisher": is_finisher,
		"arc_deg": float(prof.get("arc_deg", 110.0)),
		"color": prof.get("color", Color.WHITE),
		"shake": shake,
		"hitstop_s": hitstop_s,
		"fov_kick_deg": fov_kick,
		"recoil": recoil,
		"origin": meta.get("origin", Vector3.ZERO),
		"forward": meta.get("forward", Vector3.FORWARD),
		"world_pos": meta.get("world_pos", meta.get("origin", Vector3.ZERO)),
		"charge": float(meta.get("charge", 1.0)),
		"element": str(meta.get("element", "physical")),
	}
	var res: Dictionary = _dispatch(action_seq, channel, payload, input_timestamp_ms, feedback_timestamp_ms)
	if not bool(res.get("ok", false)):
		return res
	if hitstop_s > 0.0:
		schedule_hit_stop(hitstop_s, "%s:%s" % [norm_style, norm_phase])
	if recoil > 0.0:
		var fwd: Vector3 = meta.get("forward", Vector3.FORWARD) as Vector3
		var rdir: Vector3 = -fwd if norm_phase in ["release", "block"] else fwd
		push_recoil(rdir, recoil)
	return res


## Dispatch 4-phase spell VFX/SFX/camera feedback strictly fail-closed on publish_action(action_seq).
## `stage`: "charge" (Stage 1 sigil) | "delivery" (Stage 2 orb/beam/chain/cone/pillar/zone)
##        | "detonation" (Stage 3 burst/reaction) | "aftermath" (Stage 4 lingering residue).
func play_spell_stage(
	action_seq: int,
	school_id: String,
	stage: String,
	payload: Dictionary = {},
	input_timestamp_ms: int = 0,
	feedback_timestamp_ms: int = 0
) -> Dictionary:
	var norm_stage: String = stage.strip_edges().to_lower()
	var channel: String = "spell_" + norm_stage
	if not is_action_published(action_seq):
		return _dispatch(action_seq, channel, {}, input_timestamp_ms, feedback_timestamp_ms)
	if not (norm_stage in ["charge", "delivery", "detonation", "aftermath"]):
		return {"ok": false, "reason": "UnknownSpellStage", "stage": stage}

	var norm_school: String = normalize_spell_school(school_id)
	if norm_school.is_empty():
		return {"ok": false, "reason": "UnknownSpellSchool", "school_id": school_id}

	var prof: Dictionary = SPELL_SCHOOL_PROFILES[norm_school] as Dictionary
	var actor_kind: String = str(prof["charge_actor"])
	var cue_id: String = str(prof["charge_sfx"])
	var shake: float = 0.0
	var hitstop_s: float = 0.0
	var fov_kick: float = 0.0
	match norm_stage:
		"charge":
			actor_kind = str(payload.get("charge_actor", prof["charge_actor"]))
			cue_id = str(prof["charge_sfx"])
			shake = 0.06
		"delivery":
			actor_kind = str(payload.get("delivery_actor", prof["delivery_actor"]))
			cue_id = str(prof["cast_sfx"])
			shake = float(prof["shake"]) * 0.55
			fov_kick = float(prof["fov_kick_deg"])
		"detonation":
			actor_kind = str(payload.get("detonation_actor", prof["detonation_actor"]))
			cue_id = str(prof["detonation_sfx"])
			shake = float(prof["shake"])
			hitstop_s = float(prof["hitstop_s"]) if bool(payload.get("hit", true)) else 0.0
			fov_kick = float(prof["fov_kick_deg"]) * 0.5
		"aftermath":
			actor_kind = str(payload.get("aftermath_actor", prof.get("aftermath_actor", "spell_aftermath")))
			cue_id = ""
			shake = 0.0
			hitstop_s = 0.0
			fov_kick = 0.0

	var spell_vfx_tier: int = resolve_vfx_tier(payload, 2)

	var event_payload: Dictionary = {
		"school_id": norm_school,
		"stage": norm_stage,
		"actor_kind": actor_kind,
		"vfx_tier": spell_vfx_tier,
		"cue_id": cue_id,
		"route_kind": str(prof["route_kind"]),
		"sigil_motif": str(prof.get("sigil_motif", "")),
		"light_energy": float(prof.get("light_energy", 3.6)),
		"aftermath_duration_s": float(prof.get("aftermath_duration_s", 1.5)),
		"color": prof["color"],
		"accent_color": prof["accent_color"],
		"shake": shake,
		"hitstop_s": hitstop_s,
		"fov_kick_deg": fov_kick,
		"origin": payload.get("origin", Vector3.ZERO),
		"forward": payload.get("forward", Vector3.FORWARD),
		"world_pos": payload.get("world_pos", payload.get("origin", Vector3.ZERO)),
		"target_pos": payload.get("target_pos", payload.get("world_pos", Vector3.ZERO)),
		"energy": float(payload.get("energy", 1.25)),
		"hit": bool(payload.get("hit", false)),
		"reactions": payload.get("reactions", []),
	}
	var res: Dictionary = _dispatch(action_seq, channel, event_payload, input_timestamp_ms, feedback_timestamp_ms)
	if not bool(res.get("ok", false)):
		return res
	if hitstop_s > 0.0:
		schedule_hit_stop(hitstop_s, "spell:%s:%s" % [norm_school, norm_stage])
	if norm_stage == "delivery":
		var fwd: Vector3 = payload.get("forward", Vector3.FORWARD) as Vector3
		push_recoil(-fwd, 0.14)
	return res


## Post or refresh an enemy telegraph marker in the fixed pool. Returns the slot index or -1.
func post_telegraph(
	actor_id: String,
	archetype: String,
	intent_kind: String,
	world_pos: Vector3,
	windup_ms: int,
	radius_m: float = 1.0,
	target_id: String = "",
	weapon_id: String = ""
) -> int:
	if actor_id.is_empty():
		return -1
	var idx: int = -1
	var free_idx: int = -1
	for i: int in _telegraph_pool.size():
		var slot: Dictionary = _telegraph_pool[i]
		if slot["active"] and slot["actor_id"] == actor_id:
			idx = i
			break
		if free_idx < 0 and not slot["active"]:
			free_idx = i
	if idx < 0:
		idx = free_idx
	if idx < 0:
		return -1
	var style: Dictionary = ARCHETYPE_TELEGRAPH_STYLES.get(archetype, {"shape": "circle", "color": Color.WHITE})
	var s: Dictionary = _telegraph_pool[idx]
	s["active"] = true
	s["actor_id"] = actor_id
	s["archetype"] = archetype
	s["intent_kind"] = intent_kind
	s["weapon_id"] = weapon_id
	s["target_id"] = target_id
	s["position"] = world_pos
	s["radius_m"] = maxf(0.1, radius_m)
	s["windup_ms"] = maxi(0, windup_ms)
	s["remaining_ms"] = maxi(1, windup_ms)
	s["shape"] = style["shape"]
	s["color"] = style["color"]
	telegraph_posted.emit(actor_id, archetype, intent_kind)
	return idx


func clear_telegraph(actor_id: String) -> void:
	for slot: Dictionary in _telegraph_pool:
		if slot["active"] and slot["actor_id"] == actor_id:
			slot["active"] = false
			slot["remaining_ms"] = 0


func get_active_telegraphs() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for slot: Dictionary in _telegraph_pool:
		if slot["active"]:
			out.append(slot.duplicate())
	return out


func get_telegraph_pool_capacity() -> int:
	return _telegraph_pool.size()


static func elemental_family(reaction_or_status: String) -> String:
	return str(ELEMENTAL_FAMILY_ALIASES.get(reaction_or_status.strip_edges().to_lower(), ""))


func register_elemental_hook(family: String, hook: Callable) -> bool:
	if not ELEMENTAL_FAMILY_PROFILES.has(family) or not hook.is_valid():
		return false
	var hooks: Array = _elemental_hooks.get(family, [])
	if not hooks.has(hook):
		hooks.append(hook)
	_elemental_hooks[family] = hooks
	return true


func unregister_elemental_hook(family: String, hook: Callable) -> void:
	var hooks: Array = _elemental_hooks.get(family, [])
	hooks.erase(hook)
	if hooks.is_empty():
		_elemental_hooks.erase(family)


## Route a Rust elemental reaction / status id (e.g. `electro_charged`, `burning`) to its
## wet / shock / burn / freeze family, invoke registered hooks and emit `elemental_feedback`.
func notify_elemental_reaction(reaction_or_status: String, target_id: String, world_pos: Vector3 = Vector3.ZERO) -> Dictionary:
	var family: String = elemental_family(reaction_or_status)
	if family.is_empty():
		return {"ok": false, "reason": "UnknownElementalReaction", "reaction": reaction_or_status}
	var profile: Dictionary = (ELEMENTAL_FAMILY_PROFILES[family] as Dictionary).duplicate()
	profile["family"] = family
	profile["reaction"] = reaction_or_status
	profile["target_id"] = target_id
	profile["position"] = world_pos
	var hooks: Array = _elemental_hooks.get(family, [])
	for hook: Callable in hooks:
		if hook.is_valid():
			hook.call(profile)
	elemental_feedback.emit(family, target_id, profile)
	return {"ok": true, "family": family, "profile": profile, "hooks_invoked": hooks.size()}


## Dispatch incoming enemy hit / defense feedback (hit, block, parry, guard_break, evaded)
## strictly gated on a published action_seq. Schedules hit-stop, directional recoil and SFX/VFX.
func play_incoming_hit(
	action_seq: int,
	outcome: String,
	meta: Dictionary = {},
	input_timestamp_ms: int = 0,
	feedback_timestamp_ms: int = 0
) -> Dictionary:
	var norm_outcome: String = outcome.strip_edges().to_lower()
	var channel: String = "incoming_" + norm_outcome
	if not is_action_published(action_seq):
		return _dispatch(action_seq, channel, {}, input_timestamp_ms, feedback_timestamp_ms)
	if not INCOMING_HIT_PROFILES.has(norm_outcome):
		return {"ok": false, "reason": "UnknownIncomingOutcome", "outcome": outcome}

	var prof: Dictionary = INCOMING_HIT_PROFILES[norm_outcome] as Dictionary
	var hitstop_s: float = float(meta.get("hitstop_s", prof["hitstop_s"]))
	var shake: float = float(meta.get("shake", prof["shake"]))
	var recoil: float = float(meta.get("recoil", prof["recoil"]))
	var fov_kick: float = float(meta.get("fov_kick_deg", prof["fov_kick_deg"]))
	var fwd: Vector3 = meta.get("forward", Vector3.FORWARD) as Vector3
	var payload: Dictionary = {
		"outcome": norm_outcome,
		"attacker_id": str(meta.get("attacker_id", "")),
		"damage": float(meta.get("damage", 0.0)),
		"cue_id": str(meta.get("cue_id", prof["cue_id"])),
		"actor_kind": str(meta.get("actor_kind", prof["actor_kind"])),
		"route_kind": str(meta.get("route_kind", prof["route_kind"])),
		"color": meta.get("color", prof["color"]),
		"shake": shake,
		"hitstop_s": hitstop_s,
		"fov_kick_deg": fov_kick,
		"recoil": recoil,
		"origin": meta.get("origin", Vector3.ZERO),
		"forward": fwd,
		"world_pos": meta.get("world_pos", meta.get("origin", Vector3.ZERO)),
		"element": str(meta.get("element", "parry" if norm_outcome == "parry" else "physical")),
	}
	var res: Dictionary = _dispatch(action_seq, channel, payload, input_timestamp_ms, feedback_timestamp_ms)
	if not bool(res.get("ok", false)):
		return res
	if hitstop_s > 0.0:
		schedule_hit_stop(hitstop_s, "incoming:" + norm_outcome)
	if recoil > 0.0:
		var rdir: Vector3 = meta.get("recoil_dir", -fwd) as Vector3
		push_recoil(rdir, recoil)
	return res


## Emit tactile audio/shake feedback for any canonical status proc (including physical/venom/control).
func notify_status_proc(status_id: String, target_id: String, world_pos: Vector3 = Vector3.ZERO) -> Dictionary:
	var norm: String = status_id.strip_edges().to_lower()
	var fam: String = elemental_family(norm)
	if not fam.is_empty():
		var eres: Dictionary = notify_elemental_reaction(norm, target_id, world_pos)
		if bool(eres.get("ok", false)):
			var eprof: Dictionary = (eres.get("profile", {}) as Dictionary).duplicate()
			eprof["status_id"] = norm
			status_proc_feedback.emit(norm, target_id, eprof)
			return eres
	if not STATUS_PROC_PROFILES.has(norm):
		return {"ok": false, "reason": "UnknownStatusProc", "status_id": status_id}
	var prof: Dictionary = (STATUS_PROC_PROFILES[norm] as Dictionary).duplicate()
	prof["status_id"] = norm
	prof["target_id"] = target_id
	prof["position"] = world_pos
	status_proc_feedback.emit(norm, target_id, prof)
	return {"ok": true, "status_id": norm, "profile": prof}


## Track a status on a target so HUD / rigs can read the dominant feedback tint.
func set_status_feedback(target_id: String, status_id: String, active: bool) -> void:
	var family: String = elemental_family(status_id)
	if target_id.is_empty() or family.is_empty():
		return
	var per_target: Dictionary = _status_feedback.get(target_id, {})
	if active:
		per_target[status_id] = family
		_status_feedback[target_id] = per_target
	else:
		per_target.erase(status_id)
		if per_target.is_empty():
			_status_feedback.erase(target_id)


func get_status_feedback(target_id: String) -> Dictionary:
	var per_target: Dictionary = _status_feedback.get(target_id, {})
	var best_family: String = ""
	var best_priority: int = -1
	for status_id: Variant in per_target:
		var fam: String = str(per_target[status_id])
		var pri: int = int((ELEMENTAL_FAMILY_PROFILES[fam] as Dictionary)["priority"])
		if pri > best_priority:
			best_priority = pri
			best_family = fam
	if best_family.is_empty():
		return {"active": false, "target_id": target_id, "statuses": []}
	var profile: Dictionary = (ELEMENTAL_FAMILY_PROFILES[best_family] as Dictionary).duplicate()
	profile["active"] = true
	profile["family"] = best_family
	profile["target_id"] = target_id
	profile["statuses"] = per_target.keys()
	return profile
