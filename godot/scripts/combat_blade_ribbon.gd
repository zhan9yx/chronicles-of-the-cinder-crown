class_name CombatBladeRibbon
extends Node3D

## Track 2B + Track 14: Zero-GC pooled world-space weapon blade ribbon trail (Godot 4.7 Forward+).
## Pattern adapted from OBKF/Godot-Trail-System / EDGEFLUX Lite:
## - Fixed pool of 6 emitters x 24 Catmull-Rom-smoothed quad segments with crisp hilt->tip & tail->head taper.
## - Pre-allocated PackedVector3Array / PackedVector2Array / PackedFloat32Array buffers.
## - Dual-layer rendering: cel-quantized wake backing (u_pass_mode = 0) and
##   additive-equivalent HDR razor outer 12% edge (u_pass_mode = 1).
## - Supports weapon archetypes (0=agile SAO, 1=heavy molten cleave, 2=helical thrust, 3=arrow wake)
##   plus u_ink_color, u_spark_density, and optional fast-tip spark callback (zero node/RID allocs).
## - Driven strictly by hitstop-scaled fx_dt / u_local_time.
## - Idempotent shutdown() guarantees active_rid_holders == 0.

const BLADE_RIBBON_SHADER_PATH: String = "res://shaders/seed_blade_ribbon.gdshader"
const DEFAULT_EMITTER_CAPACITY: int = 6
const MAX_RAW_SAMPLES: int = 12
const RIBBON_SEGMENTS: int = 24
const VERT_COUNT: int = (RIBBON_SEGMENTS + 1) * 2
const SAMPLE_LIFETIME_S: float = 0.22
const MIN_SAMPLE_DIST_SQ: float = 0.0004
const TIP_SPARK_MIN_STEP_SQ: float = 0.0196

const TIER_LABELS: Dictionary = {
	1: "MUNDANE",
	2: "MARTIAL",
	3: "SPELL",
}

const WEAPON_STYLE_INDEX: Dictionary = {
	"agile": 0,
	"sao": 0,
	"sword": 0,
	"1h_sword": 0,
	"dagger": 0,
	"dagger_dual": 0,
	"slash_arc": 0,
	"dual_flurry_x": 0,
	"heavy": 1,
	"molten": 1,
	"cleave": 1,
	"heavy_cleave": 1,
	"overhead_slam": 1,
	"2h_greatsword": 1,
	"2h_hammer": 1,
	"1h_axe": 1,
	"1h_mace": 1,
	"thrust": 2,
	"helical": 2,
	"spear": 2,
	"lance": 2,
	"polearm_spear": 2,
	"thrust_lance": 2,
	"arrow": 3,
	"wake": 3,
	"bow": 3,
	"bow_ranged": 3,
	"bow_trail": 3,
	"crossbow": 3,
	"bolt": 3,
	"bolt_streak": 3,
}

@export var emitter_capacity: int = DEFAULT_EMITTER_CAPACITY

var _ribbon_shader: Shader = null
var _emitters: Array[Dictionary] = []
var _initialized: bool = false
var _is_shut_down: bool = false
var _active_count: int = 0
var _seq: int = 0
var _can_update_vertex_region: bool = true
var _tip_spark_callback: Callable = Callable()


func _exit_tree() -> void:
	shutdown()


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE:
		shutdown()


func initialize(capacity: int = -1) -> void:
	if _initialized:
		return
	_is_shut_down = false
	if capacity > 0:
		emitter_capacity = capacity
	_can_update_vertex_region = DisplayServer.get_name() != "headless"
	_ensure_shader_loaded()
	_allocate_emitters(maxi(emitter_capacity, 2))
	_initialized = true


func set_tip_spark_callback(cb: Callable) -> void:
	_tip_spark_callback = cb


static func resolve_vfx_tier(meta: Dictionary, default_tier: int = 2) -> int:
	var has_explicit: bool = meta.has("vfx_tier") or meta.has("tier")
	if not has_explicit:
		var mat_tok: String = str(meta.get("weapon_material", meta.get("impact_material", ""))).strip_edges().to_lower()
		if mat_tok in ["wood", "plain_steel", "mundane", "iron"]:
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


static func resolve_weapon_style_index(style_val: Variant) -> int:
	if style_val is int:
		return clampi(int(style_val), 0, 3)
	var key: String = str(style_val).strip_edges().to_lower()
	if WEAPON_STYLE_INDEX.has(key):
		return int(WEAPON_STYLE_INDEX[key])
	if key.contains("heavy") or key.contains("hammer") or key.contains("greatsword") or key.contains("cleave") or key.contains("axe"):
		return 1
	if key.contains("thrust") or key.contains("spear") or key.contains("lance") or key.contains("polearm"):
		return 2
	if key.contains("arrow") or key.contains("bow") or key.contains("bolt"):
		return 3
	return 0


func push_blade_sample(
	emitter_id: String,
	hilt_pos: Vector3,
	tip_pos: Vector3,
	style_meta: Dictionary = {}
) -> Dictionary:
	if not hilt_pos.is_finite() or not tip_pos.is_finite():
		return {"ok": false, "reason": "non_finite_blade_segment"}
	if hilt_pos.distance_squared_to(tip_pos) < 0.0009:
		return {"ok": false, "reason": "degenerate_blade_segment"}
	if not _initialized:
		initialize()

	var idx: int = _find_or_acquire_emitter(emitter_id)
	var em: Dictionary = _emitters[idx]
	var was_active: bool = bool(em["active"])
	var raw_hilts: PackedVector3Array = em["raw_hilts"] as PackedVector3Array
	var raw_tips: PackedVector3Array = em["raw_tips"] as PackedVector3Array
	var raw_ages: PackedFloat32Array = em["raw_ages"] as PackedFloat32Array
	var count: int = int(em["sample_count"])
	var prev_tip: Vector3 = raw_tips[count - 1] if count > 0 else tip_pos
	var tip_step_sq: float = prev_tip.distance_squared_to(tip_pos) if count > 0 else 0.0

	if count > 0:
		var last_idx: int = count - 1
		var tip_move_sq: float = raw_tips[last_idx].distance_squared_to(tip_pos)
		var hilt_move_sq: float = raw_hilts[last_idx].distance_squared_to(hilt_pos)
		if tip_move_sq < MIN_SAMPLE_DIST_SQ and hilt_move_sq < MIN_SAMPLE_DIST_SQ:
			raw_hilts[last_idx] = hilt_pos
			raw_tips[last_idx] = tip_pos
			raw_ages[last_idx] = 0.0
			em["raw_hilts"] = raw_hilts
			em["raw_tips"] = raw_tips
			em["raw_ages"] = raw_ages
			em["emitting"] = true
			_emitters[idx] = em
			return {
				"ok": true,
				"emitter_index": idx,
				"sample_count": count,
				"deduped": true,
				"weapon_style": int(em.get("weapon_style", 0)),
				"vfx_tier": int(em.get("vfx_tier", 2)),
				"edge_visible": int(em.get("vfx_tier", 2)) >= 2 and count >= 2,
			}

	if count < MAX_RAW_SAMPLES:
		raw_hilts[count] = hilt_pos
		raw_tips[count] = tip_pos
		raw_ages[count] = 0.0
		count += 1
	else:
		# Shift left in place (zero allocation ring buffer)
		for k: int in range(MAX_RAW_SAMPLES - 1):
			raw_hilts[k] = raw_hilts[k + 1]
			raw_tips[k] = raw_tips[k + 1]
			raw_ages[k] = raw_ages[k + 1]
		raw_hilts[MAX_RAW_SAMPLES - 1] = hilt_pos
		raw_tips[MAX_RAW_SAMPLES - 1] = tip_pos
		raw_ages[MAX_RAW_SAMPLES - 1] = 0.0

	var weapon_style_idx: int = resolve_weapon_style_index(style_meta.get("weapon_style", style_meta.get("style_id", 0)))
	var vfx_tier: int = resolve_vfx_tier(style_meta, 2)
	var weapon_material: String = str(style_meta.get("weapon_material", "steel")).strip_edges().to_lower()
	if weapon_material.is_empty():
		weapon_material = "steel"
	var default_wake: Color = Color(0.10, 0.16, 0.24, 0.92)
	var default_body: Color = Color(0.56, 0.80, 0.98, 0.96)
	var default_edge: Color = Color(1.0, 0.98, 0.92, 1.0)
	var default_ink: Color = Color(0.05, 0.06, 0.12, 1.0)
	var default_spark_density: float = 0.65
	var default_energy: float = 3.8 if weapon_style_idx == 1 else 3.6
	if vfx_tier == 1:
		# Tier 0/1 MUNDANE: narrow low-alpha pale-silver/dust-grey or dry wood arc, NEVER neon
		if weapon_material in ["wood", "club", "shield", "staff"]:
			default_wake = Color(0.46, 0.41, 0.35, 0.18)
			default_body = Color(0.68, 0.63, 0.54, 0.24)
			default_edge = Color(0.80, 0.76, 0.68, 0.30)
			default_ink = Color(0.28, 0.24, 0.20, 0.24)
			default_spark_density = 0.0
			default_energy = 0.48
		else:
			default_wake = Color(0.44, 0.48, 0.54, 0.20)
			default_body = Color(0.74, 0.78, 0.84, 0.28)
			default_edge = Color(0.90, 0.93, 0.96, 0.40)
			default_ink = Color(0.24, 0.27, 0.32, 0.30)
			default_spark_density = 0.14
			default_energy = 0.60
	elif weapon_style_idx == 1:
		default_wake = Color(0.22, 0.05, 0.04, 0.95)
		default_body = Color(0.96, 0.42, 0.12, 0.96)
		default_edge = Color(1.0, 0.92, 0.58, 1.0)
		default_ink = Color(0.10, 0.02, 0.02, 1.0)
		default_spark_density = 1.15
	elif weapon_style_idx == 2:
		default_wake = Color(0.08, 0.18, 0.34, 0.92)
		default_body = Color(0.46, 0.86, 1.0, 0.96)
		default_edge = Color(0.96, 0.99, 1.0, 1.0)
		default_ink = Color(0.04, 0.08, 0.16, 1.0)
		default_spark_density = 0.85
	elif weapon_style_idx == 3:
		default_wake = Color(0.16, 0.24, 0.32, 0.84)
		default_body = Color(0.76, 0.92, 1.0, 0.92)
		default_edge = Color(1.0, 0.99, 0.95, 1.0)
		default_ink = Color(0.08, 0.12, 0.18, 1.0)
		default_spark_density = 0.45

	if vfx_tier == 3:
		default_energy *= 1.25
		default_spark_density *= 1.35

	_seq += 1
	em["emitter_id"] = emitter_id
	em["active"] = true
	em["emitting"] = true
	em["seq"] = _seq
	em["sample_count"] = count
	em["raw_hilts"] = raw_hilts
	em["raw_tips"] = raw_tips
	em["raw_ages"] = raw_ages
	em["lifetime"] = clampf(float(style_meta.get("lifetime_s", 0.15 if vfx_tier == 1 else SAMPLE_LIFETIME_S)), 0.08, 0.85)
	em["idle_fade"] = 1.0
	em["weapon_style"] = weapon_style_idx
	em["vfx_tier"] = vfx_tier
	em["weapon_material"] = weapon_material

	var wake_col: Color = style_meta.get("wake_color", default_wake) as Color
	var body_col: Color = style_meta.get("body_color", default_body) as Color
	var edge_col: Color = style_meta.get("edge_color", default_edge) as Color
	var ink_col: Color = style_meta.get("ink_color", default_ink) as Color
	var spark_density: float = clampf(float(style_meta.get("spark_density", default_spark_density)), 0.0, 2.5)
	var emission_energy: float = float(style_meta.get("emission_energy", default_energy))
	if vfx_tier == 1:
		wake_col.a = minf(wake_col.a, 0.26)
		body_col.a = minf(body_col.a, 0.32)
		edge_col.a = minf(edge_col.a, 0.42)
		emission_energy = minf(emission_energy, 0.75)
		if weapon_material in ["wood", "club", "shield", "staff"]:
			spark_density = 0.0
	var width_ratio: float = 0.54 if vfx_tier == 1 else (0.96 if weapon_style_idx == 1 else (0.84 if weapon_style_idx == 3 else 0.92))
	em["wake_color"] = wake_col
	em["body_color"] = body_col
	em["edge_color"] = edge_col
	em["max_alpha"] = maxf(wake_col.a, body_col.a)
	em["emission_energy"] = emission_energy
	em["ribbon_width_ratio"] = width_ratio
	_apply_style_uniforms(em["mat_wake"], wake_col, body_col, edge_col, emission_energy, ink_col, weapon_style_idx, spark_density, vfx_tier)
	_apply_style_uniforms(em["mat_edge"], wake_col, body_col, edge_col, emission_energy * 1.35, ink_col, weapon_style_idx, spark_density, vfx_tier)

	var edge_visible: bool = false
	if count >= 2:
		_rebuild_ribbon_vertices(em)
		var mw: MeshInstance3D = em["node_wake"] as MeshInstance3D
		var me: MeshInstance3D = em["node_edge"] as MeshInstance3D
		if mw != null and is_instance_valid(mw):
			mw.visible = true
		edge_visible = vfx_tier >= 2
		if me != null and is_instance_valid(me):
			me.visible = edge_visible
		var spark_step_gate: float = TIP_SPARK_MIN_STEP_SQ * (2.25 if vfx_tier == 1 else 1.0)
		if tip_step_sq >= spark_step_gate and spark_density > 0.05:
			var cb: Callable = style_meta.get("spark_callback", _tip_spark_callback) as Callable
			if cb.is_valid():
				var tip_dir: Vector3 = (tip_pos - prev_tip).normalized()
				cb.call(tip_pos, tip_dir, edge_col, weapon_style_idx)

	_emitters[idx] = em
	if not was_active:
		_active_count += 1
	return {
		"ok": true,
		"emitter_index": idx,
		"sample_count": count,
		"deduped": false,
		"weapon_style": weapon_style_idx,
		"weapon_material": weapon_material,
		"vfx_tier": vfx_tier,
		"tier_label": resolve_vfx_tier_label(vfx_tier),
		"edge_visible": edge_visible,
		"max_alpha": maxf(wake_col.a, body_col.a),
		"emission_energy": emission_energy,
		"ribbon_width_ratio": width_ratio,
	}


func stop_emitter(emitter_id: String) -> void:
	for i: int in range(_emitters.size()):
		var em: Dictionary = _emitters[i]
		if bool(em["active"]) and str(em["emitter_id"]) == emitter_id:
			em["emitting"] = false
			_emitters[i] = em
			return


func step(fx_dt: float) -> void:
	if not _initialized or _active_count <= 0:
		return
	var dt: float = clampf(fx_dt, 0.0, 0.25)
	if dt <= 0.0:
		return

	var live_count: int = 0
	for i: int in range(_emitters.size()):
		var em: Dictionary = _emitters[i]
		if not bool(em["active"]):
			continue

		var local_time: float = float(em["local_time"]) + dt
		em["local_time"] = local_time

		var raw_hilts: PackedVector3Array = em["raw_hilts"] as PackedVector3Array
		var raw_tips: PackedVector3Array = em["raw_tips"] as PackedVector3Array
		var raw_ages: PackedFloat32Array = em["raw_ages"] as PackedFloat32Array
		var count: int = int(em["sample_count"])
		var life: float = maxf(float(em["lifetime"]), 0.05)

		# Age every sample in place and compact expired head samples
		var drop_prefix: int = 0
		for k: int in range(count):
			var next_age: float = raw_ages[k] + dt
			raw_ages[k] = next_age
			if next_age >= life and k == drop_prefix:
				drop_prefix += 1

		if drop_prefix > 0:
			var remain: int = count - drop_prefix
			for k: int in range(remain):
				raw_hilts[k] = raw_hilts[k + drop_prefix]
				raw_tips[k] = raw_tips[k + drop_prefix]
				raw_ages[k] = raw_ages[k + drop_prefix]
			count = remain
			em["sample_count"] = count
			em["raw_hilts"] = raw_hilts
			em["raw_tips"] = raw_tips
		em["raw_ages"] = raw_ages

		var is_emitting: bool = bool(em["emitting"])
		var mw: MeshInstance3D = em["node_wake"] as MeshInstance3D
		var me: MeshInstance3D = em["node_edge"] as MeshInstance3D

		if count < 2 and not is_emitting:
			em["active"] = false
			em["sample_count"] = 0
			if mw != null and is_instance_valid(mw):
				mw.visible = false
			if me != null and is_instance_valid(me):
				me.visible = false
			_emitters[i] = em
			continue

		live_count += 1
		var oldest_age: float = raw_ages[0] if count > 0 else life
		var prog: float = clampf(oldest_age / life, 0.0, 1.0)
		var fade: float = clampf(1.0 - prog * prog, 0.0, 1.0)
		if count >= 2:
			_rebuild_ribbon_vertices(em)
			if mw != null and is_instance_valid(mw):
				mw.visible = true
			if me != null and is_instance_valid(me):
				me.visible = int(em.get("vfx_tier", 2)) >= 2
		else:
			if mw != null and is_instance_valid(mw):
				mw.visible = false
			if me != null and is_instance_valid(me):
				me.visible = false

		var mat_wake: Variant = em["mat_wake"]
		var mat_edge: Variant = em["mat_edge"]
		if mat_wake is ShaderMaterial:
			var sw: ShaderMaterial = mat_wake as ShaderMaterial
			sw.set_shader_parameter("u_local_time", local_time)
			sw.set_shader_parameter("u_progress", prog)
			sw.set_shader_parameter("u_fade_alpha", fade)
		if mat_edge is ShaderMaterial:
			var se: ShaderMaterial = mat_edge as ShaderMaterial
			se.set_shader_parameter("u_local_time", local_time)
			se.set_shader_parameter("u_progress", prog)
			se.set_shader_parameter("u_fade_alpha", fade)

		_emitters[i] = em

	_active_count = live_count


func has_active_trails() -> bool:
	return _active_count > 0


func get_active_trail_count() -> int:
	return _active_count


func get_active_rid_holder_count() -> int:
	var count: int = 0
	for em: Dictionary in _emitters:
		var nw: Variant = em.get("node_wake", null)
		if nw is MeshInstance3D and is_instance_valid(nw):
			count += 1
		var ne: Variant = em.get("node_edge", null)
		if ne is MeshInstance3D and is_instance_valid(ne):
			count += 1
		if em.get("mesh", null) != null:
			count += 1
		if em.get("mat_wake", null) != null:
			count += 1
		if em.get("mat_edge", null) != null:
			count += 1
	if _ribbon_shader != null:
		count += 1
	return count


func get_emitter_visual_state(emitter_id: String) -> Dictionary:
	for em: Dictionary in _emitters:
		if bool(em.get("active", false)) and str(em.get("emitter_id", "")) == emitter_id:
			var tier_v: int = int(em.get("vfx_tier", 2))
			var me: MeshInstance3D = em.get("node_edge", null) as MeshInstance3D
			return {
				"ok": true,
				"emitter_id": emitter_id,
				"vfx_tier": tier_v,
				"tier_label": resolve_vfx_tier_label(tier_v),
				"weapon_style": int(em.get("weapon_style", 0)),
				"weapon_material": str(em.get("weapon_material", "steel")),
				"sample_count": int(em.get("sample_count", 0)),
				"edge_visible": me != null and is_instance_valid(me) and me.visible,
				"max_alpha": float(em.get("max_alpha", 0.0)),
				"emission_energy": float(em.get("emission_energy", 0.0)),
				"ribbon_width_ratio": float(em.get("ribbon_width_ratio", 0.92)),
				"wake_color": em.get("wake_color", Color.WHITE),
				"body_color": em.get("body_color", Color.WHITE),
			}
	return {"ok": false, "emitter_id": emitter_id}


func get_stats() -> Dictionary:
	return {
		"initialized": _initialized,
		"emitter_capacity": _emitters.size(),
		"active_trails": _active_count,
		"segments_per_emitter": RIBBON_SEGMENTS,
		"active_rid_holders": get_active_rid_holder_count(),
	}


func shutdown() -> Dictionary:
	if _is_shut_down and _emitters.is_empty() and _ribbon_shader == null:
		return {"active_rid_holders": 0, "active_trails": 0, "emitter_capacity": 0}

	for em: Dictionary in _emitters:
		for node_key: String in ["node_wake", "node_edge"]:
			var nv: Variant = em.get(node_key, null)
			if nv is MeshInstance3D and is_instance_valid(nv):
				var mi: MeshInstance3D = nv as MeshInstance3D
				mi.visible = false
				mi.mesh = null
				mi.material_override = null
				mi.material_overlay = null
				if mi.get_parent() != null:
					mi.get_parent().remove_child(mi)
				mi.free()
		for mat_key: String in ["mat_wake", "mat_edge"]:
			var mv: Variant = em.get(mat_key, null)
			if mv is ShaderMaterial:
				(mv as ShaderMaterial).shader = null
		em["mesh"] = null

	_emitters.clear()
	_ribbon_shader = null
	_tip_spark_callback = Callable()
	_active_count = 0
	_initialized = false
	_is_shut_down = true
	return {"active_rid_holders": get_active_rid_holder_count(), "active_trails": 0, "emitter_capacity": 0}


func _ensure_shader_loaded() -> void:
	if _ribbon_shader == null and ResourceLoader.exists(BLADE_RIBBON_SHADER_PATH):
		var res: Resource = load(BLADE_RIBBON_SHADER_PATH)
		if res is Shader:
			_ribbon_shader = res as Shader


func _allocate_emitters(cap: int) -> void:
	_emitters.clear()
	var indices := PackedInt32Array()
	indices.resize(RIBBON_SEGMENTS * 6)
	for s: int in range(RIBBON_SEGMENTS):
		var a: int = s * 2
		var b: int = a + 1
		var c: int = a + 2
		var d: int = a + 3
		var base: int = s * 6
		indices[base] = a
		indices[base + 1] = b
		indices[base + 2] = c
		indices[base + 3] = b
		indices[base + 4] = d
		indices[base + 5] = c

	var uvs := PackedVector2Array()
	uvs.resize(VERT_COUNT)
	for s: int in range(RIBBON_SEGMENTS + 1):
		var u: float = float(s) / float(RIBBON_SEGMENTS)
		uvs[s * 2] = Vector2(u, 0.0)
		uvs[s * 2 + 1] = Vector2(u, 1.0)

	for i: int in range(cap):
		var verts := PackedVector3Array()
		verts.resize(VERT_COUNT)
		for v_i: int in range(VERT_COUNT):
			verts[v_i] = Vector3.ZERO

		var arrays: Array = []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = verts
		arrays[Mesh.ARRAY_TEX_UV] = uvs
		arrays[Mesh.ARRAY_INDEX] = indices

		var mesh := ArrayMesh.new()
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays, [], {}, Mesh.ARRAY_FLAG_USE_DYNAMIC_UPDATE)

		var mat_wake: Material = _create_ribbon_material(0)
		var mat_edge: Material = _create_ribbon_material(1)

		var nw := MeshInstance3D.new()
		nw.name = "BladeRibbonWake_%d" % i
		nw.visible = false
		nw.top_level = true
		nw.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		nw.mesh = mesh
		nw.material_override = mat_wake
		nw.extra_cull_margin = 16.0
		add_child(nw)

		var ne := MeshInstance3D.new()
		ne.name = "BladeRibbonEdge_%d" % i
		ne.visible = false
		ne.top_level = true
		ne.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		ne.mesh = mesh
		ne.material_override = mat_edge
		ne.extra_cull_margin = 16.0
		add_child(ne)

		var raw_hilts := PackedVector3Array()
		raw_hilts.resize(MAX_RAW_SAMPLES)
		var raw_tips := PackedVector3Array()
		raw_tips.resize(MAX_RAW_SAMPLES)
		var raw_ages := PackedFloat32Array()
		raw_ages.resize(MAX_RAW_SAMPLES)

		_emitters.append({
			"emitter_id": "",
			"active": false,
			"emitting": false,
			"seq": 0,
			"local_time": 0.0,
			"lifetime": SAMPLE_LIFETIME_S,
			"sample_count": 0,
			"weapon_style": 0,
			"vfx_tier": 2,
			"raw_hilts": raw_hilts,
			"raw_tips": raw_tips,
			"raw_ages": raw_ages,
			"verts": verts,
			"mesh": mesh,
			"node_wake": nw,
			"node_edge": ne,
			"mat_wake": mat_wake,
			"mat_edge": mat_edge,
			"vertex_stride": _query_vertex_stride(mesh),
		})


func _query_vertex_stride(mesh: ArrayMesh) -> int:
	if mesh == null or mesh.get_surface_count() <= 0:
		return 0
	var fmt: int = mesh.surface_get_format(0)
	return RenderingServer.mesh_surface_get_format_vertex_stride(fmt, VERT_COUNT)


func _create_ribbon_material(pass_mode: int) -> Material:
	if _ribbon_shader != null:
		var smat := ShaderMaterial.new()
		smat.shader = _ribbon_shader
		smat.set_shader_parameter("u_pass_mode", pass_mode)
		smat.set_shader_parameter("u_edge_width", 0.12)
		smat.set_shader_parameter("u_local_time", 0.0)
		smat.set_shader_parameter("u_progress", 0.0)
		smat.set_shader_parameter("u_fade_alpha", 1.0)
		smat.set_shader_parameter("u_ink_color", Color(0.05, 0.06, 0.12, 1.0))
		smat.set_shader_parameter("u_weapon_style", 0)
		smat.set_shader_parameter("u_spark_density", 0.65)
		smat.set_shader_parameter("u_vfx_tier", 2)
		return smat
	var fb := StandardMaterial3D.new()
	fb.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	fb.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	fb.cull_mode = BaseMaterial3D.CULL_DISABLED
	return fb


func _apply_style_uniforms(
	mat_val: Variant,
	wake_col: Color,
	body_col: Color,
	edge_col: Color,
	emission_energy: float,
	ink_col: Color = Color(0.05, 0.06, 0.12, 1.0),
	weapon_style: int = 0,
	spark_density: float = 0.65,
	vfx_tier: int = 2
) -> void:
	if mat_val is ShaderMaterial:
		var smat: ShaderMaterial = mat_val as ShaderMaterial
		smat.set_shader_parameter("u_wake_color", wake_col)
		smat.set_shader_parameter("u_body_color", body_col)
		smat.set_shader_parameter("u_edge_color", edge_col)
		smat.set_shader_parameter("u_emission_energy", emission_energy)
		smat.set_shader_parameter("u_ink_color", ink_col)
		smat.set_shader_parameter("u_weapon_style", weapon_style)
		smat.set_shader_parameter("u_spark_density", spark_density)
		smat.set_shader_parameter("u_vfx_tier", clampi(vfx_tier, 1, 3))


func _find_or_acquire_emitter(emitter_id: String) -> int:
	for i: int in range(_emitters.size()):
		if bool(_emitters[i]["active"]) and str(_emitters[i]["emitter_id"]) == emitter_id:
			return i
	for i: int in range(_emitters.size()):
		if not bool(_emitters[i]["active"]):
			var em_free: Dictionary = _emitters[i]
			em_free["sample_count"] = 0
			em_free["local_time"] = 0.0
			_emitters[i] = em_free
			return i
	# Pool saturated: reuse oldest emitter (zero GC)
	var oldest_idx: int = 0
	var oldest_seq: int = 1 << 30
	for i: int in range(_emitters.size()):
		var sq: int = int(_emitters[i]["seq"])
		if sq < oldest_seq:
			oldest_seq = sq
			oldest_idx = i
	var em_old: Dictionary = _emitters[oldest_idx]
	em_old["sample_count"] = 0
	em_old["local_time"] = 0.0
	_emitters[oldest_idx] = em_old
	return oldest_idx


static func _catmull_rom(p0: Vector3, p1: Vector3, p2: Vector3, p3: Vector3, t: float) -> Vector3:
	var t2: float = t * t
	var t3: float = t2 * t
	return 0.5 * (
		(2.0 * p1)
		+ (-p0 + p2) * t
		+ (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
		+ (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
	)


func _rebuild_ribbon_vertices(em: Dictionary) -> void:
	var count: int = int(em["sample_count"])
	if count < 2:
		return
	var raw_hilts: PackedVector3Array = em["raw_hilts"] as PackedVector3Array
	var raw_tips: PackedVector3Array = em["raw_tips"] as PackedVector3Array
	var verts: PackedVector3Array = em["verts"] as PackedVector3Array
	var max_idx: int = count - 1
	var inv_seg: float = 1.0 / float(RIBBON_SEGMENTS)

	var weapon_style: int = int(em.get("weapon_style", 0))
	var vfx_tier: int = int(em.get("vfx_tier", 2))
	var hilt_pull_base: float = 0.46 if vfx_tier <= 1 else (0.04 if weapon_style == 1 else (0.16 if weapon_style == 3 else 0.08))

	for s: int in range(RIBBON_SEGMENTS + 1):
		var u: float = float(s) * inv_seg
		var f: float = u * float(max_idx)
		var seg_i: int = mini(int(floor(f)), max_idx - 1)
		var local_t: float = clampf(f - float(seg_i), 0.0, 1.0)
		var i0: int = maxi(0, seg_i - 1)
		var i1: int = seg_i
		var i2: int = mini(max_idx, seg_i + 1)
		var i3: int = mini(max_idx, seg_i + 2)
		var h_pt: Vector3 = _catmull_rom(raw_hilts[i0], raw_hilts[i1], raw_hilts[i2], raw_hilts[i3], local_t)
		var t_pt: Vector3 = _catmull_rom(raw_tips[i0], raw_tips[i1], raw_tips[i2], raw_tips[i3], local_t)
		# Crisp taper: Tier-1 MUNDANE narrows to a tight physical wind-edge near blade tip; Tier 2/3 sweeps full crescent
		var tail_taper: float = pow(smoothstep(0.0, 0.30, u), 0.75)
		var head_bevel: float = 1.0 - smoothstep(0.94, 1.0, u) * 0.10
		var width_keep: float = clampf(tail_taper * head_bevel * (0.58 if vfx_tier <= 1 else 1.0), 0.05, 1.0)
		var inner_pull: float = clampf(1.0 - width_keep + hilt_pull_base * (1.0 - u * (0.55 if vfx_tier <= 1 else 1.0)), 0.0, 0.95)
		var tapered_hilt: Vector3 = h_pt.lerp(t_pt, inner_pull)
		verts[s * 2] = tapered_hilt
		verts[s * 2 + 1] = t_pt

	em["verts"] = verts
	var mesh: ArrayMesh = em["mesh"] as ArrayMesh
	if _can_update_vertex_region and mesh != null and int(em["vertex_stride"]) == 12:
		var rid: RID = mesh.get_rid()
		if rid.is_valid():
			var raw_bytes: PackedByteArray = verts.to_byte_array()
			if raw_bytes.size() == VERT_COUNT * 12:
				RenderingServer.mesh_surface_update_vertex_region(rid, 0, 0, raw_bytes)
