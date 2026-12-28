class_name CombatVfxActors
extends Node3D

## Track 2B + 2C: Zero-GC Pooled Procedural 3D Weapon, MultiMesh Shard & 9-School Stylized Spell VFX.
## - Dedicated hard-edged cel GDShaders (seed_vfx_slash, seed_vfx_beam_bolt, seed_vfx_volume_cel,
##   seed_vfx_sigil, seed_hit_flash_overlay) with hitstop-synced u_local_time.
## - Zero ParticleProcessMaterial; zero external textures.
## - Multi-part sub-slot separation eliminates pinched rings and bow-tie donuts.
## - Includes hitspark_star, hex parry buckler, 3-bank MultiMeshInstance3D debris/shard/spark pool,
##   pooled 4-light OmniLight3D flash rig, and shared material_overlay target hit-flash helper.
## - Owned and torn down cleanly by VfxPool.shutdown() so active_rid_holders == 0.

const SLASH_SHADER_PATH: String = "res://shaders/seed_vfx_slash.gdshader"
const BEAM_BOLT_SHADER_PATH: String = "res://shaders/seed_vfx_beam_bolt.gdshader"
const VOLUME_CEL_SHADER_PATH: String = "res://shaders/seed_vfx_volume_cel.gdshader"
const SIGIL_SHADER_PATH: String = "res://shaders/seed_vfx_sigil.gdshader"
const HIT_FLASH_SHADER_PATH: String = "res://shaders/seed_hit_flash_overlay.gdshader"
const COMBAT_VFX_SHADER_PATH: String = "res://shaders/seed_combat_vfx.gdshader"

const DEFAULT_POOL_CAPACITY: int = 32
const MULTIMESH_BANK_CAPACITY: int = 96
const FLASH_LIGHT_CAPACITY: int = 4
const HIT_FLASH_SLOT_CAPACITY: int = 16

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
	"poison": "poison", "venom": "poison", "acid": "poison",
	"shadow": "shadow", "necrotic": "shadow", "umbral": "shadow", "void": "shadow",
	"holy": "holy", "radiant": "holy", "divine": "holy", "sacred": "holy",
	"martial": "martial", "steel": "martial", "physical": "martial",
	"parry": "parry",
}

const SCHOOL_PALETTES: Dictionary = {
	"fire": {
		"shadow": Color(0.16, 0.03, 0.02, 0.96),
		"outer": Color(0.98, 0.30, 0.04, 0.96),
		"core": Color(1.0, 0.94, 0.68, 1.0),
		"emission": 4.2,
		"scroll": 5.8,
	},
	"frost": {
		"shadow": Color(0.06, 0.24, 0.44, 0.95),
		"outer": Color(0.26, 0.80, 1.0, 0.94),
		"core": Color(0.94, 0.99, 1.0, 1.0),
		"emission": 3.5,
		"scroll": 3.6,
	},
	"lightning": {
		"shadow": Color(0.06, 0.16, 0.46, 0.96),
		"outer": Color(0.26, 0.72, 1.0, 0.98),
		"core": Color(0.96, 0.99, 1.0, 1.0),
		"emission": 5.4,
		"scroll": 11.5,
	},
	"water": {
		"shadow": Color(0.04, 0.22, 0.48, 0.96),
		"outer": Color(0.08, 0.56, 0.94, 0.94),
		"core": Color(0.92, 0.98, 1.0, 1.0),
		"emission": 2.4,
		"scroll": 4.2,
	},
	"arcane": {
		"shadow": Color(0.18, 0.06, 0.34, 0.95),
		"outer": Color(0.62, 0.24, 0.98, 0.96),
		"core": Color(0.98, 0.88, 1.0, 1.0),
		"emission": 4.0,
		"scroll": 5.0,
	},
	"earth": {
		"shadow": Color(0.18, 0.13, 0.09, 0.98),
		"outer": Color(0.56, 0.42, 0.24, 0.96),
		"core": Color(0.96, 0.86, 0.58, 1.0),
		"emission": 1.8,
		"scroll": 2.8,
	},
	"wind": {
		"shadow": Color(0.14, 0.34, 0.30, 0.90),
		"outer": Color(0.42, 0.88, 0.76, 0.92),
		"core": Color(0.92, 1.0, 0.96, 1.0),
		"emission": 2.6,
		"scroll": 7.6,
	},
	"nature": {
		"shadow": Color(0.06, 0.22, 0.09, 0.96),
		"outer": Color(0.18, 0.78, 0.38, 0.95),
		"core": Color(0.86, 1.0, 0.68, 1.0),
		"emission": 2.8,
		"scroll": 3.4,
	},
	"heal": {
		"shadow": Color(0.08, 0.32, 0.16, 0.94),
		"outer": Color(0.32, 0.90, 0.56, 0.94),
		"core": Color(0.96, 1.0, 0.84, 1.0),
		"emission": 3.4,
		"scroll": 2.8,
	},
	"poison": {
		"shadow": Color(0.10, 0.22, 0.04, 0.96),
		"outer": Color(0.40, 0.78, 0.12, 0.95),
		"core": Color(0.88, 1.0, 0.52, 1.0),
		"emission": 2.8,
		"scroll": 3.6,
	},
	"shadow": {
		"shadow": Color(0.043, 0.012, 0.078, 0.98),
		"outer": Color(0.16, 0.03, 0.28, 0.97),
		"core": Color(0.76, 0.30, 1.0, 1.0),
		"emission": 3.8,
		"scroll": 4.8,
	},
	"holy": {
		"shadow": Color(0.38, 0.24, 0.04, 0.95),
		"outer": Color(1.0, 0.78, 0.16, 0.96),
		"core": Color(1.0, 0.99, 0.86, 1.0),
		"emission": 4.6,
		"scroll": 4.0,
	},
	"martial": {
		"shadow": Color(0.12, 0.18, 0.28, 0.92),
		"outer": Color(0.68, 0.84, 0.98, 0.92),
		"core": Color(1.0, 0.98, 0.92, 1.0),
		"emission": 3.2,
		"scroll": 5.6,
	},
	"parry": {
		"shadow": Color(0.32, 0.18, 0.04, 0.94),
		"outer": Color(1.0, 0.76, 0.20, 0.96),
		"core": Color(1.0, 0.99, 0.86, 1.0),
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
var _mm_banks: Array[Dictionary] = [] # [chamfered_debris, faceted_shard, diamond_spark]
var _flash_lights: Array[Dictionary] = [] # 4 transient OmniLight3D nodes
var _hit_flash_slots: Array[Dictionary] = [] # 16 shared material_overlay slots

var _initialized: bool = false
var _is_shut_down: bool = false
var _spawn_seq: int = 0
var _active_count: int = 0
var _active_shard_count: int = 0
var _active_light_count: int = 0
var _active_flash_count: int = 0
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
	floor_y: float = -1000.0
) -> int:
	if not _initialized:
		initialize()
	var bank_idx: int = 0
	if bank_kind == "faceted_shard":
		bank_idx = 1
	elif bank_kind == "diamond_spark":
		bank_idx = 2
	if bank_idx >= _mm_banks.size():
		return 0

	var bank: Dictionary = _mm_banks[bank_idx]
	var alive_arr: PackedByteArray = bank["alive"] as PackedByteArray
	var pos_arr: PackedVector3Array = bank["pos"] as PackedVector3Array
	var vel_arr: PackedVector3Array = bank["vel"] as PackedVector3Array
	var rot_arr: PackedVector3Array = bank["rot"] as PackedVector3Array
	var ang_arr: PackedVector3Array = bank["ang_vel"] as PackedVector3Array
	var age_arr: PackedFloat32Array = bank["age"] as PackedFloat32Array
	var life_arr: PackedFloat32Array = bank["life"] as PackedFloat32Array
	var scale_arr: PackedFloat32Array = bank["scale"] as PackedFloat32Array
	var grav_arr: PackedFloat32Array = bank["gravity"] as PackedFloat32Array
	var floor_arr: PackedFloat32Array = bank["floor_y"] as PackedFloat32Array
	var col_arr: PackedColorArray = bank["color"] as PackedColorArray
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
		pos_arr[slot_i] = origin + Vector3(rx * 0.14, absf(ry) * 0.12, rz * 0.14)
		vel_arr[slot_i] = launch_dir * spd
		rot_arr[slot_i] = Vector3(_randf01() * TAU, _randf01() * TAU, _randf01() * TAU)
		ang_arr[slot_i] = Vector3(_randf_signed() * 9.0, _randf_signed() * 9.0, _randf_signed() * 9.0)
		age_arr[slot_i] = 0.0
		life_arr[slot_i] = maxf(0.08, lf)
		scale_arr[slot_i] = maxf(0.02, sc)
		grav_arr[slot_i] = gravity
		floor_arr[slot_i] = eff_floor
		col_arr[slot_i] = color
		if not was_alive:
			_active_shard_count += 1
		spawned += 1

	bank["alive"] = alive_arr
	bank["pos"] = pos_arr
	bank["vel"] = vel_arr
	bank["rot"] = rot_arr
	bank["ang_vel"] = ang_arr
	bank["age"] = age_arr
	bank["life"] = life_arr
	bank["scale"] = scale_arr
	bank["gravity"] = grav_arr
	bank["floor_y"] = floor_arr
	bank["color"] = col_arr
	bank["cursor"] = cursor
	var mmi: MultiMeshInstance3D = bank["node"] as MultiMeshInstance3D
	if mmi != null and is_instance_valid(mmi):
		mmi.visible = true
	_mm_banks[bank_idx] = bank
	return spawned


func spawn_flash_light(world_pos: Vector3, color: Color, energy: float = 3.2, radius: float = 6.5, duration_s: float = 0.18) -> void:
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

	if _active_count > 0:
		_step_actor_slots(dt)
	if _active_shard_count > 0:
		_step_multimesh_banks(dt)
	if _active_light_count > 0:
		_step_flash_lights(dt)
	if _active_flash_count > 0:
		_step_hit_flashes(dt)


func has_active_actors() -> bool:
	return _active_count > 0 or _active_shard_count > 0 or _active_light_count > 0 or _active_flash_count > 0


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


func get_actor_stats() -> Dictionary:
	var active_by_kind: Dictionary = {}
	for slot: Dictionary in _slots:
		if bool(slot.get("active", false)):
			var k: String = str(slot.get("actor_kind", ""))
			active_by_kind[k] = int(active_by_kind.get(k, 0)) + 1
	return {
		"initialized": _initialized,
		"pool_capacity": _slots.size(),
		"active_actors": _active_count,
		"active_shards": _active_shard_count,
		"active_lights": _active_light_count,
		"active_hit_flashes": _active_flash_count,
		"active_by_kind": active_by_kind,
		"supported_kinds": ACTOR_KINDS,
		"mesh_template_count": _mesh_templates.size(),
		"multimesh_banks": _mm_banks.size(),
		"active_rid_holders": get_active_rid_holder_count(),
	}


func shutdown() -> Dictionary:
	if _is_shut_down and _slots.is_empty() and _mm_banks.is_empty() and _flash_lights.is_empty() and _mesh_templates.is_empty() and _hit_flash_material == null:
		return {"active_rid_holders": 0, "active_actors": 0, "pool_capacity": 0}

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
			var core_xf := Transform3D(basis_now.scaled_local(core_sc), pos_now + (slot["core_offset"] as Vector3))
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
		var pos_arr: PackedVector3Array = bank["pos"] as PackedVector3Array
		var vel_arr: PackedVector3Array = bank["vel"] as PackedVector3Array
		var rot_arr: PackedVector3Array = bank["rot"] as PackedVector3Array
		var ang_arr: PackedVector3Array = bank["ang_vel"] as PackedVector3Array
		var age_arr: PackedFloat32Array = bank["age"] as PackedFloat32Array
		var life_arr: PackedFloat32Array = bank["life"] as PackedFloat32Array
		var scale_arr: PackedFloat32Array = bank["scale"] as PackedFloat32Array
		var grav_arr: PackedFloat32Array = bank["gravity"] as PackedFloat32Array
		var floor_arr: PackedFloat32Array = bank["floor_y"] as PackedFloat32Array
		var col_arr: PackedColorArray = bank["color"] as PackedColorArray
		var is_spark: bool = (bi == 2)
		var max_active_idx: int = -1
		var bank_live: int = 0

		for i: int in range(alive_arr.size()):
			if alive_arr[i] == 0:
				continue
			var next_age: float = age_arr[i] + dt
			if next_age >= life_arr[i]:
				alive_arr[i] = 0
				mm.set_instance_transform(i, hidden_xf)
				continue

			bank_live += 1
			max_active_idx = i
			age_arr[i] = next_age
			var vel: Vector3 = vel_arr[i]
			vel.y += grav_arr[i] * dt
			var pos: Vector3 = pos_arr[i] + vel * dt
			var fy: float = floor_arr[i]
			if pos.y < fy:
				pos.y = fy
				vel.y = absf(vel.y) * 0.42
				vel.x *= 0.72
				vel.z *= 0.72
			pos_arr[i] = pos
			vel_arr[i] = vel

			var t: float = clampf(next_age / maxf(life_arr[i], 0.01), 0.0, 1.0)
			var s_now: float = scale_arr[i] * (1.0 - t * 0.78)
			var b: Basis = Basis.IDENTITY
			if is_spark and vel.length_squared() > 0.04:
				var stretch: float = clampf(1.0 + vel.length() * 0.28, 1.0, 4.2)
				b = _basis_looking_along(vel.normalized()).scaled_local(Vector3(s_now * 0.55, s_now * 0.55, s_now * stretch))
			else:
				var r: Vector3 = rot_arr[i] + ang_arr[i] * dt
				rot_arr[i] = r
				b = Basis.from_euler(r).scaled_local(Vector3(s_now, s_now, s_now))

			mm.set_instance_transform(i, Transform3D(b, pos))
			var c: Color = col_arr[i]
			c.a = clampf(1.0 - t * t, 0.0, 1.0)
			mm.set_instance_color(i, c)

		mm.visible_instance_count = max_active_idx + 1 if max_active_idx >= 0 else 0
		mmi.visible = bank_live > 0
		bank["alive"] = alive_arr
		bank["pos"] = pos_arr
		bank["vel"] = vel_arr
		bank["rot"] = rot_arr
		bank["age"] = age_arr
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
		light.light_energy = float(fl["peak_energy"]) * rem * rem
		fl["elapsed"] = elapsed
		_flash_lights[i] = fl
		live += 1
	_active_light_count = live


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
		var pos := PackedVector3Array()
		pos.resize(MULTIMESH_BANK_CAPACITY)
		var vel := PackedVector3Array()
		vel.resize(MULTIMESH_BANK_CAPACITY)
		var rot := PackedVector3Array()
		rot.resize(MULTIMESH_BANK_CAPACITY)
		var ang_vel := PackedVector3Array()
		ang_vel.resize(MULTIMESH_BANK_CAPACITY)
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
		var col := PackedColorArray()
		col.resize(MULTIMESH_BANK_CAPACITY)

		_mm_banks.append({
			"name": bname,
			"node": mmi,
			"multimesh": mm,
			"mesh": bmesh,
			"material": mat,
			"cursor": 0,
			"alive": alive,
			"pos": pos,
			"vel": vel,
			"rot": rot,
			"ang_vel": ang_vel,
			"age": age,
			"life": life,
			"scale": scale_a,
			"gravity": grav,
			"floor_y": fy,
			"color": col,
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

func _configure_slash_mat(smat: ShaderMaterial, pass_mode: int, use_mesh_verts: int, wake: Color, body: Color, edge: Color, energy: float, arc_rad: float, r_in: float, r_out: float, helix: float, crown: float, scroll: float) -> void:
	smat.shader = _shader_slash if _shader_slash != null else _shader_legacy
	smat.set_shader_parameter("u_pass_mode", pass_mode)
	smat.set_shader_parameter("u_use_mesh_verts", use_mesh_verts)
	smat.set_shader_parameter("u_local_time", 0.0)
	smat.set_shader_parameter("u_progress", 0.0)
	smat.set_shader_parameter("u_fade_alpha", 1.0)
	smat.set_shader_parameter("u_wake_color", wake)
	smat.set_shader_parameter("u_body_color", body)
	smat.set_shader_parameter("u_edge_color", edge)
	smat.set_shader_parameter("u_emission_energy", energy)
	smat.set_shader_parameter("u_arc_span", arc_rad)
	smat.set_shader_parameter("u_inner_radius", r_in)
	smat.set_shader_parameter("u_outer_radius", r_out)
	smat.set_shader_parameter("u_helix_rise", helix)
	smat.set_shader_parameter("u_blade_crown", crown)
	smat.set_shader_parameter("u_scroll_speed", scroll)


func _configure_beam_mat(smat: ShaderMaterial, pass_mode: int, variant: int, wake: Color, body: Color, core: Color, energy: float, scroll: float, noise_sc: float = 10.0) -> void:
	smat.shader = _shader_beam_bolt if _shader_beam_bolt != null else _shader_legacy
	smat.set_shader_parameter("u_pass_mode", pass_mode)
	smat.set_shader_parameter("u_style_variant", variant)
	smat.set_shader_parameter("u_local_time", 0.0)
	smat.set_shader_parameter("u_progress", 0.0)
	smat.set_shader_parameter("u_fade_alpha", 1.0)
	smat.set_shader_parameter("u_wake_color", wake)
	smat.set_shader_parameter("u_body_color", body)
	smat.set_shader_parameter("u_core_color", core)
	smat.set_shader_parameter("u_emission_energy", energy)
	smat.set_shader_parameter("u_scroll_speed", scroll)
	smat.set_shader_parameter("u_noise_scale", noise_sc)


func _configure_volume_mat(smat: ShaderMaterial, vol_kind: int, shadow_c: Color, mid_c: Color, rim_c: Color, energy: float, scroll: float = 3.8, noise_sc: float = 5.5) -> void:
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


func _configure_sigil_mat(smat: ShaderMaterial, pass_mode: int, sigil_kind: int, wake: Color, core: Color, energy: float, spin: float = 2.0) -> void:
	smat.shader = _shader_sigil if _shader_sigil != null else _shader_legacy
	smat.set_shader_parameter("u_pass_mode", pass_mode)
	smat.set_shader_parameter("u_sigil_kind", sigil_kind)
	smat.set_shader_parameter("u_local_time", 0.0)
	smat.set_shader_parameter("u_progress", 0.0)
	smat.set_shader_parameter("u_fade_alpha", 1.0)
	smat.set_shader_parameter("u_wake_color", wake)
	smat.set_shader_parameter("u_core_color", core)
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

	var default_school: String = "parry" if kind == "parry_dome" else ("martial" if kind in ["slash_arc", "heavy_cleave", "overhead_slam", "thrust_lance", "dual_flurry_x", "shield_bash", "bow_trail", "bolt_streak", "hitspark_star"] else "arcane")
	var school_token: String = str(style_meta.get("element", style_meta.get("school", default_school)))
	var palette: Dictionary = resolve_school_palette(school_token)
	var norm_school: String = str(SCHOOL_ALIASES.get(school_token.strip_edges().to_lower(), default_school))

	var shadow_col: Color = palette["shadow"] as Color
	var outer_col: Color = style_meta.get("outer_color", palette["outer"]) as Color
	var core_col: Color = style_meta.get("core_color", palette["core"]) as Color
	var emission_energy: float = float(style_meta.get("emission_energy", palette["emission"]))
	var scale_mult: float = clampf(float(style_meta.get("scale", 1.0)), 0.15, 8.0)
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
	if kind in ["spell_sigil", "spell_pillar", "spell_zone", "spell_nova"]:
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
	var flash_energy: float = 3.0
	var flash_radius: float = 5.5

	match kind:
		"slash_arc":
			duration = 0.25
			var c_scale: float = 1.24 if combo_step == 3 else (1.06 if combo_step == 2 else 1.0)
			if not style_meta.has("roll_deg"):
				roll_deg = -16.0 if combo_step == 1 else (20.0 if combo_step == 2 else 0.0)
				base_basis = _basis_looking_along(safe_fwd) * Basis(Vector3.FORWARD, deg_to_rad(roll_deg))
			var arc_rad: float = deg_to_rad(float(style_meta.get("arc_deg", 142.0)))
			mesh_key = "slash_unit_strip"
			_configure_slash_mat(smat, 0, 0, shadow_col, outer_col, core_col, emission_energy, arc_rad, 0.48 * c_scale, 1.28 * c_scale, -0.18 if combo_step != 2 else 0.18, 0.06, scroll_speed)
			_configure_slash_mat(smat_c, 1, 0, shadow_col, outer_col, core_col, emission_energy * 1.4, arc_rad, 0.48 * c_scale, 1.28 * c_scale, -0.18 if combo_step != 2 else 0.18, 0.06, scroll_speed)
			mc.mesh = _mesh_templates["slash_unit_strip"] as ArrayMesh
			has_core = true
			scale_from = Vector3(radius, radius, radius)
			scale_to = Vector3(radius * 1.06, radius, radius * 1.06)
			core_scale_from = scale_from
			core_scale_to = scale_to
			spawn_shards("diamond_spark", safe_pos + safe_fwd * 0.9, 6, safe_fwd, core_col, Vector2(2.8, 6.2), Vector2(0.14, 0.28), 0.10, -8.5)

		"heavy_cleave":
			duration = 0.34
			if not style_meta.has("outer_color") and norm_school == "martial":
				outer_col = Color(0.98, 0.56, 0.12, 0.96)
			var arc_h: float = deg_to_rad(float(style_meta.get("arc_deg", 160.0)))
			mesh_key = "slash_unit_strip"
			_configure_slash_mat(smat, 0, 0, shadow_col, outer_col, core_col, emission_energy * 1.15, arc_h, 0.44, 1.58, -0.22, 0.08, scroll_speed * 1.1)
			_configure_slash_mat(smat_c, 1, 0, shadow_col, outer_col, core_col, emission_energy * 1.55, arc_h, 0.44, 1.58, -0.22, 0.08, scroll_speed * 1.1)
			mc.mesh = _mesh_templates["slash_unit_strip"] as ArrayMesh
			has_core = true
			scale_from = Vector3(radius, radius, radius)
			scale_to = Vector3(radius * 1.12, radius * 1.06, radius * 1.12)
			core_scale_from = scale_from
			core_scale_to = scale_to
			spawn_shards("diamond_spark", safe_pos + safe_fwd * 1.1, 10, safe_fwd, outer_col.lerp(core_col, 0.5), Vector2(3.4, 7.6), Vector2(0.18, 0.36), 0.12, -10.0)
			emit_flash_light = true

		"overhead_slam":
			duration = 0.44
			if not style_meta.has("outer_color") and norm_school == "martial":
				outer_col = Color(1.0, 0.54, 0.12, 0.96)
			mesh_key = "overhead_slam_arc"
			_configure_slash_mat(smat, 0, 1, shadow_col, outer_col, core_col, emission_energy * 1.1, 2.4, 0.45, 1.55, 0.0, 0.0, scroll_speed)
			_configure_slash_mat(smat_c, 1, 1, shadow_col, outer_col, core_col, emission_energy * 1.5, 2.4, 0.45, 1.55, 0.0, 0.0, scroll_speed)
			mc.mesh = _mesh_templates["overhead_slam_arc"] as ArrayMesh
			has_core = true
			scale_from = Vector3(radius * 0.90, radius * 0.95, radius * 0.90)
			scale_to = Vector3(radius * 1.18, radius * 1.08, radius * 1.18)
			core_scale_from = scale_from
			core_scale_to = scale_to
			# Separate properly UV'd polygonal ground crack ring sub-slot
			ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
			_configure_sigil_mat(smat_s, 0, 4, shadow_col, core_col, emission_energy * 0.95, 0.6)
			has_sub = true
			sub_pos = safe_pos + Vector3(safe_fwd.x, 0.0, safe_fwd.z).normalized() * (0.95 * radius)
			sub_basis = Basis.IDENTITY
			sub_scale_from = Vector3(radius * 0.55, 1.0, radius * 0.55)
			sub_scale_to = Vector3(radius * 1.75, 1.0, radius * 1.75)
			# Earth / hammer chamfered stone chunks!
			spawn_shards("chamfered_debris", sub_pos + Vector3(0.0, 0.15, 0.0), 10, Vector3.UP, Color(0.54, 0.45, 0.34, 1.0), Vector2(2.8, 6.4), Vector2(0.35, 0.72), 0.16, -14.5)
			spawn_shards("diamond_spark", sub_pos + Vector3(0.0, 0.25, 0.0), 8, Vector3.UP, core_col, Vector2(3.5, 8.0), Vector2(0.18, 0.36), 0.12, -9.0)
			emit_flash_light = true
			flash_energy = 4.2

		"thrust_lance":
			duration = 0.24
			var lance_len: float = maxf(1.0, float(style_meta.get("length", 2.9))) * scale_mult
			mesh_key = "thrust_lance_body"
			_configure_beam_mat(smat, 0, 2, shadow_col, outer_col, core_col, emission_energy * 1.1, 10.5)
			_configure_beam_mat(smat_c, 1, 2, shadow_col, outer_col, core_col, emission_energy * 1.5, 10.5)
			mc.mesh = _mesh_templates["thrust_lance_body"] as ArrayMesh
			has_core = true
			scale_from = Vector3(radius * 0.72, radius * 0.72, lance_len * 0.65)
			scale_to = Vector3(radius * 1.02, radius * 1.02, lance_len * 1.12)
			core_scale_from = scale_from * Vector3(0.65, 0.65, 1.02)
			core_scale_to = scale_to * Vector3(0.55, 0.55, 1.06)
			# Separate properly UV'd twin shock-collar sub-slot
			ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
			_configure_sigil_mat(smat_s, 0, 4, shadow_col, core_col, emission_energy, 0.0)
			has_sub = true
			sub_pos = safe_pos + safe_fwd * (lance_len * 0.32)
			sub_drift = safe_fwd * (lance_len * 0.38)
			sub_basis = base_basis * Basis(Vector3.RIGHT, PI * 0.5)
			sub_scale_from = Vector3(radius * 0.30, 1.0, radius * 0.30)
			sub_scale_to = Vector3(radius * 0.92, 1.0, radius * 0.92)
			spawn_shards("diamond_spark", safe_pos + safe_fwd * lance_len * 0.7, 6, safe_fwd, core_col, Vector2(3.6, 8.2), Vector2(0.12, 0.24), 0.10, -4.0)

		"dual_flurry_x":
			duration = 0.22
			if not style_meta.has("outer_color") and norm_school == "martial":
				outer_col = Color(0.50, 0.88, 1.0, 0.96)
			mesh_key = "dual_flurry_x"
			_configure_slash_mat(smat, 0, 1, shadow_col, outer_col, core_col, emission_energy * 1.15, 1.9, 0.48, 1.24, 0.0, 0.0, scroll_speed * 1.2)
			_configure_slash_mat(smat_c, 1, 1, shadow_col, outer_col, core_col, emission_energy * 1.6, 1.9, 0.48, 1.24, 0.0, 0.0, scroll_speed * 1.2)
			mc.mesh = _mesh_templates["dual_flurry_x"] as ArrayMesh
			has_core = true
			scale_from = Vector3(radius * 0.82, radius * 0.82, radius * 0.82)
			scale_to = Vector3(radius * 1.18, radius * 1.18, radius * 1.18)
			core_scale_from = scale_from
			core_scale_to = scale_to
			spawn_shards("diamond_spark", safe_pos + safe_fwd * 0.8, 8, safe_fwd, core_col, Vector2(3.4, 7.2), Vector2(0.12, 0.26), 0.09, -6.5)

		"parry_dome":
			# Curved directional hex-facet parry buckler + golden 4-point cross-star flash + expanding shock ring
			duration = 0.38
			mesh_key = "parry_buckler"
			_configure_sigil_mat(smat, 0, 2, shadow_col, core_col, emission_energy * 1.1, 1.8)
			scale_from = Vector3(radius * 0.72, radius * 0.72, radius * 0.72)
			scale_to = Vector3(radius * 1.16, radius * 1.16, radius * 0.96)
			# Golden 4-point cross-star flash
			mc.mesh = _mesh_templates["hitspark_star"] as ArrayMesh
			_configure_beam_mat(smat_c, 1, 2, outer_col, outer_col, Color(1.0, 0.99, 0.82, 1.0), 6.2, 6.0)
			has_core = true
			core_offset = safe_fwd * 0.14
			core_scale_from = Vector3(radius * 1.15, radius * 1.15, radius * 0.4)
			core_scale_to = Vector3(radius * 0.22, radius * 0.22, radius * 0.2)
			# Expanding shock ring around parry point
			ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
			_configure_sigil_mat(smat_s, 0, 4, outer_col, core_col, 4.8, 0.0)
			has_sub = true
			sub_pos = safe_pos
			sub_basis = base_basis * Basis(Vector3.RIGHT, PI * 0.5)
			sub_scale_from = Vector3(radius * 0.35, 1.0, radius * 0.35)
			sub_scale_to = Vector3(radius * 1.85, 1.0, radius * 1.85)
			spawn_shards("diamond_spark", safe_pos, 14, safe_fwd, Color(1.0, 0.90, 0.38, 1.0), Vector2(4.2, 9.6), Vector2(0.18, 0.36), 0.14, -7.0)
			emit_flash_light = true
			flash_energy = 5.0
			flash_radius = 7.0

		"hitspark_star":
			duration = 0.11
			mesh_key = "hitspark_star"
			_configure_beam_mat(smat, 1, 2, outer_col, outer_col, core_col, 6.4, 8.0)
			scale_from = Vector3(radius * 1.35, radius * 0.42, radius * 0.42)
			scale_to = Vector3(radius * 2.15, radius * 0.14, radius * 0.14)
			spawn_shards("diamond_spark", safe_pos, 8, safe_fwd, core_col, Vector2(3.6, 8.4), Vector2(0.10, 0.22), 0.11, -8.0)
			emit_flash_light = true
			flash_energy = 3.2
			flash_radius = 4.2

		"shield_bash":
			duration = 0.28
			if not style_meta.has("outer_color") and norm_school == "martial":
				outer_col = Color(0.96, 0.78, 0.28, 0.96)
			mesh_key = "parry_buckler"
			_configure_sigil_mat(smat, 0, 2, shadow_col, outer_col.lerp(core_col, 0.6), emission_energy, 1.4)
			scale_from = Vector3(radius * 0.85, radius * 0.85, radius * 0.85)
			scale_to = Vector3(radius * 1.35, radius * 1.18, radius * 1.25)
			moves_pos = true
			end_pos = safe_pos + safe_fwd * (0.95 * scale_mult)
			ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
			_configure_sigil_mat(smat_s, 0, 4, shadow_col, core_col, emission_energy, 0.0)
			has_sub = true
			sub_pos = safe_pos + safe_fwd * 0.4
			sub_drift = safe_fwd * 0.9
			sub_basis = base_basis * Basis(Vector3.RIGHT, PI * 0.5)
			sub_scale_from = Vector3(radius * 0.45, 1.0, radius * 0.45)
			sub_scale_to = Vector3(radius * 1.48, 1.0, radius * 1.48)

		"bow_trail":
			duration = 0.24
			var trail_len: float = clampf(target_delta.length() if has_target else float(style_meta.get("length", 6.5)), 1.2, 26.0)
			mesh_key = "streak_fins"
			_configure_beam_mat(smat, 0, 3, shadow_col, outer_col, core_col, emission_energy, 12.5)
			scale_from = Vector3(0.32 * scale_mult, 0.32 * scale_mult, trail_len)
			scale_to = Vector3(0.14 * scale_mult, 0.14 * scale_mult, trail_len)

		"bolt_streak":
			duration = 0.22
			var bolt_len: float = clampf(target_delta.length() if has_target else float(style_meta.get("length", 8.0)), 1.2, 32.0)
			if not style_meta.has("outer_color") and norm_school == "martial":
				outer_col = Color(1.0, 0.80, 0.30, 0.96)
			mesh_key = "streak_fins"
			_configure_beam_mat(smat, 0, 3, shadow_col, outer_col, core_col, emission_energy * 1.2, 14.0)
			scale_from = Vector3(0.36 * scale_mult, 0.36 * scale_mult, bolt_len)
			scale_to = Vector3(0.15 * scale_mult, 0.15 * scale_mult, bolt_len)
			# Separate shock collar sub-slot
			ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
			_configure_sigil_mat(smat_s, 0, 4, shadow_col, core_col, emission_energy, 0.0)
			has_sub = true
			sub_pos = safe_pos + safe_fwd * 0.45
			sub_basis = base_basis * Basis(Vector3.RIGHT, PI * 0.5)
			sub_scale_from = Vector3(0.24 * scale_mult, 1.0, 0.24 * scale_mult)
			sub_scale_to = Vector3(0.76 * scale_mult, 1.0, 0.76 * scale_mult)

		"spell_sigil":
			# Selective school-specific windup! NO generic rune circles under fire/water/earth/shadow/nature!
			duration = 0.62
			if norm_school == "arcane":
				mesh_key = "sigil_disc"
				_configure_sigil_mat(smat, 0, 0, shadow_col, core_col, emission_energy, 2.2)
				ms.mesh = _mesh_templates["arcane_astrolabe_ring"] as ArrayMesh
				_configure_volume_mat(smat_s, 5, shadow_col, outer_col, core_col, emission_energy * 0.9)
				has_sub = true
				sub_pos = safe_pos + Vector3(0.0, 0.18, 0.0)
				sub_basis = Basis.IDENTITY
				sub_scale_from = Vector3(radius * 0.55, radius * 0.55, radius * 0.55)
				sub_scale_to = Vector3(radius * 1.18, radius * 1.18, radius * 1.18)
				sub_spin_rps = 0.85
			elif norm_school == "holy":
				mesh_key = "sigil_disc"
				_configure_sigil_mat(smat, 0, 1, shadow_col, core_col, emission_energy, 0.8)
				ms.mesh = _mesh_templates["holy_cross_seal"] as ArrayMesh
				_configure_volume_mat(smat_s, 5, shadow_col, outer_col, core_col, emission_energy)
				has_sub = true
				sub_pos = safe_pos + Vector3(0.0, 0.08, 0.0)
				sub_scale_from = Vector3(radius * 0.65, 1.0, radius * 0.65)
				sub_scale_to = Vector3(radius * 1.24, 1.0, radius * 1.24)
				sub_spin_rps = 0.35
			elif norm_school == "frost":
				mesh_key = "sigil_disc"
				_configure_sigil_mat(smat, 0, 3, shadow_col, core_col, emission_energy, 1.6)
				ms.mesh = _mesh_templates["frost_snowflake"] as ArrayMesh
				_configure_volume_mat(smat_s, 5, shadow_col, outer_col, core_col, emission_energy * 0.85)
				has_sub = true
				sub_pos = safe_pos + Vector3(0.0, 0.08, 0.0)
				sub_scale_from = Vector3(radius * 0.45, 1.0, radius * 0.45)
				sub_scale_to = Vector3(radius * 1.15, 1.0, radius * 1.15)
				sub_spin_rps = 0.65
			elif norm_school == "fire":
				# Layered ember bed + licking flame curl instead of generic rune circle
				mesh_key = "fire_ember_bed"
				_configure_volume_mat(smat, 0, shadow_col, outer_col, core_col, emission_energy * 0.9)
				ms.mesh = _mesh_templates["flame_tongue"] as ArrayMesh
				_configure_volume_mat(smat_s, 0, shadow_col, outer_col, core_col, emission_energy * 1.1)
				has_sub = true
				sub_pos = safe_pos + Vector3(0.0, 0.08, 0.0)
				sub_drift = Vector3(0.0, 0.45, 0.0)
				sub_scale_from = Vector3(radius * 0.55, radius * 0.45, radius * 0.55)
				sub_scale_to = Vector3(radius * 0.95, radius * 1.25, radius * 0.95)
			elif norm_school == "earth":
				mesh_key = "sigil_disc"
				_configure_sigil_mat(smat, 0, 4, shadow_col, outer_col.lerp(core_col, 0.45), emission_energy * 0.8, 0.0)
				spawn_shards("chamfered_debris", safe_pos, 4, Vector3.UP, shadow_col.lerp(outer_col, 0.6), Vector2(1.4, 3.2), Vector2(0.28, 0.5), 0.10, -12.0)
			elif norm_school == "shadow":
				mesh_key = "shadow_ash_patch"
				_configure_volume_mat(smat, 4, Color(0.043, 0.012, 0.078, 0.98), outer_col, core_col, emission_energy)
			elif norm_school == "nature" or norm_school == "heal" or norm_school == "poison":
				mesh_key = "nature_moss_patch"
				_configure_volume_mat(smat, 5, shadow_col, outer_col, core_col, emission_energy * 0.75)
			elif norm_school == "water":
				mesh_key = "sigil_disc"
				_configure_sigil_mat(smat, 0, 4, shadow_col, core_col, emission_energy * 0.85, 0.5)
			elif norm_school == "lightning":
				mesh_key = "lightning_vitrified_scar"
				_configure_beam_mat(smat, 0, 1, shadow_col, outer_col, core_col, emission_energy, 8.0)
			else:
				mesh_key = "sigil_disc"
				_configure_sigil_mat(smat, 0, 0, shadow_col, core_col, emission_energy, 1.8)
			scale_from = Vector3(radius * 0.65, 1.0, radius * 0.65)
			scale_to = Vector3(radius * 1.24, 1.0, radius * 1.24)
			spin_rps = 0.42 if norm_school in ["arcane", "holy", "frost"] else 0.0

		"spell_orb", "spell_orb_faceted":
			var is_frost_spire: bool = (kind == "spell_orb_faceted" or norm_school == "frost")
			var is_water_wave: bool = (norm_school == "water")
			var is_fire_tongue: bool = (norm_school == "fire")
			duration = 0.48
			if is_frost_spire:
				mesh_key = "frost_hex_spire"
				_configure_volume_mat(smat, 5, shadow_col, outer_col, core_col, emission_energy * 1.05)
				scale_from = Vector3(radius * 0.55, radius * 0.65, radius * 0.85)
				scale_to = Vector3(radius * 0.92, radius * 1.25, radius * 1.15)
				ms.mesh = _mesh_templates["frost_rime_cluster"] as ArrayMesh
				_configure_volume_mat(smat_s, 5, shadow_col, outer_col, core_col, emission_energy * 0.85)
				has_sub = true
				sub_pos = safe_pos
				sub_drift = target_delta * 0.35 if has_target else Vector3.ZERO
				sub_scale_from = Vector3(radius * 0.45, 0.7, radius * 0.45)
				sub_scale_to = Vector3(radius * 1.1, 1.2, radius * 1.1)
				spawn_shards("faceted_shard", safe_pos, 10, safe_fwd, outer_col.lerp(core_col, 0.5), Vector2(3.0, 6.8), Vector2(0.28, 0.58), 0.14, -10.0)
			elif is_water_wave:
				# Cresting curved stylized water wave ribbon (NO soap balloon!)
				mesh_key = "water_crest_wave"
				_configure_volume_mat(smat, 2, shadow_col, outer_col, core_col, emission_energy * 0.75, 4.6)
				scale_from = Vector3(radius * 0.95, radius * 0.85, radius * 0.95)
				scale_to = Vector3(radius * 1.45, radius * 1.18, radius * 1.25)
				spawn_shards("faceted_shard", safe_pos + Vector3(0.0, 0.3, 0.0), 8, safe_fwd + Vector3.UP * 0.5, Color(0.56, 0.88, 1.0, 0.92), Vector2(2.6, 5.8), Vector2(0.26, 0.50), 0.09, -11.5)
			elif is_fire_tongue:
				mesh_key = "flame_tongue"
				_configure_volume_mat(smat, 0, shadow_col, outer_col, core_col, emission_energy * 1.15, 6.4)
				scale_from = Vector3(radius * 0.65, radius * 0.65, radius * 0.95)
				scale_to = Vector3(radius * 1.08, radius * 1.12, radius * 1.25)
				# Dark smoke curl trailing behind flame orb
				ms.mesh = _mesh_templates["smoke_curl"] as ArrayMesh
				_configure_volume_mat(smat_s, 1, Color(0.08, 0.07, 0.09, 0.90), Color(0.22, 0.20, 0.24, 0.85), Color(0.45, 0.42, 0.46, 0.90), 0.3, 3.0)
				has_sub = true
				sub_pos = safe_pos - safe_fwd * 0.35
				sub_drift = Vector3(0.0, 0.85, 0.0)
				sub_scale_from = Vector3(radius * 0.48, radius * 0.48, radius * 0.48)
				sub_scale_to = Vector3(radius * 1.15, radius * 1.25, radius * 1.15)
				emit_flash_light = true
				flash_energy = 3.8
			else:
				mesh_key = "arcane_astrolabe_ring" if norm_school == "arcane" else "cross_crystal"
				_configure_volume_mat(smat, 4 if norm_school == "shadow" else 5, shadow_col, outer_col, core_col, emission_energy)
				scale_from = Vector3(radius * 0.52, radius * 0.52, radius * 0.52)
				scale_to = Vector3(radius * 0.95, radius * 0.95, radius * 0.95)
				spin_rps = 1.6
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
			duration = 0.42
			var beam_len: float = clampf(target_delta.length() if has_target else float(style_meta.get("length", 12.0)), 1.0, 32.0)
			var beam_w: float = float(style_meta.get("width", 0.36)) * scale_mult
			mesh_key = "spell_beam"
			_configure_beam_mat(smat, 0, 0, shadow_col, outer_col, core_col, emission_energy, 9.5)
			_configure_beam_mat(smat_c, 1, 0, shadow_col, outer_col, core_col, emission_energy * 1.45, 9.5)
			mc.mesh = _mesh_templates["spell_beam"] as ArrayMesh
			has_core = true
			scale_from = Vector3(beam_w * 1.25, beam_w * 1.25, beam_len)
			scale_to = Vector3(beam_w * 0.52, beam_w * 0.52, beam_len)
			core_scale_from = Vector3(beam_w * 0.65, beam_w * 0.65, beam_len)
			core_scale_to = Vector3(beam_w * 0.26, beam_w * 0.26, beam_len)
			if norm_school == "arcane":
				ms.mesh = _mesh_templates["arcane_astrolabe_ring"] as ArrayMesh
				_configure_volume_mat(smat_s, 5, shadow_col, outer_col, core_col, emission_energy)
				has_sub = true
				sub_pos = safe_pos + safe_fwd * 0.8
				sub_basis = base_basis * Basis(Vector3.RIGHT, PI * 0.5)
				sub_scale_from = Vector3(0.55 * scale_mult, 0.55 * scale_mult, 0.55 * scale_mult)
				sub_scale_to = Vector3(1.15 * scale_mult, 1.15 * scale_mult, 1.15 * scale_mult)
				sub_spin_rps = 2.0
			emit_flash_light = true

		"spell_lightning_chain":
			duration = 0.30
			var chain_len: float = clampf(target_delta.length() if has_target else float(style_meta.get("length", 10.0)), 0.8, 28.0)
			var chain_w: float = float(style_meta.get("width", 0.52)) * scale_mult
			mesh_key = "lightning_zig_bolt"
			_configure_beam_mat(smat, 0, 1, shadow_col, outer_col, core_col, emission_energy * 1.2, 14.0, 12.0)
			_configure_beam_mat(smat_c, 1, 1, shadow_col, outer_col, core_col, emission_energy * 1.6, 14.0, 12.0)
			mc.mesh = _mesh_templates["lightning_zig_bolt"] as ArrayMesh
			has_core = true
			scale_from = Vector3(chain_w, chain_w, chain_len)
			scale_to = Vector3(chain_w * 0.68, chain_w * 0.68, chain_len)
			core_scale_from = Vector3(chain_w * 0.55, chain_w * 0.55, chain_len)
			core_scale_to = Vector3(chain_w * 0.32, chain_w * 0.32, chain_len)
			# Vitrified ground scar crack at target endpoint
			ms.mesh = _mesh_templates["lightning_vitrified_scar"] as ArrayMesh
			_configure_beam_mat(smat_s, 0, 1, shadow_col, outer_col, core_col, emission_energy * 0.9, 6.0)
			has_sub = true
			sub_pos = end_pos if has_target else (safe_pos + safe_fwd * chain_len)
			sub_pos.y = safe_pos.y - 0.85 if not has_target else (target_pos.y - 0.5)
			sub_scale_from = Vector3(0.45 * scale_mult, 1.0, 0.45 * scale_mult)
			sub_scale_to = Vector3(1.25 * scale_mult, 1.0, 1.25 * scale_mult)
			spawn_shards("diamond_spark", sub_pos + Vector3(0.0, 0.4, 0.0), 12, Vector3.UP, core_col, Vector2(4.2, 10.5), Vector2(0.12, 0.28), 0.12, -4.0)
			emit_flash_light = true
			flash_energy = 5.4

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
				_configure_volume_mat(smat, 2, shadow_col, outer_col, core_col, emission_energy * 0.85, 5.2)
				scale_from = Vector3(cone_w * 0.55, cone_w * 0.45, cone_len * 0.40)
				scale_to = Vector3(cone_w * 1.15, cone_w * 0.85, cone_len * 0.90)
			else:
				mesh_key = "flame_tongue" if norm_school == "fire" else "spell_cone"
				_configure_volume_mat(smat, 0 if norm_school == "fire" else 5, shadow_col, outer_col, core_col, emission_energy, 6.2)
				scale_from = Vector3(cone_w * 0.45, cone_w * 0.45, cone_len * 0.45)
				scale_to = Vector3(cone_w * 1.05, cone_w * 0.92, cone_len * 1.02)

		"spell_nova":
			duration = 0.52
			var nova_r: float = float(style_meta.get("radius", 3.2)) * scale_mult
			if norm_school == "shadow":
				# Ink-black void crescent tendrils + stepped bone spikes (NO lavender soap bubble!)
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
				spawn_shards("faceted_shard", safe_pos + Vector3(0.0, 0.4, 0.0), 10, Vector3.UP, Color(0.10, 0.02, 0.18, 0.98), Vector2(2.6, 5.8), Vector2(0.32, 0.65), 0.14, -9.0)
			elif norm_school == "fire":
				mesh_key = "flame_tongue"
				_configure_volume_mat(smat, 0, shadow_col, outer_col, core_col, emission_energy * 1.2, 6.8)
				scale_from = Vector3(nova_r * 0.38, nova_r * 0.32, nova_r * 0.38)
				scale_to = Vector3(nova_r * 1.12, nova_r * 1.18, nova_r * 1.12)
				ms.mesh = _mesh_templates["smoke_curl"] as ArrayMesh
				_configure_volume_mat(smat_s, 1, Color(0.08, 0.07, 0.08, 0.92), Color(0.24, 0.21, 0.24, 0.88), Color(0.55, 0.44, 0.36, 0.90), 0.35, 3.2)
				has_sub = true
				sub_pos = safe_pos + Vector3(0.0, 0.5, 0.0)
				sub_drift = Vector3(0.0, 1.4, 0.0)
				sub_scale_from = Vector3(nova_r * 0.35, nova_r * 0.28, nova_r * 0.35)
				sub_scale_to = Vector3(nova_r * 0.95, nova_r * 0.92, nova_r * 0.95)
				spawn_shards("diamond_spark", safe_pos + Vector3(0.0, 0.3, 0.0), 16, Vector3.UP, core_col, Vector2(3.8, 9.0), Vector2(0.28, 0.60), 0.13, -6.5)
				emit_flash_light = true
				flash_energy = 4.6
			elif norm_school == "frost":
				mesh_key = "frost_hex_spire"
				_configure_volume_mat(smat, 5, shadow_col, outer_col, core_col, emission_energy)
				scale_from = Vector3(nova_r * 0.42, 0.18, nova_r * 0.42)
				scale_to = Vector3(nova_r * 0.72, nova_r * 0.92, nova_r * 0.72)
				ms.mesh = _mesh_templates["frost_rime_cluster"] as ArrayMesh
				_configure_volume_mat(smat_s, 5, shadow_col, outer_col, core_col, emission_energy * 0.8)
				has_sub = true
				sub_pos = safe_pos
				sub_scale_from = Vector3(nova_r * 0.45, 0.5, nova_r * 0.45)
				sub_scale_to = Vector3(nova_r * 1.15, 1.0, nova_r * 1.15)
				spawn_shards("faceted_shard", safe_pos + Vector3(0.0, 0.4, 0.0), 14, Vector3.UP, core_col, Vector2(3.2, 7.6), Vector2(0.32, 0.62), 0.15, -11.0)
			elif norm_school == "arcane":
				mesh_key = "arcane_star_residue"
				_configure_volume_mat(smat, 5, shadow_col, outer_col, core_col, emission_energy)
				scale_from = Vector3(nova_r * 0.35, 1.0, nova_r * 0.35)
				scale_to = Vector3(nova_r * 1.18, 1.0, nova_r * 1.18)
				spin_rps = 0.8
				ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_s, 0, 0, shadow_col, core_col, emission_energy, 1.8)
				has_sub = true
				sub_pos = safe_pos + Vector3(0.0, 0.1, 0.0)
				sub_scale_from = Vector3(nova_r * 0.42, 1.0, nova_r * 0.42)
				sub_scale_to = Vector3(nova_r * 1.24, 1.0, nova_r * 1.24)
				spawn_shards("faceted_shard", safe_pos + Vector3(0.0, 0.5, 0.0), 12, Vector3.UP, core_col, Vector2(3.4, 7.4), Vector2(0.28, 0.54), 0.12, -5.0)
			elif norm_school == "water":
				mesh_key = "water_crest_wave"
				_configure_volume_mat(smat, 2, shadow_col, outer_col, core_col, emission_energy * 0.85, 4.8)
				scale_from = Vector3(nova_r * 0.45, nova_r * 0.35, nova_r * 0.45)
				scale_to = Vector3(nova_r * 1.15, nova_r * 0.72, nova_r * 1.15)
				spawn_shards("faceted_shard", safe_pos + Vector3(0.0, 0.3, 0.0), 12, Vector3.UP, Color(0.62, 0.90, 1.0, 0.92), Vector2(2.8, 6.2), Vector2(0.28, 0.55), 0.09, -12.0)
			else:
				mesh_key = "holy_cross_seal" if norm_school == "holy" else "earth_crag_cluster"
				_configure_volume_mat(smat, 5, shadow_col, outer_col, core_col, emission_energy)
				scale_from = Vector3(nova_r * 0.45, nova_r * 0.40, nova_r * 0.45)
				scale_to = Vector3(nova_r * 1.12, nova_r * 0.92, nova_r * 1.12)
				if norm_school == "holy":
					spawn_shards("diamond_spark", safe_pos + Vector3(0.0, 0.5, 0.0), 12, Vector3.UP, core_col, Vector2(1.8, 4.2), Vector2(0.45, 0.95), 0.12, 1.4)
					emit_flash_light = true

		"spell_pillar":
			duration = 0.76
			var pil_r: float = float(style_meta.get("radius", 1.35)) * scale_mult
			var pil_h: float = float(style_meta.get("height", 8.0)) * scale_mult
			if norm_school == "earth":
				mesh_key = "earth_crag_cluster"
				_configure_volume_mat(smat, 5, shadow_col, outer_col, core_col, emission_energy * 0.75)
				scale_from = Vector3(pil_r * 0.65, 0.15, pil_r * 0.65)
				scale_to = Vector3(pil_r * 1.25, pil_h * 0.36, pil_r * 1.25)
				ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_s, 0, 4, shadow_col, core_col, emission_energy, 0.0)
				has_sub = true
				sub_pos = safe_pos + Vector3(0.0, 0.06, 0.0)
				sub_scale_from = Vector3(pil_r * 0.75, 1.0, pil_r * 0.75)
				sub_scale_to = Vector3(pil_r * 1.85, 1.0, pil_r * 1.85)
				spawn_shards("chamfered_debris", safe_pos + Vector3(0.0, 0.2, 0.0), 14, Vector3.UP, shadow_col.lerp(outer_col, 0.65), Vector2(3.6, 8.0), Vector2(0.38, 0.82), 0.18, -14.5)
			else:
				# Holy / default fluted judgment light spear + separate base seal
				mesh_key = "holy_fluted_column"
				_configure_volume_mat(smat, 5, shadow_col, outer_col, core_col, emission_energy * 1.15, -4.8)
				scale_from = Vector3(pil_r * 0.42, pil_h * 1.08, pil_r * 0.42)
				scale_to = Vector3(pil_r * 0.92, pil_h * 0.95, pil_r * 0.92)
				spin_rps = 0.65
				ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_s, 0, 1 if norm_school == "holy" else 4, shadow_col, core_col, emission_energy, 0.5)
				has_sub = true
				sub_pos = safe_pos + Vector3(0.0, 0.06, 0.0)
				sub_scale_from = Vector3(pil_r * 0.75, 1.0, pil_r * 0.75)
				sub_scale_to = Vector3(pil_r * 1.65, 1.0, pil_r * 1.65)
				if norm_school == "holy":
					ms2.mesh = _mesh_templates["holy_feather_mote"] as ArrayMesh
					_configure_volume_mat(smat_s2, 5, outer_col, core_col, Color.WHITE, emission_energy)
					has_sub2 = true
					sub2_pos = safe_pos + Vector3(0.0, 0.6, 0.0)
					sub2_drift = Vector3(0.0, 2.8, 0.0)
					sub2_scale_from = Vector3(pil_r * 0.75, pil_r * 0.75, pil_r * 0.75)
					sub2_scale_to = Vector3(pil_r * 1.05, pil_r * 1.05, pil_r * 1.05)
					sub2_spin_rps = 1.2
					spawn_shards("diamond_spark", safe_pos + Vector3(0.0, 0.8, 0.0), 12, Vector3.UP, core_col, Vector2(1.4, 3.6), Vector2(0.50, 1.0), 0.12, 1.6)
				emit_flash_light = true
				flash_energy = 4.5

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
				spawn_shards("diamond_spark", safe_pos + Vector3(0.0, 0.4, 0.0), 10, Vector3.UP, core_col, Vector2(1.2, 3.0), Vector2(0.55, 1.1), 0.11, 0.8)
			elif norm_school == "fire":
				mesh_key = "fire_ember_bed"
				_configure_volume_mat(smat, 0, shadow_col, outer_col, core_col, emission_energy)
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
				_configure_sigil_mat(smat, 0, 4, shadow_col, core_col, emission_energy * 0.85, 0.4)
			elif norm_school == "earth":
				mesh_key = "earth_crag_cluster"
				_configure_volume_mat(smat, 5, shadow_col, outer_col, core_col, emission_energy * 0.72)
				ms.mesh = _mesh_templates["sigil_disc"] as ArrayMesh
				_configure_sigil_mat(smat_s, 0, 4, shadow_col, core_col, emission_energy, 0.0)
				has_sub = true
				sub_pos = safe_pos + Vector3(0.0, 0.06, 0.0)
				sub_scale_from = Vector3(zone_r * 0.65, 1.0, zone_r * 0.65)
				sub_scale_to = Vector3(zone_r * 1.15, 1.0, zone_r * 1.15)
			else:
				mesh_key = "sigil_disc"
				_configure_sigil_mat(smat, 0, 1 if norm_school == "holy" else 0, shadow_col, core_col, emission_energy, 0.6)
			scale_from = Vector3(zone_r * 0.72, 1.0, zone_r * 0.72)
			scale_to = Vector3(zone_r * 1.05, 1.0, zone_r * 1.05)

	if style_meta.has("duration_s"):
		duration = clampf(float(style_meta["duration_s"]), 0.08, 12.0)

	if emit_flash_light:
		spawn_flash_light(safe_pos, outer_col.lerp(core_col, 0.45), flash_energy, flash_radius, minf(duration, 0.24))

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
