extends SceneTree

## Headless End-to-End Integration Suite for WP-AC30:
## Real-World Character v2 Main Entry Hookup (`SeedWorldMain` + `SeedAssetHydrator`
## + `SeedCombatEcologyLoop`).
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/character_world_integration_v2.gd
##
## Covers all 11 mandatory real-world flows:
##  1. New-game character creation (`CharacterCustomizer` / `AppearanceDraftController`)
##  2. Legacy save character restoration via `CharacterSaveAdapter` (incl. fail-closed tamper check)
##  3. Initial NPC resident spawning via `NpcAppearancePresenter` (seeded, diverse, 0 duplicates)
##  4. Transactional equipment equip/unequip + atomic rollback on invalid slots/tags/bodyMask
##  5. Immediate skeleton (20+5+2) & facial expression / Option B eye rebinding after equip
##  6. Mid-combat weapon swap routed through `SeedCombatEcologyLoop` (Motion v2 + hit feedback)
##  7. First-person <-> third-person camera/body visibility switching (0 orphan leaks)
##  8. F5/F9 quick-save & reload round-trip preserving exact Character v2 identity, sliders,
##     equipment, weapon, and canonical digest (plus fe0b5d80 midpoint float stability)
##  9. Zone unload & reload cleanly releasing old NPC meshes/materials & deterministic respawn
## 10. Strict memory / orphan audit (`orphan_delta == 0`, `root_delta == 0`)
## 11. Zero temporary placeholder/box fallback in production runtime

const Wardrobe := preload("res://scripts/seed_wardrobe_runtime.gd")
const WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const SAVE_PATH_MAIN: String = "user://saves/wp_ac30_integration_v2.json"
const SAVE_PATH_TAMPER: String = "user://saves/wp_ac30_tampered_future.json"
const SAVE_PATH_SLIDERS: String = "user://saves/wp_ac30_custom_sliders.json"
const HELM_ID: String = "c7_apex_gear_magmacrown_tyrant"
const HELM_INSTANCE: String = "inst_ac30_magmacrown_helm"
const GREATSWORD_ID: String = "c9_wpn_redbronze_smelt_greatsword"
const GREATSWORD_INSTANCE: String = "inst_ac30_greatsword"
const GOBLIN_ID: String = "wild_goblin_scav_01"

var _passed: int = 0
var _failed: int = 0
var _failures: Array[String] = []


func _check(cond: bool, label: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		var msg: String = label if detail.is_empty() else "%s (%s)" % [label, detail]
		_failures.append(msg)
		push_error("[FAIL] %s" % msg)


func _cleanup_file(path: String) -> void:
	var abs_p: String = ProjectSettings.globalize_path(path)
	if FileAccess.file_exists(abs_p):
		DirAccess.remove_absolute(abs_p)


func _build_legacy_v05_save() -> Dictionary:
	var payload: Dictionary = {
		"legacy_version": "0.5",
		"schema_version": 1,
		"world_seed": "freeport_ac30_seed_2026",
		"selected_character_id": "char_cinder",
		"world_day": 7,
		"world_minutes": 640.0,
		"quests": {"harbor_charter": "completed"},
		"inventory": {"gold": 520, "iron_ingots": 6},
		"player": {"pos": [12.5, 4.0, -18.0], "hp": 94.0, "max_hp": 100.0},
		"wardrobe_sync_state": {
			"schema_version": 1,
			"equipped_slots": {
				"torso": "c3_ms_garment_suncrest_chancellor_surcoat",
				"cloak": "morningstar_heraldic_halfcape",
				"bracer": "artisan_stitched_leather_bracers",
				"glove": "ranger_half_finger_gloves",
			},
			"glove_style": "half_finger",
			"environmental_wetness": 0.1,
		},
		"npcs": [
			{
				"npc_id": "npc_blacksmith_bren",
				"race_id": "race_shield_dwarf",
				"culture_id": "copperanvil",
				"role": "blacksmith",
				"district_id": "hydro_mill",
				"is_named_npc": true,
				"preserve_story_equipment": true,
				"story_override": {
					"race_id": "c2_rc_race_copperanvil_shield_dwarf",
					"hairstyle_id": "c6_rc_hair_twin_braids",
				},
				"equipped_slots": {
					"torso": "c3_ca_garment_runesmith_leather_apron_coat",
				},
			},
			{
				"npc_id": "npc_guard_harbor_01",
				"race_id": "race_ironthorn_half_orc",
				"culture_id": "freeport",
				"role": "town_guard",
				"district_id": "harbor_quay",
				"is_named_npc": false,
				"equipped_slots": {
					"torso": "c3_ms_garment_suncrest_chancellor_surcoat",
					"head": "c6_rc_hair_twin_braids",
					"waist": "legacy_mystery_trinket_ac30",
				},
			},
			# Intentional duplicate NPC entry to verify deduplication
			{
				"npc_id": "npc_guard_harbor_01",
				"race_id": "race_ironthorn_half_orc",
				"culture_id": "freeport",
				"role": "town_guard",
				"district_id": "harbor_quay",
				"is_named_npc": false,
				"equipped_slots": {
					"torso": "royal_morningstar_surcoat",
				},
			},
		],
	}
	payload["payload_sha256"] = CharacterSaveAdapter.compute_legacy_payload_digest(payload)
	return payload


func _initialize() -> void:
	call_deferred("_run_suite")


func _run_suite() -> void:
	print("=== WP-AC30 Real-World Character v2 End-to-End Integration Suite ===")
	_cleanup_file(SAVE_PATH_MAIN)
	_cleanup_file(SAVE_PATH_TAMPER)
	_cleanup_file(SAVE_PATH_SLIDERS)

	var base_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var base_root_children: int = root.get_child_count()

	var packed: PackedScene = ResourceLoader.load(WORLD_SCENE_PATH) as PackedScene
	_check(packed != null, "Load res://scenes/seed_world_main.tscn")
	if packed == null:
		_finish_and_quit()
		return

	var world: SeedWorldMain = packed.instantiate() as SeedWorldMain
	_check(world != null, "Instantiate SeedWorldMain")
	if world == null:
		_finish_and_quit()
		return

	world.configure_launch({
		"quality_tier": "High",
		"world_seed": 20261230,
		"selected_character_id": "race_morningstar_human",
		"save_path": SAVE_PATH_MAIN,
	})
	root.add_child(world)
	await process_frame
	await process_frame

	# =========================================================================
	# Flow 3: Initial NPC Resident Spawning via NpcAppearancePresenter
	# =========================================================================
	var npc_sum: Dictionary = world.get_npc_character_v2_summary()
	_check(int(npc_sum.get("npc_count", 0)) >= 7, "Flow 3: Initial NPC count >= 7", "got=%d" % int(npc_sum.get("npc_count", 0)))
	_check(int(npc_sum.get("outfitted_count", 0)) == int(npc_sum.get("npc_count", 0)), "Flow 3: All initial NPCs outfitted by NpcAppearancePresenter")
	_check(int(npc_sum.get("duplicate_npc_count", -1)) == 0, "Flow 3: Zero duplicate NPC spawns on boot")
	_check(int(npc_sum.get("presenter_world_seed", 0)) == 20261230, "Flow 3: NpcAppearancePresenter seeded with authoritative world_seed", "got=%d" % int(npc_sum.get("presenter_world_seed", 0)))
	_check(int(npc_sum.get("unique_race_count", 0)) >= 4, "Flow 3: Seeded multi-race NPC diversity >= 4", "got=%d" % int(npc_sum.get("unique_race_count", 0)))
	_check(int(npc_sum.get("unique_visual_signature_count", 0)) == int(npc_sum.get("npc_count", 0)), "Flow 3: Every initial NPC has distinct deterministic visual signature")

	var presenter: NpcAppearancePresenter = world.get_npc_appearance_presenter()
	_check(presenter != null, "Flow 3: Live NpcAppearancePresenter accessible from SeedWorldMain")

	# =========================================================================
	# Flow 11 (Early Boot Check): No Temporary Placeholder / Box Fallback
	# =========================================================================
	var prod_audit: Dictionary = world.get_character_v2_production_audit()
	_check(bool(prod_audit.get("ok", false)), "Flow 11: Production Character v2 audit passes clean on boot", str(prod_audit))
	_check(bool(prod_audit.get("production_strict_character_assets", false)), "Flow 11: Hydrator production strict mode enabled")
	_check(not bool(prod_audit.get("hero_has_temp_fallback", true)), "Flow 11: Hero has zero temp fallback or BoxMesh", str(prod_audit.get("hero_findings", [])))
	_check(int(prod_audit.get("npc_temp_fallback_count", -1)) == 0, "Flow 11: Zero NPCs have temp fallback or BoxMesh", str(prod_audit.get("npc_findings", [])))
	_check(int(prod_audit.get("box_mesh_count", -1)) == 0, "Flow 11: Zero BoxMesh placeholders across hero & NPCs")
	_check(int(prod_audit.get("capsule_mesh_count", -1)) == 0, "Flow 11: Zero CapsuleMesh placeholders across hero & NPCs")
	_check(int(prod_audit.get("sphere_mesh_count", -1)) == 0, "Flow 11: Zero SphereMesh placeholders across hero & NPCs")
	_check(int(prod_audit.get("fallback_rig_count", -1)) == 0, "Flow 11: Zero FallbackVoxelRig nodes across hero & NPCs")

	# Direct hydrator strict rejection & formal GLB hydration checks
	var hyd: SeedAssetHydrator = world.get("_hydrator") as SeedAssetHydrator
	_check(hyd != null, "Flow 11: Live SeedAssetHydrator bound on SeedWorldMain")
	if hyd != null:
		var pre_strict_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
		var missing_res: Dictionary = hyd.hydrate_character_v2_part("nonexistent_ac30_formal_part")
		_check(not bool(missing_res.get("ok", true)), "Flow 11: Strict Character v2 hydrator refuses missing formal asset")
		_check(bool(missing_res.get("strict_rejected", false)), "Flow 11: Missing formal asset sets strict_rejected=true")
		_check(not bool(missing_res.get("used_temp_fallback", true)), "Flow 11: Missing formal asset never creates temp fallback")
		_check(missing_res.get("node", null) == null, "Flow 11: Rejected strict asset returns null node")
		_check(int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) == pre_strict_orphans, "Flow 11: Strict rejection leaks 0 orphan nodes")

		var formal_res: Dictionary = hyd.hydrate_character_v2_part("c9_wpn_dawn_giltridge_longsword")
		_check(bool(formal_res.get("ok", false)), "Flow 11: Real formal GLB hydrates cleanly via hydrate_character_v2_part")
		_check(not bool(formal_res.get("used_temp_fallback", true)), "Flow 11: Formal GLB has used_temp_fallback=false")
		var formal_node: Node = formal_res.get("node", null) as Node
		_check(formal_node != null, "Flow 11: Formal GLB returned live Node3D")
		var rel_res: Dictionary = hyd.release_hydrated_hierarchy(formal_node)
		_check(bool(rel_res.get("ok", false)) and int(rel_res.get("freed_nodes", 0)) > 0, "Flow 11: release_hydrated_hierarchy freed formal GLB nodes cleanly")
		_check(int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) == pre_strict_orphans, "Flow 11: Formal GLB hydrate+release leaks 0 orphans")

	# =========================================================================
	# Flow 1: New-Game Character Creation (Customizer Cancel vs Confirm)
	# =========================================================================
	var pre_custom_recipe: Dictionary = world.get_player_appearance_recipe_v2()
	var cancel_out: Dictionary = world.create_new_game_character_via_customizer({
		"race_id": "c2_rc_race_copperanvil_shield_dwarf",
		"hairstyle_id": "c6_rc_hair_high_ponytail",
		"skin_color": "#7b4b31",
	}, false)
	_check(bool(cancel_out.get("ok", false)) and not bool(cancel_out.get("committed", true)), "Flow 1: CharacterCustomizer cancel flow succeeds cleanly")
	_check(
		str(world.get_player_appearance_recipe_v2().get("hairstyleId", "")) == str(pre_custom_recipe.get("hairstyleId", "")),
		"Flow 1: Cancelled customizer draft does NOT mutate live hero appearance"
	)

	var confirm_out: Dictionary = world.create_new_game_character_via_customizer({
		"race_id": "c2_rc_race_copperanvil_shield_dwarf",
		"height_scale": 1.07,
		"body_morphs": {
			"shoulderPermille": 1140,
			"waistPermille": 1120,
			"hipPermille": 1080,
			"musclePermille": 1160,
		},
		"hairstyle_id": "c6_rc_hair_twin_braids",
		"skin_color": "#c99368",
		"hair_color": "#563725",
		"eye_iris_color": "#b36b24",
	}, true)
	_check(bool(confirm_out.get("ok", false)) and bool(confirm_out.get("committed", false)), "Flow 1: CharacterCustomizer confirm flow commits new-game hero", str(confirm_out))
	var live_recipe: Dictionary = world.get_player_appearance_recipe_v2()
	_check(str(live_recipe.get("raceId", "")) == "c2_rc_race_copperanvil_shield_dwarf", "Flow 1: Committed raceId applied to live hero")
	_check(str(live_recipe.get("hairstyleId", "")) == "c6_rc_hair_twin_braids", "Flow 1: Committed hairstyleId applied to live hero")
	_check(str(live_recipe.get("skinToneHex", "")).to_lower() == "#c99368", "Flow 1: Committed skinToneHex applied to live hero")
	_check(str(live_recipe.get("hairColorHex", "")).to_lower() == "#563725", "Flow 1: Committed hairColorHex applied to live hero")
	_check(str(live_recipe.get("eyeIrisHex", "")).to_lower() == "#b36b24", "Flow 1: Committed eyeIrisHex applied to live hero")
	var live_bp: Dictionary = live_recipe.get("bodyProfile", {}) as Dictionary
	_check(int(live_bp.get("heightPermille", 0)) == 1070, "Flow 1: Committed heightPermille slider applied", "got=%d" % int(live_bp.get("heightPermille", 0)))
	_check(int(live_bp.get("shoulderPermille", 0)) == 1140, "Flow 1: Committed shoulderPermille slider applied")

	var hero_rig: AvatarRig = world.get_hero_avatar_rig_v2()
	_check(hero_rig != null and hero_rig.get_saved_hairstyle_id() == "c6_rc_hair_twin_braids", "Flow 1: AvatarRig saved_hairstyle_id synchronized")

	var replicator: CharacterReplicationController = world.get_character_replicator()
	var pub_pkt: Dictionary = replicator.build_full_snapshot_packet(2)
	var leak_audit: Dictionary = CharacterReplicationController.audit_packet_for_private_leaks(pub_pkt)
	_check(bool(pub_pkt.get("ok", false)) and bool(leak_audit.get("ok", false)), "Flow 1: Replicated Character v2 public packet has 0 private inventory leaks", str(leak_audit))

	# =========================================================================
	# Flow 2: Legacy Save Character Restoration via CharacterSaveAdapter
	# =========================================================================
	var legacy_v05: Dictionary = _build_legacy_v05_save()
	var bad_legacy: Dictionary = legacy_v05.duplicate(true)
	bad_legacy["world_day"] = 999
	var bad_leg_res: Dictionary = world.restore_legacy_character_save(bad_legacy, "tampered_legacy")
	_check(not bool(bad_leg_res.get("ok", true)) and bool(bad_leg_res.get("rolled_back", false)), "Flow 2: Tampered legacy save rejected fail-closed")
	_check(str(world.get_player_appearance_recipe_v2().get("raceId", "")) == "c2_rc_race_copperanvil_shield_dwarf", "Flow 2: Live hero unchanged after rejected tampered legacy save")

	var leg_res: Dictionary = world.restore_legacy_character_save(legacy_v05, "legacy_v05_restore")
	_check(bool(leg_res.get("ok", false)), "Flow 2: Valid legacy v0.5 save restores cleanly via CharacterSaveAdapter", str(leg_res))
	_check(bool(leg_res.get("migrated_from_legacy", false)), "Flow 2: Legacy restore flagged migrated_from_legacy=true")
	_check(int(leg_res.get("duplicate_npc_count", -1)) == 0, "Flow 2: Legacy restore produces 0 duplicate NPCs")
	_check(int(leg_res.get("replaced_chancellor_count", 0)) >= 2, "Flow 2: Uncontextualized chancellor surcoats replaced", "got=%d" % int(leg_res.get("replaced_chancellor_count", 0)))
	_check(int(leg_res.get("preserved_named_npc_count", 0)) >= 1, "Flow 2: Named NPC story pins preserved")
	_check(int(leg_res.get("missing_asset_gap_count", 0)) >= 1, "Flow 2: Unrecognized legacy item preserved as RecoverableAssetGap")
	_check(str(world.get_player_appearance_recipe_v2().get("raceId", "")) == "c2_rc_race_morningstar_human", "Flow 2: Legacy char_cinder normalized to c2_rc_race_morningstar_human")

	# =========================================================================
	# Flow 4: Transactional Equipment Equip/Unequip + Atomic Rollback
	# =========================================================================
	# Re-commit a custom hairstyle so we also verify hair coexistence across hat equip/unequip
	world.apply_player_appearance_recipe_v2({
		"raceId": "c2_rc_race_morningstar_human",
		"hairstyleId": "c6_rc_hair_twin_braids",
		"skinToneHex": "#d2966e",
		"hairColorHex": "#3b2314",
		"eyeIrisHex": "#2e6d8a",
		"bodyProfile": {
			"profileId": "body_standard",
			"archetype": "standard",
			"heightPermille": 1035,
			"shoulderPermille": 1050,
			"waistPermille": 980,
			"hipPermille": 1000,
			"musclePermille": 1060,
		},
	})
	var hero_asm: CharacterAssembler = world.get_hero_assembler_v2()
	_check(hero_asm != null, "Flow 4: Live hero CharacterAssembler v2 available")

	var eq_torso: Dictionary = world.equip_player_garment_v2({
		"item_instance_id": "inst_ac30_tunic_l2",
		"item_id": "c2_ward_upper_emerald_starweave_tunic",
		"host_slot": "upper_outfit",
		"mount_slots": ["outer_top"],
		"layer": 2,
		"body_mask": ["TORSO_UPPER"],
		"item_tags": ["cloth", "formal_v2"],
		"palette_overrides": {"cloth_primary": "#265842"},
	})
	_check(bool(eq_torso.get("ok", false)), "Flow 4: Valid L2 torso garment mounts transactionally", str(eq_torso))
	_check(hero_asm.get_masked_zone_refcount("TORSO_UPPER") == 1, "Flow 4: TORSO_UPPER bodyMask refcount incremented to 1")

	var eq_hat: Dictionary = world.equip_player_garment_v2({
		"item_instance_id": "inst_ac30_hat_l2",
		"item_id": "steppe_fur_felt_hat",
		"host_slot": "headwear_hat",
		"mount_slots": ["hat"],
		"layer": 2,
		"body_mask": [],
		"hair_coexistence": {"mode": "under_hat", "hidden_regions": ["scalp_crown"]},
	})
	_check(bool(eq_hat.get("ok", false)), "Flow 4: Valid L2 hat mounts with non-destructive hair coexistence", str(eq_hat))
	var hair_after_hat: Dictionary = hero_asm.get_hair_coexistence_state()
	_check(str(hair_after_hat.get("saved_hairstyle_id", "")) == "c6_rc_hair_twin_braids", "Flow 4: Hat equip preserves saved_hairstyle_id")
	_check(str(hair_after_hat.get("render_variant", "")) == "hair.under_hat", "Flow 4: Hat equip switches render variant to hair.under_hat", str(hair_after_hat))

	var rev_before_bad: int = hero_asm.get_revision()
	var mounted_before_bad: int = hero_asm.get_mounted_records().size()
	var orphans_before_bad: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# 4a. Reject protected bodyMask region HEAD
	var bad_head: Dictionary = world.equip_player_garment_v2({
		"item_instance_id": "inst_illegal_head_mask",
		"item_id": "illegal_mask_helm",
		"host_slot": "headwear_hat",
		"mount_slots": ["helmet"],
		"layer": 3,
		"body_mask": ["HEAD"],
	})
	_check(not bool(bad_head.get("ok", true)) and bool(bad_head.get("rolled_back", false)), "Flow 4: Protected HEAD bodyMask rejected with atomic rollback")

	# 4b. Reject incompatible host_slot -> mount_slots
	var bad_slot: Dictionary = world.equip_player_garment_v2({
		"item_instance_id": "inst_illegal_slot",
		"item_id": "cape_on_boots",
		"host_slot": "footwear_shoes",
		"mount_slots": ["cape"],
		"layer": 4,
		"body_mask": [],
	})
	_check(not bool(bad_slot.get("ok", true)) and bool(bad_slot.get("rolled_back", false)), "Flow 4: Incompatible hostSlot/mountSlot rejected with atomic rollback")

	# 4c. Reject forbidden garment tag
	var bad_tag: Dictionary = world.equip_player_garment_v2({
		"item_instance_id": "inst_cursed_tag",
		"item_id": "cursed_cloak",
		"host_slot": "cloak_backpiece",
		"mount_slots": ["cape"],
		"layer": 4,
		"item_tags": ["cursed"],
		"forbidden_tags": ["cursed"],
	})
	_check(not bool(bad_tag.get("ok", true)) and bool(bad_tag.get("rolled_back", false)), "Flow 4: Forbidden tag rejected with atomic rollback")

	# 4d. Simulated 2PC commit abort rollback
	var bad_abort: Dictionary = world.equip_player_garment_v2({
		"item_instance_id": "inst_aborted_cape",
		"item_id": "c2_ward_cloak_morningstar_heraldic_halfcape",
		"host_slot": "cloak_backpiece",
		"mount_slots": ["cape"],
		"layer": 4,
		"simulate_commit_abort": true,
	})
	_check(not bool(bad_abort.get("ok", true)) and bool(bad_abort.get("rolled_back", false)), "Flow 4: 2PC abort rolls back cleanly")

	_check(hero_asm.get_revision() == rev_before_bad, "Flow 4: Revision unchanged after all 4 rolled-back transactions")
	_check(hero_asm.get_mounted_records().size() == mounted_before_bad, "Flow 4: Mounted item count unchanged after rollbacks")
	_check(int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) == orphans_before_bad, "Flow 4: Zero orphan nodes leaked across rolled-back transactions")

	# Unequip hat & verify hair returns to hair.default while saved_hairstyle_id remains intact
	var un_hat: Dictionary = world.unequip_player_garment_v2("inst_ac30_hat_l2")
	_check(bool(un_hat.get("ok", false)), "Flow 4: Unequip hat succeeds cleanly")
	var hair_after_unhat: Dictionary = hero_asm.get_hair_coexistence_state()
	_check(str(hair_after_unhat.get("render_variant", "")) == "hair.default", "Flow 4: Unequip hat restores hair.default", str(hair_after_unhat))
	_check(str(hair_after_unhat.get("saved_hairstyle_id", "")) == "c6_rc_hair_twin_braids", "Flow 4: saved_hairstyle_id preserved after hat unequip")

	# Unequip torso & verify TORSO_UPPER refcount returns to 0
	var un_torso: Dictionary = world.unequip_player_garment_v2("inst_ac30_tunic_l2")
	_check(bool(un_torso.get("ok", false)), "Flow 4: Unequip torso succeeds cleanly")
	_check(hero_asm.get_masked_zone_refcount("TORSO_UPPER") == 0, "Flow 4: TORSO_UPPER bodyMask refcount returned to 0")

	# =========================================================================
	# Flow 5: Immediate Skeleton & Facial Expression Rebinding After Equip
	# =========================================================================
	var custom_recipe: Dictionary = world.get_player_appearance_recipe_v2()
	var race_id: String = custom_recipe["raceId"]
	var default_recipe: Dictionary = AppearanceDraftController.new().build_default_recipe_for_race(race_id)
	var default_shape: Dictionary = {"bodyProfile": default_recipe["bodyProfile"], "heightCm": default_recipe["heightCm"]}
	var fit_body_result: Dictionary = world.apply_player_appearance_recipe_v2(default_shape)
	_check(bool(fit_body_result.get("ok", false)), "Flow 5: Registered default body applied before fitting armor", str(fit_body_result))
	var fitted_recipe: Dictionary = world.get_player_appearance_recipe_v2()
	var fit_body: Dictionary = fitted_recipe["bodyProfile"].duplicate(true)
	fit_body["heightScale"] = fitted_recipe["heightScale"]

	var cuirass_id: String = "c4_ms_garment_tourney_champion_plate_cuirass"
	var cuirass_fit: Dictionary = Wardrobe.make_mount_plan(race_id, cuirass_id, "inst_ac30_unverified_cuirass", "upper_outfit", {}, fit_body)
	_check(not bool(cuirass_fit.get("ok", true)) and cuirass_fit.get("reason") == "neutral_body_intersection" and not cuirass_fit.has("plan"),
		"Flow 5: Unfitted L3 cuirass cannot produce a mount plan", str(cuirass_fit))
	var armor_revision: int = hero_asm.get_revision()
	var refused_cuirass: Dictionary = world.equip_player_garment_v2({
		"item_instance_id": "inst_ac30_unverified_cuirass",
		"item_id": cuirass_id,
		"host_slot": "upper_outfit",
		"mount_slots": ["armor_chest"],
		"layer": 3,
		"strict_missing_resource": true,
	})
	_check(not bool(refused_cuirass.get("ok", true)) and bool(refused_cuirass.get("rolled_back", false))
		and refused_cuirass.get("error") == "missing_wardrobe_fit_plan" and hero_asm.get_revision() == armor_revision,
		"Flow 5: Direct equip of the unverified cuirass rolls back", str(refused_cuirass))

	var helm_fit: Dictionary = Wardrobe.make_mount_plan(race_id, HELM_ID, HELM_INSTANCE, "headwear_hat", {}, fit_body)
	_check(bool(helm_fit.get("ok", false)) and int(helm_fit.get("layer", 0)) == 3,
		"Flow 5: Baked L3 armor helm fits the live body", str(helm_fit))
	var eq_armor: Dictionary = world.equip_player_garment_v2(helm_fit.get("plan", {}))
	_check(bool(eq_armor.get("ok", false)), "Flow 5: L3 armor helm equips cleanly", str(eq_armor))
	var post_eq_rebind: Dictionary = eq_armor.get("rebind", {}) as Dictionary
	_check(bool(post_eq_rebind.get("ok", false)), "Flow 5: Immediate post-equip skeleton & expression rebind succeeds", str(post_eq_rebind))
	_check(int(post_eq_rebind.get("bone_count", 0)) >= 27, "Flow 5: 20+5+2 (>=27) skeleton bones intact after equip", "got=%d" % int(post_eq_rebind.get("bone_count", 0)))
	_check(bool(post_eq_rebind.get("has_facial_bones", false)), "Flow 5: 5 facial bones intact after equip")
	_check(bool(post_eq_rebind.get("has_split_skirt_bones", false)), "Flow 5: 2 split-skirt bones intact after equip")
	_check(bool(post_eq_rebind.get("pivots_intact", false)), "Flow 5: Protected biomechanical pivots intact after equip")
	_check(bool(post_eq_rebind.get("motion_v2_bound", false)), "Flow 5: Motion v2 animator bound after equip")

	var roar_rebind: Dictionary = world.rebind_player_rig_and_expression("roar", "hostile", 0.35)
	_check(bool(roar_rebind.get("ok", false)), "Flow 5: Hostile roar facial expression rebind succeeds")
	_check(float(roar_rebind.get("jaw_open_rad", 0.0)) > 0.10, "Flow 5: Roar opens jaw channel > 0.10 rad", "got=%.3f" % float(roar_rebind.get("jaw_open_rad", 0.0)))
	_check(int(roar_rebind.get("eye_materials_updated", 0)) >= 1, "Flow 5: Option B eye ShaderMaterials updated on expression rebind", "got=%d" % int(roar_rebind.get("eye_materials_updated", 0)))

	var sleep_rebind: Dictionary = world.rebind_player_rig_and_expression("sleeping", "blink", 0.50)
	_check(int(sleep_rebind.get("shutter_step", -1)) == 4, "Flow 5: Sleeping expression closes flush eyelid shutter (step 4)")
	_check(float(sleep_rebind.get("jaw_open_rad", 1.0)) == 0.0, "Flow 5: Sleeping expression enforces strict oral closure (jaw=0)")

	# =========================================================================
	# Flow 6: Mid-Combat Weapon Swap Routed Through SeedCombatEcologyLoop
	# =========================================================================
	var combat: SeedCombatEcologyLoop = world.get_combat_ecology_loop() as SeedCombatEcologyLoop
	var sword: Dictionary = world.swap_combat_weapon({
		"item_id": "c9_wpn_dawn_giltridge_longsword",
		"instance_id": "inst_ac30_longsword",
	})
	_check(bool(sword.get("ok", false)), "Flow 6: Armory longsword equips as the opening weapon", str(sword))
	world.select_hotbar_slot(1)

	var atk_sword: Dictionary = world.trigger_primary_action()
	_check(bool(atk_sword.get("ok", false)), "Flow 6: Initial 1h_sword primary combat attack succeeds", str(atk_sword))
	_check(str(atk_sword.get("combat_set_id", "")) == "1h_sword", "Flow 6: Initial combat attack routes 1h_sword motion set")

	# Reject unknown weapon class fail-closed
	var bad_swap: Dictionary = world.swap_combat_weapon({"item_id": "invalid_banana_prop", "weapon_class": "nonexistent_weapon_class"})
	_check(not bool(bad_swap.get("ok", true)), "Flow 6: Invalid weapon class mid-combat swap rejected fail-closed")

	# Swap mid-combat to 2h_hammer (real formal warhammer asset ID)
	var swap_ham: Dictionary = world.swap_combat_weapon({
		"item_id": "c2_wep_copperanvil_runic_warhammer",
		"instance_id": "inst_ac30_warhammer",
		"weapon_class": "2h_hammer",
	})
	_check(bool(swap_ham.get("ok", false)), "Flow 6: Mid-combat swap to 2h_hammer succeeds", str(swap_ham))
	_check(str(swap_ham.get("combat_set_id", "")) == "2h_hammer", "Flow 6: Active combat_set_id switched to 2h_hammer")
	_check(bool(swap_ham.get("motion_v2_applied", false)), "Flow 6: AvatarRig Motion v2 2h_hammer combat set applied immediately")
	_check(bool(swap_ham.get("rig_pivots_intact", false)), "Flow 6: Rig pivots intact after mid-combat weapon swap")

	# Step the catalog weapon recovery and aim at the living ecology target.
	if is_instance_valid(combat):
		for _step: int in 3:
			combat.step_weapon_actions(0.10)
	var ecology: SeedNpcEcologyRuntime = world.get("_npc_ecology") as SeedNpcEcologyRuntime
	var goblin: Dictionary = ecology.get_creature_by_id(GOBLIN_ID) if is_instance_valid(ecology) else {}
	var target: Variant = goblin.get("node")
	var aimed: bool = false
	if is_instance_valid(target) and target is Node3D:
		world.player.global_position = target.global_position + Vector3(0.0, 0.0, 2.2)
		world.player.set_camera_orbit(0.0, -4.0, 0.0)
		aimed = world.player.set_lock_on_target(GOBLIN_ID, target)
	_check(aimed, "Flow 6: Lock on to the live wild_goblin_scav_01 before the hammer attack")
	var target_before: Dictionary = combat.get_unit_state(GOBLIN_ID) if is_instance_valid(combat) else {}
	var atk_ham: Dictionary = world.trigger_primary_action()
	_check(bool(atk_ham.get("ok", false)), "Flow 6: Post-swap 2h_hammer combat attack succeeds", str(atk_ham))
	_check(str(atk_ham.get("combat_set_id", "")) == "2h_hammer", "Flow 6: Combat loop dispatches 2h_hammer profile & hit feedback", str(atk_ham.get("combat_set_id", "")))
	_check(float(atk_ham.get("weapon_damage_mult", 0.0)) > 1.30, "Flow 6: 2h_hammer damage multiplier applied in SeedCombatEcologyLoop", str(atk_ham))
	var hits: Array = atk_ham.get("hits", [])
	var named_hit: bool = hits.any(func(hit: Dictionary) -> bool: return hit.get("creature_id") == GOBLIN_ID and float(hit.get("damage", 0.0)) > 0.0)
	var target_after: Dictionary = combat.get_unit_state(GOBLIN_ID) if is_instance_valid(combat) else {}
	_check(int(atk_ham.get("hit_count", 0)) >= 1 and named_hit
		and float(target_after.get("hp", INF)) < float(target_before.get("hp", 0.0)),
		"Flow 6: Swapped 2h_hammer damages wild_goblin_scav_01", str(atk_ham))
	world.release_combat_lock()

	# Swap mid-combat to 2h_greatsword before F5 save test
	var swap_gs: Dictionary = world.swap_combat_weapon({
		"item_id": GREATSWORD_ID,
		"instance_id": GREATSWORD_INSTANCE,
	})
	_check(bool(swap_gs.get("ok", false)) and str(swap_gs.get("combat_set_id", "")) == "2h_greatsword", "Flow 6: Second mid-combat swap to 2h_greatsword succeeds", str(swap_gs))

	# =========================================================================
	# Flow 7: First-Person <-> Third-Person Camera / Body Visibility Switching
	# =========================================================================
	var orphans_before_fp_tp: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var vis_fp0: Dictionary = world.set_camera_perspective_v2(true)
	_check(bool(vis_fp0.get("is_first_person", false)), "Flow 7: 1P mode active")
	_check(bool(vis_fp0.get("fp_viewmodel_visible", false)), "Flow 7: 1P sculpted hands/viewmodel visible in 1P")
	_check(int(vis_fp0.get("rig_v2_shadows_only_count", 0)) > 0 and int(vis_fp0.get("rig_v2_cast_on_count", -1)) == 0, "Flow 7: 3P Character v2 rig set to SHADOWS_ONLY in 1P", str(vis_fp0))

	var vis_tp: Dictionary = world.set_camera_perspective_v2(false)
	_check(not bool(vis_tp.get("is_first_person", true)), "Flow 7: Switched cleanly to 3P")
	_check(not bool(vis_tp.get("fp_viewmodel_visible", true)), "Flow 7: 1P viewmodel hidden in 3P")
	_check(bool(vis_tp.get("tp_avatar_visible", false)), "Flow 7: 3P AvatarVisual visible in 3P")
	_check(int(vis_tp.get("rig_v2_cast_on_count", 0)) > 0 and int(vis_tp.get("rig_v2_shadows_only_count", -1)) == 0, "Flow 7: 3P Character v2 rig cast_shadow=ON in 3P", str(vis_tp))

	var vis_fp1: Dictionary = world.toggle_camera_perspective_v2()
	_check(bool(vis_fp1.get("is_first_person", false)) and bool(vis_fp1.get("fp_viewmodel_visible", false)), "Flow 7: Toggle back to 1P restores FP viewmodel")
	_check(int(vis_fp1.get("rig_v2_shadows_only_count", 0)) > 0 and int(vis_fp1.get("rig_v2_cast_on_count", -1)) == 0, "Flow 7: Toggle back to 1P restores 3P SHADOWS_ONLY")
	_check(int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) == orphans_before_fp_tp, "Flow 7: FP<->TP switching leaks 0 orphan nodes")

	# =========================================================================
	# Flow 8: F5/F9 Quick-Save & Reload Round-Trip (Canonical Digest + fe0b5d80)
	# =========================================================================
	world.rebind_player_rig_and_expression("happy", "normal", 0.25)
	# Inject tricky IEEE-754 half-microunit midpoint coordinate to stress fe0b5d80 fix!
	world.player.global_position = Vector3(-324.1234565, 34.5000005, -468.8765435)
	world.set_camera_perspective_v2(false)

	var expected_recipe: Dictionary = world.get_player_appearance_recipe_v2()
	var save_res: Dictionary = world.quick_save(SAVE_PATH_MAIN)
	_check(bool(save_res.get("ok", false)), "Flow 8: F5 quick_save succeeds with Character v2 payload", str(save_res))
	var saved_payload_sha: String = str(save_res.get("payload_sha256", ""))
	var saved_char_sha: String = str(save_res.get("character_digest_sha256", ""))
	_check(saved_payload_sha.length() == 64, "Flow 8: Canonical payload_sha256 is 64-char SHA-256")
	_check(saved_char_sha.length() == 64, "Flow 8: Canonical character_digest_sha256 is 64-char SHA-256")

	# Write tampered future-schema copy (character_schema_version = 99) and prove fail-closed rollback
	var raw_saved: String = FileAccess.get_file_as_string(SAVE_PATH_MAIN)
	var parsed_saved: Dictionary = JSON.parse_string(raw_saved) as Dictionary
	var future_copy: Dictionary = parsed_saved.duplicate(true)
	(future_copy["character_v2_state"] as Dictionary)["character_schema_version"] = 99
	# Recompute envelope payload_sha256 so the character_v2_state validator itself must catch v99!
	future_copy["payload_sha256"] = world._compute_canonical_save_digest(future_copy)
	var tf: FileAccess = FileAccess.open(SAVE_PATH_TAMPER, FileAccess.WRITE)
	if tf != null:
		tf.store_string(JSON.stringify(future_copy))
		tf.close()
	var future_load: Dictionary = world.quick_load(SAVE_PATH_TAMPER)
	_check(not bool(future_load.get("ok", true)) and bool(future_load.get("rolled_back", false)), "Flow 8: Future character_schema_version=99 save rejected fail-closed")

	# Mutate live state heavily before F9 quick_load
	var unequipped: Dictionary = world.unequip_player_garment_v2(HELM_INSTANCE)
	_check(bool(unequipped.get("ok", false)) and not world.get_hero_assembler_v2().get_mounted_records().has(HELM_INSTANCE),
		"Flow 8: L3 armor removed from the live character before loading", str(unequipped))
	var mutated: Dictionary = world.apply_player_appearance_recipe_v2({
		"hairstyleId": "c6_rc_hair_wolftail_shag",
		"skinToneHex": "#8a5a3a",
		"bodyProfile": {"profileId": "body_standard", "archetype": "standard", "heightPermille": 920, "shoulderPermille": 880, "waistPermille": 900, "hipPermille": 900, "musclePermille": 880},
	})
	_check(bool(mutated.get("ok", false)), "Flow 8: Live appearance changes before loading", str(mutated))
	var dagger: Dictionary = world.swap_combat_weapon({"item_id": "c9_wpn_nightstalk_raven_twindaggers"})
	_check(bool(dagger.get("ok", false)) and dagger.get("combat_set_id") == "dagger_dual", "Flow 8: Dagger set replaces the saved greatsword before loading", str(dagger))
	world.set_camera_perspective_v2(true)

	var load_res: Dictionary = world.quick_load(SAVE_PATH_MAIN)
	_check(bool(load_res.get("ok", false)), "Flow 8: F9 quick_load succeeds (fe0b5d80 midpoint float digest intact!)", str(load_res))
	_check(int(load_res.get("divergence", -1)) == 0, "Flow 8: F5/F9 sim_tick divergence == 0")
	_check(bool(load_res.get("mill_digest_match", false)), "Flow 8: F5/F9 hydro-mill digest match == true")
	_check(bool(load_res.get("character_digest_match", false)), "Flow 8: F5/F9 Character v2 digest match == true", "saved=%s post=%s" % [saved_char_sha, str(load_res.get("character_digest_sha256", ""))])
	_check(int(load_res.get("duplicate_npc_count", -1)) == 0, "Flow 8: F5/F9 reload spawns 0 duplicate NPCs")

	var restored_recipe: Dictionary = world.get_player_appearance_recipe_v2()
	_check(restored_recipe.get("raceId") == expected_recipe.get("raceId"), "Flow 8: Exact raceId restored")
	_check(str(restored_recipe.get("hairstyleId", "")) == str(expected_recipe.get("hairstyleId", "")), "Flow 8: Exact hairstyleId restored")
	_check(str(restored_recipe.get("skinToneHex", "")) == str(expected_recipe.get("skinToneHex", "")), "Flow 8: Exact skinToneHex restored")
	_check(restored_recipe.get("bodyProfile") == fitted_recipe.get("bodyProfile") and restored_recipe.get("heightScale") == fitted_recipe.get("heightScale"),
		"Flow 8: Exact body fitted to the saved L3 armor restored")
	var restored_assembler: CharacterAssembler = world.get_hero_assembler_v2()
	var restored_helm: Dictionary = restored_assembler.get_mounted_records().get(HELM_INSTANCE, {})
	var restored_mount: Dictionary = restored_assembler.get_wearable_fitter().get_v2_mount_record(HELM_INSTANCE)
	_check(restored_helm.get("item_id") == HELM_ID and restored_helm.get("item_instance_id") == HELM_INSTANCE
		and int(restored_helm.get("layer", 0)) == 3 and restored_helm.get("host_slot") == "headwear_hat"
		and restored_helm.get("mount_slots") == ["hat"] and int(restored_mount.get("mesh_count", 0)) > 0
		and int(restored_mount.get("root_fallback_count", -1)) == 0,
		"Flow 8: Exact L3 armor helm and its authored mesh restored", str(restored_helm))
	var restored_weapon: Dictionary = world.get_active_combat_weapon_state()
	_check(restored_weapon.get("combat_set_id") == "2h_greatsword" and restored_weapon.get("item_id") == GREATSWORD_ID
		and restored_weapon.get("instance_id") == GREATSWORD_INSTANCE,
		"Flow 8: Exact active 2h_greatsword and instance restored", str(restored_weapon))
	_check(not world.player.is_first_person(), "Flow 8: Saved 3P perspective restored")
	_check(str(world.get_hero_expression_state().get("expression", "")) == "happy", "Flow 8: Saved facial expression restored")

	# An edited body needs its own round-trip because the helm fit is for the default body.
	var removed_for_refit: Dictionary = world.unequip_player_garment_v2(HELM_INSTANCE)
	_check(bool(removed_for_refit.get("ok", false)), "Flow 8: Remove the fitted helm before applying custom sliders", str(removed_for_refit))
	var custom_shape: Dictionary = {"bodyProfile": custom_recipe["bodyProfile"], "heightCm": custom_recipe["heightCm"]}
	var resized: Dictionary = world.apply_player_appearance_recipe_v2(custom_shape)
	_check(bool(resized.get("ok", false)), "Flow 8: Custom slider values applied for a separate round-trip", str(resized))
	var slider_save: Dictionary = world.quick_save(SAVE_PATH_SLIDERS)
	_check(bool(slider_save.get("ok", false)), "Flow 8: F5 quick_save succeeds for custom sliders", str(slider_save))
	var reset_shape: Dictionary = world.apply_player_appearance_recipe_v2(default_shape)
	_check(bool(reset_shape.get("ok", false)) and world.get_player_appearance_recipe_v2().get("bodyProfile") != custom_shape["bodyProfile"],
		"Flow 8: Live slider values changed before the custom F9 load", str(reset_shape))
	var slider_load: Dictionary = world.quick_load(SAVE_PATH_SLIDERS)
	_check(bool(slider_load.get("ok", false)) and bool(slider_load.get("character_digest_match", false)),
		"Flow 8: F9 custom slider save restores its exact Character v2 digest", str(slider_load))
	var restored_shape: Dictionary = world.get_player_appearance_recipe_v2().get("bodyProfile", {})
	_check(restored_shape == custom_shape["bodyProfile"], "Flow 8: Entire custom body profile restored", str(restored_shape))
	_check(int(restored_shape.get("heightPermille", 0)) == 1035, "Flow 8: Exact heightPermille slider restored")
	_check(int(restored_shape.get("shoulderPermille", 0)) == 1050, "Flow 8: Exact shoulderPermille slider restored")

	# =========================================================================
	# Flow 9: Zone Unload & Reload Cleanup (Meshes, Materials, 0 Orphans, 0 Dupes)
	# =========================================================================
	var orphans_before_zone: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var npc_count_before_zone: int = int(world.get_npc_character_v2_summary().get("npc_count", 0))

	var un_z1: Dictionary = world.unload_character_zone("hydro_mill")
	_check(bool(un_z1.get("ok", false)), "Flow 9: Unload hydro_mill character zone succeeds")
	_check(int(un_z1.get("unloaded_count", 0)) >= 2, "Flow 9: Unloaded >= 2 hydro_mill NPCs", "got=%d" % int(un_z1.get("unloaded_count", 0)))
	_check(int(un_z1.get("freed_nodes", 0)) > 0, "Flow 9: Released NPC hierarchy nodes synchronously")
	_check(int(un_z1.get("remaining_npc_count", -1)) == npc_count_before_zone - int(un_z1.get("unloaded_count", 0)), "Flow 9: Remaining NPC count reduced accurately")
	_check(int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) == orphans_before_zone, "Flow 9: Zone unload leaves 0 orphan nodes")

	var rel_z1: Dictionary = world.reload_character_zone("hydro_mill")
	_check(bool(rel_z1.get("ok", false)), "Flow 9: Reload hydro_mill character zone succeeds")
	_check(int(rel_z1.get("reloaded_count", 0)) == int(un_z1.get("unloaded_count", -1)), "Flow 9: Exact NPC count respawned on zone reload")
	_check(int(rel_z1.get("duplicate_npc_count", -1)) == 0, "Flow 9: Zero duplicate NPCs after zone reload")
	_check(bool(rel_z1.get("signatures_matched", false)), "Flow 9: Reloaded NPCs match deterministic pre-unload visual signatures")

	# Idempotent second reload must spawn 0 duplicates
	var rel_z_idem: Dictionary = world.reload_character_zone("hydro_mill")
	_check(int(rel_z_idem.get("reloaded_count", -1)) == 0 and int(rel_z_idem.get("duplicate_npc_count", -1)) == 0, "Flow 9: Duplicate zone reload call is strictly idempotent")

	# Second full unload + reload cycle to verify zero incremental leak
	var un_z2: Dictionary = world.unload_character_zone("hydro_mill")
	var rel_z2: Dictionary = world.reload_character_zone("hydro_mill")
	_check(bool(un_z2.get("ok", false)) and bool(rel_z2.get("ok", false)), "Flow 9: Second zone unload/reload cycle succeeds")
	_check(int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) == orphans_before_zone, "Flow 9: Repeated zone unload/reload leaks 0 orphan nodes")

	# Re-verify Flow 11 production audit AFTER all customizer/legacy/equip/weapon/F5-F9/zone mutations
	var post_audit: Dictionary = world.get_character_v2_production_audit()
	_check(bool(post_audit.get("ok", false)), "Flow 11: Final production Character v2 audit passes clean after all mutations", str(post_audit))

	# =========================================================================
	# Flow 10: Strict Teardown & Zero Orphan Leak Audit
	# =========================================================================
	world.cleanup()
	root.remove_child(world)
	world.free()
	await process_frame
	await process_frame

	_cleanup_file(SAVE_PATH_MAIN)
	_cleanup_file(SAVE_PATH_TAMPER)
	_cleanup_file(SAVE_PATH_SLIDERS)

	var end_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = end_orphans - base_orphans
	var root_delta: int = root.get_child_count() - base_root_children
	_check(orphan_delta == 0, "Flow 10: Strict zero orphan node leak after teardown", "orphan_delta=%d (base=%d end=%d)" % [orphan_delta, base_orphans, end_orphans])
	_check(root_delta == 0, "Flow 10: Strict zero root child leak after teardown", "root_delta=%d" % root_delta)

	_finish_and_quit()


func _finish_and_quit() -> void:
	print("=== WP-AC30 Summary: passed=%d failed=%d ===" % [_passed, _failed])
	if _failed == 0:
		print("PASS character_world_integration_v2 %d" % _passed)
		quit(0)
	else:
		for f: String in _failures:
			push_error("FAIL character_world_integration_v2: " + f)
		quit(1)
