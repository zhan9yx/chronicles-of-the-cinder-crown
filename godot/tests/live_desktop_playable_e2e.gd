extends SceneTree

## Live Metal E2E Acceptance Test for Track A4 (Unified Desktop Entry & Playable World).
## Exercises the complete interactive desktop user journey on live GPU rendering:
## 1. Boots desktop_main.tscn with interactive auto-boot -> verifies LaunchMenu mounts.
## 2. Clicks New World button -> verifies SeedWorldMain mounts with PlayerController,
##    FluidMPMController, WaterwheelRig, BucketController, SeedHud, and SeedRuntimeHost.
## 3. Simulates 20+ real rendered frames -> exercises hotbar 1-5 actions & fast-travel.
## 4. Switches F2 RTX 30 quality tiers across all 4 presets (Low, Medium, High, Ultra)
##    verifying visual updates and strict simulation/conservation invariance.
## 5. Triggers F5 Quick Save & F9 Quick Load verifying 0 tick/snapshot divergence.
## 6. Verifies clean shutdown with 0 RD RID leaks and 0 orphan node leaks.

const DESKTOP_MAIN_SCENE = preload("res://scenes/desktop_main.tscn")
const TEST_QUICKSAVE_PATH: String = "user://saves/e2e_desktop_playable_quicksave.json"

var _checks: int = 0
var _failures: Array[String] = []
var _phase: int = 0
var _frame_counter: int = 0

var _main: Node = null
var _world: Node = null
var _orphans_baseline: int = 0
var _root_children_baseline: int = 0
var _saved_tick: int = -1
var _saved_sha: String = ""
var _saved_district: String = ""
var _saved_pos: Vector3 = Vector3.ZERO
var _hydration_summary: Dictionary = {}


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _process(_delta: float) -> bool:
	match _phase:
		0:
			_phase_boot_desktop_and_launch_menu()
			_phase = 1
		1:
			_phase_click_new_world_and_verify_mount()
			_phase = 2
			_frame_counter = 0
		2:
			_frame_counter += 1
			if _frame_counter == 10:
				_phase_exercise_gameplay_and_fast_travel()
			elif _frame_counter >= 24:
				_phase_exercise_quality_tiers_and_save()
				_phase = 3
				_frame_counter = 0
		3:
			_frame_counter += 1
			if _frame_counter >= 4:
				_phase_exercise_quick_load_and_teardown()
				_phase = 4
				_frame_counter = 0
		4:
			_frame_counter += 1
			if _frame_counter >= 3:
				_phase_verify_zero_leaks_and_finish()
				_phase = 5
	return false


func _phase_boot_desktop_and_launch_menu() -> void:
	_orphans_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_root_children_baseline = root.get_child_count()

	var main_scene_cfg: String = str(ProjectSettings.get_setting("application/run/main_scene", ""))
	_check(main_scene_cfg == "res://scenes/desktop_main.tscn", "main_scene must be desktop_main.tscn")

	_main = DESKTOP_MAIN_SCENE.instantiate()
	_check(_main != null, "desktop_main.tscn instantiation failed")
	if _main == null:
		return

	# Enable interactive auto-boot so DesktopMain._ready() runs the exact desktop startup flow
	_main.set("force_auto_boot", true)
	root.add_child(_main)

	var report: Dictionary = _main.call("get_boot_report")
	_check(bool(report.get("interactive_booted", false)), "DesktopMain._ready() did not run interactive boot")
	_check(bool(report.get("launch_menu_mounted", false)), "LaunchMenu failed to mount on interactive boot")

	var menu: Node = _main.call("get_mounted_launch_menu")
	_check(menu != null and is_instance_valid(menu), "get_mounted_launch_menu returned null")
	if menu != null:
		_check(menu.get_node_or_null("SessionFrame") != null, "LaunchMenu missing SessionFrame")
		_check(menu.get_node_or_null("PlayControls") != null, "LaunchMenu missing PlayControls")
		var diag_text: String = str(menu.call("get_diagnostics_text"))
		_check(diag_text.contains("Godot"), "LaunchMenu diagnostics missing engine version")
		var new_btn: Node = menu.get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/NewGameButton")
		_check(new_btn is Button, "LaunchMenu missing NewGameButton")
		# Cycle quality tier button once and set back to High
		var cycled: String = str(menu.call("cycle_quality_tier"))
		_check(cycled == "Ultra", "LaunchMenu quality cycle from High should select Ultra (got %s)" % cycled)
		menu.call("set_quality_tier", "High")


func _phase_click_new_world_and_verify_mount() -> void:
	if _main == null:
		return
	var menu: Node = _main.call("get_mounted_launch_menu")
	_check(menu != null, "LaunchMenu disappeared before New World click")
	if menu == null:
		return

	var new_btn: Button = menu.get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/NewGameButton") as Button
	_check(new_btn != null, "NewGameButton missing")
	if new_btn != null:
		new_btn.emit_signal("pressed")

	_check(_main.call("get_mounted_launch_menu") == null, "LaunchMenu should unmount when SeedWorldMain opens")
	_world = _main.call("get_mounted_seed_world")
	_check(_world != null and is_instance_valid(_world), "SeedWorldMain failed to mount after clicking New World")
	if _world == null:
		return

	_check(_world.get_node_or_null("Player") is PlayerController, "SeedWorldMain missing PlayerController")
	_check(_world.get_node_or_null("SeedHud") is SeedHud, "SeedWorldMain missing SeedHud")
	_check(_world.get_node_or_null("HydroMillAnchor/FluidMPMController") is FluidMPMController, "SeedWorldMain missing FluidMPMController")
	_check(_world.get_node_or_null("HydroMillAnchor/WaterwheelRig") is WaterwheelRig, "SeedWorldMain missing WaterwheelRig")
	_check(_world.get_node_or_null("HydroMillAnchor/BucketController") is BucketController, "SeedWorldMain missing BucketController")
	_check(_world.get_node_or_null("HydroMillAnchor/FluidInteraction") is FluidInteraction, "SeedWorldMain missing FluidInteraction")
	_check(_world.get_node_or_null("HydroMillAnchor/WaterSpellController") is WaterSpellController, "SeedWorldMain missing WaterSpellController")
	_check(_world.get_node_or_null("HydroMillAnchor/WaterfallMistFog") is FogVolume, "SeedWorldMain missing WaterfallMistFog")
	_check(_world.get_node_or_null("VfxPool") is VfxPool, "SeedWorldMain missing VfxPool")

	# Verify strictly single authoritative runtime status + Track A3 world/ecology convergence
	var rt_status: Dictionary = _world.call("get_runtime_status")
	_check(rt_status.has("tick") and rt_status.has("quality_tier"), "get_runtime_status incomplete")
	_check(bool(rt_status.get("track_a3_world", false)), "SeedWorldStream did not converge inside SeedWorldMain")
	_check(bool(rt_status.get("track_a3_ecology", false)), "SeedNpcEcologyRuntime did not converge inside SeedWorldMain")
	_check(bool(rt_status.get("hydrator_active", false)), "SeedAssetHydrator not active inside SeedWorldMain")
	if ClassDB.class_exists("SeedRuntimeNode"):
		_check(bool(rt_status.get("runtime_loaded", false)), "SeedRuntimeNode class exists but was not mounted")

	_hydration_summary = _world.call("get_hydration_summary")
	_check(int(_hydration_summary.get("landmark_count", 0)) == 20, "SeedWorldMain must mount 20 hero landmarks")
	_check(int(_hydration_summary.get("npc_count", 0)) >= 7, "SeedWorldMain must mount >= 7 voxel NPCs")
	_check(int(_hydration_summary.get("creature_count", 0)) >= 14, "SeedWorldMain must mount >= 14 Option B creatures")
	if FileAccess.file_exists("res://assets/catalog/catalog_manifest.json"):
		_check(int(_hydration_summary.get("catalog", 0)) >= 90, "Expected >= 90 real baked catalog GLB hydrations (got %d)" % int(_hydration_summary.get("catalog", 0)))
		_check(int(_hydration_summary.get("fallback", -1)) == 0, "Expected strictly 0 fallback meshes when catalog is baked (got %d)" % int(_hydration_summary.get("fallback", -1)))


func _phase_exercise_gameplay_and_fast_travel() -> void:
	if _world == null or not is_instance_valid(_world):
		return

	# Verify simulation tick advances over frames
	var tick_10: int = int(_world.call("get_sim_tick"))
	_check(tick_10 > 0, "Authoritative simulation tick did not advance after 10 frames (got %d)" % tick_10)

	# Exercise hotbar 1..5 actions (Sword, Bucket, Water Spell, Fire Spell, Ice Spell)
	for slot: int in [1, 2, 3, 4, 5]:
		var active: int = int(_world.call("select_hotbar_slot", slot))
		_check(active == slot, "select_hotbar_slot(%d) failed" % slot)
		var act_res: Dictionary = _world.call("trigger_primary_action")
		_check(bool(act_res.get("ok", false)), "primary action failed on slot %d" % slot)

	# Exercise Bucket pour & sluice toggle
	_world.call("select_hotbar_slot", 2)
	var alt_res: Dictionary = _world.call("trigger_alternate_action")
	_check(bool(alt_res.get("ok", false)), "bucket alternate pour action failed")

	# Exercise HUD panels toggle (J, I, M, F1) and clean close
	var hud: SeedHud = _world.get_node_or_null("SeedHud") as SeedHud
	if hud != null:
		for pname: String in ["journal", "inventory", "map", "help"]:
			hud.open_panel(pname)
			_check(hud.is_panel_open() and hud.get_active_panel() == pname, "SeedHud panel failed to open: " + pname)
		hud.close_panels()
		_check(not hud.is_panel_open(), "SeedHud failed to close panels")

	# Exercise district fast-travel across multiple districts
	var ft1: Dictionary = _world.call("fast_travel_to", "citadel_crown")
	_check(bool(ft1.get("ok", false)) and str(_world.call("get_active_district_id")) == "citadel_crown", "fast_travel_to citadel_crown failed")
	var ft2: Dictionary = _world.call("fast_travel_to", "guild_terrace")
	_check(bool(ft2.get("ok", false)) and str(_world.call("get_active_district_id")) == "guild_terrace", "fast_travel_to guild_terrace failed")


func _phase_exercise_quality_tiers_and_save() -> void:
	if _world == null or not is_instance_valid(_world):
		return

	var fint: FluidInteraction = _world.get_node_or_null("HydroMillAnchor/FluidInteraction") as FluidInteraction
	var we: WorldEnvironment = _world.get_node_or_null("WorldEnvironment") as WorldEnvironment
	var sun: DirectionalLight3D = _world.get_node_or_null("SunLight") as DirectionalLight3D

	# Cycle through all 4 RTX 30 quality tiers (Low, Medium, High, Ultra)
	var tick_before_q: int = int(_world.call("get_sim_tick"))
	for tier: String in ["Low", "Medium", "High", "Ultra"]:
		var applied: String = str(_world.call("set_quality_tier", tier))
		_check(applied == tier, "set_quality_tier(%s) returned %s" % [tier, applied])
		_check(str(_world.call("get_quality_tier")) == tier, "get_quality_tier mismatch for " + tier)
		if tier == "Low" and we != null and we.environment != null:
			_check(not we.environment.volumetric_fog_enabled, "Low tier must disable volumetric fog")
		elif tier == "High" and we != null and we.environment != null:
			_check(we.environment.volumetric_fog_enabled and we.environment.ssao_enabled, "High tier must enable fog & SSAO")
		if tier == "Ultra" and sun != null:
			_check(sun.directional_shadow_max_distance >= 400.0, "Ultra tier shadow distance too short")
		if fint != null:
			_check(fint.get_conservation_error_mg() == 0, "Fluid conservation error non-zero after tier " + tier)

	var tick_after_q: int = int(_world.call("get_sim_tick"))
	_check(tick_after_q == tick_before_q, "Quality tier switch mutated sim tick (%d -> %d)" % [tick_before_q, tick_after_q])

	# Trigger F5 Quick Save
	var player: Node3D = _world.get_node_or_null("Player") as Node3D
	_saved_pos = player.global_position if player != null else Vector3.ZERO
	_saved_district = str(_world.call("get_active_district_id"))
	var save_res: Dictionary = _world.call("quick_save", TEST_QUICKSAVE_PATH)
	_check(bool(save_res.get("ok", false)), "F5 quick_save failed: " + str(save_res))
	_saved_tick = int(save_res.get("sim_tick", -1))
	_saved_sha = str(save_res.get("snapshot_sha256", ""))
	_check(_saved_tick > 0, "Saved tick must be positive")
	_check(FileAccess.file_exists(TEST_QUICKSAVE_PATH), "Quick save file not written to disk")

	# Move player to another district so we prove F9 restores transform + district + tick accurately
	_world.call("fast_travel_to", "harbor_quay")
	_check(str(_world.call("get_active_district_id")) == "harbor_quay", "Move away before F9 load failed")


func _phase_exercise_quick_load_and_teardown() -> void:
	if _world == null or not is_instance_valid(_world):
		return

	# Trigger F9 Quick Load
	var load_res: Dictionary = _world.call("quick_load", TEST_QUICKSAVE_PATH)
	_check(bool(load_res.get("ok", false)), "F9 quick_load failed: " + str(load_res))
	_check(int(load_res.get("divergence", -1)) == 0, "F9 quick_load tick divergence non-zero: " + str(load_res))
	_check(bool(load_res.get("snapshot_match", false)), "F9 quick_load snapshot digest mismatch")
	_check(str(_world.call("get_active_district_id")) == _saved_district, "F9 quick_load did not restore district")

	var player: Node3D = _world.get_node_or_null("Player") as Node3D
	if player != null:
		_check(player.global_position.distance_to(_saved_pos) < 0.05, "F9 quick_load did not restore player position")

	# Clean up test save file
	var abs_save: String = ProjectSettings.globalize_path(TEST_QUICKSAVE_PATH)
	if FileAccess.file_exists(TEST_QUICKSAVE_PATH):
		DirAccess.remove_absolute(abs_save)

	# Verify RD lifetime counts drop to 0 after explicit cleanup & shutdown
	_world.call("cleanup")
	var rd_after_cleanup: Dictionary = _world.call("get_rd_lifetime_counts")
	_check(int(rd_after_cleanup.get("compositor_total", -1)) == 0, "Compositor RID leak: " + str(rd_after_cleanup))
	_check(int(rd_after_cleanup.get("atmo_total", -1)) == 0, "Atmosphere RID leak: " + str(rd_after_cleanup))
	_check(int(rd_after_cleanup.get("weather_total", -1)) == 0, "Weather RID leak: " + str(rd_after_cleanup))

	var sd: Dictionary = _main.call("shutdown_clean")
	_check(bool(sd.get("ok", false)), "DesktopMain.shutdown_clean failed")
	_check(_main.call("get_mounted_seed_world") == null, "SeedWorldMain still mounted after shutdown_clean")
	_check(_main.call("get_mounted_launch_menu") == null, "LaunchMenu still mounted after shutdown_clean")

	_world = null
	root.remove_child(_main)
	_main.free()
	_main = null


func _phase_verify_zero_leaks_and_finish() -> void:
	var root_children_after: int = root.get_child_count()
	_check(root_children_after == _root_children_baseline, "Root child leak: before=%d after=%d" % [_root_children_baseline, root_children_after])

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - _orphans_baseline
	_check(orphan_delta <= 0, "Orphan node leak detected: delta=%d (before=%d after=%d)" % [orphan_delta, _orphans_baseline, orphans_after])

	if _failures.is_empty():
		print("PASS live_desktop_playable_e2e checks=%d orphan_delta=%d catalog=%d fallback=%d landmarks=%d npcs=%d creatures=%d" % [
			_checks,
			orphan_delta,
			int(_hydration_summary.get("catalog", 0)),
			int(_hydration_summary.get("fallback", 0)),
			int(_hydration_summary.get("landmark_count", 0)),
			int(_hydration_summary.get("npc_count", 0)),
			int(_hydration_summary.get("creature_count", 0)),
		])
		quit(0)
	else:
		for msg: String in _failures:
			push_error("FAIL live_desktop_playable_e2e: " + msg)
			printerr("FAIL live_desktop_playable_e2e: " + msg)
		quit(1)
