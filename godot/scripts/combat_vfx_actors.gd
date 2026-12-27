class_name CombatVfxActors
extends Node3D

## Wave C3: Zero-GC Pooled Procedural 3D Weapon-Arc & Elemental-Spell VFX Actors.
## Owned and torn down cleanly by VfxPool.shutdown() so active_rid_holders == 0.
## Pure procedural ArrayMesh geometry paired with res://shaders/seed_combat_vfx.gdshader
## (zero external textures, zero ParticleProcessMaterial).

const COMBAT_VFX_SHADER_PATH: String = "res://shaders/seed_combat_vfx.gdshader"
const DEFAULT_POOL_CAPACITY: int = 32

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
	"spell_beam",
	"spell_lightning_chain",
	"spell_cone",
	"spell_nova",
	"spell_pillar",
	"spell_zone",
]

const SCHOOL_ALIASES: Dictionary = {
	"fire": "fire",
	"cinder": "fire",
	"flame": "fire",
	"burn": "fire",
	"frost": "frost",
	"ice": "frost",
	"cold": "frost",
	"glacier": "frost",
	"lightning": "lightning",
	"storm": "lightning",
	"shock": "lightning",
	"thunder": "lightning",
	"water": "water",
	"hydro": "water",
	"tidal": "water",
	"wet": "water",
	"arcane": "arcane",
	"force": "arcane",
	"astral": "arcane",
	"magic": "arcane",
	"earth": "earth",
	"stone": "earth",
	"seismic": "earth",
	"wind": "wind",
	"gale": "wind",
	"nature": "nature",
	"sylvan": "nature",
	"thorn": "nature",
	"heal": "heal",
	"poison": "poison",
	"venom": "poison",
	"acid": "poison",
	"shadow": "shadow",
	"necrotic": "shadow",
	"umbral": "shadow",
	"void": "shadow",
	"holy": "holy",
	"radiant": "holy",
	"divine": "holy",
	"sacred": "holy",
	"martial": "martial",
	"steel": "martial",
	"physical": "martial",
	"parry": "parry",
}

const SCHOOL_PALETTES: Dictionary = {
	"fire": {
		"core": Color(1.0, 0.96, 0.80, 1.0),
		"outer": Color(1.0, 0.34, 0.06, 0.96),
		"emission": 4.2,
		"spokes": 8.0,
		"scroll": 5.2,
	},
	"frost": {
		"core": Color(0.94, 0.99, 1.0, 1.0),
		"outer": Color(0.24, 0.78, 1.0, 0.94),
		"emission": 3.4,
		"spokes": 6.0,
		"scroll": 3.4,
	},
	"lightning": {
		"core": Color(0.97, 0.99, 1.0, 1.0),
		"outer": Color(0.32, 0.74, 1.0, 0.98),
		"emission": 5.2,
		"spokes": 8.0,
		"scroll": 9.5,
	},
	"water": {
		"core": Color(0.86, 0.98, 1.0, 1.0),
		"outer": Color(0.12, 0.58, 0.96, 0.92),
		"emission": 2.6,
		"spokes": 6.0,
		"scroll": 4.0,
	},
	"arcane": {
		"core": Color(0.98, 0.86, 1.0, 1.0),
		"outer": Color(0.62, 0.24, 0.98, 0.95),
		"emission": 3.8,
		"spokes": 9.0,
		"scroll": 4.8,
	},
	"earth": {
		"core": Color(0.98, 0.92, 0.72, 1.0),
		"outer": Color(0.66, 0.48, 0.20, 0.94),
		"emission": 2.4,
		"spokes": 5.0,
		"scroll": 2.8,
	},
	"wind": {
		"core": Color(0.92, 1.0, 0.96, 1.0),
		"outer": Color(0.42, 0.88, 0.76, 0.90),
		"emission": 2.7,
		"spokes": 7.0,
		"scroll": 7.2,
	},
	"nature": {
		"core": Color(0.84, 1.0, 0.86, 1.0),
		"outer": Color(0.14, 0.78, 0.42, 0.94),
		"emission": 3.0,
		"spokes": 6.0,
		"scroll": 3.2,
	},
	"heal": {
		"core": Color(0.96, 1.0, 0.88, 1.0),
		"outer": Color(0.34, 0.92, 0.62, 0.94),
		"emission": 3.4,
		"spokes": 8.0,
		"scroll": 2.4,
	},
	"poison": {
		"core": Color(0.88, 1.0, 0.58, 1.0),
		"outer": Color(0.38, 0.76, 0.14, 0.94),
		"emission": 2.9,
		"spokes": 6.0,
		"scroll": 3.6,
	},
	"shadow": {
		"core": Color(0.86, 0.74, 1.0, 1.0),
		"outer": Color(0.26, 0.06, 0.48, 0.96),
		"emission": 3.2,
		"spokes": 7.0,
		"scroll": 4.2,
	},
	"holy": {
		"core": Color(1.0, 0.99, 0.88, 1.0),
		"outer": Color(1.0, 0.78, 0.16, 0.96),
		"emission": 4.5,
		"spokes": 12.0,
		"scroll": 3.8,
	},
	"martial": {
		"core": Color(1.0, 0.97, 0.90, 1.0),
		"outer": Color(0.68, 0.84, 0.98, 0.90),
		"emission": 2.8,
		"spokes": 6.0,
		"scroll": 5.0,
	},
	"parry": {
		"core": Color(1.0, 0.98, 0.82, 1.0),
		"outer": Color(1.0, 0.76, 0.22, 0.96),
		"emission": 4.6,
		"spokes": 6.0,
		"scroll": 4.0,
	},
}

@export var pool_capacity: int = DEFAULT_POOL_CAPACITY

var _vfx_shader: Shader = null
var _mesh_templates: Dictionary = {} # mesh_key -> ArrayMesh
var _slots: Array[Dictionary] = []
var _initialized: bool = false
var _is_shut_down: bool = false
var _spawn_seq: int = 0
var _active_count: int = 0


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
	_ensure_shader_loaded()
	_build_mesh_templates()
	_allocate_slot_pool(maxi(pool_capacity, 4))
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

	# Support multi-hop chain_points on spell_lightning_chain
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


func step(delta: float) -> void:
	if not _initialized or _active_count <= 0:
		return
	var dt: float = clampf(delta, 0.0, 0.25)
	if dt <= 0.0:
		return

	var live_count: int = 0
	for i: int in range(_slots.size()):
		var slot: Dictionary = _slots[i]
		if not bool(slot["active"]):
			continue
		var elapsed: float = float(slot["elapsed"]) + dt
		var duration: float = maxf(float(slot["duration"]), 0.01)
		slot["elapsed"] = elapsed

		var mi: MeshInstance3D = slot["node"] as MeshInstance3D
		if mi == null or not is_instance_valid(mi):
			slot["active"] = false
			_slots[i] = slot
			continue

		if elapsed >= duration:
			slot["active"] = false
			mi.visible = false
			_slots[i] = slot
			continue

		live_count += 1
		var t: float = clampf(elapsed / duration, 0.0, 1.0)

		# Position interpolation (traveling projectiles / streaks)
		var start_pos: Vector3 = slot["start_pos"] as Vector3
		var end_pos: Vector3 = slot["end_pos"] as Vector3
		var pos_now: Vector3 = start_pos.lerp(end_pos, t) if bool(slot["moves_pos"]) else start_pos

		# Dynamic scale curve
		var scale_from: Vector3 = slot["scale_from"] as Vector3
		var scale_to: Vector3 = slot["scale_to"] as Vector3
		var ease_t: float = 1.0 - pow(1.0 - t, 2.2)
		var scale_now: Vector3 = scale_from.lerp(scale_to, ease_t)

		# Dynamic sweep / spin rotation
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

		# Shader progress & fade envelope
		var fade_in: float = clampf(t / 0.10, 0.0, 1.0)
		var fade_out: float = 1.0 - smoothstep(0.58, 1.0, t)
		var fade_alpha: float = clampf(fade_in * fade_out, 0.0, 1.0)
		var mat_val: Variant = slot["material"]
		if mat_val is ShaderMaterial:
			var smat: ShaderMaterial = mat_val as ShaderMaterial
			smat.set_shader_parameter("progress", t)
			smat.set_shader_parameter("fade_alpha", fade_alpha)
		elif mat_val is StandardMaterial3D:
			var fmat: StandardMaterial3D = mat_val as StandardMaterial3D
			var c: Color = fmat.albedo_color
			c.a = fade_alpha
			fmat.albedo_color = c

		_slots[i] = slot

	_active_count = live_count


func has_active_actors() -> bool:
	return _active_count > 0


func get_active_actor_count() -> int:
	return _active_count


func get_active_rid_holder_count() -> int:
	var count: int = 0
	for slot: Dictionary in _slots:
		var mi_val: Variant = slot.get("node", null)
		if mi_val is MeshInstance3D and is_instance_valid(mi_val):
			count += 1
		var mat_val: Variant = slot.get("material", null)
		if mat_val != null:
			count += 1
	count += _mesh_templates.size()
	if _vfx_shader != null:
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
		"active_by_kind": active_by_kind,
		"supported_kinds": ACTOR_KINDS,
		"mesh_template_count": _mesh_templates.size(),
		"active_rid_holders": get_active_rid_holder_count(),
	}


func shutdown() -> Dictionary:
	if _is_shut_down and _slots.is_empty() and _mesh_templates.is_empty() and _vfx_shader == null:
		return {
			"active_rid_holders": 0,
			"active_actors": 0,
			"pool_capacity": 0,
		}

	for slot: Dictionary in _slots:
		var mi_val: Variant = slot.get("node", null)
		if mi_val is MeshInstance3D and is_instance_valid(mi_val):
			var mi: MeshInstance3D = mi_val as MeshInstance3D
			mi.visible = false
			mi.mesh = null
			mi.material_override = null
			mi.material_overlay = null
			if mi.get_parent() != null:
				mi.get_parent().remove_child(mi)
			mi.free()
		var mat_val: Variant = slot.get("material", null)
		if mat_val is ShaderMaterial:
			(mat_val as ShaderMaterial).shader = null
	_slots.clear()
	_mesh_templates.clear()
	_vfx_shader = null
	_active_count = 0
	_initialized = false
	_is_shut_down = true

	return {
		"active_rid_holders": get_active_rid_holder_count(),
		"active_actors": 0,
		"pool_capacity": 0,
	}


# ==============================================================================
# Internal Pool Allocation & Actor Spawn
# ==============================================================================

func _ensure_shader_loaded() -> void:
	if _vfx_shader == null and ResourceLoader.exists(COMBAT_VFX_SHADER_PATH):
		var res: Resource = load(COMBAT_VFX_SHADER_PATH)
		if res is Shader:
			_vfx_shader = res as Shader


func _allocate_slot_pool(cap: int) -> void:
	_slots.clear()
	for i: int in range(cap):
		var mi := MeshInstance3D.new()
		mi.name = "CombatVfxActor_%d" % i
		mi.visible = false
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		var mat: Material = _create_slot_material()
		mi.material_override = mat
		add_child(mi)
		_slots.append({
			"slot_id": i + 1,
			"node": mi,
			"material": mat,
			"active": false,
			"actor_kind": "",
			"spawn_seq": 0,
			"elapsed": 0.0,
			"duration": 0.35,
			"start_pos": Vector3.ZERO,
			"end_pos": Vector3.ZERO,
			"moves_pos": false,
			"base_basis": Basis.IDENTITY,
			"scale_from": Vector3.ONE,
			"scale_to": Vector3.ONE,
			"sweep_rad": 0.0,
			"spin_rps": 0.0,
		})


func _create_slot_material() -> Material:
	if _vfx_shader != null:
		var smat := ShaderMaterial.new()
		smat.shader = _vfx_shader
		return smat
	var fallback := StandardMaterial3D.new()
	fallback.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	fallback.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	fallback.cull_mode = BaseMaterial3D.CULL_DISABLED
	return fallback


func _acquire_slot_index() -> int:
	for i: int in range(_slots.size()):
		if not bool(_slots[i]["active"]):
			return i
	# Pool saturated: preempt oldest active slot (zero GC)
	var oldest_idx: int = 0
	var oldest_seq: int = 1 << 30
	for i: int in range(_slots.size()):
		var seq: int = int(_slots[i]["spawn_seq"])
		if seq < oldest_seq:
			oldest_seq = seq
			oldest_idx = i
	return oldest_idx


func _spawn_single_actor(
	kind: String,
	world_pos: Vector3,
	forward: Vector3,
	style_meta: Dictionary
) -> Dictionary:
	var idx: int = _acquire_slot_index()
	var slot: Dictionary = _slots[idx]
	var was_active: bool = bool(slot["active"])
	var mi: MeshInstance3D = slot["node"] as MeshInstance3D
	if mi == null or not is_instance_valid(mi):
		return {"ok": false, "reason": "invalid_actor_node", "actor_kind": kind}

	var safe_pos: Vector3 = world_pos if world_pos.is_finite() else Vector3.ZERO
	var safe_fwd: Vector3 = forward if (forward.is_finite() and forward.length_squared() > 1e-6) else Vector3(0.0, 0.0, -1.0)
	var has_target: bool = style_meta.has("target_pos") and (style_meta["target_pos"] is Vector3) and (style_meta["target_pos"] as Vector3).is_finite()
	var target_pos: Vector3 = (style_meta["target_pos"] as Vector3) if has_target else safe_pos
	var target_delta: Vector3 = target_pos - safe_pos
	if has_target and target_delta.length_squared() > 1e-5:
		safe_fwd = target_delta.normalized()
	else:
		safe_fwd = safe_fwd.normalized()

	var default_school: String = "parry" if kind == "parry_dome" else ("martial" if kind in ["slash_arc", "heavy_cleave", "overhead_slam", "thrust_lance", "dual_flurry_x", "shield_bash", "bow_trail", "bolt_streak"] else "arcane")
	var school_token: String = str(style_meta.get("element", style_meta.get("school", default_school)))
	var palette: Dictionary = resolve_school_palette(school_token)
	var norm_school: String = str(SCHOOL_ALIASES.get(school_token.strip_edges().to_lower(), default_school))

	var core_color: Color = style_meta.get("core_color", palette["core"]) as Color
	var outer_color: Color = style_meta.get("outer_color", palette["outer"]) as Color
	var emission_energy: float = float(style_meta.get("emission_energy", palette["emission"]))
	var scale_mult: float = clampf(float(style_meta.get("scale", 1.0)), 0.15, 8.0)
	var radius: float = maxf(0.15, float(style_meta.get("radius", 1.0))) * scale_mult
	var combo_step: int = int(style_meta.get("combo_step", 1))
	var roll_deg: float = float(style_meta.get("roll_deg", 0.0))
	var pitch_deg: float = float(style_meta.get("pitch_deg", 0.0))
	var yaw_offset_deg: float = float(style_meta.get("yaw_offset_deg", 0.0))

	# Per-kind defaults: mesh key, shader mode, lifetime, scale curve, sweep/spin, travel
	var mesh_key: String = kind
	var vfx_mode: int = 0
	var duration: float = 0.30
	var scale_from := Vector3(radius, radius, radius)
	var scale_to := Vector3(radius, radius, radius)
	var sweep_rad: float = 0.0
	var spin_rps: float = 0.0
	var moves_pos: bool = false
	var start_pos: Vector3 = safe_pos
	var end_pos: Vector3 = safe_pos
	var hex_grid: float = 0.0
	var noise_scale: float = 6.0
	var scroll_speed: float = float(palette.get("scroll", 4.5))
	var spin_speed: float = 2.6
	var fresnel_power: float = 2.6
	var rune_spokes: float = float(palette.get("spokes", 8.0))
	var depth_softness: float = 0.16

	match kind:
		"slash_arc":
			vfx_mode = 0
			duration = 0.24
			var c_scale: float = 1.24 if combo_step == 3 else (1.06 if combo_step == 2 else 1.0)
			if not style_meta.has("roll_deg"):
				roll_deg = -16.0 if combo_step == 1 else (20.0 if combo_step == 2 else 0.0)
			scale_from = Vector3(radius * 0.88 * c_scale, radius * c_scale, radius * 0.88 * c_scale)
			scale_to = Vector3(radius * 1.12 * c_scale, radius * c_scale, radius * 1.12 * c_scale)
			sweep_rad = deg_to_rad(52.0 if combo_step != 2 else -56.0)
			depth_softness = 0.08
		"heavy_cleave":
			vfx_mode = 0
			duration = 0.34
			if not style_meta.has("outer_color") and norm_school == "martial":
				outer_color = Color(0.98, 0.62, 0.16, 0.96)
			scale_from = Vector3(radius * 1.05, radius * 1.10, radius * 1.05)
			scale_to = Vector3(radius * 1.48, radius * 1.18, radius * 1.48)
			sweep_rad = deg_to_rad(68.0)
			depth_softness = 0.08
		"overhead_slam":
			vfx_mode = 0
			duration = 0.42
			if not style_meta.has("outer_color") and norm_school == "martial":
				outer_color = Color(1.0, 0.56, 0.14, 0.96)
			scale_from = Vector3(radius * 0.85, radius * 0.95, radius * 0.85)
			scale_to = Vector3(radius * 1.45, radius * 1.15, radius * 1.45)
			depth_softness = 0.12
		"thrust_lance":
			vfx_mode = 2
			duration = 0.22
			var lance_len: float = maxf(0.8, float(style_meta.get("length", 2.8))) * scale_mult
			scale_from = Vector3(radius * 0.72, radius * 0.72, lance_len * 0.65)
			scale_to = Vector3(radius * 1.08, radius * 1.08, lance_len * 1.12)
			scroll_speed = 9.0
			depth_softness = 0.10
		"dual_flurry_x":
			vfx_mode = 0
			duration = 0.22
			if not style_meta.has("outer_color") and norm_school == "martial":
				outer_color = Color(0.56, 0.90, 1.0, 0.94)
			scale_from = Vector3(radius * 0.82, radius * 0.82, radius * 0.82)
			scale_to = Vector3(radius * 1.16, radius * 1.16, radius * 1.16)
			depth_softness = 0.08
		"parry_dome":
			vfx_mode = 1
			duration = 0.46
			hex_grid = 0.88
			fresnel_power = 2.2
			scale_from = Vector3(radius * 0.68, radius * 0.68, radius * 0.68)
			scale_to = Vector3(radius * 1.22, radius * 1.22, radius * 1.22)
			depth_softness = 0.22
		"shield_bash":
			vfx_mode = 0
			duration = 0.28
			if not style_meta.has("outer_color") and norm_school == "martial":
				outer_color = Color(0.96, 0.78, 0.30, 0.95)
			scale_from = Vector3(radius * 0.75, radius * 0.75, radius * 0.75)
			scale_to = Vector3(radius * 1.38, radius * 1.18, radius * 1.38)
			moves_pos = true
			end_pos = safe_pos + safe_fwd * (0.95 * scale_mult)
			depth_softness = 0.12
		"bow_trail":
			vfx_mode = 2
			duration = 0.26
			var trail_len: float = clampf(target_delta.length() if has_target else float(style_meta.get("length", 6.5)), 1.2, 26.0)
			scale_from = Vector3(0.28 * scale_mult, 0.28 * scale_mult, trail_len)
			scale_to = Vector3(0.14 * scale_mult, 0.14 * scale_mult, trail_len)
			scroll_speed = 11.0
			depth_softness = 0.08
		"bolt_streak":
			vfx_mode = 2
			duration = 0.22
			var bolt_len: float = clampf(target_delta.length() if has_target else float(style_meta.get("length", 8.0)), 1.2, 32.0)
			if not style_meta.has("outer_color") and norm_school == "martial":
				outer_color = Color(1.0, 0.82, 0.34, 0.96)
			scale_from = Vector3(0.32 * scale_mult, 0.32 * scale_mult, bolt_len)
			scale_to = Vector3(0.15 * scale_mult, 0.15 * scale_mult, bolt_len)
			scroll_speed = 12.0
			depth_softness = 0.08
		"spell_sigil":
			vfx_mode = 3
			duration = 0.72
			scale_from = Vector3(radius * 0.65, 1.0, radius * 0.65)
			scale_to = Vector3(radius * 1.28, 1.0, radius * 1.28)
			spin_rps = 0.55
			spin_speed = 3.2
			depth_softness = 0.05
		"spell_orb":
			vfx_mode = 1
			duration = 0.48
			var use_faceted: bool = bool(style_meta.get("faceted", norm_school == "frost"))
			if use_faceted:
				mesh_key = "spell_orb_faceted"
			fresnel_power = 2.0
			var orb_r: float = clampf(float(style_meta.get("radius", 0.36)) * scale_mult, 0.14, 2.5)
			scale_from = Vector3(orb_r * 0.72, orb_r * 0.72, orb_r * (1.35 if use_faceted else 0.72))
			scale_to = Vector3(orb_r * 1.18, orb_r * 1.18, orb_r * (1.55 if use_faceted else 1.18))
			spin_rps = 1.4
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
			vfx_mode = 2
			duration = 0.42
			var beam_len: float = clampf(target_delta.length() if has_target else float(style_meta.get("length", 12.0)), 1.0, 32.0)
			var beam_w: float = float(style_meta.get("width", 0.34)) * scale_mult
			scale_from = Vector3(beam_w * 1.25, beam_w * 1.25, beam_len)
			scale_to = Vector3(beam_w * 0.55, beam_w * 0.55, beam_len)
			scroll_speed = 8.5
			depth_softness = 0.14
		"spell_lightning_chain":
			vfx_mode = 2
			duration = 0.30
			var chain_len: float = clampf(target_delta.length() if has_target else float(style_meta.get("length", 10.0)), 0.8, 28.0)
			var chain_w: float = float(style_meta.get("width", 0.48)) * scale_mult
			scale_from = Vector3(chain_w, chain_w, chain_len)
			scale_to = Vector3(chain_w * 0.72, chain_w * 0.72, chain_len)
			scroll_speed = 11.5
			noise_scale = 10.0
			depth_softness = 0.10
		"spell_cone":
			vfx_mode = 4
			duration = 0.52
			var cone_len: float = clampf(float(style_meta.get("length", 6.5)) * scale_mult, 1.5, 18.0)
			var cone_w: float = float(style_meta.get("width", 2.4)) * scale_mult
			scale_from = Vector3(cone_w * 0.55, cone_w * 0.55, cone_len * 0.45)
			scale_to = Vector3(cone_w * 1.15, cone_w * 1.15, cone_len * 1.05)
			scroll_speed = 6.5
			depth_softness = 0.24
		"spell_nova":
			vfx_mode = 1
			duration = 0.56
			fresnel_power = 2.4
			var nova_r: float = float(style_meta.get("radius", 3.4)) * scale_mult
			scale_from = Vector3(nova_r * 0.25, nova_r * 0.22, nova_r * 0.25)
			scale_to = Vector3(nova_r * 1.08, nova_r * 0.92, nova_r * 1.08)
			spin_rps = 0.35
			depth_softness = 0.32
		"spell_pillar":
			vfx_mode = 4
			duration = 0.78
			var pil_r: float = float(style_meta.get("radius", 1.35)) * scale_mult
			var pil_h: float = float(style_meta.get("height", 8.5)) * scale_mult
			scale_from = Vector3(pil_r * 0.55, pil_h * 1.05, pil_r * 0.55)
			scale_to = Vector3(pil_r * 1.15, pil_h * 0.95, pil_r * 1.15)
			spin_rps = 0.75
			scroll_speed = -5.5
			depth_softness = 0.28
		"spell_zone":
			vfx_mode = 3
			duration = 2.40
			var zone_r: float = float(style_meta.get("radius", 2.8)) * scale_mult
			scale_from = Vector3(zone_r * 0.75, 1.0, zone_r * 0.75)
			scale_to = Vector3(zone_r * 1.05, 1.0, zone_r * 1.05)
			spin_rps = 0.22
			spin_speed = 1.6
			depth_softness = 0.08

	if style_meta.has("duration_s"):
		duration = clampf(float(style_meta["duration_s"]), 0.08, 12.0)

	# Build orientation basis aligned to forward (-Z forward convention in Godot)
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

	mi.mesh = _mesh_templates.get(mesh_key, _mesh_templates.get("slash_arc")) as ArrayMesh
	var mat_val: Variant = slot["material"]
	if mat_val is ShaderMaterial:
		var smat: ShaderMaterial = mat_val as ShaderMaterial
		smat.set_shader_parameter("vfx_mode", vfx_mode)
		smat.set_shader_parameter("core_color", core_color)
		smat.set_shader_parameter("outer_color", outer_color)
		smat.set_shader_parameter("emission_energy", emission_energy)
		smat.set_shader_parameter("progress", 0.0)
		smat.set_shader_parameter("fade_alpha", 1.0)
		smat.set_shader_parameter("fresnel_power", fresnel_power)
		smat.set_shader_parameter("noise_scale", noise_scale)
		smat.set_shader_parameter("scroll_speed", scroll_speed)
		smat.set_shader_parameter("spin_speed", spin_speed)
		smat.set_shader_parameter("rune_spokes", rune_spokes)
		smat.set_shader_parameter("hex_grid_strength", hex_grid)
		smat.set_shader_parameter("depth_softness", depth_softness)
		smat.set_shader_parameter("time_offset", float(_spawn_seq) * 0.37)
	elif mat_val is StandardMaterial3D:
		var fmat: StandardMaterial3D = mat_val as StandardMaterial3D
		fmat.albedo_color = outer_color

	var init_xform := Transform3D(base_basis.scaled_local(scale_from), start_pos)
	if mi.is_inside_tree():
		mi.global_transform = init_xform
	else:
		mi.transform = init_xform
	mi.visible = true

	_spawn_seq += 1
	slot["active"] = true
	slot["actor_kind"] = kind
	slot["spawn_seq"] = _spawn_seq
	slot["elapsed"] = 0.0
	slot["duration"] = duration
	slot["start_pos"] = start_pos
	slot["end_pos"] = end_pos
	slot["moves_pos"] = moves_pos
	slot["base_basis"] = base_basis
	slot["scale_from"] = scale_from
	slot["scale_to"] = scale_to
	slot["sweep_rad"] = sweep_rad
	slot["spin_rps"] = spin_rps
	_slots[idx] = slot
	if not was_active:
		_active_count += 1

	return {
		"ok": true,
		"slot_id": int(slot["slot_id"]),
		"actor_kind": kind,
		"mesh_key": mesh_key,
		"vfx_mode": vfx_mode,
		"school": norm_school,
		"duration_s": duration,
		"world_pos": start_pos,
		"end_pos": end_pos,
		"preempted": was_active,
	}


static func _basis_looking_along(dir: Vector3) -> Basis:
	var z_axis: Vector3 = -dir.normalized()
	var up_ref: Vector3 = Vector3.UP if absf(z_axis.y) < 0.96 else Vector3.RIGHT
	var x_axis: Vector3 = up_ref.cross(z_axis).normalized()
	var y_axis: Vector3 = z_axis.cross(x_axis).normalized()
	return Basis(x_axis, y_axis, z_axis)


# ==============================================================================
# Procedural 3D ArrayMesh Builders (18 distinct weapon & spell geometries)
# ==============================================================================

func _build_mesh_templates() -> void:
	_mesh_templates.clear()
	_mesh_templates["slash_arc"] = _build_slash_ribbon_mesh(118.0, 0.58, 1.35, 18, false)
	_mesh_templates["heavy_cleave"] = _build_slash_ribbon_mesh(158.0, 0.52, 1.65, 24, true)
	_mesh_templates["overhead_slam"] = _build_overhead_slam_mesh()
	_mesh_templates["thrust_lance"] = _build_thrust_lance_mesh()
	_mesh_templates["dual_flurry_x"] = _build_dual_flurry_x_mesh()
	_mesh_templates["parry_dome"] = _build_dome_mesh(1.0, 18, 10, 0.58, false)
	_mesh_templates["shield_bash"] = _build_shield_bash_mesh()
	_mesh_templates["bow_trail"] = _build_streak_fin_mesh(0.32, 0.08, false)
	_mesh_templates["bolt_streak"] = _build_streak_fin_mesh(0.24, 0.05, true)
	_mesh_templates["spell_sigil"] = _build_ground_sigil_mesh(1.0, false)
	_mesh_templates["spell_orb"] = _build_spell_orb_mesh(false)
	_mesh_templates["spell_orb_faceted"] = _build_spell_orb_mesh(true)
	_mesh_templates["spell_beam"] = _build_beam_mesh()
	_mesh_templates["spell_lightning_chain"] = _build_lightning_chain_mesh()
	_mesh_templates["spell_cone"] = _build_cone_mesh()
	_mesh_templates["spell_nova"] = _build_dome_mesh(1.0, 20, 12, 0.82, true)
	_mesh_templates["spell_pillar"] = _build_pillar_mesh()
	_mesh_templates["spell_zone"] = _build_ground_sigil_mesh(1.0, true)


func _finalize_mesh(
	verts: PackedVector3Array,
	normals: PackedVector3Array,
	uvs: PackedVector2Array,
	indices: PackedInt32Array
) -> ArrayMesh:
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = verts
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_TEX_UV] = uvs
	arrays[Mesh.ARRAY_INDEX] = indices
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return mesh


func _append_ribbon_arc(
	verts: PackedVector3Array,
	normals: PackedVector3Array,
	uvs: PackedVector2Array,
	indices: PackedInt32Array,
	arc_deg: float,
	r_inner: float,
	r_outer: float,
	segments: int,
	xform: Transform3D
) -> void:
	var base_idx: int = verts.size()
	var half_rad: float = deg_to_rad(arc_deg * 0.5)
	for i: int in range(segments + 1):
		var u: float = float(i) / float(segments)
		var theta: float = lerpf(-half_rad, half_rad, u)
		# Taper radial thickness gracefully at trailing and leading tips
		var tip_shape: float = pow(sin(u * PI), 0.55)
		var r_out_i: float = lerpf(r_inner + (r_outer - r_inner) * 0.18, r_outer, tip_shape)
		var r_in_i: float = lerpf(r_out_i - 0.04, r_inner, tip_shape)
		var sx: float = sin(theta)
		var cz: float = -cos(theta)
		var p_in: Vector3 = xform * Vector3(sx * r_in_i, 0.0, cz * r_in_i)
		var p_out: Vector3 = xform * Vector3(sx * r_out_i, 0.0, cz * r_out_i)
		var n_up: Vector3 = (xform.basis * Vector3.UP).normalized()
		verts.append(p_in)
		normals.append(n_up)
		uvs.append(Vector2(u, 0.0))
		verts.append(p_out)
		normals.append(n_up)
		uvs.append(Vector2(u, 1.0))

	for i: int in range(segments):
		var a: int = base_idx + i * 2
		var b: int = a + 1
		var c: int = a + 2
		var d: int = a + 3
		indices.append(a)
		indices.append(b)
		indices.append(c)
		indices.append(b)
		indices.append(d)
		indices.append(c)


func _build_slash_ribbon_mesh(arc_deg: float, r_inner: float, r_outer: float, segments: int, dual_layer: bool) -> ArrayMesh:
	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var uvs := PackedVector2Array()
	var indices := PackedInt32Array()
	_append_ribbon_arc(verts, normals, uvs, indices, arc_deg, r_inner, r_outer, segments, Transform3D.IDENTITY)
	if dual_layer:
		var wake_xf := Transform3D(Basis(Vector3.RIGHT, deg_to_rad(14.0)), Vector3(0.0, 0.08, 0.0))
		_append_ribbon_arc(verts, normals, uvs, indices, arc_deg * 0.88, r_inner * 0.82, r_outer * 1.12, segments, wake_xf)
		var low_xf := Transform3D(Basis(Vector3.RIGHT, deg_to_rad(-11.0)), Vector3(0.0, -0.06, 0.0))
		_append_ribbon_arc(verts, normals, uvs, indices, arc_deg * 0.82, r_inner * 0.90, r_outer * 0.98, segments, low_xf)
	return _finalize_mesh(verts, normals, uvs, indices)


func _build_overhead_slam_mesh() -> ArrayMesh:
	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var uvs := PackedVector2Array()
	var indices := PackedInt32Array()
	# Vertical descending slam arc (rotated 90 deg around Z)
	var vert_xf := Transform3D(Basis(Vector3.FORWARD, deg_to_rad(90.0)), Vector3(0.0, 0.45, 0.0))
	_append_ribbon_arc(verts, normals, uvs, indices, 138.0, 0.45, 1.55, 20, vert_xf)
	# Ground crater shockwave ring centered in front of the slam impact
	var ring_xf := Transform3D(Basis.IDENTITY, Vector3(0.0, 0.05, -0.95))
	_append_ribbon_arc(verts, normals, uvs, indices, 360.0, 0.42, 1.38, 28, ring_xf)
	return _finalize_mesh(verts, normals, uvs, indices)


func _build_dual_flurry_x_mesh() -> ArrayMesh:
	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var uvs := PackedVector2Array()
	var indices := PackedInt32Array()
	var xf_a := Transform3D(Basis(Vector3.FORWARD, deg_to_rad(36.0)), Vector3(0.0, 0.05, 0.0))
	var xf_b := Transform3D(Basis(Vector3.FORWARD, deg_to_rad(-36.0)), Vector3(0.0, -0.05, -0.06))
	_append_ribbon_arc(verts, normals, uvs, indices, 108.0, 0.48, 1.24, 16, xf_a)
	_append_ribbon_arc(verts, normals, uvs, indices, 108.0, 0.48, 1.24, 16, xf_b)
	return _finalize_mesh(verts, normals, uvs, indices)


func _append_ring_collar(
	verts: PackedVector3Array,
	normals: PackedVector3Array,
	uvs: PackedVector2Array,
	indices: PackedInt32Array,
	z_pos: float,
	r_in: float,
	r_out: float,
	sides: int
) -> void:
	var base_idx: int = verts.size()
	for i: int in range(sides + 1):
		var u: float = float(i) / float(sides)
		var a: float = u * TAU
		var ca: float = cos(a)
		var sa: float = sin(a)
		verts.append(Vector3(ca * r_in, sa * r_in, z_pos))
		normals.append(Vector3(0.0, 0.0, 1.0))
		uvs.append(Vector2(u, 0.15))
		verts.append(Vector3(ca * r_out, sa * r_out, z_pos))
		normals.append(Vector3(0.0, 0.0, 1.0))
		uvs.append(Vector2(u, 0.85))
	for i: int in range(sides):
		var v0: int = base_idx + i * 2
		indices.append(v0)
		indices.append(v0 + 1)
		indices.append(v0 + 2)
		indices.append(v0 + 1)
		indices.append(v0 + 3)
		indices.append(v0 + 2)


func _build_thrust_lance_mesh() -> ArrayMesh:
	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var uvs := PackedVector2Array()
	var indices := PackedInt32Array()
	var sides: int = 12
	var base_idx: int = 0
	# Tapered piercing lance cone along -Z (0 to -1)
	for i: int in range(sides + 1):
		var frac: float = float(i) / float(sides)
		var ang: float = frac * TAU
		var ca: float = cos(ang)
		var sa: float = sin(ang)
		var n := Vector3(ca, sa, 0.25).normalized()
		verts.append(Vector3(ca * 0.28, sa * 0.28, -0.05))
		normals.append(n)
		uvs.append(Vector2(0.0, frac))
		verts.append(Vector3(ca * 0.02, sa * 0.02, -1.0))
		normals.append(n)
		uvs.append(Vector2(1.0, frac))
	for i: int in range(sides):
		var v0: int = base_idx + i * 2
		indices.append(v0)
		indices.append(v0 + 1)
		indices.append(v0 + 2)
		indices.append(v0 + 1)
		indices.append(v0 + 3)
		indices.append(v0 + 2)
	# Two concentric pressure shock collars around the piercing lance
	_append_ring_collar(verts, normals, uvs, indices, -0.32, 0.20, 0.46, 16)
	_append_ring_collar(verts, normals, uvs, indices, -0.64, 0.12, 0.34, 16)
	return _finalize_mesh(verts, normals, uvs, indices)


func _build_shield_bash_mesh() -> ArrayMesh:
	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var uvs := PackedVector2Array()
	var indices := PackedInt32Array()
	# Forward concussive curved barrier arc + twin shock rings
	var xf_mid := Transform3D(Basis(Vector3.RIGHT, deg_to_rad(80.0)), Vector3(0.0, 0.0, -0.45))
	_append_ribbon_arc(verts, normals, uvs, indices, 130.0, 0.35, 0.92, 18, xf_mid)
	_append_ring_collar(verts, normals, uvs, indices, -0.55, 0.28, 0.72, 20)
	_append_ring_collar(verts, normals, uvs, indices, -0.92, 0.42, 0.96, 20)
	return _finalize_mesh(verts, normals, uvs, indices)


func _build_streak_fin_mesh(w_front: float, w_rear: float, add_shock_collar: bool) -> ArrayMesh:
	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var uvs := PackedVector2Array()
	var indices := PackedInt32Array()
	# Two orthogonal crossed ribbon fins spanning local Z = 0 -> -1 for 360-degree visibility
	var angles: Array[float] = [0.0, PI * 0.5]
	for ang: float in angles:
		var base_idx: int = verts.size()
		var rx: float = cos(ang)
		var ry: float = sin(ang)
		var n := Vector3(-ry, rx, 0.0)
		verts.append(Vector3(-rx * w_rear, -ry * w_rear, 0.0))
		normals.append(n)
		uvs.append(Vector2(0.0, 0.0))
		verts.append(Vector3(rx * w_rear, ry * w_rear, 0.0))
		normals.append(n)
		uvs.append(Vector2(0.0, 1.0))
		verts.append(Vector3(-rx * w_front, -ry * w_front, -1.0))
		normals.append(n)
		uvs.append(Vector2(1.0, 0.0))
		verts.append(Vector3(rx * w_front, ry * w_front, -1.0))
		normals.append(n)
		uvs.append(Vector2(1.0, 1.0))
		indices.append(base_idx)
		indices.append(base_idx + 1)
		indices.append(base_idx + 2)
		indices.append(base_idx + 1)
		indices.append(base_idx + 3)
		indices.append(base_idx + 2)
	if add_shock_collar:
		_append_ring_collar(verts, normals, uvs, indices, -0.78, 0.08, 0.42, 14)
	return _finalize_mesh(verts, normals, uvs, indices)


func _build_dome_mesh(radius: float, slices: int, stacks: int, cap_fraction: float, add_equator_ring: bool) -> ArrayMesh:
	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var uvs := PackedVector2Array()
	var indices := PackedInt32Array()
	var max_phi: float = PI * clampf(cap_fraction, 0.25, 1.0)
	for st: int in range(stacks + 1):
		var v: float = float(st) / float(stacks)
		var phi: float = v * max_phi
		var sp: float = sin(phi)
		var cp: float = cos(phi)
		for sl: int in range(slices + 1):
			var u: float = float(sl) / float(slices)
			var theta: float = u * TAU
			var p := Vector3(cos(theta) * sp, cp, sin(theta) * sp)
			verts.append(p * radius)
			normals.append(p.normalized())
			uvs.append(Vector2(u, v))
	var stride: int = slices + 1
	for st: int in range(stacks):
		for sl: int in range(slices):
			var a: int = st * stride + sl
			var b: int = a + 1
			var c: int = a + stride
			var d: int = c + 1
			indices.append(a)
			indices.append(c)
			indices.append(b)
			indices.append(b)
			indices.append(c)
			indices.append(d)
	if add_equator_ring:
		var ring_xf := Transform3D(Basis.IDENTITY, Vector3(0.0, 0.06, 0.0))
		_append_ribbon_arc(verts, normals, uvs, indices, 360.0, radius * 0.78, radius * 1.24, 28, ring_xf)
	return _finalize_mesh(verts, normals, uvs, indices)


func _build_ground_sigil_mesh(radius: float, add_edge_skirt: bool) -> ArrayMesh:
	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var uvs := PackedVector2Array()
	var indices := PackedInt32Array()
	# Polar-mapped quad disc lying at Y = 0.04 above terrain
	var y_off: float = 0.04
	verts.append(Vector3(-radius, y_off, -radius))
	normals.append(Vector3.UP)
	uvs.append(Vector2(0.0, 0.0))
	verts.append(Vector3(radius, y_off, -radius))
	normals.append(Vector3.UP)
	uvs.append(Vector2(1.0, 0.0))
	verts.append(Vector3(radius, y_off, radius))
	normals.append(Vector3.UP)
	uvs.append(Vector2(1.0, 1.0))
	verts.append(Vector3(-radius, y_off, radius))
	normals.append(Vector3.UP)
	uvs.append(Vector2(0.0, 1.0))
	indices.append(0)
	indices.append(1)
	indices.append(2)
	indices.append(0)
	indices.append(2)
	indices.append(3)

	if add_edge_skirt:
		# Low rising aura perimeter ring around hazard/consecration zones
		var base_idx: int = verts.size()
		var sides: int = 24
		var skirt_r: float = radius * 0.90
		for i: int in range(sides + 1):
			var u: float = float(i) / float(sides)
			var a: float = u * TAU
			var ca: float = cos(a)
			var sa: float = sin(a)
			var n := Vector3(ca, 0.0, sa)
			verts.append(Vector3(ca * skirt_r, 0.03, sa * skirt_r))
			normals.append(n)
			uvs.append(Vector2(0.5 + ca * 0.44, 0.5 + sa * 0.44))
			verts.append(Vector3(ca * (skirt_r * 1.06), 0.42, sa * (skirt_r * 1.06)))
			normals.append(n)
			uvs.append(Vector2(0.5 + ca * 0.48, 0.5 + sa * 0.48))
		for i: int in range(sides):
			var v0: int = base_idx + i * 2
			indices.append(v0)
			indices.append(v0 + 1)
			indices.append(v0 + 2)
			indices.append(v0 + 1)
			indices.append(v0 + 3)
			indices.append(v0 + 2)
	return _finalize_mesh(verts, normals, uvs, indices)


func _build_spell_orb_mesh(faceted_lance: bool) -> ArrayMesh:
	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var uvs := PackedVector2Array()
	var indices := PackedInt32Array()

	if faceted_lance:
		# Faceted cryo crystal / frost lance double-pyramid pointing along -Z
		var sides: int = 6
		var mid_z: float = 0.0
		var tip_front := Vector3(0.0, 0.0, -1.25)
		var tip_rear := Vector3(0.0, 0.0, 0.85)
		var mid_r: float = 0.48
		for i: int in range(sides):
			var a0: float = (float(i) / float(sides)) * TAU
			var a1: float = (float(i + 1) / float(sides)) * TAU
			var p0 := Vector3(cos(a0) * mid_r, sin(a0) * mid_r, mid_z)
			var p1 := Vector3(cos(a1) * mid_r, sin(a1) * mid_r, mid_z)
			# Front faceted spearhead face
			var nf: Vector3 = (p1 - p0).cross(tip_front - p0).normalized()
			var bi: int = verts.size()
			verts.append(p0)
			normals.append(nf)
			uvs.append(Vector2(float(i) / float(sides), 0.5))
			verts.append(p1)
			normals.append(nf)
			uvs.append(Vector2(float(i + 1) / float(sides), 0.5))
			verts.append(tip_front)
			normals.append(nf)
			uvs.append(Vector2((float(i) + 0.5) / float(sides), 1.0))
			indices.append(bi)
			indices.append(bi + 1)
			indices.append(bi + 2)
			# Rear crystal tail face
			var nr: Vector3 = (tip_rear - p0).cross(p1 - p0).normalized()
			var br: int = verts.size()
			verts.append(p0)
			normals.append(nr)
			uvs.append(Vector2(float(i) / float(sides), 0.5))
			verts.append(tip_rear)
			normals.append(nr)
			uvs.append(Vector2((float(i) + 0.5) / float(sides), 0.0))
			verts.append(p1)
			normals.append(nr)
			uvs.append(Vector2(float(i + 1) / float(sides), 0.5))
			indices.append(br)
			indices.append(br + 1)
			indices.append(br + 2)
		return _finalize_mesh(verts, normals, uvs, indices)

	# Full UV sphere core + tilted orbital energy ring
	var slices: int = 16
	var stacks: int = 10
	for st: int in range(stacks + 1):
		var v: float = float(st) / float(stacks)
		var phi: float = v * PI
		var sp: float = sin(phi)
		var cp: float = cos(phi)
		for sl: int in range(slices + 1):
			var u: float = float(sl) / float(slices)
			var theta: float = u * TAU
			var p := Vector3(cos(theta) * sp, cp, sin(theta) * sp)
			verts.append(p)
			normals.append(p.normalized())
			uvs.append(Vector2(u, v))
	var stride: int = slices + 1
	for st: int in range(stacks):
		for sl: int in range(slices):
			var a: int = st * stride + sl
			var b: int = a + 1
			var c: int = a + stride
			var d: int = c + 1
			indices.append(a)
			indices.append(c)
			indices.append(b)
			indices.append(b)
			indices.append(c)
			indices.append(d)
	var orbit_xf := Transform3D(Basis(Vector3.RIGHT, deg_to_rad(28.0)), Vector3.ZERO)
	_append_ribbon_arc(verts, normals, uvs, indices, 360.0, 1.18, 1.48, 20, orbit_xf)
	return _finalize_mesh(verts, normals, uvs, indices)


func _build_beam_mesh() -> ArrayMesh:
	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var uvs := PackedVector2Array()
	var indices := PackedInt32Array()
	# Hollow 12-sided energy tube from Z = 0 to -1 + inner crossed core planes
	var sides: int = 12
	var base_idx: int = 0
	for i: int in range(sides + 1):
		var v: float = float(i) / float(sides)
		var a: float = v * TAU
		var ca: float = cos(a)
		var sa: float = sin(a)
		var n := Vector3(ca, sa, 0.0)
		verts.append(Vector3(ca * 0.5, sa * 0.5, 0.0))
		normals.append(n)
		uvs.append(Vector2(0.0, v))
		verts.append(Vector3(ca * 0.5, sa * 0.5, -1.0))
		normals.append(n)
		uvs.append(Vector2(1.0, v))
	for i: int in range(sides):
		var v0: int = base_idx + i * 2
		indices.append(v0)
		indices.append(v0 + 1)
		indices.append(v0 + 2)
		indices.append(v0 + 1)
		indices.append(v0 + 3)
		indices.append(v0 + 2)
	# Crossed inner spine ribbons
	for ang: float in [0.0, PI * 0.5]:
		var bi: int = verts.size()
		var rx: float = cos(ang) * 0.65
		var ry: float = sin(ang) * 0.65
		var n := Vector3(-sin(ang), cos(ang), 0.0)
		verts.append(Vector3(-rx, -ry, 0.0))
		normals.append(n)
		uvs.append(Vector2(0.0, 0.0))
		verts.append(Vector3(rx, ry, 0.0))
		normals.append(n)
		uvs.append(Vector2(0.0, 1.0))
		verts.append(Vector3(-rx, -ry, -1.0))
		normals.append(n)
		uvs.append(Vector2(1.0, 0.0))
		verts.append(Vector3(rx, ry, -1.0))
		normals.append(n)
		uvs.append(Vector2(1.0, 1.0))
		indices.append(bi)
		indices.append(bi + 1)
		indices.append(bi + 2)
		indices.append(bi + 1)
		indices.append(bi + 3)
		indices.append(bi + 2)
	return _finalize_mesh(verts, normals, uvs, indices)


func _append_polyline_ribbon(
	verts: PackedVector3Array,
	normals: PackedVector3Array,
	uvs: PackedVector2Array,
	indices: PackedInt32Array,
	points: Array[Vector3],
	half_width: float
) -> void:
	if points.size() < 2:
		return
	for plane_i: int in range(2):
		var base_idx: int = verts.size()
		var side_ref: Vector3 = Vector3.UP if plane_i == 0 else Vector3.RIGHT
		for i: int in range(points.size()):
			var u: float = float(i) / float(points.size() - 1)
			var p: Vector3 = points[i]
			var tangent: Vector3 = (points[mini(i + 1, points.size() - 1)] - points[maxi(i - 1, 0)]).normalized()
			var side: Vector3 = tangent.cross(side_ref)
			if side.length_squared() < 1e-5:
				side = Vector3.RIGHT
			else:
				side = side.normalized()
			var norm: Vector3 = side.cross(tangent).normalized()
			var w: float = half_width * (0.45 + 0.55 * sin(u * PI))
			verts.append(p - side * w)
			normals.append(norm)
			uvs.append(Vector2(u, 0.0))
			verts.append(p + side * w)
			normals.append(norm)
			uvs.append(Vector2(u, 1.0))
		for i: int in range(points.size() - 1):
			var v0: int = base_idx + i * 2
			indices.append(v0)
			indices.append(v0 + 1)
			indices.append(v0 + 2)
			indices.append(v0 + 1)
			indices.append(v0 + 3)
			indices.append(v0 + 2)


func _build_lightning_chain_mesh() -> ArrayMesh:
	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var uvs := PackedVector2Array()
	var indices := PackedInt32Array()

	# Deterministic 12-segment jagged 3D main bolt spanning Z = 0 to -1
	var segs: int = 12
	var main_pts: Array[Vector3] = []
	for i: int in range(segs + 1):
		var u: float = float(i) / float(segs)
		var env: float = sin(u * PI)
		var jx: float = sin(float(i) * 2.47 + 0.6) * 0.42 * env
		var jy: float = cos(float(i) * 3.19 + 1.1) * 0.34 * env
		main_pts.append(Vector3(jx, jy, -u))
	_append_polyline_ribbon(verts, normals, uvs, indices, main_pts, 0.24)

	# Two forked sub-branches off the main trunk for unmistakable silhouette
	var fork_a: Array[Vector3] = [
		main_pts[4],
		main_pts[4] + Vector3(0.42, 0.28, -0.11),
		main_pts[4] + Vector3(0.74, 0.14, -0.24),
		main_pts[4] + Vector3(0.95, 0.36, -0.35),
	]
	_append_polyline_ribbon(verts, normals, uvs, indices, fork_a, 0.12)

	var fork_b: Array[Vector3] = [
		main_pts[7],
		main_pts[7] + Vector3(-0.38, -0.22, -0.09),
		main_pts[7] + Vector3(-0.68, -0.06, -0.20),
	]
	_append_polyline_ribbon(verts, normals, uvs, indices, fork_b, 0.11)
	return _finalize_mesh(verts, normals, uvs, indices)


func _build_cone_mesh() -> ArrayMesh:
	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var uvs := PackedVector2Array()
	var indices := PackedInt32Array()
	# Open expanding breath/spray frustum fanning along -Z (0 to -1)
	var sides: int = 18
	var r0: float = 0.08
	var r1: float = 0.56
	for i: int in range(sides + 1):
		var u: float = float(i) / float(sides)
		var a: float = u * TAU
		var ca: float = cos(a)
		var sa: float = sin(a)
		var n := Vector3(ca, sa, 0.45).normalized()
		verts.append(Vector3(ca * r0, sa * r0, 0.0))
		normals.append(n)
		uvs.append(Vector2(u, 0.0))
		verts.append(Vector3(ca * r1, sa * r1, -1.0))
		normals.append(n)
		uvs.append(Vector2(u, 1.0))
	for i: int in range(sides):
		var v0: int = i * 2
		indices.append(v0)
		indices.append(v0 + 1)
		indices.append(v0 + 2)
		indices.append(v0 + 1)
		indices.append(v0 + 3)
		indices.append(v0 + 2)
	return _finalize_mesh(verts, normals, uvs, indices)


func _build_pillar_mesh() -> ArrayMesh:
	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var uvs := PackedVector2Array()
	var indices := PackedInt32Array()
	# Outer vertical sky-to-ground cylinder (Y = 0 to 1) + inner core beam + base halo
	var sides: int = 16
	for ring_idx: int in range(2):
		var base_idx: int = verts.size()
		var rad: float = 0.85 if ring_idx == 0 else 0.42
		for i: int in range(sides + 1):
			var u: float = float(i) / float(sides)
			var a: float = u * TAU
			var ca: float = cos(a)
			var sa: float = sin(a)
			var n := Vector3(ca, 0.0, sa)
			verts.append(Vector3(ca * rad, 0.0, sa * rad))
			normals.append(n)
			uvs.append(Vector2(u, 0.0))
			verts.append(Vector3(ca * (rad * 0.92), 1.0, sa * (rad * 0.92)))
			normals.append(n)
			uvs.append(Vector2(u, 1.0))
		for i: int in range(sides):
			var v0: int = base_idx + i * 2
			indices.append(v0)
			indices.append(v0 + 1)
			indices.append(v0 + 2)
			indices.append(v0 + 1)
			indices.append(v0 + 3)
			indices.append(v0 + 2)
	# Ground impact halo collar at pillar foot
	var foot_xf := Transform3D(Basis.IDENTITY, Vector3(0.0, 0.05, 0.0))
	_append_ribbon_arc(verts, normals, uvs, indices, 360.0, 0.72, 1.48, 24, foot_xf)
	return _finalize_mesh(verts, normals, uvs, indices)
