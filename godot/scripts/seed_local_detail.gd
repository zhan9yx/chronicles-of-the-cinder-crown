extends Node3D

const Pool = preload("res://scripts/seed_world_asset_pool.gd")
const Sites = preload("res://scripts/seed_local_detail_sites.gd")
const Stamp = preload("res://scripts/seed_local_detail_stamp.gd")

var clearings: Array[Dictionary] = []
var placements: Array[Dictionary] = []
var _pool: Object
var _sites := Sites.new()
var _stamps: Dictionary
var _hydrator: RefCounted
var _seed_value: int
var _patch: Node
var _inputs: Array = []  # VarArray at the native stamp boundary.
var _baked := {}


func install(plan: Dictionary, world: Node, patch: Node, hydrator: RefCounted, seed_value: int, focus: Vector3) -> Dictionary:
	if not is_instance_valid(world) or not is_instance_valid(patch) or not patch.has_method("set_stamps") \
			or not world.has_method("sample_support_v5") or hydrator == null:
		return {"ok": false, "error": "local_detail_missing_dependency"}
	_pool = Pool.shared()
	if not _pool.status().get("ok", false):
		return _pool.status()
	_seed_value = seed_value
	_hydrator = hydrator
	_stamps = Stamp.entries()
	_sites.configure(plan, world, seed_value, focus)
	# Distinct surveyed uses, with choices made by the native reviewed pool.
	for role in ["roadside_landmark", "road_surface", "field_boundary"]:
		_place({"category": "biome_wonder", "mode": "terrain_stamp", "surface": "road_shoulder",
			"alignment": "road_tangent", "base_profile": "road_verge", "role": role}, _sites.roads)
	_place({"category": "biome_wonder", "mode": "embedded_landmark", "surface": "road_shoulder",
		"alignment": "road_tangent", "base_profile": "road_verge"}, _sites.roads)
	_place({"category": "biome_wonder", "mode": "embedded_landmark", "surface": "ground",
		"alignment": "upright", "base_profile": "rock", "zone": "wilderness"}, _sites.habitats)
	var clump: Array = _sites.habitats
	for category in ["biome_wonder", "flora", "flora"]:
		var rec := _place({"category": category, "mode": "ecology_cluster", "surface": "ground",
			"zone": "wilderness", "alignment": "upright", "base_profile": "root"}, clump)
		if not rec.is_empty():
			clump = clump.filter(func(site: Dictionary) -> bool: return site.zone == rec.zone)
	if placements.is_empty():
		return {"ok": false, "error": "no_compatible_local_detail"}
	if not patch.call("set_stamps", _inputs):
		return {"ok": false, "error": "stamp_group_rejected"}
	_patch = patch
	_inputs.clear()
	_stamps.clear()
	return stats()


func release(replacement: Node = null) -> void:
	if is_instance_valid(_patch) and _patch != replacement and not _patch.is_queued_for_deletion():
		_patch.call("set_stamps", [])


func stats() -> Dictionary:
	var counts := {"terrain_stamp": 0, "embedded_landmark": 0, "ecology_cluster": 0}
	for row: Dictionary in placements:
		counts[row.mode] += 1
	return {"ok": true, "counts": counts, "placements": placements.duplicate(true)}


func _available(row: Dictionary) -> bool:
	var id: String = row.assetId
	if row.reviewStatus != "reviewed" or row.previewOnlyMesh or row.world.rarity == "unique" \
			or (row.category == "biome_wonder" and row.scaleSemantic != "world_scale"):
		return false
	if _pool.world_mesh_route(id, row) != "world_glb":
		return false
	if row.world.integration.mode == "terrain_stamp":
		return _stamps.has(id)
	if _baked.has(id):
		return _baked[id]
	_baked[id] = false
	var meta: Dictionary = _hydrator.get_formal_asset_metadata(id)
	if _pool.bake_rejection(row, meta) != "" or meta.get("category") != row.category \
			or not meta.get("semanticCoverage", {}).get("ok", true) \
			or meta.get("strippedStaticWaterVoxels", 0) != 0 \
			or not meta.get("fluidContainers", []).is_empty() or not meta.get("fluidSources", []).is_empty():
		return false
	_baked[id] = true
	return true


func _place(query: Dictionary, slots: Array) -> Dictionary:
	var rows: Array = _pool.query_candidates(query).filter(_available)
	if rows.is_empty():
		return {}
	var mode: String = query.mode
	for site: Dictionary in slots:
		var p: Vector2 = site.xz
		var edge: String = site.get("edge", "")
		if _sites.blocked(p, 0.0, edge):
			continue
		var climate := _sites.biome_at(p, _pool)
		var local_biome: String = _pool.canonical_biome(site.get("profile", ""))
		climate["habitat_biome"] = local_biome
		var compatible := PackedStringArray()
		var fits := {}
		for row: Dictionary in rows:
			var id: String = row.assetId
			var preferred: Array = row.world.biomes
			if edge.is_empty() and not (climate.biome in preferred or local_biome in preferred \
					or "universal" in preferred or id in site.species):
				continue
			var half := Vector2(row.boundsM[0], row.boundsM[2]) * 0.5
			var radius := half.length()
			var spacing := float(row.world.placement.minSpacingM) if row.world.placement.minSpacingM != null else 0.0
			if _sites.blocked(p, radius, edge) or _overlaps(p, radius, spacing):
				continue
			var axis: Array = _stamps[id].axisXZ if mode == "terrain_stamp" else [0, 1]
			var basis := Basis(Vector3.UP, Vector2(axis[0], axis[1]).angle() - site.tangent.angle())
			var support := _sites.bearing(p, basis, half, mode, row.boundsM[1])
			if support.is_empty():
				continue
			if support.y + row.boundsM[1] > site.get("ceiling", INF):
				continue
			var max_slope: Variant = row.world.placement.slopeMaxDeg
			if max_slope != null and support.slope > float(max_slope):
				continue
			fits[id] = {"basis": basis, "support": support, "radius": radius, "spacing": spacing}
			compatible.append(id)
		if compatible.is_empty():
			continue
		var key: String = mode + "_" + site.id
		query.candidate_ids = compatible
		query.preferred_biome = local_biome if not local_biome.is_empty() else climate.biome
		var picked: Dictionary = _pool.select_candidate(query, _seed_value, key)
		if not fits.has(picked.get("assetId", "")):
			continue
		var record := _mount(key, picked, site, fits[picked.assetId], climate)
		if not record.is_empty():
			return record
	return {}


func _overlaps(p: Vector2, radius: float, spacing: float) -> bool:
	for other: Dictionary in clearings:
		if p.distance_to(other.center_xz) < maxf(radius + other.radius_m, maxf(spacing, other.spacing)):
			return true
	return false


func _mount(key: String, row: Dictionary, site: Dictionary, fit: Dictionary, climate: Dictionary) -> Dictionary:
	var id: String = row.assetId
	var mode: String = row.world.integration.mode
	var p: Vector2 = site.xz
	var y: float = fit.support.y
	var host := Node3D.new()
	host.name = key
	host.transform = Transform3D(fit.basis, Vector3(p.x, y, p.y))
	add_child(host)
	if mode == "terrain_stamp":
		var stamp: Dictionary = _stamps[id]
		host.position.y -= float(stamp.referenceYM)
		if not Stamp.build(host, stamp):
			host.free()
			return {}
		_inputs.append({"origin_xz": p, "tangent_xz": site.tangent, "stamp_json": stamp.stampJson,
			"layer": 0, "priority": 1})
	else:
		var result: Dictionary = _hydrator.hydrate_asset(id, host, Transform3D.IDENTITY,
			{"strict_no_fallback": true, "collision": mode == "embedded_landmark"})
		if not result.get("ok", false) or result.get("entry_id") != id or result.get("hydrated_from") == "fallback":
			host.free()
			return {}
		var bounds: AABB = result.bounds
		var embed := 0.10 if mode == "embedded_landmark" else minf(0.05, bounds.size.y * 0.08)
		host.position.y -= bounds.position.y + embed
	host.set_meta("asset_id", id)
	host.set_meta("mode", mode)
	var rec := {"asset_id": id, "mode": mode, "slot_id": key, "zone": site.get("zone", ""),
		"position": host.position, "tangent_xz": site.tangent, "support_y_m": y,
		"support_span_m": fit.support.span, "climate": climate}
	placements.append(rec)
	clearings.append({"id": key, "archetype": mode, "center_xz": p, "radius_m": fit.radius,
		"spacing": fit.spacing, "min_y": y - 0.5, "max_y": y + float(row.boundsM[1])})
	return rec
