class_name InteractionRay
extends RayCast3D

## Interaction ray with deterministic target priority ordering, UI-focus gating,
## and mandatory character-muzzle line-of-sight verification (M3 Wave 310 Seat 310A).
## Preserves 100% of existing M1/M2 public signals and methods.

signal target_changed(label: String, meta: Dictionary)
signal interacted(meta: Dictionary)
signal interaction_rejected(reason: String, meta: Dictionary)

const DEFAULT_KIND_PRIORITY: Dictionary = {
	"door": 90,
	"mechanism": 90,
	"blacksmith_npc": 80,
	"npc": 80,
	"quest_giver": 80,
	"chest": 70,
	"loot": 70,
	"water_trough": 65,
	"shop_counter": 65,
	"workbench": 60,
	"combat_dummy": 55,
	"generic": 50,
}

@export var max_ancestor_depth: int = 4
@export var max_interact_distance: float = 4.2

var _current_target_id: String = ""
var _current_label: String = ""
var _current_meta: Dictionary = {}
var _ui_focused: bool = false


func _ready() -> void:
	enabled = true
	collide_with_areas = true
	collide_with_bodies = true


func set_ui_focused(focused: bool) -> void:
	_ui_focused = focused


func is_ui_focused() -> bool:
	return _ui_focused


func _physics_process(_delta: float) -> void:
	if not enabled:
		_clear_target_if_needed()
		return

	force_raycast_update()
	if not is_colliding():
		_clear_target_if_needed()
		return

	var collider: Object = get_collider()
	var meta: Dictionary = _extract_interactable_meta(collider)
	if meta.is_empty():
		_clear_target_if_needed()
		return

	var target_id: String = str(meta.get("interactable_id", ""))
	var label: String = _resolve_label(meta)
	if target_id != _current_target_id or label != _current_label:
		_current_target_id = target_id
		_current_label = label
		_current_meta = meta
		target_changed.emit(_current_label, _current_meta.duplicate(true))


func try_interact() -> bool:
	if _ui_focused:
		interaction_rejected.emit("ui_focus_active", _current_meta.duplicate(true))
		return false
	if _current_meta.is_empty():
		return false
	interacted.emit(_current_meta.duplicate(true))
	return true


func get_current_target_label() -> String:
	return _current_label


func get_current_target_meta() -> Dictionary:
	return _current_meta.duplicate(true)


## Deterministic priority + muzzle-origin LOS selection over candidate interactables.
## Candidates are Dictionaries with: interactable_id, interactable_kind, world_position,
## optional explicit priority, optional distance.
## Any candidate occluded between `muzzle_origin` and `world_position` by `blockers` is rejected.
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

	if world_space_state != null and world_space_state is PhysicsDirectSpaceState3D:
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


func _clear_target_if_needed() -> void:
	if _current_target_id.is_empty() and _current_label.is_empty():
		return
	_current_target_id = ""
	_current_label = ""
	_current_meta = {}
	target_changed.emit("", {})


func _extract_interactable_meta(collider: Object) -> Dictionary:
	if collider == null or not (collider is Node):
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
			}
			if cursor is Node3D:
				out["world_position"] = (cursor as Node3D).global_position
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
		_:
			return str(meta.get("interactable_id", "可交互目标"))
