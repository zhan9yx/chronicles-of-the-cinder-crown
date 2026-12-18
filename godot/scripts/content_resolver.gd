class_name ContentResolver
extends Node

## Runtime nonphysical asset use-kind & preview route resolver (Blueprint §3.5 403B).
##
## Implements `resolve_use(entry, capabilities) -> Physical | Effect | UI | Data | Blocked`
## matching `src/core/asset_runtime/WorldAssetPolicy.js` and `scripts/export/lib/preview-routes.mjs`.
##
## Invariants:
## - Weather, water effects, and facial expressions route to real engine drivers (`Effect`).
## - Story, polities, wardrobe, layout planners, and maritime encounters route to
##   journal / map / try-on / scene event targets (`UI` or `Data`).
## - Pure data records NEVER resolve to `Physical`.
## - Engineering stubs NEVER appear on the default visible page (`Blocked`, `visible_default=false`).
## - Missing demonstration/runtime capability hides the entry (`Blocked`) with explicit `reason`.

const USE_PHYSICAL: String = "Physical"
const USE_EFFECT: String = "Effect"
const USE_UI: String = "UI"
const USE_DATA: String = "Data"
const USE_BLOCKED: String = "Blocked"

const PACK_SYSTEMS: Dictionary = {
	"pack_c1_weather_curtains_volumetric": "weather_fx",
	"pack_c7_water_cascade_weather_recipes": "water_weather_fx",
	"pack_c7_race_facial_expressions": "avatar_expression",
}

const SYSTEM_ROUTES: Dictionary = {
	"weather_fx": {
		"use_kind": USE_EFFECT,
		"target": "weather_driver",
		"route": "effect://weather_driver",
		"required_capability": "weather_driver",
	},
	"water_weather_fx": {
		"use_kind": USE_EFFECT,
		"target": "water_effect_driver",
		"route": "effect://water_effect_driver",
		"required_capability": "water_effect_driver",
	},
	"avatar_expression": {
		"use_kind": USE_EFFECT,
		"target": "facial_driver",
		"route": "effect://facial_driver",
		"required_capability": "facial_driver",
	},
	"story_data": {
		"use_kind": USE_DATA,
		"target": "journal_view",
		"route": "ui://journal_view",
		"required_capability": "journal_ui",
	},
	"polity_ui": {
		"use_kind": USE_UI,
		"target": "world_map_view",
		"route": "ui://world_map_view",
		"required_capability": "map_ui",
	},
	"wardrobe_ui": {
		"use_kind": USE_UI,
		"target": "wardrobe_tryon_view",
		"route": "ui://wardrobe_tryon_view",
		"required_capability": "wardrobe_tryon_ui",
	},
	"layout": {
		"use_kind": USE_DATA,
		"target": "world_map_view",
		"route": "data://layout_planner",
		"required_capability": "map_ui",
	},
	"marine_encounter": {
		"use_kind": USE_UI,
		"target": "scene_event_director",
		"route": "event://scene_event_director",
		"required_capability": "scene_event_director",
	},
}

var _weather_id_re: RegEx = null
var _stub_id_re: RegEx = null


func _ensure_regexes() -> void:
	if _weather_id_re == null:
		_weather_id_re = RegEx.new()
		_weather_id_re.compile("^(c1_weather_|c7_atmo_|c[34]_\\w+_weather_)")
	if _stub_id_re == null:
		_stub_id_re = RegEx.new()
		_stub_id_re.compile("(?i)(^|_)(stub|test_stub|engineering_stub|debug_probe|placeholder_fixture)(_|$)")


func default_capabilities() -> Dictionary:
	return {
		"weather_driver": true,
		"water_effect_driver": true,
		"facial_driver": true,
		"journal_ui": true,
		"map_ui": true,
		"wardrobe_tryon_ui": true,
		"scene_event_director": true,
		"physical_mesh": true,
	}


func is_engineering_stub(entry: Dictionary) -> bool:
	_ensure_regexes()
	if bool(entry.get("isStub", false)) or bool(entry.get("is_stub", false)) or bool(entry.get("engineering_stub", false)):
		return true
	var status: String = str(entry.get("status", "")).to_lower()
	if status == "stub" or status == "engineering_stub" or status == "test_stub":
		return true
	var category: String = str(entry.get("category", "")).to_lower()
	if category == "stub" or category == "engineering_stub" or category == "test_stub":
		return true
	var asset_id: String = str(entry.get("assetId", entry.get("id", "")))
	return _stub_id_re.search(asset_id) != null


func replacement_system(pack_id: String, entry: Dictionary) -> String:
	_ensure_regexes()
	if PACK_SYSTEMS.has(pack_id):
		return str(PACK_SYSTEMS[pack_id])
	var asset_id: String = str(entry.get("assetId", entry.get("id", "")))
	var category: String = str(entry.get("category", ""))
	var base_class: String = str(entry.get("baseClass", ""))
	if category == "weather_curtain" or base_class == "VolumetricWeatherCurtainProfileBase" or _weather_id_re.search(asset_id) != null:
		return "weather_fx"
	if asset_id.begins_with("c1_settle_planner_"):
		return "layout"
	if base_class == "PolityNationArchetype" or asset_id.begins_with("c1_settle_polity_"):
		return "polity_ui"
	if asset_id.begins_with("c7_wzone_atlas_"):
		return "wardrobe_ui"
	if category == "narrative":
		return "story_data"
	if asset_id == "c2_sea_encounter_humpback_whale_spout_pod":
		return "marine_encounter"
	return ""


func resolve_use(entry: Dictionary, capabilities: Dictionary = {}) -> Dictionary:
	var caps: Dictionary = capabilities if not capabilities.is_empty() else default_capabilities()
	var asset_id: String = str(entry.get("assetId", entry.get("id", "")))
	var pack_id: String = str(entry.get("packId", entry.get("pack_id", "")))

	if is_engineering_stub(entry):
		return {
			"asset_id": asset_id,
			"pack_id": pack_id,
			"use_kind": USE_BLOCKED,
			"system": "engineering_stub",
			"target": "none",
			"route": "hidden://engineering_stub",
			"required_capability": "",
			"visible_default": false,
			"reason": "EngineeringStubHiddenFromDefaultPage",
		}

	var sys: String = replacement_system(pack_id, entry)
	if not sys.is_empty() and SYSTEM_ROUTES.has(sys):
		var spec: Dictionary = SYSTEM_ROUTES[sys]
		var req_cap: String = str(spec["required_capability"])
		if not bool(caps.get(req_cap, false)):
			return {
				"asset_id": asset_id,
				"pack_id": pack_id,
				"use_kind": USE_BLOCKED,
				"system": sys,
				"target": str(spec["target"]),
				"route": "hidden://missing_capability",
				"required_capability": req_cap,
				"visible_default": false,
				"reason": "MissingCapability:" + req_cap,
			}
		return {
			"asset_id": asset_id,
			"pack_id": pack_id,
			"use_kind": str(spec["use_kind"]),
			"system": sys,
			"target": str(spec["target"]),
			"route": str(spec["route"]),
			"required_capability": req_cap,
			"visible_default": true,
			"reason": "",
		}

	# Pure data records MUST NEVER be treated as Physical world objects.
	if bool(entry.get("pure_record", false)) or bool(entry.get("is_record", false)) or str(entry.get("category", "")).to_lower() == "data_record":
		var rec_cap: String = "journal_ui"
		if not bool(caps.get(rec_cap, false)):
			return {
				"asset_id": asset_id,
				"pack_id": pack_id,
				"use_kind": USE_BLOCKED,
				"system": "data_record",
				"target": "journal_view",
				"route": "hidden://missing_capability",
				"required_capability": rec_cap,
				"visible_default": false,
				"reason": "MissingCapability:" + rec_cap,
			}
		return {
			"asset_id": asset_id,
			"pack_id": pack_id,
			"use_kind": USE_DATA,
			"system": "data_record",
			"target": "journal_view",
			"route": "data://record_store",
			"required_capability": rec_cap,
			"visible_default": true,
			"reason": "",
		}

	if not bool(caps.get("physical_mesh", false)):
		return {
			"asset_id": asset_id,
			"pack_id": pack_id,
			"use_kind": USE_BLOCKED,
			"system": "physical",
			"target": "world_mesh",
			"route": "hidden://missing_capability",
			"required_capability": "physical_mesh",
			"visible_default": false,
			"reason": "MissingCapability:physical_mesh",
		}

	return {
		"asset_id": asset_id,
		"pack_id": pack_id,
		"use_kind": USE_PHYSICAL,
		"system": "physical",
		"target": "world_mesh",
		"route": "world://physical_mesh",
		"required_capability": "physical_mesh",
		"visible_default": true,
		"reason": "",
	}


func filter_default_gallery(entries: Array, capabilities: Dictionary = {}) -> Array:
	var out: Array = []
	for item in entries:
		if item is Dictionary:
			var res: Dictionary = resolve_use(item as Dictionary, capabilities)
			if bool(res.get("visible_default", false)) and str(res.get("use_kind", "")) != USE_BLOCKED:
				out.append(res)
	return out
