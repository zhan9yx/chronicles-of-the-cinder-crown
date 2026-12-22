extends SceneTree

## Headless verification suite for WP-AC29:
## Character Save/Load Migration & Multiplayer Public-Only Replication.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/character_save_network_v2.gd
##
## Covers:
## 1. Legacy v0.5 save migration (chancellor surcoat cleanup + named NPC pin preservation
##    + Wave-8B misfiled hair routing + missing asset gap retention + player progress).
## 2. F5/F9 save-slot isolation & bit-exact digest/revision/cmd_id receipt parity
##    across slots with ZERO duplicate NPC spawning on repeated reloads.
## 3. Fail-closed rejection of future schema version (v99), tampered digests, and
##    malformed character payloads with ZERO committed state mutation.
## 4. Multiplayer public-only appearance/equipment replication, late-join full sync,
##    and disconnect/reconnect minimal delta catch-up with ZERO duplicate NPC spawns.
## 5. Deep wire packet inspection proving 0 private inventory/gold/bag/receipt leaks.
## 6. Strict authority, cross-actor, version_mismatch, tampered-packet, and
##    stale_revision_rollback fail-closed enforcement.
## 7. Strict teardown: 0 orphan nodes and 0 RID/render leaks.

const SAVE_SLOTS_SCRIPT: Script = preload("res://scripts/save_slots.gd")
const NET_SESSION_SCRIPT: Script = preload("res://scripts/net_session.gd")
const HUB_SCRIPT_PATH: String = "res://scripts/seed_subsystem_hub.gd"

var _passed: int = 0
var _failed: int = 0
var _failures: Array[String] = []
var _rejected_signal_codes: Array[String] = []


func _check(cond: bool, label: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		var msg: String = label if detail.is_empty() else "%s (%s)" % [label, detail]
		_failures.append(msg)
		push_error("[FAIL] %s" % msg)


func _purge_dir(dir_path: String) -> void:
	var abs_dir: String = ProjectSettings.globalize_path(dir_path)
	var da: DirAccess = DirAccess.open(abs_dir)
	if da == null:
		return
	da.list_dir_begin()
	var fname: String = da.get_next()
	while not fname.is_empty():
		if not da.current_is_dir():
			DirAccess.remove_absolute(abs_dir.path_join(fname))
		fname = da.get_next()
	da.list_dir_end()
	DirAccess.remove_absolute(abs_dir)


func _on_mutation_rejected(_peer_id: int, reason_code: String, _detail: Dictionary) -> void:
	_rejected_signal_codes.append(reason_code)


func _build_sample_legacy_v05_save(reverse_npcs: bool = false) -> Dictionary:
	var npcs: Array = [
		{
			"npc_id": "npc_customs_clerk_noel",
			"race_id": "race_morningstar_human",
			"culture_id": "freeport",
			"role": "clerk",
			"district_id": "harbor_quay",
			"is_named_npc": false,
			"equipped_slots": {
				"torso": "c3_ms_garment_suncrest_chancellor_surcoat",
			},
		},
		{
			"npc_id": "npc_dockworker_bram",
			"race_id": "race_ironthorn_half_orc",
			"culture_id": "freeport",
			"role": "harbor_dockworker",
			"district_id": "harbor_quay",
			"is_named_npc": false,
			"equipped_slots": {
				"torso": "royal_morningstar_surcoat",
				"head": "c6_rc_hair_twin_braids",
				"waist": "legacy_mystery_trinket_x",
			},
		},
		# Intentional duplicate NPC entry to prove deterministic deduplication
		{
			"npc_id": "npc_dockworker_bram",
			"race_id": "race_ironthorn_half_orc",
			"culture_id": "freeport",
			"role": "harbor_dockworker",
			"district_id": "harbor_quay",
			"is_named_npc": false,
			"equipped_slots": {
				"torso": "royal_morningstar_surcoat",
			},
		},
		{
			"npc_id": "npc_chancellor_valerius",
			"race_id": "c2_rc_race_dawn_aasimar",
			"culture_id": "morningstar",
			"role": "chancellor",
			"district_id": "citadel_crown",
			"is_named_npc": true,
			"preserve_story_equipment": true,
			"story_override": {
				"race_id": "c2_rc_race_dawn_aasimar",
				"hairstyle_id": "c6_rc_hair_woodpin_updo",
				"forced_outfit_id": "morningstar_chancellor_regalia",
			},
			"equipped_slots": {
				"torso": "c3_ms_garment_suncrest_chancellor_surcoat",
			},
		},
	]
	if reverse_npcs:
		npcs.reverse()

	var payload: Dictionary = {
		"legacy_version": "0.5",
		"schema_version": 1,
		"world_seed": "freeport_seed_2026",
		"selected_character_id": "char_cinder",
		"world_day": 9,
		"world_minutes": 615.0,
		"quests": {"harbor_charter": "completed", "citadel_audience": "active"},
		"inventory": {"gold": 840, "iron_ingot": 12},
		"player": {"pos": [18.5, 4.0, -22.0], "hp": 92.0, "max_hp": 100.0},
		"wardrobe_sync_state": {
			"schema_version": 1,
			"equipped_slots": {
				"torso": "c3_ms_garment_suncrest_chancellor_surcoat",
				"cloak": "morningstar_heraldic_halfcape",
				"bracer": "artisan_stitched_leather_bracers",
				"glove": "ranger_half_finger_gloves",
			},
			"glove_style": "half_finger",
			"environmental_wetness": 0.15,
		},
		"npcs": npcs,
	}
	payload["payload_sha256"] = CharacterSaveAdapter.compute_legacy_payload_digest(payload)
	return payload


func _get_worn_garment_ids(record: Dictionary) -> Array[String]:
	var ids: Array[String] = []
	var ls: Dictionary = record.get("loadoutState", {}) as Dictionary
	var loadout: Dictionary = ls.get("loadout", {}) as Dictionary
	var wl: Dictionary = loadout.get("wornLayers", {}) as Dictionary
	for lk: String in ["L1", "L2", "L3", "L4"]:
		var bucket: Dictionary = wl.get(lk, {}) as Dictionary
		for slot_v: Variant in bucket.keys():
			var item_d: Dictionary = bucket[slot_v] as Dictionary
			var gid: String = str(item_d.get("garmentId", ""))
			if not gid.is_empty() and not ids.has(gid):
				ids.append(gid)
	return ids


func _initialize() -> void:
	call_deferred("_run_suite")


func _run_suite() -> void:
	print("=== WP-AC29 Headless Character Save Migration & Multiplayer Replication Suite ===")

	var base_render_objects: int = int(
		RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME)
	)
	var base_video_mem: int = int(
		RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED)
	)

	var test_dir: String = "user://wp_ac29_test_slots"
	_purge_dir(test_dir)

	var slots: Node = SAVE_SLOTS_SCRIPT.new()
	slots.set("save_dir", test_dir)
	root.add_child(slots)

	var world_root: Node3D = Node3D.new()
	world_root.name = "WpAc29TestWorld"
	root.add_child(world_root)

	var hub_script: Script = load(HUB_SCRIPT_PATH) as Script
	var hub: Node = hub_script.call("attach_to_world", world_root, null, null)
	var has_rust_bridge: bool = (
		hub != null
		and hub.call("get_rust_hub_node") != null
		and is_instance_valid(hub.call("get_rust_hub_node"))
	)
	print("WP-AC29 runtime mode: rust_gdext_hub=%s" % str(has_rust_bridge))

	var adapter: CharacterSaveAdapter = slots.call("get_character_adapter") as CharacterSaveAdapter
	_check(adapter != null, "SaveSlots provides CharacterSaveAdapter")

	# =========================================================================
	# 1. Legacy v0.5 Save Migration -> Valid v2 State
	# =========================================================================
	var legacy_v05: Dictionary = _build_sample_legacy_v05_save(false)
	var legacy_v05_rev: Dictionary = _build_sample_legacy_v05_save(true)

	# 1a. Tampered legacy digest must fail closed BEFORE migration
	var tampered_legacy: Dictionary = legacy_v05.duplicate(true)
	tampered_legacy["world_day"] = 999
	var bad_legacy_res: Dictionary = adapter.migrate_legacy_payload(tampered_legacy, "slot_legacy")
	_check(not bool(bad_legacy_res.get("ok", true)), "Tampered legacy v0.5 digest rejected fail-closed")
	_check(str(bad_legacy_res.get("code", "")) == "legacy_digest_mismatch", "Tampered legacy code == legacy_digest_mismatch")

	# 1b. Determinism & load-order invariance across reversed NPC input lists
	var mig_a: Dictionary = adapter.migrate_legacy_payload(legacy_v05, "slot_legacy")
	var mig_b: Dictionary = adapter.migrate_legacy_payload(legacy_v05_rev, "slot_legacy")
	_check(bool(mig_a.get("ok", false)), "Legacy v0.5 migration succeeds", str(mig_a.get("error", "")))
	_check(bool(mig_b.get("ok", false)), "Reversed-order legacy v0.5 migration succeeds")
	_check(
		str(mig_a.get("character_digest_sha256", "")) == str(mig_b.get("character_digest_sha256", "X")),
		"Legacy migration is 100% load-order invariant (bit-exact character digest)"
	)
	_check(int(mig_a.get("actor_count", 0)) == 4, "Migrated actor_count == 4 (1 player + 3 unique NPCs)", "got=%d" % int(mig_a.get("actor_count", 0)))
	_check(int(mig_a.get("npc_count", 0)) == 3, "Migrated npc_count == 3 (duplicate NPC deduplicated)")
	_check(int(mig_a.get("duplicate_npc_count", -1)) == 0, "Zero duplicate NPCs after migration")
	_check(int(mig_a.get("duplicate_inputs_merged", 0)) == 1, "Redundant duplicate legacy NPC entry cleanly merged")
	_check(int(mig_a.get("replaced_chancellor_count", 0)) == 3, "Uncontextualized chancellor surcoats replaced on player + 2 ordinary NPCs", "got=%d" % int(mig_a.get("replaced_chancellor_count", 0)))
	_check(int(mig_a.get("preserved_named_npc_count", 0)) == 1, "Named NPC story override preserved")
	_check(int(mig_a.get("missing_asset_gap_count", 0)) >= 1, "Missing catalog item preserved as RecoverableAssetGap")

	# Persist migrated v0.5 save atomically into SaveSlots slot_legacy
	var mig_slot: Dictionary = slots.call("migrate_legacy_save_into_slot", "slot_legacy", legacy_v05, hub, adapter)
	_check(bool(mig_slot.get("ok", false)), "migrate_legacy_save_into_slot writes atomic v2 slot", str(mig_slot.get("error", "")))
	_check(int(mig_slot.get("character_schema_version", 0)) == 2, "Migrated slot uses character_schema_version == 2")

	# Verify player normalization, surcoat replacement, legacy 4-slot preservation & progress
	var hero_mig: Dictionary = adapter.get_committed_record("player_hero")
	_check(not hero_mig.is_empty(), "Migrated player_hero record committed")
	_check(str((hero_mig.get("appearanceRecipe", {}) as Dictionary).get("raceId", "")) == "c2_rc_race_morningstar_human", "Legacy char_cinder mapped to c2_rc_race_morningstar_human")
	var hero_worn: Array[String] = _get_worn_garment_ids(hero_mig)
	_check(not hero_worn.has(CharacterSaveAdapter.LEGACY_CHANCELLOR_SURCOAT_ID), "Player uncontextualized chancellor surcoat replaced with culture-matched outfit")
	_check(hero_worn.has("c2_ward_cloak_morningstar_heraldic_halfcape"), "Player legacy cloak preserved via alias resolution")
	_check(hero_worn.has("artisan_stitched_leather_bracers"), "Player legacy bracer migrated to concentric L3")
	_check(hero_worn.has("ranger_half_finger_gloves"), "Player legacy glove migrated to concentric L2")
	var saved_progress: Dictionary = adapter.get_player_progress()
	_check(int(saved_progress.get("world_day", 0)) == 9, "Player progress world_day == 9 preserved")
	_check(str((saved_progress.get("quests", {}) as Dictionary).get("harbor_charter", "")) == "completed", "Player quest progress preserved")
	_check(int((saved_progress.get("inventory", {}) as Dictionary).get("gold", 0)) == 840, "Player inventory gold preserved")

	# Verify ordinary NPC chancellor surcoat replaced
	var noel_mig: Dictionary = adapter.get_committed_record("npc_customs_clerk_noel")
	var noel_worn: Array[String] = _get_worn_garment_ids(noel_mig)
	_check(not noel_worn.has(CharacterSaveAdapter.LEGACY_CHANCELLOR_SURCOAT_ID), "Ordinary NPC Noel chancellor surcoat replaced with cultural outfit")
	_check(not noel_worn.is_empty(), "Ordinary NPC Noel wears authentic cultural garments")

	# Verify Wave-8B misfiled hair routing & missing asset gap preservation on Bram
	var bram_mig: Dictionary = adapter.get_committed_record("npc_dockworker_bram")
	var bram_l1: Dictionary = (((bram_mig["loadoutState"] as Dictionary)["loadout"] as Dictionary)["wornLayers"] as Dictionary)["L1"] as Dictionary
	_check(bram_l1.has("hair") and str((bram_l1["hair"] as Dictionary).get("garmentId", "")) == "c6_rc_hair_twin_braids", "Wave-8B misfiled hair routed to L1 hair mount slot")
	var bram_gaps: Array = bram_mig.get("missingAssetGaps", []) as Array
	var found_mystery_gap: bool = false
	for g_v: Variant in bram_gaps:
		if g_v is Dictionary and str((g_v as Dictionary).get("originalId", "")) == "legacy_mystery_trinket_x":
			found_mystery_gap = true
	_check(found_mystery_gap, "Unrecognized legacy garment preserved in missingAssetGaps without silent deletion")

	# Verify named NPC story pins & chancellor regalia preserved
	var valerius_mig: Dictionary = adapter.get_committed_record("npc_chancellor_valerius")
	_check(bool(valerius_mig.get("isNamedNpc", false)), "Named NPC Valerius retains isNamedNpc=true")
	_check(str((valerius_mig["appearanceRecipe"] as Dictionary).get("raceId", "")) == "c2_rc_race_dawn_aasimar", "Named NPC Valerius race pin preserved")
	_check(str((valerius_mig["appearanceRecipe"] as Dictionary).get("hairstyleId", "")) == "c6_rc_hair_woodpin_updo", "Named NPC Valerius hairstyle pin preserved")
	var valerius_worn: Array[String] = _get_worn_garment_ids(valerius_mig)
	_check(valerius_worn.has(CharacterSaveAdapter.LEGACY_CHANCELLOR_SURCOAT_ID), "Named morningstar chancellor retains chancellor regalia")

	# Also verify raw legacy file sitting directly in <slot>.seed migrates on load_character_slot
	var raw_legacy_path: String = test_dir.path_join("slot_raw_legacy.seed")
	var raw_f: FileAccess = FileAccess.open(raw_legacy_path, FileAccess.WRITE)
	if raw_f != null:
		raw_f.store_string(JSON.stringify(legacy_v05))
		raw_f.close()
	var raw_load: Dictionary = slots.call("load_character_slot", "slot_raw_legacy", null, adapter)
	_check(bool(raw_load.get("ok", false)), "Raw v0.5 .seed file loads and migrates seamlessly via load_character_slot")
	_check(bool(raw_load.get("migrated_from_legacy", false)), "Raw v0.5 load flagged migrated_from_legacy=true")

	# =========================================================================
	# 2. F5/F9 Save-Slot Isolation & Bit-Exact Digest / Revision / Receipt Parity
	# =========================================================================
	var slot_adapter: CharacterSaveAdapter = CharacterSaveAdapter.new()
	var load_legacy_for_a: Dictionary = slot_adapter.import_character_snapshot(legacy_v05, hub)
	_check(bool(load_legacy_for_a.get("ok", false)), "Initialized clean state for Slot A isolation test")

	# Record committed command receipts (both in Rust hub if loaded AND in adapter)
	if has_rust_bridge:
		var rust_upd_a: Dictionary = hub.call(
			"update_character_appearance",
			"cmd_slot_a_hair_1",
			"player_hero",
			{
				"expected_revision": int((hub.call("get_character_appearance", "player_hero") as Dictionary).get("appearance_revision", 1)),
				"hairstyle_id": "steppe_braid_07",
				"hair_color_hex": "#3a2618",
			}
		)
		_check(bool(rust_upd_a.get("ok", false)), "Rust hub Slot A appearance update committed", str(rust_upd_a.get("error", "")))

	var rcpt_a: Dictionary = slot_adapter.record_command_receipt("player_hero", {
		"cmdId": "cmd_slot_a_equip_01",
		"txId": "eqtx_slot_a_01",
		"kind": "equipment",
		"actorId": "player_hero",
		"payloadHash": CharacterSaveAdapter.sha256_hex_string("slot_a_payload"),
		"state": "Committed",
		"previousRevision": 0,
		"committedRevision": 1,
		"postStateDigest": slot_adapter.get_committed_character_digest(),
	})
	_check(bool(rcpt_a.get("ok", false)), "Slot A cmd_id receipt recorded")

	# Mutate Slot A hero record hairstyle & bump revision so we can detect isolation cleanly
	var hero_a: Dictionary = slot_adapter.get_committed_record("player_hero")
	(hero_a["appearanceRecipe"] as Dictionary)["hairstyleId"] = "steppe_braid_07"
	(hero_a["appearanceRecipe"] as Dictionary)["revision"] = 2
	hero_a["appearanceRevision"] = 2
	((((hero_a["loadoutState"] as Dictionary)["loadout"] as Dictionary)["hairState"]) as Dictionary)["activeHairstyleId"] = "steppe_braid_07"
	_check(bool(slot_adapter.upsert_committed_record(hero_a).get("ok", false)), "Slot A hero revision bumped to 2")

	var save_a: Dictionary = slots.call("save_character_slot", "slot_a", hub, {"slot_marker": "alpha"}, slot_adapter)
	_check(bool(save_a.get("ok", false)), "F5 save_character_slot(slot_a) succeeds", str(save_a.get("error", "")))
	var digest_a_char: String = str(save_a.get("character_digest_sha256", ""))
	var digest_a_snap: String = str(save_a.get("snapshot_digest_sha256", ""))
	var rust_digest_a: String = str(save_a.get("rust_hub_digest", ""))
	var npc_count_a: int = int(save_a.get("npc_count", 0))
	var actor_count_a: int = int(save_a.get("actor_count", 0))

	# Now heavily mutate live state for Slot B (different hairstyle, extra NPC, extra cmd_id)
	if has_rust_bridge:
		var rust_upd_b: Dictionary = hub.call(
			"update_character_appearance",
			"cmd_slot_b_hair_2",
			"player_hero",
			{
				"expected_revision": int((hub.call("get_character_appearance", "player_hero") as Dictionary).get("appearance_revision", 2)),
				"hairstyle_id": "steppe_topknot_02",
				"eye_iris_hex": "#2b6f8e",
			}
		)
		_check(bool(rust_upd_b.get("ok", false)), "Rust hub Slot B appearance update committed", str(rust_upd_b.get("error", "")))

	var hero_b: Dictionary = slot_adapter.get_committed_record("player_hero")
	(hero_b["appearanceRecipe"] as Dictionary)["hairstyleId"] = "steppe_topknot_02"
	(hero_b["appearanceRecipe"] as Dictionary)["revision"] = 3
	hero_b["appearanceRevision"] = 3
	((((hero_b["loadoutState"] as Dictionary)["loadout"] as Dictionary)["hairState"]) as Dictionary)["activeHairstyleId"] = "steppe_topknot_02"
	_check(bool(slot_adapter.upsert_committed_record(hero_b).get("ok", false)), "Slot B hero revision bumped to 3")
	_check(bool(slot_adapter.record_command_receipt("player_hero", {
		"cmdId": "cmd_slot_b_only_99",
		"txId": "eqtx_slot_b_99",
		"kind": "equipment",
		"actorId": "player_hero",
		"payloadHash": CharacterSaveAdapter.sha256_hex_string("slot_b_payload"),
		"state": "Committed",
		"previousRevision": 1,
		"committedRevision": 2,
		"postStateDigest": slot_adapter.get_committed_character_digest(),
	}).get("ok", false)), "Slot B cmd_id receipt recorded")

	# Add a brand new NPC only in Slot B
	var npc_b_mig: Dictionary = slot_adapter.migrate_legacy_payload({
		"legacy_version": "0.5",
		"world_seed": "freeport_seed_2026",
		"npc_id": "npc_slot_b_visitor",
		"race_id": "race_wood_elf",
		"culture_id": "emerald_bough",
		"role": "ranger",
	}, "slot_b")
	_check(bool(npc_b_mig.get("ok", false)), "Generated Slot B visitor NPC")
	var npc_b_rec: Dictionary = ((npc_b_mig["snapshot"] as Dictionary)["records"] as Dictionary)["npc_slot_b_visitor"] as Dictionary
	_check(bool(slot_adapter.upsert_committed_record(npc_b_rec).get("ok", false)), "Committed Slot B visitor NPC")

	var save_b: Dictionary = slots.call("save_character_slot", "slot_b", hub, {"slot_marker": "beta"}, slot_adapter)
	_check(bool(save_b.get("ok", false)), "F5 save_character_slot(slot_b) succeeds", str(save_b.get("error", "")))
	var digest_b_char: String = str(save_b.get("character_digest_sha256", ""))
	_check(digest_b_char != digest_a_char, "Slot A and Slot B have distinct character digests")

	# Verify Slot A on disk remained 100% isolated
	var inspect_a: Dictionary = slots.call("inspect_character_slot", "slot_a", slot_adapter)
	_check(bool(inspect_a.get("ok", false)), "Slot A passes read-only verification after Slot B save")
	_check(str(inspect_a.get("character_digest_sha256", "")) == digest_a_char, "Slot A digest untouched by Slot B mutations")

	# F9 reload Slot A three times -> bit-exact parity + ZERO duplicate NPC regeneration!
	for reload_idx: int in range(1, 4):
		var load_a: Dictionary = slots.call("load_character_slot", "slot_a", hub, slot_adapter)
		_check(bool(load_a.get("ok", false)), "F9 reload #%d of slot_a succeeds" % reload_idx, str(load_a.get("error", "")))
		_check(str(load_a.get("character_digest_sha256", "")) == digest_a_char, "F9 reload #%d bit-exact character digest matches Slot A" % reload_idx)
		_check(str(load_a.get("snapshot_digest_sha256", "")) == digest_a_snap, "F9 reload #%d bit-exact snapshot digest matches Slot A" % reload_idx)
		_check(int(load_a.get("actor_count", -1)) == actor_count_a, "F9 reload #%d preserves exact actor count" % reload_idx)
		_check(int(load_a.get("npc_count", -1)) == npc_count_a, "F9 reload #%d preserves exact NPC count (0 duplicates)" % reload_idx)
		_check(int(load_a.get("duplicate_npc_count", -1)) == 0, "F9 reload #%d reports 0 duplicate NPCs" % reload_idx)

	var restored_hero_a: Dictionary = slot_adapter.get_committed_record("player_hero")
	_check(str((restored_hero_a["appearanceRecipe"] as Dictionary).get("hairstyleId", "")) == "steppe_braid_07", "F9 restored Slot A exact hairstyleId")
	_check(not slot_adapter.has_actor("npc_slot_b_visitor"), "Slot B NPC absent after restoring Slot A")
	_check(slot_adapter.has_applied_command("player_hero", "cmd_slot_a_hair_1" if has_rust_bridge else "cmd_slot_a_equip_01"), "Slot A cmd_id receipt preserved")
	_check(not slot_adapter.has_applied_command("player_hero", "cmd_slot_b_only_99"), "Slot B cmd_id receipt cleanly isolated from Slot A")
	if has_rust_bridge:
		var live_rust_digest: String = str((hub.call("get_rust_hub_node") as Node).call("get_state_digest"))
		_check(live_rust_digest == rust_digest_a, "Rust SeedSubsystemHub digest matches Slot A bit-for-bit after F9 reload")
		var rust_hero_after: Dictionary = hub.call("get_character_appearance", "player_hero")
		_check(str((rust_hero_after.get("recipe", {}) as Dictionary).get("hairstyleId", "")) == "steppe_braid_07", "Rust hub player_hero hairstyle matches Slot A")
		var replay_a: Dictionary = hub.call(
			"update_character_appearance",
			"cmd_slot_a_hair_1",
			"player_hero",
			{
				"expected_revision": 1,
				"hairstyle_id": "steppe_braid_07",
				"hair_color_hex": "#3a2618",
			}
		)
		_check(bool(replay_a.get("ok", false)) and bool(replay_a.get("is_idempotent_replay", false)), "Post-F9 cmd_id replay in Rust hub is idempotent")
		_check(str((hub.call("get_rust_hub_node") as Node).call("get_state_digest")) == rust_digest_a, "Post-F9 idempotent replay leaves Rust digest unchanged")

	# =========================================================================
	# 3. Fail-Closed Rejection: Future Schema v99, Tampered Digests, Malformed Payloads
	# =========================================================================
	var committed_digest_before_attacks: String = slot_adapter.get_committed_character_digest()
	var committed_actor_count_before: int = slot_adapter.get_actor_count()
	var rust_digest_before_attacks: String = str((hub.call("get_rust_hub_node") as Node).call("get_state_digest")) if has_rust_bridge else ""

	# 3a. Future schema version v99 (direct + via SaveSlots file)
	var valid_a_read: Dictionary = slots.call("read_slot", "slot_a")
	var valid_a_payload: Dictionary = (valid_a_read["payload"] as Dictionary).duplicate(true)
	var future_v99: Dictionary = valid_a_payload.duplicate(true)
	future_v99["character_schema_version"] = 99
	future_v99["schemaVersion"] = 99
	var rej_v99: Dictionary = slot_adapter.import_character_snapshot(future_v99, hub)
	_check(not bool(rej_v99.get("ok", true)), "Future schema v99 rejected fail-closed")
	_check(str(rej_v99.get("code", "")) == "unsupported_future_schema_version", "v99 rejection code == unsupported_future_schema_version")
	_check(bool(rej_v99.get("state_mutated", true)) == false, "v99 rejection leaves state_mutated=false")

	# Also wrap v99 in a valid outer SaveSlots file and verify load_character_slot rejects it
	_check(bool((slots.call("stage_save", "slot_v99", future_v99) as Dictionary).get("ok", false)), "Staged v99 payload for slot test")
	_check(bool((slots.call("activate", "slot_v99") as Dictionary).get("ok", false)), "Activated v99 slot for negative test")
	var rej_slot_v99: Dictionary = slots.call("load_character_slot", "slot_v99", hub, slot_adapter)
	_check(not bool(rej_slot_v99.get("ok", true)), "load_character_slot rejects future schema v99")
	_check(str(rej_slot_v99.get("code", "")) == "unsupported_future_schema_version", "load_character_slot v99 code matches")

	# 3b. Tampered inner digest (payload altered without re-sealing character_digest_sha256)
	var tampered_v2: Dictionary = valid_a_payload.duplicate(true)
	var t_hero: Dictionary = (tampered_v2["records"] as Dictionary)["player_hero"] as Dictionary
	(t_hero["appearanceRecipe"] as Dictionary)["hairColorHex"] = "#ff00ff"
	var rej_tamper: Dictionary = slot_adapter.import_character_snapshot(tampered_v2, hub)
	_check(not bool(rej_tamper.get("ok", true)), "Tampered v2 payload digest rejected fail-closed")
	_check(str(rej_tamper.get("code", "")) == "digest_mismatch", "Tampered digest code == digest_mismatch")
	_check(bool(rej_tamper.get("state_mutated", true)) == false, "Tampered digest leaves state_mutated=false")

	# 3c. Tampered outer .seed file on disk
	var tamper_disk_path: String = test_dir.path_join("slot_tampered_disk.seed")
	var src_bytes: String = FileAccess.get_file_as_string(test_dir.path_join("slot_a.seed"))
	var bad_disk_f: FileAccess = FileAccess.open(tamper_disk_path, FileAccess.WRITE)
	if bad_disk_f != null:
		bad_disk_f.store_string(src_bytes.replace("steppe_braid_07", "tampered_hair_9"))
		bad_disk_f.close()
	var rej_disk: Dictionary = slots.call("load_character_slot", "slot_tampered_disk", hub, slot_adapter)
	_check(not bool(rej_disk.get("ok", true)), "Disk-tampered .seed rejected fail-closed")
	_check(bool(rej_disk.get("state_mutated", true)) == false, "Disk-tampered .seed leaves state_mutated=false")

	# 3d. Malformed character record with protected HEAD region culled (even with freshly re-sealed digests!)
	var bad_head_payload: Dictionary = valid_a_payload.duplicate(true)
	var bh_records: Dictionary = (bad_head_payload["records"] as Dictionary).duplicate(true)
	var bh_hero: Dictionary = (bh_records["player_hero"] as Dictionary).duplicate(true)
	(bh_hero["loadoutState"] as Dictionary)["hiddenBodyRegions"] = ["HEAD"]
	bh_records["player_hero"] = bh_hero
	var resealed_bad_head: Dictionary = slot_adapter._build_sealed_v2_snapshot(
		"slot_bad_head",
		str(bad_head_payload["world_seed"]),
		str(bad_head_payload["catalog_version"]),
		bh_records,
		{},
		{}
	)
	var rej_head: Dictionary = slot_adapter.import_character_snapshot(resealed_bad_head, hub)
	_check(not bool(rej_head.get("ok", true)), "Malformed payload culling protected HEAD region rejected fail-closed")
	_check(str(rej_head.get("code", "")) == "protected_body_mask_violation", "HEAD cull code == protected_body_mask_violation")

	# Confirm ZERO state corruption across ALL negative attacks
	_check(slot_adapter.get_committed_character_digest() == committed_digest_before_attacks, "Committed character digest 100% unchanged after all negative attacks")
	_check(slot_adapter.get_actor_count() == committed_actor_count_before, "Committed actor count 100% unchanged after all negative attacks")
	if has_rust_bridge:
		var rust_digest_after_attacks: String = str((hub.call("get_rust_hub_node") as Node).call("get_state_digest"))
		_check(rust_digest_after_attacks == rust_digest_before_attacks, "Rust hub digest 100% untouched after all negative attacks")

	# =========================================================================
	# 4. Multiplayer Public-Only Replication, Late-Join & Disconnect/Reconnect
	# =========================================================================
	var host_net: Node = NET_SESSION_SCRIPT.new()
	var client_a_net: Node = NET_SESSION_SCRIPT.new()
	var client_b_net: Node = NET_SESSION_SCRIPT.new()
	root.add_child(host_net)
	root.add_child(client_a_net)
	root.add_child(client_b_net)

	host_net.bind_subsystem_hub(hub)
	host_net.character_mutation_rejected.connect(_on_mutation_rejected)
	client_a_net.character_mutation_rejected.connect(_on_mutation_rejected)

	var host_rep: CharacterReplicationController = host_net.call("get_character_replicator") as CharacterReplicationController
	var client_a_rep: CharacterReplicationController = client_a_net.call("get_character_replicator") as CharacterReplicationController
	var client_b_rep: CharacterReplicationController = client_b_net.call("get_character_replicator") as CharacterReplicationController
	host_rep.set_authority(true, 1)
	client_a_rep.set_authority(false, 2)
	client_b_rep.set_authority(false, 3)

	# Register actors on host with deliberate PRIVATE fields injected to prove strict allowlist scrubbing!
	var committed_recs: Dictionary = slot_adapter.get_all_committed_records()
	for sid_v: Variant in committed_recs.keys():
		var rec_with_secrets: Dictionary = (committed_recs[sid_v] as Dictionary).duplicate(true)
		rec_with_secrets["inventory"] = {"secret_key": 1, "private_potion": 5}
		rec_with_secrets["gold"] = 99999
		rec_with_secrets["bag_contents"] = ["stolen_ledger_item"]
		rec_with_secrets["auth_token"] = "super_secret_session_token"
		rec_with_secrets["world_seed"] = "internal_rng_42"
		rec_with_secrets["commandReceipts"] = {"cmd_secret_1": {"txId": "tx_secret_1", "payloadHash": "deadbeef"}}
		rec_with_secrets["appliedCmdIds"] = ["cmd_secret_1"]
		var reg_r: Dictionary = host_rep.register_authoritative_actor(rec_with_secrets, 1)
		_check(bool(reg_r.get("ok", false)), "Host registered authoritative actor %s" % str(sid_v), str(reg_r.get("error", "")))

	# Also register Peer 2's player character with private inventory/gold/secrets
	var peer2_mig: Dictionary = slot_adapter.migrate_legacy_payload({
		"legacy_version": "0.5",
		"world_seed": "freeport_seed_2026",
		"actor_id": "player_peer_2",
		"is_player": true,
		"race_id": "race_steppe_nomad",
		"culture_id": "steppe_nomad",
		"role": "scout",
	}, "slot_net")
	var peer2_rec: Dictionary = ((peer2_mig["snapshot"] as Dictionary)["records"] as Dictionary)["player_peer_2"] as Dictionary
	peer2_rec["inventory"] = {"peer2_private_amulet": 1}
	peer2_rec["gold"] = 77777
	peer2_rec["auth_token"] = "peer2_secret_jwt"
	_check(bool(host_rep.register_authoritative_actor(peer2_rec, 2).get("ok", false)), "Host registered player_peer_2 owned by peer 2")
	_check(bool((host_net.call("bind_peer_character", 2, "player_peer_2") as Dictionary).get("ok", false)), "Bound peer 2 ownership to player_peer_2")

	var expected_initial_actors: int = host_rep.get_diagnostics()["authoritative_actor_count"]
	_check(expected_initial_actors >= 5, "Host tracks >= 5 authoritative actors", "count=%d" % expected_initial_actors)

	# 4a. Initial full snapshot sync to Client A (peer 2)
	var init_snap_a: Dictionary = host_net.call("handle_peer_late_join", 2)
	_check(bool(init_snap_a.get("ok", false)), "Host generated initial snapshot for peer 2")
	var pkt_init_a: Dictionary = init_snap_a["packet"] as Dictionary
	var apply_init_a: Dictionary = client_a_net.call("receive_character_packet_from_peer", pkt_init_a, 1)
	_check(bool(apply_init_a.get("ok", false)), "Client A applied initial snapshot", str(apply_init_a.get("error", "")))
	_check(int(apply_init_a.get("newly_bound_count", 0)) == expected_initial_actors, "Client A bound all initial actors 1:1")
	_check(int(apply_init_a.get("duplicate_npc_spawns", -1)) == 0, "Client A has 0 duplicate NPC spawns")

	# 4b. Disconnect Client A -> host mutates appearance + NPC equipment + adds new NPC while peer 2 is offline
	host_rep.on_peer_disconnected(2)

	var host_hero_mut: Dictionary = host_net.call("receive_character_mutation_from_peer", 1, {
		"protocol_version": CharacterReplicationController.PROTOCOL_VERSION,
		"character_schema_version": CharacterReplicationController.CHARACTER_SCHEMA_VERSION,
		"kind": "appearance_patch",
		"stable_id": "player_hero",
		"expected_appearance_revision": int(host_rep.get_authoritative_state("player_hero").get("appearance_revision", 1)),
		"patch": {
			"hairstyleId": "c6_rc_hair_high_ponytail",
			"hairColorHex": "#4a3121",
		},
	})
	_check(bool(host_hero_mut.get("ok", false)), "Host mutated player_hero appearance while peer 2 disconnected", str(host_hero_mut.get("error", "")))

	var host_npc_eq_mut: Dictionary = host_net.call("receive_character_mutation_from_peer", 1, {
		"protocol_version": CharacterReplicationController.PROTOCOL_VERSION,
		"character_schema_version": CharacterReplicationController.CHARACTER_SCHEMA_VERSION,
		"kind": "visible_equipment_update",
		"stable_id": "npc_customs_clerk_noel",
		"expected_loadout_revision": int(host_rep.get_authoritative_state("npc_customs_clerk_noel").get("loadout_revision", 0)),
		"visible_slots": {
			"outer_top": "c7_wzone_trade_silk_collar_coat",
			"outer_bottom": "c2_ward_lower_morningstar_pleated_breeches",
		},
		"dye_parameters": {"fabric_primary": "#26466d"},
	})
	_check(bool(host_npc_eq_mut.get("ok", false)), "Host updated Noel visible equipment while peer 2 disconnected", str(host_npc_eq_mut.get("error", "")))

	# Add a new world NPC while peer 2 is offline
	var mira_mig: Dictionary = slot_adapter.migrate_legacy_payload({
		"legacy_version": "0.5",
		"world_seed": "freeport_seed_2026",
		"npc_id": "npc_market_broker_mira",
		"race_id": "race_morningstar_human",
		"culture_id": "freeport",
		"role": "merchant",
	}, "slot_net")
	var mira_rec: Dictionary = ((mira_mig["snapshot"] as Dictionary)["records"] as Dictionary)["npc_market_broker_mira"] as Dictionary
	mira_rec["gold"] = 55555
	_check(bool(host_rep.register_authoritative_actor(mira_rec, 1).get("ok", false)), "Host added npc_market_broker_mira while peer 2 offline")

	# 4c. Reconnect Client A -> receives MINIMAL delta catch-up with ZERO duplicate NPC spawns!
	var client_a_known: Dictionary = client_a_rep.get_client_known_revisions()
	var reconn_delta: Dictionary = host_net.call("handle_peer_reconnect", 2, client_a_known)
	_check(bool(reconn_delta.get("ok", false)), "Host generated reconnect delta for peer 2")
	var pkt_reconn: Dictionary = reconn_delta["packet"] as Dictionary
	_check(str(pkt_reconn.get("packet_type", "")) == CharacterReplicationController.PACKET_DELTA_SYNC, "Reconnect uses incremental delta packet")
	_check(int(pkt_reconn.get("actor_count", 0)) == 3, "Reconnect delta contains ONLY the 3 changed/new actors", "got=%d" % int(pkt_reconn.get("actor_count", 0)))

	var apply_reconn: Dictionary = client_a_net.call("receive_character_packet_from_peer", pkt_reconn, 1)
	_check(bool(apply_reconn.get("ok", false)), "Client A applied reconnect delta", str(apply_reconn.get("error", "")))
	_check(int(apply_reconn.get("updated_existing_count", 0)) == 2, "Client A updated 2 existing actors in-place")
	_check(int(apply_reconn.get("newly_bound_count", 0)) == 1, "Client A bound 1 newly arrived NPC")
	_check(int(apply_reconn.get("total_tracked_actors", 0)) == expected_initial_actors + 1, "Client A total tracked actors matches host exactly")
	_check(int(apply_reconn.get("duplicate_npc_spawns", -1)) == 0, "Zero duplicate NPC spawns on reconnect")
	_check(int(client_a_rep.get_client_bound_entity("npc_customs_clerk_noel").get("bind_count", 0)) == 1, "Noel entity bound strictly once (bind_count == 1)")
	_check(str((client_a_rep.get_client_replicated_state("player_hero")["appearance_recipe"] as Dictionary).get("hairstyleId", "")) == "c6_rc_hair_high_ponytail", "Client A caught up player_hero hairstyle")
	_check(str((client_a_rep.get_client_replicated_state("npc_customs_clerk_noel")["visible_slots"] as Dictionary).get("outer_top", "")) == "c7_wzone_trade_silk_collar_coat", "Client A caught up Noel visible equipment")

	# Re-sending a full snapshot to already-synced Client A must ALSO produce 0 duplicate NPC spawns!
	var redundant_snap: Dictionary = host_net.call("broadcast_character_snapshot")
	var apply_redundant: Dictionary = client_a_net.call("receive_character_packet_from_peer", redundant_snap["packet"], 1)
	_check(bool(apply_redundant.get("ok", false)), "Redundant full snapshot applies idempotently")
	_check(int(apply_redundant.get("newly_bound_count", -1)) == 0, "Redundant full snapshot spawns 0 new bindings")
	_check(int(apply_redundant.get("duplicate_npc_spawns", -1)) == 0, "Redundant full snapshot produces 0 duplicate NPC spawns")

	# 4d. Late-Join Client B (peer 3) receives complete up-to-date public snapshot
	var late_join_b: Dictionary = host_net.call("handle_peer_late_join", 3)
	_check(bool(late_join_b.get("ok", false)), "Host generated late-join snapshot for peer 3")
	var pkt_late_b: Dictionary = late_join_b["packet"] as Dictionary
	_check(bool(pkt_late_b.get("is_full_snapshot", false)), "Late-join packet is full snapshot")
	var apply_late_b: Dictionary = client_b_net.call("receive_character_packet_from_peer", pkt_late_b, 1)
	_check(bool(apply_late_b.get("ok", false)), "Late-join Client B applied snapshot cleanly")
	_check(int(apply_late_b.get("total_tracked_actors", 0)) == expected_initial_actors + 1, "Late-join Client B has exact actor count")
	_check(int(apply_late_b.get("duplicate_npc_spawns", -1)) == 0, "Late-join Client B has 0 duplicate NPC spawns")
	_check(
		CharacterSaveAdapter.compute_canonical_digest(client_a_rep.get_all_client_replicated_states())
		== CharacterSaveAdapter.compute_canonical_digest(client_b_rep.get_all_client_replicated_states()),
		"Reconnected Client A and Late-Join Client B converge to bit-exact identical public state"
	)

	# =========================================================================
	# 5. Deep Wire Packet Inspection: 0 Private Inventory / Bag / Gold / Receipt Leaks
	# =========================================================================
	var wire_packets: Array[Dictionary] = [
		pkt_init_a,
		host_hero_mut["packet"] as Dictionary,
		host_npc_eq_mut["packet"] as Dictionary,
		pkt_reconn,
		pkt_late_b,
	]
	var forbidden_substrings: Array[String] = [
		"secret_key",
		"99999",
		"77777",
		"55555",
		"stolen_ledger_item",
		"super_secret_session_token",
		"peer2_secret_jwt",
		"cmd_secret_1",
		"internal_rng_42",
		"\"inventory\"",
		"\"bag_contents\"",
		"\"gold\"",
		"\"commandReceipts\"",
		"\"appliedCmdIds\"",
		"\"auth_token\"",
		"\"world_seed\"",
		"\"culturalWardrobeSeed\"",
		"\"itemInstanceId\"",
	]
	var total_private_leaks: int = 0
	for p_idx: int in range(wire_packets.size()):
		var pkt: Dictionary = wire_packets[p_idx]
		var audit: Dictionary = CharacterReplicationController.audit_packet_for_private_leaks(pkt)
		total_private_leaks += int(audit.get("leak_count", 0))
		_check(bool(audit.get("ok", false)), "Wire packet #%d passes deep recursive privacy audit" % p_idx, str(audit.get("leaks", [])))
		var wire_str: String = JSON.stringify(pkt)
		for bad_sub: String in forbidden_substrings:
			if wire_str.contains(bad_sub):
				total_private_leaks += 1
				_check(false, "Wire packet #%d leaked forbidden substring '%s'" % [p_idx, bad_sub])
	_check(total_private_leaks == 0, "Total private_inventory_leaks == 0 across all emitted wire packets")
	_check(int(host_net.call("get_session_status").get("private_inventory_leaks", -1)) == 0, "NetSession reports 0 private_inventory_leaks")

	# Negative privacy guard: client rejects tainted packet carrying private inventory/gold
	var tainted_pkt: Dictionary = pkt_late_b.duplicate(true)
	tainted_pkt["gold"] = 500
	tainted_pkt["inventory"] = {"contraband": 1}
	tainted_pkt.erase("packet_digest_sha256")
	tainted_pkt["packet_digest_sha256"] = CharacterSaveAdapter.compute_canonical_digest(tainted_pkt)
	var rej_tainted: Dictionary = client_b_net.call("receive_character_packet_from_peer", tainted_pkt, 1)
	_check(not bool(rej_tainted.get("ok", true)), "Tainted packet containing private inventory/gold rejected fail-closed")
	_check(str(rej_tainted.get("code", "")) == "private_data_leak_violation", "Tainted packet code == private_data_leak_violation")

	# =========================================================================
	# 6. Strict Authority, Cross-Actor, Version Mismatch & Rollback Guards
	# =========================================================================
	var host_hero_before_attacks: Dictionary = host_rep.get_authoritative_state("player_hero")
	var host_noel_before_attacks: Dictionary = host_rep.get_authoritative_state("npc_customs_clerk_noel")
	var client_a_hero_before_attacks: Dictionary = client_a_rep.get_client_replicated_state("player_hero")

	# 6a. Peer 2 legitimately mutates its OWN actor (player_peer_2) -> ALLOWED
	var peer2_own_ok: Dictionary = host_net.call("receive_character_mutation_from_peer", 2, {
		"protocol_version": CharacterReplicationController.PROTOCOL_VERSION,
		"character_schema_version": CharacterReplicationController.CHARACTER_SCHEMA_VERSION,
		"kind": "appearance_patch",
		"stable_id": "player_peer_2",
		"expected_appearance_revision": 1,
		"patch": {"eyeIrisHex": "#2f6c68"},
	})
	_check(bool(peer2_own_ok.get("ok", false)), "Peer 2 can legitimately mutate its own bound actor", str(peer2_own_ok.get("error", "")))
	_check(int(peer2_own_ok.get("appearance_revision", 0)) == 2, "Peer 2 actor appearance_revision incremented to 2")

	# 6b. Peer 2 attempts cross-actor mutation on host's player_hero -> REJECTED
	var rej_cross_hero: Dictionary = host_net.call("receive_character_mutation_from_peer", 2, {
		"protocol_version": CharacterReplicationController.PROTOCOL_VERSION,
		"character_schema_version": CharacterReplicationController.CHARACTER_SCHEMA_VERSION,
		"kind": "appearance_patch",
		"stable_id": "player_hero",
		"patch": {"hairColorHex": "#ff0000"},
	})
	_check(not bool(rej_cross_hero.get("ok", true)), "Cross-actor peer mutation on player_hero rejected fail-closed")
	_check(str(rej_cross_hero.get("code", "")) == "unauthorized_character_mutation", "Cross-actor hero code == unauthorized_character_mutation")

	# 6c. Peer 2 attempts unauthorized mutation on host-authoritative NPC -> REJECTED
	var rej_npc_mut: Dictionary = host_net.call("receive_character_mutation_from_peer", 2, {
		"protocol_version": CharacterReplicationController.PROTOCOL_VERSION,
		"character_schema_version": CharacterReplicationController.CHARACTER_SCHEMA_VERSION,
		"kind": "visible_equipment_update",
		"stable_id": "npc_customs_clerk_noel",
		"visible_slots": {"outer_top": "steppe_deel_outer"},
	})
	_check(not bool(rej_npc_mut.get("ok", true)), "Remote peer mutation on authoritative NPC rejected fail-closed")
	_check(str(rej_npc_mut.get("code", "")) == "unauthorized_character_mutation", "Remote NPC mutation code == unauthorized_character_mutation")

	# 6d. Cross-actor payload smuggling on own actor -> REJECTED
	var rej_smuggle: Dictionary = host_net.call("receive_character_mutation_from_peer", 2, {
		"protocol_version": CharacterReplicationController.PROTOCOL_VERSION,
		"character_schema_version": CharacterReplicationController.CHARACTER_SCHEMA_VERSION,
		"kind": "appearance_patch",
		"stable_id": "player_peer_2",
		"owner_actor_id": "player_hero",
		"patch": {"hairColorHex": "#112233"},
	})
	_check(not bool(rej_smuggle.get("ok", true)), "Cross-actor owner_actor_id smuggling rejected fail-closed")
	_check(str(rej_smuggle.get("code", "")) == "unauthorized_character_mutation", "Smuggling code == unauthorized_character_mutation")

	# 6e. Wrong protocol version (v99 and v1) on host mutation & client ingestion -> REJECTED
	var rej_proto_99: Dictionary = host_net.call("receive_character_mutation_from_peer", 2, {
		"protocol_version": 99,
		"character_schema_version": CharacterReplicationController.CHARACTER_SCHEMA_VERSION,
		"kind": "appearance_patch",
		"stable_id": "player_peer_2",
		"patch": {"hairColorHex": "#112233"},
	})
	_check(not bool(rej_proto_99.get("ok", true)), "Protocol v99 mutation rejected fail-closed")
	_check(str(rej_proto_99.get("code", "")) == "version_mismatch", "Protocol v99 code == version_mismatch")

	var bad_ver_pkt: Dictionary = pkt_late_b.duplicate(true)
	bad_ver_pkt["protocol_version"] = 99
	var rej_client_ver: Dictionary = client_a_net.call("receive_character_packet_from_peer", bad_ver_pkt, 1)
	_check(not bool(rej_client_ver.get("ok", true)), "Client rejects protocol v99 replication packet fail-closed")
	_check(str(rej_client_ver.get("code", "")) == "version_mismatch", "Client v99 packet code == version_mismatch")

	# 6f. Spoofed non-authority sender peer_id=3 -> REJECTED
	var rej_spoof: Dictionary = client_a_net.call("receive_character_packet_from_peer", pkt_late_b, 3)
	_check(not bool(rej_spoof.get("ok", true)), "Client rejects packet from non-authority peer 3")
	_check(str(rej_spoof.get("code", "")) == "unauthorized_character_mutation", "Spoofed sender code == unauthorized_character_mutation")

	# 6g. Stale/out-of-order revision rollback -> REJECTED
	var rej_rollback: Dictionary = client_a_net.call("receive_character_packet_from_peer", pkt_init_a, 1)
	_check(not bool(rej_rollback.get("ok", true)), "Client rejects stale out-of-order revision rollback packet")
	_check(str(rej_rollback.get("code", "")) == "stale_revision_rollback", "Rollback rejection code == stale_revision_rollback")

	# 6h. Tampered packet digest -> REJECTED
	var tampered_wire: Dictionary = pkt_reconn.duplicate(true)
	var tw_hero: Dictionary = (tampered_wire["actors"] as Dictionary)["player_hero"] as Dictionary
	(tw_hero["appearance_recipe"] as Dictionary)["hairColorHex"] = "#00ff00"
	var rej_wire_tamper: Dictionary = client_a_net.call("receive_character_packet_from_peer", tampered_wire, 1)
	_check(not bool(rej_wire_tamper.get("ok", true)), "Client rejects tampered wire packet")
	_check(str(rej_wire_tamper.get("code", "")) == "packet_digest_mismatch", "Tampered wire code == packet_digest_mismatch")

	# Verify ZERO state corruption on host and client after all security attacks
	_check(
		CharacterSaveAdapter.compute_canonical_digest(host_rep.get_authoritative_state("player_hero"))
		== CharacterSaveAdapter.compute_canonical_digest(host_hero_before_attacks),
		"Host player_hero 100% uncorrupted after unauthorized mutation attempts"
	)
	_check(
		CharacterSaveAdapter.compute_canonical_digest(host_rep.get_authoritative_state("npc_customs_clerk_noel"))
		== CharacterSaveAdapter.compute_canonical_digest(host_noel_before_attacks),
		"Host NPC Noel 100% uncorrupted after unauthorized mutation attempts"
	)
	_check(
		CharacterSaveAdapter.compute_canonical_digest(client_a_rep.get_client_replicated_state("player_hero"))
		== CharacterSaveAdapter.compute_canonical_digest(client_a_hero_before_attacks),
		"Client A player_hero 100% uncorrupted after bad-version/spoof/rollback/tamper attacks"
	)
	_check(_rejected_signal_codes.has("unauthorized_character_mutation"), "NetSession emitted character_mutation_rejected for unauthorized mutation")
	_check(_rejected_signal_codes.has("version_mismatch"), "NetSession emitted character_mutation_rejected for version_mismatch")
	_check(_rejected_signal_codes.has("stale_revision_rollback"), "NetSession emitted character_mutation_rejected for stale_revision_rollback")

	# =========================================================================
	# 7. Strict Teardown: 0 Orphan Nodes & 0 RID Leaks
	# =========================================================================
	host_net.leave_session()
	client_a_net.leave_session()
	client_b_net.leave_session()
	root.remove_child(host_net)
	host_net.free()
	root.remove_child(client_a_net)
	client_a_net.free()
	root.remove_child(client_b_net)
	client_b_net.free()

	if hub != null and is_instance_valid(hub):
		hub.call("cleanup")
		world_root.remove_child(hub)
		hub.free()
	root.remove_child(world_root)
	world_root.free()

	slots.call("cleanup")
	root.remove_child(slots)
	slots.free()
	_purge_dir(test_dir)

	await process_frame
	await process_frame

	var orphan_count: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var final_render_objects: int = int(
		RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME)
	)
	var final_video_mem: int = int(
		RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED)
	)
	_check(orphan_count == 0, "0 orphan nodes on teardown", "orphans=%d" % orphan_count)
	_check(
		final_render_objects <= base_render_objects,
		"0 leaked render objects/RIDs on teardown",
		"base=%d final=%d" % [base_render_objects, final_render_objects]
	)
	_check(
		final_video_mem <= base_video_mem,
		"0 leaked video memory on teardown",
		"base=%d final=%d" % [base_video_mem, final_video_mem]
	)

	print("WP-AC29 Results: passed=%d failed=%d orphans=%d" % [_passed, _failed, orphan_count])
	if _failed > 0:
		for fmsg: String in _failures:
			print("  FAILED: %s" % fmsg)
		quit(1)
	else:
		print("WP-AC29 ALL CHECKS PASSED")
		quit(0)
