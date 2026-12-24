extends SceneTree

## godot --headless --path godot --script res://tests/headless_m3_05_npc_population.gd
## M3-05: 1,000-resident 3-tier simulation / 4-tier presentation crowd runtime.
const Registry = preload("res://scripts/npc_population/npc_population_registry.gd")
const Population = preload("res://scripts/npc_population/npc_population_runtime.gd")
const Tier = preload("res://scripts/npc_population/npc_tier_policy.gd")
const Schedule = preload("res://scripts/npc_population/npc_schedule.gd")
const Outfit = preload("res://scripts/seed_npc_outfit.gd")
const OutfitLOD = preload("res://scripts/seed_npc_outfit_lod.gd")
const Wardrobe = preload("res://scripts/seed_wardrobe_runtime.gd")
const WORLD := 20261224
const COUNT := 1000
const DT := 1.0 / 30.0
const PLAZA := Vector3(0, 0, 0)

var _passed := 0
var _failed := 0
var _budget_lines: Array[String] = []


func _initialize() -> void:
	_run.call_deferred()


func _check(cond: bool, label: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		printerr("FAIL: ", label, "" if detail.is_empty() else " (%s)" % detail)


func _orphans() -> int:
	return int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))


func _nodes() -> int:
	return int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT))


func _run() -> void:
	var orphan_start := _orphans()
	var node_start := _nodes()
	_roster()
	_hysteresis_policy()
	var ecology := SeedNpcEcologyRuntime.new()
	root.add_child(ecology)
	var t0 := Time.get_ticks_msec()
	var spawned := ecology.spawn_npc_population(COUNT, {"world_seed": WORLD, "quality": "High", "hours_per_second": 0.0})
	_check(spawned.get("ok", false), "population spawned")
	var population: Population = ecology.get_npc_population()
	_check(population != null and population.registry.count == COUNT, "1,000 residents registered")
	_check(population.get_summary().sim.SIM_ABSTRACT == COUNT and population.get_summary().sim_nodes == 0,
		"abstract residents own zero scene nodes before the first tick")
	print("M3-05 setup_ms=", Time.get_ticks_msec() - t0)
	_tiers(ecology, population)
	_hysteresis_runtime(ecology, population)
	_focus(ecology, population)
	var reference := _quality_invariance(ecology, population)
	_save_restore(ecology, population, reference)
	_pool_recycle(ecology, population)
	_settle(ecology, PLAZA, 12)
	_abstract_cost(population)
	var batch: Node3D = population.get_impostor_batch()
	var mm_ref: WeakRef = weakref(batch.multimesh)
	var mesh_ref: WeakRef = weakref(batch.multimesh.mesh)
	ecology.clear_actors()
	_check(ecology.get_npc_population() == null, "clear_actors tears the population down")
	_check(mm_ref.get_ref() == null and mesh_ref.get_ref() == null, "impostor MultiMesh and mesh RIDs released")
	root.remove_child(ecology)
	ecology.free()
	await process_frame
	var orphan_delta := _orphans() - orphan_start
	var node_delta := _nodes() - node_start
	_check(orphan_delta == 0, "orphan_delta == 0", str(orphan_delta))
	_check(node_delta == 0, "node_delta == 0", str(node_delta))
	for line: String in _budget_lines:
		print(line)
	print("M3-05 npc_population passed=%d failed=%d orphan_delta=%d node_delta=%d" % [_passed, _failed, orphan_delta, node_delta])
	quit(0 if _failed == 0 else 1)


func _roster() -> void:
	var a := Registry.new()
	var b := Registry.new()
	var c := Registry.new()
	var t0 := Time.get_ticks_msec()
	_check(a.generate(WORLD, COUNT), "roster generated")
	var gen_ms := Time.get_ticks_msec() - t0
	_check(b.generate(WORLD, COUNT) and a.digest == b.digest, "fixed seed replays the same roster digest")
	_check(c.generate(WORLD + 1, COUNT) and c.digest != a.digest, "different seed yields a different roster")
	var identical := true
	for i: int in COUNT:
		if a.identity_of(i) != b.identity_of(i):
			identical = false
	_check(identical, "1,000 identities identical across replays")
	_check(not a.generate(WORLD, 0) and not a.generate(-5, COUNT), "invalid roster requests rejected")
	a.generate(WORLD, COUNT)
	var races := {}
	var slots_used := {}
	var full_seven := 0
	var invalid := 0
	var unfit := 0
	var ids := {}
	for i: int in COUNT:
		var race := a.race_of(i)
		races[race] = int(races.get(race, 0)) + 1
		ids[a.ids[i]] = true
		var loadout := a.loadout_of(i)
		if loadout.size() == 7:
			full_seven += 1
		if not Outfit.validate_loadout(race, loadout).ok:
			invalid += 1
		for slot: String in loadout:
			slots_used[slot] = true
			if not Wardrobe.inspect_fit(race, loadout[slot], slot).ok:
				unfit += 1
		var core := 0
		for slot: String in ["upper_outfit", "lower_outfit", "footwear_shoes"]:
			if not Outfit.slot_options(race, slot).is_empty():
				core += 1 if loadout.has(slot) else 0
			else:
				core += 1
		if core != 3:
			invalid += 1
	_check(ids.size() == COUNT, "stable ids unique")
	_check(races.size() == 17, "all 17 admitted races present", str(races.size()))
	_check(slots_used.size() == 7, "all 7 slots worn across the roster", str(slots_used.keys()))
	_check(invalid == 0, "every 7-slot loadout validates (zero intersections)", str(invalid))
	_check(unfit == 0, "zero incompatible race/slot pairs", str(unfit))
	_check(full_seven > 0, "residents wear the full 7-slot loadout", str(full_seven))
	var cultures := {}
	for i: int in COUNT:
		cultures[a.culture_of(i)] = true
	_check(cultures.size() == Registry.CULTURE_SHARE.size(), "every culture district populated")
	print("M3-05 roster gen_ms=%d races=%d seven_slot=%d digest=%s" % [gen_ms, races.size(), full_seven, a.digest.left(16)])


func _hysteresis_policy() -> void:
	var profile := Tier.profile("High")
	var limits := [float(profile.hero_m), float(profile.reduced_m), float(profile.impostor_m)]
	var held := Tier.banded(11.0, -1, limits)
	var flips := 0
	for k: int in 200:
		var next := Tier.banded(12.0 + sin(k * 0.7) * 1.5, held, limits)
		if next != held:
			flips += 1
		held = next
	_check(flips == 0, "vis tier holds while jittering across the hero boundary", str(flips))
	_check(Tier.banded(15.0, Tier.Vis.HERO_7SLOT, limits) == Tier.Vis.REDUCED_OUTFIT, "vis demotes past limit + margin")
	_check(Tier.banded(11.9, Tier.Vis.REDUCED_OUTFIT, limits) == Tier.Vis.HERO_7SLOT, "vis promotes at the limit")
	var sim := Tier.sim_tier(15.0, -1, false)
	flips = 0
	for k: int in 200:
		var next := Tier.sim_tier(16.0 + sin(k * 1.3) * 1.8, sim, false)
		flips += 1 if next != sim else 0
		sim = next
	_check(flips == 0, "sim tier holds across the SIM_FULL boundary", str(flips))
	_check(Tier.sim_tier(500.0, Tier.Sim.ABSTRACT, true) == Tier.Sim.FULL, "focus forces SIM_FULL")
	_check(OutfitLOD.band(12.0) == OutfitLOD.Band.NEAR and OutfitLOD.band(80.01) == OutfitLOD.Band.CULLED,
		"legacy outfit LOD bands unchanged")
	_check(OutfitLOD.presentation_slots(true).size() == 7 and OutfitLOD.presentation_slots(false).size() == 3,
		"hero wears 7 slots, reduced wears 3")


func _settle(ecology: SeedNpcEcologyRuntime, at: Vector3, frames: int = 12) -> void:
	for f: int in frames:
		ecology.step_visuals(DT, {}, at)


func _tiers(ecology: SeedNpcEcologyRuntime, population: Population) -> void:
	_settle(ecology, PLAZA)
	var s := population.get_summary()
	var b: Dictionary = s.budgets
	_check(s.vis.VIS_HERO_7SLOT > 0 and s.vis.VIS_HERO_7SLOT <= b.hero_cap, "hero tier populated within budget", str(s.vis))
	_check(s.vis.VIS_REDUCED_OUTFIT > 0 and s.vis.VIS_REDUCED_OUTFIT <= b.reduced_cap, "reduced tier within budget", str(s.vis))
	_check(s.vis.VIS_IMPOSTOR_BATCH > 0 and s.vis.VIS_IMPOSTOR_BATCH <= b.impostor_cap, "impostor tier within budget", str(s.vis))
	_check(s.vis.VIS_CULLED > 0, "far residents culled", str(s.vis))
	_check(s.sim.SIM_FULL > 0 and s.sim.SIM_MEDIUM > 0 and s.sim.SIM_ABSTRACT > 0, "all three sim tiers active", str(s.sim))
	_check(s.sim_nodes == s.sim.SIM_FULL + s.sim.SIM_MEDIUM, "only FULL/MEDIUM residents own scene nodes")
	_check(s.live_rigs == s.vis.VIS_HERO_7SLOT + s.vis.VIS_REDUCED_OUTFIT, "one pooled rig per hero/reduced resident")
	_check(s.impostor_instances == s.vis.VIS_IMPOSTOR_BATCH, "one MultiMesh instance per impostor")
	_check(s.mount_failures.is_empty(), "every catalog garment mounted", str(s.mount_failures.slice(0, 4)))
	var reg: Registry = population.registry
	var hero_ok := true
	var reduced_ok := true
	var rigs_ok := true
	var faces := {}
	for i: int in reg.count:
		var id := reg.ids[i]
		var vis := population.get_vis_tier(id)
		var sim := population.get_sim_tier(id)
		if vis <= Tier.Vis.REDUCED_OUTFIT and sim == Tier.Sim.ABSTRACT:
			rigs_ok = false
		if vis == Tier.Vis.HERO_7SLOT:
			var handle := population.get_rig_handle(id)
			var mounted: Dictionary = handle.get("mounted", {})
			if mounted.keys().size() != reg.loadout_of(i).size():
				hero_ok = false
			for slot: String in mounted:
				if mounted[slot].asset_id != reg.loadout_of(i)[slot]:
					hero_ok = false
			var assembler: CharacterAssembler = handle.assembler
			if assembler.get_mounted_records().size() != mounted.size():
				hero_ok = false
			var body: Node3D = handle.body
			if body == null or body.get_meta("r6_body_race_id") != reg.race_of(i):
				hero_ok = false
			var look := population.get_appearance(id)
			faces["%s|%s|%s" % [look.face_preset_id, look.hairstyle_id, look.skin_palette_id]] = true
		elif vis == Tier.Vis.REDUCED_OUTFIT:
			var mounted_r: Dictionary = population.get_rig_handle(id).get("mounted", {})
			for slot: String in mounted_r:
				if not slot in OutfitLOD.REDUCED_SLOTS:
					reduced_ok = false
			if mounted_r.size() != reg.loadout_of(i, OutfitLOD.REDUCED_SLOTS).size():
				reduced_ok = false
	_check(hero_ok, "hero rigs wear the exact registry 7-slot loadout on the race's fitted body")
	_check(reduced_ok, "reduced rigs wear only upper/lower/headgear layers")
	_check(rigs_ok, "no abstract resident holds a rig")
	_check(faces.size() >= mini(s.vis.VIS_HERO_7SLOT, 3), "hero faces/hair/skin vary", str(faces.size()))
	var indices := population.get_impostor_indices()
	var batch: Node3D = population.get_impostor_batch()
	var colors_ok: bool = indices.size() == batch.active
	for k: int in indices.size():
		var i := indices[k]
		if not batch.instance_color(k).is_equal_approx(reg.primary_color[i]) or population.get_vis_tier(reg.ids[i]) != Tier.Vis.IMPOSTOR_BATCH:
			colors_ok = false
	_check(colors_ok, "impostor instances keep the resident culture color signature")


func _hysteresis_runtime(ecology: SeedNpcEcologyRuntime, population: Population) -> void:
	_settle(ecology, PLAZA, 4)
	var reg: Registry = population.registry
	var last_sim := PackedByteArray()
	var last_vis := PackedByteArray()
	var sim_changes := PackedInt32Array()
	var vis_changes := PackedInt32Array()
	last_sim.resize(reg.count)
	last_vis.resize(reg.count)
	sim_changes.resize(reg.count)
	vis_changes.resize(reg.count)
	sim_changes.fill(0)
	vis_changes.fill(0)
	for i: int in reg.count:
		last_sim[i] = population.get_sim_tier(reg.ids[i])
		last_vis[i] = population.get_vis_tier(reg.ids[i])
	var vis_before := population.vis_transitions
	for k: int in 60:
		_settle(ecology, PLAZA + Vector3(0.4 * sin(k * 0.9), 0, 0.4 * cos(k * 1.1)), 4)
		for i: int in reg.count:
			var sim := population.get_sim_tier(reg.ids[i])
			var vis := population.get_vis_tier(reg.ids[i])
			if sim != last_sim[i]:
				sim_changes[i] += 1
				last_sim[i] = sim
			if vis != last_vis[i]:
				vis_changes[i] += 1
				last_vis[i] = vis
	var oscillating := 0
	for i: int in reg.count:
		if sim_changes[i] > 1 or vis_changes[i] > 1:
			oscillating += 1
	_check(oscillating == 0, "no resident oscillates between tiers while the player jitters in place", str(oscillating))
	_check(population.vis_transitions - vis_before <= 2, "presentation tiers stay stable under jitter",
		str(population.vis_transitions - vis_before))


func _focus(ecology: SeedNpcEcologyRuntime, population: Population) -> void:
	var reg: Registry = population.registry
	var far_id := ""
	for i: int in reg.count:
		if population.get_sim_tier(reg.ids[i]) == Tier.Sim.ABSTRACT:
			far_id = reg.ids[i]
			break
	_check(population.set_focus(far_id, "dialogue"), "focus accepted")
	_check(not population.set_focus(far_id, "teleport") and not population.set_focus("nobody", "dialogue"), "bad focus rejected")
	_settle(ecology, PLAZA, 2)
	_check(population.get_sim_tier(far_id) == Tier.Sim.FULL and population.get_vis_tier(far_id) == Tier.Vis.HERO_7SLOT,
		"dialogue focus promotes a far resident to SIM_FULL + hero")
	var body := population.get_sim_body(far_id)
	_check(body != null and body.has_node("InteractSocket") and body.has_node("LookAtSocket"), "SIM_FULL exposes interaction sockets")
	var at: Vector3 = body.position if body != null else Vector3.ZERO
	var targets := population.get_interaction_targets(at, 2.0)
	_check(not targets.is_empty() and targets.any(func(t: Dictionary) -> bool: return t.npc_id == far_id), "focused resident is an interaction target")
	population.clear_focus(far_id)
	_settle(ecology, PLAZA, 2)
	_check(population.get_sim_tier(far_id) == Tier.Sim.ABSTRACT and population.get_sim_body(far_id) == null,
		"released focus returns the resident to SIM_ABSTRACT with no node")


func _quality_invariance(ecology: SeedNpcEcologyRuntime, population: Population) -> Dictionary:
	var reference := {"digest": population.state_digest(), "snapshot": population.export_snapshot(),
		"roster": population.registry.digest}
	var identity_probe := {}
	for i: int in [0, 1, 250, 500, 999]:
		identity_probe[i] = population.registry.identity_of(i)
	for level: String in Tier.QUALITY_LEVELS:
		_check(ecology.set_npc_population_quality(level), "quality %s accepted" % level)
		_settle(ecology, PLAZA, 10)
		var s := population.get_summary()
		var b: Dictionary = s.budgets
		_check(s.vis.VIS_HERO_7SLOT <= b.hero_cap and s.vis.VIS_REDUCED_OUTFIT <= b.reduced_cap
			and s.vis.VIS_IMPOSTOR_BATCH <= b.impostor_cap, "%s budgets respected" % level, str(s.vis))
		_check(s.resident_count == COUNT and s.roster_digest == reference.roster, "%s keeps 1,000 identities" % level)
		_check(population.state_digest() == reference.digest, "%s keeps schedule authority" % level)
		_check(population.export_snapshot() == reference.snapshot, "%s save snapshot identical" % level)
		_check(s.mount_failures.is_empty(), "%s mounts every garment" % level)
		var same := true
		for i: int in identity_probe:
			if population.registry.identity_of(i) != identity_probe[i]:
				same = false
		_check(same, "%s keeps outfit ids" % level)
		_budget_lines.append("M3-05 budget %-6s hero=%d/%d@%.0fm reduced=%d/%d@%.0fm impostor=%d/%d@%.0fm culled=%d sim=%d/%d/%d rigs=%d" % [
			level, s.vis.VIS_HERO_7SLOT, b.hero_cap, b.hero_m, s.vis.VIS_REDUCED_OUTFIT, b.reduced_cap, b.reduced_m,
			s.vis.VIS_IMPOSTOR_BATCH, b.impostor_cap, b.impostor_m, s.vis.VIS_CULLED,
			s.sim.SIM_FULL, s.sim.SIM_MEDIUM, s.sim.SIM_ABSTRACT, s.live_rigs])
	_check(not ecology.set_npc_population_quality("Cinematic"), "unknown quality rejected")
	ecology.set_npc_population_quality("High")
	return reference


func _save_restore(ecology: SeedNpcEcologyRuntime, population: Population, reference: Dictionary) -> void:
	var saved := ecology.export_npc_population()
	var disk: Dictionary = JSON.parse_string(JSON.stringify(saved))
	population.hours_per_second = 0.5
	_settle(ecology, PLAZA, 30)
	_check(population.state_digest() != reference.digest, "time advances the schedule")
	population.hours_per_second = 0.0
	_check(ecology.restore_npc_population(disk), "JSON snapshot restored in place")
	_check(population.state_digest() == reference.digest, "in-place restore replays the exact schedule state")
	_settle(ecology, PLAZA, 6)
	_check(population.get_summary().mount_failures.is_empty() and population.get_summary().live_rigs > 0, "restored crowd re-presents")
	var other := SeedNpcEcologyRuntime.new()
	root.add_child(other)
	other.spawn_npc_population(10, {"world_seed": 7, "quality": "Low"})
	_check(other.restore_npc_population(disk), "fresh runtime restores the 1,000-resident save")
	var replay: Population = other.get_npc_population()
	_check(replay.registry.digest == reference.roster and replay.state_digest() == reference.digest,
		"cross-runtime replay parity (Low quality)")
	_check(replay.quality == "Low" and replay.export_snapshot() == ecology.export_npc_population(), "quality is not saved state")
	var tampered: Dictionary = disk.duplicate(true)
	tampered.roster_digest = "0".repeat(64)
	_check(not other.restore_npc_population(tampered) and replay.state_digest() == reference.digest, "tampered roster rejected without side effects")
	tampered = disk.duplicate(true)
	tampered.world_seed = str(WORLD + 1)
	_check(not other.restore_npc_population(tampered), "wrong world seed rejected")
	tampered = disk.duplicate(true)
	tampered.focus = {"npcpop_x": "dialogue"}
	_check(not other.restore_npc_population(tampered), "unknown focus resident rejected")
	tampered = disk.duplicate(true)
	tampered.erase("world_hours")
	_check(not other.restore_npc_population(tampered), "partial snapshot rejected")
	root.remove_child(other)
	other.free()


func _pool_recycle(ecology: SeedNpcEcologyRuntime, population: Population) -> void:
	var pool: Node3D = population.get_rig_pool()
	var away := Vector3(5000, 0, 5000)
	_settle(ecology, away, 4)
	var s := population.get_summary()
	_check(s.live_rigs == 0 and s.sim_nodes == 0 and s.impostor_instances == 0, "everything released far from the city", str(s))
	_check(pool.spare_count() <= pool.spare_budget and pool.get_child_count() == 0, "parked rigs leave the tree")
	var orphans_parked := _orphans()
	var objects := int(Performance.get_monitor(Performance.OBJECT_COUNT))
	for cycle: int in 2:
		_settle(ecology, PLAZA, 4)
		_settle(ecology, away, 4)
	_check(pool.reused_total > 0, "pooled rigs are reused", str(pool.reused_total))
	_check(_orphans() == orphans_parked, "recycling leaves no new orphans", str(_orphans() - orphans_parked))
	var object_delta := int(Performance.get_monitor(Performance.OBJECT_COUNT)) - objects
	_check(object_delta == 0, "recycling leaks no objects", str(object_delta))
	_settle(ecology, PLAZA, 4)


func _abstract_cost(population: Population) -> void:
	var t0 := Time.get_ticks_usec()
	for k: int in 10:
		population.classify(PLAZA)
	var classify_us := (Time.get_ticks_usec() - t0) / 10
	var reg: Registry = population.registry
	t0 = Time.get_ticks_usec()
	var acc := Vector3.ZERO
	for i: int in reg.count:
		acc += population.authoritative_position(i)
	var abstract_us := Time.get_ticks_usec() - t0
	_check(abstract_us < 50000, "1,000 abstract schedule updates are cheap", "%d us" % abstract_us)
	_check(classify_us < 20000, "steady-state 1,000-resident classify stays cheap", "%d us" % classify_us)
	print("M3-05 cost classify_1000_us=%d abstract_1000_us=%d" % [classify_us, abstract_us])
