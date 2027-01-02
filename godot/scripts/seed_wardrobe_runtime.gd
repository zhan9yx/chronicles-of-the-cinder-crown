class_name SeedWardrobeRuntime
extends RefCounted

## Phase 1 + M3-01 4-layer matrix records fit & per-bone transforms for every race
## and wearable. The runtime bake proves which authored multi-bone segments can be
## mounted across all 7 slots with concentric layer clearance and safe body occlusion.
const SLIM_INDEX_PATH := "res://data/wardrobe_index_slim.v1.json"
const MATRIX_PATH := "res://data/wardrobe_index_v1.json"
const BAKE_PATH := "res://data/wardrobe_runtime_v1.json"
const Fitter := preload("res://scripts/wearable_fitter.gd")
const MotionVerdicts := preload("res://scripts/wardrobe_motion/seed_wardrobe_motion_verdicts.gd")
const MotionDriver := preload("res://scripts/wardrobe_motion/seed_wardrobe_motion_driver.gd")
const V7_STYLE_ID := "teardown_v7_option3"
const V7_HAND_PITCH_M := 0.015625
const AASIMAR := "c2_rc_race_dawn_aasimar"
const HALO_NODE := "R6AasimarHalo"
const MAX_BAKE_BYTES := 32 * 1024 * 1024
const MAX_CACHED_VISUALS := 256
const MAX_CACHED_PART_TEMPLATES := 512
const STUDIO_SLOTS: Array[String] = ["headwear_hat", "face_accessory", "upper_outfit",
	"lower_outfit", "waist_ornament", "cloak_backpiece", "footwear_shoes"]
const V7_STUDIO_SLOTS_8: Array[String] = ["headwear_hat", "face_accessory", "upper_outfit",
	"lower_outfit", "waist_ornament", "cloak_backpiece", "footwear_shoes", "gloves"]
const V7_CGRIP_GLOVE_CATALOG: Dictionary = {
	"glove_fingerless_travel_leather": {
		"name_zh": "行旅露指皮手套", "primary": "#6b472b", "secondary": "#402a1a",
		"roughness": 0.68, "metallic": 0.05, "fingerless": true, "cuff_rows": 2,
		"cultures": ["freeport", "steppe_nomad", "emerald_bough", "morningstar"],
	},
	"glove_wool_lined_frost_mitts": {
		"name_zh": "雪原绒里厚手套", "primary": "#5b514a", "secondary": "#d8d1c5",
		"roughness": 0.84, "metallic": 0.0, "fingerless": false, "cuff_rows": 3,
		"cultures": ["ironthorn", "steppe_nomad", "copperanvil"],
	},
	"glove_silk_ceremonial_dress_gloves": {
		"name_zh": "礼仪丝绸长手套", "primary": "#dfd5c3", "secondary": "#c9a452",
		"roughness": 0.52, "metallic": 0.12, "fingerless": false, "cuff_rows": 3,
		"cultures": ["morningstar", "freeport", "astral_high_elf"],
	},
	"glove_ranger_archery_bracer_gloves": {
		"name_zh": "游侠挽弓护手", "primary": "#3f593b", "secondary": "#6d482b",
		"roughness": 0.66, "metallic": 0.08, "fingerless": true, "cuff_rows": 3,
		"cultures": ["emerald_bough", "steppe_nomad", "freeport"],
	},
	"glove_forged_iron_vanguard_gauntlets": {
		"name_zh": "精铁先锋手铠", "primary": "#646c75", "secondary": "#3b2c23",
		"roughness": 0.32, "metallic": 0.82, "fingerless": false, "cuff_rows": 3,
		"cultures": ["morningstar", "ironthorn", "copperanvil"],
	},
	"glove_gilded_paladin_plate_gauntlets": {
		"name_zh": "鎏金圣骑板甲护手", "primary": "#b8bfc9", "secondary": "#d1a345",
		"roughness": 0.26, "metallic": 0.88, "fingerless": false, "cuff_rows": 3,
		"cultures": ["morningstar", "dawn_aasimar"],
	},
	"glove_arcane_runethread_caster_wraps": {
		"name_zh": "奥术符纹施法手套", "primary": "#33476b", "secondary": "#63c8d4",
		"roughness": 0.56, "metallic": 0.18, "fingerless": true, "cuff_rows": 2,
		"cultures": ["freeport", "mistfen", "morningstar"],
	},
	"glove_brass_riveted_smithing_gauntlets": {
		"name_zh": "黄铜铆钉铁匠护手", "primary": "#5a3d2b", "secondary": "#c08d3e",
		"roughness": 0.58, "metallic": 0.42, "fingerless": false, "cuff_rows": 3,
		"cultures": ["copperanvil", "freeport", "ironthorn"],
	},
}
const ALWAYS_VISIBLE_REGIONS: Array[String] = ["HEAD", "NECK", "HAND_L", "HAND_R"]
const LAYER_CLEARANCE_M: Dictionary = {
	1: 0.008, # base
	2: 0.018, # mid
	3: 0.032, # outer
	4: 0.052, # armor / cloak
}
const BONE_TO_BODY_REGION: Dictionary = {
	"chest": "CHEST",
	"spine": "ABDOMEN",
	"pelvis": "PELVIS",
	"upperArm.L": "UPPER_ARM_L",
	"upperArm.R": "UPPER_ARM_R",
	"forearm.L": "FOREARM_L",
	"forearm.R": "FOREARM_R",
	"thigh.L": "THIGH_L",
	"thigh.R": "THIGH_R",
	"shin.L": "SHIN_L",
	"shin.R": "SHIN_R",
	"foot.L": "FOOT_L",
	"foot.R": "FOOT_R",
}
const QUAD_DIRS: Array[Dictionary] = [
	{"n": Vector3(1, 0, 0), "d": 0, "u": 1, "v": 2, "s": 1},
	{"n": Vector3(-1, 0, 0), "d": 0, "u": 2, "v": 1, "s": -1},
	{"n": Vector3(0, 1, 0), "d": 1, "u": 2, "v": 0, "s": 1},
	{"n": Vector3(0, -1, 0), "d": 1, "u": 0, "v": 2, "s": -1},
	{"n": Vector3(0, 0, 1), "d": 2, "u": 0, "v": 1, "s": 1},
	{"n": Vector3(0, 0, -1), "d": 2, "u": 1, "v": 0, "s": -1},
]

static var _loaded := false
static var _slim_mode := false
static var _str_pool: Array = []
static var _bt_pool: Array = []
static var _cases: Dictionary = {} # asset id -> source descriptor and per-race evidence
static var _races: Dictionary = {}
static var _bake: Dictionary = {}
static var _visual_cache: Dictionary = {}
static var _part_template_cache: Dictionary = {}


static func clear_static_cache() -> void:
	_loaded = false
	_slim_mode = false
	_str_pool.clear()
	_bt_pool.clear()
	_cases.clear()
	_races.clear()
	_bake.clear()
	_visual_cache.clear()
	_part_template_cache.clear()
	MotionVerdicts.clear_caches()


static func _pool_str(idx: int, fallback: String = "") -> String:
	if idx >= 0 and idx < _str_pool.size():
		return str(_str_pool[idx])
	return fallback


static func _expand_bt(idx: int) -> Dictionary:
	if idx < 0 or idx >= _bt_pool.size():
		return {}
	var a: Array = _bt_pool[idx] as Array
	if a.size() < 10:
		return {}
	var rx: float = float(a[1])
	var ry: float = float(a[2])
	var rz: float = float(a[3])
	var tx: float = float(a[4])
	var ty: float = float(a[5])
	var tz: float = float(a[6])
	var px: float = float(a[10]) if a.size() >= 13 else 0.0
	var py: float = float(a[11]) if a.size() >= 13 else 0.0
	var pz: float = float(a[12]) if a.size() >= 13 else 0.0
	return {
		"is_identity": int(a[0]) != 0,
		"ref_origin": [rx, ry, rz],
		"target_origin": [tx, ty, tz],
		"origin_delta": [tx - rx, ty - ry, tz - rz],
		"scale": [float(a[7]), float(a[8]), float(a[9])],
		"radial_push": [px, py, pz],
	}


static func _expand_bt_map(raw_bt: Variant) -> Dictionary:
	var out: Dictionary = {}
	if not (raw_bt is Dictionary):
		return out
	var raw_dict: Dictionary = raw_bt as Dictionary
	for bone_v: Variant in raw_dict.keys():
		var val: Variant = raw_dict[bone_v]
		if val is Dictionary:
			out[str(bone_v)] = (val as Dictionary).duplicate(true)
		else:
			var expanded: Dictionary = _expand_bt(int(val))
			if not expanded.is_empty():
				out[str(bone_v)] = expanded
	return out


static func _case_by_race(record_v: Variant) -> Dictionary:
	if record_v is Array:
		var rec_arr: Array = record_v as Array
		if rec_arr.size() >= 2 and rec_arr[1] is Dictionary:
			return rec_arr[1] as Dictionary
		return {}
	if record_v is Dictionary:
		var by_r: Variant = (record_v as Dictionary).get("by_race", {})
		return by_r as Dictionary if by_r is Dictionary else {}
	return {}


static func _row_m3_status(row_v: Variant) -> String:
	if row_v is Array:
		var rt: Array = row_v as Array
		var fit_st: String = _pool_str(int(rt[0]), "unverified") if rt.size() > 0 else "unverified"
		if rt.size() > 2 and int(rt[2]) >= 0:
			return _pool_str(int(rt[2]), fit_st)
		return fit_st
	if row_v is Dictionary:
		var row: Dictionary = row_v as Dictionary
		var fl: Dictionary = row.get("fourLayer", {}) as Dictionary if row.get("fourLayer") is Dictionary else {}
		return str(fl.get("status", row.get("status", "unverified")))
	return "unverified"


static func _pair_is_ok(pair_v: Variant) -> bool:
	if pair_v is Array:
		var pt: Array = pair_v as Array
		return not pt.is_empty() and int(pt[0]) != 0
	if pair_v is Dictionary:
		return bool((pair_v as Dictionary).get("ok", false))
	return false


static func _pair_status(pair_v: Variant, fallback: String) -> String:
	if pair_v is Array:
		var pt: Array = pair_v as Array
		if pt.size() > 1 and int(pt[1]) >= 0:
			return _pool_str(int(pt[1]), fallback)
		return fallback
	if pair_v is Dictionary:
		return str((pair_v as Dictionary).get("status", fallback))
	return fallback


static func _pair_reason(pair_v: Variant, fallback: String) -> String:
	if pair_v is Array:
		var pt: Array = pair_v as Array
		if pt.size() > 2 and int(pt[2]) >= 0:
			return _pool_str(int(pt[2]), fallback)
		return fallback
	if pair_v is Dictionary:
		return str((pair_v as Dictionary).get("reason", fallback))
	return fallback


static func _pair_clearance(pair_v: Variant, default_clearance: float) -> float:
	if pair_v is Array:
		var pt: Array = pair_v as Array
		if pt.size() > 3 and pt[3] != null:
			return float(pt[3])
		return default_clearance
	if pair_v is Dictionary:
		return float((pair_v as Dictionary).get("layer_clearance_m", default_clearance))
	return default_clearance


static func _pair_bone_transforms(pair_v: Variant) -> Dictionary:
	if pair_v is Array:
		var pt: Array = pair_v as Array
		if pt.size() > 4 and pt[4] is Dictionary:
			return _expand_bt_map(pt[4])
		return {}
	if pair_v is Dictionary:
		var raw: Variant = (pair_v as Dictionary).get("bone_transforms", {})
		return (raw as Dictionary).duplicate(true) if raw is Dictionary else {}
	return {}


static func _pair_occlusion_regions(pair_v: Variant) -> Variant:
	if pair_v is Array:
		var pt: Array = pair_v as Array
		if pt.size() > 5 and pt[5] is Array:
			return pt[5]
		return []
	if pair_v is Dictionary:
		return (pair_v as Dictionary).get("occlusion_regions", [])
	return []


static func _read_index() -> void:
	if _loaded:
		return
	_loaded = true
	if FileAccess.file_exists(SLIM_INDEX_PATH):
		var slim_src := FileAccess.get_file_as_string(SLIM_INDEX_PATH)
		var slim_v: Variant = JSON.parse_string(slim_src)
		slim_src = ""
		if slim_v is Dictionary and str((slim_v as Dictionary).get("format", "")) == "wardrobe_index_slim_v1" \
				and int((slim_v as Dictionary).get("schemaVersion", 0)) == 1:
			var slim: Dictionary = slim_v as Dictionary
			var sp_v: Variant = slim.get("str_pool", null)
			var bp_v: Variant = slim.get("bt_pool", null)
			var races_v: Variant = slim.get("races", null)
			var cases_v: Variant = slim.get("cases", null)
			var bake_v: Variant = slim.get("bake", null)
			if sp_v is Array and bp_v is Array and races_v is Dictionary and cases_v is Dictionary and bake_v is Dictionary:
				_str_pool = sp_v as Array
				_bt_pool = bp_v as Array
				_races = races_v as Dictionary
				_cases = cases_v as Dictionary
				_bake = bake_v as Dictionary
				_slim_mode = true
				return
	_read_full_index_fallback()


static func _read_full_index_fallback() -> void:
	if not FileAccess.file_exists(MATRIX_PATH):
		return
	var source := FileAccess.get_file_as_string(MATRIX_PATH)
	var phase1_sha := source.sha256_text()
	var matrix: Variant = JSON.parse_string(source)
	source = ""
	if not matrix is Dictionary or int(matrix.get("schemaVersion", 0)) not in [1, 2]:
		return
	for race: Dictionary in matrix.get("races", []):
		var race_id := str(race["id"])
		_races[race_id] = {
			"id": race_id,
			"profileModularity": str(race.get("profileModularity", "")),
		}
	for item: Dictionary in matrix.get("wearables", []):
		var item_id := str(item["id"])
		var compact_item: Dictionary = {
			"id": item_id,
			"hostSlot": item.get("hostSlot", ""),
		}
		if item.has("mountSlot"):
			compact_item["mountSlot"] = item["mountSlot"]
		if item.has("layer"):
			compact_item["layer"] = item["layer"]
		var by_race := {}
		for row: Dictionary in item.get("compatibility", []):
			var compact_row: Dictionary = {
				"status": row.get("status", "unverified"),
			}
			if row.has("reason"):
				compact_row["reason"] = row["reason"]
			var fl_v: Variant = row.get("fourLayer", null)
			if fl_v is Dictionary:
				var fl: Dictionary = fl_v as Dictionary
				var compact_fl: Dictionary = {}
				if fl.has("status"):
					compact_fl["status"] = fl["status"]
				if fl.has("reason"):
					compact_fl["reason"] = fl["reason"]
				if fl.get("boneTransforms") is Dictionary:
					compact_fl["boneTransforms"] = fl["boneTransforms"]
				var occ_v: Variant = fl.get("occlusionProof", null)
				if occ_v is Dictionary and (occ_v as Dictionary).has("provedHiddenRegions"):
					compact_fl["occlusionProof"] = {
						"provedHiddenRegions": (occ_v as Dictionary)["provedHiddenRegions"],
					}
				compact_row["fourLayer"] = compact_fl
			by_race[str(row["raceId"])] = compact_row
		_cases[item_id] = {"item": compact_item, "by_race": by_race}
	matrix = null
	if not FileAccess.file_exists(BAKE_PATH):
		return
	var bake_source := FileAccess.get_file_as_string(BAKE_PATH)
	var bake: Variant = JSON.parse_string(bake_source)
	bake_source = ""
	if bake is Dictionary and int(bake.get("schema", 0)) in [1, 2] and bake.get("phase1_sha256") == phase1_sha:
		var bake_dict: Dictionary = bake as Dictionary
		bake_dict.erase("admission_scope")
		bake_dict.erase("layer_clearances_m")
		bake_dict.erase("phase1_sha256")
		var bake_items_v: Variant = bake_dict.get("items", null)
		if bake_items_v is Dictionary:
			var bake_items: Dictionary = bake_items_v as Dictionary
			for item_id_v: Variant in bake_items.keys():
				var bake_item_v: Variant = bake_items[item_id_v]
				if not (bake_item_v is Dictionary):
					continue
				var bake_item: Dictionary = bake_item_v as Dictionary
				var pairs_v: Variant = bake_item.get("pairs", null)
				if pairs_v is Dictionary:
					for pair_v: Variant in (pairs_v as Dictionary).values():
						if pair_v is Dictionary:
							(pair_v as Dictionary).erase("witness")
			# fourLayer.boneTransforms / occlusionProof are only read for cloth_motion_unverified items.
			for case_id_v: Variant in _cases.keys():
				var case_id := str(case_id_v)
				var bi_v: Variant = bake_items.get(case_id, null)
				var is_cloth_gated: bool = bi_v is Dictionary and str((bi_v as Dictionary).get("reason", "")) == "cloth_motion_unverified"
				if is_cloth_gated:
					continue
				var by_race_v: Variant = (_cases[case_id] as Dictionary).get("by_race", null)
				if not (by_race_v is Dictionary):
					continue
				for row_v: Variant in (by_race_v as Dictionary).values():
					if not (row_v is Dictionary):
						continue
					var fl_prune_v: Variant = (row_v as Dictionary).get("fourLayer", null)
					if fl_prune_v is Dictionary:
						(fl_prune_v as Dictionary).erase("boneTransforms")
						(fl_prune_v as Dictionary).erase("occlusionProof")
		_bake = bake_dict


static func known_race_ids() -> PackedStringArray:
	_read_index()
	var keys: Array = _races.keys()
	if keys.is_empty() and FileAccess.file_exists(BAKE_PATH):
		var bake_src: String = FileAccess.get_file_as_string(BAKE_PATH)
		var bake_v: Variant = JSON.parse_string(bake_src)
		bake_src = ""
		if bake_v is Dictionary:
			var bake_races: Variant = (bake_v as Dictionary).get("races", {})
			if bake_races is Dictionary:
				keys = (bake_races as Dictionary).keys()
	keys.sort()
	return PackedStringArray(keys)


static func clear_caches() -> void:
	_visual_cache.clear()
	_part_template_cache.clear()
	MotionVerdicts.clear_caches()


static func get_motion_verdict(asset_id: String, race_id: String = "") -> Dictionary:
	var fresh: bool = MotionVerdicts.is_fresh()
	var verdict_str: String = MotionVerdicts.verdict(asset_id)
	var pair_ok: bool = fresh and not race_id.is_empty() and MotionVerdicts.is_motion_verified(asset_id, race_id)
	return {
		"asset_id": asset_id,
		"race_id": race_id,
		"fresh": fresh,
		"verdict": verdict_str,
		"motion_verified": pair_ok,
		"failures": [] if (pair_ok or race_id.is_empty()) else MotionVerdicts.failures(asset_id, race_id),
	}


static func _extract_four_layer_bone_transforms(four_layer: Dictionary) -> Dictionary:
	var out: Dictionary = {}
	var raw_bt: Variant = four_layer.get("boneTransforms", {})
	if not (raw_bt is Dictionary):
		return out
	for bone_name_v: Variant in (raw_bt as Dictionary).keys():
		var bone_name: String = str(bone_name_v)
		var bt_v: Variant = (raw_bt as Dictionary)[bone_name_v]
		if not (bt_v is Dictionary):
			continue
		var bt: Dictionary = bt_v as Dictionary
		out[bone_name] = {
			"is_identity": bool(bt.get("isIdentity", false)),
			"ref_origin": bt.get("refOriginM", [0.0, 0.0, 0.0]),
			"target_origin": bt.get("targetOriginM", [0.0, 0.0, 0.0]),
			"origin_delta": bt.get("originDeltaM", [0.0, 0.0, 0.0]),
			"scale": [
				float(bt.get("radialScaleX", 1.0)),
				float(bt.get("longitudinalScale", 1.0)),
				float(bt.get("radialScaleZBack", bt.get("radialScaleZFront", 1.0))),
			],
			"radial_push": [
				float(bt.get("radialPushXM", 0.0)),
				0.0,
				float(bt.get("radialPushZBackM", bt.get("radialPushZFrontM", 0.0))),
			],
		}
	return out


static func has_item(asset_id: String) -> bool:
	_read_index()
	return _cases.has(asset_id) or V7_CGRIP_GLOVE_CATALOG.has(asset_id)


static func is_v7_cgrip_glove(asset_id: String) -> bool:
	return V7_CGRIP_GLOVE_CATALOG.has(asset_id)


static func v7_cgrip_glove_ids() -> Array[String]:
	var out: Array[String] = []
	for k: Variant in V7_CGRIP_GLOVE_CATALOG.keys():
		out.append(str(k))
	out.sort()
	return out


static func _baked_item(asset_id: String) -> Dictionary:
	return _bake.get("items", {}).get(asset_id, {})


static func _baked_race(race_id: String) -> Dictionary:
	return _bake.get("races", {}).get(race_id, {})


static func get_runtime_summary() -> Dictionary:
	_read_index()
	var admitted_items := 0
	var admitted_pairs := 0
	var motion_verified_cloth_items := 0
	var motion_verified_cloth_pairs := 0
	var verdicts_fresh: bool = MotionVerdicts.is_fresh()
	var slots := {}
	var items_dict: Dictionary = _bake.get("items", {})
	for id: String in items_dict:
		var item: Dictionary = items_dict[id]
		var pairs: Dictionary = item.get("pairs", {})
		var ok_count := 0
		for rid: String in pairs:
			if _pair_is_ok(pairs[rid]):
				ok_count += 1
		if ok_count == 0 and verdicts_fresh and str(item.get("reason", "")) == "cloth_motion_unverified":
			var cloth_ok := 0
			var by_race: Dictionary = _case_by_race(_cases.get(id, null))
			for rid: String in by_race.keys():
				if MotionVerdicts.is_motion_verified(id, rid):
					var st: String = _row_m3_status(by_race[rid])
					if st in ["native_fit", "adapted_fit", "verified_layered_fit"] and not _baked_race(rid).is_empty():
						cloth_ok += 1
			if cloth_ok > 0:
				ok_count = cloth_ok
				motion_verified_cloth_items += 1
				motion_verified_cloth_pairs += cloth_ok
		if ok_count > 0:
			admitted_items += 1
			admitted_pairs += ok_count
			for s: Variant in item.get("allowed_host_slots", [str(item.get("host_slot", ""))]):
				var slot_s := str(s)
				if not slot_s.is_empty():
					slots[slot_s] = int(slots.get(slot_s, 0)) + 1
	return {
		"schema": int(_bake.get("schema", 0)),
		"m3_schema_version": int(_bake.get("m3_schema_version", 1)),
		"admitted_items": admitted_items,
		"admitted_pairs": admitted_pairs,
		"admitted_slots": slots,
		"races_with_fitted_body": _bake.get("races", {}).size(),
		"motion_verdicts_fresh": verdicts_fresh,
		"motion_verified_cloth_items": motion_verified_cloth_items,
		"motion_verified_cloth_pairs": motion_verified_cloth_pairs,
	}


static func fitted_profile(race_id: String) -> Dictionary:
	_read_index()
	var race := _baked_race(race_id)
	if race.get("restricted", true) or not _path_exists(race.get("fitted_body", {}).get("mesh", "")):
		return {}
	var profile: Dictionary = race.shape.duplicate()
	profile.archetype = race.default_build
	profile.heightPermille = 1000
	return profile


static func _path_exists(path: String) -> bool:
	return path.begins_with("res://assets/wardrobe_r6/") and FileAccess.file_exists(path)


static func _matches_default_body(profile: Dictionary, known: Dictionary) -> bool:
	var default_build: String = str(known.get("default_build", ""))
	var build: String = str(profile.get("buildId", profile.get("archetype", default_build)))
	if build != default_build:
		return false
	if not is_equal_approx(float(profile.get("heightScale", 1.0)), 1.0) or int(profile.get("heightPermille", 1000)) != 1000:
		return false
	var shape: Dictionary = known.get("shape", {})
	for key: String in shape:
		# A sparse recipe inherits the exact registered default build's dimensions.
		if profile.has(key) and int(profile[key]) != int(shape[key]):
			return false
	return true


static func _slot_allows_item(requested_slot: String, item_slot: String, mount_slot: String, baked: Dictionary) -> bool:
	if requested_slot.is_empty() or requested_slot == item_slot:
		return true
	var allowed: Variant = baked.get("allowed_host_slots", [])
	if allowed is Array and (allowed as Array).has(requested_slot):
		return true
	if requested_slot == "cloak_backpiece" and mount_slot == "shawl":
		return true
	return false


static func _protected_regions_for_race(race_id: String) -> Array[String]:
	var protected: Array[String] = []
	for reg: String in ALWAYS_VISIBLE_REGIONS:
		protected.append(reg)
	var baked_race := _baked_race(race_id)
	var extra: Variant = baked_race.get("protected_regions", [])
	if extra is Array:
		for reg_v: Variant in extra as Array:
			var reg_s := str(reg_v).strip_edges().to_upper()
			if not reg_s.is_empty() and not protected.has(reg_s):
				protected.append(reg_s)
	return protected


static func _filter_safe_occlusion_regions(race_id: String, raw_regions: Variant) -> Array[String]:
	var protected := _protected_regions_for_race(race_id)
	var out: Array[String] = []
	if raw_regions is Array or raw_regions is PackedStringArray:
		for reg_v: Variant in raw_regions:
			var reg := str(reg_v).strip_edges().to_upper()
			if reg.is_empty() or protected.has(reg) or out.has(reg):
				continue
			out.append(reg)
	return out


static func inspect_fit(race_id: String, asset_id: String, host_slot: String = "", body_profile: Variant = {}) -> Dictionary:
	_read_index()
	if V7_CGRIP_GLOVE_CATALOG.has(asset_id):
		return _inspect_v7_cgrip_glove(race_id, asset_id, host_slot)
	var record_v: Variant = _cases.get(asset_id, null)
	var has_item_rec := false
	var item_slot := ""
	var raw_mount_slot: Variant = null
	var raw_layer: Variant = null
	if record_v is Array:
		var rec_arr: Array = record_v as Array
		if not rec_arr.is_empty() and rec_arr[0] is Array:
			var meta_arr: Array = rec_arr[0] as Array
			has_item_rec = true
			if meta_arr.size() > 0:
				item_slot = str(meta_arr[0])
			if meta_arr.size() > 1:
				raw_mount_slot = meta_arr[1]
			if meta_arr.size() > 2:
				raw_layer = meta_arr[2]
	elif record_v is Dictionary:
		var item_d: Dictionary = (record_v as Dictionary).get("item", {}) as Dictionary
		has_item_rec = not item_d.is_empty()
		item_slot = str(item_d.get("hostSlot", ""))
		raw_mount_slot = item_d.get("mountSlot")
		raw_layer = item_d.get("layer")
	var by_race_d: Dictionary = _case_by_race(record_v)
	var row_v: Variant = by_race_d.get(race_id, null)
	var fit_status := "unverified"
	var row_has_reason := false
	var row_reason := ""
	var m3_status := "unverified"
	var m3_reason := ""
	var four_layer_dict: Dictionary = {}
	var slim_row_tuple: Array = []
	if row_v is Array:
		slim_row_tuple = row_v as Array
		if slim_row_tuple.size() > 0:
			fit_status = _pool_str(int(slim_row_tuple[0]), "unverified")
		if slim_row_tuple.size() > 1 and int(slim_row_tuple[1]) >= 0:
			row_has_reason = true
			row_reason = _pool_str(int(slim_row_tuple[1]), "")
		m3_status = _pool_str(int(slim_row_tuple[2]), fit_status) if (slim_row_tuple.size() > 2 and int(slim_row_tuple[2]) >= 0) else fit_status
		m3_reason = _pool_str(int(slim_row_tuple[3]), row_reason) if (slim_row_tuple.size() > 3 and int(slim_row_tuple[3]) >= 0) else row_reason
	elif row_v is Dictionary:
		var row_d: Dictionary = row_v as Dictionary
		four_layer_dict = row_d.get("fourLayer", {}) as Dictionary if row_d.get("fourLayer") is Dictionary else {}
		fit_status = str(row_d.get("status", "unverified"))
		row_has_reason = row_d.has("reason")
		row_reason = str(row_d.get("reason", ""))
		m3_status = str(four_layer_dict.get("status", fit_status))
		m3_reason = str(four_layer_dict.get("reason", row_reason))
	var baked := _baked_item(asset_id)
	var baked_race := _baked_race(race_id)
	var race: Dictionary = _races.get(race_id, {})
	var mount_slot := str(raw_mount_slot) if raw_mount_slot != null else ""
	var mount_slots: Array = ["foot.L", "foot.R"] if mount_slot == "footwear" else [mount_slot]
	if raw_mount_slot == null:
		mount_slots.clear()
	var slot_ok := _slot_allows_item(host_slot, item_slot, mount_slot, baked)
	var effective_slot := host_slot if (not host_slot.is_empty() and slot_ok) else item_slot
	var layer_val := int(raw_layer) if raw_layer != null else 0
	var default_clearance: float = float(LAYER_CLEARANCE_M.get(layer_val, 0.018))
	var is_cloth_gated: bool = str(baked.get("reason", "")) == "cloth_motion_unverified"
	var verdicts_fresh: bool = MotionVerdicts.is_fresh()
	var cloth_motion_verified: bool = is_cloth_gated and verdicts_fresh and MotionVerdicts.is_motion_verified(asset_id, race_id)
	var cloth_verdict: String = MotionVerdicts.verdict(asset_id) if is_cloth_gated else ""
	var result := {
		"ok": false, "race_id": race_id, "id": asset_id, "asset_id": asset_id,
		"name_zh": str(baked.get("name_zh", asset_id)), "cultures": baked.get("cultures", []).duplicate(),
		"host_slot": effective_slot, "mount_slots": mount_slots, "layer": layer_val,
		"fit_status": fit_status, "m3_fit_status": m3_status, "m3_reason": m3_reason,
		"runtime_status": "unavailable", "reason": "",
		"dye_channels": baked.get("dye_channels", {}).duplicate(),
		"bind_bones": [], "bone_transforms": {}, "occlusion_regions": [],
		"layer_clearance_m": default_clearance,
		"motion_verdict": cloth_verdict,
		"motion_verified": cloth_motion_verified,
		"cloth_motion_driver": false,
	}
	var pair_v: Variant = baked.get("pairs", {}).get(race_id, null)
	var pair_ok: bool = _pair_is_ok(pair_v)
	var head_split_blocked: bool = str(race.get("profileModularity", "")) == "needs_sculpt_split" and race_id != AASIMAR and (effective_slot == "headwear_hat" or item_slot == "headwear_hat")
	var admitted_status: bool = m3_status in ["native_fit", "adapted_fit", "verified_layered_fit"] or fit_status in ["native_fit", "adapted_fit"]
	if not has_item_rec:
		result.reason = "unknown_wardrobe_item"
	elif race.is_empty():
		result.reason = "unknown_wardrobe_race"
	elif not host_slot.is_empty() and not slot_ok:
		result.reason = "wardrobe_host_slot_mismatch"
	elif head_split_blocked:
		result.reason = "species_split_required"
	elif is_cloth_gated and not cloth_motion_verified:
		result.reason = "cloth_motion_unverified"
		result["motion_failures"] = MotionVerdicts.failures(asset_id, race_id)
	elif not admitted_status and not pair_ok:
		result.reason = row_reason if row_has_reason else (m3_reason if not m3_reason.is_empty() else fit_status)
	elif baked_race.is_empty() or baked.is_empty():
		result.reason = "missing_wardrobe_bake_index"
	elif not body_profile is Dictionary or not _matches_default_body(body_profile, baked_race):
		result.reason = "unverified_body_profile"
	elif is_cloth_gated and cloth_motion_verified:
		if not _path_exists(str(baked_race.get("fitted_body", {}).get("mesh", ""))):
			result.reason = "missing_wardrobe_mesh"
		else:
			result.ok = true
			result.runtime_status = "motion_verified_cloth"
			result.cloth_motion_driver = true
			var bt_map: Dictionary = {}
			var raw_occ: Variant = []
			if not slim_row_tuple.is_empty():
				if slim_row_tuple.size() > 4 and slim_row_tuple[4] is Dictionary:
					bt_map = _expand_bt_map(slim_row_tuple[4])
				if slim_row_tuple.size() > 5 and slim_row_tuple[5] is Array:
					raw_occ = slim_row_tuple[5]
			else:
				bt_map = _extract_four_layer_bone_transforms(four_layer_dict)
				var occ_proof: Variant = four_layer_dict.get("occlusionProof", {})
				raw_occ = (occ_proof as Dictionary).get("provedHiddenRegions", []) if occ_proof is Dictionary else []
			var pin_bones: Array = bt_map.keys() if not bt_map.is_empty() else ["chest", "shoulder.L", "shoulder.R"]
			result.bind_bones = pin_bones
			result.bone_transforms = bt_map
			result.occlusion_regions = _filter_safe_occlusion_regions(race_id, raw_occ)
			result.layer_clearance_m = default_clearance
	elif not pair_ok:
		result.reason = _pair_reason(pair_v, str(baked.get("reason", "runtime_fit_unverified")))
	elif not _path_exists(str(baked.get("bake", ""))) or not _path_exists(str(baked_race.get("fitted_body", {}).get("mesh", ""))):
		result.reason = "missing_wardrobe_mesh"
	else:
		result.ok = true
		result.runtime_status = _pair_status(pair_v, m3_status)
		var raw_bones: Variant = baked.get("bind_bones", [str(baked.get("bind_bone", "head"))])
		if raw_bones is Array:
			result.bind_bones = (raw_bones as Array).duplicate()
		result.bone_transforms = _pair_bone_transforms(pair_v)
		result.occlusion_regions = _filter_safe_occlusion_regions(race_id, _pair_occlusion_regions(pair_v))
		result.layer_clearance_m = _pair_clearance(pair_v, default_clearance)
	return result


static func options_for(race_id: String, host_slot: String, body_profile: Variant = {}) -> Array[Dictionary]:
	_read_index()
	var options: Array[Dictionary] = []
	if host_slot == "gloves":
		for gid: String in v7_cgrip_glove_ids():
			options.append(_inspect_v7_cgrip_glove(race_id, gid, "gloves"))
		return options
	for id: String in _cases:
		var rec_v: Variant = _cases[id]
		var item_slot := ""
		var mount_slot := ""
		if rec_v is Array:
			var rec_arr: Array = rec_v as Array
			if not rec_arr.is_empty() and rec_arr[0] is Array:
				var meta_arr: Array = rec_arr[0] as Array
				if meta_arr.size() > 0:
					item_slot = str(meta_arr[0])
				if meta_arr.size() > 1 and meta_arr[1] != null:
					mount_slot = str(meta_arr[1])
		elif rec_v is Dictionary:
			var item: Dictionary = (rec_v as Dictionary).get("item", {}) as Dictionary
			item_slot = str(item.get("hostSlot", ""))
			mount_slot = str(item.get("mountSlot", ""))
		if item_slot == host_slot or (host_slot == "cloak_backpiece" and mount_slot == "shawl"):
			options.append(inspect_fit(race_id, id, host_slot, body_profile))
	return options


static func _inspect_v7_cgrip_glove(race_id: String, asset_id: String, host_slot: String = "") -> Dictionary:
	var spec: Dictionary = V7_CGRIP_GLOVE_CATALOG.get(asset_id, {}) as Dictionary
	var slot_ok: bool = host_slot.is_empty() or host_slot == "gloves"
	var race_known: bool = _races.has(race_id) or not _baked_race(race_id).is_empty() or race_id.begins_with("c2_rc_race_")
	var ok: bool = not spec.is_empty() and slot_ok and race_known
	var reason: String = ""
	if spec.is_empty():
		reason = "unknown_wardrobe_item"
	elif not slot_ok:
		reason = "wardrobe_host_slot_mismatch"
	elif not race_known:
		reason = "unknown_wardrobe_race"
	return {
		"ok": ok,
		"race_id": race_id,
		"id": asset_id,
		"asset_id": asset_id,
		"name_zh": str(spec.get("name_zh", asset_id)),
		"cultures": (spec.get("cultures", []) as Array).duplicate(),
		"host_slot": "gloves",
		"mount_slots": ["glove.L", "glove.R"],
		"layer": 2,
		"fit_status": "native_fit" if ok else "unverified",
		"m3_fit_status": "verified_layered_fit" if ok else "unverified",
		"m3_reason": reason,
		"runtime_status": "v7_cgrip_native" if ok else "unavailable",
		"reason": reason,
		"dye_channels": {"cloth_primary": "primary_dye", "cloth_secondary": "secondary_dye"},
		"bind_bones": ["hand.L", "hand.R"],
		"bone_transforms": {},
		"occlusion_regions": [],
		"layer_clearance_m": 0.008,
		"motion_verdict": "",
		"motion_verified": ok,
		"cloth_motion_driver": false,
		"v7_style_id": V7_STYLE_ID,
		"v7_pitch_m": V7_HAND_PITCH_M,
		"gloves_native": true,
	}


static func conflict_reason(first_asset: String, second_asset: String) -> String:
	_read_index()
	var low := first_asset if first_asset < second_asset else second_asset
	var high := second_asset if first_asset < second_asset else first_asset
	if _bake.get("mutually_exclusive", {}).get(low, []).has(high):
		return "wardrobe_layer_intersection"
	return ""


static func _dyes_for(asset_id: String, supplied: Dictionary) -> Dictionary:
	var allowed: Array = ["primary_dye", "secondary_dye"] if V7_CGRIP_GLOVE_CATALOG.has(asset_id) else _baked_item(asset_id).get("dye_channels", {}).values()
	var normalized := {}
	for channel: String in ["primary_dye", "secondary_dye"]:
		var short := "primary" if channel == "primary_dye" else "secondary"
		var value := str(supplied.get(channel, supplied.get(short, supplied.get("cloth_" + short, ""))))
		if allowed.has(channel) and not value.is_empty() and Color.html_is_valid(value):
			normalized[channel] = "#" + Color.html(value).to_html(false)
	return normalized


static func make_mount_plan(race_id: String, asset_id: String, instance_id: String, host_slot: String = "",
		dyes: Dictionary = {}, body_profile: Variant = {}) -> Dictionary:
	var result := inspect_fit(race_id, asset_id, host_slot, body_profile)
	if not result.ok:
		return result
	if instance_id.strip_edges().is_empty():
		return {"ok": false, "reason": "missing_wardrobe_instance_id", "asset_id": asset_id}
	var resolved_dyes := _dyes_for(asset_id, dyes)
	if V7_CGRIP_GLOVE_CATALOG.has(asset_id):
		var v7_glove_meta: Dictionary = Fitter.build_v7_adaptation_metadata(
			{"item_id": asset_id, "host_slot": "gloves", "mount_slots": ["glove.L", "glove.R"]},
			"gloves",
			["glove.L", "glove.R"]
		)
		result.plan = {
			"item_id": asset_id,
			"item_instance_id": instance_id,
			"host_slot": "gloves",
			"mount_slots": ["glove.L", "glove.R"],
			"layer": 2,
			"opt_tier": "G-OPT1",
			"required_bones": ["hand.L", "hand.R"],
			"bone_parts": [
				{
					"part_id": "v7_cgrip_glove_l",
					"source_part_name": "V7CGripGlove_L",
					"bone": "hand.L",
					"mesh_resource_or_glb": "v7_cgrip_glove://L/" + asset_id,
					"bone_transform": {},
					"layer_clearance_m": 0.008,
					"v7_cgrip_side": "L",
					"v7_pitch_m": V7_HAND_PITCH_M,
				},
				{
					"part_id": "v7_cgrip_glove_r",
					"source_part_name": "V7CGripGlove_R",
					"bone": "hand.R",
					"mesh_resource_or_glb": "v7_cgrip_glove://R/" + asset_id,
					"bone_transform": {},
					"layer_clearance_m": 0.008,
					"v7_cgrip_side": "R",
					"v7_pitch_m": V7_HAND_PITCH_M,
				},
			],
			"body_mask": [],
			"palette_overrides": resolved_dyes,
			"v7_style_id": V7_STYLE_ID,
			"v7_pitch_m": V7_HAND_PITCH_M,
			"v7_adaptation": v7_glove_meta,
			"v7_wardrobe": {
				"style_id": V7_STYLE_ID,
				"race_id": race_id,
				"gloves_native": true,
				"cgrip_articulated": true,
				"pitch_m": V7_HAND_PITCH_M,
			},
			"r6_wardrobe": {
				"race_id": race_id,
				"body_profile": body_profile.duplicate(true) if body_profile is Dictionary else {},
				"runtime_status": "v7_cgrip_native",
				"layer_clearance_m": 0.008,
			},
		}
		return result
	var baked := _baked_item(asset_id)
	var pair_v: Variant = baked.get("pairs", {}).get(race_id, null)
	var pair_xforms: Dictionary = _pair_bone_transforms(pair_v)
	var part_bones: Dictionary = baked.get("part_bones", {}) if baked.get("part_bones") is Dictionary else {}
	var bone_parts: Array[Dictionary] = []
	var required_bones: Array[String] = []
	var is_motion_cloth: bool = bool(result.get("cloth_motion_driver", false))
	if is_motion_cloth:
		var chest_xf: Dictionary = result.bone_transforms.get("chest", {}).duplicate(true) if result.bone_transforms.get("chest") is Dictionary else {}
		required_bones.append("chest")
		bone_parts.append({
			"part_id": "motion_cloth_cape",
			"source_part_name": "MotionClothCape",
			"bone": "chest",
			"mesh_resource_or_glb": "motion_cloth://" + asset_id,
			"bone_transform": chest_xf,
			"layer_clearance_m": result.layer_clearance_m,
			"cloth_motion": true,
		})
	elif part_bones.is_empty():
		var fallback_bone := str(baked.get("bind_bone", "head"))
		required_bones.append(fallback_bone)
		bone_parts.append({
			"part_id": "authored",
			"source_part_name": "",
			"bone": fallback_bone,
			"mesh_resource_or_glb": baked["bake"],
			"bone_transform": pair_xforms.get(fallback_bone, {}).duplicate(true) if pair_xforms.get(fallback_bone) is Dictionary else {},
			"layer_clearance_m": result.layer_clearance_m,
		})
	else:
		for part_name: String in part_bones:
			var bone := str(part_bones[part_name])
			if not required_bones.has(bone):
				required_bones.append(bone)
			var xf: Dictionary = pair_xforms.get(bone, {}).duplicate(true) if pair_xforms.get(bone) is Dictionary else {}
			bone_parts.append({
				"part_id": part_name,
				"source_part_name": part_name,
				"bone": bone,
				"mesh_resource_or_glb": baked["bake"],
				"bone_transform": xf,
				"layer_clearance_m": result.layer_clearance_m,
			})
	var v7_meta: Dictionary = Fitter.build_v7_adaptation_metadata(
		{"item_id": asset_id, "host_slot": result.host_slot, "mount_slots": result.mount_slots, "bind_bones": required_bones},
		result.host_slot,
		result.mount_slots
	)
	var hair_coex: Dictionary = {}
	if result.host_slot == "headwear_hat":
		var h_tier: String = str(v7_meta.get("hair_coexistence_tier", "OPEN_CROWN"))
		hair_coex = {
			"tier": h_tier,
			"render_variant": str(v7_meta.get("hair_render_variant", "hair.default")),
			"hidden_regions": ["scalp_crown", "scalp_sides"] if h_tier in ["BRIMMED_HAT", "HOOD_COWL", "FULL_HELM"] else [],
		}
	result.plan = {
		"item_id": asset_id,
		"item_instance_id": instance_id,
		"host_slot": result.host_slot,
		"mount_slots": result.mount_slots,
		"layer": result.layer,
		"opt_tier": "G-OPT1",
		"required_bones": required_bones,
		"bone_parts": bone_parts,
		"body_mask": result.occlusion_regions.duplicate(),
		"hair_coexistence": hair_coex,
		"palette_overrides": resolved_dyes,
		"v7_style_id": V7_STYLE_ID,
		"v7_pitch_m": float(v7_meta.get("target_pitch_m", Fitter.V7_GARMENT_PITCH_M)),
		"v7_adaptation": v7_meta,
		"cloth_motion": {
			"enabled": is_motion_cloth,
			"driver": "seed_wardrobe_motion_driver",
			"verdict": str(result.get("motion_verdict", "")),
			"motion_verified": bool(result.get("motion_verified", false)),
			"pin_bones": result.bind_bones.duplicate(),
		},
		"r6_wardrobe": {
			"race_id": race_id,
			"body_profile": body_profile.duplicate(true) if body_profile is Dictionary else {},
			"runtime_status": result.runtime_status,
			"layer_clearance_m": result.layer_clearance_m,
		},
	}
	return result


## Produce the scene staging data from canonical asset identity and re-run fit
## after loading a saved plan. Never trust a saved mesh path or mount slot.
static func resolve_plan_for_rig(plan: Dictionary, skeleton: Skeleton3D) -> Dictionary:
	var source: Variant = plan.get("r6_wardrobe")
	if not source is Dictionary or skeleton == null:
		return {"ok": false, "reason": "missing_wardrobe_rig"}
	var race_id := str(source.get("race_id", ""))
	var result := make_mount_plan(race_id, str(plan.get("item_id", "")),
		str(plan.get("item_instance_id", "")), str(plan.get("host_slot", "")),
		plan.get("palette_overrides", {}), source.get("body_profile", {}))
	if not result.ok:
		return result
	var parts: Array = result.plan.get("bone_parts", [])
	if parts.is_empty():
		return {"ok": false, "reason": "missing_wardrobe_bone_parts"}
	var is_single_legacy := parts.size() == 1 and str(parts[0].get("source_part_name", "")) in ["", "HeadWearable"]
	for part: Dictionary in parts:
		var bone := str(part.get("bone", ""))
		var index := skeleton.find_bone(bone)
		if index < 0:
			return {"ok": false, "reason": "missing_wardrobe_bind_bone", "bone": bone}
		var inverse := skeleton.get_bone_global_rest(index).affine_inverse()
		if not inverse.basis.is_equal_approx(Basis.IDENTITY):
			return {"ok": false, "reason": "unverified_wardrobe_rest_basis", "bone": bone}
		var mesh_path := str(part.get("mesh_resource_or_glb", ""))
		var xf: Dictionary = part.get("bone_transform", {}) if part.get("bone_transform") is Dictionary else {}
		var layer_clearance: float = float(part.get("layer_clearance_m", result.layer_clearance_m))
		var is_identity := xf.is_empty() or bool(xf.get("is_identity", true))
		if mesh_path.begins_with("v7_cgrip_glove://"):
			var g_side: String = str(part.get("v7_cgrip_side", "L" if bone.ends_with(".L") else "R"))
			var glove_tpl := _v7_cgrip_glove_template(str(plan.get("item_id", "")), g_side, race_id)
			if glove_tpl == null:
				return {"ok": false, "reason": "invalid_wardrobe_mesh"}
			part.mesh_resource_or_glb = glove_tpl
			part.local_offset = Vector3.ZERO
		elif bool(part.get("cloth_motion", false)) or mesh_path.begins_with("motion_cloth://"):
			var cloth_tpl := _motion_cloth_template(str(plan.get("item_id", "")), race_id, layer_clearance)
			if cloth_tpl == null:
				return {"ok": false, "reason": "invalid_wardrobe_mesh"}
			part.mesh_resource_or_glb = cloth_tpl
			part.local_offset = Vector3.ZERO
		elif is_single_legacy and is_identity:
			var template := _visual_template(mesh_path)
			if template == null:
				return {"ok": false, "reason": "invalid_wardrobe_mesh"}
			part.mesh_resource_or_glb = template
			part.local_offset = inverse.origin
		else:
			var part_template := _bone_part_template(
				mesh_path,
				str(part.get("source_part_name", "")),
				race_id,
				bone,
				inverse.origin,
				xf,
				layer_clearance
			)
			if part_template == null:
				return {"ok": false, "reason": "invalid_wardrobe_mesh"}
			part.mesh_resource_or_glb = part_template
			part.local_offset = Vector3.ZERO
	return result


## Builds a genuine 1.5625 cm V7 articulated C-grip sculpted voxel glove mesh
## (wrist cuff, palm wrap, separated thumb guard, curled 4-digit shell — ZERO BoxMesh).
static func build_v7_cgrip_glove_mesh(side: String, glove_id: String, primary_hex: String = "", secondary_hex: String = "") -> ArrayMesh:
	var spec: Dictionary = V7_CGRIP_GLOVE_CATALOG.get(glove_id, V7_CGRIP_GLOVE_CATALOG["glove_fingerless_travel_leather"]) as Dictionary
	var p_col := Color.from_string(primary_hex if not primary_hex.is_empty() else str(spec.get("primary", "#6b472b")), Color("#6b472b"))
	var s_col := Color.from_string(secondary_hex if not secondary_hex.is_empty() else str(spec.get("secondary", "#402a1a")), Color("#402a1a"))
	var is_left := side.to_upper() == "L"
	var x_sign := 1.0 if is_left else -1.0
	var fingerless := bool(spec.get("fingerless", false))
	var cuff_rows := clampi(int(spec.get("cuff_rows", 2)), 2, 3)
	var vox := V7_HAND_PITCH_M
	# Sparse 1.5625 cm voxel grid relative to hand.L / hand.R wrist pivot
	var grid: Dictionary = {}
	# 1. Sculpted wrist cuff (above & around wrist pivot)
	for cy: int in range(0, cuff_rows):
		for cx: int in range(-2, 3):
			for cz: int in range(-2, 3):
				if abs(cx) == 2 and abs(cz) == 2:
					continue
				if abs(cx) < 2 and abs(cz) < 2:
					continue
				grid[Vector3i(cx, cy, cz)] = 1 if cy == cuff_rows - 1 else 0
	# 2. Palm back + side wrap around C-grip pocket
	for py: int in range(-4, 0):
		for px: int in range(-2, 3):
			for pz: int in range(-2, 2):
				var is_back := pz == -2
				var is_outer := (px == -2 and is_left) or (px == 2 and not is_left)
				var is_inner_top := ((px == 2 and is_left) or (px == -2 and not is_left)) and py >= -2
				if is_back or is_outer or is_inner_top:
					grid[Vector3i(px, py, pz)] = 0
	# 3. Articulated thumb-split guard (medial + forward C-grip cleft)
	var thumb_x := int(2.0 * x_sign)
	for ty: int in range(-4, -1):
		grid[Vector3i(thumb_x, ty, 1)] = 0
		grid[Vector3i(thumb_x, ty, 2)] = 1 if ty == -2 else 0
	# 4. Curled 4-digit C-grip finger wrap (stops at knuckle if fingerless)
	var finger_min_y := -5 if fingerless else -7
	for fy: int in range(finger_min_y, -3):
		for fx: int in range(-2, 2):
			var gx := fx if is_left else -fx
			grid[Vector3i(gx, fy, -1)] = 0
			if not fingerless and fy <= -6:
				grid[Vector3i(gx, fy, 0)] = 0
				grid[Vector3i(gx, fy, 1)] = 1 if fy == -7 else 0
	# Bake exposed faces into two surfaces (0 = cloth_primary, 1 = cloth_secondary)
	var faces := [
		[Vector3i(1, 0, 0), Vector3(1, 0, 0), 0.90, [Vector3(1, 0, 1), Vector3(1, 0, 0), Vector3(1, 1, 0), Vector3(1, 1, 1)]],
		[Vector3i(-1, 0, 0), Vector3(-1, 0, 0), 0.84, [Vector3(0, 0, 0), Vector3(0, 0, 1), Vector3(0, 1, 1), Vector3(0, 1, 0)]],
		[Vector3i(0, 1, 0), Vector3(0, 1, 0), 1.00, [Vector3(0, 1, 1), Vector3(1, 1, 1), Vector3(1, 1, 0), Vector3(0, 1, 0)]],
		[Vector3i(0, -1, 0), Vector3(0, -1, 0), 0.74, [Vector3(0, 0, 0), Vector3(1, 0, 0), Vector3(1, 0, 1), Vector3(0, 0, 1)]],
		[Vector3i(0, 0, 1), Vector3(0, 0, 1), 0.96, [Vector3(0, 0, 1), Vector3(1, 0, 1), Vector3(1, 1, 1), Vector3(0, 1, 1)]],
		[Vector3i(0, 0, -1), Vector3(0, 0, -1), 0.80, [Vector3(1, 0, 0), Vector3(0, 0, 0), Vector3(0, 1, 0), Vector3(1, 1, 0)]],
	]
	var mesh := ArrayMesh.new()
	for surf_idx: int in range(2):
		var verts := PackedVector3Array()
		var norms := PackedVector3Array()
		var cols := PackedColorArray()
		var base_c := p_col if surf_idx == 0 else s_col
		for cell_v: Variant in grid.keys():
			if int(grid[cell_v]) != surf_idx:
				continue
			var cell: Vector3i = cell_v as Vector3i
			var origin := Vector3(float(cell.x) - 0.5, float(cell.y) - 0.5, float(cell.z) - 0.5) * vox
			for f: Array in faces:
				if grid.has(cell + (f[0] as Vector3i)):
					continue
				var nrm: Vector3 = f[1]
				var sh: float = float(f[2])
				var fc := Color(base_c.r * sh, base_c.g * sh, base_c.b * sh, 1.0)
				var q: Array = f[3]
				var p0: Vector3 = origin + (q[0] as Vector3) * vox
				var p1: Vector3 = origin + (q[1] as Vector3) * vox
				var p2: Vector3 = origin + (q[2] as Vector3) * vox
				var p3: Vector3 = origin + (q[3] as Vector3) * vox
				verts.append(p0); verts.append(p1); verts.append(p2)
				verts.append(p0); verts.append(p2); verts.append(p3)
				for _k: int in range(6):
					norms.append(nrm)
					cols.append(fc)
		if verts.is_empty():
			continue
		var arr := []
		arr.resize(Mesh.ARRAY_MAX)
		arr[Mesh.ARRAY_VERTEX] = verts
		arr[Mesh.ARRAY_NORMAL] = norms
		arr[Mesh.ARRAY_COLOR] = cols
		var s_idx := mesh.get_surface_count()
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
		var mat := StandardMaterial3D.new()
		mat.resource_name = "cloth_primary" if surf_idx == 0 else "cloth_secondary"
		mat.vertex_color_use_as_albedo = true
		mat.roughness = float(spec.get("roughness", 0.65))
		mat.metallic = float(spec.get("metallic", 0.08))
		mesh.surface_set_material(s_idx, mat)
	return mesh


static func _v7_cgrip_glove_template(glove_id: String, side: String, race_id: String) -> PackedScene:
	var cache_key := "v7_cgrip_glove|%s|%s|%s" % [glove_id, side, race_id]
	if _part_template_cache.has(cache_key):
		return _part_template_cache[cache_key]
	var wrapper := Node3D.new()
	wrapper.name = "V7CGripGlove_%s_%s" % [side, glove_id]
	wrapper.set_meta("v7_style_id", V7_STYLE_ID)
	wrapper.set_meta("v7_cgrip_glove", true)
	wrapper.set_meta("v7_pitch_m", V7_HAND_PITCH_M)
	wrapper.set_meta("glove_id", glove_id)
	var mi := MeshInstance3D.new()
	mi.name = "V7CGripGloveMesh_" + side
	mi.mesh = build_v7_cgrip_glove_mesh(side, glove_id)
	mi.set_meta("v7_cgrip_glove", true)
	mi.set_meta("palette_channel", "cloth_primary")
	wrapper.add_child(mi)
	mi.owner = wrapper
	var packed := PackedScene.new()
	var ok := packed.pack(wrapper) == OK
	wrapper.free()
	if not ok:
		return null
	if _part_template_cache.size() >= MAX_CACHED_PART_TEMPLATES:
		_part_template_cache.erase(_part_template_cache.keys()[0])
	_part_template_cache[cache_key] = packed
	return packed


static func _motion_cloth_template(asset_id: String, race_id: String, layer_clearance_m: float) -> PackedScene:
	var cache_key := "motion_cloth|%s|%s|%.4f" % [asset_id, race_id, layer_clearance_m]
	if _part_template_cache.has(cache_key):
		return _part_template_cache[cache_key]
	var wrapper := Node3D.new()
	wrapper.name = "MotionClothCape_" + asset_id
	wrapper.set_meta("m3_cloth_motion_verified", true)
	wrapper.set_meta("m3_cloth_asset_id", asset_id)
	wrapper.set_meta("m3_cloth_race_id", race_id)
	wrapper.set_meta("m3_layer_clearance_m", layer_clearance_m)
	var mi := MeshInstance3D.new()
	mi.name = "CapeDrapeMesh"
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var cols := 7
	var rows := 8
	var top_w := 0.34
	var bot_w := 0.56
	var length_m := 0.86
	var z_off := -(0.13 + layer_clearance_m)
	var top_y := 0.14
	var h_val: int = abs(asset_id.hash())
	var tint := Color.from_hsv(float(h_val % 360) / 360.0, 0.42, 0.52)
	for r: int in range(rows):
		var v0: float = float(r) / float(rows)
		var v1: float = float(r + 1) / float(rows)
		var w0: float = lerpf(top_w, bot_w, v0)
		var w1: float = lerpf(top_w, bot_w, v1)
		var y0: float = top_y - v0 * length_m
		var y1: float = top_y - v1 * length_m
		var z0: float = z_off - v0 * 0.08
		var z1: float = z_off - v1 * 0.08
		for c: int in range(cols):
			var u0: float = float(c) / float(cols) - 0.5
			var u1: float = float(c + 1) / float(cols) - 0.5
			var p00 := Vector3(u0 * w0, y0, z0)
			var p10 := Vector3(u1 * w0, y0, z0)
			var p11 := Vector3(u1 * w1, y1, z1)
			var p01 := Vector3(u0 * w1, y1, z1)
			for tri: Array in [[p00, p10, p11], [p00, p11, p01]]:
				st.set_color(tint)
				st.set_normal(Vector3(0.0, 0.0, -1.0))
				st.add_vertex(tri[0])
				st.set_color(tint)
				st.set_normal(Vector3(0.0, 0.0, -1.0))
				st.add_vertex(tri[1])
				st.set_color(tint)
				st.set_normal(Vector3(0.0, 0.0, -1.0))
				st.add_vertex(tri[2])
	var arr_mesh := st.commit()
	var mat := StandardMaterial3D.new()
	mat.resource_name = "cloth_primary"
	mat.vertex_color_use_as_albedo = true
	mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	mat.roughness = 0.86
	arr_mesh.surface_set_material(0, mat)
	mi.mesh = arr_mesh
	wrapper.add_child(mi)
	mi.owner = wrapper
	var packed := PackedScene.new()
	var ok := packed.pack(wrapper) == OK
	wrapper.free()
	if not ok:
		return null
	if _part_template_cache.size() >= MAX_CACHED_PART_TEMPLATES:
		_part_template_cache.erase(_part_template_cache.keys()[0])
	_part_template_cache[cache_key] = packed
	return packed


static func _vec3_from_array(raw: Variant, fallback: Vector3 = Vector3.ZERO) -> Vector3:
	if raw is Array and (raw as Array).size() >= 3:
		return Vector3(float(raw[0]), float(raw[1]), float(raw[2]))
	return fallback


static func _bone_part_template(
	mesh_path: String,
	source_part_name: String,
	race_id: String,
	bone: String,
	inverse_origin: Vector3,
	xf: Dictionary,
	layer_clearance_m: float
) -> PackedScene:
	var cache_key := "%s|%s|%s|%s|%.4f,%.4f,%.4f|%.4f" % [
		mesh_path,
		source_part_name,
		race_id,
		bone,
		inverse_origin.x,
		inverse_origin.y,
		inverse_origin.z,
		layer_clearance_m,
	]
	if _part_template_cache.has(cache_key):
		return _part_template_cache[cache_key]
	var base_template := _visual_template(mesh_path)
	if base_template == null:
		return null
	var source := base_template.instantiate() as Node3D
	if source == null:
		return null
	var mesh_node: MeshInstance3D = null
	if not source_part_name.is_empty():
		mesh_node = source.find_child(source_part_name, true, false) as MeshInstance3D
	if mesh_node == null:
		if source is MeshInstance3D:
			mesh_node = source as MeshInstance3D
		else:
			var found := source.find_children("*", "MeshInstance3D", true, false)
			if not found.is_empty():
				mesh_node = found[0] as MeshInstance3D
	if mesh_node == null or mesh_node.mesh == null:
		source.free()
		return null

	var wrapper := Node3D.new()
	wrapper.name = "FittedPart_" + (source_part_name if not source_part_name.is_empty() else bone.replace(".", "_"))
	var instance := MeshInstance3D.new()
	instance.name = mesh_node.name
	instance.mesh = mesh_node.mesh

	var is_identity := xf.is_empty() or bool(xf.get("is_identity", true))
	var scale_vec := _vec3_from_array(xf.get("scale", null), Vector3.ONE)
	var ref_origin := _vec3_from_array(xf.get("ref_origin", null), Vector3.ZERO)
	var target_origin := _vec3_from_array(xf.get("target_origin", null), ref_origin)
	var radial_push := _vec3_from_array(xf.get("radial_push", null), Vector3.ZERO)
	var origin_delta := _vec3_from_array(xf.get("origin_delta", null), target_origin - ref_origin)

	if is_identity:
		instance.transform = Transform3D(Basis.IDENTITY, inverse_origin) * mesh_node.transform
	else:
		# Exact per-bone local non-uniform transform about the bone's reference origin:
		# p_local = (target_origin + inverse_origin + radial_push) + S * (p_ref - ref_origin)
		var mesh_pos := mesh_node.transform.origin
		var scaled_basis := Basis.from_scale(scale_vec) * mesh_node.transform.basis
		var local_pos := target_origin + inverse_origin + radial_push + Vector3(
			(mesh_pos.x - ref_origin.x) * scale_vec.x,
			(mesh_pos.y - ref_origin.y) * scale_vec.y,
			(mesh_pos.z - ref_origin.z) * scale_vec.z
		)
		instance.transform = Transform3D(scaled_basis, local_pos)

	wrapper.set_meta("m3_bone_transform_applied", true)
	wrapper.set_meta("m3_bone_name", bone)
	wrapper.set_meta("m3_bone_scale", scale_vec)
	wrapper.set_meta("m3_origin_delta", origin_delta)
	wrapper.set_meta("m3_radial_push", radial_push)
	wrapper.set_meta("m3_layer_clearance_m", layer_clearance_m)
	wrapper.set_meta("m3_is_identity", is_identity)

	wrapper.add_child(instance)
	instance.owner = wrapper
	source.free()

	var packed := PackedScene.new()
	var ok := packed.pack(wrapper) == OK
	wrapper.free()
	if not ok:
		return null
	if _part_template_cache.size() >= MAX_CACHED_PART_TEMPLATES:
		_part_template_cache.erase(_part_template_cache.keys()[0])
	_part_template_cache[cache_key] = packed
	return packed


## The fitted shell keeps its own materials. Override only declared textile
## surfaces, per instance, with the authored vertex colours still active.
static func apply_dyes_to_mount(node: Node, asset_id: String, dyes: Dictionary) -> void:
	var channels: Dictionary = {"cloth_primary": "primary_dye", "cloth_secondary": "secondary_dye"} if V7_CGRIP_GLOVE_CATALOG.has(asset_id) else _baked_item(asset_id).get("dye_channels", {})
	var pending: Array[Node] = [node]
	node.set_meta("wardrobe_sync_managed", true)
	node.set_meta("r6_wardrobe_asset_id", asset_id)
	while not pending.is_empty():
		var current: Node = pending.pop_back()
		pending.append_array(current.get_children())
		if not current is MeshInstance3D or current.mesh == null:
			continue
		for surface: int in range(current.mesh.get_surface_count()):
			var authored: Material = current.mesh.surface_get_material(surface)
			if not authored is StandardMaterial3D:
				continue
			var channel: String = str(channels.get(authored.resource_name, ""))
			if not dyes.has(channel):
				if current.get_surface_override_material(surface) != null:
					current.set_surface_override_material(surface, null)
				continue
			var tinted: StandardMaterial3D = authored.duplicate()
			tinted.albedo_color = Color.html(str(dyes[channel]))
			current.set_surface_override_material(surface, tinted)


static func validate_outfit(body_recipe: Dictionary, outfit: Dictionary) -> Dictionary:
	var race_id := str(body_recipe.get("raceId", body_recipe.get("race_id", "")))
	var raw: Variant = body_recipe.get("bodyProfile", {})
	if not raw is Dictionary:
		return {"ok": false, "reason": "unverified_body_profile"}
	var body: Dictionary = raw.duplicate()
	if body_recipe.has("heightScale"):
		body["heightScale"] = body_recipe["heightScale"]
	var accepted: Array[String] = []
	for slot: String in outfit:
		var pick: Variant = outfit[slot]
		if not pick is Dictionary:
			return {"ok": false, "reason": "invalid_wardrobe_selection", "host_slot": slot}
		var id := str(pick.get("asset_id", ""))
		if id.is_empty():
			continue
		var fit := inspect_fit(race_id, id, slot, body)
		if not fit.ok:
			return fit
		for prior: String in accepted:
			if not conflict_reason(prior, id).is_empty():
				return {"ok": false, "reason": "wardrobe_layer_intersection", "asset_id": id, "against": prior}
		accepted.append(id)
	return {"ok": true, "asset_ids": accepted}


static func _build_quad_material(mat_key: String, spec: Dictionary) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.resource_name = mat_key
	mat.vertex_color_use_as_albedo = true
	mat.albedo_color = Color(1.0, 1.0, 1.0, float(spec.get("alpha", 1.0)))
	mat.metallic = float(spec.get("metallic", 0.0))
	mat.roughness = float(spec.get("roughness", 0.88))
	if mat.albedo_color.a < 0.99:
		mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	var emissive: Variant = spec.get("emissive", null)
	if emissive is Array and (emissive as Array).size() >= 3:
		mat.emission_enabled = true
		mat.emission = Color(float(emissive[0]), float(emissive[1]), float(emissive[2]))
	return mat


static func _load_voxel_quads_visual(envelope: Dictionary) -> Node3D:
	var size: int = int(envelope.get("bytes", 0))
	if size < 11 or size > MAX_BAKE_BYTES:
		return null
	var packed := Marshalls.base64_to_raw(str(envelope.get("quadsGzip", "")))
	if packed.is_empty():
		return null
	var bytes := packed.decompress(size, FileAccess.COMPRESSION_GZIP)
	if bytes.size() != size:
		return null
	var hasher := HashingContext.new()
	hasher.start(HashingContext.HASH_SHA256)
	hasher.update(bytes)
	if hasher.finish().hex_encode() != str(envelope.get("sha256", "")):
		return null

	var vox_m: float = float(envelope.get("vox", 0.01))
	var pal_raw: Array = envelope.get("palette", [])
	var palette := PackedColorArray()
	palette.resize(pal_raw.size())
	for pi: int in range(pal_raw.size()):
		var rgb: int = int(pal_raw[pi])
		palette[pi] = Color(
			float((rgb >> 16) & 0xFF) / 255.0,
			float((rgb >> 8) & 0xFF) / 255.0,
			float(rgb & 0xFF) / 255.0,
			1.0
		)

	var mat_specs: Dictionary = envelope.get("materials", {})
	var materials := {}
	for mk: String in mat_specs:
		materials[mk] = _build_quad_material(mk, mat_specs[mk] as Dictionary)

	var root_node := Node3D.new()
	root_node.name = "VoxelQuadsRoot"
	var offset := 0
	for part_raw: Variant in envelope.get("parts", []):
		if not part_raw is Dictionary:
			continue
		var part: Dictionary = part_raw
		var arr_mesh := ArrayMesh.new()
		var surface_idx := 0
		for surf_raw: Variant in part.get("surfaces", []):
			if not surf_raw is Dictionary:
				continue
			var surf: Dictionary = surf_raw
			var quad_count: int = int(surf.get("quads", 0))
			if quad_count <= 0 or offset + quad_count * 11 > size:
				root_node.free()
				return null
			var verts := PackedVector3Array()
			var norms := PackedVector3Array()
			var cols := PackedColorArray()
			var idxs := PackedInt32Array()
			verts.resize(quad_count * 4)
			norms.resize(quad_count * 4)
			cols.resize(quad_count * 4)
			idxs.resize(quad_count * 6)
			for qi: int in range(quad_count):
				var o := offset + qi * 11
				var di := bytes.decode_u8(o)
				if di >= QUAD_DIRS.size():
					root_node.free()
					return null
				var k := bytes.decode_s16(o + 1)
				var u0 := bytes.decode_s16(o + 3)
				var v0 := bytes.decode_s16(o + 5)
				var w := bytes.decode_u8(o + 7)
				var h := bytes.decode_u8(o + 8)
				var ci := bytes.decode_u16(o + 9)
				var col: Color = palette[ci] if ci < palette.size() else Color.WHITE
				var dir: Dictionary = QUAD_DIRS[di]
				var n: Vector3 = dir["n"]
				var d_ax: int = int(dir["d"])
				var u_ax: int = int(dir["u"])
				var v_ax: int = int(dir["v"])
				var face_pos: float = float(k + (1 if int(dir["s"]) > 0 else 0)) * vox_m
				var u_a: float = float(u0) * vox_m
				var u_b: float = float(u0 + w) * vox_m
				var v_a: float = float(v0) * vox_m
				var v_b: float = float(v0 + h) * vox_m

				var p0 := Vector3.ZERO
				var p1 := Vector3.ZERO
				var p2 := Vector3.ZERO
				var p3 := Vector3.ZERO
				p0[d_ax] = face_pos; p0[u_ax] = u_a; p0[v_ax] = v_a
				p1[d_ax] = face_pos; p1[u_ax] = u_b; p1[v_ax] = v_a
				p2[d_ax] = face_pos; p2[u_ax] = u_b; p2[v_ax] = v_b
				p3[d_ax] = face_pos; p3[u_ax] = u_a; p3[v_ax] = v_b

				var vb := qi * 4
				verts[vb] = p0
				verts[vb + 1] = p1
				verts[vb + 2] = p2
				verts[vb + 3] = p3
				norms[vb] = n
				norms[vb + 1] = n
				norms[vb + 2] = n
				norms[vb + 3] = n
				cols[vb] = col
				cols[vb + 1] = col
				cols[vb + 2] = col
				cols[vb + 3] = col

				# Godot 4 clockwise front-face winding (since u x v == +n)
				var ib := qi * 6
				idxs[ib] = vb
				idxs[ib + 1] = vb + 2
				idxs[ib + 2] = vb + 1
				idxs[ib + 3] = vb
				idxs[ib + 4] = vb + 3
				idxs[ib + 5] = vb + 2

			offset += quad_count * 11
			var arrays := []
			arrays.resize(Mesh.ARRAY_MAX)
			arrays[Mesh.ARRAY_VERTEX] = verts
			arrays[Mesh.ARRAY_NORMAL] = norms
			arrays[Mesh.ARRAY_COLOR] = cols
			arrays[Mesh.ARRAY_INDEX] = idxs
			arr_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
			var mat_key := str(surf.get("mat", "matte_voxel"))
			var mat: StandardMaterial3D = materials.get(mat_key, null)
			if mat == null:
				mat = _build_quad_material(mat_key, {})
				materials[mat_key] = mat
			arr_mesh.surface_set_material(surface_idx, mat)
			surface_idx += 1

		var mi := MeshInstance3D.new()
		mi.name = str(part.get("name", "Part"))
		mi.mesh = arr_mesh
		root_node.add_child(mi)
	return root_node


static func _load_visual(path: String) -> Node3D:
	if not _path_exists(path):
		return null
	var envelope: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
	if not envelope is Dictionary:
		return null
	if str(envelope.get("format", "")) == "voxel_quads_v1":
		return _load_voxel_quads_visual(envelope)
	var size: int = int(envelope.get("bytes", 0))
	if size < 20 or size > MAX_BAKE_BYTES:
		return null
	var packed := Marshalls.base64_to_raw(str(envelope.get("glbGzip", "")))
	if packed.is_empty():
		return null
	var bytes := packed.decompress(size, FileAccess.COMPRESSION_GZIP)
	if bytes.size() != size:
		return null
	var hasher := HashingContext.new()
	hasher.start(HashingContext.HASH_SHA256)
	hasher.update(bytes)
	if hasher.finish().hex_encode() != str(envelope.get("sha256", "")):
		return null
	var document := GLTFDocument.new()
	var state := GLTFState.new()
	if document.append_from_buffer(bytes, path.get_base_dir(), state) != OK:
		return null
	return document.generate_scene(state) as Node3D


static func _visual_template(path: String) -> PackedScene:
	if _visual_cache.has(path):
		return _visual_cache[path]
	var source := _load_visual(path)
	if source == null:
		return null
	var children: Array[Node] = source.get_children()
	while not children.is_empty():
		var child: Node = children.pop_back()
		child.owner = source
		children.append_array(child.get_children())
	var template := PackedScene.new()
	var packed := template.pack(source) == OK
	source.free()
	if not packed:
		return null
	if _visual_cache.size() >= MAX_CACHED_VISUALS:
		_visual_cache.erase(_visual_cache.keys()[0])
	_visual_cache[path] = template
	return template


static func _bind_mesh(anchor: BoneAttachment3D, mesh: MeshInstance3D, skeleton: Skeleton3D, bone: String,
		body_region: String = "", is_protected: bool = false) -> MeshInstance3D:
	var index := skeleton.find_bone(bone)
	anchor.bone_name = bone
	var instance := MeshInstance3D.new()
	instance.name = mesh.name
	instance.mesh = mesh.mesh
	instance.transform = skeleton.get_bone_global_rest(index).affine_inverse() * mesh.transform
	if not body_region.is_empty() and not is_protected:
		instance.set_meta("body_region", body_region)
		instance.set_meta("coverable_body_region", true)
	else:
		instance.set_meta("protected_body_region", true)
	anchor.add_child(instance)
	return instance


static func make_species_body(race_id: String, bare: bool = false, skeleton: Skeleton3D = null) -> Node3D:
	_read_index()
	var features: Dictionary = _baked_race(race_id).get("species_features", {})
	var path: String = str(features.get("bare_body" if bare else "dressed_body", ""))
	var bindings: Dictionary = features.get("bare_bones" if bare else "dressed_bones", {})
	return _make_fitted_body(path, bindings, skeleton, AASIMAR)


static func make_fitted_body(race_id: String, skeleton: Skeleton3D) -> Node3D:
	_read_index()
	var shape: Dictionary = _baked_race(race_id).get("fitted_body", {})
	return _make_fitted_body(str(shape.get("mesh", "")), shape.get("bones", {}), skeleton, race_id)


static func _make_fitted_body(path: String, bindings: Dictionary, skeleton: Skeleton3D, race_id: String) -> Node3D:
	var template := _visual_template(path)
	if template == null:
		return null
	var source := template.instantiate() as Node3D
	source.set_meta("r6_body_race_id", race_id)
	source.set_meta("r6_halo_detached", race_id == AASIMAR)
	source.set_meta("preserve_authored_materials", true)
	if skeleton == null:
		return source
	var protected := _protected_regions_for_race(race_id)
	var body := Node3D.new()
	body.name = "R6FittedBody"
	body.set_meta("r6_body_race_id", race_id)
	body.set_meta("v7_style_id", V7_STYLE_ID)
	body.set_meta("canonical_v7", true)
	body.set_meta("r6_halo_detached", race_id == AASIMAR)
	body.set_meta("preserve_authored_materials", true)
	for part_name: String in bindings:
		var bone: String = bindings[part_name]
		var mesh := source.find_child(part_name, true, false) as MeshInstance3D
		if skeleton.find_bone(bone) < 0 or mesh == null or mesh.mesh == null:
			body.free()
			source.free()
			return null
		var anchor := BoneAttachment3D.new()
		anchor.name = part_name + "Mount"
		anchor.use_external_skeleton = true
		anchor.external_skeleton = NodePath("../..")
		var is_species_accent := part_name.begins_with("Clasp")
		var region := "" if is_species_accent else str(BONE_TO_BODY_REGION.get(bone, ""))
		var is_protected := is_species_accent or region.is_empty() or protected.has(region)
		_bind_mesh(anchor, mesh, skeleton, bone, region, is_protected)
		body.add_child(anchor)
	source.free()
	return body # Caller adds this to the supplied skeleton.


## Synchronizes coverable body region visibility on `R6FittedBody` with
## `CharacterAssembler.masked_zone_refcount`, while strictly preserving
## AlwaysVisible (`HEAD`, `NECK`, `HAND_L`, `HAND_R`) and `SpeciesFeatureGuard`.
static func sync_body_occlusion(skeleton: Skeleton3D, masked_refcounts: Dictionary, race_id: String = "") -> Dictionary:
	var hidden: Array[String] = []
	var visible_regs: Array[String] = []
	var protected_intact := true
	if skeleton == null:
		return {"ok": false, "hidden_regions": hidden, "visible_regions": visible_regs, "protected_intact": protected_intact}
	var body := skeleton.get_node_or_null("R6FittedBody") as Node3D
	if body == null:
		return {"ok": true, "hidden_regions": hidden, "visible_regions": visible_regs, "protected_intact": protected_intact}
	var resolved_race := race_id if not race_id.is_empty() else str(body.get_meta("r6_body_race_id", ""))
	var protected := _protected_regions_for_race(resolved_race)
	for mesh: MeshInstance3D in body.find_children("*", "MeshInstance3D", true, false):
		var reg := str(mesh.get_meta("body_region", "")).strip_edges().to_upper()
		if reg.is_empty() or bool(mesh.get_meta("protected_body_region", false)) or protected.has(reg):
			mesh.visible = true
			if not mesh.visible:
				protected_intact = false
			continue
		var should_hide := int(masked_refcounts.get(reg, 0)) > 0
		mesh.visible = not should_hide
		if should_hide:
			if not hidden.has(reg):
				hidden.append(reg)
		else:
			if not visible_regs.has(reg):
				visible_regs.append(reg)
	return {
		"ok": true,
		"hidden_regions": hidden,
		"visible_regions": visible_regs,
		"protected_intact": protected_intact,
	}


static func clear_species_features(skeleton: Skeleton3D) -> void:
	if skeleton == null:
		return
	var old := skeleton.get_node_or_null(HALO_NODE)
	if old != null:
		old.free()


static func mount_species_features(avatar_root: Node3D, skeleton: Skeleton3D, race_id: String) -> Dictionary:
	if race_id != AASIMAR:
		clear_species_features(skeleton)
		return {"ok": true, "applied": false}
	if avatar_root == null or skeleton == null or skeleton.find_bone("head") < 0:
		return {"ok": false, "reason": "missing_species_head_bone"}
	var fitted := skeleton.get_node_or_null("R6FittedBody")
	var detached := bool(avatar_root.get_meta("r6_halo_detached", false)) or (fitted != null and bool(fitted.get_meta("r6_halo_detached", false)))
	if not detached:
		return {"ok": false, "reason": "aasimar_body_with_welded_halo"}
	_read_index()
	var features: Dictionary = _baked_race(race_id).get("species_features", {})
	var previous := skeleton.get_node_or_null(HALO_NODE)
	if previous != null:
		return {"ok": true, "applied": true, "node": previous, "shoulder_half_width_m": features.get("shoulder_half_width_m")}
	var template := _visual_template(str(features.get("halo", "")))
	if template == null:
		return {"ok": false, "reason": "missing_aasimar_halo_mesh"}
	var source := template.instantiate() as Node3D
	var mesh := source.find_child("Halo", true, false) as MeshInstance3D
	if source is MeshInstance3D and source.name == "Halo":
		mesh = source
	if mesh == null or mesh.mesh == null:
		source.free()
		return {"ok": false, "reason": "invalid_aasimar_halo_mesh"}
	var anchor := BoneAttachment3D.new()
	anchor.name = HALO_NODE
	anchor.set_meta("floating_accent_id", features.get("id"))
	anchor.set_meta("wardrobe_sync_managed", true)
	anchor.set_meta("preserve_authored_materials", true)
	_bind_mesh(anchor, mesh, skeleton, "head", "", true)
	source.free()
	skeleton.add_child(anchor)
	return {"ok": true, "applied": true, "node": anchor, "shoulder_half_width_m": features.get("shoulder_half_width_m")}
