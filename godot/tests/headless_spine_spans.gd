extends SceneTree

## WP-A4 Single-Spine Acceptance Suite: Multi-Bay Sculpted Spans, Deep-Gorge Piers
## & Bridgehead Approach Framing (`SeedModularSpanAssembler`).
##
## Run:
##   godot --headless --path godot --script res://tests/headless_spine_spans.gd

const Assembler = preload("res://scripts/seed_modular_span_assembler.gd")
const HydratorScript = preload("res://scripts/seed_asset_hydrator.gd")
const WorldgenConfig = preload("res://scripts/seed_worldgen_config.gd")

const SWEEP_LENGTHS: Array[float] = [4.0, 8.0, 12.0, 16.0, 24.0, 36.0, 60.0, 80.0, 120.0]
const SWEEP_CULTURES: Array[StringName] = [
	&"greyharbor",
	&"frostgate",
	&"ironvein",
	&"dawncrest",
	&"whitebirch",
	&"neutral",
]

var _checks: int = 0
var _failures: int = 0
var _failure_msgs: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, label: String, detail: String = "") -> void:
	_checks += 1
	if not cond:
		_failures += 1
		var msg: String = label if detail.is_empty() else ("%s (%s)" % [label, detail])
		_failure_msgs.append(msg)
		printerr("SPINE_SPANS_FAIL: ", msg)


func _run() -> void:
	if DisplayServer.get_name().to_lower() != "headless":
		printerr("SPINE_SPANS_FAIL: Must run strictly with godot --headless")
		quit(1)
		return

	await process_frame

	var spans_cfg: Dictionary = WorldgenConfig.get_section("spans")
	var scale_min: float = float(spans_cfg.get("scale_min", 0.92))
	var scale_max: float = float(spans_cfg.get("scale_max", 1.08))
	var abutment_max: float = float(spans_cfg.get("abutment_max_m", 3.0))
	var joint_step_max: float = float(spans_cfg.get("joint_step_max_m", 0.05))
	var max_pier_gap_tol: float = float(spans_cfg.get("max_pier_gap_m", 0.005))
	var max_draw_calls: int = int(spans_cfg.get("max_draw_calls_per_bridge", 6))
	var pier_embed_m: float = float(spans_cfg.get("pier_embed_m", 0.5))

	_check(spans_cfg.get("max_span_length_m", "MISSING") == null,
		"worldgen_tuning spans.max_span_length_m is null (zero ceiling)", str(spans_cfg.get("max_span_length_m", "MISSING")))

	# 1. Verify measured catalog SSOT loaded cleanly
	var cat: Dictionary = Assembler.load_span_catalog()
	_check(not cat.is_empty(), "Loaded res://data/span_catalog.v1.json")
	_check(str(cat.get("status", "")) == "measured", "Catalog status is measured", str(cat.get("status", "")))
	var cat_entries: Array = cat.get("entries", []) as Array if (cat.get("entries", null) is Array) else []
	var cat_by_id: Dictionary = {}
	var not_a_span_count: int = 0
	for ev: Variant in cat_entries:
		if ev is Dictionary:
			var ed: Dictionary = ev as Dictionary
			cat_by_id[str(ed.get("glb_id", ""))] = ed
			if str(ed.get("tileability", "")) == "not_a_span":
				not_a_span_count += 1
	_check(cat_entries.size() >= 25, "Catalog classifies >= 25 bridge GLBs", str(cat_entries.size()))
	_check(not_a_span_count >= 4, "Catalog explicitly classifies ruins/non-spans as not_a_span", str(not_a_span_count))
	_check((cat.get("pier_supports", []) as Array).size() >= 4, "Catalog includes >= 4 sculpted pier_supports")
	_check((cat.get("abutment_wings", []) as Array).size() >= 2, "Catalog includes >= 2 sculpted abutment_wings")
	_check((cat.get("bridgehead_lantern_piers", []) as Array).size() >= 4, "Catalog includes >= 4 sculpted bridgehead_lantern_piers")

	var hydrator: RefCounted = HydratorScript.new()
	var catalog_has_glbs: bool = bool(hydrator.call("has_formal_asset", "mc05_three_arch_stone_bridge"))
	_check(catalog_has_glbs, "SeedAssetHydrator resolves live catalog GLB assets")

	# 2. Sweep plan_bays over 4m..120m across all 5 cultures + neutral
	var sweep_ok: int = 0
	for c_name: StringName in SWEEP_CULTURES:
		for length_m: float in SWEEP_LENGTHS:
			var plan: Dictionary = Assembler.plan_bays(length_m, c_name, &"road_bridge")
			var glb_id: String = str(plan.get("glb_id", ""))
			var bays: int = int(plan.get("bays", 0))
			var scale: float = float(plan.get("scale", 0.0))
			var abut: float = float(plan.get("abutment_m", -1.0))
			var joint_step: float = float(plan.get("joint_step_m", 99.0))
			var solved_len: float = float(plan.get("solved_length_m", 0.0))
			var pier_ids: Array = plan.get("pier_ids", []) as Array if (plan.get("pier_ids", null) is Array) else []
			var tag: String = "%s@%.0fm" % [String(c_name), length_m]

			_check(not glb_id.is_empty() and cat_by_id.has(glb_id), "plan_bays returns catalog GLB: " + tag, glb_id)
			if catalog_has_glbs:
				_check(bool(hydrator.call("has_formal_asset", glb_id)), "plan_bays GLB exists on disk: " + tag, glb_id)
			var tile: String = str((cat_by_id.get(glb_id, {}) as Dictionary).get("tileability", "not_a_span"))
			_check(tile != "not_a_span", "plan_bays never selects not_a_span: " + tag, "%s:%s" % [glb_id, tile])
			if bays > 1:
				_check(tile == "tileable", "Multi-bay plan selects flat-deck tileable GLB: " + tag, "%s:%s bays=%d" % [glb_id, tile, bays])
			_check(bays >= 1, "plan_bays bays >= 1: " + tag, str(bays))
			_check(scale >= scale_min - 0.0005 and scale <= scale_max + 0.0005,
				"plan_bays scale in [%.2f, %.2f]: %s" % [scale_min, scale_max, tag], "%.4f" % scale)
			_check(abut >= -0.0005 and abut <= abutment_max + 0.0005,
				"plan_bays abutment in [0, %.2f]: %s" % [abutment_max, tag], "%.4f" % abut)
			_check(joint_step <= joint_step_max + 1e-5, "plan_bays deck joint step <= %.2fm: %s" % [joint_step_max, tag], "%.4f" % joint_step)
			_check(absf(solved_len - length_m) <= 0.05, "plan_bays solves exact span length: " + tag, "solved=%.3f req=%.3f" % [solved_len, length_m])
			_check(pier_ids.size() == bays + 1, "plan_bays emits bays+1 pier IDs: " + tag, "%d vs %d" % [pier_ids.size(), bays + 1])
			sweep_ok += 1

	print("PLAN_BAYS_SWEEP_OK combos=%d (lengths=%d cultures=%d)" % [sweep_ok, SWEEP_LENGTHS.size(), SWEEP_CULTURES.size()])

	# 3. Assemble 8m, 16m, and 36m deep-gorge (9.3m drop) bridges + Mount -> Unmount -> Mount cycle
	var gorge_sampler := func(x: float, _z: float) -> Dictionary:
		var ax: float = absf(x)
		var bank_y: float = 24.0 if x < 0.0 else 24.6
		if ax <= 10.5:
			return {"height_m": 15.0 + (ax / 10.5) * (ax / 10.5) * 2.2}
		if ax <= 18.0:
			var t: float = clampf((ax - 10.5) / 7.5, 0.0, 1.0)
			return {"height_m": lerpf(17.2, bank_y, t * t * (3.0 - 2.0 * t))}
		return {"height_m": bank_y}

	var shallow_sampler := func(x: float, _z: float) -> Dictionary:
		var ax: float = absf(x)
		if ax <= 3.0:
			return {"height_m": 16.5}
		if ax <= 8.0:
			return {"height_m": lerpf(16.5, 22.0, (ax - 3.0) / 5.0)}
		return {"height_m": 22.0}

	var test_specs: Array[Dictionary] = [
		{
			"id": "SpineBridge8m_Greyharbor",
			"a": Vector3(-4.0, 22.0, 0.0),
			"b": Vector3(4.0, 22.0, 0.0),
			"width_m": 6.4,
			"culture": &"greyharbor",
			"cls": &"road_bridge",
			"water_y": 18.5,
			"bed_sampler": shallow_sampler,
			"seed": 101,
			"expect_deep_gorge": false,
		},
		{
			"id": "SpineBridge16m_Dawncrest",
			"a": Vector3(-8.0, 22.0, 20.0),
			"b": Vector3(8.0, 22.0, 20.0),
			"width_m": 7.2,
			"culture": &"dawncrest",
			"cls": &"road_bridge",
			"water_y": 18.0,
			"bed_sampler": shallow_sampler,
			"seed": 202,
			"expect_deep_gorge": false,
		},
		{
			"id": "CopperRunVaultedBridge36m_Ironvein",
			"a": Vector3(-18.0, 24.0, 48.0),
			"b": Vector3(18.0, 24.6, 48.0),
			"width_m": 8.4,
			"culture": &"ironvein",
			"cls": &"road_bridge",
			"water_y": 19.3,
			"bed_sampler": gorge_sampler,
			"seed": 303,
			"expect_deep_gorge": true,
		},
	]

	var base_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	for cycle: int in range(2):
		var mounted: Array[Node3D] = []
		for spec: Dictionary in test_specs:
			var req: Dictionary = spec.duplicate(true)
			req["hydrator"] = hydrator
			var node: Node3D = Assembler.assemble(req)
			var sid: String = str(spec["id"])
			_check(node != null, "Cycle %d assemble() returned Node3D: %s" % [cycle, sid])
			if node == null:
				continue
			root.add_child(node)
			mounted.append(node)

		await process_frame

		for i: int in range(mounted.size()):
			var node: Node3D = mounted[i]
			var spec: Dictionary = test_specs[i]
			var sid: String = str(spec["id"])
			var diag: Dictionary = node.get_meta("diagnostics", {}) as Dictionary
			var dc: int = int(diag.get("visual_draw_calls", 99))
			var pier_gap: float = float(diag.get("max_pier_gap_m", 99.0))
			var bh_abuts: int = int(diag.get("bridgehead_abutments", 0))
			var bh_wings: int = int(diag.get("bridgehead_wing_count", 0))
			var bh_lamps: int = int(diag.get("bridgehead_lantern_count", 0))
			var glb_id: String = str(node.get_meta("catalog_bridge_glb_id", ""))

			_check(bool(diag.get("ok", false)), "Cycle %d diag.ok: %s" % [cycle, sid], str(diag.get("errors", [])))
			_check(not glb_id.is_empty(), "Cycle %d real catalog GLB bound: %s" % [cycle, sid], glb_id)
			_check(pier_gap <= max_pier_gap_tol, "Cycle %d max_pier_gap_m <= %.3fm: %s" % [cycle, max_pier_gap_tol, sid], "%.5f" % pier_gap)
			_check(dc >= 2 and dc <= max_draw_calls, "Cycle %d visual_draw_calls in [2, %d]: %s" % [cycle, max_draw_calls, sid], str(dc))
			_check(bh_abuts >= 2, "Cycle %d bridgehead_abutments >= 2: %s" % [cycle, sid], str(bh_abuts))
			_check(bh_wings >= 4, "Cycle %d sculpted bridgehead wing-walls >= 4: %s" % [cycle, sid], str(bh_wings))
			_check(bh_lamps >= 4, "Cycle %d sculpted bridgehead lanterns >= 4: %s" % [cycle, sid], str(bh_lamps))
			_check(int(diag.get("collider_count", 0)) >= 3, "Cycle %d Jolt colliders emitted: %s" % [cycle, sid], str(diag.get("collider_count", 0)))

			# Verify zero PrimitiveMesh/BoxMesh and full MultiMesh metadata on every child
			var prim_count: int = 0
			var bad_mm_meta: int = 0
			var non_catalog_meshes: int = 0
			for mmi_v: Node in node.find_children("*", "MultiMeshInstance3D", true, false):
				var mmi: MultiMeshInstance3D = mmi_v as MultiMeshInstance3D
				if mmi == null or mmi.multimesh == null:
					continue
				if mmi.multimesh.mesh is PrimitiveMesh:
					prim_count += 1
				if not mmi.has_meta("instance_transforms") or not mmi.has_meta("instance_transforms_12") or not mmi.custom_aabb.has_volume():
					bad_mm_meta += 1
				if str(mmi.get_meta("hydrated_from", "")) != "catalog":
					non_catalog_meshes += 1
			for mi_v: Node in node.find_children("*", "MeshInstance3D", true, false):
				var mi: MeshInstance3D = mi_v as MeshInstance3D
				if mi != null and mi.mesh is PrimitiveMesh:
					prim_count += 1
			_check(prim_count == 0, "Cycle %d zero PrimitiveMesh/BoxMesh: %s" % [cycle, sid], str(prim_count))
			_check(bad_mm_meta == 0, "Cycle %d MultiMesh custom_aabb + instance_transforms_12 present: %s" % [cycle, sid], str(bad_mm_meta))
			_check(non_catalog_meshes == 0, "Cycle %d 100%% catalog hydrated MultiMesh batches: %s" % [cycle, sid], str(non_catalog_meshes))

			if bool(spec.get("expect_deep_gorge", false)):
				var bays: int = int(diag.get("bays", 0))
				var shafts: int = int(diag.get("pier_shaft_count", 0))
				var precs: Array = diag.get("pier_records", []) as Array
				_check(bays >= 2, "Cycle %d 36m gorge bridge uses multi-bay layout: %s" % [cycle, sid], "bays=%d glb=%s" % [bays, glb_id])
				_check(shafts >= 6, "Cycle %d 36m 9.3m-gorge stacks >= 6 catalog pier slices: %s" % [cycle, sid], "shafts=%d" % shafts)
				var ungrounded_piers: int = 0
				for pr_v: Variant in precs:
					if pr_v is Dictionary:
						var pr: Dictionary = pr_v as Dictionary
						if float(pr.get("actual_bottom_y", 999.0)) > float(pr.get("bed_y", 0.0)) - pier_embed_m + max_pier_gap_tol:
							ungrounded_piers += 1
				_check(ungrounded_piers == 0, "Cycle %d every 36m gorge pier embeds <= bed_y - %.2fm" % [cycle, pier_embed_m], str(ungrounded_piers))

			if cycle == 0:
				print("  ASSEMBLE_OK %s glb=%s bays=%d scale=%.3f abut=%.2fm piers=%d(slices=%d,gap=%.4fm) wings=%d lamps=%d dc=%d" % [
					sid, glb_id, int(diag.get("bays", 0)), float(diag.get("scale", 1.0)),
					float(diag.get("abutment_m", 0.0)), int(diag.get("pier_count", 0)),
					int(diag.get("pier_shaft_count", 0)), pier_gap, bh_wings, bh_lamps, dc
				])

		for node: Node3D in mounted:
			Assembler.teardown_span(node)
		mounted.clear()
		await process_frame

	# 4. Also verify strict §2.5 contract call WITHOUT caller hydrator key
	var bare_node: Node3D = Assembler.assemble({
		"id": "BareContractBridge36m",
		"a": Vector3(-18.0, 24.0, 0.0),
		"b": Vector3(18.0, 24.6, 0.0),
		"width_m": 8.4,
		"culture": &"ironvein",
		"cls": &"road_bridge",
		"water_y": 19.3,
		"bed_sampler": gorge_sampler,
		"seed": 404,
	})
	_check(bare_node != null, "Bare §2.5 assemble(req) without caller hydrator succeeds")
	if bare_node != null:
		root.add_child(bare_node)
		await process_frame
		var bdiag: Dictionary = bare_node.get_meta("diagnostics", {}) as Dictionary
		_check(bool(bdiag.get("ok", false)), "Bare §2.5 assemble(req) diag.ok", str(bdiag.get("errors", [])))
		_check(int(bdiag.get("visual_draw_calls", 99)) <= max_draw_calls, "Bare §2.5 visual_draw_calls <= 6", str(bdiag.get("visual_draw_calls", 99)))
		_check(float(bdiag.get("max_pier_gap_m", 99.0)) <= max_pier_gap_tol, "Bare §2.5 max_pier_gap_m <= 0.005m", str(bdiag.get("max_pier_gap_m", 99.0)))
		Assembler.teardown_span(bare_node)
		await process_frame

	hydrator.call("clear_cache")
	await process_frame

	var end_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = end_orphans - base_orphans
	_check(orphan_delta == 0, "Mount -> unmount -> mount cycle orphan_delta == 0", "delta=%d" % orphan_delta)

	print("HEADLESS_SPINE_SPANS checks=%d failures=%d orphan_delta=%d" % [_checks, _failures, orphan_delta])
	if _failures > 0:
		for m: String in _failure_msgs:
			printerr("  - ", m)
	quit(1 if _failures > 0 else 0)
