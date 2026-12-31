class_name SeedVesselFillSpine
extends Node3D

## WP-MATTER Single Authoritative Composable Vessel & Matter Fill Spine.
##
## Mounts onto ANY empty closed-shell asset declaring `fluidContainers` (`closedShell: true`)
## plus optional `defaultRecipe` (or dynamic runtime fill), covering all 7 container-matter domains:
##   1. Beverages & Food
##   2. Alchemy, Ink & Dye
##   3. Civic & Environmental Water
##   4. Cooking & Forge
##   5. Granular & Bulk Storage
##   6. Botanical Planters
##   7. Lighting & Fuel
##
## 3-Tier RTX 4060 Performance LOD:
##   - TIER_FAR_BATCHED (> 8m or static tabletop): 0 physics bodies, batched MultiMeshInstance3D
##     garnishes with gentle shader bobbing.
##   - TIER_NEAR_INTERACTIVE (<= 8m, held/tilted/poured/stirred): real tilt-slosh meniscus normal,
##     smooth damped analytic surface buoyancy for micro-garnishes (0 Jolt jitter), mg-exact
##     FluidInteraction pouring/mixing, and thermal ΔT signal hook for SeedStatusVfxPresenter.
##   - TIER_MACRO_BUOYANT (large basins/barrels/boats): delegates macro rigid bodies cleanly
##     to existing `BuoyantBody` (zero parallel buoyancy code).
##
## Governance invariants:
##   - Strictly 0 StandardMaterial3D / ORMMaterial3D calls (single shared ShaderMaterial ->
##     `res://shaders/seed_matter_surface.gdshader`, zero hint_screen_texture overhead).
##   - Strictly 0 ParticleProcessMaterial references.
##   - Deterministic teardown with 0 orphan node leaks (`orphan_delta == 0`).

const MATTER_SHADER_PATH: String = "res://shaders/seed_matter_surface.gdshader"
const MATTER_MATERIALS_PATH: String = "res://data/matter/matter_materials.v1.json"
const VESSEL_RECIPES_PATH: String = "res://data/matter/vessel_recipes.v1.json"
const FALLBACK_MATTER_MATERIALS_PATH: String = "../data/matter/matter_materials.v1.json"
const FALLBACK_VESSEL_RECIPES_PATH: String = "../data/matter/vessel_recipes.v1.json"

const LocalGeometry = preload("res://scripts/seed_local_geometry.gd")
const BuoyantBodyScript = preload("res://scripts/buoyant_body.gd")

const LOD_NEAR_DISTANCE_M: float = 8.0
const LOD_MACRO_DISTANCE_M: float = 28.0
const DRY_FILL_EPSILON: float = 0.002
const GOLDEN_ANGLE_RAD: float = 2.399963229728653

enum LodTier {
	TIER_FAR_BATCHED = 0,
	TIER_NEAR_INTERACTIVE = 1,
	TIER_MACRO_BUOYANT = 2,
}

signal vessel_fill_changed(vessel_id: String, fill_ratio: float, matter_id: String)
signal thermal_vfx_signal_updated(vessel_id: String, signal_payload: Dictionary)

static var _matter_root_cache: Dictionary = {}
static var _recipe_root_cache: Dictionary = {}
static var _catalogs_loaded: bool = false
static var _shared_shader: Shader = null
static var _garnish_mesh_cache: Dictionary = {}

var _fluid_interaction: Node = null
var _vessels: Dictionary = {}
var _ambient_temp_c: float = 18.0
var _sim_time: float = 0.0
var _last_camera_pos: Vector3 = Vector3(0.0, 1.6, 4.0)


# ==============================================================================
# Static SSOT Loaders & Pure Physics Helpers
# ==============================================================================

static func _load_json_dict(primary_path: String, fallback_path: String) -> Dictionary:
	for path_str: String in [primary_path, fallback_path]:
		if FileAccess.file_exists(path_str):
			var raw: String = FileAccess.get_file_as_string(path_str)
			if not raw.is_empty():
				var parsed: Variant = JSON.parse_string(raw)
				if parsed is Dictionary:
					return (parsed as Dictionary).duplicate(true)
	return {}


static func _ensure_catalogs_loaded() -> void:
	if _catalogs_loaded:
		return
	_catalogs_loaded = true
	_matter_root_cache = _load_json_dict(MATTER_MATERIALS_PATH, FALLBACK_MATTER_MATERIALS_PATH)
	_recipe_root_cache = _load_json_dict(VESSEL_RECIPES_PATH, FALLBACK_VESSEL_RECIPES_PATH)


static func load_matter_catalog() -> Dictionary:
	_ensure_catalogs_loaded()
	var mats: Variant = _matter_root_cache.get("materials", {})
	return (mats as Dictionary) if mats is Dictionary else {}


static func load_recipe_catalog() -> Dictionary:
	_ensure_catalogs_loaded()
	var recs: Variant = _recipe_root_cache.get("recipes", {})
	return (recs as Dictionary) if recs is Dictionary else {}


static func get_all_domains() -> Array[String]:
	_ensure_catalogs_loaded()
	var out: Array[String] = []
	var raw: Variant = _matter_root_cache.get("domains", [])
	if raw is Array:
		for d: Variant in (raw as Array):
			out.append(str(d))
	return out


static func get_matter_def(matter_id: String) -> Dictionary:
	var mats: Dictionary = load_matter_catalog()
	var key: String = matter_id.strip_edges()
	if mats.has(key) and mats[key] is Dictionary:
		return (mats[key] as Dictionary).duplicate(true)
	if mats.has("clear_water") and mats["clear_water"] is Dictionary:
		return (mats["clear_water"] as Dictionary).duplicate(true)
	return {
		"id": "clear_water",
		"domain": "civic_and_environmental_water",
		"matter_class": "liquid",
		"density_kg_m3": 1000.0,
		"viscosity": 0.10,
		"opacity": 0.46,
		"albedo_rgb": [0.30, 0.64, 0.74],
		"deep_rgb": [0.08, 0.24, 0.34],
		"roughness": 0.09,
		"metallic": 0.0,
		"emission_rgb": [0.0, 0.0, 0.0],
		"emission_energy": 0.0,
		"surface_layer": "none",
		"surface_layer_strength": 0.0,
		"heap_bump_m": 0.0,
		"default_temp_c": 14.0,
		"chemistry_tags": ["cold", "conductive", "edible"],
	}


static func get_recipe_def(recipe_id: String) -> Dictionary:
	var recs: Dictionary = load_recipe_catalog()
	var key: String = recipe_id.strip_edges()
	if recs.has(key) and recs[key] is Dictionary:
		return (recs[key] as Dictionary).duplicate(true)
	return {}


static func list_matter_ids() -> Array[String]:
	var out: Array[String] = []
	for k: Variant in load_matter_catalog().keys():
		out.append(str(k))
	out.sort()
	return out


static func list_recipe_ids() -> Array[String]:
	var out: Array[String] = []
	for k: Variant in load_recipe_catalog().keys():
		out.append(str(k))
	out.sort()
	return out


static func compute_archimedes_immersion(item_density_kg_m3: float, matter_density_kg_m3: float) -> float:
	var safe_matter_rho: float = maxf(matter_density_kg_m3, 1.0)
	var safe_item_rho: float = maxf(item_density_kg_m3, 1.0)
	return clampf(safe_item_rho / safe_matter_rho, 0.15, 0.92)


static func matter_class_to_id(matter_class: String) -> int:
	match matter_class.strip_edges().to_lower():
		"liquid":
			return 0
		"viscous":
			return 1
		"molten":
			return 2
		"granular":
			return 3
		"soil":
			return 4
		"ember":
			return 5
		_:
			return 0


static func surface_layer_to_mode(surface_layer: String) -> int:
	match surface_layer.strip_edges().to_lower():
		"milk_foam":
			return 1
		"ale_froth":
			return 2
		"oil_sheen":
			return 3
		"cream_swirl":
			return 4
		"slag_crust":
			return 5
		"frost_rim":
			return 6
		_:
			return 0


static func get_shared_matter_shader() -> Shader:
	if _shared_shader == null and ResourceLoader.exists(MATTER_SHADER_PATH):
		_shared_shader = ResourceLoader.load(MATTER_SHADER_PATH) as Shader
	return _shared_shader


static func release_static_caches() -> void:
	_matter_root_cache.clear()
	_recipe_root_cache.clear()
	_catalogs_loaded = false
	_garnish_mesh_cache.clear()
	_shared_shader = null


# ==============================================================================
# Spine Binding & Vessel Mounting API
# ==============================================================================

func bind_fluid_interaction(fluid_interaction: Node) -> void:
	_fluid_interaction = fluid_interaction


func get_fluid_interaction() -> Node:
	return _fluid_interaction


func set_ambient_temperature_c(temp_c: float) -> void:
	_ambient_temp_c = temp_c


func get_ambient_temperature_c() -> float:
	return _ambient_temp_c


func has_vessel(vessel_id: String) -> bool:
	return _vessels.has(vessel_id.strip_edges())


func get_vessel_count() -> int:
	return _vessels.size()


func list_vessel_ids() -> Array[String]:
	var out: Array[String] = []
	for k: Variant in _vessels.keys():
		out.append(str(k))
	out.sort()
	return out


## Mount a composable vessel fill runtime onto any empty closed-shell asset node.
## `spec` accepts canonical `fluidContainers[]` metadata (`closedShell`, `cavity`,
## `defaultRecipe`, `cavityShape`, `matterFillRole`, `rim`, `capacityMl` / `capacityL`),
## plus optional runtime overrides (`matter_id`, `initial_fill_ratio`, `start_dry`,
## `use_external_surface`, `store_id`, `macro_buoyant`).
func mount_vessel(shell_node: Node3D, spec: Dictionary) -> Dictionary:
	if shell_node == null or not is_instance_valid(shell_node):
		return {"ok": false, "reason": "invalid_shell_node"}

	var vessel_id: String = str(spec.get("id", spec.get("vessel_id", shell_node.name))).strip_edges()
	if vessel_id.is_empty():
		return {"ok": false, "reason": "empty_vessel_id"}

	var raw_closed: Variant = spec.get("closedShell", spec.get("closed_shell", true))
	var closed_shell: bool = bool(raw_closed) if raw_closed != null else true
	if not closed_shell:
		return {"ok": false, "vessel_id": vessel_id, "reason": "unclosed_shell_rejected"}

	if _vessels.has(vessel_id):
		unmount_vessel(vessel_id)

	var cavity: Dictionary = _normalize_cavity(spec)
	var recipe_id: String = str(spec.get("defaultRecipe", spec.get("default_recipe", spec.get("recipe_id", "")))).strip_edges()
	var recipe_def: Dictionary = get_recipe_def(recipe_id) if not recipe_id.is_empty() else {}

	var matter_id: String = str(spec.get("matter_id", "")).strip_edges()
	if matter_id.is_empty() and not recipe_def.is_empty():
		matter_id = str(recipe_def.get("matter_id", "clear_water")).strip_edges()
	if matter_id.is_empty():
		matter_id = _infer_default_matter_for_spec(spec)
	var matter_def: Dictionary = get_matter_def(matter_id)
	matter_id = str(matter_def.get("id", matter_id))

	var surface_layer: String = str(spec.get("surface_layer", "")).strip_edges()
	if surface_layer.is_empty() and not recipe_def.is_empty():
		surface_layer = str(recipe_def.get("surface_layer", ""))
	if surface_layer.is_empty():
		surface_layer = str(matter_def.get("surface_layer", "none"))

	var surface_layer_strength: float = float(spec.get(
		"surface_layer_strength",
		recipe_def.get("surface_layer_strength", matter_def.get("surface_layer_strength", 0.0))
	))
	var heap_bump_m: float = float(spec.get(
		"heap_bump_m",
		recipe_def.get("heap_bump_m", matter_def.get("heap_bump_m", 0.0))
	))
	var matter_temp_c: float = float(spec.get(
		"temp_c",
		recipe_def.get("temp_override_c", matter_def.get("default_temp_c", 18.0))
	))

	var start_dry: bool = bool(spec.get("start_dry", false))
	var init_fill_ratio: float = 0.0
	if not start_dry:
		if spec.has("initial_fill_ratio"):
			init_fill_ratio = clampf(float(spec.get("initial_fill_ratio", 0.0)), 0.0, 1.0)
		elif not recipe_def.is_empty():
			init_fill_ratio = clampf(float(recipe_def.get("default_fill_ratio", 0.0)), 0.0, 1.0)
		elif spec.has("matter_id"):
			init_fill_ratio = 0.75

	var capacity_ml: float = float(cavity["capacity_ml"])
	var density_kg_m3: float = maxf(float(matter_def.get("density_kg_m3", 1000.0)), 1.0)
	# 1 mL = 1e-6 m^3 -> mass_mg = capacity_ml * density_kg_m3
	var capacity_mg: int = maxi(int(round(capacity_ml * density_kg_m3)), 1)
	var init_mg: int = clampi(int(round(float(capacity_mg) * init_fill_ratio)), 0, capacity_mg)

	var store_id: String = str(spec.get("store_id", vessel_id)).strip_edges()
	var bind_ledger: bool = bool(spec.get("bind_ledger", true))
	var ledger_registered: bool = false
	if bind_ledger and _fluid_interaction != null and is_instance_valid(_fluid_interaction):
		if _fluid_interaction.has_method("has_store") and bool(_fluid_interaction.call("has_store", store_id)):
			ledger_registered = true
			if _fluid_interaction.has_method("get_fill_ratio"):
				init_fill_ratio = float(_fluid_interaction.call("get_fill_ratio", store_id))
			if _fluid_interaction.has_method("get_store_cap_mg"):
				capacity_mg = maxi(int(_fluid_interaction.call("get_store_cap_mg", store_id)), 1)
		elif _fluid_interaction.has_method("register_matter_store"):
			ledger_registered = bool(_fluid_interaction.call("register_matter_store", store_id, matter_id, capacity_mg, init_mg))

	var fill_root := Node3D.new()
	fill_root.name = "VesselFillRoot_" + _sanitize_node_name(vessel_id)
	fill_root.set_meta("vessel_fill_spine_id", vessel_id)
	fill_root.set_meta("vessel_matter_id", matter_id)
	fill_root.set_meta("vessel_recipe_id", recipe_id)
	shell_node.add_child(fill_root)

	var use_external_surface: bool = bool(spec.get("use_external_surface", false))
	var surface_mesh: MeshInstance3D = null
	var surface_mat: ShaderMaterial = null
	if not use_external_surface:
		surface_mat = _create_matter_surface_material(matter_def, surface_layer, surface_layer_strength, heap_bump_m, cavity)
		surface_mesh = MeshInstance3D.new()
		surface_mesh.name = "MatterFillSurface"
		surface_mesh.mesh = _build_cavity_surface_mesh(cavity)
		surface_mesh.material_override = surface_mat
		surface_mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		surface_mesh.set_meta("vessel_fill_surface", true)
		surface_mesh.set_meta("matter_id", matter_id)
		fill_root.add_child(surface_mesh)

	var garnishes_spec: Array = []
	if spec.has("garnishes") and spec["garnishes"] is Array:
		garnishes_spec = spec["garnishes"] as Array
	elif not recipe_def.is_empty() and recipe_def.get("garnishes", null) is Array:
		garnishes_spec = recipe_def["garnishes"] as Array

	var macro_capable: bool = bool(spec.get("macro_buoyant", recipe_def.get("macro_buoyant_capable", false)))
	if capacity_ml >= 25000.0:
		macro_capable = true

	var rec: Dictionary = {
		"id": vessel_id,
		"shell": shell_node,
		"fill_root": fill_root,
		"cavity": cavity,
		"recipe_id": recipe_id,
		"matter_id": matter_id,
		"matter_def": matter_def,
		"surface_layer": surface_layer,
		"surface_layer_strength": surface_layer_strength,
		"heap_bump_m": heap_bump_m,
		"matter_temp_c": matter_temp_c,
		"fill_ratio": init_fill_ratio,
		"capacity_ml": capacity_ml,
		"capacity_mg": capacity_mg,
		"store_id": store_id,
		"ledger_registered": ledger_registered,
		"use_external_surface": use_external_surface,
		"surface_mesh": surface_mesh,
		"surface_mat": surface_mat,
		"garnish_groups": [],
		"macro_bodies": [],
		"macro_buoyant_capable": macro_capable,
		"lod_tier": LodTier.TIER_FAR_BATCHED,
		"tilt_vec2": Vector2.ZERO,
		"slosh_vel": Vector2.ZERO,
		"slosh_amp": 0.0,
		"external_tilt": Vector2.ZERO,
		"sim_time": 0.0,
		"last_visual_lod": -1,
		"last_visual_fill_ratio": -1.0,
		"last_visual_matter_id": "",
		"last_visual_tilt_q": Vector2i(-99999, -99999),
		"last_visual_settled": false,
	}

	_build_garnish_groups(rec, garnishes_spec)
	_vessels[vessel_id] = rec
	_apply_vessel_visual_state(rec, true, 0.0)

	return {
		"ok": true,
		"vessel_id": vessel_id,
		"matter_id": matter_id,
		"recipe_id": recipe_id,
		"domain": str(matter_def.get("domain", "")),
		"matter_class": str(matter_def.get("matter_class", "liquid")),
		"surface_layer": surface_layer,
		"fill_ratio": init_fill_ratio,
		"capacity_ml": capacity_ml,
		"capacity_mg": capacity_mg,
		"store_id": store_id,
		"ledger_registered": ledger_registered,
		"garnish_group_count": (rec["garnish_groups"] as Array).size(),
		"lod_tier": int(rec["lod_tier"]),
	}


## Hydrate all empty closed-shell `fluidContainers[]` entries declared on an asset metadata dict.
func hydrate_asset_vessels(shell_node: Node3D, asset_meta: Dictionary, options: Dictionary = {}) -> Array[Dictionary]:
	var results: Array[Dictionary] = []
	if shell_node == null or not is_instance_valid(shell_node):
		return results
	var fcs: Variant = asset_meta.get("fluidContainers", asset_meta.get("fluid_containers", []))
	if not (fcs is Array):
		return results
	var id_prefix: String = str(options.get("id_prefix", "")).strip_edges()
	for idx: int in range((fcs as Array).size()):
		var raw: Variant = (fcs as Array)[idx]
		if not (raw is Dictionary):
			continue
		var fc: Dictionary = (raw as Dictionary).duplicate(true)
		var base_id: String = str(fc.get("id", "%s_fc_%d" % [shell_node.name, idx]))
		fc["id"] = ("%s:%s" % [id_prefix, base_id]) if not id_prefix.is_empty() else base_id
		for opt_k: Variant in options.keys():
			if str(opt_k) != "id_prefix" and not fc.has(opt_k):
				fc[opt_k] = options[opt_k]
		results.append(mount_vessel(shell_node, fc))
	return results


func unmount_vessel(vessel_id: String) -> bool:
	var key: String = vessel_id.strip_edges()
	if not _vessels.has(key):
		return false
	var rec: Dictionary = _vessels[key] as Dictionary
	_vessels.erase(key)
	_release_vessel_resources(rec)
	return true


func clear_all() -> void:
	var keys: Array = _vessels.keys()
	for k: Variant in keys:
		var rec: Dictionary = _vessels[k] as Dictionary
		_release_vessel_resources(rec)
	_vessels.clear()


func teardown() -> void:
	clear_all()
	_fluid_interaction = null


func _exit_tree() -> void:
	clear_all()


func _release_vessel_resources(rec: Dictionary) -> void:
	var macro_bodies: Array = rec.get("macro_bodies", []) as Array
	for mb_v: Variant in macro_bodies:
		if mb_v is Node and is_instance_valid(mb_v):
			var mb: Node = mb_v as Node
			if mb.get_parent() != null:
				mb.get_parent().remove_child(mb)
			mb.free()
	macro_bodies.clear()

	var groups: Array = rec.get("garnish_groups", []) as Array
	for g_v: Variant in groups:
		if not (g_v is Dictionary):
			continue
		var grp: Dictionary = g_v as Dictionary
		var mm_node: Variant = grp.get("multimesh_node", null)
		if mm_node is MultiMeshInstance3D and is_instance_valid(mm_node):
			var mmi: MultiMeshInstance3D = mm_node as MultiMeshInstance3D
			mmi.material_override = null
			mmi.multimesh = null
			if mmi.get_parent() != null:
				mmi.get_parent().remove_child(mmi)
			mmi.free()
		var gmat: Variant = grp.get("material", null)
		if gmat is ShaderMaterial:
			(gmat as ShaderMaterial).shader = null
		grp.clear()
	groups.clear()

	var smesh: Variant = rec.get("surface_mesh", null)
	if smesh is MeshInstance3D and is_instance_valid(smesh):
		var mi: MeshInstance3D = smesh as MeshInstance3D
		mi.material_override = null
		mi.mesh = null
		if mi.get_parent() != null:
			mi.get_parent().remove_child(mi)
		mi.free()

	var smat: Variant = rec.get("surface_mat", null)
	if smat is ShaderMaterial:
		(smat as ShaderMaterial).shader = null

	var froot: Variant = rec.get("fill_root", null)
	if froot is Node and is_instance_valid(froot):
		var fr: Node = froot as Node
		if fr.get_parent() != null:
			fr.get_parent().remove_child(fr)
		fr.free()

	rec.clear()


# ==============================================================================
# Runtime Fill, Pouring, Slosh, Macro Buoyancy, LOD & Thermal VFX Hooks
# ==============================================================================

func set_vessel_fill_ratio(vessel_id: String, ratio: float, immediate: bool = true) -> bool:
	var key: String = vessel_id.strip_edges()
	if not _vessels.has(key):
		return false
	var rec: Dictionary = _vessels[key] as Dictionary
	var clamped: float = clampf(ratio, 0.0, 1.0)
	rec["fill_ratio"] = clamped
	if _fluid_interaction != null and is_instance_valid(_fluid_interaction) and bool(rec.get("ledger_registered", false)):
		var store_id: String = str(rec["store_id"])
		var cap_mg: int = maxi(int(rec["capacity_mg"]), 1)
		var target_mg: int = clampi(int(round(float(cap_mg) * clamped)), 0, cap_mg)
		var cur_mg: int = maxi(int(_fluid_interaction.call("get_store_mass_mg", store_id)), 0)
		var diff_mg: int = target_mg - cur_mg
		if diff_mg > 0 and _fluid_interaction.has_method("inject_matter_mg"):
			_fluid_interaction.call("inject_matter_mg", store_id, str(rec["matter_id"]), diff_mg)
		elif diff_mg < 0 and _fluid_interaction.has_method("drain_matter_mg"):
			_fluid_interaction.call("drain_matter_mg", store_id, -diff_mg)
		if _fluid_interaction.has_method("get_fill_ratio"):
			rec["fill_ratio"] = float(_fluid_interaction.call("get_fill_ratio", store_id))
	_apply_vessel_visual_state(rec, immediate, 0.0)
	vessel_fill_changed.emit(key, float(rec["fill_ratio"]), str(rec["matter_id"]))
	return true


func sync_vessel_from_ledger(vessel_id: String, immediate: bool = true) -> float:
	var key: String = vessel_id.strip_edges()
	if not _vessels.has(key):
		return 0.0
	var rec: Dictionary = _vessels[key] as Dictionary
	if _fluid_interaction != null and is_instance_valid(_fluid_interaction) and bool(rec.get("ledger_registered", false)):
		var store_id: String = str(rec["store_id"])
		if _fluid_interaction.has_method("get_fill_ratio"):
			rec["fill_ratio"] = float(_fluid_interaction.call("get_fill_ratio", store_id))
		if _fluid_interaction.has_method("get_store_matter_id"):
			var ledger_matter: String = str(_fluid_interaction.call("get_store_matter_id", store_id))
			if not ledger_matter.is_empty() and ledger_matter != str(rec["matter_id"]):
				set_vessel_matter(key, ledger_matter, false)
	_apply_vessel_visual_state(rec, immediate, 0.0)
	return float(rec["fill_ratio"])


func set_vessel_matter(vessel_id: String, matter_id: String, sync_visual: bool = true) -> bool:
	var key: String = vessel_id.strip_edges()
	if not _vessels.has(key):
		return false
	var rec: Dictionary = _vessels[key] as Dictionary
	var mdef: Dictionary = get_matter_def(matter_id)
	rec["matter_id"] = str(mdef.get("id", matter_id))
	rec["matter_def"] = mdef
	rec["matter_temp_c"] = float(mdef.get("default_temp_c", 18.0))
	rec["surface_layer"] = str(mdef.get("surface_layer", "none"))
	rec["surface_layer_strength"] = float(mdef.get("surface_layer_strength", 0.0))
	rec["heap_bump_m"] = float(mdef.get("heap_bump_m", 0.0))

	var density: float = maxf(float(mdef.get("density_kg_m3", 1000.0)), 1.0)
	for grp_v: Variant in (rec["garnish_groups"] as Array):
		if grp_v is Dictionary:
			var grp: Dictionary = grp_v as Dictionary
			if str(grp["mount_mode"]) == "buoyant_surface":
				grp["immersion_fraction"] = compute_archimedes_immersion(float(grp["item_density_kg_m3"]), density)

	if rec.get("surface_mat", null) is ShaderMaterial:
		_sync_surface_shader_static_params(rec["surface_mat"] as ShaderMaterial, mdef, str(rec["surface_layer"]), float(rec["surface_layer_strength"]), float(rec["heap_bump_m"]), rec["cavity"] as Dictionary)

	if sync_visual:
		_apply_vessel_visual_state(rec, true, 0.0)
	return true


## Exact milligram-conserving transfer between two mounted vessels via FluidInteraction.
func pour_vessel_to_vessel(from_vessel_id: String, to_vessel_id: String, amount_mg: int) -> Dictionary:
	var fk: String = from_vessel_id.strip_edges()
	var tk: String = to_vessel_id.strip_edges()
	if not _vessels.has(fk) or not _vessels.has(tk):
		return {"ok": false, "reason": "unknown_vessel"}
	if _fluid_interaction == null or not is_instance_valid(_fluid_interaction) or not _fluid_interaction.has_method("pour_between_stores"):
		return {"ok": false, "reason": "fluid_interaction_unbound"}

	var src_rec: Dictionary = _vessels[fk] as Dictionary
	var dst_rec: Dictionary = _vessels[tk] as Dictionary
	var dst_was_dry: bool = float(dst_rec["fill_ratio"]) <= DRY_FILL_EPSILON
	var res: Dictionary = _fluid_interaction.call("pour_between_stores", str(src_rec["store_id"]), str(dst_rec["store_id"]), amount_mg, "rim") as Dictionary
	if bool(res.get("ok", false)):
		if dst_was_dry and int(res.get("accepted_mg", 0)) > 0:
			set_vessel_matter(tk, str(src_rec["matter_id"]), false)
			dst_rec["matter_temp_c"] = float(src_rec["matter_temp_c"])
		sync_vessel_from_ledger(fk, true)
		sync_vessel_from_ledger(tk, true)
		if int(res.get("accepted_mg", 0)) > 0:
			apply_slosh_impulse(tk, Vector2(0.18, -0.14))
		vessel_fill_changed.emit(fk, float(src_rec["fill_ratio"]), str(src_rec["matter_id"]))
		vessel_fill_changed.emit(tk, float(dst_rec["fill_ratio"]), str(dst_rec["matter_id"]))
	return res


func set_vessel_tilt(vessel_id: String, tilt_vec2: Vector2) -> void:
	var key: String = vessel_id.strip_edges()
	if not _vessels.has(key):
		return
	var rec: Dictionary = _vessels[key] as Dictionary
	rec["external_tilt"] = Vector2(clampf(tilt_vec2.x, -0.65, 0.65), clampf(tilt_vec2.y, -0.65, 0.65))
	if int(rec["lod_tier"]) == LodTier.TIER_NEAR_INTERACTIVE:
		rec["tilt_vec2"] = rec["external_tilt"]
		rec["slosh_amp"] = maxf(float(rec["slosh_amp"]), clampf((rec["external_tilt"] as Vector2).length() * 1.4, 0.0, 1.0))
		_apply_vessel_visual_state(rec, false, 0.0)


func apply_slosh_impulse(vessel_id: String, impulse_vec2: Vector2) -> void:
	var key: String = vessel_id.strip_edges()
	if not _vessels.has(key):
		return
	var rec: Dictionary = _vessels[key] as Dictionary
	var vel: Vector2 = rec["slosh_vel"] as Vector2
	rec["slosh_vel"] = vel + impulse_vec2
	rec["slosh_amp"] = clampf(float(rec["slosh_amp"]) + impulse_vec2.length(), 0.0, 1.0)


## Delegate a macro rigid body inside a large basin/barrel/boat directly to `BuoyantBody` (TIER_MACRO_BUOYANT).
func attach_macro_buoyant_body(
	vessel_id: String,
	preset_name: String = "wood_crate",
	local_offset: Vector3 = Vector3.ZERO,
	custom_extents: Vector3 = Vector3.ZERO,
	custom_density_kg_m3: float = -1.0
) -> BuoyantBodyScript:
	var key: String = vessel_id.strip_edges()
	if not _vessels.has(key):
		return null
	var rec: Dictionary = _vessels[key] as Dictionary
	var froot: Node3D = rec["fill_root"] as Node3D
	if froot == null or not is_instance_valid(froot):
		return null

	var body: BuoyantBodyScript = BuoyantBodyScript.new() as BuoyantBodyScript
	body.name = "MacroBuoyantBody_%d" % (rec["macro_bodies"] as Array).size()
	body.auto_apply_in_physics = false
	body.apply_preset(preset_name)
	if custom_extents.x > 0.0 and custom_extents.y > 0.0 and custom_extents.z > 0.0:
		body.box_extents = custom_extents
	if custom_density_kg_m3 > 0.0:
		body.body_density_kg_m3 = custom_density_kg_m3
	var mdef: Dictionary = rec["matter_def"] as Dictionary
	body.fluid_density_kg_m3 = maxf(float(mdef.get("density_kg_m3", 1000.0)), 1.0)
	var surf_local_y: float = _compute_surface_local_y(rec)
	body.position = Vector3(local_offset.x, surf_local_y + local_offset.y, local_offset.z)
	froot.add_child(body)
	var world_surf_y: float = (froot.global_transform * Vector3(0.0, surf_local_y, 0.0)).y if froot.is_inside_tree() else surf_local_y
	body.fluid_surface_y = world_surf_y

	(rec["macro_bodies"] as Array).append(body)
	rec["macro_buoyant_capable"] = true
	rec["lod_tier"] = LodTier.TIER_MACRO_BUOYANT
	return body


func step_vessels(camera_world_pos: Vector3, dt_s: float, ambient_temp_c: float = NAN) -> void:
	_last_camera_pos = camera_world_pos
	if not is_nan(ambient_temp_c):
		_ambient_temp_c = ambient_temp_c
	var dt: float = clampf(dt_s, 0.0, 0.25)
	_sim_time += dt

	var stale_ids: Array[String] = []
	for k: Variant in _vessels.keys():
		var vid: String = str(k)
		var rec: Dictionary = _vessels[vid] as Dictionary
		var shell: Variant = rec.get("shell", null)
		if shell == null or not is_instance_valid(shell) or not (shell is Node3D):
			stale_ids.append(vid)
			continue
		var shell_3d: Node3D = shell as Node3D
		var vpos: Vector3 = shell_3d.global_position if shell_3d.is_inside_tree() else shell_3d.position
		var dist_m: float = camera_world_pos.distance_to(vpos)
		var prev_tier: int = int(rec["lod_tier"])
		var next_tier: int = _resolve_lod_tier(rec, dist_m)
		rec["lod_tier"] = next_tier
		rec["sim_time"] = _sim_time

		var mdef: Dictionary = rec["matter_def"] as Dictionary
		var visc: float = clampf(float(mdef.get("viscosity", 0.2)), 0.05, 1.0)
		var mcls: int = matter_class_to_id(str(mdef.get("matter_class", "liquid")))

		if next_tier == LodTier.TIER_NEAR_INTERACTIVE:
			# Couple real shell tilt + damped harmonic slosh oscillator
			var shell_tilt := Vector2.ZERO
			if mcls <= 2:
				var up_local_in_world: Vector3 = shell_3d.global_transform.basis.y if shell_3d.is_inside_tree() else shell_3d.transform.basis.y
				var inv_b: Basis = (shell_3d.global_transform.basis if shell_3d.is_inside_tree() else shell_3d.transform.basis).transposed()
				var world_up_in_local: Vector3 = inv_b * Vector3.UP
				shell_tilt = Vector2(
					clampf(world_up_in_local.x / maxf(absf(world_up_in_local.y), 0.35), -0.55, 0.55),
					clampf(world_up_in_local.z / maxf(absf(world_up_in_local.y), 0.35), -0.55, 0.55)
				)
				if up_local_in_world.y < 0.9995:
					rec["slosh_amp"] = maxf(float(rec["slosh_amp"]), clampf((1.0 - up_local_in_world.y) * 2.5, 0.0, 1.0))
			var target_tilt: Vector2 = shell_tilt + (rec["external_tilt"] as Vector2)
			target_tilt = Vector2(clampf(target_tilt.x, -0.65, 0.65), clampf(target_tilt.y, -0.65, 0.65))
			var cur_tilt: Vector2 = rec["tilt_vec2"] as Vector2
			var slosh_v: Vector2 = rec["slosh_vel"] as Vector2
			var k_spring: float = lerpf(28.0, 9.0, visc)
			var c_damp: float = lerpf(3.4, 8.8, visc)
			var acc: Vector2 = (target_tilt - cur_tilt) * k_spring - slosh_v * c_damp
			slosh_v += acc * dt
			cur_tilt += slosh_v * dt
			cur_tilt = Vector2(clampf(cur_tilt.x, -0.65, 0.65), clampf(cur_tilt.y, -0.65, 0.65))
			rec["tilt_vec2"] = cur_tilt
			rec["slosh_vel"] = slosh_v
			rec["slosh_amp"] = maxf(0.0, float(rec["slosh_amp"]) * exp(-dt * lerpf(1.2, 3.8, visc)))
		elif next_tier == LodTier.TIER_FAR_BATCHED:
			rec["tilt_vec2"] = Vector2.ZERO
			rec["slosh_vel"] = Vector2.ZERO
			rec["slosh_amp"] = 0.0
		elif next_tier == LodTier.TIER_MACRO_BUOYANT:
			rec["tilt_vec2"] = (rec["external_tilt"] as Vector2) * 0.5
			rec["slosh_amp"] = maxf(0.0, float(rec["slosh_amp"]) * exp(-dt * 1.5))

		_step_macro_bodies(rec, next_tier, dt)
		var cur_fill_r: float = clampf(float(rec["fill_ratio"]), 0.0, 1.0)
		var cur_matter_id: String = str(rec["matter_id"])
		var cur_tilt_v: Vector2 = rec["tilt_vec2"] as Vector2
		var cur_tilt_q := Vector2i(int(round(cur_tilt_v.x * 1000.0)), int(round(cur_tilt_v.y * 1000.0)))
		var cur_slosh_amp: float = float(rec["slosh_amp"])
		var skip_static_far: bool = (
			next_tier == LodTier.TIER_FAR_BATCHED
			and cur_slosh_amp <= 1e-4
			and bool(rec.get("last_visual_settled", false))
			and int(rec.get("last_visual_lod", -1)) == next_tier
			and absf(float(rec.get("last_visual_fill_ratio", -1.0)) - cur_fill_r) <= 1e-5
			and str(rec.get("last_visual_matter_id", "")) == cur_matter_id
			and (rec.get("last_visual_tilt_q", Vector2i(-99999, -99999)) as Vector2i) == cur_tilt_q
		)
		if not skip_static_far:
			var snap_to_far_rest: bool = (next_tier == LodTier.TIER_FAR_BATCHED and prev_tier != LodTier.TIER_FAR_BATCHED)
			_apply_vessel_visual_state(rec, snap_to_far_rest, dt)

		if next_tier == LodTier.TIER_NEAR_INTERACTIVE:
			var sig: Dictionary = get_thermal_vfx_signal(vid, _ambient_temp_c)
			if bool(sig.get("active", false)):
				thermal_vfx_signal_updated.emit(vid, sig)

	for sid: String in stale_ids:
		unmount_vessel(sid)


## Thermal ΔT signal hook directly consumable by `SeedStatusVfxPresenter` (`WP-STATUS-CHEMISTRY`).
func get_thermal_vfx_signal(vessel_id: String, ambient_temp_c: float = NAN) -> Dictionary:
	var key: String = vessel_id.strip_edges()
	var amb: float = _ambient_temp_c if is_nan(ambient_temp_c) else ambient_temp_c
	if not _vessels.has(key):
		return {
			"ok": false,
			"vessel_id": key,
			"active": false,
			"vfx_kind": "none",
			"intensity_01": 0.0,
		}
	var rec: Dictionary = _vessels[key] as Dictionary
	var mdef: Dictionary = rec["matter_def"] as Dictionary
	var fill_r: float = float(rec["fill_ratio"])
	var matter_t: float = float(rec["matter_temp_c"])
	var delta_t: float = matter_t - amb
	var mcls: String = str(mdef.get("matter_class", "liquid"))
	var tags: Array = (mdef.get("chemistry_tags", []) as Array).duplicate()
	var emit_energy: float = float(mdef.get("emission_energy", 0.0))

	var vfx_kind: String = "none"
	var intensity_01: float = 0.0
	if fill_r > DRY_FILL_EPSILON:
		if mcls == "molten" or mcls == "ember" or matter_t >= 400.0:
			vfx_kind = "heat_shimmer_embers"
			intensity_01 = clampf(delta_t / 900.0, 0.25, 1.0) * clampf(0.45 + 0.55 * fill_r, 0.0, 1.0)
		elif delta_t >= 20.0:
			vfx_kind = "rising_steam"
			intensity_01 = clampf((delta_t - 15.0) / 70.0, 0.05, 1.0) * clampf(0.35 + 0.65 * fill_r, 0.0, 1.0)
		elif delta_t <= -10.0:
			vfx_kind = "cool_condensation_mist"
			intensity_01 = clampf((-delta_t - 8.0) / 30.0, 0.05, 1.0) * clampf(0.35 + 0.65 * fill_r, 0.0, 1.0)
		elif emit_energy >= 0.6:
			vfx_kind = "luminous_motes"
			intensity_01 = clampf(emit_energy / 2.5, 0.15, 1.0) * clampf(0.35 + 0.65 * fill_r, 0.0, 1.0)

	var froot: Node3D = rec["fill_root"] as Node3D
	var surf_y: float = _compute_surface_local_y(rec)
	var world_pos: Vector3 = (froot.global_transform * Vector3(0.0, surf_y, 0.0)) if (froot != null and is_instance_valid(froot) and froot.is_inside_tree()) else Vector3(0.0, surf_y, 0.0)

	return {
		"ok": true,
		"vessel_id": key,
		"matter_id": str(rec["matter_id"]),
		"matter_class": mcls,
		"matter_temp_c": matter_t,
		"ambient_temp_c": amb,
		"delta_t_c": delta_t,
		"fill_ratio": fill_r,
		"active": vfx_kind != "none" and intensity_01 > 0.001,
		"vfx_kind": vfx_kind,
		"intensity_01": intensity_01,
		"chemistry_tags": tags,
		"world_emitter_pos": world_pos,
	}


func get_vessel_snapshot(vessel_id: String) -> Dictionary:
	var key: String = vessel_id.strip_edges()
	if not _vessels.has(key):
		return {}
	var rec: Dictionary = _vessels[key] as Dictionary
	var cav: Dictionary = rec["cavity"] as Dictionary
	var smesh: Variant = rec.get("surface_mesh", null)
	var garnish_summaries: Array[Dictionary] = []
	for grp_v: Variant in (rec["garnish_groups"] as Array):
		if not (grp_v is Dictionary):
			continue
		var grp: Dictionary = grp_v as Dictionary
		var positions: Array[Vector3] = []
		for it_v: Variant in (grp["items"] as Array):
			if it_v is Dictionary:
				positions.append((it_v as Dictionary)["current_pos"] as Vector3)
		garnish_summaries.append({
			"id": str(grp["id"]),
			"mount_mode": str(grp["mount_mode"]),
			"count": (grp["items"] as Array).size(),
			"item_density_kg_m3": float(grp["item_density_kg_m3"]),
			"immersion_fraction": float(grp["immersion_fraction"]),
			"size_m": grp["size_m"] as Vector3,
			"socket_role": str(grp.get("socket_role", "")),
			"positions": positions,
		})
	return {
		"vessel_id": key,
		"matter_id": str(rec["matter_id"]),
		"recipe_id": str(rec["recipe_id"]),
		"domain": str((rec["matter_def"] as Dictionary).get("domain", "")),
		"matter_class": str((rec["matter_def"] as Dictionary).get("matter_class", "liquid")),
		"surface_layer": str(rec["surface_layer"]),
		"fill_ratio": float(rec["fill_ratio"]),
		"surface_local_y": _compute_surface_local_y(rec),
		"floor_y": float(cav["min"].y),
		"rim_y": float(cav["rim_y"]),
		"cavity_shape": str(cav["shape"]),
		"surface_visible": (smesh as MeshInstance3D).visible if (smesh is MeshInstance3D and is_instance_valid(smesh)) else false,
		"lod_tier": int(rec["lod_tier"]),
		"tilt_vec2": rec["tilt_vec2"] as Vector2,
		"slosh_amp": float(rec["slosh_amp"]),
		"active_physics_bodies": get_active_physics_body_count(key),
		"total_macro_bodies": (rec["macro_bodies"] as Array).size(),
		"garnishes": garnish_summaries,
	}


func get_active_physics_body_count(vessel_id: String = "") -> int:
	var count: int = 0
	if not vessel_id.strip_edges().is_empty():
		var key: String = vessel_id.strip_edges()
		if not _vessels.has(key):
			return 0
		return _count_vessel_active_bodies(_vessels[key] as Dictionary)
	for rec_v: Variant in _vessels.values():
		if rec_v is Dictionary:
			count += _count_vessel_active_bodies(rec_v as Dictionary)
	return count


func get_diagnostics() -> Dictionary:
	var far_n: int = 0
	var near_n: int = 0
	var macro_n: int = 0
	var total_garnish_groups: int = 0
	var total_active_bodies: int = 0
	for rec_v: Variant in _vessels.values():
		if not (rec_v is Dictionary):
			continue
		var rec: Dictionary = rec_v as Dictionary
		match int(rec["lod_tier"]):
			LodTier.TIER_FAR_BATCHED:
				far_n += 1
			LodTier.TIER_NEAR_INTERACTIVE:
				near_n += 1
			LodTier.TIER_MACRO_BUOYANT:
				macro_n += 1
		total_garnish_groups += (rec["garnish_groups"] as Array).size()
		total_active_bodies += _count_vessel_active_bodies(rec)
	return {
		"vessel_count": _vessels.size(),
		"lod_far_batched": far_n,
		"lod_near_interactive": near_n,
		"lod_macro_buoyant": macro_n,
		"garnish_groups": total_garnish_groups,
		"active_physics_bodies": total_active_bodies,
		"ambient_temp_c": _ambient_temp_c,
		"shader_loaded": get_shared_matter_shader() != null,
	}


# ==============================================================================
# Internal Cavity, Surface Mesh, Garnish & Buoyancy Engine
# ==============================================================================

func _count_vessel_active_bodies(rec: Dictionary) -> int:
	var active: int = 0
	for mb_v: Variant in (rec.get("macro_bodies", []) as Array):
		if mb_v is RigidBody3D and is_instance_valid(mb_v):
			var rb: RigidBody3D = mb_v as RigidBody3D
			if not rb.freeze:
				active += 1
	return active


func _resolve_lod_tier(rec: Dictionary, dist_m: float) -> int:
	var has_macro: bool = not (rec["macro_bodies"] as Array).is_empty()
	if has_macro and dist_m <= LOD_MACRO_DISTANCE_M:
		return LodTier.TIER_MACRO_BUOYANT
	if dist_m <= LOD_NEAR_DISTANCE_M:
		return LodTier.TIER_NEAR_INTERACTIVE
	return LodTier.TIER_FAR_BATCHED


func _step_macro_bodies(rec: Dictionary, tier: int, dt: float) -> void:
	var bodies: Array = rec["macro_bodies"] as Array
	if bodies.is_empty():
		return
	var froot: Node3D = rec["fill_root"] as Node3D
	var surf_local_y: float = _compute_surface_local_y(rec)
	var world_surf_y: float = (froot.global_transform * Vector3(0.0, surf_local_y, 0.0)).y if (froot != null and is_instance_valid(froot) and froot.is_inside_tree()) else surf_local_y
	var mdef: Dictionary = rec["matter_def"] as Dictionary
	var rho: float = maxf(float(mdef.get("density_kg_m3", 1000.0)), 1.0)
	var fill_r: float = float(rec["fill_ratio"])

	for mb_v: Variant in bodies:
		if not (mb_v is BuoyantBodyScript) or not is_instance_valid(mb_v):
			continue
		var bb: BuoyantBodyScript = mb_v as BuoyantBodyScript
		if tier != LodTier.TIER_MACRO_BUOYANT or fill_r <= DRY_FILL_EPSILON:
			bb.freeze = true
			continue
		bb.freeze = false
		bb.fluid_surface_y = world_surf_y
		bb.fluid_density_kg_m3 = rho
		if dt > 0.0:
			bb.step_buoyancy_exchange(dt)


func _compute_surface_local_y(rec: Dictionary) -> float:
	var cav: Dictionary = rec["cavity"] as Dictionary
	var floor_y: float = float(cav["min"].y)
	var top_y: float = float(cav["max"].y)
	var rim_y: float = float(cav["rim_y"])
	var max_fill_y: float = minf(top_y, rim_y - minf(0.004, maxf((top_y - floor_y) * 0.04, 0.0005)))
	max_fill_y = maxf(max_fill_y, floor_y + 0.001)
	return lerpf(floor_y, max_fill_y, clampf(float(rec["fill_ratio"]), 0.0, 1.0))


func _compute_taper_scale_at(rec: Dictionary, fill_r: float) -> float:
	var cav: Dictionary = rec["cavity"] as Dictionary
	if str(cav["shape"]) == "frustum":
		var bot_ratio: float = clampf(float(cav.get("bottom_radius_ratio", 0.78)), 0.35, 1.0)
		return lerpf(bot_ratio, 1.0, clampf(fill_r, 0.0, 1.0))
	return 1.0


func _apply_vessel_visual_state(rec: Dictionary, immediate: bool, dt: float) -> void:
	var cav: Dictionary = rec["cavity"] as Dictionary
	var fill_r: float = clampf(float(rec["fill_ratio"]), 0.0, 1.0)
	var floor_y: float = float(cav["min"].y)
	var rim_y: float = float(cav["rim_y"])
	var center_xz: Vector2 = cav["center_xz"] as Vector2
	var half_xz: Vector2 = cav["half_xz"] as Vector2
	var taper: float = _compute_taper_scale_at(rec, fill_r)
	var eff_half_xz: Vector2 = half_xz * taper
	var surf_y: float = _compute_surface_local_y(rec)
	var is_dry: bool = fill_r <= DRY_FILL_EPSILON
	var lod: int = int(rec["lod_tier"])
	var tilt_v: Vector2 = rec["tilt_vec2"] as Vector2
	var slosh_amp: float = float(rec["slosh_amp"])
	var heap_h: float = float(rec["heap_bump_m"]) * fill_r
	var mdef: Dictionary = rec["matter_def"] as Dictionary
	var mcls: int = matter_class_to_id(str(mdef.get("matter_class", "liquid")))
	var visc: float = clampf(float(mdef.get("viscosity", 0.2)), 0.05, 1.0)

	var smesh: Variant = rec.get("surface_mesh", null)
	if smesh is MeshInstance3D and is_instance_valid(smesh):
		var mi: MeshInstance3D = smesh as MeshInstance3D
		mi.visible = not is_dry
		mi.position = Vector3(center_xz.x, surf_y, center_xz.y)
		mi.scale = Vector3(taper, 1.0, taper)

	var smat: Variant = rec.get("surface_mat", null)
	if smat is ShaderMaterial:
		var shm: ShaderMaterial = smat as ShaderMaterial
		shm.set_shader_parameter("fill_ratio", fill_r)
		shm.set_shader_parameter("heap_bump_m", heap_h)
		shm.set_shader_parameter("tilt_vec2", tilt_v)
		shm.set_shader_parameter("slosh_amp", slosh_amp)
		shm.set_shader_parameter("sim_time", float(rec["sim_time"]))
		shm.set_shader_parameter("cavity_half_extents", eff_half_xz)

	# Update garnish MultiMeshInstance3D transforms
	var garnishes_settled: bool = true
	for grp_v: Variant in (rec["garnish_groups"] as Array):
		if not (grp_v is Dictionary):
			continue
		var grp: Dictionary = grp_v as Dictionary
		var mm: MultiMesh = grp["multimesh"] as MultiMesh
		var gmat: ShaderMaterial = grp["material"] as ShaderMaterial
		var mount_mode: String = str(grp["mount_mode"])
		var size_m: Vector3 = grp["size_m"] as Vector3
		var half_h: float = size_m.y * 0.5
		var imm: float = float(grp["immersion_fraction"])
		var items: Array = grp["items"] as Array

		# Far LOD uses lightweight GPU shader bobbing for buoyant liquid garnishes; near LOD uses damped analytic buoyancy
		var use_shader_bob: bool = (
			lod == LodTier.TIER_FAR_BATCHED
			and mount_mode == "buoyant_surface"
			and not is_dry
			and mcls <= 2
		)
		if gmat != null:
			gmat.set_shader_parameter("sim_time", float(rec["sim_time"]))
			gmat.set_shader_parameter("bob_amplitude_m", (0.0025 * (1.0 - 0.55 * visc)) if use_shader_bob else 0.0)

		for idx: int in range(items.size()):
			var it: Dictionary = items[idx] as Dictionary
			var base_rel: Vector2 = it["base_xz"] as Vector2
			var lx: float = center_xz.x
			var lz: float = center_xz.y
			var target_y: float = floor_y + half_h
			var pitch: float = 0.0
			var roll: float = 0.0

			match mount_mode:
				"rim_clip":
					var rim_ang: float = float(it["rim_angle_rad"])
					var rim_inset: float = float(it["rim_inset_frac"])
					var rim_off: Vector2 = _perimeter_offset(str(cav["shape"]), half_xz, rim_ang, rim_inset)
					lx = center_xz.x + rim_off.x
					lz = center_xz.y + rim_off.y
					target_y = rim_y + float(it["rim_vertical_offset_m"])
				"submerged_bed":
					lx = center_xz.x + base_rel.x * taper
					lz = center_xz.y + base_rel.y * taper
					target_y = floor_y + half_h
				"heap_top":
					lx = center_xz.x + base_rel.x * taper
					lz = center_xz.y + base_rel.y * taper
					if is_dry:
						target_y = floor_y + half_h
					else:
						var norm_r: float = _normalized_edge_dist(str(cav["shape"]), Vector2(lx - center_xz.x, lz - center_xz.y), eff_half_xz)
						var local_dome: float = maxf(0.0, 1.0 - norm_r * norm_r) * heap_h
						target_y = maxf(floor_y + half_h, surf_y + local_dome + half_h * 0.82)
				_: # "buoyant_surface"
					lx = center_xz.x + base_rel.x * taper
					lz = center_xz.y + base_rel.y * taper
					if is_dry:
						target_y = floor_y + half_h
					else:
						var local_dx: float = lx - center_xz.x
						var local_dz: float = lz - center_xz.y
						var slosh_dy: float = 0.0
						if lod == LodTier.TIER_NEAR_INTERACTIVE and mcls <= 2:
							slosh_dy = clampf(local_dx * tilt_v.x + local_dz * tilt_v.y, -0.05, 0.05)
							slosh_dy += sin(float(rec["sim_time"]) * lerpf(3.6, 1.4, visc) + float(it["phase"])) * (0.0018 + 0.005 * slosh_amp) * (1.0 - 0.55 * visc)
							pitch = clampf(tilt_v.y * 0.55, -0.35, 0.35)
							roll = clampf(-tilt_v.x * 0.55, -0.35, 0.35)
						# Archimedes immersion: bottom at surf_y - imm*h -> center at surf_y + (0.5 - imm)*h
						var buoy_y: float = surf_y + slosh_dy + (0.5 - imm) * size_m.y
						target_y = maxf(floor_y + half_h, buoy_y)

			var cur_y: float = float(it["current_y"])
			var vel_y: float = float(it["vel_y"])
			if immediate or dt <= 0.0 or mount_mode == "rim_clip" or mount_mode == "submerged_bed":
				cur_y = target_y
				vel_y = 0.0
			else:
				# Smooth damped analytic spring-damper (zero Jolt jitter!)
				var k_b: float = lerpf(42.0, 18.0, visc)
				var c_b: float = lerpf(7.5, 11.0, visc)
				var acc_y: float = (target_y - cur_y) * k_b - vel_y * c_b
				vel_y += acc_y * dt
				cur_y += vel_y * dt
				cur_y = maxf(cur_y, floor_y + half_h)

			it["current_y"] = cur_y
			it["vel_y"] = vel_y
			if absf(cur_y - target_y) > 1e-4 or absf(vel_y) > 1e-4:
				garnishes_settled = false
			var pos := Vector3(lx, cur_y, lz)
			it["current_pos"] = pos

			var rot_b: Basis = Basis.from_euler(Vector3(pitch, float(it["yaw"]), roll))
			var xform := Transform3D(rot_b.scaled(size_m), pos)
			mm.set_instance_transform(idx, xform)
			var bob_flag: float = 1.0 if (mount_mode == "buoyant_surface" and not is_dry) else 0.0
			mm.set_instance_custom_data(idx, Color(float(it["phase"]), bob_flag, imm, 1.0))

	rec["last_visual_lod"] = lod
	rec["last_visual_fill_ratio"] = fill_r
	rec["last_visual_matter_id"] = str(rec["matter_id"])
	rec["last_visual_tilt_q"] = Vector2i(int(round(tilt_v.x * 1000.0)), int(round(tilt_v.y * 1000.0)))
	rec["last_visual_settled"] = (slosh_amp <= 1e-4 and garnishes_settled)


func _build_garnish_groups(rec: Dictionary, garnishes_spec: Array) -> void:
	var froot: Node3D = rec["fill_root"] as Node3D
	var cav: Dictionary = rec["cavity"] as Dictionary
	var mdef: Dictionary = rec["matter_def"] as Dictionary
	var matter_rho: float = maxf(float(mdef.get("density_kg_m3", 1000.0)), 1.0)
	var half_xz: Vector2 = cav["half_xz"] as Vector2
	var floor_y: float = float(cav["min"].y)
	var groups_out: Array = rec["garnish_groups"] as Array

	for g_idx: int in range(garnishes_spec.size()):
		var raw_g: Variant = garnishes_spec[g_idx]
		if not (raw_g is Dictionary):
			continue
		var gspec: Dictionary = raw_g as Dictionary
		var gid: String = str(gspec.get("id", "garnish_%d" % g_idx)).strip_edges()
		var mount_mode: String = str(gspec.get("mount_mode", "buoyant_surface")).strip_edges().to_lower()
		var cnt: int = maxi(int(gspec.get("count", 1)), 1)
		var item_rho: float = maxf(float(gspec.get("item_density_kg_m3", 500.0)), 1.0)
		var imm: float = compute_archimedes_immersion(item_rho, matter_rho) if mount_mode == "buoyant_surface" else 0.0
		var shape_name: String = str(gspec.get("shape", "beveled_cube")).strip_edges()
		var size_m: Vector3 = _parse_vec3(gspec.get("size_m", [0.025, 0.02, 0.025]), Vector3(0.025, 0.02, 0.025))
		size_m = Vector3(maxf(size_m.x, 0.004), maxf(size_m.y, 0.003), maxf(size_m.z, 0.004))

		# Fit garnish footprint safely inside small cavities so items never poke outside walls
		var cav_min_half: float = minf(half_xz.x, half_xz.y)
		if mount_mode != "rim_clip" and cav_min_half > 0.01:
			var max_item_span: float = cav_min_half * 1.15
			var cur_span: float = maxf(size_m.x, size_m.z)
			if cur_span > max_item_span:
				var shrink: float = max_item_span / cur_span
				size_m *= shrink

		var spread: float = clampf(float(gspec.get("radial_spread_frac", 0.55)), 0.0, 0.92)
		var margin_x: float = minf(size_m.x * 0.52, half_xz.x * 0.45)
		var margin_z: float = minf(size_m.z * 0.52, half_xz.y * 0.45)
		var avail_x: float = maxf(half_xz.x - margin_x, 0.002)
		var avail_z: float = maxf(half_xz.y - margin_z, 0.002)

		var gmat: ShaderMaterial = _create_garnish_material(gspec)
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.use_colors = true
		mm.use_custom_data = true
		mm.mesh = _get_garnish_unit_mesh(shape_name)
		mm.instance_count = cnt

		var mmi := MultiMeshInstance3D.new()
		mmi.name = "GarnishBatch_" + _sanitize_node_name(gid)
		mmi.multimesh = mm
		mmi.material_override = gmat
		mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		mmi.set_meta("garnish_id", gid)
		mmi.set_meta("mount_mode", mount_mode)
		if gspec.has("socket_role"):
			mmi.set_meta("socket_role", str(gspec["socket_role"]))
		froot.add_child(mmi)

		var base_rim_deg: float = float(gspec.get("rim_angle_deg", 35.0))
		var rim_inset: float = clampf(float(gspec.get("rim_inset_frac", 0.94)), 0.0, 1.0)
		var rim_v_off: float = float(gspec.get("rim_vertical_offset_m", 0.0))

		var items: Array[Dictionary] = []
		var seed_phase: float = float(g_idx) * 1.17 + float(gid.hash() & 255) * 0.024
		for i: int in range(cnt):
			var rel_xz := Vector2.ZERO
			if cnt > 1 and mount_mode != "rim_clip":
				var ang: float = seed_phase + float(i) * GOLDEN_ANGLE_RAD
				var r_norm: float = sqrt((float(i) + 0.5) / float(cnt)) * spread
				rel_xz = Vector2(cos(ang) * r_norm * avail_x, sin(ang) * r_norm * avail_z)
				if str(cav["shape"]) == "rect":
					rel_xz.x = clampf(rel_xz.x, -avail_x, avail_x)
					rel_xz.y = clampf(rel_xz.y, -avail_z, avail_z)
			var yaw: float = fmod(seed_phase + float(i) * 1.6180339, TAU)
			var phase: float = fmod(seed_phase + float(i) * 0.97, TAU)
			var tint_jitter: float = 0.94 + 0.12 * fmod(absf(sin(float(i + 1) * 12.9898 + seed_phase)), 1.0)
			mm.set_instance_color(i, Color(tint_jitter, tint_jitter, tint_jitter, 1.0))
			items.append({
				"base_xz": rel_xz,
				"yaw": yaw,
				"phase": phase,
				"current_y": floor_y + size_m.y * 0.5,
				"vel_y": 0.0,
				"current_pos": Vector3.ZERO,
				"rim_angle_rad": deg_to_rad(base_rim_deg) + float(i) * (TAU / float(cnt)),
				"rim_inset_frac": rim_inset,
				"rim_vertical_offset_m": rim_v_off,
			})

		groups_out.append({
			"id": gid,
			"mount_mode": mount_mode,
			"item_density_kg_m3": item_rho,
			"immersion_fraction": imm,
			"shape": shape_name,
			"size_m": size_m,
			"socket_role": str(gspec.get("socket_role", "")),
			"multimesh_node": mmi,
			"multimesh": mm,
			"material": gmat,
			"items": items,
		})


func _create_matter_surface_material(
	matter_def: Dictionary,
	surface_layer: String,
	surface_layer_strength: float,
	heap_bump_m: float,
	cavity: Dictionary
) -> ShaderMaterial:
	var sm := ShaderMaterial.new()
	var sh: Shader = get_shared_matter_shader()
	if sh != null:
		sm.shader = sh
	sm.set_shader_parameter("is_garnish_mode", false)
	_sync_surface_shader_static_params(sm, matter_def, surface_layer, surface_layer_strength, heap_bump_m, cavity)
	return sm


func _sync_surface_shader_static_params(
	sm: ShaderMaterial,
	matter_def: Dictionary,
	surface_layer: String,
	surface_layer_strength: float,
	heap_bump_m: float,
	cavity: Dictionary
) -> void:
	sm.set_shader_parameter("matter_class_id", matter_class_to_id(str(matter_def.get("matter_class", "liquid"))))
	sm.set_shader_parameter("surface_layer_mode", surface_layer_to_mode(surface_layer))
	sm.set_shader_parameter("cavity_shape_id", 1 if str(cavity["shape"]) == "rect" else 0)
	sm.set_shader_parameter("albedo_color", _rgb_to_color(matter_def.get("albedo_rgb", [0.3, 0.6, 0.7]), Color(0.3, 0.6, 0.7, 1.0)))
	sm.set_shader_parameter("deep_color", _rgb_to_color(matter_def.get("deep_rgb", [0.1, 0.25, 0.35]), Color(0.1, 0.25, 0.35, 1.0)))
	sm.set_shader_parameter("roughness_val", clampf(float(matter_def.get("roughness", 0.14)), 0.04, 1.0))
	sm.set_shader_parameter("metallic_val", clampf(float(matter_def.get("metallic", 0.0)), 0.0, 1.0))
	sm.set_shader_parameter("opacity_val", clampf(float(matter_def.get("opacity", 0.85)), 0.05, 1.0))
	sm.set_shader_parameter("emission_color", _rgb_to_color(matter_def.get("emission_rgb", [0.0, 0.0, 0.0]), Color(0.0, 0.0, 0.0, 1.0)))
	sm.set_shader_parameter("emission_energy", maxf(float(matter_def.get("emission_energy", 0.0)), 0.0))
	sm.set_shader_parameter("viscosity_val", clampf(float(matter_def.get("viscosity", 0.15)), 0.05, 1.0))
	sm.set_shader_parameter("surface_layer_strength", clampf(surface_layer_strength, 0.0, 1.0))
	sm.set_shader_parameter("heap_bump_m", maxf(heap_bump_m, 0.0))
	sm.set_shader_parameter("cavity_half_extents", cavity["half_xz"] as Vector2)


func _create_garnish_material(gspec: Dictionary) -> ShaderMaterial:
	var sm := ShaderMaterial.new()
	var sh: Shader = get_shared_matter_shader()
	if sh != null:
		sm.shader = sh
	sm.set_shader_parameter("is_garnish_mode", true)
	sm.set_shader_parameter("albedo_color", _rgb_to_color(gspec.get("albedo_rgb", [0.85, 0.85, 0.82]), Color(0.85, 0.85, 0.82, 1.0)))
	sm.set_shader_parameter("roughness_val", clampf(float(gspec.get("roughness", 0.58)), 0.04, 1.0))
	sm.set_shader_parameter("metallic_val", clampf(float(gspec.get("metallic", 0.0)), 0.0, 1.0))
	sm.set_shader_parameter("opacity_val", 1.0)
	sm.set_shader_parameter("emission_color", _rgb_to_color(gspec.get("emission_rgb", [0.0, 0.0, 0.0]), Color(0.0, 0.0, 0.0, 1.0)))
	sm.set_shader_parameter("emission_energy", maxf(float(gspec.get("emission_energy", 0.0)), 0.0))
	sm.set_shader_parameter("bob_amplitude_m", 0.0)
	sm.set_shader_parameter("bob_frequency_hz", 1.15)
	return sm


func _build_cavity_surface_mesh(cavity: Dictionary) -> ArrayMesh:
	var shape_str: String = str(cavity["shape"])
	var half_xz: Vector2 = cavity["half_xz"] as Vector2
	if shape_str == "rect":
		return _build_rect_grid_mesh(half_xz.x, half_xz.y, 8, 8)
	return _build_radial_disc_mesh(half_xz.x, half_xz.y, 16, 4)


func _build_radial_disc_mesh(rx: float, rz: float, radial_segs: int, rings: int) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var n_seg: int = maxi(radial_segs, 8)
	var n_ring: int = maxi(rings, 2)
	for r_i: int in range(n_ring):
		var f0: float = float(r_i) / float(n_ring)
		var f1: float = float(r_i + 1) / float(n_ring)
		for s_i: int in range(n_seg):
			var a0: float = TAU * float(s_i) / float(n_seg)
			var a1: float = TAU * float((s_i + 1) % n_seg) / float(n_seg)
			var u00 := Vector2(0.5 + 0.5 * f0 * cos(a0), 0.5 + 0.5 * f0 * sin(a0))
			var u01 := Vector2(0.5 + 0.5 * f0 * cos(a1), 0.5 + 0.5 * f0 * sin(a1))
			var u10 := Vector2(0.5 + 0.5 * f1 * cos(a0), 0.5 + 0.5 * f1 * sin(a0))
			var u11 := Vector2(0.5 + 0.5 * f1 * cos(a1), 0.5 + 0.5 * f1 * sin(a1))
			var p00 := Vector3((u00.x - 0.5) * 2.0 * rx, 0.0, (u00.y - 0.5) * 2.0 * rz)
			var p01 := Vector3((u01.x - 0.5) * 2.0 * rx, 0.0, (u01.y - 0.5) * 2.0 * rz)
			var p10 := Vector3((u10.x - 0.5) * 2.0 * rx, 0.0, (u10.y - 0.5) * 2.0 * rz)
			var p11 := Vector3((u11.x - 0.5) * 2.0 * rx, 0.0, (u11.y - 0.5) * 2.0 * rz)
			if r_i == 0:
				_emit_surface_tri(st, p00, p10, p11, u00, u10, u11)
			else:
				_emit_surface_tri(st, p00, p10, p11, u00, u10, u11)
				_emit_surface_tri(st, p00, p11, p01, u00, u11, u01)
	return st.commit()


func _build_rect_grid_mesh(hx: float, hz: float, nx: int, nz: int) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var sx: int = maxi(nx, 2)
	var sz: int = maxi(nz, 2)
	for ix: int in range(sx):
		var u0: float = float(ix) / float(sx)
		var u1: float = float(ix + 1) / float(sx)
		for iz: int in range(sz):
			var v0: float = float(iz) / float(sz)
			var v1: float = float(iz + 1) / float(sz)
			var p00 := Vector3(lerpf(-hx, hx, u0), 0.0, lerpf(-hz, hz, v0))
			var p10 := Vector3(lerpf(-hx, hx, u1), 0.0, lerpf(-hz, hz, v0))
			var p11 := Vector3(lerpf(-hx, hx, u1), 0.0, lerpf(-hz, hz, v1))
			var p01 := Vector3(lerpf(-hx, hx, u0), 0.0, lerpf(-hz, hz, v1))
			_emit_surface_tri(st, p00, p10, p11, Vector2(u0, v0), Vector2(u1, v0), Vector2(u1, v1))
			_emit_surface_tri(st, p00, p11, p01, Vector2(u0, v0), Vector2(u1, v1), Vector2(u0, v1))
	return st.commit()


func _emit_surface_tri(
	st: SurfaceTool,
	a: Vector3,
	b: Vector3,
	c: Vector3,
	ua: Vector2,
	ub: Vector2,
	uc: Vector2
) -> void:
	st.set_normal(Vector3.UP)
	st.set_uv(ua)
	st.add_vertex(a)
	st.set_normal(Vector3.UP)
	st.set_uv(ub)
	st.add_vertex(b)
	st.set_normal(Vector3.UP)
	st.set_uv(uc)
	st.add_vertex(c)


static func _get_garnish_unit_mesh(shape_name: String) -> ArrayMesh:
	var key: String = shape_name.strip_edges().to_lower()
	if _garnish_mesh_cache.has(key):
		return _garnish_mesh_cache[key] as ArrayMesh
	var mesh: ArrayMesh = null
	match key:
		"citrus_disc", "coin_disc":
			mesh = LocalGeometry.lathe(0.49, 0.49, 1.0, 12, Color(1.0, 1.0, 1.0, 1.0))
		"spore_orb", "faceted_gem":
			mesh = LocalGeometry.dome(0.48, 0.48, 0.48, 4, 8, Color(1.0, 1.0, 1.0, 1.0))
		"leaf_sprig", "herb_tuft":
			mesh = _build_sprig_unit_mesh()
		"wick_flame":
			mesh = LocalGeometry.lathe(0.12, 0.42, 1.0, 8, Color(1.0, 1.0, 1.0, 1.0))
		"lantern_float":
			mesh = LocalGeometry.prism(Vector3(0.95, 0.95, 0.95), 0.12, Color(1.0, 1.0, 1.0, 1.0), 1.0)
		"petal_flake", "grain_tuft":
			mesh = LocalGeometry.prism(Vector3(0.96, 0.85, 0.80), 0.16, Color(1.0, 1.0, 1.0, 1.0), 1.0)
		"chunk":
			mesh = LocalGeometry.prism(Vector3(0.92, 0.88, 0.90), 0.18, Color(1.0, 1.0, 1.0, 1.0), 1.0)
		_: # "beveled_cube"
			mesh = LocalGeometry.prism(Vector3(0.96, 0.96, 0.96), 0.16, Color(1.0, 1.0, 1.0, 1.0), 1.0)
	_garnish_mesh_cache[key] = mesh
	return mesh


static func _build_sprig_unit_mesh() -> ArrayMesh:
	# Pivot at y=0 so rim_clip anchors cleanly onto rim_y while leaves rise above.
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var col := Color(1.0, 1.0, 1.0, 1.0)
	var blades: Array[Dictionary] = [
		{"yaw": 0.0, "tilt": 0.35, "w": 0.32, "h": 0.82},
		{"yaw": 2.094, "tilt": 0.42, "w": 0.28, "h": 0.72},
		{"yaw": 4.188, "tilt": 0.38, "w": 0.30, "h": 0.76},
	]
	for b: Dictionary in blades:
		var rot := Basis(Vector3.UP, float(b["yaw"])) * Basis(Vector3.RIGHT, float(b["tilt"]))
		var hw: float = float(b["w"]) * 0.5
		var hh: float = float(b["h"])
		var v0: Vector3 = rot * Vector3(0.0, -0.14, 0.0)
		var v1: Vector3 = rot * Vector3(-hw, hh * 0.48, 0.05)
		var v2: Vector3 = rot * Vector3(0.0, hh, 0.12)
		var v3: Vector3 = rot * Vector3(hw, hh * 0.48, 0.05)
		for tri: Array in [[v0, v1, v2], [v0, v2, v3]]:
			for p: Vector3 in tri:
				st.set_color(col)
				st.set_uv(Vector2(0.5, clampf(p.y, 0.0, 1.0)))
				st.add_vertex(p)
	st.generate_normals()
	return st.commit()


static func _normalize_cavity(spec: Dictionary) -> Dictionary:
	var cav_raw: Dictionary = spec.get("cavity", {}) as Dictionary if (spec.get("cavity", null) is Dictionary) else {}
	var shape_str: String = str(
		cav_raw.get("shape", spec.get("cavityShape", spec.get("cavity_shape", "cylinder")))
	).strip_edges().to_lower()
	if not (shape_str in ["cylinder", "rect", "frustum"]):
		shape_str = "cylinder"

	var min_v: Vector3 = Vector3(-0.045, 0.012, -0.045)
	var max_v: Vector3 = Vector3(0.045, 0.095, 0.045)
	var has_min_max: bool = false
	if cav_raw.has("min") and cav_raw.has("max"):
		min_v = _parse_vec3(cav_raw["min"], min_v)
		max_v = _parse_vec3(cav_raw["max"], max_v)
		has_min_max = true
	elif spec.has("min") and spec.has("max"):
		min_v = _parse_vec3(spec["min"], min_v)
		max_v = _parse_vec3(spec["max"], max_v)
		has_min_max = true
	elif spec.has("centerMeters") or spec.has("sizeMeters"):
		var ctr: Vector3 = _parse_vec3(spec.get("centerMeters", [0.0, 0.10, 0.0]), Vector3(0.0, 0.10, 0.0))
		var sz: Vector3 = _parse_vec3(spec.get("sizeMeters", [0.16, 0.14, 0.16]), Vector3(0.16, 0.14, 0.16))
		min_v = ctr - sz * 0.5
		max_v = ctr + sz * 0.5
		has_min_max = true

	if not has_min_max and spec.has("radius_m"):
		var r: float = maxf(float(spec.get("radius_m", 0.05)), 0.01)
		var h: float = maxf(float(spec.get("height_m", 0.10)), 0.015)
		min_v = Vector3(-r, 0.01, -r)
		max_v = Vector3(r, 0.01 + h, r)

	# Ensure ordered min < max
	var lo := Vector3(minf(min_v.x, max_v.x), minf(min_v.y, max_v.y), minf(min_v.z, max_v.z))
	var hi := Vector3(maxf(min_v.x, max_v.x), maxf(min_v.y, max_v.y), maxf(min_v.z, max_v.z))
	if hi.x - lo.x < 0.008:
		hi.x = lo.x + 0.05
	if hi.y - lo.y < 0.006:
		hi.y = lo.y + 0.05
	if hi.z - lo.z < 0.008:
		hi.z = lo.z + 0.05

	var rim_y: float = hi.y
	if cav_raw.has("rim_y"):
		rim_y = float(cav_raw["rim_y"])
	elif spec.has("rim_y"):
		rim_y = float(spec["rim_y"])
	elif spec.has("rimY"):
		rim_y = float(spec["rimY"])
	elif spec.get("rim", null) is Dictionary and (spec["rim"] as Dictionary).has("y"):
		rim_y = float((spec["rim"] as Dictionary)["y"])

	var half_xz := Vector2((hi.x - lo.x) * 0.5, (hi.z - lo.z) * 0.5)
	var center_xz := Vector2((lo.x + hi.x) * 0.5, (lo.z + hi.z) * 0.5)
	var height_m: float = maxf(hi.y - lo.y, 0.006)
	var bot_ratio: float = clampf(float(cav_raw.get("bottom_radius_ratio", spec.get("bottom_radius_ratio", 0.78 if shape_str == "frustum" else 1.0))), 0.35, 1.0)

	var cap_ml: float = -1.0
	if cav_raw.has("capacity_ml"):
		cap_ml = float(cav_raw["capacity_ml"])
	elif spec.has("capacity_ml"):
		cap_ml = float(spec["capacity_ml"])
	elif spec.has("capacityMl"):
		cap_ml = float(spec["capacityMl"])
	elif spec.has("capacityL"):
		cap_ml = float(spec["capacityL"]) * 1000.0
	elif spec.has("capacityLiters"):
		cap_ml = float(spec["capacityLiters"]) * 1000.0

	if cap_ml <= 0.0:
		var vol_m3: float = 0.0
		if shape_str == "rect":
			vol_m3 = (hi.x - lo.x) * height_m * (hi.z - lo.z)
		elif shape_str == "frustum":
			var a_top: float = PI * half_xz.x * half_xz.y
			var a_bot: float = a_top * bot_ratio * bot_ratio
			vol_m3 = (height_m / 3.0) * (a_top + a_bot + sqrt(a_top * a_bot))
		else:
			vol_m3 = PI * half_xz.x * half_xz.y * height_m
		cap_ml = maxf(vol_m3 * 1000000.0, 10.0)

	return {
		"shape": shape_str,
		"min": lo,
		"max": hi,
		"rim_y": rim_y,
		"half_xz": half_xz,
		"center_xz": center_xz,
		"height_m": height_m,
		"bottom_radius_ratio": bot_ratio,
		"capacity_ml": cap_ml,
	}


static func _perimeter_offset(shape_str: String, half_xz: Vector2, angle_rad: float, inset_frac: float) -> Vector2:
	var c: float = cos(angle_rad)
	var s: float = sin(angle_rad)
	if shape_str == "rect":
		var scale_rect: float = 1.0 / maxf(maxf(absf(c), absf(s)), 1e-4)
		return Vector2(c * scale_rect * half_xz.x * inset_frac, s * scale_rect * half_xz.y * inset_frac)
	return Vector2(c * half_xz.x * inset_frac, s * half_xz.y * inset_frac)


static func _normalized_edge_dist(shape_str: String, offset_xz: Vector2, half_xz: Vector2) -> float:
	var nx: float = offset_xz.x / maxf(half_xz.x, 1e-4)
	var nz: float = offset_xz.y / maxf(half_xz.y, 1e-4)
	if shape_str == "rect":
		return clampf(maxf(absf(nx), absf(nz)), 0.0, 1.0)
	return clampf(Vector2(nx, nz).length(), 0.0, 1.0)


static func _infer_default_matter_for_spec(spec: Dictionary) -> String:
	var role: String = str(spec.get("matterFillRole", spec.get("matter_fill_role", ""))).strip_edges().to_lower()
	match role:
		"beverage":
			return "hot_cocoa"
		"food":
			return "thick_stew"
		"alchemy":
			return "healing_elixir"
		"ink_dye":
			return "indigo_dye"
		"forge_molten":
			return "molten_iron"
		"granular_bulk":
			return "wheat_grain"
		"botanical_planter":
			return "rich_loam_soil"
		"lighting_fuel":
			return "lamp_oil"
	var ak: Variant = spec.get("allowedKinds", [])
	if ak is Array and not (ak as Array).is_empty():
		var first_k: String = str((ak as Array)[0]).to_lower()
		if first_k == "oil":
			return "lamp_oil"
		if first_k == "brine":
			return "brine"
		if first_k == "lava" or first_k == "molten":
			return "molten_iron"
	return "clear_water"


static func _parse_vec3(raw: Variant, fallback: Vector3) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	if raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		return Vector3(float(d.get("x", fallback.x)), float(d.get("y", fallback.y)), float(d.get("z", fallback.z)))
	return fallback


static func _rgb_to_color(raw: Variant, fallback: Color) -> Color:
	if raw is Color:
		return raw as Color
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Color(float(a[0]), float(a[1]), float(a[2]), 1.0)
	return fallback


static func _sanitize_node_name(raw_id: String) -> String:
	var out: String = raw_id.strip_edges()
	for ch: String in [":", "/", "\\", ".", "@", " "]:
		out = out.replace(ch, "_")
	return out if not out.is_empty() else "vessel"
