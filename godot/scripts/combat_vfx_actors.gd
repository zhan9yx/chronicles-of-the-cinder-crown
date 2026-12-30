class_name CombatVfxActors
extends Node3D

## Track 2B + 2C + Track 14: Zero-GC Pooled Procedural 3D Weapon, 4-Bank MultiMesh & 9-School 4-Phase Spell VFX.
## - Dedicated hard-edged cel GDShaders (seed_vfx_slash, seed_vfx_beam_bolt, seed_vfx_volume_cel,
##   seed_vfx_sigil, seed_hit_flash_overlay) with hitstop-synced u_local_time.
## - Custom procedural mesh & MultiMesh pipelines only; zero external textures.
## - Multi-part sub-slot separation eliminates pinched rings and bow-tie donuts.
## - Includes hitspark_star, hex parry buckler, spell_barrier, spell_aftermath, spell_heal_mandala,
##   4-bank MultiMeshInstance3D pool (chamfered_debris, faceted_shard, diamond_spark, voxel_smoke_mote),
##   pooled 8-light OmniLight3D flash rig with optional flicker, 4-phase zero-GC spell choreography
##   scheduler, and shared material_overlay target hit-flash helper.
## - Owned and torn down cleanly by VfxPool.shutdown() so active_rid_holders == 0.

const SLASH_SHADER_PATH: String = "res://shaders/seed_vfx_slash.gdshader"
const BEAM_BOLT_SHADER_PATH: String = "res://shaders/seed_vfx_beam_bolt.gdshader"
const VOLUME_CEL_SHADER_PATH: String = "res://shaders/seed_vfx_volume_cel.gdshader"
const SIGIL_SHADER_PATH: String = "res://shaders/seed_vfx_sigil.gdshader"
const HIT_FLASH_SHADER_PATH: String = "res://shaders/seed_hit_flash_overlay.gdshader"
const COMBAT_VFX_SHADER_PATH: String = "res://shaders/seed_combat_vfx.gdshader"

const DEFAULT_POOL_CAPACITY: int = 48
const MULTIMESH_BANK_CAPACITY: int = 192
const FLASH_LIGHT_CAPACITY: int = 8
const HIT_FLASH_SLOT_CAPACITY: int = 16
const CHOREOGRAPHY_QUEUE_CAPACITY: int = 32

const MM_MODE_BALLISTIC: int = 0
const MM_MODE_SMOKE_PLUME: int = 1
const MM_MODE_MANA_SPIRAL: int = 2
const MM_MODE_RISING_PETAL: int = 3
const MM_MODE_FLUTTER_SNOW: int = 4
const MM_MODE_ACID_FIZZ: int = 5
const MM_MODE_ORBIT_HALO: int = 6
const MM_MODE_SINKING_MIST: int = 7

const TIER_LABELS: Dictionary = {
	1: "MUNDANE",
	2: "MARTIAL",
	3: "SPELL",
}

const MUNDANE_IMPACT_MATERIALS: Array[String] = [
	"steel",
	"wood",
	"flesh",
	"stone",
]

const ACTOR_KINDS: Array[String] = [
	"slash_arc",
	"heavy_cleave",
	"overhead_slam",
	"thrust_lance",
	"dual_flurry_x",
	"parry_dome",
	"shield_bash",
	"bow_trail",
	"bolt_streak",
	"spell_sigil",
	"spell_orb",
	"spell_orb_faceted",
	"spell_beam",
	"spell_lightning_chain",
	"spell_cone",
	"spell_nova",
	"spell_pillar",
	"spell_zone",
	"hitspark_star",
	"spell_barrier",
	"spell_aftermath",
	"spell_heal_mandala",
	"venom_sting",
	"venom_spit",
	"poison_cloud",
	"spider_silk_shot",
	"web_snare",
]

const SCHOOL_ALIASES: Dictionary = {
	"fire": "fire", "cinder": "fire", "flame": "fire", "burn": "fire",
	"frost": "frost", "ice": "frost", "cold": "frost", "glacier": "frost",
	"lightning": "lightning", "storm": "lightning", "shock": "lightning", "thunder": "lightning",
	"water": "water", "hydro": "water", "tidal": "water", "wet": "water",
	"arcane": "arcane", "force": "arcane", "astral": "arcane", "magic": "arcane",
	"earth": "earth", "stone": "earth", "seismic": "earth",
	"wind": "wind", "gale": "wind",
	"nature": "nature", "sylvan": "nature", "thorn": "nature",
	"heal": "heal",
	"poison": "poison",
	"venom": "venom", "acid": "venom", "toxin": "venom", "corrosive": "venom",
	"silk": "silk", "web": "silk", "spider_silk": "silk", "cocoon": "silk",
	"shadow": "shadow", "necrotic": "shadow", "umbral": "shadow", "void": "shadow",
	"holy": "holy", "radiant": "holy", "divine": "holy", "sacred": "holy",
	"barrier": "barrier", "ward": "barrier", "aegis": "barrier", "shield": "barrier",
	"martial": "martial", "steel": "martial", "physical": "martial",
	"parry": "parry",
}

const SCHOOL_PALETTES: Dictionary = {
	"fire": {
		"shadow": Color(0.16, 0.03, 0.02, 0.96),
		"outer": Color(0.98, 0.30, 0.04, 0.96),
		"core": Color(1.0, 0.94, 0.68, 1.0),
		"accent": Color(1.0, 0.72, 0.18, 1.0),
		"emission": 4.4,
		"scroll": 5.8,
	},
	"frost": {
		"shadow": Color(0.06, 0.24, 0.44, 0.95),
		"outer": Color(0.26, 0.80, 1.0, 0.94),
		"core": Color(0.94, 0.99, 1.0, 1.0),
		"accent": Color(0.68, 0.94, 1.0, 1.0),
		"emission": 3.6,
		"scroll": 3.6,
	},
	"lightning": {
		"shadow": Color(0.06, 0.16, 0.46, 0.96),
		"outer": Color(0.26, 0.72, 1.0, 0.98),
		"core": Color(0.96, 0.99, 1.0, 1.0),
		"accent": Color(0.72, 0.52, 1.0, 1.0),
		"emission": 5.4,
		"scroll": 11.5,
	},
	"water": {
		"shadow": Color(0.04, 0.22, 0.48, 0.96),
		"outer": Color(0.08, 0.56, 0.94, 0.94),
		"core": Color(0.92, 0.98, 1.0, 1.0),
		"accent": Color(0.42, 0.92, 1.0, 1.0),
		"emission": 2.6,
		"scroll": 4.2,
	},
	"arcane": {
		"shadow": Color(0.18, 0.06, 0.34, 0.95),
		"outer": Color(0.62, 0.24, 0.98, 0.96),
		"core": Color(0.98, 0.88, 1.0, 1.0),
		"accent": Color(0.38, 0.86, 1.0, 1.0),
		"emission": 4.2,
		"scroll": 5.0,
	},
	"earth": {
		"shadow": Color(0.18, 0.13, 0.09, 0.98),
		"outer": Color(0.56, 0.42, 0.24, 0.96),
		"core": Color(0.96, 0.86, 0.58, 1.0),
		"accent": Color(0.92, 0.64, 0.22, 1.0),
		"emission": 2.0,
		"scroll": 2.8,
	},
	"wind": {
		"shadow": Color(0.14, 0.34, 0.30, 0.90),
		"outer": Color(0.42, 0.88, 0.76, 0.92),
		"core": Color(0.92, 1.0, 0.96, 1.0),
		"accent": Color(0.74, 0.98, 0.88, 1.0),
		"emission": 2.6,
		"scroll": 7.6,
	},
	"nature": {
		"shadow": Color(0.06, 0.22, 0.09, 0.96),
		"outer": Color(0.18, 0.78, 0.38, 0.95),
		"core": Color(0.86, 1.0, 0.68, 1.0),
		"accent": Color(1.0, 0.92, 0.48, 1.0),
		"emission": 3.0,
		"scroll": 3.4,
	},
	"heal": {
		"shadow": Color(0.08, 0.32, 0.16, 0.94),
		"outer": Color(0.32, 0.90, 0.56, 0.94),
		"core": Color(0.96, 1.0, 0.84, 1.0),
		"accent": Color(1.0, 0.90, 0.42, 1.0),
		"emission": 3.6,
		"scroll": 2.8,
	},
	"poison": {
		"shadow": Color(0.10, 0.22, 0.04, 0.96),
		"outer": Color(0.40, 0.78, 0.12, 0.95),
		"core": Color(0.88, 1.0, 0.52, 1.0),
		"accent": Color(0.68, 0.96, 0.26, 1.0),
		"emission": 2.8,
		"scroll": 3.6,
	},
	"venom": {
		"shadow": Color(0.08, 0.14, 0.04, 0.98),
		"outer": Color(0.36, 0.92, 0.14, 0.96),
		"core": Color(0.86, 1.0, 0.42, 1.0),
		"accent": Color(0.62, 0.24, 0.88, 1.0),
		"emission": 3.4,
		"scroll": 5.2,
	},
	"silk": {
		"shadow": Color(0.42, 0.46, 0.54, 0.88),
		"outer": Color(0.88, 0.92, 0.96, 0.92),
		"core": Color(0.98, 0.99, 1.0, 1.0),
		"accent": Color(0.80, 0.88, 0.98, 1.0),
		"emission": 1.8,
		"scroll": 3.6,
	},
	"shadow": {
		"shadow": Color(0.043, 0.012, 0.078, 0.98),
		"outer": Color(0.16, 0.03, 0.28, 0.97),
		"core": Color(0.76, 0.30, 1.0, 1.0),
		"accent": Color(0.94, 0.26, 0.68, 1.0),
		"emission": 3.8,
		"scroll": 4.8,
	},
	"holy": {
		"shadow": Color(0.38, 0.24, 0.04, 0.95),
		"outer": Color(1.0, 0.78, 0.16, 0.96),
		"core": Color(1.0, 0.99, 0.86, 1.0),
		"accent": Color(1.0, 0.92, 0.52, 1.0),
		"emission": 4.8,
		"scroll": 4.0,
	},
	"barrier": {
		"shadow": Color(0.08, 0.28, 0.46, 0.86),
		"outer": Color(0.32, 0.82, 1.0, 0.82),
		"core": Color(1.0, 0.96, 0.76, 1.0),
		"accent": Color(1.0, 0.86, 0.36, 1.0),
		"emission": 3.8,
		"scroll": 3.2,
	},
	"martial": {
		"shadow": Color(0.12, 0.18, 0.28, 0.92),
		"outer": Color(0.68, 0.84, 0.98, 0.92),
		"core": Color(1.0, 0.98, 0.92, 1.0),
		"accent": Color(0.96, 0.84, 0.48, 1.0),
		"emission": 3.2,
		"scroll": 5.6,
	},
	"parry": {
		"shadow": Color(0.32, 0.18, 0.04, 0.94),
		"outer": Color(1.0, 0.76, 0.20, 0.96),
		"core": Color(1.0, 0.99, 0.86, 1.0),
		"accent": Color(1.0, 0.90, 0.40, 1.0),
		"emission": 5.0,
		"scroll": 4.2,
	},
}

@export var pool_capacity: int = DEFAULT_POOL_CAPACITY

var _shader_slash: Shader = null
var _shader_beam_bolt: Shader = null
var _shader_volume_cel: Shader = null
var _shader_sigil: Shader = null
var _shader_hit_flash: Shader = null
var _shader_legacy: Shader = null
var _hit_flash_material: ShaderMaterial = null

var _mesh_templates: Dictionary = {} # mesh_key -> ArrayMesh
var _slots: Array[Dictionary] = []
var _mm_banks: Array[Dictionary] = [] # [chamfered_debris, faceted_shard, diamond_spark, voxel_smoke_mote]
var _flash_lights: Array[Dictionary] = [] # 8 transient OmniLight3D nodes
var _hit_flash_slots: Array[Dictionary] = [] # 16 shared material_overlay slots
var _choreo_queue: Array[Dictionary] = [] # 32 pre-allocated deferred 4-phase spell stage slots

var _initialized: bool = false
var _is_shut_down: bool = false
var _spawn_seq: int = 0
var _choreo_seq: int = 0
var _active_count: int = 0
var _active_shard_count: int = 0
var _active_light_count: int = 0
var _active_flash_count: int = 0
var _active_choreo_count: int = 0
var _rng_state: int = 0x5A3C91E7


func _exit_tree() -> void:
	shutdown()


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE:
		shutdown()


static func is_supported_actor_kind(actor_kind: String) -> bool:
	return ACTOR_KINDS.has(actor_kind.strip_edges().to_lower())


static func resolve_school_palette(school_token: String) -> Dictionary:
	var norm: String = school_token.strip_edges().to_lower()
	var key: String = str(SCHOOL_ALIASES.get(norm, "martial"))
	return (SCHOOL_PALETTES.get(key, SCHOOL_PALETTES["martial"]) as Dictionary).duplicate()


static func resolve_vfx_tier(meta: Dictionary, default_tier: int = 2) -> int:
	var has_explicit: bool = meta.has("vfx_tier") or meta.has("tier")
	if not has_explicit:
		var mat_tok: String = str(meta.get("impact_material", meta.get("weapon_material", ""))).strip_edges().to_lower()
		if mat_tok in ["wood", "plain_steel", "mundane", "flesh", "stone"]:
			return 1
	var raw: Variant = meta.get("vfx_tier", meta.get("tier", default_tier))
	if raw is int or raw is float:
		var iv: int = int(raw)
		if iv <= 0:
			return 1
		return clampi(iv, 1, 3)
	var tok: String = str(raw).strip_edges().to_lower()
	if tok in ["mundane", "tier0", "tier_0", "0", "grounded_basic", "grounded", "basic", "tier1", "tier_1", "1", "cantrip", "light"]:
		return 1
	if tok in ["martial", "status", "adventurer_skill", "adventurer", "skill", "tier2", "tier_2", "2", "standard"]:
		return 2
	if tok in ["spell", "epic_super_tier", "epic", "super", "super_tier", "ultimate", "tier3", "tier_3", "3", "grand"]:
		return 3
	return clampi(default_tier, 1, 3)


static func resolve_vfx_tier_label(tier: int) -> String:
	return str(TIER_LABELS.get(clampi(tier, 1, 3), "MARTIAL"))


static func get_tier_visual_profile(tier: int, material_kind: String = "steel") -> Dictionary:
	var eff: int = clampi(tier, 1, 3)
	var mat_n: String = material_kind.strip_edges().to_lower()
	if eff == 1:
		var is_wood: bool = mat_n in ["wood", "club", "shield", "staff"]
		return {
			"vfx_tier": 1,
			"tier_label": "MUNDANE",
			"max_alpha": 0.28 if is_wood else 0.34,
			"max_emission_energy": 0.60 if is_wood else 0.85,
			"allow_hdr_core": false,
			"allow_explosion_light": false,
			"max_flash_energy": 1.25,
			"palette_tone": "dry_wood_dust" if is_wood else "pale_silver_steel",
		}
	if eff == 2:
		return {
			"vfx_tier": 2,
			"tier_label": "MARTIAL",
			"max_alpha": 0.96,
			"max_emission_energy": 5.4,
			"allow_hdr_core": true,
			"allow_explosion_light": true,
			"max_flash_energy": 5.2,
			"palette_tone": "honed_steel_amber_crimson",
		}
	return {
		"vfx_tier": 3,
		"tier_label": "SPELL",
		"max_alpha": 1.0,
		"max_emission_energy": 8.0,
		"allow_hdr_core": true,
		"allow_explosion_light": true,
		"max_flash_energy": 6.8,
		"palette_tone": "epic_school_hdr",
	}


func initialize(capacity: int = -1) -> void:
	if _initialized:
		return
	_is_shut_down = false
	if capacity > 0:
		pool_capacity = capacity
	_ensure_shaders_loaded()
	_build_mesh_templates()
	_allocate_slot_pool(maxi(pool_capacity, 4))
	_allocate_multimesh_banks()
	_allocate_flash_lights()
	_allocate_hit_flash_slots()
	_allocate_choreography_queue()
	_initialized = true


func spawn_actor(
	actor_kind: String,
	world_pos: Vector3,
	forward: Vector3,
	style_meta: Dictionary = {}
) -> Dictionary:
	var kind: String = actor_kind.strip_edges().to_lower()
	if not ACTOR_KINDS.has(kind):
		return {"ok": false, "reason": "unsupported_actor_kind", "actor_kind": actor_kind}
	if not _initialized:
		initialize()

	if kind == "spell_lightning_chain" and style_meta.has("chain_points"):
		var raw_pts: Variant = style_meta.get("chain_points")
		if raw_pts is Array and (raw_pts as Array).size() >= 2:
			var pts: Array = raw_pts as Array
			var spawned_ids: Array[int] = []
			for i: int in range(pts.size() - 1):
				var p0: Vector3 = pts[i] as Vector3
				var p1: Vector3 = pts[i + 1] as Vector3
				var seg_meta: Dictionary = style_meta.duplicate()
				seg_meta.erase("chain_points")
				seg_meta["target_pos"] = p1
				seg_meta["roll_deg"] = float(style_meta.get("roll_deg", 0.0)) + float(i) * 47.0
				var seg_res: Dictionary = _spawn_single_actor(kind, p0, (p1 - p0), seg_meta)
				if bool(seg_res.get("ok", false)):
					spawned_ids.append(int(seg_res.get("slot_id", -1)))
			return {
				"ok": not spawned_ids.is_empty(),
				"actor_kind": kind,
				"slot_id": spawned_ids[0] if not spawned_ids.is_empty() else -1,
				"chain_slot_ids": spawned_ids,
				"segment_count": spawned_ids.size(),
			}

	return _spawn_single_actor(kind, world_pos, forward, style_meta)


func spawn_shards(
	bank_kind: String,
	origin: Vector3,
	count: int,
	dir: Vector3,
	color: Color,
	speed_range: Vector2 = Vector2(2.4, 6.2),
	life_range: Vector2 = Vector2(0.28, 0.62),
	scale_base: float = 0.12,
	gravity: float = -12.0,
	floor_y: float = -1000.0,
	mode: int = MM_MODE_BALLISTIC
) -> int:
	if not _initialized:
		initialize()
	var bank_idx: int = 0
	if bank_kind == "faceted_shard":
		bank_idx = 1
	elif bank_kind == "diamond_spark":
		bank_idx = 2
	elif bank_kind == "voxel_smoke_mote":
		bank_idx = 3
	elif bank_kind == "micro_flek":
		bank_idx = 4
	if bank_idx >= _mm_banks.size():
		return 0

	var bank: Dictionary = _mm_banks[bank_idx]
	var alive_arr: PackedByteArray = bank["alive"] as PackedByteArray
	var mode_arr: PackedByteArray = bank["mode"] as PackedByteArray
	var pos_arr: PackedVector3Array = bank["pos"] as PackedVector3Array
	var vel_arr: PackedVector3Array = bank["vel"] as PackedVector3Array
	var rot_arr: PackedVector3Array = bank["rot"] as PackedVector3Array
	var ang_arr: PackedVector3Array = bank["ang_vel"] as PackedVector3Array
	var anchor_arr: PackedVector3Array = bank["anchor"] as PackedVector3Array
	var age_arr: PackedFloat32Array = bank["age"] as PackedFloat32Array
	var life_arr: PackedFloat32Array = bank["life"] as PackedFloat32Array
	var scale_arr: PackedFloat32Array = bank["scale"] as PackedFloat32Array
	var grav_arr: PackedFloat32Array = bank["gravity"] as PackedFloat32Array
	var floor_arr: PackedFloat32Array = bank["floor_y"] as PackedFloat32Array
	var orbit_r_arr: PackedFloat32Array = bank["orbit_radius"] as PackedFloat32Array
	var orbit_a_arr: PackedFloat32Array = bank["orbit_angle"] as PackedFloat32Array
	var orbit_w_arr: PackedFloat32Array = bank["orbit_speed"] as PackedFloat32Array
	var col_arr: PackedColorArray = bank["color"] as PackedColorArray
	var end_col_arr: PackedColorArray = bank["end_color"] as PackedColorArray
	var cursor: int = int(bank["cursor"])
	var cap: int = alive_arr.size()
	var safe_dir: Vector3 = dir.normalized() if (dir.is_finite() and dir.length_squared() > 1e-6) else Vector3.UP
	var eff_floor: float = floor_y if floor_y > -900.0 else (origin.y - 1.2)
	var spawned: int = 0

	var n: int = clampi(count, 1, 28)
	for _i: int in range(n):
		var slot_i: int = cursor % cap
		cursor = (cursor + 1) % cap
		var was_alive: bool = alive_arr[slot_i] == 1
		var rx: float = _randf_signed()
		var ry: float = _randf_signed()
		var rz: float = _randf_signed()
		var spread_vec := Vector3(rx, absf(ry) * 0.9 + 0.18, rz).normalized()
		var launch_dir: Vector3 = (safe_dir * 0.55 + spread_vec * 0.85).normalized()
		var spd: float = lerpf(speed_range.x, speed_range.y, _randf01())
		var lf: float = lerpf(life_range.x, life_range.y, _randf01())
		var sc: float = scale_base * lerpf(0.72, 1.38, _randf01())

		alive_arr[slot_i] = 1
		mode_arr[slot_i] = clampi(mode, MM_MODE_BALLISTIC, MM_MODE_SINKING_MIST)
		pos_arr[slot_i] = origin + Vector3(rx * 0.14, absf(ry) * 0.12, rz * 0.14)
		vel_arr[slot_i] = launch_dir * spd
		rot_arr[slot_i] = Vector3(_randf01() * TAU, _randf01() * TAU, _randf01() * TAU)
		ang_arr[slot_i] = Vector3(_randf_signed() * 9.0, _randf_signed() * 9.0, _randf_signed() * 9.0)
		anchor_arr[slot_i] = origin
		age_arr[slot_i] = 0.0
		life_arr[slot_i] = maxf(0.08, lf)
		scale_arr[slot_i] = maxf(0.02, sc)
		grav_arr[slot_i] = gravity
		floor_arr[slot_i] = eff_floor
		orbit_r_arr[slot_i] = 0.0
		orbit_a_arr[slot_i] = 0.0
		orbit_w_arr[slot_i] = 0.0
		col_arr[slot_i] = color
		end_col_arr[slot_i] = color
		if not was_alive:
			_active_shard_count += 1
		spawned += 1

	bank["alive"] = alive_arr
	bank["mode"] = mode_arr
	bank["pos"] = pos_arr
	bank["vel"] = vel_arr
	bank["rot"] = rot_arr
	bank["ang_vel"] = ang_arr
	bank["anchor"] = anchor_arr
	bank["age"] = age_arr
	bank["life"] = life_arr
	bank["scale"] = scale_arr
	bank["gravity"] = grav_arr
	bank["floor_y"] = floor_arr
	bank["orbit_radius"] = orbit_r_arr
	bank["orbit_angle"] = orbit_a_arr
	bank["orbit_speed"] = orbit_w_arr
	bank["color"] = col_arr
	bank["end_color"] = end_col_arr
	bank["cursor"] = cursor
	var mmi: MultiMeshInstance3D = bank["node"] as MultiMeshInstance3D
	if mmi != null and is_instance_valid(mmi):
		mmi.visible = true
	_mm_banks[bank_idx] = bank
	return spawned


## Stage 1 chant helper: inward-spiraling micro-voxel mana motes orbiting into cast anchor.
func spawn_mana_spiral(
	origin: Vector3,
	count: int = 12,
	radius_m: float = 1.25,
	color: Color = Color(0.68, 0.46, 1.0, 1.0),
	accent_color: Color = Color(0.96, 0.92, 1.0, 1.0),
	duration_s: float = 0.62,
	rise_m: float = 1.35
) -> int:
	if not _initialized:
		initialize()
	if _mm_banks.size() <= 3:
		return 0
	var bank: Dictionary = _mm_banks[3]
	var alive_arr: PackedByteArray = bank["alive"] as PackedByteArray
	var mode_arr: PackedByteArray = bank["mode"] as PackedByteArray
	var pos_arr: PackedVector3Array = bank["pos"] as PackedVector3Array
	var vel_arr: PackedVector3Array = bank["vel"] as PackedVector3Array
	var rot_arr: PackedVector3Array = bank["rot"] as PackedVector3Array
	var ang_arr: PackedVector3Array = bank["ang_vel"] as PackedVector3Array
	var anchor_arr: PackedVector3Array = bank["anchor"] as PackedVector3Array
	var age_arr: PackedFloat32Array = bank["age"] as PackedFloat32Array
	var life_arr: PackedFloat32Array = bank["life"] as PackedFloat32Array
	var scale_arr: PackedFloat32Array = bank["scale"] as PackedFloat32Array
	var grav_arr: PackedFloat32Array = bank["gravity"] as PackedFloat32Array
	var floor_arr: PackedFloat32Array = bank["floor_y"] as PackedFloat32Array
	var orbit_r_arr: PackedFloat32Array = bank["orbit_radius"] as PackedFloat32Array
	var orbit_a_arr: PackedFloat32Array = bank["orbit_angle"] as PackedFloat32Array
	var orbit_w_arr: PackedFloat32Array = bank["orbit_speed"] as PackedFloat32Array
	var col_arr: PackedColorArray = bank["color"] as PackedColorArray
	var end_col_arr: PackedColorArray = bank["end_color"] as PackedColorArray
	var cursor: int = int(bank["cursor"])
	var cap: int = alive_arr.size()
	var n: int = clampi(count, 1, 24)
	var safe_orig: Vector3 = origin if origin.is_finite() else Vector3.ZERO
	var safe_r: float = clampf(radius_m, 0.25, 6.0)
	var safe_dur: float = clampf(duration_s, 0.22, 2.2)
	var spawned: int = 0

	for i: int in range(n):
		var slot_i: int = cursor % cap
		cursor = (cursor + 1) % cap
		var was_alive: bool = alive_arr[slot_i] == 1
		var ang0: float = (float(i) / float(n)) * TAU + _randf01() * 0.45
		var r0: float = safe_r * lerpf(0.68, 1.22, _randf01())
		var lf: float = safe_dur * lerpf(0.76, 1.15, _randf01())
		var w_rad: float = lerpf(4.4, 7.6, _randf01()) * (1.0 if (i % 2 == 0) else -1.0)
		var start_p: Vector3 = safe_orig + Vector3(cos(ang0) * r0, _randf01() * 0.25, sin(ang0) * r0)

		alive_arr[slot_i] = 1
		mode_arr[slot_i] = MM_MODE_MANA_SPIRAL
		pos_arr[slot_i] = start_p
		vel_arr[slot_i] = Vector3(0.0, rise_m / maxf(lf, 0.1), 0.0)
		rot_arr[slot_i] = Vector3(_randf01() * TAU, _randf01() * TAU, _randf01() * TAU)
		ang_arr[slot_i] = Vector3(_randf_signed() * 5.0, _randf_signed() * 5.0, _randf_signed() * 5.0)
		anchor_arr[slot_i] = safe_orig
		age_arr[slot_i] = 0.0
		life_arr[slot_i] = lf
		scale_arr[slot_i] = lerpf(0.065, 0.115, _randf01())
		grav_arr[slot_i] = 0.0
		floor_arr[slot_i] = safe_orig.y - 2.0
		orbit_r_arr[slot_i] = r0
		orbit_a_arr[slot_i] = ang0
		orbit_w_arr[slot_i] = w_rad
		col_arr[slot_i] = color
		end_col_arr[slot_i] = accent_color
		if not was_alive:
			_active_shard_count += 1
		spawned += 1

	bank["alive"] = alive_arr
	bank["mode"] = mode_arr
	bank["pos"] = pos_arr
	bank["vel"] = vel_arr
	bank["rot"] = rot_arr
	bank["ang_vel"] = ang_arr
	bank["anchor"] = anchor_arr
	bank["age"] = age_arr
	bank["life"] = life_arr
	bank["scale"] = scale_arr
	bank["gravity"] = grav_arr
	bank["floor_y"] = floor_arr
	bank["orbit_radius"] = orbit_r_arr
	bank["orbit_angle"] = orbit_a_arr
	bank["orbit_speed"] = orbit_w_arr
	bank["color"] = col_arr
	bank["end_color"] = end_col_arr
	bank["cursor"] = cursor
	var mmi: MultiMeshInstance3D = bank["node"] as MultiMeshInstance3D
	if mmi != null and is_instance_valid(mmi):
		mmi.visible = true
	_mm_banks[3] = bank
	return spawned


## Stage 3/4 Teardown rising billowing charcoal-amber smoke puff plume.
func spawn_smoke_plume(
	origin: Vector3,
	count: int = 8,
	spread_r: float = 0.45,
	smoke_color: Color = Color(0.14, 0.12, 0.13, 0.90),
	ember_tint: Color = Color(1.0, 0.45, 0.12, 0.92),
	rise_speed: float = 2.4,
	life_range: Vector2 = Vector2(0.55, 1.15),
	scale_base: float = 0.24
) -> int:
	if not _initialized:
		initialize()
	if _mm_banks.size() <= 3:
		return 0
	var bank: Dictionary = _mm_banks[3]
	var alive_arr: PackedByteArray = bank["alive"] as PackedByteArray
	var mode_arr: PackedByteArray = bank["mode"] as PackedByteArray
	var pos_arr: PackedVector3Array = bank["pos"] as PackedVector3Array
	var vel_arr: PackedVector3Array = bank["vel"] as PackedVector3Array
	var rot_arr: PackedVector3Array = bank["rot"] as PackedVector3Array
	var ang_arr: PackedVector3Array = bank["ang_vel"] as PackedVector3Array
	var anchor_arr: PackedVector3Array = bank["anchor"] as PackedVector3Array
	var age_arr: PackedFloat32Array = bank["age"] as PackedFloat32Array
	var life_arr: PackedFloat32Array = bank["life"] as PackedFloat32Array
	var scale_arr: PackedFloat32Array = bank["scale"] as PackedFloat32Array
	var grav_arr: PackedFloat32Array = bank["gravity"] as PackedFloat32Array
	var floor_arr: PackedFloat32Array = bank["floor_y"] as PackedFloat32Array
	var orbit_r_arr: PackedFloat32Array = bank["orbit_radius"] as PackedFloat32Array
	var orbit_a_arr: PackedFloat32Array = bank["orbit_angle"] as PackedFloat32Array
	var orbit_w_arr: PackedFloat32Array = bank["orbit_speed"] as PackedFloat32Array
	var col_arr: PackedColorArray = bank["color"] as PackedColorArray
	var end_col_arr: PackedColorArray = bank["end_color"] as PackedColorArray
	var cursor: int = int(bank["cursor"])
	var cap: int = alive_arr.size()
	var n: int = clampi(count, 1, 24)
	var safe_orig: Vector3 = origin if origin.is_finite() else Vector3.ZERO
	var safe_spread: float = clampf(spread_r, 0.08, 4.0)
	var spawned: int = 0

	for _i: int in range(n):
		var slot_i: int = cursor % cap
		cursor = (cursor + 1) % cap
		var was_alive: bool = alive_arr[slot_i] == 1
		var ang: float = _randf01() * TAU
		var rad: float = safe_spread * sqrt(_randf01())
		var lf: float = lerpf(life_range.x, life_range.y, _randf01())
		var sc: float = scale_base * lerpf(0.75, 1.38, _randf01())
		var out_v := Vector3(cos(ang) * lerpf(0.5, 2.2, _randf01()), rise_speed * lerpf(0.75, 1.35, _randf01()), sin(ang) * lerpf(0.5, 2.2, _randf01()))
		var start_col: Color = smoke_color.lerp(ember_tint, lerpf(0.18, 0.52, _randf01()))

		alive_arr[slot_i] = 1
		mode_arr[slot_i] = MM_MODE_SMOKE_PLUME
		pos_arr[slot_i] = safe_orig + Vector3(cos(ang) * rad, _randf01() * 0.28, sin(ang) * rad)
		vel_arr[slot_i] = out_v
		rot_arr[slot_i] = Vector3(_randf01() * TAU, _randf01() * TAU, _randf01() * TAU)
		ang_arr[slot_i] = Vector3(_randf_signed() * 2.2, _randf_signed() * 2.2, _randf_signed() * 2.2)
		anchor_arr[slot_i] = safe_orig
		age_arr[slot_i] = 0.0
		life_arr[slot_i] = maxf(0.15, lf)
		scale_arr[slot_i] = maxf(0.05, sc)
		grav_arr[slot_i] = 0.85
		floor_arr[slot_i] = safe_orig.y - 2.0
		orbit_r_arr[slot_i] = 0.0
		orbit_a_arr[slot_i] = ang
		orbit_w_arr[slot_i] = 0.0
		col_arr[slot_i] = start_col
		end_col_arr[slot_i] = smoke_color
		if not was_alive:
			_active_shard_count += 1
		spawned += 1

	bank["alive"] = alive_arr
	bank["mode"] = mode_arr
	bank["pos"] = pos_arr
	bank["vel"] = vel_arr
	bank["rot"] = rot_arr
	bank["ang_vel"] = ang_arr
	bank["anchor"] = anchor_arr
	bank["age"] = age_arr
	bank["life"] = life_arr
	bank["scale"] = scale_arr
	bank["gravity"] = grav_arr
	bank["floor_y"] = floor_arr
	bank["orbit_radius"] = orbit_r_arr
	bank["orbit_angle"] = orbit_a_arr
	bank["orbit_speed"] = orbit_w_arr
	bank["color"] = col_arr
	bank["end_color"] = end_col_arr
	bank["cursor"] = cursor
	var mmi: MultiMeshInstance3D = bank["node"] as MultiMeshInstance3D
	if mmi != null and is_instance_valid(mmi):
		mmi.visible = true
	_mm_banks[3] = bank
	return spawned


## Stage 4 / Heal Mandala helper: gently ascending residual micro-voxel petals / sparkles.
func spawn_rising_motes(
	origin: Vector3,
	count: int = 10,
	spread_r: float = 0.95,
	color: Color = Color(0.86, 1.0, 0.68, 1.0),
	life_range: Vector2 = Vector2(0.65, 1.35),
	scale_base: float = 0.09,
	rise_speed: float = 1.15
) -> int:
	if not _initialized:
		initialize()
	if _mm_banks.size() <= 3:
		return 0
	var bank: Dictionary = _mm_banks[3]
	var alive_arr: PackedByteArray = bank["alive"] as PackedByteArray
	var mode_arr: PackedByteArray = bank["mode"] as PackedByteArray
	var pos_arr: PackedVector3Array = bank["pos"] as PackedVector3Array
	var vel_arr: PackedVector3Array = bank["vel"] as PackedVector3Array
	var rot_arr: PackedVector3Array = bank["rot"] as PackedVector3Array
	var ang_arr: PackedVector3Array = bank["ang_vel"] as PackedVector3Array
	var anchor_arr: PackedVector3Array = bank["anchor"] as PackedVector3Array
	var age_arr: PackedFloat32Array = bank["age"] as PackedFloat32Array
	var life_arr: PackedFloat32Array = bank["life"] as PackedFloat32Array
	var scale_arr: PackedFloat32Array = bank["scale"] as PackedFloat32Array
	var grav_arr: PackedFloat32Array = bank["gravity"] as PackedFloat32Array
	var floor_arr: PackedFloat32Array = bank["floor_y"] as PackedFloat32Array
	var orbit_r_arr: PackedFloat32Array = bank["orbit_radius"] as PackedFloat32Array
	var orbit_a_arr: PackedFloat32Array = bank["orbit_angle"] as PackedFloat32Array
	var orbit_w_arr: PackedFloat32Array = bank["orbit_speed"] as PackedFloat32Array
	var col_arr: PackedColorArray = bank["color"] as PackedColorArray
	var end_col_arr: PackedColorArray = bank["end_color"] as PackedColorArray
	var cursor: int = int(bank["cursor"])
	var cap: int = alive_arr.size()
	var n: int = clampi(count, 1, 24)
	var safe_orig: Vector3 = origin if origin.is_finite() else Vector3.ZERO
	var spawned: int = 0

	for _i: int in range(n):
		var slot_i: int = cursor % cap
		cursor = (cursor + 1) % cap
		var was_alive: bool = alive_arr[slot_i] == 1
		var ang: float = _randf01() * TAU
		var rad: float = clampf(spread_r, 0.15, 4.5) * sqrt(_randf01())
		var lf: float = lerpf(life_range.x, life_range.y, _randf01())

		alive_arr[slot_i] = 1
		mode_arr[slot_i] = MM_MODE_RISING_PETAL
		pos_arr[slot_i] = safe_orig + Vector3(cos(ang) * rad, _randf01() * 0.25, sin(ang) * rad)
		vel_arr[slot_i] = Vector3(0.0, rise_speed * lerpf(0.7, 1.35, _randf01()), 0.0)
		rot_arr[slot_i] = Vector3(_randf01() * TAU, _randf01() * TAU, _randf01() * TAU)
		ang_arr[slot_i] = Vector3(_randf_signed() * 3.2, _randf_signed() * 3.8, _randf_signed() * 3.2)
		anchor_arr[slot_i] = safe_orig
		age_arr[slot_i] = 0.0
		life_arr[slot_i] = maxf(0.20, lf)
		scale_arr[slot_i] = scale_base * lerpf(0.7, 1.3, _randf01())
		grav_arr[slot_i] = 0.0
		floor_arr[slot_i] = safe_orig.y - 2.0
		orbit_r_arr[slot_i] = lerpf(0.12, 0.36, _randf01())
		orbit_a_arr[slot_i] = ang
		orbit_w_arr[slot_i] = lerpf(2.2, 4.6, _randf01())
		col_arr[slot_i] = color
		end_col_arr[slot_i] = Color(color.r, color.g, color.b, 0.0)
		if not was_alive:
			_active_shard_count += 1
		spawned += 1

	bank["alive"] = alive_arr
	bank["mode"] = mode_arr
	bank["pos"] = pos_arr
	bank["vel"] = vel_arr
	bank["rot"] = rot_arr
	bank["ang_vel"] = ang_arr
	bank["anchor"] = anchor_arr
	bank["age"] = age_arr
	bank["life"] = life_arr
	bank["scale"] = scale_arr
	bank["gravity"] = grav_arr
	bank["floor_y"] = floor_arr
	bank["orbit_radius"] = orbit_r_arr
	bank["orbit_angle"] = orbit_a_arr
	bank["orbit_speed"] = orbit_w_arr
	bank["color"] = col_arr
	bank["end_color"] = end_col_arr
	bank["cursor"] = cursor
	var mmi: MultiMeshInstance3D = bank["node"] as MultiMeshInstance3D
	if mmi != null and is_instance_valid(mmi):
		mmi.visible = true
	_mm_banks[3] = bank
	return spawned


## Micro-voxel elemental & biological particle swarm on the 5th MultiMesh bank ("micro_flek")
## paired with diamond_spark / voxel_smoke_mote. Strictly zero built-in particle process materials.
func spawn_elemental_particle_swarm(
	school_token: String,
	origin: Vector3,
	count: int = 18,
	tier: int = 2,
	dir: Vector3 = Vector3.UP
) -> int:
	if not _initialized:
		initialize()
	if _mm_banks.size() <= 4:
		return 0
	var norm_school: String = str(SCHOOL_ALIASES.get(school_token.strip_edges().to_lower(), "martial"))
	var eff_tier: int = clampi(tier, 1, 3)
	var tier_mult: float = 0.50 if eff_tier == 1 else (1.45 if eff_tier == 3 else 1.0)
	var eff_count: int = clampi(int(round(float(maxi(count, 2)) * tier_mult)), 6 if eff_tier == 1 else 8, 44)
	var safe_orig: Vector3 = origin if origin.is_finite() else Vector3.ZERO
	var safe_dir: Vector3 = dir.normalized() if (dir.is_finite() and dir.length_squared() > 1e-6) else Vector3.UP
	var total: int = 0

	match norm_school:
		"fire":
			var ember_n: int = maxi(4, int(round(float(eff_count) * 0.62)))
			var ash_n: int = maxi(2, eff_count - ember_n)
			total += _spawn_flek_batch(safe_orig, ember_n, MM_MODE_RISING_PETAL, Color(1.0, 0.74, 0.22, 1.0), Color(1.0, 0.28, 0.04, 0.0), 0.75, Vector2(0.55, 1.25), 0.068, 1.65, 0.0, safe_dir)
			total += _spawn_flek_batch(safe_orig + Vector3(0.0, 0.18, 0.0), ash_n, MM_MODE_FLUTTER_SNOW, Color(0.14, 0.12, 0.13, 0.88), Color(0.08, 0.07, 0.08, 0.0), 0.95, Vector2(0.75, 1.55), 0.072, 0.95, 0.0, safe_dir)
		"frost":
			var snow_a: int = maxi(4, int(round(float(eff_count) * 0.65)))
			var snow_b: int = maxi(2, eff_count - snow_a)
			total += _spawn_flek_batch(safe_orig + Vector3(0.0, 0.35, 0.0), snow_a, MM_MODE_FLUTTER_SNOW, Color(0.94, 0.99, 1.0, 0.95), Color(0.52, 0.88, 1.0, 0.0), 1.05, Vector2(0.75, 1.55), 0.070, -0.45, 0.0, safe_dir)
			total += _spawn_flek_batch(safe_orig + Vector3(0.0, 0.20, 0.0), snow_b, MM_MODE_FLUTTER_SNOW, Color(0.42, 0.88, 1.0, 0.92), Color(0.86, 0.98, 1.0, 0.0), 0.85, Vector2(0.65, 1.35), 0.060, 0.35, 0.0, safe_dir)
		"lightning", "parry":
			var sp_n: int = maxi(4, int(round(float(eff_count) * 0.55)))
			var fl_n: int = maxi(2, eff_count - sp_n)
			var sp_col: Color = Color(1.0, 0.92, 0.44, 1.0) if norm_school == "parry" else Color(0.76, 0.92, 1.0, 1.0)
			var ac_col: Color = Color(1.0, 0.99, 0.82, 1.0) if norm_school == "parry" else Color(0.64, 0.46, 1.0, 1.0)
			total += spawn_shards("diamond_spark", safe_orig, mini(sp_n, 20), safe_dir, sp_col, Vector2(4.2, 10.2), Vector2(0.12, 0.28), 0.085, -7.5)
			total += _spawn_flek_batch(safe_orig, fl_n, MM_MODE_BALLISTIC, ac_col, sp_col, 0.35, Vector2(0.18, 0.42), 0.055, 5.2, -9.0, safe_dir)
		"water":
			var drop_n: int = maxi(4, int(round(float(eff_count) * 0.65)))
			var mist_n: int = maxi(2, eff_count - drop_n)
			total += _spawn_flek_batch(safe_orig, drop_n, MM_MODE_BALLISTIC, Color(0.58, 0.90, 1.0, 0.86), Color(0.88, 0.98, 1.0, 0.0), 0.45, Vector2(0.32, 0.68), 0.068, 4.4, -11.5, safe_dir)
			total += _spawn_flek_batch(safe_orig + Vector3(0.0, 0.15, 0.0), mist_n, MM_MODE_RISING_PETAL, Color(0.84, 0.96, 1.0, 0.62), Color(0.92, 0.98, 1.0, 0.0), 0.72, Vector2(0.52, 0.98), 0.088, 0.85, 0.0, safe_dir)
		"holy", "heal", "nature":
			var gold_n: int = maxi(4, int(round(float(eff_count) * 0.6)))
			var petal_n: int = maxi(2, eff_count - gold_n)
			var c_main: Color = Color(1.0, 0.94, 0.56, 0.98) if norm_school == "holy" else Color(0.42, 0.96, 0.58, 0.95)
			var c_alt: Color = Color(1.0, 0.99, 0.86, 0.95) if norm_school == "holy" else Color(1.0, 0.92, 0.48, 0.95)
			total += _spawn_flek_batch(safe_orig + Vector3(0.0, 0.12, 0.0), gold_n, MM_MODE_RISING_PETAL, c_main, c_alt, 0.95, Vector2(0.75, 1.55), 0.068, 1.25, 0.0, safe_dir)
			total += _spawn_flek_batch(safe_orig + Vector3(0.0, 0.22, 0.0), petal_n, MM_MODE_FLUTTER_SNOW, c_alt, c_main, 1.1, Vector2(0.80, 1.60), 0.072, 0.72, 0.0, safe_dir)
		"venom", "poison":
			var fizz_n: int = maxi(4, int(round(float(eff_count) * 0.65)))
			var vio_n: int = maxi(2, eff_count - fizz_n)
			total += _spawn_flek_batch(safe_orig + Vector3(0.0, 0.10, 0.0), fizz_n, MM_MODE_ACID_FIZZ, Color(0.46, 0.98, 0.18, 0.95), Color(0.88, 1.0, 0.44, 0.0), 0.85, Vector2(0.48, 1.08), 0.076, 1.45, 0.0, safe_dir)
			total += _spawn_flek_batch(safe_orig + Vector3(0.0, 0.14, 0.0), vio_n, MM_MODE_ACID_FIZZ, Color(0.64, 0.24, 0.90, 0.92), Color(0.36, 0.92, 0.14, 0.0), 0.75, Vector2(0.45, 0.95), 0.068, 1.25, 0.0, safe_dir)
		"silk":
			total += _spawn_flek_batch(safe_orig + Vector3(0.0, 0.20, 0.0), eff_count, MM_MODE_FLUTTER_SNOW, Color(0.94, 0.96, 1.0, 0.88), Color(0.76, 0.84, 0.94, 0.0), 0.95, Vector2(0.75, 1.55), 0.065, 0.28, 0.0, safe_dir)
		"shadow":
			var soot_n: int = maxi(4, int(round(float(eff_count) * 0.58)))
			var vio_n: int = maxi(2, eff_count - soot_n)
			total += _spawn_flek_batch(safe_orig + Vector3(0.0, 0.12, 0.0), soot_n, MM_MODE_FLUTTER_SNOW, Color(0.06, 0.02, 0.10, 0.96), Color(0.04, 0.01, 0.08, 0.0), 0.85, Vector2(0.65, 1.35), 0.076, 0.85, 0.0, safe_dir)
			total += _spawn_flek_batch(safe_orig + Vector3(0.0, 0.16, 0.0), vio_n, MM_MODE_RISING_PETAL, Color(0.80, 0.34, 1.0, 0.95), Color(0.96, 0.30, 0.70, 0.0), 0.80, Vector2(0.55, 1.15), 0.062, 1.25, 0.0, safe_dir)
		"earth":
			var chip_n: int = maxi(4, int(round(float(eff_count) * 0.55)))
			var dust_n: int = maxi(2, eff_count - chip_n)
			total += _spawn_flek_batch(safe_orig, chip_n, MM_MODE_BALLISTIC, Color(0.54, 0.44, 0.32, 0.96), Color(0.38, 0.30, 0.22, 0.0), 0.55, Vector2(0.36, 0.78), 0.082, 4.8, -14.0, safe_dir)
			total += _spawn_flek_batch(safe_orig + Vector3(0.0, 0.12, 0.0), dust_n, MM_MODE_SMOKE_PLUME, Color(0.62, 0.52, 0.38, 0.74), Color(0.46, 0.38, 0.28, 0.0), 0.75, Vector2(0.52, 1.05), 0.115, 1.25, 0.0, safe_dir)
		"martial":
			var m_sparks: int = clampi(int(round(float(eff_count) * 0.55)), 4, 12 if eff_tier == 1 else 20)
			var m_dust: int = clampi(eff_count - m_sparks, 2, 8 if eff_tier == 1 else 16)
			var steel_col: Color = Color(0.94, 0.95, 0.98, 0.95) if eff_tier == 1 else Color(1.0, 0.92, 0.62, 1.0)
			total += spawn_shards("diamond_spark", safe_orig, m_sparks, safe_dir, steel_col, Vector2(2.6, 6.2), Vector2(0.12, 0.26), 0.072 if eff_tier == 1 else 0.095, -9.5)
			total += _spawn_flek_batch(safe_orig, m_dust, MM_MODE_BALLISTIC, Color(0.62, 0.55, 0.44, 0.78), Color(0.48, 0.42, 0.34, 0.0), 0.42, Vector2(0.28, 0.58), 0.062, 3.2, -12.0, safe_dir)
		_:
			var pal: Dictionary = resolve_school_palette(norm_school)
			total += _spawn_flek_batch(safe_orig + Vector3(0.0, 0.15, 0.0), eff_count, MM_MODE_RISING_PETAL, pal["outer"] as Color, pal["core"] as Color, 0.90, Vector2(0.58, 1.25), 0.065, 1.35, 0.0, safe_dir)
	return total


## Unified status, thermal ΔT, and chemistry micro-voxel particle emitter built strictly
## on existing MultiMeshInstance3D banks (ZERO ParticleProcessMaterial).
func spawn_status_particles(
	cue_id: String,
	origin: Vector3,
	count: int = 6,
	intensity: float = 1.0,
	params: Dictionary = {}
) -> int:
	if not _initialized:
		initialize()
	if _mm_banks.size() <= 4:
		return 0
	var norm: String = cue_id.strip_edges().to_lower()
	var safe_orig: Vector3 = origin if origin.is_finite() else Vector3.ZERO
	var eff_int: float = clampf(intensity, 0.05, 2.0)
	var eff_count: int = clampi(int(round(float(maxi(count, 1)) * clampf(eff_int, 0.35, 1.6))), 1, 24)
	var opacity: float = clampf(float(params.get("opacity", 0.85)), 0.08, 1.0)
	var scale_base: float = clampf(float(params.get("scale_base", 0.10)), 0.03, 0.38)
	var total: int = 0

	match norm:
		"steam_wisp", "steamed", "warm_steam":
			var rise_spd: float = clampf(float(params.get("rise_speed", 0.92)), 0.2, 3.2)
			var base_tint: Color = Color(0.95, 0.97, 1.0, opacity)
			var custom_tint: Variant = params.get("smoke_tint", null)
			if custom_tint is Array and (custom_tint as Array).size() >= 3:
				var ct: Array = custom_tint as Array
				base_tint = Color(float(ct[0]), float(ct[1]), float(ct[2]), opacity)
			total += spawn_smoke_plume(
				safe_orig + Vector3(0.0, 0.12, 0.0),
				eff_count,
				0.26,
				base_tint,
				Color(base_tint.r, base_tint.g, base_tint.b, opacity * 0.85),
				rise_spd,
				Vector2(0.75, 1.45),
				scale_base
			)
		"frost_mist", "frost", "chilled", "frozen", "frostbitten", "frost_shards":
			var sink_spd: float = clampf(float(params.get("sink_speed", -0.62)), -2.4, -0.12)
			var has_dt: bool = params.has("delta_t_c")
			var dt_c: float = float(params.get("delta_t_c", -25.0))
			var emit_mist: bool = (norm == "frost_mist") or (not has_dt) or (dt_c <= -8.0)
			var emit_shards: bool = (norm in ["frost", "frozen", "frostbitten", "frost_shards"]) or bool(params.get("emit_shards", false))
			if emit_mist:
				total += _spawn_status_bank_batch(
					3,
					safe_orig + Vector3(0.0, 0.22, 0.0),
					eff_count,
					MM_MODE_SINKING_MIST,
					Color(0.78, 0.94, 1.0, opacity),
					Color(0.56, 0.84, 0.98, 0.0),
					0.34,
					Vector2(0.72, 1.38),
					scale_base,
					sink_spd,
					-0.25,
					0.28,
					2.4
				)
			if emit_shards:
				var shard_n: int = clampi(int(params.get("shard_count", maxi(3, int(round(float(eff_count) * 0.65))))), 2, 12)
				total += _spawn_status_bank_batch(
					1,
					safe_orig + Vector3(0.0, 0.82, 0.0),
					shard_n,
					MM_MODE_FLUTTER_SNOW,
					Color(0.84, 0.97, 1.0, clampf(opacity + 0.08, 0.2, 1.0)),
					Color(0.42, 0.86, 1.0, 0.0),
					0.42,
					Vector2(0.55, 1.15),
					clampf(scale_base * 0.88, 0.05, 0.14),
					-0.18,
					0.0,
					0.32,
					3.2
				)
		"bleed", "bleeding":
			total += _spawn_flek_batch(
				safe_orig + Vector3(0.0, 0.95, 0.0),
				eff_count,
				MM_MODE_BALLISTIC,
				Color(0.86, 0.07, 0.11, opacity),
				Color(0.44, 0.03, 0.05, 0.0),
				0.26,
				Vector2(0.32, 0.68),
				minf(scale_base, 0.072),
				1.9,
				-9.8,
				Vector3(0.0, -0.45, 0.0)
			)
		"grievous_wound":
			var haze_n: int = maxi(2, eff_count - 2)
			total += _spawn_flek_batch(
				safe_orig + Vector3(0.0, 0.85, 0.0),
				haze_n,
				MM_MODE_SMOKE_PLUME,
				Color(0.56, 0.04, 0.10, opacity),
				Color(0.24, 0.02, 0.05, 0.0),
				0.36,
				Vector2(0.58, 1.12),
				scale_base * 1.15,
				0.72,
				0.18,
				Vector3.UP
			)
			total += _spawn_flek_batch(
				safe_orig + Vector3(0.0, 0.95, 0.0),
				2,
				MM_MODE_BALLISTIC,
				Color(0.86, 0.10, 0.14, 0.95),
				Color(0.42, 0.03, 0.06, 0.0),
				0.24,
				Vector2(0.30, 0.56),
				0.062,
				1.6,
				-9.6,
				Vector3.DOWN
			)
		"shock", "shocked", "electric_arc":
			var arc_sparks: int = maxi(2, int(round(float(eff_count) * 0.65)))
			var arc_fleks: int = maxi(2, eff_count - arc_sparks)
			total += spawn_shards(
				"diamond_spark",
				safe_orig + Vector3(0.0, 1.0, 0.0),
				arc_sparks,
				Vector3.UP,
				Color(0.52, 0.92, 1.0, opacity),
				Vector2(3.8, 8.8),
				Vector2(0.11, 0.24),
				minf(scale_base, 0.085),
				-4.2
			)
			total += _spawn_flek_batch(
				safe_orig + Vector3(0.0, 0.96, 0.0),
				arc_fleks,
				MM_MODE_BALLISTIC,
				Color(0.76, 0.96, 1.0, opacity),
				Color(0.46, 0.58, 1.0, 0.0),
				0.34,
				Vector2(0.14, 0.30),
				0.052,
				3.8,
				-3.0,
				Vector3.UP
			)
			var flick_s: float = float(params.get("flicker_hz", 12.0))
			if flick_s > 0.0:
				spawn_flash_light(safe_orig + Vector3(0.0, 1.1, 0.0), Color(0.45, 0.82, 1.0, 1.0), 1.8 * eff_int, 4.5, 0.16, flick_s)
		"silenced":
			total += _spawn_status_bank_batch(
				4,
				safe_orig + Vector3(0.0, 1.42, 0.0),
				eff_count,
				MM_MODE_ORBIT_HALO,
				Color(0.60, 0.36, 0.96, opacity),
				Color(0.36, 0.18, 0.72, 0.0),
				0.48,
				Vector2(0.75, 1.25),
				minf(scale_base, 0.082),
				0.04,
				0.0,
				0.46,
				3.4
			)
		"stun", "stunned":
			var star_n: int = maxi(3, int(round(float(eff_count) * 0.6)))
			var ring_n: int = maxi(2, eff_count - star_n)
			total += _spawn_status_bank_batch(
				2,
				safe_orig + Vector3(0.0, 1.82, 0.0),
				star_n,
				MM_MODE_ORBIT_HALO,
				Color(1.0, 0.88, 0.34, opacity),
				Color(1.0, 0.64, 0.16, 0.0),
				0.38,
				Vector2(0.80, 1.35),
				minf(scale_base, 0.088),
				0.02,
				0.0,
				0.38,
				6.2
			)
			total += _spawn_status_bank_batch(
				4,
				safe_orig + Vector3(0.0, 1.76, 0.0),
				ring_n,
				MM_MODE_ORBIT_HALO,
				Color(1.0, 0.95, 0.64, opacity * 0.88),
				Color(0.95, 0.72, 0.24, 0.0),
				0.44,
				Vector2(0.72, 1.22),
				0.048,
				0.0,
				0.0,
				0.44,
				-4.8
			)
		"poison", "poisoned", "envenomed":
			total += _spawn_flek_batch(
				safe_orig + Vector3(0.0, 0.55, 0.0),
				eff_count,
				MM_MODE_ACID_FIZZ,
				Color(0.46, 0.96, 0.20, opacity),
				Color(0.72, 0.28, 0.88, 0.0),
				0.44,
				Vector2(0.50, 1.05),
				minf(scale_base, 0.082),
				1.15,
				0.0,
				Vector3.UP
			)
		"burn", "burning", "hearth_flame", "flame_aura":
			var is_hearth: bool = (norm == "hearth_flame")
			var ember_n: int = maxi(3, int(round(float(eff_count) * 0.65)))
			var smoke_n: int = maxi(1, eff_count - ember_n)
			var rise_f: float = clampf(float(params.get("rise_speed", 1.9 if is_hearth else 2.15)), 0.8, 3.8)
			total += _spawn_flek_batch(
				safe_orig + Vector3(0.0, 0.35 if is_hearth else 0.75, 0.0),
				ember_n,
				MM_MODE_RISING_PETAL,
				Color(1.0, 0.78, 0.24, opacity),
				Color(1.0, 0.28, 0.05, 0.0),
				0.34 if is_hearth else 0.48,
				Vector2(0.45, 0.98),
				scale_base * 0.92,
				rise_f,
				0.0,
				Vector3.UP
			)
			total += spawn_smoke_plume(
				safe_orig + Vector3(0.0, 0.55 if is_hearth else 0.95, 0.0),
				smoke_n,
				0.28,
				Color(0.15, 0.13, 0.14, opacity * 0.72),
				Color(1.0, 0.42, 0.12, opacity * 0.65),
				rise_f * 0.78,
				Vector2(0.55, 1.15),
				scale_base * 1.45
			)
			var flick_hz: float = float(params.get("flicker_hz", 7.5 if is_hearth else 9.0))
			if flick_hz > 0.0:
				spawn_flash_light(
					safe_orig + Vector3(0.0, 0.85, 0.0),
					Color(1.0, 0.56, 0.18, 1.0),
					(2.2 if is_hearth else 1.7) * eff_int,
					6.5 if is_hearth else 4.8,
					0.24,
					flick_hz
				)
		"wet", "soaked", "water_droplets", "water_drip":
			total += _spawn_flek_batch(
				safe_orig + Vector3(0.0, 0.92, 0.0),
				eff_count,
				MM_MODE_BALLISTIC,
				Color(0.58, 0.88, 1.0, clampf(opacity * 0.90, 0.25, 0.92)),
				Color(0.76, 0.95, 1.0, 0.0),
				0.34,
				Vector2(0.32, 0.64),
				clampf(minf(scale_base, 0.062), 0.042, 0.068),
				0.95,
				-9.2,
				Vector3(0.0, -0.85, 0.0)
			)
		"oiled":
			total += _spawn_flek_batch(
				safe_orig + Vector3(0.0, 0.80, 0.0),
				eff_count,
				MM_MODE_BALLISTIC,
				Color(0.14, 0.11, 0.08, opacity),
				Color(0.08, 0.06, 0.04, 0.0),
				0.30,
				Vector2(0.32, 0.65),
				0.062,
				1.2,
				-8.5,
				Vector3.DOWN
			)
		"webbed":
			total += _spawn_flek_batch(
				safe_orig + Vector3(0.0, 0.85, 0.0),
				eff_count,
				MM_MODE_FLUTTER_SNOW,
				Color(0.92, 0.95, 1.0, opacity),
				Color(0.76, 0.82, 0.92, 0.0),
				0.48,
				Vector2(0.65, 1.25),
				0.068,
				0.18,
				0.0,
				Vector3.UP
			)
		_:
			total += _spawn_flek_batch(
				safe_orig + Vector3(0.0, 0.60, 0.0),
				eff_count,
				MM_MODE_RISING_PETAL,
				Color(0.94, 0.88, 0.62, opacity),
				Color(0.94, 0.88, 0.62, 0.0),
				0.45,
				Vector2(0.52, 1.05),
				scale_base,
				0.95,
				0.0,
				Vector3.UP
			)
	return total


func _spawn_status_bank_batch(
	bank_idx: int,
	origin: Vector3,
	count: int,
	mode: int,
	start_color: Color,
	end_color: Color,
	spread_r: float,
	life_range: Vector2,
	scale_base: float,
	vert_speed: float,
	gravity: float,
	orbit_radius: float,
	orbit_speed: float
) -> int:
	if bank_idx < 0 or bank_idx >= _mm_banks.size():
		return 0
	var bank: Dictionary = _mm_banks[bank_idx]
	var alive_arr: PackedByteArray = bank["alive"] as PackedByteArray
	var mode_arr: PackedByteArray = bank["mode"] as PackedByteArray
	var pos_arr: PackedVector3Array = bank["pos"] as PackedVector3Array
	var vel_arr: PackedVector3Array = bank["vel"] as PackedVector3Array
	var rot_arr: PackedVector3Array = bank["rot"] as PackedVector3Array
	var ang_arr: PackedVector3Array = bank["ang_vel"] as PackedVector3Array
	var anchor_arr: PackedVector3Array = bank["anchor"] as PackedVector3Array
	var age_arr: PackedFloat32Array = bank["age"] as PackedFloat32Array
	var life_arr: PackedFloat32Array = bank["life"] as PackedFloat32Array
	var scale_arr: PackedFloat32Array = bank["scale"] as PackedFloat32Array
	var grav_arr: PackedFloat32Array = bank["gravity"] as PackedFloat32Array
	var floor_arr: PackedFloat32Array = bank["floor_y"] as PackedFloat32Array
	var orbit_r_arr: PackedFloat32Array = bank["orbit_radius"] as PackedFloat32Array
	var orbit_a_arr: PackedFloat32Array = bank["orbit_angle"] as PackedFloat32Array
	var orbit_w_arr: PackedFloat32Array = bank["orbit_speed"] as PackedFloat32Array
	var col_arr: PackedColorArray = bank["color"] as PackedColorArray
	var end_col_arr: PackedColorArray = bank["end_color"] as PackedColorArray
	var cursor: int = int(bank["cursor"])
	var cap: int = alive_arr.size()
	var n: int = clampi(count, 1, 24)
	var spawned: int = 0

	for i: int in range(n):
		var slot_i: int = cursor % cap
		cursor = (cursor + 1) % cap
		var was_alive: bool = alive_arr[slot_i] == 1
		var ang: float = (float(i) / float(n)) * TAU + _randf01() * 0.28
		var rad: float = orbit_radius if mode == MM_MODE_ORBIT_HALO else (clampf(spread_r, 0.06, 3.0) * sqrt(_randf01()))
		var lf: float = lerpf(life_range.x, life_range.y, _randf01())

		alive_arr[slot_i] = 1
		mode_arr[slot_i] = clampi(mode, MM_MODE_BALLISTIC, MM_MODE_SINKING_MIST)
		pos_arr[slot_i] = origin + Vector3(cos(ang) * rad, 0.0 if mode == MM_MODE_ORBIT_HALO else (_randf01() * 0.14), sin(ang) * rad)
		vel_arr[slot_i] = Vector3(cos(ang) * 0.24, vert_speed * lerpf(0.75, 1.25, _randf01()), sin(ang) * 0.24)
		rot_arr[slot_i] = Vector3(_randf01() * TAU, _randf01() * TAU, _randf01() * TAU)
		ang_arr[slot_i] = Vector3(_randf_signed() * 2.4, _randf_signed() * 3.2, _randf_signed() * 2.4)
		anchor_arr[slot_i] = origin
		age_arr[slot_i] = 0.0
		life_arr[slot_i] = maxf(0.14, lf)
		scale_arr[slot_i] = maxf(0.03, scale_base * lerpf(0.82, 1.22, _randf01()))
		grav_arr[slot_i] = gravity
		floor_arr[slot_i] = origin.y - 1.4
		orbit_r_arr[slot_i] = rad
		orbit_a_arr[slot_i] = ang
		orbit_w_arr[slot_i] = orbit_speed
		col_arr[slot_i] = start_color
		end_col_arr[slot_i] = end_color
		if not was_alive:
			_active_shard_count += 1
		spawned += 1

	bank["alive"] = alive_arr
	bank["mode"] = mode_arr
	bank["pos"] = pos_arr
	bank["vel"] = vel_arr
	bank["rot"] = rot_arr
	bank["ang_vel"] = ang_arr
	bank["anchor"] = anchor_arr
	bank["age"] = age_arr
	bank["life"] = life_arr
	bank["scale"] = scale_arr
	bank["gravity"] = grav_arr
	bank["floor_y"] = floor_arr
	bank["orbit_radius"] = orbit_r_arr
	bank["orbit_angle"] = orbit_a_arr
	bank["orbit_speed"] = orbit_w_arr
	bank["color"] = col_arr
	bank["end_color"] = end_col_arr
	bank["cursor"] = cursor
	var mmi: MultiMeshInstance3D = bank["node"] as MultiMeshInstance3D
	if mmi != null and is_instance_valid(mmi):
		mmi.visible = true
	_mm_banks[bank_idx] = bank
	return spawned


func _spawn_flek_batch(
	origin: Vector3,
	count: int,
	mode: int,
	start_color: Color,
	end_color: Color,
	spread_r: float,
	life_range: Vector2,
	scale_base: float,
	speed_or_rise: float,
	gravity: float,
	dir: Vector3
) -> int:
	var bank: Dictionary = _mm_banks[4]
	var alive_arr: PackedByteArray = bank["alive"] as PackedByteArray
	var mode_arr: PackedByteArray = bank["mode"] as PackedByteArray
	var pos_arr: PackedVector3Array = bank["pos"] as PackedVector3Array
	var vel_arr: PackedVector3Array = bank["vel"] as PackedVector3Array
	var rot_arr: PackedVector3Array = bank["rot"] as PackedVector3Array
	var ang_arr: PackedVector3Array = bank["ang_vel"] as PackedVector3Array
	var anchor_arr: PackedVector3Array = bank["anchor"] as PackedVector3Array
	var age_arr: PackedFloat32Array = bank["age"] as PackedFloat32Array
	var life_arr: PackedFloat32Array = bank["life"] as PackedFloat32Array
	var scale_arr: PackedFloat32Array = bank["scale"] as PackedFloat32Array
	var grav_arr: PackedFloat32Array = bank["gravity"] as PackedFloat32Array
	var floor_arr: PackedFloat32Array = bank["floor_y"] as PackedFloat32Array
	var orbit_r_arr: PackedFloat32Array = bank["orbit_radius"] as PackedFloat32Array
	var orbit_a_arr: PackedFloat32Array = bank["orbit_angle"] as PackedFloat32Array
	var orbit_w_arr: PackedFloat32Array = bank["orbit_speed"] as PackedFloat32Array
	var col_arr: PackedColorArray = bank["color"] as PackedColorArray
	var end_col_arr: PackedColorArray = bank["end_color"] as PackedColorArray
	var cursor: int = int(bank["cursor"])
	var cap: int = alive_arr.size()
	var n: int = clampi(count, 1, 36)
	var spawned: int = 0

	for _i: int in range(n):
		var slot_i: int = cursor % cap
		cursor = (cursor + 1) % cap
		var was_alive: bool = alive_arr[slot_i] == 1
		var ang: float = _randf01() * TAU
		var rad: float = clampf(spread_r, 0.08, 4.5) * sqrt(_randf01())
		var lf: float = lerpf(life_range.x, life_range.y, _randf01())
		var sc: float = scale_base * lerpf(0.72, 1.38, _randf01())

		alive_arr[slot_i] = 1
		mode_arr[slot_i] = clampi(mode, MM_MODE_BALLISTIC, MM_MODE_SINKING_MIST)
		pos_arr[slot_i] = origin + Vector3(cos(ang) * rad, _randf01() * 0.24, sin(ang) * rad)
		if mode == MM_MODE_BALLISTIC:
			var sp_v := Vector3(_randf_signed(), absf(_randf_signed()) * 0.85 + 0.25, _randf_signed()).normalized()
			vel_arr[slot_i] = (dir * 0.45 + sp_v * 0.85).normalized() * speed_or_rise * lerpf(0.65, 1.35, _randf01())
		elif mode == MM_MODE_SMOKE_PLUME:
			vel_arr[slot_i] = Vector3(cos(ang) * lerpf(0.4, 1.6, _randf01()), speed_or_rise * lerpf(0.7, 1.3, _randf01()), sin(ang) * lerpf(0.4, 1.6, _randf01()))
		else:
			vel_arr[slot_i] = Vector3(0.0, speed_or_rise * lerpf(0.68, 1.35, _randf01()), 0.0)
		rot_arr[slot_i] = Vector3(_randf01() * TAU, _randf01() * TAU, _randf01() * TAU)
		ang_arr[slot_i] = Vector3(_randf_signed() * 4.5, _randf_signed() * 4.8, _randf_signed() * 4.5)
		anchor_arr[slot_i] = origin
		age_arr[slot_i] = 0.0
		life_arr[slot_i] = maxf(0.10, lf)
		scale_arr[slot_i] = maxf(0.025, sc)
		grav_arr[slot_i] = gravity
		floor_arr[slot_i] = origin.y - 1.2
		orbit_r_arr[slot_i] = lerpf(0.16, 0.48, _randf01())
		orbit_a_arr[slot_i] = ang
		orbit_w_arr[slot_i] = lerpf(2.4, 5.4, _randf01())
		col_arr[slot_i] = start_color
		end_col_arr[slot_i] = end_color
		if not was_alive:
			_active_shard_count += 1
		spawned += 1

	bank["alive"] = alive_arr
	bank["mode"] = mode_arr
	bank["pos"] = pos_arr
	bank["vel"] = vel_arr
	bank["rot"] = rot_arr
	bank["ang_vel"] = ang_arr
	bank["anchor"] = anchor_arr
	bank["age"] = age_arr
	bank["life"] = life_arr
	bank["scale"] = scale_arr
	bank["gravity"] = grav_arr
	bank["floor_y"] = floor_arr
	bank["orbit_radius"] = orbit_r_arr
	bank["orbit_angle"] = orbit_a_arr
	bank["orbit_speed"] = orbit_w_arr
	bank["color"] = col_arr
	bank["end_color"] = end_col_arr
	bank["cursor"] = cursor
	var mmi: MultiMeshInstance3D = bank["node"] as MultiMeshInstance3D
	if mmi != null and is_instance_valid(mmi):
		mmi.visible = true
	_mm_banks[4] = bank
	return spawned


## Tier 0/1 MUNDANE tactile physical impact burst (zero neon, zero flash light blowout,
## strictly pooled micro-voxel MultiMesh banks): steel-on-steel sparks, dry wood splinters,
## subtle flesh impact ring/flecks, or stone chips.
func spawn_mundane_impact(
	impact_material: String,
	world_pos: Vector3,
	normal: Vector3 = Vector3.UP,
	hit_dir: Vector3 = Vector3.FORWARD,
	intensity: float = 1.0
) -> Dictionary:
	if not _initialized:
		initialize()
	var mat_key: String = impact_material.strip_edges().to_lower()
	if mat_key in ["metal", "armor", "iron", "blade", "parry"]:
		mat_key = "steel"
	elif mat_key in ["club", "shield", "crate", "timber", "plank"]:
		mat_key = "wood"
	elif mat_key in ["leather", "cloth", "organic", "meat"]:
		mat_key = "flesh"
	elif mat_key in ["rock", "masonry", "ore", "wall"]:
		mat_key = "stone"
	elif not MUNDANE_IMPACT_MATERIALS.has(mat_key):
		mat_key = "steel"

	var safe_pos: Vector3 = world_pos if world_pos.is_finite() else Vector3.ZERO
	var safe_n: Vector3 = normal.normalized() if (normal.is_finite() and normal.length_squared() > 1e-6) else Vector3.UP
	var safe_dir: Vector3 = hit_dir.normalized() if (hit_dir.is_finite() and hit_dir.length_squared() > 1e-6) else Vector3.FORWARD
	var bounce_dir: Vector3 = (safe_n * 0.65 - safe_dir * 0.35 + Vector3.UP * 0.25).normalized()
	var eff_int: float = clampf(intensity, 0.35, 1.5)
	var spawned_particles: int = 0
	var actor_res: Dictionary = {}

	match mat_key:
		"steel":
			var spark_n: int = clampi(int(round(6.0 * eff_int)), 4, 9)
			spawned_particles += spawn_shards("diamond_spark", safe_pos, spark_n, bounce_dir, Color(0.95, 0.93, 0.84, 0.92), Vector2(3.6, 7.6), Vector2(0.10, 0.22), 0.056, -10.5)
			spawned_particles += _spawn_flek_batch(safe_pos, 3, MM_MODE_BALLISTIC, Color(0.84, 0.87, 0.92, 0.72), Color(0.56, 0.60, 0.68, 0.0), 0.16, Vector2(0.14, 0.28), 0.042, 3.2, -11.0, bounce_dir)
		"wood":
			var chip_n: int = clampi(int(round(5.0 * eff_int)), 3, 8)
			var dust_n: int = clampi(int(round(5.0 * eff_int)), 3, 8)
			spawned_particles += spawn_shards("chamfered_debris", safe_pos, chip_n, bounce_dir, Color(0.56, 0.42, 0.26, 0.92), Vector2(1.8, 4.4), Vector2(0.24, 0.52), 0.068, -13.0)
			spawned_particles += _spawn_flek_batch(safe_pos, dust_n, MM_MODE_SMOKE_PLUME, Color(0.66, 0.58, 0.46, 0.58), Color(0.52, 0.46, 0.36, 0.0), 0.24, Vector2(0.28, 0.58), 0.088, 0.85, 0.15, bounce_dir)
		"stone":
			var rock_n: int = clampi(int(round(6.0 * eff_int)), 4, 9)
			spawned_particles += spawn_shards("chamfered_debris", safe_pos, rock_n, bounce_dir, Color(0.58, 0.58, 0.56, 0.94), Vector2(2.2, 5.2), Vector2(0.24, 0.55), 0.072, -14.0)
			spawned_particles += _spawn_flek_batch(safe_pos, 4, MM_MODE_SMOKE_PLUME, Color(0.72, 0.72, 0.70, 0.52), Color(0.56, 0.56, 0.54, 0.0), 0.26, Vector2(0.28, 0.56), 0.092, 0.75, 0.12, bounce_dir)
		_:
			# Subtle tactile flesh/leather hit: muted crimson/dust micro-flecks + compact restrained impact ring
			spawned_particles += _spawn_flek_batch(safe_pos, clampi(int(round(4.0 * eff_int)), 3, 7), MM_MODE_BALLISTIC, Color(0.74, 0.12, 0.15, 0.84), Color(0.42, 0.05, 0.07, 0.0), 0.18, Vector2(0.22, 0.48), 0.052, 2.4, -10.5, bounce_dir)
			spawned_particles += _spawn_flek_batch(safe_pos, 3, MM_MODE_SMOKE_PLUME, Color(0.68, 0.62, 0.56, 0.42), Color(0.50, 0.45, 0.40, 0.0), 0.20, Vector2(0.22, 0.42), 0.072, 0.55, 0.08, bounce_dir)
			actor_res = _spawn_single_actor("hitspark_star", safe_pos, bounce_dir, {
				"vfx_tier": 1,
				"impact_material": "flesh",
				"radius": 0.48 * eff_int,
				"element": "martial",
			})

	return {
		"ok": spawned_particles > 0,
		"vfx_tier": 1,
		"tier_label": "MUNDANE",
		"impact_material": mat_key,
		"particles_spawned": spawned_particles,
		"flash_energy": 0.0,
		"actor_slot_id": int(actor_res.get("slot_id", -1)),
	}


## High-level 4-phase spell choreography scheduler (zero-GC pre-allocated queue).
## Supports vfx_tier = 1 (grounded_basic cantrip) | 2 (adventurer_skill) | 3 (epic_super_tier),
## plus creature biological schools ("venom", "silk").
func spawn_spell_choreography(
	school_token: String,
	origin: Vector3,
	target: Vector3,
	style_meta: Dictionary = {}
) -> Dictionary:
	if not _initialized:
		initialize()
	var norm_school: String = str(SCHOOL_ALIASES.get(school_token.strip_edges().to_lower(), ""))
	if norm_school.is_empty():
		return {"ok": false, "reason": "unknown_school", "school": school_token}

	var vfx_tier: int = resolve_vfx_tier(style_meta, 2)
	var safe_orig: Vector3 = origin if origin.is_finite() else Vector3.ZERO
	var safe_tgt: Vector3 = target if target.is_finite() else (safe_orig + Vector3(0.0, 0.0, -6.0))
	var delta_v: Vector3 = safe_tgt - safe_orig
	var dist_m: float = delta_v.length()
	var fwd: Vector3 = (delta_v / dist_m) if dist_m > 1e-4 else Vector3(0.0, 0.0, -1.0)
	var scale_mult: float = clampf(float(style_meta.get("scale", 1.0)), 0.25, 4.0)
	var radius_m: float = clampf(float(style_meta.get("radius", 1.4)), 0.4, 6.0)

	var default_charge: float = 0.10 if vfx_tier == 1 else (0.22 if vfx_tier == 3 else 0.16)
	var charge_s: float = clampf(float(style_meta.get("charge_s", default_charge)), 0.04, 1.2)
	var speed_mps: float = maxf(float(style_meta.get("travel_speed", 20.0)), 6.0)
	var travel_s: float = clampf(dist_m / speed_mps, 0.10, 0.45)
	if norm_school in ["lightning", "arcane", "holy", "nature", "heal", "barrier"]:
		travel_s = clampf(float(style_meta.get("travel_s", 0.12)), 0.05, 0.35)
	var impact_s: float = charge_s + travel_s
	var aftermath_s: float = impact_s + 0.05

	var phase1_kind: String = "spell_sigil"
	var delivery_kind: String = "spell_orb"
	var detonation_kind: String = "spell_nova"
	match norm_school:
		"fire":
			delivery_kind = "spell_orb"
			detonation_kind = "spell_nova"
		"frost":
			delivery_kind = "spell_orb_faceted"
			detonation_kind = "spell_nova"
		"lightning":
			delivery_kind = "spell_lightning_chain"
			detonation_kind = "spell_lightning_chain"
		"water":
			delivery_kind = "spell_orb"
			detonation_kind = "spell_nova"
		"arcane":
			delivery_kind = "spell_beam"
			detonation_kind = "spell_nova"
		"earth":
			delivery_kind = "spell_pillar"
			detonation_kind = "overhead_slam"
		"nature", "heal":
			phase1_kind = "spell_sigil" if vfx_tier == 1 else "spell_heal_mandala"
			delivery_kind = "spell_zone"
			detonation_kind = "spell_heal_mandala"
		"shadow":
			delivery_kind = "spell_orb"
			detonation_kind = "spell_nova"
		"holy":
			delivery_kind = "spell_pillar"
			detonation_kind = "spell_nova"
		"barrier":
			phase1_kind = "spell_sigil"
			delivery_kind = "spell_barrier"
			detonation_kind = "spell_barrier"
		"venom", "poison":
			phase1_kind = "spell_sigil"
			delivery_kind = "venom_spit"
			detonation_kind = "poison_cloud"
		"silk":
			phase1_kind = "spell_sigil"
			delivery_kind = "spider_silk_shot"
			detonation_kind = "web_snare"

	# Phase 1 spawns immediately at t = 0.0
	var p1_meta: Dictionary = {
		"element": norm_school,
		"vfx_tier": vfx_tier,
		"radius": radius_m,
		"scale": scale_mult,
		"duration_s": maxf(charge_s + (0.24 if vfx_tier == 1 else 0.42), 0.34 if vfx_tier == 1 else 0.55),
	}
	var p1_res: Dictionary = _spawn_single_actor(phase1_kind, safe_orig, fwd, p1_meta)

	_choreo_seq += 1
	var delivery_pos: Vector3 = safe_tgt if delivery_kind in ["spell_pillar", "spell_zone", "spell_barrier"] else safe_orig
	var queued: int = 1
	if _enqueue_choreo_stage(_choreo_seq, 2, norm_school, delivery_kind, delivery_pos, safe_tgt, fwd, radius_m, scale_mult, charge_s, travel_s, vfx_tier):
		queued += 1
	if _enqueue_choreo_stage(_choreo_seq, 3, norm_school, detonation_kind, safe_tgt, safe_tgt, fwd, radius_m * 1.45, scale_mult, impact_s, 0.0, vfx_tier):
		queued += 1
	if _enqueue_choreo_stage(_choreo_seq, 4, norm_school, "spell_aftermath", safe_tgt, safe_tgt, fwd, radius_m * 1.35, scale_mult, aftermath_s, 0.0, vfx_tier):
		queued += 1

	return {
		"ok": bool(p1_res.get("ok", false)),
		"choreography_id": _choreo_seq,
		"school": norm_school,
		"vfx_tier": vfx_tier,
		"tier_label": resolve_vfx_tier_label(vfx_tier),
		"phases_scheduled": queued,
		"phase_labels": ["telegraph", "cast_glyph", "travel", "detonation_linger"],
		"phase1_actor": phase1_kind,
		"delivery_actor": delivery_kind,
		"detonation_actor": detonation_kind,
		"aftermath_actor": "spell_aftermath",
		"phase1_slot_id": int(p1_res.get("slot_id", -1)),
		"phase1_has_sub": bool(p1_res.get("has_sub", false)),
		"phase1_has_sub2": bool(p1_res.get("has_sub2", false)),
		"phase1_flash_energy": float(p1_res.get("flash_energy", 0.0)),
		"charge_s": charge_s,
		"impact_s": impact_s,
		"aftermath_s": aftermath_s,
	}


func spawn_flash_light(
	world_pos: Vector3,
	color: Color,
	energy: float = 3.2,
	radius: float = 6.5,
	duration_s: float = 0.18,
	flicker_hz: float = 0.0
) -> void:
	if not _initialized:
		initialize()
	if _flash_lights.is_empty():
		return
	var chosen: int = -1
	var best_frac: float = -1.0
	for i: int in range(_flash_lights.size()):
		var fl: Dictionary = _flash_lights[i]
		if not bool(fl["active"]):
			chosen = i
			break
		var frac: float = float(fl["elapsed"]) / maxf(float(fl["duration"]), 0.01)
		if frac > best_frac:
			best_frac = frac
			chosen = i
	var slot: Dictionary = _flash_lights[chosen]
	var was_active: bool = bool(slot["active"])
	var light: OmniLight3D = slot["node"] as OmniLight3D
	if light == null or not is_instance_valid(light):
		return
	light.light_color = Color(color.r, color.g, color.b, 1.0)
	light.light_energy = energy
	light.omni_range = clampf(radius, 1.5, 16.0)
	if light.is_inside_tree():
		light.global_position = world_pos
	else:
		light.position = world_pos
	light.visible = true
	slot["active"] = true
	slot["elapsed"] = 0.0
	slot["duration"] = maxf(0.05, duration_s)
	slot["peak_energy"] = energy
	slot["flicker_hz"] = maxf(0.0, flicker_hz)
	_flash_lights[chosen] = slot
	if not was_active:
		_active_light_count += 1


func flash_target_hit(target_node: Node3D, color: Color = Color(1.0, 0.94, 0.72, 1.0), duration_s: float = 0.09) -> bool:
	if target_node == null or not is_instance_valid(target_node):
		return false
	if not _initialized:
		initialize()
	if _hit_flash_material == null or _hit_flash_slots.is_empty():
		return false

	# Reuse existing slot for the same target if already flashing
	var slot_idx: int = -1
	for i: int in range(_hit_flash_slots.size()):
		var hs: Dictionary = _hit_flash_slots[i]
		if bool(hs["active"]) and hs["target"] == target_node:
			slot_idx = i
			break
	if slot_idx < 0:
		for i: int in range(_hit_flash_slots.size()):
			if not bool(_hit_flash_slots[i]["active"]):
				slot_idx = i
				break
	if slot_idx < 0:
		return false

	var slot: Dictionary = _hit_flash_slots[slot_idx]
	var was_active: bool = bool(slot["active"])
	if not was_active:
		var meshes: Array = slot["meshes"] as Array
		var orig_overlays: Array = slot["orig_overlays"] as Array
		meshes.clear()
		orig_overlays.clear()
		_collect_mesh_instances(target_node, meshes)
		for m_val: Variant in meshes:
			var mi: MeshInstance3D = m_val as MeshInstance3D
			orig_overlays.append(mi.material_overlay)
			mi.material_overlay = _hit_flash_material
			mi.set_instance_shader_parameter("u_flash_color", color)
			mi.set_instance_shader_parameter("u_flash_amount", 1.0)
		slot["target"] = target_node
		slot["orig_scale"] = target_node.scale
		slot["meshes"] = meshes
		slot["orig_overlays"] = orig_overlays
		_active_flash_count += 1
	else:
		var cur_meshes: Array = slot["meshes"] as Array
		for m_val: Variant in cur_meshes:
			if m_val is MeshInstance3D and is_instance_valid(m_val):
				var mi: MeshInstance3D = m_val as MeshInstance3D
				mi.set_instance_shader_parameter("u_flash_color", color)
				mi.set_instance_shader_parameter("u_flash_amount", 1.0)

	slot["active"] = true
	slot["elapsed"] = 0.0
	slot["duration"] = clampf(duration_s, 0.04, 0.25)
	slot["color"] = color
	_hit_flash_slots[slot_idx] = slot
	return true


func step(delta: float) -> void:
	if not _initialized:
		return
	var dt: float = clampf(delta, 0.0, 0.25)
	if dt <= 0.0:
		return

	if _active_choreo_count > 0:
		_step_choreography_queue(dt)
	if _active_count > 0:
		_step_actor_slots(dt)
	if _active_shard_count > 0:
		_step_multimesh_banks(dt)
	if _active_light_count > 0:
		_step_flash_lights(dt)
	if _active_flash_count > 0:
		_step_hit_flashes(dt)


func has_active_actors() -> bool:
	return _active_count > 0 or _active_shard_count > 0 or _active_light_count > 0 or _active_flash_count > 0 or _active_choreo_count > 0


func get_active_actor_count() -> int:
	return _active_count


func get_active_rid_holder_count() -> int:
	var count: int = 0
	for slot: Dictionary in _slots:
		for nkey: String in ["node", "node_core", "node_sub", "node_sub2"]:
			var nv: Variant = slot.get(nkey, null)
			if nv is MeshInstance3D and is_instance_valid(nv):
				count += 1
		for mkey: String in ["material", "material_core", "material_sub", "material_sub2"]:
			if slot.get(mkey, null) != null:
				count += 1
	for bank: Dictionary in _mm_banks:
		var mmi: Variant = bank.get("node", null)
		if mmi is MultiMeshInstance3D and is_instance_valid(mmi):
			count += 1
		if bank.get("multimesh", null) != null:
			count += 1
		if bank.get("mesh", null) != null:
			count += 1
		if bank.get("material", null) != null:
			count += 1
	for fl: Dictionary in _flash_lights:
		var lv: Variant = fl.get("node", null)
		if lv is OmniLight3D and is_instance_valid(lv):
			count += 1
	count += _mesh_templates.size()
	if _hit_flash_material != null:
		count += 1
	for sh: Variant in [_shader_slash, _shader_beam_bolt, _shader_volume_cel, _shader_sigil, _shader_hit_flash, _shader_legacy]:
		if sh != null:
			count += 1
	return count


func get_budget_report() -> Dictionary:
	return {
		"ok": true,
		"particle_process_materials": 0,
		"actor_pool_capacity": _slots.size(),
		"multimesh_bank_count": _mm_banks.size(),
		"multimesh_bank_capacity": MULTIMESH_BANK_CAPACITY,
		"total_micro_voxel_capacity": _mm_banks.size() * MULTIMESH_BANK_CAPACITY,
		"multimesh_draw_calls": _mm_banks.size(),
		"flash_light_capacity": _flash_lights.size(),
		"choreography_queue_capacity": _choreo_queue.size(),
		"active_actors": _active_count,
		"active_shards": _active_shard_count,
		"active_lights": _active_light_count,
		"active_choreographies": _active_choreo_count,
	}


func get_actor_stats() -> Dictionary:
	var active_by_kind: Dictionary = {}
	for slot: Dictionary in _slots:
		if bool(slot.get("active", false)):
			var k: String = str(slot.get("actor_kind", ""))
			active_by_kind[k] = int(active_by_kind.get(k, 0)) + 1
	var bank_names: Array[String] = []
	for b: Dictionary in _mm_banks:
		bank_names.append(str(b.get("name", "")))
	return {
		"initialized": _initialized,
		"pool_capacity": _slots.size(),
		"flash_light_capacity": _flash_lights.size(),
		"active_actors": _active_count,
		"active_shards": _active_shard_count,
		"active_lights": _active_light_count,
		"active_hit_flashes": _active_flash_count,
		"active_choreographies": _active_choreo_count,
		"active_by_kind": active_by_kind,
		"supported_kinds": ACTOR_KINDS,
		"mesh_template_count": _mesh_templates.size(),
		"multimesh_banks": _mm_banks.size(),
		"bank_names": bank_names,
		"active_rid_holders": get_active_rid_holder_count(),
	}


func shutdown() -> Dictionary:
	if _is_shut_down and _slots.is_empty() and _mm_banks.is_empty() and _flash_lights.is_empty() and _mesh_templates.is_empty() and _hit_flash_material == null:
		return {"active_rid_holders": 0, "active_actors": 0, "pool_capacity": 0}

	_choreo_queue.clear()
	_active_choreo_count = 0

	for hs: Dictionary in _hit_flash_slots:
		_restore_hit_flash_slot(hs)
	_hit_flash_slots.clear()

	for slot: Dictionary in _slots:
		for nkey: String in ["node", "node_core", "node_sub", "node_sub2"]:
			var nv: Variant = slot.get(nkey, null)
			if nv is MeshInstance3D and is_instance_valid(nv):
				var mi: MeshInstance3D = nv as MeshInstance3D
				mi.visible = false
				mi.mesh = null
				mi.material_override = null
				mi.material_overlay = null
				if mi.get_parent() != null:
					mi.get_parent().remove_child(mi)
				mi.free()
		for mkey: String in ["material", "material_core", "material_sub", "material_sub2"]:
			var mv: Variant = slot.get(mkey, null)
			if mv is ShaderMaterial:
				(mv as ShaderMaterial).shader = null
	_slots.clear()

	for bank: Dictionary in _mm_banks:
		var mmi_v: Variant = bank.get("node", null)
		if mmi_v is MultiMeshInstance3D and is_instance_valid(mmi_v):
			var mmi: MultiMeshInstance3D = mmi_v as MultiMeshInstance3D
			mmi.visible = false
			mmi.multimesh = null
			mmi.material_override = null
			mmi.material_overlay = null
			if mmi.get_parent() != null:
				mmi.get_parent().remove_child(mmi)
			mmi.free()
		var mm_v: Variant = bank.get("multimesh", null)
		if mm_v is MultiMesh:
			(mm_v as MultiMesh).mesh = null
			(mm_v as MultiMesh).instance_count = 0
		var mat_v: Variant = bank.get("material", null)
		if mat_v is ShaderMaterial:
			(mat_v as ShaderMaterial).shader = null
	_mm_banks.clear()

	for fl: Dictionary in _flash_lights:
		var lv: Variant = fl.get("node", null)
		if lv is OmniLight3D and is_instance_valid(lv):
			var l: OmniLight3D = lv as OmniLight3D
			l.visible = false
			if l.get_parent() != null:
				l.get_parent().remove_child(l)
			l.free()
	_flash_lights.clear()

	if _hit_flash_material != null:
		_hit_flash_material.shader = null
		_hit_flash_material = null

	_mesh_templates.clear()
	_shader_slash = null
	_shader_beam_bolt = null
	_shader_volume_cel = null
	_shader_sigil = null
	_shader_hit_flash = null
	_shader_legacy = null
	_active_count = 0
	_active_shard_count = 0
	_active_light_count = 0
	_active_flash_count = 0
	_initialized = false
	_is_shut_down = true

	return {"active_rid_holders": get_active_rid_holder_count(), "active_actors": 0, "pool_capacity": 0}


# ==============================================================================
# Internal Stepping (Zero Heap Allocations)
# ==============================================================================

func _step_actor_slots(dt: float) -> void:
	var live_count: int = 0
	for i: int in range(_slots.size()):
		var slot: Dictionary = _slots[i]
		if not bool(slot["active"]):
			continue
		var elapsed: float = float(slot["elapsed"]) + dt
		var local_time: float = float(slot["local_time"]) + dt
		var duration: float = maxf(float(slot["duration"]), 0.01)
		slot["elapsed"] = elapsed
		slot["local_time"] = local_time

		var mi: MeshInstance3D = slot["node"] as MeshInstance3D
		if mi == null or not is_instance_valid(mi):
			slot["active"] = false
			_slots[i] = slot
			continue

		if elapsed >= duration:
			slot["active"] = false
			mi.visible = false
			var mc_end: MeshInstance3D = slot["node_core"] as MeshInstance3D
			var ms_end: MeshInstance3D = slot["node_sub"] as MeshInstance3D
			var ms2_end: MeshInstance3D = slot["node_sub2"] as MeshInstance3D
			if mc_end != null and is_instance_valid(mc_end):
				mc_end.visible = false
			if ms_end != null and is_instance_valid(ms_end):
				ms_end.visible = false
			if ms2_end != null and is_instance_valid(ms2_end):
				ms2_end.visible = false
			_slots[i] = slot
			continue

		live_count += 1
		var t: float = clampf(elapsed / duration, 0.0, 1.0)
		var ease_t: float = 1.0 - pow(1.0 - t, 2.2)

		var start_pos: Vector3 = slot["start_pos"] as Vector3
		var end_pos: Vector3 = slot["end_pos"] as Vector3
		var pos_now: Vector3 = start_pos.lerp(end_pos, t) if bool(slot["moves_pos"]) else start_pos

		var scale_from: Vector3 = slot["scale_from"] as Vector3
		var scale_to: Vector3 = slot["scale_to"] as Vector3
		var scale_now: Vector3 = scale_from.lerp(scale_to, ease_t)

		var base_basis: Basis = slot["base_basis"] as Basis
		var sweep_rad: float = float(slot["sweep_rad"])
		var spin_rps: float = float(slot["spin_rps"])
		var basis_now: Basis = base_basis
		if absf(sweep_rad) > 1e-4:
			basis_now = basis_now * Basis(Vector3.UP, lerpf(-sweep_rad * 0.45, sweep_rad * 0.55, ease_t))
		if absf(spin_rps) > 1e-4:
			basis_now = basis_now * Basis(Vector3.UP, elapsed * spin_rps * TAU)

		var xform := Transform3D(basis_now.scaled_local(scale_now), pos_now)
		if mi.is_inside_tree():
			mi.global_transform = xform
		else:
			mi.transform = xform

		var fade_in: float = clampf(t / 0.08, 0.0, 1.0)
		var fade_out: float = 1.0 - smoothstep(0.58, 1.0, t)
		var fade_alpha: float = clampf(fade_in * fade_out, 0.0, 1.0)
		_set_slot_mat_time_progress(slot["material"], local_time, t, fade_alpha)

		var mc: MeshInstance3D = slot["node_core"] as MeshInstance3D
		if mc != null and is_instance_valid(mc) and bool(slot["has_core"]):
			var core_sc: Vector3 = (slot["core_scale_from"] as Vector3).lerp(slot["core_scale_to"] as Vector3, ease_t)
			var core_spin: float = float(slot.get("core_spin_rps", 0.0))
			var core_basis: Basis = basis_now
			if absf(core_spin) > 1e-4:
				core_basis = base_basis * Basis(Vector3.UP, elapsed * core_spin * TAU)
			var core_xf := Transform3D(core_basis.scaled_local(core_sc), pos_now + (slot["core_offset"] as Vector3))
			if mc.is_inside_tree():
				mc.global_transform = core_xf
			else:
				mc.transform = core_xf
			_set_slot_mat_time_progress(slot["material_core"], local_time, t, fade_alpha)

		var ms: MeshInstance3D = slot["node_sub"] as MeshInstance3D
		if ms != null and is_instance_valid(ms) and bool(slot["has_sub"]):
			var sub_sc: Vector3 = (slot["sub_scale_from"] as Vector3).lerp(slot["sub_scale_to"] as Vector3, ease_t)
			var sub_basis: Basis = slot["sub_basis"] as Basis
			var sub_spin: float = float(slot["sub_spin_rps"])
			if absf(sub_spin) > 1e-4:
				sub_basis = sub_basis * Basis(Vector3.UP, elapsed * sub_spin * TAU)
			var sub_pos: Vector3 = (slot["sub_pos"] as Vector3) + (slot["sub_drift"] as Vector3) * ease_t
			var sub_xf := Transform3D(sub_basis.scaled_local(sub_sc), sub_pos)
			if ms.is_inside_tree():
				ms.global_transform = sub_xf
			else:
				ms.transform = sub_xf
			_set_slot_mat_time_progress(slot["material_sub"], local_time, t, fade_alpha)

		var ms2: MeshInstance3D = slot["node_sub2"] as MeshInstance3D
		if ms2 != null and is_instance_valid(ms2) and bool(slot["has_sub2"]):
			var sub2_sc: Vector3 = (slot["sub2_scale_from"] as Vector3).lerp(slot["sub2_scale_to"] as Vector3, ease_t)
			var sub2_basis: Basis = slot["sub2_basis"] as Basis
			var sub2_spin: float = float(slot["sub2_spin_rps"])
			if absf(sub2_spin) > 1e-4:
				sub2_basis = sub2_basis * Basis(Vector3.UP, elapsed * sub2_spin * TAU)
			var sub2_pos: Vector3 = (slot["sub2_pos"] as Vector3) + (slot["sub2_drift"] as Vector3) * ease_t
			var sub2_xf := Transform3D(sub2_basis.scaled_local(sub2_sc), sub2_pos)
			if ms2.is_inside_tree():
				ms2.global_transform = sub2_xf
			else:
				ms2.transform = sub2_xf
			_set_slot_mat_time_progress(slot["material_sub2"], local_time, t, fade_alpha)

		_slots[i] = slot

	_active_count = live_count


func _set_slot_mat_time_progress(mat_val: Variant, local_time: float, t: float, fade_alpha: float) -> void:
	if mat_val is ShaderMaterial:
		var smat: ShaderMaterial = mat_val as ShaderMaterial
		smat.set_shader_parameter("u_local_time", local_time)
		smat.set_shader_parameter("u_progress", t)
		smat.set_shader_parameter("u_fade_alpha", fade_alpha)


func _step_multimesh_banks(dt: float) -> void:
	var total_live: int = 0
	var hidden_xf := Transform3D(Basis.from_scale(Vector3.ZERO), Vector3(0.0, -9999.0, 0.0))

	for bi: int in range(_mm_banks.size()):
		var bank: Dictionary = _mm_banks[bi]
		var mm: MultiMesh = bank["multimesh"] as MultiMesh
		var mmi: MultiMeshInstance3D = bank["node"] as MultiMeshInstance3D
		if mm == null or mmi == null or not is_instance_valid(mmi):
			continue
		var alive_arr: PackedByteArray = bank["alive"] as PackedByteArray
		var mode_arr: PackedByteArray = bank["mode"] as PackedByteArray
		var pos_arr: PackedVector3Array = bank["pos"] as PackedVector3Array
		var vel_arr: PackedVector3Array = bank["vel"] as PackedVector3Array
		var rot_arr: PackedVector3Array = bank["rot"] as PackedVector3Array
		var ang_arr: PackedVector3Array = bank["ang_vel"] as PackedVector3Array
		var anchor_arr: PackedVector3Array = bank["anchor"] as PackedVector3Array
		var age_arr: PackedFloat32Array = bank["age"] as PackedFloat32Array
		var life_arr: PackedFloat32Array = bank["life"] as PackedFloat32Array
		var scale_arr: PackedFloat32Array = bank["scale"] as PackedFloat32Array
		var grav_arr: PackedFloat32Array = bank["gravity"] as PackedFloat32Array
		var floor_arr: PackedFloat32Array = bank["floor_y"] as PackedFloat32Array
		var orbit_r_arr: PackedFloat32Array = bank["orbit_radius"] as PackedFloat32Array
		var orbit_a_arr: PackedFloat32Array = bank["orbit_angle"] as PackedFloat32Array
		var orbit_w_arr: PackedFloat32Array = bank["orbit_speed"] as PackedFloat32Array
		var col_arr: PackedColorArray = bank["color"] as PackedColorArray
		var end_col_arr: PackedColorArray = bank["end_color"] as PackedColorArray
		var is_spark: bool = (bi == 2)
		var max_active_idx: int = -1
		var bank_live: int = 0

		for i: int in range(alive_arr.size()):
			if alive_arr[i] == 0:
				continue
			var next_age: float = age_arr[i] + dt
			var lf: float = maxf(life_arr[i], 0.01)
			if next_age >= lf:
				alive_arr[i] = 0
				mm.set_instance_transform(i, hidden_xf)
				continue

			bank_live += 1
			max_active_idx = i
			age_arr[i] = next_age
			var t: float = clampf(next_age / lf, 0.0, 1.0)
			var inst_mode: int = int(mode_arr[i])
			var pos: Vector3 = pos_arr[i]
			var vel: Vector3 = vel_arr[i]
			var s_now: float = scale_arr[i] * (1.0 - t * 0.78)
			var c: Color = col_arr[i]

			if inst_mode == MM_MODE_SMOKE_PLUME:
				# Teardown rising billowing smoke: drag horizontal speed, buoyant rise, expand, cool ember->charcoal
				var drag: float = maxf(0.15, 1.0 - dt * 2.4)
				vel.x *= drag
				vel.z *= drag
				vel.y += grav_arr[i] * dt
				pos += vel * dt
				pos_arr[i] = pos
				vel_arr[i] = vel
				s_now = scale_arr[i] * (0.72 + t * 1.05) * (1.0 - smoothstep(0.74, 1.0, t))
				c = col_arr[i].lerp(end_col_arr[i], smoothstep(0.12, 0.65, t))
				c.a = clampf((1.0 - smoothstep(0.62, 1.0, t)) * col_arr[i].a, 0.0, 1.0)
			elif inst_mode == MM_MODE_MANA_SPIRAL:
				# Stage 1 chant: inward-spiraling micro-voxel mana motes
				var ang_now: float = orbit_a_arr[i] + orbit_w_arr[i] * dt
				orbit_a_arr[i] = ang_now
				var r_now: float = lerpf(orbit_r_arr[i], 0.14, pow(t, 0.85))
				var anc: Vector3 = anchor_arr[i]
				pos = Vector3(anc.x + cos(ang_now) * r_now, pos.y + vel.y * dt, anc.z + sin(ang_now) * r_now)
				pos_arr[i] = pos
				s_now = scale_arr[i] * sin(clampf(t, 0.05, 0.98) * PI) * 1.15
				c = col_arr[i].lerp(end_col_arr[i], t)
				c.a = clampf(1.0 - t * t, 0.0, 1.0)
			elif inst_mode == MM_MODE_RISING_PETAL:
				# Gently rising residual embers / healing petals / sparkles with lateral sway
				var ang_sway: float = orbit_a_arr[i] + orbit_w_arr[i] * dt
				orbit_a_arr[i] = ang_sway
				var sway: float = orbit_r_arr[i] * dt * 1.8
				pos += Vector3(cos(ang_sway) * sway, vel.y * dt, sin(ang_sway) * sway)
				pos_arr[i] = pos
				s_now = scale_arr[i] * (0.85 + 0.35 * sin(t * PI)) * (1.0 - smoothstep(0.75, 1.0, t))
				c = col_arr[i]
				c.a = clampf(1.0 - smoothstep(0.55, 1.0, t), 0.0, 1.0)
			elif inst_mode == MM_MODE_FLUTTER_SNOW:
				# Fluttering drifting snowflakes / dark ash flecks / pearlescent silk filaments
				var ang_fl: float = orbit_a_arr[i] + orbit_w_arr[i] * dt
				orbit_a_arr[i] = ang_fl
				var drift_r: float = orbit_r_arr[i] * dt * 2.2
				pos += Vector3(cos(ang_fl) * drift_r, vel.y * dt + sin(ang_fl * 1.5) * 0.14 * dt, sin(ang_fl) * drift_r)
				pos_arr[i] = pos
				s_now = scale_arr[i] * (0.75 + 0.35 * sin(t * PI)) * (1.0 - smoothstep(0.76, 1.0, t))
				c = col_arr[i].lerp(end_col_arr[i], smoothstep(0.35, 1.0, t))
				c.a = clampf((1.0 - smoothstep(0.65, 1.0, t)) * col_arr[i].a, 0.0, 1.0)
			elif inst_mode == MM_MODE_ACID_FIZZ:
				# Rising popping toxic acid bubbles / venom droplets
				var ang_ac: float = orbit_a_arr[i] + orbit_w_arr[i] * dt * 1.3
				orbit_a_arr[i] = ang_ac
				var jiggle: float = orbit_r_arr[i] * dt * 1.2
				pos += Vector3(cos(ang_ac) * jiggle, vel.y * dt * (1.0 - t * 0.35), sin(ang_ac) * jiggle)
				pos_arr[i] = pos
				var pop_scale: float = (0.65 + 0.85 * sin(clampf(t, 0.0, 0.92) * PI)) * (1.0 - smoothstep(0.84, 1.0, t))
				s_now = scale_arr[i] * pop_scale
				c = col_arr[i].lerp(end_col_arr[i], smoothstep(0.25, 0.95, t))
				c.a = clampf((1.0 - smoothstep(0.75, 1.0, t)) * col_arr[i].a, 0.0, 1.0)
			elif inst_mode == MM_MODE_ORBIT_HALO:
				# Orbiting golden stun stars / muted arcane silence ring around actor anchor
				var ang_oh: float = orbit_a_arr[i] + orbit_w_arr[i] * dt
				orbit_a_arr[i] = ang_oh
				var rad_oh: float = maxf(0.18, orbit_r_arr[i])
				var anc_oh: Vector3 = anchor_arr[i]
				pos = Vector3(anc_oh.x + cos(ang_oh) * rad_oh, anc_oh.y + sin(ang_oh * 2.0) * 0.04 + vel.y * next_age, anc_oh.z + sin(ang_oh) * rad_oh)
				pos_arr[i] = pos
				s_now = scale_arr[i] * (0.85 + 0.25 * sin(t * PI)) * (1.0 - smoothstep(0.78, 1.0, t))
				c = col_arr[i].lerp(end_col_arr[i], smoothstep(0.55, 1.0, t))
				c.a = clampf((1.0 - smoothstep(0.72, 1.0, t)) * col_arr[i].a, 0.0, 1.0)
			elif inst_mode == MM_MODE_SINKING_MIST:
				# Sinking cool condensation frost mist around chilled drinks/ice in warm air
				var ang_sm: float = orbit_a_arr[i] + orbit_w_arr[i] * dt
				orbit_a_arr[i] = ang_sm
				vel.y += grav_arr[i] * dt
				pos += Vector3(vel.x * dt + cos(ang_sm) * 0.14 * dt, vel.y * dt, vel.z * dt + sin(ang_sm) * 0.14 * dt)
				pos_arr[i] = pos
				vel_arr[i] = vel
				s_now = scale_arr[i] * (0.78 + t * 0.95) * (1.0 - smoothstep(0.72, 1.0, t))
				c = col_arr[i].lerp(end_col_arr[i], smoothstep(0.28, 0.95, t))
				c.a = clampf((1.0 - smoothstep(0.58, 1.0, t)) * col_arr[i].a, 0.0, 1.0)
			else:
				vel.y += grav_arr[i] * dt
				pos += vel * dt
				var fy: float = floor_arr[i]
				if pos.y < fy:
					pos.y = fy
					vel.y = absf(vel.y) * 0.42
					vel.x *= 0.72
					vel.z *= 0.72
				pos_arr[i] = pos
				vel_arr[i] = vel
				c.a = clampf(1.0 - t * t, 0.0, 1.0)

			var b: Basis = Basis.IDENTITY
			if is_spark and vel.length_squared() > 0.04:
				var stretch: float = clampf(1.0 + vel.length() * 0.28, 1.0, 4.2)
				b = _basis_looking_along(vel.normalized()).scaled_local(Vector3(s_now * 0.55, s_now * 0.55, s_now * stretch))
			else:
				var r: Vector3 = rot_arr[i] + ang_arr[i] * dt
				rot_arr[i] = r
				b = Basis.from_euler(r).scaled_local(Vector3(s_now, s_now, s_now))

			mm.set_instance_transform(i, Transform3D(b, pos))
			mm.set_instance_color(i, c)

		mm.visible_instance_count = max_active_idx + 1 if max_active_idx >= 0 else 0
		mmi.visible = bank_live > 0
		bank["alive"] = alive_arr
		bank["pos"] = pos_arr
		bank["vel"] = vel_arr
		bank["rot"] = rot_arr
		bank["age"] = age_arr
		bank["orbit_angle"] = orbit_a_arr
		_mm_banks[bi] = bank
		total_live += bank_live

	_active_shard_count = total_live


func _step_flash_lights(dt: float) -> void:
	var live: int = 0
	for i: int in range(_flash_lights.size()):
		var fl: Dictionary = _flash_lights[i]
		if not bool(fl["active"]):
			continue
		var elapsed: float = float(fl["elapsed"]) + dt
		var dur: float = maxf(float(fl["duration"]), 0.01)
		var light: OmniLight3D = fl["node"] as OmniLight3D
		if light == null or not is_instance_valid(light) or elapsed >= dur:
			fl["active"] = false
			if light != null and is_instance_valid(light):
				light.visible = false
				light.light_energy = 0.0
			_flash_lights[i] = fl
			continue
		var rem: float = clampf(1.0 - elapsed / dur, 0.0, 1.0)
		var flick_hz: float = float(fl.get("flicker_hz", 0.0))
		var flick_mult: float = 1.0
		if flick_hz > 0.0:
			flick_mult = 0.68 + 0.32 * absf(sin(elapsed * flick_hz * TAU))
		light.light_energy = float(fl["peak_energy"]) * rem * rem * flick_mult
		fl["elapsed"] = elapsed
		_flash_lights[i] = fl
		live += 1
	_active_light_count = live


func _step_choreography_queue(dt: float) -> void:
	var live: int = 0
	for i: int in range(_choreo_queue.size()):
		var item: Dictionary = _choreo_queue[i]
		if not bool(item["active"]):
			continue
		var rem: float = float(item["delay_s"]) - dt
		item["delay_s"] = rem
		if rem > 0.0:
			_choreo_queue[i] = item
			live += 1
			continue
		item["active"] = false
		_choreo_queue[i] = item

		var stage_num: int = int(item["stage"])
		var school: String = str(item["school"])
		var actor_kind: String = str(item["actor_kind"])
		var pos: Vector3 = item["pos"] as Vector3
		var tgt: Vector3 = item["target"] as Vector3
		var fwd: Vector3 = item["forward"] as Vector3
		var rad: float = float(item["radius"])
		var sc: float = float(item["scale"])
		var travel_s: float = float(item["travel_s"])
		var stage_tier: int = int(item.get("vfx_tier", 2))
		var meta: Dictionary = {
			"element": school,
			"vfx_tier": stage_tier,
			"radius": rad,
			"scale": sc,
		}
		if stage_num == 2 and actor_kind in ["spell_orb", "spell_orb_faceted", "spell_beam", "spell_lightning_chain", "venom_spit", "spider_silk_shot"]:
			meta["target_pos"] = tgt
			if travel_s > 0.01 and actor_kind in ["spell_orb", "spell_orb_faceted", "venom_spit"]:
				meta["travel_speed"] = maxf(pos.distance_to(tgt) / travel_s, 6.0)
		_spawn_single_actor(actor_kind, pos, fwd, meta)
	_active_choreo_count = live


func _step_hit_flashes(dt: float) -> void:
	var live: int = 0
	for i: int in range(_hit_flash_slots.size()):
		var hs: Dictionary = _hit_flash_slots[i]
		if not bool(hs["active"]):
			continue
		var elapsed: float = float(hs["elapsed"]) + dt
		var dur: float = maxf(float(hs["duration"]), 0.01)
		var tgt: Variant = hs["target"]
		if tgt == null or not is_instance_valid(tgt) or elapsed >= dur:
			_restore_hit_flash_slot(hs)
			_hit_flash_slots[i] = hs
			continue
		var rem: float = clampf(1.0 - elapsed / dur, 0.0, 1.0)
		var meshes: Array = hs["meshes"] as Array
		for m_val: Variant in meshes:
			if m_val is MeshInstance3D and is_instance_valid(m_val):
				(m_val as MeshInstance3D).set_instance_shader_parameter("u_flash_amount", rem)
		var t_node: Node3D = tgt as Node3D
		var orig_sc: Vector3 = hs["orig_scale"] as Vector3
		var squash: float = sin(rem * PI) * 0.10
		t_node.scale = Vector3(orig_sc.x * (1.0 + squash), orig_sc.y * (1.0 - squash * 0.8), orig_sc.z * (1.0 + squash))
		hs["elapsed"] = elapsed
		_hit_flash_slots[i] = hs
		live += 1
	_active_flash_count = live


func _restore_hit_flash_slot(hs: Dictionary) -> void:
	var meshes: Array = hs.get("meshes", []) as Array
	var orig_overlays: Array = hs.get("orig_overlays", []) as Array
	for j: int in range(meshes.size()):
		var mv: Variant = meshes[j]
		if mv is MeshInstance3D and is_instance_valid(mv):
			var mi: MeshInstance3D = mv as MeshInstance3D
			mi.set_instance_shader_parameter("u_flash_amount", 0.0)
			mi.material_overlay = (orig_overlays[j] as Material) if (j < orig_overlays.size()) else null
	var tgt: Variant = hs.get("target", null)
	if tgt is Node3D and is_instance_valid(tgt):
		(tgt as Node3D).scale = hs.get("orig_scale", Vector3.ONE) as Vector3
	meshes.clear()
	orig_overlays.clear()
	hs["active"] = false
	hs["target"] = null


# ==============================================================================
# Pool Allocation
# ==============================================================================

func _ensure_shaders_loaded() -> void:
	if _shader_slash == null and ResourceLoader.exists(SLASH_SHADER_PATH):
		_shader_slash = load(SLASH_SHADER_PATH) as Shader
	if _shader_beam_bolt == null and ResourceLoader.exists(BEAM_BOLT_SHADER_PATH):
		_shader_beam_bolt = load(BEAM_BOLT_SHADER_PATH) as Shader
	if _shader_volume_cel == null and ResourceLoader.exists(VOLUME_CEL_SHADER_PATH):
		_shader_volume_cel = load(VOLUME_CEL_SHADER_PATH) as Shader
	if _shader_sigil == null and ResourceLoader.exists(SIGIL_SHADER_PATH):
		_shader_sigil = load(SIGIL_SHADER_PATH) as Shader
	if _shader_hit_flash == null and ResourceLoader.exists(HIT_FLASH_SHADER_PATH):
		_shader_hit_flash = load(HIT_FLASH_SHADER_PATH) as Shader
	if _shader_legacy == null and ResourceLoader.exists(COMBAT_VFX_SHADER_PATH):
		_shader_legacy = load(COMBAT_VFX_SHADER_PATH) as Shader
	if _hit_flash_material == null and _shader_hit_flash != null:
		_hit_flash_material = ShaderMaterial.new()
		_hit_flash_material.shader = _shader_hit_flash


func _make_empty_shader_mat() -> ShaderMaterial:
	var smat := ShaderMaterial.new()
	if _shader_legacy != null:
		smat.shader = _shader_legacy
	return smat


func _allocate_slot_pool(cap: int) -> void:
	_slots.clear()
	for i: int in range(cap):
		var mi := MeshInstance3D.new()
		mi.name = "CombatVfxActor_%d" % i
		mi.visible = false
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		var mat := _make_empty_shader_mat()
		mi.material_override = mat
		add_child(mi)

		var mc := MeshInstance3D.new()
		mc.name = "CombatVfxCore_%d" % i
		mc.visible = false
		mc.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		var mat_c := _make_empty_shader_mat()
		mc.material_override = mat_c
		add_child(mc)

		var ms := MeshInstance3D.new()
		ms.name = "CombatVfxSub_%d" % i
		ms.visible = false
		ms.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		var mat_s := _make_empty_shader_mat()
		ms.material_override = mat_s
		add_child(ms)

		var ms2 := MeshInstance3D.new()
		ms2.name = "CombatVfxSub2_%d" % i
		ms2.visible = false
		ms2.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		var mat_s2 := _make_empty_shader_mat()
		ms2.material_override = mat_s2
		add_child(ms2)

		_slots.append({
			"slot_id": i + 1,
			"node": mi,
			"material": mat,
			"node_core": mc,
			"material_core": mat_c,
			"node_sub": ms,
			"material_sub": mat_s,
			"node_sub2": ms2,
			"material_sub2": mat_s2,
			"active": false,
			"actor_kind": "",
			"spawn_seq": 0,
			"elapsed": 0.0,
			"local_time": 0.0,
			"duration": 0.30,
			"start_pos": Vector3.ZERO,
			"end_pos": Vector3.ZERO,
			"moves_pos": false,
			"base_basis": Basis.IDENTITY,
			"scale_from": Vector3.ONE,
			"scale_to": Vector3.ONE,
			"sweep_rad": 0.0,
			"spin_rps": 0.0,
			"has_core": false,
			"core_offset": Vector3.ZERO,
			"core_scale_from": Vector3.ONE,
			"core_scale_to": Vector3.ONE,
			"core_spin_rps": 0.0,
			"has_sub": false,
			"sub_pos": Vector3.ZERO,
			"sub_drift": Vector3.ZERO,
			"sub_basis": Basis.IDENTITY,
			"sub_scale_from": Vector3.ONE,
			"sub_scale_to": Vector3.ONE,
			"sub_spin_rps": 0.0,
			"has_sub2": false,
			"sub2_pos": Vector3.ZERO,
			"sub2_drift": Vector3.ZERO,
			"sub2_basis": Basis.IDENTITY,
			"sub2_scale_from": Vector3.ONE,
			"sub2_scale_to": Vector3.ONE,
			"sub2_spin_rps": 0.0,
		})


func _allocate_multimesh_banks() -> void:
	_mm_banks.clear()
	var bank_defs: Array = [
		["chamfered_debris", _build_chamfered_debris_mesh()],
		["faceted_shard", _build_cross_crystal_mesh(0.14)],
		["diamond_spark", _build_diamond_spark_mesh()],
		["voxel_smoke_mote", _build_voxel_smoke_mote_mesh()],
		["micro_flek", _build_micro_flek_mesh()],
	]
	var hidden_xf := Transform3D(Basis.from_scale(Vector3.ZERO), Vector3(0.0, -9999.0, 0.0))
	for bd: Array in bank_defs:
		var bname: String = str(bd[0])
		var bmesh: ArrayMesh = bd[1] as ArrayMesh
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.use_colors = true
		mm.mesh = bmesh
		mm.instance_count = MULTIMESH_BANK_CAPACITY
		mm.visible_instance_count = 0
		for j: int in range(MULTIMESH_BANK_CAPACITY):
			mm.set_instance_transform(j, hidden_xf)
			mm.set_instance_color(j, Color.WHITE)

		var mat := StandardMaterial3D.new()
		mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		mat.vertex_color_use_as_albedo = true
		mat.cull_mode = BaseMaterial3D.CULL_DISABLED

		var mmi := MultiMeshInstance3D.new()
		mmi.name = "CombatVfxMultiMesh_%s" % bname
		mmi.multimesh = mm
		mmi.material_override = mat
		mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		mmi.visible = false
		mmi.extra_cull_margin = 32.0
		add_child(mmi)

		var alive := PackedByteArray()
		alive.resize(MULTIMESH_BANK_CAPACITY)
		var mode_a := PackedByteArray()
		mode_a.resize(MULTIMESH_BANK_CAPACITY)
		var pos := PackedVector3Array()
		pos.resize(MULTIMESH_BANK_CAPACITY)
		var vel := PackedVector3Array()
		vel.resize(MULTIMESH_BANK_CAPACITY)
		var rot := PackedVector3Array()
		rot.resize(MULTIMESH_BANK_CAPACITY)
		var ang_vel := PackedVector3Array()
		ang_vel.resize(MULTIMESH_BANK_CAPACITY)
		var anchor := PackedVector3Array()
		anchor.resize(MULTIMESH_BANK_CAPACITY)
		var age := PackedFloat32Array()
		age.resize(MULTIMESH_BANK_CAPACITY)
		var life := PackedFloat32Array()
		life.resize(MULTIMESH_BANK_CAPACITY)
		var scale_a := PackedFloat32Array()
		scale_a.resize(MULTIMESH_BANK_CAPACITY)
		var grav := PackedFloat32Array()
		grav.resize(MULTIMESH_BANK_CAPACITY)
		var fy := PackedFloat32Array()
		fy.resize(MULTIMESH_BANK_CAPACITY)
		var orbit_r := PackedFloat32Array()
		orbit_r.resize(MULTIMESH_BANK_CAPACITY)
		var orbit_a := PackedFloat32Array()
		orbit_a.resize(MULTIMESH_BANK_CAPACITY)
		var orbit_w := PackedFloat32Array()
		orbit_w.resize(MULTIMESH_BANK_CAPACITY)
		var col := PackedColorArray()
		col.resize(MULTIMESH_BANK_CAPACITY)
		var end_col := PackedColorArray()
		end_col.resize(MULTIMESH_BANK_CAPACITY)

		_mm_banks.append({
			"name": bname,
			"node": mmi,
			"multimesh": mm,
			"mesh": bmesh,
			"material": mat,
			"cursor": 0,
			"alive": alive,
			"mode": mode_a,
			"pos": pos,
			"vel": vel,
			"rot": rot,
			"ang_vel": ang_vel,
			"anchor": anchor,
			"age": age,
			"life": life,
			"scale": scale_a,
			"gravity": grav,
			"floor_y": fy,
			"orbit_radius": orbit_r,
			"orbit_angle": orbit_a,
			"orbit_speed": orbit_w,
			"color": col,
			"end_color": end_col,
		})


func _allocate_flash_lights() -> void:
	_flash_lights.clear()
	for i: int in range(FLASH_LIGHT_CAPACITY):
		var light := OmniLight3D.new()
		light.name = "CombatVfxFlashLight_%d" % i
		light.shadow_enabled = false
		light.omni_attenuation = 2.0
		light.light_energy = 0.0
		light.omni_range = 6.0
		light.visible = false
		add_child(light)
		_flash_lights.append({
			"node": light,
			"active": false,
			"elapsed": 0.0,
			"duration": 0.16,
			"peak_energy": 0.0,
			"flicker_hz": 0.0,
		})


func _allocate_hit_flash_slots() -> void:
	_hit_flash_slots.clear()
	for _i: int in range(HIT_FLASH_SLOT_CAPACITY):
		_hit_flash_slots.append({
			"active": false,
			"target": null,
			"meshes": [],
			"orig_overlays": [],
			"orig_scale": Vector3.ONE,
			"elapsed": 0.0,
			"duration": 0.09,
			"color": Color.WHITE,
		})


func _allocate_choreography_queue() -> void:
	_choreo_queue.clear()
	for _i: int in range(CHOREOGRAPHY_QUEUE_CAPACITY):
		_choreo_queue.append({
			"active": false,
			"choreo_id": 0,
			"stage": 0,
			"school": "",
			"actor_kind": "",
			"vfx_tier": 2,
			"pos": Vector3.ZERO,
			"target": Vector3.ZERO,
			"forward": Vector3.FORWARD,
			"radius": 1.0,
			"scale": 1.0,
			"delay_s": 0.0,
			"travel_s": 0.0,
		})
	_active_choreo_count = 0


func _enqueue_choreo_stage(
	choreo_id: int,
	stage: int,
	school: String,
	actor_kind: String,
	pos: Vector3,
	target: Vector3,
	forward: Vector3,
	radius: float,
	scale_mult: float,
	delay_s: float,
	travel_s: float,
	vfx_tier: int = 2
) -> bool:
	var chosen: int = -1
	var min_delay: float = 1e9
	for i: int in range(_choreo_queue.size()):
		var item: Dictionary = _choreo_queue[i]
		if not bool(item["active"]):
			chosen = i
			break
		var d: float = float(item["delay_s"])
		if d < min_delay:
			min_delay = d
			chosen = i
	if chosen < 0:
		return false
	var slot: Dictionary = _choreo_queue[chosen]
	var was_active: bool = bool(slot["active"])
	slot["active"] = true
	slot["choreo_id"] = choreo_id
	slot["stage"] = stage
	slot["school"] = school
	slot["actor_kind"] = actor_kind
	slot["vfx_tier"] = clampi(vfx_tier, 1, 3)
	slot["pos"] = pos
	slot["target"] = target
	slot["forward"] = forward
	slot["radius"] = radius
	slot["scale"] = scale_mult
	slot["delay_s"] = maxf(0.001, delay_s)
	slot["travel_s"] = travel_s
	_choreo_queue[chosen] = slot
	if not was_active:
		_active_choreo_count += 1
	return true


func _acquire_slot_index() -> int:
	for i: int in range(_slots.size()):
		if not bool(_slots[i]["active"]):
			return i
	var oldest_idx: int = 0
	var oldest_seq: int = 1 << 30
	for i: int in range(_slots.size()):
		var seq: int = int(_slots[i]["spawn_seq"])
		if seq < oldest_seq:
			oldest_seq = seq
			oldest_idx = i
	return oldest_idx


# ==============================================================================
# Actor Spawn & 9-School Stylized Staging
# ==============================================================================

static func _sigil_kind_for_school(norm_school: String) -> int:
	match norm_school:
		"arcane":
			return 0
		"holy":
			return 1
		"barrier", "parry":
			return 2
		"frost":
			return 3
		"earth":
			return 4
		"fire":
			return 5
		"shadow":
			return 6
		"lightning":
			return 7
		"water":
			return 8
		"nature", "heal":
			return 9
		"silk":
			return 10
		"venom", "poison":
			return 11
		_:
			return 0


func _configure_slash_mat(
	smat: ShaderMaterial,
	pass_mode: int,
	use_mesh_verts: int,
	wake: Color,
	body: Color,
	edge: Color,
	energy: float,
	arc_rad: float,
	r_in: float,
	r_out: float,
	helix: float,
	crown: float,
	scroll: float,
	ink_color: Color = Color(0.05, 0.06, 0.12, 1.0),
	slash_style: int = 0,
	spark_density: float = 0.72,
	vfx_tier: int = 2
) -> void:
	smat.shader = _shader_slash if _shader_slash != null else _shader_legacy
	smat.set_shader_parameter("u_pass_mode", pass_mode)
	smat.set_shader_parameter("u_use_mesh_verts", use_mesh_verts)
	smat.set_shader_parameter("u_vfx_tier", clampi(vfx_tier, 1, 3))
	smat.set_shader_parameter("u_local_time", 0.0)
	smat.set_shader_parameter("u_progress", 0.0)
	smat.set_shader_parameter("u_fade_alpha", 1.0)
	smat.set_shader_parameter("u_wake_color", wake)
	smat.set_shader_parameter("u_body_color", body)
	smat.set_shader_parameter("u_edge_color", edge)
	smat.set_shader_parameter("u_ink_color", ink_color)
	smat.set_shader_parameter("u_slash_style", slash_style)
	smat.set_shader_parameter("u_spark_density", spark_density)
	smat.set_shader_parameter("u_emission_energy", energy)
	smat.set_shader_parameter("u_arc_span", arc_rad)
	smat.set_shader_parameter("u_inner_radius", r_in)
	smat.set_shader_parameter("u_outer_radius", r_out)
	smat.set_shader_parameter("u_helix_rise", helix)
	smat.set_shader_parameter("u_blade_crown", crown)
	smat.set_shader_parameter("u_scroll_speed", scroll)


func _configure_beam_mat(
	smat: ShaderMaterial,
	pass_mode: int,
	variant: int,
	wake: Color,
	body: Color,
	core: Color,
	energy: float,
	scroll: float,
	noise_sc: float = 10.0,
	branch_intensity: float = 0.0,
	helix_twist: float = 0.0,
	vfx_tier: int = 2
) -> void:
	smat.shader = _shader_beam_bolt if _shader_beam_bolt != null else _shader_legacy
	smat.set_shader_parameter("u_pass_mode", pass_mode)
	smat.set_shader_parameter("u_style_variant", variant)
	smat.set_shader_parameter("u_vfx_tier", clampi(vfx_tier, 1, 3))
	smat.set_shader_parameter("u_local_time", 0.0)
	smat.set_shader_parameter("u_progress", 0.0)
	smat.set_shader_parameter("u_fade_alpha", 1.0)
	smat.set_shader_parameter("u_wake_color", wake)
	smat.set_shader_parameter("u_body_color", body)
	smat.set_shader_parameter("u_core_color", core)
	smat.set_shader_parameter("u_emission_energy", energy)
	smat.set_shader_parameter("u_scroll_speed", scroll)
	smat.set_shader_parameter("u_noise_scale", noise_sc)
	smat.set_shader_parameter("u_branch_intensity", branch_intensity)
	smat.set_shader_parameter("u_helix_twist", helix_twist)


func _configure_volume_mat(
	smat: ShaderMaterial,
	vol_kind: int,
	shadow_c: Color,
	mid_c: Color,
	rim_c: Color,
	energy: float,
	scroll: float = 3.8,
	noise_sc: float = 5.5,
	internal_glow_color: Color = Color(0.0, 0.0, 0.0, 0.0),
	internal_glow_strength: float = 0.0,
	hex_scale: float = 6.0
) -> void:
	smat.shader = _shader_volume_cel if _shader_volume_cel != null else _shader_legacy
	smat.set_shader_parameter("u_volume_kind", vol_kind)
	smat.set_shader_parameter("u_local_time", 0.0)
	smat.set_shader_parameter("u_progress", 0.0)
	smat.set_shader_parameter("u_fade_alpha", 1.0)
	smat.set_shader_parameter("u_shadow_color", shadow_c)
	smat.set_shader_parameter("u_mid_color", mid_c)
	smat.set_shader_parameter("u_rim_color", rim_c)
	smat.set_shader_parameter("u_emission_energy", energy)
	smat.set_shader_parameter("u_scroll_speed", scroll)
	smat.set_shader_parameter("u_noise_scale", noise_sc)
	smat.set_shader_parameter("u_internal_glow_color", internal_glow_color)
	smat.set_shader_parameter("u_internal_glow_strength", internal_glow_strength)
	smat.set_shader_parameter("u_hex_scale", hex_scale)


func _configure_sigil_mat(
	smat: ShaderMaterial,
	pass_mode: int,
	sigil_kind: int,
	wake: Color,
	core: Color,
	energy: float,
	spin: float = 2.0,
	accent_color: Color = Color(1.0, 0.92, 0.65, 1.0),
	tier_index: float = 0.0,
	ring_density: float = 1.0,
	vfx_tier: int = 2
) -> void:
	smat.shader = _shader_sigil if _shader_sigil != null else _shader_legacy
	smat.set_shader_parameter("u_pass_mode", pass_mode)
	smat.set_shader_parameter("u_sigil_kind", sigil_kind)
	smat.set_shader_parameter("u_vfx_tier", clampi(vfx_tier, 1, 3))
	smat.set_shader_parameter("u_local_time", 0.0)
	smat.set_shader_parameter("u_progress", 0.0)
	smat.set_shader_parameter("u_fade_alpha", 1.0)
	smat.set_shader_parameter("u_wake_color", wake)
	smat.set_shader_parameter("u_core_color", core)
	smat.set_shader_parameter("u_accent_color", accent_color)
	smat.set_shader_parameter("u_tier_index", tier_index)
	smat.set_shader_parameter("u_ring_density", ring_density)
	smat.set_shader_parameter("u_emission_energy", energy)
	smat.set_shader_parameter("u_spin_speed", spin)


func _spawn_single_actor(kind: String, world_pos: Vector3, forward: Vector3, style_meta: Dictionary) -> Dictionary:
	var idx: int = _acquire_slot_index()
	var slot: Dictionary = _slots[idx]
	var was_active: bool = bool(slot["active"])
	var mi: MeshInstance3D = slot["node"] as MeshInstance3D
	var mc: MeshInstance3D = slot["node_core"] as MeshInstance3D
	var ms: MeshInstance3D = slot["node_sub"] as MeshInstance3D
	var ms2: MeshInstance3D = slot["node_sub2"] as MeshInstance3D
	if mi == null or not is_instance_valid(mi):
		return {"ok": false, "reason": "invalid_actor_node", "actor_kind": kind}

	var safe_pos: Vector3 = world_pos if world_pos.is_finite() else Vector3.ZERO
	var safe_fwd: Vector3 = forward if (forward.is_finite() and forward.length_squared() > 1e-6) else Vector3(0.0, 0.0, -1.0)
	var has_target: bool = style_meta.has("target_pos") and (style_meta["target_pos"] is Vector3) and (style_meta["target_pos"] as Vector3).is_finite()
	var target_pos: Vector3 = (style_meta["target_pos"] as Vector3) if has_target else safe_pos
	var target_delta: Vector3 = target_pos - safe_pos
	safe_fwd = target_delta.normalized() if (has_target and target_delta.length_squared() > 1e-5) else safe_fwd.normalized()

	var default_school: String = "parry" if kind == "parry_dome" else (
		"barrier" if kind == "spell_barrier" else (
			"heal" if kind == "spell_heal_mandala" else (
				"venom" if kind in ["venom_sting", "venom_spit", "poison_cloud"] else (
					"silk" if kind in ["spider_silk_shot", "web_snare"] else (
						"martial" if kind in ["slash_arc", "heavy_cleave", "overhead_slam", "thrust_lance", "dual_flurry_x", "shield_bash", "bow_trail", "bolt_streak", "hitspark_star"] else "arcane"
					)
				)
			)
		)
	)
	var school_token: String = str(style_meta.get("element", style_meta.get("school", default_school)))
	var palette: Dictionary = resolve_school_palette(school_token)
	var norm_school: String = str(SCHOOL_ALIASES.get(school_token.strip_edges().to_lower(), default_school))
	var vfx_tier: int = resolve_vfx_tier(style_meta, 2)
	var impact_material: String = str(style_meta.get("impact_material", style_meta.get("weapon_material", "steel"))).strip_edges().to_lower()
	var is_martial_kind: bool = kind in ["slash_arc", "heavy_cleave", "overhead_slam", "thrust_lance", "dual_flurry_x", "bow_trail", "bolt_streak", "hitspark_star", "shield_bash", "parry_dome"]

	var shadow_col: Color = palette["shadow"] as Color
	var outer_col: Color = style_meta.get("outer_color", palette["outer"]) as Color
	var core_col: Color = style_meta.get("core_color", palette["core"]) as Color
	var accent_col: Color = style_meta.get("accent_color", palette.get("accent", core_col)) as Color
	var emission_energy: float = float(style_meta.get("emission_energy", palette["emission"]))
	var tier_scale_mult: float = 1.22 if vfx_tier == 3 else (0.78 if (vfx_tier == 1 and not is_martial_kind) else 1.0)
	if vfx_tier == 1 and is_martial_kind:
		# Tier 1 grounded everyday steel swing: restrained translucent silver-grey wind streak, no neon glow
		if not style_meta.has("outer_color"):
			outer_col = Color(0.76, 0.80, 0.86, 0.34)
		if not style_meta.has("core_color"):
			core_col = Color(0.92, 0.95, 0.98, 0.55)
		shadow_col = Color(0.32, 0.36, 0.42, 0.24)
		emission_energy = minf(emission_energy, 0.82)
	elif vfx_tier == 1:
		emission_energy = minf(emission_energy * 0.58, 2.2)
	elif vfx_tier == 3:
		emission_energy *= 1.25

	var scale_mult: float = clampf(float(style_meta.get("scale", 1.0)) * tier_scale_mult, 0.15, 8.0)
	var radius: float = maxf(0.15, float(style_meta.get("radius", 1.0))) * scale_mult
	var combo_step: int = int(style_meta.get("combo_step", 1))
	var roll_deg: float = float(style_meta.get("roll_deg", 0.0))
	var pitch_deg: float = float(style_meta.get("pitch_deg", 0.0))
	var yaw_offset_deg: float = float(style_meta.get("yaw_offset_deg", 0.0))
	var scroll_speed: float = float(palette.get("scroll", 5.0))

	var smat: ShaderMaterial = slot["material"] as ShaderMaterial
	var smat_c: ShaderMaterial = slot["material_core"] as ShaderMaterial
	var smat_s: ShaderMaterial = slot["material_sub"] as ShaderMaterial
	var smat_s2: ShaderMaterial = slot["material_sub2"] as ShaderMaterial

	var mesh_key: String = kind
	var duration: float = 0.28
	var scale_from := Vector3(radius, radius, radius)
	var scale_to := Vector3(radius, radius, radius)
	var sweep_rad: float = 0.0
	var spin_rps: float = 0.0
	var moves_pos: bool = false
	var start_pos: Vector3 = safe_pos
	var end_pos: Vector3 = safe_pos

	var has_core: bool = false
	var core_offset := Vector3.ZERO
	var core_scale_from := Vector3.ONE
	var core_scale_to := Vector3.ONE
	var core_spin_rps: float = 0.0
	var has_sub: bool = false
	var sub_pos: Vector3 = safe_pos
	var sub_drift := Vector3.ZERO
	var sub_basis: Basis = Basis.IDENTITY
	var sub_scale_from := Vector3.ONE
	var sub_scale_to := Vector3.ONE
	var sub_spin_rps: float = 0.0
	var has_sub2: bool = false
	var sub2_pos: Vector3 = safe_pos
	var sub2_drift := Vector3.ZERO
	var sub2_basis: Basis = Basis.IDENTITY
	var sub2_scale_from := Vector3.ONE
	var sub2_scale_to := Vector3.ONE
	var sub2_spin_rps: float = 0.0

	var base_basis: Basis = Basis.IDENTITY
	if kind in ["spell_sigil", "spell_pillar", "spell_zone", "spell_nova", "spell_barrier", "spell_aftermath", "spell_heal_mandala", "poison_cloud", "web_snare"]:
		var flat_fwd := Vector3(safe_fwd.x, 0.0, safe_fwd.z)
		if flat_fwd.length_squared() > 1e-6:
			base_basis = _basis_looking_along(flat_fwd.normalized())
	else:
		base_basis = _basis_looking_along(safe_fwd)

	if absf(yaw_offset_deg) > 1e-4:
		base_basis = base_basis * Basis(Vector3.UP, deg_to_rad(yaw_offset_deg))
	if absf(pitch_deg) > 1e-4:
		base_basis = base_basis * Basis(Vector3.RIGHT, deg_to_rad(pitch_deg))
	if absf(roll_deg) > 1e-4:
		base_basis = base_basis * Basis(Vector3.FORWARD, deg_to_rad(roll_deg))

	var emit_flash_light: bool = false
	var flash_energy: float = 3.2
	var flash_radius: float = 5.8
	var flash_pos: Vector3 = safe_pos
	var flash_flicker_hz: float = 0.0
	var school_sigil_kind: int = _sigil_kind_for_school(norm_school)
	var ink_col: Color = Color(0.05, 0.06, 0.12, 1.0)

	match kind:
		"slash_arc":
			duration = 0.20 if vfx_tier == 1 else 0.25
			var c_scale: float = 1.24 if combo_step == 3 else (1.06 if combo_step == 2 else 1.0)
			if not style_meta.has("roll_deg"):
				roll_deg = -16.0 if combo_step == 1 else (20.0 if combo_step == 2 else 0.0)
				base_basis = _basis_looking_along(safe_fwd) * Basis(Vector3.FORWARD, deg_to_rad(roll_deg))
			var arc_rad: float = deg_to_rad(float(style_meta.get("arc_deg", 142.0)))
			mesh_key = "slash_unit_strip"
			_configure_slash_mat(smat, 0, 0, shadow_col, outer_col, core_col, emission_energy, arc_rad, 0.48 * c_scale, 1.28 * c_scale, -0.18 if combo_step != 2 else 0.18, 0.06, scroll_speed, ink_col, 0, 0.35 if vfx_tier == 1 else 0.78, vfx_tier)
			scale_from = Vector3(radius, radius, radius)
			scale_to = Vector3(radius * 1.06, radius, radius * 1.06)
			if vfx_tier >= 2:
				_configure_slash_mat(smat_c, 1, 0, shadow_col, outer_col, core_col, emission_energy * 1.45, arc_rad, 0.48 * c_scale, 1.28 * c_scale, -0.18 if combo_step != 2 else 0.18, 0.06, scroll_speed, ink_col, 0, 0.78, vfx_tier)
				mc.mesh = _mesh_templates["slash_unit_strip"] as ArrayMesh
				has_core = true
				core_scale_from = scale_from
				core_scale_to = scale_to
				spawn_elemental_particle_swarm(norm_school, safe_pos + safe_fwd * 0.9, 14 if vfx_tier == 2 else 22, vfx_tier, safe_fwd)
			else:
				spawn_elemental_particle_swarm("martial", safe_pos + safe_fwd * 0.9, 8, 1, safe_fwd)

		"heavy_cleave":
			duration = 0.28 if vfx_tier == 1 else 0.34
			if vfx_tier >= 2 and not style_meta.has("outer_color") and norm_school == "martial":
				outer_col = Color(0.98, 0.56, 0.12, 0.96)
			var molten_ink := Color(0.10, 0.03, 0.02, 1.0)
			var arc_h: float = deg_to_rad(float(style_meta.get("arc_deg", 160.0)))
			mesh_key = "slash_unit_strip"
			_configure_slash_mat(smat, 0, 0, shadow_col, outer_col, core_col, emission_energy * (1.0 if vfx_tier == 1 else 1.18), arc_h, 0.44, 1.58, -0.22, 0.08, scroll_speed * 1.1, molten_ink, 1, 0.42 if vfx_tier == 1 else 1.15, vfx_tier)
			scale_from = Vector3(radius, radius, radius)
			scale_to = Vector3(radius * 1.14, radius * 1.06, radius * 1.14)
			var dust_origin: Vector3 = safe_pos + safe_fwd * (0.95 * radius)
			if vfx_tier >= 2:
				_configure_slash_mat(smat_c, 1, 0, shadow_col, outer_col, core_col, emission_energy * 1.6, arc_h, 0.44, 1.58, -0.22, 0.08, scroll_speed * 1.1, molten_ink, 1, 1.15, vfx_tier)
				mc.mesh = _mesh_templates["slash_unit_strip"] as ArrayMesh
				has_core = true
				core_scale_from = scale_from
				core_scale_to = scale_to
				spawn_smoke_plume(dust_origin, 6 if vfx_tier == 2 else 10, 0.48 * radius, Color(0.46, 0.38, 0.28, 0.78), outer_col, 1.6, Vector2(0.35, 0.72), 0.20 * scale_mult)
				spawn_shards("chamfered_debris", dust_origin, 5, safe_fwd + Vector3.UP * 0.5, Color(0.48, 0.40, 0.30, 1.0), Vector2(2.4, 5.4), Vector2(0.28, 0.54), 0.12, -13.5)
				spawn_elemental_particle_swarm(norm_school, safe_pos + safe_fwd * 1.1, 16 if vfx_tier == 2 else 24, vfx_tier, safe_fwd)
				emit_flash_light = true
				flash_energy = 3.8 if vfx_tier == 2 else 4.8
			else:
				spawn_elemental_particle_swarm("martial", dust_origin, 9, 1, safe_fwd)

		"overhead_slam":
			duration = 0.34 if vfx_tier == 1 else 0.44
			if vfx_tier >= 2 and not style_meta.has("outer_color") and norm_school == "martial":
				outer_col = Color(1.0, 0.54, 0.12, 0.96)
			var crush_ink := Color(0.09, 0.04, 0.02, 1.0)
			mesh_key = "overhead_slam_arc"
			_configure_slash_mat(smat, 0, 1, shadow_col, outer_col, core_col, emission_energy * (1.0 if vfx_tier == 1 else 1.12), 2.4, 0.45, 1.55, 0.0, 0.0, scroll_speed, crush_ink, 2, 0.45 if vfx_tier == 1 else 1.25, vfx_tier)
			scale_from = Vector3(radius * 0.90, radius * 0.95, radius * 0.90)
			scale_to = Vector3(radius * 1.18, radius * 1.08, radius * 1.18)
			var flat_slam: Vector3 = Vector3(safe_fwd.x, 0.0, safe_fwd.z)
			var slam_dir: Vector3 = flat_slam.normalized() if flat_slam.length_squared() > 1e-6 else Vector3.FORWARD
			sub_pos = safe_pos + slam_dir * (0.95 * radius)
			if vfx_tier >= 2:
				_configure_slash_mat(smat_c, 1, 1, shadow_col, outer_col, core_col, emission_energy * 1.55, 2.4, 0.45, 1.55, 0.0, 0.0, scroll_speed, crush_ink, 2, 1.25, vfx_tier)
				mc.mesh = _mesh_templates["overhead_slam_arc"] as ArrayMesh
				has_core = true
				core_scale_from = scale_from
				core_scale_to = scale_to
				# Separate properly UV'd polygonal ground crack ring sub-slot
				ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_s, 0, 4, shadow_col, core_col, emission_energy * 0.98, 0.6, accent_col, 0.0, 1.2, vfx_tier)
				has_sub = true
				sub_basis = Basis.IDENTITY
				sub_scale_from = Vector3(radius * 0.55, 1.0, radius * 0.55)
				sub_scale_to = Vector3(radius * 1.85, 1.0, radius * 1.85)
				# Billowing ground dust cluster dome
				ms2.mesh = _mesh_templates["billow_smoke_cluster"] as ArrayMesh
				_configure_volume_mat(smat_s2, 3, Color(0.28, 0.22, 0.16, 0.88), Color(0.54, 0.44, 0.32, 0.84), Color(0.84, 0.74, 0.58, 0.90), 0.35, 2.8, 5.0, outer_col, 0.45)
				has_sub2 = true
				sub2_pos = sub_pos + Vector3(0.0, 0.18, 0.0)
				sub2_drift = Vector3(0.0, 0.85, 0.0)
				sub2_scale_from = Vector3(radius * 0.42, radius * 0.28, radius * 0.42)
				sub2_scale_to = Vector3(radius * 1.35, radius * 0.72, radius * 1.35)
				spawn_smoke_plume(sub_pos + Vector3(0.0, 0.12, 0.0), 8 if vfx_tier == 2 else 12, 0.65 * radius, Color(0.42, 0.34, 0.24, 0.84), outer_col, 2.0, Vector2(0.45, 0.88), 0.24 * scale_mult)
				spawn_shards("chamfered_debris", sub_pos + Vector3(0.0, 0.15, 0.0), 10, Vector3.UP, Color(0.54, 0.45, 0.34, 1.0), Vector2(2.8, 6.4), Vector2(0.35, 0.72), 0.16, -14.5)
				spawn_elemental_particle_swarm(norm_school, sub_pos + Vector3(0.0, 0.25, 0.0), 16 if vfx_tier == 2 else 24, vfx_tier, Vector3.UP)
				emit_flash_light = true
				flash_pos = sub_pos + Vector3(0.0, 0.35, 0.0)
				flash_energy = 4.4 if vfx_tier == 2 else 5.4
			else:
				spawn_shards("chamfered_debris", sub_pos + Vector3(0.0, 0.10, 0.0), 4, Vector3.UP, Color(0.54, 0.45, 0.34, 1.0), Vector2(1.8, 4.2), Vector2(0.24, 0.48), 0.10, -13.5)
				spawn_elemental_particle_swarm("martial", sub_pos + Vector3(0.0, 0.15, 0.0), 8, 1, Vector3.UP)

		"thrust_lance":
			duration = 0.20 if vfx_tier == 1 else 0.26
			var lance_len: float = maxf(1.0, float(style_meta.get("length", 2.9))) * scale_mult
			mesh_key = "thrust_lance_body"
			_configure_beam_mat(smat, 0, 2, shadow_col, outer_col, core_col, emission_energy * (1.0 if vfx_tier == 1 else 1.12), 10.5, 10.0, 0.0, 4.2, vfx_tier)
			scale_from = Vector3(radius * 0.72, radius * 0.72, lance_len * 0.65)
			scale_to = Vector3(radius * 1.02, radius * 1.02, lance_len * 1.12)
			if vfx_tier >= 2:
				_configure_beam_mat(smat_c, 1, 2, shadow_col, outer_col, core_col, emission_energy * 1.55, 10.5, 10.0, 0.0, 4.2, vfx_tier)
				mc.mesh = _mesh_templates["thrust_lance_body"] as ArrayMesh
				has_core = true
				core_scale_from = scale_from * Vector3(0.65, 0.65, 1.02)
				core_scale_to = scale_to * Vector3(0.55, 0.55, 1.06)
				# Separate properly UV'd sonic shock-collar ring
				ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_s, 0, 4, shadow_col, core_col, emission_energy * 1.05, 0.0, accent_col, 0.0, 1.15, vfx_tier)
				has_sub = true
				sub_pos = safe_pos + safe_fwd * (lance_len * 0.30)
				sub_drift = safe_fwd * (lance_len * 0.42)
				sub_basis = base_basis * Basis(Vector3.RIGHT, PI * 0.5)
				sub_scale_from = Vector3(radius * 0.28, 1.0, radius * 0.28)
				sub_scale_to = Vector3(radius * 0.98, 1.0, radius * 0.98)
				# Swirling helical thrust collar sheath
				ms2.mesh = _mesh_templates["helical_beam_sheath"] as ArrayMesh
				_configure_beam_mat(smat_s2, 0, 2, shadow_col, outer_col, core_col, emission_energy * 1.15, 12.0, 9.0, 0.0, 5.5, vfx_tier)
				has_sub2 = true
				sub2_pos = safe_pos
				sub2_basis = base_basis
				sub2_scale_from = Vector3(radius * 0.52, radius * 0.52, lance_len * 0.55)
				sub2_scale_to = Vector3(radius * 0.85, radius * 0.85, lance_len * 1.05)
				spawn_elemental_particle_swarm(norm_school, safe_pos + safe_fwd * lance_len * 0.7, 14 if vfx_tier == 2 else 20, vfx_tier, safe_fwd)
			else:
				spawn_elemental_particle_swarm("martial", safe_pos + safe_fwd * lance_len * 0.65, 7, 1, safe_fwd)

		"dual_flurry_x":
			duration = 0.18 if vfx_tier == 1 else 0.22
			if vfx_tier >= 2 and not style_meta.has("outer_color") and norm_school == "martial":
				outer_col = Color(0.50, 0.88, 1.0, 0.96)
			var dual_ink := Color(0.04, 0.08, 0.14, 1.0)
			mesh_key = "dual_flurry_x"
			_configure_slash_mat(smat, 0, 1, shadow_col, outer_col, core_col, emission_energy * (1.0 if vfx_tier == 1 else 1.15), 1.9, 0.48, 1.24, 0.0, 0.0, scroll_speed * 1.2, dual_ink, 3, 0.45 if vfx_tier == 1 else 1.1, vfx_tier)
			scale_from = Vector3(radius * 0.82, radius * 0.82, radius * 0.82)
			scale_to = Vector3(radius * 1.18, radius * 1.18, radius * 1.18)
			if vfx_tier >= 2:
				_configure_slash_mat(smat_c, 1, 1, shadow_col, outer_col, core_col, emission_energy * 1.65, 1.9, 0.48, 1.24, 0.0, 0.0, scroll_speed * 1.2, dual_ink, 3, 1.1, vfx_tier)
				mc.mesh = _mesh_templates["dual_flurry_x"] as ArrayMesh
				has_core = true
				core_scale_from = scale_from
				core_scale_to = scale_to
				spawn_elemental_particle_swarm(norm_school, safe_pos + safe_fwd * 0.8, 14 if vfx_tier == 2 else 22, vfx_tier, safe_fwd)
			else:
				spawn_elemental_particle_swarm("martial", safe_pos + safe_fwd * 0.8, 8, 1, safe_fwd)

		"parry_dome":
			# Curved directional faceted hex barrier buckler + cross-star flash + expanding shock ring
			if vfx_tier == 1:
				duration = 0.24
				mesh_key = "parry_buckler"
				var steel_rim := Color(0.88, 0.90, 0.94, 0.42)
				_configure_sigil_mat(smat, 0, 2, Color(0.42, 0.46, 0.52, 0.28), steel_rim, 0.85, 1.1, Color(0.95, 0.92, 0.80, 0.45), 0.0, 0.85, 1)
				scale_from = Vector3(radius * 0.55, radius * 0.55, radius * 0.55)
				scale_to = Vector3(radius * 0.92, radius * 0.92, radius * 0.82)
				spawn_shards("diamond_spark", safe_pos, 8, safe_fwd, Color(0.96, 0.93, 0.82, 0.95), Vector2(3.8, 8.2), Vector2(0.12, 0.24), 0.068, -9.5)
				emit_flash_light = false
			else:
				duration = 0.38
				mesh_key = "parry_buckler"
				_configure_sigil_mat(smat, 0, 2, shadow_col, core_col, emission_energy * 1.15, 1.8, Color(1.0, 0.90, 0.40, 1.0), 0.0, 1.35, vfx_tier)
				scale_from = Vector3(radius * 0.72, radius * 0.72, radius * 0.72)
				scale_to = Vector3(radius * 1.18, radius * 1.18, radius * 0.98)
				# Golden 4-point cross-star flash
				mc.mesh = _mesh_templates["hitspark_star"] as ArrayMesh
				_configure_beam_mat(smat_c, 1, 2, outer_col, outer_col, Color(1.0, 0.99, 0.82, 1.0), 6.2, 6.0, 10.0, 0.0, 0.0, vfx_tier)
				has_core = true
				core_offset = safe_fwd * 0.14
				core_scale_from = Vector3(radius * 1.18, radius * 1.18, radius * 0.4)
				core_scale_to = Vector3(radius * 0.22, radius * 0.22, radius * 0.2)
				# Expanding shock ring around parry point
				ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_s, 0, 4, outer_col, core_col, 4.8, 0.0, accent_col, 0.0, 1.2, vfx_tier)
				has_sub = true
				sub_pos = safe_pos
				sub_basis = base_basis * Basis(Vector3.RIGHT, PI * 0.5)
				sub_scale_from = Vector3(radius * 0.35, 1.0, radius * 0.35)
				sub_scale_to = Vector3(radius * 1.88, 1.0, radius * 1.88)
				spawn_shards("diamond_spark", safe_pos, 14, safe_fwd, Color(1.0, 0.90, 0.38, 1.0), Vector2(4.2, 9.6), Vector2(0.18, 0.36), 0.14, -7.0)
				emit_flash_light = true
				flash_energy = 5.2
				flash_radius = 7.2

		"hitspark_star":
			if vfx_tier == 1:
				duration = 0.09
				mesh_key = "hitspark_star"
				var m_core := Color(0.88, 0.90, 0.94, 0.44) if impact_material != "flesh" else Color(0.82, 0.24, 0.24, 0.40)
				_configure_beam_mat(smat, 0, 2, Color(0.52, 0.56, 0.62, 0.28), m_core, m_core, 0.72, 6.0, 8.0, 0.0, 0.0, 1)
				scale_from = Vector3(radius * 0.75, radius * 0.24, radius * 0.24)
				scale_to = Vector3(radius * 1.18, radius * 0.09, radius * 0.09)
				if impact_material in ["wood", "club", "shield"]:
					spawn_shards("chamfered_debris", safe_pos, 5, safe_fwd, Color(0.56, 0.42, 0.26, 0.92), Vector2(1.8, 4.4), Vector2(0.20, 0.44), 0.064, -12.5)
				elif impact_material in ["flesh", "leather"]:
					_spawn_flek_batch(safe_pos, 4, MM_MODE_BALLISTIC, Color(0.74, 0.12, 0.15, 0.82), Color(0.40, 0.04, 0.06, 0.0), 0.16, Vector2(0.18, 0.40), 0.048, 2.2, -10.0, safe_fwd)
				else:
					spawn_shards("diamond_spark", safe_pos, 5, safe_fwd, Color(0.95, 0.93, 0.84, 0.92), Vector2(3.2, 6.8), Vector2(0.09, 0.18), 0.058, -9.5)
				emit_flash_light = false
			else:
				duration = 0.11
				mesh_key = "hitspark_star"
				_configure_beam_mat(smat, 1, 2, outer_col, outer_col, core_col, 6.4, 8.0, 10.0, 0.0, 0.0, vfx_tier)
				scale_from = Vector3(radius * 1.35, radius * 0.42, radius * 0.42)
				scale_to = Vector3(radius * 2.15, radius * 0.14, radius * 0.14)
				spawn_shards("diamond_spark", safe_pos, 8, safe_fwd, core_col, Vector2(3.6, 8.4), Vector2(0.10, 0.22), 0.11, -8.0)
				emit_flash_light = true
				flash_energy = 3.2
				flash_radius = 4.2

		"shield_bash":
			if vfx_tier == 1:
				duration = 0.22
				mesh_key = "parry_buckler"
				var dust_col := Color(0.68, 0.62, 0.52, 0.34)
				_configure_sigil_mat(smat, 0, 2, Color(0.42, 0.38, 0.32, 0.26), dust_col, 0.65, 0.8, dust_col, 0.0, 0.75, 1)
				scale_from = Vector3(radius * 0.68, radius * 0.68, radius * 0.68)
				scale_to = Vector3(radius * 1.05, radius * 0.95, radius * 0.98)
				moves_pos = true
				end_pos = safe_pos + safe_fwd * (0.72 * scale_mult)
				spawn_shards("chamfered_debris", safe_pos + safe_fwd * 0.35, 5, safe_fwd + Vector3.UP * 0.3, Color(0.56, 0.43, 0.28, 0.92), Vector2(1.8, 4.2), Vector2(0.22, 0.46), 0.068, -12.5)
				_spawn_flek_batch(safe_pos + safe_fwd * 0.35, 5, MM_MODE_SMOKE_PLUME, Color(0.66, 0.58, 0.48, 0.55), Color(0.50, 0.44, 0.36, 0.0), 0.28, Vector2(0.24, 0.52), 0.09, 0.85, 0.15, safe_fwd)
				emit_flash_light = false
			else:
				duration = 0.28
				if not style_meta.has("outer_color") and norm_school == "martial":
					outer_col = Color(0.96, 0.78, 0.28, 0.96)
				mesh_key = "parry_buckler"
				_configure_sigil_mat(smat, 0, 2, shadow_col, outer_col.lerp(core_col, 0.6), emission_energy, 1.4, accent_col, 0.0, 1.2, vfx_tier)
				scale_from = Vector3(radius * 0.85, radius * 0.85, radius * 0.85)
				scale_to = Vector3(radius * 1.35, radius * 1.18, radius * 1.25)
				moves_pos = true
				end_pos = safe_pos + safe_fwd * (0.95 * scale_mult)
				ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_s, 0, 4, shadow_col, core_col, emission_energy, 0.0, accent_col, 0.0, 1.1, vfx_tier)
				has_sub = true
				sub_pos = safe_pos + safe_fwd * 0.4
				sub_drift = safe_fwd * 0.9
				sub_basis = base_basis * Basis(Vector3.RIGHT, PI * 0.5)
				sub_scale_from = Vector3(radius * 0.45, 1.0, radius * 0.45)
				sub_scale_to = Vector3(radius * 1.48, 1.0, radius * 1.48)

		"bow_trail":
			duration = 0.20 if vfx_tier == 1 else 0.24
			var trail_len: float = clampf(target_delta.length() if has_target else float(style_meta.get("length", 6.5)), 1.2, 26.0)
			mesh_key = "streak_fins"
			_configure_beam_mat(smat, 0, 3, shadow_col, outer_col, core_col, emission_energy, 12.5, 10.0, 0.0, 1.8, vfx_tier)
			scale_from = Vector3(0.24 * scale_mult if vfx_tier == 1 else 0.32 * scale_mult, 0.24 * scale_mult if vfx_tier == 1 else 0.32 * scale_mult, trail_len)
			scale_to = Vector3(0.10 * scale_mult if vfx_tier == 1 else 0.14 * scale_mult, 0.10 * scale_mult if vfx_tier == 1 else 0.14 * scale_mult, trail_len)
			var arrow_tip: Vector3 = target_pos if has_target else (safe_pos + safe_fwd * trail_len)
			if vfx_tier >= 2:
				ms.mesh = _mesh_templates["helical_beam_sheath"] as ArrayMesh
				_configure_beam_mat(smat_s, 0, 3, shadow_col, outer_col, core_col, emission_energy * 0.85, 13.0, 8.0, 0.0, 2.2, vfx_tier)
				has_sub = true
				sub_pos = safe_pos
				sub_basis = base_basis
				sub_scale_from = Vector3(0.24 * scale_mult, 0.24 * scale_mult, trail_len * 0.85)
				sub_scale_to = Vector3(0.10 * scale_mult, 0.10 * scale_mult, trail_len * 0.95)
				spawn_shards("faceted_shard", arrow_tip, 5, -safe_fwd + Vector3.UP * 0.35, Color(0.86, 0.78, 0.62, 0.95), Vector2(2.2, 5.2), Vector2(0.16, 0.34), 0.08, -11.0)
				spawn_elemental_particle_swarm(norm_school, arrow_tip, 12, vfx_tier, -safe_fwd)
			else:
				spawn_elemental_particle_swarm("martial", arrow_tip, 6, 1, -safe_fwd)

		"bolt_streak":
			duration = 0.18 if vfx_tier == 1 else 0.22
			var bolt_len: float = clampf(target_delta.length() if has_target else float(style_meta.get("length", 8.0)), 1.2, 32.0)
			if vfx_tier >= 2 and not style_meta.has("outer_color") and norm_school == "martial":
				outer_col = Color(1.0, 0.80, 0.30, 0.96)
			mesh_key = "streak_fins"
			_configure_beam_mat(smat, 0, 3, shadow_col, outer_col, core_col, emission_energy * (1.0 if vfx_tier == 1 else 1.22), 14.0, 10.0, 0.0, 2.6, vfx_tier)
			scale_from = Vector3(0.26 * scale_mult if vfx_tier == 1 else 0.36 * scale_mult, 0.26 * scale_mult if vfx_tier == 1 else 0.36 * scale_mult, bolt_len)
			scale_to = Vector3(0.12 * scale_mult if vfx_tier == 1 else 0.15 * scale_mult, 0.12 * scale_mult if vfx_tier == 1 else 0.15 * scale_mult, bolt_len)
			var bolt_tip: Vector3 = target_pos if has_target else (safe_pos + safe_fwd * bolt_len)
			if vfx_tier >= 2:
				ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_s, 0, 4, shadow_col, core_col, emission_energy, 0.0, accent_col, 0.0, 1.15, vfx_tier)
				has_sub = true
				sub_pos = safe_pos + safe_fwd * 0.45
				sub_basis = base_basis * Basis(Vector3.RIGHT, PI * 0.5)
				sub_scale_from = Vector3(0.24 * scale_mult, 1.0, 0.24 * scale_mult)
				sub_scale_to = Vector3(0.76 * scale_mult, 1.0, 0.76 * scale_mult)
				spawn_shards("faceted_shard", bolt_tip, 6, -safe_fwd + Vector3.UP * 0.4, outer_col.lerp(core_col, 0.5), Vector2(2.8, 6.4), Vector2(0.16, 0.34), 0.09, -11.5)
				spawn_elemental_particle_swarm(norm_school, bolt_tip, 14, vfx_tier, -safe_fwd)
			else:
				spawn_elemental_particle_swarm("martial", bolt_tip, 7, 1, -safe_fwd)

		"spell_sigil":
			# 3-Tier Magic Circle Ladder:
			# - Tier 1 (grounded_basic cantrip): compact single floor ring / palm glint (has_core/sub/sub2 = false, 0.58x radius, light <= 1.3)
			# - Tier 2 (adventurer_skill): crisp dual-tier counter-rotating magic circle + mana spiral
			# - Tier 3 (epic_super_tier): full Overlord / BG3 4-layer stack + rising rune-light cylinder + elevated crown
			duration = 0.38 if vfx_tier == 1 else (0.68 if vfx_tier == 2 else 0.88)
			mesh_key = "sigil_disc"
			var base_spin: float = 0.48 if norm_school in ["arcane", "lightning", "fire"] else 0.34
			_configure_sigil_mat(smat, 0, school_sigil_kind, shadow_col, core_col, emission_energy * (0.72 if vfx_tier == 1 else 1.05), base_spin * 3.8, accent_col, 0.0, 0.85 if vfx_tier == 1 else 1.25, vfx_tier)
			var sigil_r_mult: float = 0.58 if vfx_tier == 1 else (1.0 if vfx_tier == 2 else 1.18)
			scale_from = Vector3(radius * 0.56 * sigil_r_mult, 1.0, radius * 0.56 * sigil_r_mult)
			scale_to = Vector3(radius * 1.22 * sigil_r_mult, 1.0, radius * 1.22 * sigil_r_mult)
			spin_rps = base_spin

			if vfx_tier >= 2:
				# Counter-rotating raised mid-tier sigil ring (u_tier_index = 1.0, +0.28m)
				mc.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_c, 0, school_sigil_kind, outer_col, core_col, emission_energy * 1.15, -base_spin * 5.2, accent_col, 1.0, 1.35, vfx_tier)
				has_core = true
				core_offset = Vector3(0.0, 0.28 * scale_mult, 0.0)
				core_scale_from = Vector3(radius * 0.42 * sigil_r_mult, 1.0, radius * 0.42 * sigil_r_mult)
				core_scale_to = Vector3(radius * 0.96 * sigil_r_mult, 1.0, radius * 0.96 * sigil_r_mult)
				core_spin_rps = -base_spin * 1.65

			if vfx_tier >= 3:
				# Epic Tier 3 ONLY: Vertical rising rune-light cylinder wall (u_tier_index = 3.0) + upper elevated seal crown (+0.72m)
				ms.mesh = _mesh_templates["rune_cylinder_wall"] as ArrayMesh
				_configure_sigil_mat(smat_s, 0, school_sigil_kind, outer_col, core_col, emission_energy * 0.95, base_spin * 2.2, accent_col, 3.0, 1.25, vfx_tier)
				has_sub = true
				sub_pos = safe_pos + Vector3(0.0, 0.04, 0.0)
				sub_drift = Vector3(0.0, 0.18 * scale_mult, 0.0)
				sub_basis = base_basis
				sub_scale_from = Vector3(radius * 0.62 * sigil_r_mult, radius * 0.45, radius * 0.62 * sigil_r_mult)
				sub_scale_to = Vector3(radius * 1.14 * sigil_r_mult, radius * 1.38, radius * 1.14 * sigil_r_mult)
				sub_spin_rps = base_spin * 0.72

				has_sub2 = true
				sub2_pos = safe_pos + Vector3(0.0, 0.72 * scale_mult, 0.0)
				sub2_drift = Vector3(0.0, 0.24 * scale_mult, 0.0)
				sub2_basis = base_basis
				sub2_spin_rps = -base_spin * 1.15
				if norm_school == "arcane":
					ms2.mesh = _mesh_templates["arcane_astrolabe_ring"] as ArrayMesh
					_configure_volume_mat(smat_s2, 5, shadow_col, outer_col, core_col, emission_energy * 0.95)
					sub2_scale_from = Vector3(radius * 0.36, radius * 0.36, radius * 0.36)
					sub2_scale_to = Vector3(radius * 0.86, radius * 0.86, radius * 0.86)
				elif norm_school == "holy":
					ms2.mesh = _mesh_templates["holy_cross_seal"] as ArrayMesh
					_configure_volume_mat(smat_s2, 5, shadow_col, outer_col, core_col, emission_energy * 1.05)
					sub2_scale_from = Vector3(radius * 0.42, 1.0, radius * 0.42)
					sub2_scale_to = Vector3(radius * 0.88, 1.0, radius * 0.88)
				elif norm_school == "frost":
					ms2.mesh = _mesh_templates["frost_snowflake"] as ArrayMesh
					_configure_volume_mat(smat_s2, 5, shadow_col, outer_col, core_col, emission_energy * 0.92)
					sub2_scale_from = Vector3(radius * 0.38, 1.0, radius * 0.38)
					sub2_scale_to = Vector3(radius * 0.88, 1.0, radius * 0.88)
				elif norm_school == "fire":
					ms2.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
					_configure_sigil_mat(smat_s2, 0, 5, shadow_col, core_col, emission_energy * 1.1, base_spin * 4.5, accent_col, 2.0, 1.3, vfx_tier)
					sub2_scale_from = Vector3(radius * 0.32, 1.0, radius * 0.32)
					sub2_scale_to = Vector3(radius * 0.78, 1.0, radius * 0.78)
				elif norm_school == "shadow":
					ms2.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
					_configure_sigil_mat(smat_s2, 0, 6, Color(0.043, 0.012, 0.078, 0.98), core_col, emission_energy, -base_spin * 3.8, accent_col, 2.0, 1.3, vfx_tier)
					sub2_scale_from = Vector3(radius * 0.34, 1.0, radius * 0.34)
					sub2_scale_to = Vector3(radius * 0.82, 1.0, radius * 0.82)
				else:
					ms2.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
					_configure_sigil_mat(smat_s2, 0, school_sigil_kind, shadow_col, core_col, emission_energy * 0.98, base_spin * 3.4, accent_col, 2.0, 1.2, vfx_tier)
					sub2_scale_from = Vector3(radius * 0.34, 1.0, radius * 0.34)
					sub2_scale_to = Vector3(radius * 0.82, 1.0, radius * 0.82)

			# Tier-scaled mana spiral + micro-voxel swarm + OmniLight3D pulse
			var spiral_n: int = 5 if vfx_tier == 1 else (12 if vfx_tier == 2 else 18)
			spawn_mana_spiral(safe_pos + Vector3(0.0, 0.08, 0.0), spiral_n, radius * (0.62 if vfx_tier == 1 else 1.15), outer_col, core_col, duration * 0.88, (0.65 if vfx_tier == 1 else 1.35) * scale_mult)
			spawn_elemental_particle_swarm(norm_school, safe_pos + Vector3(0.0, 0.14, 0.0), 10 if vfx_tier == 1 else (16 if vfx_tier == 2 else 24), vfx_tier, Vector3.UP)
			emit_flash_light = true
			if vfx_tier == 1:
				flash_energy = 1.15
				flash_radius = clampf(radius * 2.4, 2.4, 4.2)
			else:
				flash_energy = (2.8 if norm_school in ["water", "earth", "nature"] else 3.6) * (1.25 if vfx_tier == 3 else 1.0)
				flash_radius = clampf(radius * 3.8, 4.0, 10.5)
			if norm_school == "fire":
				flash_flicker_hz = 16.0
			elif norm_school == "lightning":
				flash_flicker_hz = 28.0

		"spell_orb", "spell_orb_faceted":
			var is_frost_spire: bool = (kind == "spell_orb_faceted" or norm_school == "frost")
			var is_water_wave: bool = (norm_school == "water")
			var is_fire_tongue: bool = (norm_school == "fire")
			duration = 0.48
			if is_frost_spire:
				mesh_key = "frost_hex_spire"
				_configure_volume_mat(smat, 5, shadow_col, outer_col, core_col, emission_energy * 1.08)
				scale_from = Vector3(radius * 0.55, radius * 0.65, radius * 0.85)
				scale_to = Vector3(radius * 0.92, radius * 1.25, radius * 1.15)
				mc.mesh = _mesh_templates["cross_crystal"] as ArrayMesh
				_configure_volume_mat(smat_c, 5, outer_col, core_col, Color.WHITE, emission_energy * 1.35)
				has_core = true
				core_scale_from = Vector3(radius * 0.28, radius * 0.28, radius * 0.28)
				core_scale_to = Vector3(radius * 0.48, radius * 0.48, radius * 0.48)
				core_spin_rps = 2.4
				ms.mesh = _mesh_templates["frost_rime_cluster"] as ArrayMesh
				_configure_volume_mat(smat_s, 5, shadow_col, outer_col, core_col, emission_energy * 0.85)
				has_sub = true
				sub_pos = safe_pos
				sub_drift = target_delta * 0.35 if has_target else Vector3.ZERO
				sub_scale_from = Vector3(radius * 0.45, 0.7, radius * 0.45)
				sub_scale_to = Vector3(radius * 1.1, 1.2, radius * 1.1)
				spawn_shards("faceted_shard", safe_pos, 10, safe_fwd, outer_col.lerp(core_col, 0.5), Vector2(3.0, 6.8), Vector2(0.28, 0.58), 0.14, -10.0)
				emit_flash_light = true
				flash_energy = 3.2
			elif is_water_wave:
				# Sculpted swirling hydro wave ribbon + white voxel spray droplets
				mesh_key = "water_crest_wave"
				_configure_volume_mat(smat, 2, shadow_col, outer_col, core_col, emission_energy * 0.82, 4.8)
				scale_from = Vector3(radius * 0.95, radius * 0.85, radius * 0.95)
				scale_to = Vector3(radius * 1.45, radius * 1.18, radius * 1.25)
				mc.mesh = _mesh_templates["water_swirl_ribbon"] as ArrayMesh
				_configure_volume_mat(smat_c, 2, outer_col, accent_col, core_col, emission_energy * 1.05, 6.2)
				has_core = true
				core_scale_from = Vector3(radius * 0.72, radius * 0.72, radius * 0.82)
				core_scale_to = Vector3(radius * 1.18, radius * 1.18, radius * 1.22)
				core_spin_rps = 2.2
				spawn_shards("faceted_shard", safe_pos + Vector3(0.0, 0.3, 0.0), 10, safe_fwd + Vector3.UP * 0.5, Color(0.76, 0.95, 1.0, 0.94), Vector2(2.6, 5.8), Vector2(0.26, 0.50), 0.09, -11.5)
				emit_flash_light = true
				flash_energy = 2.8
			elif is_fire_tongue:
				# White-gold incandescent core + layered voxel flame shell + Teardown billowing charcoal-amber smoke puff
				mesh_key = "flame_tongue"
				_configure_volume_mat(smat, 0, shadow_col, outer_col, core_col, emission_energy * 1.22, 6.6)
				scale_from = Vector3(radius * 0.65, radius * 0.65, radius * 0.95)
				scale_to = Vector3(radius * 1.08, radius * 1.12, radius * 1.25)
				mc.mesh = _mesh_templates["cross_crystal"] as ArrayMesh
				_configure_volume_mat(smat_c, 0, outer_col, core_col, Color(1.0, 0.99, 0.88, 1.0), emission_energy * 1.55, 8.0)
				has_core = true
				core_scale_from = Vector3(radius * 0.34, radius * 0.34, radius * 0.34)
				core_scale_to = Vector3(radius * 0.56, radius * 0.56, radius * 0.56)
				core_spin_rps = 3.2
				ms.mesh = _mesh_templates["billow_smoke_cluster"] as ArrayMesh
				_configure_volume_mat(smat_s, 1, Color(0.07, 0.06, 0.07, 0.94), Color(0.18, 0.16, 0.19, 0.90), Color(0.42, 0.36, 0.34, 0.92), 0.55, 3.2, 5.5, Color(1.0, 0.42, 0.08, 1.0), 1.6)
				has_sub = true
				sub_pos = safe_pos - safe_fwd * 0.35
				sub_drift = Vector3(0.0, 0.95, 0.0)
				sub_scale_from = Vector3(radius * 0.48, radius * 0.48, radius * 0.48)
				sub_scale_to = Vector3(radius * 1.22, radius * 1.32, radius * 1.22)
				spawn_smoke_plume(safe_pos - safe_fwd * 0.25, 6, 0.35 * radius, Color(0.12, 0.11, 0.12, 0.88), Color(1.0, 0.48, 0.12, 0.94), 2.1, Vector2(0.45, 0.92), 0.20 * scale_mult)
				spawn_shards("diamond_spark", safe_pos, 10, -safe_fwd + Vector3.UP * 0.3, core_col, Vector2(2.4, 6.2), Vector2(0.24, 0.52), 0.10, -7.5)
				emit_flash_light = true
				flash_energy = 4.2
				flash_flicker_hz = 18.0
			else:
				mesh_key = "arcane_astrolabe_ring" if norm_school == "arcane" else ("shadow_crescent_void" if norm_school == "shadow" else "cross_crystal")
				_configure_volume_mat(smat, 4 if norm_school == "shadow" else 5, shadow_col, outer_col, core_col, emission_energy)
				scale_from = Vector3(radius * 0.52, radius * 0.52, radius * 0.52)
				scale_to = Vector3(radius * 0.95, radius * 0.95, radius * 0.95)
				spin_rps = 1.6
				mc.mesh = _mesh_templates["cross_crystal"] as ArrayMesh
				_configure_volume_mat(smat_c, 4 if norm_school == "shadow" else 5, outer_col, core_col, accent_col, emission_energy * 1.35)
				has_core = true
				core_scale_from = Vector3(radius * 0.28, radius * 0.28, radius * 0.28)
				core_scale_to = Vector3(radius * 0.46, radius * 0.46, radius * 0.46)
				core_spin_rps = -2.6
				spawn_shards("faceted_shard", safe_pos, 8, safe_fwd, outer_col.lerp(core_col, 0.5), Vector2(2.4, 5.6), Vector2(0.24, 0.48), 0.11, -6.0)
				emit_flash_light = true
				flash_energy = 3.2
			if vfx_tier == 1:
				has_core = false
				has_sub = false
				has_sub2 = false
				scale_from *= 0.68
				scale_to *= 0.68
			spawn_elemental_particle_swarm(norm_school, safe_pos, 8 if vfx_tier == 1 else 16, vfx_tier, safe_fwd)
			var speed: float = float(style_meta.get("travel_speed", 16.0))
			if has_target and target_delta.length() > 0.1:
				moves_pos = true
				end_pos = target_pos
				duration = clampf(target_delta.length() / maxf(speed, 4.0), 0.16, 1.4)
			elif speed > 0.01 and bool(style_meta.get("auto_travel", true)):
				moves_pos = true
				var dist: float = float(style_meta.get("length", 9.0))
				end_pos = safe_pos + safe_fwd * dist
				duration = clampf(dist / maxf(speed, 4.0), 0.20, 1.2)

		"spell_beam":
			duration = 0.44
			var beam_len: float = clampf(target_delta.length() if has_target else float(style_meta.get("length", 12.0)), 1.0, 32.0)
			var beam_w: float = float(style_meta.get("width", 0.36)) * scale_mult
			mesh_key = "spell_beam"
			_configure_beam_mat(smat, 0, 0, shadow_col, outer_col, core_col, emission_energy * 1.1, 9.5, 10.0, 0.0, 2.5, vfx_tier)
			_configure_beam_mat(smat_c, 1, 0, shadow_col, outer_col, core_col, emission_energy * 1.55, 9.5, 10.0, 0.0, 2.5, vfx_tier)
			mc.mesh = _mesh_templates["spell_beam"] as ArrayMesh
			has_core = vfx_tier >= 2
			scale_from = Vector3(beam_w * 1.25, beam_w * 1.25, beam_len)
			scale_to = Vector3(beam_w * 0.52, beam_w * 0.52, beam_len)
			core_scale_from = Vector3(beam_w * 0.65, beam_w * 0.65, beam_len)
			core_scale_to = Vector3(beam_w * 0.26, beam_w * 0.26, beam_len)
			# Outer counter-rotating helical ribbon sheath wrapping around beam (u_helix_twist = 5.0)
			ms.mesh = _mesh_templates["water_swirl_ribbon" if norm_school == "water" else "helical_beam_sheath"] as ArrayMesh
			if norm_school == "water":
				_configure_volume_mat(smat_s, 2, shadow_col, outer_col, core_col, emission_energy * 0.95, 6.0)
			else:
				_configure_beam_mat(smat_s, 0, 0, outer_col, accent_col, core_col, emission_energy * 1.2, 11.5, 9.0, 0.0, 5.0, vfx_tier)
			has_sub = vfx_tier >= 2
			sub_pos = safe_pos
			sub_basis = base_basis
			sub_scale_from = Vector3(beam_w * 1.65, beam_w * 1.65, beam_len)
			sub_scale_to = Vector3(beam_w * 0.85, beam_w * 0.85, beam_len)
			# Muzzle targeting sigil (u_sigil_kind per school)
			ms2.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
			_configure_sigil_mat(smat_s2, 0, school_sigil_kind, shadow_col, core_col, emission_energy * 1.15, 3.2, accent_col, 1.0, 1.25, vfx_tier)
			has_sub2 = vfx_tier >= 2
			sub2_pos = safe_pos + safe_fwd * 0.65
			sub2_basis = base_basis * Basis(Vector3.RIGHT, PI * 0.5)
			sub2_scale_from = Vector3(0.55 * scale_mult, 1.0, 0.55 * scale_mult)
			sub2_scale_to = Vector3(1.22 * scale_mult, 1.0, 1.22 * scale_mult)
			sub2_spin_rps = 1.8
			var beam_end: Vector3 = target_pos if has_target else (safe_pos + safe_fwd * beam_len)
			spawn_shards("faceted_shard", beam_end, 10, -safe_fwd + Vector3.UP * 0.4, accent_col.lerp(core_col, 0.5), Vector2(3.2, 7.6), Vector2(0.24, 0.52), 0.12, -7.0)
			spawn_elemental_particle_swarm(norm_school, beam_end, 16, vfx_tier, -safe_fwd)
			emit_flash_light = true
			flash_pos = beam_end
			flash_energy = 4.4

		"spell_lightning_chain":
			duration = 0.30
			var chain_len: float = clampf(target_delta.length() if has_target else float(style_meta.get("length", 10.0)), 0.8, 28.0)
			var chain_w: float = float(style_meta.get("width", 0.52)) * scale_mult
			mesh_key = "lightning_zig_bolt"
			_configure_beam_mat(smat, 0, 1, shadow_col, outer_col, core_col, emission_energy * 1.25, 14.0, 12.0, 1.4, 0.0, vfx_tier)
			_configure_beam_mat(smat_c, 1, 1, shadow_col, outer_col, core_col, emission_energy * 1.7, 14.0, 12.0, 1.6, 0.0, vfx_tier)
			mc.mesh = _mesh_templates["lightning_zig_bolt"] as ArrayMesh
			has_core = vfx_tier >= 2
			scale_from = Vector3(chain_w, chain_w, chain_len)
			scale_to = Vector3(chain_w * 0.68, chain_w * 0.68, chain_len)
			core_scale_from = Vector3(chain_w * 0.55, chain_w * 0.55, chain_len)
			core_scale_to = Vector3(chain_w * 0.32, chain_w * 0.32, chain_len)
			# Secondary crackle halo along bolt
			ms.mesh = _mesh_templates["helical_beam_sheath"] as ArrayMesh
			_configure_beam_mat(smat_s, 0, 1, outer_col, accent_col, core_col, emission_energy * 1.05, 16.0, 11.0, 1.2, 3.6, vfx_tier)
			has_sub = vfx_tier >= 2
			sub_pos = safe_pos
			sub_basis = base_basis
			sub_scale_from = Vector3(chain_w * 0.95, chain_w * 0.95, chain_len)
			sub_scale_to = Vector3(chain_w * 1.35, chain_w * 1.35, chain_len)
			# Vitrified violet-cyan ground corona scar at target endpoint
			ms2.mesh = _mesh_templates["lightning_vitrified_scar"] as ArrayMesh
			_configure_beam_mat(smat_s2, 0, 1, shadow_col, accent_col, core_col, emission_energy * 0.95, 6.0, 10.0, 1.1, 0.0, vfx_tier)
			has_sub2 = vfx_tier >= 2
			var bolt_end: Vector3 = target_pos if has_target else (safe_pos + safe_fwd * chain_len)
			sub2_pos = Vector3(bolt_end.x, (target_pos.y - 0.45) if has_target else (safe_pos.y - 0.85), bolt_end.z)
			sub2_scale_from = Vector3(0.45 * scale_mult, 1.0, 0.45 * scale_mult)
			sub2_scale_to = Vector3(1.35 * scale_mult, 1.0, 1.35 * scale_mult)
			spawn_elemental_particle_swarm("lightning", bolt_end + Vector3(0.0, 0.3, 0.0), 18, vfx_tier, Vector3.UP)
			emit_flash_light = true
			flash_pos = bolt_end
			flash_energy = 5.6
			flash_radius = 8.0
			flash_flicker_hz = 32.0

		"spell_cone":
			duration = 0.48
			var cone_len: float = clampf(float(style_meta.get("length", 6.2)) * scale_mult, 1.5, 18.0)
			var cone_w: float = float(style_meta.get("width", 2.2)) * scale_mult
			if norm_school == "frost":
				mesh_key = "frost_hex_spire"
				_configure_volume_mat(smat, 5, shadow_col, outer_col, core_col, emission_energy)
				scale_from = Vector3(cone_w * 0.42, cone_w * 0.32, cone_len * 0.35)
				scale_to = Vector3(cone_w * 0.78, cone_w * 0.65, cone_len * 0.75)
				spawn_shards("faceted_shard", safe_pos + safe_fwd * 1.4, 14, safe_fwd, outer_col.lerp(core_col, 0.45), Vector2(4.2, 9.0), Vector2(0.28, 0.56), 0.15, -10.5)
			elif norm_school == "water":
				mesh_key = "water_crest_wave"
				_configure_volume_mat(smat, 2, shadow_col, outer_col, core_col, emission_energy * 0.88, 5.2)
				scale_from = Vector3(cone_w * 0.55, cone_w * 0.45, cone_len * 0.40)
				scale_to = Vector3(cone_w * 1.15, cone_w * 0.85, cone_len * 0.90)
				ms.mesh = _mesh_templates["water_swirl_ribbon"] as ArrayMesh
				_configure_volume_mat(smat_s, 2, outer_col, accent_col, core_col, emission_energy, 6.0)
				has_sub = true
				sub_pos = safe_pos
				sub_basis = base_basis
				sub_scale_from = Vector3(cone_w * 0.35, cone_w * 0.35, cone_len * 0.45)
				sub_scale_to = Vector3(cone_w * 0.82, cone_w * 0.68, cone_len * 0.92)
			else:
				mesh_key = "flame_tongue" if norm_school == "fire" else "spell_cone"
				_configure_volume_mat(smat, 0 if norm_school == "fire" else 5, shadow_col, outer_col, core_col, emission_energy, 6.2)
				scale_from = Vector3(cone_w * 0.45, cone_w * 0.45, cone_len * 0.45)
				scale_to = Vector3(cone_w * 1.05, cone_w * 0.92, cone_len * 1.02)

		"spell_nova":
			duration = 0.56
			var nova_r: float = float(style_meta.get("radius", 3.2)) * scale_mult
			if norm_school == "shadow":
				# Obsidian-black void (u_volume_kind = 4, NEVER washed out white) + fractured eclipse sigil + bone spikes
				mesh_key = "shadow_crescent_void"
				_configure_volume_mat(smat, 4, Color(0.043, 0.012, 0.078, 0.98), outer_col, core_col, emission_energy * 1.15, 5.0)
				scale_from = Vector3(nova_r * 0.35, nova_r * 0.52, nova_r * 0.35)
				scale_to = Vector3(nova_r * 1.18, nova_r * 0.92, nova_r * 1.18)
				spin_rps = 1.15
				ms.mesh = _mesh_templates["shadow_bone_spike"] as ArrayMesh
				_configure_volume_mat(smat_s, 4, Color(0.043, 0.012, 0.078, 0.98), Color(0.32, 0.14, 0.46, 0.96), Color(0.86, 0.56, 1.0, 1.0), emission_energy)
				has_sub = true
				sub_pos = safe_pos
				sub_scale_from = Vector3(nova_r * 0.32, 0.08, nova_r * 0.32)
				sub_scale_to = Vector3(nova_r * 0.48, nova_r * 0.72, nova_r * 0.48)
				ms2.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_s2, 0, 6, Color(0.043, 0.012, 0.078, 0.98), core_col, emission_energy * 1.1, -1.6, accent_col, 0.0, 1.3)
				has_sub2 = true
				sub2_pos = safe_pos + Vector3(0.0, 0.06, 0.0)
				sub2_scale_from = Vector3(nova_r * 0.45, 1.0, nova_r * 0.45)
				sub2_scale_to = Vector3(nova_r * 1.28, 1.0, nova_r * 1.28)
				spawn_shards("faceted_shard", safe_pos + Vector3(0.0, 0.4, 0.0), 10, Vector3.UP, Color(0.10, 0.02, 0.18, 0.98), Vector2(2.6, 5.8), Vector2(0.32, 0.65), 0.14, -9.0)
				spawn_shards("diamond_spark", safe_pos + Vector3(0.0, 0.35, 0.0), 10, Vector3.UP, core_col, Vector2(3.0, 7.2), Vector2(0.24, 0.50), 0.11, -5.0)
				emit_flash_light = true
				flash_energy = 3.8
			elif norm_school == "fire":
				# Turbulent voxel flame eruption + Teardown billowing dark charcoal-amber smoke dome + scorched glowing ring + embers
				mesh_key = "flame_tongue"
				_configure_volume_mat(smat, 0, shadow_col, outer_col, core_col, emission_energy * 1.25, 6.8)
				scale_from = Vector3(nova_r * 0.38, nova_r * 0.32, nova_r * 0.38)
				scale_to = Vector3(nova_r * 1.14, nova_r * 1.22, nova_r * 1.14)
				mc.mesh = _mesh_templates["billow_smoke_cluster"] as ArrayMesh
				_configure_volume_mat(smat_c, 1, Color(0.06, 0.05, 0.06, 0.95), Color(0.18, 0.15, 0.17, 0.92), Color(0.48, 0.36, 0.28, 0.92), 0.65, 3.2, 5.5, Color(1.0, 0.42, 0.08, 1.0), 2.2)
				has_core = true
				core_offset = Vector3(0.0, 0.42 * scale_mult, 0.0)
				core_scale_from = Vector3(nova_r * 0.36, nova_r * 0.30, nova_r * 0.36)
				core_scale_to = Vector3(nova_r * 1.05, nova_r * 0.98, nova_r * 1.05)
				core_spin_rps = 0.28
				ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_s, 0, 5, shadow_col, core_col, emission_energy * 1.05, 0.9, accent_col, 0.0, 1.25)
				has_sub = true
				sub_pos = safe_pos + Vector3(0.0, 0.06, 0.0)
				sub_scale_from = Vector3(nova_r * 0.42, 1.0, nova_r * 0.42)
				sub_scale_to = Vector3(nova_r * 1.32, 1.0, nova_r * 1.32)
				ms2.mesh = _mesh_templates["fire_ember_bed"] as ArrayMesh
				_configure_volume_mat(smat_s2, 0, shadow_col, outer_col, core_col, emission_energy * 0.92)
				has_sub2 = true
				sub2_pos = safe_pos + Vector3(0.0, 0.03, 0.0)
				sub2_scale_from = Vector3(nova_r * 0.45, 1.0, nova_r * 0.45)
				sub2_scale_to = Vector3(nova_r * 1.08, 1.0, nova_r * 1.08)
				spawn_smoke_plume(safe_pos + Vector3(0.0, 0.35, 0.0), 12, nova_r * 0.42, Color(0.11, 0.10, 0.11, 0.92), Color(1.0, 0.45, 0.10, 0.96), 2.8, Vector2(0.65, 1.35), 0.28 * scale_mult)
				spawn_shards("chamfered_debris", safe_pos + Vector3(0.0, 0.25, 0.0), 8, Vector3.UP, Color(1.0, 0.46, 0.10, 1.0), Vector2(3.0, 7.2), Vector2(0.35, 0.78), 0.12, -13.0)
				spawn_shards("diamond_spark", safe_pos + Vector3(0.0, 0.3, 0.0), 16, Vector3.UP, core_col, Vector2(3.8, 9.2), Vector2(0.28, 0.62), 0.13, -6.5)
				emit_flash_light = true
				flash_energy = 5.0
				flash_radius = 8.5
				flash_flicker_hz = 20.0
			elif norm_school == "frost":
				mesh_key = "frost_hex_spire"
				_configure_volume_mat(smat, 5, shadow_col, outer_col, core_col, emission_energy * 1.08)
				scale_from = Vector3(nova_r * 0.42, 0.18, nova_r * 0.42)
				scale_to = Vector3(nova_r * 0.72, nova_r * 0.95, nova_r * 0.72)
				ms.mesh = _mesh_templates["frost_rime_cluster"] as ArrayMesh
				_configure_volume_mat(smat_s, 5, shadow_col, outer_col, core_col, emission_energy * 0.85)
				has_sub = true
				sub_pos = safe_pos
				sub_scale_from = Vector3(nova_r * 0.45, 0.5, nova_r * 0.45)
				sub_scale_to = Vector3(nova_r * 1.18, 1.0, nova_r * 1.18)
				ms2.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_s2, 0, 3, shadow_col, core_col, emission_energy * 0.95, 0.8, accent_col, 0.0, 1.25)
				has_sub2 = true
				sub2_pos = safe_pos + Vector3(0.0, 0.05, 0.0)
				sub2_scale_from = Vector3(nova_r * 0.45, 1.0, nova_r * 0.45)
				sub2_scale_to = Vector3(nova_r * 1.26, 1.0, nova_r * 1.26)
				spawn_smoke_plume(safe_pos + Vector3(0.0, 0.25, 0.0), 8, nova_r * 0.45, Color(0.62, 0.86, 0.98, 0.58), core_col, 1.3, Vector2(0.55, 1.05), 0.24 * scale_mult)
				spawn_shards("faceted_shard", safe_pos + Vector3(0.0, 0.4, 0.0), 14, Vector3.UP, core_col, Vector2(3.2, 7.6), Vector2(0.32, 0.62), 0.15, -11.0)
				emit_flash_light = true
				flash_energy = 3.8
			elif norm_school == "arcane":
				mesh_key = "arcane_star_residue"
				_configure_volume_mat(smat, 5, shadow_col, outer_col, core_col, emission_energy)
				scale_from = Vector3(nova_r * 0.35, 1.0, nova_r * 0.35)
				scale_to = Vector3(nova_r * 1.18, 1.0, nova_r * 1.18)
				spin_rps = 0.8
				mc.mesh = _mesh_templates["arcane_astrolabe_ring"] as ArrayMesh
				_configure_volume_mat(smat_c, 5, outer_col, accent_col, core_col, emission_energy * 1.1)
				has_core = true
				core_offset = Vector3(0.0, 0.38 * scale_mult, 0.0)
				core_scale_from = Vector3(nova_r * 0.32, nova_r * 0.32, nova_r * 0.32)
				core_scale_to = Vector3(nova_r * 0.95, nova_r * 0.95, nova_r * 0.95)
				core_spin_rps = -1.4
				ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_s, 0, 0, shadow_col, core_col, emission_energy, 1.8, accent_col, 0.0, 1.3)
				has_sub = true
				sub_pos = safe_pos + Vector3(0.0, 0.1, 0.0)
				sub_scale_from = Vector3(nova_r * 0.42, 1.0, nova_r * 0.42)
				sub_scale_to = Vector3(nova_r * 1.24, 1.0, nova_r * 1.24)
				spawn_shards("faceted_shard", safe_pos + Vector3(0.0, 0.5, 0.0), 12, Vector3.UP, core_col, Vector2(3.4, 7.4), Vector2(0.28, 0.54), 0.12, -5.0)
				emit_flash_light = true
				flash_energy = 4.2
			elif norm_school == "water":
				mesh_key = "water_crest_wave"
				_configure_volume_mat(smat, 2, shadow_col, outer_col, core_col, emission_energy * 0.88, 4.8)
				scale_from = Vector3(nova_r * 0.45, nova_r * 0.35, nova_r * 0.45)
				scale_to = Vector3(nova_r * 1.18, nova_r * 0.78, nova_r * 1.18)
				mc.mesh = _mesh_templates["water_swirl_ribbon"] as ArrayMesh
				_configure_volume_mat(smat_c, 2, outer_col, accent_col, core_col, emission_energy, 5.8)
				has_core = true
				core_scale_from = Vector3(nova_r * 0.40, nova_r * 0.35, nova_r * 0.40)
				core_scale_to = Vector3(nova_r * 1.05, nova_r * 0.68, nova_r * 1.05)
				core_spin_rps = 1.6
				ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_s, 0, 8, shadow_col, core_col, emission_energy * 0.9, 1.2, accent_col, 0.0, 1.15)
				has_sub = true
				sub_pos = safe_pos + Vector3(0.0, 0.05, 0.0)
				sub_scale_from = Vector3(nova_r * 0.45, 1.0, nova_r * 0.45)
				sub_scale_to = Vector3(nova_r * 1.32, 1.0, nova_r * 1.32)
				spawn_shards("faceted_shard", safe_pos + Vector3(0.0, 0.3, 0.0), 14, Vector3.UP, Color(0.68, 0.93, 1.0, 0.94), Vector2(2.8, 6.4), Vector2(0.28, 0.55), 0.09, -12.0)
				emit_flash_light = true
				flash_energy = 3.2
			else:
				mesh_key = "holy_cross_seal" if norm_school == "holy" else "earth_crag_cluster"
				_configure_volume_mat(smat, 5, shadow_col, outer_col, core_col, emission_energy)
				scale_from = Vector3(nova_r * 0.45, nova_r * 0.40, nova_r * 0.45)
				scale_to = Vector3(nova_r * 1.12, nova_r * 0.92, nova_r * 1.12)
				ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_s, 0, school_sigil_kind, shadow_col, core_col, emission_energy, 0.8, accent_col, 0.0, 1.2)
				has_sub = true
				sub_pos = safe_pos + Vector3(0.0, 0.05, 0.0)
				sub_scale_from = Vector3(nova_r * 0.48, 1.0, nova_r * 0.48)
				sub_scale_to = Vector3(nova_r * 1.32, 1.0, nova_r * 1.32)
				if norm_school == "holy":
					spawn_shards("diamond_spark", safe_pos + Vector3(0.0, 0.5, 0.0), 14, Vector3.UP, core_col, Vector2(1.8, 4.2), Vector2(0.45, 0.95), 0.12, 1.4)
					emit_flash_light = true
					flash_energy = 4.8
				else:
					spawn_shards("chamfered_debris", safe_pos + Vector3(0.0, 0.2, 0.0), 10, Vector3.UP, shadow_col.lerp(outer_col, 0.65), Vector2(3.2, 7.2), Vector2(0.35, 0.72), 0.15, -14.0)
					spawn_smoke_plume(safe_pos + Vector3(0.0, 0.2, 0.0), 8, nova_r * 0.42, Color(0.44, 0.36, 0.26, 0.82), outer_col, 1.8, Vector2(0.45, 0.92), 0.24 * scale_mult)
			if vfx_tier == 1:
				has_sub2 = false
				scale_from *= 0.65
				scale_to *= 0.65
			spawn_elemental_particle_swarm(norm_school, safe_pos + Vector3(0.0, 0.28, 0.0), 18, vfx_tier, Vector3.UP)

		"spell_pillar":
			duration = 0.78
			var pil_r: float = float(style_meta.get("radius", 1.35)) * scale_mult
			var pil_h: float = float(style_meta.get("height", 8.0)) * scale_mult
			if norm_school == "earth":
				mesh_key = "earth_crag_cluster"
				_configure_volume_mat(smat, 5, shadow_col, outer_col, core_col, emission_energy * 0.78)
				scale_from = Vector3(pil_r * 0.65, 0.15, pil_r * 0.65)
				scale_to = Vector3(pil_r * 1.25, pil_h * 0.36, pil_r * 1.25)
				ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_s, 0, 4, shadow_col, core_col, emission_energy, 0.0, accent_col, 0.0, 1.25)
				has_sub = true
				sub_pos = safe_pos + Vector3(0.0, 0.06, 0.0)
				sub_scale_from = Vector3(pil_r * 0.75, 1.0, pil_r * 0.75)
				sub_scale_to = Vector3(pil_r * 1.85, 1.0, pil_r * 1.85)
				ms2.mesh = _mesh_templates["billow_smoke_cluster"] as ArrayMesh
				_configure_volume_mat(smat_s2, 3, Color(0.30, 0.24, 0.18, 0.88), Color(0.56, 0.46, 0.34, 0.84), Color(0.84, 0.76, 0.62, 0.90), 0.3, 2.4)
				has_sub2 = true
				sub2_pos = safe_pos + Vector3(0.0, 0.25, 0.0)
				sub2_drift = Vector3(0.0, 1.1, 0.0)
				sub2_scale_from = Vector3(pil_r * 0.55, pil_r * 0.32, pil_r * 0.55)
				sub2_scale_to = Vector3(pil_r * 1.55, pil_r * 0.85, pil_r * 1.55)
				spawn_smoke_plume(safe_pos + Vector3(0.0, 0.18, 0.0), 10, pil_r * 0.65, Color(0.42, 0.35, 0.26, 0.85), outer_col, 2.2, Vector2(0.52, 1.05), 0.26 * scale_mult)
				spawn_shards("chamfered_debris", safe_pos + Vector3(0.0, 0.2, 0.0), 14, Vector3.UP, shadow_col.lerp(outer_col, 0.65), Vector2(3.6, 8.0), Vector2(0.38, 0.82), 0.18, -14.5)
				emit_flash_light = true
				flash_energy = 3.0
			else:
				# Cathedral light shaft (u_volume_kind = 7) + counter-rotating helical ribbons + ground sacred mandala + rising feathers
				mesh_key = "holy_fluted_column"
				_configure_volume_mat(smat, 7, shadow_col, outer_col, core_col, emission_energy * 1.2, -4.8, 5.5, core_col, 1.2)
				scale_from = Vector3(pil_r * 0.42, pil_h * 1.08, pil_r * 0.42)
				scale_to = Vector3(pil_r * 0.92, pil_h * 0.95, pil_r * 0.92)
				spin_rps = 0.65
				mc.mesh = _mesh_templates["helical_beam_sheath"] as ArrayMesh
				_configure_beam_mat(smat_c, 0, 0, outer_col, accent_col, core_col, emission_energy * 1.15, 7.5, 9.0, 0.0, 4.5)
				has_core = true
				core_scale_from = Vector3(pil_r * 0.95, pil_r * 0.95, pil_h * 0.95)
				core_scale_to = Vector3(pil_r * 1.38, pil_r * 1.38, pil_h * 0.92)
				core_spin_rps = -1.1
				ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_s, 0, 1 if norm_school == "holy" else school_sigil_kind, shadow_col, core_col, emission_energy * 1.1, 0.6, accent_col, 0.0, 1.3)
				has_sub = true
				sub_pos = safe_pos + Vector3(0.0, 0.06, 0.0)
				sub_scale_from = Vector3(pil_r * 0.75, 1.0, pil_r * 0.75)
				sub_scale_to = Vector3(pil_r * 1.72, 1.0, pil_r * 1.72)
				ms2.mesh = _mesh_templates["holy_feather_mote"] as ArrayMesh
				_configure_volume_mat(smat_s2, 5, outer_col, core_col, Color.WHITE, emission_energy)
				has_sub2 = true
				sub2_pos = safe_pos + Vector3(0.0, 0.6, 0.0)
				sub2_drift = Vector3(0.0, 3.0, 0.0)
				sub2_scale_from = Vector3(pil_r * 0.75, pil_r * 0.75, pil_r * 0.75)
				sub2_scale_to = Vector3(pil_r * 1.12, pil_r * 1.12, pil_r * 1.12)
				sub2_spin_rps = 1.2
				spawn_shards("diamond_spark", safe_pos + Vector3(0.0, 0.8, 0.0), 14, Vector3.UP, core_col, Vector2(1.4, 3.8), Vector2(0.50, 1.0), 0.12, 1.6)
				emit_flash_light = true
				flash_energy = 4.8
				flash_radius = 8.2

		"spell_barrier":
			# Faceted translucent hexagonal/runic energy dome shield + ground anchor ring + lower rune skirt
			duration = 1.65
			var dom_r: float = float(style_meta.get("radius", 1.85)) * scale_mult
			mesh_key = "hex_barrier_dome"
			_configure_volume_mat(smat, 6, shadow_col, outer_col, core_col, emission_energy * 1.1, 2.8, 6.0, accent_col, 0.9, 8.0)
			scale_from = Vector3(dom_r * 0.65, dom_r * 0.65, dom_r * 0.65)
			scale_to = Vector3(dom_r * 1.06, dom_r * 1.04, dom_r * 1.06)
			spin_rps = 0.18
			ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
			_configure_sigil_mat(smat_s, 0, 2, shadow_col, core_col, emission_energy, 0.6, accent_col, 0.0, 1.35)
			has_sub = true
			sub_pos = safe_pos + Vector3(0.0, 0.04, 0.0)
			sub_scale_from = Vector3(dom_r * 0.85, 1.0, dom_r * 0.85)
			sub_scale_to = Vector3(dom_r * 1.18, 1.0, dom_r * 1.18)
			sub_spin_rps = -0.35
			ms2.mesh = _mesh_templates["rune_cylinder_wall"] as ArrayMesh
			_configure_sigil_mat(smat_s2, 0, 2, outer_col, core_col, emission_energy * 0.85, 1.2, accent_col, 3.0, 1.2)
			has_sub2 = true
			sub2_pos = safe_pos + Vector3(0.0, 0.04, 0.0)
			sub2_scale_from = Vector3(dom_r * 0.96, dom_r * 0.35, dom_r * 0.96)
			sub2_scale_to = Vector3(dom_r * 1.06, dom_r * 0.58, dom_r * 1.06)
			sub2_spin_rps = 0.42
			spawn_rising_motes(safe_pos + Vector3(0.0, 0.12, 0.0), 8, dom_r * 0.85, accent_col, Vector2(0.55, 1.15), 0.08, 0.95)
			emit_flash_light = true
			flash_energy = 2.6
			flash_radius = clampf(dom_r * 3.2, 4.0, 8.5)

		"spell_heal_mandala":
			# Log Horizon / Slime warm golden-emerald ground mandala + counter-rotating upper tier + ascending light cylinder + micro-voxel petals
			duration = 1.45
			var heal_r: float = float(style_meta.get("radius", 2.2)) * scale_mult
			var gold_accent := Color(1.0, 0.92, 0.44, 1.0)
			mesh_key = "sigil_disc"
			_configure_sigil_mat(smat, 0, 9, shadow_col, core_col, emission_energy * 1.05, 1.4, gold_accent, 0.0, 1.35)
			scale_from = Vector3(heal_r * 0.55, 1.0, heal_r * 0.55)
			scale_to = Vector3(heal_r * 1.18, 1.0, heal_r * 1.18)
			spin_rps = 0.28
			mc.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
			_configure_sigil_mat(smat_c, 0, 9, outer_col, gold_accent, emission_energy * 1.1, -2.0, core_col, 1.0, 1.25)
			has_core = true
			core_offset = Vector3(0.0, 0.26 * scale_mult, 0.0)
			core_scale_from = Vector3(heal_r * 0.40, 1.0, heal_r * 0.40)
			core_scale_to = Vector3(heal_r * 0.90, 1.0, heal_r * 0.90)
			core_spin_rps = -0.52
			ms.mesh = _mesh_templates["rune_cylinder_wall"] as ArrayMesh
			_configure_sigil_mat(smat_s, 0, 9, outer_col, gold_accent, emission_energy * 0.92, 1.8, core_col, 3.0, 1.2, vfx_tier)
			has_sub = true
			sub_pos = safe_pos + Vector3(0.0, 0.04, 0.0)
			sub_drift = Vector3(0.0, 0.35 * scale_mult, 0.0)
			sub_scale_from = Vector3(heal_r * 0.65, heal_r * 0.55, heal_r * 0.65)
			sub_scale_to = Vector3(heal_r * 1.08, heal_r * 1.45, heal_r * 1.08)
			sub_spin_rps = 0.45
			if vfx_tier >= 3:
				ms2.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_s2, 0, 9, shadow_col, gold_accent, emission_energy * 1.05, -2.4, core_col, 2.0, 1.3, vfx_tier)
				has_sub2 = true
				sub2_pos = safe_pos + Vector3(0.0, 0.72 * scale_mult, 0.0)
				sub2_drift = Vector3(0.0, 0.24 * scale_mult, 0.0)
				sub2_basis = base_basis
				sub2_scale_from = Vector3(heal_r * 0.36, 1.0, heal_r * 0.36)
				sub2_scale_to = Vector3(heal_r * 0.86, 1.0, heal_r * 0.86)
				sub2_spin_rps = -0.68
			spawn_rising_motes(safe_pos + Vector3(0.0, 0.10, 0.0), 16, heal_r * 0.85, gold_accent.lerp(outer_col, 0.45), Vector2(0.75, 1.45), 0.095, 1.35)
			emit_flash_light = true
			flash_energy = 3.4
			flash_radius = clampf(heal_r * 3.4, 4.5, 9.0)

		"spell_aftermath":
			# Stage 4 lingering ground scorch / frost / rune / crack ring + slowly rising residual embers / smoke / sparkles
			duration = 1.55
			var aft_r: float = float(style_meta.get("radius", 2.0)) * scale_mult
			mesh_key = "sigil_disc"
			_configure_sigil_mat(smat, 0, school_sigil_kind, shadow_col, outer_col.lerp(core_col, 0.45), emission_energy * 0.65, 0.45, accent_col, 0.0, 0.95)
			scale_from = Vector3(aft_r * 0.92, 1.0, aft_r * 0.92)
			scale_to = Vector3(aft_r * 1.08, 1.0, aft_r * 1.08)
			spin_rps = 0.08 if norm_school in ["arcane", "holy", "nature", "heal"] else 0.0

			has_sub = true
			sub_pos = safe_pos + Vector3(0.0, 0.03, 0.0)
			sub_scale_from = Vector3(aft_r * 0.72, 1.0, aft_r * 0.72)
			sub_scale_to = Vector3(aft_r * 0.88, 0.85, aft_r * 0.88)
			if norm_school == "fire":
				ms.mesh = _mesh_templates["fire_ember_bed"] as ArrayMesh
				_configure_volume_mat(smat_s, 0, shadow_col, outer_col, core_col, emission_energy * 0.75)
				spawn_smoke_plume(safe_pos + Vector3(0.0, 0.14, 0.0), 8, aft_r * 0.55, Color(0.12, 0.11, 0.12, 0.84), Color(1.0, 0.42, 0.08, 0.90), 1.45, Vector2(0.70, 1.35), 0.22 * scale_mult)
				spawn_rising_motes(safe_pos + Vector3(0.0, 0.10, 0.0), 8, aft_r * 0.6, core_col, Vector2(0.75, 1.4), 0.075, 1.15)
				spawn_shards("diamond_spark", safe_pos + Vector3(0.0, 0.18, 0.0), 8, Vector3.UP, Color(1.0, 0.76, 0.22, 0.96), Vector2(1.8, 4.4), Vector2(0.32, 0.65), 0.085, -5.5)
			elif norm_school == "frost":
				ms.mesh = _mesh_templates["frost_rime_cluster"] as ArrayMesh
				_configure_volume_mat(smat_s, 5, shadow_col, outer_col, core_col, emission_energy * 0.70)
				spawn_rising_motes(safe_pos + Vector3(0.0, 0.12, 0.0), 8, aft_r * 0.6, core_col, Vector2(0.65, 1.25), 0.08, 0.75)
				spawn_shards("faceted_shard", safe_pos + Vector3(0.0, 0.22, 0.0), 6, Vector3.UP, Color(0.78, 0.96, 1.0, 0.94), Vector2(1.6, 3.8), Vector2(0.35, 0.72), 0.09, -8.5)
			elif norm_school == "lightning":
				ms.mesh = _mesh_templates["lightning_vitrified_scar"] as ArrayMesh
				_configure_beam_mat(smat_s, 0, 1, shadow_col, accent_col, core_col, emission_energy * 0.75, 5.0, 9.0, 0.8, 0.0, vfx_tier)
				spawn_rising_motes(safe_pos + Vector3(0.0, 0.15, 0.0), 8, aft_r * 0.5, core_col, Vector2(0.45, 0.95), 0.075, 1.2)
				spawn_shards("diamond_spark", safe_pos + Vector3(0.0, 0.18, 0.0), 10, Vector3.UP, Color(0.66, 0.92, 1.0, 0.98), Vector2(2.8, 6.4), Vector2(0.18, 0.38), 0.09, -6.5)
			elif norm_school == "shadow":
				ms.mesh = _mesh_templates["shadow_ash_patch"] as ArrayMesh
				_configure_volume_mat(smat_s, 4, Color(0.043, 0.012, 0.078, 0.98), outer_col, core_col, emission_energy * 0.82)
				spawn_rising_motes(safe_pos + Vector3(0.0, 0.10, 0.0), 8, aft_r * 0.55, core_col, Vector2(0.70, 1.35), 0.08, 0.95)
			elif norm_school == "nature" or norm_school == "heal" or norm_school == "poison":
				ms.mesh = _mesh_templates["nature_moss_patch"] as ArrayMesh
				_configure_volume_mat(smat_s, 5, shadow_col, outer_col, core_col, emission_energy * 0.72)
				spawn_rising_motes(safe_pos + Vector3(0.0, 0.12, 0.0), 10, aft_r * 0.65, accent_col, Vector2(0.75, 1.40), 0.085, 1.05)
			elif norm_school == "earth":
				ms.mesh = _mesh_templates["earth_crag_cluster"] as ArrayMesh
				_configure_volume_mat(smat_s, 5, shadow_col, outer_col, core_col, emission_energy * 0.55)
				sub_scale_from = Vector3(aft_r * 0.55, 0.35, aft_r * 0.55)
				sub_scale_to = Vector3(aft_r * 0.62, 0.28, aft_r * 0.62)
				spawn_smoke_plume(safe_pos + Vector3(0.0, 0.12, 0.0), 6, aft_r * 0.55, Color(0.42, 0.35, 0.26, 0.76), outer_col, 1.1, Vector2(0.65, 1.20), 0.22 * scale_mult)
			elif norm_school == "water":
				ms.mesh = _mesh_templates["water_swirl_ribbon"] as ArrayMesh
				_configure_volume_mat(smat_s, 2, shadow_col, outer_col, core_col, emission_energy * 0.68, 3.2)
				sub_scale_from = Vector3(aft_r * 0.62, 0.28, aft_r * 0.62)
				sub_scale_to = Vector3(aft_r * 0.96, 0.18, aft_r * 0.96)
				spawn_rising_motes(safe_pos + Vector3(0.0, 0.10, 0.0), 8, aft_r * 0.6, core_col, Vector2(0.55, 1.05), 0.075, 0.85)
			elif norm_school == "holy":
				ms.mesh = _mesh_templates["holy_cross_seal"] as ArrayMesh
				_configure_volume_mat(smat_s, 5, shadow_col, outer_col, core_col, emission_energy * 0.78)
				spawn_rising_motes(safe_pos + Vector3(0.0, 0.15, 0.0), 10, aft_r * 0.65, core_col, Vector2(0.75, 1.40), 0.085, 1.15)
			else:
				ms.mesh = _mesh_templates["arcane_star_residue"] as ArrayMesh
				_configure_volume_mat(smat_s, 5, shadow_col, outer_col, core_col, emission_energy * 0.75)
				spawn_rising_motes(safe_pos + Vector3(0.0, 0.12, 0.0), 10, aft_r * 0.6, accent_col, Vector2(0.65, 1.30), 0.08, 1.05)

		"spell_zone":
			duration = 2.20
			var zone_r: float = float(style_meta.get("radius", 2.8)) * scale_mult
			if norm_school == "nature" or norm_school == "heal" or norm_school == "poison":
				mesh_key = "nature_moss_patch"
				_configure_volume_mat(smat, 5, shadow_col, outer_col, core_col, emission_energy * 0.8)
				ms.mesh = _mesh_templates["nature_thorn_vine"] as ArrayMesh
				_configure_volume_mat(smat_s, 5, shadow_col, outer_col, core_col, emission_energy)
				has_sub = true
				sub_pos = safe_pos
				sub_scale_from = Vector3(zone_r * 0.35, 0.25, zone_r * 0.35)
				sub_scale_to = Vector3(zone_r * 0.52, zone_r * 0.65, zone_r * 0.52)
				sub_spin_rps = 0.22
				spawn_rising_motes(safe_pos + Vector3(0.0, 0.25, 0.0), 12, zone_r * 0.65, accent_col, Vector2(0.75, 1.45), 0.095, 1.1)
			elif norm_school == "fire":
				mesh_key = "fire_ember_bed"
				_configure_volume_mat(smat, 0, shadow_col, outer_col, core_col, emission_energy)
				spawn_smoke_plume(safe_pos + Vector3(0.0, 0.15, 0.0), 8, zone_r * 0.5, Color(0.12, 0.11, 0.12, 0.85), outer_col, 1.7, Vector2(0.65, 1.25), 0.24 * scale_mult)
			elif norm_school == "shadow":
				mesh_key = "shadow_ash_patch"
				_configure_volume_mat(smat, 4, Color(0.043, 0.012, 0.078, 0.98), outer_col, core_col, emission_energy)
				ms.mesh = _mesh_templates["shadow_bone_spike"] as ArrayMesh
				_configure_volume_mat(smat_s, 4, Color(0.043, 0.012, 0.078, 0.98), outer_col, core_col, emission_energy)
				has_sub = true
				sub_pos = safe_pos
				sub_scale_from = Vector3(zone_r * 0.28, 0.10, zone_r * 0.28)
				sub_scale_to = Vector3(zone_r * 0.38, zone_r * 0.55, zone_r * 0.38)
			elif norm_school == "water":
				mesh_key = "sigil_disc"
				_configure_sigil_mat(smat, 0, 8, shadow_col, core_col, emission_energy * 0.85, 0.7, accent_col, 0.0, 1.15)
				ms.mesh = _mesh_templates["water_swirl_ribbon"] as ArrayMesh
				_configure_volume_mat(smat_s, 2, shadow_col, outer_col, core_col, emission_energy * 0.85, 4.4)
				has_sub = true
				sub_pos = safe_pos + Vector3(0.0, 0.06, 0.0)
				sub_scale_from = Vector3(zone_r * 0.52, 0.35, zone_r * 0.52)
				sub_scale_to = Vector3(zone_r * 0.96, 0.26, zone_r * 0.96)
				sub_spin_rps = 0.65
			elif norm_school == "earth":
				mesh_key = "earth_crag_cluster"
				_configure_volume_mat(smat, 5, shadow_col, outer_col, core_col, emission_energy * 0.72)
				ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_s, 0, 4, shadow_col, core_col, emission_energy, 0.0, accent_col, 0.0, 1.15)
				has_sub = true
				sub_pos = safe_pos + Vector3(0.0, 0.06, 0.0)
				sub_scale_from = Vector3(zone_r * 0.65, 1.0, zone_r * 0.65)
				sub_scale_to = Vector3(zone_r * 1.15, 1.0, zone_r * 1.15)
			else:
				mesh_key = "sigil_disc"
				_configure_sigil_mat(smat, 0, school_sigil_kind, shadow_col, core_col, emission_energy, 0.6, accent_col, 0.0, 1.15, vfx_tier)
			scale_from = Vector3(zone_r * 0.72, 1.0, zone_r * 0.72)
			scale_to = Vector3(zone_r * 1.05, 1.0, zone_r * 1.05)

		"venom_sting":
			# Acidic emerald-violet tapered stinger thrust + toxic splash droplets + corrosive sparks
			duration = 0.26
			var sting_len: float = maxf(1.2, float(style_meta.get("length", 2.8))) * scale_mult
			mesh_key = "thrust_lance_body"
			_configure_beam_mat(smat, 0, 5, shadow_col, outer_col, core_col, emission_energy * 1.08, 11.0, 10.0, 0.0, 2.8, vfx_tier)
			scale_from = Vector3(radius * 0.65, radius * 0.65, sting_len * 0.65)
			scale_to = Vector3(radius * 0.96, radius * 0.96, sting_len * 1.12)
			if vfx_tier >= 2:
				_configure_beam_mat(smat_c, 1, 5, shadow_col, outer_col, core_col, emission_energy * 1.45, 11.0, 10.0, 0.0, 2.8, vfx_tier)
				mc.mesh = _mesh_templates["thrust_lance_body"] as ArrayMesh
				has_core = true
				core_scale_from = scale_from * Vector3(0.55, 0.55, 1.04)
				core_scale_to = scale_to * Vector3(0.45, 0.45, 1.08)
			ms.mesh = _mesh_templates["venom_droplet_cluster"] as ArrayMesh
			_configure_volume_mat(smat_s, 8, shadow_col, outer_col, core_col, emission_energy * 0.95, 4.6, 6.0, accent_col, 1.2)
			has_sub = true
			sub_pos = safe_pos + safe_fwd * (sting_len * 0.58)
			sub_drift = safe_fwd * (sting_len * 0.38)
			sub_basis = base_basis
			sub_scale_from = Vector3(radius * 0.45, radius * 0.45, radius * 0.45)
			sub_scale_to = Vector3(radius * 1.05, radius * 0.92, radius * 1.05)
			spawn_elemental_particle_swarm("venom", safe_pos + safe_fwd * (sting_len * 0.72), 14, vfx_tier, safe_fwd)
			emit_flash_light = true
			flash_energy = 1.2 if vfx_tier == 1 else 2.8
			flash_radius = 4.6

		"venom_spit":
			# Arching virulent emerald-chartreuse venom glob projectile + dripping acid trail + splatter ring
			duration = 0.44
			mesh_key = "venom_droplet_cluster"
			_configure_volume_mat(smat, 8, shadow_col, outer_col, core_col, emission_energy * 1.1, 5.2, 6.0, core_col, 1.4)
			scale_from = Vector3(radius * 0.52, radius * 0.52, radius * 0.72)
			scale_to = Vector3(radius * 0.88, radius * 0.82, radius * 1.08)
			spin_rps = 1.8
			ms.mesh = _mesh_templates["streak_fins"] as ArrayMesh
			_configure_beam_mat(smat_s, 0, 5, shadow_col, outer_col, core_col, emission_energy * 0.92, 12.0, 9.0, 0.0, 1.8, vfx_tier)
			has_sub = true
			sub_pos = safe_pos
			sub_basis = base_basis
			var spit_len: float = clampf(target_delta.length() if has_target else float(style_meta.get("length", 6.5)), 1.2, 22.0)
			sub_scale_from = Vector3(0.28 * scale_mult, 0.28 * scale_mult, spit_len * 0.65)
			sub_scale_to = Vector3(0.14 * scale_mult, 0.14 * scale_mult, spit_len)
			if vfx_tier >= 2:
				ms2.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_s2, 0, 11, shadow_col, core_col, emission_energy * 0.9, 0.5, accent_col, 0.0, 1.15, vfx_tier)
				has_sub2 = true
				sub2_pos = target_pos if has_target else (safe_pos + safe_fwd * spit_len)
				sub2_scale_from = Vector3(radius * 0.35, 1.0, radius * 0.35)
				sub2_scale_to = Vector3(radius * 1.15, 1.0, radius * 1.15)
			var spit_speed: float = float(style_meta.get("travel_speed", 15.0))
			if has_target and target_delta.length() > 0.1:
				moves_pos = true
				end_pos = target_pos
				duration = clampf(target_delta.length() / maxf(spit_speed, 4.0), 0.18, 1.2)
			elif bool(style_meta.get("auto_travel", true)):
				moves_pos = true
				end_pos = safe_pos + safe_fwd * spit_len
				duration = clampf(spit_len / maxf(spit_speed, 4.0), 0.20, 1.1)
			spawn_elemental_particle_swarm("venom", safe_pos + safe_fwd * 0.4, 14, vfx_tier, safe_fwd)
			emit_flash_light = true
			flash_energy = 1.2 if vfx_tier == 1 else 2.6
			flash_radius = 4.4

		"poison_cloud":
			# Bubbling stepped micro-voxel acidic emerald-violet poison mist + corroding ground acid ring + toxic fumes
			duration = 1.85
			var cloud_r: float = float(style_meta.get("radius", 2.4)) * scale_mult
			mesh_key = "billow_smoke_cluster"
			_configure_volume_mat(smat, 8, Color(0.08, 0.14, 0.05, 0.94), Color(0.32, 0.86, 0.16, 0.88), Color(0.76, 0.34, 0.94, 0.92), emission_energy * 0.85, 2.8, 5.5, Color(0.54, 0.98, 0.22, 1.0), 1.35)
			scale_from = Vector3(cloud_r * 0.45, cloud_r * 0.34, cloud_r * 0.45)
			scale_to = Vector3(cloud_r * 1.18, cloud_r * 0.95, cloud_r * 1.18)
			spin_rps = 0.22
			if vfx_tier >= 2:
				mc.mesh = _mesh_templates["smoke_curl"] as ArrayMesh
				_configure_volume_mat(smat_c, 8, Color(0.14, 0.06, 0.20, 0.90), Color(0.46, 0.94, 0.22, 0.84), Color(0.88, 1.0, 0.48, 0.94), emission_energy * 0.9, 3.4, 5.0, accent_col, 1.1)
				has_core = true
				core_offset = Vector3(0.0, cloud_r * 0.42, 0.0)
				core_scale_from = Vector3(cloud_r * 0.38, cloud_r * 0.30, cloud_r * 0.38)
				core_scale_to = Vector3(cloud_r * 0.98, cloud_r * 0.82, cloud_r * 0.98)
				core_spin_rps = -0.35
			ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
			_configure_sigil_mat(smat_s, 0, 11, shadow_col, core_col, emission_energy * 0.92, 0.45, accent_col, 0.0, 1.2, vfx_tier)
			has_sub = true
			sub_pos = safe_pos + Vector3(0.0, 0.04, 0.0)
			sub_scale_from = Vector3(cloud_r * 0.62, 1.0, cloud_r * 0.62)
			sub_scale_to = Vector3(cloud_r * 1.28, 1.0, cloud_r * 1.28)
			spawn_smoke_plume(safe_pos + Vector3(0.0, 0.25, 0.0), 10 if vfx_tier >= 2 else 5, cloud_r * 0.55, Color(0.18, 0.46, 0.14, 0.82), Color(0.62, 0.26, 0.88, 0.88), 1.4, Vector2(0.75, 1.45), 0.26 * scale_mult)
			spawn_elemental_particle_swarm("venom", safe_pos + Vector3(0.0, 0.22, 0.0), 18, vfx_tier, Vector3.UP)
			emit_flash_light = true
			flash_energy = 1.15 if vfx_tier == 1 else 2.8
			flash_radius = clampf(cloud_r * 2.8, 3.8, 8.2)

		"spider_silk_shot":
			# Stretched pearlescent silver-ivory silk-strand projectile + glistening silk droplets
			duration = 0.34
			var silk_len: float = clampf(target_delta.length() if has_target else float(style_meta.get("length", 8.5)), 1.4, 24.0)
			mesh_key = "streak_fins"
			_configure_beam_mat(smat, 0, 4, shadow_col, outer_col, core_col, emission_energy * 0.95, 11.0, 9.0, 0.0, 2.2, vfx_tier)
			scale_from = Vector3(0.28 * scale_mult, 0.28 * scale_mult, silk_len * 0.55)
			scale_to = Vector3(0.16 * scale_mult, 0.16 * scale_mult, silk_len)
			if vfx_tier >= 2:
				mc.mesh = _mesh_templates["helical_beam_sheath"] as ArrayMesh
				_configure_beam_mat(smat_c, 0, 4, outer_col, accent_col, core_col, emission_energy, 12.0, 8.0, 0.0, 3.4, vfx_tier)
				has_core = true
				core_scale_from = Vector3(0.32 * scale_mult, 0.32 * scale_mult, silk_len * 0.52)
				core_scale_to = Vector3(0.20 * scale_mult, 0.20 * scale_mult, silk_len * 0.96)
			ms.mesh = _mesh_templates["venom_droplet_cluster"] as ArrayMesh
			_configure_volume_mat(smat_s, 9, shadow_col, outer_col, core_col, emission_energy * 0.85, 3.0, 5.0, core_col, 0.45)
			has_sub = true
			var silk_tip: Vector3 = target_pos if has_target else (safe_pos + safe_fwd * silk_len)
			sub_pos = safe_pos
			sub_drift = (silk_tip - safe_pos)
			sub_basis = base_basis
			sub_scale_from = Vector3(0.32 * scale_mult, 0.32 * scale_mult, 0.42 * scale_mult)
			sub_scale_to = Vector3(0.55 * scale_mult, 0.45 * scale_mult, 0.62 * scale_mult)
			spawn_elemental_particle_swarm("silk", safe_pos.lerp(silk_tip, 0.5), 14, vfx_tier, safe_fwd)

		"web_snare":
			# Radial micro-voxel spiderweb snare ring + ground SDF + pearlescent binding cocoon strands + silk motes
			duration = 2.10
			var web_r: float = float(style_meta.get("radius", 2.1)) * scale_mult
			mesh_key = "spiderweb_snare_mesh"
			_configure_volume_mat(smat, 9, shadow_col, outer_col, core_col, emission_energy * 0.9, 2.2, 5.0, accent_col, 0.5)
			scale_from = Vector3(web_r * 0.42, 1.0, web_r * 0.42)
			scale_to = Vector3(web_r * 1.15, 1.0, web_r * 1.15)
			ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
			_configure_sigil_mat(smat_s, 0, 10, shadow_col, core_col, emission_energy * 0.95, 0.12, accent_col, 0.0, 1.25, vfx_tier)
			has_sub = true
			sub_pos = safe_pos + Vector3(0.0, 0.04, 0.0)
			sub_scale_from = Vector3(web_r * 0.52, 1.0, web_r * 0.52)
			sub_scale_to = Vector3(web_r * 1.25, 1.0, web_r * 1.25)
			if vfx_tier >= 2:
				ms2.mesh = _mesh_templates["hex_barrier_dome"] as ArrayMesh
				_configure_volume_mat(smat_s2, 9, shadow_col, outer_col, core_col, emission_energy * 0.78, 2.0, 6.0, core_col, 0.42, 10.0)
				has_sub2 = true
				sub2_pos = safe_pos + Vector3(0.0, 0.02, 0.0)
				sub2_scale_from = Vector3(web_r * 0.62, web_r * 0.18, web_r * 0.62)
				sub2_scale_to = Vector3(web_r * 0.82, web_r * 0.56, web_r * 0.82)
			spawn_elemental_particle_swarm("silk", safe_pos + Vector3(0.0, 0.25, 0.0), 16, vfx_tier, Vector3.UP)

	if style_meta.has("duration_s"):
		duration = clampf(float(style_meta["duration_s"]), 0.08, 12.0)

	if vfx_tier == 1 and emit_flash_light:
		if is_martial_kind:
			emit_flash_light = false
		else:
			flash_energy = minf(flash_energy, 1.25)
			flash_radius = minf(flash_radius, 4.5)

	if emit_flash_light:
		spawn_flash_light(flash_pos, outer_col.lerp(core_col, 0.45), flash_energy, flash_radius, minf(duration, 0.28), flash_flicker_hz)

	mi.mesh = _mesh_templates.get(mesh_key, _mesh_templates.get("slash_unit_strip")) as ArrayMesh
	var init_xf := Transform3D(base_basis.scaled_local(scale_from), start_pos)
	if mi.is_inside_tree():
		mi.global_transform = init_xf
	else:
		mi.transform = init_xf
	mi.visible = true

	mc.visible = has_core
	if has_core:
		var cxf := Transform3D(base_basis.scaled_local(core_scale_from), start_pos + core_offset)
		if mc.is_inside_tree():
			mc.global_transform = cxf
		else:
			mc.transform = cxf

	ms.visible = has_sub
	if has_sub:
		var sxf := Transform3D(sub_basis.scaled_local(sub_scale_from), sub_pos)
		if ms.is_inside_tree():
			ms.global_transform = sxf
		else:
			ms.transform = sxf

	ms2.visible = has_sub2
	if has_sub2:
		var s2xf := Transform3D(sub2_basis.scaled_local(sub2_scale_from), sub2_pos)
		if ms2.is_inside_tree():
			ms2.global_transform = s2xf
		else:
			ms2.transform = s2xf

	_spawn_seq += 1
	slot["active"] = true
	slot["actor_kind"] = kind
	slot["spawn_seq"] = _spawn_seq
	slot["elapsed"] = 0.0
	slot["local_time"] = 0.0
	slot["duration"] = duration
	slot["start_pos"] = start_pos
	slot["end_pos"] = end_pos
	slot["moves_pos"] = moves_pos
	slot["base_basis"] = base_basis
	slot["scale_from"] = scale_from
	slot["scale_to"] = scale_to
	slot["sweep_rad"] = sweep_rad
	slot["spin_rps"] = spin_rps
	slot["has_core"] = has_core
	slot["core_offset"] = core_offset
	slot["core_scale_from"] = core_scale_from
	slot["core_scale_to"] = core_scale_to
	slot["core_spin_rps"] = core_spin_rps
	slot["has_sub"] = has_sub
	slot["sub_pos"] = sub_pos
	slot["sub_drift"] = sub_drift
	slot["sub_basis"] = sub_basis
	slot["sub_scale_from"] = sub_scale_from
	slot["sub_scale_to"] = sub_scale_to
	slot["sub_spin_rps"] = sub_spin_rps
	slot["has_sub2"] = has_sub2
	slot["sub2_pos"] = sub2_pos
	slot["sub2_drift"] = sub2_drift
	slot["sub2_basis"] = sub2_basis
	slot["sub2_scale_from"] = sub2_scale_from
	slot["sub2_scale_to"] = sub2_scale_to
	slot["sub2_spin_rps"] = sub2_spin_rps
	_slots[idx] = slot
	if not was_active:
		_active_count += 1

	return {
		"ok": true,
		"slot_id": int(slot["slot_id"]),
		"actor_kind": kind,
		"mesh_key": mesh_key,
		"school": norm_school,
		"vfx_tier": vfx_tier,
		"tier_label": resolve_vfx_tier_label(vfx_tier),
		"impact_material": impact_material,
		"has_core": has_core,
		"has_sub": has_sub,
		"has_sub2": has_sub2,
		"flash_energy": flash_energy if emit_flash_light else 0.0,
		"duration_s": duration,
		"world_pos": start_pos,
		"end_pos": end_pos,
		"preempted": was_active,
	}


# ==============================================================================
# Helpers (Deterministic PRNG, Basis, Mesh Collectors)
# ==============================================================================

func _randf01() -> float:
	_rng_state = (_rng_state * 1664525 + 1013904223) & 0x7FFFFFFF
	return float(_rng_state) / float(0x7FFFFFFF)


func _randf_signed() -> float:
	return _randf01() * 2.0 - 1.0


static func _basis_looking_along(dir: Vector3) -> Basis:
	var z_axis: Vector3 = -dir.normalized()
	var up_ref: Vector3 = Vector3.UP if absf(z_axis.y) < 0.96 else Vector3.RIGHT
	var x_axis: Vector3 = up_ref.cross(z_axis).normalized()
	var y_axis: Vector3 = z_axis.cross(x_axis).normalized()
	return Basis(x_axis, y_axis, z_axis)


func _collect_mesh_instances(node: Node, out: Array) -> void:
	if node is MeshInstance3D:
		out.append(node)
	for child: Node in node.get_children():
		_collect_mesh_instances(child, out)


# ==============================================================================
# Procedural Sculpted 3D Voxel & Stylized Geometry Builders
# (Ported from src/engine/KinematicCombatAndSpellVfx3D.js:773-1855)
# ==============================================================================

func _build_mesh_templates() -> void:
	_mesh_templates.clear()
	_mesh_templates["slash_unit_strip"] = _build_slash_unit_strip_mesh(24)
	_mesh_templates["overhead_slam_arc"] = _build_overhead_slam_arc_only()
	_mesh_templates["thrust_lance_body"] = _build_thrust_lance_body_only()
	_mesh_templates["dual_flurry_x"] = _build_dual_flurry_x_mesh()
	_mesh_templates["parry_buckler"] = _build_parry_buckler_mesh()
	_mesh_templates["hitspark_star"] = _build_hitspark_star_mesh()
	_mesh_templates["streak_fins"] = _build_streak_fins_only(0.32, 0.06)
	_mesh_templates["sigil_disc"] = _build_polar_quad_disc(1.0)
	_mesh_templates["spell_beam"] = _build_beam_mesh()
	_mesh_templates["spell_cone"] = _build_cone_mesh()
	_mesh_templates["cross_crystal"] = _build_cross_crystal_mesh(0.85)
	_mesh_templates["flame_tongue"] = _build_flame_tongue_mesh()
	_mesh_templates["smoke_curl"] = _build_smoke_curl_mesh()
	_mesh_templates["water_crest_wave"] = _build_water_crest_wave_mesh()
	_mesh_templates["shadow_crescent_void"] = _build_shadow_crescent_void_mesh()
	_mesh_templates["fire_ember_bed"] = _build_fire_ember_bed_mesh()
	_mesh_templates["frost_hex_spire"] = _build_frost_hex_spire_mesh()
	_mesh_templates["frost_snowflake"] = _build_frost_snowflake_mesh()
	_mesh_templates["frost_rime_cluster"] = _build_frost_rime_cluster_mesh()
	_mesh_templates["lightning_zig_bolt"] = _build_lightning_zig_bolt_mesh()
	_mesh_templates["lightning_vitrified_scar"] = _build_lightning_vitrified_scar_mesh()
	_mesh_templates["earth_crag_cluster"] = _build_earth_crag_cluster_mesh()
	_mesh_templates["shadow_bone_spike"] = _build_shadow_bone_spike_mesh()
	_mesh_templates["shadow_ash_patch"] = _build_shadow_ash_patch_mesh()
	_mesh_templates["holy_cross_seal"] = _build_holy_cross_seal_mesh()
	_mesh_templates["holy_feather_mote"] = _build_holy_feather_mote_mesh()
	_mesh_templates["holy_fluted_column"] = _build_holy_fluted_column_mesh()
	_mesh_templates["nature_thorn_vine"] = _build_nature_thorn_vine_mesh()
	_mesh_templates["nature_moss_patch"] = _build_nature_moss_patch_mesh()
	_mesh_templates["arcane_astrolabe_ring"] = _build_arcane_astrolabe_ring_mesh()
	_mesh_templates["arcane_star_residue"] = _build_arcane_star_residue_mesh()
	_mesh_templates["rune_cylinder_wall"] = _build_rune_cylinder_wall_mesh()
	_mesh_templates["hex_barrier_dome"] = _build_hex_barrier_dome_mesh()
	_mesh_templates["helical_beam_sheath"] = _build_helical_beam_sheath_mesh()
	_mesh_templates["billow_smoke_cluster"] = _build_billow_smoke_cluster_mesh()
	_mesh_templates["water_swirl_ribbon"] = _build_water_swirl_ribbon_mesh()
	_mesh_templates["spiderweb_snare_mesh"] = _build_spiderweb_snare_mesh()
	_mesh_templates["venom_droplet_cluster"] = _build_venom_droplet_cluster_mesh()


func _finalize_indexed(verts: PackedVector3Array, normals: PackedVector3Array, uvs: PackedVector2Array, indices: PackedInt32Array) -> ArrayMesh:
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = verts
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_TEX_UV] = uvs
	arrays[Mesh.ARRAY_INDEX] = indices
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return mesh


func _push_voxel_box(verts: PackedVector3Array, normals: PackedVector3Array, uvs: PackedVector2Array, indices: PackedInt32Array, x0: float, y0: float, z0: float, x1: float, y1: float, z1: float) -> void:
	var faces: Array = [
		[Vector3(x0, y0, z1), Vector3(x1, y0, z1), Vector3(x1, y1, z1), Vector3(x0, y1, z1), Vector3(0, 0, 1)],
		[Vector3(x1, y0, z0), Vector3(x0, y0, z0), Vector3(x0, y1, z0), Vector3(x1, y1, z0), Vector3(0, 0, -1)],
		[Vector3(x0, y1, z1), Vector3(x1, y1, z1), Vector3(x1, y1, z0), Vector3(x0, y1, z0), Vector3(0, 1, 0)],
		[Vector3(x0, y0, z0), Vector3(x1, y0, z0), Vector3(x1, y0, z1), Vector3(x0, y0, z1), Vector3(0, -1, 0)],
		[Vector3(x1, y0, z1), Vector3(x1, y0, z0), Vector3(x1, y1, z0), Vector3(x1, y1, z1), Vector3(1, 0, 0)],
		[Vector3(x0, y0, z0), Vector3(x0, y0, z1), Vector3(x0, y1, z1), Vector3(x0, y1, z0), Vector3(-1, 0, 0)],
	]
	for f: Array in faces:
		var bi: int = verts.size()
		var n: Vector3 = f[4] as Vector3
		verts.append(f[0] as Vector3); normals.append(n); uvs.append(Vector2(0.0, 0.0))
		verts.append(f[1] as Vector3); normals.append(n); uvs.append(Vector2(1.0, 0.0))
		verts.append(f[2] as Vector3); normals.append(n); uvs.append(Vector2(1.0, 1.0))
		verts.append(f[3] as Vector3); normals.append(n); uvs.append(Vector2(0.0, 1.0))
		indices.append(bi); indices.append(bi + 1); indices.append(bi + 2)
		indices.append(bi); indices.append(bi + 2); indices.append(bi + 3)


func _push_oriented_voxel_bar(verts: PackedVector3Array, normals: PackedVector3Array, uvs: PackedVector2Array, indices: PackedInt32Array, a: Vector3, b: Vector3, half_w: float = 0.032, half_h: float = 0.032) -> void:
	var d: Vector3 = b - a
	var length: float = d.length()
	if length < 1e-5:
		return
	var f: Vector3 = d / length
	var up_ref: Vector3 = Vector3.RIGHT if absf(f.y) > 0.92 else Vector3.UP
	var s: Vector3 = up_ref.cross(f).normalized() * half_w
	var v: Vector3 = f.cross(s.normalized()).normalized() * half_h
	var p0: Vector3 = a - s - v
	var p1: Vector3 = a + s - v
	var p2: Vector3 = a + s + v
	var p3: Vector3 = a - s + v
	var p4: Vector3 = b - s - v
	var p5: Vector3 = b + s - v
	var p6: Vector3 = b + s + v
	var p7: Vector3 = b - s + v
	var quads: Array = [
		[p0, p3, p2, p1], [p4, p5, p6, p7], [p0, p1, p5, p4],
		[p3, p7, p6, p2], [p1, p2, p6, p5], [p0, p4, p7, p3],
	]
	for q: Array in quads:
		var q0: Vector3 = q[0] as Vector3
		var q1: Vector3 = q[1] as Vector3
		var q2: Vector3 = q[2] as Vector3
		var q3: Vector3 = q[3] as Vector3
		var n: Vector3 = (q1 - q0).cross(q2 - q0).normalized()
		var bi: int = verts.size()
		verts.append(q0); normals.append(n); uvs.append(Vector2(0.0, 0.0))
		verts.append(q1); normals.append(n); uvs.append(Vector2(1.0, 0.0))
		verts.append(q2); normals.append(n); uvs.append(Vector2(1.0, 1.0))
		verts.append(q3); normals.append(n); uvs.append(Vector2(0.0, 1.0))
		indices.append(bi); indices.append(bi + 1); indices.append(bi + 2)
		indices.append(bi); indices.append(bi + 2); indices.append(bi + 3)


func _build_slash_unit_strip_mesh(segments: int) -> ArrayMesh:
	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var uvs := PackedVector2Array()
	var indices := PackedInt32Array()
	for i: int in range(segments + 1):
		var u: float = float(i) / float(segments)
		verts.append(Vector3(u - 0.5, 0.0, 0.0)); normals.append(Vector3.UP); uvs.append(Vector2(u, 0.0))
		verts.append(Vector3(u - 0.5, 0.0, -1.0)); normals.append(Vector3.UP); uvs.append(Vector2(u, 1.0))
	for i: int in range(segments):
		var a: int = i * 2
		indices.append(a); indices.append(a + 1); indices.append(a + 2)
		indices.append(a + 1); indices.append(a + 3); indices.append(a + 2)
	return _finalize_indexed(verts, normals, uvs, indices)


func _append_ribbon_arc(verts: PackedVector3Array, normals: PackedVector3Array, uvs: PackedVector2Array, indices: PackedInt32Array, arc_deg: float, r_inner: float, r_outer: float, segments: int, xform: Transform3D) -> void:
	var base_idx: int = verts.size()
	var half_rad: float = deg_to_rad(arc_deg * 0.5)
	var n_up: Vector3 = (xform.basis * Vector3.UP).normalized()
	for i: int in range(segments + 1):
		var u: float = float(i) / float(segments)
		var theta: float = lerpf(-half_rad, half_rad, u)
		var tip_shape: float = pow(sin(u * PI), 0.55)
		var r_out_i: float = lerpf(r_inner + (r_outer - r_inner) * 0.2, r_outer, tip_shape)
		var r_in_i: float = lerpf(r_out_i - 0.05, r_inner, tip_shape)
		var sx: float = sin(theta)
		var cz: float = -cos(theta)
		verts.append(xform * Vector3(sx * r_in_i, 0.0, cz * r_in_i)); normals.append(n_up); uvs.append(Vector2(u, 0.0))
		verts.append(xform * Vector3(sx * r_out_i, 0.0, cz * r_out_i)); normals.append(n_up); uvs.append(Vector2(u, 1.0))
	for i: int in range(segments):
		var a: int = base_idx + i * 2
		indices.append(a); indices.append(a + 1); indices.append(a + 2)
		indices.append(a + 1); indices.append(a + 3); indices.append(a + 2)


func _build_overhead_slam_arc_only() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	var vert_xf := Transform3D(Basis(Vector3.FORWARD, deg_to_rad(90.0)), Vector3(0.0, 0.45, 0.0))
	_append_ribbon_arc(v, n, uv, idx, 138.0, 0.46, 1.55, 22, vert_xf)
	return _finalize_indexed(v, n, uv, idx)


func _build_dual_flurry_x_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	_append_ribbon_arc(v, n, uv, idx, 112.0, 0.48, 1.26, 18, Transform3D(Basis(Vector3.FORWARD, deg_to_rad(36.0)), Vector3(0.0, 0.04, 0.0)))
	_append_ribbon_arc(v, n, uv, idx, 112.0, 0.48, 1.26, 18, Transform3D(Basis(Vector3.FORWARD, deg_to_rad(-36.0)), Vector3(0.0, -0.04, -0.06)))
	return _finalize_indexed(v, n, uv, idx)


func _build_thrust_lance_body_only() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	var sides: int = 10
	for i: int in range(sides + 1):
		var frac: float = float(i) / float(sides)
		var ang: float = frac * TAU
		var ca: float = cos(ang); var sa: float = sin(ang)
		var nv := Vector3(ca, sa, 0.25).normalized()
		v.append(Vector3(ca * 0.26, sa * 0.26, -0.04)); n.append(nv); uv.append(Vector2(0.0, frac))
		v.append(Vector3(ca * 0.02, sa * 0.02, -1.0)); n.append(nv); uv.append(Vector2(1.0, frac))
	for i: int in range(sides):
		var v0: int = i * 2
		idx.append(v0); idx.append(v0 + 1); idx.append(v0 + 2)
		idx.append(v0 + 1); idx.append(v0 + 3); idx.append(v0 + 2)
	return _finalize_indexed(v, n, uv, idx)


func _build_parry_buckler_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	var cols: int = 8; var rows: int = 4
	for r: int in range(rows + 1):
		var vf: float = float(r) / float(rows)
		var y: float = lerpf(-0.68, 0.68, vf)
		var width_curve: float = 0.72 + 0.28 * sin(vf * PI)
		for c: int in range(cols + 1):
			var uf: float = float(c) / float(cols)
			var ang: float = lerpf(-0.82, 0.82, uf) * width_curve
			var px: float = sin(ang) * 0.85
			var pz: float = -cos(ang) * 0.42
			v.append(Vector3(px, y, pz)); n.append(Vector3(px, y * 0.2, -0.6).normalized()); uv.append(Vector2(uf, vf))
	var stride: int = cols + 1
	for r: int in range(rows):
		for c: int in range(cols):
			var a: int = r * stride + c
			idx.append(a); idx.append(a + 1); idx.append(a + stride)
			idx.append(a + 1); idx.append(a + stride + 1); idx.append(a + stride)
	return _finalize_indexed(v, n, uv, idx)


func _build_hitspark_star_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	# Anisotropic 4-point cross-star flash perpendicular to slash plane
	var rays: Array = [
		[Vector3(-1.15, 0.0, 0.0), Vector3(1.15, 0.0, 0.0), Vector3(0.0, 0.14, 0.0)],
		[Vector3(0.0, -0.82, 0.0), Vector3(0.0, 0.82, 0.0), Vector3(0.12, 0.0, 0.0)],
	]
	for ray: Array in rays:
		var a: Vector3 = ray[0] as Vector3; var b: Vector3 = ray[1] as Vector3; var perp: Vector3 = ray[2] as Vector3
		var bi: int = v.size()
		v.append(a); n.append(Vector3.BACK); uv.append(Vector2(0.0, 0.5))
		v.append(perp); n.append(Vector3.BACK); uv.append(Vector2(0.5, 1.0))
		v.append(b); n.append(Vector3.BACK); uv.append(Vector2(1.0, 0.5))
		v.append(-perp); n.append(Vector3.BACK); uv.append(Vector2(0.5, 0.0))
		idx.append(bi); idx.append(bi + 1); idx.append(bi + 2)
		idx.append(bi); idx.append(bi + 2); idx.append(bi + 3)
	return _finalize_indexed(v, n, uv, idx)


func _build_streak_fins_only(w_front: float, w_rear: float) -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	for ang: float in [0.0, PI * 0.5]:
		var bi: int = v.size()
		var rx: float = cos(ang); var ry: float = sin(ang)
		var nv := Vector3(-ry, rx, 0.0)
		v.append(Vector3(-rx * w_rear, -ry * w_rear, 0.0)); n.append(nv); uv.append(Vector2(0.0, 0.0))
		v.append(Vector3(rx * w_rear, ry * w_rear, 0.0)); n.append(nv); uv.append(Vector2(0.0, 1.0))
		v.append(Vector3(-rx * w_front, -ry * w_front, -1.0)); n.append(nv); uv.append(Vector2(1.0, 0.0))
		v.append(Vector3(rx * w_front, ry * w_front, -1.0)); n.append(nv); uv.append(Vector2(1.0, 1.0))
		idx.append(bi); idx.append(bi + 1); idx.append(bi + 2)
		idx.append(bi + 1); idx.append(bi + 3); idx.append(bi + 2)
	return _finalize_indexed(v, n, uv, idx)


func _build_polar_quad_disc(radius: float) -> ArrayMesh:
	var v := PackedVector3Array([
		Vector3(-radius, 0.04, -radius), Vector3(radius, 0.04, -radius),
		Vector3(radius, 0.04, radius), Vector3(-radius, 0.04, radius),
	])
	var n := PackedVector3Array([Vector3.UP, Vector3.UP, Vector3.UP, Vector3.UP])
	var uv := PackedVector2Array([Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)])
	var idx := PackedInt32Array([0, 1, 2, 0, 2, 3])
	return _finalize_indexed(v, n, uv, idx)


func _build_beam_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	var sides: int = 10
	for i: int in range(sides + 1):
		var vf: float = float(i) / float(sides)
		var a: float = vf * TAU
		var ca: float = cos(a); var sa: float = sin(a)
		v.append(Vector3(ca * 0.48, sa * 0.48, 0.0)); n.append(Vector3(ca, sa, 0.0)); uv.append(Vector2(0.0, vf))
		v.append(Vector3(ca * 0.48, sa * 0.48, -1.0)); n.append(Vector3(ca, sa, 0.0)); uv.append(Vector2(1.0, vf))
	for i: int in range(sides):
		var v0: int = i * 2
		idx.append(v0); idx.append(v0 + 1); idx.append(v0 + 2)
		idx.append(v0 + 1); idx.append(v0 + 3); idx.append(v0 + 2)
	return _finalize_indexed(v, n, uv, idx)


func _build_cone_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	var sides: int = 14
	for i: int in range(sides + 1):
		var u: float = float(i) / float(sides)
		var a: float = u * TAU
		var ca: float = cos(a); var sa: float = sin(a)
		var nv := Vector3(ca, sa, 0.45).normalized()
		v.append(Vector3(ca * 0.09, sa * 0.09, 0.0)); n.append(nv); uv.append(Vector2(u, 0.0))
		v.append(Vector3(ca * 0.56, sa * 0.56, -1.0)); n.append(nv); uv.append(Vector2(u, 1.0))
	for i: int in range(sides):
		var v0: int = i * 2
		idx.append(v0); idx.append(v0 + 1); idx.append(v0 + 2)
		idx.append(v0 + 1); idx.append(v0 + 3); idx.append(v0 + 2)
	return _finalize_indexed(v, n, uv, idx)


func _build_chamfered_debris_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	_push_voxel_box(v, n, uv, idx, -0.5, -0.38, -0.46, 0.5, 0.34, 0.46)
	_push_voxel_box(v, n, uv, idx, -0.36, 0.34, -0.34, 0.36, 0.52, 0.34)
	return _finalize_indexed(v, n, uv, idx)


func _build_diamond_spark_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	var tip_f := Vector3(0.0, 0.0, -0.78); var tip_b := Vector3(0.0, 0.0, 0.78)
	var ring: Array[Vector3] = [Vector3(0.22, 0.0, 0.0), Vector3(0.0, 0.22, 0.0), Vector3(-0.22, 0.0, 0.0), Vector3(0.0, -0.22, 0.0)]
	for i: int in range(4):
		var p0: Vector3 = ring[i]; var p1: Vector3 = ring[(i + 1) % 4]
		var bi: int = v.size()
		v.append(p0); n.append(p0.normalized()); uv.append(Vector2(0.0, 0.5))
		v.append(p1); n.append(p1.normalized()); uv.append(Vector2(1.0, 0.5))
		v.append(tip_f); n.append(Vector3.FORWARD); uv.append(Vector2(0.5, 1.0))
		idx.append(bi); idx.append(bi + 1); idx.append(bi + 2)
		var br: int = v.size()
		v.append(p0); n.append(p0.normalized()); uv.append(Vector2(0.0, 0.5))
		v.append(tip_b); n.append(Vector3.BACK); uv.append(Vector2(0.5, 0.0))
		v.append(p1); n.append(p1.normalized()); uv.append(Vector2(1.0, 0.5))
		idx.append(br); idx.append(br + 1); idx.append(br + 2)
	return _finalize_indexed(v, n, uv, idx)


func _build_cross_crystal_mesh(radius: float) -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	var c: float = radius * 0.52; var t: float = radius * 0.30
	_push_voxel_box(v, n, uv, idx, -c, -c, -c, c, c, c)
	_push_voxel_box(v, n, uv, idx, -radius, -t, -t, radius, t, t)
	_push_voxel_box(v, n, uv, idx, -t, -radius, -t, t, radius, t)
	_push_voxel_box(v, n, uv, idx, -t, -t, -radius, t, t, radius)
	return _finalize_indexed(v, n, uv, idx)


func _build_flame_tongue_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	for i: int in range(5):
		var a: float = float(i) * (TAU / 5.0)
		var ox: float = cos(a) * 0.24; var oz: float = sin(a) * 0.24
		var h: float = 0.85 + float(i % 2) * 0.35
		_push_voxel_box(v, n, uv, idx, ox - 0.16, 0.0, oz - 0.16, ox + 0.16, h * 0.55, oz + 0.16)
		_push_voxel_box(v, n, uv, idx, ox - 0.10, h * 0.55, oz - 0.10, ox + 0.10, h, oz + 0.10)
	_push_voxel_box(v, n, uv, idx, -0.22, 0.0, -0.22, 0.22, 0.65, 0.22)
	_push_voxel_box(v, n, uv, idx, -0.11, 0.65, -0.11, 0.11, 1.32, 0.11)
	return _finalize_indexed(v, n, uv, idx)


func _build_smoke_curl_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	_push_voxel_box(v, n, uv, idx, -0.24, -0.18, -0.22, 0.24, 0.20, 0.22)
	_push_voxel_box(v, n, uv, idx, -0.38, -0.10, -0.14, -0.14, 0.14, 0.15)
	_push_voxel_box(v, n, uv, idx, 0.14, -0.12, -0.15, 0.37, 0.13, 0.14)
	_push_voxel_box(v, n, uv, idx, -0.15, 0.12, -0.15, 0.16, 0.34, 0.15)
	_push_voxel_box(v, n, uv, idx, -0.16, -0.11, 0.14, 0.15, 0.13, 0.36)
	_push_voxel_box(v, n, uv, idx, -0.15, -0.11, -0.35, 0.14, 0.12, -0.14)
	return _finalize_indexed(v, n, uv, idx)


func _build_water_crest_wave_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	var cols: int = 16; var rows: int = 6
	for r: int in range(rows + 1):
		var vf: float = float(r) / float(rows)
		# Curved cresting wave curling forward along -Z
		var y: float = vf * 0.92 - pow(maxf(0.0, vf - 0.65), 2.0) * 1.1
		var z_curl: float = -sin(vf * PI * 0.82) * 0.58
		for c: int in range(cols + 1):
			var uf: float = float(c) / float(cols)
			var ang: float = lerpf(-1.05, 1.05, uf)
			var rad: float = 0.72 + vf * 0.24
			var px: float = sin(ang) * rad
			var pz: float = -cos(ang) * rad * 0.55 + z_curl
			v.append(Vector3(px, y, pz)); n.append(Vector3(px, 0.55 - vf * 0.2, -0.6).normalized()); uv.append(Vector2(uf, vf))
	var stride: int = cols + 1
	for r: int in range(rows):
		for c: int in range(cols):
			var a: int = r * stride + c
			idx.append(a); idx.append(a + 1); idx.append(a + stride)
			idx.append(a + 1); idx.append(a + stride + 1); idx.append(a + stride)
	return _finalize_indexed(v, n, uv, idx)


func _build_shadow_crescent_void_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	for i: int in range(15):
		var u: float = (float(i) + 0.5) / 15.0
		var ang: float = -PI * 0.44 + u * PI * 0.88
		var prof: float = sin(u * PI)
		var r_mid: float = 0.72 + 0.24 * prof
		var thick: float = 0.08 + 0.22 * prof
		var half_h: float = 0.03 + 0.09 * prof
		var cx: float = sin(ang) * r_mid; var cz: float = -cos(ang) * r_mid + 0.45
		_push_voxel_box(v, n, uv, idx, cx - 0.085, -half_h, cz - thick * 0.45, cx + 0.085, half_h, cz + thick * 0.55)
		if i % 2 == 1:
			var tx: float = sin(ang) * (r_mid + thick * 0.56); var tz: float = -cos(ang) * (r_mid + thick * 0.56) + 0.45
			_push_voxel_box(v, n, uv, idx, tx - 0.042, -half_h * 0.55, tz - 0.042, tx + 0.042, half_h * 0.55, tz + 0.072)
	return _finalize_indexed(v, n, uv, idx)


func _build_fire_ember_bed_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	for i: int in range(18):
		var ang: float = float(i) * 2.39996
		var r: float = 0.14 + sqrt((float(i) + 0.5) / 18.0) * 0.84
		var cx: float = cos(ang) * r; var cz: float = sin(ang) * r
		var hw: float = 0.056 + float(i % 3) * 0.026
		var hh: float = 0.020 + float(i % 4) * 0.014
		_push_voxel_box(v, n, uv, idx, cx - hw, 0.0, cz - hw, cx + hw, hh * 2.0, cz + hw)
	return _finalize_indexed(v, n, uv, idx)


func _build_frost_hex_spire_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	var base_w: float = 0.22
	for t: int in range(5):
		var f0: float = float(t) / 5.0; var f1: float = float(t + 1) / 5.0
		var w: float = base_w * (1.0 - f0 * 0.78)
		var ox: float = (1.0 if (t % 2 == 0) else -1.0) * 0.016 * (1.0 - f0)
		_push_voxel_box(v, n, uv, idx, ox - w, f0, -w * 0.88, ox + w, f1, w * 0.88)
		if t < 3:
			_push_voxel_box(v, n, uv, idx, ox - w * 1.25, f0, -w * 0.36, ox + w * 1.25, f1 * 0.96, w * 0.36)
	_push_voxel_box(v, n, uv, idx, -0.31, 0.0, -0.10, -0.13, 0.42, 0.11)
	_push_voxel_box(v, n, uv, idx, 0.13, 0.0, -0.11, 0.30, 0.38, 0.10)
	_push_voxel_box(v, n, uv, idx, -0.10, 0.0, 0.12, 0.10, 0.32, 0.28)
	return _finalize_indexed(v, n, uv, idx)


func _build_frost_snowflake_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	for arm: int in range(6):
		var ang: float = float(arm) / 6.0 * TAU
		var ca: float = cos(ang); var sa: float = sin(ang)
		_push_oriented_voxel_bar(v, n, uv, idx, Vector3(0.0, 0.024, 0.0), Vector3(ca * 1.02, 0.024, sa * 1.02), 0.032, 0.020)
		for br: float in [0.46, 0.74]:
			var bp := Vector3(ca * br, 0.028, sa * br)
			_push_oriented_voxel_bar(v, n, uv, idx, bp, bp + Vector3(cos(ang + PI / 3.0) * 0.24, 0.0, sin(ang + PI / 3.0) * 0.24), 0.024, 0.018)
			_push_oriented_voxel_bar(v, n, uv, idx, bp, bp + Vector3(cos(ang - PI / 3.0) * 0.24, 0.0, sin(ang - PI / 3.0) * 0.24), 0.024, 0.018)
		var na: float = float(arm + 1) / 6.0 * TAU
		_push_oriented_voxel_bar(v, n, uv, idx, Vector3(ca * 0.86, 0.02, sa * 0.86), Vector3(cos(na) * 0.86, 0.02, sin(na) * 0.86), 0.026, 0.018)
	return _finalize_indexed(v, n, uv, idx)


func _build_frost_rime_cluster_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	for i: int in range(6):
		var a0: float = float(i) / 6.0 * TAU; var a1: float = float(i + 1) / 6.0 * TAU
		_push_oriented_voxel_bar(v, n, uv, idx, Vector3(cos(a0) * 0.82, 0.012, sin(a0) * 0.82), Vector3(cos(a1) * 0.82, 0.012, sin(a1) * 0.82), 0.09, 0.014)
		var sx: float = cos(a0) * (0.32 + float(i % 2) * 0.34); var sz: float = sin(a0) * (0.32 + float(i % 2) * 0.34)
		var sh: float = 0.14 + float(i % 3) * 0.06
		_push_voxel_box(v, n, uv, idx, sx - 0.048, 0.0, sz - 0.048, sx + 0.048, sh * 0.55, sz + 0.048)
		_push_voxel_box(v, n, uv, idx, sx - 0.026, sh * 0.55, sz - 0.026, sx + 0.026, sh, sz + 0.026)
	return _finalize_indexed(v, n, uv, idx)


func _build_lightning_zig_bolt_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	# Oriented along -Z (0 .. -1) matching Godot forward convention
	var pts: Array[Vector3] = [
		Vector3(0.0, 0.0, 0.0),
		Vector3(0.14, 0.08, -0.16),
		Vector3(-0.16, -0.07, -0.33),
		Vector3(0.18, 0.11, -0.51),
		Vector3(-0.13, -0.09, -0.68),
		Vector3(0.11, 0.06, -0.84),
		Vector3(0.0, 0.0, -1.0),
	]
	for i: int in range(pts.size() - 1):
		_push_oriented_voxel_bar(v, n, uv, idx, pts[i], pts[i + 1], 0.040, 0.040)
		if i == 1 or i == 3 or i == 4:
			var side: float = -1.0 if (i % 2 == 0) else 1.0
			_push_oriented_voxel_bar(v, n, uv, idx, pts[i + 1], pts[i + 1] + Vector3(side * 0.28, -0.16, -0.12), 0.022, 0.022)
	return _finalize_indexed(v, n, uv, idx)


func _build_lightning_vitrified_scar_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	for arm: int in range(7):
		var ang: float = float(arm) / 7.0 * TAU + 0.2
		var mid := Vector3(cos(ang + 0.18) * 0.48, 0.018, sin(ang + 0.18) * 0.48)
		var endp := Vector3(cos(ang - 0.14) * 0.96, 0.012, sin(ang - 0.14) * 0.96)
		_push_oriented_voxel_bar(v, n, uv, idx, Vector3(0.0, 0.014, 0.0), mid, 0.036, 0.018)
		_push_oriented_voxel_bar(v, n, uv, idx, mid, endp, 0.024, 0.014)
	_push_voxel_box(v, n, uv, idx, -0.14, 0.0, -0.14, 0.14, 0.04, 0.14)
	return _finalize_indexed(v, n, uv, idx)


func _build_earth_crag_cluster_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	_push_voxel_box(v, n, uv, idx, -0.18, 0.0, -0.18, 0.18, 0.42, 0.18)
	_push_voxel_box(v, n, uv, idx, -0.13, 0.42, -0.13, 0.14, 0.76, 0.12)
	_push_voxel_box(v, n, uv, idx, -0.07, 0.76, -0.06, 0.08, 1.0, 0.07)
	_push_voxel_box(v, n, uv, idx, -0.30, 0.0, -0.08, -0.12, 0.52, 0.14)
	_push_voxel_box(v, n, uv, idx, 0.12, 0.0, -0.15, 0.29, 0.46, 0.09)
	_push_voxel_box(v, n, uv, idx, -0.10, 0.0, 0.13, 0.15, 0.36, 0.30)
	_push_voxel_box(v, n, uv, idx, -0.14, 0.0, -0.29, 0.09, 0.31, -0.12)
	return _finalize_indexed(v, n, uv, idx)


func _build_shadow_bone_spike_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	_push_voxel_box(v, n, uv, idx, -0.13, 0.0, -0.13, 0.13, 0.30, 0.13)
	_push_voxel_box(v, n, uv, idx, -0.10, 0.30, -0.09, 0.10, 0.62, 0.11)
	_push_voxel_box(v, n, uv, idx, -0.065, 0.62, -0.05, 0.065, 0.88, 0.09)
	_push_voxel_box(v, n, uv, idx, -0.032, 0.88, -0.02, 0.032, 1.06, 0.06)
	_push_voxel_box(v, n, uv, idx, -0.20, 0.18, -0.04, 0.20, 0.25, 0.04)
	return _finalize_indexed(v, n, uv, idx)


func _build_shadow_ash_patch_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	for i: int in range(14):
		var ang: float = float(i) * 2.15
		var r: float = 0.16 + fmod(float(i) * 0.618, 1.0) * 0.78
		var ax: float = cos(ang) * r; var az: float = sin(ang) * r
		_push_voxel_box(v, n, uv, idx, ax - 0.08, 0.0, az - 0.08, ax + 0.08, 0.024 + float(i % 3) * 0.012, az + 0.08)
	return _finalize_indexed(v, n, uv, idx)


func _build_holy_cross_seal_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	_push_voxel_box(v, n, uv, idx, -0.13, 0.0, -0.94, 0.13, 0.032, 0.94)
	_push_voxel_box(v, n, uv, idx, -0.78, 0.0, -0.13, 0.78, 0.032, 0.13)
	for i: int in range(12):
		var a0: float = float(i) / 12.0 * TAU; var a1: float = float(i + 1) / 12.0 * TAU
		_push_oriented_voxel_bar(v, n, uv, idx, Vector3(cos(a0) * 0.84, 0.02, sin(a0) * 0.84), Vector3(cos(a1) * 0.84, 0.02, sin(a1) * 0.84), 0.032, 0.018)
	return _finalize_indexed(v, n, uv, idx)


func _build_holy_feather_mote_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	for k: int in range(4):
		var a: float = float(k) * (TAU / 4.0)
		var ox: float = cos(a) * 0.78; var oz: float = sin(a) * 0.78
		_push_voxel_box(v, n, uv, idx, ox - 0.02, -0.14, oz - 0.016, ox + 0.02, 0.22, oz + 0.016)
		_push_voxel_box(v, n, uv, idx, ox - 0.08, -0.04, oz - 0.012, ox + 0.08, 0.16, oz + 0.012)
	return _finalize_indexed(v, n, uv, idx)


func _build_holy_fluted_column_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	_push_voxel_box(v, n, uv, idx, -0.28, 0.0, -0.28, 0.28, 1.0, 0.28)
	_push_voxel_box(v, n, uv, idx, -0.44, 0.02, -0.14, 0.44, 0.96, 0.14)
	_push_voxel_box(v, n, uv, idx, -0.14, 0.02, -0.44, 0.14, 0.96, 0.44)
	return _finalize_indexed(v, n, uv, idx)


func _build_nature_thorn_vine_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	for i: int in range(10):
		var f0: float = float(i) / 10.0; var f1: float = float(i + 1) / 10.0
		var a0: float = f0 * PI * 2.6; var a1: float = f1 * PI * 2.6
		var r0: float = 0.26 * (1.0 - f0 * 0.55); var r1: float = 0.26 * (1.0 - f1 * 0.55)
		var p0 := Vector3(cos(a0) * r0, f0, sin(a0) * r0)
		var p1 := Vector3(cos(a1) * r1, f1, sin(a1) * r1)
		_push_oriented_voxel_bar(v, n, uv, idx, p0, p1, 0.046 * (1.0 - f0 * 0.35), 0.046 * (1.0 - f0 * 0.35))
		if i % 2 == 1:
			_push_voxel_box(v, n, uv, idx, p1.x - 0.075, p1.y - 0.025, p1.z - 0.025, p1.x + 0.075, p1.y + 0.035, p1.z + 0.025)
	return _finalize_indexed(v, n, uv, idx)


func _build_nature_moss_patch_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	for i: int in range(6):
		var ang: float = float(i) / 6.0 * TAU
		_push_oriented_voxel_bar(v, n, uv, idx, Vector3(0.0, 0.02, 0.0), Vector3(cos(ang) * 0.92, 0.01, sin(ang) * 0.92), 0.040, 0.018)
		var mx: float = cos(ang + 0.32) * 0.54; var mz: float = sin(ang + 0.32) * 0.54
		_push_voxel_box(v, n, uv, idx, mx - 0.09, 0.0, mz - 0.09, mx + 0.09, 0.032, mz + 0.09)
	return _finalize_indexed(v, n, uv, idx)


func _build_arcane_astrolabe_ring_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	for i: int in range(8):
		var ang: float = float(i) / 8.0 * TAU; var nang: float = float(i + 1) / 8.0 * TAU
		var cx: float = cos(ang) * 0.88; var cz: float = sin(ang) * 0.88
		var cy: float = (1.0 if (i % 2 == 0) else -1.0) * 0.06
		_push_voxel_box(v, n, uv, idx, cx - 0.075, cy - 0.075, cz - 0.075, cx + 0.075, cy + 0.075, cz + 0.075)
		_push_voxel_box(v, n, uv, idx, cx - 0.042, cy - 0.13, cz - 0.042, cx + 0.042, cy + 0.13, cz + 0.042)
		_push_oriented_voxel_bar(v, n, uv, idx, Vector3(cx, cy, cz), Vector3(cos(nang) * 0.88, -cy, sin(nang) * 0.88), 0.024, 0.024)
	return _finalize_indexed(v, n, uv, idx)


func _build_arcane_star_residue_mesh() -> ArrayMesh:
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	for i: int in range(8):
		var ang: float = float(i) / 8.0 * TAU
		var r_tip: float = 0.96 if (i % 2 == 0) else 0.58
		_push_oriented_voxel_bar(v, n, uv, idx, Vector3(0.0, 0.018, 0.0), Vector3(cos(ang) * r_tip, 0.018, sin(ang) * r_tip), 0.030, 0.016)
	return _finalize_indexed(v, n, uv, idx)


func _build_voxel_smoke_mote_mesh() -> ArrayMesh:
	# Chamfered micro-voxel cloud / mana-mote cube for MultiMesh bank 3
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	_push_voxel_box(v, n, uv, idx, -0.44, -0.44, -0.44, 0.44, 0.44, 0.44)
	_push_voxel_box(v, n, uv, idx, -0.54, -0.26, -0.26, 0.54, 0.26, 0.26)
	_push_voxel_box(v, n, uv, idx, -0.26, -0.54, -0.26, 0.26, 0.54, 0.26)
	_push_voxel_box(v, n, uv, idx, -0.26, -0.26, -0.54, 0.26, 0.26, 0.54)
	return _finalize_indexed(v, n, uv, idx)


func _build_rune_cylinder_wall_mesh() -> ArrayMesh:
	# Open UV'd vertical cylinder for Stage 1 rising rune-light curtain around magic circles
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	var sides: int = 24
	for i: int in range(sides + 1):
		var uf: float = float(i) / float(sides)
		var ang: float = uf * TAU
		var ca: float = cos(ang); var sa: float = sin(ang)
		var nv := Vector3(ca, 0.0, sa)
		v.append(Vector3(ca, 0.0, sa)); n.append(nv); uv.append(Vector2(uf, 0.0))
		v.append(Vector3(ca * 1.04, 1.0, sa * 1.04)); n.append(nv); uv.append(Vector2(uf, 1.0))
	for i: int in range(sides):
		var a: int = i * 2
		idx.append(a); idx.append(a + 2); idx.append(a + 1)
		idx.append(a + 1); idx.append(a + 2); idx.append(a + 3)
	return _finalize_indexed(v, n, uv, idx)


func _build_hex_barrier_dome_mesh() -> ArrayMesh:
	# Faceted geodesic/octagonal hemisphere dome for spell_barrier
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	var segs: int = 12
	var rings: int = 4
	for r_i: int in range(rings + 1):
		var vf: float = float(r_i) / float(rings)
		var phi: float = vf * PI * 0.5
		var ring_r: float = cos(phi)
		var y: float = sin(phi)
		for s_i: int in range(segs + 1):
			var uf: float = float(s_i) / float(segs)
			var theta: float = uf * TAU
			var px: float = cos(theta) * ring_r
			var pz: float = sin(theta) * ring_r
			var p := Vector3(px, y, pz)
			v.append(p)
			n.append(p.normalized() if p.length_squared() > 1e-6 else Vector3.UP)
			uv.append(Vector2(uf, vf))
	var stride: int = segs + 1
	for r_i: int in range(rings):
		for s_i: int in range(segs):
			var a: int = r_i * stride + s_i
			idx.append(a); idx.append(a + 1); idx.append(a + stride)
			idx.append(a + 1); idx.append(a + stride + 1); idx.append(a + stride)
	return _finalize_indexed(v, n, uv, idx)


func _build_helical_beam_sheath_mesh() -> ArrayMesh:
	# Twin outer twisted helical ribbon strands wrapping around spell_beam / spell_pillar / thrust_lance
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	var segs: int = 24
	var turns: float = 2.5
	var ribbon_half_w: float = 0.14
	for strand: int in range(2):
		var base_idx: int = v.size()
		var phase: float = float(strand) * PI
		for i: int in range(segs + 1):
			var u: float = float(i) / float(segs)
			var ang: float = u * turns * TAU + phase
			var rad: float = 0.54 + 0.14 * sin(u * PI)
			var z: float = -u
			var cx: float = cos(ang) * rad
			var cy: float = sin(ang) * rad
			var tangent_x: float = -sin(ang) * ribbon_half_w
			var tangent_y: float = cos(ang) * ribbon_half_w
			var nv := Vector3(cos(ang), sin(ang), 0.0)
			v.append(Vector3(cx - tangent_x, cy - tangent_y, z)); n.append(nv); uv.append(Vector2(u, 0.0))
			v.append(Vector3(cx + tangent_x, cy + tangent_y, z)); n.append(nv); uv.append(Vector2(u, 1.0))
		for i: int in range(segs):
			var a: int = base_idx + i * 2
			idx.append(a); idx.append(a + 1); idx.append(a + 2)
			idx.append(a + 1); idx.append(a + 3); idx.append(a + 2)
	return _finalize_indexed(v, n, uv, idx)


func _build_billow_smoke_cluster_mesh() -> ArrayMesh:
	# Multi-lobe stepped micro-voxel Teardown smoke cloud cluster
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	_push_voxel_box(v, n, uv, idx, -0.34, -0.22, -0.34, 0.34, 0.34, 0.34)
	_push_voxel_box(v, n, uv, idx, -0.58, -0.18, -0.24, -0.16, 0.24, 0.26)
	_push_voxel_box(v, n, uv, idx, 0.16, -0.16, -0.26, 0.58, 0.26, 0.24)
	_push_voxel_box(v, n, uv, idx, -0.26, -0.16, 0.16, 0.26, 0.26, 0.56)
	_push_voxel_box(v, n, uv, idx, -0.24, -0.18, -0.56, 0.24, 0.24, -0.16)
	_push_voxel_box(v, n, uv, idx, -0.28, 0.26, -0.28, 0.28, 0.64, 0.28)
	_push_voxel_box(v, n, uv, idx, -0.44, 0.18, 0.08, -0.06, 0.50, 0.44)
	_push_voxel_box(v, n, uv, idx, 0.08, 0.20, -0.44, 0.44, 0.52, -0.06)
	_push_voxel_box(v, n, uv, idx, -0.16, 0.58, -0.16, 0.16, 0.84, 0.16)
	return _finalize_indexed(v, n, uv, idx)


func _build_water_swirl_ribbon_mesh() -> ArrayMesh:
	# Curved swirling hydro ribbon mesh for water_spell.gd and hydro surge
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	var segs: int = 22
	for arm: int in range(2):
		var base_idx: int = v.size()
		var phase: float = float(arm) * PI
		for i: int in range(segs + 1):
			var u: float = float(i) / float(segs)
			var ang: float = u * TAU * 1.45 + phase
			var r_in: float = 0.26 + u * 0.48
			var r_out: float = r_in + (0.16 + 0.18 * sin(u * PI))
			var y_lo: float = u * 0.52
			var y_hi: float = y_lo + 0.24 * sin(u * PI) + 0.06
			var ca: float = cos(ang); var sa: float = sin(ang)
			var nv := Vector3(ca, 0.55, sa).normalized()
			v.append(Vector3(ca * r_in, y_lo, sa * r_in)); n.append(nv); uv.append(Vector2(u, 0.0))
			v.append(Vector3(ca * r_out, y_hi, sa * r_out)); n.append(nv); uv.append(Vector2(u, 1.0))
		for i: int in range(segs):
			var a: int = base_idx + i * 2
			idx.append(a); idx.append(a + 1); idx.append(a + 2)
			idx.append(a + 1); idx.append(a + 3); idx.append(a + 2)
	return _finalize_indexed(v, n, uv, idx)


func _build_micro_flek_mesh() -> ArrayMesh:
	# Crisp tiny faceted micro-voxel particle cube for MultiMesh bank 4 ("micro_flek")
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	_push_voxel_box(v, n, uv, idx, -0.38, -0.38, -0.38, 0.38, 0.38, 0.38)
	return _finalize_indexed(v, n, uv, idx)


func _build_spiderweb_snare_mesh() -> ArrayMesh:
	# Radial 8-spoke micro-voxel spiderweb snare ring with 3 concentric silk loops
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	var spokes: int = 8
	for s: int in range(spokes):
		var a0: float = float(s) / float(spokes) * TAU
		var a1: float = float(s + 1) / float(spokes) * TAU
		var c0: float = cos(a0); var s0: float = sin(a0)
		var c1: float = cos(a1); var s1: float = sin(a1)
		_push_oriented_voxel_bar(v, n, uv, idx, Vector3(0.0, 0.03, 0.0), Vector3(c0 * 1.02, 0.02, s0 * 1.02), 0.022, 0.014)
		for ring_r: float in [0.32, 0.62, 0.90]:
			var sag: float = ring_r * 0.94
			var mid_a: float = (a0 + a1) * 0.5
			var p_start := Vector3(c0 * ring_r, 0.028, s0 * ring_r)
			var p_mid := Vector3(cos(mid_a) * sag, 0.022, sin(mid_a) * sag)
			var p_end := Vector3(c1 * ring_r, 0.028, s1 * ring_r)
			_push_oriented_voxel_bar(v, n, uv, idx, p_start, p_mid, 0.018, 0.012)
			_push_oriented_voxel_bar(v, n, uv, idx, p_mid, p_end, 0.018, 0.012)
	return _finalize_indexed(v, n, uv, idx)


func _build_venom_droplet_cluster_mesh() -> ArrayMesh:
	# Multi-lobe dripping micro-voxel acidic venom glob + satellite acid droplets
	var v := PackedVector3Array(); var n := PackedVector3Array(); var uv := PackedVector2Array(); var idx := PackedInt32Array()
	_push_voxel_box(v, n, uv, idx, -0.24, -0.20, -0.28, 0.24, 0.22, 0.24)
	_push_voxel_box(v, n, uv, idx, -0.14, -0.14, -0.48, 0.14, 0.14, -0.24)
	_push_voxel_box(v, n, uv, idx, -0.36, -0.10, -0.12, -0.16, 0.12, 0.14)
	_push_voxel_box(v, n, uv, idx, 0.16, -0.08, -0.14, 0.34, 0.14, 0.10)
	_push_voxel_box(v, n, uv, idx, -0.10, 0.18, -0.12, 0.12, 0.36, 0.10)
	_push_voxel_box(v, n, uv, idx, -0.08, -0.34, 0.08, 0.08, -0.16, 0.28)
	_push_voxel_box(v, n, uv, idx, 0.12, -0.24, 0.22, 0.24, -0.10, 0.38)
	return _finalize_indexed(v, n, uv, idx)
