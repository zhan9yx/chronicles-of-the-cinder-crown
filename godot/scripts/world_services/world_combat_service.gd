class_name WorldCombatService
extends "res://scripts/world_services/world_service_base.gd"

## Service 7/11: Dual-clock combat coordination (realtime + tactical turn-based),
## tactical overhead CombatCamera + CombatFeedback integration (M3-07/M3-08),
## archetype alias bridge (`flanker` -> `skirmisher_mobile`), bind_combat_loop,
## lock-on target state, deterministic buff timers, elemental spells, and combat FX.

const CombatCameraScript = preload("res://scripts/combat_camera.gd")
const CombatFeedbackScript = preload("res://scripts/combat_feedback.gd")
const WeaponCombatScript = preload("res://scripts/seed_weapon_combat.gd")
const EffectRoutesScript = preload("res://scripts/effect_routes.gd")
const StatusVfxPresenterScript = preload("res://scripts/seed_status_vfx_presenter.gd")
const LocalGeometry = preload("res://scripts/seed_local_geometry.gd")
const WorldServiceRegistryScript = preload("res://scripts/world_services/world_service_registry.gd")
const TRACK_B8_DESTRUCTION_FIRE_PATH: String = "res://scripts/seed_destruction_fire_runtime.gd"
const DEEPWELL_BOSS_BOUNTY_COPPER: int = 150

const CANONICAL_SPELL_SCHOOLS: Array[String] = [
	"fire", "frost", "lightning", "water", "arcane", "earth", "nature", "shadow", "holy",
]

const HOTBAR_SLOT_NAMES: Array[String] = [
	"晨曦长剑", "橡木水桶", "涌泉水术", "烬焰火术", "精铁矿镐", "热麦饼干粮", "烬火提灯", "王城舆图", "灰帆长弓",
]

const DUAL_ARCHETYPES: Array[String] = [
	"melee_bruiser", "shield_warden", "ranged_archer", "elemental_caster",
	"skirmisher_mobile", "crowd_controller", "pack_ecology_swarm", "apex_boss",
]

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

const COMPANION_STANCES: Array[String] = ["aggressive", "defensive", "support", "hold"]

const DISTRICT_BIOMES: Dictionary = {
	"hydro_mill": {"name": "水磨坊峡谷", "base_temp_c": 16.5},
	"harbor_quay": {"name": "灰港海湾", "base_temp_c": 18.0},
	"market_plaza": {"name": "下城石砌市集", "base_temp_c": 19.5},
	"guild_terrace": {"name": "工匠锻炉台地", "base_temp_c": 22.0},
	"citadel_crown": {"name": "高城风冠台地", "base_temp_c": 11.5},
	"wilds_camp": {"name": "城外冷杉荒野", "base_temp_c": 14.0},
}

# M1-11 canonical state keys (ONE unified status spine synchronized with Rust StatusStore)
var _mode_turn_based: bool = false
var _lock_target_id: String = ""
var _unified_statuses: Dictionary = {} # status_id -> unified status entry
var _hud_buffs: Dictionary:
	get:
		return _unified_statuses
	set(v):
		_unified_statuses = v if v != null else {}
var _command_seq: int = 0
var _status_vfx_presenter: StatusVfxPresenterScript = null
var _status_defs_by_id: Dictionary = {}
var _chemistry_reactions: Array[Dictionary] = []
var _player_physical_state: Dictionary = {
	"temperature_c": 20.0,
	"wetness_01": 0.0,
	"oil_01": 0.0,
	"ignition_c": 220.0,
	"thermal_rate_per_s": 0.08,
	"archetype": "living_actor",
	"matter_class": "organic_flesh",
	"ambient_temp_c": 20.0,
	"delta_t_c": 0.0,
}
var _equipment_durability: Dictionary = {
	"weapon": 1.0,
	"shield": 1.0,
	"armor": 1.0,
	"tool": 1.0,
	"garment": 1.0,
}
var _status_dot_accum: Dictionary = {}
var _last_chemistry_reactions: Array[Dictionary] = []
var _last_ambient_temp_c: float = 18.0
var _last_vessel_vfx_frame: int = -1
var _last_vessel_vfx_stats: Dictionary = {}
var _last_incoming_hit_report: Dictionary = {}
var _hero_combat_xp: int = 0
var _hero_combat_level: int = 1
var _total_creatures_defeated: int = 0
var _bow_draw_feel_active: bool = false

# M3-07 / M3-08 Tactical camera, feedback & combat ecology loop
var _combat_camera: CombatCamera = null
var _combat_feedback: CombatFeedback = null
var _effect_routes: EffectRoutes = null
var _effect_route_event_seq: int = 0
var _combat_ecology_loop: Node3D = null
var _using_v04_combat_ecology: bool = false
var _bound_player_for_combat: Node = null
var _hunt: Node = null
var _companion_stances: Dictionary = {} # companion_id -> stance

# Canonical weapon-feel & 9-school spell selector state
var _selected_spell_school: String = "frost"
var _slot1_combo_step: int = 0
var _slot1_combo_timer: float = 0.0
var _slot9_bow_drawing: bool = false
var _slot9_bow_draw_s: float = 0.0
var _slot9_bow_full_hold_s: float = 0.0
var _slot9_bow_aiming: bool = false
var _last_rust_attack_tick: int = -999999
var _last_rust_attack_total_ticks: int = 0
var _ecology_cast_sig_checked: bool = false
var _ecology_cast_origin_first: bool = false
var _last_dispatched_feedback: Dictionary = {}
var _blade_ribbon_timer: float = 0.0
var _blade_ribbon_element: String = "martial"
var _blade_ribbon_active: bool = false
var _pending_spell_stages: Array[Dictionary] = []
var _pending_spell_stage_count: int = 0
const SPELL_STAGE_QUEUE_CAPACITY: int = 16
const SPELL_STAGE_SPEEDS_MPS: Dictionary = {
	"fire": 22.0,
	"frost": 24.0,
	"lightning": 36.0,
	"water": 20.0,
	"arcane": 28.0,
	"earth": 18.0,
	"nature": 18.0,
	"shadow": 20.0,
	"holy": 28.0,
}

# Destruction / Fire runtime
var _destruction_fire: Node = null
var _using_track_b8_destruction: bool = false

# Playable hotbar, mana, weapon bonus & lock-on single-owner state
var _active_hotbar_slot: int = 1
var _mana: float = 100.0
var _max_mana: float = 100.0
var _spell_cast_id: int = 100
var _weapon_bonus_pct: int = 0
var _rust_skirmish_hits: int = 0
var _env_refresh_accum: float = 0.0
var _locked_creature_ref: Dictionary = {}

# Instant combat FX & focus ring meshes
var _action_fx_root: Node3D = null
var _swing_arc_mesh: MeshInstance3D = null
var _swing_arc_mat: StandardMaterial3D = null
var _swing_arc_timer: float = 0.0
var _swing_arc_duration: float = 0.14
var _spell_flash_mesh: MeshInstance3D = null
var _spell_flash_mat: StandardMaterial3D = null
var _spell_flash_timer: float = 0.0
var _spell_flash_duration: float = 0.22
var _combat_fx_count: int = 0

var _focus_highlight_ring: Node3D = null
var _focus_ring_mesh: MeshInstance3D = null
var _focus_ring_mat: StandardMaterial3D = null
var _focus_ring_visible: bool = false
var _focus_target_pos: Vector3 = Vector3.ZERO

# Standalone braziers & fallback creatures
var _braziers: Array[Dictionary] = []
var _fallback_creatures: Array[Dictionary] = []
var _night_eye_materials: Array[StandardMaterial3D] = []
var _deepwell_boss_session: Dictionary = {}


func get_service_id() -> StringName:
	return &"world_combat"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"combat.mode_turn_based",
		"combat.lock_target_id",
		"combat.active_buffs",
		"combat.command_seq",
	])


func get_dependencies() -> PackedStringArray:
	return PackedStringArray(["world_clock", "world_character"])


# ------------------------------------------------------------------------------
# M3-07 / M3-08 Combat Archetype Alias Bridge, Tactical Camera, Feedback & Loop
# ------------------------------------------------------------------------------

static func resolve_archetype_id(label: String) -> String:
	var key: String = label.strip_edges().to_lower()
	if DUAL_ARCHETYPES.has(key):
		return key
	return str(ARCHETYPE_LABEL_ALIASES.get(key, ""))


func bind_combat_loop(loop: Node, player_node: Node = null) -> Dictionary:
	if loop != null and is_instance_valid(loop):
		if loop is Node3D:
			_combat_ecology_loop = loop as Node3D
		_using_v04_combat_ecology = true
		_ecology_cast_sig_checked = false
		if _combat_ecology_loop != null and _combat_ecology_loop.has_signal("player_defense_resolved"):
			if not _combat_ecology_loop.is_connected("player_defense_resolved", _on_player_defense_resolved):
				_combat_ecology_loop.connect("player_defense_resolved", _on_player_defense_resolved)
		if _combat_ecology_loop != null and _combat_ecology_loop.has_signal("loot_dropped"):
			if not _combat_ecology_loop.is_connected("loot_dropped", _on_creature_loot_dropped):
				_combat_ecology_loop.connect("loot_dropped", _on_creature_loot_dropped)
	var target_player: Node = player_node
	if target_player == null:
		var w: Variant = _world()
		if w != null:
			target_player = w.player
	var player_bound: bool = false
	if target_player != null and is_instance_valid(target_player):
		if target_player.has_method("bind_combat_loop"):
			target_player.call("bind_combat_loop", loop)
			_bound_player_for_combat = target_player
			player_bound = true
		if target_player.has_method("bind_combat_feedback"):
			target_player.call("bind_combat_feedback", get_combat_feedback())
	_ensure_presentation_spine_bound()
	sync_companions_from_dungeon_party()
	if _context != null:
		_context.emit_domain_event(&"combat.loop_bound", {
			"loop_bound": loop != null and is_instance_valid(loop),
			"player_bound": player_bound,
		}, _last_tick)
	return {
		"ok": loop != null and is_instance_valid(loop),
		"player_bound": player_bound,
	}


func recruit_combat_companion(spec: Dictionary) -> Dictionary:
	var cid: String = str(spec.get("id", spec.get("companion_id", ""))).strip_edges()
	if cid.is_empty():
		return {"ok": false, "reason": "missing_companion_id"}
	var stance: String = str(spec.get("stance", "defensive")).strip_edges().to_lower()
	if not COMPANION_STANCES.has(stance):
		stance = "defensive"
	var res: Dictionary = {"ok": true, "companion": {"id": cid, "stance": stance}}
	if _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop) and _combat_ecology_loop.has_method("register_party_companion"):
		var r_v: Variant = _combat_ecology_loop.call("register_party_companion", spec)
		if r_v is Dictionary:
			res = r_v as Dictionary
	if bool(res.get("ok", false)):
		_companion_stances[cid] = stance
		if _context != null:
			_context.emit_domain_event(&"combat.companion_recruited", {
				"companion_id": cid,
				"stance": stance,
			}, _last_tick)
	return res


func dismiss_combat_companion(companion_id: String) -> bool:
	var clean: String = companion_id.strip_edges()
	var removed: bool = _companion_stances.erase(clean)
	if _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop) and _combat_ecology_loop.has_method("dismiss_party_companion"):
		removed = bool(_combat_ecology_loop.call("dismiss_party_companion", clean)) or removed
	if removed and _context != null:
		_context.emit_domain_event(&"combat.companion_dismissed", {"companion_id": clean}, _last_tick)
	return removed


func set_party_companion_stance(companion_id: String, stance: String, hold_pos: Vector3 = Vector3.ZERO) -> Dictionary:
	var norm_stance: String = stance.strip_edges().to_lower()
	if not COMPANION_STANCES.has(norm_stance):
		return {"ok": false, "reason": "invalid_stance", "valid_stances": COMPANION_STANCES.duplicate()}
	var res: Dictionary = {"ok": false, "reason": "unknown_companion"}
	if _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop) and _combat_ecology_loop.has_method("set_companion_stance"):
		var r_v: Variant = _combat_ecology_loop.call("set_companion_stance", companion_id, norm_stance, hold_pos)
		if r_v is Dictionary:
			res = r_v as Dictionary
	elif companion_id.strip_edges().to_lower() == "all":
		for ck: Variant in _companion_stances.keys():
			_companion_stances[str(ck)] = norm_stance
		res = {"ok": not _companion_stances.is_empty(), "stance": norm_stance, "updated_ids": _companion_stances.keys()}
	elif _companion_stances.has(companion_id):
		_companion_stances[companion_id] = norm_stance
		res = {"ok": true, "stance": norm_stance, "updated_ids": [companion_id]}
	if bool(res.get("ok", false)):
		for uid_v: Variant in (res.get("updated_ids", []) as Array):
			_companion_stances[str(uid_v)] = norm_stance
		if _context != null:
			_context.emit_domain_event(&"combat.companion_stance_changed", {
				"companion_id": companion_id,
				"stance": norm_stance,
				"updated_ids": res.get("updated_ids", []),
			}, _last_tick)
	return res


func get_party_companions() -> Array[Dictionary]:
	if _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop) and _combat_ecology_loop.has_method("get_party_companions"):
		var raw: Variant = _combat_ecology_loop.call("get_party_companions")
		if raw is Array:
			var out: Array[Dictionary] = []
			for item: Variant in (raw as Array):
				if item is Dictionary:
					out.append((item as Dictionary).duplicate(true))
			return out
	var fb: Array[Dictionary] = []
	var keys: Array = _companion_stances.keys()
	keys.sort()
	for k: Variant in keys:
		fb.append({"id": str(k), "stance": str(_companion_stances[str(k)])})
	return fb


func sync_companions_from_dungeon_party() -> int:
	var w: Variant = _world()
	if w == null or _combat_ecology_loop == null or not is_instance_valid(_combat_ecology_loop):
		return 0
	var delve: Variant = w.get("_dungeon_delve")
	if delve == null or not is_instance_valid(delve) or not delve.has_method("manage_companion_party"):
		return 0
	var party_status: Variant = delve.call("manage_companion_party", {"cmd": "status"})
	if not (party_status is Dictionary):
		return 0
	var members: Variant = (party_status as Dictionary).get("members", [])
	if not (members is Array):
		return 0
	var synced: int = 0
	var p_pos: Vector3 = w.player.global_position if (w.player != null and is_instance_valid(w.player)) else Vector3.ZERO
	for m_v: Variant in (members as Array):
		var mid: String = str(m_v).strip_edges()
		if mid.is_empty():
			continue
		var res: Dictionary = recruit_combat_companion({
			"id": mid,
			"name_zh": mid,
			"role": "Warrior",
			"rank": "Normal",
			"source": "recruited_npc",
			"stance": str(_companion_stances.get(mid, "defensive")),
			"pos": p_pos + Vector3(2.2 + float(synced) * 1.4, 0.0, 1.5),
		})
		if bool(res.get("ok", false)):
			synced += 1
	return synced


func resolve_tactical_companion_turns(target_id_override: String = "") -> Array[Dictionary]:
	if _combat_ecology_loop == null or not is_instance_valid(_combat_ecology_loop) or not _combat_ecology_loop.has_method("resolve_companion_tactical_turns"):
		return []
	var actions: Array[Dictionary] = _combat_ecology_loop.call("resolve_companion_tactical_turns", target_id_override) as Array[Dictionary]
	if _context != null and not actions.is_empty():
		_context.emit_domain_event(&"combat.companion_turns_resolved", {
			"count": actions.size(),
			"target_override": target_id_override,
		}, _last_tick)
	return actions


func get_evolution_paths() -> Dictionary:
	if _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop) and _combat_ecology_loop.has_method("get_evolution_paths"):
		return _combat_ecology_loop.call("get_evolution_paths") as Dictionary
	return {}


func get_combat_camera() -> CombatCamera:
	if _combat_camera == null or not is_instance_valid(_combat_camera):
		_combat_camera = CombatCameraScript.new()
		_combat_camera.name = "CombatCamera"
		if _context != null and _context.world_root != null and is_instance_valid(_context.world_root):
			attach_owned_node(_combat_camera, _context.world_root)
	return _combat_camera


func get_combat_feedback() -> CombatFeedback:
	if _combat_feedback == null or not is_instance_valid(_combat_feedback):
		_combat_feedback = CombatFeedbackScript.new()
		_combat_feedback.name = "CombatFeedback"
		if _context != null and _context.world_root != null and is_instance_valid(_context.world_root):
			attach_owned_node(_combat_feedback, _context.world_root)
	_wire_combat_feedback_signals()
	return _combat_feedback


func get_effect_routes() -> EffectRoutes:
	if _effect_routes == null or not is_instance_valid(_effect_routes):
		_effect_routes = EffectRoutesScript.new()
		_effect_routes.name = "CombatEffectRoutes"
		if _context != null and _context.world_root != null and is_instance_valid(_context.world_root):
			attach_owned_node(_effect_routes, _context.world_root)
	_bind_effect_routes_to_world_pool()
	return _effect_routes


func sync_effect_routes_quality_tier(tier: String) -> void:
	if _effect_routes != null and is_instance_valid(_effect_routes):
		_effect_routes.set_quality_tier(tier)


func _wire_combat_feedback_signals() -> void:
	if _combat_feedback == null or not is_instance_valid(_combat_feedback):
		return
	if not _combat_feedback.feedback_dispatched.is_connected(_on_combat_feedback_dispatched):
		_combat_feedback.feedback_dispatched.connect(_on_combat_feedback_dispatched)
	if not _combat_feedback.elemental_feedback.is_connected(_on_combat_elemental_feedback):
		_combat_feedback.elemental_feedback.connect(_on_combat_elemental_feedback)
	if _combat_feedback.has_signal("status_proc_feedback") and not _combat_feedback.is_connected("status_proc_feedback", _on_combat_status_proc_feedback):
		_combat_feedback.connect("status_proc_feedback", _on_combat_status_proc_feedback)


func _bind_effect_routes_to_world_pool() -> void:
	if _effect_routes == null or not is_instance_valid(_effect_routes):
		return
	var w: Variant = _world()
	if w == null:
		return
	if w.vfx_pool != null and is_instance_valid(w.vfx_pool) and w.vfx_pool is VfxPool:
		if _effect_routes._vfx_pool != w.vfx_pool:
			_effect_routes.bind_vfx_pool(w.vfx_pool as VfxPool, false)
		if w.vfx_pool.has_method("set_external_actor_stepping"):
			w.vfx_pool.call("set_external_actor_stepping", true)
	var desired_tier: String = str(w._quality_tier).strip_edges().to_lower()
	if not desired_tier.is_empty() and _effect_routes.get_quality_tier() != desired_tier:
		_effect_routes.set_quality_tier(desired_tier)


func _ensure_presentation_spine_bound() -> void:
	var fb: CombatFeedback = get_combat_feedback()
	get_effect_routes()
	var w: Variant = _world()
	if w != null and w.player != null and is_instance_valid(w.player) and w.player.has_method("bind_combat_feedback"):
		w.player.call("bind_combat_feedback", fb)


func _publish_combat_action_seq(meta: Dictionary = {}) -> int:
	_command_seq += 1
	var fb: CombatFeedback = get_combat_feedback()
	fb.publish_action(_command_seq, meta)
	return _command_seq


func _on_combat_feedback_dispatched(event: Dictionary) -> void:
	_last_dispatched_feedback = event.duplicate(true)
	var w: Variant = _world()
	var channel: String = str(event.get("channel", ""))
	var payload: Dictionary = event.get("payload", {}) as Dictionary
	var origin: Vector3 = payload.get("origin", Vector3.ZERO) as Vector3
	var world_pos: Vector3 = payload.get("world_pos", origin) as Vector3
	var forward: Vector3 = payload.get("forward", Vector3.FORWARD) as Vector3
	if forward.length_squared() <= 1e-6:
		forward = Vector3.FORWARD
	else:
		forward = forward.normalized()

	var cue_id: String = str(payload.get("cue_id", ""))
	if w != null and not cue_id.is_empty():
		w.call("_play_sfx", cue_id, world_pos)

	var shake: float = float(payload.get("shake", payload.get("intensity", 0.0)))
	if shake > 0.0:
		if w != null and w.player != null and is_instance_valid(w.player) and w.player.has_method("add_camera_shake"):
			w.player.add_camera_shake(minf(shake, 1.0), forward)
		var cam: CombatCamera = get_combat_camera()
		if cam != null and cam.has_method("add_combat_shake"):
			cam.add_combat_shake(shake, forward)

	var fov_kick: float = float(payload.get("fov_kick_deg", 0.0))
	if absf(fov_kick) > 0.01:
		if w != null and w.player != null and is_instance_valid(w.player) and w.player.has_method("add_fov_kick"):
			w.player.add_fov_kick(fov_kick)
		var cam_k: CombatCamera = get_combat_camera()
		if cam_k != null and cam_k.has_method("trigger_fov_kick"):
			cam_k.trigger_fov_kick(fov_kick)

	var actor_kind: String = str(payload.get("actor_kind", ""))
	if not actor_kind.is_empty():
		var school_tok: String = str(payload.get("school_id", ""))
		if school_tok.is_empty():
			var raw_elem: String = str(payload.get("element", ""))
			if raw_elem.is_empty() or raw_elem == "physical":
				school_tok = "parry" if actor_kind == "parry_dome" else "martial"
			else:
				school_tok = raw_elem
		var actor_meta: Dictionary = {
			"style_id": str(payload.get("style_id", "")),
			"school_id": str(payload.get("school_id", "")),
			"school": school_tok,
			"element": school_tok,
			"stage": str(payload.get("stage", "")),
			"combo_step": int(payload.get("combo_step", 1)),
			"is_finisher": bool(payload.get("is_finisher", false)),
			"arc_deg": float(payload.get("arc_deg", 110.0)),
			"origin": origin,
			"charge": float(payload.get("charge", 1.0)),
		}
		if payload.has("target_pos") and payload["target_pos"] is Vector3:
			var tpos: Vector3 = payload["target_pos"] as Vector3
			if tpos.is_finite() and tpos.distance_squared_to(world_pos) > 0.04:
				actor_meta["target_pos"] = tpos
		var spawned_actor: bool = false
		if w != null and w.vfx_pool != null and is_instance_valid(w.vfx_pool) and w.vfx_pool.has_method("spawn_combat_actor"):
			w.vfx_pool.call("spawn_combat_actor", actor_kind, world_pos, forward, actor_meta)
			spawned_actor = true
		if not spawned_actor:
			if actor_kind.begins_with("spell_"):
				_trigger_fallback_spell_flash(world_pos, school_tok, payload.get("color", Color(0.28, 0.78, 1.0, 0.92)) as Color)
			else:
				_trigger_fallback_swing_arc(origin, forward, payload.get("color", Color(1.0, 0.88, 0.46, 0.92)) as Color)
		elif channel == "weapon_impact":
			w.vfx_pool.call("spawn_combat_actor", "hitspark_star", world_pos, forward, {
				"element": school_tok,
				"radius": 0.95 if bool(payload.get("is_finisher", false)) else 0.72,
			})
		if channel == "weapon_swing":
			_blade_ribbon_timer = 0.34 if bool(payload.get("is_finisher", false)) else 0.24
			_blade_ribbon_element = school_tok
			_blade_ribbon_active = true
		_combat_fx_count += 1

	var route_kind: String = str(payload.get("route_kind", ""))
	if w != null and not bool(w._is_headless) and not route_kind.is_empty() and channel in ["weapon_impact", "weapon_parry", "weapon_bash", "spell_delivery", "spell_detonation"]:
		var routes: EffectRoutes = get_effect_routes()
		_effect_route_event_seq += 1
		var energy: float = float(payload.get("energy", 1.2))
		var style_override: Dictionary = {
			"color": payload.get("color", Color.WHITE),
			"school": str(payload.get("school_id", "")),
			"style_id": str(payload.get("style_id", "")),
		}
		routes.emit_event(_effect_route_event_seq, route_kind, energy, Vector3.UP, forward * 3.5, 0.0, world_pos, style_override)


func _on_combat_elemental_feedback(family: String, _target_id: String, profile: Dictionary) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var pos: Vector3 = profile.get("position", Vector3.ZERO) as Vector3
	var cue_id: String = str(profile.get("cue_id", ""))
	if not cue_id.is_empty():
		w.call("_play_sfx", cue_id, pos)
	var shake: float = float(profile.get("shake", 0.0))
	if shake > 0.0 and w.player != null and is_instance_valid(w.player) and w.player.has_method("add_camera_shake"):
		w.player.add_camera_shake(shake, Vector3.UP)
	if not bool(w._is_headless):
		var route_mat: String = "splash"
		match family:
			"burn":
				route_mat = "flame"
			"freeze":
				route_mat = "ice_shards"
			"shock":
				route_mat = "spell"
		var routes: EffectRoutes = get_effect_routes()
		_effect_route_event_seq += 1
		routes.emit_event(_effect_route_event_seq, route_mat, 1.35, Vector3.UP, Vector3.UP * 2.4, 0.0, pos)


func _on_combat_status_proc_feedback(_status_id: String, _target_id: String, profile: Dictionary) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var pos: Vector3 = profile.get("position", Vector3.ZERO) as Vector3
	var cue_id: String = str(profile.get("cue_id", ""))
	if not cue_id.is_empty():
		w.call("_play_sfx", cue_id, pos)
	var shake: float = float(profile.get("shake", 0.0))
	if shake > 0.0 and w.player != null and is_instance_valid(w.player) and w.player.has_method("add_camera_shake"):
		w.player.add_camera_shake(shake, Vector3.UP)


func resolve_enemy_attack_on_player(
	attacker_id: String,
	damage: float,
	attacker_pos: Vector3,
	strike_meta: Dictionary = {}
) -> Dictionary:
	var w: Variant = _world()
	var p_pos: Vector3 = w.player.global_position if (w != null and w.player != null and is_instance_valid(w.player)) else Vector3.ZERO
	var fwd: Vector3 = get_player_forward()
	if _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop) and _combat_ecology_loop.has_method("resolve_incoming_weapon_hit"):
		var raw_res: Variant = _combat_ecology_loop.call(
			"resolve_incoming_weapon_hit",
			attacker_id,
			damage,
			attacker_pos,
			p_pos,
			fwd,
			w.player if w != null else null,
			strike_meta
		)
		if raw_res is Dictionary:
			var merged: Dictionary = (raw_res as Dictionary).duplicate(true)
			if bool(merged.get("ok", false)) and not _last_incoming_hit_report.is_empty():
				merged["wear"] = _last_incoming_hit_report.get("wear", [])
				merged["status_results"] = _last_incoming_hit_report.get("status_results", [])
				merged["feedback"] = _last_incoming_hit_report.get("feedback", {})
			return merged
	# Direct single-spine fallback when SeedCombatEcologyLoop is not attached
	var actor: Node = w.player if (w != null and w.player != null and is_instance_valid(w.player)) else null
	if actor == null or not actor.has_method("apply_damage") or damage <= 0.0:
		return {"ok": false, "reason": "invalid_incoming_attack"}
	var outcome: String = "evaded" if (actor.has_method("is_invulnerable") and bool(actor.call("is_invulnerable"))) else "hit"
	var applied_dmg: float = 0.0 if outcome == "evaded" else damage
	if applied_dmg > 0.0:
		actor.call("apply_damage", applied_dmg)
	var fallback_rep: Dictionary = {
		"ok": true,
		"attacker_id": attacker_id,
		"outcome": outcome,
		"damage": applied_dmg,
		"raw_damage": damage,
		"stamina_cost": 0.0,
		"status_tag": str(strike_meta.get("status_tag", "")) if outcome == "hit" else "",
		"secondary_status_tag": str(strike_meta.get("secondary_status_tag", "")) if outcome == "hit" else "",
		"attack_element": str(strike_meta.get("element", "physical")),
		"attacker_species": str(strike_meta.get("species_id", "")),
		"attacker_pos": attacker_pos,
		"player_pos": p_pos,
		"player_forward": fwd,
	}
	_on_player_defense_resolved(fallback_rep)
	return _last_incoming_hit_report.duplicate(true)


func get_last_incoming_hit_report() -> Dictionary:
	return _last_incoming_hit_report.duplicate(true)


func award_combat_xp(xp_delta: int, source: String = "combat") -> Dictionary:
	if xp_delta <= 0:
		return get_combat_progression()
	_hero_combat_xp += xp_delta
	var next_level: int = 1 + int(_hero_combat_xp / 100)
	var leveled_up: bool = next_level > _hero_combat_level
	_hero_combat_level = next_level
	var w: Variant = _world()
	if w != null and w._subsystem_hub != null and is_instance_valid(w._subsystem_hub) and w._subsystem_hub.has_method("get_rpg_progression"):
		var rpg: Variant = w._subsystem_hub.call("get_rpg_progression")
		if rpg != null and is_instance_valid(rpg) and rpg.has_method("award_sub_profession_xp"):
			rpg.call("award_sub_profession_xp", maxi(5, xp_delta / 2))
	if leveled_up and w != null and w.hud != null:
		w.call("_play_sfx", "quest_chime")
		w.hud.show_toast("冒险者战斗等级提升至 Lv.%d!" % _hero_combat_level, 2.4)
	if _context != null:
		_context.emit_domain_event(&"combat.xp_awarded", {
			"xp_delta": xp_delta,
			"total_xp": _hero_combat_xp,
			"level": _hero_combat_level,
			"leveled_up": leveled_up,
			"source": source,
		}, _last_tick)
	return {
		"ok": true,
		"xp_delta": xp_delta,
		"hero_combat_xp": _hero_combat_xp,
		"hero_combat_level": _hero_combat_level,
		"leveled_up": leveled_up,
		"total_creatures_defeated": _total_creatures_defeated,
	}


func get_combat_progression() -> Dictionary:
	return {
		"hero_combat_xp": _hero_combat_xp,
		"hero_combat_level": _hero_combat_level,
		"total_creatures_defeated": _total_creatures_defeated,
	}


func _on_creature_loot_dropped(creature_id: String, items: Dictionary, gold: int, xp: int) -> void:
	_total_creatures_defeated += 1
	var species_id: String = ""
	if _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop):
		var units_v: Variant = _combat_ecology_loop.get("_unit_state")
		if units_v is Dictionary and (units_v as Dictionary).has(creature_id):
			var urec: Dictionary = (units_v as Dictionary)[creature_id] as Dictionary
			species_id = str(urec.get("species_id", ""))
	if xp > 0:
		award_combat_xp(xp, "creature_defeat:" + creature_id)
	var soc: Variant = _peer(&"world_society")
	if soc != null and soc.has_method("notify_gameplay_event"):
		soc.call("notify_gameplay_event", "creature_killed", {
			"creature_id": creature_id,
			"species_id": species_id,
			"items": items.duplicate(true),
			"gold": gold,
			"xp": xp,
		})
	var w: Variant = _world()
	if w != null:
		w.call("_refresh_hud_panels")
	if _context != null:
		_context.emit_domain_event(&"combat.creature_defeated", {
			"creature_id": creature_id,
			"species_id": species_id,
			"items": items.duplicate(true),
			"gold": gold,
			"xp": xp,
			"total_defeated": _total_creatures_defeated,
		}, _last_tick)


func _on_player_defense_resolved(result: Dictionary) -> void:
	var w: Variant = _world()
	var outcome: String = str(result.get("outcome", "")).strip_edges().to_lower()
	if not (outcome in ["parry", "block", "guard_break", "hit", "evaded"]):
		return
	var pos: Vector3 = result.get(
		"player_pos",
		w.player.global_position if (w != null and w.player != null and is_instance_valid(w.player)) else Vector3.ZERO
	) as Vector3
	var chest_pos: Vector3 = pos + Vector3(0.0, 1.1, 0.0)
	var attacker_pos: Vector3 = result.get("attacker_pos", pos + get_player_forward() * 2.0) as Vector3
	var fwd: Vector3 = result.get("player_forward", get_player_forward()) as Vector3
	var incoming_dir: Vector3 = (pos - attacker_pos)
	incoming_dir.y = 0.0
	incoming_dir = incoming_dir.normalized() if incoming_dir.length_squared() > 1e-6 else -fwd
	var applied_dmg: float = float(result.get("damage", 0.0))

	var seq: int = _publish_combat_action_seq({
		"action_kind": "incoming_" + outcome,
		"outcome": outcome,
		"attacker_id": str(result.get("attacker_id", "")),
	})
	var fb: CombatFeedback = get_combat_feedback()
	var fb_res: Dictionary = fb.play_incoming_hit(seq, outcome, {
		"attacker_id": str(result.get("attacker_id", "")),
		"damage": applied_dmg,
		"origin": chest_pos,
		"world_pos": chest_pos + fwd * 0.65,
		"forward": fwd,
		"recoil_dir": incoming_dir,
		"element": str(result.get("attack_element", "parry" if outcome == "parry" else "physical")),
	})
	if outcome in ["parry", "block", "guard_break"]:
		var phase: String = "parry" if outcome == "parry" else "block"
		fb.play_weapon_style(seq, "sword_shield", phase, {
			"origin": chest_pos,
			"world_pos": chest_pos + fwd * 0.9,
			"forward": fwd,
			"element": "holy" if outcome == "parry" else "physical",
		})
	if w != null and w.player != null and is_instance_valid(w.player) and w.player.has_method("trigger_impact_hitstop"):
		var hs_dur: float = 0.075 if outcome == "parry" else (0.065 if outcome == "guard_break" else (0.045 if outcome == "hit" else 0.035))
		if outcome != "evaded":
			w.player.call("trigger_impact_hitstop", hs_dur, 0.28 if outcome in ["hit", "guard_break"] else 0.18, 2.8, incoming_dir)

	var wear_events: Array[Dictionary] = []
	match outcome:
		"parry":
			wear_events.append(degrade_equipment("shield", 0.005, "shield_parry"))
			if w != null and w.hud != null and w.player != null:
				w.hud.spawn_world_popup(chest_pos + Vector3(0.0, 0.7, 0.0), "PERFECT PARRY!", Color(1.0, 0.92, 0.42, 1.0), 1.45, w.player.camera)
		"block":
			wear_events.append(degrade_equipment("shield", 0.025, "shield_block"))
		"guard_break":
			wear_events.append(degrade_equipment("shield", 0.060, "shield_guard_break"))
			wear_events.append(degrade_equipment("armor", 0.020, "guard_break_impact"))
			if w != null and w.hud != null and w.player != null:
				w.hud.spawn_world_popup(chest_pos + Vector3(0.0, 0.7, 0.0), "GUARD BREAK!", Color(1.0, 0.36, 0.24, 1.0), 1.35, w.player.camera)
		"hit":
			wear_events.append(degrade_equipment("armor", 0.022, "incoming_enemy_hit"))
			wear_events.append(degrade_equipment("garment", 0.008, "incoming_enemy_hit"))
			if w != null and w.hud != null and w.player != null and applied_dmg > 0.0:
				w.hud.spawn_world_popup(chest_pos + Vector3(0.0, 0.65, 0.0), "-%d" % roundi(applied_dmg), Color(1.0, 0.28, 0.22, 1.0), 1.20, w.player.camera)

	var status_results: Array[Dictionary] = []
	for tag_key: String in ["status_tag", "secondary_status_tag"]:
		var st_tag: String = str(result.get(tag_key, "")).strip_edges().to_lower()
		if st_tag.is_empty():
			continue
		var ch_res: Dictionary = resolve_channel_interaction(_player_physical_state, "living_actor", "on_hit", st_tag, true)
		status_results.append(ch_res)
		fb.notify_status_proc(st_tag, "player", chest_pos)

	_last_incoming_hit_report = result.duplicate(true)
	_last_incoming_hit_report["action_seq"] = seq
	_last_incoming_hit_report["feedback"] = fb_res
	_last_incoming_hit_report["wear"] = wear_events
	_last_incoming_hit_report["status_results"] = status_results
	if _context != null:
		_context.emit_domain_event(&"combat.player_incoming_hit", {
			"attacker_id": str(result.get("attacker_id", "")),
			"outcome": outcome,
			"damage": applied_dmg,
			"status_count": status_results.size(),
			"wear_count": wear_events.size(),
		}, _last_tick)


func dispatch_weapon_action_feedback(
	event_kind: String,
	weapon_meta: Dictionary,
	action_result: Dictionary,
	origin: Vector3,
	forward: Vector3
) -> Dictionary:
	_ensure_presentation_spine_bound()
	var w: Variant = _world()
	var combat_set: String = str(weapon_meta.get("combat_set", action_result.get("combat_set_id", "1h_sword")))
	var kind: String = str(weapon_meta.get("kind", ""))
	var style_id: String = CombatFeedbackScript.normalize_weapon_style(kind if kind in ["crossbow", "bow", "mace", "whip", "dual_blades"] else combat_set)
	var action_name: String = str(action_result.get("action", event_kind)).strip_edges().to_lower()
	var hit_count: int = int(action_result.get("hit_count", 0))
	var combo_step: int = maxi(1, int(action_result.get("combo_step", 1)))
	var seq: int = _publish_combat_action_seq({
		"action_kind": action_name,
		"style_id": style_id,
		"event_kind": event_kind,
		"combo_step": combo_step,
	})
	var fb: CombatFeedback = get_combat_feedback()
	var hit_point: Vector3 = _resolve_weapon_contact_pos(origin, forward, action_result, 2.4)
	var swing_pos: Vector3 = _resolve_blade_midpoint_or_fallback(origin, forward, 1.45)
	var feedback_meta: Dictionary = {
		"origin": origin,
		"forward": forward,
		"world_pos": swing_pos,
		"combo_step": combo_step,
		"charge": float(action_result.get("charge", 1.0)),
		"element": str(action_result.get("element", weapon_meta.get("element", "physical"))),
	}

	if kind in ["staff", "wand"] or action_name in ["cast", "staff_spellcast", "elemental_staff"]:
		var school_raw: String = str(action_result.get("element", weapon_meta.get("element", "arcane")))
		var canon_school: String = CombatFeedbackScript.normalize_spell_school(school_raw)
		if canon_school.is_empty():
			canon_school = "arcane"
		if not bool(action_result.get("presentation_emitted", false)):
			var sp_dist: float = origin.distance_to(hit_point)
			var sp_speed: float = float(SPELL_STAGE_SPEEDS_MPS.get(canon_school, 22.0))
			fb.play_spell_stage(seq, canon_school, "charge", {
				"origin": origin, "forward": forward, "world_pos": swing_pos,
			})
			fb.play_spell_stage(seq, canon_school, "delivery", {
				"origin": origin, "forward": forward, "world_pos": swing_pos, "target_pos": hit_point,
			})
			if sp_dist > 0.5:
				_enqueue_spell_stage(seq, canon_school, "detonation", clampf(sp_dist / sp_speed, 0.06, 0.45), origin, forward, hit_point, hit_count > 0, action_result.get("reactions", []) as Array)
			else:
				fb.play_spell_stage(seq, canon_school, "detonation", {
					"origin": origin, "forward": forward, "world_pos": hit_point, "hit": hit_count > 0,
				})
		return {"ok": true, "action_seq": seq, "school_id": canon_school}

	var phase: String = "swing"
	match action_name:
		"bow_draw":
			phase = "draw"
		"bow_release", "crossbow_fire":
			phase = "release"
			if w != null and w.player != null and w.player.has_method("set_bow_draw_feel"):
				w.player.call("set_bow_draw_feel", 0.0, 0.0)
		"crossbow_reload":
			phase = "reload"
		"guard":
			phase = "block"
		"bash":
			phase = "bash"
		"parry":
			phase = "parry"
		_:
			phase = "swing"
	fb.play_weapon_style(seq, style_id, phase, feedback_meta)
	if hit_count > 0 and phase in ["swing", "bash", "release"]:
		var impact_meta: Dictionary = feedback_meta.duplicate()
		impact_meta["world_pos"] = hit_point
		fb.play_weapon_style(seq, style_id, "impact", impact_meta)
	return {"ok": true, "action_seq": seq, "style_id": style_id, "phase": phase}


func get_combat_spine_telemetry() -> Dictionary:
	var fb: CombatFeedback = get_combat_feedback()
	return {
		"command_seq": _command_seq,
		"feedback_log_size": fb.get_feedback_log().size(),
		"rejected_feedback_count": fb.rejected_count,
		"selected_spell_school": _selected_spell_school,
		"slot9_bow_drawing": _slot9_bow_drawing,
		"slot9_bow_draw_s": _slot9_bow_draw_s,
		"effect_routes_bound": _effect_routes != null and is_instance_valid(_effect_routes),
		"combat_fx_count": _combat_fx_count,
		"last_dispatched_feedback": _last_dispatched_feedback.duplicate(true),
	}


func set_turn_based_mode(enabled: bool, focus_point: Vector3 = Vector3.ZERO) -> void:
	_mode_turn_based = enabled
	var cam: CombatCamera = get_combat_camera()
	if enabled:
		cam.enter_tactical_overhead(focus_point)
	else:
		cam.exit_tactical_overhead()
	if _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop) and _combat_ecology_loop.has_method("set_turn_based_mode"):
		_combat_ecology_loop.call("set_turn_based_mode", enabled)
	if _context != null:
		_context.emit_domain_event(&"combat.mode_changed", {
			"turn_based": _mode_turn_based,
			"tactical_overhead": cam.is_tactical_overhead(),
		}, _last_tick)


func is_turn_based_mode() -> bool:
	return _mode_turn_based


func set_lock_target(target_id: String) -> void:
	_lock_target_id = target_id.strip_edges()


func get_lock_target() -> String:
	return _lock_target_id


func apply_buff(buff_id: String, duration_ticks: int) -> void:
	var clean: String = buff_id.strip_edges()
	if clean.is_empty() or duration_ticks <= 0:
		return
	apply_status(clean, float(duration_ticks) / 20.0, 1.0, "buff_tick")


func get_status_vfx_presenter() -> StatusVfxPresenterScript:
	if _status_vfx_presenter == null or not is_instance_valid(_status_vfx_presenter):
		_status_vfx_presenter = StatusVfxPresenterScript.new()
		_status_vfx_presenter.name = "SeedStatusVfxPresenter"
		_status_vfx_presenter.ensure_schemas_loaded()
		if _context != null and _context.world_root != null and is_instance_valid(_context.world_root):
			attach_owned_node(_status_vfx_presenter, _context.world_root)
	_ensure_status_schemas_indexed()
	return _status_vfx_presenter


func get_last_ambient_temp_c() -> float:
	return _last_ambient_temp_c


func present_vessel_thermal_signal(sig: Dictionary, delta: float = 0.0) -> Dictionary:
	var w: Variant = _world()
	var vfx_host: Node = null
	if w is Object and is_instance_valid(w):
		var vp: Variant = (w as Object).get("vfx_pool")
		if vp is Node and is_instance_valid(vp):
			vfx_host = vp as Node
	_last_vessel_vfx_frame = Engine.get_process_frames()
	return get_status_vfx_presenter().present_vessel_thermal_signal(sig, vfx_host, delta)


func sync_vessel_thermal_vfx(delta: float, ambient_temp_c: float = NAN) -> Dictionary:
	var frame_id: int = Engine.get_process_frames()
	if is_nan(ambient_temp_c) and frame_id > 0 and frame_id == _last_vessel_vfx_frame and delta <= 0.25:
		return _last_vessel_vfx_stats.duplicate(true)
	var interaction_svc: Variant = _peer(&"world_interaction")
	if interaction_svc == null or not interaction_svc.has_method("get_vessel_fill_spine"):
		return {"vessels_checked": 0, "active_vessels": 0, "particles_emitted": 0}
	var spine_v: Variant = interaction_svc.call("get_vessel_fill_spine")
	if spine_v == null or not is_instance_valid(spine_v) or not spine_v.has_method("list_vessel_ids"):
		return {"vessels_checked": 0, "active_vessels": 0, "particles_emitted": 0}
	var amb: float = _last_ambient_temp_c if is_nan(ambient_temp_c) else ambient_temp_c
	var vids: Array = spine_v.call("list_vessel_ids") as Array
	var active_n: int = 0
	var emitted_n: int = 0
	for vid_v: Variant in vids:
		var vid: String = str(vid_v)
		var sig: Dictionary = spine_v.call("get_thermal_vfx_signal", vid, amb) as Dictionary
		if bool(sig.get("active", false)):
			active_n += 1
		var plan: Dictionary = present_vessel_thermal_signal(sig, delta)
		emitted_n += int(plan.get("particles_emitted", 0))
	_last_vessel_vfx_frame = frame_id
	_last_vessel_vfx_stats = {
		"vessels_checked": vids.size(),
		"active_vessels": active_n,
		"particles_emitted": emitted_n,
		"ambient_temp_c": amb,
	}
	return _last_vessel_vfx_stats.duplicate(true)


func _ensure_status_schemas_indexed() -> void:
	if not _status_defs_by_id.is_empty() and not _chemistry_reactions.is_empty():
		return
	var presenter: StatusVfxPresenterScript = _status_vfx_presenter
	if presenter == null or not is_instance_valid(presenter):
		presenter = StatusVfxPresenterScript.new()
		presenter.ensure_schemas_loaded()
		var st_schema_tmp: Dictionary = presenter.get_status_schema()
		var rx_schema_tmp: Dictionary = presenter.get_reactions_schema()
		presenter.free()
		_index_status_and_reaction_schemas(st_schema_tmp, rx_schema_tmp)
		return
	presenter.ensure_schemas_loaded()
	_index_status_and_reaction_schemas(presenter.get_status_schema(), presenter.get_reactions_schema())


func _index_status_and_reaction_schemas(st_schema: Dictionary, rx_schema: Dictionary) -> void:
	_status_defs_by_id.clear()
	var statuses_v: Variant = st_schema.get("statuses", [])
	if statuses_v is Array:
		for s_raw: Variant in (statuses_v as Array):
			if s_raw is Dictionary:
				var sd: Dictionary = (s_raw as Dictionary).duplicate(true)
				var sid: String = str(sd.get("id", "")).strip_edges().to_lower()
				if not sid.is_empty():
					_status_defs_by_id[sid] = sd
	_chemistry_reactions.clear()
	var rx_v: Variant = rx_schema.get("reactions", [])
	if rx_v is Array:
		for r_raw: Variant in (rx_v as Array):
			if r_raw is Dictionary:
				_chemistry_reactions.append((r_raw as Dictionary).duplicate(true))
	_chemistry_reactions.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return int(a.get("priority", 0)) > int(b.get("priority", 0))
	)


static func normalize_status_id(raw_id: String) -> String:
	var norm: String = raw_id.strip_edges().to_lower().replace("-", "_").replace(" ", "_")
	match norm:
		"cold":
			return "chilled"
		"frostbite", "hypothermia_cold":
			return "frostbitten"
		"desert_heatstroke", "heatstroke", "overheat":
			return "overheated"
		"mire_miasma", "miasma":
			return "poisoned"
		"ash_choke":
			return "poisoned"
		"scald":
			return "scalded"
		"soak":
			return "soaked"
		"oil":
			return "oiled"
		"warm":
			return "warmed"
		"bleed":
			return "bleeding"
		"grievous", "rend":
			return "grievous_wound"
		"shock", "electrified":
			return "shocked"
		"silence", "mute":
			return "silenced"
		"stun", "concuss":
			return "stunned"
		"venom":
			return "envenomed"
		"web", "silk":
			return "webbed"
		"refresh":
			return "refreshed"
		"haste":
			return "hasted"
		"fortify":
			return "fortified"
		_:
			return norm


func has_status(status_id: String) -> bool:
	var norm: String = normalize_status_id(status_id)
	return _unified_statuses.has(norm) or _unified_statuses.has(status_id)


func remove_status(status_id: String) -> bool:
	var norm: String = normalize_status_id(status_id)
	var removed: bool = _unified_statuses.erase(norm)
	if status_id != norm:
		removed = _unified_statuses.erase(status_id) or removed
	_status_dot_accum.erase(norm)
	return removed


func clear_all_statuses() -> void:
	_unified_statuses.clear()
	_status_dot_accum.clear()
	_last_chemistry_reactions.clear()
	_player_physical_state["wetness_01"] = 0.0
	_player_physical_state["oil_01"] = 0.0


func evaluate_chemistry_event(incoming_tag: String) -> Dictionary:
	_ensure_status_schemas_indexed()
	var rx: Dictionary = _evaluate_chemistry_reaction_on_player(incoming_tag)
	if rx.is_empty():
		return {"triggered": false, "id": "", "bonus_damage_multiplier": 1.0}
	_last_chemistry_reactions.append(rx)
	while _last_chemistry_reactions.size() > 16:
		_last_chemistry_reactions.remove_at(0)
	var w_rx: Variant = _world()
	var p_pos_rx: Vector3 = w_rx.player.global_position if (w_rx != null and w_rx.player != null and is_instance_valid(w_rx.player)) else Vector3.ZERO
	if w_rx != null and w_rx.vfx_pool != null and is_instance_valid(w_rx.vfx_pool):
		get_status_vfx_presenter().emit_chemistry_reaction_burst(rx, p_pos_rx, w_rx.vfx_pool)
	for cid_v: Variant in (rx.get("cancels_statuses", []) as Array):
		remove_status(str(cid_v))
	var rx_id: String = str(rx.get("id", ""))
	var t_delta: float = float(rx.get("temp_delta_c", 0.0))
	_player_physical_state["temperature_c"] = clampf(float(_player_physical_state.get("temperature_c", 20.0)) + t_delta, -273.15, 2500.0)
	var spawned_ids: Array = rx.get("spawned_statuses", []) as Array
	var bonus_stacks: int = int(rx.get("bonus_stacks", 0))
	var pot_mul: float = float(rx.get("potency_multiplier", 1.0))
	for sid_v: Variant in spawned_ids:
		var sid_s: String = str(sid_v)
		var passes: int = maxi(1, bonus_stacks if sid_s == "burning" and bonus_stacks > 0 else 1)
		for _p: int in range(passes):
			_upsert_unified_status(sid_s, -1.0, pot_mul, "reaction:" + rx_id, "", Color(0, 0, 0, 0))
	var out: Dictionary = rx.duplicate(true)
	out["triggered"] = true
	return out


func get_unified_statuses() -> Dictionary:
	return _unified_statuses.duplicate(true)


func is_player_silenced() -> bool:
	return has_status("silenced")


func is_player_stunned() -> bool:
	return has_status("stunned") or has_status("frozen")


func get_player_healing_multiplier() -> float:
	var mul: float = 1.0
	if has_status("grievous_wound"):
		mul *= 0.5
	if has_status("envenomed"):
		mul *= 0.75
	return clampf(mul, 0.0, 4.0)


func apply_player_healing(hp_delta: float, stamina_delta: float = 0.0) -> Dictionary:
	var heal_mul: float = get_player_healing_multiplier()
	var eff_hp: float = (hp_delta * heal_mul) if hp_delta > 0.0 else hp_delta
	var w: Variant = _world()
	if w != null and w.player != null and is_instance_valid(w.player) and w.player.has_method("restore_vitals"):
		w.player.restore_vitals(eff_hp, stamina_delta)
	return {
		"ok": true,
		"raw_hp_delta": hp_delta,
		"effective_hp_delta": eff_hp,
		"healing_multiplier": heal_mul,
		"stamina_delta": stamina_delta,
	}


func get_player_physical_state() -> Dictionary:
	return _player_physical_state.duplicate(true)


func set_player_physical_state(patch: Dictionary) -> Dictionary:
	for k_v: Variant in patch.keys():
		var k: String = str(k_v)
		_player_physical_state[k] = patch[k_v]
	_player_physical_state["temperature_c"] = clampf(float(_player_physical_state.get("temperature_c", 20.0)), -273.15, 2500.0)
	_player_physical_state["wetness_01"] = clampf(float(_player_physical_state.get("wetness_01", 0.0)), 0.0, 1.0)
	_player_physical_state["oil_01"] = clampf(float(_player_physical_state.get("oil_01", 0.0)), 0.0, 1.0)
	_player_physical_state["delta_t_c"] = snappedf(
		float(_player_physical_state["temperature_c"]) - float(_player_physical_state.get("ambient_temp_c", _last_ambient_temp_c)),
		0.01
	)
	return get_player_physical_state()


static func step_entity_thermal(phys: Dictionary, ambient_temp_c: float, dt_s: float) -> Dictionary:
	var out: Dictionary = phys.duplicate(true)
	var t_cur: float = clampf(float(out.get("temperature_c", 20.0)), -273.15, 2500.0)
	var wet: float = clampf(float(out.get("wetness_01", 0.0)), 0.0, 1.0)
	var oil: float = clampf(float(out.get("oil_01", 0.0)), 0.0, 1.0)
	var ig_c: float = clampf(float(out.get("ignition_c", 220.0)), 60.0, 1200.0)
	var rate: float = clampf(float(out.get("thermal_rate_per_s", 0.08)), 0.001, 4.0)
	var amb: float = clampf(ambient_temp_c, -273.15, 2500.0)
	if dt_s > 0.0:
		var decay: float = exp(-rate * dt_s)
		t_cur = amb + (t_cur - amb) * decay
		if t_cur > 12.0 and wet > 0.0:
			var dry_rate: float = 0.02 + clampf((t_cur - 12.0) / 180.0, 0.0, 0.35)
			wet = clampf(wet - dry_rate * dt_s, 0.0, 1.0)
	var eff_ig: float = minf(ig_c, 120.0) if oil >= 0.2 else ig_c
	out["temperature_c"] = t_cur
	out["wetness_01"] = wet
	out["oil_01"] = oil
	out["ignition_c"] = ig_c
	out["ambient_temp_c"] = amb
	out["delta_t_c"] = snappedf(t_cur - amb, 0.01)
	out["can_ignite"] = (t_cur >= eff_ig) and (wet < 0.2)
	out["can_freeze"] = (wet >= 0.25) and (t_cur <= 0.0)
	return out


func degrade_equipment(slot_id: String, wear_delta: float, reason: String = "combat_wear") -> Dictionary:
	var slot: String = slot_id.strip_edges().to_lower()
	if slot.is_empty():
		slot = "weapon"
	var cur: float = clampf(float(_equipment_durability.get(slot, 1.0)), 0.0, 1.0)
	var delta_w: float = maxf(0.0, wear_delta)
	var next_d: float = clampf(cur - delta_w, 0.0, 1.0)
	_equipment_durability[slot] = next_d
	var wear_01: float = clampf(1.0 - next_d, 0.0, 1.0)
	var w: Variant = _world()
	if w != null and w.has_method("submit_runtime_command"):
		w.call("submit_runtime_command", "degrade_equipment", {
			"slot_key": slot,
			"wear_delta": delta_w,
			"reason": reason,
		})
	return {
		"ok": true,
		"slot": slot,
		"durability_01": snappedf(next_d, 0.0001),
		"durability_wear_01": snappedf(wear_01, 0.0001),
		"worn": next_d < 0.55,
		"damaged": next_d < 0.25,
		"broken": next_d <= 0.0,
		"reason": reason,
	}


func repair_equipment(slot_id: String, restore_delta: float = 1.0, reason: String = "repair") -> Dictionary:
	var slot: String = slot_id.strip_edges().to_lower()
	if slot.is_empty():
		slot = "weapon"
	var cur: float = clampf(float(_equipment_durability.get(slot, 1.0)), 0.0, 1.0)
	var delta_r: float = maxf(0.0, restore_delta)
	var next_d: float = clampf(cur + delta_r, 0.0, 1.0)
	var runtime_synced: bool = false
	var w: Variant = _world()
	if w != null:
		var payload: Dictionary = {
			"slot_key": slot,
			"restore_delta": delta_r,
			"reason": reason,
		}
		var reply_v: Variant = null
		if w.has_method("submit_status_command"):
			reply_v = w.call("submit_status_command", "repair_equipment", payload)
		elif w.has_method("submit_runtime_command"):
			var rt: Variant = w.get("_runtime_node")
			if rt != null and is_instance_valid(rt):
				reply_v = w.call("submit_runtime_command", "repair_equipment", payload)
		if reply_v is Dictionary:
			var reply: Dictionary = reply_v as Dictionary
			if bool(reply.get("ok", false)):
				var auth_d: Variant = _extract_durability_from_receipt(reply)
				if auth_d != null:
					next_d = clampf(float(auth_d), 0.0, 1.0)
					runtime_synced = true
	_equipment_durability[slot] = next_d
	_notify_equipment_wear_presenter(slot, next_d)
	var wear_01: float = clampf(1.0 - next_d, 0.0, 1.0)
	return {
		"ok": true,
		"slot": slot,
		"durability_01": snappedf(next_d, 0.0001),
		"durability_wear_01": snappedf(wear_01, 0.0001),
		"worn": next_d < 0.55,
		"damaged": next_d < 0.25,
		"broken": next_d <= 0.0,
		"runtime_synced": runtime_synced,
		"reason": reason,
	}


func _extract_durability_from_receipt(reply: Dictionary) -> Variant:
	if reply.has("durability_01"):
		var raw_top: Variant = reply["durability_01"]
		if (raw_top is float or raw_top is int) and not is_nan(float(raw_top)):
			return float(raw_top)
	for nested_key: String in ["result", "value", "data"]:
		var nested_v: Variant = reply.get(nested_key, null)
		if nested_v is Dictionary and (nested_v as Dictionary).has("durability_01"):
			var raw_nested: Variant = (nested_v as Dictionary)["durability_01"]
			if (raw_nested is float or raw_nested is int) and not is_nan(float(raw_nested)):
				return float(raw_nested)
	return null


func _notify_equipment_wear_presenter(slot: String, durability_01: float) -> void:
	var presenter: StatusVfxPresenterScript = get_status_vfx_presenter()
	if presenter == null or not is_instance_valid(presenter):
		return
	var w: Variant = _world()
	var p_pos: Vector3 = Vector3.ZERO
	var player_visual: Node3D = null
	var vfx_pool: Node = null
	if w != null:
		var p_node: Variant = w.get("player")
		if p_node is Node3D and is_instance_valid(p_node):
			p_pos = (p_node as Node3D).global_position
			player_visual = p_node as Node3D
		var rig_node: Variant = w.get("_hero_avatar_rig_v2")
		if rig_node is Node3D and is_instance_valid(rig_node):
			player_visual = rig_node as Node3D
		var pool_node: Variant = w.get("vfx_pool")
		if pool_node is Node and is_instance_valid(pool_node):
			vfx_pool = pool_node as Node
	presenter.present_entity_state(
		"equipment:" + slot,
		p_pos,
		null,
		[],
		"metal",
		"metal_equipment",
		_last_ambient_temp_c,
		_last_ambient_temp_c,
		0.0,
		durability_01,
		null,
		0.0
	)
	if slot == "garment":
		presenter.present_entity_state(
			"player",
			p_pos,
			player_visual,
			_unified_statuses.keys(),
			"organic_flesh",
			"living_actor",
			float(_player_physical_state.get("temperature_c", _last_ambient_temp_c)),
			_last_ambient_temp_c,
			float(_player_physical_state.get("wetness_01", 0.0)),
			durability_01,
			vfx_pool,
			0.0
		)


func get_equipment_durability(slot_id: String) -> float:
	return clampf(float(_equipment_durability.get(slot_id.strip_edges().to_lower(), 1.0)), 0.0, 1.0)


func get_all_equipment_durability() -> Dictionary:
	return _equipment_durability.duplicate(true)


func apply_status(
	status_id: String,
	duration_s: float = -1.0,
	potency: float = 1.0,
	source: String = "combat",
	label_override: String = "",
	color_override: Color = Color(0.0, 0.0, 0.0, 0.0),
	sync_runtime: bool = true
) -> Dictionary:
	_ensure_status_schemas_indexed()
	var norm_id: String = normalize_status_id(status_id)
	if norm_id.is_empty():
		return {"ok": false, "reason": "empty_status_id"}
	var def: Dictionary = _status_defs_by_id.get(norm_id, {}) as Dictionary

	# 1. Evaluate deterministic chemistry reactions first
	var rx: Dictionary = _evaluate_chemistry_reaction_on_player(norm_id)
	if not rx.is_empty():
		_last_chemistry_reactions.append(rx)
		while _last_chemistry_reactions.size() > 16:
			_last_chemistry_reactions.remove_at(0)
		var w_rx: Variant = _world()
		var p_pos_rx: Vector3 = w_rx.player.global_position if (w_rx != null and w_rx.player != null and is_instance_valid(w_rx.player)) else Vector3.ZERO
		if w_rx != null and w_rx.vfx_pool != null and is_instance_valid(w_rx.vfx_pool):
			get_status_vfx_presenter().emit_chemistry_reaction_burst(rx, p_pos_rx, w_rx.vfx_pool)
		var sfx_id: String = str(rx.get("sfx_cue", ""))
		if w_rx != null and not sfx_id.is_empty():
			w_rx.call("_play_sfx", sfx_id, p_pos_rx)
		for cid_v: Variant in (rx.get("cancels_statuses", []) as Array):
			remove_status(str(cid_v))
		var rx_id: String = str(rx.get("id", ""))
		var spawned_ids: Array = rx.get("spawned_statuses", []) as Array
		var bonus_stacks: int = int(rx.get("bonus_stacks", 0))
		var pot_mul: float = float(rx.get("potency_multiplier", 1.0))
		var t_delta: float = float(rx.get("temp_delta_c", 0.0))
		_player_physical_state["temperature_c"] = clampf(float(_player_physical_state.get("temperature_c", 20.0)) + t_delta, -273.15, 2500.0)
		for sid_v: Variant in spawned_ids:
			var sid_s: String = str(sid_v)
			var passes: int = maxi(1, bonus_stacks if sid_s == "burning" and bonus_stacks > 0 else 1)
			for _p: int in range(passes):
				_upsert_unified_status(sid_s, duration_s, potency * pot_mul, "reaction:" + rx_id, "", Color(0, 0, 0, 0))
		if sync_runtime:
			_sync_status_to_rust_runtime(norm_id, duration_s, potency, source)
		return {
			"ok": true,
			"status_id": norm_id,
			"reaction": rx,
			"spawned_statuses": spawned_ids,
			"cancelled_statuses": rx.get("cancels_statuses", []),
		}

	# 2. Check blocked_by_tags
	var blocked_tags: Array = def.get("blocked_by_tags", []) as Array
	if not blocked_tags.is_empty():
		for existing_id_v: Variant in _unified_statuses.keys():
			var existing_def: Dictionary = _status_defs_by_id.get(str(existing_id_v), {}) as Dictionary
			var existing_tags: Array = existing_def.get("tags", []) as Array
			for bt: Variant in blocked_tags:
				if existing_tags.has(str(bt)):
					return {"ok": false, "blocked": true, "blocked_by": str(existing_id_v), "status_id": norm_id}

	# 3. Cancel conflicting statuses via cancels_tags
	var cancelled: Array[String] = []
	var cancels_tags: Array = def.get("cancels_tags", []) as Array
	if not cancels_tags.is_empty():
		for existing_id_v: Variant in _unified_statuses.keys():
			var eid: String = str(existing_id_v)
			var existing_def: Dictionary = _status_defs_by_id.get(eid, {}) as Dictionary
			var existing_tags: Array = existing_def.get("tags", []) as Array
			var should_cancel: bool = false
			for ct: Variant in cancels_tags:
				if eid == str(ct) or existing_tags.has(str(ct)):
					should_cancel = true
					break
			if should_cancel:
				cancelled.append(eid)
		for cid: String in cancelled:
			remove_status(cid)

	var entry: Dictionary = _upsert_unified_status(norm_id, duration_s, potency, source, label_override, color_override)
	_apply_status_physical_side_effects(norm_id)
	if sync_runtime:
		_sync_status_to_rust_runtime(norm_id, duration_s, potency, source)
	return {
		"ok": true,
		"status_id": norm_id,
		"entry": entry,
		"cancelled_statuses": cancelled,
		"reaction": {},
	}


func _upsert_unified_status(
	norm_id: String,
	duration_s: float,
	potency: float,
	source: String,
	label_override: String,
	color_override: Color
) -> Dictionary:
	var def: Dictionary = _status_defs_by_id.get(norm_id, {}) as Dictionary
	var default_dur_s: float = float(def.get("default_duration_ticks", 160)) / 20.0
	var is_perm: bool = (duration_s < 0.0 and not label_override.is_empty() and norm_id == "blade_quenched")
	var eff_dur: float = -1.0 if is_perm else (duration_s if duration_s > 0.0 else default_dur_s)
	var stack_policy: String = str(def.get("stack_policy", "Refresh"))
	var max_stacks: int = maxi(1, int(def.get("max_stacks", 1)))
	var label_s: String = label_override if not label_override.strip_edges().is_empty() else str(def.get("label_zh", norm_id))
	var col_hex: String = str(def.get("color_hex", "#8de1cf"))
	var col: Color = color_override if color_override.a > 0.01 else Color(col_hex)
	var stacks: int = 1
	var eff_potency: float = maxf(0.1, potency)

	if _unified_statuses.has(norm_id):
		var prev: Dictionary = _unified_statuses[norm_id] as Dictionary
		var prev_stacks: int = maxi(1, int(prev.get("stacks", 1)))
		var prev_pot: float = float(prev.get("potency", 1.0))
		if stack_policy == "ReplaceStronger" and eff_potency < prev_pot:
			return prev
		if stack_policy == "Stack":
			stacks = mini(max_stacks, prev_stacks + 1)
		eff_potency = maxf(eff_potency, prev_pot)
		if eff_dur > 0.0 and float(prev.get("remaining_s", 0.0)) > eff_dur:
			eff_dur = float(prev.get("remaining_s", eff_dur))

	var entry: Dictionary = {
		"id": norm_id,
		"label": label_s,
		"remaining_s": eff_dur,
		"duration_s": eff_dur if eff_dur > 0.0 else default_dur_s,
		"stacks": stacks,
		"potency": eff_potency,
		"color": col,
		"source": source,
		"polarity": str(def.get("polarity", "buff")),
		"icon_kind": str(def.get("icon_kind", norm_id)),
		"category": str(def.get("category", "general")),
	}
	_unified_statuses[norm_id] = entry
	return entry


func _apply_status_physical_side_effects(norm_id: String) -> void:
	match norm_id:
		"wet":
			_player_physical_state["wetness_01"] = maxf(float(_player_physical_state.get("wetness_01", 0.0)), 0.55)
		"soaked":
			_player_physical_state["wetness_01"] = 1.0
		"oiled":
			_player_physical_state["oil_01"] = 0.85
		"burning":
			_player_physical_state["wetness_01"] = 0.0
			_player_physical_state["temperature_c"] = maxf(float(_player_physical_state.get("temperature_c", 20.0)), 260.0)
		"frozen":
			_player_physical_state["temperature_c"] = minf(float(_player_physical_state.get("temperature_c", 20.0)), -5.0)
		"chilled", "frostbitten":
			_player_physical_state["temperature_c"] = minf(float(_player_physical_state.get("temperature_c", 20.0)), 2.0)


func _evaluate_chemistry_reaction_on_player(incoming_tag: String) -> Dictionary:
	var tag: String = incoming_tag.strip_edges().to_lower()
	for rx: Dictionary in _chemistry_reactions:
		var existing_any: Array = rx.get("existing_any", []) as Array
		var incoming_any: Array = rx.get("incoming_any", []) as Array
		var sym: bool = bool(rx.get("symmetric", false))
		var fwd_match: bool = incoming_any.has(tag) and _player_has_any_status(existing_any)
		var rev_match: bool = sym and existing_any.has(tag) and _player_has_any_status(incoming_any)
		if fwd_match or rev_match:
			return rx.duplicate(true)
	return {}


func _player_has_any_status(ids: Array) -> bool:
	for id_v: Variant in ids:
		var sid: String = str(id_v).strip_edges().to_lower()
		if _unified_statuses.has(sid):
			return true
	return false


func _sync_status_to_rust_runtime(status_id: String, duration_s: float, potency: float, source: String) -> void:
	var w: Variant = _world()
	if w == null or not w.has_method("submit_runtime_command"):
		return
	var rt: Variant = w.get("_runtime_node")
	if rt == null or not is_instance_valid(rt):
		return
	var ticks: int = maxi(20, int(round(maxf(duration_s, 1.0) * 20.0)))
	w.call("submit_runtime_command", "apply_status", {
		"entity_id": 1,
		"status_id": status_id,
		"duration_ticks": ticks,
		"potency": potency,
		"source_key": source,
	})


func resolve_channel_interaction(
	source_state: Dictionary,
	target_archetype: String,
	channel: String,
	payload_tag: String = "",
	apply_to_player: bool = true
) -> Dictionary:
	_ensure_status_schemas_indexed()
	var ch: String = channel.strip_edges().to_lower()
	var arch: String = str(source_state.get("archetype", target_archetype)).strip_edges().to_lower()
	var temp_c: float = float(source_state.get("temperature_c", 20.0))
	var wet_01: float = clampf(float(source_state.get("wetness_01", 0.0)), 0.0, 1.0)
	var oil_01: float = clampf(float(source_state.get("oil_01", 0.0)), 0.0, 1.0)
	var ig_c: float = minf(float(source_state.get("ignition_c", 220.0)), 120.0) if oil_01 >= 0.2 else float(source_state.get("ignition_c", 220.0))
	var can_ignite: bool = (temp_c >= ig_c) and (wet_01 < 0.2)
	var tag: String = payload_tag.strip_edges().to_lower().replace("-", "_").replace(" ", "_")

	var applied_statuses: Array[Dictionary] = []
	var contact_damage: float = 0.0
	var damage_kind: String = ""
	var wear_result: Dictionary = {}
	var reaction_out: Dictionary = {}

	var presenter: StatusVfxPresenterScript = get_status_vfx_presenter()
	var schema_channels: Dictionary = presenter.get_status_schema().get("channel_rules", {}) as Dictionary

	match ch:
		"on_consume":
			var rules_c: Array = schema_channels.get("on_consume", []) as Array
			for r_raw: Variant in rules_c:
				if not (r_raw is Dictionary):
					continue
				var r: Dictionary = r_raw as Dictionary
				if str(r.get("archetype", "")) != arch:
					continue
				if temp_c >= float(r.get("min_temp_c", -9999.0)) and temp_c <= float(r.get("max_temp_c", 9999.0)):
					contact_damage = float(r.get("contact_damage", 0.0))
					damage_kind = str(r.get("damage_kind", ""))
					for st_raw: Variant in (r.get("statuses", []) as Array):
						if st_raw is Dictionary:
							var sd: Dictionary = st_raw as Dictionary
							var sid: String = str(sd.get("status_id", ""))
							var dur_s: float = float(sd.get("duration_ticks", 300)) / 20.0
							var pot: float = float(sd.get("potency", 1.0))
							applied_statuses.append({"status_id": sid, "duration_s": dur_s, "potency": pot})
							if apply_to_player:
								apply_status(sid, dur_s, pot, "channel:on_consume")
					break
		"on_contact":
			var rules_ct: Array = schema_channels.get("on_contact", []) as Array
			var matched_ct: bool = false
			for r_raw: Variant in rules_ct:
				if not (r_raw is Dictionary):
					continue
				var r: Dictionary = r_raw as Dictionary
				if str(r.get("archetype", "")) != arch:
					continue
				if temp_c >= float(r.get("min_temp_c", -9999.0)) and temp_c <= float(r.get("max_temp_c", 9999.0)):
					if arch == "hearth_prop" and not can_ignite:
						continue
					matched_ct = true
					contact_damage = float(r.get("contact_damage", 0.0))
					damage_kind = str(r.get("damage_kind", ""))
					for st_raw: Variant in (r.get("statuses", []) as Array):
						if st_raw is Dictionary:
							var sd: Dictionary = st_raw as Dictionary
							var sid: String = str(sd.get("status_id", ""))
							var dur_s: float = float(sd.get("duration_ticks", 160)) / 20.0
							var pot: float = float(sd.get("potency", 1.0))
							applied_statuses.append({"status_id": sid, "duration_s": dur_s, "potency": pot})
							if apply_to_player:
								apply_status(sid, dur_s, pot, "channel:on_contact")
					break
			if not matched_ct and arch == "liquid_hazard":
				applied_statuses.append({"status_id": "wet", "duration_s": 8.0, "potency": 0.75})
				if apply_to_player:
					apply_status("wet", 8.0, 0.75, "channel:on_contact")
		"on_hit":
			var hit_map: Dictionary = schema_channels.get("on_hit", {}) as Dictionary
			var mapped_id: String = str(hit_map.get(tag, normalize_status_id(tag)))
			if tag in ["blunt", "heavy_physical", "hammer"]:
				var rx_blunt: Dictionary = _evaluate_chemistry_reaction_on_player(tag)
				if not rx_blunt.is_empty():
					reaction_out = rx_blunt
					if apply_to_player:
						apply_status(tag, 6.0, 1.0, "channel:on_hit")
			elif not mapped_id.is_empty() and _status_defs_by_id.has(mapped_id):
				applied_statuses.append({"status_id": mapped_id, "duration_s": -1.0, "potency": 1.0})
				if apply_to_player:
					var res_h: Dictionary = apply_status(mapped_id, -1.0, 1.0, "channel:on_hit")
					if res_h.has("reaction") and not (res_h["reaction"] as Dictionary).is_empty():
						reaction_out = res_h["reaction"] as Dictionary
		"on_tick":
			if can_ignite:
				applied_statuses.append({"status_id": "burning", "duration_s": 8.0, "potency": 1.0})
				if apply_to_player:
					apply_status("burning", 8.0, 1.0, "channel:on_tick")
			elif wet_01 >= 0.25 and temp_c <= 0.0:
				applied_statuses.append({"status_id": "frozen", "duration_s": 5.0, "potency": 1.0})
				if apply_to_player:
					apply_status("frozen", 5.0, 1.0, "channel:on_tick")
		"on_wear":
			var wear_map: Dictionary = schema_channels.get("on_wear", {}) as Dictionary
			var wear_val: float = float(wear_map.get(tag, 0.015))
			var slot_name: String = "shield" if (target_archetype == "shield" or tag.begins_with("shield")) else ("garment" if target_archetype == "garment" else ("tool" if tag.begins_with("tool") else "weapon"))
			wear_result = degrade_equipment(slot_name, wear_val, "channel:on_wear:" + tag)

	if apply_to_player and contact_damage > 0.0:
		var w_dmg: Variant = _world()
		if w_dmg != null and w_dmg.player != null and is_instance_valid(w_dmg.player) and w_dmg.player.has_method("apply_damage"):
			w_dmg.player.apply_damage(contact_damage)

	return {
		"ok": true,
		"channel": ch,
		"archetype": arch,
		"applied_statuses": applied_statuses,
		"contact_damage": contact_damage,
		"damage_kind": damage_kind,
		"wear": wear_result,
		"reaction": reaction_out,
	}


func get_last_chemistry_reactions() -> Array[Dictionary]:
	return _last_chemistry_reactions.duplicate(true)


func submit_combat_action(action_kind: String, payload: Dictionary = {}) -> Dictionary:
	var clean: String = action_kind.strip_edges()
	if clean.is_empty():
		return {"ok": false, "reason": "empty_action_kind"}
	_command_seq += 1
	var normalized_payload: Dictionary = payload.duplicate(true)
	if normalized_payload.has("archetype"):
		var resolved_arch: String = resolve_archetype_id(str(normalized_payload["archetype"]))
		if not resolved_arch.is_empty():
			normalized_payload["canonical_archetype"] = resolved_arch
	var receipt: Dictionary = {
		"ok": true,
		"command_seq": _command_seq,
		"action_kind": clean,
		"turn_based": _mode_turn_based,
		"lock_target_id": _lock_target_id,
		"tick": _last_tick,
		"payload": normalized_payload,
	}
	if clean == "end_turn" and _mode_turn_based and _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop):
		receipt["companion_actions"] = resolve_tactical_companion_turns(_lock_target_id)
	get_combat_feedback().publish_action(_command_seq, {"action_kind": clean, "turn_based": _mode_turn_based})
	if _context != null:
		_context.emit_domain_event(&"combat.action_submitted", receipt, _last_tick)
	return receipt


# ------------------------------------------------------------------------------
# M4-05 Deepwell Floor Boss Dual-Clock Encounter Bridge (RealTime & TacticalTurns)
# ------------------------------------------------------------------------------

func start_deepwell_boss_encounter(clock_mode: String = "real_time", seed_override: int = -1) -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "reason": "world_unavailable"}
	if w._dungeon_delve == null or not is_instance_valid(w._dungeon_delve):
		return {"ok": false, "reason": "dungeon_delve_unavailable"}
	if not bool(w._dungeon_delve.call("is_in_dungeon")):
		return {"ok": false, "reason": "not_in_dungeon"}
	if _combat_ecology_loop == null or not is_instance_valid(_combat_ecology_loop):
		return {"ok": false, "reason": "combat_loop_unavailable"}

	var norm_clock: String = clock_mode.strip_edges().to_lower()
	if norm_clock in ["realtime", "real_time"]:
		norm_clock = "real_time"
	elif norm_clock in ["tactical", "turn_based", "tactical_turns"]:
		norm_clock = "tactical_turns"
	else:
		return {"ok": false, "reason": "invalid_clock_mode", "clock_mode": clock_mode}

	var boss_rec: Dictionary = {}
	var d_mons: Array = w._dungeon_delve.call("get_active_monsters") as Array
	for m_raw: Variant in d_mons:
		if m_raw is Dictionary and bool((m_raw as Dictionary).get("is_boss", false)) and bool((m_raw as Dictionary).get("alive", true)):
			boss_rec = m_raw as Dictionary
			break
	if boss_rec.is_empty():
		return {"ok": false, "reason": "no_living_deepwell_boss"}

	if not bool(_combat_ecology_loop.call("has_dual_mode_backend")):
		_combat_ecology_loop.call("attach_dual_mode_combat")
	var backend_name: String = str(_combat_ecology_loop.call("get_dual_mode_backend_name"))
	var floor_idx: int = int(w._dungeon_delve.call("get_current_floor"))
	var boss_id: String = str(boss_rec.get("id", "dw_boss"))
	var boss_node: Node3D = boss_rec.get("node", null) as Node3D
	var boss_pos: Vector3 = boss_node.global_position if (boss_node != null and is_instance_valid(boss_node)) else Vector3(0.0, -180.0, -50.5)

	var tactical: bool = (norm_clock == "tactical_turns")
	var enc_seed: int = seed_override if seed_override >= 0 else (int(w._world_seed) + floor_idx * 977)
	var started: Dictionary = _combat_ecology_loop.call("start_dual_mode_encounter", enc_seed, tactical) as Dictionary
	if not bool(started.get("ok", false)):
		return {"ok": false, "reason": "dual_encounter_start_failed", "detail": started}

	set_turn_based_mode(tactical, boss_pos)
	if str(_combat_ecology_loop.call("get_active_combat_clock")) != norm_clock:
		_combat_ecology_loop.call("set_combat_clock", norm_clock)

	var initial_state: Dictionary = _read_dual_combat_state()
	var boss_unit: Dictionary = (initial_state.get("combatants", {}) as Dictionary).get("apex_boss_1", {}) as Dictionary
	var init_phase: int = maxi(1, int(boss_unit.get("boss_phase", 1)))
	var coins_before: int = int(w._inventory.get("copper", 0))

	_deepwell_boss_session = {
		"active": true,
		"floor_index": floor_idx,
		"boss_id": boss_id,
		"boss_name_zh": str(boss_rec.get("name_zh", boss_id)),
		"encounter_id": str(started.get("encounter_id", "")),
		"clock_mode": norm_clock,
		"tactical_overhead_engaged": get_combat_camera().is_tactical_overhead(),
		"seed": enc_seed,
		"backend": backend_name,
		"initial_boss_hp": float(boss_unit.get("hp", 420.0)),
		"current_boss_hp": float(boss_unit.get("hp", 420.0)),
		"current_phase": init_phase,
		"phases_observed": [init_phase],
		"phase_transitions": [],
		"boss_actions_observed": [],
		"loot_items": [],
		"exchanges": 0,
		"boss_defeated": false,
		"floor_settlement": {},
		"coins_before": coins_before,
		"coins_after": coins_before,
		"coins_awarded": 0,
		"conservation_ok": false,
		"receipt_digest_sha256": "",
	}
	return {
		"ok": true,
		"floor_index": floor_idx,
		"boss_id": boss_id,
		"clock_mode": norm_clock,
		"backend": backend_name,
		"seed": enc_seed,
		"tactical_overhead": get_combat_camera().is_tactical_overhead(),
		"initial_boss_hp": float(_deepwell_boss_session["initial_boss_hp"]),
		"initial_phase": init_phase,
	}


func step_deepwell_boss_exchange(weapon_id: String = "cinder_bolt") -> Dictionary:
	var w: Variant = _world()
	if w == null or _deepwell_boss_session.is_empty() or not bool(_deepwell_boss_session.get("active", false)):
		return {"ok": false, "reason": "no_active_deepwell_boss_session"}
	if _combat_ecology_loop == null or not is_instance_valid(_combat_ecology_loop):
		return {"ok": false, "reason": "combat_loop_unavailable"}

	var clock_mode: String = str(_deepwell_boss_session.get("clock_mode", "real_time"))
	var tactical: bool = (clock_mode == "tactical_turns")
	var fb: CombatFeedback = get_combat_feedback()
	var events_accum: Array = []

	# Pick an affordable weapon natively from hero's current stamina/mana pool
	var chosen_weapon: String = _pick_affordable_hero_weapon(weapon_id)
	var preview_ok: bool = true
	var hero_receipt: Dictionary = {}
	if tactical:
		_combat_ecology_loop.call("settle_actor_recovery", "hero")
		var pv: Dictionary = _combat_ecology_loop.call("preview_tactical_command", "hero", chosen_weapon, "apex_boss_1") as Dictionary
		preview_ok = bool(pv.get("ok", false)) and bool(pv.get("can_execute", false))
		hero_receipt = _combat_ecology_loop.call("submit_dual_intent", {
			"actor_id": "hero",
			"kind": "use_weapon",
			"weapon_id": chosen_weapon,
			"target_id": "apex_boss_1",
			"clock": "tactical_turns",
			"resolve_immediately_in_turn": true,
		}) as Dictionary
		events_accum.append_array(hero_receipt.get("events", []) as Array)
		# Hero raises Guard stance natively before boss turn to brace against boss signature attacks
		var grd_tac: Dictionary = _combat_ecology_loop.call("submit_dual_intent", {
			"actor_id": "hero",
			"kind": "defend",
			"defense_kind": "guard",
			"duration_ms": 2500,
			"clock": "tactical_turns",
		}) as Dictionary
		events_accum.append_array(grd_tac.get("events", []) as Array)
	else:
		hero_receipt = _combat_ecology_loop.call("submit_dual_intent", {
			"actor_id": "hero",
			"kind": "use_weapon",
			"weapon_id": chosen_weapon,
			"target_id": "apex_boss_1",
			"clock": "real_time",
		}) as Dictionary
		events_accum.append_array(hero_receipt.get("events", []) as Array)
		for _s: int in range(28):
			var step_res: Dictionary = _combat_ecology_loop.call("step_dual_combat", 0.05) as Dictionary
			events_accum.append_array(step_res.get("events", []) as Array)

	_combat_ecology_loop.call("route_dual_events_to_feedback", events_accum, fb)
	_record_boss_events(events_accum)

	var state_after_hero: Dictionary = _read_dual_combat_state()
	var boss_unit: Dictionary = (state_after_hero.get("combatants", {}) as Dictionary).get("apex_boss_1", {}) as Dictionary
	var boss_alive: bool = bool(boss_unit.get("alive", false))
	var boss_phase: int = maxi(1, int(boss_unit.get("boss_phase", 1)))
	_record_boss_phase(boss_phase)

	# Boss counter-action using its phase-canonical signature weapon (once per phase to exercise all 3 signature attacks)
	var boss_action_weapon: String = ""
	if boss_alive:
		var phase_weapon: String = _boss_weapon_for_phase(boss_phase)
		var actions_seen: Array = _deepwell_boss_session.get("boss_actions_observed", []) as Array
		var should_fire_sig: bool = not actions_seen.has(phase_weapon)
		if tactical:
			var end_h: Dictionary = _combat_ecology_loop.call("submit_dual_intent", {
				"actor_id": "hero",
				"kind": "end_turn",
				"clock": "tactical_turns",
			}) as Dictionary
			events_accum.append_array(end_h.get("events", []) as Array)
			boss_action_weapon = _advance_tactical_round_with_boss(phase_weapon, should_fire_sig, events_accum)
			if _combat_ecology_loop.get("_dual_backend") != null:
				var cd_step: Dictionary = _combat_ecology_loop.get("_dual_backend").call("step_dual_combat_ms", 1600) as Dictionary
				events_accum.append_array(cd_step.get("events", []) as Array)
		else:
			if should_fire_sig:
				# Hero raises Guard stance natively before boss signature attack lands
				var grd_rt: Dictionary = _combat_ecology_loop.call("submit_dual_intent", {
					"actor_id": "hero",
					"kind": "defend",
					"defense_kind": "guard",
					"duration_ms": 2500,
					"clock": "real_time",
				}) as Dictionary
				events_accum.append_array(grd_rt.get("events", []) as Array)
				boss_action_weapon = _execute_realtime_boss_counter(phase_weapon, events_accum)
		_combat_ecology_loop.call("route_dual_events_to_feedback", events_accum, fb)
		_record_boss_events(events_accum)

	var final_state: Dictionary = _read_dual_combat_state()
	var final_boss: Dictionary = (final_state.get("combatants", {}) as Dictionary).get("apex_boss_1", {}) as Dictionary
	var final_phase: int = maxi(1, int(final_boss.get("boss_phase", boss_phase)))
	_record_boss_phase(final_phase)
	var final_hp: float = float(final_boss.get("hp", 0.0))
	var final_max_hp: float = maxf(1.0, float(final_boss.get("max_hp", 420.0)))
	var defeated: bool = not bool(final_boss.get("alive", false))

	_deepwell_boss_session["exchanges"] = int(_deepwell_boss_session.get("exchanges", 0)) + 1
	_deepwell_boss_session["current_boss_hp"] = final_hp
	_deepwell_boss_session["current_phase"] = final_phase

	# Sync live HP ratio back onto the underground Deepwell Floor boss monster record
	var target_boss_id: String = str(_deepwell_boss_session.get("boss_id", ""))
	if w._dungeon_delve != null and is_instance_valid(w._dungeon_delve):
		for m_raw: Variant in (w._dungeon_delve.call("get_active_monsters") as Array):
			if m_raw is Dictionary and str((m_raw as Dictionary).get("id", "")) == target_boss_id:
				var m: Dictionary = m_raw as Dictionary
				m["hp"] = float(m.get("max_hp", 280.0)) * clampf(final_hp / final_max_hp, 0.0, 1.0)
				m["boss_phase"] = final_phase
				break

	if defeated and not bool(_deepwell_boss_session.get("boss_defeated", false)):
		_finalize_deepwell_boss_victory(w, final_state)

	return {
		"ok": bool(hero_receipt.get("ok", false)),
		"hero_error": str(hero_receipt.get("error", hero_receipt.get("code", ""))),
		"clock_mode": clock_mode,
		"preview_ok": preview_ok,
		"hero_weapon": chosen_weapon,
		"boss_action_weapon": boss_action_weapon,
		"boss_hp": final_hp,
		"boss_phase": final_phase,
		"phases_observed": (_deepwell_boss_session.get("phases_observed", []) as Array).duplicate(),
		"boss_defeated": bool(_deepwell_boss_session.get("boss_defeated", false)),
		"receipt": get_deepwell_boss_receipt() if bool(_deepwell_boss_session.get("boss_defeated", false)) else {},
	}


func get_deepwell_boss_receipt() -> Dictionary:
	return _deepwell_boss_session.duplicate(true)


func _boss_weapon_for_phase(phase: int) -> String:
	if phase >= 3:
		return "boss_cinder_nova"
	if phase >= 2:
		return "boss_cataclysm_slam"
	return "boss_halberd_sweep"


func _pick_affordable_hero_weapon(preferred: String) -> String:
	var st: Dictionary = _read_dual_combat_state()
	var hero: Dictionary = (st.get("combatants", {}) as Dictionary).get("hero", {}) as Dictionary
	if hero.is_empty():
		return preferred
	var stam: float = float(hero.get("stamina", 0.0))
	var mana_v: float = float(hero.get("mana", 0.0))
	var cds: Dictionary = hero.get("cooldowns_ms", {}) as Dictionary
	var order: Array[String] = [preferred, "cinder_bolt", "longbow_shot", "storm_arc"]
	for wid: String in order:
		if int(cds.get(wid, 0)) > 0:
			continue
		if wid == "longbow_shot" and stam >= 12.0:
			return wid
		if wid == "cinder_bolt" and mana_v >= 14.0:
			return wid
		if wid == "storm_arc" and mana_v >= 18.0:
			return wid
	return preferred


func _read_dual_combat_state() -> Dictionary:
	if _combat_ecology_loop == null or not is_instance_valid(_combat_ecology_loop):
		return {}
	var raw: String = str(_combat_ecology_loop.call("capture_dual_combat_state"))
	if raw.is_empty():
		return {}
	var parsed: Variant = JSON.parse_string(raw)
	return (parsed as Dictionary) if (parsed is Dictionary) else {}


func _record_boss_phase(phase: int) -> void:
	var observed: Array = _deepwell_boss_session.get("phases_observed", []) as Array
	if not observed.has(phase):
		observed.append(phase)
		observed.sort()
		_deepwell_boss_session["phases_observed"] = observed


func _record_boss_events(events: Array) -> void:
	var transitions: Array = _deepwell_boss_session.get("phase_transitions", []) as Array
	for ev_raw: Variant in events:
		if not (ev_raw is Dictionary):
			continue
		var kind_v: Variant = (ev_raw as Dictionary).get("kind", {})
		if not (kind_v is Dictionary):
			continue
		var kind: Dictionary = kind_v as Dictionary
		var ek: String = str(kind.get("event_kind", ""))
		if ek == "boss_phase_changed" and str(kind.get("actor_id", "")) == "apex_boss_1":
			var np: int = int(kind.get("new_phase", 1))
			_record_boss_phase(np)
			transitions.append({
				"previous_phase": int(kind.get("previous_phase", 1)),
				"new_phase": np,
				"sim_ms": int((ev_raw as Dictionary).get("sim_ms", 0)),
			})
	_deepwell_boss_session["phase_transitions"] = transitions


func _execute_realtime_boss_counter(phase_weapon: String, events_accum: Array) -> String:
	var st: Dictionary = _read_dual_combat_state()
	var cmbs: Dictionary = st.get("combatants", {}) as Dictionary
	var boss: Dictionary = cmbs.get("apex_boss_1", {}) as Dictionary
	var hero: Dictionary = cmbs.get("hero", {}) as Dictionary
	if boss.is_empty() or hero.is_empty() or not bool(boss.get("alive", false)):
		return ""
	var bpos_arr: Array = boss.get("position", [11.0, 0.0, 0.0]) as Array
	var hpos_arr: Array = hero.get("position", [0.0, 2.0, 0.0]) as Array
	var bpos := Vector3(float(bpos_arr[0]), float(bpos_arr[1]), float(bpos_arr[2]))
	var hpos := Vector3(float(hpos_arr[0]), float(hpos_arr[1]), float(hpos_arr[2]))
	var req_range: float = 8.5 if phase_weapon == "boss_cinder_nova" else 4.2
	if bpos.distance_to(hpos) > req_range:
		var dir: Vector3 = (hpos - bpos).normalized()
		var step_pos: Vector3 = hpos - dir * maxf(2.6, req_range - 0.8)
		step_pos.y = 0.0
		_combat_ecology_loop.call("submit_dual_intent", {
			"actor_id": "apex_boss_1",
			"kind": "move_to",
			"destination": [step_pos.x, step_pos.y, step_pos.z],
			"clock": "real_time",
		})
	var atk: Dictionary = _combat_ecology_loop.call("submit_dual_intent", {
		"actor_id": "apex_boss_1",
		"kind": "use_weapon",
		"weapon_id": phase_weapon,
		"target_id": "hero",
		"clock": "real_time",
	}) as Dictionary
	events_accum.append_array(atk.get("events", []) as Array)
	if bool(atk.get("ok", false)):
		var actions_seen: Array = _deepwell_boss_session.get("boss_actions_observed", []) as Array
		if not actions_seen.has(phase_weapon):
			actions_seen.append(phase_weapon)
			_deepwell_boss_session["boss_actions_observed"] = actions_seen
		for _i: int in range(20):
			var sr: Dictionary = _combat_ecology_loop.call("step_dual_combat", 0.05) as Dictionary
			events_accum.append_array(sr.get("events", []) as Array)
		return phase_weapon
	return ""


func _advance_tactical_round_with_boss(phase_weapon: String, should_fire_sig: bool, events_accum: Array) -> String:
	var recorded_weapon: String = ""
	for _t: int in range(12):
		var q: Dictionary = _combat_ecology_loop.call("get_turn_queue") as Dictionary
		var active_actor: String = str(q.get("active_actor", ""))
		if active_actor.is_empty() or active_actor == "hero":
			break
		_combat_ecology_loop.call("settle_actor_recovery", active_actor)
		if active_actor == "apex_boss_1":
			var st: Dictionary = _read_dual_combat_state()
			var cmbs: Dictionary = st.get("combatants", {}) as Dictionary
			var boss: Dictionary = cmbs.get("apex_boss_1", {}) as Dictionary
			var hero: Dictionary = cmbs.get("hero", {}) as Dictionary
			if not boss.is_empty() and not hero.is_empty() and bool(boss.get("alive", false)):
				var bpos_arr: Array = boss.get("position", [11.0, 0.0, 0.0]) as Array
				var hpos_arr: Array = hero.get("position", [0.0, 2.0, 0.0]) as Array
				var bpos := Vector3(float(bpos_arr[0]), float(bpos_arr[1]), float(bpos_arr[2]))
				var hpos := Vector3(float(hpos_arr[0]), float(hpos_arr[1]), float(hpos_arr[2]))
				var req_range: float = 8.5 if phase_weapon == "boss_cinder_nova" else 4.2
				if bpos.distance_to(hpos) > req_range:
					var dir: Vector3 = (hpos - bpos).normalized()
					var move_step: float = minf(bpos.distance_to(hpos) - (req_range - 0.5), 3.0)
					if move_step > 0.2:
						var dest: Vector3 = bpos + dir * move_step
						dest.y = 0.0
						var mv: Dictionary = _combat_ecology_loop.call("submit_dual_intent", {
							"actor_id": "apex_boss_1",
							"kind": "move_to",
							"destination": [dest.x, dest.y, dest.z],
							"clock": "tactical_turns",
						}) as Dictionary
						events_accum.append_array(mv.get("events", []) as Array)
				if should_fire_sig:
					var atk: Dictionary = _combat_ecology_loop.call("submit_dual_intent", {
						"actor_id": "apex_boss_1",
						"kind": "use_weapon",
						"weapon_id": phase_weapon,
						"target_id": "hero",
						"clock": "tactical_turns",
						"resolve_immediately_in_turn": true,
					}) as Dictionary
					events_accum.append_array(atk.get("events", []) as Array)
					if bool(atk.get("ok", false)):
						recorded_weapon = phase_weapon
						var actions_seen: Array = _deepwell_boss_session.get("boss_actions_observed", []) as Array
						if not actions_seen.has(phase_weapon):
							actions_seen.append(phase_weapon)
							_deepwell_boss_session["boss_actions_observed"] = actions_seen
		var end_e: Dictionary = _combat_ecology_loop.call("submit_dual_intent", {
			"actor_id": active_actor,
			"kind": "end_turn",
			"clock": "tactical_turns",
		}) as Dictionary
		events_accum.append_array(end_e.get("events", []) as Array)
		if not bool(end_e.get("ok", false)):
			break
	return recorded_weapon


func _finalize_deepwell_boss_victory(w: Variant, final_state: Dictionary) -> void:
	var loot_items: Array[String] = []
	for drop_raw: Variant in (final_state.get("loot_drops", []) as Array):
		if drop_raw is Dictionary and str((drop_raw as Dictionary).get("source_actor_id", "")) == "apex_boss_1":
			for item_v: Variant in ((drop_raw as Dictionary).get("item_ids", []) as Array):
				var item_id: String = str(item_v)
				if not item_id.is_empty():
					loot_items.append(item_id)
					w._inventory[item_id] = int(w._inventory.get(item_id, 0)) + 1
	loot_items.sort()

	var boss_id: String = str(_deepwell_boss_session.get("boss_id", ""))
	var defeat_res: Dictionary = {}
	if w._dungeon_delve != null and is_instance_valid(w._dungeon_delve) and w._dungeon_delve.has_method("defeat_dungeon_monster"):
		defeat_res = w._dungeon_delve.call("defeat_dungeon_monster", boss_id) as Dictionary

	var coins_before: int = int(_deepwell_boss_session.get("coins_before", int(w._inventory.get("copper", 0))))
	w._inventory["copper"] = int(w._inventory.get("copper", 0)) + DEEPWELL_BOSS_BOUNTY_COPPER
	var coins_after: int = int(w._inventory.get("copper", 0))
	var conservation_ok: bool = (coins_after - coins_before) == DEEPWELL_BOSS_BOUNTY_COPPER

	var settlement: Dictionary = defeat_res.get("settlement", {}) as Dictionary
	var floor_idx: int = int(_deepwell_boss_session.get("floor_index", 3))
	var clock_mode: String = str(_deepwell_boss_session.get("clock_mode", "real_time"))
	var phases_obs: Array = (_deepwell_boss_session.get("phases_observed", []) as Array).duplicate()
	phases_obs.sort()

	var digest_body: Dictionary = {
		"floor_index": floor_idx,
		"boss_id": boss_id,
		"clock_mode": clock_mode,
		"phases_observed": phases_obs,
		"loot_items": loot_items,
		"coins_awarded": DEEPWELL_BOSS_BOUNTY_COPPER,
		"floor_cleared": bool(defeat_res.get("floor_cleared", false)),
		"settlement_encounter_id": str(settlement.get("encounter_id", "")),
	}
	var receipt_digest: String = WorldServiceRegistryScript.compute_digest_sha256(digest_body)

	_deepwell_boss_session["active"] = false
	_deepwell_boss_session["boss_defeated"] = true
	_deepwell_boss_session["loot_items"] = loot_items
	_deepwell_boss_session["floor_settlement"] = settlement.duplicate(true)
	_deepwell_boss_session["floor_cleared"] = bool(defeat_res.get("floor_cleared", false))
	_deepwell_boss_session["coins_after"] = coins_after
	_deepwell_boss_session["coins_awarded"] = DEEPWELL_BOSS_BOUNTY_COPPER
	_deepwell_boss_session["conservation_ok"] = conservation_ok
	_deepwell_boss_session["receipt_digest_sha256"] = receipt_digest

	w.call("_refresh_hud_panels")
	if _context != null:
		_context.emit_domain_event(&"combat.deepwell_boss_settled", {
			"floor_index": floor_idx,
			"boss_id": boss_id,
			"clock_mode": clock_mode,
			"loot_count": loot_items.size(),
			"coins_awarded": DEEPWELL_BOSS_BOUNTY_COPPER,
			"receipt_digest_sha256": receipt_digest,
		}, _last_tick)


# ------------------------------------------------------------------------------
# World Host Destruction, Instant FX, Buffs, Lock-on, Hotbar, Attacks & Spells
# ------------------------------------------------------------------------------

func init_destruction_fire() -> void:
	var w: Variant = _world()
	if w == null or not ResourceLoader.exists(TRACK_B8_DESTRUCTION_FIRE_PATH):
		return
	var df_res: Resource = ResourceLoader.load(TRACK_B8_DESTRUCTION_FIRE_PATH)
	if df_res is Script and (df_res as Script).can_instantiate():
		var df_inst: Variant = (df_res as Script).new()
		if df_inst is Node:
			_destruction_fire = df_inst as Node
			_destruction_fire.name = "SeedDestructionFireRuntime"
			w.add_child(_destruction_fire)
			if w.vfx_pool != null and _destruction_fire.has_method("bind_vfx_pool"):
				_destruction_fire.call("bind_vfx_pool", w.vfx_pool)
			if _destruction_fire.has_method("populate_world"):
				_destruction_fire.call("populate_world", w._world_layout_cache)
			_using_track_b8_destruction = true


func init_instant_combat_and_focus_fx() -> void:
	var w: Variant = _world()
	if w == null:
		return
	_action_fx_root = Node3D.new()
	_action_fx_root.name = "InstantCombatFx"
	w.add_child(_action_fx_root)

	_swing_arc_mesh = MeshInstance3D.new()
	_swing_arc_mesh.name = "SwordSwingArc"
	_swing_arc_mesh.mesh = _build_crescent_arc_mesh(1.25, 2.05, 14)
	_swing_arc_mat = StandardMaterial3D.new()
	_swing_arc_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_swing_arc_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_swing_arc_mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	_swing_arc_mat.albedo_color = Color(1.0, 0.86, 0.42, 0.90)
	_swing_arc_mat.emission_enabled = true
	_swing_arc_mat.emission = Color(1.0, 0.78, 0.28, 1.0)
	_swing_arc_mat.emission_energy_multiplier = 2.4
	_swing_arc_mesh.material_override = _swing_arc_mat
	_swing_arc_mesh.visible = false
	_action_fx_root.add_child(_swing_arc_mesh)

	_spell_flash_mesh = MeshInstance3D.new()
	_spell_flash_mesh.name = "SpellBurstFlash"
	_spell_flash_mesh.mesh = _build_ring_mesh(0.28, 0.82, 16)
	_spell_flash_mat = StandardMaterial3D.new()
	_spell_flash_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_spell_flash_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_spell_flash_mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	_spell_flash_mat.albedo_color = Color(0.32, 0.80, 1.0, 0.92)
	_spell_flash_mat.emission_enabled = true
	_spell_flash_mat.emission = Color(0.30, 0.78, 1.0, 1.0)
	_spell_flash_mat.emission_energy_multiplier = 2.8
	_spell_flash_mesh.material_override = _spell_flash_mat
	_spell_flash_mesh.visible = false
	_action_fx_root.add_child(_spell_flash_mesh)

	_focus_highlight_ring = Node3D.new()
	_focus_highlight_ring.name = "InteractFocusRing"
	_focus_highlight_ring.visible = false
	w.add_child(_focus_highlight_ring)

	_focus_ring_mesh = MeshInstance3D.new()
	_focus_ring_mesh.name = "FocusRingMesh"
	_focus_ring_mesh.mesh = _build_ring_mesh(0.68, 0.86, 24)
	_focus_ring_mat = StandardMaterial3D.new()
	_focus_ring_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_focus_ring_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_focus_ring_mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	_focus_ring_mat.albedo_color = Color(1.0, 0.84, 0.34, 0.86)
	_focus_ring_mat.emission_enabled = true
	_focus_ring_mat.emission = Color(1.0, 0.80, 0.28, 1.0)
	_focus_ring_mat.emission_energy_multiplier = 2.2
	_focus_ring_mesh.material_override = _focus_ring_mat
	_focus_highlight_ring.add_child(_focus_ring_mesh)
	_ensure_presentation_spine_bound()


func _build_crescent_arc_mesh(r_inner: float, r_outer: float, segments: int) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var half_span: float = deg_to_rad(72.0)
	for i: int in range(segments):
		var t0: float = float(i) / float(segments)
		var t1: float = float(i + 1) / float(segments)
		var a0: float = lerpf(-half_span, half_span, t0)
		var a1: float = lerpf(-half_span, half_span, t1)
		var p0_in := Vector3(sin(a0) * r_inner, 0.0, -cos(a0) * r_inner)
		var p0_out := Vector3(sin(a0) * r_outer, 0.0, -cos(a0) * r_outer)
		var p1_in := Vector3(sin(a1) * r_inner, 0.0, -cos(a1) * r_inner)
		var p1_out := Vector3(sin(a1) * r_outer, 0.0, -cos(a1) * r_outer)
		st.add_vertex(p0_in)
		st.add_vertex(p0_out)
		st.add_vertex(p1_out)
		st.add_vertex(p0_in)
		st.add_vertex(p1_out)
		st.add_vertex(p1_in)
	st.generate_normals()
	return st.commit()


func _build_ring_mesh(r_inner: float, r_outer: float, segments: int) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i: int in range(segments):
		var a0: float = float(i) / float(segments) * TAU
		var a1: float = float(i + 1) / float(segments) * TAU
		var p0_in := Vector3(cos(a0) * r_inner, 0.06, sin(a0) * r_inner)
		var p0_out := Vector3(cos(a0) * r_outer, 0.06, sin(a0) * r_outer)
		var p1_in := Vector3(cos(a1) * r_inner, 0.06, sin(a1) * r_inner)
		var p1_out := Vector3(cos(a1) * r_outer, 0.06, sin(a1) * r_outer)
		st.add_vertex(p0_in)
		st.add_vertex(p0_out)
		st.add_vertex(p1_out)
		st.add_vertex(p0_in)
		st.add_vertex(p1_out)
		st.add_vertex(p1_in)
	st.generate_normals()
	return st.commit()


func trigger_swing_arc_fx(origin: Vector3, forward: Vector3, style_meta: Dictionary = {}) -> void:
	var w: Variant = _world()
	if w != null and w.vfx_pool != null and is_instance_valid(w.vfx_pool) and w.vfx_pool.has_method("spawn_combat_actor"):
		var actor_kind: String = str(style_meta.get("actor_kind", "slash_arc"))
		w.vfx_pool.call("spawn_combat_actor", actor_kind, origin, forward, style_meta)
		_combat_fx_count += 1
		return
	var col: Color = style_meta.get("color", Color(1.0, 0.88, 0.46, 0.92)) as Color
	_trigger_fallback_swing_arc(origin, forward, col)
	_combat_fx_count += 1


func _trigger_fallback_swing_arc(origin: Vector3, forward: Vector3, color: Color) -> void:
	var w: Variant = _world()
	if w != null and w.vfx_pool != null and is_instance_valid(w.vfx_pool):
		return
	if _swing_arc_mesh == null:
		return
	var yaw: float = atan2(-forward.x, -forward.z)
	_swing_arc_mesh.global_position = origin + Vector3(0.0, -0.15, 0.0)
	_swing_arc_mesh.rotation = Vector3(deg_to_rad(14.0), yaw, deg_to_rad(-16.0))
	_swing_arc_mesh.scale = Vector3(1.0, 1.0, 1.0)
	_swing_arc_mesh.visible = true
	if _swing_arc_mat != null:
		_swing_arc_mat.albedo_color = color
		_swing_arc_mat.emission = Color(color.r, color.g, color.b, 1.0)
	_swing_arc_timer = _swing_arc_duration


func trigger_spell_flash_fx(world_pos: Vector3, element: String, style_meta: Dictionary = {}) -> void:
	var w: Variant = _world()
	if w != null and w.vfx_pool != null and is_instance_valid(w.vfx_pool) and w.vfx_pool.has_method("spawn_combat_actor"):
		var actor_kind: String = str(style_meta.get("actor_kind", "spell_sigil"))
		var fwd: Vector3 = style_meta.get("forward", Vector3.FORWARD) as Vector3
		var meta: Dictionary = style_meta.duplicate()
		meta["element"] = element
		w.vfx_pool.call("spawn_combat_actor", actor_kind, world_pos, fwd, meta)
		_combat_fx_count += 1
		return
	_trigger_fallback_spell_flash(world_pos, element, color_for_element(element))
	_combat_fx_count += 1


func _trigger_fallback_spell_flash(world_pos: Vector3, element: String, fallback_col: Color) -> void:
	var w: Variant = _world()
	if w != null and w.vfx_pool != null and is_instance_valid(w.vfx_pool):
		return
	if _spell_flash_mesh == null:
		return
	var col: Color = fallback_col
	if col == Color.WHITE:
		col = color_for_element(element)
	_spell_flash_mesh.global_position = world_pos
	_spell_flash_mesh.scale = Vector3(0.65, 0.65, 0.65)
	_spell_flash_mesh.visible = true
	if _spell_flash_mat != null:
		_spell_flash_mat.albedo_color = col
		_spell_flash_mat.emission = col
	_spell_flash_timer = _spell_flash_duration


func _resolve_active_weapon_blade_segment() -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {}
	if w.player != null and is_instance_valid(w.player):
		var fp_arm: Variant = w.player.get("_fp_armory")
		if fp_arm != null and fp_arm.has_method("get_weapon_blade_segment_world"):
			var fp_seg: Dictionary = fp_arm.call("get_weapon_blade_segment_world") as Dictionary
			if bool(fp_seg.get("valid", false)):
				return fp_seg
	var ws: Variant = w.get("_wardrobe_1p_sync")
	if ws != null and is_instance_valid(ws):
		var tp_arm: Variant = ws.get("_third_armory")
		if tp_arm != null and tp_arm.has_method("get_weapon_blade_segment_world"):
			var tp_seg: Dictionary = tp_arm.call("get_weapon_blade_segment_world") as Dictionary
			if bool(tp_seg.get("valid", false)):
				return tp_seg
	return {}


func _resolve_blade_midpoint_or_fallback(origin: Vector3, forward: Vector3, fallback_dist: float) -> Vector3:
	var seg: Dictionary = _resolve_active_weapon_blade_segment()
	if bool(seg.get("valid", false)):
		return (seg["hilt_pos"] as Vector3).lerp(seg["tip_pos"] as Vector3, 0.68)
	return origin + forward * fallback_dist


func _resolve_weapon_contact_pos(origin: Vector3, forward: Vector3, result: Dictionary, fallback_dist: float) -> Vector3:
	for key: String in ["contact_pos", "hit_pos", "cast_point"]:
		if result.has(key) and result[key] is Vector3:
			var pt: Vector3 = result[key] as Vector3
			if pt.is_finite():
				return pt
	var target_id: String = str(result.get("target_id", ""))
	if target_id.is_empty() and result.has("hits") and result["hits"] is Array:
		var hits_arr: Array = result["hits"] as Array
		if not hits_arr.is_empty() and hits_arr[0] is Dictionary:
			target_id = str((hits_arr[0] as Dictionary).get("creature_id", ""))
	if not target_id.is_empty():
		var w: Variant = _world()
		for c: Dictionary in _fallback_creatures:
			if str(c.get("id", "")) == target_id:
				var cn: Node3D = c.get("node", null) as Node3D
				if cn != null and is_instance_valid(cn):
					return cn.global_position + Vector3(0.0, 1.15, 0.0)
		if w != null and w._npc_ecology != null and is_instance_valid(w._npc_ecology) and w._npc_ecology.has_method("get_creatures"):
			var cs: Array = w._npc_ecology.call("get_creatures") as Array
			for c_raw: Variant in cs:
				if c_raw is Dictionary and str((c_raw as Dictionary).get("id", "")) == target_id:
					var en: Node3D = (c_raw as Dictionary).get("node", null) as Node3D
					if en != null and is_instance_valid(en):
						return en.global_position + Vector3(0.0, 1.15, 0.0)
	var seg: Dictionary = _resolve_active_weapon_blade_segment()
	if bool(seg.get("valid", false)):
		return seg["tip_pos"] as Vector3
	return origin + forward * fallback_dist


func _init_pending_spell_stage_pool() -> void:
	_pending_spell_stages.clear()
	_pending_spell_stage_count = 0
	for _i: int in range(SPELL_STAGE_QUEUE_CAPACITY):
		_pending_spell_stages.append({
			"active": false,
			"seq": 0,
			"school_id": "",
			"stage": "",
			"delay_s": 0.0,
			"origin": Vector3.ZERO,
			"forward": Vector3.FORWARD,
			"world_pos": Vector3.ZERO,
			"hit": false,
			"reactions": [],
		})


func _enqueue_spell_stage(
	seq: int,
	school_id: String,
	stage: String,
	delay_s: float,
	origin: Vector3,
	forward: Vector3,
	world_pos: Vector3,
	did_hit: bool,
	reactions: Array
) -> void:
	if _pending_spell_stages.is_empty():
		_init_pending_spell_stage_pool()
	var slot_idx: int = -1
	for i: int in range(_pending_spell_stages.size()):
		if not bool(_pending_spell_stages[i]["active"]):
			slot_idx = i
			break
	if slot_idx < 0:
		slot_idx = 0
	var slot: Dictionary = _pending_spell_stages[slot_idx]
	var was_active: bool = bool(slot["active"])
	slot["active"] = true
	slot["seq"] = seq
	slot["school_id"] = school_id
	slot["stage"] = stage
	slot["delay_s"] = maxf(0.0, delay_s)
	slot["origin"] = origin
	slot["forward"] = forward
	slot["world_pos"] = world_pos
	slot["hit"] = did_hit
	slot["reactions"] = reactions
	_pending_spell_stages[slot_idx] = slot
	if not was_active:
		_pending_spell_stage_count += 1


func _step_pending_spell_stages(fx_dt: float) -> void:
	if _pending_spell_stage_count <= 0:
		return
	var live: int = 0
	for i: int in range(_pending_spell_stages.size()):
		var slot: Dictionary = _pending_spell_stages[i]
		if not bool(slot["active"]):
			continue
		var rem: float = float(slot["delay_s"]) - fx_dt
		if rem <= 0.0:
			slot["active"] = false
			slot["delay_s"] = 0.0
			_pending_spell_stages[i] = slot
			if _combat_feedback != null and is_instance_valid(_combat_feedback):
				_combat_feedback.play_spell_stage(int(slot["seq"]), str(slot["school_id"]), str(slot["stage"]), {
					"origin": slot["origin"] as Vector3,
					"forward": slot["forward"] as Vector3,
					"world_pos": slot["world_pos"] as Vector3,
					"target_pos": slot["world_pos"] as Vector3,
					"hit": bool(slot["hit"]),
					"reactions": slot["reactions"] as Array,
				})
		else:
			slot["delay_s"] = rem
			_pending_spell_stages[i] = slot
			live += 1
	_pending_spell_stage_count = live


func step_combat_and_focus_fx(delta: float) -> void:
	var w: Variant = _world()
	var time_scale: float = 1.0
	if _combat_feedback != null and is_instance_valid(_combat_feedback):
		time_scale = _combat_feedback.step(delta)
		var recoil: Vector3 = _combat_feedback.get_recoil_offset()
		if w != null and w.player != null and is_instance_valid(w.player) and w.player.has_method("apply_combat_recoil_offset"):
			w.player.call("apply_combat_recoil_offset", recoil)
		if _combat_camera != null and is_instance_valid(_combat_camera) and _combat_camera.has_method("apply_recoil_impulse"):
			_combat_camera.call("apply_recoil_impulse", recoil)

	var fx_dt: float = delta * clampf(time_scale, 0.05, 1.0)
	if _pending_spell_stage_count > 0:
		_step_pending_spell_stages(delta)

	if _blade_ribbon_timer > 0.0:
		_blade_ribbon_timer = maxf(0.0, _blade_ribbon_timer - fx_dt)
		if w != null and w.vfx_pool != null and is_instance_valid(w.vfx_pool) and w.vfx_pool.has_method("push_blade_sample"):
			var bseg: Dictionary = _resolve_active_weapon_blade_segment()
			if bool(bseg.get("valid", false)):
				w.vfx_pool.call("push_blade_sample", "hero_main", bseg["hilt_pos"] as Vector3, bseg["tip_pos"] as Vector3, {"element": _blade_ribbon_element})
			if bool(bseg.get("offhand_valid", false)):
				w.vfx_pool.call("push_blade_sample", "hero_off", bseg["offhand_hilt_pos"] as Vector3, bseg["offhand_tip_pos"] as Vector3, {"element": _blade_ribbon_element})
			if _blade_ribbon_timer <= 0.0 and _blade_ribbon_active:
				_blade_ribbon_active = false
				if w.vfx_pool.has_method("stop_blade_ribbon"):
					w.vfx_pool.call("stop_blade_ribbon", "hero_main")
					w.vfx_pool.call("stop_blade_ribbon", "hero_off")

	if w != null and w.vfx_pool != null and is_instance_valid(w.vfx_pool) and w.vfx_pool.has_method("step_combat_actors"):
		if w.vfx_pool.has_method("set_external_actor_stepping"):
			w.vfx_pool.call("set_external_actor_stepping", true)
		w.vfx_pool.call("step_combat_actors", fx_dt)

	if _slot1_combo_timer > 0.0:
		_slot1_combo_timer = maxf(0.0, _slot1_combo_timer - delta)
		if _slot1_combo_timer <= 0.0:
			_slot1_combo_step = 0

	if _slot9_bow_drawing:
		_slot9_bow_draw_s = minf(0.85, _slot9_bow_draw_s + delta)
		if _slot9_bow_draw_s >= 0.849:
			_slot9_bow_full_hold_s += delta
		else:
			_slot9_bow_full_hold_s = 0.0
		var draw_frac: float = clampf(_slot9_bow_draw_s / 0.85, 0.0, 1.0)
		if w != null and w.player != null and is_instance_valid(w.player) and w.player.has_method("set_bow_draw_feel"):
			w.player.call("set_bow_draw_feel", draw_frac, _slot9_bow_full_hold_s)
			_bow_draw_feel_active = true
	elif _slot9_bow_aiming:
		if w != null and w.player != null and is_instance_valid(w.player) and w.player.has_method("set_bow_draw_feel"):
			w.player.call("set_bow_draw_feel", 0.55, 0.0)
			_bow_draw_feel_active = true
	elif _active_hotbar_slot == 9 or _bow_draw_feel_active:
		var loop_drawing: bool = false
		if _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop) and _combat_ecology_loop.has_method("get_weapon_action_state"):
			var was_v: Variant = _combat_ecology_loop.call("get_weapon_action_state")
			if was_v is Dictionary and w != null and w.player != null and is_instance_valid(w.player) and w.player.has_method("set_bow_draw_feel"):
				var was: Dictionary = was_v as Dictionary
				if bool(was.get("drawing", false)):
					w.player.call("set_bow_draw_feel", float(was.get("charge", 0.0)), 0.0)
					loop_drawing = true
					_bow_draw_feel_active = true
				elif bool(was.get("aim_held", false)):
					w.player.call("set_bow_draw_feel", 0.50, 0.0)
					loop_drawing = true
					_bow_draw_feel_active = true
		if not loop_drawing and _bow_draw_feel_active:
			_bow_draw_feel_active = false
			if w != null and w.player != null and is_instance_valid(w.player) and w.player.has_method("set_bow_draw_feel"):
				w.player.call("set_bow_draw_feel", 0.0, 0.0)

	var use_legacy_fallback: bool = (w == null or w.vfx_pool == null or not is_instance_valid(w.vfx_pool))
	if use_legacy_fallback and _swing_arc_timer > 0.0:
		_swing_arc_timer = maxf(0.0, _swing_arc_timer - fx_dt)
		if _swing_arc_mesh != null:
			var t: float = 1.0 - (_swing_arc_timer / maxf(_swing_arc_duration, 0.01))
			_swing_arc_mesh.rotate_y(fx_dt * 10.5)
			var sc: float = lerpf(0.95, 1.25, t)
			_swing_arc_mesh.scale = Vector3(sc, sc, sc)
			if _swing_arc_mat != null:
				_swing_arc_mat.albedo_color.a = clampf((1.0 - t) * 0.92, 0.0, 1.0)
			if _swing_arc_timer <= 0.0:
				_swing_arc_mesh.visible = false

	if use_legacy_fallback and _spell_flash_timer > 0.0:
		_spell_flash_timer = maxf(0.0, _spell_flash_timer - fx_dt)
		if _spell_flash_mesh != null:
			var t: float = 1.0 - (_spell_flash_timer / maxf(_spell_flash_duration, 0.01))
			var sc: float = lerpf(0.65, 2.15, t)
			_spell_flash_mesh.scale = Vector3(sc, sc, sc)
			if _spell_flash_mat != null:
				_spell_flash_mat.albedo_color.a = clampf((1.0 - t) * 0.94, 0.0, 1.0)
			if _spell_flash_timer <= 0.0:
				_spell_flash_mesh.visible = false

	if _focus_highlight_ring != null and _focus_ring_visible:
		var pulse: float = 1.0 + sin(float(Time.get_ticks_msec()) * 0.007) * 0.08
		_focus_highlight_ring.global_position = _focus_target_pos
		_focus_highlight_ring.scale = Vector3(pulse, 1.0, pulse)
		_focus_highlight_ring.rotate_y(delta * 1.4)

	if w != null:
		if not w._interactive_doors.is_empty():
			for door_id: Variant in w._interactive_doors:
				var drec: Dictionary = w._interactive_doors[door_id] as Dictionary
				var pnode: Variant = drec.get("pivot", null)
				if typeof(pnode) == TYPE_OBJECT and is_instance_valid(pnode) and pnode is Node3D:
					var cur_a: float = float(drec["current_angle_rad"])
					var tgt_a: float = float(drec["target_angle_rad"])
					if absf(cur_a - tgt_a) > 0.002:
						cur_a = lerpf(cur_a, tgt_a, clampf(delta * 8.5, 0.0, 1.0))
						drec["current_angle_rad"] = cur_a
						(pnode as Node3D).rotation.y = cur_a
						w._interactive_doors[door_id] = drec

		if not w._interactive_chests.is_empty():
			for chest_id: Variant in w._interactive_chests:
				var crec: Dictionary = w._interactive_chests[chest_id] as Dictionary
				if not bool(crec.get("opened", false)):
					continue
				var open_p: float = float(crec.get("open_progress", 0.0))
				if open_p < 1.0:
					var cnode: Variant = crec.get("node", null)
					if cnode is Node3D and is_instance_valid(cnode):
						open_p = minf(1.0, open_p + delta * 5.0)
						crec["open_progress"] = open_p
						var pop_y: float = 1.0 + sin(open_p * PI) * 0.16
						(cnode as Node3D).scale = Vector3(1.0 + open_p * 0.04, pop_y, 1.0 + open_p * 0.04)
						w._interactive_chests[chest_id] = crec


func apply_player_buff(buff_id: String, label: String, duration_s: float, color: Color) -> void:
	apply_status(buff_id, duration_s, 1.0, "world_buff", label, color)


func _step_status_dots(delta: float) -> void:
	if delta <= 0.0 or _unified_statuses.is_empty():
		return
	var w: Variant = _world()
	var has_player: bool = w != null and w.player != null and is_instance_valid(w.player) and w.player.has_method("apply_damage")
	for sid_v: Variant in _unified_statuses:
		var sid: String = str(sid_v)
		var def: Dictionary = _status_defs_by_id.get(sid, {}) as Dictionary
		var tick_effects: Array = def.get("tick_effects", []) as Array
		if tick_effects.is_empty():
			continue
		var entry: Dictionary = _unified_statuses[sid] as Dictionary
		var stacks: int = maxi(1, int(entry.get("stacks", 1)))
		var potency: float = maxf(0.1, float(entry.get("potency", 1.0)))
		var accum: float = float(_status_dot_accum.get(sid, 0.0)) + delta
		for te_raw: Variant in tick_effects:
			if not (te_raw is Dictionary):
				continue
			var te: Dictionary = te_raw as Dictionary
			var interval_s: float = maxf(0.25, float(te.get("interval_ticks", 20)) / 20.0)
			if accum >= interval_s:
				accum -= interval_s
				var kind: String = str(te.get("kind", ""))
				var mag: float = float(te.get("magnitude", 0.0)) * float(stacks) * potency
				if kind.begins_with("damage_") and has_player and mag > 0.0:
					w.player.apply_damage(mag)
				elif kind == "heal_hp" and mag > 0.0:
					apply_player_healing(mag, 0.0)
		_status_dot_accum[sid] = accum


func update_environment_and_buffs(delta: float) -> void:
	var w: Variant = _world()
	if w == null:
		return
	_ensure_status_schemas_indexed()
	if delta > 0.0 and not _unified_statuses.is_empty():
		_step_status_dots(delta)
		var expired: Array[String] = []
		for bid_raw: Variant in _unified_statuses:
			var bid: String = str(bid_raw)
			var b: Dictionary = _unified_statuses[bid] as Dictionary
			var rem: float = float(b.get("remaining_s", -1.0))
			if rem > 0.0:
				rem -= delta
				if rem <= 0.0:
					expired.append(bid)
				else:
					b["remaining_s"] = rem
					_unified_statuses[bid] = b
		for ek: String in expired:
			_unified_statuses.erase(ek)
			_status_dot_accum.erase(ek)

	_env_refresh_accum += delta
	if delta > 0.0 and _env_refresh_accum < 0.25:
		return
	var env_dt: float = _env_refresh_accum if delta > 0.0 else 0.0
	_env_refresh_accum = 0.0

	var p_pos: Vector3 = w.player.global_position if w.player != null else Vector3.ZERO
	var w_info: Dictionary = w.WEATHER_MODES[w._weather_index]
	var w_id: String = str(w_info["id"])
	var w_label: String = str(w_info["label"])

	var d_biome: Dictionary = DISTRICT_BIOMES.get(str(w._active_district_id), {"name": "烬冠高地", "base_temp_c": 17.0}) as Dictionary
	var biome_name: String = str(d_biome["name"])
	var temp_c: float = float(d_biome["base_temp_c"])

	if w._terrain_streamer != null and is_instance_valid(w._terrain_streamer):
		var b_res: Variant = null
		if w._terrain_streamer.has_method("sample_environment"):
			b_res = w._terrain_streamer.call("sample_environment", p_pos)
		elif w._terrain_streamer.has_method("sample_biome_and_height"):
			b_res = w._terrain_streamer.call("sample_biome_and_height", p_pos)
		elif w._terrain_streamer.has_method("get_biome_at"):
			b_res = w._terrain_streamer.call("get_biome_at", p_pos)
		elif w._terrain_streamer.has_method("sample_biome"):
			b_res = w._terrain_streamer.call("sample_biome", p_pos)
		if b_res is Dictionary:
			var bd: Dictionary = b_res as Dictionary
			var b_str: String = str(bd.get("biome_name_cn", bd.get("name_zh", bd.get("biome", bd.get("name", ""))))).strip_edges()
			if not b_str.is_empty():
				if bool(bd.get("in_capital_bounds", false)):
					biome_name = "%s (%s)" % [b_str, str(d_biome["name"])]
				else:
					biome_name = b_str
			if bd.has("temperature_c"):
				temp_c = float(bd["temperature_c"])
			elif bd.has("height_m"):
				temp_c -= clampf((float(bd["height_m"]) - 20.0) * 0.04, -3.0, 8.0)
		elif b_res is String and not (b_res as String).strip_edges().is_empty():
			biome_name = (b_res as String).strip_edges()

	var hour_f: float = float(w._world_minutes) / 60.0
	var diurnal: float = -4.5 if (hour_f < 6.0 or hour_f > 20.0) else (2.5 if (hour_f >= 11.0 and hour_f <= 16.0) else 0.0)
	temp_c += diurnal + float(w_info.get("temp_offset_c", 0.0))
	_last_ambient_temp_c = temp_c

	if w_id == "rain" or (w.hydro_anchor != null and p_pos.distance_to(w.hydro_anchor.global_position) < 4.5 and bool(w._sluice_open)):
		apply_player_buff("wet", "Wet", 8.0, Color(0.24, 0.64, 0.96, 1.0))
		if env_dt > 0.0:
			degrade_equipment("garment", 0.002 * env_dt, "rain_wear")

	var near_hearth: bool = false
	for b: Dictionary in _braziers:
		if bool(b.get("lit", false)) and p_pos.distance_to(b["pos"] as Vector3) <= 5.5:
			near_hearth = true
			break
	if _destruction_fire != null and is_instance_valid(_destruction_fire) and _destruction_fire.has_method("query_heat_state"):
		var hs_raw: Variant = _destruction_fire.call("query_heat_state", p_pos)
		if hs_raw is Dictionary:
			var h_state: String = str((hs_raw as Dictionary).get("state", "Neutral"))
			if h_state == "Burning":
				near_hearth = true
				temp_c += 18.0
				_player_physical_state["temperature_c"] = maxf(float(_player_physical_state.get("temperature_c", 20.0)), 240.0)
				if float(_player_physical_state.get("wetness_01", 0.0)) < 0.2:
					apply_player_buff("burning", "Burning", 5.0, Color(1.0, 0.32, 0.12, 1.0))
			elif h_state == "Warm Hearth":
				near_hearth = true
	if near_hearth:
		temp_c += 6.5
		apply_player_buff("warm_hearth", "Warm Hearth", 6.0, Color(0.98, 0.56, 0.20, 1.0))
	elif temp_c <= 10.5:
		apply_player_buff("chilled", "Cold", 6.0, Color(0.52, 0.84, 0.98, 1.0))

	if env_dt > 0.0:
		_player_physical_state = step_entity_thermal(_player_physical_state, temp_c, env_dt)
		if bool(_player_physical_state.get("can_freeze", false)) and not has_status("frozen"):
			apply_status("frozen", 5.0, 1.0, "env:thermal_freeze")

	if w._station_economy != null and is_instance_valid(w._station_economy) and w._station_economy.has_method("get_active_food_buffs"):
		var fbuffs: Array = w._station_economy.call("get_active_food_buffs") as Array
		for fb_raw: Variant in fbuffs:
			if fb_raw is Dictionary:
				var fb: Dictionary = fb_raw as Dictionary
				var fbid: String = str(fb.get("buff_id", ""))
				if not fbid.is_empty() and not _unified_statuses.has(fbid):
					apply_player_buff(fbid, str(fb.get("label_zh", fbid)), float(fb.get("duration_s", 180.0)), Color(0.46, 0.88, 0.44, 1.0))

	if _weapon_bonus_pct > 0:
		apply_player_buff("blade_quenched", "Blade Quenched +%d%%" % _weapon_bonus_pct, -1.0, Color(0.96, 0.78, 0.28, 1.0))

	# Tick live SeedStatusVfxPresenter for player, lit braziers, and afflicted creatures
	var presenter: StatusVfxPresenterScript = get_status_vfx_presenter()
	var player_tags: Array = _unified_statuses.keys()
	var player_visual: Node3D = w._hero_avatar_rig_v2 as Node3D if (w.get("_hero_avatar_rig_v2") is Node3D) else (w.player as Node3D)
	presenter.present_entity_state(
		"player",
		p_pos,
		player_visual,
		player_tags,
		"organic_flesh",
		"living_actor",
		float(_player_physical_state.get("temperature_c", temp_c)),
		temp_c,
		float(_player_physical_state.get("wetness_01", 0.0)),
		get_equipment_durability("garment"),
		w.vfx_pool,
		env_dt
	)
	for b_item: Dictionary in _braziers:
		if bool(b_item.get("lit", false)):
			var bpos: Vector3 = b_item.get("pos", Vector3.ZERO) as Vector3
			if p_pos.distance_squared_to(bpos) <= 900.0:
				presenter.present_entity_state(
					"brazier:" + str(b_item.get("id", "")),
					bpos + Vector3(0.0, 0.85, 0.0),
					null,
					["burning"],
					"wood_fuel",
					"hearth_prop",
					380.0,
					temp_c,
					0.0,
					1.0,
					w.vfx_pool,
					env_dt
				)
	sync_vessel_thermal_vfx(env_dt, temp_c)

	if w._using_v04_wardrobe_sync and w._wardrobe_1p_sync != null and is_instance_valid(w._wardrobe_1p_sync):
		var env_wet: float = 1.0 if (_unified_statuses.has("wet") or _unified_statuses.has("soaked") or w_id == "rain") else 0.0
		if w._wardrobe_1p_sync.has_method("set_environmental_wetness") and (delta == 0.0
				or not w._wardrobe_1p_sync.has_method("get_wetness_01")
				or float(w._wardrobe_1p_sync.call("get_wetness_01")) != env_wet):
			w._wardrobe_1p_sync.call("set_environmental_wetness", env_wet)

	if w.hud != null:
		var list: Array[Dictionary] = []
		for bid_raw: Variant in _unified_statuses.keys():
			list.append(_unified_statuses[bid_raw] as Dictionary)
		if w._using_v04_vessel_helm and w._vessel_helm_ctrl != null and is_instance_valid(w._vessel_helm_ctrl) and w._vessel_helm_ctrl.has_method("get_sailing_hud_state"):
			var shud: Dictionary = w._vessel_helm_ctrl.call("get_sailing_hud_state") as Dictionary
			if bool(shud.get("wind_buff_active", false)):
				list.append({
					"id": "sailing_wind_buff",
					"label": str(shud.get("wind_buff_label", "顺风鼓帆")),
					"remaining_s": -1.0,
					"color": Color(0.32, 0.86, 0.76, 1.0),
				})
		if w._using_v04_wardrobe_sync and w._wardrobe_1p_sync != null and is_instance_valid(w._wardrobe_1p_sync) and w._wardrobe_1p_sync.has_method("build_hud_wardrobe_buffs"):
			var wbuffs: Variant = w._wardrobe_1p_sync.call("build_hud_wardrobe_buffs")
			if wbuffs is Array:
				for wb: Variant in (wbuffs as Array):
					if wb is Dictionary:
						list.append(wb as Dictionary)
		w.hud.update_environment_and_buffs(biome_name, temp_c, w_label, list)


func toggle_combat_lock_on() -> Dictionary:
	var w: Variant = _world()
	if w != null and w.player != null and w.player.is_locked_on():
		release_combat_lock()
		return {"ok": true, "locked": false, "target_id": ""}
	return acquire_nearest_hostile_lock(24.0)


func acquire_nearest_hostile_lock(max_range: float = 24.0) -> Dictionary:
	var w: Variant = _world()
	if w == null or w.player == null:
		return {"ok": false, "locked": false}
	var eff_range: float = minf(max_range, w.player.soft_lock_max_distance)
	var p_pos: Vector3 = w.player.global_position
	var fwd: Vector3 = get_player_forward()
	var best_score: float = INF
	var best_entry: Dictionary = {}
	var best_node: Node3D = null

	if w._npc_ecology != null and is_instance_valid(w._npc_ecology) and w._npc_ecology.has_method("get_creatures"):
		var creatures: Array = w._npc_ecology.call("get_creatures") as Array
		for c_raw: Variant in creatures:
			if not (c_raw is Dictionary):
				continue
			var c: Dictionary = c_raw as Dictionary
			if not bool(c.get("alive", true)):
				continue
			var cnode: Variant = c.get("node", null)
			if not (cnode is Node3D) or not is_instance_valid(cnode):
				continue
			var pos: Vector3 = (cnode as Node3D).global_position
			var dist: float = p_pos.distance_to(pos)
			if dist > eff_range:
				continue
			var is_hostile: bool = str(c.get("disposition", "passive")) == "hostile"
			var dir: Vector3 = (pos - p_pos).normalized() if dist > 0.05 else fwd
			var align: float = fwd.dot(dir)
			var score: float = dist - align * 4.5 + (0.0 if is_hostile else 14.0)
			if score < best_score:
				best_score = score
				best_entry = c
				best_node = cnode as Node3D

	for c: Dictionary in _fallback_creatures:
		var cnode: Variant = c.get("node", null)
		if not (cnode is Node3D) or not is_instance_valid(cnode):
			continue
		var pos: Vector3 = (cnode as Node3D).global_position
		var dist: float = p_pos.distance_to(pos)
		if dist > eff_range:
			continue
		var dir: Vector3 = (pos - p_pos).normalized() if dist > 0.05 else fwd
		var score: float = dist - fwd.dot(dir) * 4.5
		if score < best_score:
			best_score = score
			best_entry = c
			best_node = cnode as Node3D

	if best_node == null:
		if w.hud != null:
			w.hud.show_toast("附近 %.0fm 内无敌对锁定目标" % eff_range, 1.2)
		return {"ok": false, "locked": false, "reason": "no_hostile_in_range"}

	var tid: String = str(best_entry.get("id", best_node.name))
	if not w.player.set_lock_on_target(tid, best_node):
		return {"ok": false, "locked": false, "reason": "lock_rejected"}

	_lock_target_id = tid
	_locked_creature_ref = best_entry
	step_lock_on_hud()
	if w.hud != null:
		var tname: String = str(best_entry.get("name_zh", best_entry.get("name", tid)))
		w.hud.show_toast("已锁定目标: %s [中键/R 取消]" % tname, 1.4)
	return {"ok": true, "locked": true, "target_id": tid}


func release_combat_lock() -> void:
	var w: Variant = _world()
	_lock_target_id = ""
	_locked_creature_ref.clear()
	if w != null:
		if w.player != null:
			w.player.clear_lock_on_target()
		if w.hud != null:
			w.hud.update_lock_on_target(false, "", 0.0, 100.0, "", Vector2.ZERO, false)


func get_lock_on_state() -> Dictionary:
	var w: Variant = _world()
	var locked: bool = w != null and w.player != null and w.player.is_locked_on()
	return {
		"locked": locked,
		"target_id": w.player.get_locked_target_id() if locked else "",
		"hud_visible": w.hud.is_lock_on_visible() if (w != null and w.hud != null) else false,
	}


func step_lock_on_hud() -> void:
	var w: Variant = _world()
	if w == null or w.hud == null:
		return
	if w.player == null or not w.player.is_locked_on():
		if w.hud.is_lock_on_visible():
			w.hud.update_lock_on_target(false, "", 0.0, 100.0, "", Vector2.ZERO, false)
		return
	var tnode: Node3D = w.player.get_locked_target_node()
	if tnode == null or not is_instance_valid(tnode):
		release_combat_lock()
		return
	if _locked_creature_ref.has("alive") and not bool(_locked_creature_ref.get("alive", true)):
		release_combat_lock()
		return

	var wpos: Vector3 = tnode.global_position + Vector3(0.0, 1.15, 0.0)
	var cam: Camera3D = w.player.camera
	var on_screen: bool = true
	var screen_pt := Vector2(640.0, 320.0)
	if cam != null:
		on_screen = not cam.is_position_behind(wpos)
		if on_screen:
			screen_pt = cam.unproject_position(wpos)

	var tname: String = str(_locked_creature_ref.get("name_zh", _locked_creature_ref.get("name", w.player.get_locked_target_id())))
	var hp_val: float = float(_locked_creature_ref.get("hp", 100.0))
	var max_hp_val: float = float(_locked_creature_ref.get("max_hp", 100.0))
	var elem_st: String = str(_locked_creature_ref.get("element_status", _locked_creature_ref.get("status", "")))
	w.hud.update_lock_on_target(true, tname, hp_val, max_hp_val, elem_st, screen_pt, on_screen)


func select_hotbar_slot(slot_index: int) -> int:
	var w: Variant = _world()
	if slot_index != 1 and is_instance_valid(_hunt) and _hunt.active():
		_hunt.action("cancel")
	if slot_index != 9 and (_slot9_bow_drawing or _slot9_bow_aiming):
		_cancel_slot9_bow_draw()
	_active_hotbar_slot = clampi(slot_index, 1, 9)
	if w != null:
		w.call("_play_sfx", "ui_click")
		if w.player != null and w.player.has_method("set_viewmodel_slot") and not (is_instance_valid(_hunt) and _hunt.active()):
			w.player.set_viewmodel_slot(_active_hotbar_slot)
		var catalog_name: String = _hunt.sync_slot() if is_instance_valid(_hunt) else ""
		if w.hud != null:
			w.hud.set_active_hotbar_slot(_active_hotbar_slot, false)
			var slot_names: Array[String] = HOTBAR_SLOT_NAMES.duplicate()
			if not catalog_name.is_empty():
				slot_names[0] = catalog_name
			w.hud.show_toast("已切换至 [%d] %s" % [_active_hotbar_slot, slot_names[_active_hotbar_slot - 1]], 1.2)
			if _active_hotbar_slot == 8:
				w.hud.open_panel("map")
	return _active_hotbar_slot


func _cancel_slot9_bow_draw() -> void:
	_slot9_bow_drawing = false
	_slot9_bow_draw_s = 0.0
	_slot9_bow_full_hold_s = 0.0
	_slot9_bow_aiming = false
	_bow_draw_feel_active = false
	var w: Variant = _world()
	if w != null and w.player != null and is_instance_valid(w.player) and w.player.has_method("set_bow_draw_feel"):
		w.player.call("set_bow_draw_feel", 0.0, 0.0)


func select_spell_school(school_id: String) -> Dictionary:
	var norm: String = CombatFeedbackScript.normalize_spell_school(school_id)
	if norm.is_empty():
		return {"ok": false, "reason": "unknown_spell_school", "school_id": school_id}
	_selected_spell_school = norm
	var prof: Dictionary = CombatFeedbackScript.get_spell_school_profile(norm)
	var w: Variant = _world()
	if w != null and w.hud != null:
		w.hud.show_toast("法术学派: %s (%s)" % [str(prof.get("label_zh", norm)), norm], 1.5)
	return {"ok": true, "school_id": norm, "label_zh": str(prof.get("label_zh", norm))}


func cycle_spell_school(step: int = 1) -> Dictionary:
	var idx: int = CANONICAL_SPELL_SCHOOLS.find(_selected_spell_school)
	if idx < 0:
		idx = 0
	var next_idx: int = posmod(idx + step, CANONICAL_SPELL_SCHOOLS.size())
	return select_spell_school(CANONICAL_SPELL_SCHOOLS[next_idx])


func get_selected_spell_school() -> String:
	return _selected_spell_school


func on_player_skill_cast(slot_index: int, _skill_name: String = "") -> Dictionary:
	if is_player_stunned():
		return {"ok": false, "reason": "stunned", "slot_index": slot_index}
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "reason": "world_unavailable"}
	var origin: Vector3 = w.player.get_muzzle_origin() if w.player != null else w.global_position
	var forward: Vector3 = get_combat_aim_forward(origin)
	var hit_point: Vector3 = origin + forward * 5.5
	match slot_index:
		1:
			var seq: int = _publish_combat_action_seq({"action_kind": "skill_ember_slash", "slot_index": 1})
			var fb: CombatFeedback = get_combat_feedback()
			var swing_pos_e: Vector3 = _resolve_blade_midpoint_or_fallback(origin, forward, 1.6)
			fb.play_weapon_style(seq, "hybrid_spellsword", "swing", {
				"origin": origin, "forward": forward, "world_pos": swing_pos_e, "combo_step": 3, "is_finisher": true, "element": "fire",
			})
			var dealt: Dictionary = apply_elemental_hit(origin, forward, 34.0, "fire")
			if bool(dealt.get("hit", false)):
				var hit_pos_e: Vector3 = _resolve_weapon_contact_pos(origin, forward, dealt, 2.2)
				fb.play_weapon_style(seq, "hybrid_spellsword", "impact", {
					"origin": origin, "forward": forward, "world_pos": hit_pos_e, "combo_step": 3, "is_finisher": true, "element": "fire",
				})
			submit_canonical_melee_attack(34.0, bool(dealt.get("hit", false)), "hybrid_spellsword", "ember_slash", "fire")
			return {"ok": true, "slot_index": 1, "action": "skill_ember_slash", "action_seq": seq, "result": dealt}
		2:
			return cast_ice_spell(origin, forward, hit_point)
		3:
			return cast_spell_school(_selected_spell_school, origin, forward, hit_point)
		_:
			return cast_spell_school(_selected_spell_school, origin, forward, hit_point)


func on_dodge_cancelled_attack() -> void:
	_cancel_slot9_bow_draw()
	if is_instance_valid(_hunt) and _hunt.active():
		_hunt.action("cancel")
	var w: Variant = _world()
	var origin: Vector3 = w.player.global_position if (w != null and w.player != null and is_instance_valid(w.player)) else Vector3.ZERO
	var seq: int = _publish_combat_action_seq({"action_kind": "dodge_cancel", "origin": origin})
	get_combat_feedback().play_weapon_intent(seq, "dodge_roll", "swing")


func trigger_primary_action() -> Dictionary:
	if is_player_stunned():
		return {"ok": false, "reason": "stunned", "slot": _active_hotbar_slot}
	var w: Variant = _world()
	if w == null:
		return {"ok": false}
	_ensure_presentation_spine_bound()
	if is_instance_valid(_hunt) and _hunt.active():
		return _hunt.action("primary_press")
	if w.player != null and w.player.is_in_attack_recovery() and _active_hotbar_slot != 2 and _active_hotbar_slot != 9:
		w.player.buffer_input_action("attack")
		return {"ok": true, "buffered": true, "slot": _active_hotbar_slot}

	var origin: Vector3 = w.player.get_muzzle_origin() if w.player != null else w.global_position
	var forward: Vector3 = get_combat_aim_forward(origin)
	var hit_point: Vector3 = origin + forward * 5.0

	match _active_hotbar_slot:
		1:
			_slot1_combo_step = (_slot1_combo_step % 3) + 1
			_slot1_combo_timer = 1.35
			var is_finisher: bool = (_slot1_combo_step == 3)
			var vm_verb: String = "slash_%d" % _slot1_combo_step
			if w.player != null and w.player.has_method("trigger_viewmodel_action"):
				w.player.trigger_viewmodel_action(vm_verb)
			if w.player != null:
				w.player.start_attack_recovery(0.24 if is_finisher else 0.19)
			var w_dur_scale: float = WeaponCombatScript.weapon_durability_damage_scale(get_equipment_durability("weapon"))
			var base_dmg: float = 28.0 * (1.0 + float(_weapon_bonus_pct) * 0.01) * (1.28 if is_finisher else 1.0) * w_dur_scale
			if w.player != null and w.player.is_turn_based_mode():
				base_dmg *= 1.15
			var active_combat_set: String = "1h_sword"
			var active_weapon_cls: String = "1h_sword"
			if w.player != null and w.player.has_method("get_held_equipment_state"):
				var hst: Dictionary = w.player.call("get_held_equipment_state") as Dictionary
				active_combat_set = str(hst.get("combat_set_id", active_combat_set))
				active_weapon_cls = str(hst.get("mainhand_weapon_class", active_weapon_cls))
			var style_id: String = CombatFeedbackScript.normalize_weapon_style(active_combat_set)
			var seq: int = _publish_combat_action_seq({
				"action_kind": "sword_slash",
				"style_id": style_id,
				"combo_step": _slot1_combo_step,
			})
			var fb: CombatFeedback = get_combat_feedback()
			var swing_pos_s1: Vector3 = _resolve_blade_midpoint_or_fallback(origin, forward, 1.5)
			fb.play_weapon_style(seq, style_id, "swing", {
				"origin": origin,
				"forward": forward,
				"world_pos": swing_pos_s1,
				"combo_step": _slot1_combo_step,
				"is_finisher": is_finisher,
			})
			var in_dungeon_now: bool = (
				w._dungeon_delve != null
				and is_instance_valid(w._dungeon_delve)
				and w._dungeon_delve.has_method("is_in_dungeon")
				and bool(w._dungeon_delve.call("is_in_dungeon"))
			)
			var dealt: Dictionary = {"hit": false, "hit_count": 0, "hits": [], "defeated_ids": [], "reactions": []}
			if not in_dungeon_now and _using_v04_combat_ecology and _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop):
				var ce_sw: Variant = null
				if _combat_ecology_loop.has_method("perform_weapon_attack"):
					ce_sw = _combat_ecology_loop.call("perform_weapon_attack", origin, forward, w.player, w._hero_avatar_rig_v2)
				elif _combat_ecology_loop.has_method("perform_sword_combo"):
					ce_sw = _combat_ecology_loop.call("perform_sword_combo", origin, forward, w.player)
				if ce_sw is Dictionary:
					var ce_d: Dictionary = ce_sw as Dictionary
					dealt["combat_ecology_combo"] = ce_d
					dealt["hit_count"] = int(ce_d.get("hit_count", 0))
					dealt["hit"] = int(dealt["hit_count"]) > 0
					dealt["hits"] = ce_d.get("hits", [])
					dealt["defeated_ids"] = ce_d.get("defeated_ids", [])
					dealt["reactions"] = ce_d.get("reactions", [])
					dealt["loot_events"] = ce_d.get("loot_events", [])
					active_combat_set = str(ce_d.get("combat_set_id", active_combat_set))
					active_weapon_cls = str(ce_d.get("weapon_class", active_weapon_cls))
				if not bool(dealt.get("hit", false)) and not _fallback_creatures.is_empty():
					var fb_hit: Dictionary = apply_elemental_hit(origin, forward, base_dmg, "physical")
					if bool(fb_hit.get("hit", false)):
						fb_hit["combat_ecology_combo"] = dealt.get("combat_ecology_combo", {})
						dealt = fb_hit
			else:
				dealt = apply_elemental_hit(origin, forward, base_dmg, "physical")
			var impact_pos_s1: Vector3 = _resolve_weapon_contact_pos(origin, forward, dealt, 2.1)
			var dest_res: Dictionary = apply_destruction_impact(impact_pos_s1, 1.9, base_dmg, "physical")
			var did_hit: bool = bool(dealt.get("hit", false)) or int(dest_res.get("hit_count", 0)) > 0
			if did_hit:
				fb.play_weapon_style(seq, style_id, "impact", {
					"origin": origin,
					"forward": forward,
					"world_pos": impact_pos_s1,
					"combo_step": _slot1_combo_step,
					"is_finisher": is_finisher,
				})
			degrade_equipment("weapon", 0.015 if did_hit else 0.004, "weapon_strike")
			submit_canonical_melee_attack(base_dmg, did_hit, active_combat_set, "longsword_slash", "physical")
			return {
				"ok": true,
				"slot": 1,
				"action": "sword_slash",
				"action_seq": seq,
				"combo_step": _slot1_combo_step,
				"combat_set_id": active_combat_set,
				"weapon_class": active_weapon_cls,
				"result": dealt,
				"destruction": dest_res,
				"fx_count": _combat_fx_count,
			}
		2:
			var scoop_res: Dictionary = w.call("mill_scoop_water", 6.0) as Dictionary
			if bool(scoop_res.get("ok", false)):
				return {"ok": true, "slot": 2, "action": "bucket_scoop", "mill_receipt": scoop_res}
			return {"ok": false, "slot": 2, "action": "bucket_scoop", "reason": str(scoop_res.get("reason", "scoop_rejected"))}
		3:
			return cast_water_spell(origin, forward, hit_point)
		4:
			return cast_fire_spell(origin, forward, hit_point)
		5:
			if w.player != null and w.player.has_method("trigger_viewmodel_action"):
				w.player.trigger_viewmodel_action("mine")
			if w.player != null:
				w.player.start_attack_recovery(0.24)
			var mine_dmg: float = 24.0
			var mine_seq: int = _publish_combat_action_seq({"action_kind": "pickaxe_mine", "style_id": "2h_hammer"})
			var fb_m: CombatFeedback = get_combat_feedback()
			fb_m.play_weapon_style(mine_seq, "2h_hammer", "swing", {
				"origin": origin, "forward": forward, "world_pos": origin + forward * 2.0,
			})
			var mine_dest: Dictionary = apply_destruction_impact(origin + forward * 2.2, 2.1, mine_dmg, "physical")
			var mine_hit: bool = int(mine_dest.get("hit_count", 0)) > 0
			if mine_hit:
				fb_m.play_weapon_style(mine_seq, "2h_hammer", "impact", {
					"origin": origin, "forward": forward, "world_pos": origin + forward * 2.2,
				})
			degrade_equipment("tool", 0.020 if mine_hit else 0.006, "tool_mine")
			submit_canonical_melee_attack(mine_dmg, mine_hit, "2h_hammer", "pickaxe_mine", "physical")
			return {"ok": true, "slot": 5, "action": "pickaxe_mine", "action_seq": mine_seq, "destruction": mine_dest}
		6:
			if bool(w.call("_eat_travel_ration")):
				return {"ok": true, "slot": 6, "action": "eat_ration"}
			return {"ok": false, "slot": 6, "reason": "no_ration"}
		7:
			w.call("_play_sfx", "ui_click", origin)
			if w.hud != null:
				w.hud.show_toast("烬火提灯已高举照明", 1.4)
			return {"ok": true, "slot": 7, "action": "lantern_raise"}
		8:
			if w.hud != null:
				w.hud.open_panel("map")
			return {"ok": true, "slot": 8, "action": "open_map"}
		9:
			_slot9_bow_drawing = true
			_slot9_bow_draw_s = 0.0
			_slot9_bow_full_hold_s = 0.0
			if w.player != null and w.player.has_method("trigger_viewmodel_action"):
				w.player.trigger_viewmodel_action("draw")
			var draw_seq: int = _publish_combat_action_seq({"action_kind": "bow_draw", "style_id": "bow_ranged"})
			get_combat_feedback().play_weapon_style(draw_seq, "bow_ranged", "draw", {
				"origin": origin, "forward": forward, "world_pos": origin,
			})
			return {"ok": true, "slot": 9, "action": "bow_draw", "action_seq": draw_seq}

	return {"ok": false}


func trigger_primary_release() -> Dictionary:
	if is_player_stunned():
		return {"ok": false, "reason": "stunned", "slot": _active_hotbar_slot}
	var w: Variant = _world()
	if w == null:
		return {"ok": false}
	if is_instance_valid(_hunt) and _hunt.active():
		return _hunt.action("primary_release")
	if _active_hotbar_slot != 9 or not _slot9_bow_drawing:
		return {"ok": false, "reason": "not_drawing_bow"}
	var draw_s: float = _slot9_bow_draw_s
	var charge: float = clampf(draw_s / 0.85, 0.0, 1.0)
	_cancel_slot9_bow_draw()
	if draw_s < 0.12:
		return {"ok": false, "slot": 9, "action": "bow_cancel", "reason": "bow_draw_too_short", "charge": charge}
	var origin: Vector3 = w.player.get_muzzle_origin() if w.player != null else w.global_position
	var forward: Vector3 = get_combat_aim_forward(origin)
	var target_pos: Vector3 = origin + forward * lerpf(10.0, 24.0, charge)
	if w.player != null:
		if w.player.has_method("trigger_viewmodel_action"):
			w.player.trigger_viewmodel_action("release")
		w.player.start_attack_recovery(0.19)
	var rel_seq: int = _publish_combat_action_seq({
		"action_kind": "bow_release",
		"style_id": "bow_ranged",
		"charge": charge,
	})
	var fb: CombatFeedback = get_combat_feedback()
	fb.play_weapon_style(rel_seq, "bow_ranged", "release", {
		"origin": origin,
		"forward": forward,
		"world_pos": origin + forward * 1.4,
		"target_pos": target_pos,
		"charge": charge,
	})
	var bow_dmg: float = lerpf(14.0, 34.0, charge) * (1.0 + float(_weapon_bonus_pct) * 0.01)
	var hit_res: Dictionary = apply_elemental_hit(origin, forward, bow_dmg, "physical")
	if bool(hit_res.get("hit", false)):
		fb.play_weapon_style(rel_seq, "bow_ranged", "impact", {
			"origin": origin, "forward": forward, "world_pos": target_pos, "charge": charge,
		})
	degrade_equipment("weapon", 0.010, "bow_release")
	submit_canonical_melee_attack(bow_dmg, bool(hit_res.get("hit", false)), "bow_ranged", "longbow_shot", "physical")
	return {
		"ok": true,
		"slot": 9,
		"action": "bow_release",
		"action_seq": rel_seq,
		"charge": charge,
		"damage": bow_dmg,
		"result": hit_res,
	}


func trigger_alternate_release() -> Dictionary:
	if is_instance_valid(_hunt) and _hunt.active():
		return _hunt.action("alternate_release")
	if _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop) and _combat_ecology_loop.has_method("set_guard_stance"):
		_combat_ecology_loop.call("set_guard_stance", false)
	if _slot9_bow_aiming:
		_slot9_bow_aiming = false
		_bow_draw_feel_active = false
		var w: Variant = _world()
		if not _slot9_bow_drawing and w != null and w.player != null and is_instance_valid(w.player) and w.player.has_method("set_bow_draw_feel"):
			w.player.call("set_bow_draw_feel", 0.0, 0.0)
		return {"ok": true, "slot": 9, "action": "bow_aim_release"}
	return {"ok": true, "action": "alternate_release"}


func apply_destruction_impact(world_pos: Vector3, radius: float, damage: float, element: String) -> Dictionary:
	var w: Variant = _world()
	if w == null or _destruction_fire == null or not is_instance_valid(_destruction_fire) or not _destruction_fire.has_method("apply_impact"):
		return {}
	var res: Dictionary = _destruction_fire.call("apply_impact", world_pos, radius, damage, element, w._runtime_node) as Dictionary
	var hit_cnt: int = int(res.get("hit_count", 0))
	if hit_cnt > 0:
		w.call("_play_sfx", "hit_impact", world_pos)
	var loot: Dictionary = res.get("salvage_loot", {}) as Dictionary
	if not loot.is_empty():
		var parts: PackedStringArray = PackedStringArray()
		for k_raw: Variant in loot.keys():
			var ik: String = str(k_raw)
			var qty: int = int(loot[k_raw])
			if qty > 0:
				w._inventory[ik] = int(w._inventory.get(ik, 0)) + qty
				parts.append("+%d %s" % [qty, ik])
		w.call("_play_sfx", "coin_clink", world_pos)
		if w.hud != null and not parts.is_empty():
			w.hud.spawn_world_popup(world_pos + Vector3(0.0, 1.2, 0.0), " ".join(parts), Color(1.0, 0.88, 0.36, 1.0), 1.1, w.player.camera if w.player != null else null)
		w.call("_refresh_hud_panels")
	var shat: Array = res.get("shattered_ids", []) as Array
	if not shat.is_empty() and w._terrain_streamer != null and is_instance_valid(w._terrain_streamer) and w._terrain_streamer.has_method("sample_biome_and_height"):
		var s_info: Dictionary = w._terrain_streamer.call("sample_biome_and_height", world_pos) as Dictionary
		if not bool(s_info.get("in_capital_bounds", true)):
			w.call("apply_terrain_crater_edit", world_pos, 2.4, -0.35)
	return res


func submit_canonical_melee_attack(
	base_dmg: float,
	did_hit: bool,
	weapon_class: String = "1h_sword",
	skill_id: String = "longsword_slash",
	element: String = "physical"
) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var cur_tick: int = int(w.call("get_sim_tick")) if w.has_method("get_sim_tick") else 0
	var need_fresh_encounter: bool = (
		_rust_skirmish_hits >= 4
		or (cur_tick < _last_rust_attack_tick + _last_rust_attack_total_ticks)
	)
	if need_fresh_encounter:
		_rust_skirmish_hits = 0
		w.call("submit_runtime_command", "combat_start", {
			"encounter_id": "enc_skirmish_%d" % int(w._cmd_seq),
			"mode": "turn_based" if (w.player != null and w.player.is_turn_based_mode()) else "realtime",
		})
	_rust_skirmish_hits += 1
	_last_rust_attack_tick = cur_tick
	_last_rust_attack_total_ticks = 18
	w.call("submit_runtime_command", "combat_attack", {
		"caster_id": "hero",
		"target_id": "dummy_raider",
		"skill_id": skill_id,
		"weapon_class": weapon_class,
		"combat_set_id": weapon_class,
		"base_damage": minf(base_dmg, 20.0),
		"element": element,
		"hit": did_hit,
	})
	var disturb_pos: Vector3 = w.player.global_position if (w.player != null and is_instance_valid(w.player)) else Vector3.ZERO
	_notify_society_disturbance(disturb_pos, "combat", 28.0, 12.0)


func _notify_society_disturbance(
	world_pos: Vector3,
	kind: String = "combat",
	radius_m: float = 28.0,
	duration_s: float = 12.0
) -> void:
	var soc: Variant = _peer(&"world_society")
	if soc != null and is_instance_valid(soc) and soc.has_method("notify_world_disturbance"):
		soc.call("notify_world_disturbance", world_pos, kind, radius_m, duration_s)


func trigger_alternate_action() -> Dictionary:
	if is_player_stunned():
		return {"ok": false, "reason": "stunned", "slot": _active_hotbar_slot}
	var w: Variant = _world()
	if w == null:
		return {"ok": false}
	_ensure_presentation_spine_bound()
	if is_instance_valid(_hunt) and _hunt.active():
		return _hunt.action("alternate_press")
	var origin: Vector3 = w.player.get_muzzle_origin() if w.player != null else w.global_position
	var forward: Vector3 = get_player_forward()
	match _active_hotbar_slot:
		1:
			var guard_seq: int = _publish_combat_action_seq({"action_kind": "guard", "style_id": "sword_shield"})
			if _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop) and _combat_ecology_loop.has_method("set_guard_stance"):
				_combat_ecology_loop.call("set_guard_stance", true)
			get_combat_feedback().play_weapon_style(guard_seq, "sword_shield", "parry", {
				"origin": origin, "forward": forward, "world_pos": origin + forward * 1.1,
			})
			if w.player != null:
				if w.player.has_method("trigger_viewmodel_action"):
					w.player.trigger_viewmodel_action("guard")
				apply_player_healing(4.0, 12.0)
			degrade_equipment("shield", 0.008, "guard_stance")
			if w.hud != null:
				w.hud.push_log("长剑格挡架势: 恢复少量体力与护盾。", "action")
			w.call("submit_runtime_command", "combat_action", {"actor": "hero", "action": "guard"})
			return {"ok": true, "action": "guard", "action_seq": guard_seq}
		2:
			var cur_bucket_l: float = float(w._last_rust_mill_state.get("bucket_liters", 0.0))
			var pour_amt: float = cur_bucket_l if cur_bucket_l > 0.01 else 6.0
			var pour_res: Dictionary = w.call("mill_pour_trough", pour_amt) as Dictionary
			if bool(pour_res.get("ok", false)):
				var pour_pt: Vector3 = origin + forward * 2.5
				var quenched_b: int = check_water_on_braziers(pour_pt, 4.0)
				if _destruction_fire != null and is_instance_valid(_destruction_fire) and _destruction_fire.has_method("quench_at"):
					var qres: Dictionary = _destruction_fire.call("quench_at", pour_pt, 4.2, 8.0, "bucket_pour") as Dictionary
					quenched_b += int(qres.get("quenched_count", 0))
				if quenched_b > 0:
					w.call("_play_sfx", "steam_hiss", pour_pt)
				return {"ok": true, "action": "bucket_pour", "mill_receipt": pour_res}
			return {"ok": false, "action": "bucket_pour", "reason": str(pour_res.get("reason", "pour_rejected"))}
		3, 4:
			var hit_pt: Vector3 = origin + get_combat_aim_forward(origin) * 5.5
			return cast_spell_school(_selected_spell_school, origin, get_combat_aim_forward(origin), hit_pt)
		9:
			_slot9_bow_aiming = true
			if w.player != null and w.player.has_method("trigger_viewmodel_action"):
				w.player.trigger_viewmodel_action("aim")
			if w.player != null and w.player.has_method("set_bow_draw_feel"):
				w.player.call("set_bow_draw_feel", 0.55, 0.0)
			return {"ok": true, "slot": 9, "action": "bow_aim"}
		_:
			return trigger_primary_action()


func _invoke_ecology_cast_staff(school_id: String, origin: Vector3, forward: Vector3, player_node: Node, cast_meta: Dictionary) -> Dictionary:
	if not _using_v04_combat_ecology or _combat_ecology_loop == null or not is_instance_valid(_combat_ecology_loop):
		return {}
	if not _combat_ecology_loop.has_method("cast_elemental_staff"):
		return {}
	if not _ecology_cast_sig_checked:
		_ecology_cast_sig_checked = true
		_ecology_cast_origin_first = false
		for minfo: Dictionary in _combat_ecology_loop.get_method_list():
			if str(minfo.get("name", "")) == "cast_elemental_staff":
				var args: Array = minfo.get("args", []) as Array
				if not args.is_empty():
					var arg0_type: int = int((args[0] as Dictionary).get("type", TYPE_NIL))
					if arg0_type == TYPE_VECTOR3 or arg0_type == TYPE_NIL:
						_ecology_cast_origin_first = true
				break
	var res_v: Variant = null
	if _ecology_cast_origin_first:
		var meta_copy: Dictionary = cast_meta.duplicate()
		if player_node != null and is_instance_valid(player_node):
			meta_copy["player_node"] = player_node
		res_v = _combat_ecology_loop.call("cast_elemental_staff", origin, forward, school_id, meta_copy)
	else:
		res_v = _combat_ecology_loop.call("cast_elemental_staff", school_id, origin, forward, player_node)
	return res_v as Dictionary if (res_v is Dictionary) else {}


func _is_in_dungeon_now(w: Variant) -> bool:
	return (
		w != null
		and w._dungeon_delve != null
		and is_instance_valid(w._dungeon_delve)
		and w._dungeon_delve.has_method("is_in_dungeon")
		and bool(w._dungeon_delve.call("is_in_dungeon"))
	)


func _resolve_single_spine_spell_hit(
	w: Variant,
	school_id: String,
	dmg: float,
	origin: Vector3,
	forward: Vector3,
	target_pt: Vector3,
	delivery_actor: String
) -> Dictionary:
	var seq: int = _dispatch_spell_3stage(school_id, origin, forward, target_pt, false, [])
	var hit_res: Dictionary = {}
	if not _is_in_dungeon_now(w) and _using_v04_combat_ecology and _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop):
		var ce_res: Dictionary = _invoke_ecology_cast_staff(school_id, origin, forward, w.player, {
			"action_seq": seq,
			"school_id": school_id,
			"delivery_actor": delivery_actor,
			"cast_point": target_pt,
			"hit_point": target_pt,
			"presentation_handled": true,
		})
		var h_cnt: int = int(ce_res.get("hit_count", 0))
		hit_res = ce_res.duplicate(true)
		hit_res["hit"] = h_cnt > 0
		hit_res["reactions"] = ce_res.get("synergies", []) as Array
		if not bool(hit_res["hit"]) and not _fallback_creatures.is_empty():
			var fb_res: Dictionary = apply_elemental_hit(origin, forward, dmg, "ice" if school_id == "frost" else school_id)
			if bool(fb_res.get("hit", false)):
				hit_res = fb_res
	else:
		hit_res = apply_elemental_hit(origin, forward, dmg, "ice" if school_id == "frost" else school_id)
	hit_res["action_seq"] = seq
	degrade_equipment("weapon", 0.006, "spell_cast:" + school_id)
	return hit_res


func _dispatch_spell_3stage(
	school_id: String,
	origin: Vector3,
	forward: Vector3,
	hit_point: Vector3,
	did_hit: bool,
	reactions: Array = []
) -> int:
	_ensure_presentation_spine_bound()
	var seq: int = _publish_combat_action_seq({"action_kind": "cast_spell", "school_id": school_id})
	var fb: CombatFeedback = get_combat_feedback()
	var cast_pos: Vector3 = _resolve_blade_midpoint_or_fallback(origin, forward, 1.1)
	var dist: float = origin.distance_to(hit_point)
	var speed_mps: float = float(SPELL_STAGE_SPEEDS_MPS.get(school_id, 22.0))
	fb.play_spell_stage(seq, school_id, "charge", {
		"origin": origin,
		"forward": forward,
		"world_pos": cast_pos,
	})
	fb.play_spell_stage(seq, school_id, "delivery", {
		"origin": origin,
		"forward": forward,
		"world_pos": cast_pos,
		"target_pos": hit_point,
	})
	if dist > 0.5:
		_enqueue_spell_stage(seq, school_id, "detonation", clampf(dist / speed_mps, 0.06, 0.45), origin, forward, hit_point, did_hit, reactions)
	else:
		fb.play_spell_stage(seq, school_id, "detonation", {
			"origin": origin,
			"forward": forward,
			"world_pos": hit_point,
			"target_pos": hit_point,
			"hit": did_hit,
			"reactions": reactions,
		})
	return seq


func cast_spell_school(
	school_id: String,
	origin: Vector3,
	forward: Vector3,
	hit_point: Vector3 = Vector3.INF
) -> Dictionary:
	if is_player_stunned():
		return {"ok": false, "reason": "stunned", "school_id": school_id}
	if is_player_silenced():
		var w_sil: Variant = _world()
		if w_sil != null and w_sil.hud != null:
			w_sil.hud.show_toast("处于沉默状态，无法施法", 1.4)
		return {"ok": false, "reason": "silenced", "school_id": school_id}
	var norm: String = CombatFeedbackScript.normalize_spell_school(school_id)
	if norm.is_empty():
		return {"ok": false, "reason": "unknown_spell_school", "school_id": school_id}
	var target_pt: Vector3 = hit_point if hit_point.is_finite() else (origin + forward * 5.5)
	match norm:
		"water":
			return cast_water_spell(origin, forward, target_pt)
		"fire":
			return cast_fire_spell(origin, forward, target_pt)
		"frost":
			return cast_ice_spell(origin, forward, target_pt)
	var w: Variant = _world()
	if w == null:
		return {"ok": false}
	var prof: Dictionary = CombatFeedbackScript.get_spell_school_profile(norm)
	var cost: float = float(prof.get("mana_cost", 14.0))
	if _mana < cost:
		w.call("_play_sfx", "ui_error")
		if w.hud != null:
			w.hud.show_toast("魔力不足, 等待恢复...")
		return {"ok": false, "reason": "low_mana", "school_id": norm}
	_mana = maxf(0.0, _mana - cost)
	_spell_cast_id += 1
	if w.player != null:
		if w.player.has_method("trigger_viewmodel_action"):
			w.player.trigger_viewmodel_action("cast")
		w.player.start_attack_recovery(0.18)

	var dmg: float = float(prof.get("damage", 24.0))
	if norm == "earth":
		apply_destruction_impact(target_pt, 3.0, dmg, "physical")
	elif norm == "nature" and w.player != null:
		apply_player_healing(18.0, 10.0)
	elif norm == "holy" and w.player != null:
		apply_player_healing(6.0, 4.0)

	var hit_res: Dictionary = _resolve_single_spine_spell_hit(w, norm, dmg, origin, forward, target_pt, str(prof.get("delivery_actor", "spell_orb")))
	var did_hit: bool = bool(hit_res.get("hit", false))
	var seq: int = int(hit_res.get("action_seq", _command_seq))
	w.call("submit_runtime_command", "cast_spell", {
		"element": norm,
		"school": norm,
		"delivery_shape": str(prof.get("delivery_actor", "spell_orb")),
		"node_id": "hearth_brazier_01",
		"container_id": "quench_trough",
		"mana_cost": 4.0,
		"liters": 1.0,
		"hit": did_hit,
	})
	if w.hud != null:
		w.hud.push_log("施放 [%s]: 学派法术释放完成。" % str(prof.get("label_zh", norm)), "action")
	return {
		"ok": true,
		"element": norm,
		"school_id": norm,
		"action_seq": seq,
		"delivery_actor": str(prof.get("delivery_actor", "spell_orb")),
		"hit": did_hit,
		"hits": hit_res.get("hits", []),
		"synergies": hit_res.get("synergies", hit_res.get("reactions", [])),
		"defeated_ids": hit_res.get("defeated_ids", []),
	}


func cast_water_spell(origin: Vector3, forward: Vector3, hit_point: Vector3) -> Dictionary:
	if is_player_stunned():
		return {"ok": false, "reason": "stunned", "school_id": "water"}
	if is_player_silenced():
		return {"ok": false, "reason": "silenced", "school_id": "water"}
	var w: Variant = _world()
	if w == null:
		return {"ok": false}
	if _mana < 12.0:
		w.call("_play_sfx", "ui_error")
		if w.hud != null:
			w.hud.show_toast("魔力不足, 等待恢复...")
		return {"ok": false, "reason": "low_mana"}
	_mana = maxf(0.0, _mana - 12.0)
	_spell_cast_id += 1
	if w.player != null:
		if w.player.has_method("trigger_viewmodel_action"):
			w.player.trigger_viewmodel_action("cast")
		w.player.start_attack_recovery(0.18)

	var spell_ok: bool = true
	if w.water_spell != null:
		var caster_state: Dictionary = {"aim_dir": forward, "mana": _mana + 12.0, "cooldown_remaining_s": 0.0, "active_cast_seq": _spell_cast_id}
		var source: Dictionary = {"type": "water_store", "store_id": "caster_reservoir"}
		var shape: Dictionary = {"type": "orb", "radius_m": 0.16, "speed_mps": 9.0}
		var prep: Dictionary = w.water_spell.prepare_spell(caster_state, source, "orb", shape, 80.0, _spell_cast_id)
		spell_ok = bool(prep.get("ok", false))
		if spell_ok:
			var inj: Dictionary = prep.get("injection", {}) as Dictionary
			w.water_spell.schedule_gpu_injection(w.mpm_controller, inj, 0.05, 0.05, origin + forward * 1.2, 6, 0, int(w._mpm_particle_cursor))
			w._mpm_particle_cursor = (int(w._mpm_particle_cursor) + 6) % maxi(w.mpm_controller.max_particles if w.mpm_controller != null else 64, 64)

	var extinguished: int = check_water_on_braziers(hit_point, 5.5)
	if _destruction_fire != null and is_instance_valid(_destruction_fire) and _destruction_fire.has_method("quench_at"):
		var q_res: Dictionary = _destruction_fire.call("quench_at", hit_point, 5.2, 8.0, "water_spell") as Dictionary
		extinguished += int(q_res.get("quenched_count", 0))
	var dest_w: Dictionary = apply_destruction_impact(hit_point, 3.0, 20.0, "water")
	extinguished += int(dest_w.get("quenched_cells", 0))
	if extinguished > 0:
		w.call("_play_sfx", "steam_hiss", hit_point)
	var hit_res: Dictionary = _resolve_single_spine_spell_hit(w, "water", 20.0, origin, forward, hit_point, "spell_orb")
	var seq: int = int(hit_res.get("action_seq", _command_seq))
	w.call("submit_runtime_command", "cast_spell", {
		"element": "water",
		"school": "water",
		"delivery_shape": "spell_orb",
		"node_id": "hearth_brazier_01",
		"container_id": "quench_trough",
		"mana_cost": 4.0,
		"liters": 2.0,
		"extinguished": extinguished,
		"hit": bool(hit_res.get("hit", false)),
	})
	if w.hud != null:
		w.hud.push_log("施放 [涌泉水术]: 水压冲击生效%s。" % (" (扑灭明火并升起蒸汽!)" if extinguished > 0 else ""), "action")
	return {
		"ok": true,
		"element": "water",
		"school_id": "water",
		"action_seq": seq,
		"spell_ledger_ok": spell_ok,
		"extinguished": extinguished,
		"hit": bool(hit_res.get("hit", false)),
		"hits": hit_res.get("hits", []),
		"synergies": hit_res.get("synergies", hit_res.get("reactions", [])),
		"defeated_ids": hit_res.get("defeated_ids", []),
	}


func cast_fire_spell(origin: Vector3, forward: Vector3, hit_point: Vector3) -> Dictionary:
	if is_player_stunned():
		return {"ok": false, "reason": "stunned", "school_id": "fire"}
	if is_player_silenced():
		return {"ok": false, "reason": "silenced", "school_id": "fire"}
	var w: Variant = _world()
	if w == null:
		return {"ok": false}
	if _mana < 14.0:
		w.call("_play_sfx", "ui_error")
		if w.hud != null:
			w.hud.show_toast("魔力不足, 等待恢复...")
		return {"ok": false, "reason": "low_mana"}
	_mana = maxf(0.0, _mana - 14.0)
	if w.player != null:
		if w.player.has_method("trigger_viewmodel_action"):
			w.player.trigger_viewmodel_action("cast")
		w.player.start_attack_recovery(0.18)

	var ignited: int = check_fire_on_braziers(hit_point, 5.5)
	if _destruction_fire != null and is_instance_valid(_destruction_fire) and _destruction_fire.has_method("ignite_at"):
		var ig_res: Dictionary = _destruction_fire.call("ignite_at", hit_point, 1.35) as Dictionary
		if bool(ig_res.get("ok", false)):
			ignited += 1
	_notify_society_disturbance(hit_point, "fire" if ignited > 0 else "combat", 28.0, 12.0)
	apply_destruction_impact(hit_point, 2.8, 30.0, "fire")
	if w._terrain_streamer != null and is_instance_valid(w._terrain_streamer) and w._terrain_streamer.has_method("sample_biome_and_height"):
		var s_f: Dictionary = w._terrain_streamer.call("sample_biome_and_height", hit_point) as Dictionary
		if not bool(s_f.get("in_capital_bounds", true)):
			w.call("apply_terrain_crater_edit", hit_point, 2.5, -0.40)
	var hit_res: Dictionary = _resolve_single_spine_spell_hit(w, "fire", 30.0, origin, forward, hit_point, "spell_orb")
	var seq: int = int(hit_res.get("action_seq", _command_seq))
	w.call("submit_runtime_command", "cast_spell", {
		"element": "fire",
		"school": "fire",
		"delivery_shape": "spell_orb",
		"node_id": "hearth_brazier_01",
		"container_id": "quench_trough",
		"mana_cost": 4.0,
		"liters": 2.0,
		"ignited": ignited,
		"hit": bool(hit_res.get("hit", false)),
	})
	if w.hud != null:
		w.hud.push_log("施放 [烬焰火术]: 高温灼烧%s。" % (" (点燃火盆与3D火势并升起热羽流!)" if ignited > 0 else ""), "action")
	return {
		"ok": true,
		"element": "fire",
		"school_id": "fire",
		"action_seq": seq,
		"ignited": ignited,
		"hit": bool(hit_res.get("hit", false)),
		"hits": hit_res.get("hits", []),
		"synergies": hit_res.get("synergies", hit_res.get("reactions", [])),
		"defeated_ids": hit_res.get("defeated_ids", []),
	}


func cast_ice_spell(origin: Vector3, forward: Vector3, hit_point: Vector3) -> Dictionary:
	if is_player_stunned():
		return {"ok": false, "reason": "stunned", "school_id": "frost"}
	if is_player_silenced():
		return {"ok": false, "reason": "silenced", "school_id": "frost"}
	var w: Variant = _world()
	if w == null:
		return {"ok": false}
	if _mana < 14.0:
		w.call("_play_sfx", "ui_error")
		if w.hud != null:
			w.hud.show_toast("魔力不足, 等待恢复...")
		return {"ok": false, "reason": "low_mana"}
	_mana = maxf(0.0, _mana - 14.0)
	_spell_cast_id += 1
	if w.player != null:
		if w.player.has_method("trigger_viewmodel_action"):
			w.player.trigger_viewmodel_action("cast")
		w.player.start_attack_recovery(0.18)

	if w.water_spell != null:
		var caster_state: Dictionary = {"aim_dir": forward, "mana": _mana + 14.0, "cooldown_remaining_s": 0.0, "active_cast_seq": _spell_cast_id}
		w.water_spell.prepare_spell(caster_state, {"type": "water_store", "store_id": "caster_reservoir"}, "freeze", {"type": "zone", "radius_m": 0.14}, 60.0, _spell_cast_id)

	var cooled: int = check_water_on_braziers(hit_point, 5.0)
	if _destruction_fire != null and is_instance_valid(_destruction_fire):
		if _destruction_fire.has_method("quench_at"):
			var q_ice: Dictionary = _destruction_fire.call("quench_at", hit_point, 4.2, 6.0, "ice_spell") as Dictionary
			cooled += int(q_ice.get("quenched_count", 0))
		if _destruction_fire.has_method("apply_frost_stimulus"):
			var frost_res: Dictionary = _destruction_fire.call("apply_frost_stimulus", hit_point, 4.2, -18.0, NAN, self) as Dictionary
			cooled += int((frost_res.get("frozen_patches", []) as Array).size()) + int((frost_res.get("frozen_props", []) as Array).size())
	_notify_society_disturbance(hit_point, "combat", 28.0, 12.0)
	apply_destruction_impact(hit_point, 2.6, 24.0, "ice")
	var hit_res: Dictionary = _resolve_single_spine_spell_hit(w, "frost", 24.0, origin, forward, hit_point, "spell_orb_faceted")
	if cooled > 0 or bool(hit_res.get("hit", false)):
		w.call("_play_sfx", "ice_shatter", hit_point)
	var seq: int = int(hit_res.get("action_seq", _command_seq))
	w.call("submit_runtime_command", "cast_spell", {
		"element": "ice",
		"school": "frost",
		"delivery_shape": "spell_cone",
		"node_id": "hearth_brazier_01",
		"container_id": "quench_trough",
		"mana_cost": 4.0,
		"liters": 2.0,
		"cooled": cooled,
		"hit": bool(hit_res.get("hit", false)),
	})
	if w.hud != null:
		w.hud.push_log("施放 [霜晶冰术]: 霜冻相变与减速生效。", "action")
	return {
		"ok": true,
		"element": "ice",
		"school_id": "frost",
		"action_seq": seq,
		"cooled": cooled,
		"hit": bool(hit_res.get("hit", false)),
		"hits": hit_res.get("hits", []),
		"synergies": hit_res.get("synergies", hit_res.get("reactions", [])),
		"defeated_ids": hit_res.get("defeated_ids", []),
	}


func check_water_on_braziers(center: Vector3, radius: float) -> int:
	var w: Variant = _world()
	var count: int = 0
	for i: int in range(_braziers.size()):
		var b: Dictionary = _braziers[i]
		if bool(b["lit"]) and (b["pos"] as Vector3).distance_to(center) <= radius:
			b["lit"] = false
			var em: MeshInstance3D = b.get("ember_mesh", null) as MeshInstance3D
			if em != null:
				em.visible = false
			var lg: OmniLight3D = b.get("light", null) as OmniLight3D
			if lg != null:
				lg.light_energy = 0.0
			var pid: String = str(b.get("plume_id", ""))
			if w != null and not pid.is_empty() and w.weather_vol != null:
				w.weather_vol.set_heat_source_active(pid, false)
			if w != null and w.vfx_pool != null and not bool(w._is_headless):
				w.vfx_pool.spawn_routed_effect("steam", (b["pos"] as Vector3) + Vector3(0.0, 1.1, 0.0), Vector3.UP, Vector3.UP * 1.8, 1.4, 80, -1)
			if w != null and w.hud != null:
				w.hud.spawn_world_popup((b["pos"] as Vector3) + Vector3(0.0, 1.5, 0.0), "VAPORIZE!", Color(0.84, 0.94, 1.0, 1.0), 1.35, w.player.camera if w.player != null else null)
			_braziers[i] = b
			count += 1
	return count


func check_fire_on_braziers(center: Vector3, radius: float) -> int:
	var w: Variant = _world()
	var count: int = 0
	for i: int in range(_braziers.size()):
		var b: Dictionary = _braziers[i]
		if not bool(b["lit"]) and (b["pos"] as Vector3).distance_to(center) <= radius:
			b["lit"] = true
			var em: MeshInstance3D = b.get("ember_mesh", null) as MeshInstance3D
			if em != null:
				em.visible = true
			var lg: OmniLight3D = b.get("light", null) as OmniLight3D
			if lg != null:
				lg.light_energy = 1.6
			var pid: String = str(b.get("plume_id", ""))
			if w != null and not pid.is_empty() and w.weather_vol != null:
				w.weather_vol.set_heat_source_active(pid, true, 260.0)
			if w != null and w.hud != null:
				w.hud.spawn_world_popup((b["pos"] as Vector3) + Vector3(0.0, 1.5, 0.0), "IGNITED!", Color(1.0, 0.56, 0.18, 1.0), 1.25, w.player.camera if w.player != null else null)
			_braziers[i] = b
			count += 1
	return count


func apply_elemental_hit(origin: Vector3, forward: Vector3, damage: float, element: String) -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"hit": false}
	var cam: Camera3D = w.player.camera if w.player != null else null

	if w._dungeon_delve != null and is_instance_valid(w._dungeon_delve) and w._dungeon_delve.has_method("is_in_dungeon") and bool(w._dungeon_delve.call("is_in_dungeon")):
		var d_mons: Array = w._dungeon_delve.call("get_active_monsters") as Array if w._dungeon_delve.has_method("get_active_monsters") else []
		for m_raw: Variant in d_mons:
			if not (m_raw is Dictionary):
				continue
			var m: Dictionary = m_raw as Dictionary
			if not bool(m.get("alive", true)):
				continue
			var mnode: Variant = m.get("node", null)
			if not (mnode is Node3D) or not is_instance_valid(mnode):
				continue
			var mpos: Vector3 = (mnode as Node3D).global_position
			var dv: Vector3 = mpos - origin
			if dv.length() <= 6.5 and (dv.length() < 0.2 or dv.normalized().dot(forward) > 0.25):
				var next_hp_m: float = maxf(0.0, float(m.get("hp", 60.0)) - damage)
				m["hp"] = next_hp_m
				w.call("_play_sfx", "hit_impact", mpos)
				if w.player != null:
					w.player.trigger_impact_hitstop(0.045, 0.20, 3.2, forward)
				if w.vfx_pool != null and is_instance_valid(w.vfx_pool) and w.vfx_pool.has_method("flash_target_hit"):
					w.vfx_pool.call("flash_target_hit", mnode as Node3D, color_for_element(element), 0.09)
				if w.hud != null:
					w.hud.spawn_world_popup(mpos + Vector3(0.0, 1.4, 0.0), "-%d" % int(round(damage)), color_for_element(element), 1.15, cam)
				var defeated: bool = false
				var delve_res: Dictionary = {}
				if next_hp_m <= 0.0 and w._dungeon_delve.has_method("defeat_dungeon_monster"):
					var raw_delve: Variant = w._dungeon_delve.call("defeat_dungeon_monster", str(m.get("id", "")))
					if raw_delve is Dictionary:
						delve_res = raw_delve as Dictionary
					defeated = true
					var is_boss_m: bool = bool(delve_res.get("was_boss", m.get("is_boss", false)))
					var gold_d: int = 80 if is_boss_m else 25
					var xp_d: int = 120 if is_boss_m else 35
					w._inventory["copper"] = int(w._inventory.get("copper", 0)) + gold_d
					w._inventory["monster_fang"] = int(w._inventory.get("monster_fang", 0)) + (2 if is_boss_m else 1)
					w._inventory["ember_shards"] = int(w._inventory.get("ember_shards", 0)) + (2 if is_boss_m else 1)
					_total_creatures_defeated += 1
					award_combat_xp(xp_d, "dungeon_monster:" + str(m.get("id", "")))
					var soc_d: Variant = _peer(&"world_society")
					if soc_d != null and soc_d.has_method("notify_gameplay_event"):
						soc_d.call("notify_gameplay_event", "dungeon_monster_defeated", {
							"monster_id": str(m.get("id", "")),
							"was_boss": is_boss_m,
							"floor_cleared": bool(delve_res.get("floor_cleared", false)),
							"settlement": delve_res.get("settlement", {}),
						})
						if bool(delve_res.get("floor_cleared", false)):
							soc_d.call("notify_gameplay_event", "dungeon_floor_cleared", {
								"floor_index": int(w._dungeon_delve.call("get_current_floor")) if w._dungeon_delve.has_method("get_current_floor") else 1,
								"settlement": delve_res.get("settlement", {}),
							})
					w.call("_play_sfx", "coin_clink", mpos)
					w.call("_refresh_hud_panels")
				return {"hit": true, "target_id": str(m.get("id", "")), "contact_pos": mpos + Vector3(0.0, 1.1, 0.0), "damage": damage, "element": element, "defeated": defeated, "delve_result": delve_res}

	if w._npc_ecology != null and is_instance_valid(w._npc_ecology) and w._npc_ecology.has_method("apply_player_attack"):
		var res: Variant = w._npc_ecology.call("apply_player_attack", origin, forward, damage, element)
		if res is Dictionary:
			var rdict: Dictionary = res as Dictionary
			var did_hit: bool = bool(rdict.get("hit", false)) or int(rdict.get("hit_count", 0)) > 0
			rdict["hit"] = did_hit
			if did_hit:
				var reactions: Array = rdict.get("reactions", []) as Array
				var has_reaction: bool = not reactions.is_empty()
				w.call("_play_sfx", "hit_crit" if has_reaction else "hit_impact", origin + forward * 2.5)
				if reactions.has("vaporize_steam") or reactions.has("vaporize"):
					w.call("_play_sfx", "steam_hiss", origin + forward * 2.5)
				elif reactions.has("shatter") or reactions.has("freeze"):
					w.call("_play_sfx", "ice_shatter", origin + forward * 2.5)
				if w.player != null:
					w.player.trigger_impact_hitstop(0.045, 0.30 if has_reaction else 0.18, 4.8 if has_reaction else 3.2, forward)
				if w.vfx_pool != null and is_instance_valid(w.vfx_pool) and w.vfx_pool.has_method("flash_target_hit") and w._npc_ecology.has_method("get_creatures"):
					var eco_list: Array = w._npc_ecology.call("get_creatures") as Array
					var eco_hits: Array = rdict.get("hits", []) as Array
					for eh_raw: Variant in eco_hits:
						if eh_raw is Dictionary:
							var ecid: String = str((eh_raw as Dictionary).get("creature_id", ""))
							for ec_raw: Variant in eco_list:
								if ec_raw is Dictionary and str((ec_raw as Dictionary).get("id", "")) == ecid:
									var ecn: Variant = (ec_raw as Dictionary).get("node", null)
									if ecn is Node3D and is_instance_valid(ecn):
										w.vfx_pool.call("flash_target_hit", ecn as Node3D, color_for_element(element), 0.09)
									break
				var drops: Array = rdict.get("loot_drops", []) as Array
				for drop_raw: Variant in drops:
					if drop_raw is Dictionary:
						var drop_d: Dictionary = drop_raw as Dictionary
						var d_gold: int = int(drop_d.get("gold_drop", 15))
						var d_xp: int = int(drop_d.get("xp_reward", 25))
						var d_items: Dictionary = {}
						for li_v: Variant in (drop_d.get("loot_items", []) as Array):
							var li_s: String = str(li_v).strip_edges()
							if not li_s.is_empty():
								d_items[li_s] = int(d_items.get(li_s, 0)) + 1
								w._inventory[li_s] = int(w._inventory.get(li_s, 0)) + 1
						if d_items.is_empty():
							d_items["monster_fang"] = 1
							w._inventory["monster_fang"] = int(w._inventory.get("monster_fang", 0)) + 1
						w._inventory["copper"] = int(w._inventory.get("copper", 0)) + d_gold
						_on_creature_loot_dropped(str(drop_d.get("creature_id", "")), d_items, d_gold, d_xp)
				spawn_combat_hit_popups_from_ecology(rdict, origin + forward * 2.8, cam)
			return rdict

	var best_idx: int = -1
	var best_dist: float = 9.0
	for i: int in range(_fallback_creatures.size()):
		var c: Dictionary = _fallback_creatures[i]
		var cnode: Node3D = c.get("node", null) as Node3D
		if cnode == null or not is_instance_valid(cnode):
			continue
		var delta_v: Vector3 = cnode.global_position - origin
		var d: float = delta_v.length()
		if d <= best_dist and delta_v.normalized().dot(forward) > 0.35:
			best_dist = d
			best_idx = i

	if best_idx < 0:
		return {"hit": false}

	var target: Dictionary = _fallback_creatures[best_idx]
	var prev_status: String = str(target.get("status", "normal"))
	var eff_dmg: float = damage
	var combo_note: String = ""
	var reaction_banner: String = ""
	if element == "fire" and prev_status == "wet":
		eff_dmg *= 1.4
		combo_note = " [蒸发增伤!]"
		reaction_banner = "VAPORIZE!"
	elif element == "ice" and prev_status == "wet":
		eff_dmg *= 1.35
		combo_note = " [霜冻碎冰!]"
		reaction_banner = "FROZEN!"
	elif element == "physical" and prev_status == "chilled":
		eff_dmg *= 1.40
		combo_note = " [碎冰重击!]"
		reaction_banner = "SHATTER!"
	target["status"] = "wet" if element == "water" else ("burning" if element == "fire" else ("chilled" if element == "ice" else prev_status))

	var tnode: Node3D = target.get("node", null) as Node3D
	var hit_pos: Vector3 = (tnode.global_position + Vector3(0.0, 1.4, 0.0)) if (tnode != null and is_instance_valid(tnode)) else (origin + forward * 2.5)
	if tnode != null and is_instance_valid(tnode) and w.vfx_pool != null and is_instance_valid(w.vfx_pool) and w.vfx_pool.has_method("flash_target_hit"):
		w.vfx_pool.call("flash_target_hit", tnode, color_for_element(element), 0.09)
	if w.player != null:
		w.player.trigger_impact_hitstop(0.045, 0.28 if not reaction_banner.is_empty() else 0.18, 4.5 if not reaction_banner.is_empty() else 3.2, forward)
	if w.hud != null:
		w.hud.spawn_world_popup(hit_pos, "-%d" % int(round(eff_dmg)), color_for_element(element), 1.15, cam)
		if not reaction_banner.is_empty():
			w.hud.spawn_world_popup(hit_pos + Vector3(0.0, 0.45, 0.0), reaction_banner, Color(1.0, 0.86, 0.30, 1.0), 1.45, cam)

	var next_hp: float = maxf(0.0, float(target["hp"]) - eff_dmg)
	if next_hp <= 0.0:
		target["hp"] = float(target["max_hp"])
		w._inventory["copper"] = int(w._inventory.get("copper", 0)) + 15
		w._inventory["monster_fang"] = int(w._inventory.get("monster_fang", 0)) + 1
		_on_creature_loot_dropped(str(target["id"]), {"monster_fang": 1}, 15, 25)
		if w.hud != null:
			w.hud.spawn_world_popup(hit_pos + Vector3(0.0, 0.8, 0.0), "+15g", Color(1.0, 0.88, 0.34, 1.0), 1.1, cam)
			w.hud.push_log("击败 %s%s! 缴获 15 铜币, 目标已在荒野重生。" % [str(target["name"]), combo_note], "action")
	else:
		target["hp"] = next_hp
		if w.hud != null:
			w.hud.push_log("命中 %s 造成 %.0f (%s)%s, 剩余 %.0f/%.0f。" % [str(target["name"]), eff_dmg, element, combo_note, next_hp, float(target["max_hp"])], "action")
	_fallback_creatures[best_idx] = target
	return {"hit": true, "target_id": str(target["id"]), "contact_pos": hit_pos, "damage": eff_dmg, "element": element, "reaction": reaction_banner}


func spawn_combat_hit_popups_from_ecology(rdict: Dictionary, default_pos: Vector3, cam: Camera3D) -> void:
	var w: Variant = _world()
	if w == null or w.hud == null:
		return
	var hits: Array = rdict.get("hits", []) as Array
	var creatures: Array = w._npc_ecology.call("get_creatures") as Array if (w._npc_ecology != null and w._npc_ecology.has_method("get_creatures")) else []
	for h_raw: Variant in hits:
		if not (h_raw is Dictionary):
			continue
		var h: Dictionary = h_raw as Dictionary
		var cid: String = str(h.get("creature_id", ""))
		var pop_pos: Vector3 = default_pos
		for c_raw: Variant in creatures:
			if c_raw is Dictionary and str((c_raw as Dictionary).get("id", "")) == cid:
				var cn: Variant = (c_raw as Dictionary).get("node", null)
				if cn is Node3D and is_instance_valid(cn):
					pop_pos = (cn as Node3D).global_position + Vector3(0.0, 1.4, 0.0)
				break
		var dmg: float = float(h.get("damage", 0.0))
		var elem: String = str(h.get("element", "physical"))
		w.hud.spawn_world_popup(pop_pos, "-%d" % int(round(dmg)), color_for_element(elem), 1.15, cam)
		var react_banner: String = reaction_banner_text(str(h.get("reaction", "")))
		if not react_banner.is_empty():
			w.hud.spawn_world_popup(pop_pos + Vector3(0.0, 0.45, 0.0), react_banner, Color(1.0, 0.88, 0.32, 1.0), 1.45, cam)
		if bool(h.get("defeated", false)):
			w.hud.spawn_world_popup(pop_pos + Vector3(0.0, 0.85, 0.0), "+25g", Color(1.0, 0.88, 0.34, 1.0), 1.15, cam)


func reaction_banner_text(raw_reaction: String) -> String:
	match raw_reaction.strip_edges().to_lower():
		"vaporize_steam", "vaporize":
			return "VAPORIZE!"
		"freeze", "frozen":
			return "FROZEN!"
		"shatter":
			return "SHATTER!"
		"thermal_shock":
			return "THERMAL SHOCK!"
		"melt":
			return "MELT!"
		_:
			return ""


func color_for_element(element: String) -> Color:
	var norm: String = CombatFeedbackScript.normalize_spell_school(element)
	if not norm.is_empty():
		var prof: Dictionary = CombatFeedbackScript.get_spell_school_profile(norm)
		return prof.get("color", Color(1.0, 0.94, 0.74, 1.0)) as Color
	return Color(1.0, 0.94, 0.74, 1.0)


func get_player_forward() -> Vector3:
	var w: Variant = _world()
	if w != null and w.player != null and w.player.camera != null:
		var fwd: Vector3 = -w.player.camera.global_transform.basis.z
		if fwd.length_squared() > 1e-6:
			return fwd.normalized()
	if w != null and w.player != null:
		return (Basis(Vector3.UP, w.player._yaw_rad) * Vector3(0.0, 0.0, -1.0)).normalized()
	return Vector3(0.0, 0.0, -1.0)


func get_combat_aim_forward(origin: Vector3) -> Vector3:
	var w: Variant = _world()
	if w != null and w.player != null and w.player.is_locked_on():
		var tnode: Node3D = w.player.get_locked_target_node()
		if tnode != null and is_instance_valid(tnode):
			var d: Vector3 = (tnode.global_position + Vector3(0.0, 0.9, 0.0)) - origin
			if d.length_squared() > 1e-4:
				return d.normalized()
	return get_player_forward()


func spawn_brazier(parent_node: Node3D, spec: Dictionary) -> void:
	var w: Variant = _world()
	var root := Node3D.new()
	root.name = "Brazier_" + str(spec["id"])
	root.position = spec["pos"] as Vector3
	parent_node.add_child(root)

	var bowl := MeshInstance3D.new()
	bowl.mesh = LocalGeometry.lathe(0.52, 0.34, 0.85, 14, Color(0.22, 0.22, 0.24, 1.0))
	bowl.position = Vector3(0.0, 0.425, 0.0)
	var iron := StandardMaterial3D.new()
	iron.vertex_color_use_as_albedo = true
	iron.metallic = 0.7
	iron.roughness = 0.45
	bowl.material_override = iron
	root.add_child(bowl)

	var ember := MeshInstance3D.new()
	ember.mesh = LocalGeometry.dome(0.32, 0.24, 0.32, 6, 12, Color(1.0, 0.42, 0.12, 1.0))
	ember.position = Vector3(0.0, 0.92, 0.0)
	var ember_mat := StandardMaterial3D.new()
	ember_mat.albedo_color = Color(1.0, 0.42, 0.12, 1.0)
	ember_mat.emission_enabled = true
	ember_mat.emission = Color(1.0, 0.44, 0.10, 1.0)
	ember_mat.emission_energy_multiplier = 2.6
	ember.material_override = ember_mat
	ember.visible = bool(spec["lit"])
	root.add_child(ember)

	var light := OmniLight3D.new()
	light.position = Vector3(0.0, 1.3, 0.0)
	light.light_color = Color(1.0, 0.56, 0.20, 1.0)
	light.omni_range = 9.0
	light.light_energy = 1.6 if bool(spec["lit"]) else 0.0
	root.add_child(light)

	if w != null:
		w.call("_attach_interactable",
			root,
			str(spec["id"]),
			"brazier",
			str(spec["name"]),
			"水术 [3] 扑灭生蒸汽 / 火术 [4] 点燃",
			Vector3(1.2, 1.3, 1.2)
		)

	_braziers.append({
		"id": str(spec["id"]),
		"name": str(spec["name"]),
		"pos": spec["pos"] as Vector3,
		"lit": bool(spec["lit"]),
		"ember_mesh": ember,
		"light": light,
		"plume_id": str(spec.get("plume_id", "")),
	})


func load_sample_glb(entry_id: String) -> Node3D:
	var paths: PackedStringArray = PackedStringArray([
		"res://assets/m1_samples/%s.glb" % entry_id,
		"res://assets/spike/%s.glb" % entry_id,
	])
	for res_path: String in paths:
		if ResourceLoader.exists(res_path):
			var res: Resource = ResourceLoader.load(res_path)
			if res is PackedScene:
				var inst: Node = (res as PackedScene).instantiate()
				if inst is Node3D:
					return inst as Node3D
		var abs_path: String = ProjectSettings.globalize_path(res_path)
		if FileAccess.file_exists(abs_path):
			var gltf_doc := GLTFDocument.new()
			var gltf_state := GLTFState.new()
			if gltf_doc.append_from_file(abs_path, gltf_state) == OK:
				var root: Node = gltf_doc.generate_scene(gltf_state)
				if root is Node3D:
					return root as Node3D
				if root != null:
					root.free()
	return null


func build_standalone_npcs_and_creatures() -> void:
	var w: Variant = _world()
	if w == null:
		return
	var npcs: Array[Dictionary] = [
		{"id": "npc_miller_gareth", "name": "水磨坊主加雷斯", "pos": Vector3(-1.4, 0.0, 4.8), "rot_y": 22.0, "color": Color(0.44, 0.34, 0.22, 1.0), "role": "miller"},
		{"id": "npc_harbor_vance", "name": "港务官万斯", "pos": Vector3(-34.0, 1.4, 48.0), "rot_y": -18.0, "color": Color(0.22, 0.34, 0.46, 1.0), "role": "harbor"},
		{"id": "npc_blacksmith_bren", "name": "铜砧铁匠布伦", "pos": Vector3(-31.0, 10.0, -86.0), "rot_y": 35.0, "color": Color(0.46, 0.26, 0.18, 1.0), "role": "blacksmith"},
		{"id": "npc_citadel_warden", "name": "王城守望官", "pos": Vector3(2.4, 21.0, -150.0), "rot_y": 175.0, "color": Color(0.54, 0.44, 0.24, 1.0), "role": "warden"},
	]

	for nspec: Dictionary in npcs:
		var nroot := Node3D.new()
		nroot.name = str(nspec["id"])
		nroot.position = nspec["pos"] as Vector3
		nroot.rotation_degrees = Vector3(0.0, float(nspec["rot_y"]), 0.0)
		w.ecology_root.add_child(nroot)

		var torso := MeshInstance3D.new()
		torso.mesh = LocalGeometry.lathe(0.28, 0.34, 1.45, 12, nspec["color"] as Color)
		torso.position = Vector3(0.0, 0.92, 0.0)
		var mat := StandardMaterial3D.new()
		mat.vertex_color_use_as_albedo = true
		mat.roughness = 0.78
		torso.material_override = mat
		nroot.add_child(torso)

		w.call("_attach_interactable",
			nroot,
			str(nspec["id"]),
			"npc_" + str(nspec["role"]),
			str(nspec["name"]),
			"按 E 交谈",
			Vector3(1.1, 1.9, 1.1)
		)

	var creatures: Array[Dictionary] = [
		{"id": "wolf_mill_edge", "glb": "cfam_wolf_grey_pack", "name": "林缘灰狼 (演武)", "pos": Vector3(11.5, 0.0, -2.5), "rot_y": -115.0, "max_hp": 120.0},
		{"id": "wolf_wilds_alpha", "glb": "cfam_wolf_grey_pack", "name": "荒野苍狼首领", "pos": Vector3(58.0, 2.0, -24.0), "rot_y": 42.0, "max_hp": 150.0},
		{"id": "goblin_scavenger", "glb": "cfam_goblin_camp_scavenger", "name": "营地拾荒哥布林", "pos": Vector3(68.0, 2.0, -20.0), "rot_y": -65.0, "max_hp": 110.0},
	]
	for cspec: Dictionary in creatures:
		var croot := Node3D.new()
		croot.name = str(cspec["id"])
		croot.position = cspec["pos"] as Vector3
		croot.rotation_degrees = Vector3(0.0, float(cspec["rot_y"]), 0.0)
		w.ecology_root.add_child(croot)

		var glb_inst: Node3D = load_sample_glb(str(cspec["glb"]))
		if glb_inst != null:
			glb_inst.scale = Vector3(1.15, 1.15, 1.15)
			croot.add_child(glb_inst)
			w._loaded_glb_count = int(w._loaded_glb_count) + 1
		else:
			var body := MeshInstance3D.new()
			body.mesh = LocalGeometry.prism(Vector3(0.95, 1.0, 1.5), 0.14, Color(0.38, 0.36, 0.33, 1.0), 0.8)
			body.position = Vector3(0.0, 0.5, 0.0)
			croot.add_child(body)

		var eye_mat := StandardMaterial3D.new()
		eye_mat.albedo_color = Color(0.96, 0.78, 0.24, 1.0)
		eye_mat.emission_enabled = true
		eye_mat.emission = Color(0.98, 0.72, 0.18, 1.0)
		eye_mat.emission_energy_multiplier = 0.25
		_night_eye_materials.append(eye_mat)

		w.call("_attach_interactable",
			croot,
			str(cspec["id"]),
			"creature",
			str(cspec["name"]),
			"按 E 侦察 / 左键攻击或施法",
			Vector3(1.3, 1.3, 1.6)
		)

		_fallback_creatures.append({
			"id": str(cspec["id"]),
			"name": str(cspec["name"]),
			"node": croot,
			"base_pos": cspec["pos"] as Vector3,
			"hp": float(cspec["max_hp"]),
			"max_hp": float(cspec["max_hp"]),
			"status": "normal",
			"phase": float(_fallback_creatures.size()) * 1.7,
		})


func cleanup_combat_runtime() -> void:
	if _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop):
		if _combat_ecology_loop.has_signal("player_defense_resolved") and _combat_ecology_loop.is_connected("player_defense_resolved", _on_player_defense_resolved):
			_combat_ecology_loop.disconnect("player_defense_resolved", _on_player_defense_resolved)
		if _combat_ecology_loop.has_signal("loot_dropped") and _combat_ecology_loop.is_connected("loot_dropped", _on_creature_loot_dropped):
			_combat_ecology_loop.disconnect("loot_dropped", _on_creature_loot_dropped)
		if _combat_ecology_loop.has_method("detach_and_cleanup"):
			_combat_ecology_loop.call("detach_and_cleanup")
	_combat_ecology_loop = null
	_using_v04_combat_ecology = false
	_bound_player_for_combat = null
	_ecology_cast_sig_checked = false
	_ecology_cast_origin_first = false
	if is_instance_valid(_hunt):
		_hunt.free()
	_hunt = null
	if _destruction_fire != null and is_instance_valid(_destruction_fire) and _destruction_fire.has_method("clear_runtime"):
		_destruction_fire.call("clear_runtime")
	_destruction_fire = null
	_using_track_b8_destruction = false
	if _effect_routes != null and is_instance_valid(_effect_routes):
		_effect_routes.shutdown()
	if _combat_feedback != null and is_instance_valid(_combat_feedback):
		if _combat_feedback.feedback_dispatched.is_connected(_on_combat_feedback_dispatched):
			_combat_feedback.feedback_dispatched.disconnect(_on_combat_feedback_dispatched)
		if _combat_feedback.elemental_feedback.is_connected(_on_combat_elemental_feedback):
			_combat_feedback.elemental_feedback.disconnect(_on_combat_elemental_feedback)
		if _combat_feedback.has_signal("status_proc_feedback") and _combat_feedback.is_connected("status_proc_feedback", _on_combat_status_proc_feedback):
			_combat_feedback.disconnect("status_proc_feedback", _on_combat_status_proc_feedback)
		_combat_feedback.clear_state()
	_slot1_combo_step = 0
	_slot1_combo_timer = 0.0
	_slot9_bow_drawing = false
	_slot9_bow_draw_s = 0.0
	_slot9_bow_full_hold_s = 0.0
	_slot9_bow_aiming = false
	_bow_draw_feel_active = false
	_last_incoming_hit_report.clear()
	_hero_combat_xp = 0
	_hero_combat_level = 1
	_total_creatures_defeated = 0
	_last_rust_attack_tick = -999999
	_last_rust_attack_total_ticks = 0
	_last_dispatched_feedback.clear()
	_braziers.clear()
	_fallback_creatures.clear()
	_night_eye_materials.clear()
	_unified_statuses.clear()
	_status_dot_accum.clear()
	_last_chemistry_reactions.clear()
	if _status_vfx_presenter != null and is_instance_valid(_status_vfx_presenter):
		_status_vfx_presenter.shutdown()
	_locked_creature_ref.clear()
	_blade_ribbon_timer = 0.0
	_blade_ribbon_active = false
	for slot: Dictionary in _pending_spell_stages:
		slot["active"] = false
		slot["delay_s"] = 0.0
	_pending_spell_stage_count = 0
	_deepwell_boss_session.clear()
	_companion_stances.clear()


# ------------------------------------------------------------------------------
# Unified Service Lifecycle
# ------------------------------------------------------------------------------

func _on_configure(context: WorldContext) -> Error:
	_mode_turn_based = false
	_lock_target_id = ""
	_unified_statuses.clear()
	_status_dot_accum.clear()
	_last_chemistry_reactions.clear()
	_player_physical_state = {
		"temperature_c": 20.0,
		"wetness_01": 0.0,
		"oil_01": 0.0,
		"ignition_c": 220.0,
		"thermal_rate_per_s": 0.08,
		"archetype": "living_actor",
		"matter_class": "organic_flesh",
		"ambient_temp_c": 20.0,
		"delta_t_c": 0.0,
	}
	_equipment_durability = {
		"weapon": 1.0,
		"shield": 1.0,
		"armor": 1.0,
		"tool": 1.0,
		"garment": 1.0,
	}
	_command_seq = 0
	_effect_route_event_seq = 0
	_selected_spell_school = "frost"
	_slot1_combo_step = 0
	_slot1_combo_timer = 0.0
	_slot9_bow_drawing = false
	_slot9_bow_draw_s = 0.0
	_slot9_bow_full_hold_s = 0.0
	_slot9_bow_aiming = false
	_bow_draw_feel_active = false
	_last_incoming_hit_report.clear()
	_hero_combat_xp = 0
	_hero_combat_level = 1
	_total_creatures_defeated = 0
	_last_rust_attack_tick = -999999
	_last_rust_attack_total_ticks = 0
	_deepwell_boss_session.clear()
	_companion_stances.clear()
	_blade_ribbon_timer = 0.0
	_blade_ribbon_active = false
	_init_pending_spell_stage_pool()
	_combat_camera = CombatCameraScript.new()
	_combat_camera.name = "CombatCamera"
	_combat_feedback = CombatFeedbackScript.new()
	_combat_feedback.name = "CombatFeedback"
	_effect_routes = EffectRoutesScript.new()
	_effect_routes.name = "CombatEffectRoutes"
	_status_vfx_presenter = StatusVfxPresenterScript.new()
	_status_vfx_presenter.name = "SeedStatusVfxPresenter"
	_status_vfx_presenter.ensure_schemas_loaded()
	_ensure_status_schemas_indexed()
	if context.world_root != null and is_instance_valid(context.world_root):
		attach_owned_node(_combat_camera, context.world_root)
		attach_owned_node(_combat_feedback, context.world_root)
		attach_owned_node(_effect_routes, context.world_root)
		attach_owned_node(_status_vfx_presenter, context.world_root)
	_wire_combat_feedback_signals()
	return OK


func _on_tick_simulation(_tick: int) -> void:
	if _world() == null and not _unified_statuses.is_empty():
		var dt_tick: float = 1.0 / 20.0
		var expired: Array[String] = []
		for buff_id: String in _unified_statuses.keys():
			var rec: Dictionary = _unified_statuses[buff_id] as Dictionary
			var rem: float = float(rec.get("remaining_s", -1.0))
			if rem > 0.0:
				rem -= dt_tick
				if rem <= 0.0:
					expired.append(buff_id)
				else:
					rec["remaining_s"] = rem
					_unified_statuses[buff_id] = rec
		for buff_id: String in expired:
			_unified_statuses.erase(buff_id)
			_status_dot_accum.erase(buff_id)


func _on_capture_state() -> Dictionary:
	var serial_buffs: Dictionary = {}
	var status_detail: Dictionary = {}
	for sid_v: Variant in _unified_statuses.keys():
		var sid: String = str(sid_v)
		var rec: Dictionary = _unified_statuses[sid] as Dictionary
		var rem_s: float = float(rec.get("remaining_s", -1.0))
		serial_buffs[sid] = -1 if rem_s < 0.0 else maxi(1, int(round(rem_s * 20.0)))
		status_detail[sid] = {
			"remaining_s": -1.0 if rem_s < 0.0 else snappedf(rem_s, 0.05),
			"duration_s": snappedf(float(rec.get("duration_s", rem_s if rem_s > 0.0 else 8.0)), 0.05),
			"stacks": maxi(1, int(rec.get("stacks", 1))),
			"potency": snappedf(float(rec.get("potency", 1.0)), 0.01),
			"source": str(rec.get("source", "combat")),
			"label": str(rec.get("label", sid)),
		}
	var out: Dictionary = {
		"mode_turn_based": _mode_turn_based,
		"lock_target_id": _lock_target_id,
		"active_buffs": serial_buffs,
		"command_seq": _command_seq,
		"player_physical_state": _player_physical_state.duplicate(true),
		"equipment_durability": _equipment_durability.duplicate(true),
	}
	if not status_detail.is_empty():
		out["unified_statuses_detail"] = status_detail
	if _hero_combat_xp > 0 or _hero_combat_level > 1 or _total_creatures_defeated > 0:
		out["combat_progression"] = {
			"hero_combat_xp": _hero_combat_xp,
			"hero_combat_level": _hero_combat_level,
			"total_creatures_defeated": _total_creatures_defeated,
		}
	if not _companion_stances.is_empty():
		out["companion_stances"] = _companion_stances.duplicate(true)
	return out


func _on_restore_state(data: Dictionary) -> Error:
	_mode_turn_based = bool(data.get("mode_turn_based", false))
	_lock_target_id = str(data.get("lock_target_id", ""))
	_unified_statuses.clear()
	_status_dot_accum.clear()
	var saved_detail_v: Variant = data.get("unified_statuses_detail", null)
	if saved_detail_v is Dictionary and not (saved_detail_v as Dictionary).is_empty():
		var saved_detail: Dictionary = saved_detail_v as Dictionary
		for sid_v: Variant in saved_detail.keys():
			var sid: String = str(sid_v)
			var sd: Dictionary = saved_detail[sid_v] as Dictionary
			var rem_s: float = float(sd.get("remaining_s", -1.0))
			var pot: float = float(sd.get("potency", 1.0))
			var src: String = str(sd.get("source", "restore"))
			var lbl: String = str(sd.get("label", ""))
			var stacks: int = maxi(1, int(sd.get("stacks", 1)))
			var ent: Dictionary = _upsert_unified_status(sid, rem_s, pot, src, lbl, Color(0, 0, 0, 0))
			ent["stacks"] = stacks
			ent["duration_s"] = float(sd.get("duration_s", ent.get("duration_s", 8.0)))
			_unified_statuses[sid] = ent
	else:
		var saved_buffs: Dictionary = data.get("active_buffs", {}) as Dictionary
		for sid_v: Variant in saved_buffs.keys():
			var sid: String = str(sid_v)
			var ticks: int = int(saved_buffs[sid_v])
			var dur_s: float = -1.0 if ticks < 0 else float(ticks) / 20.0
			var lbl_fb: String = ("Blade Quenched +%d%%" % _weapon_bonus_pct) if (sid == "blade_quenched" and ticks < 0) else ""
			_upsert_unified_status(sid, dur_s, 1.0, "restore", lbl_fb, Color(0, 0, 0, 0))
	if data.has("player_physical_state") and data["player_physical_state"] is Dictionary:
		_player_physical_state = (data["player_physical_state"] as Dictionary).duplicate(true)
	if data.has("equipment_durability") and data["equipment_durability"] is Dictionary:
		_equipment_durability = (data["equipment_durability"] as Dictionary).duplicate(true)
	var prog_v: Variant = data.get("combat_progression", null)
	if prog_v is Dictionary:
		var pd: Dictionary = prog_v as Dictionary
		_hero_combat_xp = maxi(0, int(pd.get("hero_combat_xp", 0)))
		_hero_combat_level = maxi(1, int(pd.get("hero_combat_level", 1)))
		_total_creatures_defeated = maxi(0, int(pd.get("total_creatures_defeated", 0)))
	else:
		_hero_combat_xp = 0
		_hero_combat_level = 1
		_total_creatures_defeated = 0
	_command_seq = maxi(0, int(data.get("command_seq", 0)))
	_companion_stances = (data.get("companion_stances", {}) as Dictionary).duplicate(true)
	if _combat_ecology_loop != null and is_instance_valid(_combat_ecology_loop) and _combat_ecology_loop.has_method("set_companion_stance"):
		for cid_v: Variant in _companion_stances.keys():
			_combat_ecology_loop.call("set_companion_stance", str(cid_v), str(_companion_stances[cid_v]))
	if _combat_camera != null:
		if _mode_turn_based:
			_combat_camera.enter_tactical_overhead(Vector3.ZERO)
		else:
			_combat_camera.exit_tactical_overhead()
	return OK


func _on_shutdown() -> void:
	cleanup_combat_runtime()
	if _status_vfx_presenter != null and is_instance_valid(_status_vfx_presenter):
		_status_vfx_presenter.shutdown()
		if _status_vfx_presenter.get_parent() == null:
			_status_vfx_presenter.free()
	_status_vfx_presenter = null
	if _effect_routes != null and is_instance_valid(_effect_routes) and _effect_routes.get_parent() == null:
		_effect_routes.free()
	_effect_routes = null
	if _combat_camera != null and is_instance_valid(_combat_camera) and _combat_camera.get_parent() == null:
		_combat_camera.free()
	_combat_camera = null
	if _combat_feedback != null and is_instance_valid(_combat_feedback) and _combat_feedback.get_parent() == null:
		_combat_feedback.free()
	_combat_feedback = null
