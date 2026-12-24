extends RefCounted

const PATH := "res://data/round5_habitat.json"


static func _data() -> Dictionary:
	var data: Variant = JSON.parse_string(FileAccess.get_file_as_string(PATH))
	if data is Dictionary and data.get("schemaVersion") == 1:
		return data
	return {}


## Fit from the packaged GLB sidecar. Curated names or authored envelopes alone
## cannot admit an unbaked, incomplete or differently routed asset to the scene.
static func catalog(hydrator: RefCounted) -> Dictionary:
	var result := {"entries": {}, "missing": PackedStringArray()}
	if hydrator == null or not hydrator.has_method("get_formal_asset_glb_path"):
		return result
	for row: Dictionary in _data().get("entries", []):
		var id: String = row.id
		if hydrator.has_method("get_registry_entry"):
			var descriptor: Dictionary = hydrator.call("get_registry_entry", id)
			if descriptor.get("worldBakeRoute", "world_glb") != "world_glb":
				continue
		var path: String = hydrator.call("get_formal_asset_glb_path", id)
		var meta_path := path.get_basename() + ".meta.json"
		if path.is_empty() or not FileAccess.file_exists(meta_path):
			result.missing.append(id)
			continue
		var meta: Variant = JSON.parse_string(FileAccess.get_file_as_string(meta_path))
		if not meta is Dictionary or meta.get("entryId") != id or meta.get("packId") != row.packId \
				or meta.get("category") != row.category or not meta.get("semanticCoverage", {}).get("ok", false) \
				or not meta.get("fluidContainers", []).is_empty() or not meta.get("fluidSources", []).is_empty() \
				or not meta.get("hydroRotors", []).is_empty() or not meta.get("clothParts", []).is_empty() \
				or int(meta.get("strippedStaticWaterVoxels", 0)) != 0:
			result.missing.append(id)
			continue
		var bounds: Dictionary = meta.get("bounds", {})
		var lo: Dictionary = bounds.get("min", {})
		var hi: Dictionary = bounds.get("max", {})
		var bottom := Vector3(lo.get("x", NAN), lo.get("y", NAN), lo.get("z", NAN))
		var top := Vector3(hi.get("x", NAN), hi.get("y", NAN), hi.get("z", NAN))
		var size := top - bottom
		var lods: Array = meta.get("lods", [])
		if not bottom.is_finite() or not top.is_finite() or size.x <= 0.0 or size.y <= 0.0 or size.z <= 0.0 \
				or lods.size() != 3:
			result.missing.append(id)
			continue
		var vertices: Array = lods.map(func(lod: Dictionary) -> int: return int(lod.get("vertexCount", 0)))
		if not (vertices[0] > vertices[1] and vertices[1] > vertices[2] and vertices[2] > 0):
			result.missing.append(id)
			continue
		var entry := row.duplicate()
		entry.boundsM = [size.x, size.y, size.z]
		entry.minY = bottom.y
		entry.lodVertices = vertices
		entry.rect = Rect2(Vector2(bottom.x, bottom.z), Vector2(size.x, size.z))
		entry.round5 = true
		result.entries[id] = entry
	return result


## Planting plans belong to the native habitat sampler. Keep the canonical
## world and terrain plan byte-for-byte stable for existing saves.
static func with_native_communities(plan_json: String) -> String:
	var plan: Variant = JSON.parse_string(plan_json)
	if not plan is Dictionary or not plan.get("habitatZones") is Array:
		return plan_json
	var additions: Array = _data().get("nativeCommunities", {}).get(plan.get("regionId", ""), [])
	if additions.is_empty():
		return plan_json
	var by_id: Dictionary = {}
	for zone: Dictionary in plan.habitatZones:
		by_id[zone.id] = true
	for zone: Dictionary in additions:
		if not by_id.has(zone.id):
			plan.habitatZones.append(zone)
	return JSON.stringify(plan)
