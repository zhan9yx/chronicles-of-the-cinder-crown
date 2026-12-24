extends SceneTree

## godot --headless --path godot --script res://tests/headless_r6_npc_outfits.gd
const Outfit = preload("res://scripts/seed_npc_outfit.gd")
const LOD = preload("res://scripts/seed_npc_outfit_lod.gd")
const Wardrobe = preload("res://scripts/seed_wardrobe_runtime.gd")
const WORLD := 20261224
const HUMAN := "c2_rc_race_morningstar_human"

var failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(condition: bool, message: String) -> void:
	if not condition:
		failures.append(message)
		push_error(message)


func _run() -> void:
	var old_part := Node3D.new()
	var old_batch := MeshInstance3D.new()
	var stale := {"_outfit_hidden": [old_part], "_outfit_batches": [old_batch], "outfit_lod": 2}
	old_part.free()
	old_batch.free()
	LOD.invalidate(stale)
	_check(stale.outfit_lod == -1 and stale._outfit_hidden.is_empty() and stale._outfit_batches.is_empty(),
		"replaced NPC rig left stale outfit references")
	var presenter := NpcAppearancePresenter.new()
	presenter.configure(WORLD)
	var races := presenter._race_profiles_by_id.keys()
	races.sort()
	var specs: Array[Dictionary] = []
	var cultures := ["freeport", "steppe_nomad", "morningstar", "copperanvil", "ironthorn"]
	var roles := ["merchant", "scout", "civilian", "smith", "guard"]
	for i: int in range(1000):
		specs.append({
			"id": "r6_npc_%04d" % i, "culture_id": cultures[i % cultures.size()],
			"role": roles[i % roles.size()], "pin_race": true, "race_id": races[i % races.size()],
		})
	var first := presenter.resolve_settlement_identities(specs)
	var original := presenter.export_npc_outfits()
	_check(first.size() == 1000 and original.assignments.size() == 1000, "missing assignments")
	var compatible := {}
	var authored := 0
	for race: String in races:
		var eligible := {}
		for item: Dictionary in Outfit._compatible(race):
			eligible[item.id] = item
		compatible[race] = eligible
	for id: String in first:
		var npc: Dictionary = first[id]
		var count := 0
		for piece: Dictionary in npc.garment_pieces:
			if piece.source == Outfit.SOURCE:
				count += 1
				_check(compatible[npc.race_id].has(piece.garment_id), "unverified fit " + id)
		_check(count == (0 if compatible[npc.race_id].is_empty() else 1), "unsafe combination " + id)
		authored += count
	_check(authored > 0, "no production wardrobe options")
	specs.reverse()
	var other := NpcAppearancePresenter.new()
	var second := other.resolve_settlement_identities(specs, WORLD)
	_check(other.export_npc_outfits() == original, "reversed roster changed assignment")
	for id: String in first:
		_check(first[id].visual_signature == second[id].visual_signature, "non-deterministic appearance " + id)
	var serialized: Dictionary = JSON.parse_string(JSON.stringify(original))
	var third := NpcAppearancePresenter.new()
	third.configure(WORLD)
	# Introduce a new dominant cultural outfit, and change the available
	# formal choices. Saved garments must be played back without any draw.
	third._outfit_defs_by_id["test_new"] = {"id": "test_new", "pieces": []}
	for pool: Dictionary in third._cultural_pools:
		pool.outfits.push_front({"id": "test_new", "weight": 100000})
	for race: String in races:
		third._outfits._by_race[race] = []
	_check(third.restore_npc_outfits(serialized), "JSON replay rejected")
	var replay := third.resolve_settlement_identities(specs)
	_check(third.export_npc_outfits() == original, "catalog growth rerolled an old assignment")
	for id: String in first:
		_check(first[id].visual_signature == replay[id].visual_signature, "reload changed " + id)
	serialized.world_seed = str(WORLD + 1)
	_check(not third.restore_npc_outfits(serialized), "wrong world accepted")
	serialized.world_seed = str(WORLD)
	serialized.assignments[specs[0].id].garment_pieces = [{"garment_id": "incomplete"}]
	_check(not third.restore_npc_outfits(serialized) and third.export_npc_outfits() == original, "partial bad restore")
	var local_wins := 0
	var pairs := [{"id": "a", "cultures": ["local"], "host_slot": "headwear_hat"},
		{"id": "b", "cultures": ["other"], "host_slot": "headwear_hat"}]
	for i: int in range(1000):
		if Outfit._pick(pairs, "local", "", str(i), []).id == "a":
			local_wins += 1
	_check(local_wins > 800 and local_wins < 1000, "culture weighting did not bias the sample")
	_live(compatible)
	print("R6-14 replay=1000 eligible=%d weighted_local=%d failures=%d" % [authored, local_wins, failures.size()])
	quit(0 if failures.is_empty() else 1)


func _live(compatible: Dictionary) -> void:
	var ecology := SeedNpcEcologyRuntime.new()
	root.add_child(ecology)
	var spec := {"id": "r6_live", "culture_id": "freeport", "race_id": HUMAN, "pin_race": true, "role": "merchant"}
	var specs := [spec]
	for race: String in compatible:
		if race == HUMAN or compatible[race].is_empty():
			continue
		var probe := spec.duplicate()
		probe.id = "live_" + race
		probe.race_id = race
		specs.append(probe)
	ecology.spawn_npc_crowd(SeedAssetHydrator.new(), specs, {"world_seed": WORLD})
	var npc := ecology.get_npc_by_id("r6_live")
	var presenter := ecology.get_appearance_presenter()
	_check(ecology.get_npcs().size() == specs.size(), "missing fitted-body actor")
	for rec: Dictionary in ecology.get_npcs():
		var live := presenter.get_npc_loadout_summary(rec.id)
		var body: Node3D = rec.avatar_rig.skeleton.get_node_or_null("R6FittedBody")
		_check(live.authored_garment_ids.size() == 1 and live.mount_errors.is_empty(), "unmounted " + rec.entry_id + str(live.mount_errors))
		_check(body != null and body.visible and body.get_meta("r6_body_race_id") == rec.entry_id, "incorrect fitted body " + rec.entry_id)
		_check(not rec.node.get_meta("npc_exported_visual").visible, "welded body still visible " + rec.entry_id)
		_check(rec.avatar_rig.skeleton.has_node(Wardrobe.HALO_NODE) == (rec.entry_id == Wardrobe.AASIMAR), "species halo " + rec.entry_id)
	var summary := presenter.get_npc_loadout_summary("r6_live")
	_check(not npc.is_empty() and summary.get("authored_garment_ids", []).size() == 1, "live authored garment missing " + str(summary.get("mount_errors")))
	if npc.is_empty() or summary.get("authored_garment_ids", []).is_empty():
		ecology.free()
		return
	var chosen: String = summary.authored_garment_ids.front()
	var fitter: WearableFitter = npc.wearable_fitter
	var verified := false
	for key: String in fitter.get_v2_mounted_summary().items:
		var rec := fitter.get_v2_mount_record(key)
		if rec.item_id == chosen:
			for anchor: Node3D in rec.mounted_nodes:
				if anchor is BoneAttachment3D and anchor.get_meta("r6_wardrobe_asset_id", "") == chosen:
					for mesh: MeshInstance3D in anchor.find_children("*", "MeshInstance3D", true, false):
						if mesh.mesh is ArrayMesh and mesh.mesh.get_surface_count() > 0:
							verified = true
	_check(verified, "no authored bone mesh")
	var blocked := ecology.on_npc_equipment_event("r6_live", "gift", {"garment_id": "c3_ms_garment_suncrest_chancellor_surcoat"})
	_check(not blocked.ok and presenter.get_npc_loadout_summary("r6_live").authored_garment_ids.has(chosen), "blocked gift changed outfit")
	var saved := ecology.export_npc_outfits()
	var expected_levels := [0, 1, 1, 2, 2, 3, 0]
	for distance: float in [12.0, 12.01, 35.0, 35.01, 80.0, 80.01, 3.0]:
		ecology.step_visuals(0.016, {}, Vector3(distance, 0, 0))
		var expected: int = expected_levels.pop_front()
		_check(npc.outfit_lod == expected and npc.node.visible == (expected != LOD.Band.CULLED), "bad LOD " + str(distance))
		if expected == LOD.Band.FAR:
			_check(not npc._outfit_batches.is_empty(), "no far garment batch")
		else:
			_check(npc._outfit_batches.is_empty(), "orphan garment batches")
	_check(ecology.export_npc_outfits() == saved, "LOD changed wardrobe assignment")
	var disk: Dictionary = JSON.parse_string(JSON.stringify(saved))
	var dyed: Dictionary = saved.duplicate(true)
	var dye := "freeport_merchant_burgundy" if saved.assignments.r6_live.dye_palette_id != "freeport_merchant_burgundy" else "freeport_harbor_navy"
	dyed.assignments.r6_live.dye_palette_id = dye
	_check(ecology.restore_npc_outfits(dyed), "dye-only replay failed")
	_check(npc.wearable_fitter == fitter and npc.appearance_identity.dye_palette_id == dye, "dye-only replay replaced equipment")
	_check(ecology.restore_npc_outfits(disk) and ecology.export_npc_outfits() == saved, "disk palette replay changed assignment")
	var removal := ecology.on_npc_equipment_event("r6_live", "unequip", {"garment_id": chosen})
	_check(removal.get("ok", false) and ecology.export_npc_outfits() != saved, "removal not persisted")
	_check(ecology.restore_npc_outfits(saved), "live F9 restore rejected")
	var after := presenter.get_npc_loadout_summary("r6_live")
	_check(after.authored_garment_ids.has(chosen) and ecology.get_npcs().size() == specs.size(), "F9 failed to restore the same mesh")
	print("R6-14 live fitted races=", specs.size())
	ecology.free()
