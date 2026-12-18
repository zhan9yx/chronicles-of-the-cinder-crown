class_name InteractionRay
extends RayCast3D

signal target_changed(label: String, meta: Dictionary)
signal interacted(meta: Dictionary)

@export var max_ancestor_depth: int = 4

var _current_target_id: String = ""
var _current_label: String = ""
var _current_meta: Dictionary = {}


func _ready() -> void:
	enabled = true
	collide_with_areas = true
	collide_with_bodies = true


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
	if _current_meta.is_empty():
		return false
	interacted.emit(_current_meta.duplicate(true))
	return true


func get_current_target_label() -> String:
	return _current_label


func get_current_target_meta() -> Dictionary:
	return _current_meta.duplicate(true)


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
			var out: Dictionary = {
				"interactable_id": id_val,
				"interactable_kind": kind_val,
				"interactable_label": label_val,
				"interactable_hint": hint_val,
				"node_path": str(cursor.get_path())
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
		_:
			return str(meta.get("interactable_id", "可交互目标"))
