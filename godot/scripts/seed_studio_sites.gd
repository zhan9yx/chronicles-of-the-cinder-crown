extends RefCounted

## Use live hosts only. A suppressed parcel, unloaded building or dungeon never
## grants mirror access. Building uses are data, not substrings of asset names.
const Pool := preload("res://scripts/seed_world_asset_pool.gd")
const STARTER_PRESETS := {
	"harbor": "harbor_mariner", "pilgrim": "royal_morningstar", "caravan": "steppe_deel_a",
}

var sites: Array[Dictionary] = []
var current := ""
var _last_position := Vector3.INF


func bind(stream: Node, camp: Vector3) -> void:
	sites.clear()
	current = ""
	_last_position = Vector3.INF
	if camp.is_finite():
		sites.append({"kind": "camp", "pos": camp, "extent": Vector2(7.0, 7.0), "angle": 0.0})
	if not is_instance_valid(stream) or not stream.has_method("get_pilot_buildings_v5"):
		return
	var pool := Pool.shared()
	for record: Dictionary in stream.get_pilot_buildings_v5():
		var row := pool.get_entry(record.entry_id)
		if row.get("reviewStatus") != "reviewed" or row.get("category") != "building":
			continue
		var role: String = row.world.role
		if role not in ["dwelling", "inn"] or not is_instance_valid(record.get("node")):
			continue
		var size: Array = row.boundsM
		var pos: Vector3 = record.pos
		pos.y = record.floor_y_m
		sites.append({"kind": "inn" if role == "inn" else "residence", "pos": pos,
			"extent": Vector2(size[0], size[2]) * 0.5, "angle": deg_to_rad(record.rot_deg),
			"host": weakref(record.node)})


func locate(position: Vector3) -> String:
	for site: Dictionary in sites:
		if site.has("host") and not is_instance_valid(site.host.get_ref()):
			continue
		var offset: Vector3 = position - (site.pos as Vector3)
		if absf(offset.y) > 3.0:
			continue
		var local := Vector2(offset.x, offset.z).rotated(site.angle).abs()
		if local.x <= site.extent.x and local.y <= site.extent.y:
			return site.kind
	return ""


func entered(position: Vector3) -> bool:
	if position.distance_squared_to(_last_position) < 0.25:
		return false
	_last_position = position
	var before := current
	current = locate(position)
	return not current.is_empty() and current != before


static var _race_cache := {}


static func resolve_race(id: String) -> Dictionary:
	if _race_cache.has(id):
		return _race_cache[id].duplicate()
	var label: String = AppearanceDraftController.RACE_LABELS_ZH.get(id, "")
	if label.is_empty():
		return {}
	var defaults := AppearanceDraftController.new().build_default_recipe_for_race(id)
	_race_cache[id] = {"id": id, "entry_id": id, "name_zh": label, "label": label, "name_en": id,
		"family_id": "humanoid", "archetype": defaults.bodyProfile.archetype,
		"eye_scale": defaults.heightScale}
	return _race_cache[id].duplicate()
