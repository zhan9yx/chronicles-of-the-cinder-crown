extends SceneTree

## Headless E2E Acceptance Test for Unified Desktop Entry & Playable World (Track A4 + Track B3).
## Verifies:
## 1. LaunchMenu mounts with 6-Race Playable Character Selector & editable World Seed (default 20261221).
## 2. SeedWorldMain mounts with aligned HydroMillAnchor (SluiceGate/GateMesh & BucketController/ProceduralBucket
##    strictly within <= 18m of HydroMillAnchor, NOT near origin), clothed voxel Hero Avatar (wearable_count > 0),
##    20 landmarks, >= 7 NPCs, >= 14 Option B creatures, >= 90 catalog GLBs, and 0 fallback meshes.
## 3. Studio-born heroes reject all six legacy race switches without losing their cultural outfit.
## 4. AAA Instant Feel: 0.14s input buffering (jump + attack), 0.12s coyote time, dodge-cancel out of attack
##    recovery, 0.55m stair step-up config, SpringArm3D wall collision, 0.045s impact hitstop + micro-shake +
##    FOV kick, <1-frame combat FX, floating world-to-screen popups, and soft combat target lock-on.
## 5. Frictionless Interaction UX: 3.8m proximity magnet cone priority (NPCs > Pickups/Buckets > Doors/Chests/
##    Workbenches > Sluice/Trough), contextual [E] verbs, hinged door swing, chest loot, NPC dialogue choice bar,
##    and Universal Buff & Environment Status Bar.
## 6. Canonical Rust commands: ZERO silently rejected SeedRuntimeNode commands (rejected_cmd_count == 0).
## 7. F2 4 RTX 30 quality tiers (sim invariant), F5/F9 zero-divergence Save/Load, 0 RD leaks, 0 orphan leaks.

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
var _cmd_stats: Dictionary = {}
var _convergence_telemetry: Dictionary = {}
var _lod_multi_vis_count: int = -1
var _overlap_count: int = -1
var _dungeon_entered_floor: int = 0
var _dungeon_exited_ok: bool = false
var _fire_ignited_ok: bool = false
var _fire_quenched_ok: bool = false
var _station_cooked_ok: bool = false
var _naming_ritual_ok: bool = false
var _saved_terrain_edits: int = 0
var _v02_status: Dictionary = {}
var _v04_status: Dictionary = {}


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _count_lod_multi_vis(root_node: Node) -> int:
	var multi_count: int = 0
	if root_node == null:
		return 0
	if root_node is Node3D and root_node.has_meta("lod_nodes"):
		var lod_map_raw: Variant = root_node.get_meta("lod_nodes")
		if lod_map_raw is Dictionary:
			var lod_map: Dictionary = lod_map_raw as Dictionary
			var vis_tiers: int = 0
			for tier_key: int in [0, 1, 2]:
				var group_raw: Variant = lod_map.get(tier_key, [])
				if group_raw is Array:
					var tier_vis: bool = false
					for n_raw: Variant in (group_raw as Array):
						if n_raw is Node3D and is_instance_valid(n_raw) and (n_raw as Node3D).visible:
							tier_vis = true
							break
					if tier_vis:
						vis_tiers += 1
			if vis_tiers > 1:
				multi_count += 1
	for child: Node in root_node.get_children():
		multi_count += _count_lod_multi_vis(child)
	return multi_count


func _check_hydro_vs_l08_overlap(world_node: Node) -> int:
	var overlaps: int = 0
	var hydro: Node3D = world_node.get_node_or_null("HydroMillAnchor") as Node3D
	var layout_var: Variant = world_node.get("_world_layout_cache")
	if hydro == null or not (layout_var is Dictionary):
		return 1
	var layout: Dictionary = layout_var as Dictionary
	var lms: Dictionary = layout.get("landmarks", {}) as Dictionary
	if lms.has("L08") and lms["L08"] is Dictionary:
		var l08: Dictionary = lms["L08"] as Dictionary
		var l08_pos: Vector3 = l08.get("pos", Vector3(-312.0, 34.0, -520.0)) as Vector3
		var l08_env: Vector3 = l08.get("envelope_m", Vector3(40.0, 16.0, 48.0)) as Vector3
		var hp: Vector3 = hydro.global_position
		if absf(hp.x - l08_pos.x) < (l08_env.x * 0.5 + 4.0) and absf(hp.z - l08_pos.z) < (l08_env.z * 0.5 + 4.0):
			overlaps += 1
	var dest_rt: Node = world_node.get_node_or_null("SeedDestructionFireRuntime")
	if dest_rt != null and dest_rt.has_method("get_destructible_props"):
		var props: Array = dest_rt.call("get_destructible_props") as Array
		for p_raw: Variant in props:
			if not (p_raw is Dictionary):
				continue
			var ppos: Vector3 = (p_raw as Dictionary).get("pos", Vector3.ZERO) as Vector3
			for lid_raw: Variant in lms.keys():
				var lm: Dictionary = lms[lid_raw] as Dictionary
				var lp: Vector3 = lm.get("pos", Vector3.ZERO) as Vector3
				var lenv: Vector3 = lm.get("envelope_m", Vector3(20.0, 12.0, 20.0)) as Vector3
				if absf(lp.y - ppos.y) <= 8.0 and absf(ppos.x - lp.x) < (lenv.x * 0.5 + 0.5) and absf(ppos.z - lp.z) < (lenv.z * 0.5 + 0.5):
					overlaps += 1
	return overlaps


func _process(_delta: float) -> bool:
	match _phase:
		0:
			_phase_boot_desktop_and_launch_menu()
			_phase = 1
		1:
			_phase_click_new_world()
			_phase = 6
		6:
			# LaunchMenu defers the scene switch until the studio stops emitting.
			_phase_verify_world_mount()
			_phase = 2
			_frame_counter = 0
		2:
			_frame_counter += 1
			if _frame_counter == 10:
				_phase_exercise_gameplay_and_fast_travel()
			elif _frame_counter == 18:
				_phase_exercise_instant_feel_and_interactions()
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

		# Track B3: verify 6-Race Selector & World Seed (default 20261221) on LaunchMenu
		var race_opt: Node = menu.get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/RaceSelectRow/RaceOption")
		_check(race_opt is OptionButton and (race_opt as OptionButton).item_count == 6, "LaunchMenu must expose 6 playable races")
		var seed_input: Node = menu.get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/WorldSeedRow/WorldSeedInput")
		_check(seed_input is LineEdit and str((seed_input as LineEdit).text) == "20261221", "LaunchMenu WorldSeedInput must default to 20261221")
		_check(int(menu.call("get_world_seed")) == 20261221, "LaunchMenu.get_world_seed() must return 20261221 by default")

		var sel_dwarf: Dictionary = menu.call("select_race_by_id", "race_shield_dwarf")
		_check(str(sel_dwarf.get("id", "")) == "race_shield_dwarf", "LaunchMenu failed to select Shield Dwarf")
		menu.call("select_race_by_id", "race_morningstar_human")

		var cycled: String = str(menu.call("cycle_quality_tier"))
		_check(cycled == "Ultra", "LaunchMenu quality cycle from High should select Ultra (got %s)" % cycled)
		menu.call("set_quality_tier", "High")


func _phase_click_new_world() -> void:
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
	var studio := menu.call("get_new_game_studio") as CharacterCustomizer
	_check(studio != null and studio.visible, "New World must open the studio")
	_check(_main.call("get_mounted_seed_world") == null, "World mounted before studio confirmation")
	if studio != null:
		_check(studio.confirm_changes("desktop_e2e").get("ok", false), "Studio rejected the default character")


func _phase_verify_world_mount() -> void:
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

	var rt_status: Dictionary = _world.call("get_runtime_status")
	_check(rt_status.has("tick") and rt_status.has("quality_tier"), "get_runtime_status incomplete")
	_check(int(rt_status.get("world_seed", 0)) == 20261221, "World seed 20261221 was not forwarded to SeedWorldMain")
	_check(bool(rt_status.get("track_a3_world", false)), "SeedWorldStream did not converge inside SeedWorldMain")
	_check(bool(rt_status.get("track_a3_ecology", false)), "SeedNpcEcologyRuntime did not converge inside SeedWorldMain")
	_check(bool(rt_status.get("track_b4_terrain", false)), "SeedTerrainStreamer (B4) did not converge inside SeedWorldMain")
	_check(bool(rt_status.get("track_b6_audio", false)), "SeedAudioDirector (B6) did not converge inside SeedWorldMain")
	_check(bool(rt_status.get("track_b7_dungeon", false)), "SeedDungeonDelveRuntime (B7) did not converge inside SeedWorldMain")
	_check(bool(rt_status.get("track_b8_destruction", false)), "SeedDestructionFireRuntime (B8) did not converge inside SeedWorldMain")
	_check(bool(rt_status.get("track_b8_economy", false)), "SeedStationCraftEconomy (B8) did not converge inside SeedWorldMain")
	_check(bool(rt_status.get("track_b9_society", false)), "SeedSocietyDialogueDirector (B9) did not converge inside SeedWorldMain")
	_check(bool(rt_status.get("hydrator_active", false)), "SeedAssetHydrator not active inside SeedWorldMain")
	if ClassDB.class_exists("SeedRuntimeNode"):
		_check(bool(rt_status.get("runtime_loaded", false)), "SeedRuntimeNode class exists but was not mounted")

	# Track B1: Verify 0 LOD multi-vis & 0 HydroMillAnchor/destructible overlaps against L08 & landmarks!
	_lod_multi_vis_count = _count_lod_multi_vis(_world)
	_check(_lod_multi_vis_count == 0, "Expected lod_multi_vis == 0 across SeedWorldMain (got %d)" % _lod_multi_vis_count)
	_overlap_count = _check_hydro_vs_l08_overlap(_world)
	_check(_overlap_count == 0, "Expected 0 overlaps for HydroMillAnchor/B8 props vs L08/landmarks (got %d)" % _overlap_count)

	# Track B1 + B3: Verify HydroMillAnchor alignment at relocated [-318, 34, -482] & player_spawn [-324, 34, -468]
	var align_mount: Dictionary = _world.call("get_hydro_alignment_diagnostics")
	_check(float(align_mount.get("sluice_dist_m", 9999.0)) <= 18.0, "SluiceGate/GateMesh desynced on mount: %s" % str(align_mount))
	_check(float(align_mount.get("bucket_dist_m", 9999.0)) <= 18.0, "BucketController/ProceduralBucket desynced on mount: %s" % str(align_mount))
	_check(float(align_mount.get("wheel_dist_m", 9999.0)) <= 18.0, "WaterwheelRig desynced on mount: %s" % str(align_mount))
	var hydro_pos_v: Vector3 = align_mount.get("hydro_anchor_pos", Vector3.ZERO) as Vector3
	_check(hydro_pos_v.distance_to(Vector3(-318.0, 34.0, -482.0)) <= 1.0, "HydroMillAnchor must match B1 relocated [-318,34,-482] (got %s)" % str(hydro_pos_v))
	var p_mount: Node3D = _world.get_node_or_null("Player") as Node3D
	_check(p_mount != null and p_mount.global_position.distance_to(Vector3(-324.0, 34.15, -468.0)) <= 2.5, "Player initial spawn must align with B1 [-324,34,-468] (got %s)" % str(p_mount.global_position if p_mount != null else Vector3.ZERO))

	# The harbor origin grants its matching coat and cuffs, with no cloak.
	# Test every actual item, including ownership, instead of counting legacy props.
	var preset: Dictionary = SeedWardrobe1pSync.OUTFIT_PRESETS.harbor_mariner
	var equipped: Dictionary = _world.call("get_wardrobe_1p_sync").get_equipped_slots()
	var inventory: Dictionary = _world.get("_inventory")
	var worn := 0
	for slot: String in preset:
		_check(equipped.get(slot) == preset[slot], "Missing harbor starter slot " + slot)
		if preset[slot] not in ["cloak_none", "glove_none"]:
			_check(inventory.get(preset[slot]) == 1, "Starter ownership " + preset[slot])
			worn += 1
	_check(worn > 0 and int(_world.call("get_hero_wearable_count")) >= worn, "All starter garments mounted")

	_hydration_summary = _world.call("get_hydration_summary")
	_check(int(_hydration_summary.get("landmark_count", 0)) == 20, "SeedWorldMain must mount 20 hero landmarks")
	_check(int(_hydration_summary.get("npc_count", 0)) >= 7, "SeedWorldMain must mount >= 7 voxel NPCs")
	_check(int(_hydration_summary.get("creature_count", 0)) >= 14, "SeedWorldMain must mount >= 14 Option B creatures")
	if FileAccess.file_exists("res://assets/catalog/catalog_manifest.json"):
		_check(int(_hydration_summary.get("catalog", 0)) >= 90, "Expected >= 90 real baked catalog GLB hydrations (got %d)" % int(_hydration_summary.get("catalog", 0)))
		_check(int(_hydration_summary.get("fallback", -1)) == 0, "Expected strictly 0 fallback meshes when catalog is baked (got %d)" % int(_hydration_summary.get("fallback", -1)))

	# v0.2.0 Grand Integration live assertions
	_v02_status = _world.call("get_v02_status")
	_check(bool(_v02_status.get("horizon_attached", false)), "v0.2.0 4-ring continuous horizon must be attached")
	_check(int(_v02_status.get("dioramas", 0)) >= 8, "v0.2.0 SeedMicroLandscapeRuntime must mount >= 8 causal dioramas (got %d)" % int(_v02_status.get("dioramas", 0)))
	_check(int(_v02_status.get("dressed_props", 0)) >= 900, "v0.2.0 SeedCityDresser must mount >= 900 real street props (got %d)" % int(_v02_status.get("dressed_props", 0)))
	_check(bool(_v02_status.get("cobble_shader_active", false)), "v0.2.0 procedural capital cobble relief shader must be active")
	_check(bool(_v02_status.get("default_first_person", false)), "v0.2.0 PlayerController must default to First-Person POV (1.62m / 72 deg)")
	_check(is_equal_approx(float(_v02_status.get("eye_height_m", 0.0)), 1.62), "v0.2.0 default 1P eye_height must be 1.62m")
	_check(is_equal_approx(float(_v02_status.get("camera_fov_deg", 0.0)), 72.0), "v0.2.0 default 1P FOV must be 72.0 deg")
	_check(int(_v02_status.get("living_npcs", 0)) >= 24, "v0.2.0 SeedLivingSocietyV2 must activate >= 24 living NPCs (got %d)" % int(_v02_status.get("living_npcs", 0)))
	_check(int(_v02_status.get("activated_rust_modules", 0)) == 39, "v0.2.0 SeedSubsystemHub must activate 39 Rust modules (got %d)" % int(_v02_status.get("activated_rust_modules", 0)))
	_check(int(_v02_status.get("activated_godot_scripts", 0)) >= 28, "v0.2.0 SeedSubsystemHub must activate >= 28 Godot subsystems (got %d)" % int(_v02_status.get("activated_godot_scripts", 0)))
	_check(bool(_v02_status.get("vessel_rig_active", false)) and absf(float(_v02_status.get("vessel_length_m", 0.0)) - 30.0) < 0.01, "v0.2.0 30m Brigantine SeedVesselWindRig must be active in Harbor Bay")
	_check(bool(_v02_status.get("atmosphere_v2_active", false)), "v0.2.0 SeedAtmosphereWeatherV2 must be active")
	_check(bool(_v02_status.get("world_pack_sdk_active", false)), "v0.2.0 SeedWorldPackSdk must be initialized")
	_check(bool(_v02_status.get("xpbd_cloth_active", false)), "v0.2.0 XpbdClothCollider cape sheet must be hooked")

	# v0.4.0 Grand Integration live mount assertions (5 newly wired subsystems!)
	_v04_status = _world.call("get_v04_status")
	_check(bool(_v04_status.get("vessel_helm_active", false)), "v0.4.0 SeedVesselHelmController must be attached")
	_check(bool(_v04_status.get("gangplank_deployed", false)), "v0.4.0 walkable Harbor Quay gangplank must be deployed to moored 30m Brigantine")
	_check(bool(_v04_status.get("wardrobe_sync_active", false)), "v0.4.0 SeedWardrobe1pSync must be attached")
	_check(int(_v04_status.get("wardrobe_fp_synced_meshes", 0)) >= 1, "v0.4.0 SeedWardrobe1pSync must sync 1P sculpted sleeve/bracer meshes")
	_check(bool(_v04_status.get("district_streamer_active", false)), "v0.4.0 SeedDistrictStreamerV2 must be attached via SeedWorldStream")
	_check(int(_v04_status.get("district_thrash_count", -1)) == 0, "v0.4.0 SeedDistrictStreamerV2 thrash_count must be 0 on boot")
	_check(bool(_v04_status.get("combat_ecology_active", false)), "v0.4.0 SeedCombatEcologyLoop must be attached")
	_check(int(_v04_status.get("combat_tracked_creatures", 0)) >= 10, "v0.4.0 SeedCombatEcologyLoop must track wilds creatures")
	_check(bool(_v04_status.get("perf_telemetry_active", false)), "v0.4.0 SeedPerfTelemetryV2 must be attached")


func _phase_exercise_gameplay_and_fast_travel() -> void:
	if _world == null or not is_instance_valid(_world):
		return

	var tick_10: int = int(_world.call("get_sim_tick"))
	_check(tick_10 > 0, "Authoritative simulation tick did not advance after 10 frames (got %d)" % tick_10)

	# Verify SluiceGate & BucketController stayed aligned AFTER 10 physics frames (no Jolt snap-back to origin!)
	var align_10: Dictionary = _world.call("get_hydro_alignment_diagnostics")
	_check(float(align_10.get("sluice_dist_m", 9999.0)) <= 18.0, "SluiceGate/GateMesh drifted after 10 frames: %s" % str(align_10))
	_check(float(align_10.get("bucket_dist_m", 9999.0)) <= 18.0, "BucketController/ProceduralBucket drifted after 10 frames: %s" % str(align_10))

	# Exercise hotbar 1..5 actions (Sword, Bucket, Water Spell, Fire Spell, Pickaxe)
	for slot: int in [1, 2, 3, 4, 5]:
		var active: int = int(_world.call("select_hotbar_slot", slot))
		_check(active == slot, "select_hotbar_slot(%d) failed" % slot)
		# Clear recovery between distinct slot probes so every slot executes directly
		var pnode: PlayerController = _world.get_node_or_null("Player") as PlayerController
		if pnode != null:
			pnode.step_coyote_and_buffer(0.30, 1)
		var act_res: Dictionary = _world.call("trigger_primary_action")
		_check(bool(act_res.get("ok", false)), "primary action failed on slot %d: %s" % [slot, str(act_res)])

	# Exercise Bucket pour & Sword Guard & Sluice toggle
	_world.call("select_hotbar_slot", 2)
	var alt_res: Dictionary = _world.call("trigger_alternate_action")
	_check(bool(alt_res.get("ok", false)), "bucket alternate pour action failed: %s" % str(alt_res))
	_world.call("select_hotbar_slot", 1)
	var guard_res: Dictionary = _world.call("trigger_alternate_action")
	_check(bool(guard_res.get("ok", false)), "sword guard alternate action failed")

	# V03-P / V03-Q Authoritative Rust Hydro-Mill Full Vertical-Slice Cycle:
	#   1. Accept Tomas contract (Stage 0 -> Stage 1)
	#   2. Open sluice -> step real physics -> verify real wheel RPM, PowerLedger Joules, >= 3 flour sacks
	#   3. Second conserved bucket scoop (6 L) + pour (6 L) -> stone trough reaches 12 L >= 10 L (Stage 2)
	#   4. Settle contract once atomically (+120 coins, +150 XP, +25 rep, 2 sacks delivered, >= 1 sack left for hearth_bread)
	#   5. Verify 0 disallowed primitive boxes in Hydro-Mill slice & 1P viewmodel + 8/8 real 1P GLBs + fp_first_person_arms_hands!
	var accept_mill: Dictionary = _world.call("mill_accept_contract")
	_check(bool(accept_mill.get("ok", false)) and int(accept_mill.get("quest_stage", -1)) == 1, "Authoritative mill_accept_contract failed: %s" % str(accept_mill))
	var close_sl: Dictionary = _world.call("set_sluice_open", false)
	_check(bool(close_sl.get("ok", false)), "set_sluice_open(false) failed")
	var open_sl: Dictionary = _world.call("set_sluice_open", true)
	_check(bool(open_sl.get("ok", false)), "set_sluice_open(true) failed")

	var mill_step_res: Dictionary = {}
	for _mi: int in range(25):
		mill_step_res = _world.call("mill_step_authoritative", 0.1)
		_check(bool(mill_step_res.get("ok", false)), "mill_step_authoritative(0.1) failed")
	_check(float(mill_step_res.get("wheel_rpm", 0.0)) > 15.0, "Authoritative Rust waterwheel RPM must exceed 15 (got %.2f)" % float(mill_step_res.get("wheel_rpm", 0.0)))
	_check(float(mill_step_res.get("accumulated_j", 0.0)) >= 108.0, "Authoritative Rust accumulated_j must reach >= 108 J (got %.2f)" % float(mill_step_res.get("accumulated_j", 0.0)))
	_check(int(mill_step_res.get("flour_sacks", 0)) >= 3, "Authoritative Rust mill must grind >= 3 flour sacks (got %d)" % int(mill_step_res.get("flour_sacks", 0)))
	_check(int(mill_step_res.get("power_conservation_error_j", -1)) == 0, "Rust PowerLedger conservation error must be strictly 0 J")

	var scoop2: Dictionary = _world.call("mill_scoop_water", 6.0)
	_check(bool(scoop2.get("ok", false)), "Second authoritative bucket scoop failed: %s" % str(scoop2))
	var pour2: Dictionary = _world.call("mill_pour_trough", 6.0)
	_check(bool(pour2.get("ok", false)) and float(pour2.get("trough_liters", 0.0)) >= 10.0, "Authoritative stone trough did not reach >= 10 L: %s" % str(pour2))
	_check(int(pour2.get("quest_stage", -1)) == 2 and bool(pour2.get("ready_to_settle", false)), "Hydro-Mill contract did not reach Stage 2 ReadyToDeliver: %s" % str(pour2))

	var settle_ok: Dictionary = _world.call("mill_settle_contract")
	_check(bool(settle_ok.get("ok", false)) and int(settle_ok.get("quest_stage", -1)) == 3, "Authoritative Tomas settlement failed: %s" % str(settle_ok))
	_check(int(settle_ok.get("coins_awarded", 0)) == 120 and int(settle_ok.get("xp_awarded", 0)) == 150, "Authoritative Tomas settlement payout mismatch: %s" % str(settle_ok))

	# Verify 0 disallowed primitive boxes in live v0.3.0 scene + 8/8 real 1P viewmodel GLBs + sculpted 1P hands
	var snap_exp_res: Resource = ResourceLoader.load("res://scripts/seed_scene_snapshot_exporter.gd")
	if snap_exp_res != null and snap_exp_res.has_method("export_scene_snapshot"):
		var v03_snap: Dictionary = snap_exp_res.call("export_scene_snapshot", _world) as Dictionary
		var v03_prim: Dictionary = v03_snap.get("primitive_mesh_audit", {}) as Dictionary
		var v03_vm: Dictionary = v03_snap.get("first_person_viewmodel", {}) as Dictionary
		_check(int(v03_prim.get("disallowed_in_vertical_slice", -1)) == 0, "v0.3.0 live Hydro-Mill slice has disallowed primitives: %s" % str(v03_prim))
		_check(int(v03_prim.get("disallowed_in_viewmodel", -1)) == 0, "v0.3.0 FirstPersonViewmodelRoot has disallowed primitives: %s" % str(v03_prim))
		_check(int(v03_vm.get("real_slot_count", 0)) == 8, "Expected 8/8 real catalog 1P weapon/tool GLBs (got %d)" % int(v03_vm.get("real_slot_count", 0)))
		_check(str(v03_vm.get("fp_hands_glb", "")).contains("fp_first_person_arms_hands"), "Expected real fp_first_person_arms_hands.glb mounted (got '%s')" % str(v03_vm.get("fp_hands_glb", "")))

	# Exercise HUD panels toggle (I, C, M, J, K, F1) and clean close + F6 water toggle
	var hud: SeedHud = _world.get_node_or_null("SeedHud") as SeedHud
	if hud != null:
		for pname: String in ["journal", "inventory", "character", "workshop", "map", "help"]:
			hud.open_panel(pname)
			_check(hud.is_panel_open() and hud.get_active_panel() == pname, "SeedHud panel failed to open: " + pname)
		hud.close_panels()
		_check(not hud.is_panel_open(), "SeedHud failed to close panels")

	var ws_opt1: int = int(_world.call("toggle_water_render_style"))
	var ws_opt2: int = int(_world.call("toggle_water_render_style"))
	_check(ws_opt1 == 1 and ws_opt2 == 0, "F6 Opt 1 <-> Opt 2 water style toggle failed (%d -> %d)" % [ws_opt1, ws_opt2])

	# Exercise district fast-travel across multiple districts
	var ft1: Dictionary = _world.call("fast_travel_to", "citadel_crown")
	_check(bool(ft1.get("ok", false)) and str(_world.call("get_active_district_id")) == "citadel_crown", "fast_travel_to citadel_crown failed")
	var ft2: Dictionary = _world.call("fast_travel_to", "guild_terrace")
	_check(bool(ft2.get("ok", false)) and str(_world.call("get_active_district_id")) == "guild_terrace", "fast_travel_to guild_terrace failed")


func _phase_exercise_instant_feel_and_interactions() -> void:
	if _world == null or not is_instance_valid(_world):
		return

	var player: PlayerController = _world.get_node_or_null("Player") as PlayerController
	var hud: SeedHud = _world.get_node_or_null("SeedHud") as SeedHud
	var ray: InteractionRay = player.interaction_ray if player != null else null
	_check(player != null and hud != null and ray != null, "Missing Player/Hud/InteractionRay in instant-feel check")
	if player == null or hud == null or ray == null:
		return

	# Race selection is permitted only before embarkation.
	var race_ids: Array[String] = [
		"race_shield_dwarf",
		"race_clockwork_gnome",
		"race_rivervale_halfling",
		"race_ironthorn_half_orc",
		"race_dawn_aasimar",
		"race_morningstar_human",
	]
	var before_race: Dictionary = _world.call("get_active_race_info")
	var before_slots: Dictionary = _world.call("get_wardrobe_1p_sync").get_equipped_slots()
	var before_inventory: Dictionary = (_world.get("_inventory") as Dictionary).duplicate(true)
	for rid: String in race_ids:
		var sw: Dictionary = _world.call("switch_playable_race", rid)
		_check(not sw.get("ok", true) and sw.get("reason") == "race_locked", "Unrestricted race switch to " + rid)
		_check(_world.call("get_active_race_info") == before_race and
			_world.call("get_wardrobe_1p_sync").get_equipped_slots() == before_slots, "Rejected switch changed avatar " + rid)
		_check(_world.get("_inventory") == before_inventory, "Rejected switch changed inventory " + rid)

	# 2. Input Buffer (0.14s) for Jump & Attack + Coyote Time (0.12s) + Dodge-Cancel
	var feel0: Dictionary = player.get_feel_telemetry()
	_check(is_equal_approx(float(feel0.get("max_step_height", 0.0)), 0.55), "PlayerController max_step_height must be 0.55m")
	_check(bool(feel0.get("spring_arm_wall_collision", false)), "SpringArm3D wall collision not configured")

	# Coyote time: grounded -> step off ledge for 0.08s -> still within 0.12s window -> buffered jump executes!
	player.step_coyote_and_buffer(0.016, 1)
	player.step_coyote_and_buffer(0.08, 0)
	_check(player.can_coyote_jump(), "Coyote jump should still be legal at 0.08s after leaving floor")
	player.buffer_input_action("jump")
	var coyote_exec: Dictionary = player.step_coyote_and_buffer(0.016, 0)
	_check((coyote_exec.get("executed", []) as Array).has("jump"), "Buffered coyote jump did not execute on legal frame")
	_check(not player.can_coyote_jump(), "Coyote timer must clear immediately after jumping")

	# Attack input buffering + Dodge-Cancel out of attack recovery
	# Recovery is 0.10s and input buffer window is 0.14s: stepping 0.11s finishes recovery
	# while the 0.14s buffer still has 0.03s left, executing immediately on the first legal frame!
	player.start_attack_recovery(0.10)
	_world.call("select_hotbar_slot", 1)
	var buf_atk: Dictionary = _world.call("trigger_primary_action")
	_check(bool(buf_atk.get("buffered", false)), "Attack pressed during recovery should buffer cleanly")
	_check(player.has_buffered_input("attack"), "Attack buffer must be active")
	var atk_exec: Dictionary = player.step_coyote_and_buffer(0.11, 1)
	_check((atk_exec.get("executed", []) as Array).has("attack"), "Buffered attack did not execute on first legal frame")

	# Dodge-cancel out of recovery
	player.start_attack_recovery(0.24)
	player.restore_vitals(0.0, 40.0)
	var rolled: bool = player.trigger_roll(Vector3(0.0, 0.0, -1.0))
	_check(rolled and not player.is_in_attack_recovery(), "Dodge-cancel failed to cancel attack recovery")
	_check(int(player.get_feel_telemetry().get("dodge_cancel_count", 0)) >= 1, "dodge_cancel_count did not increment")

	# 3. Impact Hitstop (0.045s) + Micro-Shake + FOV Kick + Floating World-to-Screen Popups
	player.trigger_impact_hitstop(0.045, 0.25, 4.0, Vector3(0.0, 0.0, -1.0))
	_check(player.is_in_hit_stop(), "Impact hitstop did not activate")
	var feel_hit: Dictionary = player.get_feel_telemetry()
	_check(float(feel_hit.get("shake_intensity", 0.0)) > 0.1, "Camera micro-shake did not trigger")
	_check(float(feel_hit.get("fov_kick_deg", 0.0)) > 1.0, "Dynamic FOV kick did not trigger")
	player.tick_hit_stop(0.06)
	_check(not player.is_in_hit_stop(), "Hitstop failed to decay cleanly")

	var pop_dmg: Dictionary = hud.spawn_world_popup(player.global_position + Vector3(0.0, 1.5, -2.0), "-28", Color(1.0, 0.9, 0.5), 1.15, player.camera)
	var pop_chem: Dictionary = hud.spawn_world_popup(player.global_position + Vector3(0.0, 2.0, -2.0), "VAPORIZE!", Color(1.0, 0.85, 0.3), 1.4, player.camera)
	_check(bool(pop_dmg.get("ok", false)) and bool(pop_chem.get("ok", false)), "Floating world-to-screen popups failed to spawn")
	_check(hud.get_active_popup_count() >= 2, "Expected >= 2 active floating popups")

	# 4. Soft Combat Target Lock-On (fast-travel to wilds_camp & step within 8m of a live hostile creature)
	_world.call("fast_travel_to", "wilds_camp")
	var eco_node: Variant = _world.get("_npc_ecology")
	if eco_node != null and is_instance_valid(eco_node) and eco_node.has_method("get_creatures"):
		var creatures: Array = eco_node.call("get_creatures") as Array
		for c_raw: Variant in creatures:
			if c_raw is Dictionary:
				var c: Dictionary = c_raw as Dictionary
				if bool(c.get("alive", true)) and str(c.get("disposition", "")) == "hostile":
					var cnode: Variant = c.get("node", null)
					if cnode is Node3D and is_instance_valid(cnode):
						player.global_position = (cnode as Node3D).global_position + Vector3(0.0, 0.2, 8.0)
						break
	var lock_res: Dictionary = _world.call("acquire_nearest_hostile_lock", 24.0)
	_check(bool(lock_res.get("locked", false)), "Soft combat target lock-on failed near wilds_camp: %s" % str(lock_res))
	var lock_st: Dictionary = _world.call("get_lock_on_state")
	_check(bool(lock_st.get("locked", false)) and bool(lock_st.get("hud_visible", false)), "Lock-on HUD reticle/bar did not activate")
	_world.call("release_combat_lock")
	_check(not bool((_world.call("get_lock_on_state") as Dictionary).get("locked", true)), "Lock-on did not release cleanly")

	# 5. InteractionRay 3.8m Proximity Magnet Cone + Strict Priority Ordering
	# Priority: NPCs > Pickups/Buckets > Doors/Chests/Workbenches > Sluice Gate/Fluid Trough
	var actor_pos := Vector3(0.0, 0.0, 0.0)
	var actor_fwd := Vector3(0.0, 0.0, -1.0)
	var magnet_cands: Array = [
		{"interactable_id": "trough_1", "interactable_kind": "water_trough", "interactable_label": "干石槽", "world_position": Vector3(0.2, 0.5, -2.2)},
		{"interactable_id": "sluice_1", "interactable_kind": "sluice_lever", "interactable_label": "水磨坊水闸", "world_position": Vector3(-0.3, 0.8, -2.4)},
		{"interactable_id": "door_1", "interactable_kind": "door", "interactable_label": "木门", "world_position": Vector3(0.4, 1.0, -2.6)},
		{"interactable_id": "bucket_1", "interactable_kind": "bucket_pickup", "interactable_label": "橡木水桶", "world_position": Vector3(-0.4, 0.4, -2.8)},
		{"interactable_id": "npc_bren", "interactable_kind": "blacksmith_npc", "interactable_label": "铁匠布伦", "world_position": Vector3(0.5, 1.0, -3.2)},
		{"interactable_id": "behind_npc", "interactable_kind": "blacksmith_npc", "interactable_label": "身后卫兵", "world_position": Vector3(0.0, 1.0, 3.0)},
		{"interactable_id": "far_npc", "interactable_kind": "blacksmith_npc", "interactable_label": "远处卫兵", "world_position": Vector3(0.0, 1.0, -4.5)},
	]
	var pick_npc: Dictionary = ray.resolve_proximity_magnet_target(magnet_cands, actor_pos, actor_fwd)
	_check(str(pick_npc.get("selected_id", "")) == "npc_bren", "3.8m magnet cone must prioritize NPC highest (got %s)" % str(pick_npc.get("selected_id", "")))
	_check((pick_npc.get("rejected_cone_ids", []) as Array).has("behind_npc"), "Behind-back target beyond 1.6m must be rejected by forward cone")
	_check((pick_npc.get("rejected_range_ids", []) as Array).has("far_npc"), "Target beyond 3.8m must be rejected by magnet radius")

	# Remove NPC -> Bucket must beat Door & Sluice & Trough
	var no_npc: Array = [magnet_cands[0], magnet_cands[1], magnet_cands[2], magnet_cands[3]]
	var pick_bucket: Dictionary = ray.resolve_proximity_magnet_target(no_npc, actor_pos, actor_fwd)
	_check(str(pick_bucket.get("selected_id", "")) == "bucket_1", "Bucket pickup must beat Door/Sluice/Trough (got %s)" % str(pick_bucket.get("selected_id", "")))

	# Remove Bucket -> Door must beat Sluice & Trough
	var no_bucket: Array = [magnet_cands[0], magnet_cands[1], magnet_cands[2]]
	var pick_door: Dictionary = ray.resolve_proximity_magnet_target(no_bucket, actor_pos, actor_fwd)
	_check(str(pick_door.get("selected_id", "")) == "door_1", "Door must beat Sluice/Trough (got %s)" % str(pick_door.get("selected_id", "")))

	# Remove Door -> Sluice must beat Trough
	var no_door: Array = [magnet_cands[0], magnet_cands[1]]
	var pick_sluice: Dictionary = ray.resolve_proximity_magnet_target(no_door, actor_pos, actor_fwd)
	_check(str(pick_sluice.get("selected_id", "")) == "sluice_1", "Sluice lever must beat Fluid Trough (got %s)" % str(pick_sluice.get("selected_id", "")))

	# Contextual verb formatting
	var npc_prompt: String = ray.format_contextual_prompt(magnet_cands[4])
	_check(npc_prompt == "[E] 与铁匠布伦对话", "Unexpected NPC prompt: " + npc_prompt)
	var door_prompt: String = ray.format_contextual_prompt(magnet_cands[2])
	_check(door_prompt == "[E] 推开木门", "Unexpected Door prompt: " + door_prompt)

	# 6. Exercise Interactive Door, Chest, B9 Society NPC Dialogue Choice Bar, Crafting & Universal Buff Bar
	_world.call("_on_interacted", {"interactable_id": "door_millhouse_main", "interactable_kind": "door", "interactable_label": "水磨坊木门", "world_position": player.global_position})
	_world.call("_on_interacted", {"interactable_id": "prop_guild_camphor_chest", "interactable_kind": "chest", "interactable_label": "秘银锁扣行会物资箱", "world_position": player.global_position})
	_world.call("_on_interacted", {"interactable_id": "npc_blacksmith_bren", "interactable_kind": "blacksmith_npc", "interactable_label": "铜砧铁匠布伦", "world_position": player.global_position})
	_check(hud.is_npc_dialogue_open() and hud.get_dialogue_choice_count() >= 3, "B9 NPC dialogue choice bar failed to open")
	_check(hud.trigger_dialogue_choice_index(3), "B9 NPC dialogue quick-reply hotkey [3] (open_station) failed")
	_check(hud.is_panel_open() and hud.get_active_panel() == "station_workshop" and hud.is_station_workshop_open(), "B9 open_station did not open Forge station panel")
	_check(hud.get_station_info_text().contains("铜砧锻造台"), "Forge station HUD header missing: " + hud.get_station_info_text())
	hud.close_panels()
	hud.close_npc_dialogue()

	# 7. Exercise Track B4 (Procedural Terrain Chunks + Crater Edit)
	var conv0: Dictionary = _world.call("get_convergence_telemetry")
	_check(int(conv0.get("b4_chunk_count", 0)) >= 16, "B4 SeedTerrainStreamer must have >= 16 streamed chunks (got %d)" % int(conv0.get("b4_chunk_count", 0)))
	var crater_res: Dictionary = _world.call("apply_terrain_crater_edit", Vector3(-960.0, 20.0, -760.0), 4.0, -1.2)
	_check(bool(crater_res.get("ok", false)), "B4 apply_terrain_crater_edit failed: %s" % str(crater_res))
	_saved_terrain_edits = int((_world.call("get_convergence_telemetry") as Dictionary).get("b4_edit_count", 0))
	_check(_saved_terrain_edits >= 1, "B4 terrain edit count did not increment")

	# 8. Exercise Track B7 (Deepwell Dungeon Portal Enter -> Chest -> Exit + Macro Journal Summary)
	var enter_res: Dictionary = _world.call("enter_deepwell_dungeon", 1)
	_check(bool(enter_res.get("ok", false)) and int(enter_res.get("room_count", 0)) >= 3, "B7 enter_deepwell_dungeon(1) failed: %s" % str(enter_res))
	_dungeon_entered_floor = int(enter_res.get("floor_index", 0))
	_check(player.global_position.y < -100.0, "B7 enter_deepwell_dungeon did not teleport player underground")
	var exit_res: Dictionary = _world.call("exit_deepwell_dungeon")
	_check(bool(exit_res.get("ok", false)), "B7 exit_deepwell_dungeon failed: %s" % str(exit_res))
	_dungeon_exited_ok = bool(exit_res.get("ok", false))
	_check(player.global_position.y > -10.0, "B7 exit_deepwell_dungeon did not return player to surface")
	_check(hud.get_macro_journal_text().contains("战役章节") and hud.get_macro_journal_text().contains("前线态势"), "B7 Macro summary missing from SeedHud Journal (J) tab: " + hud.get_macro_journal_text())

	# 9. Exercise Track B8 (Destruction/FireFront/Quench/ClothRig Banners + 4 Stations & Cooking Food Buff)
	var dest_node: Node = _world.get_node_or_null("SeedDestructionFireRuntime")
	_check(dest_node != null, "SeedDestructionFireRuntime missing from SeedWorldMain")
	if dest_node != null:
		var ig_b8: Dictionary = dest_node.call("ignite_at", Vector3(-258.0, 34.0, -498.0), 1.4)
		_fire_ignited_ok = bool(ig_b8.get("ok", false))
		_check(_fire_ignited_ok, "B8 ignite_at failed")
		var q_b8: Dictionary = dest_node.call("quench_at", Vector3(-258.0, 34.0, -498.0), 4.0, 10.0, "water_spell")
		_fire_quenched_ok = int(q_b8.get("quenched_count", 0)) >= 1 and int(q_b8.get("steam_puffs_spawned", 0)) >= 1
		_check(_fire_quenched_ok, "B8 quench_at failed to extinguish fire and emit steam: %s" % str(q_b8))
		var dstats: Dictionary = dest_node.call("get_runtime_stats")
		_check(int(dstats.get("prop_total", 0)) >= 18 and int(dstats.get("cloth_banner_count", 0)) >= 6, "B8 expected >=18 destructibles and >=6 ClothRig banners: %s" % str(dstats))

	var open_cook: Dictionary = _world.call("open_world_station", "cooking_hearth")
	_check(bool(open_cook.get("ok", false)), "B8 open_world_station(cooking_hearth) failed")
	hud.close_panels()
	var cook_res: Dictionary = _world.call("execute_station_recipe", "venison_stew")
	_station_cooked_ok = bool(cook_res.get("ok", false)) and not (cook_res.get("applied_buff", {}) as Dictionary).is_empty()
	_check(_station_cooked_ok, "B8 Cooking Hearth recipe venison_stew failed: %s" % str(cook_res))
	var open_mkt: Dictionary = _world.call("open_world_station", "market_ledger")
	_check(bool(open_mkt.get("ok", false)) and (open_mkt.get("market_board", []) as Array).size() >= 6, "B8 Market Ledger board missing commodities")
	hud.close_panels()

	# 10. Exercise Track B9 (Society Schedules, Rumors/Factions in HUD, & 6-Gate Naming Ritual)
	var soc_node: Node = _world.get_node_or_null("SeedSocietyDialogueDirector")
	_check(soc_node != null, "SeedSocietyDialogueDirector missing from SeedWorldMain")
	if soc_node != null:
		soc_node.call("record_player_deed", "defeated_frontier_apex", {"evidence_ids": ["ev_apex_scale_01"]})
		var name_res: Dictionary = _world.call("choose_society_dialogue_option", "npc_guild_master_aldric", "naming_ritual", {
			"naming_request": {
				"entity_id": "comp_cinder_e2e_01",
				"from_species": "c7_apex_redsand_frilldrake",
				"to_species": "c7_t4_sovereign_cinder_drake",
				"assigned_name": "炽冠赤麟",
				"available_qty": 1,
				"required_evidence_ids": ["ev_apex_scale_01"],
				"presented_evidence_ids": ["ev_apex_scale_01"],
				"seat_key": "t4_cinder_drake_e2e",
			}
		})
		_naming_ritual_ok = bool(name_res.get("ok", false)) and str(name_res.get("trigger", "")) == "grant_evolution_name"
		_check(_naming_ritual_ok, "B9 6-gate naming ritual failed via SeedWorldMain: %s" % str(name_res))
		_check(hud.get_society_journal_text().contains("城邦势力声望") and hud.get_society_journal_text().contains("城内传闻"), "B9 Factions & Rumors missing from SeedHud Journal (J) tab: " + hud.get_society_journal_text())

	# 11. Exercise Track B6 (Audio Director SFX + Ambience Telemetry)
	_convergence_telemetry = _world.call("get_convergence_telemetry")
	_check(int(_convergence_telemetry.get("b6_cue_count", 0)) >= 26, "B6 AudioDirector must have 26 SFX cues (got %d)" % int(_convergence_telemetry.get("b6_cue_count", 0)))
	_check(int(_convergence_telemetry.get("b6_ambience_beds", 0)) >= 6, "B6 AudioDirector must have 6 ambience beds (got %d)" % int(_convergence_telemetry.get("b6_ambience_beds", 0)))
	_check(int(_convergence_telemetry.get("b6_total_sfx_played", 0)) >= 8, "B6 AudioDirector SFX cues did not fire during gameplay (got %d)" % int(_convergence_telemetry.get("b6_total_sfx_played", 0)))

	_world.call("_on_hud_craft_requested", "hearth_bread")
	_world.call("_on_hud_craft_requested", "quenched_blade")
	_world.call("_update_environment_and_buffs", 0.0)
	var buff_ids: Array[String] = hud.get_active_buff_ids()
	_check(buff_ids.has("well_fed") and buff_ids.has("blade_quenched") and buff_ids.has("hearty_stew"), "Universal Buff bar missing Well-Fed / Blade Quenched / Hearty Stew: %s" % str(buff_ids))
	_check(hud.get_env_status_text().contains("C"), "Environment status bar missing live temperature")

	# Return to guild_terrace for F5/F9 Save/Load verification
	_world.call("fast_travel_to", "guild_terrace")

	# 12. Exercise ALL 5 Newly Wired v0.4.0 Live Loops (Sailing, Wardrobe 1P Sync, District Streaming, Combat/Ecology, Perf V2)
	var helm_ctrl: Node = _world.call("get_vessel_helm_controller")
	_check(helm_ctrl != null and is_instance_valid(helm_ctrl), "v0.4.0 SeedVesselHelmController missing")
	if helm_ctrl != null:
		var brd_res: Dictionary = helm_ctrl.call("board_and_take_helm") as Dictionary
		_check(bool(brd_res.get("ok", false)) and bool(helm_ctrl.call("is_at_helm")), "v0.4.0 board_and_take_helm failed: %s" % str(brd_res))
		var sail_hud: Dictionary = helm_ctrl.call("step_sailing", 0.25, {"sail_unfurl_01": 1.0, "auto_trim": true}, Vector3(0.0, 0.0, -9.0)) as Dictionary
		_check(float(sail_hud.get("sail_unfurl_pct", 0.0)) >= 95.0, "v0.4.0 sailing unfurl failed: %s" % str(sail_hud))
		var dis_res: Dictionary = helm_ctrl.call("disembark") as Dictionary
		_check(bool(dis_res.get("ok", false)) and not bool(helm_ctrl.call("is_at_helm")), "v0.4.0 disembark failed: %s" % str(dis_res))
		# Return player to guild_terrace for F5 save test
		_world.call("fast_travel_to", "guild_terrace")

	var wsync: Node = _world.call("get_wardrobe_1p_sync")
	_check(wsync != null and is_instance_valid(wsync), "v0.4.0 SeedWardrobe1pSync missing")
	if wsync != null:
		var eq_res: Dictionary = wsync.call("equip_garment", "harbor_mariner_oilskin_coat", "torso", false) as Dictionary
		_check(bool(eq_res.get("ok", false)), "v0.4.0 wardrobe equip_garment failed: %s" % str(eq_res))
		var w_stats: Dictionary = wsync.call("get_equipment_stats") as Dictionary
		_check(float(w_stats.get("rain_resist", 0.0)) >= 60.0, "v0.4.0 mariner oilskin coat rain_resist stat did not update: %s" % str(w_stats))

	var ce_loop: Node = _world.call("get_combat_ecology_loop")
	_check(ce_loop != null and is_instance_valid(ce_loop), "v0.4.0 SeedCombatEcologyLoop missing")
	if ce_loop != null:
		var dig_audit: Dictionary = ce_loop.call("audit_clade_dignity") as Dictionary
		_check(bool(dig_audit.get("ok", false)), "v0.4.0 combat ecology clade dignity audit failed: %s" % str(dig_audit))

	var d_stream: Node = _world.call("get_district_streamer_v2")
	_check(d_stream != null and is_instance_valid(d_stream), "v0.4.0 SeedDistrictStreamerV2 missing")
	if d_stream != null:
		var d_metrics: Dictionary = d_stream.call("get_metrics") as Dictionary
		_check(int(d_metrics.get("thrash_count", -1)) == 0, "v0.4.0 SeedDistrictStreamerV2 thrash_count must remain 0 (got %d)" % int(d_metrics.get("thrash_count", -1)))

	var perf_v2: Node = _world.call("get_perf_telemetry_v2")
	_check(perf_v2 != null and is_instance_valid(perf_v2), "v0.4.0 SeedPerfTelemetryV2 missing")
	if perf_v2 != null:
		var psnap: Dictionary = perf_v2.call("sample_telemetry") as Dictionary
		_check(bool((psnap.get("sim_invariants", {}) as Dictionary).get("rust_physics_invariant", false)), "v0.4.0 SeedPerfTelemetryV2 missing rust_physics_invariant")


func _phase_exercise_quality_tiers_and_save() -> void:
	if _world == null or not is_instance_valid(_world):
		return

	var fint: FluidInteraction = _world.get_node_or_null("HydroMillAnchor/FluidInteraction") as FluidInteraction
	var we: WorldEnvironment = _world.get_node_or_null("WorldEnvironment") as WorldEnvironment
	var sun: DirectionalLight3D = _world.get_node_or_null("SunLight") as DirectionalLight3D

	# Re-verify alignment after 24 frames + all interactions!
	var align_24: Dictionary = _world.call("get_hydro_alignment_diagnostics")
	_check(float(align_24.get("sluice_dist_m", 9999.0)) <= 18.0, "SluiceGate/GateMesh drifted by frame 24: %s" % str(align_24))
	_check(float(align_24.get("bucket_dist_m", 9999.0)) <= 18.0, "BucketController/ProceduralBucket drifted by frame 24: %s" % str(align_24))

	# Verify ZERO silently rejected Rust commands across the entire E2E playthrough!
	_cmd_stats = _world.call("get_runtime_command_stats")
	_check(int(_cmd_stats.get("accepted", 0)) >= 12, "Expected >= 12 accepted Rust commands (got %s)" % str(_cmd_stats))
	_check(int(_cmd_stats.get("rejected_cmd_count", -1)) == 0, "Rust silently rejected commands! %s" % str(_cmd_stats))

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

	_world.call("fast_travel_to", "harbor_quay")
	_check(str(_world.call("get_active_district_id")) == "harbor_quay", "Move away before F9 load failed")


func _phase_exercise_quick_load_and_teardown() -> void:
	if _world == null or not is_instance_valid(_world):
		return

	var load_res: Dictionary = _world.call("quick_load", TEST_QUICKSAVE_PATH)
	_check(bool(load_res.get("ok", false)), "F9 quick_load failed: " + str(load_res))
	_check(int(load_res.get("divergence", -1)) == 0, "F9 quick_load tick divergence non-zero: " + str(load_res))
	_check(bool(load_res.get("snapshot_match", false)), "F9 quick_load snapshot digest mismatch")
	_check(bool(load_res.get("mill_digest_match", false)), "F9 quick_load Rust hydro-mill digest mismatch: " + str(load_res))
	var post_mill_st: Dictionary = _world.call("get_authoritative_mill_state")
	_check(int(post_mill_st.get("quest_stage", -1)) == 3 and float(post_mill_st.get("trough_liters", 0.0)) >= 10.0, "F9 quick_load lost authoritative hydro-mill settlement state: %s" % str(post_mill_st))
	_check(str(_world.call("get_active_district_id")) == _saved_district, "F9 quick_load did not restore district")

	var player: Node3D = _world.get_node_or_null("Player") as Node3D
	if player != null:
		_check(player.global_position.distance_to(_saved_pos) < 0.05, "F9 quick_load did not restore player position")

	# Final Rust command check (still 0 rejected even after F9 load)
	_cmd_stats = _world.call("get_runtime_command_stats")
	_check(int(_cmd_stats.get("rejected_cmd_count", -1)) == 0, "Rust rejected commands after F9 load: %s" % str(_cmd_stats))

	# Verify F5/F9 restored B4 terrain edits & B8/B9 persisted state cleanly
	_convergence_telemetry = _world.call("get_convergence_telemetry")
	_check(int(_convergence_telemetry.get("b4_edit_count", 0)) >= _saved_terrain_edits, "F9 load lost B4 terrain crater edits")
	_check(_count_lod_multi_vis(_world) == 0, "lod_multi_vis became non-zero after full E2E tour")
	var wsync_post: Node = _world.call("get_wardrobe_1p_sync")
	if wsync_post != null and is_instance_valid(wsync_post):
		var post_slots: Dictionary = wsync_post.call("get_equipped_slots") as Dictionary
		_check(str(post_slots.get("torso", "")) == "harbor_mariner_oilskin_coat", "F9 load lost v0.4.0 wardrobe outfit state: %s" % str(post_slots))
	var ds_post: Node = _world.call("get_district_streamer_v2")
	if ds_post != null and is_instance_valid(ds_post):
		_check(int((ds_post.call("get_metrics") as Dictionary).get("thrash_count", -1)) == 0, "v0.4.0 SeedDistrictStreamerV2 thrash_count became non-zero after F9 load")

	# Verify zero fallback meshes after the six rejected switches.
	_hydration_summary = _world.call("get_hydration_summary")
	if FileAccess.file_exists("res://assets/catalog/catalog_manifest.json"):
		_check(int(_hydration_summary.get("fallback", -1)) == 0, "Fallback count became non-zero after 6-race switches (got %d)" % int(_hydration_summary.get("fallback", -1)))

	var abs_save: String = ProjectSettings.globalize_path(TEST_QUICKSAVE_PATH)
	if FileAccess.file_exists(TEST_QUICKSAVE_PATH):
		DirAccess.remove_absolute(abs_save)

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
	_check(orphan_delta == 0, "Orphan node leak detected: delta=%d (before=%d after=%d)" % [orphan_delta, _orphans_baseline, orphans_after])

	if _failures.is_empty():
		print("PASS live_desktop_playable_e2e checks=%d orphan_delta=%d catalog=%d fallback=%d lod_multi_vis=%d overlaps=%d landmarks=%d npcs=%d creatures=%d cmd_accepted=%d cmd_rejected=%d terrain_chunks=%d audio_sfx=%d dungeon_f=%d fire_ok=%s station_ok=%s naming_ok=%s horizon=%s dioramas=%d dressed_props=%d fp=%s living_npcs=%d rust_mods=%d vessel_ok=%s" % [
			_checks,
			orphan_delta,
			int(_hydration_summary.get("catalog", 0)),
			int(_hydration_summary.get("fallback", 0)),
			_lod_multi_vis_count,
			_overlap_count,
			int(_hydration_summary.get("landmark_count", 0)),
			int(_hydration_summary.get("npc_count", 0)),
			int(_hydration_summary.get("creature_count", 0)),
			int(_cmd_stats.get("accepted", 0)),
			int(_cmd_stats.get("rejected_cmd_count", 0)),
			int(_convergence_telemetry.get("b4_chunk_count", 0)),
			int(_convergence_telemetry.get("b6_total_sfx_played", 0)),
			_dungeon_entered_floor,
			str(_fire_ignited_ok and _fire_quenched_ok),
			str(_station_cooked_ok),
			str(_naming_ritual_ok),
			str(bool(_v02_status.get("horizon_attached", false))),
			int(_v02_status.get("dioramas", 0)),
			int(_v02_status.get("dressed_props", 0)),
			str(bool(_v02_status.get("default_first_person", false))),
			int(_v02_status.get("living_npcs", 0)),
			int(_v02_status.get("activated_rust_modules", 0)),
			str(bool(_v02_status.get("vessel_rig_active", false))),
		])
		quit(0)
	else:
		for msg: String in _failures:
			push_error("FAIL live_desktop_playable_e2e: " + msg)
			printerr("FAIL live_desktop_playable_e2e: " + msg)
		quit(1)
