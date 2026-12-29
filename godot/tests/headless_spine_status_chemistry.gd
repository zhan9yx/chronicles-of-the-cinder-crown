extends SceneTree

## Headless verification for WP-STATUS-CHEMISTRY:
## Unified Buff, Ambient-Relative Thermal ΔT, Elemental Chemistry, Equipment Durability,
## SeedStatusVfxPresenter, voxel_atlas.gdshader overlays, SeedHud status strip & vignette.

const WorldContextScript := preload("res://scripts/world_services/world_context.gd")
const WorldRegistryScript := preload("res://scripts/world_services/world_service_registry.gd")
const WorldBootstrapScript := preload("res://scripts/world_services/world_bootstrap.gd")
const WorldClockServiceScript := preload("res://scripts/world_services/world_clock_service.gd")
const WorldStreamingServiceScript := preload("res://scripts/world_services/world_streaming_service.gd")
const WorldCharacterServiceScript := preload("res://scripts/world_services/world_character_service.gd")
const WorldCombatServiceScript := preload("res://scripts/world_services/world_combat_service.gd")
const WorldSocietyServiceScript := preload("res://scripts/world_services/world_society_service.gd")
const CombatVfxActorsScript := preload("res://scripts/combat_vfx_actors.gd")
const SeedHudScript := preload("res://scripts/seed_hud.gd")
const PlayerTheme := preload("res://scripts/player_ui/freeport_player_theme.gd")

var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	if not cond:
		_failures.append(msg)
		push_error("FAIL: " + msg)


func _read_file_bytes(abs_path: String) -> PackedByteArray:
	if not FileAccess.file_exists(abs_path):
		return PackedByteArray()
	return FileAccess.get_file_as_bytes(abs_path)


func _audit_no_particle_process_materials(node: Node, hits: Array[String]) -> void:
	if node is GPUParticles3D or node is CPUParticles3D:
		hits.append("particle_node:" + str(node.get_path()))
	if node.get("process_material") is ParticleProcessMaterial:
		hits.append("particle_process_material:" + str(node.get_path()))
	for child: Node in node.get_children():
		_audit_no_particle_process_materials(child, hits)


func _has_applied_status(res: Dictionary, sid: String) -> bool:
	for item: Variant in (res.get("applied_statuses", []) as Array):
		if item is Dictionary and str((item as Dictionary).get("status_id", "")) == sid:
			return true
		if item is String and str(item) == sid:
			return true
	return false


func _initialize() -> void:
	call_deferred("_run")


func _run() -> void:
	var orphan_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# 1. SSOT JSON Schemas & Byte-Identical Mirrors
	var project_root: String = ProjectSettings.globalize_path("res://").get_base_dir()
	var schema_names: Array[String] = [
		"status_effects.v1.json",
		"chemistry_reactions.v1.json",
		"state_vfx_rules.v1.json",
	]
	var status_schema: Dictionary = {}
	for fname: String in schema_names:
		var root_path: String = project_root.path_join("data/effects").path_join(fname)
		var mirror_path: String = ProjectSettings.globalize_path("res://data/effects").path_join(fname)
		var root_bytes: PackedByteArray = _read_file_bytes(root_path)
		var mirror_bytes: PackedByteArray = _read_file_bytes(mirror_path)
		_check(root_bytes.size() > 64, "SSOT schema exists and non-empty: " + fname)
		_check(root_bytes == mirror_bytes, "godot/data/effects mirror is byte-identical for: " + fname)
		var txt: String = root_bytes.get_string_from_utf8()
		_check(not txt.contains(" · "), "No spaced middot soup in " + fname)
		var parsed: Variant = JSON.parse_string(txt)
		_check(parsed is Dictionary, "Valid JSON object: " + fname)
		if fname == "status_effects.v1.json" and parsed is Dictionary:
			status_schema = parsed as Dictionary

	var statuses_arr: Array = status_schema.get("statuses", []) as Array
	_check(statuses_arr.size() >= 18, "status_effects.v1.json declares >= 18 statuses (got %d)" % statuses_arr.size())
	var status_ids: Dictionary = {}
	for s_raw: Variant in statuses_arr:
		if s_raw is Dictionary:
			status_ids[str((s_raw as Dictionary).get("id", ""))] = true
	for req_id: String in [
		"burning", "frozen", "chilled", "frostbitten", "scalded", "wet", "soaked", "oiled", "warmed", "overheated",
		"bleeding", "grievous_wound", "shocked", "silenced", "stunned", "poisoned", "envenomed", "webbed",
		"well_fed", "refreshed", "hasted", "fortified", "blade_quenched",
	]:
		_check(status_ids.has(req_id), "Required canonical status present in schema: " + req_id)

	# Mount root test harness with valid service dependency DAG
	var test_root := Node3D.new()
	test_root.name = "StatusChemistryTestRoot"
	root.add_child(test_root)

	var ctx := WorldContextScript.new()
	ctx.world_seed = 4242
	ctx.world_root = test_root
	ctx.fixed_tick_rate_hz = 20

	var registry := WorldRegistryScript.new()
	var boot_svc: Variant = WorldBootstrapScript.new()
	var clock_svc: Variant = WorldClockServiceScript.new()
	var stream_svc: Variant = WorldStreamingServiceScript.new()
	var char_svc: Variant = WorldCharacterServiceScript.new()
	var society_svc: Variant = WorldSocietyServiceScript.new()
	var combat_svc: Variant = WorldCombatServiceScript.new()
	_check(registry.register_service(boot_svc) == OK, "Register WorldBootstrap")
	_check(registry.register_service(clock_svc) == OK, "Register WorldClockService")
	_check(registry.register_service(stream_svc) == OK, "Register WorldStreamingService")
	_check(registry.register_service(char_svc) == OK, "Register WorldCharacterService")
	_check(registry.register_service(society_svc) == OK, "Register WorldSocietyService")
	_check(registry.register_service(combat_svc) == OK, "Register WorldCombatService")
	_check(registry.configure_all(ctx) == OK, "Configure unified service DAG (err=%s)" % registry.get_last_error())

	# 2. Newton Exponential Thermal Decay & Ambient-Relative ΔT
	var hot_soup_winter: Dictionary = {
		"temperature_c": 75.0,
		"wetness_01": 0.9,
		"oil_01": 0.0,
		"ignition_c": 999.0,
		"thermal_rate_per_s": 0.05,
	}
	var hot_soup_after_10s: Dictionary = combat_svc.step_entity_thermal(hot_soup_winter, -5.0, 10.0)
	var expected_t: float = -5.0 + (75.0 - (-5.0)) * exp(-0.05 * 10.0)
	_check(absf(float(hot_soup_after_10s.get("temperature_c", 0.0)) - expected_t) < 0.05,
		"Newton exponential cooling matches exact formula (got %.3f vs %.3f)" % [float(hot_soup_after_10s.get("temperature_c", 0.0)), expected_t])
	_check(float(hot_soup_after_10s.get("delta_t_c", 0.0)) > 40.0, "Positive ΔT maintained for hot soup in winter")

	var cold_drink_summer: Dictionary = {
		"temperature_c": 0.0,
		"wetness_01": 0.85,
		"oil_01": 0.0,
		"ignition_c": 999.0,
		"thermal_rate_per_s": 0.04,
	}
	var cold_drink_after_10s: Dictionary = combat_svc.step_entity_thermal(cold_drink_summer, 35.0, 10.0)
	_check(float(cold_drink_after_10s.get("temperature_c", 0.0)) > 5.0 and float(cold_drink_after_10s.get("temperature_c", 0.0)) < 35.0,
		"Cold drink warms monotonically toward 35C summer ambient")
	_check(float(cold_drink_after_10s.get("delta_t_c", 0.0)) < -15.0, "Negative ΔT preserved for cold drink in summer")

	# 3. Burning Separation from Raw Temperature
	var warm_body: Dictionary = combat_svc.step_entity_thermal({"temperature_c": 75.0, "wetness_01": 0.0, "oil_01": 0.0, "ignition_c": 220.0, "thermal_rate_per_s": 0.0}, 20.0, 0.0)
	_check(not bool(warm_body.get("can_ignite", true)), "75C does NOT ignite (burning cleanly separated from raw temperature)")
	var wet_hot: Dictionary = combat_svc.step_entity_thermal({"temperature_c": 260.0, "wetness_01": 0.6, "oil_01": 0.0, "ignition_c": 220.0, "thermal_rate_per_s": 0.0}, 20.0, 0.0)
	_check(not bool(wet_hot.get("can_ignite", true)), "260C with wetness=0.6 does NOT ignite")
	var dry_hot: Dictionary = combat_svc.step_entity_thermal({"temperature_c": 260.0, "wetness_01": 0.05, "oil_01": 0.0, "ignition_c": 220.0, "thermal_rate_per_s": 0.0}, 20.0, 0.0)
	_check(bool(dry_hot.get("can_ignite", false)), "260C with wetness=0.05 DOES ignite")

	# 4. Elemental Chemistry Reactions (burning+wet, shocked+wet, burning+oiled, frozen+fire, frozen+blunt)
	combat_svc.clear_all_statuses()
	combat_svc.apply_status("burning", 8.0, 1.0, "test:fire")
	_check(combat_svc.has_status("burning"), "burning applied")
	var r_steam: Dictionary = combat_svc.apply_status("wet", 6.0, 1.0, "test:water")
	var rx_steam: Dictionary = r_steam.get("reaction", {}) as Dictionary
	_check(str(rx_steam.get("id", "")) == "steam_extinguish",
		"burning + wet triggers steam_extinguish (got %s)" % str(rx_steam))
	_check(not combat_svc.has_status("burning"), "steam_extinguish clears burning")

	combat_svc.clear_all_statuses()
	combat_svc.apply_status("wet", 8.0, 1.0, "test:water")
	var r_arc: Dictionary = combat_svc.apply_status("shocked", 5.0, 1.0, "test:lightning")
	var rx_arc: Dictionary = r_arc.get("reaction", {}) as Dictionary
	_check(str(rx_arc.get("id", "")) == "chain_arc",
		"shocked + wet triggers chain_arc (got %s)" % str(rx_arc))

	combat_svc.clear_all_statuses()
	combat_svc.apply_status("oiled", 10.0, 1.0, "test:oil")
	var r_flare: Dictionary = combat_svc.apply_status("burning", 6.0, 1.0, "test:fire")
	var rx_flare: Dictionary = r_flare.get("reaction", {}) as Dictionary
	_check(str(rx_flare.get("id", "")) == "flare_burst",
		"burning + oiled triggers flare_burst (got %s)" % str(rx_flare))
	_check(not combat_svc.has_status("oiled") and combat_svc.has_status("burning"), "flare_burst consumes oiled and amplifies burning")

	combat_svc.clear_all_statuses()
	combat_svc.apply_status("frozen", 6.0, 1.0, "test:ice")
	var r_melt: Dictionary = combat_svc.evaluate_chemistry_event("fire")
	_check(bool(r_melt.get("triggered", false)) and str(r_melt.get("id", "")) == "melt_wet",
		"frozen + fire triggers melt_wet (got %s)" % str(r_melt))
	_check(not combat_svc.has_status("frozen") and combat_svc.has_status("wet"), "melt_wet melts frozen into wet")

	combat_svc.clear_all_statuses()
	combat_svc.apply_status("frozen", 6.0, 1.0, "test:ice")
	var r_shatter: Dictionary = combat_svc.evaluate_chemistry_event("blunt")
	_check(bool(r_shatter.get("triggered", false)) and str(r_shatter.get("id", "")) == "shatter_bonus",
		"frozen + blunt triggers shatter_bonus (got %s)" % str(r_shatter))
	_check(float(r_shatter.get("damage_multiplier", 1.0)) >= 1.5, "shatter_bonus grants >= 1.5x damage multiplier")
	_check(not combat_svc.has_status("frozen"), "shatter_bonus consumes frozen")

	# 5. Polymorphic Channel Routing (on_consume, on_contact, on_hit, on_wear) + Action Enforcement
	combat_svc.clear_all_statuses()
	var res_meal: Dictionary = combat_svc.resolve_channel_interaction(
		{"temperature_c": 72.0, "archetype": "food_item", "wetness_01": 0.9},
		"living_actor", "on_consume", "", true
	)
	_check(_has_applied_status(res_meal, "warmed") and _has_applied_status(res_meal, "well_fed"),
		"Hot food (72C) on_consume grants warmed + well_fed (got %s)" % str(res_meal))
	_check(not combat_svc.has_status("scalded"), "72C food does not scald")

	combat_svc.clear_all_statuses()
	var res_scald: Dictionary = combat_svc.resolve_channel_interaction(
		{"temperature_c": 94.0, "archetype": "food_item", "wetness_01": 0.9},
		"living_actor", "on_consume", "", true
	)
	_check(_has_applied_status(res_scald, "scalded") and float(res_scald.get("contact_damage", 0.0)) > 0.0,
		"Scalding food (>85C) on_consume inflicts scalded + damage (got %s)" % str(res_scald))

	combat_svc.clear_all_statuses()
	var res_boil: Dictionary = combat_svc.resolve_channel_interaction(
		{"temperature_c": 96.0, "archetype": "liquid_hazard", "wetness_01": 1.0},
		"living_actor", "on_contact", "", true
	)
	_check(_has_applied_status(res_boil, "scalded") and float(res_boil.get("contact_damage", 0.0)) > 0.0,
		"Boiling liquid on_contact inflicts scalded + contact damage (got %s)" % str(res_boil))

	combat_svc.clear_all_statuses()
	var res_lava: Dictionary = combat_svc.resolve_channel_interaction(
		{"temperature_c": 900.0, "archetype": "liquid_hazard", "wetness_01": 0.0},
		"living_actor", "on_contact", "", true
	)
	_check(_has_applied_status(res_lava, "burning") and float(res_lava.get("contact_damage", 0.0)) >= 10.0,
		"Lava on_contact inflicts burning + heavy damage (got %s)" % str(res_lava))

	combat_svc.clear_all_statuses()
	combat_svc.resolve_channel_interaction({}, "living_actor", "on_hit", "bleed", true)
	combat_svc.resolve_channel_interaction({}, "living_actor", "on_hit", "grievous", true)
	combat_svc.resolve_channel_interaction({}, "living_actor", "on_hit", "lightning", true)
	combat_svc.resolve_channel_interaction({}, "living_actor", "on_hit", "silence", true)
	combat_svc.resolve_channel_interaction({}, "living_actor", "on_hit", "stun", true)
	for hit_sid: String in ["bleeding", "grievous_wound", "shocked", "silenced", "stunned"]:
		_check(combat_svc.has_status(hit_sid), "on_hit applies combat status: " + hit_sid)
	_check(absf(combat_svc.get_player_healing_multiplier() - 0.5) < 0.01, "grievous_wound reduces healing by 50%")
	var heal_receipt: Dictionary = combat_svc.apply_player_healing(40.0, 0.0)
	_check(absf(float(heal_receipt.get("effective_hp_delta", 40.0)) - 20.0) < 0.01, "apply_player_healing halves restored HP under grievous_wound")
	_check(combat_svc.is_player_silenced(), "silenced flag active")
	_check(combat_svc.is_player_stunned(), "stunned flag active")
	var blocked_cast: Dictionary = combat_svc.cast_spell_school("fire", Vector3.ZERO, Vector3.FORWARD, Vector3.FORWARD * 4.0)
	_check(not bool(blocked_cast.get("ok", true)) and str(blocked_cast.get("reason", "")) in ["silenced", "stunned"],
		"silenced/stunned blocks spell casting")
	var blocked_act: Dictionary = combat_svc.trigger_primary_action()
	_check(not bool(blocked_act.get("ok", true)) and str(blocked_act.get("reason", "")) == "stunned",
		"stunned blocks primary action")

	# Equipment durability on_wear + save/load parity
	var w_before: float = combat_svc.get_equipment_durability("weapon")
	var s_before: float = combat_svc.get_equipment_durability("shield")
	combat_svc.resolve_channel_interaction({}, "weapon", "on_wear", "weapon_crit", true)
	combat_svc.resolve_channel_interaction({}, "shield", "on_wear", "shield_guard_break", true)
	_check(combat_svc.get_equipment_durability("weapon") < w_before - 0.02, "Weapon durability_01 degrades on_wear")
	_check(combat_svc.get_equipment_durability("shield") < s_before - 0.05, "Shield durability_01 degrades on_wear")
	var cap_a: Dictionary = combat_svc.capture_state()
	var sha_a: String = WorldRegistryScript.compute_digest_sha256(cap_a)
	_check(combat_svc.restore_state(cap_a) == OK, "Restore unified status + durability state")
	var cap_b: Dictionary = combat_svc.capture_state()
	var sha_b: String = WorldRegistryScript.compute_digest_sha256(cap_b)
	_check(sha_a == sha_b, "Unified status + physical + durability capture/restore SHA-256 parity")

	# 6. Ambient-Relative ΔT & (StateTag × MatterClass × HostArchetype) VFX Differentiation + Micro-Voxel Pool
	var presenter: Variant = combat_svc.get_status_vfx_presenter()
	_check(presenter != null and is_instance_valid(presenter), "SeedStatusVfxPresenter owned by WorldCombatService")
	var vfx_pool: Node3D = CombatVfxActorsScript.new()
	vfx_pool.name = "TestCombatVfxActors"
	test_root.add_child(vfx_pool)

	var soup_winter_eval: Dictionary = presenter.resolve_visual_plan([], "culinary_food", "food_item", 75.0, -5.0, 0.9, 1.0)
	var soup_summer_eval: Dictionary = presenter.resolve_visual_plan([], "culinary_food", "food_item", 75.0, 40.0, 0.9, 1.0)
	var sw_cues: Array = soup_winter_eval.get("particle_cues", []) as Array
	var ss_cues: Array = soup_summer_eval.get("particle_cues", []) as Array
	_check(str(soup_winter_eval.get("rule_id", "")) == "culinary_steam_heavy" and not sw_cues.is_empty() and str((sw_cues[0] as Dictionary).get("cue_id", "")) == "steam_wisp",
		"Winter hot soup (75C @ -5C, ΔT=+80C) emits heavy culinary steam_wisp (got %s)" % str(soup_winter_eval))
	_check(str(soup_summer_eval.get("rule_id", "")) == "culinary_steam_faint" and not ss_cues.is_empty() and float((sw_cues[0] as Dictionary).get("intensity", 0.0)) > float((ss_cues[0] as Dictionary).get("intensity", 0.0)) + 0.4,
		"Winter hot soup steam intensity strictly heavier than summer (40C, ΔT=+35C)")

	var cold_summer_eval: Dictionary = presenter.resolve_visual_plan([], "liquid", "food_item", 0.0, 35.0, 0.8, 1.0)
	var cold_winter_eval: Dictionary = presenter.resolve_visual_plan([], "liquid", "food_item", 0.0, -10.0, 0.0, 1.0)
	var cs_cues: Array = cold_summer_eval.get("particle_cues", []) as Array
	var cw_cues: Array = cold_winter_eval.get("particle_cues", []) as Array
	_check(str(cold_summer_eval.get("rule_id", "")) == "sinking_frost_mist" and not cs_cues.is_empty() and str((cs_cues[0] as Dictionary).get("cue_id", "")) == "frost_mist",
		"Summer cold drink (0C @ 35C, ΔT=-35C) emits sinking cool frost_mist (got %s)" % str(cold_summer_eval))
	var cw_has_mist: bool = false
	for cw_c: Variant in cw_cues:
		if cw_c is Dictionary and str((cw_c as Dictionary).get("cue_id", "")) == "frost_mist":
			cw_has_mist = true
	_check(str(cold_winter_eval.get("rule_id", "")) == "dry_frost_only" and not cw_has_mist,
		"Winter cold drink (0C @ -10C) emits dry frost with ZERO frost_mist")

	var hearth_eval: Dictionary = presenter.resolve_visual_plan(["burning"], "wood_fuel", "hearth_prop", 380.0, 10.0, 0.0, 1.0)
	var actor_burn_eval: Dictionary = presenter.resolve_visual_plan(["burning"], "organic_flesh", "living_actor", 260.0, 18.0, 0.0, 1.0)
	var hearth_cues: Array = hearth_eval.get("particle_cues", []) as Array
	var actor_cues: Array = actor_burn_eval.get("particle_cues", []) as Array
	_check(not hearth_cues.is_empty() and str((hearth_cues[0] as Dictionary).get("cue_id", "")) == "hearth_flame",
		"Burning wood in hearth uses distinct hearth_flame VFX")
	_check(not actor_cues.is_empty() and str((actor_cues[0] as Dictionary).get("cue_id", "")) == "burning",
		"Burning living actor uses distinct burning actor VFX")
	_check(str(hearth_eval.get("rule_id", "")) != str(actor_burn_eval.get("rule_id", "")),
		"(StateTag x MatterClass x HostArchetype) differentiates hearth wood vs living actor")
	_check(str(soup_winter_eval.get("rule_id", "")) != str(hearth_eval.get("rule_id", "")),
		"(StateTag x MatterClass x HostArchetype) differentiates hot food bowl vs hearth wood")

	# Emit micro-voxel particles across all status cues via CombatVfxActors (0 ParticleProcessMaterial!)
	var spawned_total: int = 0
	for test_cue: String in ["steam_wisp", "frost_mist", "bleeding", "grievous_wound", "shocked", "silenced", "stunned", "poisoned", "burning", "hearth_flame"]:
		spawned_total += vfx_pool.spawn_status_particles(test_cue, Vector3(0.0, 1.2, 0.0), 4, 0.85)
	_check(spawned_total >= 20, "CombatVfxActors micro-voxel MultiMesh spawns all status particle cues (got %d)" % spawned_total)
	vfx_pool.step(0.05)

	# 7. Live Environmental Hazard Wiring (WorldSocietyService -> WorldCombatService)
	combat_svc.clear_all_statuses()
	var hz_cold: Dictionary = society_svc.step_live_environmental_hazards(1.0, {
		"sub_biome_id": "alpine_frost_ridge", "season": "deep_winter", "weather_front": "alpine_blizzard", "shelter": "open_wilderness",
	})
	_check(str(hz_cold.get("hazard_kind", "")) == "hypothermia_cold", "Society hazard detects hypothermia_cold")
	_check(combat_svc.has_status("frostbitten") or combat_svc.has_status("chilled"), "hypothermia_cold applies into unified status spine")

	combat_svc.clear_all_statuses()
	var hz_heat: Dictionary = society_svc.step_live_environmental_hazards(1.0, {
		"sub_biome_id": "amber_canyon_badlands", "season": "high_summer", "weather_front": "canyon_heatwave", "shelter": "open_wilderness", "is_night": false,
	})
	_check(str(hz_heat.get("hazard_kind", "")) == "desert_heatstroke" and combat_svc.has_status("overheated"),
		"desert_heatstroke applies overheated into unified status spine")

	combat_svc.clear_all_statuses()
	var hz_ash: Dictionary = society_svc.step_live_environmental_hazards(1.0, {
		"sub_biome_id": "cinder_charred_thicket", "season": "harvest_autumn", "weather_front": "volcanic_ashfall", "shelter": "open_wilderness",
	})
	_check(str(hz_ash.get("hazard_kind", "")) == "ash_choke" and combat_svc.has_status("poisoned"),
		"ash_choke applies poisoned into unified status spine")

	combat_svc.clear_all_statuses()
	var hz_mire: Dictionary = society_svc.step_live_environmental_hazards(1.0, {
		"sub_biome_id": "mistfen_willow_mire", "season": "harvest_autumn", "weather_front": "mire_fog", "shelter": "open_wilderness", "is_night": true,
	})
	_check(str(hz_mire.get("hazard_kind", "")) == "mire_miasma" and combat_svc.has_status("poisoned"),
		"mire_miasma applies poisoned into unified status spine")

	combat_svc.clear_all_statuses()
	var hz_refuge: Dictionary = society_svc.step_live_environmental_hazards(1.0, {
		"sub_biome_id": "alpine_frost_ridge", "season": "deep_winter", "weather_front": "alpine_blizzard", "shelter": "town_inn_hearth", "near_hearth_or_fire": true,
	})
	_check(bool(hz_refuge.get("is_safe_refuge", false)) and (hz_refuge.get("applied_statuses", []) as Array).is_empty(),
		"Safe town_inn_hearth refuge shields against hypothermia_cold")

	# 8. voxel_atlas.gdshader Compilation & Overlay Uniform Integrity (Option B + P0.2 intact)
	var shader_res: Resource = ResourceLoader.load("res://shaders/voxel_atlas.gdshader")
	_check(shader_res is Shader, "voxel_atlas.gdshader loads as valid Shader")
	var shader_code: String = (shader_res as Shader).code if shader_res is Shader else ""
	for token: String in [
		"uniform float frost_01",
		"uniform float slime_01",
		"uniform float durability_wear_01",
		"instance uniform vec4 instance_status_overlay",
		"uniform float char_01",
		"uniform float heat_glow_01",
		"uniform float wetness_factor",
		"uniform vec3 actor_rim_color",
		"uniform bool enable_eye_cornea",
		"// VOXEL_PASS_MODE_HOOK",
	]:
		_check(shader_code.contains(token), "voxel_atlas.gdshader contains required uniform/hook: " + token)

	var test_mesh := MeshInstance3D.new()
	test_mesh.name = "StatusOverlayTestMesh"
	var box := BoxMesh.new()
	test_mesh.mesh = box
	var smat := ShaderMaterial.new()
	smat.shader = shader_res as Shader
	test_mesh.material_override = smat
	test_root.add_child(test_mesh)
	var frost_present: Dictionary = presenter.present_entity_state(
		"test_frozen_actor", Vector3.ZERO, test_mesh,
		["frozen", "poisoned"], "organic_flesh", "living_actor",
		-6.0, 20.0, 0.4, 0.35, vfx_pool, 0.5
	)
	var shader_ov: Dictionary = frost_present.get("shader_overlays", {}) as Dictionary
	_check(float(shader_ov.get("frost_01", 0.0)) >= 0.75, "Shader overlay drives frost_01 for frozen entity (got %s)" % str(shader_ov))
	_check(float(shader_ov.get("slime_01", 0.0)) >= 0.40, "Shader overlay drives slime_01 for poisoned entity (got %s)" % str(shader_ov))
	_check(float(shader_ov.get("durability_wear_01", 0.0)) >= 0.60, "Shader overlay drives durability_wear_01 from low durability_01 (got %s)" % str(shader_ov))
	var inst_vec: Variant = test_mesh.get_instance_shader_parameter("instance_status_overlay")
	_check(inst_vec is Vector4 and (inst_vec as Vector4).x >= 0.75 and (inst_vec as Vector4).z >= 0.60,
		"MeshInstance3D receives packed instance_status_overlay(frost, slime, wear, heat_glow)")

	# 9. SeedHud Status Badge Strip, Diegetic Screen-Edge Vignette & Zero Monospace Fonts
	var hud: CanvasLayer = SeedHudScript.new()
	hud.name = "TestSeedHud"
	root.add_child(hud)
	await process_frame
	var sample_buffs: Array[Dictionary] = [
		{"id": "burning", "label": "灼烧", "remaining_s": 5.0, "max_duration_s": 8.0, "stacks": 2},
		{"id": "bleeding", "label": "流血", "remaining_s": 4.0, "max_duration_s": 6.0, "stacks": 1},
		{"id": "shocked", "label": "感电", "remaining_s": 3.0, "max_duration_s": 5.0, "stacks": 1},
		{"id": "well_fed", "label": "饱腹", "remaining_s": 120.0, "max_duration_s": 180.0, "stacks": 1},
		{"id": "blade_quenched", "label": "水淬锋芒", "remaining_s": -1.0, "stacks": 1},
	]
	hud.update_environment_and_buffs("凛冬哨站", -8.0, "暴雪", sample_buffs)
	await process_frame
	var strip_st: Dictionary = hud.get_status_strip_state()
	var vig_st: Dictionary = hud.get_status_vignette_state()
	_check(bool(strip_st.get("visible", false)) and int(strip_st.get("badge_count", 0)) == 5,
		"SeedHud status badge strip renders 5 horizontal badges (got %s)" % str(strip_st))
	_check(bool(vig_st.get("visible", false)) and str(vig_st.get("active_status", "")) == "burning" and int(vig_st.get("blur_shader_count", -1)) == 0,
		"SeedHud diegetic screen-edge vignette activates for burning with 0 blur shaders")
	_check(PlayerTheme.audit_fixed_width(hud).is_empty(), "SeedHud has ZERO monospace fonts (CLAUDE.md §7)")
	var empty_buffs: Array[Dictionary] = []
	hud.update_environment_and_buffs("水磨坊", 18.0, "晴朗", empty_buffs)
	await process_frame
	_check(not bool(hud.get_status_strip_state().get("visible", true)), "SeedHud status badge strip hides when empty")
	_check(not bool(hud.get_status_vignette_state().get("visible", true)), "SeedHud vignette hides when no critical status active")

	# 10. Zero ParticleProcessMaterial Audit across entire active test tree
	var particle_hits: Array[String] = []
	_audit_no_particle_process_materials(test_root, particle_hits)
	_check(particle_hits.is_empty(), "ZERO ParticleProcessMaterial / GPUParticles3D / CPUParticles3D (hits=%s)" % str(particle_hits))

	# Clean shutdown & Orphan Leak Check
	registry.shutdown_all()
	if is_instance_valid(vfx_pool):
		vfx_pool.queue_free()
	if is_instance_valid(hud):
		hud.queue_free()
	if is_instance_valid(test_root):
		test_root.queue_free()
	await process_frame
	await process_frame
	await process_frame
	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - orphan_before
	_check(orphan_delta == 0, "Zero orphan node leaks (orphan_delta=%d)" % orphan_delta)

	if _failures.is_empty():
		print("PASS: headless_spine_status_chemistry (statuses=%d, reactions=5, cues=%d, orphan_delta=%d)" % [
			statuses_arr.size(), spawned_total, orphan_delta
		])
		quit(0)
	else:
		print("FAIL: headless_spine_status_chemistry (%d failures)" % _failures.size())
		for f: String in _failures:
			print("  - " + f)
		quit(1)
