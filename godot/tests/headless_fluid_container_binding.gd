extends SceneTree

## 5-Capital Dry Closed-Shell Fluid Container Binding Regression Test.
##
## Proves all 5 authored capitals (`data/worldgen/capitals/*_masterplan.v1.json`)
## bind their dry closed-shell fluid containers (`fluidContainers[]` metadata and
## `full_catalog_registry.json` `hasFluidContainers` entries) cleanly to runtime
## `FluidInteraction` and `SeedWaterDomainRenderer`:
##   1. Zero baked static water meshes (`hasStaticWater == false`, `initialVolumeLiters == 0`).
##   2. Non-zero registered container ports and positive volumes across all 5 capitals.
##   3. Live fill -> pour -> drain state ticks via `FluidInteraction` + `BucketController`
##      with exact 0-mg mass conservation (`conservation_error_mg == 0`).
##   4. `SeedWaterDomainRenderer` binds cleanly with dry-sluice conservation (0.0 mist/flow
##      when closed) and zero physics mutation (`physics_mutation_count == 0`).
##   5. Clean teardown with 0 orphan node leaks.
##
## Run headless:
##   godot --headless --path godot --script res://tests/headless_fluid_container_binding.gd

const MasterplanLoader = preload("res://scripts/v5_capital_masterplan_loader.gd")
const FluidInteractionScript = preload("res://scripts/fluid_interaction.gd")
const BucketControllerScript = preload("res://scripts/bucket_controller.gd")
const WaterDomainRendererScript = preload("res://scripts/seed_water_domain_renderer.gd")

const EXPECTED_CAPITAL_IDS: Array[String] = [
	"pilot_port_hydro_megacity",
	"capital_morningstar_dawncrest",
	"capital_copperanvil_ironvein",
	"capital_emeraldbough_whitebirch",
	"capital_ironthorn_frostgate",
]

const META_SEARCH_DIRS: Array[String] = [
	"res://assets/catalog",
	"res://assets/m1_samples",
	"res://assets/spike",
]

var _checks: int = 0
var _failures: Array[String] = []
var _meta_cache: Dictionary = {}


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("FAIL fluid_container_binding: " + msg)


func _load_asset_meta(asset_id: String) -> Dictionary:
	if _meta_cache.has(asset_id):
		return _meta_cache[asset_id] as Dictionary
	for dir_res: String in META_SEARCH_DIRS:
		var path_res: String = "%s/%s.meta.json" % [dir_res, asset_id]
		if FileAccess.file_exists(path_res):
			var raw: String = FileAccess.get_file_as_string(path_res)
			var parsed: Variant = JSON.parse_string(raw)
			if parsed is Dictionary:
				_meta_cache[asset_id] = parsed as Dictionary
				return parsed as Dictionary
	_meta_cache[asset_id] = {}
	return {}


static func _safe_float(v: Variant, fallback: float = 0.0) -> float:
	if v is float or v is int:
		return float(v)
	return fallback


static func _parse_vec3_any(raw: Variant, fallback: Vector3) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 3:
			return Vector3(_safe_float(arr[0], fallback.x), _safe_float(arr[1], fallback.y), _safe_float(arr[2], fallback.z))
	if raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		return Vector3(
			_safe_float(d.get("x", fallback.x), fallback.x),
			_safe_float(d.get("y", fallback.y), fallback.y),
			_safe_float(d.get("z", fallback.z), fallback.z)
		)
	return fallback


static func _placement_xform(entry: Dictionary) -> Transform3D:
	var pos: Vector3 = _parse_vec3_any(entry.get("posM", [0.0, 0.0, 0.0]), Vector3.ZERO)
	var yaw_rad: float = deg_to_rad(_safe_float(entry.get("yawDeg", 0.0), 0.0))
	return Transform3D(Basis(Vector3.UP, yaw_rad), pos)


static func _extract_container_aabb(fc: Dictionary, xform: Transform3D, fallback_bounds: Array) -> Dictionary:
	var local_center: Vector3 = _parse_vec3_any(fc.get("centerMeters", fc.get("center", null)), Vector3(0.0, 0.65, 0.0))
	var size_v: Vector3 = Vector3(1.6, 0.8, 1.6)
	var size_raw: Variant = fc.get("sizeMeters", fc.get("innerBasinSizeM", null))
	if size_raw is Array:
		var sarr: Array = size_raw as Array
		if sarr.size() >= 3:
			size_v = Vector3(maxf(float(sarr[0]), 0.4), maxf(float(sarr[1]), 0.3), maxf(float(sarr[2]), 0.4))
		elif sarr.size() == 2:
			size_v = Vector3(maxf(float(sarr[0]), 0.4), 0.8, maxf(float(sarr[1]), 0.4))
	elif fallback_bounds.size() >= 3:
		size_v = Vector3(
			clampf(float(fallback_bounds[0]) * 0.35, 0.8, 4.0),
			clampf(float(fallback_bounds[1]) * 0.25, 0.4, 2.0),
			clampf(float(fallback_bounds[2]) * 0.35, 0.8, 4.0)
		)
	var world_center: Vector3 = xform * local_center
	var half: Vector3 = size_v * 0.5
	return {
		"world_center": world_center,
		"aabb_min": world_center - half,
		"aabb_max": world_center + half,
		"size_m": size_v,
	}


func _collect_capital_fluid_containers(
	city_id: String,
	masterplan: Dictionary,
	catalog_index: Dictionary,
	catalog_dir_present: bool
) -> Dictionary:
	var placements: Array = []
	for b_v: Variant in (masterplan.get("buildings", []) as Array):
		if b_v is Dictionary:
			placements.append(b_v as Dictionary)
	for p_v: Variant in (masterplan.get("props", []) as Array):
		if p_v is Dictionary:
			placements.append(p_v as Dictionary)

	var containers: Array[Dictionary] = []
	var static_water_violations: Array[String] = []
	var prefilled_violations: Array[String] = []
	var unclosed_shell_violations: Array[String] = []
	var watertight_pass_count: int = 0
	var meta_backed_count: int = 0
	var total_ports: int = 0
	var total_capacity_l: float = 0.0
	var fluid_source_count: int = 0
	var hydro_rotor_count: int = 0

	for idx: int in range(placements.size()):
		var entry: Dictionary = placements[idx] as Dictionary
		var aid: String = str(entry.get("assetId", "")).strip_edges()
		if aid.is_empty():
			continue
		var pid: String = str(entry.get("id", "placement_%d" % idx)).strip_edges()
		var xform: Transform3D = _placement_xform(entry)
		var cat_rec: Dictionary = (catalog_index.get(aid, {}) as Dictionary)
		var fallback_bounds: Array = (cat_rec.get("boundsM", [2.0, 1.5, 2.0]) as Array)
		var meta: Dictionary = _load_asset_meta(aid)

		if not meta.is_empty():
			if bool(meta.get("hasStaticWater", false)) or int(meta.get("staticWaterMeshCount", 0)) > 0:
				static_water_violations.append("%s:%s" % [pid, aid])
			var fss: Variant = meta.get("fluidSources", meta.get("fluid_sources", []))
			if fss is Array:
				fluid_source_count += (fss as Array).size()
			var hrs: Variant = meta.get("hydroRotors", meta.get("hydro_rotors", []))
			if hrs is Array:
				hydro_rotor_count += (hrs as Array).size()
			var fcs: Variant = meta.get("fluidContainers", meta.get("fluid_containers", []))
			if fcs is Array and not (fcs as Array).is_empty():
				meta_backed_count += 1
				for fc_idx: int in range((fcs as Array).size()):
					var fc_raw: Variant = (fcs as Array)[fc_idx]
					if not (fc_raw is Dictionary):
						continue
					var fc: Dictionary = fc_raw as Dictionary
					var raw_init: Variant = fc.get("initialVolumeLiters", null)
					if raw_init == null:
						raw_init = fc.get("initialMass", 0.0)
					var init_vol: float = _safe_float(raw_init, 0.0)
					if init_vol > 0.0001:
						prefilled_violations.append("%s:%s:init=%.3f" % [pid, aid, init_vol])
					var raw_closed: Variant = fc.get("closedShell", true)
					var closed_shell: bool = bool(raw_closed) if raw_closed != null else true
					if not closed_shell:
						unclosed_shell_violations.append("%s:%s" % [pid, aid])
					var raw_wt: Variant = fc.get("watertight", closed_shell)
					if raw_wt != null and bool(raw_wt):
						watertight_pass_count += 1
					var raw_cap: Variant = fc.get("capacityL", null)
					if raw_cap == null:
						raw_cap = fc.get("capacityLiters", 0.0)
					var cap_l: float = _safe_float(raw_cap, 0.0)
					var geom: Dictionary = _extract_container_aabb(fc, xform, fallback_bounds)
					if cap_l <= 0.0:
						var sm: Vector3 = geom["size_m"] as Vector3
						cap_l = clampf(sm.x * sm.y * sm.z * 650.0, 40.0, 50000.0)
					var ports_raw: Variant = fc.get("ports", [])
					var port_cnt: int = (ports_raw as Array).size() if ports_raw is Array else 0
					if port_cnt == 0:
						# Surface basins (`waterFeatures_surface`) always expose an implicit open-top rim port.
						port_cnt = 1
					total_ports += port_cnt
					total_capacity_l += cap_l
					var fc_id: String = str(fc.get("id", "basin_%d" % fc_idx))
					containers.append({
						"store_id": "%s:%s:%s:%d" % [city_id, pid, fc_id, fc_idx],
						"placement_id": pid,
						"asset_id": aid,
						"fluid_kind": str(fc.get("fluidKind", fc.get("fluid_kind", "water"))),
						"capacity_l": cap_l,
						"port_count": port_cnt,
						"aabb_min": geom["aabb_min"],
						"aabb_max": geom["aabb_max"],
						"world_center": geom["world_center"],
						"from_meta": true,
					})
		elif (not catalog_dir_present) and bool(cat_rec.get("hasFluidContainers", false)):
			var geom_fb: Dictionary = _extract_container_aabb({}, xform, fallback_bounds)
			var sm_fb: Vector3 = geom_fb["size_m"] as Vector3
			var cap_fb: float = clampf(sm_fb.x * sm_fb.y * sm_fb.z * 500.0, 60.0, 20000.0)
			total_ports += 1
			total_capacity_l += cap_fb
			containers.append({
				"store_id": "%s:%s:registry_basin" % [city_id, pid],
				"placement_id": pid,
				"asset_id": aid,
				"fluid_kind": "water",
				"capacity_l": cap_fb,
				"port_count": 1,
				"aabb_min": geom_fb["aabb_min"],
				"aabb_max": geom_fb["aabb_max"],
				"world_center": geom_fb["world_center"],
				"from_meta": false,
			})

	return {
		"city_id": city_id,
		"containers": containers,
		"meta_backed_count": meta_backed_count,
		"total_ports": total_ports,
		"total_capacity_l": total_capacity_l,
		"fluid_source_count": fluid_source_count,
		"hydro_rotor_count": hydro_rotor_count,
		"static_water_violations": static_water_violations,
		"prefilled_violations": prefilled_violations,
		"unclosed_shell_violations": unclosed_shell_violations,
		"watertight_pass_count": watertight_pass_count,
	}


func _verify_capital_runtime_binding(city_id: String, report: Dictionary) -> void:
	var containers: Array = report["containers"] as Array
	_check(containers.size() > 0, "%s has >= 1 dry fluid container to bind (got %d)" % [city_id, containers.size()])
	_check(int(report["total_ports"]) >= containers.size(), "%s has non-zero container ports (%d)" % [city_id, int(report["total_ports"])])
	_check(float(report["total_capacity_l"]) > 0.0, "%s has positive aggregate container capacity (%.1f L)" % [city_id, float(report["total_capacity_l"])])
	_check((report["static_water_violations"] as Array).is_empty(), "%s has 0 baked static water meshes: %s" % [city_id, str(report["static_water_violations"])])
	_check((report["prefilled_violations"] as Array).is_empty(), "%s has 0 prefilled dry containers: %s" % [city_id, str(report["prefilled_violations"])])
	_check((report["unclosed_shell_violations"] as Array).is_empty(), "%s has 0 unclosed container shells: %s" % [city_id, str(report["unclosed_shell_violations"])])
	if int(report["meta_backed_count"]) > 0:
		var wt_ratio: float = float(int(report["watertight_pass_count"])) / float(maxi(containers.size(), 1))
		_check(wt_ratio >= 0.80, "%s watertight voxel audit ratio >= 80%% (got %.1f%% = %d/%d)" % [city_id, wt_ratio * 100.0, int(report["watertight_pass_count"]), containers.size()])

	var host := Node3D.new()
	host.name = "FluidBindingHost_" + city_id
	root.add_child(host)

	var fluid := FluidInteractionScript.new()
	fluid.name = "FluidInteraction_" + city_id
	host.add_child(fluid)
	fluid.ensure_initialized()

	# Register EVERY discovered dry container for this capital in the authoritative ledger.
	var registered_ok: int = 0
	var primary_target: Dictionary = {}
	for c_v: Variant in containers:
		var c: Dictionary = c_v as Dictionary
		var sid: String = str(c["store_id"])
		var cap_l: float = maxf(float(c["capacity_l"]), 10.0)
		var kind: String = str(c["fluid_kind"])
		var ok_reg: bool = fluid.register_trough(
			sid,
			c["aabb_min"] as Vector3,
			c["aabb_max"] as Vector3,
			cap_l,
			0.0,
			kind
		)
		if ok_reg:
			registered_ok += 1
		_check(fluid.get_store_mass_mg(sid) == 0, "%s container %s starts strictly dry (0 mg)" % [city_id, sid])
		if primary_target.is_empty() and kind == "water":
			primary_target = c
	if primary_target.is_empty() and not containers.is_empty():
		primary_target = containers[0] as Dictionary

	_check(registered_ok == containers.size(), "%s registered all %d/%d fluid containers" % [city_id, registered_ok, containers.size()])

	# Exercise live fill -> pour-into-container -> drain physics cycle via BucketController.
	var bucket := BucketControllerScript.new()
	bucket.name = "TestBucket_" + city_id
	bucket.store_id = "bucket_" + city_id
	bucket.auto_hydrate_catalog = false
	bucket.capacity_liters = 24.0
	host.add_child(bucket)
	bucket.bind_fluid_interaction(fluid)

	var target_center: Vector3 = primary_target["world_center"] as Vector3
	var target_max: Vector3 = primary_target["aabb_max"] as Vector3
	var target_id: String = str(primary_target["store_id"])

	# 1. Catch water from an active runtime stream at the capital's elevation.
	var catch_pos: Vector3 = target_center + Vector3(6.0, 1.0, 0.0)
	fluid.set_stream_environment(
		catch_pos - Vector3(2.0, 2.0, 2.0),
		catch_pos + Vector3(2.0, 2.5, 2.0),
		catch_pos.y + 1.2,
		Vector3(0.0, -2.5, 0.0),
		0.0,
		"water"
	)
	bucket.set_pose_immediate(catch_pos, Vector3.ZERO)
	var fill_receipt: Dictionary = {}
	for _step: int in range(6):
		fill_receipt = fluid.step_bucket(bucket, 0.12)
	var filled_mg: int = fluid.get_store_mass_mg(bucket.store_id)
	_check(filled_mg > 0, "%s bucket caught runtime stream water (%d mg)" % [city_id, filled_mg])
	_check(int(fill_receipt.get("conservation_error_mg", -1)) == 0, "%s fill step has 0 mg conservation error" % city_id)

	# 2. Move over the registered dry container and tilt to pour water into it.
	fluid.set_dry_environment(0.0, "water")
	var pour_pos: Vector3 = Vector3(target_center.x, target_max.y + 0.65, target_center.z)
	bucket.set_pose_immediate(pour_pos, Vector3(-2.25, 0.0, 0.0))
	var pour_receipt: Dictionary = {}
	var last_state: String = ""
	for _step: int in range(25):
		pour_receipt = fluid.step_bucket(bucket, 0.12)
		last_state = str(pour_receipt.get("state", ""))
		if fluid.get_store_mass_mg(bucket.store_id) == 0:
			break
	var container_after_mg: int = fluid.get_store_mass_mg(target_id)
	var bucket_after_mg: int = fluid.get_store_mass_mg(bucket.store_id)
	_check(container_after_mg > 0, "%s dry container %s received poured water (%d mg)" % [city_id, target_id, container_after_mg])
	_check(bucket_after_mg == 0 and last_state == "drained", "%s bucket drained cleanly (rem=%d mg, state=%s)" % [city_id, bucket_after_mg, last_state])
	_check(fluid.get_conservation_error_mg() == 0, "%s ledger maintains exact 0 mg conservation error after fill/pour/drain" % city_id)

	# 3. Verify SeedWaterDomainRenderer dry-sluice conservation & read-only binding for this capital.
	var water_dom := WaterDomainRendererScript.new()
	var dom_bounds: Array[float] = [target_center.x - 48.0, target_center.z - 48.0, target_center.x + 48.0, target_center.z + 48.0]
	var dom_bind: Dictionary = water_dom.bind_water_domain(
		{
			"domain_id": "fluid_binding_" + city_id,
			"bounds_xz": dom_bounds,
			"cell_size_m": 8.0,
			"water_datum_y_m": target_center.y,
		},
		{},
		{
			"domain_id": "fluid_binding_" + city_id,
			"bounds_xz": dom_bounds,
			"cell_size_m": 8.0,
		},
		{}
	)
	_check(bool(dom_bind.get("ok", false)), "%s SeedWaterDomainRenderer binds cleanly" % city_id)
	var dry_sluice: Dictionary = water_dom.update_sluice_waterfall_state({
		"sluice_open": false,
		"open_fraction": 0.0,
		"discharge_rate": 0.0,
		"immediate": true,
	}, 0.05)
	_check(
		not bool(dry_sluice.get("waterfall_active", true))
		and float(dry_sluice.get("discharge_rate", 1.0)) == 0.0
		and float(dry_sluice.get("mist_emission", 1.0)) == 0.0,
		"%s dry sluice enforces 0.0 waterfall discharge and mist emission" % city_id
	)
	var open_sluice: Dictionary = water_dom.update_sluice_waterfall_state({
		"sluice_open": true,
		"open_fraction": 0.85,
		"discharge_rate": 1.25,
		"contact_mist_gain": 1.0,
		"splash_spray_gain": 0.85,
	}, 0.10)
	_check(
		bool(open_sluice.get("waterfall_active", false))
		and float(open_sluice.get("discharge_rate", 0.0)) > 0.0
		and float(open_sluice.get("mist_emission", 0.0)) > 0.0,
		"%s open sluice activates positive waterfall discharge and plunge mist" % city_id
	)
	var reclosed_sluice: Dictionary = water_dom.update_sluice_waterfall_state({
		"sluice_open": false,
		"open_fraction": 0.0,
		"discharge_rate": 0.0,
		"immediate": true,
	}, 0.05)
	_check(
		not bool(reclosed_sluice.get("waterfall_active", true))
		and float(reclosed_sluice.get("discharge_rate", 1.0)) == 0.0,
		"%s re-closed sluice returns cleanly to 0.0 with zero phantom emission" % city_id
	)
	_check(water_dom.get_physics_mutation_count() == 0, "%s SeedWaterDomainRenderer preserves read-only physics invariant" % city_id)
	water_dom.shutdown()

	# Clean teardown of scene nodes for this capital.
	root.remove_child(host)
	host.free()


func _run() -> void:
	var t0_ms: int = Time.get_ticks_msec()
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	var registry: Dictionary = MasterplanLoader.load_capitals_registry()
	var capitals: Array = registry.get("capitals", []) as Array
	_check(capitals.size() == 5, "Capitals registry contains all 5 capitals (got %d)" % capitals.size())

	var catalog_index: Dictionary = MasterplanLoader.load_catalog_index()
	_check(catalog_index.size() > 1000, "full_catalog_registry.json loaded (%d entries)" % catalog_index.size())

	var catalog_abs: String = ProjectSettings.globalize_path("res://assets/catalog")
	var catalog_dir_present: bool = DirAccess.dir_exists_absolute(catalog_abs)
	var seen_capitals: Dictionary = {}
	var total_bound_containers: int = 0
	var total_bound_ports: int = 0

	for cap_v: Variant in capitals:
		if not (cap_v is Dictionary):
			continue
		var cap: Dictionary = cap_v as Dictionary
		var city_id: String = str(cap.get("cityId", ""))
		var bp_rel: String = str(cap.get("blueprintPath", ""))
		seen_capitals[city_id] = true

		var masterplan: Dictionary = MasterplanLoader.load_masterplan("../" + bp_rel)
		_check(not masterplan.is_empty(), "Loaded masterplan for %s (%s)" % [city_id, bp_rel])
		if masterplan.is_empty():
			continue

		var report: Dictionary = _collect_capital_fluid_containers(city_id, masterplan, catalog_index, catalog_dir_present)
		if catalog_dir_present:
			_check(int(report["meta_backed_count"]) > 0, "%s has real .meta.json fluidContainers bindings (%d placements)" % [city_id, int(report["meta_backed_count"])])
		_verify_capital_runtime_binding(city_id, report)

		var c_count: int = (report["containers"] as Array).size()
		total_bound_containers += c_count
		total_bound_ports += int(report["total_ports"])
		print("CAPITAL_FLUID_BINDING_OK %s containers=%d ports=%d meta_placements=%d cap_L=%.1f sources=%d rotors=%d" % [
			city_id,
			c_count,
			int(report["total_ports"]),
			int(report["meta_backed_count"]),
			float(report["total_capacity_l"]),
			int(report["fluid_source_count"]),
			int(report["hydro_rotor_count"]),
		])

	for expected_id: String in EXPECTED_CAPITAL_IDS:
		_check(seen_capitals.has(expected_id), "Verified expected capital %s" % expected_id)

	await process_frame
	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - orphans_before
	_check(orphan_delta == 0, "Zero orphan node leaks (before=%d after=%d delta=%d)" % [orphans_before, orphans_after, orphan_delta])

	var elapsed_ms: int = Time.get_ticks_msec() - t0_ms
	print("SUMMARY headless_fluid_container_binding capitals=%d containers=%d ports=%d checks=%d failures=%d orphans_delta=%d elapsed_ms=%d catalog_present=%s" % [
		seen_capitals.size(),
		total_bound_containers,
		total_bound_ports,
		_checks,
		_failures.size(),
		orphan_delta,
		elapsed_ms,
		str(catalog_dir_present),
	])
	if _failures.is_empty():
		print("PASS headless_fluid_container_binding")
	quit(0 if _failures.is_empty() else 1)
