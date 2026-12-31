extends Node3D

const Pool = preload("res://scripts/seed_world_asset_pool.gd")
const Sites = preload("res://scripts/seed_local_detail_sites.gd")
const Stamp = preload("res://scripts/seed_local_detail_stamp.gd")
const Composition = preload("res://scripts/seed_wilderness_composition.gd")

const MAX_NATIVE_PATCH_STAMPS := 128
const DEFAULT_WILDERNESS_CHUNK_M := 64.0
const STAMP_META_PATH := "res://data/local_stamps_meta.v1.json"
const STAMP_META_KEYS: Array[String] = ["originM", "axisXZ", "referenceYM", "sockets", "atomicSpec", "metadata"]
const WILDERNESS_ROADSIDE_STAMPS: Array[String] = [
	"c5_bio_rutted_cobble_verge_milestone",
	"c5_bio_mossy_flagstone_terrace_steps",
	"c5_bio_dry_stone_lichen_field_wall",
	"c10_run_broken_checker_pavement",
]
const SUBTERRANEAN_STAMPS: Array[String] = [
	"c10_udk_karst_echo_lotus_basin",
	"c10_udk_ruin_eddy_cobble_shoal",
	"c10_udk_ruin_mirror_still_pool",
	"c10_udk_ruin_vent_cold_fount",
	"c7_dw_rusted_armor_war_causeway",
]

# Deterministic biome-belt stamp pools covering all 13 authored atlas biome belts
# plus canonical MultiBiomeId fallbacks. Every asset ID is backed by local_stamps_v1.json.
const WILDERNESS_BELT_STAMP_POOLS: Dictionary = {
	"red_mesa": [
		"c10_dsv_oasis_clear_stone_fount",
		"c10_dsv_oasis_reed_water_pond",
		"c11_mhb_trk_sickle_scorpion_funnelpit",
		"c10_dsv_bubbling_ash_mud_pot",
		"c10_dsv_sulfur_crystal_fumarole",
		"c8_lnd_sulfur_fumarole_vent",
	],
	"copper_uplands": [
		"c10_dsv_bubbling_ash_mud_pot",
		"c10_dsv_sulfur_crystal_fumarole",
		"c8_lnd_sulfur_fumarole_vent",
		"c10_dsv_oasis_clear_stone_fount",
		"c11_mhb_trk_sickle_scorpion_funnelpit",
		"c10_dsv_oasis_reed_water_pond",
	],
	"snow_divide": [
		"c10_alp_hotspring_steam_pool",
		"c10_alp_sulfur_warm_mud_spring",
		"c9_clu_upflow_frost_fount",
	],
	"white_horn_range": [
		"c10_alp_hotspring_steam_pool",
		"c10_alp_sulfur_warm_mud_spring",
		"c9_clu_upflow_frost_fount",
	],
	"wind_grassland": [
		"c9_clu_upflow_frost_fount",
		"c9_clu_vitrified_lightning_pit",
		"c10_run_broken_checker_pavement",
		"c10_run_cracked_mosaic_court",
	],
	"windscar_prairie": [
		"c9_clu_vitrified_lightning_pit",
		"c9_clu_upflow_frost_fount",
		"c10_run_broken_checker_pavement",
		"c10_run_cracked_mosaic_court",
	],
	"white_horn_foothills": [
		"c9_clu_upflow_frost_fount",
		"c9_clu_vitrified_lightning_pit",
		"c10_alp_sulfur_warm_mud_spring",
		"c10_run_broken_checker_pavement",
	],
	"silverwoods": [
		"c5_bio_brook_stepping_stones_driftwood",
		"c8_lnd_moss_hotspring_pool",
		"c10_run_broken_checker_pavement",
		"c10_run_cracked_mosaic_court",
	],
	"eastmere_woods": [
		"c8_lnd_moss_hotspring_pool",
		"c5_bio_brook_stepping_stones_driftwood",
		"c10_run_cracked_mosaic_court",
		"c10_run_broken_checker_pavement",
	],
	"mist_marsh": [
		"c8_lnd_moss_hotspring_pool",
		"c5_bio_brook_stepping_stones_driftwood",
		"c8_lnd_reed_stranded_shoal",
		"c10_cst_whitesand_conch_bank",
	],
	"alluvial": [
		"c5_bio_brook_stepping_stones_driftwood",
		"c10_run_broken_checker_pavement",
		"c10_run_cracked_mosaic_court",
		"c8_lnd_moss_hotspring_pool",
		"c10_cst_whitesand_conch_bank",
	],
	"windward_meadows": [
		"c10_run_broken_checker_pavement",
		"c10_run_cracked_mosaic_court",
		"c5_bio_brook_stepping_stones_driftwood",
		"c8_lnd_moss_hotspring_pool",
		"c8_lnd_reed_stranded_shoal",
	],
	"eastmere_lowlands": [
		"c10_run_cracked_mosaic_court",
		"c10_run_broken_checker_pavement",
		"c5_bio_brook_stepping_stones_driftwood",
		"c8_lnd_moss_hotspring_pool",
	],
	"coastal_bay": [
		"c10_cst_whitesand_conch_bank",
		"c8_lnd_reed_stranded_shoal",
	],
	"basalt_gorge": [
		"c10_dsv_bubbling_ash_mud_pot",
		"c10_dsv_sulfur_crystal_fumarole",
		"c8_lnd_sulfur_fumarole_vent",
	],
	"terracotta_canyon": [
		"c10_dsv_oasis_clear_stone_fount",
		"c10_dsv_oasis_reed_water_pond",
		"c11_mhb_trk_sickle_scorpion_funnelpit",
		"c10_dsv_bubbling_ash_mud_pot",
	],
	"alpine_snowpeak": [
		"c10_alp_hotspring_steam_pool",
		"c10_alp_sulfur_warm_mud_spring",
		"c9_clu_upflow_frost_fount",
	],
	"highland_steppe": [
		"c9_clu_upflow_frost_fount",
		"c9_clu_vitrified_lightning_pit",
		"c10_run_broken_checker_pavement",
		"c10_run_cracked_mosaic_court",
	],
	"whispering_forest": [
		"c5_bio_brook_stepping_stones_driftwood",
		"c8_lnd_moss_hotspring_pool",
		"c10_run_broken_checker_pavement",
		"c10_run_cracked_mosaic_court",
	],
	"marsh_fen": [
		"c8_lnd_moss_hotspring_pool",
		"c5_bio_brook_stepping_stones_driftwood",
		"c8_lnd_reed_stranded_shoal",
		"c10_cst_whitesand_conch_bank",
	],
	"wildflower_meadow": [
		"c10_run_broken_checker_pavement",
		"c10_run_cracked_mosaic_court",
		"c5_bio_brook_stepping_stones_driftwood",
		"c8_lnd_moss_hotspring_pool",
	],
	"deepwell_subterranean": [
		"c10_udk_karst_echo_lotus_basin",
		"c10_udk_ruin_eddy_cobble_shoal",
		"c10_udk_ruin_mirror_still_pool",
		"c10_udk_ruin_vent_cold_fount",
		"c7_dw_rusted_armor_war_causeway",
	],
}

static var _stamp_meta_cache: Dictionary = {}
static var _stamp_payload_cache: Dictionary = {}

var clearings: Array[Dictionary] = []
var placements: Array[Dictionary] = []
var _pool: Object
var _sites := Sites.new()
var _stamps: Dictionary
var _hydrator: RefCounted
var _seed_value: int
var _patch: Node
var _inputs: Array = []  # VarArray at the native stamp boundary.
var _capital_inputs: Array = []
var _baked := {}
var _wilderness_chunk_nodes: Dictionary = {}
var _wilderness_chunk_records: Dictionary = {}
var _wilderness_chunk_inputs: Dictionary = {}


## Return lightweight metadata for all 24 terrain stamps from local_stamps_meta.v1.json
## (falling back to local_stamps_v1.json while stripping heavy CVOX/stampJson blobs).
static func all_stamp_entries(force_reload: bool = false) -> Dictionary:
	if not force_reload and not _stamp_meta_cache.is_empty():
		return _stamp_meta_cache
	var merged: Dictionary = {}
	if FileAccess.file_exists(STAMP_META_PATH):
		var meta_raw: String = FileAccess.get_file_as_string(STAMP_META_PATH)
		var meta_doc: Variant = JSON.parse_string(meta_raw)
		meta_raw = ""
		if meta_doc is Dictionary and int((meta_doc as Dictionary).get("schemaVersion", 0)) == 1:
			var md := meta_doc as Dictionary
			for bucket_key: String in ["entries", "wildernessEntries"]:
				var bucket: Variant = md.get(bucket_key, {})
				if bucket is Dictionary:
					for k: Variant in (bucket as Dictionary).keys():
						merged[str(k)] = (bucket as Dictionary)[k]
			_stamp_meta_cache = merged
			return _stamp_meta_cache
	if not FileAccess.file_exists(Stamp.PATH):
		return merged
	var raw_text: String = FileAccess.get_file_as_string(Stamp.PATH)
	var doc: Variant = JSON.parse_string(raw_text)
	raw_text = ""
	if not (doc is Dictionary) or int((doc as Dictionary).get("schemaVersion", 0)) != 1:
		return merged
	var d := doc as Dictionary
	for bucket_key: String in ["entries", "wildernessEntries"]:
		var bucket: Variant = d.get(bucket_key, {})
		if bucket is Dictionary:
			for k: Variant in (bucket as Dictionary).keys():
				var entry_v: Variant = (bucket as Dictionary)[k]
				if not (entry_v is Dictionary):
					continue
				var src_entry: Dictionary = entry_v as Dictionary
				var slim_entry: Dictionary = {}
				for mk: String in STAMP_META_KEYS:
					if src_entry.has(mk):
						slim_entry[mk] = src_entry[mk]
				merged[str(k)] = slim_entry
	_stamp_meta_cache = merged
	return _stamp_meta_cache


static func _load_stamp_payloads(asset_ids: Array[String]) -> Dictionary:
	var out: Dictionary = {}
	var missing: Dictionary = {}
	for aid: String in asset_ids:
		if aid.is_empty():
			continue
		if _stamp_payload_cache.has(aid):
			out[aid] = _stamp_payload_cache[aid]
		else:
			missing[aid] = true
	if missing.is_empty() or not FileAccess.file_exists(Stamp.PATH):
		return out
	var raw_text: String = FileAccess.get_file_as_string(Stamp.PATH)
	var doc: Variant = JSON.parse_string(raw_text)
	raw_text = ""
	if not (doc is Dictionary) or int((doc as Dictionary).get("schemaVersion", 0)) != 1:
		return out
	var d := doc as Dictionary
	for bucket_key: String in ["entries", "wildernessEntries"]:
		var bucket: Variant = d.get(bucket_key, {})
		if not (bucket is Dictionary):
			continue
		var bd: Dictionary = bucket as Dictionary
		for aid_v: Variant in missing.keys():
			var aid: String = str(aid_v)
			if bd.has(aid):
				_stamp_payload_cache[aid] = bd[aid]
				out[aid] = bd[aid]
	return out


static func stamp_catalog_count() -> int:
	if not _stamp_meta_cache.is_empty():
		return _stamp_meta_cache.size()
	if FileAccess.file_exists(STAMP_META_PATH):
		return all_stamp_entries().size()
	if not FileAccess.file_exists(Stamp.PATH):
		return 0
	var fh: FileAccess = FileAccess.open(Stamp.PATH, FileAccess.READ)
	if fh != null:
		var head_bytes: PackedByteArray = fh.get_buffer(256)
		fh.close()
		var head_text: String = head_bytes.get_string_from_utf8()
		var re := RegEx.new()
		if re.compile("\"stampCatalogCount\"\\s*:\\s*(\\d+)") == OK:
			var m: RegExMatch = re.search(head_text)
			if m != null:
				return int(m.get_string(1))
	return all_stamp_entries().size()


static func clear_stamp_cache() -> void:
	_stamp_meta_cache.clear()
	_stamp_payload_cache.clear()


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
	_capital_inputs = _inputs.duplicate(false)
	var combined_inputs: Array = _collect_all_patch_inputs()
	if not patch.call("set_stamps", combined_inputs):
		return {"ok": false, "error": "stamp_group_rejected"}
	_patch = patch
	_inputs.clear()
	_stamps.clear()
	return stats()


func release(replacement: Node = null) -> void:
	clear_wilderness_stamps(false)
	_capital_inputs.clear()
	if is_instance_valid(_patch) and _patch != replacement and not _patch.is_queued_for_deletion():
		_patch.call("set_stamps", [])


func stats() -> Dictionary:
	var counts := {"terrain_stamp": 0, "embedded_landmark": 0, "ecology_cluster": 0}
	for row: Dictionary in placements:
		counts[row.mode] += 1
	return {"ok": true, "counts": counts, "placements": placements.duplicate(true)}


func get_wilderness_stamp_summary() -> Dictionary:
	var placed := 0
	var by_belt: Dictionary = {}
	var ids: Dictionary = {}
	for chunk_v: Variant in _wilderness_chunk_records.values():
		for rec: Dictionary in (chunk_v as Array):
			placed += 1
			var belt: String = str(rec.get("belt_id", ""))
			if not belt.is_empty():
				by_belt[belt] = int(by_belt.get(belt, 0)) + 1
			ids[str(rec.get("asset_id", ""))] = true
	return {
		"ok": true,
		"chunk_count": _wilderness_chunk_nodes.size(),
		"placed_count": placed,
		"unique_stamps": ids.keys(),
		"by_belt": by_belt,
		"stamp_catalog_size": stamp_catalog_count(),
	}


## Deterministic biome-aware wilderness terrain stamp planner for any 64 m world chunk
## across all 13 authored biome belts, roadside approaches, waterways, and subterranean zones.
func plan_wilderness_stamps_for_chunk(
	chunk_coord: Vector2i,
	world_seed: int,
	atlas: Dictionary = {},
	sample_ground: Callable = Callable(),
	options: Dictionary = {}
) -> Dictionary:
	var all_stamps: Dictionary = all_stamp_entries()
	var chunk_size_m: float = maxf(float(options.get("chunk_size_m", DEFAULT_WILDERNESS_CHUNK_M)), 16.0)
	var center := (Vector2(chunk_coord) + Vector2(0.5, 0.5)) * chunk_size_m
	var fallback_biome: String = str(options.get("fallback_biome", "wildflower_meadow"))
	var belt_info: Dictionary = Composition.resolve_biome_belt(center, atlas, fallback_biome)
	var belt_id: String = str(options.get("belt_id", belt_info.get("belt_id", "")))
	var biome_id: String = str(options.get("biome_id", belt_info.get("biome_id", fallback_biome)))
	var zone: String = str(options.get("zone", "wilderness"))
	var outside_fn: Callable = options.get("outside_fn", Callable())
	var exclusions: Array = options.get("exclusions", []) as Array
	var allow_capital: bool = bool(options.get("allow_capital_overlap", false))
	var max_stamps: int = clampi(int(options.get("max_stamps", 2)), 1, 4)
	var planned: Array[Dictionary] = []

	if all_stamps.is_empty():
		return {"ok": false, "error": "stamp_catalog_empty", "chunk_coord": chunk_coord,
			"belt_id": belt_id, "biome_id": biome_id, "placements": planned}
	if outside_fn.is_valid() and not bool(outside_fn.call(center)):
		return {"ok": true, "chunk_coord": chunk_coord, "belt_id": belt_id, "biome_id": biome_id,
			"stamp_catalog_size": all_stamps.size(), "placements": planned}
	if not allow_capital and _inside_capital_site(center, atlas, chunk_size_m * 0.5):
		return {"ok": true, "chunk_coord": chunk_coord, "belt_id": belt_id, "biome_id": biome_id,
			"stamp_catalog_size": all_stamps.size(), "placements": planned}

	var mix: int = _chunk_mix(chunk_coord, world_seed)
	var placed_discs: Array[Dictionary] = []

	# Channel 1: Roadside approach stamps along wilderness trunk roads (tangent-aligned).
	var road_hit: Dictionary = _find_nearest_road_in_chunk(center, chunk_size_m * 0.55, atlas)
	var want_road: bool = bool(options.get("force_roadside", false)) or (posmod(mix >> 2, 2) == 0)
	if not road_hit.is_empty() and want_road and planned.size() < max_stamps:
		var road_pool: Array[String] = _available_stamp_ids(WILDERNESS_ROADSIDE_STAMPS, all_stamps)
		if not road_pool.is_empty():
			var road_id: String = road_pool[posmod(mix >> 5, road_pool.size())]
			var stamp_entry: Dictionary = all_stamps[road_id] as Dictionary
			var bounds_m: Vector3 = _stamp_bounds_m(stamp_entry)
			var half_xz := Vector2(bounds_m.x, bounds_m.z) * 0.5
			var radius_m: float = half_xz.length()
			var side_sign: float = -1.0 if ((mix >> 11) & 1) == 0 else 1.0
			var tangent_xz: Vector2 = (road_hit["tangent"] as Vector2) * side_sign
			var out_normal: Vector2 = (road_hit["tangent"] as Vector2).orthogonal() * side_sign
			var shoulder_pos: Vector2 = (road_hit["closest"] as Vector2) + out_normal * (float(road_hit["half_width"]) + minf(half_xz.x, half_xz.y) + 0.45)
			if _point_is_clear_wilderness(shoulder_pos, radius_m, outside_fn, exclusions, placed_discs):
				var bearing: Dictionary = _sample_wilderness_bearing(shoulder_pos, half_xz, stamp_entry, sample_ground, 22.0)
				if bool(bearing.get("ok", false)):
					var slot_id := "wild_road_%d_%d_%s" % [chunk_coord.x, chunk_coord.y, road_id]
					planned.append({
						"asset_id": road_id,
						"slot_id": slot_id,
						"mode": "terrain_stamp",
						"placement_scope": "road_verge",
						"role": str((stamp_entry.get("metadata", {}) as Dictionary).get("role", "roadside_landmark")),
						"belt_id": belt_id,
						"biome_id": biome_id,
						"xz": shoulder_pos,
						"y_m": float(bearing["y"]),
						"slope_deg": float(bearing["slope"]),
						"span_m": float(bearing["span"]),
						"tangent_xz": tangent_xz.normalized(),
						"radius_m": radius_m,
						"bounds_m": [bounds_m.x, bounds_m.y, bounds_m.z],
					})
					placed_discs.append({"xz": shoulder_pos, "radius": radius_m})

	# Channel 2: Biome-belt interior / waterway / subterranean stamps across all 13 belts.
	var want_biome: bool = bool(options.get("force_placement", false)) or (posmod(mix, 3) == 0)
	if want_biome and planned.size() < max_stamps:
		var near_river: bool = _near_atlas_river(center, chunk_size_m * 0.8, atlas)
		var candidates: Array[String] = _candidates_for_wilderness_belt(belt_id, biome_id, zone, near_river, all_stamps)
		if not candidates.is_empty():
			var pick_idx: int = posmod(mix >> 8, candidates.size())
			var picked_id: String = candidates[pick_idx]
			var stamp_entry: Dictionary = all_stamps[picked_id] as Dictionary
			var bounds_m: Vector3 = _stamp_bounds_m(stamp_entry)
			var half_xz := Vector2(bounds_m.x, bounds_m.z) * 0.5
			var radius_m: float = half_xz.length()
			var max_offset: float = maxf(4.0, chunk_size_m * 0.5 - radius_m - 2.0)
			var u_x: float = (float(posmod(mix >> 13, 1000)) / 999.0) * 2.0 - 1.0
			var u_z: float = (float(posmod(mix >> 20, 1000)) / 999.0) * 2.0 - 1.0
			var pt := center + Vector2(u_x * max_offset, u_z * max_offset)
			var road_near: Dictionary = _find_nearest_road_in_chunk(pt, radius_m + 3.0, atlas)
			var clear_road: bool = road_near.is_empty() or pt.distance_to(road_near["closest"] as Vector2) > float(road_near["half_width"]) + radius_m + 2.0
			if clear_road and _point_is_clear_wilderness(pt, radius_m, outside_fn, exclusions, placed_discs):
				var meta: Dictionary = stamp_entry.get("metadata", {}) as Dictionary
				var max_slope: float = float(meta.get("slopeMaxDeg", 25.0)) if meta.get("slopeMaxDeg", null) != null else 25.0
				var bearing: Dictionary = _sample_wilderness_bearing(pt, half_xz, stamp_entry, sample_ground, max_slope)
				if bool(bearing.get("ok", false)):
					var yaw_angle: float = float(posmod(mix >> 4, 360)) * PI / 180.0
					var tangent_xz := Vector2.from_angle(yaw_angle)
					var slot_id := "wild_stamp_%d_%d_%s" % [chunk_coord.x, chunk_coord.y, picked_id]
					planned.append({
						"asset_id": picked_id,
						"slot_id": slot_id,
						"mode": "terrain_stamp",
						"placement_scope": "wilderness",
						"role": str(meta.get("role", "natural_landmark")),
						"belt_id": belt_id,
						"biome_id": biome_id,
						"xz": pt,
						"y_m": float(bearing["y"]),
						"slope_deg": float(bearing["slope"]),
						"span_m": float(bearing["span"]),
						"tangent_xz": tangent_xz,
						"radius_m": radius_m,
						"bounds_m": [bounds_m.x, bounds_m.y, bounds_m.z],
					})
					placed_discs.append({"xz": pt, "radius": radius_m})

	return {
		"ok": true,
		"chunk_coord": chunk_coord,
		"belt_id": belt_id,
		"biome_id": biome_id,
		"stamp_catalog_size": all_stamps.size(),
		"placements": planned,
	}


## Mount planned wilderness terrain stamps for a chunk onto the scene tree and register
## their feathered terrain relief with SeedSurfacePatchNode when provided.
func mount_wilderness_chunk_stamps(
	chunk_coord: Vector2i,
	world_seed: int,
	atlas: Dictionary = {},
	sample_ground: Callable = Callable(),
	patch: Node = null,
	options: Dictionary = {}
) -> Dictionary:
	unmount_wilderness_chunk_stamps(chunk_coord, false)
	var plan: Dictionary = options.get("plan", {}) as Dictionary
	if plan.is_empty():
		plan = plan_wilderness_stamps_for_chunk(chunk_coord, world_seed, atlas, sample_ground, options)
	if not bool(plan.get("ok", false)):
		return plan
	var planned: Array = plan.get("placements", []) as Array
	if planned.is_empty():
		if patch != null and is_instance_valid(patch):
			_sync_patch_stamps(patch)
		return {"ok": true, "chunk_coord": chunk_coord, "mounted": 0,
			"belt_id": str(plan.get("belt_id", "")), "biome_id": str(plan.get("biome_id", "")), "placements": []}

	var needed_ids: Array[String] = []
	for item_v: Variant in planned:
		if item_v is Dictionary:
			var aid: String = str((item_v as Dictionary).get("asset_id", ""))
			if not aid.is_empty() and not needed_ids.has(aid):
				needed_ids.append(aid)
	var stamp_payloads: Dictionary = _load_stamp_payloads(needed_ids)
	var allow_meta_only: bool = bool(options.get("allow_metadata_only", false))
	var holder := Node3D.new()
	holder.name = "WildernessStamps_%d_%d" % [chunk_coord.x, chunk_coord.y]
	holder.set_meta("chunk_coord", chunk_coord)
	holder.set_meta("belt_id", str(plan.get("belt_id", "")))
	holder.set_meta("biome_id", str(plan.get("biome_id", "")))
	add_child(holder)

	var mounted_records: Array[Dictionary] = []
	var chunk_inputs: Array = []
	for item_v: Variant in planned:
		if not (item_v is Dictionary):
			continue
		var item: Dictionary = item_v as Dictionary
		var asset_id: String = str(item.get("asset_id", ""))
		if not stamp_payloads.has(asset_id):
			continue
		var stamp: Dictionary = stamp_payloads[asset_id] as Dictionary
		var axis: Array = stamp.get("axisXZ", [0, 1]) as Array
		var tangent_xz: Vector2 = item.get("tangent_xz", Vector2.DOWN) as Vector2
		var basis := Basis(Vector3.UP, Vector2(float(axis[0]), float(axis[1])).angle() - tangent_xz.angle())
		var xz: Vector2 = item.get("xz", Vector2.ZERO) as Vector2
		var support_y: float = float(item.get("y_m", 0.0))
		var host := Node3D.new()
		host.name = str(item.get("slot_id", asset_id))
		host.transform = Transform3D(basis, Vector3(xz.x, support_y - float(stamp.get("referenceYM", 0.0)), xz.y))
		holder.add_child(host)
		var built: bool = Stamp.build(host, stamp)
		if not built and not allow_meta_only:
			holder.remove_child(host)
			host.free()
			continue
		host.set_meta("asset_id", asset_id)
		host.set_meta("mode", "terrain_stamp")
		host.set_meta("belt_id", str(item.get("belt_id", "")))
		host.set_meta("biome_id", str(item.get("biome_id", "")))
		host.set_meta("placement_scope", str(item.get("placement_scope", "wilderness")))
		host.set_meta("chunk_coord", chunk_coord)
		chunk_inputs.append({
			"origin_xz": xz,
			"tangent_xz": tangent_xz,
			"stamp_json": str(stamp.get("stampJson", "")),
			"layer": 0,
			"priority": 1,
		})
		var rec := item.duplicate(true)
		rec["position"] = host.position
		rec["support_y_m"] = support_y
		rec["geometry_built"] = built
		mounted_records.append(rec)
		var bounds_arr: Array = item.get("bounds_m", [2.0, 2.0, 2.0]) as Array
		clearings.append({
			"id": str(item.get("slot_id", asset_id)),
			"chunk_coord": chunk_coord,
			"archetype": "terrain_stamp",
			"center_xz": xz,
			"radius_m": float(item.get("radius_m", 2.0)),
			"spacing": 0.0,
			"min_y": support_y - 0.5,
			"max_y": support_y + float(bounds_arr[1]),
		})

	if mounted_records.is_empty():
		remove_child(holder)
		holder.free()
	else:
		_wilderness_chunk_nodes[chunk_coord] = holder
		_wilderness_chunk_records[chunk_coord] = mounted_records
		_wilderness_chunk_inputs[chunk_coord] = chunk_inputs

	var target_patch: Node = patch if is_instance_valid(patch) else _patch
	if is_instance_valid(target_patch):
		_patch = target_patch
		_sync_patch_stamps(target_patch)

	return {
		"ok": true,
		"chunk_coord": chunk_coord,
		"belt_id": str(plan.get("belt_id", "")),
		"biome_id": str(plan.get("biome_id", "")),
		"mounted": mounted_records.size(),
		"placements": mounted_records.duplicate(true),
	}


func unmount_wilderness_chunk_stamps(chunk_coord: Vector2i, sync_patch: bool = true) -> void:
	if _wilderness_chunk_nodes.has(chunk_coord):
		var holder: Node = _wilderness_chunk_nodes[chunk_coord] as Node
		if holder != null and is_instance_valid(holder):
			if holder.get_parent() == self:
				remove_child(holder)
			holder.free()
		_wilderness_chunk_nodes.erase(chunk_coord)
	_wilderness_chunk_records.erase(chunk_coord)
	_wilderness_chunk_inputs.erase(chunk_coord)
	var kept: Array[Dictionary] = []
	for c: Dictionary in clearings:
		if c.get("chunk_coord", Vector2i.MAX) != chunk_coord:
			kept.append(c)
	clearings = kept
	if sync_patch and is_instance_valid(_patch):
		_sync_patch_stamps(_patch)


func clear_wilderness_stamps(sync_patch: bool = true) -> void:
	var keys: Array = _wilderness_chunk_nodes.keys()
	for chunk_coord_v: Variant in keys:
		unmount_wilderness_chunk_stamps(chunk_coord_v as Vector2i, false)
	if sync_patch and is_instance_valid(_patch):
		_sync_patch_stamps(_patch)


func _collect_all_patch_inputs() -> Array:
	var out: Array = []
	for item: Variant in _capital_inputs:
		if out.size() >= MAX_NATIVE_PATCH_STAMPS:
			return out
		out.append(item)
	var keys: Array = _wilderness_chunk_inputs.keys()
	keys.sort_custom(func(a: Variant, b: Variant) -> bool:
		var va: Vector2i = a as Vector2i
		var vb: Vector2i = b as Vector2i
		return va.y < vb.y if va.y != vb.y else va.x < vb.x
	)
	for k: Variant in keys:
		for item: Variant in (_wilderness_chunk_inputs[k] as Array):
			if out.size() >= MAX_NATIVE_PATCH_STAMPS:
				return out
			out.append(item)
	return out


func _sync_patch_stamps(patch: Node) -> bool:
	if not is_instance_valid(patch) or not patch.has_method("set_stamps") or patch.is_queued_for_deletion():
		return false
	return bool(patch.call("set_stamps", _collect_all_patch_inputs()))


static func _chunk_mix(cell: Vector2i, seed_value: int) -> int:
	var mix: int = ((cell.x * 73856093) ^ (cell.y * 19349663) ^ (seed_value * 83492791) ^ 0x57A93) & 0x7fffffff
	mix = ((mix ^ (mix >> 15)) * 2246822519) & 0x7fffffff
	return mix


static func _available_stamp_ids(candidates: Array, all_stamps: Dictionary) -> Array[String]:
	var out: Array[String] = []
	for cid_v: Variant in candidates:
		var cid: String = str(cid_v)
		if all_stamps.has(cid):
			out.append(cid)
	return out


static func _candidates_for_wilderness_belt(
	belt_id: String,
	biome_id: String,
	zone: String,
	near_river: bool,
	all_stamps: Dictionary
) -> Array[String]:
	if zone == "underground" or biome_id == "deepwell_subterranean":
		return _available_stamp_ids(SUBTERRANEAN_STAMPS, all_stamps)
	var raw_pool: Array = []
	if not belt_id.is_empty() and WILDERNESS_BELT_STAMP_POOLS.has(belt_id):
		raw_pool = WILDERNESS_BELT_STAMP_POOLS[belt_id] as Array
	elif WILDERNESS_BELT_STAMP_POOLS.has(biome_id):
		raw_pool = WILDERNESS_BELT_STAMP_POOLS[biome_id] as Array
	else:
		raw_pool = WILDERNESS_BELT_STAMP_POOLS["wildflower_meadow"] as Array
	var available: Array[String] = _available_stamp_ids(raw_pool, all_stamps)
	if near_river and available.size() > 1:
		var water_first: Array[String] = []
		for sid: String in available:
			var meta: Dictionary = (all_stamps[sid] as Dictionary).get("metadata", {}) as Dictionary
			var zones: Array = meta.get("zones", []) as Array
			if zones.has("waterway"):
				water_first.append(sid)
		if not water_first.is_empty():
			return water_first
	return available


static func _stamp_bounds_m(stamp: Dictionary) -> Vector3:
	var meta: Dictionary = stamp.get("metadata", {}) as Dictionary
	var b: Variant = meta.get("boundsM", null)
	if b is Array and (b as Array).size() >= 3:
		var ba := b as Array
		return Vector3(maxf(float(ba[0]), 0.5), maxf(float(ba[1]), 0.5), maxf(float(ba[2]), 0.5))
	return Vector3(4.0, 2.0, 4.0)


static func _inside_capital_site(point: Vector2, atlas: Dictionary, pad_m: float) -> bool:
	for site_v: Variant in (atlas.get("sites", []) as Array):
		if not (site_v is Dictionary):
			continue
		var site := site_v as Dictionary
		if str(site.get("kind", "")) != "capital":
			continue
		var center := Vector2(float(site.get("x", 0.0)), float(site.get("z", 0.0)))
		if point.distance_to(center) < float(site.get("radius_m", 220.0)) + pad_m:
			return true
	return false


static func _find_nearest_road_in_chunk(center: Vector2, search_radius_m: float, atlas: Dictionary) -> Dictionary:
	var best: Dictionary = {}
	var best_d: float = search_radius_m
	for road_v: Variant in (atlas.get("roads", []) as Array):
		if not (road_v is Dictionary):
			continue
		var road := road_v as Dictionary
		var pts: Array = road.get("points", []) as Array
		var half_w: float = maxf(float(road.get("width_m", 8.0)) * 0.5, 2.5)
		for i: int in range(1, pts.size()):
			var pa_a: Array = pts[i - 1] as Array
			var pb_a: Array = pts[i] as Array
			var pa := Vector2(float(pa_a[0]), float(pa_a[1]))
			var pb := Vector2(float(pb_a[0]), float(pb_a[1]))
			if pa.distance_squared_to(pb) < 1e-4:
				continue
			var closest: Vector2 = Geometry2D.get_closest_point_to_segment(center, pa, pb)
			var d: float = center.distance_to(closest)
			if d < best_d:
				best_d = d
				best = {
					"road_id": str(road.get("id", "")),
					"closest": closest,
					"tangent": pa.direction_to(pb),
					"half_width": half_w,
					"distance": d,
				}
	return best


static func _near_atlas_river(point: Vector2, reach_m: float, atlas: Dictionary) -> bool:
	for river_v: Variant in (atlas.get("rivers", []) as Array):
		if not (river_v is Dictionary):
			continue
		var river := river_v as Dictionary
		var pts: Array = river.get("points", []) as Array
		var half_w: float = float(river.get("width_m", 24.0)) * 0.5
		for i: int in range(1, pts.size()):
			var pa_a: Array = pts[i - 1] as Array
			var pb_a: Array = pts[i] as Array
			var pa := Vector2(float(pa_a[0]), float(pa_a[1]))
			var pb := Vector2(float(pb_a[0]), float(pb_a[1]))
			var closest: Vector2 = Geometry2D.get_closest_point_to_segment(point, pa, pb)
			if point.distance_to(closest) <= half_w + reach_m:
				return true
	return false


func _point_is_clear_wilderness(
	p: Vector2,
	radius_m: float,
	outside_fn: Callable,
	exclusions: Array,
	placed_discs: Array[Dictionary]
) -> bool:
	if outside_fn.is_valid() and not bool(outside_fn.call(p)):
		return false
	if _overlaps(p, radius_m, 0.0):
		return false
	for disc: Dictionary in placed_discs:
		if p.distance_to(disc["xz"] as Vector2) < radius_m + float(disc["radius"]) + 1.5:
			return false
	for ex_v: Variant in exclusions:
		if ex_v is Dictionary and Composition.hits_footprint(p, radius_m, ex_v as Dictionary):
			return false
	return true


static func _sample_wilderness_bearing(
	p: Vector2,
	half_xz: Vector2,
	stamp: Dictionary,
	sample_ground: Callable,
	max_slope_deg: float
) -> Dictionary:
	if not sample_ground.is_valid():
		return {"ok": true, "y": 0.0, "span": 0.0, "slope": 0.0}
	var lo: float = INF
	var hi: float = -INF
	var probes: Array[Vector2] = [
		Vector2.ZERO,
		Vector2(-half_xz.x, -half_xz.y),
		Vector2(half_xz.x, -half_xz.y),
		Vector2(half_xz.x, half_xz.y),
		Vector2(-half_xz.x, half_xz.y),
	]
	for off: Vector2 in probes:
		var raw: Variant = sample_ground.call(p.x + off.x, p.y + off.y)
		if not (raw is Dictionary):
			return {"ok": false}
		var sample := raw as Dictionary
		if bool(sample.get("pending", false)):
			return {"ok": false, "pending": true}
		if not Composition.dry_site(sample, max_slope_deg, 0.06):
			return {"ok": false}
		var h: float = float(sample.get("height_m", NAN))
		if not is_finite(h):
			return {"ok": false}
		lo = minf(lo, h)
		hi = maxf(hi, h)
	var span: float = hi - lo
	var bounds_m: Vector3 = _stamp_bounds_m(stamp)
	var max_span: float = clampf(bounds_m.y * 0.45, 0.35, 1.35)
	if span > max_span:
		return {"ok": false}
	var slope: float = rad_to_deg(atan2(span, maxf(2.0 * minf(half_xz.x, half_xz.y), 0.5)))
	if slope > max_slope_deg:
		return {"ok": false}
	return {"ok": true, "y": lo, "span": span, "slope": slope}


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
