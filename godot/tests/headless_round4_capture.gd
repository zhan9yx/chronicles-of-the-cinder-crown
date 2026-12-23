extends SceneTree

## Live scene capture for the Round 4 proof renderer. This writes Godot scene
## state and geometry, so it also runs with the headless dummy video driver.
## godot --headless --path godot --script res://tests/headless_round4_capture.gd -- --out-dir /tmp/seed-round4
## Add --shots city_street_dusk,player_sword_street to capture particular views.

const Exporter = preload("res://scripts/seed_scene_snapshot_exporter.gd")
const WORLD = preload("res://scenes/seed_world_main.tscn")
const VIEWPORT_SIZE := Vector2i(1600, 900)
const SHOTS: Array[String] = [
	"city_skyline_day", "city_street_dusk", "city_street_night", "player_sword_street",
	"player_sword_idle", "player_pickaxe_idle", "player_staff_idle",
	"caravan_town", "wilderness_ecotone",
]
const IDLE_SLOTS := {
	"player_sword_idle": [1, "sword"],
	"player_pickaxe_idle": [5, "pickaxe"],
	"player_staff_idle": [3, "water_staff"],
}
const SEED: int = 20261221
const SWORD_STRIKE_TIME_S: float = 0.09

var _quality: String = "Ultra"
var _world: Node3D
var _player: CharacterBody3D
var _hud: CanvasLayer
var _terrain: Node
var _playthrough: Dictionary = {}


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	if DisplayServer.get_name().to_lower() != "headless":
		_fail("must run with godot --headless")
		return
	if not ClassDB.class_exists(&"SeedWorldGenNode") or not ClassDB.class_exists(&"SeedRuntimeNode"):
		_fail("compiled Seed GDExtension is unavailable")
		return
	var args := _parse_args()
	if not bool(args.get("ok", false)):
		_fail(str(args.get("reason")))
		return
	_quality = str(args["quality"])
	root.size = VIEWPORT_SIZE
	_world = WORLD.instantiate() as Node3D
	_world.call("configure_launch", {
		"quality_tier": _quality,
		"world_seed": SEED,
		"selected_character_id": "race_morningstar_human",
		"generator_version": 5,
	})
	root.add_child(_world)
	_world.set_process(false)
	_world.set_physics_process(false)
	_player = _world.get_node("Player") as CharacterBody3D
	_player.set_physics_process(false)
	_hud = _world.get_node("SeedHud") as CanvasLayer
	_terrain = _world.get("_terrain_streamer") as Node
	var relief: Dictionary = _world.call("get_v5_relief_status") as Dictionary
	if not bool(relief.get("v5_relief_active", false)) or _terrain == null:
		_fail("the live relief terrain did not mount")
		return
	await process_frame
	await process_frame
	var shot_ids: Array = args["shots"] as Array
	if shot_ids.has("player_sword_street"):
		_playthrough = _play_at_mill()
		if not bool(_playthrough.get("ok", false)):
			_fail("live mill commands failed: %s" % [_playthrough])
			return
	var index: Dictionary = {"schema": "seed_round4_live_capture_v1", "shots": []}
	var all_ok: bool = true
	for raw_id: Variant in shot_ids:
		var shot_id: String = str(raw_id)
		var shot: Dictionary = _get_shot_spec(shot_id)
		if not bool(shot.get("ok", false)):
			all_ok = false
			printerr("ROUND4_SHOT_FAILED %s %s" % [shot_id, shot])
			continue
		var gameplay: bool = shot_id.begins_with("player_")
		_stage_clock(float(shot["hour"]))
		_world.call("set_camera_perspective_v2", gameplay)
		_hud.call("set_clean_hud_hidden", not gameplay)
		if gameplay:
			_world.call("select_hotbar_slot", IDLE_SLOTS.get(shot_id, [1])[0])
			_player.call("set_viewmodel_bob_enabled", false)
			_hud.call("select_event_log_category", "all")
			_hud.call("set_event_log_open", shot_id == "player_sword_street")
		await process_frame
		await process_frame
		var out_dir: String = str(args["out_dir"]).path_join(shot_id)
		print("ROUND4_CAPTURE_START %s %s" % [shot_id, shot["pos"]])
		var result: Dictionary = Exporter.export_camera_snapshot(_world, shot_id, _quality, SEED, out_dir, {
			"camera_spec_override": shot,
			"include_viewmodel_geometry": gameplay,
			"after_camera_settle": _inspect_and_drive_capture.bind(shot),
		})
		var validated: Dictionary = _validate_export(result, shot)
		if not bool(validated.get("ok", false)):
			all_ok = false
			printerr("ROUND4_SHOT_FAILED %s %s" % [shot_id, validated])
		var shots: Array = index["shots"] as Array
		shots.append({"id": shot_id, "directory": shot_id, "validation": validated})
		print("ROUND4_SHOT_RESULT %s %s" % [shot_id, validated])
	index["ok"] = all_ok
	var index_path: String = str(args["out_dir"]).path_join("capture_index.json")
	DirAccess.make_dir_recursive_absolute(index_path.get_base_dir())
	var file := FileAccess.open(index_path, FileAccess.WRITE)
	if file == null:
		_fail("could not write " + index_path)
		return
	file.store_string(JSON.stringify(index, "  ") + "\n")
	file.close()
	_cleanup()
	quit(0 if all_ok else 1)


func _parse_args() -> Dictionary:
	var args: PackedStringArray = OS.get_cmdline_user_args()
	var shot_ids: Array[String] = SHOTS.duplicate()
	var out_dir: String = ProjectSettings.globalize_path("res://").rstrip("/").get_base_dir().path_join("artifacts/round4_proof/snapshots")
	var quality: String = _quality
	if args.size() % 2 != 0:
		return {"ok": false, "reason": "arguments require --shots, --out-dir or --quality followed by a value"}
	for i: int in range(0, args.size(), 2):
		var value: String = args[i + 1].strip_edges()
		match args[i]:
			"--out-dir":
				out_dir = value if value.is_absolute_path() else ProjectSettings.globalize_path("res://../" + value)
			"--shots":
				shot_ids.clear()
				for id: String in value.split(",", false):
					if not SHOTS.has(id) or shot_ids.has(id):
						return {"ok": false, "reason": "unknown or duplicate shot " + id}
					shot_ids.append(id)
			"--quality":
				quality = value
			_:
				return {"ok": false, "reason": "unrecognized option " + args[i]}
	if shot_ids.is_empty() or out_dir.is_empty() or not quality in ["Low", "Medium", "High", "Ultra"]:
		return {"ok": false, "reason": "a shot list, output directory and valid quality tier are required"}
	return {"ok": true, "out_dir": out_dir, "quality": quality, "shots": shot_ids}


func _get_shot_spec(shot_id: String) -> Dictionary:
	var spec: Dictionary
	match shot_id:
		"city_skyline_day":
			spec = Exporter.get_camera_spec("H3")
			spec["hour"] = 10.5
		"city_street_dusk", "city_street_night", "player_sword_street", "player_sword_idle", "player_pickaxe_idle", "player_staff_idle":
			spec = Exporter.get_camera_spec("V3")
			spec["hour"] = 17.8 if shot_id == "city_street_dusk" else (21.5 if shot_id == "city_street_night" else 16.5)
		"caravan_town":
			spec = _outer_spec(Vector2(-1706.0, -542.0), Vector2(-1654.0, -594.0), 13.5, 2.5, 68.0)
			spec["hour"] = 10.5
			spec["regional_site"] = "town_caravan_crossing"
		"wilderness_ecotone":
			spec = _find_ecotone_spec()
			spec["hour"] = 15.5
		_:
			return {"ok": false, "reason": "unknown_shot"}
	spec["id"] = shot_id
	return spec


func _terrain_sample(at: Vector2) -> Dictionary:
	var sample: Dictionary = _terrain.call("sample_wilderness_biome_and_ground", Vector3(at.x, 0.0, at.y)) as Dictionary
	return {
		"xz": [at.x, at.y],
		"relief_grounded": bool(sample.get("relief_grounded", false)),
		"biome_id": str(sample.get("biome_id", "")),
		"height_m": float(sample.get("height_m", 0.0)),
	}


func _outer_spec(from: Vector2, to: Vector2, eye_clearance: float, target_clearance: float, fov: float) -> Dictionary:
	var foreground: Dictionary = _terrain_sample(from)
	var background: Dictionary = _terrain_sample(to)
	if not bool(foreground["relief_grounded"]) or not bool(background["relief_grounded"]):
		return {"ok": false, "reason": "no_live_relief_support", "ground_samples": [foreground, background]}
	var camera_pos: Array[float] = [from.x, float(foreground["height_m"]) + eye_clearance, from.y]
	return {
		"ok": true,
		"pos": camera_pos,
		"stream_focus_pos": camera_pos,
		"look_at": [to.x, float(background["height_m"]) + target_clearance, to.y],
		"fov_deg": fov,
		"far_m": 4500.0,
		"expected_tier": _quality,
		"outdoors": true,
		"ground_samples": [foreground, background],
	}


func _find_ecotone_spec() -> Dictionary:
	# The surveyed eastern marsh and woods meet along the Silverwoods road.
	# Frame a candidate only when the live terrain sampler sees multiple biomes.
	var neighbor_views: Array[Array] = [
		[Vector2(2220.0, -810.0), Vector2(2880.0, -1190.0)],
		[Vector2(2380.0, -860.0), Vector2(2950.0, -1520.0)],
		[Vector2(2070.0, -470.0), Vector2(2850.0, -1330.0)],
		[Vector2(-2390.0, -766.0), Vector2(-2920.0, -1190.0)],
	]
	for view: Array in neighbor_views:
		var from: Vector2 = view[0] as Vector2
		var to: Vector2 = view[1] as Vector2
		var spec: Dictionary = _outer_spec(from, to, 27.0, 12.0, 74.0)
		if not bool(spec.get("ok", false)):
			continue
		var samples: Array = spec["ground_samples"] as Array
		var dx: Vector2 = from.direction_to(to).orthogonal() * 95.0
		var midpoint: Vector2 = from.lerp(to, 0.44)
		samples.append(_terrain_sample(midpoint))
		samples.append(_terrain_sample(midpoint + dx))
		samples.append(_terrain_sample(midpoint - dx))
		var biomes: Dictionary = {}
		for sample: Dictionary in samples:
			if bool(sample["relief_grounded"]) and not str(sample["biome_id"]).is_empty():
				biomes[sample["biome_id"]] = true
		if biomes.size() >= 2:
			spec["sampled_biomes"] = biomes.keys()
			return spec
	return {"ok": false, "reason": "no_sampled_ecotone"}


func _stage_clock(hour: float) -> void:
	var phase: float = hour / 24.0
	_world.set("_world_minutes", hour * 60.0)
	_world.set("_v7_style_override_active", false)
	var atmosphere: Node = _world.get_node("AtmosphereController")
	atmosphere.call("set_time_of_day", phase)
	var weather: Node = _world.get("_atmosphere_v2") as Node
	if weather != null:
		weather.call("set_day_phase", phase)
	_world.call("_update_night_glow", phase)
	_world.call("_sync_v5_aerial_atmosphere", true)
	_world.call("_update_hud_live")


func _play_at_mill() -> Dictionary:
	var route: Dictionary = {}
	var director: Node = _world.get_node_or_null("SeedSocietyDialogueDirector")
	if director != null:
		var dialogue: Dictionary = director.call("open_dialogue", "npc_mill_overseer_tomas") as Dictionary
		route["mill_dialogue_opened"] = bool(dialogue.get("ok", false))
		_hud.call("close_npc_dialogue")
	var contract: Dictionary = _world.call("mill_accept_contract") as Dictionary
	var sluice: Dictionary = _world.call("set_sluice_open", true) as Dictionary
	for i: int in range(25):
		_world.call("mill_step_authoritative", 0.1)
	var scoop: Dictionary = _world.call("mill_scoop_water", 6.0) as Dictionary
	var pour: Dictionary = _world.call("mill_pour_trough", 6.0) as Dictionary
	if director != null:
		var followup: Dictionary = director.call("open_dialogue", "npc_mill_overseer_tomas") as Dictionary
		route["mill_followup_dialogue_opened"] = bool(followup.get("ok", false))
		_hud.call("close_npc_dialogue")
	route["mill_contract"] = bool(contract.get("ok", false))
	route["mill_sluice"] = bool(sluice.get("ok", false))
	route["mill_bucket_scoop"] = bool(scoop.get("ok", false))
	route["mill_trough_pour"] = bool(pour.get("ok", false))
	route["ok"] = route["mill_contract"] and route["mill_sluice"] and route["mill_bucket_scoop"] and route["mill_trough_pour"]
	return route


func _inspect_and_drive_capture(shot: Dictionary) -> Dictionary:
	var stage: Dictionary = {"ok": true}
	var shot_id: String = str(shot["id"])
	if bool(shot.get("outdoors", false)):
		var camera_pos: Array = shot["pos"] as Array
		var focus := Vector3(float(camera_pos[0]), float(camera_pos[1]), float(camera_pos[2]))
		stage["ground_samples"] = shot["ground_samples"]
		stage["sampled_biomes"] = shot.get("sampled_biomes", [])
		stage["wilderness_dressing"] = _world.call("update_wilderness_chunk_dressing", focus, 8)
		var region: Node = _world.get("_wilderness_regions") as Node
		if region != null:
			for i: int in range(8192):
				var status: Dictionary = region.call("status") as Dictionary
				var ecology: Dictionary = status.get("ecology", {}) as Dictionary
				if int(status.get("pending", 0)) == 0 and int(ecology.get("pending_patches", 0)) == 0:
					break
				region.call("pump")
			stage["regional_stream"] = region.call("status")
	_world.call("update_fixture_viewer", _player.global_position)
	if shot_id.begins_with("city_street_") or shot_id.begins_with("player_"):
		var clearance: Dictionary = _inspect_street_camera()
		stage["street_camera_clearance"] = clearance
		if not bool(clearance["ok"]):
			stage["ok"] = false
			return stage
	if IDLE_SLOTS.has(shot_id):
		# Sample the settled equip pose. Keep the production hand/socket solve.
		_player.call("_tick_camera_juice", 0.25)
	elif shot_id == "player_sword_street":
		stage["prior_gameplay"] = _playthrough
		var guard: Dictionary = _world.call("trigger_alternate_action") as Dictionary
		stage["sword_guard"] = bool(guard.get("ok", false)) and str(guard.get("action", "")) == "guard"
		var attack: Dictionary = _world.call("trigger_primary_action") as Dictionary
		stage["sword_action"] = {"ok": bool(attack.get("ok", false)), "action": str(attack.get("action", "")), "slot": int(attack.get("slot", 0))}
		stage["ok"] = bool(attack.get("ok", false)) and str(attack.get("action", "")) == "sword_slash"
		if bool(stage["ok"]):
			# Sample the production pose timeline with the survey camera held fixed.
			_player.set("_fp_action_timer", float(_player.get("_fp_action_timer")) - SWORD_STRIKE_TIME_S)
			_player.call("_apply_viewmodel_transform_now")
	return stage


func _inspect_street_camera() -> Dictionary:
	var camera: Camera3D = _player.get("camera") as Camera3D
	var eye: Vector3 = camera.global_position
	var ground: Dictionary = _world.call("sample_relief_support_v5", eye.x, eye.y + 0.25, eye.z, 4.0, 0.10) as Dictionary
	var eye_clearance: float = eye.y - float(ground.get("y_m", eye.y))
	var screen_size: Vector2 = camera.get_viewport().get_visible_rect().size
	var blocking: Array[Dictionary] = []
	for offset: Vector2 in [Vector2.ZERO, Vector2(0.35, 0.0), Vector2(-0.35, 0.0), Vector2(0.0, 0.35), Vector2(0.0, -0.35)]:
		var world_ray: Vector3 = camera.project_ray_normal(screen_size * (Vector2(0.5, 0.5) + offset))
		var query := PhysicsRayQueryParameters3D.create(eye, eye + world_ray * 0.45, 0xFFFFFFFF, [_player.get_rid()])
		query.hit_from_inside = true
		var hit: Dictionary = camera.get_world_3d().direct_space_state.intersect_ray(query)
		if not hit.is_empty():
			var collider: Node = hit.get("collider") as Node
			var position: Vector3 = hit["position"] as Vector3
			blocking.append({"collider": str(collider.get_path()) if collider != null else "", "distance_m": position.distance_to(eye)})
	return {
		"ok": bool(ground.get("found", false)) and eye_clearance >= 1.4 and eye_clearance <= 2.1 and blocking.is_empty(),
		"ground_found": bool(ground.get("found", false)),
		"ground_y_m": float(ground.get("y_m", eye.y)),
		"eye_clearance_m": eye_clearance,
		"near_clip_probe_m": 0.45,
		"blocked_rays": blocking,
	}


func _validate_export(result: Dictionary, shot: Dictionary) -> Dictionary:
	if not bool(result.get("ok", false)):
		return {"ok": false, "error": result.get("error", "export_failed"), "stage": result.get("shot_stage", {})}
	var dump: Dictionary = result["world_dump"] as Dictionary
	var lighting: Dictionary = dump["effective_lighting"] as Dictionary
	var divergence: Dictionary = lighting["divergence"] as Dictionary
	var material_manifest: Dictionary = dump["material_manifest"] as Dictionary
	var manifest_entries: Dictionary = material_manifest["materials"] as Dictionary
	var hud: Dictionary = dump["hud_snapshot"] as Dictionary
	var event_dock: Dictionary = hud.get("event_dock", {}) as Dictionary
	var shot_id: String = str(shot["id"])
	var material_matches: bool = _validate_material_bindings(result, manifest_entries)
	var native_atmosphere_ok: bool = str(lighting["fog_backend"]) == "native" and not bool(lighting["single_pass_compositor_active"]) and not bool(divergence["has_divergence"])
	native_atmosphere_ok = native_atmosphere_ok and str((lighting["world_environment"] as Dictionary).get("sky_material_type", "")) == "PhysicalSkyMaterial"
	var visible_fixture_lights: int = _count_visible_fixture_lights(dump["light_state"] as Dictionary)
	var dusk_or_night: bool = shot_id in ["city_street_dusk", "city_street_night"]
	var fixture_time_ok: bool = not dusk_or_night or (visible_fixture_lights > 0 and bool(lighting["is_night"]) == (shot_id == "city_street_night"))
	var model_parts: Dictionary = {"hand": 0, "weapon": 0}
	for row: Dictionary in dump["array_meshes"] as Array:
		var role: String = str(row.get("viewmodel_role", ""))
		if model_parts.has(role):
			model_parts[role] = int(model_parts[role]) + 1
	var valid: bool = material_matches and native_atmosphere_ok and fixture_time_ok and int(dump["missing_assets"]) == 0 and int(dump["relocated_buildings"]) == 0
	var grip: Dictionary = {}
	if shot_id == "player_sword_street":
		grip = _inspect_grip_visibility(dump, event_dock)
		valid = valid and bool(grip["clear"]) and bool(event_dock.get("expanded", false)) and (event_dock.get("rows", []) as Array).size() >= 3 and int(model_parts["hand"]) > 0 and int(model_parts["weapon"]) > 0
	elif IDLE_SLOTS.has(shot_id):
		var vm: Dictionary = dump["first_person_viewmodel"]
		var pose: Dictionary = vm["native_pose"]
		var contact: Dictionary = pose.get("grip_contact", {})
		var uv: Array = contact.get("item_viewport_uv", [])
		var on_screen := uv.size() == 2 and Rect2(Vector2.ZERO, Vector2.ONE).has_point(Vector2(uv[0], uv[1]))
		grip = {"item": vm["active_item_id"], "uv": uv, "phase": pose["action"]["phase"], "error_m": contact.get("alignment_error_m", -1.0)}
		valid = valid and on_screen and grip.item == IDLE_SLOTS[shot_id][1] and grip.phase == "idle"
		valid = valid and float(grip.error_m) >= 0.0 and float(grip.error_m) <= 0.0001 and int(model_parts.hand) > 0 and int(model_parts.weapon) > 0
	return {
		"ok": valid,
		"material_count": manifest_entries.size(),
		"material_bindings_match": material_matches,
		"missing_assets": dump["missing_assets"],
		"relocated_buildings": dump["relocated_buildings"],
		"native_atmosphere_ok": native_atmosphere_ok,
		"compositor_active": lighting["single_pass_compositor_active"],
		"fog_backend": lighting["fog_backend"],
		"stale_horizon_override_detected": divergence["stale_horizon_override_detected"],
		"double_fog_count": divergence["double_fog_count"],
		"sun_drift_deg": divergence["max_sun_dir_divergence_deg"],
		"rounded_sun_drift_deg": (lighting["sun_direction_readback"] as Dictionary)["snapshot_rounding_deg"],
		"solar_elevation_deg": lighting["solar_elevation_deg"],
		"visible_fixture_lights": visible_fixture_lights,
		"fixture_time_ok": fixture_time_ok,
		"street_camera_clearance": (dump["shot_stage"] as Dictionary).get("street_camera_clearance", {}),
		"event_rows_visible": (event_dock.get("rows", []) as Array).size(),
		"viewmodel_meshes": model_parts,
		"grip": grip,
	}


func _validate_material_bindings(result: Dictionary, materials: Dictionary) -> bool:
	var snapshot: Dictionary = result["snapshot"] as Dictionary
	var snapshot_manifest: Dictionary = snapshot["material_manifest"] as Dictionary
	var snapshot_materials: Dictionary = snapshot_manifest["materials"] as Dictionary
	for key: String in snapshot_materials:
		if materials.get(key) != snapshot_materials[key]:
			printerr("ROUND4_MATERIAL_CHANGED ", key)
			return false
	var dump: Dictionary = result["world_dump"] as Dictionary
	for group: String in ["array_meshes", "multimeshes", "hydrated_assets", "instanced_glb_batches"]:
		for item: Dictionary in dump[group] as Array:
			if not materials.has(item.get("material_key", "")):
				printerr("ROUND4_MATERIAL_MISSING ", item.get("node_path", item.get("asset_id", "")))
				return false
			for surface: Dictionary in item.get("surfaces", []) as Array:
				var material: Dictionary = materials.get(surface.get("material_key", ""), {}) as Dictionary
				if material.is_empty() or material["alpha_mode"] != surface["alpha_mode"] or material["alpha_cutoff"] != surface["alpha_cutoff"] or material["receive_shadow"] != surface["receive_shadow"]:
					printerr("ROUND4_SURFACE_MATERIAL_MISMATCH ", item.get("node_path", ""), " ", surface.get("material_key", ""))
					return false
	return not materials.is_empty()


func _count_visible_fixture_lights(light_state: Dictionary) -> int:
	var camera: Camera3D = _player.get("camera") as Camera3D
	var count: int = 0
	for light: Dictionary in light_state.get("omni_lights", []) as Array:
		if str(light.get("fixture_socket_id", "")).is_empty() or not bool(light.get("visible", false)) or float(light.get("energy", 0.0)) <= 0.0:
			continue
		var position: Array = light["position"] as Array
		if camera.is_position_in_frustum(Vector3(float(position[0]), float(position[1]), float(position[2]))):
			count += 1
	return count


func _inspect_grip_visibility(dump: Dictionary, event_dock: Dictionary) -> Dictionary:
	var viewmodel: Dictionary = dump["first_person_viewmodel"] as Dictionary
	var pose: Dictionary = viewmodel.get("native_pose", {}) as Dictionary
	var action: Dictionary = pose.get("action", {}) as Dictionary
	var contact: Dictionary = pose.get("grip_contact", {}) as Dictionary
	var grip_uv: Array = contact.get("item_viewport_uv", []) as Array
	var camera: Dictionary = dump["camera"] as Dictionary
	var viewport: Array = camera.get("viewport", []) as Array
	var dock: Dictionary = event_dock.get("screen_rect_px", {}) as Dictionary
	var clear: bool = false
	if grip_uv.size() == 2 and viewport.size() == 2 and not dock.is_empty():
		var uv := Vector2(float(grip_uv[0]), float(grip_uv[1]))
		var pixel: Vector2 = uv * Vector2(float(viewport[0]), float(viewport[1]))
		var dock_bounds := Rect2(float(dock["x"]), float(dock["y"]), float(dock["width"]), float(dock["height"]))
		clear = Rect2(Vector2.ZERO, Vector2.ONE).has_point(uv) and dock_bounds.has_area() and not dock_bounds.grow(8.0).has_point(pixel)
		clear = clear and str(action.get("phase", "")) == "strike" and float(contact.get("alignment_error_m", INF)) <= 0.004
	return {"clear": clear, "uv": grip_uv, "phase": action.get("phase", ""), "elapsed_s": action.get("elapsed_sec", 0.0)}


func _fail(reason: String) -> void:
	printerr("ROUND4_CAPTURE_FAILED ", reason)
	_cleanup()
	quit(1)


func _cleanup() -> void:
	if is_instance_valid(_world):
		_world.call("cleanup")
		root.remove_child(_world)
		_world.free()
		_world = null
