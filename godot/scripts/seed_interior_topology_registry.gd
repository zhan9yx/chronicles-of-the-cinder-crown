class_name SeedInteriorTopologyRegistry
extends RefCounted
## WP-INT-1: Clean, Data-Driven Extensible Interior Floorplan Topology & Roof Profile Registry.
##
## Loads declarative floorplan topologies, roof profiles, and 14 building archetype mappings
## from `data/worldgen/interior_topologies.v1.json`.
##
## Designed explicitly for zero-monolith extensibility:
##   - Add new floorplans purely in JSON OR at runtime via `register_topology(id, spec)`
##   - Add new roof profiles via `register_roof_profile(id, spec, builder_callable)`
##   - Add new room archetypes via `register_archetype(id, spec)`

const DEFAULT_TOPOLOGIES_REL_PATH: String = "../data/worldgen/interior_topologies.v1.json"
const CRAFT_PROFILES_RES_PATH: String = "res://data/interiors/interior_craft_profiles.v1.json"
const CRAFT_PROFILES_REL_PATH: String = "../data/interiors/interior_craft_profiles.v1.json"
const VOXEL_MODULUS_M: float = 0.0625

var _topologies: Dictionary = {}
var _roof_profiles: Dictionary = {}
var _roof_builders: Dictionary = {}
var _archetypes: Dictionary = {}
var _loaded_path: String = ""
var _last_error: String = ""
var _catalog_meta: Dictionary = {}


func load_default_catalog(json_path_override: String = "") -> bool:
	var target: String = json_path_override
	if target.is_empty():
		target = ProjectSettings.globalize_path("res://").path_join(DEFAULT_TOPOLOGIES_REL_PATH)
	elif target.begins_with("res://") or target.begins_with("user://"):
		target = ProjectSettings.globalize_path(target)

	if not FileAccess.file_exists(target):
		_last_error = "interior_topologies.v1.json not found: %s" % target
		return false

	var raw_text: String = FileAccess.get_file_as_string(target)
	var parsed: Variant = JSON.parse_string(raw_text)
	if not (parsed is Dictionary):
		_last_error = "invalid JSON in %s" % target
		return false

	var doc: Dictionary = parsed as Dictionary
	if int(doc.get("schemaVersion", 0)) != 1 or str(doc.get("contractId", "")) != "seed_interior_topology_v1":
		_last_error = "schemaVersion/contractId mismatch in %s" % target
		return false

	_topologies.clear()
	_roof_profiles.clear()
	_archetypes.clear()
	_catalog_meta = {
		"schemaVersion": int(doc.get("schemaVersion", 1)),
		"contractId": str(doc.get("contractId", "")),
		"voxelModulusM": float(doc.get("voxelModulusM", VOXEL_MODULUS_M)),
		"wallThicknessM": float(doc.get("wallThicknessM", 0.375)),
		"stairRiserM": float(doc.get("stairRiserM", 0.1875)),
		"stairTreadM": float(doc.get("stairTreadM", 0.3125)),
	}

	for raw_t: Variant in (doc.get("topologies", []) as Array):
		if raw_t is Dictionary:
			var td: Dictionary = raw_t as Dictionary
			var tid: String = str(td.get("id", "")).strip_edges()
			if not tid.is_empty():
				_topologies[tid] = td.duplicate(true)

	for raw_r: Variant in (doc.get("roofProfiles", []) as Array):
		if raw_r is Dictionary:
			var rd: Dictionary = raw_r as Dictionary
			var rid: String = str(rd.get("id", "")).strip_edges()
			if not rid.is_empty():
				_roof_profiles[rid] = rd.duplicate(true)

	var arch_dict: Dictionary = doc.get("archetypes", {}) as Dictionary
	for ak: Variant in arch_dict.keys():
		var aid: String = str(ak).strip_edges()
		if not aid.is_empty() and arch_dict[ak] is Dictionary:
			_archetypes[aid] = (arch_dict[ak] as Dictionary).duplicate(true)

	_loaded_path = target
	_last_error = ""
	_load_extra_craft_topologies()
	return _topologies.size() >= 6 and _roof_profiles.size() >= 5 and _archetypes.size() >= 14


func _load_extra_craft_topologies() -> void:
	var candidates: Array[String] = [
		ProjectSettings.globalize_path(CRAFT_PROFILES_RES_PATH),
		ProjectSettings.globalize_path("res://").path_join(CRAFT_PROFILES_REL_PATH),
	]
	for path_s: String in candidates:
		if not FileAccess.file_exists(path_s):
			continue
		var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(path_s))
		if not (parsed is Dictionary):
			return
		var extras: Array = (parsed as Dictionary).get("extraTopologies", []) as Array
		for raw_t: Variant in extras:
			if raw_t is Dictionary:
				var td: Dictionary = raw_t as Dictionary
				var tid: String = str(td.get("id", "")).strip_edges()
				if not tid.is_empty() and not _topologies.has(tid):
					register_topology(tid, td)
		return


## Register a new declarative floorplan topology at runtime (e.g., custom 7th+ topology).
func register_topology(id: String, spec: Dictionary) -> Dictionary:
	var clean_id: String = id.strip_edges()
	if clean_id.is_empty():
		return {"ok": false, "reason": "empty_topology_id"}
	if not (spec.get("defaultDimensionsM", null) is Dictionary):
		return {"ok": false, "reason": "missing_defaultDimensionsM"}
	var zones: Array = spec.get("zones", []) as Array
	if zones.is_empty():
		return {"ok": false, "reason": "missing_zones"}
	var dims: Dictionary = spec["defaultDimensionsM"] as Dictionary
	for k: String in ["width", "depth", "eaveHeight", "ridgeHeight"]:
		if float(dims.get(k, 0.0)) < 2.0:
			return {"ok": false, "reason": "invalid_dimension_%s" % k}
	var copy: Dictionary = spec.duplicate(true)
	copy["id"] = clean_id
	if not copy.has("footprintKind"):
		copy["footprintKind"] = "polygon"
	if not copy.has("defaultRoofProfile"):
		copy["defaultRoofProfile"] = "ExposedBeamDeck"
	if not copy.has("supportedRoofProfiles"):
		copy["supportedRoofProfiles"] = list_roof_profile_ids()
	if not copy.has("openings"):
		copy["openings"] = [
			{"id": "entry_south", "kind": "door", "wallSide": "south", "offsetAlongWall": 0.0, "widthM": 1.375, "heightM": 2.25, "sillY": 0.0, "floorId": 0, "infill": "open", "isEntrance": true}
		]
	_topologies[clean_id] = copy
	return {"ok": true, "id": clean_id, "topology_count": _topologies.size()}


## Register a new roof profile (and optional custom procedural geometry builder callback).
func register_roof_profile(id: String, spec: Dictionary, builder_callable: Callable = Callable()) -> Dictionary:
	var clean_id: String = id.strip_edges()
	if clean_id.is_empty():
		return {"ok": false, "reason": "empty_roof_profile_id"}
	var copy: Dictionary = spec.duplicate(true)
	copy["id"] = clean_id
	if not copy.has("kind"):
		copy["kind"] = "custom" if builder_callable.is_valid() else "exposed_beam_deck"
	if not copy.has("defaultCeilingKit"):
		copy["defaultCeilingKit"] = "int_ceiling_dark_plank_deck"
	if not copy.has("defaultBeamKit"):
		copy["defaultBeamKit"] = "int_timber_structural_beam_oak"
	if not copy.has("params"):
		copy["params"] = {}
	_roof_profiles[clean_id] = copy
	if builder_callable.is_valid():
		_roof_builders[clean_id] = builder_callable
	return {"ok": true, "id": clean_id, "roof_profile_count": _roof_profiles.size()}


func register_archetype(archetype_id: String, spec: Dictionary) -> Dictionary:
	var clean_id: String = archetype_id.strip_edges()
	if clean_id.is_empty():
		return {"ok": false, "reason": "empty_archetype_id"}
	var tid: String = str(spec.get("topologyId", ""))
	if not _topologies.has(tid):
		return {"ok": false, "reason": "unknown_topology_%s" % tid}
	var rid: String = str(spec.get("roofProfileId", ""))
	if not _roof_profiles.has(rid):
		return {"ok": false, "reason": "unknown_roof_profile_%s" % rid}
	_archetypes[clean_id] = spec.duplicate(true)
	return {"ok": true, "id": clean_id, "archetype_count": _archetypes.size()}


func has_topology(id: String) -> bool:
	return _topologies.has(id)


func has_roof_profile(id: String) -> bool:
	return _roof_profiles.has(id)


func has_archetype(id: String) -> bool:
	return _archetypes.has(id)


func get_topology(id: String) -> Dictionary:
	return (_topologies[id] as Dictionary).duplicate(true) if _topologies.has(id) else {}


func get_roof_profile(id: String) -> Dictionary:
	return (_roof_profiles[id] as Dictionary).duplicate(true) if _roof_profiles.has(id) else {}


func get_roof_builder(id: String) -> Callable:
	return _roof_builders[id] as Callable if _roof_builders.has(id) else Callable()


func get_archetype(id: String) -> Dictionary:
	return (_archetypes[id] as Dictionary).duplicate(true) if _archetypes.has(id) else {}


func list_topology_ids() -> Array[String]:
	var out: Array[String] = []
	for k: Variant in _topologies.keys():
		out.append(str(k))
	out.sort()
	return out


func list_roof_profile_ids() -> Array[String]:
	var out: Array[String] = []
	for k: Variant in _roof_profiles.keys():
		out.append(str(k))
	out.sort()
	return out


func list_archetype_ids() -> Array[String]:
	var out: Array[String] = []
	for k: Variant in _archetypes.keys():
		out.append(str(k))
	out.sort()
	return out


func get_last_error() -> String:
	return _last_error


## Resolves either a building archetype ID OR a direct topology ID plus optional overrides
## into one normalized declarative build plan consumed by `SeedInteriorShellKit`.
func resolve_build_plan(archetype_or_topology: String, overrides: Dictionary = {}) -> Dictionary:
	var arch_spec: Dictionary = {}
	var topo_id: String = ""
	var secondary_topo_id: String = ""
	var roof_id: String = ""
	var arch_id: String = ""

	if _archetypes.has(archetype_or_topology):
		arch_id = archetype_or_topology
		arch_spec = get_archetype(arch_id)
		topo_id = str(overrides.get("topologyId", arch_spec.get("topologyId", "CompactSingle")))
		var sec_raw: Variant = overrides.get("secondaryTopologyId", arch_spec.get("secondaryTopologyId", null))
		secondary_topo_id = "" if sec_raw == null else str(sec_raw)
		roof_id = str(overrides.get("roofProfileId", arch_spec.get("roofProfileId", "ExposedBeamDeck")))
	elif _topologies.has(archetype_or_topology):
		topo_id = archetype_or_topology
		var t0: Dictionary = get_topology(topo_id)
		roof_id = str(overrides.get("roofProfileId", t0.get("defaultRoofProfile", "ExposedBeamDeck")))
		var sec_raw2: Variant = overrides.get("secondaryTopologyId", null)
		secondary_topo_id = "" if sec_raw2 == null else str(sec_raw2)
	else:
		topo_id = "CompactSingle"
		roof_id = str(overrides.get("roofProfileId", "ExposedBeamDeck"))

	var topo_spec: Dictionary = get_topology(topo_id)
	var sec_spec: Dictionary = get_topology(secondary_topo_id) if (not secondary_topo_id.is_empty() and _topologies.has(secondary_topo_id)) else {}
	var roof_spec: Dictionary = get_roof_profile(roof_id)

	var dims: Dictionary = (topo_spec.get("defaultDimensionsM", {}) as Dictionary).duplicate(true)
	if arch_spec.has("dimensionsM") and arch_spec["dimensionsM"] is Dictionary:
		for dk: Variant in (arch_spec["dimensionsM"] as Dictionary).keys():
			dims[dk] = (arch_spec["dimensionsM"] as Dictionary)[dk]
	if overrides.has("dimensionsM") and overrides["dimensionsM"] is Dictionary:
		for dk2: Variant in (overrides["dimensionsM"] as Dictionary).keys():
			dims[dk2] = (overrides["dimensionsM"] as Dictionary)[dk2]

	var default_materials: Dictionary = {
		"floor": "int_floor_oak_wide_planks",
		"floorSecondary": "int_floor_slate_soot_flagstone",
		"wall": "int_wall_aged_lime_plaster",
		"wainscot": "int_wainscot_oak_paneled_dado",
		"trim": "int_trim_carved_molding_walnut",
		"ceiling": str(roof_spec.get("defaultCeilingKit", "int_ceiling_dark_plank_deck")),
		"beam": str(roof_spec.get("defaultBeamKit", "int_timber_structural_beam_oak")),
		"hearth": "int_wall_smoked_hearth_brick",
		"hearthTrim": "int_hearth_firebrick_soot_arch",
		"glass": "int_window_leaded_diamond_glass",
		"rug": "int_textile_woven_rug_tapestry",
		"wallTint": [1.0, 1.0, 1.0],
	}
	if arch_spec.has("materials") and arch_spec["materials"] is Dictionary:
		for mk: Variant in (arch_spec["materials"] as Dictionary).keys():
			default_materials[mk] = (arch_spec["materials"] as Dictionary)[mk]
	if overrides.has("materials") and overrides["materials"] is Dictionary:
		for mk2: Variant in (overrides["materials"] as Dictionary).keys():
			default_materials[mk2] = (overrides["materials"] as Dictionary)[mk2]

	# Merge secondary topology features (e.g. SunkenHearthPit + LoftMezzanine!)
	var sunken_pit: Dictionary = (topo_spec.get("sunkenPit", {}) as Dictionary).duplicate(true)
	var mezzanine: Dictionary = (topo_spec.get("mezzanine", {}) as Dictionary).duplicate(true)
	if not sec_spec.is_empty():
		if sunken_pit.is_empty() and sec_spec.has("sunkenPit"):
			sunken_pit = (sec_spec["sunkenPit"] as Dictionary).duplicate(true)
		if mezzanine.is_empty() and sec_spec.has("mezzanine"):
			mezzanine = (sec_spec["mezzanine"] as Dictionary).duplicate(true)

	return {
		"archetypeId": arch_id,
		"topologyId": topo_id,
		"secondaryTopologyId": secondary_topo_id,
		"roofProfileId": roof_id,
		"culture": str(overrides.get("culture", "")).strip_edges().to_lower(),
		"topology": topo_spec,
		"secondaryTopology": sec_spec,
		"roofProfile": roof_spec,
		"dimensionsM": dims,
		"materials": default_materials,
		"hearthKind": str(overrides.get("hearthKind", arch_spec.get("hearthKind", "tavern_hearth"))),
		"lightingMood": str(overrides.get("lightingMood", arch_spec.get("lightingMood", "warm_hearth_cool_window"))),
		"sunkenPit": sunken_pit,
		"mezzanine": mezzanine,
		"wallThicknessM": float(_catalog_meta.get("wallThicknessM", 0.375)),
		"voxelModulusM": float(_catalog_meta.get("voxelModulusM", VOXEL_MODULUS_M)),
		"stairRiserM": float(_catalog_meta.get("stairRiserM", 0.1875)),
		"stairTreadM": float(_catalog_meta.get("stairTreadM", 0.3125)),
	}
