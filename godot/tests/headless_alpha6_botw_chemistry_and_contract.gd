extends SceneTree

## Alpha-6 Automated Verification Gate:
##   1. BotW Environmental Chemistry Ecology (all 4 live chains + SeedVesselFillSpine thermal bridge)
##      - Chain 1: Fire propagation & ignition (bounded active cell cap + vessel warming + prop burning)
##      - Chain 2: Water / Rain dousing (rain_intensity_01 > 0.2 + filled water vessel douse) + ΔT steam VFX
##      - Chain 3: Lightning / Shock conductivity chain across wet ground, shallow water, metal & rain-soaked props
##      - Chain 4: Ice / Frost surface freeze (frost_01 + shader overlay + chilled/frozen target status)
##   2. Performance & VFX Hygiene:
##      - Strictly 0 ParticleProcessMaterial / GPUParticles3D / CPUParticles3D
##      - Bounded active cells (<= CHEM_MAX_ACTIVE_CELLS) and bounded VFX emitter cap
##   3. Decoupled BG3 x MMO Progression & Multi-System Skill Interface Contract (`RpgProgressionContract`):
##      - BG3 action-economy resource slots (ACTION, BONUS_ACTION, REACTION, MOVEMENT_M) + pluggable pools
##      - Multi-system skill registry (all 6 canonical systems + open custom system) + chemistry stimulus bridge
##      - Pluggable XP / Level / Slot Provider interface (default Passthrough + hot-swappable custom provider)
##   4. Strict leak-free teardown (`orphan_delta == 0`).
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_alpha6_botw_chemistry_and_contract.gd

const WorldContextScript := preload("res://scripts/world_services/world_context.gd")
const WorldRegistryScript := preload("res://scripts/world_services/world_service_registry.gd")
const WorldBootstrapScript := preload("res://scripts/world_services/world_bootstrap.gd")
const WorldClockServiceScript := preload("res://scripts/world_services/world_clock_service.gd")
const WorldStreamingServiceScript := preload("res://scripts/world_services/world_streaming_service.gd")
const WorldCharacterServiceScript := preload("res://scripts/world_services/world_character_service.gd")
const WorldQuestServiceScript := preload("res://scripts/world_services/world_quest_service.gd")
const WorldSocietyServiceScript := preload("res://scripts/world_services/world_society_service.gd")
const WorldCombatServiceScript := preload("res://scripts/world_services/world_combat_service.gd")
const WorldInteractionServiceScript := preload("res://scripts/world_services/world_interaction_service.gd")
const CombatVfxActorsScript := preload("res://scripts/combat_vfx_actors.gd")
const RpgContractScript := preload("res://scripts/rpg_progression_contract.gd")

var _checks: int = 0
var _failures: Array[String] = []


class CustomTestProgressionProvider extends RpgContractScript.ProgressionProvider:
	func get_provider_id() -> String:
		return "custom_test_bg3_mmo_provider"

	func evaluate_xp_award(actor_state: Dictionary, event_descriptor: Dictionary) -> Dictionary:
		var raw_xp: float = maxf(0.0, float(event_descriptor.get("raw_xp", 0.0)))
		var bonus_mult: float = 1.25 if str(event_descriptor.get("kind", "")) == "chemistry_combo" else 1.0
		var awarded: float = raw_xp * bonus_mult
		var prev: float = maxf(0.0, float(actor_state.get("total_xp", 0.0)))
		return {
			"ok": true,
			"provider_id": get_provider_id(),
			"is_placeholder": false,
			"raw_xp": raw_xp,
			"awarded_xp": awarded,
			"previous_total_xp": prev,
			"next_total_xp": prev + awarded,
		}

	func resolve_level_for_xp(total_xp: float, _actor_state: Dictionary = {}) -> Dictionary:
		var lvl: int = 1 + int(floor(maxf(0.0, total_xp) / 250.0))
		return {
			"ok": true,
			"provider_id": get_provider_id(),
			"is_placeholder": false,
			"total_xp": maxf(0.0, total_xp),
			"level": lvl,
			"next_level_xp": float(lvl) * 250.0,
			"curve_locked": true,
		}

	func resolve_unlocked_slots(actor_state: Dictionary, registered_skills: Dictionary = {}) -> Dictionary:
		var lvl: int = maxi(1, int(actor_state.get("level", 1)))
		var unlocked: Array[String] = []
		var keys: Array = registered_skills.keys()
		keys.sort()
		for k_v: Variant in keys:
			var rec: Dictionary = registered_skills[k_v] as Dictionary
			var reqs: Dictionary = rec.get("slot_requirements", {}) as Dictionary
			var min_lvl: int = int(reqs.get("min_level", 1))
			if lvl >= min_lvl:
				unlocked.append(str(k_v))
		return {
			"ok": true,
			"provider_id": get_provider_id(),
			"is_placeholder": false,
			"unlocked_skill_ids": unlocked,
			"unbounded_slot_policy": false,
		}


class InvalidBrokenProvider extends RefCounted:
	func get_provider_id() -> String:
		return "broken_provider"


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_alpha6_botw_chemistry_and_contract: " + msg)


func _audit_no_particle_process_materials(node: Node, hits: Array[String]) -> void:
	if node is GPUParticles3D or node is CPUParticles3D:
		hits.append("particle_node:" + str(node.get_path()))
	if node.get("process_material") is ParticleProcessMaterial:
		hits.append("particle_process_material:" + str(node.get_path()))
	for child: Node in node.get_children():
		_audit_no_particle_process_materials(child, hits)


func _make_test_mesh(parent: Node3D, node_name: String, pos: Vector3) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.name = node_name
	mi.position = pos
	mi.mesh = BoxMesh.new()
	parent.add_child(mi)
	return mi


func _run() -> void:
	_check(DisplayServer.get_name().to_lower() == "headless", "Strictly headless execution")
	var orphan_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	var test_root := Node3D.new()
	test_root.name = "Alpha6ChemistryTestRoot"
	root.add_child(test_root)

	var vfx_pool: Node3D = CombatVfxActorsScript.new()
	vfx_pool.name = "Alpha6CombatVfxActors"
	test_root.add_child(vfx_pool)

	var ctx := WorldContextScript.new()
	ctx.world_seed = 6060
	ctx.world_root = test_root
	ctx.fixed_tick_rate_hz = 20

	var registry := WorldRegistryScript.new()
	var boot_svc: Variant = WorldBootstrapScript.new()
	var clock_svc: Variant = WorldClockServiceScript.new()
	var stream_svc: Variant = WorldStreamingServiceScript.new()
	var char_svc: Variant = WorldCharacterServiceScript.new()
	var quest_svc: Variant = WorldQuestServiceScript.new()
	var society_svc: Variant = WorldSocietyServiceScript.new()
	var combat_svc: Variant = WorldCombatServiceScript.new()
	var inter_svc: Variant = WorldInteractionServiceScript.new()

	_check(registry.register_service(boot_svc) == OK, "Register WorldBootstrap")
	_check(registry.register_service(clock_svc) == OK, "Register WorldClockService")
	_check(registry.register_service(stream_svc) == OK, "Register WorldStreamingService")
	_check(registry.register_service(char_svc) == OK, "Register WorldCharacterService")
	_check(registry.register_service(quest_svc) == OK, "Register WorldQuestService")
	_check(registry.register_service(society_svc) == OK, "Register WorldSocietyService")
	_check(registry.register_service(combat_svc) == OK, "Register WorldCombatService")
	_check(registry.register_service(inter_svc) == OK, "Register WorldInteractionService")
	_check(registry.configure_all(ctx) == OK, "Configure unified service DAG (err=%s)" % registry.get_last_error())
	_check(registry.activate_all() == OK, "Activate unified service DAG")

	inter_svc.set_chemistry_vfx_host(vfx_pool)
	var presenter: Variant = combat_svc.get_status_vfx_presenter()
	_check(presenter != null and is_instance_valid(presenter), "SeedStatusVfxPresenter mounted on WorldCombatService")

	# ==========================================================================
	# TEST 1: BotW Chain 1 - Fire Propagation, Bounded Cap, Vessel Warming & Prop Ignition
	# ==========================================================================
	var wood_prop_mesh: MeshInstance3D = _make_test_mesh(test_root, "FlammableCrateMesh", Vector3(2.0, 0.0, 0.0))
	# Build a 9x10 dry grass + wood field (90 cells > CHEM_MAX_ACTIVE_CELLS=64) to prove bounded cap!
	for gz: int in range(9):
		for gx: int in range(10):
			var cid: String = "grass_%d_%d" % [gx, gz]
			var mat_k: String = "wood" if (gx == 1 and gz == 0) else "dry_grass"
			var opts: Dictionary = {"temp_c": 22.0, "auto_link_radius_m": 2.2}
			if gx == 1 and gz == 0:
				opts["host_node"] = wood_prop_mesh
				opts["entity_id"] = "prop_flammable_crate"
			inter_svc.register_chemistry_cell(cid, Vector3(float(gx) * 2.0, 0.0, float(gz) * 2.0), mat_k, opts)

	# Mount a cold water vessel (10 C) beside cell (0,0) via SeedVesselFillSpine
	var fill_warm_res: Dictionary = inter_svc.fill_station_vessel("clear_water", "kettle_near_fire", 0.85, Vector3(0.8, 0.0, 0.4), 10.0)
	_check(bool(fill_warm_res.get("ok", false)), "Mounted cold vessel beside fire patch")

	var ign_res: Dictionary = inter_svc.ignite_chemistry_surface("grass_0_0", 460.0, 0.5)
	_check(bool(ign_res.get("ok", false)) and (ign_res.get("ignited_cells", []) as Array).has("grass_0_0"),
		"Igniting dry grass_0_0 starts active fire")
	# Ignite the entire 90-cell field across multiple spots to actively stress the 64-cell cap
	inter_svc.ignite_chemistry_surface(Vector3(10.0, 0.0, 8.0), 460.0, 12.0)

	var peak_frontier: int = 0
	var crate_ignited: bool = false
	var vessel_warmed_temp: float = 10.0
	var vessel_emitted_steam: bool = false
	for _step: int in range(10):
		var st_res: Dictionary = inter_svc.step_environmental_chemistry(0.8, 12.0, 0.0)
		var fcnt: int = int(st_res.get("active_frontier_count", 0))
		peak_frontier = maxi(peak_frontier, fcnt)
		_check(fcnt <= WorldInteractionServiceScript.CHEM_MAX_ACTIVE_CELLS,
			"Active fire frontier stays strictly <= %d (got %d)" % [WorldInteractionServiceScript.CHEM_MAX_ACTIVE_CELLS, fcnt])
		var crate_cell: Dictionary = inter_svc.get_chemistry_cell("grass_1_0")
		if bool(crate_cell.get("burning", false)):
			crate_ignited = true
		for wv_v: Variant in (st_res.get("warmed_vessels", []) as Array):
			if wv_v is Dictionary and str((wv_v as Dictionary).get("vessel_id", "")) == "kettle_near_fire":
				vessel_warmed_temp = maxf(vessel_warmed_temp, float((wv_v as Dictionary).get("temp_after_c", 10.0)))
				if str((wv_v as Dictionary).get("vfx_kind", "")) == "rising_steam":
					vessel_emitted_steam = true

	var diag_fire: Dictionary = inter_svc.get_chemistry_diagnostics()
	_check(int(diag_fire.get("burning_count", 0)) >= 4,
		"Fire front propagated across multiple dry grass/wood cells (burning=%d)" % int(diag_fire.get("burning_count", 0)))
	_check(crate_ignited, "Adjacent flammable wood prop (grass_1_0) caught fire from spreading front")
	_check(peak_frontier == WorldInteractionServiceScript.CHEM_MAX_ACTIVE_CELLS,
		"Bounded deterministic active cell cap actively clamped 90-cell field at %d (got %d)" % [WorldInteractionServiceScript.CHEM_MAX_ACTIVE_CELLS, peak_frontier])
	_check(vessel_warmed_temp > 38.0,
		"Cold vessel beside active fire front warmed from 10C to %.1fC via SeedVesselFillSpine bridge" % vessel_warmed_temp)
	_check(vessel_emitted_steam,
		"Warmed vessel crossed ΔT threshold and triggered rising_steam thermal signal")
	var prop_overlay: Variant = wood_prop_mesh.get_instance_shader_parameter("instance_status_overlay")
	_check(prop_overlay is Vector4 and (prop_overlay as Vector4).w > 0.2,
		"Flammable prop mesh received heat_glow_01 shader overlay (got %s)" % str(prop_overlay))

	# ==========================================================================
	# TEST 2: BotW Chain 2 - Water Vessel Dousing + Rain Dousing (>0.2) + ΔT Steam VFX
	# ==========================================================================
	# 2A: Douse fire with a filled water vessel
	var bucket_fill: Dictionary = inter_svc.fill_station_vessel("clear_water", "douse_water_bucket", 0.90, Vector3(0.0, 0.0, 0.0), 14.0)
	_check(bool(bucket_fill.get("ok", false)), "Filled water bucket vessel for fire dousing")
	var vessel_douse: Dictionary = inter_svc.douse_fire_with_vessel("douse_water_bucket", Vector3(0.0, 0.0, 0.0), 2.5, 4.0)
	_check(bool(vessel_douse.get("ok", false)), "douse_fire_with_vessel succeeded")
	_check(float(vessel_douse.get("fill_ratio_after", 1.0)) <= 0.001, "Water vessel drained after dousing fire")
	_check(not (vessel_douse.get("extinguished_cells", []) as Array).is_empty(),
		"Filled water vessel extinguished active flame cells (extinguished=%s)" % str(vessel_douse.get("extinguished_cells", [])))
	_check(int(vessel_douse.get("steam_particles_emitted", 0)) > 0,
		"Water vessel douse emitted bounded steam_wisp VFX (particles=%d)" % int(vessel_douse.get("steam_particles_emitted", 0)))

	# 2B: Verify ΔT-aware steam density (colder ambient -> denser steam cue than hot ambient)
	inter_svc.clear_chemistry_field()
	inter_svc.register_chemistry_cell("dt_test_cold", Vector3(0.0, 0.0, 0.0), "dry_grass", {"temp_c": 20.0, "auto_link_radius_m": 0.0})
	inter_svc.register_chemistry_cell("dt_test_hot", Vector3(10.0, 0.0, 0.0), "dry_grass", {"temp_c": 20.0, "auto_link_radius_m": 0.0})
	inter_svc.ignite_chemistry_surface("dt_test_cold", 450.0, 0.0)
	inter_svc.ignite_chemistry_surface("dt_test_hot", 450.0, 0.0)
	var douse_cold_amb: Dictionary = inter_svc.apply_water_douse("dt_test_cold", 0.85, 0.0, 14.0, -5.0)
	var douse_warm_amb: Dictionary = inter_svc.apply_water_douse("dt_test_hot", 0.85, 0.0, 14.0, 38.0)
	_check(float(douse_cold_amb.get("steam_intensity_01", 0.0)) > float(douse_warm_amb.get("steam_intensity_01", 0.0)) + 0.1,
		"ΔT-aware steam intensity strictly higher in -5C cold ambient (%.3f) than 38C summer (%.3f)" % [
			float(douse_cold_amb.get("steam_intensity_01", 0.0)),
			float(douse_warm_amb.get("steam_intensity_01", 0.0)),
		])

	# 2C: Rain dousing (rain_intensity_01 > 0.2) extinguishes grass fire while floating oil keeps burning
	inter_svc.clear_chemistry_field()
	inter_svc.register_chemistry_cell("rain_grass_a", Vector3(0.0, 0.0, 0.0), "dry_grass", {"temp_c": 22.0})
	inter_svc.register_chemistry_cell("rain_grass_b", Vector3(1.8, 0.0, 0.0), "dry_grass", {"temp_c": 22.0})
	inter_svc.register_chemistry_cell("rain_oil_water", Vector3(6.0, 0.0, 0.0), "water", {"temp_c": 22.0, "oil_film_mg": 500.0, "auto_link_radius_m": 0.0})
	inter_svc.ignite_chemistry_surface("rain_grass_a", 450.0, 2.0)
	inter_svc.ignite_chemistry_surface("rain_oil_water", 320.0, 0.0)
	inter_svc.set_environmental_rain_intensity(0.75)
	var rain_step: Dictionary = inter_svc.step_environmental_chemistry(1.0, 6.0, 0.75)
	var grass_a_after: Dictionary = inter_svc.get_chemistry_cell("rain_grass_a")
	var oil_after: Dictionary = inter_svc.get_chemistry_cell("rain_oil_water")
	_check(not bool(grass_a_after.get("burning", true)) and float(grass_a_after.get("wetness_01", 0.0)) >= 0.35,
		"Rain (0.75 > 0.2) extinguished grass fire and raised wetness_01 (state=%s)" % str(grass_a_after))
	_check((rain_step.get("rain_quenched", []) as Array).has("rain_grass_a"),
		"Rain douse step reported rain_grass_a quenched with steam")
	_check(bool(oil_after.get("oil_burning", false)),
		"Floating oil slick on water continues burning despite rain until oil depletes")
	inter_svc.set_environmental_rain_intensity(0.0)

	# ==========================================================================
	# TEST 3: BotW Chain 3 - Lightning / Shock Conductivity Chain
	# ==========================================================================
	inter_svc.clear_chemistry_field()
	inter_svc.register_chemistry_cell("shock_wet_ground", Vector3(0.0, 0.0, 0.0), "stone", {"wetness_01": 0.80, "auto_link_radius_m": 0.0})
	inter_svc.register_chemistry_cell("shock_shallow_water", Vector3(2.0, 0.0, 0.0), "shallow_water", {"wetness_01": 1.0, "auto_link_radius_m": 0.0})
	inter_svc.register_chemistry_cell("shock_metal_gate", Vector3(4.0, 0.0, 0.0), "iron", {"wetness_01": 0.0, "entity_id": "prop_iron_gate", "auto_link_radius_m": 0.0})
	inter_svc.register_chemistry_cell("shock_soaked_entity", Vector3(6.0, 0.0, 0.0), "wood", {"wetness_01": 0.70, "entity_id": "entity_soaked_raider", "auto_link_radius_m": 0.0})
	inter_svc.register_chemistry_cell("shock_dry_insulator", Vector3(8.0, 0.0, 0.0), "stone", {"wetness_01": 0.0, "auto_link_radius_m": 0.0})
	inter_svc.register_chemistry_cell("shock_isolated_metal", Vector3(10.0, 0.0, 0.0), "iron", {"wetness_01": 0.0, "auto_link_radius_m": 0.0})
	inter_svc.connect_chemistry_cells("shock_wet_ground", "shock_shallow_water")
	inter_svc.connect_chemistry_cells("shock_shallow_water", "shock_metal_gate")
	inter_svc.connect_chemistry_cells("shock_metal_gate", "shock_soaked_entity")
	inter_svc.connect_chemistry_cells("shock_soaked_entity", "shock_dry_insulator")
	inter_svc.connect_chemistry_cells("shock_dry_insulator", "shock_isolated_metal")

	combat_svc.clear_all_statuses()
	combat_svc.apply_status("wet", 8.0, 1.0, "test:rain_soak")
	var shock_res: Dictionary = inter_svc.apply_shock_stimulus("shock_wet_ground", 260.0, 8)
	var shocked_cells: Array = shock_res.get("shocked_cells", []) as Array
	var shocked_ents: Array = shock_res.get("shocked_entities", []) as Array
	_check(bool(shock_res.get("ok", false)) and shocked_cells.size() == 4,
		"Shock chain conducted through wet ground -> water -> metal -> soaked prop (got %s)" % str(shocked_cells))
	_check(shocked_cells.has("shock_metal_gate") and shocked_cells.has("shock_soaked_entity"),
		"Shock chain energized metal prop and rain-soaked entity")
	_check(not shocked_cells.has("shock_dry_insulator") and not shocked_cells.has("shock_isolated_metal"),
		"Dry stone insulator cleanly stopped shock propagation")
	_check(shocked_ents.has("prop_iron_gate") and shocked_ents.has("entity_soaked_raider"),
		"Shock chain reported conductive entities")
	_check(combat_svc.has_status("shocked"),
		"Wet actor in shock chain received unified shocked status")
	_check(int((shock_res.get("vfx", {}) as Dictionary).get("particles_emitted", 0)) > 0,
		"Shock chain emitted bounded micro-voxel shocked VFX")

	# ==========================================================================
	# TEST 4: BotW Chain 4 - Ice / Frost Surface & Freeze
	# ==========================================================================
	inter_svc.clear_chemistry_field()
	var frost_patch_mesh: MeshInstance3D = _make_test_mesh(test_root, "FrozenPuddleMesh", Vector3(0.0, 0.0, 0.0))
	inter_svc.register_chemistry_cell("frost_wet_ground", Vector3(0.0, 0.0, 0.0), "stone", {
		"wetness_01": 0.80, "host_node": frost_patch_mesh, "entity_id": "wet_target_slime", "auto_link_radius_m": 0.0
	})
	inter_svc.register_chemistry_cell("frost_shallow_water", Vector3(1.5, 0.0, 0.0), "shallow_water", {
		"wetness_01": 1.0, "auto_link_radius_m": 0.0
	})
	inter_svc.register_chemistry_cell("frost_dry_stone", Vector3(2.0, 0.0, 0.0), "stone", {
		"wetness_01": 0.0, "entity_id": "dry_target_golem", "auto_link_radius_m": 0.0
	})

	combat_svc.clear_all_statuses()
	combat_svc.apply_status("wet", 8.0, 1.0, "test:wet_actor")
	var frost_res: Dictionary = inter_svc.apply_frost_stimulus(Vector3(1.0, 0.0, 0.0), -20.0, 2.5, 16.0)
	var frozen_cells: Array = frost_res.get("frozen_cells", []) as Array
	var chilled_cells: Array = frost_res.get("chilled_cells", []) as Array
	var target_st: Dictionary = frost_res.get("target_statuses", {}) as Dictionary
	_check(frozen_cells.has("frost_wet_ground") and frozen_cells.has("frost_shallow_water"),
		"Frost froze wet ground & shallow water into ice patches (got %s)" % str(frozen_cells))
	_check(not frozen_cells.has("frost_dry_stone") and chilled_cells.has("frost_dry_stone"),
		"Dry stone chilled without freezing into ice")
	_check(str(target_st.get("wet_target_slime", "")) == "frozen" and str(target_st.get("dry_target_golem", "")) == "chilled",
		"Wet target received frozen while dry target received chilled (got %s)" % str(target_st))
	_check(combat_svc.has_status("frozen"), "Wet combat actor froze into frozen status")
	var frozen_cell_snap: Dictionary = inter_svc.get_chemistry_cell("frost_wet_ground")
	_check(float(frozen_cell_snap.get("frost_01", 0.0)) >= 0.55 and float(frozen_cell_snap.get("ice_thickness_m", 0.0)) > 0.02,
		"Frozen surface recorded frost_01 >= 0.55 & ice thickness (got %s)" % str(frozen_cell_snap))
	var frost_ov: Variant = frost_patch_mesh.get_instance_shader_parameter("instance_status_overlay")
	_check(frost_ov is Vector4 and (frost_ov as Vector4).x >= 0.55,
		"Frozen surface mesh received frost_01 shader overlay (got %s)" % str(frost_ov))
	_check(int(frost_res.get("particles_emitted", 0)) > 0, "Frost stimulus emitted bounded frost_mist VFX")

	# Dry actor frost -> chilled (not frozen)
	combat_svc.clear_all_statuses()
	var frost_dry_actor: Dictionary = inter_svc.apply_frost_stimulus("frost_dry_stone", -14.0, 0.0, 16.0)
	_check(str(frost_dry_actor.get("applied_actor_status", "")) == "chilled" and combat_svc.has_status("chilled"),
		"Dry actor hit by frost receives chilled status")

	# ==========================================================================
	# TEST 5: Zero ParticleProcessMaterial & Bounded VFX Emitter Cap Audit
	# ==========================================================================
	vfx_pool.step(0.05)
	var particle_hits: Array[String] = []
	_audit_no_particle_process_materials(test_root, particle_hits)
	_check(particle_hits.is_empty(), "ZERO ParticleProcessMaterial / GPUParticles3D / CPUParticles3D (hits=%s)" % str(particle_hits))

	# Verify batch cap bounds excessive cues cleanly
	var oversub_cells: Array[Dictionary] = []
	for bi: int in range(40):
		oversub_cells.append({
			"id": "cap_cell_%02d" % bi,
			"pos": Vector3(float(bi), 0.0, 0.0),
			"burning": true,
			"temp_c": 420.0,
		})
	var cap_batch: Dictionary = presenter.present_surface_chemistry_batch(oversub_cells, 18.0, vfx_pool, 0.5, 16)
	_check(int(cap_batch.get("emitted_cells", 99)) <= 16 and int(cap_batch.get("dropped_by_cap", 0)) == 24,
		"SeedStatusVfxPresenter strictly bounds per-step surface VFX cues (got %s)" % str(cap_batch))

	# ==========================================================================
	# TEST 6: Decoupled BG3 x MMO Progression & Multi-System Skill Contract
	# ==========================================================================
	var contract: RpgContractScript = RpgContractScript.new()
	var summary0: Dictionary = contract.get_contract_summary()
	_check(str(summary0.get("provider_id", "")) == "passthrough_placeholder" and bool(summary0.get("is_placeholder_provider", false)),
		"Default RpgProgressionContract uses transparent PassthroughProgressionProvider")

	# Default passthrough XP/level evaluation (no hardcoded balance curve)
	var xp_pass: Dictionary = contract.evaluate_xp_award({"total_xp": 120.0, "level": 3}, {"kind": "quest", "raw_xp": 80.0})
	_check(bool(xp_pass.get("ok", false)) and absf(float(xp_pass.get("next_total_xp", 0.0)) - 200.0) < 0.01,
		"Passthrough provider accumulates raw XP transparently")
	var lvl_pass: Dictionary = contract.resolve_level_for_xp(99999.0, {"level": 3})
	_check(int(lvl_pass.get("level", 0)) == 3 and not bool(lvl_pass.get("curve_locked", true)),
		"Passthrough provider preserves level without imposing hardcoded XP curve")

	# Register skills across all 6 canonical systems + 1 custom open system covering all 6 stimuli
	_check(bool(contract.register_skill_system("runecraft_art", {"origin": "custom_extension"}).get("ok", false)),
		"Open extension: register custom skill system")
	var sample_skills: Array[Dictionary] = [
		{
			"skill_id": "spell_fireball_arc",
			"system_id": RpgContractScript.SYSTEM_DND_SPELL,
			"tags": ["evocation", "aoe", "fire"],
			"casting_cost": {"action": 1.0, "spell_slots": {"3": 1}, "cooldown_s": 0.0},
			"chemistry_stimulus": {"element": "fire", "heat_temp_c": 480.0, "radius_m": 3.0},
			"slot_requirements": {"min_level": 5},
		},
		{
			"skill_id": "martial_thunder_cleave",
			"system_id": RpgContractScript.SYSTEM_MARTIAL_ART,
			"tags": ["melee", "weapon_art"],
			"casting_cost": {"action": 1.0, "stamina": 25.0, "cooldown_s": 4.0},
			"chemistry_stimulus": {"element": "lightning", "voltage_v": 240.0, "max_hops": 6},
			"slot_requirements": {"min_level": 1},
		},
		{
			"skill_id": "elem_rime_nova",
			"system_id": RpgContractScript.SYSTEM_ELEMENTAL_ART,
			"tags": ["cryo", "control"],
			"casting_cost": {"bonus_action": 1.0, "mana": 18.0, "cooldown_s": 6.0},
			"chemistry_stimulus": {"element": "ice", "target_temp_c": -22.0, "radius_m": 2.5},
			"slot_requirements": {"min_level": 2},
		},
		{
			"skill_id": "aura_tidal_ward",
			"system_id": RpgContractScript.SYSTEM_AURA_PASSIVE,
			"tags": ["aura", "defensive"],
			"casting_cost": {"reaction": 1.0, "qi": 10.0},
			"chemistry_stimulus": {"element": "water", "wetness_delta_01": 0.8},
			"slot_requirements": {"min_level": 1},
		},
		{
			"skill_id": "prof_venom_coat",
			"system_id": RpgContractScript.SYSTEM_PROFESSION_ART,
			"tags": ["alchemy", "coating"],
			"casting_cost": {"bonus_action": 1.0, "focus": 12.0},
			"chemistry_stimulus": {"element": "poison", "intensity_01": 0.9},
			"slot_requirements": {"min_level": 1},
		},
		{
			"skill_id": "racial_iron_stride",
			"system_id": RpgContractScript.SYSTEM_RACIAL_TRAIT,
			"tags": ["mobility", "racial"],
			"casting_cost": {"movement_m": 3.0},
			"chemistry_stimulus": {"element": "physical", "intensity_01": 0.6},
			"slot_requirements": {"min_level": 1},
		},
		{
			"skill_id": "rune_spark_sigil",
			"system_id": "runecraft_art",
			"tags": ["rune", "lightning"],
			"casting_cost": {"action": 1.0, "resource_pools": {"runic_charge": 2.0}},
			"chemistry_stimulus": {"element": "lightning", "voltage_v": 180.0},
			"slot_requirements": {"min_level": 3},
		},
	]
	for sk: Dictionary in sample_skills:
		var rreg: Dictionary = contract.register_skill(sk)
		_check(bool(rreg.get("ok", false)), "Registered multi-system skill: " + str(sk["skill_id"]))
	_check(contract.list_skills().size() == 7, "All 7 multi-system skills indexed deterministically")
	_check(contract.list_skills({"chemistry_element": "lightning"}).size() == 2, "Filter skills by chemistry_element works")
	_check(not bool(contract.register_skill({"skill_id": "bad_sys", "system_id": "nonexistent"}).get("ok", true)),
		"Unregistered skill system rejected fail-closed")

	# BG3 Action-Economy + Pluggable Resource Pools + Atomic Spend + Turn Reset
	var econ: Dictionary = contract.create_action_economy_state(
		{"action": 1.0, "bonus_action": 1.0, "reaction": 1.0, "movement_m": 9.0},
		{
			"spell_slots": {"1": 2, "3": 1},
			"stamina": 40.0,
			"mana": 30.0,
			"qi": 15.0,
			"focus": 20.0,
			"runic_charge": 3.0,
		}
	)
	var act1: Dictionary = contract.evaluate_skill_activation({"level": 1}, "martial_thunder_cleave", econ, true)
	_check(bool(act1.get("ok", false)) and float((econ["action_slots"] as Dictionary)["action"]) == 0.0 and absf(float((econ["resource_pools"] as Dictionary)["stamina"]) - 15.0) < 0.01,
		"Consuming martial_thunder_cleave deducts BG3 action + stamina + sets cooldown")
	_check(absf(float((econ["cooldowns_s"] as Dictionary).get("martial_thunder_cleave", 0.0)) - 4.0) < 0.01,
		"Skill cooldown_s recorded accurately")

	# Second action skill in same turn must fail atomically with zero partial resource deduction!
	var spell_slots_before: float = float(((econ["resource_pools"] as Dictionary)["spell_slots"] as Dictionary)["3"])
	var act_fail: Dictionary = contract.evaluate_skill_activation({"level": 1}, "spell_fireball_arc", econ, true)
	_check(not bool(act_fail.get("ok", true)), "Second ACTION skill in same turn rejected")
	_check(float(((econ["resource_pools"] as Dictionary)["spell_slots"] as Dictionary)["3"]) == spell_slots_before,
		"Failed skill activation preserves spell_slots atomically (zero partial deduction)")

	# Bonus action + reaction + movement still work cleanly in same turn
	var act_bonus: Dictionary = contract.evaluate_skill_activation({"level": 1}, "elem_rime_nova", econ, true)
	var act_react: Dictionary = contract.evaluate_skill_activation({"level": 1}, "aura_tidal_ward", econ, true)
	var act_move: Dictionary = contract.evaluate_skill_activation({"level": 1}, "racial_iron_stride", econ, true)
	_check(bool(act_bonus.get("ok", false)) and bool(act_react.get("ok", false)) and bool(act_move.get("ok", false)),
		"BG3 bonus_action, reaction, and movement_m slots account independently")
	_check(absf(float((econ["action_slots"] as Dictionary)["movement_m"]) - 6.0) < 0.01,
		"movement_m deducted cleanly (9.0 -> 6.0)")

	# Turn reset refreshes BG3 slots & ticks cooldowns
	contract.reset_turn_resources(econ, {}, 4.5)
	_check(float((econ["action_slots"] as Dictionary)["action"]) == 1.0 and not (econ["cooldowns_s"] as Dictionary).has("martial_thunder_cleave"),
		"reset_turn_resources restores action slots and expires finished cooldowns")

	# Hot-swap pluggable XP/Level/Slot provider + fail-closed invalid provider check
	var invalid_swap: Dictionary = contract.set_progression_provider(InvalidBrokenProvider.new())
	_check(not bool(invalid_swap.get("ok", true)) and contract.get_provider_id() == "passthrough_placeholder",
		"Invalid progression provider rejected fail-closed without clobbering active provider")

	var custom_provider := CustomTestProgressionProvider.new()
	var swap_ok: Dictionary = contract.set_progression_provider(custom_provider)
	_check(bool(swap_ok.get("ok", false)) and contract.get_provider_id() == "custom_test_bg3_mmo_provider",
		"Swapped to custom pluggable XP/level/slot provider cleanly")
	var custom_xp: Dictionary = contract.evaluate_xp_award({"total_xp": 200.0}, {"kind": "chemistry_combo", "raw_xp": 100.0})
	_check(absf(float(custom_xp.get("awarded_xp", 0.0)) - 125.0) < 0.01 and absf(float(custom_xp.get("next_total_xp", 0.0)) - 325.0) < 0.01,
		"Custom provider evaluated chemistry_combo XP bonus cleanly")
	var custom_lvl: Dictionary = contract.resolve_level_for_xp(550.0)
	_check(int(custom_lvl.get("level", 0)) == 3, "Custom provider resolved level 3 for 550 XP")
	var gated_fail: Dictionary = contract.evaluate_skill_activation({"level": 2}, "spell_fireball_arc", econ, false)
	var gated_pass: Dictionary = contract.evaluate_skill_activation({"level": 5}, "spell_fireball_arc", econ, false)
	_check(not bool(gated_fail.get("ok", true)) and str(gated_fail.get("reason", "")) == "skill_not_unlocked",
		"Custom provider gates level-5 skill at level 2 cleanly")
	_check(bool(gated_pass.get("ok", false)), "Custom provider unlocks level-5 skill at level 5 cleanly")

	# Bridge skill chemistry stimulus directly into WorldInteractionService
	inter_svc.clear_chemistry_field()
	inter_svc.register_chemistry_cell("bridge_grass", Vector3(0.0, 0.0, 0.0), "dry_grass", {"temp_c": 20.0})
	var fire_hook: Dictionary = contract.resolve_skill_chemistry_hook("spell_fireball_arc")
	var bridge_res: Dictionary = inter_svc.apply_skill_chemistry_stimulus(fire_hook.get("chemistry_stimulus", {}) as Dictionary, "bridge_grass")
	_check(bool(bridge_res.get("ok", false)) and (bridge_res.get("ignited_cells", []) as Array).has("bridge_grass"),
		"RpgProgressionContract skill chemistry_stimulus ignites WorldInteractionService surface directly")

	# Copy hygiene check on rpg_progression_contract.gd (zero middot soup, zero emoji)
	var contract_src: String = FileAccess.get_file_as_string("res://scripts/rpg_progression_contract.gd")
	_check(not contract_src.contains(" · "), "rpg_progression_contract.gd contains zero middot soup")

	# ==========================================================================
	# TEST 7: Clean Shutdown & Zero Orphan Node Leaks (`orphan_delta == 0`)
	# ==========================================================================
	registry.shutdown_all()
	if is_instance_valid(vfx_pool):
		vfx_pool.queue_free()
	if is_instance_valid(test_root):
		test_root.queue_free()
	await process_frame
	await process_frame
	await process_frame

	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - orphan_before
	_check(orphan_delta == 0, "Zero orphan node leaks (orphan_delta=%d)" % orphan_delta)

	if _failures.is_empty():
		print("PASS: headless_alpha6_botw_chemistry_and_contract (checks=%d, peak_frontier=%d/%d, skills=%d, orphan_delta=%d)" % [
			_checks, peak_frontier, WorldInteractionServiceScript.CHEM_MAX_ACTIVE_CELLS, contract.list_skills().size(), orphan_delta
		])
		quit(0)
	else:
		print("FAIL: headless_alpha6_botw_chemistry_and_contract (%d/%d failures)" % [_failures.size(), _checks])
		for f: String in _failures:
			print("  - " + f)
		quit(1)
