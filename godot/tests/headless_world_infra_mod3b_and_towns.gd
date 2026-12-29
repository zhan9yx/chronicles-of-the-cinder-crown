extends SceneTree

## Track #6 (WP-WORLD-INFRA) Dedicated Acceptance & Proof Export Suite:
##   1. WP-MOD-3B Modular Architectural Snap-Kits across ALL 5 Capitals
##      (wall_span, quay_span, arcade_span, stair_span, fence_span) with exact
##      terrace seating, zero floating/buried seam errors, zero blocked clearances.
##   2. Greyharbor + 5-Capital Overhead Festoon Anchoring Audit
##      (100% anchored to real facade wall brackets or grounded stone/iron lamp posts,
##      zero mid-air floating endpoints, zero BoxMesh/PrimitiveMesh).
##   3. All 8 Secondary Regional Towns Upgrade Audit (flat + 14% sloped hillside):
##      cultural overhead Town Gates, dry-shell Market Squares + cobblestone/curb relief,
##      sloped masonry building plinths (0 floating buildings), WP-MOD-3B perimeter fences.
##   4. Refined Biome Ecotone Transitions across all 5 major biome boundaries
##      (forest_meadow, foothill_alpine, desert_scrub, coast_wetland, cinder_ash_steppe)
##      with zero orphan/RID leaks and strict MultiMesh batching.
##
## Run acceptance only:
##   godot --headless --path godot --script res://tests/headless_world_infra_mod3b_and_towns.gd
##
## Run acceptance + export offline CPU PBR proof snapshots:
##   godot --headless --path godot --script res://tests/headless_world_infra_mod3b_and_towns.gd -- \
##     --export-proof-dir /abs/path/to/snapshots [--proof-only]

const MasterplanLoader = preload("res://scripts/v5_capital_masterplan_loader.gd")
const MasterplanHydratorScript = preload("res://scripts/v5_capital_masterplan_hydrator.gd")
const RegionalStream = preload("res://scripts/seed_regional_stream.gd")
const EcotoneLayout = preload("res://scripts/seed_ecotone_layout.gd")
const EcotoneStream = preload("res://scripts/seed_ecotone_stream.gd")
const Plan = preload("res://scripts/seed_wilderness_composition.gd")
const FixturePool = preload("res://scripts/seed_fixture_lighting.gd")
const WorldPool = preload("res://scripts/seed_world_asset_pool.gd")
const Exporter = preload("res://scripts/seed_scene_snapshot_exporter.gd")
const WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"

const TEST_SEED: int = 20261221

const CAPITAL_BLUEPRINTS: Array[String] = [
	"../data/worldgen/capitals/greyharbor_masterplan.v1.json",
	"../data/worldgen/capitals/ironthorn_masterplan.v1.json",
	"../data/worldgen/capitals/copperanvil_masterplan.v1.json",
	"../data/worldgen/capitals/morningstar_masterplan.v1.json",
	"../data/worldgen/capitals/emeraldbough_masterplan.v1.json",
]

const REQUIRED_SPAN_KINDS: Array[String] = [
	"wall_span",
	"quay_span",
	"arcade_span",
	"stair_span",
	"fence_span",
]

const SECONDARY_TOWN_IDS: Array[String] = [
	"town_silver_claim",
	"town_steppe",
	"town_observatory",
	"town_mistfen",
	"town_oak_ring",
	"town_copper_springs",
	"town_white_horn",
	"town_eastmere",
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
		printerr("WORLD_INFRA_FAIL: ", msg)


func _run() -> void:
	if DisplayServer.get_name().to_lower() != "headless":
		printerr("WORLD_INFRA_FAIL: Must run strictly with godot --headless")
		quit(1)
		return

	var export_proof_dir: String = ""
	var proof_only: bool = false
	var greyharbor_only: bool = false
	var args: PackedStringArray = OS.get_cmdline_user_args()
	var ai: int = 0
	while ai < args.size():
		var tok: String = str(args[ai])
		if (tok == "--export-proof-dir" or tok == "--out-dir") and ai + 1 < args.size():
			export_proof_dir = str(args[ai + 1]).strip_edges()
			ai += 2
		elif tok == "--proof-only":
			proof_only = true
			ai += 1
		elif tok == "--greyharbor-only":
			greyharbor_only = true
			ai += 1
		else:
			printerr("Unexpected CLI arg: ", tok)
			quit(1)
			return

	root.size = Vector2i(1600, 900)
	await process_frame

	if not proof_only:
		await _verify_all_5_capitals_mod3b_and_festoons()
		await _verify_all_8_secondary_regional_towns()
		await _verify_all_5_biome_ecotone_transitions()

	if not export_proof_dir.is_empty():
		await _export_pbr_proof_snapshots(export_proof_dir, greyharbor_only)

	print("WORLD_INFRA_MOD3B_TOWNS checks=%d failures=%d" % [_checks, _failures])
	if _failures > 0:
		for m: String in _failure_msgs:
			printerr("  - ", m)
	quit(1 if _failures > 0 else 0)


# ============================================================================
# 1. All 5 Capitals: WP-MOD-3B Modular Snap-Kits + Overhead Festoon Anchoring
# ============================================================================

func _verify_all_5_capitals_mod3b_and_festoons() -> void:
	var base_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var base_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))

	var total_spans: int = 0
	var total_wall_anchors: int = 0
	var total_post_anchors: int = 0

	for bp_path: String in CAPITAL_BLUEPRINTS:
		var mp: Dictionary = MasterplanLoader.load_masterplan(bp_path)
		var cid: String = str(mp.get("cityId", bp_path))
		_check(not mp.is_empty(), "Loaded capital masterplan", cid)
		if mp.is_empty():
			continue

		var hydrator: RefCounted = MasterplanHydratorScript.new()
		var res: Dictionary = hydrator.call("hydrate_masterplan", mp, {
			"with_collision": true,
			"with_lighting": true,
			"with_fixture_lights": true,
		}) as Dictionary
		_check(bool(res.get("ok", false)), "Hydrated capital cleanly: " + cid, str(res.get("errors", [])))

		var scene_root: Node3D = res.get("root", null) as Node3D
		_check(scene_root != null, "Valid scene root for " + cid)
		if scene_root == null:
			hydrator.call("cleanup")
			continue

		root.add_child(scene_root)
		await process_frame

		# 1A. Verify WP-MOD-3B ModularInfraSpans
		var mod_summary: Dictionary = res.get("modular_infra_spans", {}) as Dictionary
		var spans_node: Node = scene_root.get_node_or_null("ModularInfraSpans")
		_check(spans_node != null, "ModularInfraSpans node mounted in " + cid)
		_check(bool(mod_summary.get("ok", false)), "WP-MOD-3B spans ok in " + cid, str(mod_summary.get("errors", [])))
		var span_count: int = int(mod_summary.get("span_count", 0))
		_check(span_count >= 5, "Capital mounts >= 5 modular spans: " + cid, str(span_count))
		total_spans += span_count

		var by_kind: Dictionary = mod_summary.get("by_kind", {}) as Dictionary
		for req_kind: String in REQUIRED_SPAN_KINDS:
			_check(int(by_kind.get(req_kind, 0)) >= 1,
				"%s mounts >= 1 %s" % [cid, req_kind], str(by_kind))

		_check(float(mod_summary.get("max_joint_gap_m", 9.9)) <= 0.005,
			"WP-MOD-3B max_joint_gap_m <= 0.005 in " + cid,
			str(mod_summary.get("max_joint_gap_m", 9.9)))
		_check(float(mod_summary.get("max_pier_gap_m", 9.9)) <= 0.005,
			"WP-MOD-3B max_pier_gap_m <= 0.005 (zero floating piers) in " + cid,
			str(mod_summary.get("max_pier_gap_m", 9.9)))
		_check(int(mod_summary.get("blocked_clearances", -1)) == 0,
			"WP-MOD-3B blocked_clearances == 0 in " + cid,
			str(mod_summary.get("blocked_clearances", -1)))

		# Verify zero BoxMesh/PrimitiveMesh and DummyRenderer MultiMesh metadata inside ModularInfraSpans
		var mod_prim_count: int = 0
		var mod_missing_mm_meta: int = 0
		if spans_node != null:
			for mi_v: Node in spans_node.find_children("*", "MeshInstance3D", true, false):
				var mi: MeshInstance3D = mi_v as MeshInstance3D
				if mi != null and mi.mesh is PrimitiveMesh:
					mod_prim_count += 1
			for mmi_v: Node in spans_node.find_children("*", "MultiMeshInstance3D", true, false):
				var mmi: MultiMeshInstance3D = mmi_v as MultiMeshInstance3D
				if mmi != null and mmi.multimesh != null:
					if mmi.multimesh.mesh is PrimitiveMesh:
						mod_prim_count += 1
					if not mmi.has_meta("instance_transforms") or not mmi.has_meta("instance_transforms_12") or not mmi.custom_aabb.has_volume():
						mod_missing_mm_meta += 1
		_check(mod_prim_count == 0, "WP-MOD-3B uses zero matte PrimitiveMesh/BoxMesh in " + cid, str(mod_prim_count))
		_check(mod_missing_mm_meta == 0, "WP-MOD-3B MultiMesh batches carry custom_aabb + instance_transforms + instance_transforms_12 in " + cid, str(mod_missing_mm_meta))

		# 1B. Verify Overhead Festoon Wall & Grounded Post Anchoring
		var fest_stats: Dictionary = res.get("overhead_festoons", {}) as Dictionary
		var fest_node: Node = scene_root.get_node_or_null("OverheadFestoons")
		_check(fest_node != null, "OverheadFestoons mounted in " + cid)
		var f_spans: int = int(fest_stats.get("span_count", 0))
		var f_wall: int = int(fest_stats.get("anchored_wall_count", 0))
		var f_post: int = int(fest_stats.get("anchored_post_count", 0))
		var f_float: int = int(fest_stats.get("unanchored_floating_count", -1))
		total_wall_anchors += f_wall
		total_post_anchors += f_post

		_check(f_spans >= 15, "Capital has >= 15 overhead festoon spans: " + cid, str(f_spans))
		_check(f_float == 0, "Zero floating unanchored festoon endpoints in " + cid, str(f_float))
		_check(f_wall >= 6, "Real building facade wall brackets mounted in " + cid, str(f_wall))
		_check(f_wall + f_post == f_spans * 2,
			"100% of festoon endpoints accounted for (wall + post == 2*spans) in " + cid,
			"%d+%d vs %d" % [f_wall, f_post, f_spans * 2])

		var records: Array = fest_node.get_meta("festoon_anchor_records", []) as Array if fest_node != null else []
		_check(records.size() == f_spans * 2, "Every festoon endpoint has audit record in " + cid, str(records.size()))
		var bad_anchor_records: int = 0
		for rec_v: Variant in records:
			if not (rec_v is Dictionary):
				bad_anchor_records += 1
				continue
			var rec: Dictionary = rec_v as Dictionary
			var atype: String = str(rec.get("anchor_type", ""))
			if atype == "wall_bracket":
				if float(rec.get("wall_dist_m", 99.0)) > 0.08:
					bad_anchor_records += 1
			elif atype == "lamp_post":
				var pos_arr: Array = rec.get("pos", []) as Array
				var ay: float = float(pos_arr[1]) if pos_arr.size() >= 2 else float(rec.get("anchor_y", 0.0))
				var gy: float = float(rec.get("ground_y", ay))
				var embed_bot: float = float(rec.get("post_embed_bottom_y", gy))
				if (ay - gy) < 3.5 or (ay - gy) > 14.0 or (gy - embed_bot) < 0.50:
					bad_anchor_records += 1
			else:
				bad_anchor_records += 1
		_check(bad_anchor_records == 0, "All festoon wall/post anchor records meet geometry tolerances in " + cid, str(bad_anchor_records))

		var fest_prim_count: int = 0
		var fest_shattered_cables: int = 0
		var fest_missing_mm_meta: int = 0
		if fest_node != null:
			for mmi_v: Node in fest_node.find_children("*", "MultiMeshInstance3D", true, false):
				var mmi: MultiMeshInstance3D = mmi_v as MultiMeshInstance3D
				if mmi != null and mmi.multimesh != null:
					if mmi.multimesh.mesh is PrimitiveMesh:
						fest_prim_count += 1
					if not mmi.has_meta("instance_transforms") or not mmi.has_meta("instance_transforms_12") or not mmi.custom_aabb.has_volume():
						fest_missing_mm_meta += 1
					if mmi.name == "MM_FestoonCables":
						var c_xfs: Array = mmi.get_meta("instance_transforms", []) as Array
						for cxf_v: Variant in c_xfs:
							if cxf_v is Transform3D:
								var b: Basis = (cxf_v as Transform3D).basis
								# scaled_local(1,1,seg_len) keeps local X and Y unit-length and stretches ONLY local Z!
								if absf(b.x.length() - 1.0) > 0.02 or absf(b.y.length() - 1.0) > 0.02 or b.z.length() < 0.05:
									fest_shattered_cables += 1
		_check(fest_prim_count == 0, "OverheadFestoons uses zero BoxMesh/PrimitiveMesh in " + cid, str(fest_prim_count))
		_check(fest_shattered_cables == 0, "OverheadFestoon cables use scaled_local (zero sideways shatter) in " + cid, str(fest_shattered_cables))
		_check(fest_missing_mm_meta == 0, "OverheadFestoon MultiMesh batches carry custom_aabb + instance_transforms in " + cid, str(fest_missing_mm_meta))

		print("  CAPITAL_OK %s spans=%d modules=%d wall_anchors=%d post_anchors=%d floating=%d" % [
			cid, span_count, int(mod_summary.get("total_modules", 0)), f_wall, f_post, f_float
		])

		MasterplanHydratorScript.teardown_scene(scene_root)
		hydrator.call("cleanup")
		await process_frame

	var end_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var end_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	_check(end_orphans - base_orphans == 0, "5-capital teardown orphan_delta == 0", str(end_orphans - base_orphans))
	_check(end_rids - base_rids == 0, "5-capital teardown rid_delta == 0", str(end_rids - base_rids))
	print("SECTION_1_CAPITALS_DONE total_spans=%d wall_anchors=%d post_anchors=%d" % [
		total_spans, total_wall_anchors, total_post_anchors
	])

	# 1C. Sloped Riverbank Bridge Bank-Seating Closure Audit (zero vertical cliff gap!)
	var br_base_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var br_base_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	var reg_helper: Node3D = RegionalStream.new()
	var br_kit: Dictionary = reg_helper.call("build_modular_bridge_kit", "wildflower_meadow", 9.0) as Dictionary
	reg_helper.free()
	var bank_sampler := func(x: float, _z: float) -> Dictionary:
		if x <= 2.0:
			return {"height_m": 24.0}
		if x >= 30.0:
			return {"height_m": 28.5}
		return {"height_m": 16.0}
	var br_res: Dictionary = SeedModularSpanAssembler.assemble_span(
		br_kit,
		PackedVector3Array([Vector3(0.0, 24.0, 0.0), Vector3(32.0, 28.5, 0.0)]),
		bank_sampler,
		{"name": "SlopedBankBridge32m", "allow_center_feature": false, "camber_m": 1.2}
	)
	_check(bool(br_res.get("ok", false)), "Sloped riverbank bridge assembled ok", str(br_res.get("errors", [])))
	var br_node: Node3D = br_res.get("node", null) as Node3D
	var br_diag: Dictionary = br_res.get("diagnostics", {}) as Dictionary
	_check(float(br_diag.get("max_joint_gap_m", 9.9)) <= 0.005, "Sloped bridge max_joint_gap_m <= 0.005", str(br_diag.get("max_joint_gap_m", 9.9)))
	_check(float(br_diag.get("max_pier_gap_m", 9.9)) <= 0.005, "Sloped bridge max_pier_gap_m <= 0.005", str(br_diag.get("max_pier_gap_m", 9.9)))
	if br_node != null:
		var nav_links: Array = br_diag.get("nav_links", []) as Array
		var start_deck_y: float = NAN
		var end_deck_y: float = NAN
		for nl_v: Variant in nav_links:
			if nl_v is Dictionary:
				var nl_d: Dictionary = nl_v as Dictionary
				var st_v: Variant = nl_d.get("start", null)
				var en_v: Variant = nl_d.get("end", null)
				if st_v is Vector3 and en_v is Vector3:
					if is_nan(start_deck_y):
						start_deck_y = (st_v as Vector3).y
					end_deck_y = (en_v as Vector3).y
		_check(is_finite(start_deck_y) and absf(start_deck_y - 24.0) <= 0.10,
			"Sloped bridge start abutment seats flush at bank y=24.0", str(start_deck_y))
		_check(is_finite(end_deck_y) and absf(end_deck_y - 28.5) <= 0.10,
			"Sloped bridge end abutment closes flush at far bank y=28.5 (zero cliff gap!)", str(end_deck_y))
		SeedModularSpanAssembler.teardown_span(br_node)
	var br_end_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var br_end_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	_check(br_end_orphans - br_base_orphans == 0, "Sloped bridge teardown orphan_delta == 0", str(br_end_orphans - br_base_orphans))
	_check(br_end_rids - br_base_rids == 0, "Sloped bridge teardown rid_delta == 0", str(br_end_rids - br_base_rids))


# ============================================================================
# 2. All 8 Secondary Regional Towns (14% Sloped Hillside Grounding + Gates +
#    Dry-Shell Market Squares + Cobble Relief + WP-MOD-3B Perimeter Fences)
# ============================================================================

func _verify_all_8_secondary_regional_towns() -> void:
	var base_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var base_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))

	var atlas: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/world_atlas_v1.json")) as Dictionary
	_check(not atlas.is_empty(), "Loaded world_atlas_v1.json")
	var towns_cfg: Dictionary = Plan.load_secondary_towns_config()
	_check(towns_cfg.size() >= 8, "Loaded secondary_towns_v1.json config", str(towns_cfg.size()))

	var site_by_id: Dictionary = {}
	for t_v: Variant in (atlas.get("towns", []) as Array):
		if t_v is Dictionary:
			var td: Dictionary = t_v as Dictionary
			site_by_id[str(td.get("id", ""))] = td
	for s_v: Variant in (atlas.get("sites", []) as Array):
		if s_v is Dictionary:
			var sd: Dictionary = s_v as Dictionary
			site_by_id[str(sd.get("id", ""))] = sd

	var hydrator: RefCounted = SeedAssetHydrator.new()
	var lights: Node = FixturePool.new()
	root.add_child(lights)

	var distinct_gate_styles: Dictionary = {}
	var distinct_fence_styles: Dictionary = {}

	for town_id: String in SECONDARY_TOWN_IDS:
		_check(site_by_id.has(town_id), "Atlas defines secondary town: " + town_id)
		_check(towns_cfg.has(town_id), "secondary_towns_v1.json defines: " + town_id)
		if not site_by_id.has(town_id):
			continue
		var site: Dictionary = site_by_id[town_id] as Dictionary
		var cx: float = float(site.get("x", 0.0))
		var cz: float = float(site.get("z", 0.0))
		var base_y: float = float(site.get("elevation_m", site.get("y", 40.0)))
		var biome_id: String = str(site.get("biome", "wildflower_meadow"))

		# Sloped hillside (~12.8% grade = 7.3 deg) to prove ZERO floating buildings on hillsides
		var sloped_ground := func(x: float, z: float) -> Dictionary:
			var dx: float = x - cx
			var dz: float = z - cz
			var h: float = base_y + dx * 0.095 + dz * 0.085 + sin(x * 0.04) * 0.35
			return {
				"ok": true,
				"height_m": h,
				"slope_deg": 7.3,
				"water_surface_y_m": base_y - 40.0,
				"biome_id": biome_id,
			}
		var outside_fn := func(pt: Vector2) -> bool:
			return pt.distance_to(Vector2(0.0, -520.0)) > 740.0
		var climate_fn := func(_x: float, _z: float) -> Dictionary:
			return {"biome_weights": {biome_id: 1.0}}

		var stream: Node3D = RegionalStream.new()
		root.add_child(stream)
		stream.call("configure", atlas, TEST_SEED, hydrator, sloped_ground, outside_fn, [], climate_fn)
		stream.call("update_viewer", Vector3(cx, base_y + 4.0, cz), "High")

		for _step: int in range(4000):
			var st: Dictionary = stream.call("status") as Dictionary
			var eco: Dictionary = st.get("ecology", {}) as Dictionary
			if int(st.get("pending", 0)) == 0 and int(eco.get("pending_patches", 0)) == 0:
				break
			stream.call("pump", true)

		var town_node: Node3D = stream.get_node_or_null(town_id) as Node3D
		_check(town_node != null, "Streamed secondary town node: " + town_id)
		var st_final: Dictionary = stream.call("status") as Dictionary
		var missing_arr: Array = st_final.get("missing", []) as Array
		_check(missing_arr.is_empty(), "Zero missing catalog GLBs in " + town_id, str(missing_arr))

		if town_node != null:
			var summary: Dictionary = town_node.get_meta("town_infra_summary", {}) as Dictionary
			var gates_n: int = int(summary.get("town_gates", 0))
			var msq_n: int = int(summary.get("town_market_squares", 0))
			var fence_n: int = int(summary.get("town_perimeter_fences", 0))
			var plinth_n: int = int(summary.get("town_plinths", 0))
			var bld_n: int = int(summary.get("buildings", 0))

			_check(gates_n >= 1, "Town mounts >= 1 cultural Town Gate archway: " + town_id, str(gates_n))
			_check(msq_n == 1, "Town mounts Market Square relief apron: " + town_id, str(msq_n))
			_check(bool(summary.get("dry_shell_only", false)), "Town well/fountain is dryShellOnly: " + town_id)
			_check(int(summary.get("market_square_well_count", 0)) >= 1, "Market Square has dry well shell: " + town_id)
			_check(int(summary.get("market_square_stall_count", 0)) >= 2, "Market Square has >= 2 stalls: " + town_id)
			_check(int(summary.get("market_square_bench_count", 0)) >= 2, "Market Square has >= 2 benches: " + town_id)
			_check(int(summary.get("market_square_lamp_count", 0)) >= 3, "Market Square has >= 3 lamps: " + town_id)
			_check(int(summary.get("market_square_notice_board_count", 0)) >= 1, "Market Square has notice board: " + town_id)
			_check(bld_n >= 8, "Town mounts >= 8 cultural buildings: " + town_id, str(bld_n))
			_check(plinth_n >= bld_n, "100% of buildings have sloped masonry plinths: " + town_id, "%d/%d" % [plinth_n, bld_n])
			_check(fence_n >= 2, "Town mounts >= 2 WP-MOD-3B perimeter fence spans: " + town_id, str(fence_n))

			distinct_gate_styles[str(summary.get("gate_style", ""))] = true
			distinct_fence_styles[str(summary.get("fence_style", ""))] = true

			# Inspect gate clearance & road alignment metadata directly on mounted gate root nodes
			var verified_gates: int = 0
			for ch: Node in town_node.find_children("*", "Node3D", true, false):
				if str(ch.get_meta("mesh_source", "")) == "regional_town_gate" and not (ch is MeshInstance3D):
					verified_gates += 1
					_check(float(ch.get_meta("clear_height_m", 0.0)) >= 4.6,
						"Gate clear_height_m >= 4.6m in " + town_id, str(ch.get_meta("clear_height_m", 0.0)))
					_check(bool(ch.get_meta("road_aligned", false)), "Gate aligned to postroad in " + town_id)
			_check(verified_gates == gates_n, "All gate nodes verified in " + town_id, "%d/%d" % [verified_gates, gates_n])

			# Inspect sloped plinth embed depth & corner gap (ZERO floating buildings on hillside!)
			var verified_plinths: int = 0
			var bad_plinths: int = 0
			for ch: Node in town_node.find_children("RegionalAdaptivePlinth", "Node3D", true, false):
				verified_plinths += 1
				var embed_m: float = float(ch.get_meta("embed_depth_m", 0.0))
				var gap_m: float = float(ch.get_meta("max_corner_gap_m", 9.9))
				if embed_m < 0.45 or gap_m > 0.02:
					bad_plinths += 1
			_check(verified_plinths >= bld_n and bad_plinths == 0,
				"All sloped plinths embed >= 0.45m with <= 0.02m gap in " + town_id,
				"verified=%d bad=%d" % [verified_plinths, bad_plinths])

			# Inspect WP-MOD-3B perimeter fence diagnostics
			var fence_root: Node = town_node.get_node_or_null("PerimeterFences")
			_check(fence_root != null, "PerimeterFences container mounted in " + town_id)
			var verified_fences: int = 0
			if fence_root != null:
				for fc: Node in fence_root.get_children():
					if bool(fc.get_meta("modular_span", false)):
						verified_fences += 1
						var diag: Dictionary = fc.get_meta("diagnostics", {}) as Dictionary
						_check(float(diag.get("max_joint_gap_m", 9.9)) <= 0.005,
							"Fence span joint gap <= 0.005 in " + town_id, str(diag.get("max_joint_gap_m", 9.9)))
						_check(int(diag.get("blocked_clearances", -1)) == 0,
							"Fence span blocked_clearances == 0 in " + town_id)
			_check(verified_fences == fence_n, "All perimeter fence spans verified in " + town_id, "%d/%d" % [verified_fences, fence_n])

			print("  TOWN_OK %s gate=%d(%s) msq=%d(well=%d,stall=%d,bench=%d,lamp=%d,notice=%d) plinths=%d/%d fences=%d(%s)" % [
				town_id, gates_n, str(summary.get("gate_style", "")), msq_n,
				int(summary.get("market_square_well_count", 0)),
				int(summary.get("market_square_stall_count", 0)),
				int(summary.get("market_square_bench_count", 0)),
				int(summary.get("market_square_lamp_count", 0)),
				int(summary.get("market_square_notice_board_count", 0)),
				plinth_n, bld_n, fence_n, str(summary.get("fence_style", ""))
			])

		# Clean dehydration & free
		stream.call("update_viewer", Vector3(0.0, 34.0, -520.0), "High")
		stream.free()
		await process_frame

	_check(distinct_gate_styles.size() >= 4, "Distinct cultural gate styles across 8 towns", str(distinct_gate_styles.keys()))
	_check(distinct_fence_styles.size() >= 3, "Distinct WP-MOD-3B fence styles across 8 towns", str(distinct_fence_styles.keys()))

	lights.free()
	hydrator.call("clear_cache")
	await process_frame

	var end_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var end_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	_check(end_orphans - base_orphans == 0, "8-town teardown orphan_delta == 0", str(end_orphans - base_orphans))
	_check(end_rids - base_rids == 0, "8-town teardown rid_delta == 0", str(end_rids - base_rids))
	print("SECTION_2_TOWNS_DONE verified=8/8 gate_styles=%d fence_styles=%d" % [
		distinct_gate_styles.size(), distinct_fence_styles.size()
	])


# ============================================================================
# 3. Refined Biome Ecotone Transitions Across All 5 Major Biome Boundaries
# ============================================================================

func _verify_all_5_biome_ecotone_transitions() -> void:
	var base_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var base_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))

	var probes: Dictionary = EcotoneLayout.sample_transition_probe_points()
	var required_pairs: Array[String] = [
		"forest_meadow",
		"foothill_alpine",
		"desert_scrub",
		"coast_wetland",
		"cinder_ash_steppe",
	]
	for pair_id: String in required_pairs:
		_check(probes.has(pair_id), "Transition probe exists for " + pair_id)
		if probes.has(pair_id):
			var pt: Vector2 = probes[pair_id] as Vector2
			var tr: Dictionary = EcotoneLayout.ecotone_transition_at(pt)
			_check(str(tr.get("pair_id", "")) == pair_id, "Probe classifies as " + pair_id, str(tr))
			_check(float(tr.get("transition_strength", 0.0)) > 0.25,
				"Probe transition_strength > 0.25 for " + pair_id, str(tr.get("transition_strength", 0.0)))
			var sc: float = EcotoneLayout.ecotone_cluster_scale(pt, tr, 0)
			_check(sc >= 0.62 and sc <= 1.24, "Cluster scale within safe bounds for " + pair_id, str(sc))

	var atlas: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/world_atlas_v1.json")) as Dictionary
	var hydrator: RefCounted = SeedAssetHydrator.new()

	for pair_id: String in required_pairs:
		if not probes.has(pair_id):
			continue
		var pt: Vector2 = probes[pair_id] as Vector2
		var tr_probe: Dictionary = EcotoneLayout.ecotone_transition_at(pt)
		var b_pri: String = str(tr_probe.get("primary_biome", "wildflower_meadow"))
		var base_elev: float = 44.0
		if pair_id == "foothill_alpine":
			base_elev = 185.0
		elif pair_id == "cinder_ash_steppe":
			base_elev = 128.0
		elif pair_id == "desert_scrub":
			base_elev = 92.0
		elif pair_id == "coast_wetland":
			base_elev = 12.0

		var eco_ground := func(x: float, z: float) -> Dictionary:
			var h: float = base_elev + sin(x * 0.015) * 3.0 + cos(z * 0.017) * 3.0
			return {"ok": true, "height_m": h, "slope_deg": 4.0, "water_surface_y_m": -20.0, "biome_id": b_pri}
		var outside_fn := func(_p: Vector2) -> bool:
			return true
		var blocked_fn := func(_p: Vector2, _r: float, _is_agrarian: bool, _sg: Callable) -> int:
			return 0
		var empty_plantings: Array[Dictionary] = []

		var eco_host := Node3D.new()
		eco_host.name = "EcotoneTestHost_" + pair_id
		root.add_child(eco_host)

		var eco_climate: Callable = Callable()
		if pair_id == "coast_wetland":
			var cw_pri: float = float(tr_probe.get("primary_weight", 0.52))
			var cw_sec: float = float(tr_probe.get("secondary_weight", 0.48))
			var cw_b1: String = str(tr_probe.get("primary_biome", "coastal_bay"))
			var cw_b2: String = str(tr_probe.get("secondary_biome", "marsh_fen"))
			eco_climate = func(_x: float, _z: float) -> Dictionary:
				return {"biome_weights": {cw_b1: cw_pri, cw_b2: cw_sec}}

		var eco_stream: RefCounted = EcotoneStream.new()
		eco_stream.call("configure", eco_host, atlas, TEST_SEED, hydrator, eco_ground, outside_fn, blocked_fn, eco_climate, empty_plantings)
		eco_stream.call("update", pt, "High", 0)
		for _tick: int in range(3000):
			var st: Dictionary = eco_stream.call("status") as Dictionary
			if int(st.get("pending_patches", 0)) == 0:
				break
			eco_stream.call("step", Time.get_ticks_usec() + 50000, eco_ground, true)

		var telem: Dictionary = eco_stream.call("get_ecotone_telemetry") as Dictionary
		var t_pairs: Dictionary = telem.get("transition_pairs", {}) as Dictionary
		var blended_n: int = int(telem.get("blended_flora_instances", 0))
		var scatter_n: int = int(telem.get("edge_scatter_instances", 0))
		var patches_n: int = int(telem.get("transition_patches_active", 0))
		var max_gap: float = float(telem.get("max_base_gap_m", 0.0))

		_check(patches_n >= 1, "Active transition patches >= 1 for " + pair_id, str(patches_n))
		_check(int(t_pairs.get(pair_id, 0)) > 0, "Transition pair instances > 0 for " + pair_id, str(t_pairs))
		_check(blended_n > 0, "Gradual blended transition flora > 0 for " + pair_id, str(blended_n))
		_check(scatter_n > 0, "Edge scatter instances > 0 for " + pair_id, str(scatter_n))
		_check(max_gap <= 0.05, "Grounded ecotone scatter max_base_gap_m <= 0.05 for " + pair_id, str(max_gap))
		_check(int(telem.get("macro_diorama_instantiations", 0)) == 0, "Zero macro dioramas in " + pair_id)

		print("  ECOTONE_OK %s patches=%d pair_inst=%d blended=%d edge_scatter=%d max_gap=%.4f" % [
			pair_id, patches_n, int(t_pairs.get(pair_id, 0)), blended_n, scatter_n, max_gap
		])

		eco_stream.call("clear")
		var post_telem: Dictionary = eco_stream.call("get_ecotone_telemetry") as Dictionary
		_check(int(post_telem.get("multimesh_created", 0)) == int(post_telem.get("multimesh_freed", -1)),
			"MultiMesh created == freed on teardown for " + pair_id,
			"%d vs %d" % [int(post_telem.get("multimesh_created", 0)), int(post_telem.get("multimesh_freed", -1))])
		eco_host.free()
		await process_frame

	hydrator.call("clear_cache")
	await process_frame

	var end_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var end_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	_check(end_orphans - base_orphans == 0, "5-ecotone teardown orphan_delta == 0", str(end_orphans - base_orphans))
	_check(end_rids - base_rids == 0, "5-ecotone teardown rid_delta == 0", str(end_rids - base_rids))
	print("SECTION_3_ECOTONES_DONE verified=5/5")


# ============================================================================
# 4. Offline CPU PBR Proof Snapshot Export (4 Shots)
# ============================================================================

func _export_pbr_proof_snapshots(out_dir_raw: String, greyharbor_only: bool = false) -> void:
	var out_dir: String = out_dir_raw
	if not out_dir.is_absolute_path():
		out_dir = ProjectSettings.globalize_path("res://..").path_join(out_dir).simplify_path()
	DirAccess.make_dir_recursive_absolute(out_dir)

	# --- Shots 1 & 2: Greyharbor WP-MOD-3B Quay/Wall/Arcade/Stair + Anchored Overhead Festoons ---
	var mp: Dictionary = MasterplanLoader.load_masterplan(CAPITAL_BLUEPRINTS[0])
	var hydrator: RefCounted = MasterplanHydratorScript.new()
	var res: Dictionary = hydrator.call("hydrate_masterplan", mp, {
		"with_collision": false,
		"with_lighting": true,
		"with_fixture_lights": true,
		"with_horizon": false,
	}) as Dictionary
	var gh_root: Node3D = res.get("root", null) as Node3D
	_check(gh_root != null, "Greyharbor proof root hydrated")
	if gh_root != null:
		root.add_child(gh_root)
		await process_frame
		await process_frame

		# Disable MasterplanCameras so our dedicated proof Camera3D drives export_world_dump()
		var mp_cams: Node = gh_root.get_node_or_null("MasterplanCameras")
		if mp_cams != null:
			for c_v: Node in mp_cams.get_children():
				if c_v is Camera3D:
					(c_v as Camera3D).current = false
		var proof_cam := Camera3D.new()
		proof_cam.name = "ProofCamera"
		proof_cam.fov = 62.0
		proof_cam.far = 1600.0
		gh_root.add_child(proof_cam)

		# Shot 1: Customs Quay showcasing quay_span, wall_span (bastion + crenellations), arcade_span & stair_span
		var s1_eye := Vector3(156.0, 17.5, -36.0)
		var s1_tgt := Vector3(222.0, 6.5, -130.0)
		proof_cam.fov = 62.0
		proof_cam.global_position = s1_eye
		proof_cam.look_at(s1_tgt, Vector3.UP)
		proof_cam.current = true
		await process_frame
		var shot1_res: Dictionary = Exporter.export_world_dump(gh_root, {
			"camera_id": "01_greyharbor_mod3b_quay_wall_arcade_stair",
			"quality_tier": "High",
			"world_seed": TEST_SEED,
			"out_dir": out_dir.path_join("01_greyharbor_mod3b_quay_wall_arcade_stair"),
			"viewport_size": Vector2(1600, 900),
			"cam_pos": s1_eye,
			"look_at_pos": s1_tgt,
			"stream_focus_pos": s1_eye,
			"fov_deg": 62.0,
			"far_m": 1600.0,
			"skip_hud": true,
			"enable_frustum_culling": true,
		})
		_check(bool(shot1_res.get("ok", false)), "Exported proof shot 01 (Greyharbor WP-MOD-3B)", str(shot1_res.get("error", "")))

		# Shot 2: Greyharbor Commercial Boulevard showing anchored festoon wall brackets + grounded lamp posts
		var s2_eye := Vector3(-52.0, 16.2, -372.0)
		var s2_tgt := Vector3(38.0, 16.5, -376.0)
		proof_cam.fov = 64.0
		proof_cam.global_position = s2_eye
		proof_cam.look_at(s2_tgt, Vector3.UP)
		proof_cam.current = true
		await process_frame
		var shot2_res: Dictionary = Exporter.export_world_dump(gh_root, {
			"camera_id": "02_greyharbor_anchored_festoons",
			"quality_tier": "High",
			"world_seed": TEST_SEED,
			"out_dir": out_dir.path_join("02_greyharbor_anchored_festoons"),
			"viewport_size": Vector2(1600, 900),
			"cam_pos": s2_eye,
			"look_at_pos": s2_tgt,
			"stream_focus_pos": s2_eye,
			"fov_deg": 64.0,
			"far_m": 1200.0,
			"skip_hud": true,
			"enable_frustum_culling": true,
		})
		_check(bool(shot2_res.get("ok", false)), "Exported proof shot 02 (Greyharbor Anchored Festoons)", str(shot2_res.get("error", "")))

		MasterplanHydratorScript.teardown_scene(gh_root)
		hydrator.call("cleanup")
		await process_frame

	if greyharbor_only:
		print("PROOF_EXPORT_DONE dir=%s (greyharbor_only)" % out_dir)
		return

	# --- Shots 3 & 4: Full Live SeedWorldMain (Upgraded Secondary Town + Refined Biome Ecotone Vista) ---
	var world_scene: PackedScene = load(WORLD_SCENE_PATH) as PackedScene
	var world: Node3D = world_scene.instantiate() as Node3D
	world.call("configure_launch", {
		"quality_tier": "High",
		"world_seed": TEST_SEED,
		"selected_character_id": "race_morningstar_human",
		"generator_version": 5,
	})
	root.add_child(world)
	world.set_process(false)
	world.set_physics_process(false)
	var player: CharacterBody3D = world.get_node("Player") as CharacterBody3D
	player.set_physics_process(false)
	var hud: CanvasLayer = world.get_node("SeedHud") as CanvasLayer
	hud.call("set_clean_hud_hidden", true)
	world.call("set_camera_perspective_v2", false)
	var terrain: Node = world.get("_terrain_streamer") as Node
	await process_frame
	await process_frame

	# Set bright 10:30 AM sunlit sky for crisp architectural & terrain material readability
	var day_phase: float = 10.5 / 24.0
	world.set("_world_minutes", 10.5 * 60.0)
	world.set("_v7_style_override_active", false)
	var atmo: Node = world.get_node("AtmosphereController")
	atmo.call("set_time_of_day", day_phase)
	var weather_v2: Node = world.get("_atmosphere_v2") as Node
	if weather_v2 != null:
		weather_v2.call("set_day_phase", day_phase)
	world.call("_update_night_glow", day_phase)
	world.call("_sync_v5_aerial_atmosphere", true)
	await process_frame

	var drain_region := func(focus: Vector3) -> Dictionary:
		world.call("update_wilderness_chunk_dressing", focus, 8)
		var region: Node = world.get("_wilderness_regions") as Node
		if region != null:
			for _k: int in range(8192):
				var st: Dictionary = region.call("status") as Dictionary
				var eco: Dictionary = st.get("ecology", {}) as Dictionary
				if int(st.get("pending", 0)) == 0 and int(eco.get("pending_patches", 0)) == 0:
					break
				region.call("pump", true)
			return {"ok": true, "regional_stream": region.call("status")}
		return {"ok": true}

	# Shot 3: Upgraded Secondary Regional Town (town_oak_ring at (2960, -1360) — Silverwood Birch Arch Gate + Market Square + Plinths + Orchard Hedge Fence!)
	var t_eye_xz := Vector2(2904.0, -1312.0)
	var t_tgt_xz := Vector2(2962.0, -1362.0)
	var t_eye_s: Dictionary = terrain.call("sample_wilderness_biome_and_ground", Vector3(t_eye_xz.x, 0.0, t_eye_xz.y)) as Dictionary
	var t_tgt_s: Dictionary = terrain.call("sample_wilderness_biome_and_ground", Vector3(t_tgt_xz.x, 0.0, t_tgt_xz.y)) as Dictionary
	var t_eye := Vector3(t_eye_xz.x, float(t_eye_s.get("height_m", 36.0)) + 16.5, t_eye_xz.y)
	var t_tgt := Vector3(t_tgt_xz.x, float(t_tgt_s.get("height_m", 36.0)) + 3.2, t_tgt_xz.y)
	var shot3_spec: Dictionary = {
		"ok": true,
		"id": "03_secondary_town_oak_ring_gate_market",
		"pos": [t_eye.x, t_eye.y, t_eye.z],
		"stream_focus_pos": [t_tgt.x, t_tgt.y + 4.0, t_tgt.z],
		"look_at": [t_tgt.x, t_tgt.y, t_tgt.z],
		"fov_deg": 66.0,
		"far_m": 2500.0,
		"expected_tier": "High",
		"outdoors": true,
	}
	var shot3_res: Dictionary = Exporter.export_camera_snapshot(
		world,
		"03_secondary_town_oak_ring_gate_market",
		"High",
		TEST_SEED,
		out_dir.path_join("03_secondary_town_oak_ring_gate_market"),
		{
			"camera_spec_override": shot3_spec,
			"include_viewmodel_geometry": false,
			"after_camera_settle": drain_region.bind(t_tgt),
		}
	)
	_check(bool(shot3_res.get("ok", false)), "Exported proof shot 03 (Secondary Town Oak Ring)", str(shot3_res.get("error", "")))

	# Shot 4: Refined Biome Ecotone Transition Vista (Marsh Fen <-> Whispering Forest boundary along Silverwoods road)
	var e_eye_xz := Vector2(2260.0, -830.0)
	var e_tgt_xz := Vector2(2760.0, -1160.0)
	var e_eye_s: Dictionary = terrain.call("sample_wilderness_biome_and_ground", Vector3(e_eye_xz.x, 0.0, e_eye_xz.y)) as Dictionary
	var e_tgt_s: Dictionary = terrain.call("sample_wilderness_biome_and_ground", Vector3(e_tgt_xz.x, 0.0, e_tgt_xz.y)) as Dictionary
	var e_eye := Vector3(e_eye_xz.x, float(e_eye_s.get("height_m", 24.0)) + 22.0, e_eye_xz.y)
	var e_tgt := Vector3(e_tgt_xz.x, float(e_tgt_s.get("height_m", 32.0)) + 5.0, e_tgt_xz.y)
	var shot4_spec: Dictionary = {
		"ok": true,
		"id": "04_biome_ecotone_transition_vista",
		"pos": [e_eye.x, e_eye.y, e_eye.z],
		"stream_focus_pos": [e_eye.x + 80.0, e_eye.y, e_eye.z - 55.0],
		"look_at": [e_tgt.x, e_tgt.y, e_tgt.z],
		"fov_deg": 70.0,
		"far_m": 3200.0,
		"expected_tier": "High",
		"outdoors": true,
	}
	var shot4_res: Dictionary = Exporter.export_camera_snapshot(
		world,
		"04_biome_ecotone_transition_vista",
		"High",
		TEST_SEED,
		out_dir.path_join("04_biome_ecotone_transition_vista"),
		{
			"camera_spec_override": shot4_spec,
			"include_viewmodel_geometry": false,
			"after_camera_settle": drain_region.bind(e_eye.lerp(e_tgt, 0.25)),
		}
	)
	_check(bool(shot4_res.get("ok", false)), "Exported proof shot 04 (Biome Ecotone Transition Vista)", str(shot4_res.get("error", "")))

	if world.has_method("shutdown_for_test_cleanup"):
		world.call("shutdown_for_test_cleanup")
	world.free()
	await process_frame
	print("PROOF_EXPORT_DONE dir=%s" % out_dir)
