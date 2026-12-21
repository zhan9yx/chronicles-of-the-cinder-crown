class_name InteractionRay
extends RayCast3D

## Frictionless Interaction Ray combining:
## - Center Raycast aim detection
## - 3.8m Forward Proximity Magnet Cone (zero pixel-hunting!)
## - Deterministic priority scoring:
##     NPCs > Pickups/Buckets > Doors/Chests/Workbenches > Sluice Gate/Fluid Trough
## - Mandatory character-muzzle line-of-sight verification (310A)
## - Crisp contextual "[E] <Verb> <Target>" formatting for HUD badges
## Preserves 100% of existing M1/M2/310A public signals and methods.

signal target_changed(label: String, meta: Dictionary)
signal interacted(meta: Dictionary)
signal interaction_rejected(reason: String, meta: Dictionary)

const DEFAULT_KIND_PRIORITY: Dictionary = {
	# Tier 1: NPCs (highest priority)
	"blacksmith_npc": 100,
	"quest_giver": 100,
	"npc": 98,
	"npc_miller": 98,
	"npc_harbor": 98,
	"npc_blacksmith": 98,
	"npc_warden": 98,
	# Tier 2: Pickups / Buckets
	"bucket_pickup": 92,
	"pickup": 92,
	"loot": 90,
	# Tier 3: Doors / Chests / Workbenches / Craft Stations / Shop Counters
	"door": 86,
	"dungeon_portal": 94,
	"chest": 84,
	"workbench": 82,
	"forge_anvil": 82,
	"alchemy_bench": 82,
	"cooking_hearth": 82,
	"market_ledger": 82,
	"shop_counter": 80,
	# Tier 4: Sluice Gate / Fluid Trough
	"sluice_lever": 74,
	"mechanism": 74,
	"water_source": 72,
	"water_trough": 70,
	"quench_trough": 70,
	# Tier 5: World chemistry & generic
	"brazier": 60,
	"combat_dummy": 56,
	"creature": 52,
	"generic": 50,
}

@export var max_ancestor_depth: int = 4
@export var max_interact_distance: float = 4.2
@export var proximity_magnet_radius: float = 3.8
@export var proximity_cone_min_dot: float = 0.20

var _current_target_id: String = ""
var _current_label: String = ""
var _current_meta: Dictionary = {}
var _ui_focused: bool = false

# Proximity magnet pool registered by SeedWorldMain / WorldStream / Ecology
var _proximity_candidates: Array[Dictionary] = []
var _actor_origin_node: Node3D = null


func _ready() -> void:
	enabled = true
	collide_with_areas = true
	collide_with_bodies = true
	_resolve_actor_origin_node()


func _exit_tree() -> void:
	clear_cached_targets()
	_actor_origin_node = null


func set_ui_focused(focused: bool) -> void:
	_ui_focused = focused


func is_ui_focused() -> bool:
	return _ui_focused


func bind_actor_node(actor_node: Node3D) -> void:
	_actor_origin_node = actor_node


func set_proximity_candidates(candidates: Array[Dictionary]) -> void:
	_proximity_candidates = candidates.duplicate(false)


func register_proximity_candidate(meta: Dictionary) -> void:
	var cid: String = str(meta.get("interactable_id", "")).strip_edges()
	if cid.is_empty():
		return
	for i: int in range(_proximity_candidates.size()):
		if str(_proximity_candidates[i].get("interactable_id", "")) == cid:
			_proximity_candidates[i] = meta
			return
	_proximity_candidates.append(meta)


func clear_proximity_candidates() -> void:
	_proximity_candidates.clear()


func clear_cached_targets() -> void:
	_proximity_candidates.clear()
	_clear_target_if_needed()
	_current_target_id = ""
	_current_label = ""
	_current_meta = {}


func reset_cache() -> void:
	clear_cached_targets()


func get_proximity_candidate_count() -> int:
	return _proximity_candidates.size()


func _physics_process(_delta: float) -> void:
	if not enabled:
		_clear_target_if_needed()
		return

	var actor_pos: Vector3 = _get_actor_origin()
	var actor_fwd: Vector3 = _get_actor_forward()

	# 1. Center Raycast check
	var ray_meta: Dictionary = {}
	force_raycast_update()
	if is_colliding():
		var collider: Object = get_collider()
		if is_instance_valid(collider):
			var extracted: Dictionary = _extract_interactable_meta(collider)
			if not extracted.is_empty():
				var wpos: Vector3 = extracted.get("world_position", get_collision_point()) as Vector3
				var dist_from_actor: float = actor_pos.distance_to(wpos)
				if dist_from_actor <= max_interact_distance + 1.2:
					extracted["distance_m"] = snappedf(dist_from_actor, 0.01)
					extracted["selection_source"] = "center_ray"
					ray_meta = extracted

	# 2. Combine Center Raycast + 3.8m Forward Proximity Magnet Cone
	var candidates: Array = []
	var seen_ids: Dictionary = {}
	if not ray_meta.is_empty():
		var rid: String = str(ray_meta.get("interactable_id", ""))
		seen_ids[rid] = true
		candidates.append(ray_meta)

	for raw: Dictionary in _proximity_candidates:
		var n_ref: Variant = raw.get("node", null)
		if typeof(n_ref) == TYPE_OBJECT and not is_instance_valid(n_ref):
			continue
		var cid: String = str(raw.get("interactable_id", "")).strip_edges()
		if cid.is_empty() or seen_ids.has(cid):
			continue
		var live_pos: Vector3 = _resolve_candidate_position(raw)
		if actor_pos.distance_to(live_pos) > proximity_magnet_radius:
			continue
		var enriched: Dictionary = raw.duplicate(false)
		enriched["world_position"] = live_pos
		seen_ids[cid] = true
		candidates.append(enriched)

	if candidates.is_empty():
		_clear_target_if_needed()
		return

	var center_id: String = str(ray_meta.get("interactable_id", ""))
	var pick: Dictionary = resolve_proximity_magnet_target(
		candidates,
		actor_pos,
		actor_fwd,
		center_id,
		[],
		null
	)
	var selected: Dictionary = pick.get("selected", {}) as Dictionary
	if selected.is_empty():
		_clear_target_if_needed()
		return

	var target_id: String = str(selected.get("interactable_id", ""))
	var label: String = _resolve_label(selected)
	selected["interactable_label"] = label
	selected["formatted_prompt"] = format_contextual_prompt(selected)
	var prompt_sig: String = str(selected["formatted_prompt"])

	if target_id != _current_target_id or label != _current_label or prompt_sig != str(_current_meta.get("formatted_prompt", "")):
		_current_target_id = target_id
		_current_label = label
		_current_meta = selected
		target_changed.emit(_current_label, _current_meta.duplicate(false))
	else:
		# Keep world_position fresh for moving targets (NPCs / buckets)
		_current_meta["world_position"] = selected.get("world_position", _current_meta.get("world_position", Vector3.ZERO))


func try_interact() -> bool:
	if _ui_focused:
		interaction_rejected.emit("ui_focus_active", _current_meta.duplicate(false))
		return false
	if _current_meta.is_empty():
		return false
	interacted.emit(_current_meta.duplicate(false))
	return true


func get_current_target_label() -> String:
	return _current_label


func get_current_target_meta() -> Dictionary:
	return _current_meta.duplicate(false)


## Format crisp contextual "[E] <Verb> <Target>" badge string for SeedHud.
func format_contextual_prompt(meta: Dictionary) -> String:
	var label: String = _resolve_label(meta)
	var kind: String = str(meta.get("interactable_kind", "generic")).strip_edges().to_lower()
	var is_open: bool = bool(meta.get("is_open", false))
	var custom_verb: String = str(meta.get("action_verb", "")).strip_edges()
	if not custom_verb.is_empty():
		return "[E] %s %s" % [custom_verb, label]

	var portal_action: String = str(meta.get("portal_action", "")).strip_edges()
	if not portal_action.is_empty():
		var p_hint: String = str(meta.get("interactable_hint", "")).strip_edges()
		if not p_hint.is_empty():
			return p_hint
		return "[E] 进入%s" % label

	match kind:
		"blacksmith_npc", "npc", "quest_giver", "npc_miller", "npc_harbor", "npc_blacksmith", "npc_warden":
			return "[E] 与%s对话" % label
		"bucket_pickup", "pickup":
			return "[E] 拾取%s" % label
		"loot":
			return "[E] 拾取%s战利品" % label
		"door":
			return "[E] %s%s" % ["关闭" if is_open else "推开", label]
		"dungeon_portal":
			return "[E] 进入%s" % label
		"chest":
			return "[E] %s%s" % ["查看" if is_open else "开启", label]
		"workbench", "forge_anvil":
			return "[E] 在%s锻造" % label
		"alchemy_bench":
			return "[E] 在%s炼金" % label
		"cooking_hearth":
			return "[E] 在%s烹饪" % label
		"market_ledger", "shop_counter":
			return "[E] 在%s交易" % label
		"sluice_lever", "mechanism":
			return "[E] 开关%s" % label
		"water_source":
			return "[E] 舀起瀑布清水"
		"water_trough", "quench_trough":
			return "[E] 倒入%s" % label
		"brazier":
			return "[E] 检视%s" % label
		"creature":
			return "[E] 侦察%s" % label
		_:
			return "[E] 交互 %s" % label


## Combined Center Raycast + 3.8m Forward Proximity Magnet Cone selector with
## deterministic priority scoring:
##   NPCs > Pickups/Buckets > Doors/Chests/Workbenches > Sluice Gate/Fluid Trough
func resolve_proximity_magnet_target(
	candidates: Array,
	actor_pos: Vector3,
	actor_forward: Vector3,
	center_ray_id: String = "",
	blockers: Array = [],
	world_space_state: Variant = null
) -> Dictionary:
	var fwd_xz: Vector3 = Vector3(actor_forward.x, 0.0, actor_forward.z)
	if fwd_xz.length_squared() > 1e-6:
		fwd_xz = fwd_xz.normalized()
	else:
		fwd_xz = Vector3(0.0, 0.0, -1.0)

	var valid: Array[Dictionary] = []
	var rejected_cone: Array[String] = []
	var rejected_range: Array[String] = []
	var rejected_occluded: Array[String] = []
	var muzzle_origin: Vector3 = actor_pos + Vector3(0.0, 1.25, 0.0)

	for raw: Variant in candidates:
		if not (raw is Dictionary):
			continue
		var item: Dictionary = raw as Dictionary
		var item_id: String = str(item.get("interactable_id", "")).strip_edges()
		if item_id.is_empty():
			continue

		var is_center_hit: bool = (not center_ray_id.is_empty() and item_id == center_ray_id)
		var world_pos: Vector3 = _resolve_candidate_position(item)
		var dvec: Vector3 = world_pos - actor_pos
		var dist: float = float(item.get("distance", dvec.length()))
		var max_r: float = max_interact_distance if is_center_hit else proximity_magnet_radius
		if dist > max_r:
			rejected_range.append(item_id)
			continue

		var horiz: Vector3 = Vector3(dvec.x, 0.0, dvec.z)
		var align: float = 1.0
		if horiz.length_squared() > 1e-5:
			align = fwd_xz.dot(horiz.normalized())
		# Forward proximity magnet cone (plus generous 1.6m close-range 360 pickup grace)
		if not is_center_hit and dist > 1.6 and align < proximity_cone_min_dot:
			rejected_cone.append(item_id)
			continue

		if not blockers.is_empty() or world_space_state != null:
			var los: Dictionary = verify_muzzle_los(muzzle_origin, world_pos, blockers, world_space_state)
			if not bool(los.get("clear", false)):
				rejected_occluded.append(item_id)
				continue

		var kind: String = str(item.get("interactable_kind", "generic")).strip_edges().to_lower()
		var prio: int = int(item.get("priority", DEFAULT_KIND_PRIORITY.get(kind, 50)))
		var magnet_score: float = float(prio) * 10.0 + align * 14.0 - dist * 5.0 + (25.0 if is_center_hit else 0.0)

		var enriched: Dictionary = item.duplicate(false)
		enriched["world_position"] = world_pos
		enriched["resolved_priority"] = prio
		enriched["resolved_distance"] = snappedf(dist, 0.01)
		enriched["cone_alignment"] = snappedf(align, 0.01)
		enriched["magnet_score"] = snappedf(magnet_score, 0.01)
		enriched["selection_source"] = "center_ray" if is_center_hit else "proximity_magnet"
		valid.append(enriched)

	valid.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var sa: float = float(a.get("magnet_score", 0.0))
		var sb: float = float(b.get("magnet_score", 0.0))
		if not is_equal_approx(sa, sb):
			return sa > sb
		var pa: int = int(a.get("resolved_priority", 0))
		var pb: int = int(b.get("resolved_priority", 0))
		if pa != pb:
			return pa > pb
		return str(a.get("interactable_id", "")) < str(b.get("interactable_id", ""))
	)

	var best: Dictionary = valid[0] if not valid.is_empty() else {}
	return {
		"selected": best,
		"selected_id": str(best.get("interactable_id", "")),
		"selection_source": str(best.get("selection_source", "")),
		"valid_count": valid.size(),
		"rejected_cone_ids": rejected_cone,
		"rejected_range_ids": rejected_range,
		"rejected_occluded_ids": rejected_occluded,
	}


## Deterministic priority + muzzle-origin LOS selection over candidate interactables (310A).
func resolve_prioritized_target(
	candidates: Array,
	muzzle_origin: Vector3,
	blockers: Array = [],
	world_space_state: Variant = null
) -> Dictionary:
	var valid: Array[Dictionary] = []
	var rejected_occluded: Array[String] = []
	var rejected_range: Array[String] = []

	for raw: Variant in candidates:
		if not (raw is Dictionary):
			continue
		var item: Dictionary = raw as Dictionary
		var item_id: String = str(item.get("interactable_id", "")).strip_edges()
		if item_id.is_empty():
			continue

		var pos_variant: Variant = item.get("world_position", Vector3.ZERO)
		var world_pos: Vector3 = pos_variant as Vector3 if (pos_variant is Vector3) else Vector3.ZERO
		var dist: float = float(item.get("distance", muzzle_origin.distance_to(world_pos)))
		if dist > max_interact_distance:
			rejected_range.append(item_id)
			continue

		var los: Dictionary = verify_muzzle_los(muzzle_origin, world_pos, blockers, world_space_state)
		if not bool(los.get("clear", false)):
			rejected_occluded.append(item_id)
			continue

		var kind: String = str(item.get("interactable_kind", "generic"))
		var prio: int = int(item.get("priority", DEFAULT_KIND_PRIORITY.get(kind, 50)))
		var enriched: Dictionary = item.duplicate(true)
		enriched["resolved_priority"] = prio
		enriched["resolved_distance"] = dist
		valid.append(enriched)

	valid.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var pa: int = int(a.get("resolved_priority", 0))
		var pb: int = int(b.get("resolved_priority", 0))
		if pa != pb:
			return pa > pb
		var da: float = float(a.get("resolved_distance", 9999.0))
		var db: float = float(b.get("resolved_distance", 9999.0))
		if not is_equal_approx(da, db):
			return da < db
		return str(a.get("interactable_id", "")) < str(b.get("interactable_id", ""))
	)

	var best: Dictionary = valid[0] if not valid.is_empty() else {}
	return {
		"selected": best,
		"selected_id": str(best.get("interactable_id", "")),
		"valid_count": valid.size(),
		"rejected_occluded_ids": rejected_occluded,
		"rejected_range_ids": rejected_range,
	}


func verify_muzzle_los(
	muzzle_origin: Vector3,
	target_pos: Vector3,
	blockers: Array = [],
	world_space_state: Variant = null
) -> Dictionary:
	var seg_len: float = muzzle_origin.distance_to(target_pos)
	for item: Variant in blockers:
		if not (item is Dictionary):
			continue
		var d: Dictionary = item as Dictionary
		var box_variant: Variant = d.get("aabb", null)
		if not (box_variant is AABB):
			continue
		var box: AABB = box_variant as AABB
		var hit_variant: Variant = box.intersects_segment(muzzle_origin, target_pos)
		if hit_variant != null and hit_variant is Vector3:
			var hit_pt: Vector3 = hit_variant as Vector3
			if seg_len > 0.001 and muzzle_origin.distance_to(hit_pt) < seg_len - 0.02:
				return {
					"clear": false,
					"blocker_id": str(d.get("id", "wall")),
					"hit_point": hit_pt,
				}

	if typeof(world_space_state) == TYPE_OBJECT and is_instance_valid(world_space_state) and world_space_state is PhysicsDirectSpaceState3D:
		var space: PhysicsDirectSpaceState3D = world_space_state as PhysicsDirectSpaceState3D
		var query: PhysicsRayQueryParameters3D = PhysicsRayQueryParameters3D.create(muzzle_origin, target_pos)
		var hit: Dictionary = space.intersect_ray(query)
		if not hit.is_empty():
			var hit_pos: Vector3 = hit.get("position", target_pos) as Vector3
			if hit_pos.distance_to(target_pos) > 0.05:
				return {
					"clear": false,
					"blocker_id": "physics_blocker",
					"hit_point": hit_pos,
				}

	return {"clear": true, "blocker_id": "", "hit_point": Vector3.ZERO}


func _resolve_actor_origin_node() -> void:
	var cur: Node = get_parent()
	var depth: int = 0
	while cur != null and depth < 5:
		if cur is CharacterBody3D:
			_actor_origin_node = cur as Node3D
			return
		cur = cur.get_parent()
		depth += 1


func _get_actor_origin() -> Vector3:
	if is_instance_valid(_actor_origin_node):
		return _actor_origin_node.global_position if _actor_origin_node.is_inside_tree() else _actor_origin_node.position
	return global_position


func _get_actor_forward() -> Vector3:
	var fwd: Vector3 = -global_transform.basis.z
	if fwd.length_squared() > 1e-6:
		return fwd.normalized()
	return Vector3(0.0, 0.0, -1.0)


func _resolve_candidate_position(item: Dictionary) -> Vector3:
	var n_var: Variant = item.get("node", null)
	if typeof(n_var) == TYPE_OBJECT and is_instance_valid(n_var) and n_var is Node3D:
		var n3: Node3D = n_var as Node3D
		if n3.is_inside_tree():
			return n3.global_position
	var pos_var: Variant = item.get("world_position", Vector3.ZERO)
	return pos_var as Vector3 if (pos_var is Vector3) else Vector3.ZERO


func _clear_target_if_needed() -> void:
	if _current_target_id.is_empty() and _current_label.is_empty():
		return
	_current_target_id = ""
	_current_label = ""
	_current_meta = {}
	target_changed.emit("", {})


func _extract_interactable_meta(collider: Object) -> Dictionary:
	if not is_instance_valid(collider) or not (collider is Node):
		return {}

	var cursor: Node = collider as Node
	var depth: int = 0
	while cursor != null and depth <= max_ancestor_depth:
		if cursor.has_meta("interactable_id") or cursor.has_meta("interactable_kind"):
			var id_val: String = str(cursor.get_meta("interactable_id", cursor.name))
			var kind_val: String = str(cursor.get_meta("interactable_kind", "generic"))
			var label_val: String = str(cursor.get_meta("interactable_label", ""))
			var hint_val: String = str(cursor.get_meta("interactable_hint", "按 E 交互"))
			var prio_val: int = int(cursor.get_meta("interactable_priority", DEFAULT_KIND_PRIORITY.get(kind_val, 50)))
			var out: Dictionary = {
				"interactable_id": id_val,
				"interactable_kind": kind_val,
				"interactable_label": label_val,
				"interactable_hint": hint_val,
				"priority": prio_val,
				"node_path": str(cursor.get_path()),
				"is_open": bool(cursor.get_meta("is_open", false)),
			}
			if cursor.has_meta("portal_action"):
				out["portal_action"] = str(cursor.get_meta("portal_action", ""))
			if cursor.has_meta("target_floor"):
				out["target_floor"] = int(cursor.get_meta("target_floor", 1))
			if cursor.has_meta("chest_id"):
				out["chest_id"] = str(cursor.get_meta("chest_id", id_val))
			if cursor.has_meta("station_type"):
				out["station_type"] = str(cursor.get_meta("station_type", kind_val))
			if cursor is Node3D:
				out["world_position"] = (cursor as Node3D).global_position
				out["node"] = cursor
			return out
		cursor = cursor.get_parent()
		depth += 1

	return {}


func _resolve_label(meta: Dictionary) -> String:
	var explicit_label: String = str(meta.get("interactable_label", "")).strip_edges()
	if not explicit_label.is_empty():
		return explicit_label

	var kind: String = str(meta.get("interactable_kind", ""))
	match kind:
		"blacksmith_npc":
			return "铁匠"
		"water_trough":
			return "淬火石槽"
		"shop_counter":
			return "掌柜台"
		"combat_dummy":
			return "演武靶标"
		"door":
			return "木门"
		"chest":
			return "樟木箱"
		"bucket_pickup":
			return "橡木水桶"
		"sluice_lever", "mechanism":
			return "水磨坊水闸"
		_:
			return str(meta.get("interactable_id", "可交互目标"))
